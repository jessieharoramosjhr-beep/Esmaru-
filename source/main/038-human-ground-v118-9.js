/* ===================== [HUMAN GROUND v118.9] END ===================== */

/* ===================== [BAR WORK v118.9] BEGIN ===================== */
/* owner codex. Ale, baths and voluntary work have distinct roles; employment is not private-company consent. */
(function(){
 if(HH.barwork1189)return;
 JOBNAME.hostess='bar and bath attendant';JOBACT.hostess='Serving ale and preparing baths';
 const reasons=[
  'A room and supper cost more than field wages. I chose the evening shift because it leaves coin after both.',
  'I came without a household to share the rent. I pour the ale, keep my tips and decide what work I take.',
  'The other places offered promises until the harvest. This one pays for a finished shift. I cannot eat a promise.',
  'I know how to keep a busy room moving. I would rather be paid for that than wait for somebody to arrange my life.',
  'There is washing, hot water and a bar to keep. People hear the name of the house and imagine only one kind of work.',
  'I am saving for a room of my own. Ask me about the price of timber if you want to know why I am still here.'
 ];
 function choice(e,application=false){
   if(!familyAdult66(e)||(!application&&e.v.job?.k!=='hostess'))return null;
   if(!e.v.workChoice1189){const need=!e.v.home||(e.v.mood??60)<40;
     e.v.workChoice1189={applied:e.v.job?.k==='hostess'||Math.random()<(need?.65:.25),day:dayCount,reason:reasons[Math.abs(familyId66(e))%reasons.length],privateCompany:e.v.privateWork66!==false&&!hasT(e,'pious')&&Math.random()<(need?.35:.15)};
   }
   return e.v.workChoice1189;
 }
 eligible=HH.host('eligible',eligible,'eligible#barwork1189');
 HH.on('eligible:filter',function(ok,e,k){if(e.carried63||e.hold63||e.v.captive)return false;if(k!=='hostess')return ok;
   if(!familyAdult66(e)||hasT(e,'pious'))return false;
   return !!choice(e,true)?.applied;
 },{id:'codex1189/voluntary-bar-job-applications',owner:'codex',stage:'eligible#barwork1189'});
 privateWorker66=HH.host('privateWorker66',privateWorker66,'privateWorker66#barwork1189');
 HH.on('privateWorker66:filter',function(ok,e){const c=choice(e);return !!(ok&&c?.privateCompany&&!HH.stews1189.coerced(e));},
  {id:'codex1189/voluntary-private-work',owner:'codex',stage:'privateWorker66#barwork1189'});
 staffOf=HH.host('staffOf',staffOf,'staffOf#barwork1189');
 HH.on('staffOf:filter',function(a,p){return p?.tid==='stews'?a.filter(e=>!HH.stews1189.coerced(e)):a;},
  {id:'codex1189/kitchen-is-not-private-staff',owner:'codex',stage:'staffOf#barwork1189'});
 function speak(e,line,choices){
   if(IN.on){say(e.v.name+' · bar and bath attendant',[line],choices?.map(c=>({t:c.text,fn:c.run})));return true;}
   return playStoryScene69({id:'barwork1189',actor:e,title:e.v.name+' · bar and bath attendant',line,choices:choices||[{id:'leaveBar1189',text:'Thank you. I should go.',run:()=>endStoryScene69()}]});
 }
 function ale(e){
   if(FAM.age<18||!familyAdult66(e)||e.v.job?.k!=='hostess')return false;
   const cost=svcPrice(3);if(!isCreative()&&law.purse<cost){speak(e,'A cup costs '+cost+' coins.');return false;}
   if(!isCreative()){law.purse-=cost;town.coin+=cost;ledger('services',cost);}
   giveItem('ale',1,true);speak(e,'One cup. Take your time with it.');return true;
 }
 function talk(e){const c=choice(e);if(!c)return false;
   return speak(e,c.reason,[
    {id:'aleBar1189',text:'Buy ale ('+svcPrice(3)+' coins)',run:()=>ale(e)},
    {id:'workBar1189',text:'What work have you chosen?',run:()=>speak(e,(c.privateCompany?'The bar, baths, and private company when I choose it. An evening wage does not buy every answer.':'The bar and baths. Private company is not part of my work.')+' A sound room and another living would let more of us choose where to stay.')},
    {id:'leaveBar1189',text:'I should go. Thank you.',run:()=>IN.on?closeDlg():endStoryScene69()}
   ]);
 }
 courtesanTalk=HH.host('courtesanTalk',courtesanTalk,'courtesanTalk#barwork1189');
 HH.on('courtesanTalk:gate',function(n){if(n?.e&&!privateWorker66(n.e)){talk(n.e);return false;}return true;},
  {id:'codex1189/bar-only-dialogue',owner:'codex',stage:'courtesanTalk#barwork1189'});
 HH.on('actionsFor:filter',function(a){const e=tgtEnt;if(Array.isArray(a)&&e&&nearStoryActor69(e)&&choice(e)&&!BODY63.carry&&!BODY63.phase)a.push({n:'Ask about work and wages',ic:'',fn:()=>talk(e)});return a;},
  {id:'codex1189/work-and-wages',owner:'codex',order:1195});
 HH.on('extSave:filter',function(d){if(d)d.barwork1189=villagers().filter(e=>e.v.workChoice1189).map(e=>[familyId66(e),e.v.workChoice1189]);return d;},
  {id:'codex1189/bar-work-save',owner:'codex'});
 HH.on('extLoad:after',function(d){for(const[id,c]of d?.barwork1189||[]){const e=familyPerson66(id);if(e)e.v.workChoice1189=c;}},
  {id:'codex1189/bar-work-load',owner:'codex',order:1202});
 HH.barwork1189={choice,talk,ale};
})();
/* ===================== [BAR WORK v118.9] END ===================== */

/* ===================== [SWIM v119] BEGIN · claudeA · swimming, breath, diving, a sea deep enough to dive in =====================
   Jessie (26 Nov): better swimming physics, health and oxygen in the water, dive and rise.
   Physics, from how a person actually floats and swims:
   - Lungs full, a body floats with the head just out (positive buoyancy). Going down, water pressure squeezes the lungs and the
     lift falls away, to neutral at roughly 10 to 12 m for a freediver; below that you sink. Here the lift fades to zero at about
     9 m (SW119.NEUTRAL blocks) and turns slightly negative past it, so a deep dive is work going down and a free ride up.
   - Water drag grows with speed (linear plus quadratic), so a stroke surges you forward and you coast and slow between strokes.
     Breaststroke at the surface and underwater; a front crawl when you sprint at the surface, a dolphin kick when you sprint below.
   - Breath: an untrained adult holds 30 to 90 seconds. At rest here it lasts 60 s (110 s in Calm), swimming hard uses it faster,
     and holding still under water slows it a little (the dive reflex). Out of air you take water: health drops in gulps each second.
     Surface and you gasp; the air comes back over a few seconds.
   Controls: rise = JUMP (touch, labelled RISE in water), Space, controller LB. Dive = DIVE (touch), C or Ctrl, controller B held.
   Underwater the stick swims where you look. Swim at a ledge and rise to haul yourself out.
   The sea: the old world floor was a flat shelf about 5 m down. Offshore it now drops to about 14 m, so there is somewhere to dive.
   The river's own current (st116, Jessie's design) is untouched: when it takes you, this block stands aside. */
const SW119 = { o2: 100, under: 0, swim: false, wade: false, surf: null, s: 0, ph: 0, f: 0, stroke: 0, mode: 'tread', duck: 0, padB: false,
  drownT: 0, gaspT: 0, heartT: 0, warned: 0, enterT: -9, lastSplash: 0, pitchB: 0, still: 0, calmHold: 0, ui: null, ov: null, bub: [], snow: [], rings: [], drops: [], ringT: 0, t: 0,
  NEUTRAL: 9, hold() { return mode === 'calm' ? 110 : 60; } };
function sw119Smooth(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

/* ---------- 1. a sea deep enough to dive in ---------- */
{ const _hA = heightAt; heightAt = function (x, z) { const h = _hA(x, z); if (h >= SEA - 1) return h; if (x < 3 || z < 3 || x > SX - 4 || z > SZ - 4) return 3; /* the last metres meet the floor beyond the edge */
    const dx = (x - SX / 2 + .5) / (SX / 2), dz = (z - SZ / 2 + .5) / (SZ / 2); let d = Math.sqrt(dx * dx + dz * dz); d += (fbm2(x * .035, z * .035, SEED + 5, 3) - .5) * .42;
    const off = sw119Smooth(.9, 1.22, d); if (off <= 0) return h;
    try { if (typeof riverDist === 'function') { const [rd] = riverDist(x, z); if (rd < 9) return h; } } catch (_) {}
    /* a drop-off, as round a volcanic island: a narrow shelf, then the bottom falls away; boulder ridges keep it from being a bowl */
    const n = fbm2(x * .06 + 17, z * .06, SEED + 91, 3), ridge = Math.max(0, fbm2(x * .13 + 5, z * .13, SEED + 93, 2) - .6) * 9;
    return Math.max(3, Math.round(h - off * (6.5 + n * 5) + ridge * (1 - off * .5))); } }
/* the floor of the open sea, one sheet for each side of the island. You see it under water and close by through the water over it, and then only. From a height its edge stood in the picture as a pale
   square round the whole island (1 Jan 2027): the ground inside is not drawn that far off, and the water outside begins sixteen metres higher up */
seaFloor = function (drawM) { if (!SEAF.m) { const y = 3.97, R = SX * 7, e = 4 * 7, Q = (x0, z0, x1, z1) => { const V = []; for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) V.push(x, y, z, -2, e, 1, 0, .55); return upload(null, V, [0, 1, 2, 0, 2, 3]); };
    SEAF.c = new Float32Array(4); SEAF.m = [Q(-R, -R, SX + R, 0), Q(-R, SZ, SX + R, SZ + R), Q(-R, 0, 0, SZ), Q(SX, 0, SX + R, SZ)]; }
  /* elsewhere it gives its depth and no colour: the haze of the screen pass (014) asks how far off the sea is */
  const m = SEAF.m, uw = P.headWater || camEy < SEA + .9, low = camEy < SEA + 40, C = SEAF.c; let on = true; C[0] = camEz; C[1] = SZ - camEz; C[2] = camEx; C[3] = SX - camEx;
  for (let i = 0; i < 4; i++) { const c = uw || low && C[i] < 45; if (c !== on) { on = c; gl.colorMask(c, c, c, c); } drawM(m[i]); } if (!on) gl.colorMask(true, true, true, true); };

/* ---------- 2. where the water is ---------- */
function sw119Surface(x, y, z) { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return null; let yy = Math.floor(y);
  if (get(X, yy, Z) !== WATER) { let k = 0; while (k < 3 && get(X, yy, Z) !== WATER) { yy--; k++; } if (get(X, yy, Z) !== WATER) return null; }
  while (yy < SY - 1 && get(X, yy + 1, Z) === WATER) yy++; return yy + .88; }
function sw119Bed(x, z, top) { const X = Math.floor(x), Z = Math.floor(z); let y = Math.floor(top); while (y > 0 && get(X, y, Z) === WATER) y--; return y + 1; }
/* the swell: long Atlantic swell at the island, a few centimetres in a pond; it moves the body, the camera rides it */
function sw119Swell(x, z, t, sea) { const a = sea ? 1 : .25, w = Math.min(1.8, (typeof windNow === 'function' ? windNow() : .5)); return a * (.05 + .03 * w) * Math.sin(t * .72 + x * .11 + z * .07) + a * .025 * Math.sin(t * 1.9 + x * .37 - z * .29); }
function sw119Ok() { return running && !P.flying && !(typeof riding === 'function' && riding()) && !IN.on && !bmOn && !P._swept116 && !P.dead
  && !(typeof LAW !== 'undefined' && (LAW.hands > 0 || LAW.cuff)) && !(typeof BODY63 !== 'undefined' && (BODY63.carry || BODY63.phase)) && !(typeof CAP64 !== 'undefined' && CAP64.phase); }

/* ---------- 3. the swimming body ---------- */
function sw119Update(dt) {
  const t = SW119.t; const surf = SW119.surf, sea = surf != null && surf < SEA + 1.5;
  const recovering = typeof body106Recovering === 'function' && body106Recovering(P);
  const [kx, kz] = kbMove(); let ix = recovering ? 0 : inp.mx + kx, iz = recovering ? 0 : inp.mz + kz; const mag = Math.min(1, Math.hypot(ix, iz)); if (mag > 1e-3 && Math.hypot(ix, iz) > 1) { const l = Math.hypot(ix, iz); ix /= l; iz /= l; }
  const rise = !recovering && (inp.jump || keys.Space), dive = !recovering && (inp.down || keys.ControlLeft || keys.KeyC || SW119.padB);
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy;
  const s = surf - P.y, sf0 = P.eye - .24; const tired = P.stam < 6;
  const sf = sf0 + sw119Swell(P.x, P.z, t, sea) + (tired && mag < .1 ? .16 : 0);
  const atSurface = s < sf + .55 && SW119.duck <= 0 && !dive;
  const surv = !isCreative(); const sprint = P.sprint && mag > .05 && (!surv || P.stam > 4);
  /* thrust direction */
  let dx = 0, dy = 0, dz = 0;
  if (atSurface) { dx = fx * iz + rx * ix; dz = fz * iz + rz * ix; }
  else { const cp = Math.cos(P.pitch), sp = Math.sin(P.pitch); dx = fx * iz * cp + rx * ix; dz = fz * iz * cp + rz * ix; dy = iz * sp; }
  if (!atSurface || dive) dy += (rise ? 1 : 0) - (dive ? 1 : 0);
  const dl = Math.hypot(dx, dy, dz), want = dl > .05; if (dl > 1) { dx /= dl; dy /= dl; dz /= dl; }
  /* stroke rhythm: phase advances with effort; thrust comes in the pull of each stroke, then you glide */
  const md = !want ? 'tread' : atSurface ? 'crawl' : (sprint ? 'dolphin' : 'under');
  const hz = { tread: .55, breast: .82, crawl: sprint ? .95 : .7, under: .78, dolphin: 1.15 }[md];
  const vt = { tread: 0, breast: 2.4, crawl: sprint ? 3.7 : 2.6, under: 2.1, dolphin: 3.0 }[md] * (tired ? .6 : 1) * (typeof carrySpeed78 === 'function' ? Math.max(.55, carrySpeed78()) : 1);
  SW119.mode = md; SW119.ph = (SW119.ph + hz * dt) % 1;
  const pulse = md === 'crawl' ? .5 + .9 * Math.pow(Math.abs(Math.sin(Math.PI * 2 * SW119.ph)), 1.5) : .3 + 1.5 * Math.pow(Math.max(0, Math.sin(Math.PI * 2 * SW119.ph)), 2);
  SW119.stroke = pulse;
  const C1 = 1.4, C2 = .9, avg = md === 'crawl' ? .5 + .9 * .6 : .3 + 1.5 * .25;
  const T = want ? vt * (C1 + C2 * vt) / avg * Math.min(1, dl) : 0;
  let ax = dx * T * pulse, ay = dy * T * pulse, az = dz * T * pulse;
  /* buoyancy: a spring to the floating height near the top; deeper, lift that fades with depth and turns negative past neutral */
  const L0 = 1.7; const dc = s - sf; let lift;
  if (s < sf) lift = -14 * (sf - s);
  else lift = Math.min(14 * dc, L0 * (1 - Math.max(0, dc - .3) / SW119.NEUTRAL));
  if (dive && !want) ay -= 3.4; /* holding dive alone: a head-first kick down */
  ay += lift;
  /* drag, stronger across the body than along it, and a vertical damping that settles the float */
  const v = Math.hypot(P.vx, P.vy, P.vz), dr = C1 + C2 * v;
  ax -= P.vx * dr; az -= P.vz * dr; ay -= P.vy * (dr + (atSurface ? 2.2 : .6));
  /* the trade wind and the swell set a surface swimmer drifting a little */
  if (atSurface && sea) { const w = (typeof windNow === 'function' ? windNow() : .5); ax += .18 * w; az += .1 * w; }
  P.vx += ax * dt; P.vy += ay * dt; P.vz += az * dt;
  if (P.vy < -4.5) P.vy = -4.5; if (P.vy > 4) P.vy = 4;
  /* effort: stamina */
  if (surv) { if ((md === 'crawl' && sprint) || md === 'dolphin') P.stam = Math.max(0, P.stam - 9 * dt); else if (want) P.stam = Math.max(0, P.stam - 2.2 * dt); else P.stam = Math.min(100, P.stam + 6 * dt); }
  else P.stam = 100;
  if (surv && P.stam <= 0 && P.sprint) { P.sprint = false; try { $('#bSprint').classList.remove('on'); } catch (_) {} }
  /* duck dive: at the surface, a tap of dive tips you head first and down */
  if (dive && !SW119.diveWas && s < sf + .8) { SW119.duck = .55; P.vy = Math.min(P.vy, -3.1); sw119Sfx('duck'); }
  SW119.diveWas = dive; if (SW119.duck > 0) SW119.duck -= dt;
  const x0 = P.x, z0 = P.z;
  moveBody(P, P.vx * dt, P.vy * dt, P.vz * dt, P.hw, P.h);
  if (P.hitX) P.vx *= -.15; if (P.hitZ) P.vz *= -.15; if (P.onGround && P.vy < 0) P.vy = 0;
  /* haul out: at the surface, pushing into a ledge whose top is near the water, rise (or keep swimming into it) and climb */
  if ((P.hitX || P.hitZ) && s < sf + .7 && (rise || iz > .5)) { const ax2 = Math.floor(P.x + fx * .55), az2 = Math.floor(P.z + fz * .55); const g = typeof groundY === 'function' ? groundY(ax2, az2) : null;
    const top = g != null ? g + 1 : null; if (top != null && top - surf < 1.45 && top > surf - .5 && !coll(P.x, top + .05, P.z, P.hw, P.h)) { P.vy = 6.4; P.vx += fx * 1.4; P.vz += fz * 1.4; SW119.haul = .4; sw119Sfx('haul'); } }
  if (SW119.haul > 0) { SW119.haul -= dt; P.vy = Math.max(P.vy, 2.4); }
  const bx = P.hw + .2; P.x = clamp(P.x, bx, SX - bx); P.z = clamp(P.z, bx, SZ - bx);
  /* splashes on the stroke at the surface */
  if (want && SW119.ph < SW119.lastPh) { SW119.cyc = (SW119.cyc || 0) + 1; if (atSurface) { sw119Sfx('stroke'); sw119Splash(-1); } } if (atSurface && want && SW119.lastPh < .5 && SW119.ph >= .5) { sw119Sfx('stroke'); sw119Splash(1); } SW119.lastPh = SW119.ph;
  if (atSurface && (want || Math.random() < dt * .6)) { SW119.ringT -= dt; if (SW119.ringT <= 0) { SW119.ringT = want ? .32 : 1.4; SW119.rings.push({ x: P.x + fx * .9, z: P.z + fz * .9, y: surf, t: 0, k: want ? 1 : .5 }); } }
  P.onGround = false; if (P.hurtT > 0) P.hurtT -= dt; P.bob = 0;
  SW119.still = want ? 0 : SW119.still + dt; SW119.moved = Math.hypot(P.x - x0, P.z - z0) / Math.max(dt, 1e-3);
}

/* wading and swimming: who is swimming is decided here, every frame */
function sw119Classify() {
  SW119.surf = sw119Surface(P.x, P.y + Math.min(P.eye, 1.2), P.z);
  if (SW119.surf == null) SW119.surf = sw119Surface(P.x, P.y + .3, P.z);
  if (SW119.surf == null) { SW119.swim = false; SW119.wade = false; return; }
  /* the bottom is the drawn slope where there is one: feet on a steep bank are standing, though its block lies deep (24 Dec) */
  const foot = typeof terrainSupport111 === 'function' ? terrainSupport111(P.x, P.z, P.hw) : null;
  let bed = sw119Bed(P.x, P.z, SW119.surf); if (foot != null && P.y > foot - .05) bed = Math.max(bed, foot);
  const s = SW119.surf - P.y, deep = SW119.surf - bed;
  /* you swim once the water is past the chest and you are not standing on the bottom, or the bottom is out of reach */
  /* deep water below is not swimming until the feet are in it: a body still falling toward the surface must not
     take the splash-entry slowdown every frame (with real gravity that held swimmers in the air above a quay) */
  const was = SW119.swim; const enter = s > .02 && (deep > P.eye * .92 || (s > P.eye * .8 && !P.onGround)), stay = deep > P.eye * .78 || s > P.eye * .7;
  SW119.swim = was ? stay : enter; SW119.wade = !SW119.swim && s > .25; SW119.s = s;
  if (SW119.swim && !was) { SW119.enterT = SW119.t; const hit = Math.min(1, Math.abs(P.vy) / 14); sw119Sfx('enter', hit); P.vy *= .35; P.vx *= .6; P.vz *= .6; sw119Burst(P.x, P.y + .5, P.z, 10 + hit * 20); }
}
{ const _up = updatePlayer; updatePlayer = function (dt) {
    SW119.t += dt;
    if (!sw119Ok()) { SW119.swim = false; const r = _up.apply(this, arguments); sw119Breath(dt); return r; }
    sw119Classify();
    if (!SW119.swim) { const r = _up.apply(this, arguments); sw119Breath(dt); return r; }
    sw119Update(dt);
    P.inWater = true; P.headWater = sw119Head();
    try { if (typeof accessTick63 === 'function') accessTick63(dt); } catch (_) {}
    sw119Breath(dt);
  }; }

/* Is the head under? Afloat it goes by the water's own surface, not the top of its block, so a floating swimmer breathes. Holding
   dive keeps the old, easier rule; and where the scene has the swimmer dive lying flat (SW119.flat, the landing escape), water a
   metre deep is enough to be under it. (24 Dec) */
function sw119Head() {
  const down = inp.down || keys.ControlLeft || keys.KeyC || SW119.padB, s = SW119.surf;
  if (down && SW119.flat && s != null && s - P.y > .95) return true;
  return waterAt(P.x, P.y + P.eye, P.z) && (down || s == null || P.y + P.eye <= s);
}

/* ---------- 4. breath ---------- */
function sw119Breath(dt) {
  const under = !!P.headWater && !P.flying && running && !IN.on && !bmOn;
  if (isCreative()) { SW119.o2 = 100; SW119.under = under ? SW119.under + dt : 0; return; }
  if (under) {
    let rate = 1; const m = SW119.mode; if (m === 'under' || m === 'breast') rate += .35; if (m === 'dolphin' || m === 'crawl') rate += 1.0; if (P.stam < 20) rate += .4;
    if (SW119.still > 4) rate *= .82; /* the dive reflex: still and calm, the heart slows */
    SW119.o2 = Math.max(0, SW119.o2 - 100 / SW119.hold() * rate * dt); SW119.under += dt;
    if (SW119.o2 < 30 && SW119.warned < 1) { SW119.warned = 1; toast('sw119', 'Your chest burns. Get to the surface.', 2600); }
    if (SW119.o2 <= 0) { SW119.drownT -= dt; if (SW119.drownT <= 0) { SW119.drownT = 1; const hp0 = P.hp; damagePlayer(mode === 'survival' ? 11 : 7, 'drown'); sw119Sfx('gulp'); sw119Burst(camEx, camEy - .1, camEz, 14);
        if (P.hp <= 0 && hp0 > 0) { try { HH.run('story:drowned', { who: 'player', sea: SW119.surf != null && SW119.surf < SEA + 1.5 }); } catch (_) {} } } }
    else SW119.drownT = 0;
    /* breath leaves you in bubbles: a few with each stroke, a stream when the air is nearly gone */
    if (Math.random() < dt * (SW119.o2 < 25 ? 3.5 : SW119.mode === 'tread' ? .5 : 1.2)) sw119Burst(camEx + Math.sin(-P.yaw) * .15, camEy - .12, camEz - Math.cos(P.yaw) * .15, SW119.o2 < 25 ? 5 : 2);
    if (SW119.o2 < 35) { SW119.heartT -= dt; if (SW119.heartT <= 0) { SW119.heartT = .45 + SW119.o2 / 60; sw119Sfx('heart'); } }
  } else {
    if (SW119.under > 2.5 && SW119.o2 < 85) { sw119Sfx('gasp', 1 - SW119.o2 / 100); SW119.gaspT = 1; }
    SW119.under = 0; SW119.warned = 0; SW119.drownT = 0;
    const r = SW119.o2 < 30 ? 8 : 13; SW119.o2 = Math.min(100, SW119.o2 + r * dt);
  }
  if (SW119.gaspT > 0) SW119.gaspT -= dt;
}

/* ---------- 5. sound: splash in, stroke, duck dive, bubbles, heart, the gasp ---------- */
function sw119Sfx(k, a) { try { if (!fxOK()) return; const now = performance.now();
  if (k === 'enter') { fxN({ t: 'lowpass', f: 1800, f2: 300, v: .1 + .2 * (a || 0), d: .45 + .4 * (a || 0), a: .01 }); fxN({ t: 'bandpass', f: 3200, q: .7, v: .05 + .08 * (a || 0), d: .3, a: .005 }); }
  else if (k === 'stroke') { if (now - SW119.lastSplash < 250) return; SW119.lastSplash = now; fxN({ t: 'bandpass', f: 1400 + Math.random() * 900, q: .9, v: .045 + Math.random() * .02, d: .22, a: .02 }); fxN({ t: 'lowpass', f: 500, v: .03, d: .25, a: .04, dl: .05 }); }
  else if (k === 'duck') { fxN({ t: 'lowpass', f: 900, f2: 200, v: .12, d: .5, a: .02 }); fxO({ f: 320, f2: 900, v: .02, d: .18, dl: .12 }); }
  else if (k === 'haul') { fxN({ t: 'bandpass', f: 1100, q: .6, v: .1, d: .5, a: .01 }); fxN({ t: 'highpass', f: 2600, v: .05, d: .7, a: .1, dl: .15 }); }
  else if (k === 'bubble') { fxO({ f: 380 + Math.random() * 500, f2: 1300 + Math.random() * 900, v: .012 + Math.random() * .012, d: .06 + Math.random() * .05 }); }
  else if (k === 'heart') { const o2 = SW119.o2; fxO({ f: 62, f2: 40, v: .16 + .12 * (1 - o2 / 35), d: .13 }); fxO({ f: 58, f2: 38, v: .11 + .1 * (1 - o2 / 35), d: .11, dl: .2 }); }
  else if (k === 'gulp') { fxN({ t: 'lowpass', f: 700, f2: 180, v: .18, d: .35, a: .01 }); fxO({ f: 210, f2: 90, v: .06, d: .22, type: 'triangle' }); }
  else if (k === 'gasp') { const v = fxPlayerVoice(); fxN({ t: 'bandpass', f: 1100 * v.fs, q: .9, v: .12 + .12 * (a || 0), d: .55, a: .07 }); fxN({ t: 'bandpass', f: 700 * v.fs, q: 1.2, v: .07, d: .45, a: .05, dl: .7 }); fxN({ t: 'bandpass', f: 900 * v.fs, q: 1, v: .05, d: .4, a: .05, dl: 1.25 }); }
  } catch (_) {} }

/* splashes: the hand entering ahead throws a little spray; rings spread from the swimmer and the wake trails behind */
function sw119Splash(side) { const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy; const x = P.x + fx * 1.15 + rx * side * .28, z = P.z + fz * 1.15 + rz * side * .28, y = (SW119.surf ?? SEA + .88);
  for (let i = 0; i < 9 && SW119.drops.length < 120; i++) SW119.drops.push({ x, y: y + .02, z, vx: (Math.random() - .5) * 1.4 + fx * .6, vy: 1.2 + Math.random() * 1.6, vz: (Math.random() - .5) * 1.4 + fz * .6, t: 0, r: .015 + Math.random() * .02 });
  SW119.rings.push({ x, z, y, t: 0, k: .7 }); }
function sw119Surf2(dt) { for (const r of SW119.rings) r.t += dt; SW119.rings = SW119.rings.filter(r => r.t < 2.2).slice(-40);
  for (const d of SW119.drops) { d.t += dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; } SW119.drops = SW119.drops.filter(d => d.t < 1.5 && d.y > (SW119.surf ?? SEA + .88) - .05); }

