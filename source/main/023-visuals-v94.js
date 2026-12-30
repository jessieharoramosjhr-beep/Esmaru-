/* ===================== [VISUALS v94] BEGIN · THE LIVING MAIN MENU =====================
   Visuals agent (Claude), 8 November 2026. Additive wrap of titleScreen; the existing buttons (and every
   click handler other blocks attached to them) are kept and only moved and restyled.
   Background: Valle de la Ceniza painted live in the drawn style. Clouds drift, birds cross, a goat and a hare cross
   the path, the fire burns and smokes, banners, grass and flowers move in the wind, and the light runs a slow
   loop through day, golden hour, dusk, a moonlit night with lit doors and fireflies, and dawn (about 2 minutes).
   Layout follows the owner's concept art: serif title with the three-peak emblem top left, icon buttons on the
   right with the story campaign as the gold card, the focused button's description underneath, and a small
   controller line at the bottom. Fires 'hh:menu' {phase:'show'|'hide'} so music can follow. */
const ICON94 = {
  campaign: '<svg viewBox="0 0 32 32"><path d="M4 7c4-1 8-1 12 2 4-3 8-3 12-2v18c-4-1-8-1-12 2-4-3-8-3-12-2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 9v18M7 12h6M7 16h6M19 12h6M19 16h6" stroke="currentColor" stroke-width="1.6"/></svg>',
  creative: '<svg viewBox="0 0 32 32"><path d="M6 26l12-12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M15 6h9l2 4-6 4-5-3z" fill="currentColor"/></svg>',
  calm: '<svg viewBox="0 0 32 32"><path d="M16 28V15" stroke="currentColor" stroke-width="2.4"/><path d="M16 16c-1-6-6-8-10-8 0 5 4 9 10 8zM16 13c1-5 5-7 9-7 0 4-4 8-9 7z" fill="currentColor"/></svg>',
  survival: '<svg viewBox="0 0 32 32"><path d="M7 26L24 9M25 26L8 9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 6l6 2-2 6zM12 6L6 8l2 6z" fill="currentColor"/></svg>',
  settings: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  cont: '<svg viewBox="0 0 32 32"><path d="M11 7l13 9-13 9z" fill="currentColor"/></svg>',
  worlds: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 16h22M16 5c4 4 4 18 0 22M16 5c-4 4-4 18 0 22" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
};
{ const st = document.createElement('style'); st.id = 'menu94css'; st.textContent = `
body.menu94 #screen{background:transparent;place-items:stretch;padding:0;overflow:hidden}
body.menu94 #screen>.panel{background:none;border:0;box-shadow:none;width:100%;max-width:none;max-height:none;height:100%;padding:0;position:relative;overflow:visible;animation:none}
body.menu94 #screen>.panel>*:not(#m94){display:none!important}
#m94{position:absolute;inset:0;pointer-events:none}
#m94 .ttl{position:absolute;left:max(2.4vw,env(safe-area-inset-left));top:3.2vh;color:#f6ecd6;text-align:left;padding:.45em .35em .55em;background:none;border-radius:0;text-shadow:0 2px 16px rgba(0,0,0,.92),0 0 28px rgba(0,0,0,.55),0 1px 0 #1a120c;animation:m94in 1.2s cubic-bezier(.2,.8,.2,1) both}
#m94 .ttl h1{font:700 clamp(36px,6.4vw,84px)/1 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;margin:.08em 0 .06em;letter-spacing:.01em;-webkit-text-stroke:1.4px #2a1d14;paint-order:stroke fill;color:#f6ecd6}
#m94 .ttl .ver{display:block;font:500 clamp(12px,1.3vw,16px)/1 "Iowan Old Style",Palatino,Georgia,serif;color:#d9ccb0;letter-spacing:.04em;opacity:.9}
#m94 .ttl .ver:before,#m94 .ttl .ver:after{content:none}
#m94 .emb{display:block;margin:0;width:clamp(56px,7vw,96px)}
#m94 .col{position:absolute;right:max(2.2vw,env(safe-area-inset-right));top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:clamp(8px,1.5vh,12px);width:min(26.5rem,40vw);pointer-events:auto;padding:1.15em 1.15em 1em;background:linear-gradient(180deg,rgba(28,20,14,.88),rgba(16,11,8,.92));border:1px solid rgba(232,214,174,.22);border-radius:1.2em;box-shadow:0 18px 44px rgba(0,0,0,.45);backdrop-filter:blur(10px)}
#m94 .col .btn{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:.9em;padding:.58em 1em;border-radius:.95em;background:linear-gradient(180deg,rgba(54,42,30,.92),rgba(34,26,18,.94));border:2px solid #6e5b40;box-shadow:inset 0 1px 0 rgba(255,240,210,.12),0 3px 10px rgba(0,0,0,.28);color:#f3e7cf;font:600 clamp(15px,1.9vw,24px)/1.15 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;cursor:pointer;transition:transform .18s cubic-bezier(.3,1.5,.5,1),border-color .2s,box-shadow .2s;animation:m94btn .6s cubic-bezier(.2,.8,.25,1) both}
#m94 .col .btn svg{width:1.35em;height:1.35em;flex:none;color:#e9dcbd}
#m94 .col .btn small{display:block;font:500 .62em/1.2 "Iowan Old Style",Palatino,Georgia,serif;color:#cdbb95;margin-top:.12em}
#m94 .col .btn.pri{border-color:#6e5b40;box-shadow:inset 0 1px 0 rgba(255,240,210,.12),0 3px 10px rgba(0,0,0,.28);padding:.58em 1em;font-size:clamp(15px,1.9vw,24px)}
#m94 .col .btn:hover,#m94 .col .btn:focus-visible,#m94 .col .btn.padfocus{border-color:#f0cf74;transform:translateX(-5px);box-shadow:0 0 0 2px rgba(240,207,116,.45),0 0 22px rgba(240,207,116,.32)}
#m94 .col .btn:active{transform:translateX(-5px) scale(.97)}
#m94 .col .btn:nth-child(2){animation-delay:.06s}#m94 .col .btn:nth-child(3){animation-delay:.12s}#m94 .col .btn:nth-child(4){animation-delay:.18s}#m94 .col .btn:nth-child(5){animation-delay:.24s}#m94 .col .btn:nth-child(6){animation-delay:.3s}#m94 .col .btn:nth-child(7){animation-delay:.36s}
#m94 .desc{min-height:4.6em;margin-top:.45em;color:#f3ead8;font:500 clamp(13px,1.35vw,16px)/1.45 "Iowan Old Style",Palatino,Georgia,serif;text-shadow:none;padding:.55em .7em;background:rgba(8,6,4,.35);border-radius:.7em;overflow-wrap:anywhere;hyphens:manual}
#m94 .links{display:flex;flex-wrap:wrap;gap:.35em 1em;justify-content:flex-start;padding:.15em .2em 0}
#m94 .links .btn{all:unset;cursor:pointer;color:#f0e4c8;font:600 clamp(12px,1.25vw,15px)/1.35 system-ui,sans-serif;text-shadow:none;border-bottom:1px solid rgba(240,228,200,.55)}
#m94 .links .btn:hover,#m94 .links .btn.padfocus,#m94 .links .btn:focus-visible{color:#f0cf74;border-color:#f0cf74}
body.menu94 #padCheck{left:auto;right:max(2.2vw,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));transform:none;background:rgba(16,12,9,.78);max-width:min(26.5rem,40vw);width:auto;white-space:nowrap;text-align:left;font:600 13px/1.2 system-ui,sans-serif;color:#f6ecd6;text-shadow:none;padding:.4em .75em .4em 2.1em;border-radius:.65em;box-shadow:0 6px 16px rgba(0,0,0,.35)}
body.menu94 #touch,body.menu94 #cross,body.menu94 #hud,body.menu94 #hotbar,body.menu94 #toast,body.menu94 #goals,body.menu94 #clock{display:none!important}
body.menu94 #padCheck:before{content:"";position:absolute;left:0;top:.05em;width:1.4em;height:1.1em;background:no-repeat center/contain url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 22'><path d='M8 2h16c4 0 7 4 7 9 0 6-3 10-6 10-3 0-4-4-7-4h-4c-3 0-4 4-7 4-3 0-6-4-6-10 0-5 3-9 7-9z' fill='none' stroke='%23f6ecd6' stroke-width='2'/><path d='M9 8v6M6 11h6' stroke='%23f6ecd6' stroke-width='2'/><circle cx='22' cy='9' r='1.6' fill='%23f6ecd6'/><circle cx='25' cy='13' r='1.6' fill='%23f6ecd6'/></svg>")}
@keyframes m94in{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@keyframes m94btn{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
body.reduce #m94 .col .btn,body.reduce #m94 .ttl{animation-name:m94fade}@keyframes m94fade{from{opacity:0}to{opacity:1}}
@media (max-height:430px),(max-width:900px){#m94 .ttl{top:1.2vh;padding:.28em .6em .35em}#m94 .ttl h1{font-size:clamp(24px,5.6vw,44px)}#m94 .emb{width:clamp(36px,5.5vw,64px)}#m94 .col{top:auto;bottom:max(8px,env(safe-area-inset-bottom));transform:none;gap:4px;width:min(24rem,50vw);max-height:calc(100vh - 12px);overflow-y:auto;padding:.55em .6em .5em}#m94 .col .btn,#m94 .col .btn.pri{padding:.28em .65em;font-size:clamp(12px,2vw,16px)}#m94 .desc{display:block;min-height:0;font-size:clamp(11px,1.5vw,12px);padding:.32em .45em;line-height:1.3}body.menu94 #padCheck{left:max(8px,env(safe-area-inset-left));right:auto;bottom:max(8px,env(safe-area-inset-bottom));max-width:46vw;font-size:11px;white-space:nowrap}#m94 .links .btn{all:unset;cursor:pointer;color:#f0e4c8;font:500 .62em/1.3 "Iowan Old Style",Palatino,Georgia,serif;font-size:clamp(10px,1.35vw,12px);border-bottom:1px solid rgba(240,228,200,.55);padding:0;background:none;box-shadow:none;transform:none;border-radius:0}}
`; document.head.appendChild(st); }
/* v105 codex: title chrome has no background canvas or animation loop. */
function menuChrome94(show) {
  if (document.body.classList.contains('menu94') === show) return;
  document.body.classList.toggle('menu94', show); emit84('hh:menu', {phase:show?'show':'hide'});
}
/* v105 codex: keep the title UI while removing the retired canvas renderer. */
function menu94Build() {
  const p = scr.querySelector('.panel'); if (!p || p.querySelector('#m94')) return;
  const m = document.createElement('div'); m.id = 'm94';
  const ver = 'v' + (RELEASE83 && RELEASE83.version ? RELEASE83.version + '.' + (RELEASE83.point || 0) : '');
  m.innerHTML = `<div class="ttl"><svg class="emb" viewBox="0 0 120 44"><path d="M8 40L30 8l22 32zM38 40L60 4l22 36zM68 40L90 8l22 32z" fill="#b8352a" stroke="#2a1d14" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 40L30 26l8 14M52 40L60 24l8 16M82 40L90 26l8 14" fill="#f6ecd6" opacity=".9"/></svg><h1>Esmaru: Those Who Come Home</h1><div class="ver">${ver}</div></div><div class="col"></div>`;
  const col = m.querySelector('.col'), links = document.createElement('div'), desc = document.createElement('div'); links.className = 'links'; desc.className = 'desc';
  const take = (sel, icon, title, sub) => { const b = p.querySelector(sel); if (!b) return null; const tip = b.querySelector('small') ? b.querySelector('small').textContent : ''; b.dataset.desc94 = tip;
    if (title) b.innerHTML = ICON94[icon] + `<span>${title}${sub ? `<small>${sub}</small>` : ''}</span>`; col.appendChild(b); return b; };
  const cont = p.querySelector('[data-a=continue]'); if (cont) { const nm = cont.childNodes[0] && cont.childNodes[0].textContent ? cont.childNodes[0].textContent.replace(/^Continue:\s*/, '') : ''; take('[data-a=continue]', 'cont', 'Continue', htmlText67(nm)); }
  const camp = take('#newCampaign70', 'campaign', 'Valle de la Ceniza', 'First Light'); if (camp) { camp.dataset.desc94 = 'First Light — Castile, 1495. You leave as steward with a stolen charter. Fourteen people already live in Valle de la Ceniza. Seven shipmates sail with you.'; camp.classList.add('pri'); if (cont) cont.classList.remove('pri'); }
  const dark112 = take('#newDarkPath112', 'campaign', 'Valle de la Ceniza', 'Dark Path'); if (dark112) dark112.dataset.desc94 = 'Dark Path — the same island, the same people. You see easy land and you mean to take it: settlers, soldiers and the power to rule.';
  if (cont) cont.classList.add('pri');
  take('[data-a=worlds]', 'worlds', 'Your Worlds');
  take('[data-a=new-creative]', 'creative', 'Creative Mode', 'Build freely');
  const set = take('[data-a=settings]', 'settings', 'Settings', 'Controls and comfort'); if (set) { set.classList.remove('sm'); set.dataset.desc94 = 'Controls, comfort, picture and sound.'; }
  for (const b of p.querySelectorAll(':scope>.btn')) { if (b.id === 'fresh836') b.textContent = 'Update to the latest files'; links.appendChild(b); }
  col.append(desc, links); p.appendChild(m);
  const show = b => { desc.textContent = (b && b.dataset.desc94) || ''; };
  col.addEventListener('pointerover', e => { const b = e.target.closest('.btn'); if (b) show(b); }); col.addEventListener('focusin', e => show(e.target.closest('.btn')));
  const watch = new MutationObserver(() => { const f = col.querySelector('.padfocus'); if (f) show(f); }); watch.observe(col, { subtree: true, attributes: true, attributeFilter: ['class'] });
  show(col.querySelector('.btn.pri') || col.querySelector('.btn'));
}
{ const old = titleScreen; titleScreen = function () { const r = old.apply(this, arguments); try { if (S.menu94 !== false) { menu94Build(); menuChrome94(true); } } catch (e) { logErr?.(e && e.message, 'menu94'); menuChrome94(false); } return r; }; }
{ const old = showScreen; showScreen = function () { const r = old.apply(this, arguments); try { if (document.body.classList.contains('menu94') && !(typeof DEMO94 !== 'undefined' && DEMO94.on && !DEMO94.live)) menuChrome94(false); } catch (_) {} return r; }; }
{ const old = hideScreen; hideScreen = function () { try { if (!(typeof DEMO94 !== 'undefined' && DEMO94.on && !DEMO94.live)) menuChrome94(false); } catch (_) {} return old.apply(this, arguments); }; }
{  HH.on("startGame:before",function(){ try { if (!(typeof DEMO94 !== 'undefined' && DEMO94.on && !DEMO94.live)) menuChrome94(false); } catch (_) {} },{id:"startGame@v101:31004",owner:"lead",order:-31004,stage:"startGame#57",direct:null}); }
if (!running && inMenu && scr && scr.querySelector('.panel [data-a=new-creative], .panel #newCampaign70') && S.menu94 !== false) { try { menu94Build(); menuChrome94(true); } catch (e) { logErr?.(e && e.message, 'menu94boot'); } }
/* The title films a creative Valle de la Ceniza sandbox. The normal start pipeline replaces its
   world in place; camera and storage guards retire before real slot actions. */
