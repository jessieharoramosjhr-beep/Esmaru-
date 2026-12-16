/* =====================================================================================================================
   055zzv CAVEMAP16: the tunnel map. The caves are charted as you walk them.

   Why (Jessie): "Make a map for the tunnels too that also unlock as you walk through". docs/CAVES-PLAN.md, the map.

   What:
   - While he is inside the cave rock (his cell is one of CAVES16's open cells), every cave column within about 6 blocks
     and near his height is marked seen, twice a second. Nothing is charted that he has not been close to.
   - The map (View) gets an Underground layer. It turns on by itself when the map is opened underground; X on the pad or
     the "Underground" button switches it. Under it the island is darkened, and the walked tunnels are painted by depth:
     - level I (shallow, warm grey);
     - level II (cool grey);
     - level III (the river level, blue-grey);
     - standing water (blue).
     Found mouths are marked as rings.
   - Save field caves16map: the seen columns, run-length coded. It is optional, so old saves load without it.

   Real-world basis: lava-tube survey maps are plan views of passages coloured or hatched by level (see
   docs/CAVES-PLAN.md and docs/CAVES.md on Cueva del Viento's three levels). The colours follow that convention. [G]

   Cost:
   - The column table is built once, from CAVES16.openAll, on first use.
   - Marking is a 13 × 13 loop twice a second, only underground.
   - The layer is one SX × SZ canvas. A pixel is written only when its column is first seen, and the canvas is drawn
     scaled on the map. Nothing runs per frame.
   ===================================================================================================================== */
