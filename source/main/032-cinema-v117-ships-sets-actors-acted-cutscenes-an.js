/* ===================== [CINEMA v117] SHIPS, SETS, ACTORS, ACTED CUTSCENES AND CINEMA MODE END ===================== */

/* ===================== [ISLANDWEAR v117] BEGIN · ISLAND DRESS FROM THE CONCEPT SHEET, CLOTH AND HAIR IN THE AIR (owner claudeB, solo pass) =====================
   Jessie, 25 Nov 2026: each pass had watered the islanders' dress down; take it back to the concept sheet (the fifteen in front,
   side and back views) and build all of it. Clothes are hand drawn, flowing, move with the body and the air, go around the
   bodies with nothing passing through, and are lit by the v116 light model plus their own cloth lighting.

   1. Dress per person (ISW117.looks): what each of the fifteen wears on the concept sheet, translated into the island's own
      materials (goatskin, rush, palm, fur; no wool, linen, cotton or metal). Under-layers that hug the body (wrap tops, chest
      bands, one-shoulder straps, sashes, sandals) are skinned surface garments; everything that hangs (skirts in one or two
      tiers, tamarcos, fur capes, diagonal shawls, belt ties, long hair) is real cloth.
   2. Cloth physics: verlet cloth pinned to the bones (skirts to the hips, tamarcos and shawls to the chest, hair to the head).
      Distance, shear and bend constraints, tethers so nothing over-stretches, air drag on every particle (the cloth catches the
      wind and trails behind when the wearer walks or runs), friction where it rests on the body.
   3. Nothing passes through: the collision body is measured from each person's own MakeHuman mesh (every bone's verts are
      sliced along the bone and binned by angle, so hips, buttocks, bust, shoulders, arms, legs, head and hair are their real
      shape) and follows the live pose. Layers collide with the layers under them (a tamarco over an over-skirt over a skirt),
      with the ground, and with walls, rocks and other solid blocks around them.
   4. Air: one wind field for the island (weather, the hour, gusts that travel across the vale, eddies). Cloth and hair both
      read it; the old hair and hem sway (windVec, hBreeze) now come from the same air, so a gust moves hair and hems together.
   5. (24 Dec 2026: the pen lines and hatching are gone; relief, folds and shade take their place.) A cloth shader of its own: rush plait, palm strips, suede goatskin with sewn panels, incised lines and stitched
      leather strips, painted soot and ochre zigzag bands and diamonds, mends, sun-bleach, hem dirt, frayed and knotted fringe,
      ragged hems, layered fur tufts (two shell layers), hair strands with two highlights, ink edges and hatching in the shade.
   6. Light: the program is patched by light116 like every world shader (sun or moon key, the shadow map, sky fill, ground
      bounce, fire and torch light), and adds cloth light: soft wrap, light through thin rush and palm when the sun is behind,
      a suede and fur sheen, fold and contact occlusion from the simulation, a warm hem glow by firelight. Capes and skirts cast
      into the v116 shadow map.
   Settings (all default on): S.cloth117, S.wind117, S.hair117. Performance quality: 2 iterations, no fur shells, physics within 18 m.
   API: HH.islandWear117 = { looks, wind(x,y,z), stat(), penetration(uid), reset(uid) }. */

/* ---------- 0. small math ---------- */
const ISW117 = { on: true, looks: null, prof: new Map(), st: new Map(), frame: 0, prog: null, stat: { people: 0, particles: 0, ms: 0, draws: 0, pushes: 0 }, shadowQ: [] };
function isw117Inv(a, o) {
  const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6],
    b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return false; d = 1 / d;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return true;
}
const isw117H = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- 1. the air ---------- */
const AIR117 = { dir: 0.9, dirT: 0, base: 1.6, t: 0 };
function air117Tick(dt) {
  const w = typeof WX !== 'undefined' && WX ? WX : {}, storm = w.kind === 'storm' ? 1 : 0, rain = Math.min(1, w.r || 0), fog = Math.min(1, w.fog || 0);
  let hr = 12; try { hr = gameHour(); } catch (_) {}
  /* trade winds pick up through the afternoon and drop at night; rain brings wind, fog comes with still air */
  const day = .75 + .45 * Math.max(0, Math.sin((hr - 9) / 12 * Math.PI));
  const want = (1.5 * day + rain * 2.6 + storm * 5.2) * (1 - fog * .55);
  AIR117.base += (want - AIR117.base) * Math.min(1, dt * .08);
  AIR117.t += dt; AIR117.dir += (Math.sin(AIR117.t * .013) * .25 + Math.sin(AIR117.t * .051) * .08) * dt * .2;
}
/* wind at a point, metres per second: the mean flow, gusts that travel downwind across the vale, and a small eddy */
function wind117(x, y, z, out) {
  out = out || [0, 0, 0];
  if (S.wind117 === false || (typeof IN !== 'undefined' && IN.on)) { out[0] = out[1] = out[2] = 0; return out; }
  const t = AIR117.t, c = Math.cos(AIR117.dir), s = Math.sin(AIR117.dir), along = x * c + z * s, across = -x * s + z * c;
  const g1 = Math.sin(along * .21 - t * 1.7 + Math.sin(across * .13 + t * .2) * 1.6), g2 = Math.sin(along * .53 - t * 3.1 + across * .31), g3 = Math.sin(t * .37 + across * .05);
  const gust = Math.max(.25, 1 + .42 * g1 + .18 * g2 + .22 * g3);
  const cs = typeof C117 !== 'undefined' ? C117.stage : null, base = AIR117.base + (cs && cs.rain ? cs.rain * 2.6 : 0) + (cs && cs.wind ? +cs.wind || 0 : 0);
  const sp = base * gust, ed = .22 * base;
  const ex = Math.sin(y * 1.9 + t * 2.3 + z * .7) * ed, ez = Math.cos(x * 1.3 - t * 1.9 + y * 1.1) * ed;
  out[0] = c * sp + ex; out[1] = Math.sin(t * 1.1 + x * .4 + z * .3) * ed * .45; out[2] = s * sp + ez; return out;
}
/* the hair and hem sway already in the game (lifeOpts springs, the shader breeze) now read the same air */
windVec = HH.host('windVec', windVec, 'windVec#islandwear117');
HH.on('windVec:filter', function (r, t) { if (S.wind117 === false) return r;
  const w = wind117(typeof camEx !== 'undefined' ? camEx : 0, 1.2, typeof camEz !== 'undefined' ? camEz : 0), k = .0105;
  return [Math.max(-.12, Math.min(.12, w[0] * k)), Math.max(-.12, Math.min(.12, w[2] * k))]; }, { id: 'windVec@islandwear117', owner: 'claudeB', stage: 'windVec#islandwear117' });
hBreeze = HH.host('hBreeze', hBreeze, 'hBreeze#islandwear117');
HH.on('hBreeze:filter', function (r, t, o) { if (S.wind117 === false || !r) return r;
  const w = wind117(typeof camEx !== 'undefined' ? camEx : 0, 1.2, typeof camEz !== 'undefined' ? camEz : 0), k = S.reduce ? .0035 : .007;
  r[0] += w[0] * k; r[2] += w[2] * k; return r; }, { id: 'hBreeze@islandwear117', owner: 'claudeB', stage: 'hBreeze#islandwear117' });

/* ---------- 2. who wears what: the concept sheet ---------- */
const ISW117_C = { pale: [.70, .61, .46], bleach: [.78, .70, .55], sand: [.63, .51, .36], tan: [.55, .42, .28], hide: [.50, .36, .24], brown: [.40, .28, .18],
  dark: [.27, .19, .13], ink: [.13, .09, .06], soot: [.10, .08, .07], ochre: [.55, .21, .11], furT: [.60, .47, .31], furD: [.33, .24, .16], rush: [.62, .52, .34], palm: [.67, .56, .34], bone: [.86, .81, .69], clay: [.47, .29, .19],
  /* v118 the mixed dress: brocade reds, gold thread, linen, tanned leather */ red: [.5, .1, .08], wine: [.34, .07, .07], rust: [.56, .2, .1], gold: [.8, .62, .3], brass: [.64, .47, .22], cream: [.94, .91, .83], linen: [.8, .74, .6], leather: [.38, .24, .13], leatherD: [.22, .13, .07], hideT: [.7, .58, .4],
  /* v118 the mainland peoples (Claude A's swatches, hex to 0..1): Ndasaro strip cotton, Talowe bands and bronze, Hirombe fibre and bark */
  ndIndigo: [.122, .165, .333], ndNight: [.078, .106, .227], ndCotton: [.91, .871, .784], ndCream: [.949, .918, .859], ndLeather: [.478, .29, .165], copper: [.71, .396, .227],
  taRed: [.604, .231, .165], taIndigo: [.149, .188, .369], taCream: [.929, .886, .769], raffia: [.784, .659, .416], bronze: [.655, .51, .184], kaolin: [.949, .937, .902],
  hiPalm: [.761, .627, .376], hiBand: [.353, .243, .133], bark: [.612, .478, .333], straw: [.851, .769, .557], ochreR: [.627, .275, .173], shellW: [.937, .91, .855],
  wool: [.69, .64, .55], woolD: [.5, .46, .39], bigBrown: [.38, .27, .18], bigBlue: [.2, .24, .34], doublet: [.17, .13, .11], iron: [.24, .24, .25] };
/* skirt / over: hanging tiers. cape: tamarco (sewn goatskin, incised), shag (fur), or plait (painted palm-fibre mat).
   shawl: a patterned wrap from the left shoulder across the chest to the right side. len: waist, hip, thigh, knee, calf, ankle. */
/* 24 Dec 2026. Jessie: "historically they didn't actually cover up that much until after colonization ... reflect that without
   showing nudity", and "Use what we already have as well too I don't want it do be copying them either". So each person keeps the pieces
   and the small things they already had here; the concept sheet only guides weight and shape (a wide sash, torn hems, a full
   cape); and people go lighter: bare shoulders and waists, shorter skirts, the cape or shawl put on when it is cold, wet or
   late (isw117Warm). Women's chests, everyone's hips, and anyone under 18 are always covered. docs/CLOTHING.md
   skirt: dip = cut higher in front, panel = a second hide wrapped over it. cape: half = two animals, point = longer behind. */
ISW117.looks = {
  'Willa Reed': { isl: 1, top: 'cross', topC: 'pale', topEdge: 'brown', belt: 'dark', pin: 1, beads: 'bone',
    skirt: { len: 'knee', mat: 'hide', c0: 'pale', c1: 'sand', ragged: 1, fringe: .1, tatter: .1, flare: .05, panel: { at: .64, w: .17, len: .84, c: 'brown' } },
    cape: { kind: 'tamarco', len: 'knee', c0: 'tan', c1: 'brown', c2: 'ink', c3: 'furT', pat: 'diamond', half: 1, fringe: .16, tatter: .09, open: .62, seams: 7, slant: .04 } },
  'Aulinai': { isl: 1, top: 'shift', topC: 'dark', topEdge: 'tan', belt: 'brown', beads: 'shell', cord: 1,
    skirt: { len: 'knee', mat: 'rush', c0: 'tan', c1: 'brown', ragged: 1, fringe: .22, tatter: .18, flare: .05 } },
  'Toma Fen': { isl: 1, top: 'strap', topC: 'tan', topEdge: 'dark', belt: 'dark', cuff: 1, beads: 'clay', pad: 1,
    skirt: { len: 'short', mat: 'hide', c0: 'dark', c1: 'brown', ragged: 1, fringe: .06, tatter: .14, flare: .04, panel: { at: .36, w: .1, len: .94, c: 'brown' } } },
  'Nessa Clay': { isl: 1, top: 'band', topC: 'dark', topEdge: 'ink', straps: 1, belt: 'dark', pouch: 1, beads: 'clay', scraper: 1,
    skirt: { len: 'knee', mat: 'rush', c0: 'pale', c1: 'sand', ragged: 1, fringe: .2, tatter: .12, flare: .05 },
    over: { len: 'above', mat: 'hide', c0: 'brown', c1: 'dark', ragged: 1, fringe: .06, tatter: .14, split: 1.6 } },
  'Ivo Reed': { isl: 1, top: 'bare', belt: 'dark', beads: 'bone',
    skirt: { len: 'short', mat: 'palm', c0: 'brown', c1: 'dark', ragged: 1, fringe: .1, tatter: .12, flare: .04 },
    cape: { kind: 'shag', len: 'thigh', c0: 'sand', c1: 'tan', c2: 'brown', c3: 'tan', fringe: .26, tatter: .08, open: 1.05, slant: .13 } },
  'Amara Vale': { isl: 1, top: 'band', topC: 'sand', topEdge: 'dark', belt: 'dark', pouch: 1, beads: 'shell',
    skirt: { len: 'knee', mat: 'rush', c0: 'sand', c1: 'brown', ragged: 1, fringe: .22, tatter: .12, flare: .05, dip: .12, dipAt: .35 },
    over: { len: .36, mat: 'palm', c0: 'tan', c1: 'brown', ragged: 1, fringe: .26, tatter: .1, split: 1.2 },
    shawl: { len: .4, mat: 'plait', c0: 'sand', c1: 'tan', c2: 'soot', pat: 'zig', fringe: .16, tatter: .08 } },
  'Soren Moss': { isl: 1, top: 'bare', belt: 'brown', beads: 'bone', smoke: 1, pouch: 1,
    skirt: { len: 'short', mat: 'hide', c0: 'brown', c1: 'dark', ragged: 1, fringe: .06, tatter: .12, flare: .04 },
    cape: { kind: 'shag', len: 'hip', c0: 'furT', c1: 'furD', c2: 'dark', c3: 'furD', fringe: .2, tatter: .1, open: .85 } },
  'Lina Fen': { isl: 1, top: 'halter', topC: 'pale', topEdge: 'brown', belt: 'brown', rope: 1, pouch: 2, herbs: 1, beads: 'bone',
    skirt: { len: 'knee', mat: 'rush', c0: 'pale', c1: 'sand', ragged: 1, fringe: .24, tatter: .16, flare: .04, border: 1 } },
  'Dara Wren': { isl: 1, top: 'cross', topC: 'sand', topEdge: 'brown', belt: 'dark', beads: 'shell', knot: 1,
    skirt: { len: 'short', mat: 'hide', c0: 'brown', c1: 'dark', ragged: 1, fringe: .07, tatter: .12, flare: .04 },
    cape: { kind: 'tamarco', len: 'thigh', c0: 'sand', c1: 'tan', c2: 'dark', c3: 'furT', pat: 'strips', fringe: .05, tatter: .1, open: 1.05, seams: 6, point: .16 } },
  'Oren Clay': { isl: 1, top: 'bare', belt: 'dark', sashH: .17, beads: 'clay',
    skirt: { len: 'short', mat: 'hide', c0: 'dark', c1: 'brown', ragged: 1, fringe: .07, tatter: .12, flare: .04, panel: { at: .5, w: .12, len: .84, c: 'sand' } },
    cape: { kind: 'shag', len: 'thigh', c0: 'furT', c1: 'tan', c2: 'furD', c3: 'furD', fringe: .2, tatter: .09, open: .8, mend: 1, slant: .07 } },
  'Mira Vale': { isl: 1, top: 'band', topC: 'dark', topEdge: 'ink', straps: 1, belt: 'tan', thong: 'dark', beads: 'shell', pouch: 1,
    skirt: { len: 'knee', mat: 'rush', c0: 'tan', c1: 'brown', ragged: 1, fringe: .2, tatter: .1, flare: .05, border: 1 },
    over: { len: 'above', mat: 'plait', c0: 'sand', c1: 'tan', c2: 'soot', pat: 'zig', ragged: 1, fringe: .14, tatter: .08, split: 1.3 },
    shawl: { len: .4, mat: 'plait', c0: 'sand', c1: 'tan', c2: 'soot', pat: 'zig', fringe: .14, tatter: .06 } },
  'Tobin Moss': { isl: 1, top: 'strap', topC: 'brown', topEdge: 'ink', belt: 'dark', cord: 1, beads: 'clay', pad: 1,
    skirt: { len: 'short', mat: 'hide', c0: 'brown', c1: 'dark', ragged: 1, fringe: .07, tatter: .14, flare: .04, panel: { at: .78, w: .07, len: 1.1, c: 'dark' } } },
  'Sela Reed': { isl: 1, top: 'shift', topC: 'bleach', topEdge: 'tan', sleeves: 1, belt: 'tan', thong: 'brown', pouch: 1, beads: 'shell',
    skirt: { len: 'knee', mat: 'rush', c0: 'bleach', c1: 'sand', ragged: 1, fringe: .2, tatter: .14, flare: .05, dip: .08 } },
  'Kellan Fen': { isl: 1, top: 'bare', belt: 'brown', tally: 1, beads: 'bone',
    skirt: { len: 'short', mat: 'palm', c0: 'dark', c1: 'tan', ragged: 1, fringe: .1, tatter: .12, flare: .04 },
    cape: { kind: 'plait', len: 'thigh', c0: 'tan', c1: 'sand', c2: 'soot', c3: 'brown', pat: 'zigv', fringe: .16, tatter: .08, open: .8, point: .1 } },
  'Asha Wren': { isl: 1, top: 'halter', topC: 'pale', topEdge: 'brown', belt: 'brown', beads: 'shell', collar: 1, pouch: 2,
    skirt: { len: 'knee', mat: 'rush', c0: 'pale', c1: 'tan', ragged: 1, fringe: .22, tatter: .12, flare: .05 },
    shawl: { len: .38, mat: 'plait', c0: 'tan', c1: 'sand', c2: 'soot', pat: 'zig', fringe: .16, tatter: .08 } },
  'Bram Vale': { isl: 1, top: 'bare', belt: 'dark', beads: 'clay', strapClasp: 1,
    skirt: { len: 'short', mat: 'hide', c0: 'brown', c1: 'dark', ragged: 1, fringe: .07, tatter: .12, flare: .04, panel: { at: .5, w: .09, len: .9, c: 'tan' } },
    cape: { kind: 'shag', len: 'thigh', c0: 'furT', c1: 'tan', c2: 'soot', c3: 'furD', pat: 'diamond', fringe: .22, tatter: .09, open: .85 } }
};
/* the cape and the shawl are for the cold: on below about 18 C (sooner for the old), in rain, and from dusk. Decided when a person comes
   into view, or far off, so nobody's cape appears while you look at them. Without the island's weather (the lab) all is worn. */
const ISW117_AIR = new Map(), ISW117_LIGHT = new WeakMap();
function isw117Warm(dn, look, dist, x, z) {
  const L = look.L; if (!L.isl || !(L.cape || L.shawl)) return look;
  const uid = Number(dn.uid), now = performance.now(); let a = ISW117_AIR.get(uid); if (!a) { a = { on: true, seen: -1e9 }; ISW117_AIR.set(uid, a); if (ISW117_AIR.size > 400) ISW117_AIR.delete(ISW117_AIR.keys().next().value); }
  if (now - a.seen > 5000 || dist > 26 && now - (a.t || 0) > 5000) { a.t = now; a.on = true;
    try { if (typeof WEB16 !== 'undefined' && !(typeof CHARLAB !== 'undefined' && CHARLAB.on)) { const hr = gameHour(), i = WEB16.ci(x, z), wet = typeof WX !== 'undefined' && WX ? WX.r || 0 : 0;
      a.temp = WEB16.tempAt(i); a.on = a.temp < 18 + (look.age >= 60 ? 3 : 0) + (isw117H(uid * 7.7) - .5) * 2 + 3.5 * Math.max(0, Math.min(1, hr < 12 ? (8 - hr) / 1.5 : (hr - 17.5) / 3)) || wet > .2; } } catch (_) {} }
  a.seen = now; if (ISW117.capes ?? a.on) return look; /* ISW117.capes: true or false holds it for a test or a scene */
  let q = ISW117_LIGHT.get(L); if (!q) { q = Object.assign({}, L); delete q.cape; delete q.shawl; ISW117_LIGHT.set(L, q); }
  look.L = q; look.key += ':warm'; return look; /* isw117LookOf hands out a fresh one each call */
}
/* island-born children, the player once taught, anyone else in island dress: a look from their role, sex and uid */
function isw117Generic(dn, role, fem, kid, age) {
  const u = Number(dn.uid) || 7, h = k => isw117H(u * 13.7 + k), pick = (A, k) => A[Math.floor(h(k) * A.length) % A.length];
  const young = kid || (age != null && age < 18); /* anyone under 18: covered from shoulder to knee */
  const sk = { ragged: 1, len: young || fem ? 'knee' : 'short', mat: pick(['rush', 'hide', 'rush', 'palm'], 1), c0: pick(['pale', 'sand', 'tan', 'brown', 'dark'], 2), c1: pick(['tan', 'brown', 'dark'], 3), tier: 0, fringe: .09 + h(6) * .1, tatter: .09 + h(7) * .07, flare: .045 };
  const L = { isl: 1, straps: h(17) < .5 ? 1 : 0, top: young ? 'shift' : fem ? pick(['cross', 'band', 'halter'], 8) : pick(['bare', 'strap', 'bare'], 9), topC: pick(['pale', 'sand', 'brown', 'dark'], 10), topEdge: 'dark', belt: pick(['dark', 'brown', 'tan'], 11), beads: pick(['clay', 'bone', 'shell'], 12), skirt: sk };
  if (!kid && (role === 'herder' || h(13) < .3)) L.cape = { kind: role === 'herder' ? 'shag' : pick(['tamarco', 'shag'], 14), len: role === 'herder' ? 'knee' : 'thigh', c0: pick(['furT', 'sand', 'tan'], 15), c1: 'tan', c2: 'dark', c3: 'furD', pat: 'strips', fringe: .16, tatter: .09, open: .9, seams: 6, point: h(18) * .12, slant: h(19) * .08 };
  else if (!kid && fem && h(16) < .45) L.shawl = { len: .32, mat: 'plait', c0: 'sand', c1: 'tan', c2: 'soot', pat: 'zig', fringe: .12 };
  return L;
}
/* The rule that no outfit table can break (Jessie, 24 Dec 2026: "without showing nudity"): a woman's chest is always covered, and anyone
   under 18 is covered from shoulder to knee. Checked on every look; tests/keilan-dress.cjs goes through the whole cast. */
const ISW117_OPEN = new Set(['bare', 'strap']), ISW117_GROWN = new Set(['bare', 'strap', 'band', 'cross', 'halter']), ISW117_DECENT = new WeakMap();
function isw117Decent(L, fem, age) {
  const top = L.top || 'bare', young = age < 18, need = young && ISW117_GROWN.has(top) ? 'shift' : fem && ISW117_OPEN.has(top) ? 'cross' : null, low = young && L.skirt && (L.skirt.len === 'short' || L.skirt.len === 'above' || L.skirt.len === 'thigh');
  if (!need && !low) return L; const k = (need || top) + (low ? 1 : 0); let m = ISW117_DECENT.get(L); if (!m) ISW117_DECENT.set(L, m = {});
  return m[k] || (m[k] = Object.assign({}, L, { top: need || top, topC: need === 'cross' ? 'sand' : L.topC || 'tan', topEdge: L.topEdge || 'dark' }, low ? { skirt: Object.assign({}, L.skirt, { len: 'knee' }) } : null));
}
function isw117LookOf(dn, age) {
  if (!dn || S.cloth117 === false) return null;
  const MM = isw118MainParse(dn);
  /* Meiskeila: all three hearths in one. The Castilian cut of the mixed dress (laced chemise or shirt, brocade bodice or vest), their
     mainland side's cloth as the skirt (women) or a wrapped cloth over the breeches (men), a head-wrap, bead strings and that people's
     metal, and island hide kept in the torn shawl or cape; Hirombe-side girls swap the macrame fringe for palm fibre */
  if (MM && MM.st === 'meiskeila') { const a = Number(age ?? 30), kid = a < 13, fem = (dn.frame ?? .5) < .5, CL = ISW118_CLOTH[MM.origin] || ISW118_CLOTH.ndasaro, L = isw118MixLook(dn, fem, kid, a), cm = CL.mat === 'palm' ? 'strip' : CL.mat;
    Object.assign(L, { meis: 1, O: MM.origin, M: MM, headwrap: fem && !kid ? (MM.origin === 'talowe' ? 'tieT' : 'tallN') : null });
    if (fem) { L.skirt = { len: kid ? 'calf' : 'ankle', mat: cm, c0: CL.mat === 'palm' ? 'ndCotton' : CL.c0, c1: CL.mat === 'palm' ? 'hiBand' : CL.c1, c2: CL.c2, c3: CL.c3, tier: 0, fringe: .03, tatter: .04, flare: .07 }; if (MM.origin === 'hirombe') L.net = { len: kid ? 'thigh' : 'knee', mat: 'palm', c0: 'hiPalm', c1: 'hiBand', c2: 'hiBand', c3: 'hiPalm', tier: .55, fringe: .4, tatter: .1, flare: .06 }; }
    else L.over = { len: 'thigh', mat: cm, c0: CL.mat === 'palm' ? 'ndCotton' : CL.c0, c1: CL.mat === 'palm' ? 'hiBand' : CL.c1, c2: CL.c2, c3: CL.c3, fringe: .03, tatter: .05, flare: .04, split: 1 };
    return { L, name: null, kid, fem, age: a, mix: 1, key: 's' + dn.uid + (kid ? ':k' : '') + ':' + dn.main118 }; }
  if (MM && MM.st !== 'mixmain' && MM.st !== 'forest') { const a = Number(age ?? 30), kid = a < 13, fem = (dn.frame ?? .5) < .5; const L = isw118MainLook(dn, MM, fem, kid, a); if (L) return { L, name: null, kid, fem, age: a, main: 1, key: 'n' + dn.uid + (kid ? ':k' : '') + ':' + dn.main118 }; }
  if (dn.mix118) { const a = Number(age ?? 30), kid = a < 13, fem = (dn.frame ?? .5) < .5; return { L: isw118MixLook(dn, fem, kid, a), name: null, kid, fem, age: a, mix: 1, key: 'm' + dn.uid + (kid ? ':k' : '') + ':' + (dn.mix118 | 0) }; }
  let piece = null; try { piece = typeof dressContext83 === 'function' ? dressContext83(dn) : null; } catch (_) {}
  if (piece && piece.route !== 'taught') return null;
  let island = false; try { island = originalWearPerson(dn); } catch (_) {}
  if (MM && MM.st === 'forest') { const a = Number(age ?? 30), kid = a < 13, fem = (dn.frame ?? .5) < .5, CL = ISW118_CLOTH[MM.origin] || ISW118_CLOTH.ndasaro;
    const L = Object.assign({}, isw117Generic(dn, 'walker', fem, kid, a), { forest: 1, O: MM.origin, M: MM, headwrap: fem && !kid ? (MM.origin === 'talowe' ? 'tieT' : 'tallN') : null, beads: 'shell', mbeads: 1 });
    if (!kid || isw117H(Number(dn.uid) * 3.1) < .5) L.over = { len: fem ? 'knee' : 'thigh', mat: CL.mat, c0: CL.c0, c1: CL.c1, c2: CL.c2, c3: CL.c3, fringe: MM.origin === 'hirombe' ? .3 : .03, tatter: .06, flare: .05, split: 1 };
    return { L, name: null, kid, fem, age: a, key: 'f' + dn.uid + (kid ? ':k' : '') + ':' + dn.main118 }; }
  if (!island && !piece) return null;
  const name = dn.storyWear16 || dn.hhLabName || (typeof originalWearName === 'function' ? originalWearName(dn) : null);
  const a = Number(dn.hhOriginalAge || age || 30), kid = (age ?? a) < 13, fem = (dn.frame ?? .5) < .5;
  const L = !kid && name && ISW117.looks[name] ? ISW117.looks[name] : isw117Generic(dn, dn.hhOriginalRole || 'walker', fem, kid, a);
  return { L: isw117Decent(L, fem, a), name: name || null, kid, fem, age: a, key: (name || 'g' + dn.uid) + (kid ? ':k' : '') };
}

