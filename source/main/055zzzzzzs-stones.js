/* ===================== [STONES 16] BEGIN · owner claudeA · HH.stones16 =====================
   Where the big drawn stones are. The village's walls, banks and paths are laid in broken basalt that is only drawn: the
   blocks of the world under it know nothing of it, so a scene that looked for a level place to stand put Lisuna to the
   waist in a boulder (the pictures of 26 Dec, Asha and Oren asking about the blood on her clothes).
   Every stone is laid by one of two functions, HH.homes16.block (055zzzzz7) and lump82 (012). Both now say here what they
   lay, once, when it is laid; nothing runs per frame. in(x, y, z): is somebody with their feet at y standing in one. at(x, y, z) and between(...): is a lens in one, or behind one.
   No research in this one: it is only the game knowing its own stones. */
HH.stones16 = (() => {
  const CELL = new Map(), api = { on: true, n: 0, err: null };
  const key = (x, z) => (Math.floor(x / 2) + 5e4) * 1e5 + Math.floor(z / 2) + 5e4;
  function note(x, y, z, rx, ry, rz) {
    const r = Math.max(rx, rz); if (!(r > .2 && ry > .1) || !isFinite(x + y + z) || Math.abs(x) < 3 && Math.abs(z) < 3) return;   // the small ones are stepped over, and what is made round the middle is a thing to be carried about
    const k = key(x, z); let L = CELL.get(k); if (!L) CELL.set(k, L = []); for (let i = 0; i < L.length; i += 5) if (Math.abs(L[i] - x) + Math.abs(L[i + 1] - y) + Math.abs(L[i + 2] - z) < .03) return;   // a house that is built again lays the same stones again
    L.push(x, y, z, r, ry); api.n++;
  }
  /* grow: how much room round the feet; tall: up to where */
  api.in = (x, y, z, grow = .14, tall = 1.55) => {
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = CELL.get(key(x + i * 2, z + j * 2)); if (!L) continue; for (let q = 0; q < L.length; q += 5) { const dx = x - L[q], dz = z - L[q + 2], r = L[q + 3] * .92 + grow; if (dx * dx + dz * dz < r * r && L[q + 1] + L[q + 4] > y + .2 && L[q + 1] - L[q + 4] < y + tall) return true; } }
    return false;
  };
  /* a point in one (a lens, or a place on the way from it to a face), with this much to spare */
  api.at = (x, y, z, grow = .06) => {
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = CELL.get(key(x + i * 2, z + j * 2)); if (!L) continue; for (let q = 0; q < L.length; q += 5) { const dx = x - L[q], dz = z - L[q + 2], r = L[q + 3] * .94 + grow; if (dx * dx + dz * dz < r * r && Math.abs(y - L[q + 1]) < L[q + 4] + grow) return true; } }
    return false;
  };
  api.between = (x, y, z, X, Y, Z) => { const n = Math.min(24, Math.ceil(Math.hypot(X - x, Y - y, Z - z) / .22)); for (let i = 0; i < n; i++) { const k = i / n; if (api.at(x + (X - x) * k, y + (Y - y) * k, z + (Z - z) * k, .02)) return true; } return false; };
  /* how far it is from here to the edge of the nearest stone that stands above the ground, up to max */
  api.room = (x, y, z, max = 2) => { let m = max; const n = Math.ceil((max + 1) / 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const L = CELL.get(key(x + i * 2, z + j * 2)); if (!L) continue; for (let q = 0; q < L.length; q += 5) { if (L[q + 1] + L[q + 4] < y + .10 || L[q + 1] - L[q + 4] > y + 1.8) continue; const d = Math.hypot(L[q] - x, L[q + 2] - z) - L[q + 3]; if (d < m) m = d; } } return m; };
  api.near = (x, z, r) => { const out = [], n = Math.ceil(r / 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const L = CELL.get(key(x + i * 2, z + j * 2)); if (L) for (let q = 0; q < L.length; q += 5) if (Math.hypot(L[q] - x, L[q + 2] - z) < r) out.push([L[q], L[q + 1], L[q + 2], L[q + 3], L[q + 4]]); } return out; };
  { const old = lump82; lump82 = function (s, o) { if (api.on && o) note(o.x, o.y, o.z, o.rx, o.ry, o.rz); return old.apply(this, arguments); }; }
  if (HH.homes16) { const old = HH.homes16.block; HH.homes16.block = function (s, x, y, z, a, hw, hh, hd) { if (api.on) note(x, y, z, hw, hh, hd); return old.apply(this, arguments); }; }
  return api;
})();
/* ===================== [STONES 16] END ===================== */
