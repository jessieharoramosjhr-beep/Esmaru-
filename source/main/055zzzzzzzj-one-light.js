/* ===================== [ONE LIGHT 16] BEGIN · owner claudeA · HH.oneLight16 =====================
   Your hands, what they hold, the sleeve on your arm and everybody round you stand in the same light. Work sheet 26, docs/LIGHT.md, docs/HANDS.md.
   Jessie, 24 Dec 2026: "for some reason, the hands are like black".
   What was wrong: how much daylight reaches somebody was asked of the one square of ground they stand on (sunFrac, 000): all of it, .62 under leaves, and nothing whatever under anything solid. Round
     every house of the Keilan the earth roof hangs a step out over the ground, so along the wall and in the doorway the hand and the pole went black, a step from grass in full light (28 Dec: 13 of 255
     beside 120). The sleeve (055zzz7t) was drawn with a light of its own, a clear noon at any hour and in any cave, so it shone beside the black hand. And people who came to a door went dark at one step.
   What it does: at(x, y, z) says how much of the daylight reaches a place, 0 to 1, without a jump anywhere:
     - by a round house, how far under its roof it lies. Whoever stands against the wall under the eaves sees the half of the sky that is away from it, and the lit ground: about two thirds of the light as an
       eye has it. Nothing is taken off from a good metre outside the edge of the roof;
     - in a round room, what the door lets in there (055zzzzzzh, R.within), brought together with the light under the eaves at the sill;
     - under any other roof, in a cave, under an arch: how much of the ground round it is covered. In the middle of a cave nothing of the day is left, at its mouth half;
     - under leaves as before, but over the width of a square and .8 m of height instead of at a line.
     The sun itself is not in it: whether that reaches you is traced to the sun by itself (055t, and the shadow map for everything else).
   Who asks: the hands (055t frameLight), what they hold (007 and 055t), the sleeve (055zzz7t), and everybody who walks the island (drawHumanoid63).
   How sure: that a wall takes half the sky from what stands against it, and that a room is lit by what it sees through its door, is plain geometry [S: docs/LIGHT.md]. How the eye takes less light, as about its
     square root, is what 055zzzzzzh was set by; the two thirds follow from it [G].
   Frame rules: a few dozen looks into tables a person, nothing kept, no new objects. */
