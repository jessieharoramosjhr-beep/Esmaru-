/* ===================== [ONE EYE 16] BEGIN · owner claudeA · HH.oneEye16 =====================
   Jessie, 28 Dec 2026: "Eagle eye should have its own fx and sounds, it should slow down all sounds including speaking", and on Battle Focus (the bow's slowed world, 010): "That is supposed to be
   the eagle eye lol".

   What was wrong: there were two powers. The Eagle Eye (055zjx, L3 + R3) showed what matters and slowed nothing. Battle Focus (010; R3 with the bow, R3 held, V, FOCUS) slowed the world and marked for
   the bow, on a meter of its own.

   What it does: there is one, the Eagle Eye, on L3 + R3, V and the EYE button.
     nobody is fighting    the world goes to half speed and the Eye lasts longest.
     in a fight            a third, a hard heart, a flash over whoever is about to strike; its time runs out twice as fast.
     either way            you look, aim and strike at your own speed; with the bow drawn, what you rest on is marked, up to five, and one loosing sends an arrow to each, which ends the Eye.
   Lisuna's Eye and her watch over the ship slow her days to half as well.
   It goes from one to the other by itself. The world sinks and comes back over about half a second. A kill no longer shuts it. A scene, a menu that ends play, or resting does.
   One store: focus. Opening costs what it did (15, or 8 at level V); hits and kills give some back; sleep, ale and a Bitter Draught fill it. What an old save had in the other meter goes into it.

   The slow clock (VB.slow, read by the frame in 001) has several who set it: the kill camera, an execution, a stab, and the Eye. Each kept overwriting the last. Now the Eye has its own hand on it and
   the slowest one counts.

   Research: docs/EAGLE-EYE-SENSES.md. [S] people in a fall do not see faster, they remember it as longer: so this is what attention feels like, a rule of the game [G].
   Performance: a few numbers a picture, nothing made. Saves: eagle1.one (optional). Test: tests/one-eye.cjs, tests/eagle-eye.cjs. */