/* ===================== [SHELL v105] BEGIN · codex ===================== */
const DEMO94 = { on: false, live: false, boot: false, starting: false, realStart: false, snap: null, seed: 93093, wait: 0 };
if (S.menuWorld94 === undefined) S.menuWorld94 = true;
{ const ps = Storage.prototype.setItem, pr = Storage.prototype.removeItem, pc = Storage.prototype.clear; const KEPT94 = /^hh_(settings|studio16key)$/;   /* what is written for good while the title's island stands: the settings, and the key of the studio (055zzzzzzzx), which is typed there and was forgotten at the next start */
  Storage.prototype.setItem = function (k, v) { if (demo94IsSandbox() && this === window.localStorage && !KEPT94.test(String(k))) return; return ps.apply(this, arguments); };
  Storage.prototype.removeItem = function (k) { if (demo94IsSandbox() && this === window.localStorage && !KEPT94.test(String(k))) return; return pr.apply(this, arguments); };
  Storage.prototype.clear = function () { if (demo94IsSandbox() && this === window.localStorage) return; return pc.apply(this, arguments); };
}
function demo94Start() {
  if (DEMO94.on || DEMO94.realStart || S.menuWorld94 === false || running || CHARLAB_ON) return;
  DEMO94.on = DEMO94.boot = true;
  DEMO94.snap = JSON.parse(JSON.stringify(S)); DEMO94.slot = curSlot;
  DEMO94.hadSeed = Object.prototype.hasOwnProperty.call(window, '__seed'); DEMO94.oldSeed = window.__seed;
  window.__seed = DEMO94.seed; campaignIntent70 = false;
  DEMO94.starting = true;
  try { startGame('creative', false, true); }
  catch (e) { demo94Teardown('error'); logErr?.(e && e.message, 'demo94'); }
  finally { DEMO94.starting = false; DEMO94.demoSlot = curSlot; }
}
function demo94Teardown(reason) {
  clearTimeout(DEMO94.wait); DEMO94.wait = 0;
  if (!DEMO94.on && !DEMO94.live && !DEMO94.boot) return;
  // Restore the menu snapshot before the real start can select a slot or set campaign intent.
  try { menuSceneTeardown104(reason || 'startGame'); } catch (_) {}
  ++startGeneration105;
  DEMO94.on = DEMO94.live = DEMO94.boot = DEMO94.starting = false; DEMO94.realStart = true;
  if (DEMO94.snap) { for (const k in S) if (!(k in DEMO94.snap)) delete S[k]; Object.assign(S, DEMO94.snap); }
  // Settings remain writable on the title; keep changes the player saved there.
  try { Object.assign(S, JSON.parse(localStorage.getItem('hh_settings') || '{}')); } catch (_) {}
  if(curSlot===DEMO94.demoSlot)curSlot = DEMO94.slot;
  if(window.__seed===DEMO94.seed){if(DEMO94.hadSeed)window.__seed=DEMO94.oldSeed;else delete window.__seed;}
  DEMO94.snap = null;
  campaignIntent70 = false; running = false; paused = true; inMenu = true;
  document.body.classList.remove('menu94world', 'menu105live');
  P.flying = false; P.vx = P.vy = P.vz = 0;
  releaseHeldInput(); setHud(false);
}
loadingScreen = HH.host('loadingScreen', loadingScreen, 'loadingScreen#menu94');
HH.on('loadingScreen:gate', () => !demo94IsSandbox(), { id:'loadingScreen@v105:sandbox', owner:'codex', stage:'loadingScreen#menu94' });
openCampaign70 = HH.host('openCampaign70', openCampaign70, 'openCampaign70#menu94');
HH.on('openCampaign70:gate', () => !demo94IsSandbox(), { id:'openCampaign70@v105:sandbox', owner:'codex', stage:'openCampaign70#menu94' });
gate72Tick = HH.host('gate72Tick', gate72Tick, 'gate72Tick#menu94');
HH.on('gate72Tick:gate', () => !demo94IsSandbox(), { id:'gate72Tick@v105:sandbox', owner:'codex', stage:'gate72Tick#menu94' });
finishStart = HH.host('finishStart', finishStart, 'finishStart#menu94');
HH.on('finishStart:after', function () {
  if (!DEMO94.boot || DEMO94.realStart) return;
  DEMO94.boot = false; DEMO94.live = true;
  const keep = DEMO94.snap;
  for (const k in S) if (!(k in keep)) delete S[k];
  Object.assign(S, keep); S.viewmodel = false; applySettings();
  titleScreen(); running = true; inMenu = true; paused = false; setHud(false);
  document.body.classList.add('menu94world');
  const c = valeCentre82(); DEMO94.c = c ? { x:c.x, z:c.z } : { x:P.x, z:P.z };
  tod = .27;
  for (const el of document.querySelectorAll('#toast>*')) el.remove();
}, { id:'finishStart@v105:sandbox', owner:'codex', stage:'finishStart#menu94' });
/* ===================== [SHELL v105] END ===================== */
/* v105 codex: HH.menuScene94 is the sole title camera driver; the overwritten orbit is retired. */
HH.on('startGame:before', function () {
  if (DEMO94.starting) return;
  demo94Teardown('startGame'); DEMO94.realStart = true;
  clearTimeout(DEMO94.wait); DEMO94.wait = 0;
}, { id:'startGame@v105:demo-teardown', owner:'codex', order:-20000 });
titleScreen = HH.host('titleScreen', titleScreen, 'titleScreen#demo94');
HH.on('titleScreen:after', function () {
  if (DEMO94.live) { running = true; inMenu = true; paused = false; setHud(false); }
  else if (!DEMO94.on && !DEMO94.realStart && S.menuWorld94 !== false) {
    clearTimeout(DEMO94.wait); DEMO94.wait = setTimeout(demo94Start, 900);
  }
}, { id:'titleScreen@v105:demo-boot', owner:'codex', stage:'titleScreen#demo94' });
/* v105 codex: reuse the canonical HUD list when the title chrome is hidden. */
{ const st=document.createElement('style');st.textContent=CINEMATIC_HUD105.concat('#gate72').flatMap(id=>['body.menu94world '+id,'body.menu105live '+id]).join(',')/* v106 claudeA: the live title scene uses the one cinematic HUD list too */+'{display:none!important}';document.head.appendChild(st); }
settingsScreen=HH.host('settingsScreen',settingsScreen,'settingsScreen#menu94',true);   /* 28 Dec 2026: open to hooks that name no stage. Without it the corner map's switch (028), "Cinematic camera and lighting" (052) and the offline rows (055zzzzzzy) were never shown */
HH.on('settingsScreen:after',function(){
  if(scr.querySelector('[data-t=menuWorld94]'))return;
  const rows=[...scr.querySelectorAll('.row')],at=rows.find(x=>/Cinematic moments/.test(x.textContent))||rows[rows.length-1];
  if(at)at.insertAdjacentHTML('afterend',`<div class="row"><label>Live menu world<small>Use a live village on the next launch. Off uses a plain title.</small></label><button class="tog${S.menuWorld94!==false?' on':''}" data-t="menuWorld94" aria-label="toggle"></button></div>`);
},{id:'settingsScreen@v105:live-menu',owner:'codex',stage:'settingsScreen#menu94'});
if (!running && inMenu && S.menuWorld94 !== false) DEMO94.wait = setTimeout(demo94Start, 900);
window.VX84.demo = { get live() { return DEMO94.live; }, get on() { return DEMO94.on; }, setTod(v) { if(demo94IsSandbox())tod=v; }, next() { if(!demo94IsSandbox())return;const api=HH.menuScene94,names=api.list(),current=api.current();api.set(names[(names.indexOf(current?.name)+1)%names.length]); } };
/* ===================== [VISUALS v94] END ===================== */

/* ===================== NPC VISUALS 94.1 BEGIN =====================
   Render-only fixes: expression parity indoors and actual speaking/listening cues.
   No DNA, relationship, dialogue, simulation or save-schema changes. */
function npcSpeaking94(e) {
  if (!e) return false;
  const now = performance.now() / 1000, sp = e._speak835;
  // An authored line includes pauses and a lead-in; do not extend it with toast timing.
  if (sp) return now >= sp.t0 && now <= sp.t0 + sp.dur;
  return e._talkT > now * 1000 || e._life?.u === 'speak';
}
function interiorFace94(e, o, x, y, z, yaw, scale) {
  const f = faceOf(e, o);
  if (!f || f.dead || f.lid >= 1) return f;
  // Interior positions are room-local; outdoor entity coordinates cannot aim these eyes.
  delete f.lx; delete f.ly;
  const dx = IN.px - x, dz = IN.pz - z, dd = Math.hypot(dx, dz);
  if (dd > .4 && dd < 9) {
    const a = Math.atan2(Math.sin(Math.atan2(-dx, -dz) - yaw), Math.cos(Math.atan2(-dx, -dz) - yaw));
    if (Math.abs(a) < 1.7) {
      f.lx = clamp(a / .55, -1, 1);
      f.ly = clamp((1.5 - (y + 1.6 * (scale || 1))) / Math.max(1, dd) * 2, -1, 1);
    }
  }
  return f;
}
{ const old = faceOf; faceOf = function(e, o) {
  const f = old.apply(this, arguments);
  if (f && !f.dead && !(f.lid >= 1) && CINE69.scene?.actor === e && !o?.fight && !e._faceF) {
    const speaking = npcSpeaking94(e);
    f.listen834 = !speaking;
    if (!speaking) { delete f.talk; delete f.speak835; }
  }
  return f;
}; }
/* ===================== NPC VISUALS 94.1 END ===================== */

/* ===================== CHARACTER NATURALISM 95.0 BEGIN =====================
   Render-only deep pass: eased expression blending, saccadic gaze with lagged
   head follow, natural blinks (double blinks and blink-on-gaze-shift), richer
   micro-expressions, brow/mouth asymmetry, breathing with shoulder and chest
   motion, idle weight, gait overlap and contact, speech visemes from spoken
   text, listener reactions, and mood posture. Character DNA and save format
   are unchanged. */
const NAT95 = { face: new Map(), ver: '95.0' };
function nat95Ease(cur, tgt, rate, dt) {
  return cur + (tgt - cur) * (1 - Math.exp(-rate * Math.max(0, dt)));
}
function nat95State(uid) {
  let st = NAT95.face.get(uid);
  if (!st) {
    st = {
      c: { lid: 0, jaw: 0, smile: 0, brow: 0, browIn: 0, wide: 0 },
      gx: 0, gy: 0, tx: 0, ty: 0, sx: 0, sy: 0,
      sac: 0, sacD: .05, hx: 0, hy: 0, holdUntil: 0,
      blinks: [], sawBlink: 0, last: performance.now() / 1000,
      lastM: 0, stopM: 0, bodyLast: performance.now() / 1000, seeded: 0
    };
    NAT95.face.set(uid, st);
    if (NAT95.face.size > 420) NAT95.face.delete(NAT95.face.keys().next().value);
  }
  return st;
}
function nat95QueueBlink(st, t0, dur) {
  if (S.reduce) return;
  st.blinks.push({ t0, dur: dur || .13 });
}
function nat95MergeReact(o, extra) {
  const R = o.react || {}, out = {};
  for (const k of ['tp', 'ty', 'tr', 'hp', 'hy', 'hr', 'al', 'ar', 'az', 'dn', 'kl', 'kr', 'lf', 'rf'])
    out[k] = (R[k] || 0) + (extra[k] || 0);
  for (const k in R) if (!(k in out)) out[k] = R[k];
  o.react = out;
}

{ const old = faceUniforms;
  faceUniforms = function (pr, dn, age, opts) {
    const r = old.apply(this, arguments);
    try { nat95ApplyFace(pr, dn, age, opts); } catch (err) { logErr?.(err && err.message, 'nat95face'); }
    return r;
  };
}

