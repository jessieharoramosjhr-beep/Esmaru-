/* ===================== TALKING TO PEOPLE (v104) END ===================== */

/* ===================== [VISUALS v105] MENU LIVE SCENE LAYER BEGIN =====================
   Mantecas menu chrome on the latest v104-sol tree (Sol's HH.menuScene94 already
   landed). RELEASE83 and sw.js CACHE are not bumped. DEMO94 is not edited.
   This layer uses HH.menuScene94 and HH.on('menu:sceneReady'|'menu:sceneChange'|
   'menu:teardown'|'startGame:before'). It does not replace her API or wrap functions.
   Job of this layer: style the title over the live village and start
   her preset cycle once the live vale is ready, hide Pale Ones while the title
   is up, keep Bea's strings and the gold focus ring, subtitle-size the 812x375
   links, and boot the sealed demo even when a real save exists (the sandbox
   still does not write hh_save). Island look and the dragon tree stay.
   Cameras are wide establishing look-ats (25–60 m, 6 m near-clearance, content
   on the left two-thirds, calm right under the panel), registered via register().
   ===================== */

(function menuChrome105() {
  const HIDDEN = [];
  let cycling = false;

  function api() {
    try { return (typeof HH !== 'undefined' && HH.menuScene94) || (window.HG && window.HG.menuScene94) || null; } catch (_) { return null; }
  }
  function live() {
    try { return !!(typeof DEMO94 !== 'undefined' && DEMO94.live); } catch (_) { return false; }
  }
  function injectCss() {
    if (document.getElementById('menu105css')) return;
    const st = document.createElement('style');
    st.id = 'menu105css';
    st.textContent = `
body.menu94 #screen{
  pointer-events:none;
  background:linear-gradient(180deg, rgba(18,16,14,.40), rgba(18,14,10,.20) 42%, rgba(18,12,8,.50));
  background-color:transparent;
}
body.menu94world #screen,body.menu105live #screen{background:transparent;pointer-events:none}
body.menu94 #m94 .col,body.menu94 #m94 .links,body.menu94 #m94 .ttl,body.menu94 #padCheck{pointer-events:auto}
body.menu94 #m94 .ttl{
  background:none;border-radius:0;padding:.35em .2em .45em;
  text-shadow:0 2px 18px rgba(0,0,0,.85),0 0 6px rgba(0,0,0,.6);
}
#m94 .col .btn:hover,#m94 .col .btn:focus-visible,#m94 .col .btn.padfocus{
  border-color:#f0cf74;box-shadow:0 0 0 2px rgba(240,207,116,.45),0 0 22px rgba(240,207,116,.32);
}
@media (max-height:430px),(max-width:900px){
  #m94 .links .btn,#m94 .links .btn.pri{
    all:unset;cursor:pointer;color:#f0e4c8;
    font:600 clamp(10px,1.35vw,12px)/1.35 system-ui,sans-serif;
    text-shadow:none;border-bottom:1px solid rgba(240,228,200,.55);
  }
  #m94 .links .btn:hover,#m94 .links .btn.padfocus,#m94 .links .btn:focus-visible{color:#f0cf74;border-color:#f0cf74}
}
`;
    document.head.appendChild(st);
  }
  function hidePale() {
    try {
      if (typeof ents === 'undefined') return;
      for (const e of ents) {
        if (!e || e.dead || e._menu94) continue;
        const t = e.type;
        const pale = t === 'husk' || t === 'wanderer' || t === 'burster' || e.pale || e.cdna || (e.v && e.v.pale);
        if (!pale) continue;
        if (!e.hidden) { e.hidden = true; HIDDEN.push(e); }
      }
    } catch (_) {}
  }
  function showPale() {
    try { for (const e of HIDDEN) e.hidden = false; } catch (_) {}
    HIDDEN.length = 0;
  }

  function gy(x, z) {
    try { return groundY(Math.floor(x), Math.floor(z)); } catch (_) { return 20; }
  }
  function seaLevel() {
    try { return (typeof SEA === 'number') ? SEA : 17; } catch (_) { return 17; }
  }
  function losHits(ex, ey, ez, tx, ty, tz) {
    if (typeof menuSceneLosHits104 === 'function') return menuSceneLosHits104(ex, ey, ez, tx, ty, tz);
    const dx = tx - ex, dy = ty - ey, dz = tz - ez, L = Math.hypot(dx, dy, dz) || 1;
    let hits = 0, fg = 0;
    for (let s = 0.8; s < L - 1; s += 0.55) {
      let blocked = false;
      try { blocked = typeof cameraBlocked104 === 'function' && cameraBlocked104(ex + dx / L * s, ey + dy / L * s, ez + dz / L * s, 0.12); } catch (_) {}
      if (blocked) {
        hits++;
        if (s < Math.min(7, L * 0.45)) fg++;
      }
    }
    return { hits, fg, dist: L };
  }
  function blockedAt(x, y, z, r) {
    try { return typeof cameraBlocked104 === 'function' && cameraBlocked104(x, y, z, r == null ? 0.28 : r); } catch (_) { return false; }
  }
  function treeRadius(t) {
    if (!t) return 3;
    if (t.sp === 'dragonold' || t.sacred81) return Math.max(6, (t.h || 7) * 0.45);
    return t.pine ? 2.2 : 3;
  }
  function houses() {
    try { return ((typeof VALE63 !== 'undefined' && VALE63.structures) || []).filter(h => h && !h.removed); } catch (_) { return []; }
  }
  function distToHouse(x, z, h) {
    const w = h.W || 6, d = h.D || 6;
    const cx = Math.max(h.x, Math.min(x, h.x + w));
    const cz = Math.max(h.z, Math.min(z, h.z + d));
    return Math.hypot(x - cx, z - cz);
  }
  function nearGeom(x, y, z, r) {
    const hits = [];
    let minD = 99;
    try {
      if (typeof treeCanopies !== 'undefined') {
        for (const t of treeCanopies) {
          if (!t) continue;
          const rad = treeRadius(t);
          const d = Math.hypot((t.x || 0) - x, (t.z || 0) - z) - rad * 0.15;
          if (d < r) {
            const rec = { kind: (t.sp === 'dragonold' || t.sacred81) ? 'dragon' : 'tree', d: +d.toFixed(2), sp: t.sp || (t.pine ? 'pine' : 'tree') };
            hits.push(rec);
            if (d < minD) minD = d;
          }
        }
      }
    } catch (_) {}
    try {
      for (const h of houses()) {
        const d = distToHouse(x, z, h);
        if (d < r) {
          hits.push({ kind: 'house', d: +d.toFixed(2) });
          if (d < minD) minD = d;
        }
      }
    } catch (_) {}
    try {
      if (typeof props !== 'undefined') {
        for (const p of props) {
          if (!p) continue;
          const px = p.cx != null ? p.cx : p.x, pz = p.cz != null ? p.cz : p.z;
          if (px == null) continue;
          const d = Math.hypot(px - x, pz - z);
          if (d < r) {
            hits.push({ kind: p.type || 'prop', d: +d.toFixed(2) });
            if (d < minD) minD = d;
          }
        }
      }
    } catch (_) {}
    let blockedNear = 0;
    if (blockedAt(x, y, z, 0.28)) blockedNear += 8;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.2832, rr = 2.2;
      if (blockedAt(x + Math.sin(a) * rr, y, z + Math.cos(a) * rr, 0.22)) blockedNear++;
    }
    return { hits: hits.slice(0, 12), minD: +minD.toFixed(2), blockedNear };
  }
  function project(eye, target, px, pz) {
    const fx = target.x - eye.x, fz = target.z - eye.z;
    const fl = Math.hypot(fx, fz) || 1;
    const rx = fz / fl, rz = -fx / fl;
    const fwd = ((px - eye.x) * fx + (pz - eye.z) * fz) / fl;
    const right = (px - eye.x) * rx + (pz - eye.z) * rz;
    return { fwd, right, ang: Math.atan2(right, fwd) };
  }
  function biasLook(eye, cluster, amount) {
    const fx = cluster.x - eye.x, fz = cluster.z - eye.z;
    const fl = Math.hypot(fx, fz) || 1;
    const rx = fz / fl, rz = -fx / fl;
    const a = amount == null ? 0.18 : amount;
    return { x: cluster.x + rx * fl * a, y: cluster.y, z: cluster.z + rz * fl * a };
  }
  function checkShot(name, eye, target, landmarks) {
    const dist = Math.hypot(eye.x - target.x, eye.y - target.y, eye.z - target.z);
    const horiz = Math.hypot(eye.x - target.x, eye.z - target.z);
    const height = eye.y - gy(eye.x, eye.z);
    const near = nearGeom(eye.x, eye.y, eye.z, 6);
    const los = losHits(eye.x, eye.y, eye.z, target.x, target.y, target.z);
    const blocked = blockedAt(eye.x, eye.y, eye.z, 0.28);
    const under = eye.y < seaLevel() + 2.2;
    const ok = horiz >= 25 && horiz <= 60 && near.minD >= 6 && near.blockedNear === 0 && los.fg === 0 && !blocked && !under && height >= 1.8 && height <= 6.8;
    const rec = {
      name, eye: { x: +eye.x.toFixed(2), y: +eye.y.toFixed(2), z: +eye.z.toFixed(2) },
      target: { x: +target.x.toFixed(2), y: +target.y.toFixed(2), z: +target.z.toFixed(2) },
      dist: +horiz.toFixed(2), slant: +dist.toFixed(2), height: +height.toFixed(2),
      nearMin: near.minD, nearHits: near.hits, blockedNear: near.blockedNear,
      losHits: los.hits, losFg: los.fg, blocked, under, ok
    };
    if (landmarks) rec.notes = landmarks;
    return rec;
  }
  function landmarks() {
    let c = null, tree = null;
    try { c = (typeof valeCentre82 === 'function' && valeCentre82()) || (DEMO94 && DEMO94.c); } catch (_) {}
    try { tree = (typeof sacredTree81 === 'function' && sacredTree81()) || (typeof ISL81 !== 'undefined' && ISL81.sacred); } catch (_) {}
    if (tree && tree.y == null) {
      try { tree = { x: tree.x, y: gy(tree.x, tree.z), z: tree.z, h: tree.h }; } catch (_) {}
    }
    const g = c ? gy(c.x, c.z) : 20;
    const fire = c ? { x: c.x, y: g + 1.2, z: c.z } : null;
    let stall = null;
    try {
      if (typeof props !== 'undefined') {
        for (const p of props) {
          if (!p) continue;
          const t = p.type || p.id || '';
          if (/stall|market|campfire|bonfire/i.test(t)) {
            const px = p.cx != null ? p.cx : p.x, pz = p.cz != null ? p.cz : p.z;
            if (!stall || /stall|market/i.test(t)) stall = { x: px, y: (p.cy != null ? p.cy : p.y) || g + 1, z: pz, type: t };
          }
        }
      }
    } catch (_) {}
    let treeH = 7;
    try {
      if (typeof treeCanopies !== 'undefined') {
        const dtr = treeCanopies.find(t => t && (t.sp === 'dragonold' || t.sacred81));
        if (dtr) treeH = dtr.h || 7;
        else if (tree) {
          let best = null, bestD = 9;
          for (const t of treeCanopies) {
            const d = Math.hypot(t.x - tree.x, t.z - tree.z);
            if (d < bestD) { bestD = d; best = t; }
          }
          if (best) treeH = best.h || 7;
        }
      }
    } catch (_) {}
    return { c, tree, treeH, fire, stall, houses: houses(), gy: g };
  }
  function scoreCandidate(kind, eye, look, L) {
    const rec = checkShot(kind, eye, look);
    if (!rec.ok) return rec.ok === false ? -1e6 + (rec.losFg ? -80 : 0) + (rec.blocked ? -80 : 0) + (rec.nearMin < 6 ? -40 : 0) : -1e6;
    let s = 40 + Math.min(20, rec.dist * 0.25) - rec.losHits * 3;
    if (rec.height >= 2.15 && rec.height <= 5.2) s += 8;
    if (rec.dist >= 32 && rec.dist <= 55) s += 6;
    const tree = L.tree, fire = L.fire;
    if (tree) {
      const dTree = Math.hypot(eye.x - tree.x, eye.z - tree.z);
      const pr = project(eye, look, tree.x, tree.z);
      if (kind === 'bigtree') {
        if (dTree < 36 || dTree > 58) s -= 20;
        else s += 14;
        const angSize = (L.treeH || 7) / Math.max(8, dTree);
        if (angSize > 0.12 && angSize < 0.32) s += 10;
        if (pr.ang > -0.45 && pr.ang < 0.08) s += 8;
        if (dTree < 28) s -= 50;
      } else {
        if (dTree < 18) s -= 50;
        else if (dTree < 25) s -= 18;
        if (pr.fwd > 12 && pr.ang > -0.7 && pr.ang < 0.2) s += 8;
      }
    }
    if (fire) {
      const pr = project(eye, look, fire.x, fire.z);
      if (kind !== 'bigtree' && pr.fwd > 14 && pr.ang > -0.55 && pr.ang < 0.12) s += 10;
    }
    for (const h of (L.houses || [])) {
      const hx = h.x + (h.W || 6) / 2, hz = h.z + (h.D || 6) / 2;
      const pr = project(eye, look, hx, hz);
      if (pr.fwd > 10 && pr.fwd < rec.dist * 0.95 && pr.ang > -0.7 && pr.ang < 0.18) s += 3;
      if (pr.ang > 0.28 && pr.fwd > 8 && pr.fwd < rec.dist * 0.7) s -= 6;
    }
    /* A tall tree or column in the middle of the midground reads as clutter. */
    try {
      if (typeof treeCanopies !== 'undefined') {
        for (const t of treeCanopies) {
          if (!t) continue;
          const pr = project(eye, look, t.x, t.z);
          const size = (t.h || 5) / Math.max(4, pr.fwd);
          if (Math.abs(pr.ang) < 0.22 && pr.fwd > 5 && pr.fwd < 32 && size > 0.18) s -= 40;
        }
      }
    } catch (_) {}
    return s;
  }
  function searchShot(kind, cluster, opts) {
    const L = landmarks();
    const dists = (opts && opts.dists) || [28, 32, 36, 40, 46, 52, 56];
    const heights = (opts && opts.heights) || [2.3, 2.8, 3.4, 4.2, 5.0];
    const prefer = (opts && opts.prefer) || [];
    const bias = (opts && opts.bias) != null ? opts.bias : 0.18;
    const cands = [];
    const angles = [];
    for (const a of prefer) angles.push(a);
    for (let i = 0; i < 32; i++) angles.push(i / 32 * 6.2832);
    const seen = new Set();
    for (const a of angles) {
      const key = (a % 6.2832).toFixed(3);
      if (seen.has(key)) continue;
      seen.add(key);
      for (const R of dists) for (const h of heights) {
        const x = cluster.x + Math.sin(a) * R;
        const z = cluster.z + Math.cos(a) * R;
        const y = gy(x, z) + h;
        if (y < seaLevel() + 2.4) continue;
        const eye = { x, y, z };
        const look = biasLook(eye, cluster, bias);
        const sc = scoreCandidate(kind, eye, look, L);
        cands.push({ eye, target: look, score: sc, a, R, h });
      }
    }
    cands.sort((p, q) => q.score - p.score);
    return cands[0] && cands[0].score > -100 ? cands[0] : null;
  }
  function logClearance(bag) {
    try { window.__menu105clear = bag; } catch (_) {}
    try { console.log('[menu105clear]', JSON.stringify(bag)); } catch (_) {}
  }
  function checkCurrent(name) {
    let eye = null, target = null;
    try {
      if (window.HG && window.HG.camEx != null) eye = { x: window.HG.camEx, y: window.HG.camEy, z: window.HG.camEz };
    } catch (_) {}
    try {
      const a = api();
      const cur = a && a.current && a.current();
      const def = cur && (cur.eye ? cur : null);
      if (def && def.target) target = def.target;
      if (!eye && def && def.eye) eye = def.eye;
      if (typeof MSC104 !== 'undefined' && MSC104.eye) eye = MSC104.eye;
      if (typeof MSC104 !== 'undefined' && MSC104.target) target = MSC104.target;
    } catch (_) {}
    if (!eye || !target) return null;
    return checkShot(name || 'current', eye, target);
  }
  function refinePresets() {
    const a = api();
    if (!a || typeof a.register !== 'function') return;
    const L = landmarks();
    if (!L.fire && !L.c) return;
    const fire = L.fire || { x: L.c.x, y: L.gy + 1.2, z: L.c.z };
    const tree = L.tree;
    const treeMid = tree
      ? { x: tree.x, y: (tree.y != null ? tree.y : L.gy) + Math.min(8, (L.treeH || 7) * 0.55), z: tree.z }
      : null;
    const vale = { x: fire.x, y: L.gy + 2.0, z: fire.z };
    const wide = tree
      ? { x: fire.x * 0.62 + tree.x * 0.38, y: L.gy + 2.3, z: fire.z * 0.62 + tree.z * 0.38 }
      : vale;
    /* Preferred world axes from seed 93093 / Sol's baked look-ats, extended to 25–60 m. */
    const se = Math.atan2(45, 51);
    const west = Math.atan2(-24.5, 5.6);
    const ne = Math.atan2(1, 1);
    const bag = { at: Date.now(), shots: {} };
    /* Log Sol's built-in four without overwriting them. Wide alternatives
       and extra establishing shots are registered under new names; we keep
       whichever framing looks better per spot after a visual compare. */
    try {
      const bag0 = (typeof HH !== 'undefined' && HH.menuScenes94) || (typeof MENU_SCENES_94 !== 'undefined' && MENU_SCENES_94);
      for (const name of ['hearth', 'street', 'bigtree', 'fields']) {
        const prev = bag0 && bag0[name];
        if (prev && prev.eye && prev.target) bag.shots[name] = checkShot(name, prev.eye, prev.target);
      }
    } catch (_) {}
    /* Sol's hearth / street / bigtree already read as the village. Do not
       overwrite them. Sol's fields looks into the treeline (68 m, blocked)
       and hides the vale — replace it with a 25–40 m WNW establishing shot
       that shows the path, houses, and the whole dragon tree. */
    /* The known-good establishing shot from the first pass: 28 m at yaw 5.2,
       height 4.6, looking at the vale/tree blend — path between turf houses,
       whole dragon tree, sky. Keep the search tight around that pose. */
    const wnw = 5.2;
    const specs = [
      { name: 'fields', cluster: wide, dists: [28, 30, 32], heights: [4.2, 4.6, 5.0], prefer: [wnw, wnw + 0.06, wnw - 0.06], bias: 0.06, fov: 82, path: { type: 'drift', period: 32, yaw: 0.04, bob: 0.08 } }
    ];
    const kept = [];
    for (const sp of specs) {
      if (!sp.cluster || !Number.isFinite(sp.cluster.x)) continue;
      let found = searchShot(sp.name, sp.cluster, sp);
      if (!found) {
        try {
          const bag0 = (typeof HH !== 'undefined' && HH.menuScenes94) || (typeof MENU_SCENES_94 !== 'undefined' && MENU_SCENES_94);
          const prev = bag0 && bag0[sp.name];
          if (prev && prev.eye && prev.target) {
            const dx = prev.eye.x - prev.target.x, dz = prev.eye.z - prev.target.z;
            const Lh = Math.hypot(dx, dz) || 1;
            const R = Math.max(28, Math.min(56, Lh < 25 ? 40 : Lh > 60 ? 54 : Lh));
            const x = prev.target.x + dx / Lh * R;
            const z = prev.target.z + dz / Lh * R;
            const h = Math.max(2.4, Math.min(5.2, (prev.eye.y - gy(prev.eye.x, prev.eye.z)) || 3.4));
            const eye = { x, y: gy(x, z) + h, z };
            const look = biasLook(eye, sp.cluster, sp.bias);
            const sc = scoreCandidate(sp.name, eye, look, L);
            if (sc > -100) found = { eye, target: look, score: sc, a: 0, R, h };
          }
        } catch (_) {}
      }
      if (!found) {
        bag.shots[sp.name] = { ok: false, reason: 'no-clear-candidate' };
        continue;
      }
      const rec = checkShot(sp.name, found.eye, found.target);
      rec.score = +found.score.toFixed(2);
      rec.fov = sp.fov;
      bag.shots[sp.name] = rec;
      if (!rec.ok) continue;
      try {
        a.register(sp.name, {
          eye: found.eye,
          target: found.target,
          tod: 0.27,
          weather: 'clear',
          fov: sp.fov,
          path: sp.path
        });
        kept.push(sp.name);
      } catch (e) {
        rec.registerError = String(e && e.message || e);
      }
    }
    bag.kept = kept;
    logClearance(bag);
    try { window.__menu105check = checkCurrent; } catch (_) {}
    return bag;
  }
  function startCycle() {
    const a = api();
    if (!a || cycling) return;
    cycling = true;
    try { document.body.classList.add('menu105live'); } catch (_) {}
    hidePainted();
    hidePale();
    try { refinePresets(); } catch (e) { try { console.warn('menu105 refine', e); } catch (_) {} }
    try { if (typeof a.set === 'function') a.set('hearth', { blend: 0 }); } catch (_) {}
    try { if (typeof a.cycle === 'function') a.cycle(18000); } catch (_) {}
  }
  function teardown() {
    cycling = false;
    showPale();
    try { document.body.classList.remove('menu105live'); } catch (_) {}
  }
  function bootIfNeeded() { /* v105 codex: both title paths share one sealed sandbox. */
    demo94Start();
  }

  try { injectCss(); } catch (_) {}

  try {
    HH.on('menu:sceneReady', function () {
      try { startCycle(); } catch (_) {}
    }, { id: 'menu:sceneReady@v105:chrome', owner: 'lead', order: 10500, stage: null, direct: null });
  } catch (_) {}
  try {
    HH.on('menu:teardown', function () {
      try { teardown(); } catch (_) {}
    }, { id: 'menu:teardown@v105:chrome', owner: 'lead', order: 10500, stage: null, direct: null });
  } catch (_) {}
  try {
    HH.on('render:before', function () {
      try {
        injectCss();
        if (live()) { hidePale(); if (api() && !cycling) startCycle(); }
      } catch (_) {}
    }, { id: 'render@v105:menu-chrome', owner: 'lead', order: 10520, stage: null, direct: null });
  } catch (_) {}
  /* v105 codex: DEMO94.realStart replaces the redundant window mode-proof flags. */

  try {
    setTimeout(function () {
      try {
        if (!live() && !(typeof DEMO94 !== 'undefined' && (DEMO94.on || DEMO94.boot))) bootIfNeeded();
      } catch (_) {}
    }, 1400);
  } catch (_) {}
})();