/* ---------- 3. the body as measured: per-bone slices from the person's own mesh ---------- */
const ISW117_BONES = [0, 11, 12, 1, 13, 14, 2, 16, 17, 3, 4, 5, 6, 18, 20, 19, 21, 7, 8, 9, 10, 22, 24];
const ISW117_CORE = new Set([0, 11, 12, 1, 13, 14, 2, 16, 17, 7, 8, 9, 10, 22, 24]), ISW117_ARMS = new Set([3, 4, 5, 6, 18, 20, 19, 21]);
const ISW117_POUCH = [.231, .161, .102];
function isw117Slices(pts, NA, step, minNS, maxNS) {
  let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < pts.length; i += 3) { const y = pts[i]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (!(y1 > y0)) return null;
  const NS = Math.max(minNS, Math.min(maxNS, Math.round((y1 - y0) / step) + 1)), dy = (y1 - y0) / Math.max(1, NS - 1);
  const bx0 = new Float32Array(NS).fill(1e9), bx1 = new Float32Array(NS).fill(-1e9), bz0 = new Float32Array(NS).fill(1e9), bz1 = new Float32Array(NS).fill(-1e9);
  for (let i = 0; i < pts.length; i += 3) { const s = Math.min(NS - 1, Math.max(0, Math.round((pts[i + 1] - y0) / dy))), x = pts[i], z = pts[i + 2]; if (x < bx0[s]) bx0[s] = x; if (x > bx1[s]) bx1[s] = x; if (z < bz0[s]) bz0[s] = z; if (z > bz1[s]) bz1[s] = z; }
  const cx = new Float32Array(NS), cz = new Float32Array(NS); let lastX = 0, lastZ = 0, found = false;
  for (let s = 0; s < NS; s++) { if (bx1[s] > -1e8) { cx[s] = (bx0[s] + bx1[s]) / 2; cz[s] = (bz0[s] + bz1[s]) / 2; lastX = cx[s]; lastZ = cz[s]; found = true; } else { cx[s] = lastX; cz[s] = lastZ; } }
  if (!found) return null;
  for (let s = NS - 1; s >= 0; s--) if (!(bx1[s] > -1e8) && s + 1 < NS) { cx[s] = cx[s + 1]; cz[s] = cz[s + 1]; }
  const r = new Float32Array(NS * NA); const TAU = 6.283185;
  for (let i = 0; i < pts.length; i += 3) { const yy = (pts[i + 1] - y0) / dy, s0 = Math.floor(yy), f = yy - s0;
    for (const s of [s0, s0 + 1]) { if (s < 0 || s >= NS) continue; if (s === s0 + 1 && f < .25) continue; if (s === s0 && f > .75) continue;
      const dx = pts[i] - cx[s], dz = pts[i + 2] - cz[s], d = Math.hypot(dx, dz); let a = Math.atan2(dz, dx) / TAU; if (a < 0) a += 1; const k = Math.floor(a * NA) % NA, o = s * NA + k; if (d > r[o]) r[o] = d; } }
  /* empty sectors: from their neighbours, so a slice never has a hole the cloth could fall into */
  let rmax = 0;
  for (let s = 0; s < NS; s++) { let mx = 0; for (let k = 0; k < NA; k++) mx = Math.max(mx, r[s * NA + k]); if (mx <= 0) continue;
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < NA; k++) { const o = s * NA + k; if (r[o] > 0) continue; const a = r[s * NA + (k + NA - 1) % NA], b = r[s * NA + (k + 1) % NA]; r[o] = Math.max(a, b) * .96; }
    for (let k = 0; k < NA; k++) { const o = s * NA + k; if (r[o] <= 0) r[o] = mx * .7; } rmax = Math.max(rmax, mx); }
  for (let s = 0; s < NS; s++) { let any = false; for (let k = 0; k < NA; k++) if (r[s * NA + k] > 0) { any = true; break; }
    if (!any) { const t = s > 0 ? s - 1 : s + 1; if (t >= 0 && t < NS) for (let k = 0; k < NA; k++) r[s * NA + k] = r[t * NA + k]; } }
  /* the convex fill of each slice: radial max between neighbouring sectors, so a sector that only caught the edge of a curve still covers it */
  const tmp = new Float32Array(NA);
  for (let s = 0; s < NS; s++) { for (let k = 0; k < NA; k++) tmp[k] = Math.max(r[s * NA + k], (r[s * NA + (k + 1) % NA] + r[s * NA + (k + NA - 1) % NA]) * .5 * Math.cos(Math.PI / NA)); for (let k = 0; k < NA; k++) r[s * NA + k] = tmp[k]; }
  let mx = 0, mz = 0; for (let s = 0; s < NS; s++) { mx += cx[s]; mz += cz[s]; }
  return { y0, y1, dy, NS, NA, cx, cz, r, rmax, ymid: (y0 + y1) / 2, cmx: mx / NS, cmz: mz / NS, half: (y1 - y0) / 2 };
}
/* radius of a slice set at a height and angle (bilinear between slices and sectors) */
function isw117Rad(P, y, ang) {
  const yy = Math.max(0, Math.min(P.NS - 1, (y - P.y0) / P.dy)), s0 = Math.min(P.NS - 2, Math.floor(yy)), fy = P.NS < 2 ? 0 : yy - Math.max(0, s0), s = Math.max(0, s0);
  let a = ang / 6.283185; a -= Math.floor(a); const ak = a * P.NA - .5, k0 = Math.floor(ak), fa = ak - k0, NA = P.NA, ka = ((k0 % NA) + NA) % NA, kb = (ka + 1) % NA;
  const r0 = P.r[s * NA + ka] * (1 - fa) + P.r[s * NA + kb] * fa; if (P.NS < 2) return r0;
  const s1 = Math.min(P.NS - 1, s + 1), r1 = P.r[s1 * NA + ka] * (1 - fa) + P.r[s1 * NA + kb] * fa; return r0 * (1 - fy) + r1 * fy;
}
function isw117Center(P, y) { const yy = Math.max(0, Math.min(P.NS - 1, (y - P.y0) / P.dy)), s = Math.min(P.NS - 2, Math.floor(yy)); if (P.NS < 2 || s < 0) return [P.cx[0], P.cz[0]]; const f = yy - s; return [P.cx[s] * (1 - f) + P.cx[s + 1] * f, P.cz[s] * (1 - f) + P.cz[s + 1] * f]; }
function isw117Profile(r, dn) {
  if (!r || r.stride !== 16 || !r.v || !r.D) return;
  const V = r.v, n = r.n, D = r.D, O = rig97Origins(D), K = D.H / 1.75;
  const per = new Map(), core = [], full = [];
  for (let i = 0; i < n; i++) { const o = i * 16, b0 = Math.floor(V[o + 9] + .02), w2 = V[o + 11], b2 = Math.round(V[o + 10]);
    /* skin that bends with two bones rides the one carrying most of its weight (its position in that bone's space) */
    const sec = w2 > .5 && b2 !== b0 && b2 >= 0 && b2 < 56, b = sec ? b2 : b0;
    if (Math.abs(V[o + 6] - ISW117_POUCH[0]) < .002 && Math.abs(V[o + 7] - ISW117_POUCH[1]) < .002 && Math.abs(V[o + 8] - ISW117_POUCH[2]) < .002) continue;
    const x = V[o] + (sec ? V[o + 13] : 0), y = V[o + 1] + (sec ? V[o + 14] : 0), z = V[o + 2] + (sec ? V[o + 15] : 0); let L = per.get(b); if (!L) per.set(b, L = []); L.push(x, y, z);
    const Ob = O[b] || O[0], mx = x + Ob[0], my = y + Ob[1], mz = z + Ob[2];
    if (ISW117_CORE.has(b)) { core.push(mx, my, mz); full.push(mx, my, mz); } else if (ISW117_ARMS.has(b) && b !== 19 && b !== 21) full.push(mx, my, mz); }
  const bones = new Map();
  for (const b of ISW117_BONES) { const L = per.get(b); if (!L || L.length < 30) continue; const P = isw117Slices(L, b === 0 || b === 1 || b === 11 || b === 12 || b === 2 ? 20 : 12, .028 * K, 3, 16); if (P) bones.set(b, P); }
  const coreP = isw117Slices(core, 32, .02 * K, 8, 96), fullP = isw117Slices(full, 32, .02 * K, 8, 96);
  if (!coreP || !fullP) return;
  const list = [...bones].map(([b, Pp]) => ({ b, P: Pp })), k0 = Math.max(0, list.findIndex(e => e.b === 0));
  ISW117.prof.set(Number(dn.uid), { bones, list, k0, core: coreP, full: fullP, O, K, D, made: performance.now(), sig: n });
  const st = ISW117.st.get(Number(dn.uid)); if (st) st.dirty = true;
}
HH.on('buildHuman:filter', function (r, dn, age, ok) { try { if (dn && isw117LookOf(dn, age)) isw117Profile(r, dn); } catch (err) { try { console.warn('islandwear117 profile', err); } catch (_) {} } return r; }, { id: 'buildHuman@islandwear117', owner: 'claudeB', order: 900000 });

