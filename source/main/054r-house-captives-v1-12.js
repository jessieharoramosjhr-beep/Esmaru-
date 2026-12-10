/* [HOUSE CAPTIVES v1.12] BEGIN
   Carrying a person into a home and keeping them there. "Carry X inside" (054q) takes you into the room with them on
   your shoulder; this file is what happens next.
   - Set them down in the room. Someone bound is kept there; with a rope you also tie them to the house post, and then
     the knots do not work loose. Without the post the knots loosen as they do outdoors, and when they come free the
     person gets out of the house and runs. Someone unbound breaks away and runs out of the door; someone carried with
     consent is set down to rest.
   - A kept person stays in that house: hidden from the street, drawn bound in the room, and still there after saving
     and loading.
   - Walk up to them in the room to pick them up again (to carry them out, or out of the back door of a cave house), or
     to use what the game already offers for a captive: the Dark Path hostage options (v116), the binding options, and
     beating or feeding (v118). Nothing here is a second hostage system: on the Dark Path a bound adult set down in your
     house is taken as a hostage by the v116 rules.
   No new art: the person is drawn with the same bound pose as outdoors. */
const HC112 = { err: null };
function hcErr112(w, e) { HC112.err = w + ': ' + (e && e.message || e); }
function hcLot112(id) { return id == null ? null : lots.find(l => l.id === id && l.state === 'done') || null; }
function hcKept112(lot) { return lot ? ents.filter(e => e.v && !e.dead && !e.carried63 && e.v.kept112 === lot.id) : []; }
function hcFirst112(e) { try { return typeof st114First === 'function' ? st114First(e) : String(e.v.name).split(' ')[0]; } catch (_) { return e.v.name; } }
function hcRoom112() { const sc = typeof IN !== 'undefined' && IN.on ? IN.sc : null; return sc && sc.kind === 'home' && sc.lot && chHome112(sc.lot) ? sc : null; }
/* the world spot inside the house: the middle of the lot, a little above its floor */
function hcWorld112(lot) { const x = lot.x + lot.W / 2, z = lot.z + lot.D / 2; let y = lot.y != null ? lot.y + 1.02 : 0; if (!y) try { y = groundY(Math.floor(x), Math.floor(z)) + 1.02; } catch (_) { y = SEA + 2; } return { x, y, z }; }
/* the room spot: the clear floor nearest you that keeps a metre from everything else you can use in the room (the bed,
   the shelf, the back door) and from anyone already kept there, so walking up to them always finds them */
function hcSpot112(sc) { const keep = [...(sc.acts || []).filter(a => !a.hc112).map(a => [+a.x, +a.z]), ...hcKept112(sc.lot).map(e => e.v.keptAt112).filter(Array.isArray)];
  const clear = (x, z) => { try { return typeof roomClear68 === 'function' ? roomClear68(sc, x, z, .3) : !inBlocked(x, z); } catch (_) { return false; } };
  for (const gap of [1.05, .8, .5]) { let best = null, bd = 1e9;
    for (let x = .7; x <= sc.W - .7; x += .25) for (let z = .9; z <= sc.D - 1.2; z += .25) { if (!clear(x, z) || !clear(x, z - .3)) continue; if (keep.some(([kx, kz]) => Math.hypot(kx - x, kz - z) < gap)) continue;
      const d = Math.hypot(x - IN.px, z - IN.pz); if (d < bd) { bd = d; best = [x, z]; } }
    if (best) return best; }
  return [Math.max(.8, Math.min(sc.W - .8, IN.px)), Math.max(1, Math.min(sc.D - 1.2, IN.pz))]; }
/* out of the front door, for anyone who gets away */
function hcRelease112(e, lot, why) { const F = (lot && typeof chFront112 === 'function' && chFront112(lot)) || (lot ? hcWorld112(lot) : { x: e.x, y: e.y, z: e.z });
  e.v.kept112 = null; e.v.keptAt112 = null; e.hidden = false; e.carried63 = false; e.x = F.x; e.z = F.z; e.y = F.y != null ? F.y : e.y; e.vx = e.vy = e.vz = 0; e.v.inside = false; e.v.cur = null;
  if (why) { try { cbFlee(e, 12, why); } catch (_) {} try { npcSay(e, 'Help! Somebody help me!', 2800); } catch (_) {} } }