/* ===================== [VISUALS v105] MENU LIVE SCENE LAYER END ===================== */

/* ===================== [UI v104.1] INTERACTION CARD BEGIN · lead (Claude #1 acting) =====================
   The interaction menu (openPie) as a centred card like the owner's reference: a gold-edged dark card, the target's
   name as a serif title between ornaments, and a column of cream pill buttons, each with a small line icon.
   Icons are picked from the action's words; an action's own ic is used when no word matches. CSS only, no wrappers. */
const PIE_ICONS105={
  talk:'<path d="M4 5h16v10H9l-5 4z"/><circle cx="9" cy="10" r=".6"/><circle cx="12" cy="10" r=".6"/><circle cx="15" cy="10" r=".6"/>',
  read:'<path d="M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z"/>',
  sign:'<path d="M12 3v18M5 6h12l2 2.5-2 2.5H5zM19 13H8l-2 2.5L8 18h11z"/>',
  pin:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  door:'<path d="M6 21V4h12v17M3 21h18"/><circle cx="14.5" cy="12.5" r=".8"/>',
  help:'<path d="M2 11l4-4 4 2 3-2 4 1 5 3M6 7l-2 6 6 5c1 .8 2.3.6 3-.3l5-6M10 13l3 3M12 11l3 3"/>',
  lift:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
  bind:'<path d="M7 20v-7l-2-3V5.5a1 1 0 0 1 2 0V9M9 9V4.5a1 1 0 0 1 2 0V10M17 20v-7l2-3V5.5a1 1 0 0 0-2 0V9M15 9V4.5a1 1 0 0 0-2 0V10M7 15h10"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.7-.7-1.6-1-2.5-1-1.4 0-2.5.7-2.5 1.8 0 2.7 5 1.3 5 4 0 1.1-1.1 1.8-2.5 1.8-1 0-1.9-.4-2.5-1M12 6.5v11"/>',
  gift:'<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3-4.5-.5C8 8 12 7 12 7zM12 7c1-3 5-3 4.5-.5C16 8 12 7 12 7z"/>',
  fist:'<path d="M7 11V8a1.5 1.5 0 0 1 3 0v2M10 9V7a1.5 1.5 0 0 1 3 0v3M13 9.5V8a1.5 1.5 0 0 1 3 0v4M7 11c-1.5 0-2 1-2 2.5 0 4 2.5 6.5 6.5 6.5S18 18 18 14v-3a1.5 1.5 0 0 0-3 0"/>',
  food:'<path d="M3 11h18c0 4.5-4 8-9 8s-9-3.5-9-8zM8 8c0-1 1-1.5 1-2.5M12 8c0-1 1-1.5 1-2.5M16 8c0-1 1-1.5 1-2.5"/>',
  rest:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  fire:'<path d="M12 21c-3.5 0-6-2.4-6-5.6 0-3.6 3-5.4 3.6-9.4 2.6 1.6 3.4 4 3.2 6 1-.6 1.8-1.8 2-3 1.8 1.6 3.2 3.8 3.2 6.4 0 3.2-2.5 5.6-6 5.6z"/>',
  heart:'<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/>', /* v104.2 merge: social categories */
  smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8 13.5c1 1.8 2.4 2.7 4 2.7s3-.9 4-2.7"/><circle cx="9" cy="9.8" r=".7"/><circle cx="15" cy="9.8" r=".7"/>',
  dot:'<path d="M12 5l7 7-7 7-7-7z"/>'
};
const PIE_RULES105=[/* v104.2 merge (Claude #2): the social menu's own categories (Friendly, Funny, Romance, Mean, Work) had no rule and all fell to the diamond. */
  [/^romance\b|\bflirt|\bkiss|\bcourt\b|\bwoo\b|propose/,'heart'],[/^friendly\b|\bbefriend/,'help'],[/^funny\b|\bjoke|\bjest/,'smile'],[/^mean\b|insult|\bmock/,'fist'],[/^work\b|\bhire\b|\bjob\b|chore/,'lift'],
  [/\bbind|\btie\b|rope/,'bind'],[/\bhelp|together|assist|carry/,'help'],[/\blift|pick up|\btake\b|gather|collect/,'lift'],
  [/travel|\bgo to\b|walk to|\bhead\b|\bleave\b|follow/,'pin'],[/\benter\b|\bdoor\b|inside|go in|\bexit\b/,'door'],
  [/\bread\b|record|notes|journal|\bbook\b|letter|reconstruction/,'read'],[/find out|learn|history|origin|\bwhere\b/,'sign'],
  [/attack|punch|fight|\bhit\b|antagon|threat|\bduel\b/,'fist'],[/trade|\bbuy\b|\bsell\b|\bcoin|\bpay\b|\bshop\b|tithe|bribe/,'coin'],
  [/\bgive\b|\bgift|\boffer\b/,'gift'],[/\beat\b|drink|food|meal|\bfeed\b|supper|cook/,'food'],[/sleep|\brest\b|\bbed\b|\bnap\b/,'rest'],
  [/\bfire\b|lantern|torch|kindle|\blight the\b/,'fire'],[/talk|chat|\bask\b|greet|gossip|news|joke|compliment|flirt|tell|say|speak|apolog|thank/,'talk']];
