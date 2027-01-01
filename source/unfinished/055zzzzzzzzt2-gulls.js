/* ===================== [GULLS 16] BEGIN · owner claude1 · HH.gull16 =====================
   The yellow-legged gull (gaviota patiamarilla, Larus michahellis atlantis): the big grey and white gull of these cliffs, and the birds in the sky over the island. Until now the sky had two flocks of six
   cubes each that beat their wings without a pause, over land and sea alike (009, 049). They are gone.

   What it does
     the bird     life size, 1.4 m from tip to tip, measured on photographs from the islands: slate-grey back, white head, black wing ends with their white spots, yellow bill with the red mark, yellow
                  webbed feet drawn back under the tail. Young ones are brown and streaked, and each feather changes for itself, so there is every age between;
     its flight   worked out from its weight on the air, not played: it leans into a turn and the turn follows from the lean; it sinks slowly while it glides; a few deep beats win the height back; where
                  the wind climbs a slope it hangs and circles without a beat. The hand folds on the way up and bends up on the way down. It keeps its head level whatever the body does;
     where        along the cliffs and the surf, out over the water, seldom far inland. It goes round what stands in its way. By night and in a storm they are not in the air;
     on foot      it comes down on a curve to bare rock or sand over the tide, never into grass, a trunk or another bird, and only where it can get away again. There it does little: looks, draws its neck in,
                  sleeps on one leg with its bill in its back, preens, takes a few steps (a planted foot stays where it is), cries. When she comes it stretches, looks at her with one eye, walks off and flies, and
                  its neighbours after it; creeping gets her nearer. People, animals, the tide, night and storm send it up too;
     voice        the island's own gull, from the bird that opens its bill.
   One system: wind (WEB16.W), storm and rain (WX), the shore (HH.shore16), the ground (terrainHeights), the clock (gameHour), the one soundscape. The feathers' light is the turnstone's (HH.turnstone16.glsl).
   Research, sources, what is guessed: docs/research/GULLS.md. The model: tools/animals/gull.
   Cost: nothing is made in play. Twelve birds; each thinks five times a second, in turn. At most six draws, and one for the shadows of those near the ground. ?gulls=off turns it off. */
