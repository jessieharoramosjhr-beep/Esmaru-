/* COLOURS16: any natural colour for skin, eyes and hair in the character customization.
   What: more swatches to pick from, and under each colour three sliders to go on from there: lighter or darker, its hue (golden to rosy skin; brown to blue eyes; ash to
   red hair) and how strong it is. Each eye can have its own. The skins of the models with today's realism lie
   on the same scale (Mateo is Bronze, Gil and Inés Almond, Asha Wren Umber), and Aulinai's cool pale one is a swatch of its own; a recipe may name any of them (api.FROM).
   Why: Jessie, 28 Dec 2026: "You should also be able to pick out skin color, eye color, hair color, all of that."
   How: skin had a colour of its own already (skinRGB). Eyes and hair were numbers of a short list that a dozen places read. So a colour that is not in the list is written
   in its place as text ("#5a3b22"), and the two lists know how to read that. Their length does not change: other code finds the Pale Ones' eyes at the end of the list.
   Children take an eye or a hair colour from a parent as before, whatever it is. Grey still comes with the years.
   Saves: dn.eye, dn.eye2 and dn.hair.col may be text. Old saves have numbers and read as before. A face code carries the colours at its end.
   Cost: a colour in the list costs what it did; one written as text is read once and kept. Nothing per frame. Owner claude1. */
