/* ===================== [RESISTANCE v1.3] END ===================== */
/* ===================== [CHRONICLE v1.3] (owner claudeA) =====================
   Jessie chose "Chronicle as a story". After Time → jump years, a page tells what happened as prose, your household first,
   then the island, year by year. Hub → Chronicle gains Read as a story: the whole Creative history in chapters, one per year.
   The cause for freedom also runs through a jump now (people still run, and arrive, while the years pass). Debug: window.CHR13. */
(function () {
  'use strict';
  const CH = { v: 1, err: [], shown: 0 }; window.CHR13 = CH;
  const err = (w, x) => { CH.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (CH.err.length > 20) CH.err.shift(); };
  const esc = s => htmlText67(String(s));
  const ypd = () => (typeof yearsPerDay === 'number' ? yearsPerDay : .125);
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  const yearWord = i => i < ORD.length ? 'the ' + ORD[i] + ' year' : 'year ' + (i + 1);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const NOISE = /^(\d+ years? passed|You step into|You take the body)/;
  const WEIGHT = { cause: 5, death: 4, law: 4, free: 4, family: 5, kin: 3, faith: 3, court: 2, unrest: 4, hunger: 3, possess: 0, time: 0 };
  function household() { try { return HH.house13.roster().map(o => o.k === 'me' ? FAM.me : o.e.v.name).filter(Boolean); } catch (_) { return [FAM.me]; } }
  /* a year of the log, as a paragraph or two */
  function chapter(L, i, names) {
    const mine = L.filter(q => names.some(n => n && q.t.includes(n))), rest = L.filter(q => !mine.includes(q) && !NOISE.test(q.t) && (WEIGHT[q.k] ?? 1) > 0);
    const births = L.filter(q => /\bborn\b|is born|was born/.test(q.t)).length, deaths = L.filter(q => q.k === 'death' || /\bdied\b/.test(q.t)).length;
    const top = rest.slice().sort((a, b) => (WEIGHT[b.k] ?? 1) - (WEIGHT[a.k] ?? 1)).slice(0, 4).sort((a, b) => a.d - b.d);
    let h = '<h3>' + esc(cap(yearWord(i))) + '</h3>';
    if (mine.length) h += '<p>' + esc(mine.slice(0, 6).map(q => q.t).join(' ')) + '</p>';
    if (top.length) h += '<p>' + esc((mine.length ? 'On the island, ' : '') + top.map((q, j) => j === 0 && mine.length ? q.t.charAt(0).toLowerCase() + q.t.slice(1) : q.t).join(' ')) + '</p>';
    if (births || deaths) h += '<p class="small">' + (births ? births + ' born' : '') + (births && deaths ? ', ' : '') + (deaths ? deaths + ' buried' : '') + '.</p>';
    if (!mine.length && !top.length) h += '<p class="small">A quiet year. Nobody wrote anything down.</p>';
    return h;
  }
  function chapters(from, d0) { return chaptersOf(CMX.log.slice(from), d0); }
  function chaptersOf(L, d0) {
    const by = {}; for (const q of L) { const i = Math.max(0, Math.floor((q.d - d0) * ypd())); (by[i] ||= []).push(q); }
    const names = household(); return Object.keys(by).map(Number).sort((a, b) => a - b).map(i => chapter(by[i], i, names)).join('');
  }
  /* the Time panel's own "N years on" page (chart, counts) keeps its numbers; its list of log lines becomes the story */
  const jumping = () => !!((window.RES13 && RES13.jumping) || (typeof CMP === 'object' && CMP.jumping));
  /* during a jump the cause runs once a simulated year, and a runaway simply arrives */
  { const old = cmxLawDaily; let n = 0; cmxLawDaily = function () { const r = old.apply(this, arguments); try { if (jumping() && HH.res13 && ++n % Math.max(1, Math.round(1 / ypd())) === 0) { HH.res13.daily(); for (const e of villagers()) if (e.v && e.v.run13 && RES13.pal) { e.v.run13 = null; e.v.pal13 = true; if (e.v.cmx && e.v.cmx.cls === 'enslaved') e.v.cmx.cls = 'maroon'; e.x = RES13.pal.x + (Math.random() - .5) * 8; e.z = RES13.pal.z + (Math.random() - .5) * 8; } } } catch (x) { err('jumpcause', x); } return r; }; }
  { const old = cmxRender; cmxRender = function (title, build, back) {
      const b0 = build;
      if (/^\d+ years? on$/.test(title)) build = function () { const h = b0.apply(this, arguments); try { const R = typeof CMP === 'object' && CMP.years; if (!R || !R.log || !R.log.length) return h; CH.shown++;
          const d0 = Math.min(...R.log.map(q => q.d)); return h.replace(/<h3>What happened<\/h3><div class="log">[\s\S]*?<\/div>/, '<h3>What happened</h3><p class="small">As ' + esc(FAM.me) + '’s family will tell it.</p>' + chaptersOf(R.log, d0)); } catch (x) { err('years', x); return h; } };
      if (title === 'Chronicle') build = function () { return '<div class="row">' + cx('Read as a story', () => cmxRender('The story so far', () => '<p class="small">Everything since the world began, one chapter a year. Your household comes first.</p>' + (chapters(0, (CMX.startDay ?? 0)) || '<p>Nothing has happened yet.</p>'), () => cmxChronicle(0))) + '</div>' + b0.apply(this, arguments); };
      return old.call(this, title, build, back); }; }
  HH.chronicle13 = { state: CH, chapters, chapter };
})();
/* ===================== [CHRONICLE v1.3] END ===================== */
/* ===================== [SETTLE v1.3] (owner claudeA) =====================
   Jessie: "Make it so that any person spawned without a town build one, and if they are spawned in a district they will live and
   be part of it, like a French spawned in a palenque will become part of that community."
   Someone you spawn (spawn item, People & spawning, a spawner) belongs to where they stand:
   - in the palenque: taken in (a maroon if they were held); in a ward or a town that people founded: they settle there and take a
     bed; in the forest village or the free quarters: they join it; by the colony: a colonist as before;
   - on open land with no town near: they found one where they stand (a house in their people's style, a ward with their tongue
     as its law). Others spawned near it join it, and it puts up another house as it fills.
   People the game makes for its own reasons (births, ships, troops) are not moved. Debug: window.SET13. */
(function () {
  'use strict';
  const S = { v: 1, err: [], aimT: -1e9, pending: [], founded: 0, joined: {}, last: null };
  window.SET13 = S;
  const err = (w, x) => { S.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (S.err.length > 20) S.err.shift(); };
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const NAME = k => (CMX_G[k] || {}).n || k;
  const raised = e => { try { return cmxRaisedOf(e); } catch (_) { return 'castilian'; } };
  /* where does (x, z) belong */
  function placeOf(x, z) {
    try { const R = window.RES13 && RES13.pal; if (R && !R.burned && Math.hypot(x - R.x, z - R.z) < 22) return { kind: 'pal', name: 'the palenque' }; } catch (_) {}
    try { const id = wardIdAt(Math.floor(x), Math.floor(z)); if (id) { const w = wardById(id); return { kind: 'ward', id, name: (w && w.name) || 'the ward' }; } } catch (_) {}
    try { for (const [V, nm] of [[P118.forest, null], [P118.quarters, 'the free quarters'], [P118.ground, 'the provision ground']]) if (V && Math.hypot(x - V.x, z - V.z) < 30) return { kind: 'p118', V, name: nm || V.name || 'the forest village' }; } catch (_) {}
    try { for (const t of CMX.towns || []) if (Math.hypot(x - t.x, z - t.z) < 40) return { kind: 'town', t, name: t.name }; } catch (_) {}
    try { if (town.hall && Math.hypot(x - town.hall.cx, z - town.hall.cz) < 80) return { kind: 'colony', name: 'the colony' }; if (lots.some(l => l.state === 'done' && Math.hypot(l.x - x, l.z - z) < 40)) return { kind: 'colony', name: 'the town' }; } catch (_) {}
    return { kind: 'none' };
  }
  function bedIn(x, z, r) { try { const used = new Set(villagers().map(o => o.v.home).filter(Boolean)); const b = props.filter(p => p.tid === 'bed' && !used.has(p.id) && Math.hypot(p.cx - x, p.cz - z) < r).sort((a, b) => Math.hypot(a.cx - x, a.cz - z) - Math.hypot(b.cx - x, b.cz - z))[0]; return b ? b.id : null; } catch (_) { return null; } }
  function join(e, P) {
    const v = e.v, k = raised(e); S.joined[P.kind] = (S.joined[P.kind] || 0) + 1; S.last = { who: v.name, kind: P.kind, name: P.name };
    if (P.kind === 'pal') { v.pal13 = true; v.job = null; if (v.cmx && v.cmx.cls === 'enslaved') v.cmx.cls = 'maroon'; cmxLog('cause', v.name + ', ' + NAME(k) + ', is taken in at the palenque. Whoever runs from the masters is kin there.'); return; }
    if (P.kind === 'ward' || P.kind === 'town') { const t = P.t || (CMX.towns || []).find(q => q.ward === P.id); (v.cmx ||= {}).town = P.name; v.ward13 = P.id || (t && t.ward) || null; const cx = t ? t.x : e.x, cz = t ? t.z : e.z; const b = bedIn(cx, cz, 24); if (b) v.home = b; else if (t) grow(t); cmxLog('town', v.name + ', ' + NAME(k) + ', settles in ' + P.name + '.'); return; }
    if (P.kind === 'p118') { const V = P.V, id = uid68(e); if (!(V.people || []).includes(id)) (V.people ||= []).push(id); try { p118Home(V); } catch (_) {} cmxLog('town', v.name + ', ' + NAME(k) + ', is taken in at ' + P.name + '.'); return; }
  }
  /* a town of their own, where they stand */
  function houseAt(k, x, z, rad) {
    const types = CUL_HOUSES[culP(k).style] || CUL_HOUSES.keilan;
    const quiet = toast; toast = function () {}; /* founding is told once, in the Chronicle and one toast; no blueprint chatter */
    try { for (let t = 0; t < 80; t++) { const a = Math.random() * 6.283, d = 7 + Math.random() * rad, /* never on top of anyone standing there */ X = Math.round(x + Math.cos(a) * d), Z = Math.round(z + Math.sin(a) * d), id = cmxPick(types), r = Math.floor(Math.random() * 4);
      let s = null; try { s = bpSite(id, r, X, Z); } catch (_) {} if (!s || !s.ok) continue; if (villagers().some(o => Math.hypot(o.x - X, o.z - Z) < 4) || Math.hypot(P.x - X, P.z - Z) < 5) continue; try { CMP.quietRise = true; if (placeBP(id, r, X, Z, { quiet: true })) return true; } catch (x2) { err('house', x2); } } } finally { toast = quiet; }
    return false;
  }
  function grow(t) { const n = villagers().filter(o => o.v && o.v.cmx && o.v.cmx.town === t.name).length; t.houses13 = t.houses13 || 1; if (n > t.houses13 * 3 && houseAt(t.people, t.x, t.z, 14)) { t.houses13++; cmxLog('town', t.name + ' puts up another house.'); try { assignHomes(); } catch (_) {} } }
  function found(L) {
    const cnt = {}; for (const e of L) { const k = raised(e); cnt[k] = (cnt[k] || 0) + 1; } const k = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const x = L.reduce((a, e) => a + e.x, 0) / L.length, z = L.reduce((a, e) => a + e.z, 0) / L.length;
    let name = 'A new town'; try { name = culTownName(k, villagers().some(o => !o.dead && ['keilan', 'nasi'].includes(raised(o)) && Math.hypot(o.x - x, o.z - z) < 70)); } catch (_) {}
    const made = houseAt(k, x, z, 8); setTimeout(() => { try { CMP.quietRise = false; } catch (_) {} }, 3000);
    let w = null; try { w = newWard(); } catch (_) {} if (w) { w.name = name; const cells = []; for (let dx = -16; dx <= 16; dx++) for (let dz = -16; dz <= 16; dz++) if (dx * dx + dz * dz <= 256) cells.push([Math.round(x) + dx, Math.round(z) + dz]); try { paintWard(cells, w.id); } catch (_) {} (CMX.wardLaw ||= {})[w.id] = { tongue: { [CUL_TONGUE_OF(k)]: 'official' }, culture: k }; }
    const t = { name, people: k, day: dayCount, x, z, n: L.length, ward: w ? w.id : null, spawned13: 1, houses13: made ? 1 : 0 }; (CMX.towns ||= []).push(t); S.founded++;
    for (const e of L) { (e.v.cmx ||= {}).town = name; e.v.ward13 = t.ward; e.v.home = null; }
    try { assignHomes(); } catch (_) {}
    cmxLog('town', L.map(e => e.v.name).join(', ') + (L.length > 1 ? ' find' : ' finds') + ' no town here, so ' + (L.length > 1 ? 'they found one' : 'founds one') + ' where they stand: ' + name + (made ? ', a first house in the ' + NAME(k) + ' way' : ', a camp for now') + '. Their tongue is the law there.');
    toast('set13', 'A new town: ' + name + ' (' + NAME(k) + ').', 4200); return t;
  }
  /* which spawns are yours: the ones aimed with the spawn item or the panels (cmxAim), and spawners */
  { const old = cmxAim; cmxAim = function () { S.aimT = performance.now(); return old.apply(this, arguments); }; }
  { const old = cmxSpawn; cmxSpawn = function (mix, x, z, o) {
      const e = old.apply(this, arguments);
      try { if (creative() && e && e.v && ((o && o.spawner) || performance.now() - S.aimT < 400)) { const P = placeOf(e.x, e.z); if (P.kind === 'none') S.pending.push({ e, t: performance.now() }); else if (P.kind !== 'colony') join(e, P); } } catch (x2) { err('spawn', x2); }
      return e; }; }
  /* a moment after the last spawn, the newcomers on open land found a town together (or join one founded meanwhile) */
  HH.on('tick:after', function () {
    try { if (!S.pending.length || !running) return; const now = performance.now(); if (now - S.pending[S.pending.length - 1].t < 1500) return;
      const L = S.pending.map(p => p.e).filter(e => e && !e.dead && villagers().includes(e)); S.pending = [];
      while (L.length) { const a = L.shift(), grp = [a]; for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x - a.x, L[i].z - a.z) < 30) grp.push(L.splice(i, 1)[0]);
        const P = placeOf(a.x, a.z); if (P.kind === 'none') found(grp); else if (P.kind !== 'colony') for (const e of grp) join(e, P); }
    } catch (x) { err('tick', x); } }, { id: 'set13:tick', owner: 'claudeA', order: 49 });
  HH.settle13 = { state: S, placeOf, join, found };
})();
/* ===================== [SETTLE v1.3] END ===================== */
/* ===================== [JOBS v1.3] (owner claudeA) =====================
   Jessie: "on a board in each town". Her answers: a notice board in each town's square (in the palenque, marks cut into a carved
   post); resistance and crime work is whispered by a person who trusts you; failing or betraying a job costs standing, someone pays
   for it, and every job runs against a clock. The law does not come looking because of a job: the people in it do.
   - Boards: the colony, every town people founded, the forest village and quarters, the palenque. Each posts up to three jobs a day.
     Everyday work (bring things to someone) and power work (collect rent, keep the night watch, carry an order to another town).
   - Whispered: a pressed person who trusts you asks for help (food to the palenque, a warning before the patrol, a guide up the
     hill); a crook asks for crooked work (remind a debtor with your fists, carry a bundle and ask nothing).
   - Every job has a deadline (game hours). Fail or give up: their people think less of you, the one who asked trusts you less, and
     someone pays (a family goes without, a debtor is beaten anyway, a warned man is not warned, a runner is caught).
   - Betray whispered work to someone of the ruling people: you are paid, and the one who whispered pays for it.
   Talk (Y) to people and the boards; the hub has Work and favours. Creative only. Debug: window.JOB13. */