function pieIcon105(a){const t=String(a&&a.n||'').replace(/<[^>]*>/g,'').toLowerCase();let k=null;for(const[re,key]of PIE_RULES105)if(re.test(t)){k=key;break}
  if(!k&&a&&a.ic&&typeof a.ic==='string'&&a.ic.trim())return a.ic;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+PIE_ICONS105[k||'dot']+'</svg>'}
{const st=document.createElement('style');st.id='pie105';st.textContent=`
#pie.card105.card105:not(.hidden){display:flex!important;align-items:center;justify-content:center;flex-direction:column;gap:0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box;background:rgba(12,8,4,.42)}
#pie.card105 .pk105{position:relative;width:min(27rem,calc(100vw - 28px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;box-sizing:border-box;padding:14px 16px 12px;background:linear-gradient(180deg,#2e2117,#21170f);color:#f6efe0;border:3px solid #e0b65a;border-radius:30px;box-shadow:inset 0 0 0 2px #4a3520,0 18px 50px rgba(0,0,0,.55)}
#pie.card105 .pkh105{display:flex;align-items:center;justify-content:center;gap:12px;padding:4px 6px 2px;text-align:center}
#pie.card105 .pkh105 b{font:700 clamp(1.35rem,3.1vw,2rem)/1.15 Georgia,'Times New Roman',serif;letter-spacing:.01em;color:#fbf3e1;text-shadow:0 2px 0 #120c06}
#pie.card105 .pko105{flex:0 0 22px;height:22px;background:radial-gradient(circle at 50% 50%,#e0b65a 0 22%,transparent 23%),conic-gradient(from 45deg,transparent 0 12%,#e0b65a 12% 13%,transparent 13% 37%,#e0b65a 37% 38%,transparent 38% 62%,#e0b65a 62% 63%,transparent 63% 87%,#e0b65a 87% 88%,transparent 88%);border-radius:50%;opacity:.9}
#pie.card105 .pkr105{height:12px;margin:2px 18% 4px;background:linear-gradient(90deg,transparent,#e0b65a 18%,#e0b65a 44%,transparent 44% 56%,#e0b65a 56%,#e0b65a 82%,transparent),linear-gradient(45deg,transparent 40%,#e0b65a 40% 60%,transparent 60%) center/9px 9px no-repeat;background-size:100% 2px,9px 9px;background-position:center,center;background-repeat:no-repeat}
#pie.card105 .pkl105{display:flex;flex-direction:column;gap:9px;padding:6px 3px 6px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-height:0}
#pie.card105.card105 .pb{position:static;transform:none!important;width:100%;min-width:0;min-height:48px;margin:0;display:flex;align-items:center;justify-content:flex-start;gap:14px;padding:.5rem 1.15rem .5rem .9rem;box-sizing:border-box;background:linear-gradient(180deg,#fdf7e8,#f3e7cc);color:#2c1f0e;border:2px solid #5a3d1f;border-radius:999px;box-shadow:0 2px 0 #4a3219,0 4px 10px rgba(0,0,0,.28);font:700 clamp(.98rem,2.2vw,1.2rem)/1.2 Georgia,'Times New Roman',serif;text-align:left;white-space:normal;word-break:normal;overflow-wrap:anywhere;cursor:pointer}
#pie.card105 .pki105{flex:0 0 1.7em;width:1.7em;height:1.7em;display:grid;place-items:center;color:#3a2814;font-size:1.05em;font-style:normal}
#pie.card105 .pki105 svg{width:100%;height:100%;display:block}
#pie.card105 .pkt105{flex:1 1 auto;min-width:0}
#pie.card105.card105 .pb:hover,#pie.card105.card105 .pb:focus-visible,#pie.card105.card105 .pb.padfocus{outline:none;background:linear-gradient(180deg,#fffaf0,#f8ecd0);border-color:#f3c95c;box-shadow:0 0 0 3px #f3c95c,0 0 18px rgba(243,201,92,.6),0 4px 10px rgba(0,0,0,.28)}
#pie.card105.card105 .pb:active{background:#f0d48a}
#pie.card105 .pb em{font-style:italic;font-weight:700;margin-left:.35em}
@media (max-height:520px) and (min-width:600px){#pie.card105.many105 .pk105{width:min(46rem,calc(100vw - 28px))}#pie.card105.many105 .pkl105{display:grid;grid-template-columns:1fr 1fr;align-content:start}}
@media (max-height:420px){#pie.card105 .pk105{padding:8px 12px 8px;border-radius:24px}#pie.card105 .pkr105{display:none}#pie.card105.card105 .pb{min-height:44px;padding:.35rem 1rem .35rem .8rem}}
`;document.head.appendChild(st)}
/* ===================== [UI v104.1] INTERACTION CARD END ===================== */

/* ===================== [CINEMA v105] OPENING ORDER, CLEAR CAMERAS, REEL FRAMES BEGIN · claudeA =====================
   The opening reels play before the First Light notebook, a new campaign fades in from black,
   and no reel or scene camera films through a wall. */