const COLOURS16 = (() => {
  const api = {}, clamp = (v, a, b) => v < a ? a : v > b ? b : v, two = v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0');
  const hex = c => '#' + two(c[0]) + two(c[1]) + two(c[2]), KEEP = new Map(), IS = /^#[0-9a-f]{6}$/i;
  const read = s => { let c = KEEP.get(s); if (!c) { if (KEEP.size > 400) KEEP.clear(); KEEP.set(s, c = [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16) / 255)); } return c; };
  api.hex = hex; api.read = read;
  /* the two lists read a colour written as text: only a name they do not have comes here */
  for (const L of [EYE_COLS, HAIR_COLS]) Object.setPrototypeOf(L, new Proxy(Array.prototype, { get: (t, k, self) => typeof k === 'string' && k.length === 7 && IS.test(k) ? read(k) : Reflect.get(t, k, self) }));
  const toH = c => { const M = Math.max(...c), m = Math.min(...c), d = M - m; let h = 0; if (d > 1e-6) h = M === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; return [h * 60, M ? d / M : 0, M]; };
  const toC = ([h, s, v]) => { const f = n => { const k = (n + h / 60 + 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
  api.toH = toH; api.toC = toC;
  /* skins: from the fairest to the darkest, with a golden and a rosy one at each step */
  const of = (r, g, b) => [r / 255, g / 255, b / 255];
  api.SKIN = [[1, .88, .8], [.98, .85, .77], [.98, .83, .72], [.96, .80, .70], [.95, .77, .63], [.92, .74, .62], [.89, .69, .53], [.85, .66, .53], [.81, .61, .46], [.77, .56, .43], [.72, .52, .37], [.67, .47, .35], [.62, .43, .31], [.57, .39, .29], [.52, .35, .25], [.47, .31, .23], [.42, .28, .2], [.37, .245, .18], [.32, .21, .16], [.26, .17, .13], [.21, .14, .1], [.16, .11, .08], [.73, .682, .643]];
  api.SKIN_N = ['Porcelain', 'Fair, rosy', 'Fair', 'Light, rosy', 'Light', 'Beige', 'Sand', 'Honey, rosy', 'Honey', 'Amber', 'Tan', 'Almond', 'Bronze', 'Chestnut', 'Brown', 'Umber', 'Deep brown', 'Mahogany', 'Dark', 'Very dark', 'Deepest', 'Ebony', 'Cool and pale'];
  /* each model's own skin, as it is painted (tools/people/cast) */
  api.FROM = { lisuna: of(152, 103, 72), mateo: of(156, 109, 78), gil: of(172, 122, 90), aulinai: of(186, 174, 164), ines: of(168, 119, 88), arkaitz: of(176, 128, 100), battista: of(157, 112, 79), diego: of(165, 112, 83), samuel: of(168, 128, 97), raider: of(166, 116, 84), avela: of(118, 77, 49), 'fray-tomas': of(190, 142, 112), 'ralena-young': of(133, 89, 59), 'mira-vale': of(137, 93, 62), 'ralena-sister': of(140, 95, 63), 'sisters-husband': of(100, 64, 42), 'asha-wren': of(123, 81, 52), 'dara-wren': of(115, 74, 47), 'ivo-reed': of(104, 66, 43), 'oren-clay': of(119, 80, 52), 'soren-moss': of(127, 84, 54), 'toma-fen': of(126, 87, 61), 'willa-reed': of(119, 77, 48) };
  api.EYE = [[.12, .09, .07], [.2, .13, .08], [.33, .2, .11], [.42, .26, .13], [.45, .33, .15], [.55, .40, .18], [.68, .5, .18], [.47, .45, .22], [.3, .5, .25], [.36, .5, .36], [.42, .56, .5], [.4, .55, .62], [.3, .5, .75], [.22, .38, .62], [.55, .68, .8], [.5, .56, .6], [.36, .4, .44]];
  api.EYE_N = ['Black-brown', 'Dark brown', 'Brown', 'Chestnut', 'Hazel', 'Light hazel', 'Amber', 'Olive', 'Green', 'Sea green', 'Grey-green', 'Blue-grey', 'Blue', 'Deep blue', 'Pale blue', 'Grey', 'Slate'];
  api.HAIR = [[.05, .045, .045], [.11, .08, .06], [.17, .115, .08], [.23, .15, .09], [.29, .19, .11], [.35, .23, .13], [.44, .29, .165], [.54, .35, .2], [.61, .45, .28], [.69, .48, .25], [.76, .60, .37], [.85, .7, .42], [.94, .86, .64], [.33, .13, .08], [.45, .17, .09], [.56, .23, .12], [.66, .29, .14], [.75, .35, .17], [.36, .35, .34], [.62, .62, .62], [.78, .77, .75], [.92, .92, .9]];
  api.HAIR_N = ['Blue-black', 'Black', 'Black-brown', 'Dark brown', 'Chestnut', 'Brown', 'Warm brown', 'Light brown', 'Ash blonde', 'Dark blonde', 'Honey blonde', 'Blonde', 'Flaxen', 'Dark auburn', 'Copper brown', 'Auburn', 'Copper', 'Ginger', 'Iron grey', 'Grey', 'Silver', 'White'];
  const near = (L, c, e = .0012) => { let b = -1, d = e; for (let i = 0; i < L.length; i++) { const q = (L[i][0] - c[0]) ** 2 + (L[i][1] - c[1]) ** 2 + (L[i][2] - c[2]) ** 2; if (q < d) { d = q; b = i; } } return b; };
  /* where each colour lives. hue: what the slider goes through, in degrees; deep: how strong and how light it may get and still be somebody's */
  const PART = {
    skin: { word: 'Skin', L: api.SKIN, N: api.SKIN_N, get: d => d.skinRGB || skinCol(Object.assign({}, d, { skinWarm: .5 })), set: (d, c) => { d.skinRGB = c.map(v => +v.toFixed(4)); let b = 0, q = 9; SKIN_RAMP.forEach((s, i) => { const e = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2; if (e < q) { q = e; b = i; } }); d.skin = b / (SKIN_RAMP.length - 1); d.look1125 = 'own'; }, hue: [8, 36], sat: [.12, .66], val: [.16, 1], says: ['Skin: darker or lighter', 'Skin: rosy or golden', 'Skin: how much colour'] },
    eye: { word: 'Eye colour', L: api.EYE, N: api.EYE_N, get: d => EYE_COLS[d.eye] || EYE_COLS[0], set: (d, c) => { d.eye = hex(c); }, hue: [16, 225], sat: [.04, .8], val: [.08, .9], says: ['Eyes: darker or lighter', 'Eyes: brown, green, blue', 'Eyes: how much colour'] },
    eye2: { word: 'Other eye', L: api.EYE, N: api.EYE_N, get: d => EYE_COLS[(d.eye2 ?? -1) === -1 ? d.eye : d.eye2] || EYE_COLS[0], set: (d, c) => { d.eye2 = hex(c); } },
    hair: { word: 'Hair colour', L: api.HAIR, N: api.HAIR_N, get: d => HAIR_COLS[d.hair.col] || HAIR_COLS[2], set: (d, c) => { d.hair.col = hex(c); }, hue: [8, 46], sat: [0, .85], val: [.04, .96], says: ['Hair: darker or lighter', 'Hair: red or gold', 'Hair: how much colour'] } };
  api.PART = PART; api.get = (d, k) => PART[k].get(d); api.set = (d, k, c) => PART[k].set(d, typeof c === 'string' ? read(c) : c);
  /* the sliders think in hue, strength and light. A grey has no hue: the one last set is kept beside the draft, so it is there again when colour comes back */
  const mem = { d: null, H: {} };
  const HSV = (d, k) => { if (mem.d !== d.uid) { mem.d = d.uid; mem.H = {}; } const c = PART[k].get(d), m = mem.H[k]; if (m && Math.abs(m.c[0] - c[0]) + Math.abs(m.c[1] - c[1]) + Math.abs(m.c[2] - c[2]) < .012) return m; const h = toH(c); return mem.H[k] = { c: c.slice(), h: h[0] > 300 ? 0 : h[0], s: h[1], v: h[2] }; };
  const sliders = (k, reg) => { const p = PART[k], ax = [['v', 'val'], ['h', 'hue'], ['s', 'sat']]; return ax.map(([a, r], i) => rV(p.says[i], () => clamp((HSV(CAS.draft, k)[a] - p[r][0]) / (p[r][1] - p[r][0]), 0, 1), v => { const d = CAS.draft, m = HSV(d, k); m[a] = p[r][0] + v * (p[r][1] - p[r][0]); const c = toC([m.h, m.s, m.v]); p.set(d, c); m.c = p.get(d).slice(); }, reg)); };
  const swatches = (k, reg) => { const p = PART[k]; return Object.assign(rW(p.word, p.L, p.N, () => near(p.L, p.get(CAS.draft)), i => { p.set(CAS.draft, p.L[i]); mem.H[k] = null; }, reg), { col16: k }); };
  const _rows = casRows; casRows = function (tab) {
    const Rw = _rows.apply(this, arguments); if (!CAS.on || !['skin', 'eyes', 'hair', 'quick'].includes(tab)) return Rw;
    try {
      const put = (at, ...r) => { if (at >= 0) Rw.splice(at, 1, ...r); };
      if (tab === 'skin') { if (CAS.opts.limited) return Rw; put(Rw.findIndex(r => r.k === 'skin'), swatches('skin', 'face'), ...sliders('skin', 'face')); }
      else if (tab === 'eyes') { put(Rw.findIndex(r => r.l === 'Eye colour'), swatches('eye', 'eyes'), ...sliders('eye', 'eyes'));
        put(Rw.findIndex(r => r.l === 'Other eye'), rC('Eyes alike', [[1, 'Both the same'], [0, 'Each its own']], () => (CAS.draft.eye2 ?? -1) === -1 ? 1 : 0, v => { const d = CAS.draft; if (v) d.eye2 = -1; else d.eye2 = hex(PART.eye.get(d)); }, 'eyes'), ...((CAS.draft.eye2 ?? -1) === -1 ? [] : [swatches('eye2', 'eyes')])); }
      else if (tab === 'hair') put(Rw.findIndex(r => r.l === 'Hair colour'), swatches('hair', 'hair'), ...sliders('hair', 'hair'));
      else { if (!CAS.opts.limited) put(Rw.findIndex(r => r.l === 'Skin' && r.t === 'w'), swatches('skin', 'quick')); put(Rw.findIndex(r => r.l === 'Hair colour'), swatches('hair', 'quick')); put(Rw.findIndex(r => r.l === 'Eyes' && r.t === 'w'), swatches('eye', 'quick')); }
    } catch (e) { console.warn('colours', e); }
    return Rw;
  };
  /* a slider moves its swatch as well: the row above is drawn again */
  const _change = cbChange; cbChange = function (i) { const r = _change.apply(this, arguments); try { for (let j = Math.max(0, i - 4); j < CBT.rows.length && j < i + 5; j++) if (j !== i && (CBT.rows[j].col16 || CBT.rows[i].col16) && CBT.rows[j].virt | !!CBT.rows[j].col16) cbRefresh(j); } catch (_) {} return r; };
  /* a face code has one sign for an eye and one for hair: the nearest of the list goes there, the colour itself at the end */
  const idx = (L, v) => typeof v === 'string' && IS.test(v) ? Math.max(0, near(L, read(v), 9)) : v;
  const _fc = faceCode; faceCode = function (d) { const t = Object.assign({}, d, { eye: idx(EYE_COLS, d.eye), eye2: idx(EYE_COLS, d.eye2), hair: d.hair ? Object.assign({}, d.hair, { col: idx(HAIR_COLS, d.hair.col) }) : d.hair }); let s = _fc.call(this, t); for (const [k, v] of [['e', d.eye], ['o', d.eye2], ['h', d.hair && d.hair.col]]) if (typeof v === 'string' && IS.test(v)) s += '~' + k + v.slice(1); return s; };
  const _rf = readFaceCode; readFaceCode = function (d, code) { const [a, ...more] = String(code || '').trim().split('~'); if (!_rf.call(this, d, a)) return false; for (const m of more) { const v = '#' + m.slice(1).toLowerCase(); if (!IS.test(v)) continue; if (m[0] === 'e') d.eye = v; else if (m[0] === 'o') d.eye2 = v; else if (m[0] === 'h' && d.hair) d.hair.col = v; } return true; };
  return api;
})();
try { window.COLOURS16 = COLOURS16; } catch (_) {}