/* ---------- 4. building a piece of cloth ---------- */
function isw117LenY(name, P) {
  const O = P.O, D = P.D, K = P.K, knee = O[8][1], ank = O[22][1], hip = O[0][1];
  return ({ waist: hip + .1 * K, hip: hip - .07 * K, thigh: hip - D.thigh * .5, above: knee + .06 * K, short: knee + .15 * K, knee: knee - .04 * K, calf: knee - (knee - ank) * .55, ankle: ank + .07 * K })[name] ?? (typeof name === 'number' ? name : knee);
}
/* rest shapes are made in model space (the rest pose), then pinned rows go into their bone's own space */
function isw117MakePiece(kind, spec, P, opt) {
  const K = P.K, O = P.O, TAU = 6.283185;
  const pc = { kind, spec, closed: false, C: 0, R: 0, pinB: 0, margin: .016 * K, layer: opt.layer || 0, mat: spec.mat || (kind === 'cape' ? (spec.kind === 'shag' ? 'fur' : spec.kind === 'plait' ? 'plait' : 'hide') : 'rush') };
  let rest = null;
  const zc = P.core.cmz;
  /* the radius a hanging column must keep from the body's axis at height y: the widest the body gets at or above y down to that row */
  const hang = (prof, y0, y1, th, extra) => { let m = 0; for (let k = 0; k <= 8; k++) { const y = y1 + (y0 - y1) * k / 8; m = Math.max(m, isw117RadDir(prof, y, th)); } return m + extra; };
  if (kind === 'skirt' || kind === 'over') {
    const C = opt.C || 24, R = opt.R || 9; pc.closed = true; pc.C = C; pc.R = R; pc.pinB = 0; pc.margin = (kind === 'over' ? .02 : .015) * K;
    const yTop = O[0][1] + .07 * K, yHem0 = isw117LenY(spec.len, P); rest = new Float32Array(C * R * 3);
    /* a front split leaves a gap at the front (th = pi); otherwise the wrap closes */
    const gap = spec.split ? (spec.split > 1 ? spec.split : .55) : 0; if (gap) { pc.closed = false; }
    const sd = (Number(P.sig) % 97) * .13 + (kind === 'over' ? 5 : 0);
    for (let a = 0; a < C; a++) { const th = gap ? (Math.PI + gap / 2) + (TAU - gap) * a / (C - 1) : a / C * TAU;
      /* the hem is uneven: longer at the back and where the wrap overlaps, a little ragged column to column */
      const yHem = yHem0 - ((spec.ragged ? .034 : .025) * Math.cos(th) + (spec.ragged ? .05 : .02) * (isw117H(a + sd) - .5) + .015 * Math.sin(th * 2 + sd) - (spec.dip || 0) * Math.pow(Math.max(0, -Math.cos(th + (spec.dipAt || 0))), 3) - (spec.slant || 0) * Math.sin(th)) * K;
      for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yTop + (yHem - yTop) * f;
        /* more cloth than body: alternating pleats that deepen toward the hem, so the skirt hangs in folds */
        const pleat = (a % 2 ? 1 : -1) * (.004 + .016 * f) * K * (kind === 'over' ? .8 : 1);
        const rad = hang(P.core, yTop, y, th, (r === 0 && spec.ragged ? .007 * K : pc.margin) + (kind === 'over' ? .006 * K : 0)) + (spec.flare || .04) * K * f * f * .9 + (r === 0 ? 0 : .003 * K + pleat * (r === 1 ? .3 : 1));
        const o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  } else if (kind === 'sash') {
    /* soft leather wound round the waist with a thinner belt over it: rides on the hips, no simulation */
    const C = 26, R = 5, h = (spec.h || .125) * K, yc = O[0][1] + .085 * K; pc.closed = true; pc.C = C; pc.R = R; pc.pinB = 0; pc.margin = .02 * K; pc.mat = 'hide'; pc.rigid = true; rest = new Float32Array(C * R * 3);
    for (let a = 0; a < C; a++) { const th = a / C * TAU, dy = .012 * K * Math.sin(th * 1 + Number(P.sig) % 7); for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yc + h * (.5 - f) + dy * (f - .5) * 2, up = Math.max(0, Math.min(1, (y - O[0][1] - .055 * K) / (.085 * K))), rad = isw117RadDir(P.core, y, th) + (.034 - .029 * up) * K + .004 * K * Math.sin(f * Math.PI), o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  } else if (kind === 'cape') {
    const C = opt.C || 17, R = opt.R || 12, open = spec.open ?? .8, th0 = Math.PI - open / 2; pc.C = C; pc.R = R; pc.pinB = 1; pc.margin = .022 * K;
    const yPin = O[14][1] - .006 * K, yHem = isw117LenY(spec.len, P); rest = new Float32Array(C * R * 3);
    for (let a = 0; a < C; a++) { const th = -th0 + 2 * th0 * a / (C - 1);
      const yH = yHem - (.03 * Math.cos(th) * (spec.kind === 'shag' ? 1.6 : 1) + (spec.slant ? .055 : .03) * (isw117H(a * 3.1 + 2) - .5) - (spec.slant || 0) * Math.sin(th) + (spec.point || 0) * Math.pow(Math.max(0, Math.cos(th)), 4)) * K;
      for (let r = 0; r < R; r++) { const f = r / (R - 1), drop = Math.pow(f, 1.3), y = yPin + (yH - yPin) * drop;
        const pleat = r > 1 ? (a % 2 ? 1 : -1) * .012 * K * f : 0;
        const rad = r === 0 ? isw117RadDir(P.full, yPin, th) + pc.margin * .9 + .012 * K : hang(P.full, yPin, y, th, pc.margin) + .018 * K * f + pleat;
        const o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  } else if (kind === 'shawl') {
    const C = opt.C || 22, R = opt.R || 6; pc.closed = false; pc.C = C; pc.R = R; pc.pinB = 1; pc.margin = .02 * K; const gap = .8;
    const T = P.D.torso, yMid = O[1][1] + T * .52, amp = T * .43, thL = -Math.PI / 2; rest = new Float32Array(C * R * 3);
    for (let a = 0; a < C; a++) { const th = Math.PI / 2 + gap / 2 + (TAU - gap) * a / (C - 1), hi = (1 + Math.cos(th - thL)) / 2, yR = yMid + amp * Math.cos(th - thL), len = (spec.len || .34) * K * (.45 + .55 * hi);
      /* over the left arm the drape clears the arm; elsewhere it lies on the body: blended smoothly so the rest shape has no step */
      const wl = Math.max(0, Math.min(1, (-Math.sin(th) - .1) / .6));
      for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yR - len * f;
        const rad = r === 0 ? isw117RadDir(P.core, yR, th) + pc.margin * .7 : hang(P.core, yR, y, th, pc.margin) * (1 - wl) + hang(P.full, yR, y, th, pc.margin) * wl + .01 * K * f;
        const o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  } else if (kind === 'tie') {
    const R = 6; pc.C = 2; pc.R = R; pc.pinB = 0; pc.margin = .02 * K; rest = new Float32Array(2 * R * 3);
    const th = opt.th, yTop = O[0][1] + .05 * K, len = (opt.len || .2) * K, w = .012 * K, r0 = hang(P.core, yTop, yTop - len, th, pc.margin + .022 * K);
    for (let a = 0; a < 2; a++) for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yTop - len * f, t2 = th + (a ? 1 : -1) * w / Math.max(.1, r0);
      const rad = Math.max(r0, hang(P.core, yTop, y, t2, pc.margin + .022 * K)), o = (a * R + r) * 3; rest[o] = Math.sin(t2) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(t2) * rad; }
  } else if (kind === 'pouch') {
    const R = 4, C = 4; pc.C = C; pc.R = R; pc.pinB = 0; pc.margin = .024 * K; pc.mat = 'hide'; rest = new Float32Array(C * R * 3);
    const th = opt.th, yTop = O[0][1] + .05 * K, len = .1 * K, w = .085 * K;
    for (let a = 0; a < C; a++) for (let r = 0; r < R; r++) { const f = r / (R - 1), t2 = th + (a / (C - 1) - .5) * w / (P.D.waH + .05 * K), y = yTop - len * f;
      const rad = hang(P.core, yTop, yTop - len, t2, pc.margin + .03 * K) + .008 * K * Math.sin(f * Math.PI), o = (a * R + r) * 3; rest[o] = Math.sin(t2) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(t2) * rad; }
  } else if (kind === 'hair') {
    const C = opt.C || 9, R = opt.R || 9, hb = P.bones.get(2); pc.C = C; pc.R = R; pc.pinB = 2; pc.margin = .005 * K; pc.mat = 'hair';
    if (!hb) return null;
    const Oh = O[2], yPin = Oh[1] + P.D.headH * .5, yEnd = Math.max(O[1][1] + P.D.torso * (opt.len || .45), yPin - (opt.lenM || .5) * K); rest = new Float32Array(C * R * 3);
    const th0 = .8;
    for (let a = 0; a < C; a++) { const th = -th0 + 2 * th0 * a / (C - 1);
      for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yPin + (yEnd - yPin) * f;
        const rad = hang(P.full, yPin, y, th, pc.margin + .002 * K) + .004 * K * f, o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  }
  if (!rest) return null;
  const N = pc.C * pc.R; pc.N = N; pc.restM = rest;
  /* pinned top row in the pin bone's space */
  const Ob = O[pc.pinB]; const rows = kind === 'skirt' && spec.ragged ? 2 : 1, nP = pc.C * rows; /* the sash binds the top of an islander's skirt: two rows held, so it never bulges over it */ pc.pinL = new Float32Array(nP * 3); pc.pinIdx = new Int32Array(nP);
  for (let a = 0; a < nP; a++) { const i = (a % pc.C) * pc.R + (a >= pc.C ? 1 : 0); pc.pinIdx[a] = i; pc.pinL[a * 3] = rest[i * 3] - Ob[0]; pc.pinL[a * 3 + 1] = rest[i * 3 + 1] - Ob[1]; pc.pinL[a * 3 + 2] = rest[i * 3 + 2] - Ob[2]; }
  pc.inv = new Float32Array(N).fill(1); for (let a = 0; a < nP; a++) pc.inv[pc.pinIdx[a]] = 0;
  /* constraints: structure (along and across), shear, and bend (every second particle) */
  const I = [], Rr = [], Kk = [], id = (a, r) => (((a % pc.C) + pc.C) % pc.C) * pc.R + r, d3 = (i, j) => Math.hypot(rest[i * 3] - rest[j * 3], rest[i * 3 + 1] - rest[j * 3 + 1], rest[i * 3 + 2] - rest[j * 3 + 2]);
  const add = (i, j, k) => { I.push(i, j); Rr.push(d3(i, j)); Kk.push(k); };
  const stiff = pc.mat === 'hide' ? 1 : pc.mat === 'fur' ? .95 : pc.mat === 'hair' ? .9 : pc.mat === 'brocade' ? .93 : pc.mat === 'bark' ? .95 : pc.mat === 'wool' ? .9 : .85, bend = pc.mat === 'hide' ? .45 : pc.mat === 'fur' ? .35 : pc.mat === 'hair' ? .2 : pc.mat === 'brocade' ? .3 : pc.mat === 'bark' ? .35 : pc.mat === 'wool' ? .28 : .18;
  const amax = pc.closed ? pc.C : pc.C - 1;
  for (let a = 0; a < pc.C; a++) for (let r = 0; r < pc.R; r++) {
    if (r + 1 < pc.R) add(id(a, r), id(a, r + 1), 1);
    if (a < amax) { add(id(a, r), id(a + 1, r), stiff * (pc.kind === 'hair' ? .6 : 1));
      if (r + 1 < pc.R) { add(id(a, r), id(a + 1, r + 1), stiff * .6); add(id(a + 1, r), id(a, r + 1), stiff * .6); } }
    if (r + 2 < pc.R) add(id(a, r), id(a, r + 2), bend);
    if (a + 1 < amax && pc.C > 4) add(id(a, r), id(a + 2, r), bend * (pc.mat === 'hide' ? .3 : .12)); }
  pc.cI = new Int32Array(I); pc.cR = new Float32Array(Rr); pc.cK = new Float32Array(Kk);
  /* tethers: a particle never ends up further from its pin than the cloth between them allows */
  pc.teth = new Float32Array(N); for (let a = 0; a < pc.C; a++) { let s = 0; for (let r = 1; r < pc.R; r++) { s += d3(id(a, r - 1), id(a, r)); pc.teth[id(a, r)] = s * 1.035; } }
  /* mass and air: thin rush and palm catch the wind most, fur and hide least */
  pc.drag = { rush: 1.15, palm: 1.25, plait: .95, hide: .5, fur: .35, hair: 1.0, brocade: .72, net: 1.05, strip: .9, band: .95, bark: .6, wool: .7 }[pc.mat] || 1; pc.damp = { hide: .975, fur: .97, hair: .965, brocade: .978, bark: .976, wool: .978 }[pc.mat] || .982;
  pc.p = new Float32Array(N * 3); pc.q = new Float32Array(N * 3); pc.sideK = new Int16Array(N).fill(-1); pc.sideA = new Float32Array(N); pc.sideT = new Uint8Array(N); pc.nrm = new Float32Array(N * 3); pc.ao = new Float32Array(N).fill(1); pc.hit = new Float32Array(N);
  pc.Cv = pc.C + (pc.closed ? 1 : 0); pc.vb = null; pc.ib = null; pc.vd = new Float32Array(pc.Cv * pc.R * 13);
  pc.flip = 1; pc.fresh = true; return pc;
}
/* the body radius in a direction th around the vertical axis through (0, zc), measured at height y */
function isw117RadDir(P, y, th) {
  const c = isw117Center(P, y), dx = Math.sin(th), dz = Math.cos(th);
  /* walk out along the ray from the axis until outside the slice's star shape */
  let lo = 0, hi = P.rmax * 2.2 + .05; const zc = P.cmz;
  for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2, x = dx * m, z = zc + dz * m, ang = Math.atan2(z - c[1], x - c[0]), rr = isw117Rad(P, y, ang), d = Math.hypot(x - c[0], z - c[1]); if (d < rr) lo = m; else hi = m; }
  return hi;
}

/* ---------- 5. a person's cloth ---------- */
function isw117State(dn, look, P, actor) {
  const uid = Number(dn.uid), key = actor ? uid + ':act' : uid; let st = ISW117.st.get(key);
  if (st && st.key === look.key && !st.dirty && st.P === P) return st;
  const L = look.L, pieces = [], K = P.K;
  try {
    if (L.skirt) { const sk = isw117MakePiece('skirt', L.skirt, P, { C: 24, R: look.kid ? 7 : 11 }); if (sk) pieces.push(sk); }
    if (L.net) { const nt = isw117MakePiece('over', L.net, P, { C: 22, R: look.kid ? 6 : 8, layer: 1 }); if (nt) pieces.push(nt); }
    if (L.over && (!look.kid || L.mix || L.main)) { const ov = isw117MakePiece('over', L.over, P, { C: 22, R: look.kid ? 6 : 8, layer: L.net ? 2 : 1 }); if (ov) pieces.push(ov); }
    if (L.isl && L.belt && !look.kid) { const s = isw117MakePiece('sash', { mat: 'hide', c0: L.belt, c1: L.thong || 'tan', c2: 'ink', c3: 'dark', h: L.sashH, fringe: 0, tatter: 0, sash: 1 }, P, { layer: 2 }); if (s) pieces.push(s); }
    if (L.belt && !look.kid) for (const [th, ln] of L.isl ? [[-2.5, .33], [-2.68, .25]] : [[-2.45, .2], [-2.62, .16]]) { const t = isw117MakePiece('tie', { mat: L.beltMat || 'hide', c0: L.isl ? L.thong || 'tan' : L.belt, c1: L.beltC1 || L.belt, c2: L.beltC2 || 'ink', len: ln, fringe: .25, tatter: 0 }, P, { th, len: ln, layer: 2 }); if (t) pieces.push(t); }
    if (L.pouch && !look.kid) { const pu = isw117MakePiece('pouch', { mat: 'hide', c0: 'hide', c1: 'brown', c2: 'ink', c3: 'brown', fringe: 0, tatter: 0, pouch: 1 }, P, { th: 2.2, layer: 2 }); if (pu) pieces.push(pu); if (L.pouch > 1) { const p2 = isw117MakePiece('pouch', { mat: 'hide', c0: 'tan', c1: 'brown', c2: 'ink', c3: 'brown', fringe: 0, tatter: 0, pouch: 1 }, P, { th: -1.9, layer: 2 }); if (p2) pieces.push(p2); } }
    if (L.shawl && (!look.kid || L.main)) { const sh = isw117MakePiece('shawl', L.shawl, P, { C: 24, R: 6, layer: 3 }); if (sh) pieces.push(sh); }
    if (L.cape && !look.kid) { const cp = isw117MakePiece('cape', L.cape, P, { C: 17, R: ({ waist: 7, hip: 8, thigh: 10, knee: 11, calf: 12 })[L.cape.len] || 11, layer: 4 }); if (cp) pieces.push(cp); }
    const hs = dn.hair && dn.hair.style; if (S.hair117 !== false && !look.kid && ['long', 'wavy'].includes(hs) && !(typeof STRAND16 !== 'undefined' && STRAND16.ready && STRAND16.takes(dn))) {   /* the Keilan's is STRAND16's (055zzz6za) */
      const hp = isw117MakePiece('hair', { mat: 'hair', c0: null, fringe: .3, tatter: .16, len: 0 }, P, { len: .5, lenM: .42, layer: 5, C: 9 }); if (hp) pieces.push(hp); }
  } catch (err) { try { console.warn('islandwear117 pieces', err); } catch (_) {} }
  if (st) for (const pc of st.pieces) { try { if (pc.vb) gl.deleteBuffer(pc.vb); if (pc.ib) gl.deleteBuffer(pc.ib); } catch (_) {} }
  st = { uid, key: look.key, P, pieces, look, t: 0, f: -1, init: false, last: null, dirty: false, seen: performance.now(), inv: new Map(), sph: new Map(), hull: [], ground: 0 };
  ISW117.st.set(key, st); return st;
}
const ISW117_TMP = { a: [0, 0, 0], w: [0, 0, 0], m: new Float32Array(16) };
function isw117Xf(B, o, x, y, z, out) { out[0] = B[o] * x + B[o + 4] * y + B[o + 8] * z + B[o + 12]; out[1] = B[o + 1] * x + B[o + 5] * y + B[o + 9] * z + B[o + 13]; out[2] = B[o + 2] * x + B[o + 6] * y + B[o + 10] * z + B[o + 14]; return out; }
/* hull of a hanging piece in the hips' space: the layers above it collide with it */
function isw117Hull(pc, st) {
  const inv = st.invA, pts = new Array(pc.N * 3), t = ISW117_TMP.a;
  for (let i = 0; i < pc.N; i++) { isw117Xf(inv, st.k0 * 16, pc.p[i * 3], pc.p[i * 3 + 1], pc.p[i * 3 + 2], t); pts[i * 3] = t[0]; pts[i * 3 + 1] = t[1]; pts[i * 3 + 2] = t[2]; }
  const H = isw117Slices(pts, 20, .045 * st.P.K, 3, 10); if (!H) return null; H.b = 0; return H;
}
/* push one point (p[o..o+2], world) out of a slice set that rides bone b; inv is that bone's inverse at offset io. No allocation. */
function isw117CollideAt(P, bo, B, inv, io, p, o, m, sc) {
  const x = p[o], y0 = p[o + 1], z = p[o + 2];
  const lx = inv[io] * x + inv[io + 4] * y0 + inv[io + 8] * z + inv[io + 12], ly = inv[io + 1] * x + inv[io + 5] * y0 + inv[io + 9] * z + inv[io + 13], lz = inv[io + 2] * x + inv[io + 6] * y0 + inv[io + 10] * z + inv[io + 14];
  if (ly < P.y0 - P.dy * .3 || ly > P.y1 + P.dy * .3) return 0;
  const NS = P.NS, NA = P.NA; let yy = (ly - P.y0) / P.dy; if (yy < 0) yy = 0; else if (yy > NS - 1) yy = NS - 1;
  let s = Math.floor(yy); if (s > NS - 2) s = NS - 2; if (s < 0) s = 0; const fy = NS < 2 ? 0 : yy - s, s1 = NS < 2 ? s : s + 1;
  const cx = P.cx[s] + (P.cx[s1] - P.cx[s]) * fy, cz = P.cz[s] + (P.cz[s1] - P.cz[s]) * fy, dx = lx - cx, dz = lz - cz, d2 = dx * dx + dz * dz;
  const mm = m / sc, rq = P.rmax + mm; if (d2 >= rq * rq) return 0;
  let a = Math.atan2(dz, dx) * .15915494; a -= Math.floor(a); const ak = a * NA - .5, k0 = Math.floor(ak), fa = ak - k0, ka = ((k0 % NA) + NA) % NA, kb = ka + 1 === NA ? 0 : ka + 1, r = P.r;
  const r0 = r[s * NA + ka] * (1 - fa) + r[s * NA + kb] * fa, r1 = r[s1 * NA + ka] * (1 - fa) + r[s1 * NA + kb] * fa, R = r0 + (r1 - r0) * fy + mm;
  if (d2 >= R * R) return 0; const d = Math.sqrt(d2), k = d > 1e-5 ? R / d : 0, nx = d > 1e-5 ? cx + dx * k : cx + R, nz = d > 1e-5 ? cz + dz * k : cz;
  p[o] = B[bo] * nx + B[bo + 4] * ly + B[bo + 8] * nz + B[bo + 12]; p[o + 1] = B[bo + 1] * nx + B[bo + 5] * ly + B[bo + 9] * nz + B[bo + 13]; p[o + 2] = B[bo + 2] * nx + B[bo + 6] * ly + B[bo + 10] * nz + B[bo + 14]; return 1;
}
/* is a world point inside a slice set (plus margin)? */

/* sided contact with limbs. A particle that touches an arm or a leg remembers which side of it it lies on (its angle around
   the limb, in the limb's own space). While it remembers, the limb pushes it out on that side only: a raised arm carries the
   cloth on top of it and stretches it, a striding thigh drives the skirt forward, and a fast swing can never pop the limb
   through the cloth and leave it on the wrong side. The memory follows the cloth as it slides round the limb, and fades a
   few frames after contact ends. */
const ISW117_LIMBS = new Set([3, 4, 5, 6, 18, 20, 19, 21]); /* arms: legs keep the plain push (measured better for skirts) */
function isw117Sided(P, bo, B, inv, io, p, o, m, sc, pc, i, k) {
  const x = p[o], y0 = p[o + 1], z = p[o + 2];
  const lx = inv[io] * x + inv[io + 4] * y0 + inv[io + 8] * z + inv[io + 12], ly = inv[io + 1] * x + inv[io + 5] * y0 + inv[io + 9] * z + inv[io + 13], lz = inv[io + 2] * x + inv[io + 6] * y0 + inv[io + 10] * z + inv[io + 14];
  if (ly < P.y0 - P.dy * .3 || ly > P.y1 + P.dy * .3) return 0;
  const c = isw117Center(P, ly), dx = lx - c[0], dz = lz - c[1], d = Math.hypot(dx, dz), mm = m / sc, here = Math.atan2(dz, dx);
  const has = i >= 0 && pc.sideT[i] > 0 && pc.sideK[i] === k, A = has ? pc.sideA[i] : here, ca = Math.cos(A), sa = Math.sin(A);
  const R = isw117Rad(P, ly, A) + mm, along = dx * ca + dz * sa;
  /* inside, or crossed to the far side while still within reach of the limb: back out on the remembered side */
  const inside = d < isw117Rad(P, ly, here) + mm, crossed = has && along < 0 && d < R * 1.6;
  if (!inside && !crossed) { if (has && d < R + mm * 3) { pc.sideA[i] = here; pc.sideT[i] = 12; } else if (!has && i >= 0 && d < R + mm * 2) { pc.sideK[i] = k; pc.sideA[i] = here; pc.sideT[i] = 12; } return 0; }
  const nx = c[0] + ca * R, nz = c[1] + sa * R;
  p[o] = B[bo] * nx + B[bo + 4] * ly + B[bo + 8] * nz + B[bo + 12]; p[o + 1] = B[bo + 1] * nx + B[bo + 5] * ly + B[bo + 9] * nz + B[bo + 13]; p[o + 2] = B[bo + 2] * nx + B[bo + 6] * ly + B[bo + 10] * nz + B[bo + 14];
  if (i >= 0) { pc.sideK[i] = k; pc.sideA[i] = A; pc.sideT[i] = 12; }
  return 1;
}
/* the bones close enough to a piece to touch it this step (its bounding sphere against theirs) */
function isw117Cand(st, pc, sc) {
  const p = pc.p, N = pc.N; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (let i = 0; i < N; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, rr = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + .15 * sc, S = st.sphA, L = st.P.list;
  if (!pc.cand || pc.cand.length < L.length) pc.cand = new Int16Array(L.length); let n = 0;
  for (let k = 0; k < L.length; k++) { const dx = S[k * 4] - cx, dy = S[k * 4 + 1] - cy, dz = S[k * 4 + 2] - cz, R = S[k * 4 + 3] + rr; if (dx * dx + dy * dy + dz * dz < R * R) pc.cand[n++] = k; }
  pc.nc = n;
}
function isw117Step(st, B, dt, lod, ent) {
  const P = st.P, sc = Math.hypot(B[0], B[1], B[2]) || 1, iters = lod >= 2 ? 0 : lod === 1 || (S.quality ?? 1) === 0 ? 2 : 3;
  /* inverses and bounding spheres of every measured bone, once per step */
  const L = P.list; if (!st.invA || st.invA.length !== L.length * 16) { st.invA = new Float32Array(L.length * 16); st.sphA = new Float32Array(L.length * 4); }
  const sph = [0, 0, 0];
  for (let k = 0; k < L.length; k++) { const b = L[k].b, BP = L[k].P; isw117Inv(B.subarray(b * 16, b * 16 + 16), ISW117_TMP.m); st.invA.set(ISW117_TMP.m, k * 16);
    isw117Xf(B, b * 16, BP.cmx, BP.ymid, BP.cmz, sph); st.sphA[k * 4] = sph[0]; st.sphA[k * 4 + 1] = sph[1]; st.sphA[k * 4 + 2] = sph[2]; st.sphA[k * 4 + 3] = (BP.half + BP.rmax) * sc * 1.05 + .04 * sc; }
  st.k0 = P.k0;
  const g = -9.81, air = [0, 0, 0];
  /* one fixed step per 60th of a second, two at most: a slow frame is spread over a longer step, never piled up */
  let steps = dt > 1 / 45 ? 2 : 1; if (lod >= 2) steps = 0; const h = Math.max(1 / 90, Math.min(1 / 30, dt / Math.max(1, steps)));
  const pin = [0, 0, 0], ground = st.ground;
  /* a teleport, a cut or a long absence: start again from the rest drape on the current pose */
  let jump = !st.init; if (!jump && st.last) { isw117Xf(B, 0, 0, 0, 0, pin); if (Math.hypot(pin[0] - st.last[0], pin[1] - st.last[1], pin[2] - st.last[2]) > .9 * sc || dt > .5) jump = true; }
  /* the body's own travel since the last step: the cloth is carried with 70% of it and feels only the rest as air and
     inertia, so it trails a walker or runner the same way at 60 frames a second or 15 (a dropped frame never strips it) */
  let cx = 0, cy = 0, cz = 0; if (!jump && st.last) { isw117Xf(B, 0, 0, 0, 0, pin); cx = (pin[0] - st.last[0]) * .7; cy = (pin[1] - st.last[1]) * .85; cz = (pin[2] - st.last[2]) * .7; }
  if (!st.last) st.last = [0, 0, 0]; isw117Xf(B, 0, 0, 0, 0, st.last);
  if (cx || cy || cz) for (const pc of st.pieces) { const p = pc.p, q = pc.q; for (let i = 0; i < pc.N; i++) { if (!pc.inv[i]) continue; const o = i * 3; p[o] += cx; p[o + 1] += cy; p[o + 2] += cz; q[o] += cx; q[o + 1] += cy; q[o + 2] += cz; } }
  const hulls = st.hullsA || (st.hullsA = []); hulls.length = 0; if (jump) ISW117.settle--;
  let pushes = 0;
  const world = !(typeof IN !== 'undefined' && IN.on) && !(typeof CHARLAB !== 'undefined' && CHARLAB.on) && typeof solidAt === 'function' && typeof running !== 'undefined' && running !== false;
  for (const pc of st.pieces) {
    const N = pc.N, p = pc.p, q = pc.q, pb = pc.pinB, Ob = P.O[pb], rm = pc.restM;
    if (jump || pc.fresh) { for (let i = 0; i < N; i++) { isw117Xf(B, pb * 16, rm[i * 3] - Ob[0], rm[i * 3 + 1] - Ob[1], rm[i * 3 + 2] - Ob[2], pin); p[i * 3] = q[i * 3] = pin[0]; p[i * 3 + 1] = q[i * 3 + 1] = pin[1]; p[i * 3 + 2] = q[i * 3 + 2] = pin[2]; } pc.sideT.fill(0); pc.fresh = false; }
    if (lod >= 2 || pc.rigid) { /* far, or bound to the body: the rest drape follows the bones, no physics */
      for (let i = 0; i < N; i++) { isw117Xf(B, pb * 16, rm[i * 3] - Ob[0], rm[i * 3 + 1] - Ob[1], rm[i * 3 + 2] - Ob[2], pin); p[i * 3] = q[i * 3] = pin[0]; p[i * 3 + 1] = q[i * 3 + 1] = pin[1]; p[i * 3 + 2] = q[i * 3 + 2] = pin[2]; }
      continue; }
    const settle = jump ? (st.init ? 6 : ISW117.settle > 0 ? 16 : 3) : 0, total = steps + settle, damp = pc.damp, kN = .55 * pc.drag, kT = .07 * pc.drag, nrm = pc.nrm, inv = pc.inv;
    for (let s = 0; s < total; s++) {
      const warm = s < settle, hh = warm ? 1 / 60 : h;
      /* pins follow the bone */
      for (let a = 0; a < pc.pinIdx.length; a++) { const i = pc.pinIdx[a]; isw117Xf(B, pb * 16, pc.pinL[a * 3], pc.pinL[a * 3 + 1], pc.pinL[a * 3 + 2], pin); q[i * 3] = warm ? pin[0] : p[i * 3]; q[i * 3 + 1] = warm ? pin[1] : p[i * 3 + 1]; q[i * 3 + 2] = warm ? pin[2] : p[i * 3 + 2]; p[i * 3] = pin[0]; p[i * 3 + 1] = pin[1]; p[i * 3 + 2] = pin[2]; }
      /* verlet with gravity and air: drag against the wind relative to the cloth (the face catches the air, the edge slips through) */
      for (let i = 0; i < N; i++) { if (!inv[i]) continue; const o = i * 3;
        const vx = (p[o] - q[o]) * damp, vy = (p[o + 1] - q[o + 1]) * damp, vz = (p[o + 2] - q[o + 2]) * damp;
        let ax = 0, ay = g, az = 0;
        if (!warm) { if ((i & 3) === 0) wind117(p[o], p[o + 1], p[o + 2], air);
          const rx = air[0] - vx / hh, ry = air[1] - vy / hh, rz = air[2] - vz / hh, nx = nrm[o], ny = nrm[o + 1], nz = nrm[o + 2], dn2 = rx * nx + ry * ny + rz * nz, f = Math.min(1, Math.abs(dn2) * .35 + .5);
          /* the air's push is capped below gravity, and lifts far less than it pushes sideways: hems trail behind a runner and ripple in a gust, they never fly up */
          let fx = (nx * dn2 * kN + (rx - nx * dn2) * kT) * f, fy = (ny * dn2 * kN + (ry - ny * dn2) * kT) * .3, fz = (nz * dn2 * kN + (rz - nz * dn2) * kT) * f; const fm = Math.hypot(fx, fy, fz), cap = 5.5 * Math.sqrt(pc.drag);
          if (fm > cap) { fx *= cap / fm; fy *= cap / fm; fz *= cap / fm; } if (fy > 2) fy = 2; ax += fx; ay += fy; az += fz; }
        q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2];
        p[o] += vx + ax * hh * hh; p[o + 1] += vy + ay * hh * hh; p[o + 2] += vz + az * hh * hh; }
      isw117Cand(st, pc, sc); if (!warm) for (let i = 0; i < N; i++) if (pc.sideT[i]) pc.sideT[i]--;
      const IT = warm ? 3 : iters, cI = pc.cI, cR = pc.cR, cK = pc.cK, nC = cR.length;
      for (let it = 0; it < IT; it++) {
        for (let c = 0; c < nC; c++) { const i = cI[c * 2], j = cI[c * 2 + 1], wi = inv[i], wj = inv[j], ws = wi + wj; if (!ws) continue; const i3 = i * 3, j3 = j * 3;
          const dx = p[j3] - p[i3], dy = p[j3 + 1] - p[i3 + 1], dz = p[j3 + 2] - p[i3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, rest = cR[c] * sc;
          let diff = (d - rest) / d * cK[c]; if (d < rest && cK[c] < .5) diff *= .3; /* cloth bends freely under compression */
          const fi = diff * wi / ws, fj = diff * wj / ws; p[i3] += dx * fi; p[i3 + 1] += dy * fi; p[i3 + 2] += dz * fi; p[j3] -= dx * fj; p[j3 + 1] -= dy * fj; p[j3 + 2] -= dz * fj; }
        /* tethers */
        for (let a = 0; a < pc.C; a++) { const i0 = pc.pinIdx[a], o0 = i0 * 3; for (let r = 1; r < pc.R; r++) { const i = i0 + r, o = i * 3, dx = p[o] - p[o0], dy = p[o + 1] - p[o0 + 1], dz = p[o + 2] - p[o0 + 2], d2 = dx * dx + dy * dy + dz * dz, Lt = pc.teth[i] * sc * (pc.sideT[i] ? 1.16 : 1);
          if (d2 > Lt * Lt) { const k = Lt / Math.sqrt(d2); p[o] = p[o0] + dx * k; p[o + 1] = p[o0 + 1] + dy * k; p[o + 2] = p[o0 + 2] + dz * k; } } }
        if (it === IT - 1) { pushes += isw117Bodies(st, pc, B, sc, hulls, world, ground); if (!warm) { pushes += isw117Cells(st, pc, B, sc, hulls); pushes += isw117Bodies(st, pc, B, sc, hulls, world, ground); } }
        else if (it === 0 && IT > 2) pushes += isw117Bodies(st, pc, B, sc, hulls, world, ground);
      }
      if (IT === 0) { pushes += isw117Bodies(st, pc, B, sc, hulls, world, ground); pushes += isw117Cells(st, pc, B, sc, hulls); }
    }
    if (pc.kind !== 'tie' && pc.kind !== 'hair' && pc.kind !== 'pouch' && !pc.rigid && st.pieces.length > 1) { const H = isw117Hull(pc, st); if (H) { H.m = pc.margin * .5 + .012 * P.K; hulls.push(H); } }
  }
  ISW117.stat.pushes += pushes;
}
/* every particle out of every body part near it, the hulls of the layers beneath, the ground, and solid blocks */
const ISW117_FACE = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
function isw117Bodies(st, pc, B, sc, hulls, world, ground) {
  const p = pc.p, q = pc.q, N = pc.N, m = pc.margin * sc, L = st.P.list, S = st.sphA, inv = st.invA, cand = pc.cand, nc = pc.nc, gy = ground + .012 * sc, i0 = st.k0 * 16, skirtish = pc.pinB === 0; let n = 0;
  const pbo = pc.pinB;
  for (let i = 0; i < N; i++) { const o = i * 3;
    if (!pc.inv[i]) { for (let c = 0; c < nc; c++) { const k = cand[c], bb = L[k].b; if (bb === pbo || !(bb === 0 || bb === 11 || bb === 12 || bb === 1 || bb === 13 || bb === 16 || bb === 17)) continue; const x = p[o] - S[k * 4], y = p[o + 1] - S[k * 4 + 1], z = p[o + 2] - S[k * 4 + 2], R = S[k * 4 + 3] + m; if (x * x + y * y + z * z > R * R) continue; isw117CollideAt(L[k].P, L[k].b * 16, B, inv, k * 16, p, o, m, sc); } continue; }
    let hit = 0;
    if (p[o + 1] < gy) { p[o + 1] = gy; q[o] += (p[o] - q[o]) * .6; q[o + 2] += (p[o + 2] - q[o + 2]) * .6; hit = 1; }
    for (let c = 0; c < nc; c++) { const k = cand[c], x = p[o] - S[k * 4], y = p[o + 1] - S[k * 4 + 1], z = p[o + 2] - S[k * 4 + 2], R = S[k * 4 + 3] + m; if (x * x + y * y + z * z > R * R) continue;
      hit |= ISW117_LIMBS.has(L[k].b) && S.side117 !== false ? isw117Sided(L[k].P, L[k].b * 16, B, inv, k * 16, p, o, m, sc, pc, i, k) : isw117CollideAt(L[k].P, L[k].b * 16, B, inv, k * 16, p, o, m, sc); }
    for (let h = 0; h < hulls.length; h++) hit |= isw117CollideAt(hulls[h], 0, B, inv, i0, p, o, (hulls[h].m || .02) * sc, sc);
    for (let j = 0, ON = st.othN || 0, OS = st.oth; j < ON; j++) { const dx = p[o] - OS[j * 4], dy = p[o + 1] - OS[j * 4 + 1], dz = p[o + 2] - OS[j * 4 + 2], R = OS[j * 4 + 3] + m, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R) continue; const d = Math.sqrt(d2) || 1e-4, k = (R - d) / d; p[o] += dx * k; p[o + 1] += dy * k; p[o + 2] += dz * k; hit = 1; }
    if (world) { const bx = Math.floor(p[o]), by = Math.floor(p[o + 1]), bz = Math.floor(p[o + 2]);
      if (bx > 0 && bz > 0 && bx < SX - 1 && bz < SZ - 1 && by >= 0 && solidAt(bx, by, bz)) {
        /* where the ground is smoothed, the top block reaches higher than the ground that is seen: cloth lies on what is seen (24 Dec 2026: the clothes of
           anyone lying on a slope hung up to half a metre in the air) */
        const sg = solidAt(bx, by + 1, bz) ? -1 : c117Gy(p[o], p[o + 2]);
        if (sg >= by && sg < by + 1) { if (p[o + 1] < sg + .012) { p[o + 1] = sg + .012; hit = 1; } }
        else { /* out through the nearest open face */
        const fx = p[o] - bx, fy = p[o + 1] - by, fz = p[o + 2] - bz, dist = [fx, 1 - fx, fy, 1 - fy, fz, 1 - fz]; let best = 9, kk = -1;
        for (let c = 0; c < 6; c++) { const F = ISW117_FACE[c]; if (dist[c] < best && !solidAt(bx + F[0], by + F[1], bz + F[2])) { best = dist[c]; kk = c; } }
        if (kk >= 0) { const F = ISW117_FACE[kk]; p[o] += F[0] * (best + .012); p[o + 1] += F[1] * (best + .012); p[o + 2] += F[2] * (best + .012); hit = 1; } } } }
    if (hit) { q[o] += (p[o] - q[o]) * .18; q[o + 1] += (p[o + 1] - q[o + 1]) * .18; q[o + 2] += (p[o + 2] - q[o + 2]) * .18; n++; }
    pc.hit[i] = Math.max(pc.hit[i] * .9, hit ? 1 : 0); }
  return n;
}
/* the cloth between particles: each cell's centre is pushed out too, carrying its four corners with it, so no flat quad
   cuts a chord through a thigh, a hip or a shoulder */
const ISW117_CELL = new Float32Array(3), ISW117_CELLSIDE = { sideK: new Int16Array(1), sideA: new Float32Array(1), sideT: new Uint8Array(1) };
function isw117Cells(st, pc, B, sc, hulls) {
  const p = pc.p, R = pc.R, C = pc.C, m = pc.margin * sc * .8, cp = ISW117_CELL, L = st.P.list, S = st.sphA, inv = st.invA, cand = pc.cand, nc = pc.nc, i0b = st.k0 * 16; let n = 0;
  const amax = pc.closed ? C : C - 1;
  for (let a = 0; a < amax; a++) { const a1 = a + 1 === C ? 0 : a + 1; for (let r = 0; r < R - 1; r++) {
    const i0 = a * R + r, i1 = a1 * R + r, i2 = i1 + 1, i3 = i0 + 1;
    /* a cell held by a pin cannot be pushed away from it: leave it to the particles, never shove the free corners out */
    if (!pc.inv[i0] || !pc.inv[i1]) continue;
    const x = (p[i0 * 3] + p[i1 * 3] + p[i2 * 3] + p[i3 * 3]) * .25, y = (p[i0 * 3 + 1] + p[i1 * 3 + 1] + p[i2 * 3 + 1] + p[i3 * 3 + 1]) * .25, z = (p[i0 * 3 + 2] + p[i1 * 3 + 2] + p[i2 * 3 + 2] + p[i3 * 3 + 2]) * .25;
    cp[0] = x; cp[1] = y; cp[2] = z; let hit = 0;
    for (let c = 0; c < nc; c++) { const k = cand[c], dx = cp[0] - S[k * 4], dy = cp[1] - S[k * 4 + 1], dz = cp[2] - S[k * 4 + 2], Rr = S[k * 4 + 3] + m; if (dx * dx + dy * dy + dz * dz > Rr * Rr) continue; if (ISW117_LIMBS.has(L[k].b) && S.side117 !== false) { /* a cell against a limb takes the side its corners remember */ const src = [i0, i1, i2, i3].find(q => pc.sideT[q] > 0 && pc.sideK[q] === k) ?? -1;
        if (src >= 0) { const keep = pc.sideA[src]; ISW117_CELLSIDE.sideK[0] = k; ISW117_CELLSIDE.sideA[0] = keep; ISW117_CELLSIDE.sideT[0] = 1; hit |= isw117Sided(L[k].P, L[k].b * 16, B, inv, k * 16, cp, 0, m, sc, ISW117_CELLSIDE, 0, k); }
        else hit |= isw117CollideAt(L[k].P, L[k].b * 16, B, inv, k * 16, cp, 0, m, sc); }
      else hit |= isw117CollideAt(L[k].P, L[k].b * 16, B, inv, k * 16, cp, 0, m, sc); }
    for (let h = 0; h < hulls.length; h++) hit |= isw117CollideAt(hulls[h], 0, B, inv, i0b, cp, 0, (hulls[h].m || .02) * sc * .8, sc);
    if (!hit) continue; n++;
    let dx = cp[0] - x, dy = cp[1] - y, dz = cp[2] - z; const dl = Math.sqrt(dx * dx + dy * dy + dz * dz), cap = .035 * sc; if (dl > cap) { dx *= cap / dl; dy *= cap / dl; dz *= cap / dl; }
    const free = pc.inv[i0] + pc.inv[i1] + pc.inv[i2] + pc.inv[i3], k = free ? Math.min(2, 4 / free) : 0;
    if (pc.inv[i0]) { p[i0 * 3] += dx * k; p[i0 * 3 + 1] += dy * k; p[i0 * 3 + 2] += dz * k; pc.hit[i0] = 1; }
    if (pc.inv[i1]) { p[i1 * 3] += dx * k; p[i1 * 3 + 1] += dy * k; p[i1 * 3 + 2] += dz * k; pc.hit[i1] = 1; }
    if (pc.inv[i2]) { p[i2 * 3] += dx * k; p[i2 * 3 + 1] += dy * k; p[i2 * 3 + 2] += dz * k; pc.hit[i2] = 1; }
    if (pc.inv[i3]) { p[i3 * 3] += dx * k; p[i3 * 3 + 1] += dy * k; p[i3 * 3 + 2] += dz * k; pc.hit[i3] = 1; } } }
  return n;
}

/* ---------- 6. the drawn cloth ---------- */
function isw117Prog() {
  if (ISW117.prog) return ISW117.prog;
  const vs = `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUV;attribute vec2 aK;attribute vec3 aT;
uniform mat4 uVP;uniform vec3 uCam;uniform float uShell;
varying vec3 vN,vV,vW,vT;varying vec2 vUV;varying float vD,vAO,vK;
void main(){vec3 p=aPos+aNor*uShell;vW=p;vN=aNor;vT=aT;vV=uCam-p;vD=length(vV);vUV=aUV;vAO=aK.x;vK=aK.y;gl_Position=uVP*vec4(p,1.);/* a flat cell of cloth cuts a little into a round hip: it is drawn where it is but wins against what lies up to 16 mm in front */vec4 nz=uVP*vec4(p+vV*(.016/max(vD,.2)),1.);gl_Position.z=nz.z/nz.w*gl_Position.w;}`;
  /* 24 Dec 2026 (Jessie: "really add as much realism as you can"): the drawn style is gone from the cloth. No ink edges, no hatching.
     Folds, strands, locks and stitches are heights now: the light finds them (relief from screen derivatives). docs/CLOTHING.md */
  const der = typeof L116 !== 'undefined' && L116.der;
  const fs = `${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;
uniform vec3 uSkyCol,uSunD,uSunC;uniform float uSkyLevel,uAmb,uSunF,uBL,uA,uShade,uSunUp;uniform vec4 uRim;uniform vec4 uPan,uX2;uniform vec3 uC4;
uniform vec3 uC0,uC1,uC2,uC3;uniform vec4 uPat,uMat,uHem,uX;uniform vec2 uSz;uniform float uSh;
varying vec3 vN,vV,vW,vT;varying vec2 vUV;varying float vD,vAO,vK;
${FOGF}
float h11(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n11(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h11(i),h11(i+1.),f);}
float n21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float ink(float d,float w){return 1.-smoothstep(w*.55,w,abs(d));}
float zig(float x){return abs(fract(x)-.5)*2.;}
float fb(vec2 p){return n21(p)*.58+n21(p*2.13+7.)*.28+n21(p*4.4+3.)*.14;}
/* patches of hide: which patch, how far to its seam, and how far along the seam (metres) */
vec3 patch21(vec2 p,float s){vec2 g=floor(p/s),f=p/s-g,b1=vec2(0.),b2=vec2(0.);float d1=9.,d2=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));float h=h21(g+o),k=h21(g+o+17.);vec2 q=o+vec2(.15+.7*h,.15+.7*k)-f;float d=dot(q,q);if(d<d1){d2=d1;b2=b1;d1=d;b1=q;id=h;}else if(d<d2){d2=d;b2=q;}}
 vec2 e=normalize(b2-b1+.0001);return vec3(id,dot(.5*(b1+b2),e)*s,dot(p,vec2(-e.y,e.x)));}
void main(){
vec2 uv=vUV;float sd=uMat.w;vec2 m=vec2(uv.x*uSz.x,uv.y*uSz.y);float mat=uMat.x;
float isHair=step(4.5,mat)*(1.-step(5.5,mat)),isBroc=step(5.5,mat)*(1.-step(6.5,mat)),isNet=step(6.5,mat)*(1.-step(7.5,mat)),isStrip=step(7.5,mat)*(1.-step(8.5,mat)),isBand=step(8.5,mat)*(1.-step(9.5,mat)),isBark=step(9.5,mat)*(1.-step(10.5,mat)),isWool=step(10.5,mat),isFur=step(2.5,mat)*(1.-step(3.5,mat)),isHide=step(1.5,mat)*(1.-step(2.5,mat)),isPalm=step(.5,mat)*(1.-step(1.5,mat)),isPlait=step(3.5,mat)*(1.-step(4.5,mat));
/* the hem: ragged, then fringe strands with knotted heads, each its own length */
float hj=n11(m.x*7.+sd)*.55+n11(m.x*23.+sd*2.)*.3+n11(m.x*61.+sd*4.)*.15;
/* torn notches: now and then a deep V where the hem caught on rock */
float nc=fract(m.x*3.1+sd*.37);float notch=step(.82,h11(floor(m.x*3.1+sd*.37)+sd))*max(0.,1.-abs(nc-.5)*5.);
float rag=n11(m.x*2.7+sd*1.9);rag=rag*rag*.75+.25*n11(m.x*11.+sd);float vEnd=1.-uPat.w*(.12+.5*hj+.95*rag)-notch*.07;float H=0.,occ=1.;/* height in metres, and shade kept in folds and gaps */float px=clamp(vD*.0016,.0006,.05);/* about one pixel, in metres */
if(uv.y>vEnd)discard;
float fr=uPat.z*(.75+.5*n11(m.x*5.+sd*3.));float vF=vEnd-fr;float strand=0.;
if(fr>0.&&uv.y>vF){float sN=uHem.y;float k=smoothstep(vF,vEnd,uv.y);float su=m.x*sN+sin(uv.y*uSz.y*40.+m.x*9.+sd)*.22*k+n11(m.x*13.+sd)*.6;float id=floor(su);float fs=fract(su);
  float len=vF+fr*(.25+.75*pow(h11(id+sd*7.),.7));float wdt=mix(.5,.22,smoothstep(vF,len,uv.y))*(.75+.5*h11(id*1.7+sd));
  if(abs(fs-.5)>wdt*.5||uv.y>len)discard;strand=1.+h11(id+3.1);}
/* hair: clumps of strands, tips taper to nothing */
if(isHair>.5){float cl=m.x*70.+sin(m.y*7.+m.x*3.+sd)*.9;float ci=floor(cl);float cf=fract(cl);float tip=1.-.45*pow(h11(ci+sd),1.5);float tw=mix(.48,.05,smoothstep(.35*tip,tip,uv.y));float side=smoothstep(0.,.12,uv.x)*smoothstep(1.,.88,uv.x);if(abs(cf-.5)>tw*mix(.4,1.,side)||uv.y>tip)discard;}
/* fur shells: tufts that point down, thinner further out */
if(uSh>.5){vec2 tq=vec2(m.x*34.,m.y*22.);vec2 ti=floor(tq);vec2 tf=fract(tq);float ofs=h21(ti+sd)*.5;tf.x=fract(tf.x+ofs*step(.5,mod(ti.y,2.)));
  float w=(1.-tf.y)*(.62-uSh*.14);if(abs(tf.x-.5)>w*.5||h21(ti+sd*3.)<.18+uSh*.12)discard;}
/* v118 claudeB, the mixed dress: macrame (7) is an open net of knotted cord, diamonds of holes between the knots, long cords below */
if(isNet>.5&&strand<.5){vec2 q=vec2(m.x*16.,m.y*14.);vec2 qa=vec2(q.x+q.y,q.x-q.y)*.5;vec2 f=abs(fract(qa)-.5);float cord=min(f.x,f.y);float knot=length(fract(q+.5)-.5);if(cord>.13&&knot>.2)discard;}
/* ---- colour: base, painted strokes, weave ---- */
vec2 mw=m+vec2(n21(m*vec2(9.,7.)+sd)-.5,n21(m*vec2(7.,11.)+sd+4.)-.5)*.012;vec3 c=uC0;float br=n21(vec2(m.x*11.,m.y*2.6)+sd);float br2=n21(vec2(m.x*41.,m.y*9.)+sd*1.7);c*=.84+.2*br+.08*br2;
/* sun-bleach on the shoulders and upper skirt, dirt and wear at the hem */
c=mix(c,c*vec3(1.12,1.08,1.0),(1.-smoothstep(0.,.35,uv.y))*.5*(1.-isHair));
c=mix(c,c*vec3(.72,.66,.6),smoothstep(.62,1.,uv.y)*uHem.w);c=mix(c,vec3(.26,.2,.14),smoothstep(.8,1.,uv.y)*uHem.w*.35);
/* the folds every hanging cloth falls into: they start at the waist and deepen toward the hem */
{float wide=mix(.062,.092,isHide+isFur);float wp=n21(vec2(m.x*4.6,m.y*1.6)+sd)*1.5+n21(vec2(m.x*1.7,m.y*3.1)+sd*2.)*.8;float f=sin(6.2832*(m.x/wide+wp));float dp=smoothstep(.0,.45,uv.y)*(1.-isHair)*(1.-uX.w)*(1.-uX2.x);H+=(mat<.5?.0022:.0048)*dp*f;occ*=1.-dp*.34*smoothstep(.1,-1.,f);
 float cr=fb(vec2(m.x*17.,m.y*24.)+sd);H+=.0016*(cr-.5)*(isHide+isPlait+isFur)*(1.-uX2.x);}
/* rush (0): a plaited waistband, then loose strands that hang side by side, each its own colour, with dark between them */
if(mat<.5&&strand<.5){float dt=1.-smoothstep(.0016,.0045,px);
  if(uv.y<.12){vec2 q=vec2(m.x/.011,m.y/.0085);float co=floor(q.x),sg=mod(co,2.)<.5?1.:-1.,fx=fract(q.x)-.5,fy=fract(q.y+sg*fx*.9)-.5;float hh=sqrt(max(0.,1.-4.*fy*fy))*sqrt(max(0.,1.-3.2*fx*fx));H+=.0016*hh*dt;occ*=mix(.8,.5+.5*hh,dt);c*=.84+.3*h21(vec2(co,floor(q.y+sg*fx*.9)));}
  else{float su=m.x/.0052+sin(m.y*19.+n11(m.x*40.)*7.)*.35+n11(m.x*31.+sd)*2.;float id=floor(su),fx=fract(su)-.5;float hh=sqrt(max(0.,1.-3.6*fx*fx));float lay=h11(id*1.3+sd);H+=(.0012*hh+.0016*lay)*dt;occ*=mix(.86,(.42+.58*hh)*(.72+.28*lay),dt);
    c*=mix(1.,.66+.56*h11(id+sd*3.),dt);c=mix(c,uC1,step(.8,h11(id*2.7+sd))*.55*dt);c*=.94+.1*n21(vec2(id,m.y*30.));}}
/* palm (1): split leaf strips, folded along the rib, some dyed */
if(isPalm>.5&&strand<.5){float sx=m.x/.021+n21(vec2(m.x*9.,m.y*2.)+sd)*.5;float id=floor(sx),fx=fract(sx)-.5;float dt=1.-smoothstep(.005,.014,px);H+=.0032*(.5-abs(fx))*2.*dt+.0012*h11(id+sd)*dt;occ*=mix(.9,.55+.45*smoothstep(.5,.3,abs(fx)),dt);c*=.74+.42*h11(id+sd);c=mix(c,uC1,step(.62,h11(id*1.9+sd))*.7);c*=.93+.1*n21(vec2(m.x*330.,m.y*9.));}
if(isBroc>.5){/* brocade: a fine satin weave, then a woven damask of gold flowers and scrolling vines (C1) outlined dark (C2), worn bare at the hem and folds */
  c*=.94+.06*step(.5,fract(m.x*140.+step(.5,fract(m.y*140.))*.5));vec2 q=vec2(m.x/.085,m.y/.11);float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 cf=fract(q)-.5;vec2 ci=floor(q);
  float r=length(cf*vec2(1.,1.25));float a=atan(cf.y,cf.x);float pet=.2+.07*cos(a*6.)+.025*cos(a*12.+1.);float flower=1.-smoothstep(pet-.015,pet+.01,r);float eye=1.-smoothstep(.04,.06,r);
  float vine=ink(cf.y-.33*sin(cf.x*6.283+row),.035)*step(.22,r);float leaf=ink(length((cf-vec2(.3,.22*sign(sin(row*1.7))))*vec2(1.,2.2))-.07,.03);
  float gold=max(flower*(1.-eye*.6),max(vine,leaf*.8));float wear=smoothstep(.55,1.,uv.y)*.45+.25*smoothstep(.55,.8,n21(m*vec2(5.,3.)+sd));c=mix(c,uC1*(.88+.24*br2),gold*(1.-wear));
  c=mix(c,uC2,ink(r-pet,.012)*.75*(1.-wear));c*=1.-.25*ink(fract(m.y*3.)-.5,.006);}
if(isNet>.5){c*=.82+.3*n21(vec2(m.x*90.,m.y*30.)+sd);vec2 q=vec2(m.x*16.,m.y*14.);float knot=length(fract(q+.5)-.5);c=mix(c,uC1*.85,(1.-smoothstep(.12,.2,knot))*.7);c*=1.-.25*ink(fract((m.x*16.+m.y*14.)*.5)-.5,.06);}
/* v118 the mainland cloths. strip (8): Ndasaro narrow-loom cotton, strips about 13 cm wide sewn edge to edge, each strip its own
   stripes or checks of indigo (C1) on undyed cream (C0), the seams whipped in dark thread (C2), the indigo uneven where it was dipped */
if(isStrip>.5){float sx=m.x/.13;float si=floor(sx);float sf=fract(sx);float kind=h11(si+sd*1.3);c*=.96+.06*step(.5,fract(m.y*120.+step(.5,fract(m.x*120.))*.5));
  float dip=.85+.3*n21(vec2(si*3.1,m.y*1.7)+sd);
  if(kind<.4){float w=fract(sf*5.);c=mix(c,uC1*dip,step(.62,w)*.9);c=mix(c,uC1*dip*.75,ink(sf-.5,.06)*.9);}
  else if(kind<.75){vec2 q=vec2(sf*4.,m.y/.033);float ck=step(.5,fract(q.x))+step(.5,fract(q.y));c=mix(c,uC1*dip,mod(ck,2.)*.92);}
  else{c=mix(c,uC1*dip,.92);c=mix(c,uC0*.95,ink(fract(sf*3.)-.5,.08)*.8);}
  float seam=ink(sf,.025)+ink(sf-1.,.025);c*=1.-.35*seam;c=mix(c,uC2,seam*step(.5,fract(m.y*55.))*.75);}
/* band (9): Talowe narrow-loom cloth in horizontal bands of brick red (C1), indigo (C2) and cream (C0), small woven zigzags and diamonds
   in the cream bands, a fine weft rib everywhere, the strip seams every 10 cm */
if(isBand>.5){float yb=m.y/.07;float bi=floor(yb);float bf=fract(yb);float k=mod(bi,4.);vec3 bc=k<.5?uC1:k<1.5?uC0:k<2.5?uC2:uC0;c=bc*(.86+.2*br+.06*br2);
  c*=.94+.07*step(.5,fract(m.y*160.));if(k>.5&&k<1.5){float z=.5+.3*(zig(m.x/.035)*2.-1.);c=mix(c,uC1*.95,step(abs(bf-z),.12)*.9);}
  if(k>2.5){vec2 dq=vec2(m.x/.05,bf);vec2 df=vec2(fract(dq.x)-.5,dq.y-.5);float dd=abs(df.x)+abs(df.y)*.8;c=mix(c,uC2,ink(dd-.3,.06)*.95);c=mix(c,uC1,step(dd,.1)*.9);}
  c*=1.-.28*(ink(bf-.02,.03)+ink(bf-.98,.03));float sx=fract(m.x/.1);c*=1.-.25*(ink(sx,.03)+ink(sx-1.,.03));}
/* bark (10): beaten bark cloth: fibre running along the length, the mallet's ribs across it, thin places almost through, darker veins */
if(isBark>.5){c*=.82+.3*n21(vec2(m.x*220.,m.y*14.)+sd);float rib=ink(fract(m.y*38.+.3*n21(m*vec2(6.,2.)+sd))-.5,.18);c*=1.-.18*rib;
  float thinP=smoothstep(.72,.86,n21(m*vec2(14.,9.)+sd*2.));c=mix(c,c*1.25,thinP*.6);c=mix(c,uC1*.8,smoothstep(.78,.92,n21(vec2(m.x*40.,m.y*3.)+sd+5.))*.5);}
/* wool (11): issued coarse undyed wool or linen: an uneven tabby with slubs, grey-brown, dirt and sweat dark in the folds */
if(isWool>.5){float wv=step(.5,fract(m.x*90.))+step(.5,fract(m.y*90.));c*=.9+.08*mod(wv,2.);c*=.86+.22*n21(vec2(m.x*30.,m.y*240.)+sd);c*=1.-.15*smoothstep(.65,.9,n21(m*vec2(4.,7.)+sd+11.));}
if(isPlait>.5){float dt=1.-smoothstep(.0012,.0036,px);vec2 q=vec2(m.x,m.y)/.0066;float rw=floor(q.y);float fx=fract(q.x*.5+rw*.5)-.5,fy=fract(q.y)-.5;float hh=(1.-3.2*fx*fx)*(1.-3.4*fy*fy);H+=.0011*max(0.,hh)*dt;occ*=mix(.92,.62+.38*max(0.,hh),dt);c*=.88+.2*h21(vec2(floor(q.x*.5+rw*.5),rw)+sd)*dt;}
/* goatskin (2): patches from different goats, the hair left on and rubbed thin, sewn edge over edge with thick plant cord */
if(isHide>.5){vec2 w=m+vec2(n21(m*9.+sd)-.5,n21(m*9.+sd+5.)-.5)*.05;vec3 pt2=patch21(w+sd*1.7,mix(.27,.2,step(.5,uHem.z)));float dt=1.-smoothstep(.0006,.0022,px);
  float mk=smoothstep(.42,.6,fb(m*vec2(5.5,4.2)+pt2.x*31.+sd)+(pt2.x-.5)*.34);c=mix(c*(.86+.3*pt2.x),uC1*(.84+.3*br),mk*(1.-uX2.x)*.8);
  float hr=n21(vec2(m.x*430.+n21(m*31.)*6.,m.y*46.)+sd);H+=.0007*hr*dt;c*=mix(1.,.8+.38*hr,dt*.8);c*=.9+.16*n21(m*vec2(60.,34.)+sd);
  if(uX2.x<.5&&uX.w<.5){float e=pt2.y,st=1.-smoothstep(.0011,.004,px);H-=.0022*(1.-smoothstep(.0,.0045,e));occ*=1.-.45*(1.-smoothstep(.0,.005,e));c=mix(c,vec3(.6,.49,.35),(1.-smoothstep(.0035,.0075,e))*.5);
    float s=fract(pt2.z/.017+e*22.)-.5;float sw=(1.-smoothstep(.13,.2,abs(s)))*(1.-smoothstep(.0085,.0105,e));H+=.0024*sw*(1.-9.*s*s)*st;c=mix(c,vec3(.52,.40,.25)*(.8+.3*br2),sw*mix(.55,.95,st));}
if(uX.y>1.5){float sy=fract(m.y*3.2-.3);float strip=step(.42,sy)*step(sy,.58);c=mix(c,uC1*.8*(.9+.2*br2),strip);float sl=step(.5,fract(m.x*55.));c=mix(c,uC2*1.3,(ink(sy-.44,.012)+ink(sy-.56,.012))*sl*.8);}}
/* fleece (3): curled locks that hang in rows, dark at the root and pale at the tip */
if(isFur>.5){float dt=1.-smoothstep(.004,.014,px);vec2 w=m+vec2(fb(m*11.+sd)-.5,fb(m*9.+sd+6.)-.5)*.075;float hh=0.,id=0.,tp=0.;
  for(int k=0;k<2;k++){float kk=float(k);vec2 q=vec2(w.x*(27.+kk*13.)+kk*.37,w.y*(13.+kk*6.));float cx=floor(q.x);q.y+=h11(cx*1.7+sd+kk*9.)*7.;float cy=floor(q.y);vec2 f=vec2(q.x-cx-.5,q.y-cy);float r=h21(vec2(cx,cy)+sd+kk*5.);f.x+=sin(f.y*5.+r*6.)*.2;float lk=max(0.,1.-3.9*f.x*f.x)*smoothstep(0.,.3,f.y)*(1.-.75*smoothstep(.72,1.,f.y+abs(f.x)*.6));lk*=.75+.35*r;if(lk>hh){hh=lk;id=r;tp=f.y;}}
  float str=n21(vec2(w.x*260.+id*40.,w.y*30.));H+=(.0075*hh+.0014*str)*dt;occ*=mix(.86,.4+.6*hh,dt);c*=mix(1.,(.66+.42*tp)*(.82+.32*id)*(.8+.34*str),dt);
  c=mix(c,uC1*1.05,smoothstep(.45,.75,fb(m*vec2(4.,3.)+sd))*.6);c=mix(c,uC2,smoothstep(.6,.85,n21(m*vec2(2.6,1.8)+sd+9.))*.55);}
/* hair (5): strands, a little grey and sun at the ends */
if(isHair>.5){c*=.8+.35*n21(vec2(m.x*140.,m.y*6.)+sd);c=mix(c,c*1.25,smoothstep(.6,1.,uv.y)*.25);}
/* tiers: a lower tier in the second colour with an inked, ragged join */
if(uHem.x>0.){float tb=uHem.x+(hj-.5)*.05+.012*sin(m.x*21.);float t=smoothstep(tb-.006,tb+.006,uv.y);c=mix(c,uC1*(.86+.22*br),t);occ*=1.-.4*ink(uv.y-tb,.02);
}
/* a second hide wrapped over the first and tucked in the belt: one colour, a torn edge, and the shade it throws */
if(uPan.w>.5&&strand<.5){float du=(abs(fract(uv.x-uPan.x+.5)-.5)-uPan.y)*uSz.x;float rg=(fb(vec2(m.y*13.,sd))-.5)*.035;float dv=(uv.y-uPan.z)*uSz.y+(fb(vec2(m.x*15.,sd+4.))-.5)*.06;float ed=max(du+rg,dv);float in1=1.-smoothstep(-.0015,.0015,ed);
  float hr=n21(vec2(m.x*390.,m.y*41.)+sd);vec3 k=uC4*(.78+.3*fb(m*vec2(14.,9.)+sd+2.)+.14*hr);k=mix(k,vec3(.62,.5,.36),smoothstep(-.012,-.002,ed)*.45);c=mix(c,k,in1);H+=.0045*in1;occ*=1.-(1.-in1)*.5*(1.-smoothstep(.0,.022,ed));}
/* painted patterns: 1 zigzag bands, 2 diamonds, 3 border band at the hem, 4 vertical zigzag panels (Kellan), 5 strips */
float pt=uPat.x;vec3 pc=uC2;
if(pt>.5&&pt<1.5){vec2 m=mw;float worn=.6+.4*smoothstep(.22,.6,fb(m*31.+sd));float yb=m.y/.11;float bi=floor(yb);float f=fract(yb);if(mod(bi,2.)>.5){float z=.5+.26*(zig(m.x/.05)*2.-1.);float fill=smoothstep(.13,.09,abs(f-z));
    float dots=(1.-smoothstep(.05,.08,length(vec2(fract(m.x/.05)-.5,(f-.15)*.6))))+(1.-smoothstep(.05,.08,length(vec2(fract(m.x/.05)-.5,f-.88))));c=mix(c,pc*(.9+.5*br),clamp(fill+dots,0.,1.)*.86*worn);}
  else{c=mix(c,uC1,.22*worn);}}
if(pt>1.5&&pt<2.5){vec2 m=mw;vec2 dq=vec2(m.x/.065,m.y/.08);vec2 df=fract(dq)-.5;float dd=abs(df.x)+abs(df.y);c=mix(c,pc*1.4,ink(dd-.38,.06)*.55);c=mix(c,uC1*.9,step(dd,.2)*step(.5,mod(floor(dq.x)+floor(dq.y),2.))*.5);}
if(pt>2.5&&pt<3.5){vec2 m=mw;float b0=.74,b1=.86;float f=(uv.y-b0)/(b1-b0);if(f>0.&&f<1.){float z=.5+.3*(zig(m.x/.06)*2.-1.);c=mix(c,pc*(.9+.4*br),smoothstep(.17,.13,abs(f-z))*.8);}}
if(pt>3.5&&pt<4.5){vec2 m=mw;float xb=m.x/.11;float bi=floor(xb);float f=fract(xb);if(mod(bi,2.)>.5){float z=.5+.24*(zig(m.y/.06)*2.-1.);float fill=step(abs(f-z),.11);c=mix(c,pc*(.9+.4*br),fill*.82*(.6+.4*smoothstep(.22,.6,fb(m*31.+sd))));}}
if(pt>4.5){float sy=fract(m.y*2.6);c=mix(c,uC1*.82,step(.46,sy)*step(sy,.58));float stc=step(.5,fract(m.x*60.));c=mix(c,pc*1.3,(ink(sy-.46,.01)+ink(sy-.58,.01))*stc*.8);}
/* mends: a darker patch sewn on with big stitches */
if(uX.z>.5){vec2 mq=m-vec2(uSz.x*.62,uSz.y*.45);mq+=vec2(n21(m*14.+sd),n21(m*14.+sd+3.))*.02-.01;vec2 a=abs(mq)-vec2(.055+.012*sin(mq.y*40.),.04+.01*sin(mq.x*33.));float box=max(a.x,a.y);if(box<0.){c=mix(c,uC1*.78*(.9+.2*br2),.9);}float edge=ink(box,.008);float st=step(.5,fract((mq.x+mq.y)*40.));c=mix(c,uC2*1.2,edge*st*.9);}
if(uX.w>.5){float fl=.42+.06*sin(uv.x*6.283);c*=uv.y<fl?1.08:.92;c=mix(c,uC2,ink(uv.y-fl,.025)*.9);c=mix(c,uC2*1.4,ink(uv.y-fl+.06,.012)*step(.5,fract(uv.x*14.))*.8);float tg=ink(length(vec2((uv.x-.5)*uSz.x,(uv.y-fl-.04)*uSz.y)),.009);c=mix(c,vec3(.8,.74,.62),tg);c*=1.-.4*(ink(uv.x,.05)+ink(uv.x-1.,.05));}
/* frayed fringe: knotted heads, then lighter frayed tips */
if(strand>.5){c*=.86+.18*fract(strand*7.3);c=mix(c,uC2,ink(uv.y-vF-.01,.01)*.85);c=mix(c,c*1.22,smoothstep(vF+fr*.4,vEnd,uv.y)*.45);}
if(uX2.y>.5){float hf=smoothstep(.42,.58,uv.x+(fb(m*7.+sd)-.5)*.22);c=mix(c,c*uC1/max(uC0,vec3(.05)),hf);}/* a cape made of two animals */
/* the inside: fur side in on tamarcos, raw flesh side on hide, the same weave elsewhere */
if(!gl_FrontFacing&&isHair<.5){c=uC3*(.82+.22*n21(m*vec2(60.,10.)+sd));if(isFur+isHide>.5)c*=.8+.3*n21(vec2(m.x*110.,m.y*12.));}
/* the top edge: a rolled, stitched collar on capes and a waistband on skirts */
occ*=1.-.35*(1.-smoothstep(.0,.05,uv.y))*(1.-isHair);
if(uX2.x>.5){float a=uv.x*6.2832;float y=uv.y*3.2+.42*sin(a+sd)+.2*sin(a*2.+sd*2.);float wr=fract(y);float cr=fb(vec2(m.x*34.,y*5.)+sd);H+=.0045*sqrt(max(0.,wr*(1.-wr)*4.))+.002*cr;occ*=.5+.5*smoothstep(0.,.22,wr);c*=.8+.34*cr;c=mix(c,c*1.35,smoothstep(.55,.9,wr)*.4);float bt=uv.y-.52-.05*sin(a+sd*3.);float b1=1.-smoothstep(.09,.12,abs(bt));H+=.005*b1*sqrt(max(0.,1.-bt*bt*70.));occ*=1.-.45*(1.-b1)*(1.-smoothstep(.11,.22,abs(bt)));c=mix(c,uC1*(.8+.34*cr),b1);}
/* ---- light ---- */
vec3 n=normalize(vN);vec3 V=normalize(vV);if(dot(n,V)<0.)n=-n;
/* sash (uX2.x): wraps of soft leather wound round the waist, each lying over the last */
${der ? `{vec3 sx=dFdx(vW),sy=dFdy(vW),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 g=(dFdx(H)*r1+dFdy(H)*r2)*sign(dt)/max(abs(dt),1e-9);g*=min(1.,1.3/max(length(g),.0001));n=normalize(n-g*(gl_FrontFacing?1.:.5));}` : ''}
vec3 Ld=length(uSunD)>.1?normalize(uSunD):normalize(vec3(.4,.8,-.45));float nl=dot(n,Ld);float key=uShade*uSunUp;
float wrap=mix(.42,.28,isHide);float d=clamp((nl+wrap)/(1.+wrap),0.,1.);
float s=.46+.54*d*key+.28*(1.-key)*(n.y*.5+.5);vec3 warm=mix(vec3(1.),uSunC,d*key);vec3 hemi=mix(vec3(.80,.74,.66),vec3(1.03,1.03,1.05),n.y*.5+.5);
vec3 lit=(max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL);
/* folds and contact: where the simulation pressed cloth into the body or bunched it, and under the collar */
float ao=mix(.58,1.,vAO)*occ;
/* light through thin rush, palm and hair when the sun is behind it */
float thin=uMat.y;float tr=thin*pow(max(dot(-V,Ld),0.),3.)*(.35+.65*(1.-abs(nl)))*key;
/* suede and fur catch light at grazing angles; hair has two highlights along the strand */
float fz=pow(1.-max(dot(n,V),0.),2.4);vec3 sheen=uMat.z*fz*(lit*.45+uSunC*key*max(nl+.3,0.)*.5);
vec3 spec=vec3(0.);if(isHair>.5){vec3 T=normalize(vT-n*dot(vT,n));vec3 H=normalize(Ld+V);float th=dot(T,H);float s1=pow(sqrt(max(0.,1.-th*th)),70.)*.35;float s2=pow(sqrt(max(0.,1.-(th-.25)*(th-.25))),24.)*.25;spec=(uSunC*s1+c*s2*2.)*key*step(0.,nl)+lit*.05*s1;}
if(isHide>.5){vec3 H=normalize(Ld+V);spec=uSunC*pow(max(dot(n,H),0.),18.)*.07*key*br2;}
if(isBroc>.5){vec3 H=normalize(Ld+V);float g=step(.62,dot(c,vec3(.25,.5,.25))/max(.01,dot(uC1,vec3(.25,.5,.25))));spec=(uSunC*pow(max(dot(n,H),0.),40.)*.5*g+uSunC*pow(max(dot(n,H),0.),8.)*.05)*key+lit*.04*g*fz;}
float back=pow(max(dot(-V,Ld),0.),3.)*pow(1.-max(dot(n,V),0.),2.)*key*(1.-smoothstep(.25,.6,Ld.y));
vec3 col=c*lit*s*hemi*ao*warm+c*uSunC*tr*1.35*lit+sheen*c*1.6+spec+c*uSunC*back*.8*lit;
/* firelight on the hem reads warmer and the inside of the cloth glows a little where it is thin */
col+=c*vec3(1.,.62,.32)*uBL*.25*thin*(1.-max(dot(n,V),0.));
if(uRim.w>0.){float rr=pow(1.-max(dot(n,V),0.),2.2)*max(dot(n,normalize(uRim.xyz)),0.);col+=c*vec3(1.05,1.,.95)*rr*uRim.w;}
gl_FragColor=vec4(post(col,vD),uA);}`;
  ISW117.prog = mkProg(vs, fs); return ISW117.prog;
}
const ISW117_MAT = { rush: 0, palm: 1, hide: 2, fur: 3, plait: 4, hair: 5, brocade: 6, net: 7, strip: 8, band: 9, bark: 10, wool: 11 };
const ISW117_PAT = { none: 0, zig: 1, diamond: 2, border: 3, zigv: 4, strips: 5 };
function isw117Col(k, fb) { return Array.isArray(k) ? k : ISW117_C[k] || ISW117_C[fb] || ISW117_C.tan; }
/* vertex data from the particles: positions, smooth normals, uv, fold and contact shade, strand tangent */
function isw117Fill(pc, sc) {
  const C = pc.C, R = pc.R, Cv = pc.Cv, p = pc.p, out = pc.vd, nrm = pc.nrm, closed = pc.closed;
  const id = (a, r) => (closed ? ((a % C) + C) % C : Math.max(0, Math.min(C - 1, a))) * R + Math.max(0, Math.min(R - 1, r));
  for (let a = 0; a < C; a++) for (let r = 0; r < R; r++) { const i = a * R + r, A = id(a + 1, r), Bq = id(a - 1, r), U = id(a, r + 1), Dq = id(a, r - 1);
    const ux = p[A * 3] - p[Bq * 3], uy = p[A * 3 + 1] - p[Bq * 3 + 1], uz = p[A * 3 + 2] - p[Bq * 3 + 2], vx = p[U * 3] - p[Dq * 3], vy = p[U * 3 + 1] - p[Dq * 3 + 1], vz = p[U * 3 + 2] - p[Dq * 3 + 2];
    let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = Math.hypot(nx, ny, nz) || 1; nx *= pc.flip / l; ny *= pc.flip / l; nz *= pc.flip / l; nrm[i * 3] = nx; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = nz; }
  /* fold shade: horizontal compression against the rest width */
  for (let a = 0; a < Cv; a++) { const ar = closed ? a % C : a; for (let r = 0; r < R; r++) { const i = ar * R + r, o = (a * R + r) * 13;
      out[o] = p[i * 3]; out[o + 1] = p[i * 3 + 1]; out[o + 2] = p[i * 3 + 2]; out[o + 3] = nrm[i * 3]; out[o + 4] = nrm[i * 3 + 1]; out[o + 5] = nrm[i * 3 + 2];
      out[o + 6] = a / (Cv - 1); out[o + 7] = r / (R - 1);
      const A = id(ar + 1, r), Bq = id(ar - 1, r), rw = Math.hypot(pc.restM[A * 3] - pc.restM[Bq * 3], pc.restM[A * 3 + 2] - pc.restM[Bq * 3 + 2]) * sc || 1, cw = Math.hypot(p[A * 3] - p[Bq * 3], p[A * 3 + 1] - p[Bq * 3 + 1], p[A * 3 + 2] - p[Bq * 3 + 2]);
      const fold = Math.max(0, Math.min(1, (cw / rw - .45) / .5)); out[o + 8] = Math.max(.15, Math.min(1, (.55 + .45 * fold) * (1 - .38 * pc.hit[i]))); out[o + 9] = 0;
      const U = id(ar, r + 1), Dq = id(ar, r - 1); let tx = p[U * 3] - p[Dq * 3], ty = p[U * 3 + 1] - p[Dq * 3 + 1], tz = p[U * 3 + 2] - p[Dq * 3 + 2]; const tl = Math.hypot(tx, ty, tz) || 1; out[o + 10] = tx / tl; out[o + 11] = ty / tl; out[o + 12] = tz / tl; } }
}
function isw117Buffers(pc) {
  if (!pc.vb) { pc.vb = gl.createBuffer(); pc.gpuBytes131 = 0; }
  if (!pc.ib) { const R = pc.R, Cv = pc.Cv, I = []; for (let a = 0; a < Cv - 1; a++) for (let r = 0; r < R - 1; r++) { const i0 = a * R + r, i1 = (a + 1) * R + r, i2 = (a + 1) * R + r + 1, i3 = a * R + r + 1; if (pc.flip < 0) I.push(i0, i1, i2, i0, i2, i3); else I.push(i0, i2, i1, i0, i3, i2); }
    pc.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pc.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); pc.ni = I.length; }
  gl.bindBuffer(gl.ARRAY_BUFFER, pc.vb);
  /* Codex 1.3.1: reuse the garment allocation instead of orphaning every frame. */
  if (pc.gpuBytes131 !== pc.vd.byteLength) { gl.bufferData(gl.ARRAY_BUFFER, pc.vd, gl.DYNAMIC_DRAW); pc.gpuBytes131 = pc.vd.byteLength; }
  else gl.bufferSubData(gl.ARRAY_BUFFER, 0, pc.vd);
}
/* outward normals and front faces: decided once on the first frame, against the direction away from the body's axis */
function isw117Orient(pc, B) {
  const p = pc.p, R = pc.R, C = pc.C, a = Math.floor(C / 2), r = Math.floor(R / 2), i = a * R + r; const c = [0, 0, 0]; isw117Xf(B, pc.pinB * 16, 0, 0, 0, c);
  const A = (pc.closed ? (a + 1) % C : Math.min(C - 1, a + 1)) * R + r, Bq = (pc.closed ? (a - 1 + C) % C : Math.max(0, a - 1)) * R + r, U = a * R + Math.min(R - 1, r + 1), Dq = a * R + Math.max(0, r - 1);
  const ux = p[A * 3] - p[Bq * 3], uy = p[A * 3 + 1] - p[Bq * 3 + 1], uz = p[A * 3 + 2] - p[Bq * 3 + 2], vx = p[U * 3] - p[Dq * 3], vy = p[U * 3 + 1] - p[Dq * 3 + 1], vz = p[U * 3 + 2] - p[Dq * 3 + 2];
  const nx = vy * uz - vz * uy, nz = vx * uy - vy * ux, ox = p[i * 3] - c[0], oz = p[i * 3 + 2] - c[2];
  pc.flip = nx * ox + nz * oz >= 0 ? 1 : -1;
  /* the triangle i0,i1,i2 winds as cross(u, v) = -n0: flip the index order so outward faces are front faces */
  pc.flip = pc.flip; pc.wind = 1;
}
function isw117Uniforms(pr, pc, look, dn, age) {
  const sp = pc.spec, L = look.L, u = pr.u, f3 = (n, c) => { if (u[n]) gl.uniform3f(u[n], c[0], c[1], c[2]); };
  let c0 = isw117Col(sp.c0, 'tan'), c1 = isw117Col(sp.c1, 'brown'), c2 = isw117Col(sp.c2, 'ink'), c3 = isw117Col(sp.c3, sp.c1 || 'brown');
  if (pc.kind === 'hair') { const hc = hairCol(dn, age ?? 30); c0 = hc; c1 = hc.map(v => v * .7); c2 = hc.map(v => v * .5); c3 = hc.map(v => v * .8); }
  /* a Pale One still wears what they wore when they turned: the same pieces gone to rags, faded and filthy */
  const rag = look.rag ? 1 : 0; if (rag) { const fade = c => c.map(v => (v * .55 + .2) * .72); c0 = fade(c0); c1 = fade(c1); c3 = fade(c3); }
  f3('uC0', c0); f3('uC1', c1); f3('uC2', c2); f3('uC3', c3);
  const mat = ISW117_MAT[pc.mat] ?? 0, isCape = pc.kind === 'cape';
  let pat = ISW117_PAT[sp.pat || 'none'] || 0; if (sp.border) pat = 3;
  const fringe = pc.kind === 'tie' ? .3 : sp.fringe || 0, tatter = (sp.tatter ?? .06) + (look.rag && pc.kind !== 'hair' ? .3 : 0);
  if (u.uPat) gl.uniform4f(u.uPat, pat, 0, fringe, tatter);
  const thin = { rush: .75, palm: .85, plait: .55, hide: .18, fur: .3, hair: .6, brocade: .25, net: .9, strip: .5, band: .45, bark: .4, wool: .3 }[pc.mat] || .5, sheen = { hide: .45, fur: .9, hair: .3, rush: .15, palm: .2, plait: .2, brocade: .6, net: .15, strip: .12, band: .14, bark: .2, wool: .1 }[pc.mat] || .2;
  if (u.uMat) gl.uniform4f(u.uMat, mat, thin, sheen, (Number(dn.uid) % 97) * .37 + pc.layer * 3.1);
  const tier = pc.kind === 'skirt' ? (sp.tier || 0) : 0, strands = pc.kind === 'tie' ? 120 : mat === 0 ? 190 : mat === 3 ? 95 : mat === 7 ? 70 : 85, seams = isCape && pc.mat === 'hide' ? (sp.seams || 6) : 0;
  if (u.uHem) gl.uniform4f(u.uHem, tier, strands, seams, look.rag ? 1.6 : pc.kind === 'skirt' || pc.kind === 'over' ? 1 : isCape ? .6 : .2);
  if (u.uX) gl.uniform4f(u.uX, isCape && pc.mat === 'hide' ? 1 : 0, isCape && pc.mat === 'hide' && sp.pat === 'strips' ? 1 : 0, sp.mend || look.rag ? 1 : 0, pc.kind === 'pouch' ? 1 : 0);
  const pn = sp.panel; if (u.uPan) gl.uniform4f(u.uPan, pn ? pn.at : 0, pn ? pn.w : 0, pn ? pn.len : 0, pn ? 1 : 0);
  if (pn && u.uC4) { const c4 = isw117Col(pn.c, 'brown'), k = rag ? .6 : 1; gl.uniform3f(u.uC4, c4[0] * k, c4[1] * k, c4[2] * k); }
  if (u.uX2) gl.uniform4f(u.uX2, sp.sash ? 1 : 0, sp.half ? 1 : 0, 0, 0);
  /* physical size of the piece, so every pattern has the same scale on everyone */
  if (u.uSz) { const K = look.Kk || 1; gl.uniform2f(u.uSz, pc.sizeU || 1, pc.sizeV || .6); }
}
function isw117Size(pc, sc) {
  const p = pc.p, R = pc.R, C = pc.C; let w = 0; const r = Math.floor(R / 2);
  for (let a = 0; a < C - (pc.closed ? 0 : 1); a++) { const i = a * R + r, j = ((a + 1) % C) * R + r; w += Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]); }
  let h = 0; for (let k = 1; k < R; k++) { const i = k, j = k - 1; h += Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]); }
  pc.sizeU = pc.sizeU ? pc.sizeU * .9 + w * .1 : w; pc.sizeV = pc.sizeV ? pc.sizeV * .9 + h * .1 : h;
}
/* v118 claudeB (A03): other bodies. Every drawn person leaves a few spheres (hips, belly, chest, head, knees, wrists) for one frame,
   so a skirt or cape pushes off a person lying at the wearer's feet, someone being carried over the shoulder, or a captive
   pressed against them. Coarse on purpose: 8 spheres per body, only bodies within 2.2 m of the wearer, nearest 4 bodies. */
