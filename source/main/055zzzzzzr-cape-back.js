/* ===================== [CAPE BACK 16] BEGIN · owner claudeA · HH.capeBack16 =====================
   What: Lisuna may lay her father's cape over Aulinai's face on the beach. Then it is gone, and she is cold. Three ways out of that:
     1. Given: she stands there shivering near Oren. He takes his own off and puts it round her; she may keep it or give it back. While she has his, he goes without.
     2. Made: two goat hides of her own killing, pegged out to dry on the ground by her mother's door. She and Ralena sew them, one stitch for each press.
     3. Taken back: she goes back to the beach, takes the stones off and lifts it off Aulinai's face. She covers her with palm leaves, or doesn't. Her mother knows.
   Why: Jessie, 25 Dec 2026, asked what happens when the cape is gone: "All of the above" (cold until someone gives theirs; she makes a new one from goat hides; she goes back and takes it).
   Seen, not told: only what is said is written (Jessie, 26 Dec 2026).
   Research (docs/CLOTHING.md): [S] goat hides sewn into capes (tamarcos) with thongs or gut, holes made with bone awls. [G] pegged out on the ground to dry, two hides to a cape, the hours, and who says what.
   Frame rules: nothing new is made in a frame; the pegged hides are two small baked shapes, drawn within 45 m; the place by the door is worked out once a house.
   Saves: closet16.other (0 none, 1 Oren's, 2 the new one); prep16.cape16 { used, back, told, no }, optional. */
