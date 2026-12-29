/* =====================================================================================================================
   055zzz7i PAGES16: the pages Skin, Hair, Body and You of the heirs' creator (CREATOR16, 055zzz7h).
   What: four pages in the creator's tray, each worked with the pad, one finger, the mouse or the keys, and none of them
   ever resets another.
   - Skin: one field, light to deep across, olive to rosy down, stepped by the D-pad or followed by the finger, with words
     beside it; then the eyes, both or each its own; freckles, sun, sun marks, moles, a scar, lines, tiredness, lips.
   - Hair: every hairstyle saved in the game, on anyone, by its photo from behind and by what it says on this island; colour
     at the roots, sun on the tips, grey, brows, beard; "Tie it back while I work".
   - Body: what they weigh, from starving to very heavy (BODYTYPES16, 055zzjb); then part by part, from the neck to the calves, whose shape it has:
     any of the thirty-six bodies of our finished models, each with an outline of that part (BODYPARTS16, 055zzjc), and sliders on every part, which the
     creator's ring shares: width, fat, strength, the length of arms and legs, height. The whole body of one of them can be taken too.
   - Skin and eyes: under the field stand the tones our models are painted in, and among the eyes stand theirs.
   - You: the whole figure in the doorway, the name, how they sound (055zzz7s), how they carry themselves.
   Why, in the author's words (25 Dec 2026): "reuse the hair styles, and facial features of all models in the game,
   interchangeably. Also different skin tones and yea basically level what have up tremendously"; (24 Dec) "save any
   hairstyle, like, even if I don't end up using it, save it, because what if I wanna reuse it?"; (24 Dec) "Make sure none
   of these people look white. They're literally from the Canary Islands"; "There should be variations". Asked what matters besides the face, the author chose all of it: body shape, skin
   details, hair with brows and beards, clothes and voice. Clothes were taken out again on 27 Dec 2026: they are got by playing.
   Rules it keeps
   - An heir of Keilan parents has the browns only (columns 6 to 13 of the tone table), every one of them and every
     undertone; two hearths go from the lighter parent to the deepest Keilan brown; settlers and people of the boats have the
     whole field. The Pale's pallor is on nobody's field, and their eyes are on nobody's list. No tone is called better and
     none is named after food.
   - Any natural colour of hair for everybody, black to blond and copper, and grey over any of them (the author's answer).
   - Clothes are not chosen here. Everybody comes in a random outfit of their own people (FEATURES16.outfit, 055zzz7w).
   - No name of anybody whose hair or face is lent. No hairstyle is forbidden: it says what it means here, that is all.
   - Under 18 there is no Body page; beards come from 16. Everyone is dressed in every picture, and under 18
     from shoulder to knee.
   - Fat and muscle are where the heir begins: hunger, work and years go on changing them (BODYCOMP16, 055zzi, which this
     drives; there is no second body system here).
   Research: docs/HEIR-CREATOR.md. Skin as melanin and blood, tone divided out and multiplied in [S]; the table's numbers,
   the ranges, the words, the hair colours and the limits of the body are choices of this game [G].
   28 Dec 2026, Jessie: "All body types should be on there including lisunas and Mateo's (all models that have the realism update) and in customization the
   different parts should also be interchangeable such as the hips and the rib cage, and shoulders , etc", "And the sliders to customize"; "You should also be
   able to pick out skin color, eye color, hair color, all of that"; "interchangeable is like the facial features, hairstyles, skin colors, eye colors, all that".
   How: it adds its pages with CREATOR16.page and speaks to nothing but CREATOR16 (try, keep, back, look, say), MADE16.tone
   and, while a finger is on the field, MADEDRAW16.tone. A control being dragged is tried, never added up, and becomes one
   undo step when it rests for .6 s, when the row is left or when the page is. A hairstyle is asked for after 350 ms on its
   photo. Nothing here runs per picture; timers only while a page is open and something is being tried.
   Saves nothing itself: the recipe is dna.face16, the body stays in the old genes, and genes() writes the old genes that
   stand nearest, so that hands, far-off drawing, children and older builds see the same person.
   ===================================================================================================================== */
