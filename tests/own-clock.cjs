/* A browser whose time belongs to the test. After __G.start(), frames, timers, performance.now, chance and CSS animations only move when the test steps them, so a long scene plays the same way
   every time, as fast as the machine can think (nothing has to be drawn), and "within 0.05 s" can be measured on a machine with no graphics card.
     const clock = require('./own-clock.cjs');
     await clock.install(context);                        // before the page loads; it brings the virtual Xbox controller with it
     await clock.start(page);                             // from here on time stands still
     await clock.play(page, seconds, body);               // body: page code, called before every step with (t, dt), t seconds since start; return true to stop. 40 steps a second
     await clock.blind(page, true);                       // nothing is drawn while it is on
   Sound files are really loaded and decoded: wait for them before start(), or the first lines are late. */
'use strict';
const install = context => context.addInitScript(() => {
  window.__HH_TEST = 1; window.__walks16 = true;
  let s = 0x5eed; const roll = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const P = performance, now = P.now.bind(P), raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), ST = window.setTimeout.bind(window), CT = window.clearTimeout.bind(window), SI = window.setInterval.bind(window), CI = window.clearInterval.bind(window), d0 = Date.now.bind(Date), r0 = Math.random;
  const G = window.__G = { on: false, t: 0, real: now, q: [], tm: new Map(), id: 1e6, ST }; let dBase = 0, tBase = 0;
  P.now = () => G.on ? G.t : now(); Date.now = () => G.on ? Math.round(dBase + G.t - tBase) : d0(); Math.random = () => G.on ? roll() : r0();
  window.requestAnimationFrame = f => { if (G.on) { const i = ++G.id; G.q.push([i, f]); return i; } return raf(ts => { if (G.on) { G.q.push([0, f]); return; } f(ts); }); };
  window.cancelAnimationFrame = i => { if (i > 1e6) G.q = G.q.filter(q => q[0] !== i); else caf(i); };
  const later = (f, ms, a, every) => { const i = ++G.id; G.tm.set(i, { at: G.t + Math.max(1, +ms || 0), every: every ? Math.max(1, +ms || 0) : 0, f: () => f(...a) }); return i; };
  window.setTimeout = (f, ms, ...a) => G.on && typeof f === 'function' ? later(f, ms, a, false) : ST(f, ms, ...a); window.clearTimeout = i => { if (i > 1e6) G.tm.delete(i); else CT(i); };
  window.setInterval = (f, ms, ...a) => G.on && typeof f === 'function' ? later(f, ms, a, true) : SI(f, ms, ...a); window.clearInterval = i => { if (i > 1e6) G.tm.delete(i); else CI(i); };
  G.start = () => { G.t = now(); dBase = d0(); tBase = G.t; G.on = true; return new Promise(r => raf(() => raf(() => ST(r, 50)))); };
  G.step = ms => {
    G.t += ms; for (const [i, e] of [...G.tm]) if (e.at <= G.t && G.tm.has(i)) { if (e.every) e.at += e.every; else G.tm.delete(i); try { e.f(); } catch (x) { console.error('timer ' + (x && x.stack || x)); } }
    const q = G.q; G.q = []; for (const e of q) try { e[1](G.t); } catch (x) { console.error('frame ' + (x && x.stack || x)); }
    for (const a of document.getAnimations()) try { if (!a.__o) { a.__o = 1; a.pause(); a.currentTime = 0; } else { const e = a.effect.getComputedTiming().endTime, c = (+a.currentTime || 0) + ms; if (c >= e && isFinite(e)) a.finish(); else a.currentTime = c; } } catch (_) {}
  };
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), pad = window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons, vibrationActuator: null };
  if (!localStorage.getItem('test_no_pad')) Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad, null, null, null] });
  window.__padDown = (i, on) => { buttons[i].pressed = buttons[i].touched = !!on; buttons[i].value = on ? 1 : 0; pad.timestamp++; }; window.__padAxis = (a, v) => { pad.axes[a] = v; pad.timestamp++; };
});
const start = page => page.evaluate(() => window.__G.start());
/* blind: the graphics card is asked for nothing. Every so often it is let through and waited for, or the browser keeps every buffer of a long scene and its graphics process dies */
const blind = (page, on) => page.evaluate(on => window.__fix111.ev(`(()=>{window.__blind=${on ? 1 : 0};if(gl.__blind)return;gl.__blind=1;const px=new Uint8Array(4);window.__breathe=()=>{gl.finish();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
  for(const n of ['drawElements','drawArrays']){const w=gl[n].bind(gl);gl[n]=function(){if(!window.__blind)return w.apply(null,arguments)}}
  const x=gl.getExtension('ANGLE_instanced_arrays');if(x)for(const n of ['drawElementsInstancedANGLE','drawArraysInstancedANGLE']){const w=x[n].bind(x);x[n]=function(){if(!window.__blind)return w.apply(null,arguments)}}})()`), on);
const play = (page, seconds, body, step = 1 / 40) => page.evaluate(async ([seconds, body, step]) => {
  const f = window.__fix111.ev('(' + body + ')'), G = window.__G, C = window.__C = window.__C || { t: 0, n: 0 }, end = C.t + seconds;
  while (C.t < end) { const e = G.real() + 400; while (C.t < end && G.real() < e) { C.t += step; if (f(C.t, step)) return C.t; G.step(step * 1000); if (++C.n % 200 === 0) { window.__blind = 0; G.step(step * 1000); C.t += step; window.__blind = 1; } else if (C.n % 12 === 0 && window.__breathe) window.__breathe(); } await new Promise(r => G.ST(r, 0)); }
  return false;
}, [seconds, String(body), step]);
module.exports = { install, start, blind, play };
