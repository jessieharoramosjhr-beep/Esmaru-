/* ===================== [WILD TRUNKS 16] BEGIN · owner claudeA · HH.wildTrunks16 =====================
   Jessie, 31 Dec 2026, about her rock and the south-west shore: "look for any parts where the collision might not be that good ... not just looks wise, but also like mechanically." And their rule of 30 Dec for
   everything that is built: collision with each object in mind, "not just giving it general like physics".

   What was wrong. The island's trees stop a body (054 plTrunkHit), but the plants that are planned one by one (036 floraPlan119: cardón, palm, juniper, wild olive, fig, and the dead cardón that stays standing)
   did not: one walked through a palm's trunk and through a cardón as if it were smoke.

   What each one does now. Only what is wood, or as hard as wood, stops a body; leaves and thin twigs still give way (055zzzzz5b bends them).
     cardón      Euphorbia canariensis: a clump of upright, four- or five-edged, spiny stems as thick as a forearm from one foot [S docs/PLANTS.md]. It stops her at its outer stems, and it still pricks (036). Its foot
                 is the wider the older the clump is [G: .55 of its drawn size: the stems stand .8 of it apart between knee and shoulder, measured on the drawn plants]
     palm        one trunk, .35 m, as it is drawn (it was .24 until 1 Jan 2027: one stood a hand deep in the bark)
     juniper     a short thick trunk, bent, .22 m
     olive, fig  .16 m
     dead cardón the grey stump, .2 m
   Tabaiba, broom and fern are pushed aside.

   Cost: the plan is laid in squares of 8 m once for each island; a body asks one square. Nothing is made while playing. Test: tests/feet-on-rock.cjs */
HH.wildTrunks16 = (() => {
  const M = { on: true, err: null, n: 0, laid: 0 }, Q = 8, FOOT = { cardon: .55, palm: .35, sabina: .22, olive: .16, fig: .16, pine: .28, dragon: .4, laurel: .2 }, TALL = { cardon: 2.2, palm: 9, sabina: 2.4, olive: 2.4, fig: 2, pine: 9, dragon: 4, laurel: 5 };
  let plan = null, len = -1, head = new Int32Array(1), next = new Int32Array(0), W = 0, H = 0;
  function lay(p) {
    plan = p; len = p.length; W = Math.ceil(SX / Q); H = Math.ceil(SZ / Q); if (head.length !== W * H) head = new Int32Array(W * H); head.fill(-1); if (next.length < len) next = new Int32Array(len + 128); M.n = 0; M.laid++;
    for (let i = 0; i < len; i++) { const f = p[i]; if (!f || !FOOT[f.kind]) continue; const q = Math.max(0, Math.min(W - 1, Math.floor(f.x / Q))) + Math.max(0, Math.min(H - 1, Math.floor(f.z / Q))) * W; next[i] = head[q]; head[q] = i; M.n++; }
  }
  function hit(x, y, z, hw) {
    const p = F119.plan; if (!M.on || !p) return false; if (p !== plan || p.length !== len) lay(p); const r = hw || .3, x0 = Math.max(0, Math.floor((x - 1.6) / Q)), x1 = Math.min(W - 1, Math.floor((x + 1.6) / Q)), z0 = Math.max(0, Math.floor((z - 1.6) / Q)), z1 = Math.min(H - 1, Math.floor((z + 1.6) / Q));
    for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) for (let i = head[a + b * W]; i >= 0; i = next[i]) {
      const f = p[i], s = f.s || 1, R = FOOT[f.kind] * s + r * .8, dx = f.x - x, dz = f.z - z; if (dx * dx + dz * dz >= R * R || y > f.y + TALL[f.kind] * s || y < f.y - 1.2) continue;
      if (f.clear === false) continue;   /* not drawn there: a street or a door (036) */ return true; }
    return false;
  }
  if (typeof plTrunkHit === 'function') { const was = plTrunkHit; plTrunkHit = function (x, y, z, hw) { return was.apply(this, arguments) || hit(x, y, z, hw); }; }
  M.hit = hit; return M;
})();
/* ===================== [WILD TRUNKS 16] END ===================== */
