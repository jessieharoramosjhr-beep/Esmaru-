/* ===================== [YARD BOOK 16] BEGIN · owner claude1 · HH.yardBook16 · ?yardbook=off =====================
   What the islanders have round their houses, in the Build Book, each to be set down by itself. Jessie, 1 Jan 2027, "Yes" to: "The spring, the work places, the heaps by the doors, the seats round a fire and the animal pens are not in the book one by one.
   Do you want those in the build book too?"

   page      Village Services: the spring, beside the well. Work: ten work places of the Originals. Camp & Town: a stone seat, the leader's seat, a goat pen, the heap by a door
   pictures  photographs of the things themselves, taken in the game's own studio (game/book/yard), not boxes
   they are  the same things that stand in Lisuna's village: made, lit, trodden round and solid by the same code (HH.work16, HH.seats16, HH.pen16, HH.heap16, HH.spring16). Nothing is made twice
     spring  is a well to everything that asks for one: one drinks, washes and fills a jug at it, and the houses round it have water. Not in the sand by the sea [G: what comes out there is salt], and not beside another spring
     pen     a goro, one ring of thirteen pieces laid at once, the gap towards who lays it. A goat that is inside stays inside. Taken down it gives back half its stones
     seat    turns to a fire that burns within five metres, as the seats of a tagoror do; one sits on it. The leader's is the higher one with a stone to lean on and a goatskin
     quern   grinds: barley to gofio, dried faya berries to creces gofio
     people  an Original of the neighbourhood who has no work place of their own comes to work at one that is free, by day, as the others do at theirs
   Research: docs/research/WORK-PLACES.md, YARDS.md, SPRINGS.md, each with what is known and what is ours. Test: tests/yard-book.cjs
   Frame rules: nothing in a frame. Who works where is looked at every six seconds, the goats when they think.
   Saved: d.yard16 = { s: springs [x, z, turn], p: pens [x, z, way of the gap] }; the rest are props as ever. A save without it loads. */
