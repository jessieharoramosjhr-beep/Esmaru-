/* =====================================================================================================================
   055zzz7i PAGES16: the pages Skin, Hair, Body, Clothes and You of the heirs' creator (CREATOR16, 055zzz7h).
   What: five pages in the creator's tray, each worked with the pad, one finger, the mouse or the keys, and none of them
   ever resets another.
   - Skin: one field, light to deep across, olive to rosy down, stepped by the D-pad or followed by the finger, with words
     beside it; then the eyes, both or each its own; freckles, sun, sun marks, moles, a scar, lines, tiredness, lips.
   - Hair: every hairstyle saved in the game, on anyone, by its photo from behind and by what it says on this island; colour
     at the roots, sun on the tips, grey, brows, beard; "Tie it back while I work".
   - Body: height, weight, muscle, shoulders, hips, arms, legs and the rest, thirteen parts, by the creator's ring and by sliders
     beside it that show the same numbers.
   - Clothes: what they put on this first morning, piece by piece, out of what the house that raised them wears.
   - You: the whole figure in the doorway, the name, how they sound (055zzz7s), how they carry themselves.
   Why, in the author's words (25 Dec 2026): "reuse the hair styles, and facial features of all models in the game,
   interchangeably. Also different skin tones and yea basically level what have up tremendously"; (24 Dec) "save any
   hairstyle, like, even if I don't end up using it, save it, because what if I wanna reuse it?"; (24 Dec) "Make sure none
   of these people look white. They're literally from the Canary Islands"; "There should be variations". Asked what matters besides the face, the author chose all of it: body shape, skin
   details, hair with brows and beards, clothes and voice.
   Rules it keeps
   - An heir of Keilan parents has the browns only (columns 6 to 13 of the tone table), every one of them and every
     undertone; two hearths go from the lighter parent to the deepest Keilan brown; settlers and people of the boats have the
     whole field. The Pale's pallor is on nobody's field, and their eyes are on nobody's list. No tone is called better and
     none is named after food.
   - Any natural colour of hair for everybody, black to blond and copper, and grey over any of them (the author's answer).
   - The clothes page never changes which people somebody dresses as: that is a choice of the story (the quest "Two Hearths").
   - No name of anybody whose hair or face is lent. No hairstyle is forbidden: it says what it means here, that is all.
   - Under 18 there is no Body page; beards come from 16. Everyone is dressed in every picture, and under 18
     from shoulder to knee.
   - Fat and muscle are where the heir begins: hunger, work and years go on changing them (BODYCOMP16, 055zzi, which this
     drives; there is no second body system here).
   Research: docs/HEIR-CREATOR.md. Skin as melanin and blood, tone divided out and multiplied in [S]; the table's numbers,
   the ranges, the words, the hair colours and the limits of the body are choices of this game [G].
   How: it adds its pages with CREATOR16.page and speaks to nothing but CREATOR16 (try, keep, back, look, say), MADE16.tone
   and, while a finger is on the field, MADEDRAW16.tone. A control being dragged is tried, never added up, and becomes one
   undo step when it rests for .6 s, when the row is left or when the page is. A hairstyle is asked for after 350 ms on its
   photo. Nothing here runs per picture; timers only while a page is open and something is being tried.
   Clothes: dna.wear16 = { top, low, over, hide, edge, beads, cloth, trim, net }, optional, read by a wrap around isw117LookOf (032),
   so the island's own cutters and cloth (GARB16, CLOTH16) dress a made heir like anybody else; what a settler wears is their
   own list of pieces (wear120, 047). Nothing is made per frame: a look is kept until the person changes.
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
    'tied-back-man': { name: 'Tied back, heavy', says: 'Pulled back from the brow with a thong. Walkers tie theirs back: ready to go up the mountain, no rank claimed.', old: 'pony' } };
  const OLDSTYLE = { 'slick-braid': 'braid', 'two-braids': 'plaits', 'pinned-braid': 'bun', 'wound-knot': 'bun', 'temple-plaits': 'long', 'tied-back': 'pony', 'loose-long': 'long', 'close-curls': 'curly', 'short-curls': 'curly', cropped: 'crop' };
  const SHORT = { 'close-curls': 1, 'short-curls': 1, cropped: 1, 'thin-crop': 1, 'thin-curls': 1, 'tied-back': 1, 'slick-braid': 1, 'pinned-braid': 1, 'wound-knot': 1 };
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
    if (Array.isArray(r.eye)) { d.eye = r.eye[0]; d.eye2 = r.eye[1] !== undefined && r.eye[1] !== r.eye[0] ? r.eye[1] : -1; }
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
#pg16.tall .shots{flex-wrap:wrap;overflow:visible}
#pg16.pg16 .shots button{--w:92px;flex:0 0 auto;width:var(--w);height:calc(var(--w)*1.25);display:block;overflow:hidden;border-radius:2px;scroll-snap-align:center;transition:transform .16s}
#pg16.tall .shots button{--w:calc((100% - 12px)/3);height:auto;aspect-ratio:.8}
body.pad #pg16.pg16 .r.at .shots .cur,#pg16.keys .r.at .shots .cur{transform:scale(1.045);z-index:1;box-shadow:0 0 0 1.5px ${INK},0 4px 18px #000a}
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
    const r = { el: box, key: o.key, look: o.look, items: o.items, B, enter() { cur(on >= 0 ? on : 0); }, home() { const b = B[on]; if (b && L.scrollWidth > L.clientWidth) L.scrollLeft = b.offsetLeft - L.offsetLeft - (L.clientWidth - b.offsetWidth) / 2; }, focus: () => B[ci], refresh() { const v = o.get(rec(), dna()); mark(o.items.findIndex(it => it.v === v)); if (!B[ci] || rows[ix] !== r) cur(on >= 0 ? on : 0); },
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
  const iris = i => pic('eye' + i, 96, 96, (g, w) => { const q = typeof EYE_COLS !== 'undefined' && EYE_COLS[i] || [.33, .2, .11], y = q[0] * .3 + q[1] * .59 + q[2] * .11, c = q.map(v => (y + (v - y) * .74) * (i > 1 ? .82 : 1)), R = rnd(77 + i * 13), m = w / 2, r1 = w * .47, r0 = w * .17;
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
    const E = EYES_OF[kin()] || EYES_OF.settler, side = { near: 'face', turn: 0 };
    cells({ key: 'eyes', label: 'Eyes', cls: 'dots', items: E.map(i => ({ v: i, word: EYEWORD[i], draw: () => iris(i) })), note: false, get: r => { const e = r.eye || [0, 0]; return eyeSide === 'right' ? e[1] ?? e[0] : e[0]; }, set: (r, d, v) => { const e = r.eye || [0, 0], a = e[0], b = e[1] ?? a; r.eye = eyeSide === 'both' ? [v, v] : eyeSide === 'left' ? [v, b] : [a, v]; }, what: { skin: false, eyes: true }, look: side });
    cells({ key: 'eyeside', label: 'Which eye', bare: true, items: [{ v: 'both', word: 'Both eyes' }, { v: 'left', word: 'Left' }, { v: 'right', word: 'Right' }], note: false, get: () => eyeSide, press: v => { eyeSide = v; refresh(); }, look: side });
    const S = (k, label, text, o) => { if (can(k)) slider(Object.assign({ key: 'skin.' + k, label, min: 0, max: 100, step: 5, text, get: r => r.skin && r.skin[k] || 0, set: skinSet(k), what: { skin: true }, look: { near: 'face', turn: 20 } }, o)); };
    S('fr', 'Freckles', someOf('none', 'a few', 'many', 'covered')); S('su', 'Sun and wind', someOf('kept indoors', 'a little', 'out every day', 'years of it'));
    S('ss', 'Sun marks', someOf('none', 'a few on the cheeks', 'cheeks, brow and hands', 'a lifetime of them'));
    S('mo', 'Moles', v => v ? v === 1 ? 'one' : ['', '', 'two', 'three', 'four', 'five', 'six'][v] : 'none', { max: 6, step: 1 });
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
  const GR = (a, i, less, more, label) => ({ k: a + i, less, more, lo: .1, hi: .9, label, get: d => Array.isArray(d[a]) && d[a].length === 10 ? d[a][i] : .5, set: (d, v) => { const q = Array.isArray(d[a]) && d[a].length === 10 ? d[a].slice() : Array(10).fill(.5); q[i] = v; d[a] = q; } });
  const BODY = [
    { id: 'height', word: 'Height', ax: [null, G1('height', 'shorter', 'taller', 0, 1, 'Height')] },
    { id: 'build', word: 'Build', ax: [GB('fat', 'baseFat', 'leaner', 'heavier', .02, .95, .35, 'Weight'), GB('fit', 'baseFit', 'softer', 'stronger', .04, .96, .4, 'Strength')] },
    { id: 'neck', word: 'Neck', ax: [GR('rf', 0, 'slimmer', 'thicker', 'Neck'), GR('rm', 0, 'softer', 'stronger', 'Strength of the neck')] },
    { id: 'shoulders', word: 'Shoulders', ax: [G1('shoulders', 'narrower', 'broader', 0, 1, 'Shoulders'), GR('rm', 1, 'softer', 'stronger', 'Strength of the shoulders')] },
    { id: 'chest', word: 'Chest', ax: [G1('chest', 'flatter', 'fuller', .1, .9, 'Chest'), GR('rm', 3, 'softer', 'stronger', 'Strength of the chest')] },
    { id: 'arms', word: 'Arms', ax: [GR('rf', 2, 'slimmer', 'fuller', 'Arms'), GR('rm', 2, 'softer', 'stronger', 'Strength of the arms')] },
    { id: 'waist', word: 'Waist', ax: [GR('rf', 5, 'narrower', 'wider', 'Waist'), GR('rm', 5, 'softer', 'stronger', 'Strength of the back')] },
    { id: 'belly', word: 'Belly', ax: [GR('rf', 4, 'flatter', 'rounder', 'Belly'), GR('rm', 4, 'softer', 'stronger', 'Strength of the belly')] },
    { id: 'hips', word: 'Hips', ax: [G1('hips', 'narrower', 'wider', .04, .96, 'Hips'), GR('rf', 6, 'slimmer', 'fuller', 'Flesh on the hips')] },
    { id: 'seat', word: 'Seat', ax: [GR('rf', 7, 'flatter', 'rounder', 'Seat'), GR('rm', 7, 'softer', 'stronger', 'Strength of the seat')] },
    { id: 'thighs', word: 'Thighs', ax: [GR('rf', 8, 'slimmer', 'fuller', 'Thighs'), GR('rm', 8, 'softer', 'stronger', 'Strength of the thighs')] },
    { id: 'calves', word: 'Calves', ax: [GR('rf', 9, 'slimmer', 'fuller', 'Calves'), GR('rm', 9, 'softer', 'stronger', 'Strength of the calves')] },
    { id: 'legs', word: 'Legs', ax: [null, G1('legs', 'shorter', 'longer', 0, 1, 'Length of the legs')] } ];
  let bodyPart = 'build'; const partOf = id => BODY.find(p => p.id === id);
  const mid = a => a.mid ?? .5, to100 = (a, v) => R0(v < mid(a) ? (v - mid(a)) / (mid(a) - a.lo) * 100 : (v - mid(a)) / (a.hi - mid(a)) * 100), of100 = (a, n) => +(n < 0 ? mid(a) + n / 100 * (mid(a) - a.lo) : mid(a) + n / 100 * (a.hi - mid(a))).toFixed(3);
  const metres = d => 1.6 + (d.height ?? .5) * .24 + (d.frame ?? .5) * .06;
  const amount = (a, n) => n === 0 ? 'in the middle' : (Math.abs(n) < 30 ? 'a little ' : Math.abs(n) > 75 ? 'much ' : '') + (n < 0 ? a.less : a.more) + ', ' + Math.abs(n);
  const bump = d => { d._v = (d._v || 1) + 1; };
  function pBody() {
    cells({ key: 'part', label: 'Part', items: BODY.map(p => ({ v: p.id, word: p.word })), note: false, get: () => bodyPart, press: v => part(v), look: { near: 'body' } });
    const P = partOf(bodyPart), W = { body: true };
    for (const a of P.ax) if (a) slider({ key: 'b.' + a.k, label: a.label, less: a.less, more: a.more, min: -100, max: 100, step: 5, text: a.k === 'height' ? n => metres(Object.assign({}, dna(), { height: of100(a, n) })).toFixed(2) + ' m, ' + amount(a, n) : n => amount(a, n), get: (r, d) => to100(a, clamp(a.get(d), a.lo, a.hi)), set: (r, d, n) => { a.set(d, of100(a, n)); bump(d); }, what: W, look: { near: 'body' } });
    buttons([{ word: P.word + ' as you came', f: () => { const o = first && first.dna; if (!o) return; keep(); const v = P.ax.map(a => a && a.get(o)); put('b.reset', P.word + ' as you came', (r, d) => { P.ax.forEach((a, i) => { if (a) a.set(d, v[i]); }); bump(d); }, W); keep(); refresh(); } }]);
    line('end', 'Bones are yours to choose. Fat and muscle are only where you begin: what you eat, carry and suffer will go on changing them.');
  }
  function part(id) { if (!partOf(id)) return; keep(); bodyPart = id; if (page === 'body' && root) { const i = ix; build('body'); go(Math.min(i, rows.length - 1), true); rows[0].enter(); } }
  /* the creator's ring on the body: outward and inward, up and down. A metre is far off here, so the pull is by hand's width, not one to one */
  const grip = { id: null, raw: [0, 0], t: 0, late: 0 };
  const ring = {
    parts: BODY.map(p => ({ id: p.id, word: p.word })),
    words(id) { const [x, y] = partOf(id).ax; return [x ? x.less : '', x ? x.more : '', y ? y.more : '', y ? y.less : '']; },
    at(id, out) { out = out || [0, 0, 0]; const d = dna(), H = metres(d), q = { height: [0, 1], build: [.13, .62], neck: [.045, .845], shoulders: [.12, .81], chest: [.1, .735], arms: [.15, .68], waist: [.09, .63], belly: [.05, .6], hips: [.1, .53], seat: [.08, .5], thighs: [.09, .4], calves: [.07, .19], legs: [.08, .28] }[id] || [0, .6]; out[0] = -q[0] * H; out[1] = q[1] * H; out[2] = id === 'seat' ? .1 : id === 'belly' ? -.1 : 0; return out; },
    grab(id) { const P = partOf(id), d = dna(); if (!P) return false; if (bodyPart !== id) part(id); keep(); grip.id = id; grip.raw[0] = P.ax[0] ? to100(P.ax[0], P.ax[0].get(d)) : 0; grip.raw[1] = P.ax[1] ? to100(P.ax[1], P.ax[1].get(d)) : 0; return true; },
    pull(id, dx, dy) { const P = partOf(id); if (!P) return 0; if (grip.id !== id) ring.grab(id); const a = grip.raw; a[0] = clamp(a[0] + dx * .8, -130, 130); a[1] = clamp(a[1] - dy * .8, -130, 130); const t = performance.now(); clearTimeout(grip.late); if (t - grip.t > 80) pullNow(P); else grip.late = setTimeout(() => pullNow(P), 80); return Math.max(P.ax[0] ? Math.abs(a[0]) : 0, P.ax[1] ? Math.abs(a[1]) : 0) > 100 ? 0 : 1; },
    drop() { const P = partOf(grip.id); clearTimeout(grip.late); if (P) { pullNow(P); keep(); } grip.id = null; refresh(); } };
  function pullNow(P) { grip.t = performance.now(); const n = grip.raw.map(v => R0(100 * Math.tanh(v / 100) / Math.tanh(1.3))); const said = P.ax.map((a, i) => a ? amount(a, n[i]) : '').filter(Boolean).join('; '); put('b.' + P.id, P.word + ', ' + said, (r, d) => { P.ax.forEach((a, i) => { if (a) a.set(d, of100(a, clamp(n[i], -100, 100))); }); bump(d); }, { body: true }); refresh(); }

  /* ---------- clothes: the first morning's, cut from what the house that raised them wears ----------
     island: hide, rush and plait (ISW117.looks' own words, 032). mixed: the red bodice or shirt with island hide over it. cloth: a
     settler's pieces (wear120, 047). boats: their people's own weave, which is not up for change here; only what goes over it. */
  const TOP = { shift: ['Shift', 'Both shoulders, down under the sash.'], wrap: ['Crossed wrap', 'Over one shoulder and wound round.'], band: ['Chest band', 'Tied behind. For heat and climbing.'], strap: ['One strap', 'A hide over one shoulder.'], bare: ['Bare chest', 'Nothing but beads above the belt.'] };
  const LOWS = { rush: ['Long, of rush', 'Beaten rush to the calf, in two lengths. It whispers when you walk.', { len: 'calf', mat: 'rush', tier: .58, fringe: .09, tatter: .07, flare: .05 }], hide: ['To the knee, of hide', 'Goatskin, cut in strips at the hem. It lets you run.', { len: 'knee', mat: 'hide', tier: .53, fringe: .08, tatter: .1, flare: .04 }],
    palm: ['Palm leaf', 'Split palm to the calf. Light, and it dries fast.', { len: 'calf', mat: 'palm', tier: .6, fringe: .12, tatter: .06, flare: .05 }], both: ['Hide over rush', 'A short hide over the long rush: warm, and nothing scratches.', { len: 'calf', mat: 'rush', tier: .6, fringe: .08, tatter: .08, flare: .05 }] };
  const OVER = { none: ['Nothing', ''], tamarco: ['Sewn goatskin', 'A long cape of hides, with the seams on show.'], shag: ['Goat\u2019s hair', 'The coat left on, to the hip. Rain runs off it.'], shawl: ['Plaited shawl', 'From one shoulder across the chest.'] };
  const HIDES = [['pale', 'pale'], ['sand', 'sand'], ['tan', 'tan'], ['brown', 'brown'], ['dark', 'dark']], BEAD = [['bone', 'Bone'], ['shell', 'Shell'], ['clay', 'Clay']];
  const RED = [['red', 'red'], ['wine', 'wine'], ['rust', 'rust'], ['bigBlue', 'blue'], ['bigBrown', 'brown']], TRIM = [['gold', 'Gold thread'], ['brass', 'Brass'], ['copper', 'Copper']];
  const base = (d, age) => { try { if (typeof isw117LookOf !== 'function') return null; const w = d.wear16; if (!w) return isw117LookOf(d, age); const q = Object.assign({}, d); delete q.wear16; return isw117LookOf(q, age); } catch (_) { return null; } };
  function house(d, age) { d = d || dna(); const R = base(d, age ?? now().age ?? 18), L = R && R.L; return !L || L.settler120 ? 'cloth' : R.mix || L.mix ? 'mixed' : R.main ? 'boats' : 'island'; }
  const topsOf = (fem, age) => fem ? age < 18 ? ['shift', 'wrap'] : ['shift', 'wrap', 'band'] : age < 18 ? ['wrap', 'strap'] : ['wrap', 'strap', 'bare'];
  /* what isw117LookOf gave, with this person's own choices laid over it. Never less than covered under 18 */
  function dress(R, w) {
    const L = Object.assign({}, R.L), fem = R.fem, young = R.age < 18, H = w.hide, E = w.edge; let sig = '';
    for (const k in w) sig += k[0] + k[k.length - 1] + w[k];
    if (R.mix || L.mix) {
      if (w.cloth) { L.red = w.cloth; if (L.skirt && !L.M) L.skirt = Object.assign({}, L.skirt, { c0: w.cloth, c3: w.cloth, c2: w.cloth === 'red' || w.cloth === 'rust' ? 'wine' : 'ink' }); if (!fem) L.belt = w.cloth; }
      if (w.trim) { L.gold = w.trim; if (L.skirt && !L.M) L.skirt = Object.assign({}, L.skirt, { c1: w.trim }); }
      if (H) for (const k of ['over', 'shawl', 'cape']) if (L[k] && !L[k].O && L[k].mat !== 'strip' && L[k].mat !== 'band') L[k] = Object.assign({}, L[k], { c0: H }); if (w.over === 'none') { delete L.shawl; delete L.cape; } if (w.net === 0) delete L.net;
    } else {
      if (w.top && TOP[w.top]) L.top = young && (w.top === 'bare' || w.top === 'band') ? 'wrap' : w.top; if (H) L.topC = H; if (E) { L.topEdge = E; L.belt = E; } if (w.beads) L.beads = w.beads;
      if (w.low && LOWS[w.low]) { const s0 = L.skirt || {}, o = L.O && L.over; L.skirt = Object.assign({ c0: H || s0.c0 || 'tan', c1: E || s0.c1 || 'brown' }, LOWS[w.low][2]); if (!o) delete L.over; if (w.low === 'both') L.over = { len: 'thigh', mat: 'hide', c0: E || 'brown', c1: 'dark', fringe: .12, tatter: .08 }; } else if (L.skirt && (H || E)) L.skirt = Object.assign({}, L.skirt, H ? { c0: H } : {}, E ? { c1: E } : {});
      if (w.over) { delete L.cape; delete L.shawl; const c0 = H || 'tan', c1 = E || 'brown';
        if (w.over === 'tamarco') L.cape = { kind: 'tamarco', len: 'knee', c0, c1, c2: 'dark', c3: 'furT', pat: 'strips', fringe: .08, tatter: .06, open: .8, seams: 6 }; if (w.over === 'shag') L.cape = { kind: 'shag', len: 'hip', c0: 'furT', c1: c0, c2: 'dark', c3: 'furD', fringe: .15, tatter: .06, open: .9 }; if (w.over === 'shawl') L.shawl = { len: .36, mat: 'plait', c0, c1, c2: 'soot', pat: 'zig', fringe: .13 }; }
    }
    return Object.assign({}, R, { L, key: R.key + ':w' + sig });
  }
  if (typeof isw117LookOf === 'function') { const kept = new WeakMap(); isw117LookOf = (old => function (dn, age) {
    const w = dn && dn.wear16; if (!w || typeof S !== 'undefined' && S.made16 === false) return old.apply(this, arguments); const k = (dn._v || 0) * 1000 + (age ?? 30), c = kept.get(dn); if (c && c.k === k && c.w === w && c.m === dn.mix118 && c.i === dn.islandBorn115 && c.n === dn.main118 && c.o === dn.iswOff120 && c.t === dn.wear120) return c.R;
    let R = old.apply(this, arguments); try { if (R && R.L && !R.kid && !R.L.settler120 && !R.main) R = dress(R, w); } catch (e) { api.err = 'wear: ' + String(e && e.message || e); } kept.set(dn, { k, w, R, m: dn.mix118, i: dn.islandBorn115, n: dn.main118, o: dn.iswOff120, t: dn.wear120 }); return R; })(isw117LookOf); }
  const setWear = q => (r, d, v) => { d.wear16 = Object.assign({}, d.wear16, q(v)); bump(d); };
  const swc = k => (typeof ISW117_C !== 'undefined' && ISW117_C[k] || [.5, .36, .24]).map(v => clamp(v, 0, 1) * 255);
  /* a scrap of the stuff itself: hide with its grain, or woven cloth with its threads */
  const scrap = (c, kind, key) => pic('scrap' + kind + key, 108, 108, (g, w) => { const R = rnd(kind === 'hide' ? 31 : 57); g.fillStyle = css(...c); g.fillRect(0, 0, w, w);
    if (kind === 'hide') { for (let n = 0; n < 900; n++) { const x = R() * w, y = R() * w, q = R(); g.fillStyle = q < .5 ? 'rgba(20,12,6,' + (R() * .16).toFixed(2) + ')' : 'rgba(255,236,205,' + (R() * .13).toFixed(2) + ')'; g.beginPath(); g.ellipse(x, y, .6 + R() * 3.4, .5 + R() * 1.4, R() * 3.1, 0, 7); g.fill(); } g.strokeStyle = 'rgba(18,10,5,.34)'; for (let n = 0; n < 7; n++) { g.lineWidth = .5 + R(); g.beginPath(); let x = R() * w, y = R() * w; g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (R() - .5) * 34; y += (R() - .3) * 20; g.lineTo(x, y); } g.stroke(); } }
    else for (let y = 0; y < w; y += 2) for (let x = 0; x < w; x += 2) { const o = (x >> 1) + (y >> 1) & 1, q = R(); g.fillStyle = o ? 'rgba(255,245,225,' + (.03 + q * .1).toFixed(2) + ')' : 'rgba(12,8,5,' + (.06 + q * .16).toFixed(2) + ')'; g.fillRect(x, y, 2, 2); }
    const S0 = g.createLinearGradient(0, 0, w, w); S0.addColorStop(0, 'rgba(255,240,215,.16)'); S0.addColorStop(.5, 'rgba(0,0,0,0)'); S0.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = S0; g.fillRect(0, 0, w, w); });
  /* a settler's pieces */
  const CLOTHS = { f: { outer: [['gown', 'Gown'], ['kirtle', 'Kirtle'], ['dress', 'Dress']], head: [['none', 'Bare head'], ['veil', 'Veil'], ['coif', 'Coif'], ['straw', 'Straw hat']], over: [['none', 'Nothing'], ['apron', 'Apron'], ['cloak', 'Cloak']] },
    m: { outer: [['tunic', 'Tunic'], ['vest', 'Shirt and vest'], ['shirt', 'Shirt alone']], head: [['none', 'Bare head'], ['cap', 'Cap'], ['hood', 'Hood'], ['straw', 'Straw hat']], over: [['none', 'Nothing'], ['cloak', 'Cloak']] } };
  const PLATE = () => { const q = typeof WD !== 'undefined' ? WD : {}; return [[q.saya ?? 3, 'madder red'], [q.tawny ?? 5, 'tawny'], [q.capR ?? 3, 'russet'], [q.gownG ?? 9, 'olive green'], [q.cotte ?? 6, 'grey blue'], [q.kirtle ?? 6, 'dark blue'], [q.gownE ?? 11, 'grey'], [q.doublet ?? 10, 'dark brown'], [1, 'undyed']]; };
  const itemsOf = d => { if (Array.isArray(d.wear120)) return d.wear120; try { return wrFromOut(d); } catch (_) { return []; } }, onOf = (d, s) => itemsOf(d).find(x => x.s === s && x.on);
  function piece(slot, make) { return (r, d, v) => { const I = itemsOf(d).map(x => Object.assign({}, x)), old = I.find(x => x.s === slot), q = make(v, old, d), J = I.filter(x => x.s !== slot && !(slot === 'over' && (x.s === 'apron' || x.s === 'cloak'))); if (slot === 'over' && q) q.s = v; if (q) J.push(Object.assign({ on: true, m: 'wool' }, q)); d.wear120 = J; if (!d.wear120Nat) d.wear120Nat = 'castilian'; try { wrApply(d); } catch (e) { api.err = String(e && e.message || e); bump(d); } }; }
  function pClothes() {
    const d = dna(), age = now().age ?? 18, H = house(d, age), body = { near: 'body', turn: 20 }, W = { dress: true }, R = base(d, age), L0 = R && R.L || {}, w = k => (r, q) => q.wear16 && q.wear16[k], fem = (d.frame ?? .5) < .5, list = o => Object.keys(o).map(k => ({ v: k, word: o[k][0], say: o[k][1] })), dots = (A, kind) => A.map(q => ({ v: q[0], word: q[1], draw: () => scrap(swc(q[0]), kind, q[0]) }));
    if (H === 'island') {
      cells({ key: 'w.top', label: 'Above', items: topsOf(fem, age).map(k => ({ v: k, word: TOP[k][0], say: TOP[k][1] })), get: (r, q) => w('top')(r, q) || L0.top, set: setWear(v => ({ top: v })), what: W, look: body });
      cells({ key: 'w.low', label: 'Below', items: list(LOWS), get: (r, q) => w('low')(r, q) || (L0.over && !L0.O ? 'both' : L0.skirt && (L0.skirt.mat === 'hide' ? 'hide' : L0.skirt.mat === 'palm' ? 'palm' : 'rush')), set: setWear(v => ({ low: v })), what: W, look: body });
      cells({ key: 'w.over', label: 'Over the shoulders', items: list(OVER), get: (r, q) => w('over')(r, q) || (L0.shawl ? 'shawl' : L0.cape ? L0.cape.kind === 'shag' ? 'shag' : 'tamarco' : 'none'), set: setWear(v => ({ over: v })), what: W, look: { near: 'body', turn: 140 } });
      cells({ key: 'w.hide', label: 'The hide', cls: 'dots small', items: dots(HIDES, 'hide'), note: false, get: (r, q) => w('hide')(r, q) || L0.topC || L0.skirt && L0.skirt.c0, set: setWear(v => ({ hide: v })), what: W, look: body });
      cells({ key: 'w.edge', label: 'Sash and edges', cls: 'dots small', items: dots([['ink', 'nearly black'], ['dark', 'dark brown'], ['brown', 'brown'], ['tan', 'tan'], ['ochre', 'red ochre']], 'hide'), note: false, get: (r, q) => w('edge')(r, q) || L0.belt, set: setWear(v => ({ edge: v })), what: W, look: body });
      cells({ key: 'w.beads', label: 'Beads', items: BEAD.map(q => ({ v: q[0], word: q[1] })), note: false, get: (r, q) => w('beads')(r, q) || L0.beads, set: setWear(v => ({ beads: v })), what: W, look: { near: 'face', turn: 10 } });
    } else if (H === 'mixed') {
      cells({ key: 'w.cloth', label: fem ? 'Bodice and skirt' : 'Vest and sash', cls: 'dots small', items: dots(RED, 'weave'), note: false, get: (r, q) => w('cloth')(r, q) || L0.red, set: setWear(v => ({ cloth: v })), what: W, look: body });
      cells({ key: 'w.trim', label: 'Trim', items: TRIM.map(q => ({ v: q[0], word: q[1] })), note: false, get: (r, q) => w('trim')(r, q) || L0.gold, set: setWear(v => ({ trim: v })), what: W, look: body });
      if (L0.shawl || L0.cape) cells({ key: 'w.over', label: 'Over the shoulders', items: [{ v: 'hide', word: 'Goat hide', say: 'Torn at the hem. It was somebody\u2019s before it was yours.' }, { v: 'none', word: 'Nothing', say: '' }], get: (r, q) => w('over')(r, q) === 'none' ? 'none' : 'hide', set: setWear(v => ({ over: v })), what: W, look: { near: 'body', turn: 140 } });
      if (L0.over || L0.shawl || L0.cape) cells({ key: 'w.hide', label: 'The hide', cls: 'dots small', items: dots([['hideT', 'pale tan']].concat(HIDES.slice(1)), 'hide'), note: false, get: (r, q) => w('hide')(r, q) || (L0.over || L0.shawl || L0.cape).c0, set: setWear(v => ({ hide: v })), what: W, look: body });
      if (L0.net) cells({ key: 'w.net', label: 'Knotted net over the skirt', items: [{ v: 1, word: 'Yes' }, { v: 0, word: 'No' }], note: false, get: (r, q) => q.wear16 && q.wear16.net === 0 ? 0 : 1, set: setWear(v => ({ net: v })), what: W, look: body });
    } else if (H === 'cloth') {
      const K = CLOTHS[fem ? 'f' : 'm'], P0 = PLATE();
      cells({ key: 'w.outer', label: 'What you wear', items: K.outer.map(q => ({ v: q[0], word: q[1] })), note: false, get: (r, q) => { const o = onOf(q, 'outer'), f = onOf(q, 'fit'); return o ? o.t : f ? 'vest' : fem ? 'gown' : 'shirt'; }, set: piece('outer', (v, o) => v === 'shirt' ? null : { s: 'outer', n: K.outer.find(q => q[0] === v)[1], t: v, c: o ? o.c : P0[0][0] }), what: W, look: body });
      cells({ key: 'w.dye', label: 'Its colour', cls: 'dots small', items: P0.map(q => ({ v: q[0], word: q[1], draw: () => scrap((typeof DYES !== 'undefined' && DYES[q[0]] || [.6, .3, .2]).map(v => v * 255), 'weave', 'd' + q[0]) })), note: false, get: (r, q) => { const o = onOf(q, 'outer'); return o ? o.c : -1; }, set: piece('outer', (v, o) => Object.assign({ s: 'outer', n: fem ? 'Gown' : 'Tunic', t: fem ? 'gown' : 'tunic' }, o, { on: true, c: v })), what: W, look: body });
      cells({ key: 'w.head', label: 'On the head', items: K.head.map(q => ({ v: q[0], word: q[1] })), note: false, get: (r, q) => { const o = onOf(q, 'head'); return o ? o.t : 'none'; }, set: piece('head', (v, o) => v === 'none' ? null : { s: 'head', n: K.head.find(q => q[0] === v)[1], m: v === 'straw' ? 'straw' : 'cloth', t: v, c: v === 'straw' ? 5 : v === 'veil' || v === 'coif' ? (typeof WD !== 'undefined' ? WD.toca : 14) : (typeof WD !== 'undefined' ? WD.capR : 3) }), what: W, look: { near: 'head', turn: 20 } });
      cells({ key: 'w.overs', label: 'Over it', items: K.over.map(q => ({ v: q[0], word: q[1] })), note: false, get: (r, q) => onOf(q, 'apron') ? 'apron' : onOf(q, 'cloak') ? 'cloak' : 'none', set: piece('over', v => v === 'none' ? null : { n: v === 'apron' ? 'Apron' : 'Wool cloak', m: v === 'apron' ? 'linen' : 'fulled wool', c: v === 'apron' ? 1 : 2 }), what: W, look: body });
    } else {
      let parts = []; try { parts = wrIswParts(d, age); } catch (_) {} const NAME = { over: 'Wrapper', cape: 'Cape', shawl: 'Shawl', beads: 'Beads', headwrap: 'Head-wrap', belt: 'Belt', pouch: 'Pouch', net: 'Fringed net' };
      line('end', 'Your people\u2019s own weave. Nobody here can make it, so it is worn with care.');
      for (const k of parts) cells({ key: 'w.' + k, label: NAME[k] || k, items: [{ v: 1, word: 'Worn' }, { v: 0, word: 'Left at home' }], note: false, get: (r, q) => q.iswOff120 && q.iswOff120[k] ? 0 : 1, set: (r, q, v) => { q.iswOff120 = Object.assign({}, q.iswOff120, { [k]: !v }); bump(q); }, what: W, look: body });
    }
    const o = first && first.dna; if (o && rows.length) buttons([{ word: 'As you came', f: () => { keep(); put('w.reset', 'Clothes as you came', (r, q) => { for (const k of ['wear16', 'wear120', 'wear120Nat', 'iswOff120', 'out']) { if (o[k] === undefined) delete q[k]; else q[k] = JSON.parse(JSON.stringify(o[k])); } bump(q); }, W); keep(); refresh(); } }]);
    line('end', 'Only for this first morning. Everything else is in the chest at home.');
  }
  /* a first outfit for a face the game makes: the same rows, thrown by their number */
  api.wear = function (d, age) { try { const H = house(d, age ?? 18), R = rnd((Number(d.uid) | 0) * 7 + 3), pk = a => a[Math.floor(R() * a.length) % a.length], fem = (d.frame ?? .5) < .5; if (H === 'island') d.wear16 = { top: pk(topsOf(fem, age ?? 18).slice(0, 2)), low: pk(Object.keys(LOWS)), over: pk(['none', 'tamarco', 'shag', 'shawl']), hide: pk(HIDES)[0], edge: pk(['dark', 'ink', 'brown', 'ochre']), beads: pk(BEAD)[0] }; else if (H === 'mixed') d.wear16 = { cloth: pk(RED)[0], trim: pk(TRIM)[0], hide: pk(['hideT', 'sand', 'tan']) }; bump(d); } catch (e) { api.err = String(e && e.message || e); } return d; };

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
  /* a name drawn at random, and what it means (055zzz7y). One that comes with a family keeps the family's; "Go back" is the name before */
  function dealNames() {
    const N = typeof NAMES17 !== 'undefined' ? NAMES17 : null, o = now().opts || {}, who = N && N.people(o.people || o.kin); if (!who) return;
    const sx = () => { const d = dna() || {}; return d.sex || ((d.frame ?? .5) < .5 ? 'f' : 'm'); }, S0 = now(), past = S0.names17 || (S0.names17 = []), p = h('p', '', ''), fam = o.familyName || ''; let q = S0.name17 || null;
    const word = () => { const c = C(), n = String(c && c.name ? c.name() || '' : ''); p.textContent = q && (q.first === n || q.full === n) ? N.tell(q) : N.about(n + (fam ? ' ' + fam : '')); p.style.display = p.textContent ? '' : 'none'; };
    const roll = whole => { const c = C(); if (!c || !c.name) return; past.push([c.name(), q]); if (past.length > 40) past.shift(); const was = past.slice(-12).map(x => x[0]); let n = null; for (let i = 0; i < 12; i++) { n = N.make({ people: who, sex: sx(), seed: 1 + Math.floor(Math.random() * 4e9), last: whole ? undefined : fam || '', not: N.taken(), look: N.lookOf(dna()), mother: o.mother, order: o.order, age: now().age }); if (!was.includes(whole ? n.full : n.first)) break; } q = S0.name17 = n; c.name(whole ? n.full : n.first); refresh(); word(); };
    const L = [{ word: 'Another name', f: () => roll(!fam) }]; if (!fam) L.push({ word: 'Another first name', f: () => { const c = C(), last = q && q.last || String(c.name() || '').split(' ').slice(1).join(' '); roll(false); if (last && q) { q.last = last; q.full = q.first + ' ' + last; c.name(q.full); refresh(); word(); } } });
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
  const MAKE = { skin: pSkin, hair: pHair, body: pBody, clothes: pClothes, you: pYou };
  function build(id) { rows = []; ix = 0; root.textContent = ''; try { MAKE[id](); } catch (e) { api.err = id + ': ' + String(e && e.stack || e); console.warn('creator page', id, e); } refresh(); }
  function refresh() { for (const r of rows) if (r.refresh) try { r.refresh(); } catch (e) { api.err = String(e && e.message || e); } if (rows[ix] && rows[ix].enter && !pend && wait.id === null) rows[ix].enter(); }
  function flush() { const f = rows[ix] && rows[ix].flush; if (f) f(); for (const r of rows) if (r.flush && r !== rows[ix]) r.flush(); keep(); clearTimeout(wait.t); wait.id = null; }
  function show(id, el) {
    style(); const n = now(); if (!first || first.d !== (n.opts && n.opts.dna || n.dna && n.dna.uid)) { const cp = o => o ? JSON.parse(JSON.stringify(o)) : null; first = { d: n.opts && n.opts.dna || n.dna && n.dna.uid, recipe: cp(n.first && n.first.recipe || n.recipe), dna: cp(n.first && n.first.dna || n.dna) }; }
    try { if (n.base && n.base.r) { first.recipe = JSON.parse(n.base.r); first.dna = JSON.parse(n.base.d); } } catch (_) {}   /* the real page keeps the face as it came */
    root = h('div', 'pg16'); root.id = 'pg16'; root.addEventListener('keydown', () => root && root.classList.add('keys'), true); root.addEventListener('pointerdown', () => { downT = performance.now(); if (root) root.classList.remove('keys'); }, true); root.addEventListener('focusin', home, true); shownT = performance.now(); el.append(root); page = id;
    const H = el.clientHeight || innerHeight, W = el.clientWidth || innerWidth; root.classList.toggle('tall', H > 560 && W > 330); build(id); for (const r of rows) if (r.home) r.home(); go(0, true); lookAt(rows[0] && rows[0].look);
  }
  function hide() { flush(); if (page === 'you') { walking(false); try { speechSynthesis.cancel(); } catch (_) {} } clearTimeout(walkT); if (root) root.remove(); root = null; rows = []; page = null; }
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
    P('skin', 'Skin', 20); P('hair', 'Hair', 30); P('body', 'Body', 40, { ring, when: n => ((n || now()).age ?? 18) >= 18 }); P('clothes', 'Clothes', 45); P('you', 'You', 50); api.on = true; return true; }
  Object.assign(api, { house, dress, HAIRCOL, STYLES, WALK, BODY, range, kin, genes, toneWord, hairOf, hairIs, styleIds, styleOf, refresh, flush, ring, register, at: () => ({ page, row: ix, rows, pend: pend && pend.key }) });
  try { register(); } catch (e) { api.err = String(e && e.message || e); }
  if (typeof window !== 'undefined') window.PAGES16 = api; return api;
})();
