/* ===================== [CREATIVE WARDROBE v120.1] END ===================== */
/* 120.1: Creative played as Jessie asked: a settlement, Keilan and French people, time ([CREATIVE PLAY v120.1]). */
try { Object.assign(RELEASE83, { version: 120, point: 1, label: '120.1 · The Creator, played', source: 'v120.1-creative-play' }); } catch (_) {}
/* ===================== [HANDHELD ACCESS v120.2] BEGIN ===================== */
/* owner codex. Standard ABXY access, phone rendering budget and clear Creative flight. */
(function () {
  if (HH.handheld1202) return;
  Object.assign(RELEASE83, { version: 120, point: 2, label: '120.2 · Handheld and Clear Skies', source: 'v120.2-codex-handheld' });
  const C = { prev: [], id: '', nav: 0, dir: '', view: null, mask: false, quarantine: false, hub: null, text: null, captureT: 0, flight: null };
  const portable = () => S.handheld1202 !== false;
  const cancelling = () => !!(gp.on || BB113.walk || CARRY63.task || ROPE118.task || CB.grap || CB.choke || ACT.cur || body106Recovering(P));
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  function phone() { return S.phone1202 === true; }
  function clearFlight() { return S.clearFlight1202 !== false && running && isCreative() && (P.flying || !!CMX.spirit) && !bmOn && !IN.on && !CAS.on && !CINE84.on && !CINE69.scene; }
  function preset() {
    S.phone1202 = true; S.quality = Math.min(S.quality ?? 1, 1); S.dist = Math.min(S.dist ?? 1, 1);
    S.autoPerf = true; S.reflect116 = false; S.edges116 = false; perfApply(); saveSettings();
  }
  window.HHPhone1202 = {
    scale(q, dpr) { return q === 0 ? .65 : Math.min(dpr, phone() ? (q === 1 ? 1.15 : 1.35) : (q === 1 ? 1.5 : 2)); },
    clearFlight, preset,
    state: () => ({ phone: phone(), pixels: cv.width * cv.height, scale: rScale, flight: C.flight })
  };
  if (S.phone1202 == null) { S.phone1202 = ios; if (ios) preset(); }
  if (S.handheld1202 == null) S.handheld1202 = true;
  if (S.clearFlight1202 == null) S.clearFlight1202 = true;

  const oldLabels = controllerLabel71;
  controllerLabel71 = function (g) { return portable() ? 'abxy' : oldLabels(g); };
  const oldFocusables = focusables;
  focusables = function (root) {
    if (!portable()) return oldFocusables(root);
    return [...root.querySelectorAll('button,a[href],input:not([type=hidden]):not([type=file]),select,textarea,summary,[role=button],[tabindex]:not([tabindex="-1"]),.sw,.cchip,.tog,[data-tab]')]
      .filter(e => !e.disabled && e.getAttribute('aria-disabled') !== 'true' && !e.closest('[hidden]') && vis(e));
  };
  const oldRoot = padRoot;
  padRoot = function () { return C.text?.el || C.hub?.el || (portable() && MAP8.open && document.getElementById('map8')) || oldRoot.apply(this, arguments); };
  const oldGet = padGet;
  const neutralPad = g => ({ ...g, id: g.id, index: g.index, connected: g.connected, mapping: g.mapping, timestamp: g.timestamp,
    axes: Array.from(g.axes, () => 0), buttons: Array.from(g.buttons, () => ({ pressed: false, value: 0, touched: false })) });
  const oldPadList = navigator.getGamepads?.bind(navigator);
  if (oldPadList) Object.defineProperty(navigator, 'getGamepads', { configurable: true, writable: true, value: function () {
    const pads = oldPadList();
    return C.hub || C.text ? Array.from(pads, g => g ? neutralPad(g) : g) : C.mask && HH.direct1203 ? Array.from(pads, g => g ? HH.direct1203.legacyPad(g) : g) : pads;
  } });
  padGet = function () {
    const g = oldGet.apply(this, arguments);
    if (g && (C.hub || C.text) && !C.reading) return neutralPad(g);
    if (!g || !C.mask) return g;
    const buttons = g.buttons.slice();
    const flight = P.flying && isCreative();
    for (const i of [8, 9].concat(HH.direct1203?.maskedInputs || [], flight ? (cancelling() ? [4] : [1, 4]) : [])) buttons[i] = { pressed: false, value: 0, touched: false };
    return { ...g, buttons };
  };
  function settle(B) {
    releaseHeldInput(); PAD.prev = B || C.prev.slice(); CONV78.prev = PAD.prev.slice();
    C.quarantine = true; C.nav = 0; C.dir = ''; HH.direct1203?.reset();
  }
  function handoffMove(g) {
    if (running && !paused && !inMenu && !bmOn && !IN.on && !body106Recovering(P) && !P.dead && !SURV63.pending) {
      inp.mx = dz(g.axes[0] || 0); inp.mz = -dz(g.axes[1] || 0); PAD.ownMove = !!(inp.mx || inp.mz);
    } else { inp.mx = inp.mz = 0; PAD.ownMove = false; }
  }
  function focusAt(root, i) { const list = focusables(root); if (list.length) padFocus(list[(i % list.length + list.length) % list.length]); }
  function closeOverlay(kind) {
    const obj = C[kind]; if (!obj) return;
    obj.el.remove(); C[kind] = null; paused = obj.paused; inMenu = obj.inMenu;
    setHud(!paused && !inMenu); padFocus(obj.focus?.isConnected ? obj.focus : null); settle();
    if (!paused || CINE69.scene || CINE84.on) psong118Stop(true);
  }
  function overlay(kind, title, help) {
    if (C[kind]) return C[kind].el;
    const el = document.createElement('div'); el.className = 'hh1202-overlay'; el.id = 'hh1202-' + kind;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = '<div class="hh1202-card"><h2></h2><p class="hh1202-help"></p><div class="hh1202-buttons"></div></div>';
    el.querySelector('h2').textContent = title; el.querySelector('p').textContent = help;
    C[kind] = { el, paused, inMenu, focus: PAD.focus };
    paused = true; inMenu = true; releaseHeldInput(); document.body.appendChild(el); fitOverlay(el); return el;
  }
  function fitOverlay(el) {
    const d = disp118S(), s = clamp(+d.s || 1, .7, 1.1);
    el.style.transformOrigin = '50% 50%';
    el.style.transform = s === 1 && !d.x && !d.y ? '' : 'translate(' + (-(+d.x || 0) / s) + 'px,' + (-(+d.y || 0) / s) + 'px) scale(' + 1 / s + ')';
  }
  HH.on('disp118Apply:after', () => { for (const el of document.querySelectorAll('.hh1202-overlay')) fitOverlay(el); },
    { id: 'codex1202/controller-overlay-fit', owner: 'codex', stage: 'disp118Apply#codex1185', order: 1202 });
  function addButton(root, text, fn, disabled) {
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = text; b.disabled = !!disabled;
    b.onclick = fn; root.querySelector('.hh1202-buttons').appendChild(b); return b;
  }
  function worldReady() { return running && !demo94IsSandbox() && !P.dead && !SURV63.pending && !SURV63.restoring && !body106Recovering(P) && !CINE84.on && !CINE69.scene && !CMP.jumping; }
  function leavePanels() {
    if (C.hub) closeOverlay('hub');
    if (document.getElementById('cmxWheel')) cmxWheelClose();
    if (MAP8.open) map8Close();
    if (MAP113.open) bbMapClose113();
    if (BB113.open) bbClose113();
    bagOpen = false; closePanel(); settle();
  }
  function runWorld(fn) { leavePanels(); fn(); settle(); }
  function openHub() {
    if (C.text) return;
    if (C.hub) { closeOverlay('hub'); return; }
    if (CMP.jumping) return;
    if (MAP8.open) map8Close();
    if (MAP113.open) bbMapClose113();
    if (DISP118.el) disp118Close();
    const el = overlay('hub', 'Pause · Controller shortcuts', 'A selects · B returns · D-pad or left stick moves · LB/RB skip a page');
    const world = worldReady(), creative = world && isCreative();
    const item = (label, fn, disabled) => addButton(el, label, fn, disabled);
    item('Return to where I was', () => closeOverlay('hub'));
    item('Map', () => runWorld(() => map8Open()), !world);
    item('Inventory', () => runWorld(() => openBag()), !world);
    item('Build Book', () => runWorld(() => bbOpen113()), !world || IN.on);
    item(bmOn ? 'Return to walking' : 'Town View', () => runWorld(() => toggleTV()), !world || IN.on);
    item('Creative tools', () => runWorld(() => cmxWheel()), !creative);
    item(P.flying ? 'Stop flying' : 'Start flying', () => runWorld(() => { if (bmOn) exitTV(); P.flying = !P.flying; P.vy = 0; updateFlyUI(); }), !creative || !!CMX.spirit || IN.on);
    item(S.camera63 === 'third' ? 'Switch to first person' : 'Switch to third person', () => runWorld(() => setCamera63(S.camera63 === 'third' ? 'first' : 'third')), !world || IN.on);
    item('Game menu and island notebook', () => { closeOverlay('hub'); if (CINE69.scene) endStoryScene69(false); openPause(); settle(); }, !running);
    item('Save game', () => runWorld(() => saveGame(true)), !world);
    item('Controller setup', () => { closeOverlay('hub'); openController71(); settle(); });
    item('Phone performance and flight visibility', () => { closeOverlay('hub'); phonePanel(); settle(); });
    item('Button guide', () => { closeOverlay('hub'); guide(); settle(); });
    padFocus(el.querySelector('button')); settle();
    if (running && !CINE69.scene && !CINE84.on) psong118Play();
  }
  function phonePanel() {
    panel70('Phone performance and flight visibility',
      '<p>Phone performance uses balanced detail, adaptive resolution and lighter effects. Clear Creative flight removes the cloud wall while you fly or drift as the blue light.</p>',
      [['hh1202-preset', 'Use iPhone 13 performance preset', () => { preset(); phonePanel(); }],
       ['hh1202-budget', 'Phone performance: ' + (phone() ? 'On' : 'Off'), () => { S.phone1202 = !phone(); if (phone()) preset(); else { saveSettings(); resize(); } phonePanel(); }],
       ['hh1202-clear', 'Clear Creative flight: ' + (S.clearFlight1202 !== false ? 'On' : 'Off'), () => { S.clearFlight1202 = S.clearFlight1202 === false; saveSettings(); phonePanel(); }],
       ['hh1202-guide', 'Button guide', guide], ['hh1202-back', 'Back', () => { closePanel(); openHub(); }]]);
    document.getElementById('hh1202-back').dataset.a = 'back';
  }
  function guide() {
    PAD.guideSeen = true; try { localStorage.setItem('hh_padguide', '1'); } catch (_) {}
    panel70('Your ABXY controller',
      '<p><b>Menu (three lines)</b> opens Pause and controller shortcuts from play or a menu. Every important tool is there, including the map, Build Book, Creative tools, flight, camera and settings.</p>' +
      '<p><b>View / Select</b>: tap for the map; hold for Creative tools. If the small left button takes screenshots instead, use Menu.</p>' +
      '<p><b>Menus</b>: D-pad or left stick moves; A selects; B goes back; left/right adjusts a setting; LB/RB changes tabs or skips a page; right stick scrolls. A on a name opens the game’s letter buttons.</p>' +
      '<p><b>On foot</b>: left stick moves, right stick looks, Y interacts, X punches or strikes, A kicks, B crouches, RT blocks, RB with X/A makes a strong hit. LB jumps or dodges. Click the left stick to sprint. Hold D-pad Up for weapons; D-pad Left opens the bag.</p>' +
      '<p><b>Flying</b>: LB rises, B descends, left stick moves and right stick looks. Click the left stick for faster flight. Menu has Start/Stop flying.</p>' +
      '<p><b>Controller matching</b>: hold Menu to skip an unavailable input. Hold Menu and B together to cancel matching after those buttons are assigned. M, T and Home remain hardware controls.</p>',
      [['hh1202-guide-back', 'Back', () => { closePanel(); openHub(); }]]);
    document.getElementById('hh1202-guide-back').dataset.a = 'back';
  }
  const oldGuide = openPadGuide;
  openPadGuide = function () { return portable() ? guide() : oldGuide.apply(this, arguments); };
  const oldSetup = openController71;
  openController71 = function () {
    const r = oldSetup.apply(this, arguments);
    const area = document.getElementById('actions70');
    if (area && !document.getElementById('hh1202-preset-controller')) {
      const b = document.createElement('button'); b.id = 'hh1202-preset-controller'; b.className = 'btn';
      b.textContent = 'Handheld ABXY controls: ' + (portable() ? 'On' : 'Off');
      b.onclick = () => { S.handheld1202 = !portable(); saveSettings(); releaseHeldInput(); openController71(); };
      area.prepend(b);
    }
    return r;
  };
  const oldCapture = controllerCaptureTick71;
  controllerCaptureTick71 = function () {
    const cap = CONTROLLER71.capture, g = rawController71();
    if (portable() && cap && g && CAPTURE_STEPS71[cap.step]?.index !== 9 && !cap.waiting && cap.pressed.includes(9)) {
      const menu = rawButton71(g, cap.profile.buttons?.[9] ?? 9).pressed;
      if (menu) {
        C.captureT += C.captureDt || 1 / 60;
        const back = cap.pressed.includes(1) && rawButton71(g, cap.profile.buttons?.[1] ?? 1).pressed;
        if (back && C.captureT > .5) { CONTROLLER71.capture = null; C.captureT = 0; openController71(); settle(); }
        else if (!back && C.captureT > .9) { C.captureT = 0; advanceCapture71(null); }
        return true;
      }
    }
    C.captureT = 0; return oldCapture.apply(this, arguments);
  };
  const oldCapturePage = controllerCapturePage71;
  controllerCapturePage71 = function () { const r = oldCapturePage.apply(this, arguments); if (portable()) {
    const p = document.createElement('p'); p.textContent = 'Hold Menu to skip a button this controller does not expose. Hold Menu + B to cancel once those buttons are assigned.';
    document.getElementById('actions70')?.before(p);
  } return r; };
  const controllerCopy = text => String(text).replace(/hold the touchpad(?: for half a second)?(?: \(or (?:press )?C(?: on a keyboard)?\))?/gi, 'hold View, or use Menu then Creative tools')
    .replace(/a quick touchpad press/gi, 'a quick View press')
    .replace(/Double-tap JUMP to fly\./g, 'Menu has Start/Stop flying. LB rises and B descends.')
    .replace(/V or L2 \+ Touchpad switches view/gi, 'Menu changes the camera view');
  const oldScreen = showScreen;
  showScreen = function (html) {
    const args = [...arguments];
    if (portable()) args[0] = controllerCopy(html);
    return oldScreen.apply(this, args);
  };
  let mapReturn = null;
  const oldMapOpen = map8Open, oldMapClose = map8Close, oldMapList = map8List;
  map8Open = function () {
    if (!MAP8.open) mapReturn = { paused, inMenu, focus: PAD.focus };
    const r = oldMapOpen.apply(this, arguments);
    if (portable()) {
      const el = document.getElementById('map8');
      if (el) {
        el.querySelector('#map8x').textContent = 'Close · B';
        el.querySelector('#map8in').textContent = 'Zoom in · RB';
        el.querySelector('#map8out').textContent = 'Zoom out · LB';
        el.querySelector('.leg').textContent = 'Left stick pans. D-pad selects a place or task; A chooses it. LB/RB zoom. B closes.';
      }
    }
    return r;
  };
  map8Close = function () {
    const r = oldMapClose.apply(this, arguments);
    if (mapReturn) { paused = mapReturn.paused; inMenu = mapReturn.inMenu; padFocus(mapReturn.focus?.isConnected ? mapReturn.focus : null); setHud(!paused && !inMenu); mapReturn = null; }
    return r;
  };
  map8List = function () { const r = oldMapList.apply(this, arguments); for (const el of document.querySelectorAll('#map8q [data-q]')) { el.setAttribute('role', 'button'); el.tabIndex = 0; } return r; };

  function keyboard(input) {
    const el = overlay('text', input.getAttribute('aria-label') || input.name || 'Enter text', 'Choose letters with the D-pad and A. B cancels. Your phone keyboard is not needed.');
    const T = C.text; T.input = input; T.value = input.value; T.upper = false;
    T.out = document.createElement('p'); T.out.className = 'hh1202-value'; T.out.textContent = T.value || ' '; T.more = false;
    el.querySelector('.hh1202-buttons').before(T.out);
    function draw() {
      el.querySelector('.hh1202-buttons').innerHTML = '';
      const letters = T.more ? 'áéíóúüñàâêèëîïôùûçäöåæœ.,_():/' : 'abcdefghijklmnopqrstuvwxyz0123456789-\'';
      const chars = input.type === 'number' ? '0123456789.-' : T.upper ? letters.toUpperCase() : letters;
      for (const ch of chars) addButton(el, ch, () => { if (T.value.length < (input.maxLength > 0 ? input.maxLength : 160)) T.value += ch; T.out.textContent = T.value || ' '; });
      if (input.type !== 'number') {
        addButton(el, 'Space', () => { if (T.value.length < (input.maxLength > 0 ? input.maxLength : 160)) T.value += ' '; T.out.textContent = T.value; });
        addButton(el, 'Shift', () => { T.upper = !T.upper; draw(); });
        addButton(el, T.more ? 'ABC / 123' : 'Accents / symbols', () => { T.more = !T.more; draw(); });
      }
      addButton(el, 'Delete', () => { T.value = T.value.slice(0, -1); T.out.textContent = T.value || ' '; });
      addButton(el, 'Clear', () => { T.value = ''; T.out.textContent = ' '; });
      addButton(el, 'Done', () => {
        const value = T.value; closeOverlay('text'); input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      addButton(el, 'Cancel', () => closeOverlay('text')); focusAt(el, 0);
    }
    draw(); settle();
  }
  function activate(el) {
    if (!el) return;
    if (el.matches('input[type=text],input[type=number],input[type=search],textarea')) return keyboard(el);
    if (el.tagName === 'SELECT') return adjust(el, 1);
    if (el.matches('input[type=checkbox],input[type=radio],summary')) { el.click(); return; }
    const root = padRoot(), title = root?.querySelector('h2')?.textContent, index = root ? focusables(root).indexOf(el) : -1;
    tapEl(el);
    const next = padRoot();
    if (next === root && index >= 0 && next?.querySelector('h2')?.textContent === title && !PAD.focus?.isConnected) focusAt(next, index);
    else if (next && next !== 'mini' && next.querySelector('h2')?.textContent === title && index >= 0 && !C.text && !C.hub) focusAt(next, index);
  }
  function adjust(el, dir) {
    if (el.tagName === 'SELECT') {
      const opts = [...el.options].map((o, i) => ({ o, i })).filter(({ o }) => !o.disabled && !o.hidden);
      const index = opts.findIndex(x => x.i === el.selectedIndex);
      if (!opts.length) return;
      el.selectedIndex = opts[(index + dir + opts.length) % opts.length].i;
    } else if (el.type === 'range' || el.type === 'number') {
      const step = el.step && el.step !== 'any' ? +el.step : (el.type === 'range' ? 1 : .1);
      const lo = el.min === '' ? -Infinity : +el.min, hi = el.max === '' ? Infinity : +el.max;
      el.value = String(Math.round(Math.max(lo, Math.min(hi, (+el.value || 0) + dir * (step || 1))) * 1e8) / 1e8);
    } else return false;
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }
  function back(root) {
    if (C.text) return closeOverlay('text');
    if (C.hub) return closeOverlay('hub');
    if (root?.id === 'cmxWheel') { cmxWheelClose(); settle(); return; }
    if (MAP8.open) { map8Close(); settle(); return; }
    padBack(root); settle();
  }
  function menuTick(root, g, B, pr, dt) {
    let list = focusables(root);
    if (!list.includes(PAD.focus)) padFocus(list.find(e => e.classList.contains('pri')) || list[0] || null);
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0, radial = root.id === 'cmxWheel' && Math.hypot(ax, ay) > .6;
    if (radial) {
      const buttons = [...root.querySelectorAll('button[data-i]')]; let a = Math.atan2(ay, ax) + Math.PI / 2; if (a < 0) a += Math.PI * 2;
      const target = buttons[Math.round(a / (Math.PI * 2) * buttons.length) % buttons.length]; if (target && PAD.focus !== target) padFocus(target);
    }
    const dx = B[15] || !radial && ax > .6 ? 1 : B[14] || !radial && ax < -.6 ? -1 : 0;
    const dy = B[13] || !radial && ay > .6 ? 1 : B[12] || !radial && ay < -.6 ? -1 : 0;
    const dir = dx ? 'x' + dx : dy ? 'y' + dy : '';
    C.nav = Math.max(0, C.nav - dt);
    if (dir && (dir !== C.dir || C.nav <= 0)) {
      const f = PAD.focus;
      if (!(dx && f && adjust(f, dx))) focusAt(root, list.indexOf(f) + (dy || dx));
      C.nav = dir !== C.dir ? .28 : .12;
    }
    C.dir = dir;
    if (pr(0)) activate(PAD.focus);
    if (pr(1)) back(root);
    if (pr(4) || pr(5)) {
      const tab = root.querySelector('.tabs button,.castabs button,[data-tab]');
      if (tab) padTabs(root, pr(5) ? 1 : -1);
      else focusAt(root, focusables(root).indexOf(PAD.focus) + (pr(5) ? 6 : -6));
    }
    const ry = dz(g.axes[3] || 0);
    if (ry) {
      let e = PAD.focus?.parentElement;
      while (e && e !== root && !(e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
      (e || root.querySelector('.panel') || root).scrollTop += ry * dt * 600;
    }
    PAD.prev = B; inp.mx = inp.mz = 0; PAD.ownMove = false;
    padHints('menu');
  }
  function mapTick(g, B, pr, dt) {
    const root = document.getElementById('map8'); if (!root) return;
    const x = dz(g.axes[0] || 0), y = dz(g.axes[1] || 0);
    if (x || y) { MAP8.vx = clamp(MAP8.vx + x * dt * 120 / MAP8.zoom, 0, SX); MAP8.vz = clamp(MAP8.vz + y * dt * 120 / MAP8.zoom, 0, SZ); map8Draw(); }
    if (pr(4) || pr(5)) { MAP8.zoom = clamp(MAP8.zoom * (pr(5) ? 1.3 : 1 / 1.3), 1, 6); map8Draw(); }
    const list = focusables(root); if (!list.includes(PAD.focus)) focusAt(root, 0);
    if (pr(12) || pr(14)) focusAt(root, list.indexOf(PAD.focus) - 1);
    if (pr(13) || pr(15)) focusAt(root, list.indexOf(PAD.focus) + 1);
    if (pr(0)) activate(PAD.focus);
    if (pr(1) || pr(8)) { map8Close(); settle(); }
    const sc = document.getElementById('map8q'); if (sc) sc.scrollTop += dz(g.axes[3] || 0) * dt * 600;
    PAD.prev = B; inp.mx = inp.mz = 0; PAD.ownMove = false;
  }
  const oldTick = padTick;
  padTick = function (dt) {
    if (!portable()) return oldTick.apply(this, arguments);
    let g; C.reading = true; try { g = padGet(); } finally { C.reading = false; }
    if (!g) { C.prev = []; C.id = ''; C.view = null; HH.direct1203?.reset(); return oldTick.apply(this, arguments); }
    const B = g.buttons.map(b => !!(b.pressed || b.value > .5));
    const id = g.id + ':' + g.index;
    if (C.id !== id) { HH.direct1203?.reset(); C.id = id; C.prev = B.slice(); C.view = null; C.quarantine = B.some(Boolean); releaseHeldInput(); }
    const prev = C.prev, pr = i => B[i] && !prev[i], rl = i => !B[i] && prev[i]; C.prev = B.slice();
    const step = Math.max(.001, Math.min(.1, +dt || 1 / 60));
    C.captureDt = step;
    if (CONTROLLER71.capture) return oldTick.apply(this, arguments);
    if (document.hidden || PAD61.suspended && !document.hasFocus()) { releaseHeldInput(); return; }
    if (PAD61.neutral) {
      if (B.some(Boolean)) { C.quarantine = true; handoffMove(g); PAD.prev = B; return; }
      PAD61.neutral = false;
    }
    if (HH.direct1203?.menu(g, B, pr, rl, step)) { PAD.prev = B; return; }
    if (!HH.direct1203 && pr(9)) { openHub(); PAD.prev = B; return; }
    if (C.quarantine) {
      if (B.some(Boolean)) { handoffMove(g); PAD.prev = B; return; }
      C.quarantine = false;
    }
    if (C.hub || C.text) return menuTick(padRoot(), g, B, pr, step);
    if (CMP.jumping) { PAD.prev = B; return; }
    if (MAP8.open) return mapTick(g, B, pr, step);
    const root = padRoot();
    if (root && root !== 'mini' && !CAS.on && !lisScene78() && !CINE84.on && !DISP118.el) return menuTick(root, g, B, pr, step);
    if (!root && !inMenu && !paused && running && !CINE84.on && !CINE69.scene) {
      if (HH.direct1203?.world(g, B, pr, rl, step)) { PAD.prev = B; return; }
      if (pr(8)) C.view = { t: 0, fired: false };
      if (B[8] && C.view) {
        C.view.t += step;
        if (!C.view.fired && C.view.t >= .5) { C.view.fired = true; if (cmxOn()) { cmxWheel(); settle(B); } else openHub(); }
      }
      if (rl(8) && C.view) { const fired = C.view.fired; C.view = null; if (!fired) { map8Open(); settle(B); } return; }
      if (P.flying && isCreative()) { inp.jump = !!B[4]; inp.down = !!B[1] && !cancelling(); }
    } else C.view = null;
    C.mask = true;
    const handling = cancelling();
    try { return oldTick.apply(this, arguments); } finally {
      C.mask = false;
      if (P.flying && isCreative() && !paused && !inMenu) { inp.jump = !!B[4]; inp.down = !!B[1] && !handling; }
    }
  };
  const oldHints = padHints;
  padHints = function (mode) {
    if (!portable()) return oldHints.apply(this, arguments);
    const el = document.getElementById('padHints'); if (!el) return oldHints.apply(this, arguments);
    if (!PAD.on || S.padHints === false) { el.innerHTML = ''; return; }
    const rows = mode === 'walk' ? [[3, 'Interact'], [2, 'Strike'], [0, 'Kick'], [4, P.flying ? 'Rise' : 'Jump / dodge'], [1, cancelling() ? 'Cancel' : P.flying ? 'Descend' : 'Crouch'], [7, 'Block'], [9, 'Pause'], [8, 'Map']]
      : mode === 'inside' ? [[2, 'Use'], [1, 'Leave'], [3, 'Bag'], [9, 'Pause']]
      : mode === 'tv' ? [[0, 'Place'], [1, 'Cancel'], [3, 'Brush / menu'], [4, 'Tools'], [6, 'Zoom out'], [7, 'Zoom in'], [9, 'Pause']]
      : [[12, 'Move'], [0, 'Select'], [1, 'Back'], [4, 'Tabs / page'], [9, 'Pause']];
    const html = rows.map(([i, text]) => '<span><b>' + (XB_NAMES[i] || '') + '</b>' + text + '</span>').join('');
    if (el.innerHTML !== html) el.innerHTML = html;
  };
  const oldToast = toast;
  toast = function (key, text) {
    if (portable() && /^(cmx|pad|hello|camera63)/.test(key)) text = controllerCopy(text).replace(/Press the touchpad(?: \(or View\))?[^.]*\./gi, 'Menu opens your controller shortcuts.')
      .replace('Tap Build for the town builder.', 'Menu opens building and Creative tools.');
    const args = [...arguments]; args[1] = text; return oldToast.apply(this, args);
  };
  // A culled/unrendered knockout has no skeleton yet. Its release timer must still
  // finish; the old ragdoll tick returned before advancing uninitialized bodies.
  HH.on('rag119Tick:before', function (dt) {
    const R = RAG119.player;
    if (!R || R.init || !R.on || R.kind !== 'pko' || BR119.pko || BR119.dm || !(R.rel > 0)) return;
    R.rel = Math.max(0, R.rel - Math.min(.05, Math.max(0, +dt || 0)));
    if (R.rel <= 0) rag119Stop(P);
  }, { id: 'codex1202/unrendered-knockout-recovery', owner: 'codex', stage: 'rag119Tick#sol1194', order: 1202 });

  const oldQ = fog9Q;
  fog9Q = function () { const q = oldQ.apply(this, arguments); return phone() ? { ...q, band: Math.min(q.band, 5), mist: Math.min(q.mist, 1) } : q; };
  for (const name of ['drawTreesI', 'drawProps']) {
    const old = name === 'drawTreesI' ? drawTreesI : drawProps;
    const limited = function () {
      if (!C.objectFar) return old.apply(this, arguments);
      const far = FARS.slice();
      for (let i = 0; i < FARS.length; i++) FARS[i] = C.objectFar[i];
      try { return old.apply(this, arguments); } finally { for (let i = 0; i < FARS.length; i++) FARS[i] = far[i]; }
    };
    if (name === 'drawTreesI') drawTreesI = limited; else drawProps = limited;
  }
  const oldPerspective = persp;
  persp = function (out, fov, aspect, near, far) {
    if (out === mProj && near === .08 && far === 300 && clearFlight()) {
      const height = Math.max(0, P.y - groundY(P.x | 0, P.z | 0));
      far = Math.max(far, Math.abs(P.y) + Math.hypot(SX, SZ) + 100);
      near = Math.max(near, Math.min(2, height * .005));
      if (C.flight) C.flight.projectionFar = far;
    }
    return oldPerspective(out, fov, aspect, near, far);
  };
  const oldRender = render;
  render = function () {
    if (!clearFlight()) { C.flight = null; return oldRender.apply(this, arguments); }
    const F = FOG119, far = FARS.slice(), fog = WX.fog, saved = {};
    for (const k of ['on', 'inside', 'camSh', 'above', 'fac', 'k', 'treeK', 'treeD', 'dens', 'mist']) saved[k] = F[k];
    try {
      fog9Tex();
      Object.assign(F, { on: false, inside: 0, camSh: 0, above: 0, fac: 1, k: 1, treeK: 1, treeD: 0, dens: 0, mist: 0 });
      WX.fog = 0;
      const height = Math.max(0, P.y - groundY(P.x | 0, P.z | 0));
      for (let i = 0; i < FARS.length; i++) FARS[i] = Math.max(far[i], Math.min(phone() ? 180 : 256, (phone() ? [88, 104, 120][i] : [104, 132, 160][i]) + height * .65));
      C.objectFar = far;
      fog9LitAll(); F.st.slices = 0; F.st.ms = 0;
      C.flight = { clear: true, cloudSlices: 0, far: FARS[S.dist] || 104, altitude: height };
      return oldRender.apply(this, arguments);
    } finally { C.objectFar = null; Object.assign(F, saved); WX.fog = fog; for (let i = 0; i < FARS.length; i++) FARS[i] = far[i]; }
  };
  const oldFog = setFogU;
  setFogU = function (p, near, far, col) {
    if (clearFlight() && far >= 30) {
      const height = Math.max(0, camEy - groundY(P.x | 0, P.z | 0));
      near = Math.hypot(height, far * .8); far = Math.hypot(height, far) + 12;
    }
    return oldFog(p, near, far, col);
  };
  const style = document.createElement('style'); style.id = 'handheld1202-style';
  style.textContent = '.hh1202-overlay{position:fixed;inset:0;z-index:20000;background:#090b10c9;display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box}.hh1202-card{width:min(760px,100%);max-height:100%;overflow:auto;background:#211b15;border:2px solid #b3975d;border-radius:14px;padding:12px;box-sizing:border-box;color:#f4e8d0}.hh1202-card h2{font:600 1.15rem Georgia,serif;margin:0 0 8px}.hh1202-help{font:14px/1.35 system-ui;margin:4px 0 10px}.hh1202-buttons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.hh1202-buttons .btn{min-height:44px;font-size:14px;line-height:1.25;white-space:normal}.hh1202-value{font:18px/1.4 system-ui;word-break:break-word;background:#111;padding:8px;min-height:26px}#hh1202-text .hh1202-buttons{grid-template-columns:repeat(8,minmax(0,1fr))}.hh1202-overlay .padfocus{outline:3px solid #ffe49b!important;outline-offset:-3px;background:#6b4b22!important}@media(max-width:600px){.hh1202-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}#hh1202-text .hh1202-buttons{grid-template-columns:repeat(6,minmax(0,1fr))}}';
  document.head.appendChild(style);
  HH.handheld1202 = { openHub, guide, phonePanel, keyboard, adjust, back, portable, settle, runWorld, worldReady, ownsMap: () => portable() && MAP8.open,
    state: () => ({ hub: !!C.hub, text: !!C.text, quarantined: C.quarantine, view: C.view, phone: phone(), flight: C.flight }) };
  window.HHHandheld1202 = HH.handheld1202;
  resize();
})();
/* ===================== [HANDHELD ACCESS v120.2] END ===================== */

/* ===================== [DIRECT CONTROLS v120.3] BEGIN ===================== */
/* owner codex. Jessie's approved shortcuts and the complete usable Creative inventory. */
(function () {
  if (HH.direct1203) return;
  Object.assign(RELEASE83, { version: 120, point: 4, label: '120.4 · Stable Launch', source: 'v120.4-codex-startup' });
  const H = HH.handheld1202;
  const Q = { menu: null, down: null, right: null, tap: 0, repaired: new Set(), tab: 'equipment' };
  const portable = () => H.portable();
  const free = () => H.worldReady() && !CARRY63.task && !ROPE118.task && !BODY63.phase && !CB.grap && !CB.choke;
  const neutral = () => ({ pressed: false, touched: false, value: 0 });
  function reset() { Q.menu = Q.down = Q.right = null; Q.tap = 0; }
  function creator() {
    if (!free() || !cmxOn() || IN.on) return false;
    H.runWorld(() => { if (bmOn) exitTV(); cmxWheel(); }); return true;
  }
  function book() {
    if (!free()) return false;
    if (IN.on) { toast('build1203', 'Go outside to open the Build Book.', 2500); return false; }
    H.runWorld(() => { if (bmOn) exitTV(); bbOpen113(); }); return true;
  }
  function bag() { if (!free()) return false; H.runWorld(() => openBag()); return true; }
  function menu(g, B, pr, rl, dt) {
    if (pr(9)) {
      Q.down = Q.right = null; Q.tap = 0;
      Q.menu = { t: 0, fired: false, creator: free() && cmxOn() && !IN.on && !inMenu && !paused };
      releaseHeldInput();
    }
    const M = Q.menu;
    if (!M) return false;
    if (B[9]) {
      M.t += dt;
      if (M.t >= .55 && !M.fired) {
        M.fired = true;
        if (M.creator) creator(); else H.openHub();
      }
      inp.mx = inp.mz = 0; PAD.ownMove = false; return true;
    }
    if (rl(9)) {
      Q.menu = null;
      if (!M.fired) H.openHub();
      return true;
    }
    Q.menu = null; return false;
  }
  function world(g, B, pr, rl, dt) {
    if (!free()) { Q.down = Q.right = null; Q.tap = 0; return false; }
    if (pr(3) && held()?.id === 'cmx_spawn' && !IN.on && !bmOn && !gp.on) { doUse(); H.settle(); return true; }
    if (Q.tap > 0) { Q.tap = Math.max(0, Q.tap - dt); if (!Q.tap) eagleEye(); }
    if (pr(13)) Q.down = { t: 0, fired: false };
    const D = Q.down;
    if (D && B[13]) {
      D.t += dt;
      if (D.t >= .55 && !D.fired) { D.fired = true; bag(); return true; }
    }
    if (D && rl(13)) { Q.down = null; if (!D.fired) book(); return true; }
    if (bmOn || IN.on) { Q.right = null; Q.tap = 0; return false; }
    // Right retains Eagle Eye, clean view and the horse whistle, through normalized input.
    if (WK119.fired || WK119.mask.has(15)) { Q.right = null; Q.tap = 0; return false; }
    if (pr(15)) Q.right = { t: 0, fired: false };
    const R = Q.right;
    if (R && B[15]) {
      R.t += dt;
      if (R.t >= .4 && !R.fired) { R.fired = true; Q.tap = 0; whistle111(); }
    }
    if (R && rl(15)) {
      Q.right = null;
      if (!R.fired) { if (Q.tap > 0) { Q.tap = 0; clean118Toggle('pad'); } else Q.tap = .34; }
    }
    return false;
  }
  function legacyPad(g) {
    const p = normalizePad71(g);
    for (const i of [8, 9, 17].concat(HH.direct1203.maskedInputs)) p.buttons[i] = neutral();
    return p;
  }
  // A saved duplicate D-pad binding can make Right also fire Down. Repair only that
  // invalid D-pad on a browser-standard pad; keep valid remaps and nonstandard hats.
  const oldNormalize = normalizePad71;
  normalizePad71 = function (g) {
    const p = controllerProfile71(g);
    if (portable() && g.mapping === 'standard' && p.buttons?.length) {
      const keys = [12, 13, 14, 15].map(i => {
        const b = p.buttons[i] ?? i;
        return typeof b === 'object' ? JSON.stringify(b) : String(Number(b));
      });
      if (new Set(keys).size < 4) {
        const next = { ...p, buttons: p.buttons.slice() };
        for (const i of [12, 13, 14, 15]) next.buttons[i] = i;
        CONTROLLER71.devices[controllerKey71(g)] = next;
        try { localStorage.setItem('hh_controller71', JSON.stringify({ version: 1, devices: CONTROLLER71.devices })); } catch (_) {}
        Q.repaired.add(controllerKey71(g));
      }
    }
    return oldNormalize.apply(this, arguments);
  };
  const copy = t => String(t)
    .replace(/hold View, or use Menu then Creative tools/gi, 'hold Menu (three lines)')
    .replace(/hold (?:the )?touchpad(?: for half a second)?(?:,? (?:\(or (?:press )?C(?: on a keyboard)?\)|or C on a keyboard))?/gi, 'hold Menu (three lines)')
    .replace(/a quick (?:touchpad|View) press/gi, 'a quick View / Select press')
    .replace(/hold C (?:to open|for) (?:the )?Creator[’']s wheel/gi, 'hold Menu (three lines) for the Creator’s wheel')
    .replace(/Hold Menu to switch Town View\./g, 'Tap Menu for Pause. Hold Menu for Creative tools. Tap D-pad Down for the Build Book; hold Down for Inventory.')
    .replace(/In walking, A jumps, X interacts, RT attacks, B dodges and LT guards\. Y mounts or enters; in combat it grapples\./g, 'In walking, X strikes, A kicks, B crouches or cancels, RT blocks and RB with X/A makes a strong hit. Y interacts; LB jumps or dodges.')
    .replace(/Hold D-pad Up for weapons; D-pad Left opens the bag\./g, 'Hold D-pad Up for weapons. Tap D-pad Down for the Build Book; hold Down for Inventory. D-pad Left also opens Inventory.')
    .replace(/Menu \(three lines\)<\/b> opens Pause and controller shortcuts from play or a menu\./g, 'Menu (three lines)</b>: tap for Pause; hold in Creative play for the Creator’s wheel.')
    .replace(/press RT: a person comes out/gi, 'press Y (Interact): a person comes out')
    .replace(/Menu has Start\/Stop flying\./g, 'Tap Menu for Pause and Start/Stop flying.')
    .replace(/hold the touchpad in play/gi, 'hold Menu in play');
  const oldScreen = showScreen;
  showScreen = function (html) { const a = [...arguments]; if (portable()) a[0] = copy(html); return oldScreen.apply(this, a); };
  const oldToast = toast;
  toast = function (key, text) { const a = [...arguments]; if (portable() && /^(cmx|pad|hello|camera63)/.test(key)) a[1] = copy(text); return oldToast.apply(this, a); };
  function textIn(root) {
    if (!portable() || !root) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = walk.nextNode())) { const t = copy(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  }
  const oldPause = openPause;
  openPause = function () { const r = oldPause.apply(this, arguments); textIn(scr); return r; };
  const oldController = openController71;
  openController71 = function () { const r = oldController.apply(this, arguments); textIn(scr); return r; };
  const oldBook = bbOpen113;
  bbOpen113 = function () {
    const r = oldBook.apply(this, arguments);
    if (portable() && BB113.open) {
      for (const b of scr.querySelectorAll('[data-bbtab]')) b.dataset.tab = b.dataset.bbtab;
      const key = scr.querySelector('[data-bbx] .bbK'); if (key) key.textContent = 'B';
      const foot = scr.querySelector('.bbFoot');
      if (foot && !scr.querySelector('#book1203-hint')) {
        const hint = document.createElement('p'); hint.id = 'book1203-hint'; hint.textContent = 'A selects · B closes · LB/RB categories · Right stick scrolls';
        hint.className = 'book1203-hint'; foot.before(hint);
      }
    }
    return r;
  };
  const oldTabs = padTabs;
  padTabs = function (root) {
    const inventory = !!root?.querySelector?.('#inventory1203');
    const build = BB113.open && root === scr;
    const r = oldTabs.apply(this, arguments);
    if (portable() && (inventory || build)) padFocus(scr.querySelector(inventory ? '[data-invtab1203].on' : '[data-bbtab].on'));
    return r;
  };
  const oldClose = closePanel;
  closePanel = function () {
    const r = oldClose.apply(this, arguments); BB113.open = false; bagOpen = false;
    if (!MAP113.open) scr.classList.remove('bb113scr');
    return r;
  };
  const oldBack = padBack;
  padBack = function (root) {
    if (bagOpen && scr.querySelector('#inventory1203')) { bagOpen = false; resumeGame(); H.settle(); return; }
    if (portable() && BB113.open && root === scr) { bbClose113(); H.settle(); return; }
    return oldBack.apply(this, arguments);
  };
  const oldHints = padHints; let hintKey = '', hintHTML = '';
  padHints = function (mode) {
    const el = document.getElementById('padHints');
    const key = [mode, portable(), PAD.on, S.padHints, !!P.flying, !!(CARRY63.task || ROPE118.task || CB.grap || CB.choke || ACT.cur || body106Recovering(P))].join(':');
    if (key === hintKey && el?.innerHTML === hintHTML) return;
    const r = oldHints.apply(this, arguments);
    if (portable() && el && PAD.on && S.padHints !== false && (mode === 'walk' || mode === 'tv')) {
      const hint = document.createElement('span'); hint.innerHTML = '<b>↓</b>Build Book · hold: Inventory'; el.appendChild(hint);
      const menuHint = [...el.querySelectorAll('span')].find(s => s.querySelector('b')?.textContent === XB_NAMES[9]);
      if (menuHint) menuHint.innerHTML = '<b>Menu</b>Pause · hold: Creative';
    }
    hintKey = key; hintHTML = el?.innerHTML || '';
    return r;
  };

  // Ambient sprites can leave another shader bound. The next renderer draws
  // craft/spawn particles with progE uniforms, so restore that program and its attributes.
  const oldAmbient = drawAmbient;
  drawAmbient = function () {
    try { return oldAmbient.apply(this, arguments); } finally { restoreProgE(); }
  };

  // Inventory roles follow actual consumers. A block identifier can still be a
  // useful supply (wood, stone, cloth) or a placed object, without becoming a weapon.
  function catalog() {
    const consumed = new Set(), cooked = new Set();
    const cost = o => { for (const k of Object.keys(o || {})) if (ITEMS[k]) consumed.add(k); };
    for (const r of RECIPES) { cost(r.need); if (ITEMS[r.out]) consumed.add(r.out); }
    for (const ids of Object.values(SETS)) for (const id of ids) if (ITEMS[id]) consumed.add(id);
    for (const t of Object.values(PROP_TYPES)) cost(t.cost);
    for (const t of Object.values(BP_DEF)) cost(t.cost);
    for (const id of Object.values(BP_ITEM)) if (ITEMS[id]) consumed.add(id);
    for (const t of Object.values(ITEMS)) if (t.cook) cooked.add(t.cook);
    const entries = Object.entries(ITEMS).map(([id, t]) => {
      let group, action, reason;
      if (t.kind === 'tool') { group = 'equipment'; action = 'equip'; reason = 'Working tool or weapon'; }
      else if (t.kind === 'food') { group = 'food'; action = 'equip'; reason = 'Food, drink or consumable'; }
      else if (t.kind !== 'block') { group = 'supplies'; action = 'equip'; reason = 'Inventory item'; }
      else if (KITS67[id] || PROP_TYPES[id]) { group = 'objects'; action = 'place'; reason = 'Placed object'; }
      else if (consumed.has(id) || cooked.has(id) || t.cook || id.startsWith('cl_')) { group = 'supplies'; action = t.cook ? 'equip' : 'supply'; reason = 'Used by crafting or construction'; }
      else { group = 'retired'; action = null; reason = 'Terrain or structure tile without an inventory use'; }
      return { id, label: t.label, group, action, reason };
    });
    // Use the Build Book's real public catalogue, rather than internal scene props.
    const objects = new Map();
    for (const [tab] of BB_TABS113) for (const section of bbSections113(tab)) for (const it of section.items) {
      if ((it.t || it.d) && !objects.has(it.key)) objects.set(it.key, { key: it.key, label: bbName113(it), item: it });
    }
    return { entries, objects: [...objects.values()] };
  }
  function cleanSlots() {
    if (!isCreative()) return;
    for (let i = 0; i < hotbar.length; i++) if (ITEMS[hotbar[i]]?.kind === 'block' && !ITEMS[hotbar[i]].cook) hotbar[i] = null;
  }
  const oldHotbar = refreshHotbar;
  refreshHotbar = function () { cleanSlots(); return oldHotbar.apply(this, arguments); };
  function equip(id) {
    const t = ITEMS[id]; if (!isCreative() || !t || t.kind === 'block' && !t.cook) return false;
    if (!(inv[id] > 0)) giveItem(id, 1, true);
    hotbar[sel] = id; cbSetSel(sel); return true;
  }
  function supply(id) { if (!isCreative() || !ITEMS[id]) return; giveItem(id, 10, true); }
  function placeItem(id, C) {
    if (IN.on) { toast('inventory1203', 'Go outside to place this object.', 2400); return; }
    bagOpen = false; closePanel(); if (bmOn) exitTV();
    if (KITS67[id]) placeKit67(id);
    else {
      const it = C.objects.find(o => o.item.t?.id === id)?.item;
      if (it) bbGo113(it);
    }
    H.settle();
  }
  const oldBag = renderBag;
  renderBag = function () {
    if (!isCreative()) return oldBag.apply(this, arguments);
    const previous = scr.querySelector('#inventory1203')?.contains(PAD.focus) ? Object.entries(PAD.focus.dataset).find(([k]) => ['slot1203', 'invtab1203', 'equip1203', 'supply1203'].includes(k)) : null;
    cleanSlots(); const C = catalog(); const tab = Q.tab;
    const tabs = [['equipment', 'Weapons & tools'], ['supplies', 'Supplies & items'], ['food', 'Food & drink'], ['objects', 'Objects & buildings']];
    const e = htmlText67;
    let body = '<p>Choose a slot, then equip a usable item. Supplies go into your bag; objects use their placement controls.</p>';
    body += '<div class="inventory1203-slots">' + hotbar.map((id, i) => '<button class="btn' + (i === sel ? ' on' : '') + '" data-slot1203="' + i + '">Slot ' + (i + 1) + ': ' + e(ITEMS[id]?.label || 'Empty') + '</button>').join('') + '</div>';
    body += '<div class="tabs inventory1203-tabs">' + tabs.map(([k, n]) => '<button class="btn' + (tab === k ? ' on' : '') + '" data-tab="' + k + '" data-invtab1203="' + k + '">' + n + '</button>').join('') + '</div>';
    body += '<div class="inventory1203-list">';
    if (tab === 'objects') {
      body += C.entries.filter(q => q.group === 'objects' && KITS67[q.id]).map(q => '<div class="inventory1203-row"><span>' + e(q.label) + '</span><button class="btn" data-kit1203="' + e(q.id) + '">Place ' + e(q.label) + '</button></div>').join('');
      body += C.objects.map(q => '<div class="inventory1203-row"><span>' + e(q.label) + '</span><button class="btn" data-object1203="' + e(q.key) + '"' + (IN.on ? ' disabled' : '') + '>' + (q.item.d ? 'Build ' : 'Place ') + e(q.label) + '</button></div>').join('');
    } else {
      body += C.entries.filter(q => q.group === tab).map(q => '<div class="inventory1203-row"><span>' + e(q.label) + '<small>In bag: ' + (inv[q.id] || 0) + '</small></span><div>' + (q.action === 'equip' ? '<button class="btn" data-equip1203="' + e(q.id) + '">Equip ' + e(q.label) + '</button>' : '') + (q.group === 'equipment' ? '' : '<button class="btn" data-supply1203="' + e(q.id) + '">Add 10 ' + e(q.label) + '</button>') + '</div></div>').join('');
    }
    body += '</div>';
    showScreen('<div class="panel wide" id="inventory1203"><h2>Creative Inventory</h2>' + body + '<div class="inventory1203-foot"><button class="btn" data-book1203="1">Build Book</button><button class="btn" data-creator1203="1">Creative tools</button><button class="btn pri" data-a="done">Done · B</button></div></div>');
    padFocus(previous ? scr.querySelector('[data-' + previous[0] + '="' + CSS.escape(previous[1]) + '"]') || scr.querySelector('[data-invtab1203].on') : scr.querySelector('[data-invtab1203].on'));
    scr.onclick = ev => {
      const b = ev.target.closest('button'); if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.a === 'done') { bagOpen = false; resumeGame(); H.settle(); return; }
      if (d.book1203) { bagOpen = false; book(); return; }
      if (d.creator1203) { bagOpen = false; creator(); return; }
      if (d.slot1203 != null) { cbSetSel(+d.slot1203); renderBag(); }
      else if (d.invtab1203) { Q.tab = d.invtab1203; renderBag(); }
      else if (d.equip1203) { equip(d.equip1203); renderBag(); }
      else if (d.supply1203) { supply(d.supply1203); renderBag(); }
      else if (d.kit1203) placeItem(d.kit1203, C);
      else if (d.object1203) {
        const it = C.objects.find(o => o.key === d.object1203)?.item;
        if (it && !IN.on) { bagOpen = false; closePanel(); if (bmOn) exitTV(); bbGo113(it); H.settle(); }
      }
    };
  };
  const style = document.createElement('style'); style.id = 'direct1203-style';
  style.textContent = '.book1203-hint{font:14px/1.3 system-ui;color:#f3e7cb;text-align:center;margin:4px 0}.inventory1203-slots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.inventory1203-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.inventory1203-list{display:flex;flex-direction:column;gap:7px}.inventory1203-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px;background:#ffffff0a;border:1px solid #b3975d55;border-radius:7px}.inventory1203-row small{display:block;font:14px/1.4 system-ui;opacity:.8}.inventory1203-row>div{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}.inventory1203-row .btn,.inventory1203-slots .btn{font-size:14px;min-height:44px;white-space:normal}.inventory1203-foot{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}#inventory1203 .on{outline:2px solid #ffe49b;background:#6b4b22}@media(max-width:600px){.inventory1203-slots{grid-template-columns:repeat(2,minmax(0,1fr))}.inventory1203-row{align-items:flex-start;flex-direction:column}}';
  style.textContent += '#inventory1203>*{animation:none!important;opacity:1!important}.inventory1203-slots{grid-template-columns:repeat(8,minmax(0,1fr))}.inventory1203-slots .btn{margin:0;padding:6px;min-height:48px;line-height:1.2}@media(max-width:600px){.inventory1203-slots{grid-template-columns:repeat(4,minmax(0,1fr))}}';
  document.head.appendChild(style);
  for (const name of ['blur', 'pagehide', 'gamepaddisconnected']) addEventListener(name, reset);
  HH.direct1203 = { menu, world, reset, legacyPad, get maskedInputs() { return bmOn || IN.on ? [13] : [13, 15]; }, creator, book, bag, catalog, equip,
    state: () => ({ menu: Q.menu, down: Q.down, right: Q.right, repaired: [...Q.repaired] }) };
  window.HHDirect1203 = HH.direct1203;
})();
/* ===================== [DIRECT CONTROLS v120.3] END ===================== */

/* ===================== [CITY SURFACES v120.5] BEGIN (owner codex) ===================== */
/* Width is not bridge length. Creative may cross any length; other modes retain a 40 m timber span. */
function bridgeSpan1205(a,c,b){let longest=0,run=0,prev=a;const n=Math.max(2,Math.ceil(curveLen(a,c,b)*2));for(let k=0;k<=n;k++){const p=bez(a,c,b,k/n),d=Math.hypot(p[0]-prev[0],p[1]-prev[1]);run=rfWet(p)?run+d:0;longest=Math.max(longest,run);prev=p}return longest}
function cityPlant1205(f){return !HH.city1205||HH.city1205.plant(f)}
function specialHouse1205(l){return !!(BP_DEF[l.plan]?.city1205||/^(castile(?:[123]|fort1)|english[12]|french[123]|frenchfort1)$/.test(l.plan||''))}
(function(){
  const C={ver:'',world:null,samples:new Map(),grid:new Map(),actor:null,skip:false,plants:'',doors:new Set(),skinKey:'',skins:[]};
  const originalSamples=segSamples,originalSupport=terrainSupport111;
  const bucket=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4);
  function wetLevel(x,z){const X=Math.floor(x),Z=Math.floor(z);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)return null;const g=groundY(X,Z);let y=g+1;if(get(X,y,Z)!==WATER)return null;while(y<SY-1&&get(X,y+1,Z)===WATER)y++;return y+1}
  /* One profile is shared by the drawn ribbon, deck, walking and routing. Shared nodes cannot disagree. */
  function ensure(){
    const key=SEED+':'+net.ver+':'+worldVer;if(C.ver===key&&C.world===world)return;
    C.ver=key;C.world=world;C.samples=new Map();C.grid.clear();
    const vertices=[],nodes=new Map(),graphs=[],heap=new Heap();let wet=false;
    function vertex(y){const v={id:vertices.length,y,edges:[]};vertices.push(v);return v}
    for(const s of net.segs){const T=RT[s.t];if(!T||T.wall)continue;const S=originalSamples(s),V=[];C.samples.set(s,S);
      for(let i=0;i<S.length;i++){const q=S[i];q.raw1205=q.y;q.wet1205=false;let level=null;
        for(let o=-T.w/2;o<=T.w/2+.01;o+=.5){const h=wetLevel(q.p[0]+q.nx*o,q.p[1]+q.nz*o);if(h!==null)level=level===null?h:Math.max(level,h)}
        if(level!==null){q.wet1205=true;wet=true;q.y=Math.max(q.y,level+.35)}
        const end=i===0?s.a:i===S.length-1?s.b:null;let v=end===null?null:nodes.get(end);
        if(!v){v=vertex(q.y);if(end!==null)nodes.set(end,v)}else v.y=Math.max(v.y,q.y);
        V.push(v);if(i){const a=V[i-1],cost=Math.max(.001,Math.hypot(q.p[0]-S[i-1].p[0],q.p[1]-S[i-1].p[1]))*.55;a.edges.push([v,cost]);v.edges.push([a,cost])}
      }graphs.push({s,S,V,T});
    }
    if(HH.hills1206)HH.hills1206.profiles(graphs,vertices,nodes);else if(wet){for(const v of vertices)heap.push(-v.y,v);while(heap.size){const [priority,v]=heap.pop();if(-priority<v.y-.00001)continue;for(const [w,cost]of v.edges){const y=v.y-cost;if(y>w.y+.00001){w.y=y;heap.push(-y,w)}}}}
    for(const {s,S,V,T}of graphs){
      for(let i=0;i<S.length;i++)S[i].y=V[i].y;
      /* Include dry approaches and streets too: the ribbon may stand above the smoothed soil. */
      for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],half=T.w/2,extra=a.wet1205||b.wet1205?.25:0;
        const p={a,b,half:half+extra,s};const r=p.half+.8;
        for(let z=Math.floor((Math.min(a.p[1],b.p[1])-r)/4);z<=Math.floor((Math.max(a.p[1],b.p[1])+r)/4);z++)for(let x=Math.floor((Math.min(a.p[0],b.p[0])-r)/4);x<=Math.floor((Math.max(a.p[0],b.p[0])+r)/4);x++){const k=x+','+z;(C.grid.get(k)||C.grid.set(k,[]).get(k)).push(p)}
      }
    }
    for(const n of net.nodes){const inc=graphs.filter(g=>g.s.a===n.id||g.s.b===n.id);if(!inc.length)continue;const w=Math.max(...inc.map(g=>g.T.w)),type=inc.find(g=>g.T.w===w).T;let radius;
      if(inc.length===1){if(w<2||type.hidden)continue;radius=w/2+.7}
      else{if(inc.length===2&&inc[0].s.t===inc[1].s.t){const dirs=inc.map(g=>{const [a,c,b]=segEnds(g.s),at=g.s.a===n.id,d=bezD(a,c,b,at?0:1);return at?d:[-d[0],-d[1]]});const dot=(dirs[0][0]*dirs[1][0]+dirs[0][1]*dirs[1][1])/((Math.hypot(...dirs[0])||1)*(Math.hypot(...dirs[1])||1));if(dot<-.94)continue}radius=w/2+.36}
      const p={cap:true,x:n.x,z:n.z,radius,y:nodes.get(n.id).y+.02};for(let z=Math.floor((n.z-radius-.4)/4);z<=Math.floor((n.z+radius+.4)/4);z++)for(let x=Math.floor((n.x-radius-.4)/4);x<=Math.floor((n.x+radius+.4)/4);x++){const k=x+','+z;(C.grid.get(k)||C.grid.set(k,[]).get(k)).push(p)}
    }
  }
  function deck(x,z,hw=0){ensure();const list=C.grid.get(bucket(x,z));if(!list)return null;let best=null;
    for(const p of list){if(p.cap){if(Math.hypot(x-p.x,z-p.z)<=p.radius+Math.min(hw,.25))best=best===null?p.y:Math.max(best,p.y);continue}const {a,b}=p,dx=b.p[0]-a.p[0],dz=b.p[1]-a.p[1],l2=dx*dx+dz*dz||1;
      const along=((x-a.p[0])*dx+(z-a.p[1])*dz)/l2;if(along<-.00001||along>1.00001)continue;const t=clamp(along,0,1),d=Math.hypot(x-a.p[0]-dx*t,z-a.p[1]-dz*t);
      if(d>p.half+Math.min(hw,.32))continue;
      /* A boulevard's planted median is not a raised walking lane. */
      if(RT[p.s.t].median&&!(p.s.hills1206?.level<0||p.a.wet1205||p.b.wet1205||p.a.bridge1206||p.b.bridge1206)&&Math.abs((x-a.p[0])*a.nx+(z-a.p[1])*a.nz)<.5-hw)continue;
      const y=a.y+(b.y-a.y)*t+((a.wet1205||b.wet1205)?.035:0);
      if(best===null||y>best)best=y;
    }return best;
  }
  segSamples=function(s){ensure();return C.samples.get(s)||originalSamples.apply(this,arguments)};
  terrainSupport111=function(x,z,hw){if(C.skip)return originalSupport.apply(this,arguments);const y=deck(x,z,hw);
    /* A swimmer below the deck remains below it; walking onto a ramp and landing from above are supported. */
    if(y===null||HH.hills1206?.aboveTunnel(x,z,C.actor,y)||C.actor&&C.actor.y<y-.65)return originalSupport.apply(this,arguments);return y};
  const oldPatch=terrainPatch111;terrainPatch111=function(x,z){const y=deck(x+.5,z+.5,0);if(C.skip||y===null||HH.hills1206?.aboveTunnel(x+.5,z+.5,C.actor,y)||C.actor&&C.actor.y<y-.65)return oldPatch.apply(this,arguments);const gy=terrainHeights[x+z*SX];return{gy,a:deck(x,z,0)??y,b:deck(x+1,z,0)??y,c:deck(x,z+1,0)??y,d:deck(x+1,z+1,0)??y}};
  const oldMove=moveBody;moveBody=function(e){const prev=C.actor;C.actor=e;try{return oldMove.apply(this,arguments)}finally{C.actor=prev}};
  function rail(x,y,z,hw,h){ensure();for(const p of C.grid.get(bucket(x,z))||[]){if(p.cap||!(p.a.wet1205||p.b.wet1205||p.a.bridge1206||p.b.bridge1206))continue;const dx=p.b.p[0]-p.a.p[0],dz=p.b.p[1]-p.a.p[1],l2=dx*dx+dz*dz||1,t=((x-p.a.p[0])*dx+(z-p.a.p[1])*dz)/l2;if(t<0||t>1)continue;const off=((x-p.a.p[0])*-dz+(z-p.a.p[1])*dx)/Math.sqrt(l2),top=p.a.y+(p.b.y-p.a.y)*t;if(y+h>top+.03&&y<top+.9&&Math.abs(Math.abs(off)-(RT[p.s.t].w/2+.2))<hw+.07)return true}return false}
  const oldBlocked=bodyBlocked111;bodyBlocked111=function(x,y,z,hw,h,smooth){const top=deck(x,z,hw),skip=C.skip;if(rail(x,y,z,hw,h))return true;
    if(top!==null&&y+h<top-.2)C.skip=true;try{return oldBlocked.apply(this,arguments)}finally{C.skip=skip}};
  const oldStand=standOK;standOK=function(x,y,z){const top=deck(x+.5,z+.5,.25);if(top!==null&&Math.floor(top+.001)===y)return !bodyBlocked111(x+.5,top+.002,z+.5,.25,1.75,true);return oldStand.apply(this,arguments)};
  const oldAccess=accessStand63;accessStand63=function(x,z,nearY){const top=deck(x+.5,z+.5,.27);if(top!==null&&Math.abs(top-nearY)<1.6&&!bodyBlocked111(x+.5,top+.002,z+.5,.27,1.8,true))return{x:x+.5,y:top+.002,z:z+.5};return oldAccess.apply(this,arguments)};
  /* HH.traversal captured the original function references in v111. Refresh these public entry points too. */
  HH.traversal.support=terrainSupport111;HH.traversal.surface=(x,z)=>terrainSupport111(x,z,0);
  function plantsKey(){return net.ver+':'+worldVer+':'+props.length}
  function corridors(){const k=plantsKey();if(C.plants===k)return;C.plants=k;C.doors.clear();
    for(const p of props){if(p.tid!=='door'&&p.tid!=='housedoor')continue;const [dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][p.rot&3];const x=p.cx??p.x+.5,z=p.cz??p.z+.5;
      for(let t=-.8;t<=2.8;t+=.4)for(let side=-.65;side<=.65;side+=.4){const X=Math.floor(x+dx*t-dz*side),Z=Math.floor(z+dz*t+dx*side);C.doors.add(X+Z*SX)}
    }
  }
  const radii={cardon:1.9,tabaiba:1.6,bracken:.8,shrub:.7,broom:.65,rock:.6,tuft:.2,flw:.25,palm:.4,pine:.5,laurel:.6,heath:.5,dragon:.65,old:.9,sabina:.65,cane:.5};
  const paving=new Set([BID.path,BID.cpath,BID.cobble,BID.wfloor,BID.tfloor,BID.stone_brick].filter(Number.isFinite));
  function plant(f){if(!f||!Number.isFinite(f.x)||!Number.isFinite(f.z))return true;const cell=(f.x|0)+(f.z|0)*SX;if(f._ground1205!==worldVer&&(GRD.h.has(cell)||terrainOverrides.has(cell))){const y=terrainPoint111(f.x,f.z);if(y!==null&&!f.crop)f.y=y;f._ground1205=worldVer}corridors();const r=(radii[f.kind||f.k]??.5)*(f.s||1)+.22;
    for(let z=Math.floor(f.z-r);z<=Math.floor(f.z+r);z++)for(let x=Math.floor(f.x-r);x<=Math.floor(f.x+r);x++){
      if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
      if(Math.hypot(clamp(f.x,x,x+1)-f.x,clamp(f.z,z,z+1)-f.z)>r)continue;
      const i=x+z*SX;if(roadG[i]&&roadG[i]!==3||roadFoot[i]&&(!roadT[i]||(roadT[i]>>4)!==2)||C.doors.has(i))return false;
      const g=groundY(x,z);if(paving.has(get(x,g,z)))return false;
      const y=Math.floor((f.y??f.gy+1)+.03);for(let dy=0;dy<2;dy++){const c=IDX(x,y+dy,z),b=world[c];if(pcell.has(c)||b&&B[b]?.solid&&!NATURAL.has(b))return false;}
    }return true;
  }
  const oldValid=gcValid82;gcValid82=function(it){const i=it.cx+it.cz*SX;if(GRD.h.has(i)||terrainOverrides.has(i)){it.gy=groundY(it.cx,it.cz);it.y=terrainPoint111(it.x,it.z)??it.gy+1}oldValid.apply(this,arguments);/* Keep surviving yard planting; clear only floors, streets and door approaches. */
    if(!roadG[it.cx+it.cz*SX]&&get(it.cx,it.gy,it.cz)===GRASS&&get(it.cx,it.gy+1,it.cz)===AIR)it.ok=true;
    it.ok=!!it.ok&&plant(it);if(it.ok){it.sun=sunFrac(it.cx,it.gy+1,it.cz);it.bl=blight[IDX(it.cx,Math.min(SY-1,it.gy+1),it.cz)]/10}};
  function invalidate(){C.ver='';C.plants='';for(const g of SC82.grid.values())g.ver=-2;for(const it of SC82.items)if(!plant(it))it.ok=false;WALK111.patches.clear()}
  const oldRaster=rasterNet;rasterNet=function(){const r=oldRaster.apply(this,arguments);invalidate();return r};
  /* Road drawing used to be the only place that rebuilt the graded dry surface. Walking must work before rendering. */
  const oldPlace=placeRoad;placeRoad=function(){const r=oldPlace.apply(this,arguments);if(r){invalidate();ensure();rfBuild()}return r};
  const oldRestore=netRestore;netRestore=function(){const r=oldRestore.apply(this,arguments);invalidate();ensure();rfBuild();return r};
  /* Finish/cancel a walked road without a keyboard. Stick walking and Creative flight continue while surveying. */
  const oldWorld=HH.direct1203.world;HH.direct1203.world=function(g,B,pr,rl,dt){if(BB113.walk&&!inMenu&&!paused){
    if(pr(3)){bbRoadEnd113(true);releaseHeldInput();return true}if(pr(1)){bbRoadEnd113(false);releaseHeldInput();return true}if(pr(2)){bbRoadEnd113(false);bbOpen113('road');return true}
  }return oldWorld.apply(this,arguments)};
  const oldRoadBar=bbRoadBar113;bbRoadBar113=function(){const r=oldRoadBar.apply(this,arguments);if(padMode()){const b=$('#bbRoadBar');if(b){for(const [s,label]of [['[data-fin]','Y'],['[data-x]','B'],['[data-bk]','X']]){const k=b.querySelector(s+' .bbK');if(k)k.textContent=label}const m=b.querySelector('[data-fin]');if(m)m.title='Y finishes the road. B cancels. X opens the Build Book.'}}return r};
  /* The recorded mainland compounds were story-only structures. Register their actual floor/wall/roof layout as saved blueprints. */
  function roundGen(granary){const L=[],put=(x,y,z,b)=>L.push([x+7,y,z+7,b]);
    for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const d=Math.hypot(x,z),wall=d>=2.45&&d<=3.45,door=wall&&Math.abs(x)<.6&&z>0;
      if(d<2.45)put(x,-1,z,'cpath');if(wall){put(x,-1,z,'cpath');for(let y=0;y<3;y++){if(door&&y<2)continue;put(x,y,z,y===0?'stone':'dirt')}}
      for(let k=0;k<=7;k++){const r=4.5-k*.66;if(r<.4){if(x===0&&z===0)put(x,3+k,z,'thatch');continue}if(d<=r&&(d>=r-1.3||k===0&&d>=2.2))put(x,3+k,z,'thatch')}
      if(d>=6&&d<=6.75&&!(Math.abs(x)<1.2&&z>0))put(x,0,z,'thatch');
    }
    if(granary){for(const [a,b]of [[0,0],[1,0],[0,1],[1,1]]){put(4+a,0,-4+b,'log');put(4+a,1,-4+b,'log');put(4+a,2,-4+b,'planks');put(4+a,3,-4+b,'dirt')}for(let a=-1;a<=2;a++)for(let b=-1;b<=2;b++)put(4+a,4,-4+b,'thatch');for(const [a,b]of [[0,0],[1,0],[0,1],[1,1]])put(4+a,5,-4+b,'thatch')}
    /* A clear gate-to-door path belongs to the compound; planting may remain either side. */
    for(let z=11;z<15;z++)put(0,-1,z-7,'cpath');return L;
  }
  function cottageGen(){const L=[];for(let x=0;x<7;x++)for(let z=0;z<6;z++){L.push([x,-1,z,'cpath']);const edge=x===0||x===6||z===0||z===5,door=x===3&&z===5;if(edge)for(let y=0;y<3;y++){if(door&&y<2)continue;L.push([x,y,z,y===0?'stone':'dirt'])}L.push([x,3,z,'thatch'])}return L}
  const roundFin=[['door',7,10,0,0],['hearth',7,7,0,0],['bed',6,6,0,0],['bed',8,6,0,0],['bed',6,8,0,1],['jars81',8,8,0,0]];
  const prefabs={
    mainland_round:{label:'Mainland Round House',W:15,D:15,h:12,beds:3,theme:'Mainland homes',gen:()=>roundGen(false),fin:roundFin,mesh:h=>p118RoundMesh({x:7,z:7,y:h.y})},
    mainland_compound:{label:'Mainland House and Granary',W:15,D:15,h:12,beds:3,theme:'Mainland homes',gen:()=>roundGen(true),fin:roundFin,mesh:h=>p118RoundMesh({x:7,z:7,y:h.y,granary:[12,h.y+7,4]})},
    keistila_home:{label:'Keistila Hearth House',W:7,D:6,h:8,beds:2,theme:'Keistila homes',gen:cottageGen,fin:[['door',3,5,0,0],['hearth',3,2,0,0],['bed',1,1,0,0],['bed',5,1,0,0],['jars81',1,4,0,0]],mesh:tw3HearthMesh},
    english_laborer:{label:'English Labourer’s Hut',W:7,D:6,h:7,beds:2,theme:'English houses',gen:cottageGen,fin:[['door',3,5,0,0],['hearth',3,2,0,0],['bed',1,1,0,0],['bed',5,1,0,0]],mesh:nc3EnHutMesh},
    santa_maria_chapel:{label:'Santa María Chapel',W:9,D:13,h:16,beds:0,fkey:'stall',lin:'chapel',theme:'Castilian civic',gen:()=>{const L=[],put=(x,y,z,b)=>L.push([x+4,y,z+7,b]);for(let x=-3;x<=3;x++)for(let z=-5;z<=4;z++){put(x,-1,z,'cobble');if(x!==-3&&x!==3&&z!==-5&&z!==4)continue;for(let y=0;y<4;y++){if(z===4&&x===0&&y<3)continue;put(x,y,z,(x===-3||x===3)&&(z===-5||z===4)?'stone_brick':'plaster')}}for(let k=0;k<=4;k++)for(let z=-6;z<=5;z++)for(const x of [-4+k,4-k])put(x,4+k,z,'shingle');for(let y=0;y<12;y++)for(let x=2;x<=4;x++)for(let z=-7;z<=-5;z++){if(y>=8&&y<=9&&x===3)continue;put(x,y,z,'stone_brick')}put(3,12,-6,'slate');put(3,13,-6,'slate');return L},fin:[['door',4,11,0,0],['altar',4,4,0,0],['stool',2,7,0,0],['stool',6,7,0,0],['torch',2,3,0,0]],mesh:h=>tw3ChapelMesh({...h,x:1,z:2,W:7,D:10})}
  };
  for(const [id,d]of Object.entries(prefabs))defPlan(id,d.label,'city1205',d.W,d.D,'An existing island building design, with its original drawn walls and roof. Place and rotate it from Creative. The home includes beds, a hearth and a usable door.',d.gen,{...d,city1205:true,tier:1,mark:[d.W>>1,d.D-1],rent:1,lv:1});
  const oldLock=bbPlanLocked113;bbPlanLocked113=function(d){return isCreative()?'':d?.city1205?'Available in Creative':oldLock.apply(this,arguments)};
  const oldSections=bbSections113;bbSections113=function(tab){const r=oldSections.apply(this,arguments);if(!isCreative())return r;
    const seen=new Set(BB_TABS113.flatMap(([t])=>oldSections(t)).flatMap(s=>s.items.map(i=>i.key)));
    const cat={home:'house',dense:'house',isl:'house',custom:'house',city1205:'house',wild:'walls',work:'work',shop:'town',office:'town',civic:'town'};
    const extra=Object.values(BP_DEF).filter(d=>typeof d.gen==='function'&&!seen.has('p:'+d.id)&&(cat[d.cat]||'town')===tab),groups=new Map();
    for(const d of extra){const title=d.theme||'More buildings';(groups.get(title)||groups.set(title,[]).get(title)).push({key:'p:'+d.id,d})}
    for(const [title,items]of groups)r.push({title,items});return r;
  };
  const oldPlanRoad=planRoadMsg;planRoadMsg=function(type){return isCreative()?null:oldPlanRoad.apply(this,arguments)};
  /* All new homes use normal lots, prop IDs and block saves. Do not put them in an unsaved side catalogue. */
  const oldFinish=planFinish;planFinish=function(bp){const d=BP_DEF[bp.type];if(!d?.city1205)return oldFinish.apply(this,arguments);
    const lot=bp.lot?lotOf(bp.lot):null,beds=d.beds,fin=d.fin,open=d.open;d.beds=0;d.fin=[];d.open=true;
    try{oldFinish.apply(this,arguments)}finally{d.beds=beds;d.fin=fin;d.open=open}
    for(const [id,u,v,y,rot]of fin)bpProp2(bp,id,u,v,y,rot);
    if(lot){lot.city1205=1;lot.bedsShort=Math.max(0,beds-props.filter(p=>p.lot===lot.id&&p.tid==='bed').length);for(const p of props)if(p.lot===lot.id&&p.tid==='bed')p.room=houseRoom(p)}
    C.skinKey='';invalidate();
  };
  const oldSkinned=houseSkinned;houseSkinned=function(l){if(l?.state==='done'&&BP_DEF[l.plan]?.city1205)return false;return oldSkinned.apply(this,arguments)};
  const oldSkins=valeSkins63;valeSkins63=function(){const r=oldSkins.apply(this,arguments);const L=lots.filter(l=>l.state==='done'&&prefabs[l.plan]);
    const k=worldVer+':'+L.map(l=>l.id+','+l.plan+','+l.rot).join(';');if(C.skinKey!==k){C.skinKey=k;const oldCells=new Set(C.skins.flatMap(q=>q.cells));for(const i of oldCells)VALE_ART63.cells.delete(i);
      C.skins=L.map(l=>{const d=BP_DEF[l.plan],sig='city1205:'+l.id+':'+l.plan+':'+l.rot+':'+l.y;
        if(!ISLMESH81.has(sig)){const h={x:0,z:0,y:l.y,W:d.W,D:d.D,seed:l.id*7+3};ISLMESH81.set(sig,Float32Array.from(tw3Xform(prefabs[l.plan].mesh(h),l)))}
        const cells=bpBuildList(l.plan,bpRotOfLot(l),l.x,l.z,l.y+1).filter(q=>q[1]>l.y&&q[3]!==AIR&&get(q[0],q[1],q[2])===q[3]).map(q=>IDX(q[0],q[1],q[2]));
        return{sig,lot:{id:1205000+l.id,x:l.x-2,z:l.z-2,W:Math.max(d.W,d.D)+4,D:Math.max(d.W,d.D)+4,rot:0,y:l.y,state:'done',isl81:{r118:1},islSig81:sig},st:null,d:null,cells};});
      for(const q of C.skins)for(const i of q.cells)oldCells.add(i);for(const i of oldCells){const [x,,z]=idxXYZ(i);dirtyChunks.add((x>>4)+(z>>4)*NCX)}
    }for(const q of C.skins)for(const i of q.cells)VALE_ART63.cells.add(i);return C.skins.length?r.concat(C.skins):r;
  };
  for(const event of ['extLoad:after','extReset:after','startGame:after'])HH.on(event,()=>{C.ver='';C.plants='';C.skinKey='';C.world=null},{id:'city1205:'+event,owner:'codex',order:12050});
  HH.city1205={deck,plant,ensure,invalidate,prefabs,skinsDirty:()=>{C.skinKey=''},stats:()=>({segments:C.samples.size,buckets:C.grid.size,skins:C.skins.length})};
  Object.assign(RELEASE83,{version:120,point:5,label:'120.5 · Living Towns',source:'v120.5-codex-city'});
})();
/* ===================== [CITY SURFACES v120.5] END ===================== */

