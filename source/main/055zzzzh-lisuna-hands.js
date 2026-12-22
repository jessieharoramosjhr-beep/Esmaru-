/* Lisuna's hands (HANDS16, 22 Dec): four moments in her days are done with the controller, not picked from a list.
   What: a small gesture engine the days (055zzzc) call inside a scene. While a gesture is live the scene shows no
   choices; the footer says what to do, the stick or A moves her hands on the rig, the world answers (ash, a jar, a cord,
   a bowl), and a short sound and a light rumble mark each stroke. When the gesture is complete the story goes on.
   - The ash (day two, first light, "One set of feet"): blown ash has filled the heel. Move the right stick side to side,
     like a thumb, and each stroke clears more of it, until the print shows how far it goes past hers.
   - Asha's jar (day two, the long way home): hold A to lower the full jar to the stones by Asha's door. If it came home
     three-quarters full, Asha offers the first mouthful; hold A again to lift it and drink.
   - The cord (day three, before first light): Oren cannot knot the rope with one hand. Turn the left stick twice round
     his good wrist, the ferry knot's two passes, then pull the stick back to draw it tight.
   - The bowl (the treeline): hold A to kneel and set Oren's bowl on a root.
   Every gesture also finishes by holding A (about three seconds), by the arrow keys and Enter, or by a drag on a touch
   screen, so nobody is shut out of the story by a stick motion.
   Why: Jessie, 22 Dec: "less reading, more doing with her hands" (LISUNA-MISSION-PASS.md §3 wave 4; CINEMATIC-EMOTION.md
   §3.8, feeling through the hands). [S] canon used: the ferry knot is two passes and a pull (055zzzc knot16), Asha's
   jar and the first mouthful (055zzzc home), Oren's bowl on a root (055zzzc after). [G] the gestures themselves, their
   counts and timings, and the lines that follow the drink and the knot.
   Frame rules: input is read once a frame and only while a gesture is live; nothing is allocated per frame (the poses
   reuse one scratch array); each sound is a few WebAudio nodes per stroke, as in 055zzzf; the pad rumbles only behind
   the Haptics setting. */