(function () {
  'use strict';
  const J = { v: 1, err: [], posted: {}, taken: [], seq: 0, day: -1, done: 0, failed: 0, betrayed: 0, burn: {}, hist: [] };
  window.JOB13 = J;
  const err = (w, x) => { J.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (J.err.length > 30) J.err.shift(); };
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const esc = s => htmlText67(String(s));
  const first = n => String(n || '').split(' ')[0];
  const pick = a => a[(Math.random() * a.length) | 0];
  const living = () => villagers().filter(e => !e.dead && e.v && e._dyT === undefined && !e.hidden);
  const adult = e => (e.v.age ?? 30) >= 16;
  const byName = n => n ? living().find(e => e.v.name === n) || null : null;
  const cul = e => { try { return HH.weight12.peopleOf(e); } catch (_) { return 'castilian'; } };
  const ruled = c => { try { return HH.res13.ruled(c); } catch (_) { return c === 'castilian'; } };
  const held = e => { try { return cmxHeld(e); } catch (_) { return false; } };
  const NM = { ndasaro: 'Saro', talowe: 'Tálo', hirombe: 'Hiromb', bigbaka: 'Bigbaka', nasi: 'Vaana Nasi', castilian: 'Castilians', keilan: 'Keilan', french: 'French', english: 'English' };
  const NAME = k => NM[k] || ((CMX_G[k] || {}).n) || k;
  const now = () => dayCount * 24 + gameHour();
  const hrsLeft = j => Math.max(0, j.due - now());
  const left = j => { const h = hrsLeft(j); return h >= 24 ? Math.floor(h / 24) + ' day' + (h >= 48 ? 's' : '') + ' ' + Math.round(h % 24) + ' h' : Math.max(1, Math.round(h)) + ' h'; };
  const pal = () => { try { const R = window.RES13 && RES13.pal; return R && R.built !== false && !R.burned ? R : null; } catch (_) { return null; } };
  const label = id => (ITEMS[id] && ITEMS[id].label) || id;
  const say = (e, t, ms) => { try { if (e) npcSay(e, t, ms || 3200); } catch (_) {} };
  const log = t => { try { cmxLog('work', t); } catch (_) {} J.hist.push({ d: dayCount, t }); if (J.hist.length > 40) J.hist.shift(); };
  const pay = n => { try { return townPays(n, 'jobs'); } catch (_) { law.purse += n; return n; } };
  /* a panel opened from the talk menu waits for the talk card to close first */
  const later = f => setTimeout(() => { try { if (CINE69.scene) endStoryScene69(false); } catch (_) {} try { f(); } catch (x) { err('later', x); } }, 90);
  const FOOD = ['bread', 'fish72', 'fish119', 'cooked_meat', 'stew', 'fernbread119', 'berries', 'raw_meat', 'yam118', 'millet118', 'rice118', 'dates119'];
  const cnt = k => { try { return have(k); } catch (_) { return inv[k] || 0; } }; /* Creative has every item (Jessie, v1.1); Story counts the bag */
  const foodHeld = () => creative() ? 99 : FOOD.reduce((a, k) => a + (inv[k] || 0), 0);
  /* the carved post of the palenque: one post, notches and signs cut into it, a strip of red cloth and a gourd */
  try { if (!PROP_TYPES.markpost13) defP('markpost13', 'Carved post', 'Decor', 1, 1, 2.5, { block: false, cmf: 0, desc: 'A carved post. The marks cut into it say who needs what, for those who can read them.' }, [
    bx(0, 0, 0, .3, 2.3, .3, K.woodD), bx(0, 2.3, 0, .4, .16, .4, K.wood), bx(0, 1.85, -.16, .22, .04, .02, K.dark), bx(0, 1.7, -.16, .22, .04, .02, K.dark), bx(0, 1.55, -.16, .22, .04, .02, K.dark),
    bx(-.06, 1.2, -.16, .05, .3, .02, K.dark), bx(.06, 1.2, -.16, .05, .3, .02, K.dark), bx(.17, 1.95, 0, .04, .55, .14, K.red), bx(-.2, 1.3, 0, .14, .18, .14, K.straw)]); } catch (x) { err('post', x); }
  /* ---------------- towns and their boards ---------------- */
  function towns() {
    const L = [];
    try { const R = pal(); if (R) L.push({ key: 'pal', kind: 'pal', name: 'the palenque', x: R.x + 3, z: R.z + 4, post: true }); } catch (_) {}
    try { for (const t of CMX.towns || []) L.push({ key: 'town:' + t.name, kind: 'town', name: t.name, x: t.x, z: t.z, t }); } catch (_) {}
    try { for (const [V, nm] of [[P118.forest, null], [P118.quarters, 'the free quarters']]) if (V && V.x != null) L.push({ key: 'p118:' + (nm || V.name || 'forest'), kind: 'p118', name: nm || V.name || 'the forest village', x: V.x, z: V.z, V }); } catch (_) {}
    try { let cx = null, cz = null; if (town.hall) { cx = town.hall.cx; cz = town.hall.cz; } else { const D = lots.filter(l => l.state === 'done' && !(l.isl81 && l.isl81.r118)); if (D.length >= 2) { cx = D.reduce((a, l) => a + l.x + (l.W || 0) / 2, 0) / D.length; cz = D.reduce((a, l) => a + l.z + (l.D || 0) / 2, 0) / D.length; } }
      if (cx != null && !L.some(o => Math.hypot(o.x - cx, o.z - cz) < 30)) L.push({ key: 'colony', kind: 'colony', name: town.name || 'the colony', x: cx, z: cz }); } catch (_) {}
    return L;
  }
  const isBoard = p => p && (p.tid === 'noticeboard' || p.tid === 'markpost13') && !p.lot;
  const boardOf = T => props.find(p => isBoard(p) && p.tid === (T.post ? 'markpost13' : 'noticeboard') && Math.hypot(p.cx - T.x, p.cz - T.z) < 14) || null;
  const townOfBoard = p => towns().filter(T => Math.hypot(p.cx - T.x, p.cz - T.z) < 14).sort((a, b) => Math.hypot(p.cx - a.x, p.cz - a.z) - Math.hypot(p.cx - b.x, p.cz - b.z))[0] || null;
  function raise(T) {
    const id = T.post ? 'markpost13' : 'noticeboard';
    /* a founded town gets a square: the trees and brush where the board stands are cleared once, quietly */
    if (T.kind === 'town' && T.t && !T.t.sq13) { T.t.sq13 = 1; const quiet = toast; toast = function () {}; try { const keep = terrainEdit.radius; terrainEdit.radius = 8; clearTrees([Math.round(T.x), Math.round(T.z)]); terrainEdit.radius = keep; ovDirty = true; } catch (x) { err('square', x); } finally { toast = quiet; } }
    for (let r = 4; r <= 10; r += 2) for (let k = 0; k < 12; k++) { const a = k * .5236 + r, X = Math.round(T.x + Math.cos(a) * r), Z = Math.round(T.z + Math.sin(a) * r);
      try { if (villagers().some(o => Math.hypot(o.x - X, o.z - Z) < 1.5) || Math.hypot(P.x - X, P.z - Z) < 1.5) continue; const p = addPropNear81(id, X, Z, groundY(X, Z)); if (p) { p.j13 = T.key; return p; } } catch (x) { err('raise', x); } }
    return null;
  }
  function residents(T) {
    const L = living();
    if (T.kind === 'pal') return L.filter(e => e.v.pal13);
    if (T.kind === 'town') return L.filter(e => (e.v.cmx && e.v.cmx.town === T.name) || (!e.v.pal13 && Math.hypot(e.x - T.x, e.z - T.z) < 30));
    if (T.kind === 'p118') { let ids = []; try { ids = T.V.people || []; } catch (_) {} return L.filter(e => { try { if (ids.includes(uid68(e))) return true; } catch (_) {} return Math.hypot(e.x - T.x, e.z - T.z) < 26; }); }
    return L.filter(e => !e.v.pal13 && !(e.v.cmx && e.v.cmx.town) && Math.hypot(e.x - T.x, e.z - T.z) < 80);
  }
  /* ---------------- what gets posted ---------------- */
  const WHY = { log: 'for the cookfire', fish72: 'for a wake. The dead do not eat; the guests do', fiber: 'for nets', cobble: 'for a wall that keeps almost everything out', wheat: 'for bread',
    berries: 'for the children, who ate the last ones and deny it', raw_meat: 'for a wedding', planks: 'for a coffin. Not needed yet; the old man is stubborn', rope: 'for the well bucket, again' };
  const MARK = { log: 'A bundle of sticks cut into the wood, and notches beside it', fish72: 'A fish scratched into the post, and notches beside it', fiber: 'A twisted cord tied round the post, and notches', berries: 'Small round marks pressed into the bark', raw_meat: 'A hoof print burned into the wood, and notches' };
  function mkBoard(T) {
    const R = residents(T).filter(e => adult(e) && !held(e) && !e.v.follow13); if (!R.length) return null;
    const mine = J.posted[T.key] || [], has = k => mine.some(j => j.kind === k) || J.taken.some(j => j.kind === k && j.board === T.key);
    const opts = ['bring', 'bring'];
    if (!has('watch')) opts.push('watch');
    if (T.kind === 'town' || T.kind === 'colony') {
      const rulers = R.filter(e => ruled(cul(e))), pressed = residents(T).filter(e => adult(e) && !ruled(cul(e)));
      if (rulers.length && pressed.length && !has('collect')) opts.push('collect', 'collect');
      if (rulers.length && towns().filter(o => o.kind !== 'pal').length > 1 && !has('proclaim')) opts.push('proclaim');
    }
    const kind = pick(opts), g = kind === 'collect' || kind === 'proclaim' ? pick(R.filter(e => ruled(cul(e)))) : pick(R);
    const j = { id: ++J.seq, kind, cat: kind === 'bring' ? 'everyday' : 'power', board: T.key, town: T.name, giver: g.v.name, gcul: cul(g), took: false, day: dayCount };
    if (kind === 'bring') { const items = T.kind === 'pal' ? ['fish72', 'berries', 'fiber', 'log', 'raw_meat'] : ['log', 'cobble', 'fiber', 'wheat', 'berries', 'fish72', 'raw_meat', 'planks', 'rope'];
      j.item = pick(items.filter(i => ITEMS[i])); j.n = 2 + ((Math.random() * 4) | 0); j.pay = Math.round(j.n * itemValue(j.item) * 3 + 6); j.hours = 36;
      j.title = 'Bring ' + j.n + ' ' + label(j.item) + ' to ' + g.v.name;
      j.text = T.post ? (MARK[j.item] || 'Notches cut fresh into the post') + '. Someone shows you whose: ' + first(g.v.name) + '. ' + j.n + ' ' + label(j.item) + '.' : 'Wanted: ' + j.n + ' ' + label(j.item) + ', ' + (WHY[j.item] || 'for the house') + '. Ask for ' + g.v.name + '. Pays ' + j.pay + '.'; }
    if (kind === 'watch') { j.pay = T.post ? 0 : 10; j.need = 2; j.acc = 0; j.title = T.post ? 'Stand watch at the gate tonight' : 'Keep the night watch in the square';
      j.text = T.post ? 'Two marks crossed, and a little eye cut above them: someone must stand by the post through the dark, from dusk into the small hours.' : 'Watch the square tonight, from dusk into the small hours, two hours at least. Something keeps taking chickens. Possibly a dog. Possibly ' + first(pick(R).v.name) + '. Pays ' + j.pay + '.'; }
    if (kind === 'collect') { const t = pick(residents(T).filter(e => adult(e) && !ruled(cul(e)))); j.who = t.v.name; j.pay = 8 + ((Math.random() * 6) | 0); j.hours = 30;
      j.title = 'Collect what ' + first(t.v.name) + ' owes ' + first(g.v.name);
      j.text = g.v.name + ' wants the rent from ' + t.v.name + '. ' + first(t.v.name) + ' says the rain took the crop. ' + first(g.v.name) + ' says the rain does not pay rent. Your cut: ' + j.pay + '.'; }
    if (kind === 'proclaim') { const D = towns().filter(o => o.kind !== 'pal' && o.key !== T.key); const d = pick(D); j.dest = d.key; j.destName = d.name; j.pay = 8; j.hours = 30;
      j.title = 'Carry the new order to ' + d.name; j.text = 'Carry ' + first(g.v.name) + '’s order to the board in ' + d.name + ' and post it. Nobody there will be pleased. That is not your problem. Pays ' + j.pay + '.'; }
    return j;
  }
  function refresh(T) {
    const L = (J.posted[T.key] || []).filter(j => dayCount - j.day < 2 && byName(j.giver) && (!j.who || byName(j.who)));
    let guard = 0; while (L.length < 3 && guard++ < 8) { const j = mkBoard(T); if (!j) break; if (!L.some(o => o.title === j.title)) L.push(j); }
    J.posted[T.key] = L; return L;
  }
  /* ---------------- whispered work ---------------- */
  const myCul = () => { try { return FAM.cmxRaised || 'castilian'; } catch (_) { return 'castilian'; } };
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const crook = e => { try { if (hasT(e, 'greedy')) return true; } catch (_) {} return hash(e.v.name) % 4 === 0; };
  function trusts(e) { return friendOf(e) >= 8 || cul(e) === myCul() || (FAM.me && (() => { try { return held(CMX.bodies[FAM.me]); } catch (_) { return false; } })()); }
  function whisperFor(e) {
    if (!e || !e.v || !adult(e) || e.v.wh13 === dayCount || J.taken.some(j => j.giver === e.v.name)) return null;
    if (e.cop || groupOf(e) === 'crown') return null;
    const c = cul(e), pressed = !ruled(c) && !e.v.pal13;
    if (pressed && (J.burn[c] || 0) > dayCount) return null;
    if (pressed && trusts(e)) {
      const opts = [], R = pal(), kin = living().filter(o => o !== e && cul(o) === c && adult(o) && !o.v.pal13 && Math.hypot(o.x - e.x, o.z - e.z) > 6);
      if (R) opts.push('feed'); if (kin.length) opts.push('warn'); const run = living().filter(o => o !== e && cul(o) === c && held(o) && adult(o) && !o.v.follow13); if (R && run.length) opts.push('guide');
      if (!opts.length) return null; const kind = pick(opts), j = { id: ++J.seq, kind, cat: 'resistance', giver: e.v.name, gcul: c, took: false, day: dayCount, pay: 0 };
      if (kind === 'feed') { j.n = 3; j.hours = 36; j.title = 'Leave food at the carved post in the palenque'; j.text = '“Three of something to eat, left at the carved post up on the high ground. Nobody followed you. Nobody.”'; }
      if (kind === 'warn') { const w = pick(kin); j.who = w.v.name; const h = gameHour(); j.due = dayCount * 24 + (h < 17 ? 19 : 43); j.title = 'Warn ' + w.v.name + ' before dark'; j.text = '“Tell ' + first(w.v.name) + ' the patrol comes tonight. Before dark. If you are late, do not bother telling anyone anything.”'; }
      if (kind === 'guide') { const r = pick(run); j.who = r.v.name; j.hours = 30; j.title = 'Guide ' + r.v.name + ' up to the palenque'; j.text = '“' + first(r.v.name) + ' wants to go up the hill. ' + first(r.v.name) + ' does not know the way. You do.”'; }
      return j;
    }
    if (crook(e) && friendOf(e) >= 0 && (J.burn.crooks || 0) <= dayCount) {
      const T = living().filter(o => o !== e && adult(o) && groupOf(o) !== 'crown' && !held(o) && !o.v.pal13);
      const far = towns().filter(o => o.kind !== 'pal' && Math.hypot(o.x - e.x, o.z - e.z) > 40), opts = [];
      if (T.length) opts.push('rough'); if (far.length) { const fr = far.flatMap(t => residents(t).filter(o => adult(o) && o !== e)); if (fr.length) opts.push('carry'); }
      if (!opts.length) return null; const kind = pick(opts), j = { id: ++J.seq, kind, cat: 'crime', giver: e.v.name, gcul: c, took: false, day: dayCount, hours: 30 };
      if (kind === 'rough') { const t = pick(T); j.who = t.v.name; j.pay = 15; j.title = 'Remind ' + t.v.name + ' of a debt'; j.text = '“' + first(t.v.name) + ' owes me. Remind ' + first(t.v.name) + '. With your hands, not your words. ' + first(t.v.name) + ' is deaf to words.” Pays ' + j.pay + '.'; }
      if (kind === 'carry') { const t = pick(far.flatMap(tt => residents(tt).filter(o => adult(o) && o !== e).map(o => ({ o, tt })))); j.who = t.o.v.name; j.dest = t.tt.key; j.destName = t.tt.name; j.pay = 12; j.title = 'Carry a bundle to ' + t.o.v.name + ' in ' + t.tt.name; j.text = '“Take this to ' + first(t.o.v.name) + ' in ' + t.tt.name + '. Do not ask what is in it. Everyone asks.” Pays ' + j.pay + '.'; }
      return j;
    }
    return null;
  }
  /* ---------------- taking, finishing, failing ---------------- */
  function take(j, from) {
    if (J.taken.length >= 3) { toast('job13', 'You already carry three jobs. Finish or give one up first (hub: Work and favours).', 3600); return false; }
    j.took = true; if (j.due == null) { if (j.kind === 'watch') { const h = gameHour(); j.due = dayCount * 24 + (h < 2 ? 2 : 26); } else j.due = now() + (j.hours || 30); }
    if (from) J.posted[from] = (J.posted[from] || []).filter(o => o !== j);
    J.taken.push(j); toast('job13', 'Taken: ' + j.title + '. ' + left(j) + ' left.', 3800); return true;
  }
  const kinOf = g => living().filter(o => o !== g && ((g.v.home && o.v.home === g.v.home) || (o.v.parents66 || []).some(p => p && p.name === g.v.name) || (g.v.parents66 || []).some(p => p && p.name === o.v.name)));
  function finish(j, msg) {
    J.taken = J.taken.filter(o => o !== j); J.done++; const g = byName(j.giver);
    if (j.pay) pay(j.pay);
    if (g) { addFriend(g, j.cat === 'resistance' ? 14 : 8); try { addStanding(groupOf(g), j.cat === 'crime' ? 0 : 2, j.cat === 'everyday' ? 'helping a neighbour' : 'work done', { public: true, witnesses: [g] }); } catch (_) {} try { cmxMood(g, 6); } catch (_) {} }
    try { addXP('charisma', 3); } catch (_) {}
    toast('job13', (msg || 'Done: ' + j.title + '.') + (j.pay ? ' +' + j.pay + ' coins.' : ''), 4200); log(FAM.me + ' ' + (msg ? msg[0].toLowerCase() + msg.slice(1).replace(/\.$/, '') : 'did a job: ' + j.title) + '.');
  }
  /* someone pays: who, and how, depends on the job */
  function stakes(j, why) {
    const g = byName(j.giver), w = byName(j.who); let paid = '';
    try {
      if (j.kind === 'bring' && g) { for (const o of [g, ...kinOf(g)]) cmxMood(o, -10); paid = first(j.giver) + '’s family went without. Nobody said your name at supper. Everybody thought it.'; }
      if (j.kind === 'collect' && w) { cmxMood(w, -20); w.hp = Math.max(1, (w.hp || 20) * .6); paid = first(j.giver) + ' sent other men to ' + first(j.who) + '. They took twice what was owed, and a tooth.'; }
      if (j.kind === 'watch') { const R = towns().find(T => T.key === j.board), L = R ? residents(R) : []; for (const o of L.slice(0, 4)) cmxMood(o, -5); paid = 'Nobody watched. In the morning the chickens were gone, and the dog looks innocent.'; }
      if (j.kind === 'proclaim') { const R = towns().find(T => T.key === j.dest), L = R ? residents(R) : []; const two = L.slice(0, 2); for (const o of two) cmxMood(o, -12); paid = two.length ? two.map(o => first(o.v.name)).join(' and ') + ' broke an order nobody had posted, and were fined for it anyway.' : 'The order never came. Somebody was fined for not obeying it.'; }
      if (j.kind === 'feed') { const R = pal(); if (R) { for (const o of living().filter(o => o.v.pal13)) cmxMood(o, -10); } paid = 'The palenque went hungry that week. They stopped looking down the path for you.'; }
      if (j.kind === 'warn' && w) { if (!held(w)) { (w.v.cmx ||= {}).cls = 'enslaved'; paid = 'Nobody warned ' + first(j.who) + '. The patrol came. ' + first(j.who) + ' is held now.'; } else { cmxMood(w, -25); w.hp = Math.max(1, (w.hp || 20) * .6); paid = 'Nobody warned ' + first(j.who) + '. The patrol came, and the whip.'; } w.v.fear12 = dayCount + 4; }
      if (j.kind === 'guide' && w) { w.v.follow13 = null; (w.v.cmx ||= {}).cls = 'enslaved'; cmxMood(w, -30); w.hp = Math.max(1, (w.hp || 20) * .5); w.v.fear12 = dayCount + 6; paid = first(j.who) + ' was caught on the hill and brought back. They flogged ' + first(j.who) + ' where everyone could see.'; }
      if (j.kind === 'rough' && g) { cmxMood(g, -15); g.hp = Math.max(1, (g.hp || 20) * .7); paid = 'The debt stayed unpaid, so ' + first(j.giver) + '’s own creditor came round. Debts roll downhill.'; }
      if (j.kind === 'carry' && w) { cmxMood(w, -12); paid = first(j.who) + ' waited for a bundle that never came, and now owes someone for it.'; }
    } catch (x) { err('stakes', x); }
    return paid;
  }
  function fail(j, why) {
    J.taken = J.taken.filter(o => o !== j); J.failed++; const g = byName(j.giver);
    if (g) { addFriend(g, -12); try { cmxMood(g, -6); } catch (_) {} try { addStanding(groupOf(g), -3, why === 'late' ? 'work left undone' : 'giving up on work', { public: true, witnesses: [g] }); } catch (_) {} }
    const paid = stakes(j, why);
    toast('job13', (why === 'late' ? 'Too late: ' : 'You gave up: ') + j.title + '. ' + paid, 7000);
    log((why === 'late' ? FAM.me + ' ran out of time on a job (' + j.title + '). ' : FAM.me + ' gave up a job (' + j.title + '). ') + paid);
  }
  function betray(j, to) {
    J.taken = J.taken.filter(o => o !== j); J.betrayed++; const g = byName(j.giver), w = byName(j.who); pay(15);
    try { addStanding('crown', 3, 'informing', { public: true, witnesses: [to] }); } catch (_) {}
    let paid = '';
    if (j.cat === 'resistance') { J.burn[j.gcul] = dayCount + 20; if (g) { (g.v.cmx ||= {}).cls = 'enslaved'; cmxMood(g, -30); g.v.fear12 = dayCount + 6; g.hp = Math.max(1, (g.hp || 20) * .5); }
      if (j.kind === 'guide' && w) { w.v.follow13 = null; cmxMood(w, -20); } paid = first(j.giver) + ' was taken that night and whipped in the square. The ' + NAME(j.gcul) + ' will not whisper to you again for a long while.'; }
    else { J.burn.crooks = dayCount + 20; if (g) { cmxMood(g, -25); g.hp = Math.max(1, (g.hp || 20) * .7); } paid = first(j.giver) + ' spent two days in the stocks. Rotten fruit was cheap that week. Nobody crooked will talk to you for a while.'; }
    say(to, 'Good. You did right to tell me.', 3000);
    toast('job13', 'You told ' + first(to.v.name) + '. +15 coins. ' + paid, 7000); log(FAM.me + ' told ' + to.v.name + ' what ' + j.giver + ' had asked. ' + paid);
  }
  /* ---------------- panels ---------------- */
  function boardPanel(T, p) {
    const L = refresh(T);
    cmxRender(T.post ? 'The carved post · ' + T.name : 'Notice board · ' + T.name, () => {
      let h = '<p class="small">' + (T.post ? 'Marks cut into the wood. Each one is somebody asking. You have ' + J.taken.length + ' of 3 jobs.' : 'Work anyone may take. You carry ' + J.taken.length + ' of 3 jobs. Each runs against a clock; if you fail, someone pays.') + '</p>';
      for (const j of L) h += '<div class="row"><span class="lab"><b>' + esc(j.title) + '</b> · ' + (j.cat === 'power' ? 'for the rulers' : 'everyday') + ' · ' + (j.kind === 'watch' ? 'tonight' : Math.round(j.hours || 30) + ' h') + '<br><small>' + esc(j.text) + '</small></span>' + cx('Take it', () => { if (take(j, T.key)) { closePanel(); say(byName(j.giver), j.kind === 'collect' ? 'Bring it, all of it.' : 'Good. Do not be late.', 2600); } }) + '</div>';
      if (!L.length) h += '<p class="small">Nothing posted today. Come back tomorrow.</p>';
      const here = J.taken.filter(j => j.kind === 'proclaim' && j.dest === T.key);
      for (const j of here) h += '<div class="row"><span class="lab">You carry ' + esc(first(j.giver)) + '’s order.</span>' + cx('Post the proclamation', () => { closePanel(); finish(j, 'Posted the new order in ' + T.name + '. People read it, and look at you'); }) + '</div>';
      return h; }, () => closePanel());
  }
  function offerPanel(e, j) {
    e.v.wh13 = dayCount;
    say(e, j.cat === 'crime' ? 'Not here. Closer. I have work, if you can keep your mouth shut.' : 'Quietly. I need help, and I cannot ask just anyone.', 3200);
    cmxRender((j.cat === 'crime' ? 'Crooked work · ' : 'Whispered · ') + first(e.v.name), () => '<p class="small">' + esc(first(e.v.name)) + ' speaks low.' + (j.cat === 'resistance' ? ' This is for the ' + esc(NAME(j.gcul)) + ', not for the masters.' : '') + '</p><div class="row"><span class="lab"><b>' + esc(j.title) + '</b><br><small>' + esc(j.text) + '</small></span></div><div class="row">' +
      cx('Yes. I will do it', () => { if (take(j, null)) { closePanel(); say(e, 'Then go. And do not come back to tell me you were late.', 2800); } }) + cx('Not this time', () => { closePanel(); say(e, 'Then forget we spoke.', 2200); }) + '</div>', () => closePanel());
  }
  function workPanel() {
    cmxRender('Work and favours', () => {
      let h = '<p class="small">Jobs from the boards in each town square (in the palenque, the carved post) and work whispered by people who trust you. ' + J.done + ' done, ' + J.failed + ' failed, ' + J.betrayed + ' betrayed.</p>';
      for (const j of J.taken) h += '<div class="row"><span class="lab"><b>' + esc(j.title) + '</b> · ' + left(j) + ' left' + (j.kind === 'watch' ? ' · watched ' + (j.acc || 0).toFixed(1) + ' of ' + j.need + ' h' : '') + '<br><small>' + esc(j.text) + '</small></span>' + cx('Give it up', () => { fail(j, 'quit'); workPanel(); }) + '</div>';
      if (!J.taken.length) h += '<p class="small">You carry no work. Read a board, or talk to people who trust you.</p>';
      const B = towns(); h += '<h3>Boards</h3><p class="small">' + (B.length ? B.map(T => esc(T.name) + (boardOf(T) ? '' : ' (going up)')).join(' · ') : 'No town has a board yet. Every town puts one up in its square.') + '</p>';
      if (J.hist.length) h += '<h3>Lately</h3>' + J.hist.slice(-5).reverse().map(o => '<p class="small">Day ' + o.d + ': ' + esc(o.t) + '</p>').join('');
      return h; }, cmxBack);
  }
  try { CMX_HUB.push(['Work and favours', () => workPanel()]); CMP_HUBD['Work and favours'] = 'Your jobs and their clocks. Boards stand in every town square; quieter work is whispered.'; } catch (x) { err('hub', x); }
  /* ---------------- the talk menu and the boards ---------------- */
  HH.on('actionsFor:filter', function (o) {
    try { if (!creative()) return o;
      if (tgt && tgt.prop && isBoard(tgt.prop)) { const T = townOfBoard(tgt.prop); if (T) { const p = tgt.prop;
          o.unshift({ n: T.post ? 'Read the marks' : 'Jobs posted here', ic: '', fn: () => boardPanel(T, p) });
          if (T.post) for (const j of J.taken.filter(j => j.kind === 'feed')) if (foodHeld() >= j.n) o.unshift({ n: 'Leave food at the post (' + j.n + ')', ic: '', fn: () => { let n = j.n; if (!creative()) for (const k of FOOD) while (n > 0 && (inv[k] || 0) > 0) { takeItem(k, 1); n--; } try { RES13.pal.fed = (RES13.pal.fed || 0) + 1; for (const r of living().filter(r => r.v.pal13)) cmxMood(r, 8); } catch (_) {} finish(j, 'Left food at the carved post. By morning it was gone, and a feather was tied to the post'); } });
          for (const j of J.taken.filter(j => j.kind === 'proclaim' && j.dest === T.key)) o.unshift({ n: 'Post the proclamation', ic: '', fn: () => finish(j, 'Posted the new order in ' + T.name + '. People read it, and look at you') }); } return o; }
      const e = tgtEnt; if (!e || !e.v || e.type !== 'villager' || e.dead) return o; const nm = e.v.name;
      for (const j of J.taken) {
        if (j.kind === 'bring' && j.giver === nm) { const hv = cnt(j.item); o.push({ n: hv >= j.n ? 'Give ' + j.n + ' ' + label(j.item) : 'The ' + label(j.item) + ' (' + hv + ' of ' + j.n + ')', ic: '', fn: () => { if (cnt(j.item) < j.n) { say(e, 'That is not ' + j.n + '. I can count, even if you cannot.', 2800); return; } takeItem(j.item, j.n); say(e, 'Thank you. Here, as promised.', 2600); finish(j, 'Brought ' + j.n + ' ' + label(j.item) + ' to ' + nm); } }); }
        if (j.kind === 'collect' && j.who === nm) o.push({ n: 'Collect what ' + first(j.giver) + ' says you owe', ic: '', fn: () => later(() => collect(e, j)) });
        if (j.kind === 'warn' && j.who === nm) o.push({ n: 'Warn ' + first(nm) + ': the patrol comes tonight', ic: '', fn: () => { say(e, 'Tonight? Then I am not here tonight. Thank you. Thank them.', 3000); e.v.warned13 = dayCount; finish(j, 'Warned ' + nm + ' before the patrol came'); } });
        if (j.kind === 'guide' && j.who === nm && !e.v.follow13) o.push({ n: 'Come with me, up the hill', ic: '', fn: () => { e.v.follow13 = j.id; say(e, 'Now? Yes. Now. Go, I am behind you.', 2800); toast('job13', first(nm) + ' follows you. Walk to the palenque.', 3600); } });
        if (j.kind === 'rough' && j.who === nm && !e.brawl) o.push({ n: 'Remind ' + first(nm) + ' of the debt (fists)', ic: '', fn: () => { j.go = 1; say(e, 'What debt? I paid! Mostly!', 2400); try { cbBrawl(e, 'player'); } catch (_) {} } });
        if (j.kind === 'carry' && j.who === nm) o.push({ n: 'Hand over ' + first(j.giver) + '’s bundle', ic: '', fn: () => { say(e, 'You did not open it? Good. Then you will live long.', 3000); finish(j, 'Carried a bundle to ' + nm + ' and asked nothing'); } });
      }
      /* betraying whispered work: to anyone of the ruling people (not the one who asked, not the one it is about) */
      if (adult(e) && ruled(cul(e)) && !e.v.pal13) for (const j of J.taken.filter(j => (j.cat === 'resistance' || j.cat === 'crime') && j.giver !== nm && j.who !== nm)) o.push({ n: 'Tell ' + first(nm) + ' what ' + first(j.giver) + ' asked of you', ic: '', fn: () => betray(j, e) });
      if (J.taken.length < 3 && e.v.wh13 !== dayCount && !e.brawl) { const j = whisperFor(e); if (j) o.push({ n: 'Ask about quiet work', ic: '', fn: () => later(() => offerPanel(e, j)) }); }
    } catch (x) { err('acts', x); }
    return o; }, { id: 'job13:acts', owner: 'claudeA', order: 49 });
  function collect(e, j) {
    cmxRender('Collecting · ' + first(e.v.name), () => '<p class="small">' + esc(first(e.v.name)) + ' looks at the empty pot, then at you.</p><div class="row">' +
      cx('Take it anyway', () => { closePanel(); cmxMood(e, -15); addFriend(e, -15); say(e, 'Take it, then. Take the pot too, why not.', 3000); finish(j, 'Collected ' + first(j.giver) + '’s rent from ' + e.v.name + '. ' + first(e.v.name) + '’s children watched'); }) +
      cx('Let it go', () => { closePanel(); say(e, 'God keep you. They will not.', 2600); fail(j, 'quit'); }) + '</div>', () => closePanel());
  }
  /* a knocked out (or scared off) debtor settles the reminder */
  { const old = cbKO; cbKO = function (e) { const r = old.apply(this, arguments); try { const j = e && e.v && J.taken.find(j => j.kind === 'rough' && j.who === e.v.name); if (j) finish(j, 'Reminded ' + e.v.name + ' of the debt. ' + first(e.v.name) + ' remembers now'); } catch (x) { err('ko', x); } return r; }; }
  /* the one you guide follows you */
  { const old = villagerAI; villagerAI = function (e, dt) { try { if (e && e.v && e.v.follow13 && !e.dead && !e.brawl && creative()) { const d = Math.hypot(P.x - e.x, P.z - e.z); e.working = false; if (d > 14) { const a = Math.atan2(e.z - P.z, e.x - P.x); e.x = P.x + Math.cos(a) * 3; e.z = P.z + Math.sin(a) * 3; e.y = surfaceY(Math.floor(e.x), Math.floor(e.z)) + 1; } if (d > 2.6) steer(e, P.x, P.z, d > 6 ? 3.6 : 2.2, dt); else { e.dirx = e.dirz = 0; e.wantSp = 0; } return; } } catch (x) { err('follow', x); } return old.apply(this, arguments); }; }
  /* ---------------- HUD: the nearest clock ---------------- */
  let hud = null;
  function hudTick() {
    if (!hud) { hud = document.createElement('div'); hud.id = 'job13'; hud.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 2.6em);transform:translateX(-50%);font:600 12px/1.3 Georgia,serif;color:#f4e7c8;background:rgba(28,20,14,.62);padding:.25em .8em;border-radius:9px;pointer-events:none;z-index:5;max-width:70vw;text-align:center'; document.body.appendChild(hud); }
    const j = J.taken.slice().sort((a, b) => a.due - b.due)[0];
    const show = j && creative() && running && !inMenu && !bmOn && !IN.on;
    hud.style.display = show ? '' : 'none'; if (show) hud.textContent = j.title + ' · ' + left(j) + (J.taken.length > 1 ? ' · +' + (J.taken.length - 1) : '');
  }
  /* ---------------- the clock ---------------- */
  let t3 = 0, lastH = null;
  HH.on('tick:after', function (dt) {
    try { if (!running || paused || typeof dt !== 'number' || !creative()) { if (hud) hud.style.display = 'none'; return; }
      const h = now(); const dh = lastH == null ? 0 : Math.max(0, Math.min(1, h - lastH)); lastH = h;
      for (const j of J.taken.slice()) {
        if ((j.giver && !byName(j.giver)) || (j.who && !byName(j.who) && !['proclaim'].includes(j.kind))) { J.taken = J.taken.filter(o => o !== j); toast('job13', 'The job died with the person in it: ' + j.title + '.', 4200); continue; }
        if (j.kind === 'watch') { const T = towns().find(T => T.key === j.board), b = T && boardOf(T), hr = gameHour(); if (b && Math.hypot(P.x - b.cx, P.z - b.cz) < 16 && (hr >= 20 || hr < 2.5)) { j.acc = (j.acc || 0) + dh; if (j.acc >= j.need) { finish(j, 'Kept the watch in ' + (T.name) + ' until the small hours. Nothing happened, which was the point'); continue; } } }
        if (j.kind === 'guide') { const w = byName(j.who), R = pal(); if (w && R && Math.hypot(w.x - R.x, w.z - R.z) < 22) { w.v.follow13 = null; try { HH.settle13.join(w, { kind: 'pal', name: 'the palenque' }); } catch (_) { w.v.pal13 = true; } finish(j, 'Guided ' + w.v.name + ' up to the palenque. ' + first(w.v.name) + ' is free'); continue; } }
        if (j.kind === 'rough' && j.go) { const w = byName(j.who); if (w && w.v.scared === dayCount) { finish(j, first(j.who) + ' ran rather than fight you. That counts'); continue; } }
        if (h > j.due) fail(j, 'late');
      }
      if ((t3 += dt) > 3) { t3 = 0; for (const T of towns()) if (!boardOf(T)) { const p = raise(T); if (p) log('A ' + (T.post ? 'carved post goes up in ' : 'notice board goes up in the square of ') + T.name + '.'); } }
      if (J.day !== dayCount) { J.day = dayCount; for (const T of towns()) refresh(T); }
      hudTick();
    } catch (x) { err('tick', x); } }, { id: 'job13:tick', owner: 'claudeA', order: 50 });
  /* the map marks the boards */
  { const old = cmxMapPanel; cmxMapPanel = function () { const r = old.apply(this, arguments); try { const cv = document.getElementById('cmxMapCv'), g = cv && cv.getContext('2d'); if (g) for (const T of towns()) { const b = boardOf(T); if (!b) continue; const x = b.cx * 512 / SX, z = b.cz * 512 / SZ; g.fillStyle = T.post ? '#c0502c' : '#e8d9a8'; g.fillRect(x - 3, z - 3, 6, 6); g.strokeStyle = '#000a'; g.strokeRect(x - 3, z - 3, 6, 6); } } catch (x) { err('map', x); } return r; }; }
  HH.on('extSave:filter', function (o) { try { if (creative()) o.job13 = { posted: J.posted, taken: J.taken, seq: J.seq, done: J.done, failed: J.failed, betrayed: J.betrayed, burn: J.burn, hist: J.hist }; } catch (x) { err('save', x); } return o; }, { id: 'job13:save', owner: 'claudeA', order: 50 });
  HH.on('extLoad:after', function (o) { try { const s = o && o.job13; J.day = -1; lastH = null; if (!s) { J.posted = {}; J.taken = []; return; } Object.assign(J, { posted: s.posted || {}, taken: s.taken || [], seq: s.seq || 0, done: s.done || 0, failed: s.failed || 0, betrayed: s.betrayed || 0, burn: s.burn || {}, hist: s.hist || [] }); } catch (x) { err('load', x); } }, { id: 'job13:load', owner: 'claudeA', order: 50 });
  HH.jobs13 = { state: J, towns, boardOf, refresh, whisperFor, take, finish, fail, betray, boardPanel, workPanel, residents };
})();
/* ===================== [JOBS v1.3] END ===================== */

