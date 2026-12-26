/* =====================================================================================================================
   055zzz7f HAIRLEN16: how long Lisuna's hair is, and the one thing it is ever cut for.
   What:
     - Her hair has a length in centimetres that grows with the days. Every style she wears is drawn at the length she
       has. Styles are free, at any hour; one that needs more hair than she has isn't offered.
     - It is cut only for somebody lost [J]: one of her people who has died, gone missing, been sold or turned Pale, and
       only once she knows it (she saw it, she found them, someone who saw told her, they were laid at Himal, or it is
       the next morning and a bed is empty). One person, one cut.
     - Somebody asks her: the closest living relative, else Willa, Kellan or Soren [G]. Yes, no, or not yet. No is said
       in one of three ways, and each way is a different answer to the people who hear it.
     - The cut is played: the left stick finds the place, the right trigger saws. Then she decides where the hair goes.
     - They answer her for days [G]: what they call out as she passes, the work she's let near, the place at the fire,
       something on the step. Nothing is failed by it and no road closes.
     - The others: whoever loses somebody and knows it wears it short once, set while nobody is looking, and it grows back [G].
   Why: Jessie, 25 Dec 2026: Lisuna "typically will only cut her hair when someone's dies or goes missing"; "If you dont
   cut it it's a sign of disrespect, many will cut their hair or keep it long for lost pale family"; somebody asks her
   "and depending on whether you say yes or no, will change what happens"; "The short hair on the other characters shows
   how much they've lost." The rules, and what must never be hinted at: docs/HAIR-AND-LOSS.md.
   Research: docs/HAIR-AND-LOSS.md, "What the islands and their neighbours did". [S, search result only; the pages were not
   opened] Kabyle women's "sacrifice of the hair" among the acts of mourning (Virolle); a dead man's nearest women cutting
   theirs near Aïn Beïda (Revue africaine, 1905). [S, search result only] Obsidian flakes, tabonas, as the island blade
   (Espinosa: docs/PALE-BITE.md, docs/CRAFTING.md). [J] The missing count. [G] That the Keilan cut theirs for the dead:
   no source was found for it on these islands. [G] 58 cm on the day of the landing, and .46 cm a day: one day here stands
   for about eleven, some 12 mm in a month of the real year, the same sum as Mateo's (HAIRGROW16, 055zzz7o).
   How: one number, true on one day (cm, day); the length now is worked out when it is asked for, never ticked. HAIRSET16
   asks `part` how much of each strand file to draw. The losses come from what the island already records: know:learn and
   deathAftermath (028), the missing, the turned and the sold (011), the burials (CEM63, HIMAL16), Two Steps Out (055zzzzt).
   A sale or a turning that none of hers saw is only somebody missing, for her and for everyone.
   Her third morning is lived ahead of Mateo's clock (docs/LISUNA-DAYS.md, 5): what is cut then is dated two days after the
   landing, and until that day comes round for him nothing of it can be seen.
   Saves: hairlen16 {v,cm,day,losses,cuts,past,op,others}, optional. A save without it is 58 cm on the day it loads. While a
   day of hers is running the working copy is ctx.story.hair16, so going back to a checkpoint takes the cut back with it.
   Frame rules: nothing per frame but the scene's own cast. The village is read twice a second in her days and once in
   Mateo's. One hair file at a time, as before.
   ===================================================================================================================== */