function nat95ApplyFace(pr, dn, age, opts) {
  if (!pr || !pr.u || !pr.u.uF0 || !dn) return;
  const now = performance.now() / 1000, st = nat95State(dn.uid);
  const dt = Math.min(.1, Math.max(0, now - st.last));
  st.last = now;
  const S2 = typeof FST !== 'undefined' ? FST.get(dn.uid) : null;
  const t = (S2 && S2.tO) || (opts && opts.face) || {};
  const red = S.reduce ? .5 : 1;
  const rates = {
    lid: t.dead ? 16 : 10,
    jaw: (t.talk || t.speak835) ? 20 : 9.5,
    smile: 4.1,
    brow: 5.4,
    browIn: 5.0,
    wide: 7.2
  };
  const c = st.c;
  for (const k of ['lid', 'jaw', 'smile', 'brow', 'browIn', 'wide']) {
    const tgt = t[k] || 0;
    let rate = rates[k];
    /* Onset vs decay: smiles and brows ease in a little slower than they would snap,
       and hang on the way down so emotion doesn't pop off. Jaw/lids stay quick. */
    if (k === 'smile' || k === 'brow' || k === 'browIn')
      rate = tgt > c[k] ? (k === 'smile' ? 3.4 : 4.6) : (k === 'smile' ? 2.3 : 3.1);
    if (k === 'wide') rate = tgt > c[k] ? 8.4 : 4.2;
    c[k] = nat95Ease(c[k], tgt, rate * (S.reduce ? 1.25 : 1), dt);
  }

  /* Saccades: jump to a new look target, then hold, instead of sliding there. */
  const wantX = (S2 && S2.tO && S2.tO.lx !== undefined) ? S2.tO.lx : 0;
  const wantY = (S2 && S2.tO && S2.tO.ly !== undefined) ? S2.tO.ly : 0;
  const jump = Math.hypot(wantX - st.tx, wantY - st.ty);
  if (st.sac <= 0 && now > st.holdUntil && jump > .085) {
    st.sx = st.gx; st.sy = st.gy; st.tx = wantX; st.ty = wantY;
    const d = Math.hypot(st.tx - st.sx, st.ty - st.sy);
    st.sacD = Math.max(.026, Math.min(.08, .028 + d * .038));
    st.sac = st.sacD;
    st.holdUntil = now + st.sacD + .09 + Math.random() * .28;
    if (d > .52 && Math.random() < .65 && !t.dead && !(t.lid >= 1))
      nat95QueueBlink(st, now + .02, .1 + Math.random() * .03);
  }
  if (st.sac > 0) {
    st.sac -= dt;
    const u = 1 - Math.max(0, st.sac) / Math.max(1e-4, st.sacD);
    const e = u * u * (3 - 2 * u);
    const over = Math.sin(Math.PI * Math.min(1, u)) * .12;
    st.gx = st.sx + (st.tx - st.sx) * (e + over * (u < .85 ? 0 : .15));
    st.gy = st.sy + (st.ty - st.sy) * (e + over * (u < .85 ? 0 : .15));
    if (st.sac <= 0) { st.gx = st.tx; st.gy = st.ty; }
  } else {
    st.gx += ((st.tx - st.gx) * 2.4 + Math.sin(now * 11.2 + (dn.uid || 1)) * .005) * dt * red;
    st.gy += ((st.ty - st.gy) * 2.4 + Math.sin(now * 9.4 + (dn.uid || 1) * 2) * .0035) * dt * red;
  }
  st.gx = Math.max(-1.15, Math.min(1.15, st.gx));
  st.gy = Math.max(-1.15, Math.min(1.15, st.gy));
  /* Head follows the eyes more slowly than the eyes themselves move. */
  st.hx = nat95Ease(st.hx, st.gx, 3.3, dt);
  st.hy = nat95Ease(st.hy, st.gy, 3.0, dt);

  /* Blinks: pick up the existing timer, add double blinks, close faster than open. */
  let blink = 0, blinkL = 0, blinkR = 0;
  if (!t.dead && !(t.lid >= 1)) {
    if (S2 && S2.bt >= 0 && !st.sawBlink) {
      st.sawBlink = 1;
      const dur = t.lid > .35 ? .26 : .125;
      nat95QueueBlink(st, now, dur);
      if (Math.random() < .24) nat95QueueBlink(st, now + .08 + Math.random() * .11, .1);
    }
    if (S2 && S2.bt < 0) st.sawBlink = 0;
    for (const b of st.blinks) {
      const k = (now - b.t0) / b.dur;
      if (k >= 0 && k <= 1) {
        const w = k < .36 ? k / .36 : 1 - (k - .36) / .64;
        const v = w * w * (3 - 2 * w);
        blink = Math.max(blink, v); blinkL = Math.max(blinkL, v);
      }
      const k2 = (now - b.t0 - .014) / b.dur;
      if (k2 >= 0 && k2 <= 1) {
        const w2 = k2 < .36 ? k2 / .36 : 1 - (k2 - .36) / .64;
        blinkR = Math.max(blinkR, w2 * w2 * (3 - 2 * w2));
      }
    }
    st.blinks = st.blinks.filter(b => now < b.t0 + b.dur + .04);
  }

  let jaw = c.jaw;
  if (t.talk && !t.speak835) {
    const u = dn.uid || 1;
    const syl = Math.sin(now * 6.35 + u) * .55 + Math.sin(now * 10.9 + u * 1.7) * .28 + Math.sin(now * 15.1 + u * .31) * .17;
    const gate = Math.sin(now * 1.52 + u * .7) > -.22 ? 1 : .12;
    const shut = Math.max(0, -Math.sin(now * 13.4 + u));
    jaw = Math.max(jaw, (.07 + .27 * Math.max(0, syl) * gate) * (1 - shut * .55));
  }

  /* Looking down drops the upper lid a little more; a genuine smile squints. */
  const gazeLid = Math.max(0, -st.gy) * .16 + Math.max(0, st.gy) * -.05;
  const cheek = Math.max(0, c.smile) * .22;
  let lid = Math.min(1, Math.max(c.lid, blink) + gazeLid);
  if (cheek > .04 && blink < .45) lid = Math.min(1, Math.max(lid, cheek * .55));
  /* Viseme contrast: closed stays closed (pauses / M B P), vowels open a bit more. */
  if (t.speak835 || t.talk) {
    if (jaw < .07) jaw *= .35;
    else jaw = Math.min(1, .04 + jaw * 1.18);
  }
  const smile = Math.max(-1, Math.min(1, c.smile));
  gl.uniform4f(pr.u.uF0, lid, Math.min(1, jaw), smile, c.brow);
  gl.uniform4f(pr.u.uF1, c.browIn, c.wide, st.gx, st.gy);

  const liveAsym = ((dn.browAsym ?? .5) - .5) * .45 + ((dn.mouthTilt ?? .5) - .5) * .35
    + (S2 && S2.mk === 'smirk' ? .28 * Math.sin(Math.PI * Math.min(1, (now - (S2.m0 || now)) / .7)) : 0);
  try {
    const lm = (typeof faceLMd === 'function' ? faceLMd : faceLM)(dn, age);
    if (pr.u.uBrw) gl.uniform4f(pr.u.uBrw, lm.brow[0], lm.brow[1], lm.brow[2], liveAsym);
    if (pr.u.uEye2) {
      const eo = .64 - .28 * g5(dn, 'lidHeavy');
      const eyeAsym = ((dn.eyeAsym ?? .5) - .5) * .014 + liveAsym * .007 + (blinkR - blinkL) * .012;
      gl.uniform4f(pr.u.uEye2, lm.tilt, eo, lm.eyeV || 1, (lm.asym || 0) + eyeAsym);
    }
  } catch (_) {}
  if (S2) { S2.lx = st.gx; S2.ly = st.gy; S2.lidO = lid; S2.jawO = Math.min(1, jaw); }
}

{ const old = poseBones;
  poseBones = function (base, D, dn, anim, mvf, t, o) {
    o = o || {};
    try { o = nat95PrepBody(D, dn, anim, mvf, t, o); } catch (err) { logErr?.(err && err.message, 'nat95body'); }
    return old.call(this, base, D, dn, anim, mvf, t, o);
  };
}

function nat95PrepBody(D, dn, anim, mvf, t, o) {
  o = Object.assign({}, o);
  const now = typeof t === 'number' ? t : performance.now() / 1000;
  const st = nat95State(dn.uid);
  const gap16 = Math.max(0, now - st.bodyLast), dt = Math.min(.1, gap16);
  st.bodyLast = now;
  const m = Math.min(1, mvf || 0);
  const red = S.reduce ? .4 : 1;
  const ph = anim || 0;
  const spd = o.spd || 0;
  const tag = o.face && o.face.life834 || 'ordinary';
  const mood = o.face && o.face._mood95;
  const extra = { tp: 0, ty: 0, tr: 0, hp: 0, hy: 0, hr: 0, al: 0, ar: 0, az: 0, dn: 0, kl: 0, kr: 0 };

  /* Eyes lead; the head catches up with lag stored in st.hx / st.hy. */
  if (!o.fight && !(o.face && (o.face.dead || o.face.lid >= 1))) {
    o.gaze = (o.gaze || 0) + st.hx * .26 * red;
    extra.hp += st.hy * .15 * red;
    extra.hr += st.hx * .055 * red;
  }

  if (!o.fight && !(o.face && (o.face.dead || o.face.lid >= 1))) {
    const run = (typeof gait99RunAmt === 'function') ? gait99RunAmt(spd, m) : Math.max(0, Math.min(1, (spd - 2.75) / 2.5)) * m;
    let bpm = 13 + m * 7 + run * 14;
    if (tag === 'fear') bpm += 8;
    else if (tag === 'anger') bpm += 4;
    else if (tag === 'grief' || tag === 'ill') bpm -= 3;
    if (mood < 30) bpm -= 2;
    bpm = Math.max(8, Math.min(34, bpm));
    /* 29 Dec 2026: what the body has just done sets its breath, hills too (HH.breath16, 055zzzzzzzv); feelings still come on top */
    const W16 = HH.breath16 ? HH.breath16.of(dn, st, gap16, m > .04 ? spd : 0) : null, deep16 = W16 ? HH.breath16.rules.deep(W16.e) : 1;
    if (W16) bpm = Math.max(8, Math.min(48, HH.breath16.rules.rate(W16.e) + (tag === 'fear' ? 8 : tag === 'anger' ? 4 : tag === 'grief' || tag === 'ill' ? -3 : 0) - (mood < 30 ? 2 : 0))); if (W16 && W16.still) bpm = 0;   /* the wind knocked out: no breath at all for a moment */
    st.deep16 = deep16;
    const u = (dn.uid || 7) * .17;
    /* the breath runs on its own clock: the rate times the time of day jumped by whole breaths, so the trunk shivered whenever somebody's speed changed */
    st.br95 = st.br95 == null ? now * (bpm / 60) * Math.PI * 2 + u : st.br95 + dt * (bpm / 60) * Math.PI * 2;
    const raw = Math.sin(st.br95);
    const inh = raw > 0 ? Math.pow(raw, .72) : -Math.pow(-raw, 1.28);
    const depth = (W16 ? .013 * (1 + .55 * (deep16 - 1)) : .013 + run * .01) * (tag === 'grief' ? .68 : tag === 'fear' ? .82 : 1) * red;
    extra.tp += -inh * depth * 1.55;
    extra.dn += -inh * depth * .32;
    extra.al += -inh * depth * .95;
    extra.ar += -inh * depth * .95;
    extra.hp += inh * depth * .48;
  }

  if (m > .04 && !o.fight && !o.work) {
    const W = WALKS[dn.walk] || WALKS.normal;
    const arm = W[1];
    const run = (typeof gait99RunAmt === 'function') ? gait99RunAmt(spd, m) : Math.max(0, Math.min(1, (spd - 2.75) / 2.5)) * m;
    const dly = Math.sin(ph - .34) - Math.sin(ph);
    extra.al += -dly * .17 * m * arm * red;
    extra.ar += dly * .17 * m * arm * red;
    extra.hp += (Math.abs(Math.sin(ph - .48)) - Math.abs(Math.sin(ph))) * .032 * m * red;
    extra.dn += Math.max(0, 1 - Math.abs(Math.sin(ph)) * 2) * .011 * m * (1 + run) * red;
    o.gH = (o.gH || 0) + run * .1;
    o.gKb = (o.gKb || 0) + run * .13;
    if (st.lastM > m + .18) st.stopM = 1;
    st.stopM = Math.max(0, (st.stopM || 0) - dt * 2.4);
    if (st.stopM > 0) {
      const k = st.stopM * red;
      extra.al += Math.sin(ph + .4) * .12 * k;
      extra.ar += -Math.sin(ph + .4) * .12 * k;
      extra.hp += Math.sin(ph) * .03 * k;
    }
    st.lastM = m;
  } else st.lastM = m;

  /* Mood shows in the spine even while walking; idle uses the older life layer too. */
  if (!o.fight) {
    const id = Math.max(.22, 1 - m * .65) * red;
    if (tag === 'grief' || tag === 'hurt' || (mood != null && mood < 32)) {
      extra.tp += .075 * id; extra.hp -= .11 * id; extra.al += .07 * id; extra.ar += .07 * id;
    } else if (tag === 'anger') {
      extra.tp += .05 * id; extra.hp += .03 * id; extra.az += .045 * id;
    } else if (tag === 'fear') {
      extra.tp += .025 * id; extra.hp -= .045 * id; extra.al -= .05 * id; extra.ar -= .05 * id;
    } else if (tag === 'friend' || (mood != null && mood > 72)) {
      extra.tp -= .032 * id; extra.hp += .04 * id;
    }
  }
  nat95MergeReact(o, extra);
  return o;
}

{ const old = bodyLife834;
  bodyLife834 = function (A, dn, o, t) {
    old.call(this, A, dn, o, t);
    try { nat95LifeExtra(A, dn, o, t); } catch (err) { logErr?.(err && err.message, 'nat95life'); }
  };
}