HH.gull16 = (() => {
  const Q = typeof location !== 'undefined' ? location.search : '', M = { on: !/[?&]gulls=off/.test(Q), ready: false, err: null, draws: 0, tris: 0, ms: 0, stepMs: 0, calls: 0, beats: 0, hold: false, want: null }, TS = HH.turnstone16;
  if (!M.on || typeof LEADSKIN16 === 'undefined' || !IB.ext || !TS || !TS.glsl) return M;
  const LS = LEADSKIN16, CAP = 12, ALL = CAP + 9 /* and room for the gulls of the stories */, IW = 36, { min, max, abs, sin, cos, floor, hypot, atan2, exp, tan, PI } = Math, TW = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, f32 = n => new Float32Array(n), wrap = a => a - TW * Math.round(a / TW);
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); console.warn('gulls', w, e); } };
  let rs = 20270101; const rnd = () => { rs = Math.imul(rs ^ rs >>> 15, 2246822519) + 1831565813 | 0; return ((rs ^ rs >>> 13) >>> 0) / 4294967296; };
  const low = () => S.quality === 0 || !!S.phone1202;
  /* how high the ground or the water is: one look into the island's own list */
  const top = (x, z) => { const i = x | 0, k = z | 0; return i < 0 || k < 0 || i >= SX || k >= SZ ? SEA : max(SEA, terrainHeights[i + k * SX] + 1); };

  /* ---------- the birds ---------- */
  const X = f32(ALL), Y = f32(ALL), Z = f32(ALL), A = f32(ALL), V = f32(ALL), B = f32(ALL), VY = f32(ALL), PI_ = f32(ALL), GX = f32(ALL), GZ = f32(ALL), HB = f32(ALL), YD = f32(ALL), LF = f32(ALL), TM = f32(ALL), PH = f32(ALL), AM = f32(ALL), GLD = f32(ALL), SD = f32(ALL), DR = f32(ALL), FAN = f32(ALL), SPR = f32(ALL), CA = f32(ALL), HY = f32(ALL), HT = f32(ALL), LK = f32(ALL), TH = f32(ALL), DIST = f32(ALL), LAG = f32(ALL), AT = f32(ALL), AV = new Int8Array(ALL), MD = new Uint8Array(ALL), NB = new Int8Array(ALL), CD = new Int8Array(ALL), OUT = new Uint8Array(ALL);
  /* on the ground: AIR, coming DOWN on a curve, STANDing, about to go UP. HC the curve (from, its speed, to, its speed), FT the feet (12 a foot: where it is, where from, where to, how far), PO the pose it is in */
  const AIR = 0, DOWN = 1, STAND = 2, UP = 3, SS = new Uint8Array(ALL), HC = f32(ALL * 12), HD = f32(ALL), HU_ = f32(ALL), PX = f32(ALL), PY = f32(ALL), PZ = f32(ALL), PA = f32(ALL), SIT = f32(ALL), WN = new Uint8Array(ALL), TRY = new Uint8Array(ALL), GW = f32(ALL), LD = f32(ALL), TO = f32(ALL), DN = f32(ALL), WV = f32(ALL), WG = f32(ALL), BT = f32(ALL), BU = f32(ALL), BH = new Uint8Array(ALL), SH = f32(ALL), FT = f32(ALL * 24), PO = f32(ALL * 12), SLX = f32(ALL), SLZ = f32(ALL), NV = f32(ALL), OP = f32(ALL).fill(1), LI = f32(ALL).fill(255);
  const LOOK = 0, HUNCH = 1, PREEN = 2, STEP = 3, TUCK = 4, CRY = 5, PICK = 6, NAMES = ['look', 'hunch', 'preen', 'step', 'tuck', 'cry', 'pick'], NP = 12;
  const gnd = (x, z) => { const y = terrainPoint111(x, z); return y == null || !isFinite(y) ? -9 : y; }, siz = i => (J ? J.size : 2.8) * (.965 + .07 * (SD[i] * 7.3 % 1));
  /* a trunk, a palm, a cardón in the way: the same question as for everybody who walks (054, 055zzzzzzzzc2) */
  const wood = (x, y, z, r) => typeof plTrunkHit === 'function' && plTrunkHit(x, y, z, r);
  const GO = 0, ROUND = 1; let born = '', callT = 6, wx = 0, wz = 0, wind = 0;
  const night = () => { const h = typeof gameHour === 'function' ? gameHour() : 12; return h < 6.1 || h > 19.7; }, rough = () => WX.kind === 'storm' || WX.s > .6 || WX.r > .85;
  /* where to next: a place on the tide line or a little out, mostly not far; one in two near her when she is at the shore */
  function goal(i) {
    const S_ = HH.shore16; MD[i] = GO; TM[i] = 30; let bx = X[i], bz = Z[i], b = -1e9; const her = i < 6 && S_ && S_.full && S_.out(P.x, P.z) > -45, cx = her ? P.x : X[i], cz = her ? P.z : Z[i];
    for (let k = 0; k < 9; k++) { const a = rnd() * TW, r = her ? 12 + 62 * rnd() : 35 + 90 * rnd(), x = cx + cos(a) * r, z = cz + sin(a) * r, o = S_ && S_.full ? S_.out(x, z) : 0; if (x < -50 || z < -50 || x > SX + 50 || z > SZ + 50) continue; const q = -abs(o - 4) * (o < 0 ? 2.2 : 1) - 18 * rnd() - (hypot(x - X[i], z - Z[i]) < 18 ? 30 : 0); if (q > b) { b = q; bx = x; bz = z; } }
    WN[i] = 0; if (M.perch !== 0 && rnd() < (M.perch || .5) && !OUT[i] && standing() < 6 && perch(i, bx, bz)) return;
    GX[i] = bx; GZ[i] = bz; const o = S_ && S_.full ? S_.out(bx, bz) : 0; HB[i] = o > 5 && rnd() < .4 ? 1.6 + 3 * rnd() : 5 + 15 * rnd() * rnd();   // low over the water, or up along the cliff
  }
  const standing = () => { let n = 0; for (let i = 0; i < CAP; i++) if (SS[i] === STAND || SS[i] === DOWN || WN[i]) n++; return n; };
  /* a place to stand: rock or stones at the water, over the tide, level enough, better a little higher than what lies round it, nothing overhead, nobody near; often beside another gull */
  /* bare rock or bare sand: 2 for rock, 1 for sand, 0 where grass grows here or beside it or a plant stands */
  const ground = (x, z) => { const i = x | 0, k = z | 0; if (i < 1 || k < 1 || i >= SX - 1 || k >= SZ - 1) return 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (terrainTopMaterial(i + a, k + b, terrainHeights[i + a + (k + b) * SX]) === GRASS) return 0; const m = terrainTopMaterial(i, k, terrainHeights[i + k * SX]); return m === STONE ? 2 : m === SAND ? 1 : 0; };
  const bush = (x, y, z) => {
    const near = HH.shorePlants16 && HH.shorePlants16.nearest; if (near && near(x, z, .75) != null) return true; const p = F119.plan; if (p) for (let k = 0; k < p.length; k++) { const f = p[k], d = f.kind === 'orchil' ? .9 : 1.1; if (abs(f.x - x) < d && abs(f.z - z) < d) return true; }
    if (typeof SC82 !== 'undefined' && SC82.grid) for (let a = -1; a < 2; a += 2) for (let b = -1; b < 2; b += 2) { const g = SC82.grid.get((floor(x + a * .7) >> 3) * 4096 + (floor(z + b * .7) >> 3)); if (g) for (let k = 0; k < g.items.length; k++) { const q = g.items[k]; if (q.ok !== false && abs(q.x - x) < .6 && abs(q.z - z) < .6) return true; } } return false;
  };
  function perch(i, cx, cz, alone) {
    const S_ = HH.shore16; if (!S_ || !S_.full) return false; let b = -1e9, j = -1; if (!alone && rnd() < .6) for (let k = 0; k < CAP; k++) if (k !== i && SS[k] === STAND && (j < 0 || rnd() < .5)) j = k; if (j >= 0) { cx = X[j]; cz = Z[j]; } const sea = tideSurf1125();
    for (let k = 0; k < 26; k++) { const a = rnd() * TW, q = j >= 0 ? .9 + 4 * rnd() : 16 * Math.sqrt(rnd()), x = cx + cos(a) * q, z = cz + sin(a) * q, o = S_.out(x, z); if (!(o > -11 && o < 3)) continue; const y = gnd(x, z); if (y < sea + .45 || y > SEA + 12 || top(x, z) > y + 1.3) continue; const g = ground(x, z); if (!g) continue;
      const e = .22, l = max(abs(gnd(x + e, z) - y), abs(gnd(x - e, z) - y), abs(gnd(x, z + e) - y), abs(gnd(x, z - e) - y)); if (l > .13) continue; if (!M.calm && hypot(x - P.x, z - P.z) < 17) continue; let c = false; for (let m = 0; m < CAP; m++) if (m !== i && (SS[m] !== AIR || WN[m]) && hypot(PX[m] - x, PZ[m] - z) < .85) c = true; if (c) continue;
      const v = y - (gnd(x + 1.3, z) + gnd(x - 1.3, z) + gnd(x, z + 1.3) + gnd(x, z - 1.3)) * .25, w = 2.2 * cl(v, -.5, 1.2) - abs(o + 2) * .14 - l * 4 + rnd() * .9 + cl(y - sea, 0, 3) * .2 + g * 1.1; if (w > b && !bush(x, y, z) && !wood(x, y + .4, z, 1.1) && open(x, y, z)) { b = w; PX[i] = x; PY[i] = y; PZ[i] = z; } }
    if (b < -1e8) return false; GX[i] = PX[i]; GZ[i] = PZ[i]; HB[i] = 2.2 + 2 * rnd(); WN[i] = 1; TRY[i] = 0; TM[i] = 40; return true;
  }
  /* the way down: one curve from where it flies to where it will stand, slower and slower, a little under the place and up to it at the end, so that it arrives with no speed left */
  function comeDown(i) {
    const dx = PX[i] - X[i], dz = PZ[i] - Z[i], d = hypot(dx, dz), vx = -sin(A[i]) * V[i] + wx, vz = -cos(A[i]) * V[i] + wz, v = hypot(vx, vz) || 1; if (d < 7 || d > 19 || Y[i] - PY[i] > d * .5 || PY[i] - Y[i] > 3 || (vx * dx + vz * dz) / v / d < .55 || hypot(PX[i] - P.x, PZ[i] - P.z) < shy(i) * 1.3) return false;
    const L = wind || 1, ex = dx / d * .6 - wx / L * .8, ez = dz / d * .6 - wz / L * .8, e = hypot(ex, ez) || 1, o = i * 12, T = 2 * d / (v + 1.1); HC[o] = X[i]; HC[o + 1] = Y[i]; HC[o + 2] = Z[i]; HC[o + 3] = vx * T; HC[o + 4] = VY[i] * T; HC[o + 5] = vz * T; HC[o + 6] = PX[i]; HC[o + 7] = PY[i]; HC[o + 8] = PZ[i]; HC[o + 9] = (ex / e * .6 + dx / d * .5) * T; HC[o + 11] = (ez / e * .6 + dz / d * .5) * T;
    /* up to it from below where a rock stands free, level or down onto it where the ground before it is as high */
    let free = false; for (let m = 0; m < 3 && !free; m++) { HC[o + 10] = (m === 0 ? .8 : m === 1 ? 0 : -.5) * T; free = true; for (let k = 1; k < 12 && free; k++) { const u = k / 12; if (curve(o, 1, u) < top(curve(o, 0, u), curve(o, 2, u)) + .35 - sm(.7, .95, u) * 1.35 || wood(curve(o, 0, u), curve(o, 1, u), curve(o, 2, u), .6)) free = false; } } if (!free) return false;
    HD[i] = T; HU_[i] = 0; PA[i] = atan2(-ex, -ez); SS[i] = DOWN; AV[i] = 0; return true;
  }
  const curve = (o, k, u) => { const a = u * u * u, b = u * u; return (2 * a - 3 * b + 1) * HC[o + k] + (a - 2 * b + u) * HC[o + 3 + k] + (3 * b - 2 * a) * HC[o + 6 + k] + (a - b) * HC[o + 9 + k]; };
  /* how near she may come: each its own way; further when she runs, nearer when she creeps */
  const shy = i => M.calm || HU.pose === 'studio' ? 0 : (8 + 6 * (SD[i] * 3.7 % 1)) * (P.sprint || hypot(P.vx || 0, P.vz || 0) > 5 ? 1.5 : P.crouch || P.sneak ? .6 : 1);
  function down(i, dt) {
    const o = i * 12, u = HU_[i] = min(1, HU_[i] + dt / HD[i]), x = curve(o, 0, u), y = curve(o, 1, u), z = curve(o, 2, u), vx = (x - X[i]) / dt, vy = (y - Y[i]) / dt, vz = (z - Z[i]) / dt, v = hypot(vx, vz), left = (1 - u) * HD[i], a = v > 1.6 ? atan2(-(vx - wx * .5), -(vz - wz * .5)) : PA[i], t = wrap(mix(0, wrap(PA[i] - a), sm(1.1, .2, left)) + a - A[i]), k = sm(1.5, .35, left);
    B[i] += (cl(t * 1.6, -.7, .7) * (1 - k) - B[i]) * min(1, dt * 5); A[i] = wrap(A[i] + cl(t * min(1, dt * 7), -4 * dt, 4 * dt)); X[i] = x; Y[i] = y; Z[i] = z; V[i] = v; VY[i] = vy;
    /* body up against the air, tail spread, feet forward, quick deep beats at the very end */
    PI_[i] += (.10 + .80 * k - PI_[i]) * min(1, dt * 6); FAN[i] += (.3 + .7 * k - FAN[i]) * min(1, dt * 6); SPR[i] += (.97 - SPR[i]) * min(1, dt * 4); DN[i] = sm(1.25, .4, left); PH[i] += TW * (2.5 + 1.3 * k) * dt; if (PH[i] > TW) { PH[i] -= TW; M.beats++; } AM[i] += ((left < 1.15 && left > .12 ? .85 : .05) - AM[i]) * min(1, dt * 8); HT[i] *= 1 - min(1, dt * 4);
    if (hypot(PX[i] - P.x, PZ[i] - P.z) < shy(i) || OUT[i]) { if (left > .5) { SS[i] = AIR; WN[i] = 0; V[i] = max(V[i], 5); NB[i] = 7; TO[i] = .8; goal(i); } }
    if (u >= 1) { SS[i] = STAND; WN[i] = 0; X[i] = PX[i]; Z[i] = PZ[i]; Y[i] = PY[i]; V[i] = WV[i] = 0; B[i] = VY[i] = 0; LD[i] = 0; SIT[i] = M.sit || 25 + 95 * rnd(); BH[i] = LOOK; BT[i] = 2 + 3 * rnd(); BU[i] = 0; GW[i] = .25; M.landed = (M.landed || 0) + 1; plant(i); }
  }
  /* both feet down where they belong */
  const foot = (i, q, lead, k) => { const s = sin(A[i]), c = cos(A[i]), z = siz(i), a = (q ? -1 : 1) * .0112 * z, b = .0125 * z - lead; return k ? Z[i] - s * a + c * b : X[i] + c * a + s * b; };
  function plant(i) { for (let q = 0; q < 2; q++) { const f = i * 24 + q * 12, x = foot(i, q, 0, 0), z = foot(i, q, 0, 1), y = gnd(x, z); FT[f] = FT[f + 6] = x; FT[f + 1] = FT[f + 7] = abs(y - Y[i]) < .2 ? y : Y[i]; FT[f + 2] = FT[f + 8] = z; FT[f + 9] = 1; } SLX[i] = cl((gnd(X[i] + .18, Z[i]) - gnd(X[i] - .18, Z[i])) / .36, -1.2, 1.2); SLZ[i] = cl((gnd(X[i], Z[i] + .18) - gnd(X[i], Z[i] - .18)) / .36, -1.2, 1.2); }
  /* up and away: which way is free and leads from what frightened it, best into the wind */
  /* how much is in the way of a bird that goes up from here: steep for the first metres, then as a gull climbs. 0 = open */
  const shut = (x, y, z, s, c) => { let w = 0; for (let m = 1; m < 9; m++) { const d = m * 2, h = y + min(.72 * d, 1.5 + .28 * d), q = top(x + s * d, z + c * d) + .3 - h; if (q > 0) w += 1 + q; if (m < 5 && wood(x + s * d, h, z + c * d, .7)) w += 2; } return w; };
  const open = (x, y, z) => { for (let k = 0; k < 8; k++) if (!shut(x, y, z, sin(k * TW / 8), cos(k * TW / 8))) return true; return false; };
  function leave(i, fx, fz) {
    if (SS[i] !== STAND) return; let b = -1e9, h = A[i]; const L = wind || 1; for (let k = 0; k < 12; k++) { const a = k * TW / 12 + SD[i], s = -sin(a), c = -cos(a); let w = -.25 * abs(wrap(a - A[i])) - (s * wx + c * wz) / L * .5 * min(1, wind * .5) + rnd() * .2; if (fx != null) { const d = hypot(X[i] - fx, Z[i] - fz) || 1; w += 1.3 * (s * (X[i] - fx) + c * (Z[i] - fz)) / d; } w -= shut(X[i], Y[i], Z[i], s, c); if (w > b) { b = w; h = a; } }
    PA[i] = h; SS[i] = UP; HU_[i] = 0; WV[i] = 0; M.left = (M.left || 0) + 1;
  }
  function upGo(i, dt) {
    const u = HU_[i] += dt, t = wrap(PA[i] - A[i]); A[i] = wrap(A[i] + cl(t, -9 * dt, 9 * dt)); feet(i, dt); pose(i, dt); if (u < .20 + .05 * abs(t) ) return;
    SS[i] = AIR; TO[i] = 1.5; V[i] = 3.0; VY[i] = 2.5; PI_[i] = .5; AM[i] = .9; PH[i] = PI * .6; NB[i] = 8; GW[i] = .6; DN[i] = 1; AV[i] = 0; B[i] = 0; FAN[i] = .7; SPR[i] = .97; goal(i); WN[i] = 0; TM[i] = max(TM[i], 14); if (GX[i] === PX[i]) { GX[i] = X[i] - sin(A[i]) * 40; GZ[i] = Z[i] - cos(A[i]) * 40; HB[i] = 7; }
  }
  /* what it does while it stands. A gull stands a long time and does little of it: looks, draws its neck in, tucks its bill away, puts its feathers in order, a few steps, a cry */
  function stand(i, dt) {
    LD[i] += dt; GW[i] = min(1, GW[i] + dt * 2.4); SIT[i] -= dt; BU[i] += dt; LK[i] -= dt; DN[i] = 1; const t = BH[i], d = hypot(P.x - X[i], P.z - Z[i], (P.y - Y[i]) * .5);
    if ((BT[i] -= dt) <= 0) { const r = rnd(); BU[i] = 0; BH[i] = NV[i] > .3 ? LOOK : r < .30 ? LOOK : r < .58 ? HUNCH : r < .71 ? PREEN : r < .83 ? STEP : r < .92 ? TUCK : r < .95 ? CRY : PICK; BT[i] = BH[i] === HUNCH ? 8 + 20 * rnd() : BH[i] === TUCK ? 10 + 24 * rnd() : BH[i] === PREEN ? 4 + 7 * rnd() : BH[i] === STEP ? 1.2 + 2.2 * rnd() : BH[i] === CRY ? 2.3 : BH[i] === PICK ? 1.3 : 3 + 6 * rnd(); if (BH[i] === STEP) { /* not over an edge */ let b = -9; for (let k = 0; k < 6; k++) { const a = A[i] + (rnd() - .5) * 2.6, y = gnd(X[i] - sin(a) * .7, Z[i] - cos(a) * .7), w = -abs(y - Y[i]) + rnd() * .03; if (w > b) { b = w; WG[i] = a; } } if (b < -.16) BH[i] = LOOK; } else WG[i] = A[i]; if (BH[i] === CRY && !M.hold) call(i, 1); }
    if (LK[i] <= 0) { LK[i] = NV[i] > .3 ? .25 + .5 * rnd() : t === HUNCH ? 1.5 + 4 * rnd() : .5 + 1.8 * rnd(); HY[i] = (rnd() - .5) * (t === HUNCH ? 1.2 : 2.4); if (NV[i] > .3) { const a = wrap(atan2(-(P.x - X[i]), -(P.z - Z[i])) - A[i]); HY[i] = cl(a + (a > 0 ? -1 : 1) * (rnd() < .6 ? .75 : .1), -2.1, 2.1); } }   // it looks at her with one eye: bill past her
    HT[i] += cl(HY[i] - HT[i], -11 * dt, 11 * dt) * min(1, 30 * dt + .3);
    const want = BH[i] === STEP && NV[i] < .5 ? .34 : NV[i] > .75 ? .5 : 0; if (NV[i] > .75) WG[i] = atan2(-(X[i] - P.x), -(Z[i] - P.z)); WV[i] += (want - WV[i]) * min(1, dt * 5); const a = wrap(WG[i] - A[i]); if (want || abs(a) > .05) A[i] = wrap(A[i] + cl(a, -2.4 * dt, 2.4 * dt));
    if (WV[i] > .02) { const nx = X[i] - sin(A[i]) * WV[i] * dt, nz = Z[i] - cos(A[i]) * WV[i] * dt, y = gnd(nx - sin(A[i]) * .12, nz - cos(A[i]) * .12); if (abs(y - Y[i]) < .15 && top(nx, nz) < Y[i] + 1.4) { X[i] = nx; Z[i] = nz; } else { WV[i] = 0; WG[i] = A[i]; if (BH[i] === STEP) BT[i] = 0; } }
    feet(i, dt); pose(i, dt); if (CA[i] > 0) CA[i] -= dt;
  }
  /* a foot is lifted when the body has left it behind, and never both */
  function feet(i, dt) {
    const o = i * 24, z = siz(i); let y = 0; for (let q = 0; q < 2; q++) { const f = o + q * 12, g = o + (1 - q) * 12, lead = WV[i] * .17; if (FT[f + 9] < 1) { const u = FT[f + 9] = min(1, FT[f + 9] + dt / .26), e = u * u * (3 - 2 * u); FT[f] = mix(FT[f + 3], FT[f + 6], e); FT[f + 1] = mix(FT[f + 4], FT[f + 7], e) + sin(PI * u) * .026; FT[f + 2] = mix(FT[f + 5], FT[f + 8], e); } else if (FT[g + 9] >= 1) { const x = foot(i, q, lead, 0), w = foot(i, q, lead, 1), d = hypot(x - FT[f], w - FT[f + 2]), d2 = hypot(foot(i, 1 - q, lead, 0) - FT[g], foot(i, 1 - q, lead, 1) - FT[g + 2]); if (d > .030 + .09 * WV[i] && d >= d2) { const h = gnd(x, w); FT[f + 3] = FT[f]; FT[f + 4] = FT[f + 1]; FT[f + 5] = FT[f + 2]; FT[f + 6] = x; FT[f + 7] = abs(h - Y[i]) < .2 ? h : Y[i]; FT[f + 8] = w; FT[f + 9] = 0; } } y += FT[f + 7]; } Y[i] += (y * .5 - Y[i]) * min(1, dt * 9);
  }
  /* the pose: pitch, roll, height, fluffed, where the head is (sideways, up, back), its pitch, turn, tilt, bill, eye. Lengths in the model's own measure, a third of the bird's */
  const G = f32(NP); function pose(i, dt) {
    const o = i * NP, t = BU[i], q = SD[i], b = SS[i] === UP ? LOOK : BH[i], n = NV[i], sd = q * 9.1 % 1 > .5 ? 1 : -1, cold = .25 * WX.r; G.fill(0); let rate = 5, head = 14;
    if (SS[i] === UP) { const k = sm(0, .14, HU_[i]) * (1 - sm(.15, .24, HU_[i])); G[0] = -.10 * k + .30 * sm(.14, .24, HU_[i]); G[2] = -.016 * k; G[5] = .008; G[6] = -.010; G[7] = -G[0]; rate = head = 40; }
    else if (b === HUNCH) { G[0] = .05; G[2] = -.004; G[3] = .7 + cold; G[5] = -.015; G[6] = .012; G[7] = .04; G[8] = HT[i] * .7; G[11] = (M.t * .11 + q) % 1 < .25 ? .9 : 0; }
    else if (b === TUCK) { G[0] = .05; G[2] = -.005; G[3] = .9 + cold; G[4] = -sd * .007; G[5] = -.006; G[6] = .031; G[7] = -.10; G[8] = sd * 2.75; G[11] = (M.t * .09 + q) % 1 < .75 ? 1 : .2; rate = 3; head = 4; }
    else if (b === PREEN) { const w = floor(t * .7 + q * 4) & 3, e = max(0, sin(M.t * 13)) * .5 + .5; G[0] = .10; G[3] = .5; G[4] = -sd * (w === 1 ? .012 : w === 2 ? .010 : w ? .016 : .002); G[5] = (w === 1 ? .006 : w === 2 ? .011 : w ? -.004 : -.012) + .003 * e; G[6] = w === 1 ? .010 : w === 2 ? .024 : w ? .004 : 0; G[7] = (w === 1 ? -.55 : w === 2 ? -.38 : w ? -.95 : -1.30) - .10 * e; G[8] = sd * (w === 1 ? 1.9 : w === 2 ? 2.5 : w ? 1.7 : .3); G[9] = sd * .25; G[10] = .10 * e; rate = 7; head = 9; }
    else if (b === CRY) { /* the long call: head down first, then thrown up */ const k = sm(.1, .45, t) * (1 - sm(.45, .75, t)), u = sm(.55, .95, t) * (1 - sm(1.9, 2.3, t)); G[0] = -.10 * k + .10 * u; G[5] = -.018 * k + .008 * u; G[6] = -.012 * k + .004 * u; G[7] = -.75 * k + .85 * u; G[10] = (k * .5 + u) * (.34 + .12 * sin(t * 24)); rate = head = 18; }
    else if (b === PICK) { const k = sm(.1, .4, t) * (1 - sm(.85, 1.2, t)); G[0] = -.42 * k; G[2] = -.008 * k; G[5] = -.022 * k; G[6] = -.018 * k; G[7] = -.55 * k; G[10] = .25 * sm(.38, .5, t) * (1 - sm(.55, .7, t)); G[8] = (1 - k) * HT[i]; rate = head = 22; }
    else { G[0] = .02 + .04 * n; G[3] = .15 * (1 - n); G[5] = -.011 + .024 * n; G[6] = .007 - .011 * n; G[7] = -.02; G[8] = HT[i]; if (WV[i] > .1) { G[0] -= .03; G[1] = .035 * sin(M.t * 11) * min(1, WV[i] * 2.5); G[6] -= .003 * sin(M.t * 22) + .004; } }
    const up = (.10 + .18 * (q * 17.3 % 1)) * (b === HUNCH ? .6 : b === TUCK ? .4 : b === PREEN ? .5 : 1); G[0] += up + .08 * n; G[2] += .0062; G[5] -= b === TUCK || b === PREEN ? 0 : .02 * up; G[7] -= b === TUCK || b === PREEN ? 0 : (up + .08 * n) * .92; G[6] -= (b === TUCK || b === PREEN ? 0 : .055) * up; /* the head stays level while the breast is up */
    const e = exp(-LD[i] * 5); if (SS[i] === STAND) { G[2] -= .020 * e * sm(0, .06, LD[i]); G[0] += .28 * e; } for (let k = 0; k < NP; k++) PO[o + k] += (G[k] - PO[o + k]) * min(1, dt * (k > 3 && k < 11 ? head : rate) * (k === 8 && b < 2 ? 3 : 1));
  }
  function birth() {
    born = SEED + ':' + SX; for (let i = 0; i < CAP; i++) { const a = i / CAP * TW + rnd(); X[i] = SX / 2 + cos(a) * SX * .42; Z[i] = SZ / 2 + sin(a) * SZ * .42; SD[i] = (i * .618 + .13) % 1; DR[i] = i % 4 === 1 ? 1 : i % 4 === 3 ? .15 + .5 * rnd() : 0; V[i] = 10; A[i] = rnd() * TW; B[i] = VY[i] = AM[i] = 0; AV[i] = 0; GLD[i] = rnd() * 3; PH[i] = rnd() * TW; SPR[i] = .92; FAN[i] = .15; TH[i] = i / CAP * .2; HT[i] = 0; CA[i] = 0; OUT[i] = 0; SS[i] = AIR; WN[i] = 0; GW[i] = DN[i] = TO[i] = 0; OP[i] = 1; goal(i); X[i] = mix(X[i], GX[i], .8); Z[i] = mix(Z[i], GZ[i], .8); Y[i] = top(X[i], Z[i]) + HB[i] + 4; YD[i] = Y[i]; }
  }
  /* five times a second: what lies ahead, how the wind climbs here, what it wants */
  const lit = i => { LI[i] = floor(cl(sunFrac(floor(X[i]), floor(Y[i] + 1), floor(Z[i])), 0, 1) * 255); };
  function think(i) {
    if (SS[i] === STAND) {   /* on its rock: is it time, is the water coming, who comes near */
      const d = hypot(P.x - X[i], P.z - Z[i], (P.y - Y[i]) * .5), n = shy(i); NV[i] = n ? sm(2.4 * n, 1.2 * n, d) : 0; lit(i);
      if (d < n) { M.flushed = (M.flushed || 0) + 1; leave(i, P.x, P.z); /* and its neighbours with it */ for (let k = 0; k < CAP; k++) if (k !== i && SS[k] === STAND && hypot(X[k] - X[i], Z[k] - Z[i]) < 5) SIT[k] = min(SIT[k], .15 + .7 * rnd()); return; }
      if (SIT[i] <= 0 && !M.hold || (night() || rough()) && !M.hold || tideSurf1125() + .12 > Y[i]) { leave(i); return; }
      if (!M.calm) for (const e of ents) { if (e.dead || e.hidden || e.carcass72 || e.turn16 >= 0) continue; const dx = e.x - X[i], dz = e.z - Z[i]; if (dx > 9 || dx < -9 || dz > 9 || dz < -9) continue; const q = FAUNA72[e.type]; if (hypot(dx, dz) < (q ? q.predator || e.type === 'cat111' ? 9 : 2 : hypot(e.vx || 0, e.vz || 0) > 2.5 ? 9 : 6)) { leave(i, e.x, e.z); return; } } return;
    }
    if (SS[i] !== AIR) return;
    const s = sin(A[i]), c = cos(A[i]), vx = -s * V[i] + wx, vz = -c * V[i] + wz, here = top(X[i], Z[i]); let h = here, wall = false; for (let k = 1; k < 9; k++) { const t = k * .45, q = top(X[i] + vx * t, Z[i] + vz * t); if ((TO[i] > 0 ? q + .8 - Y[i] > 2.2 * t : q + 2.2 - Y[i] > 1.5 * t) && !(WN[i] && q < PY[i] + 1)) wall = true; if (q - (k > 5 ? 1.5 : 0) > h) h = q - (k > 5 ? 1.5 : 0); }
    /* rock ahead that it can't climb over: away from it, to the side where the ground is lower */
    if (wall) { if (!AV[i]) { let l = 0, r = 0; for (let k = 1; k < 4; k++) { const d = k * 6; l += top(X[i] - sin(A[i] + .9) * d, Z[i] - cos(A[i] + .9) * d); r += top(X[i] - sin(A[i] - .9) * d, Z[i] - cos(A[i] - .9) * d); } AV[i] = l < r ? 1 : -1; } AT[i] = .5; if (MD[i] === ROUND) CD[i] = AV[i]; }
    const l = wind || 1, ux = wx / l, uz = wz / l, a = top(X[i] + ux * 10, Z[i] + uz * 10), b = top(X[i] - ux * 6, Z[i] - uz * 6); LF[i] = cl((a - b) / 16, 0, 1.2) * wind * .55 * exp(-max(0, Y[i] - max(a, here) - 2) / 13);
    const S_ = HH.shore16, o = S_ && S_.full ? S_.out(X[i], Z[i]) : 0; YD[i] = h + HB[i] + (h > SEA + 1.5 && !(WN[i] && o > -12) ? 4.5 + 6 * sm(5, 16, -o) : 0);   // over the land it keeps above the trees
    if (WN[i]) { const d = hypot(PX[i] - X[i], PZ[i] - Z[i]); if (MD[i] === ROUND) { if (TM[i] <= 0) { MD[i] = GO; TM[i] = 20; } } else if (d < 19 && comeDown(i)) return; else if (d < 7 || TM[i] <= 0) { if (++TRY[i] > 3 || hypot(PX[i] - P.x, PZ[i] - P.z) < 15) { WN[i] = 0; goal(i); } else { MD[i] = ROUND; TM[i] = 3 + 3 * rnd(); CD[i] = rnd() < .5 ? 1 : -1; } } }
    else if (MD[i] === ROUND) { if (TM[i] <= 0) goal(i); } else { const d = hypot(GX[i] - X[i], GZ[i] - Z[i]); if (TM[i] <= 0) goal(i); else if (d < 11) { if (rnd() < .55 || LF[i] > .7) { MD[i] = ROUND; TM[i] = 7 + 16 * rnd() + LF[i] * 6; CD[i] = wrap(atan2(-(GX[i] - X[i]), -(GZ[i] - Z[i])) - A[i]) > 0 ? 1 : -1; } else goal(i); } }
    if ((night() || rough()) && !M.hold) { if (!OUT[i]) { OUT[i] = 1; WN[i] = 0; const q = atan2(X[i] - SX / 2, Z[i] - SZ / 2); GX[i] = SX / 2 + sin(q) * SX * 1.1; GZ[i] = SZ / 2 + cos(q) * SZ * 1.1; MD[i] = GO; TM[i] = 1e6; HB[i] = 8; } } else if (OUT[i]) { OUT[i] = 0; goal(i); }
    if (LK[i] <= 0) { LK[i] = .8 + 2.5 * rnd(); HY[i] = rnd() < .5 ? 0 : (rnd() - .5) * 1.5; }
  }
  const SINK = .42, G_ = 9.81;
  function fly(i, dt) {
    if (GW[i] > 0) GW[i] = max(0, GW[i] - dt * 4); if (DN[i] > 0) DN[i] = max(0, DN[i] - dt * 1.7); if (TO[i] > 0) TO[i] -= dt; OP[i] = 1; const go = cl(TO[i], 0, 1); LI[i] = 255;
    TM[i] -= dt; LK[i] -= dt; const away = OUT[i] && hypot(X[i] - SX / 2, Z[i] - SZ / 2) > SX * 1.02; if (away) return;
    /* the way it wants to head, the wind allowed for; then the lean, and only from the lean the turn */
    let want; if (MD[i] === ROUND) want = .50 * CD[i] * (1 + .25 * sin(TM[i] * .9 + i)); else { let dx = GX[i] - X[i], dz = GZ[i] - Z[i]; const d = hypot(dx, dz) || 1; dx = dx / d * V[i] - wx; dz = dz / d * V[i] - wz; want = cl(wrap(atan2(-dx, -dz) - A[i]) * 1.1, -.72, .72); if (abs(want) < .05) want = .05 * sin(PH[i] * .1 + i * 3 + TM[i] * .6); }
    if (TO[i] > .7) want *= .3;   // straight up and away first
    if (AV[i]) { want = .85 * AV[i]; if ((AT[i] -= dt) < 0) AV[i] = 0; }
    B[i] += cl(want - B[i], -1, 1) * min(1, dt * (AV[i] ? 4 : 2.1)); A[i] = wrap(A[i] + G_ * tan(B[i]) / max(V[i], 6) * dt);
    const up = YD[i] - Y[i], sink = SINK * (1 + 1.4 * B[i] * B[i]), lift = LF[i];
    /* beat or glide */
    if (NB[i] > 0) { PH[i] += TW * (2.55 + .35 * (SD[i] - .5) + .35 * cl(up, 0, 2) + 1.1 * go) * (sin(PH[i]) > -1 && cos(PH[i]) < 0 ? .90 : 1.12) * dt; if (PH[i] > TW) { PH[i] -= TW; M.beats++; if (--NB[i] <= 0) { if (up > 1.1) NB[i] = 3; else GLD[i] = (1.8 + 3.8 * rnd()) * (1 + lift); } } } else { GLD[i] -= dt; if (up > 1.4 && lift < sink + .15 || GLD[i] < 0 && lift < sink - .1 || V[i] < 8) { if (AM[i] < .05) PH[i] = 0; NB[i] = up > 3 ? 9 : 2 + floor(rnd() * 5); } else if (AM[i] > .02) PH[i] += TW * 2.4 * dt; }
    AM[i] += ((NB[i] > 0 ? .62 + .38 * cl(up * .5 + .3, 0, 1) : 0) - AM[i]) * min(1, dt * (NB[i] > 0 ? 7 : 4.5));
    const vy = NB[i] > 0 ? cl(up * .7, -.5, 2.3) : lift - sink - cl((-up - 2.5) * .22, 0, 2.4); VY[i] += (vy - VY[i]) * min(1, dt * 1.7); const fl = top(X[i] - sin(A[i]) * 1.5, Z[i] - cos(A[i]) * 1.5) + 1.3 - Y[i]; if (fl > 0) VY[i] = max(VY[i], TO[i] > 0 ? min(2.8, 1.2 + fl * 3) : 1.2 + fl * 3);
    const sp = max(7.6, (MD[i] === ROUND ? 8.8 : 10.6) + .8 * SD[i] - VY[i] * .9); V[i] += V[i] < 7 ? 4.6 * dt : (sp - V[i]) * min(1, dt * .8); const nx = X[i] + (-sin(A[i]) * V[i] + wx) * dt, nz = Z[i] + (-cos(A[i]) * V[i] + wz) * dt; Y[i] += VY[i] * dt; if (top(nx, nz) < Y[i] + .1 || top(X[i], Z[i]) > Y[i]) { X[i] = nx; Z[i] = nz; } else { /* never into the rock: it hangs in front of it, beats and turns away */ M.bump = (M.bump || 0) + 1; V[i] *= 1 - min(1, dt * 2); VY[i] = max(VY[i], 1.6); if (!AV[i]) AV[i] = 1; AT[i] = .6; }
    PI_[i] += (atan2(VY[i], V[i]) * .55 + .05 + (9.5 - V[i]) * .03 - PI_[i]) * min(1, dt * 3); FAN[i] += ((MD[i] === ROUND ? .60 : .22) + abs(B[i]) * .4 - FAN[i]) * min(1, dt * 2); SPR[i] += (cl(1.02 - (V[i] - 8) * .035, .8, 1) - SPR[i]) * min(1, dt * 2); HT[i] += (HY[i] - HT[i]) * min(1, dt * 9); if (CA[i] > 0) CA[i] -= dt;
  }
  function call(one) { let b = one ?? -1, bd = b < 0 ? 75 : DIST[b]; if (b < 0) for (let i = 0; i < CAP; i++) if (!OUT[i] && DIST[i] < bd && rnd() < .7) { bd = DIST[i]; b = i; } if (b < 0) return; CA[b] = .62; M.calls++; try { const e = window.HearthSoundtrack?.engines?.island, dx = X[b] - camEx, dz = Z[b] - camEz, l = hypot(dx, dz) || 1; if (e && HU.pose !== 'studio') e.play('gull', { pan: cl((dx * cos(P.yaw) - dz * sin(P.yaw)) / l, -1, 1) * .8, distance: bd, gain: .7 }, { key: 'gull16-' + (b & 1), cooldown: 2500 }); } catch (_) {} }
  const act = (i, dt) => { const s = SS[i]; if (s === AIR) fly(i, dt); else if (s === DOWN) down(i, dt); else { if (s === STAND) { OP[i] = 1 - sm(.14, .62, LD[i]); AM[i] = max(0, AM[i] - dt * 7); stand(i, dt); } else { OP[i] = sm(.05, .19, HU_[i]); upGo(i, dt); } } };
  /* ---------- the gulls of the stories: those at the dead on the ledge (055zzzzt) and over the place where Aulinai is (055zzzzzzz2). They say where a bird is and whether it flies or stands; this gives it a body. One in the
     air turns and leans by the way it moves; one on the ground stands on its feet there, steps when it turns, and bends down to feed ---------- */
  const GT = new Int32Array(ALL).fill(-9); let FR = 0, gk = 0, gt = 0, gdt = .016;
  function guest(flies, m) {
    if (!M.on || M.err || !M.ready || !born || IN.on || bmOn) return false; if (L116.refl) return true; const i = CAP + gk; if (i >= ALL) return false; gk++; const fresh = FR - GT[i] > 3, s = hypot(m[8], m[9], m[10]) || 1, dt = gdt, x = m[12], z = m[14]; GT[i] = FR;
    let y = m[13]; if (!flies) { const h = gnd(x, z); y = abs(h - (y - .17 * s)) < .3 ? h : y - .17 * s; }
    if (fresh) { SD[i] = (i * .618 + .13) % 1; DR[i] = i % 5 === 2 ? 1 : 0; X[i] = x; Y[i] = y; Z[i] = z; A[i] = atan2(m[8], m[10]); V[i] = 8; VY[i] = B[i] = AM[i] = HT[i] = HY[i] = CA[i] = WV[i] = NV[i] = 0; PH[i] = SD[i] * TW; GLD[i] = 2 * SD[i]; NB[i] = 3; SPR[i] = .95; FAN[i] = .3; OP[i] = flies ? 1 : 0; GW[i] = flies ? 0 : 1; LD[i] = 9; DN[i] = 0; SS[i] = flies ? AIR : STAND; BU[i] = 0; BT[i] = 9; if (!flies) { plant(i); lit(i); } }
    const dx = (x - X[i]) / dt, dy = (y - Y[i]) / dt, dz = (z - Z[i]) / dt, v = hypot(dx, dz); X[i] = x; Y[i] = y; Z[i] = z;
    if (flies) {
      if (SS[i] !== AIR) { SS[i] = AIR; AM[i] = .9; PH[i] = PI * .6; NB[i] = 6; DN[i] = 1; } const a = v > .6 ? atan2(-dx, -dz) : A[i], t = cl(wrap(a - A[i]), -3 * dt, 3 * dt); A[i] = wrap(A[i] + t); V[i] += (v - V[i]) * min(1, dt * 3); VY[i] += (dy - VY[i]) * min(1, dt * 4); B[i] += (cl(atan2(V[i] * t / dt, 9.81), -.7, .7) - B[i]) * min(1, dt * 3);
      if (NB[i] > 0) { PH[i] += TW * 2.7 * dt; if (PH[i] > TW) { PH[i] -= TW; if (--NB[i] <= 0) { if (VY[i] > .8 || V[i] < 6) NB[i] = 2; else GLD[i] = 1.2 + 3 * rnd(); } } } else if ((GLD[i] -= dt) < 0 || VY[i] > 1) { PH[i] = 0; NB[i] = 3 + floor(4 * rnd()); } AM[i] += ((NB[i] > 0 ? .8 : 0) - AM[i]) * min(1, dt * 6);
      OP[i] = min(1, OP[i] + dt * 6); GW[i] = max(0, GW[i] - dt * 4); DN[i] = max(0, DN[i] - dt * 1.7); PI_[i] += (cl(atan2(VY[i], max(V[i], 4)) * .55, -.4, .5) + .06 - PI_[i]) * min(1, dt * 3); FAN[i] += (.35 + abs(B[i]) * .4 - FAN[i]) * min(1, dt * 2); LI[i] = 255; HT[i] *= 1 - min(1, dt * 3); return true;
    }
    if (SS[i] !== STAND) { SS[i] = STAND; LD[i] = 0; plant(i); lit(i); } LD[i] += dt; OP[i] = min(OP[i], 1 - sm(.14, .62, LD[i])); AM[i] = max(0, AM[i] - dt * 7); GW[i] = min(1, GW[i] + dt * 3); DN[i] = 1; B[i] = VY[i] = V[i] = 0; A[i] = wrap(A[i] + cl(wrap(atan2(m[8], m[10]) - A[i]), -1.6 * dt, 1.6 * dt));
    /* bent down to it, and up again to look who comes */
    const eats = m[9] / s > .2 || m[9] / s < -.2; BU[i] += dt; if (BH[i] === PICK ? BU[i] > 1.25 : eats) { BH[i] = eats ? PICK : LOOK; BU[i] = 0; } if ((LK[i] -= dt) < 0) { LK[i] = .5 + 1.6 * rnd(); HY[i] = (rnd() - .5) * 2.2; } HT[i] += cl(HY[i] - HT[i], -11 * dt, 11 * dt) * min(1, 30 * dt + .3); feet(i, dt); pose(i, dt); return true;
  }
  if (typeof c117Put === 'function') { const was = c117Put; c117Put = function (name, m) { if ((name === 'gull16' || name === 'gullSit16') && m && guest(name === 'gull16', m)) return; return was.apply(this, arguments); }; }
  let turn = 0; function tick(dt) {
    const t0 = performance.now(); if (!M.ready || IN.on || !running) return; if (born !== SEED + ':' + SX) birth(); if (M.still) return; dt = min(dt, .1); if (dt <= 0) return; M.t = ((M.t || 0) + dt) % 1000;
    const W = WEB16.W, g = typeof windNow === 'function' ? windNow() : .4; wind = 7.5 * g; const d = W.dirFrom || 0; wx = -sin(d) * wind * .55; wz = cos(d) * wind * .55; wind = hypot(wx, wz);
    for (let i = 0; i < CAP; i++) { DIST[i] = hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz); if ((TH[i] -= dt) < 0) { TH[i] += .2; if (TH[i] < 0) TH[i] = .2; think(i); } if (DIST[i] > 130) { LAG[i] += dt; if ((turn + i & 3) === 0) { act(i, min(.12, LAG[i])); LAG[i] = 0; } } else { act(i, dt + LAG[i]); LAG[i] = 0; } } turn++;
    if ((callT -= dt) < 0) { callT = 5 + 14 * rnd(); if (!M.hold) call(); } M.stepMs += (performance.now() - t0 - M.stepMs) * .05;
  }
  HH.on('tick:filter', (r, dt) => { try { tick(typeof dt === 'number' && dt < 1 ? dt : .016); } catch (e) { bad('tick', e); } return r; }, { id: 'tick@gull16', owner: 'claude1', order: 15471, stage: 'tick#25', direct: null });

  /* ---------- the model and its light: the turnstone's shader, with what is a gull's put in ---------- */
  let J = null, vb = null, ibuf = null, inst = null, tx = [null, null, null], prog = null, hprog = null, qb = null, asked = false; const D = f32(ALL * IW), GRP = new Int16Array(6), OFF = new Int16Array(6), ORD = new Int16Array(ALL), GOF = new Int8Array(ALL), ext = IB.ext;
  const swap = (s, L) => { for (const [a, b] of L) { if (s.split(a).length !== 2) throw Error('the turnstone\'s shader has changed: ' + a.slice(0, 60)); s = s.replace(a, () => b); } return s; };
  const VS = () => swap(TS.glsl.VS(J), [['p*=k>9.5?1.:.965+.07*fract(i7.y*7.3);', `p*=${J.size.toFixed(3)}*(.965+.07*fract(i7.y*7.3));`],
    /* standing, the trunk slopes; in the air it lies level, and the wings with the wind, not with the trunk */ ['nx*sl+n.z*cl,nz);p=tr(p);n=td(n);', 'nx*sl+n.z*cl,nz);p=rx(p-SHO,.24*i6.x)+SHO;n=rx(n,.24*i6.x);p=tr(p);n=td(n);'],
    /* and the belly is drawn in, the tail long */ ['else{p+=n*(i1.w*.0042', 'else{p.y=mix(p.y,.0765+(p.y-.0765)*.78,i6.x*(1.-w));p+=n*(i1.w*.0042'], ['p.x+=f*.0009;', 'p.x+=f*.0009;p.z*=mix(1.03,1.15,i6.x);'], /* standing, the tail lies under the wing ends */ ['p=rx(p,-.209-.25*i6.w*i6.x)+TAI', 'p=rx(p,-.209*i6.x-.25*i6.w*i6.x+.10*(1.-i6.x))+TAI-vec3(0.,.0015,0.)*(1.-i6.x)'],
    /* the feet trail under the tail, soles up */ ['up>0.?1.2:F.w', 'up>0.?2.8:F.w'], ['p=mix(p,tr(vec3(HIP.x*.6*sd,.052,.004)),min(1.,up)*.93);', 'p=mix(p,tr(vec3(HIP.x*.6*sd,.052,.004)),min(1.,up)*mix(.93,.5,i6.x));p.y+=.0125*step(.001,up)*i6.x;']]), FS = () => swap(TS.glsl.FS(), [
    /* a pale yellow eye with a small pupil, in a red ring; brown in the young */
    ['vec3 c=mix(vec3(.115,.066,.042),vec3(.030,.020,.016),smoothstep(.60,.90,r));c=mix(vec3(.012,.010,.010),c,smoothstep(.50,.62,r));', 'float yo=smoothstep(.2,.9,vM.x);vec3 c=mix(mix(vec3(.84,.76,.47),vec3(.17,.11,.07),yo),mix(vec3(.60,.50,.26),vec3(.06,.04,.03),yo),smoothstep(.45,.85,r));c=mix(vec3(.012,.010,.010),c,smoothstep(.33,.40,r));'],
    ['mix(vec3(.098,.080,.072),vec3(.055,.048,.050),clamp(vM.x-2.*step(1.5,vM.x),0.,1.))', 'mix(vec3(.72,.19,.055),vec3(.13,.11,.10),yo)'],
    /* from below: the white lining and the grey shine through, the black ends stay black; a young one is brown there */
    ['und*(.80-.42*smoothstep(.60,.95,1.-min(c.r,c.g)*3.)*step(3.5,st))', 'und*(.74-.70*smoothstep(.55,.85,1.-min(c.r,c.g)*3.))*(1.-.62*dr)'] ]);
  const SVG = () => { const z = J.size.toFixed(3); return swap(TS.glsl.SV(J), [['h=mix(max(0.,i8.w)+.07', `h=mix(max(0.,i8.w)/${z}+.07`], ['p+=vec3(q.x,q.x*i8.x+q.y*i8.y+.0035,q.y);', `p+=${z}*vec3(q.x,q.x*i8.x+q.y*i8.y+.0022,q.y);`], ['vec3 g=p-i0.xyz,H=', `vec3 g=(p-i0.xyz)/${z},H=`]]); };
  const tex = im => { const t = gl.createTexture(), was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && !low()) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.bindTexture(gl.TEXTURE_2D, was); return t; };
  M.from = 'characters/animals/gull'; M.load = async () => { if (asked) return; asked = true; try { const r = M.from, v = '?v=2' + (M.fresh || ''), rest = () => new Promise(q => setTimeout(q, 40)), [j, b, a, c, e] = await Promise.all([fetch(r + '.json' + v).then(q => q.json()), fetch(r + '.bin' + v).then(q => q.arrayBuffer()), ASTC1500.image(r + '-adult.jpg' + v), ASTC1500.image(r + '-young.jpg' + v), ASTC1500.image(r + '-relief.jpg' + v)]);   /* one thing a picture */
      J = j; await rest(); const T = [a, c, e]; for (let k = 0; k < 3; k++) { tx[k] = tex(T[k]); await rest(); } const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b, gl.STATIC_DRAW); inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); await rest(); prog = mkProg(VS(), FS()); await rest(); hprog = null; shadowProg(); M.ready = true; } catch (e) { bad('load', e); } };

  /* ---------- the wings. Up and down go by a sine; on the way up (c above 0) the hand folds and hangs, on the way down it is stretched and its feathers bend up. The body rides on it ---------- */
  const LEVEL = .24; function put(o, i) {
    const p = PH[i], a = AM[i], s = sin(p), c = cos(p), c2 = cos(p - .55), fold = a * max(0, c2), W = WEB16.W, j = (sin(M.t * 3.1 + i * 7) * .5 + sin(M.t * 7.7 + i * 3) * .3) * .05 * min(1, wind * .25), pc = PI_[i] + .035 * a * c, ro = B[i] + j * .7;
    D[o] = X[i]; D[o + 1] = Y[i] + .034 * a * c; D[o + 2] = Z[i]; D[o + 3] = A[i]; D[o + 4] = pc - LEVEL; D[o + 5] = ro; D[o + 6] = 0; D[o + 7] = 0;
    const ca = sm(0, .12, CA[i]) * sm(.62, .45, CA[i]); D[o + 8] = 0; D[o + 9] = -.020 + .005 * ca; D[o + 10] = -.027 - .002 * ca; D[o + 11] = LEVEL - pc * .9 - .10 + .25 * ca; D[o + 12] = HT[i] - B[i] * .25; D[o + 13] = -ro * .82; D[o + 14] = ca * .42; D[o + 15] = 0;
    for (let q = 0; q < 2; q++) { const w = o + 16 + q * 4; D[w] = (q ? -1 : 1) * .0085; D[w + 1] = .0555 - (pc - LEVEL) * .062; D[w + 2] = .058; D[w + 3] = 4.02; }
    D[o + 24] = SPR[i] - .30 * fold; D[o + 25] = .15 + j + a * (.08 + .50 * s); D[o + 26] = -.20 + a * (.12 - .50 * max(0, c2) + .10 * max(0, -c2)); D[o + 27] = FAN[i]; D[o + 28] = DR[i]; D[o + 29] = SD[i]; D[o + 30] = WX.r > .3 ? .3 : 0; D[o + 31] = 255; D[o + 32] = D[o + 33] = D[o + 34] = 0; D[o + 35] = 9;
    const g = GW[i], dn = DN[i], ss = SS[i], op = OP[i]; if (ss === AIR && g <= 0 && dn <= 0) return; const w = sm(0, 1, g), m = i * NP, z = siz(i), cA = cos(A[i]), sA = sin(A[i]), on = ss === STAND || ss === UP; for (let k = 0; k < NP; k++) D[o + 4 + k] = mix(D[o + 4 + k], PO[m + k], w); D[o + 1] = Y[i] + .034 * a * c * op; D[o + 31] = LI[i];
    D[o + 24] *= op; D[o + 25] = D[o + 25] * op + (ss === STAND ? .85 * sin(PI * min(1, LD[i] / .66)) : ss === UP ? .55 * op : .32 * dn);   /* near the ground the strokes are high ones */ D[o + 26] *= op; D[o + 27] = mix(FAN[i], .02, w * (1 - op));
    for (let q = 0; q < 2; q++) { const v = o + 16 + q * 4, f = i * 24 + q * 12; if (on) { const dx = FT[f] - X[i], dz = FT[f + 2] - Z[i], u = FT[f + 9]; D[v] = (cA * dx - sA * dz) / z; D[v + 1] = (FT[f + 1] - Y[i]) / z; D[v + 2] = (sA * dx + cA * dz) / z; D[v + 3] = u < 1 ? sin(PI * u) * 1.05 : 0; const one = ss === STAND && (BH[i] === HUNCH || BH[i] === TUCK) && SD[i] * 5.7 % 1 > .35 && (SD[i] * 31 % 1 > .5 ? 1 : 0) === q ? sm(.8, 1.9, BU[i]) * sm(.2, .9, BT[i]) : 0; if (one > 0) D[v + 3] = 4 + one; } else { D[v] = (q ? -1 : 1) * mix(.0085, .0112, dn); D[v + 1] = mix(.0555 - (pc - LEVEL) * .062 + .0125, .004, dn); D[v + 2] = mix(.058, -.010, dn); D[v + 3] = mix(2.8, .30, dn); } }
    const near = 1 - sm(20, 34, DIST[i]); if (near > 0) { if (on) { D[o + 32] = SLX[i]; D[o + 33] = SLZ[i]; D[o + 34] = near; D[o + 35] = 0; SHN++; } else { const h = Y[i] - gnd(X[i], Z[i]); if (h < 2.5 && h > -.1) { D[o + 32] = D[o + 33] = 0; D[o + 34] = near * (1 - sm(.6, 2.5, h)); D[o + 35] = h; SHN++; } } }
  }
  let SHN = 0;
  function fill(all) {
    const lw = low(), n0 = lw ? 5 : 10, n1 = lw ? 18 : 36, far = lw ? 190 : 330; let n = 0; SHN = 0; GRP.fill(0); for (let i = 0; i < ALL; i++) { if (i >= CAP && (GT[i] < 0 || FR - GT[i] > 1 && !M.still) || M.only != null && i !== M.only) continue; const d = DIST[i] = hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz); if (d > far || !all && !frusSphere(X[i], Y[i], Z[i], .8)) continue; const g = (d < n0 ? 0 : d < n1 ? 1 : 2) + (OP[i] > .02 ? 3 : 0); ORD[n] = i; GOF[n] = g; GRP[g]++; n++; }
    let o = 0; for (let g = 0; g < 6; g++) { OFF[g] = o; o += GRP[g]; GRP[g] = 0; } for (let j = 0; j < n; j++) { const g = GOF[j]; put((OFF[g] + GRP[g]++) * IW, ORD[j]); } if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, n * IW)); } return n;
  }
  const PRO = ['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7'], KEEP = [null, null, null], L = { sc: null, lvl: 1, amb: .4, sunF: 1, bl: 0, fogNear: 0, fogFar: 0, fogCol: null, lab: null }, div = (a, v) => { for (let k = 0; k < 8; k++) { const l = a[PRO[k]]; if (l >= 0) ext.vertexAttribDivisorANGLE(l, v); } };
  const shadowProg = () => { hprog = mkProg(SVG(), TS.glsl.SF(J)); hprog.at = ['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i8'].map(k => hprog.a[k] ?? -1); hprog.la = [hprog.a.aP, ...hprog.at].filter(v => v >= 0); if (!qb) { qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, -1, 1, 1, 0, -1, 1, -1, 0, 1, 1, 1, 0, 1, 1]), gl.STATIC_DRAW); } };
  /* the shade under those that stand: the turnstone's own, as large as a gull's */
  function shade(n) {
    const st = L116.st; if (!st) return; if (!hprog) shadowProg(); const u = hprog.u, h = hprog.at; LS._pr = hprog; gl.useProgram(hprog.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3f(u.uSun, st.D[0], max(st.D[1], .12), st.D[2]); LS.lamp(u, L); enableAttrs.apply(null, hprog.la); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.vertexAttribPointer(hprog.a.aP, 4, gl.FLOAT, false, 16, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 8; k++) if (h[k] >= 0) { ext.vertexAttribDivisorANGLE(h[k], 1); gl.vertexAttribPointer(h[k], 4, gl.FLOAT, false, IW * 4, (k === 7 ? 8 : k) * 16); } const b0 = gl.getParameter(gl.BLEND_SRC_RGB), b1 = gl.getParameter(gl.BLEND_DST_RGB), b2 = gl.getParameter(gl.BLEND_SRC_ALPHA), b3 = gl.getParameter(gl.BLEND_DST_ALPHA);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -6); ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.blendFuncSeparate(b0, b1, b2, b3); gl.disable(gl.BLEND); for (let k = 0; k < 8; k++) if (h[k] >= 0) ext.vertexAttribDivisorANGLE(h[k], 0); M.draws++;
  }
  function draw() {
    const F = HU.frame, mir = L116.refl; if (!M.ready || !F || IN.on || bmOn || !born) return; const t0 = performance.now(); const n = fill(mir); if (!n) return; if (!prog) prog = mkProg(VS(), FS()); if (!prog.la) { prog.la = []; for (const k of ['aP', 'aN', 'aK', 'aU', ...PRO]) if (prog.a[k] >= 0) prog.la.push(prog.a[k]); }
    const u = prog.u, a = prog.a, unit = gl.getParameter(gl.ACTIVE_TEXTURE), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE), bl = gl.isEnabled(gl.BLEND); if (cull) gl.disable(gl.CULL_FACE); if (bl) gl.disable(gl.BLEND);
    for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); KEEP[i] = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tx[i]); }
    L.sc = F.sk.sc; L.lvl = F.sk.lvl; L.amb = F.amb; L.fogNear = F.fogNear; L.fogFar = F.fogFar; L.fogCol = F.fogCol; if (SHN && !mir) shade(n); LS._pr = prog; gl.useProgram(prog.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uC, 2); enableAttrs.apply(null, prog.la); div(a, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    /* three distances; the first three groups with their wings folded on the back, the others with them open */ for (let g = 0; g < 6; g++) { if (!GRP[g]) continue; const lod = min(2, g % 3 + (mir ? 1 : 0)), q = J.lod[lod], s = g > 2 ? q.cut[1] : 0, m = (g > 2 ? q.cut[3] : q.cut[2]) - s; gl.uniform1f(u.uNear, lod ? lod > 1 ? 0 : .5 : 1); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(a.aP, 4, gl.SHORT, false, 20, q.v); if (a.aN >= 0) gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 20, q.v + 8); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, false, 20, q.v + 12); if (a.aU >= 0) gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, 20, q.v + 16);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 8; k++) { const l = a[PRO[k]]; if (l >= 0) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, IW * 4, OFF[g] * IW * 4 + k * 16); } ext.drawElementsInstancedANGLE(gl.TRIANGLES, m, gl.UNSIGNED_SHORT, q.i + s * 2, GRP[g]); M.draws++; M.tris += m / 3 * GRP[g]; }
    div(a, 0); for (let i = 2; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, KEEP[i]); KEEP[i] = null; } gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (bl) gl.enable(gl.BLEND); M.ms += (performance.now() - t0 - M.ms) * .05;
  }
  HH.on('drawAmbient:after', () => { try { draw(); } catch (e) { bad('draw', e); } finally { try { restoreProgE(); } catch (_) {} } }, { id: 'claude1/gull16', owner: 'claude1', order: 37 });
  HH.on('render:before', () => { if (L116.refl) return; { const t = performance.now() * .001; M.frame(cl(t - gt, .004, .1)); gt = t; } M.lastDraws = M.draws; M.lastTris = M.tris; M.draws = M.tris = 0; if (SKY.birds && SKY.birds.length) SKY.birds = []; if (!asked && running && !IN.on && TS) M.load(); }, { id: 'render@gull16', owner: 'claude1', order: 15 });

  /* ---------- for tests and the makers' photo mode ---------- */
  M.list = () => { const r = []; for (let i = 0; i < CAP; i++) r.push({ i, x: +X[i].toFixed(2), y: +Y[i].toFixed(2), z: +Z[i].toFixed(2), yaw: +A[i].toFixed(3), v: +V[i].toFixed(2), vy: +VY[i].toFixed(2), bank: +B[i].toFixed(3), beat: +AM[i].toFixed(2), lift: +LF[i].toFixed(2), over: +(Y[i] - top(X[i], Z[i])).toFixed(2), d: +DIST[i].toFixed(1), mode: MD[i], s: ['air', 'down', 'stand', 'up'][SS[i]], does: SS[i] === STAND ? NAMES[BH[i]] : '', near: +NV[i].toFixed(2), sit: +SIT[i].toFixed(1), want: WN[i], away: OUT[i], young: +DR[i].toFixed(2), out: HH.shore16 && HH.shore16.full ? +HH.shore16.out(X[i], Z[i]).toFixed(1) : null }); return r; };
  M.net = () => ({ on: M.on, err: M.err, ready: M.ready, draws: M.lastDraws, tris: M.lastTris, ms: +M.ms.toFixed(3), stepMs: +M.stepMs.toFixed(3), beats: M.beats, calls: M.calls, wind: +wind.toFixed(2) });
  /* one bird in a given moment of its flight, for a picture: still until M.still = false */
  M.set = (i, o) => { if (!born) birth(); M.still = true; M.t = 1; if (o.only) M.only = i; X[i] = o.x; Y[i] = o.y; Z[i] = o.z; A[i] = o.yaw || 0; B[i] = o.bank || 0; PI_[i] = o.pitch ?? .06; PH[i] = o.ph || 0; AM[i] = o.beat || 0; FAN[i] = o.fan ?? .15; SPR[i] = o.spread ?? .92; DR[i] = o.young || 0; SD[i] = o.seed ?? .5; HT[i] = o.look || 0; CA[i] = o.call || 0; OUT[i] = 0; SS[i] = AIR; GW[i] = 0; DN[i] = o.feet || 0; OP[i] = 1; LI[i] = 255;
    if (o.stand) { SS[i] = STAND; Y[i] = o.y ?? gnd(o.x, o.z); AM[i] = 0; LD[i] = o.since ?? 9; OP[i] = 1 - sm(.14, .62, LD[i]); GW[i] = 1; WV[i] = 0; BH[i] = max(0, NAMES.indexOf(o.stand)); BU[i] = o.at ?? 2; BT[i] = 9; NV[i] = o.near || 0; SIT[i] = 99; plant(i); lit(i); for (let k = 0; k < 20; k++) pose(i, .3); } return Y[i]; };
  /* a bird that is about to come down at a place, and one that leaves it */
  M.land = (i, x, z, from, yaw) => { if (!born) birth(); PX[i] = x; PZ[i] = z; PY[i] = gnd(x, z); const a = yaw || 0, d = from || 15; X[i] = x + sin(a) * d; Z[i] = z + cos(a) * d; Y[i] = PY[i] + 3; A[i] = a; V[i] = 8.5; VY[i] = -.4; B[i] = 0; OUT[i] = 0; SS[i] = AIR; GW[i] = DN[i] = TO[i] = 0; OP[i] = 1; WN[i] = 1; return comeDown(i); }; M.leave = leave; M.perchNear = perch; M.P = [PX, PY, PZ]; M.FT = FT; M.S = SS;
  M.frame = dt => { gdt = dt; FR++; M.guests = gk; gk = 0; }; M.again = () => { asked = false; M.fresh = '.' + (performance.now() | 0); return M.load(); }; M.step = tick; M.birth = () => { born = ''; M.still = false; M.only = null; }; M.X = X; M.Y = Y; M.Z = Z;
  return M;
})();
/* ===================== [GULLS 16] END ===================== */
