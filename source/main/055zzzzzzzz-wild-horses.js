/* ===================== [WILD HORSES] BEGIN · owner claudeB · HH.wild16 =====================
   Jessie, 30 Dec 2026: "I want wild horses in the game. That you could tame." · "Don't just make it basic though. Read the story briefs, read the script, read about the characters, like really like
   figure out how this would fit into the story and fit well. That way it's not just like a random mechanic."

   The story (docs/HORSES-IN-THE-STORY.md, [G] until Jessie has said yes): the five horses Don Álvaro begged to keep come ashore from the ship that got lost. Everybody believes they are Mateo's.
   They don't know him. They graze Oren's upper grass, so people want them caught. Bram has the words for horses and has never touched one. Gil remembers whose they are. Mateo's hands know a rope,
   and a gentleman's should not: whoever sees him tie the halter says so.

   How one is won, about one step a visit, some hours apart (docs/animals/HORSES.md 6: Jordanus Rufus, about 1250: touched every day, a soft halter, led beside you, ridden first without a saddle, at a walk):
     1 going near     no button. How fast you come, from which side, whether you stare, how long you stand. Ears, head and mouth show how it takes it. Step back when it worries and it thinks better of
                      you [S]: young horses that were let go away came to a stranger by themselves later. One that knows you a little comes to you.
     2 the hand       hold RT while it lets you, let go before it leaves.
     3 the halter     rope. Hold while it stands, give when it pulls. Then you have it on the rope and it learns to walk with you: RT is not needed, only your pace.
     4 the first ride bareback, on Y. The bucking game of 010, longer or shorter by how well it knows you. A fall hurts, and you can try again; nothing is loaded.
   Riding bareback afterwards: a slower gallop, sooner tired, and off you come if you turn it hard at speed. The saddle (055zzzzzzzzb) takes that away.

   Cause and effect: they eat the grass where they stand and dung it (WEB16), so they move on to where it is green; each one caught is grass for Oren's goats again. A lit torch, a drawn blade, running and
   shouting send them off, and the whole band goes when one does. One that is come at from behind kicks.
   Hooks: wildTick, tameAct, tameWin, tameLose, tameUI, nearWild of 010 are answered here; interact111 (Y), promptContext70, padGet (RT is the hand while there is a neck under it), drawViewModel (your
   hands, by LIFT16). Save: d.wild16 (optional; older saves get the five when their ship has already landed).
   Performance (PERFORMANCE-MISTAKES.md): at most fifteen horses, thought about within 140 m only; no new objects a picture; the search for a meadow runs once, forty places a picture. */