HH.oneEye16 = (() => {
  const CALM = .5, FIGHT = 1 / 3, SECONDS = [14, 16, 18, 20, 22];
  const E = { on: false, fight: false, left: 0, slow: 1, k: 0, opened: 0, why: '', free: 0, err: null, CALM, FIGHT, onOpen: [], onClose: [], beat: null };
  let shown = 0, hot = 0, pulse = 0, base = VB.slow || 0, told = false;
  EAGLE1.LV.forEach((l, i) => { l.dur = SECONDS[i]; });

  /* ---------- the slow clock: the slowest hand on it counts; 0 means nobody's ---------- */
  Object.defineProperty(VB, 'slow', { configurable: true, enumerable: true, get() { const e = E.slow < .995 ? E.slow : 0; return base && e ? Math.min(base, e) : base || e; }, set(v) { base = +v || 0; } });

  /* ---------- one store ---------- */
  Object.defineProperty(FOC, 'v', { configurable: true, enumerable: true, get() { return CORE.f; }, set(v) { CORE.f = Math.max(0, Math.min(100, +v || 0)); } });
  focusGain = function (n) { if (!isCreative()) CORE.f = Math.min(100, CORE.f + n * .5); if (E.on && E.fight) E.left = Math.min(E.left + n * .08, SECONDS[EAGLE1.S.lvl]); };
  HH.on('extSave:filter', d => { try { if (d && d.eagle1) d.eagle1.one = 1; } catch (_) {} return d; }, { id: 'claudeA/oneEye16:save', owner: 'claudeA', order: 99211 });
  HH.on('extLoad:after', function (d) { try { close('load'); E.slow = 1; const c = d && d.c3; CORE.f = !c ? 70 : d.eagle1 && d.eagle1.one ? c.f ?? 70 : Math.max(c.f ?? 70, c.fv ?? 0); } catch (e) { E.err = String(e); } }, { id: 'claudeA/oneEye16:load', owner: 'claudeA', order: 99212 });

  /* ---------- opening and closing ---------- */
  const ran = (L, a) => { for (const f of L) try { f(a); } catch (e) { E.err = String(e && e.message || e); } };
  function begin(why) { E.on = true; E.why = why; E.left = shown = CB.eagle; E.opened++; E.fight = false; hot = 0; pulse = .7; FOC.on = true; FOC.marks = []; FOC.dw = null; FOC.dwT = 0; FOC.kcE = null; mood(0); if (PAD.on) try { rumble(.25, .1, 120); } catch (_) {} ran(E.onOpen, E); }
  function close(why) {
    if (!E.on && !(CB.eagle > 0)) return; const was = E.on; E.on = E.fight = false; E.why = why || ''; E.left = shown = 0; CB.eagle = 0; FOC.on = false; FOC.offT = performance.now(); FOC.marks = []; FOC.dw = null;
    const c = document.body.classList; c.remove('eagle'); c.remove('focus'); if (was) ran(E.onClose, E);
  }
  { const old = eagleEye; eagleEye = function () { if (E.on && CB.eagle > 0) return; const r = old.apply(this, arguments); if (CB.eagle > 0) begin('eye'); return r; }; }
  /* a moment of it for nothing (a clean hit) */
  function lend(s) { if (E.on) { E.left = Math.max(E.left, s); return; } if (scene() || bmOn || IN.on || !running) return; CB.eagle = s; document.body.classList.add('eagle'); EAGLE1.seen.clear(); EAGLE1.spotted = 0; E.free++; begin('hit'); }
  const scene = () => { try { return !!(typeof CINE84 !== 'undefined' && CINE84.on || typeof CINE69 !== 'undefined' && CINE69.scene); } catch (_) { return false; } };
  focusOn = function () { if (E.on) { close('off'); return; } if (bmOn || IN.on || !running || KC.on || scene()) return; eagleEye(); };
  focusEnd = function (why) { if (why === 'kill') { FOC.marks = []; FOC.dw = null; return; } close(why); };
  focusPadR3 = () => !!(CB.aim && cbBow());   /* with the bow drawn R3 does nothing by itself, as before it did not level the view */
  { let was = false; padFocusTick = function () { if (!PAD.on) return; const g = padGet(), b = !!(g && g.buttons[5] && g.buttons[5].pressed); if (b && !was && FOC.on && CB.aim) paintAt(AIM.hov); was = b; }; }

  /* ---------- is somebody fighting? it stays a fight for two and a half seconds after the last sign of it ---------- */
  function threat() { try { if (fightNow111()) return true; } catch (_) {} for (const e of ents) { if (e.dead || e.hidden) continue; const dx = e.x - P.x, dz = e.z - P.z; if (dx * dx + dz * dz < 81 && ((e.wind || 0) > 0 || cbHostile(e))) return true; } return false; }
  function mood(rdt) { if (threat()) hot = 2.5; else hot -= rdt; const f = hot > 0; if (f !== E.fight) { E.fight = f; if (f) pulse = Math.min(pulse, .15); } document.body.classList.toggle('focus', f); }

  /* every picture, on the real clock. rdt is cut at a twentieth of a second (010), so on a slow phone the Eye would have lasted longer: its own seconds are counted here */
  let at = 0;
  focusTick = function (dt, rdt) {
    FOC.rdt = rdt; const now = performance.now(), sec = Math.min(.25, Math.max(.001, (now - (at || now)) / 1000)); at = now; const still = paused || inMenu;
    if (E.on && (CB.eagle <= .0011 || CB.eagle < shown - 1)) close('out'); else if (!E.on && CB.eagle > 0) begin('other');
    if (E.on && (bmOn || IN.on || !running || P.dead || scene())) close('scene');
    if (E.on && !still) {
      mood(sec); if (!KC.on) E.left -= sec * (E.fight ? 2 : 1); CB.eagle = shown = E.left; if (E.left <= 0 && !FOC.volley) close('spent'); else if (E.left <= 0) CB.eagle = shown = E.left = .1;
    }
    if (E.on && !still) {
      /* your own hands at their own speed */
      const extra = rdt - dt; if (extra > 0) { if (CB.aim) CB.aim.t += extra; if (CB.swing) CB.swing.t += extra * .85; } if (CB.aim && CB.aim.t > 2.4) CB.aim.t = 1.2;
      if ((pulse -= sec) <= 0) { pulse = E.fight ? .82 : 1.35; if (E.beat) E.beat(E.fight); else try { tone(52, .11, E.fight ? .32 : .16, 'sine'); } catch (_) {} if (PAD.on && E.fight) try { rumble(.28, 0, 70); } catch (_) {} }
      if (CB.aim && cbBow() && !FOC.volley) {
        if (!told) { told = true; toast('focus', 'Rest on somebody to mark them, then loose.', 3000); }
        const hv = AIM.hov; if (hv && FOC.dw && FOC.dw.e === hv.e && FOC.dw.part === hv.part) { FOC.dwT += rdt; if (FOC.dwT > .32) { paintAt(hv); FOC.dwT = -9; } } else { FOC.dw = hv; FOC.dwT = 0; }
      }
    }
    const want = E.on ? E.fight ? FIGHT : CALM : 1; E.slow += (want - E.slow) * (1 - Math.exp(-sec * (want === 1 ? 9 : 7))); if (Math.abs(want - E.slow) < .006) E.slow = want; E.k = (1 - E.slow) / (1 - (E.fight ? FIGHT : CALM)); if (E.k > 1) E.k = 1;
    FOC.fx = (FOC.fx || 0) + ((E.on && E.fight ? 1 : 0) - (FOC.fx || 0)) * Math.min(1, rdt * 5);
    volleyTick(rdt);
  };

  /* ---------- Lisuna's Eye (055zzzz), and her watch over the ship (055zzzq): her days have their own frame (055zzzb, follow), which asks here how fast the world goes ---------- */
  E.herSlow = 1; let hers = 0;
  E.her = function (dt) { const S16 = HH.stalkEye16, open = !!(S16 && S16.open || CB.eagle > 0), want = open ? CALM : 1; E.herSlow += (want - E.herSlow) * (1 - Math.exp(-dt * (open ? 7 : 9))); if (Math.abs(want - E.herSlow) < .006) E.herSlow = want; if (!open) hers = .7; else if ((hers -= dt) <= 0) { hers = 1.35; if (E.beat) E.beat(false); } return E.herSlow; };

  /* ---------- the button on a touch screen: there was none for the Eye, and FOCUS only came up in a fight ---------- */
  const touch = window.matchMedia && matchMedia('(pointer:coarse)');
  { const old = focusUI; focusUI = function () { const r = old.apply(this, arguments); if (focBtn) { if (!focBtn.eye16) { focBtn.eye16 = 1; focBtn.firstChild.nodeValue = 'EYE'; focBtn.setAttribute('aria-label', 'Eagle Eye'); } if (touch && touch.matches && !PAD.on && running && !bmOn && !IN.on && !paused && !inMenu) focBtn.classList.remove('hidden'); } return r; }; }
  return Object.assign(E, { close, lend, threat });
})();
/* ===================== [ONE EYE 16] END ===================== */
