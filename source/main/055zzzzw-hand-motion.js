/* ===================== [HAND MOTION v1.14.12] BEGIN =====================
   What the hands do in the story's own poses. Jessie, 23 Dec 2026: "Lisuna should also use the hand mocap that I provided, and my hand
   animation", then "Well make them up too but use mine as well", then "improve those hand animation too please".
   The arms of these poses were written with care and the fingers were left at rest, so somebody digging with their hands, or holding
   a dying sister, did it with a sleeper's fingers. Each pose now says, for each hand:
     - the shape it takes (055v's hand shapes), which may change with the pose's own progress k;
     - how the wrist sits (+ bends toward the palm);
     - which of Jessie's clips moves the fingers under that shape, and how strongly;
     - how much it trembles.
   Jessie's clips: watch (IMG_2510), beckon and grin (IMG_2511), feastFront and feastTear (IMG_2530: reaching, pulling, bracing),
   prepareBody (IMG_2533: a two-handed grip, then letting go), and the tool grips 2531 and 2532 through 055zzzi. Shapes with no clip that
   fits are made by hand. Anything held closes the hand that holds it. Captured takes (paleCaptureHands) still win: they are absolute.
   Not only Lisuna: whoever takes the pose. Nothing is allocated per frame: every entry is built once.
   Research and links: docs/HANDS.md. */
