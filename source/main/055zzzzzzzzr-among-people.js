/* ===================== [AMONG16] HOW PEOPLE GET FROM PLACE TO PLACE =====================
   Jessie, 30 Dec 2026, for Lisuna's village: "if you see any animations within that radius that looks, it just doesn't have that realism that we're going for ... go ahead and just level that up."
   What was wrong, counted by watching the village: the way-finding goes from square to square, so people walked along a grid with a right-angle turn at every corner; they spun round at ten radians a second
   and walked backwards or sideways meanwhile; two people went through each other or stood in one another at one quern; a person pushed into a doorpost never got out; and they stood in the spring's pool.
   What it does:
     lines   they look ahead along the way they have found and make for the farthest point they can walk to in a straight line, so a walk is a line with a bend in it;
     turns   a body turns no faster than a body can (docs/BODY-PHYSICS.md, section 4: turning round while walking takes 1.8 s and peaks near 170 degrees a second; on the spot 180 degrees take 3.4 s), it starts
             and ends gently, and nobody strides off before they face the way they are going;
     room    two people who meet each give way to one side, and two who stand on one spot make room;
     free    whoever is held by a wall or a post steps out of it;
     water   the spring's pool and burning hearths are dear to walk through, so ways go round them.
     work    the goatherd's place is one that can be walked to, by the pen (it was down a ravine, and they were set back beside the fire about once a minute, in plain sight);
     begin   whoever stands where a small thing lies finds the way from the square beside it (the search refused such a square: no way to anywhere).
   The gaits themselves are 055zzzzzz1's. Off with ?among=off. State: HH.among16. */
