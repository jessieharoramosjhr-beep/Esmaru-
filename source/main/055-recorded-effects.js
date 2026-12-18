/* [RECORDED EFFECTS 1.12] Material- and species-based recordings; see docs/AUDIO-RESEARCH.md. */
const ANIMAL_SOUND112 = {
  rabbit: 'rabbitMove', hare72: 'rabbitMove', rat72: 'ratFeed', goat72: 'goat', horse: 'horse', deer: 'deer', pig9: 'pig', boar72: 'pig', hen9: 'hen', donkey9: 'donkey',
  dove72: 'dove', reedhen72: 'reedhen', shearwater72: 'shearwater', crane72: 'crane',
  wolf72: 'wolf', lynx72: 'lynx', aurochs72: 'cattle', owl72: 'owl', eagle72: 'eagle'
};
function animalSound112(e) {
  if (!e || e.dead || e.hidden || e.hp <= 0) return null;
  const kind = e.K?.species || ANIMAL_SOUND112[e.type];
  if (!kind) return null;
  const distance = Math.hypot(e.x-P.x,e.z-P.z);
  if (kind === 'ratFeed' && (!(e.graze72 > 0) || distance > 4)) return null;
  if (kind === 'rabbitMove' && (Math.hypot(e.vx || 0, e.vz || 0) < .15 || distance > 6)) return null;
  const hour = gameHour(), night = hour < 6 || hour >= 19;
  if (['dove72','hen9','crane72','reedhen72','eagle72'].includes(e.type) && night) return null;
  if (e.type === 'shearwater72' && !night || ['owl72', 'wolf72', 'lynx72'].includes(e.type) && !night) return null;
  return kind;
}
function materialSound112(x, y, z, wet) {
  const X = Math.floor(x), Z = Math.floor(z), ri = X + Z * SX;
  const b = get(X, Math.floor(y - .08), Z);
  if (wet || b === WATER) return 'stepWater';
  // Actual constructed floors and roads override the natural terrain's material map.
  if (STEP.wood.has(b)) return 'stepWood';
  if (roadG?.[ri] && roadT) return RT[roadT[ri]]?.blk === 'cobble' ? 'stepStone' : 'stepGravel';
  if (STEP.stone.has(b)) return 'stepStone';
  const g = !IN.on && typeof g119At === 'function' ? g119At(x, z) : null;
  if (g && Math.abs(y - (terrainSupport111(x, z, .1) ?? -999)) < .6) {
    if (Math.max(g.pebble || 0, g.picon || 0) > .4) return 'stepGravel';
    if (Math.max(g.sand || 0, g.black || 0) > .4) return 'stepSand';
    if (Math.max(g.rock || 0, g.lava || 0) > .4) return 'stepStone';
  }
  if (STEP.sand.has(b)) return 'stepSand';
  if (b === BID.path || b === DIRT) return WX.r > .35 ? 'stepMud' : 'stepGravel';
  if (WX.r > .5) return 'stepMud';
  if (!IN.on && treeCanopies.some(t => Math.hypot(t.x-x,t.z-z)<1.6)) return 'stepLeaves';
  return 'stepGrass';
}
function effect112(kind, options = {}, entity = P) {
  if (!AC || S.volume <= 0 || document.hidden) return false;
  return !!window.HearthIslandAudio?.play(kind, entity, { cooldown: 0, ...options });
}
{
  const old = sfx.step;
  sfx.step = function () {
    if (P.flying || bmOn || SW119.swim) return;
    const crouch = !!CB.crouch, speed = Math.hypot(P.vx, P.vz);
    let kind = riding() ? 'stepHoof' : materialSound112(P.x, P.y, P.z, SW119.wade || P.inWater);
    if (kind === 'stepGrass' && P.sprint && !crouch) kind = 'stepGrassRun';
    const level = riding() ? .65 : crouch ? .22 + .16 * jc124S(1.65,3.38,speed) : speed < 1.8 ? .22 : P.sprint ? .85 : .48;
    if (!effect112(kind, { level })) return old.apply(this, arguments);
  };
  const swim = sw119Sfx;
  sw119Sfx = function (kind, amount) {
    if (!fxOK()) return;
    const sounds = { enter: 'swimEnter', stroke: 'swimStroke', duck: 'swimDuck', haul: 'swimHaul', bubble: 'swimBubble' };
    if (sounds[kind] && effect112(sounds[kind], { cooldown: kind === 'stroke' ? .25 : kind === 'bubble' ? .5 : .1, level: kind === 'stroke' ? .38 : kind === 'bubble' ? .18 : .65 + .25 * (amount || 0) })) return;
    return swim.apply(this, arguments);
  };
  const whoosh = SFX.whoosh;
  SFX.whoosh = function (heavy, weapon, pan) {
    if (weapon && effect112('swingWeapon', { screen: true, pan: pan || 0, level: heavy ? .32 : .2 })) return;
    return whoosh.apply(this, arguments);
  };
  const breaking = sfx.brk;
  sfx.brk = function (b) {
    const kind = b === BID.metal ? 'hitMetal' : STEP.wood.has(b) ? 'breakWood' : STEP.stone.has(b) ? 'hitStone' : 'stepGravel';
    if (effect112(kind, { level: .75 })) { buzz(9); return; }
    return breaking.apply(this, arguments);
  };
}
// Explicitly hook navigation: the controller applies .padfocus without DOM focus events.
const MENU_SOUND112 = { ctx: null, bank: null, focus: null, focusAt: -Infinity, selectAt: -Infinity, voices: new Set(), history: [] };
function menuSound112(kind) {
  if (S.volume <= 0 || document.hidden) return false;
  audioInit(); if (!AC || !master || !window.HearthSfxBank) return false;
  const m = MENU_SOUND112, now = AC.currentTime, key = kind === 'uiFocus' ? 'focusAt' : 'selectAt';
  if (now - m[key] < (kind === 'uiFocus' ? .075 : .09)) return false;
  m[key] = now;
  if (m.ctx !== AC) { m.ctx = AC; m.bank = HearthSfxBank.shared(AC); }
  const clip = m.bank.pick(kind);
  if (!clip) { m.bank.prime(['uiFocus', 'uiSelect']); return false; }
  if (m.voices.size >= 4) return false;
  const src = AC.createBufferSource(), gain = AC.createGain();
  src.buffer = clip.buffer; gain.gain.value = kind === 'uiFocus' ? .08 : .18;
  src.connect(gain); gain.connect(master); src.start(now, clip.offset, clip.duration);
  m.voices.add(src); src.onended = () => { m.voices.delete(src); src.disconnect(); gain.disconnect(); };
  m.history.push({ kind, time: now, recording: clip.asset }); if (m.history.length > 32) m.history.shift();
  return true;
}
sfx.ui = function () { return menuSound112('uiSelect'); };
{
  const init = audioInit;
  audioInit = function () {
    const result = init.apply(this, arguments);
    if (AC && window.HearthSfxBank && MENU_SOUND112.ctx !== AC) {
      MENU_SOUND112.ctx = AC; MENU_SOUND112.bank = HearthSfxBank.shared(AC);
      MENU_SOUND112.bank.prime(['uiFocus', 'uiSelect', 'hitFist', 'stepGrass', 'swimStroke']);
    }
    return result;
  };
  const focus = padFocus;
  padFocus = function (el) { const previous = PAD.focus, result = focus.apply(this, arguments); if (el && el !== previous && !el.disabled) menuSound112('uiFocus'); return result; };
}
function menuTarget112(target, checkVisible = true) {
  const el = target?.closest?.('button,[role="button"],.sw,.cchip,[data-tab],input[type="range"]');
  return el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && (!checkVisible || vis(el)) ? el : null;
}
document.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch') return;
  const el = menuTarget112(event.target);
  if (!el || el.contains(event.relatedTarget)) return;
  MENU_SOUND112.focus = el; menuSound112('uiFocus');
}, { passive: true });
document.addEventListener('focusin', event => {
  const el = menuTarget112(event.target);
  if (el && MENU_SOUND112.focus !== el) { MENU_SOUND112.focus = el; menuSound112('uiFocus'); }
});
document.addEventListener('pointerout', event => {
  const el = menuTarget112(event.target);
  if (el && !el.contains(event.relatedTarget) && MENU_SOUND112.focus === el) MENU_SOUND112.focus = null;
}, { passive: true });
// Capture handles menus that have no local sfx.ui call; the shared cooldown deduplicates local handlers.
document.addEventListener('click', event => { if (menuTarget112(event.target, false)) sfx.ui(); }, true);
// Environmental buzz is sparse, daytime, outdoors and restricted to nearby vegetation.
let insectNext112 = 0;
HH.on('tick:after', function () {
  if (!running || paused || inMenu || IN.on || bmOn || P.headWater || !AC || S.soundscape === false) return;
  const now = AC.currentTime; if (now < insectNext112) return;
  insectNext112 = now + 25 + Math.random() * 30;
  const h = gameHour(); if (h < 9 || h > 18 || WX.r > .15) return;
  if (treeCanopies.some(t => Math.hypot(t.x - P.x, t.z - P.z) < 10)) effect112('insectBuzz', { level: .18 }, { x: P.x + 2, y: P.y + 1, z: P.z - 1 });
}, { id: 'recorded-effects112:insects', owner: 'codex' });
{ const settings = settingsScreen; settingsScreen = function () { const result = settings.apply(this, arguments); const group = scr.querySelector('.audioBalance88'); if (group && !group.querySelector('.soundCredits112')) { const link = document.createElement('a'); link.className = 'soundCredits112'; link.href = './audio/sfx/'; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Sound credits and research'; group.appendChild(link); } return result; }; }
window.EsmaruAudio = { material: materialSound112, animal: animalSound112,
  get status() { return { ui: MENU_SOUND112.history.slice(), samples: MENU_SOUND112.bank?.status, world: window.HearthIslandAudio?.status }; }
};
if (QA102) window.AudioQA112 = { player: P, settings: S, swim: SW119, effect: effect112, menu: menuSound112, padFocus, step: () => sfx.step(), swimSfx: (k,a) => sw119Sfx(k,a), blocks: BID, get, setBlock, state: () => ({running, paused, inMenu, inside: IN.on}), setCrouch: on => { CB.crouch = on; } };
/* [RECORDED EFFECTS 1.12] END */
