/* ===================== [ISLANDWEAR v117] END ===================== */
/* ===================== [ROPE v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026 (Jessie's asks, same day). Binding that works, the Red Dead hogtie, the lasso, and captives broken or won.
   Why: the only way to bind was the "Bind hands" action, out of reach while you held someone (in a grapple Y throws, G chokes,
   the touch buttons are the fight buttons) and the hold lasted 1.5 s, so a resisting adult could only be bound after a knockout.
   1. BIND. Grapple them, or stand over anyone down (knocked out, knocked down, pinned, lassoed and pulled down), and with a rope:
      LB on a pad, B on a keyboard, the HOGTIE button on touch. Holding someone with a rope in your supplies lasts 3 s.
   2. HOGTIE. Every bind by the player is a hogtie: wrists behind the back, ankles wrapped, a short rope from wrists to ankles, on the
      ground on their side. Awake: they squirm, kick, twist, lift the head to find you, inch away while you are near, and work the knots
      (150 s, paused while they are out cold). Knocked out: limp. The v116 rope actions still apply (untie the feet to stand them up
      and lead them, the tree, the gag, the pen). Carrying them is the old living carry.
   3. LASSO. Craft one (3 rope). Aim (LT / right mouse / hold THROW), throw (RT / left click / let go of THROW). The loop flies and
      catches a person or an animal around the body. Reel in (X / hold left click / hold REEL): a person leans back and fights the pull,
      then goes down and is dragged; an animal runs against the rope until it tires and drops. Close enough, hogtie them (the BIND key).
      Walk away with the rope on and you drag them. Let go (B / X key / LET GO). Lassoing a person is assault where it is seen.
   4. ANIMALS. A lassoed deer, rabbit or four-legged island animal that is pulled down can have its legs tied (1 rope): it lies on its
      side kicking, for the same 12 game hours as a knocked-out animal tied the old way, and the old drag and skinning still work.
   5. CAPTIVES (beat and feed). See the [CAPTIVE v118] block.
   Rules kept: adults only (ko72, beginLiving63 and this block refuse anyone under 18), one rope per bind, the law sees what it sees. */
const ROPE118 = { frame: 0, el: null, last: '', lastG: null, padPrev: [], task: null, binding: null, buf: null, n: 0, m: new Float32Array(16), chest: new Map(),
  stat: { tries: 0, binds: 0, fromHold: 0, fromDown: 0, noRope: 0, hogties: 0, throws: 0, catches: 0, misses: 0, animalTies: 0, ropeDraws: 0 } };
const LASSO118 = { ph: '', e: null, t: 0, len: 0, fly: null, aim: 0, spin: 0, reel: false, reelT: 0, down: false, tire: 0, say: 0, mouseReel: false, touchReel: false, keyReel: false };
const ROPE118_COL = [.46, .34, .19];
function bind118Rope() { return isCreative() || haveAny('rope') >= 1; }
function bind118Adult(e) { return !!(e && e.v && (e.v.age ?? 30) >= 18); }
function bind118Down(e) { const now = cbNow(); return !!(e && (asleep72(e) || e.knT > 0 || (e.pin118 || 0) > now || (e.yield118 || 0) > now || (e.brawl && e.brawl.ko > 0) || (LASSO118.e === e && LASSO118.down))); }
function rope118Animal(e) { try { if (!e || e.dead || e.hidden || e._dyT !== undefined || e.carcass72 || e.onHorse72) return false; if (e.type === 'deer' || e.type === 'rabbit') return true; return !!(e.fauna72 && typeof buildFauna72 === 'function' && buildFauna72(e.type).shape === 'quad'); } catch (_) { return false; } }
/* who you would bind right now, and why you can: held in your grapple, or down in front of you */
function bind118Who() {
  const g = CB.grap; if (g && g.type === 'hold' && g.e && livingPerson63(g.e) && !g.e.hold63) return { e: g.e, how: 'hold' };
  let best = null, bd = 2.6;
  for (const e of ents) { const person = livingPerson63(e) && !e.hold63, beast = rope118Animal(e) && !e.hold72 && LASSO118.e === e && LASSO118.down; if (!(person || beast) || !bind118Down(e)) continue;
    const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > bd || Math.abs(e.y - P.y) > 1.7) continue; if (d > .9 && cbFacing(e) < .2) continue; bd = d; best = e; }
  return best ? { e: best, how: 'down', animal: !best.v } : null;
}
function bind118Ready() { const w = bind118Who(); if (!w || (!w.animal && !bind118Adult(w.e))) return null; if (CARRY63.task || ROPE118.task || BODY63.carry || BODY63.phase || P.riding || P.inWater || bmOn || IN.on || inMenu) return null; return w; }
function bind118Try() {
  const w = bind118Ready(); if (!w) return false; ROPE118.stat.tries++;
  if (!bind118Rope()) { ROPE118.stat.noRope++; toast('handle63', 'You need one rope to tie them. Craft rope from gathered fibre.', 2800); return true; }
  if (w.animal) { releaseHeldInput(); ROPE118.task = { e: w.e, t: 0, dur: 1.6, x: P.x, z: P.z, hp: P.hp }; cbMsg('Tying its legs.', 'good'); return true; }
  const e = w.e, ok = beginLiving63(e, 'bind');
  if (ok) { ROPE118.stat.binds++; if (w.how === 'hold') ROPE118.stat.fromHold++; else ROPE118.stat.fromDown++; ROPE118.binding = e; cbMsg(w.how === 'hold' ? 'Hogtying them. Hold still.' : 'Hogtying them.', 'good'); }
  return ok;
}
/* a bind by the player ends as a hogtie: hands behind, feet wrapped, down on the ground */
function hog118Make(e) { const h = e && e.hold63; if (!h) return; h.hog118 = 1; h.feet = true; h.left = Math.max(h.left || 0, 150); h.side118 = Math.random() < .5 ? 1 : -1; h.str118 = { t: Math.random() * 6, say: 1.5, mv: 0 }; e.pin118 = 0; ROPE118.stat.hogties++;
  try { if (bind118Adult(e) && !asleep72(e)) npcSay(e, pick(['No! Untie me!', 'Get off me!', 'You will pay for this.', 'Help! Somebody!']), 2600); } catch (_) {} }
function hog118On(h) { return !!(h && h.hog118 && h.feet && !h.lead && !h.tether && !h.pen && h.hands116 !== 'free'); }
function rope118Key() { return PAD.on ? padName71(4) : (matchMedia('(pointer:coarse)').matches ? '' : 'B'); }
/* the prompt: a small button above the fight buttons (tap it on touch), with the key or pad button named */
function bind118Hint() {
  let el = ROPE118.el; if (!el) { el = document.createElement('button'); el.id = 'bind118'; el.type = 'button';
    el.style.cssText = 'position:fixed;left:50%;bottom:calc(var(--safeB118,0px) + 128px);transform:translateX(-50%);z-index:40;display:none;padding:9px 16px;border-radius:12px;border:1px solid rgba(232,214,170,.55);background:rgba(28,22,16,.82);color:#f1e4c4;font:600 15px/1.1 Georgia,serif;letter-spacing:.02em;pointer-events:auto;touch-action:manipulation';
    el.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); bind118Try(); }, true); document.body.appendChild(el); ROPE118.el = el; }
  const w = running && !inMenu ? bind118Ready() : null; let txt = '';
  if (w) { const k = rope118Key(), rope = bind118Rope(), nm = w.animal ? 'its legs' : (w.e.v.name || 'them'); txt = (k ? k + '  ' : '') + (rope ? (w.animal ? 'Tie ' + nm : 'Hogtie ' + nm) : 'Hogtie (needs rope)'); }
  if (txt !== ROPE118.last) { ROPE118.last = txt; el.textContent = txt; el.style.display = txt ? 'block' : 'none'; }
}
/* tying an animal's legs (1.6 s, a blow to you or a step away breaks it) */
function rope118TaskTick(dt) { const T = ROPE118.task; if (!T) return; const e = T.e; T.t += dt; P.vx = P.vz = 0;
  if (P.hp > T.hp) T.hp = P.hp; if (!e || e.dead || P.hp < T.hp - .6 || Math.hypot(P.x - T.x, P.z - T.z) > .9 || Math.hypot(e.x - P.x, e.z - P.z) > 3) { ROPE118.task = null; cbMsg('The knot slips.', 'bad'); return; }
  if (T.t < T.dur) return; ROPE118.task = null; if (!isCreative()) { if (haveAny('rope') < 1) { toast('handle63', 'The rope is no longer in your supplies.', 2600); return; } takeItem('rope', 1); }
  e.hold72 = { until: now71() + 12, hog118: 1 }; e.down72 = true; e.state = 'idle'; e.pin118 = 0; ROPE118.stat.animalTies++; toast('handle63', 'Its legs are tied.', 2600); }

/* ---------- the lasso ---------- */
defI('lasso118', 'Lasso', 'tool', { tool: { type: 'lasso', tier: 1, dmg: 0 }, desc: 'Aim, throw, reel in, hogtie.' });
RECIPES.push({ out: 'lasso118', n: 1, need: { rope: 3 } });
iconURL = HH.host('iconURL', iconURL, 'iconURL#rope118');
HH.on('iconURL:filter', function (r, id) { if (id !== 'lasso118') return r; if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  x.strokeStyle = '#b48a50'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(9, 6, 5.2, 3.6, -.3, 0, Math.PI * 2); x.stroke(); x.strokeStyle = '#8a6434'; x.beginPath(); x.moveTo(5, 8); x.quadraticCurveTo(3, 12, 6, 15); x.stroke();
  x.fillStyle = '#e2c590'; x.fillRect(4, 7, 2, 2); return iconCache[id] = c.toDataURL(); }, { id: 'iconURL@rope118', owner: 'claudeB', stage: 'iconURL#rope118' });
function lasso118Held() { const h = held(); return !!(h && h.kind === 'tool' && h.tool && h.tool.type === 'lasso' && !CB.holster); }
function lasso118Free() { return running && !inMenu && !bmOn && !IN.on && !BODY63.carry && !BODY63.phase && !CARRY63.task && !ROPE118.task && !P.inWater; }

function lasso118Hand(out) { out = out || [0, 0, 0]; const y = P.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
  if (typeof thirdPerson63 === 'function' && thirdPerson63()) { out[0] = P.x + rx * .28 + fx * .25; out[1] = P.y + 1.12 * (typeof HSC === 'number' ? HSC : 1); out[2] = P.z + rz * .28 + fz * .25; return out; }
  const d = lookDir(); out[0] = camEx + d[0] * .5 + rx * .2; out[1] = camEy + d[1] * .5 - .27; out[2] = camEz + d[2] * .5 + rz * .2; return out; }
function lasso118Aim(e) { const h = (e.def && e.def.h) || 1.6; return [e.x, e.y + h * (e.v ? .58 : .55), e.z]; }
function lasso118Target() { const d = lookDir(), ox = camEx, oy = camEy, oz = camEz; let best = null, bs = 1e9;
  for (const e of ents) { const person = livingPerson63(e) && bind118Adult(e) && !e.carried63, beast = rope118Animal(e); if (!person && !beast) continue;
    const a = lasso118Aim(e), vx = a[0] - ox, vy = a[1] - oy, vz = a[2] - oz, L = Math.hypot(vx, vy, vz); if (L < 1.4 || L > 16) continue;
    const c = (vx * d[0] + vy * d[1] + vz * d[2]) / L; if (c < (L < 6 ? .88 : .93)) continue; const bx = a[0] - vx / L * .7, by = a[1] - vy / L * .7, bz = a[2] - vz / L * .7; if (!lawLOS(ox, oy, oz, bx, by + .15, bz) && !lawLOS(ox, oy, oz, bx, by + .5, bz)) continue;
    const s = (1 - c) * 40 + L * .05; if (s < bs) { bs = s; best = e; } }
  return best; }
function lasso118Throw() {
  if (!lasso118Held() || !lasso118Free() || (LASSO118.ph && LASSO118.ph !== 'aim')) return false; const e = lasso118Target(), H = lasso118Hand(), d = lookDir();
  const to = e ? lasso118Aim(e) : [camEx + d[0] * 9, Math.max(P.y + .2, camEy + d[1] * 9), camEz + d[2] * 9], dist = Math.hypot(to[0] - H[0], to[1] - H[1], to[2] - H[2]);
  Object.assign(LASSO118, { ph: 'fly', e: null, t: 0, fly: { from: H.slice(), to, e, dur: .2 + dist / 22 } }); ROPE118.stat.throws++; try { CBS.swish(true); } catch (_) {} if (PAD.on) rumble(.15, .3, 90); buzz(10); return true; }
function lasso118Catch(e) {
  Object.assign(LASSO118, { ph: 'held', e, t: 0, len: Math.hypot(e.x - P.x, e.z - P.z) + .25, fly: null, down: false, tire: 0, reelT: 0, say: .3 }); ROPE118.stat.catches++;
  e.lasso118 = 1; e.wind = 0; e.watchFight = null; try { CBS.grunt(); } catch (_) {} if (PAD.on) rumble(.5, .5, 160); buzz(20);
  if (e.v) { try { if (e.brawl) cbEndBrawl(e); } catch (_) {} e.flee = null; if (!e.hold63) { const W = witnessesAt(e.x, e.z).filter(o => o !== e); if (W.length) try { crime('assault', e.x, e.z, e); } catch (_) {} }
    cbMsg('Caught ' + e.v.name + '. Reel in.', 'good'); }
  else { if (e.hold72) LASSO118.down = true; e.state = 'flee'; cbMsg('Caught. Reel it in.', 'good'); } }
function lasso118Let(quiet) { const e = LASSO118.e; Object.assign(LASSO118, { ph: '', e: null, fly: null, down: false, reel: false }); if (!e) return;
  e.lasso118 = 0; e.pin118 = 0;
  if (e.v && !e.dead && !e.hold63) { e.knT = Math.max(e.knT || 0, .6); try { cbFlee(e, 10, 'lassoed'); } catch (_) {} if (!quiet) npcSay(e, pick(['Keep away from me!', 'Madman!', 'Help! Help!']), 2400); }
  else if (!e.v && !e.dead && !e.hold72) { e.down72 = false; e.state = 'flee'; }
  if (!quiet) cbMsg('You let go of the rope.'); }
function lasso118Reeling() { if (LASSO118.mouseReel || LASSO118.touchReel || LASSO118.keyReel) return true; const gp = PAD.on && navigator.getGamepads ? navigator.getGamepads()[PAD.idx] : null; return !!(gp && gp.buttons[2] && gp.buttons[2].pressed); }
function lasso118Tick(dt) {
  const L = LASSO118; if (!L.ph) return; L.t += dt;
  if (L.ph === 'aim') { L.spin += dt * 9; if (!lasso118Held()) L.ph = ''; return; }
  if (L.ph === 'fly') { const F = L.fly; if (L.t >= F.dur) { const e = F.e; if (e && !e.dead && !e.hidden && Math.hypot(e.x - F.to[0], e.z - F.to[2]) < 1.6) lasso118Catch(e); else { L.ph = 'miss'; L.t = 0; ROPE118.stat.misses++; try { CBS.thunk(); } catch (_) {} } } return; }
  if (L.ph === 'miss') { if (L.t > .75) L.ph = ''; return; }
  const e = L.e; if (!e || e.dead || e._dyT !== undefined || (e.hidden && !e.carried63) || e.carried63 || e.carcass72 || !lasso118Held() || P.riding) { lasso118Let(true); return; }
  if (e.v && !e.hold63 && !(CARRY63.task && CARRY63.task.e === e)) e.pin118 = L.down ? cbNow() + .4 : 0;
  L.reel = lasso118Reeling() && !(CARRY63.task || ROPE118.task); if (L.reel) { L.len = Math.max(1.15, L.len - dt * (e.v ? 2.2 : e.type === 'deer' && !L.down ? .9 : 2)); L.reelT += dt; }
  /* the person goes down after a second of being reeled, or when pulled close; an animal tires */
  if (!L.down) { if (e.v) { if (L.reelT > 1.1 || L.len < 2.4 || e.hold63) { L.down = true; e.knT = Math.max(e.knT || 0, .4); try { CBS.blunt(); } catch (_) {} npcSay(e, pick(['Ahh!', 'No!', 'Let me go!']), 1800); } }
    else { L.tire += dt * (L.reel ? 1.3 : .35); const need = e.type === 'rabbit' ? .8 : e.type === 'deer' ? 4.2 : 2.6; if (L.tire > need || L.len < 2) { L.down = true; e.down72 = true; e.state = 'idle'; try { CBS.thunk(); } catch (_) {} } } }
  L.say -= dt; if (e.v && L.say <= 0 && !e.hold63) { L.say = 3 + Math.random() * 3; npcSay(e, pick(L.down ? ['Untie me!', 'Stop! Stop pulling!', 'Somebody help me!'] : ['Let go of me!', 'Get this off me!', 'What are you doing?']), 2200); }
  /* an animal that is down may not be updated by the entity loop (down72 bodies sleep): drive it here when its update did not run */
  if (!e.v && e.lassoF118 !== ROPE118.frame - 1 && e.lassoF118 !== ROPE118.frame) { if (e.hold72) lasso118Constrain(e, dt); else lasso118Body(e, dt); }
  if (Math.hypot(e.x - P.x, e.z - P.z) > 22) { cbMsg('The rope pulls out of your hands.', 'bad'); lasso118Let(true); }
}
/* move a body along the ground, stepping up a block edge when it catches */
function rope118Slide(e, dx, dz) { const x0 = e.x, z0 = e.z, w = e.def.w, h = e.def.h, want = Math.hypot(dx, dz); try { moveBody(e, dx, 0, dz, w, h); } catch (_) { return; }
  if (want > 1e-3 && Math.hypot(e.x - x0, e.z - z0) < want * .3) { const rx = dx - (e.x - x0), rz = dz - (e.z - z0); try { moveBody(e, 0, .55, 0, w, h); moveBody(e, rx, 0, rz, w, h); } catch (_) {} } }
/* the rope holds: past its length the caught one is pulled toward you, a running deer pulls you too */
function lasso118Constrain(e, dt) {
  const L = LASSO118; if (L.e !== e || L.ph !== 'held' || (CARRY63.task && CARRY63.task.e === e) || (ROPE118.task && ROPE118.task.e === e)) return;
  const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1, over = d - L.len; if (over <= 0) return; const nx = dx / d, nz = dz / d;
  if (!e.v && !L.down && !L.reel && e.type === 'deer') { const k = Math.min(over * .4, dt * 2.2); try { moveBody(P, nx * k, 0, nz * k, .3, 1.7); } catch (_) {} }
  const k = Math.min(over, dt * (L.down ? 3.2 : 5)); rope118Slide(e, -nx * k, -nz * k); e.drag118 = L.down ? k / Math.max(dt, 1e-3) : 0; }