HH.wild16 = (() => {
  'use strict';
  const V = { slide: [.26, .20, .46, .52], look: [.17, -.12], arm: [1.5, -.5, .3], tie: [.9, -.1, .3], mane: [.66, .54, .03, .5, .1, .05, .08, .18, .10], rein: [.42, .27, .055, .5, .1, .08, .08, .18, .05, .22], lean: .14, err: null, far: 140, hand: 1.35, gap: .34, rest: 4, need: 60, on: true };
  const bad = (e, w) => { V.err = (w || '') + ' ' + String(e && e.stack || e).slice(0, 300); };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
  const gy = (x, z) => { let y; try { y = surfY(x, z); } catch (_) {} return Number.isFinite(y) && y > 0 ? y : groundY(Math.floor(x), Math.floor(z)) + 1; };
  const hours = () => { try { return now71(); } catch (_) { return dayCount * 24; } };
  Object.assign(HORSE_BREEDS.moor, { n: 'Island horse', d: 'Small and sure-footed. Born wild on the island.' }); Object.assign(HORSE_BREEDS.wildcourser, { n: 'Jennet', d: 'Light, quick and proud. The kind a gentleman of Castile rides.' });
  /* the five [G]: coats as Castilians named them; shy: the side it will not be met from (-1 its left) */
  const FIVE = [
    { id: 'zurda', name: 'la Zurda', coat: 'bay', breed: 'wildcourser', sex: 'f', seed: .31, shy: -1, nerve: 1.15 },
    { id: 'peregrino', name: 'Peregrino', coat: 'dapple', breed: 'wildcourser', sex: 'm', seed: .62, nerve: 1.0 },
    { id: 'morcillo', name: 'Morcillo', coat: 'dark', breed: 'wildcourser', sex: 'm', seed: .17, nerve: 1.3 },
    { id: 'canela', name: 'Canela', coat: 'chestnut', breed: 'wildcourser', sex: 'f', seed: .43, nerve: .8 },
    { id: 'lucero', name: 'Lucero', coat: 'seal', breed: 'wildcourser', sex: 'm', seed: .77, nerve: .9 }];
  const fresh = () => ({ v: 1, born: 0, five: 0, caught: 0, said: {}, doubt: 0, bram: 0 });
  let W = fresh();
  /* what your hand and your rope are doing */
  const H = { h: null, can: '', on: false, k: 0, t: 0, side: 1, asks: 3, ask: 0, prog: 0, late: 0, press: false, was: false, touch: false, held: 0, stroke: 0, msg: 0 };
  const LEAD = { h: null, len: 3.2, taut: 0, step: 0, hand: new Float64Array(4) };
  const story = () => { try { return campaignOn70(); } catch (_) { return false; } }, era = () => { try { return sea119Era(); } catch (_) { return 1; } };
  const person = n => { try { const e = campaignPerson70(n); return e && !e.dead ? e : null; } catch (_) { return null; } };
  const calmed = h => 1 - h.wary16, his = h => h.sex === 'f' ? 'her' : h.sex === 'm' ? 'his' : 'its';

  /* ---------- a horse in the band. What is only for the moment is kept off the save ---------- */
  const POINTS = () => [{ at: 'neck', s: 1, out: .030, p: new Float64Array(3), f: -9 }, { at: 'shoulder', s: 1, out: .012, p: new Float64Array(3), f: -9 }, { at: 'nose', s: 1, out: .02, p: new Float64Array(3), f: -9 }, { at: 'cheek', s: 1, out: .02, p: new Float64Array(3), f: -9 }, { at: 'crest', s: 1, out: .035, p: new Float64Array(3), f: -9 },
    /* for a rider without a saddle: the root of the mane, right and left of the ridge */ { at: 'withers', s: 1, out: -.10, p: new Float64Array(3), f: -9 }, { at: 'withers', s: -1, out: -.10, p: new Float64Array(3), f: -9 }, { at: 'crest', s: -1, out: -.05, p: new Float64Array(3), f: -9 }];
  const quiet = (h, k, v) => Object.defineProperty(h, k, { value: v, writable: true, configurable: true, enumerable: false });
  function wake(h) { for (const [k, v] of [['wary16', .15], ['hold16', POINTS()], ['lead16', null], ['lick16', 0], ['fear16', 0], ['still', 0], ['px', P.x], ['pz', P.z], ['back', 0], ['cool', 0], ['pull', 0], ['snort', 0], ['swim16', false], ['graze', 0], ['spd', 0], ['ph', 0], ['calm', 0], ['ag', 0], ['kick', 0], ['look16', 0], ['turn16', 0], ['hand16', (h.seed || 0) > .5 ? 1 : -1], ['hop', 0], ['slide16', new Float64Array(5)]]) quiet(h, k, v); return h; }
  function make(d, x, z, hx, hz) { const c = typeof HORSE16 !== 'undefined' && HORSE16.coats && HORSE16.coats[d.coat]; return wake({ id: d.id, name: d.name, sex: d.sex, shy: d.shy || 0, nerve: d.nerve || 1, breed: d.breed, coat: c ? c.at : d.coat, sock: !!d.sock, seed: d.seed, x, z, y: gy(x, z), yaw: rnd(0, 6.28), hx, hz, st: 'graze', t: rnd(0, 5), tr: d.tr || 0, step: d.step || 1, next: d.next || 0, led: d.led || 0, halter16: !!d.halter16 }); }

  /* ---------- where they live: open grass, high up, away from the houses. Looked for forty places a picture ---------- */
  const SEEK = { on: false, n: 0, x: 0, z: 0, s: -1e9, then: null };
  function seek(then) { SEEK.on = true; SEEK.n = 0; SEEK.s = -1e9; SEEK.then = then; }
  /* nothing over that place: no crown, no trunk, no roof */
  const sky = (x, y, z) => { for (let i = 1; i < 18 && y + i < SY; i++) if (world[IDX(x, y + i, z)]) return false; return true; };
  function seekStep() {
    const h = town.hall, cx = h ? h.cx : SX / 2, cz = h ? h.cz : SZ / 2; for (let i = 0; i < 40 && SEEK.n < 2400; i++, SEEK.n++) {
      const x = 8 + Math.random() * (SX - 16), z = 8 + Math.random() * (SZ - 16), d = Math.hypot(x - cx, z - cz); if (d < 45 || d > 130) continue; const g = groundY(Math.floor(x), Math.floor(z)); if (g < SEA + 3 || world[IDX(Math.floor(x), g, Math.floor(z))] !== GRASS) continue;
      let ok = 0; for (let b = -9; b <= 9; b += 4.5) for (let a = -9; a <= 9; a += 4.5) { const X = Math.floor(x + a), Z = Math.floor(z + b), q = groundY(X, Z); if (Math.abs(q - g) < 4 && sky(X, q, Z)) ok++; } if (ok < 9) continue; let near = false; for (const p of props) if (Math.abs(p.x - x) < 34 && Math.abs(p.z - z) < 34) { near = true; break; } if (near) continue;   /* not where people live, and never among the graves */
      const s = ok * 1.0 + g * .12 - Math.abs(d - 75) * .05; if (s > SEEK.s) { SEEK.s = s; SEEK.x = x; SEEK.z = z; } }
    if (SEEK.n >= 2400) { SEEK.on = false; const f = SEEK.then; SEEK.then = null; if (SEEK.s > -1e8 && f) f(SEEK.x, SEEK.z); } }

  /* ---------- the ship: five horses over the side in sight of the island ---------- */
  const wet = (x, z) => x > 2 && z > 2 && x < SX - 3 && z < SZ - 3 && waterAt(x, SEA + .2, z), SHORE = { x: 0, z: 0, s: 0, c: 0, r: 1e9 };
  /* the nearest beach with open sea off it (a river is wet too, but not to both sides) */
  function shore(L) { SHORE.r = 1e9; for (let a = 0; a < 64; a++) { const s = Math.sin(a / 64 * 6.2832), c = Math.cos(a / 64 * 6.2832); let run = 0; for (let r = 6; r < Math.min(220, SHORE.r + 28); r += 2) { const x = L.x + s * r, z = L.z + c * r; if (x < 3 || z < 3 || x > SX - 4 || z > SZ - 4) break; if (!wet(x, z)) { run = 0; continue; } if (run === 7 && !(wet(x + c * 9, z - s * 9) && wet(x - c * 9, z + s * 9))) { run = 0; continue; } if (++run < 14) continue; const q = r - 28; if (q < SHORE.r) { SHORE.r = q; SHORE.x = L.x + s * q; SHORE.z = L.z + c * q; SHORE.s = s; SHORE.c = c; } break; } } return SHORE.r < 1e8; }
  function ashore(L) {
    const sea = shore(L), S_ = SHORE; if (!sea) { S_.x = L.x; S_.z = L.z; S_.s = 1; S_.c = 0; }
    for (let i = 0; i < FIVE.length; i++) { const w = i * 2.2 - 4.4, h = make(FIVE[i], L.x, L.z, L.x, L.z); let r = 25; if (sea) for (r = 32 + (i * 7 % 5) * 1.6; r > 6 && !wet(S_.x + S_.s * r + S_.c * w, S_.z + S_.c * r - S_.s * w); r -= 2); else r = 6 + i; h.x = S_.x + S_.s * r + S_.c * w; h.z = S_.z + S_.c * r - S_.s * w; h.st = sea ? 'swim' : 'walk'; h.tx = S_.x - S_.s * 9 + S_.c * w * .8; h.tz = S_.z - S_.c * 9 - S_.s * w * .8; h.yaw = Math.atan2(S_.s, S_.c); h.y = sea ? SEA - .3 : gy(h.x, h.z); h.wary16 = .5; h.t = 20; WILD.list.push(h); }
    W.born = dayCount; W.five = 1; WILD.seed = SEED; if (typeof HORSE16 !== 'undefined' && !HORSE16.ready) HORSE16.load(); seek((x, z) => { for (const h of WILD.list) { h.hx = x; h.hz = z; } });
  }
  { const was = landShip112; landShip112 = function (sh) { const r = was.apply(this, arguments); try { if (r && !W.five) ashore(landing72()); } catch (e) { bad(e, 'ship'); } return r; }; }

  /* ---------- elsewhere: free play, and the heirs' years, when they are the foals of those nobody caught ---------- */
  { const was = wildSpawn; wildSpawn = function () { W.era = story() ? era() : 9; if (W.era < 2) { WILD.seed = SEED; if (!W.five) WILD.list.length = 0; return; } const r = was.apply(this, arguments); for (const h of WILD.list) { const y = h.y; Object.assign(h, { id: 0, name: '', sex: h.seed < .5 ? 'f' : 'm', shy: 0, nerve: .8 + h.seed * .5, tr: 0, step: 1, next: 0, led: 0, halter16: false }); wake(h); h.y = y; } return r; }; }

  /* ---------- how it takes you ---------- */
  function feel(h, d, dt) {
    const dx = P.x - h.x, dz = P.z - h.z, fx = -Math.sin(h.yaw), fz = -Math.cos(h.yaw), ahead = (dx * fx + dz * fz) / (d || 1), side = (dx * -fz + dz * fx) / (d || 1), step = Math.hypot(P.x - h.px, P.z - h.pz), was = Math.hypot(h.px - h.x, h.pz - h.z), v = Math.min(9, dt > 0 ? step / dt : 0), closing = dt > 0 ? cl((was - d) / dt, -9, 9) : 0; h.px = P.x; h.pz = P.z;
    h.vs = (h.vs || 0) + (v - (h.vs || 0)) * Math.min(1, dt * 5); h.cs = (h.cs || 0) + (closing - (h.cs || 0)) * Math.min(1, dt * 5); h.still = h.vs < .25 ? h.still + dt : 0;
    const room = 1.0 + (15 - 1.0) * Math.pow(1 - cl(h.tr, 0, 1), 1.35) * h.nerve, close = cl(1 - d / room, 0, 1), led = LEAD.h === h; let p = 0;
    if (!led) {
      p += close * (h.still > .6 ? .055 : .17); p += cl(h.vs - 2.3, 0, 6) * .085 * cl(1.15 - d / 26, 0, 1) * (1.2 - h.tr * .6);
      if (h.cs > .4 && d < room * 1.4) p += .10 * h.cs * (1 - h.tr * .7);
      if (ahead < -.72 && d < 7) p += .16 * (1 - h.tr * .6);                                              /* from behind, where it cannot see you */
      h.eye16 = h.shy && side * h.shy > .25 && d < 7 ? 1 : 0; if (h.eye16) p += h.still > .6 ? .11 : .34;   /* stand still and it turns to face you; keep coming and it goes */                                                  /* the side it will not be met from */
      const look = -Math.sin(P.yaw) * -dx / (d || 1) - Math.cos(P.yaw) * -dz / (d || 1); h.look = look; if (look > .985 && d < 12 && d > 1.8) p += .035 * (1 - h.tr); }
    if (P.riding || TAME.on) p += d < 9 && !led ? .05 : 0; if (CB.swing || CB.aim) p += d < 22 ? 1.6 : 0; else if (cbWeapon && !CB.holster && d < 14 && (() => { try { return !!cbWeapon(); } catch (_) { return false; } })()) p += .12; if (typeof TORCH16 !== 'undefined' && TORCH16.isLit() && d < 16) p += .30;
    if (WX.kind === 'storm') p += .02; if (h.pull > 0) p += .02;
    let q = .055 + (h.still > 1.2 ? .055 : 0) + (h.look < .9 ? .02 : 0) + h.tr * .05; if (h.cs < -.35 && d < room * 1.6) q += .28;                /* you gave it room */
    h.wary16 = cl(h.wary16 + (p - q) * dt, 0, 1.05); h.close = close;
    if (h.cs < -.4 && h.wary16 > .34 && d < room * 1.4 && !(h.cool > 0)) { h.back += -h.cs * dt; if (h.back > .8) { h.back = 0; h.cool = 9; h.lick16 = 1.8; if (h.tr < cap(h)) h.tr = Math.min(cap(h), h.tr + .06); } } else if (h.cs > 0) h.back = 0; if (h.cool > 0) h.cool -= dt;
    if (h.wary16 < .5 && d < 14 && ready(h)) h.tr = Math.min(cap(h), Math.max(h.tr, 0) + dt * .0075 * (1.25 - d / 14) * (h.still > 1 ? 1.35 : 1));
    if (h.wary16 > .62 && !(h.snort > 0)) { h.snort = rnd(4, 8); sound('snort', h); } if (h.snort > 0) h.snort -= dt; h.calm = 1 - h.wary16; h.fear16 = h.pull > 0 ? .55 : cl((h.wary16 - .55) * 1.4, 0, .6);
    if (ahead < -.8 && d < 1.7 && h.wary16 > .55 && !(h.kick > 0) && !led) kick(h);
    if (h.wary16 >= 1 && !led) bolt(h);
  }
  const ready = h => hours() >= h.next, cap = h => h.step === 1 ? .42 : h.step === 2 ? .68 : 1;            /* how far one visit can bring it */
  function kick(h) { h.kick = 1.2; sound('squeal', h); try { damagePlayer(14, 'horse', h.x, h.z); } catch (_) {} P.vy = Math.max(P.vy, 2); if (PAD.on) try { rumble(1, .8, 220); } catch (_) {} h.wary16 = 1; }
  function bolt(h, why) { if (h.st === 'flee' || h.st === 'swim') return; if (LEAD.h === h) drop(); for (const o of WILD.list) { if (o !== h && Math.hypot(o.x - h.x, o.z - h.z) > 26 || o.st === 'swim' || LEAD.h === o) continue; const a = Math.atan2(o.x - P.x, o.z - P.z) + rnd(-.3, .3); o.st = 'flee'; o.t = rnd(4.5, 6.5); o.fx = Math.sin(a); o.fz = Math.cos(a); o.wary16 = Math.max(o.wary16, .9); } h.tr = Math.max(h.step === 1 ? 0 : h.step === 2 ? .40 : .62, h.tr - .06); if (H.h === h) handOff(); sound('neigh', h); }

  /* ---------- moving: feet on the ground, round what stands in the way, never into the sea ---------- */
  const free = (h, x, z, y) => y > (h.st === 'walk' || LEAD.h === h ? SEA - .95 : SEA + .8) && Math.abs(y - h.y) < 1.3 && !coll(x, Math.max(y, SEA) + .95, z, .30, .85);   /* from the knee up: the squares under the smooth ground stick out of it on a slope, and a horse lifts its feet over that */
  /* it does not stop to eat on a bank */
  const steep = h => { const s = Math.sin(h.yaw) * .6, c = Math.cos(h.yaw) * .6; return Math.abs(gy(h.x - s, h.z - c) - gy(h.x + s, h.z + c)) > .6; };
  function go(h, vx, vz, dt, turn) {
    const v = Math.hypot(vx, vz); if (v < .04) { h.spd = 0; return true; }
    /* round what stands in the way: the first free heading beside the one it wants, kept for a moment */
    if (h.st !== 'swim') { h.look16 -= dt; if (h.look16 <= 0) { h.look16 = .35; const a = Math.atan2(vx, vz); let ok = false; h.over16 = 0; for (let j = 0; j < 18 && !ok; j++) { const k = j % 9, o = (k + 1 >> 1) * .42 * (k & 1 ? h.hand16 : -h.hand16), sx = Math.sin(a + o), sz = Math.cos(a + o), x = h.x + sx * 1.5, z = h.z + sz * 1.5, y = gy(x, z); if (free(h, x, z, y) && (LEAD.h === h || h.st === 'flee' || Math.abs(y - h.y) < .8)) { if (j < 9) { const nx = h.x + sx * .3, nz = h.z + sz * .3; if (!free(h, nx, nz, gy(nx, nz))) continue; h.over16 = .34; } else h.over16 = 1.2;   /* first a heading that is free here and ahead; failing that, one that is free ahead: over16: how many metres of what lies between here and there it may lift its feet over. Without it a horse stood for good beside a block's corner with free ground a hand's breadth behind it */
        ok = true; h.turn16 = o; if (k > 1) h.hand16 = k & 1 ? h.hand16 : -h.hand16; } } if (!ok) h.turn16 = 0; } if (h.turn16) { const c = Math.cos(h.turn16), s = Math.sin(h.turn16), x = vx * c + vz * s; vz = vz * c - vx * s; vx = x; } } const nx = cl(h.x + vx * dt, 2, SX - 3), nz = cl(h.z + vz * dt, 2, SZ - 3), y = gy(nx, nz); h.spd = v; h.ph = (h.ph + dt * v * .12) % 1;
    let ok = true; if (h.st === 'swim') { h.x = nx; h.z = nz; } else if (free(h, nx, nz, y) || h.over16 > 0 && Math.abs(y - h.y) < .6 && (h.over16 -= v * dt, true)) { h.x = nx; h.z = nz; h.y += (y - h.y) * Math.min(1, dt * 9); } else { ok = false; h.look16 = 0; }
    h.yaw += wrap(Math.atan2(-vx, -vz) - h.yaw) * Math.min(1, dt * (turn || 3.2)); return ok; }
  function apart(h, dt) { for (const o of WILD.list) { if (o === h) continue; const dx = h.x - o.x, dz = h.z - o.z, d = dx * dx + dz * dz; if (d < 3.6 && d > .001) { const l = Math.sqrt(d), k = (1.9 - l) * dt * .9 / l, x = h.x + dx * k, z = h.z + dz * k; if (Math.abs(gy(x, z) - h.y) < .6 && !coll(x, h.y + .7, z, .3, .9)) { h.x = x; h.z = z; } } } }
  function live(h, dt) {
    const d = Math.hypot(P.x - h.x, P.z - h.z);
    /* a long way from where it wants to live and nobody near to see: it goes there at a walk all the same, a few steps at a time and over whatever is between */
    if (d > 70 && h.st !== 'swim' && h.st !== 'flee' && LEAD.h !== h) { const ex = h.hx - h.x, ez = h.hz - h.z, l = Math.hypot(ex, ez); if (l > 16 && (h.hop += dt) > 5) { h.hop = 0; const k = Math.min(l - 10, 8) / l; h.x += ex * k; h.z += ez * k; h.y = gy(h.x, h.z); h.st = 'graze'; h.t = 6; } }
    if (d > V.far && h.st !== 'swim') return; if (h.lick16 > 0) h.lick16 -= dt; if (h.kick > 0) h.kick -= dt; h.t -= dt;
    if (h.st === 'swim') { /* in the water up to the withers, then up the beach on its own feet */ const ex = h.tx - h.x, ez = h.tz - h.z, l = Math.hypot(ex, ez) || 1, g = gy(h.x, h.z), deep = SEA + .9 - g; go(h, ex / l * (deep > 1.1 ? 1.15 : 1.5), ez / l * (deep > 1.1 ? 1.15 : 1.5), dt, 1.2); h.swim16 = deep > 1.15; h.y += ((deep > 1.15 ? SEA + .9 - 1.22 + Math.sin(performance.now() / 420 + h.seed * 9) * .035 : gy(h.x, h.z)) - h.y) * Math.min(1, dt * 3); if (l < 1.2 || deep < -.6 && l < 4) { h.st = 'walk'; h.swim16 = false; h.y = gy(h.x, h.z); h.t = rnd(9, 16); h.tx = h.hx; h.tz = h.hz; sound('snort', h); } return; }
    if (LEAD.h === h) { feel(h, d, dt); return; }
    if (TAME.on && TAME.h === h) return;
    feel(h, d, dt); if (h.wait16 > 0) { h.wait16 -= dt; if (h.st !== 'flee') { h.st = 'stand'; h.t = 5; h.spd = 0; h.graze += (0 - h.graze) * Math.min(1, dt * 1.6); return; } }   /* somebody else has a hand on it */
    let vx = 0, vz = 0, turn = 0; if (h.st === 'flee') { h.graze = 0; vx = h.fx * 9.6; vz = h.fz * 9.6; if (!go(h, vx, vz, dt, 4)) { const a = Math.atan2(h.fx, h.fz) + (h.seed > .5 ? 1.1 : -1.1); h.fx = Math.sin(a); h.fz = Math.cos(a); } if (h.t <= 0) { h.st = 'graze'; h.t = 4; h.wary16 = .6; if (Math.hypot(h.x - h.hx, h.z - h.hz) > 55) h.t = 12; } return; }
    const R = resting(h), mine = H.h === h && H.on;
    if (mine) h.st = 'stand';
    else if (h.eye16 && (h.st === 'graze' || h.st === 'stand' || h.st === 'walk')) { h.st = 'stand'; h.t = Math.max(h.t, 2.5); h.yaw += cl(wrap(Math.atan2(h.x - P.x, h.z - P.z) - h.yaw), -.8 * dt, .8 * dt); }
    else if (d < (R ? 3.2 : h.close > .55 ? 3 : 0) && h.wary16 > (R ? .1 : .5) && h.st !== 'off') { /* it has had enough, or you are too much for it: a few steps away */ h.st = 'off'; const a = Math.atan2(h.x - P.x, h.z - P.z) + rnd(-.5, .5); h.tx = h.x + Math.sin(a) * rnd(3, 5); h.tz = h.z + Math.cos(a) * rnd(3, 5); h.t = 4; }
    else if (h.step > 1 && !R && h.still > 3.5 && d < 15 && d > 1.7 && h.wary16 < .32 && h.st !== 'come' && h.st !== 'off') { h.st = 'come'; h.t = 12; }                   /* it knows you: it comes by itself */
    else if (h.t <= 0) { h.t = rnd(4, 11); const far = Math.hypot(h.x - h.hx, h.z - h.hz); if (far > 14 || Math.random() < .45 || steep(h)) { const a = Math.random() * 6.283, r = Math.random() * 9; h.tx = h.hx + Math.sin(a) * r; h.tz = h.hz + Math.cos(a) * r; h.st = 'walk'; h.t = Math.max(h.t, Math.min(40, far / 1.3)); } else h.st = 'graze'; }
    if (h.st === 'come') { const dx = P.x - h.x, dz = P.z - h.z, s = h.shy || (H.side || 1); let tx = P.x, tz = P.z; if (d < 1.7 || h.still < .5 || h.t <= 0) { h.st = 'stand'; h.t = 9; h.lick16 = 1.6; } else { turn = 2.2; vx = dx / d * .95; vz = dz / d * .95; } }
    else if ((h.st === 'walk' || h.st === 'off') && h.tx != null) { if (h.st === 'walk' && h.wary16 > .42 && d < 22) h.st = 'stand'; else { const ex = h.tx - h.x, ez = h.tz - h.z, l = Math.hypot(ex, ez), v = h.st === 'off' ? 1.7 : l > 25 ? 1.9 : 1.25; if (l < .7) { h.st = 'graze'; h.t = Math.max(h.t, 3); } else { vx = ex / l * v; vz = ez / l * v; } } }
    if (!go(h, vx, vz, dt, turn)) { h.st = 'graze'; h.t = 2; } if (h.pull > 0) { h.x += Math.sin(h.yaw) * .22 * dt; h.z += Math.cos(h.yaw) * .22 * dt; h.y = gy(h.x, h.z); }
    h.graze += ((h.st === 'graze' && h.wary16 < .4 && !mine ? 1 : 0) - h.graze) * Math.min(1, dt * 1.6); apart(h, dt); }
  const resting = h => h.step > 1 && h.step < 4 && !h.halter16 && !ready(h);

  /* ---------- they eat where they stand; when it is bare they go where it is green ---------- */
  let ate = -1; function graze() { const t = Math.floor(hours()); if (ate === t) return; const first = ate < 0; ate = t; if (first || typeof WEB16 === 'undefined' || !WEB16.F.built || !WILD.list.length) return; const F = WEB16.F;
    for (const h of WILD.list) { const i = WEB16.ci(h.x, h.z); if (!F.land[i]) continue; F.green[i] = Math.max(0, F.green[i] - .010); if (F.nut) F.nut[i] = Math.min(1, F.nut[i] + .006); W.eaten = (W.eaten || 0) + 1; }
    const a = WILD.list[0], i = WEB16.ci(a.hx, a.hz); if (t % 6 || F.green[i] > .30) return; let bx = 0, bz = 0, b = F.green[i] + .06; for (let k = 0; k < 8; k++) { const x = a.hx + Math.sin(k * .785) * 22, z = a.hz + Math.cos(k * .785) * 22; if (x < 8 || z < 8 || x > SX - 8 || z > SZ - 8) continue; const j = WEB16.ci(x, z), g = groundY(Math.floor(x), Math.floor(z)); if (F.land[j] && F.green[j] > b && g > SEA + 2 && world[IDX(Math.floor(x), g, Math.floor(z))] === GRASS && !(town.hall && Math.hypot(x - town.hall.cx, z - town.hall.cz) < 40)) { b = F.green[j]; bx = x; bz = z; } } if (bx) for (const h of WILD.list) if (Math.hypot(h.hx - a.hx, h.hz - a.hz) < 12) { h.hx = bx; h.hz = bz; } }

  /* ---------- your hand ---------- */
  function spot(h) { /* how far the neck is, and from which side you stand to it */
    const dx = P.x - h.x, dz = P.z - h.z, fx = -Math.sin(h.yaw), fz = -Math.cos(h.yaw), side = dx * -fz + dz * fx, along = dx * fx + dz * fz; H.dn = Math.hypot(along - .66, Math.max(0, Math.abs(side) - .10)); H.s = side >= 0 ? 1 : -1; H.see = -Math.sin(P.yaw) * (h.x + fx * .66 - P.x) - Math.cos(P.yaw) * (h.z + fz * .66 - P.z); return H.dn; }
  const rope = () => { try { return isCreative() || haveAny('rope') > 0; } catch (_) { return false; } };
  function offer() { /* what there is to do with the nearest one, if it lets you */
    if (!running || bmOn || IN.on || inMenu || P.riding || TAME.on || P.dead || LEAD.h || ACT.cur || BODY63.carry || BODY63.phase || CB.lock) return ''; let b = null, bd = V.hand; for (const h of WILD.list) { if (h.st === 'flee' || h.st === 'swim' || h.st === 'off') continue; const dx = h.x - P.x, dz = h.z - P.z; if (dx * dx + dz * dz > 9 || Math.abs(h.y - P.y) > 1.2) continue; const d = spot(h); if (d < bd && H.see > .1 && H.s * (h.shy || -H.s) < 0) { b = h; bd = d; } }
    if (!b) return ''; spot(b); H.near = b; if (b.own16) return ''; if (b.halter16 && b.step > 2) return 'rope'; if (b.tr < .34 || resting(b) || b.wary16 > .6) return ''; return b.step === 2 && b.tr >= .5 && rope() ? 'halter' : 'hand'; }
  /* the mane falls to its right: there your hand lies on the hair, a hand's breadth off the skin */
  function reachOn(h) { for (const q of h.hold16) { q.s = H.side; if (q.at === 'neck' || q.at === 'crest') q.out = H.side > 0 ? .085 : .028; } }
  /* one short step in, to where an arm reaches, turned to the neck: the last bit nobody should have to steer by hand */
  function near(h, dt) {
    const n = h.hold16[H.kind === 'halter' ? 3 : 0]; if (n.f < 0) return; const sx = Math.cos(h.yaw) * H.side, sz = -Math.sin(h.yaw) * H.side, fx = -Math.sin(h.yaw), fz = -Math.cos(h.yaw), f = -.02, x = n.p[0] + sx * V.gap + fx * f, z = n.p[2] + sz * V.gap + fz * f, dx = x - P.x, dz = z - P.z, l = Math.hypot(dx, dz), k = Math.min(1, .95 * dt / (l || 1)), nx = P.x + dx * k, nz = P.z + dz * k; if (l > .02 && !coll(nx, P.y + .5, nz, .22, 1.1)) { P.x = nx; P.z = nz; }
    const hal = H.kind === 'halter', q = h.slide16, g = hal && q[0] > 0 ? .62 : 0; if (H.held < 1.6 || hal && H.prog < .6) { const e = Math.min(1, dt * 3.2), tx = n.p[0] + fx * (f + .10) + q[1] * g, tz = n.p[2] + fz * (f + .10) + q[3] * g; P.yaw += wrap(Math.atan2(P.x - tx, P.z - tz) - P.yaw) * e; P.pitch += (cl(Math.atan2(n.p[1] + .07 + q[2] * g - P.y - P.eye, Math.hypot(n.p[0] - P.x, n.p[2] - P.z)) + V.look[H.kind === 'halter' ? 1 : 0], -.75, .3) - P.pitch) * e; } }
  function handOff() { if (H.on && H.h) { H.h.pull = 0; } H.on = false; H.held = 0; }
  function handTick(dt) {
    H.can = H.on ? H.can : offer(); const press = H.touch || !!keys.KeyF || PAD.on && typeof BODYPAD16 !== 'undefined' && !!BODYPAD16.raw[7] && BODYPAD16.world(), down = press && !H.was; H.was = press; H.k += ((H.on ? 1 : 0) - H.k) * Math.min(1, dt * (H.on ? 4 : 7)); if (H.h && H.kind === 'halter') { const h = H.h, q = h.slide16; if (h.halter16 && H.prog < .44 && h !== LEAD.h) { q[4] = (1 - ss(H.k)) * .42; if (!H.on && H.k < .06) { h.halter16 = false; h.lead16 = null; q[0] = q[4] = 0; } } else q[0] = q[4] = 0; }
    if (!H.on) { if (down && H.can === 'rope') take(H.near); else if (down && (H.can === 'hand' || H.can === 'halter')) { if (H.h !== H.near || H.kind !== H.can) { H.prog = H.near.halter16 ? .5 : 0; H.good = 0; } H.h = H.near; H.kind = H.can; H.side = H.s; H.on = true; H.held = 0; H.ask = 0; H.asks = rnd(2.2, 3.8); H.late = 0; P.vx = P.vz = 0; reachOn(H.h); } else if (H.h && H.k < .02) { H.h = null; } return; }
    if (Math.hypot(inp.mx || 0, inp.mz || 0) > .55 && H.held > .4) { handOff(); return; }   /* you walk away */
    const h = H.h; near(h, dt); spot(h); if (H.dn > V.hand + .35 || h.st === 'flee' || !WILD.list.includes(h)) { handOff(); return; } H.held += dt; H.t += dt; H.stroke += dt * (H.ask > 0 ? .4 : 1); h.st = 'stand'; h.t = 5;
    if (H.kind === 'halter') { h.halter16 = true; h.lead16 = LEAD.hand; const k = h.slide16[0]; h.slide16[0] = 1 - ss((H.prog - .06) / .38); if (k > 0 && !(h.slide16[0] > 0)) tick18(.25); }
    if (!press) { /* let go. At the right moment it is worth more than all the stroking */
      if (H.ask > .1) { H.good++; h.tr = Math.min(1, h.tr + .05); h.wary16 = Math.max(0, h.wary16 - .30); h.lick16 = 2.2; sound('blow', h); } h.pull = 0; H.on = false; if (H.kind === 'halter' && !(H.good >= 3 && H.prog >= 1) && H.prog >= .44) h.lead16 = null; finish(h); return; }
    if (H.ask > 0) { H.ask += dt; const long = H.kind === 'halter' ? 1.0 : 1.15; h.pull = .2; h.wary16 = Math.min(1, h.wary16 + dt * (H.kind === 'halter' ? .42 : .36)); if (H.ask > long + .35) { /* you held on: it takes itself away */ h.tr = Math.max(h.step === 1 ? .30 : .44, h.tr - .05); H.prog = Math.max(0, H.prog - .3); h.pull = 0; if (H.kind === 'halter') { h.halter16 = false; h.lead16 = null; if (PAD.on) try { rumble(.9, .3, 160); } catch (_) {} try { damagePlayer(2, 'rope'); } catch (_) {} } H.on = false; h.wary16 = Math.max(h.wary16, .62); h.st = 'off'; const a = Math.atan2(h.x - P.x, h.z - P.z); h.tx = h.x + Math.sin(a) * 4; h.tz = h.z + Math.cos(a) * 4; h.t = 4; sound('snort', h); } return; }
    h.pull = 0; h.wary16 = Math.max(0, h.wary16 - dt * .05); H.prog = Math.min(1, H.prog + dt / (H.kind === 'halter' ? 9 : 8)); H.asks -= dt; if (PAD.on && (H.beat = (H.beat || 0) - dt) < 0) { H.beat = 1.15; try { rumble(.05, .10, 60); } catch (_) {} }
    if (H.asks <= 0) { H.ask = .001; H.asks = rnd(2.4, 4.2) + h.tr * 1.2; if (PAD.on) try { rumble(.35, .2, 90); } catch (_) {} } }
  function finish(h) { if (H.good < 3 || H.prog < 1) return; H.good = 0; H.prog = 0; if (H.kind === 'hand') { if (h.step === 1) { h.step = 2; h.tr = Math.max(h.tr, .44); h.next = hours() + V.rest; h.t = 0; toastOnce(h, 'hand'); } }
    else { if (!isCreative()) takeItem('rope', 1); h.halter16 = true; h.step = 3; h.tr = Math.max(h.tr, .70); tick18(.6); seen(h, 'halter'); take(h); } }
  const tick18 = v => { if (PAD.on) try { rumble(v * .5, v, 70); } catch (_) {} };
  function toastOnce() {}

  /* ---------- on the rope ---------- */
  function take(h) { LEAD.h = h; h.lead16 = LEAD.hand; LEAD.taut = 0; h.led16 = true; h.st = 'led'; if (H.h === h) handOff(); }
  function drop() { const h = LEAD.h; if (!h) return; LEAD.h = null; h.lead16 = null; h.led16 = false; if (h.st === 'led') { h.st = 'graze'; h.t = 6; h.hx = h.x; h.hz = h.z; } }
  function leadTick(dt) {
    const h = LEAD.h; if (!h) return; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), q = LEAD.hand; q[0] = P.x + fx * .30 - fz * .22; q[1] = P.y + P.eye - .56; q[2] = P.z + fz * .30 + fx * .22; q[3] = LEAD.len;
    const dx = P.x - h.x, dz = P.z - h.z, d = Math.hypot(dx, dz); if (d > 9 || P.riding || TAME.on || P.dead || IN.on || h.downT > 0) { drop(); return; } if (h !== myHorse && !WILD.list.includes(h)) { drop(); return; }
    const v = Math.hypot(P.vx || 0, P.vz || 0), mine = h === myHorse; h.wary16 = h.wary16 ?? 0; if (!(h.balk > 0)) { const want = 1.75, e = d - want; if (e > .25 || h.spd > .1 && e > .02) { const s = Math.min(3.3, .5 + e * 1.8 + (e > .5 ? v * .55 : 0)), X = h.x, Z = h.z; if (!go(h, dx / d * s, dz / d * s, dt, 4.2)) h.balk = .8; else if (h.wary16 < .55) h.led = (h.led || 0) + Math.hypot(h.x - X, h.z - Z); } else { h.spd = 0; } } else { h.balk -= dt; h.spd = 0; }
    if (d > LEAD.len - .25) { /* taut: it feels you hang on it, and so do you */ LEAD.taut += dt; const k = (d - LEAD.len + .25) / d * Math.min(1, dt * 8); P.x -= dx * k; P.z -= dz * k; if (!mine) { h.wary16 = Math.min(1, h.wary16 + dt * (.16 + Math.max(0, v - 2.5) * .10)); if (LEAD.taut > .5 && !(h.balk > 0) && Math.random() < dt * .5) h.balk = rnd(.6, 1.4); } } else LEAD.taut = 0;
    if (!mine) { if (P.sprint && v > 4.5) h.wary16 = Math.min(1, h.wary16 + dt * .16); h.wary16 = Math.max(0, h.wary16 - dt * .05); h.fear16 = cl((h.wary16 - .5) * 1.2, 0, .6); if (h.wary16 >= 1) { h.led = Math.max(0, h.led - 12); LEAD.h = null; h.lead16 = null; h.led16 = false; h.st = 'graze'; bolt(h); tick18(1); return; } h.tr = Math.max(h.tr, .70 + .18 * Math.min(1, h.led / V.need)); if (h.led >= V.need) own(h); } }
  /* it is yours: it stands, it leads, it has never carried anybody */
  function own(h) {
    const i = WILD.list.indexOf(h); if (i >= 0) WILD.list.splice(i, 1); if (myHorse) keep(myHorse); const name = h.name || HORSE_NAMES[(Math.random() * HORSE_NAMES.length) | 0];
    const n = myHorse = { breed: h.breed, name, x: h.x, y: h.y, z: h.z, yaw: h.yaw, coat: h.coat, seed: h.seed, sock: h.sock, sex: h.sex, bond: .04, stam: 100, hp: 100, hunger: 70, dirt: .4, anim: 0, mv: 0, called: false, wild: 1, saddled: false, bridled: false, halter16: true, green16: 1, id16: h.id || 0, shy16: h.shy || 0 }; dress(n); n.tr = h.tr;
    const G = typeof HORSE16 !== 'undefined' && HORSE16.move ? HORSE16.move(h, n) : null; if (LEAD.h === h) { LEAD.h = n; n.lead16 = LEAD.hand; n.led16 = true; n.led = 0; } W.caught++; try { syncHorseBtn(); } catch (_) {}
    toast('tamed', name + ' walks with you. ' + (h.sex === 'f' ? 'She' : 'He') + ' has never carried you.', 4200);
    if (story()) { try { campaignEvent70('horse16', name + ' was caught on the upper grass and led down.', 0); } catch (_) {} const o = person('Oren Clay'); if (o) { try { addFriend(o, 2); remember68(o, 'horse16-' + (h.id || W.caught), 'One horse less on the upper grass. The newcomer led it down on a rope.', playerDNA().uid); } catch (_) {} } } try { saveGame(false); } catch (_) {} }
  function dress(n) { for (const [k, v] of [['wary16', 0], ['hold16', POINTS()], ['lead16', null], ['lick16', 0], ['fear16', 0], ['led16', false], ['led', 0], ['balk', 0], ['spd', 0], ['ph', 0], ['slip', 0], ['look16', 0], ['turn16', 0], ['hand16', 1], ['slide16', new Float64Array(5)]]) quiet(n, k, v); return n; }
  /* one you are not riding today. With a stable it goes there; without one it stands where you left it, and you can change over to it */
  function keep(h) { const stable = props.some(p => p.tid === 'stable' || p.tid === 'horsestall' || shopKindIs(p)); if (STB.list.length >= 3) { h.st = 'graze'; WILD.list.push(Object.assign(make({ id: h.id16, name: h.name, sex: h.sex, coat: 'bay', breed: h.breed, seed: h.seed, tr: .9, step: 3, halter16: true, led: 0 }, h.x, h.z, h.x, h.z), { coat: h.coat })); return; } h.out16 = !stable; STB.list.push(h); if (stable) toast('stb', h.name + ' has gone to the stable.', 3000); }
  const shopKindIs = p => { try { return shopKind(p) === 'stable'; } catch (_) { return false; } };
  const KEPT = []; function kept() { KEPT.length = 0; for (const h of STB.list) if (h.out16) KEPT.push(h); return KEPT; }
  function swap(h) { const i = STB.list.indexOf(h); if (i < 0) return; if (LEAD.h) drop(); STB.list.splice(i, 1); if (myHorse) { myHorse.out16 = true; STB.list.push(myHorse); } h.out16 = false; myHorse = h; dress(h); try { syncHorseBtn(); } catch (_) {} }
  { const was = drawRigs; drawRigs = function () { const r = was.apply(this, arguments); try { for (const h of STB.list) { if (!h.out16) continue; const dx = h.x - camEx, dz = h.z - camEz; if (dx * dx + dz * dz > 16000) continue; const v = hput16(hview16(h), h.x, h.y, h.z, h.yaw, h.coat, h.seed ?? .7); v.breed16 = h.breed; v.sock = h.sock; v.dirt = h.dirt; v.saddle = horseSaddled16(h); v.bridle = h.bridled ?? v.saddle; v.reins16 = 1; v.halter = h.halter16; v.graze = Math.sin(performance.now() / 8000 + (h.seed || 0) * 9) > -.1 ? 1 : 0; drawHorse(v); } } catch (e) { bad(e, 'kept'); } return r; }; }

  /* ---------- the first ride, and riding bareback ---------- */
  /* is there no room for her head and neck that way */
  function shut(h, yaw) { const x = h.x - Math.sin(yaw) * 1.45, z = h.z - Math.cos(yaw) * 1.45; return coll(x, h.y + .9, z, .45, 1); }
  function first() { const h = myHorse, t = h.tr ?? .85; LEAD.h && drop(); TAME.on = true; TAME.h = h; TAME.t = 0; TAME.ok = 0; TAME.fail = 0; TAME.dir = null; TAME.dirT = 1.1; TAME.sx = TAME.sz = TAME.away = 0; TAME.need16 = 3 + (h.nerve16 || 0); P.x = h.x; P.z = h.z; P.y = h.y; P.yaw = h.yaw; P.eye = HORSE16.eye(h); P.vx = P.vz = 0; cbMsg('Lean against it. Stay on', 'master'); }
  { const was = mount; mount = function () { if (myHorse && myHorse.green16 && !TAME.on) { if (hours() < (myHorse.next16 || 0)) { toast('mount', myHorse.name + ' won’t stand for you yet.', 2200); return; } first(); return; } if (LEAD.h) drop(); const r = was.apply(this, arguments); if (myHorse && P.riding) { if (!Object.getOwnPropertyDescriptor(myHorse, 'hold16')) dress(myHorse); myHorse.slip = 0; } return r; }; }
  { const was = tameWin; tameWin = function (h) { if (h !== myHorse) return was.apply(this, arguments); TAME.on = false; h.green16 = 0; h.bond = Math.min(1, h.bond + .08); h.lick16 = 2.5; sound('blow', h); mount(); cbMsg(h.name + ' carries you', 'master'); try { saveGame(false); } catch (_) {} const b = person('Bram Vale'); if (b && Math.hypot(b.x - P.x, b.z - P.z) < 16) npcSay(b, 'Look at that. My father said it would look like that.', 4200); }; }
  { const was = tameLose; tameLose = function (h) { if (h !== myHorse) return was.apply(this, arguments); TAME.on = false; P.eye = HSC * 1.62; P.vy = 5 * launchScale1145; const c = Math.cos(h.yaw), s = Math.sin(h.yaw), d = TAME.dir === 'left' ? 1 : -1; P.x += c * d * 1.1; P.z -= s * d * 1.1; try { damagePlayer(7, 'fall'); } catch (_) {} h.bond = Math.max(0, h.bond - .01); h.next16 = hours() + .5; h.run16 = 2.6; h.rearT = 0; sound('neigh', h); if (PAD.on) try { rumble(1, 1, 260); } catch (_) {} }; }
  function rideTick(dt) { const h = myHorse; if (!h) return; if (h.lick16 > 0) h.lick16 -= dt;
    if (TAME.on && TAME.h === h) { /* it goes round under you while it bucks */ let v = TAME.bk * 2.6 + .5; if (shut(h, h.yaw)) { /* a tree or a wall before her face: she backs off it and swings to the side that is free */ if (!TAME.away) TAME.away = shut(h, h.yaw + .8) && !shut(h, h.yaw - .8) ? -1 : 1; h.yaw += TAME.away * dt * 2.4; v = -1.4; } else { TAME.away = 0; h.yaw += Math.sin(TAME.t * 1.3) * dt * .9; } const x = h.x - Math.sin(h.yaw) * v * dt, z = h.z - Math.cos(h.yaw) * v * dt, y = gy(x, z); if (y > SEA + .8 && Math.abs(y - h.y) < 1 && !coll(x, y + .7, z, .6, 1.4)) { h.x = x; h.z = z; h.y += (y - h.y) * Math.min(1, dt * 9); } /* where she throws you is where you slide, and your eyes with you: off to a side, or down her neck. That is all that says which way to lean */ const e = Math.min(1, dt * 7), t = TAME.dir; TAME.sx = (TAME.sx || 0) + ((t === 'left' ? -1 : t === 'right' ? 1 : 0) - (TAME.sx || 0)) * e; TAME.sz = (TAME.sz || 0) + ((t === 'fwd' ? 1 : 0) - (TAME.sz || 0)) * e; const cy = Math.cos(h.yaw), sy = Math.sin(h.yaw);
      P.x += cy * TAME.sx * V.slide[0] - sy * TAME.sz * V.slide[1]; P.z += -sy * TAME.sx * V.slide[0] - cy * TAME.sz * V.slide[1]; P.yaw += wrap(h.yaw - TAME.sx * V.slide[2] - P.yaw) * Math.min(1, dt * 7); P.pitch += (-.42 - .14 * TAME.bk - V.slide[3] * TAME.sz - P.pitch) * Math.min(1, dt * 6); P.y = h.y; const q = HORSE16.seatOf(h); if (q) P.eye += (q[1] - h.y + .78 * HSC - V.lean - P.eye) * Math.min(1, dt * 14); return; }   /* its head goes down between its knees, and your eyes go with it */
    if (h.run16 > 0) { h.run16 -= dt; go(h, -Math.sin(h.yaw) * 7, -Math.cos(h.yaw) * 7, dt, 1); h.mv = 1; return; }
    if (!P.riding || horseSaddled16(h) || isCreative()) { h.slip = 0; W.py = P.yaw; return; } /* bareback: nothing to hold you but your knees */
    const v = Math.hypot(P.vx || 0, P.vz || 0), w = Math.abs(wrap(P.yaw - (W.py ?? P.yaw))) / Math.max(dt, .001); W.py = P.yaw; const gal = P.sprint && v > 6; if (gal) h.stam = Math.max(0, h.stam - 3.5 * dt); h.slip = cl((h.slip || 0) + (gal && w > 1.5 ? (w - 1.5) * .55 * (1.2 - h.bond * .6) : -.5) * dt, 0, 1.01); if (h.slip > .45 && PAD.on && (W.rb = (W.rb || 0) - dt) < 0) { W.rb = .25; try { rumble(h.slip * .6, .2, 90); } catch (_) {} }
    if (h.slip >= 1) { h.slip = 0; h.stam = Math.max(0, h.stam - 10); dismount(); P.vy = 4 * launchScale1145; try { damagePlayer(6, 'fall'); } catch (_) {} sound('snort', h); } }
  { const was = horseGallop; horseGallop = function () { const v = was.apply(this, arguments); return myHorse && !horseSaddled16(myHorse) ? v * .86 : v; }; }

  /* where your eyes are on a horse, any horse: over the seat, wherever that is.
     When she rears it goes half a metre back and a hand up, and her neck comes up through the place where it was. And eyes in a branch or a bush are pushed up to 1.4 m ahead along the look, out of the leaves (025, for someone on foot): on a horse that is the inside of her head, and it happened under every tree. A rider rides through the leaves. */
  { const was = cameraSolve104; cameraSolve104 = function (mode) { const h = myHorse;
      if (mode === 'cine' || !h || !(P.riding || TAME.on && TAME.h === h) || !V.on || CAMERA63.active || bmOn || IN.on || inMenu || CAS.on || MSC104.active) return was.apply(this, arguments);
      const q = HORSE16.seatOf(h), w = q ? Math.min(1, q[7] * 6) : 0; if (w > 0) { camEx += Math.sin(h.yaw) * q[5] * w; camEz += Math.cos(h.yaw) * q[5] * w; if (!TAME.on) camEy += q[6] * w; }
      CAM104.x = camEx; CAM104.y = camEy; CAM104.z = camEz; CAM104.mode = 'saddle'; return null; }; }

  /* ---------- who sees whose hands ---------- */
  const TELLS = { halter: 'My brother-in-law ties that knot. He drives mules.', girth: 'Look at him with that strap. You’d think he’d done it for wages.', saddle: 'A Lerma, sewing leather. My mother won’t believe it.' };
  function seen(h, what) { if (!story() || era() > 1) return false; const b = person('Bram Vale'), knows = !!(W.folk && W.folk.mules); if (b && Math.hypot(b.x - P.x, b.z - P.z) < (knows ? 22 : 7)) { if (!W.said['tie-' + what]) { W.said['tie-' + what] = 1; npcSay(b, knows ? 'I showed him that one.' : what === 'halter' ? 'Cabestro. That is the word. Let me say I tied it.' : 'Cincha. Give it here. A man like you has a boy for that.', 4400); } return false; }
    let who = null; try { for (const e of witnessesAt(P.x, P.z)) { if (e.v.native63 || (e.v.age ?? 30) < 14 || e.v.captive) continue; who = e; if (e.v.arrival112) break; } } catch (_) {} if (!who) return false; W.doubt++; const gil = who.v.name === 'Gil'; npcSay(who, gil ? 'You tied that like a muleteer. Don Álvaro had a boy for it.' : TELLS[what], 4400); try { remember68(who, 'hands16', 'I saw him tie a ' + what + ' himself, quick, without looking. A gentleman has somebody for that.', playerDNA().uid); campaignEvent70('hands16', who.v.name + ' saw Don Álvaro tie a ' + what + ' like a muleteer.', uid68(who)); } catch (_) {} return true; }

  /* ---------- sounds: air through a big nose ---------- */
  function sound(k, h) { const d = Math.hypot(h.x - P.x, h.z - P.z), v = cl(1 - d / 40, 0, 1); if (v <= 0) return; try { const g = fxPos(h.x, h.y + 1.5, h.z), o = g.g, p = g.p;
    if (k === 'neigh') { SFX.neigh && SFX.neigh(); } else if (k === 'squeal') { fxO({ f: 900, f2: 520, type: 'sawtooth', v: .08 * v, d: .35, g: o, p }); fxN({ t: 'bandpass', f: 1600, f2: 700, q: 2, v: .12 * v, d: .3, g: o, p }); }
    else if (k === 'snort') { fxN({ t: 'bandpass', f: 900, f2: 260, q: .8, v: .26 * v, d: .42, a: .02, g: o, p }); fxN({ t: 'lowpass', f: 240, f2: 90, v: .16 * v, d: .38, a: .03, g: o, p }); }
    else { for (let i = 0; i < 5; i++) fxN({ t: 'lowpass', f: 420, f2: 180, v: .10 * v * (1 - i * .13), d: .085, dl: i * .075, g: o, p }); } } catch (_) {} }

  /* ---------- the game's own places for it ---------- */
  /* 010 and the town's own clock (002 extraTick) both call wildTick, so in a town everything in it went at double speed: it answers nothing now, and the band is thought about once a step, here */
  wildTick = function () {};
  let h0 = 0; function tick(d) { const dt = typeof d === 'number' && d < 1 ? d : .016; if (!running || !V.on) return; try { if (!town.hall && ((h0 += dt) < 5 || story())) return; if ((slow -= dt) < 0) { slow = .5; const e = story() ? era() : 9; if (WILD.seed !== SEED || (W.era ?? e) !== e && e > 1) wildSpawn(); else W.era = e; if (e < 2 && !W.five) old(); } if (SEEK.on) seekStep(); for (let i = 0; i < WILD.list.length; i++) live(WILD.list[i], dt); graze(); handTick(dt); leadTick(dt); rideTick(dt); tameUI(); } catch (e) { bad(e, 'tick'); } }
  HH.on('vibeTick:before', tick, { id: 'tick@wild16', owner: 'claudeB' });
  /* a save from before today whose first ship has already landed gets them on the grass */
  let slow = 0; function old() { const c = city112(); if (!c || !c.has('land:ship1')) return; W.five = 1; W.born = dayCount; WILD.seed = SEED; WILD.list.length = 0; HORSE16.load(); seek((x, z) => { for (let i = 0; i < 5; i++) WILD.list.push(make(FIVE[i], x + rnd(-6, 6), z + rnd(-6, 6), x, z)); }); }
  nearWild = function (r) { const h = LEAD.h || H.can === 'rope' && H.near || null; return h && Math.hypot(h.x - P.x, h.z - P.z) < Math.max(r, 5) ? h : null; };
  tameAct = function (h) { if (LEAD.h) drop(); else if (h.halter16) take(h); };
  { const was = horseBtn; horseBtn = function () { if (LEAD.h) { drop(); return; } if (!P.riding && !TAME.on) { const k = kept(); for (const h of k) if (Math.hypot(h.x - P.x, h.z - P.z) < 2.6 && !(myHorse && Math.hypot(myHorse.x - P.x, myHorse.z - P.z) < 2.6)) { swap(h); return; } } return was.apply(this, arguments); }; }
  /* your own horse, and you in front of it with nobody nearer. Y asked first what could be done at this spot (tracks, a fire), and on the island there is always something, so with a pad nobody got on */
  function mine(c) { const h = myHorse; if (!h || h.dead || h.downT > 0 || P.riding || TAME.on || LEAD.h || L_()) return null; if (c && !c.plain && !(c.rows && c.rows[0] && c.rows[0][2] === 'use')) return null;
    const x = h.x - P.x, z = h.z - P.z, d = Math.hypot(x, z); if (d > 2.4 || Math.abs(h.y - P.y) > 1.6 || -Math.sin(P.yaw) * x - Math.cos(P.yaw) * z < -.3) return null; const o = tgtEnt; return o && o.v && !o.dead && Math.hypot(o.x - P.x, o.z - P.z) < d + .6 ? null : h; }
  const L_ = () => !!(HH.saddle16 && HH.saddle16.L.carry);   /* both arms full */
  { const was = interact111; interact111 = function (L, focusV) { if (!P.riding && !(focusV && L && L.v)) { if (LEAD.h) { const o = tgtEnt; if (!(o && o.v && !o.dead && Math.hypot(o.x - P.x, o.z - P.z) < 2.4)) { drop(); return; } } else for (const h of kept()) if (Math.hypot(h.x - P.x, h.z - P.z) < 2.4) { horseBtn(); return; } const c = promptContext70(); if (mine(c && c.rows && c.rows[1] && c.rows[1][2] === 'w16' ? null : c)) { horseBtn(); return; } } return was.apply(this, arguments); }; }
  const ROWS = { own: [[3, 'Get on', 'w16']], hand: [[2, '']], halter: [[2, '']], rope: [[3, 'Take the rope', 'w16']], lead: [[3, 'Let go of the rope', 'w16']] }, CTX = { title: '', rows: null };
  { const was = promptContext70; promptContext70 = function () { const c = was.apply(this, arguments); if (running && !bmOn && !IN.on && !inMenu) { const m = !H.can && mine(c); if (m) { CTX.title = m.name; ROWS.own[0][1] = m.green16 ? 'Get on. Nobody has yet' : 'Get on · twice to look after ' + (m.sex === 'm' ? 'him' : 'her'); CTX.rows = ROWS.own; CTX.plain = true; return CTX; } } CTX.plain = false; if (c && !c.plain || !running || bmOn || IN.on || inMenu) return c; if (LEAD.h) { CTX.title = LEAD.h.name || ''; CTX.rows = ROWS.lead; return CTX; } const k = H.can; if (!k || !H.near) return c; CTX.title = H.near.name || ''; if (k === 'hand') ROWS.hand[0][1] = 'Hold · a hand on ' + his(H.near) + ' neck'; if (k === 'halter') ROWS.halter[0][1] = 'Hold · put the halter on'; CTX.rows = ROWS[k]; return CTX; }; }
  { const was = promptRun70; promptRun70 = function (k) { if (k === 'w16') { if (LEAD.h) drop(); else if (mine(null)) horseBtn(); else if (H.near && H.near.halter16) take(H.near); return true; } return was.apply(this, arguments); }; }
  /* with a neck under it the right trigger is a hand and not a fist */
  { const was = padGet; padGet = function () { const g = was.apply(this, arguments); if ((H.on || H.can) && typeof BODYPAD16 !== 'undefined' && BODYPAD16.ST.on && g && g.buttons) for (const i of [2, 7]) { const b = g.buttons[i]; if (b && b.pressed) { try { b.pressed = b.touched = false; b.value = 0; } catch (_) {} } } return g; }; }
  tameUI = function () { let b = document.getElementById('bTame'); if (!b) { b = document.createElement('button'); b.id = 'bTame'; b.className = 'hbtn round hidden'; document.getElementById('hud').appendChild(b); const up = () => { H.touch = false; }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audioInit(); if (LEAD.h || H.can === 'rope') { horseBtn(); return; } H.touch = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, up); }
    const t = LEAD.h ? 'LET GO' : H.can === 'rope' ? 'ROPE' : H.can === 'halter' ? 'HALTER' : H.can === 'hand' ? 'HAND' : ''; if (b._t !== t) { b._t = t; b.classList.toggle('hidden', !t); if (t) b.textContent = t; } };
  /* the care panel: lead it */
  { const was = openCare; openCare = function () { const r = was.apply(this, arguments); try { const h = myHorse, p = scr.querySelector('.panel .small'); if (h && p && h.halter16 && !(h.downT > 0)) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Lead on the rope'; b.onclick = e => { e.stopPropagation(); closePanel(); take(h); }; p.parentNode.insertBefore(b, p); } } catch (e) { bad(e, 'care'); } return r; }; }

  /* ---------- your hands, from your own eyes ---------- */
  const O = { real: true, hand: 'flat', roll: 0, rollL: 0, rollR: -.5, out: .15, wrist: -.35, clear: false, back: .04, low: .17 }, A = new Float64Array(3), B = new Float64Array(3), R0 = new Float64Array(3), R1 = new Float64Array(3), L0 = new Float64Array(3);
  function rest(v, s) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); v[0] = P.x + fx * .22 - fz * .24 * s; v[1] = P.y + P.eye - .68; v[2] = P.z + fz * .22 + fx * .24 * s; }
  const mix = (o, a, b, k) => { for (let i = 0; i < 3; i++) o[i] = a[i] + (b[i] - a[i]) * k; };
  function hands(L) {
    rest(R0, 1); rest(L0, -1); const h = H.h; if (LEAD.h && !(H.k > .02)) { const q = LEAD.hand; O.hand = 'grip'; O.rollR = .2; O.wrist = .1; O.out = .1; HH.lift16.arms(L0[0], L0[1], L0[2], q[0], q[1], q[2], L, O); return; }
    if (!h || !h.hold16) return; const n = h.hold16[0], s = h.hold16[1], no = h.hold16[2], ch = h.hold16[3], k = ss(H.k); if (n.f < 0) return;
    if (H.kind === 'halter') { const q = h.slide16, w = ss((H.prog - .45) / .25) * (1 - ss((H.prog - .9) / .1) * .3), t = Math.sin(H.stroke * 1.6) * .02 * w, sx = Math.cos(h.yaw) * H.side, sz = -Math.sin(h.yaw) * H.side; mix(A, no.p, ch.p, .30); mix(B, no.p, ch.p, .10); for (let i = 0; i < 3; i++) { A[i] += q[1 + i] * (q[0] > 0 ? 1 : 0); B[i] += q[1 + i] * (q[0] > 0 ? 1 : 0); } A[1] += .045; B[1] -= .055; B[0] += sx * .04; B[2] += sz * .04; /* then both under the chin, one holding, one tying */ mix(R1, no.p, ch.p, .55); R1[1] -= .09; mix(A, A, R1, w); A[1] += t; R1[1] -= .05; R1[0] += sx * .05; R1[2] += sz * .05; mix(B, B, R1, w); B[1] -= t; O.hand = 'pinch'; O.rollR = V.tie[0]; O.rollL = -V.tie[0]; O.wrist = V.tie[1]; O.out = V.tie[2]; mix(A, R0, A, k); mix(B, L0, B, k); HH.lift16.arms(B[0], B[1], B[2], A[0], A[1], A[2], L, O); LEAD.hand[0] = B[0]; LEAD.hand[1] = B[1]; LEAD.hand[2] = B[2]; LEAD.hand[3] = .75; return; }
    /* down the neck with the hair, off, and back to the top */ const c = (H.stroke * .42) % 1, down = ss(c / .68), back = ss((c - .68) / .32), u = down * (1 - back); mix(B, h.hold16[4].p, n.p, .42); mix(A, n.p, s.p, .20); mix(A, B, A, u); const lift = .05 * Math.sin(back * 3.1416) * (c > .68 ? 1 : 0), sx = Math.cos(h.yaw) * H.side, sz = -Math.sin(h.yaw) * H.side; A[0] += sx * lift; A[2] += sz * lift; mix(A, R0, A, k); O.hand = 'flat'; O.rollR = V.arm[0]; O.rollL = 0; O.wrist = V.arm[1]; O.out = V.arm[2]; HH.lift16.arms(L0[0], L0[1], L0[2], A[0], A[1], A[2], L, O); }
  /* no saddle: both hands in the mane, in front of the withers, one before the other */
  const bare = () => { const h = myHorse; return h && (TAME.on && TAME.h === h || P.riding && !horseSaddled16(h)) ? h : null; };
  function maneHands(h, L) { const q = h.hold16; if (!q || !q[6] || q[5].f < 0) return; mix(A, q[5].p, q[4].p, V.mane[0]); mix(B, q[6].p, q[7].p, V.mane[1]); const b = TAME.on ? TAME.bk * .03 : 0; A[1] += V.mane[2] + b; B[1] += V.mane[2] + b; O.back = V.mane[6]; O.low = V.mane[7]; O.lean = V.mane[8]; O.hand = 'grip'; O.rollR = V.mane[3]; O.rollL = -V.mane[3]; O.wrist = V.mane[4]; O.out = V.mane[5]; HH.lift16.arms(B[0], B[1], B[2], A[0], A[1], A[2], L, O); O.back = .04; O.low = .17; O.lean = 0; }
  /* a saddle: both hands low over the bow with the reins in them. They give when she stretches out, come back when you slow her, and go to the side you turn to.
     hreins16 (010) says where the reins end, for every rider; for you they end where your hands are */
  const RN = { f: 0, s: 0, t: 0 };
  { const was = hreins16; hreins16 = function (v, yaw) { was.apply(this, arguments); const q = v.reins16; if (!q || !P.riding || v.who !== myHorse) return; const t = performance.now() / 1000, dt = cl(t - RN.t, 0, .1), e = 1 - Math.exp(-6 * dt), sp = Math.hypot(P.vx || 0, P.vz || 0); RN.t = t; RN.f += (cl(sp / 12, 0, 1) * .07 - (inp.mz < -.2 ? .09 : 0) - RN.f) * e; RN.s += (cl(inp.mx || 0, -1, 1) * .06 - RN.s) * e;
    const a = V.rein[0] - .34 + RN.f, c = Math.cos(yaw), n = Math.sin(yaw); q[0] += -n * a + c * RN.s; q[1] += V.rein[1] - .24; q[2] += -c * a - n * RN.s; q[3] = V.rein[2]; q[4] = V.rein[9]; }; }
  function reinHands(h, L) { const v = hview16(h), q = v && v.reins16; if (!q || q === 1) return false; const y = Math.cos(P.yaw), z = -Math.sin(P.yaw), c = y * q[3], n = z * q[3], fx = z * .03, fz = -y * .03; /* the rein ends in the palm, not at the knuckles */ A[0] = q[0] + c + fx; A[1] = q[1]; A[2] = q[2] + n + fz; B[0] = q[0] - c + fx; B[1] = q[1]; B[2] = q[2] - n + fz; O.back = V.rein[6]; O.low = V.rein[7]; O.lean = V.rein[8]; O.hand = 'grip'; O.rollR = V.rein[3]; O.rollL = -V.rein[3]; O.wrist = V.rein[4]; O.out = V.rein[5]; HH.lift16.arms(B[0], B[1], B[2], A[0], A[1], A[2], L, O); O.back = .04; O.low = .17; O.lean = 0; return true; }
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { if (!(running && P.riding && CB.holster && !TAME.on && !bmOn && !IN.on && !BODY63.carry && !CINE69.scene && S.viewmodel !== false && !V.err && !thirdPerson63() && myHorse && horseSaddled16(myHorse)) || typeof L116 !== 'undefined' && L116.refl) return was.apply(this, arguments); try { if (reinHands(myHorse, HH.lift16.lit(sk, amb, fogCol))) return; } catch (e) { bad(e, 'reins'); restoreProgE(); } return was.apply(this, arguments); }; }
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { const h = running && !bmOn && !IN.on && !BODY63.carry && !CINE69.scene && S.viewmodel !== false && !thirdPerson63() && (CB.holster || TAME.on) ? bare() : null; if (!h || !Object.getOwnPropertyDescriptor(h, 'hold16') || V.err) return was.apply(this, arguments); try { if (typeof L116 !== 'undefined' && L116.refl) return; maneHands(h, HH.lift16.lit(sk, amb, fogCol)); } catch (e) { bad(e, 'mane'); restoreProgE(); } }; }
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { if (!running || !(H.k > .02 && H.h || LEAD.h) || bmOn || IN.on || P.riding || thirdPerson63() || S.viewmodel === false || BODY63.carry || CINE69.scene) return was.apply(this, arguments); try { if (typeof L116 !== 'undefined' && L116.refl) return; hands(HH.lift16.lit(sk, amb, fogCol)); } catch (e) { bad(e, 'hands'); restoreProgE(); } }; }
  { const was = playerPose63; playerPose63 = function () { const o = was.apply(this, arguments); if ((H.on || LEAD.h) && !o.fight && !o.carry63) { o.work = true; o.act = { u: 'i_smooth', uw: H.on ? H.k : .5, ut: H.stroke, ud: 999, v: 0 }; } return o; }; }

  /* ---------- kept ---------- */
  const R3 = v => +(+v).toFixed(3);
  HH.on('extSave:filter', d => { try { if (d) { d.wild16 = { ...W, py: undefined, herd: WILD.list.map(h => ({ id: h.id, name: h.name, sex: h.sex, shy: h.shy, nerve: h.nerve, breed: h.breed, coat: h.coat, sock: h.sock, seed: h.seed, x: R3(h.x), z: R3(h.z), hx: R3(h.hx), hz: R3(h.hz), tr: R3(h.tr), step: h.step, next: R3(h.next), led: R3(h.led || 0), halter16: !!h.halter16, own16: h.own16, swim: h.st === 'swim' ? 1 : 0 })) }; } } catch (e) { bad(e, 'save'); } return d; }, { id: 'wild16/save', owner: 'claudeB' });
  HH.on('extLoad:after', d => { try { reset(); const q = d && d.wild16; if (myHorse) dress(myHorse); for (const h of STB.list) dress(h); if (!q) return; const herd = q.herd || []; W = { ...fresh(), ...q }; delete W.herd; if (!W.said) W.said = {}; for (const e of herd) { if (!HORSE_BREEDS[e.breed] || !Number.isFinite(e.x) || !Number.isFinite(e.z)) continue; const h = make(e, e.swim ? e.hx : e.x, e.swim ? e.hz : e.z, e.hx, e.hz); h.coat = e.coat; h.name = e.name; if (e.own16) h.own16 = e.own16; WILD.list.push(h); } WILD.seed = SEED; } catch (e) { bad(e, 'load'); } }, { id: 'wild16/load', owner: 'claudeB' });
  function reset() { W = fresh(); WILD.list.length = 0; WILD.seed = null; H.h = H.near = null; H.on = H.touch = false; H.k = 0; H.can = ''; LEAD.h = null; SEEK.on = false; ate = -1; slow = 0; }
  { const was = extReset; extReset = function () { const r = was.apply(this, arguments); reset(); return r; }; }
  return { V, H, O, LEAD, SHORE, SEEK, seek, tick, FIVE, shut, get W() { return W; }, ashore, take, drop, own, swap, kept, seen, bolt, first, sound, reset, make, person, story, era, hours, dress, gy, go,
    state: () => ({ err: V.err, born: W.born, caught: W.caught, doubt: W.doubt, can: H.can, on: H.on, prog: +H.prog.toFixed(2), good: H.good || 0, ask: +H.ask.toFixed(2), lead: LEAD.h ? LEAD.h.name : null, herd: WILD.list.map(h => [h.name || h.breed, h.st, h.step, +h.tr.toFixed(2), +h.wary16.toFixed(2), +Math.hypot(h.x - P.x, h.z - P.z).toFixed(1), +(h.led || 0).toFixed(0)]) }) };
})();
/* ===================== [WILD HORSES] END ===================== */
