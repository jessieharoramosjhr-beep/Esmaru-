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
   - Go anywhere:
     - go to any x, z (and a height if you want to be inside rock: a cave);
     - places: the landing, the household owner, the next story step, every cave mouth and chamber, the river head,
       and after a skip the people born or arrived in it and the homes finished in it;
     - on the map (View), a crosshair at the centre: the left stick moves the map, Y takes you there, and a mouse
       double-click goes to that spot.
   - Any time, and the world keeps living (Jessie: "the world should continue when you skip ... you should be able to see
     changes like new babies, villages being built, settlers, pale ones"):
     - time moves only through the game's own wait (065), which runs the whole game tick() in 0.1 s steps at about
       100× speed. Crews build, families have children, settlers come, the Pale move, the weather, sickness and the dead
       run their course. Skips go to an hour, by hours, to a day, or to a season, one real wait of up to a day after
       another (forward only).
     - When something asks for him during a skip, a plain notice is written down and closed and the world goes on. A
       story scene, his death or real danger stops the skip, so you see it.
     - At the end, a report (toast and World tab) of what changed: born, arrived, left, died, people, finished homes,
       building sites, Pale ones about, sickness, weather and land deaths, story events, what stopped to ask for him,
       and every error. Simulating instead of setting a clock is the point: it shows what works and what does not.
   - World tab: the last skip's report, the weather, sickness and death tallies, the dead, the latest story events, the
     page errors caught while the tools were on, and the game's problem log.
   - See: a corner readout (stage, place, height, under rock, hp, hunger, thirst, day, hour, season, fps), updated 4
     times a second.

   Cost: when it is off, nothing ticks. When it is on, one 4 Hz readout and one stage check every 2 game seconds; a
   checkpoint is one JSON.stringify of the save when a stage changes, about as costly as an autosave.
   Research: none needed (a tool, not a world system). Test: tests/dev-tools.cjs, on the virtual pad.
   ===================================================================================================================== */
const DEV16 = (() => {
  const api = { on: false, god: false, safe: false, needs: false, keepFed: true, hud: true, run: null, runJson: null, last: '', cps: {}, log: [], errs: [], queue: null, reports: [], lastReport: null };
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
    try { const R = api.lastReport; if (R) { for (const n of R.born.concat(R.came)) { const e = ents.find(e => e && !e.dead && e.v && e.v.name === n); if (e) L.push([(R.born.includes(n) ? 'Born in the skip · ' : 'Arrived in the skip · ') + n, e.x, e.z]); }
      const done = lots.filter(l => l.state === 'done'); for (const l of done.slice(Math.max(0, done.length - Math.max(0, (+String(R.homes).split(' → ')[1] || 0) - (+String(R.homes).split(' → ')[0] || 0))))) L.push(['Home finished in the skip' + (l.oname ? ' · ' + l.oname : ''), l.x + l.W / 2, l.z + l.D + 2]); } } catch (_) {}
    try { const st = HH.housing17 && HH.housing17.state(); const id = st && (st.owner || (st.q && st.q.owner)); const e = id && (typeof person === 'function' ? person(id) : null); if (e) L.push(['Household · ' + e.v.name, e.x, e.z]); } catch (_) {}
    try { for (const n of ['Mira Vale', 'Fray Tomás', 'Amara Vale']) { const e = campaignPerson70(n); if (e && !e.dead) L.push([n, e.x, e.z]); } } catch (_) {}
    try { if (typeof CAVES16 !== 'undefined') { CAVES16.mouths.forEach((m, i) => L.push(['Cave mouth ' + (i + 1), m.x + .5, m.z + .5, m.f + 1])); CAVES16.chambers.forEach((c, i) => L.push(['Cave chamber ' + (i + 1), c.x + .5, c.z + .5, c.f + 1])); const r = CAVES16.river; if (r && r.head) L.push(['Cave river head', r.head[0] + .5, r.head[1] + .5, (r.head[2] || 0) + 1]); } } catch (_) {}
    return L;
  }
  /* ---------- time ---------- */
  /* Time only moves through the game's own wait (SLEEP65 'wait'): the night, the weather, the crew, hunger, sickness
     and the dead all run, so a skip shows what works and what does not (Jessie: "still simulate the world").
     setHour is instant and kept only for tests and the readout's sake; the panel never offers it. */
  function setHour(h) { h = ((+h % 24) + 24) % 24; const p = ((h - 6) / 24 + 1) % 1; tod = p < .5 ? p * .6 / .5 : .6 + (p - .5) * .4 / .5; }
  function pass(hours) { try { try { closePanel(); } catch (_) {} if (SLEEP65.phase === 'running') return true; openSleep65('wait'); SLEEP65.hours = Math.max(.25, Math.min(24, +hours || 1)); const ok = startSleep65(); if (ok === false) { const why = (() => { try { return sleepSafety65() || ''; } catch (_) { return ''; } })(); stopQueue('time cannot pass here' + (why ? ': ' + why : '')); try { closePanel(); } catch (_) {} } return ok !== false; } catch (e) { stopQueue('could not pass time: ' + (e && e.message)); return false; } }
  /* the queue: a skip to a clock time, run as one real wait after another (at most a day each) */
  const clock = () => sleepClock65();
  function skipTo(target, why) { if (!running) return false; if (!(target > clock() + .05)) { say('time only goes forward'); return false; } api.queue = { target, why: why || '', from: clock(), base: baseline(), legs: 0 }; say('passing time to ' + (why || 'the target') + ' (simulated)', 3000); return true; }
  function passTo(h) { const now = gameHour(); let add = ((+h - now) % 24 + 24) % 24; if (add < .05) add = 24; return skipTo(clock() + add, String(h).padStart(2, '0') + ':00'); }
  function passHours(n) { return skipTo(clock() + Math.max(.25, +n || 1), n + ' h'); }
  function toDay(d) { d = Math.floor(+d); if (!(d > dayCount)) { say('days only go forward (now day ' + dayCount + ')'); return false; } return skipTo((d - 1) * 24 + 6.5, 'day ' + d + ', morning'); }
  function toSeason(s) { const doy = dayOfYear(), want = (s | 0) * 8; let add = (want - doy + YEAR) % YEAR; if (!add) add = YEAR; return toDay(dayCount + add); }
  function stopQueue(why) { const q = api.queue; api.queue = null; if (why) say(why, 4500); if (q) report(q, why || 'stopped'); }
  function queueTick() {
    const q = api.queue; if (!q || !running || P.dead) { if (q && P.dead) stopQueue('he died while time passed'); return; }
    if (SLEEP65.phase === 'running') return;
    const left = q.target - clock(); if (left <= .05) { api.queue = null; report(q, 'done'); return; }
    q.legs++; if (q.legs > 64) { stopQueue('too many waits: time is not moving'); return; }
    /* 17 Dec: a skip is for seeing what the world did, not for starving him awake for two days (he fell to 1 hp in 23 h).
       With keepFed (on by default) he is fed, watered and rested before each leg of at most 6 h, and the report says so.
       Off: one awake wait of up to 24 h, his body left to the world. */
    if (api.keepFed) { try { P.hunger = Math.max(P.hunger, 75); P.thirst = Math.max(P.thirst, 75); P.energy = Math.max(P.energy ?? 100, 70); if (P.hp < 60) P.hp = 60; q.fed = (q.fed || 0) + 1; } catch (_) {} }
    pass(Math.min(api.keepFed ? 6 : 24, left));
  }
  /* 17 Dec: a dev skip watches a "Time passes…" screen, so it may spend more of each frame on the world than a night's
     sleep does (7 ms): about 40 ms, the same simulation in bigger bites. On a slow machine two days took most of an hour. */
  if (typeof sleepFrame65 === 'function') { const old = sleepFrame65; sleepFrame65 = function (dt) { const r = old.apply(this, arguments);
    try { if (api.queue && running) { const end = performance.now() + 40; let k = 0; while (SLEEP65.phase === 'running' && performance.now() < end && k++ < 10) old.call(this, .05); } } catch (_) {}
    return r; }; }
  /* A wait breaks when anything asks for him. In a dev skip a plain panel (a notice, a toast with a choice) is written
     into the report and closed, and the world goes on. A story scene, his death or real danger stops the skip, so you see it. */
  { const old = finishSleep65; finishSleep65 = function (reason) { const q = api.queue, what = (() => { try { const h = scr && !scr.classList.contains('hidden') && scr.querySelector('h2,h3'); return h ? h.textContent.trim().slice(0, 80) : ''; } catch (_) { return ''; } })(); const r = old.apply(this, arguments);
    if (q && reason) { let scene = false; try { scene = !!(CINE69.scene || CINE84.on); } catch (_) {}
      if (/attention/.test(reason) && !scene && !P.dead && !SURV63.pending && (q.stops = q.stops || []).length < 40) { q.stops.push('day ' + dayCount + ' ' + gameHour().toFixed(1) + ' h · ' + (what || 'a notice')); setTimeout(() => { try { if (api.queue === q && !CINE69.scene) closePanel(); } catch (_) {} }, 0); }
      else stopQueue('the skip stopped: ' + (scene ? 'a story scene began' : reason)); }
    return r; }; }
  /* ---------- what happened: a before and after of the world, so a skip says what ran ---------- */
  function baseline() {
    const b = { day: dayCount, clock: clock(), errs: api.errs.length, err0: (typeof ERRLOG !== 'undefined' && ERRLOG.length ? ERRLOG[ERRLOG.length - 1].t : ''), ev: 0, dead: [], sick: 0, sickDead: 0, mortal: 0, wx: '' };
    try { b.ev = CAMP70.events.length ? CAMP70.events[CAMP70.events.length - 1].id : 0; } catch (_) {}
    try { b.dead = ents.filter(e => e && e.dead && e.v && e.v.name).map(e => e.v.name); } catch (_) {}
    try { const S = SICK16.STATS; b.sick = Object.values(S.cases).reduce((a, n) => a + n, 0); b.sickDead = Object.values(S.deaths).reduce((a, n) => a + n, 0); } catch (_) {}
    try { b.mortal = Object.values(MORTAL16.STATS.deaths).reduce((a, n) => a + n, 0); } catch (_) {}
    try { const w = WEB16.state(); b.wx = w.season + ' · ' + w.reg; } catch (_) {}
    try { b.people = {}; for (const e of ents) if (e && e.type === 'villager' && !e.dead && e.v && e.v.name) b.people[e.v.name] = { age: e.v.age, x: e.x | 0, z: e.z | 0 }; } catch (_) { b.people = {}; }
    try { b.homes = lots.filter(l => l.state === 'done').length; b.building = bps.length; } catch (_) { b.homes = b.building = 0; }
    try { b.pale = ents.filter(e => e && !e.dead && !e.hidden && (e.type === 'husk' || e.type === 'wanderer' || e.type === 'burster' || e.pale || (e.v && e.v.pale))).length; } catch (_) { b.pale = 0; }
    b.hp = P.hp | 0; b.food = P.hunger | 0; b.water = P.thirst | 0; b.stage = stageKey(); return b;
  }
  function report(q, how) {
    const a = q.base, b = baseline(), R = { how, why: q.why, hours: +(b.clock - a.clock).toFixed(1), legs: q.legs, from: 'day ' + a.day, to: 'day ' + b.day, stage: a.stage === b.stage ? b.stage : a.stage + ' → ' + b.stage, weather: a.wx === b.wx ? b.wx : a.wx + ' → ' + b.wx, body: 'hp ' + a.hp + '→' + b.hp + ' · food ' + a.food + '→' + b.food + ' · water ' + a.water + '→' + b.water, died: b.dead.filter(n => !a.dead.includes(n)), sick: b.sick - a.sick, sickDead: b.sickDead - a.sickDead, mortal: b.mortal - a.mortal, events: [], errors: api.errs.slice(a.errs) };
    { const born = [], came = [], gone = []; for (const n in b.people) if (!a.people[n]) ((+b.people[n].age || 0) <= 3 ? born : came).push(n); for (const n in a.people) if (!b.people[n]) gone.push(n);
      Object.assign(R, { born, came, gone: gone.filter(n => !R.died.includes(n)), pop: Object.keys(a.people).length + ' → ' + Object.keys(b.people).length, homes: a.homes + ' → ' + b.homes, sites: a.building + ' → ' + b.building, pale: a.pale + ' → ' + b.pale, stops: q.stops || [], fed: q.fed ? 'kept fed and rested (' + q.fed + ' times)' : '' }); }
    try { R.events = CAMP70.events.filter(e => e.id > a.ev).slice(-12).map(e => 'day ' + e.day + ' · ' + e.text); } catch (_) {}
    try { if (typeof ERRLOG !== 'undefined') for (const e of ERRLOG) if (e.t > a.err0) R.errors.push((e.w ? e.w + ': ' : '') + e.m); } catch (_) {}
    api.lastReport = R; api.reports.push(R); if (api.reports.length > 8) api.reports.shift();
    say((how === 'done' ? 'time passed: ' : 'time stopped: ') + R.hours + ' h · ' + R.born.length + ' born, ' + R.came.length + ' arrived, ' + R.died.length + ' died · homes ' + R.homes + ' · Pale ' + R.pale + ' · ' + R.errors.length + ' errors (World tab)', 6000);
    return R;
  }
  /* page errors, kept while the tools are on: the report and the World tab show them */
  addEventListener('error', e => { if (api.on) { api.errs.push(String(e && (e.message || e.error) || 'error').slice(0, 200)); if (api.errs.length > 200) api.errs.splice(0, 100); } });
  addEventListener('unhandledrejection', e => { if (api.on) api.errs.push('promise: ' + String(e && e.reason && (e.reason.message || e.reason)).slice(0, 200)); });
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
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'dev16hud'; hudEl.style.cssText = 'position:fixed;right:8px;top:8px;text-align:right;z-index:40;pointer-events:none;font:11px/1.35 ui-monospace,monospace;color:#f3ead8;background:rgba(18,14,10,.62);padding:5px 7px;border-radius:5px;white-space:pre;max-width:46vw'; document.body.appendChild(hudEl); }
    const s = stages(), h = gameHour();
    hudEl.style.display = '';
    hudEl.textContent = 'DEV · ' + (stageKey(s) || 'no story') + (api.run ? ' (dev run)' : '') + '\n' +
      'x ' + P.x.toFixed(1) + '  y ' + P.y.toFixed(1) + '  z ' + P.z.toFixed(1) + (underRock() ? '  under rock' : '') + (P.flying ? '  flying' : '') + '\n' +
      'hp ' + (P.hp | 0) + '  food ' + (P.hunger | 0) + '  water ' + (P.thirst | 0) + (api.god ? "  can't die" : '') + (api.safe ? '  no harm' : '') + '\n' +
      'day ' + dayCount + ' ' + seasonName() + '  ' + String(h | 0).padStart(2, '0') + ':' + String(((h % 1) * 60) | 0).padStart(2, '0') + '  ' + fps + ' fps' + (api.queue ? '\npassing time to ' + api.queue.why + ' (simulated)' : '') + (api.errs.length ? '\nerrors ' + api.errs.length : '');
  }
  HH.on('tick:after', function (dt) {
    if (api.run && api.run.sv && running) api.run.sv = null;
    if (!api.on) return; const d = Math.min(.25, +dt || .016);
    frames++; const now = performance.now(); if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / Math.max(1, now - fpsT)); frames = 0; fpsT = now; }
    if (api.god && P.hp < 1 && !P.dead) P.hp = 1;
    if (api.needs) { P.hunger = Math.max(P.hunger, 99); P.thirst = Math.max(P.thirst, 99); }
    hudT += d; if (hudT >= .25) { hudT = 0; hud(); queueTick(); }
    stageT += d; if (stageT >= 2) { stageT = 0; const k = stageKey(); if (k && k !== api.last) { api.last = k; if (!(api.run && api.run.key === k)) checkpoint(k); } }
  }, { id: 'claude1/dev16-tick', owner: 'claude1', order: 160301 });

  setInterval(() => { try { if (api.queue) queueTick(); } catch (_) {} }, 400);   /* the wait pauses the game's tick: the queue steps from here */

  /* ---------- the panel ---------- */
  async function open(tab) {
    if (!running) return false; api.tab = tab || api.tab || 'story';
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
    inMenu = true; paused = true; try { setHud(false); } catch (_) {}
    const cps = await listCps(), s = stages(), cur = stageKey(s);
    const b = (a, label, cls) => '<button class="btn sm' + (cls ? ' ' + cls : '') + '" data-dev16="' + a + '">' + label + '</button>';
    const tabs = ['story', 'body', 'go', 'time', 'world'].map(t => b('tab:' + t, { story: 'Story', body: 'Body', go: 'Go anywhere', time: 'Time', world: 'World' }[t], t === api.tab ? 'pri' : '')).join('');
    let body = '';
    if (api.tab === 'story') {
      const track = (pre, list, now) => list.map(k => { const key = pre + ':' + k, cp = cps[key]; return '<div class="row"><label>' + (key === cur ? '▶ ' : '') + esc(LABEL[k] || k) + '<small>' + (cp ? 'checkpoint · day ' + cp.day + ' · ' + cp.kb + ' KB' : now === k ? 'now' : 'not reached yet on this device') + '</small></label>' + (cp ? b('jump:' + key, 'Jump') : '') + '</div>'; }).join('');
      body = '<p class="sub">Now: <b>' + esc(cur ? labelOf(cur) : 'no story running') + '</b>' + (s.fork ? ' · landing answer: ' + esc(s.fork) : '') + (s.route ? ' · route: ' + esc(s.route) : '') + '. Every stage you reach is kept as a checkpoint; Jump replays it without touching your worlds.</p>' +
        b('next', 'Do the next step', 'pri') + b('cp', 'Keep a checkpoint now') + (api.run ? b('keep', 'Keep this dev run in a slot') : '') +
        '<h3>The Story</h3>' + track('story', CH19, s.ch19) + '<h3>The Dark Path</h3>' + track('dark', CH19.concat(C70), s.c70 || s.ch19) + '<h3>The first campaign</h3>' + track('camp', C70, s.c70);
    } else if (api.tab === 'body') {
      const tg = (k, label, sub) => '<div class="row"><label>' + label + '<small>' + sub + '</small></label>' + b('t:' + k, api[k] ? 'On' : 'Off', api[k] ? 'pri' : '') + '</div>';
      body = tg('god', "Can't die", 'Hurt still lands and shows; death is refused at 1 hp.') + tg('safe', 'No harm', 'Nothing can hurt him at all. This stops part of the simulation: leave it off to see what really hurts.') + tg('needs', 'No needs', 'Hunger and thirst stay full. This stops part of the simulation.') + tg('keepFed', 'Fed through skips', 'While time is skipped he is fed, watered and rested every 6 h, so the skip shows the world and not his collapse. Off: his body is left to the wait.') + tg('hud', 'Readout', 'Stage, place, body, day and hour in the corner.') +
        '<div class="row"><label>Fly<small>The game\'s own flying: A rises, B sinks.</small></label>' + b('fly', P.flying ? 'On' : 'Off', P.flying ? 'pri' : '') + '</div>' + b('heal', 'Heal now');
    } else if (api.tab === 'go') {
      body = '<p class="sub">Now at ' + P.x.toFixed(0) + ', ' + P.y.toFixed(0) + ', ' + P.z.toFixed(0) + '. The island is ' + SX + ' × ' + SZ + '. Give a height to arrive inside rock (a cave); leave it empty for the ground. On the map, Y takes you to the crosshair.</p>' +
        '<div class="row"><label>x · z · height</label><span><input id="dev16x" type="number" style="width:5.5em" value="' + (P.x | 0) + '"> <input id="dev16z" type="number" style="width:5.5em" value="' + (P.z | 0) + '"> <input id="dev16y" type="number" style="width:4.5em" placeholder="ground"></span></div>' + b('goxyz', 'Go there', 'pri') + b('map', 'Pick on the map') +
        '<h3>Places</h3>' + places().map((p, i) => '<div class="row"><label>' + esc(p[0]) + '<small>' + (+p[1]).toFixed(0) + ', ' + (+p[2]).toFixed(0) + '</small></label>' + b('place:' + i, 'Go') + '</div>').join('');
    } else if (api.tab === 'time') {
      body = '<p class="sub">Day ' + dayCount + ' · ' + seasonName() + ' · ' + gameHour().toFixed(1) + ' h. Time only moves through the game\'s own wait, so the nights, weather, crew, hunger, sickness and the dead all run. When it ends, the World tab says what happened.</p>' +
        (api.queue ? '<p><b>Passing time to ' + esc(api.queue.why) + '…</b></p>' + b('stopq', 'Stop') : '') +
        '<h3>Wait until</h3>' + [[6, 'Dawn'], [9, 'Morning'], [13, 'Midday'], [18, 'Dusk'], [21, 'Night'], [2, 'Small hours']].map(([h, l]) => b('until:' + h, l)).join('') +
        '<div class="row"><label>Any hour</label><span><input id="dev16h" type="number" min="0" max="23" step="1" style="width:5em" value="' + ((gameHour() + 1) % 24 | 0) + '"> ' + b('untilin', 'Wait') + '</span></div>' +
        '<h3>Pass</h3>' + [1, 3, 8, 24].map(h => b('pass:' + h, h + ' h')).join('') +
        '<h3>Days and seasons (forward, day by day)</h3>' + b('day:1', 'Next morning') + b('day:7', '+7 days') + ['Spring', 'Summer', 'Autumn', 'Winter'].map((n, i) => b('season:' + i, n)).join('') +
        '<div class="row"><label>Go to day</label><span><input id="dev16d" type="number" style="width:5em" value="' + (dayCount + 1) + '"> ' + b('dayin', 'Go') + '</span></div>';
    } else {
      const R = api.lastReport, li = a => a.length ? '<ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="sub">none</p>';
      let st = ''; try { const w = WEB16.state(); st += 'Weather: ' + w.season + ' · ' + w.reg + ' · wind ' + w.wind + ' from ' + w.windFromDeg + '°. '; } catch (_) {}
      try { const S = SICK16.STATS; st += 'Sickness so far: ' + JSON.stringify(S.cases) + ', deaths ' + JSON.stringify(S.deaths) + '. '; } catch (_) {}
      try { st += 'Deaths of weather and land: ' + JSON.stringify(MORTAL16.STATS.deaths) + '. '; } catch (_) {}
      let dead = []; try { dead = ents.filter(e => e && e.dead && e.v && e.v.name).map(e => e.v.name); } catch (_) {}
      let ev = []; try { ev = CAMP70.events.slice(-8).map(e => 'day ' + e.day + ' · ' + e.text); } catch (_) {}
      let el = []; try { el = (typeof ERRLOG !== 'undefined' ? ERRLOG : []).slice(-6).map(e => 'day ' + e.day + ' · ' + (e.w ? e.w + ': ' : '') + e.m); } catch (_) {}
      body = '<p class="sub">What the world did. Skips are simulated, so anything broken shows up here.</p>' +
        (R ? '<h3>Last skip: ' + esc(R.why) + ' (' + esc(R.how) + ')</h3><p>' + R.hours + ' h in ' + R.legs + ' waits · ' + esc(R.from) + ' → ' + esc(R.to) + ' · ' + esc(R.stage || '') + '<br>' + esc(R.weather) + '<br>' + esc(R.body) + '<br>People ' + esc(R.pop) + ' · born: ' + esc(R.born.join(', ') || 'none') + ' · arrived: ' + esc(R.came.join(', ') || 'none') + (R.gone.length ? ' · left: ' + esc(R.gone.join(', ')) : '') + '<br>Finished homes ' + esc(R.homes) + ' · building sites ' + esc(R.sites) + ' · Pale ones about ' + esc(R.pale) + '<br>Died: ' + esc(R.died.join(', ') || 'no one') + ' · fell sick: ' + R.sick + ' · died of sickness: ' + R.sickDead + ' · of weather and land: ' + R.mortal + '</p><h3>Story events in the skip</h3>' + li(R.events) + '<h3>What stopped to ask for him</h3>' + li(R.stops) + '<h3>Errors in the skip</h3>' + li(R.errors) : '<p>No skip yet.</p>') +
        '<h3>Now</h3><p>' + esc(st) + '</p><h3>The dead (' + dead.length + ')</h3><p>' + esc(dead.join(', ') || 'no one') + '</p><h3>Latest story events</h3>' + li(ev) + '<h3>Page errors while the tools were on (' + api.errs.length + ')</h3>' + li(api.errs.slice(-6)) + '<h3>The game\'s problem log</h3>' + li(el);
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
    if (k === 'until') { passTo(+v); return open('time'); }
    if (k === 'untilin') { passTo(num('dev16h')); return open('time'); }
    if (k === 'pass') { passHours(+v); return open('time'); }
    if (k === 'stopq') { stopQueue('stopped by hand'); return open('world'); }
    if (k === 'day') { toDay(dayCount + (+v)); return open('time'); }
    if (k === 'dayin') { toDay(num('dev16d')); return open('time'); }
    if (k === 'season') { toSeason(+v); return open('time'); }
  }
  for (const k of ['god', 'safe', 'needs', 'keepFed', 'hud']) try { const s = localStorage.getItem('hh_dev16_' + k); if (s != null) api[k] = s === '1'; } catch (_) {}

  /* ---------- where it is reached: Settings (the switch), Pause, F9, the map ---------- */
  function setOn(on) { api.on = !!on; try { localStorage.setItem('hh_dev16', api.on ? '1' : '0'); } catch (_) {} if (!api.on && hudEl) hudEl.style.display = 'none'; }
  { const old = settingsScreen; settingsScreen = function () { const r = old.apply(this, arguments); try { const p = scr.querySelector('.panel'); if (p && !document.getElementById('dev16set')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'dev16set'; b.innerHTML = 'Developer tools: ' + (api.on ? 'on' : 'off') + '<small>Skip to any part of the story, play without dying, go anywhere at any time. Off for normal play.</small>'; b.onclick = () => { setOn(!api.on); b.firstChild.textContent = 'Developer tools: ' + (api.on ? 'on' : 'off'); }; p.appendChild(b); } } catch (_) {} return r; }; }
  { const old = openPause; openPause = function () { const r = old.apply(this, arguments); try { if (api.on && running && !document.getElementById('dev16pause')) { const p = scr.querySelector('.panel'), set = p && p.querySelector('[data-a="settings"]'); if (p) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'dev16pause'; b.innerHTML = 'Developer tools<small>Story jumps, can\'t die, go anywhere, any time</small>'; b.onclick = e => { e.stopPropagation(); open(); }; set ? p.insertBefore(b, set) : p.appendChild(b); } } } catch (_) {} return r; }; }
  /* the pad's Menu opens the controller hub (048): the tools sit there too */
  try { if (HH.handheld1202) { const h = HH.handheld1202, old = h.openHub; h.openHub = function () { const r = old.apply(this, arguments); try { const box = document.querySelector('#hh1202-hub .hh1202-buttons'); if (api.on && running && box && !document.getElementById('dev16hub')) { const b = document.createElement('button'); b.id = 'dev16hub'; b.className = 'btn'; b.textContent = 'Developer tools: story jumps, can\'t die, go anywhere, any time'; b.onclick = () => { try { h.runWorld(() => open()); } catch (_) { open(); } }; const ret = box.querySelector('button'); ret && ret.nextSibling ? box.insertBefore(b, ret.nextSibling) : box.appendChild(b); } } catch (_) {} return r; }; } } catch (_) {}
  addEventListener('keydown', e => { if (e.key === 'F9' && api.on && running) { e.preventDefault(); if (document.getElementById('dev16')) { try { closePanel(); } catch (_) {} } else open(); } });
  /* the map: a crosshair at its centre; Y (pad) or a double-click goes there */
  let mapRaf = 0, mapY = false, mapT = 0;
  /* 17 Dec: the pad's View opens MAP113 (030, the map with Tasks), not the atlas, so the crosshair, the stick and Y work
     there too. MAP113 has no stick panning of its own; in dev mode the left stick moves its centre. */
  const m113 = () => typeof MAP113 !== 'undefined' && MAP113.open;
  function mapGo(x, z) { if (m113()) bbMapClose113(); else map8Close(); go(x, z, null, 'from the map'); }
  function mapLoop() {
    mapRaf = 0; const a113 = m113(); if (!api.on || !(MAP8.open || a113)) { mapT = 0; return; }
    try { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected), y = !!(gp && gp.buttons[3] && gp.buttons[3].pressed);
      const t = performance.now(), dt = mapT ? Math.min(.1, (t - mapT) / 1000) : 0; mapT = t;
      if (a113 && gp && gp.axes) { const sx = gp.axes[0] || 0, sz = gp.axes[1] || 0;
        if (Math.abs(sx) > .2 || Math.abs(sz) > .2) { const V = bbMapView113(), sp = V && V.k > 0 ? 260 / V.k : 60;
          MAP113.cx = Math.max(0, Math.min(SX, MAP113.cx + sx * sp * dt)); MAP113.cz = Math.max(0, Math.min(SZ, MAP113.cz + sz * sp * dt)); } }
      if (y && !mapY) { const x = a113 ? MAP113.cx : MAP8.vx, z = a113 ? MAP113.cz : MAP8.vz; mapY = y; mapT = 0; mapGo(x, z); return; } mapY = y; } catch (_) {}
    if (MAP8.open || m113()) mapRaf = requestAnimationFrame(mapLoop); else mapT = 0;
  }
  if (typeof bbMapOpen113 === 'function') { const old = bbMapOpen113; bbMapOpen113 = function () { const r = old.apply(this, arguments);
    try { const cv = MAP113.open && MAP113.cv, box = cv && cv.parentElement; if (api.on && box && !document.getElementById('dev16x113')) {
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      const c = document.createElement('div'); c.id = 'dev16x113'; c.style.cssText = 'position:absolute;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ffd27a;border-radius:50%;box-shadow:0 0 0 1px #000a;z-index:2';
      c.style.left = (cv.offsetLeft + cv.offsetWidth / 2) + 'px'; c.style.top = (cv.offsetTop + cv.offsetHeight / 2) + 'px'; box.appendChild(c);
      const foot = document.querySelector('.map113 .bbFoot'); if (foot) { const g = document.createElement('button'); g.id = 'dev16go113'; g.textContent = 'Dev: go to the crosshair (Y)'; g.onclick = () => mapGo(MAP113.cx, MAP113.cz); foot.appendChild(g); }
      cv.addEventListener('dblclick', e => { const V = bbMapView113(); if (!V) return; const r2 = cv.getBoundingClientRect(); mapGo((e.clientX - r2.left - V.ox) / V.k, (e.clientY - r2.top - V.oz) / V.k); });
      mapY = true; mapT = 0; if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop); } } catch (_) {}
    return r; }; }
  { const old = map8Open; map8Open = function () { const r = old.apply(this, arguments); try { if (api.on) { const box = document.getElementById('map8'), cv = box && box.querySelector('canvas'); if (box && !document.getElementById('dev16x8')) { const c = document.createElement('div'); c.id = 'dev16x8'; c.style.cssText = 'position:absolute;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ffd27a;border-radius:50%;box-shadow:0 0 0 1px #000a'; const place = () => { const r2 = cv.getBoundingClientRect(), rb = box.getBoundingClientRect(); c.style.left = (r2.left - rb.left + r2.width / 2) + 'px'; c.style.top = (r2.top - rb.top + r2.height / 2) + 'px'; }; box.appendChild(c); place(); const row = box.querySelector('.row'); if (row) { const g = document.createElement('button'); g.className = 'btn sm'; g.id = 'dev16go8'; g.textContent = 'Dev: go to the crosshair (Y)'; g.onclick = () => { const x = MAP8.vx, z = MAP8.vz; mapGo(x, z); }; row.appendChild(g); } cv.addEventListener('dblclick', e => { const r2 = cv.getBoundingClientRect(), k = map8K(r2), x = MAP8.vx + (e.clientX - r2.left - r2.width / 2) / k, z = MAP8.vz + (e.clientY - r2.top - r2.height / 2) / k; map8Close(); go(x, z, null, 'from the map'); }); } mapY = true; if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop); } } catch (_) {} return r; }; }

  Object.assign(api, { open, act, stages, stageKey, checkpoint, jump, listCps, keepRun, endRun, go, places, setHour, pass, passTo, passHours, skipTo, stopQueue, baseline, report, toDay, toSeason, nextStep, heal, fly, setOn, labelOf });
  return api;
})();
window.DEV16 = DEV16;
