/* ===================== [HUDTIDY16] the old stat bars stay retired · lead =====================
   Jessie, 16 Dec (screenshot): HP / FOOD / WATER / STAM in the top-left corner "shouldn't be there".
   On Dec 15 the rings by the map became the only stats and 055zjw retired #stats, but only by an inline style set
   from the ring HUD's tick: starting a game (001 finishGame: #stats display grid) put the bars back, and they stayed
   whenever the ring HUD was not ticking (hidden, a scene, some menus). A stylesheet rule now keeps them gone for good
   (an inline non-important display cannot beat it; the specificity beats the coast hazards' "#stats.hzon" rule).
   The hazard icons (#haz113), the body's warmth among them, are separate and stay. */
(function () {
  'use strict';
  const st = document.createElement('style'); st.id = 'hudtidy16';
  st.textContent = 'html body #hud #stats#stats{display:none!important}';
  document.head.appendChild(st);
})();
/* ===================== [HUDTIDY16] END ===================== */