const PAGES16 = (() => {
  const api = { err: null, tie: true, ver: 2 };
  const C = () => typeof CREATOR16 !== 'undefined' && CREATOR16 && typeof CREATOR16.page === 'function' ? CREATOR16 : null;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, R0 = Math.round;
  const now = () => { const c = C(); return c && c.now || {}; }, rec = () => now().recipe || {}, dna = () => now().dna || {};
  const s2l = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), l2s = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055;
  const T3 = [0, 0, 0];
  const css = (r, g, b) => 'rgb(' + R0(r) + ',' + R0(g) + ',' + R0(b) + ')';

  /* ---------- who may have what ---------- */
  function kin(n) {
    n = n || now(); const o = n.opts || {}; if (o.kin) return o.kin; let h = ''; try { h = String(P118.heirOrigin || ''); } catch (_) {}
    const L = n.dna && n.dna.line118; if (L && (L.k || L.i || L.m)) { if (L.k > .8) return 'keilan'; if (L.k > .15 && L.i > .15) return 'two'; if (L.k > .15 && L.m > .15) return 'nasi'; if (L.m > .5) return 'boats'; return 'settler'; }
    return h === 'keilan' ? 'keilan' : h.startsWith('nasi') ? 'nasi' : h.startsWith('main') ? 'boats' : 'settler';
  }
  const LOW = { keilan: 600, nasi: 600, two: 300, settler: 100, boats: 100 };
  function range(n) { n = n || now(); const k = kin(n), t = n.opts && n.opts.tone; let lo = LOW[k] ?? 100, hi = 1300;
    if (Array.isArray(t) && t.length === 2) { const u = Math.max(t[0], t[1]) <= 13 ? 100 : 1; lo = Math.min(t[0], t[1]) * u; hi = Math.max(t[0], t[1]) * u; }
    if (k === 'keilan' || k === 'nasi') lo = Math.max(600, lo); lo = clamp(lo, 100, 1200); hi = clamp(hi, lo + 100, 1300); return [lo, hi]; }
  const DEPTH = [[250, 'very light'], [450, 'light'], [650, 'light brown'], [850, 'brown'], [1050, 'deep brown'], [1225, 'dark brown'], [1e9, 'very dark brown']];
  const UNDER = [[12, 'olive'], [37, 'golden'], [62, 'even'], [87, 'reddish'], [1e9, 'rosy']];
  const at = (T, v) => { for (const q of T) if (v <= q[0]) return q[1]; return ''; };
  const toneWord = (m, b) => at(DEPTH, m) + ', ' + at(UNDER, b);

  /* colours of hair: roots and tips as they grow, sRGB, dark to light, and everybody is offered all of them; `old` is the nearest of the old twelve */
  const HAIRCOL = [
    { word: 'black', root: [22, 18, 17], tip: [32, 26, 24], old: 0 },
    { word: 'brown-black', root: [31, 20, 15], tip: [40, 29, 23], old: 0 },
    { word: 'dark brown', root: [44, 29, 20], tip: [62, 43, 30], old: 1 },
    { word: 'brown', root: [66, 44, 29], tip: [92, 64, 43], old: 2 },
    { word: 'red-brown', root: [62, 36, 24], tip: [90, 55, 37], old: 7 },
    { word: 'light brown', root: [98, 72, 48], tip: [130, 99, 67], old: 3 },
    { word: 'dark blond', root: [122, 95, 61], tip: [158, 127, 84], old: 4 },
    { word: 'blond', root: [156, 125, 80], tip: [192, 162, 112], old: 5 },
    { word: 'copper', root: [104, 58, 34], tip: [140, 84, 50], old: 8 } ];
  const EYES_OF = { keilan: [6, 0, 5, 1, 2], nasi: [6, 0, 5, 1], boats: [6, 0, 1], two: [6, 0, 5, 1, 2, 4], settler: [6, 0, 5, 1, 2, 4, 3] };
  const EYEWORD = ['brown', 'hazel', 'green', 'blue', 'grey', 'amber', 'very dark'];
  /* the eyes of our own people (MADE16.eyeOf: 10 and on), those that can be told apart, among the seven the game always had. Whoever may not have blue or grey is not shown them */
  const eyeRGB = i => { const q = i > 9 && MADE16.eyeOf ? MADE16.eyeOf(i) : null; if (q) return q[1].map(v => clamp(l2s(v) * 1.31, 0, 1)); return typeof EYE_COLS !== 'undefined' && EYE_COLS[i] || [.33, .2, .11]; };
  const lumOf = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
  function eyeWord(i) { if (i < 10) return EYEWORD[i]; const [r, g, b] = eyeRGB(i), y = lumOf([r, g, b]), warm = (r - b) / (r + .001), green = (g - (r + b) / 2) / (g + .001); const hue = warm < .02 ? 'grey-blue' : warm < .30 ? 'grey' : green > .19 && y > .16 ? 'hazel' : 'brown'; return (y < .10 ? 'very dark ' : y < .15 ? 'dark ' : y > .30 ? 'light ' : '') + hue; }
  function eyeList(k) { const own = EYES_OF[k] || EYES_OF.settler, L = own.slice(), cool = own.includes(4) || own.includes(3), far = (a, b) => Math.hypot(...eyeRGB(a).map((v, c) => (Math.sqrt(v) - Math.sqrt(eyeRGB(b)[c])) * [1, 1.3, .9][c]));
    ((typeof MADE16 !== 'undefined' && MADE16.GIVERS) || []).forEach((g, n) => { if (g.eyes0 || !g.iris || !MADE16.eyeOf) return; const i = 10 + n, c = eyeRGB(i); if (!cool && (c[0] - c[2]) / (c[0] + .001) < .30) return; if (L.every(j => far(i, j) > .045)) L.push(i); });
    return L.sort((a, b) => lumOf(eyeRGB(a)) - lumOf(eyeRGB(b))); }
  /* where a colour of skin lies on the field: darkness first, then how rosy */
  const places = new Map(); function placeOf(rgb) { const key = String(rgb); let p = places.get(key); if (p) return p; const w = rgb.map(v => s2l(v)); let bd = 1e9; for (let a = 100; a <= 1300; a += 20) for (let b = 0; b <= 100; b += 5) { MADE16.tone(a, b, T3); let e = 0; for (let c = 0; c < 3; c++) e += (Math.log(T3[c] + .01) - Math.log(w[c] + .01)) ** 2; if (e < bd) { bd = e; p = [a, b]; } } places.set(key, p); return p; }
  function toneList(lo, hi) { const L = []; for (const g of (typeof MADE16 !== 'undefined' && MADE16.GIVERS) || []) if (g.tone) { const p = placeOf(g.tone.map(v => v / 255)); if (p[0] < lo || p[0] > hi || L.some(q => Math.abs(q[0] - p[0]) < 25 && Math.abs(q[1] - p[1]) < 14)) continue; L.push(p); } return L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  const skinDot = (m, b) => pic('skin' + m + ':' + b, 96, 96, (g, w) => { MADE16.tone(m, b, T3); const c = T3.slice(), I = g.createImageData(w, w), R = rnd(4242), z = new Float32Array(w * w); for (let i = 0; i < z.length; i++) z[i] = R() - .5; for (let i = 0; i < z.length; i++) { const f = 1 + .06 * (z[i] - z[Math.max(0, i - w)]) + .035 * z[((i / w | 0) >> 1) * w + (i % w >> 1)], sh = 1.06 - .16 * (i / w) / w; for (let k = 0; k < 3; k++) I.data[i * 4 + k] = 255 * l2s(clamp(c[k] * f * sh, 0, 1)); I.data[i * 4 + 3] = 255; } g.putImageData(I, 0, 0); });
  /* sun and salt take the pigment out of the ends: what is left is warm and light, less so in black hair */
  const bleached = c => { const r = c.root; return [Math.min(214, 58 + r[0] * 1.45), Math.min(178, 34 + r[1] * 1.5), Math.min(128, 18 + r[2] * 1.42)]; };
  const mixC = (a, b, t) => [0, 1, 2].map(i => R0(a[i] + (b[i] - a[i]) * t));
  const hairOf = (i, sun) => { const c = HAIRCOL[i] || HAIRCOL[1]; return { root: mixC(c.root, bleached(c), sun / 100 * .12), tip: mixC(c.tip, bleached(c), sun / 100) }; };
  function hairIs(h) { let bi = 1, bd = 1e9, bs = 0; const r = h && h.root, t = h && h.tip; if (!r || !t) return [1, 0];
    for (let i = 0; i < HAIRCOL.length; i++) { const c = HAIRCOL[i], B = bleached(c); let a = 0, n = 0; for (let k = 0; k < 3; k++) { const d = B[k] - c.tip[k]; a += (t[k] - c.tip[k]) * d; n += d * d; }
      const s = clamp(a / n, 0, 1), q = hairOf(i, s * 100); let d = 0; for (let k = 0; k < 3; k++) d += (r[k] - q.root[k]) ** 2 * 2 + (t[k] - q.tip[k]) ** 2; if (d < bd) { bd = d; bi = i; bs = s; } } return [bi, R0(bs * 100)]; }

  /* ---------- the hairstyles: words for those HAIRSET16 has no words for. Nobody's name. `old` = the nearest of the old game's own ---------- */
  const STYLES = {
    'own-long': { name: 'Long and loose', says: 'Long, waved, let down the back. Unmarried, unhurried, or simply left as it grew.', old: 'wavy' },
    'thin-curls': { name: 'Thin curls', says: 'Fine curls, thinning at the crown. A great many summers under one sky.', old: 'curly' },
    'thin-crop': { name: 'Thin crop', says: 'Short, and going thin on top. Nobody here thinks less of it.', old: 'crop' },
    'drowned': { name: 'Heavy with salt', says: 'Long, in ropes, as if the sea had only just let go of it. People step aside for that.', old: 'long' },
    'tied-back-man': { name: 'Tied back, heavy', says: 'Pulled back from the brow with a thong. Walkers tie theirs back: ready to go up the mountain, no rank claimed.', old: 'pony' },
    'dark-waves': { name: 'Thick waves', says: 'Heavy waves over the brow and the ears, pushed back with one hand. It was cut before the last voyage, and not since.', old: 'shaggy' },
    'short-waves': { name: 'Short waves', says: 'A finger long and waved. A month or two after the shears.', old: 'curly' },
    'collar-curls': { name: 'Waves to the collar', says: 'Half a year from the last shears. It has begun to get in the way.', old: 'wavy' },
    'shoulder-curls': { name: 'Waves to the shoulder', says: 'A year and more without shears. No barber came along on the ship.', old: 'wavy' },
    'tied-curls': { name: 'Waves tied back', says: 'The same long waves, tied at the nape with whatever was in a pocket.', old: 'pony' },
    'shear-crop': { name: 'Shear crop', says: 'Cut short all over by a friend, with sheep shears. It shows here and there.', old: 'crop' },
    'shorn': { name: 'Shorn', says: 'Nothing left but the shadow. Lice, a fever, or a grief.', old: 'crop' },
    'forward-crop': { name: 'Combed forward', says: 'Short, combed down over the brow, as people wear it in the towns of Castile.', old: 'pageboy' },
    'folded-tail': { name: 'Folded tail', says: 'Drawn back flat and folded up in its thong, so nothing hangs down for a rope to catch.', old: 'pony' },
    'square-crop': { name: 'Square crop', says: 'Thick, short and straight across the brow, by somebody who knew how to cut hair.', old: 'crop' },
    'white-crop': { name: 'Stiff crop', says: 'Short, and it stands up like a brush whatever is done to it.', old: 'crop' },
    'parted-to-ears': { name: 'Parted to the ears', says: 'Combed wet from a middle parting, and clear of the collar. Somebody who still washes.', old: 'bob' },
    'tonsure': { name: 'Tonsure', says: 'The crown shaved, a ring left round it. A friar\'s, or somebody who was going to be one.', old: 'tonsure' },
    'low-knot': { name: 'Low knot', says: 'Drawn flat behind the ears into a small knot, tied with a torn strip. It sits under a cloth all day.', old: 'bun' },
    'braid-rows': { name: 'Rows of braids', says: 'Braided close along the scalp to the nape. It takes an afternoon, and somebody else\'s hands.', old: 'twists' } };
  const OLDSTYLE = { 'slick-braid': 'braid', 'two-braids': 'plaits', 'pinned-braid': 'bun', 'wound-knot': 'bun', 'temple-plaits': 'long', 'tied-back': 'pony', 'loose-long': 'long', 'close-curls': 'curly', 'short-curls': 'curly', cropped: 'crop' };
  const SHORT = { 'close-curls': 1, 'short-curls': 1, cropped: 1, 'thin-crop': 1, 'thin-curls': 1, 'tied-back': 1, 'slick-braid': 1, 'pinned-braid': 1, 'wound-knot': 1, 'short-waves': 1, 'tied-curls': 1, 'shear-crop': 1, shorn: 1, 'forward-crop': 1, 'folded-tail': 1, 'square-crop': 1, 'white-crop': 1, 'low-knot': 1, 'braid-rows': 1, tonsure: 1 };
  const set16 = () => typeof HAIRSET16 !== 'undefined' && HAIRSET16.styles || {};
  const some = o => o && Object.keys(o).length ? o : null;
  const packed = () => { const m = typeof MADE16 !== 'undefined' ? MADE16 : null, d = typeof MADEDRAW16 !== 'undefined' ? MADEDRAW16 : null; return some(m && m.J && m.J.styles) || some(m && m.styles) || some(d && d.STYLES) || null; };
  function styleIds() { const p = packed(), a = p ? (Array.isArray(p) ? p.map(q => q.id || q) : Object.keys(p)) : Object.keys(set16()); const o = tiles && tiles.hair && tiles.hair.order; if (!o) return a; const s = new Set(a); return o.filter(k => s.has(k)).concat(a.filter(k => !o.includes(k))); }
  const styleOf = k => { const s = set16()[k] || STYLES[k]; return s ? { name: s.name, says: String(s.says || '').replace(/'/g, '\u2019'), old: s.old } : { name: String(k).replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()), says: '' }; };

  /* ---------- the old genes that stand nearest ---------- */
  function rgbOf(sk) { MADE16.tone(sk.m, sk.b, T3); return [l2s(clamp(T3[0], 0, 1)), l2s(clamp(T3[1], 0, 1)), l2s(clamp(T3[2], 0, 1))]; }
  const BEARD_OLD = { none: 'none', stubble: 'stubble', moustache: 'mustache', mustache: 'mustache', short: 'short', full: 'full', long: 'full' };
  function genes(r, d) {
    if (!r || !d) return d; const s = r.skin;
    try { if (s) { const c = rgbOf(s); d.skinRGB = c.map(v => +v.toFixed(3)); if (typeof SKIN_RAMP !== 'undefined') { let bi = 0, bd = 9; for (let i = 0; i < 10; i++) { const q = SKIN_RAMP[i], e = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (e < bd) { bd = e; bi = i; } } d.skin = +(bi / 9).toFixed(3); }
        d.freckles = (s.fr || 0) / 100; d.weather = (s.su || 0) / 100; d.eyeBags = (s.tired || 0) / 100; d.moles = [0, 1, 5, 7, 15, 15, 15][clamp(s.mo || 0, 0, 6)]; if (s.sc !== undefined) d.scar = s.sc; } } catch (e) { api.err = String(e && e.message || e); }
    if (Array.isArray(r.eye)) { const near = i => { if (!(i > 9)) return i; const c = eyeRGB(i); let bi = 0, bd = 9; for (let k = 0; k < 7; k++) { const e = eyeRGB(k).reduce((s, v, n) => s + (v - c[n]) ** 2, 0); if (e < bd) { bd = e; bi = k; } } return bi; }; d.eye = near(r.eye[0]); d.eye2 = r.eye[1] !== undefined && r.eye[1] !== r.eye[0] ? near(r.eye[1]) : -1; }
    if (r.hair) { const [i] = hairIs(r.hair), h = Object.assign({}, d.hair); h.col = HAIRCOL[i].old; h.style = OLDSTYLE[r.hair.style] || STYLES[r.hair.style] && STYLES[r.hair.style].old || h.style; if ((r.hair.grey || 0) > 70) h.col = 10; else if ((r.hair.grey || 0) > 35) h.col = 9; d.hair = h; }
    if (r.beard) { d.beard = BEARD_OLD[r.beard.style] || d.beard; } return d;
  }

  /* ---------- one thing tried at a time, and one undo step of it ---------- */
  let pend = null, first = null;
  function put(key, words, fn, what, rest) {
    const c = C(); if (!c) return null; if (pend && pend.key !== key) keep(); const p = pend || (pend = { key, words, t: 0, held: false, pr: null }); p.words = words;
    const f = (r, d) => { fn(r, d); genes(r, d); };
    try { p.pr = c.try ? c.try(f, what) : c.change(words, f, what); if (!c.try) { pend = null; return p.pr; } } catch (e) { api.err = String(e && e.message || e); }
    clearTimeout(p.t); if (!p.held) p.t = setTimeout(keep, rest || 600); return p.pr;
  }
  function keep() { const p = pend, c = C(); if (!p) return false; pend = null; clearTimeout(p.t); clearTimeout(wait.t); wait.id = null; try { c && c.keep && c.keep(p.words); } catch (e) { api.err = String(e && e.message || e); } return true; }
  function back() { const p = pend, c = C(); clearTimeout(wait.t); const w = wait.id !== null; wait.id = null; if (!p) return w; pend = null; clearTimeout(p.t); try { c && c.back && c.back(); } catch (e) { api.err = String(e && e.message || e); } return true; }
  const hold = on => { if (!pend) return; pend.held = on; clearTimeout(pend.t); if (!on) pend.t = setTimeout(keep, 250); };
  const wait = { t: 0, id: null };

  /* ---------- the kit: rows that a pad, a finger, a mouse and a screen reader can all use ---------- */
/* The look is the creator's own (055zzz7h): words on the picture, no box anywhere. The author, about menus: "only text not a whole ui box" */
  const INK = '#f6efe1', GOLD = '#e9cd9c', SH = '0 1px 2px #000,0 0 7px #000c,0 0 20px #0009';
  const CSS = `
#pg16.pg16{position:relative;color:${INK};line-height:1.34;text-shadow:${SH};padding:0 .2em 2.2em .55em;user-select:none;-webkit-user-select:none}
#pg16.pg16 *{box-sizing:border-box}
#pg16.pg16 .r{position:relative;padding:.3em 0 .42em}
#pg16.pg16 .r:not(.at):not(:hover)>.hd,#pg16.pg16 .r:not(.at):not(:hover)>p,#pg16.pg16 .r:not(.at):not(:hover)>.ln,#pg16.pg16 .r:not(.at):not(:hover)>.chips,#pg16.pg16 .r:not(.at):not(:hover)>.big{opacity:.84}
body.pad #pg16.pg16 .r.at::before,#pg16.keys .r.at::before{content:"";position:absolute;left:-.6em;top:.95em;width:.34em;height:.34em;margin-top:-.17em;border-radius:50%;background:${INK};box-shadow:0 0 6px #000}
#pg16.pg16 .hd{display:flex;justify-content:space-between;align-items:baseline;gap:.8em;margin:0}
#pg16.pg16 .hd b{font-weight:400;font-size:1.06em;white-space:nowrap}
#pg16.pg16 .hd i{font-style:italic;opacity:.86;font-size:.92em;text-align:right;min-width:0}
#pg16.pg16 p{margin:.25em 0 0;font-size:.9em;opacity:.84}
#pg16.pg16 p.tale{font-style:italic;font-size:.98em;opacity:1;margin:.3em 0 .1em;min-height:4.1em}
#pg16.pg16 p.end{margin:.7em 0 .5em;font-size:1em;opacity:1}
#pg16.pg16 p.sub{margin:.9em 0 .1em;font-size:1em;opacity:.85}
#pg16.pg16 button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;color:inherit;text-shadow:${SH};min-height:44px;min-width:44px;display:inline-flex;align-items:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:opacity .16s}
#pg16.pg16 .cells{display:flex;flex-wrap:wrap;gap:0 1.15em}
#pg16.pg16 .chips button,#pg16.pg16 .big button{opacity:.72;padding:.2em 0}
#pg16.pg16 .chips button:hover,#pg16.pg16 .chips .cur,#pg16.pg16 .big button:hover,#pg16.pg16 .big .cur{opacity:1}
#pg16.pg16 .chips [aria-pressed=true],#pg16.pg16 .big [aria-pressed=true]{opacity:1;color:${GOLD}}
#pg16.pg16 .chips [aria-pressed=true]::after,#pg16.pg16 .big [aria-pressed=true]::after{content:"";position:absolute;left:0;right:0;bottom:calc(50% - .82em);height:1px;background:${GOLD};box-shadow:0 0 4px #000}
body.pad #pg16.pg16 .r.at .chips .cur::before,#pg16.keys .r.at .chips .cur::before,body.pad #pg16.pg16 .r.at .big .cur::before,#pg16.keys .r.at .big .cur::before{content:"";position:absolute;left:-.5em;top:50%;width:.3em;height:.3em;margin-top:-.15em;border-radius:50%;background:${INK};box-shadow:0 0 6px #000}
#pg16.pg16 .dots{gap:13px .62em;padding:.45em 0 .5em .1em}
#pg16.pg16 .dots button{width:max(46px,2.5em);height:max(46px,2.5em);border-radius:50%}
#pg16.pg16 .dots.locks button{width:max(46px,2.5em);height:max(62px,3.4em);border-radius:2px}
#pg16.pg16 .dots.small button{width:44px;height:44px}#pg16.pg16 .dots.small .as{width:auto;flex:1 0 100%;opacity:.8;margin-bottom:-6px}#pg16.pg16 .dots.small .as[aria-pressed=true]::after{left:0;right:auto;width:5.2em;bottom:3px}#pg16.pg16 .dots.small .as[aria-pressed=true]{color:${GOLD}}
#pg16.pg16 .dots canvas{width:100%;height:100%;display:block;border-radius:inherit;box-shadow:0 2px 9px #000a}
#pg16.pg16 .dots button:hover,#pg16.pg16 .dots .cur,#pg16.pg16 .dots [aria-pressed=true]{opacity:1}
#pg16.pg16 .dots [aria-pressed=true]::after{content:"";position:absolute;left:12%;right:12%;bottom:-6px;height:2px;background:${GOLD};box-shadow:0 0 4px #000}
body.pad #pg16.pg16 .r.at .dots .cur canvas,#pg16.keys .r.at .dots .cur canvas{box-shadow:0 0 0 1.5px ${INK},0 2px 12px #000c}
#pg16.pg16 .shots{display:flex;flex-wrap:nowrap;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scrollbar-width:none;padding:5px 3px 6px;margin:0 -3px;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch}
#pg16.pg16 .shots::-webkit-scrollbar{display:none}
#cre16 .in>#pg16.pg16{flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 22px),transparent)}#cre16 .in>#pg16::-webkit-scrollbar{display:none}
#pg16.tall .shots{flex-wrap:wrap;overflow:visible}
#pg16.pg16 .shots button{--w:92px;flex:0 0 auto;width:var(--w);height:calc(var(--w)*1.25);display:block;overflow:hidden;border-radius:2px;scroll-snap-align:center;transition:transform .16s}
#pg16.tall .shots button{--w:calc((100% - 12px)/3);height:auto;aspect-ratio:.8}
body.pad #pg16.pg16 .r.at .shots .cur,#pg16.keys .r.at .shots .cur{transform:scale(1.045);z-index:1;box-shadow:0 0 0 1.5px ${INK},0 4px 18px #000a}
#pg16.pg16 .shots.reel{flex-wrap:nowrap;overflow-x:auto}#pg16.pg16 .shots.reel button{--w:74px;width:var(--w);height:calc(var(--w)*1.3);aspect-ratio:auto}#pg16.pg16 .shots.reel .cap{font-size:.74em;padding:1.1em .2em .25em}
#pg16.pg16 .shots .im{position:absolute;inset:0;background:#191410 no-repeat}
#pg16.pg16 .shots .im canvas{width:100%;height:100%;display:block}
#pg16.pg16 .shots .cap{position:absolute;left:0;right:0;bottom:0;padding:1.5em .45em .4em;font-size:.82em;line-height:1.15;text-align:center;background:linear-gradient(transparent,rgba(9,6,4,.72))}
#pg16.pg16 .shots [aria-pressed=true]{color:${GOLD}}
#pg16.pg16 .shots [aria-pressed=true]::after{content:"";position:absolute;left:12%;right:12%;bottom:3px;height:2px;background:${GOLD}}
#pg16.pg16 .shots .coming::before{content:"on its way";position:absolute;z-index:1;left:0;right:0;top:0;padding:.35em 0 1em;font-size:.76em;font-style:italic;text-align:center;background:linear-gradient(rgba(9,6,4,.72),transparent)}
#pg16.pg16 .ln{display:flex;align-items:center;gap:.3em;margin:-.15em 0 -.25em}
#pg16.pg16 .ln button{flex:0 0 44px;justify-content:center;font:400 1.3em/1 system-ui,sans-serif;opacity:.8}
#pg16.pg16 .ln button:hover{opacity:1}
#pg16.pg16 .tr{flex:1;height:44px;position:relative;touch-action:pan-y;cursor:pointer;outline:0}
#pg16.pg16 .tr::before{content:"";position:absolute;left:0;right:0;top:21.5px;height:1px;background:${INK};opacity:.5;box-shadow:0 0 4px #000}
#pg16.pg16 .tr .fl{position:absolute;top:21px;height:2px;background:${INK};box-shadow:0 0 4px #000}
#pg16.pg16 .tr .mid{position:absolute;top:17px;width:1px;height:10px;background:${INK};opacity:.7}
#pg16.pg16 .tr .kn{position:absolute;top:12px;width:20px;height:20px;margin-left:-10px;border-radius:50%;border:1.6px solid ${INK};background:rgba(20,15,11,.55);box-shadow:0 0 5px #000b}
#pg16.pg16 .r.at .tr .kn{background:${INK}}
#pg16.pg16 .field{position:relative;width:100%;height:clamp(118px,9.4em,250px);margin:.3em 0 0;border-radius:2px;touch-action:none;cursor:crosshair;outline:0;box-shadow:0 3px 18px #0009}
#pg16.pg16 .field canvas{width:100%;height:100%;display:block;border-radius:2px}
#pg16.pg16 .field .mk{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:1.8px solid ${INK};box-shadow:0 0 5px #000b,inset 0 0 5px #0008;pointer-events:none}
#pg16.pg16 .ends{display:flex;justify-content:space-between;font-size:.82em;opacity:.78;margin:.3em 0 0}
#pg16.pg16 input[type=text]{all:unset;box-sizing:border-box;width:100%;min-height:48px;font:inherit;font-size:max(16px,1.35em);color:inherit;border-bottom:1px solid ${INK};user-select:text;-webkit-user-select:text}
#pg16.pg16 input[type=text]:focus{border-bottom-color:${GOLD};box-shadow:0 1px 0 ${GOLD}}
#pg16.pg16 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#pg16.pg16 .big{display:flex;gap:0 1.5em;flex-wrap:wrap}
#pg16.pg16 .big .go{font-size:1.2em;opacity:.95}
#pg16.pg16 .tr:focus-visible .kn,#pg16.pg16 .field:focus-visible .mk{outline:2px solid ${INK};outline-offset:2px}
#pg16.pg16 button:focus-visible{outline:1.5px solid ${INK};outline-offset:2px}
body.pad #pg16.pg16 button:focus-visible,#pg16.keys .shots button:focus-visible,#pg16.keys .dots button:focus-visible{outline:0}`;
  let root = null, rows = [], ix = 0, page = null, lastA = 0;
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  function style() { if (document.getElementById('pg16css')) return; const s = h('style'); s.id = 'pg16css'; s.textContent = CSS; document.head.append(s); }
  const lookAt = o => { const c = C(); if (o && c && c.look) try { c.look(o); } catch (_) {} };
  const tell = t => { const c = C(); if (t && c && c.say) try { c.say(t); } catch (_) {} };

  function go(i, quiet) {
    if (!rows.length) return; i = clamp(i, 0, rows.length - 1); const was = rows[ix], r = rows[i]; if (was && was !== r) { was.el.classList.remove('at'); if (pend && was.key === pend.key) keep(); }
    ix = i; r.el.classList.add('at'); if (r.enter) r.enter(); if (!quiet) { try { r.el.scrollIntoView({ block: 'nearest' }); } catch (_) {} lookAt(r.look); const f = r.focus ? r.focus() : null; if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (_) {} }
  }
  function add(r) { rows.push(r); r.el.classList.add('r'); r.el.addEventListener('pointerdown', () => { const i = rows.indexOf(r); if (i >= 0 && i !== ix) { go(i, true); lookAt(r.look); } }, true); r.el.addEventListener('focusin', () => { const i = rows.indexOf(r); if (i >= 0 && i !== ix) go(i, true); }); root.append(r.el); return r; }
  const head = (label, id) => { const d = h('div', 'hd'), b = h('b', '', label), v = h('i'); b.id = id; d.append(b, v); return { d, b, v }; };
  let nid = 0; const byKey = e => e.detail === 0 && performance.now() - lastA < 350;   /* Enter came as a pad press already */

  /* a value on a line, with minus and plus */
  function slider(o) {
    const id = 'pg16l' + (++nid), box = h('div'), H = head(o.label, id), bar = h('div', 'ln'), lo = h('button', '', '\u2212'), hi = h('button', '', '+'), tr = h('div', 'tr'), fl = h('div', 'fl'), kn = h('div', 'kn'), step = o.step || 1, mid = o.min < 0 ? 0 : o.mid;
    lo.type = hi.type = 'button'; lo.tabIndex = hi.tabIndex = -1; lo.setAttribute('aria-label', (o.less || 'less') + ': ' + o.label); hi.setAttribute('aria-label', (o.more || 'more') + ': ' + o.label);
    tr.tabIndex = 0; tr.setAttribute('role', 'slider'); tr.setAttribute('aria-labelledby', id); tr.setAttribute('aria-valuemin', o.min); tr.setAttribute('aria-valuemax', o.max); tr.append(fl); if (mid !== undefined) { const m = h('div', 'mid'); m.style.left = (mid - o.min) / (o.max - o.min) * 100 + '%'; tr.append(m); } tr.append(kn); tr.classList.add('cur');
    bar.append(lo, tr, hi); box.append(H.d, bar); if (o.help) box.append(h('p', '', o.help));
    let v = 0; const paint = () => { const a = (v - o.min) / (o.max - o.min), z = mid === undefined ? 0 : (mid - o.min) / (o.max - o.min), t = o.text(v); kn.style.left = a * 100 + '%'; fl.style.left = Math.min(a, z) * 100 + '%'; fl.style.width = Math.abs(a - z) * 100 + '%'; H.v.textContent = t; tr.setAttribute('aria-valuenow', v); tr.setAttribute('aria-valuetext', t); };
    const r = { el: box, key: o.key, look: o.look, refresh() { v = clamp(R0(o.get(rec(), dna()) ?? o.min), o.min, o.max); paint(); }, focus: () => tr,
      to(n) { n = clamp(R0(n / step) * step, o.min, o.max); if (n === v) return false; v = n; paint(); put(o.key, o.label + ', ' + o.text(v), (rc, d) => o.set(rc, d, n), o.what); return true; },
      move(d, held) { if (d !== 'left' && d !== 'right') return false; const q = held > 1.2 ? 4 : held > .5 ? 2 : 1; r.to(v + (d === 'left' ? -1 : 1) * step * q); return true; } };
    let drag = -1; const from = e => { const b = tr.getBoundingClientRect(); r.to(o.min + clamp((e.clientX - b.left) / b.width, 0, 1) * (o.max - o.min)); };
    tr.addEventListener('pointerdown', e => { if (e.button) return; drag = e.pointerId; try { tr.setPointerCapture(drag); } catch (_) {} from(e); hold(true); });
    tr.addEventListener('pointermove', e => { if (e.pointerId === drag) { from(e); hold(true); } }); const end = e => { if (e.pointerId === drag) { drag = -1; hold(false); } }; tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    for (const [b, s] of [[lo, -1], [hi, 1]]) { let t = 0, n = 0; const off = () => { clearTimeout(t); t = 0; }, tick = () => { r.to(v + s * step * (n++ > 12 ? 4 : n > 5 ? 2 : 1)); t = setTimeout(tick, 90); };
      b.addEventListener('pointerdown', e => { if (e.button) return; n = 0; r.to(v + s * step); t = setTimeout(tick, 380); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, off); b.addEventListener('click', e => { if (e.detail === 0 && !byKey(e)) r.to(v + s * step); }); }
    return add(r);
  }

  /* one of several: chips, round colours, photos */
  function cells(o) {
    const id = 'pg16l' + (++nid), box = h('div'), H = head(o.label, id), L = h('div', 'cells ' + (o.cls || 'chips')), note = o.note === false ? null : h('p', o.tale ? 'tale' : ''); L.setAttribute('role', 'group'); L.setAttribute('aria-labelledby', id); if (o.bare) { H.b.className = 'sr'; H.v.remove(); } box.append(H.d, L); if (note) { note.setAttribute('aria-live', 'polite'); box.append(note); } if (o.help) box.append(h('p', '', o.help));
    const B = o.items.map((it, i) => { const b = h('button'); b.type = 'button'; b.tabIndex = -1; if (it.draw) { b.append(it.draw()); b.setAttribute('aria-label', it.word); b.title = it.word; } else if (it.fill) it.fill(b, it); else b.textContent = it.word; b.addEventListener('click', e => { if (byKey(e)) return; cur(i); choose(i, true); }); L.append(b); return b; });
    let ci = 0, on = -1; const cur = (i, see) => { if (B[ci]) { B[ci].classList.remove('cur'); B[ci].tabIndex = -1; } ci = i; const b = B[ci]; if (!b) return; b.classList.add('cur'); b.tabIndex = 0; if (see) try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {} };
    const mark = i => { on = i; B.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); const it = o.items[i]; H.v.textContent = o.shown ? o.shown(it) : it ? it.word : ''; if (note) note.textContent = it && it.say || ''; };
    const choose = (i, kept) => { const it = o.items[i]; if (!it) return; clearTimeout(wait.t); wait.id = null; if (o.press) { o.press(it.v, it); r.refresh(); return; } const same = i === on; mark(i); if (!same || !pend) { if (same && !o.again) return; const pr = put(o.key, o.label + ', ' + it.word, (rc, d) => o.set(rc, d, it.v), o.what, kept ? 60 : o.rest); if (o.coming) o.coming(B[i], pr, i); } else if (kept) keep(); if (o.after) o.after(it.v); };
    const r = { el: box, key: o.key, look: o.look, items: o.items, B, enter() { cur(on >= 0 ? on : 0); }, home() { const b = B[on] || B[0]; if (b && L.scrollWidth > L.clientWidth) { const r = b.getBoundingClientRect(), q = L.getBoundingClientRect(); L.scrollLeft += r.left - q.left - (q.width - r.width) / 2; } }, focus: () => B[ci], refresh() { const v = o.get(rec(), dna()); mark(o.items.findIndex(it => it.v === v)); if (!B[ci] || rows[ix] !== r) cur(on >= 0 ? on : 0); },
      move(d) { if (!B.length) return false; let n = ci; if (d === 'left') n--; else if (d === 'right') n++; else if (o.key === 'haircol') return false; // Going down to the sun slider must keep the chosen colour, even when the swatches wrap.
          else { const y = B[ci].offsetTop, x = B[ci].offsetLeft + B[ci].offsetWidth / 2, s = d === 'up' ? -1 : 1; let bd = 1e9, by = null; n = -1;
            for (let k = ci + s; k >= 0 && k < B.length; k += s) { const b = B[k]; if (b.offsetTop === y) continue; if (by === null) by = b.offsetTop; if (b.offsetTop !== by) break; const q = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (q < bd) { bd = q; n = k; } } if (n < 0) return false; }
        n = clamp(n, 0, B.length - 1); if (n === ci) return d === 'left' || d === 'right'; cur(n, true); if (note) note.textContent = o.items[n].say || ''; tell(o.items[n].word);
        clearTimeout(wait.t); if (o.press) return true; if (o.delay) { wait.id = n; wait.t = setTimeout(() => { wait.id = null; choose(n, false); }, o.delay); } else choose(n, false); return true; },
      press() { choose(ci, true); if (pend) keep(); return true; } };
    return add(r);
  }
  function buttons(list) { const box = h('div'), g = h('div', 'big'); let ci = 0; const B = list.map((q, i) => { const b = h('button', q.go ? 'go' : '', q.word); b.type = 'button'; b.addEventListener('click', e => { if (!byKey(e)) { ci = i; q.f(b); } }); g.append(b); return b; }); box.append(g);
    const show = () => B.forEach((b, i) => b.classList.toggle('cur', i === ci)); show(); const r = { el: box, B, enter: show, focus: () => B[ci], refresh() { list.forEach((q, i) => { if (q.text) B[i].textContent = q.text(); if (q.on) B[i].setAttribute('aria-pressed', String(!!q.on())); }); }, move(d) { if (d === 'left' || d === 'right') { ci = clamp(ci + (d === 'left' ? -1 : 1), 0, B.length - 1); show(); r.focus().focus({ preventScroll: true }); return true; } return false; }, press() { list[ci].f(B[ci]); return true; } }; return add(r); }
  const line = (cls, text) => { const p = h('p', cls, text); root.append(p); return p; };

  /* ---------- small pictures for the round buttons, drawn once ---------- */
  const rnd = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 1640531527 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  const pics = new Map();
  function pic(key, w, hh, f) { let c = pics.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = hh; f(c.getContext('2d'), w, hh); pics.set(key, c); } const o = document.createElement('canvas'); o.width = w; o.height = hh; o.getContext('2d').drawImage(c, 0, 0); return o; }
  const iris = i => pic('eye' + i, 96, 96, (g, w) => { const q = eyeRGB(i), y = q[0] * .3 + q[1] * .59 + q[2] * .11, c = q.map(v => (y + (v - y) * .74) * (i > 1 && i < 10 ? .82 : 1)), R = rnd(77 + i * 13), m = w / 2, r1 = w * .47, r0 = w * .17;
    g.fillStyle = '#120d0a'; g.fillRect(0, 0, w, w); const G = g.createRadialGradient(m, m, r0, m, m, r1); const k = v => css(c[0] * 255 * v, c[1] * 255 * v, c[2] * 255 * v); G.addColorStop(0, k(.62)); G.addColorStop(.35, k(1)); G.addColorStop(.8, k(.78)); G.addColorStop(.93, k(.34)); G.addColorStop(1, k(.14)); g.fillStyle = G; g.beginPath(); g.arc(m, m, r1, 0, 7); g.fill();
    g.globalCompositeOperation = 'overlay'; for (let n = 0; n < 230; n++) { const a = R() * 6.283, a2 = a + (R() - .5) * .12, q0 = r0 + R() * w * .06, q1 = r0 + (r1 - r0) * (.45 + R() * .5); g.strokeStyle = R() < .55 ? 'rgba(255,240,215,' + (.1 + R() * .3).toFixed(2) + ')' : 'rgba(0,0,0,' + (.12 + R() * .3).toFixed(2) + ')'; g.lineWidth = .5 + R() * 1.1; g.beginPath(); g.moveTo(m + Math.cos(a) * q0, m + Math.sin(a) * q0); g.lineTo(m + Math.cos(a2) * q1, m + Math.sin(a2) * q1); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#060404'; g.beginPath(); g.arc(m, m, r0, 0, 7); g.fill(); const H = g.createRadialGradient(m - w * .15, m - w * .19, 0, m - w * .15, m - w * .19, w * .1); H.addColorStop(0, 'rgba(255,255,255,.92)'); H.addColorStop(.5, 'rgba(235,242,255,.5)'); H.addColorStop(1, 'rgba(235,242,255,0)'); g.fillStyle = H; g.fillRect(0, 0, w, w); });
  const lock = (root0, tip0, key) => pic('lock' + key, 108, 146, (g, w0, w) => { const R = rnd(911); const G = g.createLinearGradient(0, 0, 0, w); G.addColorStop(0, css(...root0)); G.addColorStop(1, css(...tip0)); g.fillStyle = G; g.fillRect(0, 0, w0, w);
    for (let n = 0; n < 420; n++) { const x = R() * w0 * 1.3 - w0 * .15, s = (R() - .5) * 22 + Math.sin(x * .09) * 9, lum = .45 + R() * 1.25; g.strokeStyle = 'rgba(' + [0, 1, 2].map(i => R0(clamp((root0[i] * .45 + tip0[i] * .55) * lum, 0, 255))).join(',') + ',' + (.18 + R() * .4).toFixed(2) + ')'; g.lineWidth = .5 + R() * 1.4; g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + s, w * .33, x - s, w * .66, x + s * .6, w + 4); g.stroke(); }
    const S = g.createLinearGradient(0, w * .18, 0, w * .56); S.addColorStop(0, 'rgba(255,236,208,0)'); S.addColorStop(.5, 'rgba(255,236,208,.2)'); S.addColorStop(1, 'rgba(255,236,208,0)'); g.fillStyle = S; g.fillRect(0, 0, w0, w); });

  /* ---------- the photos of the hairstyles ---------- */
  let tiles = null, tilesP = null;
  function getTiles() { const c = C(); if (!tiles && c && c.tiles && c.tiles.hair) tiles = c.tiles; if (tiles || tilesP) return tilesP || Promise.resolve(tiles);
    const mark = typeof MADE16 !== 'undefined' && MADE16.mark ? '?v=' + encodeURIComponent(MADE16.mark) : ''; tilesP = fetch('characters/parts/tiles.json' + mark).then(r => r.ok ? r.json() : null).then(j => { tiles = j; tilesP = null; return j; }, () => { tilesP = null; return null; }); return tilesP; }
  function photo(b, it) { const T = tiles && tiles.hair, im = h('span', 'im'), n = T ? T.order.indexOf(it.v) : -1;
    if (n >= 0) { const row = Math.max(0, T.views.findIndex(v => /back|behind/.test(v))); const mark = typeof MADE16 !== 'undefined' && MADE16.mark ? '?v=' + encodeURIComponent(MADE16.mark) : ''; im.style.backgroundImage = 'url("characters/parts/' + T.file + mark + '")'; im.style.backgroundSize = T.order.length * 100 + '% ' + T.views.length * 100 + '%'; im.style.backgroundPosition = (T.order.length > 1 ? n / (T.order.length - 1) * 100 : 0) + '% ' + (T.views.length > 1 ? row / (T.views.length - 1) * 100 : 0) + '%'; }
    else { im.classList.add('no'); const [i, s] = hairIs(rec().hair), c = hairOf(i, s); im.append(lock(c.root, c.tip, i + '.' + s)); }
    b.append(im, h('span', 'cap', it.word)); b.setAttribute('aria-label', it.word); }

  /* ---------- the page Skin ---------- */
  const someOf = (none, few, more, many) => v => v < 3 ? none : (v < 34 ? few : v < 67 ? more : many) + ', ' + v;
  const can = k => { const c = typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.can; return c ? !!c[k] : !/^(sc|beard|ln|ss)$/.test(k); };
  function field() {
    const [lo, hi] = range(), id = 'pg16l' + (++nid), box = h('div'), H = head('Tone', id), F = h('div', 'field cur'), cv0 = h('canvas'), mk = h('div', 'mk'), ends = h('div', 'ends'); ends.append(h('span', '', 'lighter'), h('span', '', 'olive above, rosy below'), h('span', '', 'deeper'));
    F.tabIndex = 0; F.setAttribute('role', 'slider'); F.setAttribute('aria-labelledby', id); F.setAttribute('aria-valuemin', lo); F.setAttribute('aria-valuemax', hi); F.append(cv0, mk); box.append(H.d, F, ends);
    /* skin, not a paint chart: the tone with a trace of pores in it (three parts in a hundred, the mean stays the tone itself) */
    const W = 312, Hh = 120; cv0.width = W; cv0.height = Hh; const g = cv0.getContext('2d'), I = g.createImageData(W, Hh), R = rnd(4242), cells_ = new Float32Array(W * Hh); for (let i = 0; i < W * Hh; i++) cells_[i] = R() - .5;
    for (let x = 0; x < W; x += 4) for (let y = 0; y < Hh; y += 4) { MADE16.tone(lo + (hi - lo) * Math.min(1, x / (W - 5)), 100 * Math.min(1, y / (Hh - 5)), T3); const c0 = T3[0], c1 = T3[1], c2 = T3[2];
      for (let k = 0; k < 16; k++) { const X = x + (k & 3), Y = y + (k >> 2), i = Y * W + X, up = i >= W ? i - W : i, f = 1 + .06 * (cells_[i] - cells_[up]) + .035 * (cells_[((Y >> 1) * W + (X >> 1))]), o = i * 4; I.data[o] = 255 * l2s(clamp(c0 * f, 0, 1)); I.data[o + 1] = 255 * l2s(clamp(c1 * f, 0, 1)); I.data[o + 2] = 255 * l2s(clamp(c2 * f, 0, 1)); I.data[o + 3] = 255; } } g.putImageData(I, 0, 0);
    let m = 800, b = 40, tq = 0, sent = 0; const paint = () => { mk.style.left = (m - lo) / (hi - lo) * 100 + '%'; mk.style.top = b + '%'; const t = toneWord(m, b); H.v.textContent = t; F.setAttribute('aria-valuenow', m); F.setAttribute('aria-valuetext', t + '. Depth ' + R0(m / 10) / 10 + ', warmth ' + b); };
    const send = () => { clearTimeout(tq); tq = 0; sent = performance.now(); const M = m, B = b; put('tone', 'Tone, ' + toneWord(m, b), r => { r.skin = Object.assign({}, r.skin, { m: M, b: B }); }, { skin: true }); };
    const r = { el: box, key: 'tone', look: { near: 'face' }, focus: () => F, refresh() { const s = rec().skin || {}; m = clamp(s.m ?? 800, lo, hi); b = clamp(s.b ?? 40, 0, 100); paint(); },
      to(nm, nb, live) { nm = clamp(R0(nm), lo, hi); nb = clamp(R0(nb), 0, 100); if (nm === m && nb === b) return false; m = nm; b = nb; paint();
        /* under the finger only the small quick bake runs; the whole one follows as soon as it rests */
        if (live && typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.tone) { try { MADEDRAW16.tone(dna(), m, b); } catch (_) {} clearTimeout(tq); tq = setTimeout(send, performance.now() - sent > 900 ? 60 : 140); } else send(); return true; },
      move(d, held) { const q = held > 1 ? 2 : 1; if (d === 'left' || d === 'right') { r.to(m + (d === 'left' ? -50 : 50) * q, b); return true; } if (d === 'up' && b <= 0 || d === 'down' && b >= 100) return false; if (held && (d === 'up' && b <= 25 || d === 'down' && b >= 75) && (b === 0 || b === 100)) return true; r.to(m, b + (d === 'up' ? -25 : 25)); return true; },
      stick(x, y, dt) { if (!x && !y) { if (acc[2]) { acc[2] = 0; if (tq) send(); hold(false); } return true; } if (!acc[2]) { acc[0] = m; acc[1] = b; acc[2] = 1; } acc[0] = clamp(acc[0] + x * dt * (hi - lo) / 1.6, lo, hi); acc[1] = clamp(acc[1] + y * dt * 62, 0, 100); r.to(acc[0], acc[1], true); return true; } }, acc = [0, 0, 0];
    let drag = -1; const from = e => { const q = F.getBoundingClientRect(); r.to(lo + (hi - lo) * clamp((e.clientX - q.left) / q.width, 0, 1), 100 * clamp((e.clientY - q.top) / q.height, 0, 1), true); };
    F.addEventListener('pointerdown', e => { if (e.button) return; drag = e.pointerId; try { F.setPointerCapture(drag); } catch (_) {} from(e); hold(true); }); F.addEventListener('pointermove', e => { if (e.pointerId === drag) { from(e); hold(true); } });
    const end = e => { if (e.pointerId !== drag) return; drag = -1; if (tq) send(); hold(false); }; F.addEventListener('pointerup', end); F.addEventListener('pointercancel', end); r.flush = () => { if (tq) send(); }; return add(r);
  }
  const skinSet = k => (r, d, v) => { r.skin = Object.assign({}, r.skin, { [k]: v }); };
  let eyeSide = 'both';
  function pSkin() {
    field(); const from = first && first.recipe && first.recipe.skin, P = now().opts && now().opts.parents, list = []; const [lo, hi] = range(); const stop = (word, s) => { if (s && typeof s.m === 'number') list.push({ v: clamp(R0(s.m), lo, hi) + ':' + clamp(R0(s.b), 0, 100), word }); };
    stop('As you came', from); if (P) { stop('Your mother\u2019s', P.m && (P.m.skin || P.m.face16 && P.m.face16.skin)); stop('Your father\u2019s', P.f && (P.f.skin || P.f.face16 && P.f.face16.skin)); }
    if (list.length > 0) cells({ key: 'tone', label: 'Back to', bare: true, items: list, note: false, get: r => r.skin ? r.skin.m + ':' + r.skin.b : '', set: (r, d, v) => { const q = v.split(':'); r.skin = Object.assign({}, r.skin, { m: +q[0], b: +q[1] }); }, what: { skin: true }, look: { near: 'face' }, after: () => refresh() });
    const own = toneList(lo, hi); if (own.length > 2) cells({ key: 'tone', label: 'As people here have it', cls: 'dots small', items: own.map(p => ({ v: p[0] + ':' + p[1], word: toneWord(p[0], p[1]), draw: () => skinDot(p[0], p[1]) })), note: false, get: r => r.skin ? r.skin.m + ':' + r.skin.b : '', set: (r, d, v) => { const q = v.split(':'); r.skin = Object.assign({}, r.skin, { m: +q[0], b: +q[1] }); }, what: { skin: true }, look: { near: 'face' }, after: () => refresh() });
    const E = eyeList(kin()), side = { near: 'face', turn: 0 }; { const e = rec().eye; if (e) for (const i of e) if (!E.includes(i)) E.push(i); }
    cells({ key: 'eyes', label: 'Eyes', cls: 'dots small', items: E.map(i => ({ v: i, word: eyeWord(i), draw: () => iris(i) })), note: false, get: r => { const e = r.eye || [0, 0]; return eyeSide === 'right' ? e[1] ?? e[0] : e[0]; }, set: (r, d, v) => { const e = r.eye || [0, 0], a = e[0], b = e[1] ?? a; r.eye = eyeSide === 'both' ? [v, v] : eyeSide === 'left' ? [v, b] : [a, v]; }, what: { skin: false, eyes: true }, look: side });
    cells({ key: 'eyeside', label: 'Which eye', bare: true, items: [{ v: 'both', word: 'Both eyes' }, { v: 'left', word: 'Left' }, { v: 'right', word: 'Right' }], note: false, get: () => eyeSide, press: v => { eyeSide = v; refresh(); }, look: side });
    const S = (k, label, text, o) => { if (can(k)) slider(Object.assign({ key: 'skin.' + k, label, min: 0, max: 100, step: 5, text, get: r => r.skin && r.skin[k] || 0, set: skinSet(k), what: { skin: true }, look: { near: 'face', turn: 20 } }, o)); };
    S('fr', 'Freckles', someOf('none', 'a few', 'many', 'covered')); S('su', 'Sun and wind', someOf('kept indoors', 'a little', 'out every day', 'years of it'));
    S('ss', 'Sun marks', someOf('none', 'a few on the cheeks', 'cheeks, brow and hands', 'a lifetime of them'));
    S('mo', 'Moles', v => v ? v === 1 ? 'one' : ['', '', 'two', 'three', 'four', 'five', 'six'][v] : 'none', { max: 6, step: 1 });
    if (can('bm')) cells({ key: 'skin.bm', label: 'A dark mole', items: [{ v: 0, word: 'None' }, { v: 1, word: 'Under the left eye' }, { v: 2, word: 'Under the right eye' }, { v: 3, word: 'Beside the lip' }, { v: 4, word: 'Chin' }, { v: 5, word: 'Temple' }, { v: 6, word: 'Nose' }], note: false, get: r => r.skin && r.skin.bm || 0, set: skinSet('bm'), what: { skin: true }, look: { near: 'face', turn: 0 } });
    if (can('sc')) cells({ key: 'skin.sc', label: 'A scar', items: [{ v: 0, word: 'None' }, { v: 1, word: 'Brow' }, { v: 2, word: 'Cheek' }, { v: 3, word: 'Lip' }, { v: 4, word: 'Chin' }, { v: 5, word: 'Nose' }], note: false, get: r => r.skin && r.skin.sc || 0, set: skinSet('sc'), what: { skin: true }, look: { near: 'face', turn: 0 } });
    S('ln', 'Lines', someOf('smooth', 'where you smile', 'brow and eyes too', 'deep, all over'));
    S('tired', 'Tiredness', someOf('rested', 'one bad night', 'a hard month', 'worn out')); S('lip', 'Lips', v => v === 0 ? 'as they are' : (v < 0 ? 'paler, ' : 'redder, ') + Math.abs(v), { min: -100, step: 10, get: r => r.skin && r.skin.lip || 0 });
  }

  /* ---------- the page Hair ---------- */
  const setHair = (r, q) => { r.hair = Object.assign({}, r.hair, q); };
  function pHair() {
    const ids = styleIds(), behind = { near: 'head', turn: 150 };
    cells({ key: 'style', label: 'How it is worn', cls: 'shots', tale: true, delay: 350, rest: 900, items: ids.map(k => { const s = styleOf(k); return { v: k, word: s.name, say: s.says, fill: photo }; }), get: r => r.hair && r.hair.style, set: (r, d, v) => setHair(r, { style: v }), what: { hair: true, skin: true }, look: behind,
      coming(b, pr) { for (const o of b.parentNode.children) o.classList.remove('coming'); if (!pr || !pr.then) return; const t = setTimeout(() => b.classList.add('coming'), 160); const off = v => { clearTimeout(t); b.classList.remove('coming'); return v; }; pr.then(off, () => { off(); if (pend && pend.key === 'style') back(); refresh(); tell('That one did not come. The hair stays as it was.'); }); } });
    { const LK = { near: 'face', turn: 0 }, W = { hair: true, skin: true }, m = span(), one = (key, label, less, more, get, put, text) => slider({ key, label, less, more, min: -m, max: m, step: 5, text, get: () => get(lineNow()), set: (r, d, v) => { const a = lineNow(); put(a, v); setLine(r, a); }, what: W, look: LK });
      one('hl', 'Hairline', 'lower', 'further back', a => a[0], (a, v) => { a[0] = v; }, lineWord); one('hltem', 'Temples', 'lower', 'further back', a => R0((a[1] + a[2]) / 2), (a, v) => { const d = v - R0((a[1] + a[2]) / 2); a[1] = clamp(a[1] + d, -m, m); a[2] = clamp(a[2] + d, -m, m); }, lineWord); one('hlpt', 'Point in the middle', 'cut away', 'a point', a => a[3], (a, v) => { a[3] = v; }, pointWord); one('hvol', 'How full', 'flatter', 'fuller', a => a[4], (a, v) => { a[4] = v; }, volWord); }
    const cols = HAIRCOL.map((c, i) => i), sun = () => hairIs(rec().hair)[1], col = { near: 'head', turn: 125 };
    cells({ key: 'haircol', label: 'Colour', cls: 'dots locks', items: cols.map(i => ({ v: i, word: HAIRCOL[i].word, draw: () => lock(HAIRCOL[i].root, HAIRCOL[i].tip, i) })), note: false, get: r => hairIs(r.hair)[0], set: (r, d, v) => { const s = hairIs(r.hair)[1]; setHair(r, hairOf(v, s)); }, what: { hair: true, skin: true }, look: col });
    slider({ key: 'hairsun', label: 'Sun on the ends', min: 0, max: 100, step: 5, text: someOf('none', 'a summer', 'years outdoors', 'bleached'), get: sun, set: (r, d, v) => setHair(r, hairOf(hairIs(r.hair)[0], v)), what: { hair: true }, look: behind });
    if (can('grey')) slider({ key: 'hairgrey', label: 'Grey', min: 0, max: 100, step: 5, text: someOf('none', 'the first threads', 'half of it', 'nearly white'), get: r => r.hair && r.hair.grey || 0, set: (r, d, v) => setHair(r, { grey: v }), what: { hair: true, skin: true }, look: { near: 'head', turn: 40 } });
    cells({ key: 'browcol', label: 'Brows', cls: 'dots locks small', items: [{ v: -1, word: 'as the hair', fill: b => { b.classList.add('as'); b.textContent = 'As the hair'; } }].concat(cols.map(i => ({ v: i, word: HAIRCOL[i].word, draw: () => lock(HAIRCOL[i].root, HAIRCOL[i].tip, i) }))), note: false, get: r => r.browCol ?? -1, set: (r, d, v) => { r.browCol = v; }, what: { skin: true, hair: true }, look: { near: 'face', turn: 0 } });
    const B = typeof MADE16 !== 'undefined' && (MADE16.J && MADE16.J.beards || MADE16.BEARDS), man = (dna().frame ?? .5) >= .5;
    if (man && (now().age ?? 18) >= 16 && can('beard') && B && B.length) {
      const W = { stubble: ['Stubble', 'Four days without a blade.'], short: ['Short', 'Kept close.'], full: ['Full', 'Left to grow.'], moustache: ['Moustache', 'The lip only.'], long: ['Long', 'Nobody has told him to cut it.'] };
      cells({ key: 'beard', label: 'Beard', items: [{ v: 'none', word: 'None', say: 'Shaved this morning.' }].concat(B.map(b => { const k = b.id || b.style || b, w = W[k] || [String(k).replace(/^./, c => c.toUpperCase()), '']; return { v: k, word: w[0], say: w[1] }; })), get: r => r.beard && r.beard.style || 'none', set: (r, d, v) => { r.beard = Object.assign({ len: 40 }, r.beard, { style: v }); }, what: { skin: true, hair: true }, look: { near: 'face', turn: 25 }, after: () => refresh() });
      slider({ key: 'beardlen', label: 'Length of the beard', min: 5, max: 100, step: 5, text: v => v < 20 ? 'very short' : v < 55 ? 'short' : v < 80 ? 'grown' : 'long', get: r => r.beard && r.beard.len || 40, set: (r, d, v) => { r.beard = Object.assign({ style: 'none' }, r.beard, { len: v }); }, what: { skin: true, hair: true }, look: { near: 'face', turn: 25 } }); }
    buttons([{ word: 'Tie it back while I work', on: () => api.tie, text: () => (api.tie ? '\u2713 ' : '') + 'Tie it back while I work', f: () => { api.tie = !api.tie; refresh(); tell(api.tie ? 'Hair is tied back while you shape ears, jaw and forehead' : 'Hair stays as it is while you shape the face'); } }]);
    if (!tiles) getTiles().then(j => { if (j && j.hair && page === 'hair' && root) { const i = ix; build('hair'); go(i, true); } });
  }
  api.tied = part => { if (!api.tie || !/^(ears|jaw|forehead|head|cheeks|ear|chin)/.test(String(part))) return null; const s = rec().hair && rec().hair.style; return !s || SHORT[s] ? null : 'tied-back'; };

  /* ---------- the page Body: the genes the game already has, and BODYCOMP16's regions ---------- */
  const RG = { neck: 0, shoulders: 1, arms: 2, chest: 3, belly: 4, waist: 5, hips: 6, seat: 7, thighs: 8, calves: 9 };
  const G1 = (k, less, more, lo, hi, label) => ({ k, less, more, lo, hi, label, get: d => d[k] ?? .5, set: (d, v) => { d[k] = v; } });
  const GB = (k, base, less, more, lo, hi, mid, label) => ({ k, less, more, lo, hi, mid, label, get: d => d[k] ?? mid, set: (d, v) => { d[k] = d[base] = v; } });
  const GW = (i, less, more, label) => ({ k: 'bw' + i, less, more, lo: 0, hi: 1, label, get: d => Array.isArray(d.bw) && d.bw.length === 10 ? d.bw[i] : .5, set: (d, v) => { const q = Array.isArray(d.bw) && d.bw.length === 10 ? d.bw.slice() : Array(10).fill(.5); q[i] = v; if (q.every(x => x === .5)) delete d.bw; else d.bw = q; } });      /* how wide: BODYPARTS16 */
  /* a gene with the width of that region along with it: the gene alone is a few centimetres round the hip bone */
  const G2 = (k, i, by, less, more, lo, hi, label) => { const w = GW(i, less, more, label); return { k, less, more, lo, hi, label, get: d => d[k] ?? .5, set: (d, v) => { const o = d[k] ?? .5; d[k] = v; if (v !== o) w.set(d, +clamp(w.get(d) + (v - o) * by, 0, 1).toFixed(4)); } }; };
  const GL = (label) => ({ k: 'al', less: 'shorter', more: 'longer', lo: 0, hi: 1, label, get: d => d.al ?? .5, set: (d, v) => { if (v === .5) delete d.al; else d.al = v; } });
  const GR = (a, i, less, more, label) => ({ k: a + i, less, more, lo: .1, hi: .9, label, get: d => Array.isArray(d[a]) && d[a].length === 10 ? d[a][i] : .5, set: (d, v) => { const q = Array.isArray(d[a]) && d[a].length === 10 ? d[a].slice() : Array(10).fill(.5); q[i] = v; d[a] = q; } });
  /* What a hand can do with a part, the same three as on the face (Jessie, 28 Dec 2026: "the size changing feature works on the body as well. You could change the hip size from dragging it. You could change
     the breast size, the buttock size, the waist size, the stomach size, all of that. Just from dragging"). m: dragged, outwards and up; s: its size, everything that makes it bigger together; x: its shape, sideways
     and up. ax: all it has, as sliders. to: which way it stands out: to the side, to the front or to the back. take: the part of BODYPARTS16 that can come from somebody else */
  const fem = () => ((dna() || {}).frame ?? .5) < .5;
  const BODY = (() => {
    const fat = GB('fat', 'baseFat', 'leaner', 'heavier', .02, .95, .35, 'Weight'), fit = GB('fit', 'baseFit', 'softer', 'stronger', .04, .96, .4, 'Strength'), tall = G1('height', 'shorter', 'taller', 0, 1, 'Height'), legs = G1('legs', 'shorter', 'longer', 0, 1, 'Length of the legs'), al = GL('Length');
    const W = (i, a, b) => GW(i, a || 'narrower', b || 'wider', 'Width'), S = i => GR('rm', i, 'softer', 'stronger', 'Strength'), F = (i, a, b) => GR('rf', i, a || 'leaner', b || 'fuller', 'Flesh');
    const P = (id, word, take, to, m, s, x, ax) => ({ id, word, take, to, m, s, x, ax });
    const nw = W(0), ns = S(0), nf = F(0), sw = G2('shoulders', 1, .5, 'narrower', 'broader', 0, 1, 'Width'), ss = S(1), sf = F(1), cw = W(3), cs = S(3), cf = F(3), bu = G1('chest', 'smaller', 'larger', 0, 1, 'Size'), aw = W(2, 'thinner', 'thicker'), as = S(2), af = F(2), ww = W(5), ws = S(5), wf = F(5),
      ew = W(4), es = S(4), ef = F(4, 'flatter', 'rounder'), hw = G2('hips', 6, .5, 'narrower', 'wider', .04, .96, 'Width'), hs = S(6), hf = F(6), bw = W(7), bs = S(7), bf = F(7, 'flatter', 'rounder'), tw = W(8, 'thinner', 'thicker'), ts = S(8), tf = F(8), lw = W(9, 'thinner', 'thicker'), ls = S(9), lf = F(9);
    const L = [
      P('whole', 'All of it', 'all', 'side', [fat, tall], [fat, fit], [fit, fat], [fat, fit]), P('height', 'Height', '', 'side', [null, tall], [tall], [null, tall], [tall]),
      P('neck', 'Neck', 'neck', 'side', [nw], [nw, nf], [nf, ns], [nw, ns, nf]), P('shoulders', 'Shoulders', 'shoulders', 'side', [sw], [sw, ss], [sf, ss], [sw, ss, sf]), P('chest', 'Rib cage', 'chest', 'side', [cw], [cw, cf], [cf, cs], [cw, cs, cf]), P('bust', '', 'bust', 'front', [bu], [bu], [cf, cs], [bu]),
      P('arms', 'Arms', 'arms', 'side', [aw, null], [aw, af], [af, as], [aw, as, af, al]), P('waist', 'Waist', 'waist', 'side', [ww], [ww, wf], [wf, ws], [ww, ws, wf]), P('belly', 'Stomach', 'belly', 'front', [ef], [ef, ew], [ew, es], [ef, es, ew]), P('hips', 'Hips', 'hips', 'side', [hw], [hw, hf], [hf, hs], [hw, hf, hs]),
      P('seat', 'Buttocks', 'buttocks', 'back', [bf], [bf, bw], [bw, bs], [bf, bs, bw]), P('thighs', 'Thighs', 'thighs', 'side', [tw], [tw, tf], [tf, ts], [tw, ts, tf]), P('calves', 'Calves', 'calves', 'side', [lw, legs], [lw, lf], [lf, ls], [lw, ls, lf]), P('legs', 'Legs', '', 'side', [null, legs], [legs], [null, legs], [legs])];
    Object.defineProperty(L.find(p => p.id === 'bust'), 'word', { enumerable: true, get: () => fem() ? 'Breasts' : 'Chest' }); return L;
  })();
  /* and where each part sits and what shape it has, whatever its size: BODYFORM16 (055zzjd). Jessie, 29 Dec 2026: "you should be able to adjust where on the chest they are [...] so it looks more natural and is
     more customizable", and "you could use that concept for other parts of the body". Every one is a slider under its part; the plainest are in the hand as well: held with A a part goes higher or lower where
     it sits, held with X it takes another shape, and pulled down with X it hangs */
  const BF = typeof BODYFORM16 !== 'undefined' ? BODYFORM16 : null, FM = new Map(), form = k => { let a = FM.get(k); if (a || !BF) return a; const f = BF.BY.get(k); FM.set(k, a = { k: 'bf.' + k, less: f.less, more: f.more, lo: -100, hi: 100, mid: 0, label: f.label, get: d => BF.get(d, k), set: (d, v) => BF.set(d, k, v) }); return a; };
  const upside = k => { const a = form(k); return a && { k: a.k, less: a.more, more: a.less, lo: -100, hi: 100, mid: 0, get: d => -a.get(d), set: (d, v) => a.set(d, -v) }; };
  const formsOf = P => BF ? BF.of(P.id === 'seat' ? 'buttocks' : P.id, fem()).map(f => form(f.k)) : [], axOf = P => P.ax.concat(formsOf(P));
  if (BF) { const S = (id, up, x) => { const p = BODY.find(q => q.id === id); if (up) p.m = [p.m[0], form(up)]; if (x) p.x = x; }; S('shoulders', 'shoulders.slope', [form('shoulders.round'), form('shoulders.neck')]); S('chest', '', [form('chest.low'), form('chest.deep')]); S('waist', 'waist.up', [form('waist.side'), form('waist.back')]);
    S('belly', 'belly.up', [form('belly.top'), upside('belly.hang')]); S('hips', 'hips.up', [form('hips.dip'), form('hips.bone')]); S('seat', 'buttocks.up', [form('buttocks.side'), upside('buttocks.hang')]); S('thighs', '', [form('thighs.out'), form('thighs.in')]); S('calves', 'calves.up', [form('calves.back'), form('calves.knee')]); S('arms', '', [form('arms.upper'), form('arms.fore')]); }
  /* a woman's breasts: seen from the front the hand moves them, together or apart, higher or lower; seen from the side it draws them out */
  const BUST = BF && { front: [form('bust.apart'), form('bust.up')], side: [BODY.find(p => p.id === 'bust').m[0], form('bust.up')], x: [form('bust.wide'), upside('bust.hang')] };
  let bodyPart = 'whole'; const partOf = id => BODY.find(p => p.id === id);
  const mid = a => a.mid ?? .5, to100 = (a, v) => R0(v < mid(a) ? (v - mid(a)) / (mid(a) - a.lo) * 100 : (v - mid(a)) / (a.hi - mid(a)) * 100), of100 = (a, n) => +(n < 0 ? mid(a) + n / 100 * (mid(a) - a.lo) : mid(a) + n / 100 * (a.hi - mid(a))).toFixed(3);
  const metres = d => 1.6 + (d.height ?? .5) * .24 + (d.frame ?? .5) * .06;
  const amount = (a, n) => n === 0 ? 'in the middle' : (Math.abs(n) < 30 ? 'a little ' : Math.abs(n) > 75 ? 'much ' : '') + (n < 0 ? a.less : a.more) + ', ' + Math.abs(n);
  const bump = d => { d._v = (d._v || 1) + 1; };
  function pBody() {
    const LK = { near: 'body', turn: /bust|belly/.test(bodyPart) ? 58 : bodyPart === 'seat' ? -58 : 0 };      /* what sticks out is seen from the side */
    cells({ key: 'part', label: 'Part', items: BODY.map(p => ({ v: p.id, word: p.word })), note: false, get: () => bodyPart, press: v => part(v), look: LK });
    const P = partOf(bodyPart), W = { body: true }, BP = typeof BODYPARTS16 !== 'undefined' ? BODYPARTS16 : null, BT = typeof BODYTYPES16 !== 'undefined' ? BODYTYPES16 : null;
    if (P.id === 'whole' && BT) cells({ key: 'b.type', label: 'What they weigh', items: BT.list(now().age).map(t => ({ v: t.id, word: t.word, say: t.says })), get: (r, d) => BT.of(d), set: (r, d, v) => { BT.set(d, v); bump(d); }, what: W, look: LK, after: () => refresh(), shown: it => it ? it.word.toLowerCase() : 'between two' });
    if (P.take && BP) {
      if (!BP.ready) { line('', 'The bodies are on their way.').setAttribute('aria-live', 'polite'); BP.need().then(ok => { if (ok && page === 'body' && root) { const i = ix; build('body'); for (const r of rows) if (r.home) r.home(); go(Math.min(i, rows.length - 1), true); } }); }
      else { const whole = P.take === 'all', L = BP.row(dna(), P.take), box = (id, d) => (b, it) => { const im = h('span', 'im'); im.append(BP.picture(id, P.take, d)); b.append(im, h('span', 'cap', it.cap === undefined ? it.word : it.cap)); b.setAttribute('aria-label', it.say2 || it.word); };
        const own = { v: '', word: 'your own', say2: P.word + ', your own', fill: box('', dna()) }, n = L.length;
        cells({ key: 'b.from', label: whole ? 'Whose build' : P.word + ' from', cls: 'shots reel', note: false, delay: 220, items: [own].concat(L.map((q, i) => ({ v: q.id, word: q.word, cap: i && L[i - 1].word === q.word && L[i - 1].sex === q.sex ? '' : q.word, say2: P.word + ', ' + q.word + ', ' + (q.sex === 'f' ? 'a woman\u2019s' : 'a man\u2019s') + ', ' + q.n + ' of ' + n, fill: box(q.id) }))),
          get: (r, d) => BP.from(d, P.take), set: (r, d, v) => { if (whole) BP.whole(d, v); else BP.take(d, P.take, v); bump(d); }, what: W, look: LK, after: () => refresh(), shown: it => it ? it.word : 'from several people' }); }
    }
    const FS = formsOf(P); for (const a of axOf(P)) { if (a === FS[0]) line('sub', 'Where ' + (/s$/.test(P.word) ? 'they sit' : 'it sits') + ', and the shape'); if (a) slider({ key: 'b.' + a.k, label: a.label, less: a.less, more: a.more, min: -100, max: 100, step: 5, text: a.k === 'height' ? n => metres(Object.assign({}, dna(), { height: of100(a, n) })).toFixed(2) + ' m, ' + amount(a, n) : n => amount(a, n), get: (r, d) => to100(a, clamp(a.get(d), a.lo, a.hi)), set: (r, d, n) => { a.set(d, of100(a, n)); if (P.id === 'whole') { delete d.starve1; delete d.bm16; delete d._s16; } bump(d); }, what: W, look: LK }); }
    const L = [{ word: P.word + ' as you came', f: () => { const o = first && first.dna; if (!o) return; keep(); const AX = axOf(P), v = AX.map(a => a && a.get(o)); put('b.reset', P.word + ' as you came', (r, d) => { if (P.id === 'whole') for (const k of BODYKEYS) { if (o[k] === undefined) delete d[k]; else d[k] = JSON.parse(JSON.stringify(o[k])); } AX.forEach((a, i) => { if (a) a.set(d, v[i]); }); if (P.take && P.take !== 'all' && BP) BP.take(d, P.take, o.bp && o.bp[P.take] || ''); bump(d); }, W); keep(); refresh(); } }];
    if (P.id === 'whole' && BP && BP.ready) L.push({ word: 'Another mix', f: () => { keep(); put('b.mix', 'Another mix of bodies', (r, d) => { BP.shuffle(d, Math.random, kin() === 'keilan' ? 'keilan' : kin() === 'boats' ? 'boats' : 'castilian'); bump(d); }, W); keep(); refresh(); } });
    buttons(L);
    line('end', 'Bones stay as you choose them. Fat and muscle go on changing with what you eat, carry and suffer.');
  }
  const BODYKEYS = ['bp', 'bw', 'al', 'bf', 'rf', 'rm', 'fat', 'baseFat', 'fit', 'baseFit', 'starve1', 'bm16', '_s16', 'fatMap', 'musMap', 'shoulders', 'chest', 'hips', 'legs', 'height'];
  /* While this page is open they stand in the least their people wear, or nobody could see what they are choosing: a band (women) and a short skirt of soft hide or, for those from over the
     sea, of undyed linen. Everyone on this page is eighteen or older. Their own clothes are back on as soon as another page opens; nothing of it is kept in the person */
  let light = null; const undress = on => { const d = dna(), was = light; light = on && (now().age ?? 18) >= 18 && d && d.uid != null ? d.uid : null; if (was !== light && d) bump(d); };
  if (typeof isw117LookOf === 'function') { const l0 = isw117LookOf, L = new Map(); isw117LookOf = function (dn, age) {
    if (light === null || !dn || dn.uid !== light || page !== 'body' || (age ?? 18) < 18) return l0.apply(this, arguments); const k = kin(), sea = k === 'settler' || k === 'boats', fem = (dn.frame ?? .5) < .5, key = 'light16:' + (sea ? 's' : 'k') + (fem ? 'f' : 'm'); let r = L.get(key);
    if (!r) L.set(key, r = { L: { fem, top: fem ? 'band' : 'bare', topC: sea ? 'pale' : 'tan', topEdge: sea ? 'sand' : 'dark', belt: sea ? 'sand' : 'brown', beads: 'bone', skirt: { len: 'thigh', mat: 'hide', c0: sea ? 'pale' : 'hideT', c1: sea ? 'sand' : 'tan', fringe: .03, tatter: .02 } }, kid: false, fem, key }); return Object.assign({ age }, r); }; }
  function part(id, still) { if (!partOf(id)) return; keep(); bodyPart = id; if (!still) { const c = C(); if (c && c.hold && page === 'body') try { c.hold(id); } catch (_) {} } if (page === 'body' && root) { const i = ix; build('body'); for (const r of rows) if (r.home) r.home(); go(Math.min(i, rows.length - 1), true); rows[0].enter(); if (!still) lookAt(rows[0].look); } }
  /* the creator's ring on the body. It stands on the body itself (BODYPARTS16.spot), on the left hip or the right one; dragged away from the body the part grows, towards it the part shrinks, whichever way
     they stand. A metre is far off here, so the pull is by a hand's width, not one to one. At the end of what a body can be it stops, and says where more is to be had */
  const grip = { id: null, verb: 'move', side: 1, ax: [], raw: [0, 0, 0], t: 0, late: 0, end: 0 }, PLACE = { height: [0, 1], whole: [.13, .66], arms: [.155, .66], legs: [.085, .3] };
  const turnNow = () => { try { return C().where().turn || 0; } catch (_) { return 0; } };
  /* which way on the picture is outwards: 1 right, -1 left. What points at you is dragged to the right; as soon as it is held the body turns so that it does stand out that way */
  const flat = () => Math.abs(Math.sin(turnNow())) < .4, moved = P => P.id === 'bust' && BUST && fem();
  const outward = (P, side) => { const t = turnNow(); if (moved(P) && flat()) return Math.cos(t) * side < 0 ? -1 : 1; const v = P.to === 'front' ? Math.sin(t) : P.to === 'back' ? -Math.sin(t) : Math.cos(t) * side; return Math.abs(v) < .3 ? (P.to === 'side' ? side : 1) : v > 0 ? 1 : -1; };
  const axes = (P, verb) => verb === 'size' ? P.s : verb === 'pull' ? moved(P) ? BUST.x : P.x : moved(P) ? flat() ? BUST.front : BUST.side : P.m;
  const ring = {
    parts: BODY.map(p => ({ id: p.id, get word() { return p.word; }, two: p.to === 'side' && !/^(whole|height)$/.test(p.id) || p.id === 'bust' || p.id === 'seat' })),
    words(id, verb, view, side) { const P = partOf(id); if (!P) return []; const [x, y] = axes(P, verb); if (verb === 'size') return ['smaller', 'bigger', 'bigger', 'smaller']; const o = verb === 'pull' ? 1 : outward(P, side || 1), w = x ? [x.less, x.more] : ['', '']; if (o < 0) w.reverse(); return [w[0], w[1], y ? y.more : '', y ? y.less : '']; },
    at(id, out, side) { out = out || [0, 0, 0]; const d = dna(), BP = typeof BODYPARTS16 !== 'undefined' ? BODYPARTS16 : null, H = metres(d) * HSC; side = side || 1; if (BP && BP.spot && BP.spot(d, now().age ?? 30, id === 'seat' ? 'buttocks' : id, out, side)) return out;
      const q = PLACE[id] || { neck: [.045, .845], shoulders: [.12, .81], chest: [.1, .735], bust: [.05, .74], waist: [.09, .63], belly: [0, .6], hips: [.1, .53], seat: [.05, .5], thighs: [.09, .4], calves: [.07, .19] }[id] || [0, .6]; out[0] = -q[0] * H * side; out[1] = q[1] * H; out[2] = id === 'seat' ? .1 : /belly|bust/.test(id) ? -.1 : 0; return out; },
    /* from behind there is no belly to take hold of, from the front nothing to sit on */
    seen(id, turn, side) { const P = partOf(id), c = Math.cos(turn), s = Math.sin(turn); return P.to === 'front' ? c > -.2 && !(id === 'bust' && s * side < -.5) : P.to === 'back' ? c < .8 && !(-s * side < -.5) : id === 'whole' || id === 'height' || s * side < .75 || s * side > -.75 && Math.abs(c) > .6; },
    span: () => [260, 260],
    pick: id => { if (id !== bodyPart) part(id, true); },
    grab(id, verb, view, one, side) {
      const P = partOf(id), d = dna(); if (!P) return false; if (bodyPart !== id) part(id, true); keep(); grip.id = id; grip.verb = verb; grip.side = side || 1; grip.end = 0; grip.ax = axes(P, verb); for (let i = 0; i < 3; i++) grip.raw[i] = grip.ax[i] ? raw100(to100(grip.ax[i], clamp(grip.ax[i].get(d), grip.ax[i].lo, grip.ax[i].hi))) : 0;
      if (P.to !== 'side' && verb !== 'pull' && !(moved(P) && verb === 'move')) { const s = Math.sin(turnNow()); if (Math.abs(s) < .4) lookAt({ turn: P.to === 'front' ? 58 : -58 }); } return true; },
    pull(id, dx, dy) {
      const P = partOf(id); if (!P) return 0; if (grip.id !== id) ring.grab(id, 'move'); const a = grip.raw, A = grip.ax, k = .8; let far = 0;
      if (grip.verb === 'size') for (let i = 0; i < A.length; i++) a[i] += (dx - dy) * k; else { if (A[0]) a[0] += (grip.verb === 'pull' ? dx : dx * outward(P, grip.side) - (P.to !== 'side' && !A[1] ? dy : 0)) * k; if (A[1]) a[1] -= dy * k; }
      for (let i = 0; i < 3; i++) if (A[i]) { a[i] = clamp(a[i], -130, 130); far = Math.max(far, Math.abs(a[i])); } grip.end = far >= 129 ? 1 : 0; const t = performance.now(); clearTimeout(grip.late); if (t - grip.t > 80) pullNow(P); else grip.late = setTimeout(() => pullNow(P), 80); return far > 118 ? 0 : 1; },
    drop() { const P = partOf(grip.id); clearTimeout(grip.late); if (P) { pullNow(P); keep(); if (grip.end) tell(P.word + (/s$/.test(P.word) ? ': as far as they go.' : ': as far as it goes.') + (P.take ? ' For more, take another shape from the pictures.' : '')); } grip.id = null; refresh(); } };
  const T13 = Math.tanh(1.3), raw100 = n => 100 * Math.atanh(clamp(n / 100, -1, 1) * T13), n100 = v => R0(100 * Math.tanh(v / 100) / T13);      /* it gets heavier towards the end, and stands where it was when it is taken hold of again */
  function pullNow(P) { grip.t = performance.now(); const A = grip.ax, n = grip.raw.map(n100), said = A.map((a, i) => a ? amount(a, n[i]) : '').filter(Boolean).join('; '); put('b.' + P.id, P.word + ', ' + said, (r, d) => { A.forEach((a, i) => { if (a) a.set(d, of100(a, clamp(n[i], -100, 100))); }); if (P.id === 'whole') { delete d.starve1; delete d.bm16; delete d._s16; } bump(d); }, { body: true }); if (pend && grip.id) { pend.held = true; clearTimeout(pend.t); } refresh(); }   /* one pull is one step to undo, however slow the pictures come: no clock may close it while it is held */

  /* the creator's ring on the hair: the hairline is dragged over the head like a wig, a temple by itself, and how far the hair stands off. In hair.line and hair.vol (055zzz7g draws them).
     Jessie, 28 Dec 2026: "something that you can drag, kinda like a wig"; the button held and the stick pushed, up or down */
  const LINES = [['back', 24], ['fore', 13]], lineNow = () => { const h = rec().hair || {}; return [...(Array.isArray(h.line) ? h.line : [0, 0, 0, 0]), h.vol || 0]; }, setLine = (r, a) => { const h = Object.assign({}, r.hair), q = a.slice(0, 4).map(R0); if (q.some(v => v)) h.line = q; else delete h.line; if (R0(a[4])) h.vol = R0(a[4]); else delete h.vol; r.hair = h; };
  const span = () => rec().free ? 200 : 100, HD = { on: false, id: '', verb: '', a: null, was: null, one: false }, lineWord = v => v === 0 ? 'as it grew' : (Math.abs(v) < 30 ? 'a little ' : Math.abs(v) > 75 ? 'much ' : '') + (v > 0 ? 'further back' : 'lower'), pointWord = v => v === 0 ? 'as it grew' : v > 0 ? 'a point' : 'cut away', volWord = v => v === 0 ? 'as it falls' : (Math.abs(v) < 30 ? 'a little ' : Math.abs(v) > 75 ? 'much ' : '') + (v > 0 ? 'fuller' : 'flatter');
  const hairRing = {
    parts: [{ id: 'line', word: 'Hairline' }, { id: 'temL', word: 'Hairline, left temple', side: 1 }, { id: 'temR', word: 'Hairline, right temple', side: -1 }],
    screen: (id, view, out) => typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.hairAt ? MADEDRAW16.hairAt(dna(), id, view, out) : false,
    words: (id, verb) => verb === 'size' ? ['', '', 'fuller', 'flatter'] : id === 'line' ? ['no point', 'a point', 'further back', 'lower'] : ['', '', 'further back', 'lower'],
    span: (id, verb, ppm) => [ppm * .05, ppm * (verb === 'size' ? .09 : .05)],
    grab(id, verb, view, one) { keep(); HD.on = true; HD.id = id; HD.verb = verb; HD.one = !!one; HD.a = lineNow(); HD.was = lineNow(); return true; },
    pull(id, dx, dy) {   /* the edge goes with the hand: so many mm on the head are so many points of the picture */
      if (!HD.on) return 0; const c = C(), ppm = c.where().ppm || 1000, a = HD.a, m = span(), up = -dy / ppm * 1000, side = dx / ppm * 1000, put = (i, d) => { const v = clamp(a[i] + d, -m, m), hit = v !== a[i] + d; a[i] = v; return hit ? 0 : 1; }; let met = 1;
      if (HD.verb === 'size') met = put(4, up * 100 / 45); else if (id === 'line') { met = put(0, up * 100 / (a[0] + up > 0 ? 24 : 13)); if (Math.abs(side) > Math.abs(up) * .8) put(3, side * 100 / 26); } else { const i = id === 'temL' ? 1 : 2; met = put(i, up * 100 / (a[i] + up > 0 ? 22 : 11)); if (!HD.one) a[3 - i] = a[i]; }
      setLine(rec(), a); try { MADEDRAW16.slide(dna()); } catch (e) { api.err = String(e && e.message || e); } return met; },
    drop() { if (!HD.on) return; HD.on = false; const a = HD.a.map(R0), w = HD.was, words = a[4] !== w[4] ? 'Hair, ' + volWord(a[4]) : a[3] !== w[3] && Math.abs(a[3] - w[3]) > Math.abs(a[0] - w[0]) ? 'Hairline, ' + pointWord(a[3]) : HD.id === 'line' ? 'Hairline, ' + lineWord(a[0]) : 'Temples, ' + lineWord(HD.id === 'temL' ? a[1] : a[2]); setLine(rec(), w); try { MADEDRAW16.slide(dna(), true); } catch (_) {} if (a.some((v, i) => v !== w[i])) C().change(words, r => { setLine(r, a); }, { hair: true, skin: true }, { ms: 0 }); refresh(); },
    tray(host) { host.append(h('p', '', document.body.classList.contains('pad') ? 'Hold A and push the stick: the hairline goes with it, further back or lower. Sideways makes a point in the middle.' : 'Pull the ring up or down: the hairline goes with it. Sideways makes a point in the middle.')); } };
  /* No page for clothes. Jessie, 27 Dec 2026: "I don't want you to be able to pick clothing from the character creation. That's something that you have to get through
     gameplay. So you'll just get a random outfit based on like the people that you're coming from. But that's it." Who wears what: FEATURES16.outfit (055zzz7w). */

  /* ---------- the page You ---------- */
  const WALK = [['normal', 'Even'], ['confident', 'Sure of the ground'], ['graceful', 'Smooth'], ['slow', 'Slow and heavy'], ['swagger', 'Rolling, from the shoulders'], ['perky', 'Light and quick'], ['snooty', 'Head high'], ['goofy', 'Loose, all elbows'], ['stalk', 'Low and quiet, a hunter\u2019s']];
  let walkT = 0; const walking = on => { try { if (typeof CAS !== 'undefined') CAS.walk = !!on; } catch (_) {} };
  function nameRow() {
    const c = C(), o = now().opts || {}, id = 'pg16l' + (++nid), box = h('div'), H = head('Name', id), inp = h('input'); inp.type = 'text'; inp.maxLength = 32; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'words'); inp.setAttribute('aria-labelledby', id); inp.setAttribute('aria-label', 'Name'); inp.className = 'cur'; box.append(H.d, inp);
    const fam = o.familyName || ''; if (fam) box.append(h('p', '', 'The family name stays: ' + fam + '.'));
    const read = () => { try { return String(c && c.name ? c.name() || '' : o.name || ''); } catch (_) { return ''; } }, given = v => fam && v.endsWith(' ' + fam) ? v.slice(0, -fam.length - 1) : v;
    const clean = v => v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').replace(/^\s/, ''); const send = done => { let v = clean(inp.value); if (v !== inp.value) inp.value = v; v = v.trim(); if (!v) { if (done) inp.value = given(read()); return; } try { c && c.name && c.name(v); } catch (e) { api.err = String(e && e.message || e); } H.v.textContent = fam ? v + ' ' + fam : v; };
    inp.addEventListener('input', () => send(false)); inp.addEventListener('change', () => send(true)); inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); inp.blur(); } });
    const r = { el: box, input: inp, look: { near: 'body' }, focus: () => null, refresh() { if (document.activeElement !== inp) inp.value = given(read()); H.v.textContent = fam ? given(read()) + ' ' + fam : read(); }, move: () => false, press() { try { if (document.body.classList.contains('pad') && HH.handheld1202 && HH.handheld1202.keyboard) { HH.handheld1202.keyboard(inp); return true; } } catch (e) { api.err = String(e && e.message || e); } inp.focus(); inp.select(); return true; } }; return add(r);
  }
  /* a name drawn at random, and what it means (055zzz7y). Whoever plays an Original is one of them, so their own true name stands here and nowhere else. One that comes with a family keeps the family's; "Go back" is the name before */
  function dealNames() {
    const N = typeof NAMES17 !== 'undefined' ? NAMES17 : null, o = now().opts || {}, who = N && N.people(o.people || o.kin); if (!who) return;
    const sx = () => { const d = dna() || {}; return d.sex || ((d.frame ?? .5) < .5 ? 'f' : 'm'); }, S0 = now(), past = S0.names17 || (S0.names17 = []), p = h('p', '', ''), fam = o.familyName || ''; let q = S0.name17 || null;
    const word = () => { const c = C(), n = String(c && c.name ? c.name() || '' : ''); p.textContent = q && (q.first === n || q.full === n) ? N.tell(q, true) : N.about(n + (fam ? ' ' + fam : ''), true); p.style.display = p.textContent ? '' : 'none'; };
    const roll = whole => { const c = C(); if (!c || !c.name) return; past.push([c.name(), q]); if (past.length > 40) past.shift(); const was = past.slice(-12).map(x => x[0]); let n = null; for (let i = 0; i < 12; i++) { n = N.make({ people: who, sex: sx(), seed: 1 + Math.floor(Math.random() * 4e9), last: whole ? undefined : fam || '', not: N.taken(), look: N.lookOf(dna()), mother: o.mother, order: o.order, age: now().age }); if (!was.includes(whole ? n.full : n.first)) break; } q = S0.name17 = n; c.name(whole ? n.full : n.first); refresh(); word(); };
    const L = [{ word: 'Another name', f: () => roll(!fam) }]; if (!fam && who === 'castilian') L.push({ word: 'Another first name', f: () => { const c = C(), last = q && q.last || String(c.name() || '').split(' ').slice(1).join(' '); roll(false); if (last && q) { q.last = last; q.full = q.first + ' ' + last; c.name(q.full); refresh(); word(); } } });
    L.push({ word: 'The name before', f: () => { const b = past.pop(); if (!b) return; q = S0.name17 = b[1]; C().name(b[0]); refresh(); word(); } });
    const b = buttons(L); b.key = 'name.deal'; b.look = { near: 'body' }; b.el.append(p); const r0 = b.refresh; b.refresh = function () { if (r0) r0.apply(this, arguments); word(); }; word();
  }
  /* how they sound: 055zzz7s keeps and plays it */
  function voiceRows() {
    const V = typeof HEIRVOICE16 !== 'undefined' ? HEIRVOICE16 : null; if (!V) return; const of = d => V.of(d), set = k => (r, d, v) => { d.voice16 = Object.assign(of(d), { [k]: v }); }, look = { near: 'face', turn: 10 }, hear = () => { try { V.hear(dna()); } catch (_) {} };
    const deg = (lo, hi) => v => Math.abs(v) < 8 ? 'in the middle' : (Math.abs(v) < 38 ? 'a little ' : Math.abs(v) > 78 ? 'much ' : '') + (v < 0 ? lo : hi);
    slider({ key: 'v.p', label: 'Voice', less: 'deeper', more: 'higher', min: -100, max: 100, step: 10, text: deg('deeper', 'higher'), get: (r, d) => of(d).p, set: set('p'), what: {}, look });
    slider({ key: 'v.r', label: 'How you speak', less: 'slower', more: 'quicker', min: -100, max: 100, step: 10, text: deg('slower', 'quicker'), get: (r, d) => of(d).r, set: set('r'), what: {}, look });
    const L = [{ word: 'Hear it', f: () => { keep(); hear(); } }]; if (V.voices().length > 1) L.push({ word: 'Another voice', f: () => { const n = of(dna()).n + 1; put('v.n', 'Another voice', (r, d) => { d.voice16 = Object.assign(of(d), { n }); }, {}); keep(); hear(); } }); const b = buttons(L); b.look = look; b.key = 'v.hear';
  }
  function pYou() {
    const o = now().opts || {}; nameRow(); if (Array.isArray(o.names) && o.names.length > 1) buttons([{ word: 'Another name', f: () => { const c = C(), l = o.names, i = l.indexOf(c.name && c.name()); try { c.name(l[(i + 1) % l.length]); } catch (_) {} refresh(); } }]);
    else dealNames();
    voiceRows();
    cells({ key: 'walk', label: 'How you carry yourself', items: WALK.map(w => ({ v: w[0], word: w[1] })), note: false, get: (r, d) => d.walk || 'normal', set: (r, d, v) => { d.walk = v; }, what: {}, look: { near: 'body', turn: 35 }, again: true, after: () => { walking(true); clearTimeout(walkT); walkT = setTimeout(() => walking(false), 9000); } });
    if (typeof document !== 'undefined' && document.querySelector('#cre16 .three')) return;   /* the creator's own page has the last words and the two choices */
    line('end', 'People will know you by this face. Hair you can change at home.');
    buttons([{ word: 'This is me', go: true, f: () => { flush(); walking(false); const c = C(); try { c.close(true); } catch (e) { api.err = String(e && e.message || e); } } }, { word: 'Not yet', f: () => { flush(); const c = C(); try { if (c.go) c.go('face'); } catch (e) { api.err = String(e && e.message || e); } } }]);
  }

  /* ---------- the pages themselves ---------- */
  const MAKE = { skin: pSkin, hair: pHair, body: pBody, you: pYou };
  function build(id) { rows = []; ix = 0; root.textContent = ''; try { MAKE[id](); } catch (e) { api.err = id + ': ' + String(e && e.stack || e); console.warn('creator page', id, e); } refresh(); }
  function refresh() { for (const r of rows) if (r.refresh) try { r.refresh(); } catch (e) { api.err = String(e && e.message || e); } if (rows[ix] && rows[ix].enter && !pend && wait.id === null) rows[ix].enter(); }
  function flush() { const f = rows[ix] && rows[ix].flush; if (f) f(); for (const r of rows) if (r.flush && r !== rows[ix]) r.flush(); keep(); clearTimeout(wait.t); wait.id = null; }
  function show(id, el) {
    style(); const n = now(); if (!first || first.d !== (n.opts && n.opts.dna || n.dna && n.dna.uid)) { const cp = o => o ? JSON.parse(JSON.stringify(o)) : null; first = { d: n.opts && n.opts.dna || n.dna && n.dna.uid, recipe: cp(n.first && n.first.recipe || n.recipe), dna: cp(n.first && n.first.dna || n.dna) }; }
    try { if (n.base && n.base.r) { first.recipe = JSON.parse(n.base.r); first.dna = JSON.parse(n.base.d); } } catch (_) {}   /* the real page keeps the face as it came */
    root = h('div', 'pg16'); root.id = 'pg16'; root.addEventListener('keydown', () => root && root.classList.add('keys'), true); root.addEventListener('pointerdown', () => { downT = performance.now(); if (root) root.classList.remove('keys'); }, true); root.addEventListener('focusin', home, true); shownT = performance.now(); el.append(root); page = id;
    const H = el.clientHeight || innerHeight, W = el.clientWidth || innerWidth; root.classList.toggle('tall', H > 560 && W > 330); if (id === 'body') undress(true); build(id); for (const r of rows) if (r.home) r.home(); go(0, true); lookAt(rows[0] && rows[0].look);
  }
  function hide() { flush(); if (page === 'you') { walking(false); try { speechSynthesis.cancel(); } catch (_) {} } clearTimeout(walkT); if (page === 'body') undress(false); if (root) root.remove(); root = null; rows = []; page = null; }
  const HELD = { up: 1, down: 1, left: 1, right: 1 };
  /* past the first row and past the last one the hands go on to what lies there: the lights above, the row of words below */
  function edge(b) { const c = C(), n = now(), z = b === 'up' ? 'top' : n.phase === 'last' ? 'three' : 'bar'; keep(); if (c && typeof c.zone === 'function') { c.zone(z); return true; } if (n.zone) n.zone = z; return false; }
  /* and whoever comes back with the pad or the keys lands on the row they left, not on the first button of the page */
  function home(e) { if (!root || !rows[ix] || root.contains(e.relatedTarget) || performance.now() - downT < 400 || !(document.body.classList.contains('pad') || root.classList.contains('keys') || performance.now() - shownT < 60)) return false; if (rows[ix].el.contains(e.target)) return false; const f = rows[ix].focus ? rows[ix].focus() : null; e.stopPropagation(); if (f && f.focus) f.focus({ preventScroll: true }); return true; }
  let downT = -1e4, shownT = -1e4;
  function pad(b, held) {
    if (!root || !rows.length) return false; const r = rows[ix]; held = typeof held === 'number' ? held : 0;
    if (HELD[b]) { root.classList.add('keys'); if (r.move && r.move(b, held)) return true; if (b === 'up' || b === 'down') { const n = clamp(ix + (b === 'up' ? -1 : 1), 0, rows.length - 1); if (n === ix) return held ? true : edge(b); if (held && held < .3) return true; go(n); return true; } return true; }
    if (b === 'a') { lastA = performance.now(); return r.press ? r.press() !== false : keep() || true; }
    if (b === 'b') { const did = back(); if (did) { refresh(); tell('Put back'); } return did; }
    return false;
  }
  const stick = (x, y, dt) => { const r = rows[ix]; return !!(r && r.stick && r.stick(x, y, dt)); };
  function register() { const c = C(); if (!c || api.on) return !!api.on; const P = (id, word, order, more) => c.page(Object.assign({ id, word, order, show: el => show(id, el), hide, pad, stick, flush, refresh, part }, more));
    P('skin', 'Skin', 20); P('hair', 'Hair', 30, { ring: hairRing }); P('body', 'Body', 40, { ring, when: n => ((n || now()).age ?? 18) >= 18 }); P('you', 'You', 50); api.on = true; return true; }
  Object.assign(api, { HAIRCOL, DEPTH, UNDER, EYEWORD, STYLES, WALK, BODY, range, kin, genes, toneWord, hairOf, hairIs, styleIds, styleOf, refresh, flush, ring, register, at: () => ({ page, row: ix, rows, pend: pend && pend.key }) });
  try { register(); } catch (e) { api.err = String(e && e.message || e); }
  if (typeof window !== 'undefined') window.PAGES16 = api; return api;
})();