/* ---------- 6. bubbles and floating motes, in the world (so a third-person view sees them too) ---------- */
function sw119Burst(x, y, z, n) { const B = SW119.bub; for (let i = 0; i < n && B.length < 160; i++) B.push({ x: x + (Math.random() - .5) * .14, y: y + (Math.random() - .5) * .1, z: z + (Math.random() - .5) * .14, r: .012 + Math.random() * .03, vy: .45 + Math.random() * .5, ph: Math.random() * 6, t: 0 }); if (n > 3 && Math.random() < .6) sw119Sfx('bubble'); }
function sw119Particles(dt) {
  const B = SW119.bub; for (const b of B) { b.t += dt; b.r = Math.min(.09, b.r * (1 + dt * .25)); b.vy = Math.min(1.6, b.vy + dt * .9); b.y += b.vy * dt; b.x += Math.sin(b.t * 7 + b.ph) * .12 * dt; b.z += Math.cos(b.t * 6 + b.ph) * .12 * dt;
    const top = sw119Surface(b.x, b.y, b.z); b.dead = top == null || b.y > top - .02 || b.t > 9; }
  SW119.bub = B.filter(b => !b.dead);
  /* marine snow: motes hanging in the water round the camera, drifting with the surge */
  const S2 = SW119.snow, want = P.headWater ? 70 : 0;
  while (S2.length < want) S2.push({ x: camEx + (Math.random() - .5) * 10, y: camEy + (Math.random() - .5) * 6, z: camEz + (Math.random() - .5) * 10, s: .3 + Math.random(), ph: Math.random() * 6 });
  if (!want) S2.length = 0;
  const sx = Math.sin(SW119.t * .6) * .25;
  for (const p of S2) { p.x += (sx + Math.sin(SW119.t * .4 + p.ph) * .05) * dt; p.y += (-.02 + Math.sin(SW119.t * .7 + p.ph) * .03) * dt;
    if (Math.abs(p.x - camEx) > 5 || Math.abs(p.z - camEz) > 5 || Math.abs(p.y - camEy) > 3) { p.x = camEx + (Math.random() - .5) * 10; p.y = camEy + (Math.random() - .5) * 6; p.z = camEz + (Math.random() - .5) * 10; } }
}

/* ---------- 7. the look under water: light from above, shafts, motes, bubbles, a closing dark when the air runs out ---------- */
function sw119Overlay() {
  let cv = SW119.ov; if (!cv) { cv = SW119.ov = document.createElement('canvas'); cv.id = 'sw119ov'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; const g = document.getElementById('gl'); (g && g.parentNode || document.body).insertBefore(cv, g ? g.nextSibling : null); }
  const under = !!P.headWater && running && !IN.on && !bmOn && !(typeof CAS !== 'undefined' && CAS.on);
  const low = SW119.o2 < 35 && SW119.under > 0, show = under || SW119.gaspT > 0 || (SW119.bub.length > 0 || !HH.strokes16?.on && (SW119.rings.length > 0 || SW119.drops.length > 0)) && SW119.swim;   /* rings and drops: drawn in the water itself by 055zzzzzz7 */
  if (!show) { if (cv.style.display !== 'none') { cv.style.display = 'none'; } return; }
  cv.style.display = ''; const k = innerWidth > 900 ? 3 : 2; const W = Math.max(64, Math.round(innerWidth / k)), H = Math.max(48, Math.round(innerHeight / k)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, W, H); const t = SW119.t;
  const sk = typeof skyState === 'function' ? skyState() : { day: 1 }; const day = Math.max(.08, sk.day ?? 1);
  if (under) {
    const depth = Math.max(0, (SW119.surf ?? (SEA + .88)) - camEy), dk = Math.min(1, depth / 13);
    /* light from above: the horizon of the screen follows the camera pitch */
    const hy = H * (.5 + Math.max(-.5, Math.min(.5, P.pitch * .9)));
    let g = c.createLinearGradient(0, hy - H * .9, 0, hy + H * .6);
    g.addColorStop(0, `rgba(${120 * day | 0},${200 * day | 0},${215 * day | 0},${.22 * (1 - dk * .6)})`); g.addColorStop(.55, `rgba(20,${70 * day | 0},${95 * day | 0},${.1 + .2 * dk})`); g.addColorStop(1, `rgba(2,12,28,${.3 + .4 * dk})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* sun shafts: soft wedges from above that sway with the surface */
    if (day > .25 && !S.reduce) { c.save(); c.globalCompositeOperation = 'lighter'; const n = 7; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x0 = W * (u + .07 * Math.sin(t * .35 + i * 1.7)), sw = W * (.025 + .02 * Math.sin(t * .6 + i)), top = hy - H * 1.1, bot = hy + H * .5;
        const a = (.09 + .06 * Math.sin(t * .9 + i * 2.1)) * day * (1 - dk * .85) * sw119Smooth(-.6, .2, P.pitch + .4);
        const gr = c.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, `rgba(210,240,235,${a})`); gr.addColorStop(1, 'rgba(210,240,235,0)'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(x0 - sw * .4, top); c.lineTo(x0 + sw * .4, top); c.lineTo(x0 + sw * 2.4 + W * .05, bot); c.lineTo(x0 - sw * 2.4 + W * .05, bot); c.closePath(); c.fill(); } c.restore(); }
  }
  /* world-space motes and bubbles, projected with the frame's own view-projection */
  const M = mVP, proj = (x, y, z) => { const X = M[0] * x + M[4] * y + M[8] * z + M[12], Y = M[1] * x + M[5] * y + M[9] * z + M[13], Wc = M[3] * x + M[7] * y + M[11] * z + M[15]; if (Wc < .05) return null; return [(X / Wc * .5 + .5) * W, (1 - (Y / Wc * .5 + .5)) * H, Wc]; };
  if (under) { c.fillStyle = `rgba(215,230,215,${.35 * day + .1})`; for (const p of SW119.snow) { const q = proj(p.x, p.y, p.z); if (!q) continue; const r = Math.max(.4, p.s * 2.2 / q[2]); c.globalAlpha = Math.min(1, 2.5 / q[2]); c.fillRect(q[0], q[1], r, r); } c.globalAlpha = 1; }
  if (!under && !HH.strokes16?.on) { c.lineCap = 'round'; for (const r of SW119.rings) { const rad = .25 + r.t * 1.05, a = (1 - r.t / 2.2) * .32 * r.k; let first = true; c.beginPath();
      for (let i = 0; i <= 28; i++) { const an = i / 28 * 6.283, q = proj(r.x + Math.cos(an) * rad, r.y + .01, r.z + Math.sin(an) * rad); if (!q) { first = true; continue; } if (first) { c.moveTo(q[0], q[1]); first = false; } else c.lineTo(q[0], q[1]); }
      c.strokeStyle = `rgba(240,250,250,${a})`; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = `rgba(20,40,45,${a * .35})`; c.lineWidth = .6; c.stroke(); }
    for (const d of SW119.drops) { const q = proj(d.x, d.y, d.z); if (!q || q[2] < .3) continue; const rr = Math.max(.6, Math.min(3, d.r * H * 1.2 / q[2])); c.fillStyle = 'rgba(245,252,255,.85)'; c.beginPath(); c.arc(q[0], q[1], rr, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(20,40,45,.35)'; c.lineWidth = .5; c.stroke(); } }
  for (const b of SW119.bub) { const q = proj(b.x, b.y, b.z); if (!q || q[2] > 18 || q[2] < .35) continue; const r = Math.min(H * .035, Math.max(.8, b.r * H * 1.3 / q[2]));
    c.strokeStyle = 'rgba(25,40,45,.55)'; c.lineWidth = Math.max(.6, r * .18); c.beginPath(); c.arc(q[0], q[1], r, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(210,240,245,.18)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(q[0] - r * .35, q[1] - r * .35, r * .28, 0, 6.283); c.fill(); }
  /* the air running out: the edges close in, and redden as you take water */
  if (under && (low || SW119.o2 <= 0)) { const f = SW119.o2 <= 0 ? 1 : 1 - SW119.o2 / 35; const pulse = .5 + .5 * Math.sin(t * (4 + 5 * f)); const g2 = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (.5 - .32 * f), W / 2, H / 2, Math.max(W, H) * .62);
    g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, SW119.o2 <= 0 ? `rgba(70,0,6,${.75 + .2 * pulse})` : `rgba(0,4,10,${.5 + .4 * f + .08 * pulse})`); c.fillStyle = g2; c.fillRect(0, 0, W, H); }
  /* surfacing: water streams off, a brief bright blur at the top */
  if (!under && SW119.gaspT > 0) { const a = SW119.gaspT; const g3 = c.createLinearGradient(0, 0, 0, H); g3.addColorStop(0, `rgba(220,240,240,${.22 * a})`); g3.addColorStop(.5, `rgba(220,240,240,${.05 * a})`); g3.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g3; c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(230,245,245,${.35 * a})`; c.lineWidth = 1; for (let i = 0; i < 14; i++) { const x = (i * 97 % W), y = ((t * 60 * (1 + i % 3) + i * 37) % H); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y + H * .06); c.stroke(); } }
}


/* ---------- 7b. the surface seen from below: Snell's window ----------
   From under water the surface is a mirror everywhere except a circle overhead, about 97 degrees across (light leaving water
   bends; past 48.6 degrees from straight up it reflects back instead). Inside the circle: the sky, bright, wobbling with the
   ripples, brightest at its rim. Outside: the dark water reflected. Drawn in the world, so the seabed and anything in the water
   stand in front of it. */
const SWS119 = { prog: null, buf: null, n: 0 };
function sw119SurfProg() { if (SWS119.prog) return SWS119.prog;
  SWS119.prog = mkProg(`attribute vec2 aQ;uniform mat4 uVP;uniform highp vec3 uC;uniform highp vec2 uO;uniform highp float uY,uR;varying highp vec3 vW;void main(){vec3 w=vec3(uO.x+aQ.x*uR,uY,uO.y+aQ.y*uR);vW=w;gl_Position=uVP*vec4(w,1.);}`,
  `precision mediump float;varying highp vec3 vW;uniform highp vec3 uC;uniform vec3 uSky,uHor,uDeep,uFog,uSunD;uniform float uT,uDay,uFn,uFf,uMode;uniform highp vec2 uO;
  void main(){vec3 d=normalize(vW-uC);vec2 p=vW.xz;
  float a=sin(p.x*3.1+uT*1.6+sin(p.y*2.3+uT*1.1))*sin(p.y*2.7-uT*1.4+sin(p.x*1.9+uT*.8));float b=sin(p.x*6.3-uT*2.4+p.y*4.1)*sin(p.y*5.7+uT*2.1-p.x*2.3);float c=sin(p.x*13.+uT*3.7)*sin(p.y*11.-uT*3.1);
  vec3 n=normalize(vec3(a*.03+b*.018+c*.01,1.,b*.03-a*.014+c*.01));
  if(uMode>.5){vec3 V=-d;float fr=pow(1.-max(dot(V,n),0.),3.);vec3 col=mix(vec3(.05,.19,.21),uHor*.85,.08+.55*fr);vec3 Hh=normalize(V+uSunD);float sp=pow(max(dot(n,Hh),0.),220.)*3.*uDay+pow(max(dot(n,Hh),0.),30.)*.12*uDay;col+=vec3(1.,.97,.88)*sp;
  float r=length(vW.xz-uO);float a=(.3+.4*fr)*(1.-smoothstep(1.6,3.4,r));gl_FragColor=vec4(col*a+vec3(1.,.97,.88)*sp*.4*a,a);return;}
  float ci=clamp(dot(d,n),0.,1.);float st=1.333*sqrt(max(0.,1.-ci*ci));
  float win=1.-smoothstep(.965,1.,st);float rim=smoothstep(.86,.985,st)*(1.-smoothstep(.985,1.01,st));
  vec3 rd=vec3(d.x-n.x*ci,0.,d.z-n.z*ci)*1.333;rd.y=sqrt(max(0.,1.-dot(rd.xz,rd.xz)));
  float sun=pow(max(dot(rd,uSunD),0.),60.)*1.6+pow(max(dot(rd,uSunD),0.),6.)*.25;
  vec3 sky=mix(uHor,uSky,rd.y*rd.y)*(.95+.25*rd.y)*(.55+.45*uDay)+vec3(1.,.97,.88)*sun*uDay;
  float cr=pow(1.-abs(sin((a+b*.6)*2.3)),10.)*(.6+.4*b);float fl=.86+.1*a+.06*b+.28*cr;vec3 col=mix(uDeep*(.55+.2*fl+.25*cr*.4),sky*fl,win)+vec3(.9,1.,.95)*rim*.45*uDay;
  float dist=length(vW-uC);float f=clamp((dist-uFn)/(uFf-uFn),0.,1.);col=mix(col,uFog,f*f*(3.-2.*f));
  gl_FragColor=vec4(col,1.);}`);
  const N = 48, V = []; const cell = 2 / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x0 = -1 + i * cell, z0 = -1 + j * cell, x1 = x0 + cell, z1 = z0 + cell; V.push(x0, z0, x1, z0, x1, z1, x0, z0, x1, z1, x0, z1); }
  SWS119.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SWS119.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); SWS119.n = V.length / 2; return SWS119.prog; }
function sw119SurfDraw() {
  if (!P.headWater || bmOn || IN.on || !running) return; const y = SW119.surf ?? sw119Surface(camEx, camEy, camEz); if (y == null || y < camEy) return;
  const pr = sw119SurfProg(); const sk = typeof skyState === 'function' ? skyState() : null; const day = Math.max(.05, sk ? sk.day ?? 1 : 1);
  const k = .3 + .7 * day, fog = [.09 * k, .28 * k, .46 * k], sc = sk && sk.sc ? sk.sc : [.6, .75, .95];
  let sd = [.4, .8, -.45]; try { if (typeof sunDir === 'function') sd = sunDir(); } catch (_) {} const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1;
  gl.useProgram(pr.p); const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
  const loc = pr.a.aQ; enableAttrs(loc); gl.bindBuffer(gl.ARRAY_BUFFER, SWS119.buf); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uC, camEx, camEy, camEz); gl.uniform2f(pr.u.uO, camEx, camEz); gl.uniform1f(pr.u.uMode, 0); gl.uniform1f(pr.u.uY, y - .02); gl.uniform1f(pr.u.uR, 70); gl.uniform1f(pr.u.uT, SW119.t); gl.uniform1f(pr.u.uDay, day);
  const top = sk && sk.top ? sk.top : [.3, .6, 1], hor = sk && sk.hor ? sk.hor : [.7, .84, .95]; gl.uniform3f(pr.u.uSky, Math.min(1, top[0] * 1.1 + .1), Math.min(1, top[1] * 1.1 + .1), Math.min(1.05, top[2])); gl.uniform3f(pr.u.uHor, Math.min(1, hor[0] * 1.12), Math.min(1, hor[1] * 1.12), Math.min(1, hor[2] * 1.08)); gl.uniform3f(pr.u.uDeep, .05 * k, .2 * k, .3 * k); gl.uniform3f(pr.u.uFog, fog[0], fog[1], fog[2]); gl.uniform3f(pr.u.uSunD, sd[0] / sl, Math.abs(sd[1]) / sl, sd[2] / sl);
  gl.uniform1f(pr.u.uFn, .5); gl.uniform1f(pr.u.uFf, 24);
  gl.drawArrays(gl.TRIANGLES, 0, SWS119.n); if (wasB) gl.enable(gl.BLEND); if (wasC) gl.enable(gl.CULL_FACE); }

/* the water over a swimmer seen from above: drawn after the body (which the game draws late), so what is under the surface is
   seen through rippled, glinting water, and what is above it is not */
function sw119FilmDraw() {
  const y = SW119.surf; if (y == null || camEy < y || !SW119.swim && !(HH.wading16?.on && HH.wading16.depth() > .03)) return; const pr = sw119SurfProg(); const sk = typeof skyState === 'function' ? skyState() : null; const day = Math.max(.05, sk ? sk.day ?? 1 : 1);
  let sd = [.4, .8, -.45]; try { if (typeof sunDir === 'function') sd = sunDir(); } catch (_) {} const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1; const hor = sk && sk.hor ? sk.hor : [.7, .84, .95];
  gl.useProgram(pr.p); const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
  const loc = pr.a.aQ; enableAttrs(loc); gl.bindBuffer(gl.ARRAY_BUFFER, SWS119.buf); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uC, camEx, camEy, camEz); gl.uniform2f(pr.u.uO, P.x, P.z); gl.uniform1f(pr.u.uMode, 1); gl.uniform1f(pr.u.uY, y + .01); gl.uniform1f(pr.u.uR, 3.6); gl.uniform1f(pr.u.uT, SW119.t); gl.uniform1f(pr.u.uDay, day);
  gl.uniform3f(pr.u.uHor, hor[0], hor[1], hor[2]); gl.uniform3f(pr.u.uSunD, sd[0] / sl, Math.abs(sd[1]) / sl, sd[2] / sl);
  gl.drawArrays(gl.TRIANGLES, 0, SWS119.n); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!wasB) gl.disable(gl.BLEND); if (wasC) gl.enable(gl.CULL_FACE); }

HH.on('drawAmbient:after', function () { try { sw119SurfDraw(); } catch (e) { SWS119.err = String(e && e.message || e); } }, { id: 'swim119:surface', owner: 'claudeA', order: 30 });

/* ---------- 8. the readout: breath as bubbles, and health, while you are in the water ---------- */
function sw119UI() {
  let el = SW119.ui; if (!el) { const st = document.createElement('style'); st.textContent = '#sw119{position:fixed;z-index:9;left:50%;top:calc(env(safe-area-inset-top) + 54px);transform:translateX(-50%);padding:7px 12px 8px;border:1px solid #b9a77d;border-radius:12px;background:#1d2a2bdd;color:#f0e5ca;font:700 11px system-ui;letter-spacing:.06em;display:none;gap:6px;flex-direction:column;align-items:center;pointer-events:none;transition:opacity .4s}'
      + '#sw119 .row{display:flex;align-items:center;gap:8px}#sw119 .lb{width:46px;text-align:right;opacity:.85}#sw119 .bb{display:flex;gap:3px}#sw119 .bb i{width:13px;height:13px;border-radius:50%;border:1.5px solid #e9f3ef;background:radial-gradient(circle at 35% 32%,#fff 0 18%,#bfe5e9 22%,#6fb3c1 70%);box-shadow:0 0 0 1px #0006;transition:transform .25s,opacity .25s}'
      + '#sw119 .bb i.e{background:none;opacity:.35;transform:scale(.55)}#sw119 .bb i.h{background:radial-gradient(circle at 35% 32%,#fff 0 18%,#bfe5e9 22%,#6fb3c1 70%);opacity:.75;transform:scale(.8)}#sw119 .hb{width:146px;height:9px;border-radius:5px;background:#0007;border:1px solid #e9f3ef55;overflow:hidden}#sw119 .hb u{display:block;height:100%;background:linear-gradient(#e2574a,#a3291f);transition:width .3s}'
      + '#sw119.low .bb{animation:sw119p .6s infinite alternate}#sw119.drown{border-color:#e2574a}@keyframes sw119p{to{transform:scale(1.06)}}body.tv #sw119,body.inside #sw119{display:none!important}';
    document.head.appendChild(st); el = SW119.ui = document.createElement('div'); el.id = 'sw119'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="row"><span class="lb">BREATH</span><span class="bb">' + '<i></i>'.repeat(10) + '</span></div><div class="row"><span class="lb">HEALTH</span><span class="hb"><u></u></span></div>'; document.body.appendChild(el); }
  const show = running && !IN.on && !bmOn && !inMenu && (SW119.swim || P.headWater || SW119.o2 < 99.5) && !(typeof CAS !== 'undefined' && CAS.on);
  el.style.display = show ? 'flex' : 'none'; if (!show) return;
  const n = SW119.o2 / 10, B = el.querySelectorAll('.bb i'); B.forEach((b, i) => { b.className = i + 1 <= n ? '' : i < n ? 'h' : 'e'; });
  el.querySelector('.hb u').style.width = Math.max(0, Math.min(100, P.hp)) + '%';
  el.classList.toggle('low', SW119.o2 < 30 && SW119.under > 0); el.classList.toggle('drown', SW119.o2 <= 0 && SW119.under > 0);
}

/* ---------- 9. controls: RISE and DIVE on the touch screen, controller B held to dive, keys C / Ctrl ---------- */
function sw119Controls() {
  const j = document.getElementById('bJump'), d = document.getElementById('bDown'); if (!j || !d) return;
  const on = SW119.swim && running && !IN.on && !bmOn;
  if (on !== SW119.btnOn) { SW119.btnOn = on; j.textContent = on ? 'RISE' : 'JUMP'; d.textContent = on ? 'DIVE' : 'DOWN'; d.classList.toggle('hidden', !on && !P.flying); }
  try { const g = typeof padGet === 'function' ? padGet() : null; SW119.padB = !!(on && g && g.buttons && g.buttons[1] && g.buttons[1].pressed); } catch (_) { SW119.padB = false; }
}
/* controller B crouches on land; in the water it is dive, so the crouch toggle stands aside */
{ const _cr = crouch111; crouch111 = function (on) { if (SW119.swim && on) return; return _cr.apply(this, arguments); }; }
{ const _uf = updateFlyUI; updateFlyUI = function () { const r = _uf.apply(this, arguments); if (SW119.swim) { const d = document.getElementById('bDown'); if (d) d.classList.remove('hidden'); } return r; }; }

/* ---------- 10. the swimming body (third person and anyone watching) and the arms in first person ---------- */
HH.on('poseBones:pose', function (A, D, dn, o) {
  if (!o || !o.player63 || o.armsOnly63 || o.viewmodel63 || !SW119.swim || o.fight) return;
  const ph = SW119.ph * Math.PI * 2, m = SW119.mode, t = SW119.t;
  /* body angle: upright treading water, flat for strokes, along the swim direction under water */
  const vh = Math.hypot(P.vx, P.vz), ang = Math.atan2(P.vy, Math.max(.2, vh));
  const target = m === 'tread' ? -.18 : m === 'breast' || m === 'crawl' ? -1.45 : -Math.PI / 2 - Math.max(-1.1, Math.min(1.1, ang)) * .9 + (SW119.duck > 0 ? -.8 : 0);
  const pdt = Math.min(.25, Math.max(0, t - (SW119.poseT ?? t))); SW119.poseT = t; SW119.pitchB += (target - SW119.pitchB) * Math.min(1, 6 * pdt); /* the whole body tilts in poseBones below; here the hips stay level */
  A.T1[0] = m === 'breast' ? .25 + .1 * Math.sin(ph) : 0; A.H1[0] = m === 'tread' ? 0 : m === 'breast' || m === 'crawl' ? -.55 : -.15;
  if (m === 'tread') { const a = Math.sin(t * 3.4); A.la = .55 + a * .25; A.ra = .55 - a * .25; A.lz = -.9 + a * .2; A.rz = .9 + a * .2; A.lf = A.rf = .5; A.legs = [Math.sin(t * 2.6) * .4 - .2, -.6, -Math.sin(t * 2.6) * .4 - .2, -.6]; }
  else if (m === 'crawl') { /* front crawl: each arm a full circle, entering ahead, pulling under, recovering over the back with a high elbow; the head turns to breathe as the right arm recovers, every second stroke */
    const arm = (u, side) => { const a = Math.PI * (1 - 2 * u); const rec = u > .5 ? Math.sin((u - .5) * 2 * Math.PI) : 0; return [a, (side < 0 ? -1 : 1) * (.18 + .55 * rec), .15 + 1.3 * rec]; };
    const uL = SW119.ph, uR = (SW119.ph + .5) % 1; const L = arm(uL, -1), R = arm(uR, 1);
    A.la = L[0]; A.lz = L[1]; A.lf = L[2]; A.ra = R[0]; A.rz = R[1]; A.rf = R[2];
    const br = (SW119.cyc || 0) % 2 === 0 ? Math.max(0, Math.sin((uR - .45) * 2 * Math.PI)) : 0; A.H1[1] = .95 * br; A.H1[0] = -.45; A.T1[1] = Math.sin(ph) * .22; A.P0[3] = Math.sin(ph) * .25;
    const k = Math.sin(ph * 3); A.legs = [k * .32, -.12 - .1 * Math.max(0, k), -k * .32, -.12 - .1 * Math.max(0, -k)]; A.kl = -.25 - .25 * Math.max(0, k); A.kr = -.25 - .25 * Math.max(0, -k); }
  else if (m === 'dolphin') { const w = Math.sin(ph); A.la = A.ra = 2.9; A.lz = -.1; A.rz = .1; A.lf = A.rf = 0; A.legs = [w * .45, -.25 - .2 * w, w * .45, -.25 - .2 * w]; }
  else { /* breaststroke: glide, out and round, hands in under the chin, shoot forward; frog kick behind */
    const u = SW119.ph; const pull = sw119Smooth(.05, .45, u) * (1 - sw119Smooth(.55, .75, u)), tuck = sw119Smooth(.45, .62, u) * (1 - sw119Smooth(.72, .92, u));
    A.la = A.ra = 2.85 - pull * 1.1 - tuck * 1.2; A.lz = -(.15 + pull * 1.05 - tuck * .6); A.rz = -A.lz; A.lf = A.rf = .1 + pull * .6 + tuck * 1.5;
    const kick = sw119Smooth(.5, .7, u) * (1 - sw119Smooth(.78, 1, u)); A.legs = [-.15 - kick * .9, -.2 - kick * 1.5, -.15 - kick * .9, -.2 - kick * 1.5]; A.kl = A.kr = -kick * 1.8; }
}, { id: 'swim119:pose', owner: 'claudeA', order: 900 });

{ const _vm = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!SW119.swim || bmOn || IN.on || !running || S.viewmodel === false || (typeof CB !== 'undefined' && (CB.lock || CB.swing || CB.grap)) || (typeof thirdPerson63 === 'function' && thirdPerson63() && CAMERA63.dist >= .55)) { const r = _vm.apply(this, arguments); if (SW119.swim && typeof thirdPerson63 === 'function' && thirdPerson63()) { try { sw119FilmDraw(); } catch (e) { SWS119.err = String(e && e.message || e); } } return r; }
    try { sw119Arms(vb, sk, amb, fogCol); } catch (_) {} }; }
function sw119Arms(vb, sk, amb, fogCol) {
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, sk.sc); gl.uniform1f(progE.u.uSkyLevel, sk.lvl); gl.uniform1f(progE.u.uAmb, amb);
  gl.uniform1f(progE.u.uSunF, P.headWater ? .55 : 1); gl.uniform1f(progE.u.uBL, 0); setFogU(progE, 200, 400, fogCol);
  const skin = skinCol(playerDNA()), sleeve = [.42, .32, .22], cuff = [.3, .22, .15]; const u = SW119.ph, m = SW119.mode, t = SW119.t, wet = P.headWater ? [.75, .88, .95] : [1, 1, 1];
  const sk2 = [skin[0] * wet[0], skin[1] * wet[1], skin[2] * wet[2]], sl2 = [sleeve[0] * wet[0], sleeve[1] * wet[1], sleeve[2] * wet[2]];
  for (const side of [-1, 1]) { let h, el;
    if (m === 'tread') { const a = t * 3.4 + (side > 0 ? Math.PI : 0); h = [side * (.26 + .06 * Math.cos(a)), -.34 + .03 * Math.sin(a), .36 + .05 * Math.sin(a)]; el = [side * .1, -.12, -.24]; }
    else if (m === 'crawl') { const a = (u + (side > 0 ? .5 : 0)) % 1; if (a > .55) continue; const k = a / .55; h = [side * (.14 - .02 * k), -.04 - .5 * k, .62 - .5 * k]; el = [side * .12, .05 - .1 * k, -.26]; }
    else { const pull = sw119Smooth(.05, .45, u) * (1 - sw119Smooth(.55, .75, u)), tuck = sw119Smooth(.45, .62, u) * (1 - sw119Smooth(.72, .92, u));
      const glide = [side * .05, -.12, .64], out = [side * .36, -.16, .48], under = [side * .08, -.3, .26];
      h = glide.map((g, i) => g + (out[i] - g) * pull + (under[i] - g) * tuck); el = [side * (.06 + .1 * pull), -.08 - .08 * tuck, -.26 + .06 * tuck]; }
    vmArm(h, side, el, sk2, sl2, cuff, vb);
    try { const G = { p: h, R: vmEuler(-.2 - .3 * (m === 'tread' ? 1 : 0), side * (.35 - .3 * (m === 'breast' || m === 'under' ? sw119Smooth(.05, .45, u) : 0)), side * -1.2) }; vmHand105(G, side, sk2, vb); } catch (_) {} }
}

/* tilt the whole body round the hips (the rig does not hang the torso off the pelvis, so the pelvis angle alone only bends the hips) */
const SWB119 = { R: new Float32Array(16), O: new Float32Array(16) };
{ const _pb = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) {
    if (o && o.player63 && !o.armsOnly63 && !o.viewmodel63 && SW119.swim && !o.fight && base && D) { try {
      const th = SW119.pitchB, hp = (D.legLen || .9), R = SWB119.R; hTRS(R, 0, 0, 0, th, 0, 0);
      const lift = Math.min(1, Math.abs(th) / 1.3) * (SW119.mode === 'breast' || SW119.mode === 'crawl' ? .42 : .15);
      R[12] = -R[4] * hp; R[13] = hp - R[5] * hp + lift; R[14] = -R[6] * hp; hMul(SWB119.O, base, R); base.set(SWB119.O); } catch (_) {} }
    return _pb.apply(this, arguments); }; }