const CAVEMAP16 = (() => {
  const api = { on: null, seen: null, n: 0, built: false, mouths: [], pending: null, ST: { marks: 0, draws: 0 } };
  let colY = null, colY2 = null, colW = null, colP = null, cv = null, ctx = null, img = null, dirty = false, acc = 0;
  const ready = () => typeof CAVES16 !== 'undefined' && CAVES16.openAll && CAVES16.openAll.size > 0;
  function build() {
    if (api.built || !ready()) return api.built;
    const N = SX * SZ; colY = new Int16Array(N).fill(-1); colY2 = new Int16Array(N).fill(-1); colP = new Int16Array(N).fill(-1); colW = new Uint8Array(N); api.seen = api.seen && api.seen.length === N ? api.seen : new Uint8Array(N);
    for (const i of CAVES16.openAll) { const x = i % SX, r = (i - x) / SX, z = r % SZ, y = (r - z) / SZ, c = x + z * SX;
      if (world[i] === WATER) colW[c] = 1;
      if (y > 0 && world[i - SX * SZ] !== AIR && world[i - SX * SZ] !== WATER) { if (colY[c] < 0 || y < colY[c]) colY[c] = y; if (y > colY2[c]) colY2[c] = y; } }   /* the lowest and the highest floor in the column (tubes can lie one over another) */
    cv = document.createElement('canvas'); cv.width = SX; cv.height = SZ; ctx = cv.getContext('2d'); img = ctx.createImageData(SX, SZ);
    api.built = true; if (api.pending) { unpack(api.pending); api.pending = null; }
    for (let c = 0; c < N; c++) if (api.seen[c]) paint(c);
    dirty = true; return true;
  }
  /* the levels: by the floor's depth below the ground above it */
  function paint(c) {
    const y = colP[c] >= 0 ? colP[c] : colY[c]; if (y < 0) return; const x = c % SX, z = (c - x) / SX, top = topOpq[c], depth = top - y, o = c * 4, D = img.data;
    let r, g, b; if (colW[c]) { r = 58; g = 104; b = 138; } else if (y <= SEA + 2 || depth > 18) { r = 84; g = 100; b = 118; } else if (depth > 9) { r = 112; g = 112; b = 116; } else { r = 150; g = 132; b = 108; }
    D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 235; dirty = true;
  }
  function inside() { if (!ready()) return false; const i = IDX(Math.floor(P.x), Math.max(0, Math.min(SY - 1, Math.floor(P.y + .5))), Math.floor(P.z)); return CAVES16.openAll.has(i) || CAVES16.openAll.has(i + SX * SZ); }
  function mark() {
    if (!build()) return 0; const px = Math.floor(P.x), pz = Math.floor(P.z), py = P.y; let k = 0;
    for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) { if (dx * dx + dz * dz > 40) continue; const x = px + dx, z = pz + dz; if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const c = x + z * SX;
      if (api.seen[c] || colY[c] < 0) continue; const y = Math.abs(colY2[c] - py) <= Math.abs(colY[c] - py) ? colY2[c] : colY[c]; if (Math.abs(y - py) > 7) continue; colP[c] = y; api.seen[c] = 1; api.n++; k++; paint(c); }
    if (k) api.ST.marks += k; return k;
  }
  /* mouths found: the first time he is near one, inside or out */
  function mouths() { if (!ready()) return; for (let i = 0; i < CAVES16.mouths.length; i++) { const m = CAVES16.mouths[i]; if (!api.mouths.includes(i) && Math.hypot(m.x - P.x, m.z - P.z) < 9) api.mouths.push(i); } }
  HH.on('tick:after', function (dt) {
    if (!running || !ready()) return; acc += Math.min(.25, +dt || .016); if (acc < .5) return; acc = 0;
    mouths(); if (inside()) mark();
  }, { id: 'claude1/cavemap16-tick', owner: 'claude1', order: 160250 });

  /* ---------- the map: the Underground layer ---------- */
  function shown() { return api.on != null ? api.on : inside(); }
  /* the Underground layer over a map: screen = (tx + x k, tz + z k). Drawn on the atlas (MAP8) and on the map the
     pad's View opens (MAP113, 030): the walked tunnels by depth, the mouths found, and where he stands. */
  function overlay(g, dpr, W, H, k, tx, tz) {
    if (dirty) { ctx.putImageData(img, 0, 0); dirty = false; }
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = 'rgba(12,10,8,.62)'; g.fillRect(0, 0, W, H);
    g.translate(tx, tz); g.scale(k, k); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0);
    g.lineWidth = 1.6 / k; g.strokeStyle = '#e9d6a8';
    for (const i of api.mouths) { const m = CAVES16.mouths[i]; if (!m) continue; g.beginPath(); g.arc(m.x + .5, m.z + .5, 2.2, 0, 6.283); g.stroke(); }
    g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(P.x, P.z, 1.6, 0, 6.283); g.fill();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#eee1bd'; g.font = '600 13px Georgia,serif';
    g.fillText('Underground · ' + (api.n ? 'the tunnels you have walked' : 'no tunnels walked yet') + ' · X: the surface', 12, 22);
    g.restore(); api.ST.draws++;
  }
  { const old = map8Draw; map8Draw = function () {
    const r = old.apply(this, arguments);
    try { if (!MAP8.open || !MAP8.cv || !shown() || !build()) return r;
      const box = MAP8.cv.getBoundingClientRect(), k = map8K(box), dpr = MAP8.cv.width / box.width, W = box.width, H = box.height;
      overlay(MAP8.cv.getContext('2d'), dpr, W, H, k, W / 2 - MAP8.vx * k, H / 2 - MAP8.vz * k);
    } catch (e) { api.err = String(e && e.message || e); }
    return r; }; }
  if (typeof bbMapDraw113 === 'function') { const old = bbMapDraw113; bbMapDraw113 = function () {
    const r = old.apply(this, arguments);
    try { if (typeof MAP113 === 'undefined' || !MAP113.open || !MAP113.cv || !shown() || !build()) return r;
      const c = MAP113.cv, V = bbMapView113(); if (!V) return r; const dpr = c.width / (c.clientWidth || 1);
      overlay(c.getContext('2d'), dpr, V.W, V.H, V.k, V.ox, V.oz);
    } catch (e) { api.err = String(e && e.message || e); }
    return r; }; }
  if (typeof bbMapOpen113 === 'function') { const old = bbMapOpen113; bbMapOpen113 = function () { api.on = null; const r = old.apply(this, arguments); padX = true; if (!raf) raf = requestAnimationFrame(padLoop); return r; }; }
  const mapOpen = () => (typeof MAP8 !== 'undefined' && MAP8.open) || (typeof MAP113 !== 'undefined' && MAP113.open);
  const redraw = () => { try { if (MAP8.open) map8Draw(); } catch (_) {} try { if (typeof MAP113 !== 'undefined' && MAP113.open) bbMapDraw113(); } catch (_) {} };
  function toggle() { api.on = !shown(); redraw(); const b = document.getElementById('cavemap16b'); if (b) b.textContent = 'Underground: ' + (shown() ? 'on' : 'off'); }
  { const old = map8Open; map8Open = function () { api.on = null; const r = old.apply(this, arguments);
    try { const box = document.getElementById('map8'), row = box && box.querySelector('.row'); if (row && !document.getElementById('cavemap16b') && (api.n || api.mouths.length || inside())) { const b = document.createElement('button'); b.className = 'btn sm'; b.id = 'cavemap16b'; b.textContent = 'Underground: ' + (shown() ? 'on' : 'off'); b.onclick = toggle; row.appendChild(b); } } catch (_) {}
    padX = true; if (!raf) raf = requestAnimationFrame(padLoop); try { map8Draw(); } catch (_) {} return r; }; }
  let raf = 0, padX = false;
  function padLoop() { raf = 0; if (!mapOpen()) return; try { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected), x = !!(gp && gp.buttons[2] && gp.buttons[2].pressed); if (x && !padX && (api.n || api.mouths.length || inside())) toggle(); padX = x; } catch (_) {} raf = requestAnimationFrame(padLoop); }

  /* ---------- save: run lengths of seen / unseen columns, starting with unseen ---------- */
  function pack() { const s = api.seen, out = []; let cur = 0, run = 0; for (let i = 0; i < s.length; i++) { if (s[i] === cur) run++; else { out.push(run); cur ^= 1; run = 1; } } out.push(run); return out.join('.'); }
  function unpack(str) { if (!api.seen) return; let i = 0, cur = 0; api.n = 0; for (const p of String(str).split('.')) { const n = +p || 0; if (cur) { api.seen.fill(1, i, Math.min(api.seen.length, i + n)); api.n += n; } i += n; cur ^= 1; } }
  HH.on('extSave:filter', d => { try { if (api.seen && (api.n || api.mouths.length)) d.caves16map = { v: 1, w: SX, h: SZ, seen: pack(), mouths: api.mouths.slice() }; } catch (_) {} return d; }, { id: 'claude1/cavemap16-save', owner: 'claude1', order: 160251 });
  HH.on('extLoad:after', function (d) { try {
    api.built = false; api.seen = null; api.n = 0; api.mouths = []; api.pending = null;
    const o = d && d.caves16map; if (!o || o.w !== SX || o.h !== SZ) return;
    api.mouths = Array.isArray(o.mouths) ? o.mouths.filter(i => Number.isInteger(i)) : []; api.seen = new Uint8Array(SX * SZ); api.pending = o.seen;
  } catch (e) { console.warn('cavemap16 load', e); } }, { id: 'claude1/cavemap16-load', owner: 'claude1', order: 160251 });
  HH.on('startGame:before', function () { api.built = false; api.seen = null; api.n = 0; api.mouths = []; api.pending = null; }, { id: 'claude1/cavemap16-reset', owner: 'claude1', order: 160252 });

  Object.assign(api, { build, mark, inside, toggle, shown, pack, unpack, colAt: c => colY ? colY[c] : -1 });
  return api;
})();
window.CAVEMAP16 = CAVEMAP16;