const HAIRLEN16 = (() => {
  const RATE = .46, START = 58, MAX = 165, api = { on: true, err: null, force: null, RATE, START, MAX };
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, round } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const fail = e => { api.err = String(e && e.stack || e).slice(0, 500); };
  const copy = o => o ? JSON.parse(JSON.stringify(o)) : null;

  // ---------- the record ----------
  // R is what is true now. While she is being played it is also story.hair16, and `base` keeps what was true before.
  let R = null, base = null, going = '', shown = null, stamp = false;   // stamp: an older save, whose day isn't known until the clock has been read
  // The day it is for her. Her first act runs ahead of his clock: its third morning is two days after the landing.
  let ahead = 0; const today = () => ahead || dayCount;
  const fresh = (cm = START, day = 0) => ({ v: 1, cm, day, losses: [], cuts: [], op: {} });
  let others = {};   // whose hair was cut for whom, and what it was before. The island's, not hers: never rolled back
  const rec = () => R || (R = fresh());
  const live = () => typeof HH.islandNight !== 'undefined' && !!HH.islandNight.active;
  function edit(fn) { const story = shown; R = copy(rec()); fn(R); if (story) story.hair16 = R; return R; }   // a new object: a checkpoint already taken keeps the old one
  // The three days of her first act are counted from the landing, which a new game doesn't know yet.
  function dayOf() { const r = rec(); if (r.day) return r.day; if (stamp || !campaignOn70()) return 0; let s = null; try { s = HH.shore18.state(); } catch (_) {} if (s && s.land && s.firstArrival) r.day = s.firstArrival; return r.day; }
  let landed = -1;
  function days() { const r = rec(); if (!r.day && landed !== dayCount) { landed = dayCount; dayOf(); } return r.day ? max(0, dayCount - r.day) : 0; }
  // A cut from a morning that hasn't come round yet (her third, while Mateo is still on his first): nobody can see it.
  const unborn = c => !!c && c.day > dayCount && !live();
  const cm = () => { if (api.force != null) return api.force; const r = rec(), c = r.cuts[r.cuts.length - 1]; return min(MAX, unborn(c) ? c.cm + c.off : r.cm + RATE * days()); };

  // ---------- what is drawn: how much of each strand file (HAIRSET16, STRAND16) ----------
  // How long the locks of each file are, in centimetres. 0: that file is always drawn whole.
  const GROWN = { own: 58, 'temple-plaits': 58, 'loose-long': 64, 'slick-braid': 84, 'two-braids': 66, 'pinned-braid': 80, 'wound-knot': 0, 'tied-back': 0, cropped: 0, 'close-curls': 0, 'short-curls': 0 };
  // In a braid the hair of the head is combed to the nape and stays; only what hangs below it is shorter.
  const HEAD = 20, HEADBOX = Object.freeze([0, 1.507, .012, .078, .108, .098]), how = {};
  for (const k in GROWN) how[k] = Object.freeze({ grown: GROWN[k] / 100, over: k === 'slick-braid' || k === 'two-braids' || k === 'pinned-braid' ? .4 : 0, head: HEADBOX });
  const step = v => v < 4 ? round(v * 2) / 2 : v < 16 ? round(v) : round(v / 2) * 2;   // a new cut of the file only when it shows
  function of(style) { const k = style || 'own', g = GROWN[k]; if (!g) return 1; if (tight) return .005; const v = step(cm()); return cl(how[k].over ? (v - HEAD) / (g - HEAD) : v / g, .005, 1); }
  let tight = false;
  // [style, the least hair it takes, the most it can be, what she says when she does it, what it is]
  const STYLES = [
    [null, 0, MAX, 'Leave it down.', 'It’s down.'], ['tied-back', 20, MAX, 'Tie it back.', 'It’s tied back.'], ['temple-plaits', 22, MAX, 'Small plaits at the sides.', 'Two small plaits, one each side.'],
    ['loose-long', 40, MAX, 'Comb it straight.', 'It’s combed out.'], ['slick-braid', 25, MAX, 'One braid.', 'It’s in one braid.'], ['two-braids', 25, MAX, 'Two braids.', 'It’s in two braids.'],
    ['pinned-braid', 30, MAX, 'Pin the braid at my neck.', 'The braid’s pinned at my neck.'], ['wound-knot', 30, MAX, 'Wind it up off my neck.', 'It’s wound up, off my neck.'],
    ['cropped', 0, 3, '', ''], ['close-curls', 0, 9, '', ''], ['short-curls', 0, 18, '', '']];
  const rowOf = s => STYLES.find(q => q[0] === (s || null)), fits = (s, v = cm()) => { const q = rowOf(s); return !!q && v >= q[1] && v <= q[2]; };
  const worn = () => typeof HAIRSET16 !== 'undefined' ? HAIRSET16.worn() : null;
  function wear(s) { if (typeof HAIRSET16 !== 'undefined') HAIRSET16.wear(s || null); }
  function fit() { if (!tight && worn() && !fits(worn())) wear(null); }
  const LONG = [[3, 'Cut to the skin.'], [10, 'As long as my finger. It sticks up where I sleep on it.'], [18, 'It comes down to my ears.'], [27, 'It comes down to my jaw.'], [39, 'It’s on my shoulders.'], [50, 'It comes to my shoulder blades.'], [68, 'It comes to the middle of my back.'], [90, 'It comes down to my waist.'], [115, 'I can sit on it.'], [140, 'It’s past my knees.'], [999, 'It’s nearly at my feet.']];
  const words = (v = cm()) => LONG.find(q => v < q[0])[1];

  // ---------- people ----------
  const HERS = 'orig.lisuna', MOTHER = 'orig.mira-vale';
  const KEEPERS = new Set([MOTHER, 'orig.amara-vale', 'orig.willa-reed', 'orig.oren-clay']);                         // they keep a place for someone Pale, and never cut it
  const GUARDS = new Set(['orig.ivo-reed', 'orig.bram-vale', 'orig.kellan-fen', 'orig.asha-wren']);                  // they watch the treeline
  const idOf = e => { try { return know112Id(e); } catch (_) { return null; } };
  const ent = id => { if (!id) return null; let e = null; try { e = know112Ent(id); } catch (_) {} if (!e && id.startsWith('n:')) e = villagers().find(v => v.v.name === id.slice(2)) || null; return e && e.v && e.type === 'villager' && !e.dead && ents.includes(e) && !dying(id) ? e : null; };
  const dying = id => rec().losses.some(l => l.k === id && l.f === 'died');   // someone falling near her is on the record a second before they are dead
  const first = n => String(n || '').split(' ')[0], isHer = e => idOf(e) === HERS;
  const nameOf = e => idOf(e) === MOTHER ? 'Ralena' : first(e.v.name);
  const sexOf16 = e => { const id = idOf(e); if (id === 'orig.soren-moss') return ''; try { return sexOf(e) === 'f' ? 'f' : 'm'; } catch (_) { return ''; } };
  const he = s => s === 'f' ? 'she' : s === 'm' ? 'he' : 'they', him = s => s === 'f' ? 'her' : s === 'm' ? 'him' : 'them', his = s => s === 'f' ? 'her' : s === 'm' ? 'his' : 'their', hes = s => s === 'f' ? 'She’s' : s === 'm' ? 'He’s' : 'They’re', wasnt = s => s === 'f' ? 'She wasn’t' : s === 'm' ? 'He wasn’t' : 'They weren’t';
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const one = (n, t) => (NUM[n] || String(n)) + ' ' + t + (n === 1 ? '' : 's');
  const grown = e => (e.v.age ?? 30) >= 16;

  // ---------- losses ----------
  /* {k: who, n: first name, full, s: sex, f: 'died'|'missing'|'sold'|'pale', day, x, y, z, kin: [ids], know: the day she knew (0: she doesn't),
      st: 'open'|'later'|'kept'|'cut'|'self'|'closed', ans: 'mine'|'notfamily'|'silent', asker, asked, again, near,
      real: 'pale'|'sold' when that is what happened and none of them saw it (f is 'missing' then)} */
  const lossOf = k => rec().losses.find(l => l.k === k);
  function kinOf(e, H) {
    const id = idOf(e), out = [], add = k => { if (k && k !== id && k !== HERS && !out.includes(k)) out.push(k); };
    const real = k => k.startsWith('orig.') || k.startsWith('hidden.');   // kin is told in story/cast.json (CAST_DATA112), by id; the Pale and the dead among them ask nothing
    try { for (const [k] of CAST_DATA112[id]?.kin || []) if (real(k)) add(k); } catch (_) {}
    try { for (const o in CAST_DATA112) if (real(o) && (CAST_DATA112[o].kin || []).some(q => q[0] === id)) add(o); } catch (_) {}
    // Whoever shared the house, but only her own people: a settler under the same roof doesn't carry the blade.
    try { if (e.v.spouse) { const s = villagers().find(o => o.v.name === e.v.spouse || uid68(o) === e.v.spouse); if (native(s)) add(idOf(s)); } } catch (_) {}
    try { for (const o of H || householdOf(e)) if (native(o)) add(idOf(o)); } catch (_) {}
    try { for (const o of householdOf72(e)) if (native(o)) add(idOf(o)); } catch (_) {}
    return out.slice(0, 8);
  }
  // One of hers. Hesa and Tavi count from the day their family knows them (055l, 055zzzzt).
  const sisters = () => { const T = CAMP70.twoSteps16; return T && T.known && T.names || null; };
  const native = e => { if (!e || !e.v || isHer(e)) return false; if (e.v.native63) return true; const N = sisters(); return !!N && (e.v.name === N.hesa || e.v.name === N.tavi); };
  // Something happened to one of them. She doesn't know it yet; nothing shows until she does.
  function gone(e, f, o = {}) {
    if (!o.k && !native(e)) return null; const k = o.k || idOf(e); if (!k || rec().past?.includes(k)) return null; let old = lossOf(k);
    if (old && old.st === 'closed') { edit(r => { r.losses = r.losses.filter(q => q.k !== k); }); old = null; }   // they had come home. This is another loss
    if (old) { if (f === 'died' && old.f !== 'died') found(old); else if (old.f === 'missing' && (f === 'pale' || f === 'sold')) change(k, { f, real: '' }); else if (o.real && old.f === 'missing') change(k, { real: o.real }); return lossOf(k); }
    const at = o.at || e, H = ent(HERS); let near = 2; try { if (H && H.v.home && H.v.home === (o.home || e.v.home)) near = 1; } catch (_) {}
    const l = { k, n: o.n || nameOf(e), full: o.full || e.v.name, s: o.s ?? sexOf16(e), f, day: dayCount, x: +(at.x || 0).toFixed(1), y: +(at.y || 0).toFixed(1), z: +(at.z || 0).toFixed(1), kin: o.kin || kinOf(e, o.H), know: 0, st: 'open', near: k.startsWith('orig.') ? near : 3 }; if (o.real) l.real = o.real;
    edit(r => { r.losses.push(l); while (r.losses.length > 24) { const i = r.losses.findIndex(q => q.st !== 'open' && q.st !== 'later'); const q = r.losses.splice(i < 0 ? 0 : i, 1)[0]; if (q.st !== 'closed') (r.past ??= []).push(q.k); } });   // past: who has been answered for already, so nobody is asked about twice
    return lossOf(k);
  }
  function change(k, o) { edit(r => { const l = r.losses.find(q => q.k === k); if (l) Object.assign(l, o); }); return lossOf(k); }
  // Someone missing turns up dead. If she said no, she is asked once more.
  function found(l) { const o = { f: 'died' }; if (l.st === 'kept' && !l.re) Object.assign(o, { st: 'open', re: 1, know: 0, asked: 0, ans: '' }); return change(l.k, o); }
  const shut = l => change(l.k, { st: 'closed' });   // they came home
  const knows = (k, f) => { const l = lossOf(k); if (l && !l.know) change(k, { know: dayCount, ...(f ? { f } : {}) }); };
  const trees = l => l.f === 'missing' || l.f === 'pale';   // the ones somebody might still see between the trees
  const buried = l => { if (l.grave) return true; try { return CEM63.people.some(g => g.n === l.full && g.buried); } catch (_) { return false; } };
  const bodyOf = l => { try { return props.find(p => p.tid === 'body' && p.victim === l.full) || null; } catch (_) { return null; } };
  const fact16 = (id, k) => { try { return KNOW112.facts[id]?.[k] || null; } catch (_) { return null; } };
  const did16 = (id, k) => { const r = fact16(id, k); return !!r && r.resp === '@player' && know112RespKnown(r); };   // knows whose hand it was
  const fact = k => { try { return KNOW112.facts[HERS]?.[k] || null; } catch (_) { return null; } };
  // Told is not enough by itself: whoever told her has to have seen it.
  const saw = r => !!r && (r.how === 'saw' || r.how === 'traces'), sure = k => { const r = fact(k); return saw(r) || !!r && saw(KNOW112.facts[r.from]?.[k]); };
  HH.on('know:learn', ev => {
    try {
      if (!api.on || !ev || !ev.subject) return;
      if (ev.knower === HERS) {
        if (!saw(ev) && !saw(KNOW112.facts[ev.from]?.[ev.subject])) return;
        const f = ev.f === 'dead' ? 'died' : 'missing', C = KNOW112.cases[ev.subject]; let l = lossOf(ev.subject);
        if (!l) { const e = know112Ent(ev.subject); if (native(e)) l = gone(e, f, { at: C ? { x: C.x, y: e.y, z: C.z } : e }); }
        else if (f === 'died' && l.f === 'missing') l = found(l);
        if (l) knows(l.k);
      } else if (ev.how !== 'suspects') { const e = ent(ev.knower), l = lossOf(ev.subject); if (e && l && l.kin.includes(ev.knower)) mourn(e, l); }
    } catch (e) { fail(e); }
  }, { id: 'know:learn@hairlen16', owner: 'claudeB', order: 99544 });
  HH.on('deathAftermath:after', (e, o) => {
    try {
      if (!api.on || !running || !native(e)) return; const l = gone(e, 'died', { H: o?.H, at: { x: o?.x ?? e.x, y: o?.y ?? e.y, z: o?.z ?? e.z } }); if (!l) return;
      if (live() && shown) {   // in one of her own days the player is her
        const killed = o && (o.killer ? o.killer === P : !!o.murdered);
        if (killed) return void change(l.k, { know: dayCount, st: 'self' });
        if (hypot(P.x - l.x, P.z - l.z) < 26 && lawLOS(P.x, P.y + 1.5, P.z, l.x, (l.y || P.y) + .6, l.z)) knows(l.k);
      } else if (fact(l.k)) knows(l.k);
    } catch (x) { fail(x); }
  }, { id: 'deathAftermath@hairlen16', owner: 'claudeB', order: 116 });
  { const old = markMissing71; markMissing71 = function (victim) { const m = old.apply(this, arguments); try { if (m && api.on) gone(victim, 'missing', { at: m.location }); } catch (e) { fail(e); } return m; }; }
  { const old = turnPerson71; turnPerson71 = function (e) {   // read first: a turned one has no id of their own any more
    let q = null; try { if (api.on && e && e !== P && e.type === 'villager' && native(e)) q = { k: idOf(e), kin: kinOf(e), n: nameOf(e), full: e.v.name, s: sexOf16(e), home: e.v.home, real: 'pale' }; } catch (x) { fail(x); }
    try { return old.apply(this, arguments); }
    finally { try { if (q && e.type === 'husk') { const W = visibleWitnesses71(e).map(entity71).filter(o => o && o !== P && o !== e && o.v), l = gone(e, W.some(o => native(o) || isHer(o)) ? 'pale' : 'missing', q); if (l && W.some(isHer)) knows(l.k); } } catch (x) { fail(x); } } }; }
  // A sale: they are gone from the village before the ship's book is written, so who they were to whom is read first.
  { const old = sellTo72; sellTo72 = function (e) {
    let q = null; try { if (api.on && native(e) && !e.dead) q = { H: householdOf(e), at: { x: e.x, y: e.y, z: e.z }, real: 'sold', W: witnessesAt(P.x, P.z).some(w => w !== e && (native(w) || isHer(w))) }; } catch (x) { fail(x); }
    const r = old.apply(this, arguments); try { if (r && q) { const l = gone(e, q.W ? 'sold' : 'missing', q); if (l && sure(l.k)) knows(l.k); } } catch (x) { fail(x); } return r; }; }
  { const old = lossRecord72; lossRecord72 = function (name, why) { let e = null; try { e = campaignPerson70(name); } catch (_) {} const had = !!lost72()[name], q = old.apply(this, arguments); try { if (api.on && !had && e && !lossOf(idOf(e))) gone(e, why === 'killed' ? 'died' : 'missing', why === 'sold' ? { real: 'sold' } : {}); } catch (x) { fail(x); } return q; }; }
  // What the whole village knows by the next morning, she knows: a grave, an empty bed, someone who walked into the trees.
  function news() {
    const r = rec();
    for (const l of r.losses.slice()) {
      try {
        if (l.st === 'closed') continue;
        if (l.f !== 'died' && l.st !== 'cut') { const m = med71()?.missing, q = m && Object.values(m).find(q => q.v?.name === l.full); if (q && q.status === 'rescued' || l.f !== 'pale' && ent(l.k)) { shut(l); continue; } }
        if (l.real === 'sold' && l.f === 'missing' && lost72()[l.full]?.known) change(l.k, { f: 'sold', real: '' });   // it has come out where they went
        if (!l.know && (buried(l) || dayCount > l.day && l.f !== 'died')) knows(l.k);
      } catch (e) { fail(e); }
    }
    try {
      for (const k in KNOW112.facts[HERS] || {}) { const q = KNOW112.facts[HERS][k], C = KNOW112.cases[k]; if (C && C.day >= dayCount - 6 && sure(k)) { if (!lossOf(k) && !r.past?.includes(k)) { const e = know112Ent(k); if (native(e)) gone(e, q.f === 'dead' ? 'died' : 'missing', { at: { x: C.x, y: e.y, z: C.z } }); } knows(k); } }
    } catch (e) { fail(e); }
    // The two women from the store, once their family knows (055zzzzt). She was there.
    const T = CAMP70.twoSteps16;
    if (T && T.known) for (const b of T.bodies || []) {
      const k = 'sister.' + b.key, l = lossOf(k); if (!l) { if (rec().past?.includes(k)) continue; const s = villagers().find(e => !e.dead && e.v.name === T.names?.[b.key === 'hesa' ? 'tavi' : 'hesa']), kin = ['orig.tobin-moss', 'orig.soren-moss']; if (s && idOf(s)) kin.push(idOf(s)); edit(r => { r.losses.push({ k, n: first(b.name), full: b.name, s: 'f', f: 'died', day: T.day, x: b.x, y: b.y, z: b.z, kin, know: T.known, st: 'open', near: 2, grave: !!T.buried }); }); }
      else if (T.buried && !l.grave) change(k, { grave: true });
    }
    // Hair that was waiting for a grave goes into it.
    const c = r.cuts.find(c => c.where === 'kept' && lossOf(c.k) && buried(lossOf(c.k)));
    if (c) edit(r => { r.cuts.find(q => q.k === c.k).where = 'grave'; });
    fit();
  }

  // ---------- who asks, and when ----------
  function askerOf(l) {
    if (l.k === 'aulinai') return ent(MOTHER);
    for (const k of l.kin) { const e = ent(k); if (e && native(e) && grown(e) && k !== l.k) return e; }
    for (const k of ['orig.willa-reed', 'orig.kellan-fen', 'orig.soren-moss', MOTHER]) if (k !== l.k) { const e = ent(k); if (e) return e; }
    return null;
  }
  const waiting = l => l.know && (l.st === 'open' || l.st === 'later' && dayCount >= l.again);
  // The same evening somebody only asks if they have heard it too. By the next day everybody has.
  const heard = l => { const A = askerOf(l); return !!A && (l.k.startsWith('sister.') || !!fact16(idOf(A), l.k) || buried(l)); };
  function due(h) {   // the closest first, one a day
    if (rec().asked === dayCount) return null; let best = null;
    for (const l of rec().losses) if (waiting(l) && (l.know < dayCount || h >= 17.4 && heard(l)) && askerOf(l) && (!best || l.near < best.near || l.near === best.near && l.day < best.day)) best = l;
    return best;
  }
  // The blade is there for the asking while somebody is lost and not yet in the ground.
  const owed = () => rec().losses.find(l => l.know && ['open', 'later', 'kept'].includes(l.st) && (l.st !== 'kept' || !buried(l)) && askerOf(l)) || null;

  // ---------- what they think of her for it: [warmth, trust, respect] (docs/plans/ISLAND-PEOPLE.md) ----------
  function think(id, w, t, r) { edit(q => { const k = id === MOTHER ? 'ralena' : String(id).replace(/^orig\./, '').split('-')[0], v = q.op[k] ??= [0, 0, 0]; v[0] = +(v[0] + w).toFixed(2); v[1] = +(v[1] + t).toFixed(2); v[2] = +(v[2] + r).toFixed(2); }); }
  function everyone(fn) { for (const e of ents) if (e.type === 'villager' && !e.dead && native(e) && !dying(idOf(e))) fn(e, idOf(e)); }
  function answered(l, ans, less) {
    const kin = new Set(l.kin), a = l.asker, n = l.k === MOTHER ? 'her mother' : l.n, H = ent(HERS) || P;
    const TEXT = { cut: 'Lisuna cut her hair for ' + n + '.', mine: 'Lisuna didn’t cut her hair. She said ' + n + ' is still hers.', notfamily: 'Lisuna said ' + n + ' wasn’t her family.', silent: 'We asked Lisuna to cut her hair for ' + n + '. She didn’t answer.' };
    // Her third morning hasn't happened yet for anyone but her mother (docs/LISUNA-DAYS.md, 5): nobody else carries a memory of it.
    if (a) kin.add(a);
    everyone((e, id) => {
      const k = kin.has(id);
      if (ans === 'cut') { if (k) think(id, 2, less ? 0 : 1, 1); }
      else if (ans === 'mine') { if (KEEPERS.has(id)) think(id, 1, 1, 0); else if (GUARDS.has(id) && trees(l)) think(id, 0, -1, 0); else if (k) think(id, -1, 0, 0); }
      else if (ans === 'notfamily') think(id, k ? -3 : -1, k ? -1 : 0, k ? -1 : 0);
      else if (k) think(id, -1, 0, -.5);
      if (ahead ? id === a : k || KEEPERS.has(id) || GUARDS.has(id)) try { remember68(e, 'hair:' + ans, TEXT[ans], H.v ? H : 0); } catch (_) {}
    });
    try { event71('hair16', { person: H.v ? uid68(H) : 0, for: l.full, answer: ans, witnesses: a && ent(a) ? [uid68(ent(a))] : [] }); } catch (_) {}
  }

  // ---------- words ----------
  // Whoever is gone, in somebody else's mouth and in hers. Nobody says her mother's name to her, and she doesn't either.
  const forName = l => l.k === MOTHER ? 'your mother' : l.n, herName = l => l.k === MOTHER ? 'Mother' : l.n;
  const They = e => { const s = sexOf16(e); return s === 'f' ? 'She' : s === 'm' ? 'He' : 'They'; }, have = e => sexOf16(e) ? 'has' : 'have';   // whoever is asking, the second time in a line
  // Soren doesn't shorten his words.
  const WHOLE = [[/I’ll/g, 'I will'], [/I’ve/g, 'I have'], [/([Dd])on’t/g, '$1o not'], [/([Ww])on’t/g, '$1ill not'], [/([Ii])t’s/g, '$1t is'], [/([Tt])hat’s/g, '$1hat is']];
  const says = (id, t) => id !== 'orig.soren-moss' || !t ? t : t.replace(/“[^”]*”/g, q => WHOLE.reduce((x, [a, b]) => x.replace(a, b), q));
  // How each of them brings it. n is who is gone.
  const BRINGS = {
    'orig.willa-reed': n => 'Willa stands in the path until I stop. She’s carrying a blade in a piece of hide, the way you’d carry an egg.\n\n“Will you cut it for ' + n + '?”',
    'orig.kellan-fen': n => 'Kellan counts everything. He looks at my hair and doesn’t say a number.\n\nHe holds out a blade in a piece of hide. “For ' + n + '. Will you?”',
    'orig.soren-moss': () => 'Soren sits down next to me without asking, and puts a blade on the ground between us. It’s still in its hide.\n\n“You know who it is for,” Soren says. And then, “Will you cut it?”',
    'orig.ivo-reed': n => 'Ivo doesn’t bring people things. He’s brought me a blade in a piece of hide.\n\n“Will you cut it for ' + n + '?”',
    'orig.toma-fen': n => 'There’s clay on Toma’s hands. He’s wrapped the blade twice so he wouldn’t get any on it.\n\n“Will you cut it for ' + n + '?”',
    'orig.nessa-clay': n => '“I don’t use this one for anything else,” Nessa says. It’s a blade, in its own piece of hide.\n\n“Are you going to? For ' + n + '?”',
    'orig.lina-fen': n => 'Lina has walked all the way down here by herself. She has to get her breath before she can hold the blade out.\n\n“Will you cut it for ' + n + '?”',
    'orig.amara-vale': n => 'Amara puts a blade in my hand, in its hide. She looks at my hair, and then at the pots.\n\n“Not by the food,” she says. Then, “Will you cut it for ' + n + '?”',
    'orig.oren-clay': n => 'It’s the blade Oren uses on the goats. He’s washed it.\n\n“Will you cut it for ' + n + '?” He asks my shoulder, not me.',
    'orig.tobin-moss': n => 'Tobin has come straight down off a roof. There’s reed dust all up his arms.\n\nHe opens the hide far enough for me to see what’s in it. “Will you cut it for ' + n + '?”',
    'orig.bram-vale': n => 'Bram puts the blade down on a stone, still in its hide, and steps back from it.\n\n“For ' + n + ',” he says. “Will you?”',
    'orig.dara-wren': (n, l) => 'Dara has done hers already. One side is longer than the other.\n\nShe holds out the blade. There’s still hair on it. ' + (l.f === 'died' && saw(fact16('orig.dara-wren', l.k)) ? '“I saw them carry ' + him(l.s) + '. Will you cut it?”' : '“Will you cut it for ' + n + '?”'),
    'orig.asha-wren': n => 'Asha has cut hers. She keeps putting her hand up to her neck.\n\nThe blade’s in her other hand, held away from her. “For ' + n + ',” she says. “Will you?”',
    [MOTHER]: n => 'Mother has a blade in her lap, in a piece of hide. She’s had it there since I came up the path.\n\n“Will you cut it for ' + n + '?”'
  };
  const SISTER = l => 'Tobin has come straight down off a roof. There’s reed dust all up his arms.\n\n“She was ' + (l.k === 'sister.tavi' ? 'seven' : 'ten') + ', when I knew her.” He opens the hide halfway and stops. “Will you cut it for ' + l.n + '?”';
  function bringing(l, A, self) {
    const id = idOf(A), a = nameOf(A), n = forName(l);
    if (l.k === 'aulinai') return self ? 'I ask Mother for the blade. She goes in and gets it down off the shelf.' : l.st === 'later' ? 'Mother has the blade in her lap, in its hide. It was on the shelf this morning.\n\n“You said not yet,” Mother says.' :
      'Mother comes out after me. She’s holding something wrapped in hide. She doesn’t unwrap it.\n\n“You cut it for her once,” she says. “You didn’t know, then.”\n\nI know what it is by how she’s holding it.';
    if (self) return l.st === 'kept' && l.ans === 'notfamily' ? 'I ask ' + a + ' for the blade.\n\n“You said ' + (l.s === 'f' ? 'she' : l.s === 'm' ? 'he' : 'they') + (l.s ? ' wasn’t' : ' weren’t') + ' yours.” ' + a + ' has it there. ' + They(A) + ' ' + have(A) + ' had it there all along.' : 'I ask ' + a + ' for the blade. ' + They(A) + (sexOf16(A) ? ' doesn’t' : ' don’t') + ' ask what for.';
    if (l.st === 'later') return a + ' has the blade again. It’s the same piece of hide.\n\n“Will you?”';
    if (l.k.startsWith('sister.') && id === 'orig.tobin-moss') return SISTER(l);
    const t = (BRINGS[id] || (n => a + ' waits for me to come up the path, holding something wrapped in hide.\n\n“' + (l.k === MOTHER ? 'It’s for your mother' : 'You knew ' + n) + ',” ' + a + ' says. “Will you cut it?”'))(n, l);
    if (id !== 'orig.kellan-fen' && (l.f === 'missing' || l.f === 'sold')) { const d = max(1, dayCount - l.day); return t.replace(/\n\n(?=[^\n]*$)/, '\n\n“That’s ' + one(d, 'day') + ' now.”\n\n'); }
    return t;
  }
  function sayNo(l, A, ans) {   // what they do when she has said it
    const id = idOf(A), a = nameOf(A);
    if (l.k === 'aulinai') return ans === 'mine' ? '“Then keep it,” Mother says. She folds the hide over again. “I’ve still moved her name.”' : 'Mother waits. Then she goes in, and I hear her put a bowl up on the shelf.';
    if (ans === 'mine') return KEEPERS.has(id) ? a + ' folds the hide back over it, and doesn’t hurry.\n\n“No,” ' + a + ' says. “Then don’t.”' :
      GUARDS.has(id) && trees(l) ? a + ' looks at the trees, and then at me.\n\n“Is that where you’ve been going?”' : a + ' wraps the blade up again and waits a bit, in case there’s more.\n\nThere isn’t.';
    if (ans === 'notfamily') return a + ' wraps the blade up. It comes undone, and ' + They(A).toLowerCase() + ' ' + have(A) + ' to do it again.\n\n“I’ll tell the others you said so.”';
    return 'I look at the hide until ' + a + ' takes it away.\n\n“Then what do I tell them?”';
  }

  // ---------- what they say when she goes by ----------
  // Said once each, by whoever comes near her. Each entry gives the words, or a stage direction with no speaker.
  const LAST = () => rec().cuts[rec().cuts.length - 1];
  const CUTFOR = {   // who they cut theirs for, or why they never did: said on a second meeting
    'orig.dara-wren': '“I did mine for Oswin. Out here. The wind had half of it before I’d finished.”', 'orig.toma-fen': '“I did it for my father. You keep reaching for it. That stops.”', 'orig.tobin-moss': '“I cut mine for my mother. I did it badly. Nobody said.”',
    'orig.amara-vale': '“I never cut mine. She’s still got her place at the table.”', 'orig.willa-reed': '“Sela came back. What would I cut it for? Eat something.”', 'orig.oren-clay': '“I never cut mine. It’s in the way. I’ll get to it.”'
  };
  const bare = c => c.cm < 28;   // her neck shows
  const SEESCUT = {   // whoever wasn't there for it, and isn't of the family
    'orig.willa-reed': () => '“Shorter. Did you see it, or were you told?”', 'orig.kellan-fen': (l, c) => c.all ? '“All of it. I haven’t got a mark for that.”' : rec().cuts.length > 1 ? '“That’s ' + one(rec().cuts.length + 1, 'mark') + '.”' : '“Feet. The middle of your back. Now that. Two marks. I’d hoped to leave you at one.”',
    'orig.toma-fen': () => '“I’ve put your bowl in with ours. It’s only a bowl.”', 'orig.ivo-reed': (l, c) => l.f === 'sold' ? '“I watch the water now, as well.”' : trees(l) ? 'Ivo looks at my hair, and then at the path. “Show me where.”' : bare(c) ? '“Cover your neck. It’ll burn.”' : 'Ivo moves over on the rock, so there’s room.',
    'orig.dara-wren': () => '“Whose blade was it? Mine’s sharper.”', 'orig.asha-wren': (l, c) => '“Come here. It’s longer on the left.” She evens it up. “There. Now it’s ' + (bare(c) ? 'only short' : 'straight') + '.”',
    'orig.nessa-clay': (l, c) => ent(MOTHER) && l.k !== MOTHER && l.asker !== MOTHER && c.held !== MOTHER ? '“Does your mother know?” She looks behind me. “Then cover it until she does.”' : '“Who did the back?”',
    'orig.soren-moss': () => '“Walk on my good side. Hold the rope, if your hands want something.”', 'orig.lina-fen': (l, c) => bare(c) ? '“Come by later. I’ll put something on that neck.”' : '“Come by later. I’ll see to the ends.”', 'orig.bram-vale': (l, c) => bare(c) ? '“You’ll want a hood, up on the ridge.”' : '“Tie it back, up on the ridge. The wind takes it.”',
    'orig.amara-vale': () => '“There’s hair on your shoulder. Not by the food.”', 'orig.oren-clay': () => '“The goats won’t know you.”', 'orig.tobin-moss': l => '“For ' + forName(l) + '?” Tobin nods before I’ve answered.', [MOTHER]: () => 'Mother puts her hand where my hair used to be. Then she gives me the bread.'
  };
  // Whoever asked her, or held the end, was there. The family doesn't have to be told either.
  const THERE = '“It’s even. I looked.”', KIN = [(c, a) => a + ' puts a hand on ' + (bare(c) ? 'the back of my neck' : 'my hair') + ', and takes it away again.', () => '“Come and eat.”', (c, a) => a + ' looks up at my hair, and goes back to the work.'];
  const LITTLE = { 'orig.willa-reed': '“Is that all of it?”', 'orig.kellan-fen': l => '“Two fingers. For ' + forName(l) + '.” He doesn’t make a mark for it.', 'orig.nessa-clay': '“I’ve taken more than that off a goat’s ear.”', [MOTHER]: 'Mother picks the ends off my shoulder.' };
  const KEEPS = {   // she said "still mine"
    'orig.willa-reed': '“Good. Somebody should.”', 'orig.amara-vale': l => '“I’ve put a bowl out for ' + forName(l) + '. Next to hers.”', 'orig.oren-clay': '“I did the same.”', [MOTHER]: 'Mother combs it for me.',
    'orig.kellan-fen': l => l.f === 'died' ? '“I’ve taken ' + forName(l) + ' off the count. You should hear that from me.”' : '“We’re a bowl short. I only mention it.”', 'orig.ivo-reed': l => l.f === 'sold' ? '“I watch the water now, as well.”' : trees(l) ? '“I watch the trees till first light. I’ll tell you if I see ' + him(l.s) + '.”' : '',
    'orig.bram-vale': l => trees(l) ? '“Don’t go up there by yourself.”' : '', 'orig.asha-wren': l => trees(l) ? '“You’d tell me, if you were feeding ' + him(l.s) + '.”' : ''
  };
  const INSULT = { 'orig.willa-reed': l => '“' + l.n + ' ate here. That’s family.”', 'orig.kellan-fen': '“They’re telling each other what you said.”', 'orig.dara-wren': '“I might have thought it. I wouldn’t have said it.”', 'orig.asha-wren': l => '“Is it true, what you said about ' + l.n + '?”', [MOTHER]: '“Who taught you to say a thing like that? It wasn’t me.”', 'orig.toma-fen': 'Toma’s standing in the doorway. He doesn’t move over.' };
  const SILENCE = { 'orig.lina-fen': '“Leave her be,” Lina says, to somebody behind me.', 'orig.nessa-clay': '“You could have just said no.”', 'orig.soren-moss': l => buried(l) ? '' : '“It is not too late. I will hold the end.”', 'orig.willa-reed': '“I told them you were thinking about it.”' };
  const LATE = { 'orig.toma-fen': '“You’ve stopped reaching for it.”', 'orig.kellan-fen': l => '“A thumb’s width, since ' + forName(l) + '.”', 'orig.asha-wren': '“It’s growing. I was starting to like it.”', 'orig.lina-fen': (l, c) => bare(c) ? '“Your neck’s gone brown.”' : '' };
  const CROWD = { cut: [l => '“I heard about ' + forName(l) + '.”', (l, c, a) => a + ' sees my hair, and moves a basket so I can get past.', () => '“It grows.”'], all: [(l, c, a) => a + ' looks at my head and steps off the path for me.'], mine: [(l, c, a) => trees(l) ? a + ' looks at my hair, and then at the trees.' : ''], notfamily: [(l, c, a) => a + ' stops talking when I come round the corner.'], silent: [() => ''] };
  function onCut(e, id, l, c, a) {
    if (c.little) return text(LITTLE[id], l, c, a);
    if (id !== MOTHER && (l.asker === id || c.held === id)) return THERE;
    if (id !== MOTHER && l.kin.includes(id)) return KIN[l.kin.filter(k => k !== l.asker && k !== c.held && did('cut:' + l.k + ':' + k)).length % KIN.length](c, a);
    return SEESCUT[id] ? text(SEESCUT[id], l, c, a) : id.startsWith('orig.') ? '' : text(c.all ? CROWD.all[0] : CROWD.cut[(uid68(e) >>> 0) % CROWD.cut.length], l, c, a);
  }
  const text = (q, l, c, a) => typeof q === 'function' ? q(l, c, a) : q || '';
  // Which of the answers people are still talking about, and what this one says about it.
  function remark(e, id) { const q = remark0(e, id); if (q && q.t) q.t = says(id, q.t); return q; }
  function remark0(e, id) {
    const a = nameOf(e), c = LAST(), l = c && lossOf(c.k), dc = c ? dayCount - c.day : 99, no = rec().losses.filter(l => l.st === 'kept' && dayCount - (l.told || 0) <= 9).sort((p, q) => q.told - p.told)[0];
    if (no && (!c || (no.told || 0) >= c.day)) {
      const key = no.ans + ':' + no.k + ':' + id; if (did(key)) return null; const kin = no.kin.includes(id) && !KEEPERS.has(id);
      const T = no.ans === 'mine' ? KEEPS : no.ans === 'notfamily' ? INSULT : SILENCE;
      const t = no.ans === 'notfamily' && kin ? a + ' sees me, and goes in.' : no.k === 'aulinai' && no.ans === 'mine' && GUARDS.has(id) ? '' : T[id] ? text(T[id], no, c, a) : id.startsWith('orig.') ? '' : text(CROWD[no.ans][0], no, c, a);
      return { key, t };
    }
    const mine = rec().losses.find(l => l.st === 'self' && dayCount - l.day <= 6 && did16(id, l.k)); if (mine) { const key = 'self:' + mine.k + ':' + id; if (!did(key)) return { key, t: '“You don’t cut yours. Not for ' + forName(mine) + '.”' }; }
    if (!c || !l || dc > 14) return null;
    if (dc >= 4) { const key = 'late:' + l.k + ':' + id; if (did(key)) return null; const t = did('cut:' + l.k + ':' + id) && LATE[id] ? text(LATE[id], l, c, a) : ''; return { key, t }; }
    const key = 'cut:' + l.k + ':' + id;
    if (!did(key)) return { key, t: onCut(e, id, l, c, a) };
    const k2 = 'why:' + id; if (CUTFOR[id] && !others[id] && !did(k2) && dayCount > did(key)) return { key: k2, t: CUTFOR[id] };
    return null;
  }

  // ---------- small things, built once ----------
  if (typeof C117_BUILD !== 'undefined') {
    // A black glass flake, thin enough at the edge for the light to come through, backed with a scrap of hide.
    C117_BUILD.flake16 = d => {   // struck from a core: one flat face, two long scars and a ridge between them on the other, thin and uneven at the edges, where the light comes through it brown
      const N = 10, P = [], col = (k, s) => { const j = .8 + .4 * c117H(s, 3, 11); return [k * j, k * .95 * j, k * .92 * j]; };
      for (let i = 0; i <= N; i++) { const u = i / N, w = .0128 * Math.pow(1 - Math.pow(u, 2.3), .8) * (.80 + .20 * sin(u * 2.4 + .5)), z = -.004 - .116 * u, m = .0030 * sin(u * 2.7), th = .0042 * (1 - u * .75), a = .0011 * (c117H(i, 1, 21) - .5), b = .0011 * (c117H(i, 2, 22) - .5); P.push([[0, m - w + a, z], [th, m - w * .30, z], [th * .85, m + w * .28, z], [0, m + w + b, z], [-.0006, m, z]]); }
      for (let i = 0; i < N; i++) for (let k = 0; k < 5; k++) { const A = P[i], B = P[i + 1], n = (k + 1) % 5, edge = k === 0 || k === 2, a = A[k], b = B[k], c = B[n], e = A[n], v = i * 7 + k; if (edge) { const o = k === 0 ? [a, b] : [e, c], q = k === 0 ? [e, c] : [a, b]; const h = [0, 1].map(x => o[x].map((s, y) => s + (q[x][y] - s) * .34)); mbTri(d, o[0], o[1], h[1], [.44, .373, .286]); mbTri(d, o[0], h[1], h[0], [.31, .25, .18]); mbTri(d, h[0], h[1], q[1], col(.060, v)); mbTri(d, h[0], q[1], q[0], col(.050, v + 1)); } else { mbTri(d, a, b, c, col(k === 1 ? .085 : .045, v)); mbTri(d, a, c, e, col(k === 1 ? .075 : .040, v + 3)); } }
      mbEll(d, [0, .001, .004], [.0075, .0125, .024], [.21, .135, .080], 9, .12, 7); for (let i = 0; i < 4; i++) mbCyl(d, [0, .001, -.008 + i * .007], [0, .001, -.0045 + i * .007], .0126 - .0006 * abs(i - 1.5), .0126 - .0006 * abs(i - 1.5), 10, [.30, .225, .135], false, 40 + i);
    };
    C117_BUILD.grip16 = d => mbEll(d, [0, 0, 0], [.011, .011, .026], [.4, .28, .18], 7, .1, 7);
    // The same blade in its hide.
    C117_BUILD.hide16 = d => { mbEll(d, [0, 0, 0], [.03, .017, .072], [.44, .32, .21], 9, .16, 8); mbEll(d, [.006, .011, -.012], [.025, .011, .05], [.5, .37, .25], 8, .2, 9); mbCyl(d, [0, 0, .012], [0, 0, .02], .0265, .0265, 10, [.25, .17, .1], false, 4); };
    C117_BUILD.bowlUp16 = d => { mbEll(d, [0, .05, 0], [.1, .05, .1], [.38, .23, .15], 10, .06, 4); mbCyl(d, [0, .092, 0], [0, .1, 0], .035, .035, 9, [.3, .18, .12], true, 5); };
    // A cooking fire: stones, ash, and what is left of the wood.
    C117_BUILD.hearth16h = d => {
      mbEll(d, [0, .004, 0], [.26, .014, .26], [.2, .185, .17], 14, .12, 31);
      for (let i = 0; i < 11; i++) { const a = i * PI * 2 / 11 + .2 * c117H(i, 8, 1), r = .29 + .03 * c117H(i, 8, 2), k = .5 + .5 * c117H(i, 8, 3), g = .1 + .1 * k; mbEll(d, [cos(a) * r, .02 + .02 * k, sin(a) * r], [.055 + .03 * k, .04 + .025 * k, .05 + .022 * c117H(i, 8, 4)], [g, g * .93, g * .86], 8, .2, 40 + i); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, b = a + 2.6 + .5 * c117H(i, 9, 1); mbCyl(d, [cos(a) * .22, .02, sin(a) * .22], [cos(b) * .05, .1 + .02 * (i % 3), sin(b) * .05], .02, .013, 7, i % 2 ? [.07, .05, .04] : [.15, .1, .07], false, 60 + i); }
    };
    // A dead branch low on a trunk, and the stone she puts on it for the wind.
    C117_BUILD.bough16h = d => { const k = [.21, .165, .12], q = [.17, .13, .095]; mbCyl(d, [0, -.04, 0], [.035, .01, .22], .027, .022, 7, k, false, 1); mbCyl(d, [.035, .01, .22], [.03, .05, .42], .022, .018, 7, k, false, 5); mbCyl(d, [.03, .05, .42], [-.02, .055, .63], .018, .013, 7, k, false, 6); mbCyl(d, [-.02, .055, .63], [.015, .09, .86], .013, .006, 6, k, false, 2); mbCyl(d, [.03, .05, .4], [.17, .16, .6], .013, .006, 6, q, false, 3); mbCyl(d, [.015, .055, .62], [-.12, .13, .78], .011, .005, 6, q, false, 4); };
    C117_BUILD.weight16h = d => { mbEll(d, [0, .010, 0], [.040, .0155, .029], [.175, .165, .15], 9, .17, 90); };
    // A rush mat on the go: the part that's done, and the heavy roll at the far end.
    C117_BUILD.mat16h = d => {
      const c = i => { const k = .8 + .28 * c117H(i, 12, 1); return i % 9 < 2 ? [.26 * k, .155 * k, .09 * k] : [.44 * k, .36 * k, .21 * k]; };
      for (let i = 0; i < 40; i++) { const z = -.52 + i * .022, w = .34 + .02 * c117H(i, 12, 2); mbCyl(d, [-w, .012, z], [w, .012, z + .006 * (c117H(i, 12, 3) - .5)], .0125, .0125, 5, c(i), false, i); }
      for (let i = 0; i < 34; i++) { const a = i * .52, r = .1 - i * .0022; mbCyl(d, [-.35, .1 + sin(a) * r, .44 + cos(a) * r], [.35, .1 + sin(a) * r, .44 + cos(a) * r], .0125, .0125, 5, c(i + 40), true, i + 40); }
      for (const x of [-.2, 0, .2]) mbCyl(d, [x, .025, -.53], [x, .025, .36], .0035, .0035, 4, [.3, .2, .12], false, 80);
    };
    // A coiled rush basket, with somebody's cloth thrown over what's in it.
    C117_BUILD.basket16h = d => {
      for (let j = 0; j < 8; j++) { const y = j * .022, r = .115 + .055 * sin(j / 7 * 1.7); for (let i = 0; i < 16; i++) { const a = i * PI / 8, b = a + PI / 8 + .02, k = .8 + .3 * c117H(i, j, 11); mbCyl(d, [cos(a) * r, y + .011, sin(a) * r], [cos(b) * r, y + .011, sin(b) * r], .0135, .0135, 5, (i * 3 + j * 5) % 7 ? [.5 * k, .4 * k, .24 * k] : [.34 * k, .2 * k, .12 * k], false, i + j * 16); } }
      mbEll(d, [0, .15, 0], [.15, .04, .145], [.44, .36, .27], 12, .16, 70); mbEll(d, [.05, .175, .03], [.09, .03, .1], [.4, .32, .23], 9, .2, 71);
    };
    // What Lisuna laid over Aulinai's face: her goatskin, or palm leaves, let fall over the head and on to the chest, with a stone at each corner. The face is at 0,0 and the chest towards +z.
    const over16 = (x, z) => { const t = max(0, min(1, z / .4)), n = (x / (.15 + .08 * t)) ** 2 + ((z - t * .4) / .16) ** 2; return n < 8 ? (.34 - .04 * t) * Math.exp(-n * .5) : 0; };
    const weights = (d, X, Z0, Z1) => { [[-X, Z0], [X, Z0], [X + .02, Z1], [-X - .01, Z1]].forEach(([x, z], i) => mbEll(d, [x, .035 + over16(x, z), z], [.06 + .012 * (i % 2), .036, .05], [.19, .18, .165], 10, .14, 200 + i)); };
    C117_BUILD.coverHide16 = d => {
      const f = (u, v) => { const x = (u - .5) * .96, z = -.34 + v * .88, e = min(u, 1 - u, v, 1 - v), k = min(1, e / .1), w = .5 + .5 * sin(u * 23 + 3 * sin(v * 7)) * sin(v * 9 + 1.3), ragged = 1 + .05 * (c117H(floor(u * 12), floor(v * 12), 21) - .5) * (1 - k); return [x * ragged, .008 + over16(x, z) + .016 * w * (.35 + .65 * k), z * ragged]; };
      // Goat hair runs one way, from the neck down, with a darker line along the back.
      mbGrid(d, 100, 30, f, (u, v, i, j) => { const n = .74 + .36 * vn82(u * 7, 1, v * 7) + .24 * (c117H(i, j, 22) - .5), e = min(u, 1 - u, v, 1 - v) < .02 ? .7 : 1, back = 1 - .45 * Math.exp(-(((u - .5) / .045) ** 2)); return [.36 * n * e * back, .26 * n * e * back, .17 * n * e * back]; }, true);
      weights(d, .42, -.27, .44);
    };
    C117_BUILD.coverLeaves16 = d => {
      for (let i = 0; i < 9; i++) { const y = .006 + .007 * i, x0 = -.32 + .08 * i, t = .25 * (c117H(i, 30, 1) - .5), L = .92 + .16 * c117H(i, 31, 1), g = .8 + .35 * c117H(i, 32, 1), dry = i % 3 === 1;
        // A leaf: a rib down the middle, and long narrow blades off it on both sides, lying along it.
        const rib = q => { const z = -.42 + q * L, x = x0 + t * (q - .3) + .03 * sin(q * 3 + i); return [x, y + over16(x, z) + .006, z]; };
        for (let k = 0; k < 9; k++) mbCyl(d, rib(k / 9), rib((k + 1) / 9), .0055 * (1 - k * .08), .0055 * (1 - (k + 1) * .08), 5, [.3 * g, .27 * g, .12 * g], false, i * 9 + k);
        for (let k = 1; k < 24; k++) for (const s of [-1, 1]) { const q = k / 25, a = rib(q), l = .2 * (1 - abs(q - .35) * .8), pt = (m, o) => { const x = a[0] + s * m * l * .55, z = a[2] + m * l * .84 + o; return [x, y + over16(x, z) + .004 - m * .004, z]; }, c = dry ? [.36 * g, .3 * g, .16 * g] : [.15 * g, .22 * g, .085 * g], A = pt(0, 0), B = pt(.5, -.009), C = pt(1, 0), D = pt(.5, .009); mbTri(d, A, B, C, c, [0, 1, 0]); mbTri(d, A, C, D, c, [0, 1, 0]); } }
      weights(d, .31, -.27, .4);
    };
    C117_BUILD.strip16 = d => { mbEll(d, [0, .008, 0], [.03, .008, .15], [.62, .5, .36], 8, .1, 6); mbEll(d, [.012, .018, .05], [.028, .008, .08], [.66, .54, .4], 7, .1, 7); };
  }
  if (typeof C117_POSE !== 'undefined') {
    // Her right arm with the blade at her neck, halfway, and by her left hand; then where that puts the hand (right, up, ahead of her).
    const sit = (A, D) => { A.P0[0] = D.legLen * .23; A.P0[1] = 0; A.legs = [1.5, -2.3, 1.42, -2.24]; };
    Object.assign(C117_POSE, {
      // Her hair is over her left shoulder and in her left fist. The right hand goes along it with the blade: k is how far from her neck. The arms are fitted to the hair (HANK16, 055zzz7u):
      // the left fist lies along it, thumb towards her neck, and further out the further out she cuts; the right one is in front of it and a little below, with the blade across it.
      hairCut16(A, D, k, t) { sit(A, D); const w = SAW.on ? .035 * sin(SAW.a) : 0; A.T1[0] = -.1 + .008 * sin(t * 1.2); A.T1[1] = .06; A.H1[0] = -.2; A.H1[1] = -.24 + .32 * (1 - smooth16(0, .34, k)); A.H1[2] = .1; A.la = arm(LARM, k, 0) - .012 * (SAW.on ? abs(sin(SAW.a)) : 0); A.lf = arm(LARM, k, 1); A.lz = arm(LARM, k, 2); A.ra = arm(RARM, k, 0) + w; A.rf = arm(RARM, k, 1) - w * 1.4; A.rz = arm(RARM, k, 2); HOLD.turn[0] = arm(LARM, k, 3); HOLD.turn[1] = arm(RARM, k, 3); HOLD.roll[0] = arm(LARM, k, 4); HOLD.roll[1] = arm(RARM, k, 4); },
      hairLap16(A, D, k, t) { sit(A, D); A.T1[0] = -.24 + .01 * sin(t * 1.1); A.H1[0] = -.44; A.H1[1] = .05; A.la = -.09; A.lf = 1.343; A.lz = -.747; A.ra = -.171; A.rf = 1.624; A.rz = -.017; },   // the right hand has it by the tie, the left lies on it
      // Whoever holds the end: leaning in, the right hand closed on it, the other on the knee.
      hairEnd16(A, D, k, t) { C117_POSE.kneel(A, D); A.T1[0] = -.3 + .006 * sin(t * 1.1); A.la = .30; A.lf = .92; A.lz = -.10; A.ra = .769 + .01 * sin(t * .9); A.rf = .64; A.rz = .2; A.H1[0] = .04 + .01 * sin(t); },
      hairRest16(A, D, k, t) { C117_POSE.kneel(A, D); A.T1[0] = -.14 + .008 * sin(t * 1.1); A.la = .5; A.ra = .54; A.lf = .98; A.rf = .95; A.lz = -.12; A.rz = .12; A.H1[0] = -.16; },
      hairWork16(A, D, k, t) { C117_POSE.kneel(A, D); const s = sin(t * 2.1 + (k || 0)); A.T1[0] = -.42 + .03 * s; A.H1[0] = -.22; A.la = .86 + .08 * s; A.ra = .9 - .1 * s; A.lf = .52 - .1 * s; A.rf = .5 + .12 * s; A.lz = -.1; A.rz = .1; },
      // Her hair, in a moment to herself: on one knee, her hands on her thighs, and her head turned to whoever looks at the back of it. k: how far it is turned.
      hairSee16(A, D, k, t) { C117_POSE.kneel(A, D); A.T1[0] = -.02 + .006 * sin(t * 1.2); A.T1[1] = k * .22; A.la = -.066; A.lf = .449; A.lz = -.105; A.ra = -.194; A.rf = 1.357; A.rz = .345; A.H1[1] = k * .78 + .012 * sin(t * .5); A.H1[0] = -.02 - abs(k) * .05 + .008 * sin(t * .8); },
      hairOffer16(A, D, k, t) { C117_POSE.watch(A, D, k, t); A.ra = .56; A.rf = 1.0; A.rz = .02; A.H1[0] = -.06; },
      hairPut16(A, D, k, t) { C117_POSE.kneel(A, D); A.T1[0] = -.56; A.H1[0] = -.22; A.la = 1.0; A.ra = 1.04; A.lf = .3; A.rf = .26; A.lz = -.06; A.rz = .06; },
      // Kneeling with it in her right hand, before she puts it under.
      hairHold16(A, D, k, t) { C117_POSE.kneel(A, D); A.T1[0] = -.22 + .008 * sin(t * 1.1); A.H1[0] = -.34; A.la = .72; A.lf = .62; A.lz = -.08; A.ra = .62; A.rf = 1.32; A.rz = .02; },
      hairTie16(A, D, k, t) { C117_POSE.watch(A, D, k, t); A.la = 1.42; A.ra = 1.5; A.lf = .42; A.rf = .36; A.lz = .12; A.rz = -.12; A.H1[0] = .02 + .01 * sin(t); }
    });
  }
  const SAW = { on: false, a: 0 }, SHUT = { lid: .55 };
  // Both arms at three places along the hair (at her neck, halfway, at the far end): shoulder, elbow, how far out, how the upper arm is turned, how the forearm is.
  const LARM = [[.283, 2.225, -.023, .302, -.386], [.261, 2.207, -.144, .384, -.181], [.594, 1.551, .012, .389, -.420]], RARM = [[.709, 2.158, .889, 1.379, .547], [.610, 2.093, .769, 1.378, .733], [.690, 1.354, .546, 1.237, .483]];
  function arm(T, k, i) { const u = cl(k, 0, 1) * 2, j = u >= 1 ? 1 : 0, f = u - j; return T[j][i] + (T[j + 1][i] - T[j][i]) * f; }
  // How the hands close (055zzzzw): hers on her hair and on the blade, and the hand of whoever holds the end.
  const HOLD = { l: 'hank', r: 'grip', w: [0, .05], clip: '', amp: 0, shake: 0, roll: [0, 0], turn: [0, 0] };
  let gripped = false; const grips = () => { if (gripped) return; gripped = true; try { Object.assign(HANDMOTION16.table, { hairCut16: HOLD, hairEnd16: { l: 'half', r: 'hank', w: [.1, -.02], clip: '', amp: 0, shake: 0, turn: [0, .682] }, hairLap16: { l: 'half', r: 'hank', w: [.06, -.036], clip: 'watch', amp: .3, shake: 0, turn: [-.675, .437], roll: [-.662, 1.4] }, hairHold16: { l: 'half', r: 'hank', w: [.1, 0], clip: '', amp: 0, shake: 0 }, hairSee16: { l: 'half', r: 'half', w: [.142, .045], clip: 'watch', amp: .3, shake: 0, turn: [-.172, .589], roll: [.265, 1.008] } }); } catch (_) {} };   // (055zzzzw comes after this file)

  // ---------- places ----------
  const gy = (x, z) => c117Gy(x, z), yaw = (a, b) => c117Yaw(b.x - a.x, b.z - a.z), dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
  const hourOf = t => (phaseOf(t) * 24 + 6) % 24, todOf = h => { const f = (((h - 6) / 24) % 1 + 1) % 1; return f < .5 ? f * 1.2 : .6 + (f - .5) * .8; };
  // Whether a drawn trunk stands this near. The old dragon tree by her door is wide at the foot.
  const trunkAt = (x, z, d) => treeCanopies.some(t => !t.felled && !t._fell && abs(t.x - x) < 5 && abs(t.z - z) < 5 && treeTall(t) > 1 && hypot(t.x - x, t.z - z) < d + (t.sacred81 ? 1.3 : .2));
  // Fallen trunks (FALLEN16, 055zzzzf) aren't in the trees' own tables of what blocks a lens. How far from the nearest one a point is, and whether one lies across a line.
  const LOGS = []; let logX = 1e9, logZ = 0, logT = -1e9;
  function logs(x, z) {
    const t = performance.now(); if (hypot(x - logX, z - logZ) < 8 && t - logT < 1500) return LOGS; logX = x; logZ = z; logT = t; LOGS.length = 0; if (typeof FALLEN16 === 'undefined') return LOGS;
    for (const q of treeCanopies) {
      if (abs(q.x - x) > 32 || abs(q.z - z) > 32 || q.felled || q._fell) continue; if (!q._lk) try { plDressTree(q, spOf(q)); } catch (_) {} if (q._phase !== 'fallen') continue;
      let E = FALLEN16.M.get(round(q.x * 4) * 16384 + round(q.z * 4)); if (!E) { const k = String(q._lk).split(':'); if (!(+k[2] > 0)) continue; E = FALLEN16.rest(q.x, gy(q.x, q.z) - .02, q.z, hash81(floor(q.x * 4), floor(q.z * 4), 77) * 6.2832, +k[1], +k[2]); }   // not drawn yet: laid the way it will be
      LOGS.push({ x: q.x, y: E.y0 + .25 * E.sy0, z: q.z, c: cos(E.yaw), s: sin(E.yaw), n: 5.5 * E.sx, r: .32 * E.sy0 });
    }
    return LOGS;
  }
  const logGap = (x, y, z) => { let m = 99; for (const q of logs(x, z)) { const u = cl((x - q.x) * q.c - (z - q.z) * q.s, 0, q.n); m = min(m, hypot(x - q.x - q.c * u, y - q.y, z - q.z + q.s * u) - q.r); } return m; };
  const logAcross = (x, y, z, u, v, w) => { for (let i = 1; i < 16; i++) { const k = i / 16; if (logGap(x + (u - x) * k, y + (v - y) * k, z + (w - z) * k) < .02) return true; } return false; };
  // The ground outside a house where people stand and sit is trodden bare: no fern grows up through them or the fire (012, IB82.swept). It stays bare until she's well away, so nothing springs up beside her.
  const TROD = { on: false, x: 0, z: 0, r2: 0 }; let trod0 = null;
  function trod(c, r2 = 5.3) { if (c) { TROD.x = c.x; TROD.z = c.z; TROD.r2 = r2; TROD.on = true; if (IB82.swept !== TROD) { trod0 = IB82.swept || null; IB82.swept = TROD; } } else { TROD.on = false; if (IB82.swept === TROD) IB82.swept = trod0; } }
  // Anything built or set down this close to a point: a crate, a post, a wall. It would fill half the picture.
  const crowded = (x, y, z, d) => cameraBlocked63(x + d, y, z) || cameraBlocked63(x - d, y, z) || cameraBlocked63(x, y, z + d) || cameraBlocked63(x, y, z - d) || props.some(p => p.cx != null && abs(p.cx - x) < 4 && abs(p.cz - z) < 4 && hypot(p.cx - x, p.cz - z) < max(p.W || 1, p.D || 1) / 2 + d);
  // How much of the edge of the picture a crate or a wall just in front of the lens takes up: four places looked at.
  const infront = (x, y, z, t) => { const n = hypot(t.x - x, t.z - z) || 1, u = (t.x - x) / n, w = (t.z - z) / n, g = gy(x, z); let k = 0; for (const [d, q] of [[.9, .55], [.9, -.55], [1.7, .95], [1.7, -.95]]) if (gy(x + u * d + w * q, z + w * d - u * q) > max(g + .5, y - 1.2)) k++; return k; };
  // The open ground by her house. Measured the way HH.birthday16.clearing measures it, so it's the same place her days already use, unless a trunk has come down there or something stands on it.
  function openBy(home) {
    let b = null; const ox = floor(home.x), oz = floor(home.z);
    for (let j = -8; j <= 9; j++) for (let i = -9; i <= 9; i++) {
      const x = ox + i, z = oz + j, y = groundY(x, z) + 1; if (!standOK(x, y, z) || y < SEA + 2 || abs(y - home.y) > 3) continue; let v = hypot(i, j) + abs(y - home.y) * 2; if (b && v >= b.v) continue;
      for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (!standOK(x + p, y, z + q) || abs(gy(x + p + .5, z + q + .5) - y) > .28) v += 20;
      if (b && v >= b.v) continue; if (trunkAt(x + .5, z + .5, 1.7)) v += 40; if (props.some(p => p.cx != null && hypot(p.cx - x - .5, p.cz - z - .5) < max(p.W || 1, p.D || 1) / 2 + 1.6)) v += 30; const g = logGap(x + .5, y + .3, z + .5); v += g < 1.2 ? 60 : g < 2.2 ? 4 * (2.2 - g) : 0;
      if (!b || v < b.v) b = { v, x: x + .5, y, z: z + .5 };
    }
    return b || HH.birthday16.clearing(home);
  }
  // The nearest ground a person can kneel on, with room for a lens round it.
  function ground(x, z, r0, r1, need = 5, room = 1.1) {   // room: how far from anything that stands there
    for (let r = r0; r <= r1; r += .7) for (let i = 0; i < 14; i++) {
      const a = i * PI / 7 + r, qx = floor(x + sin(a) * r), qz = floor(z + cos(a) * r); if (qx < 4 || qz < 4 || qx >= SX - 4 || qz >= SZ - 4) continue;
      const y = groundY(qx, qz) + 1, g = gy(qx + .5, qz + .5); if (y <= SEA + 1 || !standOK(qx, y, qz) || abs(g - y) > .55 || trunkAt(qx + .5, qz + .5, 1.9) || logGap(qx + .5, g + .3, qz + .5) < 1.1) continue;
      if (props.some(p => p.cx != null && hypot(p.cx - qx - .5, p.cz - qz - .5) < max(p.W || 1, p.D || 1) / 2 + room)) continue; let flat = true, n = 0; for (let k = 0; k < 4 && flat; k++) if (abs(gy(qx + .5 + sin(k * PI / 2) * .8, qz + .5 + cos(k * PI / 2) * .8) - g) > .3) flat = false; if (!flat) continue;
      for (let k = 0; k < 8; k++) { const u = qx + .5 + sin(k * PI / 4) * 2.4, v = qz + .5 + cos(k * PI / 4) * 2.4; if (!cameraBlocked63(u, y + 1.1, v) && lawLOS(qx + .5, y + 1, qz + .5, u, y + 1.1, v) && !lisunaLensInTree(u, y + 1.1, v)) n++; }
      if (n >= need) return { x: qx + .5, y: y + .02, z: qz + .5 };
    }
    return null;
  }
  // Where a body's hands ended up, read off the bones as it's drawn (006 poses it, 040 lets it fall). Only while somebody is looking for them.
  const LIE = { uid: 0, n: 0, p: new Float32Array(48) }, BONES = [0, 1, 2, 7, 8, 9, 10, 22, 24, 3, 5, 4, 6, 19, 21];   // hips, chest, head, legs, shoulders, elbows, wrists
  if (typeof rig97Write === 'function' && typeof HM !== 'undefined') {
    const old = rig97Write; rig97Write = function (base, L, D, dn, o) { const r = old.apply(this, arguments); if (LIE.uid && o && o.corpse63 && dn && dn.uid === LIE.uid) { for (let i = 0; i < BONES.length; i++) { const m = HM.w[BONES[i]]; LIE.p[i * 3] = m[12]; LIE.p[i * 3 + 1] = m[13]; LIE.p[i * 3 + 2] = m[14]; } LIE.n++; } return r; };
    try { window.rig97Write = rig97Write; } catch (_) {}
  }
  // The hand she can get to: where to kneel, and where the hair goes, tied end first.
  function atHand() {
    const q = i => ({ x: LIE.p[i * 3], y: LIE.p[i * 3 + 1], z: LIE.p[i * 3 + 2] }); let b = null;
    for (const w of [13, 14]) { const h = q(w), e = q(w - 2), n = max(.05, dist(e, h)), ux = (h.x - e.x) / n, uz = (h.z - e.z) / n, body = []; if (abs(h.y - gy(h.x, h.z)) > .45) continue; for (let i = 0; i < BONES.length; i++) if (i !== w) body.push(q(i)); const s = beside({ x: h.x, z: h.z, body }); if (s && (!b || s.v > b.s.v)) b = { s, x: h.x + ux * .17, z: h.z + uz * .17, r: atan2(-ux, -uz), h }; }
    return b;
  }
  // An arm's length from something: a body, a stone, a place on the shore.
  function beside(at) {
    let b = null; const g = gy(at.x, at.z);
    for (const r of at.body ? [.62, .76, .9] : at.kind === 'mound' ? [1.22, 1.36, 1.5] : [.95, 1.2, 1.5]) for (let i = 0; i < 12; i++) {
      const a = i * PI / 6, x = at.x + sin(a) * r, z = at.z + cos(a) * r, h = gy(x, z); if (abs(h - g) > .5 || h < SEA + .2 || !standOK(floor(x), groundY(floor(x), floor(z)) + 1, floor(z)) || cameraBlocked63(x, h + .9, z) || at.body?.some(p => hypot(p.x - x, p.z - z) < .42)) continue; let n = 0;
      for (let k = 0; k < 8; k++) { const u = (x + at.x) / 2 + sin(k * PI / 4) * 2.3, v = (z + at.z) / 2 + cos(k * PI / 4) * 2.3; if (!cameraBlocked63(u, h + 1.1, v) && lawLOS(x, h + .9, z, u, h + 1.1, v) && !lisunaLensInTree(u, h + 1.1, v)) n++; }
      const v = n - abs(h - g) * 4 - r * 5; if (!b || v > b.v) b = { v, x, y: h + .02, z };
    }
    return b;
  }
  // Where they lie: a mound at Himal (055zzzzzz), the stones above the goat cliffs if she carried the sisters up herself (055zzzzt),
  // or a churchyard plot for somebody baptised. Null when there is no place she could go to and be sure of.
  const graveOf = l => { try { const T = CAMP70.twoSteps16; if (l.k.startsWith('sister.') && T?.buried === 'lisuna' && T.grave) return { x: T.grave.x, y: gy(T.grave.x, T.grave.z), z: T.grave.z, kind: 'mound' }; syncCemetery63(); const m = CEM63.markers.find(m => m.g && m.g.n === l.full); return m ? { x: m.x, y: m.y, z: m.z, kind: m.kind16 || 'plot' } : null; } catch (_) { return null; } };

  // ---------- the hair she left, wherever it is ----------
  const LEFT = new WeakMap();   // each one's own place, worked out once
  function put(c) {
    let o = LEFT.get(c); if (!o) LEFT.set(c, o = { key: 'left' + c.k + c.day, x: 0, y: 0, z: 0, a: 0, len: 0, tree: false, ground: (x, z) => max(gy(x, z), c.where === 'sea' ? SEA : 0), M: null, S: null });
    o.len = lock(c); if (o.x !== c.x || o.z !== c.z || o.a !== (c.r ?? c.day * 1.7)) { o.x = c.x; o.z = c.z; o.a = c.r ?? c.day * 1.7; o.M = o.S = null; }
    if (c.where === 'tree') { const y = (c.y || gy(c.x, c.z)) + 1.42; o.tree = true; o.y = y + .06; c117Put('bough16h', o.M || (o.M = c117TRS(c.x - sin(c.a || 0) * .74, y, c.z - cos(c.a || 0) * .74, c.a || 0, 0, 0, 1))); HANK16.show(HANK16.left, o); return; }
    HANK16.show(HANK16.left, o); if (c.stone) { if (!o.S) { const u = -.40 * o.len, v = -.035 * o.len; o.sx = c.x + sin(o.a) * u + cos(o.a) * v; o.sz = c.z + cos(o.a) * u - sin(o.a) * v; o.sy = o.ground(o.sx, o.sz); o.S = c117TRS(o.sx, o.sy + .013, o.sz, c.day, 0, .12, 1); } c117Put('weight16h', o.S); if (typeof softShadow === 'function') softShadow(o.sx, o.sy - .022, o.sz, .062, .02); }   // a flat one, on the tied end: the rest of the hair is there to see
  }
  // How long what she cut away is, on an island where people stand 1.26 for 1.6: never less than a hand can hold.
  const lock = c => max(.20, min(.62, c.off / 100 * .79 * 1.1));
  function leftHair() { for (const c of rec().cuts) if (c.x != null && !unborn(c) && dayCount - c.day <= 24 && hypot(c.x - camEx, c.z - camEz) < 34) put(c); }
  // A low branch at the edge of the trees, near where they were last seen.
  function boughNear(at) {
    let b = null; for (const t of treeCanopies) { if (t.felled || t._fell || /palm|dragon/.test(t.sp || '') || treeTall(t) < 3) continue; const d = hypot(t.x - at.x, t.z - at.z); if (d < 60 && (!b || d < b.d)) b = { d, t }; } if (!b) return null; const T = b.t; let m = null;
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8, x = T.x + sin(a) * 1.56, z = T.z + cos(a) * 1.56, g = gy(x, z); if (abs(g - gy(T.x + sin(a), T.z + cos(a))) > .4 || g < SEA + .2 || !standOK(floor(x), groundY(floor(x), floor(z)) + 1, floor(z)) || cameraBlocked63(x, g + 1, z)) continue; let n = 0;
      for (let k = 0; k < 8; k++) { const u = x + sin(k * PI / 4) * 2.3, v = z + cos(k * PI / 4) * 2.3; if (!cameraBlocked63(u, g + 1.4, v) && lawLOS(x, g + 1.4, z, u, g + 1.4, v) && !lisunaLensInTree(u, g + 1.4, v)) n++; }
      if (!m || n > m.n) m = { n, a, y: g, stand: { x, y: g + .02, z }, x: T.x + sin(a) * 1.14, z: T.z + cos(a) * 1.14 };
    }
    return m;
  }

  // ---------- her days: asked, answered, noticed ----------
  let run = null;
  // Who has said what, and what she has thought: once each. Kept with the record, so it rolls back with it.
  const did = k => rec().seen?.[k] || 0, mark = k => edit(r => { (r.seen ??= {})[k] = today() || 1; });
  const called = e => idOf(e) === MOTHER ? 'Mother' : nameOf(e);
  function start(ctx, p, L, id, resume, dry, reachable) {
    if (!api.on) return null;
    enter(ctx.story, resume); (p.people16 ??= {}).op ??= {};
    const full = id === 'later16'; if (full) news();   // the three days of her first act have their own words: only the row in her menu
    const home = L.start, hour = () => hourOf(p.tod);
    let line = '', lineT = 0, next = 2, scan = 0, askAt = null, asked = null, A = null, chat = null, owes = false, kin = null, told = false, mine = false, falls = false;
    const say = (who, t, s) => { line = (who ? who + ' · ' : '') + t; lineT = s || max(5, min(10, 2.5 + t.length * .055)); };
    const spend = n => { const h = hour(), a = h < 6 ? h + 24 : h, b = min(a + n, 28.9); p.tod = todOf(b % 24); p.hours = (p.hours || 0) + b - a; HH.openBody16?.pass(p, b - a, false); };
    if (p.late16h) { const n = p.late16h; delete p.late16h; spend(n); }   // the walk to the strand on her third morning came out of this day
    // The prompt is put together once, when somebody else is standing there.
    let hinted = null, hintWork = false, prompt = '';
    const hintOf = (e, work) => { if (e !== hinted || work !== hintWork) { hinted = e; hintWork = work; prompt = 'Y / E · ' + (work ? 'Work next to ' : '') + called(e); } return prompt; };
    const roof = e => { const M = ent(MOTHER) || ent(HERS); let h = null; try { h = M && household72(M); return !!h && !!e && household72(e) === h; } catch (_) { return false; } };   // under the same roof as she is
    const spot = () => askAt || (askAt = openBy(home));
    const family = k => rec().losses.find(l => l.kin.includes(k) && (l.st === 'cut' || l.st === 'kept') && dayCount - (l.told || l.day) <= 12) || null;
    // Twice a second: who is near, who has something to ask, who has something to say.
    function look(h) {
      const l = due(h); asked = l && (h >= 6 && h < 9.2 || h >= 17.4 && h < 22.5) ? l : null; { const was = A; A = asked ? askerOf(asked) : null; if (A && !was) askAt = null; } if (A && dist(P, spot()) < 60) mine = true;   // at our door, first thing or at the end of the day
      grieve(); tidy(A && !told ? A : null); chat = null; owes = false; kin = null; falls = false; const as = l && askerOf(l), work = rec().worked !== dayCount && h > 7 && h < 18.5; let best = 2.5, seen = null, bs = 5.2, has = null; if (next > 0) next -= .5; const talk = lineT <= 0 && next <= 0;
      const turned = rec().losses.some(l => l.real === 'pale' && l.f === 'missing');
      for (const e of ents) {
        if (e._dyT !== undefined && !e.dead) falls = true;
        if (turned && e.type === 'husk' && e.turnedName && !e.dead && hypot(e.x - P.x, e.z - P.z) < 26 && lawLOS(P.x, P.y + 1.5, P.z, e.x, e.y + 1.4, e.z)) { const l = rec().losses.find(l => l.real === 'pale' && l.f === 'missing' && l.full === e.turnedName); if (l) { change(l.k, { f: 'pale', real: '' }); knows(l.k); } }   // she has seen for herself
        if (e.type !== 'villager' || e.dead || e.hidden || !native(e) || (e.v.age ?? 30) < 12) continue; const d = hypot(e.x - P.x, e.z - P.z); if (d > 5.2 || abs(e.y - P.y) > 2.4) continue;
        if (talk && d < bs) { const r = remark(e, idOf(e)); if (r && !r.t) mark(r.key); else if (r) { bs = d; seen = e; has = r; } }   // the nearest who still has something to say
        if (d < 2.5 && !e.v.sleeping && grown(e)) { if (e === as) { chat = e; owes = true; kin = null; } else if (work && !owes && d < best) { const f = family(idOf(e)); if (f) { best = d; chat = e; kin = f; } } }   // whoever has a question first, then the nearest of the family
      }
      if (seen) {
        const r = has; mark(r.key); next = 9;
        const said = r.t.startsWith('“'); say(said ? called(seen) : '', r.t); if (said) try { speakNow835(seen, r.t); } catch (_) {}
      }
    }
    function tick(dt, leg, b, held, use) {
      const h = hour(); if (lineT > 0) lineT -= dt; if (falls) dyingTick(dt);   // the island's clock stands still in her days (008): without this, somebody who dies near her stays on their feet
      if (going) { const g = going; going = ''; return 'hair:' + g; }
      if (!full) return undefined;
      if ((scan -= dt) <= 0) { scan = .5; look(h); if (lineT <= 0) { step16(h); if (lineT <= 0) thoughts(); } }
      let hint = '';
      if (A) {
        const d = dist(P, spot()); if (d < 2.7) { hint = hintOf(A, false); if (use) return 'hair:ask'; }
        else if (d < 20 && !told) { told = true; say('', idOf(A) === MOTHER ? 'Mother’s waiting for me outside. There’s something in her lap.' : roof(A) ? called(A) + '’s outside our door. ' + They(A) + ' ' + have(A) + 'n’t come in to eat.' : called(A) + ' is standing outside our door. ' + They(A) + ' ' + have(A) + 'n’t knocked.', 7); }
      }
      if (!hint && chat && owes) { hint = hintOf(chat, false); if (use) return 'hair:ask'; }
      if (!hint && chat && kin) { hint = hintOf(chat, true); if (use) { helper = idOf(chat); return 'hair:work'; } }
      if (hint || lineT > 0) leg.hint = hint || line;
      return hint ? '' : undefined;
    }
    // Two days on, something is on the step.
    function step16(h) {
      if (dist(P, home) > 7) return; const c = LAST(), k = rec().losses.find(l => l.st === 'kept' && l.ans === 'notfamily' && dayCount - l.told >= 2 && dayCount - l.told < 9 && !did('bowl:' + l.k));
      if (k && (!c || k.told >= c.day)) { const a = ent(k.asker); mark('bowl:' + k.k); if (a && !roof(a)) { edit(r => { r.step = { m: 'bowlUp16', day: dayCount }; }); return say('', 'Our bowl’s back on the step. I’d forgotten ' + nameOf(a) + ' had it. It’s been washed.', 9); } }
      if (c && !c.little && bare(c) && c.k !== 'aulinai' && dayCount - c.day >= 2 && dayCount - c.day < 9 && !did('strip:' + c.k)) { mark('strip:' + c.k); edit(r => { r.step = { m: 'strip16', day: dayCount }; }); say('', 'Somebody’s left a piece of soft hide on our step. I think it’s for the back of my neck.', 9); }
    }
    function thoughts() { const c = LAST(); if (c && !c.little && dayCount > c.day && dayCount - c.day <= 4 && cm() < 38 && !did('tie:' + c.k)) { mark('tie:' + c.k); say('', cm() < 20 ? 'I reach back to tie it. There’s nothing to tie.' : 'I reach back for the rest of it. My hand shuts on nothing.', 7); } }

    // ---------- drawn in her day ----------
    function draw() {
      if (TROD.on && dist(P, TROD) > 30) trod(null);
      if (A && mine && dist(P, spot()) < 60) { const q = spot(); trod(q); c117CastEnt(A, q.x, gy(q.x, q.z), q.z, yaw(q, dist(P, q) < 9 ? P : home), 'hairOffer16', { held: HIDE }); }
      const s = rec().step; if (s && dayCount - s.day <= 3 && dist(P, home) < 40) { const q = spot(), x = home.x + (q.x - home.x) * .3, z = home.z + (q.z - home.z) * .3; c117Put(s.m, c117TRS(x, gy(x, z) + .01, z, .6, 0, 0, 1)); }
      leftHair();
    }
    const fire = () => {   // the last answer first, and one evening is one evening
      if (rec().sat === dayCount) return null; let b = null;
      for (const l of rec().losses) if ((l.st === 'cut' || l.st === 'kept') && !l.fire && l.k !== 'aulinai' && dayCount - (l.told || 0) <= 5 && (l.told < dayCount || p.tod >= .56) && (!b || l.told >= b.told) && l.kin.some(k => ent(k))) b = l;
      return b;
    };
    function play(r, stage, view, back) { A = null; try { scenes({ ctx, L, p, stage, view, back, spend, hour, home, spot, fire })[r.slice(5)](); } catch (e) { fail(e); SAW.on = false; tight = false; fit(); back(); } }   // never left standing in an empty frame

    // ---------- "My hair", in a moment to herself ----------
    function menu(choices, back) { choices.push(['My hair', () => page(back)]); }
    // Why there is no blade on this page, or where it is. Nothing, for two weeks after she has answered for somebody.
    function why(l) {
      const r = rec(); if (r.losses.some(q => q.st === 'later' && (q.k === 'aulinai' || q.asker === MOTHER))) return 'The blade’s on the shelf.';
      if (l || r.cuts.some(c => dayCount - c.day < 14) || r.losses.some(q => q.st === 'kept' && dayCount - (q.told || 0) < 14)) return '';
      return !full && ctx.story.strand && !lossOf('aulinai') ? 'I haven’t told Mother yet.' : 'You don’t cut it for the heat.';
    }
    function page(back) {
      const s = worn(), row = rowOf(s), l = full ? owed() : null, v = cm(), w = why(l), rows = STYLES.filter(q => q[3] && q[0] !== s && fits(q[0])).map(q => [q[3], () => { wear(q[0]); page(back); }]);
      const text = words(v) + (rec().cuts.length || v < 45 || v > 76 ? '' : ' The ends are blunt, where the blade went.') + (s && row && row[4] && v >= 20 ? ' ' + row[4] : '') + (w ? '\n\n' + w : '');
      if (l) rows.unshift(['Ask ' + called(askerOf(l)) + ' for the blade.', () => { going = 'self'; back(); }]);
      rows.push(['Leave it.', back]); ctx.scene('My hair', 'Lisuna', text, 'guard', rows.map(q => [q[0], () => { seeOff(ctx); q[1](); }])); seeOn(ctx, s, v);
    }
    // Before she lies down: nobody goes to bed with the question unasked, and a place at the fire comes after it.
    function evening(go) { if (!full) return false; if (due(hour())) going = 'ask'; else if (fire()) going = 'fire'; else return false; go(); return true; }
    function stop() { if (run === me) run = null; SAW.on = false; SEE.on = false; if (typeof HANK16 !== 'undefined') HANK16.eye = null; }
    const me = { tick, draw, menu, play, evening, stop, p, page, look: see, get line() { return lineT > 0 ? line : ''; }, state: () => ({ hour: hour(), due: due(hour())?.k || null, owed: owed()?.k || null, at: { ...spot() }, home: { x: home.x, y: home.y, z: home.z }, asker: A ? idOf(A) : null, chat: chat ? idOf(chat) : null, fire: fire()?.k || null }) };
    return run = me;
  }
  let helper = null;
  const HIDE = { m: 'hide16', hand: 'r', off: [0, -.05, -.03] };
  // The story she is living carries the working copy. A new day takes what is true now; a checkpoint brings back its own.
  function enter(story, resume) {
    settle16();
    if (story === shown && story.hair16 === R) return;
    if (resume && story.hair16 && story.hair16.v === 1) R = story.hair16; else { base = copy(rec()); R = story.hair16 = copy(rec()); }
    shown = story; fit();
  }
  // Her day is over (055zzzzo): what is true in it is what is true now, and nothing of it is carried into the next one.
  function leave() { try { HANK16.done(); } catch (_) {} shown = null; base = null; ahead = 0; going = ''; trod(null); }

  // ---------- scenes ----------
  const head = (q, h = 1.35) => ({ x: q.x, y: gy(q.x, q.z) + h, z: q.z }), face16 = (H, w) => H.talk(w);
  // A lens that sees every head over the ground, clear of trees, trunks and crates. Worked out once a shot. If there is no good place, view() (055zzzc) looks for one its own way.
  const AIM = new Map();
  function lens(H, view, key, heads, d, hgt = .25, drop = .4, face) {
    let q = AIM.get(key);
    if (!q) {
      if (AIM.size > 40) AIM.clear(); const n = heads.length, t = { x: 0, y: 0, z: 0 }; for (const e of heads) { t.x += e.x / n; t.y += e.y / n; t.z += e.z / n; }
      const line = yaw(heads[0], heads[n - 1]); let best = null;
      for (const r of [d, d * 1.35, d * .8, d * .62]) for (let i = 0; i < 24; i++) {
        const a = i * PI / 12, x = t.x + sin(a) * r, z = t.z + cos(a) * r, g = gy(x, z), y = max(t.y + hgt, g + .8); if (y - t.y > 1.6 || y - g > 2.5 || cameraBlocked63(x, y, z) || lisunaLensInTree(x, y, z) || logGap(x, y, z) < .45) continue;
        let lost = 0; for (const e of heads) if (!lawLOS(x, y, z, e.x, e.y, e.z)) lost++; else for (let k = 1; k < 8; k++) { const u = k / 8; if (gy(x + (e.x - x) * u, z + (e.z - z) * u) + .12 > y + (e.y - y) * u) { lost++; break; } }
        if (lost && best && best.v > 2 - lost * 5) continue; let hid = lost * 5;   // a head behind a wall or the ground: only if there's nowhere better
         for (const e of heads) hid += hypot(e.x - x, e.z - z) < 1.45 ? 2 : lisunaTrunkBetween(x, z, e.x, e.z) ? 3 : logAcross(x, y, z, e.x, e.y - .7, e.z) ? 1.6 : lisunaGrowthBetween(x, y, z, e.x, e.y, e.z) ? 1 : 0;
        const v = -hid + (n > 1 ? abs(sin(a - line)) * 1.4 : 0) - abs(r - d) * .5 - (y - t.y - hgt) - (crowded(x, y, z, .55) ? 1.3 : 0) - infront(x, y, z, t) * .6 + (face == null ? 0 : cos(a - face) * .9); if (!best || v > best.v) best = { v, a, r, h: y - t.y, x, y, z, sure: hid < 1.7 };
      }
      AIM.set(key, q = best ? { t, ...best, look: { x: t.x, y: t.y - drop, z: t.z } } : { t, a: n > 1 ? line + PI / 2 : (face ?? 0), r: d, h: hgt });
    }
    if (q.sure) H.camera(q.x, q.y, q.z, q.look); else view(H, key, q.t, q.r, q.h, q.a, drop);
  }
  // ---------- the picture of "My hair" ----------
  // It was taken from two metres off, with her small and low in it, and nobody could see what they chose. Now, as with Mateo at his reflection (055zy): a portrait lens, head and shoulders, or as far down
  // as the hair comes; from the front for what shows in front, from behind her shoulder for what she wears at the back, and then she turns her face to it. The free part of the screen is measured: on a phone
  // held upright the rows take the lower half, and her head and shoulders fill the upper one; long hair runs on down behind the words. The right stick, or a finger, goes round her. Shut in by a wall, the lens opens instead of cutting her head off. SIDE: how far round from her face, how much of her length the style hangs down, and 1 where it all hangs on her left.
  const SIDE = { '': [.62, .74], 'tied-back': [1.75, .9], 'temple-plaits': [.66, .74], 'loose-long': [.95, .84], 'slick-braid': [2.12, .94], 'two-braids': [.42, .92], 'pinned-braid': [.85, .8, 1], 'wound-knot': [1.95, 0], cropped: [.72, 0], 'close-curls': [.72, 0], 'short-curls': [.72, 0] };
  const LAMP = [1, .78, .58], RIM = [1, .67, .40];
  const SEE = { on: false, seen: 0, t: 0, side: 1, f: 0, a: 0, to: 0, e: .36, eTo: .36, turn: 0, tilt: 0, low: .8, fov: .6, drag: null, at: '', foot: '' }, seeAt = { x: 0, y: 0, z: 0 };
  function seeOff(ctx) { SEE.on = false; SEE.left = true; SEE.drag = null; if (SEE.foot) { try { ctx.el('footer').textContent = SEE.foot; } catch (_) {} SEE.foot = ''; } }
  function seeOn(ctx, s, v) {
    const q = SIDE[s || ''] || SIDE[''], old = SEE.on || performance.now() - SEE.seen < 400; SEE.on = true; SEE.at = ''; SEE.want = q[0]; SEE.only = q[2] || 0; SEE.eTo = cl(q[1] * v * .0079 + .045, .37, .80); if (!old) SEE.fresh = true; SEE.turn = SEE.tilt = 0;
    try {   // where the words and the rows begin, once a page: her face is never under them
      const H = innerHeight || 1, up = innerWidth < H, a = ctx.el('nav').getBoundingClientRect(), b = ctx.el('h2').getBoundingClientRect(), c = min(a.height ? a.top : H, b.height ? b.top : H) / H; SEE.low = up ? cl(c - .015, .36, .8) : cl(c + .22, .84, 1);
      const f = ctx.el('footer'); if (!SEE.foot) SEE.foot = f.textContent || ' '; f.textContent = matchMedia('(pointer:coarse)').matches ? 'Drag · Turn' : 'Right stick · Turn';
    } catch (_) {}
  }
  // How far off a lens may stand in clear air on the line w, out of d: 1, .86, .72, or 0. Under a crown everything counts as in the tree, so there the leaves are not asked; a trunk always is.
  function seeClear(x, y, z, w, d, under) {
    for (const k of [1, .86, .72]) { const r = d * k, ex = x - sin(w) * r, ez = z - cos(w) * r; if (cameraBlocked63(ex, y, ez) || y < gy(ex, ez) + .3 || lisunaTrunkBetween(ex, ez, x, z)) continue; if (!under && (lisunaLensInTree(ex, y, ez) || lisunaGrowthBetween(ex, y, ez, x, y, z))) continue; let ok = true; for (let t = .25; ok && t < 1; t += .15) ok = !cameraBlocked63(x + (ex - x) * t, y, z + (ez - z) * t); if (ok) return k; }
    return 0;
  }
  // Which way she sits: she turns so that the lens has clear air, the light on what it looks at, and some distance behind her. Asked once, and again only when the next style's side is shut in.
  function seePlace(eye, d) {
    const under = lisunaLensRoom(P.x, eye, P.z) < 0, sd = sunDir(), rate = w => { const k = seeClear(P.x, eye, P.z, w, d, under); if (!k) return -1; let v = k + (-sin(w) * sd[0] - cos(w) * sd[2]) * .16; for (const b of [1.6, 3.4, 6]) if (!cameraBlocked63(P.x + sin(w) * b, eye, P.z + cos(w) * b)) v += .05; return v; };
    if (SEE.only) SEE.side = SEE.only; if (!SEE.fresh && rate(SEE.f + SEE.want * SEE.side) > .75) { SEE.to = SEE.want * SEE.side; return; }
    let best = -9; for (let i = 0; i < 12; i++) for (const g of [1, -1]) { if (SEE.only && g !== SEE.only) continue; const f = P.yaw + i * PI / 6, v = rate(f + SEE.want * g) + (SEE.want > 1.2 ? .3 * rate(f + .62 * g) : .3 * rate(f + 2.12 * g)) - (g === SEE.side ? 0 : .02) - .004 * i; if (v > best) { best = v; SEE.f = f; SEE.side = g; } }
    SEE.a = SEE.to = SEE.want * SEE.side; SEE.e = SEE.eTo; SEE.head = null; SEE.t = 0; SEE.fresh = false; faces(SEE.f);
  }
  const faces = yaw => { try { const q = nat95State(c117Dna('Lisuna').dna.uid); q.bodyYaw = q.headYaw = yaw; q.bodyW = 0; } catch (_) {} };   // a cut, not a turn on the spot (see cutTo)
  function see(h) {
    if (!SEE.on) { if (SEE.left) { SEE.left = false; HANK16.eye = null; faces(P.yaw); } return false; } grips();
    const now = performance.now(), asp = (innerWidth || 16) / (innerHeight || 9), dt = min(.05, (now - SEE.seen) / 1000), up = asp < 1, top = up ? .045 : .07; SEE.seen = now; SEE.t += dt;
    const g = typeof padGet === 'function' ? padGet() : null, rx = g?.axes?.[2] || 0, ry = g?.axes?.[3] || 0; if (abs(rx) > .16) SEE.turn += rx * dt * 1.9; if (abs(ry) > .16) SEE.tilt = cl(SEE.tilt - ry * dt * .8, -.22, .50);
    const E = HANK16.eye || (HANK16.eye = { of: c117Dna('Lisuna').dna.castId, x: 0, y: 0, z: 0, n: 0 }), m = E.n && abs(E.y - P.y - SEE_TOP) < .5 ? E.y : P.y + SEE_TOP; SEE.crown = SEE.t < .15 || !(abs(SEE.crown - m) < .3) ? m : SEE.crown + (m - SEE.crown) * min(1, dt * 7);   // where the top of her head was drawn: her legs find the ground for themselves, so it isn't where she was put
    const crown = SEE.crown, eye = crown - .13, tall = e => (up ? min(e, .36) : e) * 1.04 / (SEE.low - top), base = (up ? 46 : 34) * PI / 180;
    if (SEE.at !== SEE.want + '|' + up) { SEE.at = SEE.want + '|' + up; seePlace(eye, tall(SEE.eTo) / 2 / Math.tan(base / 2)); }
    SEE.e += (SEE.eTo - SEE.e) * (1 - Math.exp(-dt * 3.4)); SEE.a += (SEE.to - SEE.a) * (1 - Math.exp(-dt * 3.4));
    const Hv = tall(SEE.e), d = Hv / 2 / Math.tan(base / 2), a = SEE.a + SEE.turn + (S.reduce ? 0 : .05 * sin(SEE.t * .42)), w = SEE.f + a; let r = d;
    for (let i = 0; i < 5; i++) { const ex = P.x - sin(w) * r, ez = P.z - cos(w) * r; if (!cameraBlocked63(ex, eye, ez) && !cameraBlocked63((P.x + ex) / 2, eye, (P.z + ez) / 2)) break; r *= .86; }
    SEE.r = SEE.r > 0 && SEE.t > .1 ? SEE.r + (r - SEE.r) * (1 - Math.exp(-dt * 6)) : r; r = SEE.r; SEE.fov = 2 * Math.atan(Hv / 2 / r);   // pushed in by a wall it opens the lens: the picture stays whole
    // From behind she looks round at it over her shoulder, as far as a neck goes
    const back = atan2(sin(a), cos(a)), turn = cl(back * .62, -1, 1) * smooth16(.75, 1.3, abs(back)); SEE.head = SEE.head == null ? turn : SEE.head + (turn - SEE.head) * (1 - Math.exp(-dt * 4));
    c117Cast('Lisuna', P.x, P.y, P.z, SEE.f, 'hairSee16', { k: SEE.head });
    // After dark there's a lamp by her, on the lens's side and low, and what is left of the evening fire behind her: it finds the edge of her hair, which is all that parts dark hair from a dark hill.
    { const hr = run ? hourOf(run.p.tod) : 12; if (hr >= 18.1 || hr < 6.5) { c117Light(P.x - sin(w + .8) * .95, eye + .05, P.z - cos(w + .8) * .95, 3.2, LAMP, .74, true); c117Light(P.x - sin(w + 2.5) * 1.05, eye + .42, P.z - cos(w + 2.5) * 1.05, 2.6, RIM, 1.12, true); } }
    const mid = crown + top * Hv - Hv / 2, off = up ? 0 : .045 * Hv * asp, x = P.x - sin(w) * r, z = P.z - cos(w) * r; seeAt.x = P.x + cos(w) * off; seeAt.y = mid; seeAt.z = P.z - sin(w) * off;
    h.camera(x, max(mid + (eye - mid) * .75 + SEE.tilt * r * .8, gy(x, z) + .26), z, seeAt); return true;
  }
  const smooth16 = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, SEE_TOP = .912;
  addEventListener('pointerdown', e => { if (SEE.on && !(e.target.closest && e.target.closest('button'))) SEE.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; }, true);
  addEventListener('pointermove', e => { const q = SEE.drag; if (!SEE.on || !q || q.id !== e.pointerId) return; SEE.turn += (e.clientX - q.x) * .009; SEE.tilt = cl(SEE.tilt + (e.clientY - q.y) * .003, -.22, .50); q.x = e.clientX; q.y = e.clientY; }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { SEE.drag = null; }, true);
  if (typeof camFovY === 'function') { const f = camFovY; camFovY = function (asp) { return SEE.on && performance.now() - SEE.seen < 4000 ? SEE.fov : frame16 - LENS.at < 2 ? LENS.fov : f.apply(this, arguments); };
    HH.on('render:before', () => { frame16++; }, { id: 'render@hairlen16', owner: 'claudeB', order: -9900 }); }
  let shot = 0;
  // People turn on the spot over a second or so (023). In a new picture they are already facing the way they face.
  function cutTo(o) {
    const stage = o.stage;
    o.stage = (fn, t) => { let first = true; stage(H => { fn(H); if (first || o.fresh) { first = o.fresh = false; for (const a of C117.cast) try { const q = nat95State(a.dna.uid); q.bodyYaw = q.headYaw = a.yaw; q.bodyW = 0; } catch (_) {} } }, t); };
  }
  // Where she stands and where they stand, for a talk.
  function pair(o, A, here) {
    const q = here ? { x: A.x, z: A.z } : o.spot(); let m = null, best = 9;
    const to = dist(P, q) < 6 && dist(P, q) > .6 ? atan2(P.x - q.x, P.z - q.z) : atan2(o.home.x - q.x, o.home.z - q.z);
    for (let i = 0; i < 12; i++) { const a = to + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, x = q.x + sin(a) * 1.35, z = q.z + cos(a) * 1.35, h = abs(gy(x, z) - gy(q.x, q.z)), v = h * 6 + Math.ceil(i / 2) * .2; if (h < .5 && standOK(floor(x), groundY(floor(x), floor(z)) + 1, floor(z)) && v < best && !trunkAt(x, z, 1.2)) { best = v; m = { x, z }; } }
    if (!m) m = { x: q.x + 1.3, z: q.z }; o.ctx.island.place({ x: m.x, y: gy(m.x, m.z) + .02, z: m.z }, q); return q;
  }
  function talkStage(o, A, q, wrapped, up) {   // up: she has got to her feet to fetch it
    const id = idOf(A), key = 'hair16' + ++shot, low = id === 'orig.soren-moss', lap = id === MOTHER && !up;
    o.stage(H => {
      const a = yaw(q, P); trod(q);
      c117CastEnt(A, q.x, gy(q.x, q.z), q.z, a, low ? 'ground16' : lap ? 'kneel' : 'hairOffer16', { talk: face16(H, nameOf(A)), held: wrapped && !low && !lap ? HIDE : undefined });
      c117Cast('Lisuna', P.x, P.y, P.z, a + PI, low ? 'ground16' : 'watch', { talk: H.talk('Lisuna') });
      if (low) c117Put('hide16', c117TRS((q.x + P.x) / 2, gy((q.x + P.x) / 2, (q.z + P.z) / 2) + .02, (q.z + P.z) / 2, a + 1, 0, 0, 1)); else if (lap) c117Put('hide16', c117TRS(q.x - sin(a) * .3, gy(q.x, q.z) + .52, q.z - cos(a) * .3, a + 1.2, 0, 0, 1));
      if (o.dark()) c117Light((q.x + P.x) / 2, gy(q.x, q.z) + 1.7, (q.z + P.z) / 2, 5, [1, .6, .32], .8, true);
      lens(H, o.view, key, low ? [head(q, .85), head(P, .85)] : [head(q, lap ? 1.05 : 1.4), head(P, 1.4)], up ? 2 : 2.5);
    }, o.tod());
  }
  // Said: when she has given her answer.
  const told = (l, ans) => change(l.k, { told: today(), ans });
  function question(o, l, A, self, done) {
    const w = nameOf(A), T = 'The blade', sc = (who, x, c) => o.ctx.scene(T, who, says(idOf(A), x), 'grief', c), again = l.st === 'later';
    edit(r => { r.asked = today(); }); change(l.k, { asker: idOf(A), asked: today() }); o.was = worn();
    const yes = ['“Yes.”', () => howFar(o, l, A, done)];
    const no = ['“No.”', () => sc(w, called(A) + ' waits.', [['“' + hes(l.s) + ' still mine.”', () => refuse('mine')], ...(l.k === 'aulinai' || l.k === MOTHER ? [] : [['“' + wasnt(l.s) + ' my family.”', () => refuse('notfamily')]]), ['Say nothing.', () => refuse('silent')]])];
    const notYet = () => { change(l.k, { st: 'later', again: today() + (buried(l) || l.f !== 'died' ? 3 : 1) }); sc(w, l.k === 'aulinai' ? '“It’ll be on the shelf,” Mother says.' : l.f === 'died' && !buried(l) ? '“Before the burying, then.” ' + called(A) + ' wraps it up again.' : '“I’ll ask you once more,” ' + called(A) + ' says. “Then I won’t.”', [['…', done]]); }, later = ['“Not yet.”', notYet];
    function refuse(ans) { const x = sayNo(l, A, ans); change(l.k, { st: 'kept', fire: 0 }); told(lossOf(l.k), ans); answered(lossOf(l.k), ans); sc(w, x, [['…', done]]); }
    const x = bringing(l, A, self);
    if (cm() <= 5) return sc(w, x, [['There’s nothing left to cut.', () => { change(l.k, { st: 'cut' }); told(l, 'cut'); answered(lossOf(l.k), 'cut', true); sc(w, called(A) + ' looks. “No,” ' + called(A) + ' says, and puts it away.', [['…', done]]); }]]);
    o.give = self ? done : notYet;   // the blade handed back unused: no answer when she asked for it herself, not yet when she was asked
    if (self) return sc(w, x, [['Unwrap it.', () => howFar(o, l, A, done)], ['Give it back.', done]]);
    const go = () => sc(w, x + (l.k === 'aulinai' && again ? '\n\n“Will you cut it for her?”' : ''), again ? [yes, no, ['Say nothing.', () => refuse('silent')]] : [yes, no, later]);
    if (again && !self) o.give = go;   // it has been put off once already: she still has to say
    if (l.k === 'aulinai' && !again) return sc(w, x, [['“I know now.”', () => sc(w, '“Yes,” Mother says. She waits a while. “Will you cut it for her?”', [yes, no, later])]]);
    go();
  }
  function howFar(o, l, A, done) {
    const v = cm(), T = 'The blade', w = nameOf(A), at = [['To my shoulders.', 35], ['To my jaw.', 22], ['All of it.', 0]].filter(q => !q[1] || v - q[1] >= 5);
    wear('slick-braid');   // fetched while she answers: the hair is pulled back for it
    if (v < 26) wear(null);
    o.ctx.scene(T, w, (l.k === 'aulinai' ? 'Mother opens the hide.' : called(A) + ' opens the hide.') + ' It’s black, and as long as my thumb. The light comes through it at the edge.\n\n“How far?”', 'grief', [...at.map(([t, n]) => [t, () =>
      o.ctx.scene(T, w, says(idOf(A), '“I’ll hold it. You cut.”'), 'grief', [['“Hold the end. Don’t look at me. Just hold it.”', () => cutting(o, l, A, n, true, done)], ['“I’ll do it by myself.”', () => cutting(o, l, A, n, false, done)]])]),
      ['Give it back.', () => { wear(fits(o.was) ? o.was : null); o.give(); }]]);
  }

  // ---------- the cut ----------
  const NAPE = 14, KEYS = { l: 0, r: 0, cut: 0, stop: 0, skip: 0 }, KEYMAP = { ArrowUp: 'l', KeyW: 'l', ArrowLeft: 'l', KeyA: 'l', ArrowDown: 'r', KeyS: 'r', ArrowRight: 'r', KeyD: 'r', Space: 'cut', Enter: 'cut', KeyB: 'stop', KeyY: 'skip' };   // Escape is the pause, as everywhere in her act (055zzzzx)
  if (typeof addEventListener === 'function') {
    const key = v => e => { const k = KEYMAP[e.code]; if (!k || !SAW.live) return; if (HH.story16?.open) { KEYS[k] = 0; return; } KEYS[k] = v; e.preventDefault(); e.stopImmediatePropagation(); };
    addEventListener('keydown', key(1), true); addEventListener('keyup', key(0), true); addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = 0; });
  }
  const label = v => v < 18 ? 'At my neck.' : v < 28 ? 'At my jaw.' : v < 40 ? 'At my shoulders.' : v < 52 ? 'Below my shoulders.' : 'Only the ends.';
  // Her hair from the nape, over the left shoulder, to her left hand, and on to whoever holds the end: HANK16 lays it out on the hands as they are drawn.
  const pull = (s, L, A, H) => HANK16.cutting(s, L, A, H), LAP = { id: 0, len: .3, floor: 0 }, LOCK = { id: 0, len: .3, floor: 0, left: false };
  // The lens of the cut. It stands almost in front of her, a little to the side her hair is on: from the other side her fist and her jaw hid the blade as soon as she cut close to her neck. It is a longer lens from further off, so that
  // whoever holds the end keeps their head in the picture, and it goes in as the blade does. On a phone held upright the heads and the hair are in the upper half, over the words and the buttons.
  // [how far round to her left, how far off, how high, what it looks at: to her left, up, ahead; and how much of the world is in the height of the picture]
  const SHOTS = { one: [.70, 1.12, .84, .11, .695, .10, .62], two: [.05, 1.72, .98, .24, .635, .17, 1.10], oneUp: [.70, 1.42, .92, .12, .52, .10, 1.18], twoUp: [.26, 2.12, 1.04, .33, .47, .26, 1.76] };
  const LENS = { at: -9, fov: .7, k: 0, seen: 0 }, lensAt = { x: 0, y: 0, z: 0 }; let frame16 = 0;
  const shotOf = held => SHOTS[(held ? 'two' : 'one') + (innerWidth < innerHeight ? 'Up' : '')];
  function cutLens(H, c, y, a, held) {
    const q = shotOf(held), now = performance.now(), dt = min(.05, (now - LENS.seen) / 1000), sa = sin(a), ca = cos(a); if (now - LENS.seen > 1500) LENS.k = 0; LENS.seen = now; LENS.k += ((SAW.cut ? 0 : SAW.k) - LENS.k) * (1 - Math.exp(-dt * 2.4));
    // In portrait the helper is closer to the camera. Keep her head in frame through the last stroke.
    const uprightPair = held && innerWidth < innerHeight, still = S.reduce || uprightPair;
    const slow = still ? 0 : min(1, SAW.t / 14) * .06, k = still ? 0 : LENS.k, d = q[1] * (1 - slow - .10 * k), l = q[3] + (.12 - q[3]) * k * .6, u = q[4] + (.61 - q[4]) * k * .6, f = q[5], sl = sin(q[0]) * d + l, sf = cos(q[0]) * d + f;
    lensAt.x = c.x - ca * l - sa * f; lensAt.y = y + u; lensAt.z = c.z + sa * l - ca * f; const x = c.x - ca * sl - sa * sf, z = c.z + sa * sl - ca * sf, h = max(y + q[2] - .10 * k, gy(x, z) + .3);
    LENS.fov = 2 * Math.atan((uprightPair ? max(q[6], .80 * innerHeight / max(1, innerWidth)) : q[6]) * (1 - .8 * slow - .30 * k) / 2 / hypot(d, h - lensAt.y)); LENS.at = frame16; H.camera(x, h, z, lensAt);
  }
  // Which way she faces, and where the lens stands: whatever is open.
  function frameOf(c, held) {
    const C = shotOf(held), L = held ? 1.06 : .88, G = held ? .34 : .30;
    let best = null;
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8; let v = 0;
      for (const [d, side, h] of [[cos(C[0]) * C[1] + C[5], -sin(C[0]) * C[1] - C[3], C[2]], [L, G, held ? .98 : .86], [1.35, .42, 1]]) {   // the cut, her lap, and the open air behind them
         const x = c.x - sin(a) * d + cos(a) * side, z = c.z - cos(a) * d - sin(a) * side, y = gy(c.x, c.z) + h; if (gy(x, z) + .5 > y || cameraBlocked63(x, y, z) || lisunaLensInTree(x, y, z) || logGap(x, y, z) < .4 || logAcross(x, y, z, c.x, gy(c.x, c.z) + .4, c.z)) { v = -9; break; } if (lawLOS(x, y, z, c.x, gy(c.x, c.z) + .8, c.z)) v += 1; if (crowded(x, y, z, .5)) v -= 1.2; }
      const hx = c.x - sin(a) * .5 - cos(a) * .6, hz = c.z - cos(a) * .5 + sin(a) * .6; if (held) v -= abs(gy(hx, hz) - gy(c.x, c.z)) * 2;
      // the sun or the lamp on her face, and something behind her that isn't a wall
      const bx = c.x + sin(a) * 4, bz = c.z + cos(a) * 4; if (cameraBlocked63(bx, gy(c.x, c.z) + .9, bz)) v -= .25;
      if (!best || v > best.v + .01) best = { a, v };
    }
    return best.a;
  }
  function cutting(o, l, A, want, held, done) {
    grips(); const c = o.spot(), v = cm(), top = max(NAPE + .1, v - 3), ctx = o.ctx, w = nameOf(A), a = frameOf(c, held), y = gy(c.x, c.z), key = 'hairCut16' + ++shot;
    ctx.island.place({ x: c.x, y: y + .02, z: c.z }, { x: c.x - sin(a), z: c.z - cos(a) });
    // Whoever holds the end kneels by her left knee, within reach of the hair, and faces it.
    const hx = c.x - sin(a) * .5 - cos(a) * .6, hz = c.z - cos(a) * .5 + sin(a) * .6, hy = gy(hx, hz), ha = yaw({ x: hx, z: hz }, { x: c.x - sin(a) * .235 - cos(a) * .345, z: c.z - cos(a) * .235 + sin(a) * .345 }), holder = held ? (d => d && (d.castId || d.uid))((() => { try { return dnaOf(A); } catch (_) { return null; } })()) : 0;
    Object.assign(SAW, { id: key, floor: y, fall: 0, on: false, live: true, a: 0, k: 0, n: 0, need: v < 22 ? 5 : 8, px: c.x, py: y, pz: c.z, s: v < 26 ? 0 : cl((max(want, NAPE) - NAPE) / (top - NAPE), 0, 1), v, off: 20, cut: false, skip: 0, t: 0, words: '', held }); tight = v >= 26; if (tight) wear('slick-braid');
    for (const k in KEYS) KEYS[k] = 0;
    // The door's lamp after dark; by day only what the ground throws back.
    const fill = a => { const d = o.dark(); c117Light(c.x - sin(a) * 1.1 + cos(a) * .7, y + 1.2, c.z - cos(a) * 1.1 - sin(a) * .7, 4, d ? [1, .62, .36] : [1, .88, .74], d ? 1.5 : .5, d); };
    const len = () => round(NAPE + SAW.s * (top - NAPE)), all = () => !want && SAW.s < .1; let was = 1, stopWas = true, moved = false;
    o.stage(H => {
      trod(c); c117Cast('Lisuna', c.x, y, c.z, a, 'hairCut16', { k: SAW.s, talk: H.talk('Lisuna'), face: SAW.on ? SHUT : undefined });
      if (held) c117CastEnt(A, hx, hy, hz, ha, 'hairEnd16', { talk: H.talk(w) });
      if (tight || v < 26) { HANK16.hands(0, 'orig.lisuna'); if (held) HANK16.hands(1, holder); HANK16.show(pull, SAW); }
      fill(a);
      cutLens(H, c, y, a, held);
    }, o.tod());
    ctx.scene('The cut', 'Lisuna', '', 'grief', []);
    const whole = s => s.replace(/ (?=\S)/g, '\u00a0').replace(/　　\u00a0/g, '　　 '), foot = whole((v < 26 ? '' : 'Left stick · Where　　 ') + 'Hold RT · Cut　　 B · Stop　　 Hold Y · Skip'),   // on a narrow screen a line breaks between two hints, never inside one
      was0 = ctx.el('footer').textContent, show = t => { if (t !== SAW.words) { SAW.words = t; ctx.el('p').textContent = t; } };
    ctx.el('footer').textContent = foot; show(label(len()));
    // For a hand on glass: the same three things as buttons, and a drag to find the place.
    const nav = ctx.el('nav'), btn = (t, k) => { const b = document.createElement('button'); b.textContent = t; b.onpointerdown = e => { e.stopPropagation(); KEYS[k] = 1; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { KEYS[k] = 0; }; nav.appendChild(b); };
    if (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches) { btn('Closer to my neck', 'l'); btn('Further from it', 'r'); btn('Hold to cut', 'cut'); btn('Stop', 'stop'); btn('Hold to skip', 'skip'); }
    // It gives: what is on her head falls to its new length, the rest stays in the hand; a breath to see it, then it is done.
    const finish = () => { SAW.on = false; SAW.cut = true; ctx.el('footer').textContent = was0; HANDS16.sound('brush'); if (SAW.skip > .9) { ctx.onFrame(null); return after(); } ctx.onFrame(dt => { SAW.fall += dt; if (SAW.fall > 1.1) { ctx.onFrame(null); after(); } }); };
    ctx.onFrame(dt => {
      const g = typeof padGet === 'function' ? padGet() : null, ax = g?.axes?.[1] || 0, bx = g?.axes?.[0] || 0, B = g?.buttons || []; SAW.t += dt;
      const sawing = (B[7]?.value > .35 || !!B[7]?.pressed || !!KEYS.cut) && SAW.t > .5, stop = !!B[1]?.pressed || !!KEYS.stop; SAW.skip = (B[3]?.pressed || KEYS.skip) && SAW.t > .4 ? SAW.skip + dt : 0;
      if (SAW.skip > .9) { SAW.k = 1; return finish(); }
      if (stop && !stopWas && !SAW.n) { ctx.onFrame(null); ctx.el('footer').textContent = was0; SAW.live = false; tight = false; fit(); wear(null); return howFar(o, l, A, done); }
      stopWas = stop;
      if (!SAW.n && v >= 26) { let m = abs(ax) > abs(bx) ? ax : -bx; if (abs(m) < .22) m = 0; m += KEYS.r - KEYS.l; if (m) { moved = true; SAW.s = cl(SAW.s + m * dt * .42, 0, 1); } show(all() ? 'All of it.' : label(len())); }
      SAW.on = sawing;
      if (sawing) {
        SAW.a += dt * 7.4; const side = sin(SAW.a) >= 0 ? 1 : -1;
        if (side !== was || !SAW.n) {
          was = side; SAW.n++; HANDS16.sound('rasp'); if (S.haptics !== false && PAD.on) try { rumble(.12, .3, 70); } catch (_) {}
          SAW.k = min(1, SAW.n / (SAW.need * 2)); ctx.el('footer').textContent = whole('Hold RT · Cut　　 Hold Y · Skip');
          if (SAW.n === 5) { if (held) { ctx.el('small').textContent = 'Lisuna'; show('“It’s not sharp enough.”'); } else show('I pull it tight, and it pulls back.'); }
          if (SAW.n === 11 && held) { ctx.el('small').textContent = w; show('“It never is.”'); }
          if (SAW.k >= 1) return finish();
        }
      }
    });
    api.saw = () => ({ s: +SAW.s.toFixed(3), k: +SAW.k.toFixed(2), n: SAW.n, cm: len(), all: all(), live: SAW.live, words: SAW.words });
    function after() {
      const to = all() || v < 22 ? 1.5 : len(), whole = to < 2, now = today(); SAW.on = false; SAW.live = false; SAW.cut = true;
      const off = v - to, less = off < 10, cut = { k: l.k, n: l.n, day: now, cm: to, off: +off.toFixed(1), all: whole, little: less, held: held ? idOf(A) : '', where: '' };
      edit(r => { r.cm = to; r.day = now; r.cuts.push(cut); if (r.cuts.length > 12) r.cuts.shift(); const q = r.losses.find(q => q.k === l.k); if (q) Object.assign(q, { st: 'cut', ans: 'cut', told: now, fire: 0 }); });
      answered(lossOf(l.k), 'cut', less); o.spend(whole ? 1 : .5); tight = false; wear(null);
      if (whole && v >= 22) return o.ctx.scene('The cut', 'Lisuna', 'Then the rest, a little at a time. ' + (held ? called(A) + ' does the back, where I can’t see.' : 'I do the back by feel.'), 'grief', [['…', lap]]);
      lap();
    }
    function lap() {
      const q = LAST(); LAP.id = key; LAP.len = max(.44, lock(q)); LAP.floor = y;
      o.stage(H => {
        trod(c); c117Cast('Lisuna', c.x, y, c.z, a, 'hairLap16', { talk: H.talk('Lisuna'), face: { lid: .35 } }); if (held) c117CastEnt(A, hx, hy, hz, ha, 'kneel', { talk: H.talk(w) });
        HANK16.hands(0, 'orig.lisuna'); HANK16.show(HANK16.lap, LAP); fill(a);
        const f = held ? 1.06 : .88, g = held ? .34 : .30; H.camera(c.x - sin(a) * f + cos(a) * g, y + (held ? .98 : .86), c.z - cos(a) * f - sin(a) * g, { x: c.x - sin(a) * .15, y: y + (held ? .50 : .45), z: c.z - cos(a) * .15 });   // near enough to see what lies in her lap; whoever is with her keeps their head
      }, o.tod());
      ctx.scene('The cut', 'Lisuna', bare(q) ? '“My neck’s cold.”' : 'There’s more of it than I thought.', 'grief', [['…', () => whereTo(o, l, A, done)]]);
    }
  }

  // ---------- where it goes ----------
  function whereTo(o, l, A, done) {
    grips(); const T = 'My hair', opts = [], b = bodyOf(l), under = buried(l), g = under ? graveOf(l) : null, mound = !g || g.kind === 'mound' || g.kind === 'ring', beach = o.ctx.island.site.beach || o.L.strand, q = LAST();
    const go = (label, where, at, text, hour = .5) => opts.push([label, () => {
      const bough = where === 'tree' && at ? boughNear(at) : null, near = where === 'body' || where === 'grave', s = bough ? bough.stand : at && ((near || where === 'strand') && beside(at) || (where === 'seen' || where === 'strand') && ground(at.x, at.z, .9, 14, 6, 3.4) || ground(at.x, at.z, .9, 4, 4) || where !== 'sea' && beside(at) || ground(at.x, at.z, .9, 9, 2)); let d = null;
      if (s) { if (bough) at = { x: bough.x, z: bough.z }; o.ctx.island.place(s, at); const e = max(.01, dist(s, at)), u = where === 'body' ? max(.55, e - .42) : where === 'strand' && at.lies ? max(.3, e - .42) : where === 'seen' || where === 'strand' ? .64 : .52; d = bough ? at : { x: s.x + (at.x - s.x) / e * u, z: s.z + (at.z - s.z) / e * u }; }
      edit(r => { const c = r.cuts[r.cuts.length - 1]; c.where = where; if (d && where !== 'sea' && where !== 'grave' && where !== 'kept') { c.x = +d.x.toFixed(2); c.z = +d.z.toFixed(2); if (bough) { c.a = +bough.a.toFixed(2); c.y = +bough.y.toFixed(2); } if (/stone/.test(text)) { c.stone = 1; c.r = +(yaw(P, d) + 2.2).toFixed(2); } } });
      try { event71('hair16', { for: l.full, left: where, where: d ? { x: d.x, y: gy(d.x, d.z), z: d.z } : undefined, witnesses: [] }); } catch (_) {}
      o.spend(hour); const key = 'left16' + ++shot;
      if (d) { const lie = { ...LAST(), x: d.x, z: d.z }; if (where !== 'sea') lie.where = bough ? 'tree' : 'seen'; let look = 0; if (where === 'body' && b && !b.own16) { look = 16; LIE.n = 0; try { LIE.uid = corpseDNA63(b).uid; } catch (_) { look = 0; } } o.stage(H => {
        // A few frames to see how the body lies; then she's beside the hand.
        if (look > 0) {
          if (!LIE.n && --look) return H.camera(P.x + 1.6, P.y + 1.5, P.z + 1.6, { x: d.x, y: P.y + .2, z: d.z });
          look = 0; const m = LIE.n ? atHand() : null; LIE.uid = 0;
          if (m) { o.ctx.island.place(m.s, m); d = at = m; lie.x = m.x; lie.z = m.z; lie.r = m.r; edit(r => { const c = r.cuts[r.cuts.length - 1]; c.x = +m.x.toFixed(2); c.z = +m.z.toFixed(2); c.r = +m.r.toFixed(2); }); } o.fresh = true;
        }
        const a = yaw(P, d); c117Cast('Lisuna', P.x, P.y, P.z, a, bough ? 'hairTie16' : where === 'grave' ? 'hairHold16' : 'hairPut16', { talk: H.talk('Lisuna') }); if (where !== 'grave') put(lie); else { LOCK.id = key; LOCK.len = lock(lie); LOCK.floor = gy(P.x, P.z); HANK16.hands(0, 'orig.lisuna'); HANK16.show(HANK16.inHand, LOCK); }
        if (at.lies) lying(at);
        lens(H, o.view, key, bough ? [head(P, 1.42), { x: d.x, y: bough.y + 1.3, z: d.z }] : [head(P, .85), { x: near ? at.x : d.x, y: gy(d.x, d.z) + .15, z: near ? at.z : d.z }], 2.1, .5, .36, bough ? undefined : at.lies ? at.lies.yaw : a);
        const k = o.dark(), v = AIM.get(key).a; c117Light(P.x + sin(v) * 1.1, P.y + 1.4, P.z + cos(v) * 1.1, 4.5, k ? [1, .62, .36] : [1, .88, .74], k ? 1.7 : .5, k);   // from the lens's side
      }, o.tod()); }
      o.ctx.scene(T, 'Lisuna', text, 'grief', [[d ? 'Go back.' : '…', () => { LIE.uid = 0; if (d) { const q = o.spot(); o.ctx.island.place({ x: q.x, y: gy(q.x, q.z) + .02, z: q.z }, o.home); } done(); }]]);
    }]);
    if (l.k === 'aulinai') { const s = strandOf(o); if (s) go('Take it down to the first strand.', 'strand', s, !s.there ? 'I put it down where she lay. The tide’s been over it.' : o.ctx.story.strand === 'cape' ? 'I put it under the edge of the ' + (o.ctx.story.strandWith === 'leaves' ? 'leaves' : 'cape') + ', where the stone is.' : 'I put it down beside her, on the dry side.', 1); }
    else if (l.k.startsWith('sister.') && !l.grave) go('Take it down to the rocks.', 'body', { x: l.x, z: l.z }, 'I put it down beside her. The flies go up, and come back.', 1);
    else if (under) go(mound ? 'Take it up to the stones.' : 'Put it in the grave.', 'grave', g, !g ? 'I carry it up there by myself, and put it under with them.' :   // no stone of their own to show: no picture of one
      mound ? dayCount - l.day <= 4 ? 'The stones are still clean underneath. I put it between two of them and set a third on top.' : 'I lift a stone at the edge and put it under. It doesn’t need to be deep.' :
      dayCount - l.day <= 4 ? 'The ground’s still loose. I push it down with my fingers until I can’t see it.' : 'I dig beside the stone with my hand. It doesn’t need to be deep.', 1);
    else if (b) go('Leave it with ' + him(l.s) + '.', 'body', { x: b.rx116 ?? b.cx ?? b.x, z: b.rz116 ?? b.cz ?? b.z }, dayCount === l.day ? 'I put it in ' + his(l.s) + ' hand and close the fingers. They open again.' : dayCount - l.day === 1 ? 'I put it across ' + his(l.s) + ' hand. The fingers won’t close.' : 'I put it down beside ' + him(l.s) + '. The flies go up, and come back.');
    else if (l.f === 'died') go('Keep it for the burying.', 'kept', null, 'I tie the end off. It can wait on the shelf.', .1);
    else if (l.f === 'pale') go('Tie it to a branch at the trees.', 'tree', l.x ? { x: l.x, z: l.z } : o.L.fold, 'I tie it about as high as ' + his(l.s) + ' hand would be.', 1);
    else go('Leave it where ' + he(l.s) + (l.s ? ' was' : ' were') + ' last seen.', 'seen', l.x ? l : null, 'I put a stone on it, for the wind.', 1);
    if (beach) go('Give it to the sea.', 'sea', beach, 'It floats. I thought it would sink. It goes out a little way, and comes back.', 1);
    o.ctx.scene(T, 'Lisuna', 'I tie it at one end, so it stays together.', 'grief', opts);
  }

  // Aulinai lies where Lisuna left her that evening, until somebody has carried her away. Her body is Mateo's to find (055zzza), so on her
  // third morning it is drawn here; once it is on the island's record the world draws it.
  function strandOf(o) {
    const s = o.L.aulinai, at = o.ctx.story.strandAt; if (!s) return null; const p = s.placed && props.find(p => p.tid === 'body' && p.victim === 'Aulinai');
    if (s.placed) return p ? { x: p.cx, z: p.cz, there: true } : { x: s.x + .5, z: s.z + .5, there: false };
    const g = at ? { x: at[0], z: at[1] } : ground(s.x + .5, s.z + .5, 0, 8, 4) || { x: s.x + .5, z: s.z + .5 }, yaw = at ? at[2] : 0, u = sin(yaw), v = cos(yaw), over = o.ctx.story.strand === 'cape' ? o.ctx.story.strandWith === 'leaves' ? 'coverLeaves16' : 'coverHide16' : '', body = [];
    for (let i = -4; i <= 4; i++) body.push({ x: g.x + u * i * .22, z: g.z + v * i * .22 }); const k = over ? HEADAT : .1;   // by her head, where the cover is; or by her hand
    return { x: g.x + u * k, z: g.z + v * k, there: true, body, lies: { x: g.x, z: g.z, dna: s.dna, yaw, over } };
  }
  function lying(at) {
    const q = at.lies, y = gy(q.x, q.z); C117.cast.push({ who: 'Aulinai', dna: q.dna, age: 19, x: q.x, y, z: q.z, yaw: q.yaw, pose: 'lie', k: 0, pale: { uid: q.dna?.uid ?? 19, k: ['tilt'] } });
    if (q.over) { const hx = q.x + sin(q.yaw) * HEADAT, hz = q.z + cos(q.yaw) * HEADAT; c117Put(q.over, c117TRS(hx, y + .005, hz, q.yaw, 0, 0, 1)); }
  }
  const HEADAT = -.42;   // lying down, her head is behind the way she faces

  const FIRE3 = [1, 1, 1], FLAMES = { add: true, tint: [1, .33, .07], a: .5 };
  function scenes(o) {
    cutTo(o);
    o.dark = () => { const h = o.hour(); return h >= 18.1 || h < 6.5; }; o.tod = () => o.p.tod;
    const talk = self => { const h = o.hour(), l = self ? owed() : due(h) || owed(), A = l && askerOf(l); if (!A) return o.back(); const q = pair(o, A, !A.hidden && dist(A, P) < 3.4 && abs(A.y - P.y) < 2); talkStage(o, A, q, true); question(o, l, A, self, o.back); };
    return {
      ask: () => talk(false), self: () => talk(true),
      // An hour next to one of the family. It does more than anything she could say.
      work() {
        const A = ent(helper), l = A && rec().losses.find(l => l.kin.includes(helper) && (l.st === 'cut' || l.st === 'kept')); if (!A || !l) return o.back(); const a = called(A), q = pair(o, A, true), key = 'work16h' + ++shot; edit(r => { r.worked = dayCount; });
        const n = change(l.k, { helped: (l.helped || 0) + 1 }).helped, cold = l.ans === 'notfamily' && n < 3;
        o.stage(H => {
          const a = yaw(q, P), m = { x: (q.x + P.x) / 2, z: (q.z + P.z) / 2 }; trod(m); c117CastEnt(A, q.x, gy(q.x, q.z), q.z, a, 'hairWork16', { talk: H.talk(nameOf(A)) }); c117Cast('Lisuna', P.x, P.y, P.z, a + PI, 'hairWork16', { k: 1.4, talk: H.talk('Lisuna') });
          c117Put('mat16h', c117TRS(m.x, gy(m.x, m.z) + .012, m.z, a + PI, 0, 0, .8)); lens(H, o.view, key, [head(q, .85), head(P, .85)], 2.3, .35);
        }, o.tod());
        think(helper, l.ans === 'notfamily' ? 1 : .5, .5, .5); const t = l.ans === 'cut' ? (n > 1 ? a + ' has already put the work out for two.' : a + ' moves over, and gives me the heavy end.\n\nNeither of us says ' + his(l.s) + ' name.') :
          cold ? (n < 2 ? a + ' takes the good half inside. I do what’s left.' : a + ' works. I work next to ' + him(sexOf16(A)) + '.') : l.ans === 'notfamily' ? a + ' puts something down in front of me without looking round. It’s half a flatbread.' : a + ' works. I work next to ' + him(sexOf16(A)) + '.';
        o.ctx.scene('Work', 'Lisuna', t, 'guard', [['Stay an hour.', () => { o.spend(1); o.back(); }], ['Go.', o.back]]);
      },
      // The evening after: who has kept a place for her.
      fire() {
        const l = o.fire(); if (!l) return o.back(); edit(r => { r.sat = dayCount; }); change(l.k, { fire: dayCount }); const K = l.kin.map(ent).filter(e => e && grown(e)).slice(0, 3), c = openBy(o.home), y = gy(c.x, c.z), key = 'fire16h' + ++shot, cut = l.ans === 'cut';
        for (const id of ['orig.amara-vale', 'orig.toma-fen', 'orig.willa-reed']) if (K.length < 3 && id !== l.k) { const e = ent(id); if (e && !K.includes(e)) K.push(e); }
        const me = { x: c.x + .2, z: c.z - 1.55 }; o.ctx.island.place({ x: me.x, y: gy(me.x, me.z) + .02, z: me.z }, c); const gap = l.ans === 'notfamily', seats = [head({ x: c.x, z: c.z + 1.5 }, .85), head({ x: c.x - 1.34, z: c.z + .68 }, .85), head({ x: c.x + 1.34, z: c.z + .68 }, .85), head(c, .7), head(me, gap ? 1.35 : .85)];
        o.stage(H => {
          K.forEach((e, i) => { const a = -1.1 + i * 1.1, x = c.x + sin(a) * 1.5, z = c.z + cos(a) * 1.5; c117CastEnt(e, x, gy(x, z), z, yaw({ x, z }, c), idOf(e) === 'orig.willa-reed' ? 'hairRest16' : 'eat16', { talk: H.talk(nameOf(e)) }); });   // her long cloak stands up round her head when she sits on the ground
          c117Cast('Lisuna', me.x, gy(me.x, me.z), me.z, yaw(me, c), gap ? 'watch' : 'ground16', { talk: H.talk('Lisuna') }); if (gap) c117Put('basket16h', c117TRS(c.x + .15, gy(c.x + .15, c.z - 1.02), c.z - 1.02, .4, 0, 0, 1)); else c117Put('bowlUp16', c117TRS(c.x + .15, gy(c.x + .15, c.z - .95) + .005, c.z - .95, 0, 0, 0, 1.15));
          const t = performance.now() / 1000, f = S.reduce ? 1 : 1 + .06 * sin(t * 9) + .04 * sin(t * 23); FIRE3[0] = FIRE3[2] = .4 * f; FIRE3[1] = .4 * f * (1 + .1 * sin(t * 7)); c117Put('hearth16h', c117TRS(c.x, y, c.z, 0, 0, 0, 1)); c117Put('fireBig', c117TRS(c.x, y + .03, c.z, t * .3, 0, 0, FIRE3), FLAMES);
          c117Light(c.x, y + .55, c.z, 6, [1, .55, .25], 1.9, true); trod(c, 6.2); lens(H, o.view, key, seats, 3.4, .6);
        }, todOf(20));
        const t = cut ? 'They’ve left a space. There’s a bowl in it.' : gap ? 'There’s no space tonight. Somebody’s basket is where I sit.\n\nI eat standing up.' : l.ans === 'mine' ? (l.f === 'died' ? 'There’s a space, and ' + herName(l) + '’s bowl is still in it.' : 'There are two bowls in my space. One of them’s for ' + herName(l) + '.') : 'There’s a space. They look at it, and then at my hair, and then at the food.';
        o.ctx.scene('The fire', 'Lisuna', t, 'warm', [[gap ? 'Go home.' : 'Sit down.', () => { const h = o.hour(); if (h < 20.4) o.spend(20.5 - h); o.back(); }]]);
      }
    };
  }

  // ---------- Aulinai: only if Lisuna found her (055zzzc, the third morning) ----------
  // Mother has said "Then she isn't missing. I will move her name." If she wasn't found, nothing happens and nothing is said.
  function mother(ctx, story, L, stage, view, then) {
    try {
      const A = ent(MOTHER); enter(story, !!story.hair16); if (!api.on || !story.strand || !A || lossOf('aulinai')) return then();
      let s0 = null; try { s0 = HH.shore18.state(); } catch (_) {} ahead = max(dayCount, (s0?.firstArrival || dayCount || 1) + 2);   // the third morning, on his clock
      edit(r => { r.losses.push({ k: 'aulinai', n: 'Aulinai', full: 'Aulinai', s: 'f', f: 'died', day: ahead, x: 0, y: 0, z: 0, kin: [], know: ahead, st: 'open', near: 0 }); });
      const p = story.prep16 || (story.prep16 = {}), home = L.start, o = { ctx, L, p, stage, view, home, back: then, spend(n) { p.late16h = (p.late16h || 0) + n; }, hour: () => 6.9, spot: () => openBy(home), dark: () => false, tod: () => .055 };
      cutTo(o); const q = pair(o, A, false); talkStage(o, A, q, true, true); question(o, lossOf('aulinai'), A, false, () => { ahead = 0; fit(); then(); });
    } catch (e) { fail(e); SAW.live = false; tight = false; ahead = 0; then(); }
  }

  // ---------- the others ----------
  /* Whoever loses one of their own, and knows it, wears it short once: set while they are out of sight, and it grows back over
     weeks. The four who keep a place for someone Pale don't cut it for the Pale. others: {id: {for, day, was}} */
  const wantShort = new Map(), SHORT = new Set(['short', 'crop', 'bald', 'tonsure', 'curly']), GROW = [[0, 'crop'], [12, 'short'], [26, 'bob'], [48, null]];
  const modelled = e => { try { return typeof PEOPLEHAIR16 !== 'undefined' && !!PEOPLEHAIR16.fileOf(dnaOf(e)); } catch (_) { return false; } };
  function mourn(e, l) { const id = idOf(e); if (!id || isHer(e) || id === MOTHER || !native(e) || !grown(e) || others[id] && dayCount - others[id].day < 40 || l.f === 'pale' && KEEPERS.has(id)) return; wantShort.set(id, l.k); }
  // Everyone who has lost somebody and knows it by now. Asked again only when something in the record has changed, or a new day.
  let read = null, readDay = -1;
  function grieve() {
    const r = rec(); if (r === read && readDay === dayCount) return; read = r; readDay = dayCount;
    for (const l of r.losses) if ((l.know || dayCount > l.day) && dayCount - l.day <= 10 && l.st !== 'closed') for (const k of l.kin) { const e = ent(k); if (e && (l.know || KNOW112.facts[k]?.[l.k] || l.f !== 'died' || buried(l))) mourn(e, l); }
  }
  const unseen = e => e.hidden || hypot(e.x - camEx, e.z - camEz) > 46 || (e.x - camEx) * -sin(camYaw16()) + (e.z - camEz) * -cos(camYaw16()) < -3;
  const camYaw16 = () => typeof P !== 'undefined' ? P.yaw || 0 : 0;
  function setStyle(e, style) { const d = dnaOf(e); if (!d || !d.hair || d.hair.style === style) return false; d.hair.style = style; d._v = (d._v || 0) + 1; return true; }
  function tidy(first) {   // one person at a time. first: whoever is about to come to her door, before she sees them there
    for (const [id, k] of wantShort) {
      const e = ent(id); if (!e) { wantShort.delete(id); continue; } if (e !== first && !unseen(e)) continue; wantShort.delete(id);
      const d = dnaOf(e); others[id] = { for: k, day: dayCount, was: d?.hair?.style || 'long' }; if (!modelled(e) && !SHORT.has(d?.hair?.style)) setStyle(e, 'crop'); return;
    }
    for (const id in others) {
      const q = others[id], n = dayCount - q.day, e = ent(id); if (!e) { if (n > 60) delete others[id]; continue; } if (modelled(e)) { if (n > 115) delete others[id]; continue; }
      let s = q.was; if (!SHORT.has(q.was)) for (const [from, st] of GROW) if (n >= from) s = st || q.was; if (n >= 48) { if (!unseen(e)) continue; delete others[id]; setStyle(e, q.was); return; }
      if (dnaOf(e)?.hair?.style !== s && unseen(e)) { setStyle(e, s); return; }
    }
  }
  // Someone with a head of hair of their own (055zzz6zb), when it is shorter than they grew it. Asha's two braids are cut off at the
  // neck and grow from there. The rest have theirs short, up or white already.
  const ASHA = { of: () => cl(round(RATE * (dayCount - (others['orig.asha-wren']?.day || 0)) / 2) / 23, .005, 1), how: () => ASHA.is, is: Object.freeze({ grown: .66, over: .4, head: Object.freeze([0, 1.573, -.072, .08, .11, .1]) }) };
  const also = who => who === 'asha-wren' && others['orig.asha-wren'] ? ASHA : null;

  // ---------- when Mateo is the one awake ----------
  let slow = 0, day = -1; const spoken = { until: 0 };
  HH.on('tick:after', dt => {
    if (!api.on || !running || (slow -= dt || .016) > 0) return; slow = 1;
    try {
      settle16(); if (live()) return; if (shown) leave(); if (!campaignOn70()) return;
      if (day !== dayCount) { day = dayCount; dayOf(); news(); }
      grieve(); tidy(); mateo();
    } catch (e) { fail(e); }
  }, { id: 'tick@hairlen16', owner: 'claudeB', order: 99544 });
  // He notices. He doesn't know what it is. Not before the two of them have words for it, and not under another notice.
  function mateo() {
    const c = LAST(); if (!c || c.met || c.little || unborn(c) || dayCount - c.day > 6 || inMenu || IN.on || bmOn || performance.now() < spoken.until) return; const e = ent(HERS); if (!e || e.hidden || e.v.sleeping || typeof LISUNA_HOME !== 'undefined' && LISUNA_HOME.hidden()) return;
    if (hypot(e.x - P.x, e.z - P.z) > 4.6 || abs(e.y - P.y) > 2.5 || !lawLOS(P.x, P.y + 1.5, P.z, e.x, e.y + 1.5, e.z)) return;
    if (HH.contact18 && !HH.contact18.canUnderstand(e) || min72() && (MIN72.cur || MIN72.q.length)) return;
    edit(r => { r.cuts[r.cuts.length - 1].met = dayCount; }); spoken.until = performance.now() + 9000;
    toast('hair16', 'You: “You cut your hair. It suits you.”', 4200);
    setTimeout(() => { try { if (running && !e.dead) { const t = lossOf(c.k)?.f === 'died' ? 'Somebody died.' : 'Somebody’s gone.'; npcSay(e, t, 5200); } } catch (_) {} }, 4300);
    try { remember68(e, 'hair:mateo', 'He said it suits me.', 0); } catch (_) {}
  }
  let quiet = 0;
  HH.on('drawAmbient:after', L => {
    if (!api.on || !running || live() || IN.on || bmOn || !R || !R.cuts.length) return; const was = C117.q; LQ.length = 0; C117.q = LQ;
    try { leftHair(); if (LQ.length) c117Draw(L); } catch (e) { if (!quiet++) fail(e); } finally { C117.q = was; }
  }, { id: 'drawAmbient@hairlen16', owner: 'claudeB', order: 180326 });
  const LQ = [];

  // ---------- the save ----------
  // An older save is read before the clock is: its length counts from the day it loads, once that is known.
  function settle16() { if (!stamp || !(dayCount > 0) || !running) return; stamp = false; if (!rec().day) R.day = dayCount; fit(); }
  const OLD = { cropped: 1, 'close-curls': 6, 'short-curls': 12 };   // the only styles an older save can hold that are shorter than her own
  HH.on('extSave:filter', d => { try { if (d) { const r = copy(live() && shown && base ? base : rec()); r.others = others; if (r.day || r.losses.length || r.cuts.length || Object.keys(others).length) d.hairlen16 = r; else delete d.hairlen16; } } catch (_) {} return d; }, { id: 'extSave@hairlen16', owner: 'claudeB', order: 99544 });
  HH.on('extLoad:after', d => {
    try {
      const o = d && d.hairlen16; shown = null; base = null; going = ''; wantShort.clear(); tight = false; SAW.live = SAW.on = false; landed = -1; day = -1; ahead = 0; AIM.clear(); trod(null);
      if (o && o.v === 1 && Number.isFinite(o.cm)) { R = Object.assign(fresh(), copy(o)); others = R.others || {}; delete R.others; stamp = false; } else { const s = worn(); R = fresh(OLD[s] || START, 0); others = {}; stamp = true; }
      fit();
    } catch (x) { fail(x); }
  }, { id: 'extLoad@hairlen16', owner: 'claudeB', order: 99544 });
  HH.on('finishStart:after', settle16, { id: 'finishStart@hairlen16', owner: 'claudeB', stage: 'finishStart#menu94', order: 99544 });
  HH.on('startGame:before', () => { R = base = shown = null; stamp = false; ahead = 0; others = {}; going = ''; landed = -1; day = -1; wantShort.clear(); SAW.live = SAW.on = false; tight = false; trod(null); }, { id: 'startGame@hairlen16', owner: 'claudeB', order: 99545 });

  Object.assign(api, { cm, of, words, fits, start, mother, enter, leave, news, due, owed, gone, know: knows, lossOf, askerOf, native, kinOf, remark, settle: settle16, record: () => copy(rec()), base: () => copy(base), others: () => copy(others), edit, STYLES, rowOf, tidy, mourn, state: () => run ? run.state() : null, looking: () => SEE.on, seeing: snap => (snap && (SEE.fresh = true, SEE.at = ''), { on: SEE.on, side: SEE.a, turn: SEE.turn, low: SEE.low, long: SEE.e, far: SEE.r, lens: SEE.fov * 180 / PI, faces: SEE.f, head: SEE.head }), line: () => run ? run.line : '', page: b => run && run.page(b), prep: () => run ? run.p : null, set: v => { edit(r => { r.cm = v; r.day = dayCount || r.day; }); fit(); } });
  if (typeof HAIRSET16 !== 'undefined') HAIRSET16.part = { who: 'lisuna', also, of, how: s => how[s || 'own'], file: f => f === 'lisuna' && !tight && cm() < 2.6 ? 'lisuna-cropped' : f };   // to the skin: the file that was made for it
  HH.hairLen16 = api; if (typeof window !== 'undefined') window.HAIRLEN16 = api; return api;
})();
/* ===================== END 055zzz7f ===================== */
