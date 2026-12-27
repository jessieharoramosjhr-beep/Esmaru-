/* =====================================================================================================================
   055zzzzzzp MARKS SEEN (the second half of MARK16, HH.mark16): the people who see the blood on her, the water that takes it out, and her mother finding what she hid.
   What, in her free hours (055zzzp):
     - Somebody who sees blood on what she wears turns to her and says so. Y answers: what it was, something it was not, or nothing at all. Walking on is an answer too, and they remember it.
       Ralena, Asha, Oren, Dara, Ivo and Nessa each see it their own way. Oren has counted his goats and Dara reads which way it ran, so "goat" does not pass with them. Nessa works hides
       and keeps secrets: she can take it from her and get out what water no longer does.
     - At the spring or the sea, Y: she kneels and scrubs, a stroke for every A, and the red goes off in the water. When it was a man's she goes on after it is gone, until you say stop.
     - What she took off stained and hung up can be found: her mother stands in the house with it in her hands.
   Why, and the research: 055zzzzzzi. Captions are only what somebody says (Jessie, 26 Dec 2026). How a page's directions are written: 055zzzzzzl.
   Frame rules: people are looked for four times a second among the six who may ask; nothing is made in a frame.
   Saves: with 055zzzzzzi (who was told what), and prep16.marks16 for the hours.
   ===================================================================================================================== */
