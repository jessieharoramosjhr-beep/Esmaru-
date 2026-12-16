/* ===================== [DEATH16] death takes you back to your last save · lead =====================
   Jessie: "after I die in gameplay I come back injured that shouldn't happen, it should take me back to my last save,
   or to title if I didn't save".

   What happened: in survival (and the Story, which runs as survival) death opened "Return to checkpoint", and the
   checkpoint is the game's own quiet "Safe progress" snapshot, taken every few seconds whenever health was 55 or more.
   You woke where you had just been, hurt. With no checkpoint it was "Return to the hearth" at 70 health. Neither is a
   save you made.

   Now:
   - Every save you make yourself (the menu's Save, Save and go to title, Sleep and save in a bed) also keeps a copy as
     "your last save" for this world (slotKey + '_mine16', in the big save store, store.js).
   - Death's button loads that save exactly as it was: the place, the day, health and everything else.
   - With no save of your own in this world, death goes to the title screen.
   - Worlds saved before this update fall back to their latest save point (the save points are made by hand saves).
   The autosave and the safe checkpoint keep working for everything else (a crash, the Pale capture, the heir). */
(function () {
  'use strict';
  const KEY = n => slotKey(n) + '_mine16', META = n => 'hh_mine16_' + n;
  const api = { kept: 0, loads: 0, toTitle: 0, err: null };
  const clock = () => { try { const h = gameHour(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); } catch (_) { return ''; } };

  /* keep a copy of the save the player just made */
  function keep(slot) {
    try { const data = localStorage.getItem(slotKey(slot)); if (!data) return false; localStorage.setItem(KEY(slot), data);
      localStorage.setItem(META(slot), JSON.stringify({ day: dayCount, clock: clock(), t: Date.now() })); api.kept++; return true; }
    catch (err) { api.err = String(err && err.message || err); return false; }
  }
  function forget(slot) { try { localStorage.removeItem(KEY(slot)); localStorage.removeItem(META(slot)); } catch (_) {} }

  /* the save to go back to: your own copy, or for older worlds the latest hand-made save point */
  function mine(slot) {
    try { const d = localStorage.getItem(KEY(slot)); if (d) { let m = {}; try { m = JSON.parse(localStorage.getItem(META(slot)) || '{}'); } catch (_) {} return { data: d, day: m.day, clock: m.clock }; } } catch (_) {}
    try { const L = HH.points1122 && HH.points1122.list(slot) || []; const p = L.find(p => p.kind === 'save'); if (p) { const d = localStorage.getItem(slotKey(slot) + '_pt' + p.id); if (d) return { data: d, day: p.day, clock: p.clock }; } } catch (_) {}
    return null;
  }

  /* a save counts once it is written, even when the durable flush behind it is slow ("Save storage timed out": the
     write is queued in the store's memory layer and lands later). Keep it then too, but only if the slot really changed,
     so a save that failed outright never passes off the older one as the last (fix, 16 Dec) */
  const before = slot => { try { return localStorage.getItem(slotKey(slot)); } catch (_) { return null; } };
  const landed = (v, slot, b0) => v && (v.ok || /timed out/i.test(String(v.error || '')) && before(slot) !== b0);
  if (HH.manualSave) { const old = HH.manualSave; HH.manualSave = function () { const slot = curSlot, b0 = before(slot); return Promise.resolve(old.apply(this, arguments)).then(r => { if (landed(r, r && r.slot || slot, b0)) keep(r && r.slot || slot); return r; }); }; }
  { const old = saveGame; saveGame = function (msg) { if (!msg) return old.apply(this, arguments); const slot = curSlot, b0 = before(slot), r = old.apply(this, arguments);
      Promise.resolve(r).then(v => { if (landed(v, v && v.slot || slot, b0)) keep(v.slot || slot); }, () => {}); return r; }; }
  /* Save and go to title writes the world's one autosave since the merge of 16 Dec (055zp quit, 001 pause menu): the
     player chose to save, so it is their save too */
  if (HH.quitSave) { const old = HH.quitSave; HH.quitSave = function () { const slot = curSlot, live = running && !demo94IsSandbox(); return Promise.resolve(old.apply(this, arguments)).then(r => { if (r && r.ok && live) keep(r.slot || slot); return r; }); }; }
  if (typeof sleepSave65 === 'function') { const old = sleepSave65; sleepSave65 = function () { const r = old.apply(this, arguments); try { if (r && r.ordinary) keep(curSlot); } catch (_) {} return r; }; }
  /* a new world in this slot, or a deleted world, has no save of yours */
  { const old = startGame; startGame = function (newMode, cont) { try { if (newMode && !cont) forget(curSlot); } catch (_) {} return old.apply(this, arguments); }; }
  { const old = metaSet; metaSet = function (n, m) { if (m === null) forget(n); return old.apply(this, arguments); }; }

  /* load it */
  function goBack() {
    const slot = curSlot, s = mine(slot);
    SURV63.pending = false; SURV63.restoring = false;
    if (!s) { api.toTitle++; try { titleScreen(); } catch (_) {} toast('death16', 'You had not saved this world.', 4000); return; }
    try { localStorage.setItem(slotKey(slot), s.data); localStorage.removeItem(slotKey(slot) + '_checkpoint63'); SURV63.memory && SURV63.memory.delete && SURV63.memory.delete(slot); }
    catch (err) { api.err = String(err && err.message || err); toast('death16', 'Your save could not be read back. Going to the title.', 5000); try { titleScreen(); } catch (_) {} return; }
    api.loads++;
    const done = () => { try { releaseHeldInput(); } catch (_) {} try { closePanel(); } catch (_) {} P.dead = false; startGame(null, true); toast('death16', 'Back to your last save' + (s.day ? ' · day ' + s.day + (s.clock ? ', ' + s.clock : '') : '') + '.', 4000); };
    const st = window.EsmaruStore; if (st && st.flush) st.flush().then(done, done); else done();
  }
  /* the death screen's button (every death path ends in it, the heir's "go back" too) */
  { const old = restoreCheckpoint63; restoreCheckpoint63 = function () { if (SURV63.pending && P.dead) return goBack(); return old.apply(this, arguments); }; }
  /* and its words */
  { const old = showScreen; showScreen = function (html, full) {
      try { if (typeof html === 'string' && html.indexOf('panel death63') >= 0) { const s = mine(curSlot);
          html = html.replace('Your story resumes at the last safe checkpoint.', s ? 'You go back to the last time you saved.' : 'You never saved this world. Its story ends here.')
            .replace(/<p class="small">[\s\S]*?<\/p>/, '<p class="small">' + (s ? 'Your last save: day ' + (s.day || '?') + (s.clock ? ' · ' + s.clock : '') + '. Everything returns to that moment.' : 'Save from the menu, or sleep in a bed, to keep a place to come back to.') + '</p>')
            .replace(/<button class="btn pri" data-cp63="return">[^<]*<\/button>/, s ? '<button class="btn pri" data-cp63="return">Load your last save</button>' : '')
            .replace('<button class="btn" data-cp63="title">', s ? '<button class="btn" data-cp63="title">' : '<button class="btn pri" data-cp63="title">');
          } } catch (err) { api.err = String(err && err.message || err); }
      return old.call(this, html, full); }; }
  window.DEATH16 = Object.assign(api, { mine: () => mine(curSlot), keep: () => keep(curSlot), forget: () => forget(curSlot), goBack });
})();
/* ===================== [DEATH16] END ===================== */
