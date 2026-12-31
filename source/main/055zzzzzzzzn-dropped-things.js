/* ===================== [DROPPED THINGS 16] BEGIN · owner claude1 · HH.drop16 =====================
   What was felled, broken out or set down lies there as what it is.

   Jessie, 30 and 31 Dec 2026: everything in Lisuna's village is to look real; "just tell me like what you find". Found on the walk of 31 Dec: a grey box in the grass behind the Hearth House. It was a stone somebody had broken loose. Whatever
   is dropped (000 worldDrops: logs, stones, coal, ore, sticks, saplings, goods) was drawn as one coloured box (001), and so were the logs on her own shoulder (011 shoulderLogs78).
   What: a log cut to length with its bark on, the axe's cuts at one end and a stub where a branch was; a field stone of the island's rock; coal in black broken pieces; a lump of rusty ore; a dry forked stick; a sapling with earth round its
     root; and for all other goods a skin tied up with cord. How they fall, roll, are found and taken is as before: only their looks are new.
    Under her feet each thing does what its weight lets it: a log rolls away sideways and on down a slope, a stone of ten kilos hardly shifts, coal and a stick skitter off, a sapling and a tied skin are pushed aside. They stop at walls.
   How: seven small meshes in the shared store (012 ib82Def), drawn together with everything else that is scattered about, so a hundred logs are one call. 001 leaves out its box for whatever is drawn here. Nothing is made while playing.
   Research: docs/research/WORK-PLACES.md (wood and stone), docs/research/TOOLS.md (what an axe leaves). [G] the sizes: a log of a metre, sixteen centimetres through, some ten kilos of pine.
   Off: ?drops=off. Test: tests/dropped-things.cjs */