/* a tool is put away while you swim (it is still in your bag and comes back when you stand) */
{ if (typeof handTool63 === 'function') { const _ht = handTool63; handTool63 = function () { if (SW119.swim) return; return _ht.apply(this, arguments); }; } }

/* ---------- 11. ticking, saving, resetting ---------- */
HH.on('drawAmbient:after', function () { try { const dt = Math.min(.05, Math.max(0, performance.now() / 1000 - (SW119.lastT || 0))); SW119.lastT = performance.now() / 1000; sw119Particles(dt); sw119Surf2(dt); sw119Controls(); sw119UI(); } catch (_) {} }, { id: 'swim119:tick', owner: 'claudeA', order: 40 });
{ const _r = render; render = function () { const r = _r.apply(this, arguments); try { sw119Overlay(); } catch (_) {} return r; }; }
HH.on('startGame:before', function () { Object.assign(SW119, { o2: 100, under: 0, swim: false, wade: false, bub: [], snow: [], duck: 0, drownT: 0, gaspT: 0, warned: 0, haul: 0 }); }, { id: 'swim119:reset', owner: 'claudeA', order: 40 });
window.SWIM119 = { state: () => ({ swim: SW119.swim, mode: SW119.mode, o2: +SW119.o2.toFixed(1), s: +(SW119.s || 0).toFixed(2), surf: SW119.surf, y: +P.y.toFixed(2), vy: +P.vy.toFixed(2), head: P.headWater, hp: +P.hp.toFixed(1), stam: +P.stam.toFixed(1) }) };
/* ===================== [SWIM v119] END ===================== */

/* ===================== [GROUND v119] BEGIN · claudeA · sand, lava, picón, basalt and grass, placed as on the real islands =====================
   Jessie (26 Nov): research Canary grass and sand and make the world replicate them; black basalt sand, golden dunes, picón and
   lava, grass by climate that changes with the seasons; placed like the real islands; footprints and walking speed. From her
   photos (Playa Jardín, El Julan, La Dehesa, Nisdafe, Maspalomas, picón at El Cuervo, Malpaís de la Corona, Güímar, Caldera
   Blanca, the sea arch and pebble shore) and her underwater photos.
   Placement (north is -z, east +x; the trade wind comes from the north-east):
   - beaches: black basalt sand on the windward north and west coasts, golden sand on the sheltered south-east, rounded basalt
     pebbles (callaos) where the shore is steep or a ravine comes down; golden dunes behind the south-east beach.
   - lava: two fresh flows (malpaís) run from cinder cones on the dry south-west slopes down to the sea, one ending in rope lava
     (pahoehoe); the cones and the high dry ground are picón (black and rust cinder).
   - rock: basalt where the ground is steep; cliff faces show columnar joints and the red baked layers between flows.
   - grass: green where the trade-wind cloud reaches (north-east), golden straw on the dry south; the dry side greens with the
     winter rains and burns gold through summer.
   - seabed: pale sand with ripple marks, basalt reef with algae, seagrass (sebadal) on the sheltered south-east bottoms.
   Everything under the surface is lit by moving caustics and loses its red with depth (red is mostly gone by about 10 m).
   How it is drawn: a material map (three small textures) and an extra ground() in the terrain shader, re-linked in place the
   same way [LIGHT v116] does it. Detail fades with distance and with the Quality setting. */
const G119 = { miss: [], key: '', A: null, B: null, C: null, tex: [], on: true, err: null, linked: false, flows: [], cones: [], walk: 1 };
const G119U = [10, 11, 12];

/* ---------- 1. the seabed: one sand surface (the old random dirt top made a checkerboard down there) ---------- */
{ const _gen = generate; generate = function (seed) { const r = _gen.apply(this, arguments); try { for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const h = terrainHeights[x + z * SX]; if (h < SEA - 1 && h >= 0) { const i = IDX(x, h, z); if (world[i] === DIRT) world[i] = SAND; } } } catch (_) {} G119.key = ''; return r; }; }

/* ---------- 2. the material map ---------- */
function g119Noise(x, z, s) { return vn82(x * s, 3.3, z * s); }
function g119Dist(isLand) { /* chessboard-ish distance from every cell to the nearest cell of the other kind, up to 18 */
  const N = SX * SZ, D = new Uint8Array(N).fill(255), q = new Int32Array(N); let h0 = 0, t = 0;
  for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const i = x + z * SX, land = terrainHeights[i] > SEA; if (land !== isLand) { D[i] = 0; q[t++] = i; } }
  while (h0 < t) { const i = q[h0++], d = D[i]; if (d >= 18) continue; const x = i % SX, z = (i / SX) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= SX || nz >= SZ) continue; const j = nx + nz * SX; if (D[j] > d + 1) { D[j] = d + 1; q[t++] = j; } } }
  return D; }
function g119Flows(I) { /* fresh lava: from cinder cones on the dry south-west slopes, down the steepest way to the sea */
  const r = rng90(SEED * 7 + 1191), out = [], cones = [], cand = [];
  for (let z = 6; z < SZ - 6; z += 3) for (let x = 6; x < SX - 6; x += 3) { const h = terrainHeights[x + z * SX]; if (!(h > SEA + 6 && h < SY)) continue; const ox = (x - I.cx) / I.r, oz = (z - I.cz) / I.r; const sw = -ox * .7071 + oz * .7071; if (sw < .2) continue; const rh = relH119(x, z); if (rh < .3) continue; cand.push([x, z, rh + sw * .6 + r() * .3]); }
  cand.sort((a, b) => b[2] - a[2]);
  const trace = (x, z) => { const path = [[x, z]]; const seen = new Set();
    for (let s = 0; s < 420; s++) { const h = terrainHeights[x + z * SX]; if (!(h > SEA)) break; seen.add(x + z * SX); let best = null, bh = h + .6;
      for (let rr = 1; rr <= 3 && !best; rr++) for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) { const nx = x + dx, nz = z + dz; if (nx < 2 || nz < 2 || nx >= SX - 2 || nz >= SZ - 2) continue; const j = nx + nz * SX; if (seen.has(j)) continue; const nh = terrainHeights[j] + (r() - .5) * .9 + Math.hypot(dx, dz) * .05; if (nh < bh) { bh = nh; best = [nx, nz]; } }
      if (!best) break; x = best[0]; z = best[1]; path.push([x, z]); }
    const end = path[path.length - 1]; return { path, sea: !(terrainHeights[end[0] + end[1] * SX] > SEA + 1) }; };
  for (const c of cand) { if (out.length >= 3) break; if (cones.some(k => Math.hypot(k[0] - c[0], k[1] - c[1]) < SX * .14)) continue; const t = trace(c[0], c[1]); if (t.path.length < 28 || !t.sea) continue; cones.push([c[0], c[1]]); out.push({ path: t.path, rope: out.length === 1 }); }
  G119.cones = cones; return out; }
// Low shelves in the lee of the island, where the swell dies down (055zzd swell, 055zzzb surf). They used to be drawn as pale
// shell sand; every beach is black now (Jessie, 23 Dec 2026: "Remember it's black sand"), so this is only how calm the water is.
// C.b packs it above byte 128 and the seabed's weed below, which never meet.
function shelf119(se,h,rock,stone,lava,distance){
  if(rock||stone>.5||lava>.1||h<SEA-5||h>SEA+2||distance>7)return 0;
  return Math.max(0,Math.min(1,(se-.12)*2.15))*Math.min(1,(h-SEA+6)/3,(8-distance)/3);
}
function lee119(x,z){
  if(!G119.C||x<0||x>=SX||z<0||z>=SZ)return 0;
  return Math.max(0,(G119.C[(Math.floor(x)+Math.floor(z)*SX)*4+2]-128)/127);
}
function g119Build() {
  const I = isl119(), N = SX * SZ; const A = new Uint8Array(N * 4), B = new Uint8Array(N * 4), C = new Uint8Array(N * 4);
  const toSea = g119Dist(true), toLand = g119Dist(false); const flows = G119.flows = g119Flows(I);
  const lava = new Float32Array(N), rope = new Float32Array(N), pic = new Float32Array(N), fdir = new Float32Array(N).fill(-1);
  for (const fl of flows) { const L = fl.path.length; for (let k = 0; k < L; k++) { const [px, pz] = fl.path[k], u = k / Math.max(1, L - 1), nx2 = fl.path[Math.min(L - 1, k + 3)], ang = Math.atan2(nx2[1] - pz, nx2[0] - px), rad = 1.6 + u * 4.2 + (u > .8 ? (u - .8) * 14 : 0);
      for (let dz = -Math.ceil(rad) - 1; dz <= Math.ceil(rad) + 1; dz++) for (let dx = -Math.ceil(rad) - 1; dx <= Math.ceil(rad) + 1; dx++) { const x = px + dx, z = pz + dz; if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const d = Math.hypot(dx, dz) / (rad * (.8 + .45 * g119Noise(x, z, .35))); if (d > 1) continue; const i = x + z * SX, w = Math.min(1, (1 - d) * 2.4);
        lava[i] = Math.max(lava[i], w); if (fl.rope && u > .45) rope[i] = Math.max(rope[i], w); if (w > .3) fdir[i] = (ang / 6.2832 + 1) % 1; } } }
  for (const [cx, cz] of G119.cones) for (let dz = -13; dz <= 13; dz++) for (let dx = -13; dx <= 13; dx++) { const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const d = Math.hypot(dx, dz) / (11 * (.8 + .4 * g119Noise(x, z, .2))); if (d < 1) pic[x + z * SX] = Math.max(pic[x + z * SX], Math.min(1, (1 - d) * 2)); }
  let heirFields = []; try { const cp = typeof cropPlan119 === 'function' ? cropPlan119() : null; if (cp) heirFields = (cp.fields || cp).filter(f => f && (f.kind === 'vine' || f.kind === 'onion')); } catch (_) {}
  const clampB = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const i = x + z * SX, h = terrainHeights[i], o = i * 4; const ox = (x - I.cx) / I.r, oz = (z - I.cz) / I.r, ol = Math.hypot(ox, oz) || 1;
    const se = (ox * .7071 + oz * .7071) / ol + (g119Noise(x, z, .05) - .5) * .5; const n1 = g119Noise(x, z, .09), n2 = g119Noise(x + 50, z, .23);
    let bs = 0, gs = 0, pc = 0, lv = 0, rk = 0, sg = 0, pb = 0, wet = .5, rp = 0, en = 0, alg = 0;
    if (h > SEA && h < SY) { /* land */
      const Z = zone119(x, z); wet = Z.wet; const sl = slope119(x, z), ds = toSea[i];
      if (h <= SEA + 2 && ds <= 4) { const w = Math.min(1, (4.5 - ds) / 3); const steep = sl >= 2 || Z.ravine || (se < -.1 && n2 > .74); if (steep) pb = w; else { bs = w; if (ds >= 3 || n2 > .64 || (se > .18 && n1 > .55)) pb = w * .9; } } /* v1.12.5: the exposed coast is black sand and callao (rounded basalt stones); the gold sand of Las Teresitas was shipped from the Sahara in 1973 */
      /* v1.12.5: no gold dunes; see above */
      lv = lava[i]; rp = rope[i]; pc = Math.max(pic[i], Z.alt > 1150 && Z.wet < .46 && n1 > .55 ? Math.min(1, (n1 - .55) * 5) : 0) * (1 - lv);
      rk = Z.cliff || sl >= 3 ? 1 : sl >= 2 ? .55 : Z.ridge && Z.wet < .45 ? .35 : 0; rk *= 1 - lv;
      { const q16 = HH.herShore16?.look?.(x, z, h); if (q16 === 1) { pb = pc = lv = rk = 0; bs = 1; } else if (q16) { wet += (.95 - wet) * q16; rk *= 1 - .8 * q16; pc *= 1 - q16; lv *= 1 - q16; pb *= 1 - q16; } }   /* Lisuna's bay: clean black sand, and green over it (055zzzzzzzm) */
      for (const f of heirFields) { const fx = f.x ?? f.cx, fz = f.z ?? f.cz; if (fx == null || Math.abs(x - fx) > 3 || Math.abs(z - fz) > 3) continue; const d = Math.hypot(x + .5 - fx, z + .5 - fz); if (d < 2.4) en = Math.max(en, Math.min(1, (2.4 - d) / 1.2)); }
    } else if (h >= 0) { /* seabed */
      const dl = toLand[i], depth = SEA - h; let sl = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = Math.min(SX - 1, Math.max(0, x + dx)), nz = Math.min(SZ - 1, Math.max(0, z + dz)); sl = Math.max(sl, Math.abs(terrainHeights[nx + nz * SX] - h)); }
      rk = sl >= 2 || (dl <= 6 && n2 > .6) || (se < 0 && dl <= 3 && n1 > .45) ? 1 : 0; alg = rk ? Math.max(0, 1 - depth / 12) : 0;
      if (!rk && se > .05 && depth >= 2 && depth <= 9 && n1 > .38) sg = Math.min(1, (n1 - .38) * 4);
      if (se < .18 && dl <= 4) bs = Math.min(1, (5 - dl) / 4) * (1 - rk);
      wet = .5;
    }
    if (h >= 0 && h < SY) try { if (get(x, h, z) === SAND) gs = 1; } catch (_) {} /* v1.12: A.g is where the top block is sand (the waterline row included), so the shader blends sand into grass smoothly instead of switching on the block edge */
    A[o] = clampB(bs); A[o + 1] = clampB(gs); A[o + 2] = clampB(pc); A[o + 3] = clampB(lv);
    B[o] = clampB(rk); B[o + 1] = clampB(sg); B[o + 2] = clampB(pb); B[o + 3] = clampB(wet);
    C[o] = clampB(rp); C[o + 1] = clampB(en); const lee=shelf119(se,h,rk,pb,lv,h>SEA?toSea[i]:toLand[i]);
    C[o + 2] = 128+Math.round(lee*127-alg*128); C[o + 3] = clampB(fdir[i] >= 0 ? fdir[i] : n2); }
  /* B.g is how much seagrass there is, under water; on land it was always nothing, and carries how thick the needles lie: under a pine and a little beyond its crown, more on the side the trade wind blows to (HH.shoreTrees16.needles) */
  G119.A = A; G119.B = B; G119.C = C; try { if (HH.shoreTrees16 && HH.shoreTrees16.needles) HH.shoreTrees16.needles(B, SX, SZ); } catch (e) { G119.err = 'needles: ' + (e && e.message || e); } { const K = G119.rk0 = new Uint8Array(N); for (let i = 0; i < N; i++) K[i] = B[i * 4]; } try { HH.underBank16?.paint?.(false); } catch (e) { G119.err = 'bed paint: ' + (e && e.message || e); }   /* round a house rock is only where the land as drawn is steep (055zzzzzzzs) */
  const up = (k, data) => { let t = G119.tex[k]; if (!t) t = G119.tex[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + G119U[k]); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SX, SZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  G119.up = up; up(0, A); up(1, B); up(2, C); gl.activeTexture(gl.TEXTURE0);
  try { MAP8.terr = null; MM111.terr = null; } catch (_) {} /* the maps paint the shore from this (045) */
}
function g119At(x, z) { if (!G119.A) return null; const X = Math.max(0, Math.min(SX - 1, Math.floor(x))), Z = Math.max(0, Math.min(SZ - 1, Math.floor(z))), o = (X + Z * SX) * 4, A = G119.A, B = G119.B, C = G119.C;
  return { black: A[o] / 255, sand: A[o + 1] / 255, lee: Math.max(0,(C[o+2]-128)/127), gold: 0, picon: A[o + 2] / 255, lava: A[o + 3] / 255, rock: B[o] / 255, grass: B[o + 1] / 255, pebble: B[o + 2] / 255, wet: B[o + 3] / 255, rope: C[o] / 255, field: C[o + 1] / 255 }; }

