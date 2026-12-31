/* ===================== [FLOWERS LIVE 16] BEGIN · owner claude1 · HH.flowersLive16 =====================
   Jessie, 31 Dec 2026, about the flowers: "Make sure the physics are amazing to those. Make sure they get crushed if you step on them." "It should feel like real life interacting with those
   plants. Make sure they sway with the winds. Like really make it feel part of the world. Check all the systems in the world and see how those can be connected."

   What it does. 055zzzzzzzzk makes the ten flowers and chooses the model for the season, the ground, the rain and the hour. This file is what happens to a plant that stands there:
   - Feet. Everybody's feet, not only yours: people, goats, cattle, horses, Pale Ones. Where a foot comes down on a plant it is pressed flat, the way that foot was going; when the foot lifts, the
     plant comes part of the way back, and what broke stays down. Running and landing from a jump break more, creeping less, a kid's hoof less than a bull's. Somebody who falls lies on them.
   - Each kind gives in its own way. [S] upright leafy herbs stand trampling worst, plants with a flat rosette or a bulb best, and low woody plants recover poorly (Cole 1995). [S] a flower that has
     only one way up (bugloss, lavender, trefoil) turns itself upright again in 10 to 48 hours after its stalk is bent, a round one (a buttercup was among those tried) does not (Armbruster and
     Muchhala 2020). So the crocus shrugs it off, the buttercup is done for this month, the lavender lifts its heads in a day or two and keeps its broken wood for weeks.
   - A broken plant wilts and browns, and new growth covers it. Days are counted by the island's year: a day of the game stands for eleven or so [G].
   - The island remembers: what is crushed is saved, and it lies the way it was trodden, so it can be read as a track.
   - Brushing past: the nearest ones are springs (055zzzzz5b): dragged along, let go, they swing and settle, each kind with its own weight. All of them ride the wind.
   - Petals come off under a foot and in a hard gust, fall slowly, and lie a while.
   - Grazing: a goat, a horse or cattle with its head down crops what is in front of it. Bugloss, asphodel, buttercup, cineraria and lavender are left standing [G: no source was found for the
     tastes of this island's goats; the first four are bitter or poisonous plants].
   - Lavender trodden or walked through stays on the clothes: you smell less of work and goats for an hour or two (smell108).
   - Bees of the kind that visits the island's lavender ([S] two anthophorids, Tenerife) go from open flower to open flower by day. [S] rain, a wind over some 24 km/h, cold and low light keep them home.
   - Steps through plants sound of leaves.
   - A nettle stings: a prick, a sharp breath, a little strength. Trodden flat it does not.
   Research and links: docs/research/FLOWERS.md, "Underfoot". Test: tests/flowers.cjs. ?flowers=off.
   Frame rules: typed arrays; the plants near you are listed by 055zzzzzzzzk as it hands them over (256 at most); a foot looks only through that list; ten walkers at most, looked for four times a second;
   the crushed ones age once a second; 32 petals, 8 bees. On phones half the petals, 4 bees. Nothing is made new in a frame; one small record when a plant is broken for the first time. */