/* the caught one's own body while the rope is on (their usual brain is paused) */
function lasso118Body(e, dt) {
  const L = LASSO118, t = cbNow(); e.wantSp = 0; e.dirx = e.dirz = 0; if (e.hurt > 0) e.hurt -= dt;
  const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1;
  e.vy = Math.max(-30, (e.vy || 0) - 24 * dt); const was = e.y; try { moveBody(e, 0, e.vy * dt, 0, e.def.w, e.def.h); } catch (_) {} if (e.y === was) e.vy = 0;
  if (e.v) { if (!L.down) { e.yaw = Math.atan2(dx, dz); const sp = .85 * dt, ox = e.x, oz = e.z; try { moveBody(e, dx / d * sp, 0, dz / d * sp, e.def.w, e.def.h); } catch (_) {} e.vx = (e.x - ox) / dt; e.vz = (e.z - oz) / dt; e.anim = (e.anim || 0) + dt * 5; }
    else { e.yaw = Math.atan2(-dx, -dz); e.vx = e.vz = 0; e.anim = (e.anim || 0) + dt * 2; } }
  else if (!L.down) { const run = e.type === 'rabbit' ? 2.6 : e.type === 'deer' ? 3.4 : 2.2, sp = run * dt, ox = e.x, oz = e.z; e.yaw = Math.atan2(-dx, -dz) + Math.sin(t * 2.1) * .35;
    try { moveBody(e, dx / d * sp, 0, dz / d * sp, e.def.w, e.def.h); } catch (_) {} e.vx = (e.x - ox) / dt; e.vz = (e.z - oz) / dt; e.anim = (e.anim || 0) + dt * run * 3; }
  else { e.vx = Math.sin(t * 9) * .7; e.vz = 0; e.anim = (e.anim || 0) + dt * 10; }
  lasso118Constrain(e, dt);
}
/* the paused brain: lassoed and not yet tied, and tied animals that kick */
HH.on('updateEnt:gate', function (e, dt) { try {
  if (e && LASSO118.e === e && LASSO118.ph === 'held' && !e.hold63 && !(e.hold72 && !e.v)) { e.lassoF118 = ROPE118.frame; lasso118Body(e, dt); return false; }
  if (e && !e.v && e.hold72 && e.hold72.hog118 && !e.dead) { const t = cbNow(), seed = (e.seed72 || 0); if (now71() >= e.hold72.until) { e.hold72 = null; e.down72 = false; e.state = 'flee'; return true; }
    e.down72 = true; e.state = 'idle'; e.vy = Math.max(-30, (e.vy || 0) - 24 * dt); const was = e.y; try { moveBody(e, 0, e.vy * dt, 0, e.def.w, e.def.h); } catch (_) {} if (e.y === was) e.vy = 0;
    const kick = Math.max(0, Math.sin(t * 1.3 + seed)) ; e.vx = kick * Math.sin(t * 11 + seed) * .9; e.vz = 0; e.anim = (e.anim || 0) + dt * 12 * kick;
    e.lassoF118 = ROPE118.frame; if (LASSO118.e === e) lasso118Constrain(e, dt); return false; }
} catch (err) { ROPE118.err = String(err && err.message || err); } return true; }, { id: 'updateEnt@rope118', owner: 'claudeB', order: -118 });
/* a bound person who is awake fights the knots, out cold they lie still (the knots do not loosen while they sleep) */
function hog118Awake(e) { return !!(e && e.hold63 && !e.dead && e._dyT === undefined && !asleep72(e) && !e.carried63); }
HH.on('updateEnt:after', function (e, dt) { try {
  if (!e || !e.hold63 || e.dead || !(dt > 0)) return; const h = e.hold63;
  if (asleep72(e) && h.hog118) h.left += dt; if (LASSO118.e === e) lasso118Constrain(e, dt);
  if (!hog118On(h) || !hog118Awake(e)) return; const s = h.str118 || (h.str118 = { t: Math.random() * 6, say: 2, mv: 0 });
  s.t += dt; s.say -= dt; s.mv = 0; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1;
  /* inch away from you in bursts while you are near (not while being dragged or tied) */
  if (d < 6 && Math.sin(s.t * 1.4) > .3 && LASSO118.e !== e && !(CARRY63.task && CARRY63.task.e === e) && !(typeof ST116 !== 'undefined' && ST116.tie && ST116.tie.e === e)) { const sp = .09 * dt, ox = e.x, oz = e.z; moveBody(e, dx / d * sp, 0, dz / d * sp, e.def.w, e.def.h); s.mv = Math.hypot(e.x - ox, e.z - oz) / dt; }
  if (s.say <= 0) { s.say = 6 + Math.random() * 6; if (d < 12 && !h.gag) npcSay(e, pick(['Untie me!', 'Let me go. Please.', 'Someone help me!', 'You will hang for this.', 'These knots will not hold.', 'My hands. I cannot feel my hands.']), 2400); }
} catch (_) {} }, { id: 'updateEnt@rope118-after', owner: 'claudeB', order: 118 });

/* ---------- poses: the hogtie, and being lassoed ---------- */
function hog118Pose(A, h, o) {
  const s = h.str118 || { t: 0, mv: 0 }, aw = !h.ko118v, t = s.t, red = S.reduce ? .45 : 1, sd = h.side118 || 1;
  const sq = aw ? Math.sin(t * 3.1) * red : 0, jk = aw ? Math.pow(Math.max(0, Math.sin(t * 5.3)), 3) * red : 0, kick = aw ? Math.sin(t * 7.7) * Math.max(0, Math.sin(t * 1.9)) * red : 0;
  const hit = o.fight && o.fight.st === 'hit' ? Math.min(1, o.fight.k * 3 || 1) : 0;
  A.P0[0] = .17; A.P0[1] = .1 * sq; A.P0[2] = 0; A.P0[3] = sd * (1.48 + .12 * sq + .15 * hit);
  A.T1[0] = .28 + .16 * jk + .35 * hit; A.T1[1] = .18 * sq; A.T1[2] = 0;
  A.H1[0] = aw ? -.25 - .3 * jk : .25; A.H1[1] = aw ? .5 * Math.sin(t * 1.1) : .15; A.H1[2] = aw ? -sd * .35 : 0;
  A.la = A.ra = -.28 - .06 * jk; A.lf = A.rf = 1; A.lz = .43 + .03 * jk; A.rz = -.49 - .03 * jk; o._ly = -1.23; o._ry = 1.3; // elbows back and out, the forearms over the small of the back, the right wrist on the left one (they lay through the belly before)
  const kn = -1.75 - .35 * kick; A.legs = [-.12 + .08 * sq + .12 * kick, kn, -.12 + .08 * sq + .12 * kick, kn]; A.kL = A.kR = 0;
  if (o.face) { o.face.brow = aw ? .55 : 0; o.face.wide = aw ? .3 + .25 * jk : 0; o.face.lid = aw ? 0 : .9; } else o.face = aw ? { brow: .55, wide: .4, jaw: .1 + .2 * jk } : { lid: .9, jaw: .1 };
}
function lasso118Pose(A, o, L) {
  const t = cbNow(), red = S.reduce ? .45 : 1;
  if (!L.down) { const st = Math.sin(t * 6) * red; A.T1[0] = -.32 + .06 * st; A.T1[1] = .12 * Math.sin(t * 2.3); A.H1[0] = -.15; A.P0[0] -= .06;
    A.la = A.ra = -.75; A.lf = A.rf = -1.55; A.lz = .55; A.rz = -.55; A.legs = [.42 + .1 * st, -.55, -.32 - .1 * st, -.12]; A.kL = A.kR = 0; }
  else { const k = Math.sin(t * 8.3) * red, k2 = Math.sin(t * 8.3 + 1.9) * red, drag = Math.min(1, (o.lassoDrag || 0) / 2);
    A.P0[0] = .13; A.P0[1] = -1.5; A.P0[2] = 0; A.P0[3] = .12 * Math.sin(t * 2.7) * red; A.T1[0] = .35 + .1 * k; A.H1[0] = .55 - .15 * drag; A.H1[1] = .4 * Math.sin(t * 1.7) * red;
    A.la = A.ra = -.2 + .1 * k; A.lf = A.rf = -1.2; A.lz = .35; A.rz = -.35; A.legs = [.55 + .35 * k, -.9 - .5 * k, .55 + .35 * k2, -.9 - .5 * k2]; A.kL = A.kR = 0; }
  if (o.face) { o.face.wide = .5; o.face.brow = .6; o.face.jaw = .25; } else o.face = { wide: .5, brow: .6, jaw: .25 };
}
HH.on('poseBones:pose', function (A, D, dn, o) { try {
  if (!o) return; if (o.carry63 || o.livingCarried63 || o.handling63) return; const h = o.hold116;
  if (h && hog118On(h) && o.bound63) { h.ko118v = !!o.ko118; hog118Pose(A, h, o); return; }
  if (o.lasso118) lasso118Pose(A, o, LASSO118);
} catch (_) {} }, { id: 'poseBones@rope118', owner: 'claudeB', order: 1180 });
/* each queued body gets its flags: out cold (limp hogtie), lassoed (and how fast it is being dragged) */
HH.on('humanDraw:after', function (e) { try { const q = HU.q.length ? HU.q[HU.q.length - 1] : null; if (!q || q.e !== e) return;
  if (e.hold63 && e.hold63.hog118) q.o.ko118 = asleep72(e); if (LASSO118.e === e && LASSO118.ph === 'held') { q.o.lasso118 = 1; q.o.lassoDrag = e.drag118 || 0; q.o.ropeE118 = e; }
  else if (e.hold63 && e.hold63.hog118) q.o.ropeE118 = e; } catch (_) {} }, { id: 'humanDraw@rope118', owner: 'claudeB', order: 118 });
/* the codex hold63 pose filter keeps a bound person 'idle'; a lassoed one should not be in a fight pose either */
HH.on('cbPoseOf:filter', function (r, e) { if (e && LASSO118.e === e && LASSO118.ph === 'held' && !e.hold63) return { st: 'idle', k: 0, v: 0 }; return r; }, { id: 'cbPoseOf@rope118', owner: 'claudeB', order: 118 });

/* ---------- drawing rope: tubes between points, coils around wrists and ankles, the loop ---------- */
function rope118Buf() { if (ROPE118.buf) return ROPE118.buf; const v = [], N = 8;
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const q = [[ca, -.5, sa, ca, sa], [cb, -.5, sb, cb, sb], [cb, .5, sb, cb, sb], [ca, -.5, sa, ca, sa], [cb, .5, sb, cb, sb], [ca, .5, sa, ca, sa]];
    for (const p of q) v.push(p[0], p[1], p[2], p[3], 0, p[4]); }
  ROPE118.n = v.length / 6; ROPE118.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ROPE118.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return ROPE118.buf; }
function rope118Begin(L) { rope118Buf(); gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, ROPE118.buf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(progE.u.uVP, false, L.vp); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, L.sc); gl.uniform1f(progE.u.uSkyLevel, L.lvl); gl.uniform1f(progE.u.uAmb, L.amb); gl.uniform1f(progE.u.uSunF, L.sunF ?? 1); gl.uniform1f(progE.u.uBL, L.bl || 0); gl.uniform1f(progE.u.uEmit, 0); setFogU(progE, L.fogNear, L.fogFar, L.fogCol); }
/* a tube from a to b, radius r; shade alternates a little so the lay of the rope reads */
function rope118Seg(a, b, r, sh, col) { const m = ROPE118.m; let yx = b[0] - a[0], yy = b[1] - a[1], yz = b[2] - a[2]; const l = Math.hypot(yx, yy, yz); if (l < 1e-4) return; const ux = yx / l, uy = yy / l, uz = yz / l;
  let px = -uz, py = 0, pz = ux; let pl = Math.hypot(px, pz); if (pl < 1e-3) { px = 1; pz = 0; pl = 1; } px /= pl; pz /= pl; const qx = uy * pz - uz * py, qy = uz * px - ux * pz, qz = ux * py - uy * px;
  m[0] = px * r; m[1] = py * r; m[2] = pz * r; m[3] = 0; m[4] = yx; m[5] = yy; m[6] = yz; m[7] = 0; m[8] = qx * r; m[9] = qy * r; m[10] = qz * r; m[11] = 0; m[12] = (a[0] + b[0]) / 2; m[13] = (a[1] + b[1]) / 2; m[14] = (a[2] + b[2]) / 2; m[15] = 1;
  const k = sh || 1, C = col || ROPE118_COL; gl.uniform4f(progE.u.uColor, C[0] * k, C[1] * k, C[2] * k, 1); gl.uniformMatrix4fv(progE.u.uModel, false, m); gl.drawArrays(gl.TRIANGLES, 0, ROPE118.n); ROPE118.stat.ropeDraws++; }
/* a ring of rope: centre c, axis n (unit), radius R, rope radius r */
function rope118Ring(c, n, R, r, segs, ph, col) { let ax = -n[2], ay = 0, az = n[0], al = Math.hypot(ax, az); if (al < 1e-3) { ax = 1; az = 0; al = 1; } ax /= al; az /= al; const bx = n[1] * az - n[2] * ay, by = n[2] * ax - n[0] * az, bz = n[0] * ay - n[1] * ax;
  let prev = null; const N = segs || 10; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2 + (ph || 0), ca = Math.cos(a) * R, sa = Math.sin(a) * R; const p = [c[0] + ax * ca + bx * sa, c[1] + ay * ca + by * sa, c[2] + az * ca + bz * sa]; if (prev) rope118Seg(prev, p, r, i & 1 ? .9 : 1.05, col); prev = p; } }
/* a sagging rope from a to b */
function rope118Line(a, b, sag, r) { const N = 12; let prev = a; for (let i = 1; i <= N; i++) { const k = i / N, p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]; rope118Seg(prev, p, r, i & 1 ? .9 : 1.05); prev = p; } }
function rope118Bone(i, back, out) { const b = HM.w[i]; out = out || [0, 0, 0]; out[0] = b[12] - b[4] * back; out[1] = b[13] - b[5] * back; out[2] = b[14] - b[6] * back; return out; }
function rope118Axis(i) { const b = HM.w[i], l = Math.hypot(b[4], b[5], b[6]) || 1; return [b[4] / l, b[5] / l, b[6] / l]; }
/* the hogtie's ropes, drawn right after the body while its bones are current */
function hog118Ropes(dn, age, ok, eff, opts, L) {
  const D = meshFor(dn, age, ok, eff).D, wl = rope118Bone(4, D.fa + .01), wr = rope118Bone(6, D.fa + .01), al = rope118Bone(8, D.shin - .07), ar = rope118Bone(10, D.shin - .07);
  const wc = [(wl[0] + wr[0]) / 2, (wl[1] + wr[1]) / 2, (wl[2] + wr[2]) / 2], ac = [(al[0] + ar[0]) / 2, (al[1] + ar[1]) / 2, (al[2] + ar[2]) / 2];
  const sa = rope118Axis(8), fa = rope118Axis(4); rope118Begin(L);
  for (let i = 0; i < 3; i++) { const o = (i - 1) * .028; rope118Ring([ac[0] + sa[0] * o, ac[1] + sa[1] * o, ac[2] + sa[2] * o], sa, .085 + .004 * (i & 1), .0115, 12, i * .7); }
  rope118Ring([ac[0] - sa[0] * .055, ac[1] - sa[1] * .055, ac[2] - sa[2] * .055], [ar[0] - al[0], ar[1] - al[1], ar[2] - al[2]].map((v, j, A) => v / (Math.hypot(...A) || 1)), .05, .01, 8, 0);
  for (let i = 0; i < 2; i++) { const o = (i - .5) * .03; rope118Ring([wc[0] + fa[0] * o, wc[1] + fa[1] * o, wc[2] + fa[2] * o], fa, .075, .011, 12, i * 1.3); }
  const mid = [(wc[0] + ac[0]) / 2, Math.min(wc[1], ac[1]) - .02, (wc[2] + ac[2]) / 2]; rope118Line(wc, ac, Math.max(0, .06 - Math.abs(wc[1] - ac[1]) * .2), .01);
  const tail = [wc[0] + (wc[0] - ac[0]) * .25, wc[1] - .1, wc[2] + (wc[2] - ac[2]) * .25]; rope118Line(wc, tail, .03, .009); restoreProgE(); }
HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) { try {
  if (!opts || !L) return; const e = opts.ropeE118;
  if (e) { const c = rope118Bone(1, -.06); ROPE118.chest.set(e, { p: c, n: rope118Axis(1), at: cbNow() }); }
  if (opts.bound63 && opts.hold116 && hog118On(opts.hold116) && !opts.carry63 && !opts.livingCarried63) hog118Ropes(dn, age, ok, eff, opts, L);
} catch (err) { ROPE118.drawErr = String(err && err.message || err); } }, { id: 'drawHumanMesh@rope118', owner: 'claudeB', order: 800000 });
/* the lasso in the world: the coil in your hand, the loop spinning, flying, around them, or lying where it missed */
function lasso118Draw(L0) {
  const L = LASSO118, held = lasso118Held(); if (!held && !L.ph) return; const Lu = { vp: mVP, sc: L0.sk.sc, lvl: L0.sk.lvl, amb: L0.amb, sunF: 1, bl: 0, fogNear: L0.fogNear, fogFar: L0.fogFar, fogCol: L0.fogCol };
  const H = lasso118Hand(), t = cbNow(), f = lookDir(); rope118Begin(Lu);
  if (!L.ph || L.ph === 'aim') { /* the coil in the hand */ const n = [Math.cos(P.yaw), 0, -Math.sin(P.yaw)]; for (let i = 0; i < 3; i++) rope118Ring([H[0] + n[0] * (i - 1) * .018, H[1] - .02 * i, H[2] + n[2] * (i - 1) * .018], n, .085 - .006 * i, .009, 12, i); }
  if (L.ph === 'aim') { const c = [H[0] + f[0] * .15, H[1] + .55, H[2] + f[2] * .15], a = L.spin, R = .46, e = [c[0] + Math.cos(a) * R, c[1], c[2] + Math.sin(a) * R]; rope118Ring(c, [Math.sin(a) * .2, 1, Math.cos(a) * .2], R, .011, 16, a); rope118Line(H, e, .04, .01); }
  else if (L.ph === 'fly' || L.ph === 'miss') { const F = L.fly || { from: H, to: H }, k = L.ph === 'fly' ? Math.min(1, L.t / F.dur) : 1, d = Math.hypot(F.to[0] - F.from[0], F.to[2] - F.from[2]);
    const c = L.ph === 'fly' ? [F.from[0] + (F.to[0] - F.from[0]) * k, F.from[1] + (F.to[1] - F.from[1]) * k + Math.sin(k * Math.PI) * (.35 + d * .06), F.from[2] + (F.to[2] - F.from[2]) * k] : [F.to[0], groundY(Math.floor(F.to[0]), Math.floor(F.to[2])) + 1.03, F.to[2]];
    const R = L.ph === 'fly' ? .5 - .12 * k : .38; rope118Ring(c, L.ph === 'fly' ? [Math.sin(t * 20) * .25, 1, .15] : [0, 1, 0], R, .011, 16, t * 6); rope118Line(H, [c[0] - R * .7, c[1], c[2]], L.ph === 'fly' ? .1 : .25, .01); }
  else if (L.ph === 'held' && L.e) { const e = L.e, C = ROPE118.chest.get(e); let c, n, R;
    if (e.v && C && cbNow() - C.at < .3) { c = C.p; n = C.n; R = .2; } else { const h = e.def.h || 1; c = [e.x, e.y + (L.down || e.down72 ? (e.def.w || .3) * .9 : h * .55), e.z]; n = L.down || e.down72 ? [Math.sin(e.yaw || 0), 0, Math.cos(e.yaw || 0)] : [0, 1, 0]; R = e.v ? .22 : Math.max(.14, (e.def.w || .3) * .95); }
    rope118Ring(c, n, R, .011, 14, 0); const d = Math.hypot(c[0] - H[0], c[2] - H[2]), slack = Math.max(0, L.len - Math.hypot(e.x - P.x, e.z - P.z));
    rope118Line(H, [c[0] + (H[0] - c[0]) / (d || 1) * R, c[1], c[2] + (H[2] - c[2]) / (d || 1) * R], .03 + slack * .35, .0105); }
  restoreProgE(); }
HH.on('drawAmbient:after', function (L0) { try { if (L0 && running && !bmOn) lasso118Draw(L0); } catch (err) { ROPE118.drawErr = String(err && err.message || err); } }, { id: 'drawAmbient@rope118', owner: 'claudeB', order: 118 });

/* ---------- input ---------- */
function rope118PadBtns(gp) { return gp.buttons.map(b => b.pressed || b.value > .5); }
/* pad: with the lasso, LT aims, RT throws, X reels (held), B lets go; LB ties (anything down in reach). The pad frame that uses a
   button is skipped (PAD.prev is advanced so it does not fire again next frame). */
HH.on('padTick:gate', function () { try {
  const gp = PAD.on && navigator.getGamepads ? navigator.getGamepads()[PAD.idx] : null; if (!gp || inMenu) { ROPE118.padPrev = []; return true; }
  const B = rope118PadBtns(gp), pv = ROPE118.padPrev, pr = i => B[i] && !pv[i]; ROPE118.padPrev = B; let used = false;
  if (pr(4) && bind118Ready()) { bind118Try(); used = true; }
  else if (lasso118Held() && lasso118Free()) { const L = LASSO118;
    if (!L.ph && B[6]) { L.ph = 'aim'; L.t = 0; try { CBS.draw(); } catch (_) {} } else if (L.ph === 'aim' && !B[6]) L.ph = '';
    if (pr(7) && (!L.ph || L.ph === 'aim')) { lasso118Throw(); used = true; }
    else if (L.ph === 'held' && pr(1)) { lasso118Let(); used = true; }
    else if (L.ph === 'held' && pr(2)) used = true; }
  if (used) { PAD.prev = B; return false; } } catch (_) {} return true; }, { id: 'padTick@rope118', owner: 'claudeB', order: -118 });
/* keyboard and mouse: B ties; with the lasso right mouse aims, left click throws, hold left click (or R) to reel, X lets go */
addEventListener('keydown', ev => { if (ev.repeat || !running || inMenu) return;
  if (ev.code === 'KeyB' && bind118Ready()) { ev.preventDefault(); ev.stopImmediatePropagation(); bind118Try(); return; }
  if (!lasso118Held()) return; if (ev.code === 'KeyX' && LASSO118.ph === 'held') { ev.preventDefault(); ev.stopImmediatePropagation(); lasso118Let(); }
  else if (ev.code === 'KeyR' && LASSO118.ph === 'held') { ev.preventDefault(); ev.stopImmediatePropagation(); LASSO118.keyReel = true; } }, true);
addEventListener('keyup', ev => { if (ev.code === 'KeyR') LASSO118.keyReel = false; }, true);
addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse' || !running || inMenu || !lasso118Held() || (ev.target.closest && ev.target.closest('button,input,select,textarea,a,.panel,#hotbar'))) return;
  if (ev.button === 2) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!LASSO118.ph && lasso118Free()) { LASSO118.ph = 'aim'; LASSO118.t = 0; } return; }
  if (ev.button !== 0) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (LASSO118.ph === 'held') LASSO118.mouseReel = true; else lasso118Throw(); }, true);
