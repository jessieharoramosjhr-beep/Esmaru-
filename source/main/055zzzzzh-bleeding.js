/* ===================== [BLEED 16] BEGIN · owner claudeA · HH.bleed16 =====================
   Jessie, 24 Dec 2026: "blood should come out differently depending on the wound, how does blood come out when you feed people to the pale
   or eat them alive" and "I want the blood stains to stay in the environment as realistically as they would in real life".

   What this does.
     vessels   every wound is given the vessel that lies under it: an artery (the side of the neck, inside the upper arm, inside the thigh, when
               the wound is deep) throws blood out with each heartbeat; a vein pours, dark and steady; a scalp bleeds hard for its size; a cut
               in the flesh wells and slows; a graze only beads; a deep stab or an arrow bleeds mostly inside. The heart beats faster as blood
               is lost and the pressure falls with it, so the spurts come quicker, then weaker, then stop. The dead only seep.
     drops     what leaves the wound flies by gravity alone, hits whoever is in the way (whoever struck the blow too), the ground, or a trunk
     ground    blood that lands stays. How far it spreads follows from how much there is and what it falls on: soil and grass drink it, black
               sand clumps, rock keeps it on top and in its pits, bark draws it along the grain. It dries from the edge, turns brown, cracks,
               and goes with rain, the sea and the days, at a different pace on each ground
     contact   a hand on the wound comes away red; whoever carries, binds, bites or feeds is stained where they touched
   Who is stained and how the blood runs down them is 055zzzzzg's work.

   Research and sources: docs/WOUNDS.md. [S] arterial blood comes in pulses, venous steadily, capillary oozes; heart rate rises and pressure falls
   with loss; falling drops leave round marks, slanted ones long marks; blood on soil can be found years later; drying starts at the rim.
   [G] the flow figures, how fast each ground lets go of it, and everything about black sand and bark (no study was found).
   Frame rules: 256 drops and 360 stains at most, in arrays made once; one static buffer for the ground, written only where something changed;
   nothing runs when nobody nearby bleeds. */
