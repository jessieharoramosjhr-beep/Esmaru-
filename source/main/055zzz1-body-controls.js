/* ===================== [BODYPAD16] the pad is Álvaro's body ===================== */
/* Jessie, 16 Dec: "rearrange all of the controls, something original, easy to learn, practical and fun"; "don't build
   anything that's not there"; a Speak button on D-pad right ("Álvaro is kind of a bitch": a tap is his mean lines,
   D-pad right + X the nice ones); Eagle Eye on both sticks clicked together, "in and out".
   The idea, learned once by your own body:
     RT right hand (strike, use, throw, loose)   LT left hand (guard in a fight, focus, draw the bow)
     LB / RB the shoulders: step aside to that side, both together step back
     A legs (jump, vault)   X foot (kick)   B low (crouch, back)   Y reach (use; hold for every action)
     L3 sprint   R3 lock on / switch   L3 + R3 together: the eyes (Eagle Eye in and out)
     D-pad up the back (holster; hold: the body wheel)   right the mouth (Speak; + X kindly; hold: whistle)
     left the satchel (tap; hold: crafting)   down plans (Build Book; hold: town and goals)
     View: map; hold View: clean view.   Menu: pause; hold: the controller guide.
   A tap does the obvious thing and a hold does the bigger one: a held RT or X in a fight is the strong blow (the old RB
   chord), a held Y the full action list, a held D-pad the second thing on that part of the body.
   How: a remap layer. Each frame the physical pad is read once and turned into the logical buttons the game already
   reads (padWalkRD 007, combat, bow, carrying, prompts), so nothing downstream changes; a few things the new layout
   does differently (jump on A, a side for each shoulder, the eyes, Speak, the D-pad holds, hold-Y) call the existing
   functions directly. On foot and on horseback in the world; menus, Town View, rooms and the canoe keep their own
   button schemes. The one layout: the old "Classic" layout is retired (Jessie, 16 Dec), and nothing it reached is lost:
   see docs/plans/BODY-CONTROLS.md, "Where everything went". bn() names the physical button for each logical one, so
   prompts relabel.
   No allocation per frame: one reused button array and scalars. Owner lead. */
