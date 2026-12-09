/* ===================== [BUG CATCHER v1.12.9] BEGIN ===================== */
/* Jessie, 9 Dec 2026: "something that will capture bugs as they happen ... records it and sends it to the developers".

   What it keeps, always, on this device only:
   - every error and unhandled promise failure, with its stack (the old Problem log kept 20 messages, no stacks);
   - a trail of what happened before it: story scenes, game events (combat, the Dark Path, quests), the Build Book and
     menus opening, controller connects and disconnects, saves that failed, freezes longer than 1 s (grouped), the 3D graphics
     being lost, and the last toasts shown;
   - a heartbeat while you play. If the page dies while you are looking at it (Safari reloads a page that ran out of
     memory, which looks like being thrown back to the title), the next start knows, and offers to send the trail of
     the session that died.

   What a report holds: the build, the device (model hints, screen, Home Screen app or tab, memory and graphics hints),
   the controller check (what the device says it sees), the game's state (mode, day, hour, scene, menu), your own words,
   the errors and the trail. No names and no save data. Reports go where you send them: a GitHub issue on the game's
   repository (opened ready to submit, so you see everything first), the share sheet, or the clipboard. */
(function () {
  'use strict';
  const REPO = 'jessieharoramosjhr-beep/Esmaru-';
  const KB = 'hh_bugs1126', KA = 'hh_alive1126', KC = 'hh_bugcrash1126', MAXLOG = 70, MAXTOAST = 16;
  const now = () => Date.now();
  const cut = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const build = () => { try { return (window.Esmaru1 && window.Esmaru1.build) || RELEASE83.source || '?'; } catch (_) { return '?'; } };

  /* ---------- the session that came before ---------- */
  const B = { log: [], toasts: [], errors: 0, start: now(), dirty: false, crash: rd(KC), lastFrame: 0, worstFreeze: 0 };
  {
    const prevLog = (rd(KB) || {}).log || [], alive = rd(KA);
    if (alive && !alive.clean && !alive.hidden && now() - alive.t < 12 * 3600e3) {
      B.crash = { at: alive.t, state: alive, trail: prevLog.slice(-45), seen: false };
      wr(KC, B.crash);
    }
    B.prevLog = prevLog.slice(-45);
  }

  /* ---------- the trail ---------- */
  function log(kind, data) {
    try {
      const e = { t: now(), k: String(kind), d: typeof data === 'string' ? cut(data, 400) : data == null ? '' : cut(JSON.stringify(data), 600) };
      const last = B.log[B.log.length - 1];
      if (last && last.k === e.k && last.d === e.d) { last.n = (last.n || 1) + 1; last.t = e.t; } else B.log.push(e);
      if (B.log.length > MAXLOG) B.log.splice(0, B.log.length - MAXLOG);
      if (/error|lost|crash|fail/.test(e.k)) B.errors++;
      B.dirty = true; if (/error|lost|fail/.test(e.k)) flush();
    } catch (_) {}
  }
  function flush() { if (!B.dirty) return; B.dirty = false; wr(KB, { build: build(), start: B.start, log: B.log, toasts: B.toasts }); }
  setInterval(flush, 3000);

  /* errors, with stacks */
  addEventListener('error', e => { try { const st = e.error && e.error.stack ? String(e.error.stack) : ''; log('error', { m: cut(e.message, 240), at: (String(e.filename || '').split('/').pop().split('?')[0]) + ':' + e.lineno + ':' + e.colno, stack: cut(st.split('\n').slice(0, 6).join(' | '), 420) }); } catch (_) {} }, true);
  addEventListener('unhandledrejection', e => { try { const r = e.reason; log('error-promise', { m: cut(r && r.message || r, 240), stack: cut(r && r.stack ? String(r.stack).split('\n').slice(0, 5).join(' | ') : '', 380) }); } catch (_) {} });
  try { const ce = console.error.bind(console); console.error = function () { try { log('console-error', [...arguments].map(a => a && a.message ? a.message : typeof a === 'object' ? cut(JSON.stringify(a), 120) : String(a)).join(' ')); } catch (_) {} return ce.apply(console, arguments); }; } catch (_) {}
  try { const cw = console.warn.bind(console); console.warn = function () { try { log('console-warn', [...arguments].map(a => a && a.message ? a.message : String(a)).join(' ')); } catch (_) {} return cw.apply(console, arguments); }; } catch (_) {}
  try { if (typeof logErr === 'function') { const le = logErr; logErr = function (m, w) { try { log('problem', { m: cut(m, 240), w: cut(w, 120) }); } catch (_) {} return le.apply(this, arguments); }; } } catch (_) {}
  addEventListener('esmaru-store-error', e => log('save-failed', e.detail || {}));

  /* what the player was doing */
  try { const t0 = toast; toast = function (id, msg) { try { if (msg) { B.toasts.push({ t: now(), m: cut(String(msg).replace(/<[^>]+>/g, ''), 140) }); if (B.toasts.length > MAXTOAST) B.toasts.shift(); B.dirty = true; } } catch (_) {} return t0.apply(this, arguments); }; } catch (_) {}
  try { const ps = playStoryScene69; playStoryScene69 = function (q) { const r = ps.apply(this, arguments); try { log('scene', (q && q.id || '?') + (r === false ? ' (did not open)' : '')); } catch (_) {} return r; }; } catch (_) {}
  try { const sg = startGame; startGame = function (m, c) { try { log('start', { mode: m == null ? 'continue' : m, cont: !!c, ...((() => { try { return typeof DEMO94 !== 'undefined' && (DEMO94.on || DEMO94.boot || DEMO94.starting) && !DEMO94.realStart ? { titleDemo: true } : {}; } catch (_) { return {}; } })()) }); } catch (_) {} return sg.apply(this, arguments); }; } catch (_) {}
  try { const bo = bbOpen113; bbOpen113 = function () { try { log('menu', 'Build Book'); } catch (_) {} return bo.apply(this, arguments); }; } catch (_) {}
  try { if (HH.handheld1202) { const hb = HH.handheld1202, oh = hb.openHub; hb.openHub = function () { try { log('menu', 'pause hub'); } catch (_) {} return oh.apply(this, arguments); }; } } catch (_) {}
  try { const run0 = HH.run; if (typeof run0 === 'function') HH.run = function (name) { try { if (/^(story|combat|darkPath|law|route|ending|door|weapon|quest|city|npc|home|prop|tutorial)/.test(name)) log('event', name); } catch (_) {} return run0.apply(this, arguments); }; } catch (_) {}
  addEventListener('gamepadconnected', e => log('controller', 'connected: ' + cut(e.gamepad && e.gamepad.id, 60) + ' · ' + (e.gamepad && e.gamepad.mapping || 'raw')));
  addEventListener('gamepaddisconnected', e => log('controller', 'disconnected: ' + cut(e.gamepad && e.gamepad.id, 60)));
  document.addEventListener('visibilitychange', () => { log('page', document.hidden ? 'hidden' : 'visible'); beat(); flush(); });
  addEventListener('pagehide', () => { beat(true); flush(); });

  /* freezes: a frame gap longer than 0.7 s while playing and visible */
  /* grouped: one line per 15 s at most, so a slow phone does not fill the trail with them */
  const FZ = { n: 0, worst: 0, since: 0 };
  (function frame(ts) { try { if (B.lastFrame && !document.hidden && typeof running !== 'undefined' && running) { const gap = ts - B.lastFrame; if (gap > 1000) { FZ.n++; FZ.worst = Math.max(FZ.worst, gap); B.worstFreeze = Math.max(B.worstFreeze, gap); if (!FZ.since) FZ.since = now(); } } B.lastFrame = ts; } catch (_) {} requestAnimationFrame(frame); })(0);
  setInterval(() => { if (!FZ.n) return; log('freeze', FZ.n + ' over 1 s, worst ' + Math.round(FZ.worst) + ' ms'); FZ.n = 0; FZ.worst = 0; FZ.since = 0; }, 15000);

  /* ---------- the heartbeat ---------- */
  function state() {
    const s = {};
    try { s.running = !!running; s.mode = typeof mode !== 'undefined' ? mode : ''; s.day = dayCount; s.hour = Math.round(gameHour() * 10) / 10; s.slot = curSlot; } catch (_) {}
    try { s.route = typeof st114Route === 'function' ? st114Route() : ''; } catch (_) {}
    try { s.scene = CINE69.scene ? CINE69.scene.id : ''; s.cine = CINE84.on ? CINE84.name || 'on' : ''; s.menu = !!inMenu; s.paused = !!paused; s.inside = !!(IN && IN.on); } catch (_) {}
    try { s.quality = S.quality; s.pad = !!(PAD && PAD.on); } catch (_) {}
    try { s.glLost = !!(gl && gl.isContextLost && gl.isContextLost()); } catch (_) {}
    try { s.people = villagers().length; } catch (_) {}
    try { if (typeof demo94IsSandbox === 'function' && demo94IsSandbox()) s.titleDemo = true; } catch (_) {}
    return s;
  }
  /* The title screen runs a demo world, and while it does the game blocks localStorage writes (DEMO94). So the beat
     skips the demo, and a clean beat is written just before the demo starts (see demo94Start below). */
  const demo = () => { try { return typeof demo94IsSandbox === 'function' && demo94IsSandbox(); } catch (_) { return false; } };
  let wakes = 0;
  function beat(clean) { try { const rs = HH.controllerResume127 && HH.controllerResume127.status; if (rs && rs.recoveries !== wakes) { wakes = rs.recoveries; log('controller', 'woken by the Home Screen fix (' + rs.reason + ')'); } } catch (_) {}
    try { if (demo()) return; const s = state(); wr(KA, { t: now(), build: build(), clean: !!clean || !!B.recovering || !s.running, hidden: document.hidden, ...s });
    if (B.crash && !B.crashSaved) { wr(KC, B.crash); B.crashSaved = !!localStorage.getItem(KC); } } catch (_) {} }
  try { const ds = demo94Start; demo94Start = function () { try { beat(true); flush(); } catch (_) {} return ds.apply(this, arguments); }; } catch (_) {}
  /* a reload the game chose (graphics lost and reopened) is not a crash; it is in the trail instead */
  function markRecovered(why) { B.recovering = why || 'recovered'; log('reload', B.recovering); beat(true); flush(); }
  setInterval(() => beat(false), 4000); beat(false);

  /* ---------- the report ---------- */
  function device() {
    const n = navigator, d = {};
    try { d.ua = n.userAgent; d.screen = screen.width + '×' + screen.height + ' @' + (devicePixelRatio || 1) + 'x · window ' + innerWidth + '×' + innerHeight; } catch (_) {}
    try { d.homeScreen = !!(n.standalone || matchMedia('(display-mode: standalone)').matches); } catch (_) {}
    try { d.touch = n.maxTouchPoints || 0; d.cores = n.hardwareConcurrency || '?'; d.memoryGB = n.deviceMemory || '?'; d.lang = n.language; } catch (_) {}
    try { const ext = gl.getExtension('WEBGL_debug_renderer_info'); d.gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); d.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); d.canvas = cv.width + '×' + cv.height; } catch (_) {}
    try { if (performance.memory) d.jsHeapMB = Math.round(performance.memory.usedJSHeapSize / 1e6); } catch (_) {}
    return d;
  }
  // Codex's Home Screen controller recovery (055p) reports how often it woke the controller and why.
  function resumeNote() {
    try { const r = HH.controllerResume127; if (!r) return ''; const s = r.status || {};
      return ' · Home Screen app ' + (r.standalone() ? 'yes' : 'no') + ' · recoveries ' + (s.recoveries || 0) + (s.reason ? ' (last: ' + s.reason + ')' : '') + ' · focus ' + (document.hasFocus() ? 'yes' : 'no') + ' · suspended ' + (PAD61.suspended ? 'yes' : 'no') + ' · pad on ' + (PAD.on ? 'yes' : 'no');
    } catch (_) { return ''; }
  }
  function controllerCheck() {
    try { if (typeof padDiag83 === 'function') return padDiag83() + resumeNote(); } catch (_) {}
    try { const L = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean); return (L.length ? L.map(g => g.id + ' · ' + g.mapping).join(' | ') : 'none reported') + resumeNote(); } catch (e) { return 'error ' + (e && e.name); }
  }
  const tm = t => { try { return new Date(t).toISOString().slice(11, 19); } catch (_) { return '?'; } };
  const line = e => tm(e.t) + ' ' + e.k + (e.n > 1 ? ' ×' + e.n : '') + (e.d ? ': ' + e.d : '');
  function report(words, opts) {
    opts = opts || {};
    const c = opts.crash ? B.crash : null, d = device(), s = state();
    const old = (() => { try { return (typeof ERRLOG !== 'undefined' ? ERRLOG : []).slice(-8).map(e => (e.t || '').slice(11, 19) + ' ' + cut(e.m, 160) + ' @ ' + cut(e.w, 80)); } catch (_) { return []; } })();
    const errs = B.log.filter(e => /error|problem|fail|lost/.test(e.k)).slice(-12).reverse().map(line);
    const trail = B.log.slice(-(opts.short ? 22 : 45)).map(line);
    const out = [];
    out.push('Build: ' + build());
    out.push('Sent: ' + new Date().toISOString() + ' · session ' + Math.round((now() - B.start) / 60000) + ' min');
    if (words) out.push('', 'What happened (player): ' + words);
    if (c) {
      out.push('', 'THE GAME CLOSED UNEXPECTEDLY at ' + new Date(c.at).toISOString() + ' (the page died while visible: usually out of memory on a phone).');
      out.push('State then: ' + JSON.stringify(c.state));
      out.push('Trail before it closed:'); for (const e of (c.trail || []).slice(opts.short ? -22 : -45)) out.push('  ' + line(e));
    }
    out.push('', 'Device: ' + JSON.stringify(d));
    out.push('Controller check: ' + controllerCheck());
    out.push('Game now: ' + JSON.stringify(s));
    if (B.worstFreeze) out.push('Worst freeze this session: ' + Math.round(B.worstFreeze) + ' ms');
    out.push('', 'Errors this session (newest first):'); if (errs.length) for (const x of errs) out.push('  ' + x); else out.push('  none');
    if (old.length) { out.push('Problem log (older):'); for (const x of old) out.push('  ' + x); }
    out.push('', 'Trail this session:'); for (const x of trail) out.push('  ' + x);
    out.push('', 'Last messages on screen:'); for (const x of B.toasts.slice(-(opts.short ? 6 : 12))) out.push('  ' + tm(x.t) + ' ' + x.m);
    if (!c && B.prevLog && B.prevLog.length && opts.prev !== false && !opts.short) { out.push('', 'Previous session, last events:'); for (const e of B.prevLog.slice(-15)) out.push('  ' + line(e)); }
    return out.join('\n');
  }
  function issueURL(words, crash) {
    const title = 'Bug report: ' + cut(words || (crash ? 'the game closed unexpectedly' : (B.log.filter(e => /error/.test(e.k)).pop() || {}).d || 'something went wrong'), 70) + ' (' + build().replace('esmaru-', '') + ')';
    let body = '', short = false;
    for (let tries = 0; tries < 3; tries++) {
      body = 'Sent from the game\'s Report a bug button.\n\n```\n' + report(words, { crash, short, prev: !short }) + '\n```\n';
      const u = 'https://github.com/' + REPO + '/issues/new?labels=bug&title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
      if (u.length < 7600) return u;
      short = true; if (tries === 2) return u.slice(0, 7600);
    }
    return '';
  }
  function shot() {
    try { if (gl.isContextLost && gl.isContextLost()) return null; if (typeof render === 'function') render(); const w = 360, hh = Math.max(1, Math.round(360 * cv.height / Math.max(1, cv.width)));
      const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'); g.drawImage(cv, 0, 0, w, hh);
      const px = g.getImageData(w >> 1, hh >> 1, 1, 1).data; if (px[0] + px[1] + px[2] === 0) return null; return c.toDataURL('image/jpeg', .7); } catch (_) { return null; }
  }

  /* ---------- the screen ---------- */
  function panel(opts) {
    opts = opts || {}; const crash = !!opts.crash && !!B.crash;
    const img = opts.img === undefined ? shot() : opts.img;
    let wasMenu = false; try { wasMenu = inMenu; inMenu = true; paused = true; } catch (_) {}
    const text = report('', { crash });
    showScreen('<div class="panel wide" id="bug1126"><div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem"><h2 style="margin:0">Report a bug</h2><button class="btn sm" data-bug="back">Back</button></div>' +
      (crash ? '<p><b>Last time, the game closed while you were playing.</b> The steps just before it are in this report.</p>' : '') +
      '<p class="small">The report holds your device, what the controller check sees, the game\'s state, and the last errors and steps. No names and no saves. “Send to GitHub” opens the report on the game\'s GitHub page, ready to submit, so you can read it first.</p>' +
      '<textarea id="bug1126w" rows="3" style="width:100%;box-sizing:border-box;font:inherit;padding:.5rem;border-radius:8px" placeholder="What happened? (optional) e.g. I killed someone and the screen turned blue"></textarea>' +
      (img ? '<img src="' + img + '" alt="" style="width:180px;height:auto;border-radius:6px;margin:.4rem 0;display:block">' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:.4rem;margin:.5rem 0">' +
      '<button class="btn pri" data-bug="gh">Send to GitHub</button><button class="btn" data-bug="share">Share…</button><button class="btn" data-bug="copy">Copy</button>' + (crash ? '<button class="btn" data-bug="forget">Forget the crash</button>' : '') + '</div>' +
      '<details><summary class="small">See the whole report</summary><pre id="bug1126r" style="white-space:pre-wrap;word-break:break-word;font:11px/1.35 ui-monospace,monospace;max-height:40vh;overflow:auto;background:rgba(0,0,0,.25);padding:.5rem;border-radius:6px">' + h(text) + '</pre></details></div>', true);
    const words = () => { const t = document.getElementById('bug1126w'); return t ? cut(t.value.trim(), 600) : ''; };
    const done = msg => { try { toast('bug1126', msg, 4500); } catch (_) {} };
    scr.onclick = e => {
      const b = e.target.closest('button'); if (!b || !b.dataset.bug) return; const k = b.dataset.bug;
      if (k === 'back') { try { closePanel(); } catch (_) {} try { inMenu = wasMenu; } catch (_) {} if (opts.back) opts.back(); return; }
      if (k === 'forget') { B.crash = null; try { localStorage.removeItem(KC); } catch (_) {} b.remove(); return; }
      const w = words(); log('report', k + (w ? ': ' + cut(w, 80) : ''));
      const full = report(w, { crash });
      if (k === 'gh') { const u = issueURL(w, crash); try { window.open(u, '_blank', 'noopener'); } catch (_) { location.href = u; } if (crash) { B.crash.sent = now(); wr(KC, B.crash); } done('The report opened on GitHub. Tap “Submit new issue” there to send it.'); return; }
      if (k === 'copy') { try { navigator.clipboard.writeText(full).then(() => done('Report copied. Paste it to the developers.'), () => done('Could not copy here. Use Share instead.')); } catch (_) { done('Could not copy here. Use Share instead.'); } return; }
      if (k === 'share') {
        const files = []; try { files.push(new File([full], 'esmaru-bug-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.txt', { type: 'text/plain' })); } catch (_) {}
        try { if (img) { const bin = atob(img.split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); files.push(new File([a], 'esmaru-screen.jpg', { type: 'image/jpeg' })); } } catch (_) {}
        const data = files.length && navigator.canShare && navigator.canShare({ files }) ? { title: 'Esmaru bug report', files } : { title: 'Esmaru bug report', text: full };
        try { if (navigator.share) navigator.share(data).catch(() => {}); else done('This browser cannot share. Use Copy instead.'); } catch (_) { done('This browser cannot share. Use Copy instead.'); }
      }
    };
  }

  /* ---------- where the button is ---------- */
  const label = () => 'Report a bug' + (B.crash && !B.crash.sent ? ' (a crash was caught)' : B.errors ? ' (' + B.errors + ' caught)' : '');
  try { if (HH.handheld1202) { const hb = HH.handheld1202, oh = hb.openHub; hb.openHub = function () { const r = oh.apply(this, arguments); try { const box = document.querySelector('#hh1202-hub .hh1202-buttons'); if (box && !document.getElementById('bug1126-hub')) { const img = shot(); const b = document.createElement('button'); b.id = 'bug1126-hub'; b.className = 'btn'; b.textContent = label(); b.onclick = () => hb.runWorld(() => panel({ crash: !!B.crash, img, back: () => { try { closePanel(); hb.openHub(); } catch (_) {} } })); box.appendChild(b); } } catch (_) {} return r; }; } } catch (_) {}
  HH.on('openPause:after', function () { try { if (document.getElementById('bug1126p')) return; const p = scr.querySelector('.panel'); if (!p) return; const b = document.createElement('button'); b.id = 'bug1126p'; b.className = 'btn'; b.textContent = label(); b.onclick = () => panel({ crash: !!B.crash, back: () => { try { openPause(); } catch (_) { closePanel(); } } }); p.appendChild(b); } catch (_) {} }, { id: 'bug1126/pause', owner: 'claudeA', order: 1126 });
  /* the title screen: a crash card when the last session died, and the button always. The title is rebuilt into its own
     layout (#m94, 023) which hides anything else in the panel, so both go inside that layout. */
  function titleAdd() { try {
      if (typeof running !== 'undefined' && running && !demo()) return;
      const col = document.querySelector('#m94 .col'), links = document.querySelector('#m94 .links'), p = scr && scr.querySelector('.panel'); const host = links || p; if (!host) return;
      const back = () => { try { titleScreen(); } catch (_) {} };
      if (B.crash && !B.crash.sent && !B.crash.dismissed && !document.getElementById('bug1126c')) {
        const card = document.createElement('div'); card.id = 'bug1126c'; card.className = 'note';
        card.style.cssText = 'margin:.2rem 0 .5rem;padding:.5rem .7rem;border-left:3px solid #c0533a;background:rgba(20,12,8,.55);border-radius:6px;color:#f0e4c8;font:500 14px/1.35 system-ui,sans-serif';
        card.innerHTML = '<b>Esmaru closed unexpectedly last time</b><br><span style="opacity:.85">Day ' + h(B.crash.state && B.crash.state.day) + (B.crash.state && B.crash.state.scene ? ', during ' + h(B.crash.state.scene) : '') + '. A report helps us fix it.</span><br>';
        const s1 = document.createElement('button'); s1.className = 'btn sm pri'; s1.textContent = 'Send a report'; s1.onclick = () => panel({ crash: true, img: null, back });
        const s2 = document.createElement('button'); s2.className = 'btn sm'; s2.textContent = 'Not now'; s2.onclick = () => { B.crash.dismissed = now(); wr(KC, B.crash); card.remove(); };
        card.appendChild(s1); card.appendChild(s2);
        if (col) col.insertBefore(card, col.firstChild); else if (p) p.insertBefore(card, p.children[1] || null);
      }
      if (!document.getElementById('bug1126t')) { const b = document.createElement('button'); b.id = 'bug1126t'; b.className = 'btn' + (links ? '' : ' sm'); b.textContent = label(); b.onclick = () => panel({ crash: !!B.crash, img: null, back }); host.appendChild(b); }
    } catch (_) {} }
  { const old = titleScreen; titleScreen = function () { const r = old.apply(this, arguments); titleAdd(); return r; }; }
  for (const ms of [300, 1500, 4000, 9000]) setTimeout(titleAdd, ms);
  /* in a world, a crash from last time gets one gentle reminder */
  setTimeout(function remind() { try { if (!B.crash || B.crash.sent || B.crash.told) return; if (!running) return setTimeout(remind, 4000); B.crash.told = now(); wr(KC, B.crash); toast('bug1126', 'Last time the game closed unexpectedly. Pause, then Report a bug, to send us what happened.', 7000); } catch (_) {} }, 6000);

  window.EsmaruBugs = { log, flush, markRecovered, report, issueURL, panel, state, device, controllerCheck, crash: () => B.crash, trail: () => B.log.slice() };
  HH.bugs1126 = window.EsmaruBugs;
  log('page', 'opened · ' + build());
})();
/* ===================== [BUG CATCHER v1.12.9] END ===================== */
