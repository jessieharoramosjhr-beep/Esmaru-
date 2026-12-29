/* =====================================================================================================================
   055zzzzzzz8 BYSIZE16: on a phone, how finely hair, hands, lashes and hanging cloth are drawn follows how large they are in the
   picture (HH.bySize16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly." Work sheet 58, docs/PERFORMANCE.md.
   Why: these parts asked how many metres away somebody is, with distances found on a computer's screen. A phone's picture has half
   as many points up and down, so at the same distance it was given twice as much as it can show: at the birthday supper 810,000
   triangles of hair, hands, lashes and rush skirts, half the picture. [M] The resolution governor (055zzc) can't help there: fewer
   picture points don't make fewer triangles.
   What was looked at (29 Dec 2026, each part alone, a supper that stood still): every lock of hair, the soft edge, hands and lashes: 0 to .04 of a hundred points another colour, hair at .0050: the curls at the brow gone. Cloth: see below.
   What: one number, the metres on somebody that one picture point covers (point). Each part has the size from which its plainer
   form can't be told apart (see tests/by-size.cjs): 055zzz6za hair, 055va hands, 055zzz7a lashes and brows,
   055zzz7c hanging cloth. A close-up, or a long lens, still gets everything.
   Where: iPhones and iPads, Chromebooks, touch screens and devices with 4 GB. Computers stay as they were. `?bysize=0`: off, `?bysize=1`: on.
   Frame rules: no state, nothing made; one square root a part.
   ===================================================================================================================== */
HH.bySize16 = (() => {
  const small = iosGpu131 || /CrOS/.test(navigator.userAgent) || (navigator.deviceMemory || 8) <= 4 ||
    (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches);
  const q = /[?&]bysize=([01])(?:&|$)/.exec(location.search);
  return {
    on: q ? q[1] === '1' : !!small,
    point: (vp, dist) => dist * 2 / (Math.hypot(vp[1], vp[5], vp[9]) * Math.max(200, gl.drawingBufferHeight)),   // metres one picture point covers at this distance
    /* in metres a picture point: finer than this, the full form */
    hair: .0075,     // every lock; above it the sixth
    soft: .0060,     // the second pass that makes the edges of hair soft
    whole: .0016,    // that pass over all of it; above it over the outermost layers only (outer, of eight): what lies under them doesn't show
    outer: 3,
    hand: .0022,     // knuckles and creases of the hands
    fine: .0030,     // single lashes and brow hairs
    cloth: .0085,    // the finest sheet of a skirt or cloak. The one part of all this that shows: at .0016 it was 2.8 of a hundred points of the supper (rushes over the pattern of a skirt), at .0085 whoever sits at the same table keeps it at any sharpness
    sheet: .030,     // in a scene the coarsest sheet, without single rushes: somebody is under 60 points tall
    stems: .0120,    // every rush of a rush skirt; above it fewer and wider ones
    /* how hanging cloth is worked out (055zzz7c), the same whether in a scene or not */
    sim: .010,       // three rounds a step; above it two, as for everybody but the four nearest. Somebody stands 170 points tall there
    turns: .020,     // in every picture; above it in every second one, and carried along in between
    lies: .045       // above it, it hangs as it was cut and goes with the bones: somebody is under 40 points tall
  };
})();
