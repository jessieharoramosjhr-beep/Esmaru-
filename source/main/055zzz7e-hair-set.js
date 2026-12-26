/* =====================================================================================================================
   055zzz7e HAIRSET16: every hairstyle of the set, on Lisuna's own head, and a way to change it.
   What: her long loose hair (game/characters/hair/lisuna) is hers and is what she wears unless something says otherwise.
   Each other style was grown on her own head, neck, shoulders and dress, in her own dark brown (tools/hair/lisuna_styles.py),
   and lies ready as lisuna-<style>. HAIRSET16.wear('slick-braid') puts it on her, wear(null) gives her her own hair back.
   HAIRSET16.dress('mira-vale', style) does the same for anyone who has a file <name>-<style>; dress(dn, style) works too.
   Why: Jessie, 24 Dec 2026: "save any hairstyle, like, even if I don't end up using it, save it, because what if I wanna reuse
   it? Like, what if ... Lisuna", and "Keep multiple hairstyles though, so that it could be reused with different characters".
   What a style says here (Reference Art brief): "Hair tells your story". Long or braided hair marks rank and keepers wear
   braids; walkers tie theirs back; hair cut short is mourning, or a punishment. So a story that changes her hair says
   something; `styles` holds the note for whoever writes it. Nothing in the game changes it by itself.
   How: whoever draws her asks STRAND16.set('lisuna') for her hair; this answers with the style she wears. So it moves, blows,
   gets wet and dirty and takes the light in play, in scenes and in the bath exactly as her own does, with no second path.
   Frame rules: a style is fetched when it is first worn, what was on her head stays until it has come, and is then given back
   to the graphics memory (STRAND16.drop): one head of hair a person, ever. One map lookup a draw, nothing allocated.
   Save: hairset16 { lisuna: style, ... }, only when someone wears something else. Old saves load; a style this build does not
   know, or a file that does not come, leaves her in her own hair.
   Character lab: index.html?charlab&lisuna (or charlab.html?lisuna) has a button for each; &hair=<style> opens with one on.
   ===================================================================================================================== */