/* set down in the room */
function hcSet112() { try { const sc = hcRoom112(), d = BODY63.carry; if (!sc || !d || !d.living63 || BODY63.phase) return; const e = carryEntity63(); if (!e) return; const lot = sc.lot, first = hcFirst112(e);
    BODY63.carry = null; BODY63.phase = ''; BODY63.t = 0; BODY63.target = null; document.body.classList.remove('carrying63'); e.carried63 = false;
    if (!e.hold63 && d.consent63) { const w = hcWorld112(lot); try { releaseLiving63(e, { x: w.x - .5, y: w.y, z: w.z - .5 }, false); } catch (_) { hcRelease112(e, lot, null); } toast('hc112', first + ' sits down to rest.', 2600); hcActs112(sc); return; }
    if (!e.hold63) { hcRelease112(e, lot, 'broke away inside a house'); toast('hc112', first + ' tears free of you and runs out of the door.', 3200); hcActs112(sc); return; }
    const [x, z] = hcSpot112(sc), w = hcWorld112(lot); e.v.kept112 = lot.id; e.v.keptAt112 = [x, z]; e.hidden = true; e.x = w.x; e.y = w.y; e.z = w.z; e.vx = e.vy = e.vz = 0; e.v.inside = true; e.v.cur = 'kept'; e.v.sleeping = false;
    const rope = typeof isCreative === 'function' && isCreative() || haveAny('rope') > 0;
    if (rope && !e.hold63.post112) { if (!(typeof isCreative === 'function' && isCreative())) takeItem('rope', 1); e.hold63.post112 = true; e.hold63.left = 1e9; e.hold63.lead = false; e.hold63.tether = null;
      toast('hc112', first + ' is tied to the house post. The knots will hold.', 3200); }
    else if (!e.hold63.post112) toast('hc112', first + ' is on the floor with their hands bound. No rope for the post: the knots will work loose.', 4200);
    if (typeof st115Dark === 'function' && st115Dark() && typeof st116Take === 'function' && !st115Held(e) && (typeof st116Adult !== 'function' || st116Adult(e))) try { st116Take(e, 'house'); } catch (x) { hcErr112('take', x); }
    hcActs112(sc);
  } catch (x) { hcErr112('set', x); } }
/* pick a kept person up again */
function hcPick112(e) { try { if (!e || e.dead || BODY63.carry || BODY63.phase) return; const sc = hcRoom112(); e.v.kept112 = null; e.v.keptAt112 = null;
    BODY63.carry = liveCarryData63(e, { consent: false, custody: !!(e.hold63 && e.hold63.custody), incident: e.hold63 && e.hold63.incident || null });
    if (e.hold63 && e.hold63.post112) { e.hold63.post112 = false; inv.rope = (inv.rope || 0) + 1; /* the rope comes off the post with them */
      const H = typeof st116Hold === 'function' ? st116Hold(e) : null; if (!(H && H.held && !H.free) && e.hold63.left > 1e6) e.hold63.left = 90; }
    e.carried63 = true; e.hidden = true; e.v.cur = 'carried'; e.v.inside = false; e.working = false; e.flee = null; document.body.classList.add('carrying63');
    if (sc) hcActs112(sc); } catch (x) { hcErr112('pick', x); } }