HH.capeBack16 = (() => {
  'use strict';
  const X = { on: true, err: null, bare: 0, chill: 0, open: null, spot: null, n: 0 }, K = HH.closet16, M = HH.mark16; if (!K || !M || typeof CLOTHES16 === 'undefined') return X;
  const C = CLOTHES16, bad = (e, w) => { X.err = w + ': ' + String(e && e.stack || e).slice(0, 260); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const person = n => { try { const e = campaignPerson70(n); return e && !e.dead && !e.hidden ? e : null; } catch (_) { return null; } }, rec = p => p.cape16 ??= { used: 0, back: 0, told: 0, no: -99 }, hour = p => (p.marks16 && p.marks16.h) || 0;
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} };
  const hides = p => Math.max(0, ((p.hunt16 && p.hunt16.kills) || []).reduce((a, k) => a + (k.st === 'home' && (k.kind === 'goat' || k.kind === 'kid' || k.kind === 'meat') ? 1 : 0), 0) - (p.cape16 ? p.cape16.used : 0));
  const without = () => K.gone && !K.other;

  /* ---------- how cold it is on her: the same sum as the cold of FIRE16 (055zzk) ---------- */
  function cold() {
    try { const f = K.felt(); if (!f || C.st.cape) return false; const a = MORTAL16.weatherAt(P.x, P.z), fire = FIRE16.heatAt(P.x, P.z), e = a.t + fire - a.wind * f.wind * 3 * cl((34 - a.t) / 12, 0, 1) - (a.rain > .05 ? 3 : 0) + f.warm; return e < 16 && sunFrac(Math.floor(P.x), Math.floor(P.y + 1.2), Math.floor(P.z)) !== 0; } catch (_) { return false; }
  }

  /* ---------- the hides on the ground by the door ---------- */
  const HAIR = [[.105, .078, .056], [.36, .26, .18]], RAW = [[.60, .47, .335], [.52, .385, .265]];
  /* the flesh side of a dried hide: cream going to brown where fat and glue have dried on, darker blotches, a fine grain, a net of veins. All of it runs smoothly from point to point */
  const skin = (x, z, w) => { const a = vn82(x * 4 + w * 9, 2.3, z * 4 + 5), b = vn82(x * 11 + 3, 7.1 + w, z * 11), g = vn82(x * 38, 4.4, z * 38 + w), v = Math.abs(vn82(x * 6 + 20, 1.7 + w, z * 6) - .5); return .74 + .26 * a + .14 * b + .07 * g - .13 * Math.max(0, 1 - v / .035); };
  const h1 = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  /* a goat hide as it comes off: neck, four legs, a broad middle. r(a): how far the edge is from the middle, that way round */
  const edge = (a, k) => { const c = Math.cos(a), s = Math.sin(a), leg = (at, w, g) => { let d = Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))); return g * Math.exp(-d * d / w); }; return .40 / Math.sqrt(c * c * .62 + s * s * 1.5) + leg(.62, .018, .20) + leg(-.62, .018, .19) + leg(2.45, .020, .21) + leg(-2.45, .020, .20) + leg(0, .02, .11) + .012 * Math.sin(a * 9 + k) + .008 * Math.sin(a * 17 + k * 2); };
  for (const w of [0, 1]) C117_BUILD['pegHide16' + w] = d => {   /* skin side up, drawn tight; darker and stiffer toward the edge, with the hair curling round it */
    const P0 = (u, v) => { const a = u * 6.2832, r = edge(a, w * 3) * v, z = Math.cos(a) * r, x = Math.sin(a) * r; return [x, .018 + .010 * Math.sin(x * 9 + w) * Math.cos(z * 7) + .022 * Math.pow(v, 6) + .012 * v * Math.sin(a * 13 + w), z]; };
    mbGrid(d, 96, 26, P0, (u, v) => { const q = P0(u, v), n = skin(q[0], q[2], w), e = Math.pow(v, 5), b = Math.exp(-Math.pow(Math.sin(u * 3.1416) * v * 3.2, 2)) * .10, c = RAW[w]; return [(c[0] * (1 - e * .42) - b) * n, (c[1] * (1 - e * .48) - b) * n, (c[2] * (1 - e * .52) - b) * n]; });
    for (let i = 0; i < 520; i++) { const a = h1(i, 1, w) * 6.2832, r = edge(a, w * 3) * (.985 + .02 * h1(i, 2, w)), x = Math.sin(a) * r, z = Math.cos(a) * r, l = .018 + .026 * h1(i, 3, w), c = HAIR[w], k = .7 + .8 * h1(i, 4, w); mbCyl(d, [x, .030, z], [x * (1 + l / r) + .012 * (h1(i, 5, w) - .5), .014, z * (1 + l / r)], .0024, .0010, 3, [c[0] * k, c[1] * k, c[2] * k], false); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + .1, r = edge(a, w * 3) * .965, x = Math.sin(a) * r, z = Math.cos(a) * r, t = 1.09; mbCyl(d, [x * .995, -.06, z * .995], [x * t, .085 + .02 * h1(i, 6, w), z * t], .0085, .0065, 6, [.42, .31, .21], true); }
  };
  /* the ground by the door that is level enough for two women to sit on, with air round it for the lens */
  const YARD = { hx: NaN, hz: 0, n: -1, room: 0, slope: 0, v: 0, ok: false, x: 0, y: 0, z: 0, fx: 0, fz: 1, side: 1 };
  /* Two hides, two women on their knees at them and a lens in front need a place about four metres across with nothing in it. So it is measured to the edge of
     every stone drawn near it; the gap between the boulders at the door, level as it is, will not do. Looked for again only when more stones have been laid. */
  function yard() {
    const A = K.place(), h = A.h, G = HH.stones16, n = G ? G.n : 0; if (!A.ok || !h) return null; if (YARD.hx === h.x && YARD.hz === h.z && YARD.n === n) return YARD.ok ? YARD : null; YARD.hx = h.x; YARD.hz = h.z; YARD.n = n; YARD.ok = false; let best = -9;
    const dx = h.x + MID81 + .5, dz = h.z + MID81 + .5 + RL82;
    const free = (x, y, z) => { let m = G ? G.room(x, y, z, 2) : 2; for (const o of VLIGHT16.homes) m = Math.min(m, Math.hypot(o.x - x, o.z - z) - 5.9);   /* with the .8 it must have, clear of the earth banked against the wall */ return m; };
    for (let r = 2.6; r < 16; r += .6) for (let i = -13; i <= 13; i++) { const a = i * .13 * (r > 8 ? 1 : 1.6), x = dx + Math.sin(a) * r, z = dz + Math.cos(a) * r, y = c117Gy(x, z); if (Math.abs(y - A.y) > 2.2 || !standOK(Math.floor(x), Math.floor(y + .1), Math.floor(z)) || waterAt(x, y + .2, z)) continue; const room = free(x, y, z); if (room < .8) continue;
      let v = 1.4 - r * .05 - Math.abs(a) * .2 - (1.8 - Math.min(1.8, room)) * 1.1, slope = 0; for (let k = 0; k < 8; k++) { const b = k * .7854, X1 = x + Math.sin(b) * .95, Z1 = z + Math.cos(b) * .95; slope = Math.max(slope, Math.abs(c117Gy(X1, Z1) - y)); if (!standOK(Math.floor(X1), Math.floor(c117Gy(X1, Z1) + .1), Math.floor(Z1))) v -= .35; } v -= slope * 5; if (v <= best) continue;
      const ux = Math.sin(a), uz = Math.cos(a), cx = x + ux * 2.5, cz = z + uz * 2.5; if (!lawLOS(cx, y + 1.3, cz, x, y + .6, z)) v -= 1; if (G && (G.at(cx, y + 1.2, cz, .3) || G.between(cx, y + 1.2, cz, x, y + .4, z))) v -= 1; if (typeof lisunaLensRoom === 'function') v += cl(lisunaLensRoom(cx, y + 1.2, cz), -.6, .4); if (typeof lisunaGrowthBetween === 'function' && lisunaGrowthBetween(cx, y + 1.2, cz, x, y + .5, z)) v -= .8;
      if (v > best) { best = v; YARD.x = x; YARD.y = y; YARD.z = z; YARD.fx = ux; YARD.fz = uz; YARD.room = room; YARD.slope = slope; YARD.v = v; YARD.ok = v > -1.5; } }
    return YARD.ok ? YARD : null;
  }
  let shown = 0;
  function lie() { if (!shown || X.sewing) return; const Y = yard(); if (!Y) return; const d = Math.hypot(P.x - Y.x, P.z - Y.z); if (d > 45) return; for (let i = 0; i < Math.min(2, shown); i++) { const s = i ? .56 : -.56, x = Y.x + Y.fz * s, z = Y.z - Y.fx * s; c117Put('pegHide16' + i, c117TRS(x, c117Gy(x, z), z, Math.atan2(Y.fx, Y.fz) + (i ? .22 : -.13), 0, 0, .92)); } }

  /* ---------- on her way ---------- */
  let look = 0, near = '', tok = ''; X.asking = () => !!near || X.here;
  function path(dt, leg, use, p, ctx) {
    const story = ctx.story, r = rec(p); shown = K.other === 2 ? 0 : hides(p);
    /* the cape on Aulinai */
    const L = HH.lastLine16, B = L && L.spot; if (K.gone && B && L.covered === 'cape' && story.strandWith === 'cape' && Math.hypot(P.x - B.x - B.ax * .54, P.z - B.z - B.az * .54) < 1.7) { leg.hint = 'Y / E · Take Father’s cape back'; return use ? 'cape:back' : ' '; }
    /* what her mother says about it: she walks into the light of the door with it on */
    if (r.back && !r.told && C.st.cape && !K.other) { const e = person('Mira Vale'), d = e ? Math.hypot(e.x - P.x, e.z - P.z) : 99; if (d < 3 && Math.abs(e.y - P.y) < 1.7) { if (near !== 'Ralena') { near = 'Ralena'; try { npcSay(e, 'You went back for it.', 3400); } catch (_) {} } M.stand(e); leg.hint = 'Y / E · Answer Mother'; return use ? 'cape:told' : ' '; } if (near === 'Ralena' && d > 6) near = ''; }
    /* the hides by the door */
    if (without() || K.other === 1) { const n = hides(p), Y = n ? yard() : null; if (Y && Math.hypot(P.x - Y.x, P.z - Y.z) < 1.9 && Math.abs(P.y - Y.y) < 1.6) { const m = person('Mira Vale'), day = p.tod < .5 || p.tod > .985; if (n >= 2 && m && day) { leg.hint = 'Y / E · Sew the hides together'; return use ? 'cape:sew' : ' '; } } }
    /* Oren sees her shiver */
    if (!without()) { X.chill = 0; return ''; }
    if ((look -= dt) <= 0) { look = .5; const on = cold(); X.chill = cl(X.chill + (on ? .5 : -.8), 0, 60); }
    if (X.chill > 18 && hour(p) - r.no > 8 || near === 'Oren') { const e = person('Oren Clay'), d = e ? Math.hypot(e.x - P.x, e.z - P.z) : 99; if (d < 4 && Math.abs(e.y - P.y) < 1.8) { if (near !== 'Oren') { near = 'Oren'; try { npcSay(e, 'You’re shaking.', 3400); } catch (_) {} } M.stand(e); leg.hint = 'Y / E · Answer Oren'; return use ? 'cape:oren' : ' '; } if (near === 'Oren' && d > 7) { near = ''; r.no = hour(p); X.chill = 0; } }
    return '';
  }
  { const s0 = K.start; K.start = function (ctx, p) { const a = s0.apply(this, arguments); if (!a) return a; const t0 = a.tick, d0 = a.draw, st = a.stop; near = ''; tok = ''; look = 0;
    a.tick = function (dt, leg, use) { if (tok) { const r = tok; tok = ''; return r; } try { if (X.on && C.ready) { const r = path(dt, leg, use, p, ctx); X.here = !!r; if (r) return r === ' ' ? undefined : r; } } catch (x) { bad(x, 'path'); } return t0.apply(this, arguments); };
    a.draw = function () { d0 && d0.apply(this, arguments); try { if (X.on) lie(); } catch (x) { bad(x, 'hides'); } }; a.stop = function () { shown = 0; X.sewing = false; return st?.apply(this, arguments); }; return a; }; }
  /* before the spring's own prompt and the talk with whoever stands there (as the marks do, 055zzzzzzp) */
  { const W = HH.waterFood16; if (W && W.start) { const w0 = W.start; W.start = function (ctx, p) { const live = w0.apply(this, arguments); if (!live) return live; const t0 = live.tick; live.tick = function (dt, leg, use, meeting) { try { if (X.on && C.ready && !live.busy && !meeting) { const r = path(dt, leg, use, p, ctx); X.here = !!r; if (r && r !== ' ') return tok = r; if (r) return false; } } catch (x) { bad(x, 'path'); } return t0.apply(this, arguments); }; return live; }; } }

  /* ---------- whose back it is on ---------- */
  try { const l0 = isw117LookOf, BARE = new Map(); isw117LookOf = function () { const r = l0.apply(this, arguments); if (!r || r.name !== 'Oren Clay' || !(K.other === 1 || X.bare) || !r.L || !r.L.cape) return r; let b = BARE.get(r.key); if (!b) BARE.set(r.key, b = { ...r, L: { ...r.L, cape: null }, key: r.key + ':bare16' }); return b; }; } catch (x) { bad(x, 'look'); }

  /* ---------- 1. Oren gives his ---------- */
  /* a cape held up by its neck, between two hands, on the way from one back to another */
  const HOLD = { k: 0 }, W3 = new Float64Array(3);
  function oren(ctx, stage, done) {
    const { story, island } = ctx, p = story.prep16, r = rec(p), e = person('Oren Clay'); if (!e) return done(); let x = P.x, z = P.z, y = c117Gy(x, z), dx = e.x - x, dz = e.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const q = M.level(x, y, z, dx, dz); x = q[0]; z = q[1]; y = M.foot(x, z); dx = q[3]; dz = q[4]; const side = M.side(), ax = x + dx * .86, az = z + dz * .86, ay = M.foot(ax, az), yl = c117Yaw(dx, dz), ya = c117Yaw(-dx, -dz), mid = { x: (x + ax) / 2, y: y + 1.16, z: (z + az) / 2 }; P.x = x; P.z = z; P.y = y + .02; e.x = ax; e.z = az; e.y = ay + .02; e.vx = e.vz = 0; e.yaw = ya; X.bare = 0; X.hung = 0; near = '';
    const D = { me: null, him: null };
    stage(h => {
      D.him = c117Dna('Oren Clay').dna; D.me = c117Dna('Lisuna').dna; const R = HH.reach16; R.watch(D.him); R.watch(D.me);
      c117Cast('Lisuna', x, y, z, yl, 'watch', { ...h.says('Lisuna') }); c117Cast('Oren Clay', ax, ay, az, ya, 'watch', { ...h.says('Oren') });
      if (X.hung) { const w = R.of(D.him); if (w) { const a = 19 * 16 + 12, b = 21 * 16 + 12, mx = (w[a] + w[b]) / 2, my = (w[a + 1] + w[b + 1]) / 2, mz = (w[a + 2] + w[b + 2]) / 2; c117Put('capeHeld16', c117TRS(mx - dx * .05, my + .015, mz - dz * .05, Math.atan2(-dx, -dz) + .55 * side, 0, 0, 1)); } }
      h.camera(mid.x + dz * 2.0 * side, y + 1.34, mid.z - dx * 2.0 * side, mid);
    }, p.tod);
    const out = () => { X.bare = X.hung = 0; X.chill = 0; done(); }, keep = () => { K.other = 1; C.st.cape = 1; r.no = hour(p); try { remember68(e, 'cape16', 'Lisuna was shaking. I put my cape on her and she kept it.', 1); HH.openHunt16.view(p, 'oren', 2, 2, 1, false); } catch (_) {} };
    const give = () => { ctx.scene('Cape', 'Oren', '“It smells of them. You get used to it.”', 'warm', [['“What will you wear?”', () => { keep(); ctx.scene('Cape', 'Oren', '“I have goats. I’ll sleep in the middle.”', 'warm', [['Keep it.', out]]); }], ['Give it back.', () => { r.no = hour(p); ctx.scene('Cape', 'Oren', '“Then walk faster.”', 'warm', [['Go on.', out]]); }]]); };
    ctx.scene('Cape', 'Oren', '“You’re shaking. Where’s your father’s?”', 'guard', [['“With Aulinai.”', give], ['Say nothing.', give]]);
  }
  /* a sheet whose colour runs smoothly from point to point (031's mbGrid gives each little square one colour, and a hide drawn that way was a chequered board, 27 Dec) */
  const sheet = (d, nu, nv, f, g, flip) => { const W = nv + 1, P = [], C = [], N = [], at = (i, j) => P[Math.max(0, Math.min(nu, i)) * W + Math.max(0, Math.min(nv, j))]; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(f(i / nu, j / nv)); C.push(g(i / nu, j / nv)); }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), e = at(i, j + 1), q = flip ? -1 : 1, x = (b[1] - a[1]) * (e[2] - c[2]) - (b[2] - a[2]) * (e[1] - c[1]), y = (b[2] - a[2]) * (e[0] - c[0]) - (b[0] - a[0]) * (e[2] - c[2]), z = (b[0] - a[0]) * (e[1] - c[1]) - (b[1] - a[1]) * (e[0] - c[0]), l = Math.hypot(x, y, z) / q || 1; N.push([x / l, y / l, z / l]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const k = (i + a) * W + j + b; mbV(d, P[k], N[k], C[k]); } };
  HH.sheet16 = sheet;
  /* his cape while he holds it out by the neck: a whole goat's hide, bunched between two fists. Everything hangs from there: narrow at the top, in folds that run down and open, the two flanks swinging a
     little behind, the skin of the legs hanging lower than the rest, no edge straight. Hair outside, skin inside. Origin between his fists */
  C117_BUILD.capeHeld16 = d => {
    const FUR = [[.44, .315, .16], [.33, .23, .12], [.53, .405, .23]], leg = A => Math.exp(-Math.pow((A - .80) / .10, 2)), PH = (a, v) => a * 9.6 + .9 * Math.sin(v * 2.3 + a * 2.1) + .6,
      at = (u, v, o) => { const a = (u - .5) * 2, A = Math.abs(a), sp = v * v * (3 - 2 * v) * .35 + .65 * v, w = .072 + .185 * sp + .018 * Math.sin(v * 7.3 + (a > 0 ? 1.9 : 0)) * v, ph = PH(a, v), amp = .020 + .062 * sp * (1 - .30 * A), len = .80 + .045 * Math.sin(a * 4.3 + 1) + .035 * Math.sin(a * 11 + 2.2) + .15 * leg(A) - .05 * Math.pow(A, 6);
        return [a * w + amp * .42 * Math.sin(ph * 2 + .7), -.045 * Math.pow(A, 1.6) * (1 - v) - v * len + .012 * Math.sin(a * 5) * (1 - v), amp * Math.sin(ph) + amp * .30 * Math.sin(ph * 1.71 + v * 2.2) - .055 * A * A * sp + .03 * Math.sin(v * 2.6) + o * .005]; },
      fbm = (x, y, z) => vn82(x, y, z) * .55 + vn82(x * 2.3 + 7, y, z * 2.3) * .29 + vn82(x * 5.1 + 3, y, z * 5.1) * .16,
      tone = (u, v) => { const n = fbm(u * 5 + 3, 4.1, v * 4), a = n > .5 ? 2 : 0, k0 = Math.min(1, Math.abs(n - .5) * 5), c = FUR[0], b = FUR[n > .5 ? 2 : 1], g = .72 + .36 * vn82(u * 90, 1.7, v * 10), q = i => (c[i] + (b[i] - c[i]) * k0) * g; return [q(0), q(1), q(2)]; };
    sheet(d, 110, 56, (u, v) => at(u, v, 1), (u, v) => { const c = tone(u, v), k = .74 + .26 * Math.sin(PH((u - .5) * 2, v)); return [c[0] * k, c[1] * k, c[2] * k]; });
    sheet(d, 110, 56, (u, v) => at(u, v, -1), (u, v) => { const a = (u - .5) * 2, n = fbm(u * 6, 7.7, v * 6), vein = Math.abs(vn82(u * 11 + 5, 9.1, v * 9) - .5), e = Math.pow(Math.max(v, a * a), 14), k = (.52 + .46 * n) * (.80 - .24 * Math.sin(PH(a, v)) * Math.min(1, v * 3 + .3)) * (1 - .16 * Math.max(0, 1 - vein / .03)) * (1 - .45 * e); return [.40 * k, .275 * k, .165 * k]; }, true);   /* the scraped side: worn skin, darker in the folds and along the rim */
    const lock = (p, l, r, c, k, i) => { const x = (h1(i, 45, 3) - .5) * .035, z = (h1(i, 50, 3) - .5) * .03, m = [p[0] + x * .4, p[1] - l * .55, p[2] + z * .3]; mbCyl(d, p, m, r, r * .7, 3, [c[0] * k, c[1] * k, c[2] * k], false); mbCyl(d, m, [p[0] + x, p[1] - l, p[2] + z], r * .7, r * .15, 3, [c[0] * k * .9, c[1] * k * .9, c[2] * k * .9], false); };
    for (let i = 0; i < 1500; i++) { const u = h1(i, 41, 3), v = Math.pow(h1(i, 42, 3), .8) * .985, p = at(u, v, 1.6), c = tone(u, v); lock(p, .04 + .05 * h1(i, 43, 3), .0030, c, .7 + .6 * h1(i, 44, 3), i); }
    for (let i = 0; i < 520; i++) { const e = i % 5, t = h1(i, 47, 3), u = e < 3 ? t : e === 3 ? .002 : .998, v = e < 3 ? 1 : .08 + .92 * t, p = at(u, v, 0), c = tone(u, v); lock(p, .035 + .06 * h1(i, 48, 3), .0032, c, .6 + .6 * h1(i, 49, 3), i + 2000); }   /* the ragged rim, all the way round */
  };
  /* the moment it goes from him to her, from the page's own action */
  const off = () => { X.bare = 1; X.hung = 1; snd('cloth', .5); }, onto = () => { X.hung = 0; K.other = 1; C.st.cape = 1; snd('cloth', .7); }, backTo = () => { C.st.cape = 0; K.other = 0; X.hung = 1; X.bare = 1; }, his = () => { X.hung = 0; X.bare = 0; snd('cloth', .6); };

  /* ---------- 2. two hides, a bone awl and a thong ---------- */
  const N = 8;   /* presses; two stitches each */
  const SEAM = i => { const u = (i + .5) / (N * 2); return u; };
  /* over both laps, skin side out, the seam between them: x along the two women, z away from them. Heights are where crossed knees hold it up */
  const over = (x, z) => { const kn = Math.exp(-Math.pow((Math.abs(x) - .37) / .25, 2)), f = cl((z - .46) / .30, 0, 1); return (.155 + .085 * kn + (x > 0 ? .055 * Math.exp(-Math.pow((x - .34) / .27, 2) - Math.pow((z - .06) / .17, 2)) : 0)) * (1 - f * f * (3 - 2 * f))   /* her mother's skirt stands higher in her lap */ + .016 + .010 * Math.sin(x * 21 + z * 5) * (.3 + f) + .006 * Math.sin(z * 31 - x * 9); };
  C117_BUILD.sewHides16 = d => {
    for (const w of [0, 1]) { const s = w ? 1 : -1, E = (u, v) => { const x = s * (.004 + u * (.60 + .05 * Math.sin(v * 11 + w * 2) + .03 * Math.sin(v * 23 + w))), z = .02 + v * (.74 + .04 * Math.sin(u * 9 + w)) ; return [x, over(x, z) + (w ? .004 : 0), z]; };
      mbGrid(d, 44, 52, E, (u, v) => { const q = E(u, v), n = skin(q[0], q[2], w) * .76, e = Math.max(Math.pow(u, 7), Math.pow(v, 9)), c = RAW[w]; return [c[0] * n * (1 - e * .4), c[1] * n * (1 - e * .45), c[2] * n * (1 - e * .5)]; }, !!w);
      for (let i = 0; i < 420; i++) { const t = h1(i, 7, w), far = t < .55, u = far ? h1(i, 8, w) : 1, v = far ? 1 : h1(i, 8, w), p = E(u, v), l = .020 + .030 * h1(i, 9, w), c = HAIR[w], k = .7 + .8 * h1(i, 10, w), ox = far ? (h1(i, 11, w) - .5) * .02 : s * l, oz = far ? l : (h1(i, 11, w) - .5) * .02; mbCyl(d, p, [p[0] + ox, Math.max(.004, p[1] - .010), p[2] + oz], .0026, .0010, 3, [c[0] * k, c[1] * k, c[2] * k], false); } }
    for (let i = 0; i < 40; i++) { const z = .03 + i / 40 * .70, z2 = z + .0185; mbCyl(d, [0, over(0, z) + .006, z], [0, over(0, z2) + .006, z2], .0085, .0085, 6, [.46, .34, .235], false); }   /* the two edges laid one on the other */
  };
  C117_BUILD.stitch16 = d => { mbCyl(d, [-.017, .003, -.009], [0, .013, 0], .0026, .0026, 5, [.80, .72, .56], true); mbCyl(d, [0, .013, 0], [.017, .003, .009], .0026, .0026, 5, [.80, .72, .56], true); mbCyl(d, [-.017, .001, -.009], [-.017, .005, -.009], .0042, .0042, 6, [.20, .14, .10], true); mbCyl(d, [.017, .001, .009], [.017, .005, .009], .0042, .0042, 6, [.20, .14, .10], true); };
  C117_BUILD.awl16 = d => { mbCyl(d, [0, -.075, 0], [0, .005, 0], .0012, .0052, 8, [.86, .81, .68], true); mbCyl(d, [0, .005, 0], [0, .055, 0], .0058, .0088, 8, [.80, .74, .60], true); mbEll(d, 0, .060, 0, .010, .010, .009, 8, 6, [.76, .69, .55]); };
  C117_BUILD.thong16 = d => { mbCyl(d, [0, 0, 0], [0, 1, 0], 1, 1, 5, [.80, .72, .56], false); };
  const TH = new Float32Array(16); function thong(ax, ay, az, bx, by, bz, r) { const x = bx - ax, y = by - ay, z = bz - az, l = Math.hypot(x, y, z) || 1e-3, ux = -z / (Math.hypot(x, z) || 1), uz = x / (Math.hypot(x, z) || 1), ny = y / l, nx = x / l, nz = z / l, wx = -uz * ny, wy = uz * nx - ux * nz, wz = ux * ny; TH[0] = ux * r; TH[1] = 0; TH[2] = uz * r; TH[4] = x; TH[5] = y; TH[6] = z; TH[8] = wx * r; TH[9] = wy * r; TH[10] = wz * r; TH[12] = ax; TH[13] = ay; TH[14] = az; TH[15] = 1; c117Put('thong16', TH); }
  /* sitting cross-legged on the ground (055zzzzzw), bent over the work */
  C117_POSE.sew16 = (A, D, k) => { SUPPERMAT16.pose(A, D, 0, 'cross'); A.T1[0] = -.34 - .05 * k; A.T1[1] = 0; A.H1[0] = -.34; A.la = .74; A.lf = 1.05; A.lz = -.14; A.ra = .74; A.rf = 1.05; A.rz = .14; };
  const SAYS = { 2: ['Ralena', '“Small stitches. The rain looks for the big ones.”'], 4: ['Lisuna', '“His weren’t small.”'], 5: ['Ralena', '“He sewed the way he talked. Fast, and then he had to do it again.”'] };
  function sew(ctx, stage, done) {
    const { island, el, story } = ctx, p = story.prep16, r = rec(p), Y = yard(); if (!Y) return done(); X.sewing = true; const f = { x: Y.fx, z: Y.fz }, s = { x: Y.fz, z: -Y.fx }, y = Y.y, yaw = c117Yaw(f.x, f.z); let n = 0, go = 0, t = 0, sayT = 0, over1 = false, up = 0, prevA = true, endT = 0; const cx = Y.x - f.x * .28, cz = Y.z - f.z * .28, LX = cx - s.x * .37, LZ = cz - s.z * .37, RX = cx + s.x * .37, RZ = cz + s.z * .37, hy = Math.atan2(f.x, f.z), D = { l: null, r: null }, FL = { browIn: .25, lid: .35 }, FR = { browIn: .1, lid: .3 }, PL = { k: 0, face: FL }, PR = { k: 0, face: FR };
    const at = (q, u, h) => { const z = .03 + u * .66; q[0] = cx + f.x * z; q[1] = y + over(0, z) + h; q[2] = cz + f.z * z; return q; }, S1 = new Float64Array(3), S2 = new Float64Array(3);
    const HR = { roll: .55, out: .35, wrist: -.2 }, HL = { roll: 1.0, out: .25, wrist: -.25 }, RR = { roll: 1.0, out: .25, wrist: -.25 };
    stage(h => {
      const R = HH.reach16; D.l = c117Dna('Lisuna').dna; D.r = c117Dna('Mira Vale').dna; R.watch(D.l); R.watch(D.r); const says = who => h.says ? h.says(who) : null;
      if (!up) {
        PL.k = go > 0 ? Math.sin(Math.min(1, 1 - go) * 3.1416) : 0; Object.assign(PL, says('Lisuna')); Object.assign(PR, says('Ralena')); PL.face = FL; PR.face = FR;
        c117Cast('Lisuna', LX, y, LZ, yaw - .16, 'sew16', PL); c117Cast('Mira Vale', RX, y, RZ, yaw + .16, 'sew16', PR); c117Put('sewHides16', c117TRS(cx, y, cz, hy, 0, 0, 1));
        for (let i = 0; i < n * 2 - (go > .45 ? 1 : 0); i++) { at(S1, SEAM(i), .010); c117Put('stitch16', c117TRS(S1[0], S1[1], S1[2], hy, 0, 0, 1)); }
        /* the awl goes in, the thong is drawn up after it */
        const i = Math.min(N * 2 - 1, Math.max(0, n * 2 - (go > 0 ? 1 : 0))), u = go > 0 ? 1 - go : 1, lift = u < .22 ? 0 : u < .62 ? ss((u - .22) / .40) : 1 - ss((u - .62) / .38) * .82; at(S1, SEAM(i), .012); S2[0] = S1[0] - s.x * (.05 + .13 * lift) - f.x * .03; S2[1] = S1[1] + .055 + .24 * lift - (u < .22 ? .045 * Math.sin(u / .22 * 3.1416) : 0); S2[2] = S1[2] - s.z * (.05 + .13 * lift) - f.z * .03;
        R.hand(D.l, 1, S2[0], S2[1], S2[2], 1, HR); R.fingers(D.l, 1, 'pinch', 'pinch', 1); thong(S1[0], S1[1], S1[2], S2[0], S2[1] - .012, S2[2], .0024); c117Put('awl16', c117TRS(S2[0] + s.x * .012, S2[1] - .02, S2[2] + s.z * .012, hy, .5, .35, 1));
        at(S1, Math.min(1, SEAM(i) + .11), .030); R.hand(D.l, 0, S1[0] - s.x * .13, S1[1], S1[2] - s.z * .13, 1, HL); R.fingers(D.l, 0, 'flat', 'flat', 1); R.hand(D.r, 0, S1[0] + s.x * .10, S1[1], S1[2] + s.z * .10, 1, RR); R.fingers(D.r, 0, 'half', 'half', 1); at(S1, Math.max(0, SEAM(i) - .24), .030); R.hand(D.r, 1, S1[0] + s.x * .20, S1[1], S1[2] + s.z * .20, 1, RR); R.fingers(D.r, 1, 'half', 'flat', 1);
        const near1 = ss(n / N); h.camera(cx + f.x * (1.95 - .25 * near1) - s.x * .62, y + 1.02 - .10 * near1, cz + f.z * (1.95 - .25 * near1) - s.z * .62, { x: cx + f.x * .16, y: y + .46, z: cz + f.z * .16 });
      } else { const a = Math.min(1, up / 1.2); c117Cast('Lisuna', cx - s.x * .42, y, cz - s.z * .42, c117Yaw(s.x, s.z), 'watch', { ...says('Lisuna') }); c117Cast('Mira Vale', cx + s.x * .42, y, cz + s.z * .42, c117Yaw(-s.x, -s.z), 'watch', { ...says('Ralena') }); h.camera(cx + f.x * (2.05 - .1 * a), y + 1.34, cz + f.z * (2.05 - .1 * a), { x: cx, y: y + 1.14, z: cz }); }
    }, p.tod);
    ctx.scene('Hides', 'Ralena', '', 'warm', []); { const h2 = el('h2'); if (h2) h2.textContent = ''; } const nav = el('nav'); nav.replaceChildren(); nav.hidden = false; const b = document.createElement('button'); b.textContent = 'Stitch'; b.setAttribute('aria-current', 'true'); nav.appendChild(b); el('footer').textContent = '';
    const say = (who, w) => { el('small').textContent = who; el('p').textContent = w; sayT = w ? 1.6 + w.length * .062 : 0; try { island.scene('Hides', who || 'Ralena', w ? Math.min(6, .7 + w.length * .055) : 0, 'warm'); } catch (_) {} el('small').textContent = w ? who : ''; };
    const wearIt = () => { nav.replaceChildren(); ctx.direct(null); p.tod = (p.tod + 180 / 1440) % 1; r.used += 2; K.other = 2; C.st.cape = 1; up = .001; try { HH.openBody16?.spend?.(p, HH.openBody16.MET.gather, 90); const m = person('Mira Vale'); if (m) remember68(m, 'cape16', 'We sewed her a cape out of her own two goats. Her stitches were small.', 1); } catch (_) {} snd('cloth', .7);
      ctx.scene('Hides', 'Lisuna', '“It doesn’t smell of him.”\n\n“No.”', 'warm', [['Go on.', () => { X.open = null; X.sewing = false; done(); }]]); };
    const press = () => { if (over1 || t < .5 || go > .3 || endT) return; go = 1; n++; snd('cloth', .25); try { fxN({ f: 1900, f2: 700, d: .16, v: .035, g: .5, p: .06 }); } catch (_) {} if (SAYS[n]) say(...SAYS[n]); if (n >= N) endT = 1.5; };
    b.onclick = ev => { ev.stopPropagation(); press(); };
    ctx.direct({ locked: () => true, input(g) { const a = !!g[0]; if (a && !prevA) press(); prevA = a; }, key(ev) { if (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'KeyE') press(); return true; }, tick(dt) { if (document.hidden) return; t += dt; if (go > 0) go = Math.max(0, go - dt / .85); if (sayT > 0 && (sayT -= dt) <= 0) say('', ''); if (endT > 0 && (endT -= dt) <= 0) { over1 = true; endT = 0; wearIt(); } } });
    X.open = { get n() { return n; }, press };
  }

  /* ---------- 3. what her mother says when she went back for it ---------- */
  function told(ctx, stage, done) {
    const { story } = ctx, p = story.prep16, r = rec(p), e = person('Mira Vale'); r.told = 1; if (!e) return done(); let x = P.x, z = P.z, y = c117Gy(x, z), dx = e.x - x, dz = e.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const q = M.level(x, y, z, dx, dz); x = q[0]; z = q[1]; y = M.foot(x, z); dx = q[3]; dz = q[4]; const side = M.side(), ax = x + dx * .80, az = z + dz * .80, ay = c117Gy(ax, az), yl = c117Yaw(dx, dz), ya = c117Yaw(-dx, -dz), mid = { x: (x + ax) / 2, y: y + 1.18, z: (z + az) / 2 };
    P.x = x; P.z = z; P.y = y + .02; e.x = ax; e.z = az; e.y = ay + .02; e.vx = e.vz = 0; e.yaw = ya; near = '';
    stage(h => { c117Cast('Lisuna', x, y, z, yl, 'watch', { ...h.says('Lisuna') }); c117Cast('Mira Vale', ax, ay, az, ya, 'watch', { ...h.says('Ralena') }); h.camera(mid.x + dz * 2.0 * side, y + 1.36, mid.z - dx * 2.0 * side, mid); }, p.tod);
    const end = () => { try { remember68(e, 'cape16', story.strandWith === 'leaves' ? 'She took her father’s cape back off Aulinai and laid leaves there. She was cold.' : 'She took her father’s cape back off Aulinai. She was cold.', 1); } catch (_) {} done(); };
    ctx.scene('Cape', 'Ralena', '“You went back for it.”', 'grief', [['“I was cold.”', () => ctx.scene('Cape', 'Ralena', '“I know.”', 'grief', [['Go on.', end]])], ['Say nothing.', () => ctx.scene('Cape', 'Ralena', '“Come here. It’s on crooked.”', 'grief', [['Go on.', end]])]]);
  }
  /* she has it on again (055zzzzzzk, the beach) */
  X.regain = (story, how) => { K.gone = 0; C.st.cape = 1; story.strandWith = how; if (story.prep16) { const r = rec(story.prep16); r.back = 1; r.told = 0; } };
  X.play = (tok1, a, done) => { try { if (tok1 === 'cape:oren') return oren(a.ctx, a.stage, done); if (tok1 === 'cape:sew') return sew(a.ctx, a.stage, done); if (tok1 === 'cape:told') return told(a.ctx, a.stage, done); if (tok1 === 'cape:back' && HH.lastLine16?.play) return HH.lastLine16.play({ ...a, back: true }); } catch (x) { bad(x, 'scene'); } done(); };
  X.hides = hides; X.yard = yard; X.cold = cold; X.without = without;

  /* ---------- what they do ---------- */
  const A = HH.acted16; if (!A) return X; const NEAR = { near: 1.5 }, SAD = { browIn: .6, brow: .2, lid: .25 }, SOFT = { browIn: .3, smile: .06 };
  const hug = S => S.hand('Lisuna', 'l', 'hug', .7, 'half').hand('Lisuna', 'r', 'hug', .8, 'half').set('Lisuna', { shake: .5, lean: -.06 }, .5).face('Lisuna', SAD);
  A.add([
    [/^“You’re shaking\. Where’s your father’s/, { hold: 3.0, act: [[0, S => { hug(S); S.look('Oren', 'Lisuna.shoulder', .4).look('Lisuna', 'down', .5); }], [1.7, S => S.look('Oren', 'Lisuna.face', .5).look('Lisuna', 'Oren.face', .6)]] }],
    [/^“It smells of them\./, { hold: 7.4, say: [['Oren', 'It smells of them. You get used to it.', 5.0]], act: [
      [0, S => S.look('Oren', 'away', .5).look('Lisuna', 'Oren.face', .5).hand('Oren', 'l', 'throat', .7, 'pinch').hand('Oren', 'r', 'throat', .8, 'pinch')],
      [1.2, S => S.lens('Lisuna.face', .95)], [1.7, S => { off(); S.hand('Oren', 'l', 'front', .5, 'fist').hand('Oren', 'r', 'front', .5, 'fist').look('Oren', 'Lisuna.shoulder', .4); }], [2.6, S => S.lens()],
      [3.0, S => S.set('Oren', { step: .16 }, .7).hand('Oren', 'l', 'Lisuna.shoulder', .8, 'fist', .12).hand('Oren', 'r', 'Lisuna.shoulder', .8, 'fist', .12).set('Lisuna', { shake: .2 }, 1)], [3.9, S => { onto(); S.hand('Lisuna', 'l', 'chest', .8, 'fist').hand('Lisuna', 'r', 'chest', .9, 'fist'); }],
      [4.5, S => S.hand('Oren', 'l', 'Lisuna.throat', .7, 'pinch').hand('Oren', 'r', '', .8, 'rest').look('Oren', 'Oren.left', .3)], [5.8, S => S.hand('Oren', 'l', '', .8, 'rest').look('Oren', 'Lisuna.face', .5).face('Oren', SOFT).set('Oren', { step: 0 }, .9).set('Lisuna', { shake: 0, lean: 0 }, 1.2)]] }],
    [/^“I have goats\./, { hold: 2.8, act: [[0, S => S.look('Lisuna', 'Oren.chest', .4).look('Oren', 'away', .6).face('Oren', SOFT)], [1.5, S => S.look('Oren', 'Lisuna.face', .5).look('Lisuna', 'Oren.face', .5).face('Lisuna', { smile: .18, browIn: .4 })]] }],
    [/^“Then walk faster\./, { hold: 4.6, say: [['Oren', 'Then walk faster.', 2.9]], act: [[0, S => S.hand('Lisuna', 'l', 'throat', .5, 'pinch').hand('Lisuna', 'r', 'throat', .6, 'pinch').look('Lisuna', 'down', .3)], [.8, S => S.lens('Oren.face', .95)], [1.2, S => { backTo(); S.hand('Oren', 'l', 'front', .4, 'fist').hand('Oren', 'r', 'front', .4, 'fist').hand('Lisuna', 'l', '', .5, 'rest').hand('Lisuna', 'r', '', .5, 'rest'); }], [2.0, S => { his(); S.hand('Oren', 'l', 'throat', .5, 'pinch').hand('Oren', 'r', 'throat', .5, 'pinch'); }], [2.5, S => { S.lens(); hug(S); S.look('Oren', 'Lisuna.face', .4); }], [3.4, S => S.hand('Oren', 'l', '', .7, 'rest').hand('Oren', 'r', '', .7, 'rest').set('Lisuna', { shake: .3 }, 1)]] }],
    [/^“It doesn’t smell of him\./, { hold: 6.2, say: [['Lisuna', 'It doesn’t smell of him.', 1.8], ['Ralena', 'No.', 4.8]], act: [[0, S => S.hand('Ralena', 'l', 'Lisuna.shoulder', .7, 'half').hand('Ralena', 'r', 'Lisuna.shoulder', .8, 'half').look('Ralena', 'Lisuna.shoulder', .4).look('Lisuna', 'left', .4)], [.8, S => S.hand('Lisuna', 'r', 'mouth', .8, 'fist').set('Lisuna', { nod: -.14 }, .7).face('Lisuna', { lid: .8 })], [2.6, S => S.face('Lisuna', SAD).look('Lisuna', 'Ralena.face', .6).hand('Lisuna', 'r', 'chest', .8, 'fist')], [4.6, S => S.look('Ralena', 'Lisuna.face', .5).face('Ralena', SAD)]] }],
    [/^“You went back for it\.”/, { hold: 2.6, act: [[0, S => S.look('Ralena', 'Lisuna.shoulder', .4).look('Lisuna', 'Ralena.face', .4)], [1.0, S => S.look('Ralena', 'Lisuna.face', .6).face('Ralena', SAD).look('Lisuna', 'down', .6).hand('Lisuna', 'r', 'chest', .8, 'fist')]] }],
    [/^“I know\.”/, { hold: 3.4, act: [[0, S => S.look('Lisuna', 'Ralena.face', .4).face('Lisuna', SAD)], [.5, S => S.hand('Ralena', 'r', 'Lisuna.cheek', .9, 'half').set('Ralena', { step: .10 }, .8)], [2.2, S => S.set('Lisuna', { tip: .14 }, .9).face('Lisuna', { lid: .7 })]] }],
    [/^“Come here\. It’s on crooked/, { hold: 4.0, act: [[0, S => S.set('Ralena', { step: .12 }, .7).hand('Ralena', 'l', 'Lisuna.shoulder', .8, 'pinch').hand('Ralena', 'r', 'Lisuna.throat', .9, 'pinch').look('Ralena', 'Lisuna.throat', .4)], [2.0, S => S.hand('Ralena', 'r', 'Lisuna.chest', .8, 'flat').look('Ralena', 'Lisuna.face', .5).face('Ralena', SAD).look('Lisuna', 'Ralena.face', .6)]] }]
  ], NEAR);
  return X;
})();
/* ===================== [CAPE BACK 16] END ===================== */
