/* ===================== 1.12.30 ISLAND TEST READOUT =====================
   With ?island=WxH in the address (see ISLAND_TEST in 000), a small panel says the world size, that nothing is saved,
   and the frame time over the last 10 seconds of play: median, 95th percentile and frames over 50 ms, as the island brief asks.
   A screenshot of it after a minute of walking is the measurement. */
if (ISLAND_TEST) {
  const IT = { buf: new Float32Array(1200), n: 0, last: 0, el: null, t: 0 };
  const draw = now => {
    if (!IT.el) {
      IT.el = document.createElement('div'); IT.el.id = 'islandTest';
      IT.el.style.cssText = 'position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;pointer-events:none;font:600 12px/1.35 system-ui,sans-serif;color:#f3e6c8;background:#1d1a16cc;border:1px solid #c9a66b66;border-radius:8px;padding:4px 10px;text-align:center;white-space:nowrap';
      document.body.appendChild(IT.el);
    }
    const k = Math.min(IT.n, IT.buf.length), a = [];
    let span = 0;
    for (let j = 1; j <= k; j++) { const ms = IT.buf[(IT.n - j) % IT.buf.length]; span += ms; if (span > 10000) break; a.push(ms); }
    let line = 'Island test: ' + ISLAND_TEST.ws + ' wide, ' + ISLAND_TEST.wy + ' high · nothing is saved';
    if (a.length >= 10) {
      a.sort((x, y) => x - y);
      const med = a[a.length >> 1], p95 = a[Math.min(a.length - 1, Math.floor(a.length * .95))], slow = a.filter(x => x > 50).length;
      line += '<br>median ' + med.toFixed(1) + ' ms (' + Math.round(1000 / med) + ' fps) · 95% ' + p95.toFixed(1) + ' ms · ' + slow + ' over 50 ms';
    } else line += '<br>' + (typeof running !== 'undefined' && running ? 'measuring…' : 'start a New game');
    IT.el.innerHTML = line;
  };
  const tick = now => {
    requestAnimationFrame(tick);
    const live = typeof running !== 'undefined' && running && !document.hidden && !(typeof inMenu !== 'undefined' && inMenu);
    if (IT.last && live) { IT.buf[IT.n % IT.buf.length] = Math.min(1000, now - IT.last); IT.n++; }
    IT.last = live ? now : 0;
    if (now - IT.t > 1000) { IT.t = now; draw(now); }
  };
  requestAnimationFrame(tick);
}
