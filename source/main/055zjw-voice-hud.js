/* The rings by the map are the only stats (Jessie, Dec 15). They show what the body really has and answer Álvaro's voice.
   - Outer ring: health, stamina, Eagle Eye, as before.
   - Inner core: the reserve that decides how fast the ring refills (coreTick/coreMul). Hunger shows in the health core and
     thirst in the stamina core, because at zero they really do drain health and stall stamina. The old top-left bars
     (#stats: HP, FOOD, WATER, STAM), which coast hazards kept switching back on, are retired; the hazard icons stay.
   - Voice: a blow flashes the health ring (harder for a worse wound), low health beats like a heart while he is afraid,
     spent stamina heaves on the stamina ring, and every line is subtitled the way other people's speech is. */
const VOICE_HUD = (() => {
  const api = { on: true, last: null, retired: false };
  const st = document.createElement('style');
  st.textContent = `
#hud119 .c.hit1 .ring{animation:vh1Hit .42s ease-out}
#hud119 .c.hit2 .ring{animation:vh1Hit .6s ease-out 2}
#hud119 .c.hit3 .ring{animation:vh1Hit .7s ease-out 3}
#hud119 .c.hit1,#hud119 .c.hit2,#hud119 .c.hit3{animation:vh1Shake .32s ease-out}
#hud119 .c.fear .ring{animation:vh1Beat 1.05s ease-in-out infinite;stroke:#e2463c}
#hud119 .c.fear{animation:vh1Thump 1.05s ease-in-out infinite}
#hud119 .c.gasp .ring{animation:vh1Gasp 1.4s ease-in-out 3;stroke:#cfc6b6}
#hud119 .c.gasp{animation:vh1Heave 1.4s ease-in-out 3}
#hud119 .c.hungry .core,#hud119 .c.thirsty .core{fill:#d9a04a}
@keyframes vh1Hit{0%{stroke:#ff3b2f;stroke-width:3.2}100%{stroke:#f4ecdc;stroke-width:1.8}}
@keyframes vh1Shake{0%{transform:translateX(0)}25%{transform:translateX(-2px)}50%{transform:translateX(2px)}75%{transform:translateX(-1px)}100%{transform:translateX(0)}}
@keyframes vh1Beat{0%,100%{opacity:.55}12%{opacity:1}24%{opacity:.7}36%{opacity:1}}
@keyframes vh1Thump{0%,100%{transform:scale(1)}12%{transform:scale(1.12)}24%{transform:scale(1.02)}36%{transform:scale(1.09)}}
@keyframes vh1Gasp{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes vh1Heave{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){#hud119 .c.hit1,#hud119 .c.hit2,#hud119 .c.hit3,#hud119 .c.fear,#hud119 .c.gasp{animation:none}}
body.reduce119 #hud119 .c{animation:none!important}`;
  document.head.appendChild(st);
  const box = k => { try { return OL119.hud.box[k]; } catch (_) { return null; } };
  const timers = {};
  function flag(k, cls, ms) {
    const b = box(k); if (!b) return;
    for (const c of ['hit1', 'hit2', 'hit3', 'gasp']) if (c !== cls && cls !== 'fear') b.classList.remove(c);
    b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls);
    clearTimeout(timers[k + cls]); timers[k + cls] = setTimeout(() => b.classList.remove(cls), ms);
  }
  api.flag = flag;
  // The rings answer the voice; health also flashes on any hurt, spoken or not, so the stat matches the body.
  const RING = { hurtLight: ['h', 'hit1', 450], hurtHard: ['h', 'hit2', 1250], hurtSevere: ['h', 'hit3', 2150],
    lowBlood: ['h', 'fear', 6000], lowDying: ['h', 'fear', 7000], stamOut: ['s', 'gasp', 4300], stamGone: ['s', 'gasp', 4300] };
  if (typeof PALE_VOICE !== 'undefined') {
    const say = PALE_VOICE.say;
    PALE_VOICE.say = function (key) { const r = say.apply(this, arguments); if (r) { api.last = key; const m = RING[key]; if (m) flag(m[0], m[1], m[2]); } return r; };
  }
  // Subtitles like everyone else's speech (the speaker's line under the bubbles), not a toast.
  api.sub = (text, ms) => { try { if (typeof bubSub === 'function' && !bmOn) { bubSub('Álvaro', text, ms); return true; } } catch (_) {} return false; };

  let hp0 = null;
  function retire() {
    const s = document.getElementById('stats'); if (!s) return;
    if (s.style.getPropertyValue('display') !== 'none') { s.style.setProperty('display', 'none', 'important'); s.setAttribute('aria-hidden', 'true'); api.retired = true; }
  }
  const tick = ol119HudTick;
  ol119HudTick = function () {
    const r = tick.apply(this, arguments);
    try {
      retire();
      const H = OL119.hud; if (!H.el || H.el.classList.contains('off')) { hp0 = P.hp; return r; }
      // Any hurt flashes health, even when he stays silent (resting, or another line is still being spoken).
      const hp = +P.hp || 0;
      if (hp0 != null && hp0 - hp >= .9 && !P.dead) { const took = hp0 - hp; const b = box('h'); if (b && !/hit[123]/.test(b.className)) flag('h', took >= 25 ? 'hit3' : took >= 12 ? 'hit2' : 'hit1', took >= 25 ? 2150 : took >= 12 ? 1250 : 450); }
      hp0 = hp;
      const low = hp > 0 && hp < 25, hb = box('h'); if (hb && !low && hb.classList.contains('fear')) hb.classList.remove('fear');
      // The cores: the real reserve, and the empty stomach or dry throat that the body is actually suffering.
      const clamp = (v) => Math.max(0, Math.min(100, +v || 0));
      const hunger = Number.isFinite(+P.hunger) ? clamp(P.hunger) : 100, thirst = Number.isFinite(+P.thirst) ? clamp(P.thirst) : 100;
      let ch = 100, cs = 100; try { if (!isCreative()) { ch = Math.min(clamp(CORE.h), hunger); cs = Math.min(clamp(CORE.s), thirst); } } catch (_) {}
      const names = { h: ['Health', ch, hunger < 20 ? 'hungry' : ''], s: ['Stamina', cs, thirst < 20 ? 'thirsty' : ''] };
      for (const k of ['h', 's']) {
        const [name, core, need] = names[k], b = H.box[k], c = Math.round(core / 100 * 13), y = 19 - c;
        // 051 redraws the cores from the ring value every frame; put the real reserve back whenever it differs.
        if (H.core[k].getAttribute('y') !== String(y)) { H.last['c' + k] = c; H.core[k].setAttribute('y', String(y)); H.core[k].setAttribute('height', String(25 - y)); }
        b.classList.toggle('hungry', k === 'h' && need === 'hungry'); b.classList.toggle('thirsty', k === 's' && need === 'thirsty');
        const v = Math.round(k === 'h' ? hp : clamp(P.stam));
        const text = name + ': ' + v + ' percent, reserve ' + Math.round(core) + ' percent' + (need ? ', ' + need : '');
        if (b.getAttribute('aria-valuetext') !== text) { b.setAttribute('aria-valuetext', text); b.title = text; }
      }
    } catch (_) {}
    return r;
  };
  return api;
})();
