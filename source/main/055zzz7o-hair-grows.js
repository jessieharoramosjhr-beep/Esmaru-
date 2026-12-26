/* =====================================================================================================================
   055zzz7o HAIRGROW16: the hair of Mateo's head grows with the days, and what he does with it is seen.
   What:
     - Growth. One day here stands for about eleven, so his hair grows 4.6 mm a game day (some 12 mm a month of the real year), awake, asleep or away.
       He steps ashore with fifteen centimetres (dark-waves). In five days it is over his collar, in a month of the game on his shoulders.
     - Lengths. Six cuts were grown on his own head, each at its longest (tools/hair/styles): shorn, a crop, short waves, the dark waves he lands with, collar, shoulders;
       and long hair tied back. Any day between two of them is the longer one with every lock taken to that day's length (STRAND16.set(name, f)).
     - One texture, his own: a loose wave that needs nine centimetres for a full turn. So short hair on him looks straight, bends at three to five centimetres,
       and is wavy past that, never in ringlets (Jessie: "tone it down make it wavy"); long, its own weight draws it out near the root.
     - What the hair does to the head under it: each length throws its own shade on the skin, and the shorn head has a skin of its own, single stubs with skin between them.
     - Dry ends break. Past the collar it needs care: salt and sun unmended slow it to a third. Washed in sweet water and combed with oil it goes on growing.
     - Cutting only ever makes it shorter, as with the beard (055zzz7n). What he does about it, at the water, with Gil's shears and with butter, is 055zzz7p.
   Why: Jessie, 25 Dec 2026: "Look at red dead 2 beard growing system and try to do something like that", "do these hairstyles for Mateo as well, do the ones in the
     other photos I sent, that way there's a hair growth system in the game", "Use the research on Castilian hair, and his hair texture to build this", and "If it's
     short though most curly hair will just look straight keep that in mind".
   What is taken from Red Dead Redemption 2 (guides to it, seen in search): hair and beard grow by themselves over the days, each further length slower to come than the
     last; one can only cut shorter; the last lengths come only with care (a tonic there); people have something to say about it.
   Research: docs/research/CASTILIAN-FACES.md, section 4.11.
   Save: CAMP70.hair16, optional. An old save starts with today's cut.
   Frame rules: one sum a second; a head of hair is fetched when it is first needed, the one he wears stays on until it has come and is then given back.
   ===================================================================================================================== */
