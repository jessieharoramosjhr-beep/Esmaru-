/* ===================== WAKE16: the first touch, the loading screen, the phone's screen size =====================
   What and why (Jessie, iPhone 13 Home Screen app, 17 Dec 2026: "the music won't start playing till the controller is
   connected… sometimes the controller won't respond until I touch the phone screen… it only rarely shows the loading
   screen, most times the screen will go black during loading, or the page is on the left side of my phone"):
   1. Sound. iOS only starts or resumes Web Audio inside a real gesture; touchstart (so pointerdown from a finger) is
      reported not to count, touchend and click do [S: WebKit bugs 149367, 248265; Apple developer forums 23499, 48815].
      A controller press is not a gesture in Safari [S: WebKit bug 217675, open]. The old unlock (017) listened to
      pointerdown and keydown only, so the sound woke on some later menu tap, which looked random. Here touchend and click
      wake it too, and the loading screen ends with one clear "Tap the screen to begin" when the sound is still asleep on
      a touch screen. Coming back to the app, a small "Tap for sound" chip shows while iOS keeps the sound suspended.
   2. The controller. Browsers hide a controller until a button is pressed while the page has focus [S: WebKit bug 205448;
      web.dev Gamepad API]; a Home Screen app is often not focused until touched [G; gap: no source on Home Screen apps].
      The same tap focuses the page.
   3. The loading screen let go as soon as any menu existed: the title showed over black while its little world loaded,
      and after The Story's reload the screen was black for seconds before the first frame (filmed on the iPhone 13
      profile). It is now held (index.html asks window.__bootHold16) until the world has drawn, at most 20 s.
   4. Opened in landscape, an iOS Home Screen app can keep a stale portrait size for a moment and lay the page out on the
      left [S: WebKit bugs 170595, 218983 report stale sizes in resize/orientation handlers]. The size is re-measured for
      the first 20 s and after every resize or rotation, and the game's resize() runs whenever it changed.
   5. The edge of the screen (30 Dec 2026; Jessie, iPhone 13: "every time I try to run … it keeps kicking me out"). In Safari a finger
      that starts at the left or right edge and moves inward turns the page back or forward and leaves the game, and touch-action:none
      does not stop it [S: WebKit bug 239416]. The left thumb that walks her often starts there. A touchstart held back at the edge does
      stop it, from iOS 13.4 [S: pqina.nl, "Blocking navigation gestures on iOS 13.4"]. Whether this is what threw Jessie out is not known
      [G]; no iPhone was at hand to try it. Buttons and lists at the edge are left alone, for a held-back touch gives no click.
   Cost: timers at 4 Hz or less, no per-frame work beyond a frame counter. No save fields. */