/* the v116/v118 captive options are written for someone standing next to you outdoors: run them with you beside them */
function hcBeside112(e, f) { const ox = P.x, oz = P.z; P.x = e.x + .4; P.z = e.z; try { return f(); } finally { P.x = ox; P.z = oz; } }
function hcChoices112(e) { const first = hcFirst112(e), o = [], seen = new Set(), add = (n, fn) => { if (!n || seen.has(n)) return; seen.add(n); o.push({ t: n, fn }); };
  add('Pick ' + first + ' up', () => hcPick112(e));
  hcBeside112(e, () => { try { const H = typeof st116Hold === 'function' ? st116Hold(e) : null;
      const run = a => () => { const lot = hcLot112(e.v.kept112); hcBeside112(e, a.fn); if (!e.hold63 && e.v.kept112 != null) hcRelease112(e, lot, null); const sc = hcRoom112(); if (sc) hcActs112(sc); };
      if (H && H.held && !H.free && st115Dark()) { for (const a of st116CapActs(e)) add(a.n, run(a)); }
      if (typeof cap118Acts === 'function') for (const a of cap118Acts(e)) add(a.n, run(a));
      /* tying feet or a gag is a timed task in the world, and the world is paused while you are in a room: done at once here */
      const tie = a => run({ fn: () => { const keep = st116BeginTie; let k = null; st116BeginTie = (_e, kind) => { k = kind; return true; }; try { a.fn(); } finally { st116BeginTie = keep; }
        const K = k && ST116_TIE[k]; if (!K) return; if (K[2] && !(typeof isCreative === 'function' && isCreative()) && haveAny(K[2]) < 1) { toast('tie116', K[2] === 'fiber' ? 'You need plant fibre for a gag.' : 'You need one rope.', 2800); return; } st116TieDone({ e, kind: k }); } });
      if (typeof st116TieActs === 'function') for (const a of st116TieActs(e)) if (!/tree|lead|Lead/.test(a.n)) add(a.n, tie(a)); } catch (x) { hcErr112('choices', x); } });
  if (!o.some(c => /^Let .* go$/.test(c.t))) add('Untie ' + first + ' and let them go', () => { e.hold63 = null; hcRelease112(e, hcLot112(e.v.kept112), 'released'); toast('hc112', first + ' runs out of the house without a word.', 3000); const sc = hcRoom112(); if (sc) hcActs112(sc); });
  add('Leave ' + first + ' be', null);
  return o; }
function hcOpen112(e) { if (!e || e.dead || e.v.kept112 == null) return; const first = hcFirst112(e), line = e.hold63 && e.hold63.post112 ? first + ' is tied to the house post, hands bound.' : first + ' is on the floor with bound hands, working at the knots.';
  say(e.v.name, [line], hcChoices112(e)); }
/* the room's acts: set down where you stand, and one for each kept person */
function hcActs112(sc) { if (!sc || !sc.lot) return; sc.acts = (sc.acts || []).filter(a => !a.hc112); if (!chHome112(sc.lot)) return;
  const set = { hc112: true, fn: hcSet112 };
  const free = () => { if (!BODY63.carry || !BODY63.carry.living63 || BODY63.phase) return false; for (const a of sc.acts) if (a.ch112 && Math.hypot(a.x - IN.px, a.z - IN.pz) < 1.9) return false; return true; }; /* only the cave house's back door or trapdoor comes first */
  Object.defineProperty(set, 'x', { get: () => free() ? IN.px : -99 }); Object.defineProperty(set, 'z', { get: () => free() ? IN.pz : -99 });
  Object.defineProperty(set, 'label', { get: () => { const e = BODY63.carry ? carryEntity63() : null; return 'Set ' + (BODY63.carry ? BODY63.carry.victim : 'them') + ' down' + (e && e.hold63 && (haveAny('rope') > 0 || typeof isCreative === 'function' && isCreative()) ? ' and tie them to the post' : ' here'); } });
  sc.acts.push(set);
  for (const e of hcKept112(sc.lot)) { const a = { hc112: true, e, fn: () => hcOpen112(e) };
    Object.defineProperty(a, 'x', { get: () => BODY63.carry || e.v.kept112 !== sc.lot.id ? -99 : e.v.keptAt112[0] }); Object.defineProperty(a, 'z', { get: () => BODY63.carry || e.v.kept112 !== sc.lot.id ? -99 : e.v.keptAt112[1] });
    Object.defineProperty(a, 'label', { get: () => e.v.name + (e.hold63 && e.hold63.post112 ? ' · tied to the post' : ' · bound') }); sc.acts.push(a); } }
{ const old = sceneOf; sceneOf = function () { const sc = old.apply(this, arguments); try { if (sc && sc.kind === 'home') { for (const e of hcKept112(sc.lot)) if (!Array.isArray(e.v.keptAt112)) e.v.keptAt112 = [sc.W * .3, sc.D * .45]; hcActs112(sc); } } catch (x) { hcErr112('scene', x); } return sc; }; }
/* kept people stay put in the house; the knots work loose unless they are tied to the post */
{ const old = updateEnt; updateEnt = function (e, dt) { const id = e && e.v && e.v.kept112; if (id == null || e.carried63 || e.dead) return old.apply(this, arguments);
    try { const lot = hcLot112(id); if (!lot) { hcRelease112(e, null, e.hold63 ? null : 'the house was gone'); return old.apply(this, arguments); }
      if (!e.hold63) { const out = !IN.on || IN.sc?.lot !== lot; hcRelease112(e, lot, 'escaped a house'); if (out) toast('hc112', e.v.name + ' got loose and ran from your house.', 3600); else toast('hc112', e.v.name + ' slips the knots and bolts out of the door.', 3600); if (IN.on && IN.sc) hcActs112(IN.sc); return; }
      const w = hcWorld112(lot); e.x = w.x; e.y = w.y; e.z = w.z; e.vx = e.vy = e.vz = e.dirx = e.dirz = e.wantSp = 0; e.hidden = true; e.working = false; e.flee = null; e.brawl = null; e.v.inside = true; e.v.cur = 'kept';
      if (e.hold63.post112) e.hold63.left = Math.max(e.hold63.left || 0, 1e9); else e.hold63.left -= dt;
      if (e.hold63.left <= 0) e.hold63 = null;
    } catch (x) { hcErr112('tick', x); } }; }