/* ---------- 3. the shader ---------- */
const G119GLSL = (W) => surf16Lib() + `
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define G9Q highp
#else
#define G9Q mediump
#endif
uniform sampler2D uG9A,uG9B,uG9C;uniform G9Q float uG9T;uniform float uG9Dry,uG9Sea,uG9Day,uG9On,uG9Det,uG9Wn,uG9Gold;uniform vec2 uG9Wd;uniform G9Q vec2 uG9I;
${W === "vP" ? "const vec3 L116Ld=vec3(.4,.8,-.45),uL116C=vec3(1.);const float L116S=1.;" : ""}
G9Q float g9h(G9Q vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float g9n(G9Q vec2 p){G9Q vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g9h(i),g9h(i+vec2(1.,0.)),f.x),mix(g9h(i+vec2(0.,1.)),g9h(i+vec2(1.,1.)),f.x),f.y);}
float g9f(G9Q vec2 p){return g9n(p)*.55+g9n(p*2.13+3.1)*.3+g9n(p*4.7+7.3)*.15;}
vec3 g9v(G9Q vec2 p){G9Q vec2 i=floor(p);vec2 f=fract(p);float d1=8.,d2=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(g9h(i+g),g9h(i+g+19.7));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=g9h(i+g+7.1);}else if(d<d2)d2=d;}return vec3(d1,d2-d1,id);}
float g9line(float v,float w){return 1.-smoothstep(0.,w,abs(v));}
/* a small slope in the ground, lit against the flat ground beside it (first-order Lambert): a low sun draws every ripple and
   clod, noon hardly any. In the shade only the sky is left, so it fades there */
float g9lit(vec2 g){return 1.+clamp(dot(g,L116Ld.xz)/max(L116Ld.y,.26),-.8,1.25)*(.18+.82*L116S)*clamp(dot(uL116C,vec3(.42)),.0,1.);}
/* black volcanic sand (Jessie, 23 Dec 2026: every beach). [S] Basalt crumbs, pyroxene, a little olivine and magnetite,
   0.25 to 0.4 mm. Charcoal when dry, near black when wet; trodden lumps, the wind's ripples where it lies dry, and a few
   grains that catch the sun close to. hi: 0 by the water, 1 up the beach */
vec3 g9black(G9Q vec3 w,float nr,float hi){vec4 s1=sfS(w.xz*.19),s2=sfS(w.zx*.83+.37);float big=g9n(w.xz*.21+4.);
 /* [S] the grains: basalt and its dark minerals, charcoal when they are dry (brief: #49443c), a warm or a cool grey in sheets a stride wide where the wind has sorted them */
 vec3 c=mix(vec3(.120,.115,.109),mix(vec3(.108,.104,.099),vec3(.146,.140,.132),smoothstep(.2,.8,big*.6+s1.a*.4))/* 31 Dec 2026: half as light as it was and no longer yellow; in the low sun it read as golden (Jessie), and nothing on this island is before 2026 */,hi);c*=(.70+.64*s1.b)*(.76+.50*s2.b)*mix(.84,1.,s1.a);
 vec2 g=(s1.rg*2.-1.)*mix(.12,.34,hi)+(s2.rg*2.-1.)*mix(.10,.24,hi)*nr;
 /* the wind's ripples: a hand from crest to crest, only in patches where the sand is dry and loose; the crests wander, fork and run out. Further off than nine metres they are finer than the eye */
 float rp=nr*hi*(1.-smoothstep(4.,9.,vD))*smoothstep(.50,.74,g9n(w.xz*.23+21.)+(s1.a-.8)*.4);
 if(rp>.01){vec2 wo=vec2(g9n(w.xz*.55)-.5,g9n(w.xz*.55+31.)-.5);float al=dot(w.xz,uG9Wd),ph=al*54.+wo.x*22.+(g9n(w.xz*2.3+3.)-.5)*5.;float cr=cos(ph)+.35*cos(ph*2.+.9),br=smoothstep(.16,.44,g9n(vec2(dot(w.xz,vec2(-uG9Wd.y,uG9Wd.x))*1.5+wo.y*2.,al*4.7)));g+=uG9Wd*cr*.15*rp*br;c*=1.-.06*rp*br*sin(ph);}
 /* how the low sun falls on it. In photographs of black beaches with the sun low the sand is even, with bumps a hand wide and short soft shadows; here whole patches a stride wide went from black to brown (1 Jan 2027). The broad slopes are in the ground itself already, so they count for a third here, and the small bumps do the work */
 vec4 s3=sfS(w.xz*1.35+.71);float nb=nr*(1.-smoothstep(5.,13.,vD));c*=mix(.84,1.12,s3.b*nb+.55*(1.-nb));
 c*=mix(1.,g9lit(g*.55+(s3.rg*2.-1.)*.30*nb*mix(.5,1.,hi)),.62);
 float nf=nr*(1.-smoothstep(1.6,5.,vD));if(nf>.01){G9Q vec2 gq=w.xz*190.,gi=floor(gq);float gr=g9h(gi);float dot1=step(.986,gr)*(1.-smoothstep(.1,.34,length(fract(gq)-.5)));c+=mix(vec3(.075,.078,.072),vec3(.075,.09,.04),step(.996,gr))*dot1*nf*(.25+.75*L116S)*(.3+.7*uG9Day);
  /* close to: no two grains alike. Most are black glass and basalt, some ochre, some red with rust, a few olive green (olivine) and pale (shell): pictures of the western beaches */
  float ns=1.-smoothstep(1.2,3.4,vD),g3=g9h(floor(w.xz*330.)*.37),g4=g9h(floor(w.xz*150.)*.61+7.);c*=1.+((g3-.5)*.66+(g4-.5)*.22)*ns;float g5=fract(g3*7.31+.17);c=mix(c,c*(g5>.955?vec3(1.62,1.34,1.02):g5>.91?vec3(1.42,1.02,.86):vec3(1.)),ns*.7);/* the coloured ones are as small as the rest (3 mm) and one in eleven: at 7 mm and one in eight it was gravel, and brown */}
 return c;}
/* the resort beach of 2026 (054i; docs/SHORE.md, "Pale sand"). [S] Las Teresitas, 1973: 270,000 tonnes shipped from the Sahara over black sand and stones. Read from pictures taken there: fine and even, pink beige when dry, orange brown when damp
   or in a low sun; nine grains in ten are clear or milky quartz, the rest amber with rust and a few black; the island's own dark sand comes up through it in smears, trodden all over, no dunes and no long ripples */
vec3 g9gold(G9Q vec3 w,float nr){vec4 s1=sfS(w.xz*.23),s2=sfS(w.zx*.91+.37);float hi=smoothstep(uG9Sea+.5,uG9Sea+1.6,w.y);vec3 c=mix(vec3(.37,.215,.125),mix(vec3(.40,.275,.215),vec3(.46,.322,.255),smoothstep(.25,.75,g9f(w.xz*.21))),hi);
 c*=(.82+.36*s1.b)*(.86+.28*s2.b);c=mix(c,c*vec3(.52,.55,.60),smoothstep(.60,.86,g9f(w.xz*vec2(.31,.47)+9.))*.45);c*=g9lit((s1.rg*2.-1.)*mix(.10,.30,hi)+(s2.rg*2.-1.)*mix(.08,.22,hi)*nr);
 float ns=nr*(1.-smoothstep(1.4,4.2,vD));if(ns>.01){float a=g9h(floor(w.xz*310.)*.37),b=g9h(floor(w.xz*170.)*.61+7.);c*=1.+((a-.5)*.44+(b-.5)*.30)*ns;c=mix(c,c*(b>.90?vec3(1.10,.74,.46):b<.035?vec3(.22,.22,.24):b>.80?vec3(1.22,1.24,1.26):vec3(1.)),ns*.8);}
 vec2 wp=vec2(-uG9Wd.y,uG9Wd.x);float st=g9n(vec2(dot(w.xz,uG9Wd)*1.6-uG9T*2.2,dot(w.xz,wp)*7.));c+=vec3(.10,.08,.06)*smoothstep(.66,.94,st)*uG9Wn*nr*hi;return c;}
/* picon: the cinders of the cones (1 Jan 2027; docs/research/PICON.md). [S] basalt lapilli, 2 to 64 mm, full of bubbles, dark; where they have rusted, red. Read from pictures taken on La Palma's young cones and on the Montana Roja of Tenerife:
   the black is charcoal and even, fine as gravel, with lumps of two to four centimetres in it, a few blue grey, now and then a rusty one; the red is a dull dark maroon, knobbly lumps with black gaps, some mauve, few ochre. The two
   meet as a mixture, lump by lump. Until then it was one size of cell, brick orange, each with a pale edge: a roof of broken tiles. tx: the rock picture, read outside of any branch */
vec3 g9picon(G9Q vec3 w,float nr,float red,vec4 tx){float big=g9f(w.xz*.23+5.),rd=clamp(red+(g9n(w.xz*.9)-.5)*.5,0.,1.);
 vec3 bed=mix(vec3(.036,.035,.035),vec3(.055,.028,.022),rd),mn=mix(bed,mix(vec3(.066,.064,.065),vec3(.142,.070,.055),rd),.60)*(.80+.40*big)*(.72+.56*tx.b);
 float n1=1.-smoothstep(9.,24.,vD);vec3 c=mix(mn,bed*(.8+.4*tx.b),n1*.85);
 for(int k=0;k<3;k++){float s=k==0?56.:k==1?23.:8.3,on=k==0?1.-smoothstep(3.,8.,vD):k==1?1.-smoothstep(9.,24.,vD):1.-smoothstep(26.,50.,vD);if(on<.01)continue;
  G9Q vec2 p=w.xz*s+(k==0?11.3:k==1?4.7:0.),i=floor(p);vec2 f=fract(p);float bd=9.,id=0.,ie=0.;vec2 bv=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float q=g9h(i+g+3.1),q2=g9h(i+g+27.3);if(k==2&&q2>.17)continue;if(k==1&&q2>.72)continue;
   vec2 d=f-g-vec2(g9h(i+g),g9h(i+g+19.7))*.66-.17;float an=q*6.28,ca=cos(an),sa=sin(an);vec2 e=vec2(d.x*ca+d.y*sa,(d.y*ca-d.x*sa)*(1.05+.45*q));
   float R=k==2?.27+1.1*q2:.36+.20*fract(q2*7.1),l=length(e)/R;l*=1.+.14*sin(e.x/R*4.+q*40.)+.10*sin(e.y/R*5.5+q2*50.);if(l<bd){bd=l;bv=d/R;id=fract(q*5.7+q2);ie=fract(q*17.9+q2*3.3);}}
  float in1=(1.-smoothstep(.90,1.04,bd))*on;if(in1>.01){float h=sqrt(max(0.,1.-min(bd*bd,1.)));
   vec2 kn=vec2(g9n(w.xz*s*2.7+id*31.)-.5,g9n(w.xz*s*2.7+id*31.+17.)-.5);vec3 n=normalize(vec3(bv.x+(tx.r-.5)*.5+kn.x*1.3,.24+h,bv.y+(tx.g-.5)*.5+kn.y*1.3));
   vec3 r=ie<rd?mix(vec3(.098,.047,.038),vec3(.190,.092,.072),id*id*.9+.1):mix(vec3(.048,.047,.048),vec3(.104,.101,.100),id*id);
   r=ie<rd?(id>.90?vec3(.190,.145,.142):id<.04?vec3(.190,.145,.095):r):(id>.93?vec3(.150,.153,.162):id<.045?vec3(.165,.086,.060):r);
   r*=(.66+.68*tx.b);if(nr>.05){float vs=g9n(w.xz*310.+id*40.);r*=mix(1.,.42,smoothstep(.62,.78,vs)*(1.-smoothstep(.9,3.2,vD)));}
   float lt=clamp(dot(n,L116Ld)/max(L116Ld.y,.26),0.,1.9);r*=mix(.56+.44*h,.24+.76*lt,L116S)*(.34+.66*smoothstep(0.,.5,h));c=mix(c,r,in1);}
  else c*=mix(1.,.42,(1.-smoothstep(1.,1.45,bd))*on*(k==0?.5:1.));}
 return c;}
/* malpaís (31 Dec 2026; docs/SHORE.md, "The old lava"). [S] A flow of this kind is covered with loose, rough, spiny clinkers over a dense inside (USGS, NPS); on the islands grey lichen settles on it first (Arafo's flow of 1705).
   Read from pictures of Tenerife's malpaís: broken blocks from a fist to a head, faces and corners, charcoal to earth brown, one in ten ochre, now and then a red one; black holes between them and in places blown dust.
   Before, it was smooth brown with black blots. tx: the rock picture, read outside of any branch */
vec3 g9lava(G9Q vec3 w,float nr,float rp,float fd,vec4 tx){float big=g9f(w.xz*.31+2.),du=smoothstep(.50,.72,g9f(w.xz*.7+11.));
 vec3 c=mix(vec3(.022,.019,.017),mix(vec3(.094,.080,.066),vec3(.142,.118,.092),g9n(w.xz*9.)),du*.9);
 for(int k=0;k<3;k++){float s=k==0?21.:k==1?9.:4.1,on=k==0?1.-smoothstep(5.,13.,vD):k==1?1.-smoothstep(22.,48.,vD):1.;if(on<.01)continue;
  G9Q vec2 p=w.xz*s+(k==0?13.7:k==1?5.1:0.),i=floor(p);vec2 f=fract(p);float bl=9.,id=0.;vec3 bn=vec3(0.,1.,0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float q=g9h(i+g+7.1),q2=g9h(i+g+31.7);if(k==2&&q2>.42)continue;vec2 d=f-g-vec2(g9h(i+g),g9h(i+g+19.7))*.7-.15;
   float an=q*6.28,ca=cos(an),sa=sin(an);vec2 e=vec2(d.x*ca+d.y*sa,d.y*ca-d.x*sa)/(.34+.26*q2);float a=e.x*(.86+.3*q2),b=e.x*-.5+e.y*.87,h=e.x*-.42-e.y*(1.06-.3*q),m=e.x*-1.05+e.y*.18,l=max(max(a,b),max(h,m));
   if(l<bl){bl=l;id=fract(q*7.3+q2);vec2 o=l==a?vec2(1.,0.):l==b?vec2(-.5,.87):l==h?vec2(-.42,-.9):vec2(-.98,.18);float tp=smoothstep(.62,.50,l);vec2 t2=vec2(o.x*ca-o.y*sa,o.x*sa+o.y*ca);bn=normalize(vec3(mix(t2*1.15,vec2(g9h(i+g+3.3)-.5,g9h(i+g+5.9)-.5)*1.1,tp),1.).xzy);}}
  /* broken, not cut: the edge is eaten ragged. With clean edges, smooth faces and a red brown the blocks were read as fallen leaves (1 Jan 2027; photos 617185364, 469893486, 577299691: matt grey brown, full of pits, grey lichen on top) */
  if(bl<1.5)bl+=(g9n(p*4.3+3.)-.5)*.34*(1.-smoothstep(4.,16.,vD))+(g9n(p*11.)-.5)*.20*(1.-smoothstep(2.,7.,vD));
  float in1=(1.-smoothstep(.90,1.03,bl))*on;if(in1>.01){vec3 r=mix(vec3(.072,.069,.067),vec3(.124,.108,.093),smoothstep(.15,.85,id*.7+big*.5));r=mix(r,vec3(.168,.134,.099),step(.89,fract(id*13.7))*.7);r=mix(r,vec3(.132,.088,.072),step(.965,fract(id*29.3))*.7);
   r*=(.55+.95*tx.b)*(.72+.56*g9n(w.xz*31.+id*9.));vec3 n=normalize(bn+vec3(tx.r-.5,0.,tx.g-.5)*.8+vec3(g9n(w.xz*43.+id*3.)-.5,0.,g9n(w.xz*43.+9.+id*5.)-.5)*1.5*(1.-smoothstep(3.,10.,vD))+vec3(g9n(w.xz*17.+id*7.)-.5,0.,g9n(w.xz*17.+5.+id*3.)-.5)*1.1);
   if(nr>.05){float vs=g9n(w.xz*230.+id*40.)*.6+g9n(w.xz*97.+id*11.)*.4;r*=mix(1.,.50,smoothstep(.60,.74,vs)*(1.-smoothstep(1.2,5.,vD)))*mix(1.,1.18,smoothstep(.42,.26,vs)*(1.-smoothstep(1.2,5.,vD)));}
   float li=smoothstep(.50,.66,g9n(w.xz*11.+id*17.)*.5+g9n(w.xz*47.+id*3.)*.25+tx.b*.45)*step(.35,fract(id*5.1))*smoothstep(.30,.55,big)*bn.y;r=mix(r,vec3(.215,.218,.200),li*.62);
   float lt=clamp(dot(n,L116Ld)/max(L116Ld.y,.34),0.,1.7);r*=mix(.74,.42+.58*lt,L116S)*mix(1.,.50,smoothstep(.60,1.,bl));c=mix(c,r,in1);}
  else c*=mix(1.,.45,(1.-smoothstep(1.,1.35,bl))*on*.8);}
 if(rp>.02){float an=fd*6.2832;vec2 d=vec2(cos(an),sin(an)),pp=vec2(-d.y,d.x);float al=dot(w.xz,d),pe=dot(w.xz,pp);float lobe=fract(pe*.22+g9n(vec2(al*.08,pe*.05))*.6)-.5;
  float ar=sin((al-lobe*lobe*7.)*7.5+g9n(w.xz*1.4)*1.2);vec3 pr=vec3(.12,.115,.11)*(.8+.3*smoothstep(-.2,1.,ar));pr=mix(pr,vec3(.02),g9line(ar+.9,.12)*nr*.75);pr+=vec3(.07,.068,.065)*smoothstep(.8,1.,ar)*nr;
  pr=mix(pr,vec3(.03),g9line(abs(lobe)-.48,.02)*nr*.6);c=mix(c,pr,rp);}return c;}
vec3 g9rock(G9Q vec3 w,float nr,float coast){vec4 t=sfR(w.xz*.34),b=sfR(w.zx*.083+.2);
 vec3 c=sfRock(t,mix(vec3(.15,.145,.14),vec3(.27,.243,.203),smoothstep(.3,.62,b.b)),step(.5,coast+(b.a-.75)))*mix(.6,1.,b.a);
 return c*g9lit((t.rg*2.-1.)*.75+(b.rg*2.-1.)*.55);}
/* callaos: beach stones the surf has rounded. [S] Pictures of the western islands' beaches (docs/SHORE.md): they lie packed, the small ones filling the gaps of the big ones, from a walnut to a head and more; slate grey to
   black, one in eight rust or liver red, a few pale; dull when dry, black and shining where the wave reaches; under them black sand. Before, pale flat discs the size of a cushion lay far apart, like paving */
/* pb is how thick they lie: at the edge of a patch each stone is there or it is not, fewer and fewer of them in the sand (b), as at the edge of a real one; faded out all together they looked painted (Jessie, 31 Dec 2026: "that way it looks like actually blended in") */
float g9pb(G9Q vec2 p){return smoothstep(.20,.74,texture2D(uG9B,(p+(vec2(g9n(p*.62),g9n(p*.62+17.3))-.5)*1.3)/float(SXF)).b);}/* how thick, without fine noise, or it would cut the stones up. HH.loose16 reads it the same way (peb): the ones to pick up lie along this rim */
vec3 g9pebble(G9Q vec3 w,float nr,vec4 tx,vec3 b,float pb){vec3 o=mix(b,vec3(.050,.047,.044)*(.6+.8*tx.b),smoothstep(.55,.92,pb));
 for(int k=0;k<3;k++){float s=k==0?15.:k==1?7.2:3.3,on=k==0?1.-smoothstep(4.,12.,vD):k==1?1.-smoothstep(20.,44.,vD):1.;if(on<.01)continue;
  G9Q vec2 p=w.xz*s+(k==0?13.7:k==1?3.1:0.),i=floor(p);vec2 f=fract(p);float bd=9.,id=0.;vec2 bv=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float q=g9h(i+g+7.1),q2=g9h(i+g+23.9);if(k==2&&q2>.46)continue;float th=1.;if(pb<.96){th=smoothstep(0.,.13,pb*1.15-g9h(i+g+41.3));if(th<.05)continue;}vec2 d=f-g-vec2(g9h(i+g),g9h(i+g+19.7))*.62-.19;float an=q*6.28,ca=cos(an),sa=sin(an);vec2 e=vec2(d.x*ca+d.y*sa,(d.y*ca-d.x*sa)*(1.08+.5*q2));e+=e.yx*e.x*.35*(q-.5);
   float R=(.40+.22*q2)*th,l=length(e)/R;l=mix(l,pow(pow(abs(e.x)/R,3.)+pow(abs(e.y)/R,3.),.333),.45);if(l<bd){bd=l;bv=d/R;id=fract(q*5.7+q2);}}
  float in1=(1.-smoothstep(.93,1.03,bd))*on;if(bd<1.4)o*=mix(1.,.40,(1.-smoothstep(1.,1.4,bd))*on);/* the gap is dark right up to the stone: left light under its edge, every stone had a thin pale rim (1 Jan 2027) */if(in1>.01){float h=sqrt(max(0.,1.-min(bd*bd,1.)));vec3 n=normalize(vec3(bv.x+(tx.r-.5)*.35,.22+h,bv.y+(tx.g-.5)*.35));
   vec3 c=mix(vec3(.058,.058,.060),vec3(.140,.136,.132),id*id);c=mix(c,vec3(.142,.098,.076),step(.93,fract(id*17.3))*.62);c=mix(c,vec3(.215,.205,.188),step(.95,fract(id*31.1))*.7);
   c*=(.62+.75*tx.b)*(.86+.28*g9n(w.xz*120.+id*31.)*nr+.0);float lt=clamp(dot(n,L116Ld)/max(L116Ld.y,.26),0.,1.9);c*=mix(.58+.42*h,.26+.74*lt,L116S)*(.38+.62*smoothstep(0.,.55,h));o=mix(o,c,in1);}}
 return o;}
/* cliffs. [S] Los Gigantes: thin lava flows laid one over another, dipping about 5 to 15 degrees toward the sea, cut by upright
   dykes. [G] Each flow is a hard band standing proud over a crumbling one, and a few of the crumbling ones are baked red.
   The bands go into the light as well as the colour, so a ledge catches the sun and shades what is under it. rk16 runs before the sun is
   worked out (g119Relink puts it there) and leaves the colour, the share of rock and the openness for ground() */
vec3 gRk=vec3(.2);float gSv=0.,gCv=0.,gRkA=0.,gRkAO=1.,gWet=0.,gDf=0.,gNy=1.,gBr=0.;/* gNy how level the ground lies, gBr how much rock the map has there (055zzzzzzw stands no blades where that is over .43, and the ground has to say so) */
/* is it carved rock here or the ground's own paint: its corners say 1 or 0, between two that differ noise draws the line */
float g9sk(G9Q vec3 w){float a=vG.w;if(a<.02||a>.98)return a;G9Q vec2 p=w.xz+w.y*.7;return clamp(a+((g9n(p*2.9+3.)-.5)*.9+(g9n(p*9.7+9.)-.5)*.45)*min(1.,4.*a*(1.-a)),0.,1.);}
vec3 rkCliff(G9Q vec3 w,vec3 N,float sea){vec3 an=sfW(N),b1,b2;vec4 t1=sfR3(w*vec3(.083,.06,.083),an,b1),t2=sfR3(w*.37+vec3(.31,.17,.53),an,b2);
 G9Q vec2 fr=w.xz-uG9I;float wy=w.y+length(fr)*.14+(g9f(w.xz*.045)-.5)*4.5+(g9n(w.xz*.55)-.5)*.6+(t1.a-.8)*1.4+(t2.b-.44)*.5;
 float y=wy*.3+g9n(vec2(3.7,wy*.105))*1.7,L=floor(y),f=y-L,r=g9h(vec2(L,3.7)),r2=g9h(vec2(L,9.1)),rub=.12+.26*r;
 float hard=smoothstep(rub-.06,rub+.05,f),lip=smoothstep(.76,.97,f)*hard;
 float al=w.x*.83+w.z*.79;float dk=abs(fract(al*.031+(w.y-sea)*.004+g9n(w.xz*.03)*.6)-.5);float dyke=(1.-smoothstep(.012,.021,dk))*step(.35,g9h(vec2(floor(al*.031+g9n(w.xz*.03)*.6+.5),5.)));
 vec3 grey=mix(vec3(.142,.137,.132),vec3(.235,.22,.2),r2),rock=mix(grey,vec3(.27,.215,.152),smoothstep(.5,.85,g9f(w.xz*.11+w.y*.07))*.6);
 vec3 loose=mix(vec3(.15,.13,.11),vec3(.225,.135,.095),step(.74,r)*smoothstep(.25,.6,g9n(vec2(al*.09,L*3.1))));
 vec3 c=mix(mix(loose,rock,hard),vec3(.115,.112,.112),dyke*.8);
 c=sfRock(t2,c*1.12,step(w.y,sea+7.))*mix(.74,1.04,t1.a)*mix(.84,1.2,smoothstep(.3,.62,t1.b));
 /* runs of damp, and the upright joints of the thick flows */
 float jn=g9n(vec2(al*1.5,w.y*.13));c*=1.-.28*smoothstep(.55,.82,jn)*hard;
 vec3 n=N+b1*1.35+b2*.85;n.y+=.8*lip*(1.-dyke)-.7*(1.-hard)*(1.-dyke);n=normalize(n);
 /* dry grass takes the ledges above the salt, spray keeps the foot dark */
 float led=smoothstep(.5,.78,n.y)*smoothstep(.35,.6,g9n(w.xz*.55+7.))*smoothstep(sea+3.,sea+7.,w.y);c=mix(c,mix(vec3(.105,.12,.055),vec3(.25,.21,.115),g9n(w.xz*.9))*(.5+1.1*t2.b),led*.85);
 float spray=1.-smoothstep(sea+.5,sea+2.6,w.y+(g9n(w.xz*.8)-.5)*1.4);c*=1.-.5*spray;
 gRkAO=mix(mix(.72,1.,hard),1.,dyke)*mix(.68,1.,t1.a)*mix(.72,1.,t2.a);gRk=c;return n;}
${W === "vP" ? "void rk16(inout vec3 n){gRkAO=1.;gRkA=step(.5,vG.w);if(gRkA>.5)n=rkCliff(vP,n,uG9Sea);}" : `void rk16(inout vec3 n){gRkA=0.;gRkAO=1.;gNy=n.y;if(uG9On<.5||vUV.x>-.5)return;float cl=step(.5,g9sk(vL116W));
 /* carved rock (055zzzzzl) beside a beach: sand drifts up over what of it lies flat enough to hold it. [S] Dry sand comes to rest at about 34 degrees. Its flat foot was bare rock to the last triangle, and the beach ended in black teeth (31 Dec 2026) */
 if(cl>.5){G9Q vec2 p=vL116W.xz;vec2 jq=p+(vec2(g9n(p*.62),g9n(p*.62+17.3))-.5)*1.3;vec4 sA=texture2D(uG9A,jq/float(SXF));float lvl=sqrt(max(0.,1.-vG.x*vG.x))+(g9n(p*1.9+4.)-.5)*.34+(g9n(p*7.+14.)-.5)*.20,en=(g9n(p*3.1+9.)-.5)*.3;gSv=smoothstep(.36,.60,sA.g+en)*smoothstep(.66,.84,lvl);/* by the slope of the corners, not by n: that one is the flat triangle's, and the sand ended along its edges */G9Q vec2 pv=p+vL116W.y*vec2(.7,.5);float stl=smoothstep(.40,.62,n.y+(g9n(pv*2.3+4.)-.5)*.30+(g9n(pv*8.+14.)-.5)*.16);gSv*=stl;/* but dry sand slides at 34 degrees and round stones at 40: none of either on a face that stands (they climbed the pillars, 1 Jan 2027) */gCv=sA.b<.05?0.:smoothstep(.22,.55,sA.b+en)*smoothstep(.72,.92,lvl)*stl*(1.-gSv);/* and cinders: they lie on every ledge of the rock that stands among them, as long as it is flatter than they slide (1 Jan 2027: the rock ended against them like cut paper) */cl=1.-max(gSv,gCv);}
 ${typeof L116 !== 'undefined' && L116.der ? "/* soft ground that runs up against carved rock stands nearly upright in its last triangle, but its smoothed slope says level: beach stones and sand climbed the rocks in wedges, and stone was smeared down them. So the face itself is asked (1 Jan 2027) */if(cl<.5){vec3 fN=cross(dFdx(vL116W),dFdy(vL116W));fN*=(fN.y<0.?-1.:1.)/max(length(fN),1e-9);if(fN.y<.94){G9Q vec2 pv=vL116W.xz+vL116W.y*vec2(.7,.5);float sp=(1.-smoothstep(.54,.74,fN.y+(g9n(pv*1.9+4.)-.5)*.22+(g9n(pv*7.+14.)-.5)*.14))*smoothstep(uG9Sea-.3,uG9Sea+.3,vL116W.y);n=normalize(mix(n,fN,sp));gNy=min(gNy,mix(1.,fN.y,sp));cl=sp;}}" : ""}
 gRkA=max(cl,(1.-smoothstep(.55,.76,n.y))*(1.-max(gSv,gCv)));if(gRkA<.01)return;
 vec2 q=HN16(vL116W.xz).rg*2.-1.;vec3 nb=vG.w>.5?normalize(n+vec3(q.x,sqrt(max(0.,1.-dot(q,q))),q.y)*.9):n;n=normalize(mix(n,rkCliff(vL116W,nb,uG9Sea),gRkA));}`}
/* short grass: real blades from the baked turf (055zzzzz), living ones and dead ones side by side. How many are dead follows the
   season and how much of the trade wind's rain reaches the place, in patches. 1.13's sward was noise turned by a changing angle about the far
   corner of the map, which drew a fingerprint swirl (found 23 Dec 2026) */
vec3 g9grass(G9Q vec3 w,float nr,float wetc){float pv=g9n(w.xz*.13)*.6+g9n(w.xz*.37+8.)*.4;
 /* how steep, and how near the salt: there the sward breaks up into single tufts on stony earth. [S] pictures of coast slopes on Tenerife, La Gomera and Gran Canaria (docs/research/SHORE-AND-WOOD-PLANTS.md, "The slope behind the beach") [G] how much */
 float st=max(1.-smoothstep(.66,.92,gNy),smoothstep(.36,.56,gBr)),salt=1.-smoothstep(3.,15.,w.y-uG9Sea);
 float dry=clamp(smoothstep(.62,.3,wetc)*.7+uG9Dry*(.35+.7*(1.-wetc))+.04+(pv-.5)*.85+.20*st+.10*salt,.08,.88);
 G9Q vec2 q=w.xz*.92+vec2(g9n(w.xz*.21+3.),g9n(w.xz*.21+29.))*.7;vec4 a=sfT(q),b=sfS(w.xz*.23+.37),t=sfS(w.zx*.57+.13);
 float dd=mix(dry,smoothstep(dry+.22,dry-.22,a.a),nr*.72);
 vec3 live=mix(vec3(.094,.112,.046),vec3(.138,.146,.070),pv),dead=mix(vec3(.232,.208,.13),vec3(.19,.171,.106),g9n(w.xz*.8+5.));live=mix(live,vec3(.120,.126,.078),.55*max(st,salt));/* grey-green, not lawn */
 vec3 c=mix(live,dead,dd)*(.74+.72*mix(.36,a.b,.3+.45*nr))*(.72+.56*b.b);
 /* farther off than the blades that stand by themselves it is tufts a hand to a foot wide, each with a light side and a dark one. They were smooth noise in two colours, and a hillside looked like felt (31 Dec 2026) */
 float fa=smoothstep(4.5,9.,vD)*(1.-smoothstep(40.,95.,vD));c*=1.+fa*(t.b-.47)*1.5;c=mix(c,c*vec3(1.34,1.22,1.0),fa*smoothstep(.50,.66,t.b)*(.25+.5*dry));
 /* the soil shows where the sward is thin: dark volcanic earth, most of it on the dry side */
 float gp=g9n(w.xz*.61+21.)*.26+g9n(w.xz*1.83+w.zx*.4+5.)*.26+g9n(w.xz*4.7+vec2(13.,2.))*.20+t.b*.30,th=.60-.20*st-.06*salt*(1.-st)-.05*(dry-.35);
 float br=smoothstep(th,th+.13,gp)*(1.-.75*a.b*nr)*mix(.62+.3*st,1.,nr);
 if(br>.01){vec4 g=sfS(w.xz*.71+.51),g2=sfS(w.zx*.33+.29);
  /* dark and fine where it is moist; dry slopes are a pale stony grey-buff with a reddish seam here and there, and full of basalt chips. [S] the same pictures */
  vec3 so=mix(vec3(.124,.100,.076),mix(vec3(.186,.160,.130),vec3(.172,.126,.094),smoothstep(.45,.75,g9n(w.xz*.19+11.))),clamp(st*.55+dry*.7,0.,1.));so*=(.40+.55*b.b+.68*g.b);
  float chip=smoothstep(.53,.60,g.b)*(.35+.65*st);so=mix(so,mix(vec3(.105,.101,.098),vec3(.215,.200,.180),step(.62,g.b)*.8)*(.6+.8*g.b),chip*.8);float big=smoothstep(.56,.62,g2.b)*st;so=mix(so,vec3(.150,.143,.135)*(.5+1.*g2.b),big*.8);
  c=mix(c,so*g9lit((g.rg*2.-1.)*.5*(1.-.5*big)+(g2.rg*2.-1.)*.55*big),br*.92);}
 return c*g9lit((a.rg*2.-1.)*.42*nr*(1.-br)+(b.rg*2.-1.)*.3*br+(t.rg*2.-1.)*.62*fa*(1.-.5*br));}
/* what lies under pines: a mat of last years' needles, a hand and more long, pale buff from a step away, some of this summer's still red-brown. [S] 5.7 cm deep in a Canary pine wood (Molina and others, 2016) [G] the colours, from pictures. Nearly nothing grows through it */
vec3 g9needle(G9Q vec3 w,float nr){G9Q vec2 p=w.xz+vec2(g9n(w.xz*.7+2.),g9n(w.xz*.7+31.))*.35;vec4 a=sfT(vec2(p.x*.42+p.y*.13,p.y*1.30-p.x*.40)),b=sfT(vec2(p.y*.40-p.x*.16,p.x*1.22+p.y*.49)+.37),l=sfS(w.xz*.31+.2);
 float up=step(a.b,b.b),h=max(a.b,b.b),id=mix(a.a,b.a,up);vec2 g=mix(a.rg,b.rg,up)*2.-1.;float old=g9n(w.xz*.9+3.)*.6+l.b*.4;
 vec3 c=mix(vec3(.286,.196,.128),vec3(.205,.160,.118),smoothstep(.36,.66,old));c=mix(c,vec3(.350,.262,.178),step(.80,id)*.7*nr);c=mix(c,vec3(.250,.132,.080),step(id,.16)*.6*nr);/* pale buff from a step away, single needles red-brown and straw among them */c*=mix(.80,.34+1.12*h,.35+.65*nr)*(.70+.6*l.b);
 return c*g9lit(g*.40*nr+(l.rg*2.-1.)*.42);}
/* the bed. [S] The shallow rock of the islands wears brown algae (Cystoseira, Padina) and pink coralline crust, and the sandy
   floors carry meadows of seagrass (Cymodocea nodosa, the sebadales). [G] the shares and the colours, kept dull: under water
   they were lemon and candy pink. rk rock, sg seagrass, alg how much light the rock gets, bs black sand */
vec3 g9seabed(G9Q vec3 w,float nr,float rk,float sg,float alg,float bs){vec4 s1=sfS(w.xz*.21);
 vec3 c=mix(mix(vec3(.066,.063,.060),vec3(.048,.047,.046),g9f(w.xz*.3)),mix(vec3(.76,.71,.56),vec3(.66,.6,.46),g9f(w.xz*.3)),uG9Gold)*(.6+.85*s1.b);
 float ph=dot(w.xz,vec2(.7,.71))*8.5+g9n(w.xz*.5)*5.;c*=1.+(.2*cos(ph)*nr+dot(s1.rg*2.-1.,vec2(.35)))*.9;
 if(rk>.02){vec4 t=sfR(w.xz*.29);float a1=g9f(w.xz*.9+3.),a2=g9n(w.xz*4.3+9.);vec3 rc=sfRock(vec4(t.rg,min(t.b,.66),t.a),mix(vec3(.12,.116,.112),vec3(.21,.19,.165),g9n(w.xz*.7)),0.);
  rc=mix(rc,mix(vec3(.1,.082,.036),vec3(.2,.165,.068),a2)*(.5+1.1*t.b),smoothstep(.36,.62,a1+(t.a-.8)*.3)*alg*.85);
  rc=mix(rc,vec3(.33,.215,.225)*(.5+1.1*t.b),smoothstep(.66,.8,g9f(w.xz*1.7+11.))*(.35+.3*alg)*step(.5,t.a));
  c=mix(c,rc*(1.+dot(t.rg*2.-1.,vec2(.5))),smoothstep(.2,.7,rk+(t.b-.44)*.6+(a2-.5)*.25));}
 if(sg>.02){vec4 t=sfT(w.xz*.42+vec2(sin(uG9T*.6+w.z*.7),cos(uG9T*.5+w.x*.6))*.012);vec3 gc=mix(vec3(.05,.085,.035),vec3(.115,.155,.06),g9n(w.xz*.6))*(.35+1.9*t.b);gc=mix(gc,vec3(.13,.115,.065)*(.4+1.4*t.b),step(.72,t.a)*.6);
  c=mix(c,gc,smoothstep(.25,.62,sg+(g9n(w.xz*1.3+4.)-.5)*.7));}
 return c;}
float g9wa(){if(uCut<.01&&vUV.x>-.5&&uCamF.y>vP.y+.05){vec3 V=normalize(uCamF-vP);float fr=pow(1.-max(V.y,0.),3.);return .4+.6*fr;}return 1.;}
vec3 g9bed(G9Q vec3 w,float nr,vec4 C){G9Q vec2 jq=(w.xz+vec2(g9n(w.xz*.62)-.5,g9n(w.xz*.62+17.3)-.5)*1.6+vec2(g9n(w.xz*2.7+5.)-.5,g9n(w.xz*2.7+41.)-.5)*.5)/float(SXF);vec4 B=texture2D(uG9B,jq);return g9seabed(w,nr,B.r,B.g,max(0.,1.-C.b*1.9922),1.);}
/* the trodden earth of a path. 055zzv lays out where; this is what it is made of. [S] The island's soils are brown to red-brown, weathered from ash
   and basalt (docs/WORN-PATHS.md). Fine earth packed by feet, darker where the ash shows, chips of basalt pressed into it, blades of grass
   leaning over its edge. It was pale pink with white grains like rice (fix, 23 Dec 2026) */
vec3 g9path(G9Q vec3 w,vec3 c,float wet,float nr){if(uPathOn>1.5)return worn16(c,wet);float m=texture2D(uPathM,w.xz*uPathW).r;if(m<.004)return c;
 float e1=g9n(w.xz*.7),e2=g9n(w.xz*2.6+7.1),e3=g9n(w.xz*9.3+3.3);vec4 s1=sfS(w.xz*.41+.2),s2=sfS(w.zx*1.7+.6);float bl=sfT(w.xz*.56).b;
 float edge=(1.-m)*1.6+(e1-.5)*.42+(e2-.5)*.3+(e3-.5)*.14+(bl-.35)*.42*nr,cov=1.-smoothstep(.84,1.03,edge);
 c*=mix(vec3(1.),vec3(1.02,.94,.82),(1.-smoothstep(.95,1.35,edge))*.5);if(cov<.004)return c;
 vec3 so=mix(vec3(.212,.162,.116),vec3(.142,.117,.097),e1);so=mix(so,vec3(.088,.08,.074),smoothstep(.6,.84,e2)*.55);so*=(.46+1.06*s1.b)*(.62+.78*s2.b);
 vec2 g=(s1.rg*2.-1.)*.42+(s2.rg*2.-1.)*.3*nr;
 if(nr>.02)for(int k=0;k<2;k++){vec3 v=g9v(w.xz*(k==0?5.3:12.)+float(k)*9.7);float in1=step(k==0?.86:.74,v.z)*(1.-smoothstep(.2+.14*fract(v.z*37.),.26+.14*fract(v.z*37.),v.x));if(in1>.01)so=mix(so,mix(vec3(.105,.1,.096),vec3(.225,.2,.17),fract(v.z*91.))*(.62+.6*(1.-v.x*2.4))*(.6+.8*s2.b),in1*nr*(k==0?.92:.7)*(.4+.6*smoothstep(.2,.9,edge)));}
 so*=g9lit(g);so*=1.-.46*wet;so=mix(so,vec3(.05,.044,.038),wet*smoothstep(.66,.84,1.-e1)*.55);
 return mix(c,so,cov);}
${W === "vL116W" ? `/* rain stands in the hollows of the trodden earth first, then between the tufts, only where the land lies level (HH.marks16). A puddle is a dark floor under clear water, and the sky and the trees on it, broken by the rings of the drops */
float gPud=0.;vec2 gRing=vec2(0.);
vec3 pud16(vec3 c,G9Q vec3 w){if(w.y<uG9Sea+1.4)return c;vec4 h=HN16(w.xz);vec2 q=h.rg*2.-1.;float fl=1.-smoothstep(.003,.024,dot(q,q));if(fl<.02||L116O<.3)return c;
 for(int i=0;i<4;i++){G9Q vec4 H=uWxH[i];if(H.z>.5&&distance(w.xz,H.xy)<H.z+.5)return c;}
 float m=smoothstep(.12,.6,texture2D(uPathM,w.xz*uPathW).r*step(.5,uPathOn)),n=g9n(w.xz*.62+31.)*.56+g9n(w.xz*1.9+7.)*.30+g9n(w.xz*6.3)*.14,d=(.17+uWx.z*.25*(.42+.58*m))*smoothstep(.30,.62,L116O)-n+(fl-1.)*.2;
 c*=mix(1.,.70,smoothstep(-.075,-.005,d));if(d<=0.)return c;gPud=smoothstep(0.,.014,d);c=mix(c,c*vec3(.70,.66,.60),gPud*smoothstep(0.,.10,d));gWet=max(gWet,gPud);
 if(uWx.y>.03&&vD<16.)for(int i=0;i<2;i++){float fi=float(i);G9Q vec2 z=w.xz*(4.3+fi*1.9)+fi*3.7,id=floor(z);vec2 o=fract(z)-.5;float s=uWxD.w*1.35+wxh(id+fi)*7.,ph=fract(s),e=length(o-(vec2(wxh(id+1.7+fi),wxh(id+4.1+fi))-.5)*.5);gRing+=normalize(o+1e-4)*smoothstep(.10,0.,abs(e-ph*.42))*(1.-ph)*step(wxh(id+floor(s)),uWx.y)*sin((e-ph*.42)*50.);}
 return c;}
