/* ===================== [PLANT BOOK 16] BEGIN · owner claudeA · HH.plantBook16 · ?plantbook=off =====================
   The plants of the shore, the pine wood and the village in the Build Book, page Trees & Plants. Jessie, 1 Jan 2027: "when everyone is doing their plant work, did that get added to the build book?" It had not: the page had trees only.

   page      the tarajal and the faya among the island's trees; a shelf of four low plants of shore and pine wood; a shelf of the village's ten flowers, and the mallow and nettle that come by themselves behind a house
   pictures  a plant's picture in the book is the plant: its own model, lit by the game's own leaf shader into a small picture, one each frame while the page is open, then kept. Until now every tree with leaves from the
             leaf sheet (all of the island's) stood there as white squares on a pink stem, since the book's old painter knows no picture sheets
   planting  one, a group of four or a drift of nine, where one aims, standing as such plants stand: round one another, not in rows. Each goes in only where it can live [S where each grows, G the metres]: sea lettuce and sea
             lavender in the reach of the spray, jara away from it, the flowers of the village on earth and not in the sand by the sea. What does not fit is not paid for
   then      it is one of the plants of 055zzzzzzzzk2: it starts small, is grown after four days, goes through its year, bends in the wind, is crushed by a foot, is picked by who wants it, and can be dug up again
   Research: docs/research/SHORE-AND-WOOD-PLANTS.md, docs/research/FLOWERS.md. To put another plant in: one line in LOW below (a kind of HH.flowers16.sp), or in TREES (a kind of TSP).
   Frame rules: nothing in a frame but one distance check while one aims; the pictures are made while the game stands still behind the book.
   Saved: d.sown16, a list of [kind, x, z, size, day]; a save without it loads. Test: tests/plant-book.cjs. */
