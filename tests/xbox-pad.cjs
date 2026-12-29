/* A virtual Xbox controller for the browser tests, so they play the game the way a controller player does.
   The game reads it through the standard Gamepad API (navigator.getGamepads), exactly as it reads a real pad.

     const pad = require('./xbox-pad.cjs');
     await pad.install(context);                  // before the page loads
     await pad.choose(page, 'First Light');       // D-pad to the button whose label matches, then A
     await pad.press(page, pad.B);                // any button, held for a few drawn frames

   A button the controller cannot reach is logged with console.error, so tests that fail on page errors fail. */
'use strict';
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, VIEW = 8, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;

function install(context) {
  return context.addInitScript(() => {
    window.__filmFirst16 = !window.__rockFirst16;   // The Story as it began until Christmas 2026: the painted film, then "Do you own slaves?", then her night. Some forty tests of other things come in that way. A test of the real beginning (her rock, the walk home) sets __rockFirst16 before this
    window.__runs16 = !window.__walks16;   // a stick pushed all the way runs, so a test of a scene gets there sooner; tests/her-gait.cjs plays the real rule: the stick walks, L3 runs (HH.gait16)
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
    const pad = window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true,
      mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons, vibrationActuator: null };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad, null, null, null] });
    window.__padDown = (i, on) => { buttons[i].pressed = buttons[i].touched = !!on; buttons[i].value = on ? 1 : 0; pad.timestamp++; };
    /* A press lasts at least ms and at least 2 drawn frames, then waits 2 frames released, so the game sees the press and the
       release. The test browser draws in software and can fall below 1 frame a second, so frames, not milliseconds, set the pace. */
    const frames = n => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
    window.__padPress = async (i, ms) => { window.__padDown(i, true); await Promise.all([frames(2), new Promise(r => setTimeout(r, ms || 160))]); window.__padDown(i, false); await frames(2); };
    window.__padAxis = (a, v) => { pad.axes[a] = v; pad.timestamp++; };
    /* Move the controller focus with the D-pad until the focused control's label matches, then press A.
       Tries down, then right, up and left, so lists, rows and grids all work. */
    window.__padChoose = async (pattern, scope) => {
      const re = new RegExp(pattern, 'i'), label = el => (el && (el.getAttribute('aria-label') || el.textContent) || '').replace(/\s+/g, ' ').trim();
      const sel = ['button', '[role=button]', '.btn'].map(s => (scope ? scope + ' ' : '') + s).join(', ');
      const want = () => [...document.querySelectorAll(sel)].some(b => b.getClientRects().length && re.test(label(b)));
      /* an acted scene (055zzzzzzl) puts its options up once the picture has had its time: wait for them, as a player does */
      const coming = () => [...document.querySelectorAll('#lisunaNight nav[hidden] button')].some(b => re.test(label(b)));
      for (let i = 0; i < 60 && !want() && coming(); i++) await new Promise(r => setTimeout(r, 200));
      if (!want()) return false;
      for (const dir of [13, 15, 12, 14]) for (let i = 0; i < 40; i++) {
        const f = document.querySelector('.padfocus');
        if (f && re.test(label(f))) { await window.__padPress(0); return true; }
        await window.__padPress(dir, 90);
      }
      console.error('Controller could not reach a button matching /' + pattern + '/ (focus: ' + label(document.querySelector('.padfocus')).slice(0, 40) + ')');
      return false;
    };
  });
}
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* pattern is a regular expression source; pass escape(label) for an exact piece of text */
/* Pressing A can start a game that reloads the page (a new world is resized), which ends the evaluation: that press worked. */
const navigated = e => /Execution context was destroyed|Target closed|navigation/i.test(String(e && e.message || e));
const choose = (page, pattern, scope) => page.evaluate(([p, s]) => window.__padChoose(p, s), [pattern, scope || '']).catch(e => { if (navigated(e)) return true; throw e; });
const press = (page, button, ms) => page.evaluate(([b, m]) => window.__padPress(b, m), [button, ms || 160]);
/* The Story opens on Lisuna's film, and skipping it goes to her first night. A test of Mateo's own story asks for his landing
   here; the game itself has no such button (055zzz4). */
const asMateo = async page => { await page.evaluate(() => { window.__asMateo16 = true; }); await press(page, B); };
const axis = (page, index, value) => page.evaluate(([i, v]) => window.__padAxis(i, v), [index, value]);

module.exports = { install, choose, press, asMateo, axis, escape, A, B, X, Y, LB, RB, VIEW, MENU, UP, DOWN, LEFT, RIGHT };

// Test player for island travel. Read the next bend and drive both sticks.
// Production never steers toward a waypoint. Ease off for tight turns.
module.exports.trail = async (page, forward=-1) => {
  const blocked=await page.evaluate(speed=>{
    const [turn,stuck]=__fix111.ev(`(()=>{
      const t=HH.islandNight.trace(),q=t?.near?.[Math.min(2,t.near.length-1)];
      if(!q)return [0,0];
      const d=c117Yaw(q.x-P.x,q.z-P.z)-P.yaw;
      return [Math.atan2(Math.sin(d),Math.cos(d)),t.stuck];
    })()`);
    const a=Math.abs(turn);
    __padAxis(2,a<.045?0:-Math.sign(turn)*Math.min(1,.16+a*1.65));
    __padAxis(1,a>1.15?0:a>.62?speed*.68:speed);
    return stuck>2.55;
  },forward);
  if(blocked)await press(page,Y,95);
};
