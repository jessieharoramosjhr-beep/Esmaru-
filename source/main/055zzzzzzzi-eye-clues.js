/* ===================== [EYE CLUES 16] BEGIN · owner claudeA · HH.eyeClues16 =====================
   Jessie, 28 Dec 2026: "make the sounds that are important clues to become more prominent"; "You should also be able to hear voices more prominently, footsteps".

   While the Eye is open you hear who walks near you. Until now nobody's step but your own made a sound.
     honest        only somebody who is really there and really moving, each step when the foot has gone its length, from where they are: left or right, duller behind you, dull through a wall or a hill.
     three at most what you are tracking first, then who is coming for you, then the nearest; what you face is louder.
     who it is     the ground gives the sound (055). A heavy body is lower, a child or a goat higher and quicker; a run is long and loud; a hurt leg comes late and light.
   Voices are brought forward in 055zzzzzzzh. Nobody murmurs in the distance: there is no recording of people talking among themselves yet, and nothing is invented.
   Lisuna's Eye (055zzzz) has it too, from the people and animals her own Eye knows.

   Research: docs/EAGLE-EYE-SENSES.md. [S] people hear sex, size and weight in footsteps, mostly from how low or high they are, and mood from how loud, fast and uneven. [G] every number here.
   Performance: the choice is made four times a second; between, three distances a picture. Four sound nodes a step, let go when it ends. Saves: nothing. Test: tests/eye-clues.cjs. */