const ISW118_OTH = new Map(), ISW118_BONES = [[0, .15], [11, .14], [1, .16], [2, .12], [8, .085], [10, .085], [4, .06], [6, .06]];
function isw118Capture(dn, x, z) { const B = HU.bones; if (!B || B.length < 56 * 16 || !dn || dn.uid == null) return; const uid = Number(dn.uid); let o = ISW118_OTH.get(uid); if (!o) { o = { f: 0, x: 0, z: 0, s: new Float32Array(ISW118_BONES.length * 4) }; ISW118_OTH.set(uid, o); }
  o.f = ISW117.frame; o.x = x; o.z = z; const sc = Math.hypot(B[0], B[1], B[2]) || 1; for (let i = 0; i < ISW118_BONES.length; i++) { const b = ISW118_BONES[i][0] * 16; o.s[i * 4] = B[b + 12]; o.s[i * 4 + 1] = B[b + 13]; o.s[i * 4 + 2] = B[b + 14]; o.s[i * 4 + 3] = ISW118_BONES[i][1] * sc; } }
function isw118Gather(st, uid, x, z) { const out = st.oth || (st.oth = new Float32Array(4 * ISW118_BONES.length * 4)); let n = 0, bodies = 0;
  if (S.side117 !== false) for (const [k, o] of ISW118_OTH) { if (k === uid || ISW117.frame - o.f > 2 || Math.abs(o.x - x) > 2.2 || Math.abs(o.z - z) > 2.2) continue; out.set(o.s, n * 4); n += ISW118_BONES.length; if (++bodies >= 4) break; }
  st.othN = n; if (ISW118_OTH.size > 300) for (const [k, o] of ISW118_OTH) if (ISW117.frame - o.f > 120) ISW118_OTH.delete(k); }
HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z) { try { isw118Capture(dn, x, z); } catch (_) {} }, { id: 'drawHumanMesh@cloth118-capture', owner: 'claudeB', order: 850000 });
function isw117Draw(dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
  if (S.cloth117 === false || !L || !L.vp) return;
  const look0 = isw117LookOf(dn, age); if (!look0) return; const lookW = isw117Warm(dn, look0, Math.hypot(x - camEx, z - camEz), x, z), look = opts && opts.pale ? Object.assign({}, lookW, { rag: 1 }) : lookW;
  const P = ISW117.prof.get(Number(dn.uid)); if (!P) return;
  const st = isw117State(dn, look, P, !!(opts && opts.pose117)); if (!st.pieces.length) return;
  const t0 = performance.now(), now = t0 / 1000, B = HU.bones;
  if (!B || B.length < 56 * 16) return;
  const dist = Math.hypot(x - camEx, z - camEz), q0 = (S.quality ?? 1) === 0 || !!window.EsmaruPerf131?.enabled(); st.dist = dist;
  /* the budget: full physics for the nearest few (ISW117.tier, set each frame by distance rank), lighter for the rest, a still drape far off */
  const cine = !!(opts && (opts.cine69 || opts.viewmodel63)); let lod = dist > (q0 ? 18 : 34) ? 2 : (st.tier || 0) >= 1 || dist > (q0 ? 10 : 16) ? 1 : 0; if (cine) lod = 0;
  const half = !cine && (st.tier || 0) >= 2 && (ISW117.frame & 1) === (st.uid & 1);
  st.ground = y; st.seen = t0;
  /* one physics step per rendered frame, however many times the person is drawn (water reflection, mirror) */
  if ((st.f !== ISW117.frame && !half) || t0 - (st.tStep || 0) > 55) {
    const dt = st.tStep ? Math.min(.6, (t0 - st.tStep) / 1000) : 1 / 60; st.tStep = t0; st.f = ISW117.frame;
    const ts = performance.now(); try { isw118Gather(st, Number(dn.uid), x, z); isw117Step(st, B, dt, opts && (opts.cine69 || opts.viewmodel63) ? Math.min(lod, 0) : lod, null); } catch (err) { ISW117.stat.err = String(err && err.message || err); return; }
    ISW117.stat.simMs = (ISW117.stat.simMs || 0) + performance.now() - ts; ISW117.stat.steps = (ISW117.stat.steps || 0) + 1;
    if (!st.init) { for (const pc of st.pieces) isw117Orient(pc, B); st.init = true; }
  }
  const pr = isw117Prog(); if (!pr) return; const u = pr.u, a = pr.a, sc = Math.hypot(B[0], B[1], B[2]) || 1;
  gl.useProgram(pr.p);
  gl.uniformMatrix4fv(u.uVP, false, L.vp); gl.uniform3f(u.uCam, camEx, camEy, camEz);
  gl.uniform3fv(u.uSkyCol, L.sc); gl.uniform1f(u.uSkyLevel, L.lvl); gl.uniform1f(u.uAmb, L.amb); gl.uniform1f(u.uSunF, L.sunF); gl.uniform1f(u.uBL, L.bl); gl.uniform1f(u.uA, L.a ?? 1);
  try { bodyLightU(pr, x, z, L); } catch (_) {} setFogU(pr, L.fogNear, L.fogFar, L.fogCol);
  const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE);
  enableAttrs(a.aPos, a.aNor, a.aUV, a.aK, a.aT);
  const shells = !q0 && lod === 0 && dist < 12;
  for (const pc of st.pieces) { if (look.rag && (pc.kind === 'pouch' || pc.kind === 'tie')) continue;
    isw117Size(pc, sc); isw117Fill(pc, sc); isw117Buffers(pc);
    gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, 52, 0); gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, 52, 12); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, 52, 24);
    gl.vertexAttribPointer(a.aK, 2, gl.FLOAT, false, 52, 32); if (a.aT !== undefined && a.aT >= 0) gl.vertexAttribPointer(a.aT, 3, gl.FLOAT, false, 52, 40);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pc.ib);
    isw117Uniforms(pr, pc, look, dn, age);
    if (u.uShell) gl.uniform1f(u.uShell, 0); if (u.uSh) gl.uniform1f(u.uSh, 0);
    gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); ISW117.stat.draws++;
    if (shells && (pc.mat === 'fur' || pc.mat === 'hair')) for (const k of pc.mat === 'fur' ? [1, 2] : [1]) { gl.uniform1f(u.uShell, (pc.mat === 'fur' ? .0085 : .005) * k * sc); gl.uniform1f(u.uSh, k); gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); ISW117.stat.draws++; }
  }
  if (cull) gl.enable(gl.CULL_FACE);
  ISW117.shadowQ.push(st);
  /* hand the body program back the way drawHumanMesh left it */
  try { const hp = huProg(), m = meshFor(dn, age, ok, eff); gl.useProgram(hp.p); enableAttrs(hp.a.aPos, hp.a.aNor, hp.a.aCol, hp.a.aB, hp.a.aJ, hp.a.aO); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(hp.a.aPos, 3, gl.FLOAT, false, 64, 0); gl.vertexAttribPointer(hp.a.aNor, 3, gl.FLOAT, false, 64, 12); gl.vertexAttribPointer(hp.a.aCol, 3, gl.FLOAT, false, 64, 24); gl.vertexAttribPointer(hp.a.aB, 1, gl.FLOAT, false, 64, 36); gl.vertexAttribPointer(hp.a.aJ, 3, gl.FLOAT, false, 64, 40); gl.vertexAttribPointer(hp.a.aO, 3, gl.FLOAT, false, 64, 52); } catch (_) {}
  ISW117.stat.ms += performance.now() - t0;
}
HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) { try { isw117Draw(dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts || {}, L); } catch (err) { ISW117.stat.err = String(err && err.message || err); } }, { id: 'drawHumanMesh@islandwear117', owner: 'claudeB', order: 900000 });

/* ---------- 7. the frame: air, shadows, housekeeping ---------- */
HH.on('render:before', function () {
  ISW117.frame++; ISW117.settle = 2; const now = performance.now();
  const dt = ISW117.lastT ? Math.min(.1, (now - ISW117.lastT) / 1000) : .016; ISW117.lastT = now; try { air117Tick(dt); } catch (_) {}
  ISW117.shadowPrev = ISW117.shadowQ; ISW117.shadowQ = [];
  ISW117.stat.people = 0; ISW117.stat.particles = 0;
  { const act = []; for (const st of ISW117.st.values()) if (now - st.seen < 500) act.push(st); act.sort((a, b) => (a.dist || 0) - (b.dist || 0)); const q0 = (S.quality ?? 1) === 0, A = q0 ? 2 : 4, Bn = q0 ? 4 : 9;
    for (let i = 0; i < act.length; i++) act[i].tier = i < A ? 0 : i < Bn ? 1 : 2; }
  for (const [uid, st] of ISW117.st) { if (now - st.seen > 20000) { for (const pc of st.pieces) { try { if (pc.vb) gl.deleteBuffer(pc.vb); if (pc.ib) gl.deleteBuffer(pc.ib); } catch (_) {} } ISW117.st.delete(uid); continue; }
    if (now - st.seen < 500) { ISW117.stat.people++; for (const pc of st.pieces) ISW117.stat.particles += pc.N; } }
  ISW117.stat.lastMs = ISW117.stat.ms; ISW117.stat.ms = 0; ISW117.stat.lastDraws = ISW117.stat.draws; ISW117.stat.draws = 0; ISW117.stat.lastPushes = ISW117.stat.pushes; ISW117.stat.pushes = 0;
}, { id: 'render@islandwear117', owner: 'claudeB', order: 5, stage: 'render#light116' });
/* capes, skirts and hair throw their shadows into the sun or moon map, through the shadow pass's own caster hook (v117) */
function isw117Shadow(M) {
  const Q = ISW117.shadowPrev || ISW117.shadowQ; if (!Q || !Q.length || typeof L116 === 'undefined' || !L116.dprog) return; const dp = L116.dprog; gl.useProgram(dp.p); enableAttrs(dp.a.aPos); gl.uniformMatrix4fv(dp.u.uL, false, M);
  const seen = new Set(); for (const st of Q) { if (seen.has(st)) continue; seen.add(st); for (const pc of st.pieces) { if (!pc.vb || !pc.ib || !gl.isBuffer(pc.vb) || !gl.isBuffer(pc.ib) || pc.kind === 'tie' || pc.kind === 'sash') continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, pc.vb); gl.vertexAttribPointer(dp.a.aPos, 3, gl.FLOAT, false, 52, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pc.ib); gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); } }
}
HH.on('light116:shadow', function (M) { try { isw117Shadow(M); } catch (err) { ISW117.stat.shadowErr = String(err && err.message || err); } }, { id: 'islandwear117-shadow', owner: 'claudeB' });
/* the character lab has its own loop: advance the air there too */
if (typeof CHARLAB !== 'undefined' && CHARLAB.on) { (function labAir() { try { ISW117.settle = 2; const now = performance.now(); const dt = ISW117.lastT ? Math.min(.1, (now - ISW117.lastT) / 1000) : .016; ISW117.lastT = now; air117Tick(dt); ISW117.frame++; } catch (_) {} requestAnimationFrame(labAir); })(); }

/* ---------- 8. what hugs the body: skinned surface garments, beads, pouches and cords ---------- */
function isw117Surface(dn, out, kid, look) {
  if (look && look.L && look.L.main) return isw118MainSurface(dn, out, kid, look);
  if (look && look.L && look.L.mix) return isw118MixSurface(dn, out, kid, look);
  const G = [], L = look.L, fem = look.fem, vtx = i => (i == null || !MB?.pos) ? [0, 0, 0] : [MB.pos[i * 3], MB.pos[i * 3 + 1], MB.pos[i * 3 + 2]];
  const col = k => isw117Col(k, 'tan'), u = Number(dn.uid) || 3, OUT = -1;
  const grain = (i, base, edgeC, fEdge) => { const [x, y, z] = vtx(i); const n = Math.sin(x * 37 + y * 11 + u) * Math.sin(z * 29 - y * 17) * .5 + .5, s = Math.sin(y * 23 + x * 9) * .5 + .5; let c = base.map(v => v * (.88 + .12 * n + .05 * s));
    if (edgeC && fEdge != null && fEdge < .09) c = c.map((v, j) => v + (edgeC[j] - v) * (1 - fEdge / .09) * .85); return c; };
  /* under every skirt: a hide wrap, so nothing reads as bare when the cloth lifts */
  G.push({ k: 'isl-under', off: .004, hem: .01, col: col('dark'), colorAt: i => grain(i, col('dark')), f: (g, t, y, J) => g === 1 ? .3 - Math.max(0, y - (J.hpL[1] + .95)) * 2 : g === 7 ? .14 - t : OUT });
  /* tops */
  const topC = col(L.topC || 'tan'), edge = col(L.topEdge || 'dark');
  const topF = { band: (g, t, y, J, i) => { if (g !== 0) return OUT; const a = (J.shL[1] - .5) - y, b = y - (J.shL[1] - 2.0); return Math.min(a, b) * .5; },
    wrap: (g, t, y, J, i) => { if (g === 0) { const a = (J.neck[1] - .32) - y, b = y - (J.shL[1] - 2.35); return Math.min(a, b) * .5; } if (g === 2) return (J.neck[1] - .25) - y; if (g === 4) return (.16 - t) * .5; return OUT; },
    shift: (g, t, y, J, i) => { if (g === 0) return Math.min(.3, ((J.neck[1] - .36) - y) * .5); if (g === 1) return .3; if (g === 7) return (.16 - t) * .6; if (g === 4) return L.sleeves ? (.32 - t) * .5 : (.08 - t) * .5; if (g === 2) return (J.neck[1] - .3) - y; return OUT; },
    strap: (g, t, y, J, i) => { if (g !== 0 && g !== 2 && !(g === 4 && t < .07)) return OUT; const [x] = vtx(i); const ax = J.shL[0] * 1.02, ay = J.shL[1] + .2, bx = -J.hpL[0] * 1.15, by = J.hpL[1] + 1.05; const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), d = Math.abs((x - ax) * dy - (y - ay) * dx) / l; return (.42 - d) * .5; },
    /* 24 Dec: lighter tops. cross: a chest cloth with one end carried over the left shoulder; halter: a deep neck on two straps, bare at the waist */
    cross: (g, t, y, J, i) => { if (g !== 0 && g !== 2 && !(g === 4 && t < .07)) return OUT; const [x] = vtx(i), s = J.shL[0] < 0 ? -1 : 1, bd = g === 0 ? Math.min((J.shL[1] - .5) - y, y - (J.shL[1] - 2.05)) * .5 : OUT; const ax = s * Math.abs(J.shL[0]) * .8, ay = J.shL[1] + .3, bx = -s * .9, by = J.shL[1] - 1.9, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), d = Math.abs((x - ax) * dy - (y - ay) * dx) / l; return Math.max(bd, y > J.shL[1] - 2 ? (.4 - d) * .5 : OUT); },
    halter: (g, t, y, J, i) => { if (g !== 0) return OUT; const [x] = vtx(i), ax = Math.abs(x), top = J.shL[1] - .5 + .3 * Math.exp(-(ax - .72) * (ax - .72) / .06) - Math.max(0, ax - 1) * .5; return Math.min(top - y, y - (J.shL[1] - 2.25)) * .5; },
    bare: null }[L.top || 'bare'];
  /* thin straps on a chest band; a scrap of hide on the shoulder that carries the load */
  if (L.pad) G.push({ k: 'isl-pad', off: .016, hem: .02, col: col('furD'), colorAt: i => { const [x, y, z] = vtx(i); const n = Math.sin(x * 41 + z * 23) * Math.sin(y * 37) * .5 + .5; return col('furD').map(v => v * (.7 + .7 * n)); }, f: (g, t, y, J, i) => { if (g !== 0 && g !== 4) return OUT; const [x, yy, z] = vtx(i); return .62 - Math.hypot((x - J.shL[0]) * .9, (yy - J.shL[1] - .1) * 1.1, z - (J.shL[2] || 0)) + .07 * Math.sin(x * 13 + z * 17); } });
  if (topF) G.push({ k: 'isl-top', off: .0095, hem: .012, col: topC, colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, topC); const w = Math.sin((y * 6 + x * 4) * 3.1416); if (L.top === 'wrap') c = c.map(v => v * (w > .85 ? .78 : 1)); if (L.top === 'strap') c = c.map(v => v * (Math.abs(Math.sin(y * 9 + x * 9)) > .93 ? .72 : 1)); return c; }, f: topF });
  /* wrap tops and shifts: an inked, stitched hem band along the neckline */
  if (L.top === 'wrap' || L.top === 'shift' || L.top === 'band' || L.top === 'cross') G.push({ k: 'isl-trim', off: .0125, hem: 0, col: edge, colorAt: i => grain(i, edge), f: (g, t, y, J) => { if (g !== 0) return OUT; const bnd = L.top === 'band' || L.top === 'cross', top = bnd ? J.shL[1] - .5 : J.neck[1] - (L.top === 'shift' ? .36 : .32), bot = bnd ? J.shL[1] - 2.0 : L.top === 'wrap' ? J.shL[1] - 2.35 : -9; return Math.max(.07 - Math.abs(y - top + .04), bot > -9 ? .07 - Math.abs(y - bot - .04) : -1); } });
  /* the sash: several wraps of hide or rush at the waist, the wraps drawn crossing */
  if (L.belt && !kid && !(L.isl && S.cloth117 !== false)) { const bc = col(L.belt); /* islanders wear the cloth sash of isw117State */ G.push({ k: 'isl-sash', off: .013, hem: .006, col: bc, colorAt: i => { const [x, y, z] = vtx(i); const w = Math.sin((y * 9 + x * 3.5 + z * 2) * 3.1416); let c = grain(i, bc).map(v => v * (w > .7 ? .74 : w < -.85 ? 1.12 : 1)); if (L.rope && Math.sin(y * 40 + x * 22) > .6) c = c.map(v => v * .8); return c; },
      f: (g, t, y, J) => (g === 0 || g === 1) ? (L.isl ? .5 : .32) - Math.abs(y - (J.hpL[1] + .98)) * 1.15 : OUT }); }
  /* sandals: a hide sole, a toe thong and ankle ties wound up the shin */
  let fy0 = Infinity, fz1 = -Infinity; try { for (let i = 0; i < MB.n; i++) if (MB.gc[i] === 9) { const y = MB.pos[i * 3 + 1], z = MB.pos[i * 3 + 2]; if (y < fy0) fy0 = y; if (z > fz1) fz1 = z; } } catch (_) {}
  const sol = col('brown'), thong = col('dark');
  if (isFinite(fy0)) G.push({ k: 'isl-sandal', off: .0045, hem: .008, col: sol, colorAt: i => { const [x, y] = vtx(i); return grain(i, y < fy0 + .1 ? sol.map(v => v * .8) : thong); },
    f: (g, t, y, J, i) => { if (L.isl) return g === 9 ? (fy0 + .17 - y) * .8 : OUT; if (g === 9) { const [x, yy, z] = vtx(i); if (yy < fy0 + .14) return .2; if (Math.abs(z - (fz1 - .5)) < .055 && yy < fy0 + .42) return .06; const ay = J.anL ? J.anL[1] - .12 : fy0 + .7; if (Math.abs(yy - ay) < .06) return .05; const ax = J.anL ? x - J.anL[0] : x; if (Math.abs(Math.abs(ax) * .8 - (yy - fy0 - .15) * .9) < .05 && yy > fy0 + .1 && yy < ay) return .04; return OUT; }
      if (g === 8 && t > .8) { const [x, yy, z] = vtx(i); const a = Math.atan2(z - (J.anL ? J.anL[2] : 0), x - (J.anL ? J.anL[0] : 0)); const s = Math.sin(yy * 9 + a * 1.0); return Math.abs(s) > .82 ? .06 : OUT; } return OUT; } });
  return G;
}
/* beads, plates, pendants, pouches, cords and the small things each of the fifteen carries (static, on the bones) */
function isw117Details(M, D, dn, age, look) {
  if (look && look.L && look.L.main) return isw118MainDetails(M, D, dn, age, look);
  if (look && look.L && look.L.forest) { const prev = HFX; HFX = null; try { if (look.L.headwrap) isw118Wrap(M, D, dn, look.L.headwrap, look); isw118HairX(M, D, dn, age, look); } finally { HFX = prev; } }
  if (look && look.L && look.L.meis) { const O = look.L.O; isw118MainDetails(M, D, dn, age, { L: { headwrap: look.L.headwrap, O, beads: O === 'hirombe' ? 0 : 1, strings: O === 'hirombe' ? 2 : 0, bronze: O === 'talowe' && !look.kid ? 1 : 0, bangles: O === 'ndasaro' ? 'iron' : null, amulets: 0 }, fem: look.fem, kid: look.kid }); }
  else if (dn.main118 && look && look.L && look.L.mix) { const prev = HFX; HFX = null; try { if (look.fem && !look.kid) isw118Wrap(M, D, dn, 'tallN', look); isw118HairX(M, D, dn, age, look); } finally { HFX = prev; } }
  if (look && look.L && look.L.mix) return isw118MixDetails(M, D, dn, age, look);
  const L = look.L, K = D.H / 1.75, T = D.torso, u = Number(dn.uid) || 3, col = k => isw117Col(k, 'tan'), old = look.age >= 60;
  const prev = HFX; HFX = null;
  try {
    const laid = L.isl && HMB.on && (HU.res || 1) >= .9; /* isw117Cords lays these on the finished skin */
    if (!look.kid && !laid) {
      /* the necklace: clay beads, bone plates or shells, strung in a sag, a pendant at the centre */
      const kind = L.beads || 'clay', ny = T * .935, rx = D.shH * .5, rz = D.chD * .66 + (look.fem ? D.bust * .3 : 0), N = old ? 17 : 13;
      for (let j = 0; j < N; j++) { const t = j / (N - 1), a = Math.PI * (1.1 + .8 * t), x = Math.cos(a) * rx, z = Math.sin(a) * rz - .024 * K, y = ny - .034 * K * Math.sin(t * Math.PI);
        if (kind === 'bone' && j % 2) hEll(M, 1, [x, y, z], [.004 * K, .011 * K, .0025 * K], [.86, .82, .7], { seg: 6, ring: 3 });
        else if (kind === 'shell' && j % 3 === 1) hEll(M, 1, [x, y, z], [.008 * K, .006 * K, .003 * K], [.92, .89, .82], { seg: 7, ring: 3 });
        else hEll(M, 1, [x, y, z], [.0048 * K, .0052 * K, .0048 * K], j % 4 === 0 ? [.55, .24, .13] : kind === 'clay' ? [.45, .29, .2] : [.8, .76, .66], { seg: 6, ring: 3 }); }
      const pz = -rz - .03 * K, py = ny - .07 * K; hEll(M, 1, [0, py, pz], [.009 * K, .016 * K, .004 * K], [.36, .22, .13], { seg: 8, ring: 4 }); hEll(M, 1, [0, py - .002 * K, pz - .002 * K], [.004 * K, .009 * K, .002 * K], [.6, .34, .18], { seg: 6, ring: 3 });
      /* Willa's shawl pin; Dara's ferry knot; Asha's stitched collar beads; Soren's smoke bundle */
      if (L.pin) { hEll(M, 1, [D.shH * .32, T * .86, -D.chD - .035 * K - D.bust * .5], [.006 * K, .022 * K, .004 * K], [.86, .8, .66], { seg: 6, ring: 4, rot: .5 }); }
      if (L.knot) { for (let k = 0; k < 3; k++) hEll(M, 1, [(k - 1) * .009 * K, T * .965, -D.chD * .72 - .012 * K], [.006 * K, .005 * K, .005 * K], [.19, .35, .48], { seg: 6, ring: 3 }); }
      if (L.collar) { for (let j = 0; j < 9; j++) { const a = Math.PI * (1.2 + .6 * j / 8); hEll(M, 1, [Math.cos(a) * D.shH * .42, T * .955, Math.sin(a) * D.chD * .6 - .012 * K], [.0035 * K, .0035 * K, .0035 * K], j % 2 ? [.55, .22, .12] : [.9, .86, .78], { seg: 5, ring: 3 }); } }
    }
    if (!look.kid) {
      /* the pouch on the sash: a flap, a drawstring and a toggle (tagged so the cloth measure leaves it out) */
      if (L.herbs) { for (let k = 0; k < 4; k++) hEll(M, 0, [-D.waH * .7 + k * .006 * K, -.03 * K - k * .004 * K, -D.waD * .4], [.004 * K, .03 * K, .004 * K], k % 2 ? [.3, .38, .2] : [.38, .42, .24], { seg: 5, ring: 3, rot: .3 - k * .12 }); }
      if (L.scraper) hEll(M, 0, [D.waH * .55, -.02 * K, D.waD * .7], [.02 * K, .04 * K, .006 * K], [.16, .14, .13], { seg: 6, ring: 3, rot: .4 });
      if (L.tally) hEll(M, 0, [-D.waH * .8, -.06 * K, -D.waD * .3], [.006 * K, .07 * K, .006 * K], [.5, .38, .24], { seg: 6, ring: 4 });
      if (L.smoke) { hEll(M, 0, [-D.waH * .82, -.02 * K, -D.waD * .2], [.012 * K, .045 * K, .012 * K], [.36, .4, .26], { seg: 6, ring: 4, rot: .2 }); }
    }
    /* plaited wrist cuffs of palm cord, on most grown people */
    if (L.isl && !look.kid) for (const b of [4, 6]) { if (b === 4 && L.cuff || isw117H(u * 3.3 + b) < .3) continue; const R = D.faR * .82 + .005 * K, rg = []; for (let q = 0; q < 7; q++) rg.push({ y: -D.fa * (.93 - q * .022), rx: R * (q % 2 ? 1.05 : .98), rz: R * (q % 2 ? .97 : .9) });
      hTube(M, b, rg, (i, a) => { const k = Math.sin(a * 9 + (i % 2 ? 1.57 : 0)) * .5 + .5; return [.36, .25, .15].map(v => v * (.62 + .55 * k)); }, { seg: 14, capTop: false }); }
    /* Toma's clay cuff, Tobin's cord, Ivo's door cord, Bram's strap clasp */
    if (L.cuff) { const R = D.faR * .95 + .006 * K; hTube(M, 4, [{ y: -D.fa * .78, rx: R, rz: R * .9 }, { y: -D.fa * .62, rx: R * 1.02, rz: R * .92 }], (i, a) => [.47, .29, .19].map(v => v * (.9 + .1 * Math.sin(a * 7))), { seg: 12, capTop: false }); }
    if (L.cord) hTube(M, 0, [{ y: .045 * K, rx: D.waH + .02 * K, rz: D.waD + .02 * K }, { y: .035 * K, rx: D.waH + .021 * K, rz: D.waD + .021 * K }], (i, a) => Math.sin(a * 22) > 0 ? [.42, .33, .2] : [.3, .23, .14], { seg: 24 });
    try { if (dn.charlabIvo || look.name === 'Ivo Reed') ivo106Cord(M, D); } catch (_) {}
  } finally { HFX = prev; }
}
/* 24 Dec 2026: what is thinner than the body mesh (sandal laces, straps, a string of beads) cannot be painted on it without breaking
   into flecks, so it is laid on the finished skin as real cord. A table of the skin's radius round an axis is read once per build, for
   the two nearest detail levels only; nothing here runs per frame. */
