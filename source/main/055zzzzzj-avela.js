/* ===================== [AVELA 16] BEGIN · owner claudeA · HH.avela16 =====================
   Jessie, 24 Dec 2026: "Also make sure that in the scene that Avela dies that you can see the blood mechanics shown".

   The scene is Ralena's memory at the supper (055zzzl): a raider cuts her husband's throat on the strand, the Pale come to him, and she cannot reach him.
   It had the blade, his hands at his throat and his fall, and no blood. This opens a real wound on him and lets the same systems that run everywhere else
   do the rest: 055zzzzze the wound, 055zzzzzf the hands that go to it, 055zzzzzh the beats, the drops and the sand, 055zzzzzg the hide he wears.

     the cut        one long cut, a little higher on one side. Both great arteries of the neck are under it, so it comes in beats, fast and then weaker.
                    His hands close on it; it runs between the fingers, down his chest and his cloak
     the raider     his hands and the arm with the steel; it drips from him as he walks off down the waterline
     on the sand    it grows under him while she runs to him, and it is still coming when she calls that he is right there. It stops before the Pale reach him
     the Pale       their hands, then their mouths
     the hotspot    when the cut comes back later (half a second, slowed) it is the first moment again: clean sand, the first beat, at the same slow pace

   Shown with care: one low shot was added, on the sand beside him while she calls his name (055zzzl, 'sand'), two seconds, his face turned away. The strand is
   chosen so that she can see him lying there from where she is held, and her lamp shows it.

   Research (docs/WOUNDS.md, "Avela"): [S, search summaries] about 415 to 470 ml a minute run through each common carotid; such a cut tends to start higher
   on one side; blood loss, air in the veins and breathing blood are what kill. [G] when he stops moving and when his heart stops: no source was found.

   It is a memory, nearly twenty years old: nothing of it is saved, none of it is evidence, and when it ends every trace on the strand goes. */