HH.eyeClues16 = (() => {
  const REACH = 30, A = { on: true, err: null, steps: 0, last: null, chosen: 0, level: 1.05 }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const C = [0, 1, 2].map(() => ({ o: null, x: 0, z: 0, acc: 0, side: 0, v: 0 })), S3 = [1e9, 1e9, 1e9], O3 = [null, null, null], WAS = new WeakMap();
  const pale = e => e.type === 'husk' || e.type === 'wanderer' || e.type === 'burster';
  const tall = o => o.def ? (o.def.h || 1.7) * (o.sz111 || 1) : 1.65;
  const young = o => { try { return !!(o.v && (o.v.age < 13 || isKid(o))); } catch (_) { return false; } };
  const hurtLeg = o => !!(o.wound && o.wound.zone === 'leg' && cbNow() < o.wound.until);
  /* how far one step goes: a walk about two fifths of the height, longer the faster; four feet and hops shorter */
  function stride(o, v) { const h = young(o) ? 1.15 : tall(o), four = o.def && !o.v && !pale(o); return four ? cl(h * .34 + v * .07, .22, .9) : cl(h * .4 + Math.max(0, v - 1.2) * .13, .4, 1.5); }
  function offer(o, hers, now) {
    if (!o || o.dead || o.hidden || o.down72 || o.lie || o === P) return; const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d > REACH || d < .4) return;
    let w = WAS.get(o); if (!w) { w = { x: o.x, z: o.z, t: now, v: 0 }; WAS.set(o, w); return; }
    const dt = now - w.t; if (dt > .05) { const m = Math.hypot(o.x - w.x, o.z - w.z); w.v = dt < 1.5 && m < 4 ? m / dt : 0; w.come = w.v > 0 && (o.x - w.x) * dx + (o.z - w.z) * dz < -.5 * m * d; w.x = o.x; w.z = o.z; w.t = now; } if (w.v < .4) return;
    const f = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / d; let s = d * (f > .8 ? .65 : f > 0 ? .85 : 1); if (EAGLE1.track === o) s *= .3; if (w.come && (o.hostile || o.red || pale(o))) s *= .45; for (const c of C) if (c.o === o) s *= .8;
    for (let i = 0; i < 3; i++) if (s < S3[i]) { for (let k = 2; k > i; k--) { S3[k] = S3[k - 1]; O3[k] = O3[k - 1]; } S3[i] = s; O3[i] = o; break; }
  }
  let pickT = 0, clock = 0;
  function choose(hers) {
    S3[0] = S3[1] = S3[2] = 1e9; O3[0] = O3[1] = O3[2] = null; const E = HH.stalkEye16;
    if (hers && E && E.who) { const f = E.frame(); for (const s of E.who) if (s.name && s.seen > f - 30) offer(s, true, clock); }
    for (const e of ents) if (!hers || e.lisuna16) offer(e, hers, clock);
    for (const c of C) if (c.o && O3[0] !== c.o && O3[1] !== c.o && O3[2] !== c.o) c.o = null;
    A.chosen = 0; for (const o of O3) if (o) { A.chosen++; if (C[0].o === o || C[1].o === o || C[2].o === o) continue; const c = C[0].o ? C[1].o ? C[2] : C[1] : C[0]; c.o = o; c.x = o.x; c.z = o.z; c.acc = 0; c.v = 0; }
  }
  function step(c) {
    const o = c.o, bank = window.HearthSfxBank && HearthSfxBank.shared(AC); if (!bank || AC.state !== 'running' || !(S.volume > 0) || document.hidden) return;
    const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz) || 1, y = o.y, h = young(o) ? 1.15 : tall(o), four = o.def && !o.v && !pale(o);
    let kind = 'stepGrass'; try { kind = four && h > 1 ? 'stepHoof' : materialSound112(o.x, y, o.z, false); } catch (_) {}
    const clip = bank.pick(kind) || bank.pick('stepGrass'); if (!clip) return;
    const f = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / d, r = (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d, bad = hurtLeg(o) && c.side; let wall = false;
    try { wall = !!(HH.placeSound16 && HH.placeSound16.cut && HH.placeSound16.cut(o.x, y, o.z)) || !lawLOS(P.x, P.y + 1.5, P.z, o.x, y + .5, o.z); } catch (_) {}
    const gain = A.level / (1 + d / 9) * (.62 + .38 * cl(c.v / 3.4, 0, 1)) * (f > .5 ? 1 : .72) * (bad ? .5 : 1) * (wall ? .55 : 1) * (h < .7 ? .5 : 1), hz = wall ? 900 : (f < -.2 ? 4200 : 11000) / (1 + d * .02);
    const s = AC.createBufferSource(), lp = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain();
    s.buffer = clip.buffer; s.playbackRate.value = cl(Math.pow(1.7 / Math.max(.4, h), .4), .85, 1.5) * (.96 + Math.random() * .08); lp.type = 'lowpass'; lp.frequency.value = hz; lp.Q.value = -3; g.gain.value = gain; if (p.pan) p.pan.value = cl(r * .92, -1, 1);
    s.connect(lp); lp.connect(p); p.connect(g); g.connect(master); s.start(AC.currentTime + .005, clip.offset, clip.duration); s.onended = () => { s.disconnect(); lp.disconnect(); p.disconnect(); g.disconnect(); };
    A.steps++; const L = A.last || (A.last = {}); L.o = o; L.kind = kind; L.gain = gain; L.pan = p.pan ? p.pan.value : 0; L.hz = hz; L.d = d; L.at = AC.currentTime; L.rate = s.playbackRate.value;
  }
  /* every picture while an Eye is open. sec: real time; world: the time that passed on the island, which is what a walking speed is measured in (a slow phone draws fewer pictures and its island falls behind the clock) */
  function tick(sec, world, open, hers) {
    clock += world; if (!open || !A.on) { if (C[0].o || C[1].o || C[2].o) for (const c of C) c.o = null; return; } if (typeof AC === 'undefined' || !AC) return;
    try {
      if ((pickT -= sec) <= 0) { pickT = .25; choose(hers); }
      for (const c of C) { const o = c.o; if (!o) continue; const m = Math.hypot(o.x - c.x, o.z - c.z); c.x = o.x; c.z = o.z; if (m > 2.5) { c.acc = 0; continue; } const w = WAS.get(o); c.v = w ? w.v : 0; c.acc += m; const L = stride(o, c.v) * (hurtLeg(o) ? c.side ? .72 : 1.25 : 1); if (c.acc >= L) { c.acc = Math.min(c.acc - L, L * .5); c.side = 1 - c.side; step(c); } }
    } catch (e) { A.err = String(e && e.stack || e).slice(0, 300); }
  }
  { const E = HH.oneEye16; if (E) { let at = 0; const f = focusTick; focusTick = function (dt) { const r = f.apply(this, arguments), now = performance.now(); tick(Math.min(.25, (now - (at || now)) / 1000), dt, E.on && !paused && !inMenu, false); at = now; return r; };
    const h = E.her; E.her = function (dt) { const s = h(dt); tick(dt, dt * s, s < .995, true); return s; }; } }
  return Object.assign(A, { C, tick, stride, REACH });
})();
/* ===================== [EYE CLUES 16] END ===================== */
