/* ===================== [GULLS 16] BEGIN · owner claude1 · HH.gull16 =====================
   The yellow-legged gull (gaviota patiamarilla, Larus michahellis atlantis): the big grey and white gull of these cliffs, and the birds in the sky over the island. Until now the sky had two flocks of six
   cubes each that beat their wings without a pause, over land and sea alike (009, 049). They are gone.

   What it does
     the bird     life size, 1.4 m from tip to tip, measured on photographs from the islands: slate-grey back, white head, black wing ends with their white spots, yellow bill with the red mark, yellow
                  webbed feet drawn back under the tail. Young ones are brown and streaked, and each feather changes for itself, so there is every age between;
     its flight   worked out from its weight on the air, not played: it leans into a turn and the turn follows from the lean; it sinks slowly while it glides; a few deep beats win the height back; where
                  the wind climbs a slope it hangs and circles without a beat. The hand folds on the way up and bends up on the way down. It keeps its head level whatever the body does;
     where        along the cliffs and the surf, out over the water, seldom far inland. It goes round what stands in its way. By night and in a storm they are not in the air;
     voice        the island's own gull, from the bird that opens its bill.
   One system: wind (WEB16.W), storm and rain (WX), the shore (HH.shore16), the ground (terrainHeights), the clock (gameHour), the one soundscape. The feathers' light is the turnstone's (HH.turnstone16.glsl).
   Research, sources, what is guessed: docs/research/GULLS.md. The model: tools/animals/gull.
   Cost: nothing is made in play. Twelve birds; each thinks five times a second, in turn. At most six draws. ?gulls=off turns it off. */