/* ===================== [CREATOR LIFE v120.5] BEGIN (owner codex) ===================== */
(function(){
  const U={advanced:new WeakSet(),spawn:null};
  const clone=o=>JSON.parse(JSON.stringify(o));
  /* Eight ancestral slots are the precision of the actual family simulation. Never display 101%, negative or fictitious precision. */
  function shares(M){const valid=Object.fromEntries(Object.entries(M.shares||{}).filter(([k,v])=>CMX_G[k]&&Number.isFinite(+v)&&+v>0).map(([k,v])=>[k,+v]));
    const slots=cmxSlots(valid,()=>.5),counts={};for(const k of slots)counts[k]=(counts[k]||0)+12.5;
    M.shares=counts;if(!Array.isArray(M.age))M.age=[18,45];M.age=M.age.map(v=>clamp(Math.round(+v||18),0,95)).sort((a,b)=>a-b);M.every=clamp(Math.round(+M.every||1),1,48);M.cap=clamp(Math.round(+M.cap||12),1,200);return counts;
  }
  function adjust(M,k,delta){shares(M);const current=M.shares[k]||0,next=clamp(current+delta,0,100),others=Object.keys(M.shares).filter(q=>q!==k&&M.shares[q]>0);
    if(!others.length){M.shares={[k]:100};return}
    const n=Math.round((100-next)/12.5),sum=others.reduce((s,q)=>s+M.shares[q],0),a=others.map(q=>({q,n:Math.floor(M.shares[q]/sum*n),rem:M.shares[q]/sum*n%1}));let left=n-a.reduce((s,q)=>s+q.n,0);
    for(const q of a.slice().sort((a,b)=>b.rem-a.rem))if(left-->0)q.n++;
    M.shares=Object.fromEntries(a.filter(q=>q.n).map(q=>[q.q,q.n*12.5]));if(next)M.shares[k]=next;
  }
  const oldText=cmxMixText;cmxMixText=function(M){shares(M);return oldText.apply(this,arguments)};
  const oldAncText=cmxAncText;cmxAncText=function(anc){return Object.entries(anc||{}).filter(([,v])=>v>0).map(([k,v])=>(Math.round(v*1000)/10)+'% '+(CMX_G[k]?.n||k)).join(' · ')||oldAncText.apply(this,arguments)};
  function options(list,value){return list.map(([k,n])=>'<option value="'+cmxH(k)+'"'+(String(value)===String(k)?' selected':'')+'>'+cmxH(n)+'</option>').join('')}
  function field(id,label,list,value){return '<label class="spawn1205-field">'+cmxH(label)+'<select id="'+id+'">'+options(list,value)+'</select></label>'}
  cmxMixPanel=function(M,title,back,prop){shares(M);const G=cmxGroupKeys(),active=Object.keys(M.shares),again=()=>cmxMixPanel(M,title,back,prop),focus=PAD.focus?.dataset.cx,scroll=scr.querySelector('.cmx120')?.scrollTop||0;
    cmxRender(title,()=>{
      let h='<div id="spawn1205"><p>Choose the ancestry, upbringing and people you want to create.</p><h3>Ancestry · <span id="spawnTotal1205">100%</span></h3><p class="small">Each step is one of eight ancestor places: 12.5%. Changing one share balances the others. A hand-set family tree overrides those places.</p>';
      for(const k of active)h+='<div class="spawn1205-share"><b>'+cmxH(CMX_G[k].n)+' <strong>'+M.shares[k]+'%</strong></b>'+cx('Less',()=>{adjust(M,k,-12.5);again()})+cx('More',()=>{adjust(M,k,12.5);again()})+cx('Only '+cmxH(CMX_G[k].n),()=>{M.shares={[k]:100};again()})+'</div>';
      const absent=G.filter(k=>!active.includes(k));if(absent.length)h+='<div class="row">'+field('spawnAdd1205','Add ancestry',absent.map(k=>[k,CMX_G[k].n]),absent[0])+cx('Add people',()=>{const k=$('#spawnAdd1205').value;adjust(M,k,12.5);again()})+'</div>';
      const all=[['auto','From the family']].concat(G.map(k=>[k,CMX_G[k].n]));
      h+='<h3>Life</h3><div class="spawn1205-grid">'+field('spawnRaised1205','Raised in',all,M.raised||'auto')+field('spawnClass1205','Social position',Object.entries(CMX_CLASS).map(([k,c])=>[k,c.n]),M.cls||'auto')+field('spawnSex1205','Sex',[['any','Any'],['f','Women'],['m','Men']],M.sex||'any')+field('spawnAge1205','Age', [['adult','Adults · 18 to 45'],['young','Young adults · 18 to 25'],['older','Older adults · 45 to 70'],['children','Children · 2 to 13'],['custom','Custom range']],M.kids?'children':M.age[0]===18&&M.age[1]===45?'adult':M.age[0]===18&&M.age[1]===25?'young':M.age[0]===45&&M.age[1]===70?'older':'custom')+'</div>';
      if(prop)h+='<h3>Village spawner</h3><div class="spawn1205-grid">'+field('spawnEvery1205','One person every',Array.from({length:48},(_,i)=>[i+1,(i+1)+' game hour'+(i?'s':'')]),M.every)+field('spawnCap1205','Living population limit',[...new Set([1,2,4,6,8,12,20,30,50,75,100,150,200,M.cap])].sort((a,b)=>a-b).map(v=>[v,v+' people']),M.cap)+'</div><p>'+cmxSpAlive(M)+' living from this spawner.</p>'+cx(M.on?'Spawning: on':'Spawning: off',()=>{M.on=!M.on;again()},M.on);
      h+='<div class="row">'+cx(U.advanced.has(M)?'Hide advanced':'Advanced family and traits',()=>{U.advanced.has(M)?U.advanced.delete(M):U.advanced.add(M);again()})+'</div>';
      if(U.advanced.has(M)){h+='<h3>Family tree</h3>'+cmxTreeEditor(M,again)+'<div class="spawn1205-grid">'+field('spawnMin1205','Minimum age',Array.from({length:96},(_,i)=>[i,i+' years']),M.age[0])+field('spawnMax1205','Maximum age',Array.from({length:96},(_,i)=>[i,i+' years']),M.age[1])+field('spawnPale1205','The Pale',[['none','Human'],['some','Some hybrids'],['hybrid','All hybrids'],['pale','Pale Ones']],M.pale||'none')+'</div>'}
      const preview=cmxTree(M,'preview1205');h+='<h3>Result</h3><p id="spawnPreview1205">'+cmxH(cmxAncText(preview.anc))+'</p><div class="row">'+cx('Spawn one now',()=>{closePanel();const [x,z]=prop?[prop.cx,prop.cz]:cmxAim(3);const e=cmxSpawn(M,x,z,prop?{spawner:String(prop.id),r:4}:{});if(e?.v?.dna){M.made||=[];if(prop&&!M.made.includes(e.v.dna.uid))M.made.push(e.v.dna.uid)}if(e)toast('spawn1205',(e.v?.name||e.turnedName||'A person')+' arrived on clear ground.',2600)})+cx('Copy to spawn item',()=>{CMX.mix=clone(M);delete CMX.mix.made;toast('spawn1205','The spawn item now uses this mix. Use Y to place a person.',3000)})+cx('Equip spawn item',()=>{CMX.mix=clone(M);delete CMX.mix.made;giveItem('cmx_spawn',1,true);hotbar[sel]='cmx_spawn';refreshHotbar();closePanel();toast('spawn1205','Aim at clear ground and press Y to create a person.',3000)})+'</div></div>';return h;
    },back);
    const set=(id,fn)=>{const el=$('#'+id);if(el)el.onchange=()=>{fn(el.value);again();padFocus($('#'+id)||scr.querySelector('.cmxb'))}};
    set('spawnRaised1205',v=>M.raised=v);set('spawnClass1205',v=>M.cls=v);set('spawnSex1205',v=>M.sex=v);
    set('spawnAge1205',v=>{M.kids=v==='children';const r={adult:[18,45],young:[18,25],older:[45,70],children:[2,13]}[v];if(r)M.age=r;else U.advanced.add(M)});
    set('spawnMin1205',v=>{M.kids=false;M.age=[+v,Math.max(+v,M.age[1])]});set('spawnMax1205',v=>{M.kids=false;M.age=[Math.min(M.age[0],+v),+v]});set('spawnPale1205',v=>M.pale=v);set('spawnEvery1205',v=>M.every=+v);set('spawnCap1205',v=>M.cap=+v);
    if(focus)padFocus(scr.querySelector('[data-cx="'+focus+'"]')||scr.querySelector('.cmxb'));const area=scr.querySelector('.cmx120');if(area)area.scrollTop=scroll;
  };
  function spot(x,z,r){const radius=Math.max(2,+r||2),turn=Math.random()*6.2832;
    for(let ring=0;ring<=8;ring++){const distance=ring?radius+ring*.9:0,n=ring?16:1;
      for(let k=0;k<n;k++){const a=turn+k/n*6.2832,X=x+Math.cos(a)*distance,Z=z+Math.sin(a)*distance;
        if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const Y=terrainSupport111(X,Z,.3)??groundY(X|0,Z|0)+1;
        if(!Number.isFinite(Y)||Y<1||waterAt(X,Y+.15,Z)||bodyBlocked111(X,Y+.003,Z,.3,1.85,true))continue;
        if(lotAt[(X|0)+(Z|0)*SX]||plant106(X,Y+.7,Z,.4))continue;
        if(ents.some(e=>!e.dead&&!e.hidden&&Math.hypot(e.x-X,e.z-Z)<.8&&Math.abs(e.y-Y)<2)||Math.hypot(P.x-X,P.z-Z)<.85)continue;
        return[X,Y+.003,Z];
      }
    }return null;
  }
  cmxSpot=function(x,z,r){return U.spawn||spot(x,z,r)};
  const oldName=cmxName;cmxName=function(group,sex,seed){let name='';for(let i=0;i<30;i++){name=oldName(group,sex,seed+':'+i);if(!villagers().some(e=>!e.dead&&e.v.name===name))return name}let n=2;const base=name;while(villagers().some(e=>!e.dead&&e.v.name===name))name=base+' '+n++;return name};
  const oldSpawn=cmxSpawn;cmxSpawn=function(M,x,z,o){shares(M);const S=o?.spawner&&CMX.spawners[o.spawner];if(S&&cmxSpAlive(S)>=S.cap){toast('spawn1205','This spawner has reached its living population limit.',2600);return null}
    const pos=spot(x,z,o?.r);if(!pos){toast('spawn1205','There is no clear, dry space here. Move the spawner or clear a path.',3200);return null}
    const previous=U.spawn;U.spawn=pos;try{const e=oldSpawn.apply(this,arguments);if(e){e.x=pos[0];e.y=pos[1];e.z=pos[2];e.vx=e.vy=e.vz=0;e.onGround=true;if(o?.spawner){e.spawnOwner1205=String(o.spawner);if(e.cdna)S&&(S.pale1205||=[]).push(e.cdna.uid)}}return e}finally{U.spawn=previous}
  };
  const oldUse=doUse;doUse=function(){if(isCreative()&&held()?.id==='cmx_spawn'&&tgt?.prop&&!IN.on&&!bmOn){openPie(actionsFor());return}return oldUse.apply(this,arguments)};
  const oldAlive=cmxSpAlive;cmxSpAlive=function(S){const pale=new Set(S.pale1205||[]);return oldAlive.apply(this,arguments)+ents.filter(e=>!e.dead&&e.cdna&&pale.has(e.cdna.uid)).length};
  /* Catch up missed intervals without making hundreds of DNA/people meshes in one phone frame. */
  cmxSpawnerTick=function(){const now=dayCount*24+Math.floor(gameHour());CMX.hourKey=now;let budget=window.EsmaruPerf131?.enabled()?1:2;
    for(const p of props){if(p.tid!=='cmx_spawner')continue;const M=cmxSp(p);if(!M.on||M.blocked1205===now)continue;M.every=clamp(Math.round(+M.every||1),1,48);M.cap=clamp(Math.round(+M.cap||12),1,200);
      if(cmxSpAlive(M)>=M.cap){M.last=now;continue}if(!(M.last>=0))M.last=now-M.every;
      while(budget>0&&now-M.last>=M.every&&cmxSpAlive(M)<M.cap){const e=cmxSpawn(M,p.cx,p.cz,{spawner:String(p.id),r:4});if(!e){M.blocked1205=now;break}if(e.v?.dna){M.made||=[];if(!M.made.includes(e.v.dna.uid))M.made.push(e.v.dna.uid)}M.last+=M.every;budget--}
      if(!budget)break;
    }
  };

  /* NPC doors used to offer only Knock. Every finished home now has an explicit controller-accessible entrance. */
  function worldHomes(){const out=[...(VALE63.structures||[]),...(P118.forest?.houses||[]),...(P118.quarters?.houses||[])];for(const v of P118.towns1193||[])out.push(...(v.houses||[]));return out.filter(h=>h&&!h.removed)}
  function bounds(h){return{x:h.hx??(h.style==='round118'?h.x-7:h.x),z:h.hz??(h.style==='round118'?h.z-7:h.z),w:h.W||9,d:h.D||9}}
  const oldSite=bpSite;bpSite=function(type,rot,cx,cz){const r=oldSite.apply(this,arguments);if(!r.ok)return r;const [w,d]=bpDims(BP_DEF[type],rot);
    for(const h of worldHomes()){const b=bounds(h);if(r.x0<b.x+b.w&&r.x0+w>b.x&&r.z0<b.z+b.d&&r.z0+d>b.z)return{...r,ok:false,msg:'An existing building is here. Choose clear ground or remove that building first'}}return r;
  };
  const oldHits=roadHits;roadHits=function(a,c,b,type){const r=oldHits.apply(this,arguments);if(r.svc)return r;const H=worldHomes().map(h=>({h,b:bounds(h)}));segFootCells(a,c,b,RT[type],(x,z)=>{if(r.svc)return;const match=H.find(q=>x>=q.b.x&&x<q.b.x+q.b.w&&z>=q.b.z&&z<q.b.z+q.b.d);if(match)r.svc={t:{label:match.h.name||'an existing building'}}});return r};
  function homeFor(p){if(!p)return null;const l=p.lot&&lotOf(p.lot);if(l&&l.state==='done'&&(BP_DEF[l.plan]?.beds||0)>0)return{lot:l};
    if(p.tid!=='door'&&p.tid!=='bed'&&p.tid!=='hearth')return null;
    const h=worldHomes().find(h=>{const x=h.hx??(h.style==='round118'?h.x-7:h.x),z=h.hz??(h.style==='round118'?h.z-7:h.z);return p.x>=x-1&&p.x<x+(h.W||9)+1&&p.z>=z-1&&p.z<z+(h.D||9)+1&&Math.abs(p.y-(h.y+1))<3});return h?{p,home1205:h}:null;
  }
  const oldTarget=enterTarget;enterTarget=function(p){return homeFor(p)||oldTarget.apply(this,arguments)};
  function furnish(l){if(props.some(p=>p.lot===l.id&&p.tid==='bed'))return;const d=BP_DEF[l.plan];if(!d||d.W<5||d.D<5)return;const bp=lotBP(l);
    if(d.fin){for(const [id,u,v,y,rot]of d.fin)if(!props.some(p=>p.lot===l.id&&p.tid===id))bpProp2(bp,id,u,v,y,rot)}else furnishHome(bp,d);
  }
  function guest(sc){return !!(sc?.kind==='home'&&(!sc.lot?.player||sc.home1205))}
  function fallback(sc){const L=LAY.home;sc.layout68=false;sc.W=L.W;sc.D=L.D;sc.L=L;sc.wall=L.wall;sc.floor=L.floor;sc.walls68=[];sc.entry68=sc.W/2;sc.furn=L.furn.filter(f=>PROP_TYPES[f[0]]).map(f=>({t:PROP_TYPES[f[0]],x:f[1],z:f[2],rot:f[3]||0}));sc.reach68=[];}
  function restAt(sc,f){return()=>{if(!IN.on||IN.sc!==sc)return;const spot=sc.layout68?useSpot68(sc,f):[f.x+1.5,f.z+1.3];if(!spot||Math.hypot(IN.px-spot[0],IN.pz-spot[1])>2.3){toast('rest1205','Walk beside the bed to rest.',2200);return}openSleep65('home',{interior1205:true,scene:sc})}}
  function visitingActs(sc){if(!guest(sc))return;const stairs=(sc.acts||[]).filter(a=>a.floorAct66);sc.acts=stairs;
    for(const f of sc.furn){if(f.t.id!=='bed')continue;const p=sc.layout68?useSpot68(sc,f):[f.x+1.5,f.z+1.3];if(p)sc.acts.push({x:p[0],z:p[1],label:'Rest in bed',fn:restAt(sc,f),bed1205:true})}
    sc.title=sc.home1205?.name||sc.lot?.name||'A home';
  }
  const oldLayout=layoutHome68;layoutHome68=function(sc){const r=oldLayout.apply(this,arguments);if(guest(sc)){if(sc.W<5||sc.D<5||!sc.furn.some(f=>f.t.id==='bed')||!sc.reach68?.length)fallback(sc);visitingActs(sc)}return r};
  const oldScene=sceneOf;sceneOf=function(T){if(T?.home1205){const h=T.home1205,sc={kind:'home',home1205:h,lot:{id:'visit1205',name:h.name||'A home',state:'done',player:false,x:h.hx??h.x,z:h.hz??h.z,y:h.y,W:h.W||9,D:h.D||9},p:T.p,props:[],lvl:1,furn:[],npcs:[],notes:[],graves:[],horses:[],acts:[],yard:false};fallback(sc);visitingActs(sc);return sc}
    const l=T?.lot;if(!l||l.state!=='done'||!(BP_DEF[l.plan]?.beds>0)||l.player)return oldScene.apply(this,arguments);
    furnish(l);const lin=l.lin,key=lin||'visit1205',had=Object.prototype.hasOwnProperty.call(LOT_KIND,key),kind=LOT_KIND[key];LOT_KIND[key]='home';l.lin=key;let sc;
    try{sc=oldScene.apply(this,arguments)}finally{l.lin=lin;if(had)LOT_KIND[key]=kind;else delete LOT_KIND[key]}
    if(sc.W<5||sc.D<5||!sc.furn.some(f=>f.t.id==='bed'))fallback(sc);visitingActs(sc);return sc;
  };
  const oldSync=syncHomeFamily65;syncHomeFamily65=function(sc){if(!guest(sc))return oldSync.apply(this,arguments);const pool=sc.home1205?(sc.home1205.beds||[]):[];
    const people=villagers().filter(e=>!e.dead&&!e.carried63&&!e.hold63&&(sc.lot&&propById(e.v.home)?.lot===sc.lot.id||pool.includes(e.v.home))&&(e.hidden||e.v.sleeping||Math.hypot(e.x-P.x,e.z-P.z)<8));
    const places=homeSpots65(sc),old=new Map(sc.npcs.map(n=>[n.e,n]));sc.npcs=people.slice(0,places.length).map((e,i)=>old.get(e)||{e,name:e.v.name,role:'resident',staff:false,kid:(e.v.age??30)<13,x:places[i][0],z:places[i][1],yaw:0,a:0});
  };
  HH.on('actionsFor:filter',function(a){const p=tgt?.prop;if(!p||!['door','housedoor'].includes(p.tid))return a;const T=homeFor(p);if(!T)return a;
    const existing=a.find(x=>/^Enter/.test(x.n||''));if(existing)existing.n='Enter home';else a.unshift({n:'Enter home',ic:'',fn:()=>{closePanel();enterInterior(T)}});return a;
  },{id:'city1205:enter-home',owner:'codex',order:20000});
  const oldContext=sleepContextValid65;sleepContextValid65=function(){if(SLEEP65.kind==='home'&&SLEEP65.context?.interior1205){const sc=SLEEP65.context.scene;return !!(IN.on&&IN.sc===sc&&sc.kind==='home'&&sc.furn.some(f=>f.t.id==='bed')&&(sc.home1205?!sc.home1205.removed:lots.includes(sc.lot)&&sc.lot.state==='done'))}return oldContext.apply(this,arguments)};
  const oldOpenSleep=openSleep65;openSleep65=function(kind,context){if(kind==='home'&&guest(IN.sc)&&!context)context={interior1205:true,scene:IN.sc};return oldOpenSleep.call(this,kind,context)};
  const oldStartSleep=startSleep65;startSleep65=function(){const keep=timeFrozen,r=oldStartSleep.apply(this,arguments);if(r&&SLEEP65.phase==='running'){SLEEP65.frozen1205=keep;timeFrozen=false}return r};
  const oldFinishSleep=finishSleep65;finishSleep65=function(){if(SLEEP65.phase==='running'&&SLEEP65.frozen1205!==undefined){timeFrozen=isCreative()?SLEEP65.frozen1205:false;delete SLEEP65.frozen1205}return oldFinishSleep.apply(this,arguments)};
  const oldSleepPanel=sleepPanel65;sleepPanel65=function(){const r=oldSleepPanel.apply(this,arguments),p=$('#sleep65');if(!p)return r;
    const note=p.querySelector('.sleepPad65');if(note&&padMode())note.textContent='D-pad selects · A confirms · B returns · Left/Right adjusts hours';
    const box=p.querySelector('.sleepPresets65');if(box&&!box.querySelector('[data-dawn1205]')){const b=document.createElement('button');b.className='btn sm';b.dataset.dawn1205='1';b.textContent='Next morning';b.onclick=()=>{const h=gameHour(),hours=(24-h+6)%24||24;sleepAdjust65(Math.max(1,Math.ceil(hours)))};box.appendChild(b)}return r;
  };
  const oldHeader=inHeader;inHeader=function(){const r=oldHeader.apply(this,arguments);if(guest(IN.sc))$('#inSub').textContent=' · home · Y interacts · B leaves';return r};
  /* A Bigbaka-led neighbourhood must not silently choose Castilian houses for its growth. */
  const oldStyle=CMX_STYLE;CMX_STYLE=function(id){if(prefabMainland(id))return'mainland';return oldStyle.apply(this,arguments)};
  function prefabMainland(id){return id==='mainland_round'||id==='mainland_compound'}
  const play={returnMode:'survival',buildSettings:null};
  function snapshot(){const d={v:1};for(const k of ['log','spawners','mix','law','wardLaw','sw','grow','goalsDone','comm','couples','born','dial','placed','toured','spirit','startDay','houses','pendTake','faiths','cultures','palenque','bodies','scenario'])d[k]=CMX[k];d.people=cmxPeopleSave();d.famX={anc:FAM.cmxAnc,raised:FAM.cmxRaised,faith:FAM.cmxFaith};return d}
  function challenge(target){if(!running||!['creative','survival','calm'].includes(target))return false;if(CMP.jumping||SLEEP65.phase==='running'||CINE84.on||CINE69.scene){toast('mode1205','Finish the scene or time skip before changing mode.',2800);return false}
    if(target===mode)return true;
    const keys=['buildCost','freeBuild62','cheatBuild','cheatBuild72','cheatUnlock','cheatCoin','cheatCoins72','cheatMoveIn','ghostWalls','gentle'];
    if(target==='creative'){play.returnMode=mode;play.buildSettings=Object.fromEntries(keys.map(k=>[k,S[k]]));mode='creative';cmxInit(true);CMX.mix||=cmxMixDefault();cmxSw();cmxLaw();CMX.grow||=cmxGrowDefault();CMX.inited=true}
    else{if(CMX.spirit)cmxSpiritEnd();if(gp.on)gpEnd();if(BB113.walk)bbRoadEnd113(false);if(bmOn)exitTV();if(terrainEdit.on)terrainMode(false);
      const flying=P.flying||(!IN.on&&bodyBlocked111(P.x,P.y,P.z,P.hw,P.h,true));P.flying=false;mode=target;play.returnMode=target;CMX.heirPending=false;
      Object.assign(S,{buildCost:'normal',freeBuild62:false,cheatBuild:false,cheatBuild72:false,cheatUnlock:false,cheatCoin:false,cheatCoins72:false,cheatMoveIn:false,ghostWalls:false,gentle:false});
      if(play.buildSettings)for(const k of keys)if(play.buildSettings[k]!==undefined)S[k]=play.buildSettings[k];
      /* Settings left on by Creative must not make the challenge free or invulnerable. */
      S.buildCost='normal';S.freeBuild62=false;S.cheatBuild=S.cheatBuild72=S.cheatCoin=S.cheatCoins72=S.cheatUnlock=S.cheatMoveIn=S.ghostWalls=false;
      timeFrozen=false;document.body.classList.remove('cmx120','cmxStory','cmxSpirit');
      if(flying&&!IN.on){const point=spot(P.x,P.z,2);if(point){P.x=point[0];P.y=point[1];P.z=point[2]}else{const y=terrainSupport111(P.x,P.z,P.hw);let wy=groundY(P.x|0,P.z|0)+1;while(wy<SY-1&&get(P.x|0,wy,P.z|0)===WATER)wy++;if(wy>groundY(P.x|0,P.z|0)+1)P.y=wy-.7;else if(y!==null)P.y=y+.003}P.vx=P.vy=P.vz=0;P.onGround=true}
    }
    releaseHeldInput();HH.direct1203.reset();updateFlyUI();syncTerrainButton();refreshHotbar();saveSettings();try{metaSet(curSlot,{mode});saveGame(false)}catch(err){logErr(err.message,'mode1205 save')}
    toast('mode1205',target==='creative'?'Creative is on. Your town and people stay.':'Creative is off. '+modeName(target)+' resumes in this town. Building costs and needs apply.',3800);return true;
  }
  function playPanel(back){panel70('World play mode','<p>Your buildings, roads, population, families, laws and belongings stay in this world.</p><p>Creative gives you free building and people tools. Survival restores needs, costs and danger. Calm survival keeps the needs with gentler danger.</p>',[
    ['modeCreative1205','Creative'+(isCreative()?' · active':''),()=>{if(challenge('creative'))playPanel(back)}],
    ['modeSurvival1205','Survival'+(mode==='survival'?' · active':''),()=>{if(challenge('survival'))playPanel(back)}],
    ['modeCalm1205','Calm survival'+(mode==='calm'?' · active':''),()=>{if(challenge('calm'))playPanel(back)}],
    ['modeBack1205','Back',back||closePanel]
  ]);$('#modeBack1205').dataset.a='back'}
  const oldSettings=settingsScreen;settingsScreen=function(back){const r=oldSettings.apply(this,arguments);if(running&&!$('#worldMode1205')){const b=document.createElement('button');b.className='btn';b.id='worldMode1205';b.textContent='Creative Mode: '+(isCreative()?'on':'off')+' · change world play';b.onclick=()=>playPanel(()=>settingsScreen(back));const panel=scr.querySelector('.panel');panel?.querySelector('h2')?.parentElement?.after(b)}return r};
  /* CMX's original serializer ran only in Creative. Keep the created population and rules when saving Survival. */
  HH.on('extSave:filter',d=>{if(!isCreative()&&CMX.mix)d.cmx120=snapshot();d.livingTown1205={returnMode:play.returnMode,buildSettings:play.buildSettings};return d},{id:'city1205:save-play',owner:'codex',order:119999});
  HH.on('extLoad:after',d=>{Object.assign(play,{returnMode:'survival',buildSettings:null},d?.livingTown1205||{})},{id:'city1205:load-play',owner:'codex',order:120500});
  HH.on('extReset:after',()=>{play.returnMode='survival';play.buildSettings=null},{id:'city1205:reset-play',owner:'codex',order:120500});
  for(const k of ['bigbaka','ndasaro','talowe','hirombe'])if(CUL_P[k])CUL_P[k].style='mainland';
  CUL_HOUSES.mainland=['mainland_round','mainland_compound'];
  const oldGrow=cmxGrowStep;cmxGrowStep=function(){const L=cmxLaw(),culture=L.culture;if(culture&&culture!=='none'&&culP(culture).style==='mainland'){const placed=CMX.placed;CMX.placed={mainland_round:1};L.culture='none';try{return oldGrow.apply(this,arguments)}finally{L.culture=culture;CMX.placed=placed}}return oldGrow.apply(this,arguments)};
  let insidePrev=[];
  const oldPad=padTick;padTick=function(dt){
    if(!IN.on||inMenu||paused||DLG||CINE84.on||CINE69.scene||CONTROLLER71.capture||document.hidden||PAD61.suspended||PAD61.neutral){insidePrev=[];return oldPad.apply(this,arguments)}
    const g=padGet();if(!g){insidePrev=[];return oldPad.apply(this,arguments)}const B=g.buttons.map(b=>!!(b.pressed||b.value>.5)),prev=insidePrev,pr=i=>B[i]&&!prev[i],rl=i=>!B[i]&&prev[i];insidePrev=B.slice();
    if(B[9]||prev[9])return oldPad.apply(this,arguments);
    PAD.on=true;PAD.prev=B.slice();if(HH.direct1203.world(g,B,pr,rl,dt||1/60))return;
    inp.mx=dz(g.axes[0]||0);inp.mz=-dz(g.axes[1]||0);PAD.ownMove=!!(inp.mx||inp.mz);
    P.yaw-=dz(g.axes[2]||0)*(dt||1/60)*2.7*S.sens;P.pitch=clamp(P.pitch-dz(g.axes[3]||0)*(dt||1/60)*2.1*S.sens,-1.1,1.1);
    if(pr(1)){releaseHeldInput();exitInterior();insidePrev=[];return}
    if(pr(3)){inAct();return}if(pr(2))openBag();
  };
  const st=document.createElement('style');st.id='life1205-style';st.textContent='#spawn1205 .spawn1205-share{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}#spawn1205 .spawn1205-share>b{min-width:11rem;font-size:15px}#spawn1205 strong{color:#ffdda0}#spawn1205 .spawn1205-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#spawn1205 .spawn1205-field{display:flex;flex-direction:column;gap:4px;font:14px/1.3 system-ui}#spawn1205 select{min-height:44px;max-width:100%;font-size:15px;background:#28251d;color:#f2e2c2;border:1px solid #a38b5b;border-radius:6px;padding:6px}#spawn1205 p{font-size:14px;line-height:1.4}#spawn1205 .btn{min-height:44px;font-size:14px}#spawn1205 h3{font-size:15px}@media(max-width:500px){#spawn1205 .spawn1205-grid{grid-template-columns:1fr}}';document.head.appendChild(st);
  HH.life1205={shares,adjust,spot,homeFor,guest,restAt,worldHomes,challenge,playPanel,play};
})();