const BLEED16 = { on: true, err: null, drops: 0, stains: 0, landed: 0, hits: 0, jets: 0, beats: 0, ms: 0, last: null };
HH.bleed16 = (() => {
  const M = BLEED16, W16 = HH.wounds16, B16 = HH.blood16, clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, rnd = Math.random, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, now16 = W16.now;
  const me = () => { try { return playerDNA().uid; } catch (_) { return -1; } };

  /* ---------- what the blood falls on ---------- */
  const SOIL = 0, GRASS = 1, SAND = 2, STONE = 3, WOOD = 4, NAME = ['soil', 'grass', 'black sand', 'stone', 'wood'], LIFE = [7, 5, 2.5, 18, 22], DEEP = [4.6, 5.2, 7.5, 2.1, 1.9]; /* how thick it lies or soaks, in mm */
  const gy = (x, z, y0) => { let y = null; if (y0 != null && HH.paleMouths16 && HH.paleMouths16.under && HH.paleMouths16.under(x, y0, z)) { const f = HH.paleMouths16.floorOf(x, y0, z); if (f != null) return f; } const R16 = HH.rooted16; if (R16) { y = R16.at(x, z); if (y === y && (y0 === undefined || y0 === null || Math.abs(y - y0) < .9)) return y; y = null; } /* the ground as it is drawn: laid by the blocks alone, a pool on a slope was half under it and ended in a straight cut (1 Jan 2027) */ try { y = surfY(x, z); } catch (_) {} if (y == null || !(y === y)) { try { y = groundY(Math.floor(x), Math.floor(z)) + 1; } catch (_) { y = y0; } } return y; };
  /* the land is built of blocks and drawn smoothed. Over a slope the corner of the top block stands clear of the ground that is seen: a drop there is in the
     air. And a drop that came in under gently rising ground has met the ground, not the side of a block. A real step, or anything built, is a wall */
  const over = (x, y, z, px, pz) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); if (solidAt(X, Y + 1, Z)) return false; const g = surfY(x, z); if (g == null || g < Y - .5) return false; if (g < y) return true; if (px === undefined) return false; const b = surfY(px, pz); return b != null && g - b < .45; };
  function kindAt(x, z, y) { try { const b = get(Math.floor(x), Math.floor(y - .08), Math.floor(z)); if (STEP.wood.has(b)) return WOOD; if (STEP.stone.has(b)) return STONE; const g = g119At(x, z), bare = HH.worn16 && typeof worn82 === 'function' ? worn82(x, z) : 0; if (g) { if (g.rock > .5 || g.lava > .5 || g.pebble > .6) return STONE; if (g.black > .4 || g.sand > .4 || STEP.sand.has(b)) return SAND; if (g.grass > .35 && bare < 110) return GRASS; } if (b === BID.grass && bare < 110) return GRASS; } catch (_) {} return SOIL; }
  const roofed = (x, y, z) => { try { return typeof sunFrac === 'function' && sunFrac(Math.floor(x), y + 1.2, Math.floor(z)) === 0; } catch (_) { return false; } };

  /* ---------- stains ---------- */
  const CAPS = 360, VPS = 24, ST = 14, GV = new Float32Array(CAPS * VPS * ST), LIST = []; let GB = null, GP = null, lo = 1e9, hi = -1, rain = 0;
  const GRID = [0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4, 3, 4, 6, 4, 7, 6, 4, 5, 7, 5, 8, 7];
  /* one stain, written into the buffer: nine points laid on the ground, eight triangles */
  const C9 = new Float32Array(27);
  function lay(i) {
    const s = LIST[i], R = s.R * 1.3, e = s.e, cs = Math.cos(s.yaw), sn = Math.sin(s.yaw); let o = i * VPS * ST;
    for (let k = 0; k < 9; k++) { const u = (k % 3 - 1) * R, v = ((k / 3 | 0) - 1) * R * e, x = s.x + cs * u + sn * v, z = s.z - sn * u + cs * v; C9[k * 3] = x; C9[k * 3 + 2] = z; const y = gy(x, z, s.y); C9[k * 3 + 1] = (Math.abs(y - s.y) < .25 + R ? y : s.y) + .013; }
    for (let k = 0; k < VPS; k++) { const q = GRID[k], j = q * 3; GV[o++] = C9[j]; GV[o++] = C9[j + 1]; GV[o++] = C9[j + 2]; GV[o++] = (q % 3 - 1) * 1.3; GV[o++] = ((q / 3 | 0) - 1) * 1.3; GV[o++] = s.k + (s.p ? 0 : 10); GV[o++] = s.sd; GV[o++] = s.R; GV[o++] = s.e; GV[o++] = s.t - BASE; GV[o++] = s.w; GV[o++] = s.in ? 1 : 0; GV[o++] = s.d; GV[o++] = LIFE[s.k]; }
    lo = Math.min(lo, i); hi = Math.max(hi, i);
  }
  let BASE = 0;
  /* sand drinks a little at once, but a great vessel gives more than it can take: then it stands on top and spreads before it sinks */
  const radius = (V, k) => Math.min(1.05, Math.sqrt(V / (Math.PI * (k === SAND ? 4.2 + 3.3 * Math.exp(-V / 25000) : DEEP[k]))) * .00112);
  /* slope: blood on rock runs down it, on soil it sinks before it gets far */
  const SL = [0, 0, 0]; function slope(x, z, y) { const a = gy(x + .18, z, y) - gy(x - .18, z, y), b = gy(x, z + .18, y) - gy(x, z - .18, y); SL[0] = -a / .36; SL[1] = -b / .36; SL[2] = Math.min(1.2, Math.hypot(SL[0], SL[1])); return SL; }
  function shape(s) { if (s.p) { s.R = radius(s.V, s.k); if (!s.up) { const q = slope(s.x0, s.z0, s.y); if (q[2] > .06) { const far = s.k === STONE ? 5 : s.k === WOOD ? 3 : 1.4, e = 1 + Math.min(2.6, q[2] * far); s.yaw = Math.atan2(q[0], q[1]); s.R /= Math.sqrt(e); s.e = e; const m = s.R * (e - 1) * .9; s.x = s.x0 + q[0] / q[2] * m; s.z = s.z0 + q[1] / q[2] * m; s.y = gy(s.x, s.z, s.y); } } } else s.R = s.sp; s.d = s.p ? clamp(s.V / 9000, .55, 1) : clamp(s.V / 900, .10, 1); }
  function add(x, y, z, k, V, o) {
    o = o || {}; if (LIST.length >= CAPS) { let b = 0, bv = 1e18; for (let i = 0; i < LIST.length; i++) { const q = LIST[i], v = q.V * (1.2 - Math.min(1, (now16() - q.t) / LIFE[q.k])) * (q.p ? 4 : 1); if (v < bv) { bv = v; b = i; } } kill(b); }
    if (o.p && k === STONE && shingle(x, z, y)) V *= .22;
    const s = { x, y, z, x0: x, z0: z, k, V, p: o.p ? 1 : 0, up: o.up ? 1 : 0, yaw: o.yaw ?? rnd() * TAU, e: o.e || 1, R: .1, sp: o.sp || .16, d: 1, sd: Math.floor(rnd() * 97) + 1, t: o.t ?? now16(), w: rain, in: o.up ? 0 : roofed(x, y, z) ? 1 : 0, n: 1, dirty: 0, ev: 0, m16: W16.mem.size ? 1 : 0 }; shape(s); LIST.push(s); lay(LIST.length - 1); M.stains = LIST.length; ver++; return s;
  }
  /* a memory ends: what bled in it goes with it */
  function forget() { for (let i = LIST.length - 1; i >= 0; i--) if (LIST[i].m16) kill(i); DVol.fill(0); live = 0; }
  function kill(i) { const e = LIST.length - 1; if (i !== e) { LIST[i] = LIST[e]; } LIST.pop(); if (i < LIST.length) lay(i); M.stains = LIST.length; ver++; }
  let ver = 0;
  /* the crime reads what lies near (010): a pool is evidence for a day */
  function evidence(s) { if (s.ev || s.V < 4000 || s.m16) return; s.ev = 1; evOnly = true; try { bloodPool(s.x, s.z, s.R, .3, s.y); } catch (_) {} evOnly = false; }
  let evOnly = false;
  /* what has already run out of someone found dead, by the vessel: most of what a body holds from an artery, a cupful from a graze */
  const FOUND = { artery: 1.5e6, vein: 5.2e5, scalp: 2.6e5, inside: 3.4e5, split: 1.1e5, flesh: 1.0e5, graze: 3e3, none: 0 };
  /* loose pebbles are no rock floor: a pool does not stand on them, most of it runs down between them out of sight [G] */
  function shingle(x, z, y) { try { if (STEP.stone.has(get(Math.floor(x), Math.floor(y - .08), Math.floor(z)))) return false; const g = g119At(x, z); return !!g && g.pebble > .6; } catch (_) { return false; } }
  function pooled(w, D, x, z, y) { const V = FOUND[w.ves || (w.ves = vessel(w, D))] * (.35 + .7 * w.v) * .8; if (V > 900) { const s = land(x, y, z, V, 0, -1, 0, true); if (s) { /* who is found dead did not bleed just now: the pool is as old as the wound (until 1 Jan 2027 it stood there wet and bright under a body of last week) */ if (s.n === 1 && now16() - w.t > .05) { s.t = w.t; s.dirty = 1; dirt = true; } if (w.by !== 'pale') evidence(s); } } }
  function join(s, V) { s.V += V; s.n++; s.dirty = 1; dirt = true; }
  let dirt = false;
  /* blood that reaches the ground. V in mm3; v: how it was moving */
  function land(x, y, z, V, vx, vy, vz, pool) {
    M.landed++; if (waterAt(x, y + .12, z)) return null; const t = now16(); let near = null, nd = 1e9;
    for (let i = LIST.length - 1; i >= 0; i--) { const s = LIST[i]; if (s.up || Math.abs(s.y - y) > .4 || t - s.t > .12) continue; const d = Math.hypot(s.x0 - x, s.z0 - z), r = s.p ? Math.max(.05, s.R * 1.05) : s.sp * .95; if (d < r && d < nd) { nd = d; near = s; } }
    if (near) { if (near.p || V < 400) join(near, V); else { join(near, V); } if (!near.p && near.V > 3200 + near.n * 10) { near.p = 1; near.x0 = near.x; near.z0 = near.z; near.e = 1; } return near; }
    const k = kindAt(x, z, y); if (pool || V > 1500) return add(x, y, z, k, V, { p: 1 }); const h = Math.hypot(vx || 0, vz || 0), e = clamp(1 / Math.max(.3, Math.abs(vy || 1) / Math.hypot(h, vy || 1)), 1, 3); return add(x, y, z, k, V, { yaw: h > .15 ? Math.atan2(vx, vz) : undefined, e, sp: .13 + rnd() * .07 });
  }

  /* ---------- drops in the air ---------- */
  const ND = 256, DX = new Float32Array(ND * 3), DVv = new Float32Array(ND * 3), DVol = new Float32Array(ND), DAge = new Float32Array(ND), DSrc = new Float64Array(ND); let dn0 = 0, live = 0;
  function emit(x, y, z, vx, vy, vz, vol, src) { let i = dn0; for (let k = 0; k < 12 && DVol[i] > 0; k++) i = (i + 1) % ND; dn0 = (i + 1) % ND; const o = i * 3; DX[o] = x; DX[o + 1] = y; DX[o + 2] = z; DVv[o] = vx; DVv[o + 1] = vy; DVv[o + 2] = vz; DVol[i] = vol; DAge[i] = 0; DSrc[i] = src == null ? -1 : src; live++; }
  /* who can be hit: everyone drawn in the last moments; the player in first person stands as the rig stands */
  const NB = []; let mine = null;
  /* a limb held out in front instead of hanging: bone b from the joint at o along (dx,dy,dz) */
  function reach(B, b, ox, oy, oz, dx, dy, dz, c, s) { const i = b * 16, k = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= k; dy *= k; dz *= k; B[i] = c; B[i + 1] = 0; B[i + 2] = -s; B[i + 4] = -dx; B[i + 5] = -dy; B[i + 6] = -dz; B[i + 8] = -s * dy; B[i + 9] = s * dx + c * dz; B[i + 10] = -c * dy; B[i + 12] = ox; B[i + 13] = oy; B[i + 14] = oz; }
  /* in first person the arm with the weapon is up, and a stroke puts it right over the wound; both hands come up in a fist fight */
  function guard(B, O) { let out = 0, both = false; try { out = CB.swing ? 1 : (typeof cbWeapon === 'function' && cbWeapon() && !CB.holster) || CB.lock || CB.block ? .55 : 0; both = !!out && !(typeof cbWeapon === 'function' && cbWeapon()); } catch (_) {} if (!out) return; const c = Math.cos(P.yaw), s = Math.sin(P.yaw), fx = -s, fz = -c;
    for (let k = both ? 3 : 5; k < 6; k += 2) { const o = k * 16, ox = B[o + 12], oy = B[o + 13], oz = B[o + 14], ul = O[k][1] - O[k + 1][1], uy = -1 + out * .75, uf = .35 + out * .65, n = Math.hypot(uy, uf), ax = fx * uf / n, ay = uy / n, az = fz * uf / n, side = k === 5 ? -.18 : .18; reach(B, k, ox, oy, oz, ax, ay, az, c, s); reach(B, k + 1, ox + ax * ul, oy + ay * ul, oz + az * ul, fx + c * side, .12 - (1 - out) * .1, fz - s * side, c, s); } }
  function people() { NB.length = 0; const rt = performance.now(); for (const [u, b] of B16.bones) if (rt - b.t < 2500) NB.push(b); const u = me(); if (!NB.some(b => b.dn.uid === u) && !P.dead) { try { if (!mine || mine.dn.uid !== u) { const dn = playerDNA(), age = typeof FAM !== 'undefined' ? FAM.age : 30, D = bodyDims(dn, age); mine = { B: new Float32Array(176), o: B16.ofs(D), D, dn, age, sk: 0, O: rig97Origins(D) }; } const c = Math.cos(P.yaw), s = Math.sin(P.yaw), B = mine.B; for (let i = 0; i < 11; i++) { const o = i * 16, q = mine.O[i]; B[o] = c; B[o + 1] = 0; B[o + 2] = -s; B[o + 4] = 0; B[o + 5] = 1; B[o + 6] = 0; B[o + 8] = s; B[o + 9] = 0; B[o + 10] = c; B[o + 12] = P.x + c * q[0] + s * q[2]; B[o + 13] = P.y + q[1]; B[o + 14] = P.z - s * q[0] + c * q[2]; B[o + 15] = 1; } guard(B, mine.O); mine.x = P.x; mine.y = P.y; mine.z = P.z; mine.t = rt; NB.push(mine); } catch (e) { M.err = 'me ' + (e && e.message); } } }
  const S16 = {};   /* what a drop can strike besides people and ground: 055zzzzzi fills it in (stop) */
  function fly(dt) {
    if (!live) return; people(); const n = dt > .022 ? 2 : 1, h = dt / n; let a = 0;
    for (let i = 0; i < ND; i++) { const V = DVol[i]; if (!(V > 0)) continue; const o = i * 3, dg = Math.exp(-h * (.35 + 1.6 / Math.cbrt(V))); let gone = false;
      for (let k = 0; k < n && !gone; k++) { DVv[o] *= dg; DVv[o + 1] = DVv[o + 1] * dg - 9.81 * h; DVv[o + 2] *= dg; const x = DX[o] += DVv[o] * h, y = DX[o + 1] += DVv[o + 1] * h, z = DX[o + 2] += DVv[o + 2] * h; DAge[i] += h;
        for (let b = 0; b < NB.length; b++) { const q = NB[b], dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz > 2.2 || q.dn.uid === DSrc[i] && DAge[i] < .12) continue; if (!B16.hit(q.B, q.o, x, y, z, q.sk)) continue; const r = B16.rec(q.dn.uid, q.D, true); if (r) { if (!r.B) r.B = q.B; B16.speck(r, B16.hitOut.p, B16.hitOut.y, B16.hitOut.th, V); M.hits++; } gone = true; break; }
        if (gone) break;
        if (S16.stop && S16.stop(x, y, z, x - DVv[o] * h, y - DVv[o + 1] * h, z - DVv[o + 2] * h, V)) { gone = true; break; }
        const g = gy(x, z, y); if (y <= g + .008) { if (!(HH.bleed16.bank && V < 4000 && HH.bleed16.bank(x, g, z, slope(x, z, g), kindAt(x, z, g), V))) land(x, g, z, V, DVv[o], DVv[o + 1], DVv[o + 2]); gone = true; } else if (DAge[i] > 2.5) gone = true; else if (y > g + .3) { try { if (solidAt(Math.floor(x), Math.floor(y), Math.floor(z)) && !over(x, y, z)) { land(x - DVv[o] * .06, gy(x - DVv[o] * .06, z - DVv[o + 2] * .06, y), z - DVv[o + 2] * .06, V * .6, 0, -1, 0); gone = true; } } catch (_) {} } }
      if (gone) DVol[i] = 0; else a++; }
    live = a; M.drops = a;
  }
  /* the old cube bursts of blood become drops, wherever they were called from */
  { const old = burstCol; burstCol = function (x, y, z, c, n, sp) { if (!M.on || !c || c[0] < .2 || c[1] > .2 || c[2] > .16 || c[0] < c[1] * 3) return old.apply(this, arguments); const k = Math.min(n * 2, 18), v = Math.min(sp || 1, 2.4); for (let i = 0; i < k; i++) emit(x, y, z, (rnd() - .5) * v, rnd() * v * .8, (rnd() - .5) * v, 6 + rnd() * rnd() * 40, null); }; }
  /* and the old flat pools become blood on the ground: a pool asked for by radius is that much blood */
  { const old = bloodPool; bloodPool = function (x, z, R, g, y0) { const r = old.apply(this, arguments); if (evOnly || !M.on || !isFinite(x) || !isFinite(z)) return r; try { const y = gy(x, z, y0 || 0); if (y0 !== undefined && Math.abs(y - y0) > 3) return r; const p = BLD.pools[BLD.pools.length - 1]; if (!p) return r; if (R > .3 && !W16.asking) { p.bl16 = 1; return r; } const k = kindAt(x, z, y), own = p && p.w16 || W16.asking, V = Math.PI * ((own ? R : R * .5) / .00112) ** 2 * DEEP[k]; const s = land(x, y, z, Math.min(V, own ? 1.8e6 : 40000), 0, -1, 0, R > .05); if (s) s.ev = 1; } catch (e) { M.err = 'pool ' + (e && e.message); } return r; }; }

  /* ---------- the vessel under the wound ---------- */
  const VES = { artery: { q: 8200, tau: 0, in: 0 }, vein: { q: 1500, tau: 170, in: 0 }, scalp: { q: 760, tau: 210, in: 0 }, flesh: { q: 340, tau: 95, in: 0 }, inside: { q: 260, tau: 130, in: 1400 }, graze: { q: 16, tau: 80, in: 0 }, raw: { q: 70, tau: 60, in: 0 } /* skin taken off a knee or a palm in a fall: it wells, runs a little and stops (055zzzzzzzk) */, split: { q: 260, tau: 110, in: 0 }, none: { q: 0, tau: 1, in: 0 } }; /* mm3 a second out of the body, how fast it clots, and what is lost inside */
  function vessel(w, D) {
    const v = w.v, deep = w.k === 'cut' || w.k === 'chop' || w.k === 'bite' || w.k === 'stab'; if (w.b <= 0) return 'none'; if (w.k === 'scrape') return 'graze'; if (w.k === 'arrow') return 'inside';
    const f = B16.ofs(D), s = Math.sin(w.th), c = Math.cos(w.th);
    if (w.p === 0) { const neck = w.z === 'neck' || w.y > f.n1 - .035; if (neck && deep && v > .4) return Math.abs(s) > .25 || v > .7 ? 'artery' : 'vein'; if (w.k === 'stab') return 'inside'; if (w.k === 'blunt') return 'split'; return v > .55 ? 'vein' : 'flesh'; }
    if (w.p === 2) return w.k === 'blunt' || w.y > D.headH * .55 ? 'scalp' : v > .6 ? 'vein' : 'flesh';
    const arm = w.p === 3 || w.p === 5, sd = w.p === 5 || w.p === 9 ? 1 : -1, inner = -s * sd > .1 || c < -.2; if (deep && v > .62 && inner && (arm ? w.y > f.fa + .02 && w.y < -.05 || Math.abs(w.y - f.ha) < .05 : w.y > f.sh * .8)) return 'artery'; if (w.k === 'blunt') return 'split'; return v > .5 ? 'vein' : 'flesh';
  }
  /* the beat: a sharp rise, a small second wave */
  const beatOf = p => Math.exp(-(((p - .12) / .075) ** 2)) + .28 * Math.exp(-(((p - .40) / .10) ** 2)) + .10;

  /* ---------- bleeding, people near enough to see ---------- */
  const O6 = new Float32Array(6), who = new Map(); let whoT = 0, acc = 0, slow = 0, contact = 0;
  function whoIs() { const t = performance.now(); if (t - whoT < 900) return; whoT = t; who.clear(); for (const e of ents) if ((e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 1600) { const u = W16.uidOf(e); if (u != null) who.set(u, e); } }
  const point = (r, w, t) => { const f = r.o; let y = w.y + Math.sin(w.a) * w.L * t, th = B16.front(w.th) + (w.s + Math.cos(w.a) * w.L * t) / (w.p === 0 ? .13 : w.p === 2 ? .085 : .05) / r.K; r._y = y; r._t = th; };
  function bleed(dt) {
    const rt = performance.now(); let any = false; whoIs();
    for (const [u, r] of W16.by) {
      if (!r.w.length) continue; let recent = false; for (const w of r.w) { const s = (rt - w.r) / 1000; if (s >= 0 && s < 420 && !w.dry) recent = true; } if (!recent && !(r.dead && !r.ff16)) continue;
      let b = B16.bones.get(u); any = true; if ((!b || rt - b.t > 3000) && u === me()) { people(); b = mine; } if (!b || rt - b.t > (W16.mem.has(u) ? 1e9 : 3000) || !W16.mem.has(u) && (b.x - P.x) ** 2 + (b.z - P.z) ** 2 > 900) continue;
      const D = b.D, dead = !!r.dead, e = who.get(u), flat = b.lie || !!b.B && Math.abs(b.B[5]) < .5; /* flat: lying down, whatever pose put them there */ if (dead && !r.drt) r.drt = recent ? rt : 1; if (!dead) r.ff16 = 1;
      /* found dead: what had already run is put there at once, first as they stood, then as they lie */
      if (dead && !r.ff16) { r.ff16 = 1; if (!recent) { if (!B16.by.has(u)) { const m = B16.rec(u, D, true); if (m) { m.ff = 110; m.ffN = 0; m.src = found; m.W = r; } } continue; } }
      /* the heart */
      const loss = r.loss, since = dead ? (rt - r.drt) / 1000 : 0, press = dead ? Math.max(0, 1 - since / 7) * .30 : clamp(1.04 - Math.pow(loss, 1.6) * .92, .06, 1), rate = (dead ? 1.0 * Math.max(.25, 1 - since / 7) : (78 + 70 * Math.min(1, loss * 1.5)) / 60); r.hp16 = ((r.hp16 || 0) + dt * rate); if (r.hp16 >= 1) { r.hp16 -= Math.floor(r.hp16); M.beats++; } const pulse = beatOf(r.hp16);
      if (e && e.v) { const o = !!e.v.wound11; if (r.o11 && !o && !dead) { r.tied = 1; for (const w of r.w) w.tied = 1; helper(e, r); } r.o11 = o; }
      const m = B16.rec(u, D, true); if (!m) continue; if (!m.B) m.B = b.B; if (b === mine) { m.B = b.B; for (let i = 0; i < 11; i++) { m.G[i * 3] = 0; m.G[i * 3 + 1] = -1; m.G[i * 3 + 2] = 0; } m.g = 1; } let bright = 0;
      for (const w of r.w) { const s = (rt - w.r) / 1000; if (s < 0 || s > 420 || w.dry) continue; if (!w.ves) { w.ves = vessel(w, D); }
        /* an artery leaves half the time to reach help */
        if (w.ves === 'artery' && !w.lft && e && e.v && e.v.wound11 && w.by !== 'teeth') { w.lft = 1; e.v.wound11.left = Math.min(e.v.wound11.left, 75); }
        const Q = VES[w.ves]; if (!Q.q) { w.dry = 1; continue; } const sev = (.35 + .75 * w.v) * (w.fl || 1); /* fl: more than one great vessel under the same cut */ let q = Q.q * sev * (Q.tau ? Math.exp(-s / (Q.tau * (.6 + .8 * w.v))) : 1) * press; if (w.ves === 'artery') q *= pulse * 2.1; else if (!dead) q *= .85 + .3 * pulse;
        if (w.tied) { q *= Math.exp(-(w.tieS = (w.tieS || 0) + dt) / 3) * .5; if (w.tieS > 14) w.dry = 1; }
        const hold = !dead && w.hold && s > .7 && s < (w.hs || 150); if (hold) q *= w.ves === 'artery' ? .62 : .38; if (dead) { /* no push behind it: only what gravity can drain */ w.dq = (w.dq ?? .05); q = Math.max(q, (Q.q + Q.in * 1.5) * sev * w.dq * Math.exp(-since / 70)); if (since > 260) { w.dry = 1; continue; } } else if (Q.tau && s > Q.tau * 2.6) { w.dry = 1; continue; }
        if (!dead) r.loss = clamp(r.loss + (q + Q.in * press) * dt / 2.1e6, 0, 1);
        point(m, w, (rnd() - .5) * 1.7); const y = m._y, th = m._t; if (!B16.where(m, w.p, y, th, O6)) continue; const hold2 = hold ? .25 : 1, low = O6[1] - gy(O6[0], O6[2], O6[1]); if (dead) w.dq = low < .16 && O6[4] < .4 ? .85 : .05;
        w.V = (w.V || 0) + q * dt; if (w.V < 14 && w.ves !== 'graze') continue; let V = w.V; w.V = 0; M.last = w.ves;
        /* pressure: the jet, out along the wound and a little to where the vessel points */
        if (w.ves === 'artery' && press > .1 && pulse > .35 && low > .04 && !(flat && low < .3 && O6[4] < .35) /* face down on it, the ground stops the jet */) { const q4 = m.q, cl = covered(m, w.p, y, th), v0 = 2.75 * Math.sqrt(press * Math.min(1.1, pulse)) * (cl ? .55 : 1) * (hold ? .5 : 1), J = V * (cl ? .22 : .46) * hold2, n = Math.min(5, Math.max(1, Math.round(J / 45))); if (w.jx === undefined) { w.jx = (rnd() - .5) * .7; w.jy = .25 + rnd() * .5; w.jz = (rnd() - .5) * .7; } for (let k = 0; k < n; k++) { const sp = v0 * (.72 + .4 * rnd()), j = .17; emit(O6[0] + O6[3] * .015, O6[1] + O6[4] * .015, O6[2] + O6[5] * .015, (O6[3] + w.jx + (rnd() - .5) * j) * sp, (O6[4] + w.jy + (rnd() - .5) * j) * sp, (O6[5] + w.jz + (rnd() - .5) * j) * sp, Math.max(4, J / n * (.4 + 1.2 * rnd())), u); } V -= J; M.jets++; }
        /* lying on it: it goes straight into the ground under them */
        if (low < (flat ? .3 : .13) && O6[4] < .35) { const g = gy(O6[0], O6[2], O6[1]), k = dead || flat ? .8 : .4; land(O6[0], g, O6[2], V * k, 0, -1, 0, true); V *= 1 - k; }
        if (V > 0) B16.pour(m, w.p, y, th, V, w.ves === 'graze' ? 1.6 : 1); bright++;
        if (hold && !w.hand) { w.hand = 1; w.handT = rt; } }
      if ((e || W16.mem.has(u)) && r.w.some(w => w.hand) && !dead) hands(m, r, rt);
    }
    B16.need(any || live > 0 || need > 0 ? 1 : 0); return any;
  }
  /* cloth over the wound swallows most of a jet */
  function covered(m, p, y, th) { const q = m.q || B16.awake(m); if (!q) return false; const ri = p === 0 ? 0 : p === 2 ? 1 : p === 3 ? 2 : p === 5 ? 3 : p === 7 ? 4 : 5, R = B16.REG[ri], row = clamp(Math.round((R.t - y / m.K) / R.r * R.h - .5), 0, R.h - 1), c = ((Math.floor((th / TAU + .5) * R.w)) % R.w + R.w) % R.w, k = q.mf[(R.y + row) * 256 + R.x + c]; return k > 0 && k < 5; }
  /* found dead: a few minutes of bleeding in a few moments, before anyone is near enough to watch it */
  function found(m, dt) { const r = m.W; if (!r) return; m.ffN++; const early = m.ffN < 38; if (early) for (let i = 0; i < 11; i++) { m.G[i * 3] = 0; m.G[i * 3 + 1] = -1; m.G[i * 3 + 2] = 0; } for (const w of r.w) { if (!w.ves) w.ves = vessel(w, m.D); const Q = VES[w.ves]; if (!Q.q || m.ffN > 74) continue; const k = w.ves === 'artery' ? .42 : w.ves === 'graze' ? 1 : 1.9; point(m, w, (rnd() - .5) * 1.7); B16.pour(m, w.p, m._y, m._t, Q.q * (.35 + .75 * w.v) * k * dt * 1.6 * (1 - m.ffN / 80), 1); } if (m.ffN >= 110) m.src = null; }
  /* the hand that was on the wound */
  function hands(m, r, rt) { for (const w of r.w) { if (!w.hand || !w.hold || w.hand > 4 || rt - w.handT < w.hand * 1100) continue; w.hand++; const f = m.o, a = Math.min(1.3, .45 + VES[w.ves].q / 2600) * .55; if (w.hold.r) { B16.smear(m, 5, f.ha - .055 * m.K, -1.35, .08 * m.K, 2.35, a, true); if (w.hand > 2) B16.pour(m, 5, f.ha + .02, rnd() * TAU, VES[w.ves].q * .06, 1); } if (w.hold.l) { B16.smear(m, 3, f.ha - .055 * m.K, 1.35, .08 * m.K, 2.35, a, true); if (w.hand > 2) B16.pour(m, 3, f.ha + .02, rnd() * TAU, VES[w.ves].q * .06, 1); } } }
  /* whoever binds it */
  function helper(e, r) { let b = null, bd = 5; for (const o of ents) if (o !== e && o.type === 'villager' && !o.dead) { const d = (o.x - e.x) ** 2 + (o.z - e.z) ** 2; if (d < bd) { bd = d; b = o; } } const u = b ? W16.uidOf(b) : (P.x - e.x) ** 2 + (P.z - e.z) ** 2 < 9 ? me() : null; if (u != null) red(u, .8, { hands: 1 }); }
  /* touched: hands, front, face. amt 0..1 */
  function red(u, amt, o) {
    let b = B16.bones.get(u); if ((!b || !b.D) && u === me()) { people(); b = mine; } if (!b || !b.D) return false; const m = B16.rec(u, b.D, true); if (!m) return false; if (!m.B) m.B = b.B; const f = m.o, K = m.K;
    if (o.hands) for (const p of [3, 5]) { B16.smear(m, p, f.ha - .06 * K, p === 5 ? -1.35 : 1.35, .085 * K, 2.6, amt, true); if (o.arms) B16.smear(m, p, f.fa - .10 * K, Math.PI * (p === 5 ? -.5 : .5), .11 * K, 1.5, amt * .7, true); }
    if (o.front) { B16.smear(m, 0, f.c1 + .20 * K, (rnd() - .5) * .5, .15 * K, .95, amt, true); B16.smear(m, 0, f.c1 + .02 * K, (rnd() - .5) * .6, .10 * K, .7, amt * .6, true); }
    if (o.shoulder) { const s = o.shoulder; B16.smear(m, 0, f.n1 - .04 * K, s * 1.15, .055 * K, .9, amt, true); B16.smear(m, 0, f.c1 + .22 * K, s * 2.2, .16 * K, .7, amt * .85, true); }
    if (o.mouth) { B16.smear(m, 2, .035 * K, 0, .036 * K, .85, amt, false); B16.pour(m, 2, .012 * K, (rnd() - .5) * .5, 60 * amt, 1.4); B16.smear(m, 0, f.n2, 0, .05 * K, .9, amt * .8, false); B16.pour(m, 0, f.n1 - .03 * K, (rnd() - .5) * .8, 420 * amt, 2.2); }
    return true;
  }

  /* ---------- a blow: what flies off it, and on to whom ---------- */
  cbBlood = (old => function (e, F, zone, n) {
    if (!M.on) return old.apply(this, arguments); try {
      const h = e.def && e.def.h || 1.8, person = e === P || /^(villager|reeve|husk|wanderer)$/.test(e.type || ''), y = e.y + h * (zone === 'head' ? .9 : zone === 'leg' ? .32 : zone === 'gut' ? .57 : .72), r = person ? W16.by.get(W16.uidOf(e)) : null, w = r && r.w.length ? r.w[r.w.length - 1] : null, slash = w && (w.k === 'cut' || w.k === 'chop'), wet = r && r.w.length > 1, k = w && w.k === 'blunt' && !wet ? 0 : Math.min(26, n * (slash ? 5 : 3)), sx = -F[1], sz = F[0], sd = e.impactSide || (rnd() < .5 ? -1 : 1), src = person ? W16.uidOf(e) : null;
      for (let i = 0; i < k; i++) { const sp = (slash ? 1.4 + rnd() * 2.6 : .5 + rnd() * 1.9), a = slash ? sd : (rnd() - .5) * 1.6, b = slash ? .5 : .9; emit(e.x - F[0] * .14, y + (rnd() - .5) * .10, e.z - F[1] * .14, (sx * a + F[0] * b * (rnd() - .35)) * sp * .8 + (rnd() - .5) * .5, (.15 + rnd() * .8) * sp * .55, (sz * a + F[1] * b * (rnd() - .35)) * sp * .8 + (rnd() - .5) * .5, 2 + rnd() * rnd() * rnd() * 46, src); }
      if (!person) need = 2;
    } catch (er) { M.err = 'blow ' + (er && er.message); } })(cbBlood);
  let need = 0;
  /* a little comes back at whoever struck, once the blow has opened a wound: fine drops, no farther than about an arm's length. A clean first cut
     gives least, a chop or a blow into a place already wet gives most; half as much when the wound faces away from the striker */
  function back(e, w, att) {
    if (!M.on || !w || !att || att === e || att.x == null) return 0; let dx = att.x - e.x, dz = att.z - e.z; const d = Math.hypot(dx, dz); if (d < .2 || d > 2.7) return 0; dx /= d; dz /= d;
    const r = W16.by.get(W16.uidOf(e)), wet = r && r.w.length > 1, a = (e.yaw || 0) + w.th, face = Math.sin(a) * dx + Math.cos(a) * dz; if (w.k === 'blunt' && !wet) return 0;
    const h = e.def && e.def.h || 1.8, y = e.y + h * (w.z === 'head' ? .9 : w.z === 'leg' ? .32 : w.z === 'gut' ? .57 : .72), n = Math.round((w.k === 'chop' ? 12 : w.k === 'stab' ? 8 : 6) * (wet ? 1.6 : 1) * (face < -.2 ? .5 : 1)), src = W16.uidOf(e);
    for (let i = 0; i < n; i++) { const v = 2.2 + rnd() * 3; emit(e.x + dx * .27, y + (rnd() - .5) * .08, e.z + dz * .27, dx * v + (rnd() - .5) * 1.1, .5 + rnd() * 1.4, dz * v + (rnd() - .5) * 1.1, 1.5 + rnd() * 9, src); }
    return n;
  }

  /* ---------- the Pale at their meal, and a person eaten alive ---------- */
  function feeding(dt) {
    const F = typeof PALE_FEEDING !== 'undefined' ? PALE_FEEDING : null; if (F && F.active) {
      for (const [e, s] of F.active) { if (s.phase !== 'feeding' || s.portion || !e || (e.x - P.x) ** 2 + (e.z - P.z) ** 2 > 900) continue; const b = s.body || s.victim; if (!b) continue; const x = b.cx ?? b.x, z = b.cz ?? b.z, eu = W16.uidOf(e);
        if (s.victim && !s.w16) { s.w16 = 1; const d = Math.hypot(x - e.x, z - e.z) || 1, f = [(x - e.x) / d, (z - e.z) / d]; W16.add(s.victim, 'neck', f, 'bite', .95, { by: 'pale', side: .02 }); W16.add(s.victim, 'arm', f, 'bite', .7, { h: .7, by: 'pale' }); }
        /* a body is opened at the belly: torn, not cut, and it takes the marks of it */
        if (s.body && !s.w16) { s.w16 = 1; const cu = Number(b.bodyDNA63 && b.bodyDNA63.uid || b.bodySource63), f = { type: 'villager', asis16: true, x, z, yaw: 0, v: { name: '', age: b.bodyAge63 ?? 30, dna: b.bodyDNA63 } }; if (W16.uidOf(f) === cu) { const q = W16.of(cu); if (!q.dead) q.dead = b.dayDied ?? now16(); if (!q.w.some(w => w.by === 'pale')) for (let i = 0; i < 2; i++) { const w = W16.add(f, 'gut', [i ? .25 : -.2, 1], 'bite', 1, { by: 'pale', h: .10 + i * .13, side: i ? .03 : -.02 }); if (w) { w.L *= 1.9; w.W *= 3.2; } } } }
        if (s.victim && !s.victim.dead) s.victim.knT = Math.max(s.victim.knT || 0, .7); /* they are borne down, not left standing */
        s.b16 = (s.b16 || 0) - dt; if (s.b16 > 0) continue; s.b16 = .8; const old = s.body ? clamp(1 - Math.max(0, now16() - (b.dayDied ?? now16())) * .8, .06, 1) : 1, n = s.bn16 = (s.bn16 || 0) + 1;
        /* no heart, no spurt: a body only gives what lies pooled in it, dark and slow, and less each day */
        if (s.body) { const g = gy(x, z, b.y ?? e.y); land(x + (rnd() - .5) * .22, g, z + (rnd() - .5) * .22, 5200 * old * Math.max(.1, 1 - n / 14), 0, -1, 0, true); const cu = Number(b.bodyDNA63 && b.bodyDNA63.uid || b.bodySource63), cb = B16.bones.get(cu); if (cb && cb.D) { const m = B16.rec(cu, cb.D, true); if (m) { if (!m.B) m.B = cb.B; B16.pour(m, 0, m.o.s2 + .05 + rnd() * .1, (rnd() - .5) * .9, 900 * old, 3); } } }
        if (eu != null) red(eu, clamp(.25 + n * .09, 0, 1) * (.35 + .65 * old), { hands: 1, arms: n > 3, mouth: 1, front: n > 5 }); }
      /* its own flat discs and falling dots are blood here */
      for (const p of F.pools) if (p.amount > .002) { land(p.at[0], gy(p.at[0], p.at[2], p.at[1]), p.at[2], p.amount * 14000, 0, -1, 0, p.amount > .05); p.amount = .0004; }
      if (F.drops.length) { for (const d of F.drops) emit(d.p[0], d.p[1], d.p[2], d.v[0], d.v[1], d.v[2], 14 + rnd() * 30, null); F.drops.length = 0; }
    }
    const E = window.EAT16 && (EAT16.ST || EAT16.state || EAT16); if (E && E.on && E.e) { const v = E.e, d = Math.hypot(v.x - P.x, v.z - P.z) || 1; need = 2;
      if (E.bit && E.b16 !== v) { E.b16 = v; E.b16n = 0; E.b16t = 0; const f = [(v.x - P.x) / d, (v.z - P.z) / d]; W16.add(v, 'neck', f, 'bite', .95, { by: 'teeth' }); red(me(), .55, { hands: 1, mouth: 1 }); }
      if (E.bit) { E.b16t += dt; if (E.b16t > .7 && E.b16n < 16) { E.b16t = 0; E.b16n++; red(me(), clamp(.3 + E.b16n * .06, 0, 1), { hands: 1, arms: E.b16n > 2, mouth: 1, front: E.b16n > 3 }); } } }
  }
  /* ---------- carrying the hurt and the dead ---------- */
  function carrying(dt) {
    contact += dt; if (contact < 1.6) return; const T = contact; contact = 0; const d = typeof BODY63 !== 'undefined' && BODY63.carry; if (!d) { CA.u = null; return; } const u = Number(d.bodyDNA63 && d.bodyDNA63.uid || d.bodySource63), r = W16.by.get(u); if (!r || !r.w.length) return; if (CA.u !== u) { CA.u = u; CA.n = 0; } let b = 0; for (const w of r.w) b = Math.max(b, w.b); const age = r.dead ? now16() - r.dead : 0, k = clamp(b * (1.1 - age * 2.2), 0, 1); if (k < .05 || CA.n > 14) return; CA.n++; red(me(), k * .4, { hands: 1, arms: 1, front: CA.n > 1, shoulder: 1 }); if (rnd() < k * .8) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); emit(P.x - s * .28, P.y + 1.0, P.z - c * .28, 0, 0, 0, 18 + rnd() * 40, null); }
  }
  const CA = { u: null, n: 0 };

  /* ---------- once in a while: rain, water, days ---------- */
  let last16 = null;
  function slowTick() {
    const t = now16(), d = last16 == null ? 0 : clamp((t - last16) * 24, 0, 24), wx = typeof WX !== 'undefined' ? WX.r || 0 : 0; last16 = t; rain += d * wx;
    for (let i = LIST.length - 1; i >= 0; i--) { const s = LIST[i], age = t - s.t, w = s.in ? 0 : rain - s.w; if (age > LIFE[s.k] || age < -.5 || w > [5, 4, 3, 9, 14][s.k]) { kill(i); continue; } if (waterAt(s.x, s.y + .06, s.z) || s.k === SAND && age > .01 && (waterAt(s.x + .7, s.y + .25, s.z) || waterAt(s.x - .7, s.y + .25, s.z) || waterAt(s.x, s.y + .25, s.z + .7) || waterAt(s.x, s.y + .25, s.z - .7))) { s.w -= .4; s.in = 0; lay(i); } }
    for (const [u, m] of B16.by) { const b = B16.bones.get(u), self = u === me(), x = self ? P.x : b ? b.x : null, z = self ? P.z : b && b.z, y = self ? P.y : b && b.y; if (x == null || !self && performance.now() - b.t > 2500) continue; if (waterAt(x, y + .15, z)) { let top = y + .15; while (top < y + 2 && waterAt(x, top, z)) top += .25; const fresh = t - m.base < .15; B16.rinse(u, fresh ? .30 : .12, b && b.B && m.B ? top : undefined); } else if (wx > .3 && !roofed(x, y, z)) { m.rn = (m.rn || 0) + 1; if (m.rn > 6) { m.rn = 0; B16.rinse(u, .05 * wx); } } }
  }
  HH.on('hygiene:washed', function (ev) { try { if (!ev) return; const q = HYG107.WAYS[ev.way], k = q ? q.blood : 0; if (!k) return; let u = null; if (ev.who === hookId102(P)) u = me(); else for (const e of ents) if (e.v && hookId102(e) === ev.who) { u = W16.uidOf(e); break; } if (u != null) B16.rinse(u, k); } catch (e) { M.err = 'wash ' + (e && e.message); } }, { id: 'claudeA/bleed16:wash', owner: 'claudeA', order: 99460 });

  /* the drops that fall from hems and finger tips */
  B16.onDrip = (r, o, V) => emit(o[0], o[1], o[2], (rnd() - .5) * .05, -.05, (rnd() - .5) * .05, V, r.u);

  function step(dt) {
    const t0 = performance.now(); try {
      dt = Math.min(dt, .1) * (M.rate ?? 1); acc += dt; need = Math.max(0, need - dt); fly(dt); if (acc >= .045) { const d = acc; acc = 0; if (W16.by.size) bleed(d); else if (!live && need <= 0) B16.need(0); feeding(d); carrying(d); if (dirt) { dirtT += d; if (dirtT > .16) { dirtT = 0; dirt = false; for (let i = 0; i < LIST.length; i++) if (LIST[i].dirty) { const s = LIST[i]; s.dirty = 0; shape(s); lay(i); evidence(s); } } } }
      B16.tick(dt); slow += dt; if (slow > 1) { slow = 0; slowTick(); }
    } catch (e) { M.err = 'tick ' + (e && e.message) + String(e && e.stack || '').slice(0, 200); } M.ms = M.ms * .95 + (performance.now() - t0) * .05;
  }
  /* the game's own step gives the pace (slow motion, hit stop). Inside a scene of hers the main tick does not run (055zzzzp): then the clock does */
  let owed = 0, tickAt = -1e9, drawAt = 0;
  HH.on('tick:filter', function (r, dt) { if (dt > 0) { owed += dt; tickAt = performance.now(); } return r; }, { id: 'claudeA/bleed16:tick', owner: 'claudeA', order: 99461 });
  HH.on('render:before', function () { if (!M.on || !running) return; const t = performance.now(), d = t - tickAt < 400 ? owed : paused || inMenu || document.hidden ? 0 : Math.min(.1, (t - drawAt) / 1000); drawAt = t; owed = 0; if (M.given !== undefined) { /* a scene with a clock of its own says how much time went by (055zzzzzj) */ let g = Math.min(.4, M.given); M.given = 0; while (g > .001) { const h = Math.min(.1, g); step(h); g -= h; } return; } if (d > 0) step(d); }, { id: 'claudeA/bleed16:frame', owner: 'claudeA', order: 5 });
  let dirtT = 0;

  /* ---------- drawing the ground ---------- */
  const VS = `attribute vec3 aPos;attribute vec2 aQ;attribute vec4 aA;attribute vec4 aB;attribute float aC;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vQ;varying vec4 vA,vB;varying vec3 vW;varying float vD,vL;void main(){vQ=aQ;vA=aA;vB=aB;vL=aC;vW=aPos;vD=distance(aPos,uCam);gl_Position=vD>46.?vec4(2.,2.,2.,1.):uVP*vec4(aPos,1.);gl_Position.z-=.0009*gl_Position.w;}`;
  /* vA: kind (+10: drops, not a pool), seed, radius, stretch · vB: born, rain before, under a roof, how thick · vL: days it can be seen */
  const FS = `/*nolight116*/precision highp float;uniform vec3 uCam,uSunD,uLit,uSky;uniform float uKey,uNow,uRain,uPass,uShW,uShK;uniform sampler2D uShM,uSfR,uSfS,uSfT;uniform vec4 uPL[4],uPC[4];varying vec2 vQ;varying vec4 vA,vB;varying vec3 vW;varying float vD,vL;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float crI=0.;float cr(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=g+vec2(h(i+g),h(i+g+7.3))-f;float d=dot(o,o);if(d<a){b=a;a=d;crI=h(i+g+13.7);}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
void main(){float drops=step(9.5,vA.x),k=vA.x-10.*drops,sd=vA.y,R=vA.z,el=vA.w;vec2 w=vW.xz;float day=max(uNow-vB.x,0.),hr=day*24.,rn=max(uRain-vB.y,0.)*(1.-vB.z);
 bool soil=k<.5,grass=k>.5&&k<1.5,sand=k>1.5&&k<2.5,stone=k>2.5&&k<3.5,wood=k>3.5;
 /* the ground's own surface (055zzzzz), read where the ground reads it: how high in the grass, how deep in a pit */
 float hi=.5;if(grass)hi=texture2D(uSfT,w*.92+vec2(n(w*.21+3.),n(w*.21+29.))*.7).b;else if(soil||sand)hi=texture2D(uSfS,w*.41+.2).b;else if(stone)hi=texture2D(uSfR,w*.36).b;
 float g1=n(w*52.+sd),g2=n(w*130.),g3=n(w*340.),gr=g1*.45+g2*.33+g3*.22,m=0.,th=0.,rim=0.,halo=0.;
 if(drops<.5){float am=stone?.30:wood?.34:sand?.42:grass?.66:.52;vec2 q=vQ;if(wood)q.x+=(n(vec2(w.x*90.,w.y*4.))-.5)*.12;
  vec2 qw=q+(vec2(n(q*2.3+sd),n(q*2.3+sd+41.))-.5)*am*.8+(vec2(n(w*31.+sd),n(w*31.+sd+17.))-.5)*am*.22;
  float ed=n(qw*1.7+sd)*.5+n(qw*4.1+sd*1.7)*.28+n(w*47.+sd)*.22,r=length(qw)*(1.+(ed-.5)*am*1.3)+(gr-.5)*(stone?.05:grass?.34:sand?.16:.22),so=stone?.05:wood?.08:sand?.13:.17;m=1.-smoothstep(1.-so,1.02,r);halo=stone?0.:(1.-smoothstep(.86,1.24,r))*(1.-m);th=(1.-smoothstep(.15,.98,r))*vB.w;rim=smoothstep(.72,.93,r)*m;}
 else{float cl=7.+3.*h(vec2(sd,2.));vec2 q=vQ*vec2(1.,el);vec2 g=q*cl*(R/.16)+sd;vec2 id=floor(g);float den=clamp(vB.w*1.5,.10,1.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(float(i),float(j));float z=h(c+sd);if(z>den)continue;float s0=h(c+5.1);vec2 o=c+.5+(vec2(h(c+3.1),h(c+7.7))-.5)*.7,d=g-o;d.y/=mix(1.,el,.85);float rr=(.09+.32*s0*s0*s0)*(1.-.5*length((o-sd)/(cl*1.3)));float a=1.-smoothstep(rr*.80,rr,length(d)+(g2-.5)*(stone?.03:.12));m=max(m,a);rim=max(rim,a*smoothstep(rr*.5,rr*.9,length(d)));}m*=1.-smoothstep(.85,1.2,length(vQ));th=m*.20;}
 /* what the ground does with it */
 float soak=soil?1.-exp(-hr*(1.1+5.*drops)):grass?1.-exp(-hr*(.8+4.*drops)):sand?1.-exp(-hr*2.6):wood?1.-exp(-hr*.45):0.,film=th*(1.-soak),setS=1.-exp(-hr*(stone?.55:.9)/(.18+th*2.2)),wet=film*(1.-setS);
 float ag=.55*(1.-exp(-day*9.))+.45*(1.-exp(-day*.55)),den=m*(stone?1.9+2.3*th:wood?1.6+.9*th:sand?1.3+1.7*th:grass?1.5+2.6*th:1.5+2.3*th);
 den*=1.+rim*(stone?.75:wood?.4:.15)*smoothstep(.1,.8,hr)*(1.-soak*.7);                /* the rim dries first and ends darkest */
 den*=1.-(1.-smoothstep(.30,.62,gr))*(grass?.62:soil?.42:sand?.35:.12)*(1.-.6*wet);     /* it lies in the gaps of the ground */
 if(grass){float bl=smoothstep(.30,.60,hi),hit=smoothstep(.46,.60,n(w*vec2(9.,31.)+sd)*.5+n(w*vec2(27.,11.)+sd)*.5);den*=mix(1.15,.16+.55*hit*(1.-.5*soak),bl);}   /* it runs off the blades and lies between them; some blades keep it */
 else if(soil)den*=mix(1.25,.70,smoothstep(.3,.7,hi));else if(stone)den*=mix(1.35,.86,smoothstep(.25,.7,hi));
 /* what the ground has drunk only darkens it: its own grain still shows. Lying on top, it can be nearly black */
 float lim=mix(soil?1.25:grass?1.45:sand?1.35:wood?1.7:mix(2.5,1.55,ag),3.1,clamp(film*2.2,0.,1.))*(1.-.35*drops)*(.82+.36*gr);den=lim*(1.-exp(-den/lim))+halo*(.10+.22*soak)*(.6+.8*gr);
 /* thick blood cracks as it dries and comes away in flakes, the thin edge last; from sand and soil it breaks up */
 float ck=smoothstep(.35,1.9,day+th*.3)*smoothstep(.22,.62,th)*(stone||wood?1.:.55);if(ck>.02){vec2 wc=w*(stone?62.:44.)+vec2(n(w*23.),n(w*23.+9.))*1.6+sd;float c=cr(wc),gone=smoothstep(.30,1.05,day/vL*1.5)*.85;den*=1.-ck*(1.-smoothstep(.01,.09,c))*.75;den*=1.-(1.-smoothstep(gone-.16,gone+.05,crI))*step(.02,gone)*smoothstep(.02,.12,c+gone*.1)*(stone||wood?.72:.12);}
 float life=day/vL,go=smoothstep(.30,1.,life+(gr-.5)*.45);den*=1.-go;den*=1.-(stone||wood?.18:.42)*smoothstep(.05,.5,life+(gr-.5)*.35);   /* paler from the second day, in patches, long before it is gone */
 /* rain takes it from the high parts first; what sits in pits and grain stays longest */
 float wr=rn*(stone?.42:wood?.24:sand?1.1:.62);den*=1.-smoothstep(gr*1.15-.12+(stone||wood?(1.-gr)*1.1:.15),gr*1.15+.75+(stone||wood?(1.-gr)*1.6:.5),wr);
 den*=1.-smoothstep(30.,45.,vD);if(den<.012)discard;
 vec3 K=mix(vec3(.86,3.5,3.9),vec3(1.05,2.0,2.55),ag);if(soil||grass)K=mix(K,vec3(1.05,1.75,2.1),soak*(.35+.4*ag));
 if(uPass<.5){gl_FragColor=vec4(exp(-den*K),1.);return;}
 float shv=uShK>0.?texture2D(uShM,w*uShW).r*uShK:0.;vec3 L=uLit*(1.-shv*.55);
 vec3 c=mix(vec3(.027,.0013,.0010),vec3(.019,.0078,.0052),ag)*(1.-exp(-den*1.2))*(1.-soak*.65)*(1.+1.6*drops)*L;
 float gl=clamp(wet*2.6,0.,1.)*m,gw=.75*(1.-gl)*(1.-gl)+.05;vec3 V=normalize(uCam-vW),N=normalize(vec3((g2-.5)*gw+(n(w*21.+sd)-.5)*.16,1.,(g3-.5)*gw+(n(w*19.+9.)-.5)*.16));
 float sp=pow(max(dot(N,normalize(V+uSunD)),0.),mix(18.,240.,gl))*uKey*(1.-shv),fr=.025+.55*pow(1.-max(dot(N,V),0.),5.);
 c+=gl*(sp*vec3(1.,.95,.86)*.85+uSky*fr);if(sand)c+=m*(1.-ag*.5)*uLit*vec3(.012,.0016,.001)*(1.-soak*.5);
 /* fires, torches and lamps (031 has chosen the nearest): the wet film throws them back, and a thin one shows its red */
 for(int i=0;i<4;i++){float pr=uPL[i].w;if(pr<.01)break;vec3 l=uPL[i].xyz-vW;float r=length(l),a=clamp(1.-r/pr,0.,1.);if(a<=0.)continue;l/=max(r,.01);a*=a;vec3 pc=uPC[i].rgb*a;float hl=max(dot(N,normalize(V+l)),0.);
  c+=pc*gl*(pow(hl,mix(16.,130.,gl))*.95+pow(hl,14.)*.05)+pc*max(l.y,.12)*mix(vec3(.15,.008,.005),vec3(.085,.030,.018),ag)*(1.-exp(-den*.9))*exp(-den*.35)*(1.-soak*.6);}
 gl_FragColor=vec4(c,0.);}`;
  function ready() { if (GP) return; GP = mkProg(VS, FS); GB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GB); gl.bufferData(gl.ARRAY_BUFFER, GV.byteLength, gl.DYNAMIC_DRAW); lo = 0; hi = LIST.length - 1; }
  const LIT = new Float32Array(3); let dProg = null, dBuf = null, PL4 = null, PC4 = null, PL0 = null; const DV = new Float32Array(ND * 6 * 6), QX = [-1, 1, -1, 1, 1, -1], QY = [-1, -1, 1, -1, 1, 1];
  bloodDraw = function () {
    if (!M.on || !HU.frame) return; try {
      const F = HU.frame, sd = sunDir(), up = clamp((sd[1] - .02) * 6, 0, 1) * (1 - (typeof WX !== 'undefined' ? WX.r || 0 : 0) * .7), lv = Math.max(F.sk.lvl, 0), sc = F.sk.sc; for (let i = 0; i < 3; i++) LIT[i] = Math.max(sc[i] * lv, F.amb) * 1.1;
      if (LIST.length && !M.hush) { ready(); if (HH.bleed16base !== BASE) HH.bleed16base = BASE; const pr = GP; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, GB); if (hi >= lo) { hi = Math.min(hi, LIST.length - 1); if (hi >= lo) gl.bufferSubData(gl.ARRAY_BUFFER, lo * VPS * ST * 4, GV.subarray(lo * VPS * ST, (hi + 1) * VPS * ST)); lo = 1e9; hi = -1; }
        enableAttrs(pr.a.aPos, pr.a.aQ, pr.a.aA, pr.a.aB, pr.a.aC); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, ST * 4, 0); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, ST * 4, 12); gl.vertexAttribPointer(pr.a.aA, 4, gl.FLOAT, false, ST * 4, 20); gl.vertexAttribPointer(pr.a.aB, 4, gl.FLOAT, false, ST * 4, 36); gl.vertexAttribPointer(pr.a.aC, 1, gl.FLOAT, false, ST * 4, 52);
        gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3f(pr.u.uSunD, sd[0], sd[1], sd[2]); gl.uniform3f(pr.u.uLit, LIT[0], LIT[1], LIT[2]); gl.uniform3f(pr.u.uSky, sc[0] * lv, sc[1] * lv, sc[2] * lv); if (L116.pl && pr.u['uPL[0]']) { if (PL0 !== L116.pl) { PL0 = L116.pl; PL4 = L116.pl.subarray(0, 16); PC4 = L116.pc.subarray(0, 16); } gl.uniform4fv(pr.u['uPL[0]'], PL4); gl.uniform4fv(pr.u['uPC[0]'], PC4); } gl.uniform1f(pr.u.uKey, up); gl.uniform1f(pr.u.uNow, now16() - BASE); gl.uniform1f(pr.u.uRain, rain); const sk = typeof shadowK831 === 'function' ? shadowK831() : 0; gl.uniform1f(pr.u.uShK, sk || 0); gl.uniform1f(pr.u.uShW, 1 / SX); gl.uniform1i(pr.u.uShM, 1); if (typeof SURF16 !== 'undefined' && SURF16.ok) { surf16Bind(); surf16Units(pr); } if (sk) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SHD.tex); gl.activeTexture(gl.TEXTURE0); }
        gl.enable(gl.BLEND); gl.depthMask(false); const cu = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE); const N = LIST.length * VPS; gl.uniform1f(pr.u.uPass, 0); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.drawArrays(gl.TRIANGLES, 0, N); gl.uniform1f(pr.u.uPass, 1); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, N); gl.depthMask(true); gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (cu) gl.enable(gl.CULL_FACE); }
      if (live) air(sd, up, sc, lv);
      if (LIST.length || live) restoreProgE();
    } catch (e) { M.err = 'draw ' + String(e && e.message || e).slice(0, 400); }
  };
  /* a drop in the air is a short streak, as the eye and a camera see it */
  function air(sd, up, sc, lv) {
    if (!dProg) { dProg = mkProg(`attribute vec3 aPos;attribute vec3 aQ;uniform mat4 uVP;varying vec3 vQ;void main(){vQ=aQ;gl_Position=uVP*vec4(aPos,1.);}`, `/*nolight116*/precision highp float;uniform vec3 uLit;uniform float uKey;varying vec3 vQ;void main(){float r=length(vQ.xy*vec2(1.,1.));if(r>1.)discard;float t=1.-r*r;vec3 c=mix(vec3(.16,.006,.004),vec3(.055,.002,.0015),t);c*=uLit;c+=pow(max(1.-length(vQ.xy-vec2(-.32,.42))*1.9,0.),3.)*vec3(.9,.85,.8)*(.12+.5*uKey)*uLit;gl_FragColor=vec4(c,1.);}`); dBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferData(gl.ARRAY_BUFFER, DV.byteLength, gl.DYNAMIC_DRAW); }
    let o = 0; for (let i = 0; i < ND; i++) { const V = DVol[i]; if (!(V > 0)) continue; const j = i * 3, x = DX[j], y = DX[j + 1], z = DX[j + 2], cx = camEx - x, cy = camEy - y, cz = camEz - z, ds = Math.hypot(cx, cy, cz) || 1; if (ds > 26) continue; const dia = Math.cbrt(V * 1.91) * .001, vx = DVv[j], vy = DVv[j + 1], vz = DVv[j + 2], sp = Math.hypot(vx, vy, vz) || 1, L = dia * .5 + sp * .0065, W = Math.max(dia * .5, ds * .00055); let sx = cy * vz - cz * vy, sy = cz * vx - cx * vz, sz = cx * vy - cy * vx; const l = Math.hypot(sx, sy, sz) || 1; sx *= W / l; sy *= W / l; sz *= W / l; const ux = vx / sp * L, uy = vy / sp * L, uz = vz / sp * L; for (let k = 0; k < 6; k++) { DV[o++] = x + sx * QX[k] + ux * QY[k]; DV[o++] = y + sy * QX[k] + uy * QY[k]; DV[o++] = z + sz * QX[k] + uz * QY[k]; DV[o++] = QX[k]; DV[o++] = QY[k]; DV[o++] = V; } }
    if (!o) return; const pr = dProg; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, DV.subarray(0, o)); enableAttrs(pr.a.aPos, pr.a.aQ); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pr.a.aQ, 3, gl.FLOAT, false, 24, 12); let lr = LIT[0], lg = LIT[1], lb = LIT[2]; const Q4 = L116.pl, C4 = L116.pc; if (Q4) for (let i = 0; i < 4 && Q4[i * 4 + 3] > 0; i++) { const j = i * 4, a = clamp(1 - Math.hypot(Q4[j] - DV[0], Q4[j + 1] - DV[1], Q4[j + 2] - DV[2]) / Q4[j + 3], 0, 1), w = a * a * .9; lr += C4[j] * w; lg += C4[j + 1] * w; lb += C4[j + 2] * w; } gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uLit, lr, lg, lb); gl.uniform1f(pr.u.uKey, up); const cu = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, o / 6); if (cu) gl.enable(gl.CULL_FACE);
  }

  /* ---------- save ---------- */
  HH.on('extSave:filter', d => { try { if (LIST.length) d.stain16 = LIST.filter(s => !s.m16).sort((a, b) => b.V - a.V).slice(0, 260).map(s => [s.k, s.p, s.up, +s.x0.toFixed(2), +s.y.toFixed(2), +s.z0.toFixed(2), Math.round(s.V), +s.yaw.toFixed(2), +s.e.toFixed(2), +s.t.toFixed(3), s.in, +(rain - s.w).toFixed(2), s.sd, +s.sp.toFixed(2)]); } catch (_) {} return d; }, { id: 'claudeA/bleed16:save', owner: 'claudeA', order: 180344 });
  function reset() { LIST.length = 0; DVol.fill(0); live = 0; lo = 1e9; hi = -1; rain = 0; last16 = null; BASE = now16() - 30; M.stains = 0; CA.u = null; mine = null; ver++; }
  HH.on('extLoad:filter', (q, d) => { try { reset(); for (const a of d && d.stain16 || []) { if (LIST.length >= CAPS) break; const s = { k: a[0], p: a[1], up: a[2], x: a[3], y: a[4], z: a[5], x0: a[3], z0: a[5], V: a[6], yaw: a[7], e: a[8], t: a[9], in: a[10], w: -a[11], sd: a[12], sp: a[13], R: .1, d: 1, n: 1, dirty: 1, ev: 1 }; LIST.push(s); dirt = true; } M.stains = LIST.length; } catch (_) {} return q; }, { id: 'claudeA/bleed16:load', owner: 'claudeA', order: 180344 });
  HH.on('startGame:before', reset, { id: 'claudeA/bleed16:reset', owner: 'claudeA', order: 180344 });

  return { state: M, over, forget, clearAir: () => { DVol.fill(0); live = 0; }, step, pooled, list: LIST, land, emit, back, add, kill, red, vessel, VES, kindAt, NAME, fly, bleed, get stop() { return S16.stop; }, set stop(f) { S16.stop = f; }, get rain() { return rain; }, set rain(v) { rain = v; }, get ver() { return ver; }, get live() { return live; }, relay: () => { for (let i = 0; i < LIST.length; i++) { shape(LIST[i]); lay(i); } } };
})();
window.BLEED16 = BLEED16;
/* ===================== [BLEED 16] END ===================== */