function isw117Table(ids, W, ax, lo, hi, nu, na, cy) {
  const A = ax === 0 ? 1 : 0, B = ax === 2 ? 1 : 2, R = new Float32Array(nu * na), ca = new Float32Array(nu), cb = new Float32Array(nu), n = new Float32Array(nu), bin = v => Math.max(0, Math.min(nu - 1, Math.floor((v - lo) / (hi - lo) * nu)));
  for (const i of ids) { const u = W[i * 3 + ax]; if (u < lo || u > hi) continue; const k = bin(u); ca[k] += W[i * 3 + A]; cb[k] += W[i * 3 + B]; n[k]++; }
  for (let k = 0; k < nu; k++) if (n[k]) { ca[k] /= n[k]; cb[k] = cy != null ? cy : cb[k] / n[k]; }
  for (let q = 0; q < 2; q++) for (let k = 0; k < nu; k++) if (!n[k]) { const j = k && n[k - 1] ? k - 1 : k < nu - 1 && n[k + 1] ? k + 1 : -1; if (j >= 0) { ca[k] = ca[j]; cb[k] = cb[j]; n[k] = .5; } }
  for (const i of ids) { const u = W[i * 3 + ax]; if (u < lo || u > hi) continue; const k = bin(u), da = W[i * 3 + A] - ca[k], db = W[i * 3 + B] - cb[k], a = Math.floor(((Math.atan2(db, da) / 6.28318531 + 1) % 1) * na) % na; R[k * na + a] = Math.max(R[k * na + a], Math.hypot(da, db)); }
  for (let q = 0; q < na; q++) for (let k = 0; k < nu; k++) for (let a = 0; a < na; a++) if (!R[k * na + a]) { const l = R[k * na + (a + na - 1) % na], m = R[k * na + (a + 1) % na]; if (l || m) R[k * na + a] = l && m ? (l + m) / 2 : (l || m) * .999; }
  /* the point on the skin at u along the axis and angle a round it, lifted off by up; [x,y,z, nx,ny,nz] */
  return (u, a, up) => { const fu = Math.max(0, Math.min(nu - 1.001, (u - lo) / (hi - lo) * nu - .5)), k = Math.floor(fu), f = fu - k, k1 = Math.min(nu - 1, k + 1), fa = (((a / 6.28318531) % 1 + 1) % 1) * na - .5, a0 = (Math.floor(fa) + na) % na, g = fa - Math.floor(fa), a1 = (a0 + 1) % na;
    const rr = (R[k * na + a0] * (1 - g) + R[k * na + a1] * g) * (1 - f) + (R[k1 * na + a0] * (1 - g) + R[k1 * na + a1] * g) * f + up, c = Math.cos(a), s = Math.sin(a), o = [0, 0, 0, 0, 0, 0]; o[ax] = u; o[A] = ca[k] * (1 - f) + ca[k1] * f + c * rr; o[B] = cb[k] * (1 - f) + cb[k1] * f + s * rr; o[3 + A] = c; o[3 + B] = s; return o; };
}
/* a flat cord along a path of skin points: two faces with a ridge, so it catches light like a twisted thong */
function isw117Cord(M, b, O, path, w, h, col) {
  const L = [], C = [], E = []; for (let i = 0; i < path.length; i++) { const p = path[i], q0 = path[Math.max(0, i - 1)], q1 = path[Math.min(path.length - 1, i + 1)], tx = q1[0] - q0[0], ty = q1[1] - q0[1], tz = q1[2] - q0[2]; let sx = ty * p[5] - tz * p[4], sy = tz * p[3] - tx * p[5], sz = tx * p[4] - ty * p[3]; const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
    const x = p[0] - O[b][0], y = p[1] - O[b][1], z = p[2] - O[b][2]; L.push([x - sx * w, y - sy * w, z - sz * w]); E.push([x + sx * w, y + sy * w, z + sz * w]); C.push([x + p[3] * h, y + p[4] * h, z + p[5] * h, p[3], p[4], p[5], sx, sy, sz]); }
  for (let i = 0; i + 1 < path.length; i++) { const a = C[i], c = C[i + 1], k = .82 + .3 * (i % 2), cc = col.map(v => v * k), dk = col.map(v => v * .5), nl = q => [q[3] * .75 - q[6] * .65, q[4] * .75 - q[7] * .65, q[5] * .75 - q[8] * .65], nr = q => [q[3] * .75 + q[6] * .65, q[4] * .75 + q[7] * .65, q[5] * .75 + q[8] * .65], a3 = [a[0], a[1], a[2]], c3 = [c[0], c[1], c[2]];
    hQuad(M, b, [L[i], a3, c3, L[i + 1]], [nl(a), nl(a), nl(c), nl(c)], [dk, cc, cc, dk]); hQuad(M, b, [a3, E[i], E[i + 1], c3], [nr(a), nr(a), nr(c), nr(c)], [cc, dk, dk, cc]); }
}
function isw117Cords(M, D, dn, age, look) {
  const F = HMB.surf, L = look.L; if (!F || F.lod > 1 || !L.isl) return; const { W, O, S, s } = F, J = S.J, K = D.H / 1.75, gc = MB.gc, n = MB.n, near = F.lod === 0, u = Number(dn.uid) || 3, prev = HFX; HFX = null;
  try {
    const leg = [[], []], foot = [[], []], up = []; const yN = (J.neck[1] - S.foot) * s;
    for (let i = 0; i < n; i++) { const g = gc[i], x = W[i * 3], y = W[i * 3 + 1]; if (g === 8) leg[x < 0 ? 0 : 1].push(i); else if (g === 9) foot[x < 0 ? 0 : 1].push(i); else if ((g === 0 || g === 2) && y > yN - .3 * K && y < yN + .05 * K) up.push(i); }
    /* sandals: a strap across the toes, one over the instep, then one long lace crossed up the ankle and tied off */
    const lace = isw117Col(L.lace || 'brown', 'brown').map(v => v * .8), H = isw117H(u * 5.1) * .06;
    if (!look.kid || look.age > 5) for (const q of [0, 1]) { const b = q ? 10 : 8; if (!leg[q].length || !foot[q].length) continue; let y0 = 9, z0 = 9, z1 = -9; for (const i of foot[q]) { y0 = Math.min(y0, W[i * 3 + 1]); z0 = Math.min(z0, W[i * 3 + 2]); z1 = Math.max(z1, W[i * 3 + 2]); }
      const FT = isw117Table(foot[q], W, 2, z0, z1, 12, 20, y0 + .012 * K), N = near ? 10 : 6, fl = z1 - z0; /* the toes point to -z */
      for (const [at, tilt] of [[.2, .03], [.5, .06], [.56, -.06]]) { const pa = []; for (let i = 0; i <= N; i++) { const a = Math.PI * (.02 + .96 * i / N); pa.push(FT(z0 + fl * (at + tilt * (i / N - .5) * 2), a, .0016 * K)); } isw117Cord(M, b, O, pa, .0052 * K, .0034 * K, lace); }
      const LT = isw117Table(leg[q], W, 1, y0 + .06 * K, y0 + .3 * K, 14, 18), top = y0 + (.2 + H) * K, m = near ? 26 : 14;
      for (const d of [1, -1]) { const pa = []; for (let i = 0; i <= m; i++) { const f = i / m; pa.push(LT(y0 + .085 * K + (top - y0 - .085 * K) * f, -Math.PI / 2 + d * f * Math.PI * 3, .0016 * K)); } isw117Cord(M, b, O, pa, .0036 * K, .003 * K, lace); }
      const pa = []; for (let i = 0; i <= (near ? 14 : 8); i++) pa.push(LT(top, i / (near ? 14 : 8) * Math.PI * 2, .002 * K)); isw117Cord(M, b, O, pa, .0042 * K, .0036 * K, lace); }
    /* the two thin straps that hold a chest band up */
    if ((L.straps && L.top === 'band' || L.top === 'halter') && !look.kid) for (const d of [-1, 1]) { const x0 = d * .078 * K, ids = []; for (let i = 0; i < n; i++) if (gc[i] === 0 && Math.abs(W[i * 3] - x0) < .022 * K && W[i * 3 + 1] > yN - .32 * K) ids.push(i); if (ids.length < 8) continue; const yb = (J.shL[1] - (L.top === 'halter' ? .42 : .62) - S.foot) * s, T = isw117Table(ids, W, 0, x0 - .022 * K, x0 + .022 * K, 1, 26, null), pa = [], N = near ? 22 : 12; let on = 0;
        for (let i = 0; i <= N * 2; i++) { const p = T(x0, -i / (N * 2) * Math.PI * 2, .002 * K); p[0] = x0; if (p[1] > yb) { pa.push(p); on = 1; } }
        if (on) { pa.sort((a, b) => Math.atan2(a[1] - yb + .02, a[2]) - Math.atan2(b[1] - yb + .02, b[2])); isw117Cord(M, 1, O, pa, .006 * K, .003 * K, isw117Col(L.topEdge || 'dark', 'dark').map(v => v * 1.25)); } }
    /* round the neck: the cord lies on the skin (or on the shift), the beads ride on it; a worked piece hangs at the throat */
    if (!look.kid && up.length > 40) { const T = isw117Table(up, W, 1, yN - .3 * K, yN + .05 * K, 16, 28), kind = L.beads || 'clay', old = look.age >= 60, lift = L.top === 'shift' ? .012 * K : .0035 * K, half = 2.1, y0 = yN - .012 * K, sag = (.085 + isw117H(u * 2.3) * .035) * K, N = near ? 34 : 20, at = (f, l) => { const q = (f - .5) * 2, y = y0 - sag * (1 - Math.pow(Math.abs(q), 1.7)); return T(y, -Math.PI / 2 + q * half, l); };
      const pa = []; for (let i = 0; i <= N; i++) pa.push(at(i / N, lift * .5)); isw117Cord(M, 1, O, pa, .0016 * K, .0018 * K, [.2, .14, .09]);
      const bead = (p, r, c, o) => hEll(M, 1, [p[0] - O[1][0], p[1] - O[1][1], p[2] - O[1][2]], r.map(v => v * K), c, o || { seg: near ? 7 : 5, ring: 3 }), nb = old ? 23 : 17;
      for (let j = 0; j < nb; j++) { const f = .2 + .6 * j / (nb - 1), p = at(f, lift), w = isw117H(j * 3.7 + u); if (kind === 'bone' && j % 2) bead(p, [.0036, .0105, .0036], [.8 + w * .08, .75 + w * .06, .62]); else if (kind === 'shell' && j % 3 === 1) bead(p, [.0075, .0062, .0036], [.86, .82, .74 + w * .06]); else bead(p, [.0044 + w * .0012, .0046, .0044], j % 4 === 0 ? [.5, .22, .12] : kind === 'clay' ? [.42 + w * .08, .27, .18] : [.72, .67 + w * .05, .56]); }
      const c = at(.5, lift + .001 * K); c[1] -= .013 * K; bead(c, [.0075, .014, .0042], [.34, .21, .12], { seg: 8, ring: 4 });
      if (L.knot) for (let k = 0; k < 3; k++) bead(at(.43 + k * .022, lift + .002 * K), [.006, .0052, .005], [.17, .31, .43]);
      if (L.collar) for (let j = 0; j < 11; j++) bead(T(y0 - .004 * K - .016 * K * Math.sin(Math.PI * j / 10), -Math.PI / 2 + (j / 10 - .5) * 2.4, lift), [.0036, .0036, .0036], j % 2 ? [.52, .21, .12] : [.84, .8, .72], { seg: 5, ring: 3 });
      if (L.pin) { const x0 = (J.shL[0] < 0 ? 1 : -1) * D.shH * .55, z = T(yN - .1 * K, Math.atan2(-1, x0 / (D.chD + .001)), .018 * K); hEll(M, 1, [z[0] - O[1][0], z[1] - O[1][1], z[2] - O[1][2]], [.0055 * K, .026 * K, .0045 * K], [.82, .76, .62], { seg: 6, ring: 4, rot: .7 }); } }
  } catch (e) { ISW117.stat.cordErr = String(e && e.stack || e).slice(0, 400); } finally { HFX = prev; }
}
{ const old = mhbBuild; mhbBuild = function (M, D, dn, age) { const r = old.apply(this, arguments); if (r) { let look = null; try { look = isw117LookOf(dn, age); } catch (_) {} if (look && look.L && look.L.isl) isw117Cords(M, D, dn, age, look); } return r; }; }
/* replace the v105 hide tunic, wrapped skirt tube and box tamarco for anyone the new dress covers */
/* hosted, not wrapped: a gate skips the old piece when the new dress covers the person, a filter swaps the surface garments */
originalLook105 = HH.host('originalLook105', originalLook105, 'originalLook105#islandwear117');
HH.on('originalLook105:gate', function (M, D, dn, age) { const look = isw117LookOf(dn, age); if (!look) return true; isw117Details(M, D, dn, age, look); return false; }, { id: 'originalLook105@islandwear117', owner: 'claudeB', stage: 'originalLook105#islandwear117' });
originalHeadDress = HH.host('originalHeadDress', originalHeadDress, 'originalHeadDress#islandwear117');
HH.on('originalHeadDress:gate', function (M, D, dn, age) { return !isw117LookOf(dn, age); }, { id: 'originalHeadDress@islandwear117', owner: 'claudeB', stage: 'originalHeadDress#islandwear117' });
dressDetails83 = HH.host('dressDetails83', dressDetails83, 'dressDetails83#islandwear117');
HH.on('dressDetails83:gate', function (M, D, dn, age) { const look = isw117LookOf(dn, age); if (look && !originalWearPerson(dn)) { isw117Details(M, D, dn, age, look); return false; } return true; }, { id: 'dressDetails83@islandwear117', owner: 'claudeB', stage: 'dressDetails83#islandwear117' });
mbGarments = HH.host('mbGarments', mbGarments, 'mbGarments#islandwear117');
HH.on('mbGarments:filter', function (G, dn, out, kid) { let look = null; try { look = isw117LookOf(dn, kid ? 8 : (dn.hhOriginalAge || 30)); } catch (_) {} return look ? isw117Surface(dn, out, kid, look) : G; }, { id: 'mbGarments@islandwear117', owner: 'claudeB', stage: 'mbGarments#islandwear117' });
/* taught island dress (the player, settlers who learned it) builds on the plain outfit the Originals use */
/* the real outfit waits on the person while the build runs; if a build ever threw, the next one finishes the swap back */
HH.on('buildHuman:before', function (dn, age, ok) { if (!dn || dn._isw117Out) return; let look = null; try { look = isw117LookOf(dn, age); } catch (_) {} if (look && !originalWearPerson(dn)) { dn._isw117Out = dn.out; dn.out = originalWearPlainOutfits(); } }, { id: 'buildHuman@islandwear117-before', owner: 'claudeB', order: -900000 });
HH.on('buildHuman:after', function (dn) { if (dn && dn._isw117Out) { dn.out = dn._isw117Out; delete dn._isw117Out; } }, { id: 'buildHuman@islandwear117-after', owner: 'claudeB', order: 900000 });
/* the look changed under existing meshes: rebuild everyone in island dress once */
try { for (const e of (typeof villagers === 'function' ? villagers() : [])) { const dn = e.v && e.v.dna; if (dn && isw117LookOf(dn, e.v.age)) dn._v = (dn._v || 0) + 1; } } catch (_) {}

/* ---------- 8b. v118 claudeB: the mixed dress (Jessie's concept sheet, 25 Nov) ----------
   For people of mixed blood who grow up island side: a settler's linen and brocade worn the island's way. Women: a cream linen
   chemise with gathered sleeves laced up the forearm, a red brocade bodice laced at the front in gold cord, a long red and gold
   brocade skirt, a knotted rope (macrame) overskirt with long cords, a torn tan hide overskirt split at the side, a torn hide
   shawl, a wide leather belt with a brass buckle and pouches, a cowrie-shell pendant on wooden beads, shell earrings, red ribbons
   and beads in the hair, leather boots. Men: the linen shirt open at the throat with laced sleeves, a red brocade vest with gold
   trim and horn buttons, red and tan striped breeches gathered at the knee, a red sash with fringed tails, a torn hide cape over one
   shoulder, a leather belt and pouch, the shell pendant, tall boots with turned cuffs. Children wear the same, smaller and plainer.
   Every hanging piece is real cloth in the [ISLANDWEAR] simulation (wind, body, arms on top); the brocade and the macrame have
   their own woven shading in the cloth shader; the fitted garments are painted onto the body mesh vertex by vertex.
   Who: dn.mix118 is set by isw118Heritage() for anyone whose mother is an Original and whose father is a settler (a settler
   mother and an island father: settler dress, so the island-born flag is cleared for dress). Two island parents: island dress. */