/* ===================== [PHONE CROWD BUDGET v1.3.1] BEGIN ===================== */
/* owner codex. Device resources are bounded separately from saved population. */
(function () {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  const F = { frameAt: null, drawn: new Set(), meshBytes: 0, spawnDepth: 0, assignmentAt: 0,
    homes: false, jobs: false, spawnAt: -Infinity, generation: startGeneration105, visible: 0, cleanAt: 0,
    ai: new WeakMap(), rendered: 0, skipped: 0, aiRun: 0, aiSkip: 0, frameMs: 1000 / 30 };
  const enabled = () => S.phone1202 === true;
  const now = () => performance.now();
  /* bodies: 40 MB until 28 Dec 2026. The people's pictures take 260 MB less since they are pressed (000z), and a scene with nine people in it needs the room */
  const budget = { people: 24, meshes: 72, meshBytes: 64 * 1024 * 1024, mostBytes: 112 * 1024 * 1024, heads: 24, cloth: 36 };
  function acceptFrame(ts) {
    if (!enabled()) { F.frameAt = null; return true; }
    const step = 1000 / 30;
    if (F.frameAt == null || ts < F.frameAt || ts - F.frameAt > 250) F.frameAt = ts;
    else { const elapsed = ts - F.frameAt; if (elapsed < step - .75) { F.skipped++; return false; }
      F.frameMs = elapsed; F.frameAt = ts - (elapsed + .75) % step + .75; }
    F.rendered++; return true;
  }
  function apply() {
    if (!enabled()) return;
    HU.cap = Math.min(HU.cap || budget.meshes, budget.meshes);
    HU.lod = Math.min(HU.lod || 28, 28); HU.budget = 1;
    S.reflect116 = false; S.edges116 = false;
  }
  const perf0 = perfApply;
  perfApply = function () { const r = perf0.apply(this, arguments); apply(); return r; };
  const perfTick0 = perfTick;
  perfTick = function (dt) {
    if (!enabled()) return perfTick0.apply(this, arguments);
    if (!running || inMenu || S.autoPerf === false) return;
    DR.ema = DR.ema * .95 + Math.min(250, F.frameMs) * .05;
    if (DR.ema > 42 && DR.level < 2) { DR.lowT += dt; if (DR.lowT > 2.5) { DR.level++; DR.lowT = 0; perfApply(); } }
    else DR.lowT = Math.max(0, DR.lowT - dt);
    if (DR.ema < 35 && DR.level > 0) { DR.hiT += dt; if (DR.hiT > 12) { DR.level--; DR.hiT = 0; perfApply(); } }
    else DR.hiT = 0;
  };
  const scale0 = window.HHPhone1202.scale;
  window.HHPhone1202.scale = function (q, dpr) { return enabled() ? (q === 0 ? .7 : Math.min(dpr, 1)) : scale0(q, dpr); };
  function disposeCloth(st) {
    for (const pc of st.pieces || []) { if (pc.vb) gl.deleteBuffer(pc.vb); if (pc.ib) gl.deleteBuffer(pc.ib); pc.vb = pc.ib = null; }
  }
  function cleanCloth(all) {
    const t = now(), active = new Set();
    for (const k of HU.cache.keys()) active.add(Number(String(k).split(':')[0]));
    const playerUid = FAM.dna && Number(FAM.dna.uid); if (playerUid) active.add(playerUid);
    for (const [k, st] of ISW117.st) {
      if (all || !active.has(st.uid) || t - st.seen > 4000) { disposeCloth(st); ISW117.st.delete(k); ISW118_OTH.delete(st.uid); }
    }
    if (ISW117.st.size > budget.cloth) {
      const oldest = [...ISW117.st].sort((a, b) => a[1].seen - b[1].seen);
      while (ISW117.st.size > budget.cloth && oldest.length) { const [k, st] = oldest.shift(); disposeCloth(st); ISW117.st.delete(k); }
    }
    for (const [k] of ISW117.prof) if (all || !active.has(k)) ISW117.prof.delete(k);
    if (all) { MHC.clear(); ISW118_OTH.clear(); ISW117.shadowQ.length = 0; if (ISW117.shadowPrev) ISW117.shadowPrev.length = 0; }
  }
  function trimMeshes(keep) {
    let bytes = 0; const t = now();
    for (const m of HU.cache.values()) bytes += (m.n || 0) * (m.stride || 16) * 4 + (m.armVerts63?.byteLength || 0) * 2;
    for (const [k, m] of HU.cache) {
      // On the periodic sweep only, retire cold bodies over 40 MiB. Leave the
      // working set alone during cuts, and preserve the existing hard limits.
      if (HU.cache.size <= budget.meshes && bytes <= budget.meshBytes) {
        if (keep || bytes <= 40 * 1024 * 1024) break;
        if (!(t - m.used > 60000)) continue;
      }
      if (m === keep || m.unseen16 && HU.cache.size <= budget.meshes) continue;   /* the measures of somebody covered (055zzzzzzx) weigh nothing */
      /* never somebody who was in the picture a moment ago: they would be built again in the next one, throw out the next in turn, and so on, every body in every picture. That was three seconds a picture in Ralena's memory of the raid (28 Dec 2026, docs/PERFORMANCE.md) */
      if (t - m.used < 2500 && bytes <= budget.mostBytes && HU.cache.size <= budget.meshes * 2) continue;
      bytes -= (m.n || 0) * (m.stride || 16) * 4 + (m.armVerts63?.byteLength || 0) * 2;
      disposeHumanMesh66(m); HU.cache.delete(k);
    }
    F.meshBytes = bytes;
  }
  const mesh0 = meshFor;
  meshFor = function () {
    if (!enabled()) return mesh0.apply(this, arguments);
    // A single-character close-up needs the eye/mouth topology that crowd meshes discard.
    const res = HU.res; HU.res = HU.singleActorDetail>0?HU.singleActorDetail:typeof CHARLAB !== 'undefined' && CHARLAB.on ? Math.max(1.35,res || 1) : CAS.on ? .9 : .48;
    try { const m = mesh0.apply(this, arguments); trimMeshes(m); return m; } finally { HU.res = res; }
  };
  const pick0 = huPick;
  huPick = function (dn, age, ok, eff) {
    if (!enabled()) return pick0.apply(this, arguments);
    const base = HU.res; HU.res = .48; let ready;
    try { ready = HU.cache.has(huKey(dn, age, ok, eff)); } finally { HU.res = base; }
    HU.skipE = false;
    if (ready) return .48;
    if (HU.builds < 1) { HU.builds++; return .48; }
    HU.skipE = true; return 0;
  };
  const head0 = mhShape;
  mhShape = function (dn, age) {
    const r = head0.apply(this, arguments);
    if (enabled()) {
      const k = dn.uid + ':' + dn._v + ':' + ageBucket(age);
      if (MHC.has(k)) { MHC.delete(k); MHC.set(k, r); }
      while (MHC.size > budget.heads) MHC.delete(MHC.keys().next().value);
    }
    return r;
  };
  const piece0 = isw117MakePiece;
  isw117MakePiece = function (kind, spec, P, opt) {
    if (enabled() && !opt?.fine16) opt = Object.assign({}, opt, { C: Math.min(opt?.C || 18, 12), R: Math.min(opt?.R || 11, 7) });   /* fine16: the lap of somebody who sits (055zzzzzzzh) */
    return piece0.call(this, kind, spec, P, opt);
  };
  const clothStep0 = isw117Step;
  isw117Step = function (st, B, dt, lod, ent) {
    if (enabled()) lod = st.dist > 10 || (st.tier || 0) > 0 ? 2 : Math.max(1, lod);
    return clothStep0.call(this, st, B, dt, lod, ent);
  };
  const gather0 = isw118Gather;
  isw118Gather = function (st) { if (enabled()) { st.othN = 0; return; } return gather0.apply(this, arguments); };
  function important(e) {
    return e === CINE69.scene?.actor || e === CINE84.cur?.shot?.e119 || e === CINE84.shots?.[CINE84.i]?.e119 || e === tgtEnt || e === CB.lock || e === socE || e === BODY63.carry || e === CARRY63.task?.e || e === ROPE118.task?.e ||
      e.brawl || e.cop || e.hostile || e.hurt > 0 || e._dyT !== undefined || e.carried63 || e.hold63 || e.snatch || e.raid ||
      e.v?.assembly110 || e.v?.work19 || e.v?.cur === 'moving19' || e.v?.follow13 || e.v?.raid13 || e.v?.wound11 || e.v?.bleed11 || body106Recovering(e);
  }
  const update0 = updateEnt;
  updateEnt = function (e, dt) {
    if (!enabled() || !running || !(dt > 0) || !e || !e.v || e.dead) return update0.apply(this, arguments);
    const d2 = (e.x - P.x) ** 2 + (e.z - P.z) ** 2;
    const a = F.ai.get(e) || { dt: 0, phase: Math.random() * .1 }; F.ai.set(e, a); a.dt += dt;
    if (d2 <= 28 * 28 || important(e)) { const d = a.dt; a.dt = 0; F.aiRun++; return update0.call(this, e, d); }
    const interval = d2 > 80 * 80 ? .4 : .2; a.phase += dt;
    if (a.phase < interval) { F.aiSkip++; return; }
    a.phase %= interval; const elapsed = a.dt; a.dt = 0; F.aiRun++;
    return update0.call(this, e, elapsed);
  };
  const homes0 = assignHomes, jobs0 = assignJobs, spawn0 = cmxSpawn;
  assignHomes = function () { if (enabled() && F.spawnDepth) { F.homes = true; return; } return homes0.apply(this, arguments); };
  assignJobs = function () { if (enabled() && F.spawnDepth) { F.jobs = true; return; } return jobs0.apply(this, arguments); };
  cmxSpawn = function () {
    if (!enabled()) return spawn0.apply(this, arguments);
    F.spawnDepth++; F.assignmentAt = now() + 150;
    try { return spawn0.apply(this, arguments); } finally { F.spawnDepth--; }
  };
  const spawner0 = cmxSpawnerTick;
  cmxSpawnerTick = function () { if (enabled()) { const t = now(); if (t - F.spawnAt < 250) return; F.spawnAt = t; } return spawner0.apply(this, arguments); };
  HH.on('tick:after', function () {
    if (!enabled() || !running || F.spawnDepth || now() < F.assignmentAt) return;
    if (F.homes) { F.homes = false; homes0(); }
    if (F.jobs) { F.jobs = false; jobs0(); }
  }, { id: 'codex-phone131-assign', owner: 'codex', order: 99999 });
  // Stable nearest 24, with the same priority for actors and combat as before.
  const nearby = new Array(budget.people), distances = new Float64Array(budget.people);
  HH.on('render:before', function () {
    if (!enabled()) return;
    apply();
    if (F.generation !== startGeneration105) {
      for (const m of HU.cache.values()) disposeHumanMesh66(m); HU.cache.clear(); cleanCloth(true);
      F.generation = startGeneration105; F.ai = new WeakMap(); F.homes = F.jobs = false; F.spawnAt = -Infinity;
    }
    F.drawn.clear();
    let count = 0;
    for (const e of ents) {
      if (e.dead || e.hidden || !e.v && e.type !== 'husk' && e.type !== 'wanderer') continue;
      const d2 = (e.x - camEx) ** 2 + (e.z - camEz) ** 2;
      const filmed = e === CINE69.scene?.actor || e === CINE84.cur?.shot?.e119 || e === CINE84.shots?.[CINE84.i]?.e119;
      if (!filmed && (d2 > 28 * 28 || !frusSphere(e.x, e.y + .9, e.z, 1.3))) continue;
      const d = filmed ? -2 : important(e) ? -1 : d2;
      if (count === budget.people && d >= distances[count - 1]) continue;
      let i = Math.min(count, budget.people - 1);
      while (i && d < distances[i - 1]) {
        nearby[i] = nearby[i - 1]; distances[i] = distances[i - 1]; i--;
      }
      nearby[i] = e; distances[i] = d;
      if (count < budget.people) count++;
    }
    for (let i = 0; i < count; i++) { F.drawn.add(nearby[i]); nearby[i] = null; }
    F.visible = F.drawn.size;
    if (now() - F.cleanAt > 1000) { F.cleanAt = now(); trimMeshes(null); cleanCloth(false); }
  }, { id: 'codex-phone131-visible', owner: 'codex', order: -999999 });
  const human0 = humanDraw, pale0 = cannibalDraw;
  humanDraw = function (e) { if (enabled() && !CAS.on && !IN.on && !F.drawn.has(e)) return true; return human0.apply(this, arguments); };
  cannibalDraw = function (e) { if (enabled() && !CAS.on && !IN.on && !F.drawn.has(e)) return true; return pale0.apply(this, arguments); };
  function decodeAudio(bytes, context) {
    let decoder = context;
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (enabled() && Offline) { try { decoder = new Offline(2, 1, 24000); } catch (_) {} }
    const decode = (c, data) => new Promise((resolve, reject) => {
      try { const p = c.decodeAudioData(data, resolve, reject); if (p && p.then) p.then(resolve, reject); } catch (err) { reject(err); }
    });
    // Keep the original compressed bytes for a Safari fallback if this decoder fails.
    return decoder === context ? decode(context, bytes) : decode(decoder, bytes.slice(0)).catch(() => decode(context, bytes));
  }
  window.EsmaruPerf131 = { enabled, acceptFrame, apply, decodeAudio, budget: Object.freeze(budget),
    state: () => ({ enabled: enabled(), targetFPS: enabled() ? 30 : null, visible: F.visible, cachedMeshes: HU.cache.size,
      meshBytes: F.meshBytes, cachedHeads: MHC.size, clothStates: ISW117.st.size, clothProfiles: ISW117.prof.size,
      filmedSelected:F.drawn.has(CINE69.scene?.actor||CINE84.cur?.shot?.e119||CINE84.shots?.[CINE84.i]?.e119),aiUpdates: F.aiRun, aiDeferred: F.aiSkip, rendered: F.rendered, skipped: F.skipped }) };
  if (ios && S.phonePerf131 !== 1) {
    S.phone1202 = true; S.autoPerf = true; S.quality = Math.min(S.quality ?? 1, 1); S.dist = Math.min(S.dist ?? 1, 1);
    S.phonePerf131 = 1; saveSettings();
  }
  if(/CrOS/.test(navigator.userAgent)&&S.chromebook110!==1&&((navigator.deviceMemory||4)<=4||(navigator.hardwareConcurrency||4)<=4)){S.phone1202=true;S.quality=Math.min(S.quality??1,1);S.dist=Math.min(S.dist??1,1);S.chromebook110=1;saveSettings();}
  apply(); resize();
  try { Object.assign(RELEASE83, { version: 1, point: 3, label: '1.3.1 · Phone and Crowds', source: 'esmaru-1.3.1-codex' });
    window.Esmaru1 = Object.freeze({ version: '1.3.1', title: 'Esmaru: Those Who Come Home', build: 'esmaru-1.3.1-phone1' });
    const v = scr.querySelector('#m94 .ttl .ver'); if (v) v.textContent = 'Version 1.3.1'; } catch (_) {}
})();
/* ===================== [PHONE CROWD BUDGET v1.3.1] END ===================== */



