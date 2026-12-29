/* Do you own slaves? Asked before the Story starts.
   Jessie, 16 Dec 2026: "the enslaved woman from the sisters story, ask the player before the play through starts if they own
   slaves" ... "Yes because they were merged into one mode". The two sisters (055l: Hesa and Tavi, bought in Seville as
   interpreters) came ashore freed in First Light and held in the Dark Path. With one Story (055zz) every start lands as a
   guest, so they were always freed. Now the title asks, after "The Story" and before anything is cast, and the answer sets
   how they come ashore; everything after (their teaching or silence, Fray Tomás and the bulls, their grandfather's fire,
   the bargain marriage, freeing them later) runs on that answer through 055l as before. The direct Dark Path start (hidden
   now) keeps them held. Written plainly, without spectacle: the question names what it is.
   History for the choice: docs/research/two-sisters.md (island captives sold through Lanzarote and Seville; letters of
   freedom bought before a notary). Owner 'lead'. */
const SISTERS16 = (() => {
  /* a new Story on the title's small island reloads the page to raise the full-size one (009 hhResize), so the answer
     also rides in sessionStorage across that reload; take() spends it either way (fix, 16 Dec) */
  const SK = 'sisters16', ss = { get(k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (_) {} } };
  const api = { pending: null, last: null, asked: +ss.get(SK + 'n') || 0 };
  api.take = () => { let a = api.pending; api.pending = null; const kept = ss.get(SK); ss.set(SK, null); if (!a && (kept === 'held' || kept === 'freed')) a = kept; if (a) api.last = a; return a; };
  function ask(go) {
    try {
      const root = typeof scr !== 'undefined' && scr ? scr : document.getElementById('screen'); if (!root) return go(null);
      api.asked++; ss.set(SK + 'n', String(api.asked));
      // The title hides every panel child outside its own menu, including this question.
      menuChrome94(false);
      root.innerHTML = '<div class="panel sisters16" style="max-width:620px;pointer-events:auto">' +
        '<h2>Before you sail</h2>' +
        '<p>In Seville you bought two island women, sisters, to speak to the islanders for you. Raiders took them from some island’s coast as children; they grew up in a lord’s kitchen on Lanzarote and were sold on. They are twenty-four and twenty-one.</p>' +
        '<p><b>Do you own slaves?</b></p>' +
        '<div class="sisters16b" style="display:flex;flex-direction:column;gap:.5em">' +
        '<button class="btn pri" data-own16="freed">No. I paid the notary for their letters of freedom<small>They sail as free women of the company, hired to interpret for wages</small></button>' +
        '<button class="btn" data-own16="held">Yes. They are mine<small>They sail in the hold under your name, as your property</small></button>' +
        '<button class="btn" data-own16="back">Back</button></div>' +
        '<p class="small" style="opacity:.75">What you answer shapes how they, their family on the island and your own company treat you. It can change later, by what you do.</p></div>';
      for (const b of root.querySelectorAll('[data-own16]')) b.onclick = ev => { ev.stopPropagation(); const k = b.dataset.own16; if (k === 'back') { try { titleScreen(); } catch (_) {} return; } go(k); };
      try { if (typeof padFocus === 'function') padFocus(root.querySelector('.btn.pri')); } catch (_) {}
    } catch (err) { api.err = String(err && err.message); go(null); }
  }
  /* Asked where the story first shows Mateo (Jessie, 29 Dec 2026: "Yes I love it"): the Story begins with Lisuna getting up from her rock (055zzzzzzzo) and nothing may come between, so the first
     night asks, with him in the boat (055zzz6). Until then the two sisters are in nobody's story. An old save, and a start that asked, have their answer. */
  api.due = () => { try { return !!(CAMP70 && CAMP70.active && !CAMP70.ownSlaves16 && HH.two1125 && HH.two1125.find().length); } catch (_) { return false; } };
  api.answer = k => { api.asked++; api.last = k; try { return HH.two1125.answer(k); } catch (e) { api.err = String(e && e.message); return 0; } };
  api.words = ['In Seville you bought two island women, sisters, to speak to the islanders for you. Raiders took them from some island’s coast as children; they grew up in a lord’s kitchen on Lanzarote and were sold on. They are twenty-four and twenty-one.', 'Do you own slaves?',
    [['No. I paid the notary for their letters of freedom.', 'They sail as free women of the company, hired to interpret for wages', 'freed'], ['Yes. They are mine.', 'They sail in the hold under your name, as your property', 'held']]];
  /* the Story's button calls startCampaign70('firstLight'): ask first, then start with the answer */
  { const old = startCampaign70; startCampaign70 = function (route) {
      const args = arguments, self = this;
      if (route === 'darkPath') ss.set(SK, null);
      if (route === 'darkPath' || api.pending || api.skip) return old.apply(self, args);
      ask(k => { api.pending = k || null; ss.set(SK, api.pending); const r = old.apply(self, args); api.pending = null; return r; });
      return true; }; }
  window.SISTERS16 = api; return api;
})();
