/* =====================================================================================================================
   055zzzzzzz4 PACE16: how smoothly each scene ran on this very device (HH.pace16).
   Jessie, 28 Dec 2026: "Can you make sure that the performance on iPhone 13 and 14 and Chromebook and like everything is like
   really good?" Work sheet 58, docs/PERFORMANCE.md. Everything there was measured on a computer that pretends to be a phone.
   What: counts the pictures of the place she is in: how many a second, how long the slow ones took, the longest stop, how sharp the
   picture could stay (055zzc). The last eight places are kept in this browser (localStorage hh_pace16) and the newest four are
   shown in Settings, so a photograph of that page says what a real phone did. Nothing is sent anywhere.
   The dark a scene opens with (055zzz7b, WARM16) is not counted; how long it lasted is told by itself.
   Frame rules: a subtraction and a count a picture; where she is, once a second; written down every twenty seconds.
   ===================================================================================================================== */
HH.pace16 = (() => {
  const KEY = 'hh_pace16', EDGE = [18, 26, 36, 52, 80, 150, 400, 1e9], api = { err: null, list: [], now: null }, V = (/esmaru-(\d+\.\d+\.\d+)/.exec(document.querySelector('script[src*="hollow-hearth"]')?.src || '') || [])[1] || '';
  try { const o = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(o)) api.list = o.filter(q => q && q.name && q.n > 0).slice(-7); } catch (_) {}
  let last = 0, asked = 0, kept = 0, dark = false, on = false;
  function where() {
    const S16 = HH.story16, act = HH.islandNight && HH.islandNight.active; if (act) { const m = S16 && S16.missions && S16.missions.find(q => q.leg === (S16.leg || null) || q.also && q.also.includes(S16.leg)); return (m && m.name) || 'Lisuna'; }
    return running && !paused ? 'The island' : '';
  }
  function look(t) {
    asked = t; dark = !!document.getElementById('arriving16'); let w = ''; try { w = where(); } catch (e) { api.err = String(e && e.message || e); } const c = api.now; on = !!w;   /* menus don't count */
    if (w && (!c || c.name !== w)) { save(); api.now = { name: w, v: V, n: 0, t: 0, most: 0, b: EDGE.map(() => 0), s: 0, d: 0 }; api.list = api.list.filter(q => q.name !== w).slice(-7); api.list.push(api.now); }
    const q = api.now; if (q && w && q.n) { q.s += (window.SMOOTH16 ? SMOOTH16.Z.s : 1); q.d++; q.open = HH.warm16 && HH.warm16.last && act16() ? HH.warm16.last.ms : q.open; } if (t - kept > 20000) save();
  }
  const act16 = () => !!(HH.islandNight && HH.islandNight.active);
  function save() { kept = performance.now(); if (!api.now || api.now.n < 60) return; try { localStorage.setItem(KEY, JSON.stringify(api.list.filter(q => q.n >= 60).slice(-8))); } catch (_) {} }
  // A phone can poll buttons at 60 Hz while painting at 30. Count a frame
  // only once, even when a second render is requested for a portrait.
  let painted = false;
  HH.on('render:after', () => { painted = true; }, { id: 'pace16-painted', owner: 'codex', order: 900011 });
  const frame0 = frame; frame = function (ts) {
    painted = false;
    const result = frame0.apply(this, arguments);
    if (!painted) return result;
    const c = api.now, ms = ts - last; if (c && on && last && ms > 0 && ms < 9000 && !dark) { c.n++; c.t += ms; if (ms > c.most) c.most = Math.round(ms); let k = 0; while (ms > EDGE[k]) k++; c.b[k]++; } last = ts;
    if (ts - asked > 1000) look(ts); return result;
  };
  document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) save(); }); addEventListener('pagehide', save);
  /* one place in words: pictures a second, how long the slowest one in a hundred took, the longest stop, how sharp */
  const sec = ms => (ms / 1000).toFixed(ms < 95 ? 2 : 1);
  api.line = q => { let n = 0, k = q.b.length - 1; const slow = q.n * .01; while (k > 0 && (n += q.b[k]) < slow) k--; const m = q.t / 60000;
    return `${q.name}: ${Math.round(q.n / q.t * 1000)} pictures a second, 1 in 100 over ${sec(k ? EDGE[k - 1] : 17)} s, longest ${sec(q.most)} s, sharpness ${Math.round(q.s / Math.max(1, q.d) * 100)} %` + (q.open ? `, opened in ${sec(q.open)} s` : '') + ` (${m < 1 ? Math.max(1, Math.round(q.t / 1000)) + ' s' : Math.round(m) + ' min'}${q.v ? ', ' + q.v : ''})`; };
  api.text = () => { const L = api.list.filter(q => q.n >= 60).slice(-4).reverse(); return L.length ? L.map(api.line) : ['Play a scene, then look here.']; };
  HH.on('settingsScreen:after', function () { try {
    const p = scr.querySelector('.panel'); if (!p || p.querySelector('#pace16')) return; const rows = [...p.querySelectorAll('.row')], at = rows[rows.length - 1]; if (!at) return;
    at.insertAdjacentHTML('afterend', '<div class="row" id="pace16"><label>How smoothly it ran here<small></small></label></div>'); const s = p.querySelector('#pace16 small'); for (const l of api.text()) { const d = document.createElement('span'); d.style.display = 'block'; d.textContent = l; s.appendChild(d); }
  } catch (e) { api.err = String(e && e.message || e); } }, { id: 'claudeB-pace16-setting', owner: 'claudeB', order: 2010, stage: 'settingsScreen#menu94' });
  return api;
})();