/* ===================== [CIVIC PROMISES v1.5] BEGIN ===================== */
/* owner codex. Conversations, built services and the existing city account share
   one persistent agreement. No new input layout or parallel quest HUD. */
(function(){
 'use strict';
 const API=window.EsmaruCivicStories;if(!API)return;
 let M=API.create(),clock=0,roadVersion=-1,roads=[],boardBack=null;
 const errors=[];const fail=(w,e)=>{errors.push({w,m:String(e?.message||e).slice(0,180)});if(errors.length>20)errors.shift();};
 const first=e=>String(e?.v?.name||'A neighbour').split(' ')[0];
 const adult=e=>e&&!e.dead&&e.type==='villager'&&e.v&&(e.v.age??30)>=18&&!e._dyT;
 const living=()=>villagers().filter(adult);
 const person=id=>living().find(e=>String(uid68(e))===String(id))||null;
 const route=()=>{try{return city112()?.route().current||(isCreative()&&typeof cmxDarkWorld==='function'&&cmxDarkWorld()?'darkPath':'firstLight');}catch(_){return'firstLight';}};
 const enabled=()=>running&&!demo94IsSandbox();
 const free=()=>isCreative();
 const title=q=>API.TYPES[q.type].title;
 const say=(e,t)=>{if(e)npcSay(e,t,4600);};
 const esc=t=>htmlText67(String(t));
 function later(fn){const gen=startGeneration105;setTimeout(()=>{try{if(!running||gen!==startGeneration105)return;if(CINE69.scene)endStoryScene69(false);closePanel();fn();}catch(e){fail('conversation',e);}},110);}
 function within(e,q,r=48){const b=propById(e.v.home);return Math.hypot((b?.cx??e.x)-q.x,(b?.cz??e.z)-q.z)<=r;}
 function privileged(e){try{return !!HH.res13.ruled(HH.weight12.peopleOf(e));}catch(_){return!e.v.native63;}}
 function allowed(e,q){return q.terms==='shared'||privileged(e);}
 const available=id=>(inv[id]||0)+(town.stock[id]||0);
 const foodIds=()=>['stew','bread','cooked_meat','fish72','fish119','fernbread119','yam118','rice118','millet118','berries','apple'].filter(k=>ITEMS[k]?.kind==='food');
 const foodCount15=()=>foodIds().reduce((n,k)=>n+available(k),0);
 function takeFood(n){if(free())return true;if(foodCount15()<n)return false;for(const id of foodIds()){const k=Math.min(n,available(id));if(k)takeItem(id,k);n-=k;if(!n)break;}return n===0;}
 function payer(n){if(free())return true;if(bbPurse113()<n)return false;return bbPay113(n);}
 function log(text){M.log(null,dayCount,text);try{hearthEvent63('community',text);}catch(_){} }
 function anchor(e,type){
  const store=CAMP70?.active&&CAMP70.desk?{x:CAMP70.desk.x+.5,z:CAMP70.desk.z+.5,y:CAMP70.desk.y}:town.hall?{x:town.hall.cx,z:town.hall.cz,y:town.hall.y}:{x:e.x,z:e.z,y:e.y};
  const well=props.filter(p=>p.tid==='well'&&Math.hypot(p.cx-store.x,p.cz-store.z)<60).sort((a,b)=>Math.hypot(a.cx-store.x,a.cz-store.z)-Math.hypot(b.cx-store.x,b.cz-store.z))[0];
  if(type==='route'&&well){
   // Guide construction to clear approaches, not into the well or store.
   const points=(x,z,r)=>Array.from({length:8},(_,i)=>({x:x+Math.cos(i*Math.PI/4)*r,z:z+Math.sin(i*Math.PI/4)*r})).filter(p=>{const y=terrainSupport111(p.x,p.z,.3);return Number.isFinite(y)&&standOK(p.x|0,Math.round(y),p.z|0);});
   const pairs=[];for(const a of points(well.cx,well.cz,4.5))for(const b of points(store.x,store.z,7)){pairs.push({a,b,d:Math.hypot(a.x-b.x,a.z-b.z)});}pairs.sort((a,b)=>a.d-b.d);
   for(const pair of pairs){const A=[pair.a.x,pair.a.z],B=[pair.b.x,pair.b.z],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz)||1;
    // Leave room for a person to steer around another resident without turning
    // the suggested street into a collision with a bed or shop frontage.
    if([-1.25,0,1.25].some(off=>{const a=[A[0]-dz/len*off,A[1]+dx/len*off],b=[B[0]-dz/len*off,B[1]+dx/len*off],c=roadCheck(a,null,b,1),h=roadHits(a,null,b,1);return c.rule||c.lots||c.water||h.block.length||h.svc;}))continue;
    return{x:pair.a.x,z:pair.a.z,y:terrainSupport111(pair.a.x,pair.a.z,.3),dest:{...pair.b,y:terrainSupport111(pair.b.x,pair.b.z,.3)}};}
   return{x:well.cx,z:well.cz+4.5,y:well.y,dest:{x:store.x,z:store.z+7,y:store.y}};
  }
  if(type==='water'&&well)return{x:well.cx,z:well.cz,y:well.y,dest:null};
  return{x:store.x,z:store.z,y:store.y,dest:type==='route'?{x:store.x+20,z:store.z,y:store.y}:null};
 }
 function roadSnapshot(){const ver=[worldVer,net.ver,net.sid,net.nid,net.segs.length].join(':');if(roadVersion===ver)return roads;roadVersion=ver;roads=net.segs.filter(s=>RT[s.t]&&!RT[s.t].hidden&&!RT[s.t].wall).map(s=>({id:s.id,a:s.a,b:s.b,points:segPoly(s,16)}));return roads;}
 function infrastructure(q){
  if(q.type==='water')return props.some(p=>p.tid==='well'&&(!p.lot||lotOf(p.lot)?.state==='done')&&Math.hypot(p.cx-q.x,p.cz-q.z)<=12);
  if(q.type==='reserve')return props.some(p=>['chest','stall','hall','warehouse','market','storehouse'].includes(p.tid)&&(!p.lot||lotOf(p.lot)?.state==='done')&&Math.hypot(p.cx-q.x,p.cz-q.z)<=12);
  return !!q.dest&&API.connected(roadSnapshot(),[q.x,q.z],[q.dest.x,q.dest.z],3);
 }
 function inviteAgain(q){for(const e of living())if(within(e,q)&&e.v.civicSeen15)delete e.v.civicSeen15[q.id];}
 function inspect(){for(const q of M.projects()){const old=q.status;M.inspect(q.id,infrastructure(q),dayCount);if(old==='neglected'&&q.status==='working')inviteAgain(q);}}
 function recordTerms(q,e){
  try{remember68(e,'civic15-'+q.type,(q.terms==='shared'?'You promised equal access and paid upkeep for ':'You posted an exclusion order for ')+title(q),playerDNA().uid);}catch(_){}
  if(q.terms==='ordered')try{HH.city112.grievance(st114Cid(e)||pid112(e),'civic15:order:'+q.id,8,1);}catch(_){}
 }
 function accept(e,type,terms){
  if(!enabled()||!adult(e))return false;
  const a=anchor(e,type),r=M.offer(type,terms,{...a,route:route(),speaker:String(uid68(e)),name:e.v.name,day:dayCount});
  if(!r.ok)return false;recordTerms(r.project,e);closePanel();endStoryScene69();
  followCampaign70({x:a.x,y:a.y,z:a.z},title(r.project)+' · bring materials');
  toast('civic15','Promise recorded. Visit the marked site, press Y and choose Fit the materials. Full terms are in Pause: Promises and public works.',6500);syncMarkers();return true;
 }
 const openings={
  'Asha Wren':{water:'A bucket is a small thing until someone says who may lower it. Will my mother have to ask you to drink?'},
  'Ivo Reed':{route:'Walk it carrying a full jar. If you cannot reach the store without climbing, you have drawn a line, not a road.'},
  'Willa Reed':{reserve:'You count mouths when a ship arrives. I count bowls when the store runs low. Whose bowl goes empty first?'},
  'Diego':{route:'I can ask people to mend a street. I cannot feed them a promise.',reserve:'Keep six meals aside before you call this a reserve. Otherwise we have built a box and given hunger a new name.'},
  'Gil':{reserve:'A store needs terms, a keeper and something inside it. You have spoken about the first two. What about supper?'}
 };
 const general={water:'The well stands close enough. What we need to settle is who can use it, and who keeps the bucket sound.',route:'We carry water between here and the store. Join the streets so a full jar gets home in one piece.',reserve:'Some households eat early. Others wait to see what is left. Keep a real reserve, and tell us who gets served.'};
 function offer(e,type){
  if(!enabled()||!adult(e))return false;
  const d=API.TYPES[type],dark=route()==='darkPath',line=openings[e.v.name]?.[type]||general[type];
  const shared='Share access. Pay '+d.shared+' coins now and 2 each day.';
  const choices=[{id:'civic15-shared',text:shared,run:()=>accept(e,type,'shared')}];
  if(dark)choices.push({id:'civic15-ordered',text:'Post the order. '+d.ordered+' coins. Ruling households only; upkeep unpaid.',run:()=>accept(e,type,'ordered')});
  else choices.push({id:'civic15-work',text:'What work will actually make a difference?',run:()=>st114Paged(e,'civic15-explain',e.v.name,[d.instruction,'Bring the materials to the work site. We inspect what is built before the agreement takes effect.'],t=>playStoryScene69({id:'civic15-terms',actor:e,title:e.v.name,line:t,choices:[{id:'terms',text:'Let us agree the terms.',run:()=>offer(e,type)},{id:'leave',text:'I need to prepare.',run:endStoryScene69}]}))});
  choices.push({id:'civic15-wait',text:'I cannot promise that yet.',run:()=>{endStoryScene69();say(e,'Then tell us when you can. We still have to get through tomorrow.');}});
  return playStoryScene69({id:'civic15-'+type,actor:e,title:e.v.name+' · '+d.title,line,gesture:'listen',choices});
 }
 function requirements(q){const d=API.TYPES[q.type];return Object.entries(d.materials).map(([id,n])=>n+' '+(ITEMS[id]?.label||id)).join(', ')+(q.type==='reserve'?', 6 ready meals':'')+', '+d[q.terms]+' coins';}
 function shortages(q){if(free())return[];const d=API.TYPES[q.type],list=[];for(const[id,n]of Object.entries(d.materials))if(available(id)<n)list.push((n-available(id))+' more '+(ITEMS[id]?.label||id));if(q.type==='reserve'&&foodCount15()<6)list.push((6-foodCount15())+' more ready meals');if(bbPurse113()<d[q.terms])list.push((d[q.terms]-bbPurse113())+' more coins');return list;}
 function fund(id){
  const q=M.find(id);if(!q||q.funded||q.status==='abandoned')return false;if(Math.hypot(P.x-q.x,P.z-q.z)>14){toast('civic15','Bring the materials to this neighbourhood. Choose Find the work site to mark it.',5000);return false;}
  const d=API.TYPES[q.type],missing=shortages(q);if(missing.length){toast('civic15','Still needed: '+missing.join(', ')+'. Your bag and the town store both count.',6500);return false;}
  if(!payer(d[q.terms]))return false;
  if(!free()){for(const[k,n]of Object.entries(d.materials))takeItem(k,n);if(q.type==='reserve')takeFood(6);}
  M.fund(id,dayCount);inspect();syncMarkers();toast('civic15',q.status==='ready'?'The work is ready. Ask '+first(person(q.speaker))+' to inspect it.':API.TYPES[q.type].instruction,6000);return true;
 }
 function finish(id,e){
  const q=M.find(id);if(!q||!adult(e)||String(uid68(e))!==String(q.speaker))return false;inspect();
  if(q.status!=='ready'){say(e,q.funded?'I will sign for a working service. Finish the route or replace what is missing.':'The terms are still words. Bring the materials to the site first.');return false;}
  const r=M.complete(id,dayCount);if(!r.ok)return false;
  try{addFriend(e,q.terms==='shared'?5:-3);if(q.terms==='shared'&&ST114.prom['p.asha.waterFirst']?.state==='open'&&q.type==='water')st114Keep('p.asha.waterFirst');}catch(_){}
  say(e,q.terms==='shared'?'I checked it myself. Keep the terms, and this is something we can build on.':'I have read your order. Some will be served. The others will remember who shut them out.');
  log(e.v.name+' inspected '+title(q)+'. '+(q.terms==='shared'?'The shared service opened.':'The ruling-community order took effect.'));syncMarkers();return true;
 }
 function refill(id){const q=M.find(id);if(!q||q.type!=='reserve'||q.reserve>18)return false;if(Math.hypot(P.x-q.x,P.z-q.z)>14){toast('civic15','Carry the meals to the reserve. Find the work site marks the place.',4000);return false;}if(!takeFood(6)){toast('civic15','Bring six ready meals. The reserve accepts food from your bag or the town store.',4000);return false;}M.replenish(id,6,dayCount);inspect();syncMarkers();return true;}
 function reform(id){const q=M.find(id);if(!q||q.terms!=='ordered')return false;const due=Math.max(0,API.TYPES[q.type].shared-API.TYPES[q.type].ordered);if(!payer(due)){toast('civic15','The agreed back pay is '+due+' coins. The order has not changed.',4000);return false;}M.reform(id,dayCount);for(const e of living())if(within(e,q)&&e.v.civicSeen15)delete e.v.civicSeen15[q.id];try{HH.city112.grievance(st114Cid(person(q.speaker))||q.speaker,'civic15:reform:'+q.id,-5,1);}catch(_){}inspect();syncMarkers();return true;}
 function impose(id){const q=M.find(id);if(!q||route()!=='darkPath'||q.terms!=='shared')return false;M.impose(id,dayCount,route());recordTerms(q,person(q.speaker));inspect();syncMarkers();return true;}
 function settle(id){const q=M.find(id);if(!q||!q.unpaid)return false;if(!payer(q.unpaid*2)){toast('civic15','The missed upkeep is '+q.unpaid*2+' coins.',4000);return false;}M.settle(id,dayCount);inspect();syncMarkers();return true;}
 function status(q){if(q.status==='abandoned')return'Terms withdrawn';if(q.completed==null)return q.status==='ready'?'Ready for the neighbours to inspect':q.funded?'Materials fitted; construction still needed':'Promise made; materials still needed';if(q.status==='neglected')return !q.infrastructure?'The service or connecting street is missing':q.unpaid>=2?'Workers stopped after two missed payments':'The food reserve is empty';return q.type==='reserve'?'Serving households · '+q.reserve+' meals left':'In daily use';}
 function openLedger(back){
  inspect();boardBack=back||null;return cmxRender('Promises and public works',()=>{
   let h='<p class="small">'+(route()==='darkPath'?'The Dark Path: each order decides who receives the city’s services. Exclusion saves upkeep but builds resentment.':'First Light: neighbours negotiate access and paid upkeep. A completed promise still needs looking after.')+'</p><p class="small">Shared agreements cost 2 coins per completed project per day. Two missed payments stop organised upkeep. Pay missed upkeep to restore it. Buildings remain. Daily upkeep stops while a menu is paused.</p>';
   if(!M.projects().length)h+='<p>Talk to an adult neighbour about streets and supplies. Water, a joined street and a food reserve can become practical promises. No task is accepted just by opening a conversation.</p>';
   h+='<p class="small">Unfinished promises have no sudden expiry. After three days, neighbours begin to resent waiting.</p>';
   if(free())h+='<p class="small">Creative supplies materials and upkeep freely. Turning Creative off restores their real costs.</p>';
   for(const q of M.projects()){
    const e=person(q.speaker);h+='<section class="civic15"><h3>'+esc(title(q))+'</h3><p>'+esc(status(q))+'. '+esc(q.terms==='shared'?'Equal access; paid upkeep.':'Ruling households only; upkeep unpaid.')+'</p><p>'+esc(API.TYPES[q.type].instruction)+'</p><p class="small">'+esc(q.funded?'Materials delivered.':'Needed: '+requirements(q))+'. '+esc(e?'Agreed with '+q.name+'.':'The person who asked is gone. Let another neighbour carry the promise.')+'</p>';
    if(!q.funded&&shortages(q).length)h+='<p class="small">Still needed: '+esc(shortages(q).join(', '))+'. Your bag and the town store both count.</p>';
    if(q.lastUser)h+='<p class="small">'+esc('Last used by '+q.lastUser.name+' on day '+q.lastUser.day+'.')+(q.type==='reserve'?' '+(q.served||0)+' meals served.':'')+'</p>';
    if(q.unpaid>0)h+='<p class="small">'+q.unpaid+' upkeep payment'+(q.unpaid>1?'s':'')+' missed.</p>';else if(q.lastPaid!=null)h+='<p class="small">'+q.lastPaidCoins+' coins paid for upkeep on day '+q.lastPaid+'.</p>';
    if(q.status!=='abandoned'){
     h+=cx('Find the work site',()=>followCampaign70({x:q.x,y:q.y,z:q.z},title(q)));
     h+=cx('Open the Build Book',()=>{closePanel();bbOpen113();});
     if(q.type==='route'&&q.dest)h+=cx('Find the other street end',()=>followCampaign70(q.dest,'Join this end to the well'));
     if(e)h+=cx('Find '+first(e),()=>followCampaign70(e,'Talk about '+title(q)));
     if(!q.funded)h+=cx('Fit the materials at this site',()=>{fund(q.id);openLedger(boardBack);});
     if(q.type==='reserve'&&q.funded&&q.reserve<=18)h+=cx('Add six meals at this site',()=>{refill(q.id);openLedger(boardBack);});
     if(q.terms==='ordered')h+=cx('Withdraw the exclusion order',()=>{reform(q.id);openLedger(boardBack);});
     if(q.unpaid>0)h+=cx('Pay missed upkeep ('+q.unpaid*2+' coins)',()=>{settle(q.id);openLedger(boardBack);});
     if(q.terms==='shared'&&route()==='darkPath')h+=cx('Replace this agreement with an order',()=>cmxRender('Replace the shared agreement?',()=>'<p>This excludes households outside the ruling community. Workers lose agreed upkeep. The town remembers the broken terms.</p>'+cx('Post the exclusion order',()=>{impose(q.id);openLedger(boardBack);}),()=>openLedger(boardBack)));
    }
    h+='</section>';
   }
   if(M.snapshot().history.length)h+='<h3>What the town remembers</h3>'+M.snapshot().history.slice(-8).reverse().map(x=>'<p class="small">Day '+x.day+': '+esc(x.text)+'</p>').join('');
   return h;
  },back||closePanel);
 }
 function conversation(e){
  const missing=Object.keys(API.TYPES).filter(t=>!M.projects().some(q=>q.type===t));
  const own=M.projects().find(q=>String(q.speaker)===String(uid68(e)));
  const lost=M.projects().find(q=>!person(q.speaker)&&within(e,q));
  if(!own&&!lost&&missing.length)return offer(e,missing[0]);
  const q=own||lost||M.projects()[0];
  if(q&&!person(q.speaker))return playStoryScene69({id:'civic15-successor',actor:e,title:e.v.name+' · a promise still owed',line:q.name+' is no longer here to inspect the work. The people who need it are still here.',choices:[{id:'carry',text:'Will you carry this public promise?',run:()=>{M.successor(q.id,String(uid68(e)),e.v.name,dayCount);conversation(e);}},{id:'book',text:'Show me the agreement.',run:()=>later(()=>openLedger())},{id:'leave',text:'I need to think.',run:endStoryScene69}]});
   if(q){inspect();let line=q.terms==='ordered'&&!privileged(e)?'The order has a place for your people. It has a queue for mine. We read the difference every morning.':q.status==='working'?'The service is open under our agreement. '+(q.type==='reserve'?'Keep food in it. An empty reserve is a promise made twice.':'Keep the terms as sound as the building.'):status(q)+'. We have not forgotten.';
   if(q.terms==='shared'&&q.status==='working'){
    if(q.reformed!=null)line='The exclusion notice is gone. That helps today. Trust will take longer than changing a notice.';
    else if(e.v.name==='Asha Wren'&&q.type==='water')line='My family can lower the bucket without asking. Keep it that way when the next ship brings more people.';
    else if(e.v.name==='Ivo Reed'&&q.type==='route')line='I can follow the street from here to the store. That is how I know it is finished. Keep the joins sound.';
    else if(e.v.name==='Diego'&&q.type==='reserve')line='A reserve is a start. It is not a supply line. Keep food coming, or the next hungry household will find your promise empty.';
    else if(e.v.name==='Willa Reed'&&q.type==='reserve')line='Now there is a bowl kept aside. Remember the household that arrives after the others have eaten.';
   }
   return playStoryScene69({id:'civic15-report',actor:e,title:e.v.name+' · '+title(q),line,choices:[{id:'inspect',text:q.status==='ready'?'Inspect the finished work.':'What remains to be done?',run:()=>{if(q.status==='ready')finish(q.id,e);else later(()=>openLedger());}},{id:'next',text:missing.length?'What else does the neighbourhood need?':'Show me our public agreements.',run:()=>missing.length?offer(e,missing[0]):later(()=>openLedger())},{id:'leave',text:'I will come back.',run:endStoryScene69}]});}
 }
 const markerTypes=['civic15_shared','civic15_ordered','civic15_neglected'];
 for(const [id,c]of [[markerTypes[0],K.straw],[markerTypes[1],K.red],[markerTypes[2],K.dark]])if(!PROP_TYPES[id])defP(id,'Public works notice','Decor',1,1,2,{block:false,cmf:0,coin:0,desc:'The terms under which this neighbourhood service operates.'},[bx(0,0,0,.12,1.8,.12,K.woodD),bx(0,1.1,0,.75,.58,.08,K.wood),bx(0,1.12,-.05,.5,.38,.02,c)]);
 for(const id of markerTypes)BB_SKIPPROP113.add(id);
 function syncMarkers(){
  for(const q of M.projects()){
   if(q.status==='abandoned')continue;
   const id=q.status==='neglected'?markerTypes[2]:q.terms==='ordered'?markerTypes[1]:markerTypes[0];let p=props.find(p=>p.id===q.marker&&markerTypes.includes(p.tid));
   if(!p)p=props.find(p=>markerTypes.includes(p.tid)&&!M.projects().some(o=>o!==q&&o.marker===p.id)&&Math.hypot(p.cx-q.x,p.cz-q.z)<10);
   if(!p){for(let n=0;n<12&&!p;n++){const a=(n+Object.keys(API.TYPES).indexOf(q.type)*4)*Math.PI/6,x=Math.round(q.x+Math.cos(a)*4),z=Math.round(q.z+Math.sin(a)*4);if(roadG[x+z*SX]||props.some(p=>Math.hypot(p.cx-x,p.cz-z)<1.5)||lots.some(l=>x>=l.x&&x<l.x+l.W&&z>=l.z&&z<l.z+l.D))continue;p=addPropNear81(id,x,z,groundY(x,z));}if(p)q.marker=p.id;}
   if(p)q.marker=p.id;
   if(p&&(p.tid!==id||p.t.label!==title(q)+' · '+status(q))){p.tid=id;p.t={...PROP_TYPES[id],label:title(q)+' · '+status(q)};worldVer++;}
  }
 }
 function visitTick(){
  const hr=gameHour();if(hr<7||hr>18)return;
  const candidates=living();
  for(const q of M.projects()){
   if(q.completed==null||q.status==='abandoned'||!q.infrastructure)continue;
   if(candidates.some(e=>e.v.civicVisit15?.id===q.id))continue;
   const pool=candidates.filter(e=>within(e,q)&&!e.v.civicVisit15&&!e.hidden&&!e.v.sleeping&&!e.v.wound11&&!(e.v.sick>0)&&!e.brawl&&!e.surr&&!e.ko72&&!e.hold63&&!e.carried63&&!e.v.captive&&!e.v.follow13&&!e.v.report&&!e.v.departure69&&!e.cop&&!e.flee&&!/^(sleep|healer|school|fight|work|gather|gil70)/.test(e.v.cur||'')&&(!e.v.job||hr>=17)&&(q.type!=='reserve'||e.v.civicMeal15!==dayCount)&&(e.v.civicSeen15?.[q.id]??-1)<dayCount);
   const e=pool[(q.cursor||0)%Math.max(1,pool.length)];if(e){q.cursor=((q.cursor||0)+1)%4096;e.v.civicVisit15={id:q.id,t:0};}
  }
 }
 // A walked street must use the same prop/lot obstruction check as placement.
 // Preflight the whole survey before charging or changing any road segments.
 function surveyBlock15(pieces,type){for(const q of pieces){const c=roadCheck(q[0],q[1],q[2],type),h=roadHits(q[0],q[1],q[2],type);if(c.rule)return c.rule;if(c.lots||h.block.length)return 'A building is in the way';if(h.svc)return (h.svc.t.label||'An object')+' is in the way';}return '';}
 const oldRoadTick15=bbRoadTick113;bbRoadTick113=function(dt){const w=BB113.walk,oldPieces=w?.pieces,r=oldRoadTick15.apply(this,arguments);if(w&&BB113.walk===w&&w.pieces!==oldPieces){const why=surveyBlock15(w.pieces||[],w.type);if(why){w.ok=false;w.msg+=' · '+why;if(!inMenu)bbRoadBar113();}}return r;};
 const oldRoadEnd15=bbRoadEnd113;bbRoadEnd113=function(build){const w=BB113.walk;if(build&&w){const why=surveyBlock15(bbRoadPieces113(w),w.type);if(why){w.ok=false;w.msg=why+'. Adjust your route, or press B to cancel.';bbRoadBar113();toast('road',w.msg,5000);return false;}}return oldRoadEnd15.apply(this,arguments);};
 const oldWant=civicWant;civicWant=function(e,want,hr){const r=oldWant.apply(this,arguments);if(enabled()&&e?.v?.civicVisit15&&['idle','social'].includes(r)&&!e.hidden&&!e.v.sleeping&&!e.brawl&&!e.hold63)return'civic15';return r;};
 const oldCase=civicCase;civicCase=function(e,dt,hr){
  if(e?.v?.cur!=='civic15')return oldCase.apply(this,arguments);
  const v=e.v,visit=v.civicVisit15,q=visit&&M.find(visit.id);
  if(!enabled()||!q||q.status==='abandoned'||!q.infrastructure||!adult(e)||e.brawl||e.hold63){v.civicVisit15=null;v.cur=null;return false;}
  visit.t+=dt;if(visit.t>24){(v.civicSeen15||={})[q.id]=dayCount;v.civicVisit15=null;v.cur=null;return false;}
  const p=propById(q.marker),x=p?.cx??q.x,z=(p?.cz??q.z)+1.7,y=terrainSupport111(x,z,.3)??groundY(x|0,z|0)+1;
  v.act=q.type==='reserve'?'Going to the neighbourhood reserve':q.type==='water'?'Fetching water under the public terms':'Checking the neighbourhood street';
  if(Math.hypot(e.x-x,e.z-z)>3){goTo(e,'civic15:'+q.id,()=>({goal:nearGoal(x,z,y,2),gx:x,gy:y,gz:z}),dt);return true;}
  (v.civicSeen15||={})[q.id]=dayCount;
  if(q.status==='working'&&allowed(e,q)){
   if(q.type==='reserve'){if(M.serve(q.id,1)){q.lastUser={name:v.name,day:dayCount};v.fed=true;v.ate=true;v.civicMeal15=dayCount;v.act='Taking a meal from the neighbourhood reserve';say(e,'A bowl kept aside. There is a difference between that and being told to wait.');}else say(e,'The reserve is empty. There is no meal to carry home.');}
   else{q.lastUser={name:v.name,day:dayCount};if(q.type==='water')v.civicWater15=dayCount;else v.civicRoute15=dayCount;say(e,q.type==='water'?'The bucket holds. We can use it without asking.':'This is a road I can carry something home on.');}
   if(q.lastUser&&!q.firstUse){q.firstUse={...q.lastUser};M.log(q,dayCount,q.lastUser.name+' became the first neighbour to use the '+(q.type==='reserve'?'food reserve':q.type==='water'?'neighbourhood well':'joined street')+'.');}
  }else{v.civicDenied15=dayCount;v.act=q.status==='neglected'?'Found the public service closed':'Turned away under the service order';say(e,q.status==='neglected'?'The notice is still here. The service is not.':q.type==='water'?'My name is not on their list. Water does not know that, but the keeper does.':q.type==='reserve'?'They kept a place in the store. They did not keep a bowl for our household.':'We mend this street too. Their notice calls it theirs.');}
  v.civicVisit15=null;v.cur=null;inspect();return true;
 };
 const oldMood=extraMood;extraMood=function(e,bed,add){const r=oldMood.apply(this,arguments);if(enabled()&&adult(e)&&typeof add==='function')for(const q of M.projects())if(q.status!=='abandoned'&&within(e,q)){if(q.completed==null){if(dayCount-q.made>=3)add(-2,'Still waiting for a promised neighbourhood service');}else if(q.status==='neglected')add(-4,'A public promise is no longer being kept');else if(!allowed(e,q))add(-7,'Excluded by the neighbourhood service order');else add(q.terms==='shared'?4:2,'The neighbourhood '+(q.type==='water'?'well':q.type==='route'?'street':'food reserve')+' is working');}return r;};
 // Originals also have a household-activity AI outside civicWant. Give their
 // short public-service errand a turn, then return to that same cultural AI.
 const oldAI=villagerAI;villagerAI=function(e,dt){const v=e?.v,hr=gameHour();if(enabled()&&adult(e)&&v.civicVisit15&&hr>=7&&hr<=18&&!e.hidden&&!v.sleeping&&!v.wound11&&!(v.sick>0)&&!e.brawl&&!e.flee&&!e.surr&&!e.ko72&&!e.hold63&&!e.carried63&&!e._hhFight&&!v.captive&&!v.report&&!v.follow13&&!v.departure69&&!e.cop&&(!v.job||hr>=17)){v.cur='civic15';e.working=false;const used=civicCase(e,dt,hr);if(used)return;}if(v?.civicVisit15){v.civicVisit15=null;if(v.cur==='civic15')v.cur=null;}return oldAI.apply(this,arguments);};
 HH.on('actionsFor:filter',function(a){
  if(!enabled()||!Array.isArray(a))return a;const e=tgtEnt,p=tgt?.prop;
  if(adult(e)&&!e.hold63&&!e.carried63&&!e.ko72&&!e.v.captive&&!e.v.sleeping&&!e.flee&&!e.brawl&&(e.v.fear12||0)<=dayCount){
   a.push({n:'Talk about our streets and supplies',ic:'',story105:true,fn:()=>later(()=>conversation(e))});
   for(const q of M.projects())if(q.status!=='abandoned'){
    if(!person(q.speaker)&&within(e,q))a.push({n:'Carry the household’s public promise',ic:'',story105:true,fn:()=>{M.successor(q.id,String(uid68(e)),e.v.name,dayCount);say(e,'The person who asked is gone. The people who need it are still here.');}});
    if(String(uid68(e))===String(q.speaker))a.push({n:'Inspect '+title(q),ic:'',story105:true,fn:()=>{finish(q.id,e);}});
   }
  }
  const q=p&&M.projects().find(q=>q.marker===p.id||p.tid==='well'&&q.type==='water'&&Math.hypot(p.cx-q.x,p.cz-q.z)<12);
  if(q){a.unshift({n:'Read the neighbourhood’s public terms',ic:'',fn:()=>later(()=>openLedger())});if(!q.funded)a.unshift({n:'Fit the materials · '+requirements(q),ic:'',fn:()=>fund(q.id)});if(q.type==='reserve'&&q.funded&&q.reserve<=18)a.unshift({n:'Add six meals to the reserve',ic:'',fn:()=>refill(q.id)});}
  if(p?.tid==='noticeboard')a.push({n:'Promises and public works',ic:'',fn:()=>later(()=>openLedger())});return a;
 },{id:'codex15/civic-actions',owner:'codex',order:150000});
 // Keep the primary campaign reply and normal Y interaction. Expose the new
 // topic in the conversation itself, rather than replacing the quick verb.
 const oldRoot=rootEntries78;rootEntries78=function(all,e){const r=oldRoot.apply(this,arguments),c=all.find(x=>x.n==='Talk about our streets and supplies');if(c&&!r.picked.includes(c)){r.picked=r.picked.slice();r.picked[Math.min(1,r.picked.length)]=c;r.rest=all.filter(x=>!r.picked.includes(x));}return r;};
 HH.on('openPause:after',function(){if(!enabled()||document.getElementById('civic15-open'))return;const box=scr.querySelector('.panel');if(!box)return;const b=document.createElement('button');b.className='btn';b.id='civic15-open';b.textContent='Promises and public works';b.onclick=()=>openLedger(()=>{closePanel();openPause();});box.appendChild(b);},{id:'codex15/civic-pause',owner:'codex',order:150000});
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(enabled()&&box&&!document.getElementById('civic15-hub')){const b=document.createElement('button');b.id='civic15-hub';b.className='btn';b.textContent='Promises and public works';b.onclick=()=>h.runWorld(()=>openLedger(()=>{closePanel();h.openHub();}));const after=[...box.children].find(b=>b.textContent==='Build Book');if(after)after.after(b);else box.appendChild(b);}return r;};}
 HH.on('tick:after',function(dt){
  if(!enabled()||paused||inMenu||bmOn||typeof dt!=='number')return;
  clock+=dt;if(clock<2)return;clock=0;
  try{
   inspect();const events=M.daily(dayCount,(_,n)=>{if(free())return true;if((town.coin||0)<n)return false;town.coin-=n;try{ledgerEntry15(n);}catch(_){}return true;});
   for(const ev of events){const q=M.find(ev.id);if(ev.kind==='unpaid')toast('civic15',title(q)+': upkeep is unpaid. The second missed payment stops the organised service.',5000);if(ev.kind==='ordered'&&((q.pressureDays||0)<3)){q.pressureDays=(q.pressureDays||0)+1;const excluded=living().filter(e=>within(e,q)&&!allowed(e,q));for(const e of excluded){try{const cid=st114Cid(e);if(cid&&/^orig\./.test(cid))HH.city112.grievance(cid,'civic15:'+q.id+':'+dayCount,4,1);}catch(_){}}}}
   inspect();syncMarkers();visitTick();
  }catch(e){fail('tick',e);}
 },{id:'codex15/civic-tick',owner:'codex',order:150000});
 function ledgerEntry15(n){ledger('civic upkeep',n);if(typeof window!=='undefined'&&town)town.civicPaid15=(town.civicPaid15||0)+n;}
 HH.on('extSave:filter',function(d){d.civic15=M.snapshot();return d;},{id:'codex15/civic-save',owner:'codex',order:150000});
 HH.on('extLoad:after',function(d){M=API.create(d?.civic15);clock=0;roadVersion=-1;roads=[];},{id:'codex15/civic-load',owner:'codex',order:150000});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);M=API.create();clock=0;roadVersion=-1;roads=[];return r;};
 // A delayed arrival notebook must not take over a street survey or another
 // new promise. Once the player has chosen this work, the notebook stays
 // available through Menu instead of reopening itself over live controls.
 const oldNotebookHold=open105HoldNotebook;open105HoldNotebook=function(){if(enabled()&&M.projects().length&&!CINE84.on){OPEN105.hold=false;uncover105();return true;}return oldNotebookHold.apply(this,arguments);};
 HH.on('tick:before',function(){if(enabled()&&M.projects().length&&OPEN105.hold&&!CINE84.on){OPEN105.hold=false;uncover105();}},{id:'codex15/civic-notebook-focus',owner:'codex',order:-150000});
 HH.civic15={state:()=>M.snapshot(),errors,open:openLedger,offer,accept,fund,finish,refill,reform,impose,settle,inspect,infrastructure,marker:syncMarkers};
 const style=document.createElement('style');style.textContent='.civic15{border-top:1px solid #72634e;padding:.6rem 0}.civic15 p{line-height:1.45}.civic15 .cmxb{min-height:44px!important;margin:.2rem!important;padding:.45rem .7rem!important}';document.head.appendChild(style);

})();
/* ===================== [CIVIC PROMISES v1.5] END ===================== */