/* what stands round it, low, and the sky above: no second picture of the village is drawn for a puddle */
vec3 sky16(vec3 V,G9Q vec3 w){vec3 R=vec3(-V.x+gRing.x*.22,max(V.y,.01),-V.z+gRing.y*.22);float az=R.x/max(abs(R.x)+abs(R.z),.001)+(R.z>0.?2.:0.),li=.16+.30*g9n(vec2(az*3.1,3.))+.12*g9n(vec2(az*13.,9.)+gRing);float y=R.y+(g9n(w.xz*9.+uWxD.w*.4)-.5)*.02;return mix(uFogCol*vec3(.20,.23,.19),mix(uFogCol,uL116F*uSkyCol,smoothstep(.2,.9,y)*.5),smoothstep(li-.05,li+.05,y));}` : ""}
${W === "vL116W" && typeof SHORE16_GLSL === "function" ? "uniform G9Q vec4 uSrfG;varying float vSrf;" + SHORE16_GLSL() : ""}
vec3 ground(vec3 p,vec2 u){if(uG9On<.5){wornGate16=0.;vec3 c0=ground0(p,u);wornGate16=1.;return uPathOn>.5&&vG.w<.5?worn16(c0,vG.y):c0;}gWet=0.;
 /* the light works the rock out first; when it is off (town view, shadows off) do it here */
 ${W === "vP" ? "" : "if(uL116On<.5)"}{vec3 nn=vG.w>.5?vec3(.6,.3,.6):vec3(0.,1.,0.);rk16(nn);}G9Q vec3 w=${W};float k=-u.x-1.;float sk=g9sk(w),sl=vG.x;
 G9Q vec2 uv=w.xz/float(SXF);vec4 A=texture2D(uG9A,uv),B=texture2D(uG9B,uv),C=texture2D(uG9C,uv);
 float nr=(1.-smoothstep(16.,46.,vD))*uG9Det;float sea=uG9Sea;float coast=1.-smoothstep(sea+.5,sea+5.,w.y);vec3 c;
 if(w.y<sea-.35&&sk<.5)c=g9bed(w,nr,C);
 else if(sk>.5){vec4 tx=sfR(w.xz*.9);c=gRk;if(A.a>.02)c=mix(c,g9lava(w,nr,0.,0.,tx),A.a*.5);
  if(gCv>.01)c=mix(c,g9picon(w,nr,smoothstep(.50,.66,g9f(w.xz*.045)),sfR(w.xz*2.1)),gCv);
  if(gSv>.01){c=mix(c,g9black(w,nr,smoothstep(sea+.6,sea+2.,w.y)),gSv);float pb=B.b>.01?g9pb(w.xz)*smoothstep(.58,.78,gNy+(g9n(w.xz*2.3+w.y)-.5)*.2):0.;if(pb*gSv>.02)c=g9pebble(w,nr,tx,c,pb*gSv);}}
 else{G9Q vec2 jq=w.xz+vec2(g9n(w.xz*.62)-.5,g9n(w.xz*.62+17.3)-.5)*1.3+vec2(g9n(w.xz*2.7+5.)-.5,g9n(w.xz*2.7+41.)-.5)*.35;float sdW=smoothstep(.38,.62,texture2D(uG9A,jq/float(SXF)).g+(g9n(w.xz*3.1+9.)-.5)*.2+(g9n(w.xz*8.3+23.)-.5)*.16*(.3+.7*nr));
  /* v1.12 every material's edge, not only the sand's, is read through the same jittered lookup and noise: the map is
     one value per block, so read straight its rock, grit, lava and pebble patches ended in lines along the block grid */
  vec4 Aj=texture2D(uG9A,jq/float(SXF)),Bj=texture2D(uG9B,jq/float(SXF)),Cj=texture2D(uG9C,jq/float(SXF));float en=(g9n(w.xz*3.1+9.)-.5)*.2+(g9n(w.xz*8.3+23.)-.5)*.16*(.3+.7*nr);
  #define G9E(v) smoothstep(.26,.74,(v)+en)
  gBr=Bj.r*(1.-gRkA);c=g9grass(w,nr,B.a)*(1.-.24*(1.-smoothstep(3.2,8.6,vD)));/* near you the blades stand by themselves (055zzzzzzw) and this is what lies in shade between them. Farther off it has to look like the same field: tufts a hand wide, their tips gone to straw */
  {float nd=Bj.g;if(nd>.02&&sk<.5){float ne=smoothstep(.30,.62,nd+(g9n(w.xz*1.7+3.)-.5)*.46+en*.8);if(ne>.01)c=mix(c,g9needle(w,nr),ne);}}
  float rk=max(G9E(Bj.r),k>1.5&&k<2.5?.8:0.);
  c=mix(c,g9rock(w,nr,coast),rk);{float pv=G9E(Aj.b);vec4 tx=sfR(w.xz*2.1);if(pv>.01)c=mix(c,g9picon(w,nr,smoothstep(.50,.66,g9f(w.xz*.045)),tx),pv);}{float lv=G9E(Aj.a);vec4 tx=sfR(w.xz*.9);if(lv>.01)c=mix(c,g9lava(w,nr,C.r,C.a,tx),lv);}
  float hi=smoothstep(sea+.6,sea+2.,w.y);float bk=max(G9E(Aj.r),sdW);c=mix(c,g9black(w,nr,hi),bk*(1.-uG9Gold));c=mix(c,g9gold(w,nr),bk*uG9Gold);{float pb=B.b+Bj.b>.01?g9pb(w.xz):0.;vec4 tx=sfR(w.xz*1.3);if(pb>.02)c=g9pebble(w,nr,tx,c,pb);}
  {vec4 tx=sfR(w.xz*2.1+.4);if(Cj.g>.02)c=mix(c,mix(g9picon(w,nr,.12,tx),vec3(.06,.05,.045),.35),G9E(Cj.g));}}
 /* the beach runs on into the sea bed: it used to change to it in a straight line at one height (fix, 23 Dec) */
 if(sk<.5&&w.y>=sea-.35&&w.y<sea+.1)c=mix(g9bed(w,nr,C),c,smoothstep(-.35,.1,w.y-sea+(g9n(w.xz*2.3)-.5)*.2));
 /* steep ground is the same rock as the cliffs (rk16) */
 if(sk<.5&&w.y>sea-.3)c=mix(c,gRk,gRkA);
 /* worn paths (055zzv) go on last, over this grass, or the grass hides four fifths of the earth (fix, 16 Dec) */
 if(uPathOn>.5&&sk<.5)c=g9path(w,c,vG.y,nr);
 ${W === "vL116W" && typeof SHORE16_WASH === "function" ? SHORE16_WASH() : "if(w.y<sea+.7&&sk<.5&&w.y>sea-.6){float wet=1.-smoothstep(sea+.2,sea+.5,w.y+(g9n(w.xz*1.7)-.5)*.2);c*=1.-.5*wet;gWet=wet*.6;}"}
 if(w.y<sea){float dw=sea-w.y,near16=1.-smoothstep(9.,34.,vD),ca=0.;
  /* seen from above, the way to the bed is part air and part water: the haze belongs to the air, the water takes the rest (the deep floor used to fade to the colour of the sky) */
  float air16=uCamF.y>sea?clamp((uCamF.y-sea)/max(uCamF.y-w.y,.01),0.,1.):1.,d16=length(uCamF-vP),way16=d16*(1.-air16);gDf=d16*air16; /* not vD: the open sea's floor is one huge sheet, and a distance carried across it from its corners is wrong */
  /* the net of light a rippled surface throws on the bed: hand-sized near the top, wider and fainter with depth */
  if(near16>.01&&uG9Day>.02){G9Q vec2 q=(w.xz+vec2(g9n(w.xz*.8+uG9T*.1),g9n(w.xz*.8+9.-uG9T*.08))*.9)*2.3;/* one size: a size that changed with the depth multiplied the whole distance from the island's corner, and drew combs of wire down every slope of the bed (31 Dec) */float t=uG9T*.8;float c1=abs(sin(q.x+sin(q.y*1.31+t)*1.3+t*.8)),c2=abs(sin(q.y*1.13+sin(q.x*1.71-t*1.1)*1.2-t*.6));
   ca=pow(1.-min(c1,c2),4.)*uG9Day*L116S*exp(-dw*.28)*smoothstep(0.,.35,dw)*near16;}
  c*=1.+ca*.95;c*=exp(-vec3(.42,.075,.06)*dw);c=mix(c,vec3(.022,.115,.135)*(.45+.55*uG9Day),1.-exp(-dw*.16-way16*.06));}
 return c;}
`;
function g119Relink() {
  const pr = progT; if (!pr || !pr.p) return false;
  const sh = gl.getAttachedShaders(pr.p); if (!sh || sh.length < 2) return false; let vs = null, fs = null;
  for (const s of sh) { const t = gl.getShaderParameter(s, gl.SHADER_TYPE), src = gl.getShaderSource(s); if (t === gl.VERTEX_SHADER) vs = src; else fs = src; }
  if (fs.indexOf('vec3 ground0(') >= 0) { G119.linked = true; return true; }
  if (window.__HH_TEST) G119.src = fs; /* tests can link the ground again from its first text */
  const head = 'vec3 ground(vec3 p,vec2 u){', at = fs.indexOf(head), ins = fs.indexOf('uniform vec4 uDT,uGS;'); if (at < 0 || ins < 0) { G119.err = 'ground() not found'; return false; }
  const W = fs.indexOf('vL116W') >= 0 ? 'vL116W' : 'vP';
  /* the water: nearly clear looking straight down, reflective toward the horizon (Fresnel), so the shallows show their bottom */
  fs = fs.replace('gl_FragColor=vec4(c,mix(t.a*uAlpha,1.,', 'gl_FragColor=vec4(c,mix(t.a*uAlpha*g9wa(),1.,').replace('gl_FragColor=vec4(c,t.a*uAlpha);', 'gl_FragColor=vec4(c,t.a*uAlpha*g9wa());');
  let f2 = fs.slice(0, at) + 'vec3 ground0(vec3 p,vec2 u){' + fs.slice(at + head.length);
  const ins2 = f2.indexOf('uniform vec4 uDT,uGS;'); const sea16 = W === 'vL116W' && typeof SEA16_GLSL === 'function' ? SEA16_GLSL() : '';
  f2 = f2.slice(0, ins2) + (G119GLSL(W) + sea16).replace(/float\(SXF\)/g, SX.toFixed(1)) + '\n' + f2.slice(ins2);
  /* firelight on the ground: full by night and in caves, faint under an open day sky, where the eye is stopped down (Jessie: photorealism) */
  /* the rock leans the light before the sun is worked out; ao116 is how much open sky a point sees (cracks here, walls and trunks from the light's height map, 055zzzzz9); wet
     sand takes the mirror picture the water already has, or the horizon's colour where there is none (Performance) */
  if (W === 'vL116W') { const put = (a, b) => { if (f2.indexOf(a) < 0) { G119.miss.push(a.slice(0, 40)); return; } f2 = f2.replace(a, () => b); };
    put('if(uL116On>.5){vec3 n116=', 'float ao116=1.;if(uL116On>.5){vec3 n116=');
    put('vec4 hn116=HN16(vL116W.xz);', 'vec4 hn116=HN16(vL116W.xz);if(vUV.x<-.5&&vL116W.y>uG9Sea-.4&&abs(vL116W.y-hn116.b*' + SY.toFixed(1) + ')<2.5)ao116=max(hn116.a,.1);');
    put('L116Ld=uL116D;float sh116=', 'rk16(n116);ao116*=mix(1.,gRkAO,gRkA);L116Ld=uL116D;float sh116=');
    put('vec3 hem116=mix(uL116G,uL116F,up116);', 'vec3 hem116=mix(uL116G,uL116F,up116)*ao116;');
    put('L116P=l116pts(vL116W,n116);', 'L116A*=ao116;l116Up=mix(.06,.2,smoothstep(.5,.9,n116.y));L116P=l116pts(vL116W,n116)*mix(1.6,.45,smoothstep(.3,.85,vL.x*uSkyLevel));');
    put('vec4 t=vUV.x<-.5?vec4(ground(vP,vUV),1.):texture2D(uTex,vUV);', 'gDf=vD;vec4 t=vUV.x<-.5?vec4(ground(vP,vUV),1.):texture2D(uTex,vUV);if(vUV.x<-.5&&uWx.z>.02)t.rgb=pud16(t.rgb,vP);if(vUV.x<-.5&&gWet>.01&&uL116Rf<.5){vec3 Vw=normalize(uCamF-vP);vec4 rs=sfS(vP.xz*.83);vec2 rn=vec2(g9n(vP.xz*2.3),g9n(vP.xz*2.3+9.))-.5+(rs.rg*2.-1.)*.35;vec3 mir=uFogCol;if(uL116RfOn>.5){vec2 ru=gl_FragCoord.xy*uL116RfPx;ru.y=1.-ru.y;ru+=vec2(rn.x*.012,abs(rn.y)*.03+.006);mir=(texture2D(uL116RfT,clamp(ru,.002,.998)).rgb*1.2+texture2D(uL116RfT,clamp(ru+vec2(.003,.018),.002,.998)).rgb+texture2D(uL116RfT,clamp(ru+vec2(-.003,.045),.002,.998)).rgb*.8)/3.;}if(gPud>.01)mir=mix(mir,sky16(Vw,vP),gPud);L116R=vec4(mir,gWet*(mix(.02,.075,gPud)+.9*pow(1.-min(1.,max(Vw.y,0.)+.055),mix(5.,3.4,gPud))));L116Sp=uL116C*pow(max(dot(normalize(vec3(rn.x*.2,1.,rn.y*.2)),normalize(Vw+L116Ld)),0.),120.)*gWet*L116S*(.15+1.1*smoothstep(.4,.7,rs.b));}');
    put('vec3 c=post(t.rgb*lit,vD);', sea16 ? 'vec3 c=far16(post(t.rgb*lit,gDf),gDf);' : 'vec3 c=post(t.rgb*lit,gDf);');
    f2 = f2.replace(/gl_FragColor=vec4\(c,[^;]*g9wa\(\)[^;]*;/, m => m + 'if(uL116Rf>.5&&vUV.x<-.5)gl_FragColor.a=min(.996,vD/255.);'); /* the land in the water's mirror picture says how far off it stands (055zzzzz2) */ }
  /* flat water seen from above is the living sea's to draw (055zzzzz2); the lines after this stay for waterfalls, under water and the reflection pass */
  if (sea16) { const a = 'if(uCut<.01&&vUV.x>-.5){if(uCanoeDry>.5){', i = f2.lastIndexOf(a), e = i < 0 ? -1 : f2.indexOf('discard;}', i); if (e < 0) G119.miss.push('sea16'); else { const hull = f2.slice(i + 'if(uCut<.01&&vUV.x>-.5){'.length, e + 'discard;}'.length);
    f2 = f2.slice(0, i) + 'if(uCut<.01&&vUV.x>-.5&&uG9On>.5&&uG9S.x>.001&&uL116Rf<.5&&uCamF.y>vP.y+uG9S.w+.02&&(uSrfG.w>.5||abs(normalize(cross(dFdx(vP),dFdy(vP))).y)>.6)){' + hull + 'if(vP.y>uClip.w&&distance(vP.xz,uClip.xy)<uClip.z)discard;g9water(max(L116K*(vL.x*uSkyLevel),L116A*uAmb)+L116B*(vL.y*vL.y*1.25)+L116P);if(uDbgP>.5)gl_FragColor=vec4(fract(vP.x/256.),fract(vP.z/256.),vP.y/64.,1.);return;}' + f2.slice(i); } }
  if (typeof FOG119 !== 'undefined' && FOG119.patchT) f2 = FOG119.patchT(f2, W); /* [FOG v119]: cloud shadows in the ground light */
  /* the waves at the shore stand up out of the sea: the corners of their net are moved here (055zzzzz2b) */
  if (sea16 && typeof SHORE16_VERT === 'function' && vs.indexOf('vSrf') < 0) { const q = SHORE16_VERT(), m = vs.indexOf('void main(){'); vs = vs.slice(0, m) + q.head + 'void main(){' + q.body + vs.slice(m + 12).replace('vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);', 'vP=P16;vD=length(P16-uCam);gl_Position=uVP*vec4(P16,1.);'); }
  /* compile and link, keeping attribute locations and every uniform value */
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let np; try { np = gl.createProgram(); gl.attachShader(np, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(np, mk(gl.FRAGMENT_SHADER, f2));
    for (const [n, loc] of Object.entries(pr.a || {})) if (loc >= 0) gl.bindAttribLocation(np, loc, n);
    gl.linkProgram(np); if (!gl.getProgramParameter(np, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(np)); } catch (e) { G119.err = String(e && e.message || e).slice(0, 500); return false; }
  const old = pr.p, n = gl.getProgramParameter(old, gl.ACTIVE_UNIFORMS), keep = [];
  gl.useProgram(old); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(old, i); if (a.size > 1) continue; const loc = gl.getUniformLocation(old, a.name); if (loc) keep.push([a, gl.getUniform(old, loc)]); }
  const u = {}; const nu = gl.getProgramParameter(np, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const a = gl.getActiveUniform(np, i); u[a.name] = gl.getUniformLocation(np, a.name); if (a.size > 1 && a.name.endsWith('[0]')) u[a.name.slice(0, -3)] = u[a.name]; }
  const at2 = {}; const na = gl.getProgramParameter(np, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < na; i++) { const a = gl.getActiveAttrib(np, i); at2[a.name] = gl.getAttribLocation(np, a.name); }
  gl.useProgram(np);
  for (const [a, val] of keep) { const loc = u[a.name]; if (!loc || val == null) continue; const T = a.type;
    try { if (T === gl.FLOAT) gl.uniform1f(loc, val); else if (T === gl.FLOAT_VEC2) gl.uniform2fv(loc, val); else if (T === gl.FLOAT_VEC3) gl.uniform3fv(loc, val); else if (T === gl.FLOAT_VEC4) gl.uniform4fv(loc, val);
      else if (T === gl.INT || T === gl.SAMPLER_2D || T === gl.BOOL) gl.uniform1i(loc, +val); else if (T === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, val); else if (T === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, val); } catch (_) {} }
  if (u.uG9A) gl.uniform1i(u.uG9A, G119U[0]); if (u.uG9B) gl.uniform1i(u.uG9B, G119U[1]); if (u.uG9C) gl.uniform1i(u.uG9C, G119U[2]); try { surf16Units({ p: np, u }); gl.useProgram(np); } catch (_) {}
  for (const k of Object.keys(pr)) { if (k === 'p' || k === 'u' || k === 'a') continue; if (typeof WebGLUniformLocation !== 'undefined' && pr[k] instanceof WebGLUniformLocation) pr[k] = gl.getUniformLocation(np, k); }
  try { if (typeof L116 !== 'undefined' && L116.progs) { const i = L116.progs.indexOf(pr); if (i < 0 && pr.l116) L116.progs.push(pr); } } catch (_) {}
  pr.p = np; pr.u = u; pr.a = at2; gl.deleteProgram(old); G119.linked = true; return true;
}

/* ---------- 4. every frame: textures bound, time, season, wind, sea level, detail ---------- */
function g119Dry() { /* 0 green .. 1 dry, through the year: the dry side greens with the winter rains (Nov-Mar) and dries by late summer. v1.12.11: Jessie saw the
   late-summer grass as gold sand ("the sand is still gold", in the heir's time, which lands in summer): the dry grass is a dull olive straw now, never sand-coloured, and the summer peak is lower. v1.12 (time caves branch): gold sand was still reported
   on the 1400s shore; the dry grass by the sea was still read as sand (olive-yellow on screen), so the straw is darker and greener and never
   loses all its green, and exposed sand is black basalt sand on every beach (Jessie, 23 Dec 2026); gold sand only in the time caves' 2026 */
  const y = typeof dayOfYear === 'function' ? dayOfYear() / 8 : 1; const pts = [[0, .2], [.5, .28], [1, .48], [1.6, .66], [2.2, .6], [2.8, .4], [3.2, .2], [3.7, .12], [4, .2]];
  for (let i = 0; i < pts.length - 1; i++) if (y >= pts[i][0] && y <= pts[i + 1][0]) { const t = (y - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t; } return .3; }
function g119Frame() {
  if (!running || typeof progT === 'undefined') return;
  const heir = (() => { try { return heir119() ? 1 : 0; } catch (_) { return 0; } })(); const key = SEED + ':' + SX + ':' + heir + ':' + (typeof generation !== 'undefined' ? generation : 0);
  if (G119.key !== key) { G119.key = key; try { g119Build(); } catch (e) { G119.err = 'build: ' + (e && e.message || e); } }
  if (!G119.linked) { if (!g119Relink()) { G119.on = false; return; } }
  const pr = progT, u = pr.u; if (!u.uG9On) return;
  for (let k = 0; k < 3; k++) { gl.activeTexture(gl.TEXTURE0 + G119U[k]); gl.bindTexture(gl.TEXTURE_2D, G119.tex[k]); } surf16Bind(); gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(pr.p); const sk = typeof skyState === 'function' ? skyState() : { day: 1 };
  gl.uniform1f(u.uG9On, G119.on ? 1 : 0); gl.uniform1f(u.uG9T, performance.now() / 1000 % 3600); gl.uniform1f(u.uG9Dry, G119.dry = g119Dry()); gl.uniform1f(u.uG9Sea, typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + .88);
  gl.uniform1f(u.uG9Day, Math.max(.06, sk.day ?? 1)); const q = typeof S !== 'undefined' ? +S.quality : 2; gl.uniform1f(u.uG9Det, q <= 0 ? .4 : q === 1 ? .75 : 1);
  HH.shore16?.frame(u); /* the waves: one clock for the water and the sand (055zzzzz2b) */
  if (u.uG9Gold) gl.uniform1f(u.uG9Gold, 0); /* gold sand only in the time caves' 2026 (054i sets it while that is drawn) */
  if (u.uG9I) { const I = isl119(); gl.uniform2f(u.uG9I, I.cx, I.cz); } gl.uniform2f(u.uG9Wd, .8, .6); gl.uniform1f(u.uG9Wn, Math.min(1, Math.max(0, (typeof windNow === 'function' ? windNow() : .4) - .3) * 1.4));
}
{ const _r = render; render = function () { try { g119Frame(); } catch (e) { G119.err = 'frame: ' + (e && e.message || e); } return _r.apply(this, arguments); }; }

/* ---------- 5. walking: soft sand and loose cinder slow you, rough lava more ---------- */
function g119Walk(x, z) { const g = g119At(x, z); if (!g || P.inWater) return 1; let f = 1; f -= Math.max(g.sand, g.black) * .12 + g.picon * .1 + g.lava * (1 - g.rope) * .26 + g.lava * g.rope * .1 + g.pebble * .18; return Math.max(.66, f); }
{ const _kb = kbMove; kbMove = function () { const r = _kb.apply(this, arguments); const f = G119.kbF || 1; if (f >= .999) return r; const l = Math.hypot(r[0], r[1]); const n = l > 1 ? 1 / l : 1; return [r[0] * n * f, r[1] * n * f]; }; }
{ const _up = updatePlayer; updatePlayer = function (dt) {
    if (P.inWater || P.flying || (typeof riding === 'function' && riding()) || IN.on || bmOn) { G119.kbF = 1; return _up.apply(this, arguments); }
    G119.walk += (g119Walk(P.x, P.z) - G119.walk) * Math.min(1, dt * 4); const f = G119.walk; G119.kbF = f; const mx = inp.mx, mz = inp.mz; inp.mx *= f; inp.mz *= f;
    try { return _up.apply(this, arguments); } finally { inp.mx = mx; inp.mz = mz; G119.kbF = 1; } }; }

/* ---------- 6. footprints: soft sand and loose cinder take a print; the sea and the wind smooth them away ---------- */
const FP119 = { list: [], prog: null, buf: null, ib: null, d: 0, side: 1, lx: null, lz: null, npc: new Map() };
function fp119Soft(x, z) { const g = g119At(x, z); if (!g) return 0; const top = (() => { try { const X = Math.floor(x), Z = Math.floor(z), h = terrainHeights[X + Z * SX]; return world[IDX(X, h, Z)]; } catch (_) { return 0; } })();
  return Math.max(g.sand, g.black, g.picon * .8, top === SAND ? .8 : 0, g.field * .7) * (1 - g.rock) * (1 - g.lava * (1 - g.rope * .3)); }
function fp119Step(who, x, z, yaw, size) { const soft = fp119Soft(x, z); if (soft < .3) return; const y = (typeof groundY === 'function' ? groundY(Math.floor(x), Math.floor(z)) : null); if (y == null) return; const L = FP119.list; L.push({ x, z, y: (typeof naturalCornerY === 'function' ? y + 1 : y + 1), yaw, t: 0, s: size || 1, k: soft, wet: y + 1 < SEA + 1.3 }); if (L.length > 160) L.shift(); }
function fp119Track(dt) { /* the player and the people walking near you */
  const walk = (key, o, x, z, yaw, size, child) => { let s = FP119.npc.get(key); if (!s) { s = { lx: x, lz: z, d: 0, side: 1 }; FP119.npc.set(key, s); } const d = Math.hypot(x - s.lx, z - s.lz); if (d > 3) { s.lx = x; s.lz = z; return; } s.d += d; s.lx = x; s.lz = z;
    const stride = child ? .45 : .68; if (s.d > stride) { s.d = 0; s.side = -s.side; const ox = Math.cos(yaw) * .11 * s.side, oz = -Math.sin(yaw) * .11 * s.side; fp119Step(key, x + ox, z + oz, yaw, size); } };
  if (!P.flying && !P.inWater && P.onGround !== false && !IN.on && !bmOn) walk('P', P, P.x, P.z, (typeof WKC119 !== 'undefined' && WKC119.yawB != null) ? WKC119.yawB : P.yaw, 1);
  try { for (const e of ents) { if ((e.type !== 'villager' && e.type !== 'reeve') || e.dead || e.hidden || e.v?.inside) continue; if (Math.abs(e.x - camEx) > 30 || Math.abs(e.z - camEz) > 30) continue; walk(e, e, e.x, e.z, e.yaw || 0, (e.v?.age ?? 30) < 12 ? .7 : 1, (e.v?.age ?? 30) < 12); } } catch (_) {}
  for (const f of FP119.list) f.t += dt * (f.wet ? 9 : 1) * (1 + (typeof windNow === 'function' ? Math.max(0, windNow() - .5) : 0)); FP119.list = FP119.list.filter(f => f.t < 120); }
function fp119Draw() {
  if (!FP119.list.length || bmOn || IN.on || !IB.ext) return; const ext = IB.ext;
  if (!FP119.prog) { FP119.prog = mkProg(`attribute vec2 aQ;attribute vec4 iP,iA;uniform mat4 uVP;varying vec2 vQ;varying float vA;void main(){float c=cos(iP.w),s=sin(iP.w);vec2 q=aQ*vec2(.1,.16)*iA.y;vec3 w=vec3(iP.x+q.x*c+q.y*s,iP.y+.025,iP.z-q.x*s+q.y*c);vQ=aQ;vA=iA.x;gl_Position=uVP*vec4(w,1.);}`,
    `precision mediump float;varying vec2 vQ;varying float vA;void main(){float w=.4+.16*smoothstep(-.7,.5,vQ.y)-.07*smoothstep(.3,-.1,abs(vQ.y+.1));float d=length(vec2(vQ.x/w,max(abs(vQ.y)-.5,0.)*2.2));float m=1.-smoothstep(.82,1.,d);float rim=smoothstep(.95,1.08,d)*(1.-smoothstep(1.08,1.35,d));float toe=smoothstep(.25,.55,vQ.y)*(.5+.5*sin(vQ.x*22.));vec3 c=mix(vec3(1.),vec3(.55,.51,.47)+toe*.06,m*vA);c=mix(c,vec3(1.1,1.08,1.04),rim*vA*.7);gl_FragColor=vec4(c,1.);}`);
    FP119.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FP119.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); FP119.ib = gl.createBuffer(); }
  const D = []; for (const f of FP119.list) { if (Math.abs(f.x - camEx) > 40 || Math.abs(f.z - camEz) > 40) continue; const fade = Math.max(0, 1 - f.t / 120) * f.k; if (fade < .03) continue; D.push(f.x, f.y, f.z, f.yaw + Math.PI, fade, f.s, 0, 0); }
  if (!D.length) return; const pr = FP119.prog; gl.useProgram(pr.p); enableAttrs(pr.a.aQ, pr.a.iP, pr.a.iA); gl.bindBuffer(gl.ARRAY_BUFFER, FP119.buf); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, FP119.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(pr.a.iP, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(pr.a.iA, 4, gl.FLOAT, false, 32, 16); ext.vertexAttribDivisorANGLE(pr.a.iP, 1); ext.vertexAttribDivisorANGLE(pr.a.iA, 1);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); const wasB = gl.isEnabled(gl.BLEND); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2); const wasC = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
  ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, D.length / 8); ext.vertexAttribDivisorANGLE(pr.a.iP, 0); ext.vertexAttribDivisorANGLE(pr.a.iA, 0);
  if (wasC) gl.enable(gl.CULL_FACE); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!wasB) gl.disable(gl.BLEND); }
