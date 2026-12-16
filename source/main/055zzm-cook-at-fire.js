/* COOK16 — cook any meat at any fire: a hearth, a campfire, a burning house or a wildfire.
   Why: Jessie: "Make sure you can cook meat in the fires too, both camp and wild fire. You should be able to cook all
   meats, animal meats, human meat, pale one meat etc."
   What it hooks (one system, no parallel cooking):
   - FIRE16.list(): every lit fire with its kind (1 hearth/prop, 2 campfire block, 3 burning house, 4 wildfire cell).
   - The game's own items: raw_meat → cooked_meat, offal111 → cooked_meat, fish119 → fishc119,
     fresh_fish18 → cooked_fish18, flesh1195 → cookedflesh1195 (and PALE_FEEDING's source queues), plus new Pale flesh.
   - Eating (eat), the Pale sickness (SURV63), witnesses (remember68, npcSay), standings, approval (COMP16).
   Research: docs/COOKING.md.
   - A steady fire (hearth, campfire) cooks through if you wait [S: USDA 145/160/165 °F; heat must reach the centre].
   - A burning house or a wildfire is fierce and uneven: faster, but the outside chars before the centre is done, and a
     house fire taints the meat with the smoke of thatch and paint [G].
   - What risk the meat carries depends on the animal: pigs, boar and flesh-eaters carry trichina worms [S: CDC], birds and
     reptiles the gut fevers [S: USDA poultry 165 °F; G for reptiles]; raw or seared, they make you ill.
   - Human flesh: cooking does not make it safe; prions survive ordinary cooking [S: kuru, NAP].
   - Pale flesh (Jessie's design, game lore): raw, it carries the Pale sickness into you; cooked through, the fire burns
     the sickness out and what is left heals hard (health, stamina, wounds mend). Seared meat is both: some healing,
     some sickness.
   - Fire kills animals; scavengers and people take what the fire leaves [S: fire-front foraging]. FIRE16's burning
     beasts die as carcasses; part of their meat comes off the bone already cooked [G].
   Frame rules: nothing per frame but a small reused look entry while cooking; the queues change only at events. */
