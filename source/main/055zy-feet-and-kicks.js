/* ===================== FEET AND KICKS 1.14.11 BEGIN · claudeA =====================
   Jessie (Dec 2026): "Add feet animations for the player, so when they're unclothed in the game and look down this is what
   they see, also to guide with walking animations" and "the shoe animations and kicking animations look a mess ... research
   gravity and actual kicking techniques ... use both my clip and research to perfect it".
   References: IMG_2573 (looking down at bare feet), IMG_2574 and IMG_2580 (barefoot walking, side on, at the floor),
   IMG_2581 (in shoes, side on and toward/away), IMG_2575 (a kick seen from the eyes), IMG_2578 (a kick seen from the floor).

   1. Shoes. rig97FootRoll (023) now rolls the foot like a real step; here the outfit tells it what is on the feet, because a
      sole bends less at the ball than bare toes do (bare about 45 degrees at toe-off, shoes about 26, boots about 18).

   2. The kick (X, hold X for a strong kick in combat). Kept to what a man of 1495 would throw: in the fight books of the time kicks
      are few, low and practical (the groin, the knee, a shove to open a throw), so the snap goes to groin and thigh height and
      the strong kick is a stomach-height push. The old pose barely moved the kicking leg (a quarter of the way it should, and
      slightly backwards) and the foot-planting solver pulled it back to the ground. Now, timed from IMG_2578 and shaped by
      martial arts technique:
        - weight first: the hips shift over the standing leg, which bends a little (about 16 degrees);
        - chamber: the knee comes up to hip height with the shin hanging (hip about 90 degrees, knee about 115), the foot
          beginning to point; the standing foot turns out on its ball (front-kick pivot);
        - the snap: the knee straightens fast (trained kickers reach about 900 degrees a second) and never fully locks; the
          foot points and the toes pull back, so the ball of the foot lands; the hips drive in and the upper body leans
          back about 15 degrees (Jessie's IMG_2578) so the body's weight stays over the standing foot;
        - the hands stay up at the chin; the arm on the kicking side drops and swings back to balance it;
        - the recovery goes back through the chamber, then the leg falls: gravity does the lowering, so it speeds up
          (quadratic) instead of easing out.
      The strong kick is a push kick (teep): less snap, more push, the hips thrust forward, a bigger lean back, the sole
      flatter at the target. The game's own timing stays (contact 0.22 s, strong 0.42 s): close to measured trained kicks, and
      the buttons must answer quickly. Jessie's own kick took about 0.4 s to full extension.

   3. First person: when you look down without clothes on, or while you kick, your own legs and feet are drawn from the hips
      down (the legs-only mesh, 055zsz), with the same walk and kick as the third-person body. The box-and-tube kick from
      v111 (vmKick111) is replaced by the real leg. */