HH.on('drawAmbient:after', function () { try { const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (FP119.lt || now))); FP119.lt = now; fp119Track(dt); fp119Draw(); } catch (e) { FP119.err = String(e && e.message || e); } }, { id: 'ground119:prints', owner: 'claudeA', order: 34 });
HH.on('startGame:before', function () { FP119.list = []; FP119.npc = new Map(); }, { id: 'ground119:printsreset', owner: 'claudeA', order: 40 });

window.GROUND119 = { at: g119At, state: () => ({ linked: G119.linked, on: G119.on, err: G119.err, cones: G119.cones, flows: G119.flows.map(f => ({ n: f.path.length, rope: f.rope, from: f.path[0], to: f.path[f.path.length - 1] })), walk: +G119.walk.toFixed(2), dry: +g119Dry().toFixed(2) }), toggle: v => { G119.on = v !== false; }, prints: () => FP119.list.length };
/* ===================== [GROUND v119] END ===================== */

/* ===================== [WALK v119] BEGIN · claudeA · the camera and the walk, after Jessie's clip =====================
   Jessie (26 Nov): "replicate the body movements and the way the camera moves as the character walks"; "make switching first and
   third person D-pad right and X at the same time".
   1. Camera switch: V on the keyboard, LT + touchpad on the controller, and the Pause menu button. (The first version put it
      on D-pad right + X; since 16 Dec that is Álvaro's kind Speak in the body controls, 055zzz1.) */
/* the Pause menu button names the shortcuts */
HH.on('openPause:filter', function (r) { setTimeout(() => { try { const b = document.getElementById('cameraMode63'); if (b && !b.dataset.wk119) { b.dataset.wk119 = '1'; const lab = () => 'Camera · ' + (S.camera63 === 'third' ? 'Third person' : 'First person') + ' (V · LT + touchpad)'; b.textContent = lab(); b.addEventListener('click', () => setTimeout(() => { b.textContent = lab(); }, 0)); } } catch (_) {} }, 0); return r; }, { id: 'walk119:pausecam', owner: 'claudeA', order: 12000 });

/* 2. The walk, for everyone (Jessie's two clips: a man and a woman walking). What the clips show and the old walk lacked:
   the body slides over the standing foot each step (weight shift), the hips roll and swivel more (more for women, whose feet
   also land nearer one line), the shoulders turn back against the hips and stay level, the head stays steady, elbows stay soft
   and a woman's arms swing closer to the body. Added on top of the existing gait (gait99, claudeB/codex), only while walking or
   jogging and never over fights, carrying, riding, ropes, the hanging scene or authored poses. */
function wk119Fem(dn) { if (!dn) return false; if (dn.sex === 'f') return true; if (dn.sex === 'm') return false; return (dn.frame ?? .7) <= .5; }
function wk119Skip(o) { return !o || o.fight || o.carry63 || o.hang110 || o.pose117 || o.rope118 || o.baby118 || o.drums118 || o.viewmodel63 || o.armsOnly63 || o.corpse63 || (o.player63 && typeof SW119 !== 'undefined' && SW119.swim); }
HH.on('poseBones:pose', function (A, D, dn, o) { try {
  if (wk119Skip(o) || !(A.m > .12)) return; const fem = wk119Fem(dn), run = typeof gait99RunAmt === 'function' ? gait99RunAmt(o.spd, A.m) : 0, k = A.m * (1 - run * .55);
  const s = Math.sin(A.ph || 0), c = Math.cos(A.ph || 0);
  const roll = s * (fem ? .065 : .035) * k, yaw = -s * (fem ? .035 : .05) * k;
  A.P0[3] += roll; A.P0[2] += yaw; A.T1[1] -= yaw * .95; A.T1[2] -= roll * .75; A.H1[2] -= roll * .3; A.H1[1] -= yaw * .4;
  const fl = .2 + .12 * Math.max(0, c); A.lf = Math.max(A.lf || 0, fl * (1 + run)); A.rf = Math.max(A.rf || 0, (.2 + .12 * Math.max(0, -c)) * (1 + run));
  /* The hand-keyed walk already uses the recorded arm range. Keep the old gain for running and other poses. */
  const d = ((A.la || 0) - (A.ra || 0)) * .5, g = (fem ? .55 : .9) * k * (1 - walk124Weight(o, A.m)); A.la = (A.la || 0) + d * g; A.ra = (A.ra || 0) - d * g;
  if (fem) { A.lz = (A.lz || 0) * .7; A.rz = (A.rz || 0) * .7; }
} catch (_) {} }, { id: 'walk119:gait', owner: 'claudeA', order: 300 });
/* the weight shift itself: the whole body slides a few centimetres toward the standing foot */
const WKB119 = { T: new Float32Array(16), O: new Float32Array(16) };
{ const _pb = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) {
    try { const m = Math.min(1, mvf || 0); if (base && m > .12 && !wk119Skip(o)) { const fem = wk119Fem(dn), sh = Math.sin(anim || 0) * (fem ? .032 : .02) * m * (1 - Math.min(1, Math.max(0, ((o && o.spd) || 0) - 2.8))), T = WKB119.T;
      T.fill(0); T[0] = T[5] = T[10] = T[15] = 1; T[12] = sh; hMul(WKB119.O, base, T); base.set(WKB119.O); } } catch (_) {}
    return _pb.apply(this, arguments); }; }

/* 3. The follow camera (Jessie's clip): over the right shoulder (the character a little left of centre), about 3.2 m back and a
   little above, looking slightly down; it follows with a soft lag on start, stop and turn, and holds steady instead of bobbing
   with each step. At the surface of the water it comes down near the waterline. Collisions still pull it in ([CAMERA v63]).
   Fights, aiming and authored cameras keep their own framing. */
const WKC119 = { x: null, y: 0, z: 0, by: 0, t: 0, off: .42, yawB: null };
function wk119Plain() { try { return !(CB.lock || CB.aim || CB.draw || CB.grap || CB.choke) && !P.riding && !(typeof KC !== 'undefined' && KC.on); } catch (_) { return true; } }
{ const _cf = cameraFrame63; cameraFrame63 = function () {
    const r = _cf.apply(this, arguments);
    try { if (!CAMERA63.active || !wk119Plain() || CAMERA63.dist < .9) { WKC119.x = null; return r; }
      const d = lookDir(), dist = CAMERA63.dist, ex = camEx + d[0] * dist, ey = camEy + d[1] * dist, ez = camEz + d[2] * dist; /* the eye the original pulled back from */
      const now = performance.now() / 1000, dt = Math.min(.1, Math.max(.001, now - (WKC119.t || now))); WKC119.t = now;
      if (WKC119.x === null || Math.hypot(ex - WKC119.x, ez - WKC119.z) > 4 || Math.abs(ey - WKC119.y) > 3 || S.reduce) { WKC119.x = ex; WKC119.y = ey; WKC119.z = ez; }
      else { const kh = 1 - Math.exp(-11 * dt), kv = 1 - Math.exp(-6 * dt); WKC119.x += (ex - WKC119.x) * kh; WKC119.z += (ez - WKC119.z) * kh; WKC119.y += (ey - WKC119.y) * kv; }
      let py = WKC119.y + .12; if (typeof SW119 !== 'undefined' && SW119.swim && SW119.surf != null && !P.headWater) py = Math.max(SW119.surf + .35, py - .45);
      const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw); let off = WKC119.off; const back = Math.min(dist, 3.2 + (P.sprint ? .35 : 0));
      let cx = WKC119.x + rx * off - d[0] * back, cy = py - d[1] * back, cz = WKC119.z + rz * off - d[2] * back;
      for (let i = 0; i < 4 && (cameraBlocked63(cx, cy, cz) || (typeof camSolid106 === 'function' && camSolid106(cx, cy, cz, .2))); i++) { off *= .5; cx = WKC119.x + rx * off - d[0] * back; cz = WKC119.z + rz * off - d[2] * back; }
      if (cameraBlocked63(cx, cy, cz)) return r; camEx = cx; camEy = cy; camEz = cz;
    } catch (_) {} return r; }; }

/* 4. The body faces where it walks (third person): it turns smoothly toward the direction of travel instead of always facing the
   camera; standing still it keeps its heading. In a fight, aiming or riding it faces where you look, as before. */
function wk119BodyYaw(dt) { const sp = Math.hypot(P.vx || 0, P.vz || 0); if (WKC119.yawB === null || !wk119Plain() || !(typeof thirdPerson63 === 'function' && thirdPerson63())) { WKC119.yawB = P.yaw; return; }
  if (sp > .35) { const tgt = Math.atan2(-P.vx, -P.vz); let dd = tgt - WKC119.yawB; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI; WKC119.yawB += dd * (1 - Math.exp(-(sp > 3 ? 12 : 9) * dt)); } }
{ const _vm2 = drawViewModel; drawViewModel = function () {
    if (!(typeof thirdPerson63 === 'function' && thirdPerson63()) || WKC119.yawB === null || !wk119Plain()) return _vm2.apply(this, arguments);
    const y0 = P.yaw; P.yaw = WKC119.yawB; try { return _vm2.apply(this, arguments); } finally { P.yaw = y0; } }; }
HH.on('drawAmbient:before', function () { try { const now = performance.now() / 1000, dt = Math.min(.1, Math.max(.001, now - (WKC119.tb || now))); WKC119.tb = now; wk119BodyYaw(dt); } catch (_) {} }, { id: 'walk119:bodyyaw', owner: 'claudeA', order: 40 });
/* ===================== [WALK v119] END ===================== */

/* ===================== [SEA v119] BEGIN · claudeA · the island's sea: plants, fish, turtles, rays, seals and the shore =====================
   Jessie (26-27 Nov): sea animals of the Canaries at that time; sea plants; research how they move and look; colour, movement and
   lighting; gather and fish, real hazards, animals that react; monk seals fade with the eras. Reference: sea-ref.md (claudeA) and
   her photos (angel shark on sand, seagrass edge, basalt reefs, green turtle).
   Who lives where (all placed from the ground map of [GROUND v119]):
   - basalt reef in the shallows: vieja (scarlet females with a grey shoulder and yellow tail saddle, grey males), a moray in a
     crevice, octopus, Diadema urchins, red starfish; Cystoseira bushes on the shallowest rock, pink Asparagopsis and Padina fans.
   - pale sand: angel sharks lying flat with only their eyes showing, stingrays gliding.
   - seagrass (sebadal) on the sheltered south-east bottoms: swaying Cymodocea, Caulerpa, grazing green turtles.
   - open water: bogue schools over the reef, a barracuda school deeper; a bottlenose dolphin pod offshore.
   - the shore: red rock crabs at the waterline, limpets and winkles on the rocks, monk seals hauled out on a quiet beach
     (a colony in the Originals' time, a few once the colony stands, none in the heir's time: they were hunted out by about 1500).
   How they move (from the swimming studies): fish bend in a travelling wave whose amplitude grows toward the tail (quadratic
   envelope, wavelength about one body, tail-tip swing about a fifth of the length) and go faster by beating faster; morays ripple
   their whole length; turtles flap their front flippers like wings and glide; stingrays ripple their fin margins (more than one
   wave), dolphins beat their flukes up and down; seagrass and algae swing passively with the wave orbit, tips lagging the base.
   Light: below the surface colour is absorbed with depth (red first) and caustics play over everything; seen from above,
   anything under the surface is tinted by the water it is seen through. Inked outlines match the rest of the island. */
const SEA119 = { built: '', groups: [], plants: [], fx: [], prog: null, mesh: {}, inst: null, iBuf: null, near: [], ink: [], t0: performance.now() / 1000, hurtT: 0, sealsEra: -1, err: null, gath: [] };
function sea119Hash(a, b, c) { return hash81(Math.floor(a), Math.floor(b), c); }
function sea119Bed(x, z) { const X = Math.max(0, Math.min(SX - 1, Math.floor(x))), Z = Math.max(0, Math.min(SZ - 1, Math.floor(z))); return terrainHeights[X + Z * SX] + 1; }
const SEA119S = SEA + .88;

/* ---------- 1. meshes, built from life ---------- */
/* vertex: pos3 nor3 col3 w2 (w.x = along body 0 head .. 1 tail, or height 0 base .. 1 tip; w.y = part: 0 body, 1 limb/fin that flaps, 2 tail fin, 3 spine) */
function seaM() { return { v: [] }; }
function seaTri(m, a, b, c, col, wa, wb, wc) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  const ca = typeof col[0] === 'number' ? [col, col, col] : col; for (const [p, cc, w] of [[a, ca[0], wa], [b, ca[1], wb], [c, ca[2], wc]]) m.v.push(p[0], p[1], p[2], nx, ny, nz, cc[0], cc[1], cc[2], w[0], w[1]); }
function seaQuad(m, a, b, c, d, col, wa, wb, wc, wd) { if (typeof col[0] === 'number') { seaTri(m, a, b, c, col, wa, wb, wc); seaTri(m, a, c, d, col, wa, wc, wd); } else { seaTri(m, a, b, c, [col[0], col[1], col[2]], wa, wb, wc); seaTri(m, a, c, d, [col[0], col[2], col[2]], wa, wc, wd); } }
/* a lofted body along +z (head at +z): rings of 10 around an ellipse; colF(s, ang, x, y) gives the colour (ang 0 = top) */
function seaLoft(m, L, prof, colF, part) { const R = 10, rings = [];
  for (const [s, w, h, yo] of prof) { const z = L * (.5 - s), ring = []; for (let i = 0; i < R; i++) { const a = i / R * 6.2832, x = Math.sin(a) * w * L, y = Math.cos(a) * h * L + (yo || 0) * L; ring.push([[x, y, z], colF(s, a, x, y), [s, part || 0]]); } rings.push(ring); }
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < R; i++) { const A = rings[r][i], B = rings[r][(i + 1) % R], C = rings[r + 1][(i + 1) % R], D = rings[r + 1][i];
    seaTri(m, A[0], B[0], C[0], [A[1], B[1], C[1]], A[2], B[2], C[2]); seaTri(m, A[0], C[0], D[0], [A[1], C[1], D[1]], A[2], C[2], D[2]); } return m; }
function seaFin(m, pts, col, ws) { /* a flat fin from a polygon fan, double sided */ for (let i = 1; i < pts.length - 1; i++) { seaTri(m, pts[0], pts[i], pts[i + 1], col, ws[0], ws[i], ws[i + 1]); seaTri(m, pts[0], pts[i + 1], pts[i], col, ws[0], ws[i + 1], ws[i]); } }
function seaMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function seaFish(kind) { const m = seaM();
  if (kind === 'viejaF' || kind === 'viejaM') { const F = kind === 'viejaF';
    seaLoft(m, 1, [[0, .02, .03], [.06, .1, .13, -.01], [.2, .15, .2], [.42, .15, .2], [.64, .11, .15], [.82, .055, .08], [.9, .035, .055]], (s, a, x, y) => {
      const belly = Math.cos(a) < -.35; let c = F ? [.86, .14, .1] : [.42, .45, .44];
      if (F && s < .38 && Math.cos(a) > -.2) c = seaMix(c, [.5, .5, .52], .85); if (F && s > .72 && s < .88) c = [.98, .78, .12]; if (!F && s > .28 && s < .4 && Math.abs(x) > .1) c = [.12, .12, .14];
      if (belly) c = seaMix(c, F ? [.95, .5, .4] : [.7, .7, .66], .6); if (s < .07) c = F ? [.82, .3, .2] : [.36, .38, .37]; return c; }, 0);
    const tail = F ? [.9, .2, .14] : [.35, .38, .38]; seaFin(m, [[0, 0, -.38], [0, .16, -.52], [0, .02, -.47], [0, -.14, -.52]], tail, [[.9, 2], [1, 2], [1, 2], [1, 2]]);
    seaFin(m, [[0, .19, .2], [0, .26, .05], [0, .24, -.15], [0, .15, -.28]], F ? [.8, .2, .15] : [.38, .4, .42], [[.3, 0], [.45, 0], [.65, 0], [.78, 0]]);
    for (const sx of [-1, 1]) seaFin(m, [[sx * .14, -.03, .2], [sx * .26, -.06, .1], [sx * .2, -.08, .06]], F ? [.95, .55, .3] : [.5, .5, .5], [[.3, 1], [.4, 1], [.42, 1]]); }
  else if (kind === 'bogue') { seaLoft(m, 1, [[0, .01, .02], [.06, .07, .08], [.25, .1, .11], [.55, .09, .1], [.8, .045, .05], [.9, .025, .03]], (s, a, x, y) => { const up = Math.cos(a); let c = up > .4 ? [.25, .42, .45] : up > -.3 ? [.78, .8, .8] : [.95, .95, .92]; const band = Math.abs(y - .02) < .012 || Math.abs(y + .03) < .01; if (band && up > -.3) c = [.85, .72, .32]; if (s < .06) c = [.5, .55, .55]; return c; }, 0);
    seaFin(m, [[0, 0, -.38], [0, .12, -.53], [0, 0, -.46], [0, -.12, -.53]], [.6, .65, .62], [[.9, 2], [1, 2], [1, 2], [1, 2]]); }
  else if (kind === 'barracuda') { seaLoft(m, 1, [[0, .005, .01], [.08, .035, .04], [.3, .05, .055], [.65, .045, .05], [.88, .022, .026], [.94, .015, .016]], (s, a, x, y) => { const up = Math.cos(a); let c = up > .35 ? [.32, .38, .4] : up > -.4 ? [.75, .78, .8] : [.92, .93, .92]; if (up > -.2 && Math.abs(((s * 18) % 1) - .5) < .07 && s > .2 && s < .8) c = seaMix(c, [.2, .22, .25], .7); return c; }, 0);
    seaFin(m, [[0, 0, -.42], [0, .08, -.52], [0, 0, -.48], [0, -.08, -.52]], [.4, .45, .45], [[.95, 2], [1, 2], [1, 2], [1, 2]]); }
  else if (kind === 'moray') { seaLoft(m, 1, [[0, .01, .015], [.03, .035, .045], [.1, .042, .05], [.5, .04, .046], [.85, .03, .04], [1, .004, .02]], (s, a, x, y) => { const sp = sea119Hash(s * 40, a * 3, 77) > .72; let c = seaMix([.32, .24, .14], [.5, .4, .22], sea119Hash(s * 9, a, 7)); if (sp) c = [.05, .04, .03]; if (Math.cos(a) < -.4) c = seaMix(c, [.6, .55, .38], .4); return c; }, 0); }
  else if (kind === 'dolphin') { seaLoft(m, 1, [[0, .006, .008], [.05, .03, .028, -.005], [.12, .06, .06], [.4, .1, .11], [.7, .07, .07], [.9, .025, .025], [.95, .015, .015]], (s, a) => { const up = Math.cos(a); return up > .1 ? [.42, .46, .5] : up > -.45 ? [.6, .64, .66] : [.86, .88, .88]; }, 0);
    seaFin(m, [[0, .1, .05], [0, .22, -.1], [0, .1, -.18]], [.4, .44, .48], [[.4, 0], [.55, 0], [.6, 0]]); seaFin(m, [[0, 0, -.44], [.13, 0, -.53], [0, 0, -.48], [-.13, 0, -.53]].map(p => [p[0], p[1], p[2]]), [.4, .44, .48], [[.95, 2], [1, 2], [1, 2], [1, 2]]);
    for (const sx of [-1, 1]) seaFin(m, [[sx * .06, -.04, .2], [sx * .17, -.08, .1], [sx * .06, -.05, .12]], [.45, .48, .5], [[.2, 1], [.3, 1], [.3, 1]]); }
  return m; }
function seaTurtle() { const m = seaM(); const shell = (s, a, x, y) => { const up = Math.cos(a); if (up < -.2) return [.86, .8, .5]; const sc = (Math.abs(((s * 4.2) % 1) - .5) < .06 || Math.abs(((a * 2.4) % 1) - .5) < .05) ? .55 : 1; return seaMix([.36, .3, .16], [.5, .42, .22], sea119Hash(s * 6, a * 2, 3)).map(v => v * sc + (1 - sc) * .2); };
  seaLoft(m, 1, [[0, .05, .02, -.02], [.06, .2, .07], [.3, .3, .14], [.6, .28, .12], [.85, .17, .06], [.95, .05, .02]], shell, 0);
  seaLoft(m, .4, [[0, .04, .05], [.3, .1, .1], [.7, .09, .09], [1, .08, .07]].map(([s, w, h]) => [s, w, h, 0]), (s, a) => (sea119Hash(s * 9, a * 5, 9) > .6 ? [.3, .26, .14] : [.62, .55, .32]), 0);
  for (const v of m.v.length ? [] : []) v; /* (head is offset below) */
  const head = m.v.length; /* shift the last loft (the head) forward */ for (let i = m.v.length - 10 * 6 * 11 * 3; i < m.v.length; i += 11) { if (i < 0) continue; m.v[i + 2] += .52; m.v[i + 1] -= .01; }
  const fcol = [.42, .36, .2], fedge = [.85, .8, .6];
  for (const sx of [-1, 1]) { seaFin(m, [[sx * .22, 0, .22], [sx * .7, -.03, .08], [sx * .78, -.04, -.08], [sx * .25, 0, .08]], [fcol, fedge, fedge, fcol].length ? fcol : fcol, [[.25, 1], [.3, 1], [.35, 1], [.3, 1]]);
    seaFin(m, [[sx * .18, -.01, -.3], [sx * .36, -.02, -.42], [sx * .2, -.01, -.44]], fcol, [[.8, 3], [.9, 3], [.9, 3]]); } return m; }
function seaRay(kind) { const m = seaM(), N = 12; /* a disc, thicker in the middle; 'sting' grey-brown, 'angel' the angel shark */
  const ang = kind === 'angel'; const W = ang ? .3 : .5, Lz = ang ? .55 : .5;
  const half = z => ang ? (z > .15 ? W * (1 - (z - .15) * .9) : z > -.35 ? W * (1 - Math.abs(z - .15) * .3) : W * .32 * (1 - (-.35 - z) * .6)) : W * (1 - Math.abs(z) * .85);
  const P = (u, v, top) => { const x = (u - .5) * 2, z = (v - .5) * 2, hw = Math.max(.02, half(z)); const xx = x * hw, th = Math.max(0, (1 - x * x)) * (1 - z * z * .7) * (ang ? .055 : .04) * (top ? 1 : -.45); return [xx, th, z * Lz]; };
  const col = (p, top) => { if (!top) return [.9, .88, .84]; if (ang) { const n1 = sea119Hash(p[0] * 30, p[2] * 30, 11), n2 = sea119Hash(p[0] * 9, p[2] * 9, 13); let c = seaMix([.64, .52, .34], [.5, .39, .24], n2); if (n1 > .83) c = seaMix(c, [.86, .78, .62], .8); if (n1 < .14) c = seaMix(c, [.3, .22, .13], .8); return c; } return seaMix([.36, .33, .3], [.45, .41, .36], sea119Hash(p[0] * 8, p[2] * 8, 21)); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, v0 = j / N, v1 = (j + 1) / N; for (const top of [true, false]) { const a = P(u0, v0, top), b = P(u1, v0, top), c = P(u1, v1, top), d = P(u0, v1, top); const wa = [1 - v0, 0], wb = [1 - v0, 0], wc = [1 - v1, 0], wd = [1 - v1, 0];
    if (top) { seaTri(m, a, d, c, [col(a, 1), col(d, 1), col(c, 1)], wa, wd, wc); seaTri(m, a, c, b, [col(a, 1), col(c, 1), col(b, 1)], wa, wc, wb); } else { seaTri(m, a, b, c, col(a, 0), wa, wb, wc); seaTri(m, a, c, d, col(a, 0), wa, wc, wd); } } }
  for (let i = 0; i < m.v.length; i += 11) { m.v[i + 10] = 10 + Math.min(1, Math.abs(m.v[i]) / W); }
  if (ang) { seaFin(m, [[0, .04, -.5], [0, .11, -.66], [0, .03, -.72]], [.55, .44, .28], [[.9, 2], [1, 2], [1, 2]]); seaFin(m, [[0, 0, -.74], [.09, .01, -.86], [0, 0, -.82], [-.09, .01, -.86]], [.5, .4, .26], [[1, 2], [1, 2], [1, 2], [1, 2]]);
    for (const sx of [-1, 1]) { seaTri(m, [sx * .05, .058, .34], [sx * .075, .058, .31], [sx * .05, .066, .3], [.06, .05, .04], [0, 0], [0, 0], [0, 0]); seaTri(m, [sx * .05, .058, .34], [sx * .05, .066, .3], [sx * .075, .058, .31], [.06, .05, .04], [0, 0], [0, 0], [0, 0]); } }
  else { seaFin(m, [[0, .01, -.5], [.012, .01, -1.15], [-.012, .01, -1.15]], [.3, .28, .25], [[1, 0], [1, 0], [1, 0]]); }
  return m; }
function seaUrchin() { const m = seaM(); seaLoft(m, .09, [[0, .001, .001], [.15, .3, .3], [.5, .5, .42], [.85, .3, .3], [1, .001, .001]], () => [.05, .05, .07], 0); for (let i = 0; i < m.v.length; i += 11) { const z = m.v[i + 2]; m.v[i + 2] = 0; m.v[i + 1] = z + .03; }
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, el = .25 + (i % 7) / 7 * 1.2, L = .17 + (i % 3) * .04, dx = Math.cos(a) * Math.cos(el), dy = Math.sin(el), dz = Math.sin(a) * Math.cos(el); const b = [dx * .04, .03 + dy * .035, dz * .04], t = [b[0] + dx * L, b[1] + dy * L, b[2] + dz * L], s = [-dz * .005, 0, dx * .005];
    seaTri(m, [b[0] + s[0], b[1], b[2] + s[2]], [b[0] - s[0], b[1], b[2] - s[2]], t, [[.05, .05, .07], [.05, .05, .07], [.12, .1, .16]], [0, 3], [0, 3], [1, 3]); seaTri(m, [b[0] - s[0], b[1], b[2] - s[2]], [b[0] + s[0], b[1], b[2] + s[2]], t, [.05, .05, .07], [0, 3], [0, 3], [1, 3]); }
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; seaTri(m, [Math.cos(a) * .035, .07, Math.sin(a) * .035], [Math.cos(a + .2) * .03, .072, Math.sin(a + .2) * .03], [Math.cos(a) * .02, .078, Math.sin(a) * .02], [.2, .45, .9], [0, 0], [0, 0], [0, 0]); } return m; }
function seaStar() { const m = seaM(); const c0 = [.78, .2, .1], c1 = [.62, .14, .08]; for (let k = 0; k < 5; k++) { const a = k * 1.2566, b = a + .628; const tip = [Math.cos(a) * .12, .008, Math.sin(a) * .12], l = [Math.cos(a - .5) * .03, .015, Math.sin(a - .5) * .03], r = [Math.cos(a + .5) * .03, .015, Math.sin(a + .5) * .03];
    seaTri(m, [0, .025, 0], l, tip, [c0, c1, c1], [0, 0], [.5, 0], [1, 0]); seaTri(m, [0, .025, 0], tip, r, [c0, c1, c1], [0, 0], [1, 0], [.5, 0]); } return m; }
function seaOctopus() { const m = seaM(); const mc = (s, a) => seaMix([.55, .25, .16], [.7, .42, .28], sea119Hash(s * 8, a * 3, 31)); seaLoft(m, .22, [[0, .01, .01], [.2, .3, .3], [.55, .38, .32], [.85, .28, .22], [1, .1, .1]], mc, 0);
  for (let i = 0; i < m.v.length; i += 11) { const z = m.v[i + 2]; m.v[i + 2] = -m.v[i + 1] * .6; m.v[i + 1] = z * .9 + .09; }
  for (let k = 0; k < 8; k++) { const a = k * .785 + .2; const prof = [[0, .055, .055], [.4, .035, .035], [.8, .015, .015], [1, .003, .003]]; const arm = seaM(); seaLoft(arm, .32, prof.map(p => [p[0], p[1], p[2], 0]), (s, b) => Math.cos(b) < -.3 ? [.85, .7, .6] : mc(s, b), 1);
    for (let i = 0; i < arm.v.length; i += 11) { const x = arm.v[i], y = arm.v[i + 1], z = -arm.v[i + 2] + .16; const ca = Math.cos(a), sa = Math.sin(a); m.v.push(ca * z - sa * x, y + .02 - z * .12, sa * z + ca * x, arm.v[i + 3], arm.v[i + 4], arm.v[i + 5], arm.v[i + 6], arm.v[i + 7], arm.v[i + 8], arm.v[i + 9], 1); } } return m; }