function isw118MixLook(dn, fem, kid, age) {
  const u = Number(dn.uid) || 11, h = k => isw117H(u * 7.31 + k), pick = (A, k) => A[Math.floor(h(k) * A.length) % A.length];
  const red = pick(['red', 'wine', 'rust', 'red'], 1), gold = pick(['gold', 'brass', 'gold'], 2), hide = pick(['hideT', 'sand', 'hideT', 'tan'], 3), rope = pick(['rush', 'bleach', 'pale'], 4);
  if (fem) return { mix: 1, fem: 1, red, gold, top: 'mix', belt: 'leather', pouch: kid ? 0 : 1, beads: 'shell',
    skirt: { len: kid ? 'calf' : 'ankle', mat: 'brocade', c0: red, c1: gold, c2: 'wine', c3: red, tier: 0, fringe: 0, tatter: .035, flare: .07 },
    net: { len: kid ? 'thigh' : 'knee', mat: 'net', c0: rope, c1: 'tan', c2: 'brown', c3: rope, fringe: kid ? .3 : .42, tatter: 0, flare: .06 },
    over: { len: kid ? 'hip' : 'thigh', mat: 'hide', c0: hide, c1: 'tan', c2: 'brown', c3: 'hide', fringe: .06, tatter: .3, split: 1 },
    shawl: kid ? null : { len: .4, mat: 'hide', c0: hide, c1: 'sand', c2: 'brown', c3: 'hide', fringe: .08, tatter: .34 } };
  return { mix: 1, fem: 0, red, gold, top: 'mix', belt: red, pouch: kid ? 0 : 1, beads: 'shell',
    cape: kid ? null : { kind: 'tamarco', len: 'hip', c0: hide, c1: 'tan', c2: 'brown', c3: 'furT', pat: 'none', fringe: .07, tatter: .32, open: 1.15, seams: 4, mend: h(9) < .4 ? 1 : 0 } };
}
/* painted garments on the body mesh: the colour of every vertex is drawn by hand from these functions */
function isw118MixSurface(dn, out, kid, look) {
  const G = [], L = look.L, fem = !!L.fem, vtx = i => (i == null || !MB?.pos) ? [0, 0, 0] : [MB.pos[i * 3], MB.pos[i * 3 + 1], MB.pos[i * 3 + 2]], u = Number(dn.uid) || 5, OUT = -1;
  const col = k => isw117Col(k, 'tan'), RED = col(L.red), GOLD = col(L.gold), WINE = col('wine'), LIN = col('cream'), LINs = col('linen'), LEA = col('leather'), LEAd = col('leatherD'), BR = col('brass');
  const grain = (i, base, k) => { const [x, y, z] = vtx(i); const n = Math.sin(x * 37 + y * 11 + u) * Math.sin(z * 29 - y * 17) * .5 + .5, s = Math.sin(y * 23 + x * 9) * .5 + .5; return base.map(v => v * (.88 + .12 * n + .05 * s) * (k || 1)); };
  const mix = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t); let JJ = null;
  /* brocade painted on the body: small gold flowers on a red ground, a dark outline round each, worn duller where it creases */
  const broc = (i, base, g) => { const [x, y, z] = vtx(i); const qx = x / .55 + (Math.floor(y / .7) % 2) * .5, qy = y / .7, fx = qx - Math.floor(qx) - .5, fy = qy - Math.floor(qy) - .5; const r = Math.hypot(fx, fy * 1.2), a = Math.atan2(fy, fx), pet = .22 + .08 * Math.cos(a * 6);
    let c = grain(i, base); if (r < pet) c = mix(c, g.map(v => v * (.9 + .2 * Math.sin(x * 50))), r < .06 ? .55 : .85); else if (Math.abs(r - pet) < .04) c = c.map(v => v * .62); else if (Math.abs(fy - .3 * Math.sin(fx * 6.283)) < .035) c = mix(c, g, .6); return c; };
  /* under the skirts: a dark red petticoat, so nothing reads as bare when the cloth lifts */
  if (fem) G.push({ k: 'mix-under', off: .004, hem: .01, col: WINE, colorAt: i => grain(i, WINE), f: (g, t, y, J) => g === 1 ? .3 : g === 7 ? .5 - t : g === 8 && kid ? .3 - t : OUT });
  /* the linen: chemise (women) or shirt (men). Full sleeves gathered at the wrist, gathers drawn as fine vertical shadows, the sleeve
     laced up the outer forearm with a crossing cord; the shirt is open at the throat in a V */
  const shirt = (g, t, y, J, i) => { JJ = J; const [x, , z] = vtx(i); if (g === 4 || g === 5) return t < .97 ? .55 - t * .25 : OUT; /* sleeves to the wrist: upper arm (4) and forearm (5) */ if (g === 0) { if (!fem && z < 0 && Math.abs(x) < .32 - (J.neck[1] - .2 - y) * .18 && y > J.shL[1] - 1.6) return OUT; return fem ? Math.min(.3, ((J.neck[1] - .55) - y) * .5) : .35; } if (g === 2) return fem ? (J.neck[1] - .5) - y : (J.neck[1] - .32) - y; if (g === 1) return .3; return OUT; };
  G.push({ k: 'mix-linen', off: .007, hem: .012, col: LIN, f: shirt, colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, LIN); const gath = Math.abs(Math.sin(x * 22 + z * 18)); c = c.map(v => v * (gath > .9 ? .84 : 1)); if (Math.abs(Math.sin(y * 6.5)) > .97) c = c.map(v => v * .9);
    /* sleeve lacing: down the front of the forearm a slit, its edges in shadow, a leather cord crossing it every few centimetres */
    if (MB.gc && MB.gc[i] === 5) { const t = MB.lt[i] / 1e4; if (t > .56 && t < .93 && z < -.18) { const k = Math.sin(t * 95); c = z < -.27 ? (Math.abs(k) > .72 ? LEAd : c.map(v => v * .5)) : c.map(v => v * .84); } else if (t > .93) c = c.map(v => v * (Math.sin(x * 40 + z * 40) > .5 ? .8 : 1)); } return c; } });
  if (fem) {
    /* the bodice: red brocade from the waist to under the bust and up in two straps; gold trim; front lacing of gold cord over a dark slit */
    G.push({ k: 'mix-bodice', off: .011, hem: .01, col: RED, f: (g, t, y, J, i) => { JJ = J; const [x] = vtx(i); if (g === 0) { const top = J.shL[1] - 1.25, bot = J.hpL[1] + .8; if (y > top) { const strap = Math.abs(Math.abs(x) - J.shL[0] * .55) < .38; return strap && y < J.shL[1] + .3 ? .12 : OUT; } return Math.min(top - y, y - bot) * .6 + .02; } if (g === 1) return y > J.hpL[1] + .55 ? .1 : OUT; return OUT; },
      colorAt: i => { const [x, y, z] = vtx(i), J = JJ; let c = broc(i, RED, GOLD); const top = (J?.shL?.[1] ?? 14) - 1.25, bot = (J?.hpL?.[1] ?? 9) + .8;
        if (Math.abs(y - top) < .12 || Math.abs(y - bot) < .1) c = grain(i, GOLD, 1.05); if (z < 0 && Math.abs(x) < .26) { const lace = Math.abs(Math.abs(x) - (Math.abs(Math.sin(y * 4.2)) * .22)) < .05; c = Math.abs(x) < .05 ? c.map(v => v * .35) : lace ? grain(i, GOLD, 1.15) : c; }
        if (z < 0 && Math.abs(Math.abs(x) - .32) < .045 && Math.sin(y * 4.2) > .6) c = BR; return c; } });
    /* the boots: tan leather, a turned cuff below the knee, a dark sole and stitched seams */
    G.push({ k: 'mix-boot', off: .006, hem: .008, col: LEA, f: (g, t, y) => g === 9 ? .25 : g === 8 && t > .45 ? .2 : OUT, colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, LEA); if (Math.abs(Math.sin(y * 9 + x * 2)) > .96) c = c.map(v => v * .72); if (y < .25) c = LEAd; return c; } });
  } else {
    /* the vest: red brocade, open down the front, gold trim along every edge, horn buttons on one side */
    G.push({ k: 'mix-vest', off: .012, hem: .01, col: RED, f: (g, t, y, J, i) => { const [x, , z] = vtx(i); if (g !== 0 && !(g === 1 && y > J.hpL[1] + .6)) return OUT; if (z < 0 && Math.abs(x) < .3 + Math.max(0, y - (J.shL[1] - 2.2)) * .25) return OUT; if (y > J.shL[1] - .1) return OUT; return .3; },
      colorAt: i => { const [x, y, z] = vtx(i); let c = broc(i, RED, GOLD); const op = .3 + Math.max(0, y - ((JJ?.shL?.[1] ?? 5.5) - 2.2)) * .25; if (z < 0 && Math.abs(x) < op + .1) c = grain(i, GOLD, .95); if (z < 0 && x > op + .1 && x < op + .22 && Math.sin(y * 3.4) > .85) c = [.85, .78, .62]; if (Math.abs(x) > 2.0 && Math.abs(x) < 2.25) c = grain(i, GOLD, .9); return c; } });
    /* the breeches: red and tan stripes running down the leg, gathered under the knee with a band */
    G.push({ k: 'mix-breeches', off: .008, hem: .01, col: RED, f: (g, t, y) => g === 1 ? .35 : g === 7 ? .4 : g === 8 && t < .62 ? .3 - (t - .53) * 1.5 : OUT,
      colorAt: i => { const [x, y, z] = vtx(i); const cx = x > 0 ? 1 : -1, a = Math.atan2(z, x - cx * 1.05); const st = Math.sin(a * 7 + .6) > 0; let c = grain(i, st ? RED : col('hideT')); if (Math.abs(Math.sin(a * 7 + .6)) < .12) c = c.map(v => v * .7); return c; } });
    /* the red sash over the waist (its tails are the hanging tie pieces) */
    G.push({ k: 'mix-sash', off: .016, hem: .006, col: RED, f: (g, t, y, J) => (g === 0 || g === 1) ? .3 - Math.abs(y - (J.hpL[1] + .9)) * 1.1 : OUT, colorAt: i => { const [x, y, z] = vtx(i); const w = Math.sin((y * 9 + x * 3.5 + z * 2) * 3.1416); return grain(i, RED).map(v => v * (w > .7 ? .72 : w < -.85 ? 1.15 : 1)); } });
    G.push({ k: 'mix-boot', off: .006, hem: .008, col: LEA, f: (g, t, y) => g === 9 ? .25 : g === 8 && t > .57 ? .22 : OUT, colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, LEA); if (Math.abs(Math.sin(y * 9 + x * 2)) > .96) c = c.map(v => v * .72); if (y < .25) c = LEAd; return c; } });
  }
  /* the leather belt with its brass buckle (over the bodice and the sash) */
  if (!kid) G.push({ k: 'mix-belt', off: .02, hem: .005, col: LEA, f: (g, t, y, J) => (g === 0 || g === 1) && Math.abs(y - (J.hpL[1] + (fem ? .78 : .62))) < .2 ? .2 : OUT,
    colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, LEA); if (z < 0 && Math.abs(x) < .32) c = Math.abs(x) > .2 ? BR : c.map(v => v * .6); if (Math.abs(Math.sin(x * 6 + z * 6)) > .97) c = LEAd; return c; } });
  return G;
}
/* the small things: the shell pendant on wooden beads, shell earrings, ribbons and beads in the hair, buttons, the buckle's tongue */
function isw118MixDetails(M, D, dn, age, look) {
  const L = look.L, K = D.H / 1.75, T = D.torso, prev = HFX; HFX = null;
  try {
    const ny = T * .945, rx = D.shH * .5, rz = D.chD * .66 + (L.fem ? D.bust * .3 : 0), N = look.kid ? 9 : 15;
    for (let j = 0; j < N; j++) { const t = j / (N - 1), a = Math.PI * (1.1 + .8 * t), x = Math.cos(a) * rx, z = Math.sin(a) * rz - .024 * K, y = ny - .038 * K * Math.sin(t * Math.PI);
      hEll(M, 1, [x, y, z], [.0055 * K, .0062 * K, .0055 * K], j % 3 === 1 ? [.5, .3, .16] : [.33, .2, .11], { seg: 7, ring: 4 }); }
    /* the cowrie-like shell: a cream teardrop with a dark lip and ridges */
    const pz = -rz - .032 * K, py = ny - .085 * K, sz = look.kid ? .7 : 1;
    hEll(M, 1, [0, py, pz], [.014 * K * sz, .022 * K * sz, .007 * K * sz], (d) => { const r = Math.sin(d[0] * 9) > .6 ? .82 : 1; return [.93 * r, .89 * r, .8 * r]; }, { seg: 10, ring: 6 });
    hEll(M, 1, [0, py - .004 * K, pz - .006 * K], [.003 * K * sz, .016 * K * sz, .002 * K * sz], [.42, .3, .2], { seg: 6, ring: 4 });
    hEll(M, 1, [0, py + .022 * K * sz, pz + .002 * K], [.004 * K, .004 * K, .004 * K], [.62, .46, .22], { seg: 6, ring: 3 });
    if (L.fem && !look.kid && typeof headPoint === 'function') { for (const sd of [-1, 1]) { const p = headPoint(D, dn, sd * .98, -.18, .08); hEll(M, 2, [p[0], p[1] - .02, p[2]], [.007, .012, .005], [.92, .88, .78], { seg: 8, ring: 5 }); hEll(M, 2, [p[0], p[1] - .006, p[2]], [.003, .003, .003], [.64, .47, .22], { seg: 6, ring: 3 }); } }
    if (L.fem && typeof headPoint === 'function') { /* a red ribbon tied at the back of the head, its two tails, and three beads in the braid */
      const b = headPoint(D, dn, 0, .12, .98); const R = col118(L.red);
      hEll(M, 2, [b[0] - .018, b[1], b[2]], [.02, .012, .006], R, { seg: 8, ring: 4, rot: .4 }); hEll(M, 2, [b[0] + .018, b[1], b[2]], [.02, .012, .006], R, { seg: 8, ring: 4, rot: -.4 }); hEll(M, 2, [b[0], b[1], b[2] + .002], [.008, .008, .007], R.map(v => v * .8), { seg: 6, ring: 3 });
      hEll(M, 2, [b[0] - .012, b[1] - .05, b[2] + .01], [.005, .04, .003], R, { seg: 6, ring: 4, rot: .15 }); hEll(M, 2, [b[0] + .012, b[1] - .055, b[2] + .01], [.005, .045, .003], R, { seg: 6, ring: 4, rot: -.12 });
      for (let k = 0; k < 3; k++) { const q = headPoint(D, dn, .15 * (k - 1), -.25 - k * .06, .95); hEll(M, 2, [q[0], q[1], q[2] + .01], [.006, .007, .006], k === 1 ? [.92, .88, .78] : [.55, .24, .13], { seg: 6, ring: 3 }); } }
    /* the pouches on the belt: a flap, a drawstring and a toggle; two for a grown man, one for a woman */
    if (!look.kid) for (const sx of L.fem ? [1] : [1, -1]) { hEll(M, 0, [sx * D.waH * .78, -.02 * K, -D.waD * .35], [.024 * K, .034 * K, .012 * K], [.36, .22, .12], { seg: 8, ring: 5 }); hEll(M, 0, [sx * D.waH * .78, .006 * K, -D.waD * .35 - .006 * K], [.025 * K, .012 * K, .006 * K], [.26, .16, .09], { seg: 8, ring: 4 }); hEll(M, 0, [sx * D.waH * .78, -.03 * K, -D.waD * .35 - .012 * K], [.004 * K, .007 * K, .004 * K], [.86, .8, .66], { seg: 6, ring: 3 }); }
    /* wrist beads */ if (!look.kid) { const R = D.faR * .95 + .005 * K; hTube(M, 4, [{ y: -D.fa * .9, rx: R, rz: R * .9 }, { y: -D.fa * .84, rx: R * 1.02, rz: R * .92 }], (i, a) => Math.sin(a * 14) > 0 ? [.5, .3, .16] : [.92, .88, .78], { seg: 14, capTop: false }); }
  } finally { HFX = prev; }
}
function col118(k) { return isw117Col(k, 'red'); }

/* ---------- 8c. v118 claudeB: the mainland peoples (Claude A's brief, 25 Nov) ----------
   Three invented peoples of one mainland coast, carried on the slaver's boat, and what they wear on the island.
   Ndasaro: strip-woven cotton, indigo stripes and checks on cream, seams every 13 cm; men a knee tunic over wide trousers gathered at the
     ankle; lords a wide night-indigo robe to the shins with cream embroidery at the neck and soft boots; women two wrappers (waist to ankle,
     and round the bust or over the shoulder) and a tall indigo head-wrap tied at the back; square leather amulets at the neck and upper arm
     (praise-singers wear dozens), sandals, iron and copper bracelets.
   Talowe: wrapped patterned rectangles of narrow-loom cloth in bands of brick red, indigo and cream with woven zigzags and diamonds; men one
     large cloth knotted on the left shoulder with the right arm bare over a short loin wrap; titled men a beaded collar and a cap; women a
     wrapper from chest to shin, a second cloth as a shawl, a small head-tie; heavy cast-bronze arm rings and anklets, glass and stone beads;
     kaolin white on face and arms in mourning; priests and mourners in tan raffia. Barefoot.
   Hirombe: palm fibre, bark cloth and beads; women layered shredded-fibre skirts to the knee with dark bands, a strip of bark cloth at the
     chest (the brief allows bare or a bark strip: Jessie's game keeps the strip), many strings of shell and seed beads; men a woven fibre apron
     and a fibre belt over a bark-cloth loin cover; a wide plaited straw hat for field work; red ochre and brass ankle bells at festivals.
   On the island, by state: captive (just landed: a cotton wrapper or loincloth of their own cloth, amulets cut off); enslaved (the issued
     coarse undyed smock, breeches or a plain skirt, barefoot, a head-wrap from a scrap, one hidden bead string); bigbaka (the smock dyed brown
     or dark blue and belted with a woven strip, the women's head-wraps tied the Ndasaro way in Talowe colours, the men's short wrapped cloths
     over breeches); ladino (Castilian dress for the Crown's eyes with a head-wrap and beads, a mainland wrapper at home, best indigo on holy
     days); forest village (island wear with mainland wrappers, head-wraps and bead strings).
   Hair is Claude A's (set once per person); on 'plaits' I add rows of braids along the scalp, on 'twists' long twists threaded with string. */
const ISW118_MAIN = { t: 0, mourn: new Map() };
const ISW118_CLOTH = { ndasaro: { mat: 'strip', c0: 'ndCotton', c1: 'ndIndigo', c2: 'ndNight', c3: 'ndCotton' }, talowe: { mat: 'band', c0: 'taCream', c1: 'taRed', c2: 'taIndigo', c3: 'taCream' },
  hirombe: { mat: 'palm', c0: 'hiPalm', c1: 'hiBand', c2: 'hiBand', c3: 'hiPalm' } };
function isw118Three(p) { return p === 'ndasaro' || p === 'talowe' || p === 'hirombe'; }
/* which look a mainland person wears now: worked out every few seconds and kept on their dna so the mesh rebuilds only on a change */
function isw118MainState(e) { const p = e.v.p118; if (!p || typeof p !== 'object') return null; const people = p.people, origin = isw118Three(people) ? people : isw118Three(p.origin) ? p.origin : 'ndasaro';
  const meis = people === 'keistila-main' || people === 'meiskeila';
  let grp = null; try { const C = typeof city112 === 'function' ? city112() : null, r = C && C.person(pid112(e)); grp = r && r.group; } catch (_) {}
  const enslaved = grp === 'enslaved' || (typeof enslaved72 === 'function' && enslaved72(e));
  let st;
  if (e.v.wear118) st = e.v.wear118; /* a story scene or QA can force a look */
  else if (meis && !enslaved) st = 'meiskeila'; /* of three hearths: their own dress (Jessie 26 Nov) */
  else if (p.forest || e.v.forest118 || people === 'nasi') st = 'forest';
  else if (enslaved) st = (p.bigbaka || people === 'bigbaka') ? 'bigbaka' : (e.v.landed118 != null && dayCount - e.v.landed118 < 1) ? 'captive' : 'enslaved';
  else if (people === 'ladino' || grp === 'ladino' || p.bigbaka || people === 'bigbaka' || e.v.landed118 != null) st = 'ladino';
  else st = 'homeland';
  let home = 0; if (st === 'ladino') { try { const b = propById(e.v.home); home = b && Math.hypot(e.x - (b.cx ?? b.x), e.z - (b.cz ?? b.z)) < 8 ? 1 : 0; } catch (_) {} }
  const hk = e.v.home, md = hk != null ? ISW118_MAIN.mourn.get(hk) : null, mourn = md != null && dayCount - md <= 7 ? 1 : 0;
  const fest = origin === 'hirombe' && (dayCount % 28) < 2 ? 1 : 0, holy = st === 'ladino' && dayCount % 7 === 0 ? 1 : 0;
  const field = origin === 'hirombe' && /farm|field|rice|garden/i.test(String(e.v.job || '')) ? 1 : 0;
  return { st, origin, rank: e.v.rank118 || '', home, mourn, fest, holy, field }; }
HH.on('killEnt:after', function (e) { try { if (e && e.v && e.v.home != null) ISW118_MAIN.mourn.set(e.v.home, dayCount); } catch (_) {} }, { id: 'killEnt@islandwear118-mourn', owner: 'claudeB', order: 118 });
HH.on('combatTick:before', function (dt) { try { ISW118_MAIN.t -= dt || 0; if (ISW118_MAIN.t > 0) return; ISW118_MAIN.t = 3;
  for (const e of villagers()) { if (!e.v || e.dead || !e.v.p118) continue; const dn = dnaOf(e); if (!dn) continue; const M = isw118MainState(e); if (!M) continue;
    const key = [M.st, M.origin, M.rank, M.home, M.mourn, M.fest, M.holy, M.field].join('|'); if (dn.main118 !== key) { dn.main118 = key; dn._v = (dn._v || 0) + 1; }
    if (M.st === 'mixmain' && !dn.mix118) { dn.mix118 = 1; dn._v++; } } } catch (err) { ISW117.err = String(err && err.message || err); } }, { id: 'combatTick@islandwear118-main', owner: 'claudeB', order: 124 });
function isw118MainParse(dn) { const k = dn && dn.main118; if (!k) return null; const [st, origin, rank, home, mourn, fest, holy, field] = k.split('|'); return { st, origin, rank, home: +home, mourn: +mourn, fest: +fest, holy: +holy, field: +field }; }
function isw118MainLook(dn, M, fem, kid, age) {
  const u = Number(dn.uid) || 13, h = k => isw117H(u * 5.17 + k), pick = (A, k) => A[Math.floor(h(k) * A.length) % A.length], O = M.origin, CL = ISW118_CLOTH[O] || ISW118_CLOTH.ndasaro;
  const cloth = (len, extra) => Object.assign({ len, mat: CL.mat, c0: CL.c0, c1: CL.c1, c2: CL.c2, c3: CL.c3, tier: 0, fringe: O === 'hirombe' ? .32 : .03, tatter: .03, flare: .05 }, extra || {});
  const L = { main: 1, M, O, st: M.st, fem, kid, rank: M.rank };
  if (M.st === 'captive') { if (O === 'hirombe') { if (fem) { L.skirt = cloth('knee', { tier: .55, fringe: .36, tatter: .12 }); L.chest = 'bark'; } else { L.loin = 'bark'; L.skirt = cloth('thigh', { mat: 'plait', c0: 'hiPalm', c1: 'straw', c2: 'hiBand', c3: 'hiPalm', fringe: .22, tatter: .16, flare: .03 }); } }
    else { L.loin = 'cloth'; if (fem) { L.skirt = cloth('knee', { tatter: .1 }); L.chest = 'cloth'; } else { L.skirt = cloth('thigh', { tatter: .18, flare: .03 }); if (h(6) < .5) L.shawl = Object.assign(cloth(.36), { tatter: .2, fringe: .02 }); } }
    /* v118.2 claudeA: men came off the boat in a torn wrapper of their own cloth too, not only a loincloth (they read as bare) */ L.headwrap = fem && !kid && h(1) < .5 ? 'scrap' : null; return L; }
  if (M.st === 'enslaved' || M.st === 'bigbaka') { const big = M.st === 'bigbaka', dye = big ? pick(['bigBrown', 'bigBlue', 'bigBrown'], 2) : 'wool';
    L.smock = dye; L.breeches = !fem; if (fem) L.skirt = { len: kid ? 'calf' : 'ankle', mat: 'wool', c0: big ? dye : 'woolD', c1: 'woolD', c2: 'brown', c3: 'wool', tier: 0, fringe: 0, tatter: .08, flare: .05 };
    L.headwrap = fem ? (big ? 'tallT' : 'scrap') : null; L.hidden = 1;
    if (big) { L.beads = 1; L.belt = 'taRed'; L.beltMat = 'band'; L.beltC1 = 'taIndigo'; L.beltC2 = 'taCream'; L.waistband = 1; if (!fem && !kid) L.over = { len: 'thigh', mat: 'band', c0: 'taCream', c1: 'taRed', c2: 'taIndigo', c3: 'taCream', fringe: .03, tatter: .05, flare: .04 }; }
    return L; }
  if (M.st === 'ladino') { L.castilian = 1; L.headwrap = fem ? (M.holy ? 'tallN' : pick(['white', 'tallN', 'white'], 3)) : null; L.beads = 1;
    if (fem) L.skirt = { len: kid ? 'calf' : 'ankle', mat: 'wool', c0: M.holy ? 'ndIndigo' : pick(['doublet', 'bigBrown', 'ndIndigo'], 4), c1: 'woolD', c2: 'ink', c3: 'wool', tier: 0, fringe: 0, tatter: .02, flare: .06 };
    if (M.home && !kid) L.over = cloth(fem ? 'calf' : 'knee', { flare: .04 }); return L; }
  if (M.st === 'forest') return null; /* island wear plus extras: see isw117LookOf */
  /* homeland */
  if (O === 'ndasaro') { if (fem) { L.skirt = cloth(kid ? 'calf' : 'ankle'); L.chest = 'cloth'; if (!kid && h(5) < .5) L.shawl = Object.assign(cloth(.42), { fringe: .05 }); L.headwrap = kid ? null : 'tallN'; }
      else { L.tunic = 1; L.trousers = 1; if (M.rank === 'lord') { L.robe = 1; L.skirt = { len: 'calf', mat: 'strip', c0: 'ndNight', c1: 'ndIndigo', c2: 'ink', c3: 'ndCream', tier: 0, fringe: 0, tatter: .01, flare: .12 }; } }
    L.amulets = kid ? 1 : M.rank === 'praise' ? 3 : 2; L.sandals = M.rank === 'lord' ? 0 : 1; L.boots = M.rank === 'lord' ? 1 : 0; L.bangles = 'iron'; return L; }
  if (O === 'talowe') { const raff = M.rank === 'priest' || M.mourn; const cl = raff ? { mat: 'palm', c0: 'raffia', c1: 'raffia', c2: 'hiBand', c3: 'raffia', fringe: .25, tatter: .06 } : {};
    if (fem) { L.skirt = cloth(kid ? 'knee' : 'calf', cl); L.chest = raff ? 'raffia' : 'cloth'; if (!kid) L.shawl = Object.assign(cloth(.38), { fringe: .04 }); L.headwrap = kid ? null : 'tieT'; }
    else { L.skirt = cloth('knee', cl); L.toga = raff ? 'raffia' : 'cloth'; L.loin = 'cloth'; if (M.rank === 'titled') { L.collar = 1; L.cap = 1; } }
    L.bronze = kid ? 1 : 2; L.beads = 1; L.kaolin = M.mourn; return L; }
  /* hirombe */
  if (fem) { L.skirt = cloth(kid ? 'knee' : 'knee', { tier: .55, fringe: .38, tatter: .12, flare: .07 }); if (!kid) L.over = cloth('hip', { mat: 'palm', c0: 'hiPalm', c1: 'hiPalm', tier: 0, fringe: .4, tatter: .1, flare: .05 }); L.chest = 'bark'; L.strings = kid ? 2 : 5; }
  else { L.skirt = cloth('thigh', { mat: 'plait', c0: 'hiPalm', c1: 'straw', c2: 'hiBand', c3: 'hiPalm', tier: 0, fringe: .2, tatter: .08, flare: .03 }); L.loin = 'bark'; L.fibreBelt = 1; L.strings = 1; L.hat = M.field ? 1 : 0; }
  L.bells = M.fest; L.ochre = M.fest; return L; }