function nat95LifeExtra(A, dn, o, t) {
  const id = Math.max(0, 1 - (A.m || 0) * 2.5);
  if (id <= .01) return;
  const red = S.reduce ? .5 : 1, g = id * red;
  const u = (+dn.uid || 7) % 100003;
  const listen = !!(o.face && o.face.listen834);
  const st = LIFE834.st.get(u);
  if (st) {
    A.lz += Math.max(0, st.shift) * .4 * g;
    A.rz -= Math.max(0, -st.shift) * .4 * g;
  }
  /* v1.12.27 claudeA · Jessie (IMG_2442): resting on one leg tilts the hips about 4 degrees while the shoulders stay
     level, and the people standing in the video settle on a leg and stay there; the older layer tilted about 2.5. */
  if (st && !o.seat && !o.sit && !o.ride) {
    A.P0[3] += st.shift * .55 * g;
    A.T1[2] -= st.shift * .95 * g;
    A.P0[0] -= Math.abs(st.shift) * .02 * g;
  }
  if (listen && st && !S.reduce) {
    const now = performance.now() / 1000;
    if (!st.react95T) st.react95T = now + 1.4 + rnd834(u, 400) * 3;
    if (now > st.react95T) {
      st.react95K = ['nod', 'dnod', 'tilt', 'brow'][(rnd834(u, 420 + Math.floor(now)) * 4) | 0];
      st.react95T0 = now;
      st.react95T = now + 2.6 + rnd834(u, 401) * 4.2;
    }
    if (st.react95T0 !== undefined) {
      const q = now - st.react95T0, sp = -LIFE834.SIGN;
      if (st.react95K === 'dnod' && q < 1.2)
        A.H1[0] += sp * -Math.sin(q * Math.PI * 3.3) * .065 * id;
      else if (st.react95K === 'tilt' && q < 1.5)
        A.H1[2] += Math.sin(Math.PI * Math.min(1, q / 1.5)) * .1 * id;
    }
  }
}

{ const old = faceOf;
  faceOf = function (e, o) {
    const f = old.apply(this, arguments);
    if (!f || !e) return f;
    try {
      f._mood95 = (e.v && e.v.mood) ?? 60;
      if (!f.dead && !(f.lid >= 1) && f.listen834 && !f.speak835 && !(o && o.fight)) {
        f.brow = Math.max(f.brow || 0, .12);
        f.wide = Math.max(f.wide || 0, .05);
        if (f.life834 !== 'anger' && f.life834 !== 'grief')
          f.smile = Math.max(f.smile ?? 0, .08);
      }
      if (!f.dead && f._mood95 > 75 && (f.smile ?? 0) < .18 && !(o && o.fight))
        f.smile = Math.max(f.smile ?? 0, .18);
    } catch (_) {}
    return f;
  };
}

{ const old = npcSay;
  npcSay = function (e, text, ms) {
    try {
      if (e && text && typeof speakNow835 === 'function') {
        const sp = e._speak835, now = performance.now() / 1000;
        if (!sp || now > sp.t0 + sp.dur) speakNow835(e, text);
      }
    } catch (_) {}
    return old.apply(this, arguments);
  };
}

/* v1.12.27 claudeA · Jessie spent about a third of their standing time with hands clasped in front (IMG_2442); ordinary
   people held that pose one time in six before. */
try { if (typeof MOODPOSE834 !== 'undefined') MOODPOSE834.ordinary = [['rest', 3], ['clasp', 2]]; } catch (_) {}
try { window.NAT95 = NAT95; } catch (_) {}
/* ===================== CHARACTER NATURALISM 95.0 END ===================== */


/* ===================== CHARACTER NATURALISM 96.0 BEGIN =====================
   Follow-up to NAT95: foot-stride match, stronger opposite arm swing, run elbow
   relaxation (less T-rex pump), stop follow-through, idle look-around and stance
   fidgets, turn-in-place with the head leading the body, and hand/wrist rest.
   DNA and saves are unchanged. */
function nat96PrepBody(D, dn, anim, mvf, t, o) {
  o = Object.assign({}, o);
  const now = typeof t === 'number' ? t : performance.now() / 1000;
  const st = nat95State(dn.uid);
  const dt = Math.min(.1, Math.max(0, now - (st.body96 || now)));
  st.body96 = now;
  const m = Math.min(1, mvf || 0);
  const red = S.reduce ? .4 : 1;
  const ph = anim || 0;
  const spd = o.spd || 0;
  const run = (typeof gait99RunAmt === 'function') ? gait99RunAmt(spd, m) : Math.max(0, Math.min(1, (spd - 2.75) / 2.5)) * m;
  const extra = { tp: 0, ty: 0, tr: 0, hp: 0, hy: 0, hr: 0, al: 0, ar: 0, az: 0, dn: 0, kl: 0, kr: 0, lf: 0, rf: 0 };

  /* A slightly longer stride cuts skating without a goose-step. */
  if (m > .04) o.gSt = (o.gSt || 1) * 1.02;

  if (m > .04 && !o.fight && !o.work) {
    const arm = ((typeof WALKS !== 'undefined' && WALKS[dn.walk]) || (WALKS && WALKS.normal) || [1, 1])[1] || 1;
    extra.al += -Math.sin(ph) * (.03 + run * .04) * m * arm * red;
    extra.ar += Math.sin(ph) * (.03 + run * .04) * m * arm * red;
    extra.lf -= run * .18 * red;
    extra.rf -= run * .18 * red;
    /* Heel stays down a touch longer at contact. */
    const plantL = Math.max(0, -Math.sin(ph));
    const plantR = Math.max(0, Math.sin(ph));
    extra.kl += plantL * .045 * m * red;
    extra.kr += plantR * .045 * m * red;
  }

  /* Trigger follow-through whenever speed is falling, not only on a hard snap. */
  if (st.lastM > m + .045) st.stopM = Math.max(st.stopM || 0, Math.min(1.05, st.lastM * .9 + .2));
  if ((st.stopM || 0) > 0 && m < .85) {
    const k = st.stopM * red;
    extra.al += Math.sin(ph + .55) * .16 * k;
    extra.ar += -Math.sin(ph + .55) * .16 * k;
    extra.hp += Math.sin(ph) * .04 * k;
    extra.tp += .03 * k;
  }

  /* Idle fidgets: glance aside, settle the wrists, shift the standing foot. */
  const idle = Math.max(0, 1 - m * 2.2);
  if (idle > .15 && !o.fight && !(o.face && (o.face.dead || o.face.lid >= 1))) {
    if (!st.fidT) st.fidT = now + .8 + Math.random() * 2.2;
    /* v1.12.27 claudeA · timing from Jessie standing (IMG_2442, pants-pulling moments left out): a glance turns the head
       about 20 degrees in a third of a second, holds 2 to 4 s, and comes back as quickly; now and then they look right
       round over a shoulder (head about 75 degrees, chest following a little, weight onto the far leg) for 2 to 3 s. */
    if (now > st.fidT) {
      const r = Math.random(), F = o.face || {};
      const calm = !(F.listen834 || F.speak835 || F.talk) && !o.carry63 && !o.work && !o.seat && !o.sit;
      st.fidK = r < .42 ? 'glance' : r < .64 ? 'shift' : r < .78 ? 'wrist' : r < .9 ? 'lookdown' : calm ? 'behind' : 'glance';
      st.fidT0 = now;
      st.fidD = st.fidK === 'glance' ? 2 + Math.random() * 2 : st.fidK === 'behind' ? 2.2 + Math.random() * 1.1 : st.fidK === 'shift' ? 1.8 : 1.2;
      st.fidT = now + st.fidD + .5 + Math.random() * 3.4;
      st.fidS = Math.random() < .5 ? -1 : 1;
      if (st.fidK === 'glance') {
        st.fidGx = st.fidS * (.35 + Math.random() * .55);
        st.fidGy = (Math.random() - .45) * .4;
      }
    }
    if (st.fidT0 !== undefined) {
      const q = now - st.fidT0, D = st.fidD || 1.5;
      const env = Math.sin(Math.PI * Math.min(1, q / 1.35));
      const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      if (st.fidK === 'glance' && q < D) {
        st.tx = st.fidGx || 0;
        st.ty = st.fidGy || 0;
        extra.hy += (st.fidGx || 0) * .12 * ss(q / .35) * ss((D - q) / .4) * idle * red;
      } else if (st.fidK === 'behind' && q < D) {
        const k = ss(q / .6) * ss((D - q) / .6) * idle * red, sd = st.fidS || 1;
        st.tx = sd * 1.15 * (q < D - .45 ? 1 : 0);
        st.ty = 0;
        extra.hy += sd * .82 * k;
        extra.ty += sd * .3 * k;
        extra.tr -= sd * .035 * k;
        extra.hr += sd * .03 * k;
      } else if (st.fidK === 'shift' && q < 1.8) {
        extra.tr += (st.fidS || 1) * Math.sin(Math.PI * Math.min(1, q / 1.8)) * .035 * idle * red;
        extra.hr -= extra.tr * .4;
      } else if (st.fidK === 'lookdown' && q < 1.2) {
        extra.hp -= env * .07 * idle * red;
        st.ty = -0.45 * env;
      }
    }
    /* Soft hanging wrists while standing or listening. */
    extra.lf += .09 * idle * red;
    extra.rf += .08 * idle * red;
  }

  nat95MergeReact(o, extra);
  return o;
}

{ const old = poseBones;
  poseBones = function (base, D, dn, anim, mvf, t, o) {
    o = o || {};
    try { if (typeof nat96PrepBody === 'function') o = nat96PrepBody(D, dn, anim, mvf, t, o); } catch (err) { logErr?.(err && err.message, 'nat96body'); }
    return old.call(this, base, D, dn, anim, mvf, t, o);
  };
}

{ /* HH-TODO: Changes arguments or receiver passed to original (v101:31520). */ const old = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    opts = opts || {};
    try {
      if (dn && typeof yaw === 'number' && !(opts && opts.fight)) {
        const st = nat95State(dn.uid);
        const now = performance.now() / 1000;
        const dt = Math.min(.1, Math.max(0, now - (st.yawT || now)));
        st.yawT = now;
        if (st.bodyYaw === undefined) { st.bodyYaw = yaw; st.headYaw = yaw; }
        /* v118.2 claudeA (A02): whoever you start talking to is already turned to you when the scene opens, instead of swinging round for a second */
        { const sc = typeof CINE69 !== 'undefined' ? CINE69.scene : null, ac = sc && sc.actor; if (ac && ac.v && ac.v.dna && ac.v.dna.uid === dn.uid && st.snap118 !== sc) { st.snap118 = sc; st.bodyYaw = yaw; st.headYaw = yaw; } }
        let dh = yaw - st.headYaw;
        while (dh > Math.PI) dh -= Math.PI * 2;
        while (dh < -Math.PI) dh += Math.PI * 2;
        st.headYaw += dh * (1 - Math.exp(-8.2 * dt));
        let db = yaw - st.bodyYaw;
        while (db > Math.PI) db -= Math.PI * 2;
        while (db < -Math.PI) db += Math.PI * 2;
        /* v1.12.26 claudeA · turning on the spot, measured from Jessie (IMG_2437): a half turn takes 1.2 to 1.5 s and peaks
           near 130 degrees a second, smooth at both ends; the head leads by up to 30 degrees, the shoulders lead the hips a
           little, and the feet step round (one step per 45 to 60 degrees). Walking keeps the old quick follow. */
        const still124 = (mvf || 0) < .12 && !(opts && (opts.seat || opts.sit || opts.ride || opts.corpse63));
        if (still124) {
          const wn = 4.6, acc = wn * wn * db - 2 * wn * (st.bodyW || 0);
          st.bodyW = Math.max(-2.4, Math.min(2.4, (st.bodyW || 0) + acc * dt));
          if (Math.abs(db) < .004 && Math.abs(st.bodyW) < .02) st.bodyW = 0;
          st.bodyYaw += st.bodyW * dt;
        } else {
          const k = 1 - Math.exp(-3.15 * dt);
          st.bodyW = dt > 0 ? db * k / dt : 0;
          st.bodyYaw += db * k;
        }
        let lead = st.headYaw - st.bodyYaw;
        while (lead > Math.PI) lead -= Math.PI * 2;
        while (lead < -Math.PI) lead += Math.PI * 2;
        /* a neck turns about 70 degrees; turning on the spot, Jessie's head stays within about 30 degrees of her shoulders */
        { const cap = still124 ? .6 : 1.25; if (Math.abs(lead) > cap) { lead = Math.sign(lead) * cap; st.headYaw = st.bodyYaw + lead; } }
        opts = Object.assign({}, opts);
        opts.gaze = (opts.gaze || 0) + lead * (S.reduce ? .45 : 1);
        if (still124) {
          const w = Math.abs(st.bodyW || 0);
          st.turnPh = (st.turnPh || 0) + w * dt * 2.5; /* v1.12.29: IMG_2448, feet in view: a half turn is a pivot and one big step, about two foot moves, not three or four */
          st.turnK = (st.turnK || 0) + ((w > .22 ? Math.min(1, (w - .12) / .9) : 0) - (st.turnK || 0)) * Math.min(1, dt * 7);
          opts.turn124 = { k: st.turnK, ph: st.turnPh, chest: Math.max(-.3, Math.min(.3, lead * .35)), dir: Math.sign(st.bodyW || 0) };
        } else { st.turnK = 0; }
        yaw = st.bodyYaw;
      }
      /* v118.2 claudeA (A01): bodies stand on the drawn ground. Physics rests a body on the highest corner of its footprint, so on a
         slope the feet hung up to half a metre above the smoothed surface; draw them down to the surface under the body instead. */
      if (typeof terrainPoint111 === 'function' && !(opts && (opts.fight || opts.noGround118)) && !(typeof IN !== 'undefined' && IN.on) && !(typeof CAS !== 'undefined' && CAS.on) && !(typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON) && !(typeof CINE84 !== 'undefined' && CINE84.on)) {
        const gp = terrainPoint111(x, z); if (gp !== null && gp < y - .015 && y - gp < .62) y = gp + .01; }
    } catch (_) {}
    return old.call(this, dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L);
  };
}