const HANDMOTION16 = (() => {
  const api = { on: true, err: null, n: 0 }, W = (l, r) => Object.freeze([l, r == null ? l : r]);
  /* left shape, right shape, wrists, clip, strength, tremor; b = the same again once k passes `at` */
  const P = (l, r, w, clip, amp, shake, at, b) => ({ l, r, w: w || null, clip: clip || '', amp: amp || 0, shake: shake || 0, at: at == null ? 9 : at, b: b || null });
  const T = {
    /* Two Steps Out */
    caught16: P('half', 'half', W(.1), 'beckon', .5, .25), held16: P('tense', 'tense', W(-.1), 'watch', .8, .3), palm16: P('limp', 'flat', W(.1, -.45), 'watch', .6), hideFace16: P('half', 'half', W(0), 'watch', .8, .2, .55, P('flat', 'flat', W(-.35), 'watch', .8, .3)),
    ears16: P('half', 'half', W(0), '', 0, .3, .5, P('flat', 'flat', W(-.2), 'watch', .5, .5)), armIn16: P('grip', 'claw', W(0, -.2), 'feastFront', .6, .35), hugHer16: P('flat', 'claw', W(-.25), 'watch', 1, .3),
    drop16: P('claw', 'claw', W(-.1), '', 0, .3, .4, P('limp', 'limp', W(.35), '', 0)), lift16: P('open', 'open', W(-.2), 'feastFront', .5, 0, .35, P('hook', 'hook', W(.1), 'feastFront', .5, .4)), sing16: P('cup', 'limp', W(.05, .15), 'watch', 1.1),
    backOff16: P('spread', 'half', W(-.2, .1), 'beckon', .8, .3), laughOut16: P('flat', 'half', W(-.1), 'grin', 1.2), barUp16: P('cup', 'cup', W(-.35), 'prepareBody', .3, .2), pull16: P('clasp', 'clasp', W(-.1), 'feastTear', .7, .5), pack16: P('cup', 'cup', W(-.15), 'feastFront', .8),
    dig16: P('claw', 'claw', W(.15), 'feastTear', .9, .1), lever16: P('grip', 'grip', W(-.12), 'prepareBody', .3, .5), heave16: P('claw', 'claw', W(-.35), 'feastTear', .4, .8), strike16: P('half', 'grip', W(0, -.15), '', 0), tote16: P('grip', 'grip', W(0), 'prepareBody', .15, .15),
    passBowl16: P('cup', 'cup', W(-.1), 'watch', .5), straighten16: P('open', 'open', W(0), 'watch', .7, 0, .5, P('pinch', 'pinch', W(.1), 'watch', .6)), lap16: P('cup', 'cup', W(-.05), 'watch', .8), bowls16: P('cup', 'limp', W(-.05, .1), 'watch', .8), slump16: P('limp', 'limp', W(.25), 'watch', .5),
    /* the days after */
    grave16: P('claw', 'claw', W(.1), 'feastTear', .7), cover16: P('open', 'open', W(-.1), 'feastFront', .5, 0, .5, P('pinch', 'pinch', W(.1), 'watch', .5)), haul16: P('grip', 'grip', W(0), 'prepareBody', .3, .2), eat16: P('cup', 'pinch', W(-.05), 'watch', .7), read16: P('cup', 'point', W(0, .1), 'watch', .5),
    brow16: P('limp', 'flat', W(.1, -.1), 'watch', .7), deadHeld16: P('limp', 'limp', W(.55), '', 0), deadHeap16: P('limp', 'limp', W(.5), '', 0), deadReach16: P('limp', 'half', W(.4, -.1), '', 0), ground16: P('flat', 'flat', W(-.7), 'watch', .4), shade16: P('limp', 'limp', W(.15), 'watch', .8), work16: P('grip', 'open', W(0), 'feastFront', .4),
    /* Lisuna's days */
    jar16: P('clasp', 'clasp', W(-.1), 'prepareBody', .2), feed16: P('cup', 'pinch', W(-.1, .1), 'watch', .5), bite16: P('claw', 'claw', W(.1), 'feastTear', .8, .3), gnaw16: P('clasp', 'clasp', W(0), 'feastTear', .5), mill16: P('flat', 'clasp', W(-.35, -.1), 'prepareBody', .3), lamp16: P('cup', 'pinch', W(-.1), 'watch', .5),
    kit16: P('open', 'pinch', W(0), 'feastFront', .6), ferry16: P('grip', 'grip', W(-.1), 'prepareBody', .3), rope16: P('grip', 'grip', W(0), 'prepareBody', .4), knot16: P('pinch', 'pinch', W(.05), 'feastTear', .5), tied16: P('limp', 'limp', W(.2), 'watch', .8, .15), clutch16: P('claw', 'claw', W(.05), 'feastTear', .3, .35),
    castOff16: P('grip', 'open', W(-.1), 'feastTear', .5), trace16: P('limp', 'point', W(.1, .1), 'watch', .6), wall16: P('flat', 'flat', W(-.8), 'watch', .5), stepSit16: P('limp', 'limp', W(.15), 'watch', 1.1), share16: P('cup', 'open', W(-.1), 'beckon', .5), offer16: P('cup', 'cup', W(-.25), 'watch', .6), receive16: P('cup', 'cup', W(-.25), 'feastFront', .5),
    drawBack16: P('half', 'half', W(-.15), 'beckon', .7, .3), hear16: P('half', 'half', W(0), 'beckon', .8), heed16: P('half', 'half', W(0), 'beckon', .8), supper16: P('cup', 'pinch', W(-.05), 'watch', .7), supperBelly16: P('flat', 'pinch', W(-.05), 'watch', .7), expecting16: P('flat', 'flat', W(-.05), 'watch', .8), signal16: P('limp', 'flat', W(.1, -.4), 'beckon', .7), greeting16: P('flat', 'limp', W(-.05, .1), 'watch', .7),
    /* the first encounter and Ralena's memory, where no captured take is playing */
    limp16: P('limp', 'clasp', W(.2, 0), 'watch', .5, .4), tend16: P('cup', 'flat', W(-.1), 'watch', .8, .15), double16: P('fist', 'claw', W(.1), '', 0, .4), guard16: P('spread', 'spread', W(-.4), 'beckon', .5, .3), grief16: P('claw', 'flat', W(.1, -.2), 'watch', 1, .5), quiet16: P('limp', 'limp', W(.15), 'watch', 1), recoil16: P('spread', 'spread', W(-.45), '', 0, .3),
    shove16: P('flat', 'flat', W(-.9), '', 0, .2), stagger16: P('spread', 'half', W(-.2), '', 0, .2), sitUp16: P('flat', 'flat', W(-.7), 'watch', .4), stamp16: P('fist', 'fist', W(0), '', 0), hug16: P('flat', 'claw', W(-.25), 'watch', 1, .15), laugh16: P('half', 'flat', W(0), 'grin', 1.2), loss16: P('claw', 'claw', W(.1), 'watch', .8, .5), hunger16: P('flat', 'limp', W(-.05, .2), 'watch', .8, .15), witness16: P('tense', 'tense', W(0), 'watch', .8, .3),
    pullArm16: P('grip', 'half', W(0), 'feastTear', .6), seize16: P('grip', 'claw', W(0), 'feastTear', .5), wrench16: P('claw', 'fist', W(0), 'feastTear', .8, .3),
    /* the plain ones every scene uses */
    kneel: P('limp', 'limp', W(.15), 'watch', 1), grieve: P('claw', 'claw', W(.1), 'watch', 1, .35), pray: P('clasp', 'clasp', W(-.1), 'watch', .6), lie: P('limp', 'limp', W(.2), 'watch', .5), sit: P('limp', 'limp', W(.15), 'watch', 1)
  };
  api.table = T;
  /* a hand that holds something closes on it, unless the pose already says how it holds */
  const HOLDS = { cup: 1, clasp: 1, grip: 1, pinch: 1, hook: 1, claw: 1, fist: 1 };
  function holding(o, h) { const q = o.held16; if (!q) return false; if (Array.isArray(q)) { for (let i = 0; i < q.length; i++) if (q[i] && !q[i].belt && (q[i].hand === 'l') === h) return true; return false; } return !q.belt && (q.hand === 'l') === h; }
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (!api.on || !o || !o.pose117) return;
    try {
      let e = T[o.pose117]; const l = holding(o, true), r = holding(o, false); if (!e) { if (l && !o.handL16) o.handL16 = 'grip'; if (r && !o.handR16) o.handR16 = 'grip'; return; }
      if (e.b && (o.k117 || 0) >= e.at) e = e.b; api.n++;
      /* a talking hand keeps its gestures where the pose leaves it loose */
      const free = o.talk && !e.shake; if (!o.handL16 && !(free && e.l === 'limp')) o.handL16 = l && !HOLDS[e.l] ? 'grip' : e.l; if (!o.handR16 && !(free && e.r === 'limp')) o.handR16 = r && !HOLDS[e.r] ? 'grip' : e.r;
      if (e.w && !o.wrist16 && !o.paleCaptureWrists) o.wrist16 = e.w;
      if (e.turn) { o._ly = e.turn[0]; o._ry = e.turn[1]; }   // the upper arms turned in their shoulders: elbows out to the side
      if (e.roll) o.roll16 = e.roll;   // the forearms turned over (023): palms to the rock, or down on the water
      if (e.clip) { o.take16 = e.clip; o.takeW16 = e.amp; }
      if (e.shake) o.shiver16 = Math.max(o.shiver16 || 0, e.shake);
    } catch (x) { api.err = api.err || String(x && x.stack || x); }
  }, { id: 'hand-motion16', owner: 'claudeA', order: 99100 });
  return api;
})();
/* ===================== [HAND MOTION v1.14.12] END ===================== */