addEventListener('pointerup', ev => { if (ev.pointerType !== 'mouse') return; if (ev.button === 0) LASSO118.mouseReel = false; if (ev.button === 2 && LASSO118.ph === 'aim') LASSO118.ph = ''; }, true);
/* touch: THROW (hold to aim, let go to throw), REEL (hold), LET GO; the HOGTIE button is the bind prompt */
function lasso118Touch() { let t = document.getElementById('lasso118'); const on = running && !inMenu && !PAD.on && matchMedia('(pointer:coarse)').matches && lasso118Held();
  if (!t) { if (!on) return; t = document.createElement('div'); t.id = 'lasso118'; t.style.cssText = 'position:fixed;right:calc(var(--safeR118,0px) + 14px);bottom:calc(var(--safeB118,0px) + 150px);z-index:40;display:flex;flex-direction:column;gap:8px';
    const mk = (c, label) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c; b.textContent = label; b.style.cssText = 'min-width:92px;padding:11px 12px;border-radius:14px;border:1px solid rgba(232,214,170,.55);background:rgba(28,22,16,.8);color:#f1e4c4;font:600 14px Georgia,serif;touch-action:none'; t.appendChild(b); return b; };
    mk('throw', 'THROW'); mk('reel', 'REEL'); mk('let', 'LET GO'); document.body.appendChild(t);
    t.addEventListener('pointerdown', ev => { const b = ev.target.closest('button'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); try { b.setPointerCapture(ev.pointerId); } catch (_) {} const c = b.dataset.c;
      if (c === 'throw' && !LASSO118.ph && lasso118Free()) { LASSO118.ph = 'aim'; LASSO118.t = 0; } else if (c === 'reel') LASSO118.touchReel = true; else if (c === 'let' && LASSO118.ph === 'held') lasso118Let(); });
    const up = ev => { const b = ev.target.closest && ev.target.closest('button'); const c = b && b.dataset.c; if (c === 'throw' && LASSO118.ph === 'aim') lasso118Throw(); LASSO118.touchReel = false; };
    t.addEventListener('pointerup', up); t.addEventListener('pointercancel', () => { LASSO118.touchReel = false; if (LASSO118.ph === 'aim') LASSO118.ph = ''; }); }
  t.style.display = on ? 'flex' : 'none'; if (on) { const held = LASSO118.ph === 'held'; t.children[0].style.display = held ? 'none' : ''; t.children[1].style.display = held ? '' : 'none'; t.children[2].style.display = held ? '' : 'none'; } }
/* every frame: the hold lasts long enough to tie, the bind finishes as a hogtie, the lasso, the prompts */
HH.on('combatTick:before', function (dt) { try {
  const g = CB.grap; if (g && !g.r118 && g.type === 'hold' && livingPerson63(g.e) && bind118Adult(g.e) && bind118Rope()) { g.r118 = cbNow() + 3; if (g.e.brawl && g.e.brawl.st === 'grappled') g.e.brawl.t = Math.max(g.e.brawl.t || 0, 3); else g.e.stunT = Math.max(g.e.stunT || 0, 3); }
  /* claude2's combat filter clamps a hold above 2 s back to 1.5 s, so the extra time is topped up to 2 s each frame until it runs out */
  if (g && g.r118 > cbNow() && g.type === 'hold') g.t = Math.max(g.t || 0, Math.min(2, g.r118 - cbNow()));
  const b = ROPE118.binding; if (b && !(CARRY63.task && CARRY63.task.e === b)) { ROPE118.binding = null; if (b.hold63 && !b.hold63.hog118) hog118Make(b); }
  else if (!b && CARRY63.task && CARRY63.task.kind === 'bind') ROPE118.binding = CARRY63.task.e;
  ROPE118.frame++; if (running && !inMenu && dt > 0) { rope118TaskTick(Math.min(dt, .1)); lasso118Tick(Math.min(dt, .1)); }
  bind118Hint(); lasso118Touch(); } catch (err) { ROPE118.err = String(err && err.message || err); } }, { id: 'combatTick@rope118', owner: 'claudeB', order: 118 });
/* "Hogtie" shows in the action menu for anyone down in reach, "Let go of the rope" while you hold one */
HH.on('actionsFor:filter', function (a) { try { if (!a || BODY63.carry || BODY63.phase) return a; const w = bind118Ready();
  if (w && w.how === 'down' && !a.some(x => /^(Bind|Hogtie)/.test(x.n || ''))) a.unshift({ n: (w.animal ? 'Tie its legs' : 'Hogtie ' + (w.e.v.name || '')) + ' · 1 rope', ic: '', fn: () => bind118Try() });
  for (const x of a) if (/^Bind hands/.test(x.n || '')) x.n = x.n.replace('Bind hands', 'Hogtie');
  if (LASSO118.ph === 'held') a.push({ n: 'Let go of the rope', ic: '', fn: () => lasso118Let() }); } catch (_) {} return a; }, { id: 'actionsFor@rope118', owner: 'claudeB', order: 118 });
HH.rope118 = { stat: () => Object.assign({}, ROPE118.stat, { err: ROPE118.err || null, drawErr: ROPE118.drawErr || null }), ready: () => { const w = bind118Ready(); return w ? { who: w.e.v ? w.e.v.name : w.e.type, how: w.how } : null; },
  tryBind: bind118Try, lasso: () => ({ ph: LASSO118.ph, who: LASSO118.e ? (LASSO118.e.v ? LASSO118.e.v.name : LASSO118.e.type) : null, len: +LASSO118.len.toFixed(2), down: LASSO118.down }), throwAt: lasso118Throw, letGo: lasso118Let };
/* ===================== [ROPE v118] END ===================== */

/* ===================== [CAPTIVE v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026. The front half of the captive system: a tied person is beaten or fed until they give in, and then the
   v116 half (house work, minding children, building in chains, a forced marriage, trust that has to be earned) opens. Any path.
   - Beat: a blow costs them health and breaks resistance (fear). Blows close together hurt more. Too many and they die: that is a
     murder, seen or not, and the island knows a captive died in your hands. Each blow is cruelty in the v116 ledger.
   - Feed: one meal costs one food, lowers resistance more slowly and builds trust; a meal right after a beating builds less.
   - Give in: resistance at zero. Broken by fear alone they stay afraid (a v116 'broken' captive will never trust you as a wife);
     won by food they start with some trust. Fires 'story:captiveYield' {who, by:'beating'|'feeding'|'both'} for Claude A's lines.
   - Claude A reads H.bond / H.free only; this block writes resistance, fear, trust, fed and beaten (e.v.cap118).
   - Family fix (Claude A's report): with no finished player lot, startFamily and birth accept the Dark Path house (st115MyHouse). */
const CAP118 = { stat: { beats: 0, feeds: 0, yields: 0, deaths: 0 } };
const CAP118_FOODS = ['cooked_meat', 'bread', 'cooked_fish72', 'fish72_cooked', 'stew', 'berries', 'apple', 'wheat', 'raw_meat'];
function cap118State(e) { const v = e.v; return v.cap118 || (v.cap118 = { res: 100, fear: 0, trust: 0, fed: 0, beat: 0, blows: [], fedAt: -99, yielded: 0 }); }
function cap118Can(e) { return !!(e && e.v && !e.dead && e._dyT === undefined && e.hold63 && !e.carried63 && bind118Adult(e) && Math.hypot(e.x - P.x, e.z - P.z) < 2.8); }
function cap118Food() { for (const id of CAP118_FOODS) if (ITEMS[id] && (isCreative() || (inv[id] || 0) > 0)) return id; for (const id in inv) if (inv[id] > 0 && ITEMS[id] && ITEMS[id].kind === 'food') return id; return null; }
function cap118MaxHp(e) { return e.maxHp || (e.def && e.def.hp) || 20; }
function cap118Beat(e) {
  if (!cap118Can(e)) return; const C = cap118State(e), H = typeof st116Hold === 'function' ? st116Hold(e) : null, now = cbNow();
  C.blows = C.blows.filter(t => now - t < 45); const close = C.blows.length; C.blows.push(now); C.beat++; CAP118.stat.beats++;
  if (e.hp === undefined) e.hp = cap118MaxHp(e); const mx = cap118MaxHp(e); e.hp -= mx * (.09 + .035 * close); e.hurt = .35; e.knT = 0;
  try { CBS.punch(); } catch (_) {} if (PAD.on) rumble(.35, .2, 90); buzz(15); try { P.swingT = .25; } catch (_) {}
  if (C.beat === 1) { const W = witnessesAt(e.x, e.z).filter(o => o !== e); if (W.length) try { crime('assault', e.x, e.z, e); } catch (_) {} }
  if (H) { H.cruelty = (H.cruelty || 0) + 1; H.bond = Math.max(-40, (H.bond || 0) - 6); }
  try { addFriend(e, -4); } catch (_) {}
  if (e.hp <= 0) { CAP118.stat.deaths++; try { HH.run('captive:death', { who: e.v.name, key: st116Key(e), by: 'beating', blows: C.beat }); } catch (_) {} try { remember68(e, 'cap118-dead', 'Beaten to death, tied.', playerDNA().uid); } catch (_) {}
    murder(e); cbMsg(e.v.name + ' is dead.', 'bad'); return; }
  if (!C.yielded) { C.res = Math.max(0, C.res - (10 + 2 * Math.min(close, 4))); C.fear += 9; }
  const f = e.hp / mx; if (!e.hold63.gag) npcSay(e, f < .3 ? pick(['…', 'Please…', 'No more…']) : C.res < 30 ? pick(['Stop! Stop. Please.', 'Enough. Enough.', 'What do you want from me?']) : pick(['Ahh!', 'Coward!', 'Untie me and try that!', 'You will hang!']), 1800);
  if (f < .3) cbMsg(st114First(e) + ' can barely breathe. Another blow could kill them.', 'bad');
  cap118Check(e);
}
function cap118Feed(e) {
  if (!cap118Can(e)) return; const id = cap118Food(); if (!id) { toast('cap118', 'You have no food to give.', 2400); return; }
  const C = cap118State(e), H = typeof st116Hold === 'function' ? st116Hold(e) : null, hours = now71() - C.fedAt;
  if (hours < 4) { toast('cap118', st114First(e) + ' has eaten. Not again yet.', 2400); return; }
  if (!isCreative()) takeItem(id, 1); C.fedAt = now71(); C.fed++; CAP118.stat.feeds++; const mx = cap118MaxHp(e); e.hp = Math.min(mx, (e.hp ?? mx) + mx * .12);
  const sore = C.blows.length && cbNow() - C.blows[C.blows.length - 1] < 300 ? .5 : 1, hungry = hours > 20 ? 1.4 : 1;
  if (!C.yielded) C.res = Math.max(0, C.res - 7 * hungry); C.trust = Math.min(100, C.trust + 8 * sore * hungry);
  if (H) { H.kind = (H.kind || 0) + 1; if (H.fed118 !== dayCount) { H.fed118 = dayCount; H.bond = Math.min(H.lock ? 25 : 100, (H.bond || 0) + 3); } }
  try { addFriend(e, 1); } catch (_) {}
  if (!e.hold63.gag) npcSay(e, C.trust < 20 ? pick(['…', '(eats, watching you)', 'Why?']) : pick(['Thank you.', '(eats fast)', 'Water too. Please.']), 2200);
  cbMsg('You fed ' + st114First(e) + ' (' + (ITEMS[id].label || id) + ').', 'good'); cap118Check(e);
}
/* resistance gone: they give in, and the v116 captive half takes them */
function cap118Check(e) {
  const C = cap118State(e); if (C.yielded || C.res > 0) return; const by = C.fear > C.trust * 1.5 ? 'beating' : C.trust > C.fear * 1.5 ? 'feeding' : 'both';
  C.yielded = dayCount || 1; C.by = by; CAP118.stat.yields++;
  let H = st116Hold(e); const px = e.x, py = e.y, pz = e.z; if (!H || !H.held) { st116Take(e); H = st116Hold(e); }
  /* they stay where they gave in (st116Take would put them in the goat pen at once); on the Dark Path the v116 house tick still brings them home */
  if (H && !st115Dark()) { H.where = 'house'; e.x = px; e.y = py; e.z = pz; if (e.hold63) e.hold63.pen = false; }
  if (H) { H.cruelty = Math.max(H.cruelty || 0, Math.round(C.beat / 3)); H.kind = Math.max(H.kind || 0, C.fed); H.bond = Math.max(-40, Math.min(60, Math.round(C.trust - C.fear / 2))); H.yield118 = by;
    if (by === 'beating' && C.trust < 15) H.stage = 'broken'; else H.stage = 'held'; }
  if (e.hold63) { e.hold63.hog118 = 0; e.hold63.feet = true; }
  try { HH.run('story:captiveYield', { who: st116Key(e), by }); HH.run('captive:yield', { who: e.v.name, key: st116Key(e), by }); } catch (_) {}
  try { remember68(e, 'cap118-yield', by === 'beating' ? 'Gave in to the beatings.' : by === 'feeding' ? 'Gave in to the hand that fed me.' : 'Gave in. Beaten, then fed.', playerDNA().uid); } catch (_) {}
  npcSay(e, by === 'beating' ? 'All right. All right. I will do what you say.' : by === 'feeding' ? 'I will stay. I have nowhere else.' : 'I will not fight you any more.', 3600);
  st114Toast(e.v.name + ' has given in. Use the action menu to decide what becomes of them.', 5200);
}
/* the menu: beat and feed on anyone tied in reach; the v116 options on any path for someone who gave in */
function cap118Acts(e) {
  const o = []; if (!cap118Can(e)) return o; const first = st114First(e), C = e.v.cap118, food = cap118Food();
  o.push({ n: 'Beat ' + first, fn: () => cap118Beat(e) });
  o.push({ n: 'Feed ' + first + (food ? ' · 1 ' + (ITEMS[food].label || food).toLowerCase() : ' (no food)'), fn: () => cap118Feed(e) });
  const H = st116Hold(e); if (H && H.held && !H.free && !st115Dark()) {
    if (H.role !== 'wife') { if (H.role !== 'maid') o.push({ n: 'Make ' + first + ' cook and clean the house', fn: () => st116SetRole(e, 'maid') });
      if (H.role !== 'nanny' && myKids().length) o.push({ n: 'Make ' + first + ' mind your children', fn: () => st116SetRole(e, 'nanny') });
      if (st116Female(e) && st116Adult(e) && !FAM.partner && FAM.age >= 18) o.push({ n: 'Make ' + first + ' your wife', fn: () => st116Wed(e) });
      if (st116Adult(e)) o.push({ n: 'Put ' + first + ' to building · no wages', fn: () => st116Enslave(e) }); }
    if (H.sat !== dayCount) o.push({ n: 'Sit with ' + first, fn: () => st116Sit(e) });
    o.push({ n: 'Let ' + first + ' go', fn: () => { H.held = false; H.left = dayCount; e.hold63 = null; if (H.role === 'wife' && FAM.partner === e.v.name) { FAM.partner = ''; e.v.spouse = false; } st114Toast(e.v.name + ' walks away from you and does not look back.', 4200); } }); }
  if (C && !C.yielded && C.beat + C.fed) o.push({ n: 'How is ' + first + '?', fn: () => cap118Read(e) });
  return o;
}
function cap118Read(e) { const C = cap118State(e), f = (e.hp ?? cap118MaxHp(e)) / cap118MaxHp(e);
  const res = C.res > 70 ? 'still fighting you' : C.res > 35 ? 'wavering' : C.res > 0 ? 'close to giving in' : 'has given in', body = f > .7 ? 'bruised' : f > .4 ? 'hurt' : f > .2 ? 'badly hurt' : 'near death';
  toast('cap118', st114First(e) + ' is ' + body + ', ' + res + (C.trust > 30 ? ', and eats from your hand.' : C.fear > 40 ? ', and flinches when you move.' : '.'), 4200); }
HH.on('actionsFor:filter', function (a) { try { if (!a) return a; const e = tgtEnt; if (!e || !cap118Can(e)) return a; for (const x of cap118Acts(e)) if (!a.some(y => y.n === x.n)) a.push(x); } catch (_) {} return a; }, { id: 'actionsFor@captive118', owner: 'claudeB', order: 119 });
/* a tied person who has been hurt keeps the hurt (villagers heal slowly; this is just so the beating reads in their pose) */
HH.on('cbPoseOf:filter', function (r, e) { if (e && e.hold63 && e.hurt > 0 && e.v && e.v.cap118) return { st: 'hit', k: Math.min(1, e.hurt * 3), v: 0 }; return r; }, { id: 'cbPoseOf@captive118', owner: 'claudeB', order: 119 });

/* ---------- family: the Dark Path house counts as home (Claude A's report, my bug) ---------- */
function cap118Home() { if (lots.some(l => l.player && l.state === 'done')) return null; try { return st115MyHouse(); } catch (_) { return null; } }
startFamily = HH.host('startFamily', startFamily, 'startFamily#118');
HH.on('startFamily:gate', function (e) { try { const h = cap118Home(); if (!h) return true;
  if (typeof st116FamilyGate === 'function' && !st116FamilyGate(e)) return false;
  if (FAM.expect) { toast('fam', 'A baby is on the way. It will arrive in a day or two.', 2600); return false; }
  if (myKids().length >= 6) { npcSay(e, 'Six is plenty, love.', 2600); return false; }
  FAM.expect = dayCount + 2; npcSay(e, 'A little one... yes.', 3000); toast('fam', 'You are expecting a baby! It will arrive in about two days.', 4000); return false; } catch (_) { return true; } },
  { id: 'startFamily@captive118', owner: 'claudeB', stage: 'startFamily#118' });
birth = HH.host('birth', birth, 'birth#118');
HH.on('birth:after', function () { try { const h = cap118Home(); if (!h) return; const nm = FAM.kids[FAM.kids.length - 1], k = villagers().find(o => o.v.name === nm && o.v.kin === 'child'); if (!k) return;
  const x = h.x + h.W / 2 + .4, z = h.z + h.D / 2 + .4; k.x = x; k.z = z; k.y = groundY(Math.floor(x), Math.floor(z)) + 1.02; k.v.home116 = 'darkHouse'; } catch (_) {} },
  { id: 'birth@captive118', owner: 'claudeB', stage: 'birth#118' });
/* after the marriage commits, Claude A's reel plays on this (story:forcedMarriage, fired inside st116WedDo, still fires too) */
st116WedDo = HH.host('st116WedDo', st116WedDo, 'st116WedDo#118');
HH.on('st116WedDo:after', function (e) { try { if (e && e.v && e.v.forced116 && FAM.partner === e.v.name) HH.run('captive:wed', { who: e.v.name, key: st116Key(e), forced: true }); } catch (_) {} }, { id: 'st116WedDo@captive118', owner: 'claudeB', stage: 'st116WedDo#118' });
HH.captive118 = { stat: () => Object.assign({}, CAP118.stat), state: e => e && e.v && e.v.cap118 ? Object.assign({}, e.v.cap118, { blows: e.v.cap118.blows.length }) : null, beat: cap118Beat, feed: cap118Feed, acts: e => cap118Acts(e).map(x => x.n) };
/* ===================== [CAPTIVE v118] END ===================== */

/* ===================== [STORY v118] BEGIN · claudeA (story) · OPENERS BY WHAT HAPPENED, THE FIRST LIGHT TRIANGLES, BUILDING STAKES, GRIEF THAT FOLLOWS KNOWLEDGE, DARK PATH PASSAGE, RETURN CONVERSATIONS =====================
   Claude A took the story on 25 Nov 2026 (the v117.1 team review, story section S01-S08). Built on Claude B's [NARRATIVE v116]
   (ST114 scenes, promises, land hearings), Sol's First Light steps (questActs105, FIGHT106), Mantecas' knowledge (KNOW112) and
   Sol's missing-person acting (MISS111). It adds no new dialogue engine: every scene is a playStoryScene69 card (choices in the
   order X / Y / RB), every opener rides the existing conversation (e.v._say, BEA_WILLA105), every new action is an
   actionsFor:filter entry. Story campaigns only (st114On()); Creative and sandboxes are untouched.
   Canon kept: Mateo's stolen charter and name ("Álvaro" in public), Gil's private knowledge (only said where nobody can hear),
   Willa and Ivo share a household and are not mother and son, Sela is dead, Asha and Dara are partners, Nessa's knowledge is
   behind trust, no secret is told by an ambient line, no Keilan word is invented (only KEILAN72's own phrases are used).
   Count rule: fourteen Originals live in Valle de la Ceniza. Every record, crier and narration says fourteen. Willa alone still counts
   fifteen (her sister); she says both ("Fifteen of us. Fourteen at the table.") while the roster is intact. Text fixes for that
   rule are listed in tools/apply_story118.py.
   1  S01 openers: consequence > urgent task > finished task > return acknowledgements > island words > the generic pools.
   2  S02 Willa's door (before the latch, after it, the nights after), S03 Gil's timber, S04 Ivo's test.
   3  S05 Nessa (where not to build), Toma (the kiln: fuel, an apprentice or the clay now), Kellan (the census).
   4  S06 grief that follows what a person actually knows: Asha and Dara, Willa and Ivo; who last saw whom, where and when.
   5  S07 Dark Path: Battista and the next ship (homes first, the old promises, or fill the ship).
   6  S08 return conversations: a finished errand named with its place, a broken promise quoted with a way to make it right,
      island words growing from one word to a phrase to the whole greeting.
   Save: optional d.story118 {v:1}; absent = fresh. Cleared on startGame:before. QA: HH.story118. */
