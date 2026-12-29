/* =====================================================================================================================
   055zzzzzzzd QUIETHUD16: what stands on the screen is written when it is another, not in every picture. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Like I want the game to run extremely smoothly."
   Why: walking about on the island, the browser worked out the styles of the page 4.7 times for every picture and laid it out 2.4 times: 4.2 of
   the 18 thousandths of a second of an ordinary picture, and nothing on the page had changed. Counted, writer by writer (28 Dec 2026):
     - the three rings (health, stamina, focus) are drawn by four modules one after another (040, 051, 055zjw, 055zjx), each putting in its
       own number, so every ring and core was rewritten up to six times a picture to end where it had been;
     - the dark rim of the picture (013) got a new strength in every picture, in the fifteenth place behind the point, and each of them began
       a fade of six tenths of a second anew;
     - the line of the canoe (052) and the hidden notice of the sickness (011) were written again in every picture, the same as before.
   Everybody who then asked how wide or where something is (the card, the corner map, the notices) made the browser work it all out once more.
     - and where the notice and the small card stand was asked in every picture (035).
   What: the rings' numbers are gathered while the four write and put on the screen once, if they are others; the rim moves in steps of a
   fiftieth, which its own fade joins up; the same words and the same "hidden" are not written again. What is seen is the same.
   Nothing is allocated in a picture. Off with ?quiethud=old. Test: tests/quiet-screen.cjs
   ===================================================================================================================== */