HH.plantBook16 = (() => {
  const { min, max, floor, sin, cos, hypot, sqrt, PI, abs } = Math, B = { on: !/[?&]plantbook=off/.test(location.search), err: null, sown: [], aim: null, drawn: 0, last: null };
  if (!B.on || typeof EU3_BOOK === 'undefined' || !HH.shorePlants16 || !HH.flowers16) return B; const F = HH.flowers16, SH = HH.shorePlants16, bad = (w, e) => { B.err = B.err || w + ': ' + String(e && e.stack || e).slice(0, 300); };
  const now = () => (typeof dayCount === 'number' ? dayCount : 1) + max(0, min(.999, tod || 0));

  /* ---------- 1. what is on the page ---------- */
  const TREES = [['tama16', 'Tarajal', 'The tamarisk of ravine mouths and the backs of beaches, a dome of feathers down to the ground. On dry days its twigs sweat a salt gum that keeps fish. The Originals call it hivakosu, the weeping tree.'],
    ['faya16', 'Faya', 'Evergreen of the cloud belt. Its dark berries, ripe from July to November, are dried and ground into creces gofio. The Originals call it keivamikosu, the meal tree.']];
  /* kind: name, where it lives (s in the spray, w away from it, e earth, o anywhere open), how far apart they stand, coins, text */
  const LOW = { asty: ['Sea lettuce', 's', .8, 2, 'Fat leaves in the reach of the spray, good to eat as they are. Yellow heads from December to May; brown and shrivelled in the drought, green again with the first rain. The Originals call it venanule, sea leaf.'],
    schi: ['Salado', 'o', 1.05, 2, 'A silver bush of salt ground and dry slopes, small gold heads nearly all the year. Two twigs bound on with plant fibre stop the blood of a wound. The Originals call it sisethauto, salt-hair.'],
    limo: ['Sea lavender', 's', .5, 3, 'Lilac combs of flowers in paper cups that stay when the flower is over. People lay them on graves. The Originals call it likitemi, the flower that stays.'],
    cist: ['Jara', 'w', .95, 2, 'The pink rockrose of the pine wood. From February to July each creased flower lasts one day; the capsules after it are eaten. The Originals call it kaaviveel, day-cloth.'],
    tadu: ['Sweet tabaiba', 'o', 1.9, 3, 'The low dome of the dry shore: knotted pink-grey branches, a star of leaves at every end from the first rain until May, bare all summer. Its milk is sweet and was chewed as gum. The Originals call it masairoluu, sweet-milk.'],
    vero: ['Verode', 'o', 1.3, 2, 'Fleshy grey-green joints like a candlestick, narrow leaves in tufts, cream flowers from July to October when it has hardly a leaf. Its pulp draws on a sore. The Originals call it ahokosu, bone-tree.'],
    reta: ['White broom', 'o', 1.9, 3, 'Leafless switches higher than a person. Hung with small white flowers from December to May, then with orange pods. Bees come, goats too. The Originals call it noisunliki, white-flower.'],
    rom: ['Sand crocus', 'e', .2, 1, 'Lilac stars with a yellow throat in short turf. January to March; open in the sun, shut in rain and at dusk.'],
    but: ['Canary buttercup', 'e', .5, 1, 'Glossy yellow over large round leaves. Likes damp and shade. February to June.'],
    ech: ['Viper’s bugloss', 'e', .45, 1, 'Crimson in bud, then purple, then blue, on hairy sprays. Bees like it. Most in March.'],
    cal: ['Field marigold', 'e', .3, 1, 'Orange rays on dug and trodden ground, from November to March. Shuts at dusk.'],
    ali: ['Canary alison', 'e', .3, 1, 'Small white heads on dry banks, wall tops and turf roofs. Most from December to February.'],
    asp: ['Branched asphodel', 'e', .6, 2, 'White stars, each with a brown line, on a stem as high as a child. Goats leave it alone. December to March.'],
    lav: ['Canary lavender', 'e', .6, 2, 'Dark forked spikes with violet rings and leaves cut like lace. Brush past it and its smell stays on your clothes. Some flowers in every month.'],
    mar: ['Marguerite', 'e', .6, 2, 'White rays round a yellow middle over a cushion of cut leaves. In flower most of the year.'],
    lot: ['Tenerife trefoil', 'e', .45, 1, 'Silver-grey mats with yellow flowers that turn orange. Holds dry ground together.'],
    cin: ['Cineraria', 'e', .4, 1, 'Mauve rays and leaves like small hearts, in the shade and at the foot of walls. January to April.'],
    mal: ['Small mallow', 'e', .4, 1, 'Comes by itself behind a house, where the ground is rich. Round pleated leaves, straw in August.'],
    net: ['Small nettle', 'e', .35, 1, 'Comes by itself behind a house. It stings.'] };
  const SHELF = [['Shore and pine wood', ['asty', 'schi', 'limo', 'cist']], ['The dry coast', ['tadu', 'vero', 'reta']], ['Flowers of the village', ['rom', 'but', 'ech', 'cal', 'ali', 'asp', 'lav', 'mar', 'lot', 'cin']], ['Behind the house', ['mal', 'net']]];
  const WHERE = { s: 'In the reach of the sea’s spray, on rock or sand.', w: 'On open ground away from the spray; at home under pines.', e: 'On earth and turf, not on the sand by the sea.', o: 'On any open ground.' };
  for (const t of TREES) if (TSP[t[0]] && !EU3_BOOK[0][1].some(r => r[0] === t[0])) EU3_BOOK[0][1].push(t);
  const keyOf = it => { const m = /^low16:(\w+)$/.exec(typeof it === 'string' ? it : it && it.key || ''); return m && LOW[m[1]] ? m[1] : null; };
  B.low = LOW; B.shelves = SHELF;
  { const was = bbSections113; bbSections113 = function (tab) { const r = was.apply(this, arguments); if (tab !== 'trees') return r; const own = SHELF.map(([title, L]) => ({ title, items: L.filter(k => F.sp.some(p => p.k === k)).map(k => ({ key: 'low16:' + k, low: k })) })).filter(q => q.items.length); return r.slice(0, 1).concat(own, r.slice(1)); }; }
  { const was = bbName113; bbName113 = function (it) { const k = keyOf(it); return k ? LOW[k][0] : was.apply(this, arguments); }; }
  const fee = (k, n) => isCreative() ? 0 : LOW[k][3] * n, coins = n => n ? n + (n > 1 ? ' coins' : ' coin') : 'free';
  { const was = bbEntry113; bbEntry113 = function (it) { const k = keyOf(it); if (!k) return was.apply(this, arguments); return '<button class="bbE' + (BB113.sel === it.key ? ' on' : '') + '" data-bbsel="' + bbH113(it.key) + '"><img alt="" src="' + bbSketch113(it.key, 104, 74) + '"><span><b>' + bbH113(LOW[k][0]) + '</b><small>' + coins(fee(k, 1)) + ' each</small></span></button>'; }; }
  { const was = bbDetail113; bbDetail113 = function (it) { const k = keyOf(it); if (!k) return was.apply(this, arguments); const L = LOW[k], n = BB113.treeN || 1, c = fee(k, n), poor = c > bbPurse113();
    return '<div class="bbDet"><h3>' + bbH113(L[0]) + '</h3><img alt="" style="width:100%;max-width:18rem" src="' + bbSketch113(it.key, 208, 148) + '"><p>' + bbH113(L[4]) + '</p><p><b>Where it lives:</b> ' + bbH113(WHERE[L[1]]) + '</p><p class="small">A young plant, dug with its root. Grown in four days; it goes through the year like the wild ones.</p>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.35rem;margin:.5rem 0">' + [[1, 'One'], [4, 'A group of 4'], [9, 'A drift of 9']].map(([m, t]) => '<button data-eu3n="' + m + '" style="padding:.45rem .3rem;border-radius:.4rem;border:1.5px solid #6b4a2a;font:600 .85rem Georgia,serif;cursor:pointer;background:' + (n === m ? '#6b4a2a;color:#f6ecd4' : '#f3e7cb;color:#3b2717') + '">' + t + '</button>').join('') + '</div>' +
      (poor ? '<p class="bbWarn">You need ' + coins(c) + '.</p>' : '') + '<button class="bbGo" data-bbgo="1"' + (poor ? ' disabled' : '') + '>Plant where you aim (' + coins(c) + ')</button></div>'; }; }
  { const was = bbGo113; bbGo113 = function (it) { const k = keyOf(it); if (!k) { B.aim = null; return was.apply(this, arguments); } const n = BB113.treeN || 1; bbClose113(); EU3.aim = null; B.aim = { k, n }; toast('eu3', 'Aim at the ground and press USE to plant ' + (n > 1 ? n + ' ' : 'the ') + LOW[k][0].toLowerCase() + '.', 3600); }; }

  /* ---------- 2. its picture: the model itself under the game's leaf shader ---------- */
  const NONE = [], V4 = new Float32Array(16), PROJ = new Float32Array(16), VIEW = new Float32Array(16), SK = { sc: [1, 1, 1], lvl: 1, hor: [.80, .86, .92], top: [.48, .64, .86] }, FOGC = [.8, .86, .9]; let fb = null, rb = null, tx = null, bw = 0, bh = 0, px = null;
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', wait = [], LIFT = new Uint8Array(256); let busy = 0; for (let i = 0; i < 256; i++) LIFT[i] = Math.round(255 * Math.pow(i / 255, .78)); /* paper is bright: the plant on it as the eye sees it in the open */
  /* which model stands for it: in flower, or with its berries */
  const GROWN = { tama16: 'tama16f0', faya16: 'faya16b0', laurel: 'laurS3', islpine: 'pineS3', dragon: 'dragS3', palm119: 'palmS3', sabina119: 'sabS3', heath: 'heathS3' }; /* grown, not young or dying */
  const meshOf = key => { const k = keyOf(key); if (k) { const p = F.sp.find(q => q.k === k); return p ? { n: F.names[p.i][4], y: 1 } : null; } const m = /^tree:[^:]+:(.+)$/.exec(key || ''); if (!m) return null; const sp = m[1]; if (GROWN[sp] && IB82.M[GROWN[sp]]) return { n: GROWN[sp], t: 1 }; if (!TSP[sp]) return null;
    const T = TSP[sp]; try { const q = treeModel(sp, (T.h[0] + T.h[1]) / 2, .52, 0); if (q && q[0]) return { n: q[0][0], t: 1 }; } catch (_) {} return null; };
  const mul = (o, a, b) => { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  /* the light of a room with one large window, the same at every hour: not the sun, the rain or the night that happen to be outside when the book is opened. What the game had set is put back after */
  const old = [], LIGHT = [['uL116On', 1], ['uL116Rf', 0], ['uL116D', [-.085, .74, .667]], ['uL116C', [1.22, 1.16, 1.04]], ['uL116F', [.86, .92, 1]], ['uL116G', [.56, .53, .47]], ['uL116E', [1, 0, 0, 0]], ['uL116XS', [0, 0, 0, 0]], ['uL116FS', [0, 0, 0]], ['uWx', [0, 0, 0, 0]], ['uWxD', [0, 0, 0, 0]], ['uF9A', [0, 0, 0, 0]], ['uLk', [0, 0, 1, 0]], ['uLkF', [0, 0, 0]], ['uShd', 0], ['uL116Cam', null], ['uL116PL[0]', null]], DARK = new Float32Array(64);
  const give = (u, v) => { if (typeof v === 'number') gl.uniform1f(u, v); else if (v.length === 2) gl.uniform2fv(u, v); else if (v.length === 3) gl.uniform3fv(u, v); else gl.uniform4fv(u, v); };
  function light(pr, ex, ey, ez) { gl.useProgram(pr.p); for (const [n, v] of LIGHT) { const u = pr.u[n]; if (!u) continue; if (n === 'uL116PL[0]') { gl.uniform4fv(u, DARK.subarray(0, (L116.NL || 4) * 4)); old.push([pr, n, null]); continue; } old.push([pr, n, gl.getUniform(pr.p, u)]); give(u, n === 'uL116Cam' ? [ex, ey, ez] : v); } }
  const unlight = () => { for (const [pr, n, v] of old) { gl.useProgram(pr.p); if (n === 'uL116PL[0]') gl.uniform4fv(pr.u[n], L116.pl.subarray(0, (L116.NL || 4) * 4)); else if (v != null) give(pr.u[n], v); } old.length = 0; };
  function picture(key, W, H) {
    const q = meshOf(key), M = q && IB82.M[q.n]; if (!M || !M.leaf16 || !IB.ext || !LW16.ready || !(LEAF16.ok || leaf16Bake()) || !leaf16Progs()) return null; if (!M.buf) ib82Mesh(q.n); if (!M.leaf16 || !M.n) return null;
    /* how large it is: asked once of the model */
    if (!M.box16) { const s = sink82('ib'); M.build(s); const V = s.V; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < V.length; i += 9) { x0 = min(x0, V[i]); x1 = max(x1, V[i]); y0 = min(y0, V[i + 1]); y1 = max(y1, V[i + 1]); z0 = min(z0, V[i + 2]); z1 = max(z1, V[i + 2]); } M.box16 = [x0, x1, max(-.05, y0), y1, z0, z1]; }
    const b = M.box16, sx = q.sx || 1, sy = q.sy || 1, mx = (b[0] + b[1]) / 2 * sx, mz = (b[4] + b[5]) / 2 * sx, w2 = max(b[1] - b[0], b[5] - b[4]) / 2 * sx, top = b[3] * sy, mid = (top + b[2] * sy) / 2, w = W * 4 <= 832 ? 832 : W * 2, h = Math.round(w * H / W), yaw = .6, pitch = q.y ? .34 : .14;
    const half = max((top - b[2] * sy) / 2 * 1.10, w2 * .98 * H / W), fov = .36, D = half / Math.tan(fov / 2) + w2 * .5;
    const keep = { fb: gl.getParameter(gl.FRAMEBUFFER_BINDING), vp: gl.getParameter(gl.VIEWPORT), cull: gl.isEnabled(gl.CULL_FACE), blend: gl.isEnabled(gl.BLEND), depth: gl.isEnabled(gl.DEPTH_TEST), sci: gl.isEnabled(gl.SCISSOR_TEST), cc: gl.getParameter(gl.COLOR_CLEAR_VALUE), x: camEx, y: camEy, z: camEz, tod, fall: TT.fall, still: LW16.still }; V4.set(mVP);
    const X = floor(P.x) + .5, Y = 400, Z = floor(P.z) + .5;
    try {
      if (!fb) { fb = gl.createFramebuffer(); tx = gl.createTexture(); rb = gl.createRenderbuffer(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); if (bw !== w || bh !== h) { bw = w; bh = h; px = new Uint8Array(w * h * 4); const t0 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, t0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindRenderbuffer(gl.RENDERBUFFER, null); }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
      gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      /* the eye in front of it, a little above */
      const cy = cos(yaw), sy1 = sin(yaw), cp = cos(pitch), sp1 = sin(pitch), ex = X + mx + D * cp * sy1, ey = Y + mid + D * sp1, ez = Z + mz + D * cp * cy, f = 1 / Math.tan(fov / 2), n = D * .2, fr = D * 3;
      PROJ.fill(0); PROJ[0] = f * h / w; PROJ[5] = f; PROJ[10] = (fr + n) / (n - fr); PROJ[11] = -1; PROJ[14] = 2 * fr * n / (n - fr); const rx = cy, rz = -sy1, ux = -sp1 * sy1, uy = cp, uz = -sp1 * cy, bx = cp * sy1, by = sp1, bz = cp * cy;
      VIEW.set([rx, ux, bx, 0, 0, uy, by, 0, rz, uz, bz, 0, -(rx * ex + rz * ez), -(ux * ex + uy * ey + uz * ez), -(bx * ex + by * ey + bz * ez), 1]); mul(mVP, PROJ, VIEW); camEx = ex; camEy = ey; camEz = ez; tod = .42; TT.fall = NONE;
      leaf16Frame(); LW16.still = true; F119.pu.fill(1e5); const p = LW16.pool; p[0] = X; p[1] = Y; p[2] = Z; p[3] = .35; p[4] = p[6] = sx; p[5] = sy; p[7] = 1; p[8] = p[9] = p[10] = 1; p[11] = 0; LW16.n = 1; LW16.nm[0] = M; LW16.off[0] = 0; LW16.cnt[0] = 1; M.lname = q.n;
      gl.bindBuffer(gl.ARRAY_BUFFER, LW16.buf); gl.bufferData(gl.ARRAY_BUFFER, p.subarray(0, 384), gl.STREAM_DRAW); const SU = S.soft; S.soft = 1.36; try { light(LW16.bark, ex, ey, ez); leaf16Pass(LW16.bark, false, SK, .46, 1e5, 2e5, FOGC); light(LW16.leaf, ex, ey, ez); leaf16Pass(LW16.leaf, true, SK, .46, 1e5, 2e5, FOGC); } finally { S.soft = SU; } gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    } catch (e) { bad('picture', e); return null; } finally {
      try { unlight(); } catch (e) { bad('unlight', e); } LW16.n = 0; LW16.still = keep.still; tod = keep.tod; TT.fall = keep.fall; mVP.set(V4); camEx = keep.x; camEy = keep.y; camEz = keep.z; gl.bindFramebuffer(gl.FRAMEBUFFER, keep.fb); gl.viewport(keep.vp[0], keep.vp[1], keep.vp[2], keep.vp[3]); gl.clearColor(keep.cc[0], keep.cc[1], keep.cc[2], keep.cc[3]);
      if (keep.sci) gl.enable(gl.SCISSOR_TEST); if (keep.blend) gl.enable(gl.BLEND); if (keep.cull) gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE); if (!keep.depth) gl.disable(gl.DEPTH_TEST); if (typeof surf16Bind === 'function') surf16Bind(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, typeof tex !== 'undefined' ? tex : null); try { restoreProgE(); } catch (_) {} }
    /* on the page: a soft shadow under it, the picture drawn down to half its size so that the leaves' edges are smooth */
    const big = document.createElement('canvas'); big.width = w; big.height = h; const g = big.getContext('2d'), im = g.createImageData(w, h), d = im.data; const line = .5 + mid * cos(pitch) / (2 * half) * .97, soil = q.t ? Math.round(h * (line + .012)) : h; let full = 0; /* what of a tree is under the soil stays there */ for (let y = 0; y < soil; y++) for (let x = 0, i = (h - 1 - y) * w * 4, j = y * w * 4; x < w; x++, i += 4, j += 4) if (px[i] + px[i + 1] + px[i + 2] + px[i + 3] > 0) { d[j] = LIFT[px[i]]; d[j + 1] = LIFT[px[i + 1]]; d[j + 2] = LIFT[px[i + 2]]; d[j + 3] = 255; full++; } if (full < w * h * .004) return null; g.putImageData(im, 0, 0);
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const k = c.getContext('2d'), foot = line; k.fillStyle = 'rgba(59,39,23,.20)'; k.beginPath(); k.ellipse(W, min(H * 2 - 7, H * 2 * foot), min(W * .8, w2 / half * H * .8), 6, 0, 0, 6.2832); k.fill(); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(big, 0, 0, W * 2, H * 2); B.drawn++; return c.toDataURL();
  }
  B.picture = picture; B.meshOf = meshOf;
  function paint() { busy = 0; const q = wait.shift(); if (q) { const ck = q[0] + '|' + q[1]; let url = BB113.sk.get(ck); if (!url) { try { url = picture(q[0], q[1], q[2]); } catch (e) { bad('paint', e); } if (!url) url = q[3](); if (url) BB113.sk.set(ck, url); } if (url) for (const i of document.querySelectorAll('.bb113 img[src$="#' + CSS.escape(ck) + '"]')) i.src = url; } if (wait.length) { busy = 1; requestAnimationFrame(paint); } }
  { const was = bbSketch113; bbSketch113 = function (key, W, H) { if (!/^(tree:|low16:)/.test(key || '')) return was.apply(this, arguments); const ck = key + '|' + W; if (BB113.sk.has(ck)) return BB113.sk.get(ck); const old = () => keyOf(key) ? BLANK : was.call(this, key, W, H); if (!wait.some(q => q[0] === key && q[1] === W)) wait[W > 150 ? 'unshift' : 'push']([key, W, H, old]); if (!busy) { busy = 1; requestAnimationFrame(paint); } return BLANK + '#' + ck; }; }

  /* ---------- 3. may it stand here? '' for yes, else why not ---------- */
  function why(k, x, z) {
    const X = floor(x), Z = floor(z), L = LOW[k]; if (X < 3 || Z < 3 || X > SX - 4 || Z > SZ - 4) return 'sea'; const g = groundY(X, Z); if (g < SEA) return 'sea'; const on = world[IDX(X, g, Z)]; if (get(X, g + 1, Z) && get(X, g + 1, Z) !== LEAVES) return 'room'; if (on !== GRASS && on !== DIRT && on !== SAND && on !== STONE) return 'floor';
    try { if (roadG[X + Z * SX]) return 'road'; } catch (_) {} const R = HH.rooted16, y = R ? R.at(x, z) : g + 1; if (y !== y || abs(y - g - 1) > 2.2) return 'room'; if (F.kit.stone(x, y + .05, z)) return 'room'; const d = SH.sea(x, z), sand = on === SAND;
    if (L[1] === 's' && d > 40) return 'spray'; if (L[1] === 'w' && d < 12) return 'salt'; if (L[1] === 'e' && (sand || on === STONE || d < 5)) return 'earth'; return '';
  }
  const SAY = { sea: 'Not in the water.', room: 'There is no room for its roots there.', floor: 'It needs open ground.', road: 'Not on the road: feet would have it in a day.', spray: 'It lives on the sea’s spray. Nearer to the shore.', salt: 'The salt would burn it. Farther from the sea.', earth: 'It wants earth, not sand and rock.' }; B.why = why;
  function plant() {
    const A = B.aim; if (!A || !tgt || tgt.none) return 0; const L = LOW[A.k]; let x0 = (tgt.hx != null ? tgt.hx : tgt.x + .5), z0 = (tgt.hz != null ? tgt.hz : tgt.z + .5); if (tgt.ny !== 1) { x0 += tgt.nx || 0; z0 += tgt.nz || 0; } if (hypot(x0 - P.x, z0 - P.z) > 6) { toast('eu3', 'Too far away.', 1500); return 0; }
    if (fee(A.k, A.n) > bbPurse113()) { toast('coin', 'You need ' + coins(fee(A.k, A.n)) + '.', 2000); return 0; }
    let got = 0, no = {}; const turn = (x0 * 7.3 + z0 * 3.1) % 6.283; for (let j = 0; j < A.n * 4 && got < A.n; j++) { const a = turn + j * 2.39996, r = j ? L[2] * sqrt(j) * (.86 + .22 * ((j * 37) % 10) / 10) : 0, x = x0 + cos(a) * r, z = z0 + sin(a) * r, w = why(A.k, x, z); if (w) { no[w] = (no[w] || 0) + 1; continue; } if (B.sown.length >= 280) { no.many = 1; break; }
      const q = [A.k, +x.toFixed(2), +z.toFixed(2), +(.8 + .35 * ((j * 53 + 17) % 10) / 10).toFixed(2), +now().toFixed(3)]; if (!SH.sow(q[0], q[1], q[2], q[3], q[4])) { no.room = (no.room || 0) + 1; continue; } B.sown.push(q); got++; }
    const top = Object.keys(no).sort((a, b) => no[b] - no[a])[0]; B.last = { got, no: top || '' }; if (!got) { toast('eu3', SAY[top] || 'There is no room for it here.', 2600); return 0; }
    if (fee(A.k, got)) bbPay113(fee(A.k, got)); try { SFX.rustle && SFX.rustle(x0, groundY(floor(x0), floor(z0)) + 1, z0); } catch (_) {} if (HH.plantUses16 && HH.plantUses16.on) HH.plantUses16.pick = { t: 0, dur: 1.25, high: false }; toast('eu3', got + ' ' + L[0].toLowerCase() + ' set in the ground' + (got < A.n ? '. For the others there was no room' : '') + '.', 2600); B.aim = null; return got;
  }
  B.plant = plant;
  /* dug up again: the one she looks at, within reach */
  const mine = () => { if (!B.sown.length || P.inWater) return -1; let b = -1, bd = 1.7; const fx = -sin(P.yaw || 0), fz = -cos(P.yaw || 0); for (let i = 0; i < B.sown.length; i++) { const q = B.sown[i], dx = q[1] - P.x, dz = q[2] - P.z; if (dx > 2 || dx < -2 || dz > 2 || dz < -2) continue; const d = hypot(dx, dz); if (d < bd && (d < .4 || (dx * fx + dz * fz) / d > .5)) { bd = d; b = i; } } return b; }; B.mine = mine;
  const dig = i => { const q = B.sown[i]; if (!q) return; B.sown.splice(i, 1); SH.settle(); if (HH.plantUses16 && HH.plantUses16.on) HH.plantUses16.pick = { t: 0, dur: 1.1, high: false }; toast('eu3', 'You dig up the ' + LOW[q[0]][0].toLowerCase() + '.', 1800); }; B.dig = dig;
  HH.on('actionsFor:filter', o => { try { if (!Array.isArray(o) || inMenu || tgtEnt || bmOn || IN.on) return o; if (B.aim) { const A = B.aim; o.push({ n: 'Plant ' + (A.n > 1 ? A.n + ' ' : 'the ') + LOW[A.k][0].toLowerCase() + ' here', ic: '', fn: plant, live1193: 1 }); o.push({ n: 'Stop planting', ic: '', ambient: true, fn: () => { B.aim = null; toast('eu3', 'Planting stopped.', 1500); } }); return o; }
    const i = mine(); if (i >= 0) o.push({ n: 'Dig up the ' + LOW[B.sown[i][0]][0].toLowerCase(), ic: '', ambient: true, fn: () => dig(i) }); } catch (e) { bad('actions', e); } return o; }, { id: 'claudeA/plantBook16:actions', owner: 'claudeA', order: 30436 });

  /* with a plant in hand one press sets it, trees too: it opened a list of two or three first ("Stop planting", "Look for tracks"). Holding Y still opens the list */
  const inHand = () => B.aim ? [B.aim.n, LOW[B.aim.k][0].toLowerCase(), plant] : EU3.aim && TSP[EU3.aim.sp] ? [EU3.aim.n, TSP[EU3.aim.sp].n.toLowerCase(), eu3AimPlant] : null, free = () => !(bmOn || IN.on || inMenu || tgtEnt);
  { const was = walkUse; walkUse = function () { const q = free() && inHand(); if (q) { q[2](); return true; } return was.apply(this, arguments); }; }
  { const was = promptContext70; promptContext70 = function () { const r = was.apply(this, arguments), q = r && r.plain && r.rows && r.rows[0] && free() && inHand(); if (q) r.rows[0][1] = 'Plant ' + (q[0] > 1 ? q[0] + ' ' : 'the ') + q[1]; return r; }; }

  /* ---------- 4. they belong to this island: set again whenever its plants are laid out, and kept in the save ---------- */
  SH.planted = () => { for (const q of B.sown) SH.sow(q[0], q[1], q[2], q[3], q[4]); };
  HH.on('extSave:filter', d => { if (B.sown.length) d.sown16 = B.sown.map(q => q.slice()); return d; }, { id: 'claudeA/plantBook16:save', owner: 'claudeA', order: 99476 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.sown16; B.aim = null; B.sown = Array.isArray(q) ? q.filter(v => Array.isArray(v) && LOW[v[0]] && v.slice(1, 5).every(Number.isFinite)).slice(0, 280) : []; try { if (SH.list().n) SH.settle(); } catch (_) {} return r; }, { id: 'claudeA/plantBook16:load', owner: 'claudeA', order: 99476 });
  HH.on('startGame:before', () => { B.sown = []; B.aim = null; }, { id: 'claudeA/plantBook16:new', owner: 'claudeA', order: 1195 });
  return B;
})();
/* ===================== [PLANT BOOK 16] END ===================== */