const OPEN105 = { hold: false, t: 0, idle: 0, cover: false, timer: 0 };
function fade105(on, ms) {
  let d = document.getElementById('fade105');
  if (!d) { d = document.createElement('div'); d.id = 'fade105'; d.style.cssText = 'position:fixed;inset:0;background:#0b0907;z-index:2147483000;pointer-events:none;opacity:0'; document.body.appendChild(d); }
  d.style.transition = ms ? 'opacity ' + ms + 'ms ease' : 'none'; d.style.opacity = on ? '1' : '0'; return d;
}
function uncover105() { clearTimeout(OPEN105.timer); OPEN105.timer = 0; if (!OPEN105.cover) return; OPEN105.cover = false; fade105(false, 900); }
/* true when this new campaign will play the landfall reels */
function open105LandfallDue() {
  try {
    if (S.cine84 === false || VX84.moments.landfall === false || VX84.lfDone || dayCount > 1) return false;
    if (localStorage.getItem('hh84-landfall-' + curSlot + '-' + SEED)) return false;
  } catch (_) { return false; }
  return true;
}
function open105HoldNotebook() {
  if (DEMO94.on || !open105LandfallDue()) return false;
  OPEN105.hold = true; OPEN105.t = 0; OPEN105.idle = 0; VX84.lfT = Math.max(VX84.lfT, 2.3); return true;
}
/* v106.1 codex: an interrupted opening cannot cover the next world. */
HH.on('startGame:before', function () {
  clearTimeout(OPEN105.timer); Object.assign(OPEN105, { hold: false, t: 0, idle: 0, cover: false, timer: 0 });
  const cover = document.getElementById('fade105'); if (cover) { cover.style.transition = 'none'; cover.style.opacity = '0'; }
}, { id: 'claudeA/open105:reset', owner: 'claudeA', order: 21000 });
HH.on('tick:after', function (dt) {
  if (!OPEN105.hold) return;
  OPEN105.t += dt; OPEN105.idle = CINE84.on ? 0 : OPEN105.idle + dt;
  const done = VX84.lfDone && OPEN105.idle > 1.2, never = !VX84.lfDone && OPEN105.t > 12;
  if (!(done || never) || !running || inMenu || !campaignOn70()) return;
  OPEN105.hold = false; uncover105();
  try { openCampaign70(); } catch (e) { logErr?.(e && e.message, 'open105'); }
}, { id: 'claudeA/open105:notebook', owner: 'claudeA', order: 21000 });
/* arriving from the title: stay black until the first reel starts */
/* starting a new campaign: stay dark from the title until the first reel starts (or the notebook opens) */
HH.on('startGame:before', function (m, cont) { if (cont || !campaignIntent70 || S.cine84 === false) return; OPEN105.cover = true; fade105(true, 250); OPEN105.timer = setTimeout(uncover105, 9000); }, { id: 'claudeA/open105:cover', owner: 'claudeA', order: 21003 });
window.addEventListener('hh:cinematic', function (e) { if (e.detail && e.detail.phase === 'start') uncover105(); });
/* under a roof (inside a house, under a canopy): a camera here films walls */
function roofed105(c) { const x = Math.floor(c[0]), z = Math.floor(c[2]); for (let y = Math.floor(c[1]) + 1; y < Math.floor(c[1]) + 9; y++) if (solidAt(x, y, z)) return true; return false; }
/* clear sight from a to b: blocks, props and tree trunks, ignoring the last 0.6 m where the subject itself stands */
function los105(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d < .7) return true;
  const n = Math.min(24, Math.max(6, Math.ceil(d / .5))), end = 1 - .6 / d;
  for (let i = 1; i <= n; i++) { const t = end * i / n; if (cameraBlocked104(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, .05)) return false; }
  return true;
}
/* the opening's title card appears 0.6 s into the crane shot, however long the shots before it ran */
HH.on('tick:after', function () {
  if (!CINE84.on || CINE84.name !== 'cin-02-landfall') return; const s = CINE84.shots[CINE84.i], o = CINE84.opts;
  if (s && s.tag === 'title' && o && o.titleAt > 9000) o.titleAt = CINE84.t + .6;
}, { id: 'claudeA/title105', owner: 'claudeA', order: 21002 });
/* reel frames: if a wall or tree stands between the camera and what it films, move the camera in front of it */
function clear105(f) {
  if (!f || !f.look || !f.shot || f.shot.plate || f.shot.stage || f.shot.force || f.shot.noClear || typeof cameraPullAlong104 !== 'function') return f; /* staged sets are framed by hand */
  const L = f.look, sw = f.shot._p106;
  if (sw && (sw.o || sw.k !== 1)) { const p = swing106([f.x, f.y, f.z], L, sw.o, sw.k), vx = L[0] - p[0], vy = L[1] - p[1], vz = L[2] - p[2]; f = Object.assign({}, f, { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)) }); } /* v106: turned before the shot began ([CINEMA v106] prep106) */
  if (los105([f.x, f.y, f.z], L) && !cameraBlocked104(f.x, f.y, f.z, .8)) return f; /* nothing within 0.8 m of the lens either: a rock beside the camera fills the frame */
  const p = cameraPullAlong104(f.x, f.y, f.z, L[0], L[1], L[2], .8), vx = L[0] - p.x, vy = L[1] - p.y, vz = L[2] - p.z;
  return Object.assign({}, f, { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)) });
}
/* v105 claudeA: Gil's plate, half his face lit by the fire; he lifts his head on the second line */
/* v105 claudeA: the arrival, a rowboat in the surf, a lived-in shore watching you come */
/* a scene about a thing (the well, a grave, a door) with no one to talk to: frame the nearest prop from a clear side,
   high enough that the scene's words sit below it. Worked out once per scene. */
function propFrame105(q) {
  if (q._pf105 !== undefined) return q._pf105;
  let best = null, bd = 4.5;
  for (const p of props) { const x = p.cx != null ? p.cx : p.x + (p.W || 1) / 2, z = p.cz != null ? p.cz : p.z + (p.D || 1) / 2, d = Math.hypot(x - P.x, z - P.z); if (d < bd) { bd = d; best = { x, z, y: p.y, r: Math.max(p.W || 1, p.D || 1) / 2 }; } }
  if (!best) return (q._pf105 = null);
  const T = [best.x, best.y + .25, best.z], dist = 4.6 + best.r, a0 = Math.atan2(P.x - best.x, P.z - best.z);
  for (const open of [true, false]) for (const d of [.5, -.5, .95, -.95, 0, 1.5, -1.5, Math.PI]) { /* open sky first, then anywhere clear */
    const a = a0 + d, c = [best.x + Math.sin(a) * dist, best.y + 1.9, best.z + Math.cos(a) * dist];
    const ux = Math.sin(a), uz = Math.cos(a), face = [best.x + ux * (best.r + .45), best.y + 1, best.z + uz * (best.r + .45)]; /* the prop's near face, not its solid middle */
    if (cameraBlocked104(c[0], c[1], c[2], .22) || (open && roofed105(c)) || !los105(c, face)) continue;
    const vx = T[0] - c[0], vy = T[1] - c[1], vz = T[2] - c[2];
    return (q._pf105 = { x: c[0], y: c[1], z: c[2], yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)) });
  }
  return (q._pf105 = null);
}
/* the title after B: B hides the menu so you can look at the village; any button, key or tap brings it back.
   Before v105 nothing did, and a player who pressed B on the title was stuck looking at scenery. */
const PEEK105 = { prev: [], armed: false };
function peek105Open() { return DEMO94.live && !CINE84.on && document.getElementById('screen')?.classList.contains('hidden'); }
function peek105Back() { if (!peek105Open()) return false; PEEK105.armed = false; try { titleScreen(); } catch (e) { logErr?.(e && e.message, 'peek105'); } return true; }
HH.on('render:before', function () {
  if (!DEMO94.live) { PEEK105.prev.length = 0; return; }
  const g = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(p => p && p.connected); const now = g ? g.buttons.map(b => b.pressed) : [];
  const edge = now.some((v, i) => v && !PEEK105.prev[i]), up = PEEK105.prev.some((v, i) => v && !now[i]); PEEK105.prev = now;
  if (!peek105Open()) { PEEK105.armed = false; return; }
  if (!PEEK105.armed) { if (!now.some(Boolean)) PEEK105.armed = true; return; } /* wait for the B that hid it to be let go */
  if (edge) peek105Back();
}, { id: 'claudeA/peek105', owner: 'claudeA', order: 21004 });
addEventListener('keydown', e => { if (peek105Open() && !e.repeat && PEEK105.armed !== null) peek105Back(); }, true);
addEventListener('pointerdown', () => { peek105Open() && peek105Back(); }, true);
/* ===================== [CINEMA v105] OPENING ORDER, CLEAR CAMERAS, REEL FRAMES END ===================== */
/* ===================== [CINEMA v106] THE OPENING ANIMATED, CLEAR CAMERAS, FIGHT CAMERA, LIGHT ON PEOPLE BEGIN · claudeA ===================== */
/* v106 codex: the owner-supplied opening is installed in [OPENING v106]; camera and lighting work follows. */
/* ---- solid for cameras: the round houses' turf domes (drawn larger than their blocks) and bushes and boulders ---- */
function dome106(x, y, z, r) {
  for (const h of VALE63.structures || []) {
    if (!h || !h.style82 || h.removed) continue;
    const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, d = Math.hypot(x - cx, z - cz); if (d > RE82 + .5 + r) continue;
    const dy = y - h.y; if (dy < -.5) continue;
    if (d < RIN82 - .2 - r && dy > 1 + r * .5 && dy < coneY82(d) + .6 - r) continue; /* inside the room is fine */
    if (dy < domeY82(Math.min(RE82, Math.max(0, d - r))) + .25 + r) return true;
  }
  return false;
}
const PLANT106 = { rock: [.5, .85], shrub: [.6, 1.15], broom: [.55, 1.4] }; /* radius and height per unit of scale */
function plant106(x, y, z, r) {
  if (typeof SC82 === 'undefined' || !SC82.grid.size) return false; const gx = Math.floor(x) >> 3, gz = Math.floor(z) >> 3;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = SC82.grid.get((gx + a) * 4096 + (gz + b)); if (!g) continue;
    for (const it of g.items) { const k = PLANT106[it.k]; if (!k || it.ok === false) continue; const rad = k[0] * it.s + r, top = (it.y != null ? it.y : it.gy + 1) + k[1] * it.sy + r;
      if (y < top && y > it.gy - .5 && Math.hypot(x - it.x, z - it.z) < rad) return true; } }
  return false;
}
function camSolid106(x, y, z, r) { try { return dome106(x, y, z, r || 0) || plant106(x, y, z, r || 0); } catch (_) { return false; } }