HH.drop16 = (() => {
  const M = { on: !/[?&]drops=off/.test(location.search), err: null, n: 0, kicked: 0 }, T = HH.made16.tools, R = HH.work16 && HH.work16.rock, { sin, cos, max } = Math, TW = Math.PI * 2, { STONE, wood } = T, D = (n, f) => ib82Def('made16dr' + n, s => f({ v: s.v.bind(s) }));
  /* 001 asks before it draws its box */ M.draws = () => M.on && !M.err;
  if (!R || !M.on) { M.on = false; return M; }
  /* the last number tells the picture which way the grain runs: along x, up, along z (wood in 055zzzzzzzzf) */ const bark = (t, ax) => [.178 * t, .128 * t, .128 * t * [.36, .56, .80][ax]], CUT = wood(1.55, 0);
  for (let v = 0; v < 2; v++) D('log' + v, s => {
    T.pole(s, [-.47, 0, 0], [.47, v ? .012 : -.006, v ? -.01 : .014], .083, 1, 11 + v * 7, { seg: 14, taper: .10, col: bark(1, 0), end: CUT });
    /* the stub of a branch, and where the axe took a piece of bark off */ const a = v ? 2.2 : .9, x = v ? .16 : -.20; T.pole(s, [x, cos(a) * .06, sin(a) * .06], [x + .045, cos(a) * .135, sin(a) * .135], .021, 1, 5 + v, { seg: 7, taper: .2, col: bark(.9, 1), end: wood(1.3, 1) });
    T.lmp(s, { x: v ? -.27 : .29, y: cos(a + 1.8) * .068, z: sin(a + 1.8) * .068, rx: .075, ry: .022, rz: .030, yaw: .1, seg: 9, ring: 5, sq: .9, rough: .2, seed: v + 3, col: () => wood(1.4, 0) });
  });
  for (let v = 0; v < 3; v++) D('stone' + v, s => R(s, 0, 0, 0, .25 - v * .02, .175 + v * .012, .215, v * 5 + 4, .74, { seg: 13, ring: 8, yaw: 0, rough: .24, sq: .74 }));
  D('coal', s => { for (const [x, y, z, r, k] of [[0, 0, 0, .105, 1], [.105, -.035, .03, .055, 2], [-.09, -.04, .055, .05, 3], [.02, -.045, -.10, .045, 4]]) T.lmp(s, { x, y, z, rx: r, ry: r * .72, rz: r * .86, yaw: k * 1.3, seg: 7, ring: 5, sq: .6, rough: .34, flat: .7, seed: k * 3, col: q => { const t = .024 + .02 * max(0, sin(q[0] * 90 + q[2] * 70)); return [t, t * 1.0, t * 1.08]; } }); });
  D('ore', s => T.lmp(s, { x: 0, y: 0, z: 0, rx: .125, ry: .088, rz: .104, seg: 9, ring: 6, sq: .58, rough: .46, flat: .7, seed: 8, col: q => { const t = .62 + vn82(q[0] * 22, q[1] * 22, q[2] * 22) * .75; return [.170 * t, .098 * t, .062 * t]; } }));
  D('stick', s => { T.pole(s, [-.34, 0, 0], [.05, .012, .02], .0125, .8, 3, { seg: 7, taper: .12, col: bark(.8, 0), end: CUT }); T.pole(s, [.04, .012, .02], [.33, .03, -.05], .0100, .8, 4, { seg: 7, taper: .3, col: bark(.8, 0), end: CUT }); T.pole(s, [.05, .012, .02], [.24, .045, .10], .0075, .8, 5, { seg: 6, taper: .35, col: bark(.8, 0), end: CUT }); });
  D('sap', s => { T.lmp(s, { x: 0, y: -.05, z: 0, rx: .075, ry: .062, rz: .07, seg: 9, ring: 6, rough: .3, seed: 2, col: q => { const t = .7 + vn82(q[0] * 40, q[1] * 40, q[2] * 40) * .6; return [.105 * t, .074 * t, .052 * t]; } }); T.pole(s, [0, -.01, 0], [.03, .30, .01], .0065, .7, 6, { seg: 6, taper: .4, col: bark(.7, 1) });
    for (let i = 0; i < 15; i++) { const a = i * 2.4, y = .09 + i * .0145; T.bld(s, { p: [.03 * y * 3, y, .01], d: nrm82([sin(a), .75, cos(a)]), len: .10 - i * .002, w: .012, droop: .5, shape: 'leaf', seg: 3, cf: () => [.075, .118, .045] }); } });
  D('pack', s => { T.lmp(s, { x: 0, y: 0, z: 0, rx: .135, ry: .098, rz: .115, seg: 14, ring: 9, sq: .85, rough: .10, seed: 5, col: q => { const t = .72 + vn82(q[0] * 13, q[1] * 13, q[2] * 13) * .5; return [.255 * t, .150 * t, .062 * t]; } }); T.lmp(s, { x: .01, y: .108, z: 0, rx: .045, ry: .032, rz: .04, seg: 9, ring: 5, rough: .3, seed: 7, col: () => [.235, .138, .057] });
    for (const w of [0, 1]) for (let i = 0; i < 14; i++) { const a = i / 14 * TW, b = (i + 1) / 14 * TW, P = t => w ? [cos(t) * .141, sin(t) * .104, .012] : [.012, sin(t) * .104, cos(t) * .121]; T.pole(s, P(a), P(b), .0055, .9, i, { seg: 5, taper: 0 }); } });
  const bad = e => { if (!M.err) { M.err = String(e && e.stack || e).slice(0, 300); try { logErr(M.err, 'drop16'); } catch (_) {} } };
  const nameOf = M.nameOf = d => { const i = d.id; return i === 'log' ? 'log' + ((d.uid & 1) ? 1 : 0) : i === 'coal' ? 'coal' : i === 'iron_raw' ? 'ore' : i === 'stick' ? 'stick' : typeof i === 'string' && i.startsWith('sap_') ? 'sap' : /stone|rock|cobble|basalt|flint|obsidian/.test(i) ? 'stone' + Math.abs(d.uid | 0) % 3 : 'pack'; };
  /* what it weighs and how it slides: [half its thickness, how much of her step it takes over, how fast it stops (m/s2), the sound]. A log only rolls, across its own length; nobody kicks ten kilos of pine along its bark */
  const WAY = { log: [.080, .55, 1.5, 'wood'], sto: [.098, .16, 5.5, 'stone'], coa: [.060, .85, 5.0, 'stone'], ore: [.080, .34, 5.0, 'stone'], sti: [.014, .80, 3.6, 'wood'], sap: [.080, .50, 5.5, 'rush'], pac: [.092, .45, 6.0, 'rush'] }, own = d => { const nm = nameOf(d), o = { nm, w: WAY[nm.slice(0, 3)], x: NaN, z: 0, r: 0, q: false, lie: 0, roll: 0, vx: 0, vz: 0, next: 0, ty: NaN, tl: 0, tq: 0, tu: 0 }; Object.defineProperty(d, '_dr', { value: o, writable: true, configurable: true }); return o; };   /* hidden from the save, which copies what it can count */
  /* the turn of it, packed the way 055zzzzzzzzd reads it: yaw, how it lies along the slope, and how far it has rolled. Only when one of the three has changed */
  function turn(d, o) {
    const y = d.rot || 0, l = o.lie, q = o.roll; if (o.ty === y && o.tl === l && o.tq === q) return o.tu; o.ty = y; o.tl = l; o.tq = q; const cy = cos(y), sy = sin(y), cl = cos(l), sl = sin(l), cr = cos(q), sr = sin(q), a = max(-1, Math.min(1, cl * sr)), p = Math.asin(a); let yw, ro;
    if (Math.abs(a) < .9995) { yw = Math.atan2(cy * sl * sr + sy * cr, cy * cr - sy * sl * sr); ro = Math.atan2(sl, cl * cr); } else { yw = Math.atan2(-(sy * sl * cr + cy * sr), cy * cl); ro = 0; }
    return o.tu = 8192 + (Math.round((yw < 0 ? yw + TW : yw) / TW * 256) & 255) + 256 * (max(0, Math.min(255, Math.round(p / .01227185) + 128)) + 256 * (Math.round((ro < 0 ? ro + TW : ro) / .02473695) % 254));
  }
  const at = (x, z) => { const y = terrainPoint111(x, z); return y === null || !Number.isFinite(y) ? null : y; };
  /* on a slope a log lies along it: where the ground is under its two ends */
  function lean(d, o) { if (o.x === d.x && o.z === d.z && o.r === d.rot && o.q === d.settled) return; o.x = d.x; o.z = d.z; o.r = d.rot; o.q = d.settled; if (!d.settled) { o.lie = 0; return; } const h = d.id === 'log' ? .42 : .14, c = cos(d.rot) * h, n = -sin(d.rot) * h, a = at(d.x + c, d.z + n), b = at(d.x - c, d.z - n); o.lie = a !== null && b !== null ? max(-.6, Math.min(.6, Math.atan((a - b) / (2 * h)))) : 0; }
  /* her foot against it, and what it does then */
  let px = 0, pz = 0, had = 0;
  function feet(dt) {
    if (dt <= 0 || dt > .2) return; const vx = (P.x - px) / dt, vz = (P.z - pz) / dt, v = Math.hypot(vx, vz), walks = had && v > .5 && v < 12 && P.onGround !== false && !P.flying && !P.riding && !IN.on && !bmOn; px = P.x; pz = P.z; had = 1; const now = performance.now();
    for (let i = 0; i < worldDrops.length; i++) { const d = worldDrops[i]; if (d.view78) continue; const o = d._dr || own(d), w = o.w, ax = cos(d.rot || 0), az = -sin(d.rot || 0);
      if (walks && d.settled) { let dx = d.x - P.x, dz = d.z - P.z; if (dx * dx + dz * dz < 1.2 && Math.abs(d.y - P.y) < .5) { if (w === WAY.log) { const t = max(-.45, Math.min(.45, -(dx * ax + dz * az))); dx += ax * t; dz += az * t; } const r = Math.hypot(dx, dz), to = (dx * vx + dz * vz) / (v * (r || 1)); if (r < .30 && to > .2) { let ix = vx * w[1], iz = vz * w[1]; if (w === WAY.log) { const k = ix * -az + iz * ax; ix = -az * k; iz = ax * k; } if (Math.hypot(ix, iz) > Math.hypot(o.vx, o.vz) + .15) { o.vx = ix; o.vz = iz; if (now > o.next) { o.next = now + 260; M.kicked++; if (HH.loose16 && HH.loose16.sound) try { HH.loose16.sound(w[3], d.x, d.y, d.z, Math.min(2.2, .5 + v * .22)); } catch (_) {} } } } } }
      const sp = o.vx || o.vz ? Math.hypot(o.vx, o.vz) : 0; if (!sp) continue; const nx = d.x + o.vx * dt, nz = d.z + o.vz * dt, g0 = at(d.x, d.z), g1 = at(nx, nz); if (g1 === null || g0 === null || g1 - g0 > .22 + sp * dt * 1.2 || bodyBlocked111(nx, d.y + .02, nz, .10, .2, true)) { o.vx = o.vz = 0; continue; } d.x = nx; d.z = nz;
      /* downhill it goes on, uphill it stops sooner: the slope under it pulls; a log takes all of that, the rest only what the grass lets go */ const sl = (g0 - g1) / max(.001, sp * dt), n = max(0, sp - (w[2] - Math.min(w[2] * .85, sl * 9.8 * (w === WAY.log ? .6 : .3))) * dt), k = sp ? n / sp : 0; o.vx *= k; o.vz *= k; if (n < .04) o.vx = o.vz = 0;
      if (w === WAY.log) o.roll = (o.roll + (o.vx * -az + o.vz * ax) * dt / w[0]) % TW; else d.rot = (d.rot || 0) + sp * dt * (w === WAY.sti ? 3 : 1.4); d.y = max(d.y, g1 + w[0]); }
  }
  function draw() { let n = 0; for (let i = 0; i < worldDrops.length; i++) { const d = worldDrops[i], dx = d.x - camEx, dz = d.z - camEz; if (dx * dx + dz * dz > 48 * 48 || !frusSphere(d.x, d.y, d.z, .6)) continue; n++; if (d.view78) { ibAdd(d.uid & 1 ? 'made16drlog1' : 'made16drlog0', d.x, d.y, d.z, d.rot || 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0); continue; }   /* those on her own shoulder are new things every frame */
    const o = d._dr || own(d); lean(d, o); ibAdd('made16dr' + o.nm, d.x, d.y - (d.id === 'log' ? .08 : .09) + o.w[0], d.z, turn(d, o), 1, 1, 1, 1, 1, 1, 1, 0, 1, 0); } M.n = n; }
  { const old = updateWorldDrops; updateWorldDrops = function (dt) { const r = old.apply(this, arguments); if (M.on && !M.err && worldDrops.length) try { feet(dt); } catch (e) { bad(e); } else had = 0; return r; }; }
  M.turn = turn; M.lean = lean;
  { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (M.on && running && !IN.on && worldDrops.length) { const H = HH.rooted16 && HH.rooted16.state; if (H) H.hold++; try { draw(); } catch (e) { bad(e); } finally { if (H) H.hold--; } } return r; }; }
  return M;
})();
/* ===================== [DROPPED THINGS 16] END ===================== */