const ONELIGHT16 = (() => {
  const api = { on: true, err: null }, OUT = { f: 1, k: 1, warm: 0, roof: 0 }, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => (t = cl(t, 0, 1)) * t * (3 - 2 * t);
  const RX = [2, -2, 0, 0, 2, 2, -2, -2], RZ = [0, 0, 2, -2, 2, -2, 2, -2], EAVES = 6.2, WALL = 4.6, LEFT = .66, NONE = [];
  let H = NONE;
  /* what is over a square, as seen from a head at height `at`. 0: the sky, or a tree. Up to 1: a roof, all of it from .8 m over the head on. Below 0: no room to stand there, ground or a wall, down to -1 where it
     rises .8 m over the head or more. The round houses are left out: theirs are drawn round, and the blocks they are made of are square */
  function over(u, v, at, e) {
    if (u < 0 || v < 0 || u >= SX || v >= SZ || e >= SY) return 0; const t = topOpq[u + v * SX]; if (t < e) return 0;
    for (let i = 0; i < H.length; i++) { const h = H[i]; if (!h.open && Math.abs(u + .5 - h.x) < 5.6 && Math.abs(v + .5 - h.z) < 5.6) return 0; }
    const s = sm((t + 1 - at) / .8), b = world[IDX(u, e < 0 ? 0 : e, v)]; if (b && B[b].opq) return -s; return treeTrunkCells.has(IDX(u, t, v)) ? 0 : s; }
  /* { f: how much of the day's light, k: how much of the room's own dimness everything there shares (1 outdoors), warm: what its walls send back of its fire, roof }. The same object every time */
  api.at = function (x, y, z, up) {
    const o = OUT; o.f = o.k = 1; o.warm = o.roof = 0; const at = y + (up || 1.6), e = Math.floor(at); H = HH.light16 ? HH.light16.homes() : NONE; let f = 1;
    for (let i = 0; i < H.length; i++) { const h = H[i], dx = x - h.x, dz = z - h.z; if (h.open || dx > EAVES || dx < -EAVES || dz > EAVES || dz < -EAVES || y < h.g - 1.5 || y > h.g + 3.6) continue; const d = Math.sqrt(dx * dx + dz * dz); if (d < EAVES) f = Math.min(f, 1 - (1 - LEFT) * sm((EAVES - d) / (EAVES - WALL))); }
    const a = Math.floor(x - .5), b = Math.floor(z - .5), p = x - .5 - a, q = z - .5 - b; let roof = 0, room = 0, leaf = 0;
    for (let i = 0; i < 4; i++) { const u = a + (i & 1), v = b + (i >> 1), w = (i & 1 ? p : 1 - p) * (i >> 1 ? q : 1 - q); if (w < .001) continue; const c = over(u, v, at, e), g = c < 0 ? 1 + c : 1; room += w * g; if (c > 0) roof += w * c; if (u >= 0 && v >= 0 && u < SX && v < SZ) { const j = u + v * SX; if (topAny[j] >= e && topAny[j] > topOpq[j]) leaf += w * (c > 0 ? 1 - c : g) * sm((topAny[j] + 1 - at) / .8); } }
    if (room > .001) { roof /= room; leaf /= room; } if (roof > .001) { let n = 0; const u = Math.floor(x), v = Math.floor(z); for (let i = 0; i < 8; i++) n += Math.abs(over(u + RX[i], v + RZ[i], at, e)); o.roof = roof * (.4 + .075 * n); f = Math.min(f, Math.sqrt(Math.max(0, 1 - o.roof))); }
    f *= 1 - .38 * leaf; const R = HH.rooms16; if (R && R.within) { const k = R.within(x, y, z); if (k < .995) { o.k = k; o.warm = R.warm || 0; f = k * (1 - (1 - f) * sm((k - .55) / .45)); } }
    /* under the hill the day comes in by a hole or a mouth and runs along the rock (055zzs bakes how far): whoever stands in the hall by the river, or a few steps inside a cave, has as much of it on them as the walls they stand by [G] */
    if (f < .9 && y < (terrainHeights[Math.floor(x) + Math.floor(z) * SX] || 0) - 2 && typeof CAVEROCK16 !== 'undefined' && CAVEROCK16.dayAt) f = Math.max(f, Math.min(.9, 1.35 * Math.sqrt(CAVEROCK16.dayAt(x, y + 1, z)) - .12)); /* by its root, as the eye takes it: the rock round her is drawn so too, and the hand before it was black (1 Jan 2027) */
    o.f = f; return o; };
  /* her own hands: once a picture, and eased over a fifth of a second, for they are close and stay in view while she turns a corner */
  const OWN = { f: 1, k: 1, warm: 0, bl: 0 }, WARM = [1, .60, .33]; let last = 0;
  api.own = function () {
    const now = performance.now(); if (now === last) return OWN; const dt = (now - last) / 1000, c = last && dt >= 0 && dt < .5 ? 1 - Math.exp(-dt / .12) : 1, q = api.at(P.x, P.y, P.z); last = now; OWN.f += (q.f - OWN.f) * c; OWN.k += (q.k - OWN.k) * c; OWN.warm += (q.warm - OWN.warm) * c;
    OWN.bl += (blight[IDX(clamp(Math.floor(P.x), 0, SX - 1), clamp(Math.floor(P.y + 1), 0, SY - 1), clamp(Math.floor(P.z), 0, SZ - 1))] / 10 - OWN.bl) * c; return OWN; };   /* bl: the fires and lamps that reach her square, as everybody round her has it. Without it the sleeve was black before a fire */
  /* the day on her with the sun as well, which comes in slanting under the eaves. Deep in a cave it doesn't: a line from her hand sometimes finds a way out to the sun, but the rock round her isn't lit by it, and the
     hand shone in the dark (one-light test, 28 Dec). So the sun counts as far as open sky reaches her: all of it from a third of the sky on */
  api.sun = (f, vis) => f + (1 - f) * cl(vis, 0, 1) * cl(f * 3, 0, 1);
  /* the same, as the light a drawing of somebody asks for (WEAR16.draw's L): sky, level, floor */
  const LAMP = { sc: [1, 1, 1], lvl: 1, amb: .3, sunF: 1, bl: 0 };
  api.lamp = function (sk, amb, vis) {
    const o = api.own(), L = LAMP; L.sunF = api.sun(o.f, vis || 0); const g = 1 + .5 * (1 - cl(sk.lvl * L.sunF, 0, 1));   /* a sewn cloth takes little light harder than her hand's own drawing does: beside a hand that could be made out by the fire the cuff was too dim by half and brown wool black. In full day it is 1 [G], set by hand, cuff and wool side by side, by day and by the fire */
    L.lvl = sk.lvl * g; L.amb = amb * o.k * g; L.bl = o.bl * g; if (L.bl > .6 && TORCH16.isLit()) L.bl = .6; /* the torch in her own hand fills her square with all the light there is, and white linen burnt out beside it */ const w = o.warm / Math.max(.02, sk.lvl * L.sunF); for (let i = 0; i < 3; i++) L.sc[i] = sk.sc[i] + WARM[i] * w; return L; };
  /* everybody who walks the island. The room takes its share off their light itself (055zzzzzzh), so it is not taken twice */
  { const old = drawHumanoid63; drawHumanoid63 = function (e, mvf, fadeA, sunF, bl) { if (!api.on || api.err) return old.apply(this, arguments); let f = sunF; try { const q = api.at(e.x, e.y, e.z, 1); f = q.k < .995 ? Math.min(1, q.f / Math.max(.05, q.k)) : q.f; } catch (x) { api.err = String(x && x.stack || x).slice(0, 300); } return old.call(this, e, mvf, fadeA, f, bl); }; }
  return api;
})();
window.ONELIGHT16 = ONELIGHT16; HH.oneLight16 = ONELIGHT16;
/* ===================== [ONE LIGHT 16] END ===================== */