/* ---- reel shots: before a shot starts, turn it about what it films until every frame of the move is clear ---- */
function clearAt106(c, look, r) { return !cameraBlocked104(c[0], c[1], c[2], r) && !roofed105(c) && los105(c, look); }
function swing106(p, L, o, k) { const dx = p[0] - L[0], dz = p[2] - L[2], cs = Math.cos(o), sn = Math.sin(o); return [L[0] + (dx * cs + dz * sn) * k, L[1] + (p[1] - L[1]) * (k < 1 ? .8 + .2 * k : 1), L[2] + (-dx * sn + dz * cs) * k]; }
function prep106(s) {
  if (!s || s._p106 || s.plate || s.force || s.noClear || s.stage) return; s._p106 = { o: 0, k: 1 };
  const F = []; for (let i = 0; i <= 8; i++) { const f = shotAt84(s, i / 8); F.push([[f.x, f.y, f.z], f.look]); }
  const ok = (o, k) => F.every(([p, L]) => clearAt106(swing106(p, L, o, k), L, .8));
  for (const k of [1, .8, .62]) for (const o of [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35, 1.9, -1.9, 2.6, -2.6, Math.PI]) if (ok(o, k)) { s._p106 = { o, k }; return; }
}
HH.on('cinematic:shot', function () { try { prep106(CINE84.shots[CINE84.i]); } catch (e) { logErr?.(e && e.message, 'prep106'); } }, { id: 'claudeA/prep106', owner: 'claudeA', order: 21100 });

/* ---- people held on their mark for a shot (put back where they were when the shot ends) ---- */
/* golden hour for the title: a warm grade over the world while the crane rises (the clock is not touched) */
/* ---- the fight camera: third person, lower and closer, both fighters in frame whatever stands behind you ---- */
/* v106 codex: camera state is separate from Sol’s story-fight state. */
const FIGHT_CAM106 = { on: false, pick: null, x: 0, y: 0, z: 0, l: null, t: 0 };
function fightFrame106() {
  /* v106 codex: frame the test before LT is learned; gameplay lock state remains the lesson's job. */
  const e = FIGHT106.on&&FIGHT106.e?FIGHT106.e:CB.lock && fightActive75(CB.lock) ? CB.lock : CB.engaged;
  const ok = !!(e && running && !bmOn && !IN.on && !CAS.on && !CINE84.on && !CINE69.scene && !inMenu && S.camera63 === 'third' && S.fightCam106 !== false && (FIGHT106.on||realFight837()) && fightActive75(e));
  if (!ok) { FIGHT_CAM106.on = false; FIGHT_CAM106.pick = null; return null; }
  const now = performance.now() / 1000, dt = Math.min(.1, FIGHT_CAM106.on ? now - FIGHT_CAM106.t : 1); FIGHT_CAM106.t = now;
  const fy = feetVis(), A = [P.x, fy + 1.25, P.z], B = [e.x, e.y + 1.25, e.z], dx = B[0] - A[0], dz = B[2] - A[2], d = Math.max(.6, Math.hypot(dx, dz));
  const L = [A[0] + dx * .55, (A[1] + B[1]) / 2, A[2] + dz * .55], back = Math.atan2(-dx, -dz), dist = 2.3 + d * .55, hA = [P.x, fy + 1.55, P.z], hB = [e.x, e.y + 1.5, e.z];
  const at = (sd, o, k) => { const a = back + sd * (.42 + o); return [L[0] + Math.sin(a) * dist * k, L[1] + .3 + (1 - k) * .4, L[2] + Math.cos(a) * dist * k]; };
  const good = c => !cameraBlocked104(c[0], c[1], c[2], .3) && los105(c, hB) && los105(c, hA) && !blocker106(c, hB, e, false);
  const tries = []; if (FIGHT_CAM106.pick) tries.push(FIGHT_CAM106.pick); const sd0 = FIGHT_CAM106.pick ? FIGHT_CAM106.pick[0] : 1;
  for (const k of [1, .8, .64]) for (const o of [0, .35, .7, 1.05]) for (const sd of [sd0, -sd0]) tries.push([sd, o, k]);
  let c = null; for (const p of tries) { const q = at(p[0], p[1], p[2]); if (good(q)) { c = q; FIGHT_CAM106.pick = p; break; } }
  if (!c) { FIGHT_CAM106.on = false; return null; }
  let snap = !FIGHT_CAM106.on || Math.hypot(c[0] - FIGHT_CAM106.x, c[2] - FIGHT_CAM106.z) > 4, kk = snap || S.reduce ? 1 : 1 - Math.exp(-dt * 6);
  /* v106.1 codex: validate the eased fight lens as well as its destination. */
  if (!snap && !good([FIGHT_CAM106.x + (c[0] - FIGHT_CAM106.x) * kk, FIGHT_CAM106.y + (c[1] - FIGHT_CAM106.y) * kk, FIGHT_CAM106.z + (c[2] - FIGHT_CAM106.z) * kk])) { snap = true; kk = 1; }
  if (snap) FIGHT_CAM106.l = L.slice(); FIGHT_CAM106.x += (c[0] - FIGHT_CAM106.x) * kk; FIGHT_CAM106.y += (c[1] - FIGHT_CAM106.y) * kk; FIGHT_CAM106.z += (c[2] - FIGHT_CAM106.z) * kk;
  for (let i = 0; i < 3; i++) FIGHT_CAM106.l[i] += (L[i] - FIGHT_CAM106.l[i]) * (snap ? 1 : 1 - Math.exp(-dt * 9));
  FIGHT_CAM106.on = true; const vx = FIGHT_CAM106.l[0] - FIGHT_CAM106.x, vy = FIGHT_CAM106.l[1] - FIGHT_CAM106.y, vz = FIGHT_CAM106.l[2] - FIGHT_CAM106.z;
  return { x: FIGHT_CAM106.x, y: FIGHT_CAM106.y, z: FIGHT_CAM106.z, yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)), kind: 'fight106' };
}
/* someone (or, for shots of them, you) standing between the lens and the face it films */
function blocker106(c, T, e, me) {
  const sx = T[0] - c[0], sz = T[2] - c[2], L2 = sx * sx + sz * sz; if (L2 < .01) return false;
  const hit = (x, z, r) => { const f = ((x - c[0]) * sx + (z - c[2]) * sz) / L2; if (f < .04 || f > .9) return false; return Math.hypot(c[0] + sx * f - x, c[2] + sz * f - z) < (r || .38); };
  if (me && hit(P.x, P.z, me === true ? .38 : me)) return true; /* me: true for a shot of them past you, a number for how close to the line your head may come over the shoulder */
  for (const t of treeCanopies) { if (!t || Math.abs(t.x - c[0]) > 9 || Math.abs(t.z - c[2]) > 9) continue; const f = ((t.x - c[0]) * sx + (t.z - c[2]) * sz) / L2; /* spurge and young trees: their stems and arms are wider than the trunk check */
    if (f > .02 && f < .95 && Math.hypot(c[0] + sx * f - t.x, c[2] + sz * f - t.z) < .75 && Math.min(c[1], T[1]) < t.y + ((typeof treeTall === 'function' ? treeTall(t) : t.h) || 4) + 1) return true; }
  for (const v of villagers()) if (v !== e && !v.dead && !v.hidden && Math.abs(v.x - c[0]) < 8 && Math.abs(v.z - c[2]) < 8 && hit(v.x, v.z)) return true;
  return false;
}
/* ---- UI from the v105 play-through notes: panels that fit the phone, a guide pill that reads, a fight message you notice ---- */
{ const st = document.createElement('style'); st.id = 'ui106'; st.textContent = `
body .chapter70{max-height:calc(100dvh - 20px);overflow-y:auto;overscroll-behavior:contain;scroll-padding:28px}
@media (max-height:480px){body .chapter70{padding:12px 18px 14px!important}body .chapter70 h2{font-size:18px!important;margin:2px 0 6px}body .chapter70 p{font-size:13px;line-height:1.38;margin:4px 0}
  body .chapter70 .btn{min-height:36px;padding:6px 12px;margin:4px 0}body .chapter70 .note{padding:6px 10px!important}}
@media (max-width:900px){#qg837{max-width:min(58vw,470px);padding:6px 14px 7px 12px}#qg837 b{white-space:normal;font-size:14px;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}}
#cbMsg{font:italic 600 clamp(15px,1.9vw,19px)/1.25 "Iowan Old Style",Palatino,Georgia,serif!important;letter-spacing:.02em;color:#f4ead6;padding:7px 16px 8px;border-radius:9px;
  background:linear-gradient(180deg,#1b1410ee,#100b08ee);border:1px solid #c9a24f88;box-shadow:0 6px 20px #000a;text-shadow:0 1px 2px #000;transition:opacity .35s}
#cbMsg.bad{border-color:#d0604a;box-shadow:0 0 0 1px #d0604a55,0 6px 20px #000a;color:#ffd9cc}#cbMsg.good{border-color:#e8c46a;color:#fff1c8}
body:has(#screen:not(.hidden)) #cine84 .ttl{opacity:0!important;transition:none}`;
  if (!document.getElementById('ui106')) document.head.appendChild(st); }
/* the controller's focus can land on a button below the fold of a panel: bring it into view */
HH.on('render:before', function () { const b = document.querySelector('.chapter70 .padfocus, .chapter70 .btn:focus'); if (!b || b === UI106.last) return; UI106.last = b; try { b.scrollIntoView({ block: 'nearest' }); } catch (_) {} }, { id: 'claudeA/ui106:focus', owner: 'claudeA', order: 21120 });
const UI106 = { last: null };
/* in a talk or a fight the people always get a key light, even in a dark doorway: faces must read (the Telltale cheat) */
HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
  if (!L || L.lab || L.vp !== mVP || !(FIGHT_CAM106.on || document.body.classList.contains('lis78')) || Math.hypot(x - camEx, z - camEz) > 9) return;
  L.sunF = Math.max(L.sunF == null ? 1 : L.sunF, .62); L.bl = Math.max(L.bl || 0, .22);
}, { id: 'claudeA/light106:talk', owner: 'claudeA', order: 21130 });
/* ---- light on people: a warm key and a sky rim that outlines them against the world (the ?charlab target) ---- */
function light106(pr, x, z, L) {
  if (!pr || !pr.u || (L && (L.vp === mIn || L.vp === mCAS || L.lab))) return;
  const day = skyDay(), sd = sunDir(), c = sunCol(sd[1]);
  if (pr.u.uSunC) gl.uniform3f(pr.u.uSunC, c[0] * (1 + .08 * day), c[1], c[2] * (1 - .1 * day));
  if (!pr.u.uRim || x == null) return; let rx = x - camEx, rz = z - camEz; const l = Math.hypot(rx, rz) || 1; rx /= l; rz /= l;
  const n = Math.hypot(rx, .55, rz); gl.uniform4f(pr.u.uRim, rx / n, .55 / n, rz / n, .18 + .32 * day);
}