const S118 = { v: 1, said: {}, prom: {}, seen: {}, night: null, nights: {}, willa: {}, gil: {}, ivo: {}, nessa: {}, toma: {}, kellan: {}, asha: {}, dark: {}, err: [], keil: {} };
function s118Fresh() { return { v: 1, said: {}, prom: {}, seen: {}, night: null, nights: {}, willa: {}, gil: {}, ivo: {}, nessa: {}, toma: {}, kellan: {}, asha: {}, dark: {}, err: [], keil: {}, dead: {}, voice: {}, morning: {}, open: null, bowl: null, bowlDay: -1, wedFor: '', wedPend: null, wedDone: {} }; }
function s118On() { try { return st114On() && running && !bmOn; } catch (_) { return false; } }
const S118_NUM = ['no one', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
function s118Num(n) { n = Math.round(n); if (S118_NUM[n]) return S118_NUM[n]; const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], U = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  if (n > 16 && n < 20) return ['seventeen', 'eighteen', 'nineteen'][n - 17]; if (n >= 20 && n < 100) return T[(n / 10) | 0] + (n % 10 ? '-' + U[n % 10] : ''); if (n >= 100 && n < 1000) return U[(n / 100) | 0] + ' hundred' + (n % 100 ? ' and ' + s118Num(n % 100) : ''); return String(n); }
function s118Alive() { try { return villagers().filter(e => e.v && e.v.native63 && !e.dead && /^orig\./.test(st114Cid(e) || '')).length; } catch (_) { return 14; } }
function s118E(cid) { try { return st114Ent(cid); } catch (_) { return null; } }
function s118Cid(e) { try { return st114Cid(e); } catch (_) { return null; } }
function s118First(e) { if (e && e.v && /^Fray /.test(e.v.name || '')) return e.v.name; try { return st114First(e); } catch (_) { return e && e.v ? String(e.v.name).split(' ')[0] : ''; } }
function s118Q(t) { return t ? '“' + t + '”' : ''; }
/* a line with stage directions: (what they do) “what they say”. quote78 leaves a line that opens with ( or “ as it is */
function s118L(dir, say) { return ((dir ? '(' + dir + ') ' : '') + (say ? s118Q(say) : '')).trim(); }
function s118Tidy(t) { return String(t || '').replace(/\s{2,}/g, ' ').trim(); }
function s118Hour() { return dayCount * 24 + gameHour(); }
function s118Err(err, where) { try { logErr && logErr(err && err.message, 'story118 ' + where); } catch (_) {} }
function s118Toast(t, ms) { try { toast('story118', t, ms || 5200); } catch (_) {} }
function s118Remember(e, key, text) { try { remember68(e, 's118-' + key, text, playerDNA().uid); } catch (_) {} }
function s118Regard(e, n) { try { if (e) addFriend(e, n); } catch (_) {} }
function s118Grieve(cid, key, pts) { try { return st114Grieve(cid, 's118:' + key, pts); } catch (_) { return null; } }
function s118Fact(id) { try { if (ST114.facts[id] == null) ST114.facts[id] = dayCount; } catch (_) {} }
function s118Near(e, r) { return !!(e && !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < (r || 4) && Math.abs(e.y - P.y) < 3); }
/* somebody close enough to hear a quiet word (Gil's share is never said in front of them) */
function s118Private(e) { try { return !villagers().some(o => o !== e && !o.dead && !o.hidden && !(o.v && o.v.sleeping) && Math.hypot(o.x - P.x, o.z - P.z) < 7.5 && Math.abs(o.y - P.y) < 4); } catch (_) { return false; } }
/* a place, described the way somebody who was there would say it */
function s118Place(x, z) {
  try { const homes = CAMP70.homes || [], names = ['the Hearth House', 'the Potter’s House', 'the Reed House', 'the Weaver’s House'];
    let best = null; for (const h of homes) { if (!h || !h.door) continue; const d = Math.hypot(h.door.x - x, h.door.z - z); if (!best || d < best.d) best = { d, n: names[h.index] || 'the houses' }; }
    const gy = groundY(Math.floor(x), Math.floor(z)), hall = (typeof town !== 'undefined' && town.hall) ? groundY(Math.floor(town.hall.cx), Math.floor(town.hall.cz)) : gy;
    let water = false; for (let dx = -3; dx <= 3 && !water; dx++) for (let dz = -3; dz <= 3 && !water; dz++) { const X = Math.floor(x) + dx, Z = Math.floor(z) + dz; if (X >= 0 && Z >= 0 && X < SX && Z < SZ && groundY(X, Z) < SEA) water = true; }
    if (water) return 'by the water';
    if (best && best.d < 9) return 'by ' + best.n;
    if (gy < hall - 2) return 'on the lower path'; if (gy > hall + 3) return 'up the slope';
    return 'out past the houses';
  } catch (_) { return 'out past the houses'; }
}
function s118When(h) { return h < 7 ? 'before light' : h < 11 ? 'in the morning' : h < 14 ? 'around midday' : h < 17 ? 'in the afternoon' : h < 19.5 ? 'before the lamps' : 'after dark'; }
function s118Crew() { const out = []; try { for (const n of CREW112) { const e = campaignPerson70(n); if (e && !e.dead && villagers().includes(e) && !(e.v && e.v.captive) && (typeof safePerson68 !== 'function' || safePerson68(e))) out.push(e); } } catch (_) {}
  return out.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); }
/* ---------- scenes: a card with up to three choices (X, Y, RB). A choice returns what is said and what follows ---------- */
function s118Show(e, id, title, line, choices) {
  return playStoryScene69({ id, actor: e, title, gesture: 'listen', line, choices: choices.map(c => ({ id: c.id, text: c.text, run: () => s118Run(e, id, title, c, choices) })) });
}
function s118Run(e, id, title, c, all) {
  let r = null; try { r = c.fn(e); } catch (err) { s118Err(err, id + ':' + c.id); }
  if (r == null || r === false) r = {}; if (typeof r === 'string') r = { say: r };
  try { HH.run('story:choice', { scene: 's118:' + id, actor: s118Cid(e), choice: c.id, day: dayCount }); } catch (_) {}
  const say = r.line || (r.say ? s118Q(r.say) : '');
  if (r.next && r.next.length) return s118Show(e, id + '-' + c.id, title, say, r.next);
  if (r.again) { const rest = all.filter(x => x !== c && !(x.once && x.used)); c.used = true; if (rest.length) return s118Show(e, id + '-a' + rest.length, title, say, rest); }
  if (r.bark) { try { npcSay(e, say.replace(/^\([^)]*\)\s*/, '').replace(/^“|”$/g, ''), 3800); } catch (_) {} }
  else if (say) storyResponse69(e, s118Tidy(say));
  if (r.after) setTimeout(() => { try { r.after(); } catch (err) { s118Err(err, id + ':after'); } }, r.delay || 0);
}
function s118Open(e, id, title, pages, choices) { pages = [].concat(pages).filter(Boolean); if (pages.length <= 1) return s118Show(e, id, title, pages[0] || '', choices);
  return playStoryScene69({ id: id + '-p' + pages.length, actor: e, title, gesture: 'listen', line: pages[0], choices: [{ id: 'more', text: 'Go on', run: () => s118Open(e, id, title, pages.slice(1), choices) }] }); }
/* ---------- promises (intent recorded, kept only when it happens) ---------- */
function s118Promise(id, o) { if (S118.prom[id] && S118.prom[id].state === 'open') return S118.prom[id]; return (S118.prom[id] = Object.assign({ made: dayCount, state: 'open', got: 0 }, o)); }
function s118Keep(id, why) { const p = S118.prom[id]; if (!p || p.state !== 'open') return false; p.state = 'kept'; p.at = dayCount; const e = s118E(p.owner);
  if (e) { s118Regard(e, p.keepRegard ?? 3); s118Remember(e, 'kept-' + id, 'The steward kept a promise: ' + p.text); } if (p.keepLine && e) s118Toast(s118First(e) + ': ' + s118Q(p.keepLine), 6000); s118Grieve(p.owner, 'kept:' + id, -3); return true; }
function s118Break(id) { const p = S118.prom[id]; if (!p || p.state !== 'open') return false; p.state = 'broken'; p.at = dayCount; const e = s118E(p.owner);
  if (e) { s118Regard(e, -(p.weight ?? 3)); s118Remember(e, 'broke-' + id, 'The steward broke a promise: ' + p.text); } s118Grieve(p.owner, 'promise:' + id, p.grieve ?? 4); return true; }
function s118PromTick(dtH) {
  const h = gameHour();
  for (const [id, p] of Object.entries(S118.prom)) { if (p.state !== 'open') continue;
    if (p.kind === 'watch') { const e = s118E(p.owner), spot = (() => { try { return laneSpot106(); } catch (_) { return null; } })();
      const near = (e && Math.hypot(e.x - P.x, e.z - P.z) < 10) || (spot && Math.hypot(spot.x - P.x, spot.z - P.z) < 9);
      if (dayCount === p.day && h >= p.from && h <= p.to && near && !P.dead) { p.got += dtH; if (!p.arrived) { p.arrived = 1; if (e) try { npcSay(e, 'You came. Stand where you can see both ends of the lane.', 3600); } catch (_) {} } }
      if (p.got >= p.need) s118Keep(id); else if (dayCount > p.day || (dayCount === p.day && h > p.to)) s118Break(id); }
    else if (p.kind === 'door') { if (CAMP70.repair && CAMP70.repair.done) s118Keep(id); else if (dayCount > p.day || h > p.due) s118Break(id); }
    else if (p.kind === 'fuel') { if (dayCount > p.day + 2) s118Break(id); }
    else if (p.kind === 'search') { if (dayCount > p.day + 3) s118Break(id); } }
}
/* ---------- 4. who last saw whom (S06): only what a person could have seen ---------- */
const S118_PAIRS = [['orig.asha-wren', 'orig.dara-wren'], ['orig.dara-wren', 'orig.asha-wren'], ['orig.willa-reed', 'orig.ivo-reed'], ['orig.ivo-reed', 'orig.willa-reed'], ['orig.toma-fen', 'orig.nessa-clay'], ['orig.lina-fen', 'orig.amara-vale']];
function s118SeenTick() { for (const [a, b] of S118_PAIRS) { const A = s118E(a), B = s118E(b); if (!A || !B || A.hidden || B.hidden || (A.v && A.v.sleeping)) continue; const d = Math.hypot(A.x - B.x, A.z - B.z);
    if (d < 14 && Math.abs(A.y - B.y) < 4) { let ok = true; try { if (typeof los105 === 'function') ok = los105([A.x, A.y + 1.5, A.z], [B.x, B.y + 1.4, B.z]); } catch (_) {} if (ok) S118.seen[a + '>' + b] = { x: B.x, z: B.z, day: dayCount, h: Math.round(gameHour() * 10) / 10 }; } } }
function s118LastSeen(a, b) { const r = S118.seen[a + '>' + b]; if (!r) return null; return { where: s118Place(r.x, r.z), when: s118When(r.h), day: r.day }; }
function s118Know(kn, sub) { try { return know112Of(kn, sub); } catch (_) { return null; } }
function s118Missing(kn, sub) { const r = s118Know(kn, sub); if (r && r.f === 'missing') return true; try { return MISS111.list.some(q => q.knower === kn && q.subject === sub && q.stage !== 'found' && q.stage !== 'known'); } catch (_) { return false; } }
function s118Dead(kn, sub) { const r = s118Know(kn, sub); try { return !!(r && know112Knowing(kn, r)); } catch (_) { return !!(r && r.f === 'dead' && r.how !== 'told'); } }
/* ---------- the nights at Willa's door ---------- */
HH.on('door:bar', function (ev) { try { if (!s118On() || !ev || ev.door !== 'willa') return; const n = S118.night || (S118.night = { from: dayCount, barred: false, breach: false }); if (ev.barred) n.barred = true; } catch (_) {} }, { id: 'claudeA-s118-bar', owner: 'claudeA' });
HH.on('night:breach', function (ev) { try { if (!s118On() || !ev || ev.door !== 'willa') return; const n = S118.night || (S118.night = { from: dayCount, barred: false, breach: false }); n.breach = true; } catch (_) {} }, { id: 'claudeA-s118-breach', owner: 'claudeA' });
HH.on('night:end', function (ev) { try { if (!s118On()) return; const n = S118.night || { from: dayCount - 1, barred: false, breach: false }; S118.nights[dayCount] = { barred: !!n.barred, breach: !!n.breach || (ev && ev.outcome === 'breached' && n.breach), fixed: !!(CAMP70.repair && CAMP70.repair.done) }; S118.night = null;
  for (const k of Object.keys(S118.nights)) if (+k < dayCount - 6) delete S118.nights[k]; } catch (_) {} }, { id: 'claudeA-s118-nightend', owner: 'claudeA' });
