/* ===================== [FEET ON THE ROCK 16] BEGIN · owner claudeA · HH.feetRock16 =====================
   Jessie, 31 Dec 2026, about her rock and the south-west shore: "look for any parts where the collision might not be that good. Look for any parts where you could fall into the world. Look for any part
   that will take away from the realism, not just looks wise, but also like mechanically."

   What was wrong. Wherever the island drops three metres or more, 055zzzzzl draws one rounded, eaten-back rock in place of the blocks, and said itself: "Walking is unchanged." So on every cliff top, hump and
   ledge people walked on ground nobody sees: the makers' check (tools/photo/check-place.cjs) found feet .63 m over the grass on 139 square metres of the hump south of her beach, .67 m over the rock beside it.

   What it does. The ground that is drawn is written down every quarter of a metre when a piece of it is built (055zzzzzs). Where a piece has such rock in it, the walked ground (terrainPoint111 and
   terrainSupport111, 001) is read from there. Everything that asks for the ground (feet, animals, scenes, things that lie about) asks those two, so all of it follows. It goes no more than 1.6 m under the old
   height: a cliff stays a wall. Rock up to 1.6 m over the old height stands in the way of a body, so it counts; what is higher is a roof one goes under (a cave mouth), and there the old height holds, as it does
   where nothing is built yet, unless the rock goes up without a gap to walk under (floor16, 055zzzzzl): that is a wall, and nobody stands in it. A foot goes up on an edge of rock as high as a kerb (moveBody, 001), and somebody who stood in the rock in an old save comes up onto it.

   Cost: four reads from a table for a point, about nine points for a body, only on pieces with such rock. Nothing is kept or made. Test: tests/feet-on-rock.cjs */
HH.feetRock16 = (() => {
  const M = { on: true, DOWN: 1.6, UP: 1.6 }, Q = 4, N = CH * Q + 1, NONE = -32768;
  const piece = (ix, iz) => { const c = chunks[(ix / CH | 0) + (iz / CH | 0) * NCX]; return M.on && c && c.seat16 && c.root16 ? c : null; };
  WALK111.rock = piece;
  WALK111.fine = (ix, iz, x, z, y) => {
    const c = piece(ix, iz); if (!c || WALK111.off) return y; const T = c.root16, u = (x - c.cx * CH) * Q, v = (z - c.cz * CH) * Q, i = u >= N - 1 ? N - 2 : u | 0, k = v >= N - 1 ? N - 2 : v | 0, o = i + k * N, a = T[o], b = T[o + 1], d = T[o + N], e = T[o + N + 1];
    if (a === NONE || b === NONE || d === NONE || e === NONE) return y; const f = u - i, g = v - k, h = (a * (1 - f) * (1 - g) + b * f * (1 - g) + d * (1 - f) * g + e * f * g) / 200; return h < y - M.DOWN ? y - M.DOWN : h > y + M.UP ? c.floor16 && c.floor16[(u >> 1) + (v >> 1) * (CH * 2)] > y + 1 ? h : y : h;
  };
  return M;
})();
/* ===================== [FEET ON THE ROCK 16] END ===================== */
