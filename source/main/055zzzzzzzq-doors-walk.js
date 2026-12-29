/* ===================== [DOORS WALK 16] BEGIN · owner claudeA · HH.doorsWalk16 =====================
   Four Doors, played: from the step on which the film of her walk home hands her over (055zzzzzzzo) to the black before supper (055zzzk). The three houses themselves are 055zzzzzzzp.

   Jessie, 28 Dec 2026: "Perfect let's do it"; 29 Dec: "Let's do your suggested changes" (Ivo calls when the lit door comes into view, about 20 m from home, not 9; the film ends sooner, so that all three doors are walked by the player).
   The script, the captions, the 21 recordings and what the player may do: docs/scripts/lisuna/day-01/four-doors/. Numbers below that are not there are [G].

   One walk of her act (island.travelTo, leg doors16), told by one list of beats:
     PATH    the stick is the player's. After six steps the first words of the game. She looks back at the sun
     RUIN    the house with no roof. TIED: the house with a rope round it; goats and wind stop; the stick is heavy towards it
     DOOR    Aulinai's. She goes up to it by herself. One press is one knock. She waits. Nobody comes
     SLIT    three seconds from inside, between two boards. HOME: the one with the light on
     TITLE   black, the end of Asha's song, silence for as long as its last line, the name of the game
   Captions are only what somebody says. Where her voice catches and puts "I saw it" on the end, the words come up then, in the ochre of her cord.
   Saved (story.doors16, all optional): done, gap (seconds between her two knocks; supper's knocks keep it), stayed, tied, third, back.
   Frame rules: people inside are drawn only while they can be seen; places, lens and hands are kept and used again; voices are fetched a few ahead. Test: tests/four-doors.cjs */