try { window.NAT96 = { ver: '96.0' }; } catch (_) {}
/* ===================== CHARACTER NATURALISM 96.0 END ===================== */

/* ===================== RIG 97.0 BEGIN =====================
   Practical full-human game rig (56 bones). Indices 0-10 keep their
   old semantic roles so face-shader head checks (bone 2) and saves/DNA
   stay compatible. New bones 11-55 are spine, neck, jaw, clavicles,
   forearm twist, hands, feet, toes and 5x3 fingers per side.
   Proportions come from existing bodyDims / DNA. Distant or low-uniform
   devices collapse extra bones into a smaller upload set. */
const RIG97 = {
  ver: '97.0',
  N: 56,
  cap: 56,
  tex: false,
  maxV: 0,
  names: [
    'hips','chest','head','lUpperArm','lForeArm','rUpperArm','rForeArm','lThigh','lShin','rThigh','rShin',
    'spine1','spine2','neck1','neck2','jaw','lClavicle','rClavicle','lForeTwist','lHand','rForeTwist','rHand',
    'lFoot','lToe','rFoot','rToe',
    'lThumb0','lThumb1','lThumb2','lIndex0','lIndex1','lIndex2','lMiddle0','lMiddle1','lMiddle2','lRing0','lRing1','lRing2','lPinky0','lPinky1','lPinky2',
    'rThumb0','rThumb1','rThumb2','rIndex0','rIndex1','rIndex2','rMiddle0','rMiddle1','rMiddle2','rRing0','rRing1','rRing2','rPinky0','rPinky1','rPinky2'
  ],
  stats: { poseMs: 0, lastBones: 0, cap: 56, tex: false, bench40: 0 }
};

function rig97Parents() {
  const P = new Array(56);
  P[0] = -1;
  P[11] = 0; P[12] = 11; P[1] = 12;
  P[13] = 1; P[14] = 13; P[2] = 14;
  P[15] = 2;
  P[16] = 1; P[3] = 16; P[4] = 3; P[18] = 4; P[19] = 18;
  P[17] = 1; P[5] = 17; P[6] = 5; P[20] = 6; P[21] = 20;
  P[7] = 0; P[8] = 7; P[22] = 8; P[23] = 22;
  P[9] = 0; P[10] = 9; P[24] = 10; P[25] = 24;
  for (let s = 0; s < 2; s++) {
    const hand = s ? 21 : 19, base = s ? 41 : 26;
    for (let f = 0; f < 5; f++) {
      P[base + f * 3] = hand;
      P[base + f * 3 + 1] = base + f * 3;
      P[base + f * 3 + 2] = base + f * 3 + 1;
    }
  }
  return P;
}

function rig97Order(par) {
  const N = par.length, done = new Uint8Array(N), order = [];
  function visit(i) {
    if (done[i]) return;
    if (par[i] >= 0) visit(par[i]);
    done[i] = 1;
    order.push(i);
  }
  for (let i = 0; i < N; i++) visit(i);
  return order;
}

function rig97InstallSkeleton() {
  const N = 56;
  RIG97.par = rig97Parents();
  RIG97.order = rig97Order(RIG97.par);
  HPAR.length = 0;
  for (let i = 0; i < N; i++) HPAR.push(RIG97.par[i]);
  while (HM.loc.length < N) {
    HM.loc.push(new Float32Array(16));
    HM.w.push(new Float32Array(16));
  }
  HU.bones = new Float32Array(16 * N);
  HU.boneN = N;
  HU.strideK = 2.6;
  try { HU.cache && HU.cache.clear(); } catch (_) {}
}

/* v105 claudeB: every target phone runs the full rig. An iPhone 12 reports 1024 vertex uniform vectors (WebKit
   bug 255511: about 512 usable under Metal); 56 bones need 32 + 224. Devices short of that read the bones from a float
   texture; the old 26- and 11-bone rigs (and their merged fingers) are gone. */
function rig97PickCap() {
  let tex = false, maxV = 0;
  try {
    if (typeof gl !== 'undefined' && gl) {
      maxV = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) || 128;
      if (maxV < 32 + 56 * 4) tex = !!gl.getExtension('OES_texture_float') && (gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) || 0) > 0;
    }
  } catch (_) {}
  RIG97.cap = 56; RIG97.tex = tex; RIG97.maxV = maxV;
  HU.boneCap = 56; HU.boneTex = tex; RIG97.stats.cap = 56; RIG97.stats.tex = tex;
  return 56;
}

function rig97BoneSrc() {
  rig97PickCap();
  if (RIG97.tex) {
    return 'uniform highp sampler2D uBoneTex;uniform float uBoneN;' +
      'mat4 boneAt(float id){float i=floor(id+.5);float y=(i+.5)/max(uBoneN,1.);' +
      'vec4 c0=texture2D(uBoneTex,vec2(.125,y));vec4 c1=texture2D(uBoneTex,vec2(.375,y));' +
      'vec4 c2=texture2D(uBoneTex,vec2(.625,y));vec4 c3=texture2D(uBoneTex,vec2(.875,y));' +
      'return mat4(c0,c1,c2,c3);}';
  }
  return 'uniform mat4 uB[56];mat4 boneAt(float id){return uB[int(id+.5)];}';
}

function rig97Origins(D) {
  const O = new Array(56);
  const old = restOrigins(D);
  for (let i = 0; i < 11; i++) O[i] = old[i].slice();
  const K = D.H / 1.75;
  const waist = .075 * K;
  const T = D.torso;
  /* Keep bones 0-10 at their original world binds so existing mesh
     parts stay put. New joints fill the gaps in the hierarchy. */
  O[11] = [0, D.legLen + waist * .33, 0];
  O[12] = [0, D.legLen + waist * .66, 0];
  O[13] = [0, O[1][1] + T * .97, 0];
  O[14] = [0, O[1][1] + T + D.neck * .48, 0];
  O[15] = [0, O[2][1] + D.headH * .20, -.01 * K];
  O[16] = [-D.shX * .28, O[1][1] + T - .018, .004 * K];
  O[17] = [D.shX * .28, O[1][1] + T - .018, .004 * K];
  O[18] = [O[4][0], O[4][1] - D.fa * .52, 0];
  O[19] = [O[4][0], O[4][1] - D.fa, 0];
  O[20] = [O[6][0], O[6][1] - D.fa * .52, 0];
  O[21] = [O[6][0], O[6][1] - D.fa, 0];
  const sh = D.shin - .055 * K;
  O[22] = [O[8][0], O[8][1] - sh, 0];
  O[23] = [O[22][0], O[22][1], -.058 * K];
  O[24] = [O[10][0], O[10][1] - sh, 0];
  O[25] = [O[24][0], O[24][1], -.058 * K];
  const lay = rig97FingerLayout(D);
  for (let s = 0; s < 2; s++) {
    const hand = s ? 21 : 19, base = s ? 41 : 26, sd = s ? 1 : -1;
    for (let f = 0; f < 5; f++) {
      const off = lay.off(sd, f);
      let ox = O[hand][0] + off[0], oy = O[hand][1] + off[1], oz = O[hand][2] + off[2];
      const seg = lay.segs(f);
      for (let k = 0; k < 3; k++) {
        O[base + f * 3 + k] = [ox, oy, oz];
        oy -= seg[k];
      }
    }
  }
  return O;
}

function rig97FingerLayout(D) {
  const K = D.H / 1.75;
  const faR = D.faR || .022 * K;
  const lens = [.058, .070, .076, .068, .054].map(function (x) { return x * K; });
  const rads = [.0096, .0074, .0078, .0070, .0058].map(function (x) { return x * K; });
  return {
    K: K, faR: faR, lens: lens, rads: rads,
    segs: function (f) {
      if (f === RIG104_MITTEN.f) return [RIG104_MITTEN.seg[0] * K, (RIG104_MITTEN.seg[1] - RIG104_MITTEN.seg[0]) * K, .03 * K];
      const L = lens[f];
      return f === 0 ? [L * .38, L * .32, L * .30] : [L * .40, L * .32, L * .28];
    },
    off: function (sd, f) {
      if (f === 0) return [-sd * faR * .78, -.014 * K, -faR * .72];
      if (f === RIG104_MITTEN.f) return [0, -RIG104_MITTEN.knuckle * K, -.010 * K];
      const zs = [-1.62, -0.54, 0.50, 1.55];
      return [-sd * faR * .06, -.026 * K, zs[f - 1] * faR * .46];
    }
  };
}

function rig97IsOldDigit(b, p, D) {
  if (b !== 4 && b !== 6) return false;
  const K = D.H / 1.75;
  const y = p[1];
  if (y > -D.fa - .018 * K) return false;
  const faR = D.faR || .022 * K;
  if (y < -D.fa - .055 * K) return true;
  if (Math.abs(p[2]) > faR * .20) return true;
  if (Math.abs(p[0]) > faR * .22 && y < -D.fa - .01 * K) return true;
  return false;
}

function rig97WhichFinger(b, p, D) {
  const K = D.H / 1.75;
  const faR = D.faR || .022 * K;
  const left = b === 4;
  const base = left ? 26 : 41;
  let f = 1;
  if (Math.abs(p[0]) > faR * .32) f = 0;
  else {
    const zn = p[2] / (faR * .44) + 1.5;
    f = 1 + Math.max(0, Math.min(3, Math.round(zn)));
  }
  const y0 = -D.fa - .064 * K;
  const along = (y0 - p[1]) / Math.max(.001, .066 * K);
  const k = along < .34 ? 0 : along < .68 ? 1 : 2;
  return base + f * 3 + k;
}

function rig97PickBone(b, p, D) {
  const K = D.H / 1.75;
  if (b === 2 || b === 1 || b === 0 || b === 3 || b === 5 || b === 7 || b === 9) return b;
  if (b === 4 || b === 6) {
    const left = b === 4;
    if (rig97IsOldDigit(b, p, D)) return rig97WhichFinger(b, p, D);
    if (p[1] < -D.fa * .88) return left ? 19 : 21;
    if (p[1] < -D.fa * .40) return left ? 18 : 20;
    return b;
  }
  if (b === 8 || b === 10) {
    const sh = D.shin - .055 * K;
    const left = b === 8;
    if (p[1] < -sh + .01) {
      if (p[2] < -.040 * K) return left ? 23 : 25;
      return left ? 22 : 24;
    }
    return b;
  }
  return b;
}

function rig97BlendOf(nb, p, D, bOld) {
  const K = D.H / 1.75;
  const T = D.torso || (.32 * K);
  if (nb === 1 || bOld === 1) {
    /* v105 claudeB: each band's second bone fades to zero where the next band begins. The old steps (weight jumping from
       spine to clavicle at nipple height) creased the chest in every pose, and the creases read as a bust under a tunic. */
    const u = p[1] / Math.max(.06, T), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    if (u < .5) return [11, .30 * (1 - sm(0, .5, u))];
    if (u < .78) return [12, .12 * Math.sin(Math.PI * (u - .5) / .28)];
    const ax = Math.abs(p[0]) / (D.shH || .12);
    return [p[0] < 0 ? 16 : 17, .22 * sm(.78, .95, u) * sm(.4, .75, ax)];
  }
  if ((nb === 0 || bOld === 0) && p[1] > .015) return [11, Math.min(.38, p[1] * 3.4)];
  // The forearm and wrist must meet the preceding bone with weight 1.
  // Constant weights here left an actual gap when the wrist or elbow bent.
  const fade = (a, z, x) => { const t = Math.max(0, Math.min(1, (x-a)/(z-a))); return t*t*(3-2*t); };
  if (nb === 18 || nb === 20) return [nb === 18 ? 4 : 6, 1-fade(.40,.72,-p[1]/D.fa)];
  if (nb === 19 || nb === 21) {
    return [nb === 19 ? 18 : 20, 1-fade(.88,1.04,-p[1]/D.fa)];
  }
  if (nb === 22 || nb === 24) return [nb === 22 ? 8 : 10, .3];
  if (nb === 23 || nb === 25) return [nb === 23 ? 22 : 24, .35];
  if (nb >= 26 && nb <= 55 && (nb % 3) !== 2) return [nb + 1, .28];
  return null;
}