/* ===================== [SETTLED GROUND v1.6] BEGIN ===================== */
/* owner codex. Derived terrain, photographic gait study and truthful HUD cores. */
(function(){
 'use strict';
 const G={caps:0,wet:0,stones:0,poses:0,errors:[]};
 const inside=(x,z)=>x>=1&&z>=1&&x<SX&&z<SZ;
 // Node aprons used a flat disk, even where a graded street descended onto
 // a bridge. Its terrain triangles could rise above the actual road ribbon.
 const oldRF=rfBuild;rfBuild=function(){
  const r=oldRF.apply(this,arguments);if(!RF.w||!net.segs.length)return r;
  const near=new Map(),changed=new Set();
  for(const s of net.segs){const T=RT[s.t];if(!T||T.wall)continue;const S=segSamples(s),radius=T.w/2+(T.verge||0)+.45;
   for(let k=1;k<S.length;k++){const a=S[k-1],b=S[k];if(HH.hills1206?.underground(s,a,b))continue;
    const dx=b.p[0]-a.p[0],dz=b.p[1]-a.p[1],ll=dx*dx+dz*dz||1;
    for(let z=Math.floor(Math.min(a.p[1],b.p[1])-radius);z<=Math.ceil(Math.max(a.p[1],b.p[1])+radius);z++)for(let x=Math.floor(Math.min(a.p[0],b.p[0])-radius);x<=Math.ceil(Math.max(a.p[0],b.p[0])+radius);x++){
     if(!inside(x,z))continue;const i=x+z*RFW;if(!RF.w[i])continue;
     const t=clamp(((x-a.p[0])*dx+(z-a.p[1])*dz)/ll,0,1),d=Math.hypot(x-a.p[0]-dx*t,z-a.p[1]-dz*t);if(d>radius)continue;
     const q=near.get(i);if(!q||d<q.d)near.set(i,{x,z,d,y:a.y+(b.y-a.y)*t,raised:!!HH.hills1206?.raised(s,a,b)});
    }
   }
  }
  G.caps=G.wet=0;
  for(const [i,q]of near){
   if(q.raised||rfWet([q.x,q.z])){RF.w[i]=0;G.wet++;}
   else if(RF.y[i]>q.y-.10){RF.y[i]=q.y-.10;G.caps++;}else continue;
   for(const [dx,dz]of [[0,0],[-1,0],[0,-1],[-1,-1]]){const x=q.x+dx,z=q.z+dz;if(inside(x,z))changed.add((x>>4)+(z>>4)*NCX);}
  }
  for(const i of changed)dirtyChunks.add(i);WALK111.patches.clear();return r;
 };
 // The three visible cores describe the resources depicted by their icons.
 // Eagle Eye is an eight-second ability, not the older bow-focus reservoir.
 const oldHud=ol119HudTick;ol119HudTick=function(){const r=oldHud.apply(this,arguments),H=OL119.hud;if(!H.el)return r;
  const active=CB.eagle>0,values={h:clamp(P.hp||0,0,100),s:clamp(P.stam||0,0,100),f:active?clamp(CB.eagle/8*100,0,100):100};
  const names={h:'Health',s:'Stamina',f:'Eagle Eye'};
  H.el.removeAttribute('aria-hidden');H.el.setAttribute('aria-label','Health, stamina and Eagle Eye');
  for(const k of ['h','s','f']){const n=values[k],b=H.box[k],v=(H.C*n/100).toFixed(1),c=Math.round(n/100*13),y=19-c;
   H.ring[k].setAttribute('stroke-dasharray',v+' '+H.C.toFixed(1));H.core[k].setAttribute('y',String(y));H.core[k].setAttribute('height',String(25-y));
   H.last['r'+k]=v;H.last['c'+k]=c;b.dataset.resource16=k==='h'?'health':k==='s'?'stamina':'eagle-eye';
   const text=k==='f'?(active?'Eagle Eye active: '+Math.ceil(CB.eagle)+' seconds left':'Eagle Eye ready. Tap D-pad Right.'):names[k]+': '+Math.round(n)+' percent';
   b.title=text;b.setAttribute('role','meter');b.setAttribute('aria-label',names[k]);b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');b.setAttribute('aria-valuenow',String(Math.round(n)));b.setAttribute('aria-valuetext',text);
   if(k==='f'){b.classList.toggle('gold',active);H.last.gf=active;b.classList.remove('low');}
  }return r;
 };
 // Walking feet use the same deck as the body, including water crossings.
 const oldFootGround=rig97GroundY;rig97GroundY=function(x,z,fb){if(!IN.on&&!CAS.on&&!(typeof CHARLAB_ON!=='undefined'&&CHARLAB_ON)){
  const y=HH.city1205.deck(x,z,0);if(Number.isFinite(y)&&Math.abs(y-fb)<1.2)return y;
 }return oldFootGround.apply(this,arguments);};
 // Muybridge's walk sequence: modest forward weight transfer, a soft stance
 // knee and toe clearance. Grade comes from the built surface, not ancestry.
 const oldRig=rig97Write;rig97Write=function(base,L,D,dn,o,A){
  const use=running&&!IN.on&&!CAS.on&&!(typeof CHARLAB_ON!=='undefined'&&CHARLAB_ON)&&A.m>.12&&!A.legs&&!rig106Down(o||{})&&!o?.fight&&!o?.carry63&&!o?.seat&&!o?.ride&&!o?.work&&!o?.armsOnly63&&!o?.viewmodel63;
  let slope=0;
  if(use){const x=base[12],y=base[13],z=base[14],len=Math.hypot(base[8],base[10])||1,fx=-base[8]/len,fz=-base[10]/len;
   const a=rig97GroundY(x+fx*.35,z+fz*.35,y),b=rig97GroundY(x-fx*.35,z-fz*.35,y);slope=clamp((a-b)/.7,-.55,.55);
   A.T1[0]-=clamp(slope*.24,-.07,.12)*Math.min(1,A.m);A.H1[0]+=clamp(slope*.10,-.04,.06);
   if(slope>0){if(Number.isFinite(A.kl))A.kl-=Math.max(0,Math.sin(A.ph+1.4))*slope*.18;if(Number.isFinite(A.kr))A.kr-=Math.max(0,Math.sin(A.ph+1.4+Math.PI))*slope*.18;}
  }
  const r=oldRig.apply(this,arguments);
  if(use&&Math.abs(slope)>.015){for(const [i,toe,stance]of [[22,23,Math.max(0,-Math.cos(A.ph))],[24,25,Math.max(0,Math.cos(A.ph))]]){
   const w=clamp((stance-.12)/.45,0,1),m=L[i],angle=Math.atan2(m[6],m[5]),target=clamp(Math.atan(slope),-.28,.34),sc=Math.hypot(m[4],m[5],m[6])||1,a=angle+(target-angle)*w*.85;
   m[5]=Math.cos(a)*sc;m[6]=Math.sin(a)*sc;m[9]=-Math.sin(a)*sc;m[10]=Math.cos(a)*sc;
   for(const j of [i,toe]){const p=RIG97.par[j];hMul(HM.w[j],p<0?base:HM.w[p],L[j]);HU.bones.set(HM.w[j],j*16);}
  }G.poses++;}return r;
 };
 // Low dry-stone courses give the existing filled terrace a readable face.
 // A single cached road buffer carries them; no per-stone entities or physics.
 const oldExtras=roadExtras;roadExtras=function(V){oldExtras.apply(this,arguments);let faces=0;const uv=tileRect('stone');
  for(const l of lots){if(l.state!=='done'||!BP_DEF[l.plan])continue;const [w,d]=bpDims(BP_DEF[l.plan],bpRotOfLot(l)),top=l.y+1;
   for(const [X,Z,dx,dz,nx,nz,N]of [[l.x,l.z,1,0,0,-1,w],[l.x+w,l.z,0,1,1,0,d],[l.x+w,l.z+d,-1,0,0,1,w],[l.x,l.z+d,0,-1,-1,0,d]]){
    for(let k=0;k<N&&faces<1800;k++){const mx=X+dx*(k+.5)+nx*.4,mz=Z+dz*(k+.5)+nz*.4;if(!inside(mx,mz))continue;const i=(mx|0)+(mz|0)*SX;if(roadFoot[i]||roadG[i])continue;
     const ground=surfRaw(mx,mz),lo=Math.max(top-4,Math.min(top,ground));if(top-lo<.45)continue;
     for(let y=lo;y<top-.04&&faces<1800;y+=.42){const jitter=(hash3(X+k,Z,Math.round(y*10),SEED)-.5)*.065,off=.047+jitter,hi=Math.min(top,y+.39),a=[X+dx*k+nx*off,y,Z+dz*k+nz*off],b=[a[0]+dx*.97,y,a[2]+dz*.97];
      pushQuad(V,a,b,[b[0],hi,b[2]],[a[0],hi,a[2]],uv,[1,0,.67+hash3(X+k,Z,Math.round(y*8),SEED)*.17]);faces++;
     }
    }
   }
  }G.stones=faces;
 };
 HH.settled16={stats:()=>({...G}),hud:()=>ol119HudTick(),refresh:()=>{HH.city1205.invalidate();HH.city1205.ensure();rfBuild();roadMeshVer=-1;},version:'1.6'};

})();
/* ===================== [SETTLED GROUND v1.6] END ===================== */

