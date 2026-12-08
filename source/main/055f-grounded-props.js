/* ===================== [GROUNDED PROPS v1.12.5] BEGIN ===================== */
/* owner claudeA. The ground is drawn as a smoothed surface ([TRAVERSAL v111]), but a prop stands at the flat height of the
   block it sits on. On a slope, sand above the tide line most of all, the drawn ground falls away under its downhill side
   and the posts, slabs and crates of a camp hang in the air. A prop that stands directly on natural ground now reaches down
   to the drawn surface: each part that touches the prop's floor is lengthened down to the lowest drawn ground under it.
   Only what is drawn changes. The saved prop, its cells and its collision stay the same. Floors, roads, lots and
   built blocks are left alone, because terrainPatch111 only answers for natural soil. */
(function () {
  'use strict';
  const MAXDROP = 2.5, NEAR = 80;
  const baseOf = p => (p._gt1125 && p.t === p._gt1125) ? p._gt1125._base1125 : p.t;
  function groundUnder(p, wx, wz) {
    try { const ix = Math.floor(wx), iz = Math.floor(wz), pt = terrainPatch111(ix, iz); if (!pt || pt.gy !== p.y - 1) return null;
      const y = terrainPoint111(wx, wz); return Number.isFinite(y) ? y : null; } catch (_) { return null; }
  }
  function ground(p) {
    if (!p || !p.t) return; const base = baseOf(p); if (!base || !base.parts || !base.parts.length || base.ground1125 === false || /door|gate/i.test(String(p.tid || base.id || ''))) return;
    const key = worldVer + ':' + p.y + ':' + p.rot + ':' + (base.parts.length); if (p._g1125 === key && p._gb1125 === base) return; p._g1125 = key; p._gb1125 = base;
    const a = (p.rot || 0) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); let changed = false;
    const parts = base.parts.map(q => {
      const h = q[4], bot = q[1] - h / 2; if (q[7] || bot > .06 || bot < -.3 || h < .08) return q;
      const hw = Math.max(.02, q[3] / 2 - .02), hd = Math.max(.02, q[5] / 2 - .02); let lo = Infinity, any = false;
      for (const [ox, oz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd], [0, 0]]) { const lx = q[0] + ox, lz = q[2] + oz, g = groundUnder(p, p.cx + c * lx + s * lz, p.cz - s * lx + c * lz); if (g === null) continue; any = true; if (g < lo) lo = g; }
      if (!any) return q; const drop = p.y + bot - lo; if (!(drop > .04)) return q;
      const d = Math.min(drop, MAXDROP) + .04; changed = true; return [q[0], q[1] - d / 2, q[2], q[3], h + d, q[5], q[6], q[7]];
    });
    /* a full own copy, so code that copies p.t with Object.assign keeps every field */
    if (changed) { const t = Object.assign({}, base, { parts }); Object.defineProperty(t, '_base1125', { value: base }); p.t = p._gt1125 = t; } else { p.t = base; p._gt1125 = null; }
  }
  function groundNear(all) { const fx = (typeof P !== 'undefined' && P) ? P.x : 0, fz = (typeof P !== 'undefined' && P) ? P.z : 0;
    for (const p of props) { if (!all && (p.cx - fx) ** 2 + (p.cz - fz) ** 2 > NEAR * NEAR) continue; try { ground(p); } catch (_) {} } }
  { const old = addProp; addProp = function () { const p = old.apply(this, arguments); try { ground(p); } catch (_) {} return p; }; }
  let wait = 0, seen = -1;
  HH.on('tick:after', function (dt) { wait -= (+dt || .016); if (wait > 0 && seen === worldVer) return; if (wait > 0) return; wait = .5; seen = worldVer; groundNear(false); }, { id: 'ground1125/tick', owner: 'claudeA' });
  HH.on('extLoad:after', function () { try { groundNear(true); } catch (_) {} }, { id: 'ground1125/load', owner: 'claudeA' });
  HH.ground1125 = { ground, groundNear, baseOf };
})();
/* ===================== [GROUNDED PROPS v1.12.5] END ===================== */