(() => {
  'use strict';
  const M = HH.mark16, K = HH.closet16, C = CLOTHES16; if (!M || !K) return; const err = (x, w) => { M.err = w + ': ' + String(x && x.stack || x).slice(0, 260); };
  const FULL = { Ralena: 'Mira Vale', Asha: 'Asha Wren', Oren: 'Oren Clay', Dara: 'Dara Wren', Ivo: 'Ivo Reed', Nessa: 'Nessa Clay' }, WHO = Object.keys(FULL);
  /* what each of them says when they see it, and what they say to an answer. goat, own and man are the truth; lie is "goat" when it was not */
  const ASK = { Ralena: '“Whose is that?”', Asha: '“Is that yours? Lisuna. Is that yours?”', Oren: '“That’s a lot of red.”', Dara: '“Stand still. Let me see it.”', Ivo: '“You’re bleeding. No. That isn’t yours.”', Nessa: '“Who else has seen that?”' };
  const AGAIN = { Ralena: '“Goat again?”', Asha: '“Again? Lisuna.”', Oren: '“More of it.”', Dara: '“And this one?”', Ivo: '“You should wear red. It would save you washing.”', Nessa: '“Twice, now.”' };
  const TRUTH = { goat: '“It’s goat.”', own: '“It’s mine.”', man: '“It’s a man’s. He came off the ship.”' }, LIE = { own: '“It’s only goat.”', man: '“It’s goat.”' };
  const SAYS = {
    Ralena: { goat: '“Then wash it before it dries.”', own: '“Sit down. Show me where.”', man: '“Did anybody see you?”', lie: '“Then wash it like goat.”', quiet: '“You don’t have to tell me. You have to wash.”' },
    Asha: { goat: '“You could have said that first!”', own: '“Give me your arm. Come on. Up.”', man: '“Are there more of them?”', lie: '“You smell like one.”', quiet: '“Fine. But I’m walking you home.”' },
    Oren: { goat: '“Then you’ll want salt for the hide.”', own: '“Where? Can you walk?”', man: '“Then somebody will come looking for him.”', lie: '“I counted them this morning. I count them every morning.”', quiet: '“All right. I didn’t see it.”' },
    Dara: { goat: '“Low down, on your knees. Yes. That’s goat.”', own: '“Hold still. I’ll tie it.”', man: '“How many were there?”', lie: '“Goat runs down. That went up.”', quiet: '“Then I’ll sharpen mine.”' },
    Ivo: { goat: '“Did you keep the horns?”', own: '“Sit. I’ll get your mother.”', man: '“Where? Show me where.”', lie: '“Did you keep the horns?”', quiet: '“I’m on watch till dark. If you want to say it.”' },
    Nessa: { goat: '“Ash and cold water. Not warm.”', own: '“Let me see how deep.”', man: '“Give it to me tonight. I’ll say it was one of mine.”', lie: '“I skin goats, Lisuna. Give it to me tonight.”', quiet: '“Give it to me tonight. I’ll say it was one of mine.”' } };
  /* [G] what they make of it: warmth, trust, respect (055zzzy). Who sees through a lie: Ralena knows her, Oren counts, Dara reads it, Nessa skins them */
  const SEES = { Ralena: 1, Oren: 1, Dara: 1, Nessa: 1 }, MADE = { goat: [1, 1, 0], own: [2, 1, 0], man: [0, 3, 1], quiet: [0, -1, 0], lie: [0, 0, 0], caught: [-1, -4, 0], left: [-1, -2, 0] };
  const person = who => { try { const e = campaignPerson70(FULL[who]); return e && !e.dead && !e.hidden ? e : null; } catch (_) { return null; } };
  /* whoever is speaking to her waits for the answer: no walking off to work in the middle of it */
  { const v0 = villagerAI; villagerAI = function (e, dt) { if (e && e.wait16 > performance.now() && !e.dead) { e.dirx = e.dirz = 0; e.wantSp = 0; return; } return v0.apply(this, arguments); }; }
  M.stand = e => { e.wait16 = performance.now() + 700; e.vx = e.vz = 0; e.yaw = Math.atan2(e.x - P.x, e.z - P.z); };
  /* two hands at the shoulders of something, held out between them */
  C117_POSE.hold16 = (A, D, k, t) => { C117_POSE.watch(A, D, k, t); const s = Math.sin(t * .7) * .015; A.la = 1.10 + s; A.ra = 1.10 + s; A.lf = A.rf = .60; A.lz = -.03; A.rz = .03; A.T1[0] = .02; };
  const kind = () => M.how && M.HEAVY[M.how.k] ? M.how.k : 'own';
  M.words = { ASK, AGAIN, TRUTH, LIE, SAYS };

  /* ---------- her own hours: they run while she is up, and all at once when she sleeps ---------- */
  const hourOf = p => phaseOf(p.tod) * 24; let dayP = null;
  function hours(p) { const q = p.marks16 ??= { h: 0, at: hourOf(p) }, n = hourOf(p), d = (n - q.at + 24) % 24; if (d < 23) q.h += d; q.at = n; return q.h; }

  /* ---------- 1. on the path ---------- */
  let look = 0, near = null, called = '', hold = 0, tok = '', wet = null; M.asking = () => !!near;   /* somebody stands there waiting for an answer: no other prompt is written over theirs (055zzzp) */
  const WET = { x: 0, y: 0, z: 0, yaw: 0, sea: false };
  /* water she can reach on her knees, in front of her or beside her */
  function water() { for (let k = 0; k < 7; k++) { const a = P.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .5, x = P.x - Math.sin(a) * 1.05, z = P.z - Math.cos(a) * 1.05; for (let d = .12; d > -.75; d -= .28) if (waterAt(x, P.y + d, z)) { let y = P.y + d; for (let i = 0; i < 10 && waterAt(x, y + .06, z); i++) y += .06; if (y > P.y + .30) continue; WET.sea = y > SEA - .8 && y < SEA + 1.2; WET.x = x; WET.y = WET.sea && typeof tideSurf1125 === 'function' ? tideSurf1125() : Math.floor(y) + .88; WET.z = z; WET.yaw = a; return WET; } } return null; }
  function remember(who, how, was) {
    const e = person(who), p = dayP, k = was || kind(), made = MADE[how === 'lie' && SEES[who] ? 'caught' : how === 'lie' ? 'lie' : how === 'true' ? k : how]; M.said[who] = how + ':' + k; M.log = M.log || {}; if (how === 'lie') M.log[who] = 1;
    try { if (p) HH.openHunt16.view(p, who.toLowerCase(), made[0], made[1], made[2], false); } catch (_) {}
    try { if (e) remember68(e, 'mark16', how === 'left' ? 'Lisuna walked past me with blood on her clothes and did not answer.' : how === 'quiet' ? 'Lisuna had blood on her clothes. She would not say whose.' : how === 'lie' ? SEES[who] ? 'Lisuna told me it was goat’s blood. It was not.' : 'Lisuna said it was goat’s blood.' : k === 'man' ? 'Lisuna told me the blood on her was a man’s, from the ship.' : k === 'goat' ? 'Lisuna came by with goat’s blood on her.' : 'Lisuna was bleeding, and she told me so.', 1); } catch (_) {}
  }
  function path(dt, leg, use, p) {
    if ((look -= dt) <= 0) { look = .25; wet = M.soil.all > M.SEEN * .5 ? water() : null; let best = null, bd = 3.3; if (M.soil.all > M.SEEN && !(p.tod >= .6 && p.tod < .97)) for (const who of WHO) { if (M.said[who]) continue; const e = person(who); if (!e || Math.abs(e.y - P.y) > 1.7) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > bd) continue; if (!lawLOS(e.x, e.y + 1.4, e.z, P.x, P.y + 1.3, P.z)) continue; best = who; bd = d; }
      /* she walked on: that is an answer too */
      if (called && best !== called) { const e = person(called), d = e ? Math.hypot(e.x - P.x, e.z - P.z) : 99; if (d < 6.5) best = called; else { remember(called, 'left'); called = ''; hold = 6; } } near = best; }
    if (hold > 0) { hold -= dt; if (!called) near = null; }
    if (near) { const e = person(near); if (!e) { near = null; return ''; } M.stand(e);
      if (called !== near) { called = near; try { npcSay(e, (M.log && M.log[near] ? AGAIN : ASK)[near].replace(/[“”]/g, ''), 3600); } catch (_) {} }
      leg.hint = 'Y / E · Answer ' + near; if (use) { tok = 'mark:' + near; called = ''; return tok; } return ''; }
    if (wet && M.soil.all > M.SEEN * .5) { leg.hint = 'Y / E · Wash the blood off'; if (use) return tok = 'mark:wash'; }
    return '';
  }

  /* ---------- 2. what she did, seen from her day ---------- */
  function events(p) {
    const n = (p.hunt16 && p.hunt16.kills || []).reduce((a, k) => a + (k.st === 'dressed' ? 1 : 0), 0), q = p.marks16; if (q.goats === undefined) q.goats = n; if (n > q.goats) { q.goats = n; M.goat(); }
    if (M.soil.all > M.SEEN && !M.how) M.came('own');
    if (q.nessa && q.h - q.nessa > 6 && p.tod < .6) { q.nessa = 0; M.allClean(); }   /* she had it for the night; in the morning it hangs there clean */
  }
  /* the one that hangs there stained: found when it has hung for some hours and she comes home */
  function worst() { let b = null, s0 = .03; for (const n in M.kept) { const v = M.kept[n].v; let s = 0; for (let i = 0; i < v.length; i += 6) if (Math.max(v[i], v[i + 1] * .6) > 22) s++; s = s / (v.length / 6); if (s > s0) { s0 = s; b = n; } } return b; }
  M.worst = worst;
  function finding(p, h) { const q = p.marks16; if (M.found || !M.ready) return null; const n = worst(); if (!n) { q.hung = null; return null; } if (!q.hung || q.hung[0] !== n) q.hung = [n, h]; return h - q.hung[1] > 5 && person('Ralena') && !(p.tod > .66 && p.tod < .95) ? n : null; }

  { const s0 = K.start; K.start = function (ctx, p, L, id) {
    const a = s0.apply(this, arguments); if (!a) return a; dayP = p; near = null; called = ''; tok = ''; look = 0; hold = 2; const t0 = a.tick, st0 = a.stop, d0 = a.draw;
    a.tick = function (dt, leg, use) {
      try { if (!M.on || !C.ready) return t0.apply(this, arguments); dayP = p; const h = hours(p); M.tick(dt); if (M.ready) events(p); if (tok) { const r = tok; tok = ''; return r; } const n = finding(p, h); K.mother16 = n && !K.leading?.() ? n : null;
        if (n && !K.leading?.() && K.near(2.6)) { K.mother16 = null; return 'mark:found'; } } catch (x) { err(x, 'day'); } return t0.apply(this, arguments); };
    a.stop = function () { K.mother16 = null; dayP = null; return st0?.apply(this, arguments); }; a.draw = d0; return a; }; }
  /* before the spring's own prompt: with blood on her she washes before she drinks. And nobody asks in the middle of something else */
  { const W = HH.waterFood16; if (W && W.start) { const w0 = W.start; W.start = function (ctx, p) { const live = w0.apply(this, arguments); if (!live) return live; const t0 = live.tick; live.tick = function (dt, leg, use, meeting) { try { if (M.on && M.ready && !live.busy && !meeting) { const r = path(dt, leg, use, p); if (r) return true; if (near || leg.hint && leg.hint.endsWith('blood off')) return false; } } catch (x) { err(x, 'path'); } return t0.apply(this, arguments); }; return live; }; } }

  /* ---------- 3. the scenes ---------- */
  /* whoever asks comes down off the rock to her: both stand on ground of one height, clear of the stones by the door, with open air on the side the lens looks from */
  /* the earth banked against a house: drawn with the house (012, bankY), 6.9 m out from its middle, and no other ground knows it */
  const earth = (a, b) => { let m = -1e9; for (const h of (typeof VLIGHT16 !== 'undefined' ? VLIGHT16.homes : [])) { const d = Math.hypot(a - h.x, b - h.z); if (d < 6.9 && d > 4.7) m = Math.max(m, h.g + 1.02 + 1.4 * Math.pow(Math.min(1, 1 - (d - 4.6) / 2.3), 1.4)); } return m; };
  const seenGround = (a, b) => { const R = HH.rooted16, k = earth(a, b); try { const v = R && R.at && R.at(a, b); if (Number.isFinite(v)) return Math.max(v, k); } catch (_) {} return Math.max(c117Gy(a, b), k); };
  /* a stone is drawn here that the game's own ground knows nothing about: the banks and rings round the houses, the row along the way to a door (she stood in one to the waist, 26 Dec). 055zzzzzzs knows where each one lies */
  const inStone = (a, y, b) => { try { const Q = HH.stones16, k = Q && Q.n > 50 ? 36.5 : 45;   /* 6 m, past the wall and the whole of the earth banked against it, which is drawn as a slope a metre and a half high */ for (const h of (typeof VLIGHT16 !== 'undefined' ? VLIGHT16.homes : [])) if ((a - h.x) ** 2 + (b - h.z) ** 2 < k) return true; if (Q && Q.in(a, y, b, .16)) return true; const E = HH.acted16; if (E && E.stones && E.stones(a, y + .4, b)) return true; } catch (_) {} return seenGround(a, b) > y + .45; };
  const FEET = [0, 0, .3, 0, -.3, 0, 0, .3, 0, -.3], stoneAt = (a, y, b) => { for (let i = 0; i < 10; i += 2) if (inStone(a + FEET[i], y, b + FEET[i + 1])) return true; return false; };
  /* where a foot comes down: the earth banked against a house is drawn higher than the game's own ground, and they stood in it to the shins */
  const foot = (a, b) => { const g = c117Gy(a, b), d = seenGround(a, b) - g; return d > .02 && d < .75 ? g + d : g; };
  function level(x, y, z, dx, dz) {
    let best = -99, out = [x, z, y, dx, dz, 1]; const E = HH.acted16; const G = HH.stones16; for (let m = 0; m < 65; m++) { if (m > 48 && best > .1) break; const r = m ? [.8, 1.7, 2.7, 3.8, 5, 6.4, 8, 10][(m - 1) >> 3] : 0, a = m * .7854, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, Y = c117Gy(X, Z); if (r && (Math.abs(Y - y) > 1.1 || !standOK(Math.floor(X), Math.floor(Y + .1), Math.floor(Z)))) continue; if (stoneAt(X, Y, Z)) continue;
      for (let i = 0; i < 12; i++) { const t = i * .5236, ux = Math.sin(t), uz = Math.cos(t), A = X + ux * .98, B = Z + uz * .98, Ya = c117Gy(A, B), d = Math.abs(Ya - Y) + Math.abs(seenGround(A, B) - seenGround(X, Z)) * .7; if (!standOK(Math.floor(A), Math.floor(Ya + .1), Math.floor(B)) || stoneAt(A, Ya, B)) continue;
        const mx = X + ux * .49, mz = Z + uz * .49; let room = 0; for (const f of [1, -1]) { const cx = mx + uz * 2.1 * f, cz = mz - ux * 2.1 * f, cy = Y + 1.34; let k = .6 - Math.max(0, seenGround(cx, cz) - Y - .35); if (typeof lisunaLensRoom === 'function') k += Math.max(-.6, Math.min(.4, lisunaLensRoom(cx, cy, cz))); if (typeof lisunaGrowthBetween === 'function' && lisunaGrowthBetween(cx, cy, cz, mx, Y + 1.16, mz)) k -= .7; if (!lawLOS(cx, cy, cz, mx, Y + 1.2, mz)) k -= 1.2; if (G && (G.at(cx, cy, cz, .28) || G.between(cx, cy, cz, mx, Y + 1.1, mz))) k -= 1.5; if (E && E.air) { const v = E.air(mx + uz * 1.6 * f, Y + 1.3, mz - ux * 1.6 * f, mx, Y + 1.1, mz); k += v <= 0 ? -1.4 : v * .5; } if (!room || k > room) { room = k; SIDE = f; } }
        const v = room - (G ? (1.7 - G.room(mx, Y, mz, 1.7)) * .55 : 0) - Math.max(0, d - .06) * 3.2 - (room < 0 ? 1.5 : 0) - Math.min(r * .22, .8 + r * .09) + (ux * dx + uz * dz) * .18;   /* a lens with nowhere to stand but behind her back shows nobody (Oren was hidden by her on the way to the door, 27 Dec) */
        if (v > best) { best = v; out = [X, Z, Y, ux, uz, SIDE]; } } }
    M.placed = best; if (best < -1.6) { const y0 = HH.capeBack16 && HH.capeBack16.yard && HH.capeBack16.yard(); if (y0) out = [y0.x, y0.z, y0.y, y0.fz, -y0.fx, 1]; }   /* nowhere near: the open place by the door where the hides dry */
    SIDE = out[5] || 1; return out;
  }
  let SIDE = 1;
  /* what she found hangs from her right hand by its strings, between the two of them; her left turns the stain to the light. (It hung in the air before her face, 27 Dec.) (c, s): away from the lens */
  const STRING = { roll: .4, out: .25, wrist: .1 }, UNDER = { roll: 1.2, out: .2, wrist: .15 }, GRIP = new Float64Array(3);
  function inHand(x, y, z, c, s) { GRIP[0] = x; GRIP[1] = y; GRIP[2] = z; const b = HH.acted16 && HH.acted16.by.get('Ralena'), R16 = HH.reach16; if (!b || !b.dna || !R16) return; R16.hand(b.dna, 1, x, y, z, 1, STRING); R16.fingers(b.dna, 1, 'half', 'grip', 1);
    const w = R16.of(b.dna), h = 21 * 16; if (w && w[h + 15]) { GRIP[0] = w[h + 12] - w[h + 4] * .045; GRIP[1] = w[h + 13] - w[h + 5] * .045; GRIP[2] = w[h + 14] - w[h + 6] * .045; }   /* the thing hangs from where the hand is, and not the hand reaching for where the thing hangs */
    R16.hand(b.dna, 0, GRIP[0] - c * .02, GRIP[1] - .33, GRIP[2] - s * .02, 1, UNDER); R16.fingers(b.dna, 0, 'half', 'half', 1); }
  function talk(ctx, stage, who, done, held) {
    const { island, story } = ctx, p = story.prep16, e = person(who); if (!e) return done(); const n = held || null, k = n && M.kept[n] && M.kept[n].how ? M.kept[n].how.k : kind(), full = FULL[who], again = M.log && M.log[who];
    let x = P.x, z = P.z, y = c117Gy(P.x, P.z), ax, az, dx = e.x - x, dz = e.z - z; if (held) { /* her mother on the side where the wrap covers her shoulder to the lens */ const A = K.place(); x = A.sx + Math.cos(A.a) * .58; z = A.sz - Math.sin(A.a) * .58;   /* .30: her mother's skirt caught on the firewood behind her and stood out like shelves */ y = A.y; dx = -Math.cos(A.a); dz = Math.sin(A.a); } const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; if (!held) { const q = level(x, y, z, dx, dz); x = q[0]; z = q[1]; y = foot(x, z); dx = q[3]; dz = q[4]; } ax = x + dx * .98; az = z + dz * .98; const ay = held ? y : foot(ax, az), yl = c117Yaw(dx, dz), ya = c117Yaw(-dx, -dz);
    if (!held) { P.x = x; P.z = z; P.y = Math.max(P.y - .6, y + .02); e.y = Math.max(ay + .02, e.y - 1.2); e.x = ax; e.z = az; e.vx = e.vz = 0; e.yaw = ya; }
    const mid = { x: (x + ax) / 2, y: y + 1.16, z: (z + az) / 2 }, day = p.tod < .56 || p.tod > .97, A = held ? K.place() : null;
    M.holding = held || null;
    stage(h => {
      c117Cast('Lisuna', x, y, z, yl, 'watch', { ...h.says('Lisuna') }); c117Cast(full, ax, ay, az, ya, held ? 'hold16' : 'watch', { ...h.says(who) });
      if (held) { const c = Math.sin(A.a), s = Math.cos(A.a); inHand(ax - dx * .40 + c * .04, y + 1.30, az - dz * .40 + s * .04, c, s); K.show(n, GRIP[0], GRIP[1], GRIP[2], A.a + Math.PI - .3);
        const d = day ? .95 : 0; if (d) c117Light(A.h.x + MID81 + .5, y + 1.55, A.h.z + MID81 + .5 + RL82 - .35, 5.2, [1, .93, .82], d, false); else c117Light(A.h.x + MID81 + .5, y + .55, A.h.z + MID81 + .5, 4.6, [1, .60, .28], .9, false); h.camera(mid.x - c * 1.95, y + 1.34, mid.z - s * 1.95, { x: mid.x, y: y + 1.10, z: mid.z }); }
      else h.camera(mid.x + dz * 2.1 * SIDE, y + 1.34, mid.z - dx * 2.1 * SIDE, mid);
    }, held ? { tod: p.tod, grade: 'none', amb: day ? .38 : .16, sunF: .05, still16: true } : p.tod);
    const leave = () => { K.show(null); M.holding = null; done(); };
    const answer = how => { const r = SAYS[who][how === 'true' ? k : how]; remember(who, how, k); if (held) { M.found = 1; p.marks16.hung = null; rinse(n); } else if (who === 'Nessa' && r.includes('tonight')) p.marks16.nessa = Math.max(.01, p.marks16.h);
      p.tod = (p.tod + 6 / 1440) % 1; ctx.scene('Blood', who, r, 'guard', [['Go on.', leave]]); };
    const O = [[TRUTH[k], () => answer('true')]]; if (LIE[k]) O.push([LIE[k], () => answer('lie')]); O.push(['Say nothing.', () => answer('quiet')]);
    ctx.scene('Blood', who, held ? '“This was behind the others.”' : (again ? AGAIN : ASK)[who], 'guard', O);
  }
  /* her mother washes it that night and hangs it back; what will not come out stays in it */
  function rinse(n) { const k = M.kept[n]; if (!k) return; const f = M.G[n].keep; for (let i = 0; i < k.v.length; i += 2) { k.v[i] = k.v[i] * f | 0; k.v[i + 1] = k.v[i + 1] * f * .5 | 0; } k.dirty = true; }
  M.talk = talk; M.rinse = rinse; M.level = level; M.stoneAt = stoneAt; M.foot = foot; M.side = () => SIDE;
  /* for the tests: stand her at the nearest water she can reach on her knees */
  M.shore = () => { const x0 = P.x, z0 = P.z, y0 = P.y; for (let r = 3; r < 90; r += 2) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r, y = c117Gy(x, z); if (waterAt(x, y + .05, z) || !standOK(Math.floor(x), Math.floor(y + .1), Math.floor(z))) continue; P.x = x; P.z = z; P.y = y + .02; if (water()) { P.yaw = WET.yaw; return [x, y, z]; } } P.x = x0; P.z = z0; P.y = y0; return null; };

  /* ---------- the water ---------- */
  /* blood in water: thin sheets one over the other, each with its own ragged outline, so it is densest where it leaves her hand and runs out into nothing. A stroke sends one out; it spreads, thins, and the next one goes over it */
  const SHEETS = 15;
  for (const w of [0, 1, 2]) C117_BUILD['washRed16' + w] = d => { for (let L = SHEETS - 1; L >= 0; L--) { const q = L / (SHEETS - 1), R = .05 + .36 * Math.pow(q, 1.25), s1 = w * 7.3 + L * 1.7, rag = .10 + .26 * q, ox = .05 * q * Math.sin(s1), oz = .10 * q;
    const at = a => R * (1 + rag * (.55 * Math.sin(a * 2 + s1) + .45 * Math.sin(a * 3 - s1 * 1.7) + .32 * Math.sin(a * 5 + s1 * 2.3) + .22 * Math.sin(a * 9 - s1)));
    const c = [.26 + .10 * q, .030 + .02 * q, .022 + .012 * q], y = (SHEETS - L) * .0001, N = 30, up = [0, 1, 0]; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, ra = at(a), rb = at(b); mbV(d, [ox, y, oz], up, c); mbV(d, [ox + Math.cos(b) * rb, y, oz + Math.sin(b) * rb * 1.25], up, c); mbV(d, [ox + Math.cos(a) * ra, y, oz + Math.sin(a) * ra * 1.25], up, c); } } };
  /* the ring a hand sends out over still water: a bright line with a dark one behind it */
  C117_BUILD.wetRing16 = d => { const up = [0, 1, 0], N = 40, band = (r0, r1, y, c) => { for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [Math.cos(a) * r0, y, Math.sin(a) * r0], B = [Math.cos(b) * r0, y, Math.sin(b) * r0], C = [Math.cos(b) * r1, y, Math.sin(b) * r1], E = [Math.cos(a) * r1, y, Math.sin(a) * r1]; for (const p of [A, C, B, A, E, C]) mbV(d, p, up, c); } }; band(.90, .94, .0004, [.10, .13, .13]); band(.94, .965, .0002, [.62, .70, .70]); band(.965, .985, .0002, [.86, .93, .92]); band(.985, 1, .0002, [.55, .62, .62]); };
  C117_POSE.scrub16 = (A, D, k, t) => { A.P0[0] = D.legLen * .33; A.legs = [1.02, -2.56, 1.10, -2.62]; const s = Math.sin(k * 6.2832); A.T1[0] = -.92 + .06 * s; A.H1[0] = -.22; A.la = 1.0; A.lf = .5; A.lz = -.2; A.ra = 1.0; A.rf = .5; A.rz = .2; };
  /* her hands: first her arms, one hand going up and down the other over the water; then the cloth, water brought up in the right hand and rubbed in while the left holds the hem out */
  const HOLD = { roll: 1.1, out: .15, wrist: .1 }, RUB = { roll: -.2, out: .5, wrist: .2 };
  function hands(x, y, z, fx, fz, sx, sz, wy, n, go) {
    const d = M.who(), R16 = HH.reach16; if (!d || !R16) return; const u = go > 0 ? 1 - go : 0, s = Math.sin(u * 3.1416), W = R16.watch(d).w; const at = (hand, f, r, h, o) => R16.hand(d, hand, x + fx * f + sx * r, h, z + fz * f + sz * r, 1, o);
    if (n < 4) { at(0, .52, .02, wy + .06, HOLD); const g = W && W[15] ? 1 : 0; if (g) { const E = 4 * 16 + 12, H = 19 * 16 + 12, q = .10 + .62 * s; R16.hand(d, 1, W[H] + (W[E] - W[H]) * q + sx * .012, W[H + 1] + (W[E + 1] - W[H + 1]) * q + .045, W[H + 2] + (W[E + 2] - W[H + 2]) * q + sz * .012, 1, RUB); } else at(1, .58, .10, wy + .04, RUB); }
    else { at(0, .40, -.16, y + .30, HOLD); const q = Math.min(1, u * 2.2), b = u < .45 ? 0 : Math.sin((u - .45) / .55 * 9.42) * .05; at(1, .52 - .26 * q, .10 - .10 * q + b, wy - .02 + (y + .34 - wy) * q, RUB); }
    R16.fingers(d, 0, 'half', 'half', 1); R16.fingers(d, 1, 'half', 'flat', .4);
  }
  /* where the lens stands: over the water if it can, looking back at her, with nothing growing between and the bank not in the way */
  const LENS = new Float64Array(3);
  function lens(x, y, z, fx, fz, sx, sz, wy) { let best = -9; const X = x + fx * .42, Y = y + .42, Z = z + fz * .42; for (const f of [1.5, 1.15, .8, .45]) for (const s of [1, -1]) for (const q of [1.05, 1.4, .7]) for (const h of [.86, 1.15]) {
      const cx = x + fx * f + sx * q * s, cy = Math.max(y, wy) + h, cz = z + fz * f + sz * q * s; if (cameraBlocked63(cx, cy, cz) || !lawLOS(cx, cy, cz, X, Y, Z)) continue; let low = 1; for (let i = 0; i < 7; i++) { const k = i / 8, g = HH.rooted16 && HH.rooted16.at ? HH.rooted16.at(cx + (X - cx) * k, cz + (Z - cz) * k) : 0; if (g === g) low = Math.min(low, cy + (wy - cy) * k - g); }
      const room = typeof lisunaLensRoom === 'function' ? Math.max(-.6, Math.min(.4, lisunaLensRoom(cx, cy, cz))) : 0, grown = typeof lisunaGrowthBetween === 'function' && lisunaGrowthBetween(cx, cy, cz, X, Y, Z) ? 1 : 0, v = f * .25 + Math.max(-.6, Math.min(.05, low)) * 1.4 + room * .8 - grown * .7 - Math.abs(q - 1.05) * .3 - (h - .86) * .3; if (v > best) { best = v; LENS[0] = cx; LENS[1] = cy; LENS[2] = cz; } }
    return best > -9; }
  const STROKES = 6, CL = Array.from({ length: 6 }, () => ({ a: 9, k: 0, y: 0, o: 0 }));
  /* the nearest place by this water where the ground is level enough to kneel on and the lens has room. As drawn, not as the blocks have it */
  function bank(w) {
    const g = (x, z) => { const h = HH.rooted16 && HH.rooted16.at ? HH.rooted16.at(x, z) : null; return h === h && h != null ? h : c117Gy(x, z); }; const x0 = w.x + Math.sin(w.yaw) * .8, z0 = w.z + Math.cos(w.yaw) * .8; let best = 1e9, B = null;
    for (let r = 0; r <= 4.8; r += .3) for (let i = 0, n = r ? 6 + Math.round(r * 4) : 1; i < n; i++) { const a = i / n * 6.2832, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r, y = g(x, z); if (y - w.y > .55 || w.y - y > .14) continue;
      for (let q = 0; q < 12; q++) { const t = w.yaw + q / 12 * 6.2832, fx = -Math.sin(t), fz = -Math.cos(t); if (!waterAt(x + fx * .72, w.y - .06, z + fz * .72) || g(x + fx * .58, z + fz * .58) > w.y - .03 || g(x + fx * .95, z + fz * .95) > w.y - .08) continue; const f = g(x + fx * .34, z + fz * .34) - y, b = g(x - fx * .42, z - fz * .42) - y, l = g(x + fz * .16, z - fx * .16) - y;
        const c = Math.abs(f) + Math.abs(b) + Math.abs(l) * .7 + Math.abs(y - w.y - .04) * 2.2 + r * .05 + Math.min(q, 12 - q) * .012; if (c < best) { best = c; B = { x, y, z, yaw: t, c }; } } }
    return B;
  }
  function washing(ctx, stage, done) {
    const { island, el, story } = ctx, p = story.prep16, w = WET, man = kind() === 'man', K = bank(w); if (K) { w.yaw = K.yaw; w.x = K.x - Math.sin(K.yaw) * .62; w.z = K.z - Math.cos(K.yaw) * .62; } const fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw), x = w.x - fx * .62, z = w.z - fz * .62, y = K ? K.y : Math.max(c117Gy(x, z), w.y - .12), yaw = w.yaw; M.bank = K; let n = 0, k = 0, go = 0, t = 0, auto = 0, endT = 0, over = false, prevA = true;
    const plan = M.scrubPlan(); let ci = 0, eye = null; for (const v of CL) { v.a = 9; v.k = 0; }
    stage(h => {
      c117Cast('Lisuna', x, y, z, yaw, 'scrub16', { k, face: { browIn: man ? .7 : .3, lid: .25, brow: -.1 } });
      for (let i = 0; i < 6; i++) { const a = CL[i].a; if (a > 4) continue; for (let q = 0; q < 3; q++) { const t = a - q * .22; if (t <= 0 || t > 1.9) continue; c117Put('wetRing16', c117TRS(w.x - fx * .06 + fz * CL[i].o * .3, w.y + .004 + q * .0008, w.z - fz * .06 - fx * CL[i].o * .3, 0, 0, 0, .07 + t * .42), { a: .34 * (1 - t / 1.9) * (1 - q * .28) }); } }
      for (let i = 0; i < 6; i++) { const v = CL[i], a = v.a; if (v.k <= 0 || a > 7) continue; const e = 1 - Math.exp(-a * .55), s = .24 + e * .46, o = .04 + e * .24, d = v.k * Math.min(1, a / .35) * Math.pow(1 - a / 7, 1.9) / (1 + e * 1.8);   /* a cloud no wider than her two hands, going out from the bank: over a metre wide it was a red wedge cut off along the edge of the shore (27 Dec) */
        c117Put('washRed16' + i % 3, c117TRS(w.x + fx * (o - .02) + fz * v.o * e, w.y + .020 + i * .0026, w.z + fz * (o - .02) - fx * v.o * e, yaw + v.y + a * .05, 0, 0, s), { a: .058 * d }); }
      const sx = Math.cos(yaw), sz = -Math.sin(yaw); hands(x, y, z, fx, fz, sx, sz, w.y, n, go); eye ??= lens(x, y, z, fx, fz, sx, sz, w.y); if (eye) h.camera(LENS[0], LENS[1], LENS[2], { x: x + fx * .40, y: y + .40, z: z + fz * .40 }); else h.camera(x + fx * .95 + sx * 1.35, y + .98, z + fz * .95 + sz * 1.35, { x: x + fx * .22, y: y + .62, z: z + fz * .22 });
    }, p.tod);
    ctx.scene('Water', 'Lisuna', '', 'guard', []); { const h2 = el('h2'); if (h2) h2.textContent = ''; } const nav = el('nav'), foot = el('footer'); nav.replaceChildren(); nav.hidden = false; const b = document.createElement('button'); b.textContent = 'Scrub'; b.setAttribute('aria-current', 'true'); nav.appendChild(b); foot.textContent = '';
    const stroke = () => { go = 1; { const v = CL[ci++ % 6]; v.a = 0; v.k = n < STROKES ? 1 - .72 * n / STROKES : 0; v.y = Math.random() * 6.2832; v.o = (Math.random() - .5) * .5; } try { effect112('waterStep', { level: .5, cooldown: 0 }); } catch (_) {} fxN({ f: 900, f2: 420, d: .28, v: .05, g: .5, p: .05 }); if (n < STROKES) { n++; M.scrub(plan, n / STROKES); if (n === STROKES) { if (man) { b.textContent = 'Stop'; auto = .9; } else endT = .9; } } };
    const finish = () => { if (over) return; over = true; M.scrub(plan, 1); M.washed(); p.tod = (p.tod + 20 / 1440) % 1; ctx.direct(null); M.open = null; try { HH.openBody16?.spend?.(p, HH.openBody16.MET.gather, 20); } catch (_) {} done(); };
    const press = () => { if (over || t < .5) return; if (n >= STROKES) { if (man) finish(); return; } if (go <= .35) stroke(); };
    b.onclick = ev => { ev.stopPropagation(); press(); };
    ctx.direct({ locked: () => true, input(bt) { const a = !!bt[0]; if (a && !prevA) press(); prevA = a; if (bt[1] && t > .8) finish(); }, key(ev) { if (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'KeyE') press(); else if (ev.code === 'Escape') finish(); return true; },
      tick(dt) { if (document.hidden) return; t += dt; if (go > 0) { go = Math.max(0, go - dt / .62); k = (1 - go) % 1; } else k = 0; for (let i = 0; i < 6; i++) CL[i].a += dt; if (endT > 0 && (endT -= dt) <= 0) return finish(); if (auto > 0 && n >= STROKES && !over && (auto -= dt) <= 0) { auto = .95; stroke(); } } });
    M.open = { get n() { return n; }, finish, press };
  }

  /* from the free day (055zzzc): what was asked for, and then back to it */
  M.play = (r, ctx, stage, done) => { try { if (r === 'mark:wash') return washing(ctx, stage, done); if (r === 'mark:found') { const n = worst(); return n ? talk(ctx, stage, 'Ralena', done, n) : done(); } return talk(ctx, stage, r.slice(5), done); } catch (x) { err(x, 'scene'); done(); } };

  /* ---------- what they do while they say it (055zzzzzzl) ---------- */
  if (!HH.acted16) return; const A = HH.acted16, NEAR = { near: 1.55 }, esc = s => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), HARD = { brow: -.35, browIn: .4 }, SOFT = { browIn: .35, smile: .05 }, HURT = { browIn: .6, brow: .25, lid: .2 };
  const eyes = (S, w) => S.look(w, 'Lisuna.belly', .3).look('Lisuna', w + '.face', .4);
  const ROWS = {
    Ralena: [[0, S => eyes(S, 'Ralena')], [.7, S => S.hand('Ralena', 'r', 'Lisuna.belly', .7, 'pinch').look('Lisuna', 'Lisuna.belly', .5)], [2.0, S => S.look('Ralena', 'Lisuna.face', .5).face('Ralena', HURT).look('Lisuna', 'Ralena.face', .5)]],
    Asha: [[0, S => eyes(S, 'Asha').face('Asha', { wide: .5, browIn: .7 })], [.4, S => S.hand('Asha', 'l', 'Lisuna.arm', .4, 'half').hand('Asha', 'r', 'Lisuna.belly', .5, 'spread')], [1.6, S => S.look('Asha', 'Lisuna.face', .3)]],
    Oren: [[0, S => eyes(S, 'Oren')], [1.4, S => S.look('Oren', 'Lisuna.face', .6).set('Oren', { nod: -.08 }, .4)]],
    Dara: [[0, S => eyes(S, 'Dara').face('Dara', HARD)], [.5, S => S.hand('Dara', 'l', 'Lisuna.shoulder', .6, 'half')], [1.1, S => S.set('Dara', { lean: -.30, drop: .06 }, .7)], [2.4, S => S.set('Dara', { lean: 0, drop: 0 }, .6).look('Dara', 'Lisuna.face', .5)]],
    Ivo: [[0, S => eyes(S, 'Ivo').face('Ivo', { wide: .4, browIn: .5 }).set('Ivo', { step: .12 }, .5)], [1.3, S => S.look('Ivo', 'Lisuna.face', .4).face('Ivo', HARD)]],
    Nessa: [[0, S => eyes(S, 'Nessa')], [.6, S => S.look('Nessa', 'away', .5)], [1.6, S => S.look('Nessa', 'Lisuna.belly', .4).hand('Nessa', 'r', 'Lisuna.belly', .7, 'pinch').rub('Nessa', 'r', .012, 1.6)]] };
  const REPLY = {
    Ralena: { goat: [[0, S => S.hand('Ralena', 'r', '', .6, 'rest').face('Ralena', SOFT)], [.6, S => S.set('Ralena', { nod: .16 }, .2)], [1.0, S => S.set('Ralena', { nod: 0 }, .4)]], own: [[0, S => S.hand('Ralena', 'l', 'Lisuna.arm', .5, 'half').hand('Ralena', 'r', 'Lisuna.belly', .5, 'spread').face('Ralena', { wide: .4, browIn: .7 })]],
      man: [[0, S => S.hand('Ralena', 'l', 'Lisuna.left', .6, 'cup').hand('Ralena', 'r', 'Lisuna.right', .6, 'cup').look('Ralena', 'Lisuna.right', .4).face('Ralena', HURT)], [1.6, S => S.look('Ralena', 'away', .5)], [2.6, S => S.look('Ralena', 'Lisuna.face', .5)]],
      lie: [[0, S => S.hand('Ralena', 'r', 'Lisuna.belly', .4, 'pinch').rub('Ralena', 'r', .012, 1.4).look('Ralena', 'Lisuna.belly', .3)], [1.5, S => S.rub('Ralena', 'r', 0).hand('Ralena', 'r', 'front', .7, 'pinch').look('Ralena', 'Ralena.right', .4)], [2.4, S => S.look('Ralena', 'Lisuna.face', .5).face('Ralena', HURT).look('Lisuna', 'down', .6)]],
      quiet: [[0, S => S.look('Lisuna', 'down', .4)], [.6, S => S.hand('Ralena', 'r', 'Lisuna.cheek', .8, 'cup').face('Ralena', HURT)]] },
    Asha: { goat: [[0, S => S.hand('Asha', 'l', '', .3, 'rest').hand('Asha', 'r', '', .3, 'rest').face('Asha', { smile: .35, browIn: .3 }).set('Asha', { lean: .10 }, .3)]], own: [[0, S => S.hand('Asha', 'r', 'Lisuna.wrist', .4, 'half').hand('Asha', 'l', 'Lisuna.arm', .4, 'half').face('Asha', { browIn: .7, wide: .3 })]],
      man: [[0, S => S.face('Asha', { wide: .7, browIn: .8, jaw: .08 }, .15)], [.8, S => S.look('Asha', 'past', .3)], [1.8, S => S.look('Asha', 'Lisuna.face', .3).hand('Asha', 'l', 'Lisuna.arm', .4, 'half')]], lie: [[0, S => S.set('Asha', { lean: .12 }, .4).face('Asha', { smile: .3 }).look('Lisuna', 'down', .7)]], quiet: [[0, S => S.look('Lisuna', 'away', .4)], [.4, S => S.hand('Asha', 'l', 'Lisuna.arm', .5, 'half').face('Asha', HARD)]] },
    Oren: { goat: [[0, S => S.face('Oren', SOFT).set('Oren', { nod: .16 }, .25)], [.6, S => S.set('Oren', { nod: 0 }, .4)]], own: [[0, S => S.face('Oren', { wide: .4, browIn: .6 }).set('Oren', { step: .10 }, .4).hand('Oren', 'r', 'Lisuna.arm', .5, 'half')]], man: [[0, S => S.look('Oren', 'sea', .6).face('Oren', HARD)], [2.2, S => S.look('Oren', 'Lisuna.face', .5)]],
      lie: [[0, S => S.look('Oren', 'Lisuna.face', .3).face('Oren', HARD)], [1.2, S => S.look('Lisuna', 'away', .4)], [2.2, S => S.set('Oren', { turn: .5 }, .8).look('Oren', 'away', .6)]], quiet: [[0, S => S.set('Oren', { nod: .14 }, .3)], [.8, S => S.set('Oren', { nod: 0, turn: .7 }, .7).look('Oren', 'away', .6)]] },
    Dara: { goat: [[0, S => S.set('Dara', { lean: -.22, drop: .05 }, .5).look('Dara', 'Lisuna.knee', .4).hand('Dara', 'r', 'Lisuna.knee', .7, 'point')], [2.2, S => S.set('Dara', { lean: 0, drop: 0 }, .6).hand('Dara', 'r', '', .6, 'rest').look('Dara', 'Lisuna.face', .5)]], own: [[0, S => S.hand('Dara', 'l', 'Lisuna.arm', .4, 'half').hand('Dara', 'r', 'Lisuna.arm', .6, 'pinch').look('Dara', 'Lisuna.arm', .3)]], man: [[0, S => S.look('Dara', 'sea', .4).face('Dara', HARD)], [1.2, S => S.look('Dara', 'Lisuna.face', .4)]],
      lie: [[0, S => S.hand('Dara', 'r', 'Lisuna.belly', .5, 'point').look('Dara', 'Lisuna.belly', .3)], [1.1, S => S.hand('Dara', 'r', 'Lisuna.shoulder', .9, 'point')], [2.0, S => S.look('Dara', 'Lisuna.face', .3).face('Dara', HARD).look('Lisuna', 'down', .5)]], quiet: [[0, S => S.hand('Dara', 'l', '', .5, 'rest').hand('Dara', 'r', 'belt', .7, 'grip').look('Dara', 'sea', .7)]] },
    Ivo: { goat: [[0, S => S.face('Ivo', { smile: .35, brow: .2 })]], own: [[0, S => S.hand('Ivo', 'r', 'Lisuna.shoulder', .4, 'half').face('Ivo', { wide: .4, browIn: .6 })], [1.2, S => S.look('Ivo', 'home', .4)]], man: [[0, S => S.look('Ivo', 'sea', .3).face('Ivo', HARD)], [1.2, S => S.look('Ivo', 'Lisuna.face', .4)]],
      lie: [[0, S => S.face('Ivo', { smile: .35, brow: .2 }).look('Ivo', 'Lisuna.right', .5)], [1.0, S => S.look('Lisuna', 'Lisuna.right', .4).hand('Lisuna', 'r', 'front', .6, 'spread')], [2.2, S => S.look('Ivo', 'Lisuna.face', .5).face('Ivo', { smile: 0, browIn: .4 }, .6)]], quiet: [[0, S => S.set('Ivo', { nod: .12 }, .3)], [.8, S => S.set('Ivo', { nod: 0 }, .4).look('Ivo', 'sea', .7)]] },
    Nessa: { goat: [[0, S => S.rub('Nessa', 'r', 0).hand('Nessa', 'r', '', .6, 'rest').face('Nessa', SOFT)]], own: [[0, S => S.hand('Nessa', 'l', 'Lisuna.arm', .4, 'half').look('Nessa', 'Lisuna.belly', .3)]], man: [[0, S => S.look('Nessa', 'away', .4)], [.9, S => S.hand('Nessa', 'r', 'Lisuna.hand', .7, 'cup').look('Nessa', 'Lisuna.face', .5)]] } };
  /* with the thing in her hands her mother has only her eyes to answer with */
  const HELD = { goat: [[0, S => S.face('Ralena', SOFT).look('Ralena', 'Ralena.right', .4)], [1.0, S => S.set('Ralena', { nod: .16 }, .3)], [1.6, S => S.set('Ralena', { nod: 0 }, .4).look('Ralena', 'Lisuna.face', .5)]], own: [[0, S => S.face('Ralena', { wide: .4, browIn: .7 }).look('Ralena', 'Lisuna.belly', .3)], [1.1, S => S.look('Ralena', 'Lisuna.arm', .4)], [2.0, S => S.look('Ralena', 'Lisuna.face', .4)]],
    man: [[0, S => S.face('Ralena', HURT).look('Ralena', 'Lisuna.face', .3)], [1.3, S => S.look('Ralena', 'away', .5)], [2.5, S => S.look('Ralena', 'Lisuna.face', .5)]], lie: [[0, S => S.look('Ralena', 'Ralena.right', .4)], [1.5, S => S.look('Ralena', 'Lisuna.face', .6).face('Ralena', HURT).look('Lisuna', 'down', .6)]], quiet: [[0, S => S.look('Lisuna', 'down', .4)], [.8, S => S.face('Ralena', HURT).look('Ralena', 'Lisuna.face', .6)]] };
  for (const k in HELD) { const a = REPLY.Ralena[k], b = HELD[k], out = []; for (const [t, f] of a) out.push([t, S => { if (!M.holding) f(S); }]); for (const [t, f] of b) out.push([t, S => { if (M.holding) f(S); }]); REPLY.Ralena[k] = out.sort((p, q) => p[0] - q[0]); }
  REPLY.Nessa.lie = REPLY.Nessa.quiet = REPLY.Nessa.man;
  const L = []; for (const w of WHO) { L.push([esc(ASK[w]), { hold: 2.4, act: ROWS[w] }], [esc(AGAIN[w]), { hold: 2.2, act: ROWS[w] }]); for (const k in SAYS[w]) L.push([esc(SAYS[w][k]), { hold: 2.6, act: REPLY[w][k] }]); }
  L.push([/^“This was behind the others\.”/, { hold: 3.0, act: [[0, S => S.look('Ralena', 'Lisuna.face', .3).look('Lisuna', 'Ralena.right', .4).face('Ralena', HURT)], [1.4, S => S.look('Ralena', 'Ralena.right', .5)], [2.4, S => S.look('Ralena', 'Lisuna.face', .5)]] }]);
  A.add(L, NEAR);
})();