/* v104 Claude #2 · one mitten chain: the middle-finger bones (32-34 left, 47-49 right) carry the whole finger mass. */
const RIG104_MITTEN = { f: 2, knuckle: .049, seg: [.022, .046], uncurl: .72, keep: .18, squeeze: .50, reach: .055, tip: .20 };
try { if (QA102) window.RIG104_MITTEN = RIG104_MITTEN; } catch (_) {}
function rig104Mitten(world, n, side, O, D) {
  const K = D.H / 1.75, M = RIG104_MITTEN;
  const hand = side ? 21 : 19, Oh = O[hand];
  const ms = side ? -1 : 1;                 /* medial sign on x: toward the body's midline */
  const xa = Oh[0], ya = Oh[1] - M.knuckle * K, zc = Oh[2] - .010 * K;
  const med = (world[0] - xa) * ms, dn = ya - world[1];
  if (world[1] > Oh[1] + .012 * K) return null;
  let w = dn > 0 ? 1 : Math.max(0, 1 - (-dn) / (.05 * K));
  const tw = Math.max(0, Math.min(1, (med - .015 * K) / (.015 * K)));
  w = Math.max(w, tw * (dn > -.05 * K ? 1 : 0));
  let x = world[0], y = world[1], z = world[2], nx = n[0], ny = n[1], nz = n[2];
  if (w > .001 && (med > 0 || dn > 0)) {
    const th = Math.atan2(med, dn), r0 = Math.hypot(med, dn), th0 = M.keep;
    const th2 = th > th0 ? th - w * M.uncurl * (th - th0) : th;
    const dl = th2 - th;
    /* Curled tips sit far round the arc; once straightened they would poke out as spikes, so ease the far end in. */
    const rc = M.reach * K, r = (r0 > rc && dn > 0) ? rc + (r0 - rc) * M.tip : r0;
    x = xa + ms * r * Math.sin(th2);
    y = ya - r * Math.cos(th2);
    const nm = nx * ms, nd = -ny, c = Math.cos(dl), s = Math.sin(dl);
    const nm2 = nm * c + nd * s, nd2 = nd * c - nm * s;
    nx = nm2 * ms; ny = -nd2;
  }
  const below = ya + .01 * K - y;
  if (below > 0) z = zc + (z - zc) * (1 - (1 - M.squeeze) * Math.min(1, below / (.03 * K)));
  let bone = hand;
  const d2 = ya - y;
  if (d2 > -.004 * K) {
    const base = (side ? 41 : 26) + M.f * 3;
    bone = base + (d2 < M.seg[0] * K ? 0 : d2 < M.seg[1] * K ? 1 : 2);
  }
  return { p: [x, y, z], n: [nx, ny, nz], bone: bone };
}

function rig97Skin(r, dn) {
  try { if (typeof gl !== 'undefined' && gl) rig97PickCap(); } catch (_) {}
  if (!r || !r.v || r.stride !== 16) return r;
  const D = r.D;
  const V = r.v;
  const n = r.n;
  const Oold = restOrigins(D);
  const O = rig97Origins(D);
  const skin = (typeof skinCol === 'function') ? skinCol(dn) : [.86, .7, .58];
  const out = new Float32Array(n * 16), p = [0, 0, 0], world = [0, 0, 0], na = [0, 0, 0];   /* one body is 40,000 to 140,000 points: nothing made anew for each */
  for (let i = 0; i < n; i++) {
    const o = i * 16;
    const ab = V[o + 9];
    const b = Math.floor(ab + .02);
    const fx = ab - b;
    p[0] = V[o]; p[1] = V[o + 1]; p[2] = V[o + 2];
    const wOld = V[o + 11];
    let nb;
    if (b === 2 && wOld < .001) {
      nb = 2;
    } else {
      nb = rig97PickBone(b, p, D);
    }
    const Oo = Oold[b] || Oold[0];
    world[0] = p[0] + Oo[0]; world[1] = p[1] + Oo[1]; world[2] = p[2] + Oo[2];
    /* v104 Claude #2 · mitten hand (ANIMATION-LOCK 3, D1). The MakeHuman bind hand is curled about 90 degrees toward
       the thigh and the old split sent most finger verts to the thumb bones, so every curl setting read as a claw.
       Uncurl the finger mass about the knuckle line once here, close the gaps, and skin it to one three-joint chain. */
    let nrm = null;
    if ((b === 4 || b === 6) && (nb === 19 || nb === 21 || (nb >= 26 && nb <= 55))) {
      na[0] = V[o + 3]; na[1] = V[o + 4]; na[2] = V[o + 5]; const mh = rig104Mitten(world, na, b === 6 ? 1 : 0, O, D);
      if (mh) {
        world[0] = mh.p[0]; world[1] = mh.p[1]; world[2] = mh.p[2];
        nrm = mh.n; nb = mh.bone;
        p[0] = world[0] - Oo[0]; p[1] = world[1] - Oo[1]; p[2] = world[2] - Oo[2];
      }
    }
    const On = O[nb] || O[0];
    let px = world[0] - On[0], py = world[1] - On[1], pz = world[2] - On[2];
    let b2 = nb, w = 0, ox = 0, oy = 0, oz = 0;
    if (!(nb === 2 && wOld < .001)) {
      const bl = rig97BlendOf(nb, p, D, b);
      if (bl && bl[1] > .001) {
        b2 = bl[0];
        w = bl[1];
        const Ob = O[b2] || On;
        ox = On[0] - Ob[0];
        oy = On[1] - Ob[1];
        oz = On[2] - Ob[2];
      }
    }
    // Keep the anatomical body's shoulder, elbow and hip blends. The extended
    // rig used to throw these away, leaving rigid segments with hard seams.
    // The neck too (28 Dec 2026): without its blend into the trunk it turned with the head as one stiff piece and tore at its foot.
    if (nb === b && (b !== 2 || (V[o+10] > .5 && V[o+10] < 1.5)) && wOld > .001 && V[o+10] < 11) {
      b2 = Math.floor(V[o+10]+.02); w = wOld;
      const Ob = O[b2]; ox = On[0]-Ob[0]; oy = On[1]-Ob[1]; oz = On[2]-Ob[2];
    }
    /* v105 lead · clothing in motion (ANIMATION-LOCK 14, owner: loose and flowing). Skirt, tunic and robe verts below the
       hips used to hang from the pelvis alone, so a stepping thigh passed straight through the cloth. Blend each hanging vert
       toward the thigh on its own side: a little at the hip line, more toward the hem (the sway weight fx grows downward),
       less near the centre seam so the two halves don't tear apart. The existing hem sway and breeze stay on top. */
    if (nb === 0 && w < .001 && fx > .04 && p[1] < -.02 && O[7] && O[9]) {
      const OL = O[7], OR = O[9];
      const th = Math.abs(world[0] - OL[0]) <= Math.abs(world[0] - OR[0]) ? 7 : 9;
      const mid = (OL[0] + OR[0]) / 2, half = Math.max(.04, Math.abs(OL[0] - OR[0]) / 2);
      const lat = Math.min(1, Math.abs(world[0] - mid) / (half * 1.4));
      /* v105 claudeB: zero at the centre seam. Verts either side of the seam follow opposite thighs, so any weight there tore
         the skirt open in a wide stance (the hole in long dresses on heavy). The sides still follow their thigh fully. */
      const front = world[2] < OL[2] - .01;  /* the front of the skirt rides the thigh harder: that is where a raised knee pushed through */
      const wl = (front ? Math.min(.82, fx * 1.6) : Math.min(.55, fx * 1.15)) * lat * lat * (3 - 2 * lat);
      if (wl > .02) { b2 = th; w = wl; const Ob = O[th]; ox = On[0] - Ob[0]; oy = On[1] - Ob[1]; oz = On[2] - Ob[2]; }
    }
    if (b2 === nb) { w = 0; ox = oy = oz = 0; }
    out[o] = px; out[o + 1] = py; out[o + 2] = pz; out[o + 3] = nrm ? nrm[0] : V[o + 3]; out[o + 4] = nrm ? nrm[1] : V[o + 4]; out[o + 5] = nrm ? nrm[2] : V[o + 5]; out[o + 6] = V[o + 6]; out[o + 7] = V[o + 7]; out[o + 8] = V[o + 8]; out[o + 9] = nb + fx;
    out[o + 10] = b2; out[o + 11] = w; out[o + 12] = V[o + 12]; out[o + 13] = ox; out[o + 14] = oy; out[o + 15] = oz;
  }
  r.v = out;
  return r;
}

/* v104 Claude #2 · mitten hand poses (ANIMATION-LOCK 3, D1). One curl per mitten joint [knuckle, mid, tip], in radians,
   toward the palm. The hand never spreads: fear tightens it slightly instead. Locked values: see ANIMATION-LOCK 3. */
const RIG104_HANDS = {
  rest:  [.14, .12, .10],
  talk:  [.12, .10, .08],
  tense: [.30, .26, .20],
  grip:  [.95, 1.05, .70],
  fist:  [1.35, 1.40, 1.05],
  point: [.04, .04, .02],
  open:  [.03, .03, .02],          /* palms out: surrender, plea, grab */
  half:  [.55, .62, .42]           /* knocked loose: guard broken, choked */
};
/* v104 · hand shape per combat state (COMBAT-SPEC 8 list from Claude #1). o.hand104 always wins. */
const RIG104_FIGHT_HAND = { exhausted: 'rest', ko: 'rest', die: 'rest', crawl: 'rest', wounded: 'rest',
  guard_broken: 'half', choked: 'half', surrender: 'open', plea: 'open', spared: 'open', grab: 'open',
  handsup: 'open', cower: 'tense',
  /* v106 claudeB · the Originals' set: a closed grip on the staff, wrestling grips, open hands on the break and the yield */
  'orig.stance': 'grip', 'orig.staffGuard': 'grip', 'orig.staffJab': 'grip', 'orig.staffRiposte': 'grip', 'orig.staffStrike': 'grip', 'orig.staffSweep': 'grip', 'orig.staffParry': 'grip', 'orig.staffHeavy': 'grip', 'orig.block': 'grip',
  'orig.clinch': 'grip', 'orig.throw': 'grip', 'orig.breakFree': 'open', 'orig.stonePick': 'grip', 'orig.stone': 'grip', 'orig.wait': 'grip', 'orig.yield': 'open',
  thrown: 'open', kofall: 'rest', getup: 'rest', kneel: 'grip' };
function rig97HandPose(o, t, dn, side) {
  const face = o.face || {};
  const life = face.life834 || '';
  const uid = (+dn.uid || 7);
  const var0 = ((uid * 13 + side * 9) % 10) / 200;
  let kind = 'rest';
  if (o.hand104 && RIG104_HANDS[o.hand104]) kind = o.hand104;
  else if (o.fight) kind = RIG104_FIGHT_HAND[orig106Key(o.fight)] || 'fist';
  else if (o.fist || life === 'anger') kind = 'fist';
  else if (o.point && side === 1) kind = 'point';
  else if (o.carry63 || o.work || o.service66 === 'craft' || o.service66 === 'prepare' || o.service66 === 'cup') kind = 'grip';
  else if (o.talk || face.speak835 || face.talk) kind = 'talk';
  else if (life === 'afraid' || life === 'fear') kind = 'tense';
  if (side === 1 && o.fight && orig106Key(o.fight) === 'orig.yield') kind = 'grip'; /* v106 claudeB: the staff stays in the right hand while the left opens */
  const c = RIG104_HANDS[kind].slice();
  c[0] += var0;
  if (kind === 'rest' || kind === 'talk') {
    const idle = Math.sin((t || 0) * .55 + uid * .3 + side) * .02;
    c[0] += idle; c[1] += idle * .8;
    if (o.handRest98 === 'soft') { c[0] += .03; c[1] += .02; }
  }
  return { kind: kind, mitten: c };
}

function rig97WriteFingers(L, D, o, t, dn, far) {
  const lay = rig97FingerLayout(D);
  const MF = RIG104_MITTEN.f;
  for (let s = 0; s < 2; s++) {
    const base = s ? 41 : 26;
    const sd = s ? 1 : -1;
    const pose = far ? { kind: 'rest', mitten: RIG104_HANDS.rest } : rig97HandPose(o, t, dn, s);
    for (let f = 0; f < 5; f++) {
      const off = lay.off(sd, f);
      const segs = lay.segs(f);
      for (let k = 0; k < 3; k++) {
        const i = base + f * 3 + k;
        const x = k === 0 ? off[0] : 0;
        const y = k === 0 ? off[1] : -segs[k - 1];
        const z = k === 0 ? off[2] : 0;
        /* Palm faces the body's midline, so curling toward it turns about z (sign mirrors per side). */
        const rz = f === MF ? -sd * pose.mitten[k] : 0;
        hTRS(L[i], x, y, z, 0, 0, rz);
      }
    }
  }
}

function rig97GroundY(wx, wz, fallback) {
  try {
    /* v106.1 codex: preview and room-local feet must use their own floor. */
    if ((typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON) ||
        (typeof IN !== 'undefined' && IN.on) ||
        (typeof CAS !== 'undefined' && CAS.on)) return fallback;
  } catch (_) {}
  /* codex: use nearby physical terrain, never the top of a tree above this actor. */
  try {
    if (typeof terrainPoint111 === 'function') {
      const ground = terrainPoint111(wx, wz);
      if (ground !== null && Math.abs(ground - fallback) < 1.6) return ground;
    }
    if (typeof surfaceY === 'function') {
      const ground = surfaceY(wx, wz);
      if (Number.isFinite(ground) && ground >= 0 && Math.abs(ground - fallback) < 1.6) return ground;
    }
  } catch (_) {}
  return fallback;
}

