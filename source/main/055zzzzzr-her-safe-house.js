/* =====================================================================================================================
   055zzzzzr SAFE16 (HH.safeHouse16): her house is her safe house, and the shepherd's pole lives on one spot by its door.

   Jessie, 24 Dec 2026, deciding how Lisuna comes by the pole:
     "What I want is for the scene where the friend waves to play out, you start the chase, but the camera will turn the
      players head in the direction of the Shepards pole, and a button that says pick up"
     "And she puts it back in the same spot when she's not using, she also sleeps in that house"
     "Make it her safe house basically lol"
     "she takes it everywhere for protection"

   What happens, in her own act (the island engine, 055zzzb):
   - The pole leans by the door of her round house, its point against the edge of the roof, where she always leaves it.
   - Aulinai waves and runs, control comes to the player, and Lisuna's head turns to the pole. The button says "Pick up the
     pole" (Y, E or a tap). Pressed from the supper table she runs up and takes it herself, her eyes on it the whole way,
     and turns back to Aulinai, who has stopped to watch her. Pressed beside it she just takes it. Left alone, the button
     goes, the chase goes on, and she is out all night with nothing in her hands.
   - After that it goes where she goes. When a walk ends at home she leans it back on its spot, and it is there in the
     picture behind her. Setting out from home again the button is there, with no turn of the head: she knows where it is.
     On an open day, beside it with it in her hand, the button says "Leave the pole".
   - Asleep at home, it stands on its spot and she wakes to it (055zzzp tells it `slept`). Slept out, it is beside her.
   - A pole that splits under her (055zzzzzn) is gone until she has slept. By morning there is another in the same place:
     Ivo cuts them.
   - Y is shared. Beside the pole and looking at it, Y is the pole's, and the walk's own Y prompt is taken off the screen
     while the button is up (`after`). Looking anywhere else, Y belongs to whatever else is there.
   The bone knife is on her belt all along (055zzzg draws it). Only the pole lives on the wall.

   What changed (24 Dec, evening): the first version of this file worked in the ordinary game, and Lisuna is never the
   player there. Her opening owns the frame, so the tick, the prompt and the hotbar it used never ran for her, and `take`
   put the pole into Mateo's inventory. Playing her real act on the pad found it, and also that her head turned the wrong
   way round. KIT16, which was to hand her the pole and the knife, went the same way and is gone.

   Research: docs/SHEPHERDS-POLE.md (the lanza, its length, and the gap where no source puts it in the 1490s).
   Hooks: wraps HH.islandNight.begin and replaces follow, key, setStage and close on what it returns, as STORY16
   (055zzzzx) does with scene and close. 055zzzb asks `hold`, `lens` and `after`. The pole in her hand is POLE16.act.
   Frame rules: no allocation per frame (one pad and one button list are reused); the path to the pole is found once, on the
   press; the resting pole is placed only inside 60 m.
   Save: safe16 {x, y, z, yaw, pole, taught, left, leg}, optional. An old save, or a chapter that starts past the wave, has the
   pole with her.
   Test: tests/her-safe-house.cjs, in her real act on the pad.
   ===================================================================================================================== */