function seaSeal() { const m = seaM(); seaLoft(m, 1, [[0, .02, .02], [.06, .06, .06, .02], [.14, .08, .08, .01], [.3, .14, .13], [.6, .15, .12], [.85, .08, .06], [.95, .04, .02]], (s, a, x, y) => { const up = Math.cos(a); if (up < -.5 && s > .3 && s < .65) return [.85, .82, .74]; return seaMix([.15, .13, .12], [.3, .26, .22], sea119Hash(s * 10, a * 2, 41) * .7); }, 0);
  for (const sx of [-1, 1]) { seaFin(m, [[sx * .12, -.08, .2], [sx * .26, -.12, .12], [sx * .14, -.11, .08]], [.14, .12, .11], [[.3, 1], [.35, 1], [.35, 1]]); seaFin(m, [[sx * .02, -.02, -.44], [sx * .14, -.02, -.58], [sx * .04, -.02, -.56]], [.14, .12, .11], [[.95, 2], [1, 2], [1, 2]]); }
  for (const sx of [-1, 1]) seaTri(m, [sx * .035, .045, .49], [sx * .05, .03, .48], [sx * .03, .03, .5], [.02, .02, .02], [0, 0], [0, 0], [0, 0]); return m; }
function seaCrab() { const m = seaM(); const c = [.72, .16, .08], d = [.45, .1, .05]; seaLoft(m, .09, [[0, .3, .08], [.2, .5, .18], [.8, .5, .18], [1, .3, .08]].map(p => [p[0], p[1], p[2], 0]), (s, a) => Math.cos(a) > 0 ? c : d, 0); for (let i = 0; i < m.v.length; i += 11) m.v[i + 1] += .02;
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const z = .03 - k * .02; seaTri(m, [sx * .035, .02, z], [sx * .09, .03, z - .01], [sx * .1, 0, z - .02], d, [0, 1], [.5, 1], [1, 1]); }
  for (const sx of [-1, 1]) seaTri(m, [sx * .03, .025, .04], [sx * .05, .035, .085], [sx * .015, .03, .08], c, [0, 1], [1, 1], [1, 1]); return m; }
function seaStone() { const m = seaM(); seaLoft(m, 1, [[0, .2, .16, -.02], [.2, .46, .38], [.55, .5, .42, .02], [.85, .42, .34], [1, .18, .14]], (sv, a) => seaMix([.2, .19, .19], [.36, .34, .32], sea119Hash(sv * 7, a * 3, 81)), 0);
  for (let i = 0; i < m.v.length; i += 11) { const x = m.v[i], y = m.v[i + 1], z = m.v[i + 2]; m.v[i] = x * .9 + Math.sin(z * 9 + y * 7) * .03; m.v[i + 1] = y * .75 + .16; m.v[i + 2] = z * .8; } return m; }
function seaLimpet() { const m = seaM(); seaLoft(m, .05, [[0, .001, .001], [.45, .25, .18], [1, .6, .5]], (s, a) => (Math.abs(((a * 3) % 1) - .5) < .12 ? [.48, .44, .36] : [.68, .64, .55]), 0); for (let i = 0; i < m.v.length; i += 11) { const z = m.v[i + 2]; m.v[i + 2] = m.v[i + 1]; m.v[i + 1] = .025 - z; } return m; }
/* plants: w.x = height fraction (the sway grows with it), w.y = 5 */
function seaBlades(m, n, H, col, tipCol, width, seed, spread) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + sea119Hash(seed, i, 51) * 1.2, h = H * (.6 + .5 * sea119Hash(i, seed, 52)), bx = Math.cos(a) * spread, bz = Math.sin(a) * spread, lean = .15 + .2 * sea119Hash(i, seed, 53), tx = Math.cos(a) * lean * h, tz = Math.sin(a) * lean * h; const w = width, px = -Math.sin(a) * w, pz = Math.cos(a) * w; const segs = 4;
    for (let s = 0; s < segs; s++) { const t0 = s / segs, t1 = (s + 1) / segs, y0 = h * t0, y1 = h * t1, x0 = bx + tx * t0 * t0, x1 = bx + tx * t1 * t1, z0 = bz + tz * t0 * t0, z1 = bz + tz * t1 * t1, w0 = 1 - t0 * .55, w1 = 1 - t1 * .55; const c0 = seaMix(col, tipCol, t0), c1 = seaMix(col, tipCol, t1);
      seaQuad(m, [x0 - px * w0, y0, z0 - pz * w0], [x0 + px * w0, y0, z0 + pz * w0], [x1 + px * w1, y1, z1 + pz * w1], [x1 - px * w1, y1, z1 - pz * w1], [c0, c0, c1].concat([]).slice(0, 3), [t0, 5], [t0, 5], [t1, 5], [t1, 5]); } } return m; }
function seaPlant(kind) { const m = seaM();
  if (kind === 'seagrass') { seaBlades(m, 9, .55, [.16, .32, .1], [.42, .55, .2], .012, 1, .03); seaBlades(m, 5, .38, [.2, .36, .12], [.55, .58, .3], .011, 2, .05); }
  else if (kind === 'cystoseira') { for (let b = 0; b < 7; b++) seaBlades(m, 3, .32, [.28, .25, .08], [.45, .4, .12], .018, b * 7, .04 + b * .01); for (let i = 0; i < m.v.length; i += 11) { if (m.v[i + 9] > .7) { m.v[i + 6] = .3; m.v[i + 7] = .5; m.v[i + 8] = .55; } } }
  else if (kind === 'asparagopsis') { seaBlades(m, 18, .16, [.62, .22, .3], [.95, .55, .62], .006, 3, .015); }
  else if (kind === 'padina') { for (let f = 0; f < 4; f++) { const a = f * 1.6 + .3, ca = Math.cos(a), sa = Math.sin(a); for (let r = 0; r < 4; r++) { const r0 = r * .025, r1 = (r + 1) * .025; const band = r % 2 ? [.72, .58, .38] : [.88, .84, .72];
      for (let k = 0; k < 5; k++) { const t0 = -.7 + k * .28, t1 = t0 + .28; const P = (rr, t) => [ca * rr * Math.cos(t) * 1.4 - sa * rr * Math.sin(t) * 1.4, rr * 1.6 + .01, sa * rr * Math.cos(t) * 1.4 + ca * rr * Math.sin(t) * 1.4]; seaQuad(m, P(r0, t0), P(r1, t0), P(r1, t1), P(r0, t1), band, [r0 * 6, 5], [r1 * 6, 5], [r1 * 6, 5], [r0 * 6, 5]); seaQuad(m, P(r0, t0), P(r0, t1), P(r1, t1), P(r1, t0), band, [r0 * 6, 5], [r0 * 6, 5], [r1 * 6, 5], [r1 * 6, 5]); } } } }
  else if (kind === 'caulerpa') { for (let f = 0; f < 6; f++) { const a = f * 1.05, ca = Math.cos(a), sa = Math.sin(a); for (let s = 0; s < 3; s++) { const y0 = s * .045, y1 = (s + 1) * .045, w = .018; const c = [.25 + s * .05, .6, .18]; seaQuad(m, [ca * .02 - sa * w, y0, sa * .02 + ca * w], [ca * .02 + sa * w, y0, sa * .02 - ca * w], [ca * .05 + sa * w, y1, sa * .05 - ca * w], [ca * .05 - sa * w, y1, sa * .05 + ca * w], c, [y0 * 6, 5], [y0 * 6, 5], [y1 * 6, 5], [y1 * 6, 5]); } } }
  return m; }
/* kinds for the shader: 0 fish (sideways body wave), 1 eel, 2 turtle, 3 ray (margin ripple), 5 plant, 6 still, 7 seal, 8 octopus, 9 dolphin (up-and-down) */
const SEA119K = { viejaF: [0, 'fish'], viejaM: [0, 'fish'], bogue: [0, 'fish'], barracuda: [0, 'fish'], moray: [1], turtle: [2], sting: [3], angel: [3], urchin: [6], star: [6], crab: [6], limpet: [6], octopus: [8], seal: [7], dolphin: [9],
  stone: [6], seagrass: [5], cystoseira: [5], asparagopsis: [5], padina: [5], caulerpa: [5] };
function sea119Mesh(name) { let M = SEA119.mesh[name]; if (M) return M;
  const m = name === 'stone' ? seaStone() : name === 'turtle' ? seaTurtle() : name === 'sting' || name === 'angel' ? seaRay(name) : name === 'urchin' ? seaUrchin() : name === 'star' ? seaStar() : name === 'octopus' ? seaOctopus() : name === 'seal' ? seaSeal() : name === 'crab' ? seaCrab() : name === 'limpet' ? seaLimpet() : SEA119K[name] && SEA119K[name][0] === 5 ? seaPlant(name) : seaFish(name);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); M = SEA119.mesh[name] = { buf, n: m.v.length / 11 }; return M; }

/* ---------- 2. the shader ---------- */
/* seen from above the water, what lives in it takes the light that gets down there: little of it when the sun is low (most of it glances off), or a meadow shines noon blue in a red evening sea */
function sea119Prog() { if (SEA119.prog) return SEA119.prog;
  const vs = `attribute vec3 aP,aN,aC;attribute vec2 aW;attribute vec4 iP,iA,iK;uniform mat4 uVP;uniform float uT,uInk;varying vec3 vC,vW,vN;varying float vK;
  void main(){vec3 p=aP;float k=iK.x,s=aW.x,part=aW.y,ph=iA.y,f=iA.z,am=iA.w;float T=uT*6.2832;
   if(k<.5){float env=.02+.04*s+.16*s*s;if(part>1.5&&part<2.5)env+=.06;p.x+=am*env*sin(6.2832*(s-f*uT)+ph);}
   else if(k<1.5){p.x+=am*(.05+.1*s)*sin(6.2832*(s/.55-f*uT)+ph);p.y+=am*.02*sin(6.2832*(s/.7-f*uT)+ph+1.);}
   else if(k<2.5){if(part>.5&&part<1.5){float fl=sin(T*f+ph);p.y+=fl*abs(p.x)*.9*am;p.z+=cos(T*f+ph)*abs(p.x)*.28*am;}else if(part>2.5){p.y+=sin(T*f+ph+1.)*.06*am;}}
   else if(k<3.5){float mx=part>9.5?part-10.:0.;p.y+=am*pow(mx,1.3)*.12*sin(6.2832*(s*1.25-f*uT)+ph);if(part>1.5&&part<2.5)p.x+=am*.05*sin(T*f*.5+ph);}
   else if(k<5.5){float h=s*s;vec2 d=vec2(cos(iK.y),sin(iK.y));float sw=sin(T*f+ph+dot(iP.xz,vec2(.31,.23)))*am*h;float cr=sin(T*f*1.7+ph*1.3)*am*.35*h;p.xz+=d*sw+vec2(-d.y,d.x)*cr;}
   else if(k<6.5){if(part>2.5)p.xz+=vec2(sin(T*.4+ph+p.y*20.),cos(T*.35+ph))*.006*s;}
   else if(k<7.5){p.y+=am*(.02+.05*s*s)*sin(6.2832*(s*.8-f*uT)+ph);if(part>.5&&part<1.5)p.y+=sin(T*f+ph)*.04*am;if(part>1.5)p.x+=am*.05*sin(T*f+ph);}
   else if(k<8.5){if(part>.5){float r=length(p.xz);p.y+=sin(r*14.-T*f+ph+atan(p.z,p.x)*2.)*.03*am*r*4.;p.xz*=1.+.12*sin(T*f*.5+ph)*am;}}
   else{p.y+=am*(.01+.05*s*s)*sin(6.2832*(s-f*uT)+ph);}
   vec3 n=aN;if(uInk>.5)p+=n*(.012/max(iA.x,.05))*(1.+.5*step(4.5,k)*step(k,5.5));
   float sc=iA.x,cy=cos(iP.w),sy=sin(iP.w),cp=cos(iK.z),sp=sin(iK.z);
   if(k<4.5||k>5.5){p=vec3(p.x,p.y*cp+p.z*sp,-p.y*sp+p.z*cp);n=vec3(n.x,n.y*cp+n.z*sp,-n.y*sp+n.z*cp);}
   vec3 w=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy)*sc+iP.xyz;vN=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);vW=w;vC=aC*mix(1.,.82+.36*fract(iK.w*7.13),step(.001,iK.w));vK=k;gl_Position=uVP*vec4(w,1.);}`;
  const fs = `precision mediump float;varying vec3 vC,vW,vN;varying float vK;uniform vec3 uCam,uSun,uSunC,uSky,uFogC,uUFog;uniform highp float uT,uInk;uniform float uSea,uDay,uFn,uFf;
  void main(){vec3 c;vec3 n=normalize(vN);vec3 V=normalize(uCam-vW);if(dot(n,V)<0.)n=-n;
   if(uInk>.5){c=vec3(.04,.035,.03);}else{float di=max(dot(n,uSun),0.);c=vC*(uSky*(.42+.25*n.y)+uSunC*di*.75);c+=vC*uSunC*pow(max(dot(reflect(-uSun,n),V),0.),24.)*.15;}
   float dw=uSea-vW.y;
   if(dw>0.){vec2 q=vW.xz*1.25;float t=uT*.7;float c1=abs(sin(q.x+sin(q.y*1.31+t)*1.3+t*.8)),c2=abs(sin(q.y*1.13+sin(q.x*1.71-t*1.1)*1.2-t*.6));float ca=pow(1.-min(c1,c2),7.)*uDay*exp(-dw*.11)*max(n.y,0.);
    if(uInk<.5)c*=1.+ca*1.1;c*=exp(-vec3(.25,.05,.03)*dw*.5)*exp(-dw*.085);
    if(uCam.y>uSea){vec3 d=vW-uCam;float te=(uSea-uCam.y)/d.y;vec3 e=uCam+d*clamp(te,0.,1.);float path=length(vW-e);float lo=smoothstep(.08,.5,uSun.y);float hz=1.-exp(-path*(uInk>.5?.45:mix(.5,.20,lo)));
     /* seen from above, what is far down goes out in the water that is there: it used to be painted a blue of its own, and the seagrass stood in the dark sea as bright strokes (31 Dec 2026) */
     highp vec2 fc=gl_FragCoord.xy;if(fract(52.98*fract(fc.x*.0671+fc.y*.00584))<hz*1.12-.06)discard;c*=(.35+.65*lo)*(1.-.45*hz);}
    else{float path=length(vW-uCam);float f=clamp((path-uFn)/(uFf-uFn),0.,1.);if(uInk>.5)f=max(f,1.-exp(-path*.12));c=mix(c,uUFog,f*f*(3.-2.*f));}}
   else{float d=length(vW-uCam);float f=clamp((d-60.)/120.,0.,1.);c=mix(c,uFogC,f);}
   gl_FragColor=vec4(c,1.);}`;
  SEA119.prog = mkProg(vs, fs); return SEA119.prog; }

/* ---------- 3. who lives where ---------- */
function sea119Era() { try { if (heir119()) return 2; const A = colonyAnchors119(); return A.length >= 3 ? 1 : 0; } catch (_) { return 0; } }
function sea119Build() {
  if (!G119.A) return false; const r = rng90(SEED * 13 + 1192), groups = [], plants = [], gath = [];
  const cells = { reef: [], sand: [], grass: [], deep: [], shoreRock: [], beach: [] };
  for (let z = 3; z < SZ - 3; z += 2) for (let x = 3; x < SX - 3; x += 2) { const h = terrainHeights[x + z * SX], g = g119At(x, z); if (!g) continue; const depth = SEA - h;
    if (h < SEA) { if (g.rock > .5 && depth >= 1 && depth <= 10) cells.reef.push([x, z, depth]); else if (g.grass > .5) cells.grass.push([x, z, depth]); else if (depth >= 2 && depth <= 11) cells.sand.push([x, z, depth]); if (depth >= 9) cells.deep.push([x, z, depth]); }
    else if (h <= SEA + 2) { let nearW = false; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (terrainHeights[(x + dx) + (z + dz) * SX] < SEA) nearW = true; if (!nearW) continue;
      if (g.rock > .3 || g.pebble > .3 || g.lava > .3) cells.shoreRock.push([x, z]); else if (g.black > .4 || g.sand > .4) cells.beach.push([x, z]); } }
  const pickSpaced = (L, n, min) => { const out = []; const idx = L.map((_, i) => i).sort(() => r() - .5); for (const i of idx) { if (out.length >= n) break; const c = L[i]; if (out.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < min)) continue; out.push(c); } return out; };
  const at = (x, z, lift) => [x, sea119Bed(x, z) + (lift || 0), z];
  /* reefs */
  for (const [x, z, d] of pickSpaced(cells.reef, 16, 11)) { const site = { x, z };
    const nf = 3 + Math.floor(r() * 4); groups.push({ type: 'vieja', home: [x + .5, z + .5], n: nf, list: [] });
    if (r() < .75) groups.push({ type: 'moray', home: [x + .5 + (r() - .5) * 3, z + .5 + (r() - .5) * 3] });
    if (r() < .5) groups.push({ type: 'octopus', home: [x + .5 + (r() - .5) * 4, z + .5 + (r() - .5) * 4] });
    const nu = 5 + Math.floor(r() * 9); for (let i = 0; i < nu; i++) { const ux = x + .5 + (r() - .5) * 5, uz = z + .5 + (r() - .5) * 5; if (terrainHeights[Math.floor(ux) + Math.floor(uz) * SX] >= SEA) continue; groups.push({ type: 'urchin', home: [ux, uz], yaw: r() * 6.28 }); }
    for (let i = 0; i < 3; i++) { const ux = x + .5 + (r() - .5) * 6, uz = z + .5 + (r() - .5) * 6; if (terrainHeights[Math.floor(ux) + Math.floor(uz) * SX] >= SEA) continue; groups.push({ type: 'star', home: [ux, uz], yaw: r() * 6.28 }); }
    const shallow = d <= 4; for (let i = 0; i < 26; i++) { const px = x + .5 + (r() - .5) * 8, pz = z + .5 + (r() - .5) * 8, hh = terrainHeights[Math.floor(px) + Math.floor(pz) * SX]; if (hh >= SEA) continue; const dd = SEA - hh, gg = g119At(px, pz); if (!gg || gg.rock < .3) continue;
      const kind = dd <= 3.5 && r() < .55 ? 'cystoseira' : r() < .45 ? 'asparagopsis' : 'padina'; plants.push({ kind, x: px, z: pz, y: sea119Bed(px, pz), s: .8 + r() * .7, yaw: r() * 6.28 }); } }
  /* sand */
  for (const [x, z] of pickSpaced(cells.sand, 4, 30)) groups.push({ type: 'angel', home: [x + .5, z + .5], yaw: r() * 6.28 });
  for (const [x, z] of pickSpaced(cells.sand, 5, 22)) groups.push({ type: 'sting', home: [x + .5, z + .5] });
  /* seagrass */
  SEA119.grassCells = cells.grass; for (const [x, z] of pickSpaced(cells.grass, 3, 26)) groups.push({ type: 'turtle', home: [x + .5, z + .5] });
  for (const [x, z] of pickSpaced(cells.grass, 40, 6)) for (let i = 0; i < 4; i++) plants.push({ kind: 'caulerpa', x: x + .5 + (r() - .5) * 3, z: z + .5 + (r() - .5) * 3, s: .9 + r() * .5, yaw: r() * 6.28, y: 0 });
  /* schools and pods */
  for (const [x, z] of pickSpaced(cells.reef.concat(cells.sand), 3, 30)) groups.push({ type: 'school', fish: 'bogue', home: [x + .5, z + .5], n: 22 + Math.floor(r() * 10) });
  for (const [x, z] of pickSpaced(cells.deep, 1, 40)) groups.push({ type: 'school', fish: 'barracuda', home: [x + .5, z + .5], n: 12 });
  if (cells.deep.length) { const c = cells.deep[Math.floor(r() * cells.deep.length)]; groups.push({ type: 'dolphins', home: [c[0] + .5, c[1] + .5], n: 5 }); }
  /* shore */
  for (const [x, z] of pickSpaced(cells.shoreRock, 26, 5)) groups.push({ type: 'crab', home: [x + .5, z + .5] });
  for (const [x, z] of pickSpaced(cells.shoreRock, 34, 4)) { const kind = r() < .65 ? 'limpet' : 'winkle'; gath.push({ id: 'sea:' + kind + ':' + x + ':' + z, kind, x: x + .5, z: z + .5, s: 1 }); }
  for (const [x, z] of pickSpaced(cells.shoreRock, 10, 14)) gath.push({ id: 'sea:pool:' + x + ':' + z, kind: 'pool', x: x + .5, z: z + .5, s: 1 });
  /* the seal beach: a quiet stretch, away from the village */
  const I = isl119(); let sb = null, best = -1; for (const c of cells.beach) { let far = 1e9; try { for (const a of colonyAnchors119()) far = Math.min(far, Math.hypot(a[0] - c[0], a[1] - c[1])); } catch (_) {} far = Math.min(far, Math.hypot(spawnPt.x - c[0], spawnPt.z - c[1])); const sc = far + r() * 6; if (sc > best) { best = sc; sb = c; } }
  if (sb) groups.push({ type: 'seals', home: [sb[0] + .5, sb[1] + .5], n: 8 });
  SEA119.groups = groups; SEA119.plants = plants; SEA119.gath = gath; sea119Spawn(); sea119Gather(); sea119Walls(); return true; }


/* ---------- the heir's fields: dry-stone walls round every field, and half-moon walls (zocos) sheltering each vine in its pit of black picón,
   as at La Geria; built from basalt cleared off the fields ---------- */
function sea119Walls() { const out = []; let C = null; try { C = heir119() ? cropPlan119() : null; } catch (_) {} if (!C || !C.length) { SEA119.walls = out; return; }
  const left = C.slice(), groups = []; while (left.length) { const g = [left.pop()]; for (let i = 0; i < g.length; i++) for (let j = left.length - 1; j >= 0; j--) if (left[j].kind === g[i].kind && Math.hypot(left[j].x - g[i].x, left[j].z - g[i].z) < 2.8) g.push(left.splice(j, 1)[0]); groups.push(g); }
  let cx = 0, cz = 0; try { const A = colonyAnchors119(); for (const a of A) { cx += a[0]; cz += a[1]; } cx /= Math.max(1, A.length); cz /= Math.max(1, A.length); } catch (_) {}
  const r = rng90(SEED * 3 + 1193);
  for (const g of groups) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const c of g) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); } const pad = g[0].kind === 'olive' ? 2.4 : 1.1; x0 -= pad; x1 += pad; z0 -= pad; z1 += pad;
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, gateSide = Math.abs(cx - mx) > Math.abs(cz - mz) ? (cx > mx ? 1 : 3) : (cz > mz ? 2 : 0);
    const edges = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]];
    edges.forEach(([ax, az, bx, bz], k) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / .36)); for (let i = 0; i <= n; i++) { const u = i / n; if (k === gateSide && Math.abs(u - .5) * L < .85) continue; const x = ax + (bx - ax) * u, z = az + (bz - az) * u; const y = sea119Bed(x, z);
        for (let row = 0; row < 3; row++) out.push([x + (r() - .5) * .08, y + row * .26 - .05, z + (r() - .5) * .08, r() * 6.28, .32 + r() * .1 - row * .03]); } });
    if (g[0].kind === 'vine') for (const c of g) { const base = Math.atan2(-.7071, .7071); for (let i = 0; i < 9; i++) { const a = base - 1.2 + i * .3, x = c.x + Math.sin(a) * .72, z = c.z + Math.cos(a) * .72, y = sea119Bed(x, z); for (let row = 0; row < 2; row++) out.push([x, y + row * .22 - .06, z, r() * 6.28, .24 + r() * .06]); } } }
  SEA119.walls = out; }

/* animals: each a little agent */
function sea119Agent(type, x, y, z, o) { return Object.assign({ type, x, y, z, yaw: Math.random() * 6.28, pitch: 0, sp: 0, vx: 0, vy: 0, vz: 0, ph: Math.random() * 6.28, f: 1, am: 1, st: 'idle', t: Math.random() * 5, tint: Math.random() }, o || {}); }
function sea119Spawn() { const A = []; const era = sea119Era(); SEA119.sealsEra = era;
  for (const g of SEA119.groups) { const [hx, hz] = g.home, bed = sea119Bed(hx, hz);
    if (g.type === 'vieja') for (let i = 0; i < g.n; i++) A.push(sea119Agent(Math.random() < .35 ? 'viejaM' : 'viejaF', hx + (Math.random() - .5) * 3, bed + .4 + Math.random() * .8, hz + (Math.random() - .5) * 3, { home: g.home, scale: .26 + Math.random() * .16, f: 1.6 }));
    else if (g.type === 'moray') A.push(sea119Agent('moray', hx, bed + .15, hz, { home: g.home, scale: .85 + Math.random() * .3, f: .7, am: .4, pitch: -.35 }));
    else if (g.type === 'octopus') A.push(sea119Agent('octopus', hx, bed + .02, hz, { home: g.home, scale: .9 + Math.random() * .4, f: .5, am: .5 }));
    else if (g.type === 'urchin') A.push(sea119Agent('urchin', hx, bed, hz, { scale: .9 + Math.random() * .4, still: 1, yaw: g.yaw }));
    else if (g.type === 'star') A.push(sea119Agent('star', hx, bed + .005, hz, { scale: .9 + Math.random() * .4, still: 1, yaw: g.yaw }));
    else if (g.type === 'angel') A.push(sea119Agent('angel', hx, bed + .02, hz, { home: g.home, scale: 1.25 + Math.random() * .3, f: .4, am: .15, yaw: g.yaw, st: 'rest' }));
    else if (g.type === 'sting') A.push(sea119Agent('sting', hx, bed + .3, hz, { home: g.home, scale: .8 + Math.random() * .4, f: .55, am: 1 }));
    else if (g.type === 'turtle') A.push(sea119Agent('turtle', hx, bed + .5, hz, { home: g.home, scale: .85 + Math.random() * .25, f: .45, am: 1, breathT: 40 + Math.random() * 60 }));
    else if (g.type === 'school') { const school = { fish: g.fish, home: g.home, m: [] }; for (let i = 0; i < g.n; i++) { const a = sea119Agent(g.fish, hx + (Math.random() - .5) * 3, Math.min(SEA119S - .8, bed + 1.2 + Math.random() * 2), hz + (Math.random() - .5) * 3, { school, scale: g.fish === 'barracuda' ? .8 + Math.random() * .3 : .18 + Math.random() * .06, f: g.fish === 'barracuda' ? 1.3 : 3 }); school.m.push(a); A.push(a); } }
    else if (g.type === 'dolphins') { const pod = { home: g.home, ang: Math.random() * 6.28, m: [] }; for (let i = 0; i < g.n; i++) { const a = sea119Agent('dolphin', hx + i * 1.5, SEA119S - 1.2, hz + (Math.random() - .5) * 3, { pod, scale: 2.2 + Math.random() * .5, f: 1.1, am: 1, k: i }); pod.m.push(a); A.push(a); } }
    else if (g.type === 'crab') A.push(sea119Agent('crab', hx, sea119Bed(hx, hz), hz, { home: g.home, scale: .9 + Math.random() * .4, still: 1 }));
    else if (g.type === 'seals') { const n = era === 0 ? g.n : era === 1 ? 3 : 0; for (let i = 0; i < n; i++) { const sx = hx + (Math.random() - .5) * 6, sz = hz + (Math.random() - .5) * 6; A.push(sea119Agent('seal', sx, sea119Bed(sx, sz), sz, { home: [sx, sz], scale: 2.2 + Math.random() * .4, f: .25, am: .4, st: 'haul' })); } } }
  SEA119.agents = A; }

/* ---------- 4. living: behaviour every frame (near the camera) ---------- */
function sea119Inwater(x, y, z) { return y < SEA119S - .15 && y > sea119Bed(x, z) + .05; }
function sea119Steer(a, tx, ty, tz, sp, dt, turn) { const dx = tx - a.x, dy = ty - a.y, dz = tz - a.z, l = Math.hypot(dx, dy, dz) || 1; const want = Math.atan2(dx, dz); let dd = want - a.yaw; while (dd > Math.PI) dd -= 6.2832; while (dd < -Math.PI) dd += 6.2832; a.yaw += Math.max(-turn * dt, Math.min(turn * dt, dd));
  a.pitch += (Math.max(-.6, Math.min(.6, -Math.asin(Math.max(-1, Math.min(1, dy / l))))) - a.pitch) * Math.min(1, dt * 3); a.sp += (sp - a.sp) * Math.min(1, dt * 2.5);
  a.x += Math.sin(a.yaw) * a.sp * dt * Math.cos(a.pitch); a.z += Math.cos(a.yaw) * a.sp * dt * Math.cos(a.pitch); a.y -= Math.sin(a.pitch) * a.sp * dt;
  const bed = sea119Bed(a.x, a.z); if (a.y < bed + .2) a.y = bed + .2; if (a.y > SEA119S - .3 && a.type !== 'dolphin' && a.type !== 'turtle') a.y = SEA119S - .3; }