HH.gull16 = (() => {
  const Q = typeof location !== 'undefined' ? location.search : '', M = { on: !/[?&]gulls=off/.test(Q), ready: false, err: null, draws: 0, tris: 0, ms: 0, stepMs: 0, calls: 0, beats: 0, hold: false, want: null }, TS = HH.turnstone16;
  if (!M.on || typeof LEADSKIN16 === 'undefined' || !IB.ext || !TS || !TS.glsl) return M;
  const LS = LEADSKIN16, CAP = 12, IW = 36, { min, max, abs, sin, cos, floor, hypot, atan2, exp, tan, PI } = Math, TW = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, f32 = n => new Float32Array(n), wrap = a => a - TW * Math.round(a / TW);
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); console.warn('gulls', w, e); } };
  let rs = 20270101; const rnd = () => { rs = Math.imul(rs ^ rs >>> 15, 2246822519) + 1831565813 | 0; return ((rs ^ rs >>> 13) >>> 0) / 4294967296; };
  const low = () => S.quality === 0 || !!S.phone1202;
  /* how high the ground or the water is: one look into the island's own list */
  const top = (x, z) => { const i = x | 0, k = z | 0; return i < 0 || k < 0 || i >= SX || k >= SZ ? SEA : max(SEA, terrainHeights[i + k * SX] + 1); };

  /* ---------- the birds ---------- */
  const X = f32(CAP), Y = f32(CAP), Z = f32(CAP), A = f32(CAP), V = f32(CAP), B = f32(CAP), VY = f32(CAP), PI_ = f32(CAP), GX = f32(CAP), GZ = f32(CAP), HB = f32(CAP), YD = f32(CAP), LF = f32(CAP), TM = f32(CAP), PH = f32(CAP), AM = f32(CAP), GLD = f32(CAP), SD = f32(CAP), DR = f32(CAP), FAN = f32(CAP), SPR = f32(CAP), CA = f32(CAP), HY = f32(CAP), HT = f32(CAP), LK = f32(CAP), TH = f32(CAP), DIST = f32(CAP), LAG = f32(CAP), AT = f32(CAP), AV = new Int8Array(CAP), MD = new Uint8Array(CAP), NB = new Int8Array(CAP), CD = new Int8Array(CAP), OUT = new Uint8Array(CAP);
  const GO = 0, ROUND = 1; let born = '', callT = 6, wx = 0, wz = 0, wind = 0;
  const night = () => { const h = typeof gameHour === 'function' ? gameHour() : 12; return h < 6.1 || h > 19.7; }, rough = () => WX.kind === 'storm' || WX.s > .6 || WX.r > .85;
  /* where to next: a place on the tide line or a little out, mostly not far; one in two near her when she is at the shore */
  function goal(i) {
    const S_ = HH.shore16; MD[i] = GO; TM[i] = 30; let bx = X[i], bz = Z[i], b = -1e9; const her = i < 6 && S_ && S_.full && S_.out(P.x, P.z) > -45, cx = her ? P.x : X[i], cz = her ? P.z : Z[i];
    for (let k = 0; k < 9; k++) { const a = rnd() * TW, r = her ? 12 + 62 * rnd() : 35 + 90 * rnd(), x = cx + cos(a) * r, z = cz + sin(a) * r, o = S_ && S_.full ? S_.out(x, z) : 0; if (x < -50 || z < -50 || x > SX + 50 || z > SZ + 50) continue; const q = -abs(o - 4) * (o < 0 ? 2.2 : 1) - 18 * rnd() - (hypot(x - X[i], z - Z[i]) < 18 ? 30 : 0); if (q > b) { b = q; bx = x; bz = z; } }
    GX[i] = bx; GZ[i] = bz; const o = S_ && S_.full ? S_.out(bx, bz) : 0; HB[i] = o > 5 && rnd() < .4 ? 1.6 + 3 * rnd() : 5 + 15 * rnd() * rnd();   // low over the water, or up along the cliff
  }
  function birth() {
    born = SEED + ':' + SX; for (let i = 0; i < CAP; i++) { const a = i / CAP * TW + rnd(); X[i] = SX / 2 + cos(a) * SX * .42; Z[i] = SZ / 2 + sin(a) * SZ * .42; SD[i] = (i * .618 + .13) % 1; DR[i] = i % 4 === 1 ? 1 : i % 4 === 3 ? .15 + .5 * rnd() : 0; V[i] = 10; A[i] = rnd() * TW; B[i] = VY[i] = AM[i] = 0; AV[i] = 0; GLD[i] = rnd() * 3; PH[i] = rnd() * TW; SPR[i] = .92; FAN[i] = .15; TH[i] = i / CAP * .2; HT[i] = 0; CA[i] = 0; OUT[i] = 0; goal(i); X[i] = mix(X[i], GX[i], .8); Z[i] = mix(Z[i], GZ[i], .8); Y[i] = top(X[i], Z[i]) + HB[i] + 4; YD[i] = Y[i]; }
  }
  /* five times a second: what lies ahead, how the wind climbs here, what it wants */
  function think(i) {
    const s = sin(A[i]), c = cos(A[i]), vx = -s * V[i] + wx, vz = -c * V[i] + wz, here = top(X[i], Z[i]); let h = here, wall = false; for (let k = 1; k < 9; k++) { const t = k * .45, q = top(X[i] + vx * t, Z[i] + vz * t); if (q + 2.2 - Y[i] > 1.5 * t) wall = true; if (q - (k > 5 ? 1.5 : 0) > h) h = q - (k > 5 ? 1.5 : 0); }
    /* rock ahead that it can't climb over: away from it, to the side where the ground is lower */
    if (wall) { if (!AV[i]) { let l = 0, r = 0; for (let k = 1; k < 4; k++) { const d = k * 6; l += top(X[i] - sin(A[i] + .9) * d, Z[i] - cos(A[i] + .9) * d); r += top(X[i] - sin(A[i] - .9) * d, Z[i] - cos(A[i] - .9) * d); } AV[i] = l < r ? 1 : -1; } AT[i] = .5; if (MD[i] === ROUND) CD[i] = AV[i]; }
    const l = wind || 1, ux = wx / l, uz = wz / l, a = top(X[i] + ux * 10, Z[i] + uz * 10), b = top(X[i] - ux * 6, Z[i] - uz * 6); LF[i] = cl((a - b) / 16, 0, 1.2) * wind * .55 * exp(-max(0, Y[i] - max(a, here) - 2) / 13);
    const S_ = HH.shore16, o = S_ && S_.full ? S_.out(X[i], Z[i]) : 0; YD[i] = h + HB[i] + (h > SEA + 1.5 ? 4.5 + 6 * sm(5, 16, -o) : 0);   // over the land it keeps above the trees
    if (MD[i] === ROUND) { if (TM[i] <= 0) goal(i); } else { const d = hypot(GX[i] - X[i], GZ[i] - Z[i]); if (TM[i] <= 0) goal(i); else if (d < 11) { if (rnd() < .55 || LF[i] > .7) { MD[i] = ROUND; TM[i] = 7 + 16 * rnd() + LF[i] * 6; CD[i] = wrap(atan2(-(GX[i] - X[i]), -(GZ[i] - Z[i])) - A[i]) > 0 ? 1 : -1; } else goal(i); } }
    if ((night() || rough()) && !M.hold) { if (!OUT[i]) { OUT[i] = 1; const q = atan2(X[i] - SX / 2, Z[i] - SZ / 2); GX[i] = SX / 2 + sin(q) * SX * 1.1; GZ[i] = SZ / 2 + cos(q) * SZ * 1.1; MD[i] = GO; TM[i] = 1e6; HB[i] = 8; } } else if (OUT[i]) { OUT[i] = 0; goal(i); }
    if (LK[i] <= 0) { LK[i] = .8 + 2.5 * rnd(); HY[i] = rnd() < .5 ? 0 : (rnd() - .5) * 1.5; }
  }
  const SINK = .42, G_ = 9.81;
  function fly(i, dt) {
    TM[i] -= dt; LK[i] -= dt; const away = OUT[i] && hypot(X[i] - SX / 2, Z[i] - SZ / 2) > SX * 1.02; if (away) return;
    /* the way it wants to head, the wind allowed for; then the lean, and only from the lean the turn */
    let want; if (MD[i] === ROUND) want = .50 * CD[i] * (1 + .25 * sin(TM[i] * .9 + i)); else { let dx = GX[i] - X[i], dz = GZ[i] - Z[i]; const d = hypot(dx, dz) || 1; dx = dx / d * V[i] - wx; dz = dz / d * V[i] - wz; want = cl(wrap(atan2(-dx, -dz) - A[i]) * 1.1, -.72, .72); if (abs(want) < .05) want = .05 * sin(PH[i] * .1 + i * 3 + TM[i] * .6); }
    if (AV[i]) { want = .85 * AV[i]; if ((AT[i] -= dt) < 0) AV[i] = 0; }
    B[i] += cl(want - B[i], -1, 1) * min(1, dt * (AV[i] ? 4 : 2.1)); A[i] = wrap(A[i] + G_ * tan(B[i]) / max(V[i], 6) * dt);
    const up = YD[i] - Y[i], sink = SINK * (1 + 1.4 * B[i] * B[i]), lift = LF[i];
    /* beat or glide */
    if (NB[i] > 0) { PH[i] += TW * (2.55 + .35 * (SD[i] - .5) + .35 * cl(up, 0, 2)) * (sin(PH[i]) > -1 && cos(PH[i]) < 0 ? .90 : 1.12) * dt; if (PH[i] > TW) { PH[i] -= TW; M.beats++; if (--NB[i] <= 0) { if (up > 1.1) NB[i] = 3; else GLD[i] = (1.8 + 3.8 * rnd()) * (1 + lift); } } } else { GLD[i] -= dt; if (up > 1.4 && lift < sink + .15 || GLD[i] < 0 && lift < sink - .1 || V[i] < 8) { if (AM[i] < .05) PH[i] = 0; NB[i] = up > 3 ? 9 : 2 + floor(rnd() * 5); } else if (AM[i] > .02) PH[i] += TW * 2.4 * dt; }
    AM[i] += ((NB[i] > 0 ? .62 + .38 * cl(up * .5 + .3, 0, 1) : 0) - AM[i]) * min(1, dt * (NB[i] > 0 ? 7 : 4.5));
    const vy = NB[i] > 0 ? cl(up * .7, -.5, 2.3) : lift - sink - cl((-up - 2.5) * .22, 0, 2.4); VY[i] += (vy - VY[i]) * min(1, dt * 1.7); const fl = top(X[i] - sin(A[i]) * 1.5, Z[i] - cos(A[i]) * 1.5) + 1.3 - Y[i]; if (fl > 0) VY[i] = max(VY[i], 1.2 + fl * 3);
    const sp = max(7.6, (MD[i] === ROUND ? 8.8 : 10.6) + .8 * SD[i] - VY[i] * .9); V[i] += (sp - V[i]) * min(1, dt * .8); X[i] += (-sin(A[i]) * V[i] + wx) * dt; Z[i] += (-cos(A[i]) * V[i] + wz) * dt; Y[i] += VY[i] * dt;
    PI_[i] += (atan2(VY[i], V[i]) * .55 + .05 + (9.5 - V[i]) * .03 - PI_[i]) * min(1, dt * 3); FAN[i] += ((MD[i] === ROUND ? .60 : .22) + abs(B[i]) * .4 - FAN[i]) * min(1, dt * 2); SPR[i] += (cl(1.02 - (V[i] - 8) * .035, .8, 1) - SPR[i]) * min(1, dt * 2); HT[i] += (HY[i] - HT[i]) * min(1, dt * 9); if (CA[i] > 0) CA[i] -= dt;
  }
  function call() { let b = -1, bd = 75; for (let i = 0; i < CAP; i++) if (!OUT[i] && DIST[i] < bd && rnd() < .7) { bd = DIST[i]; b = i; } if (b < 0) return; CA[b] = .62; M.calls++; try { const e = window.HearthSoundtrack?.engines?.island, dx = X[b] - camEx, dz = Z[b] - camEz, l = hypot(dx, dz) || 1; if (e && HU.pose !== 'studio') e.play('gull', { pan: cl((dx * cos(P.yaw) - dz * sin(P.yaw)) / l, -1, 1) * .8, distance: bd, gain: .7 }, { key: 'gull16-' + (b & 1), cooldown: 2500 }); } catch (_) {} }
  let turn = 0; function tick(dt) {
    const t0 = performance.now(); if (!M.ready || IN.on || !running) return; if (born !== SEED + ':' + SX) birth(); if (M.still) return; dt = min(dt, .1);
    const W = WEB16.W, g = typeof windNow === 'function' ? windNow() : .4; wind = 7.5 * g; const d = W.dirFrom || 0; wx = -sin(d) * wind * .55; wz = cos(d) * wind * .55; wind = hypot(wx, wz);
    for (let i = 0; i < CAP; i++) { DIST[i] = hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz); if ((TH[i] -= dt) < 0) { TH[i] += .2; if (TH[i] < 0) TH[i] = .2; think(i); } if (DIST[i] > 130) { LAG[i] += dt; if ((turn + i & 3) === 0) { fly(i, min(.12, LAG[i])); LAG[i] = 0; } } else { fly(i, dt + LAG[i]); LAG[i] = 0; } } turn++;
    if ((callT -= dt) < 0) { callT = 5 + 14 * rnd(); if (!M.hold) call(); } M.stepMs += (performance.now() - t0 - M.stepMs) * .05;
  }
  HH.on('tick:filter', (r, dt) => { try { tick(typeof dt === 'number' && dt < 1 ? dt : .016); } catch (e) { bad('tick', e); } return r; }, { id: 'tick@gull16', owner: 'claude1', order: 15471, stage: 'tick#25', direct: null });

  /* ---------- the model and its light: the turnstone's shader, with what is a gull's put in ---------- */
  let J = null, vb = null, ibuf = null, inst = null, tx = [null, null, null], prog = null, asked = false; const D = f32(CAP * IW), GRP = new Int16Array(6), OFF = new Int16Array(6), ORD = new Int16Array(CAP), GOF = new Int8Array(CAP), ext = IB.ext;
  const swap = (s, L) => { for (const [a, b] of L) { if (s.split(a).length !== 2) throw Error('the turnstone\'s shader has changed: ' + a.slice(0, 60)); s = s.replace(a, () => b); } return s; };
  const VS = () => swap(TS.glsl.VS(J), [['p*=k>9.5?1.:.965+.07*fract(i7.y*7.3);', `p*=${J.size.toFixed(3)}*(.965+.07*fract(i7.y*7.3));`],
    /* standing, the trunk slopes; in the air it lies level, and the wings with the wind, not with the trunk */ ['nx*sl+n.z*cl,nz);p=tr(p);n=td(n);', 'nx*sl+n.z*cl,nz);p=rx(p-SHO,.24*i6.x)+SHO;n=rx(n,.24*i6.x);p=tr(p);n=td(n);'],
    /* and the belly is drawn in, the tail long */ ['else{p+=n*(i1.w*.0042', 'else{p.y=mix(p.y,.0765+(p.y-.0765)*.78,i6.x*(1.-w));p+=n*(i1.w*.0042'], ['p.x+=f*.0009;', 'p.x+=f*.0009;p.z*=1.15;'],
    /* the feet trail under the tail, soles up */ ['up>0.?1.2:F.w', 'up>0.?2.8:F.w'], ['p=mix(p,tr(vec3(HIP.x*.6*sd,.052,.004)),min(1.,up)*.93);', 'p=mix(p,tr(vec3(HIP.x*.6*sd,.052,.004)),min(1.,up)*.5);p.y+=.0125*step(.001,up)*i6.x;']]), FS = () => swap(TS.glsl.FS(), [
    /* a pale yellow eye with a small pupil, in a red ring; brown in the young */
    ['vec3 c=mix(vec3(.115,.066,.042),vec3(.030,.020,.016),smoothstep(.60,.90,r));c=mix(vec3(.012,.010,.010),c,smoothstep(.50,.62,r));', 'float yo=smoothstep(.2,.9,vM.x);vec3 c=mix(mix(vec3(.84,.76,.47),vec3(.17,.11,.07),yo),mix(vec3(.60,.50,.26),vec3(.06,.04,.03),yo),smoothstep(.45,.85,r));c=mix(vec3(.012,.010,.010),c,smoothstep(.33,.40,r));'],
    ['mix(vec3(.098,.080,.072),vec3(.055,.048,.050),clamp(vM.x-2.*step(1.5,vM.x),0.,1.))', 'mix(vec3(.72,.19,.055),vec3(.13,.11,.10),yo)'],
    /* from below: the white lining and the grey shine through, the black ends stay black; a young one is brown there */
    ['und*(.80-.42*smoothstep(.60,.95,1.-min(c.r,c.g)*3.)*step(3.5,st))', 'und*(.74-.70*smoothstep(.55,.85,1.-min(c.r,c.g)*3.))*(1.-.62*dr)'] ]);
  const tex = im => { const t = gl.createTexture(), was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && !low()) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.bindTexture(gl.TEXTURE_2D, was); return t; };
  M.from = 'characters/animals/gull'; M.load = async () => { if (asked) return; asked = true; try { const r = M.from, v = '?v=1' + (M.fresh || ''), rest = () => new Promise(q => setTimeout(q, 40)), [j, b, a, c, e] = await Promise.all([fetch(r + '.json' + v).then(q => q.json()), fetch(r + '.bin' + v).then(q => q.arrayBuffer()), ASTC1500.image(r + '-adult.jpg' + v), ASTC1500.image(r + '-young.jpg' + v), ASTC1500.image(r + '-relief.jpg' + v)]);   /* one thing a picture */
      J = j; await rest(); const T = [a, c, e]; for (let k = 0; k < 3; k++) { tx[k] = tex(T[k]); await rest(); } const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b, gl.STATIC_DRAW); inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); await rest(); prog = mkProg(VS(), FS()); M.ready = true; } catch (e) { bad('load', e); } };

  /* ---------- the wings. Up and down go by a sine; on the way up (c above 0) the hand folds and hangs, on the way down it is stretched and its feathers bend up. The body rides on it ---------- */
  const LEVEL = .24; function put(o, i) {
    const p = PH[i], a = AM[i], s = sin(p), c = cos(p), c2 = cos(p - .55), fold = a * max(0, c2), W = WEB16.W, j = (sin(M.t * 3.1 + i * 7) * .5 + sin(M.t * 7.7 + i * 3) * .3) * .05 * min(1, wind * .25), pc = PI_[i] + .035 * a * c, ro = B[i] + j * .7;
    D[o] = X[i]; D[o + 1] = Y[i] + .034 * a * c; D[o + 2] = Z[i]; D[o + 3] = A[i]; D[o + 4] = pc - LEVEL; D[o + 5] = ro; D[o + 6] = 0; D[o + 7] = 0;
    const ca = sm(0, .12, CA[i]) * sm(.62, .45, CA[i]); D[o + 8] = 0; D[o + 9] = -.020 + .005 * ca; D[o + 10] = -.027 - .002 * ca; D[o + 11] = LEVEL - pc * .9 - .10 + .25 * ca; D[o + 12] = HT[i] - B[i] * .25; D[o + 13] = -ro * .82; D[o + 14] = ca * .42; D[o + 15] = 0;
    for (let q = 0; q < 2; q++) { const w = o + 16 + q * 4; D[w] = (q ? -1 : 1) * .0085; D[w + 1] = .0555 - (pc - LEVEL) * .062; D[w + 2] = .058; D[w + 3] = 4.02; }
    D[o + 24] = SPR[i] - .30 * fold; D[o + 25] = .15 + j + a * (.08 + .50 * s); D[o + 26] = -.20 + a * (.12 - .50 * max(0, c2) + .10 * max(0, -c2)); D[o + 27] = FAN[i]; D[o + 28] = DR[i]; D[o + 29] = SD[i]; D[o + 30] = WX.r > .3 ? .3 : 0; D[o + 31] = 255; D[o + 32] = D[o + 33] = D[o + 34] = 0; D[o + 35] = 9;
  }
  function fill(all) {
    const lw = low(), n0 = lw ? 5 : 10, n1 = lw ? 18 : 36, far = lw ? 190 : 330; let n = 0; GRP.fill(0); for (let i = 0; i < CAP; i++) { if (M.only != null && i !== M.only) continue; const d = DIST[i] = hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz); if (d > far || !all && !frusSphere(X[i], Y[i], Z[i], .8)) continue; const g = d < n0 ? 0 : d < n1 ? 1 : 2; ORD[n] = i; GOF[n] = g; GRP[g]++; n++; }
    let o = 0; for (let g = 0; g < 3; g++) { OFF[g] = o; o += GRP[g]; GRP[g] = 0; } for (let j = 0; j < n; j++) { const g = GOF[j]; put((OFF[g] + GRP[g]++) * IW, ORD[j]); } if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, n * IW)); } return n;
  }
  const PRO = ['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7'], KEEP = [null, null, null], L = { sc: null, lvl: 1, amb: .4, sunF: 1, bl: 0, fogNear: 0, fogFar: 0, fogCol: null, lab: null }, div = (a, v) => { for (let k = 0; k < 8; k++) { const l = a[PRO[k]]; if (l >= 0) ext.vertexAttribDivisorANGLE(l, v); } };
  function draw() {
    const F = HU.frame, mir = L116.refl; if (!M.ready || !F || IN.on || bmOn || !born) return; const t0 = performance.now(); M.t = M.still ? M.t : t0 * .001 % 1000; const n = fill(mir); if (!n) return; if (!prog) prog = mkProg(VS(), FS()); if (!prog.la) { prog.la = []; for (const k of ['aP', 'aN', 'aK', 'aU', ...PRO]) if (prog.a[k] >= 0) prog.la.push(prog.a[k]); }
    const u = prog.u, a = prog.a, unit = gl.getParameter(gl.ACTIVE_TEXTURE), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE), bl = gl.isEnabled(gl.BLEND); if (cull) gl.disable(gl.CULL_FACE); if (bl) gl.disable(gl.BLEND);
    for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); KEEP[i] = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tx[i]); }
    L.sc = F.sk.sc; L.lvl = F.sk.lvl; L.amb = F.amb; L.fogNear = F.fogNear; L.fogFar = F.fogFar; L.fogCol = F.fogCol; LS._pr = prog; gl.useProgram(prog.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uC, 2); enableAttrs.apply(null, prog.la); div(a, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    for (let g = 0; g < 3; g++) { if (!GRP[g]) continue; const lod = min(2, g + (mir ? 1 : 0)), q = J.lod[lod], s = q.cut[1], m = q.cut[3] - s; gl.uniform1f(u.uNear, lod ? lod > 1 ? 0 : .5 : 1); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(a.aP, 4, gl.SHORT, false, 20, q.v); if (a.aN >= 0) gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 20, q.v + 8); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, false, 20, q.v + 12); if (a.aU >= 0) gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, 20, q.v + 16);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 8; k++) { const l = a[PRO[k]]; if (l >= 0) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, IW * 4, OFF[g] * IW * 4 + k * 16); } ext.drawElementsInstancedANGLE(gl.TRIANGLES, m, gl.UNSIGNED_SHORT, q.i + s * 2, GRP[g]); M.draws++; M.tris += m / 3 * GRP[g]; }
    div(a, 0); for (let i = 2; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, KEEP[i]); KEEP[i] = null; } gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (bl) gl.enable(gl.BLEND); M.ms += (performance.now() - t0 - M.ms) * .05;
  }
  HH.on('drawAmbient:after', () => { try { draw(); } catch (e) { bad('draw', e); } finally { try { restoreProgE(); } catch (_) {} } }, { id: 'claude1/gull16', owner: 'claude1', order: 37 });
  HH.on('render:before', () => { if (L116.refl) return; M.lastDraws = M.draws; M.lastTris = M.tris; M.draws = M.tris = 0; if (SKY.birds && SKY.birds.length) SKY.birds = []; if (!asked && running && !IN.on && TS) M.load(); }, { id: 'render@gull16', owner: 'claude1', order: 15 });

  /* ---------- for tests and the makers' photo mode ---------- */
  M.list = () => { const r = []; for (let i = 0; i < CAP; i++) r.push({ i, x: +X[i].toFixed(2), y: +Y[i].toFixed(2), z: +Z[i].toFixed(2), yaw: +A[i].toFixed(3), v: +V[i].toFixed(2), vy: +VY[i].toFixed(2), bank: +B[i].toFixed(3), beat: +AM[i].toFixed(2), lift: +LF[i].toFixed(2), over: +(Y[i] - top(X[i], Z[i])).toFixed(2), d: +DIST[i].toFixed(1), mode: MD[i], away: OUT[i], young: +DR[i].toFixed(2), out: HH.shore16 && HH.shore16.full ? +HH.shore16.out(X[i], Z[i]).toFixed(1) : null }); return r; };
  M.net = () => ({ on: M.on, err: M.err, ready: M.ready, draws: M.lastDraws, tris: M.lastTris, ms: +M.ms.toFixed(3), stepMs: +M.stepMs.toFixed(3), beats: M.beats, calls: M.calls, wind: +wind.toFixed(2) });
  /* one bird in a given moment of its flight, for a picture: still until M.still = false */
  M.set = (i, o) => { if (!born) birth(); M.still = true; M.t = 1; if (o.only) M.only = i; X[i] = o.x; Y[i] = o.y; Z[i] = o.z; A[i] = o.yaw || 0; B[i] = o.bank || 0; PI_[i] = o.pitch ?? .06; PH[i] = o.ph || 0; AM[i] = o.beat || 0; FAN[i] = o.fan ?? .15; SPR[i] = o.spread ?? .92; DR[i] = o.young || 0; SD[i] = o.seed ?? .5; HT[i] = o.look || 0; CA[i] = o.call || 0; OUT[i] = 0; return Y[i]; };
  M.again = () => { asked = false; M.fresh = '.' + (performance.now() | 0); return M.load(); }; M.step = tick; M.birth = () => { born = ''; M.still = false; M.only = null; }; M.X = X; M.Y = Y; M.Z = Z;
  return M;
})();
/* ===================== [GULLS 16] END ===================== */