const HAIRSET16 = (() => {
  const styles = {
    'slick-braid': { name: 'One slick braid', says: 'Combed back tight into one braid down the back. A keeper\'s hair: braids mark rank, and this is the one for duty.' },
    'two-braids': { name: 'Two braids', says: 'Parted to the nape, a braid over each shoulder, tied with dyed cord. A keeper\'s everyday hair, as Asha wears it.' },
    'pinned-braid': { name: 'Pinned braid', says: 'The braid wound at the nape and held by a carved bone pin. An old keeper\'s way: on someone young, a house taken over early.' },
    'wound-knot': { name: 'Wound knot', says: 'Wound up at the nape under a plaited band, hands free. For work, for heat, for a day with much to carry.' },
    'temple-plaits': { name: 'Plaits at the temples', says: 'Loose, with a narrow plait and small shells at each temple. What girls do for each other while they talk: Aulinai\'s way.' },
    'tied-back': { name: 'Tied back', says: 'Pulled back and tied with a thong. Walkers tie theirs back: ready to go up the mountain, no rank claimed.' },
    'loose-long': { name: 'Loose and straight', says: 'Left alone, with one thin plait. Nobody\'s hands have been in it for a while: age, solitude, or not caring.' },
    'close-curls': { name: 'Close curls', says: 'Cut close and left to curl. Growing out again after a mourning, or never let grow.' },
    'short-curls': { name: 'Short curls', says: 'Cut short some months ago. The mourning is not over, but it is no longer new.' },
    'cropped': { name: 'Cropped', says: 'Cut to the skin with a stone blade. Mourning, or a punishment: everyone who sees it knows one of the two has happened.' }
  };
  const api = { styles, err: null }, S16 = STRAND16, set0 = S16.set, drop0 = S16.drop, has = s => typeof s === 'string' && Object.prototype.hasOwnProperty.call(styles, s);
  /* who (the name of their own hair file) -> { file: what they are to wear, style, shown: the head of hair on them now (an entry of STRAND16) } */
  const worn = new Map();
  /* api.part (HAIRLEN16, 055zzz7f): { who, of(style): how much of that file's length they have, how(style): see STRAND16.shorten } for someone whose hair is shorter than a file holds it; also(who): the same for anyone else, or null */
  const len = who => { const p = api.part; return !p ? null : p.who === who ? p : p.also ? p.also(who) : null; };

  const take = (who, file, style) => { const own = S16.sets.get(who), w = { file, style, shown: own && own.state === 1 ? own : null, want: own || null }; worn.set(who, w); return w; };
  /* what was asked for before and is still on its way, or no longer worn: given back */
  function want(who, w, e) { const q = w.want; w.want = e; if (q && q !== w.shown) q.wait.then(() => { const n = worn.get(who); if (!n ? q.name !== who || q.f < 1 : n.want !== q && n.shown !== q) drop0(q.name, q.f); }); }

  S16.set = function (name, f, how) {
    let w = worn.size ? worn.get(name) : null; const p = len(name); if (!w && p) w = take(name, name, null); if (!w) return set0(name, f, how);
    let file = w.file; if (p) { f = p.of(w.style); how = p.how(w.style); if (p.file && (file = p.file(file)) !== w.file) { f = 1; how = undefined; } }
    let e = set0(file, f, how); if (e.state === -1 && file !== name) { api.err = w.file + ' is not there'; w.file = name; w.style = null; e = set0(name, p ? p.of(null) : f, p ? p.how(null) : how); }
    if (w.want !== e) want(name, w, e); const was = w.shown; if (e.state !== 1) return was && was !== e && was.state === 1 ? was : e;
    if (was !== e) { w.shown = e; if (was) drop0(was.name, was.f); if (w.file === name && !p) worn.delete(name); if (name === 'lisuna' && typeof LISUNA_BODY !== 'undefined' && LISUNA_BODY.hair && typeof HAIR16 !== 'undefined') HAIR16.reset(LISUNA_BODY.hair); }
    return e;
  };
  /* PEOPLE16 gives a person's things back by their own name */
  S16.drop = function (name, f) { const w = worn.get(name); if (w) { if (w.shown) drop0(w.shown.name, w.shown.f); if (w.file !== name) drop0(w.file, f); w.shown = null; } return drop0(name, f); };

  function dress(who, style) {
    if (who && typeof who === 'object') who = who.castId === 'orig.lisuna' ? 'lisuna' : typeof PEOPLEHAIR16 !== 'undefined' ? PEOPLEHAIR16.fileOf(who) : null; if (!who || typeof who !== 'string') return null;
    const file = has(style) ? who + '-' + style : who; let w = worn.get(who); if (!w) { if (file === who) return null; w = take(who, file, style); }
    w.file = file; w.style = file === who ? null : style; if (!w.shown && file === who && !len(who)) { if (w.want && w.want.name !== who) want(who, w, null); worn.delete(who); } return has(style) ? style : null;   /* (tried on and changed again before it came: set gives it back) */
  }
  const of = who => { const w = worn.get(who); return w && w.file !== who ? w.file.slice(who.length + 1) : null; };
  api.dress = dress; api.of = of; api.wear = style => dress('lisuna', style); api.worn = () => of('lisuna');

  /* ---------- the save ---------- */
  HH.on('extSave:filter', function (d) { try { let o = null; for (const who of worn.keys()) { const s = of(who); if (s) (o = o || {})[who] = s; } if (o) d.hairset16 = o; else if (d) delete d.hairset16; } catch (_) {} return d; }, { id: 'extSave@hairset16', owner: 'claudeB', order: 99541 });
  const clear = () => { for (const who of [...worn.keys()]) dress(who, null); };
  HH.on('extLoad:after', function (d) { try { clear(); const o = d && d.hairset16; if (o && typeof o === 'object') for (const who of Object.keys(o).slice(0, 40)) if (/^[a-z][a-z-]{1,40}$/.test(who) && has(o[who])) dress(who, o[who]); } catch (x) { api.err = String(x && x.message || x); } }, { id: 'extLoad@hairset16', owner: 'claudeB', order: 99542 });
  HH.on('startGame:before', function () { try { clear(); } catch (_) {} }, { id: 'startGame@hairset16', owner: 'claudeB', order: 99543 });

  /* ---------- the character lab: a button for each, and buttons to look at her from every side ---------- */
  function lab() {
    if (document.getElementById('hairset16')) return; const P = document.createElement('div'); P.id = 'hairset16';
    P.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:81;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(18,14,12,.72);color:#efe6d8;font:600 14px/1.35 system-ui;user-select:none;-webkit-user-select:none';
    const note = document.createElement('div'), row = () => { const r = document.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px'; P.append(r); return r; }; note.style.cssText = 'min-height:2.7em;max-width:900px;font-weight:500'; P.append(note);
    const button = (r, text, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.style.cssText = 'min-height:40px;padding:6px 12px;border-radius:8px;border:1px solid #6b5a48;background:#2c231c;color:#efe6d8;font:inherit;touch-action:manipulation'; b.onclick = f; r.append(b); return b; };
    const hair = row(), look = row(), all = []; let near = 0;
    const show = s => { api.wear(s); for (const [k, b] of all) { b.style.background = k === s ? '#8a5a2b' : '#2c231c'; b.setAttribute('aria-pressed', String(k === s)); } note.textContent = s ? styles[s].name + '. ' + styles[s].says : 'Her own hair. Long and loose: how she wears it.'; };
    all.push([null, button(hair, 'Her own', () => show(null))]); for (const k of Object.keys(styles)) all.push([k, button(hair, styles[k].name, () => show(k))]);
    const turn = a => { const p = CHARLAB.people[0]; if (p) p.yaw = Math.atan2(Math.sin((p.yaw || 0) + a), Math.cos((p.yaw || 0) + a)); }, VIEWS = ['full', 'upper', 'head'];
    button(look, 'Turn left', () => turn(-Math.PI / 4)); button(look, 'Turn right', () => turn(Math.PI / 4)); const v = button(look, 'Closer', () => { near = (near + 1) % 3; CHARLAB.set({ view: VIEWS[near] }); v.textContent = near === 2 ? 'Whole of her' : 'Closer'; }); button(look, 'Walk or stand', () => CHARLAB.set({ state: CHARLAB.state === 'walk' ? 'idle-neutral' : 'walk' }));
    document.body.append(P); const q = new URLSearchParams(location.search).get('hair'); show(has(q) ? q : null); api.lab = { show, el: P };
  }
  if (typeof CHARLAB !== 'undefined' && CHARLAB.on && new URLSearchParams(location.search).has('lisuna')) { const t = setInterval(() => { if (typeof LISUNA_BODY !== 'undefined' && (LISUNA_BODY.lab || LISUNA_BODY.error)) { clearInterval(t); lab(); } }, 200); }
  if (typeof window !== 'undefined') window.HAIRSET16 = api; return api;
})();