function sea119Live(dt) {
  if (dt > 0) { const mv = SEA119.pLast ? Math.hypot(P.x - SEA119.pLast[0], P.z - SEA119.pLast[1]) / dt : 0; SEA119.pSpd = (SEA119.pSpd || 0) + (Math.min(mv, 12) - (SEA119.pSpd || 0)) * Math.min(1, dt * 6); } SEA119.pLast = [P.x, P.z];
  const A = SEA119.agents || [], px = P.x, py = P.y + .7, pz = P.z, swim = typeof SW119 !== 'undefined' && SW119.swim, inW = P.inWater, t = SEA119.time;
  /* schools: separation, alignment, cohesion, a pull home, and a scatter from the swimmer */
  const schools = new Set(); for (const a of A) if (a.school) schools.add(a.school);
  for (const s of schools) { const M = s.m; let cx = 0, cy = 0, cz = 0; for (const a of M) { cx += a.x; cy += a.y; cz += a.z; } cx /= M.length; cy /= M.length; cz /= M.length; if (Math.hypot(cx - camEx, cz - camEz) > 70) continue;
    const pd = Math.hypot(cx - px, cy - py, cz - pz), threat = (inW || swim) && pd < 7; if (!s.goal || Math.random() < dt * .08) s.goal = [s.home[0] + (Math.random() - .5) * 14, s.home[1] + (Math.random() - .5) * 14];
    for (const a of M) { let fx = 0, fy = 0, fz = 0, ax = 0, ay = 0, az = 0, n = 0; for (const b of M) { if (b === a) continue; const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d = Math.hypot(dx, dy, dz); if (d < 4 * a.scale + .3) { const w = 1 / Math.max(.05, d); fx += dx * w; fy += dy * w; fz += dz * w; } if (d < 2.5) { ax += Math.sin(b.yaw); az += Math.cos(b.yaw); n++; } }
      let tx = a.x + (cx - a.x) * .3 + fx * .5 + (n ? ax / n : 0) * 1.6 + (s.goal[0] - cx) * .08, ty = a.y + (cy - a.y) * .3 + fy * .3, tz = a.z + (cz - a.z) * .3 + fz * .5 + (n ? az / n : 0) * 1.6 + (s.goal[1] - cz) * .08; let sp = s.fish === 'barracuda' ? .9 : 1.1, turn = 2.4;
      if (threat) { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || 1; if (d < 6) { tx += dx / d * 5; tz += dz / d * 5; sp = s.fish === 'barracuda' ? 2.6 : 3.4; turn = 6; } }
      if (!sea119Inwater(tx, ty, tz)) { tx = s.home[0]; tz = s.home[1]; ty = sea119Bed(tx, tz) + 1.5; }
      sea119Steer(a, tx, ty, tz, sp, dt, turn); a.f = (s.fish === 'barracuda' ? .8 : 1.6) + a.sp * 1.4; } }
  for (const a of A) { if (a.school) continue; const dC = Math.hypot(a.x - camEx, a.z - camEz); if (dC > 70 && a.type !== 'dolphin') continue; const dP = Math.hypot(a.x - px, a.y - py, a.z - pz); a.t += dt;
    if (a.type === 'viejaF' || a.type === 'viejaM') { /* grazing parrotfish: drift between rocks, tip down to scrape algae, bolt from a swimmer */
      if (!a.goal || a.t > a.next) { a.t = 0; a.next = 2 + Math.random() * 4; a.goal = [a.home[0] + (Math.random() - .5) * 6, a.home[1] + (Math.random() - .5) * 6]; a.graze = Math.random() < .45; }
      let gy = sea119Bed(a.goal[0], a.goal[1]) + (a.graze ? .18 : .6), sp = a.graze ? .25 : .55; if ((inW || swim) && dP < 2.6) { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || 1; a.goal = [a.x + dx / d * 4, a.z + dz / d * 4]; sp = 2.2; a.graze = false; }
      sea119Steer(a, a.goal[0], gy, a.goal[1], sp, dt, 3); a.f = 1 + a.sp * 2.5; if (a.graze && Math.hypot(a.x - a.goal[0], a.z - a.goal[1]) < .5) a.pitch = .5 + .15 * Math.sin(a.t * 6); }
    else if (a.type === 'moray') { /* in its crevice: head out, mouth working (breathing); pulls back from a close swimmer, bites a hand reaching in */
      const out = dP < 1.6 ? .1 : .55 + .1 * Math.sin(a.t * .7); a.ext = (a.ext ?? .5) + (out - (a.ext ?? .5)) * Math.min(1, dt * 3); a.y = sea119Bed(a.home[0], a.home[1]) + .1 + a.ext * .15; a.x = a.home[0]; a.z = a.home[1]; a.am = .3 + .2 * Math.sin(a.t * 2.2);
      if (dP < .95 && SEA119.hurtT <= 0 && (inW || swim)) { SEA119.hurtT = 4; sea119Hurt(9, 'A moray darts out of the rock and bites your hand. Morays keep their crevices.'); } }
    else if (a.type === 'octopus') { /* camouflaged on the rock; a swimmer close by: a flash of colour, a jet and a cloud of ink */
      if (!a.flee && (inW || swim) && dP < 1.8) { a.flee = 1.2; a.tint = Math.random(); const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || 1; a.jet = [dx / d, dz / d]; for (let i = 0; i < 14; i++) SEA119.fx.push({ x: a.x, y: a.y + .1, z: a.z, vx: (Math.random() - .5) * .4 - a.jet[0] * .5, vy: Math.random() * .2, vz: (Math.random() - .5) * .4 - a.jet[1] * .5, r: .08 + Math.random() * .1, t: 0, ink: 1 }); }
      if (a.flee) { a.flee -= dt; a.x += a.jet[0] * dt * 2.2 * a.flee; a.z += a.jet[1] * dt * 2.2 * a.flee; a.y = sea119Bed(a.x, a.z) + .03 + Math.max(0, a.flee) * .3; a.f = 2.5; if (a.flee <= 0) { a.flee = 0; a.home = [a.x, a.z]; } } else { a.f = .4; a.y = sea119Bed(a.x, a.z) + .02; } }
    else if (a.type === 'angel') { /* lies flat in the sand all day; only if you come right over it does it lift off and swim away low */
      if (a.st === 'rest' && (inW || swim) && dP < 1.4) { a.st = 'go'; a.t = 0; a.yaw = Math.atan2(a.x - px, a.z - pz); }
      if (a.st === 'go') { sea119Steer(a, a.x + Math.sin(a.yaw) * 3, sea119Bed(a.x, a.z) + .25, a.z + Math.cos(a.yaw) * 3, 1.4, dt, 1); a.f = 1.2; a.am = 1; if (a.t > 3) { a.st = 'rest'; a.y = sea119Bed(a.x, a.z) + .02; a.am = .15; a.sp = 0; } } }
    else if (a.type === 'sting') { /* glides low over the sand, rippling its fins; rests half-buried in the shallows; stings a careless foot */
      if (!a.goal || a.t > a.next) { a.t = 0; a.next = 6 + Math.random() * 8; a.rest = Math.random() < .35; a.goal = [a.home[0] + (Math.random() - .5) * 14, a.home[1] + (Math.random() - .5) * 14]; }
      /* the stingray shuffle: a swimmer, or someone wading slowly or crouched, is felt coming and the ray glides off; a quick stride lands on it */
      const shuffle = swim || (typeof CB !== 'undefined' && CB.crouch) || (SEA119.pSpd || 0) < 1.6;
      if ((inW || swim) && dP < 2.2 && shuffle) { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || 1; a.goal = [a.x + dx / d * 5, a.z + dz / d * 5]; a.rest = false; }
      if (a.rest) { a.sp *= .9; a.y += (sea119Bed(a.x, a.z) + .03 - a.y) * dt * 2; a.am = .15; } else { sea119Steer(a, a.goal[0], sea119Bed(a.goal[0], a.goal[1]) + .3, a.goal[1], .5, dt, .9); a.am = 1; a.pitch = Math.min(a.pitch, -.08); }
      a.f = .45 + a.sp * .9; if (a.rest && !swim && P.inWater && Math.hypot(a.x - P.x, a.z - P.z) < .55 && Math.abs(P.y - a.y) < .8 && SEA119.hurtT <= 0) { SEA119.hurtT = 6; a.rest = false; sea119Hurt(14, 'A stingray’s tail whips into your ankle. Shuffle your feet through the shallows and they swim off first.'); } }
    else if (a.type === 'turtle') { /* grazes the seagrass, flies off slowly from a swimmer, rises to breathe every minute or two */
      a.breathT -= dt; if (a.breathT < 0 && !a.up) { a.up = 1; } if (!a.goal || a.t > a.next) { a.t = 0; a.next = 5 + Math.random() * 6; a.goal = [a.home[0] + (Math.random() - .5) * 16, a.home[1] + (Math.random() - .5) * 16]; }
      let ty = sea119Bed(a.goal[0], a.goal[1]) + .45, sp = .35; if (a.up) { ty = SEA119S - .15; sp = .55; if (a.y > SEA119S - .35) { a.up += dt; if (a.up > 4) { a.up = 0; a.breathT = 60 + Math.random() * 60; } } }
      if ((inW || swim) && dP < 3) { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || 1; a.goal = [a.x + dx / d * 6, a.z + dz / d * 6]; sp = .9; }
      sea119Steer(a, a.goal[0], ty, a.goal[1], sp, dt, .8); if (a.y > SEA119S - .5) a.y = Math.min(a.y, SEA119S - .12); a.f = .3 + a.sp * .7; a.am = a.sp > .2 ? 1 : .3; }
    else if (a.type === 'dolphin') { /* a pod circling offshore, breaking the surface in arcs; a swimmer in the water draws them in to look */
      const pod = a.pod; if (a.k === 0) { pod.ang += dt * .05; } const R = 18; let tx = pod.home[0] + Math.cos(pod.ang) * R + Math.cos(a.k * 1.3) * 2.5, tz = pod.home[1] + Math.sin(pod.ang) * R + Math.sin(a.k * 1.3) * 2.5;
      if (swim && Math.hypot(pod.home[0] - px, pod.home[1] - pz) < 40) { const an = t * .4 + a.k * 1.25; tx = px + Math.cos(an) * 5; tz = pz + Math.sin(an) * 5; }
      a.arc = (a.arc || 0) + dt * (.5 + a.k * .03); const ty = SEA119S - .7 + Math.sin(a.arc + a.k) * .9; sea119Steer(a, tx, ty, tz, 2.2, dt, 1.2); if (a.y > SEA119S + .3) a.y = SEA119S + .3; a.f = .9 + a.sp * .3;
      if (a.y > SEA119S - .1 && !a.splashed) { a.splashed = 1; if (typeof SW119 !== 'undefined' && dC < 40) SW119.rings.push({ x: a.x, z: a.z, y: SEA119S, t: 0, k: .9 }); } if (a.y < SEA119S - .4) a.splashed = 0; }
    else if (a.type === 'crab') { /* sits at the waterline; scuttles sideways from you */
      if (dP < 2.2 && !a.run) { a.run = 1.2; a.dir = Math.atan2(a.x - px, a.z - pz); a.yaw = a.dir + Math.PI / 2; }
      if (a.run) { a.run -= dt; const nx = a.x + Math.sin(a.dir) * dt * 1.6, nz = a.z + Math.cos(a.dir) * dt * 1.6; if (terrainHeights[Math.floor(nx) + Math.floor(nz) * SX] <= SEA + 3) { a.x = nx; a.z = nz; } a.y = sea119Bed(a.x, a.z); if (a.run <= 0) a.run = 0; } }
    else if (a.type === 'seal') { /* hauled out: dozing, a head lifted now and then; a person within a stone's throw sends them humping to the sea */
      if (a.st === 'haul') { a.y = sea119Bed(a.x, a.z); a.pitch = Math.sin(a.t * .3 + a.ph) > .9 ? -.25 : 0; if (dP < 7) { a.st = 'flee'; a.t = 0; } }
      else if (a.st === 'flee') { let best = null, bd = 1e9; for (let r2 = 1; r2 < 12 && !best; r2++) for (let k = 0; k < 12; k++) { const an = k / 12 * 6.28, x = a.x + Math.cos(an) * r2, z = a.z + Math.sin(an) * r2; if (terrainHeights[Math.floor(x) + Math.floor(z) * SX] < SEA - 1) { const d = Math.hypot(x - px, z - pz); if (-d < bd) { bd = -d; best = [x, z]; } } }
        if (best) { const onLand = terrainHeights[Math.floor(a.x) + Math.floor(a.z) * SX] >= SEA; sea119Steer(a, best[0], onLand ? sea119Bed(a.x, a.z) : SEA119S - .6, best[1], onLand ? .8 : 1.8, dt, 2); if (onLand) a.y = sea119Bed(a.x, a.z); a.f = onLand ? 1.4 : .9; a.am = 1; } if (a.t > 25) { a.st = 'swim'; a.t = 0; } }
      else if (a.st === 'swim') { if (!a.goal || Math.random() < dt * .1) a.goal = [a.home[0] + (Math.random() - .5) * 20, a.home[1] + (Math.random() - .5) * 20]; if (dP > 25 && a.t > 40) { a.st = 'haul'; a.x = a.home[0]; a.z = a.home[1]; a.y = sea119Bed(a.x, a.z); a.pitch = 0; } else { const tx = a.goal[0], tz = a.goal[1]; if (terrainHeights[Math.floor(tx) + Math.floor(tz) * SX] < SEA - 1) sea119Steer(a, tx, SEA119S - .8, tz, 1.2, dt, 1.5); } } }
    else if (a.type === 'urchin' && SEA119.hurtT <= 0 && (dP < .5 || (Math.hypot(a.x - P.x, a.z - P.z) < .45 && P.y - a.y < .55 && P.y - a.y > -.3)) && (P.inWater || swim)) { SEA119.hurtT = 5; sea119Hurt(5, 'Diadema spines break off in your skin. They hurt for days. Watch where you put your hands and feet among the rocks.'); }
  }
  /* ink clouds and splashes */
  for (const f of SEA119.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r += dt * .25; f.vx *= .97; f.vz *= .97; } SEA119.fx = SEA119.fx.filter(f => f.t < 5);
  if (SEA119.hurtT > 0) SEA119.hurtT -= dt;
}
function sea119Hurt(n, msg) { try { damagePlayer(n, 'sea'); toast('sea119', msg, 4200); if (PAD.on) rumble(.4, .3, 140); } catch (_) {} }

/* ---------- 5. drawing ---------- */
function sea119Draw() {
  if (!SEA119.agents || bmOn || IN.on || !IB.ext) return; const ext = IB.ext, pr = sea119Prog(); const cx = camEx, cz = camEz, R = 64, R2 = R * R, under = P.headWater;
  const by = {}; const add = (mesh, x, y, z, yaw, sc, ph, f, am, kind, pitch, alt, tint) => { (by[mesh] || (by[mesh] = [])).push(x, y, z, yaw, sc, ph, f, am, kind, pitch, alt, tint || 0); };
  const t = SEA119.time;
  for (const a of SEA119.agents) { const dx = a.x - cx, dz = a.z - cz; if (dx * dx + dz * dz > R2) continue; if (!frusSphere(a.x, a.y, a.z, 2 * (a.scale || 1))) continue; const K = SEA119K[a.type]; if (!K) continue;
    if (a.type === 'moray') { add('moray', a.x, a.y, a.z, a.yaw, a.scale, a.ph, a.f, a.am, 1, -.6 + (a.ext || .5) * .2, 0); continue; }
    add(a.type, a.x, a.y, a.z, a.yaw, a.scale || 1, a.ph, a.f, a.am, K[0], a.pitch || 0, 0, a.type === 'octopus' && a.flee ? .1 + a.tint * .5 : a.type === 'viejaF' || a.type === 'viejaM' || a.school ? a.tint * .15 + .001 : 0); }
  /* plants, and the seagrass meadow drawn densely round the camera */
  const orb = Math.atan2(cz - isl119().cz, cx - isl119().cx), swell = .55;
  for (const p of SEA119.plants) { const dx = p.x - cx, dz = p.z - cz; if (dx * dx + dz * dz > R2 * .5) continue; const y = p.y || sea119Bed(p.x, p.z); if (p.kind === 'caulerpa' && !p.y) p.y = y; add(p.kind, p.x, y, p.z, p.yaw, p.s, (p.x * 1.7 + p.z * 2.3) % 6.28, swell * (p.kind === 'padina' ? .7 : 1), p.kind === 'cystoseira' ? .12 : p.kind === 'seagrass' ? .16 : .05, 5, orb, 0); }
  if (SEA119.grassCells) for (const c of SEA119.grassCells) { const dx = c[0] - cx, dz = c[1] - cz; if (dx * dx + dz * dz > 900) continue; for (let i = 0; i < 6; i++) { const gx = c[0] + sea119Hash(c[0], c[1] + i, 61) * 2, gz = c[1] + sea119Hash(c[1], c[0] + i, 62) * 2; const g = g119At(gx, gz); if (!g || g.grass < .4) continue;
    add('seagrass', gx, sea119Bed(gx, gz), gz, sea119Hash(gx * 3, gz * 3, 63) * 6.28, .8 + sea119Hash(gx, gz, 64) * .6, (gx * 1.7 + gz * 2.3) % 6.28, swell, .2, 5, orb, 0); } }
  /* limpets and winkles on their rocks (gone while they regrow) */
  for (const g of SEA119.gath) { if (g.kind === 'pool') continue; const dx = g.x - cx, dz = g.z - cz; if (dx * dx + dz * dz > 900) continue; if (typeof gone119 === 'function' && gone119(g)) continue; for (let i = 0; i < (g.kind === 'limpet' ? 5 : 7); i++) { const x = g.x + (sea119Hash(g.x, i, 71) - .5) * .9, z = g.z + (sea119Hash(g.z, i, 72) - .5) * .9;
    add('limpet', x, sea119Bed(x, z) + .005, z, 0, g.kind === 'limpet' ? 1.1 + sea119Hash(i, g.x, 73) * .4 : .55, 0, 0, 0, 6, 0, 0, g.kind === 'winkle' ? .3 : 0); } }
  for (const w of SEA119.walls || []) { const dx = w[0] - cx, dz = w[2] - cz; if (dx * dx + dz * dz > 3600) continue; add('stone', w[0], w[1], w[2], w[3], w[4], 0, 0, 0, 6, 0, 0, 0); }
  const names = Object.keys(by); if (!names.length) return;
  const data = []; for (const n of names) data.push(...by[n]); const F = new Float32Array(data);
  if (!SEA119.iBuf) SEA119.iBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SEA119.iBuf); gl.bufferData(gl.ARRAY_BUFFER, F, gl.DYNAMIC_DRAW);
  gl.useProgram(pr.p); const A = pr.a, U = pr.u; enableAttrs(A.aP, A.aN, A.aC, A.aW, A.iP, A.iA, A.iK);
  const sk = skyState(), day = Math.max(.06, sk.day ?? 1), k = .3 + .7 * day; let sd = [.4, .8, -.45]; try { sd = sunDir(); } catch (_) {} const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1;
  gl.uniformMatrix4fv(U.uVP, false, mVP); gl.uniform1f(U.uT, t); gl.uniform3f(U.uCam, camEx, camEy, camEz); gl.uniform3f(U.uSun, sd[0] / sl, Math.max(.05, sd[1] / sl), sd[2] / sl);
  const sc = sk.sc || [1, .97, .9]; gl.uniform3f(U.uSunC, sc[0] * day, sc[1] * day, sc[2] * day); gl.uniform3f(U.uSky, .55 * k + .08, .62 * k + .1, .7 * k + .12); gl.uniform3f(U.uFogC, (sk.hor || [.7, .8, .9])[0], (sk.hor || [.7, .8, .9])[1], (sk.hor || [.7, .8, .9])[2]);
  gl.uniform3f(U.uUFog, .09 * k, .28 * k, .46 * k); gl.uniform1f(U.uSea, SEA119S); gl.uniform1f(U.uDay, day); gl.uniform1f(U.uFn, .5); gl.uniform1f(U.uFf, 24);
  const wasBlend = gl.isEnabled(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  let off = 0; const stride = 48;
  for (const n of names) { const M = sea119Mesh(n), cnt = by[n].length / 12; gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(A.aN, 3, gl.FLOAT, false, 44, 12); gl.vertexAttribPointer(A.aC, 3, gl.FLOAT, false, 44, 24); gl.vertexAttribPointer(A.aW, 2, gl.FLOAT, false, 44, 36);
    gl.bindBuffer(gl.ARRAY_BUFFER, SEA119.iBuf); gl.vertexAttribPointer(A.iP, 4, gl.FLOAT, false, stride, off * stride); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, stride, off * stride + 16); gl.vertexAttribPointer(A.iK, 4, gl.FLOAT, false, stride, off * stride + 32);
    ext.vertexAttribDivisorANGLE(A.iP, 1); ext.vertexAttribDivisorANGLE(A.iA, 1); ext.vertexAttribDivisorANGLE(A.iK, 1);
    const plant = SEA119K[n] && SEA119K[n][0] === 5;
    if (!plant) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1f(U.uInk, 1); ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, M.n, cnt); gl.cullFace(gl.BACK); }
    gl.disable(gl.CULL_FACE); gl.uniform1f(U.uInk, 0); ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, M.n, cnt); off += cnt; }
  ext.vertexAttribDivisorANGLE(A.iP, 0); ext.vertexAttribDivisorANGLE(A.iA, 0); ext.vertexAttribDivisorANGLE(A.iK, 0); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); if (wasBlend) gl.enable(gl.BLEND);
  SEA119.drawn = off; }
/* ink clouds, drawn in the swimming overlay (soft dark puffs) */
{ const _ov = sw119Overlay; sw119Overlay = function () { _ov.apply(this, arguments); try { if (!SEA119.fx.length || !SW119.ov || SW119.ov.style.display === 'none') return; const c = SW119.ov.getContext('2d'), W = SW119.ov.width, H = SW119.ov.height, M = mVP;
    for (const f of SEA119.fx) { const X = M[0] * f.x + M[4] * f.y + M[8] * f.z + M[12], Y = M[1] * f.x + M[5] * f.y + M[9] * f.z + M[13], Wc = M[3] * f.x + M[7] * f.y + M[11] * f.z + M[15]; if (Wc < .2) continue; const sx = (X / Wc * .5 + .5) * W, sy = (1 - (Y / Wc * .5 + .5)) * H, r = f.r * H * 1.2 / Wc;
      const g = c.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(12,8,14,${.55 * (1 - f.t / 5)})`); g.addColorStop(1, 'rgba(12,8,14,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); } } catch (_) {} }; }

/* ---------- 6. the shore's food: limpets, winkles, rock-pool fishing, and stunning a pool with tabaiba milk ---------- */
defI('limpet119', 'Limpets', 'food', { food: { hunger: 5, thirst: 0, hp: 0 }, cook: 'limpetc119' }); defI('limpetc119', 'Roast Limpets', 'food', { food: { hunger: 10, thirst: 0, hp: 1 } });
defI('winkle119', 'Winkles', 'food', { food: { hunger: 3, thirst: 0, hp: 0 }, cook: 'limpetc119' });
defI('fish119', 'Fresh Fish', 'food', { food: { hunger: 6, thirst: 0, hp: 0 }, cook: 'fishc119' }); defI('fishc119', 'Grilled Fish', 'food', { food: { hunger: 18, thirst: 0, hp: 2 } });
Object.assign(GATHER119, {
  limpet: { verb: 'Prise limpets off the rock', give: [['limpet119', 3]], days: 5, msg: 'Big sun limpets, prised off with a stone edge before they clamp down. The Originals left whole hills of their shells by the sea.', col: [.6, .58, .5] },
  winkle: { verb: 'Pick winkles', give: [['winkle119', 4]], days: 3, msg: 'Black winkles from the wet rock, for the cooking pot.', col: [.2, .2, .22] },
  pool: { verb: 'Fish the rock pool', give: [['fish119', 1]], days: 1, msg: 'A cane, a bone hook and patience. Something takes the bait among the weed.', col: [.3, .5, .6] },
  poolgum: { verb: 'Stun the pool with tabaiba milk', give: [['fish119', 3]], days: 3, msg: 'The milk clouds the pool and the fish float up, dazed. You lift them out by hand, as the Originals did. (1 tabaiba gum used)', col: [.95, .95, .9] } });
function sea119Gather() { try { F119.extra = (F119.extra || []).filter(e => !/^sea:/.test(e.id)); } catch (_) {} }
{ const _fg = findGather119; findGather119 = function () { let g = _fg.apply(this, arguments); try {
    if (running && !inMenu && !bmOn && !IN.on && !P.dead) { const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0); let bd = g ? (g.x - P.x) ** 2 + (g.z - P.z) ** 2 : 9;
      for (const s of SEA119.gath) { if (typeof gone119 === 'function' && gone119(s)) continue; const dx = s.x - P.x, dz = s.z - P.z, d2 = dx * dx + dz * dz; if (d2 > 2.6) continue; const d = Math.sqrt(d2) || .01; if (d > .8 && (dx * fx + dz * fz) / d < .2) continue; if (d2 < bd) { bd = d2; g = { id: s.id, kind: s.kind, x: s.x, z: s.z, obj: s }; } } } if (g && g.kind === 'pool' && (inv.tabgum119 || 0) > 0) return Object.assign({}, g, { kind: 'poolgum' }); if (g && g.kind === 'pool' && skyDay() < .25) return Object.assign({}, g, { night: 1 }); } catch (_) {} return g; }; }
{ const _ga = gather119; gather119 = function (g) { g = g || F119.near; try { if (g && g.kind === 'poolgum') { if (!((inv.tabgum119 || 0) > 0)) return false; takeItem('tabgum119', 1); g = Object.assign({}, g, { id: g.id }); } } catch (_) {} return _ga.call(this, g); }; }
{ const old = iconURL; iconURL = function (id) { if (!/^(limpet|limpetc|winkle|fish|fishc)119$/.test(id) || iconCache[id]) return old.apply(this, arguments);
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), px = (a, b, col, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
    if (id === 'limpet119' || id === 'limpetc119') { for (let i = 0; i < 3; i++) { px(2 + i * 4, 8, id === 'limpetc119' ? '#8a5a2a' : '#a8a28e', 4, 3); px(3 + i * 4, 7, '#d8d2c0', 2, 1); } }
    else if (id === 'winkle119') { for (let i = 0; i < 4; i++) { px(2 + i * 3, 6 + (i % 2) * 2, '#2a2a30', 3, 3); px(3 + i * 3, 6 + (i % 2) * 2, '#5a5a66', 1, 1); } }
    else { const cook = id === 'fishc119'; px(3, 7, cook ? '#a0602a' : '#9aa8b0', 9, 3); px(2, 8, cook ? '#704018' : '#d04030', 1, 1); px(12, 6, cook ? '#704018' : '#7a8a94', 2, 5); px(5, 7, cook ? '#5a3010' : '#ffffff', 1, 1); }
    iconCache[id] = c.toDataURL(); return iconCache[id]; }; }

/* ---------- 7. ticking ---------- */
HH.on('drawAmbient:after', function () { try {
    if (!running || typeof G119 === 'undefined' || !G119.A) return; const key = SEED + ':' + SX + ':' + G119.key; if (SEA119.built !== key) { SEA119.built = key; sea119Build(); }
    if (sea119Era() !== SEA119.sealsEra) sea119Spawn();
    const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (SEA119.lt || now))); SEA119.lt = now; SEA119.time = now - SEA119.t0;
    if (SEA119.lastFrame !== now) { SEA119.lastFrame = now; sea119Live(dt); }
    sea119Draw(); } catch (e) { SEA119.err = String(e && e.stack || e).slice(0, 400); } }, { id: 'sea119:draw', owner: 'claudeA', order: 35 });
window.SEA_119 = { stats: () => { const c = {}; for (const a of SEA119.agents || []) c[a.type] = (c[a.type] || 0) + 1; const p = {}; for (const q of SEA119.plants) p[q.kind] = (p[q.kind] || 0) + 1; return { agents: c, plants: p, grassCells: (SEA119.grassCells || []).length, gather: SEA119.gath.length, drawn: SEA119.drawn, era: SEA119.sealsEra, err: SEA119.err }; }, agents: () => SEA119.agents };
