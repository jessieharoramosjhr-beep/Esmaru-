/* =====================================================================================================================
   055zzz3 DEV16: developer tools, optional and off by default.

   Why (Jessie, 16 Dec 2026): "Add a developer thing where you could skip to any part of the story, play without dying,
   and stuff like that, being able to see what you need to see, but have it be optional, to make sure those things still
   work". And: "show up to any coordinate in the map any time any place".

   Switched on in Settings ("Developer tools"), or with ?dev=1 in the address. When it is off, nothing here runs except
   the one Settings row. When it is on, "Developer tools" sits in the Pause menu (the pad reaches it like any menu
   button), and F9 opens it on a keyboard.

   What it gives, all through the game's own systems (no parallel story):
   - Story:
     - the live stage of every story track (the Story's chapter HH.chapter19, the older campaign stages
       campaignStage70, the landing fork STORY1, and the route);
     - "Do the next step" runs the chapter's own HH.chapter19.action(): it opens that step's panel, or, when the step
       is somewhere else, takes you straight to where it happens instead of guiding you there;
     - checkpoints: each time a stage changes, the real save (worldSnapshot63) is kept in IndexedDB under that stage.
       "Jump" loads it as a dev run. A dev run never writes over your worlds: its saves stay in memory, and "Keep this
       run" writes it to an empty slot. So any part you have reached once can be replayed in seconds. Faking a stage's
       flags by hand would leave half-made saves, which is what this is meant to catch, not cause.
   - Body: Can't die (death63 is refused and he is left at 1 hp, so hurt, pain lines and limps still show), No harm,
     No needs (hunger and thirst held full), Heal, Fly (the game's own flying).
   - Go anywhere, any time:
     - go to any x, z (and y if you want to be inside rock: a cave);
     - places: the landing, the household owner, the next story step, every cave mouth and chamber, the river head;
     - on the map (View), a crosshair at the centre: the left stick moves the map, Y takes you there, and a mouse
       double-click goes to that spot;
     - set the hour (instant), pass hours for real (the wait in 065, so nights simulate), jump to a day or a season
       (forward only: the year never runs backwards).
   - See: a corner readout (stage, place, height, under rock, hp, hunger, thirst, day, hour, season, fps), updated 4
     times a second.

   Cost: when it is off, nothing ticks. When it is on, one 4 Hz readout and one stage check every 2 game seconds; a
   checkpoint is one JSON.stringify of the save when a stage changes, about as costly as an autosave.
   Research: none needed (a tool, not a world system). Test: tests/dev-tools.cjs, on the virtual pad.
   ===================================================================================================================== */