HH.doorsWalk16 = (() => {
  const D = HH.fourDoors16; if (!D) return null;
  const { min, max, hypot, sin, cos, tan, atan2, abs, exp, floor, PI } = Math, RAD = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
  const R = { on: true, live: false, state: '', t: 0, err: null, said: [], heard: [], knocks: [], late: [], view: '', at: 0 };
  const CAP = 1.5, BRISK = 1.95, STEP = .62, HOME_CALL = 20, SKIP = 4;   /* metres a second, walking and in a hurry (nobody runs here); a step of hers; metres from home when Ivo calls; seconds of Y */

  /* ============================ what is said and heard ============================ */
  /* folder, file, seconds, where the voice ends, loudness (LUFS), who, the caption, the words that come late, and when. The rows are docs/scripts/.../README.md's */
  const her = 'Lisuna', V = (f, n, len, end, lufs, who, cap, late, at) => ({ row: [f, n, 4, len, end, lufs, cap || n], n, len, end, who: who || '', cap: cap || '', late: late || '', at: at || 0 });
  const L = R.lines = {
    1: V('lisuna', 'lisuna_doors_01', 5.72, 5.38, -22.5, her, 'In my language you can’t just say a thing. You have to say how you know it.'),
    2: V('lisuna', 'lisuna_doors_02', 2.59, 2.38, -21.6, her, 'The sun’s going home.', 'I saw it.', 2.04),
    3: V('lisuna', 'lisuna_doors_03', 5.56, 5.15, -25.3, her, 'There were children in this house. A ship came.', 'I was told.', 4.80),
    4: V('lisuna', 'lisuna_doors_04', 6.11, 5.83, -25.6, her, 'The people in this one came home hungry. We don’t open the door.', 'The dead told us.', 5.37),
    5: V('lisuna', 'lisuna_doors_05', 3.24, 2.99, -25.3, her, 'Two knocks. It means I’m here.'),
    6: V('lisuna', 'lisuna_doors_06', 1.15, .91, -27.8, her, 'Aulinai?'),
    7: V('lisuna', 'lisuna_doors_07', 6.53, 6.27, -24.1, her, 'It’s my birthday today. You’re missing it.'),
    8: V('lisuna', 'lisuna_doors_08', 3.63, 3.31, -25.7, her, 'She isn’t coming back.', 'I worked it out.', 2.98),
    9: V('lisuna', 'lisuna_doors_09', 6.69, 6.45, -20.6, her, 'I’m eighteen today. My mother is burning the bread.', 'I saw it.', 6.08),
    10: V('lisuna', 'lisuna_doors_10', 1.80, 1.57, -22.8, her, 'No. Don’t open that one.'),
    11: V('lisuna', 'lisuna_doors_11', 3.71, 3.48, -25.4, her, 'I still knock when I pass her house.'),
    12: V('lisuna', 'lisuna_doors_12', 2.51, 2.25, -21.4, her, 'Two. Never three.'),
    13: V('lisuna', 'lisuna_doors_13', 1.88, 1.67, -17.8, her, 'My mother’s waiting.'),
    ivo: V('ivo', 'ivo_doors_01', 4.05, 3.77, -17.5, 'Ivo', 'Ralena! Your bread is burning!'),
    ralena: V('ralena-ptsd', 'ralena_doors_01', 1.49, 1.18, -16.3, 'Ralena', 'It is not! I’m looking right at it!'),
    walk: V('lisuna', 'lisuna_doors_walk', 7.00, 7.0, -25.8), listen: V('lisuna', 'lisuna_doors_listen', 3.79, 3.79, -35.6), ivoLaugh: V('ivo', 'ivo_doors_laugh', 5.41, 5.41, -19.2),
    ashaLaugh: V('asha', 'asha_doors_laugh', 4.44, 4.44, -23.5), laugh: V('lisuna', 'lisuna_doors_laugh', 3.79, 3.79, -24.4), hum: V('asha', 'asha_doors_hum', 24.61, 24.2, -24.5) };
  const INSIDE = new Set([L.ivo, L.ralena, L.ivoLaugh, L.ashaLaugh, L.hum]), AIMED = -23;   /* the script's own level for her lines */
  const LINE3 = 17.0;   /* where the third line of the harvest song begins in Asha's take: every line of it lasts about seven and a half seconds */
  const RAW = () => HH.supperVoice16 && HH.supperVoice16.raw, fetchAll = (...k) => { const r = RAW(); if (r) for (const q of k) r.load(L[q].row); };
  const running = () => typeof AC !== 'undefined' && !!AC && AC.state === 'running' && typeof master !== 'undefined' && !!master && S.volume > 0 && !document.hidden;
  const PAN = {}, DOORWAY = { x: 0, y: 0, z: 0 };
  /* what plays now: a few places used again. in: heard through the wall of the house, clearer the nearer she comes to its open door */
  const VOX = []; for (let i = 0; i < 6; i++) VOX.push({ q: null, t: 0, src: null, g: null, lp: null, p: null, at: 0, cut: 0, k: 1 });
  function node(v, off) {
    const r = RAW(), b = r && r.buffer(v.q.row); if (!b || !running()) return false; const src = AC.createBufferSource(), g = AC.createGain(), p = typeof AC.createStereoPanner === 'function' ? AC.createStereoPanner() : null, inside = INSIDE.has(v.q);
    src.buffer = b; g.gain.value = 0; src.connect(g); let out = g; if (inside && AC.createBiquadFilter) { v.lp = AC.createBiquadFilter(); v.lp.type = 'lowpass'; v.lp.Q.value = .4; g.connect(v.lp); out = v.lp; } else v.lp = null; if (p) { out.connect(p); out = p; } out.outside16 = !inside; out.dry16 = inside; out.connect(master);
    v.src = src; v.g = g; v.p = p; v.at = AC.currentTime - off; v.ended = false; src.onended = () => { v.ended = true; try { src.disconnect(); g.disconnect(); v.lp && v.lp.disconnect(); p && p.disconnect(); } catch (_) {} }; level(v, true); src.start(0, max(0, off)); return true;
  }
  const own = q => 10 ** (cl((AIMED - q.row[5]) * .6, -5, 5) / 20) * .95;
  function level(v, now) {   /* how loud, how clear and from where */
    if (!v.g) return; let k = own(v.q) * v.k, pan = 0; if (v.q === L.listen) k = .95;
    if (INSIDE.has(v.q)) { islandPan16(PAN, DOORWAY.x - camEx, DOORWAY.y - camEy, DOORWAY.z - camEz, mView[0], mView[8], 13); const d = hypot(P.x - DOORWAY.x, P.z - DOORWAY.z), open = 1 - sm(2.5, 15, d); k *= max(.16, PAN.level) * (black.want ? .8 : 1); pan = black.want ? 0 : PAN.pan * .8; if (v.lp) v.lp.frequency.setTargetAtTime(black.want ? 5200 : 620 + 6800 * open * open, AC.currentTime, now ? .001 : .12); }
    if (now) { v.g.gain.value = k; if (v.p) v.p.pan.value = pan; } else { v.g.gain.setTargetAtTime(k, AC.currentTime, .09); if (v.p) v.p.pan.setTargetAtTime(pan, AC.currentTime, .09); }
  }
  function play(q, k) { let v = VOX.find(x => !x.q) || VOX[0]; stop(v, .1); v.q = q; v.t = 0; v.k = k || 1; v.src = v.g = null; v.ended = false; const r = RAW(); if (r) r.load(q.row); R.heard.push(q.n); return v; }
  function stop(v, sec) { if (v.src && !v.ended) try { v.g.gain.cancelScheduledValues(AC.currentTime); v.g.gain.setTargetAtTime(0, AC.currentTime, max(.01, sec / 3)); v.src.stop(AC.currentTime + sec + .04); } catch (_) {} v.q = v.src = v.g = null; }
  let hid = false; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = true; });
  let acc = 0;
  function voices(dt) {
    acc += dt; const lv = acc > .1; if (lv) acc = 0;
    for (const v of VOX) { if (!v.q) continue; v.t += dt; if (v.t >= v.q.len) { v.q = v.src = v.g = null; continue; }
      if (hid && v.src && !v.ended) { try { v.src.stop(); } catch (_) {} v.src = v.g = null; }   /* the tab was away: the sound went on without her. It is taken up again where the picture is */
      if (!v.src && !v.ended && v.t < v.q.end - .1) node(v, v.t > .5 ? v.t : 0); else if (lv && v.src && !v.ended) level(v); }
    hid = false;
  }

  /* ============================ the words on the picture ============================ */
  const U = { root: null, el: null, who: null, say: null, late: null, knock: null, skip: null, black: null, title: null, slit: null };
  { const st = document.createElement('style'); st.id = 'doors16css'; st.textContent = `#doors16{position:absolute;inset:0;z-index:4;pointer-events:none;color:#fff7e5;text-shadow:0 2px 5px #000,0 0 8px #000}
#doors16 output{position:absolute;bottom:max(4.5%,14px,env(safe-area-inset-bottom));left:7%;width:86%;text-align:center;font:clamp(15px,2.1vw,24px)/1.28 Georgia,serif;opacity:0;transition:opacity .16s}#doors16 output.on{opacity:1}
#doors16.ask output{bottom:max(15%,66px)}
#doors16 small{display:block;font:600 10.5px system-ui;letter-spacing:.17em;text-transform:uppercase;color:#f3c590;margin-bottom:.28em}
#doors16 em{font-style:normal;color:#e39a45;opacity:0;transition:opacity .12s}#doors16 em.on{opacity:1}
#doors16 button{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#150e09bb;border:1px solid #c9b19370;color:inherit;font:15px Georgia,serif;white-space:nowrap;padding:10px 20px;border-radius:5px;pointer-events:auto;touch-action:none;animation:doors16 .5s ease both}
#doors16 b{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));font:600 12px system-ui;letter-spacing:.06em;padding:8px 12px;border-radius:5px;background:#150e0999;border:1px solid #c9b19355;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .6s;overflow:hidden}
#doors16 b.on{opacity:.55}#doors16 b.go{opacity:1}#doors16 b::after{content:'';position:absolute;left:0;bottom:0;height:3px;width:var(--p,0%);background:#f3c590}
#doors16 .slit{position:absolute;inset:-4%;filter:blur(1.1vw);display:none}#doors16 .slit i{position:absolute;top:0;bottom:0;background:linear-gradient(90deg,#040303,#0a0807 86%,#16110d)}#doors16 .slit i:first-child{left:0;width:41.5%;clip-path:polygon(0 0,97% 0,99% 22%,96.5% 41%,98.5% 63%,97% 82%,100% 100%,0 100%)}#doors16 .slit i:last-child{right:0;width:42.5%;transform:scaleX(-1);clip-path:polygon(0 0,99% 0,97% 18%,98.5% 37%,100% 58%,97.5% 77%,98% 100%,0 100%)}
#black16{position:absolute;inset:0;z-index:6;background:#000;opacity:0;pointer-events:none;display:grid;place-content:center;text-align:left}
#black16 div{opacity:0;transition:opacity 1.3s ease}#black16 div.on{opacity:1}
#black16 strong{display:block;font:italic 400 min(15vh,13vw)/1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.022em;padding:.04em .1em .1em 0;color:#eccf96;background:linear-gradient(178deg,#f7e6bd 18%,#eac98b 52%,#c99a58 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
#black16 span{display:block;font:italic 400 max(14px,min(4.4vh,4vw))/1.1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.02em;margin:.2em 0 0 min(5vh,4.6vw);color:#f2e3c3}@keyframes doors16{from{opacity:0}}`; document.head.appendChild(st); }
  function ui(root) {
    U.root = root; const el = U.el = document.createElement('aside'); el.id = 'doors16'; el.innerHTML = '<div class="slit"><i></i><i></i></div><output aria-live="polite"><small></small><span></span> <em></em></output><button hidden></button><b></b>';
    U.out = el.querySelector('output'); U.who = el.querySelector('small'); U.say = el.querySelector('span'); U.late = el.querySelector('em'); U.knock = el.querySelector('button'); U.skip = el.querySelector('b'); U.slit = el.querySelector('.slit');
    U.black = document.createElement('div'); U.black.id = 'black16'; U.black.innerHTML = '<div><strong>Esmaru</strong><span>Those Who Come Home</span></div>'; U.title = U.black.firstChild; root.append(el, U.black);
    U.knock.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); IN.tap = true; }; const up = () => { IN.hold = false; }; U.skip.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); IN.hold = true; try { U.skip.setPointerCapture(e.pointerId); } catch (_) {} }; U.skip.onpointerup = U.skip.onpointercancel = U.skip.onlostpointercapture = up;
    root.addEventListener('pointerdown', touchDoor); root.addEventListener('pointerup', touchDoor);
  }
  /* a tap on the door is a knock: the stick on the glass keeps its own touches. While the word is there the finger counts as it comes down; before that (she is still coming up the last steps) and after it (a third knock) only
     a short tap does, or the thumb that looks about would knock too. On a controller both have always counted */
  const TAP = { id: null, t: 0, x: 0, y: 0 };
  function touchDoor(e) {
    if (e.type === 'pointerdown') { if (IN.wants) { IN.tap = true; TAP.id = null; } else { TAP.id = e.pointerId; TAP.t = performance.now(); TAP.x = e.clientX; TAP.y = e.clientY; } return; }
    if (e.pointerId !== TAP.id) return; TAP.id = null; if (R.state === 'DOOR' && performance.now() - TAP.t < 300 && hypot(e.clientX - TAP.x, e.clientY - TAP.y) < 14) IN.tap = true;
  }
  function show(q) { U.who.textContent = q.who; U.say.textContent = q.cap; U.late.textContent = q.late; U.late.className = ''; U.out.className = 'on'; }
  const pad = () => PAD.on || !navigator.maxTouchPoints, prompt = on => { IN.wants = !!on; if (U.knock.hidden === !!on) { U.knock.hidden = !on; U.el.className = on ? 'ask' : ''; if (on) U.knock.textContent = PAD.on ? 'X · Knock' : navigator.maxTouchPoints ? 'Knock' : 'X · Knock'; } };

  /* one line at a time */
  let cur = null, curT = 0, curV = null, shown = false;
  function say(k) { hush(.12); const q = L[k]; cur = q; curT = 0; shown = true; curV = play(q); show(q); R.said.push(k); return q; }
  function hush(sec) { if (!cur) return; if (curV && curV.q === cur) stop(curV, sec); cur = null; U.out.className = ''; }
  function speech(dt) { if (!cur) return; curT += dt; if (cur.late && curT >= cur.at && !U.late.className) { U.late.className = 'on'; R.late.push([cur.n, +curT.toFixed(3)]); } const o = curT >= cur.len; if (shown && (o || curT > cur.end + .3)) { shown = false; U.out.className = ''; } if (o) cur = null; }

  /* ============================ the player's hands ============================ */
  const IN = { x: 0, y: 0, push: 0, off: 0, knock: false, was: false, tap: false, wants: false, hold: false, touch: false, y4: 0, seenSkip: 0 };
  const dz = v => abs(v || 0) < .18 ? 0 : v, down = (h, ...k) => k.some(q => h.has(q));
  function input(dt, b, held, ax) {
    IN.x = cl(dz(ax && ax[0]) + (down(held, 'KeyD') ? 1 : 0) - (down(held, 'KeyA') ? 1 : 0), -1, 1); IN.y = cl(-dz(ax && ax[1]) + (down(held, 'KeyW', 'ArrowUp') || b[12] ? 1 : 0) - (down(held, 'KeyS', 'ArrowDown') ? 1 : 0), -1, 1); if (trail && trail.finger16) IN.y = 1; IN.push = min(1, hypot(IN.x, IN.y));
    IN.touch = !PAD.on && navigator.maxTouchPoints > 0; const x = !!b[2] || down(held, 'KeyX', 'Enter'); IN.knock = x && !IN.was || IN.tap; IN.was = x; IN.tap = false; IN.off = IN.push > .5 && IN.y < .6 ? IN.off + dt : 0;
    /* hold Y: straight to the title and supper, as the film was skipped */
    const y = !!b[3] || down(held, 'KeyE') || IN.hold; IN.y4 = y ? IN.y4 + dt : 0; IN.seenSkip += dt; const on = R.state !== 'TITLE' && (y || IN.seenSkip > 5 && (IN.seenSkip < 12 || IN.touch));   /* not at the seam: a sign that comes up there says where the film ended */
    U.skip.className = on && y && IN.y4 > .15 ? 'go' : on ? 'on' : ''; if (!U.skip.textContent) U.skip.textContent = IN.touch ? 'Hold · Skip to supper' : 'Hold Y · Skip to supper'; const p = min(100, IN.y4 / SKIP * 100) | 0; if (p !== IN.p) { IN.p = p; U.skip.style.setProperty('--p', p + '%'); }
    if (IN.y4 >= SKIP && !R.skipped && R.state !== 'TITLE') { R.skipped = true; hush(.2); beats = title(true); }
  }

  /* ============================ where she is ============================ */
  let way = [], N = 0, I = [0, 0, 0], T = { x: 0, z: 0 }, H = null, home = null, trail = null, walked = 0, lx = 0, lz = 0, far = 0, island = null, story = null, mem = null, done = null, meal = null;
  function place() {
    let b = 1e9, k = R.at; const from = far > 5 ? 0 : max(0, R.at - 6), to = far > 5 ? N : min(N, R.at + 10); for (let i = from; i < to; i++) { const q = way[i], d = (q.x - P.x) ** 2 + (q.z - P.z) ** 2; if (d <= b) { b = d; k = i; } } R.at = k; far = Math.sqrt(b);
    const d = hypot(P.x - lx, P.z - lz); if (d < 1) walked += d; lx = P.x; lz = P.z;
  }
  const AWAY = i => hypot(P.x - way[i].x, P.z - way[i].z), near = (x, z) => hypot(P.x - x, P.z - z), left = () => N - 1 - R.at;
  /* she goes somewhere by herself: the same legs and ground as when the player walks her */
  const LEAD = { k: 0, yaw: 0 }; let leading = false, cap = CAP;
  const turn = (to, dt, rate) => { P.yaw += cl(wrap(to - P.yaw) * 5, -(rate || 2.6), rate || 2.6) * dt; };
  let DT = .016;
  function* go(pts, v, tol) {   /* pts: x, z, x, z ... */
    leading = true; for (let i = 0; i < pts.length; i += 2) { const x = pts[i], z = pts[i + 1], last = i + 2 >= pts.length; let t = 0, best = 1e9, still = 0;
      for (;;) { const d = near(x, z); if (d < (last ? tol || .12 : .5)) break; t += DT; if (d < best - .02) { best = d; still = 0; } else still += DT; if (still > 1.4 || t > 14) break; const a = atan2(-(x - P.x), -(z - P.z)), off = abs(wrap(a - P.yaw)); LEAD.yaw = P.yaw + cl(wrap(a - P.yaw) * 5, -2.6, 2.6) * DT; LEAD.k = off > 1.7 ? .02 : off > .8 ? .15 : 1; /* she turns on her feet before she walks: walking while she turned took her round in an arc, against the foot of the wall and up on it (29 Dec) */ cap = min(v, off > 1 ? .5 : 9, last ? max(.32, d * 1.7) : 9); yield; } }
    leading = false; cap = CAP;
  }
  /* The player only says go: as long as the stick is held forward, more or less, she keeps to the path, round every corner of it (on some islands it doubles back where the ground steps down, and a stick held forward took her
     straight on into the bushes). Aside, back, or in her own eyes she goes wherever she likes */
  let slow = 0; const films = () => HH.shots16 && HH.shots16.wanted(), keeps = () => R.view ? true : films() && IN.y > .55 && abs(IN.x) < .5 && far < 2.6;
  /* the film ends in the middle of a step, and she goes on walking: for GOES seconds, or until the player's own thumb is there. Without this she stood still for as long as it took somebody to see that she was theirs */
  const GOES = 5; let goes = 0;
  function along(dt, auto) {
    const push = auto || IN.push;
    const back = R.view && IN.y < -.4; slow = push > .3 && hypot(P.vx, P.vz) < .25 ? slow + dt : max(0, slow - dt * 2); let i = R.at; const d0 = slow > .7 ? .7 : 1.5; while (back ? i > 0 : i < N - 1) { i += back ? -1 : 1; if (near(way[i].x, way[i].z) > d0) break; }
    const q = way[i], a = atan2(-(q.x - P.x), -(q.z - P.z)), off = abs(wrap(a - P.yaw)); LEAD.k = push > .12 ? push * (off > 1.2 ? .45 : 1) : 0; LEAD.yaw = LEAD.k ? P.yaw + cl(wrap(a - P.yaw) * 5, -2.6, 2.6) * dt : P.yaw;
  }
  const still = on => { if (trail) trail.freeze = on; };

  /* ============================ her body ============================ */
  /* what she does over the walk: where her head turns, how far she leans, where her right hand is. Each goes to where it is wanted like something with weight */
  const B = { look: 0, lookTo: 0, nod: 0, nodTo: 0, lean: 0, leanTo: 0, near: 0, nearTo: 0, twist: 0, sec: .5, uid: null };
  const HAND = { k: 0, to: 0, mode: '', x: 0, y: 0, z: 0, hit: 9, soft: 1, o: { roll: 0, out: .25, wrist: 0 }, f: 0, fTo: 0, from: 'limp', shape: 'fist', stopT: 9 };
  let gaze = null;   /* a place she looks at, or null */
  function body(dt) {
    let y = 0, p = 0; if (gaze) { const a = atan2(-(gaze.x - P.x), -(gaze.z - P.z)); y = cl(wrap(a - P.yaw), -1.32, 1.32); p = gaze.p || 0; } B.lookTo = y; B.nodTo = p; const f = 1 - exp(-dt * 3.6 / B.sec), g = 1 - exp(-dt * 2.6);
    B.look += (B.lookTo - B.look) * f; B.nod += (B.nodTo - B.nod) * f; B.lean += (B.leanTo - B.lean) * g; B.near += (B.nearTo - B.near) * g; HAND.k += (HAND.to - HAND.k) * (1 - exp(-dt * (HAND.to > HAND.k ? 6.5 : 3.4))); if (HAND.k < .004 && !HAND.to) HAND.k = 0; HAND.f += (HAND.fTo - HAND.f) * (1 - exp(-dt * 5)); HAND.hit += dt; HAND.stopT += dt;
  }
  HH.on('poseBones:pose', (A, Q, dn, o) => {
    if (!R.live || !o || !dn || dn.uid !== B.uid) return; const l = B.lean; A.H1[1] += B.look * .74; A.T1[1] += B.look * .22; A.H1[0] += B.nod - l * .28; A.T1[0] -= l;
  }, { id: 'poseBones:pose@doors16', owner: 'claudeA', order: 9450 });
  /* her knuckles on Aulinai's boards: up beside the dents, forward, and back. t: seconds since the knock was asked for; it sounds when they touch */
  const TOUCH = .085; const swing = t => t < TOUCH ? 1 - (t / TOUCH) ** 2 : t < TOUCH + .045 ? 0 : sm(TOUCH + .045, TOUCH + .26, t) * .8;
  function hands(me) {
    if (!(HAND.k > 0) || !HH.reach16) return; const d = me.dna; let x = HAND.x, y = HAND.y, z = HAND.z;
    if (HAND.mode === 'knock') { const s = HAND.hit < .5 ? swing(HAND.hit) : .8 + .2 * sm(.5, 1.1, HAND.hit), stopS = HAND.stopT < 1.4 ? .55 * sin(PI * cl(HAND.stopT / 1.4, 0, 1)) : 0; z += .050 + (s - stopS * s) * .15 * (HAND.soft < 1 ? .6 : 1); y -= .014 * s; HAND.o.roll = -.9; HAND.o.out = -.2; HAND.o.wrist = -.05 + .30 * s; }   /* the wrist is cocked back, and flicks: that is what knocks */
    else if (HAND.mode === 'flat') { z += .012; HAND.o.roll = -.5; HAND.o.out = 0; HAND.o.wrist = .8; } else if (HAND.mode === 'reach') { HAND.o.roll = -.4; HAND.o.out = .05; HAND.o.wrist = .5; }
    else if (HAND.mode === 'wipe') { const m = HH.reach16.of(d); if (m) { const u = HAND.wipe, a = P.yaw, fx = -sin(a), fz = -cos(a); x = m[44] + fx * .115 + cos(a) * (.075 - .13 * u); z = m[46] + fz * .115 - sin(a) * (.075 - .13 * u); y = m[45] + .055 + .012 * sin(u * PI); } HAND.o.roll = -1.2; HAND.o.out = .55; HAND.o.wrist = .35; }
    HH.reach16.hand(d, 1, x, y, z, sm(0, 1, HAND.k), HAND.o); if (HAND.f > .01 || HAND.k > .02) HH.reach16.fingers(d, 1, 'limp', HAND.shape, cl(HAND.f, 0, 1));
  }
  function knock(soft) { HAND.hit = 0; HAND.soft = soft ? .5 : 1; K.ask = true; }
  const K = { n: 0, ask: false, last: -9, t: [0, 0, 0], early: 0, press: [0, 0] };
  function hits() {   /* the sound, on the picture in which her knuckles touch the wood */
    if (!K.ask || HAND.hit < TOUCH) return; K.ask = false; K.t[K.n++] = R.t - (HAND.hit - TOUCH); K.last = R.t; R.knocks.push(+K.t[K.n - 1].toFixed(3)); const q = { x: HAND.x, y: HAND.y, z: HAND.z }; try { HAND.soft < 1 && typeof fxO === 'function' ? island.mix.hit({ x: q.x, y: q.y, z: q.z + 6 }) : island.mix.hit(q); } catch (_) {} if (PAD.on && S.haptics !== false) try { rumble(.28 * HAND.soft, .5 * HAND.soft, 45); } catch (_) {} else if (navigator.vibrate && S.haptics !== false) try { navigator.vibrate(12); } catch (_) {}
  }

  /* ============================ the shore, the wind and the goats ============================ */
  /* loops from the game's own beds, through elements an iPhone has already let play. Their levels are set ten times a second */
  const AIR = [['surf-shingle', .085], ['wind-trees', .10], ['goats', .075]].map(([n, v]) => ({ n, v, p: null, k: 0, to: 1 })); let airT = 0, hold = 1;
  function air(dt) {
    airT += dt; if (airT < .1) return; const e = airT; airT = 0; if (R.live && HH.walkHome16) HH.walkHome16.noMusic(e); if (typeof MUSICPOOL16 === 'undefined' || !running()) return;
    for (const a of AIR) { if (!a.p) { if (!R.live || !a.to) continue; a.p = MUSICPOOL16.take('audio/amb/' + a.n + '.mp3', true); } if (a.p.a.paused) MUSICPOOL16.play(a.p); const want = S.soundscape === false ? 0 : a.to * a.v * hold * (R.view === 'slit' ? .35 : 1) * (black.want ? 0 : 1); a.k += (want - a.k) * (1 - exp(-e * (want < a.k ? 3.4 : 1.1))); if (a.p.g) a.p.g.gain.value = a.k; else a.p.a.volume = cl(a.k * S.volume, 0, 1); }
  }
  function airOff() { for (const a of AIR) { const p = a.p; a.p = null; a.k = 0; a.to = 1; if (!p) continue; try { if (p.g) p.g.gain.setTargetAtTime(0, AC.currentTime, .25); else p.a.volume = 0; } catch (_) {} setTimeout(() => MUSICPOOL16.give(p), 1600); } }

  /* ============================ the pictures ============================ */
  /* Between these the walk is filmed from behind her like the rest of it (HH.shots16, plan doors16). In her own eyes only the slit is a picture of its own */
  const CAM = { x: 0, y: 0, z: 0, fov: 40 }, AIM = { x: 0, y: 0, z: 0 }; let viewT = 0, anew = false;
  const view = n => { if (R.view !== n) { R.view = n; anew = !n; viewT = 0; U.slit.style.display = n === 'slit' ? 'block' : 'none'; } };
  const COLD = [.34, .52, 1];
  /* From beside her own door, back at her as she comes: only from where nothing stands between (the old dragon tree by the door hid her altogether on one island). Without such a place she is simply followed */
  const LIT = { ok: false, x: 0, y: 0, z: 0 }, BOLE = { dragonold: 1.7, drago: 1.0 };
  function litPlace() {
    LIT.ok = false; let best = 0; const g = home.y + 1.01, a = [], b = [];
    for (const dx of [1.7, -1.7, 1.15, -1.15, 2.6, -2.6]) for (const dz of [5.7, 6.6, 7.6]) for (const up of [1.12, 1.42]) {
      const x = home.cx + dx, z = home.cz + dz, y = max(g, c117Gy(x, z)) + up; if (cameraBlocked104(x, y, z, .28)) continue; let n = 0, seen = 0, d = 0;
      for (let i = N - 7; i <= N - 3; i++) { const q = way[max(0, i)], gy = c117Gy(q.x, q.z); n++; const L = hypot(q.x - x, q.z - z); if (i === N - 3) d = L; if (L < 1.7) { seen = -9; break; } a[0] = x; a[1] = y; a[2] = z; b[0] = q.x; b[1] = gy + 1.2; b[2] = q.z; if (!los105(a, b)) continue; b[1] = gy + .5; if (!los105(a, b)) continue;
        let free = true; for (const t of treeCanopies) { if (abs(t.x - x) > 14 || abs(t.z - z) > 14) continue; const u = cl(((t.x - x) * (q.x - x) + (t.z - z) * (q.z - z)) / (L * L), 0, 1); if (hypot(x + (q.x - x) * u - t.x, z + (q.z - z) * u - t.z) < (BOLE[t.sp] || .5)) { free = false; break; } } if (free) seen++; }
      const w = seen === n ? 10 - abs(d - 2.8) : 0; if (w > best) { best = w; LIT.ok = true; LIT.x = x; LIT.y = y; LIT.z = z; }
    }
  }
  function lens(h) {
    const drift = S.reduce ? 0 : min(1, viewT / 6), G = H && H.y + 1.01, dir = way[cl(I[2] + 5, 0, N - 1)].x > (H ? H.cx : 0) ? 1 : -1;
    switch (R.view) {
      case 'ruin': { const q = D.H[0], G = D.goat(q), e = G.x > q.cx ? 1 : -1; CAM.x = q.cx + e * (.16 + drift * .03); CAM.y = G.y + .15; CAM.z = G.z - .98; AIM.x = G.x - e * .20; AIM.y = G.y + .10; AIM.z = G.z + .1; CAM.fov = 38; break; }   /* from the doorway: the goat a child made, near, and Lisuna going by behind it */
      case 'tied': { const q = D.H[1]; CAM.x = q.cx + (P.x - q.cx) * .72; CAM.z = P.z + 2.25; CAM.y = max(c117Gy(CAM.x, CAM.z), c117Gy(P.x, P.z)) + 1.05; AIM.x = q.cx + (P.x - q.cx) * .45; AIM.y = q.y + 1.01 + .72; AIM.z = q.cz + 4.4; CAM.fov = 43; break; }
      case 'door': CAM.x = H.cx + .50 - drift * .05; CAM.y = G + 1.32; CAM.z = H.cz + 5.62 - drift * .10; AIM.x = H.cx + .05; AIM.y = G + 1.00; AIM.z = H.cz + 4.36; CAM.fov = 38; break;
      case 'wait': CAM.x = H.cx + 1.12; CAM.y = G + 1.10; CAM.z = H.cz + 5.72 - drift * .12; AIM.x = H.cx - .02; AIM.y = G + 1.06; AIM.z = H.cz + 4.62; CAM.fov = 34; break;
      case 'path': CAM.x = H.cx - 1.05 * dir; CAM.y = G + 1.16; CAM.z = H.cz + 7.9; AIM.x = H.cx + .02; AIM.y = G + .92; AIM.z = H.cz + 4.6; CAM.fov = 36; break;
      case 'slit': CAM.x = H.cx - .01; CAM.y = G + 1.02; CAM.z = H.cz + 4.44; AIM.x = H.cx + .05 * dir; AIM.y = G + .84; AIM.z = H.cz + 9; CAM.fov = 34; break;
      case 'lit': CAM.x = LIT.x; CAM.y = LIT.y; CAM.z = LIT.z; AIM.x = P.x + (home.cx - P.x) * .16; AIM.y = c117Gy(P.x, P.z) + .86; AIM.z = P.z + (home.cz + 5 - P.z) * .16; CAM.fov = 40; break;
      case 'edge': CAM.x = home.cx + .78 - drift * .06; CAM.y = home.y + 1.01 + 1.14; CAM.z = home.cz + 8.75 - drift * .16; AIM.x = home.cx - .04; AIM.y = home.y + 1.01 + .98; AIM.z = home.cz + 4.6; CAM.fov = 38; break;
      default: return false;
    }
    try { HH.shots16.rest(); const asp = cv.width / max(1, cv.height); trail.lens16 = (CAM.fov + (asp < 1 ? 13 : 0)) * RAD / camFovY(asp); } catch (_) {}
    h.camera(CAM.x, CAM.y, CAM.z, AIM); return true;
  }
  const WARM = [1, .56, .24], FIRE = { x: 0, y: 0, z: 0 };
  /* Ralena at the fire with her bread, Ivo cross-legged beside it, Asha with something to put down, humming. They stay out of the village's own streets the whole way */
  const KIN = [['Mira Vale', .10, -.78, PI, 'kneel'], ['Ivo Reed', 1.05, -.05, PI * .56, 'supper16'], ['Asha Wren', -1.0, -.10, -PI * .5, 'watch'], ['Dara Wren', 1.2, -1.35, PI * .85, 'watch']];
  /* it is supper time: nobody is out. Looked through once a second */
  const OUT = []; let outT = -9;
  function indoors() { if (R.t - outT > 1 || R.t < outT) { outT = R.t; let n = 0; for (const e of ents) if (e.type === 'villager' || e.type === 'reeve') OUT[n++] = e; OUT.length = n; } for (let i = 0; i < OUT.length; i++) C117.hid.push(OUT[i]); }
  function family() {
    indoors();
    const d = near(home.cx, home.cz), t = R.t; if (d > 30 || R.view === 'slit') return;
    const fl = S.reduce ? 1 : 1 + .06 * sin(t * 9.1) + .04 * sin(t * 23.7); if (typeof ROOM16 !== 'undefined') ROOM16.mine = performance.now();
    for (let i = 0; i < KIN.length; i++) { const k = KIN[i]; let x = FIRE.x + k[1], z = FIRE.z + k[2], a = k[3]; if (i === 2) { const u = sin(t * .37), m = sm(-.6, .6, u); x += m * .5 - .1; z -= m * .45; a += (m - .5) * 1.2; } c117Cast(k[0], x, FIRE.y, z, a, k[4], { k: 0, talk: i === 1 && cur === L.ivo || i === 0 && cur === L.ralena, look: .16 * sin(t * .5 + i * 2) }); }
    c117Light(FIRE.x, FIRE.y + .42, FIRE.z, 4.6, WARM, .85 * fl, true); c117Light(home.cx, home.y + 1.95, home.cz + 5.05, 5.2, WARM, .95 * fl * (1 - .12 * max(0, sin(t * .37 + .4))), true);
  }
  function cast(h) {
    const c = C117.cast; let me = null; for (let i = c.length - 1; i >= 0; i--) if (c[i].who === 'Lisuna') { me = c[i]; break; } if (!me) return; B.uid = me.dna.uid; if (HH.reach16) HH.reach16.watch(me.dna);
    if (R.state === 'DOOR' || R.state === 'SLIT') c117Light(H.cx + 1.3, H.y + 3.1, H.cz + 6.6, 4.6, COLD, .38, false);   /* the blue of the evening in the shade before her door */
    if (B.near > .001) me.z -= B.near; if (cur && cur.who === her) me.talk = curT < cur.end; family(); const wants = HH.shots16 ? HH.shots16.wanted() : true; if (R.view && (R.view === 'slit' || wants && !R.skipped) && lens(h)) me.eyes16 = false; if (B.near > .1 && me.eyes16) return; hands(me);
  }

  /* ============================ the black, and the name ============================ */
  const black = { a: 0, want: 0, sec: .9 };
  function dark(dt) { const s = dt / black.sec; black.a = cl(black.a + (black.want ? s : -s), 0, 1); const v = sm(0, 1, black.a).toFixed(3); if (v !== black.v) { black.v = v; U.black.style.opacity = v; } }

  /* ============================ the beats ============================ */
  /* one after the other, a step a picture: each yield is one picture */
  function* rest(s) { let t = 0; while (t < s) { t += DT; yield; } }
  function* line(k) { while (cur) yield; const q = say(k); while (cur === q) yield; return curT >= q.len - .2; }
  const state = s => { R.state = s; R.log.push([s, +R.t.toFixed(2), R.at]); };
  R.log = [];
  const SUN = { x: -900, z: 0, p: .02 }, AT = { x: 0, z: 0, p: 0 }, lookAt = (x, z, p, sec) => { AT.x = x; AT.z = z; AT.p = p || 0; gaze = AT; B.sec = sec || .55; }, lookOff = sec => { gaze = null; B.sec = sec || .7; };
  function* beatsOf() {
    if (R.from < 1) yield* first(); if (R.from < 2) yield* ruin(); if (R.from < 3) yield* tied(); if (R.from < 4) yield* atHers(); yield* homeBeats();
  }
  R.from = 0;   /* for the tests: which door it begins at */
  function* first() {
    state('PATH'); fetchAll('walk', 1, 2, 3, 4, 10, 13); play(L.walk, .8); while (walked < STEP * .6) yield; HH.opening16?.clear(2); while (walked < STEP * 6) yield;   /* the song of the way home (055zzzzzzzt) is gone before the first word */
    yield* line(1); yield* rest(.55); SUN.z = P.z; gaze = SUN; B.sec = .6; yield* rest(.35); yield* line(2); lookOff();
  }
  /* a line said on the way past a house, and the house's own picture for as long as she is before its door */
  function* passing(h, name, i) {
    const q = cur; for (let t = 0, had = false; cur === q || R.view; t += DT) { const x = abs(P.x - h.cx); if (!R.view && !had && t < 4 && x < 2.4 && AWAY(i) < 3 && IN.push > .3) { had = true; view(name); } else if (R.view && (x > 2.6 || viewT > 5 || SIDE.reach > 0 || IN.x * IN.x > .4)) view(''); yield; }
  }
  function* ruin() {
    while (R.at < I[0] - 4) yield; state('RUIN'); fetchAll(5, 'listen', 6, 7, 8, 11, 12); while (R.at < I[0] - 3) yield; lookAt(D.H[0].cx, D.H[0].cz, -.02); say(3); yield* passing(D.H[0], 'ruin', I[0]); yield* rest(.2); lookOff();
  }
  function* tied() {
    while (R.at < I[1] - 6) yield; state('TIED'); AIR[1].to = AIR[2].to = 0; while (R.at < I[1] - 3) yield; lookAt(D.H[1].cx, D.H[1].cz, -.02); say(4); yield* passing(D.H[1], 'tied', I[1]); lookOff(); while (R.at < I[1] + 3) yield; AIR[1].to = .7;
    while (R.at < I[2] - 1.5) yield;
  }
  /* she isn't asked: her feet go up to it. The player may walk her away again, and then she turns round */
  const LEFT = { v: false };
  const early = () => { if (K.early < 2) K.press[K.early++] = R.t; };   /* pressed while she comes up the last steps: it counts, and so does the time between two of them */
  function* come() { K.early = 0; still(false); lookAt(H.cx, H.cz + 4.4, -.04); const p = []; if (P.z > H.cz + 6.6 || abs(P.x - H.cx) > .5) p.push(H.cx - .02, H.cz + 7.1); p.push(T.x, T.z); for (const it = go(p, 1.25, .10); !it.next().done;) { if (R.view !== 'door' && P.z < H.cz + 5.5 && abs(P.x - H.cx) < .6) view('door'); if (IN.knock && R.view === 'door') early(); yield; }   /* the last steps are seen from beside the door: behind her there is no room for a lens between the stones, and it went into her eyes for two seconds */ still(true); lookOff(.4); for (let t = 0; t < .7; t += DT) { if (IN.knock) early(); turn(0, DT, 2.4); const f = min(1, DT * 7); P.x += (T.x - P.x) * f; P.z += (T.z - P.z) * f; yield; } }   /* the last hand's breadth, so that her knuckles can reach */
  const leaves = () => IN.off > .32;
  function* knocks() {   /* true: she has knocked twice */
    K.n = 0; K.ask = false; HAND.mode = 'knock'; HAND.x = H.cx + D.DENTS.x; HAND.y = H.y + 1.01 + D.DENTS.y[2]; HAND.z = H.cz + 4.36 + .022; HAND.hit = 9; HAND.to = 1; HAND.fTo = 1; HAND.shape = 'fist'; view('door'); prompt(true); IN.off = 0; let queued = K.early, pressed = K.early; K.early = 0;
    for (;;) { turn(0, DT); if (IN.knock) { queued++; if (pressed < 2) K.press[pressed++] = R.t; } if (queued && !K.ask && K.n + 0 < 2 && HAND.hit > .2 && HAND.k > .8 && (!K.n || R.t - K.t[0] > K.press[1] - K.press[0] - TOUCH)) { queued--; knock(false); } if (K.n === 1 && !K.ask && R.t - K.last > 4) knock(true); if (K.n === 2) break; if (leaves()) { if (K.n === 1 && !K.ask) knock(true); else if (!K.n && !K.ask) { prompt(false); HAND.to = 0; HAND.fTo = 0; return false; } } yield; }
    mem.gap = +cl(K.t[1] - K.t[0], .16, 4).toFixed(2); prompt(false); return true;
  }
  /* at her door every line can be walked away from; a third knock is answered once, between two lines */
  function* told(k, gap) { while (cur) { if (LEFT.v = LEFT.v || leaves()) { hush(.15); return false; } third(); yield; } const q = say(k); while (cur === q) { if (leaves()) { LEFT.v = true; hush(.15); return false; } third(); yield; } if (K.want) { K.want = false; HAND.to = 0; const w = say(12); while (cur === w) { if (leaves()) { LEFT.v = true; hush(.15); return false; } yield; } } return yield* pause(gap || 0); }
  function* pause(s) { for (let t = 0; t < s; t += DT) { if (leaves()) { LEFT.v = true; return false; } third(); yield; } return true; }
  function third() { if (!IN.knock || mem.third) return; mem.third = true; K.want = true; HAND.mode = 'knock'; HAND.to = 1; HAND.stopT = 0; }   /* the hand comes up, and stops short of the wood */
  function* atHers() {
    state('DOOR'); H = D.H[2]; for (;;) { yield* come(); if (yield* knocks()) break; still(false); view(''); yield* go([T.x, H.cz + 6.1], 1.2, .3);   /* two steps off the sill by herself: seen from behind, back is not the way it was */
      let back = false; while (!back) { const d = near(T.x, T.z); if (d < .8 && IN.push < .2) back = true; else if (d > 2.6 + STEP * 3 || R.at > I[2] + 6 || R.at < I[2] - 8) { if (!mem.back) { mem.back = true; lookAt(H.cx, H.cz + 4.4); yield* line(11); lookOff(); } back = true; } yield; } }
    const t0 = R.t; LEFT.v = false; IN.off = 0; let ok = yield* pause(.55); if (ok) { ok = yield* told(5, .35); if (!K.want) { HAND.to = 0; HAND.fTo = 0; } }
    if (ok) { hold = .5; play(L.listen); B.nodTo = .02; lookAt(H.cx + .25, H.cz + 4, .02, .8); ok = yield* pause(3.6); hold = 1; lookOff(); }
    if (ok) ok = yield* told(6, 1.9);
    if (ok) { view('wait'); B.leanTo = .46; B.nodTo = -.10; B.nearTo = max(0, P.z - H.cz - 4.36 - .33); HAND.mode = 'flat'; HAND.x = H.cx + .10; HAND.y = H.y + 1.01 + 1.12; HAND.to = 1; HAND.fTo = 1; HAND.shape = 'open'; ok = yield* pause(1.3); if (ok) ok = yield* told(7, .5); }
    hold = 1; B.leanTo = 0; B.nearTo = 0; HAND.to = 0; HAND.fTo = 0; mem.stayed = +(R.t - t0).toFixed(1); const go2 = way[min(N - 1, I[2] + 7)]; fetchAll('ivo', 'ralena', 'ivoLaugh', 'ashaLaugh', 'laugh', 9, 'hum');
    if (ok) { view('path'); lookAt(go2.x, go2.z, -.06, .8); yield* rest(1.0); yield* line(8); } else { view(''); still(false); lookAt(H.cx, H.cz + 4, 0, .5); yield* rest(.25); yield* line(8); }   /* always said: over her shoulder, if it has to be */
    lookOff(); while (ok && IN.push < .3) { third(); if (K.want) { K.want = false; view('door'); yield* rest(.5); HAND.to = 0; yield* line(12); } yield; }   /* she stays as long as the player lets her. Any push, and she goes */
    still(false);
    /* she turns away. From inside: her back, going, and then the path with nobody on it */
    if (ok) { view('path'); yield* go([H.cx + .02, H.cz + 5.55], 1.1, .16); }
    state('SLIT'); view('slit'); const p = P.z > H.cz + 6.6 ? [] : [H.cx, H.cz + 7.2]; for (let i = max(I[2] + 2, R.at + 2); i < min(N - 2, I[2] + 14); i += 2) p.push(way[i].x, way[i].z);
    { const it = go(p, 1.4, .4); let gone = 0; for (let t = 0; t < 5.5 && gone < 1.5; t += DT) { it.next(); if (t > 1 && (abs(P.x - H.cx) > .9 || P.z > H.cz + 9.5)) gone += DT; yield; } } leading = false; cap = CAP; view('');
  }
  let hum = null;
  function* homeBeats() {
    state('HOME'); mem.left = R.t; while (left() > HOME_CALL) yield; const arrive = arrival(); let here = false, t = 0, n = 0; const step = () => { if (!here) here = arrive.next().done; };
    say('ivo'); while (cur) { step(); yield; } for (t = 0; t < .12; t += DT) { step(); yield; } say('ralena'); while (cur) { step(); yield; }
    let lit = false, litAt = 0; play(L.ivoLaugh); for (t = 0; n < 4 || !here; t += DT) { if (n === 0 && t > .7) { n++; play(L.ashaLaugh); litPlace(); } if (n === 1 && t > 2.5) { n++; play(L.laugh); } if (n === 2 && t > 4.1) { n++; hum = play(L.hum, .8); } if (n === 3 && t > 6.0) { n++; } if (LIT.ok && !R.view && !lit && n > 0 && left() < 7.5 && left() > 4) { lit = true; litAt = t; view('lit'); } if (R.view === 'lit' && (t - litAt > 4.6 || left() < 3 || near(LIT.x, LIT.z) < 1.5)) view(''); again(); step(); yield; }
    /* just short of the light. She listens to them, and wipes her face before anybody can see it */
    view('edge'); yield* rest(.9); HAND.mode = 'wipe'; HAND.wipe = 0; HAND.to = 1; for (t = 0; t < 1.5; t += DT) { HAND.wipe = sm(.35, 1.25, t); again(); yield; } HAND.to = 0; yield* rest(.55); const q = say(9); while (cur === q) { again(); yield; }
    for (t = 0; ; t += DT) { again(); if (t > .25 && IN.push > .4) break; yield; }   /* the last step is the player's. If nobody takes it, the family goes on without her */
    still(false); black.sec = 1.15; black.want = 1; yield* go([home.cx, home.cz + 5.3], 1.2, .15); yield* title(false);
  }
  const again = () => { if (hum && !hum.q) { hum.wait = (hum.wait || 0) + DT; if (hum.wait > 5) { hum = play(L.hum, .8); hum.wait = 0; } } };   /* she hums while she works */
  function* arrival() { while (left() > 1.6 && near(way[N - 1].x, way[N - 1].z) > 1.3) yield; yield* go([way[N - 1].x, way[N - 1].z], 1.1, .14); still(true); for (let t = 0; t < 1.2 && abs(wrap(P.yaw)) > .02; t += DT) { turn(0, DT, 2.2); yield; } }
  function* title(skipped) {
    state('TITLE'); prompt(false); view(R.view === 'edge' ? 'edge' : ''); still(true); leading = false; mem.done = true; if (mem.gap == null) mem.gap = .34; black.want = 1; if (skipped) { black.sec = .5; for (const v of VOX) if (v.q) stop(v, .4); }
    while (black.a < 1) yield;
    try { island.checkpoint({ story: { ...story } }); } catch (e) { R.err = 'save ' + (e && e.message); }   /* in the black, where nobody can see it take its time */
    /* the end of the song: if she is still in the lines before it, it goes on to the third at her next breath */
    if (!skipped) { if (!hum || !hum.q) { hum = play(L.hum, .8); hum.t = LINE3; } else if (hum.t < LINE3 - 2.2) { const cutAt = [2.0, 4.15, 6.2, 7.87, 8.9, 10.9, 12.0, 14.0, 15.65].find(b => b > hum.t) || hum.t; while (hum.q === L.hum && hum.t < cutAt) yield; stop(hum, .25); hum = play(L.hum, .8); hum.t = LINE3 - .35; } while (hum.q === L.hum && hum.t < L.hum.end) yield; yield* rest(2.4); }
    U.title.className = 'on'; yield* rest(5); U.title.className = ''; yield* rest(1.4); for (let t = 0; t < 4 && NEXT.go && NEXT.n < 24; t += DT) yield; R.over = true;
  }
  /* The black before supper is long, and nobody can look behind it: the table is built there, everybody is dressed, and the cloth, which begins as stiff as a board in the pose it was cut in, falls into its folds
     (29 Dec 2026: the film for Jessie showed Asha's shawl standing out like a plank for the first second of the supper). First WARM16's own steps, then plain pictures for the cloth; n counts those */
  const NEXT = { go: null, done: false, el: null, n: 0 }, warmed = () => HH.warm16 ? HH.warm16.step(NEXT.el, false, false) : true, plain = () => { if (window.EsmaruPerf131 && !EsmaruPerf131.acceptFrame(performance.now())) return; NEXT.n++; HU.builds = 0; buildBudget(); render(); };
  function behind() { if (!NEXT.go || R.state !== 'TITLE' || black.a < 1) return; try { if (!NEXT.done) NEXT.done = !!NEXT.go(warmed); else NEXT.go(plain); } catch (e) { NEXT.go = null; R.err = 'next ' + (e && e.stack || e); } }
  let beats = null;

  /* ---------- beside the beats: standing still, going astray, the tied door ---------- */
  const SIDE = { still: 0, said: false, reach: 0, n: 0, back: null };
  function aside(dt) {
    const free = !leading && !(trail && trail.freeze), q = D.H[1], dx = P.x - q.cx, d = P.z - q.cz - 4.36; cap = leading ? cap : CAP;
    if (free && G16().run) cap = BRISK;
    /* the stick grows heavy towards the tied door; nothing holds her */
    if (free && abs(dx) < 3 && d > 0 && d < 3.1) { const to = cos(wrap(atan2(dx, d - .3 + .001) - P.yaw)); if (to > .3) cap *= 1 - .62 * to * (1 - sm(1.8, 3.1, d)); }
    if (free && R.state === 'TIED' && abs(dx) < .8 && d < 1.05 || SIDE.reach > 0) reaching(dt, q);
    /* on her way she remembers who waits for her: once */
    SIDE.still = free && IN.push < .15 && hypot(P.vx, P.vz) < .15 && R.state !== 'DOOR' && !cur ? SIDE.still + dt : 0;
    if (!SIDE.said && !cur && R.state !== 'DOOR' && R.state !== 'SLIT' && R.state !== 'TITLE' && !(R.state === 'HOME' && left() < HOME_CALL) && (SIDE.still > 25 || far > 12)) { SIDE.said = true; const e = way[N - 1]; lookAt(e.x, e.z, 0, .6); say(13); SIDE.look = 2.2; }
    if (SIDE.look > 0 && (SIDE.look -= dt) <= 0 && gaze === AT) lookOff();
    if (far > 27 && !SIDE.back && free) { let i = min(N - 1, R.at + 1); SIDE.back = go([way[i].x, way[i].z], CAP, 1.2); } if (SIDE.back && SIDE.back.next().done) SIDE.back = null;
  }
  const NONE = { run: false }, G16 = () => HH.gait16 || NONE;
  function reaching(dt, q) {   /* as far as the boards. The hand closes, and comes back. The second time it doesn't get so far, and she says nothing */
    if (!SIDE.reach) { if (SIDE.armed === false) return; SIDE.reach = .001; SIDE.n++; SIDE.armed = false; HAND.mode = 'reach'; HAND.shape = 'open'; HAND.f = HAND.fTo = 1; HAND.hx = cl(P.x + .12, q.cx - .4, q.cx + .4); if (SIDE.n === 1) { mem.tied = true; } }
    SIDE.reach += dt; const t = SIDE.reach, n = SIDE.n > 1 ? .55 : 1, u = sm(0, .9, t) * (1 - sm(1.7, 2.6, t)); HAND.x = HAND.hx; HAND.y = q.y + 1.01 + 1.02; HAND.z = q.cz + 4.36 + .06 + (1 - u * n) * .34; HAND.to = t < 2.2 ? 1 : 0; if (t > 1.05) { HAND.shape = 'fist'; HAND.fTo = 1; } still(t < 1.9); turn(0, dt, 2);
    if (t > .75 && SIDE.n === 1 && !SIDE.no) { SIDE.no = true; hush(.12); say(10); } if (t > 2.8) { SIDE.reach = 0; HAND.fTo = 0; still(false); }
  }

  /* ============================ begin and end ============================ */
  /* can it be played from here: the houses and the path are there, and she has not walked it yet */
  R.ready = s => !!(R.on && D.H.length === 3 && HH.herShore16 && HH.herShore16.path && HH.herShore16.path.length > 60 && VALE63.structures[2] && !(s && s.doors16 && s.doors16.done) && HH.supperVoice16);
  function tick(dt, me, tr, route, progress, b, held, ax) {
    if (!R.live) return; trail = tr; DT = dt; R.t += dt; viewT += dt;
    try {
      input(dt, b, held, ax); place(); if (R.state !== 'TITLE') aside(dt); if (beats.next().done) R.over = true; speech(dt); hits(); body(dt); voices(dt); air(dt); dark(dt); behind();
      if (R.state === 'DOOR' && SIDE.armed === false || abs(P.z - D.H[1].cz - 4.36) > 1.6) SIDE.armed = true;
      if (anew && !R.view && !leading && HH.shots16.live) { anew = false; HH.shots16.anew(); }
      if (goes > 0) goes = IN.push > .3 || leading || tr.freeze || R.view ? 0 : goes - dt; const on = goes > .15 ? min(1, goes / .9) : 0, own = !leading && !tr.freeze && (on || keeps()); if (own) along(dt, on); tr.lead = leading || own ? LEAD : null; tr.cap = cap; if (!leading && tr.freeze) tr.cap = .01;
    } catch (e) { R.err = String(e && e.stack || e).slice(0, 500); mem.done = true; R.over = true; black.want = 1; black.a = 1; U.black.style.opacity = 1; }
    if (R.over) { close(); return true; }
  }
  function close() { R.live = false; prompt(false); hush(.1); for (const v of VOX) if (v.q) stop(v, .3); airOff(); view(''); if (trail) trail.lens16 = undefined; U.root.removeEventListener('pointerdown', touchDoor); U.root.removeEventListener('pointerup', touchDoor); U.el.remove(); HAND.k = HAND.to = 0; }
  /* o: where the film left her ({x, y, z, yaw}), or null: a save made on the walk begins where the player's part does */
  R.start = (isl, root, st, from, after, next) => {
    const Q = HH.herShore16.path; island = isl; story = st; done = after; NEXT.go = next || null; NEXT.done = false; NEXT.el = document.createElement('div'); NEXT.n = 0; mem = st.doors16 = st.doors16 && typeof st.doors16 === 'object' ? st.doors16 : {}; const n = Q.length / 2, idx = (x, z) => { let b = 1e9, k = 0; for (let i = 0; i < n; i++) { const d = (Q[i * 2] - x) ** 2 + (Q[i * 2 + 1] - z) ** 2; if (d < b) { b = d; k = i; } } return k; };
    const J = D.H.map(h => idx(h.cx, h.fz)); let i0 = from ? idx(from.x, from.z) : max(0, J[0] - 18); if (i0 > J[0] - 8) i0 = max(0, J[0] - 8); if (R.from) { from = null; i0 = R.from < 4 ? J[R.from - 1] - 5 : n - 30; } way = []; for (let i = i0; i < n; i++) way.push({ x: Q[i * 2], z: Q[i * 2 + 1], y: c117Gy(Q[i * 2], Q[i * 2 + 1]) }); if (from) way[0] = { x: from.x, y: from.y, z: from.z }; N = way.length; I = J.map(k => k - i0);
    const h = home = { ...VALE63.structures[2] }; home.cx = h.x + 4.5; home.cz = h.z + 4.5; let f = null; for (const p of props) if (p.tid === 'hearth' && hypot(p.cx - home.cx, p.cz - home.cz) < 4) f = p; FIRE.x = f ? f.cx : home.cx; FIRE.z = f ? f.cz : home.cz; FIRE.y = home.y + 1.01; DOORWAY.x = home.cx; DOORWAY.y = home.y + 2; DOORWAY.z = home.cz + 4.4; H = D.H[2]; T.x = H.cx - .08; T.z = H.cz + 4.80;
    for (const p of props) if (p.sw119 !== undefined || p.open105 !== undefined || /door/.test(p.tid)) if (hypot(p.cx - home.cx, p.cz - home.cz - 3.8) < 1.6) { p.open105 = true; p.sw119 = 1; }   /* the door stands open: that is what the light comes out of */
    R.live = true; R.over = R.skipped = false; R.err = null; R.t = 0; R.at = 0; R.view = ''; R.state = ''; R.said.length = R.heard.length = R.knocks.length = R.late.length = R.log.length = 0; far = walked = 0; lx = P.x; lz = P.z; leading = false; cap = CAP; hold = 1; black.a = black.want = 0; black.v = ''; hum = null; cur = null; gaze = null; for (const k in B) if (typeof B[k] === 'number') B[k] = 0; B.sec = .5; HAND.k = HAND.to = HAND.f = HAND.fTo = 0; HAND.hit = HAND.stopT = 9; SIDE.still = SIDE.reach = SIDE.n = SIDE.look = 0; SIDE.said = SIDE.no = false; SIDE.armed = true; SIDE.back = null; K.want = K.ask = false; IN.y4 = IN.seenSkip = IN.off = 0; IN.p = -1; IN.touch = HH.walkHome16 && matchMedia('(pointer:coarse)').matches && !PAD.on;
    ui(root); beats = beatsOf(); const E = way[N - 1];
    isl.travelTo('doors16', E, { from: { ...way[0], yaw: from && from.yaw }, route: way, free: true, quiet: true, thumb: true, noPin: true, noJump: true, tod: .572, reach: .01, hold: () => true, tick, cast }, () => { const b = U.black; done(); setTimeout(() => { b.style.transition = 'opacity 1.4s ease'; b.style.opacity = 0; setTimeout(() => b.remove(), 1600); }, 260); });
    lx = P.x; lz = P.z; goes = from ? GOES : 0; if (from && from.yaw != null) P.yaw = from.yaw; if (from && from.v) { P.vx = -sin(from.yaw) * from.v; P.vz = -cos(from.yaw) * from.v; }   /* the step goes on: from a standstill her legs began again under the last picture */
    try { HH.shots16.takeOver(from && from.eye, 2.6); } catch (_) {} return true;
  };
  R.hand = HAND; R.body = B; R.cam = CAM;   /* for the lab */
  R.trace = () => ({ live: R.live, state: R.state, t: +R.t.toFixed(2), at: R.at, N, I, left: left(), far: +far.toFixed(2), view: R.view, cur: cur && cur.n, said: R.said.slice(), knocks: R.knocks.slice(), late: R.late.slice(), log: R.log.slice(), mem: mem && { ...mem }, err: R.err, cap: +cap.toFixed(2), leading, playing: VOX.filter(v => v.q).map(v => [v.q.n, +v.t.toFixed(1), !!v.src]), black: +black.a.toFixed(2), next: [NEXT.done, NEXT.n] });
  return R;
})();
/* ===================== [DOORS WALK 16] END ===================== */