const COOK16 = (() => {
  const ST = { cooked: 0, seared: 0, ill: 0, ate: 0, fireKills: 0, err: null };
  /* ---------- items ---------- */
  try { defI('palemeat16', 'Pale flesh', 'food', { food: { hunger: 10, thirst: 0, hp: 0 }, cook: 'palemeatc16', stack: 20, desc: 'Grey, cold meat cut from a Pale One. It does not bleed the way meat should.' }); } catch (_) {}
  try { defI('palemeatc16', 'Cooked Pale flesh', 'food', { food: { hunger: 22, thirst: 0, hp: 30 }, stack: 20, desc: 'Cooked through, the fire has burned out the cold in it. What is left mends flesh fast: wounds close, strength comes back. It still smells wrong.' }); } catch (_) {}
  { const old = iconURL; iconURL = function (id) { if (id !== 'palemeat16' && id !== 'palemeatc16') return old.apply(this, arguments); if (iconCache[id]) return iconCache[id];
      const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), px = (x, y, col, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, raw = id === 'palemeat16', m = raw ? '#b8b4ae' : '#7a6a58';
      px(3, 5, m, 10, 7); px(4, 4, m, 8, 1); px(5, 12, m, 6, 1); px(5, 7, raw ? '#d8d6d2' : '#9a8670', 3, 2); px(9, 9, raw ? '#8a8e96' : '#4a3a2a', 2, 1); return iconCache[id] = c.toDataURL(); }; }
  /* raw → cooked, seconds per piece, the word for it */
  const RAW = { raw_meat: ['cooked_meat', 7, 'raw meat'], offal111: ['cooked_meat', 5, 'offal'], fish119: ['fishc119', 4, 'fish'], fresh_fish18: ['cooked_fish18', 4, 'fish'], flesh1195: ['cookedflesh1195', 7, 'the cut flesh'], palemeat16: ['palemeatc16', 8, 'the Pale flesh'] };
  const OUT = new Set(); for (const k in RAW) OUT.add(RAW[k][0]);
  /* ---------- what each piece carries: a small queue of flags per item id (newest at the back) ----------
     bits 0-1: 0 red meat, 1 trichina risk (pig, boar, flesh-eaters, rats, seals), 2 fowl, 3 reptile
     4 seared (charred outside, raw at the bone), 8 smoke-tainted, 16 human, 32 Pale */
  const Q = {}; const q = id => Q[id] || (Q[id] = []);
  function sync(id) { const a = q(id), n = Math.max(0, inv[id] | 0); while (a.length > n) a.shift(); return a; }
  function popFlag(id, done) { const a = sync(id), n = (inv[id] | 0) - (done | 0); /* pieces already popped this batch are still on the stack */ if (!a.length || n <= 0) return 0; return a.length >= n || Math.random() < a.length / n ? a.shift() : 0; }
  function pushFlags(id, f, n) { const a = q(id); for (let i = 0; i < n; i++) a.push(f); if (a.length > 200) a.splice(0, a.length - 200); }
  const GROUP = { boar72: 1, wolf72: 1, lynx72: 1, rat72: 1, seal72: 1, dove72: 2, reedhen72: 2, crane72: 2, auk72: 2, shearwater72: 2, owl72: 2, eagle72: 2, vulture72: 2, lizard72: 3, tortoise72: 3, viper72: 3 };
  /* butchering tags the meat with where it came from; a fire-killed beast is half cooked already */
  /* butchering may finish later (the carcass module makes it a timed job): the meat is tagged when it is handed over */
  const PEND = { g: 0, burned: false, t: -1e9 };
  { const old = skin72; skin72 = function (e) { if (e && e.carcass72) { PEND.g = GROUP[e.type] || 0; PEND.burned = !!e.fire16kill; PEND.t = performance.now(); } return old.apply(this, arguments); }; }
  { const old = giveItem; giveItem = function (id, n) { const r = old.apply(this, arguments);
      try { if (id === 'raw_meat' && n > 0 && performance.now() - PEND.t < 900000) { const g = PEND.g, burned = PEND.burned; PEND.t = -1e9; sync('raw_meat');
          if (burned) { const done = Math.ceil(n / 2); inv.raw_meat = (inv.raw_meat | 0) - done; if (inv.raw_meat <= 0) delete inv.raw_meat; old('cooked_meat', done, true); pushFlags('raw_meat', g, n - done); pushFlags('cooked_meat', g | 4 | 8, done); ST.fireKills++;
            toast('cook16', 'The fire got there first. Half of it is cooked on the bone, black outside and red at the joint.', 3600); try { refreshHotbar(); } catch (_) {} }
          else pushFlags('raw_meat', g, n); } } catch (err) { ST.err = String(err && err.message); }
      return r; }; }
  /* ---------- the fire you are at ---------- */
  const AT = { o: null, k: 0, d: 0 };
  function fireHere(x, z) {
    AT.o = null; AT.k = 0; if (typeof FIRE16 === 'undefined') return AT; const L = FIRE16.list(); let best = 1e9;
    for (let i = 0; i < L.n; i++) { const o = L.HP[i], k = o.k; if (k < 1 || k > 4) continue; let d = Math.hypot(o.x - x, o.z - z);
      /* a wildfire hotspot is the centre of an 8 m WEB16 cell of burning ground: measure to the edge of the burning square */
      if (k === 4) { const hc = (typeof WEB16 !== 'undefined' && WEB16.CELL || 8) / 2; d = Math.hypot(Math.max(0, Math.abs(o.x - x) - hc), Math.max(0, Math.abs(o.z - z) - hc)); }
      const ok = k <= 2 ? d < 3.2 : k === 3 ? d < o.r - 2.5 && d > o.r - 8.5 : d < 4.5 && o.d > .2; if (!ok) continue;
      const score = d + (k >= 3 ? 4 : 0); if (score < best) { best = score; AT.o = o; AT.k = k; AT.d = d; } }
    return AT;
  }
  const FIREWORD = ['', 'the hearth', 'the campfire', 'the burning house', 'the wildfire'];
  const ok = () => running && !bmOn && !(typeof IN !== 'undefined' && IN.on) && !P.inWater && !(P.burn16 > 0) && !P.riding;
  /* ---------- witnesses to cooking people ---------- */
  function seen(what) {
    let W = []; try { W = witnessesAt(P.x, P.z) || []; } catch (_) {} if (!W.length) return 0;
    const lines = what === 'pale' ? ['Is that— that’s one of THEM. You’re cooking it?', 'Get away from me with that.', 'God keep us. Burn it, don’t eat it.'] : ['That’s a person. That’s a PERSON on that fire.', 'No. No, no, no.', 'Holy Mother… what are you doing?'];
    try { npcSay(W[0], lines[(Math.random() * lines.length) | 0], 3200); } catch (_) {}
    for (const e of W) { try { remember68(e, 'cook16flesh', what === 'pale' ? 'Saw the newcomer cooking Pale flesh.' : 'Saw the newcomer cooking human flesh.', typeof playerDNA === 'function' ? playerDNA().uid : 0); } catch (_) {} try { bumpFeel(e, 'fear', 20, 'flesh'); } catch (_) {} }
    try { addStandings(what === 'pale' ? { settlers: -2, originals: -3 } : { settlers: -4, originals: -5 }, what === 'pale' ? 'you cooked Pale flesh' : 'you cooked human flesh', { witnesses: W }); } catch (_) {}
    try { if (typeof COMP16 !== 'undefined') COMP16.deed('flesh16', what === 'pale' ? 'You cooked the flesh of a Pale One.' : 'You cooked human flesh over the fire.', { why: 'you cooked a person' }); } catch (_) {}
    return W.length;
  }
  try { if (typeof COMP16 !== 'undefined') { COMP16.BASE.flesh16 = -7; COMP16.BASE.cook16 = 1; } } catch (_) {}
  /* ---------- cooking ---------- */
  const CUR = { on: false, id: '', k: 0, x: 0, y: 0, z: 0, t: 0, flare: 0 };
  function cook(id) {
    if (!ok() || ACT.cur) return false; const R = RAW[id]; if (!R || !(inv[id] > 0)) return false; const F = fireHere(P.x, P.z); if (!F.o) { toast('cook16', 'Get closer to the fire.', 2000); return false; }
    const k = F.k, n = Math.min(4, inv[id] | 0), fierce = k >= 3, dur = R[1] * n * (fierce ? .55 : 1), fx = F.o.x, fz = F.o.z;
    CUR.on = true; CUR.id = id; CUR.k = k; CUR.x = fx; CUR.z = fz; CUR.y = F.o.y || P.y; CUR.t = 0; CUR.flare = 0;
    try { sfx.hiss && sfx.hiss(); } catch (_) {}
    if (id === 'flesh1195' || id === 'palemeat16') seen(id === 'palemeat16' ? 'pale' : 'human');
    startAct({ name: (id === 'flesh1195' || id === 'palemeat16' ? 'Cooking ' : 'Roasting ') + R[2] + ' at ' + FIREWORD[k], dur, cook16: true,
      tick: (dt) => { const G = fireHere(P.x, P.z); if (!G.o || G.k !== k || !(inv[id] > 0) || P.burn16 > 0) { stopAct(false); return; }
        CUR.t += dt || 0; if (Math.random() < .012) { CUR.flare = 1; try { sfx.hiss && sfx.hiss(); } catch (_) {} } },
      end: () => { CUR.on = false; const m = Math.min(n, inv[id] | 0); if (!m) return; let sear = 0;
        for (let i = 0; i < m; i++) { let f = popFlag(id, i) & ~4; if (id === 'flesh1195') f |= 16; if (id === 'palemeat16') f |= 32;
          if (Math.random() < (fierce ? .45 : .04)) { f |= 4; sear++; } if (k === 3) f |= 8; pushFlags(R[0], f, 1); }
        takeItem(id, m); giveItem(R[0], m); ST.cooked += m; ST.seared += sear; G.cooked = (G.cooked || 0) + 1;
        if (id === 'flesh1195') try { const d = med71(); if (d && d.fleshSources1) { d.cookedFleshSources1 = d.cookedFleshSources1 || []; for (let i = 0; i < m && d.fleshSources1.length; i++) { const s = d.fleshSources1.shift(); d.cookedFleshSources1.push(s); try { paleMarkEvidence('handling human remains', s); } catch (_) {} } } } catch (_) {}
        try { sfx.place && sfx.place(); } catch (_) {}
        const what = ITEMS[R[0]].label.toLowerCase();
        toast('cook16', m + ' ' + what + (sear ? ' · ' + sear + ' charred outside and red at the bone' : '') + (k === 3 ? ' · it tastes of the burning thatch' : k === 4 ? ' · smoked black on the outside' : ''), 3400);
        if (k <= 2 && !(id === 'flesh1195' || id === 'palemeat16')) try { const near = COMP16.members().filter(e => Math.hypot(e.x - P.x, e.z - P.z) < 10); if (near.length) { COMP16.deed('cook16', 'You cooked for the fire.', {}); npcSay(near[0], ['Smells like a meal. Finally.', 'Turn it, or it’ll burn.', 'Leave some for the rest of us.'][(Math.random() * 3) | 0], 2600); } } catch (_) {}
      } });
    return true;
  }
  /* ---------- eating: what the meat carried ---------- */
  const GUT = { k: '', h: 0, until: 0, onset: 0, said: 0 }; /* the player's gut: 'gripe' (gut fever) or 'worm' (trichina) */
  const hours = () => dayCount * 24 + gameHour();
  function fallIll(k, onsetH, lenH) { if (GUT.k === 'worm' && k === 'gripe') return; GUT.k = k; GUT.onset = hours() + onsetH; GUT.until = GUT.onset + lenH; GUT.said = 0; ST.ill++; }
  function judge(id, f) {
    const raw = !!RAW[id], seared = !!(f & 4), g = f & 3; if (!raw && !seared) return;
    const w = raw ? 1 : .35; /* seared meat is safer than raw, not safe */
    if (id === 'fish119' || id === 'fresh_fish18') { if (Math.random() < .12 * w) fallIll('gripe', 4, 20); return; }
    if (g === 1 && Math.random() < .5 * w) fallIll('worm', 24, 140);
    else if ((g === 2 || g === 3) && Math.random() < .45 * w) fallIll('gripe', 6, 30);
    else if (Math.random() < (f & 16 ? .3 : .18) * w) fallIll('gripe', 6, 24);
  }
  /* raw Pale flesh infects; cooked through it heals hard; seared (red at the bone) does a little of both */
  const MEND = { until: 0 };
  function paleDose(cooked, seared) {
    if (cooked && !seared) { ST.healed = (ST.healed || 0) + 1; P.hp = Math.min(100, P.hp + 15); P.stam = 100; P.hurtT = 0; MEND.until = hours() + 3;
      try { if (P.bleed) P.bleed = 0; if (P.wound11) P.wound11 = 0; } catch (_) {}
      caption(['Heat runs out from your belly into your hands. The cuts on your arms pull closed as you watch.', 'Your strength comes back all at once, too fast, like something lent.', 'The ache goes out of you. Whatever the Pale are, this is why they do not stay down.'][(Math.random() * 3) | 0]); return; }
    if (seared) { P.hp = Math.min(100, P.hp + 8); MEND.until = hours() + 1; }
    if (typeof SURV63 === 'undefined' || mode !== 'survival' || SURV63.pending || SURV63.restoring) return; if (seared && Math.random() < .5) return; const first = !SURV63.infection;
    SURV63.infection = Math.min(100, (SURV63.infection || 0) + (seared ? 12 : 24));
    toast('cook16pale', first ? 'Something cold goes down with it. A whisper sits under your breathing. Treat it before it takes hold.' : 'The cold in you deepens.', 5000); }
  { const old = eat; eat = function (h) { const id = h && h.id; if (!id || !(RAW[id] || OUT.has(id))) return old.apply(this, arguments);
      const before = inv[id] | 0, f = RAW[id] ? (sync(id), (q(id)[0] || 0)) : 0, r = old.apply(this, arguments);
      try { if ((inv[id] | 0) < before) { ST.ate++; const fl = RAW[id] ? (q(id).shift() || 0) : popFlagEaten(id);
          judge(id, RAW[id] ? f : fl);
          if (id === 'palemeat16' || id === 'palemeatc16') { paleDose(id === 'palemeatc16', !!(fl & 4)); try { addStandings({ settlers: -2, originals: -3 }, 'you ate Pale flesh', { witnesses: witnessesAt(P.x, P.z) }); } catch (_) {} if (id === 'palemeat16') caption(['It is cold in your mouth. Your teeth ache with it.', 'It tastes of nothing. Then of iron. Then of someone else’s memory.'][(Math.random() * 2) | 0]); }
          else if (fl & 8) caption('It tastes of smoke and burning thatch.'); else if (fl & 4) caption('Black outside. Red at the bone.'); } } catch (err) { ST.err = String(err && err.message); }
      return r; }; }
  /* the eaten piece was already removed from inv by eat: read the front flag that belonged to it */
  function popFlagEaten(id) { const a = q(id), n = (inv[id] | 0) + 1; if (!a.length) return 0; return a.length >= n || Math.random() < a.length / n ? a.shift() : 0; }
  /* the illness itself, at 1 Hz: thirst, cramps, weak legs, the body shows it */
  let gutT = 0;
  function gutStep(dt) {
    if (MEND.until > hours() && !isCreative()) P.hp = Math.min(100, P.hp + dt * .25);
    if (!GUT.k) return; const now = hours(); if (now < GUT.onset) return; if (now > GUT.until) { toast('cook16gut', GUT.k === 'worm' ? 'The aches in your muscles finally ease.' : 'Your gut settles. You are weak, but it is over.', 3000); GUT.k = ''; return; }
    if (isCreative() || mode === 'calm') return;
    if (GUT.k === 'gripe') { P.thirst = Math.max(0, P.thirst - dt * .12); P.stam = Math.min(P.stam, 70); if (!GUT.said || Math.random() < .004) { GUT.said = 1; caption(['Your gut twists. You need to find a bush, now.', 'Cramps double you over.', 'You are sweating and shaking. Bad meat.'][(Math.random() * 3) | 0]); } }
    else { P.stam = Math.min(P.stam, 55); if (now - GUT.onset < 30) P.thirst = Math.max(0, P.thirst - dt * .06); if (!GUT.said || Math.random() < .003) { GUT.said = 1; caption(['Your muscles ache like you were beaten. Your eyes are puffed and sore.', 'Every step hurts in the calves. The pig meat. It was the pig meat.', 'Fever, and a deep ache in the jaw and the arms.'][(Math.random() * 3) | 0]); } }
  }
  /* ---------- Pale flesh: cut from a dead Pale One ---------- */
  function isPaleBody(b) { if (!b || b.tid !== 'body') return false; if (b.victim === 'An unknown Pale One') return true; try { const r = med71()?.people[Number(b.bodySource63 || b.bodyDNA63?.uid)]; return !!(r && r.role === 'pale'); } catch (_) { return false; } }
  function cutPale(b) { if (ACT.cur || !isPaleBody(b)) return false; const w = cbWeapon(); if (!w || !w.tool || !['dagger', 'axe', 'sword'].includes(w.tool.type)) { toast('cook16', 'You need a blade.', 2200); return false; }
    startAct({ name: 'Cutting flesh from the Pale One', dur: 5, sit: true, tick: () => { if (!props.includes(b) || Math.hypot(b.cx - P.x, b.cz - P.z) > 2.8) stopAct(false); },
      end: () => { if (!props.includes(b)) return; b.cut16 = (b.cut16 || 0) + 1; giveItem('palemeat16', 2); pushFlags('palemeat16', 32, 2); caption('The meat is grey and cold, and the blade comes away clean. It does not bleed the way it should.'); seen('pale'); } });
    return true; }
  /* ---------- the Y menu ---------- */
  HH.on('actionsFor:filter', function (a) {
    try { if (!ok() || ACT.cur) return a; const F = fireHere(P.x, P.z);
      if (F.o) for (const id in RAW) { if (!(inv[id] > 0) || !ITEMS[id]) continue; const n = Math.min(4, inv[id] | 0), R = RAW[id];
        a.push({ n: (id === 'flesh1195' || id === 'palemeat16' ? 'Cook ' : 'Roast ') + R[2] + (n > 1 ? ' (' + n + ')' : '') + ' at ' + FIREWORD[F.k], ic: '', fn: () => cook(id) }); }
      let b = null; try { b = nearBody(); } catch (_) {} if (b && isPaleBody(b) && (b.cut16 || 0) < 3) a.push({ n: 'Cut flesh from the Pale One', ic: '', fn: () => cutPale(b) });
    } catch (err) { ST.err = String(err && err.message); } return a;
  }, { id: 'lead/cook16:acts', owner: 'lead', order: 99490 });
  /* ---------- the look: fat dripping into the fire flares up; a thin smoke off the meat ---------- */
  try { FIRELOOK16.provider(function (add) { if (!CUR.on || !ACT.cur || !ACT.cur.cook16) return; CUR.flare *= .94; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      add('cook16', P.x + fx * .9, (CUR.k <= 2 ? CUR.y + .55 : P.y + .2), P.z + fz * .9, .18 + .22 * CUR.flare, 'patch', 20 + 60 * CUR.flare, .6 + .4 * CUR.flare); }); } catch (_) {}
  /* ---------- the body: crouched at the fire, the meat held out on a stick, turned now and then ---------- */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!A || !A.legs || !A.P0 || !A.T1 || !A.H1) return;
    if (!o || !o.player63 || o.armsOnly63 || o.viewmodel63 || !ACT.cur || !ACT.cur.cook16) return; const t = A.t || performance.now() / 1000, turn = Math.max(0, Math.sin(t * .8)) ** 6;
    A.P0[0] = D.legLen * .55; A.legs[0] = 1.5; A.legs[1] = -2.2; A.legs[2] = 1.4; A.legs[3] = -2.1; A.T1[0] = -.22; A.H1[0] = -.12;
    A.ra = 1.25; A.rf = .35 + .25 * turn; A.rz = .05; A.la = .9; A.lf = 1.3; A.lz = -.1;
  }, { id: 'lead/cook16:pose', owner: 'lead', order: 99491 });
  /* ---------- the company cooks too: at meal times, someone warming at a fire turns the camp's raw meat ---------- */
  let npcT = 0;
  function npcCook() { const hr = gameHour(); if (!((hr >= 11.5 && hr < 13.5) || (hr >= 18 && hr < 20.5))) return; if (!((town.stock.raw_meat | 0) > 0)) return;
    for (const e of ents) { if (e.dead || !e.v || !e.v.fire16go || e.v.fire16go.why !== 'warm' || e.v.cook16d === dayCount * 2 + (hr >= 18 ? 1 : 0)) continue; const F = fireHere(e.x, e.z); if (!F.o || F.k > 2) continue;
      e.v.cook16d = dayCount * 2 + (hr >= 18 ? 1 : 0); stockAdd('raw_meat', -1); stockAdd('cooked_meat', 1); ST.npcCooked = (ST.npcCooked || 0) + 1;
      if (Math.hypot(e.x - P.x, e.z - P.z) < 25) try { npcSay(e, ['There. That one’s done through.', 'Pass me the salt, if there’s any left.', 'Don’t eat it pink. My uncle did.'][(Math.random() * 3) | 0], 2600); } catch (_) {} return; } }
  /* ---------- fire kills beasts: FIRE16's burning animals become carcasses ---------- */
  HH.on('tick:filter', function (r, dt) {
    try { if (!running || paused || inMenu) return r; gutT += dt; if (gutT >= 1) { gutStep(gutT); gutT = 0; } npcT += dt; if (npcT > 7) { npcT = 0; npcCook(); }
      if (!ACT.cur || !ACT.cur.cook16) CUR.on = false; } catch (err) { ST.err = String(err && err.message); } return r;
  }, { id: 'lead/cook16:tick', owner: 'lead', order: 99492 });
  /* ---------- save ---------- */
  HH.on('extSave:filter', function (d) { d.cook16 = { q: Q, gut: GUT.k ? { k: GUT.k, onset: GUT.onset, until: GUT.until } : null }; return d; }, { id: 'lead/cook16:save', owner: 'lead', order: 99493 });
  HH.on('extLoad:after', function (d) { for (const k in Q) delete Q[k]; GUT.k = ''; const o = d && d.cook16; if (!o) return; if (o.q) for (const k in o.q) if (Array.isArray(o.q[k])) Q[k] = o.q[k].slice(-200).map(v => v | 0); if (o.gut) { GUT.k = o.gut.k; GUT.onset = o.gut.onset; GUT.until = o.gut.until; } }, { id: 'lead/cook16:load', owner: 'lead', order: 99494 });
  HH.on('startGame:before', function () { for (const k in Q) delete Q[k]; GUT.k = ''; CUR.on = false; }, { id: 'lead/cook16:reset', owner: 'lead', order: 99495 });
  return { RAW, Q, GUT, ST, CUR, fireHere, cook, cutPale, isPaleBody, judge, fallIll, gutStep, npcCook, pushFlags, state: () => Object.assign({}, ST, { gut: GUT.k, cooking: CUR.on }) };
})();
window.COOK16 = COOK16;
