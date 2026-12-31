/* =====================================================================================================================
   055ra BACKAGAIN16: when the phone closes the game in the middle of play, it opens again where it last saved (HH.backAgain16). Work sheet 73, docs/IPHONE.md.
   Jessie, 30 Dec 2026, on an iPhone 13: "When it kicks me out, it usually just takes me to the main title screen again."
   Why: Safari ends a page that holds too much and opens it anew by itself [S, docs/IPHONE.md]. The page that opens is the title, although the island was saved less than half a minute before (055zzzze).
   What: the heartbeat of 055r tells the next page that the one before it died while somebody played and looked at it. Then the title is passed over and that world is opened at once, by the way a lost picture has gone since
   12 Dec (055q, sessionStorage hh_auto). It says so in one line once you are there.
   When not: the game was left, hidden or closed by hand (055r notes that); more than five minutes ago; that world has no save yet; on the title itself. After the second time in ten minutes the graphics go one step down
   on a phone, as in 055q; after the third the title stays, so that nobody is caught in a circle.
   Off: ?back=0. Test: tests/back-again.cjs (the page is really killed)
   ===================================================================================================================== */
HH.backAgain16 = (() => {
  const B = { on: !/[?&]back=0/.test(location.search), went: false, why: '', times: 0, slot: 0, quality: '' }, KEY = 'hh_back16';
  const has = n => { const k = n === 1 ? 'hh_save' : 'hh_save_' + n; for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i) === k) return true; return false; };   /* (the saves themselves may still be opening: the name is there at once) */
  const no = w => { B.why = w; };
  try {
    const c = window.EsmaruBugs && window.EsmaruBugs.crash(), s = c && c.state, now = Date.now(); let was = null; try { was = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
    if (!B.on) no('off'); else if (!c || !s) no('nothing died'); else if (was && was.at === c.at) no('done already'); else if (!s.running || s.titleDemo) no('on the title'); else if (now - c.at > 300000 || c.at > now + 60000) no('long ago');
    else if (!(s.slot > 0) || !has(s.slot)) no('no save'); else if (sessionStorage.getItem('hh_auto')) no('somebody else brings it back');
    else {
      const L = (was && was.list || []).filter(t => now - t < 600000 && t <= now); L.push(now); B.times = L.length; B.slot = s.slot; localStorage.setItem(KEY, JSON.stringify({ at: c.at, list: L.slice(-6) }));
      if (L.length > 3) no('it happened again and again'); else {
        if (L.length > 1 && iosGpu131 && +S.quality > 0) { S.quality = +S.quality - 1; saveSettings(); B.quality = S.quality ? 'medium' : 'low'; }
        sessionStorage.setItem('hh_auto', JSON.stringify({ cont: true, mode: null, slot: s.slot })); B.went = true; window.EsmaruBugs.log('back-again', { slot: s.slot, times: L.length, quality: B.quality || 'unchanged' });
        try { if (window.__bootAgain16) window.__bootAgain16(); loadingScreen('Taking you back to where you were…', 3); } catch (_) {}
      }
    }
  } catch (e) { no('fault ' + (e && e.message)); }
  /* whoever goes straight into a game (this, a lost picture, a replay) needs no island behind the title: it would be made first, a whole one, while the phone is short of room */
  try { if (sessionStorage.getItem('hh_auto') && typeof DEMO94 !== 'undefined' && DEMO94.wait) { clearTimeout(DEMO94.wait); DEMO94.wait = 0; B.spared = true; } } catch (_) {}
  if (B.went || B.times > 3) { let n = 0; const say = () => { if (++n > 120) return; if (B.went && !running) return setTimeout(say, 1500); try { toast('back16', B.went ? 'Your phone closed the game. You are back where it last saved.' + (B.quality ? ' Graphics are now ' + B.quality + '.' : '') : 'Your phone closed the game several times. Lower the graphics in Settings, or close other apps.', 7000); } catch (_) {} }; setTimeout(say, 2500); }
  return B;
})();
/* ===================== [BACKAGAIN16] END ===================== */
