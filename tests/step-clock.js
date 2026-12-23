/* A clock the test can hold. The browser here draws in software at one or two frames a second, so anything that moves is
   judged at the wrong speed. Held, the game's clock and its frames only advance when the test says so: 60 even frames a
   second, however long each takes to draw. Loaded with PRE_INIT (tests/wild-arrivals.cjs).
     __hold()            the clock stops
     __step(n, hz, f)    n frames of 1/hz s; f (optional, code for __fix111.ev) runs after each and its results come back
     __blind(true)       the game runs in full but nothing is rasterised, so measuring takes a tenth of the time; __blind(false)
                         before a picture
     __free()            the clock runs again from where it is */
(() => {
  const real = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
  let held = false, t = 0, off = 0, id = 1e9; const q = new Map();
  const put = f => { q.set(++id, f); return id; };
  performance.now = () => held ? t : real() + off;
  window.__real = real;
  window.requestAnimationFrame = f => held ? put(f) : raf(() => { held ? put(f) : f(performance.now()); });
  window.cancelAnimationFrame = i => { if (!q.delete(i)) caf(i); };
  window.__hold = () => { if (!held) { t = performance.now(); held = true; } };
  window.__free = () => { if (!held) return; off = t - real(); held = false; const l = [...q.values()]; q.clear(); for (const f of l) window.requestAnimationFrame(f); };
  /* the game may hold its own copies of the draw calls, so they are switched on the context itself */
  const nothing = () => {}; let kept = null;
  window.__blind = on => { if (!!kept === !!on) return; if (!on) { for (const [o, n, f] of kept) o[n] = f; kept = null; return; }
    kept = []; const g = window.__fix111.ev('gl'), x = g.getExtension('ANGLE_instanced_arrays');
    for (const [o, l] of [[g, ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']], [x, ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']]]) for (const n of l) if (o && o[n]) { kept.push([o, n, o[n]]); o[n] = nothing; } };
  window.__step = (n, hz, code) => { const out = []; for (let i = 0; i < n; i++) { t += 1000 / (hz || 60); const l = [...q.values()]; q.clear(); for (const f of l) f(t); if (code) out.push(window.__fix111.ev(code)); } return out; };
})();