const HANDS16 = { on: true, kind: null, name: '', k: 0, sweep: 0, turn: 0, phase: '', done: [], strokes: 0, rumbles: 0, err: null };
{
  const G = HANDS16, keys = { L: 0, R: 0, U: 0, D: 0, A: 0 }, ptr = { on: 0, x0: 0, y0: 0, x: 0, y: 0, lx: 0, run: 0, dir: 0 };
  let ctxF = null, after = null, spec = null, side = 0, count = 0, held = 0, prevA = null, quarter = 0, armed = false, aWas = false, settle = 0,
    footer = '', swallowUntil = 0;
  const SN = [0, 0, 0, 0];
  // ---------- input ----------
  const KEY = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D', Enter: 'A', Space: 'A' };
  addEventListener('keydown', e => {
    if (KEY[e.code] === 'A' && e.repeat && performance.now() < swallowUntil) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (G.kind && KEY[e.code]) keys[KEY[e.code]] = 1;
  }, true);
  addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; }, true);
  addEventListener('blur', () => { keys.L = keys.R = keys.U = keys.D = keys.A = 0; ptr.on = 0; });
  addEventListener('pointerdown', e => {
    if (!G.kind || !document.querySelector('#lisunaNight')) return;
    ptr.on = 1; ptr.x0 = ptr.x = ptr.lx = e.clientX; ptr.y0 = ptr.y = e.clientY; ptr.run = 0; ptr.dir = 0;
  }, true);
  addEventListener('pointermove', e => {
    if (!ptr.on) return;
    const dx = e.clientX - ptr.lx, d = dx > 0 ? 1 : dx < 0 ? -1 : 0;
    if (d && d !== ptr.dir) { ptr.dir = d; ptr.run = 0; }
    ptr.run += Math.abs(dx); ptr.lx = ptr.x = e.clientX; ptr.y = e.clientY;
  }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { ptr.on = 0; }, true);
  let lx = 0, ly = 0, rx = 0, ry = 0, aDown = false;
  function read() {
    lx = ly = rx = ry = 0; aDown = false;
    try {
      const g = typeof padGet === 'function' ? padGet() : null;
      if (g) { const a = g.axes || []; lx = a[0] || 0; ly = a[1] || 0; rx = a[2] || 0; ry = a[3] || 0; aDown = !!g.buttons?.[0]?.pressed; }
    } catch (_) {}
    aDown = aDown || !!keys.A;
  }
  // ---------- sound and touch of the hands ----------
  let outG = null;
  function out() {
    if (typeof AC === 'undefined' || !AC) return null;
    if (!outG) { outG = AC.createGain(); outG.connect(AC.destination); }
    outG.gain.value = Math.max(0, (S.volume ?? 1) * .7);
    return outG;
  }
  function noise(type, f, q, v, a, d, dl) {
    const g0 = out(); if (!g0 || typeof noiseBuffer === 'undefined' || !noiseBuffer) return;
    const t = AC.currentTime + (dl || 0), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuffer; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(g0); s.start(t, Math.random() * 1.5); s.stop(t + d + .05);
  }
  function tone(f, f2, v, d, dl) {
    const g0 = out(); if (!g0) return;
    const t = AC.currentTime + (dl || 0), o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(g0); o.start(t); o.stop(t + d + .05);
  }
  const SOUND = {
    brush: () => { noise('bandpass', 2400 + Math.random() * 900, .8, .045, .03, .24); noise('highpass', 5200, .6, .012, .02, .16, .03); },
    rasp: () => { noise('bandpass', 880 + Math.random() * 160, 2.2, .05, .03, .26); noise('bandpass', 2100, 1.6, .02, .02, .18, .05); },
    creak: () => { tone(190, 118, .05, .38); noise('bandpass', 620, 3, .06, .05, .42); },
    thunk: () => { tone(150, 84, .2, .3); noise('lowpass', 420, .7, .11, .004, .24); noise('bandpass', 700, 1.1, .05, .09, .7, .06); },
    sip: () => { noise('bandpass', 1150, 3.5, .035, .06, .32); noise('bandpass', 980, 3.5, .03, .06, .3, .45); },
    knock: () => { tone(340, 250, .16, .15); noise('bandpass', 1500, 2.5, .04, .003, .09); }
  };
  function sound(n) { try { SOUND[n]?.(); } catch (e) { G.err = e.message; } }
  function feel(a, b, ms) {
    if (S.haptics === false || typeof PAD === 'undefined' || !PAD.on || typeof rumble !== 'function') return;
    G.rumbles++; try { rumble(a, b, ms); } catch (_) {}
  }
  // ---------- the gesture ----------
  // spec: {name, kind:'rub'|'turn'|'hold', hint, need (strokes for rub), T (seconds for hold), stroke (sound name),
  //        end (sound name), pull (hint for the pull of a turn)}
  function begin(ctx, s, then) {
    spec = s; after = then; ctxF = ctx; G.kind = s.kind; G.name = s.name || s.kind; G.k = 0; G.sweep = 0; G.turn = 0; G.phase = s.kind === 'turn' ? 'wrap' : '';
    side = 0; count = 0; held = 0; prevA = null; quarter = 0; armed = false; aWas = true; settle = 0; G.strokes = 0;
    const f = ctx.el?.('footer'); if (f) { footer = f.textContent; f.textContent = s.hint; }
    ctx.onFrame(step);
  }
  function stroke() { G.strokes++; sound(spec.stroke); feel(.12, .22, 55); }
  function step(dt) {
    if (!G.kind) return;
    try {
      read();
      if (G.kind === 'rub') {
        let x = Math.abs(rx) >= Math.abs(lx) ? rx : lx;
        if (keys.L) x = -1; else if (keys.R) x = 1;
        if (ptr.on && ptr.run > 40) x = ptr.dir;
        G.sweep += (x - G.sweep) * Math.min(1, dt * 14);
        const s = x > .55 ? 1 : x < -.55 ? -1 : 0;
        if (s && s !== side) { side = s; count++; stroke(); }
        if (aDown) held += dt;
        const want = Math.min(1, Math.max(count / (spec.need || 6), held / 3.5));
        G.k = Math.min(want, G.k + dt * 2.2);
      } else if (G.kind === 'turn') {
        if (G.phase === 'wrap') {
          let x = lx, y = ly;
          if (Math.hypot(rx, ry) > Math.hypot(lx, ly)) { x = rx; y = ry; }
          if (keys.L || keys.R || keys.U || keys.D) { x = keys.R - keys.L; y = keys.D - keys.U; }
          if (ptr.on) { const dx = ptr.x - ptr.x0, dy = ptr.y - ptr.y0, m = Math.hypot(dx, dy); if (m > 28) { x = dx / m; y = dy / m; } }
          if (Math.hypot(x, y) > .6) {
            const a = Math.atan2(y, x);
            if (prevA != null) { const d = a - prevA; G.turn += Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); }
            prevA = a;
          } else prevA = null;
          if (aDown) G.turn += dt * 4.2;
          const q = Math.floor(G.turn / (Math.PI / 2));
          if (q > quarter) { quarter = q; stroke(); }
          G.k = Math.min(.8, G.turn / (4 * Math.PI) * .8);
          if (G.turn >= 4 * Math.PI) {
            G.phase = 'pull'; armed = false; aWas = aDown;
            const f = ctxF.el?.('footer'); if (f) f.textContent = spec.pull;
          }
        } else if (G.phase === 'pull') {
          const m = Math.hypot(lx, ly);
          if (m < .35 && !keys.D) armed = true;
          const pressA = aDown && !aWas; aWas = aDown;
          if ((armed && (ly > .7 || keys.D)) || pressA || (ptr.on && ptr.y - ptr.y0 > 60)) {
            G.phase = 'tight'; G.k = 1; sound(spec.end); feel(.45, .8, 170);
          }
        }
      } else if (G.kind === 'hold') {
        const T = spec.T || 1.2, h = aDown || ptr.on;
        G.k = h ? Math.min(1, G.k + dt / T) : Math.max(0, G.k - dt / T * 1.5);
        if (h && G.k > .2 && G.k - dt / T <= .2) feel(.08, .16, 60);
      }
      if (G.k >= 1) {
        if (!settle && spec.kind !== 'turn') { sound(spec.end); feel(.3, .55, 140); }
        settle += dt;
        if (settle >= .45) finish();
      }
    } catch (e) { G.err = e.message; finish(); }
  }
  function finish() {
    const then = after, f = ctxF?.el?.('footer');
    if (f && footer) f.textContent = footer;
    G.done.push(G.name); G.kind = null; G.phase = ''; spec = null; after = null; ctxF = null;
    swallowUntil = performance.now() + 1200;
    then?.();
  }
  function cancel() { G.kind = null; G.phase = ''; spec = null; after = null; ctxF = null; }
  // ---------- poses on the shared rig (poseBones:pose, 031) ----------
  // Blend from the standing default toward the kneel by e (0 to 1): the hip height and the four leg angles.
  function bend(A, D, e) {
    const p0 = A.P0[0], L = A.legs;
    for (let i = 0; i < 4; i++) SN[i] = L ? L[i] : 0;
    C117_POSE.kneel(A, D);
    A.P0[0] = p0 + (A.P0[0] - p0) * e;
    for (let i = 0; i < 4; i++) A.legs[i] = SN[i] + (A.legs[i] - SN[i]) * e;
  }
  const ease = k => k * k * (3 - 2 * k);
  // The thumb across the print: kneeling, the left hand on her knee, the right hand low, moving with the stick.
  C117_POSE.brush16 = (A, D, k, t) => {
    C117_POSE.kneel(A, D);
    const s = G.kind === 'rub' ? G.sweep : Math.sin(t * .6) * .1;
    A.T1[0] = -.66; A.T1[1] = .1 * s; A.H1[0] = -.5; A.H1[1] = -.08 * s;
    A.la = .48; A.lf = 1.05; A.lz = .19;
    A.ra = .78; A.rf = .3; A.rz = -.1 + .26 * s;
  };
  // Lowering a full jar from the hip to the stones: knees bend first, the back stays straight, the arm goes down last.
  C117_POSE.setDown16 = (A, D, k, t) => {
    const e = ease(Math.min(1, k)), arm = ease(Math.max(0, (k - .35) / .65));
    bend(A, D, e * .9);
    A.T1[0] = -.08 - .34 * e; A.H1[0] = -.18 * e;
    A.ra = .38 + .32 * arm; A.rf = 1.28 - 1.0 * arm; A.rz = .27 - .12 * arm;
    A.la = .29 + .5 * arm; A.lf = 1.37 - .8 * arm; A.lz = -.09;
  };
  // Lifting it to drink: both hands under it, up to the mouth, the head tips back at the top.
  C117_POSE.drink16 = (A, D, k, t) => {
    const e = ease(Math.min(1, k)), top = Math.max(0, (k - .7) / .3);
    A.ra = .38 + .95 * e; A.rf = 1.28 + .75 * e; A.rz = .27 - .12 * e;
    A.la = .29 + .9 * e; A.lf = 1.37 + .6 * e; A.lz = -.09 - .1 * e;
    A.T1[0] = .05 * top; A.H1[0] = -.05 + .3 * top;
  };
  // Tying at his wrist: both forearms up, hands circling with the stick; on the pull they part.
  C117_POSE.tie16 = (A, D, k, t) => {
    const a = G.kind === 'turn' && G.phase === 'wrap' ? G.turn * 1.0 : t * 2, pull = G.phase === 'tight' || (!G.kind && k >= 1) ? 1 : 0;
    A.T1[0] = -.24; A.H1[0] = -.42;
    A.la = .92 + .12 * Math.sin(a); A.ra = .92 + .12 * Math.sin(a + Math.PI);
    A.lf = 1.55 - .45 * pull; A.rf = 1.55 - .45 * pull;
    A.lz = -.2 - .25 * pull + .06 * Math.cos(a); A.rz = .2 + .25 * pull + .06 * Math.cos(a + Math.PI);
  };
  // Oren holds out his good right wrist, the stained cloth on the other arm kept close.
  C117_POSE.wrist16 = (A, D, k, t) => {
    A.ra = .92; A.rf = .42; A.rz = .1; A.la = .38; A.lf = 1.45; A.lz = -.12;
    A.T1[0] = -.06; A.H1[0] = -.3 + .02 * Math.sin(t * 1.3);
  };
  // Setting the bowl down on the root: the kneel, then the right hand reaches down and forward.
  C117_POSE.setBowl16 = (A, D, k, t) => {
    const e = ease(Math.min(1, k)), arm = ease(Math.max(0, (k - .3) / .7));
    bend(A, D, Math.min(1, e * 1.4));
    A.T1[0] = -.12 - .42 * arm; A.H1[0] = -.2 - .3 * arm;
    A.ra = .55 + .35 * arm; A.rf = 1.1 - .8 * arm; A.rz = .14;
    A.la = .45; A.lf = 1.2; A.lz = -.15;
  };
  // ---------- what the hands touch ----------
  // Blown ash over the heel: a few pale flat lenses, a shade lighter than the print's dark ash (055zzzc ashLeft16).
  C117_BUILD.ashCover16 = d => {
    const c = [.33, .3, .27], c2 = [.38, .35, .31];
    mbEll(d, [0, .004, .04], [.07, .008, .09], c, 7);
    mbEll(d, [.018, .006, -.05], [.06, .009, .07], c2, 7);
    mbEll(d, [-.02, .005, .1], [.045, .007, .05], c2, 6);
    mbEll(d, [.01, .007, -.13], [.04, .007, .04], c, 6);
  };
  // A surface root, half in the ground: two tapered lengths, bark brown.
  C117_BUILD.root16 = d => {
    const b = [.4, .29, .2], b2 = [.33, .24, .16];
    mbCyl(d, [-.7, -.04, -.06], [0, .1, 0], .07, .095, 8, b, true);
    mbCyl(d, [0, .1, 0], [.62, -.04, .1], .095, .05, 8, b2, true);
    mbEll(d, [0, .1, 0], [.11, .1, .11], b, 7);
  };
  function debug() { return { kind: G.kind, name: G.name, k: +G.k.toFixed(2), phase: G.phase, strokes: G.strokes, turn: +G.turn.toFixed(2), done: G.done.slice(), rumbles: G.rumbles, err: G.err }; }
  Object.assign(HANDS16, { begin, cancel, debug, sound });
}