/* ===================== [CINEMA v106] THE OPENING ANIMATED, CLEAR CAMERAS, FIGHT CAMERA, LIGHT ON PEOPLE END ===================== */
/* ===================== [ENGINE v105] BEGIN · codex ===================== */
function combatDamage105(damage,attacker,defender,weapon) {
  const result=HH.filter('combat:damage',damage,{attacker,defender,weapon});
  return Number.isFinite(result)?Math.max(0,result):damage;
}
const CLOTH_FRAME105={dt:0,time:0,paused:false,frame:0};
HH.on('render:before',function(){
  const now=performance.now()/1000;
  CLOTH_FRAME105.paused=paused||inMenu;
  CLOTH_FRAME105.dt=CLOTH_FRAME105.paused||!CLOTH_FRAME105.frame?0:Math.max(0,Math.min(.1,now-CLOTH_FRAME105.time));
  CLOTH_FRAME105.time=now;CLOTH_FRAME105.frame++;
  HH.run('cloth:prep',CLOTH_FRAME105);
},{id:'render@v105:cloth-prep',owner:'codex',order:-50000});
HH.cinematicHUD105=CINEMATIC_HUD105;
if(QA102)HH.on('updateEnt:after',function(e,dt){
  if(e&&e._hhWalk)steer(e,e.x+e._hhWalk.dx*80,e.z+e._hhWalk.dz*80,e._hhWalk.spd,dt);
},{id:'updateEnt@v105:qa-walk',owner:'codex'});
/* ===================== [ENGINE v105] END ===================== */
/* ===================== [LINKS v105] INTERACTION, QUEST FLOW AND TALK MENUS BEGIN · sol =====================
   X always does what the prompt says: a person you face beats a plot or prop action, the last person stays the target for
   0.5 s while they step, the step the objective names is the first button (with its cost), and menus show four at a time.
   Labels live in TALK_LABELS105 (placeholder text, Bea's words replace it through HH.filter('talk:label')). */
const TALK_LABELS105={
  'quest.gil.buy3':'Buy {n} logs · {cost} coins'/*BEA*/,'quest.gil.buy1':'Buy 1 log · 3 coins'/*BEA*/,'quest.gil.talk':'Talk about the timber'/*BEA*/,
  'quest.willa.mend':'Mend the latch · {logs} logs'/*BEA*/,'quest.willa.talk':'Talk about the door'/*BEA*/,
  'quest.supper.join':'Share a portion at supper'/*BEA*/,'quest.supper.wait':'Wait at the table for supper · 17:15'/*BEA*/,
  'quest.count.talk':'Ask about the count'/*BEA*/,'quest.story.talk':'Talk about First Light'/*BEA*/,
  'talk.talk':'Talk'/*BEA*/,'talk.chat':'Chat'/*BEA*/,'talk.more':'More…'/*BEA*/,'talk.back':'Back'/*BEA*/,
  'talk.compliment':'Compliment'/*BEA*/,'talk.joke':'Tell a joke'/*BEA*/,'talk.news':'Town news'/*BEA*/,'talk.errand.ask':'Any errands?'/*BEA*/,
  'talk.errand.deliver':'Deliver {n} {item}'/*BEA*/,'talk.coin':'Give a coin'/*BEA*/,'talk.pickpocket':'Pickpocket'/*BEA*/,'talk.punch':'Punch'/*BEA*/,'talk.attack':'Attack'/*BEA*/,
  'door.toggle':'Open or close'/*BEA*/,'door.knock':'Knock'/*BEA*/,'door.watch':'This household’s light and watch'/*BEA*/,'door.about':'About this house'/*BEA*/,
  'weapon.grab':'You grab the {item}'/*BEA*/,'weapon.drop':'You drop the {item}'/*BEA*/,'weapon.break':'The {item} breaks'/*BEA*/,'fight.stow':'You put away the {item} and raise your fists'/*BEA*/,
  'quest.bought':'Bought {n} logs from Gil.'/*BEA*/,'cat.Friendly':'Friendly'/*BEA*/,'cat.Funny':'Funny'/*BEA*/,'cat.Romance':'Romance'/*BEA*/,'cat.Family':'Family'/*BEA*/,'cat.Mean':'Mean'/*BEA*/,'cat.Mischief':'Mischief'/*BEA*/,'cat.Work':'Work'/*BEA*/,'cat.Witness':'Witness!'/*BEA*/,
  'reply.mend':'Good. That latch has rattled since we landed.'/*BEA*/,'reply.gil.sold':'There. Dry wood, mind your fingers on the latch.'/*BEA*/,'quest.mending':'You set to work on the latch. Stay by the door.'/*BEA*/,'quest.needlogs':'You need {logs} logs in your bag.'/*BEA*/,
  /* v111 claudeA placeholders for the Grok team (TEAM-PLAN section 5, A + Grok): the guard has no sides any more */
  'guard.up':'Blocked · their guard is up. Wait for it to open, or kick through it'/*GROK*/,'guard.kicked':'Your kick drives into their guard'/*GROK*/,'guard.broken':'Guard broken'/*GROK*/,
  'plate.open':'OPEN'/*GROK*/,'plate.now':'NOW'/*GROK*/,'plate.strong':'STRONG'/*GROK*/,'plate.riposte':'RIPOSTE'/*GROK*/,
  'fight.confirm':'{keys} again to start a fight with {name}'/*GROK*/,'fight.unlock':'Lock released'/*GROK*/,
  'disarm.catch':'You go for their weapon. {keys} again as the blow lands'/*GROK*/,'disarm.done':'You twist the {item} out of their hands'/*GROK*/,
  'disarm.early':'Too early. They pull it back'/*GROK*/,'disarm.late':'Too late'/*GROK*/,
  'move.crouch':'Crouching. Behind cover, people beyond arm’s reach lose sight of you.'/*GROK*/,'move.stand':'Standing.'/*GROK*/
};
function talkLabel105(id,ctx){let s=TALK_LABELS105[id];if(s==null)s=id;try{s=HH.filter('talk:label',s,id,ctx||{})}catch(_){}
  return String(s).replace(/\{(\w+)\}/g,(m,k)=>ctx&&ctx[k]!=null?String(ctx[k]):m)}
const NAME_IDS105={'Talk':'talk.talk','Chat':'talk.chat','Compliment':'talk.compliment','Tell a joke':'talk.joke','Town news':'talk.news','Any errands?':'talk.errand.ask','Give a coin':'talk.coin','Pickpocket':'talk.pickpocket','Punch':'talk.punch','Attack':'talk.attack','Open or close':'door.toggle','Knock':'door.knock','About this house':'door.about','This household’s light and watch':'door.watch','Talk about First Light':'quest.story.talk'};
/* Gil's first meeting (C-5 era wording is Bea's): wary until Willa's latch is mended. Derived, never saved. */
function gilTrust105(){try{if(!campaignOn70())return null;return CAMP70.repair.done||campaignStage70()!=='door'?'friendly':'wary'}catch(_){return null}}
function act105(id,ctx,fn,extra){return Object.assign({n:talkLabel105(id,ctx),ic:'',fn,id105:id},extra||{})}
/* the step the objective names, as the first button on that person, door or table */
function questActs105(){const out=[];try{if(!campaignOn70()||CAMP70.complete||bmOn||IN.on)return out}catch(_){return out}
  const s=campaignStage70(),r=CAMP70.repair,e=tgtEnt&&tgtEnt.v&&!tgtEnt.dead?tgtEnt:null,p=!e&&tgt&&tgt.prop?tgt.prop:null,name=e&&e.v.name,logs=inv.log||0;
  if(s==='door'&&!r.done&&!r.held){const h0=campaignHome70(0);
    if(name==='Gil'&&nearStoryActor69(e)&&logs<3){const n=Math.min(3-logs,CAMP70.gil.wood,Math.floor((law.purse||0)/3));if(n>0)out.push(act105('quest.gil.buy3',{n,cost:n*3},()=>buyLogs105(n),{story105:1}))}
    const atDoor=p&&p.tid==='door'&&h0&&campaignHomeProp70(h0,p)||(h0&&h0.door&&Math.hypot(P.x-h0.door.x,P.z-h0.door.z)<2.2);/* standing at Willa's door, the latch is the step even if a neighbour is in view */
    if((atDoor||name==='Willa Reed')&&h0&&nearDoor70(h0)&&logs>=3)out.push(act105('quest.willa.mend',{logs:3},mendLatch105,{story105:1}))}
  const q=CAMP70.supper;
  if(q&&q.day===dayCount&&!q.playerAte&&(s==='supper'||q.status==='open')&&supperPresent70()&&(p&&p.tid==='supper70'||e&&(q.invited||[]).includes(uid68(e)))){
    if(q.status==='open')out.push(act105('quest.supper.join',{},()=>{eatAtSupper70()},{story105:1}));
    else if(q.status==='planned'&&gameHour()<q.start)out.push(act105('quest.supper.wait',{},waitSupper105,{story105:1}))}
  return out}
function buyLogs105(n){let k=0;for(let i=0;i<n;i++){if(buyCrewWood70())k++;else break}if(!k)return false;toast('quest105',talkLabel105('quest.bought',{n:k}),2600);return talkLabel105('reply.gil.sold',{n:k})}
/* social category names in the pie go through talkLabel105('cat.'+id); the talk card still groups by the raw id */
function catLabels105(o){for(const x of o){if(!x||x.catL105||typeof x.n!=='string')continue;const k=x.n==='Witness!'?'Witness':x.n;if(k==='Witness'||SOC_CATS.some(c=>c[0]===k)){x.catL105=k;x.n=talkLabel105('cat.'+k)}}}
function mendLatch105(){if((inv.log||0)<3){toast('quest105',talkLabel105('quest.needlogs',{logs:3}),2600);return false}const ok=repairFirstDoor70('bag');if(!ok)return false;toast('quest105',talkLabel105('quest.mending'),3000);return talkLabel105('reply.mend')}
function waitSupper105(){const q=CAMP70.supper;if(!q||q.status!=='planned')return false;try{blink()}catch(_){}tod=sleepTod65((q.start+1/60-6)/24);return true}
/* door actions call their own function: the leaf swings shut or open (doors never blocked walking; this one still does not) */
function door105(p){if(!p||p.tid!=='door')return;const base=PROP_TYPES.door.parts;p.open105=!(p.open105??true);const parts=base.slice(0,3);
  parts.push(p.open105?base[3]:bx(0,0,0,.86,1.85,.06,K.wood));p.t=Object.assign({},p.t,{parts});worldVer++;try{sfx.ui&&sfx.ui()}catch(_){}}
/* the churchyard register opens only at the yard's gate, and never instead of a person */
function registerGate105(){for(const p of props){if(p.tid!=='graveyard')continue;const cx=p.x+p.W/2;for(const z of[p.z,p.z+p.D])if(Math.hypot(P.x-cx,P.z-z)<1.8)return true}return false}
function storyItem105(x,e){return !!(x.story105||/^(Talk about|Ask )/.test(x.n)||(e&&e.v&&x.n.includes(e.v.name.split(' ')[0])&&!/^Try to lift|^Bind /.test(x.n)))}
HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||bmOn)return a;const name=a.name,icon=a.icon,e=tgtEnt&&tgtEnt.v&&!tgtEnt.dead?tgtEnt:null,p=!e&&tgt&&tgt.prop?tgt.prop:null;
  let list=a.filter(x=>{if(!x||!x.n)return false;if(typeof cemeteryRegister63==='function'&&x.fn===cemeteryRegister63)return !e&&registerGate105();
    if(p&&PIECE_TOPICS105.includes(x.n))return false;/* a story thought (letter, ship, tree line) is not something you do to a table or a door */
    if(e&&/^Try to lift /.test(x.n)&&!(e.brawl&&e.brawl.ko>0)&&!e.ko72&&!e.v.sleeping&&!e.surr&&!e.hold63)return false;return true});
  for(const x of list){if(!x.id105&&NAME_IDS105[x.n])x.id105=NAME_IDS105[x.n];if(x.id105==='door.toggle'&&p&&p.tid==='door'){x.fn=()=>door105(p)}if(p&&x.id105&&x.id105.startsWith('door.'))x.n=talkLabel105(x.id105)}
  const quest=questActs105(),seen=new Set(quest.map(x=>x.id105));list=list.filter(x=>!seen.has(x.id105));
  /* when the quest step is already the first button, a step-worded twin of the same panel would read as a second copy: show its plain words instead */
  if(quest.length){const who=e&&e.v?e.v.name:'';for(const x of list)for(const[id,c]of[['quest.gil.talk',{who,panel:1,canBuy:true}],['door.watch',{panel:1,latch:true}]]){const t=talkLabel105(id,c);if(x.n===t){const plain=talkLabel105(id,{who,panel:1});if(plain&&plain!==t)x.n=plain}}}
  if(e){const story=list.filter(x=>storyItem105(x,e)),talk=list.filter(x=>x.n==='Talk'),rest=list.filter(x=>!story.includes(x)&&!talk.includes(x));list=[...story,...talk,...rest]}
  const out=[...quest,...list];out.name=name;out.icon=icon;return out}catch(err){logErr&&logErr(err&&err.message,'links105');return a}},{id:'actionsFor105',owner:'sol',order:105});
