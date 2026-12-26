/* =====================================================================================================================
   055zzz7p HAIRCUT16: what Mateo does about his hair, and what people make of it. How long it is, is HAIRGROW16's (055zzz7o).
   What:
     - At still water, in "Look at your reflection" (055zy), a row "Your hair" beside "Your beard". With a knife he can cut it shorter, never longer: lock by lock, the hand on the lock and
       the blade sawing through it, and the lock falls into the water. He cannot see the back of his own head, so it ends up a little shorter than he meant, more so with cold hands, in wind or
       in the dark (BEARD16.conditions). From 20 cm he can tie it back or let it down. In a river he can rinse salt and dust out. Butter combed through keeps long ends from breaking.
     - Gil has shears as well as the razor. He cuts to the length that was asked for, and he alone takes it off to the skin. The same log as for the beard, another talk.
     - Goat butter comes from people: Oren, Lina and Inés give a man with dry ends some, once in a while. Nothing is for sale.
     - People see it, only when they face him, seldom, and never the same thing twice. For the settlers hair to the shoulder is old gentlemen's hair and shorn hair is sickness, church or the
       law. For the Keilan it is the other way about: they cut theirs for somebody lost (docs/HAIR-AND-LOSS.md). So whoever of them first sees him shorn or cropped asks one thing, "Who?",
       and waits. What he answers is remembered. Before they share words (HH.contact18) it is one word of theirs, "Hain?", whose, with a hand to their own hair, and he answers with his hands.
   Why: Jessie, 25 Dec 2026: "Look at red dead 2 beard growing system and try to do something like that"; "that way there's a hair growth system in the game"; "the short hair on the other
     characters shows how much they've lost".
   Research: docs/research/CASTILIAN-FACES.md 4.11 (young men's hair cut "a la guisa de Castilla", neither cropped nor long; the synod of 1497; the shorn thieves of the old charter of Béjar),
     docs/HAIR-AND-LOSS.md. That the Keilan read a stranger's short hair this way is a game inference [G].
   Save: in hair16 (055zzz7o), all optional.
   Frame rules: the locks that fall are eight, made once; one look a second for who sees him.
   ===================================================================================================================== */