const BODYPAD16 = (() => {
  const N = 18, now = () => performance.now() / 1000;
  const raw = new Array(N).fill(false), rawPrev = new Array(N).fill(false), seen = new Uint16Array(N); /* seen: frames in a row each button has been down */
  const out = []; for (let i = 0; i < N; i++) out.push({ pressed: false, touched: false, value: 0 });
  const L = new Array(N).fill(false);                 /* the logical buttons for this frame */
  const ST = { on: false, frame: 0, g: null, layout: null, eagle: 0, speak: 0, kind: 0, whistle: 0, steps: 0, strong: 0, jumps: 0, holdY: 0, bag: 0, craft: 0, book: 0, town: 0, map: 0, clean: 0, last: '' };
  /* timers and press modes, all scalars */
  const T = { x: -1, xFired: false, rt: -1, rtMode: 0, rtFired: false, lt: 0, y: -1, yFired: false, st: -1, stF: 0, stL: false, stR: false, stEagle: false, stDone: false,
    dr: -1, drX: false, drFired: false, dl: -1, dlFired: false, dd: -1, ddFired: false, v: -1, vFired: false, sh: 0, pulse0: 0, pulse2: 0, pulse3: 0, pulse10: 0, pulse11: 0, pulse17: 0 };
  const HOLD = .25, HOLDY = .42, HOLDD = .45, CHORD = .2;
  const layout = () => 'esmaru'; /* kept for tests and callers that ask; there is one layout */
  function world() {
    try {
      if (!running || inMenu || paused || bmOn || IN.on || P.dead) return false;
      if (typeof padMode === 'function' && padMode() !== 'walk') return false;
      if (HH.canoe18 && HH.canoe18.occupied && HH.canoe18.occupied()) return false;
      if (typeof CINE69 !== 'undefined' && CINE69.scene) return false;
      /* at his reflection (055zy) and in the river (055zn) the pad is theirs: RB came through as a side-step instead of bringing the view closer, A and X as jump and kick (found 25 Dec 2026) */
      if (typeof ALVARO_WEAR !== 'undefined' && ALVARO_WEAR.active || typeof RIVER_BATH !== 'undefined' && RIVER_BATH.active) return false;
      return true;
    } catch (_) { return false; }
  }
  const fight = () => { try { return !!fightNow111(); } catch (_) { return false; } };
  const carrying = () => typeof BODY63 !== 'undefined' && !!(BODY63.carry || BODY63.phase);
  const torchLit = () => typeof TORCH16 !== 'undefined' && TORCH16.isLit(); /* 055zzz2: the lit torch in the left hand */
  function side(s) { /* s: 1 right, -1 left, 0 back */
    if (P.riding) return; /* the horse does not side-step */
    if (CB.aim) return; /* bow drawn: RB marks targets (010 focus) */
    if (typeof gp !== 'undefined' && gp && gp.on) return; /* placing a blueprint: LB / RB turn it (055zq) */
    try { if (typeof bind118Ready === 'function' && bind118Ready()) return; } catch (_) {} /* LB ties what the lasso caught (033) */
    const f = cbFwd(), fx = f[0], fz = f[1];
    if (!s) cbDodge(-fx, -fz); else cbDodge(-fz * s, fx * s);
    ST.steps++;
  }
  function eagle() {
    try { if (CB.eagle > 0) { CB.eagle = .001; ST.last = 'eagle out'; } else { eagleEye(); ST.last = 'eagle in'; } ST.eagle++; } catch (_) {}
  }
  /* ---------- Speak: Álvaro's way (rude) or, with X, kindly; from the systems that already speak ---------- */
  function person() {
    const e = (CB.lock && CB.lock.v && !CB.lock.dead) ? CB.lock : (tgtEnt && tgtEnt.v && !tgtEnt.dead ? tgtEnt : null);
    if (e) return e;
    let best = null, bd = 5;
    for (const o of ents) { if (!o || o.dead || !o.v || o.hidden || o.type !== 'villager') continue; const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < bd && cbFacing(o) > .5) { bd = d; best = o; } }
    return best;
  }
  function hurtNow() { try { return P.hp < (P.maxHp || 100) * .4; } catch (_) { return false; } }
  function speak(kind) {
    ST.speak++; if (kind) ST.kind++;
    const f = fight(), foe = f ? [CB.lock, CB.engaged].find(o => o && !o.dead && o.v && !o.hidden && Math.hypot(o.x - P.x, o.z - P.z) < 14) : null, e = foe || person();   /* in a fight he speaks to the one he is fighting, even knocked back out of reach */
    try {
      if (f && e) {
        if (kind) { defuse(e); ST.last = 'defuse ' + e.v.name; return; }
        if (typeof ALVARO_COMBAT_VOICE !== 'undefined') { ALVARO_COMBAT_VOICE.nextTaunt = 0; ALVARO_COMBAT_VOICE.taunt(e, 'speak'); }
        if (typeof antagonize === 'function') antagonize(e, 'mock');
        ST.last = 'taunt ' + e.v.name; return;
      }
      if (hurtNow()) {
        if (kind && e && SOC.beg) { runSocial(e, 'beg'); ST.last = 'beg ' + e.v.name; return; }
        if (typeof PALE_VOICE !== 'undefined' && PALE_VOICE.say) PALE_VOICE.say(P.hp < (P.maxHp || 100) * .2 ? 'hurtSevere' : 'hurtHard', 'speak hurt');
        ST.last = 'hurt cry'; return;
      }
      if (e) {
        if (kind) { runSocial(e, 'greet'); ST.last = 'greet ' + e.v.name; }
        else { runSocial(e, 'insult'); ST.last = 'insult ' + e.v.name; }
        return;
      }
      ST.last = 'nobody to speak to';
    } catch (err) { ST.last = 'speak error ' + (err && err.message); }
  }
  /* ---------- Y: tap the obvious action, hold for every action (out of fights, grabs and carrying) ---------- */
  function yListOK() {
    if (fight() || CB.grap || CB.choke || CB.aim || carrying() || ACT.cur || gp.on) return false;
    try { return actionsFor().length >= 2; } catch (_) { return false; }
  }
  function openList() { try { const o = actionsFor(); if (o.length) { sfx.ui && sfx.ui(); openPie(o); ST.holdY++; } } catch (_) {} }

  /* pressed this frame, released this frame, and held long. A hold needs its time AND three looks at the pad: one long
     frame (a hitch on a phone) must not turn a tap into a hold (the lesson of 035's old whistle). Module scope, so the
     frame allocates nothing. */
  /* 16 Dec, on the pad in the caves at 1-2 fps: three looks still came in a quick tap (a tap spans three slow frames and
     two seconds), so View gave the clean view instead of the map and D-pad up the wheel instead of holstering. Held
     time now builds frame by frame and each frame counts for at most 0.08 s: above 12.5 fps nothing changes, below it a
     tap stays a tap. */
  let FT = 0, FDT = 0; const held = new Float32Array(N);
  const pr = i => raw[i] && !rawPrev[i], rl = i => !raw[i] && rawPrev[i], long = (i, t0, d) => raw[i] && FT - t0 >= d && held[i] >= d && seen[i] >= 3;
  /* the frame's work: physical (raw) in, logical (L) out */
  function frame(g) {
    const t = now(), b = g.buttons; FDT = FT > 0 ? Math.min(.08, Math.max(0, t - FT)) : 0; FT = t;
    for (let i = 0; i < N; i++) { const x = b[i]; rawPrev[i] = raw[i]; raw[i] = !!(x && (x.pressed || x.value > .5)); seen[i] = raw[i] ? Math.min(seen[i] + 1, 9999) : 0; held[i] = raw[i] ? (rawPrev[i] ? held[i] + FDT : 0) : 0; L[i] = false; }
    const F = fight();
    /* B, Y (passing through or held back for the list), Menu, D-pad up, touchpad */
    L[1] = raw[1]; L[9] = raw[9]; L[12] = raw[12]; L[17] = raw[17] || T.pulse17 > 0; if (T.pulse17 > 0) T.pulse17--;
    if (pr(3)) {
      T.y = yListOK() ? t : -1; T.yFired = false;
      if (T.y >= 0 && typeof HEED16 !== 'undefined') HEED16.begin(tgtEnt);
    }
    if (T.y >= 0) {
      if (!T.yFired && long(3, T.y, HOLDY)) { T.yFired = true; openList(); }
      if (rl(3)) { if (!T.yFired) T.pulse3 = 1; T.y = -1; if (typeof HEED16 !== 'undefined') HEED16.release(); }
      L[3] = T.pulse3 > 0; if (T.pulse3 > 0) T.pulse3--;
    } else L[3] = raw[3];
    /* A: legs. Jump through the old jump path; logical 16 mirrors A so padTick ends the jump on release */
    if (pr(0) && !P.flying && !(typeof BODY63 !== 'undefined' && BODY63.phase)) { try { pressJump(); PAD.jumpHeld = true; PAD.jumpB = 16; ST.jumps++; } catch (_) {} }
    L[16] = raw[0];
    if (P.flying) L[4] = raw[0]; /* Creative flight: A rises (048 reads logical 4), B sinks */
    // The wheel takes one step on press. Never carry its bumper into a dodge
    // when Up is released, or lose a short RB tap during the backstep window.
    if (CB.wheel) {
      T.sh = 0;
      if (pr(4) !== pr(5)) wheelCycle(pr(5) ? 1 : -1);
    } else {
      if (pr(4) || pr(5)) T.sh = t;
      if (T.sh && (t - T.sh > .06 || rl(4) || rl(5))) {
        const l = raw[4] || rl(4), r = raw[5] || rl(5);
        if (!carrying() && !CB.grap && (l || r)) side(l && r ? 0 : r ? 1 : -1);
        T.sh = 0;
      }
    }
    // Read a sprint tackle on physical contact with the button. Waiting for
    // release can carry the runner right past the target. Suppress the release.
    const ground=BR119.tk||BR119.gnd;
    const foot=pr(2)&&!raw[15],hand=pr(7);
    let used=false;
    if((foot||hand)&&!CB.aim&&!carrying()&&!ACT.cur&&!gp.on&&!torchLit()){
      if(ground){
        if(!raw[1]){if(hand)br119Press(ground,false);if(foot)br119Press(ground,true)}
        used=true;
      }else if(P.sprint&&!CB.grap&&!CB.td&&!CB.choke&&!CB.swing)used=br119TryTackle(foot&&!hand);
    }
    /* X: foot. Tap kicks on release; held in a fight it is the strong kick */
    if (raw[15] && pr(2)) { T.drX = true; }                                   /* D-pad right + X: speak kindly, no kick */
    else if (foot&&used) T.x=-1;
    else if (pr(2)) { T.x = t; T.xFired = false; }
    if (T.x >= 0) {
      if (!T.xFired && F && long(2, T.x, HOLD)) { T.xFired = true; L[0] = true; L[5] = true; ST.strong++; }
      if (rl(2)) { if (!T.xFired && !(typeof lasso118Held === 'function' && lasso118Held())) { L[0] = true; } T.x = -1; } /* with the lasso in hand X reels it in (033), it does not kick */
      if (raw[2] && T.xFired) L[0] = true;
    }
    /* RT: right hand. Mode at the press: bow loose / throw a carried body (old RT), else strike and work (old X) */
    if(hand&&used)T.rt=-1;
    else if (pr(7)) { T.rt = t; T.rtFired = false; T.rtMode = CB.aim || carrying() ? 7 : F ? 22 : torchLit() ? 1 : 2; if (T.rtMode === 1) TORCH16.rt(); }
    if (T.rt >= 0) {
      if (T.rtMode === 1) { /* the torch: set alight, nothing else */ }
      else if (T.rtMode === 7 || T.rtMode === 2) L[T.rtMode] = raw[7];
      else { /* in a fight: tap strikes on release, held it is the strong blow */
        if (!T.rtFired && long(7, T.rt, HOLD)) { T.rtFired = true; L[2] = true; L[5] = true; ST.strong++; }
        if (rl(7) && !T.rtFired) L[2] = true;
        if (raw[7] && T.rtFired) L[2] = true;
      }
      if (!raw[7]) T.rt = -1;
    }
    /* LT: left hand. Mode at the press: bow draw and focus (old LT), or guard in a fight (old RT) */
    if (pr(6)) T.lt = (F && !cbBow()) ? 7 : torchLit() ? 1 : 6;
    if (T.lt === 1) { TORCH16.raise(raw[6]); if (!raw[6]) T.lt = 0; } /* the torch held high */
    else if (raw[6]) L[T.lt || 6] = true; else T.lt = 0;
    /* L3 / R3, and both together: the eyes */
    if (pr(10) || pr(11)) { if (T.st < 0) { T.st = t; T.stF = ST.frame; T.stEagle = false; T.stDone = false; } }
    if (T.st >= 0) {
      if (!T.stDone && raw[10] && raw[11] && (t - T.st <= CHORD || ST.frame - T.stF <= 1)) { T.stEagle = true; T.stDone = true; eagle(); }
      if (!T.stDone && ((t - T.st > CHORD && ST.frame - T.stF >= 2) || (!raw[10] && !raw[11]))) {
        T.stDone = true;
        if (rawPrev[10] || raw[10]) T.pulse10 = 1;
        if (rawPrev[11] || raw[11]) { if (F && !CB.lock) { const e = CB.engaged || cbFind(10, .35); if (e) { CB.lock = e; CB.soft = false; } } else T.pulse11 = 1; }
      }
      if (!raw[10] && !raw[11] && T.stDone) T.st = -1;
    }
    L[10] = T.pulse10 > 0; if (T.pulse10 > 0) T.pulse10--;
    L[11] = T.pulse11 > 0; if (T.pulse11 > 0) T.pulse11--;
    /* D-pad right: the mouth. Tap: speak (with X: kindly). Hold: whistle */
    if (pr(15)) { T.dr = t; T.drFired = false; T.drX = raw[2]; }
    if (T.dr >= 0) {
      if (raw[2]) T.drX = true;
      if (!T.drFired && !T.drX && long(15, T.dr, HOLDD)) { T.drFired = true; try { whistle111(); ST.whistle++; } catch (_) {} }
      if (rl(15)) { if (!T.drFired) speak(T.drX); T.dr = -1; T.drX = false; }
      if (T.drX) { L[0] = false; T.x = -1; }
    }
    /* D-pad left: the satchel. Tap: open it. Hold: crafting */
    if (pr(14)) { T.dl = t; T.dlFired = false; }
    if (T.dl >= 0) {
      if (!T.dlFired && long(14, T.dl, HOLDD)) { T.dlFired = true; try { openBag('craft'); ST.craft++; } catch (_) {} }
      if (rl(14)) { if (!T.dlFired) { try { openBag(); ST.bag++; } catch (_) {} } T.dl = -1; }
    }
    /* D-pad down: plans. Tap: the Build Book. Hold: town and goals */
    if (pr(13)) { T.dd = t; T.ddFired = false; }
    if (T.dd >= 0) {
      if (!T.ddFired && long(13, T.dd, HOLDD)) { T.ddFired = true; try { openTown(); ST.town++; } catch (_) {} }
      if (rl(13)) { if (!T.ddFired) { try { HH.direct1203 && HH.direct1203.book ? HH.direct1203.book() : bbOpen113(); ST.book++; } catch (_) {} } T.dd = -1; }
    }
    /* View: tap the map (the touchpad's job); hold: clean view */
    if (pr(8)) { T.v = t; T.vFired = false; }
    if (T.v >= 0) {
      if (!T.vFired && long(8, T.v, HOLDD)) { T.vFired = true; try { clean118Toggle('pad'); ST.clean++; } catch (_) {} }
      if (rl(8)) { if (!T.vFired) { T.pulse17 = 1; L[17] = true; ST.map++; } T.v = -1; }
    }
    for (let i = 0; i < N; i++) { const o = out[i]; o.pressed = L[i]; o.value = L[i] ? 1 : 0; o.touched = L[i]; }
  }
  /* reset the timers when the world is left (a menu opens), so nothing fires on the way back */
  function idle(g) {
    if (T.y >= 0 && typeof HEED16 !== 'undefined') HEED16.release();
    if (g && g.buttons) for (let i = 0; i < N; i++) { const x = g.buttons[i]; rawPrev[i] = raw[i] = !!(x && (x.pressed || x.value > .5)); }
    T.x = T.rt = T.y = T.st = T.dr = T.dl = T.dd = T.v = -1; T.sh = 0; T.lt = 0; T.drX = false;
    /* 17 Dec: a tap's one-frame pulse left over when the tap itself opened a menu (View → map, Y → talk) fired again on the
       first frame back in the world, so closing the map opened it again. A menu ends every pulse. */
    T.pulse0 = T.pulse2 = T.pulse3 = T.pulse10 = T.pulse11 = T.pulse17 = 0;
  }
  let inner = null, cooked = null; const PADOUT = { id: '', index: 0, mapping: 'standard', connected: true, timestamp: 0, axes: null, buttons: out, vibrationActuator: null, hapticActuators: null }; /* one reused pad */
  { const old = padGet; inner = old; padGet = function () { return ST.on && cooked ? cooked : old.apply(this, arguments); }; }
  { const old = padTick; padTick = function (dt) {
    ST.on = false; cooked = null;
    try {
      const g = inner();
      if (g && g.buttons && world()) {
        frame(g); ST.frame++;
        PADOUT.id = g.id; PADOUT.index = g.index; PADOUT.mapping = g.mapping; PADOUT.connected = g.connected; PADOUT.timestamp = g.timestamp; PADOUT.axes = g.axes; PADOUT.vibrationActuator = g.vibrationActuator; PADOUT.hapticActuators = g.hapticActuators; cooked = PADOUT;
        ST.on = true;
      } else idle(g);
    } catch (err) { ST.on = false; cooked = null; ST.last = 'error ' + (err && err.message); }
    try { return old.apply(this, arguments); } finally { ST.on = false; }
  }; }
  /* button names: the physical button that does each logical job, while on foot in the world */
  let physName = i => String(i);
  if (typeof padName71 === 'function') { const old = padName71; physName = i => old(i); padName71 = function (i) {
    try {
      if (world()) {
        const F = fight();
        switch (i) {
          case 0: return old(2);
          case 2: return old(7);
          case 4: return F ? old(4) + '/' + old(5) : old(0);
          case 5: return 'Hold';
          case 7: return F || !CB.aim && !carrying() ? old(6) : old(7);
        }
      }
    } catch (_) {}
    return old.apply(this, arguments);
  }; }
  /* the canoe cuts the cooked frame: its own pad handler reads the plain pad (HH.direct1203.world, 052) */
  return { ST, T, layout, world, phys: i => physName(i), /* the physical button's own name, for the guide */ speak, eagle, raw, L, state: () => Object.assign({}, ST) };
})();
window.BODYPAD16 = BODYPAD16;
/* ===================== [BODYPAD16] END ===================== */
