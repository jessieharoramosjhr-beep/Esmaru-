/* =====================================================================================================================
   055zzzzzzz WARM16: when a mission opens, everything round her is built behind the dark (HH.warm16).
   Jessie, 28 Dec 2026: "I can't even play the first supper without it like glitching out ... it moves so slowly and you
   can't even move the camera without it like taking like 4 seconds like lagging." Work sheet 58, docs/PERFORMANCE.md.
   Why: a person's clothes, a tree, a rock and the shaders that paint them are made the first time they come into the picture.
   The first picture of the supper made the whole table at once, and every turn of the camera made whatever stood there.
   What: the scene already opens behind a dark sheet (055zzz7b, hold). Before it lifts, the lens is turned all the way round,
   a quarter at a time, and each side is drawn until nothing new had to be made for it. Her story stands still meanwhile: only
   the picture is drawn, no clock of hers runs. After a second a thin line at the foot of the dark shows how far it is.
   At most fourteen seconds; then the scene opens with whatever is there, and the rest is made in play as before.
   The open world behind its loading picture uses the same steps (open = true, asked for by 055zzzzzzzi): there is no scene's lens to
   turn there, so she herself is turned for the one picture and back again, and the trees that are due to fall are cleared too.
   Frame rules: nothing in play. The resolution governor (055zzc) starts afresh when the dark lifts, or it would take the
   building for a slow chip and drop the picture to its lowest.
   Off with ?warm=0. HH.warm16.last says what the last one did.
   ===================================================================================================================== */