HH.quietHud16 = (() => {
  const api = { on: !/[?&]quiethud=old/.test(location.search), err: null, asked: 0, wrote: 0, rim: 0, rests: 0, looks: 0 };
  let deep = 0;

  /* an element whose attributes several modules write: they read back what they wrote; the page gets the last word, once */
  const held = [], hold = el => {
    if (!el || el.quiet16) return; const set0 = el.setAttribute, get0 = el.getAttribute, rem0 = el.removeAttribute, K = [], V = [], W = []; let n = 0;
    const at = k => { for (let i = 0; i < n; i++) if (K[i] === k) return i; K[n] = k; W[n] = V[n] = get0.call(el, k); return n++; };
    const put = i => { if (V[i] === W[i]) return; W[i] = V[i]; api.wrote++; if (V[i] === null) rem0.call(el, K[i]); else set0.call(el, K[i], V[i]); };
    el.setAttribute = (k, v) => { api.asked++; if (k === 'class' || k === 'style') return set0.call(el, k, v); const i = at(k); V[i] = String(v); if (!deep || !api.on) put(i); };
    el.getAttribute = k => k === 'class' || k === 'style' ? get0.call(el, k) : V[at(k)];
    el.removeAttribute = k => { if (k === 'class' || k === 'style') return rem0.call(el, k); const i = at(k); V[i] = null; if (!deep || !api.on) put(i); };
    if ('title' in el) Object.defineProperty(el, 'title', { configurable: true, get() { return V[at('title')] || ''; }, set(v) { el.setAttribute('title', v); } });
    el.quiet16 = true; held.push(() => { for (let i = 0; i < n; i++) put(i); }); };
  /* a property that is only written when it is another */
  const quiet = (el, name, proto) => { if (!el) return; const d = Object.getOwnPropertyDescriptor(proto, name); if (!d || !d.set) return;
    Object.defineProperty(el, name, { configurable: true, get() { return d.get.call(el); }, set(v) { if (api.on && d.get.call(el) === (typeof v === 'boolean' ? v : String(v))) return; d.set.call(el, v); } }); };

  try {
    /* 1. the rings */
    if (typeof ol119HudTick === 'function') { const tick = ol119HudTick; let ready = false;
      ol119HudTick = function () { const H = OL119.hud; if (!api.on || !H.el || deep) return tick.apply(this, arguments);
        if (!ready) { ready = true; for (const k of ['h', 's', 'f']) { hold(H.ring[k]); hold(H.core[k]); hold(H.box[k]); } hold(H.el); }
        deep++; try { return tick.apply(this, arguments); } finally { deep--; for (let i = 0; i < held.length; i++) held[i](); } }; }
    /* 2. the dark rim of the picture (013), when there is no pass over the screen to make it */
    if (typeof lookVignette831 === 'function') { const rim0 = lookVignette831; let last = null; api.rim0 = rim0;
      lookVignette831 = function () { if (!api.on) { last = null; return rim0.apply(this, arguments); } const v = api.v || (api.v = document.getElementById('vign')); if (!v) return;
        const on = lookLiving831() && running && !(typeof POST !== 'undefined' && POST.active), o = on ? Math.round(Math.min(1, .25 + LOOK831.n * .5 + LOOK831.k * .15 + LOOK831.dread * .3) * 50) / 50 : -1;
        if (o === last) return; last = o; api.rim++; v.style.opacity = o < 0 ? '' : String(o); }; }
    /* 3. the same words, the same "hidden" */
    quiet(document.querySelector('#canoe18hud .status'), 'textContent', Node.prototype);
    quiet(document.getElementById('infection63'), 'hidden', HTMLElement.prototype);
    /* 4. where the notice and the small card stand (035, hud1184): it asked the page in every picture, and each answer made the browser lay everything out anew: a thirtieth of an ordinary picture (28 Dec 2026).
       The browser says when one of the three, or the page's own class, is another; then it is asked at the next picture, as before. Whatever fades or grows by itself is seen at the look four tenths of a second later */
    const IDS = ['toast', 'obj837', 'hyg108'], seen = [null, null, null]; let other = true, at = 0;
    const eye = typeof MutationObserver === 'function' ? new MutationObserver(() => { other = true; }) : null;
    if (eye) { eye.observe(document.body, { attributes: true, attributeFilter: ['class'] }); addEventListener('resize', () => { other = true; });
      api.rest = () => { if (!api.on) return false; const t = performance.now(); if (!other && t < at) { api.rests++; return true; }
        for (let i = 0; i < 3; i++) if (!seen[i] || !seen[i].isConnected) { const e = document.getElementById(IDS[i]); if (e && e !== seen[i]) eye.observe(e, { attributes: true, childList: true, characterData: true, subtree: true }); seen[i] = e; }
        other = false; at = t + 400; api.looks++; return false; }; }
    /* 5. the card with what comes next (013). In every picture five modules went over it one after another: the first put in its own words, the next ones theirs over them, and the page took both down.
       Now ten times a second, and the words that stand at the end go on the page once, if they are others. Whoever writes on it from elsewhere (the island night) is heard in the same way */
    if (typeof objectiveTick837 === 'function') { const tick = objectiveTick837, d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'), late = []; let next = 0, el = null, inside = false; api.cards = api.words = 0;
      const word = c => { if (!c) return; let want = null; late.push(() => { const w = want; want = null; if (w !== null && d.get.call(c) !== w) { api.words++; d.set.call(c, w); } });
        Object.defineProperty(c, 'textContent', { configurable: true, get() { return want === null ? d.get.call(c) : want; }, set(v) { v = v === null || v === undefined ? '' : String(v); if (!api.on) d.set.call(c, v); else if (inside) want = v; else if (d.get.call(c) !== v) { api.words++; d.set.call(c, v); } } }); };
      objectiveTick837 = function () { if (!api.on || inside) return tick.apply(this, arguments); const t = performance.now(); if (t < next && t > next - 100) return; next = t + 95; api.cards++;
        if (!el) { el = document.getElementById('obj837'); if (el) for (const q of ['small', 'b', 'p']) word(el.querySelector(q)); }
        inside = true; try { return tick.apply(this, arguments); } finally { inside = false; for (let i = 0; i < late.length; i++) late[i](); } }; }
  } catch (e) { api.err = String(e && e.stack || e).slice(0, 300); }
  return api;
})();
window.QUIETHUD16 = HH.quietHud16;
/* ===================== [QUIET HUD 16] END ===================== */