(function () {
  'use strict';
  const ss = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const shoeOf = (dn, ok, eff) => { try { const out = eff || (dn.out && (dn.out[ok] || dn.out.everyday)) || {}; return out.shoes === 'bare' || !out.shoes ? 'bare' : out.shoes === 'boots' ? 'boots' : 'shoes'; } catch (_) { return 'bare'; } };

  /* 1. what is on the feet, for the foot roll */
  const draw0 = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff) {
    const o = arguments[11];
    if (o && dn) { try { o.shoes1411 = shoeOf(dn, ok, eff); } catch (_) {} }
    return draw0.apply(this, arguments);
  };

  /* 2. the kick */
  function phase(F) {
    if (F.u != null) {
      const u = F.u, w = F.w || .35;
      if (u < w) { const a = u / w; return { lift: ss(0, .55, a), ext: Math.pow(ss(.35, 1, a), 1.4), out: true }; }
      const r = (u - w) / Math.max(.01, 1 - w);
      if (r < .12) return { lift: 1, ext: 1, out: false };
      if (r < .5) return { lift: 1, ext: 1 - ss(.12, .5, r), out: false };
      const q = (r - .5) / .5; return { lift: 1 - q * q, ext: 0, out: false };
    }
    const k = Math.max(0, Math.min(1, F.k || 0));
    return { lift: ss(0, .45, k), ext: ss(.4, 1, k), out: true };
  }
  function kickPose(A, D, dn, o) {
    const F = o.fight, side = F.side < 0 ? -1 : 1, heavy = !!F.heavy, red = S.reduce ? .6 : 1;
    const { lift, ext } = phase(F);
    const up = Math.min(1, lift * 1.35);
    /* the kicking leg: thigh to hip height, knee folded, then the snap (a teep pushes straighter and a little higher) */
    /* period and practical: a low snap kick (groin and upper thigh, as Jessie's own reached) and a stomach-height push kick;
       the high sport kicks are a modern thing */
    const thighK = lift * (heavy ? 1.42 : 1.22) + ext * (heavy ? -.06 : -.1);
    const shinK = -up * (heavy ? 2.0 : 1.85) * (1 - ext) - ext * (heavy ? .08 : .14);
    /* the standing leg: from the guard stance to a slight bend under the hips */
    const stance = side > 0 ? [.26, -.48] : [.06, -.3];
    const thighS = stance[0] + (.14 - stance[0]) * lift + (heavy ? .16 * ext : .06 * ext), shinS = stance[1] + (-.28 - stance[1]) * lift;
    A.legs = side > 0 ? [thighS, shinS, thighK, shinK] : [thighK, shinK, thighS, shinS];
    A.kL = A.kR = 0; A.kl = A.kr = undefined;
    /* feet: the kicking foot points as it rises and, at the target, points with the toes pulled back (ball of the foot); a teep
       meets it with the sole; the standing foot bends with its knee and turns out on its ball */
    const ankleK = heavy ? -.2 * up * (1 - ext) + .08 * ext : -.3 * up * (1 - ext) - .78 * ext;
    const toeK = heavy ? .55 * ext : .7 * ext;
    const ankleS = .14 * lift, pivot = (heavy ? .5 : .35) * lift * red;
    A.feet = side > 0 ? [ankleS, 0, ankleK, toeK, pivot, 0] : [ankleK, toeK, ankleS, 0, 0, -pivot];
    A.plant = side > 0 ? [1, lift > .02 ? 0 : 1] : [lift > .02 ? 0 : 1, 1];
    /* hips: down a little over the bent knee, turned to drive the kicking hip in; a teep tips them back to push */
    A.P0 = [D.legLen - .07 - .045 * lift, (heavy ? -.12 : -.04) * ext, side * (heavy ? .38 : .24) * lift * red, 0];
    /* upper body leans back to keep the weight over the standing foot; shoulders stay square to the target */
    const tl = .14 - .1 * lift - (heavy ? .3 : .18) * ext;
    A.T1 = [-tl, side * (.2 - (heavy ? .3 : .19) * lift) * red, 0];
    /* eyes on the target: the chin tucks as the body leans */
    A.H1 = [-(.12 + .14 * ext), -(A.P0[2] + A.T1[1]) * .9, 0];
    /* guard up; the kicking side's arm drops and swings back to balance the leg */
    A.la = .95; A.lf = 1.75; A.ra = .7; A.rf = 1.95; A.lz = .55; A.rz = -.58;
    const swing = (heavy ? .95 : .55) * ext;
    if (side > 0) { A.ra = .7 - swing; A.rf = 1.95 - swing * 1.1; A.rz = -.58 + swing * .25; } else { A.la = .95 - swing; A.lf = 1.75 - swing * 1.1; A.lz = .55 - swing * .25; }
  }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    try { if (o && o.fight && o.fight.st === 'kick' && !o.fight.orig && D) kickPose(A, D, dn, o); } catch (e) { try { logErr(e && e.message, 'kick1411'); } catch (_) {} }
  }, { id: 'poseBones:pose@kick1411', owner: 'claudeA', order: 99000 });

  /* 3. first person: your own legs */
  const FP = { draws: 0, err: null, why: '' };
  function bare() { try { const R = window.__riverBath || null; if (law && law.outfit === 'bathRiver1') return true; if (R && R.state && R.state().undressed) return true; const d = playerDNA(), out = d.out && (d.out[law.outfit] || d.out.everyday); return !!(out && out.bottom === 'none' && out.shoes === 'bare'); } catch (_) { return false; } }
  function want() {
    if (!running || bmOn || IN.on || CINE84.on || P.riding || S.viewmodel === false) return '';
    if (typeof thirdPerson63 === 'function' && thirdPerson63()) return '';
    if (BODY63.carry || BODY63.phase || (typeof SIT129 !== 'undefined' && SIT129.on)) return '';
    if (CB.swing && CB.swing.kick) return 'kick';
    if (P.pitch < -.42 && !P.flying && !P.headWater && bare()) return 'down';
    return '';
  }
  const dvm = drawViewModel;
  drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    const why = want(); FP.why = why;
    if (why) {
      const d = playerDNA(), res = HU.res; HU.res = Math.max(1.2, HU.res);
      const L = { vp: mVP, sc: sk.sc, lvl: sk.lvl, amb, sunF: 1, bl: 0, fogNear, fogFar, fogCol, a: 1 };
      try {
        /* Mateo's own model (055zzz7l) has a whole body to look down on: chest, belly, linen, legs, feet, all but the head. The eyes sit a hand's breadth in front
           of the neck, so the body stands that much behind them; right under them, he looked down his own neck, and the legs alone ended open at the hips */
        const whole = why === 'down' && typeof MATEO16 !== 'undefined' && MATEO16.is(d) && !!MATEO16.take(d, P.x, P.y, P.z), back = whole ? .2 + .14 * Math.max(0, Math.min(1, (-1.05 - P.pitch) / .4)) : 0;   /* and leans out further the steeper he looks down */
        const o = Object.assign(playerPose63(), whole ? { eyes16: true } : { legsOnly1411: true, fpLegs1411: true }), speed = Math.hypot(P.vx || 0, P.vz || 0);
        /* the body stands where you stand; the eye is above the hips, so the legs are seen from above, as your own are */
        drawHumanMesh(d, FAM.age, 'everyday', null, P.x + Math.sin(P.yaw) * back, feetVis(), P.z + Math.cos(P.yaw) * back, P.yaw, HH.stride16 ? HH.stride16.phase() : (P.bob || 0) * 1.8, Math.min(1, speed / 2.4), cbNow(), o, L);
        FP.draws++;
      } catch (e) { FP.err = String(e && e.message || e); }
      finally { HU.res = res; try { restoreProgE(); } catch (_) {} }
    }
    return dvm.apply(this, arguments);
  };
  /* the old stand-in kick (a brown box on a tube) only when the real leg could not be drawn */
  const vk = vmKick111;
  vmKick111 = function () { if (FP.why === 'kick' && !FP.err) return; return vk.apply(this, arguments); };
  HH.feet1411 = { fp: FP, phase, kickPose, shoeOf };
})();
/* ===================== FEET AND KICKS 1.14.11 END ===================== */