const SAFE16 = (() => {
  'use strict';

  const LEAN = .172, OUT = .75;        /* how far it leans, and how far its foot stands out from the edge of the roof: clear of the tall stones of the doorway, its head on the edge of the sod */
  const BACK = .38;                    /* where she stands to take it: her arm's reach from the shaft at hand height */
  const REACH = 2.3, TURN = .72;       /* metres to reach it; seconds for the turn of her head */
  const OFFER = 7, FAR = 15;           /* seconds the button stays after the turn; metres past which it is no use */
  const SHOW = 60;
  const ST = { err: null, beat: '', turns: 0, runs: 0, took: 0, put: 0, steps: 0, spots: 0 };
  /* pole: 1 on its spot, 0 with her, 2 broken. left: she went out without it on purpose. taught: the first turn is done. */
  const REC = { x: null, y: null, z: null, yaw: 0, pole: 1, taught: 0, left: 0, leg: '' };
  const err = (x, w) => { ST.err = w + ': ' + String(x && x.stack || x); };
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const pole = () => HH.pole16 && HH.pole16.act;
  const withHer = () => REC.pole === 0;

  /* ---------- the spot ---------- */
  /* Her house is the round one (012, style82) whose door is nearest where her walk home ends. The foot of the pole stands
     just outside the edge of the roof beside the door, on ground level with the step, with room to stand in front of it. */
  const STAND = { x: 0, y: 0, z: 0 };
  function findSpot(start) {
    let h = null, d0 = 12;
    for (const s of VALE63.structures || []) {
      if (!s.style82 || s.removed) continue;
      const d = Math.hypot(s.x + MID81 + .5 - start.x, s.z + MID81 + .5 + RL82 - start.z); if (d < d0) { d0 = d; h = s; }
    }
    if (!h) return false;
    const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, r = RE82 + OUT, sill = c117Gy(cx, cz + r);
    for (const a of [.25, -.25, .33, -.33, .42, -.42, .55, -.55]) {
      const s = Math.sin(a), c = Math.cos(a), x = cx + s * r, z = cz + c * r, y = c117Gy(x, z), sx = cx + s * (r + BACK), sz = cz + c * (r + BACK), sy = c117Gy(sx, sz);
      if (Math.abs(y - sill) > .4 || Math.abs(sy - y) > .4 || waterAt(x, y + .2, z)) continue;
      /* The wall's solid cells reach a little past its drawn face, so the foot is tested a hand's width out from it. */
      if (coll(x + s * .14, y + .06, z + c * .14, .03, 1.3) || coll(sx, sy + .06, sz, P.hw || .27, 1.6)) continue;
      REC.x = x; REC.y = y; REC.z = z; REC.yaw = a; STAND.x = sx; STAND.y = sy; STAND.z = sz; ST.spots++; return true;
    }
    return false;
  }
  function stand() {   /* the place in front of a spot that came from the save */
    STAND.x = REC.x + Math.sin(REC.yaw) * BACK; STAND.z = REC.z + Math.cos(REC.yaw) * BACK; STAND.y = c117Gy(STAND.x, STAND.z);
  }
  /* Nobody of the house stands on it or on the place in front of it: whoever does is moved along the wall, past the door,
     while the picture is somewhere else. */
  function clear() {
    const hx = REC.x - Math.sin(REC.yaw) * (RE82 + OUT), hz = REC.z - Math.cos(REC.yaw) * (RE82 + OUT), side = REC.yaw > 0 ? -1 : 1, all = villagers();
    for (const e of all) {
      if (e.dead || e.down72 || Math.min(Math.hypot(e.x - STAND.x, e.z - STAND.z), Math.hypot(e.x - REC.x, e.z - REC.z)) > 1.7) continue;
      for (let i = 0; i < 9; i++) {
        const a = side * (.42 + .13 * i), x = hx + Math.sin(a) * (RE82 + 1), z = hz + Math.cos(a) * (RE82 + 1), y = c117Gy(x, z);
        if (Math.abs(y - REC.y) > 1.1 || coll(x, y + .06, z, .28, 1.7) || all.some(o => o !== e && Math.hypot(o.x - x, o.z - z) < .85)) continue;
        e.x = x; e.y = y; e.z = z; e.vx = e.vz = 0; ST.moved = (ST.moved || 0) + 1; break;
      }
    }
  }
  const away = () => REC.x === null ? 1e9 : Math.hypot(P.x - REC.x, P.z - REC.z);
  const yawTo = () => Math.atan2(P.x - REC.x, P.z - REC.z);
  const pitchTo = () => Math.atan2(REC.y + 1.75 - P.y - 1.27, Math.max(.6, away()));
  const facing = () => Math.cos(yawTo() - P.yaw);

  /* ---------- the act ---------- */
  let act = null;
  /* What the engine is given while she does something herself. */
  const PADG = { axes: [0, 0, 0, 0] }, BTN = new Array(17).fill(false);
  const still = () => { PADG.axes[0] = PADG.axes[1] = PADG.axes[2] = PADG.axes[3] = 0; BTN[0] = false; };

  function dress(o, root) {
    const A = act = { o, root, last: performance.now(), id: '', tr: undefined, custom: false, beat: '', t: 0, offer: 0, yaw: 0, pitch: 0, dy: 0, dp: 0, zoom: 1,
      path: null, best: 1e9, pi: 0, stuck: 0, jump: 0, steps: 0, prevY: true, prevRT: true, want: false, eat: false, cancel: false, woke: false, label: '', shown: false, fkey: false,
      legY: false, grace: 0, hint0: '', hint1: '', lent: false, follow: o.follow, key: o.key, close: o.close, setStage: o.setStage, btn: null, down: null };
    try { if (!findSpot(o.site.start) && REC.x !== null) stand(); } catch (x) { err(x, 'spot'); }
    const b = A.btn = document.createElement('button'); b.id = 'pole16btn'; b.type = 'button'; b.hidden = true;
    b.style.cssText = 'position:absolute;z-index:5;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#150e09c4;border:1px solid #c9b19390;color:#fff7e5;font:16px Georgia;text-shadow:0 2px 5px #000;white-space:nowrap;padding:11px 20px;border-radius:5px;touch-action:none;user-select:none;-webkit-user-select:none';
    b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); A.want = true; };
    b.onclick = e => { e.stopPropagation(); A.want = true; };
    root.appendChild(b);
    /* A finger put down anywhere else while she is running up there means the player wants her back. */
    A.down = e => { if (A.beat === 'run' && e.target !== b) A.cancel = true; }; root.addEventListener('pointerdown', A.down);
    o.follow = function (g, bt) { return walk(A, g, bt); };
    o.key = function (e) {
      if (e) {
        if (e.repeat) { if (own(A)) return; }                       /* a key still held from before must not walk her off */
        else if (A.shown && e.code === 'KeyE') { A.want = true; return; }
        else if (e.code === 'KeyF') A.fkey = true;
        else if (A.beat === 'run' && /^(Key[WASD]|Arrow)/.test(e.code)) A.cancel = true;
      }
      return A.key.apply(this, arguments);
    };
    o.setStage = function (fn) { A.custom = !!fn; return A.setStage.apply(this, arguments); };
    o.close = function () { shut(A); return A.close.apply(this, arguments); };
    pole()?.own(false);
  }
  function shut(A) {
    try { A.btn.remove(); A.root.removeEventListener('pointerdown', A.down); } catch (_) {}
    const p = pole(); if (p) { p.own(false); p.guard(false); p.out(0); } if (act === A) act = null; ST.beat = '';
  }
  /* The moments in which she does it herself and the stick is not steering. */
  const own = A => A.beat === 'turn' || A.beat === 'run' || A.beat === 'take' || A.beat === 'put' || A.beat === 'back';

  /* A new walk. Where it starts says whether the pole is in her hand. It goes everywhere with her, unless she left it; at home
     it is on its spot, with the button up. */
  const MORNING = { search: 1, hunt16: 1, later16: 1 };
  function begun(A, id) {
    const home = away() < 11, same = REC.leg === id && id !== 'chase';
    A.beat = ''; A.offer = 0; A.zoom = 1; REC.leg = id;
    if (REC.x === null) { REC.pole = 0; return; }                                          /* no house on this island to lean it on: she has it */
    if (home) try { clear(); } catch (x) { err(x, 'clear'); }
    if (id === 'chase') { REC.pole = 1; REC.taught = REC.left = 0; A.beat = 'wave'; return; }
    if (!REC.taught) { REC.taught = 1; REC.left = 0; if (REC.pole === 1) REC.pole = 0; }   /* a save, or a chapter, that begins past the wave */
    if (REC.pole === 2 && MORNING[id] && !same) { REC.pole = 1; REC.left = 0; }
    if (REC.pole !== 2 && !same) REC.pole = home || REC.left ? 1 : 0;
    if (home && REC.pole === 1) { A.beat = 'offer'; A.offer = -8; }
  }
  /* A walk has ended. At home she leans it back; the walks of an open day only stop for a moment. */
  function ended(A, id, free) {
    A.beat = ''; hide(A); still(); const p = pole(); if (p) { p.guard(false); p.out(0); }
    if (id !== 'chase' && !free && withHer() && away() < 11) { REC.pole = 1; REC.left = 0; ST.put++; }
  }
  /* She has slept. Asleep at home, the pole is on its spot when she wakes; a broken one has been replaced either way. */
  function slept(bed) {
    if (REC.x === null) return; const home = bed || away() < 14;
    if (REC.pole === 2 || home) { if (REC.pole !== 1) ST.put++; REC.pole = 1; REC.left = 0; }
    if (act && home) act.woke = true;
  }
  function broke() { REC.pole = 2; pole()?.own(false); }

  /* ---------- the button ---------- */
  function show(A, g, text) {
    const l = (g || (typeof PAD !== 'undefined' && PAD.on) ? 'Y · ' : navigator.maxTouchPoints ? '' : 'E · ') + text;
    if (l !== A.label) { A.label = l; A.btn.textContent = l; }
    if (!A.shown) { A.shown = true; A.btn.hidden = false; }
  }
  function hide(A) { if (A.shown) { A.shown = false; A.btn.hidden = true; } A.want = false; }

  /* ---------- running up to it ---------- */
  function plan(A) {
    A.path = null; A.pi = 0; A.best = 1e9; A.stuck = 0; A.steps = 0; A.jump = 0;
    const gx = Math.floor(STAND.x), gy = Math.floor(STAND.y + .3), gz = Math.floor(STAND.z), goal = IDX(gx, gy, gz);
    try { A.path = findPath(Math.floor(P.x), Math.floor(P.y + .1), Math.floor(P.z), i => i === goal, gx, gy, gz, 12000); } catch (x) { err(x, 'path'); }
    return !!(A.path && A.path.length && A.path.length < 34);
  }
  function run(A, dt) {
    const path = A.path, last = path.length;
    let tx = STAND.x, tz = STAND.z, ty = P.y;
    while (A.pi < last) {
      const id = path[A.pi], x = id % SX + .5, z = Math.floor(id / SX) % SZ + .5, y = Math.floor(id / (SX * SZ));
      if (Math.hypot(x - P.x, z - P.z) < .62 && Math.abs(y - P.y) < .8) { A.pi++; A.best = 1e9; continue; }
      if (A.pi < last - 1) { tx = x; tz = z; } ty = y; break;
    }
    const dx = tx - P.x, dz2 = tz - P.z, d = Math.hypot(dx, dz2) || .001, end = Math.hypot(STAND.x - P.x, STAND.z - P.z);
    if (end < .5 && Math.abs(STAND.y - P.y) < .7) { still(); return true; }
    const wx = dx / d, wz = dz2 / d, s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = end < 1.1 ? .55 : 1;
    PADG.axes[0] = (wx * c - wz * s) * k; PADG.axes[1] = (wx * s + wz * c) * k;            /* her feet go where the path goes; her eyes stay on it */
    A.jump -= dt; BTN[0] = false;
    if (ty - P.y > .6 && d < 1.35 && A.jump <= 0) { BTN[0] = true; A.jump = .34; }
    if (d < A.best - .05) { A.best = d; A.stuck = 0; } else A.stuck += dt;
    if (A.stuck > 1.1) {                                                                    /* caught on a step: the game's own "step around" */
      A.stuck = 0; A.best = 1e9; if (++A.steps > 4) { A.path = null; return false; }
      const id = path[Math.min(A.pi, last - 1)]; ST.steps++;
      const yaw = P.yaw, pitch = P.pitch; A.o.place({ x: id % SX + .5, y: Math.floor(id / (SX * SZ)) + .02, z: Math.floor(id / SX) % SZ + .5 }); P.yaw = yaw; P.pitch = pitch;
    }
    return false;
  }
  function toward(yaw, pitch, dt, rate) { const k = 1 - Math.exp(-dt * rate); P.yaw += wrap(yaw - P.yaw) * k; P.pitch += (pitch - P.pitch) * k; }

  /* ---------- sound: wood off stone, and back on it ---------- */
  const KNOCK = off => { try { fxO({ f: off ? 262 : 214, f2: off ? 176 : 128, d: .1, v: .17, type: 'triangle' }); fxN({ f: 1500, f2: 520, d: off ? .16 : .08, v: .09 }); } catch (_) {} try { rumble(.12, .22, 55); } catch (_) {} };

  function took() {
    REC.pole = 0; REC.left = 0; ST.took++; KNOCK(true); const p = pole(); if (p) { p.own(true); p.GRIP.pitch = -LEAN; }
  }
  /* Y on the walk's own line ("Y / E · Begin"): it keeps the button unless she is at the pole and looking at it. */
  const YS = /\bY( \/ E)? ·/;

  /* ---------- one frame of her walk ---------- */
  function walk(A, g, b) {
    const o = A.o, now = performance.now(), dt = document.hidden ? 0 : Math.min(.1, Math.max(0, (now - A.last) / 1000)); A.last = now;
    const tr = o.trail, id = tr ? o.stop : 'chase', free = !!(tr && tr.free);
    let gg = g, bb = b;
    try {
      if (A.tr !== tr || A.id !== id) { const again = A.id === id && A.tr !== undefined && !A.woke; A.tr = tr; A.id = id; A.custom = A.woke = A.legY = false; if (!again) begun(A, id); }
      const p = pole(), hidden = !!(tr && (tr.held || tr.actor || tr.wood)), busy = hidden || !!(tr && (tr.busy || tr.freeze)) || !!HH.whistle16?.chase || A.lent || CB.crouch && !A.beat;
      if (p) { p.own(withHer()); p.show(!hidden); p.tick(dt); }
      const ax = g && g.axes || PADG.axes, stick = Math.hypot(ax[0] || 0, ax[1] || 0);
      const y = !!(b && b[3]); if (!y) A.eat = false; else if (A.eat) b[3] = false;           /* one press is one thing, however long it is held */
      const press = (y && !A.prevY && !A.eat) || A.want; A.prevY = y; A.want = false;
      const ready = REC.x !== null && (tr ? true : !!HH.islandNight.marker);
      const d = away(), near = d < REACH && Math.abs(P.y - REC.y) < 1.6, at = near && facing() > .62;
      let label = '';
      if (A.beat === 'wave' && ready) {
        /* The wave is over and she is on her feet. Her head turns to the pole. */
        REC.taught = 1; ST.turns++;
        if (plan(A)) { A.beat = 'turn'; A.t = 0; A.yaw = P.yaw; A.pitch = P.pitch; A.dy = wrap(yawTo() - P.yaw); A.dp = pitchTo() - P.pitch; letGo(A); }
        else { A.beat = ''; REC.pole = 0; }                                                 /* no way up to it from here: she has it with her */
      }
      if (A.beat === 'turn') {
        A.t += dt; const u = ease(A.t / TURN); P.yaw = A.yaw + A.dy * u; P.pitch = A.pitch + A.dp * u; still(); gg = PADG; bb = BTN; A.offer = 0;
        if (A.t > .2) label = 'Pick up the pole';
        if (A.t >= TURN) A.beat = 'offer';                                                  /* a player already pushing forward still gets the whole look */
      }
      if (A.beat === 'offer') {
        A.offer += dt; if (REC.pole !== 1 || d > FAR || A.offer > OFFER && !near) A.beat = ''; else if (!busy) label = 'Pick up the pole';
      }
      if (A.beat === '' && ready && !busy && at) label = REC.pole === 1 ? 'Pick up the pole' : free && withHer() ? 'Leave the pole' : '';
      if (label && A.legY && !at) label = '';
      if (REC.pole === 1 && ready && REC.taught && d > (A.id === 'chase' ? 22 : 18)) REC.left = 1;      /* she has gone out without it */
      if (label && press) {
        A.cancel = false; A.eat = y; if (y && b) b[3] = false;
        if (label === 'Leave the pole') { A.beat = 'put'; A.t = 0; }
        else if (near) { A.beat = 'take'; A.t = 0; }
        else if (plan(A)) { A.beat = 'run'; ST.runs++; }
        else A.beat = 'offer';
        if (own(A)) { letGo(A); label = ''; }
      }
      if (A.beat === 'run') {
        toward(yawTo(), pitchTo(), dt, 6); gg = PADG; bb = BTN; if (stick <= .5) A.t = 1;      /* the stick she was already leaning on has been let go */
        if (stick > .5 && A.t > .3 || A.cancel) { A.beat = 'offer'; A.offer = 0; A.cancel = false; still(); gg = g; bb = b; }
        else if (run(A, dt)) { A.beat = 'take'; A.t = 0; }
        else if (!A.path) { A.beat = 'offer'; A.offer = 0; still(); }
      }
      if (A.beat === 'take' || A.beat === 'put') {
        const put = A.beat === 'put', was = A.t; A.t += dt; still(); gg = PADG; bb = BTN;
        toward(yawTo(), -.16, dt, 9); const k = 1 - Math.exp(-dt * 8); P.x += (STAND.x - P.x) * k; P.z += (STAND.z - P.z) * k; P.vx = P.vz = 0;
        if (p) p.out(1);
        if (was < .36 && A.t >= .36) { if (put) { REC.pole = 1; REC.left = 1; ST.put++; KNOCK(false); if (p) p.own(false); } else took(); }
        if (A.t >= .66) { if (p) p.out(put ? 0 : 2); A.beat = put ? '' : 'back'; A.t = 0; }
      }
      if (A.beat === 'back') {                                                              /* the pole upright, clear of the roof, until she has turned */
        const r = o.runner; A.t += dt;
        if (r) { still(); gg = PADG; bb = BTN; toward(Math.atan2(P.x - r.x, P.z - r.z), Math.atan2(r.y + 1.1 - P.y - 1.27, Math.max(1, Math.hypot(P.x - r.x, P.z - r.z))), dt, 7); }
        if (A.t > .6 || stick > .5 && A.t > .2) { A.beat = ''; A.grace = 14; if (p) p.out(0); }
      }
      if (A.grace > 0 && !A.beat) { A.grace -= dt; const r = o.runner; if (!r || Math.hypot(P.x - r.x, P.z - r.z) < 11.5) A.grace = Math.min(A.grace, 1); }
      const look = !S.reduce && (A.beat === 'turn' || A.beat === 'offer' && A.id === 'chase' && A.offer < 1.2 && stick < .3); A.zoom += ((look ? .7 : 1) - A.zoom) * (1 - Math.exp(-dt * 5));
      if (label) show(A, g, label); else hide(A);
      /* Her pole is a weapon wherever she is: the trigger stabs, unless something else on this walk has it (a stone in her hand). */
      const rt = !!(b && b[7]); if ((rt && !A.prevRT || A.fkey) && p && p.ready && !busy && !own(A) && P.onGround && !(b && b[6]) && !HH.openHunt16?.busy()) p.swing('jab', HH.openHunt16?.jab);
      A.prevRT = rt; A.fkey = false;
      if (p && !HH.whistle16?.chase && !A.lent) p.guard(false);
      ST.beat = A.beat;
    } catch (x) { err(x, 'walk'); }
    A.follow.call(o, gg, bb);
    try { if (act === A && (o.trail !== tr || o.mode !== 'chase')) ended(A, id, free); } catch (x) { err(x, 'ended'); }
  }
  /* Whatever was being held when she set off by herself is let go: the engine drops its keys and its finger on this event. */
  function letGo(A) { A.t = 0; try { A.root.dispatchEvent(new Event('lostpointercapture')); } catch (_) {} }

  /* The walk has just written its own prompt. While the pole's button is up there is only one Y on the screen. */
  function after(leg) {
    const A = act; if (!A || !leg) return; const h = leg.hint || ''; if (h !== A.hint0) { A.hint0 = h; A.legY = YS.test(h); A.hint1 = A.legY ? h.replace(/^.*?\bY( \/ E)? ·.*?(?= {4,}|$)/, '').trim() : h; }
    if (A.shown && A.legY) leg.hint = A.hint1;
  }

  /* Her night's staged scenes (the lamp, Asha on the path, Ivo's ridge): planted in her hand if she stands, beside her on the
     ground if she kneels. In every other scene it is out of the picture, and at home it is on its spot. */
  function inScene(a, staff) {
    const A = act; if (!A || A.custom || A.o.mode === 'chase' || A.o.mode === 'home' || away() < 11) return;
    if (a.pose === 'watch') { a.pose = 'poleStand16'; a.held = staff; return; }
    if (a.pose !== 'kneel') return;
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw), x = a.x + c * .46, z = a.z - s * .46, h1 = c117Gy(x - s * 1.2, z - c * 1.2), h0 = c117Gy(x + s * 1.2, z + c * 1.2);
    c117Put('pole16', c117TRS(x, (h0 + h1) / 2 + .035, z, a.yaw, -Math.PI / 2 + Math.atan2(h1 - h0, 2.4), 0, 1));
  }

  { const begin0 = HH.islandNight.begin;
    HH.islandNight.begin = function (root) { const o = begin0.apply(this, arguments); try { if (o) dress(o, root); } catch (x) { err(x, 'dress'); } return o; }; }

  /* ---------- the pole on its spot ---------- */
  const LIT = { em: 0 }, WARM = [1, .62, .32];
  function draw() {
    try {
      if (REC.x === null || REC.pole === 2) return;
      const dx = P.x - REC.x, dz2 = P.z - REC.z, dd = dx * dx + dz2 * dz2; if (dd > SHOW * SHOW) return;
      if (REC.pole === 0 && !(act && act.o.mode === 'halt' && dd < 121)) return;             /* in her hands. At home in a scene she has leaned it back */
      const on = act && (act.beat === 'turn' || act.beat === 'offer' || act.beat === 'run' || act.beat === 'take');
      LIT.em = on ? .16 + .03 * Math.sin(performance.now() / 260) : .035;                  /* pale wood by a lit door: enough to find in the dark, never a glow */
      if (on) c117Light(REC.x + Math.sin(REC.yaw) * .95, REC.y + 1.7, REC.z + Math.cos(REC.yaw) * .95, 3.4, WARM, .85, true);      /* the light from her door reaches it */
      const h = 1.35 * Math.cos(LEAN), r = 1.35 * Math.sin(LEAN);                            /* the mesh's origin is its grip, 1.35 m up the shaft */
      c117Put('pole16', c117TRS(REC.x - Math.sin(REC.yaw) * r, REC.y + h, REC.z - Math.cos(REC.yaw) * r, REC.yaw, -LEAN, 0, 1), LIT);
    } catch (x) { err(x, 'draw'); }
  }
  { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (!IN.on) draw(); return r; }; }

  /* ---------- save ---------- */
  HH.on('extSave:filter', d => { try { d.safe16 = { x: REC.x, y: REC.y, z: REC.z, yaw: REC.yaw, pole: REC.pole, taught: REC.taught, left: REC.left, leg: REC.leg }; } catch (_) {} return d; }, { id: 'lead/safe16:save', owner: 'lead', order: 99512 });
  HH.on('extLoad:after', d => { try { const s = d && d.safe16; if (!s) return; for (const k of ['x', 'y', 'z']) REC[k] = typeof s[k] === 'number' ? s[k] : null; REC.yaw = +s.yaw || 0; REC.pole = s.pole | 0; REC.taught = s.taught | 0; REC.left = s.left | 0; REC.leg = typeof s.leg === 'string' ? s.leg : ''; } catch (_) {} }, { id: 'lead/safe16:load', owner: 'lead', order: 99513 });
  HH.on('startGame:before', () => { REC.x = REC.y = REC.z = null; REC.yaw = 0; REC.pole = 1; REC.taught = REC.left = 0; REC.leg = ''; }, { id: 'lead/safe16:reset', owner: 'lead', order: 99514 });

  return { ST, REC, STAND, findSpot, withHer, slept, broke, after, inScene, draw, away, facing,
    /* The fight in the caves has the buttons while it lasts (055zzzzzs). */
    lend(on) { if (act) act.lent = !!on; },
    /* For 055zzzb: 2, Aulinai stands and watches; 1, she can't be lost (and for the first seconds after, coming back down). */
    get hold() { const A = act; if (!A || A.id !== 'chase') return 0; return A.beat === 'wave' || A.beat === 'turn' || A.beat === 'run' || A.beat === 'take' || A.beat === 'back' || A.beat === 'offer' && A.offer < 1.1 ? 2 : A.beat === 'offer' || A.grace > 0 ? 1 : 0; },
    get lens() { return act && act.zoom < .998 ? act.zoom : undefined; },
    get beat() { return act ? act.beat : ''; }, get shown() { return act && act.shown ? act.label : ''; },
    state: () => Object.assign({}, ST, REC, { with: withHer(), shown: act && act.shown ? act.label : '', stand: [STAND.x, STAND.y, STAND.z] }) };
})();
window.SAFE16 = SAFE16;
HH.safeHouse16 = SAFE16;