function rig97PlantLeg(thighI, shinI, footI, L, D, planted, baseY, shinRx0, thighRx, hipX, hipZ, mm) {
  if (planted < .12) return shinRx0;
  const hip = HM.w[thighI];
  const hx = hip[12], hy = hip[13], hz = hip[14];
  const foot = HM.w[footI];
  const K = D.H / 1.75;
  /* v104 Claude #2 · F1: aim the ankle joint at ankle height above the ground, not at the ground itself. The old target was
     out of reach on flat ground, so the solver clamped with a 1 cm margin and every standing knee bent about 18 degrees. */
  const l1 = D.thigh, l2 = Math.max(.08, D.shin - .055 * K);
  if (D._ank104 === undefined) { try { D._ank104 = Math.max(.03, restOrigins(D)[7][1] - l1 - l2); } catch (_) { D._ank104 = .075 * K; } }
  /* v104 Claude #2 · F1 root cause: people are drawn scaled (HSC, opts.scale), but this compared a world-space (scaled)
     hip-to-ground distance with unscaled bone lengths, so standing knees bent 40 to 45 degrees. Work in body units. */
  const sc = Math.hypot(hip[4], hip[5], hip[6]) || 1;
  const gy = rig97GroundY(foot[12], foot[14], baseY) + D._ank104 * sc;
  const dx = foot[12] - hx, dy = gy - hy, dz = foot[14] - hz;
  let dist = Math.hypot(dx, dy, dz) / sc;
  const maxL = l1 + l2 - .002, minL = Math.abs(l1 - l2) + .02;
  if (dist > maxL) dist = maxL;
  if (dist < minL) dist = minL;
  const cosK = (l1 * l1 + l2 * l2 - dist * dist) / (2 * l1 * l2);
  const interior = Math.acos(Math.max(-1, Math.min(1, cosK)));
  let want = -(Math.PI - interior);
  /* LOCK 5: knees never lock while walking (0.14 rad minimum bend in stance). Standing keeps a soft 5 to 8 degrees. */
  want = Math.min(want, -.14 * Math.min(1, (mm || 0) * 4), -.06);
  const shin = shinRx0 * (1 - planted) + want * planted;
  /* v102 lead fix · F1 (ANIMATION-LOCK 1): bending the knee to reach the ground pulled the ankle back behind the knee,
     because the thigh never moved. Turn the thigh forward by the extra angle the bend opened between the thigh line and
     the hip-to-ankle line, so the foot stays under the body. Positive thigh = forward, negative shin = knee bent. */
  const ankleBack = b => { b = Math.max(0, b); return Math.atan2(l2 * Math.sin(b), l1 + l2 * Math.cos(b)); };
  RIG97_PLANT102.thigh = thighRx + (ankleBack(-shin) - ankleBack(-shinRx0));
  return shin;
}
const RIG97_PLANT102 = { thigh: 0 };

/* 1.14.11 · one foot through a step. g: 0 heel strike, ~.06 foot flat, ~.3 mid-stance, ~.45 heel rise, ~.6 toe-off, then swing.
   Returns [ankle, toes] in radians, positive = toes up. Values from normal gait (ankle about 6 degrees down after the heel lands,
   about 8 up as the shin rolls over, 15 to 20 down at push-off; the toes bend up about 45 degrees at the ball before toe-off) and
   checked against Jessie's barefoot side views. Running pushes harder; shoes and boots bend less at the ball. */
