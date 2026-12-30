/* ===================== [STUDIO DOOR 16] BEGIN · owner claudeA · HH.studio16 =====================
   The way into the studio: the tool for pictures, videos and new scenes (source/studio, docs/PHOTO-MODE.md).

   Jessie, 30 Dec 2026: "Make a photo mode specifically for devs that will make it easier for you to do this type of work and for future work" · "I want the dev tool to really be something that helps
   build the game up" · "Allow for players to be able to access this by [...] turning cheats on and then create like a cheat code".

   Why it is a file of its own: the studio is large, and nobody who just plays should wait for it or pay for it. So this door is all that comes with the game: it fetches game/studio/studio.js the first
   time somebody opens the studio (or a scene made with it is to be played) and runs it here, inside the game's own room, where it can reach the bodies, the light and the ground.
   Ways in: the developer tools (a button, F8), or the word typed on the Cheats page, which leaves a button in the pause menu. */
HH.studio16 = (() => {
  const M = { ready: false, err: null, word: 'OBSCURA' }; let going = null;
  /* a direct eval, so that the studio stands inside the game's own scope as every module does: it wraps some of the game's functions, once, when it first comes in */
  const load = () => going || (going = fetch('studio/studio.js').then(r => { if (!r.ok) throw new Error('studio ' + r.status); return r.text(); }).then(s => { eval(s + '\n//# sourceURL=studio.js'); M.ready = true; return M; }).catch(e => { going = null; M.err = String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'studio16'); } catch (_) {} throw e; }));
  const allowed = () => { try { return !!(S.studio16 || typeof DEV16 !== 'undefined' && DEV16.on); } catch (_) { return false; } };
  async function open(shot) { try { await load(); } catch (_) { try { toast('studio16', 'The studio could not be loaded. It needs the internet the first time.', 3200); } catch (_) {} return false; } try { closePanel(); } catch (_) {} return HH.photoDesk16 ? HH.photoDesk16.open(shot) : HH.photo16.open(shot || {}); }
  /* a scene made in the studio (game/studio/scenes/<name>.json), played in the game */
  async function play(name, o) { await load(); return HH.scene16.playNamed(name, o); }
  { const old = cheatsScreen72; cheatsScreen72 = function () { const r = old.apply(this, arguments); try { const p = scr.querySelector('.panel'), last = p && [...p.querySelectorAll('[data-a="back"]')].pop(); if (last && !p.querySelector('#code16')) { const d = document.createElement('div'); d.className = 'row'; d.innerHTML = '<label for="code16">Cheat code<small id="code16say">Type a word and press Enter</small></label><input id="code16" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" style="width:9.5em;text-transform:uppercase">'; last.before(d);
    const box = d.querySelector('input'), say = d.querySelector('small'), try16 = () => { const w = box.value.trim().toUpperCase(); if (!w) return; if (w === M.word) { S.studio16 = !S.studio16; say.textContent = S.studio16 ? 'The studio is open to you: look in the pause menu.' : 'The studio is shut again.'; try { saveSettings(); } catch (_) {} } else say.textContent = 'Nothing happens.'; box.value = ''; };
    box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') try16(); }); box.addEventListener('change', try16); } } catch (e) { M.err = 'cheats ' + e; } return r; }; }
  { const old = openPause; openPause = function () { const r = old.apply(this, arguments); try { const p = scr.querySelector('.panel'), at = p && p.querySelector('[data-a="settings"]'); if (allowed() && running && p && !p.querySelector('#studio16')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'studio16'; b.innerHTML = 'Studio<small>Pose people, set the light, take pictures and videos, make scenes</small>'; b.onclick = e => { e.stopPropagation(); b.firstChild.textContent = 'Opening\u2026'; open(); }; at ? at.before(b) : p.appendChild(b); } } catch (e) { M.err = 'pause ' + e; } return r; }; }
  addEventListener('keydown', e => { if (e.key === 'F8' && allowed() && running && !(HH.photo16 && HH.photo16.on)) { e.preventDefault(); open(); } });
  return Object.assign(M, { load, open, play, allowed });
})();
/* ===================== [STUDIO DOOR 16] END ===================== */