const HAIRCUT16 = (() => {
  const H = HAIRGROW16, B = BEARD16, api = { on: true, err: null }, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const fail = x => { api.err = api.err || String(x && x.stack || x); }, cid = B.isOf, st = () => H.state(), now = () => dayCount + (typeof tod === 'number' ? tod : 0);
  const founder = () => { try { return playerDNA()?.castId === 'pc.founder'; } catch (_) { return false; } }, SELF = B.rigs.SELF, scene = B.scene, put = B.put, W = ALVARO_WEAR;

  /* ---------- the locks that fall ---------- */
  const HAIR = [.060, .046, .036], TIP = [.095, .072, .055];
  C117_BUILD.lock16b = d => { for (let s = 0; s < 5; s++) { const a = s * 1.256, w = .010 + .004 * (s % 2), rows = []; for (let i = 0; i <= 8; i++) { const u = i / 8, t = Math.sin(u * Math.PI); rows.push([u - .5, .004 + w * (.35 + .65 * t) * (1 - .5 * u), .003 + .007 * t * (1 - .5 * u), Math.sin(u * 5.2 + s) * .055 + Math.cos(a) * .012 * u, i > 5 ? TIP : HAIR]); } const n0 = d.length; B.loft(d, rows, 5); for (let i = n0; i < d.length; i += 9) d[i] += Math.sin(a) * .014 + Math.sin((d[i + 1] + .5) * 4.4 + s * 2) * .030; } };
  C117_BUILD.shears16b = d => { /* two blades on a pin, a loop for the thumb and one for the fingers */ const IRON = [.36, .36, .37], EDGE = [.66, .67, .68]; for (const s of [-1, 1]) { const n0 = d.length;
      B.loft(d, [[.055, .0022, .0060, s * .001, IRON], [.075, .0020, .0075, 0, IRON], [.12, .0016, .0062, s * .0005, EDGE], [.175, .0008, .0014, s * .002, EDGE]], 4, true); B.loft(d, [[-.045, .0024, .0030, s * .020, IRON], [-.030, .0026, .0032, s * .024, IRON], [-.010, .0026, .0032, s * .019, IRON], [.020, .0028, .0036, s * .008, IRON], [.060, .0026, .0046, 0, IRON]], 6); B.loft(d, [[-.045, .0024, .0030, s * .020, IRON], [-.052, .0024, .0030, s * .012, IRON], [-.044, .0024, .0030, s * .006, IRON], [-.020, .0024, .0030, s * .007, IRON], [.004, .0024, .0030, s * .012, IRON]], 6);
      const c = Math.cos(s * .10), n = Math.sin(s * .10); for (let i = n0; i < d.length; i += 9) { const y = d[i + 1] - .062, z = d[i + 2]; d[i + 1] = .062 + y * c - z * n; d[i + 2] = y * n + z * c; const ny = d[i + 4], nz = d[i + 5]; d[i + 4] = ny * c - nz * n; d[i + 5] = ny * n + nz * c; d[i] += s * .0012; } } };
  const FALL = [], DRAW = []; for (let i = 0; i < 8; i++) FALL.push({ m: 'lock16b', M: new Float32Array(16), on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, wa: 0, len: .1, t: 0, floor: 0, down: false }); let fallI = 0, fallLast = 0;
  function drop(PM, cm, floor) { const q = FALL[fallI = (fallI + 1) % 8], s = Math.hypot(PM[4], PM[5], PM[6]) || 1; q.on = true; q.down = false; q.t = 0; q.x = PM[12] + PM[4] / s * .10; q.y = PM[13] + PM[5] / s * .10; q.z = PM[14] + PM[6] / s * .10; q.vx = (Math.random() - .5) * .16; q.vy = -.15; q.vz = (Math.random() - .5) * .16; q.a = Math.random() * 6.28; q.b = .3; q.wa = (Math.random() - .5) * 5; q.len = cl(cm / 100, .035, .22); q.floor = floor; }
  function falling(dt) {
    let any = false; for (const q of FALL) { if (!q.on) continue; q.t += dt; if (!q.down) { q.vy = Math.max(-1.7, q.vy - 5.2 * dt); q.x += (q.vx + Math.sin(q.t * 7) * .10) * dt; q.z += (q.vz + Math.cos(q.t * 6) * .10) * dt; q.y += q.vy * dt; q.a += q.wa * dt; q.b += (1.45 - q.b) * dt * 2.2; if (q.y <= q.floor + .012) { q.y = q.floor + .012; q.down = true; q.b = 1.52; if (!B.gil.on) q.t = 0; } } else if (!B.gil.on) { q.x += q.vx * .25 * dt; q.z += q.vz * .25 * dt; q.a += dt * .12; if (q.t > 9) q.on = false; } else if (q.t > 90) q.on = false;
      const ca = Math.cos(q.a), sa = Math.sin(q.a), cb = Math.cos(q.b), sb = Math.sin(q.b), l = q.len, w = .55 + l * 2.2, M = q.M; M[0] = ca * w; M[1] = 0; M[2] = -sa * w; M[3] = 0; M[4] = sa * sb * l; M[5] = cb * l; M[6] = ca * sb * l; M[7] = 0; M[8] = sa * cb * w; M[9] = -sb * w; M[10] = ca * cb * w; M[11] = 0; M[12] = q.x; M[13] = q.y; M[14] = q.z; M[15] = 1; any = true; }
    return any;
  }
  HH.on('drawAmbient:after', L => { if (!fallLast) return; try { const t = performance.now() / 1000, dt = Math.min(.05, Math.max(0, t - fallLast)); fallLast = t; if (!falling(dt)) { fallLast = 0; return; } DRAW.length = 0; for (const q of FALL) if (q.on) DRAW.push(q); const keep = C117.q; C117.q = DRAW; try { c117Draw(L); } finally { C117.q = keep; restoreProgE(); } } catch (x) { fail(x); } }, { id: 'drawAmbient@haircut16', owner: 'claude1', order: 1201 });
  function snip(soft) { B.scrape(.16, .9, true); setTimeout(() => B.scrape(.12, .7, true), soft ? 210 : 260); }

  /* ---------- at the water ---------- */
  const LOCKS = [
    { n: 'The right side', c: [.082, -.018, -.112], d: [.052, -.062, -.040], l: [.076, -.052, -.128], ld: [-.030, -.050, -.030], yaw: -.34, pitch: .06, s: [-.2, .1, 1] },
    { n: 'The left side', c: [-.088, -.014, -.092], d: [.084, -.052, -.066], l: [-.098, -.050, -.090], ld: [-.030, -.055, -.012], yaw: .36, pitch: .06, s: [.2, .1, 1] },
    { n: 'The back, by feel', c: [.040, .010, .112], d: [.072, -.030, .010], l: [-.034, .014, .112], ld: [-.066, -.030, .008], yaw: .10, pitch: .34, s: [-1, 0, .1] }];
  const NAMES = { crop: 'Crop it close', short: 'Cut it short', waves: 'Cut it back to your ears', collar: 'Cut it off at the collar' }, hold = { to: '', i: 0, t: 0, phase: '', note: '', c: null, from: 0, n: 0, act: '' };
  const river = () => { const w = W.active ? W.spot() : null; return !!w && typeof st116RiverW === 'function' && !!st116RiverW(w.x, w.z); };
  function face() {
    const s = st(), v = H.cm(), id = H.stage(), out = [H.tied() ? 'Tied back with a strip of leather, and some of it already out of it.' : { shorn: 'Skin, and a shadow on it. The wind finds every part of your head.', crop: 'Short enough to stand up by itself.', short: 'Short, and beginning to bend at the ends.', waves: 'Dark, and wavy, and in your eyes when you look down.', collar: 'It touches your collar now.', shoulder: 'It lies on your shoulders.' }[id]];
    if (v > 9 && s.dry > .62 && s.oil < .3) out.push('The ends are dry, and they snap.'); else if (v > 6 && s.oil > .4) out.push('The butter still shines in it.'); if (s.wet > .5) out.push('It is wet through.'); return out.join(' ');
  }
  function row() { return founder() ? { id: 'hair16', n: 'Your hair', note: H.tied() ? 'Tied back' : H.stageOf(H.cm()).name, fn: () => menu() } : null; }
  function menu(said) {
    const s = st(), k = B.knife(), c = B.conditions(), rows = [], v = H.cm(); scene.job = JOB; scene.on = true; scene.kn = k; scene.phase = 'hair'; hold.phase = 'menu'; SELF.held = null; SELF.L.to = SELF.R.to = 0; SELF.Yaw = SELF.Pitch = 0; B.view = true; document.body.classList.add('beard16');
    if (k) for (const id of ['collar', 'waves', 'short', 'crop']) if (H.can(id)) rows.push({ id: 'hair16-' + id, n: NAMES[id], fn: () => begin(id) });
    if (v >= H.TIE) rows.push(H.tied() ? { id: 'hair16-down', n: 'Let it down', fn: () => hands('down') } : { id: 'hair16-tie', n: 'Tie it back', fn: () => hands('tie') });
    if (river() && v > 1.5 && s.dry > .22) rows.push({ id: 'hair16-rinse', n: 'Rinse it out', fn: () => hands('rinse') }); if (s.butter > 0 && v > 6 && s.oil < .5) rows.push({ id: 'hair16-butter', n: 'Comb butter through it', note: s.butter > 1 ? s.butter + ' left' : 'the last of it', fn: () => hands('butter') });
    if (!rows.length) rows.push({ id: 'hair16-leave', n: 'Leave it', fn: B.close });
    const shaky = B.shake(c) > .28 && rows.some(r => /collar|waves|short|crop/.test(r.id)); W.page = { title: 'Your hair', note: said || face() + (k ? shaky ? ' Your hand is not steady. It will come out shorter than you mean.' : '' : ' You have no knife.'), rows, back: B.close, leave: rows[0].id === 'hair16-leave' ? 'Back' : 'Leave it' }; W.select(0);
  }
  function begin(id) { hold.to = id; hold.i = 0; hold.t = 0; hold.phase = 'wait'; hold.note = ''; hold.c = B.conditions(); hold.from = H.cm(); if (H.tied()) H.tie(false); SELF.held = 'knife'; for (const a of [SELF.L, SELF.R]) { a.w = 0; a.fresh = true; a.to = 1; a.roll = 0; a.out = .55; } SELF.last = performance.now() / 1000; aim(0); for (const a of [SELF.L, SELF.R]) { a.c.set(a.C); a.d.set(a.D); a.s.set(a.S); } page(); }
  function aim(u) { const q = LOCKS[hold.i], a = SELF.R, l = SELF.L, saw = u > 0 && u < 1 ? Math.sin(u * 26) * .013 : 0, pull = .012 * ease(u * 4); put(a.C, q.c[0] + q.s[0] * saw, q.c[1] + q.s[1] * saw, q.c[2] + q.s[2] * saw); put(a.D, q.d[0], q.d[1], q.d[2]); put(a.S, q.s[0], q.s[1], q.s[2]); put(l.C, q.l[0], q.l[1] - pull, q.l[2]); put(l.D, q.ld[0], q.ld[1], q.ld[2]); put(l.S, 0, -1, 0); SELF.Yaw = q.yaw; SELF.Pitch = q.pitch; }
  function page() { const w = hold.phase === 'wait'; W.page = { title: NAMES[hold.to], leave: hold.i ? 'Back' : 'Stop', note: (hold.note ? hold.note + ' ' : '') + LOCKS[hold.i].n + '.', rows: [{ id: 'hair16-saw', n: w ? 'Take hold and cut' : '…', fn: saw }], back: stop }; W.select(0); }
  function saw() { if (hold.phase !== 'wait' || SELF.R.w < .8) return; hold.phase = 'saw'; hold.t = 0; hold.n = 0; hold.note = ''; page(); }
  function stop() { if (hold.i || hold.phase === 'saw') { if (hold.phase === 'wait') { hold.note = 'You cannot leave it like this.'; page(); } return; } menu(); }
  function done() {
    const id = hold.to, q = H.LENGTHS.find(x => x.id === id), T = B.shake(hold.c), less = (.04 + .30 * T) * (.4 + .6 * Math.random()), v = q.cut * (1 - less), r = H.cutBy(null, id, { cm: v }); st().meant = q.cut; api.last = { to: id, by: null, cm: v, less, r }; hold.phase = 'menu'; B.water();
    menu(less > .14 ? 'You evened it, and then you evened it again. It is shorter than you meant.' : { crop: 'What is left of it stands up by itself.', short: 'Your neck is cold, and you can see everything.', waves: 'It stays out of your eyes. Mostly.', collar: 'Straight enough, as far as you can feel.' }[id]);
  }
  /* both hands in it: tied, let down, rinsed, combed */
  function hands(act) { hold.act = act; hold.phase = 'hands'; hold.t = 0; hold.n = 0; SELF.held = null; for (const a of [SELF.L, SELF.R]) { a.w = 0; a.fresh = true; a.to = 1; a.roll = 0; a.out = act === 'rinse' ? .7 : .9; } SELF.last = performance.now() / 1000; both(0); for (const a of [SELF.L, SELF.R]) { a.c.set(a.C); a.d.set(a.D); a.s.set(a.S); }
    W.page = { title: 'Your hair', leave: '…', note: { tie: 'You gather it at the back of your neck.', down: 'You pull the knot loose.', rinse: 'You put your head under.', butter: 'You warm it in your palms first.' }[act], rows: [{ id: 'hair16-wait', n: '…', off: true }], back: () => { } }; W.select(0); if (act === 'rinse') B.water(); }
  function both(u) { const back = hold.act === 'tie' || hold.act === 'down', k = back ? .5 + .5 * Math.sin(u * 13) : .5 - .5 * Math.cos(u * 6.28 * 2.5); for (const s of [-1, 1]) { const a = s < 0 ? SELF.L : SELF.R; if (back) { put(a.C, s * (.018 + .016 * k), .022 + .01 * k, .118); put(a.D, s * .066, -.022, .012); } else { put(a.C, s * (.074 - .012 * k), .118 - .070 * k, -.040 + .110 * k); put(a.D, s * .060, -.030, -.012); } put(a.S, 0, -1, 0); } SELF.Pitch = back ? .20 : hold.act === 'rinse' ? .52 : .16; SELF.Yaw = 0; }
  const DUR = { tie: 2.6, down: 1.5, rinse: 3.0, butter: 3.2 };
  const JOB = {
    tick(dt) {
      if (hold.phase === 'menu') return; hold.t += dt;
      if (hold.phase === 'wait') { aim(0); return; }
      if (hold.phase === 'saw') { const u = hold.t / 1.7; aim(u); if (hold.n < 3 && u > .14 + hold.n * .26) { hold.n++; B.scrape(.30, 1, false); try { rumble(.10, .10, 120); } catch (_) {} }
        if (u >= 1) { const q = H.LENGTHS.find(x => x.id === hold.to), sp = W.spot(); fallLast = fallLast || performance.now() / 1000; drop(SELF.PM, hold.from - q.cut, sp && typeof sw119Surface === 'function' ? sw119Surface(sp.x, P.y, sp.z) ?? P.y : P.y); hold.i++; hold.t = 0; if (hold.i >= LOCKS.length) { hold.i = LOCKS.length - 1; done(); return; } hold.phase = 'wait'; if (hold.i === 2) hold.note = 'You cannot see this part.'; page(); } return; }
      const u = hold.t / DUR[hold.act]; both(u); if (u > .8) SELF.L.to = SELF.R.to = 0; if (hold.act === 'rinse' && hold.n === 0 && u > .45) { hold.n = 1; B.water(); }
      if (u >= 1) { const s = st(); let say = ''; if (hold.act === 'tie') { H.tie(true); say = 'It stays, for now.'; } else if (hold.act === 'down') { H.tie(false); say = 'It falls where it likes.'; } else if (hold.act === 'rinse') { H.care({ rinse: .5 }); s.oil *= .5; s.wet = 1; say = 'The water runs grey, then clear.'; } else { s.butter = Math.max(0, s.butter - 1); H.care({ oil: .8 }); say = 'It smells of goat, and it lies down.'; } B.wash && hold.act === 'rinse' && B.wash(.6); menu(say); }
    },
    /* hit, or called away: what is cut is cut */
    left() { if (hold.i > 0 && (hold.phase === 'wait' || hold.phase === 'saw')) { const q = H.LENGTHS.find(x => x.id === hold.to); H.cutBy(null, hold.to, { cm: q.cut * .8 }); hold.i = 0; } hold.phase = 'menu'; }
  };

  /* ---------- Gil and the shears ---------- */
  const TALK = {
    open: { paid: ['(He sets the log on its end.) “Sit. I have shears too. Same barber.”', '“That again? Two coins. You grow it, I cut it, one of us is paid.”'], owed: ['(He turns the log on its end and takes the shears off his belt.) “Sit. It goes on the bill, under the shave.”', '“Sit. The bill is getting a second page.”'], refused: ['(He looks at the back of your neck for a while.) “Sit, then. Turn round.”', '(He points at the log with the shears.)'] },
    ask: { l: '(A lock falls on your knee. He looks at the ends of it.) “Who cut this last?”', a: [['barber', '“A barber. In Burgos.”', '“No barber did this.” (Snip.) “But keep Burgos. It is a good word.”', 0, 'He said a barber in Burgos cut his hair. No barber did.'], ['fire', '“Someone who kept a stool by the fire for it.”', '(The shears stop, and go on.) “And then?” (You say nothing. He lets it be nothing.)', 1, 'Somebody used to cut his hair by a fire, on a stool. He would not say who.'], ['self', '“I did.”', '“It shows from behind.”', 0, 'He cuts his own hair. It shows.']] },
    quiet: '(He works along your neck without a word. Hair falls past your eyes.)',
    end: { shorn: ['(He blows the hair off your neck and walks once round you.) “Fever, monk or thief. Let them pick.”', '“There. Nothing left to argue with.”'], crop: ['“Short. Nobody can drag you by that.”'], short: ['“There. Cut like Castile. More or less.”'], waves: ['“I left you enough to push out of your eyes. You like doing that.”'], collar: ['“Straight across. I have cut rope with less care.”'] } };
  const WANT = { shorn: '“All of it. To the skin.”', crop: '“Crop it close.”', short: '“Short, but leave me something.”', waves: '“Back to my ears.”', collar: '“Only the ends. To the collar.”' };
  const gilSay = (list, n) => list[Math.min(list.length - 1, n)];
  function gilCan(e) { try { return founder() && !!e && !!e.v && !e.dead && e.v.name === 'Gil' && !e.v.captive && !e.hidden && !IN.on && !bmOn && !CB.swing && B.gilState() !== 'enemy' && nearStoryActor69(e) && s118Private(e) && H.LENGTHS.some(q => H.can(q.id)) && st().day.gil !== dayCount; } catch (_) { return false; } }
  HH.on('actionsFor:filter', a => { try { const e = tgtEnt; if (e && e.v && e.v.name === 'Gil' && gilCan(e) && !a.some(o => o.n === 'Ask Gil to cut your hair')) B.onPageTwo(a, { n: 'Ask Gil to cut your hair', ic: '', fn: () => gilStart(e) }); } catch (_) {} return a; }, { id: 'actionsFor@haircut16-gil', owner: 'claude1', order: 1212 });
  function gilStart(e) {
    if (!gilCan(e)) return false; const mode = B.gilState(), n = st().day.n, ids = H.LENGTHS.map(q => q.id).filter(H.can).reverse(), one = id => ({ id, text: WANT[id], run: () => gilWork(e, id) }), no = { id: 'no', text: '“Another day.”', run: () => endStoryScene69() }; B.gil.mode = mode;
    const list = ids.length <= 3 ? ids.map(one) : [one(ids[0]), one(ids[1]), { id: 'shorter', text: '“Shorter than that.”', run: () => B.gilPage(e, 'how', '(He opens and closes the shears twice.) “How much shorter?”', ids.slice(2).map(one)) }];
    return playStoryScene69({ id: 'beard16-ask-hair', actor: e, title: 'Gil · the shears', gesture: 'listen', line: gilSay(TALK.open[mode] || TALK.open.owed, n), choices: list.concat(no) });
  }
  const GJ = { held: 'shears', title: 'Gil · the shears', e: null, to: '', from: 0, asked: false,
    aim(g, R, SIT) { const u = ease(cl(g.st / 1.2)), k = g.i % 3, q = [[.070, .020, .030, .080, -.026, .060], [.020, -.012, .098, .070, -.030, .066], [-.052, .006, .066, .080, -.034, .070]][k], a = R.R, l = R.L, x = g.done ? .12 : 0; put(a.C, q[0] + x, q[1] + .030 * u, q[2]); put(a.D, q[3], q[4], q[5]); put(a.S, .3, .2, 1); put(l.C, q[0] - .050, q[1] + .045 + .02 * u, q[2] + .004); put(l.D, -.050, -.004, .058); put(l.S, 0, 1, 0); SIT.Pitch = g.done ? -.02 : k === 1 ? .30 : .16; SIT.Yaw = g.done ? -.20 : k === 0 ? -.26 : k === 2 ? .24 : 0; },
    sound(g) { if (g.done) return; snip(true); if (g.i > 0 || g.st > 0 || g.t > .5) { fallLast = fallLast || performance.now() / 1000; drop(B.rigs.GILS.PM, Math.max(2, GJ.from - (H.LENGTHS.find(q => q.id === GJ.to) || { cut: 2 }).cut), g.gy); } },
    left() { /* he got up before it was done: it is cut all the same, and Gil saw to it that it is even */ if (!GJ.cut) { H.cutBy(GJ.e, GJ.to, {}); try { npcSay(GJ.e, 'Go on, then. It is even. That is all it is.', 3600); } catch (_) {} } GJ.cut = true; } };
  function gilWork(e, to) {
    const s = st(), n = s.day.n; GJ.e = e; GJ.to = to; GJ.from = H.cm(); GJ.cut = false; s.day.gil = dayCount; if (B.gil.mode === 'paid' && n > 0 && (law.purse || 0) >= 2) law.purse -= 2; B.seat(e, to, false, GJ); B.gil.shot = 'near';
    const fin = () => gilEnd(e, to); if (s.said['gil-who'] !== undefined) { if (!B.gilPage(e, 'hair-work', TALK.quiet, [{ id: 'on', text: '(Hold still.)', run: fin }])) B.gilOff(); return; }
    if (!B.gilPage(e, 'hair-who', TALK.ask.l, TALK.ask.a.map(([id, text, line, reg, mem]) => ({ id, text, run: () => { s.said['gil-who'] = dayCount; try { if (reg) addFriend(e, reg); remember68(e, 'hair-' + id, mem, id71(P)); } catch (_) {} B.gilPage(e, 'hair-answer', line, [{ id: 'on', text: '(Hold still.)', run: fin }]); } })))) B.gilOff();
  }
  function gilEnd(e, to) { const s = st(), r = H.cutBy(e, to, {}), k = 'gil-hair-' + to, line = gilSay(TALK.end[to], s.said[k] === undefined ? 0 : 1); GJ.cut = true; s.said[k] = dayCount; s.day.n++; api.last = { to, by: 'Gil', r }; B.gil.done = true; B.gil.off = true; B.gil.shot = 'end'; B.rigs.GILS.R.to = 0; try { remember68(e, 'haircut', 'I cut the steward’s hair.', id71(P)); } catch (_) {}
    if (!B.gilPage(e, 'hair-end', line, [{ id: 'up', text: '(Stand up.)', run: () => { B.gilOff(); endStoryScene69(); } }])) B.gilOff(); }

  /* ---------- what people say ---------- */
  const LINES = {
    'crew.fray-tomas': { shorn: 'Shorn for penance, I would understand. Is it penance, Don Álvaro?', crop: 'Nearly a cleric. Do not worry. Nobody would believe it.', shoulder: 'The synod told my brothers to cut theirs round at the ear. It said nothing about stewards. An oversight.' },
    'crew.battista': { shorn: 'There are towns that shear their thieves. Put the cap on, Don Álvaro, before somebody does a sum.', shoulder: 'My first patron wore his to the shoulder. He also died owing.', tied: 'Tidy. A creditor likes to see both ears.' },
    'crew.ines': { shorn: 'Good. Nothing can fall in the pot.', shoulder: 'Tie that back before you come near my fire.', tied: 'Better. Now the hands.' },
    'crew.arkaitz': { shorn: 'Good. Nothing to hold you by.', shoulder: 'I could lead you round the yard by that.', tied: 'A tail is still a handle.' },
    'crew.samuel': { shorn: 'Lice, or fever? If it was neither, wear the cap. This sun has no manners.', shoulder: 'Comb it wet. Then look at the comb.' },
    'crew.diego': { shorn: 'Two weeks out they did that to all of us, for the lice.', shoulder: 'The wind will put that in your eyes the day it matters.', tied: 'Tar it and you could go for a sailor.' },
    'crew.gil': { shorn: 'Like that you look like what you are.', shoulder: 'Very noble. Does it itch, Mateo?', tied: 'I knew a man who tied his like that. They found him by it.' },
    'orig.willa-reed': { collar: 'It reaches your collar. When you came it was at your ears.', shoulder: 'To the shoulder. You have been here that long.' },
    'orig.ivo-reed': { shoulder: 'Tie it. Then the staff. Again.' }, 'orig.toma-fen': { shoulder: 'Mind my fire. It likes hair.' }, 'orig.nessa-clay': { shoulder: 'Who are you growing it for?' },
    'orig.amara-vale': { shoulder: 'It covers your ears. Are you still listening?', tied: 'There is your face. Sit where I can see it.' }, 'orig.soren-moss': { shoulder: 'Long enough to braid, grandson. Nobody will offer. That is a thing one asks for.' },
    'orig.dara-wren': { crop: 'I heard you cut it at the water. I saw the hair go by.' }, 'orig.tobin-moss': { shoulder: 'I had thatch like that, on the… never mind. It suited the house.' }, 'orig.asha-wren': { shoulder: 'Long hair, long hair, and nobody to pull it.' }, 'orig.kellan-fen': { shoulder: 'Two hands and three fingers. I counted from behind.' },
    'orig.mira-vale': { shoulder: 'You let it grow and you let us see it. Good. I know what that costs a man over there.' } };
  const SETTLER = { shorn: ['Was it the fever, Don Álvaro?', 'Lice, sir? You can say it. We have all had them.'], crop: ['They crop them like that at the college.'], shoulder: ['My father’s lord wore his like that. He was late with the wages too.', 'Is long hair back, in Castile?'], tied: ['You could pass for a sailor, sir.'] };
  const GIVE = { 'orig.oren-clay': 'Dry. (He puts something wrapped in a leaf in your hand.) Goat butter. For the ends.', 'orig.lina-fen': 'Hair like thatch. Butter, and a day out of the sea. Take it, I have more goats than patience.', 'crew.ines': 'Your hair is breaking off in my flour. Here. Butter. Not for bread.' };
  const WHOSE = { id: 'h16hain', k: 'Hain?', gloss: 'who-of', en: 'Whose?', use: 'To someone who has cut their hair', words: [{ f: 'Hain', lemma: 'hai', sfx: ['n'] }] };
  try { if (typeof KEILAN72 !== 'undefined' && !KEILAN72.phrases.some(p => p.id === WHOSE.id)) KEILAN72.phrases.push(WHOSE); } catch (_) {}
  /* whether the two have words in common: his own Keilan, theirs of Castilian, or somebody beside them who has both */
  const words = e => { try { return !islander(e) || !HH.contact18 || HH.contact18.canUnderstand(e); } catch (_) { return true; } };
  const islander = e => !!e.v.native63, sight = () => H.tied() ? 'tied' : { shorn: 'shorn', crop: 'crop', collar: 'collar', shoulder: 'shoulder' }[H.stage()] || null;
  const hatted = () => { try { return law.outfit === 'alvaroMedieval1' && W.state().hat !== false; } catch (_) { return false; } };
  const lineFor = (e, k) => { const c = cid(e), L = c && LINES[c]; if (L) return c === 'crew.gil' && !s118Private(e) ? null : L[k] || null; if (islander(e)) return null; const l = SETTLER[k]; return l ? l[Math.abs(id71(e)) % l.length] : null; };
  /* "Who?" Only fresh: cut since he was last asked, and within some days */
  const askable = () => { const s = st(), k = H.stage(); return (k === 'shorn' || k === 'crop') && s.cutAt > 0 && now() - s.cutAt < 6 && s.asked !== s.cutAt; };
  function lately() { let best = null; try { for (const q of Object.values(S118.dead || {})) if (q.isl && q.name && dayCount - q.day < 14 && (!best || q.day > best.day)) best = q; } catch (_) {} return best; }
  function ask(e) { const s = st(); s.asked = s.cutAt; s.asker = id71(e); s.askDay = dayCount; if (words(e)) npcSay(e, '(Their eyes go to your head, and stay there.) Who?', 4200); else { hearPhrase72(WHOSE); npcSay(e, WHOSE.k, 4200); caption('Their hand goes to their own hair, and then points at yours.'); } try { remember68(e, 'hair-who', 'The steward had cut off his hair. I asked him who it was for.', id71(P)); } catch (_) {} }
  const waits = e => { const s = st(); return s.asker !== undefined && s.asker === id71(e) && dayCount - (s.askDay ?? -9) < 3; };
  HH.on('actionsFor:filter', a => { try { const e = tgtEnt; if (founder() && e && e.v && !e.dead && waits(e) && nearStoryActor69(e) && !a.some(o => o.hair16)) a.unshift({ n: words(e) ? 'Say who it was for' : 'Answer the hand at their hair', hair16: true, ic: '', fn: () => answer(e) }); } catch (_) {} return a; }, { id: 'actionsFor@haircut16-who', owner: 'claude1', order: 1213 });
  function answer(e) {
    const s = st(), d = lately(), list = [], spoken = words(e), mem = (k, m, f, line) => () => { s.asker = undefined; s.told = k; try { if (f) addFriend(e, f); remember68(e, 'hair-for-' + k, m, id71(P)); event71('hairFor', { person: id71(e), said: k, name: k === 'dead' ? d.name : undefined }); } catch (_) {} storyResponse69(e, line); };
    if (!spoken) return signs(e, d);
    if (d) list.push({ id: 'dead', text: '“For ' + d.name + '.”', run: mem('dead', 'He cut his hair for ' + d.name + '. Nobody had told him to.', 3, '(They say nothing for a while. Then they touch their own hair, where it was cut.) “Then you were there.”') });
    list.push({ id: 'road', text: '“A man on a road. Before I came here.”', run: mem('road', 'He cut his hair for a man on a road, before the ship. He has something of his and cannot give it back.', 2, '“Yours?” (You say that you have something of his, and no way to give it back.) “Then you cut the right thing.”') });
    list.push({ id: 'nobody', text: '“Nobody. It was hot.”', run: mem('nobody', 'He cut it off because it was hot.', -2, '(They look away first.) “Wear the cap, then. There are people here who will think you are one of us.”') });
    list.push({ id: 'quiet', text: '(Say nothing.)', run: mem('quiet', 'I asked him who it was for. He did not say. I did not ask again.', 0, '(They nod, as if that were an answer.)') });
    return playStoryScene69({ id: 'hair16-who', actor: e, title: (e.v.name || '') + ' · who was it for', gesture: 'listen', line: '(They wait. Nobody here cuts that much off for the look of it.)', choices: list });
  }
  /* the same question without a word in common. The name of the dead is the one thing that needs no translating */
  function signs(e, d) {
    const s = st(), end = (id, line) => playStoryScene69({ id: 'contact18-hair16-' + id, actor: e, title: (e.v.name || '') + ' · whose', gesture: 'listen', line, choices: [{ id: 'end', text: '(Step back.)', run: () => endStoryScene69() }] });
    const mem = (k, m, f, line) => () => { s.asker = undefined; s.told = k; try { if (f) addFriend(e, f); remember68(e, 'hair-sign-' + k, m, id71(P)); event71('hairFor', { person: id71(e), said: k, name: k === 'dead' ? d.name : undefined }); } catch (_) {} end(k, line); }, list = [];
    if (d) list.push({ id: 'dead', text: '(Say the name: ' + d.name + '.)', run: mem('dead', 'He cut his hair for ' + d.name + '. He had only the name to tell me with.', 3, '(The name they know. They say nothing for a while. Then they touch their own hair, where it was cut.)') });
    list.push({ id: 'road', text: '(Point back at the sea you came over.)', run: mem('road', 'He cut his hair for somebody on the other side of the sea. He pointed. I did not need more.', 2, '(They look at the sea for some time. Then an open hand on their own chest, and the same hand towards yours.)') });
    list.push({ id: 'nobody', text: '(Laugh, and fan your neck.)', run: mem('nobody', 'He cut it off because he was hot. He laughed when I asked.', -2, '(They do not laugh. They look away first.)') });
    list.push({ id: 'quiet', text: '(Shake your head.)', run: mem('quiet', 'I asked him who it was for. He shook his head. I did not ask again.', 0, '(They nod, as if that were an answer.)') });
    return playStoryScene69({ id: 'contact18-hair16-who', actor: e, title: (e.v.name || '') + ' · whose', gesture: 'listen', line: 'Hain?\n\n(One word, and a hand at their own hair, where it was cut. Then the hand turns over, open, towards yours.)', choices: list });
  }
  function react(e, k, t) { const s = st(), key = (cid(e) || 'u' + id71(e)) + '|' + k; s.said[key] = dayCount; npcSay(e, t, 2600 + t.length * 34); let f = 0; const c = cid(e); if (!islander(e) && c !== 'crew.gil' && k === 'shorn') f = -1; if (islander(e) && k === 'shoulder') f = 1;
    try { if (f) addFriend(e, f); remember68(e, 'hair-' + k, { shorn: 'The steward had his head shorn. I wondered what for.', shoulder: 'The steward had let his hair grow to his shoulders.' }[k] || 'I had a word with the steward about his hair.', id71(P)); event71('hairSeen', { person: id71(e), what: k }); } catch (_) {} }
  function give(e, c) { const s = st(); s.said['butter|' + c] = dayCount; s.butter = Math.min(6, (s.butter || 0) + 2); npcSay(e, GIVE[c], 6000); try { remember68(e, 'hair-butter', 'I gave the steward butter for his hair.', id71(P)); } catch (_) {} if (!s.said.butterGuide) { s.said.butterGuide = 1; toast('hair16butter', 'Goat butter. Comb it through at still water: hair that is looked after goes on growing.', 8000); } }

  /* ---------- once a second ---------- */
  let clock = 0;
  function second() {
    if (!founder() || paused || inMenu || IN.on || bmOn || CINE69.scene || W.active || P.riding) return; const s = st(), q = B.state(), v = H.cm();
    if (!s.said.guide && v >= 18) { s.said.guide = 1; toast('hair16guide', 'Your hair has reached your collar. Still water and a knife will see to it, or Gil. He has shears.', 8000); }
    if (q.quiet === null || now() < q.quiet || Math.random() > .3) return; const hat = hatted(), k = sight(), who = askable() && !hat, dry = v > 9 && s.dry > .62 && s.oil < .3 && s.butter < 2; if (!who && !k && !dry) return; let best = null, bd = 99, what = null;
    for (const e of villagers()) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d >= bd || d > 4.6 || !B.sees(e)) continue; const c = cid(e); let w = null; if (who && islander(e)) w = 'who'; else if (!words(e)) w = null; else if (dry && GIVE[c] && dayCount - (s.said['butter|' + c] ?? -99) > 6 && (islander(e) ? (e.v.friend ?? 0) > -5 : true)) w = 'give'; else if (k && !(hat && (k === 'shorn' || k === 'crop')) && s.said[(c || 'u' + id71(e)) + '|' + k] === undefined && lineFor(e, k)) w = 'say'; if (w) { best = e; bd = d; what = w; } }
    if (!best) return; q.quiet = now() + .3; if (what === 'who') ask(best); else if (what === 'give') give(best, cid(best)); else react(best, k, lineFor(best, k));
  }
  HH.on('tick:after', dt => { try { if (!running) return; clock += Math.min(+dt || .016, .25); if (clock >= 1) { clock = 0; second(); } } catch (x) { fail(x); } }, { id: 'tick@haircut16', owner: 'claude1', order: 1214 });
  HH.on('hygiene:washed', o => { try { if (o.who !== hookId102(P)) return; const w = HYG107.WAYS[o.way]; if (w && w.dirt) { H.care({ rinse: .6 * w.dirt }); const s = st(); s.wet = Math.max(s.wet || 0, .7); s.oil *= 1 - .5 * w.dirt; } } catch (_) {} }, { id: 'hygiene:washed@haircut16', owner: 'claude1' });
  W.extra.push(row);
  Object.assign(api, { menu, begin, saw, hands, hold, LOCKS, FALL, LINES, TALK, GIVE, gilCan, gilStart, ask, answer, askable, words, sight, second, face, row, react, give, lineFor, lately, GJ });
  if (typeof window !== 'undefined') window.HAIRCUT16 = api; return api;
})();