/* painted garments for the mainland looks */
function isw118MainSurface(dn, out, kid, look) {
  const G = [], L = look.L, fem = !!L.fem, OUT = -1, u = Number(dn.uid) || 7, vtx = i => (i == null || !MB?.pos) ? [0, 0, 0] : [MB.pos[i * 3], MB.pos[i * 3 + 1], MB.pos[i * 3 + 2]], col = k => isw117Col(k, 'tan');
  const grain = (i, base, k) => { const [x, y, z] = vtx(i); const n = Math.sin(x * 37 + y * 11 + u) * Math.sin(z * 29 - y * 17) * .5 + .5, s = Math.sin(y * 23 + x * 9) * .5 + .5; return base.map(v => v * (.88 + .12 * n + .05 * s) * (k || 1)); };
  const mix = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t), CL = ISW118_CLOTH[L.O] || ISW118_CLOTH.ndasaro; let JJ = null;
  /* the people's cloth painted on the body: strips with indigo stripes and checks (Ndasaro), bands with zigzags and diamonds (Talowe), fibre or bark (Hirombe) */
  const C0 = col(CL.c0), C1 = col(CL.c1), C2 = col(CL.c2);
  /* painted on the body the mesh is coarse (a few cm between vertices), so the painted cloth keeps to broad forms: whole 13 cm strips of
     cream or indigo with a pinstripe and a dark seam (Ndasaro), 10 cm bands of brick red, cream and indigo (Talowe); the fine checks,
     zigzags and diamonds live in the cloth shader on the hanging pieces */
  const strip = (i, g0, g1) => { const [x, y, z] = vtx(i); const sx = (x + (z > 0 ? 3.1 : 0) + 6.5) / 1.3, si = Math.floor(sx), sf = sx - si, kind = isw117H(si * 3.7 + u); const m = kind < .5 ? .12 : .3;
    let c = grain(i, g0.map((v, j) => v + (g1[j] - v) * m)); if (sf < .07 || sf > .93) c = c.map(v => v * .86); return c; };
  /* Talowe on the body: the cloth's ground colour, its band colour along the edges (the pattern itself is on the hanging cloth) */
  const band = (i, edgeD) => { let c = grain(i, C1.map((v, j) => v * .92 + C2[j] * .08)); if (edgeD != null && edgeD < .5) c = grain(i, C2); if (edgeD != null && edgeD >= .5 && edgeD < .75) c = grain(i, C0); return c; };
  const bark = (i) => { const [x, y, z] = vtx(i); let c = grain(i, col('bark')); if (Math.abs(Math.sin(y * 38 + Math.sin(x * 6) * .4)) > .9) c = c.map(v => v * .8); if (Math.sin(x * 22 + y * 3) > .93) c = c.map(v => v * 1.15); return c; };
  const fibre = (i) => { const [x, y, z] = vtx(i); const s = Math.sin(x * 26 + z * 26); let c = grain(i, col('hiPalm')).map(v => v * (.88 + .16 * Math.abs(s))); if (Math.abs(s) < .08) c = c.map(v => v * .7); return c; };
  const own = i => L.O === 'talowe' ? band(i) : L.O === 'hirombe' ? fibre(i) : strip(i, C0, C1);
  const woolC = (i, base) => { const [x, y, z] = vtx(i); let c = grain(i, base); const w = Math.sin(x * 60) * Math.sin(y * 60); c = c.map(v => v * (.94 + .06 * w)); const px = Math.floor(x / 1.1 + 7), py = Math.floor(y / 1.3 + 9); if (isw117H(px * 13 + py * 7 + u) > .9) c = c.map(v => v * .8); if (Math.abs(Math.abs(x) - 1.75) < .05) c = c.map(v => v * .7); return c; };
  /* under every hanging skirt: a dark wrap, so nothing reads as bare when the cloth lifts */
  if (L.skirt && fem) G.push({ k: 'mn-under', off: .004, hem: .01, col: col('dark'), colorAt: i => grain(i, col('dark')), f: (g, t) => g === 1 ? .3 : g === 7 ? .45 - t : OUT });
  /* loin wraps: cloth or bark-cloth over the hips, passed between the legs, tucked at the waist in front */
  if (L.loin) G.push({ k: 'mn-loin', off: .006, hem: .01, col: C0, f: (g, t, y, J) => g === 1 ? .3 - Math.max(0, y - (J.hpL[1] + .8)) * 2 : g === 7 ? .12 - t : OUT, colorAt: i => L.loin === 'bark' ? bark(i) : own(i) });
  /* chest: a wrapper round the bust (cloth), a bark-cloth strip (Hirombe), raffia (Talowe mourners) */
  if (L.chest) G.push({ k: 'mn-chest', off: .008, hem: .012, col: C0, f: (g, t, y, J) => { JJ = J; if (g !== 0) return OUT; const top = J.shL[1] - (L.chest === 'bark' ? .75 : .45), bot = L.chest === 'bark' ? J.shL[1] - 1.85 : L.O === 'talowe' ? J.hpL[1] + .5 : J.shL[1] - 2.2; return Math.min(top - y, y - bot) * .5; },
    colorAt: i => { let c = L.chest === 'bark' ? bark(i) : L.chest === 'raffia' ? grain(i, col('raffia')) : L.O === 'talowe' ? band(i, JJ ? (JJ.shL[1] - .45 - vtx(i)[1]) * 1.4 : null) : own(i); const [x, y, z] = vtx(i); if (z < 0 && Math.abs(x + .9) < .25 && L.chest === 'cloth') c = c.map(v => v * .82); return c; } });
  /* Ndasaro tunic: knee length, short sleeves, a slit neck; trousers wide to the ankle and gathered there with a drawstring */
  if (L.tunic) G.push({ k: 'mn-tunic', off: .008, hem: .012, col: C0, f: (g, t, y, J, i) => { JJ = J; const [x, , z] = vtx(i); if (g === 0) return (z < 0 && Math.abs(x) < .12 && y > J.neck[1] - 1.3) ? OUT : .4; if (g === 2) return (J.neck[1] - .35) - y; if (g === 1) return .35; if (g === 7) return .62 - t; if (g === 4) return (L.robe ? .9 : .38) - t; return OUT; },
    colorAt: i => { const [x, y, z] = vtx(i); let c = L.robe ? grain(i, col('ndNight')) : strip(i, C0, C1); const J = JJ; if (J && y > J.neck[1] - 1.6 && z < 0 && Math.abs(x) < .7) { const r = Math.hypot(x, y - (J.neck[1] - .4)); if (L.robe && (Math.abs(r - .9) < .08 || (Math.abs(r - 1.15) < .05 && Math.sin(Math.atan2(y, x) * 18) > 0))) c = col('ndCream'); } return c; } });
  if (L.trousers) G.push({ k: 'mn-trousers', off: .006, hem: .01, col: C0, f: (g, t) => g === 1 ? .3 : g === 7 ? .5 : g === 8 ? .93 - t : OUT, colorAt: i => { let c = strip(i, C0, C1); if (MB.gc && MB.gc[i] === 8) { const t = MB.lt[i] / 1e4; if (t > .82) c = c.map(v => v * (Math.sin(vtx(i)[0] * 60) > 0 ? .78 : .92)); } return c; } });
  /* Talowe: the large cloth knotted on the left shoulder, wrapped under the right arm, which stays bare */
  if (L.toga) G.push({ k: 'mn-toga', off: .01, hem: .012, col: C0, f: (g, t, y, J, i) => { if (g !== 0 && g !== 1 && !(g === 4 && t < .2 && vtx(i)[0] > 0)) return OUT; const [x] = vtx(i); const ax = J.shL[0] * .9, ay = J.shL[1] + .3, bx = -J.hpL[0] * 1.2, by = J.hpL[1] + .6, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), d = ((x - ax) * dy - (y - ay) * dx) / l;
      if (g === 1) return .3; JJ = J; return d > -1.1 ? .4 : OUT; }, colorAt: i => { if (L.toga === 'raffia') return grain(i, col('raffia')); const J = JJ; if (!J) return band(i); const [x, y] = vtx(i); const ax = J.shL[0] * .9, ay = J.shL[1] + .3, bx = -J.hpL[0] * 1.2, by = J.hpL[1] + .6, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), d = ((x - ax) * dy - (y - ay) * dx) / l; return band(i, d + 1.1); } });
  /* the issued smock: coarse undyed wool to the knee, short sleeves, a drawstring neck; patched, stained dark at the hem */
  if (L.smock) { const base = col(L.smock); G.push({ k: 'mn-smock', off: .008, hem: .012, col: base, f: (g, t, y, J) => { if (g === 0) return Math.min(.35, ((J.neck[1] - .4) - y) * .5); if (g === 1) return .35; if (g === 7) return (fem ? .4 : .5) - t; if (g === 4) return .4 - t; if (g === 2) return (J.neck[1] - .35) - y; return OUT; },
      colorAt: i => { const [x, y, z] = vtx(i); let c = woolC(i, base); if (MB.gc && MB.gc[i] === 7) c = c.map(v => v * (.85 + .15 * (1 - MB.lt[i] / 1e4))); return c; } });
    if (L.waistband) G.push({ k: 'mn-strip', off: .016, hem: .006, col: col('taRed'), f: (g, t, y, J) => (g === 0 || g === 1) ? .2 - Math.abs(y - (J.hpL[1] + .9)) * 1.2 : OUT, colorAt: i => { const [x, y] = vtx(i); const k = Math.floor(x / .4) % 3; return grain(i, col(k === 0 ? 'taRed' : k === 1 ? 'taIndigo' : 'taCream')); } }); }
  if (L.breeches) G.push({ k: 'mn-breeches', off: .006, hem: .01, col: col('woolD'), f: (g, t) => g === 1 ? .3 : g === 7 ? .5 : g === 8 && t < .15 ? .2 : OUT, colorAt: i => woolC(i, col('woolD')) });
  /* ladino: Castilian dress. Men a linen shirt, a dark wool doublet buttoned down the front, breeches, knitted hose and black shoes. Women a
     linen chemise, a dark laced bodice and a long wool skirt (the hanging piece). */
  if (L.castilian) { const LIN = col('cream'), DB = col(L.M.holy ? 'ndIndigo' : 'doublet');
    G.push({ k: 'mn-shirt', off: .007, hem: .012, col: LIN, f: (g, t, y, J) => { JJ = J; if (g === 4 || g === 5) return t < .96 ? .4 : OUT; if (g === 0) return .35; if (g === 2) return (J.neck[1] - .3) - y; if (g === 1) return .3; return OUT; }, colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, LIN); if (Math.abs(Math.sin(x * 22 + z * 18)) > .9) c = c.map(v => v * .86); return c; } });
    if (fem) G.push({ k: 'mn-bodice', off: .011, hem: .01, col: DB, f: (g, t, y, J, i) => { if (g === 0) { const top = J.shL[1] - 1.1, bot = J.hpL[1] + .7; return Math.min(top - y, y - bot) * .6 + .02; } if (g === 1) return y > J.hpL[1] + .5 ? .1 : OUT; return OUT; },
      colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, DB); if (z < 0 && Math.abs(x) < .2) c = Math.abs(x) < .04 ? c.map(v => v * .4) : Math.abs(Math.abs(x) - Math.abs(Math.sin(y * 4)) * .16) < .04 ? col('cream') : c; return c; } });
    else { G.push({ k: 'mn-doublet', off: .012, hem: .01, col: DB, f: (g, t, y, J) => g === 0 ? (y > J.neck[1] - .5 ? OUT : .4) : g === 1 ? (y > J.hpL[1] + .35 ? .2 : OUT) : g === 4 ? .9 - t : OUT,
        colorAt: i => { const [x, y, z] = vtx(i); let c = grain(i, DB); if (z < 0 && Math.abs(x) < .06) c = c.map(v => v * .6); if (z < 0 && x > .06 && x < .16 && Math.sin(y * 3.6) > .8) c = [.6, .55, .45]; if (Math.abs(Math.sin(y * 2.2)) > .985) c = c.map(v => v * .75); return c; } });
      G.push({ k: 'mn-breeches2', off: .008, hem: .01, col: DB, f: (g, t) => g === 1 ? .3 : g === 7 ? .5 : g === 8 && t < .1 ? .2 : OUT, colorAt: i => grain(i, DB, .9) });
      G.push({ k: 'mn-hose', off: .005, hem: .008, col: col('wool'), f: (g, t) => g === 8 ? .4 : g === 9 ? .3 : OUT, colorAt: i => { const [x, y] = vtx(i); if (MB.gc && MB.gc[i] === 9) return y < .3 ? [.06, .05, .05] : [.12, .1, .09]; return grain(i, col('wool')).map(v => v * (Math.sin(y * 40) > .5 ? .94 : 1)); } }); } }
  /* sandals (Ndasaro), soft boots (lords) */
  if (L.sandals || L.boots) { const lc = col('ndLeather'); let fy0 = Infinity; try { for (let i = 0; i < MB.n; i++) if (MB.gc[i] === 9) fy0 = Math.min(fy0, MB.pos[i * 3 + 1]); } catch (_) {}
    G.push({ k: 'mn-foot', off: .005, hem: .008, col: lc, f: (g, t, y, J, i) => { if (L.boots) return g === 9 ? .3 : g === 8 && t > .7 ? .25 : OUT; if (g !== 9) return OUT; const [x, yy, z] = vtx(i); if (yy < fy0 + .14) return .2; if (Math.abs(yy - (fy0 + .5)) < .07) return .05; return OUT; }, colorAt: i => { let c = grain(i, lc); const [x, y] = vtx(i); if (Math.abs(Math.sin(y * 9 + x * 3)) > .95) c = c.map(v => v * .7); return c; } }); }
  /* Hirombe fibre belt; red ochre at festivals (on the skin of the arms and shoulders, streaked) */
  if (L.fibreBelt) G.push({ k: 'mn-fbelt', off: .014, hem: .006, col: col('hiPalm'), f: (g, t, y, J) => (g === 0 || g === 1) ? .16 - Math.abs(y - (J.hpL[1] + .75)) * 1.2 : OUT, colorAt: i => { const [x, y, z] = vtx(i); return grain(i, col('hiPalm')).map(v => v * (Math.sin((y * 9 + x * 4) * 3.14) > .6 ? .75 : 1)); } });
  if (L.ochre) G.push({ k: 'mn-ochre', off: .002, hem: 0, col: col('ochreR'), f: (g, t) => (g === 4 && t < .6) ? .2 : OUT, colorAt: i => { const [x, y, z] = vtx(i); return grain(i, col('ochreR'), Math.sin(y * 7 + x * 5) > 0 ? .9 : 1.05); } });
  if (L.kaolin) G.push({ k: 'mn-kaolin', off: .002, hem: 0, col: col('kaolin'), f: (g, t, y, J, i) => { if (g !== 4 && g !== 5) return OUT; const [x, yy, z] = vtx(i); return Math.abs(Math.sin(yy * 5.5)) > .82 ? .1 : OUT; }, colorAt: i => grain(i, col('kaolin')) });
  return G;
}
/* head-wraps, amulets, bronze, beads, caps and hats, and the hair extras */
function isw118Wrap(M, D, dn, kind, look) { if (typeof headPoint !== 'function') return; const sd = headPoint(D, dn, .98, .1, 0), fr = headPoint(D, dn, 0, .22, 0), top = headPoint(D, dn, 0, .985, 0);
  const rx = Math.abs(sd[0]) * 1.07, cz = fr[2] + rx * 1.02, rz = rx * 1.1, y0 = fr[1] - .004, yt = top[1];
  const C = kind === 'tallT' || kind === 'tieT' ? ['taRed', 'taIndigo', 'taCream'] : kind === 'white' ? ['cream', 'linen', 'cream'] : kind === 'scrap' ? ['wool', 'woolD', 'wool'] : ['ndIndigo', 'ndNight', 'ndCotton'];
  const cA = isw117Col(C[0]), cB = isw117Col(C[1]), cC = isw117Col(C[2]), tall = kind === 'tallN' || kind === 'tallT' ? 1 : kind === 'white' ? .45 : kind === 'tieT' ? .25 : .12;
  const rings = []; const N = 7; for (let k = 0; k <= N; k++) { const f = k / N, y = y0 + (yt - y0 + .15 * tall) * f, sc = f < .6 ? 1 + .04 * Math.sin(f * 11) : 1 - (f - .6) * (1.9 - tall * .5); rings.push({ y, rx: rx * sc * (1 - .1 * tall * f), rz: rz * sc * (1 + .18 * tall * f), cz: cz + .07 * tall * f * f, cx: 0 }); }
  /* folds: each turn of the cloth a band, edges inked, the stripes of the cloth running along the turns */
  hTube(M, 2, rings, (i, a) => { const turn = Math.floor(i / 1.3) % 3, edge = Math.abs(Math.sin(a * 2 + i * 1.7)) > .93; let c = turn === 0 ? cA : turn === 1 ? cB : cA.map((v, j) => v * .9 + cC[j] * .1); if (Math.sin(a * 9 + i) > .7 && kind !== 'scrap') c = cC.map(v => v * .95); if (edge) c = c.map(v => v * .62); return c.map(v => v * (.9 + .1 * Math.sin(a * 3 + i))); }, { seg: 16 });
  hEll(M, 2, [0, rings[N].y, rings[N].cz], [rx * .38, .012, rz * .38], cA.map(v => v * .85), { seg: 10, ring: 4 });
  /* the knot at the back and its two tails */
  const by = y0 + (yt - y0) * .45, bz = cz + rz * .98; hEll(M, 2, [0, by, bz], [.028, .022, .02], cB, { seg: 8, ring: 5 }); if (kind !== 'scrap') { hEll(M, 2, [-.018, by - .05, bz + .006], [.014, .05, .006], cA, { seg: 7, ring: 4, rot: .15 }); hEll(M, 2, [.02, by - .045, bz + .006], [.013, .044, .006], cC, { seg: 7, ring: 4, rot: -.2 }); } }
function isw118Amulet(M, b, c, s, K) { hEll(M, b, c, [.012 * K * s, .013 * K * s, .005 * K * s], d => { const e = Math.max(Math.abs(d[0]), Math.abs(d[1])); return e > .8 ? [.32, .19, .1] : [.48, .3, .17]; }, { seg: 6, ring: 4 }); hEll(M, b, [c[0], c[1] - .004 * K, c[2] - .0045 * K * s], [.002 * K, .009 * K * s, .0012 * K], [.28, .17, .09], { seg: 5, ring: 3 }); }
function isw118MainDetails(M, D, dn, age, look) {
  const L = look.L, K = D.H / 1.75, T = D.torso, u = Number(dn.uid) || 7, prev = HFX; HFX = null;
  try {
    const ny = T * .935, rx = D.shH * .5, rz = D.chD * .66 + (look.fem ? D.bust * .3 : 0);
    const strand = (n, drop, cols, sz, b) => { for (let j = 0; j < n; j++) { const t = j / (n - 1), a = Math.PI * (1.1 + .8 * t), x = Math.cos(a) * rx * (1 + drop * .15), z = Math.sin(a) * rz * (1 + drop * .2) - .024 * K, y = ny - (.03 + drop) * K * Math.sin(t * Math.PI);
      hEll(M, b ?? 1, [x, y, z], [sz * K, sz * 1.05 * K, sz * K], cols[(j + u) % cols.length], { seg: 6, ring: 3 }); } };
    if (L.headwrap) isw118Wrap(M, D, dn, L.headwrap, look);
    /* amulets: square leather pouches on a cord at the neck, and bound to the upper arm (praise-singers: dozens) */
    if (L.amulets) { const n = L.amulets === 3 ? 9 : L.amulets === 2 ? 3 : 1; for (let j = 0; j < 11; j++) { const t = j / 10, a = Math.PI * (1.1 + .8 * t); hEll(M, 1, [Math.cos(a) * rx * .95, ny - .03 * K * Math.sin(t * Math.PI), Math.sin(a) * rz - .022 * K], [.0018 * K, .0018 * K, .0018 * K], [.3, .2, .12], { seg: 4, ring: 2 }); }
      for (let k = 0; k < n; k++) { const t = n === 1 ? .5 : .2 + .6 * k / (n - 1), a = Math.PI * (1.1 + .8 * t); isw118Amulet(M, 1, [Math.cos(a) * rx * .9, ny - .055 * K * Math.sin(t * Math.PI) - .012 * K, Math.sin(a) * rz - .03 * K], k === (n >> 1) ? 1.2 : .85, K); }
      if (!look.kid) for (const b of [3, 5]) { const R = D.uaR * 1.03 + .003 * K; hTube(M, b, [{ y: -D.ua * .3, rx: R, rz: R }, { y: -D.ua * .36, rx: R, rz: R }], () => [.36, .22, .12], { seg: 12, capTop: false }); const m = L.amulets === 3 ? 3 : 1; for (let k = 0; k < m; k++) isw118Amulet(M, b, [R * Math.cos(-.4 + k * .5) * (b === 3 ? -1 : 1), -D.ua * .38, R * Math.sin(-.4 + k * .5)], .8, K); } }
    /* iron and copper bracelets (Ndasaro); heavy cast bronze rings and anklets (Talowe) */
    if (L.bangles) for (const b of [4, 6]) { const R = D.faR * .95 + .004 * K; for (let k = 0; k < 3; k++) hTube(M, b, [{ y: -D.fa * (.84 + k * .035), rx: R, rz: R * .92 }, { y: -D.fa * (.86 + k * .035), rx: R * 1.02, rz: R * .94 }], () => k % 2 ? isw117Col('copper') : isw117Col('iron'), { seg: 12, capTop: false }); }
    if (L.bronze) { const BZ = isw117Col('bronze'); for (const b of [3, 5]) { const R = D.uaR * 1.02 + .006 * K; hTube(M, b, [{ y: -D.ua * .32, rx: R, rz: R }, { y: -D.ua * .38, rx: R * 1.06, rz: R * 1.06 }, { y: -D.ua * .44, rx: R, rz: R }], (i, a) => BZ.map(v => v * (.8 + .35 * Math.max(0, Math.sin(a + 1)) + .08 * Math.sin(a * 8))), { seg: 14, capTop: false }); }
      for (const b of [4, 6]) { const R = D.faR + .007 * K; hTube(M, b, [{ y: -D.fa * .8, rx: R, rz: R }, { y: -D.fa * .9, rx: R * 1.04, rz: R * 1.04 }], (i, a) => BZ.map(v => v * (.8 + .3 * Math.max(0, Math.sin(a + 1)))), { seg: 14, capTop: false }); }
      if (L.bronze > 1) for (const b of [8, 10]) { const sh = D.shin - .055 * K, R = D.knR * .72 + .008 * K; hTube(M, b, [{ y: -sh * .86, rx: R, rz: R }, { y: -sh * .94, rx: R * 1.05, rz: R * 1.05 }], (i, a) => BZ.map(v => v * (.8 + .3 * Math.max(0, Math.sin(a + 1)))), { seg: 14, capTop: false }); } }
    /* Hirombe brass ankle bells at festivals */
    if (L.bells) for (const b of [8, 10]) { const sh = D.shin - .055 * K, R = D.knR * .7 + .01 * K; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; hEll(M, b, [Math.cos(a) * R, -sh * .9, Math.sin(a) * R], [.007 * K, .008 * K, .007 * K], [.75, .6, .28], { seg: 6, ring: 4 }); } }
    /* beads: glass and stone (Talowe, Bigbaka, ladino); shell and seed strings, many (Hirombe women); one hidden string under the smock */
    if (L.beads && !look.kid) strand(15, 0, L.O === 'talowe' ? [[.2, .45, .55], [.62, .2, .14], [.86, .78, .5], [.15, .2, .35]] : [[.85, .8, .7], [.3, .2, .12], [.6, .2, .12]], .0055);
    if (L.strings) for (let s = 0; s < L.strings; s++) strand(13 + s * 2, s * .025, s % 2 ? [[.94, .91, .85], [.86, .82, .72]] : [[.35, .22, .12], [.94, .91, .85], [.55, .4, .2]], .0045 + (s % 2) * .001);
    if (L.hidden) strand(9, -.012, [[.3, .2, .12], [.62, .2, .14]], .0035);
    /* titled Talowe: a beaded collar and a round cap; Hirombe field hat: a wide flat plait of rice straw */
    if (L.collar) for (let r = 0; r < 3; r++) { const N = 19 + r * 2; for (let j = 0; j < N; j++) { const t = j / (N - 1), a = Math.PI * (1.08 + .84 * t); hEll(M, 1, [Math.cos(a) * D.shH * (.52 + r * .07), T * (.955 - r * .02), Math.sin(a) * D.chD * (.7 + r * .1) - .02 * K], [.005 * K, .005 * K, .004 * K], [[.62, .2, .14], [.2, .4, .55], [.86, .78, .5]][(j + r) % 3], { seg: 5, ring: 3 }); } }
    if (L.cap && typeof headPoint === 'function') { const top = headPoint(D, dn, 0, .99, 0), sd = headPoint(D, dn, .98, .2, 0), r = Math.abs(sd[0]) * 1.08; hTube(M, 2, [{ y: top[1] - .05, rx: r, rz: r * 1.05, cz: top[2] + r }, { y: top[1] + .012, rx: r * .95, rz: r, cz: top[2] + r }, { y: top[1] + .03, rx: r * .5, rz: r * .55, cz: top[2] + r }], (i, a) => (Math.sin(a * 10 + i) > .4 ? isw117Col('taRed') : isw117Col('taIndigo')), { seg: 16 }); }
    if (L.hat && typeof headPoint === 'function') { const top = headPoint(D, dn, 0, .99, 0), sd = headPoint(D, dn, .98, .2, 0), r = Math.abs(sd[0]); const cz = top[2] + r;
      hTube(M, 2, [{ y: top[1] - .03, rx: r * 1.05, rz: r * 1.1, cz }, { y: top[1] + .02, rx: r * .9, rz: r * .95, cz }, { y: top[1] + .035, rx: .01, rz: .01, cz }], (i, a) => isw117Col('straw').map(v => v * (Math.sin(a * 30 + i * 3) > 0 ? .9 : 1.04)), { seg: 18 });
      hTube(M, 2, [{ y: top[1] - .03, rx: r * 1.05, rz: r * 1.1, cz }, { y: top[1] - .045, rx: r * 3.3, rz: r * 3.4, cz }], (i, a) => isw117Col('straw').map(v => v * (Math.sin(a * 48) > 0 ? .86 : 1.02)), { seg: 24 }); }
    isw118HairX(M, D, dn, age, look);
  } finally { HFX = prev; }
}
/* hair extras on Claude A's styles: rows of braids along the scalp ('plaits' on a mainland head) and long twists threaded with string ('twists') */
function isw118HairX(M, D, dn, age, look) { const hs = dn.hair && dn.hair.style; if (!hs || typeof headFn !== 'function') return; const wrapped = look && look.L && /tall/.test(look.L.headwrap || ''); const hc = hairCol(dn, age ?? 30), sc = D.headH / .235, u = Number(dn.uid) || 7;
  const sp = (x, y, z, f) => { const l = Math.hypot(x, y, z) || 1; return headFn([x / l, y / l, z / l], D, dn, f); };
  if (hs === 'plaits' && !wrapped) { const rows = look.fem ? 9 : 7; for (let r = 0; r < rows; r++) { const x = -.78 + 1.56 * r / (rows - 1), q = Math.sqrt(1 - x * x);
      for (let k = 0; k <= 22; k++) { const th = -1.05 + 3.0 * k / 22, y = Math.cos(th) * q, z = Math.sin(th) * q, w = (k % 2 ? 1 : -1) * .05; const p = sp(x + w * .15, y, z, 1.03);
        hEll(M, 2, p, [.0085 * sc, .0085 * sc, .0085 * sc], hc.map(v => v * (k % 2 ? .82 : 1.05)), { seg: 6, ring: 3 }); }
      if (look.fem && r % 2 === 0) { const p0 = sp(x, -.45, .9, 1.02); for (let j = 0; j < 7; j++) hEll(M, 2, [p0[0] + Math.sin(j * 2.1) * .003, p0[1] - j * .022 * sc, p0[2] + .006 * j], [.0075 * sc, .012 * sc, .0075 * sc], hc.map(v => v * (j % 2 ? .82 : 1.04)), { seg: 6, ring: 3 }); } } }
  if (hs === 'twists') { const n = look.fem ? 22 : 16, len = (look.fem ? .17 : .1) * sc; for (let k = 0; k < n; k++) { const a = isw117H(u + k * 3.3) * 6.283, el = .15 + .75 * isw117H(u * 2 + k * 1.7); const dx = Math.cos(a) * Math.cos(el), dz = Math.sin(a) * Math.cos(el) + .25, dy = Math.sin(el);
      if (dz < -.55 && dy < .55) continue; const p0 = sp(dx, dy, dz, 1.02), l = Math.hypot(dx, dy, dz), n0 = [dx / l, dy / l, dz / l];
      for (let j = 0; j < 8; j++) { const f = j / 7, p = [p0[0] + n0[0] * len * f * .55, p0[1] + n0[1] * len * f * .35 - len * f * .7, p0[2] + n0[2] * len * f * .55], string = j % 2 === 1 && j < 7;
        hEll(M, 2, p, [(string ? .0072 : .0085) * sc, .013 * sc, (string ? .0072 : .0085) * sc], string ? [.08, .06, .05] : hc.map(v => v * (.9 + .15 * (j % 3) / 2)), { seg: 6, ring: 3 }); } } } }

/* who wears it: the mother decides. Recomputed every few seconds for anyone with known parents; cached on the person (e.v.her118)
   so a grown child keeps it when the parents are gone. 'mix': island mother, settler father; 'settler': settler mother, island father. */
function isw118Orig(e) { try { if (!e || !e.v) return false; if (e.v.her118) return e.v.her118 === 'orig'; const dn = dnaOf(e); return !!(e.v.native63 || originalWearPerson(dn)); } catch (_) { return false; } }
function isw118Heritage(e) { try {
  if (!e || !e.v) return null; if (e.v.her118Fixed) return e.v.her118; const pn = e.v.parent; if (!pn && !Array.isArray(e.v.parents66)) return e.v.her118 || null;
  const mom = typeof baby118Mother === 'function' ? baby118Mother(e) : villagers().find(o => o.v.name === pn); const playerDad = typeof FAM !== 'undefined' && pn === FAM.me;
  const dad = playerDad ? 'player' : (typeof baby118Father === 'function' ? baby118Father(e, mom) : null); if (!mom && !e.v.her118) return null;
  const mo = mom ? isw118Orig(mom) : e.v.her118 === 'mix' || e.v.her118 === 'orig', da = dad === 'player' ? false : dad ? isw118Orig(dad) : null;
  const her = mo && da === false ? 'mix' : mo && da ? 'orig' : !mo && da ? 'settler' : mo ? 'orig' : 'settler'; if (mom && dad) e.v.her118Fixed = 1; return e.v.her118 = her; } catch (_) { return null; } }
const ISW118_HER = { t: 0 };
HH.on('combatTick:before', function (dt) { try { if (HH.identity118) return; /* [IDENTITY v118] drives the dress once it is in */ ISW118_HER.t -= dt || 0; if (ISW118_HER.t > 0) return; ISW118_HER.t = 3;
  for (const e of villagers()) { if (!e.v || (!e.v.parent && !e.v.parents66 && !e.v.her118)) continue; const her = isw118Heritage(e); if (!her) continue; const dn = dnaOf(e); if (!dn) continue;
    const want = her === 'mix' ? 1 : 0; if ((dn.mix118 | 0) !== want) { dn.mix118 = want; dn._v = (dn._v || 0) + 1; }
    if (her === 'settler' && dn.islandBorn115) { dn.islandBorn115 = false; dn._v = (dn._v || 0) + 1; } } } catch (_) {} }, { id: 'combatTick@islandwear118-heritage', owner: 'claudeB', order: 121 });
/* ---------- 9. checks and the API ---------- */
/* how many cloth particles and cell centres sit inside the measured body (no margin): 0 means nothing passes through */
function isw117Penetration(uid) {
  const st = ISW117.st.get(Number(uid)); if (!st) return null; const B = HU.bones, out = { particles: 0, inside: 0, cells: 0, cellsInside: 0, worst: 0, byPiece: {} };
  out.where = []; let wb = -1; const t = [0, 0, 0]; const test = (x, y, z) => { let worst = 0; wb = -1; const Lb = st.P.list; for (let k = 0; k < Lb.length; k++) { const BP = Lb[k].P; isw117Xf(st.invA, k * 16, x, y, z, t); if (t[1] < BP.y0 || t[1] > BP.y1) continue; const c = isw117Center(BP, t[1]), dx = t[0] - c[0], dz = t[2] - c[1], d = Math.hypot(dx, dz), R = isw117Rad(BP, t[1], Math.atan2(dz, dx)); if (d < R && R - d > worst) { worst = R - d; wb = Lb[k].b; } } return worst; };
  for (const pc of st.pieces) { let pin = 0, cin = 0; const p = pc.p;
    for (let i = 0; i < pc.N; i++) { if (!pc.inv[i]) continue; out.particles++; const w = test(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); if (w > .002) { out.inside++; pin++; out.worst = Math.max(out.worst, w); out.where.push([pc.kind, 'p', i % pc.R, wb, +w.toFixed(3)]); } }
    const C = pc.closed ? pc.C : pc.C - 1; for (let a = 0; a < C; a++) for (let r = 0; r < pc.R - 1; r++) { const i0 = a * pc.R + r, i1 = ((a + 1) % pc.C) * pc.R + r, i2 = i1 + 1, i3 = i0 + 1; out.cells++;
      const x = (p[i0 * 3] + p[i1 * 3] + p[i2 * 3] + p[i3 * 3]) / 4, y = (p[i0 * 3 + 1] + p[i1 * 3 + 1] + p[i2 * 3 + 1] + p[i3 * 3 + 1]) / 4, z = (p[i0 * 3 + 2] + p[i1 * 3 + 2] + p[i2 * 3 + 2] + p[i3 * 3 + 2]) / 4; const w = test(x, y, z); if (w > .002) { out.cellsInside++; cin++; out.worst = Math.max(out.worst, w); out.where.push([pc.kind, 'c', r, wb, +w.toFixed(3)]); } }
    out.byPiece[pc.kind + (pc.layer ? pc.layer : '')] = { inside: pin, cellsInside: cin }; }
  return out;
}
HH.islandWear117 = { looks: ISW117.looks, wind: (x, y, z) => wind117(x, y, z).slice(), air: AIR117, stat: () => Object.assign({}, ISW117.stat), penetration: isw117Penetration,
  reset: uid => { const st = ISW117.st.get(Number(uid)); if (st) st.init = false; }, lookOf: isw117LookOf, heritage: isw118Heritage, mixLook: isw118MixLook, state: uid => ISW117.st.get(Number(uid)), ISW117 };