const PIECE_TOPICS105=['A sealed letter','The ship','The tree line'];
/* four buttons a page: three actions and More (Back on the last page) */
function piePage105(all,page){const per=3,pages=Math.ceil(all.length/per),pg=((page%pages)+pages)%pages;const o=all.slice(pg*per,pg*per+per);
  o.push(pg<pages-1?{n:talkLabel105('talk.more')+' '+(pg+1)+'/'+pages,ic:'',id105:'talk.more',fn:()=>openPie(piePage105(all,pg+1))}:{n:talkLabel105('talk.back'),ic:'',id105:'talk.back',fn:()=>openPie(piePage105(all,0))});
  o.name=all.name;o.icon=all.icon;o.paged105=true;return o}
/* the last person you faced stays the target for half a second while they move; a person you face beats a prop */
const TGT105={e:null,t:0};
function personOk105(o){return !!(o&&o.type==='villager'&&o.v&&!o.dead&&!o.hidden&&!o.inBed72&&!o.carried63&&!o.onHorse72&&!o.drag72&&Math.hypot(o.x-P.x,o.z-P.z)<4.2&&Math.abs(o.y-P.y)<2)}
HH.on('combatTick:before',function(){try{if(!running||inMenu||bmOn||IN.on||P.dead)return;const now=performance.now();
  if(personOk105(tgtEnt)){TGT105.e=tgtEnt;TGT105.t=now;return}if(tgtEnt)return;
  let best=null,bs=1e9;for(const o of villagers()){if(!personOk105(o))continue;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d>3)continue;const f=cbFacing(o);if(f<.86)continue;const s=d*(2-f);if(s<bs){bs=s;best=o}}
  if(best){tgtEnt=best;TGT105.e=best;TGT105.t=now;return}
  if(personOk105(TGT105.e)&&now-TGT105.t<500&&cbFacing(TGT105.e)>.5)tgtEnt=TGT105.e}catch(_){}},{id:'target105',owner:'sol',order:-105});
/* the quest guide pill follows the objective in the same frame; quest:step tells listeners (Bea's music and words) */
const QS105={last:null};
HH.on('tick:before',function(){try{if(!campaignOn70())return;const s=campaignStage70();if(s!==QS105.last){const prev=QS105.last;QS105.last=s;if(prev!==null)HH.run('quest:step',{stage:s,prev})}
  const want=typeof stepTarget837==='function'?stepTarget837():null,cur=NAV69.target;if(want&&(!cur||cur.auto837)&&(!cur||cur.title!==want.title)){NAV69.target=Object.assign(want,{auto837:true})}}catch(_){}},{id:'quest105',owner:'sol',order:-105});
/* Task 8: house walls and lintels are ground blocks, so a person placed or pushed out of a doorway can end up standing
   on the wall top (the collision pushes a body that starts inside a block upward until it is free). Every half second,
   anyone standing on a built block 2.5+ above the lowest ground around them is set back down on the nearest free spot. */
const WALL105={t:0,n:0};
function wallRescue105(e){const fx=Math.floor(e.x),fz=Math.floor(e.z),fy=Math.floor(e.y+.05);if(!accessBuilt64(fx,fy-1,fz))return false;
  let low=1e9;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const g=groundY(fx+dx,fz+dz);if(g>=0&&g<low)low=g}
  if(low>=1e9||e.y-(low+1)<2.5)return false;
  let best=null,bd=1e9;for(let r=1;r<=4&&!best;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const p=accessStand63(fx+dx,fz+dz,low+1);if(!p||p.y>low+1.6)continue;const d=dx*dx+dz*dz;if(d<bd){bd=d;best=p}}
  if(!best)return false;e.x=best.x;e.y=best.y;e.z=best.z;e.vx=e.vy=e.vz=0;e.path=[];e.pi=0;WALL105.n++;return true}
HH.on('tick:after',function(dt){try{if(!running||bmOn)return;WALL105.t-=dt||.016;if(WALL105.t>0)return;WALL105.t=.5;
  for(const e of villagers()){if(!e||e.dead||e.hidden||e.riding||e.carry||e.hold63||e.ko72||Math.abs(e.x-P.x)>48||Math.abs(e.z-P.z)>48)continue;wallRescue105(e)}}catch(_){}},{id:'wallRescue105',owner:'sol',order:107});
/* ===================== [LINKS v105] INTERACTION, QUEST FLOW AND TALK MENUS END ===================== */

/* ===================== [COMBAT v105] FIGHT CONTEXT, LAW POOLS AND EVENTS BEGIN · sol =====================
   Greetings and chatter stop near a brawl; screams match what happened (death, assault, or a scuffle); every combat and law
   event carries the speaker's and listener's sex, role and faction for Bea's pools; combat:peak marks the crest of a fight. */
const FIGHT105={say:0,cur:null,outcome:null,started:Object.create(null)};
function fightSay105(e,text,ms){FIGHT105.say++;try{npcSay(e,text,ms)}finally{FIGHT105.say--}}
function brawler105(o){return !!(o&&((o.brawl&&!o.brawl.ko)||o._hh31Brawl||CB.lock===o||CB.engaged===o))}
function brawlNear105(e){if(!e||brawler105(e))return false;for(const o of villagers()){if(o.brawl&&!o.brawl.ko&&!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<12)return true}return false}
const ASSAULT105=['Help! I am struck!','Watch! Watch! I am hurt!','Get away from me!'/*BEA*/];/* v105 merge: Bea's assault lines (from her 5188/7618 edits) */
LAWL.scream.assault=['Help! They are hurting someone!'/*BEA*/,'Assault! Fetch the watch!'/*BEA*/,'Stop! Someone is hurt!'/*BEA*/];
function screamPool105(kind){return kind==='murder'||kind==='lawmurder'?'murder':kind==='theft'||kind==='pickpocket'?'theft':kind==='assault'||kind==='lawassault'||kind==='robbery'||kind==='resist'?'assault':'minor'}
function who105(id){if(!id)return null;try{if(id==='player')return P;if(id.startsWith('uid:')){const u=id.slice(4);if(String(playerDNA().uid)===u)return P;return villagers().find(o=>String(uid68(o))===u)||ents.find(o=>String(uid68(o))===u)||null}}catch(_){}return null}
function role105(e){if(!e)return null;if(e===P)return 'player';if(e.v&&(e.v.age??30)<14)return 'child';try{if(isCop(e))return 'watch'}catch(_){}return e.v&&e.v.job&&e.v.job.k||null}
function sex105(e){if(!e)return null;try{if(e===P)return (playerDNA().sex||(playerDNA().frame>=.5?'m':'f'))==='f'?'f':'m';const s=e.v&&(e.v.sex||(e.v.dna&&e.v.dna.sex));return s==='f'||s==='m'?s:null}catch(_){return null}}
function enrich105(p){if(!p||p._v105)return p;p._v105=1;const a=who105(p.speaker),b=who105(p.listener);p.speakerSex=sex105(a);p.listenerSex=sex105(b);p.speakerRole=role105(a);p.listenerRole=role105(b);p.speakerFaction=p.speakerGroup??null;p.listenerFaction=p.listenerGroup??null;return p}
for(const k of['start','hit','grab','down','parry','dodge','ko','kill','surrender','end','peak'])HH.on('combat:'+k,enrich105,{id:'combatFields105:'+k,owner:'sol',order:-10000});
HH.on('combat:start',function(p){try{const a=who105(p.attacker),d=who105(p.defender);FIGHT105.cur={t0:cbNow(),peak:false,e:a===P?d:a};if(a&&a!==P&&a.v)FIGHT105.started[p.attacker]=1}catch(_){}},{id:'combatStart105',owner:'sol',order:105});
HH.on('combat:end',function(p){if(!p.outcome){p.outcome=FIGHT105.outcome||(/stay away|done with this/i.test(p.why||'')?'fled':'stopped')}FIGHT105.outcome=null;FIGHT105.cur=null},{id:'combatEnd105',owner:'sol',order:-9000});
/* combat:peak, once per fight: both tired (below 40% stamina), either badly hurt (below 35%), or a tier 4+ fight past 20 s */
HH.on('combatTick:after',function(){try{const F=FIGHT105.cur,e=CB.lock;if(!F||F.peak||!e||!e.brawl||e.brawl.ko)return;const B=e._hh31Brawl;let why=null;
  if(B&&B.stamMax&&P.stam<40&&B.stam/B.stamMax<.4)why='stamina';else if(e.brawl.hp/(e.brawl.hpMax||1)<.35||P.hp<35)why='hp';else if(cbTier104(e)>=4&&cbNow()-F.t0>=20)why='long';
  if(why){F.peak=true;fireCombatEvent('peak',hookCombatPayload102('peak',P,e,{why}))}}catch(_){}},{id:'combatPeak105',owner:'sol',order:105});
/* law:death, law:assault and law:minor: the witness who shouts is the speaker, the offender the listener */
/* Bea's law:* listeners voice the witness: when one is registered the old LAWL scream stays silent so nobody shouts twice */
function lawVoiced105(kind){try{const n=screamPool105(kind)==='murder'?'death':screamPool105(kind)==='assault'?'assault':'minor';return HH.list('law:'+n).some(x=>x.owner!=='sol')}catch(_){return false}}
function lawEvent105(kind,x,z,victim,W){try{const name=screamPool105(kind)==='murder'?'death':screamPool105(kind)==='assault'?'assault':'minor';const sh=(W||[]).find(w=>w!==victim)||null;
  const p=hookCombatPayload102(name,sh,P,{offender:hookId102(P),victim:victim?hookId102(victim):null,crime:kind,weapon:CB.imp105?CB.imp105.label:(cbWeapon()?cbWeapon().tool.type:'fists'),witnesses:(W||[]).map(hookId102)});
  if(!sh){p.speaker=null;p.speakerGroup=null}p.x=x;p.z=z;HH.run('law:'+name,enrich105(p))}catch(_){}}