(() => {
  if (typeof faceTo !== 'function' || typeof followStep !== 'function') return;
  const M = HH.among16 = { on: !/[?&]among=off/.test(location.search), ahead: 7, WALK: 2.9, STAND: 1.7, HASTE: 6.5, ACC: 9, ROOM: .86, cuts: 0, gave: 0, freed: 0, apart: 0, herd: 0, kept: 0, began: 0, err: null };
  const PI2 = Math.PI * 2, wrap = d => { d %= PI2; return d > Math.PI ? d - PI2 : d < -Math.PI ? d + PI2 : d; };
  const person = e => e.type === 'villager' && e.v && !e.dead;
  /* anyone who fights, flees or is thrown about keeps the quick turn */
  const hasty = e => !!(e.flee || e.brawl || e.outlaw || e.gang || e.snatch || e.hurt > 0 || e.v.report || e.v.fire16go || e.lawPose || e.wantSp > 2.75);

  /* ---- turning ---- */
  { const was = faceTo; faceTo = function (e, dx, dz, rate, dt) {
      if (!M.on || e === P || !person(e) || dt > .5 || dt <= 0) return was.apply(this, arguments);
      const d = wrap(Math.atan2(-dx, -dz) - e.yaw), a = Math.abs(d), go = e.wantSp > .05 && (e.dirx || e.dirz), top = (hasty(e) ? M.HASTE : go ? M.WALK : M.STAND) * (e.v.age > 65 ? .75 : 1);/* the old turn slower [S] */
      /* the speed it wants: what is left, times the old rate, never above the body's own; and it gathers speed instead of having it */
      const want = Math.sign(d) * Math.min(top, a * Math.min(rate, 5)), v0 = e._turn16 || 0, step = M.ACC * (top / M.WALK) * dt, v1 = v0 + Math.max(-step, Math.min(step, want - v0));
      let t = v1 * dt; if (Math.abs(t) > a) t = d; e._turn16 = t / dt; e.yaw += t;
      /* feet go where the body looks: a walker who still faces away waits for the turn, then steps off */
      if (go && !hasty(e)) { const c = Math.cos(Math.abs(wrap(d - t))); e.wantSp *= c > .8 ? 1 : c > 0 ? .25 + .75 * c / .8 : .12; }
    }; }

  /* ---- a straight line where one can be walked ---- */
  const door = new Set(); let doorV = -1;
  const doors = () => { if (doorV === props.length) return; doorV = props.length; door.clear(); for (const p of props) if (p.tid === 'door' || p.tid === 'housedoor') { const x = Math.floor(p.cx), z = Math.floor(p.cz); for (let k = -1; k < 2; k++) { door.add(x + (z + k) * SX); door.add(x + k + z * SX); } } };
  /* a path is walked along, not cut across: where the way they found keeps to a path (laid, or trodden bare), the line keeps to it as well (the arc of a path was cut over the grass; tests/npc-paths.cjs, 31 Dec) */
  const path = (cx, cy, cz) => { const i = cx + cz * SX, T = window.TREAD16; if ((roadT[i] & 15) || roadG[i] || roadFoot[i] || T && T.stage && T.stage[i] >= 2) return true; for (let k = 0; k < 3 && cy - k > 0; k++) { const b = world[IDX(cx, cy - k, cz)]; if (b === BID.path || b === BID.cpath) return true; } return false; };
  function clear(x0, z0, x1, z1, y0, grass) {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), n = Math.ceil(l / .4); let y = y0, off = 0;
    for (let i = 1; i <= n; i++) {
      const x = x0 + dx * i / n, z = z0 + dz * i / n, cx = Math.floor(x), cz = Math.floor(z); if (dear(cx + cz * SX)) return false;
      if (!path(cx, Math.floor(y + .3), cz) && (off += l / n) > grass) return false;
      const g = terrainSupport111(x, z, .24); if (g === null || Math.abs(g - y) > .34) return false; y = g;
      if (bodyBlocked111(x, y + .04, z, .3, 1.5, true)) return false;
    }
    return true;
  }
  function lookAhead(e, v) {
    const p = v.path; doors(); let best = v.pi; const lim = Math.min(p.length - 1, v.pi + M.ahead);
    for (let j = v.pi; j < lim; j++) if (door.has(p[j] % SX + ((p[j] / SX | 0) % SZ) * SX)) return; /* a door is walked through the middle */
    for (let j = lim; j > v.pi; j -= j - v.pi > 3 ? 2 : 1) { const q = idxXYZ(p[j]); if (Math.abs(q[1] - e.y) >= 1.6) continue; let grass = .7; for (let k = v.pi; k <= j; k++) { const c = p[k], cx = c % SX, cz = (c / SX | 0) % SZ, cy = c / (SX * SZ) | 0; if (!path(cx, cy, cz)) grass++; } if (clear(e.x, e.z, q[0] + .5, q[2] + .5, e.y, grass)) { best = j; break; } }
    if (best > v.pi) { v.pi = best; M.cuts++; }
  }

  /* ---- room for one another ---- */
  function giveWay(e, dt) {
    const c = Math.floor(e.x / 4) + Math.floor(e.z / 4) * SX, dx = e.dirx, dz = e.dirz; let side = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const L = footTraffic11410.get(c + j * SX + i); if (!L) continue;
      for (let k = 0; k < L.length; k++) {
        const b = L[k]; if (b === e || Math.abs(b.y - e.y) > .9) continue;
        const x = b.x - e.x, z = b.z - e.z, f = x * dx + z * dz; if (f < .1 || f > 3.4) continue;
        const s = x * -dz + z * dx, gap = M.ROOM - Math.abs(s); if (gap <= 0) continue; /* s: how far to my right they are; walkers change course only when they would pass closer than about a metre, and they do it early [S] */
        side += (Math.abs(s) < .08 ? 1 : s > 0 ? -1 : 1) * gap * Math.min(1, (3.6 - f) * .5);
      }
    }
    const w = e._way16 || 0, n = w + (Math.max(-.85, Math.min(.85, side)) - w) * Math.min(1, dt * 5); e._way16 = Math.abs(n) < .01 ? 0 : n;
    if (!e._way16) return;
    const rx = dx - dz * n, rz = dz + dx * n, l = Math.hypot(rx, rz); if (bodyBlocked111(e.x + rx / l * .45, e.y + .05, e.z + rz / l * .45, .28, 1.5, true)) return;
    e.dirx = rx / l; e.dirz = rz / l; M.gave++;
  }
  { const was = followStep; followStep = function (e, dt) {
      if (!M.on || !person(e)) return was.apply(this, arguments);
      try {
        const v = e.v; v._lk16 = (v._lk16 || 0) - dt;
        if (v._lk16 <= 0 && v.path && v.pi < v.path.length - 1) { v._lk16 = .3 + (e.rnd || .5) * .12; lookAhead(e, v); }
        const k = v.pi; let r = was.apply(this, arguments);
        /* on reaching a square of the way they stood still for one step, a hitch at every metre: go straight on to the next */
        if (v.pi > k && v.path && v.pi < v.path.length && !e.dirx && !e.dirz) r = was.apply(this, arguments);
        if (e.dirx || e.dirz) giveWay(e, dt); return r;
      } catch (err) { M.err = String(err && err.message || err); return was.apply(this, arguments); }
    }; }

  /* ---- squares nobody walks through: the pool, a burning hearth ---- */
  const dearSet = new Set(); let dearN = -1, dearT = 0;
  const dear = i => dearSet.has(i);
  function dearCells() {
    dearN = props.length; dearSet.clear(); const T = { bonfire: .9, hearth: .7, kitfire67: .6 }, sp = HH.spring16;
    for (const p of props) {
      /* the spring's pool has a shape of its own (055zzzzzzzzi): every square whose middle is in it. The stones of its rim may be trodden on */
      if (p.tid === 'well') { for (let z = Math.floor(p.cz - 4); z <= p.cz + 4; z++) for (let x = Math.floor(p.cx - 4); x <= p.cx + 4; x++) if (sp && sp.inIt ? sp.inIt(x + .5, z + .5, -.1) : Math.hypot(x + .5 - p.cx, z + .5 - p.cz) < 1.1) dearSet.add(x + z * SX); continue; }
      const r = T[p.tid]; if (!r) continue; for (let z = Math.floor(p.cz - r); z <= p.cz + r; z++) for (let x = Math.floor(p.cx - r); x <= p.cx + r; x++) { const ax = Math.max(x, Math.min(p.cx, x + 1)), az = Math.max(z, Math.min(p.cz, z + 1)); if (Math.hypot(ax - p.cx, az - p.cz) < r * .8) dearSet.add(x + z * SX); }
    }
  }
  /* The goatherd's place was "thirteen blocks behind the house", whatever the land did there: down a ravine no search could reach. They tried, failed three times, were set back
     beside the fire, and tried again, all day. They stand by the pen now (012 makePen82), or on level ground round the house; one route is looked for at each step until one is there. */
  { const was = islWorkSpot81, look = new WeakMap(), PEN = () => (typeof V82 !== 'undefined' && V82.pen) || null, inPen = (x, z, k) => { const q = PEN(); return !!q && Math.hypot(x - q.x, z - q.z) < q.r + k; };
    const near = (x, z) => { for (let r = 1; r < 6; r++) for (let k = 0; k < 12; k++) { const X = Math.floor(x + Math.cos(k * .5236) * r), Z = Math.floor(z + Math.sin(k * .5236) * r), y = groundY(X, Z) + 1; if (y > SEA + 1 && standOK(X, y, Z)) return [X, y, Z]; } return null; };
    const seek = s => {
      let L = look.get(s); if (L === true) return;
      if (!L) { const q = PEN(), h = town.hall; if (!h) { look.set(s, true); return; }
        const by = q && Math.hypot(q.x - s.x, q.z - s.z) < 45 ? q : null, hx = by ? by.x : s.x * .35 + h.cx * .65, hz = by ? by.z : s.z * .35 + h.cz * .65, a0 = Math.atan2(h.cx - hx, h.cz - hz), c = [];
        if (!by) c.push([s.x, s.z, s.fx, s.fz]);
        for (let k = 0; k < 14; k++) { const a = a0 + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * .45, r = by ? by.r + 2.2 : 9; c.push([hx + Math.sin(a) * r, hz + Math.cos(a) * r, hx, hz]); }
        look.set(s, L = { from: near(h.cx, h.cz), c, i: 0 }); if (!L.from) { look.set(s, true); return; } }
      const c = L.c[L.i++]; if (!c) { look.set(s, true); return; }
      const X = Math.floor(c[0]), Z = Math.floor(c[1]), y = groundY(X, Z) + 1; if (y <= SEA + 1 || !standOK(X, y, Z) || dearSet.has(X + Z * SX)) return;
      if (findPath(L.from[0], L.from[1], L.from[2], id => id === IDX(X, y, Z), X, y, Z, 1800)) { s.x = X + .5; s.z = Z + .5; s.y = y; s.fx = c[2]; s.fz = c[3]; look.set(s, true); M.herd++; }
    };
    islWorkSpot81 = function (e) {
      const s = was.apply(this, arguments); if (!s || !M.on || s.task !== 'herd') return s; seek(s);
      const R = e.v.rt81; if (R && R.rx != null && R.seen16 !== R.k) { R.seen16 = R.k; const X = Math.floor(R.rx), Z = Math.floor(R.rz), y = groundY(X, Z) + 1; if (Math.abs(y - s.y) > 1.5 || !standOK(X, y, Z) || inPen(R.rx, R.rz, .7) || !findPath(Math.floor(s.x), s.y, Math.floor(s.z), id => id === IDX(X, y, Z), X, y, Z, 160)) { R.rx = s.x; R.rz = s.z; } }
      return s; }; }
  /* The search began only from a square with nothing on it: whoever stood where a small thing lies (a bundle, a bowl) had no way to anywhere. It begins from the free square beside them now */
  { const was = findPath; findPath = function (sx, sy, sz, goal, gx, gy, gz, maxN, hw, avoid, pause) {
      const r = was.apply(this, arguments); if (r || pause || !M.on) return r;
      if (standOK(sx, sy, sz) || standOK(sx, sy - 1, sz) || standOK(sx, sy + 1, sz) || standOK(sx, sy - 2, sz)) return r;
      let bx = 0, by = 0, bz = 0, bd = 1e9; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const d = Math.hypot(sx + dx - gx, sz + dz - gz) + (dx && dz ? .6 : 0); if (d >= bd) continue; for (let k = 0; k < 3; k++) { const y = sy + (k === 1 ? -1 : k === 2 ? 1 : 0); if (standOK(sx + dx, y, sz + dz)) { bx = sx + dx; by = y; bz = sz + dz; bd = d; break; } } }
      if (bd > 1e8) return r; M.began++; const p = was.call(this, bx, by, bz, goal, gx, gy, gz, maxN, hw, avoid); if (p) p.unshift(IDX(bx, by, bz)); return p; }; }
  /* Who finds no way three times is set down by the fire (002). Nobody is, while she can see them go or come */
  { const was = rescueVillager, seen = (x, z) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return d < 8 || d < 70 && (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) > d * .2; };
    rescueVillager = function (e) { const h = town.hall; if (M.on && h && (seen(e.x, e.z) || seen(h.cx, h.cz))) { M.kept++; return; } return was.apply(this, arguments); }; }
  /* a place to stroll to: not in the water, not in the fire */
  { const was = randStand; randStand = function (cx, cz) {
      let r = null; for (let k = 0; k < 6; k++) { r = was.apply(this, arguments); if (!M.on || !r || !dearSet.has(r[0] + r[2] * SX)) return r; }
      /* all round here is water: then the edge of it */
      const a0 = Math.random() * PI2; for (let d = 1.5; d < 5; d += .5) for (let k = 0; k < 10; k++) { const x = Math.floor(cx + Math.sin(a0 + k * .628) * d), z = Math.floor(cz + Math.cos(a0 + k * .628) * d), g = groundY(x, z); if (g > SEA && !dearSet.has(x + z * SX) && standOK(x, g + 1, z)) return [x, g + 1, z]; }
      return null; }; }
  if (window.TREAD16 && TREAD16.cost) { const was = TREAD16.cost; TREAD16.cost = i => M.on && dearSet.has(i) ? 14 : was(i); }

  /* ---- one person a moment: held by a post, or standing in someone ---- */
  /* a house's floor and its doorway have no drawn ground of their own: there the block under the feet is the floor */
  const floor = (x, y, z) => { const g = terrainSupport111(x, z, .24); if (g !== null) return g; const f = Math.round(y); return Math.abs(f - y) < .3 && solidAt(Math.floor(x), f - 1, Math.floor(z)) ? f : null; };
  const free = (x, y, z) => { const g = floor(x, y, z); return g !== null && Math.abs(g - y) < .5 && !dear(Math.floor(x) + Math.floor(z) * SX) && !bodyBlocked111(x, g + .04, z, .3, 1.5, true) ? g : null; };
  const still = e => Math.hypot(e.vx || 0, e.vz || 0) < .2;
  const held = e => e.v.sleeping || e.hidden || e.carried63 || e.ko72 || e.knT > 0 || e.stunT > 0 || e._dyT !== undefined || e.v.sit || e.sit || e.hold111 || e.v.riding || IN.on;
  let at = 0;
  function mind(e) {
    if (!person(e) || held(e) || e._out16) return;
    const g = floor(e.x, e.y, e.z); if (g === null || Math.abs(g - e.y) > .5) return;
    let bad = 0, why = 0;
    if (bodyBlocked111(e.x, e.y + .05, e.z, e.def.w - .02, 1.4, true)) { bad = 1; why = 1; }
    else if (still(e)) for (const b of ents) { if (b === e || !person(b) || held(b) || Math.abs(b.y - e.y) > .8) continue; const d = Math.hypot(b.x - e.x, b.z - e.z); if (d < .5 && still(b) && !b._out16) { bad = 1; why = 2; break; } }
    if (!bad) { e._bad16 = 0; return; }
    if (++e._bad16 < 2) return;
    for (let r = why === 2 ? .7 : .2; r < 1.25; r += .15) for (let k = 0; k < 12; k++) {
      const a = e.yaw + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * Math.PI / 6, x = e.x - Math.sin(a) * r, z = e.z - Math.cos(a) * r, y = free(x, e.y, z); if (y === null) continue;
      if (why === 2) { let near = false; for (const b of ents) if (b !== e && person(b) && Math.hypot(b.x - x, b.z - z) < .62) { near = true; break; } if (near) continue; }
      e._out16 = { x, z, t: 0 }; e._bad16 = 0; if (why === 1) M.freed++; else M.apart++; return;
    }
  }
  /* the step out itself, at a walk, through the thing that holds them: the last half metre belongs to nobody else */
  function stepOut(e, dt) {
    const o = e._out16, dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz); o.t += dt;
    if (d < .03 || o.t > 2.5 || held(e)) { e._out16 = null; return; }
    const s = Math.min(d, .85 * dt); e.x += dx / d * s; e.z += dz / d * s; const g = floor(e.x, e.y, e.z); if (g !== null && Math.abs(g - e.y) < .6) e.y = g + .001;
    e.anim += s * (typeof gait104StrideK === 'function' ? gait104StrideK(.85) : 2.4);
  }
  M.tick = dt => {
    try {
      dearT -= dt; if (dearN !== props.length && dearT <= 0) { dearT = 1; dearCells(); }
      const n = ents.length; for (let i = 0; i < n; i++) if (ents[i]._out16) stepOut(ents[i], Math.min(.1, dt));
      /* everybody twice a second, a few at each step, whatever the frame rate */
      for (let k = Math.min(n, Math.max(1, Math.ceil(n * dt * 2))); k > 0; k--) { at = (at + 1) % n; const e = ents[at]; if (Math.hypot(e.x - P.x, e.z - P.z) < 60) mind(e); }
    } catch (err) { M.err = String(err && err.message || err); }
  };
  HH.on('tick:filter', function (r, dt) { if (running && M.on && !paused && dt > 0) M.tick(dt); return r; }, { id: 'claude2/among16:tick', owner: 'claude2', order: 99672 });
  M.clear = clear; M.dear = dearSet; M.mind = mind;
})();
/* ===================== [AMONG16] END ===================== */