/* drawn in the room with the bound pose they have outdoors, beside the post if they are tied to it */
{ const old = homeShell65; homeShell65 = function (sc) { const r = old.apply(this, arguments); try { if (IN.sc === sc && sc.lot) for (const e of hcKept112(sc.lot)) { const at = e.v.keptAt112; if (!Array.isArray(at)) continue; const [x, z] = at;
        if (e.hold63 && e.hold63.post112) { const wood = [.36, .25, .15], rope = [.62, .52, .34]; inBox(x, 1.3, z - .3, .16, 2.6, .16, wood); inBox(x, .95, z - .3, .2, .07, .2, rope); inBox(x, .88, z - .3, .2, .05, .2, rope); }
        const yaw = Math.atan2(-(IN.px - x), -(IN.pz - z)); humanAt(e, x, 0, z, yaw, IN.t * 5, 0, 1, { bound63: true, hold116: e.hold63 || null, yaw116: yaw, ok: 'everyday' }); } } catch (x) { hcErr112('draw', x); } return r; }; }
{ const old = inBlocked; inBlocked = function (x, z) { if (old.apply(this, arguments)) return true; try { const sc = IN.sc; if (sc && sc.lot) for (const e of hcKept112(sc.lot)) { const at = e.v.keptAt112; if (Array.isArray(at) && Math.hypot(at[0] - x, at[1] - z) < .45) return true; } } catch (_) {} return false; }; }
/* saved with the game: who is kept in which house, and where in the room */
HH.on('extSave:filter', function (d) { try { d.houseKept112 = ents.filter(e => e.v && !e.dead && e.v.kept112 != null).map(e => [e.v.name, e.v.kept112, e.v.keptAt112 || null, !!(e.hold63 && e.hold63.post112)]); } catch (x) { hcErr112('save', x); } return d; }, { id: 'extSave@houseCaptives112', owner: 'claudeA', order: 11790 });
HH.on('extLoad:filter', function (r, d) { try { for (const [n, id, at, post] of d && d.houseKept112 || []) { const e = ents.find(e => e.v && e.v.name === n && !e.dead); if (!e) continue; e.v.kept112 = id; e.v.keptAt112 = at; if (!e.hold63) e.hold63 = { left: post ? 1e9 : 60, incident: null, custody: true }; e.hold63.post112 = !!post; e.hidden = true; } } catch (x) { hcErr112('load', x); } return r; }, { id: 'extLoad@houseCaptives112', owner: 'claudeA', order: 11790 });
try { if (window.__HH_TEST || /[?&]qa\b/.test(location.search)) window.__hc112 = { st: () => ({ err: HC112.err, kept: ents.filter(e => e.v && e.v.kept112 != null).map(e => ({ n: e.v.name, lot: e.v.kept112, at: e.v.keptAt112, post: !!(e.hold63 && e.hold63.post112), left: e.hold63 ? Math.round(e.hold63.left) : null, hid: !!e.hidden })) }), choices: n => { const e = ents.find(e => e.v && e.v.name === n); return e ? hcChoices112(e).map(c => c.t) : null; } }; } catch (_) {}
/* [HOUSE CAPTIVES v1.12] END */