const HAIRGROW16 = (() => {
  const RATE = .46, START = 15, MAX = 42, DRY = 26, api = { on: true, err: null, force: null, RATE, START, MAX, swaps: 0 };
  /* id, its name, from how many centimetres on, how long the file holds it, the file's ending; cut: a hand can cut it to this */
  const LENGTHS = Object.freeze([
    { id: 'shorn', name: 'Shorn to the skin', from: 0, holds: .5, file: 'shorn', cut: .5, nocap: true },
    { id: 'crop', name: 'Cropped', from: 1.2, holds: 3, file: 'shear-crop', cut: 2.5 },
    { id: 'short', name: 'Short waves', from: 5, holds: 7, /* cut back further than this its waves end half way round and look like curls; till then he keeps the crop, which is straight */ file: 'short-waves', cut: 6 },
    { id: 'waves', name: 'Dark waves', from: 9, holds: 15, file: '', cut: 14 },
    { id: 'collar', name: 'To the collar', from: 18, holds: 24, file: 'collar-curls', cut: 21 },
    { id: 'shoulder', name: 'To the shoulders', from: 27, holds: 36, file: 'shoulder-curls', cut: 0 }].map(Object.freeze));
  const TIE = 20, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, fail = x => { api.err = api.err || String(x && x.stack || x); };
  const now = () => (typeof dayCount === 'number' ? dayCount : 0) + (typeof tod === 'number' ? tod : 0);
  const founder = () => { try { return playerDNA()?.castId === 'pc.founder'; } catch (_) { return false; } };
  const fresh = () => ({ v: 1, cm: START, at: null, tied: false, crooked: false, cutAt: -99, by: null, dry: .35, oil: 0, wet: 0, butter: 0, said: {}, day: { gil: -1, n: 0 } });
  let own = null; const st = () => { try { return CAMP70.hair16 ||= fresh(); } catch (_) { return own ||= fresh(); } };
  const lab = (() => { try { if (!CHARLAB.on) return null; const q = new URLSearchParams(location.search); return q.has('hair16') ? { cm: +q.get('hair16') || 0, tied: q.has('tied') } : null; } catch (_) { return null; } })();

  /* ---------- how long it is ---------- */
  /* dry ends break off about as fast as it grows once it is long: past DRY only the cared-for part of the growth is left */
  const pace = (v, s) => RATE * (v < DRY ? 1 : 1 - .67 * cl(s.dry - s.oil));
  function settle(s) { const t = now(); if (s.at === null) { if (!running) return s; s.at = t; } const d = t - s.at; if (!(d > 0)) { if (d < -1) s.at = t; return s; } if (d < .02) return s; if (!founder()) { s.at = t; return s; } /* while somebody else is played it waits, as his beard does */ let left = Math.min(d, 400), v = s.cm; if (v < DRY) { const n = Math.min(left, (DRY - v) / RATE); v += n * RATE; left -= n; } if (left > 0) v += left * pace(v, s); s.cm = cl(v, 0, MAX); s.at = t; return s; }
  function cm() { const f = api.force || lab; if (f) return cl(+f.cm || 0, 0, MAX); return settle(st()).cm; }
  const stageOf = v => { let o = LENGTHS[0]; for (const q of LENGTHS) if (v >= q.from) o = q; return o; }, stage = () => stageOf(cm()).id;
  const tied = () => { const f = api.force || lab; return cm() >= TIE && !!(f ? f.tied : st().tied); };
  function tie(on) { const s = st(); if (on && cm() < TIE) return false; s.tied = !!on; return true; }
  /* what can be cut now, and the cut itself. e: whose hand (null: his own); o: { crooked } */
  const can = id => { const q = LENGTHS.find(x => x.id === id); return !!q && q.cut > 0 && cm() > q.cut + .8; };
  function cutBy(e, id, o) {
    if (!can(id)) return null; const q = LENGTHS.find(x => x.id === id), s = settle(st()), was = stageOf(s.cm).id; s.cm = o && o.cm ? Math.min(o.cm, s.cm) : q.cut; s.at = now(); s.cutAt = now(); s.by = e ? id71(e) : 0; s.crooked = !!(o && o.crooked); s.dry *= .4; if (s.cm < TIE) s.tied = false;
    try { event71('hair', { by: e ? id71(e) : id71(P), to: id, was, crooked: s.crooked }); } catch (_) {} try { HH.run('hair:cut', { by: e || null, to: id, was, cm: s.cm, crooked: s.crooked }); } catch (_) {}
    return { to: id, was, cm: s.cm, crooked: s.crooked };
  }
  /* how it looks for it: wet, or shining with butter; and dull where salt and sun have dried it. What the strand program knows as wet and as dirt */
  const wet = () => { const s = st(); return Math.max(s.wet || 0, .24 * (s.oil || 0)); }, dull = () => { const s = st(); return .34 * cl((s.dry - .3) / .7) * (1 - (s.oil || 0)) * (1 - (s.wet || 0)); };
  /* sea, sun and sweet water; oil: how much was combed in, 0 to 1 */
  function care(o) { const s = st(); settle(s); if (o.salt) s.dry = cl(s.dry + o.salt); if (o.rinse) s.dry = cl(s.dry - o.rinse); if (o.oil) { s.oil = cl(s.oil + o.oil); s.dry = cl(s.dry - o.oil * .5); } return s; }

  /* ---------- which head of hair that is ---------- */
  const PICK = { file: '', f: 1, bare: false }, gone = new Set(), hand = new Map();      /* what is on his head: by cap or not */
  function pick(name, cap) {
    const v = cm(); let q = stageOf(v); if (tied() && !gone.has(name + '-tied-curls')) { PICK.file = name + '-tied-curls' + (cap ? '-cap' : ''); PICK.f = 1; if (!gone.has(PICK.file)) return PICK; PICK.file = name + '-tied-curls'; return PICK; }
    let i = LENGTHS.indexOf(q); const at = k => LENGTHS[k].file ? name + '-' + LENGTHS[k].file : name; if (gone.has(at(i))) { i = 3; q = LENGTHS[3]; }      /* a cut that is not there: today's */
    PICK.file = at(i); PICK.f = q.holds > 1 ? cl(v / q.holds, .55, 1) : 1; if (cap && !q.nocap && !gone.has(PICK.file + '-cap')) PICK.file += '-cap'; return PICK;
  }
  /* the head of hair to draw: the one the day calls for, or the one he has on until that has come */
  function ready(name, cap) {
    under(name); const p = pick(name, cap), e = STRAND16.set(p.file, p.f), k = name + (cap ? '^' : ''); if (e.state === -1) { if (!gone.has(p.file) && p.file !== name) gone.add(p.file); return STRAND16.set(name); }
    const was = hand.get(k); if (e.state === 1) { if (was && was !== e) { STRAND16.drop(was.name, was.f); api.swaps++; } if (was !== e) hand.set(k, e); return e; } if (was && was.state === 1) return was; const o = hand.get(cap ? name : name + '^'); return o && o.state === 1 ? o : e;      /* under the cap before that file is here: what he has on without it */
  }
  /* ---------- the head under it (tools/people/heads.py) ----------
     One byte of every point of his body says how much sky his own hair leaves it. All lengths lie in one file, 175 KB; written over the body only when he passes from one length to the next.
     The shorn head's two pictures are fetched when the shears have been over him, and given back when it has grown out. Until any of it is there he keeps what he has */
  const HEAD = { is: 'waves', e: null, J: null, bytes: null, busy: false, bare: null, keep: null };
  async function shade(e, id) {
    const M = MATEO16; if (!HEAD.J) { const get = async u => { const r = await fetch('characters/people/' + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; }; const J = await get(e.name + '-heads.json').then(r => r.json()), b = await get(e.name + '-heads.bin?v=' + J.pics).then(r => r.arrayBuffer()); if (J.points !== e.n) throw Error('another body than its shade'); HEAD.bytes = new Uint8Array(b); HEAD.J = J; }
    const i = HEAD.J.order.indexOf(id === 'tied' ? 'tied-curls' : LENGTHS.find(q => q.id === id).file); if (i < 0) return; const from = HEAD.bytes.subarray(i * e.n, (i + 1) * e.n);
    for (const b of e.skin === e.rest ? [e.rest] : [e.rest, e.skin]) { const u = new Uint8Array(b); for (let k = 0; k < e.n; k++) u[k * 48 + 42] = from[k]; }
    const old = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(e.skin)); gl.bindBuffer(gl.ARRAY_BUFFER, old); M.undress(e);
    if (id === 'shorn' && !HEAD.bare) { const fine = e.J.sharp && !M.low() ? '-2k' : '', ims = await Promise.all(['skin', 'bend'].map(k => M.image(e.name + '-shorn-' + k + fine + '.jpg?v=' + HEAD.J.pics))); HEAD.keep = [e.tex[0], e.tex[1]]; HEAD.bare = [M.texture(ims[0], false), M.texture(ims[1], M.low())]; e.tex[0] = HEAD.bare[0]; e.tex[1] = HEAD.bare[1]; }
    else if (id !== 'shorn' && HEAD.bare) { e.tex[0] = HEAD.keep[0]; e.tex[1] = HEAD.keep[1]; for (const q of HEAD.bare) gl.deleteTexture(q); HEAD.bare = HEAD.keep = null; }
  }
  function under(name) {
    const e = typeof MATEO16 !== 'undefined' && MATEO16.entry; if (!e || e.name !== name || !e.vb || HEAD.busy) return; if (HEAD.e !== e) { HEAD.e = e; HEAD.is = 'waves'; HEAD.bare = HEAD.keep = null; } const id = tied() ? 'tied' : stage(); if (id === HEAD.is) return;
    HEAD.busy = true; shade(e, id).catch(fail).then(() => { HEAD.is = id; HEAD.busy = false; });
  }
  const load = name => Promise.all([ready(name, false).wait, ready(name, true).wait]).then(() => 1, fail);

  /* ---------- once a second: sun, salt, rain; the oil wears off in some days ---------- */
  const chill = () => { const s = st(), v = cm(); return .16 * (s.wet || 0) * cl((v - 4) / 26) + (v < 2 ? .04 : 0); };
  let clock = 0;
  function second(dt) {
    if (!founder()) return; const s = settle(st());
    const long = cl(s.cm / 30, .15), rain = typeof MORTAL16 !== 'undefined' ? MORTAL16.weatherAt(P.x, P.z).rain : 0, cap = (() => { try { return law.outfit === 'alvaroMedieval1' && ALVARO_WEAR.state().hat; } catch (_) { return false; } })();
    const swim = typeof SW119 !== 'undefined' && SW119.swim, under = P.headWater || swim;   /* a swimmer's eyes are over the water, his hair is in it */
    if (under) s.wet = P.headWater ? 1 : Math.max(s.wet || 0, .8); else if (rain > .15 && !cap && !(typeof sunFrac === 'function' && sunFrac(Math.floor(P.x), P.y + 1.2, Math.floor(P.z)) === 0)) s.wet = Math.min(1, (s.wet || 0) + dt * .03 * rain); else s.wet = Math.max(0, (s.wet || 0) - dt / (25 + 160 * long) * (1 + 2 * (typeof MORTAL16 !== 'undefined' && MORTAL16.fireHeat(P.x, P.z) > 3)));
    /* wet and long it keeps the cold on his neck; shorn, there is nothing over his head */
    if (typeof HUNGER16 !== 'undefined' && HUNGER16.PL && !isCreative()) { const c = HUNGER16.playerCold(); if (c > 0) HUNGER16.PL.kout = Math.max(0, HUNGER16.PL.kout + 100 / 780 * 1.6 * c * dt * chill()); }
    if (under) { const river = typeof st116RiverW === 'function' && st116RiverW(P.x, P.z); care(river ? { rinse: dt * .02 } : { salt: dt * .01 }); s.oil = cl(s.oil - dt * .004); }
    s.dry = cl(s.dry + dt * .00012 * (tied() || cap ? .5 : 1)); s.oil = cl(s.oil - dt * .00035);
  }
  HH.on('tick:after', dt => { try { dt = Math.min(+dt || .016, .25); if (!running) return; clock += dt; if (clock >= 1) { second(clock); clock = 0; } } catch (x) { fail(x); } }, { id: 'tick@hair16', owner: 'claude1', order: 1210 });
  /* saved with him; an old save steps ashore with the hair he landed with */
  HH.on('extSave:filter', d => { try { const s = settle(st()); d.hair16 = copy69(s); } catch (x) { fail(x); } return d; }, { id: 'extSave@hair16', owner: 'claude1', order: 240021 });
  HH.on('extLoad:filter', (r, d) => { try { const f = fresh(), b = d && d.hair16; if (b && isFinite(b.cm)) { Object.assign(f, b); f.cm = cl(+b.cm, 0, MAX); f.said = Object.assign({}, b.said); f.day = Object.assign({ gil: -1, n: 0 }, b.day); } f.at = null; CAMP70.hair16 = f; } catch (x) { fail(x); } return r; }, { id: 'extLoad@hair16', owner: 'claude1', order: 240021 });
  Object.assign(api, { LENGTHS, TIE, HEAD, wet, dull, chill, second, cm, stage, stageOf, tied, tie, can, cutBy, care, pick, ready, load, state: st, gone, set: (v, o) => { const s = st(); s.cm = cl(v, 0, MAX); s.at = now(); Object.assign(s, o || {}); return s; } });
  if (typeof window !== 'undefined') window.HAIRGROW16 = api; return api;
})();