const AVELA16 = { on: true, err: null, live: false, wounds: 0, drips: 0, fed: 0, flashes: 0, ended: 0, seen: '' };
HH.avela16 = (() => {
  const M = AVELA16, W16 = HH.wounds16, B16 = HH.blood16, BL = HH.bleed16, CUT = 3.98, SLACK = 7.2, HEART = 26.4;
  const who = Object.create(null); let mem = null, was = 0, step = 0, tally = 0, next = 0, feedAt = 0, arm = false, stash = null;
  const NONE = [0, 0], body = { type: 'villager', asis16: true, x: 0, y: 0, z: 0, yaw: 0, v: { name: '', age: 27, dna: null } };
  const as = a => { body.x = a.x; body.y = a.y; body.z = a.z; body.yaw = a.yaw; body.v.age = a.age; body.v.dna = a.dna; return body; };
  /* where he was cut: across the front of the neck, both sides open */
  function cut(a) {
    const w = W16.add(as(a), 'neck', NONE, 'cut', .96, { a: .15, by: 'raider', fatal: 1 }); if (!w) return null; const r = W16.by.get(a.dna.uid); if (!r) return null;
    w.th = Math.PI; w.s = 0; w.L *= .82; w.ves = 'artery'; w.fl = 3.4; w.hs = SLACK - CUT; r.loss = 0; r.hp16 = .02; M.wounds++; return w;
  }
  const red = (a, k, o) => { if (a) BL.red(a.dna.uid, k, o); };
  function drip(a, t) { const b = B16.bones.get(a.dna.uid); if (!b || performance.now() - b.t > 400) return; const o = 6 * 16, B = b.B; BL.emit(B[o + 12], B[o + 13] - .42, B[o + 14], 0, 0, 0, 34 * (1 - (t - 5) / 9), a.dna.uid); M.drips++; }
  function start(m) { stop(); mem = m; was = m.clock; step = 0; tally = 0; next = 0; feedAt = 0; arm = false; M.live = true; }
  function stop() {
    if (!M.live) return; hotspot(false); for (const u of W16.mem) { W16.by.delete(u); B16.drop(u); B16.bones.delete(u); } BL.forget(); W16.mem.clear(); BL.state.rate = 1; BL.state.hush = false; BL.state.given = undefined; mem = null; M.live = false; M.ended++;
  }
  /* the hotspot is the first moment again: his soaked cloak and the dark sand are set aside, and put back after it */
  function hotspot(on) {
    if (!!stash === on) return; const f = who.Husband, r = who.Raider; if (!f || !r) return; const u = f.dna.uid, v = r.dna.uid;
    if (on) { stash = { w: W16.by.get(u), b: B16.by.get(u), r: B16.by.get(v) }; if (stash.b) B16.settle(stash.b); if (stash.r) B16.settle(stash.r); W16.by.delete(u); B16.by.delete(u); B16.by.delete(v); BL.clearAir(); BL.state.hush = true; BL.state.rate = .43; cut(f); M.flashes++; }
    else { W16.by.delete(u); B16.drop(u); B16.drop(v); if (stash.w) W16.by.set(u, stash.w); if (stash.b) B16.by.set(u, stash.b); if (stash.r) B16.by.set(v, stash.r); BL.clearAir(); BL.state.hush = false; BL.state.rate = 1; stash = null; }
  }
  function act(m) {
    if (!M.on || !m.started || m.finished || m.closed) return; if (mem !== m) start(m);
    for (const a of C117.cast) if (a.dna && a.who && who[a.who] !== a && (a.who === 'Husband' || a.who === 'Raider' || a.who.startsWith('Pale '))) { who[a.who] = a; W16.mem.add(a.dna.uid); }
    /* her clay lamp, set down a metre from him, is what shows it */
    const lp = C117.lights && C117.lights[0], hu = who.Husband; if (lp && hu && lp.r === 3.4 && m.flashing !== 'present') c117Light(lp.x + (hu.x - lp.x) * .25, lp.y + .6, lp.z + (hu.z - lp.z) * .25, 3.8, lp.c, m.clock > 11.55 ? 1.3 : 2, true);
    const t = m.clock, f = who.Husband, r = who.Raider; BL.state.given = (BL.state.given || 0) + Math.max(0, t - was); was = t; if (!f || t <= 0) return; M.seen = f.who; const flash = m.flashing;
    hotspot(flash === 'blade'); if (stash || flash) return;
    const wd = W16.by.get(f.dna.uid); if (wd && step < 3 && wd.w[0]) wd.w[0].r = performance.now() - (t - CUT) * 1000; /* the hands and the flow keep the scene's time */
    if (step === 0 && t >= CUT) { step = 1; if (cut(f)) { BL.back(as(f), W16.by.get(f.dna.uid).w[0], r); red(r, .5, { hands: 1 }); } }
    if (step === 1 && t >= CUT + .55) { step = 2; red(r, .8, { hands: 1, arms: 1 }); }
    if (r && t > 5.3 && t < 12 && t >= next) { next = t + .32 + (t - 5.3) * .11; drip(r, t); }
    const q = W16.by.get(f.dna.uid); if (!q) return; if (step === 2 && t >= HEART) { step = 3; q.dead = W16.now(); q.ff16 = 1; }
    /* the Pale: each as it gets to him (055zzzl brings them in one after another) */
    if (t >= 27 && t >= feedAt) { feedAt = t + 1.9; tally++; for (let i = 0; i < 5; i++) { const p = who['Pale ' + i], n = Math.floor((t - 26.7 - i * 1.31) / 1.9); if (!p || n < 1) continue; red(p, Math.min(1, .3 + n * .1), { hands: 1, arms: n > 2, mouth: n > 1, front: n > 5 }); M.fed++; }
      if (!arm) { arm = true; W16.add(as(f), 'arm', NONE, 'bite', .8, { h: .4, right: true, by: 'pale' }); W16.add(as(f), 'gut', NONE, 'bite', .9, { h: .16, by: 'pale' }); }
      if (tally < 12) BL.land(f.x + Math.sin(tally * 2.4) * .22, c117Gy(f.x, f.z), f.z + Math.cos(tally * 2.4) * .22, 9000 / (1 + tally * .3), 0, -1, 0, true); }
  }
  /* he falls on a sloping strand: his body lies along the slope instead of level, so his feet no longer hang in the air */
  let sx = 1e9, sz = 0, tilt = 0;
  HH.on('poseBones:pose', function (A, D, dn) {
    const f = who.Husband; if (!M.live || !f || !f.dna || dn.uid !== f.dna.uid || f.pose !== 'loss16') return; const k = clamp((f.k - 6) / 1.96, 0, 1); if (k <= 0) return;
    if (f.x !== sx || f.z !== sz) { sx = f.x; sz = f.z; const dx = -Math.sin(f.yaw) * .62, dz = -Math.cos(f.yaw) * .62; tilt = clamp(Math.atan2(c117Gy(sx + dx, sz + dz) - c117Gy(sx - dx, sz - dz), 1.24), -.5, .5); }
    A.P0[1] += tilt * k * k * (3 - 2 * k);
  }, { id: 'claudeA/avela16:slope', owner: 'claudeA', order: 9100 });
  /* nearly twenty years ago the trunks that lie on that shore now had not fallen */
  const log = n => typeof n === 'string' && n.charCodeAt(0) === 102 && n.startsWith('fall11');
  if (typeof ib82Add === 'function') { const old = ib82Add; ib82Add = function (n) { if (M.live && log(n)) return; return old.apply(this, arguments); }; }
  if (typeof l116Add === 'function') { const old = l116Add; l116Add = function (n) { if (M.live && log(n)) return; return old.apply(this, arguments); }; }
  const make = HH.ralenaMemory && HH.ralenaMemory.create;
  if (make) HH.ralenaMemory.create = function () {
    const m = make.apply(this, arguments), frame = m.frame, close = m.close;
    if (frame) m.frame = function () { const r = frame.apply(this, arguments); try { act(m); } catch (e) { M.err = 'act ' + String(e && e.stack || e).slice(0, 240); } return r; };
    if (close) m.close = function () { try { if (mem === m) stop(); } catch (e) { M.err = 'close ' + (e && e.message); } return close.apply(this, arguments); };
    return m;
  };
  HH.on('render:before', () => { if (M.live && mem && (mem.finished || mem.closed)) try { stop(); } catch (e) { M.err = 'end ' + (e && e.message); M.live = false; } }, { id: 'claudeA/avela16:end', owner: 'claudeA', order: 4 });
  return { state: M, stop, who };
})();
window.AVELA16 = AVELA16;
/* ===================== [AVELA 16] END ===================== */
