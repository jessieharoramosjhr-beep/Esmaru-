/* ===================== 1.12.30 ISLAND TEST READOUT =====================
   With ?island=WxH in the address (see ISLAND_TEST in 000), a small panel under the compass says the world size, that nothing
   is saved, and the frame time: live over the last 10 seconds, and a fixed Result taken over seconds 30–60 of play (1.12.31),
   so two runs are measured the same way whenever the screenshot is taken. Median, 95th percentile and frames over 50 ms,
   as the island brief asks. */
if (ISLAND_TEST) {
  const IT = { buf: new Float32Array(1200), n: 0, last: 0, el: null, t: 0, play: 0, res: [], done: null };
  const stats = a => {
    a = a.slice().sort((x, y) => x - y);
    const med = a[a.length >> 1], p95 = a[Math.min(a.length - 1, Math.floor(a.length * .95))], slow = a.filter(x => x > 50).length;
    return 'median ' + med.toFixed(1) + ' ms (' + Math.round(1000 / med) + ' fps) · 95% ' + p95.toFixed(1) + ' ms · ' + slow + ' over 50 ms';
  };
  const draw = () => {
    if (!IT.el) {
      IT.el = document.createElement('div'); IT.el.id = 'islandTest';
      IT.el.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 64px);transform:translateX(-50%);z-index:99999;pointer-events:none;font:600 11px/1.35 system-ui,sans-serif;color:#f3e6c8;background:#1d1a16bb;border:1px solid #c9a66b66;border-radius:8px;padding:3px 10px;text-align:center;white-space:nowrap';
      document.body.appendChild(IT.el);
    }
    const k = Math.min(IT.n, IT.buf.length), a = [];
    let span = 0;
    for (let j = 1; j <= k; j++) { const ms = IT.buf[(IT.n - j) % IT.buf.length]; span += ms; if (span > 10000) break; a.push(ms); }
    let html = 'Island test: ' + ISLAND_TEST.ws + ' wide, ' + ISLAND_TEST.wy + ' high · nothing is saved';
    html += '<br>' + (a.length >= 10 ? 'now: ' + stats(a) : (typeof running !== 'undefined' && running ? 'measuring…' : 'start a New game'));
    if (IT.done) html += '<br><b>Result</b> (play 30–60 s): ' + IT.done;
    else if (IT.play > 0) html += '<br>Result after 60 s of play · ' + Math.max(0, Math.ceil(60 - IT.play)) + ' s to go';
    IT.el.innerHTML = html;
  };
  const tick = now => {
    requestAnimationFrame(tick);
    const live = typeof running !== 'undefined' && running && !document.hidden && !(typeof inMenu !== 'undefined' && inMenu);
    if (IT.last && live) {
      const ms = Math.min(1000, now - IT.last);
      IT.buf[IT.n % IT.buf.length] = ms; IT.n++;
      IT.play += ms / 1000;
      if (!IT.done && IT.play >= 30) { IT.res.push(ms); if (IT.play >= 60 && IT.res.length >= 10) IT.done = stats(IT.res); }
    }
    IT.last = live ? now : 0;
    if (now - IT.t > 1000) { IT.t = now; draw(); }
  };
  requestAnimationFrame(tick);
}
