/* ===================== TITLECAM16: the title camera keeps clear of trees =====================
   What: the live title world (DEMO94, driven by HH.menuScene94 in 025) flies the camera along set paths through the
   village. On Jessie's iPhone a path passed right beside the old dragon tree at the fire, and its firelit trunk filled the
   screen (IMG_2659). After the title path sets the eye each frame, this pushes the eye out of a clearance ring around
   every trunk near it (the trunk's rough radius plus a margin), easing in so the move never jumps, and keeps the camera
   looking at the same target.
   Why: a camera inside or against scenery reads as broken, and on the title it is the first thing a player sees.
   Cost: the nearest 64 trunks within 30 m are gathered into a typed array when the scene changes or the eye has moved 8 m; each frame is a loop over
   that short list with no allocation. Nothing runs once the game has started.
   Research: none needed; trunk radii are game estimates [G] (an old dragon tree is a few metres across at the base). */
const TITLECAM16 = { name: '', n: 0, t: new Float32Array(64 * 3), d: new Float32Array(64), gx: 0, gz: 0, lastClear: 99, raw: 99 };
function titleCamTrees16() {
  TITLECAM16.n = 0;
  if (typeof treeCanopies === 'undefined' || typeof P === 'undefined') return;
  const cx = P.x, cz = P.z, T = TITLECAM16.t, D = TITLECAM16.d;
  TITLECAM16.gx = cx; TITLECAM16.gz = cz;
  /* the nearest 64 trunks within 30 m */
  for (const tr of treeCanopies) {
    if (!tr) continue;
    const dx = tr.x - cx, dz = tr.z - cz, d2 = dx * dx + dz * dz;
    if (d2 > 900) continue;
    let k = TITLECAM16.n;
    if (k >= 64) { let far = 0; for (let j = 1; j < 64; j++) if (D[j] > D[far]) far = j; if (D[far] <= d2) continue; k = far; } else TITLECAM16.n++;
    const sp = tr.sp || '', big = sp === 'dragonold' || sp === 'dragon' || tr.sacred81;
    const r = big ? Math.max(1.6, (tr.h || 8) * .16) : Math.max(.45, (tr.h || 5) * .06);
    D[k] = d2; T[k * 3] = tr.x; T[k * 3 + 1] = tr.z; T[k * 3 + 2] = r;
  }
}
/* the distance from (x, z) to the nearest trunk surface */
function titleCamClear16(x, z) {
  let best = 99; const T = TITLECAM16.t;
  for (let k = 0; k < TITLECAM16.n; k++) { const i = k * 3, d = Math.hypot(x - T[i], z - T[i + 1]) - T[i + 2]; if (d < best) best = d; }
  return best;
}
{
  const drive0 = menuSceneDrive104;
  menuSceneDrive104 = function (dt) {
    const r = drive0.apply(this, arguments);
    try {
      if (!MSC104.active || !MSC104.eye || typeof P === 'undefined') return r;
      if (TITLECAM16.name !== MSC104.name || Math.abs(P.x - TITLECAM16.gx) + Math.abs(P.z - TITLECAM16.gz) > 8) { TITLECAM16.name = MSC104.name; titleCamTrees16(); }
      const want = 2.2, T = TITLECAM16.t; let moved = false;
      TITLECAM16.raw = titleCamClear16(P.x, P.z);   /* where the path itself put the eye, for the test */
      for (let k = 0; k < TITLECAM16.n; k++) {
        const i = k * 3, dx = P.x - T[i], dz = P.z - T[i + 1], d = Math.hypot(dx, dz) || .001, gap = d - T[i + 2];
        if (gap >= want) continue;
        /* ease: a full push at the trunk, none at the edge of the ring */
        const push = (want - gap) * (1 - .35 * Math.max(0, gap) / want);
        P.x += dx / d * push; P.z += dz / d * push; moved = true;
      }
      if (moved) {
        MSC104.eye.x = P.x; MSC104.eye.z = P.z;
        const tg = MSC104.target;
        if (tg) { const dx = tg.x - P.x, dy = tg.y - MSC104.eye.y, dz = tg.z - P.z; P.yaw = Math.atan2(-dx, -dz); P.pitch = Math.atan2(dy, Math.hypot(dx, dz) || 1); }
      }
      TITLECAM16.lastClear = titleCamClear16(P.x, P.z);
    } catch (_) {}
    return r;
  };
}
try { window.__titleCam16 = { eye: () => MSC104.active && MSC104.eye ? { x: +MSC104.eye.x.toFixed(2), z: +MSC104.eye.z.toFixed(2), scene: MSC104.name } : null, clear: () => TITLECAM16.lastClear, raw: () => TITLECAM16.raw, trees: () => TITLECAM16.n }; } catch (_) {}

/* The title's version line: it said "Version 1.12" on every build, so an old copy on a phone looked the same as the newest.
   It now shows the version and the time of the build the page really is (RELEASE83.source is re-stamped on every deploy),
   e.g. "Version 1.14.11 · 14 Dec 22:52". */
function titleBuildLabel16() {
  const m = /esmaru-([\d.]+)-(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/.exec((typeof RELEASE83 !== 'undefined' && RELEASE83.source) || '');
  if (!m) return '';
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[3] - 1] || m[3];
  return 'Version ' + m[1] + ' · ' + (+m[4]) + ' ' + mon + ' ' + m[5] + ':' + m[6];
}
function titleBuildSet16() { try { const t = titleBuildLabel16(), v = scr.querySelector('#m94 .ttl .ver'); if (t && v && v.textContent !== t) v.textContent = t; } catch (_) {} }
{
  /* earlier modules (049, 051, 052) each write their own fixed version on showScreen and titleScreen; this runs after them */
  const screen1 = showScreen; showScreen = function () { const r = screen1.apply(this, arguments); titleBuildSet16(); return r; };
  const title1 = titleScreen; titleScreen = function () { const r = title1.apply(this, arguments); titleBuildSet16(); return r; };
}

/* The first title is drawn while the game is still loading (014 calls titleScreen() as it boots), before the later
   modules have wrapped it: it showed the old First Light / Dark Path menu and "Version 1.12" until the title world
   finished and drew the title again (about 4.5 s on a desktop, much longer on an iPhone, where Jessie saw "older
   versions" and tapped into them). Every module before this one has now loaded: if the title is up, draw it again so
   the very first menu is the real one (The Story, the build label). */
try { if (inMenu && !running && scr && !scr.classList.contains('hidden') && scr.querySelector('.panel')) titleScreen(); } catch (_) {}

/* Test hook: every game start (mode, and whether it was the title world's own), read by tests/title-iphone.cjs to check
   that a tap on The Story the moment the menu shows starts the Story and not the title village (055c already holds the
   title world until the saves are open, and only the newest real start runs). */
const TRACE16 = [];
{
  const sg = startGame;
  startGame = function (m, c) { try { if (TRACE16.length < 40) TRACE16.push({ t: Math.round(performance.now()), mode: m == null ? 'continue' : String(m), cont: !!c, demo: !!DEMO94.starting }); } catch (_) {} return sg.apply(this, arguments); };
}
try { window.__titleWait16 = { state: () => ({ realStart: !!DEMO94.realStart, on: !!DEMO94.on, live: !!DEMO94.live, starts: TRACE16 }) }; } catch (_) {}