HH.warm16 = (() => {
  const api = { on: !/[?&]warm=0/.test(location.search), last: null, busy: false }, LIMIT = 14000, SIDES = 4;
  let side = -1, turn = 0, tries = 0, quiet = 0, t0 = 0, sheet = null, bar = null, own = null, looking = false, W = null;
  const CAM = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, made = () => typeof GLMEM16 !== 'undefined' && GLMEM16.on ? GLMEM16.stats.made : NaN;
  { const old = cinematicFrame69; cinematicFrame69 = function () {
      const c = old.apply(this, arguments); if (!looking || !c) return c;
      CAM.x = c.x; CAM.y = c.y; CAM.z = c.z; CAM.yaw = c.yaw + turn; CAM.pitch = c.pitch * .5; return CAM; }; }
  function line(dark, part) {
    if (own) { own.style.transform = 'scaleX(' + (.7 + .3 * Math.max(0, Math.min(1, part))).toFixed(3) + ')'; return; }   /* the loading picture has a line of its own */
    if (!bar) { if (performance.now() - t0 < 1000) return; bar = document.createElement('i'); bar.style.cssText = 'position:absolute;left:50%;bottom:11%;width:min(34vw,220px);height:2px;margin-left:calc(min(34vw,220px)/-2);background:rgba(246,236,214,.14);overflow:hidden';
      bar.innerHTML = '<b style="display:block;width:100%;height:100%;background:linear-gradient(90deg,#b8862f,#f0c466);transform-origin:0 50%;transform:scaleX(.03);transition:transform .8s ease-out"></b>'; dark.appendChild(bar); }
    bar.firstChild.style.transform = 'scaleX(' + Math.max(.03, Math.min(1, part)).toFixed(3) + ')';
  }
  function end(why) {
    const now = performance.now(); if (W.folk === undefined) { try { W.folk = folk(); } catch (e) { W.err = String(e && e.message || e); } } W.ms = Math.round(now - t0); W.why = why; api.last = W; api.busy = false; sheet = bar = own = null; side = -1; if (typeof SHADE16 !== 'undefined') SHADE16.fast?.(false);
    fresh(); return true;
  }
  /* the building must not be taken for a slow chip */
  const fresh = api.fresh = () => { const Z = window.SMOOTH16?.Z; if (Z) { Z.ema = 16.7; Z.lowT = Z.slowT = 0; Z.lastTs = 0; } DR.ema = 16; DR.lowT = 0; };
  /* the dark went away early: leave off, nothing half done stays switched on */
  api.stop = () => { if (sheet) end('left off'); };
  /* Whoever lives near: on a phone their plain body, nearest first, sixteen at most. Eight times in one supper somebody walked into the picture for the first time and it stopped for 50 to 220 thousandths of a
     second while they were made (28 Dec 2026, docs/PERFORMANCE.md). Behind the dark if there is time left, else in play, one at each cut (055zzzo) */
  function folk() {
    const A = HH.phoneFaces16; if (!A || !A.ahead || S.phone1202 !== true) return 0; const L = [];
    for (const e of ents) if (e && e.v && !e.dead && !C117.hid.includes(e)) { const d = Math.hypot(e.x - camEx, e.z - camEz); if (d < 60) L.push([d, e]); }
    return A.ahead(L.sort((a, b) => a[0] - b[0]).slice(0, 16).map(([, e]) => ({ cut: true, detail: A.FAR, when: () => !e.dead && !!e.v, make: () => { const dna = dnaOf(e), ok = outfitKeyFor(e); return { dna, age: e.v.age ?? 30, ok, eff: ok === 'work' ? workOutfit(dna, e) : null }; } })));
  }
  /* one step behind the dark; true once there is nothing left to do. From a timer (the supper reads the controller between pictures) it only answers. */
  api.step = function (dark, timer, open) {
    if (!api.on || api.done === dark && sheet !== dark) return true; if (timer) return false; const now = performance.now();
    if (sheet !== dark) { api.busy = true; sheet = api.done = dark; t0 = now; side = -1; bar = null; own = open ? dark.querySelector('.bar i') : null; W = { shots: 0, made: 0, long: 0, shaders: 0 }; if (typeof SHADE16 !== 'undefined') { SHADE16.fast?.(true); W.shaders = SHADE16.left?.() || 0; } }
    if (now - t0 > LIMIT) return end('time');
    /* the shaders first: they are being built beside the game, and a picture that needs one would have to stop and wait for it */
    const left = typeof SHADE16 !== 'undefined' && SHADE16.on ? SHADE16.left() : 0;
    const dress = ms => typeof GARB16 !== 'undefined' && GARB16.hurry ? GARB16.hurry(ms, 14) : 0;
    if (side < 0) { if (left && now - t0 < 8000) { dress(40); line(dark, .5 * (1 - left / Math.max(left, W.shaders))); return false; } side = 0; turn = tries = quiet = 0; W.waited = Math.round(now - t0); }
    /* the ground too: every piece still waiting, and the one rebuild the game does when things have settled (010), which came two seconds into play */
    if (open && PL.killQ) while (PL.killQ.length && performance.now() - now < 60) { plKillSome(); W.felled = (W.felled || 0) + 1; }
    if (!W.settled) { W.settled = true; if (open) HH.story116?.settle?.(); HH.settle16?.(open); W.ground = dirtyChunks.size; } while (performance.now() - now < 90 && (dirtyChunks.size || open && HH.ground16?.feed?.())) if (!processDirty(1)) break;
    /* and whoever is near is dressed: their clothes are cut to them here (GARB16), 1 to 4 seconds for a whole table. In play that took a few
       thousandths a picture, and until it was done the clothes they had before showed in patches on the new bodies (28 Dec) */
    { const n = dress(70); if (n) { W.dressed = Math.max(W.dressed || 0, n); line(dark, .5 + .5 * side / SIDES); return false; } }
    /* and the people this scene is going to need later on, whom it has asked for already (055zzzo, ahead): the nine of Ralena's memory took ten small stops out of the supper */
    { const A = HH.phoneFaces16; if (A && A.waiting && !W.stuck) { const w0 = A.waiting; do A.next(); while (A.waiting && performance.now() - now < 90); W.ahead = (W.ahead || 0) + w0 - A.waiting; W.stuck = A.waiting >= w0; line(dark, .5); return false; } }
    if (side >= SIDES) return end('built');
    const m0 = made(), yaw = P.yaw, pitch = P.pitch; looking = true; if (open) { P.yaw = yaw + turn; P.pitch = pitch * .5; }
    try { HU.builds = 0; buildBudget(); render(); } catch (e) { W.err = String(e && e.message || e); } finally { looking = false; if (open) { P.yaw = yaw; P.pitch = pitch; } }
    /* and the rooms of the houses beside her (055zzzzzzh): from now on they are made a little in every picture, so what stands within reach is finished here */
    const rooms = side === SIDES - 1 && HH.rooms16?.waiting ? HH.rooms16.waiting(14) : 0; if (rooms) W.rooms = Math.max(W.rooms || 0, rooms);
    const n = made() - m0, ms = performance.now() - now; W.shots++; W.made += n || 0; if (ms > W.long) W.long = Math.round(ms);
    quiet = n > 0 || (dirtyChunks.size || rooms) && side === SIDES - 1 ? 0 : quiet + 1; line(dark, .5 + .5 * (side + Math.min(1, ++tries / 6)) / SIDES);
    if (quiet >= 2 || tries >= ((dirtyChunks.size || rooms) && side === SIDES - 1 ? 60 : 12)) { side++; turn = side * Math.PI * 2 / SIDES; tries = quiet = 0; if (side >= SIDES) { try { W.folk = folk(); } catch (e) { W.err = String(e && e.message || e); } if (!W.folk) return end('built'); } }
    return false;
  };
  return api;
})();
