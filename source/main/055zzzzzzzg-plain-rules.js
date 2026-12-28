/* =====================================================================================================================
   055zzzzzzzg PLAINRULES16: a small change on the screen no longer makes the browser look over all of it.
   Work sheet 58, docs/PERFORMANCE.md. Jessie, 28 Dec 2026: "Can you make sure that the performance on iPhone 13 and 14 and
   Chromebook and like everything is like really good?"
   Why: two dozen of the page's style rules began with "if the page has … anywhere in it" (:has): the notice of a fist fight, the open
   screen, the list of choices, somebody's words. What they ask for is a class, "hidden" or a style, and nearly everything on the screen
   changes one of those: the compass turns, a hint goes. Every such change made the browser ask all of those rules again for the whole
   page and work out some forty things anew, three times a picture. And writing hidden on what is hidden already counted as a change.
   What:
     1. the question is put once, here, and the answer stands on the page as a class; the rules ask for the class. Same rules, same order,
        same weight (:is with a second choice that never holds and weighs as much as the question did);
     2. whoever is asked about is watched (class, hidden, style): the answer is right before the picture is painted;
     3. hidden is written only when it is another.
   Rules that ask for something that seldom changes stay as they are. Nothing is allocated in a picture.
   Off with ?plainrules=old. Test: tests/plain-rules.cjs
   ===================================================================================================================== */
HH.plainRules16 = (() => {
  const api = { on: !/[?&]plainrules=old/.test(location.search), rules: 0, flips: 0, spared: 0, err: null };
  /* 3. hidden */
  const H = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
  if (H && H.get && H.set && H.configurable) Object.defineProperty(HTMLElement.prototype, 'hidden', { configurable: true, enumerable: H.enumerable, get: H.get,
    set(v) { if (api.on && v !== 'until-found' && H.get.call(this) === !!v) { api.spared++; return; } H.set.call(this, v); } });
  if (typeof MutationObserver !== 'function' || typeof WeakSet !== 'function') { api.on = false; return api; }

  /* 1. the rules. A question is taken over when it is about one thing with a name (#screen:not(.hidden)) and about something that changes often */
  const OFTEN = /\.hidden\b|\[hidden\]|\[style/, flags = [], swapped = [], done = new WeakSet(); let seen = -1, full = 0;
  const asks = s => { const out = []; let i = 0;
    while ((i = s.indexOf(':has(', i)) >= 0) { let d = 1, j = i + 5, q = ''; for (; j < s.length && d; j++) { const c = s[j]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; }
      const arg = s.slice(i + 5, j - 1).trim(), bare = arg.replace(/\[[^\]]*\]|\([^()]*\)/g, ''), host = /(?:^|[\s>+~,(])(body|:root|html|#[\w-]+)[^\s>+~,()]*$/.exec(s.slice(0, i));
      if (host && OFTEN.test(arg) && /^#[\w-]+(?:[.:][\w-]+)*$/.test(bare)) out.push({ host: host[1], arg, i, j }); i = j; }
    return out; };
  const flagOf = (host, arg) => { for (const f of flags) if (f.host === host && f.arg === arg) return f; const f = { host, arg, id: /^#([\w-]+)/.exec(arg)[1], cls: 'has16-' + flags.length, el: null }; flags.push(f); return f; };
  const weigh = arg => '#has16'.repeat((arg.match(/#[\w-]/g) || []).length) + '.has16'.repeat((arg.match(/\.[a-z_-]|\[/gi) || []).length);
  const sweep = list => { for (const r of list) { if (r.cssRules && r.cssRules.length) sweep(r.cssRules); const s = r.selectorText; if (!s || s.indexOf(':has(') < 0) continue; const q = asks(s); if (!q.length) continue;
      let t = s; for (let k = q.length - 1; k >= 0; k--) { const a = q[k], f = flagOf(a.host, a.arg); t = t.slice(0, a.i) + ':is(.' + f.cls + ',' + weigh(a.arg) + ')' + t.slice(a.j); }
      r.selectorText = t; if (r.selectorText.indexOf('has16-') < 0) continue; swapped.push([r, s, r.selectorText]); api.rules++; } };
  const read = () => { const L = document.styleSheets; seen = L.length; full = performance.now(); let n = 0; for (let i = 0; i < L.length; i++) { const sh = L[i]; if (done.has(sh)) continue; let rules = null; try { rules = sh.cssRules; } catch (_) {} if (!rules) continue; done.add(sh); sweep(rules); n++; } return n; };

  /* 2. the answers */
  const WHAT = { attributes: true, attributeFilter: ['class', 'hidden', 'style'] };
  const look = () => { for (let i = 0; i < flags.length; i++) { const f = flags[i], el = document.getElementById(f.id); if (el !== f.el) { f.el = el; if (el) eye.observe(el, WHAT); }
      const h = f.host === 'body' ? document.body : f.host[0] === '#' ? document.getElementById(f.host.slice(1)) : document.documentElement; if (!h) continue;
      const up = !!el && h !== el && h.contains(el) && el.matches(f.arg); if (h.classList.contains(f.cls) !== up) { h.classList.toggle(f.cls, up); api.flips++; } } };
  const eye = new MutationObserver(look);
  const beat = () => { requestAnimationFrame(beat); if (!api.on) return; try { if (document.styleSheets.length !== seen || performance.now() - full > 3000) read(); look(); } catch (e) { api.set(false); api.err = String(e && e.message || e); } };
  api.set = on => { api.on = !!on; for (const [r, s, t] of swapped) r.selectorText = on ? t : s; if (on) look(); };
  api.look = look; api.read = read; api.flags = flags; api.swapped = swapped;
  if (api.on) requestAnimationFrame(beat);
  return api;
})();
window.PLAINRULES16 = HH.plainRules16;
/* ===================== [PLAIN RULES 16] END ===================== */