const WAKE16 = { frames: 0, woke: 0, chip: null, w: 0, h: 0, fixes: 0, t0: performance.now(), lastRun: -1 };
function wakeAudio16() {
  try { if (typeof audioInit === 'function') audioInit(); } catch (_) {}
  try { if (AC && AC.state !== 'running') AC.resume(); } catch (_) {}
  try { window.focus(); } catch (_) {}
  WAKE16.woke++;
}
function wakeState16() { try { return AC ? AC.state : 'none'; } catch (_) { return 'none'; } }
function wakeTouch16() { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (_) { return false; } }
for (const ev of ['touchend', 'click']) document.addEventListener(ev, e => { if (e.isTrusted && wakeState16() !== 'running') wakeAudio16(); }, { capture: true, passive: true });
WAKE16.edge = 32; WAKE16.held = 0;
if ('ontouchstart' in window) document.addEventListener('touchstart', e => {
  try {
    const t = e.changedTouches[0]; if (!t || !e.cancelable || (t.clientX > WAKE16.edge && t.clientX < innerWidth - WAKE16.edge)) return;
    if (!running && !document.querySelector('#secondKnock[open]')) return;                       /* the title and its menus scroll and click as ever */
    if (e.target.closest && e.target.closest('button,a,input,select,textarea,label,summary,[role=button],[onclick],.panel')) return;
    e.preventDefault(); WAKE16.held++;
  } catch (_) {}
}, { capture: true, passive: false });
HH.on('render:after', function () { WAKE16.frames++; }, { id: 'render@wake16:frames', owner: 'claudeA', order: 99100, stage: null, direct: null });
/* the loading screen holds while there is nothing to see behind it */
window.__bootHold16 = function () {
  try {
    if (performance.now() - WAKE16.t0 > 20000) return false;
    /* the title world is coming (055c starts it once the saves are open) or loading */
    if (typeof DEMO94 !== 'undefined' && inMenu && S.menuWorld94 !== false && !DEMO94.live && !DEMO94.realStart && !(typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON)) return true;
    if (running && !inMenu) { if (WAKE16.lastRun < 0) WAKE16.lastRun = WAKE16.frames; return WAKE16.frames - WAKE16.lastRun < 3; }   /* the game has not drawn yet */
  } catch (_) {}
  return false;
};
/* the loading screen's last step on a touch screen while the sound sleeps */
window.__needTap16 = function () { return wakeTouch16() && wakeState16() !== 'running' && S.music !== false && S.volume > 0; };
window.__wake16 = wakeAudio16;
/* "Tap for sound" when iOS keeps the sound suspended after coming back to the app */
setInterval(() => {
  try {
    const st = wakeState16(), want = !document.hidden && wakeTouch16() && AC && st !== 'running' && S.volume > 0 && !document.getElementById('boot110');
    if (want && !WAKE16.chip) {
      const c = document.createElement('button'); c.id = 'wake16'; c.type = 'button'; c.textContent = 'Tap for sound';
      c.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:60;font:600 13px/1 system-ui,sans-serif;color:#f6ecd6;background:rgba(16,12,9,.78);border:1px solid rgba(240,196,102,.6);border-radius:.65em;padding:.5em .8em';
      c.addEventListener('click', wakeAudio16); document.body.appendChild(c); WAKE16.chip = c;
    } else if (!want && WAKE16.chip) { WAKE16.chip.remove(); WAKE16.chip = null; }
  } catch (_) {}
}, 1000);
/* the screen size, re-measured */
function wakeSize16() {
  try {
    const vv = window.visualViewport, w = Math.round(vv ? vv.width : innerWidth), h = Math.round(vv ? vv.height : innerHeight);
    if (w === WAKE16.w && h === WAKE16.h) return;
    const first = !WAKE16.w; WAKE16.w = w; WAKE16.h = h;
    if (first) return;
    WAKE16.fixes++;
    try { window.scrollTo(0, 0); } catch (_) {}
    try { if (typeof resize === 'function') resize(); } catch (_) {}
  } catch (_) {}
}
{
  let until = performance.now() + 20000;
  const iv = setInterval(() => { wakeSize16(); if (performance.now() > until) { clearInterval(iv); } }, 250);
  const soon = () => { wakeSize16(); setTimeout(wakeSize16, 120); setTimeout(wakeSize16, 400); setTimeout(wakeSize16, 1000); };
  addEventListener('resize', soon); addEventListener('orientationchange', soon); addEventListener('pageshow', soon);
  try { window.visualViewport && visualViewport.addEventListener('resize', soon); } catch (_) {}
}
try { window.__wakeTest16 = { state: () => ({ audio: wakeState16(), woke: WAKE16.woke, frames: WAKE16.frames, chip: !!WAKE16.chip, size: [WAKE16.w, WAKE16.h], raw: [innerWidth, innerHeight, window.visualViewport ? Math.round(visualViewport.width) : 0, document.documentElement.clientWidth, window.visualViewport ? +visualViewport.scale.toFixed(2) : 1], fixes: WAKE16.fixes, touch: wakeTouch16() }), suspend: () => { try { return AC && AC.suspend(); } catch (_) {} } }; } catch (_) {}

/* A new Story on the title's small island reloads the page to resize it (009 hhResize): the loading screen is laid over the
   game first (index.html __bootCover16), so the reload goes from that screen to the same screen, never through black. */
{
  const rs0 = hhResize;
  hhResize = function (ws) { try { window.__bootCover16 && window.__bootCover16(ws > 128 ? 'Raising the island' : 'Crossing to the island', true); } catch (_) {} return rs0.apply(this, arguments); };
}
/* Every load inside the game (a new world, Continue, a reload) uses the same painted screen instead of a dark panel: the
   game's own loadingScreen still runs underneath, and its message shows on the painting's line. Not for the title world. */
{
  const ls0 = loadingScreen;
  loadingScreen = function (msg) {
    const r = ls0.apply(this, arguments);
    try { if (!(typeof demo94IsSandbox === 'function' && demo94IsSandbox()) && window.__bootCover16) window.__bootCover16(String(msg || '').replace(/<[^>]*>/g, '').replace(/…$/, '')); } catch (_) {}
    return r;
  };
}