HH.yardBook16 = (() => {
  const M = { on: !/[?&]yardbook=off/.test(location.search), err: null, pens: [], springs: new Map(), work: new Map() }, K = HH.work16, SEAT = HH.seats16 && HH.seats16.parts; if (!M.on || !K || !K.kinds || typeof bbSections113 !== 'function') { M.on = false; return M; }
  const { sin, cos, atan2, hypot, floor, round, abs, PI } = Math, TW = PI * 2, bad = (w, e) => { if (!M.err) M.err = w + ' ' + String(e && e.stack || e).slice(0, 400); }, turnOf = a => atan2(sin(a), cos(a)), rnd = K.tool.rnd;

  /* ---------- 1. what there is: [id, name, what it is, what it costs, its outline while one aims] ---------- */
  const S0 = [.6, .6, .6], b = (x, y, z, w, h, d) => bx(x, y, z, w, h, d, S0);
  const WORK = [
    ['quern81', 'Hand quern', 'A slab of basalt and a beach stone that two hands push to and fro. Toasted barley becomes gofio on it, and so do dried faya berries.', { cobble: 4 }, [b(0, 0, 0, .55, .16, .8), b(0, .16, .1, .2, .08, .34)]],
    ['hide81', 'Hide frame', 'A goatskin laced with thongs into a frame of poles, flesh side out, to be scraped. A pot of water with pine bark stands by: that is what tans it.', { stick: 6, rope: 1, pelt2_72: 1 }, [b(-.55, 0, .3, .07, 1.5, .07), b(.55, 0, .3, .07, 1.5, .07), b(0, .3, .3, .95, 1.05, .05)]],
    ['rush81', 'Rush mat', 'A mat half woven, rolled up at the finished end, with two bundles of rush beside it, one green and one dry.', { fiber: 8 }, [b(0, 0, 0, .9, .05, 1.1), b(-.7, 0, .2, .2, .16, .8)]],
    ['pots81', 'Potter’s place', 'Pots coiled by hand from dark clay with sand in it, without a wheel, and beach stones to smooth them. Set out on a mat to dry.', { dirt: 4, fiber: 3 }, [b(0, 0, 0, .9, .04, .9), b(-.25, .04, -.2, .26, .3, .26), b(.25, .04, -.1, .26, .22, .26)]],
    ['mud81', 'Clay pit', 'Wet clay trodden with straw, for pots and for the earth of a roof. A heap of dug clay and a digging stick stand in it.', { dirt: 6, stick: 1 }, [b(0, 0, 0, 1.1, .08, 1.1), b(.3, .08, -.3, .5, .25, .5)]],
    ['net81', 'Net on stakes', 'A net of rush cord over a pole on two forked sticks, small pierced stones along its foot. Part of it is torn and waits to be mended.', { stick: 4, rope: 4 }, [b(-.75, 0, 0, .06, 1.2, .06), b(.75, 0, 0, .06, 1.2, .06), b(0, .2, 0, 1.4, .95, .05)]],
    ['carve81', 'Carving block', 'A low block of pine with a staff lying over it, half white and half in its bark, among shavings and sharp stones.', { log: 1, stick: 2 }, [b(0, 0, 0, .55, .42, .55), b(0, .42, 0, 1.2, .05, .06)]],
    ['stones81', 'Stones for a wall', 'Field stones carried together, the big ones beneath.', { cobble: 6 }, [b(0, 0, 0, .9, .3, .8), b(0, .3, 0, .5, .2, .45)]],
    ['fieldwall81', 'Wall being built', 'A dry stone wall with two faces and small stones wedged between them, one end finished, the other stepping down to its first course.', { cobble: 8 }, [b(0, 0, 0, 1.3, .7, .5)]],
    ['smoke81', 'Herb bowl', 'A clay bowl on three stones with dry leaves glowing in it. Its smoke keeps a doorway clean.', { dirt: 1, fiber: 2 }, [b(0, 0, 0, .34, .2, .34)]]];
  const HOUSE = [
    ['seat16', 'Stone seat', 'A flat stone on two others, knee high. It turns to a fire close by. Set several in a ring and you have a tagoror, where people meet and talk.', { cobble: 6 }, [b(0, 0, 0, .68, .36, .44)]],
    ['seathigh16', 'Leader’s seat', 'The highest stone of the ring, with one behind it to lean on and a goatskin over it. Who leads sits here, the others by rank to both sides.', { cobble: 12, pelt2_72: 1 }, [b(0, 0, 0, .8, .5, .5), b(0, .3, -.32, .7, .6, .18)]],
    ['goro16', 'Goat pen', 'A goro: a ring of dry stone five metres across, two faces with flat stones on top, and one gap that is shut at night with a branch of thorn. A goat that is inside stays inside.', { cobble: 40 }, null],
    ['heap81', 'Heap by the door', 'What a house throws out: ash and charcoal, limpet shells, split bones, a broken pot. It lies round the corner from a door, out of the wind, and crunches under a foot.', {}, [b(-.06, 0, 0, 1.6, .1, 1.1)]]];
  const WATER = [['spring16', 'Spring', 'Water that comes out of the rock, under a ledge, into a pool one can walk into. To drink, to wash, to fill a jug; homes within 16 blocks have water from it. The Originals call it elaveesa, the water’s door.', { cobble: 20 }, [b(0, 0, .1, 2, .1, 1.9), b(0, 0, -1.1, 3.6, .9, .5)]]];
  const ALL = new Map([...WORK, ...HOUSE, ...WATER].map(q => [q[0], q])); M.all = ALL;
  const GORO = []; for (let i = 0; i < 15; i++) { const a = .42 + .2 + i / 14 * (TW - 1.24); GORO.push([sin(a) * 2.42, .44, cos(a) * 2.42, a]); }

  const isl = (id, w, d, h, o) => { if (PROP_TYPES[id]) return PROP_TYPES[id]; const t = defP(id, id, 'Island', w, d, h, Object.assign({ cost: {} }, o), []), i = PROP_LIST.indexOf(t); if (i >= 0) PROP_LIST.splice(i, 1); ROUND81[id] = () => {}; return t; };
  isl('seat16', 1, 1, 1, { block: true }); isl('seathigh16', 1, 1, 1, { block: true }); isl('goro16', 1, 1, 1, { block: false }); isl('heap81', 1, 1, 1, { block: false }); isl('spring16', 2, 2, 3, { block: true, svc: PROP_TYPES.well.svc });
  for (const [id, label, desc, cost] of ALL.values()) { const t = PROP_TYPES[id]; if (t) Object.assign(t, { label, desc, cost }); }

  /* ---------- 2. a single seat ---------- */
  const qs = new Map(), seatOf = p => { let q = qs.get(p.id); if (q && q.tid === p.tid) return q; const lead = p.tid === 'seathigh16', i = lead ? 3 : [0, 1, 2, 4, 5, 6][(p.id * 7 + p.x * 3 + p.z) % 6]; q = { tid: p.tid, i, x: 0, z: 0, a: 0, h: lead ? .50 : .345 + rnd(i, 9, 71) * .07, w: lead ? .80 : .62 + rnd(i, 11, 71) * .16, d: lead ? .50 : .42 + rnd(i, 13, 71) * .06, skin: lead, back: lead }; qs.set(p.id, q); return q; }; M.seatOf = seatOf;
  const one = g => seatOf(g.of);
  if (SEAT) for (const id of ['seat16', 'seathigh16']) K.kinds[id] = { far: 60, bare: [[0, 0, .6], [0, .62, .5]], lies: [], build(s, g, sd, fine) { const q = one(g); SEAT.stones(s, g, sd, q); fine(); SEAT.small(s, g, sd, q); }, solid(g) { const L = []; SEAT.hard(g, one(g), L); return L; } };
  if (typeof SIT129_SEATS === 'object') { const at = p => { const y = HH.rooted16 ? HH.rooted16.at(p.cx, p.cz) : NaN; return (y === y ? y : p.y) + seatOf(p).h + (p.tid === 'seathigh16' ? .03 : 0); }; SIT129_SEATS.seat16 = { top: .37, back: false, face: PI, at }; SIT129_SEATS.seathigh16 = { top: .5, back: true, face: PI, at }; }
  const fireBy = (x, z) => { let f = null, d = 5; for (const p of props) if (p.t && p.t.emit > 0 && p.tid !== 'torch' && !ALL.has(p.tid) && (p.t.warm || /fire|hearth/.test(p.tid))) { const e = hypot(p.cx - x, p.cz - z); if (e < d && e > .6) { d = e; f = p; } } return f; }; M.fireBy = fireBy;

  /* ---------- 3. where a pen and a spring may be ---------- */
  function ringAt(x, z, ga) { const g0 = groundY(x, z), L = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const r = hypot(i, j), X = x + i, Z = z + j; if (r > 2.95) continue; if (X < 2 || Z < 2 || X > SX - 3 || Z > SZ - 3) return null; const g = groundY(X, Z), on = get(X, g + 1, Z); if (g < SEA + 1 || abs(g - g0) > 1 || roadG[X + Z * SX] || lotAt[X + Z * SX] || on !== AIR && !(B[on] && B[on].bush) || pcell.has(IDX(X, g + 1, Z))) return null; if (r >= 1.9 && abs(turnOf(atan2(i, j) - ga)) > .42) L.push([X, g, Z]); } return L.length > 9 ? L : null; }
  function noSpring(x, z) { const X = floor(x), Z = floor(z), g = groundY(X, Z); if (g < SEA + 2 || world[IDX(X, g, Z)] === SAND) return 'Only salt water comes up here. Farther from the sea.'; for (const p of props) if (p.tid === 'well' && hypot(p.cx - x, p.cz - z) < 9) return 'There is water here already.'; return null; }
  const ask = { x: NaN, z: NaN, r: -1, v: -1, no: null };   /* while one aims it is asked every picture: once for each place */
  { const was = canPlaceProp; canPlaceProp = function (t, x, y, z, rot) { const r = was.apply(this, arguments); if (r || !t) return r; if (t.id === 'goro16') { if (ask.x !== x || ask.z !== z || ask.r !== rot || ask.v !== worldVer) { ask.x = x; ask.z = z; ask.r = rot; ask.v = worldVer; ask.no = ringAt(x, z, rot * PI / 2) ? null : 'No room for the ring: it wants six steps of even land with nothing on it'; } return ask.no; } if (t.id === 'spring16') return noSpring(x + 1, z + 1); return r; }; }

  /* ---------- 4. set down ---------- */
  const key = (x, z) => x + ',' + z, hand = (x, z) => ((x * 37 + z * 91) % 17 / 17 - .5) * .24;   /* nobody sets a stone to the line */
  M.springOf = p => { const a = M.springs.get(key(p.x, p.z)); return a === undefined ? null : a; };
  function layPen(x, z, ga) { const L = ringAt(x, z, ga); if (!L) return null; const q = { x: x + .5, z: z + .5, r: 2.4, ga, n16: 0 }; M.pens.push(q); let p = null; for (const [X, g, Z] of L) { if (get(X, g + 1, Z) !== AIR) setBlock(X, g + 1, Z, AIR); p = was(X, g, Z) || p; } function was(X, g, Z) { return canPlaceProp(PROP_TYPES.wattle82, X, g + 1, Z, 0) === null ? add('wattle82', X, g + 1, Z, 0, {}) : null; } K.again(); return p; }
  const add = addProp; addProp = function (id, x, y, z, rot, extra) {
    try { if (id === 'goro16') return layPen(x, z, (rot & 3) * PI / 2); if (id === 'spring16') { M.springs.set(key(x, z), (rot & 3) * PI / 2); return add.call(this, 'well', x, y, z, rot, extra); } } catch (e) { bad('set', e); return null; }
    const p = add.apply(this, arguments); if (p && laying && ALL.has(id)) { const f = id.startsWith('seat') ? fireBy(p.cx, p.cz) : null; p.visualYaw1 = f ? atan2(f.cx - p.cx, f.cz - p.cz) : (rot & 3) * PI / 2 + hand(x, z); if (id === 'pots81' && HH.loose16 && HH.loose16.potter) HH.loose16.potter(p); K.again(); } return p; };
  /* only what a hand lays down turns a little: what the village or a save sets stands as it did */
  let laying = false; { const was = gpPlace; gpPlace = function () { laying = gp.on && gp.kind === 'prop'; try { return was.apply(this, arguments); } finally { laying = false; } }; }
  const penOf = p => { if (!p || p.tid !== 'wattle82') return null; for (const q of M.pens) if (hypot(p.x + .5 - q.x, p.z + .5 - q.z) < 3.2) return q; return null; }; M.penOf = penOf;
  function takePen(q) { for (const p of props.slice()) if (penOf(p) === q) removeProp(p, false); const i = M.pens.indexOf(q); if (i >= 0) M.pens.splice(i, 1); if (!isCreative()) giveItem('cobble', 20, true); sfx.place && sfx.place(); K.again(); toast('yard', 'The pen is taken down.', 1800); }
  { const was = removeProp; removeProp = function (p) { const s = p && p.tid === 'well' && M.springOf(p) !== null; const q = penOf(p), r = was.apply(this, arguments); if (p && p.tid === 'pots81' && HH.loose16 && HH.loose16.potter) HH.loose16.potter(p, true); if (s) M.springs.delete(key(p.x, p.z)); if (q && !props.some(o => penOf(o) === q)) { const i = M.pens.indexOf(q); if (i >= 0) M.pens.splice(i, 1); } return r; }; }

  /* ---------- 5. in the book ---------- */
  const item = q => ({ key: 'r:' + q[0], t: PROP_TYPES[q[0]] });
  { const was = bbSections113; bbSections113 = function (tab) { const r = was.apply(this, arguments); if (tab === 'work') return r.concat({ title: 'Work places of the Originals', items: WORK.map(item) }); if (tab === 'town') return r.concat({ title: 'Round an island house', items: HOUSE.map(item) }); if (tab === 'svc' && r[0]) { const i = r[0].items.findIndex(o => o.key === 'r:well'); r[0].items.splice(i + 1, 0, ...WATER.map(item)); } return r; }; }
  { const was = bbSketch113; bbSketch113 = function (k) { const id = typeof k === 'string' && k.startsWith('r:') ? k.slice(2) : ''; return ALL.has(id) ? 'book/yard/' + id + '.jpg' : was.apply(this, arguments); }; }
  { const was = bbGo113; bbGo113 = function (it) { const r = was.apply(this, arguments); if (it && it.t && ALL.has(it.t.id) && gp.on) gp.rot = round(P.yaw / (PI / 2)) & 3; /* its front to who sets it down */ return r; }; }
  /* the outline while one aims: what it takes up, in the one green or red of the book */
  { const was = drawGhostProp; drawGhostProp = function (t, x, y, z, rot, ok) { const q = t && ALL.get(t.id); if (!q) return was.apply(this, arguments); if (q[4]) return was.call(this, { w: t.w, d: t.d, parts: q[4] }, x, y, z, rot, ok); const a0 = rot * PI / 2, col = ok ? [.55, .95, .6] : [.95, .4, .35]; gl.uniform1f(progE.u.uEmit, 1); for (const [px, py, pz, a] of GORO) { const c = cos(a0), s = sin(a0); setTRS(tA, x + .5 + c * px + s * pz, y + py, z + .5 - s * px + c * pz, a + a0, .98, .88, .5); gl.uniformMatrix4fv(progE.u.uModel, false, tA); gl.uniform4f(progE.u.uColor, col[0], col[1], col[2], .62); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6); } }; }

  /* ---------- 6. what one does at them ---------- */
  const grind = (from, n, to, m, say) => startAct({ name: say, icon: '', sit: true, dur: 7, end: () => { if (haveAny(from) < n && !isCreative()) return; if (!isCreative()) takeItem(from, n); giveItem(to, m); toast('yard', to === 'bread' ? 'Gofio, still warm from the stone.' : 'Creces gofio, dark and sweet.', 2200); } });
  HH.on('actionsFor:filter', o => { try { const p = tgt && !tgt.none && tgt.prop; if (!Array.isArray(o) || !p || bmOn || IN.on || tgtEnt) return o;
    if (p.tid === 'seat16' || p.tid === 'seathigh16') o.unshift({ n: 'Sit', ic: '', fn: () => startAct({ name: 'Sitting', icon: '', sit: true, fill: { energy: 1.2, fun: .3 } }) });
    else if (p.tid === 'quern81' && !(typeof owner837 === 'function' && owner837(p))) { if (haveAny('wheat') >= 3) o.unshift({ n: 'Grind barley to gofio', ic: '', fn: () => grind('wheat', 3, 'bread', 2, 'Grinding barley on the quern') }); if (ITEMS.crecegofio16 && haveAny('creces16') >= 2) o.unshift({ n: 'Grind dried faya berries', ic: '', fn: () => grind('creces16', 2, 'crecegofio16', 2, 'Grinding berries on the quern') }); }
    else { const q = penOf(p); if (q) o.push({ n: 'Take the pen down', ic: '', fn: () => takePen(q) }); } } catch (e) { bad('actions', e); } return o; }, { id: 'claude1/yardBook16:actions', owner: 'claude1', order: 30440 });

  /* ---------- 7. a goat inside stays inside; people come to work ---------- */
  { const was = brain72; brain72 = function (e, dt) { if (e && e.type === 'goat72' && M.pens.length && !e.penHome82 && !e.herd81 && !(e.hurt > 0) && !e.hold72 && !(e.pet111 && e.pet111.follow)) for (let i = 0; i < M.pens.length; i++) { const q = M.pens[i], d = hypot(e.x - q.x, e.z - q.z); if (d > q.r - .2) continue; e.dirx = e.dirz = e.wantSp = 0; if (d > q.r - .8) { steer(e, q.x, q.z, .9, dt); return; } e.stT = (e.stT || 0) - dt; if (e.stT <= 0) { e.stT = 2 + Math.random() * 4; const a = Math.random() * TW; e.wx = Math.random() < .5 ? cos(a) : 0; e.wz = e.wx ? sin(a) : 0; e.graze72 = Math.random() < .5 ? 3 : 0; } if (e.graze72 > 0) e.graze72 -= dt; if (e.wx || e.wz) steer(e, e.x + e.wx, e.z + e.wz, .5, dt); return; } return was.apply(this, arguments); }; }
  const TASK = { quern81: 'quern', pots81: 'pots', hide81: 'hide', mud81: 'mud', net81: 'net', rush81: 'rush', carve81: 'carve', smoke81: 'smoke' };
  { const was = islWorkSpot81; let next = 0; const share = () => { M.work.clear(); const own = new Set(); for (const h of VALE63.structures || []) for (const k in h && h.work81 || {}) { own.add(h.work81[k].prop); own.add(h.work81[k].wall); } try { for (const k in LV9.spots) own.add(LV9.spots[k].prop); } catch (_) {}
      const free = props.filter(p => p.t && TASK[p.tid] && !own.has(p.id)); if (!free.length) return; const who = villagers().filter(e => !e.dead && e.v.native63 && !e.v.captive && !e.v.job && !(e.v.sick > 0) && (e.v.age ?? 30) >= 14 && !was(e));
      for (const p of free) { let b = null, d = 45; for (const e of who) { const h = propById(e.v.home), q = hypot((h ? h.cx : e.x) - p.cx, (h ? h.cz : e.z) - p.cz); if (q < d && !M.work.has(e.v.name)) { d = q; b = e; } } if (!b) continue; const a = p._wk16 ? p._wk16.a : p.visualYaw1 ?? p.rot * PI / 2, x = p.cx + sin(a) * 1.05, z = p.cz + cos(a) * 1.05, y = groundY(floor(x), floor(z)) + 1; if (!standOK(floor(x), y, floor(z))) continue; M.work.set(b.v.name, { x, z, y, fx: p.cx, fz: p.cz, task: TASK[p.tid], prop: p.id }); } };
    islWorkSpot81 = function (e) { const s = was.apply(this, arguments); if (s || !running) return s; const t = performance.now(); if (t > next) { next = t + 6000; try { share(); } catch (x) { bad('work', x); } } const q = e && e.v && M.work.get(e.v.name); return q && propById(q.prop) ? q : s; }; M.share = share; }

  /* ---------- 8. saves ---------- */
  HH.on('extSave:filter', d => { if (M.pens.length || M.springs.size) d.yard16 = { s: [...M.springs].map(([k, a]) => [...k.split(',').map(Number), +a.toFixed(3)]), p: M.pens.map(q => [floor(q.x), floor(q.z), +q.ga.toFixed(3)]) }; return d; }, { id: 'claude1/yardBook16:save', owner: 'claude1', order: 99477 });
  const num = (q, n) => Array.isArray(q) && q.length === n && q.every(Number.isFinite);
  HH.on('extLoad:filter', (r, d) => { const q = d && d.yard16; M.springs.clear(); M.pens = []; M.work.clear(); qs.clear(); if (q) { for (const a of q.s || []) if (num(a, 3)) M.springs.set(key(a[0], a[1]), a[2]); for (const a of q.p || []) if (num(a, 3)) M.pens.push({ x: a[0] + .5, z: a[1] + .5, r: 2.4, ga: a[2], n16: 0 }); } worldVer++; K.again(); return r; }, { id: 'claude1/yardBook16:load', owner: 'claude1', order: 99477 });
  HH.on('startGame:before', () => { M.springs.clear(); M.pens = []; M.work.clear(); qs.clear(); }, { id: 'claude1/yardBook16:new', owner: 'claude1', order: 1196 });
  return M;
})();
/* ===================== [YARD BOOK 16] END ===================== */