/* ===================== [COMBAT v105] FIGHT CONTEXT, LAW POOLS AND EVENTS END ===================== */

/* ===================== [WEAPONS v105] IMPROVISED WEAPONS BEGIN · sol =====================
   Punch next to something you could pick up (within 1.2 m) and you grab it instead; the next blows swing it. Objects wear out
   and break. Light ones knock out; heavy ones also hurt for real and can kill, more so with every blow. Tier 3+ fighters grab
   too. A light object in a fair fight is brawling; a heavy one is assault unless they started it and the town trusts you. */
const IMP105={
  props:{stool:{label:'stool',heavy:0,dur:5,mul:1.7},chair:{label:'chair',heavy:0,dur:4,mul:1.9},bucket:{label:'bucket',heavy:0,dur:4,mul:1.5},jars81:{label:'clay jar',heavy:0,dur:2,mul:1.8},pots81:{label:'cooking pot',heavy:0,dur:4,mul:1.6},
    barrel:{label:'barrel',heavy:1,dur:3,mul:2.6},quern81:{label:'quern stone',heavy:1,dur:3,mul:3},stones81:{label:'stone',heavy:1,dur:4,mul:2.6}},
  drops:{log:{label:'log',heavy:1,dur:4,mul:2.4},cobble:{label:'stone',heavy:1,dur:5,mul:2.6},stone:{label:'stone',heavy:1,dur:5,mul:2.6},planks:{label:'plank',heavy:0,dur:3,mul:1.8},coal:{label:'lump of coal',heavy:0,dur:2,mul:1.3},bone:{label:'bone',heavy:0,dur:3,mul:1.5}},
  reach:1.2,npcMul:{light:1.4,heavy:2},lethal:4
};
function impNear105(x,z,y){let best=null,bd=IMP105.reach;for(const p of props){const d0=IMP105.props[p.tid];if(!d0)continue;const d=Math.hypot((p.cx??p.x+.5)-x,(p.cz??p.z+.5)-z);if(d<bd&&Math.abs((p.y||y)-y)<2){bd=d;best={src:'prop',p,def:d0}}}
  for(const q of worldDrops){const d0=IMP105.drops[q.id];if(!d0)continue;const d=Math.hypot(q.x-x,q.z-z);if(d<bd&&Math.abs(q.y-y)<2){bd=d;best={src:'drop',q,def:d0}}}return best}
function impTake105(f){if(f.src==='prop')removeProp(f.p,false);else{const i=worldDrops.indexOf(f.q);if(i>=0)worldDrops.splice(i,1)}return{tid:f.src==='prop'?f.p.tid:f.q.id,src:f.src,label:f.def.label,heavy:!!f.def.heavy,dur:f.def.dur,mul:f.def.mul}}
/* called from cbStart: swinging an axe at a peaceful villager holsters it and makes it a fist fight (v105). It never picks anything up. */
/* v112 Codex: an equipped weapon stays equipped when attacking a peaceful person. */
function cbStartPre105(kind){return false}
/* v111 claudeA: picking up an improvised weapon is deliberate (hold Y, or hold GRAB on touch), and only in a fist fight.
   Owner decision 10 Nov (anything you can pick up) stands; the automatic pickup-on-punch is superseded (DECISIONS, 23 Nov). */
function impCan111(){try{if(cbWeapon()||CB.imp105||FIGHT106.on||CB.grap)return null;const t=CB.lock||CB.engaged;if(!t||t.type!=='villager'||!t.brawl)return null;return impNear105(P.x,P.z,P.y)}catch(_){return null}}
function impGrab111(){const f=impCan111();if(!f)return false;const t=CB.lock||CB.engaged;CB.imp105=impTake105(f);cbMsg(talkLabel105('weapon.grab',{item:CB.imp105.label}),'good');HH.run('weapon:grab',{who:'player',item:CB.imp105.label,heavy:CB.imp105.heavy,target:hookId102(t)});return true}
function imp105Mul(){return CB.imp105?CB.imp105.mul:1}
function impWear105(o,owner,e){o.dur--;if(o.dur>0)return false;const who=owner===P?'player':hookId102(owner);if(owner===P){CB.imp105=null;cbMsg(talkLabel105('weapon.break',{item:o.label}),'bad')}else owner._imp105=null;
  try{CBS.clang()}catch(_){}try{burstCol(e.x,e.y+1.2,e.z,[.55,.42,.3],6,3)}catch(_){}HH.run('weapon:break',{who,item:o.label});return true}
/* a blow with an improvised weapon on a villager: wear, the crime it makes, and real harm from heavy objects. True if they died. */
function imp105Hit(e){const o=CB.imp105;if(!o)return false;
  if(!e._impCrime105){e._impCrime105=1;const theyStarted=!!FIGHT105.started[hookId102(e)],trust=standing(groupOf(e));const kind=o.heavy?(theyStarted&&trust>=20?'brawl':'assault'):(trust>=20?null:'brawl');if(kind)crime(kind,e.x,e.z,e)}
  let died=false;if(o.heavy){e._impHits105=(e._impHits105||0)+1;if(e.hp===undefined)e.hp=e.def.hp||20;e.hp-=IMP105.lethal+2*(e._impHits105-1);e.hurt=.3;if(e.hp<=0){died=true;e.brawl=null;murder(e)}}
  impWear105(o,P,e);return died}
/* opponents' improvised weapons multiply their damage (cbDmg104) and wear with each blow (cbFistHit) */
function imp105NpcMul(e){const o=e&&e._imp105;if(!o)return 1;return o.heavy?IMP105.npcMul.heavy:IMP105.npcMul.light}
function impNpcBlow105(e){const o=e&&e._imp105;if(o)impWear105(o,e,e)}
HH.on('tick:after',function(){try{if(!running||bmOn||IN.on)return;for(const e of villagers()){if(!e.brawl||e.brawl.ko||e._imp105||cbTier104(e)<3||e.dead)continue;const f=impNear105(e.x,e.z,e.y);if(!f)continue;
  e._imp105=impTake105(f);try{fightSay105(e,talkLabel105('weapon.grab',{item:e._imp105.label}),1600)}catch(_){}HH.run('weapon:grab',{who:hookId102(e),item:e._imp105.label,heavy:e._imp105.heavy,target:'player'})}
  if(CB.imp105&&!CB.lock&&!CB.engaged&&!CB.swing)impDrop111()}catch(_){}},{id:'weapons105',owner:'sol',order:105});
function impDrop111(){const o=CB.imp105;if(!o)return;CB.imp105=null;cbMsg(talkLabel105('weapon.drop',{item:o.label}));try{if(o.src==='drop')spawnDrop(o.tid,1,P.x,P.y+.5,P.z);else if(o.src==='prop'){const X=Math.floor(P.x),Z=Math.floor(P.z),Y=groundY(X,Z)+1;if(canPlaceProp(PROP_TYPES[o.tid],X,Y,Z,0)===null)addProp(o.tid,X,Y,Z,0,{})}}catch(_){}}
/* ===================== [WEAPONS v105] IMPROVISED WEAPONS END ===================== */

/* ===================== [KO v105] KNOCKOUTS AND GRUDGES BEGIN · sol =====================
   A knocked-out person stays down 20-40 s, then wakes with a grudge. Friends nearby react (hotheads and the brave step in), and
   if they saw you and did not start it, they go to the watch. Grudges and a pending wake-up are saved as an optional ko105 key. */
function koTime105(){return 20+Math.random()*20}
HH.on('combat:ko',function(p){try{if(p.src==='ko72')return;const e=who105(p.listener);if(!e||!e.v)return;e.v.ko105={pending:1,by:p.speaker===hookId102(P)?'player':p.speaker,saw:!!(e.brawl||e._hh31Brawl),started:!!FIGHT105.started[p.listener],d:dayCount}}catch(_){}},{id:'ko105',owner:'sol',order:105});
function koWake105(e){const k=e&&e.v&&e.v.ko105;if(!k||!k.pending)return;k.pending=0;FIGHT105.outcome='win';
  if(k.test){koWakeEvent105(e,{by:'player',saw:true,grudge:false,test:k.test});return}/* a consented test (Ivo's): no grudge, no friends stepping in, no report */
  const g=e.v.grudge105=e.v.grudge105||{n:0};g.n++;g.d=dayCount;g.by=k.by;try{law.rel[e.v.name]=(law.rel[e.v.name]||0)-8}catch(_){}try{bumpFeel(e,'anger',35,'a knockout','you')}catch(_){}
  let joined=null;try{for(const a of socialAllies(e)){const o=a.e;if(!o||o.dead||o.hidden||Math.hypot(o.x-e.x,o.z-e.z)>15)continue;try{bumpFeel(o,'anger',20,'a knockout','you')}catch(_){}
    if(!joined&&!o.brawl&&Math.hypot(o.x-P.x,o.z-P.z)<10&&(hasT(o,'hotheaded')||hasT(o,'brave'))&&(o.v.age??30)>=16){joined=o;cbBrawl(o,'them');try{const t=sayString103('combat.join.shout',null,{who:o.v.name});if(t)fightSay105(o,t,2600)}catch(_){}}}}catch(_){}
  let reported=false;if(k.saw&&!k.started&&k.by==='player'&&!e.dead&&!e.v.report&&lawOn()){try{lawWitness(e,'brawl',e.x,e.z);reported=true}catch(_){}}
  koWakeEvent105(e,{by:k.by,saw:!!k.saw,grudge:true,reported,joined:joined?hookId102(joined):null})}
/* the one ko:wake emitter (brawl knockouts and wake72's): fires once per wake */
const KOWAKE105=new WeakMap();
function koWakeEvent105(e,x){const t=cbNow(),last=KOWAKE105.get(e);if(last!=null&&t-last<1)return;KOWAKE105.set(e,t);
  const p=hookCombatPayload102('wake',e,P,Object.assign({victim:hookId102(e),by:null,saw:false,grudge:false,reported:false,joined:null,entity:e},x||{}));if(p.by==='player')p.by=hookId102(P);HH.run('ko:wake',enrich105(p))}
HH.on('tick:after',function(){try{if(!running)return;for(const e of villagers()){const k=e.v.ko105;if(k&&k.pending&&!e.brawl)koWake105(e)}}catch(_){}},{id:'koTick105',owner:'sol',order:106});
HH.on('extSave:filter',function(d){try{const L=villagers().filter(e=>e.v.grudge105||(e.v.ko105&&e.v.ko105.pending)).map(e=>[uid68(e),{g:e.v.grudge105||null,k:e.v.ko105&&e.v.ko105.pending?e.v.ko105:null}]);if(L.length&&d)d.ko105=L}catch(_){}return d},{id:'koSave105',owner:'sol',order:105});
HH.on('extLoad:filter',function(r,d){try{const L=d&&Array.isArray(d.ko105)?d.ko105:[];const M=new Map(L.map(q=>[String(q[0]),q[1]]));for(const e of villagers()){const q=M.get(String(uid68(e)));if(!q)continue;if(q.g)e.v.grudge105=q.g;if(q.k)e.v.ko105=q.k}}catch(_){}return r},{id:'koLoad105',owner:'sol',order:105});
