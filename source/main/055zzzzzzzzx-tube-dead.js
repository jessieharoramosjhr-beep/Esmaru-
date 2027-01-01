/* ===================== [TUBE DEAD 16] BEGIN · owner claude1 · HH.tubeDead16 =====================
   Who lies dead in the river tube under Lisuna's village (part 1 of the map, work sheet 100).

   Jessie, 1 Jan 2027: "add some that are like kind of like buried into the water, kind of like coming out of the dirt, some that are fresh, some that like still have skin", "Make a lot of the fresh ones", and who they are: "at the
   beginning of the game, there is no settlers. So most of the bodies that you see at the beginning are going to be other pale ones that they started to eat."

   Where each lies, and why (docs/research/THE-DEAD-IN-THE-CAVES.md, docs/PALE-FEEDING.md):
     in the stream    [S] bone that lies in a river goes black-brown with rust from the iron in the water; [G] the stream carried them here and left them where it runs slow, half under the silt.
     on the banks     [G] what the Pale left: taken apart, the limbs pulled away, blood where it dried. The newest lies where they come in from the chamber.
     in the silt      [G] a flood covered them and the next one bared them again: the top of a skull, ribs, a hand.
     a heap           [S] the islanders laid their dead in caves and pushed the older bones to the back to make room. [G] From before the Keilan carried their dead to Himal.
     by the wall      [G] somebody whose light went out, and who sat down.
   Games begun before terrain 9 have no banks (055zzr): there they lie on the bed of the stream, and a skull or two on the ledges.
   Hooks: HH.dead16 (the bones), CAVES16.river/banks, CAVEROCK16. Saves: nothing; the same island gives the same dead.
   Performance: a list laid once when the caves are made; the bones are worked out only within 30 m, a little per picture (055zzzzzzzzw).
   Off: ?tubedead=off. Test: tests/the-bones.cjs */
HH.tubeDead16 = (() => {
  const M = { on: !/[?&]tubedead=off/.test(location.search) && !!HH.dead16, err: null, gen: -1, n: 0, laid: [] }; if (!M.on) return M;
  const bad = (w, e) => { if (!M.err) M.err = w + ' ' + String(e && e.stack || e).slice(0, 400); }, { sin, cos, hypot, atan2 } = Math, h = (a, b, c) => hash81(a, b, c), F = (x, y, z) => CAVEROCK16.floorAt(x, y, z);
  /* the floor of the cave near height f, where a body would lie still: no more than a hand's slope within r, no wall in the way; null if not */
  const fl = (x, f, z) => F(x, f + 1.1, z) ?? F(x, f + .6, z) ?? F(x, f + 1.7, z) ?? F(x, f + 2.3, z) ?? F(x, f + .1, z) ?? F(x, f - .4, z), lie = (x, f, z, r, k2) => { const y = fl(x, f, z); if (y == null) return null; for (let k = 0; k < 6; k++) { const a = k * 1.0472, v = F(x + cos(a) * r, y + .5, z + sin(a) * r); if (v == null || Math.abs(v - y) > (.20 * (r / .55) + .06) * k2) return null; } return y; };
  const lay = o => { o.cave = 'tube'; M.laid.push(HH.dead16.lay(o)); M.n++; };
  function bank(b, kind, q) { const at = (t, s) => [b.x + b.dx * t + b.px * s, b.z + b.dz * t + b.pz * s], along = atan2(b.dx, b.dz), sd = 700 + b.i * 13;
    /* the bank is rock and silt, not a table: the spot itself, then ever farther round it, until there is a level place of a metre */
    const put = (t, s, yaw, o) => { for (let q = 0, w = o.slope ? 1 : 0; q < 22 || !w++ && !(q = 0); q++) { const a = q * 2.4, r = .17 * Math.sqrt(q) * (q ? 1.25 : 0), [x, z] = at(t + cos(a) * r * 1.5, s + sin(a) * r); if (M.laid.some(p => hypot(p.x - x, p.z - z) < 1.4)) continue; const y = lie(x, b.f, z, o.pose === 'heap' ? .32 : o.pose === 'sit' ? .26 : .55, o.slope || (w ? 2.2 : 1)); if (y === null) continue; lay({ x, y, z, yaw, seed: sd + M.n, k: .94 + h(b.i, M.n, 3) * .1, ...o }); return true; } M.no++; return false; };
    if (kind === 'eaten') { put(.3, -.1, along + .4, { pose: 'back', state: 'fresh', flesh: .62, mess: .42, fall: .7 }); put(-1.9, .2, along - 1.1, { pose: 'side', state: 'fresh', flesh: .28, mess: .7, fall: 1 }); }
    else if (kind === 'water') put(0, 1.25 - b.wide * .5, atan2(-b.px, -b.pz) + .3, { pose: 'back', state: 'river', mess: .12, sink: .035, slope: 5 }); /* head and chest on the silt, the legs under water */
    else if (kind === 'heap') { put(.6, .7, along, { pose: 'heap', state: 'soil', people: 3, sink: .03 }); put(-1.3, .2, along + 1.4, { pose: 'back', state: 'soil', mess: .1, sink: .05 }); }
    else if (kind === 'sat') put(0, .9, atan2(-b.px, -b.pz), { pose: 'sit', state: 'dry', mess: .04 });
    else put(.1, 0, along + .5, { pose: 'side', state: 'soil', mess: .18, sink: .075 }); }
  function make() { HH.dead16.clear('tube'); M.laid.length = 0; M.n = 0; M.no = 0; const R = CAVES16.river, P0 = R && R.path; if (!P0) return; const B = CAVES16.banks || [], K = ['eaten', 'water', 'heap', 'sat', 'silt'];
    B.forEach((b, i) => bank(b, K[i % K.length], i));
    /* in the stream: where it is slow, every fourth stretch or so, and never under somebody's feet on a bank */
    for (let i = 3; i < R.under - 2; i++) { if (h(i, 5, 71) > (B.length ? .34 : .6) || B.some(b => Math.abs(b.i - i) < 2)) continue; const [px, pz, f] = P0[i], a = P0[i - 1], b = P0[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, s = (h(i, 6, 71) - .5) * 2.2, x = px + .5 - dz * s, z = pz + .5 + dx * s, y = F(x, f - .9, z) ?? F(x, f - .4, z) ?? F(x, f - 1.6, z); if (y == null) continue;
      const one = h(i, 7, 71); lay({ x, y, z, yaw: atan2(dx, dz) + (one - .5) * .9, pose: one < .2 ? 'front' : one < .55 ? 'side' : 'back', state: 'river', mess: .15 + .5 * h(i, 8, 71), sink: .02 + .05 * h(i, 9, 71), seed: 900 + i, k: .93 + h(i, 10, 71) * .1 }); } }
  M.make = make;
  HH.on('tick:after', function () { try { if (CAVES16.on && M.gen !== CAVES16.gen && CAVEROCK16.on) { M.gen = CAVES16.gen; make(); } } catch (e) { bad('make', e); M.gen = CAVES16.gen; } }, { id: 'claude1/tubedead16:tick', owner: 'claude1', order: 99620 });
  return M;
})();
/* ===================== [TUBE DEAD 16] END ===================== */