const RIG97_ROLL1411 = {
  g:     [0,   .06,  .30, .45, .55,  .62,  .70,  .80, .90, 1],
  ankle: [.00, -.10, .14, .09, -.26, -.31, -.12, .02, .05, .00],
  toe:   [.26, .00,  .00, .10, .62,  .70,  .22,  .10, .16, .26]
};
const RIG97_RUN1411 = {
  g:         [0,    .05,  .22, .38, .48,  .55,  .65,  .78, .90, 1],
  ankleBare: [-.14, .04,  .30, .14, -.38, -.44, -.04, .16, .04, -.14],
  ankleShod: [.08,  -.03, .30, .14, -.38, -.44, -.04, .16, .10, .08],
  toeBare:   [.04,  .00,  .00, .30, .72,  .55,  .14,  .10, .06, .04],
  toeShod:   [.20,  .00,  .00, .30, .72,  .55,  .16,  .12, .16, .20]
};
function ss1411(a, b, x) { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
function rig97FootRoll(g, run, shoe) {
  const key = (G, V, x) => { let i = 0; while (i < G.length - 2 && x > G[i + 1]) i++; const u = ss1411(G[i], G[i + 1], x); return V[i] + (V[i + 1] - V[i]) * u; };
  const R = RIG97_ROLL1411, bare = shoe === 'bare';
  /* walking: the table above; the landing differs: barefoot the ankle meets the ground slightly pointed (about 4 degrees) and
     lowers to about 11; a shoe's raised heel lands with the toes up (about 6 degrees) (fluoroscopy of barefoot and shod walking) */
  let ankle = key(R.g, R.ankle, g), toe = key(R.g, R.toe, g);
  if (g < .12) ankle += (bare ? -.08 : .1) * (1 - ss1411(0, .12, g));
  /* running fits the game's own run (gait99Knees: the swing knee folds from about g .53, push-off at the end of the stance):
     barefoot the foot lands on its forefoot and midfoot, in shoes on the heel (Lieberman 2010); the shin rolls further over
     the foot (about 17 degrees), push-off points it harder (about 25) with the toes bent up at the ball, and early in the
     swing the foot flexes up to clear the ground before it reaches for the next landing */
  const r = Math.max(0, Math.min(1, run || 0));
  if (r > 0) {
    const RR = RIG97_RUN1411, rAnkle = key(RR.g, bare ? RR.ankleBare : RR.ankleShod, g), rToe = key(RR.g, bare ? RR.toeBare : RR.toeShod, g);
    ankle += (rAnkle - ankle) * r; toe += (rToe - toe) * r;
  }
  if (shoe === 'boots') { ankle *= .85; toe *= .45; } else if (shoe === 'shoes') toe *= .65;
  return [ankle, toe];
}

// Positive roll swings a hanging arm toward +X. The left shoulder sits at -X.
// Reserve the elbow radius outside the waist, accounting for the bind pose's natural flare.
function armSpace16(D,O){
  if(D.armRoom16!=null)return D.armRoom16; // measured on the body itself (MATEO16.hang)
  const half=Math.max(D.waH||0,(D.shH||D.shX)*.83,(D.hipH||0)*.9);
  const rest=Math.min(Math.abs(O[4][0]),Math.abs(O[6][0]));
  return Math.min(.34,Math.max(.085,(half+(D.uaR||.05)+.009-rest)/Math.max(.1,D.ua)));
}
function freeArms16(o){
  if(o.fight||o.work||o.service66||o.carry63||o.corpse63||o.livingCarried63||o.baby118||
     o.armsOnly63||o.viewmodel63||o.ride||o.bound63||o.hold116||o.hang110||o.lasso118||
     o.rope118||o.ol119||o.shoulder119||o.aim||o.pale||o.obj106||o._ly||o._ry)return false;
  if(o.pose117)return o.pose117==='stand'||o.pose117==='watch'||o.pose117==='kneel'||o.pose117==='talkSit';
  return !o.act?.raw&&!o.act?.uw&&!o.act?.gw;
}
function rig97Write(base, L, D, dn, o, A) {
  const t0 = (typeof performance !== 'undefined') ? performance.now() : 0;
  o = o || {};
  const P0 = A.P0, T1 = A.T1, H1 = A.H1;
  let la = A.la, ra = A.ra, lf = A.lf, rf = A.rf, lz = A.lz, rz = A.rz;
  const legs = A.legs, kL = A.kL || 0, kR = A.kR || 0;
  let kl = A.kl, kr = A.kr;
  const sw = A.sw, ph = A.ph, m = A.m, wsh = A.wsh, skirtLong = A.skirtLong, st = A.st;
  const t = A.t || 0;
  const K = D.H / 1.75;
  const waist = .075 * K;
  const T = D.torso;
  const O = rig97Origins(D);
  const red = (typeof S !== 'undefined' && S.reduce) ? .45 : 1;
  const spd = o.spd || 0;
  const run = (typeof gait99RunAmt === 'function') ? gait99RunAmt(spd, m) : Math.max(0, Math.min(1, (spd - 2.75) / 2.5)) * m;
  const face = o.face || {};

  if (QA102) try { window._ARMS = { la: la, ra: ra, lf: lf, rf: rf, lz: lz, rz: rz, m: m, ph: ph }; } catch (eA) {}
  if (o.point && !o.fight) {
    ra = 1.32; rf = .12;
  }
  if (run > .02 && !o.fight && !o.work && !o.carry63) {
    const s = Math.sin(ph);
    la += -s * run * .08 * red;
    ra += s * run * .08 * red;
    lf -= run * .12 * red;
    rf -= run * .12 * red;
    const lFwd = Math.max(0, -s), rFwd = Math.max(0, s);
    lf += lFwd * run * .38 * red;
    rf += rFwd * run * .38 * red;
    lf -= rFwd * run * .48 * red;
    rf -= lFwd * run * .48 * red;
  }
  try {
    const stt = (typeof nat95State === 'function') ? nat95State(dn.uid) : null;
    if (stt && !o.carry63 && !o.fight && (stt.stopM || 0) > 0 && m < .85) {
      const k = stt.stopM * red;
      lf -= .20 * k;
      rf -= .20 * k;
    }
  } catch (_) {}

  // Apply after the sprint and stopping offsets, which can otherwise straighten an elbow past zero.
  if(freeArms16(o)){
    const room=armSpace16(D,O);
    // Lisuna's native mesh already hangs away from the ribs in bind space. A
    // generic avatar's spread plus a minimum clearance kept the elbows splayed.
    if((D.lisunaMesh||D.armRoom16!=null)&&!o.air124){
      const loose=Math.min(D.lisunaMesh?.145:.34,room)+.024*Math.sin(t*1.9);
      const drive=Math.max(0,Math.min(1,m||0)),phase=ph||0;
      const swing=Math.sin(phase-.22)*drive;
      lz=-loose-.036*Math.max(0,swing);rz=loose-.036*Math.min(0,swing);
      // Preserve the captured crouch and sprint. Give the quiet walk an elbow
      // follow-through and let the hands settle at different times at rest.
      const walk=drive*Math.max(0,Math.min(1,(3.6-spd)/1.25));
      if(!o.pose117&&!o.talk&&T1[0]>-.4){
        la+=walk*(.03-.31*Math.sin(phase)-la)*.75;
        ra+=walk*(.03+.31*Math.sin(phase)-ra)*.75;
        lf+=walk*(.33-.15*swing-lf)*.7;
        rf+=walk*(.33+.15*swing-rf)*.7;
      }
      if(!o.talk){
        const rest=1-drive;
        la+=rest*(.025*Math.sin(t*1.64)-.04);ra+=rest*.03*Math.sin(t*1.64+.83);
        lf+=rest*.05*Math.sin(t*1.64-.43);rf+=rest*.045*Math.sin(t*1.64+.36);
      }
    }else{lz=Math.min(lz||0,-room);rz=Math.max(rz||0,room)}
    la=Math.max(-.52,la);ra=Math.max(-.52,ra);
    lf=Math.max(.09,-la+.13,Math.min(2.42,lf));rf=Math.max(.09,-ra+.13,Math.min(2.42,rf));
  }
  const st16 = dn && typeof nat95State === 'function' ? nat95State(dn.uid) : null, breath = st16 && st16.br95 != null ? Math.sin(st16.br95) * (1 + 1.2 * ((st16.deep16 || 1) - 1)) : Math.sin(t * 1.7);   /* the collarbones go with the chest; they went by a clock of their own, everybody's at once */
  const clavLift = breath * .03 * red + (face.wide || 0) * .03 - .045;
  /* A.clav16 = [left, right]: a pose may give the collarbones itself (a swimmer's arm goes all the way round, 055zzzzzz7). Optional. */
  const lClavRx = A.clav16 ? A.clav16[0] : Math.max(-.12, Math.min(.38, la * .14 + Math.max(0, -la) * .06 + clavLift * .4));
  const rClavRx = A.clav16 ? A.clav16[1] : Math.max(-.12, Math.min(.38, ra * .14 + Math.max(0, -ra) * .06 + clavLift * .4));
  const lClavRz = .04 * clavLift + (A.clav16 ? A.clav16[0] * .28 : Math.max(0, la) * .04);
  const rClavRz = -.04 * clavLift - (A.clav16 ? A.clav16[1] * .28 : Math.max(0, ra) * .04);

  function loc(i) {
    const p = RIG97.par[i];
    if (p < 0) return [O[i][0], O[i][1], O[i][2]];
    return [O[i][0] - O[p][0], O[i][1] - O[p][1], O[i][2] - O[p][2]];
  }

  /* v106 claudeB: the pelvis rides the stance leg's arc: an angled leg reaches less far down, so the hips drop (most at double
     support), and the planted foot stays on the ground instead of lifting as the leg sweeps back */
  const drop106 = (!legs && !o.fight && m > .12) ? D.legLen * (1 - Math.cos(Math.min(.6, Math.abs(sw || 0)))) * .8 : 0;
  hTRS(L[0], 0, P0[0] - drop106, 0, P0[1], P0[2], P0[3]);
  const s1 = loc(11), s2 = loc(12), c1 = loc(1);
  hTRS(L[11], s1[0], s1[1], s1[2], T1[0] * .28, T1[1] * .22, T1[2] * .28);
  hTRS(L[12], s2[0], s2[1], s2[2], T1[0] * .32, T1[1] * .30, T1[2] * .32);
  hTRS(L[1], c1[0], c1[1], c1[2], T1[0] * .40, T1[1] * .48, T1[2] * .40);

  const n1 = loc(13), n2 = loc(14), hd = loc(2);
  hTRS(L[13], n1[0], n1[1], n1[2], H1[0] * .16, H1[1] * .12, H1[2] * .14);
  hTRS(L[14], n2[0], n2[1], n2[2], H1[0] * .20, H1[1] * .16, H1[2] * .16);
  hTRS(L[2], hd[0], hd[1], hd[2], H1[0] * .64, H1[1] * .72, H1[2] * .70);
  const jaw = Math.max(0, (face.jaw || 0) * .32);
  const jw = loc(15);
  hTRS(L[15], jw[0], jw[1], jw[2], jaw, 0, 0);

  const lc = loc(16), rc = loc(17);
  hTRS(L[16], lc[0], lc[1], lc[2], lClavRx, 0, lClavRz);
  hTRS(L[17], rc[0], rc[1], rc[2], rClavRx, 0, rClavRz);
  const lu = loc(3), ru = loc(5);
  const mbS = (D.mbS && !D.lisunaMesh && !(D.armRoom16 != null && freeArms16(o)) && typeof HMB !== 'undefined') ? HMB.ab : 0;
  hTRS(L[3], lu[0], lu[1], lu[2], la - lClavRx, o._ly || 0, lz - mbS);
  hTRS(L[5], ru[0], ru[1], ru[2], ra - rClavRx, o._ry || 0, rz + mbS);
  const lfa = loc(4), rfa = loc(6);
  hTRS(L[4], lfa[0], lfa[1], lfa[2], lf, 0, 0);
  hTRS(L[6], rfa[0], rfa[1], rfa[2], rf, 0, 0);

  const lTwist = lz * .45 + Math.sin(ph) * -.10 * m + (o.carry63 || o.work ? .35 : .12);
  const rTwist = rz * .45 + Math.sin(ph) * .10 * m - (o.carry63 || o.work ? .35 : .12);
  const lt = loc(18), rt = loc(20);
  const roll16 = o.roll16;   // the forearm turned over, palm away or down (055zzzzw: climbing, swimming); optional
  hTRS(L[18], lt[0], lt[1], lt[2], 0, roll16 ? lTwist + roll16[0] : lTwist, 0);
  hTRS(L[20], rt[0], rt[1], rt[2], 0, roll16 ? rTwist + roll16[1] : rTwist, 0);
  const wristL = o.paleCaptureWrists ? o.paleCaptureWrists[0] : .12 + Math.max(0, lf) * .08 + (1 - m) * .06;
  const wristR = o.paleCaptureWrists ? o.paleCaptureWrists[1] : .12 + Math.max(0, rf) * .08 + (1 - m) * .06;
  const lh = loc(19), rh = loc(21);
  hTRS(L[19], lh[0], lh[1], lh[2], wristL, 0, 0);
  hTRS(L[21], rh[0], rh[1], rh[2], wristR, 0, 0);

  let thighL, shinL, thighR, shinR, splayL, splayR;
  if (legs) {
    thighL = legs[0] + kL * .55;
    shinL = legs[1] - kL;
    thighR = legs[2] + kR * .55;
    shinR = legs[3] - kR;
    splayL = .05 - (o.splay || 0);
    splayR = -.05 + (o.splay || 0);
    if(A.stance16!=null){
      splayL=A.stance16*splayL-(1-A.stance16)*wsh;
      splayR=A.stance16*splayR-(1-A.stance16)*wsh;
    }
  } else {
    if (kl === undefined) kl = -Math.max(0, Math.sin(ph + 1.4)) * .85 * m * st;
    if (kr === undefined) kr = -Math.max(0, Math.sin(ph + 1.4 + Math.PI)) * .85 * m * st;
    thighL = sw * skirtLong * (o.gL ?? 1) + (o.gH || 0) + kL * .55;
    shinL = kl * skirtLong * (o.gK ?? 1) - (o.gKb || 0) - kL;
    thighR = -sw * skirtLong * (o.gR ?? 1) + (o.gH || 0) + kR * .55;
    shinR = kr * skirtLong * (o.gK ?? 1) - (o.gKb || 0) - kR;
    splayL = -wsh;
    splayR = -wsh;
  }
  const lt7 = loc(7), ls8 = loc(8), rt9 = loc(9), rs10 = loc(10);
  /* hips turned out: a pose may give both thighs whole, A.hips16 = [flex, turn, splay] left then right (cross-legged, SUPPERMAT16 in 055zzzzzw). Optional. */
  const H16 = legs && A.hips16;
  hTRS(L[7], lt7[0], lt7[1], lt7[2], H16 ? H16[0] : thighL, H16 ? H16[1] : 0, H16 ? H16[2] : splayL);
  hTRS(L[8], ls8[0], ls8[1], ls8[2], shinL, 0, 0);
  hTRS(L[9], rt9[0], rt9[1], rt9[2], H16 ? H16[3] : thighR, H16 ? H16[4] : 0, H16 ? H16[5] : splayR);
  hTRS(L[10], rs10[0], rs10[1], rs10[2], shinR, 0, 0);

  const sPh = Math.sin(ph);
  /* 1.14.11 · the foot roll of a real step (Jessie's barefoot side views IMG_2574 and IMG_2580, and gait studies): the heel lands
     with the toes lifted, the foot lowers flat, the shin rolls over it, the heel rises, the toes bend up at the ball of the foot
     and the push-off points the foot, then it lifts level again to clear the ground. The old sine had the foot pointing down as
     it reached forward and pulling up at push-off: the reverse. Positive is toes up (dorsiflexion / toe extension).
     A shoe stiffens it: boots bend about half as far at the ball of the foot. A pose can set A.feet [ankleL, toeL, ankleR, toeR]. */
  const shoe1411 = (o && o.shoes1411) || 'bare';
  const gL = (((ph - Math.PI / 2) / (Math.PI * 2)) % 1 + 1) % 1, gR = (gL + .5) % 1;
  const fL = rig97FootRoll(gL, run, shoe1411), fR = rig97FootRoll(gR, run, shoe1411);
  const idleToe = shoe1411 === 'bare' && m < .12 && !o.fight ? Math.max(0, Math.sin(t * .7 + ((dn && dn.uid) || 0) % 5)) ** 6 * .22 * red : 0;
  let footPitchL = fL[0] * m * red, toeL = fL[1] * m * red + idleToe, footPitchR = fR[0] * m * red, toeR = fR[1] * m * red + idleToe * .6;
  /* feet turn out a little, about 7 degrees each (Jessie walking toward and away from the camera, IMG_2581) */
  let footYawL = .12, footYawR = -.12;
  if (A.feet) { footPitchL = A.feet[0]; toeL = A.feet[1]; footPitchR = A.feet[2]; toeR = A.feet[3]; footYawL = A.feet[4] || 0; footYawR = A.feet[5] || 0; }
  const lf22 = loc(22), lt23 = loc(23), rf24 = loc(24), rt25 = loc(25);
  hTRS(L[22], lf22[0], lf22[1], lf22[2], footPitchL, footYawL, A.feet && A.feet[6] || 0);
  hTRS(L[23], lt23[0], lt23[1], lt23[2], toeL, 0, 0);
  hTRS(L[24], rf24[0], rf24[1], rf24[2], footPitchR, footYawR, A.feet && A.feet[7] || 0);
  hTRS(L[25], rt25[0], rt25[1], rt25[2], toeR, 0, 0);

  let far = false;
  try {
    const dx = base[12] - (typeof camEx === 'number' ? camEx : 0);
    const dz = base[14] - (typeof camEz === 'number' ? camEz : 0);
    far = (dx * dx + dz * dz) > 24 * 24;
  } catch (_) {}
  rig97WriteFingers(L, D, o, t, dn, far);

  function mulAll() {
    const order = RIG97.order;
    for (let n = 0; n < order.length; n++) {
      const i = order[n];
      const p = RIG97.par[i];
      hMul(HM.w[i], p < 0 ? base : HM.w[p], L[i]);
      HU.bones.set(HM.w[i], i * 16);
    }
  }
  if(o&&o.fight&&o.fight.rag116&&typeof st116RagFlop==='function')st116RagFlop(L,o.fight.rag116);/* v116 claudeB: physics falls */mulAll();
  /* hands put somewhere exact (a knee, a dish, an open palm): the pose bends the arms to it, then the bones are read again (SUPPERMAT16, 055zzzzzw). Optional. */
  if (A.reach16) { A.reach16(L, HM.w, base, D); mulAll(); }

  const baseY = base[13] || 0;
  /* v106 claudeB: lying, kneeling and falling bodies are seated by rig106Seat below; the standing knee solver would drive their knees into the floor. */
  const down106 = rig106Down(o);
  /* v106 claudeB: the thigh swings with sin(ph), so a foot is planted while it travels back under the hip: cos(ph) < 0 for the
     left, > 0 for the right. The old sin rule was a quarter step late and pulled the swinging foot down instead. */
  const cPh = Math.cos(ph);
  /* v1.12.25 claudeA: in the air (o.air124, set by the jump pose) no foot is planted, or the solver would stretch both legs to the ground */
  /* 1.14.11: a pose that lifts a foot off the ground (the kick) says which with A.plant [left, right] */
  const plantL = down106 || (o && o.air124) ? 0 : A.plant ? A.plant[0] : o.paleCapturePlant ? o.paleCapturePlant[0] : m < .12 ? 1 : Math.max(0, -cPh);
  const plantR = down106 || (o && o.air124) ? 0 : A.plant ? A.plant[1] : o.paleCapturePlant ? o.paleCapturePlant[1] : m < .12 ? 1 : Math.max(0, cPh);
  RIG97_PLANT102.thigh = thighL;
  const shinL2 = rig97PlantLeg(7, 8, 22, L, D, plantL, baseY, shinL, thighL, 0, 0, m);
  const thighL2 = RIG97_PLANT102.thigh;
  RIG97_PLANT102.thigh = thighR;
  const shinR2 = rig97PlantLeg(9, 10, 24, L, D, plantR, baseY, shinR, thighR, 0, 0, m);
  const thighR2 = RIG97_PLANT102.thigh;
  if (Math.abs(shinL2 - shinL) > .002 || Math.abs(shinR2 - shinR) > .002) {
    hTRS(L[7], lt7[0], lt7[1], lt7[2], thighL2, 0, splayL);
    hTRS(L[8], ls8[0], ls8[1], ls8[2], shinL2, 0, 0);
    hTRS(L[9], rt9[0], rt9[1], rt9[2], thighR2, 0, splayR);
    hTRS(L[10], rs10[0], rs10[1], rs10[2], shinR2, 0, 0);
    for (const i of [7, 8, 22, 23, 9, 10, 24, 25]) {
      const p = RIG97.par[i];
      hMul(HM.w[i], p < 0 ? base : HM.w[p], L[i]);
      HU.bones.set(HM.w[i], i * 16);
    }
  }

  /* v106 claudeB: planted feet stay where they landed (rig106FootLock) */
  if (!down106 && !o.paleCapturePlant && !o.fight && !o.seat && !o.ride && !o.carry63 && m > .12 && dn && dn.uid != null) {
    const cur = { ph: ph, tL: Math.abs(shinL2 - shinL) > .002 ? thighL2 : thighL, sL: shinL2, tR: Math.abs(shinR2 - shinR) > .002 ? thighR2 : thighR, sR: shinR2 };
    rig106FootLock(L, D, dn, base, m, sPh, [lt7, ls8, rt9, rs10], [splayL, splayR], cur);
  } else if (dn && dn.uid != null) {
    /* v106.1 codex: discard foot anchors when a different pose takes ownership. */
    FOOT106.delete(dn.uid);
  }
  if (down106) rig106Seat(D, base, o, down106);
  RIG97.stats.lastBones = 56;
  if (t0) RIG97.stats.poseMs = (typeof performance !== 'undefined' ? performance.now() : t0) - t0;
}

function rig97Upload(pr) {
  if (!pr) return;
  if (RIG97.tex) {
    try {
      if (!RIG97.texObj) {
        RIG97.texObj = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, RIG97.texObj);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      const packed = RIG97.packed || (RIG97.packed = new Float32Array(4 * 56 * 4)); /* v106 claudeB: one buffer, not one per person per frame */
      const B = HU.bones;
      for (let i = 0; i < 56; i++) {
        for (let c = 0; c < 4; c++) {
          packed[(i * 4 + c) * 4 + 0] = B[i * 16 + c * 4 + 0];
          packed[(i * 4 + c) * 4 + 1] = B[i * 16 + c * 4 + 1];
          packed[(i * 4 + c) * 4 + 2] = B[i * 16 + c * 4 + 2];
          packed[(i * 4 + c) * 4 + 3] = B[i * 16 + c * 4 + 3];
        }
      }
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, RIG97.texObj);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4, 56, 0, gl.RGBA, gl.FLOAT, packed);
      const loc = pr.u && (pr.u.uBoneTex || pr.u['uBoneTex']);
      if (loc) gl.uniform1i(loc, 5);
      if (pr.u && pr.u.uBoneN) gl.uniform1f(pr.u.uBoneN, 56);
      gl.activeTexture(gl.TEXTURE0);
      return;
    } catch (err) {
      RIG97.tex = false;
    }
  }
  const loc = pr.uB || (pr.u && (pr.u.uB || pr.u['uB[0]']));
  if (loc) gl.uniformMatrix4fv(loc, false, HU.bones);
}

function rig97Bench(n) {
  n = n || 40;
  const t0 = performance.now();
  try {
    const D = (typeof bodyDims === 'function') ? bodyDims({ uid: 1, fat: .4, fit: .4, frame: .4 }, 30) : { H: 1.75, torso: .48, neck: .08, ua: .28, fa: .26, thigh: .42, shin: .42, shX: .16, hipX: .08, legLen: .84, headH: .23, faR: .022, elder: 0, fm: .5 };
    const base = new Float32Array(16);
    base[0] = base[5] = base[10] = base[15] = 1;
    const dn = { uid: 1, walk: 'normal' };
    for (let i = 0; i < n; i++) poseBones(base, D, dn, i * .2, 1, i * .016, { spd: 1.7 });
  } catch (_) {}
  const ms = performance.now() - t0;
  RIG97.stats.bench40 = ms;
  return ms;
}

rig97InstallSkeleton();


{ 
  buildHuman=HH.host("buildHuman",buildHuman,"buildHuman#59");
HH.on("buildHuman:filter",function(r,dn,age,ok){
    try { rig97Skin(r, dn); } catch (err) { console.warn('rig97skin', err); }
    return r;
  },{id:"buildHuman@v101:32308",owner:"lead",order:32308,stage:"buildHuman#59",direct:null});
}

try { window.RIG97 = RIG97; window.rig97Write = rig97Write; window.rig97Upload = rig97Upload; window.rig97Bench = rig97Bench; } catch (_) {}