HH.flowersLive16 = (() => {
  const F = HH.flowers16; if (!F || !F.sp) return null; const { min, max, floor, sin, cos, abs, hypot, exp, atan2, sqrt } = Math, TAU = 6.2831853, L = { on: true, err: null, hits: 0, flat: 0, petals: 0, bees: 0, eaten: 0, scent: 0, n: 0, t: 0 };
  /* what a walking step leaves broken (0..1), how slowly it lifts (s), how far from its foot a sole still catches it, days till new growth hides it, whether it turns its heads up again, how it takes to being
     brushed: turns a second, damping, how readily it is dragged, how far it leans, how near one must pass */
  const G = { rom: [.35, 1.6, .13, 1.4, 0, [2.6, .16, .9, .06, .34]], but: [.92, 3.2, .24, 5, 0, [1.7, .11, .8, .26, .52]], ech: [.84, 2.6, .20, 3, 1, [1.5, .12, .75, .26, .50]], cal: [.86, 2.4, .19, 4, 0, [2.0, .16, .85, .12, .44]], ali: [.40, 1.8, .17, 6, 0, [2.8, .20, .7, .06, .38]],
    asp: [.80, 3.0, .20, 4, 0, [.95, .08, .6, .38, .55]], lav: [.40, 1.5, .26, 6, 1, [1.4, .15, .55, .24, .62]], mar: [.46, 1.6, .24, 6, 0, [1.8, .18, .5, .16, .58]], lot: [.42, 1.8, .19, 3, 1, [3.0, .22, .6, .03, .38]], cin: [.90, 3.0, .19, 5, 0, [1.8, .13, .8, .18, .46]],
    /* mallow is tough and lies down rather than break; a nettle is full of water and snaps */ mal: [.45, 2.0, .24, 3, 1, [1.6, .14, .7, .20, .52]], net: [.88, 3.0, .19, 4, 1, [1.9, .13, .7, .15, .48]] };
  /* guests (055zzzzzzzzk2) bring their own row; a seventh number is how far a woody bush can be trodden down at all */ const K = F.sp.map(p => G[p.k] || p.feel), EAT = F.sp.map(p => p.guest ? p.eat : /rom|cal|ali|mar|lot|mal/.test(p.k) ? 1 : 0), PETAL = F.sp.map(p => ({ rom: 1, but: 2, ech: 2, cal: 1, ali: 1, asp: 2, lav: 1, mar: 1, lot: 1, cin: 1, mal: 1, net: 0 })[p.k] ?? p.petals);
  const { LV, DR, WL, CP } = F.live, NE = F.near16;      /* by place: how flat (0..15) and which way, how brown, whether it was cropped; and the list of the near ones */
  const day = () => (typeof dayCount === 'number' ? dayCount : 1) + max(0, min(.999, tod || 0)), phone = () => (S.quality ?? 1) === 0;

  /* ---------- 1. what is broken, remembered by its place ---------- */
  const DEAD = new Map(), CAP = 420;   /* place -> { c how broken, a the way it lies, t the day, i its slot, w which kind, e cropped } */
  const shown = (r, now) => { const k = K[r.w], a = max(0, now - r.t); return r.c * (k[4] ? .42 + .58 * exp(-a / .7) : 1) * exp(-Math.pow(a / k[3], 2) * .7); };
  const slopeAt = (x, y, z, a) => { let q = 0; try { const h = terrainPoint111(x + cos(a) * .35, z + sin(a) * .35); if (h != null) q = (h - y) / .35; } catch (_) {} return max(-3, min(3, Math.round(q / .2))) + 3; };
  /* a stem that is half broken leans far more than half: what a foot leaves lies low */
  const flat = v => max(0, min(15, Math.round(Math.pow(max(0, v), .72) * 15))), put = (i, lv, r) => { LV[i] = flat(lv); DR[i] = r.d; };
  function age() { const now = day(); L.flat = 0; for (const [k, r] of DEAD) { const s = shown(r, now), old = now - r.t; if (s < .05 && !(r.e > now)) { if (F.keyAt(r.i) === k) { LV[r.i] = WL[r.i] = CP[r.i] = 0; } DEAD.delete(k); continue; } L.flat++; if (F.keyAt(r.i) !== k) continue; let on = false; for (let j = 0; j < AN; j++) if (A[j].i === r.i) on = true; if (!on) put(r.i, s, r);
    WL[r.i] = r.c > .5 && !K[r.w][4] ? 255 * min(1, max(0, (old - .15) / .6)) * min(1, s * 1.6) : 0; CP[r.i] = r.e > now ? 1 : 0; } }
  /* picked by hand (055zzzzzzzzk5): cropped like under a goat's teeth, for as many days as it takes to grow back */
  L.crop = (i, w, days) => { const r = rec(i, w); r.e = max(r.e, day() + days); CP[i] = 1; L.picked = (L.picked || 0) + 1; };
  /* a place that comes into view again */
  F.recall = (i, k) => { const r = DEAD.get(k); if (!r) { LV[i] = WL[i] = CP[i] = 0; return; } r.i = i; put(i, shown(r, day()), r); CP[i] = r.e > day() ? 1 : 0; };
  const rec = (i, w) => { const k = F.keyAt(i); let r = DEAD.get(k); if (!r) { if (DEAD.size >= CAP) DEAD.delete(DEAD.keys().next().value); r = { c: 0, d: 0, t: day(), i, w, e: 0 }; DEAD.set(k, r); } r.i = i; return r; };

  /* ---------- 2. under a foot now: pressed flat at once, lifting slowly to what is broken ---------- */
  const A = Array.from({ length: 28 }, () => ({ i: -1, r: null, v: 0, hold: 0, tau: 2 })); let AN = 0;
  function press(j, w, a, hit) { const i = NE.c[j], kd = NE.k[j], k = K[kd], r = rec(i, kd), now = day(), had = shown(r, now), st = NE.s[j], dry = st === 6 ? 1.3 : 1; let c = min(1, max(had, k[0] * w * hit * dry) + (had > .15 ? .22 * w * hit : 0));
    if (c > had + .02) { r.c = c; r.t = now; } r.d = (floor((a / TAU + 1) * 24 + .5) % 24) + 24 * slopeAt(NE.x[j], NE.y[j], NE.z[j], a);
    let q = null; for (let n = 0; n < AN; n++) if (A[n].i === i) q = A[n]; if (!q) { q = AN < A.length ? A[AN++] : A[0]; q.i = i; q.v = had; } q.r = r; q.hold = .22; q.tau = k[1]; q.top = min(k[6] || 1, .55 + .5 * w * hit); L.hits++;
    if (st >= 2 && st <= 3 && had < .5) for (let n = 0, m = PETAL[kd] + (Math.random() < w * .6 ? 2 : 0); n < m; n++) petal(j, .25);
    if (F.sp[kd].k === 'lav') L.scent = min(1, L.scent + .35 * hit); }
  function lift(dt) { for (let n = 0; n < AN; n++) { const q = A[n], end = shown(q.r, day()); if (q.hold > 0) { q.hold -= dt; q.v += (q.top - q.v) * min(1, dt * 16); } else q.v += (end - q.v) * min(1, dt / q.tau * 1.6); LV[q.i] = flat(q.v); DR[q.i] = q.r.d; if (q.hold <= 0 && abs(q.v - end) < .02) { put(q.i, end, q.r); A[n] = A[--AN]; A[AN] = q; n--; } } }
  /* a foot comes down at x, z: size of the foot, weight (1 a grown person walking), the way it goes */
  /* a nettle that stands stings whoever walks through it with bare legs: a prick in the hands of the player, a sharp breath through the teeth, a little of the strength gone. One that lies stings nobody any more. Once a second at most */
  const NET = F.sp.findIndex(p => p.k === 'net'); let ouch = -9; L.stung = 0;
  function sting() { const t = performance.now() / 1000; if (t - ouch < 1) return; ouch = t; L.stung++; if (PAD.on && typeof rumble === 'function') rumble(.05, .30, 60); try { if (mode === 'survival') P.stam = max(5, P.stam - 1.5); const v = fxPlayerVoice(); fxN({ t: 'bandpass', f: 3100 * v.fs, f2: 4200 * v.fs, q: 1.3, v: .055, d: .17, a: .05 }); } catch (_) {} }
  let her = false;
  function foot(x, z, size, w, a) { let any = -1; for (let j = 0; j < NE.n; j++) { const dx = NE.x[j] - x, dz = NE.z[j] - z, R = K[NE.k[j]][2] + size, d = dx * dx + dz * dz; if (d > R * R) continue; if (her && NE.k[j] === NET && NE.s[j] < 6 && LV[NE.c[j]] < 6) sting(); const e = sqrt(d) / R; press(j, w, a + (Math.random() - .5) * .7, 1 - .55 * e * e); any = j; } return any; }
  L.foot = foot;

  /* ---------- 3. whose feet ---------- */
  const W = new Array(10).fill(null); let WN = 0, look = 0; const KG = { goat72: .5, goat: .5, sheep: .6, pig: .8, cow: 1.5, bull: 1.6, horse: 1.6, deer: .6, rabbit: .12, cat: .12, dog: .3 };
  const HOOF = t => { for (const k in KG) if (t && t.indexOf(k) === 0) return KG[k]; return 0; };
  function gather() { WN = 0; if (L.others === false) return; /* only she, for a test */ for (let i = 0; i < ents.length && WN < W.length; i++) { const e = ents[i]; if (!e || e.hidden || e.fly72 || e.inWater || e.carried63) continue; const dx = e.x - camEx, dz = e.z - camEz; if (dx * dx + dz * dz < 196) W[WN++] = e; } }
  function walk(e, me) { const x = e.x, z = e.z; if (e._flx === undefined || abs(x - e._flx) + abs(z - e._flz) > 1.6) { e._flx = x; e._flz = z; e._fld = 0; return; }
    if (!me && (e.dead || e.down72 || e.carcass72)) { if (!e._fll) { e._fll = 1; const a = Math.random() * TAU; for (let q = -1; q < 2; q++) foot(x + cos(a) * q * .42, z + sin(a) * q * .42, .24, .95, a); } return; } e._fll = 0;
    const dx = x - e._flx, dz = z - e._flz, d = hypot(dx, dz); if (d < .02) return; e._flx = x; e._flz = z; e._fld = (e._fld || 0) + d; const h = me ? 0 : HOOF(e.type), run = me ? P.sprint : hypot(e.vx || 0, e.vz || 0) > 2.6, gap = h ? (h < .2 ? .18 : .30) : run ? .85 : .58; if (e._fld < gap) return;
    /* every step of the way, also when a picture took long */
    const a = atan2(dz, dx), ux = dx / d, uz = dz / d; for (let n = 0; n < 4 && e._fld >= gap; n++) { e._fld -= gap; e._fls = -(e._fls || 1); const s = e._fls * (h ? .07 + .05 * h : .085), px = x - ux * min(d, e._fld), pz = z - uz * min(d, e._fld), w = h ? h : (run ? 1.2 : 1) * (me && CB.crouch ? .55 : 1) * (e.child || e.kid72 || e.age < 13 ? .6 : 1); foot(px - uz * s + ux * .10, pz + ux * s + uz * .10, h ? .035 : .075, w, a); if (h > .4) foot(px - uz * s - ux * .45, pz + ux * s - uz * .45, .035, w, a); } }
  let air = false, vy = 0;
  function mine() { if (P.flying || bmOn) return; if (!P.onGround) { air = true; vy = min(vy, P.vy || 0); return; } if (air) { air = false; if (vy < -3) { const a = atan2(P.vz || 0, P.vx || .01); foot(P.x + .09, P.z, .09, min(1.8, -vy / 5), a); foot(P.x - .09, P.z, .09, min(1.8, -vy / 5), a); } vy = 0; } her = true; walk(P, true); her = false; }
  /* heads down: what stands in front of the mouth is cropped to its young leaves */
  function graze() { for (let n = 0; n < WN; n++) { const e = W[n], h = HOOF(e.type); if (!(h >= .5) || e.dead) continue; let eats = e.graze72 > 0; try { const g = HH.goat16 && HH.goat16.state && HH.goat16.state(e); if (g) eats = g.graze > .8; } catch (_) {} if (!eats || Math.random() > .2) continue; const a = e.yaw || 0, x = e.x + sin(a) * (.35 + .4 * h), z = e.z + cos(a) * (.35 + .4 * h);
    for (let j = 0; j < NE.n; j++) if (EAT[NE.k[j]] && NE.s[j] > 0 && NE.s[j] < 6 && (NE.x[j] - x) ** 2 + (NE.z[j] - z) ** 2 < .10) { const r = rec(NE.c[j], NE.k[j]); if (r.e > day()) continue; r.e = day() + 2.5; CP[NE.c[j]] = 1; L.eaten++; break; } } }

  /* ---------- 4. petals ---------- */
  const PN = 32, PT = new Float32Array(PN * 8); let pn = 0;   /* x y z yaw  state age kind spin */
  function petal(j, up) { const lim = phone() ? 14 : PN, o = (pn = (pn + 1) % lim) * 8, p = F.sp[NE.k[j]], H = p.H * (1 - LV[NE.c[j]] / 17), a = Math.random() * TAU, q = Math.random() * p.wide * .5; PT[o] = NE.x[j] + cos(a) * q; PT[o + 1] = NE.y[j] + max(.03, H * (.6 + .4 * Math.random())) + (up || 0) * .1; PT[o + 2] = NE.z[j] + sin(a) * q; PT[o + 3] = Math.random() * TAU; PT[o + 4] = 1; PT[o + 5] = 0; PT[o + 6] = NE.k[j]; PT[o + 7] = Math.random() * 6 - 3; L.petals++; }
  function fall(dt, wind) { for (let i = 0; i < PN; i++) { const o = i * 8; if (!PT[o + 4]) continue; PT[o + 5] += dt; if (PT[o + 4] === 2) { if (PT[o + 5] > 40) PT[o + 4] = 0; continue; } const t = PT[o + 5]; PT[o] += dt * (LW16.wx * wind * .9 + sin(t * 4 + i) * .22); PT[o + 2] += dt * (LW16.wz * wind * .9 + cos(t * 3.4 + i * 2) * .22); PT[o + 1] -= dt * .75 * (1 + .5 * sin(t * 7 + i)); PT[o + 3] += PT[o + 7] * dt; const g = terrainPoint111(PT[o], PT[o + 2]); if (g == null || t > 9) { PT[o + 4] = 0; continue; } if (PT[o + 1] < g + .008) { PT[o + 1] = g + .008; PT[o + 4] = 2; PT[o + 5] = 0; } } }

  /* ---------- 5. bees ---------- */
  const BN = 8, B = new Float32Array(BN * 10);   /* x y z yaw  tx ty tz  timer  state(0 away 1 flying 2 on the flower)  slot */ let hum = null, humG = null;
  const VISIT = F.sp.map(p => ({ lav: 5, ech: 5, lot: 3, mar: 2, ali: 2, cal: 2, cin: 2, asp: 3, rom: 1, but: 1, mal: 2, net: 0 })[p.k] ?? p.bees);
  function defs() { L.made = true; const fur = [.36, .28, .17], band = [.62, .54, .40], dark = [.10, .08, .07]; for (const f of [0, 1]) ib82Def('bee16' + f, s => { for (let i = 0; i < 4; i++) { const r = i * .785; blade82(s, { p: [0, 0, .0065], d: [0, .06, -1], len: .013, w: .0036, seg: 5, shape: 'leaf', roll: r, upN: .5, c0: fur, c1: i & 1 ? band : dark }); } for (const g of [-1, 1]) for (let k = 0; k < 2; k++) blade82(s, { p: [0, .003, .002 - k * .002], d: nrm82([g, f ? .7 : -.1, -.5 - k * .4]), len: .0105 - k * .003, w: .0024, seg: 2, shape: 'leaf', upN: .6, c0: [.60, .58, .54], c1: [.80, .79, .76] }); }, { sway: 0, H: .02, yaw: true }); }
  const flower = b => { let best = -1, bw = 0; for (let t = 0; t < 9; t++) { const j = floor(Math.random() * NE.n); if (NE.s[j] !== 2 || LV[NE.c[j]] > 5) continue; const d = (NE.x[j] - camEx) ** 2 + (NE.z[j] - camEz) ** 2; if (d > 90) continue; const e = B[b + 8] ? hypot(NE.x[j] - B[b], NE.z[j] - B[b + 2]) : 1, w = VISIT[NE.k[j]] / (1 + e * .6) * (.5 + Math.random()); if (w > bw) { bw = w; best = j; } } return best; };
  function bees(dt, wind) { L.t += dt; const sky = F.st, rain = PLANTFEEL16.rain || 0, home = sky.sun < .32 || sky.wet > .15 || rain > .06 || wind > .95 || PLANTFEEL16.dew > .5, lim = phone() ? 4 : BN; let near = 1e9; L.bees = 0;
    for (let i = 0; i < lim; i++) { const b = i * 10; B[b + 7] -= dt; if (!B[b + 8]) { if (home || B[b + 7] > 0 || !NE.n) continue; B[b + 7] = 1.5 + Math.random() * 4; const j = flower(b); if (j < 0) continue; const a = Math.random() * TAU; B[b] = NE.x[j] + cos(a) * 5; B[b + 1] = NE.y[j] + 1.4; B[b + 2] = NE.z[j] + sin(a) * 5; aim(b, j); continue; }
      L.bees++; if (home && B[b + 8] === 1) { B[b + 8] = 3; away(b, i); }   /* the first drops turn it round in the air */ const dx = B[b + 4] - B[b], dy = B[b + 5] - B[b + 1], dz = B[b + 6] - B[b + 2], d = hypot(dx, dy, dz);
      if (B[b + 8] === 2) { const c = B[b + 9] | 0, gone = LV[c] > 6; if (B[b + 7] <= 0 || gone || home) { if (home) { away(b, i); B[b + 8] = 3; } else { const j = flower(b); if (j < 0) { B[b + 8] = 0; B[b + 7] = 2; } else aim(b, j); } } else { B[b + 3] += dt * sin(B[b + 7] * 3 + i) * 1.2; } }
      else if (d < .02) { if (B[b + 8] === 3) { B[b + 8] = 0; B[b + 7] = 3; } else { B[b + 8] = 2; B[b + 7] = 1.2 + Math.random() * 3.6; } }
      else { const v = min(2.3, .25 + d * 2.4), m = min(d, v * dt) / d, tt = performance.now() * .001, wob = min(.55, d) * dt; B[b] += dx * m + sin(tt * 7.3 + i * 2) * wob; B[b + 1] += dy * m + sin(tt * 9.1 + i) * wob * .8; B[b + 2] += dz * m + cos(tt * 6.1 + i * 3) * wob; B[b + 3] = atan2(-dx, -dz) + sin(tt * 5 + i) * .3; if (B[b + 8] === 3 && d < 3) { B[b + 8] = 0; B[b + 7] = 3; } }
      if (B[b + 8] === 1) near = min(near, hypot(B[b] - camEx, B[b + 1] - camEy, B[b + 2] - camEz)); }
    buzz16(near); }
  function away(b, i) { B[b + 4] = B[b] + 14 * (i & 1 ? 1 : -1); B[b + 5] = B[b + 1] + 3; B[b + 6] = B[b + 2] + 9; }
  function aim(b, j) { const p = F.sp[NE.k[j]], a = Math.random() * TAU, q = p.wide * .32 * Math.random(); B[b + 4] = NE.x[j] + cos(a) * q; B[b + 5] = NE.y[j] + p.H * (p.H > .4 ? .80 : .92) + .02; B[b + 6] = NE.z[j] + sin(a) * q; B[b + 8] = 1; B[b + 9] = NE.c[j]; B[b + 7] = 9; }
  /* one voice for the nearest wing: 230 beats a second and what rides on it, quiet, gone at three metres */
  function buzz16(d) { const v = d < 3 && S.volume > 0 && !document.hidden ? .020 * (1 - d / 3) ** 2 * S.volume : 0; if (!hum) { if (!v || typeof AC === 'undefined' || !AC || AC.state !== 'running') return; hum = AC.createOscillator(); const f = AC.createBiquadFilter(); humG = AC.createGain(); hum.type = 'sawtooth'; hum.frequency.value = 228; f.type = 'bandpass'; f.frequency.value = 460; f.Q.value = .8; humG.gain.value = 0; hum.connect(f); f.connect(humG); humG.connect(typeof master !== 'undefined' && master || AC.destination); hum.start(); } if (abs(v - (L.hv || 0)) < .0004) return; L.hv = v; humG.gain.setTargetAtTime(v, AC.currentTime, .08); hum.frequency.setTargetAtTime(222 + 16 * sin(performance.now() * .003), AC.currentTime, .1); }

  /* ---------- 6. springs: the near ones are lent to 055zzzzz5b ---------- */
  const LEND = Array.from({ length: 12 }, () => ({ x: 0, z: 0, kind: '' })); PLANTFEEL16.more = LEND; PLANTFEEL16.moreN = 0; for (const p of F.sp) PLANTFEEL16.kinds['flo' + p.k] = K[p.i][5];
  function lend() { let n = 0; for (let j = 0; j < NE.n && n < LEND.length; j++) { const d = (NE.x[j] - P.x) ** 2 + (NE.z[j] - P.z) ** 2; if (d > 1.8 || LV[NE.c[j]] > 9) continue; const o = LEND[n++]; o.x = NE.x[j]; o.z = NE.z[j]; o.kind = 'flo' + F.sp[NE.k[j]].k; } PLANTFEEL16.moreN = n; }

  /* ---------- 7. each frame ---------- */
  let last = 0, sec = 0, q4 = 0, gust = 0;
  F.step = () => { if (!L.on || L.err) return; const t = performance.now(), dt = min(.1, max(0, (t - last) / 1000)); last = t; if (!(dt > 0)) return; try { if (IN.on) return; const stop = paused || inMenu, wind = LW16.wind || 0; if (!stop) { if ((q4 -= dt) <= 0) { q4 = .25; gather(); graze(); lend(); } mine(); for (let i = 0; i < WN; i++) if (W[i]) walk(W[i], false); if (AN) lift(dt); L.scent = max(0, L.scent - dt / 420); }
      if (LW16.still) return; if (!L.made) defs(); fall(dt, wind); if (wind > .85 && NE.n && (gust += dt * wind) > (phone() ? 2.4 : .9)) { gust = 0; const j = floor(Math.random() * NE.n); if (NE.s[j] === 2 && VISIT[NE.k[j]] < 5) petal(j, 0); } if (!stop) bees(dt, wind); if ((sec -= dt) <= 0) { sec = 1; age(); } } catch (e) { L.err = String(e && e.stack || e).slice(0, 400); } };
  F.drawLive = put => { for (let i = 0; i < PN; i++) { const o = i * 8; if (PT[o + 4]) put(PT[o + 6] | 0, PT[o], PT[o + 1], PT[o + 2], PT[o + 3], PT[o + 4] === 2 ? min(1, (40 - PT[o + 5]) / 5) : 1); } if (L.made) for (let i = 0; i < BN; i++) { const b = i * 10; if (B[b + 8]) ib82Add('bee16' + (B[b + 8] === 2 ? 0 : (performance.now() / 34 + i | 0) & 1), B[b], B[b + 1], B[b + 2], B[b + 3], 1, 1, 1, 1, 1, 1, 1, 0); } };
  L.reset = () => { DEAD.clear(); AN = 0; WN = 0; PT.fill(0); B.fill(0); L.scent = 0; L.hits = 0; LV.fill(0); WL.fill(0); CP.fill(0); }; L.dead = DEAD; L.shown = shown; L.age = age; L.G = G; L.B = B; L.PT = PT; L.walk = walk; L.press = press;

  /* ---------- 8. steps sound of leaves, lavender stays on the clothes, and it is kept ---------- */
  if (typeof materialSound112 === 'function') { const was = materialSound112; materialSound112 = function (x, y, z, wet) { const k = was.apply(this, arguments); if (L.on && F.on && (k === 'stepGrass' || k === 'stepGravel' || k === 'stepSand')) for (let j = 0; j < NE.n; j++) { const dx = NE.x[j] - x, dz = NE.z[j] - z; if (dx * dx + dz * dz < .055) return 'stepLeaves'; } return k; }; }
  if (typeof smell108 === 'function') { const was = smell108; smell108 = function () { const r = was.apply(this, arguments); return L.scent > .02 ? max(0, r - 16 * L.scent) : r; }; }
  HH.on('startGame:before', L.reset, { id: 'claude1/flowersLive16:new', owner: 'claude1', order: 180310 });
  HH.on('extSave:filter', d => { try { if (DEAD.size) { const o = []; for (const [k, r] of DEAD) o.push(k, Math.round(r.c * 100), r.d, +r.t.toFixed(2), r.w, +(r.e || 0).toFixed(2)); d.flowers16 = { v: 1, o }; } } catch (_) {} return d; }, { id: 'claude1/flowersLive16:save', owner: 'claude1', order: 180311 });
  HH.on('extLoad:after', d => { try { L.reset(); F.forget(); const q = d && d.flowers16; if (!q || q.v !== 1 || !Array.isArray(q.o)) return; for (let i = 0; i + 5 < q.o.length && DEAD.size < CAP; i += 6) { const [k, c, dd, t, w, e] = q.o.slice(i, i + 6); if (K[w] && Number.isFinite(k) && dd >= 0 && dd < 168) DEAD.set(k, { c: min(1, c / 100), d: dd, t, i: -1, w, e }); } } catch (e) { L.err = String(e && e.message); } }, { id: 'claude1/flowersLive16:load', owner: 'claude1', order: 180312 });
  return L;
})();
window.FLOWERSLIVE16 = HH.flowersLive16;
/* ===================== [FLOWERS LIVE 16] END ===================== */