/* ---------- 1. openers ---------- */
function s118Once(key) { return !S118.said[key]; }
function s118Opener(e) {
  const cid = s118Cid(e); if (!cid) return null; const st = (() => { try { return campaignStage70(); } catch (_) { return null; } })(), R = CAMP70.repair || {};
  const out = (key, line, repeat) => ({ key: repeat ? null : key, line });
  /* known consequences first: accusation, grief, a broken promise */
  if (cid === 'orig.asha-wren') { const r = s118Know('orig.asha-wren', 'orig.dara-wren');
    if (r && r.resp === '@player' && (r.respHow === 'saw' || r.how === 'saw')) return out('asha-accuse', s118L('', 'You took her. Do not ask me to call it missing.'), true);
    if (s118Dead('orig.asha-wren', 'orig.dara-wren')) return out('asha-dead', s118L('She does not look up from the loom.', 'Say her name or say nothing.'), true);
    if (s118Missing('orig.asha-wren', 'orig.dara-wren')) return out('asha-miss', s118L('', S118.asha.callous ? 'You told me people leave. She would have told me which song to keep.' : 'I left the line for her. She did not answer.'), true);
    if (S118.asha.back && S118.asha.back.day >= dayCount - 1) return out('asha-back' + S118.asha.back.day, s118L('She is half laughing.', 'She walked in ' + S118.asha.back.where + ' as if she had been at the well. I stopped the song in the middle.')); }
  if (cid === 'orig.willa-reed') {
    if (s118Dead('orig.willa-reed', 'orig.ivo-reed')) { const r = s118Know('orig.willa-reed', 'orig.ivo-reed'); if (r && dayCount - r.day < 4) return out('willa-ivo-dead', s118L('', 'Do not tell me there are ' + s118Num(s118Alive()) + '. Tell me where he is.'), true); }
    else if (s118Missing('orig.willa-reed', 'orig.ivo-reed')) return out('willa-ivo-miss', s118L('She has set two places. One is not touched.', 'His bowl is still here.'), true);
  }
  const broken = s118Broken(cid); if (broken) return out('broke-' + broken.id, s118L('', broken.line), true);
  { const M = s118MorningFor(cid); if (M) { const T = S118_MORNING[cid]; return out('morning-' + M.m.voice + M.m.day, T ? s118L(T.open[0], T.open[1]) : s118L('', 'It knew my name last night. It used ' + M.m.who + '’s voice.'), true); } }
  { const H = Object.entries(S118.morning).find(([k, m]) => /:held$/.test(k) && m.day === dayCount && m.who === cid && !m.said); if (H) { H[1].said = 1; const by = H[1].by === 'player' ? 'You' : s118First(s118E(H[1].by)) || 'Someone'; return out(null, s118L('', by + ' held the bar against me last night. ' + (H[1].by === 'player' ? 'I have not decided what I think of you for it.' : 'I have not forgiven it yet.')), true); } }
  if (cid === 'orig.toma-fen' && S118.bowl && S118.bowl.day === dayCount && !S118.bowl.asked) return out('toma-bowl' + dayCount, s118L('His hands are grey to the wrist.', 'There is another bowl by the trees. You will have seen it.'), true);
  /* urgent task, then a finished task said once */
  if (cid === 'orig.willa-reed' && st === 'door' && !R.done) {
    if (R.held) return out('willa-working', s118L('She watches your hands, not your face.', 'Keep at it. Pull when it is in.'), true);
    const intact = s118Alive() === 14;
    return out('willa-latch', s118L('She tries the loose catch, then looks at your hands.', (intact ? 'Fifteen of us. Fourteen at the table. ' : '') + 'Four doors. Yours is the coat with the paper in it. Can it hold a latch?'), true);
  }
  if (cid === 'orig.willa-reed' && R.done && s118Once('willa-pulled')) { const w = R.worker ? (() => { try { return actor69(R.worker); } catch (_) { return null; } })() : null;
    if (w && w.v && w !== P) return out('willa-pulled', s118L('She pulls. The catch holds.', s118First(w) + ' fitted it. Good hands. Now I know one thing about ' + s118First(w) + '. Nothing yet about you.'));
    return out('willa-pulled', s118L('She pulls. The catch holds.', 'Good. Now I know one thing about you.')); }
  if (cid === 'orig.willa-reed' && R.done) { const n = S118.nights[dayCount];
    if (n && n.fixed && s118Once('willa-night' + dayCount)) { if (n.breach && n.barred) return out('willa-night' + dayCount, s118L('', 'Something tried the bar last night. It held. I did not sleep.'));
      if (n.breach) return out('willa-night' + dayCount, s118L('', 'The bar was not down last night, and something came to the door. Do not make me ask twice.'));
      if (n.barred) return out('willa-night' + dayCount, s118L('', 'The bar held last night.')); } }
  if (cid === 'crew.gil' && st === 'door' && !R.done) {
    if ((inv.log || 0) >= 3) return out('gil-split', s118L('', S118.prom['gil.door'] && S118.prom['gil.door'].state === 'open' && gameHour() > 16 ? 'The light is going. Willa’s door, not my stall.' : 'Where is the split? Mind it when you fit the bar.'), true);
    return out('gil-public', s118L('', 'Dry timber. Three coins a log. Same price for anyone.'), true); }
  if (cid === 'orig.ivo-reed') { const F = typeof FIGHT106S !== 'undefined' ? FIGHT106S : null;
    if (st === 'fight' && F && !F.heard) return out('ivo-first', s118L('He holds his staff low across his body.', 'You are the one with the paper. Come into the lane before supper.'), true);
    if (st === 'fight' && F && F.heard && !F.done) return out('ivo-ready', s118L('He taps the safe side of the staff.', 'Blade away. Into the lane.'), true);
    if (F && F.done && s118Once('ivo-after')) { const o = F.outcome || ''; return out('ivo-after', s118L('', o === 'win' ? 'You kept your feet. Now keep your word.' : o === 'lose' ? 'You got up. That was the lesson.' : o === 'yield' ? (F.yielder === 'player' ? 'You stopped when you should. Most people do not.' : 'I stopped it. You did not need to hurt me to learn that.') : 'Next time we finish it.')); }
    const w = S118.prom['ivo.watch']; if (w && w.state === 'kept' && s118Once('ivo-watched')) return out('ivo-watched', s118L('', 'You stood the watch. A promise made at noon, kept at dusk. I will remember the second part.')); }
  if (cid === 'orig.toma-fen') { const T = S118.toma;
    if (T.fuel && T.fuel.day < dayCount && s118Once('toma-bowls')) return out('toma-bowls', s118L('His hands are grey to the wrist.', 'The kiln took your wood. There are bowls at the Hearth House. Take one; you paid for the fire.'));
    if (T.app && T.app.day + 2 <= dayCount && s118Once('toma-app')) return out('toma-app', s118L('', T.app.name + ' finished a bowl. A crooked one. It holds water. That is the whole of the lesson so far.')); }
  /* return conversations: an errand finished for this person, said with its place */
  const er = S118.errands && S118.errands.find(x => x.cid === cid && !x.said && x.day < dayCount + 1 && dayCount - x.day <= 3);
  if (er) { er.said = 1; return out(null, s118L('', 'You brought the ' + er.n + ' ' + er.item + ' ' + er.where + '. ' + (er.item.includes('log') || er.item.includes('wood') ? 'The fire did not go out.' : er.item.includes('fish') || er.item.includes('bread') || er.item.includes('food') ? 'Nobody went to bed hungry.' : 'I used them the same day.')), true); }
  /* island words (Originals): one word, then a phrase, then the whole greeting */
  if (e.v && e.v.native63) { const k = s118Keilan(e); if (k) return out(null, k, true); }
  return null;
}
function s118Keilan(e) {
  let sk = 0; try { sk = keilanSkill72(); } catch (_) { return null; } const cid = s118Cid(e) || e.v.name, day = S118.keil[cid];
  if (sk < 12 || day === dayCount) return null; if ((hash72(cid + dayCount) % 3) !== 0) return null; S118.keil[cid] = dayCount;
  if (sk < 35) return s118L('They watch to see if you know it.', 'Keilasa.');
  if (sk < 70) return s118L('', 'Keilasa si. Sit, if you want. Slowly; I will hear the rest.');
  return s118L('', 'Keilasa nasi.');
}
/* the broken promise a person still holds, quoted (S08) */
function s118Broken(cid) {
  for (const [id, p] of Object.entries(S118.prom)) if (p.owner === cid && p.state === 'broken' && !p.answered && dayCount - p.at <= 6) return { id, line: 'You said: ‘' + p.text + '’ ' + (p.brokeLine || 'You did not.'), src: 's118', p };
  try { for (const [id, p] of Object.entries(ST114.prom || {})) if (p.owner === cid && p.state === 'broken' && !(S118.said['b114-' + id]) && dayCount - (p.broke || 0) <= 6) { const t = ST114_M1.promises?.[id]?.text; if (t) return { id: 'b114-' + id, line: 'You said: ‘' + t + '’ It did not happen.', src: 'b114', pid: id }; } } catch (_) {}
  return null;
}
/* the opener reaches the conversation through e.v._say (read once when a conversation opens) and Willa's own table */
const S118_WILLA_OPEN0 = (typeof BEA_WILLA105 !== 'undefined' && BEA_WILLA105.open) ? BEA_WILLA105.open.slice() : null;
function s118OpenTick() {
  try { if (typeof BEA_WILLA105 !== 'undefined' && S118_WILLA_OPEN0) { const done = !!(CAMP70.repair && CAMP70.repair.done);
      BEA_WILLA105.open = done || !s118On() ? S118_WILLA_OPEN0 : ['If you hear knocking after dark, do not be quick to name who it is.', 'The latch is still loose. Do not tell me it holds.']; } } catch (_) {}
  const e = typeof tgtEnt !== 'undefined' ? tgtEnt : null;
  /* a line we set and nobody read: clear it once they are out of reach, so it never surfaces in another moment */
  if (S118.lastE && S118.lastE !== e) { const o = S118.lastE; if (o.v && o.v._say118 && o.v._say === o.v._say118) o.v._say = null; if (o.v) o.v._say118 = null; S118.lastE = null; }
  if (!e || !e.v || e.dead || !s118On() || !s118Near(e, 5)) return;
  if (e.v._say118 && e.v._say == null) { if (e.v._key118) S118.said[e.v._key118] = dayCount; if (e.v._brk118) s118Answered(e.v._brk118); e.v._say118 = null; e.v._key118 = null; e.v._brk118 = null; }
  if (e.v._say != null && e.v._say !== e.v._say118) return; /* someone else's line (a gift, an insult) wins */
  let o = null; try { o = s118Opener(e); } catch (err) { s118Err(err, 'opener'); }
  if (!o) { if (e.v._say === e.v._say118) e.v._say = null; e.v._say118 = null; return; }
  e.v._say = e.v._say118 = o.line; e.v._key118 = o.key; e.v._brk118 = /^broke-/.test(o.key || '') ? o.key.slice(6) : (o.line.indexOf('You said:') >= 0 ? (s118Broken(s118Cid(e)) || {}).id : null); S118.lastE = e;
}
function s118Answered(id) { if (!id) return; if (S118.prom[id]) S118.prom[id].answered = dayCount; else S118.said[id] = dayCount; }
/* ---------- 2. First Light: Willa's door (S02), Gil's timber (S03), Ivo's test (S04) ---------- */
function s118Willa(e) {
  const crewFor = () => s118Crew().slice(0, 3).map(c => ({ id: 'ask-' + uid68(c), text: 'Ask ' + s118First(c) + ' to fit it · 3 logs', fn: () => {
      S118.willa.asked = c.v.name; if ((inv.log || 0) < 3) return { line: s118L('Willa looks at the empty bag.', s118First(c) + ' will need three sound logs. Gil sells them. Hands without wood are only hands.') };
      let ok = false; try { ok = repairFirstDoor70('bag', uid68(c)); } catch (err) { s118Err(err, 'delegate'); }
      if (!ok) return { line: s118L('', 'Not now. Ask when ' + s118First(c) + ' can come to the door.') };
      s118Remember(e, 'delegate', 'The steward asked ' + c.v.name + ' to fit the bar.'); try { npcSay(c, 'Three logs, the bar inside. I will see to it.', 3200); } catch (_) {}
      return { line: s118L('', 'Then ' + s118First(c) + ' fits it, and I will know something about ' + s118First(c) + '.') }; } }));
  const h0 = (() => { try { return campaignHome70(0); } catch (_) { return null; } })();
  return s118Open(e, 's118-willa-door', 'Willa Reed · the door', [s118L('She tries the loose catch, then looks at your hands.', (s118Alive() === 14 ? 'Fifteen of us. Fourteen at the table. ' : '') + 'Four doors. Yours is the coat with the paper in it. Can it hold a latch?')], [
    { id: 'mend', text: s118Q('Show me. I will mend it.'), fn: () => { S118.willa.choice = 'self'; s118Fact('s118.willa.latch');
        if (h0 && h0.door) try { NAV69.target = { x: h0.door.x, y: h0.door.y, z: h0.door.z, title: 'Willa’s door · the latch', person: 0, chosen71: true }; } catch (_) {}
        const have = (inv.log || 0) >= 3; return { line: s118L(have ? 'She nods at the logs on your back.' : 'She points down the lane, toward Gil’s stall.', 'Three sound logs. Fit the bar inside. Then pull.' + (have ? ' You have them. Go on.' : '')) }; } },
    { id: 'keep', text: s118Q('What are you keeping out?'), once: true, fn: () => { s118Fact('s118.willa.voice'); s118Remember(e, 'voice', 'The steward asked what the door keeps out.'); return { line: s118L('', 'A voice I know. That is why the bar matters.'), again: true }; } },
    { id: 'crew', text: s118Q('My crew can do the work.'), fn: () => { S118.willa.choice = 'crew'; const list = crewFor();
        if (!list.length) return { line: s118L('', 'Ask them. Do not spend their hands as if they are yours. And none of them is near enough to ask.') };
        return { line: s118L('', 'Ask them. Do not spend their hands as if they are yours.'), next: list.concat([{ id: 'self', text: s118Q('I will do it myself.'), fn: () => ({ line: s118L('', 'Three logs. The bar inside. Then pull.') }) }]) }; } }]);
}
function s118Gil(e, buyFn, n) {
  const priv = s118Private(e);
  return s118Open(e, 's118-gil-timber', 'Gil · timber', [s118L(priv ? 'He does not look up from the axe.' : 'He says it loud enough for the lane.', 'Dry timber. Three coins a log. Same price for anyone.')], [
    { id: 'buy', text: s118Q(n === 3 ? 'Three, then.' : n + ', then.'), fn: () => { let r = false; try { r = buyFn(); } catch (err) { s118Err(err, 'gil buy'); } S118.gil.bought = dayCount;
        return { line: r === false ? s118L('', 'Coin first. Same as anyone.') : s118L('He hands the last one over split side up.', 'Mind the split in that one.') }; } },
    priv ? { id: 'share', text: '(Quietly) ' + s118Q('And your share?'), once: true, fn: () => { S118.gil.asked = dayCount; let owed = 0; try { owed = st115GilOwed(); } catch (_) {}
        s118Fact('s118.gil.share'); return { line: s118L('Low, without turning his head.', 'Still mine. Your new name has not changed the number.' + (owed > 0 ? ' ' + s118Num(owed).replace(/^./, c => c.toUpperCase()) + ' coins, when nobody is counting.' : '')), again: true }; } }
         : { id: 'later', text: '(Lower your voice) ' + s118Q('Later.'), once: true, fn: () => ({ line: s118L('His eyes go to the people within earshot.', 'Later. Not here.'), again: true }) },
    { id: 'urgent', text: s118Q('Willa needs it before night.'), fn: () => { s118Promise('gil.door', { owner: 'crew.gil', kind: 'door', day: dayCount, due: 18.5, text: 'Willa needs it before night.', keepLine: 'You carried it. Good.', brokeLine: 'Night came. The door did not.', weight: 2 });
        return { line: s118L('', 'Then stop telling me what you mean to do and carry it.') }; } }]);
}
function s118Ivo(e) {
  const speech = (() => { try { return talkLabel105('reply.fight.talk', { fight: 'test', name: 'Ivo Reed', faction: 'originals' }); } catch (_) { return ''; } })();
  const gen = startGeneration105;
  return s118Open(e, 's118-ivo-test', 'Ivo Reed · the test', [speech ? (/^[“"(]/.test(speech) ? speech : s118Q(speech)) : '', s118L('He shifts his weight and taps the safe side of the staff.', 'Not the edge. Not here. Again.')], [
    { id: 'accept', /* the id the First Light check and Ivo's old scene use */ text: s118Q('Show me how to keep my feet.'), fn: () => { FIGHT106S.heard = true; S118.ivo.choice = 'test';
        return { line: s118L('', 'Put the blade away. Watch the shoulder.'), bark: true, after: () => { if (gen !== startGeneration105) return; try { endStoryScene69(true); } catch (_) {} startTest106(); }, delay: 250 }; } },
    { id: 'lose', text: s118Q('If I lose?'), once: true, fn: () => ({ line: s118L('', 'You get up. That is the part I am teaching.'), again: true }) },
    { id: 'watch', text: s118Q('I will stand watch instead.'), fn: () => { FIGHT106S.heard = true; S118.ivo.choice = 'watch';
        s118Promise('ivo.watch', { owner: 'orig.ivo-reed', kind: 'watch', day: dayCount, from: Math.max(gameHour(), 16.5), to: 19.5, need: .75, text: 'I will stand watch instead.', keepLine: 'You came before the light went, and you stayed.', brokeLine: 'The light went. You did not come.', weight: 4 });
        try { FIGHT106.askT = cbNow() + 45; FIGHT106S.refused++; } catch (_) {}
        return { line: s118L('', 'Then come before the light goes. A promise made at noon is cheap.') }; } }]);
}
/* ---------- 3. building stakes (S05) ---------- */
function s118Water(cx, cz) { let best = null; for (let r = 4; r < 46 && !best; r += 2) for (let a = 0; a < 24; a++) { const t = a / 24 * 6.2832, x = Math.floor(cx + Math.cos(t) * r), z = Math.floor(cz + Math.sin(t) * r);
    if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue; if (groundY(x, z) < SEA) { const sx = Math.floor(cx + Math.cos(t) * (r - 2)), sz = Math.floor(cz + Math.sin(t) * (r - 2)); best = { x: sx + .5, z: sz + .5, wx: x, wz: z }; break; } } return best; }
function s118Nessa(e) {
  return s118Open(e, 's118-nessa-build', 'Nessa Clay · where to build', [s118L('She watches the clouds over the ridge, not you.', 'A new roof catches the same rain. Where will the old rain go?')], [
    { id: 'where', text: s118Q('Show me where not to build.'), fn: () => { S118.nessa.choice = 'where'; s118Fact('s118.nessa.where'); s118Regard(e, 2);
        const h = (typeof town !== 'undefined' && town.hall) ? town.hall : { cx: P.x, cz: P.z }, w = s118Water(P.x, P.z) || s118Water(h.cx, h.cz); let extra = '';
        if (w) { const y = groundY(Math.floor(w.x), Math.floor(w.z)) + 1; try { NAV69.target = { x: w.x, y, z: w.z, title: 'Nessa: where the old rain goes', person: 0, chosen71: true }; } catch (_) {} extra = ' Walk to where the water stands after rain. Build below it and it runs through your floor.'; }
        try { piece01JournalAdd('s118-nessa', 'Where not to build', 'Nessa: the old rain runs down to ' + (w ? s118Place(w.x, w.z) : 'the low ground') + '. The paths the households walk are older than the charter; ask whose path it is before the posts go in.'); } catch (_) {}
        return { line: s118L('', 'Begin by asking whose path you are standing on.' + extra) }; } },
    { id: 'fair', text: s118Q('What would make this fair?'), fn: () => { S118.nessa.choice = 'fair'; S118.nessa.ask = dayCount; s118Fact('s118.nessa.askFirst'); s118Regard(e, 1); s118Remember(e, 'fair', 'The steward asked what would make building fair.');
        return { line: s118L('', 'A question asked before the posts go in.') }; } },
    { id: 'charter', text: s118Q('The charter gives me room.'), fn: () => { S118.nessa.choice = 'charter'; s118Regard(e, -4); try { addStandings({ settlers: .5 }, 'claiming room under the charter', { public: false }); } catch (_) {} s118Grieve('orig.nessa-clay', 'charter-room', 5);
        s118Remember(e, 'charter', 'The steward said the charter gives him room.'); return { line: s118L('', 'Paper is very quiet about the people beneath it.') }; } }]);
}
function s118Toma(e) {
  return s118Open(e, 's118-toma-kiln', 'Toma Fen · the kiln', [s118L('He does not stop working the clay.', 'You can have the clay, or you can have bowls. Not both this afternoon.')], [
    { id: 'fuel', text: s118Q('I will bring fuel and wait.'), fn: () => { S118.toma.choice = 'fuel';
        if ((inv.log || 0) >= 3) { try { takeItem('log', 3); } catch (_) { inv.log -= 3; } S118.toma.fuel = { day: dayCount }; s118Regard(e, 4); s118Remember(e, 'fuel', 'The steward brought fuel for the kiln and waited.');
          try { hearthEvent63('help', 'Toma’s kiln burns on the steward’s wood tonight.'); } catch (_) {} return { line: s118L('He takes the logs without counting them.', 'Good. Sit where the smoke misses you.') }; }
        s118Promise('toma.fuel', { owner: 'orig.toma-fen', kind: 'fuel', day: dayCount, text: 'I will bring fuel and wait.', keepLine: 'You brought it. Sit where the smoke misses you.', brokeLine: 'The kiln went cold waiting.', weight: 3 });
        return { line: s118L('', 'Then bring three logs. I keep the fire low until you do.') }; } },
    { id: 'teach', text: s118Q('Teach one of my crew.'), fn: () => { const list = s118Crew().slice(0, 3); if (!list.length) return { line: s118L('', 'Bring me one pair of hands first.') };
        return { line: s118L('', 'One pair of hands. Let them finish a bowl before you count them a potter.'), next: list.map(c => ({ id: 'app-' + uid68(c), text: s118First(c), fn: () => { S118.toma.app = { name: s118First(c), id: uid68(c), day: dayCount }; s118Regard(e, 2);
            s118Remember(c, 'apprentice', 'Toma Fen is teaching me the clay.'); return { line: s118L('', 'Send ' + s118First(c) + ' at first light. Not before. The clay does not wake early.') }; } })) }; } },
    { id: 'now', text: s118Q('I need the clay now.'), fn: () => { S118.toma.choice = 'now'; S118.toma.now = dayCount; s118Regard(e, -5); s118Grieve('orig.toma-fen', 'clay-now', 3);
        try { hearthEvent63('loss', 'No new bowls at the Hearth House: the clay went to the steward’s walls.'); } catch (_) {} s118Remember(e, 'now', 'The steward took the clay and left the bowls.');
        return { line: s118L('', 'Then tonight you may eat from your charter.') }; } }]);
}
function s118Kellan(e) {
  return s118Open(e, 's118-kellan-census', 'Kellan Fen · the count', [s118L('He has a tally stick in one hand and does not offer it.', 'Count the bread before you count the mouths.')], [
    { id: 'need', text: s118Q('What does each house need?'), fn: () => { S118.kellan.choice = 'need'; s118Regard(e, 2); const names = ['The Hearth House', 'The Potter’s House', 'The Reed House', 'The Weaver’s House'], rows = [];
        try { const H = (CAST_JSON112 && CAST_JSON112.houses) || {}; for (const k of Object.keys(H)) { const hh = H[k], live = (hh.residents || []).filter(id => s118E(id)).length; rows.push(hh.name + ': ' + s118Num(live) + ' living'); } } catch (_) {}
        let food = null; try { const pop = villagers().filter(o => !o.dead).length, stock = Object.entries(town.stock || {}).filter(([k]) => ITEMS[k] && ITEMS[k].kind === 'food').reduce((a, [, v]) => a + v, 0); food = pop ? Math.floor(stock / pop) : null; } catch (_) {}
        try { piece01JournalAdd('s118-kellan', 'Kellan’s count', (rows.length ? rows.join('. ') + '. ' : '') + (food != null ? 'The stores hold about ' + s118Num(food) + ' meals a head.' : 'Ask the stores before you ask the doors.')); } catch (_) {}
        return { line: s118L('', 'Enough to ask for another morning.' + (food != null ? ' Today that is ' + s118Num(food) + ' meals a head. It is in your book now.' : '')) }; } },
    { id: 'pen', text: s118Q('Why do your numbers change when I write them?'), fn: () => { S118.kellan.choice = 'pen'; s118Fact('s118.kellan.pen'); s118Regard(e, 1); return { line: s118L('', 'Perhaps you ask a different question with a pen.') }; } },
    { id: 'book', text: s118Q('Everyone goes in my book.'), fn: () => { S118.kellan.choice = 'book'; s118Regard(e, -2); try { addStandings({ settlers: .5 }, 'a census of every house', { public: false }); } catch (_) {}
        let owed = 0; try { owed = st115GilOwed(); } catch (_) {} try { piece01JournalAdd('s118-owe', 'What I owe', 'Kellan made me write myself first. The charter of a man I killed. ' + (owed > 0 ? s118Num(owed) + ' coins to Gil, kept in his head.' : 'Gil says the debt is settled.')); } catch (_) {}
        return { line: s118L('', 'Then put yourself first. Tell me what you owe.') }; } }]);
}
/* ---------- 4. missing people (S06) ---------- */
function s118Asha(e) {
  return s118Open(e, 's118-asha-dara', 'Asha Wren · Dara', [s118L('', S118.asha.callous ? 'You told me people leave.' : 'I left the line for her. She did not answer.')], [
    { id: 'where', text: s118Q('Where did you last see her?'), fn: () => { const s = s118LastSeen('orig.asha-wren', 'orig.dara-wren');
        if (!s) return { line: s118L('', 'I did not see her go. That is the worst of it.') };
        return { line: s118L('', (s.where.replace(/^./, c => c.toUpperCase())) + '. ' + (s.when.replace(/^./, c => c.toUpperCase())) + (s.day < dayCount ? ', ' + (dayCount - s.day === 1 ? 'yesterday' : s118Num(dayCount - s.day) + ' days ago') : '') + '.') }; } },
    { id: 'help', text: s118Q('I will help look.'), fn: () => { s118Promise('asha.search', { owner: 'orig.asha-wren', kind: 'search', day: dayCount, text: 'I will help look.', keepLine: 'You looked. You did not stop when I did.', brokeLine: 'You did not come to look.', weight: 3 });
        const s = S118.seen['orig.asha-wren>orig.dara-wren']; if (s) try { NAV69.target = { x: s.x, y: groundY(Math.floor(s.x), Math.floor(s.z)) + 1, z: s.z, title: 'Where Asha last saw Dara', person: 0, chosen71: true }; } catch (_) {}
        return { line: s118L('', 'Bring a light. Do not bring a story to comfort me.') }; } },
    { id: 'leave', text: s118Q('People leave.'), fn: () => { S118.asha.callous = dayCount; s118Regard(e, -6); s118Grieve('orig.asha-wren', 'people-leave', 6); s118Remember(e, 'leave', 'The steward told me people leave.');
        return { line: s118L('', 'Then she would have told me which song to keep.') }; } }]);
}
HH.on('npc:found', function (ev) { try { if (!s118On() || !ev) return; if (ev.subject === 'orig.dara-wren') { const d = s118E('orig.dara-wren'); S118.asha.back = { day: dayCount, where: d ? s118Place(d.x, d.z) : 'by the path' }; if (S118.prom['asha.search']) s118Keep('asha.search'); } } catch (_) {} }, { id: 'claudeA-s118-found', owner: 'claudeA' });
HH.on('know:learn', function (ev) { try { if (!s118On() || !ev || ev.subject !== 'orig.dara-wren' || ev.knower !== 'orig.asha-wren') return; if (ev.f === 'dead' && S118.prom['asha.search'] && S118.prom['asha.search'].state === 'open' && ev.how === 'traces') s118Keep('asha.search'); } catch (_) {} }, { id: 'claudeA-s118-learn', owner: 'claudeA' });
HH.on('miss:line', function (text, o) { try { if (!o || !s118On()) return text; const k = o.id;
    if (o.knower === 'orig.willa-reed' && o.subject === 'orig.ivo-reed') { if (k === 'worry' || k === 'expect') return 'His bowl is still here.'; if (k === 'checkHome') return 'Ivo. The bar is down. Knock twice.'; if (k === 'grief') return 'Do not tell me there are ' + s118Num(s118Alive()) + '. Tell me where he is.'; }
    if (o.knower === 'orig.asha-wren' && o.subject === 'orig.dara-wren') { if (k === 'worry' || k === 'expect') return 'I left the line for her. She did not answer.'; if (k === 'checkHome') return 'Dara? I kept the second verse for you.'; if (k === 'found') return 'There you are. There you are.'; }
  } catch (_) {} return text; }, { id: 'claudeA-s118-missline', owner: 'claudeA', order: 118 });
/* ---------- 5. Dark Path: Battista and the next ship (S07) ---------- */
function s118Beds() { try { const c = links85Crowding(); return c ? { pop: c.pop, beds: c.beds } : null; } catch (_) { return null; } }
function s118Battista(e, ship) {
  const B = s118Beds(), fam = (ship.manifest || []).length;
  return s118Open(e, 's118-battista-ship', 'Battista · the next ship', [s118L('He has the manifest folded small in his fist.', 'A ship can bring families. It can also take back a hold full of timber. Tell me which promise to sell.'),
      B ? s118L('', s118Num(B.pop).replace(/^./, c => c.toUpperCase()) + ' people, ' + s118Num(B.beds) + ' beds. ' + (fam ? s118Num(fam).replace(/^./, c => c.toUpperCase()) + ' more on the manifest.' : 'The manifest is not written yet.')) : ''], [
    { id: 'homes', text: s118Q('Build homes before more passage.'), fn: () => { const short = B ? Math.max(0, B.pop + fam - B.beds) : 4, days = Math.max(2, Math.min(12, Math.ceil(short / 2) + 1)); let r = null;
        try { r = HH.city112.delayShip(ship.id, days, 's118:homes'); } catch (_) {} S118.dark[ship.id] = { c: 'homes', days, day: dayCount };
        return { line: s118L('', 'Then I need dates, not hope.' + (r && r.ok !== false ? ' I will write that she sails ' + s118Num(days) + ' days late. Have the roofs on by then.' : ' The ship will not wait for me. Talk to the harbour.')) }; } },
    { id: 'last', text: s118Q('What did you promise the last families?'), once: true, fn: () => { s118Fact('s118.battista.promised'); return { line: s118L('', 'Enough that they boarded.'), again: true }; } },
    { id: 'fill', text: s118Q('Fill the ship. We will find room.'), fn: () => { S118.dark[ship.id] = { c: 'fill', day: dayCount }; s118Remember(e, 'fill', 'The steward told me to fill the ship.'); return { line: s118L('', 'You will. They will remember who told them so.') }; } }]);
}
HH.on('city:arrival', function (ev) { try { if (!s118On() || !ev || ev.phase !== 'landed') return; const d = S118.dark[ev.ship]; if (!d || d.c !== 'fill' || d.settled) return; d.settled = dayCount;
    if ((ev.homeless || 0) > 0) { try { addStandings({ settlers: -2 }, 'promising room that was not there', { public: true }); } catch (_) {} const b = campaignPerson70('Battista'); s118Toast('Battista: ' + s118Q(s118Num(ev.homeless).replace(/^./, c => c.toUpperCase()) + ' of them are sleeping under the hulls. They know whose word it was.'), 7000); if (b) s118Remember(b, 'homeless', 'The families from the ship had no beds.'); } } catch (_) {} }, { id: 'claudeA-s118-arrival', owner: 'claudeA' });
/* ---------- 6. making a broken promise right (S08) ---------- */
function s118Mend(e, br) {
  return s118Open(e, 's118-mend-' + br.id, e.v.name + ' · a promise', [s118L('', br.line)], [
    { id: 'right', text: s118Q('I will make it right.'), fn: () => { s118Answered(br.id); const p = br.p; if (p && (p.kind === 'watch' || p.kind === 'door' || p.kind === 'fuel' || p.kind === 'search') && feel(e).anger < 25) { const late = p.to != null && gameHour() > p.to - .5, q = Object.assign({}, p, { state: 'open', made: dayCount, day: late ? dayCount + 1 : dayCount, got: 0, arrived: 0, answered: 0 }); if (p.kind === 'door') q.due = 22; delete q.at; S118.prom[br.id] = q; return { line: s118L('', 'Then do it. I will not remind you again.') }; }
        return { line: s118L('', feel(e).anger >= 25 ? 'No. Not this one. Make the next one smaller.' : 'Then do something, and let me see it.') }; } },
    { id: 'could', text: s118Q('I could not.'), fn: () => { s118Answered(br.id); return { line: s118L('', 'Could not, or did not choose to? You need not answer. I heard it.') }; } },
    { id: 'never', text: s118Q('It was never mine to keep.'), fn: () => { s118Answered(br.id); s118Regard(e, -3); s118Grieve(s118Cid(e), 'disown:' + br.id, 4); return { line: s118L('', 'Then do not make the next one.') }; } }]);
}
/* ---------- the actions: added through actionsFor:filter, the way every story step reaches the talk card ---------- */
HH.on('actionsFor:filter', function (a) {
  try { if (!s118On() || !Array.isArray(a)) return a; const e = tgtEnt; if (!e || !e.v || e.dead || !s118Near(e, 4.5)) return a; const cid = s118Cid(e), st = campaignStage70(), R = CAMP70.repair || {}, route = st114Route();
    const add = (n, fn) => a.unshift({ n, ic: '', fn, story105: 1 });
    /* S03: Gil's buy step opens his card; buying is still the X choice (same price, same 3 logs) */
    /* the buy stays one press (shipped flow and First Light QA); the card with the private share and the promise is its own entry beside it */
    if (cid === 'crew.gil') { const i = a.findIndex(x => x && x.id105 === 'quest.gil.buy3'); if (i >= 0) { const x = a[i], fn = x.fn, n = (/Buy (\d+)/.exec(x.n) || [])[1] | 0 || 3; a.splice(i + 1, 0, { n: 'Ask Gil about the timber', ic: '', fn: () => s118Gil(e, fn, n) }); } }
    /* S02: Willa before the latch; the mend step itself stays as it was */
    if (cid === 'orig.willa-reed' && st === 'door' && !R.done && !R.held) { const lbl = talkLabel105('quest.willa.talk'), i = a.findIndex(x => x && (x.id105 === 'quest.willa.talk' || x.n === lbl)), urgent = (inv.log || 0) < 3;
      /* the card rides the existing "Talk about the door"; it is the first step only while the latch cannot be mended yet */
      if (i >= 0) a[i] = Object.assign({}, a[i], { fn: () => s118Willa(e), story105: urgent ? 1 : a[i].story105 }); else if (urgent) add(lbl, () => s118Willa(e)); else a.push({ n: lbl, ic: '', fn: () => s118Willa(e) }); }
    /* S04: Ivo's ask keeps its words and gains the three answers */
    if (cid === 'orig.ivo-reed') { const i = a.findIndex(x => x && x.id105 === 'quest.fight.talk'); if (i >= 0) a[i] = Object.assign({}, a[i], { fn: () => s118Ivo(e) }); }
    /* S05 */
    const met = (() => { try { return !!ST114.met[cid]; } catch (_) { return false; } })();
    if (cid === 'orig.nessa-clay' && met && !S118.nessa.choice && st !== 'door') add('Ask Nessa where not to build', () => s118Nessa(e));
    if (cid === 'orig.toma-fen' && met && !S118.toma.choice && st !== 'door') add('Talk to Toma at the kiln', () => s118Toma(e));
    if (cid === 'orig.toma-fen' && S118.prom['toma.fuel'] && S118.prom['toma.fuel'].state === 'open' && (inv.log || 0) >= 3) add('Give Toma the fuel · 3 logs', () => { try { takeItem('log', 3); } catch (_) { inv.log -= 3; } S118.toma.fuel = { day: dayCount }; s118Keep('toma.fuel'); try { storyResponse69(e, s118L('He feeds the first log in before you have put the others down.', 'Good. Sit where the smoke misses you.')); } catch (_) {} });
    if (cid === 'orig.kellan-fen' && met && !S118.kellan.choice && (dayCount >= 3 || CAMP70.complete)) add('Ask Kellan about the census', () => s118Kellan(e));
    /* S06 */
    if (cid === 'orig.asha-wren' && s118Missing('orig.asha-wren', 'orig.dara-wren') && !s118Dead('orig.asha-wren', 'orig.dara-wren')) add('Ask Asha about Dara', () => s118Asha(e));
    /* S07 */
    if (cid === 'crew.battista' && route === 'darkPath') { let ship = null; try { ship = (HH.city112.ships() || []).find(s => s.status === 'expected'); } catch (_) {} if (ship && !S118.dark[ship.id]) add('Ask Battista about the next ship', () => s118Battista(e, ship)); }
    /* courting: a shared meal (any adult who is not held, not a child, not hostile) */
    if (e.v && (e.v.age ?? 30) >= 14 && !e.v.kin && !e.hold63 && !(typeof st115Held === 'function' && st115Held(e)) && foodInBag()) a.push({ n: 'Share a meal with ' + s118First(e), ic: '', fn: () => s118Meal(e) });
    /* voices at the door: the morning after, the bowl */
    const M = s118MorningFor(cid || ('uid:' + uid68(e))); if (M) add('Ask ' + s118First(e) + ' about last night', () => s118Morning(e, M));
    if (cid === 'orig.toma-fen' && S118.bowl && S118.bowl.day >= dayCount - 1 && !S118.bowl.asked) add('Ask Toma about the bowl', () => s118TomaBowl(e));
    /* S08 */
    const br = s118Broken(cid); if (br && br.src === 's118') add('Talk about what you promised', () => s118Mend(e, br));
  } catch (err) { s118Err(err, 'actions'); }
  return a;
}, { id: 'claudeA-s118-actions', owner: 'claudeA', order: 118 });
/* the objective names the words on the card */
HH.on('talk:label', function (s, id) { try { if (!s118On()) return s; if (id === 'objective.fight.ready') return 'Talk to Ivo and choose “Show me how to keep my feet.”'; if (id === 'quest.willa.talk') return 'Talk about the door'; } catch (_) {} return s; }, { id: 'claudeA-s118-labels', owner: 'claudeA', order: 118 });
/* errands finished, remembered with where they were brought (S08) */
function s118ErrandTick() { try { const r = law.errand; if (r && (!S118.er || S118.er.who !== r.who || S118.er.d !== r.d)) S118.er = { who: r.who, id: r.id, n: r.n, d: r.d };
    if (!r && S118.er && law.errandDay === dayCount) { const q = S118.er, e = villagers().find(o => o.v && o.v.name === q.who); S118.er = null; if (e) { (S118.errands || (S118.errands = [])).push({ cid: s118Cid(e) || q.who, n: q.n, item: (ITEMS[q.id] && ITEMS[q.id].label) || q.id, where: s118Place(e.x, e.z), day: dayCount }); S118.errands = S118.errands.slice(-12); } }
    else if (!r && S118.er && law.errandDay !== dayCount) S118.er = null; } catch (_) {} }
/* errands are keyed by name for people without a cast ID */
const s118CidOrName = e => s118Cid(e) || (e && e.v && e.v.name);
/* ---------- the tick ---------- */
HH.on('tick:after', function () { try { { const tb = typeof tgtEnt !== 'undefined' ? tgtEnt : null; if (s118Baby(tb) && tb.v._say == null && Math.hypot(tb.x - P.x, tb.z - P.z) < 4) tb.v._say = s118BabyLine(tb); } if (!s118On()) return; const t = performance.now(); if (t - (S118._t || 0) < 250) return; const h = s118Hour(), dt = S118._h != null && !P.sleeping ? Math.max(0, Math.min(.1, h - S118._h)) : 0; S118._t = t; S118._h = h;
    s118OpenTick(); s118PromTick(dt); s118ErrandTick(); s118OpenDoorTick(); s118VigilTick(); s118BowlTick(); s118SettlerVoices(); s118PendTick(); s118WedTick(); if (!S118._s || t - S118._s > 2000) { S118._s = t; s118SeenTick(); } } catch (err) { s118Err(err, 'tick'); } }, { id: 'claudeA-s118-tick', owner: 'claudeA', order: 118 });
/* ---------- save ---------- */
HH.on('extSave:filter', function (d) { try { if (d && s118On()) { const c = JSON.parse(JSON.stringify(S118, (k, v) => k === 'lastE' || k === 'er' || k === '_t' || k === '_h' || k === '_s' || k === '_pend' || k === 'open' || k === 'wedPend' ? undefined : v)); d.story118 = c; } } catch (_) {} return d; }, { id: 'claudeA-s118-save', owner: 'claudeA', order: 118 });
HH.on('extLoad:after', function (d) { try { const s = d && d.story118, f = s118Fresh(); for (const k of Object.keys(S118)) delete S118[k]; Object.assign(S118, f); if (s && s.v === 1) for (const k of Object.keys(f)) if (s[k] != null) S118[k] = s[k]; S118.wedPend = null; if (!S118.wedFor) S118.wedFor = FAM.partner || ''; } catch (_) {} }, { id: 'claudeA-s118-load', owner: 'claudeA', order: 118 });
HH.on('startGame:before', function () { const f = s118Fresh(); for (const k of Object.keys(S118)) delete S118[k]; Object.assign(S118, f); }, { id: 'claudeA-s118-reset', owner: 'claudeA', order: 118 });
HH.story118 = Object.freeze({ state: () => JSON.parse(JSON.stringify(S118, (k, v) => k === 'lastE' ? undefined : v)), opener: e => { const o = s118Opener(e); return o && o.line; }, willa: () => { const e = s118E('orig.willa-reed'); return e && s118Willa(e); },
  gil: () => { const e = s118E('crew.gil'); return e && s118Gil(e, () => buyLogs105(3), 3); }, ivo: () => { const e = s118E('orig.ivo-reed'); return e && s118Ivo(e); }, nessa: () => { const e = s118E('orig.nessa-clay'); return e && s118Nessa(e); },
  toma: () => { const e = s118E('orig.toma-fen'); return e && s118Toma(e); }, kellan: () => { const e = s118E('orig.kellan-fen'); return e && s118Kellan(e); }, asha: () => { const e = s118E('orig.asha-wren'); return e && s118Asha(e); },
  battista: () => { const e = s118E('crew.battista'); let ship = null; try { ship = (HH.city112.ships() || []).find(s => s.status === 'expected'); } catch (_) {} return e && s118Battista(e, ship || { id: 'qa-ship', manifest: [] }); },
  wed: (name, forced) => s118WedPlay({ name, forced: !!forced }), wedShots: name => { const e = villagers().find(o => o.v && o.v.name === name); return e ? s118WedShots(e).length : 0; },
  voice: home => s118Voice(home), voiceFor: home => { const V = s118VoiceFor(home); return V && { id: V.id, who: V.who, to: V.to }; }, bowl: () => { S118.bowlDay = -1; return s118BowlTick(); },
  seen: s118LastSeen, alive: s118Alive, place: s118Place });
/* ---------- 7. voices at the door (Jessie, 25 Nov 2026) ----------
   Rules, as decided: anyone who dies and is not buried can come back as a voice at their own household's door (the Pale who ate
   them believe they are them, as with Sela). The four Pale relatives in the cast speak at their households: Oswin at the Potter's
   House (to Dara) and the Reed House (to Oren), Elin at the Potter's House (to Amara), Wenna at the Reed House (to Tobin); Corran
   leaves bowls in his green-brown glaze at the woods' edge for Toma. Sela stays Willa's (Claude B's Scarf and the Pale ending).
   Some people open: an Original never opens for the long dead (they keep the Keeping), but hope is stronger than the Keeping when
   the household still thinks the person is only missing, and settlers do not know the Keeping at all. Nothing quiets a voice
   except someone who loved them facing it at the door and saying the true name. Islanders' true names are never shown. */
Object.assign(S118, { dead: S118.dead || {}, voice: S118.voice || {}, morning: S118.morning || {}, open: null, bowl: null, bowlDay: -1 });
const S118_HOUSE = ['the Hearth House', 'the Potter’s House', 'the Reed House', 'the Weaver’s House'];
const S118_KIN = {
  1: [{ id: 'kin:oswin', who: 'Oswin', to: 'orig.dara-wren', lines: ['Dara. The ferry is in. Bring the rope down.', 'Dara, the water is cold. Open the door, it is only me.'] },
      { id: 'kin:elin', who: 'Elin', to: 'orig.amara-vale', lines: ['Amara. The lamp has gone out. Light it for the sick, little one.', 'Amara, I am cold at the table. Set my place.'] }],
  2: [{ id: 'kin:oswin2', who: 'Oswin', to: 'orig.oren-clay', lines: ['Oren. Did you keep it dry? Let me in.', 'Oren, is the fire lit? I can smell it from here.'] },
      { id: 'kin:wenna', who: 'Wenna', to: 'orig.tobin-moss', lines: ['Tobin. Your feet were cold. Let me in to the fire.', 'Tobin, it is your mother. Open.'] }]
};
const S118_DEADLINES = ['{m}. It is me. I found the way back. Open the door.', '{m}, I am cold. Why is the bar down?', '{m}. I can hear you breathing. Let me in.'];
if (typeof ITEMS !== 'undefined' && !ITEMS.bowl118) ITEMS.bowl118 = { id: 'bowl118', label: 'Bowl in green-brown glaze', kind: 'mat' };
function s118House(cid) { try { const H = CAST_JSON112.houses; for (const k of Object.keys(H)) if ((H[k].residents || []).includes(cid)) return +k.replace('house', ''); } catch (_) {} return null; }
function s118Housemates(home, but) { try { if (typeof home === 'number') { const ids = CAST_JSON112.houses['house' + home].residents || []; return ids.map(s118E).filter(e => e && e !== but); }
    const pid = +String(home).slice(1); return villagers().filter(o => !o.dead && o !== but && o.v && o.v.home === pid); } catch (_) { return []; } }
function s118Door(home) { try { if (typeof home === 'number') { const h = campaignHome70(home); return h && h.door ? { x: h.door.x, y: h.door.y, z: h.door.z, name: S118_HOUSE[home] } : null; }
    const b = propById(+String(home).slice(1)); if (!b) return null; const x = b.x + (b.W || 4) / 2, z = b.z + (b.D || 4) / 2; return { x, y: groundY(Math.floor(x), Math.floor(z)) + 1, z, name: 'the ' + (b.label || 'house') }; } catch (_) { return null; } }
function s118Buried(name) { try { return CEM63.people.some(g => g.n === name && g.buried); } catch (_) { return false; } }
/* a death is written down here when it happens: who, which household, the name a loved one would say */
HH.on('deathAftermath:after', function (e, o) { try { if (!s118On() || !e || !e.v || e === P) return; const sub = (() => { try { return know112Id(e); } catch (_) { return 'uid:' + uid68(e); } })(); if (!sub || S118.dead[sub]) return;
    const cid = s118Cid(e), home = cid && /^orig\./.test(cid) ? s118House(cid) : (e.v.home != null ? 'p' + e.v.home : null); if (home == null) return;
    S118.dead[sub] = { name: e.v.name, first: s118First(e), cid: cid || null, home, day: dayCount, isl: !!e.v.native63, x: e.x, z: e.z }; } catch (err) { s118Err(err, 'death'); } }, { id: 'claudeA-s118-death', owner: 'claudeA', order: 114 });
function s118DeadVoices(home) { const out = []; for (const [sub, d] of Object.entries(S118.dead)) { if (d.home !== home || dayCount - d.day < 2 || s118Buried(d.name)) continue; const v = S118.voice['dead:' + sub]; if (v && v.quiet) continue;
    const mates = s118Housemates(home); if (!mates.length) continue; const to = mates.find(m => s118Cid(m) && d.cid && (s118Missing(s118Cid(m), sub) || !s118Dead(s118Cid(m), sub))) || mates[0];
    out.push({ id: 'dead:' + sub, sub, who: d.first, to: s118Cid(to) || ('uid:' + uid68(to)), toE: to, lines: S118_DEADLINES, d }); } return out; }
function s118VoiceFor(home) {
  const dead = s118DeadVoices(home); if (dead.length) return dead[dayCount % dead.length];
  const kin = (S118_KIN[home] || []).filter(k => !(S118.voice[k.id] && S118.voice[k.id].quiet) && s118E(k.to)); if (!kin.length) return null; return kin[dayCount % kin.length];
}
function s118Ent2(id) { if (!id) return null; if (/^uid:/.test(id)) { const u = id.slice(4); return villagers().find(o => !o.dead && String(uid68(o)) === u) || null; } return s118E(id); }
/* the voice speaks: a caption, a record, the morning after, and maybe someone at the bar */
function s118Voice(home) {
  const V = s118VoiceFor(home); if (!V) return null; const to = V.toE || s118Ent2(V.to); if (!to) return null; const door = s118Door(home); if (!door) return null;
  const rec = S118.voice[V.id] || (S118.voice[V.id] = { nights: [], quiet: null, who: V.who, home }); const line = V.lines[(rec.nights.length + dayCount) % V.lines.length].replace(/\{m\}/g, s118First(to));
  rec.nights.push(dayCount); rec.nights = rec.nights.slice(-12);
  try { caption('A wet voice at ' + door.name + ': “' + line + '”'); } catch (_) {}
  const morningDay = gameHour() >= 12 ? dayCount + 1 : dayCount; S118.morning[String(home)] = { day: morningDay, voice: V.id, who: V.who, to: V.to, asked: false, line };
  try { remember68(to, 's118-voice-' + V.id, 'A voice at the door used ' + V.who + '’s voice and said my name.', 0); } catch (_) {}
  /* someone at the door: a vigil (the player is there), or hope at the bar */
  const vig = S118.prom['vigil:' + home]; const near = Math.hypot(P.x - door.x, P.z - door.z) < 9;
  if (vig && vig.state === 'open' && near && !P.dead) { setTimeout(() => { try { s118Naming(to, V, home, door, true); } catch (err) { s118Err(err, 'vigil'); } }, 900); return V; }
  if (rec.nights.length >= 2 && !S118.open) { const pOpen = s118Hope(to, V); if (pOpen > 0 && (hash72(V.id + dayCount + 'o') % 1000) / 1000 < pOpen) s118StartOpen(to, V, home, door); }
  if (vig && vig.state === 'open' && !near && rec.nights.length >= 1) { /* the promise was to be there: they try alone */ s118Break('vigil:' + home); setTimeout(() => { try { s118Alone(to, V, home, door); } catch (_) {} }, 2000); }
  return V;
}
/* how likely this person is to open: hope (they think the dead is only missing), and whether they know the Keeping */
function s118Hope(e, V) { if (!e || !e.v || e.dead || e.v.sleeping === 'deep') return 0; const isl = !!e.v.native63, kn = s118Cid(e) || ('uid:' + uid68(e));
  if (!V.sub) return 0; /* the long dead: everyone knows what that is */
  const missing = s118Missing(kn, V.sub), knows = s118Dead(kn, V.sub), partner = kn === 'orig.asha-wren' && V.sub === 'orig.dara-wren';
  if (isl) return knows ? 0 : partner ? .6 : missing ? .35 : .2; return knows ? .15 : missing ? .55 : .4; }
function s118StartOpen(e, V, home, door) {
  S118.open = { who: s118Cid(e) || ('uid:' + uid68(e)), home, voice: V.id, sub: V.sub || null, until: performance.now() + 75000, door, day: dayCount };
  try { caption('At ' + door.name + ', ' + s118First(e) + ' is lifting the bar.'); } catch (_) {}
  try { NAV69.target = { x: door.x, y: door.y, z: door.z, title: door.name + ' · ' + s118First(e) + ' at the bar', person: 0, chosen71: true }; } catch (_) {}
  s118Toast(s118First(e) + ' is lifting the bar at ' + door.name + '. Get there.', 6500);
}
function s118OpenDoorTick() {
  const O = S118.open; if (!O) return; const e = s118Ent2(O.who); if (!e || e.dead) { S118.open = null; return; } const V = { id: O.voice, sub: O.sub, who: (S118.voice[O.voice] || {}).who || 'them' };
  if (Math.hypot(P.x - O.door.x, P.z - O.door.z) < 6 && !inMenu && !P.dead) { S118.open = null; return s118BarScene(e, V, O.home, O.door); }
  if (performance.now() > O.until) { S118.open = null; const keeper = s118Housemates(O.home, e).find(m => m.v && m.v.native63 && !m.v.sleeping);
    if (keeper && (hash72(O.voice + dayCount + 'k') % 2) === 0) { s118Remember(e, 'held-' + dayCount, s118First(keeper) + ' held the bar against me.'); S118.morning[String(O.home) + ':held'] = { day: dayCount + (gameHour() >= 12 ? 1 : 0), by: s118Cid(keeper), who: s118Cid(e) || O.who }; try { caption(s118First(keeper) + ' pulls ' + s118First(e) + ' back from the bar.'); } catch (_) {} return; }
    s118Taken(e, O.home, false); }
}
/* the door is opened: the Pale take whoever opened it */
function s118Taken(e, home, byPlayer) {
  const nm = e.v.name; try { know112Missing(e, { cause: 'taken118' }); } catch (_) {} try { campaignNightEvent106('breach', null, { home: typeof home === 'number' ? home : 0 }); } catch (_) {}
  try { taken(e); } catch (err) { s118Err(err, 'taken'); return; }
  try { caption('The bar is up at ' + (s118Door(home) || {}).name + '. ' + nm + ' is gone.'); } catch (_) {}
  for (const m of s118Housemates(home)) { s118Remember(m, 'taken-' + uid68(e), nm + ' opened the door to a voice and was taken.'); if (byPlayer) { s118Remember(m, 'let-' + uid68(e), 'The steward let ' + nm + ' open the door.'); s118Regard(m, -8); const c = s118Cid(m); if (c) s118Grieve(c, 'let-open', 15); } }
}
/* the card at the bar: hold it, say the name together, or let them open */
function s118BarScene(e, V, home, door) {
  const her = e.v.sex === 'f' ? 'her' : e.v.sex === 'm' ? 'him' : 'them', who = V.who;
  return s118Show(e, 's118-bar-' + V.id, e.v.name + ' · at the bar', s118L(s118First(e) + ' has both hands on the bar.', 'It is ' + who + '. ' + who + ' knows what only ' + who + ' would know. Help me lift it.'), [
    { id: 'hold', text: s118Q('Hold the bar with ' + her + '.'), fn: () => { s118Regard(e, -2); s118Remember(e, 'held-p-' + dayCount, 'The steward held the bar down when I wanted to open it.'); S118.morning[String(home) + ':held'] = { day: dayCount + (gameHour() >= 12 ? 1 : 0), by: 'player', who: s118Cid(e) || ('uid:' + uid68(e)) };
        return { line: s118L('You lean on the bar together until the voice gives up and the tapping moves off.', '') + ' ' + s118Q('Do not look at me. Not tonight.') }; } },
    { id: 'name', text: s118Q('Say ' + who + '’s name with ' + her + '.'), fn: () => s118Naming(e, V, home, door, true, true) },
    { id: 'let', text: s118Q('Let ' + her + ' open it.'), fn: () => { s118Taken(e, home, true); return { line: s118L('The bar lifts. The cold comes in first. Then nothing.', '') }; } }]);
}
/* facing it and naming it. With the steward at their side the namer is safe; the risk lands on whoever stands closest */
function s118TrueName(V) { if (V.sub) { const d = S118.dead[V.sub]; if (d && d.isl) return null; return d ? d.name : V.who; } return null; }
function s118Naming(e, V, home, door, withPlayer, already) {
  const run = () => { const spoken = s118TrueName(V), rec = S118.voice[V.id] || (S118.voice[V.id] = { nights: [], who: V.who, home });
    const ok = (hash72(V.id + dayCount + 'n') % 100) < (withPlayer ? 88 : 50);
    if (withPlayer && S118.prom['vigil:' + home] && S118.prom['vigil:' + home].state === 'open') s118Keep('vigil:' + home);
    if (ok) { rec.quiet = dayCount; rec.by = s118Cid(e) || e.v.name; s118Remember(e, 'named-' + V.id, 'I said ' + V.who + '’s true name at the door. It stopped.'); s118Regard(e, withPlayer ? 6 : 2);
      const told = spoken ? s118Q(spoken + '.') + ' ' + s118L('The tapping stops mid-knock.', '') : s118L(s118First(e) + ' puts a mouth to the wood and says a name you are not meant to hear. The tapping stops mid-knock.', '');
      return { line: told + ' ' + s118Q(withPlayer ? 'Stay a moment. I want to know it is gone.' : '') }; }
    if (withPlayer) { try { damagePlayer(14, 'pale at the door', door.x, door.z); } catch (_) {} return { line: s118L('The name is half said when the bar jumps. Something gets an arm through the gap and finds yours before you slam it.', '') + ' ' + s118Q('It knew. It knew we were coming.') }; }
    s118Taken(e, home, false); return null; };
  if (already) return run();
  const r = run(); if (r) { try { storyResponse69(e, s118Tidy(r.line)); } catch (_) {} }
}
/* nobody came: they try to name it alone */
function s118Alone(e, V, home, door) { if (!e || e.dead) return; s118Naming(e, V, home, door, false); }
/* settler households: a voice for their unburied dead, at a dead hour of the night (there is no Pale kin walking to those doors) */
function s118SettlerVoices() { const h = gameHour(); if (!(h >= 22 || h < 4)) return; const key = 'sv' + (h >= 22 ? dayCount : dayCount - 1); if (S118[key]) return;
  const homes = new Set(Object.values(S118.dead).filter(d => typeof d.home === 'string').map(d => d.home)); S118[key] = 1;
  for (const k of Object.keys(S118)) if (/^sv\d+$/.test(k) && k !== key) delete S118[k];
  for (const home of homes) { if (s118DeadVoices(home).length) { S118._pend = S118._pend || []; S118._pend.push({ home, at: 22.5 + (hash72(home + dayCount) % 40) / 10 }); } } }
function s118PendTick() { if (!S118._pend || !S118._pend.length) return; const h = gameHour(), hh = h < 12 ? h + 24 : h; S118._pend = S118._pend.filter(p => { if (hh >= p.at) { try { s118Voice(p.home); } catch (err) { s118Err(err, 'settler voice'); } return false; } return true; }); }
HH.on('night:voice', function (ev) { try { if (!s118On() || !ev || !ev.door) return; const home = ev.door === 'willa' ? 0 : +String(ev.door).split(':')[1];
    if (home === 0 && !s118DeadVoices(0).length) return; /* Sela's night stays Claude B's */ s118Voice(home); } catch (err) { s118Err(err, 'voice'); } }, { id: 'claudeA-s118-voice', owner: 'claudeA', order: 118 });
/* the morning after: the person the voice called by name (opener + "Ask about last night") */
const S118_MORNING = {
  'orig.dara-wren': { open: ['She has not slept.', 'He said the ferry was in. Bring the rope down. He always said that.'], what: 'What was he like?', whatSay: 'He brought the last ferry home. The ledger says it came back empty. I was on the shore. It did not.', no: 'It was not him.', noSay: 'I know what it was. I asked you about him.' },
  'orig.oren-clay': { open: ['', 'He asked if I kept it dry. I did.'], what: 'Kept what dry?', whatSay: 'Not today. Ask me on a day the door was quiet.', no: 'Do not answer it again.', noSay: 'I never answer. I only listen. That is worse.' },
  'orig.amara-vale': { open: ['She is cleaning a lamp that is already clean.', 'She asked me to light the lamp for the sick. I lit it. After. I always do.'], what: 'Tell me about her lamp.', whatSay: 'She kept it for anyone with the cough. Someone scratched the date from her stone. I will not say who to you yet.', no: 'Let the lamp go dark.', noSay: 'Then she knocks longer. You have not heard her knock longer.' },
  'orig.tobin-moss': { open: ['', 'She said my feet were cold. They were. She always knew.'], what: 'What do you need?', whatSay: 'A night without listening. You cannot give me that. Do not offer.', no: 'She is not your mother.', noSay: 'I know what she is. I asked you for nothing.' }
};
function s118MorningFor(cid) { for (const [home, m] of Object.entries(S118.morning)) { if (/:held$/.test(home)) continue; if (m && m.to === cid && m.day === dayCount && !m.asked) return { home: isNaN(+home) ? home : +home, m }; } return null; }
function s118Morning(e, M) {
  const cid = s118Cid(e) || ('uid:' + uid68(e)), T = S118_MORNING[cid], who = M.m.who, home = M.home, door = s118Door(home), V = S118.voice[M.m.voice] || {};
  const open = T ? s118L(T.open[0], T.open[1]) : s118L('', 'It knew my name. It used ' + who + '’s voice.' + (V.nights && V.nights.length > 1 ? ' Again.' : ''));
  M.m.asked = true;
  return s118Show(e, 's118-morning-' + M.m.voice, e.v.name + ' · last night', open, [
    { id: 'what', text: s118Q(T ? T.what : 'What did ' + who + ' want?'), fn: () => { s118Regard(e, 1); if (M.m.voice.indexOf('dead:') === 0) { const sub = M.m.voice.slice(5), d = S118.dead[sub];
          if (d) try { NAV69.target = { x: d.x, y: groundY(Math.floor(d.x), Math.floor(d.z)) + 1, z: d.z, title: 'Where ' + d.first + ' died · bury them', person: 0, chosen71: true }; } catch (_) {}
          return { line: s118L('', who + ' wanted in. ' + who + ' is not buried. While ' + who + ' lies out there, it will keep using the voice.') }; }
        return { line: s118L('', T.whatSay) }; } },
    { id: 'vigil', text: s118Q('I will stand at the door with you tonight.'), fn: () => { s118Promise('vigil:' + home, { owner: s118Cid(e) || e.v.name, kind: 'vigil', home, day: dayCount, text: 'I will stand at the door with you tonight.', keepLine: 'You came. We said it together.', brokeLine: 'I waited at the bar. You did not come.', weight: 4, grieve: 4 });
        return { line: s118L('', 'Then be there before the lamps. If it knocks, I will say the name. If it goes wrong, pull me back.') }; } },
    { id: 'no', text: s118Q(T ? T.no : 'Bar the door and do not answer.'), fn: () => { if (T && T.no !== 'Do not answer it again.') { s118Regard(e, -2); const c = s118Cid(e); if (c) s118Grieve(c, 'morning-' + M.m.voice, 3); } return { line: s118L('', T ? T.noSay : 'I will. It does not stop it asking.') }; } }]);
}
/* a vigil promise is broken if the night passes without the steward at that door (the voice may not come at all: then it is simply over) */
function s118VigilTick() { for (const [id, p] of Object.entries(S118.prom)) { if (p.kind !== 'vigil' || p.state !== 'open') continue; const h = gameHour(), door = s118Door(p.home);
    if (door && (h >= 20 || h < 5) && Math.hypot(P.x - door.x, P.z - door.z) < 9) p.got = (p.got || 0) + .004;
    if (dayCount > p.day && h >= 6) { if ((p.got || 0) > .5) s118Keep(id); else if (!S118.voice || !Object.values(S118.voice).some(v => v.home === p.home && v.nights && v.nights.includes(p.day))) { p.state = 'lapsed'; } else s118Break(id); } } }
/* Corran's bowls: at first light after a knock at the Hearth House or the Potter's House (or every third morning), one bowl at the woods' edge */
function s118BowlTick() { const h = gameHour(); if (h < 6 || h > 8 || S118.bowlDay === dayCount) return; const knocked = ['0', '1'].some(k => S118.morning[k] && S118.morning[k].day === dayCount) || dayCount % 3 === 0; if (!knocked || dayCount < 2) return;
  S118.bowlDay = dayCount; try { const d = campaignHome70(0).door; let best = null; for (const t of treeCanopies) { if (t.felled) continue; const r = Math.hypot(t.x - d.x, t.z - d.z); if (r > 8 && r < 34 && (!best || r < best.r)) best = { t, r }; }
    if (!best) return; const x = best.t.x + (d.x - best.t.x) / best.r * 2.2, z = best.t.z + (d.z - best.t.z) / best.r * 2.2, y = groundY(Math.floor(x), Math.floor(z)) + 1; spawnDrop('bowl118', 1, x, y, z, {}); S118.bowl = { day: dayCount, x, z, asked: false }; } catch (err) { s118Err(err, 'bowl'); } }
function s118TomaBowl(e) { const has = (inv.bowl118 || 0) > 0, B = S118.bowl;
  return s118Show(e, 's118-toma-bowl-' + B.day, 'Toma Fen · the bowl', s118L(has ? 'He sees the bowl in your hands before he sees you.' : 'He has the glaze on his fingers already, as if he went to look.', 'Another one. His glaze. Green under the brown.'), [
    { id: 'keep', text: s118Q('Keep the bowl.'), fn: () => { B.asked = true; S118.toma.bowls = (S118.toma.bowls || 0) + 1; s118Regard(e, 3); s118Remember(e, 'bowl-keep-' + B.day, 'The steward kept one of my father’s bowls.');
        if (!has) try { NAV69.target = { x: B.x, y: groundY(Math.floor(B.x), Math.floor(B.z)) + 1, z: B.z, title: 'Corran’s bowl at the woods’ edge', person: 0, chosen71: true }; } catch (_) {}
        return { line: s118L('', has ? 'Use it. He made them to be used. That is the only part of him I still understand.' : 'Then fetch it before the crows have it. It is by the trees, where it always is.') }; } },
    { id: 'leave', text: s118Q('Leave it where it was.'), fn: () => { B.asked = true; return { line: s118L('', 'He leaves them for me. I do not know what he wants back. Maybe nothing. Maybe that is worse.') }; } },
    { id: 'break', text: s118Q('Break it.'), fn: () => { B.asked = true; if (has) { try { takeItem('bowl118', 1); } catch (_) { inv.bowl118--; } } s118Regard(e, -5); s118Grieve('orig.toma-fen', 'bowl-break-' + B.day, 4); s118Remember(e, 'bowl-break-' + B.day, 'The steward broke my father’s bowl.');
        return { line: s118L(has ? 'The pieces go into the grass.' : 'He does not move to stop you going to do it.', 'Then he will make another. He has time. That is all he has.') }; } }]); }
/* ---------- 8. weddings, filmed (Jessie, 25 Nov 2026: "build cutscene for marriage, forced and consensual") ----------
   Both reels use Claude A's cinema117 (cine84Play + act117 stages); no new engine. They play after the marriage has committed,
   once the conversation or panel has closed: a skipped reel never leaves a marriage half done.
   Consensual: at the door of the partner's own household if they are one of the fourteen (the eldest of the house sets a second
   cup on the household's table; no priest, no new island words), otherwise at the steward's own door with Fray Tomás.
   Forced (Claude B's st116WedDo, event story:forcedMarriage or captive:wed): a candlelit room. The friar reads, she is asked nothing
   and says nothing, the names go in the book. Nothing is shown beyond that. */
function s118WedSpot(e) {
  const fromHome = h => { if (!h || !h.door) return null; const cx = h.x + (h.W || 9) / 2, cz = h.z + (h.D || 9) / 2; let nx = h.door.x - cx, nz = h.door.z - cz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; return { x: h.door.x + nx * .3, y: h.door.y, z: h.door.z + nz * .3, nx, nz }; };
  const cid = s118Cid(e), home = cid && /^orig\./.test(cid) ? s118House(cid) : null;
  if (home != null) { try { const r = fromHome(campaignHome70(home)); if (r) return Object.assign(r, { kind: 'hearth', home }); } catch (_) {} }
  /* a settler wedding wants open, level ground in front of a door: score every door we know and take the flattest, clearest one */
  const cand = [];
  try { const lot = lots.find(l => l.player && l.state === 'done'); if (lot) { const hd = homeDoor({ lot: lot.id, cx: lot.x, cz: lot.z, y: lot.y + 1 }); if (hd) { const cx = lot.x + lot.W / 2, cz = lot.z + lot.D / 2; let nx = hd.x + .5 - cx, nz = hd.z + .5 - cz; const l = Math.hypot(nx, nz) || 1; cand.push({ x: hd.x + .5 + nx * .3, y: hd.y, z: hd.z + .5 + nz * .3, nx: nx / l, nz: nz / l, own: 1 }); } } } catch (_) {}
  try { const lot = lots.find(l => l.player && l.state === 'done'); if (lot) { const cx = lot.x + lot.W / 2, cz = lot.z + lot.D / 2; for (const r of [6, 9, 12, 15]) for (let a = 0; a < 12; a++) { const x = cx + Math.cos(a / 12 * 6.283) * r, z = cz + Math.sin(a / 12 * 6.283) * r, y = c117Gy(x, z); if (y < SEA + 1) continue; const l = Math.hypot(x - cx, z - cz) || 1; cand.push({ x, y, z, nx: (x - cx) / l, nz: (z - cz) / l }); } } } catch (_) {}
  const score = c => { let bad = 0; for (let k = 1; k <= 11; k += 2) for (let sd = -4; sd <= 4; sd += 2) { const x = c.x + c.nx * k - c.nz * sd, z = c.z + c.nz * k + c.nx * sd, g = c117Gy(x, z); bad += Math.min(4, Math.abs(g - c.y)); try { if (cameraBlocked63(x, c.y + 1.6, z)) bad += 3; } catch (_) {} } return bad - (c.own ? 2 : 0); };
  let best = null; for (const c of cand) { const sc = score(c); if (!best || sc < best.sc) best = { c, sc }; }
  if (best) return Object.assign(best.c, { kind: 'friar' });
  try { const D = c117Door(); if (D) return Object.assign(D, { kind: 'friar' }); } catch (_) {}
  return { x: P.x, y: P.y, z: P.z, nx: Math.sin(P.yaw), nz: Math.cos(P.yaw), kind: 'friar' };
}
function s118WedShots(e) {
  const W = s118WedSpot(e), n = [W.nx, W.nz], sd = [-W.nz, W.nx], at = (k, s0) => { const x = W.x + n[0] * k + sd[0] * (s0 || 0), z = W.z + n[1] * k + sd[1] * (s0 || 0); return [x, c117Gy(x, z), z]; };
  const hearth = W.kind === 'hearth', friar = villagers().find(o => o.v && o.v.name === 'Fray Tomás' && !o.dead);
  const elder = hearth ? s118Housemates(W.home, e).filter(o => o.v && !o.dead).sort((a, b) => (b.v.age || 0) - (a.v.age || 0))[0] : null;
  const off = hearth ? elder : friar, me = s118First(e), you = String(FAM.me || '').split(' ')[0] || 'You';
  const guests = (hearth ? villagers().filter(o => o.v && o.v.native63) : villagers().filter(o => o.v && !o.v.native63 && (o.v.age ?? 30) >= 14)).filter(o => !o.dead && o !== e && o !== off && !o.hidden && !(o.hold63)).sort((a, b) => Math.hypot(a.x - W.x, a.z - W.z) - Math.hypot(b.x - W.x, b.z - W.z)).slice(0, 6);
  const pe = at(2.4, .55), pp = at(2.4, -.55), po = at(1.1, 0), mid = at(2.4, 0), cup = at(.75, .9), H = (p, h) => [p[0], p[1] + h, p[2]];
  const stage = (u, t, o) => {
    if (hearth && o.rite) { const k = c117Sm(.05, .95, u), q = at(2.4 - k * 2.1, -.2 * (1 - k)), dq = at(.9, .7);
      c117CastEnt(e, dq[0], dq[1], dq[2], c117Yaw(q[0] - dq[0], q[2] - dq[2]), 'watch', { k: t * .1 % 1 });
      c117Cast('player', q[0], q[1], q[2], c117Yaw(-n[0], -n[1]), 'carry', { mvf: k < .98 ? 1 : 0, anim: t * 5, held: { m: 'chest', hand: 'r', off: [0, -.1, .2] } }); }
    else { c117CastEnt(e, pe[0], pe[1], pe[2], c117Yaw(-sd[0], -sd[1]), o.reach ? 'reach' : 'stand', { k: t * .1 % 1 });
      c117Cast('player', pp[0], pp[1], pp[2], c117Yaw(sd[0], sd[1]), o.reach ? 'reach' : 'stand', {}); }
    if (off) c117CastEnt(off, po[0], po[1], po[2], c117Yaw(n[0], n[1]), o.rite ? (hearth ? 'place' : 'hold') : (hearth ? 'fold' : 'hold'), hearth ? {} : { held: { m: 'book', hand: 'r', off: [0, -.05, .05] } });
    guests.forEach((g, i) => { const a = (i - (guests.length - 1) / 2) * .42, r = 4.2 + (i % 2) * .7, x = mid[0] + (n[0] * Math.cos(a) + sd[0] * Math.sin(a)) * r, z = mid[2] + (n[1] * Math.cos(a) + sd[1] * Math.sin(a)) * r; c117CastEnt(g, x, c117Gy(x, z), z, c117Yaw(mid[0] - x, mid[2] - z), o.end ? (i % 2 ? 'wave' : 'watch') : (i % 3 ? 'watch' : 'fold'), { anim: t * 3 + i }); });
    return { tod: o.tod, grade: o.grade, centre: mid };
  };
  const cap1 = hearth ? (elder ? 'No priest. ' + s118First(elder) + ' brings the household out to the door.' : 'No priest. The household comes out to the door.') : friar ? 'Fray Tomás says the words in Latin, then again in Castilian so everyone hears them.' : 'There is no priest. The crew stand as witnesses.';
  const cap4 = hearth ? 'You carry your things through ' + me + '’s door. In the island’s custom, that is the marriage.' : friar ? 'The friar writes both names in the book.' : 'Both names, written on the back of the charter.';
  const kinName = (() => { try { const R = regard72(); return R && R.kin && R.name; } catch (_) { return null; } })();
  const cap5 = hearth && kinName ? 'The household gives you a name: ' + kinName + '. It is not the name on the charter.' : you + ' and ' + me + '.';
  const vowE = hearth ? 'You came here with a paper. I am marrying the person, not the paper.' : 'I did not cross the sea for this. I am glad of it anyway.';
  const tod0 = (() => { try { const h = gameHour(); return h > 6 && h < 18 ? null : .2; } catch (_) { return .2; } })();
  const c1 = at(9, 2.2), c5 = at(11, -1.5);
  const list = [
    { tag: 'wed118', keys: [{ p: H(c1, 2.8), l: H(mid, 1.2) }, { p: H(at(7.8, 1.6), 2.2), l: H(mid, 1.3) }], dur: 6.5, fov: 38, dof: .45, dofRange: 6, force: true, cut: 'fade', caption: cap1, cue: { set: 'hope', secs: 30 }, act117: (u, t) => stage(u, t, { tod: tod0, grade: 'gold' }) },
    { tag: 'wed118', keys: [{ p: H(at(2.1, -1.35), 1.7), l: H(pe, 1.55) }, { p: H(at(2.2, -1.25), 1.68), l: H(pe, 1.56) }], dur: 5.5, fov: 30, dof: .8, dofRange: 2, force: true, cut: 'cut', caption: me + ': “' + vowE + '”', act117: (u, t) => stage(u, t, { tod: tod0, grade: 'gold' }) },
    { tag: 'wed118', keys: [{ p: H(at(2.1, 1.35), 1.7), l: H(pp, 1.55) }, { p: H(at(2.2, 1.25), 1.68), l: H(pp, 1.56) }], dur: 5, fov: 30, dof: .8, dofRange: 2, force: true, cut: 'cut', caption: you + ': “Whatever this place asks of me, I will answer it beside you.”', act117: (u, t) => stage(u, t, { tod: tod0, grade: 'gold' }) },
    { tag: 'wed118', keys: hearth ? [{ p: H(at(2.6, 3.2), 1.5), l: H(at(1.6, 0), 1.1) }, { p: H(at(2.0, 3.0), 1.45), l: H(at(.6, 0), 1.2) }] : [{ p: H(at(3.4, 1.2), 1.1), l: H(po, 1.2) }, { p: H(at(3.1, 1.0), 1.0), l: H(po, 1.25) }], dur: 5.5, fov: 34, dof: .7, dofRange: 2.5, force: true, cut: 'cut', caption: cap4, act117: (u, t) => stage(u, t, { tod: tod0, grade: 'gold', rite: true, reach: true }) },
    { tag: 'wed118', keys: [{ p: H(at(4.5, -.6), 1.6), l: H(mid, 1.3) }, { p: H(c5, 3.4), l: H(mid, 1.1) }], dur: 7, fov: 40, dof: .35, dofRange: 8, force: true, cut: 'cut', caption: cap5, act117: (u, t) => stage(u, t, { tod: tod0 == null ? null : .2 + u * .02, grade: 'dusk', end: true, reach: !hearth }) }
  ];
  for (const sh of list) if (sh.keys) for (const k of sh.keys) { try { k.p = c117Clear(k.p, k.l); } catch (_) {} }
  return list;
}
function s118ForcedShots(e) {
  const C = c117Sets().cabin, F = c117F(C, 0), me = s118First(e), friar = villagers().find(o => o.v && o.v.name === 'Fray Tomás' && !o.dead);
  const pf = F(-.75, 0, -.45), pw = F(.95, 0, .15), pp = F(.05, 0, .35), bk = F(.15, 0, -.5), cp = F(-.1, .82, -.95), win = F(1.55, 0, .3), Hh = (p, h) => [p[0], p[1] + h, p[2]];
  const stage = (u, t, o) => {
    c117Put('cabin', c117TRS(C[0], C[1], C[2], 0, 0, 0, 1)); const dim = o.dim ? 1 - c117Sm(.2, 1, u) * .6 : 1, fl = (1 + Math.sin(t * 15) * .07) * dim;
    c117Put('flame', c117TRS(cp[0], cp[1], cp[2], 0, 0, 0, fl), { add: true, tint: K117.flame }); c117Put('glowS', c117TRS(cp[0], cp[1] + .04, cp[2], 0, 0, 0, 1.3 * fl), { add: true, tint: K117.flameC, a: .22 }); c117Light(cp[0], cp[1] + .1, cp[2], 5.5, [1, .62, .3], 1.6 * dim, true);
    const wp = F(1.7, 1.35, .3); c117Light(wp[0], wp[1], wp[2], 3.5, [.45, .58, .95], o.away ? .95 : .5, false);
    c117Put('stool', c117TRS(bk[0], C[1], bk[2], .3, 0, 0, 1)); c117Put('book', c117TRS(bk[0], C[1] + .5, bk[2], .3, 0, 0, 1)); c117Put('quill', c117TRS(bk[0] + .1, C[1] + .52, bk[2] + .02, .9, Math.PI / 2 * .94, 0, 1));
    if (friar) c117CastEnt(friar, pf[0], C[1], pf[2], c117Yaw(pw[0] - pf[0], pw[2] - pf[2]), 'hold', { held: { m: 'book', hand: 'r', off: [0, -.05, .05] } }); else c117Cast('Fray Tomás', pf[0], C[1], pf[2], c117Yaw(pw[0] - pf[0], pw[2] - pf[2]), 'hold', { held: { m: 'book', hand: 'r', off: [0, -.05, .05] } });
    if (o.face) c117Light(pw[0] - .45, C[1] + 1.65, pw[2] + .75, 2.6, [1, .68, .42], 1.0, true); if (o.away) c117Light(win[0] - 1.0, C[1] + 1.55, win[2] + .7, 3.2, [.55, .65, 1], .7, false);
    const her = o.away ? win : pw; c117CastEnt(e, her[0], C[1], her[2], o.away ? c117Yaw(1, 0) : o.face ? c117Yaw(-.55, .85) : c117Yaw(-1, .2), 'fold', {});
    c117Cast('player', pp[0], C[1], pp[2], o.sign ? c117Yaw(bk[0] - pp[0], bk[2] - pp[2]) : c117Yaw(pw[0] - pp[0], pw[2] - pp[2]), o.sign ? 'place' : 'stand', {});
    return { tod: .88, sunF: .04, amb: .07, centre: F(0, 1, 0), only: true, noWorld: true, grade: o.grade || 'candle' };
  };
  return [
    { tag: 'wed118f', keys: [{ p: F(1.7, 1.55, 1.4), l: F(0, 1.1, -.2) }, { p: F(1.5, 1.5, 1.25), l: F(0, 1.1, -.25) }], dur: 6, fov: 36, dof: .6, dofRange: 3, force: true, cut: 'fade', caption: 'Fray Tomás reads the words fast, as if speed made them smaller.', cue: { set: 'tension', secs: 24 }, act117: (u, t) => stage(u, t, {}) },
    { tag: 'wed118f', keys: [{ p: Hh([pw[0] - .55 * 1.15, 0, pw[2] + .85 * 1.15], C[1] + 1.48), l: Hh(pw, 1.42) }, { p: Hh([pw[0] - .55 * 1.05, 0, pw[2] + .85 * 1.05], C[1] + 1.47), l: Hh(pw, 1.43) }], dur: 5, fov: 28, dof: .9, dofRange: 1.6, force: true, cut: 'cut', caption: me + ' is asked nothing. She says nothing.', act117: (u, t) => stage(u, t, { face: true }) },
    { tag: 'wed118f', keys: [{ p: Hh(F(.55, 0, -.1), .95), l: Hh(bk, .5) }, { p: Hh(F(.5, 0, -.15), .9), l: Hh(bk, .5) }], dur: 5, fov: 30, dof: .9, dofRange: 1.2, force: true, cut: 'cut', caption: 'Your name goes in the book. Hers goes under it, in the friar’s hand.', act117: (u, t) => stage(u, t, { sign: true }) },
    { tag: 'wed118f', keys: [{ p: Hh(F(.2, 0, .9), 1.55), l: Hh(win, 1.4) }, { p: Hh(F(.35, 0, .8), 1.5), l: Hh(win, 1.45) }], dur: 6.5, fov: 34, dof: .7, dofRange: 2.5, force: true, cut: 'cut', caption: 'In the friar’s book she is your wife. In her own mind she is not.', act117: (u, t) => stage(u, t, { away: true, dim: true, grade: 'grief' }) }
  ];
}
function s118WedPlay(W) {
  const e = villagers().find(o => o.v && o.v.name === W.name && !o.dead); if (!e) return true;
  let shots; try { shots = W.forced ? s118ForcedShots(e) : s118WedShots(e); } catch (err) { s118Err(err, 'wed shots'); return true; }
  const ok = cine84Play(W.forced ? 'wed118-forced' : 'wed118', shots, { skippable: true, titleAt: 23.4, titleDur: 5.5, title: W.forced ? '' : 'Married', subtitle: W.forced ? '' : (String(FAM.me || '').split(' ')[0] + ' and ' + s118First(e)), onEnd: () => { try { HH.run('story:wedding', { who: s118Cid(e) || e.v.name, forced: !!W.forced, day: dayCount }); } catch (_) {} } });
  return ok !== false;
}
function s118WedTick() {
  if (FAM.partner !== S118.wedFor) { const was = S118.wedFor; S118.wedFor = FAM.partner || ''; if (FAM.partner && !S118.wedPend) { const e = partnerEnt(); if (e && !e.v.forced116) S118.wedPend = { name: FAM.partner, forced: false, at: performance.now() }; } }
  const W = S118.wedPend; if (!W) return; if (FAM.partner !== W.name) { S118.wedPend = null; return; }
  if (CINE69.scene && CINE69.scene.actor && CINE69.scene.actor.v && CINE69.scene.actor.v.name === W.name && performance.now() - W.at > 2600) { try { endStoryScene69(false); } catch (_) {} }
  if (inMenu || paused || (typeof cine84Ok === 'function' && !cine84Ok())) return;
  if (performance.now() - W.at > 120000) { S118.wedPend = null; return; }
  S118.wedPend = null; s118WedPlay(W);
}
const s118Forced = ev => { try { const k = ev && (ev.who || ev.key); const e = k ? (s118E(k) || villagers().find(o => o.v && (o.v.name === k || (typeof st116Key === 'function' && st116Key(o) === k)))) : partnerEnt(); if (!e) return; S118.wedFor = FAM.partner || e.v.name; if (S118.wedDone && S118.wedDone[e.v.name]) return; (S118.wedDone || (S118.wedDone = {}))[e.v.name] = dayCount; S118.wedPend = { name: e.v.name, forced: true, at: performance.now() }; } catch (err) { s118Err(err, 'forced wed'); } };
HH.on('story:forcedMarriage', s118Forced, { id: 'claudeA-s118-forcedwed', owner: 'claudeA', order: 118 });
HH.on('captive:wed', function (ev) { if (ev && ev.forced !== false) s118Forced(ev); }, { id: 'claudeA-s118-captivewed', owner: 'claudeA', order: 118 });
/* ---------- 9. sharing a meal (courting): bring ready food and eat with them ----------
   Jessie asked to see "feeding" on the courting path. "Offer a gift" at an island door is hospitality, not food, so this is new:
   one ready food from the Bag, eaten together, once a day per person. Captive feeding is Claude B's [CAPTIVE v118], not this. */
function s118Meal(e) {
  const f = foodInBag(); if (!f) { toast('meal118', 'Bring ready food in your Bag to share a meal.', 3000); return false; }
  const first = s118First(e), isl = !!e.v.native63, M = S118.meal || (S118.meal = {}), k = s118Cid(e) || e.v.name, today = M[k] === dayCount;
  return s118Show(e, 's118-meal-' + k, e.v.name + ' · a shared meal', s118L('You set the ' + f.label.toLowerCase() + ' between you.', isl ? 'Sit, then. In this house the one who brings the food eats last. Eat last.' : 'You brought enough for two? Then sit before it goes cold.'), [
    { id: 'listen', text: s118Q('Eat with ' + (e.v.sex === 'm' ? 'him' : 'her') + ' and listen.'), fn: () => { s118MealEat(e, f, today ? 1 : 6, today ? 0 : 2); M[k] = dayCount; s118Remember(e, 'meal118-' + dayCount, 'The steward brought food and ate it with me, and listened.');
        return { line: s118L(isl ? 'You eat last, as told.' : '', isl ? 'My mother fed whoever came to the door. Even the ones she did not like. Especially those.' : 'I have not eaten sitting down since the ship.') }; } },
    { id: 'ask', text: s118Q(isl ? 'Who used to sit here?' : 'What did you eat at home?'), fn: () => { s118MealEat(e, f, today ? 0 : 3, today ? 0 : 3); M[k] = dayCount;
        return { line: s118L('', isl ? 'More people than now. I will tell you their names when I know what you will do with them.' : 'Bread with oil and salt. Here the oil is from a seal and the salt is from the sea. It is still bread.') }; } },
    { id: 'quick', text: s118Q('Eat fast. There is work.'), fn: () => { s118MealEat(e, f, today ? 0 : 1, 0); M[k] = dayCount; return { line: s118L(first + ' watches you stand up before you have swallowed.', 'Go, then.') }; } }]);
}
function s118MealEat(e, f, rom, fr) {
  try { takeItem(f.id, 1); } catch (_) { inv[f.id] = Math.max(0, (inv[f.id] || 1) - 1); }
  try { P.hunger = Math.min(100, (P.hunger || 0) + (f.food.hunger || 10) * .6); P.thirst = Math.min(100, (P.thirst || 0) + (f.food.thirst || 0) * .6); } catch (_) {}
  try { e.v.mood = Math.min(100, (e.v.mood || 50) + 5); } catch (_) {}
  if (fr) s118Regard(e, fr); if (rom && typeof FAM !== 'undefined' && (FAM.age || 0) >= 18 && (e.v.age ?? 30) >= 18 && !e.v.kin && (!FAM.partner || FAM.partner === e.v.name)) FAM.rom[e.v.name] = Math.min(100, (FAM.rom[e.v.name] || 0) + rom);
  try { sfx.eat && sfx.eat(); } catch (_) {}
}
/* ---------- 10. babies and toddlers in the talk card ----------
   Playtest, 25 Nov: a newborn greeted the steward with "Good day to you." and offered adult small talk. Under three, a child
   does not talk: the card opens on what the child is doing, and holds only the family actions (hug, feed, play, tuck in).
   Runs on any path and in sandboxes. */
function s118Baby(e) { return !!(e && e.v && !e.dead && (e.v.age ?? 30) < 3 && (e.v.kin === 'child' || e.v.kin === 'sibling' || (e.v.parents66 && e.v.parents66.length) || e.v.age < 3)); }
function s118BabyLine(e) {
  const he = e.v.sex === 'f' ? 'She' : e.v.sex === 'm' ? 'He' : 'They', his = e.v.sex === 'f' ? 'her' : e.v.sex === 'm' ? 'his' : 'their', a = e.v.age ?? 0;
  const L = a < 1 ? [he + ' grabs your finger and will not let go.', he + ' looks at you as if you were weather.', he + ' sneezes, and is astonished by it.', he + ' is asleep, mouth open, fists up by ' + his + ' ears.']
    : [he + ' holds up a stone to show you. It is a very good stone.', he + ' says a word. It might be your name. It might be “bread”.', he + ' runs at your knees and holds on.'];
  return '(' + L[(dayCount + Math.floor(gameHour() / 6)) % L.length] + ')';
}
HH.on('actionsFor:filter', function (a) {
  try { const e = tgtEnt; if (!Array.isArray(a) || !s118Baby(e)) return a;
    if (e.v._say == null) e.v._say = s118BabyLine(e);
    const cats = new Set(SOC_CATS.map(c => c[0]).concat(['Witness!', 'Talk']));
    /* a baby has no quest to discuss and no town news: keep only care and carrying (other modules' talk steps are dropped) */
    const keep = a.filter(x => x && !cats.has(x.n) && /^(Care|Carry|Lift|Pick up|Hold|Put down)/i.test(x.n || ''));
    let fam = []; try { fam = famActs(e) || []; } catch (_) {}
    fam = fam.filter(x => x && /^(Hug|Feed|Play|Tuck in|Wash up|Play as)/.test(x.n) && !/letters|their day|Pack a meal|Their life/.test(x.n));
    const he = e.v.sex === 'f' ? 'She' : e.v.sex === 'm' ? 'He' : 'They', G = { Hug: he + ' grabs a fistful of your shirt and holds on.', Feed: he + ' eats, and most of it ends up on you.', Play: he + ' laughs. A real one.', 'Tuck in': he + ' is asleep before you have finished.', 'Wash up': he + ' hates the cold water and says so, loudly, without words.' };
    const gest = n => { for (const k of Object.keys(G)) if (n.indexOf(k) === 0) return G[k]; return null; };
    return keep.concat(fam.map(x => { const g = gest(x.n), fn = x.fn; return Object.assign({ ic: '' }, x, { story105: /^Play as/.test(x.n) ? 0 : 1, fn: g ? () => { const r = fn(); try { if (SOCIAL76.capture) SOCIAL76.capture.line = '(' + g + ')'; } catch (_) {} return r; } : fn }); }));
  } catch (err) { s118Err(err, 'baby acts'); return a; }
}, { id: 'claudeA-s118-baby', owner: 'claudeA', order: 119 });