const DEV16 = (() => {
  const api = { on: false, god: false, safe: false, needs: false, hud: true, run: null, runJson: null, last: '', cps: {}, log: [] };
  try { api.on = localStorage.getItem('hh_dev16') === '1' || /[?&]dev=1\b/.test(location.search); } catch (_) {}
  const say = (t, ms) => { try { toast('dev16', 'Dev: ' + t, ms || 2600); } catch (_) {} api.log.push(t); if (api.log.length > 40) api.log.shift(); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- stages ---------- */
  const CH19 = ['cargo', 'camp', 'water', 'words', 'ask', 'repair', 'agreement', 'build', 'inspect', 'arrival', 'meal', 'watch', 'night', 'report', 'neighbours'];
  const C70 = ['door', 'fight', 'supper', 'count', 'investigation', 'chronicle', 'morning', 'complete'];
  function stages() {
    const o = { ch19: 'idle', c70: '', fork: '', route: '' };
    try { o.ch19 = HH.chapter19 ? HH.chapter19.stage() : 'idle'; } catch (_) {}
    try { o.c70 = campaignOn70() ? campaignStage70() : ''; } catch (_) {}
    try { o.fork = STORY1.fork || (STORY1.asked ? 'asked' : ''); } catch (_) {}
    try { o.route = city112().route().current || ''; } catch (_) {}
    return o;
  }
  /* the one key a checkpoint is filed under: the deepest track that is running */
  function stageKey(s) { s = s || stages(); if (!running) return ''; if (s.route === 'darkPath') return 'dark:' + (s.c70 || s.ch19); if (s.ch19 && s.ch19 !== 'idle') return 'story:' + s.ch19; if (s.c70) return 'camp:' + s.c70; return ''; }
  const LABEL = { cargo: 'Unload the canoe', camp: 'Shore camp', water: 'Fresh water', words: 'First words', ask: 'Ask the household', repair: 'Repair', agreement: 'Land agreement', build: 'Build the home', inspect: 'Inspect the home', arrival: 'Moving in', meal: 'Shared meal', watch: 'The watch', night: 'The night', report: 'Morning account', neighbours: 'Neighbours', door: 'The door', fight: "Ivo's test", supper: 'Supper', count: 'The count', investigation: 'Investigation', chronicle: 'The chronicle', morning: 'Morning', complete: 'Chapter complete' };
  const labelOf = k => { const [t, s] = k.split(':'); return (t === 'dark' ? 'Dark Path · ' : t === 'camp' ? 'Campaign · ' : '') + (LABEL[s] || s); };

  /* ---------- checkpoints in IndexedDB (saves are too big for localStorage twice over) ---------- */
  let dbp = null;
  function db() { if (dbp) return dbp; dbp = new Promise((res, rej) => { try { const r = indexedDB.open('esmaru-dev16', 1); r.onupgradeneeded = () => r.result.createObjectStore('cp'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); return dbp; }
  async function idb(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('cp', mode), s = t.objectStore('cp'), r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); }
  async function listCps() { try { const d = await db(); return await new Promise(res => { const out = {}, t = d.transaction('cp', 'readonly'), c = t.objectStore('cp').openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return res(out); out[k.key] = { key: k.key, day: k.value.day, hour: k.value.hour, t: k.value.t, kb: Math.round(k.value.json.length / 1024) }; k.continue(); }; c.onerror = () => res(out); }); } catch (_) { return {}; } }
  async function checkpoint(key, why) {
    key = key || stageKey(); if (!key || !running || P.dead) return false;
    try { const json = JSON.stringify(worldSnapshot63()); await idb('readwrite', s => s.put({ key, json, day: dayCount, hour: gameHour(), t: Date.now(), why: why || 'stage' }, key)); api.cps[key] = { key, day: dayCount, kb: Math.round(json.length / 1024) }; return true; }
    catch (e) { say('could not keep a checkpoint (' + (e && e.message) + ')'); return false; }
  }
  async function jump(key) {
    let rec = null; try { rec = await idb('readonly', s => s.get(key)); } catch (_) {}
    if (!rec) { say('no checkpoint for ' + labelOf(key)); return false; }
    let sv; try { sv = JSON.parse(rec.json); } catch (_) { say('that checkpoint is damaged'); return false; }
    api.run = { key, sv, from: curSlot }; api.runJson = null; api.last = key;
    say('jumping to ' + labelOf(key) + ' (a dev run: your worlds are not saved over)', 4000);
    try { closePanel(); } catch (_) {}
    startGame(sv.mode || null, true);
    return true;
  }
  /* a dev run reads its checkpoint while it loads, then keeps its saves in memory */
  { const old = readSave; readSave = function () { if (api.run && api.run.sv) return api.run.sv; return old.apply(this, arguments); }; }   /* read more than once while loading (009 reads it first): let go once the game runs */
  { const old = writeSave; writeSave = function (json) { if (api.run) { api.runJson = json; return true; } return old.apply(this, arguments); }; }
  function keepRun() {
    if (!api.run) return false; const n = firstEmpty(); if (!n) { say('no empty world slot: delete one first', 4000); return false; }
    const json = api.runJson || JSON.stringify(worldSnapshot63()); api.run = null; curSlot = n; pendingName = 'Dev · ' + labelOf(api.last || 'run'); writeSave(json); say('kept in world slot ' + n); return true;
  }
  function endRun() { api.run = null; api.runJson = null; }
  HH.on('startGame:before', function () { if (api.run && !api.run.sv) endRun(); }, { id: 'claude1/dev16-run', owner: 'claude1', order: 160300 });

  /* ---------- body ---------- */
  { const old = death63; death63 = function () { if (api.on && api.god && !P.dead) { P.hp = Math.max(1, P.hp || 0); say("death refused (can't die is on)", 1800); return; } return old.apply(this, arguments); }; }
  { const old = damagePlayer; damagePlayer = function () { if (api.on && api.safe) return; return old.apply(this, arguments); }; }
  function heal() { P.hp = 100; P.hunger = 100; P.thirst = 100; P.stam = 100; try { if (typeof HZ !== 'undefined') { HZ.burn = 0; HZ.sting = 0; } } catch (_) {} for (const k of ['bleed', 'sick', 's16', 'poison']) if (P[k]) P[k] = typeof P[k] === 'number' ? 0 : null; say('healed'); }
  function fly(on) { P.flying = on == null ? !P.flying : !!on; try { updateFlyUI(); } catch (_) {} say(P.flying ? 'flying: A up, B down, land holding B' : 'flying off'); }

  /* ---------- going places ---------- */
  function openAt(x, y, z) { const X = x | 0, Z = z | 0; if (X < 1 || Z < 1 || X >= SX - 1 || Z >= SZ - 1) return -1; for (let k = 0; k < 24; k++) for (const s of [1, -1]) { const Y = (y | 0) + s * k; if (Y < 1 || Y >= SY - 2) continue; const a = world[IDX(X, Y, Z)], b = world[IDX(X, Y + 1, Z)], u = world[IDX(X, Y - 1, Z)]; if ((a === AIR) && (b === AIR || b === WATER) && u !== AIR && u !== WATER) return Y; } return -1; }
  function go(x, z, y, why) {
    if (!running) return false; x = +x; z = +z; if (!Number.isFinite(x) || !Number.isFinite(z)) { say('that is not a place'); return false; }
    x = Math.max(1.5, Math.min(SX - 1.5, x)); z = Math.max(1.5, Math.min(SZ - 1.5, z));
    try { if (HH.canoe18 && HH.canoe18.riding()) HH.canoe18.leave(); } catch (_) {}
    let Y = -1; if (y != null && y !== '' && Number.isFinite(+y)) Y = openAt(x, +y, z);
    if (Y < 0) { const s = surfaceY(x, z); if (s > 0) Y = s; }
    if (Y < 0) { let t = SY - 2; while (t > 1 && world[IDX(x | 0, t, z | 0)] === AIR) t--; Y = t + 1; }   /* over water: stand on the surface and swim */
    P.x = x; P.z = z; P.y = Y + .02; P.vx = P.vy = P.vz = 0; P.onGround = false;
    say('at ' + x.toFixed(0) + ', ' + P.y.toFixed(0) + ', ' + z.toFixed(0) + (why ? ' · ' + why : ''), 2200); return true;
  }
  function places() {
    const L = [];
    try { const s = HH.shore18 && HH.shore18.state(); if (s && (s.x != null || s.camp)) { const p = s.camp && s.camp.x != null ? s.camp : s; if (p.x != null) L.push(['The landing', p.x, p.z]); } } catch (_) {}
    try { const t = NAV69.target; if (t) L.push(['Story target · ' + (t.title || ''), t.x, t.z, t.y]); } catch (_) {}
    try { const st = HH.housing17 && HH.housing17.state(); const id = st && (st.owner || (st.q && st.q.owner)); const e = id && (typeof person === 'function' ? person(id) : null); if (e) L.push(['Household · ' + e.v.name, e.x, e.z]); } catch (_) {}
    try { for (const n of ['Mira Vale', 'Fray Tomás', 'Amara Vale']) { const e = campaignPerson70(n); if (e && !e.dead) L.push([n, e.x, e.z]); } } catch (_) {}
    try { if (typeof CAVES16 !== 'undefined') { CAVES16.mouths.forEach((m, i) => L.push(['Cave mouth ' + (i + 1), m.x + .5, m.z + .5, m.f + 1])); CAVES16.chambers.forEach((c, i) => L.push(['Cave chamber ' + (i + 1), c.x + .5, c.z + .5, c.f + 1])); const r = CAVES16.river; if (r && r.head) L.push(['Cave river head', r.head[0] + .5, r.head[1] + .5, (r.head[2] || 0) + 1]); } } catch (_) {}
    return L;
  }
  /* ---------- time ---------- */
  function setHour(h) { h = ((+h % 24) + 24) % 24; const p = ((h - 6) / 24 + 1) % 1; tod = p < .5 ? p * .6 / .5 : .6 + (p - .5) * .4 / .5; say('the hour is ' + h.toFixed(1)); }
  function pass(hours) { try { closePanel(); openSleep65('wait'); SLEEP65.hours = Math.max(.25, Math.min(24, +hours || 1)); const ok = startSleep65(); if (ok === false) say('time cannot pass here (danger or a scene)'); return ok !== false; } catch (e) { say('could not pass time: ' + (e && e.message)); return false; } }
  function toDay(d) { d = Math.floor(+d); if (!(d > dayCount)) { say('days only go forward (now day ' + dayCount + ')'); return false; } dayCount = d; say('day ' + d + ' · ' + seasonName()); return true; }
  function toSeason(s) { const doy = dayOfYear(), want = (s | 0) * 8; let add = (want - doy + YEAR) % YEAR; if (!add) add = YEAR; return toDay(dayCount + add); }
  const seasonName = () => { try { return ['spring', 'summer', 'autumn', 'winter'][seasonNow() | 0] || ''; } catch (_) { return ''; } };

  /* ---------- the story's next step ---------- */
  function nextStep() {
    if (!running) return false; const before = NAV69.target;
    let r = false; try { if (HH.chapter19 && HH.chapter19.stage() !== 'idle') r = HH.chapter19.action(); else { say('no story step is running here'); return false; } } catch (e) { say('the step failed: ' + (e && e.message)); return false; }
    const t = NAV69.target; if (t && t !== before) { go(t.x + 1.5, t.z + 1.5, t.y, t.title || 'the next step'); }
    return r;
  }

  /* ---------- the readout ---------- */
  let hudEl = null, hudT = 0, frames = 0, fps = 0, fpsT = 0, stageT = 0;
  function underRock() { try { return typeof ALVARO_LIFE16 !== 'undefined' && ALVARO_LIFE16.darkWhy ? ALVARO_LIFE16.darkWhy().under : false; } catch (_) { return false; } }
  function hud() {
    if (!api.on || !api.hud || !running) { if (hudEl) hudEl.style.display = 'none'; return; }
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'dev16hud'; hudEl.style.cssText = 'position:fixed;left:8px;top:8px;z-index:40;pointer-events:none;font:11px/1.35 ui-monospace,monospace;color:#f3ead8;background:rgba(18,14,10,.62);padding:5px 7px;border-radius:5px;white-space:pre;max-width:46vw'; document.body.appendChild(hudEl); }
    const s = stages(), h = gameHour();
    hudEl.style.display = '';
    hudEl.textContent = 'DEV · ' + (stageKey(s) || 'no story') + (api.run ? ' (dev run)' : '') + '\n' +
      'x ' + P.x.toFixed(1) + '  y ' + P.y.toFixed(1) + '  z ' + P.z.toFixed(1) + (underRock() ? '  under rock' : '') + (P.flying ? '  flying' : '') + '\n' +
      'hp ' + (P.hp | 0) + '  food ' + (P.hunger | 0) + '  water ' + (P.thirst | 0) + (api.god ? "  can't die" : '') + (api.safe ? '  no harm' : '') + '\n' +
      'day ' + dayCount + ' ' + seasonName() + '  ' + String(h | 0).padStart(2, '0') + ':' + String(((h % 1) * 60) | 0).padStart(2, '0') + '  ' + fps + ' fps';
  }
  HH.on('tick:after', function (dt) {
    if (api.run && api.run.sv && running) api.run.sv = null;
    if (!api.on) return; const d = Math.min(.25, +dt || .016);
    frames++; const now = performance.now(); if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / Math.max(1, now - fpsT)); frames = 0; fpsT = now; }
    if (api.god && P.hp < 1 && !P.dead) P.hp = 1;
    if (api.needs) { P.hunger = Math.max(P.hunger, 99); P.thirst = Math.max(P.thirst, 99); }
    hudT += d; if (hudT >= .25) { hudT = 0; hud(); }
    stageT += d; if (stageT >= 2) { stageT = 0; const k = stageKey(); if (k && k !== api.last) { api.last = k; if (!(api.run && api.run.key === k)) checkpoint(k); } }
  }, { id: 'claude1/dev16-tick', owner: 'claude1', order: 160301 });

  /* ---------- the panel ---------- */
  async function open(tab) {
    if (!running) return false; api.tab = tab || api.tab || 'story';
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
    inMenu = true; paused = true; try { setHud(false); } catch (_) {}
    const cps = await listCps(), s = stages(), cur = stageKey(s);
    const b = (a, label, cls) => '<button class="btn sm' + (cls ? ' ' + cls : '') + '" data-dev16="' + a + '">' + label + '</button>';
    const tabs = ['story', 'body', 'go', 'time'].map(t => b('tab:' + t, { story: 'Story', body: 'Body', go: 'Go anywhere', time: 'Time' }[t], t === api.tab ? 'pri' : '')).join('');
    let body = '';
    if (api.tab === 'story') {
      const track = (pre, list, now) => list.map(k => { const key = pre + ':' + k, cp = cps[key]; return '<div class="row"><label>' + (key === cur ? '▶ ' : '') + esc(LABEL[k] || k) + '<small>' + (cp ? 'checkpoint · day ' + cp.day + ' · ' + cp.kb + ' KB' : now === k ? 'now' : 'not reached yet on this device') + '</small></label>' + (cp ? b('jump:' + key, 'Jump') : '') + '</div>'; }).join('');
      body = '<p class="sub">Now: <b>' + esc(cur ? labelOf(cur) : 'no story running') + '</b>' + (s.fork ? ' · landing answer: ' + esc(s.fork) : '') + (s.route ? ' · route: ' + esc(s.route) : '') + '. Every stage you reach is kept as a checkpoint; Jump replays it without touching your worlds.</p>' +
        b('next', 'Do the next step', 'pri') + b('cp', 'Keep a checkpoint now') + (api.run ? b('keep', 'Keep this dev run in a slot') : '') +
        '<h3>The Story</h3>' + track('story', CH19, s.ch19) + '<h3>The Dark Path</h3>' + track('dark', CH19.concat(C70), s.c70 || s.ch19) + '<h3>The first campaign</h3>' + track('camp', C70, s.c70);
    } else if (api.tab === 'body') {
      const tg = (k, label, sub) => '<div class="row"><label>' + label + '<small>' + sub + '</small></label>' + b('t:' + k, api[k] ? 'On' : 'Off', api[k] ? 'pri' : '') + '</div>';
      body = tg('god', "Can't die", 'Hurt still lands and shows; death is refused at 1 hp.') + tg('safe', 'No harm', 'Nothing can hurt him at all.') + tg('needs', 'No needs', 'Hunger and thirst stay full.') + tg('hud', 'Readout', 'Stage, place, body, day and hour in the corner.') +
        '<div class="row"><label>Fly<small>The game\'s own flying: A rises, B sinks.</small></label>' + b('fly', P.flying ? 'On' : 'Off', P.flying ? 'pri' : '') + '</div>' + b('heal', 'Heal now');
    } else if (api.tab === 'go') {
      body = '<p class="sub">Now at ' + P.x.toFixed(0) + ', ' + P.y.toFixed(0) + ', ' + P.z.toFixed(0) + '. The island is ' + SX + ' × ' + SZ + '. Give a height to arrive inside rock (a cave); leave it empty for the ground. On the map, Y takes you to the crosshair.</p>' +
        '<div class="row"><label>x · z · height</label><span><input id="dev16x" type="number" style="width:5.5em" value="' + (P.x | 0) + '"> <input id="dev16z" type="number" style="width:5.5em" value="' + (P.z | 0) + '"> <input id="dev16y" type="number" style="width:4.5em" placeholder="ground"></span></div>' + b('goxyz', 'Go there', 'pri') + b('map', 'Pick on the map') +
        '<h3>Places</h3>' + places().map((p, i) => '<div class="row"><label>' + esc(p[0]) + '<small>' + (+p[1]).toFixed(0) + ', ' + (+p[2]).toFixed(0) + '</small></label>' + b('place:' + i, 'Go') + '</div>').join('');
    } else {
      body = '<p class="sub">Day ' + dayCount + ' · ' + seasonName() + ' · ' + gameHour().toFixed(1) + ' h. Setting the hour or day is instant (nothing is simulated in between); passing hours uses the real wait, so the night happens.</p>' +
        '<h3>Set the hour</h3>' + [[5.5, 'Dawn'], [9, 'Morning'], [13, 'Midday'], [17.5, 'Dusk'], [21, 'Night'], [1, 'Small hours']].map(([h, l]) => b('hour:' + h, l)).join('') +
        '<div class="row"><label>Any hour</label><span><input id="dev16h" type="number" min="0" max="23.9" step=".5" style="width:5em" value="' + gameHour().toFixed(1) + '"> ' + b('hourin', 'Set') + '</span></div>' +
        '<h3>Pass time for real</h3>' + [1, 3, 8, 24].map(h => b('pass:' + h, h + ' h')).join('') +
        '<h3>Day and season (forward only)</h3>' + b('day:1', 'Next day') + b('day:7', '+7 days') + ['Spring', 'Summer', 'Autumn', 'Winter'].map((n, i) => b('season:' + i, n)).join('') +
        '<div class="row"><label>Go to day</label><span><input id="dev16d" type="number" style="width:5em" value="' + (dayCount + 1) + '"> ' + b('dayin', 'Go') + '</span></div>';
    }
    showScreen('<div class="panel wide" id="dev16"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Developer tools</h2>' + b('close', 'Back') + '</div><div>' + tabs + '</div>' + body + '</div>');
    scr.querySelectorAll('[data-dev16]').forEach(el => el.onclick = () => act(el.dataset.dev16));
    return true;
  }
  const num = id => { const el = document.getElementById(id); return el && el.value !== '' ? +el.value : null; };
  function act(a) {
    const [k, v] = a.split(/:(.*)/);
    if (k === 'tab') return open(v);
    if (k === 'close') { try { closePanel(); } catch (_) {} return; }
    if (k === 'jump') return jump(v);
    if (k === 'cp') return checkpoint(null, 'by hand').then(ok => { say(ok ? 'checkpoint kept' : 'nothing to keep'); open(); });
    if (k === 'keep') { keepRun(); return open(); }
    if (k === 'next') { try { closePanel(); } catch (_) {} return nextStep(); }
    if (k === 't') { api[v] = !api[v]; try { localStorage.setItem('hh_dev16_' + v, api[v] ? '1' : '0'); } catch (_) {} return open(); }
    if (k === 'fly') { fly(); return open(); }
    if (k === 'heal') { heal(); return open(); }
    if (k === 'goxyz') { const x = num('dev16x'), z = num('dev16z'), y = num('dev16y'); try { closePanel(); } catch (_) {} return go(x, z, y); }
    if (k === 'place') { const p = places()[+v]; try { closePanel(); } catch (_) {} return p && go(p[1], p[2], p[3], p[0]); }
    if (k === 'map') { try { closePanel(); } catch (_) {} return map8Open(); }
    if (k === 'hour') { setHour(+v); return open(); }
    if (k === 'hourin') { setHour(num('dev16h')); return open(); }
    if (k === 'pass') return pass(+v);
    if (k === 'day') { toDay(dayCount + (+v)); return open(); }
    if (k === 'dayin') { toDay(num('dev16d')); return open(); }
    if (k === 'season') { toSeason(+v); return open(); }
  }
  for (const k of ['god', 'safe', 'needs', 'hud']) try { const s = localStorage.getItem('hh_dev16_' + k); if (s != null) api[k] = s === '1'; } catch (_) {}

  /* ---------- where it is reached: Settings (the switch), Pause, F9, the map ---------- */
  function setOn(on) { api.on = !!on; try { localStorage.setItem('hh_dev16', api.on ? '1' : '0'); } catch (_) {} if (!api.on && hudEl) hudEl.style.display = 'none'; }
  { const old = settingsScreen; settingsScreen = function () { const r = old.apply(this, arguments); try { const p = scr.querySelector('.panel'); if (p && !document.getElementById('dev16set')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'dev16set'; b.innerHTML = 'Developer tools: ' + (api.on ? 'on' : 'off') + '<small>Skip to any part of the story, play without dying, go anywhere at any time. Off for normal play.</small>'; b.onclick = () => { setOn(!api.on); b.firstChild.textContent = 'Developer tools: ' + (api.on ? 'on' : 'off'); }; p.appendChild(b); } } catch (_) {} return r; }; }
  { const old = openPause; openPause = function () { const r = old.apply(this, arguments); try { if (api.on && running && !document.getElementById('dev16pause')) { const p = scr.querySelector('.panel'), set = p && p.querySelector('[data-a="settings"]'); if (p) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'dev16pause'; b.innerHTML = 'Developer tools<small>Story jumps, can\'t die, go anywhere, any time</small>'; b.onclick = e => { e.stopPropagation(); open(); }; set ? p.insertBefore(b, set) : p.appendChild(b); } } } catch (_) {} return r; }; }
  addEventListener('keydown', e => { if (e.key === 'F9' && api.on && running) { e.preventDefault(); if (document.getElementById('dev16')) { try { closePanel(); } catch (_) {} } else open(); } });
  /* the map: a crosshair at its centre; Y (pad) or a double-click goes there */
  let mapRaf = 0, mapY = false;
  function mapLoop() {
    mapRaf = 0; if (!api.on || !MAP8.open) return;
    try { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected), y = !!(gp && gp.buttons[3] && gp.buttons[3].pressed); if (y && !mapY) { const x = MAP8.vx, z = MAP8.vz; map8Close(); go(x, z, null, 'from the map'); } mapY = y; } catch (_) {}
    if (MAP8.open) mapRaf = requestAnimationFrame(mapLoop);
  }
  { const old = map8Open; map8Open = function () { const r = old.apply(this, arguments); try { if (api.on) { const box = document.getElementById('map8'), cv = box && box.querySelector('canvas'); if (box && !document.getElementById('dev16x8')) { const c = document.createElement('div'); c.id = 'dev16x8'; c.style.cssText = 'position:absolute;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ffd27a;border-radius:50%;box-shadow:0 0 0 1px #000a'; const place = () => { const r2 = cv.getBoundingClientRect(), rb = box.getBoundingClientRect(); c.style.left = (r2.left - rb.left + r2.width / 2) + 'px'; c.style.top = (r2.top - rb.top + r2.height / 2) + 'px'; }; box.appendChild(c); place(); const row = box.querySelector('.row'); if (row) { const g = document.createElement('button'); g.className = 'btn sm'; g.id = 'dev16go8'; g.textContent = 'Dev: go to the crosshair (Y)'; g.onclick = () => { const x = MAP8.vx, z = MAP8.vz; map8Close(); go(x, z, null, 'from the map'); }; row.appendChild(g); } cv.addEventListener('dblclick', e => { const r2 = cv.getBoundingClientRect(), k = map8K(r2), x = MAP8.vx + (e.clientX - r2.left - r2.width / 2) / k, z = MAP8.vz + (e.clientY - r2.top - r2.height / 2) / k; map8Close(); go(x, z, null, 'from the map'); }); } mapY = true; if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop); } } catch (_) {} return r; }; }

  Object.assign(api, { open, act, stages, stageKey, checkpoint, jump, listCps, keepRun, endRun, go, places, setHour, pass, toDay, toSeason, nextStep, heal, fly, setOn, labelOf });
  return api;
})();
window.DEV16 = DEV16;
