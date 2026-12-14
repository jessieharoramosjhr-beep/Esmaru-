/* ===================== [LIVE v119.3] END ===================== */

/* ---------- 119.4 heir-era play pass (HP5) ----------
   Found playing the Heir's Time as developer, reviewer and artist; each fix sits under the line that says what was wrong. */
const HP5 = { hits: {} }; function hp5Hit(k) { HP5.hits[k] = (HP5.hits[k] || 0) + 1; }
/* 1. After the founder's death the heir was greeted by the founder's own Dark Path book ("You came ashore already on the Dark Path ·
   Kill or take the Originals · 14 still free"): eighteen years out of date and the wrong person's goals. The heir (and a custom life)
   now get their own notebook wherever the old book would have opened. */
try { openDark108 = (old => function () { try { if ((typeof hr3Heir === 'function' && hr3Heir()) || (typeof cu3Custom === 'function' && cu3Custom())) { hp5Hit('darkToNotebook'); return wf4Notebook(); } } catch (_) {} return old.apply(this, arguments); })(openDark108); } catch (e) { live3Err('hp5Dark', e); }
/*    The founder's book was opened at the landing, before the coast fever, and simply stayed on screen through the death and the handover.
   When the heir (or a custom life) is the one playing and the founder's book is still up, it is swapped for the heir's own. */
setInterval(() => { try { if (!running || !inMenu) return; if (!((typeof hr3Heir === 'function' && hr3Heir()) || (typeof cu3Custom === 'function' && cu3Custom()))) return; const h = document.querySelector('#screen h2, #screen .ttl, #screen h1');
    if (h && /^\s*◈?\s*The Dark Path/.test(h.textContent)) { hp5Hit('staleDark'); wf4Notebook(); } } catch (_) {} }, 700);
/* 2. The succession film ("Catalina de Lerma takes up what the Steward left") was shot from inside a wall: the in-world door scene sets its
   camera a fixed 6.5 m out from the nearest door at a fixed height, with no check for houses, slopes or trees. Every door scene's camera
   is now tested: if it is under the ground or cannot see what it looks at, the camera swings around the subject (both sides, closer and
   further, a little higher) to the first clear view. */
function hp5ClearCam(k) { try { if (!k || !Array.isArray(k.p) || !Array.isArray(k.l)) return k; const ok = p => { const g = c117Gy(p[0], p[2]); return p[1] > g + .7 && !cameraBlocked63(p[0], p[1], p[2]) && los86(p, k.l); };
    if (ok(k.p)) return k; const L = k.l, dx = k.p[0] - L[0], dz = k.p[2] - L[2], r0 = Math.hypot(dx, dz) || 5, a0 = Math.atan2(dz, dx);
    for (const da of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.5, -1.5, 2.2, -2.2, Math.PI]) for (const r of [r0, r0 * .75, r0 * .55, r0 * 1.2]) for (const up of [0, .6, 1.4]) {
      const x = L[0] + Math.cos(a0 + da) * r, z = L[2] + Math.sin(a0 + da) * r, y = Math.max(k.p[1], c117Gy(x, z) + 1.3) + up, p = [x, y, z]; if (ok(p)) { hp5Hit('camSwing'); return Object.assign({}, k, { p }); } }
    return k; } catch (_) { return k; } }
try { c117EndDoor = (old => function (s, o) { const r = old.apply(this, arguments); const st = r.stage; r.stage = (u, t) => { const out = st(u, t); try { if (out && s.keys && o && o.kin) { /* the household stands in a row between the door and the camera: film the heir past the end of the row, not through it */
          s.keys = s.keys.map(k => { if (!k || !Array.isArray(k.p) || !Array.isArray(k.l)) return k; const dx = k.p[0] - k.l[0], dz = k.p[2] - k.l[2], a = .78, cs = Math.cos(a), sn = Math.sin(a); return Object.assign({}, k, { p: [k.l[0] + (dx * cs - dz * sn) * .78, k.p[1] + .15, k.l[2] + (dx * sn + dz * cs) * .78] }); }); }
        if (out && s.keys) { if (!s._hp5d || s._hp5d.length !== s.keys.length) s._hp5d = s.keys.map(k => { const f = hp5ClearCam(k); return f && k && f.p && k.p ? [f.p[0] - k.p[0], f.p[1] - k.p[1], f.p[2] - k.p[2]] : [0, 0, 0]; }); /* the scene rewrites its keys every frame: keep the found correction */
        s.keys = s.keys.map((k, i) => k && Array.isArray(k.p) ? Object.assign({}, k, { p: [k.p[0] + s._hp5d[i][0], k.p[1] + s._hp5d[i][1], k.p[2] + s._hp5d[i][2]] }) : k); } } catch (_) {} return out; }; return r; })(c117EndDoor); } catch (e) { live3Err('hp5Cam', e); }
/* 3. The goal card at the top left still said "The Dark Path · Valle de la Ceniza" over the heir's goals. It now names the heir's time and the
   place the heir is in (the villa, the woods, the hamlet), as the founder's card named Valle de la Ceniza. */
try { darkObjective108 = (old => function (el) { const r = old.apply(this, arguments); try { if (r && el && ((typeof hr3Heir === 'function' && hr3Heir()) || (typeof cu3Custom === 'function' && cu3Custom()))) { const sm = el.querySelector('small'); const T = (typeof P118 !== 'undefined' && P118.towns1193) || []; let where = 'Valle de la Ceniza', bd = 60;
      for (const V of T) { const d = Math.hypot(V.x - P.x, V.z - P.z); if (d < bd) { bd = d; where = V.key === 'kastila' ? 'Santa María de Lerma' : V.key === 'keistila' ? 'Tavikeila' : (V.name || where); } }
      try { const F = P118.forest; if (F && F.x != null && Math.hypot(F.x - P.x, F.z - P.z) < 45) where = F.name || 'Olvunsa'; } catch (_) {}
      const lab = (hr3Heir() ? 'The Heir’s Time · ' : 'A Life of Your Own · ') + where; if (sm && sm.textContent !== lab) sm.textContent = lab; } } catch (_) {} return r; })(darkObjective108); } catch (e) { live3Err('hp5Obj', e); }
/* 4. Talking to someone in the villa square, the camera filmed the rollo of justice (a mesh, not blocks, so the camera tests went
   straight through it) and the conversation was a wall of grey stone with half a face behind it. The rollo, its steps and the fountain
   now count as solid for every camera test (conversations, films, the follow camera). */
function hp5Boxes() { const T = (typeof P118 !== 'undefined' && P118.towns1193) || [], key = T.map(V => V.key + V.x + ',' + V.z).join('|'); if (HP5.bk === key) return HP5.boxes; HP5.bk = key; const B = [];
  for (const V of T) { if (V.key !== 'kastila') continue; const g = V.y + 1, cx = V.x + 7, cz = V.z + 6, fx = V.x - 4, fz = V.z + 7;
    B.push([cx - 1.25, g - .05, cz - 1.25, cx + 1.25, g + .7, cz + 1.25]); B.push([cx - .4, g, cz - .4, cx + .4, g + 4.2, cz + .4]); B.push([cx - .5, g + 3.5, cz - .5, cx + .5, g + 3.85, cz + .5]);
    B.push([fx - 1.45, g, fz - .75, fx + 1.45, g + 1.55, fz + .55]); }
  return (HP5.boxes = B); }
try { cameraBlocked63 = (old => function (x, y, z) { if (old.apply(this, arguments)) return true; try { for (const b of hp5Boxes()) if (x > b[0] - .15 && x < b[3] + .15 && y > b[1] - .1 && y < b[4] + .1 && z > b[2] - .15 && z < b[5] + .15) return true; } catch (_) {} return false; })(cameraBlocked63); } catch (e) { live3Err('hp5CamBox', e); }
/* 5. "Go down to Olvunsa. See what eighteen years made of them." Nobody was there: the night-time home table kept sending the forest
   people back to their old houses in the vale, and by day even the oldest wandered the vale. Olvunsa's people now keep Olvunsa's
   beds, and its keepers (the elders and the small children) stay at the village: when nobody is watching, one who has drifted far
   is home again, as a keeper would be. Walkers still go down to the vale and the cane. */
try { assignHomes = (old => function () { const r = old.apply(this, arguments); try { const F = P118.forest; if (F && F.houses && F.people && typeof tw3Home === 'function' && (typeof hr3Heir === 'function' && hr3Heir())) tw3Home(F); } catch (err) { live3Err('hp5OlvHome', err); } return r; })(assignHomes); } catch (e) { live3Err('hp5OlvHomeHook', e); }
setInterval(() => { try { if (!running || inMenu || CINE84.on || !(typeof hr3Heir === 'function' && hr3Heir())) return; const F = P118.forest; if (!F || F.x == null) return;
    if (!HP5.olvHomed) { HP5.olvHomed = 1; try { tw3Home(F); } catch (_) {} }
    const dPF = Math.hypot(F.x - P.x, F.z - P.z);
    for (const id of F.people || []) { const e = villagers().find(o => uid68(o) === id); if (!e || e.dead || e.hidden) continue; const age = e.v.age ?? 30; if (age >= 10 && age < 55 && !(typeof HR3 !== 'undefined' && e.v.hp5keeper)) continue;
      if (e.v.captive || e.v.held || e.carried || (typeof st116Held === 'function' && st116Held(e))) continue;
      const dEF = Math.hypot(e.x - F.x, e.z - F.z), dPE = Math.hypot(e.x - P.x, e.z - P.z); if (dEF < 35 || dPE < 28 || dPF < 30) continue;
      const a = (uid68(e) % 12) / 12 * Math.PI * 2, x = F.x + Math.cos(a) * 3.5, z = F.z + Math.sin(a) * 3.5, g = (typeof groundY === 'function' ? groundY(Math.floor(x), Math.floor(z)) : F.y) + 1;
      e.x = x; e.z = z; e.y = g; e.v.path = null; e.v.gk = null; hp5Hit('olvKeeper'); } } catch (err) { live3Err('hp5Olv', err); } }, 4000);

/* ---------- 119.4 how the island sees you (CV5) ----------
   Jessie: dialogue should account for gender, race, culture, cleanliness, money and social class, and for how each people perceives
   those things in each other, researched from how they actually interacted.
   What each people judges, and how (sources in the 119.4 handoff and the Bible, "How the island sees you"):
   - Castilians judge by honra and calidad. A woman's honour lay in her conduct (recogimiento: kept close to the house, escorted out of
     it); a man's in arms, his word and his house. Don and doña marked standing and could be earned or bought, which old families
     resented. Dress above one's calidad was fined. Bathing often was suspect: the Crown banned "Moorish" practices, baths among them,
     in 1526 and 1566, and washing was used against moriscos; clean linen, not water, was the decent Castilian's cleanliness. Under
     the Partidas anyone under 25 needed a curador to sign for them, and the widow kept half of what the marriage earned (gananciales).
   - The Keilan judge by the Keeping: what you share, how you keep a hearth, whether you wash (the Castilians stink to them). Roles
     are chosen, not given by sex: keeper, walker or door one. A hoarded purse is a shame; a given meal is standing.
   - The mainland peoples (Ndasaro, Tálowe, Hirombe; patterns from Senegambia and the Bight) judge by washing (daily, and they noticed
     that Europeans did not), by people more than coin (wealth is who stands with you), and they know the market as women's ground.
     A head-wrap is dignity; when Louisiana's governor ordered free women of colour to cover their hair in 1786, they made the wrap
     finer than the law intended.
   - The English (the factor, the transported) judge by the convict stain: the exclusives shunned emancipists however rich they grew
     (Mary Reibey, transported at 13, became one of Sydney's richest merchants and was still a curiosity; here a girl at the Hard follows her pattern). A gentleman by his word
     and his coat; clean linen.
   - The French (the Company's people) judge by marriage and property: under the Custom of Paris a wife owned half of what the couple
     acquired; the women taken off the Paris police list had been called whores without trial and made property here they never could
     have at home.
   The heir's own traits read off the game: sex from the body, calidad from the Crown's book (city112), money from the purse, class from
   the rank and the house, cleanliness from the hygiene system (smell, blood, and a recent wash). */
const CV5 = { hits: {}, lastSmell: 0, washedAt: -1e9 }; function cvS() { P118.cv5 = P118.cv5 || {}; return P118.cv5; } /* saved with the game */ function cv5Hit(k) { CV5.hits[k] = (CV5.hits[k] || 0) + 1; }
function cv5Me() { const o = { sex: 'f', group: 'kastila', rank: 0, purse: 0, smell: 0, blood: 0, washed: false, night: false, wild: false, role: null, cur: null };
  try { o.sex = (playerDNA() && playerDNA().sex) === 'm' ? 'm' : 'f'; } catch (_) {}
  try { const C = city112(), r = C && C.person(pid112(P)); if (r) { o.group = r.group || o.group; o.rank = r.rank || 0; } } catch (_) {}
  try { o.purse = (typeof law !== 'undefined' && law.purse) || 0; } catch (_) {}
  try { o.smell = smell108(); o.blood = blood108(); } catch (_) {}
  o.washed = performance.now() - CV5.washedAt < 150000;
  try { const h = typeof gameHour === 'function' ? gameHour() : 12; o.night = h >= 20.5 || h < 5.5; } catch (_) {}
  try { const V = (P118.towns1193 || []).find(q => q.key === 'kastila'); o.wild = !!(V && Math.hypot(V.x - P.x, V.z - P.z) > 60) && !(typeof CAMP70 !== 'undefined' && (CAMP70.homes || []).some(h => h.door && Math.hypot(h.door.x - P.x, h.door.z - P.z) < 25)); } catch (_) {}
  try { o.role = cvS().role || null; o.cur = cvS().cur || null; } catch (_) {}
  return o; }
/* a recent wash: the smell dropping sharply */
setInterval(() => { try { if (!running) return; const s = smell108(); if (CV5.lastSmell - s > 25) CV5.washedAt = performance.now(); CV5.lastSmell = s; } catch (_) {} }, 3000);
function cv5Culture(e) { try { const k = typeof ts3Kind === 'function' ? ts3Kind(e) : null; if (k === 'keilan') return 'keilan'; if (k && ['ndasaro', 'talowe', 'hirombe', 'nasi', 'bigbaka', 'abla'].includes(k)) return 'mainland';
    const t = typeof tongueOf72 === 'function' ? tongueOf72(e) : null; if (t && t.first === 'english') return 'english'; if (t && t.first === 'french') return 'french';
    const C = city112(), r = C && C.person(pid112(e)); if (r && r.group === 'keistila') return 'keistila'; if (e.v.native63) return 'keilan'; } catch (_) {} return 'kastila'; }
const CV5_TITLE = { kastila: { f: 'Doña', m: 'Don' }, english: { f: 'Miss', m: 'Sir' }, french: { f: 'Mademoiselle', m: 'Monsieur' } };
/* Lines by speaker's people, then topic; {t} the title the speaker uses, {n} the heir's first name. Each topic says who it fits. */
const CV5_LINES = {
  kastila: {
    greet_f: ['God keep you, {t} {n}.', 'Vuestra merced is up early.', 'God and Our Lady be with you, señora.'],
    greet_m: ['God keep you, {t} {n}.', 'Vuestra merced is up early.', 'God and Our Lady be with you, señor.'],
    wild_f: ['{t} {n}, out past the last field with no one at your side? Take a man of the house with you. People talk, and talk sticks.', 'A doña in the woods like a goatherd. Your father would have had a word with you, and with whoever let you go.'],
    night_f: ['After the Angelus a maiden of your house is indoors, {t} {n}. I say it for your honra, not for mine.'],
    wild_m: ['{t} {n}, the watch rides at dusk. A Lerma rides at the front of it.'],
    night_m: ['Abroad at this hour, {t} {n}? Carry a blade where it shows. The Keilan count who goes armed.'],
    marry_f: ['Pineda\'s son has a good horse and better blood. I only say it.', 'Until you marry or turn twenty-five, the law wants a man to sign for you. The friar knows a good man.'],
    marry_m: ['Take a wife of good blood, {t} {n}, before some girl of the quarters makes you a father. The friar counts those children too.'],
    role_walker_f: ['They say the young doña walks the paths with the Keilan. In Castile we would call that disorder.'],
    role_keeper_m: ['They say {t} {n} grinds keivami at the hearth like the women. A man of your house leaves that to the servants.'],
    role_door: ['The friar says the Keilan have a word for people who are neither one thing nor the other. He does not like the word.'],
    women_f: ['A word between women, {t} {n}: half of what you and a husband earn is yours by law, the gananciales. Never sign it away.', 'The friar says we should keep to the house like nuns. The friar has never carried water up from the spring.'],
    keistila: ['The book writes you of both hearths, {t} {n}, and the book is not kind to that. Your father\'s name over the door does more for you than the friar\'s ink.', 'A mestiza steward. The Crown\'s men will want to read the father\'s will twice.', 'Of two hearths and steward of the vale. My grandmother would not believe it. I am not sure I do.'],
    lineage: ['In Castile “clean” means your grandparents, not your neck. To sit on a council there you prove clean blood. Witnesses can be bought, they say; I would not know.', 'Even the old chiefs’ grandsons are don now. Don Tenesor of the rocks. The friar says a king’s blood is a king’s blood, if it is baptised.', 'A canon of Las Palmas was the son of an island woman, and nobody minds now that he wears purple. The Church finds room.'],
    keistila_m: ['A mestizo steward. The Crown\'s men will want to read the father\'s will twice.', 'Of two hearths and steward of the vale. My grandmother would not believe it.'],
    poor: ['They say the house of Lerma is short of coin. A don without money is a man with a long name.', 'With respect, vuestra merced, the purse is light. The Genoese at the mill lend, but they lend like Genoese.'],
    rich: ['Everyone is don now, if the purse is heavy enough. Your father bought half his.', 'Money makes a doña of anyone these days. Not that I mean you, {t} {n}.'],
    rich_m: ['Everyone is don now, if the purse is heavy enough. Your father bought half his.', 'Money makes a don of anyone these days. Not that I mean you, {t} {n}.'],
    dirty: ['Your linen, {t} {n}. Forgive me. A clean shirt says more of a house than a fine coat.', 'You smell of the goat pens, {t} {n}. Change your linen before the friar sees you.'],
    blood: ['Blood on you, {t} {n}. Whose? No, I will not ask. Wash before the square sees it.'],
    washed: ['Washing in the river again, {t} {n}? The Keilan do it every day. In Castile the Inquisition asked moriscos about their bathing. I only say it.', 'You smell of water and nothing else. The old Christians at home would wonder what you were washing off.'],
  },
  keilan: {
    women_f: ['Your people write the house in a man\'s name. Ours write it under whoever keeps the fire.', 'The Castilians send a man to walk behind their women. We send whoever knows the path.'],
    women_m: ['A man who keeps the hearth is not laughed at here. Only in the villa.'],
    role_walker_f: ['You walk the paths. Good. Most women keep, and nobody asks why when one does not.'],
    role_keeper_m: ['You keep the fire. The villa laughs. The fire does not.'],
    role_door: ['Veesatan: the door one, between the hearth and the path. The door is the hardest place to stand.'],
    keistila: ['Two hearths in your skin. The Castilians count it as half. We count it as two.'],
    kastila: ['Your mother came on the ships. You are Kastila. We say nera to you, not nasi. That can change.'],
    lineage: ['Bentagay’s grandson calls himself don now, and the friar writes it. His grandmother would have called him something else.', 'When a Castilian took a Keilan girl to the friar’s water, the young man she was promised to went up to the high woods and did not come down. That was in your father’s time.'],
    rich: ['Your purse is heavy and the woods are hungry. A full hand that stays shut is a shame here, whatever the villa calls it.'],
    poor: ['Your purse is light and you still came. That counts for more with us than the other way round.'],
    dirty: ['You smell like the villa. Go to the water before you come to the fire.'],
    washed: ['You washed. Now we can talk.'],
    blood: ['Blood on you. Wash before you come near a hearth; the dead follow blood.'],
  },
  keistila: {
    keistila: ['You are like us, of both hearths. In the villa they will smile at you and write you down a rank.', 'They call us mestizos in the book. In the hamlet we call ourselves Keistila, and we laugh at the book when the watch is gone.'],
    kastila: ['You are of the ships, steward. We work your father\'s cane for a wage. Be fair with the wage and we will be fair with you.'],
    women_f: ['In the villa a woman of both hearths is watched twice: once for being a woman, once for the other half.'],
    women_m: ['The villa wants you to be more Castilian than the Castilians. Do not let them make you hard to prove it.'],
    rich: ['A heavy purse makes a mestizo almost white in the villa. Almost.'],
    dirty: ['Wash at our well before you go up to the square. They notice it more on us.'],
  },
  mainland: {
    women_f: ['On the coast where I was taken, a woman who married a white trader could own forty people and hire them to the Company. She walked to the Christmas Mass by lantern light in silk. I was one of the forty.', 'Where I was born the market belonged to the women. Here the Castilians count my coins as my master\'s.', 'Your head is bare, young mistress. Where I come from the wrap is how a woman says who she is.'],
    women_m: ['You stand like a man who has never carried a load. Your father did, once, whatever he told you.'],
    rich: ['Coin is a cold thing to be rich in. Where I come from a rich person has people: who will stand with you, steward?'],
    poor: ['You have few coins and fewer people. Be careful; the people are the part that matters.'],
    dirty: ['At home you would be sent to the river before you could greet anyone. The Castilians go months like that. We noticed on the ship.'],
    washed: ['You washed. Good. Most of your people think water is a sickness.'],
    keistila: ['Of two hearths. In the Crown\'s book you are above me and below them. A ladder is still a ladder.'],
  },
  english: {
    greet_f: ['Miss {n}. Good day to you.'], greet_m: ['Sir. Good day to you.'],
    women_f: ['A woman giving the orders. The factor\'s wife kept the warehouse at the Hard the whole year he was in London, and the books were never better. Miss.', 'There is a girl at the Hard who came over for stealing a horse, dressed as a boy to do it. She owns two boats now. The fine people still will not sit at her table.'],
    rich: ['Money never washed the stain off a convict in the colony, miss. The exclusives saw to that.'],
    lineage: ['They judged the men for what they stole and the women for being women. In the women’s house they crop your hair if you answer back, so the whole Hard can see.'],
    dirty: ['Clean linen, if you will forgive me. A gentleman is known by it.'],
  },
  french: {
    greet_f: ['Mademoiselle. Bonjour.'], greet_m: ['Monsieur. Bonjour.'],
    women_f: ['Under the Custom of Paris a wife owns half of what the house gains. Your Castilians keep something like it, I am told.', 'In Paris they put my name on a police list and called me what they liked. Here I have a lot, and a husband I chose, more or less.'],
    rich: ['Here a woman with a dowry can choose. At home her father chose.'],
    lineage: ['The Code forbids a white man to marry a Black woman. It does not forbid what happens after dark, and the children belong to her master. Write that in your friar’s book.'],
    dirty: ['Un peu d\'eau, peut-être? A little water. Even the Castilians use it on Sundays.'],
  },
};
/* pick the line that fits who is speaking and who the heir is; the most telling thing comes first */
function cv5Pick(e) { const c = cv5Culture(e), me = cv5Me(), L = CV5_LINES[c]; if (!L) return null; const sx = me.sex, spf = (() => { try { return sexOf(e) === 'f'; } catch (_) { return false; } })(), out = [];
  const add = (k, w) => { const a = L[k]; if (a && a.length) out.push([k, w]); };
  if (me.blood > 20) add('blood', 6); if (me.smell >= 45) add('dirty', 5); if (me.washed) add('washed', c === 'kastila' ? 3 : 4);
  if (me.wild) add('wild_' + sx, 3); if (me.night) add('night_' + sx, 3);
  if (me.role === 'walker' && sx === 'f') add('role_walker_f', 3); if (me.role === 'keeper' && sx === 'm') add('role_keeper_m', 3); if (me.role === 'door') add('role_door', 2);
  if (me.group === 'keistila') add(c === 'kastila' && sx === 'm' ? 'keistila_m' : 'keistila', 3); else if (c === 'keilan' || c === 'keistila') add('kastila', 2);
  if (me.group === 'keistila' && (c === 'kastila' || c === 'french')) add('lineage', 2); else if (c === 'keilan' || c === 'english') add('lineage', 1);
  if (me.purse >= 150) add(c === 'kastila' && sx === 'm' ? 'rich_m' : 'rich', 2); if (me.purse < 15) add('poor', 2);
  if (c !== 'kastila' || spf) add('women_' + sx, 2); if (c === 'kastila' && !me.cur && (typeof hr3Heir === 'function' && hr3Heir())) add('marry_' + sx, 1);
  add('greet_' + sx, 1); if (!out.length) return null;
  let tot = out.reduce((a, [, w]) => a + w, 0), r = Math.random() * tot, key = out[0][0]; for (const [k, w] of out) { r -= w; if (r <= 0) { key = k; break; } }
  const pool = L[key], seen = (CV5.seen ||= {}), avail = pool.filter(s => !seen[e.v.name + '|' + s]); const line = (avail.length ? avail : pool)[Math.floor(Math.random() * (avail.length ? avail : pool).length)];
  seen[e.v.name + '|' + line] = 1; let T = (CV5_TITLE[c] || CV5_TITLE.kastila)[sx]; const n = (FAM.me || '').split(' ')[0];
  /* a heir of both hearths with a light purse does not always get the doña: some settlers say señora, a few say the name and nothing else */
  if (c === 'kastila' && me.group === 'keistila' && me.purse < 40) { const r = (uid68(e) % 10); if (r < 2) T = ''; else if (r < 5) T = sx === 'f' ? 'señora' : 'señor'; }
  return { key, c, text: line.replace(/\{t\} /g, T ? T + ' ' : '').replace(/\{t\}/g, T).replace(/\{n\}/g, n) }; }
/* the Keilan speak Keilan: a newcomer hears the greeting; someone who knows enough of the tongue hears what is meant */
function cv5Say(e) { const p = cv5Pick(e); if (!p) return false; if ((p.c === 'keilan') && (typeof keilanSkill72 === 'function' ? keilanSkill72() : 0) < 30) return false;
  npcSay(e, (p.c === 'keilan' ? '(in Keilan) ' : p.c === 'mainland' ? '(in Castilian, slowly) ' : '') + p.text, 3800 + p.text.length * 30); cv5Hit(p.c + ':' + p.key); return true; }
/* hand the settler and stranger barks of the heir's island to this, and give the Keilan their perceptions once they can be understood */
try { cu5Tick = (old => function () { if (!running || inMenu || !cu5Heir() || CINE84.on) return; const now = performance.now(); if (now - (CU5.t || 0) < 4500) return;
    const near = villagers().filter(e => e && e.v && !e.dead && !e.hidden && (e.v.age ?? 30) >= 12 && Math.hypot(e.x - P.x, e.z - P.z) < 6 && Math.abs(e.y - P.y) < 2.5); if (!near.length) return;
    const e = near[Math.floor(Math.random() * near.length)], c = cv5Culture(e), key = e.v.name + ':' + dayCount + ':v'; if (CU5.said[key] && CU5.said[e.v.name + ':' + dayCount]) return;
    if (c === 'keilan' && Math.random() < .6) return old.apply(this, arguments); /* the Keilan greeting and sayings, in Keilan */
    CU5.t = now; if (!CU5.said[key] && cv5Say(e)) { CU5.said[key] = 1; return; } return old.apply(this, arguments); })(cu5Tick); } catch (e) { live3Err('cv5Hook', e); }
/* in a conversation, the first thing someone says is also shaped by who you are to them */
try { dialogueOpening83 = (old => function (e, f) { try { /* authored openings win: the story cast and anyone with an original voice keep their own first line (lead's S01 note) */
  const authored = (typeof dialogueOriginalVoice83 === 'function' && dialogueOriginalVoice83(e)) || (typeof SAGA69 !== 'undefined' && SAGA69.actors && SAGA69.actors.some(a => a.id === (typeof dialogueId83 === 'function' ? dialogueId83(e) : null)));
  if (!authored && cu5Heir() && e && e.v && Math.random() < .4) { const p = cv5Pick(e); if (p && !(p.c === 'keilan' && keilanSkill72() < 30)) { cv5Hit('open:' + p.key); return p.text; } } } catch (_) {} return old.apply(this, arguments); })(dialogueOpening83); } catch (e) { live3Err('cv5Open', e); }

/* ---------- under twenty-five: the curador ----------
   Castile counted anyone under twenty-five a minor: a tutor to fourteen (twelve for a girl), then a curador who signed for them until
   twenty-five. An eighteen-year-old heir could inherit the vale but could not sell, lease or bind it alone. The way out was a royal
   dispensation of age. A daughter heard one thing more: marry, and her husband would sign instead. Castile had seen a woman govern:
   Beatriz de Bobadilla held La Gomera and El Hierro after her husband was killed in 1488, until her son was grown. */
function cv5CuradorScene() { if (cvS().cur || cvS().curAsked) return; cvS().curAsked = dayCount; const me = cv5Me(), f = me.sex === 'f', n = (FAM.me || '').split(' ')[0], S = fc3S();
  const body = '<p>' + htmlText67('Fray Tomás and Gonzalo Pineda are waiting under the chapel porch, where the council sits. The friar has the law open on his knee: the Partidas count anyone under twenty-five as a minor. Until then a curador must sign for you: every sale, every lease, every law you make for the vale.') + '</p>' +
    '<p>' + htmlText67(f ? '“Until you are twenty-five,” Pineda says, “or until you marry. Then your husband signs.” He does not look at his son, standing behind him. He does not need to.' : '“A formality,” Pineda says. His eyes say it is not one. “Until you are twenty-five, someone of standing signs beside you.”') + '</p>' +
    (me.group === 'keistila' ? '<p>' + htmlText67('He lowers his voice. “And the book writes you of both hearths. A curador of old Christian blood would make you easier for the Crown’s men to obey.”') + '</p>' : '') +
    (f ? '<p class="small">' + htmlText67('Fray Tomás, not unkindly: “Doña Beatriz de Bobadilla held La Gomera and El Hierro after her husband fell, until her son was grown. The Crown has let a woman govern before. It has never let a minor sign alone.”') + '</p>' : '');
  panel70('Under twenty-five', body, [
    ['cv5curFriar', 'Name Fray Tomás curador (the Church signs beside you)', () => { cvS().cur = 'friar'; S.pp.piety = Math.min(100, S.pp.piety + 8); S.op.friar = (S.op.friar || 0) + 2; S.op.grant = (S.op.grant || 0) - 1; toast('cv5', 'Fray Tomás will sign beside you. The Church will read everything you sign.', 4200); closePanel(); cv5Hit('cur:friar'); }],
    ['cv5curPineda', 'Name Gonzalo Pineda curador (the grant holders sign beside you)', () => { cvS().cur = 'grant'; S.pp.prestige = Math.min(100, S.pp.prestige + 5); S.op.grant = (S.op.grant || 0) + 3; try { addStanding('settlers', 6, 'curador'); } catch (_) {} toast('cv5', f ? 'Pineda will sign beside you. His son will call on Sunday.' : 'Pineda will sign beside you, and remind you of it.', 4200); closePanel(); cv5Hit('cur:grant'); }],
    ['cv5curCrown', 'Write to the Crown for a dispensation of age (30 coins, six days)', () => { if ((law.purse || 0) < 30) { toast('cv5', 'The notary wants 30 coins for the petition, and the purse is short.', 3600); return; } law.purse -= 30; cvS().cur = 'pending'; cvS().curDue = dayCount + 6; S.pp.prestige = Math.max(0, S.pp.prestige - 3); S.op.grant = (S.op.grant || 0) - 1; try { addStanding('crown', 4, 'dispensation'); } catch (_) {} toast('cv5', 'The petition goes on the next ship. Until the answer comes, nothing you sign holds.', 4600); closePanel(); cv5Hit('cur:crown'); }],
    ['cv5curLater', 'Not today', () => { cvS().curAsked = dayCount; closePanel(); }]]); }
setInterval(() => { try { if (!running || inMenu || CINE84.on || !(typeof hr3Heir === 'function' && hr3Heir())) return;
    if (cvS().cur === 'pending' && dayCount >= (cvS().curDue || 0)) { cvS().cur = 'crown'; toast('cv5', 'The Crown’s letter came on the ship: by royal grace you are of age in law, and sign for yourself.', 5200); cv5Hit('cur:granted'); return; }
    if (cvS().cur || (cvS().curAsked && dayCount - cvS().curAsked < 3)) return; const V = (P118.towns1193 || []).find(q => q.key === 'kastila'); if (!V || Math.hypot(V.x - P.x, V.z - P.z) > 18) return; if (!hr3Seen().cas) return;
    CV5.curT = (CV5.curT || 0) + 1; if (CV5.curT > 12) { CV5.curT = 0; cv5CuradorScene(); } } catch (err) { live3Err('cv5Cur', err); } }, 1000);

/* ---------- keeper, walker or door one: the question the Keilan ask ----------
   The Castilians ask whose child you are; the Keilan ask what you do. Most women keep and most men walk, and crossing over is
   ordinary. The answer changes what each side says about the heir. */
function cv5RoleScene(e) { if (cvS().role) return; const f = cv5Me().sex === 'f', who = e ? e.v.name.split(' ')[0] : 'An elder';
  panel70('Keilatan, toletan?', '<p>' + htmlText67(who + ' looks you over the way the Keilan look at a newcomer’s hands. “The Castilians ask whose child you are. We ask what you do. Keeper, walker, or the door between?”') + '</p><p class="small">' + htmlText67('Keepers (keilatan) hold a hearth and its land; walkers (toletan) work the paths, the sea and the woods; a door one (veesatan) stands between, or is both. ' + (f ? 'Most women keep. Nobody here asks why when one does not.' : 'Most men walk. Nobody here asks why when one does not.') + ' The villa will ask.') + '</p>',
    [['cv5roleK', 'Keeper: I hold the hearth', () => { cvS().role = 'keeper'; cv5RoleDone(e); }], ['cv5roleW', 'Walker: I work the paths and the woods', () => { cvS().role = 'walker'; cv5RoleDone(e); }], ['cv5roleD', 'Door one: between, or both', () => { cvS().role = 'door'; cv5RoleDone(e); }], ['cv5roleN', '“I have not decided.”', () => { cvS().roleAsked = dayCount; closePanel(); }]]); }
function cv5RoleDone(e) { closePanel(); try { if (e) addFriend(e, 6); fc3S().op.elder = (fc3S().op.elder || 0) + 1; } catch (_) {} const word = { keeper: 'keilatan', walker: 'toletan', door: 'veesatan' }[cvS().role]; try { if (typeof knowWord72 === 'function') knowWord72(word, e ? e.v.name : 'Olvunsa'); } catch (_) {} toast('cv5', 'In Olvunsa you are ' + word + ' now. In the villa they will have their own word for it.', 4200); cv5Hit('role:' + cvS().role); }
setInterval(() => { try { if (!running || inMenu || CINE84.on || cvS().role || !(typeof hr3Heir === 'function' && hr3Heir())) return; if (cvS().roleAsked && dayCount - cvS().roleAsked < 2) return;
    const el = villagers().find(e => e && e.v && !e.dead && e.v.native63 && (e.v.age ?? 30) >= 40 && Math.hypot(e.x - P.x, e.z - P.z) < 4); if (!el) { CV5.roleT = 0; return; } CV5.roleT = (CV5.roleT || 0) + 1; if (CV5.roleT > 6) { CV5.roleT = 0; cvS().roleAsked = dayCount; cv5RoleScene(el); } } catch (err) { live3Err('cv5Role', err); } }, 1000);


/* ===================== [PLAYFIX v119.4] BEGIN · sol · FIXES FOUND WHILE PLAYING (First Light, building, the heir's time) ===================== */
/* Jessie, 29 Nov 2026: "play through the game and build as you play", "fix it as you find it". Each fix below was found in a real
   played session (fixed-time stepped, pad/keyboard/mouse inputs) and re-tested after the change. Hooks only; no new wrapper chains,
   no eval, no network, no new save fields. The list and the evidence are in PLAYTHROUGH.md (hh-play). */
const PF1194 = { on: true };
/* PF-1  The succession plate printed a literal "{@player}" under the heir: the successor id is '@player' (the person you now play),
         which end111Name does not know, so it fell through to the '{'+id+'}' placeholder. Name the heir instead. */
end111Name = HH.host('end111Name', end111Name, 'end111Name#playfix1194');
HH.on('end111Name:filter', function (name, id) { try { if (id === '@player') return (FAM && FAM.me) || (S && S.name) || 'The heir'; } catch (_) {} return name; }, { id: 'sol-playfix1194/heir-name', owner: 'sol', order: 1194, stage: 'end111Name#playfix1194' });
/* PF-2  Ivo's test: the objective said choose “Show me how to keep my feet.” but on a second talk the card reads “Stand and be tested”
         (two talk systems name the same choice). Name both so the player can find it on either card. */
HH.on('talk:label', function (s, id) { try { if (id === 'objective.fight.ready') return 'Talk to Ivo and choose “Stand and be tested” (or “Show me how to keep my feet.”).'; } catch (_) {} return s; }, { id: 'sol-playfix1194/ivo-objective', owner: 'sol', order: 1194 });
/* PF-3  Story sites read "Examine The hearth ash" (a capital article mid-sentence), and a story site within 3 blocks pushed its
         "Examine ..." entry to the top of whatever you aimed at: facing a person, or your own bed (Sleep and save), Y opened the site's
         note instead (pad: the first action is Y). Lower-case the article; when the crosshair is on a person, or on a thing that is not
         the site itself, keep that thing's own entries first and the site entries after them. */
actionsFor = HH.host('actionsFor', actionsFor, 'actionsFor#playfix1194');
HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a)) return a; for (const o of a) if (o && typeof o.n === 'string') o.n = o.n.replace(/^Examine (The|A|An) /, (m, w) => 'Examine ' + w.toLowerCase() + ' ');
    const isSite = o => !!(o && /^Examine /.test(o.n || ''));
    const person = !!(tgtEnt && tgtEnt.v && !tgtEnt.dead), pr = !tgtEnt && tgt && tgt.prop, thing = !!(pr && !pr.storySite69 && pr.tid !== 'vale_clue');
    if ((person || thing) && isSite(a[0])) { const site = a.filter(isSite), rest = a.filter(o => !isSite(o)); if (rest.some(o => o && !o.ambient)) { const out = rest.concat(site); for (const k in a) if (!/^\d+$/.test(k)) out[k] = a[k]; return out; } } } catch (_) {} return a; }, { id: 'sol-playfix1194/site-actions', owner: 'sol', order: 1194, stage: 'actionsFor#playfix1194' });
/* PF-4  The Dark Path handover (and so the Heir's Time start) moved the city to the next generation directly (founderGone1187) and never
         sent city:succession 'complete', so nothing keyed to it ran for the heir: the heir's succession scene and household, the heir era
         of the identities (idn118HeirEra), the Originals' legacy lines, the end of the founder's crew orders. First Light's switchTo path
         (hr3Advance) does send it. Send the same event once, when the Dark Path heir is played, if that generation has not had one. */
PF1194.succDone = 0;
HH.on('city:succession', function (ev) { try { if (ev && ev.phase === 'complete') PF1194.succDone = Math.max(PF1194.succDone, +ev.generation || 0); } catch (_) {} }, { id: 'sol-playfix1194/succession-seen', owner: 'sol', order: -50000 });
HH.on('darkPath:heir', function (ev) { try { const g = idn118Gen(); if (!(g > 1) || PF1194.succDone >= g) return; PF1194.succDone = g;
    /* wait for the "What the years made" panel (live3/hr3made opens it ~3 s later, once no menu is up) to be read and closed: a panel
       that opens during the scene sits under the film and freezes it (black screen, "Skip scene" only; seen in the first try of this fix) */
    const made0 = (HR3.hits && HR3.hits.made) || 0; let tries = 0;
    const send = () => { try { const made = ((HR3.hits && HR3.hits.made) || 0) > made0; if ((!made && tries < 50) || inMenu || CINE84.on) { if (tries++ < 400) setTimeout(send, 1000); return; }
        HH.run('city:succession', { world: CITY112.world, generation: g, day: dayCount, hour: gameHour(), phase: 'complete', kind: 'kin', from: null, to: pid112(P), id: pid112(P), why: 'playfix1194:darkPath-heir' }); } catch (err) { try { logErr && logErr(err && err.message, 'playfix1194:heir'); } catch (_) {} } };
    setTimeout(send, 4000); } catch (err) { try { logErr && logErr(err && err.message, 'playfix1194:heir'); } catch (_) {} } }, { id: 'sol-playfix1194/dark-heir-succession', owner: 'sol', order: 1194 });
/* PF-5  A story panel (panel70) that opens while a film is playing sits under the film (z-index 10 under 57) and freezes it, because
         the film clock stops while a menu is open: black screen, only "Skip scene". The heir's succession film met the Crown-in-power
         panel this way (both answer city:succession 'complete'). Hold such panels until the film ends, then show them in order. */
PF1194.held = [];
panel70 = HH.host('panel70', panel70, 'panel70#playfix1194');
HH.on('panel70:gate', function () { try { if (running && typeof CINE84 !== 'undefined' && CINE84.on && !PF1194.flushing) { PF1194.held.push([...arguments]);
      if (!PF1194.heldT) { const flush = () => { try { if (CINE84.on || (inMenu && !PF1194.held.length)) { PF1194.heldT = setTimeout(flush, 500); return; } if (inMenu) { PF1194.heldT = setTimeout(flush, 500); return; }
            const a = PF1194.held.shift(); if (a) { PF1194.flushing = true; try { panel70.apply(null, a); } finally { PF1194.flushing = false; } }
            PF1194.heldT = PF1194.held.length ? setTimeout(flush, 500) : 0; } catch (_) { PF1194.heldT = 0; } }; PF1194.heldT = setTimeout(flush, 500); }
      return false; } } catch (_) {} return true; }, { id: 'sol-playfix1194/panel-after-film', owner: 'sol', order: 1194, stage: 'panel70#playfix1194' });
/* PF-6  Director mode cast a stranger as the heir. The succession film (end111-hand-kin, acted in the world by c117's director at the
         steward's door) casts 'Heir', and c117Dna has no one by that name, so it drew randomDNA('m'): a bearded man stood in the
         doorway while the caption said "Leonor de Lerma takes up what the Steward left". In the succession film the heir IS the player
         now, so cast the player's own body (playerDNA, untouched). Director-mode change only; no appearance code is changed. */
c117Dna = HH.host('c117Dna', c117Dna, 'c117Dna#playfix1194');
HH.on('c117Dna:filter', function (r, who) { try { if (who === 'Heir' && typeof END111 !== 'undefined' && END111.cur && END111.cur.ending === 'succession') return { dna: playerDNA(), age: (FAM && FAM.age) || 18 }; } catch (_) {} return r; }, { id: 'sol-playfix1194/director-heir-cast', owner: 'sol', order: 1194, stage: 'c117Dna#playfix1194' });
/* PF-7  The Heir's Time start marks the founder's hearth goals met by writing break1187 = { out: 3, looted: 3 } (numbers), but the
         notebook reads them as lists (B.out.includes, B.looted.length), so every notebook refresh in the heir's game threw
         "notebook state: B.out.includes is not a function" (ERRLOG, play1187) and the hearth goal could not be read. Turn the numbers
         into the lists they stand for (every hearth, the way the start means it), once, in a new game or an old save. */
function pfBreakLists1194() { try { const L = CAMP70 && CAMP70.dark && CAMP70.dark.list, B = L && L.break1187; if (!B) return;
    const all = () => (CAMP70.homes || []).filter(h => !h.ruined && h.structure !== (L.house && L.house.s)).map(h => h.index);
    if (!Array.isArray(B.out)) B.out = typeof B.out === 'number' && B.out > 0 ? all() : [];
    if (!Array.isArray(B.looted)) B.looted = typeof B.looted === 'number' && B.looted > 0 ? all() : []; } catch (_) {} }
HH.on('combatTick:after', function () { try { const B = CAMP70 && CAMP70.dark && CAMP70.dark.list && CAMP70.dark.list.break1187; if (B && (!Array.isArray(B.out) || !Array.isArray(B.looted))) pfBreakLists1194(); } catch (_) {} }, { id: 'sol-playfix1194/hearth-goal-lists', owner: 'sol', order: 1194 });
HH.playfix1194 = PF1194;
/* ===================== [PLAYFIX v119.4] END ===================== */
/* ===================== [MOVEMENT v119.4] BEGIN · sol ===================== */
/* owner sol. Character and NPC movement, taken over 29 Nov 2026 (Jessie: "make the movement as lifelike as possible", and improve the
   existing ragdoll). Reference: Jessie's 4 clips (docs/ANIM-STUDY-v119.md parts 2-3 and the v119.4 breakdown): feel and mechanics only,
   nothing copied. Everything here is hooks on existing functions; no other owner's code is edited. The ragdoll changes are hooks on lead's
   [RAG v119] functions and are marked "sol 119.4 on RAG v119".
   1. people at scale: a per-tick neighbour grid; local avoidance (separation, keep-right side-step, slowing behind someone standing);
      path following that cuts corners when the line is clear; a staged unstick (side-step, then re-plan) before the old teleport;
      a distance budget (no avoidance or pose work beyond 60 m; lead's LOD1187 already thins far villagers' thinking).
   2. the player: weight (a start ramp, braking, a planted pivot on a reversal), a guarded shuffle when squared up in a fight.
   3. bodies: lean into starts, back on stops, bank into turns (you and everyone near you); each foot planted on its own ground.
   4. fights: soft lock-on turns your chest and head toward the locked foe; the Pale and wild men take turns (at most 2 swing at you at once, the rest circle); hit reactions recoil away from the
      blow's side; bystanders of a fist fight raise their hands, back off, and run if it turns ugly.
   5. parkour: a thick barrier is clambered with both hands and knees instead of the side vault.
   6. ragdoll (sol 119.4 on RAG v119): blend in, the knees buckle first, joint limits (knee/elbow fold, hips, legs not crossing), the
      smooth walked ground, static friction (no creeping or jitter on slopes), firmer sleep, distance sleep, a slower push-up get-up.
   Settings (S, not the save): S.weight1194 (weighty movement, default on), S.getup1194 ('slow' default | 'quick'). No save fields. */
(function () {
  if (typeof HH === 'undefined' || HH.movement1194) return;
  const MV = { stat: { avoid: 0, cut: 0, side: 0, replan: 0, teleSaved: 0, tokWait: 0, bystand: 0, clamber: 0, ragSleep: 0, ragFric: 0, ragLimit: 0 },
    cfg: { avoid: 1, cut: 1, lod: 1, unstick: 1 }, grid: new Map(), gridT: -1, tok: new Set(), tokT: new Map(), by: new Map(), byT: 0, frame: 0 };
  /* per-person state lives in a side table, not on the entity: adding fields to entities changed their hidden classes and slowed
     every other system that reads them (measured: about 2-3 ms a tick at 500 people). */
  const MSW = new WeakMap(); function ms(e) { let s = MSW.get(e); if (!s) MSW.set(e, s = { A: -1, T: 0, Av: null, Box: 0, CutPi: -1, CutT: 0, H: null, Orb: 0, PV: null, S: null, Sd: 0, SdT: -9, Sl: null, WaitSince: 0 }); return s; }
  /* every hook of this block can be switched off by id for measuring (MOVE_1194.off[id] = 1); nothing in play sets it */
  const OFF = Object.create(null);
  function mvOn(name, fn, opt) { const gate = /:gate$/.test(name), filt = /:filter$/.test(name), id = opt.id;
    return HH.on(name, function (a) { if (OFF[id]) return gate ? true : (filt ? a : undefined); return fn.apply(this, arguments); }, opt); } /* all arguments: drawQuad72 has 9, legSwing72 10 (v2 fix: the first cut passed 6) */
  const now = () => (typeof br119Now === 'function' ? br119Now() : performance.now() / 1000);
  const angW = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
  const person = e => !!e && !e.dead && (e.type === 'villager' || e.type === 'reeve');
  const busyBody = e => !!(e.brawl || e.flee || e.cop || e.carry || e.snatch || e.hold63 || e.carried63 || e._dyT !== undefined || e.knT > 0 || e.ko72 || (e.v && (e.v.captive || e.v.report || e.v.riding)) || e.riding || (typeof RAG119 !== 'undefined' && RAG119.list.has(e)));

  /* ---------- 1a. neighbour grid, rebuilt once a tick (v2: only within 50 m of you, pooled cells, no garbage) ----------
     v2 (Pass 2): the extra crowd work runs only for people who matter on screen. Lead's LOD1187 tier (48 m) is reused as the
     outer edge. Two tiers inside it: "full" (within 12 m of you, or on screen in last frame's view, frusSphere): neighbours every
     2nd-3rd tick, corners checked at each waypoint; "light" (off screen, still inside 48 m): neighbours every 6th tick, corners
     at most every 1.2 s, so the off-screen jams of v1's 115-person test still clear. Beyond 48 m: nothing extra. No new sim LOD: nobody's own thinking or moving is skipped, only this block's additions. */
  const MVPOOL = []; let MVPN = 0; const MVK = [];
  const lodFar2 = () => (typeof LOD1187 !== 'undefined' && LOD1187.far) || 2304;
  function mvGrid() {
    for (let i = 0; i < MVK.length; i++) MV.grid.get(MVK[i]).length = 0; MVK.length = 0; MV.frame++;
    const px = P.x, pz = P.z, far2 = lodFar2(), fr = typeof frusSphere === 'function' && typeof FR !== 'undefined' && FR.p; MV.nAct = 0;
    for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!e || e.dead || e.hidden) continue; const ty = e.type;
      if (!(ty === 'villager' || ty === 'reeve' || ty === 'husk' || ty === 'wanderer')) continue;
      const dx = e.x - px, dz = e.z - pz, d2 = dx * dx + dz * dz; if (d2 > 2500) continue;
      if (ty === 'villager' || ty === 'reeve') { if (d2 < far2) { let on = !MV.cfg.lod || d2 < 144; if (!on) { on = true; if (fr) { try { on = frusSphere(e.x, e.y + .9, e.z, 1.2); } catch (_) {} } }
          const M = ms(e); M.A = MV.frame; M.T = on ? 2 : 1; MV.nAct++; } }
      const k = (Math.floor(e.x / 2)) + (Math.floor(e.z / 2)) * 4096; let a = MV.grid.get(k);
      if (!a) { MV.grid.set(k, a = []); } if (!a.length) MVK.push(k); a.push(e); }
    if (MV.grid.size > 4096) { MV.grid.clear(); MVK.length = 0; } /* walked far: drop stale empty cells */
  }
  const active = e => ms(e).A === MV.frame;
  const MVC = []; function mvCells(x, z) { const cx = Math.floor(x / 2), cz = Math.floor(z / 2); MVC.length = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = MV.grid.get(cx + dx + (cz + dz) * 4096); if (a && a.length) MVC.push(a); } return MVC; }
  mvOn('tick:before', function () { try { mvGrid(); mvTokens(); mvWaitPre(); } catch (err) { try { logErr(err && err.message, 'move1194grid'); } catch (_) {} } }, { id: 'tick:before@move1194', owner: 'sol', order: -5000 });

  /* ---------- 1b. local avoidance, after each person's own brain has chosen where to go ----------
     v2: neighbours are looked at every 2nd tick within 12 m, every 3rd beyond (staggered by person); in between the eased
     swerve is kept. Damping: the chosen side is held at least 0.8 s (and only flips if the other person is clearly on the
     other side), and when someone is boxed in (3+ close neighbours) their heading and pace are smoothed, so they shuffle
     instead of twitching between neighbours. */
  function mvApply(e, nx, nz, slow, dt) {
    if ((ms(e).Box || 0) > 0) { const h = ms(e).H || (ms(e).H = [nx, nz]), k = Math.min(1, dt * 4); h[0] += (nx - h[0]) * k; h[1] += (nz - h[1]) * k; const l = Math.sqrt(h[0] * h[0] + h[1] * h[1]) || 1; nx = h[0] / l; nz = h[1] / l; }
    else if (ms(e).H) ms(e).H = null;
    e.dirx = nx; e.dirz = nz; e.wantSp *= slow;
  }
  function mvAvoid(e, dt) {
    if (!MV.cfg.avoid || ms(e).A !== MV.frame || !(e.wantSp > .05) || !(e.dirx || e.dirz) || busyBody(e)) { if (ms(e).Av) ms(e).Av = null; ms(e).Box = 0; return; }
    if ((typeof CINE84 !== 'undefined' && CINE84.on) || (typeof CINE69 !== 'undefined' && CINE69.scene)) return;
    const fx = e.dirx, fz = e.dirz, ex = e.x, ez = e.z, ey = e.y; let sx = 0, sz = 0, side = 0, slow = 1, n = 0, close = 0;
    const pdx = ex - P.x, pdz = ez - P.z, q = ms(e).T < 2 ? 6 : pdx * pdx + pdz * pdz < 144 ? 2 : 3, slot = ((e.rnd || 0) * 6) | 0;
    if ((MV.frame + slot) % q && ms(e).Av) { const av = ms(e).Av; if (Math.abs(av[0]) + Math.abs(av[1]) < .02 && !(ms(e).Sl < .98)) return;
      let nx = fx + av[0], nz = fz + av[1]; const l = Math.sqrt(nx * nx + nz * nz) || 1; mvApply(e, nx / l, nz / l, ms(e).Sl == null ? 1 : ms(e).Sl, dt); return; }
    const px = -fz, pz = fx, tn = MV.tNow; /* the walker's right-hand side */
    const C = mvCells(ex, ez);
    for (let ci = 0; ci < C.length; ci++) { const A = C[ci]; for (let i = 0; i < A.length; i++) { const o = A[i]; if (o === e) continue;
      const rx = o.x - ex, rz = o.z - ez; if (rx > 2.4 || rx < -2.4 || rz > 2.4 || rz < -2.4) continue; const d2 = rx * rx + rz * rz; if (d2 > 5.76 || d2 < 1e-8 || o.hidden) continue;
      const dy = o.y - ey; if (dy > 1.2 || dy < -1.2) continue; const d = Math.sqrt(d2);
      if (d < .75) { const w = (.75 - d) / .75; sx -= rx / d * w; sz -= rz / d * w; n++; close++; }
      const ahead = (rx * fx + rz * fz) / d; if (ahead < .55 || d > 2.2) continue;
      const ovx = o.vx || 0, ovz = o.vz || 0, ov = Math.sqrt(ovx * ovx + ovz * ovz), oncoming = ov < .3 || (ovx * fx + ovz * fz) / (ov > .3 ? ov : .3) < .3;
      if (!oncoming) { if (d < 1.1) slow = Math.min(slow, .55 + .4 * (d / 1.1)); continue; }
      const lat = rx * px + rz * pz; let s = ms(e).Sd || -1; /* keep right when dead ahead; hold the chosen side */
      if (!(tn - (ms(e).SdT || -9) < .8) && Math.abs(lat) > .5) { const ns = lat > 0 ? -1 : 1; if (ns !== s) { s = ns; ms(e).SdT = tn; } }
      if (!ms(e).Sd) ms(e).SdT = tn; ms(e).Sd = s;
      side += s * (1 - d / 2.2) * (ov < .3 ? .8 : 1); n++;
      if (d < 1.2) close++;
      if (ov < .3 && d < 1.0) slow = Math.min(slow, .6); } }
    ms(e).Box = close >= 3 ? .6 : Math.max(0, (ms(e).Box || 0) - dt * q);
    const dens = n > 3 ? 3 / n : 1; /* in a packed crowd people mostly slow and follow instead of weaving */
    const tx = n ? sx * 1.4 + px * side * .9 * dens : 0, tz = n ? sz * 1.4 + pz * side * .9 * dens : 0, av = ms(e).Av || (ms(e).Av = [0, 0]), k = Math.min(1, dt * q * (ms(e).Box > 0 ? 1.6 : 3.5) / 2);
    av[0] += (tx - av[0]) * k; av[1] += (tz - av[1]) * k; const sl0 = ms(e).Sl == null ? 1 : ms(e).Sl; ms(e).Sl = sl0 + (slow - sl0) * Math.min(1, dt * q * 3);
    if (Math.abs(av[0]) + Math.abs(av[1]) < .02 && ms(e).Sl > .98) return;
    let nx = fx + av[0], nz = fz + av[1]; let l = Math.sqrt(nx * nx + nz * nz) || 1; nx /= l; nz /= l;
    if (nx * fx + nz * fz < .25) { nx = fx * .25 + nx * .75; nz = fz * .25 + nz * .75; l = Math.sqrt(nx * nx + nz * nz) || 1; nx /= l; nz /= l; }
    mvApply(e, nx, nz, ms(e).Sl, dt); MV.stat.avoid++;
  }
  /* people standing on top of each other drift apart a little (a conversation stands at about arm's length) */
  function mvMakeRoom(e, dt) {
    if (((MV.frame + (((e.rnd || 0) * 4) | 0)) & 3) || ms(e).A !== MV.frame || e.wantSp > .05 || busyBody(e) || (e.v && (e.v.sleeping || e.v.inside))) return;
    let sx = 0, sz = 0; const C = mvCells(e.x, e.z); for (let ci = 0; ci < C.length; ci++) for (const o of C[ci]) { if (o === e || o.hidden || !person(o) || Math.abs(o.y - e.y) > 1) continue; const rx = e.x - o.x, rz = e.z - o.z; if (rx > .42 || rx < -.42 || rz > .42 || rz < -.42) continue; const d = Math.sqrt(rx * rx + rz * rz); if (d < .42 && d > 1e-4) { sx += rx / d * (.42 - d); sz += rz / d * (.42 - d); } }
    if (sx || sz) { const l = Math.sqrt(sx * sx + sz * sz), m = Math.min(1.0 * dt * 4, l); try { moveBody(e, sx / l * m, 0, sz / l * m, e.def.w, e.def.h); } catch (_) {} }
  }
  /* one hook per person per tick (v1 had a second pair on updateEnt for everyone; v2 folds making room in here) */
  mvOn('villagerAI:after', function (e, dt) { try { if (e.hidden || !person(e)) return; const M = ms(e), act = M.A === MV.frame; if (!(dt > 0)) dt = 0;
      mvPath(e, dt, M, act); if (act) { mvAvoid(e, dt); if (M.T > 1) mvMakeRoom(e, dt); } else if (M.Av) { M.Av = null; M.Box = 0; } if (MV.by.size) mvByMove(e, dt); } catch (_) {} }, { id: 'villagerAI:after@move1194', owner: 'sol', order: 1194, stage: 'villagerAI#peoples118' });

  /* ---------- 1c. path following: cut corners when the straight line is clear; unstick in stages before any teleport ----------
     v2: done from the one villagerAI:after hook (v1 hosted followStep with three hooks run for every walker every tick). Each step
     now acts on the next tick's followStep, which is the same thing a tick later. */
  function mvClear(x0, z0, x1, z1, y) { const ddx = x1 - x0, ddz = z1 - z0, L = Math.sqrt(ddx * ddx + ddz * ddz), n = Math.ceil(L / .33); if (n > 14) return false; const ux = ddx / (L || 1), uz = ddz / (L || 1);
    for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + ddx * t, z = z0 + ddz * t;
      for (let j = 0; j < 3; j++) { const o = j === 0 ? 0 : j === 1 ? .3 : -.3, cx = Math.floor(x - uz * o), cz = Math.floor(z + ux * o); if (!standOK(cx, y, cz)) return false; } } return true; }
  function mvPath(e, dt, M, act) { const v = e.v; if (!v || !v.path || v.pi >= v.path.length) return;
    const S0 = M.S || (M.S = { x: e.x, z: e.z, t: 0, stuck: 0, side: 0, sd: 1, re: 0 });
    /* a wander spot already taken by someone standing there, or one that cannot be reached: pick another (a person would) */
    if (v.phase === 1 && v.wk && v.gk === v.wk) { const L = idxXYZ(v.path[v.path.length - 1]), lx = L[0] + .5, lz = L[2] + .5, qx = lx - e.x, qz = lz - e.z;
      let taken = false; if (act && qx * qx + qz * qz < 2.56) { const C = mvCells(lx, lz); for (let ci = 0; ci < C.length && !taken; ci++) for (const o of C[ci]) { if (o !== e && !o.hidden && !(o.wantSp > .05)) { const ox = o.x - lx, oz = o.z - lz; if (ox * ox + oz * oz < .36) { taken = true; break; } } } }
      if (taken || S0.stuck >= 4.5) { v.pi = v.path.length; e.wantSp = 0; /* goTo reports 'arrived'; wander then rests and picks a new spot */ S0.stuck = 0; S0.re = 0; MV.stat.gaveUp = (MV.stat.gaveUp || 0) + 1; return; } }
    const tn = MV.tNow;
    if (act && MV.cfg.cut && (M.CutPi !== v.pi && M.T > 1 || !(tn - M.CutT < (M.T > 1 ? .35 : 1.2)))) { M.CutPi = v.pi; M.CutT = tn; const fy = Math.floor(e.y + .05);
      for (let k = 0; k < 2 && v.pi + 1 < v.path.length; k++) { const a = idxXYZ(v.path[v.pi]), b = idxXYZ(v.path[v.pi + 1]); if (a[1] !== fy || b[1] !== fy) break;
        const ax = a[0] + .5 - e.x, az = a[2] + .5 - e.z; if (ax * ax + az * az > 2.89) break; if (!mvClear(e.x, e.z, b[0] + .5, b[2] + .5, fy)) break; v.pi++; M.CutPi = v.pi; MV.stat.cut++; } }
    /* progress, measured every half second of walking */
    S0.t += dt;
    if (S0.t >= .5) { const mx = e.x - S0.x, mz = e.z - S0.z; S0.x = e.x; S0.z = e.z; S0.t = 0; if (mx * mx + mz * mz < .0324) S0.stuck += .5; else S0.stuck = Math.max(0, S0.stuck - 1); }
    if (!MV.cfg.unstick) return;
    if (S0.stuck >= 1.5 && S0.stuck < 2.0 && !S0.side) { S0.side = .9; S0.sd = -S0.sd; MV.stat.side++; }
    if (S0.stuck >= 3.5 && !S0.re) { S0.re = 1; v.gk = '__sol1194_replan'; MV.stat.replan++; }
    if (S0.stuck < 5.5 && v.stuck) { v.stuck = 0; v.lt = 0; v.lx = e.x; v.lz = e.z; MV.stat.teleSaved++; }
    if (S0.stuck === 0) S0.re = 0;
    if (S0.side > 0 && (e.dirx || e.dirz)) { S0.side = Math.max(0, S0.side - dt); const a = 1.15 * S0.sd, c = Math.cos(a), s = Math.sin(a), x = e.dirx * c - e.dirz * s, z = e.dirx * s + e.dirz * c; e.dirx = x; e.dirz = z; }
  }

  /* ---------- 1d. distance budget. The lead's [PLAYTHROUGH v118.7] item 34 already thinks and moves villagers more than 48 m away
     every third frame (LOD1187). v2 reuses that 48 m tier (see 1a): avoidance, making room and corner cutting run only for people
     within 48 m, at full rate within 12 m or on screen and lightly off screen. The pose layer keeps its own 60 m draw budget. ---------- */
  
  /* husks and wild men waiting their turn: v1 did this in an updateEnt gate/after pair run for every entity; v2 does it once a tick
     for the few that wait (before everyone's update: hold back; after: circle). */
  function mvWaitPre() { MV.tNow = now(); if (!MV.wait.size) return; for (const e of MV.wait) { e.wind = 0; if (e.type === 'husk' && e.sm === 'attack') { e.sm = 'watch'; e.smT = Math.max(e.smT || 0, 1.5); } else if (e.type === 'wanderer' && e.state === 'hunt') e.state = 'watch'; } }

  /* ---------- 4a. the Pale and wild men take turns: at most two swing at you, the rest circle and wait ---------- */
  MV.tokMax = 2; MV.wait = new Set();
  function attacking(e) { return !!e && !e.dead && !e.hidden && ((e.type === 'husk' && e.sm === 'attack') || (e.type === 'wanderer' && e.state === 'hunt')) && !e.ko72 && !(e.knT > 0) && Math.hypot(e.x - P.x, e.z - P.z) < 4.2; }
  function mvTokens() {
    const t = now(), A = []; for (const e of ents) if (attacking(e)) A.push(e); MV.wait.clear();
    for (const e of [...MV.tok]) if (!A.includes(e) || (t - (MV.tokT.get(e) || t) > 4 && A.length > MV.tokMax)) { MV.tok.delete(e); ms(e).WaitSince = t; }
    A.sort((a, b) => (ms(a).WaitSince || 0) - (ms(b).WaitSince || 0) || Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
    for (const e of A) { if (MV.tok.size >= MV.tokMax) break; if (!MV.tok.has(e)) { MV.tok.add(e); MV.tokT.set(e, t); } }
    for (const e of A) if (!MV.tok.has(e)) { MV.wait.add(e); MV.stat.tokWait++; }
    for (const e of [...MV.tokT.keys()]) if (!MV.tok.has(e)) MV.tokT.delete(e);
  }
  function mvWaitRing(e, dt) {
    if (!MV.wait.has(e) || !dt) return; e.wind = 0; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01, ring = 2.9 + (e.rnd || .5) * .6;
    const sd = ms(e).Orb || (ms(e).Orb = (e.rnd || .5) < .5 ? 1 : -1); const out = Math.max(-1, Math.min(1, (ring - d) * 1.5)), ox = dx / d * out * 1.6 + (-dz / d) * sd * .9, oz = dz / d * out * 1.6 + (dx / d) * sd * .9;
    try { moveBody(e, ox * dt, 0, oz * dt, e.def.w, e.def.h); } catch (_) {} e._faceP = true;
  }

  /* ---------- 4b. hit reactions recoil away from the side the blow came from; from behind the body folds forward ---------- */
  if (typeof an119Hit === 'function') {
    an119Hit = HH.host('an119Hit', an119Hit, 'an119Hit#sol1194');
    mvOn('an119Hit:before', function (e, opt) { try { if (!opt || opt.dx == null) return; const yaw = e === P ? (typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw) : (e.yaw || 0);
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; const from = -(opt.dx * fx + opt.dz * fz), lat = -(opt.dx * rx + opt.dz * rz); /* where the attacker stands, relative to the victim */
        if (from < -.55 && !opt.heavy) opt.kind = 'hitgut'; else if (Math.abs(lat) > .35) opt.s = lat > 0 ? -1 : 1; opt.dir1194 = from < -.55 ? 'back' : Math.abs(lat) > .35 ? (lat > 0 ? 'right' : 'left') : 'front'; MV.lastHit = { kind: opt.kind, s: opt.s, dir: opt.dir1194 }; } catch (_) {} }, { id: 'an119Hit:before@move1194', owner: 'sol', stage: 'an119Hit#sol1194' });
  }

  /* ---------- 4c. bystanders of a fist fight: hands up, back off; run if it turns ugly ---------- */
  function fightOn() { try { return !!((typeof CB !== 'undefined' && CB.lock && typeof fightActive75 === 'function' && fightActive75(CB.lock)) || (typeof BR119 !== 'undefined' && (BR119.nF || 0) > 0)); } catch (_) { return false; } }
  function mvByTick(dt) {
    MV.byT -= dt; if (MV.byT > 0) return; MV.byT = .25; const t = now();
    if (fightOn()) { for (const e of ents) { if (!person(e) || e.hidden || busyBody(e) || MV.by.has(e) || (e.v && (e.v.sleeping || e.v.inside))) continue; if (typeof OL119 !== 'undefined' && OL119.wit && OL119.wit.has(e)) continue;
        const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 9 || d < .5) continue; MV.by.set(e, { t0: t + Math.min(.4, d * .04), d0: d, ph: Math.random() * 6 }); MV.stat.bystand++; } }
    for (const [e, R] of [...MV.by]) { const u = t - R.t0; if (!e || e.dead || !ents.includes(e) || busyBody(e) && !e.flee || u > 14 || (!fightOn() && u > 3)) { MV.by.delete(e); continue; }
      if (!R.ran && (u > 6 || Math.hypot(e.x - P.x, e.z - P.z) < 2.2 || MV.ugly > t)) { R.ran = 1; if (Math.random() < .7 && typeof cbFlee === 'function') cbFlee(e, 8 + Math.random() * 4, 'fight'); } }
  }
  function mvByMove(e, dt) { const R = MV.by.get(e); if (!R || e.flee) return; const u = now() - R.t0; if (u < 0) return; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01;
    if (d < 5) { e.dirx = dx / d; e.dirz = dz / d; e.wantSp = d < 3.5 ? 1.1 : .7; } else { e.dirx = e.dirz = 0; e.wantSp = 0; } e._faceP = true; }
  mvOn('combat:ko', function () { MV.ugly = now() + 3; }, { id: 'combat:ko@move1194', owner: 'sol', order: 1194 });
  mvOn('combat:kill', function () { MV.ugly = now() + 6; }, { id: 'combat:kill@move1194', owner: 'sol', order: 1194 });
  mvOn('tick:after', function (dt) { try { const d = typeof dt === 'number' ? dt : .016; mvByTick(d); if (MV.wait.size) for (const e of MV.wait) mvWaitRing(e, d); } catch (_) {} }, { id: 'tick:after@move1194', owner: 'sol', order: 1194 });

  /* ---------- 2. the player: weight, a planted pivot, a guarded shuffle ---------- */
  updatePlayer = HH.host('updatePlayer', updatePlayer, 'updatePlayer#sol1194');
  const PW = { vx: 0, vz: 0, acc: 0, accS: 0, brake: 0 };
  function weightOK() { try { return S.weight1194 !== false && running && !inMenu && !paused && P.onGround && !P.inWater && !P.flying && !bmOn && !(typeof IN !== 'undefined' && IN.on) && !(typeof riding === 'function' && riding()) && !(typeof PK119 !== 'undefined' && PK119.a) && !(typeof CB !== 'undefined' && (CB.dodge || CB.grap || CB.swing)) && !(typeof BR119 !== 'undefined' && (BR119.tk || BR119.pko || BR119.dm)) && !(typeof body106Recovering === 'function' && body106Recovering(P)); } catch (_) { return false; } }
  mvOn('updatePlayer:before', function () { PW.x=P.x; PW.z=P.z; PW.ground=P.onGround; PW.vx = P.vx || 0; PW.vz = P.vz || 0; PW.ok = weightOK(); }, { id: 'updatePlayer:before@move1194', owner: 'sol', stage: 'updatePlayer#sol1194' });
  mvOn('updatePlayer:after', function (dt) { try { dt = Math.min(.05, Math.max(0, +dt || 0)); if (!dt) return; mvSwimRef(dt); let vx = P.vx || 0, vz = P.vz || 0; const nx = vx, nz = vz; const sb = mvSprintAdd(dt); if (sb) { vx += sb[0]; vz += sb[1]; }
      if (PW.ok && weightOK()) { const s0 = Math.hypot(PW.vx, PW.vz); let dvx = vx - PW.vx, dvz = vz - PW.vz; const dv = Math.hypot(dvx, dvz);
        // Separate braking from propulsion. On a cut, first shed speed
        // along the old heading, leaving a finite budget for lateral grip.
        if (s0 > .15 && dv > .0001) {
          const ux=PW.vx/s0, uz=PW.vz/s0;
          const along=dvx*ux+dvz*uz, side=dvz*ux-dvx*uz;
          const grip=13-4*smooth(3,8.8,s0);
          const need=Math.hypot(along/(along<0?17:13),side/grip);
          const scale=Math.min(1,dt/Math.max(need,1e-6));
          dvx*=scale; dvz*=scale;
        } else if(dv>13*dt){dvx*=13*dt/dv;dvz*=13*dt/dv;}
        vx=PW.vx+dvx; vz=PW.vz+dvz;
        if (P.hitX) vx = nx; if (P.hitZ) vz = nz;
        /* squared up to someone in a fight and not sprinting: short guarded steps */
        try { if (typeof CB !== 'undefined' && CB.lock && fightActive75(CB.lock) && !P.sprint && Math.hypot(CB.lock.x - P.x, CB.lock.z - P.z) < 4.5) { const s = Math.hypot(vx, vz), cap = MV.cfg.ref ? REF.shuffle : 2.3; if (s > cap) { vx *= cap / s; vz *= cap / s; } } } catch (_) {}
      }
      if (vx !== nx || vz !== nz) {
        P.vx=vx; P.vz=vz;
        // Correct only the integrated displacement, not an entire frame
        // at the final speed. Never undo the collision solver's blocked axes.
        const k=1-Math.exp(-14*dt), span=dt/k-1/14;
        const dx=P.hitX?0:(vx-nx)*span, dz=P.hitZ?0:(vz-nz)*span;
        if (dx||dz) moveBody(P,dx,0,dz,P.hw,P.h);
      }
      if (PW.ground && P.onGround && !P.flying && !riding() && !PK119.a && !SW119.swim) {
        const dist=Math.hypot(P.x-PW.x,P.z-PW.z);
        if (dist>.0001 && dist<Math.max(.4,dt*14)) {
          const speed=dist/dt;
          const phase=dist*gait104StrideK(speed);
          P.bob+=dist*1.9;
          PW.step=(PW.step||0)+phase;
          if (PW.step>=Math.PI) { PW.step%=Math.PI;sfx.step(); }
        }
      } else PW.step=0;
      /* Jessie 15:48: stamina per metre stays as before. The game drains 16/s at its 6.4 m/s sprint (2.5 per metre); the extra speed above 6.4 pays the same rate */
      if (sb && MV.cfg.ref && typeof isCreative === 'function' && !isCreative()) { const sp = Math.sqrt(P.vx * P.vx + P.vz * P.vz), extra = Math.max(0, sp - REF.sprint0); if (extra > 0) { const d = REF.stamPerM * extra * dt; P.stam = Math.max(0, P.stam - d); MV.stat.stamExtra = (MV.stat.stamExtra || 0) + d; } }
      /* for the body: forward acceleration along the way you face, smoothed */
      const yaw = typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      const a = ((P.vx - PW.vx) * fx + (P.vz - PW.vz) * fz) / dt; const ease=1-Math.exp(-dt*9);
      PW.acc += (Math.max(-20, Math.min(20, a)) - PW.acc) * ease;
      const lateral=((P.vx-PW.vx)*fz-(P.vz-PW.vz)*fx)/dt;
      PW.bank= (PW.bank||0)+(Math.max(-1,Math.min(1,lateral/10))-(PW.bank||0))*ease;
    } catch (err) { try { logErr(err && err.message, 'move1194player'); } catch (_) {} } }, { id: 'updatePlayer:after@move1194', owner: 'sol', stage: 'updatePlayer#sol1194' });

  /* ---------- 3. bodies: lean with acceleration, bank into turns, each foot on its own ground ---------- */
  function surf(x, z, y0) { let g = null; try { g = terrainPoint111(x, z); } catch (_) {} if (g != null && Math.abs(g - y0) < .8) return g;
    const ix = Math.floor(x), iz = Math.floor(z); for (let y = Math.floor(y0 + .45); y >= Math.floor(y0 - 1.2); y--) { try { if (solidAt(ix, y, iz)) return y + 1; } catch (_) { return null; } } return null; }
  function feet(A, o, ent, yaw, y0) {
    if (!A.legs || !A.P0) return; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, st = Math.sin(A.ph || 0) * .22 * Math.min(1, A.m || 0);
    const x = ent.x, z = ent.z, gc = surf(x, z, y0); if (gc == null) return;
    const gl = surf(x - rx * .11 + fx * st, z - rz * .11 + fz * st, y0), gr = surf(x + rx * .11 - fx * st, z + rz * .11 - fz * st, y0); if (gl == null || gr == null) return;
    const dl = Math.max(-.32, Math.min(.32, gl - gc)), dr = Math.max(-.32, Math.min(.32, gr - gc)), low = Math.min(0, dl, dr);
    if (Math.abs(dl) < .025 && Math.abs(dr) < .025) return;
    A.P0[0] += low * .85; const L = dl - low, R = dr - low; A.legs[0] += L * 1.7; A.legs[1] -= L * 3.1; A.legs[2] += R * 1.7; A.legs[3] -= R * 3.1;
  }
  mvOn('poseBones:pose', function (A, D, dn, o) { try {
      if (!A || !o || o.viewmodel63 || o.armsOnly63 || o.fight || o.corpse63 || S.walk119 === false) return;
      const red = S.reduce ? .5 : 1;
      if (o.player63) {
        if (typeof thirdPerson63 === 'function' && !thirdPerson63()) return; if (typeof PK119 !== 'undefined' && PK119.a) return; if (typeof RAG119 !== 'undefined' && RAG119.player && RAG119.player.on) return;
        const sp = Math.hypot(P.vx || 0, P.vz || 0), acc = Math.max(-1, Math.min(1, PW.acc / 14));
        if (P.onGround && !P.inWater) { A.T1[0] -= acc * .16 * red; if (MV.cfg.ref) A.T1[0] -= REF.lean * Math.max(0, Math.min(1, (sp - REF.sprint0 + 1) / (REF.sprint - REF.sprint0 + 1))) * red; const turn = typeof BR119 !== 'undefined' ? (BR119.turn || 0) : 0, bank = Math.max(-.14, Math.min(.14, (turn * sp * .006 + (PW.bank||0)*.105*smooth(1,4,sp)))) * red; A.P0[3] += bank; A.T1[2] += bank * .6;
          feet(A, o, P, typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw, P.y); }
        /* soft lock-on: chest and head keep turning toward the locked foe when the legs go another way (top-15 #3) */
        const L = typeof CB !== 'undefined' ? CB.lock : null; if (L && !L.dead && !L.hidden) { const by = typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw, dl = Math.hypot(L.x - P.x, L.z - P.z);
          if (dl < 14) { const rel = Math.max(-1.3, Math.min(1.3, angW(Math.atan2(-(L.x - P.x), -(L.z - P.z)) - by))), k = Math.min(1, (14 - dl) / 4) * red; A.T1[1] += rel * .3 * k; A.H1[1] += rel * .45 * k; } }
        return; }
      const e = typeof AN119 !== 'undefined' ? AN119.who.get(o) : null; if (!e || e.dead || e.hidden) return;
      const R = MV.by.get(e); if (R && now() > R.t0 && !e.flee) { /* hands up, palms out: "easy, easy" */ const u = now() - R.t0, k = Math.min(1, u / .25) * red, turn = Math.max(-1.2, Math.min(1.2, angW(Math.atan2(-(P.x - e.x), -(P.z - e.z)) - (e.yaw || 0))));
        A.la += (1.35 - A.la) * k; A.ra += (1.35 - A.ra) * k; A.lf += (1.5 - A.lf) * k; A.rf += (1.5 - A.rf) * k; A.lz += (.42 - A.lz) * k; A.rz += (-.42 - A.rz) * k; A.T1[0] += .08 * k; A.H1[1] += turn * .6 * k; A.T1[1] += turn * .25 * k; }
      const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 28) return;
      const sp = Math.hypot(e.vx || 0, e.vz || 0), pv = ms(e).PV || (ms(e).PV = { s: sp, a: 0, yaw: e.yaw || 0, w: 0 }), dt = 1 / 30;
      pv.a += ((sp - pv.s) / dt - pv.a) * .25; pv.s = sp; const w = angW((e.yaw || 0) - pv.yaw) / dt; pv.yaw = e.yaw || 0; pv.w += (Math.max(-4, Math.min(4, w)) - pv.w) * .25;
      A.T1[0] -= Math.max(-.1, Math.min(.12, pv.a * .03)) * red; const bank = Math.max(-.1, Math.min(.1, pv.w * sp * .012)) * red; A.P0[3] += bank; A.T1[2] += bank * .5;
      if (e.onGround !== false && !e.inWater && d < 20) feet(A, o, e, e.yaw || 0, e.y);
    } catch (_) {} }, { id: 'poseBones:pose@move1194', owner: 'sol', order: 1195 });

  /* ---------- 5. parkour: a thick barrier is clambered over with both hands and a knee ---------- */
  if (typeof PK119_MOVES !== 'undefined' && typeof pk119Start === 'function' && typeof an119Def === 'function') {
    PK119_MOVES.clamber = { dur: () => 1.15, path(u, p) { const wall = Math.max(0, p.d - .28), top = p.H + .02, far = (p.far != null ? p.far - p.y : top), L = p.d + p.th + .4;
        if (u < .22) return [wall * pk119Seg(u, 0, .22), top * .35 * pk119Seg(u, .05, .22)];
        if (u < .5) return [wall + (p.d + .15 - wall) * pk119Seg(u, .22, .5), top * .35 + (top - top * .35) * pk119Seg(u, .22, .46)];
        if (u < .78) return [p.d + .15 + (p.d + p.th - .1 - p.d - .15) * pk119Seg(u, .5, .78), top];
        const k = (u - .78) / .22; return [p.d + p.th - .1 + (L - p.d - p.th + .1) * pk119Ease(k), top + (far - top) * k * k]; } };
    an119Def('pkClamber', [[0, { tp: -.2, la: 1.0, lf: .4, ra: 1.0, rf: .4, L: [.4, -.5, .1, -.3] }],
      [.22, { y: -.05, tp: -.6, hp: .2, la: .75, lf: .15, lz: .15, ra: .75, rf: .15, rz: -.15, L: [.9, -1.3, .3, -.5] }],
      [.42, { y: -.25, tp: -.75, hp: .3, la: .4, lf: .1, ra: .4, rf: .1, L: [1.9, -2.3, 1.2, -1.9] }],
      [.62, { y: -.35, tp: -.45, hp: .15, la: .35, lf: .3, ra: .35, rf: .3, L: [1.6, -2.2, .7, -1.6] }],
      [.8, { y: -.12, tp: -.3, la: .5, lf: .5, ra: .5, rf: .5, L: [.4, -.4, 1.0, -1.4] }],
      [.92, { y: -.2, tp: -.25, la: .4, lf: .5, ra: .4, rf: .5, L: [.9, -1.3, .8, -1.2] }], [1, PK_N]]);
    let pkInner = false; pk119Start = HH.host('pk119Start', pk119Start, 'pk119Start#sol1194');
    mvOn('pk119Start:gate', function (kind, p) { if (pkInner) return true; try { if (kind === 'vault' && p && p.th != null && p.th > .5 && p.H >= .5) { pkInner = true; try { pk119Start('clamber', p); } finally { pkInner = false; } MV.stat.clamber++; return false; } } catch (_) { pkInner = false; } return true; }, { id: 'pk119Start:gate@move1194', owner: 'sol', stage: 'pk119Start#sol1194' });
    if (typeof pk119Pose === 'function') { pk119Pose = HH.host('pk119Pose', pk119Pose, 'pk119Pose#sol1194');
      mvOn('pk119Pose:filter', function (r, A, D, dn, o) { try { const a = PK119.a; if (a && a.kind === 'clamber') { an119Apply(A, o, 'pkClamber', Math.min(1, a.t / a.dur), 1, dn, D); return true; } } catch (_) {} return r; }, { id: 'pk119Pose:filter@move1194', owner: 'sol', stage: 'pk119Pose#sol1194' }); }
  }

  /* ---------- 6. ragdoll: sol 119.4 on RAG v119 (lead). Hooks only; lead's functions are unchanged. ---------- */
  if (typeof RAG119 !== 'undefined' && typeof rag119Step === 'function') {
    const RJ = RJ119;
    /* the ground: the smooth walked surface the living stand on, not the block top (bodies floated or sank on slopes) */
    rag119Ground = HH.host('rag119Ground', rag119Ground, 'rag119Ground#sol1194');
    mvOn('rag119Ground:filter', function (g, x, z) { try { const t = terrainPoint111(x, z); if (t != null && (!(g > -1e8) || Math.abs(t - g) < 1.2)) return t; } catch (_) {} return g; }, { id: 'rag119Ground:filter@move1194', owner: 'sol', stage: 'rag119Ground#sol1194' });
    /* knees buckle first: for the first third of a second the knees go forward and the hips drop while the chest is still held up */
    rag119Step = HH.host('rag119Step', rag119Step, 'rag119Step#sol1194');
    mvOn('rag119Step:before', function (R, dt) { try { if (!R || !R.init || !R.f0 || R.kind === 'thrown' || R.t > .38 || R.noBuckle) return; const k = (1 - R.t / .38), F = R.f0, q = R.q;
        const push = (i, vx, vy, vz) => { q[i][0] -= vx * dt; q[i][1] -= vy * dt; q[i][2] -= vz * dt; };
        push(RJ.LKN, F[0] * 1.4 * k * dt * 60 * .05, -.5 * k * dt * 60 * .05, F[2] * 1.4 * k * dt * 60 * .05); push(RJ.RKN, F[0] * 1.4 * k * dt * 60 * .05, -.5 * k * dt * 60 * .05, F[2] * 1.4 * k * dt * 60 * .05);
        push(RJ.PEL, -F[0] * .2 * k * dt * 60 * .05, -2.6 * k * dt * 60 * .05, -F[2] * .2 * k * dt * 60 * .05);
        if (R.t < .22) { push(RJ.CHE, 0, 6.5 * dt, 0); push(RJ.NEC, 0, 6.5 * dt, 0); } } catch (_) {} }, { id: 'rag119Step:before@move1194', owner: 'sol', stage: 'rag119Step#sol1194' });
    mvOn('rag119Step:after', function (R, dt) { try { if (!R || !R.init) return; const p = R.p, q = R.q, sc = R.sc || 1;
        /* joint limits: no knee or elbow folds through itself, legs do not pass through each other, hips do not split */
        const minD = (a, b, m) => { const A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], d = Math.hypot(dx, dy, dz) || 1e-6; if (d >= m) return; const k = (m - d) / d * .5; A[0] -= dx * k; A[1] -= dy * k; A[2] -= dz * k; B[0] += dx * k; B[1] += dy * k; B[2] += dz * k; MV.stat.ragLimit++; };
        if (!R.lim) { const L = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1], p[a][2] - p[b][2]); R.lim = { leg: (L(RJ.LHP, RJ.LKN) + L(RJ.LKN, RJ.LAN)), arm: (L(RJ.LSH, RJ.LEL) + L(RJ.LEL, RJ.LWR)), hips: L(RJ.LHP, RJ.RHP) }; }
        for (let it = 0; it < 2; it++) { minD(RJ.LHP, RJ.LAN, R.lim.leg * .58); minD(RJ.RHP, RJ.RAN, R.lim.leg * .58); minD(RJ.LSH, RJ.LWR, R.lim.arm * .4); minD(RJ.RSH, RJ.RWR, R.lim.arm * .4);
          minD(RJ.LKN, RJ.RKN, .1 * sc); minD(RJ.LAN, RJ.RAN, .09 * sc); minD(RJ.HED, RJ.PEL, .3 * sc); minD(RJ.LWR, RJ.HED, .08 * sc); minD(RJ.RWR, RJ.HED, .08 * sc);
          /* the knees cannot spread wider than a split */
          const kk = Math.hypot(p[RJ.LKN][0] - p[RJ.RKN][0], p[RJ.LKN][1] - p[RJ.RKN][1], p[RJ.LKN][2] - p[RJ.RKN][2]), mx = R.lim.hips + R.lim.leg * .9; if (kk > mx) { const A = p[RJ.LKN], B = p[RJ.RKN], k = (kk - mx) / kk * .5; for (let j = 0; j < 3; j++) { const d = B[j] - A[j]; A[j] += d * k; B[j] -= d * k; } } }
        /* resting on the ground: static friction stops the slow creep and the jitter on slopes; nothing sinks below the surface */
        let touching = 0; for (let i = 0; i < 17; i++) { const a = p[i], b = q[i], r = RAG119_RAD[i] * sc, g = rag119Ground(a[0], a[2]) + r; if (a[1] < g) a[1] = g;
          if (a[1] - g < .012) { touching++; const vh = Math.hypot(a[0] - b[0], a[2] - b[2]); if (vh < .0045 && R.t > .5) { b[0] = a[0]; b[2] = a[2]; MV.stat.ragFric++; } if (b[1] < a[1] && a[1] - b[1] < .004) b[1] = a[1]; } }
        let mx = 0; for (let i = 0; i < 17; i++) mx = Math.max(mx, Math.abs(p[i][0] - q[i][0]) + Math.abs(p[i][1] - q[i][1]) + Math.abs(p[i][2] - q[i][2]));
        R.still2 = mx < .004 && touching >= 4 ? (R.still2 || 0) + dt : 0; if (R.still2 > .35 && R.t > 1.1 && R.sleep < 1) { R.sleep = 1; MV.stat.ragSleep++; }
      } catch (_) {} }, { id: 'rag119Step:after@move1194', owner: 'sol', stage: 'rag119Step#sol1194' });
    /* blend in over the first 0.15 s from the animated pose, so the hand-off never snaps */
    let wInner = false; rag119Write = HH.host('rag119Write', rag119Write, 'rag119Write#sol1194');
    mvOn('rag119Write:gate', function (R, base, k, Lc) { if (wInner || !R || R.rel > 0 || !(k >= 1) || !(R.t < .15) || R.e == null) return true; try { const u = Math.max(0, R.t / .15); wInner = true; rag119Write(R, base, .25 + .75 * u * u * (3 - 2 * u), Lc); } finally { wInner = false; } return false; }, { id: 'rag119Write:gate@move1194', owner: 'sol', stage: 'rag119Write#sol1194' });
    /* far bodies settle at once; the get-up takes a slow push-up unless set to quick */
    rag119Tick = HH.host('rag119Tick', rag119Tick, 'rag119Tick#sol1194');
    mvOn('rag119Tick:before', function () { try { const cx = typeof camEx === 'number' ? camEx : P.x, cz = typeof camEz === 'number' ? camEz : P.z;
        for (const R of RAG119.list.values()) { if (R.init && R.sleep < 1 && R.t > 1 && Math.hypot(R.p[RJ.PEL][0] - cx, R.p[RJ.PEL][2] - cz) > 35) { R.sleep = 1; MV.stat.ragSleep++; } }
        /* lead's cap (RAG119.cap live bodies) was only checked when a body started, before it was live, so it never bit (12 of 12 stayed live in
           the staged test). Enforce it here: past the cap, the bodies farthest from the camera that are already mostly down (0.6 s) settle. */
        const live = []; for (const R of RAG119.list.values()) if (R.init && R.sleep < 1 && !R.rel) live.push(R);
        if (live.length > RAG119.cap) { live.sort((a, b) => Math.hypot(b.p[RJ.PEL][0] - cx, b.p[RJ.PEL][2] - cz) - Math.hypot(a.p[RJ.PEL][0] - cx, a.p[RJ.PEL][2] - cz));
          let over = live.length - RAG119.cap; for (const R of live) { if (over <= 0) break; if (R.t > .6) { R.sleep = 1; over--; MV.stat.ragCap = (MV.stat.ragCap || 0) + 1; } } } } catch (_) {} }, { id: 'rag119Tick:before@move1194', owner: 'sol', stage: 'rag119Tick#sol1194' });
    mvOn('rag119Tick:after', function () { try { if (S.getup1194 === 'quick') return; const all = [...RAG119.list.values()]; if (RAG119.player) all.push(RAG119.player);
        for (const R of all) { if (R.rel > 0 && !R.slow1194 && R.relT && R.relT <= .7 && R.kind !== 'die') { R.slow1194 = 1; R.relT = R.rel = 1.05; } } } catch (_) {} }, { id: 'rag119Tick:after@move1194', owner: 'sol', stage: 'rag119Tick#sol1194' });
  }

  /* ---------- settings ---------- */
  mvOn('settingsScreen:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#mv1194W')) return; const anchor = p.querySelector('#ol119Pk') ? p.querySelector('#ol119Pk').closest('.row') : (p.querySelector('h3') || p);
      const mk = (id, label, help, opts, cur, set) => { const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<label>${label}<small>${help}</small></label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('')}</select>`; row.querySelector('select').onchange = ev => { set(ev.target.value); try { saveSettings(); } catch (_) {} }; anchor.after ? anchor.after(row) : p.appendChild(row); };
      mk('mv1194G', 'Getting up', 'Slow: after a knockdown people push themselves up. Quick: they spring back up.', [['slow', 'Slow'], ['quick', 'Quick']], S.getup1194 === 'quick' ? 'quick' : 'slow', v => { S.getup1194 = v; });
      mk('mv1194C', 'Camera lag', 'On: when you turn sharply the camera swings round after you, about half a second behind. Off: the camera waits for you as before.', [['off', 'Off'], ['on', 'On']], S.camLag1194 === true ? 'on' : 'off', v => { S.camLag1194 = v === 'on'; });
      mk('mv1194W', 'Weighty movement', 'On: you build up speed, brake and plant your feet to turn, and step short when squared up in a fight. Off: instant.', [['on', 'On'], ['off', 'Off']], S.weight1194 === false ? 'off' : 'on', v => { S.weight1194 = v !== 'off'; });
    } catch (_) {} }, { id: 'settingsScreen:after@move1194', owner: 'sol', order: 1194, stage: 'settingsScreen#menu94' });

  /* ---------- 7. animal gaits (v2). Jessie's clips: "replicate the movement for all characters including animals".
     Four-legged animals pick walk, trot, canter or gallop by speed, each with its own footfall order, and blend between them over
     about 0.35 s, so legs never pop. The choice uses the Froude number (speed squared over g times leg length), the rule real
     animals follow: walk below 0.5, trot to 1.6, canter to 2.6, gallop above. Body bob, pitch rock and head nod come from the gait.
     Footfall order per leg [front-left, front-right, hind-left, hind-right], as a fraction of the stride:
       walk (lateral 4-beat) .25 .75 0 .5 · trot (diagonal pairs) 0 .5 .5 0 · canter (3-beat, right lead) .33 .66 0 .33
       gallop: hoofed animals transverse .5 .6 0 .1, dogs/wolves/cats rotary .6 .5 0 .1.
     Hooks only, nothing edited: ClaudeB's drawQuad72/drawQuad82 (goats, deer, boar, wolves, aurochs, lynx; herd goats too) through
     a host on drawQuad72 and on legSwing72 (the leg it draws); the strays' dogs and cats through a filter on strayPose107; the
     horses' own GAIT table (drawHorseSmooth) only gets the blend between gaits. Rabbits keep their bound, birds their take-off. */
  const GT = { names: ['walk', 'trot', 'canter', 'gallop'],
    off: { walk: [.25, .75, 0, .5], trot: [0, .5, .5, 0], canter: [.33, .66, 0, .33], gallop: [.5, .6, 0, .1], gallopR: [.6, .5, 0, .1] },
    amp: { walk: .34, trot: .5, canter: .62, gallop: .8 }, knee: { walk: .45, trot: .75, canter: .95, gallop: 1.2 },
    bob: { walk: .012, trot: .03, canter: .02, gallop: .045 }, rock: { walk: .025, trot: .015, canter: .08, gallop: .11 },
    stat: { quad: 0, stray: 0, horse: 0 }, ctx: null, inner: false };
  const GW = new WeakMap();
  function gaitW(e, sp, leg, nowT) { /* smoothed speed -> blended weights of the four gaits */
    let G = GW.get(e); if (!G) GW.set(e, G = { s: sp, t: nowT, w: [1, 0, 0, 0], g: 0 });
    const dt = Math.max(0, Math.min(.1, nowT - G.t)); G.t = nowT; G.s += (sp - G.s) * Math.min(1, dt * 6);
    const fr = G.s * G.s / (9.8 * Math.max(.08, leg)); let g = fr < .5 ? 0 : fr < 1.6 ? 1 : fr < 2.6 ? 2 : 3;
    if (g !== G.g) { /* hysteresis: 12% band so a gait does not flicker at a boundary */ const lim = [.5, 1.6, 2.6], b = g > G.g ? lim[g - 1] * 1.12 : lim[g] / 1.12; if ((g > G.g && fr < b) || (g < G.g && fr > b)) g = G.g; }
    G.g = g; const k = Math.min(1, dt / .35); let sum = 0; for (let i = 0; i < 4; i++) { G.w[i] += ((i === g ? 1 : 0) - G.w[i]) * k; sum += G.w[i]; } for (let i = 0; i < 4; i++) G.w[i] /= sum || 1; return G; }
  function gaitLeg(w, rotary, step, i, walk) { let sw = 0, kn = 0; const TAU = 6.2832;
    for (let g = 0; g < 4; g++) { if (w[g] < .01) continue; const n = GT.names[g], o = (n === 'gallop' && rotary ? GT.off.gallopR : GT.off[n])[i], a = (step + o) * TAU;
      sw += w[g] * Math.sin(a) * GT.amp[n]; kn += w[g] * Math.max(0, Math.cos(a)) * GT.knee[n]; } return [sw * walk, kn * walk]; }
  function gaitBody(w, step, walk) { let bob = 0, rock = 0; const TAU = 6.2832;
    for (let g = 0; g < 4; g++) { if (w[g] < .01) continue; const n = GT.names[g], two = g < 2; /* walk and trot bob twice a stride; canter and gallop rock once */
      bob += w[g] * Math.abs(Math.sin(step * TAU * (two ? 1 : .5) * 2)) * GT.bob[n]; rock += w[g] * Math.sin(step * TAU + (two ? 0 : .6)) * GT.rock[n] * (two ? Math.sin(step * TAU * 2) : 1); }
    return [bob * walk, rock * walk]; }
  MV.cfg.gaits = 1; MV.gaits = GT;
  /* v4: the Game Bible and the Art Brief (Jessie-approved, 119.3) set the surface stroke from Jessie's dedicated swimming clip:
     "front crawl at the surface (sprint is a faster crawl) ... underwater breaststroke". v2's surface breaststroke (from the v4 run clip)
     contradicts that, so Claude A's SW119 swim is kept as it was; the clip-matched breaststroke stays behind this switch (0 = off). */
  MV.cfg.swimRef = 0;
  if (typeof drawQuad72 === 'function' && typeof legSwing72 === 'function') {
    drawQuad72 = HH.host('drawQuad72', drawQuad72, 'drawQuad72#sol1194');
    legSwing72 = HH.host('legSwing72', legSwing72, 'legSwing72#sol1194');
    mvOn('drawQuad72:gate', function (B, M, coat, dk, e, step, walk, down, t) { try {
        if (GT.inner || !MV.cfg.gaits || !e || down || !M || !M._o || M._x === 'rabbit' || M._x === 'lizard') return true;
        const sp = Math.sqrt((e.vx || 0) * (e.vx || 0) + (e.vz || 0) * (e.vz || 0)), o = M._o, G = gaitW(e, sp, (o.leg || .4) * 1.15, typeof t === 'number' ? t : performance.now() / 1000);
        if (!(walk > .02)) return true; const rotary = M._x === 'wolf' || M._x === 'lynx' || /wolf|lynx|dog/.test(e.type || '');
        const [bob, rock] = gaitBody(G.w, step || 0, Math.min(1, walk)), lenH = (o.len || 1) * .5;
        /* rock about the middle: forequarters up while the hind drives (the head nods with it) */
        const B2 = mM(B, mT(0, bob * (o.leg || .4) * 2.2, 0), mRx(rock));
        GT.ctx = { w: G.w, rotary, step: step || 0, walk: Math.min(1, walk), i: 0 }; GT.inner = true; GT.stat.quad++;
        try { drawQuad72(B2, M, coat, dk, e, step, walk, down, t); } finally { GT.inner = false; GT.ctx = null; }
        return false; } catch (_) { GT.inner = false; GT.ctx = null; return true; } }, { id: 'drawQuad72:gate@move1194', owner: 'sol', stage: 'drawQuad72#sol1194' });
    mvOn('legSwing72:gate', function (B, M, x, y, z, half, swing, knee, coat, hoofC) { const C = GT.ctx; if (!C || C.i > 3 || C.busy) return true;
      try { const i = C.i++, [sw, kn] = gaitLeg(C.w, C.rotary, C.step, i, C.walk); C.busy = true; legSwing72(B, M, x, y, z, half, sw, kn, coat, hoofC); } catch (_) { return true; } finally { C.busy = false; } return false; },
      { id: 'legSwing72:gate@move1194', owner: 'sol', stage: 'legSwing72#sol1194' });
  }
  /* the strays (dogs and cats): their legs are the first parts of strayPose107's list, two (three with stripes) a leg */
  if (typeof strayPose107 === 'function') {
    strayPose107 = HH.host('strayPose107', strayPose107, 'strayPose107#sol1194');
    mvOn('strayPose107:filter', function (o, a) { try {
        if (!MV.cfg.gaits || !o || !a || !a.K || a.dead || a.st === 'loaf' || a.st === 'sit' || a.st === 'sprawl' || a.st === 'play') return o;
        const sp = a.gaitSpeed111 != null ? a.gaitSpeed111 : (a.sp || 0), walk = Math.min(1, sp / .4); if (walk < .05) return o;
        const K = a.K, dog = K.species === 'dog', S2 = K.perky ? .82 : 1, legH = (K.shaggy ? .11 : K.perky ? .15 : .15) - (K.prowl && a.st === 'follow' ? .035 : 0), per = K.stripes ? 3 : 2; if (o.length < per * 4) return o;
        const G = gaitW(a, sp, legH + .09, performance.now() / 1000), step = (a.ph || 0) / 6.2832, sg = [1, -1, -1, 1], sw0 = Math.sin(a.ph || 0), cw0 = Math.cos(a.ph || 0);
        for (let i = 0; i < 4; i++) { const st0 = sg[i] * sw0 * .07 * walk, lf0 = Math.max(0, sg[i] * cw0) * .03 * walk; let st = 0, lf = 0;
          for (let g = 0; g < 4; g++) { const wg = G.w[g]; if (wg < .01) continue; const n = GT.names[g], off = (n === 'gallop' ? GT.off.gallopR : GT.off[n])[i], ang = (step + off) * 6.2832, m = n === 'walk' ? .8 : n === 'trot' ? 1 : n === 'canter' ? 1.25 : 1.5;
            st += wg * Math.sin(ang) * .07 * m; lf += wg * Math.max(0, Math.cos(ang)) * .03 * m; }
          st *= walk; lf *= walk; for (let j = 0; j < per; j++) { const q = o[i * per + j]; if (!q) continue; q[2] += (st - st0) * S2; q[1] += (lf - lf0) * S2; } }
        const [bob, rock] = gaitBody(G.w, step, walk); if (bob || rock) for (let j = per * 4; j < o.length; j++) { const q = o[j]; q[1] += (bob * .3 - q[2] * rock * .5) * S2; }
        GT.stat.stray++; return o; } catch (_) { return o; } }, { id: 'strayPose107:filter@move1194', owner: 'sol', stage: 'strayPose107#sol1194' });
  }
  /* horses already have a four-gait table (GAIT, gaitOf); they switched gaits in one frame. v2 blends the table over 0.35 s. */
  if (typeof drawHorseSmooth === 'function' && typeof GAIT !== 'undefined' && typeof gaitOf === 'function') {
    drawHorseSmooth = HH.host('drawHorseSmooth', drawHorseSmooth, 'drawHorseSmooth#sol1194');
    const HB = new WeakMap(), keep = {}; let held = null;
    const lerpO = (a, b, k) => { let d = b - a; d -= Math.round(d); return ((a + d * k) % 1 + 1) % 1; };
    mvOn('drawHorseSmooth:before', function (h) { try { if (held) { GAIT[held.g] = held.v; held = null; } if (!MV.cfg.gaits || !h) return; const g = gaitOf(h.spd || 0); if (!g) { HB.delete(h); return; }
        const tn = performance.now() / 1000; let st = HB.get(h); if (!st) { HB.set(h, st = { g, from: null, t0: tn }); return; }
        if (st.g !== g) { st.from = { o: (st.cur || GAIT[st.g]).o.slice(), a: (st.cur || GAIT[st.g]).a, k: (st.cur || GAIT[st.g]).k, b: (st.cur || GAIT[st.g]).b }; st.g = g; st.t0 = tn; }
        if (!st.from) { st.cur = null; return; } const u = Math.min(1, (tn - st.t0) / .35); if (u >= 1) { st.from = null; st.cur = null; return; }
        const T = GAIT[g], F = st.from, k = u * u * (3 - 2 * u); st.cur = { o: T.o.map((x, i) => lerpO(F.o[i], x, k)), a: F.a + (T.a - F.a) * k, k: F.k + (T.k - F.k) * k, b: F.b + (T.b - F.b) * k };
        keep.g = g; keep.v = GAIT[g]; GAIT[g] = st.cur; held = keep; GT.stat.horse++; } catch (_) {} }, { id: 'drawHorseSmooth:before@move1194', owner: 'sol', stage: 'drawHorseSmooth#sol1194' });
    mvOn('drawHorseSmooth:after', function () { if (held) { GAIT[held.g] = held.v; held = null; } }, { id: 'drawHorseSmooth:after@move1194', owner: 'sol', stage: 'drawHorseSmooth#sol1194' });
  }

  /* ---------- 8. matched to Jessie's clips (v2, Jessie 13:59: "everything should match the videos as closely as possible").
     Measured from ref-videos v1-v4 with ffmpeg (ref-frames/INDEX.md; the numbers and method are in the handoff's per-movement table).
     Ratios are kept exactly; absolute speeds hang off the game's jog (4.4 m/s, the full-stick run every system is tuned to):
       sprint 2.0 x jog (clip: cadence 5.5 vs 3.85 steps/s, longer stride) -> 8.8 m/s; sprint cadence stays 5.5 steps/s, so the
         stride lengthens instead of the legs spinning (lead's ANIMATION-LOCK cadence below the old 6.4 m/s sprint is untouched);
       sprint trunk lean about 12 deg (game run lean 9 deg + 3);
       surface swim 0.5 x walk (walk = 0.34 x jog in the clip) -> 0.75 m/s, a breaststroke at 0.6 s a stroke (1.67 Hz);
       vault 0.75 s at waist height to 1.1 s at chest height; the thick-wall clamber 1.4 s; a 2 m climb 1.7 s, a 3 m one 3.4 s;
       push-kick wind-up 0.2 s. Everything here is switchable for measuring (MOVE_1194.cfg.ref = 0 gives the v1 numbers). */
  MV.cfg.ref = 1;
  const REF = { jog: 4.4, sprint: 8.8, sprint0: 6.4, swim: .75, swimSpr: 1.07, swimHz: 1.67, kickWind: .2, lean: .05, turnW: Math.PI / .65, shuffle: 1.3, stamPerM: 16 / 6.4 };
  MV.REF = REF;
  function mvSprintAdd(dt) { try {
      if (!MV.cfg.ref || !P.sprint || !P.onGround || P.inWater || P.flying || P.dead || (typeof riding === 'function' && riding())) return null;
      if (typeof carrySpeed78 === 'function' && carrySpeed78() < 1) return null; if (typeof isCreative === 'function' && !isCreative() && !(P.stam > 4)) return null;
      if ((typeof PK119 !== 'undefined' && PK119.a) || (typeof CB !== 'undefined' && (CB.grap || CB.dodge)) || (typeof body106Recovering === 'function' && body106Recovering(P))) return null;
      const kb = typeof kbMove === 'function' ? kbMove() : [0, 0]; let ix = (inp.mx || 0) + kb[0], iz = (inp.mz || 0) + kb[1]; const m = Math.sqrt(ix * ix + iz * iz); if (m < .05) return null; if (m > 1) { ix /= m; iz /= m; }
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), wx = -sy * iz + cy * ix, wz = -cy * iz - sy * ix, k = 1 - Math.exp(-14 * dt), add = (REF.sprint - REF.sprint0) * k;
      /* the game has just moved you toward 6.4 m/s by its own law; the same law toward 8.8 is this much more */
      return [P.hitX ? 0 : wx * add, P.hitZ ? 0 : wz * add]; } catch (_) { return null; } }
  function mvSwimRef(dt) { try {
      if (!MV.cfg.ref || !MV.cfg.swimRef || typeof SW119 === 'undefined' || !SW119.swim || !(SW119.mode === 'crawl' || SW119.mode === 'breast')) return;
      const spr = !!P.sprint, cap = spr ? REF.swimSpr : REF.swim, s = Math.sqrt(P.vx * P.vx + P.vz * P.vz);
      if (!spr) SW119.mode = 'breast'; /* the clip swims breaststroke with a flutter kick; the game's breaststroke pose was already there */
      if (s > cap) { P.vx *= cap / s; P.vz *= cap / s; }
      const hzG = spr ? .95 : .7, hzT = spr ? REF.swimHz * 1.15 : REF.swimHz; SW119.ph = ((SW119.ph + (hzT - hzG) * dt) % 1 + 1) % 1; } catch (_) {} }
  MV.sprintAdd = mvSprintAdd; MV.swimRef = mvSwimRef;
  /* the stride at sprint: cadence from the clip (5.3 steps/s at 6.4 m/s rising to 5.5 at 8.8), so the step lengthens */
  /* body turn: the clips turn 180 degrees in about 0.8 s (v1 0:47.2-0:48.0); the base eased in about 0.22 s. Cap the free-movement body turn at pi/0.8 rad/s (visual only; movement direction stays instant) */
  if (typeof br119BodyTarget === 'function') { br119BodyTarget = HH.host('br119BodyTarget', br119BodyTarget, 'br119BodyTarget#sol1194');
    mvOn('br119BodyTarget:filter', function (t) { if (!MV.cfg.ref || !t || !(t.rate === 10 || t.rate === 7.5) || BR119.bodyYaw == null) return t; const d = Math.abs(br119Ang(t.yaw - BR119.bodyYaw)); if (d < .05) return t; return { yaw: t.yaw, rate: Math.min(t.rate, REF.turnW / d) }; },
      { id: 'br119BodyTarget:filter@move1194', owner: 'sol', stage: 'br119BodyTarget#sol1194' }); }
  /* camera rotational lag (BREAKDOWN #15, "~0.5 s rotational lag on sharp turns"), Jessie 15:48: an option, default OFF. The follow camera is
     lead's br119Follow on Claude A's camera; nothing of theirs is edited: an after-hook on a host. With the option on, once the right stick is
     left alone for 0.35 s the camera yaw follows the body with a 0.5 s time constant (instead of waiting 1.1 s and easing in over ~1 s). */
  if (typeof br119Follow === 'function') { br119Follow = HH.host('br119Follow', br119Follow, 'br119Follow#sol1194');
    let lagT = 0;
    mvOn('br119Follow:after', function () { try { const tn = performance.now() / 1000, dt = Math.min(.05, Math.max(0, tn - (lagT || tn))); lagT = tn;
        if (S.camLag1194 !== true || !dt || S.autoCam119 === false) return; /* an explicit opt-in, so it does not also wait on reduced motion */ const sp = Math.sqrt((P.vx || 0) * (P.vx || 0) + (P.vz || 0) * (P.vz || 0));
        if (P.riding || CB.lock || CB.aim || BR119.bodyYaw == null || BR119.idle < .35 || sp < 1.3) return;
        const d = br119Ang(BR119.bodyYaw - P.yaw); if (Math.abs(d) < .02 || Math.abs(d) > 2.6) return;
        P.yaw = br119Ang(P.yaw + d * (1 - Math.exp(-dt / .5))); BR119.lastYaw = P.yaw; MV.stat.camLag = (MV.stat.camLag || 0) + 1; } catch (_) {} },
      { id: 'br119Follow:after@move1194', owner: 'sol', stage: 'br119Follow#sol1194' }); }
  if (typeof gait104StrideK === 'function') { gait104StrideK = HH.host('gait104StrideK', gait104StrideK, 'gait104StrideK#sol1194');
    mvOn('gait104StrideK:filter', function (K, spd) { if (!MV.cfg.ref || !(spd > REF.sprint0)) return K; const c = 5.3 + .2 * Math.min(1, (spd - REF.sprint0) / (REF.sprint - REF.sprint0)); return Math.min(K, Math.PI * c / spd); },
      { id: 'gait104StrideK:filter@move1194', owner: 'sol', stage: 'gait104StrideK#sol1194' }); }
  /* lead's parkour moves, retimed to the clips (the shapes of the moves are unchanged; only how long they take) */
  if (typeof PK119_MOVES !== 'undefined') { const PKD0 = { vault: PK119_MOVES.vault.dur, climb: PK119_MOVES.climb.dur, clamber: PK119_MOVES.clamber && PK119_MOVES.clamber.dur };
    PK119_MOVES.vault.dur = H => MV.cfg.ref ? Math.max(.7, Math.min(1.1, .75 + 1.17 * ((H || 1) - 1))) : PKD0.vault(H);
    PK119_MOVES.climb.dur = H => MV.cfg.ref ? Math.max(1.3, Math.min(3.6, 1.7 + 1.7 * ((H || 2) - 2))) : PKD0.climb(H); /* .grab is the same move */
    if (PK119_MOVES.clamber) PK119_MOVES.clamber.dur = H => MV.cfg.ref ? 1.4 : PKD0.clamber(H); }
  /* the push-kick's wind-up: 0.2 s in the clip (0.13 before) */
  if (typeof cbStart === 'function') { cbStart = HH.host('cbStart', cbStart, 'cbStart#sol1194');
    mvOn('cbStart:after', function () { try { const s = typeof CB !== 'undefined' ? CB.swing : null; if (!MV.cfg.ref || !s || !s.kick || s.heavy || s.t > 0 || s._ref1194) return; const add = REF.kickWind - s.wind; if (add > 0) { s.wind += add; s.dur += add; } s._ref1194 = 1; } catch (_) {} },
      { id: 'cbStart:after@move1194', owner: 'sol', stage: 'cbStart#sol1194' }); }

  HH.movement1194 = MV; window.MOVE_1194 = { cfg: MV.cfg, off: OFF, ids: () => HH.list().filter(h => h.owner === 'sol' && /1194/.test(h.id)).map(h => h.id), stat: () => Object.assign({}, MV.stat), tok: () => MV.tok.size, wait: () => MV.wait.size, by: () => MV.by.size, last: () => MV.lastHit };
})();
/* ===================== [MOVEMENT v119.4] END ===================== */
/* ===================== [LINEAGE v119.3] sol BEGIN ===================== */
/* Block revision 3 (lineage v3: face spread for new adults raised to sd .18, Jessie 29 Nov). Revision 2 = cast children mixed +
   wider faces (sd .15); revision 1 = first delivery.
   Children look like a random mix of BOTH parents (Jessie, 29 Nov 2026).
   Before this block: inheritDNA blended faces with Math.random (not reproducible), never blended skinRGB (the colour most people
   are drawn with), guessed the "other parent" by house, used a random stranger when it could not find one, ignored grandparents,
   and several birth paths skipped it (Pale-bond babies, the menu-start heir whose sex was flipped, ship children).
   This block re-draws each NEW child's looks once, seeded from the world seed + the child's uid + the parents' uids:
   - each face/body region either comes from one parent or is a blend, with small variation; skin, skin colour and heritage blend;
   - eye colour and hair colour come from one parent (darker slightly dominant), hair texture (curly) and freckles run in families;
   - roughly 12% of traits skip a generation and come from a grandparent, when the game knows that grandparent (Jessie: yes, rare);
   - parents of different peoples (Original, Keistila, Castilian, mainland, Pale) give a TRUE BLEND: no "takes after one side",
     regions and colouring land near the middle (Jessie: true blend);
   - a Pale parent passes on the person they were before they turned (hybrids look human; the census cannot see them);
   - v2 (Jessie, 29 Nov): authored cast CHILDREN (Toma Fen, Amara Vale, Mira Vale, Tobin Moss, Bram Vale, Diego) are mixed from
     their parent in Claude B's castData/canon too. Their names, story, hair style, beard, clothes and signature items stay; grey or
     white hair from age stays; a hybrid's explicit tell ("never flushes", "cool undertone") stays. A parent the world never draws
     (Corran Fen, Elin Vale, Wenna Moss, Mira's and Bram's fathers, the man in hiding) gets a fixed, seeded "ghost" look, and a
     Pale who walks the island under that name is drawn from it, so parent and child resemble each other;
   - v2: new random people (no known parents, not cast, not from a save) get a wider, Gaussian face spread so unrelated faces
     differ and family likeness shows in faces (the base draws every face near average);
   - other authored cast keep Claude B's looks; people already in an older save keep theirs (stamped 'legacy' on load).
   Result: dna.lin119 = {v,k,src,tb,nh,cy} inside the person's existing saved DNA (optional; old saves load untouched).
   No wrappers: HH hooks only (tick:after, birth/townBirths64 stages, switchTo:before, extLoad:after). No eval, no network. */
const LIN119=(()=>{
  const S={on:true,widen:true,ghost:new Map(),acc:0,pendPair:new Map(),pendIds:new Map(),seen:new Map(),stat:{mix:0,one:0,root:0,legacy:0,cast:0,throwback:0},log:[]};
  const TB=.12;/* grandparent throwback chance per trait group */
  const SKIP=new Set(['uid','_v','frame','fat','fit','baseFat','baseFit','weather','eyeBags','smileL','browCrease','freckles','cann','sex','hhOriginalAge']);
  const HERIT_K=['ethAf','ethAs','ethEu','skin','skinWarm'];
  const PALE_EYE=()=>{try{return EYE_NAMES.indexOf('Pale')}catch(_){return -1}};
  const DARK_EYE=new Set([0,1,5,6]);
  const NAT_HAIR=c=>Number.isInteger(c)&&c>=0&&c<=8;
  function rng(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}let a=h>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function lookKeys(){const ks=new Set();try{for(const k of FACE_KEYS)ks.add(k)}catch(_){}try{for(const k of BODY_KEYS)ks.add(k)}catch(_){}try{for(const r in FACE_NEW)for(const q of FACE_NEW[r])ks.add(q[0])}catch(_){}ks.add('blush');for(const k of SKIP)ks.delete(k);return[...ks]}
  function groupOfKey(){const g=new Map();try{for(const r in SCULPT)for(const q of SCULPT[r])if(!g.has(q[0]))g.set(q[0],'sc:'+r)}catch(_){}try{for(const r in FACE_REGIONS)for(const q of FACE_REGIONS[r])if(!g.has(q[0]))g.set(q[0],'fr:'+r)}catch(_){}
    try{for(const k of BODY_KEYS)g.set(k,'body')}catch(_){}g.set('height','height');for(const k of HERIT_K)g.set(k,'heritage');return g}
  let KEYS=null,GROUP=null;function tables(){if(!KEYS){KEYS=lookKeys();GROUP=groupOfKey()}}
  /* ---------- who is related to whom ---------- */
  function entByUid(u){u=Number(u);if(!u)return null;try{for(const e of ents){if(e.type!=='villager'||!e.v)continue;const d=e.v.dna;if(d&&Number(d.uid)===u)return e}}catch(_){}return null}
  function dnaByUid(u){u=Number(u);if(!u)return null;try{if(typeof FAM!=='undefined'&&FAM.dna&&Number(FAM.dna.uid)===u)return FAM.dna}catch(_){}
    const e=entByUid(u);if(e&&e.v.dna)return e.v.dna;
    try{const q=typeof med71==='function'&&med71()?.people?.[u];const d=q&&((q.humanIdentity&&q.humanIdentity.dna)||(q.identity&&q.identity.dna));if(d)return d}catch(_){}
    try{const T=(PALE.turned||[]).find(t=>Number(t.uid)===u||Number(t.dna&&t.dna.uid)===u);if(T&&T.dna)return T.dna}catch(_){}
    try{for(const g of (CEM63.people||[]).concat(Object.values(CEM63.pending||{})))if(g&&g.dna&&Number(g.dna.uid)===u)return g.dna}catch(_){}
    return S.seen.get(u)||null}
  function remember(d){if(d&&d.uid!=null&&!d.cann)S.seen.set(Number(d.uid),d)}
  /* the person a Pale parent was before they turned: hybrids look human */
  function human(d){if(!d)return null;const pe=PALE_EYE();if(!d.cann&&d.eye!==pe)return d;
    const h=dnaByUid(d.uid);if(h&&h!==d&&!h.cann&&h.eye!==pe)return h;
    const c=JSON.parse(JSON.stringify(d));delete c.cann;if(c.eye===pe)c.eye=null;
    if(Array.isArray(c.skinRGB)){const[r,g,b]=c.skinRGB;if(r>.66&&Math.max(r,g,b)-Math.min(r,g,b)<.1)delete c.skinRGB}return c}
  function parentsOfDna(d){if(!d)return[];if(d.lin119&&Array.isArray(d.lin119.src))return d.lin119.src;if(Array.isArray(d.parents))return d.parents;const e=entByUid(d.uid);if(e&&Array.isArray(e.v.parents66))return e.v.parents66.map(p=>p&&p.id);return[]}
  function grandparents(d){return parentsOfDna(d).map(dnaByUid).filter(Boolean).map(human)}
  function idsKey(ids){return ids.map(Number).filter(Boolean).sort((a,b)=>a-b).join('|')}
  function resolveParents(e){const v=e.v,d=v.dna,u=Number(d.uid);
    if(S.pendPair.has(u)){const p=S.pendPair.get(u);if(p[0]&&p[1])return p}
    const ids=Array.isArray(v.parents66)?v.parents66.map(p=>p&&Number(p.id)).filter(Boolean):[];
    if(ids.length>=2&&S.pendIds.has(idsKey(ids))){const p=S.pendIds.get(idsKey(ids));if(p[0]&&p[1])return p}
    const out=[];const add=x=>{if(x&&!out.includes(x)&&Number(x.uid)!==u)out.push(x)};
    for(const id of ids)add(dnaByUid(id));
    if(out.length<2&&Array.isArray(d.parents))for(const id of d.parents)add(dnaByUid(id));
    if(out.length<2&&v.parent){let p=null;try{if(v.parent===FAM.me)p=FAM.dna}catch(_){}if(!p){const pe=villagers().find(o=>o!==e&&o.v.name===v.parent);p=pe&&pe.v.dna;
        if(pe&&out.length+(p?1:0)<2){const mate=pe.v.spouse?villagers().find(o=>o.v.name===pe.v.spouse):null;if(mate&&mate.v.dna)add(mate.v.dna)}}
      add(p);if(out.length<2&&p===(typeof FAM!=='undefined'&&FAM.dna)){try{const pe=partnerEnt();if(pe&&pe.v.dna)add(pe.v.dna)}catch(_){}}}
    return out.slice(0,2)}
  function peopleOf(d){const e=entByUid(d.uid),v=e&&e.v||{};if(d.cann)return'pale';if(v.native63||d.charlabOriginal)return v.islandBorn115||d.islandBorn115?'keistila':'original';if(d.islandBorn115||v.islandBorn115)return'keistila';
    try{const g=groupOf112(e);if(g==='enslaved'||g==='mainland')return'mainland'}catch(_){}return'settler'}
  function skinOf(d){try{return(Array.isArray(d.skinRGB)?d.skinRGB:skinCol(d)).slice(0,3)}catch(_){return[.7,.55,.42]}}
  /* ---------- the mix ---------- */
  function mix(child,A0,B0,o){tables();o=o||{};const A=human(A0),B=human(B0);const r=rng('lin119:'+(typeof SEED!=='undefined'?SEED:0)+':'+child.uid+':'+[A.uid,B.uid].sort().join(':'));
    const sa=skinOf(A),sb=skinOf(B),sd=Math.hypot(sa[0]-sb[0],sa[1]-sb[1],sa[2]-sb[2]);
    const cross=o.cross!=null?o.cross:(peopleOf(A0)!==peopleOf(B0)||sd>.14);
    const lean=cross?null:(r()<.3?(r()<.5?'a':'b'):null);/* same people: sometimes a child takes after one parent */
    const gpA=grandparents(A),gpB=grandparents(B),gps=gpA.concat(gpB);const tb=[];const noise=s=>(r()+r()-1)*s;
    const groups=new Map();for(const k of KEYS){const g=GROUP.get(k)||('k:'+k);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(k)}
    for(const[g,ks]of groups){const has=ks.some(k=>A[k]!=null||B[k]!=null);if(!has)continue;
      let src1=A,src2=B,t;const heritage=g==='heritage';
      if(gps.length&&!heritage&&r()<TB){const gp=gps[Math.floor(r()*gps.length)];if(ks.some(k=>gp[k]!=null)){(r()<.5?(src1=gp):(src2=gp));tb.push(g)}}
      if(heritage)t=cross?.42+r()*.16:.3+r()*.4;
      else if(cross)t=.35+r()*.3;
      else if(lean)t=lean==='a'?.8+r()*.15:.05+r()*.15;
      else{const m=r();t=m<.35?.88+r()*.12:m<.7?r()*.12:r()}
      for(const k of ks){const av=src1[k]??src2[k]??child[k],bv=src2[k]??src1[k]??child[k];if(av==null||!Number.isFinite(+av)||!Number.isFinite(+bv))continue;child[k]=clamp(av*t+bv*(1-t)+noise(heritage?.015:.035),0,1)}}
    /* heritage weights sum to one */try{const s=(child.ethAf||0)+(child.ethAs||0)+(child.ethEu||0);if(s>0&&child.ethAf!=null){child.ethAf/=s;child.ethAs/=s;child.ethEu/=s}}catch(_){}
    /* skin colour: polygenic, lands between (true middle across peoples) */
    {const t=cross?.42+r()*.16:.3+r()*.4;if(Array.isArray(A.skinRGB)||Array.isArray(B.skinRGB)){child.skinRGB=[0,1,2].map(i=>clamp(sa[i]*t+sb[i]*(1-t)+noise(.012),0,1))}else delete child.skinRGB}
    /* eye colour from one parent (dark a little dominant); rarely a grandparent's */
    {const pe=PALE_EYE(),ok=x=>Number.isInteger(x)&&x>=0&&x!==pe&&x<EYE_COLS.length;const ea=ok(A.eye)?A.eye:(ok(B.eye)?B.eye:child.eye),eb=ok(B.eye)?B.eye:ea;
      const carry=[].concat(A.lin119&&A.lin119.cy&&A.lin119.cy.e||[],B.lin119&&B.lin119.cy&&B.lin119.cy.e||[],gps.map(g=>g.eye)).filter(ok);
      let e;if(carry.length&&r()<TB){e=carry[Math.floor(r()*carry.length)];tb.push('eye')}
      else if(DARK_EYE.has(ea)!==DARK_EYE.has(eb)){const dark=DARK_EYE.has(ea)?ea:eb,light=dark===ea?eb:ea;e=r()<(cross?.6:.65)?dark:light}else e=r()<.5?ea:eb;
      child.eye=e;child._cyE=[ea,eb]}
    /* hair colour from one parent's natural colour (grey, white and dye are not inherited) */
    {const nat=d=>NAT_HAIR(d.hair&&d.hair.col)?d.hair.col:(d.lin119&&NAT_HAIR(d.lin119.nh)?d.lin119.nh:null);let ha=nat(A),hb=nat(B);
      const guess=d=>{const s=skinOf(d);const l=s[0]*.3+s[1]*.59+s[2]*.11;return l<.4?0:l<.55?1:2};if(ha==null)ha=guess(A);if(hb==null)hb=guess(B);
      const carry=[].concat(A.lin119&&A.lin119.cy&&A.lin119.cy.h||[],B.lin119&&B.lin119.cy&&B.lin119.cy.h||[],gps.map(nat)).filter(NAT_HAIR);
      let h;if(carry.length&&r()<TB){h=carry[Math.floor(r()*carry.length)];tb.push('hair')}else{const dk=Math.min(ha,hb)===ha?ha:hb,lt=dk===ha?hb:ha;h=(ha<=6&&hb<=6)?(r()<.58?Math.min(ha,hb):Math.max(ha,hb)):(r()<.6?dk:lt)}
      child.hair=Object.assign({},child.hair||{},{col:h});child._cyH=[ha,hb];
      const curly=d=>d.hair&&d.hair.style==='curly';const nC=(curly(A)?1:0)+(curly(B)?1:0);if(nC&&r()<(nC===2?.8:.45))child.hair.style='curly';else if(!nC&&child.hair.style==='curly')child.hair.style=(child.frame??.5)<.5?'long':'short'}
    /* freckles run in families */
    {const fa=A.freckles||0,fb=B.freckles||0;child.freckles=(fa||fb)&&r()<((fa&&fb)?.75:.5)?clamp(((fa||fb)+(fb||fa))/2*(.7+r()*.4),0,1):(r()<.03?r()*.3:0)}
    child.lin119={v:1,k:o.kind||'mix',src:[Number(A0.uid)||0,Number(B0.uid)||0],x:cross?1:0,tb,nh:child.hair.col,cy:{e:[...new Set(child._cyE)],h:[...new Set(child._cyH)]}};delete child._cyE;delete child._cyH;
    child.parents=[Number(A0.uid)||0,Number(B0.uid)||0];child._v=(Number(child._v)||1)+1;
    if(tb.length)S.stat.throwback+=tb.length;return child}
  /* ---------- v2: wider faces for new random people ---------- */
  function widenKeys(){const out=[];try{for(const r in SCULPT)for(const q of SCULPT[r]){const k=q[0],kd=SC_KIND[k];if(kd==='a'||kd==='h'||k==='browThick'||k==='weather')continue;out.push([k,/Asym/.test(k)?.06:kd==='c'?.16:.18])}}catch(_){}
    try{for(const r in FACE_REGIONS)for(const q of FACE_REGIONS[r]){const k=q[0];if(k==='browThick'||k==='earPoint'||out.some(o=>o[0]===k))continue;out.push([k,.18])}}catch(_){}
    try{for(const r in FACE_NEW)for(const q of FACE_NEW[r]){const k=q[0];if(k==='weather'||out.some(o=>o[0]===k))continue;out.push([k,.17])}}catch(_){}return out}
  let WK=null;function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*v)}
  function widen(d,tag){if(!S.on||!S.widen||!d)return d;WK=WK||widenKeys();const r=rng('lin119w:'+(typeof SEED!=='undefined'?SEED:0)+':'+(tag||d.uid));
    for(const[k,sd]of WK){if(d[k]==null)continue;d[k]=clamp(.5+gauss(r)*sd,.1,.9)}d._v=(Number(d._v)||1)+1;d.lin119w=1;return d}
  /* ---------- v2: authored cast children and their parents ---------- */
  function castParents(){const m={};try{for(const[cid,v]of Object.entries(CAST_DATA112||{}))for(const q of (v&&v.kin)||[]){const role=String(q[1]||'').toLowerCase();if(/^(father|mother)\b/.test(role))(m[cid]||(m[cid]=[])).push({pid:q[0],sex:role.startsWith('father')?'m':'f'})}}catch(_){}
    try{for(const[cid,pid]of Object.entries((CAST111.canon&&CAST111.canon.parents)||{})){const L=m[cid]||(m[cid]=[]);if(!L.some(x=>x.pid===pid))L.push({pid,sex:/mother|elin|wenna/.test(pid)?'f':'m'})}}catch(_){}return m}
  function castName(pid){try{const c=(CAST111.rows||[]).find(q=>q[0]===pid);if(c&&c[1])return c[1]}catch(_){}try{const sp=CAST_SPEC112[pid];if(sp&&sp.name)return sp.name}catch(_){}return null}
  const PAL={orig:{skin:[.4,.26,.17],hair:[0,0,1,6],eye:[0,6,1,0]},castilian:{skin:[.66,.49,.36],hair:[1,2,0,3],eye:[0,1,2,3,1]}};
  function ghostParent(pid,sex){if(S.ghost.has(pid))return S.ghost.get(pid);let d;try{d=castDNA112(pid,sex,null)}catch(_){d=randomDNA(sex)}d=JSON.parse(JSON.stringify(d));delete d.castId;
    let h=2166136261;for(const c of pid){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}d.uid=700000000+((h>>>0)%99999999);const r=rng('lin119g:'+pid);const pal=/^castilian\./.test(pid)?PAL.castilian:PAL.orig;
    let spec=null;try{spec=CAST_SPEC112[pid]&&CAST_SPEC112[pid].dna}catch(_){}
    if(!(spec&&spec.skinRGB))d.skinRGB=pal.skin.map(v=>clamp(v+(r()-.5)*.08,0,1));if(!(spec&&spec.hair))d.hair=Object.assign({},d.hair,{col:pal.hair[Math.floor(r()*pal.hair.length)]});if(!(spec&&spec.eye!=null))d.eye=pal.eye[Math.floor(r()*pal.eye.length)];
    widen(d,'ghost:'+pid);d.lin119={v:1,k:'ghost',pid,name:castName(pid)};S.ghost.set(pid,d);return d}
  function castParentDNA(pid,sex){const name=castName(pid);try{const e=villagers().find(o=>o.v&&(o.v.castId112===pid||name&&o.v.name===name));if(e&&e.v.dna&&!e.v.dna.cann)return e.v.dna}catch(_){}return ghostParent(pid,sex)}
  function castTells(cid){const t=[];let spec=null;try{spec=CAST_SPEC112[cid]||{}}catch(_){spec={}}let raw=null;try{raw=(CAST_JSON112.people||[]).find(p=>p.id===cid)}catch(_){}
    const txt=JSON.stringify([raw&&raw.hybrid,raw&&raw.look,spec.hybrid,spec.look]).toLowerCase();if(/never flush/.test(txt))t.push('noFlush');if(/cool undertone/.test(txt))t.push('cool');if(/grey eyes/.test(txt))t.push('greyEyes');return t}
  function castMix(e,d,cid,L){const auth=JSON.parse(JSON.stringify(d));const other=JSON.parse(JSON.stringify(d));other.uid=-Number(d.uid||1);delete other.lin119;
    const par=L.map(x=>castParentDNA(x.pid,x.sex));const A=par[0],B=par[1]||other;mix(d,A,B,{kind:'castmix'});
    const kept=['name','story','hair style','beard','clothes','signature item'];d.hair=Object.assign({},d.hair,{style:auth.hair&&auth.hair.style});d.beard=auth.beard;d.out=auth.out;d.castId=auth.castId;d.frame=auth.frame;if(auth.sex)d.sex=auth.sex;
    if(auth.hair&&!NAT_HAIR(auth.hair.col)){d.hair.col=auth.hair.col;kept.push('grey/white hair (age)')}
    const tells=castTells(cid);if(tells.includes('noFlush')){d.blush=0;kept.push('never flushes')}if(tells.includes('cool')){d.skinWarm=Math.min(d.skinWarm??.5,.3);kept.push('cool undertone')}if(tells.includes('greyEyes')){d.eye=4;kept.push('grey eyes')}
    d.lin119.cast=cid;d.lin119.par=L.map(x=>x.pid);d.lin119.kept=kept;try{cast111Sync()}catch(_){}/* load Claude B's file first, so it cannot later overwrite the mixed look */try{if(CAST111.fileDna)CAST111.fileDna[cid]=d}catch(_){}return true}
  /* ---------- deciding who to (re)draw ---------- */
  function processEnt(e){if(!e||!e.v||e.dead||e.type!=='villager')return false;let d=e.v.dna;if(!d){try{d=dnaOf(e)}catch(_){return false}}if(!d||d.lin119)return false;
    remember(d);if(e.v.castId112||d.castId){const cid=e.v.castId112||d.castId,L=castParents()[cid];if(L&&L.length&&S.on){castMix(e,d,cid,L);S.stat.castmix=(S.stat.castmix||0)+1;return true}d.lin119={v:1,k:'cast'};S.stat.cast++;return false}
    const par=resolveParents(e);
    S.pendPair.delete(Number(d.uid));
    if(par.length>=2){mix(d,par[0],par[1],{kind:'mix'});S.stat.mix++;S.log.push(e.v.name);if(S.log.length>40)S.log.shift();return true}
    if(par.length===1&&Array.isArray(e.v.parents66)&&e.v.parents66.length){/* one known parent: the child's existing draw stands in for the unknown one */const other=widen(JSON.parse(JSON.stringify(d)),'other:'+d.uid);other.uid=-Number(d.uid||1);mix(d,par[0],other,{kind:'one'});S.stat.one++;return true}
    widen(d);d.lin119={v:1,k:'root',w:1};S.stat.root++;return false}
  function scan(){if(!S.on)return 0;let n=0;try{const todo=[];for(const e of ents)if(e.type==='villager'&&!e.dead&&e.v&&!(e.v.dna&&e.v.dna.lin119))todo.push(e);if(!todo.length)return 0;
    /* people with no known parents first, so a family's founders are drawn before their children are mixed from them */
    const later=[];for(const e of todo){if(!e.v.dna){try{dnaOf(e)}catch(_){}}if(!e.v.dna)continue;if(e.v.castId112||e.v.dna.castId||resolveParents(e).length){later.push(e);continue}processEnt(e)}for(const e of later)if(processEnt(e))n++;
    paleGhosts()}catch(err){try{ERRLOG.push({m:'lin119 '+err.message})}catch(_){}}return n}
  function stampLegacy(){let n=0;const saved=new Set();try{const raw=JSON.stringify(loadSave()||{});const re=/"uid":(\d+)/g;let m;while((m=re.exec(raw)))saved.add(Number(m[1]))}catch(_){}
    S.saved=saved;try{for(const e of ents){if(e.type!=='villager'||!e.v||!e.v.dna||e.v.dna.lin119)continue;e.v.dna.lin119={v:1,k:'legacy'};remember(e.v.dna);n++}}catch(_){}
    try{if(FAM.dna&&!FAM.dna.lin119){FAM.dna.lin119={v:1,k:'legacy'}}}catch(_){}S.stat.legacy+=n;return n}
  function paleGhosts(){try{const L=castParents();const byName=new Map();for(const cid in L)for(const x of L[cid]){const nm=castName(x.pid);if(nm)byName.set(nm,x)}if(!byName.size)return;
    for(const e of ents){if(!e.turnedName||e._lin119g||e.dead)continue;const x=byName.get(e.turnedName);if(!x)continue;const g=JSON.parse(JSON.stringify(ghostParent(x.pid,x.sex)));g.uid=(e.cdna&&e.cdna.uid)||g.uid;g.cann=1;g.skinRGB=mix3(g.skinRGB||skinCol(g),[.82,.81,.77],.72);g.eye=PALE_EYE();g.blush=0;g._v=(Number(g._v)||1)+7;e.cdna=g;e._lin119g=1}}catch(_){}}
  return{faceKeys:()=>(WK=WK||widenKeys()).map(q=>q[0]),S,mix,scan,widen,ghostParent,castParents,castMix,paleGhosts,processEnt,stampLegacy,resolveParents,human,peopleOf,dnaByUid,grandparents,rng};
})();
/* a person restored later in a loaded game (journeys, carried people) keeps the look the save gave them */
try{HH.on('tick:after',function(dt){const S=LIN119.S;S.acc+=dt||0;if(S.acc<.4)return;S.acc=0;try{if(S.saved&&S.saved.size){for(const e of ents){if(e.type!=='villager'||!e.v||!e.v.dna||e.v.dna.lin119)continue;if(S.saved.has(Number(e.v.dna.uid))){e.v.dna.lin119={v:1,k:'legacy'};S.stat.legacy++}}}}catch(_){}try{if(typeof CAST111!=='undefined'&&CAST111.fileDna&&CAST111.file&&CAST111.file.state==='loaded')for(const e of ents){const d=e.v&&e.v.dna;if(d&&d.lin119&&d.lin119.k==='castmix'&&d.lin119.cast&&CAST111.fileDna[d.lin119.cast]!==d)CAST111.fileDna[d.lin119.cast]=d}}catch(_){}LIN119.scan()},{id:'lineage119/tick',owner:'sol',order:119301});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
try{HH.on('extLoad:after',function(d){if(!d)return;try{LIN119.stampLegacy()}catch(_){}},{id:'lineage119/load',owner:'sol',order:119302});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
/* the player's own babies: the exact pair (a pregnancy's other parent may be a visitor, a stews worker or a Pale bond) */
try{HH.on('birth:before',function(){try{LIN119.scan();const q=FAM.pregnancy64;let pair=null;if(q&&q.dna&&q.otherDNA&&q.otherDNA.uid!=null)pair=[LIN119.dnaByUid(q.dna.uid)||q.dna,LIN119.dnaByUid(q.otherDNA.uid)||q.otherDNA];else{const pe=partnerEnt();if(pe)pair=[playerDNA(),dnaOf(pe)]}LIN119.S._birthPair=pair}catch(_){LIN119.S._birthPair=null}},{id:'lineage119/birthBefore',owner:'sol',order:119303,stage:'birth#codex1184'});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
try{HH.on('birth:after',function(k){const S=LIN119.S;try{if(k&&k.v&&k.v.dna){if(S._birthPair){k.v.dna.lin119=null;delete k.v.dna.lin119;S.pendPair.set(Number(k.v.dna.uid),S._birthPair)}LIN119.processEnt(k)}}catch(_){}S._birthPair=null},{id:'lineage119/birthAfter',owner:'sol',order:119304,stage:'birth#codex1184'});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
/* NPC births: the pending pregnancy carries both parents' looks */
try{HH.on('townBirths64:before',function(){try{LIN119.scan();for(const p of villagers()){const q=p.v.pendingBirth64;if(!q||q.due>dayCount||!q.dna||!q.otherDNA)continue;const ids=(q.parents66||[]).map(x=>x&&Number(x.id)).filter(Boolean);if(ids.length>=2)LIN119.S.pendIds.set(ids.sort((a,b)=>a-b).join('|'),[LIN119.dnaByUid(q.dna.uid)||q.dna,LIN119.dnaByUid(q.otherDNA.uid)||q.otherDNA])}}catch(_){}},{id:'lineage119/townBefore',owner:'sol',order:119305,stage:'townBirths64#communities1189'});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
try{HH.on('townBirths64:after',function(){try{LIN119.scan()}catch(_){}LIN119.S.pendIds.clear()},{id:'lineage119/townAfter',owner:'sol',order:119306,stage:'townBirths64#communities1189'});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
/* the heir: make sure the child is drawn from their parents before they become the player (portrait and model follow playerDNA) */
try{HH.on('switchTo:before',function(e){try{LIN119.scan();if(e)LIN119.processEnt(e)}catch(_){}},{id:'lineage119/heir',owner:'sol',order:119307});}catch(err){try{ERRLOG.push({m:"lin119 hook "+err.message})}catch(_){}}
try{if(QA102)window.LINEAGE_119=LIN119}catch(_){}
/* ===================== [LINEAGE v119.3] sol END ===================== */
/* ===================== [CUSTOMIZE v119.3] BEGIN · sol ===================== */
/* [CUSTOMIZE v119.3] sol: a simpler character creator that keeps all of its depth (Jessie, 29 Nov: "simplify the character
   customization, without erasing too much of the depth"), and Make me from a photo, fully automatic.
   - Quick (the new first tab): Make me from a photo, People, Starting look (3 per people), Body, Skin, Face shape, Hair, Hair
     colour, Eyes, Facial hair, Randomize, Name, and Fine-tune. Outfits and Style stay as their own tabs.
   - Fine-tune: every one of the old tabs and sliders, unchanged, collapsed until you open it, grouped Face / Colour / Body / Tools.
   - Same DNA, same fields: saves, lineage (randomDNA, inheritDNA, dna.lin119) and the heir all read it as before. Nothing new is saved.
   - Fixed on the way: the Skin tone slider did nothing once a person had a photo or people colour (skinRGB); moving it now takes over.
   - Keyboard: arrows, Enter, [ ] tabs, F fine-tune, P photo, R randomize, Ctrl+Z, Ctrl+Enter done, Esc twice to leave. Pad: L3 fine-tune.
   Hooks only (HH.host + HH.on), no wrapper chains. Owner: sol. */
/* ---- auto scan core (pure: canvas in, points out). Used by the [CUSTOMIZE v119.3] block and by the tests. ---- */
const AS1193={ready:null,err:null};
/* black phone bars, letterboxing: crop rows/cols that are near-black and flat */
function as1193Trim(cv){const g=cv.getContext('2d',{willReadFrequently:true});const W=cv.width,H=cv.height;const D=g.getImageData(0,0,W,H).data;
  const rowDark=y=>{let s=0,s2=0;for(let x=0;x<W;x+=2){const i=(y*W+x)*4;const v=(D[i]+D[i+1]+D[i+2])/3;s+=v;s2+=v*v}const n=Math.ceil(W/2),m=s/n;return m<14&&s2/n-m*m<40};
  const colDark=x=>{let s=0,s2=0;for(let y=0;y<H;y+=2){const i=(y*W+x)*4;const v=(D[i]+D[i+1]+D[i+2])/3;s+=v;s2+=v*v}const n=Math.ceil(H/2),m=s/n;return m<14&&s2/n-m*m<40};
  let t=0,b=H-1,l=0,r=W-1;while(t<H*.4&&rowDark(t))t++;while(b>H*.6&&rowDark(b))b--;while(l<W*.4&&colDark(l))l++;while(r>W*.6&&colDark(r))r--;
  if(t<3&&H-1-b<3&&l<3&&W-1-r<3)return{cv,box:[0,0,W,H]};const w=r-l+1,h=b-t+1;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,l,t,w,h,0,0,w,h);return{cv:c,box:[l,t,w,h]}}
function as1193B64(b64){const s=atob(b64);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
/* load face-api (MIT) and its weights from local files by <script> (no fetch, no network); only when a photo is chosen */
function as1193Load(base){if(AS1193.ready)return AS1193.ready;base=base||'vendor/';
  const add=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=base+src;s.async=true;s.onload=res;s.onerror=()=>rej(Error('missing '+src));document.head.appendChild(s)});
  AS1193.ready=(window.faceapi?Promise.resolve():add('face-api.min.js')).then(()=>window.FACEW1193?0:add('face-weights.js')).then(async()=>{const fa=window.faceapi,W=window.FACEW1193;
    const map=o=>fa.tf.io.decodeWeights(as1193B64(o.b64),o.spec);
    await fa.nets.tinyFaceDetector.loadFromWeightMap(map(W.det));const ln=W.lmkName==='face_landmark_68_tiny_model'?fa.nets.faceLandmark68TinyNet:fa.nets.faceLandmark68Net;await ln.loadFromWeightMap(map(W.lmk));AS1193.lnet=ln;W.det.b64=W.lmk.b64='';return fa})
   .catch(e=>{AS1193.err=String(e&&e.message||e);AS1193.ready=null;throw e});return AS1193.ready}
/* 68 points on a front photo: detector box, landmarks, then a second pass on a box made from the first landmarks */
async function as1193Front(cv){const fa=await as1193Load();const T=as1193Trim(cv);const c=T.cv;let det=null;
  for(const sz of[416,608,320,224]){const r=await fa.detectAllFaces(c,new fa.TinyFaceDetectorOptions({inputSize:sz,scoreThreshold:.25}));if(r&&r.length){det=r.sort((a,b)=>b.box.area-a.box.area)[0];break}}
  let box=det?det.box:null;if(!box){const s=Math.min(c.width,c.height)*.62;box={x:(c.width-s)/2,y:(c.height-s)*.42,width:s,height:s}}
  const run=async bx=>{const x=Math.max(0,bx.x),y=Math.max(0,bx.y),w=Math.min(c.width-x,bx.width),h=Math.min(c.height-y,bx.height);const cc=document.createElement('canvas');cc.width=Math.round(w);cc.height=Math.round(h);cc.getContext('2d').drawImage(c,x,y,w,h,0,0,cc.width,cc.height);
    const L=await AS1193.lnet.detectLandmarks(cc);return L.positions.map(p=>[p.x*w/cc.width+x,p.y*h/cc.height+y])};
  let P=await run(box);
  for(let it=0;it<2;it++){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
    const s=Math.max(x1-x0,(y1-y0)*1.12)*1.22,cx=(x0+x1)/2,cy=(y0+y1)/2-(y1-y0)*.06;P=await run({x:cx-s/2,y:cy-s/2,width:s,height:s})}
  const off=p=>[p[0]+T.box[0],p[1]+T.box[1]];return{pts:P.map(off),score:det?det.score:0,detected:!!det,trim:T.box}}
/* pupils: the darkest blob inside each eye outline (iris), not just the outline centre */
function as1193Pupil(cv,poly){const g=cv.getContext('2d',{willReadFrequently:true});let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of poly){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,cy=poly.reduce((a,p)=>a+p[1],0)/poly.length;const X=Math.floor(x0),Y=Math.floor(y0),W=Math.max(2,Math.ceil(x1-x0)),H=Math.max(2,Math.ceil(y1-y0));
  let D;try{D=g.getImageData(X,Y,W,H).data}catch(_){return[cx,cy]}const inP=(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const v=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inP(X+x+.5,Y+y+.5)){const i=(y*W+x)*4;v.push([(D[i]*.3+D[i+1]*.59+D[i+2]*.11),X+x+.5,Y+y+.5])}
  if(v.length<6)return[cx,cy];v.sort((a,b)=>a[0]-b[0]);const k=Math.max(3,Math.round(v.length*.3));let sx=0,sy=0;for(let i=0;i<k;i++){sx+=v[i][1];sy+=v[i][2]}
  const px=sx/k,py=sy/k;return[cx*.35+px*.65,cy*.5+py*.5]}
/* the scan's front points from the 68 (iBUG order; photo left = the person's right = 'R') */
function as1193FrontPts(cv,P){const m=(...i)=>[i.reduce((a,j)=>a+P[j][0],0)/i.length,i.reduce((a,j)=>a+P[j][1],0)/i.length];const out={
  pupilR:as1193Pupil(cv,[36,37,38,39,40,41].map(i=>P[i])),pupilL:as1193Pupil(cv,[42,43,44,45,46,47].map(i=>P[i])),
  eyeInR:P[39],eyeOutR:P[36],lidTopR:m(37,38),lidBotR:m(40,41),eyeInL:P[42],eyeOutL:P[45],lidTopL:m(43,44),lidBotL:m(46,47),
  browInR:P[21],browPeakR:P[19],browOutR:P[17],browInL:P[22],browPeakL:P[24],browOutL:P[26],
  tip:P[30],alaR:[P[31][0]-(P[33][0]-P[31][0])*.18,P[31][1]-(P[31][1]-P[30][1])*.35],alaL:[P[35][0]+(P[35][0]-P[33][0])*.18,P[35][1]-(P[35][1]-P[30][1])*.35],subnasale:P[33],
  lipTop:P[51],stomion:m(62,66),lipBot:P[57],mouthR:P[48],mouthL:P[54],menton:P[8],gonionR:m(3,4),gonionL:m(12,13),cheekR:P[1],cheekL:P[15]};
  for(const k in out)out[k]=[+out[k][0],+out[k][1]];return out}
/* the side photo: find the face (the detector also finds profiles), tell which way the nose points from the
   landmarks, then trace the outline of the face as the strongest continuous edge on that side (dynamic programming,
   so mottled backgrounds and hair do not break it), and read the profile points off its bumps and dips */
async function as1193Side(cv0){const fa=await as1193Load();const T=as1193Trim(cv0);const src=T.cv;const k=Math.min(1,640/Math.max(src.width,src.height));const W=Math.max(8,Math.round(src.width*k)),H=Math.max(8,Math.round(src.height*k));
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,W,H);
  let det=null;for(const sz of[416,320,608]){const r=await fa.detectAllFaces(cv,new fa.TinyFaceDetectorOptions({inputSize:sz,scoreThreshold:.2}));if(r&&r.length){det=r.sort((a,b)=>b.score*b.box.area-a.score*a.box.area)[0];break}}
  if(!det)return null;const B=det.box;
  const cc=document.createElement('canvas');const bx=Math.max(0,B.x),by=Math.max(0,B.y),bw=Math.min(W-bx,B.width),bh=Math.min(H-by,B.height);cc.width=Math.round(bw);cc.height=Math.round(bh);cc.getContext('2d').drawImage(cv,bx,by,bw,bh,0,0,cc.width,cc.height);
  const LM=(await AS1193.lnet.detectLandmarks(cc)).positions.map(p=>[p.x*bw/cc.width+bx,p.y*bh/cc.height+by]);
  const jawX=LM.slice(0,17).reduce((a,p)=>a+p[0],0)/17;const left=(typeof as1193Dir==='function'?as1193Dir(cv,B,LM[30][0]<jawX):LM[30][0]<jawX);/* [119.4 claudeA on CUSTOMIZE] the hair is behind the face */const dir=left?1:-1;
  const D=g.getImageData(0,0,W,H).data;const S=new Float32Array(W*H*3);/* 3x3 blur */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++){let s=0,n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=x+i,yy=y+j;if(xx<0||yy<0||xx>=W||yy>=H)continue;s+=D[(yy*W+xx)*4+c];n++}S[(y*W+x)*3+c]=s/n}
  const y0=Math.max(1,Math.round(B.y-.45*B.height)),y1=Math.min(H-2,Math.round(B.y+1.25*B.height));const xa=left?Math.round(B.x-.45*B.width):Math.round(B.x+.45*B.width),xb=left?Math.round(B.x+.55*B.width):Math.round(B.x+1.45*B.width);
  const X0=Math.max(4,Math.min(xa,xb)),X1=Math.min(W-5,Math.max(xa,xb));const NW=X1-X0+1,NR=y1-y0+1;if(NW<8||NR<8)return null;
  const E=new Float32Array(NR*NW);let emax=1e-6;for(let r=0;r<NR;r++){const y=y0+r;for(let i=0;i<NW;i++){const x=X0+i;let a=[0,0,0],b=[0,0,0];for(let d=1;d<=3;d++)for(let c=0;c<3;c++){a[c]+=S[(y*W+x-d)*3+c];b[c]+=S[(y*W+x+d)*3+c]}
      const e=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/3;E[r*NW+i]=e;if(e>emax)emax=e}}
  /* outermost bias: a small reward for being further out toward the nose side, so the face edge beats inner edges (eyes, mouth) */
  const lam=emax*.06,out=emax*.05/NW;const C=new Float32Array(NR*NW),Pv=new Int16Array(NR*NW);const sideBonus=i=>(left?NW-1-i:i)*out*0+((left?(NW-1-i):i)/NW)*0+(left?(NW-i):i)*out;
  for(let i=0;i<NW;i++)C[i]=-E[i]-sideBonus(i);
  for(let r=1;r<NR;r++)for(let i=0;i<NW;i++){let best=1e18,bj=i;for(let d=-3;d<=3;d++){const j=i+d;if(j<0||j>=NW)continue;const v=C[(r-1)*NW+j]+lam*Math.abs(d)*(Math.abs(d)>1?1.6:1);if(v<best){best=v;bj=j}}C[r*NW+i]=best-E[r*NW+i]-sideBonus(i);Pv[r*NW+i]=bj}
  let bi=0,bv=1e18;for(let i=0;i<NW;i++)if(C[(NR-1)*NW+i]<bv){bv=C[(NR-1)*NW+i];bi=i}const path=new Float32Array(NR);for(let r=NR-1;r>=0;r--){path[r]=X0+bi;bi=Pv[r*NW+bi]}
  /* profile as "how far forward": f(y) larger = further toward the nose */
  const f=new Float32Array(NR);for(let r=0;r<NR;r++){let s=0,n=0;for(let j=Math.max(0,r-1);j<=Math.min(NR-1,r+1);j++){s+=path[j];n++}f[r]=dir<0?s/n:-s/n}
  const R=y=>Math.max(0,Math.min(NR-1,Math.round(y-y0)));const bh2=B.height;
  const ext=(a,b,mx)=>{a=R(a);b=R(b);if(b<a)[a,b]=[b,a];let br=a,bv=mx?-1e9:1e9;for(let r=a;r<=b;r++){const v=f[r];if(mx?v>bv:v<bv){bv=v;br=r}}return br+y0};
  const tip=ext(Math.max(B.y+.3*bh2,LM[30][1]-.18*bh2),Math.min(B.y+.78*bh2,LM[30][1]+.15*bh2),true);
  /* the deepest point between two bumps (a dip under the straight line from one to the other), and the corner where the chin turns under */
  const cav=(ya,yb,sg)=>{const ra=R(ya),rb=R(yb);if(rb-ra<2)return Math.round((ya+yb)/2);let br=ra+1,bv=-1e9;for(let r=ra+1;r<rb;r++){const ch=f[ra]+(f[rb]-f[ra])*(r-ra)/(rb-ra);const v=sg*(ch-f[r]);if(v>bv){bv=v;br=r}}return br+y0};
  /* bumps are looked for near where an average profile has them (in face-box heights from the nose tip), so a moustache or beard
     that hides the lips cannot pull the search onto the nose or the neck */
  const near=(t,w)=>ext(tip+(t-w)*bh2,tip+(t+w)*bh2,true);
  const glab=near(-.4,.12),nasion=cav(glab,tip,1);
  const lipU=near(.16,.05),subn=cav(tip,lipU,1),lipL=near(.28,.05),stom=cav(lipU,lipL,1),pog=near(.43,.08),sulc=cav(lipL,pog,1);
  const neck=ext(pog+.08*bh2,pog+.45*bh2,false),men=cav(pog,neck,-1);
  const s=1/k,o=T.box;const pt=y=>[path[R(y)]*s+o[0],y*s+o[1]];
  const outP={tip:pt(tip),nasion:pt(nasion),glabella:pt(glab),subnasale:pt(subn),lipUpF:pt(lipU),stomion:pt(stom),lipLoF:pt(lipL),pogonion:pt(pog),menton:pt(men)};
  outP.earFront=[outP.tip[0]+dir*.78*bh2*s,outP.nasion[1]+.18*bh2*s];
  return{pts:outP,view:left?'left':'right',box:[B.x*s+o[0],B.y*s+o[1],B.width*s,B.height*s],lm:LM.map(p=>[p[0]*s+o[0],p[1]*s+o[1]]),score:det.score,outline:Array.from(path).map((x,r)=>[x*s+o[0],(r+y0)*s+o[1]])}}

/* ---------- 3b. Reading the looks from the front photo (pure: no game state; K = {SKIN_RAMP,EYE_COLS,HAIR_COLS}) ----------
   Hair is segmented, not guessed from fixed spots: the photo around the head is shrunk to a grid (~24 cells per eye spacing) and
   every cell is given to the nearest colour model: skin (cheeks), background (the photo's side edges), clothes (below the chin)
   or hair (seeded above the brows and at the temples, only where it is neither skin nor background). Hair then has to be one
   piece joined to those seeds, so a dark wall or coat that merely matches the hair colour does not count. */
const AS1193L={};
function as1193Lum(c){return c[0]*.3+c[1]*.59+c[2]*.11}
function as1193D(a,b){const la=as1193Lum(a),lb=as1193Lum(b);return Math.hypot((la-lb)*1.2,(a[0]-la-(b[0]-lb))*2.2,(a[2]-la-(b[2]-lb))*2.2)}
function as1193Med(a){if(!a.length)return null;return[0,1,2].map(i=>{const s=a.map(c=>c[i]).sort((p,q)=>p-q);return s[s.length>>1]})}
function as1193KM(px,k,it){if(px.length<k)return px.slice();let C=[];for(let i=0;i<k;i++)C.push(px[Math.floor((i+.5)*px.length/k)]);const s=[...px].sort((a,b)=>as1193Lum(a)-as1193Lum(b));C=C.map((_,i)=>s[Math.floor((i+.5)*s.length/k)]);
  for(let t=0;t<(it||8);t++){const S=C.map(()=>[0,0,0,0]);for(const p of px){let bi=0,bd=9;C.forEach((c,i)=>{const d=as1193D(p,c);if(d<bd){bd=d;bi=i}});const q=S[bi];q[0]+=p[0];q[1]+=p[1];q[2]+=p[2];q[3]++}C=S.map((q,i)=>q[3]?[q[0]/q[3],q[1]/q[3],q[2]/q[3]]:C[i])}return C}
function as1193InPoly(poly){return(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}}
function as1193Px(cv,x,y,r,keep){const g=cv.getContext('2d',{willReadFrequently:true});const X=Math.max(0,Math.floor(x-r)),Y=Math.max(0,Math.floor(y-r)),W=Math.min(cv.width-X,Math.ceil(2*r)),H=Math.min(cv.height-Y,Math.ceil(2*r));if(W<1||H<1)return[];
  const D=g.getImageData(X,Y,W,H).data;const o=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const px=X+i+.5,py=Y+j+.5;if((px-x)**2+(py-y)**2>r*r)continue;if(keep&&!keep(px,py))continue;const k=(j*W+i)*4;o.push([D[k]/255,D[k+1]/255,D[k+2]/255])}return o}
/* light from the whites of the eyes */
function as1193Light(cv,P){const sc=[];for(const I of[[36,37,38,39,40,41],[42,43,44,45,46,47]]){const poly=I.map(i=>P[i]);const cx=poly.reduce((a,p)=>a+p[0],0)/6,cy=poly.reduce((a,p)=>a+p[1],0)/6;const r=Math.hypot(P[I[3]][0]-P[I[0]][0],P[I[3]][1]-P[I[0]][1])*.6;
    const px=as1193Px(cv,cx,cy,r,as1193InPoly(poly));px.sort((a,b)=>as1193Lum(b)-as1193Lum(a));sc.push(...px.slice(0,Math.max(2,Math.round(px.length*.22))).filter(c=>Math.max(...c)-Math.min(...c)<.22))}
  if(sc.length<6)return{g:[1,1,1],k:1,ok:false};const m=as1193Med(sc);const L=as1193Lum(m);const mean=(m[0]+m[1]+m[2])/3;const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  return{g:m.map(v=>cl(mean/Math.max(.02,v),.8,1.25)),k:cl(.7/Math.max(.05,L),.95,1.8),ok:true,sclera:m}}
function as1193Look(cv,P,K){const cl=(v,a,b)=>Math.max(a,Math.min(b,v));const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);const R={notes:[]};
  const ipd=dist(P[36],P[45])*.62,browY=(P[19][1]+P[24][1])/2,midX=(P[27][0]+P[8][0])/2,chinY=P[8][1];
  /* background: the photo's own side edges and top, at head height */
  const bgPx=[];const g2=cv.getContext('2d',{willReadFrequently:true});const ew=Math.max(2,Math.round(cv.width*.035));
  for(const x of[0,cv.width-ew]){const h=Math.max(1,Math.round(Math.min(cv.height,chinY)));const d=g2.getImageData(x,0,ew,h).data;for(let k=0;k<d.length;k+=4*7)bgPx.push([d[k]/255,d[k+1]/255,d[k+2]/255])}
  {const d=g2.getImageData(0,0,cv.width,Math.max(1,Math.round(cv.height*.03))).data;for(let k=0;k<d.length;k+=4*11)bgPx.push([d[k]/255,d[k+1]/255,d[k+2]/255])}
  const BG=as1193KM(bgPx,3);
  const Lt=as1193Light(cv,P);/* backlit (a window behind): the face is far darker than the edges of the photo, so allow a bigger lift, still set by the whites of the eyes */
  {const bgL=as1193Lum(as1193Med(bgPx)||[.5,.5,.5]),fL=as1193Lum(as1193Med(as1193Px(cv,P[29][0],P[29][1],ipd*.25))||[.5,.5,.5]);Lt.backlit=bgL>1.6*fL&&bgL>.6;if(Lt.ok&&Lt.backlit)Lt.k=cl(.7/Math.max(.05,as1193Lum(Lt.sclera)),.95,3)}
  const fix=c=>c.map((v,i)=>cl(v*Lt.g[i]*Lt.k,0,1));R.light=Lt;
  /* skin: both cheeks and the nose bridge; highlights and shadows left out */
  const sp=[[(P[41][0]+P[48][0])/2-ipd*.08,(P[41][1]*.45+P[48][1]*.55)],[(P[46][0]+P[54][0])/2+ipd*.08,(P[46][1]*.45+P[54][1]*.55)],[P[28][0],P[28][1]]];
  let sk=[];for(const p of sp)sk=sk.concat(as1193Px(cv,p[0],p[1],ipd*.13));sk.sort((a,b)=>as1193Lum(a)-as1193Lum(b));sk=sk.slice(Math.round(sk.length*.15),Math.round(sk.length*.85));
  const skRaw=as1193Med(sk)||[.6,.45,.35];R.mono=sk.length>10&&sk.reduce((a,c)=>a+Math.max(...c)-Math.min(...c),0)/sk.length<.035;
  if(!R.mono&&sk.length>10){let s=fix(skRaw);const top=as1193Lum(K.SKIN_RAMP[0])*1.03;if(as1193Lum(s)>top)s=s.map(v=>v*top/as1193Lum(s));R.skinRGB=s.map(v=>+v.toFixed(3));
    let bi=0,bd=9;K.SKIN_RAMP.forEach((c,i)=>{const e=(c[0]-s[0])**2+(c[1]-s[1])**2+(c[2]-s[2])**2;if(e<bd){bd=e;bi=i}});R.skinIdx=bi;if(Lt.ok&&Lt.k>1.15)R.notes.push(Lt.backlit?'The photo was backlit, so the face colours were brightened to match the whites of your eyes.':'The photo was dark, so the colours were brightened to match the whites of your eyes.')}
  /* eyes: the iris ring around each pupil */
  let ir=[];for(const I of[[36,37,38,39,40,41],[42,43,44,45,46,47]]){const poly=I.map(i=>P[i]);const pu=as1193Pupil(cv,poly);const r=dist(P[I[3]],P[I[0]])*.2;const px=as1193Px(cv,pu[0],pu[1],r,as1193InPoly(poly));px.sort((a,b)=>as1193Lum(a)-as1193Lum(b));ir=ir.concat(px.slice(Math.round(px.length*.2),Math.round(px.length*.7)))}
  if(ir.length>6&&!R.mono){const c=fix(as1193Med(ir));let bi=0,bd=9;K.EYE_COLS.slice(0,6).forEach((e,i)=>{const L1=as1193Lum(e),L2=as1193Lum(c);const dd=(L1-L2)**2*2+((e[0]-L1)-(c[0]-L2))**2+((e[1]-L1)-(c[1]-L2))**2+((e[2]-L1)-(c[2]-L2))**2;if(dd<bd){bd=dd;bi=i}});R.eye=bi}
  /* ---- the grid ---- */
  let fx0=1e9,fx1=-1e9;for(let i=0;i<17;i++){fx0=Math.min(fx0,P[i][0]);fx1=Math.max(fx1,P[i][0])}
  const st=Math.max(1,ipd/24),X0=Math.max(0,fx0-2.4*ipd),X1=Math.min(cv.width,fx1+2.4*ipd),Y0=Math.max(0,browY-2.8*ipd),Y1=Math.min(cv.height,chinY+3.4*ipd);
  const gw=Math.max(4,Math.round((X1-X0)/st)),gh=Math.max(4,Math.round((Y1-Y0)/st));const sc=document.createElement('canvas');sc.width=gw;sc.height=gh;const sg=sc.getContext('2d',{willReadFrequently:true});sg.imageSmoothingEnabled=true;sg.imageSmoothingQuality='high';
  sg.drawImage(cv,X0,Y0,X1-X0,Y1-Y0,0,0,gw,gh);const GD=sg.getImageData(0,0,gw,gh).data;const cell=(i,j)=>{const k=(j*gw+i)*4;return[GD[k]/255,GD[k+1]/255,GD[k+2]/255]};
  const toX=i=>X0+(i+.5)*(X1-X0)/gw,toY=j=>Y0+(j+.5)*(Y1-Y0)/gh,toI=x=>Math.round((x-X0)/(X1-X0)*gw-.5),toJ=y=>Math.round((y-Y0)/(Y1-Y0)*gh-.5);
  const face=as1193InPoly([...P.slice(0,17),[P[16][0],browY-.55*ipd],[P[26][0],browY-.75*ipd],[midX,browY-.85*ipd],[P[17][0],browY-.75*ipd],[P[0][0],browY-.55*ipd]]);

  /* clothes: the chest below the chin */
  const clPx=[];for(let j=toJ(chinY+1.5*ipd);j<gh;j++)for(let i=toI(midX-1.1*ipd);i<=toI(midX+1.1*ipd);i++)if(i>=0&&i<gw&&j>=0)clPx.push(cell(i,j));const CL=clPx.length>6?as1193KM(clPx,2):[];
  const SK=[skRaw,as1193Med(sk.slice(0,Math.max(1,sk.length>>2)))||skRaw];
  /* forehead skin too (unless covered) */
  const fh=as1193Px(cv,midX,browY-.35*ipd,ipd*.12);const fhM=as1193Med(fh);if(fhM&&as1193D(fhM,skRaw)<.12)SK.push(fhM);
  const nearest=(c,L)=>{let d=9;for(const q of L)d=Math.min(d,as1193D(c,q));return d};
  /* hair seeds: top of the head and the temples, where it is clearly not skin and not background */
  const seeds=[],seedPx=[];const seedOK=c=>nearest(c,SK)>.14&&nearest(c,BG)>.12;
  /* top: walk up each middle column from the forehead; past the hairline take at most ~.5 ipd of hair, so the wall above the head is never a seed */
  const chr=c=>{const l=as1193Lum(c);return[c[0]-l,c[2]-l,l]};const skC=chr(skRaw);
  /* skin by its hue, allowing for shine and shade on the forehead */
  const isSk=c=>{const q=chr(c);return Math.hypot((q[0]-skC[0])/Math.max(.3,skC[2]/.5),(q[1]-skC[1])/Math.max(.3,skC[2]/.5))<.05&&q[2]>skC[2]*.7&&q[2]<skC[2]*1.5||nearest(c,SK)<.12};
  for(let i=toI(midX-.6*ipd);i<=toI(midX+.6*ipd);i++){if(i<0||i>=gw)continue;let j=toJ(browY-.25*ipd);while(j>0&&isSk(cell(i,j))&&toY(j)>browY-1.7*ipd)j--;
    j-=Math.max(1,Math.round(.07*ipd/st));/* past the soft hairline edge */const col=[];
    for(let n=0;j>=0&&n<Math.max(3,Math.round(.6*ipd/st));n++,j--){const c=cell(i,j);if(nearest(c,SK)<=.14||isSk(c))break;if(col.length>2&&as1193D(c,as1193Med(col))>.28)break;col.push(c);seeds.push([i,j]);seedPx.push(c)}}
  const topM=as1193Med(seedPx);
  for(const sx of[-1,1])for(let j=toJ(browY-.7*ipd);j<=toJ(browY+.1*ipd);j++)for(let t=0;t<=2;t++){const x=sx<0?P[0][0]-t*st:P[16][0]+t*st;const i=toI(x);if(i<0||j<0||i>=gw||j>=gh)continue;const c=cell(i,j);if(!face(toX(i),toY(j))&&nearest(c,SK)>.14&&(topM&&seedPx.length>=12?as1193D(c,topM)<.25:seedOK(c))){seeds.push([i,j]);seedPx.push(c)}}
  R.seeds=seeds.length;
  /* the scalp: walk up the middle from the forehead while it stays skin */
  let scalp=0;for(let j=toJ(browY-.4*ipd);j>=0;j--){let s=0,n=0;for(let i=toI(midX-.25*ipd);i<=toI(midX+.25*ipd);i++){if(i<0||i>=gw)continue;n++;const c=cell(i,j);if(nearest(c,SK)<.1&&nearest(c,SK)<nearest(c,BG))s++}if(n&&s/n>.6)scalp=(browY-toY(j))/ipd;else break}
  R.scalp=+scalp.toFixed(2);
  const fw0=fx1-fx0,hcY=(browY+chinY)/2-.35*ipd;
  const lab=new Int8Array(gw*gh);/* 0 bg,1 skin,2 hair,3 clothes */
  let HC=[];if(seedPx.length>=8)HC=as1193KM(seedPx,2);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const c=cell(i,j);const ds=nearest(c,SK),db=nearest(c,BG),dc=CL.length?nearest(c,CL):9,dh=HC.length?nearest(c,HC):9;let b=0,bd=db;if(ds<bd){b=1;bd=ds}if(dc<bd*.9){b=3;bd=dc}/* place prior: near the head hair wins close calls, far from it the background does */const ex=(toX(i)-midX)/(fw0/2+.35*ipd),ey=(toY(j)-hcY)/((chinY-browY)/2+1.25*ipd),out=Math.max(0,Math.hypot(ex,ey)-1)*2.2;const pr=cl(1.25-.35*out,.65,1.25);if(dh<bd*pr&&dh<.22){b=2}lab[j*gw+i]=b}
  /* one piece of hair joined to the seeds (4-connected) */
  const hair=new Uint8Array(gw*gh);const q=[];for(const[i,j]of seeds){const k=j*gw+i;if(lab[k]===2&&!hair[k]){hair[k]=1;q.push(k)}}
  while(q.length){const k=q.pop();const i=k%gw,j=(k-i)/gw;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=gw||b>=gh)continue;const kk=b*gw+a;if(!hair[kk]&&lab[kk]===2){const y=toY(b);if(y>chinY+3*ipd)continue;if(face(toX(a),y)&&y>browY-.1*ipd)continue;hair[kk]=1;q.push(kk)}}}
  let nH=0;for(const v of hair)nH+=v;R.hairCells=nH;
  const fr=(x0,x1,y0,y1)=>{let n=0,h=0;for(let j=Math.max(0,toJ(y0));j<=Math.min(gh-1,toJ(y1));j++)for(let i=Math.max(0,toI(x0));i<=Math.min(gw-1,toI(x1));i++){n++;h+=hair[j*gw+i]}return n?h/n:0};
  R.top=+fr(midX-.6*ipd,midX+.6*ipd,browY-1.5*ipd,browY-.8*ipd).toFixed(2);
  R.bangs=+fr(midX-.45*ipd,midX+.45*ipd,browY-.5*ipd,browY-.12*ipd).toFixed(2);
  /* length: the lowest row with hair beside the face, joined downward from the temples */
  let low=browY,gap=0;for(let j=toJ(browY-.3*ipd);j<gh;j++){const y=toY(j);let c=0;for(let i=0;i<gw;i++){const x=toX(i);if(!hair[j*gw+i])continue;const outL=x<Math.min(P[2][0],P[4][0])-.05*ipd&&x>fx0-1.6*ipd,outR=x>Math.max(P[14][0],P[12][0])+.05*ipd&&x<fx1+1.6*ipd;if(outL||outR)c++}
    if(c>=2){low=y;gap=0}else if(++gap>Math.max(2,Math.round(.25*ipd/st)))break}
  R.low=+((low-chinY)/ipd).toFixed(2);/* <~-1.2 short (above the ear lobes), up to ~+.7 chin length, beyond that long */
  let wide=0;{const j=toJ(browY);for(let i=0;i<gw;i++)if(hair[j*gw+i]){const x=toX(i);wide=Math.max(wide,(fx0-x)/ipd,(x-fx1)/ipd)}}R.wide=+wide.toFixed(2);
  /* texture: how well the hair strands line up (structure tensor coherence) at fine scale, and how ragged the outline is */
  {const gx=Math.max(0,Math.floor(X0)),gy=Math.max(0,Math.floor(Y0)),W=Math.min(cv.width-gx,Math.ceil(X1-X0)),H=Math.min(cv.height-gy,Math.ceil(Y1-Y0));const D=g2.getImageData(gx,gy,W,H).data;const Lm=(x,y)=>{const k=(y*W+x)*4;return D[k]*.3+D[k+1]*.59+D[k+2]*.11};
    const s2=Math.max(1,Math.round(ipd/60));let coh=0,wt=0;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){if(!hair[j*gw+i])continue;/* only cells with hair all round, not the outline */if(!(hair[j*gw+i+1]&&hair[j*gw+i-1]&&hair[(j+1)*gw+i]&&hair[(j-1)*gw+i]))continue;
      const cx=Math.round(toX(i))-gx,cy=Math.round(toY(j))-gy,r=Math.max(2,Math.round(st));let a=0,b=0,c=0;for(let y=cy-r;y<=cy+r;y+=s2)for(let x=cx-r;x<=cx+r;x+=s2){if(x<s2||y<s2||x>=W-s2||y>=H-s2)continue;const dx=Lm(x+s2,y)-Lm(x-s2,y),dy=Lm(x,y+s2)-Lm(x,y-s2);a+=dx*dx;b+=dy*dy;c+=dx*dy}
      const tr=a+b;if(tr<1)continue;const l=Math.sqrt((a-b)**2+4*c*c);coh+=l;wt+=tr}
    R.coh=wt?+(coh/wt).toFixed(3):null}
  let per=0;for(let j=1;j<gh-1;j++)for(let i=1;i<gw-1;i++){const k=j*gw+i;if(hair[k]&&(!hair[k+1]||!hair[k-1]||!hair[k+gw]||!hair[k-gw]))per++}R.rag=nH?+(per/Math.sqrt(nH)).toFixed(2):0;
  /* colour: the hair cells, without highlights and the deepest shadow */
  let hp=[];for(let k=0;k<gw*gh;k++)if(hair[k])hp.push(cell(k%gw,(k-k%gw)/gw));hp.sort((a,b)=>as1193Lum(a)-as1193Lum(b));hp=hp.slice(Math.round(hp.length*.08),Math.round(hp.length*.6));/* without the shine */
  R.bald=!R.mono&&nH<20&&scalp>=1.15&&R.top<.1;/* never from a black-and-white photo: grey hair and skin look alike there */
  if(!R.bald&&hp.length<12){/* light hair close to the background: read the band just above the hairline that is not skin */const a=as1193Px(cv,midX,browY-1.15*ipd,ipd*.3).filter(c=>nearest(c,SK)>.1);if(a.length>20)hp=a;R.notes.push('The hair was hard to tell from the background; check the hair below.')}
  if(hp.length>=12&&!R.mono){const c=fix(as1193Med(hp));const L=as1193Lum(c),sat=Math.max(...c)-Math.min(...c);R.hairRGB=c.map(v=>+v.toFixed(3));let bi=0,bd=9;K.HAIR_COLS.forEach((h,i)=>{if(i===11)return;const grey=i===9||i===10;const sSk=R.skinRGB?Math.max(...R.skinRGB)-Math.min(...R.skinRGB):.3,gry=L>.33&&(sat<.12||sat<sSk*.5);if(grey&&!gry)return;if(!grey&&gry&&L>.45)return;const e=(h[0]-c[0])**2+(h[1]-c[1])**2+(h[2]-c[2])**2;if(e<bd){bd=e;bi=i}});R.hairCol=bi}
  /* stubble or beard: the chin and the upper lip against the cheeks (corrected light); a dark beard also loses the skin's red */
  const Lc=as1193Lum(skRaw);const chin=as1193Med(as1193Px(cv,P[8][0],(P[57][1]+P[8][1])/2,ipd*.16))||skRaw,lip=as1193Med(as1193Px(cv,(P[33][0]+P[51][0])/2,(P[33][1]+P[51][1])/2,ipd*.07))||skRaw,jawS=as1193Med([...as1193Px(cv,P[5][0]+ipd*.1,P[5][1],ipd*.1),...as1193Px(cv,P[11][0]-ipd*.1,P[11][1],ipd*.1)])||skRaw;
  const rc=as1193Lum(chin)/Math.max(.02,Lc),rl=as1193Lum(lip)/Math.max(.02,Lc),rj=as1193Lum(jawS)/Math.max(.02,Lc);const red=c=>(c[0]-c[2])/Math.max(.02,as1193Lum(c));const dr=red(skRaw)-(red(chin)+red(lip))/2;
  let beard='none';if(rc<.55&&rl<.6)beard=rj<.75?'full':'short';else if(rc<.66&&rl<.7)beard='short';else if(rl<.62&&rc>.8&&(R.mono||dr>.02))beard='mustache';else if(rc<.84&&rl<.84&&dr>.04)beard='stubble';
  R.beard=beard;R.beardM={chin:+rc.toFixed(2),lip:+rl.toFixed(2),jaw:+rj.toFixed(2),dRed:+dr.toFixed(3)};
  /* face shape cues for the body frame (masculine/feminine presentation); a beard counts strongly */
  const fw=dist(P[1],P[15]);const f={browEye:((P[37][1]+P[38][1]+P[43][1]+P[44][1])/4-(P[19][1]+P[24][1])/2)/ipd,jaw:dist(P[4],P[12])/fw,lip:(P[57][1]-P[51][1])/ipd,chin:(P[8][1]-P[57][1])/ipd,nose:dist(P[31],P[35])/ipd,faceL:(P[8][1]-P[27][1])/fw};
  {const lipPx=as1193Px(cv,(P[48][0]+P[54][0])/2,(P[51][1]+P[57][1])/2,dist(P[48],P[54])*.5,as1193InPoly([48,49,50,51,52,53,54,55,56,57,58,59].map(i=>P[i])));const lp2=lipPx.filter(c=>Math.max(...c)-Math.min(...c)>.1&&as1193Lum(c)<as1193Lum(skRaw)*1.08);const lm=as1193Med(lp2.length>8?lp2:lipPx)||skRaw;f.lipRed=red(lm)-red(skRaw);
   const bw=[];for(const I of[[18,19,20],[23,24,25]])for(const i of I)bw.push(...as1193Px(cv,P[i][0],P[i][1]+ipd*.03,ipd*.05));bw.sort((a,b)=>as1193Lum(a)-as1193Lum(b));const bm=as1193Med(bw.slice(0,Math.max(1,bw.length>>1)))||skRaw;f.brow=as1193Lum(bm)/Math.max(.02,Lc);
   const sd=a=>{if(a.length<4)return 0;const l=a.map(as1193Lum),m=l.reduce((x,y)=>x+y,0)/l.length;return Math.sqrt(l.reduce((x,y)=>x+(y-m)**2,0)/l.length)};const cheek=as1193Px(cv,sp[0][0],sp[0][1],ipd*.12),chinP=as1193Px(cv,P[8][0],(P[57][1]+P[8][1])/2,ipd*.12);f.rough=sd(chinP)/Math.max(.005,sd(cheek));f.dRed=dr}
  R.shape=Object.fromEntries(Object.entries(f).map(([k,v])=>[k,+v.toFixed(3)]));
  {const L=R.low,sx=6*f.lipRed-8*f.dRed+(L>-.6?.7:L<-1?-.6:0)+(R.beard!=='none'?-3:0);R.sexScore=+sx.toFixed(2);R.fem=sx>.3?1:sx<-.3?0:null}
  /* the game hair style */
  {const len=R.bald?'bald':R.low<-.9?'short':R.low>1.2?'long':'medium',curly=R.wide>1.6||(R.wide>1.2&&(R.coh??1)<.44),straight=(R.coh??0)>=.6,bang=R.bangs>.3;R.len=len;R.tex=curly?'curly':straight?'straight':'wavy';
   R.style=len==='bald'?'bald':len==='short'?(R.fem?(bang?'pageboy':'crop'):'short'):curly?'curly':bang?'shaggy':len==='medium'?(straight?'bob':'wavy'):(straight?'long':'wavy')}
  AS1193L.last={gw,gh,hair,lab,X0,Y0,X1,Y1,seeds,HC,BG};return R}
/* ---------- 1. state, people and the quick layer ---------- */
const CU1193={ft:false,matching:false,prevL3:false,escT:0,ph:{front:'',sides:{},msg:'',busy:false,raw:null,note:''},cmpShow:'off',
  people:'castilian',look:-1,face:-1};
/* starting points per people, as the docs define them (Game Bible 119.3, PEOPLES118, P118_HEIR): looks only, the creator never changes who
   your person is in the story (idn118, line118 and names stay as the heir origin set them) */
const CU_PEOPLE=[
  {k:'castilian',l:'Castilian',eth:[.03,.02,.95],looks:[{n:'Fair',sk:1,t:2,hc:5,e:3,hm:'short',hf:'braid'},{n:'Olive',sk:3,t:0,hc:1,e:0,hm:'crop',hf:'bun'},{n:'Sun-browned',sk:4,t:5,hc:0,e:1,hm:'short',hf:'long',b:'short'}]},
  {k:'keilan',l:'Keilan (Original)',eth:[.25,.1,.65],looks:[{n:'Coast',rgb:[.62,.45,.33],t:7,hc:0,e:0,hm:'long',hf:'long'},{n:'Highland',rgb:[.55,.38,.26],t:4,hc:0,e:6,hm:'braid',hf:'braid'},{n:'Elder line',rgb:[.5,.34,.23],t:5,hc:1,e:0,hm:'curly',hf:'plaits'}]},
  {k:'keistila',l:'Keistila (both hearths)',eth:[.14,.06,.8],looks:[{n:'Island side',rgb:[.7,.53,.4],t:9,hc:0,e:1,hm:'curly',hf:'halfup'},{n:'Town side',rgb:[.76,.59,.46],t:0,hc:1,e:0,hm:'short',hf:'bun'},{n:'Between',rgb:[.66,.49,.36],t:3,hc:1,e:2,hm:'crop',hf:'wavy'}]},
  {k:'mainland',l:'Of the boats (mainland)',eth:[.9,.03,.07],looks:[{n:'Ndasaro',rgb:[.24,.16,.11],t:7,hc:0,e:6,hm:'coils',hf:'plaits'},{n:'Tálowe',rgb:[.29,.19,.13],t:0,hc:0,e:0,hm:'twists',hf:'twists'},{n:'Hirombe',rgb:[.33,.22,.16],t:2,hc:0,e:6,hm:'crop',hf:'afro'}]},
  {k:'nasi',l:'Afro-Keilan (Vaana Nasi)',eth:[.58,.06,.36],looks:[{n:'Vaana Nasi',rgb:[.43,.3,.21],t:0,hc:0,e:0,hm:'coils',hf:'plaits'},{n:'Shore',rgb:[.48,.33,.23],t:9,hc:0,e:6,hm:'twists',hf:'halfup'},{n:'Hill',rgb:[.38,.26,.18],t:4,hc:1,e:0,hm:'afro',hf:'afro'}]}];
const CU_SKIN=SKIN_RAMP.slice(0,10).concat([[.27,.18,.12],[.21,.14,.1],[.16,.11,.08]]);
const CU_SKIN_N=['Very fair','Fair','Light','Light olive','Olive','Tan','Warm brown','Brown','Deep brown','Dark','Very dark','Deepest','Ebony'];
const CU_BODY=[['m0','Masculine, slim'],['m1','Masculine, average'],['m2','Masculine, sturdy'],['m3','Masculine, strong'],['f0','Feminine, slim'],['f1','Feminine, average'],['f2','Feminine, sturdy'],['f3','Feminine, strong']];
const CU_BODY_P=[[.25,.35,.4],[.4,.4,.5],[.72,.45,.6],[.25,.85,.75]];/* fat, muscle, shoulders: the Body tab's own Slim/Average/Sturdy/Strong */
const CU_FINE=['head','brows','eyes','cheeks','nose','mouth','jaw','ears','skin','hair','body','templates','scan'];
const CU_GROUP={head:'Face',skin:'Colour',body:'Body',templates:'Tools'};
function cu1193PeopleOf(d){try{const o=String((typeof P118!=='undefined'&&P118.heirOrigin)||'');if(o==='keilan')return'keilan';if(o.startsWith('main'))return'mainland';if(o.startsWith('nasi'))return'nasi'}catch(_){}
  try{const I=d&&d.idn118;if(I&&I.born==='keistila')return'keistila'}catch(_){}return'castilian'}
function cu1193Kid(){let a=null;try{a=CAS.holder&&CAS.holder.age&&CAS.holder.age()}catch(_){}return(a??30)<13}
function cu1193SkinIdx(d){const c=Array.isArray(d.skinRGB)?d.skinRGB:SKIN_RAMP[Math.round(clamp(d.skin??.4,0,1)*9)];let bi=0,bd=9;CU_SKIN.forEach((s,i)=>{const e=(s[0]-c[0])**2+(s[1]-c[1])**2+(s[2]-c[2])**2;if(e<bd){bd=e;bi=i}});return bi}
function cu1193SetSkin(d,i){if(i<10){d.skin=i/9;delete d.skinRGB}else{d.skin=1;d.skinRGB=CU_SKIN[i].slice()}}
function cu1193BodyKey(d){const sx=d.frame>=.5?'m':'f';let bi=-1,bd=.04;CU_BODY_P.forEach((p,i)=>{const e=(d.fat-p[0])**2+(d.fit-p[1])**2+((d.shoulders??.5)-p[2])**2;if(e<bd){bd=e;bi=i}});return bi<0?'custom':sx+bi}
function cu1193SetBody(d,v){if(v==='custom')return;const fem=v[0]==='f';d.frame=fem?.12:.88;if(fem&&d.beard!=='none')d.beard='none';const p=CU_BODY_P[+v[1]];d.fat=d.baseFat=p[0];d.fit=d.baseFit=p[1];d.shoulders=p[2]}
function cu1193Template(d,i){if(i<0)return;const A=templateFace(i);for(const k in A)if(typeof A[k]==='number'&&k!=='scar')d[k]=A[k]}
function cu1193ApplyLook(d,pk,li){const Pp=CU_PEOPLE.find(p=>p.k===pk)||CU_PEOPLE[0];const L=Pp.looks[li]||Pp.looks[0];const fem=d.frame<.5;
  cu1193Template(d,L.t);if(L.rgb){d.skinRGB=L.rgb.slice();d.skin=.6}else cu1193SetSkin(d,L.sk);[d.ethAf,d.ethAs,d.ethEu]=Pp.eth;
  d.hair=Object.assign({},d.hair||{},{style:fem?L.hf:L.hm,col:L.hc});d.eye=L.e;if(!fem&&!cu1193Kid())d.beard=L.b||(d.beard==='none'?'none':d.beard);CU1193.face=L.t}
function cu1193Random(d){const Pp=CU_PEOPLE.find(p=>p.k===CU1193.people)||CU_PEOPLE[0];const sx=d.frame<.5?'f':'m';const R=randomDNA(sx,{});
  for(const k of FACE_KEYS)if(R[k]!=null)d[k]=R[k];for(const k of BODY_KEYS)d[k]=R[k];d.baseFat=d.fat;d.baseFit=d.fit;d.hair=R.hair;d.beard=cu1193Kid()?'none':R.beard;d.freckles=R.freckles;d.blush=R.blush;
  const L=Pp.looks[(Math.random()*Pp.looks.length)|0];if(L.rgb){const j=(Math.random()-.5)*.08;d.skinRGB=L.rgb.map(v=>clamp(v*(1+j),0,1));d.skin=.6}else{delete d.skinRGB;d.skin=clamp((L.sk+Math.random()*2-1)/9,0,1)}
  const w=Pp.eth.map(v=>Math.max(0,v+(Math.random()-.5)*.12));const s=w[0]+w[1]+w[2];[d.ethAf,d.ethAs,d.ethEu]=w.map(v=>v/s);
  if(Pp.k!=='castilian'){d.hair.col=Math.random()<.8?0:1;d.eye=Math.random()<.5?0:6;d.freckles=0}CU1193.face=-1;CU1193.look=-1}
function cu1193Rows(){const d=CAS.draft;const kid=cu1193Kid();const R=[];const fine=CU_FINE.reduce((n,t)=>{try{return n+casRows(t).filter(r=>r.t==='s').length}catch(_){return n}},0);
  R.push(Object.assign(rB('Make me from a photo',()=>cu1193PhotoOpen(),'quick'),{cu:'photo'}));
  R.push(rC('People',CU_PEOPLE.map(p=>[p.k,p.l]),()=>CU1193.people,v=>{CU1193.people=v;CU1193.look=0;cu1193ApplyLook(d,v,0)},'quick'));
  const Pp=CU_PEOPLE.find(p=>p.k===CU1193.people)||CU_PEOPLE[0];
  R.push(rC('Starting look',[[-1,'Your own'],...Pp.looks.map((L,i)=>[i,L.n])],()=>CU1193.look,v=>{CU1193.look=v;if(v>=0)cu1193ApplyLook(d,CU1193.people,v)},'quick'));
  R.push(rC('Body',[['custom','Your own (fine-tuned)'],...CU_BODY],()=>cu1193BodyKey(d),v=>cu1193SetBody(d,v),'quick'));
  R.push(rW('Skin',CU_SKIN,CU_SKIN_N,()=>cu1193SkinIdx(d),v=>cu1193SetSkin(d,v),'quick'));
  R.push(rC('Face shape',[[-1,'Your own'],...TEMPLATES.map((t,i)=>[i,t[0]])],()=>CU1193.face,v=>{CU1193.face=v;cu1193Template(d,v)},'quick'));
  R.push(rC('Hair',HAIRS.map(h=>[h,HAIR_STYLE_NAMES[h]||h]),()=>d.hair.style,v=>d.hair.style=v,'quick'));
  R.push(rW('Hair colour',HAIR_COLS,HAIR_NAMES,()=>d.hair.col,v=>d.hair.col=v,'quick'));
  R.push(rW('Eyes',EYE_COLS.slice(0,7),EYE_NAMES,()=>d.eye,v=>d.eye=v,'quick'));
  if(!kid&&d.frame>=.5)R.push(rC('Facial hair',BEARDS.map(b=>[b,BEARD_NAMES[b]]),()=>d.beard,v=>{d.beard=v;d.beardOK=v!=='none'?1:0},'quick'));
  if(SCN.V.front&&SCN.V.front.url)R.push(rC('Compare with photo',[['off','Off'],['front','Front'],['left','Left side'],['right','Right side']].filter(o=>o[0]==='off'||(SCN.V[o[0]]&&SCN.V[o[0]].url)),()=>CBT.refShow,v=>{CBT.refShow=v;if(v==='left')CBT.rotT=-1.57;else if(v==='right')CBT.rotT=1.57;else if(v==='front')CBT.rotT=0},'quick'));
  if(R[R.length-1].l==='Compare with photo')R[R.length-1].nd=1;
  R.push(Object.assign(rB('Randomize (keeps your people)',()=>cu1193Random(d),'quick'),{cu:'rand'}));
  if(!CAS.opts.limited&&CAS.opts.intro)R.push(rB('Name: '+(CAS.name||''),()=>{const n=prompt('Name',CAS.name||'');if(n!=null)CAS.name=n.replace(/[<>"]/g,'').trim().slice(0,16)},'quick'));
  R.push(Object.assign(rB((CU1193.ft?'Hide the fine-tune tabs':'Fine-tune every detail ('+fine+' sliders)'),()=>cu1193Fine(!CU1193.ft),'quick'),{cu:'fine'}));
  return R}
function cu1193Fine(on){CU1193.ft=!!on;if(on){cbTab('head')}else{if(CU_FINE.includes(CBT.tab))cbTab('quick');else casPanel()}}

/* ---------- 2. hooks into the creator (hosts, no wrappers) ---------- */
try{
  cbTabs=HH.host('cbTabs',cbTabs,'cbTabs#customize1193');
  HH.on('cbTabs:filter',function(T){try{if(!CAS.opts||CAS.opts.limited)return T;if(CU_FINE.includes(CBT.tab)&&!CU1193.ft&&!CU1193.matching)CU1193.ft=true;
    const by=k=>T.find(t=>t[0]===k);const fine=CU_FINE.map(by).filter(Boolean).map(t=>t[0]==='templates'?['templates','Face blends']:t[0]==='scan'?['scan','Photo points']:t);
    const rest=T.filter(t=>!CU_FINE.includes(t[0]));return[['quick','Quick'],...(CU1193.ft?fine:[]),...rest]}catch(_){return T}},{id:'cbTabs@customize1193',owner:'sol',stage:'cbTabs#customize1193'});
  casRows=HH.host('casRows',casRows,'casRows#customize1193');
  HH.on('casRows:filter',function(R,tab){try{if(tab==='quick')return cu1193Rows();if(tab==='skin'||tab==='body'){for(const r of R){if(r.k==='skin'){const s=r.set;r.set=v=>{s(v);delete CAS.draft.skinRGB}}}}}catch(_){}return R},{id:'casRows@customize1193',owner:'sol',stage:'casRows#customize1193'});
  casPanel=HH.host('casPanel',casPanel,'casPanel#customize1193');
  HH.on('casPanel:after',function(){try{cu1193Decorate()}catch(err){try{ERRLOG.push({m:'customize1193 panel '+(err&&err.message)})}catch(_){}}},{id:'casPanel@customize1193',owner:'sol',stage:'casPanel#customize1193'});
  openCAS=HH.host('openCAS',openCAS,'openCAS#customize1193');
  /* v119.3 bug fix: openCAS gives the draft uid 'cas'+Date.now() (a string), gait99Phase does +uid → NaN,
     every bone goes NaN and the creator preview draws nothing. Keep the phase finite. */
  /* v119.3 bug fix (root): openCAS names the draft 'cas'+Date.now(), a string, and the face code does arithmetic with uid
     (blink/gaze phases: uid%97, uid*.37 ...): every face uniform became NaN, so the eyes showed as black holes and the gait
     made the whole preview vanish. A negative number is unique, never a real person's id, and casClose(true) still puts the
     original uid back. */
  HH.on('openCAS:after',function(){try{if(CAS.draft&&typeof CAS.draft.uid==='string')CAS.draft.uid=-(1+Date.now()%1e9)}catch(_){}},{id:'cu1193-draftuid',owner:'sol',stage:'openCAS#customize1193',order:-1e6});
  /* stubble shading follows the photo too: the game only shades it on a masculine frame; with beardOK it shows on any adult */
  if(typeof faceUniforms==='function'){faceUniforms=HH.host('faceUniforms',faceUniforms,'faceUniforms#customize1193');
    HH.on('faceUniforms:after',function(pr,dn,age){try{if(pr&&pr.u&&pr.u.uBeard&&dn&&dn.beardOK&&dn.beard&&dn.beard!=='none'&&(dn.frame??.5)<=.5&&(age??30)>=17)gl.uniform1f(pr.u.uBeard,dn.beard==='stubble'?.45:dn.beard==='mustache'?.35:.3)}catch(_){}},{id:'cu1193-stubble',owner:'sol',stage:'faceUniforms#customize1193'});}
  if(typeof gait99Phase==='function'){gait99Phase=HH.host('gait99Phase',gait99Phase,'gait99Phase#customize1193');
    HH.on('gait99Phase:filter',function(v,ph){return Number.isFinite(v)?v:(+ph||0)},{id:'cu1193-gaitnan',owner:'sol',stage:'gait99Phase#customize1193'});}
  HH.on('openCAS:after',function(h,o){try{if(o&&o.limited)return;CU1193.ft=false;CU1193.face=-1;CU1193.look=-1;CU1193.people=cu1193PeopleOf(CAS.draft);CBT.tab='quick';CAS.tab='quick';CBT.row=1;CAS.focus='body';CBT.zoomT=1;CBT.rotT=.2;casPanel()}catch(_){}},{id:'openCAS@customize1193',owner:'sol',stage:'openCAS#customize1193'});
  casRandTab=HH.host('casRandTab',casRandTab,'casRandTab#customize1193');
  HH.on('casRandTab:gate',function(t){if(t==='quick'){try{cu1193Random(CAS.draft)}catch(_){}return false}},{id:'casRandTab@customize1193',owner:'sol',stage:'casRandTab#customize1193'});
  padTick=HH.host('padTick',padTick,'padTick#customize1193');
  HH.on('padTick:before',function(){try{if(!CAS.on||SCN.on)return;const g=padGet();const b=!!(g&&g.buttons[10]&&g.buttons[10].pressed);if(b&&!CU1193.prevL3&&!CAS.opts.limited)cu1193Fine(!CU1193.ft);CU1193.prevL3=b}catch(_){}},{id:'padTick@customize1193',owner:'sol',stage:'padTick#customize1193'});
  scanDraw=HH.host('scanDraw',scanDraw,'scanDraw#customize1193');
  HH.on('scanDraw:after',function(){try{cu1193ScanDecorate()}catch(err){try{ERRLOG.push({m:'customize1193 scan '+(err&&err.message)})}catch(_){}}},{id:'scanDraw@customize1193',owner:'sol',stage:'scanDraw#customize1193'});
}catch(err){try{ERRLOG.push({m:'customize1193 hook '+(err&&err.message)})}catch(_){}console.warn('customize1193',err)}

/* the controls each input uses, filled into the help line like Sol's {keys} */
function cu1193Keys(name){const i=input106();if(i==='pad'){const g=n=>'<i class="gl">'+bn(n)+'</i>';return({fine:g(10),photo:g(0)+' on the photo row',tabs:g(4)+g(5),rand:g(8)})[name]||''}
  if(i==='touch')return({fine:'Tap Fine-tune',photo:'Tap Make me from a photo',tabs:'Tap a tab',rand:'Tap Randomize'})[name]||'';
  return({fine:'F',photo:'P',tabs:'[ ]',rand:'R',choose:'&#8593; &#8595;',adjust:'&#8592; &#8594; (Shift by 10)',select:'Enter',undo:'Ctrl+Z',done:'Ctrl+Enter',cancel:'Esc twice'})[name]||''}
const CU_HELP={quick:'Choose with {choose}, change with {adjust}, {select} presses a button. {fine} opens every slider, {photo} makes you from a photo, {rand} randomizes. {done} is Done, {cancel} leaves without saving.',
  quickTouch:'Tap the arrows or a colour. Drag the person to turn them. Every slider is under Fine-tune.',
  quickPad:'{fine} Fine-tune every slider  {rand} Randomize  {tabs} Tabs'};
function cu1193Help(){const i=input106();const t=i==='pad'?CU_HELP.quickPad:i==='touch'?CU_HELP.quickTouch:CU_HELP.quick;return t.replace(/\{(\w+)\}/g,(m,k)=>cu1193Keys(k)||m)}
function cu1193Decorate(){const el=$('#cas');if(!el||!CAS.on)return;el.classList.add('cu1193');const tabs=el.querySelector('.castabs');const q=CBT.tab==='quick';const body=el.querySelector('.casbody');if(body)body.classList.toggle('cuq',q);
  if(tabs&&!CAS.opts.limited){const qb=tabs.querySelector('[data-tab="quick"]');if(qb&&!tabs.querySelector('[data-cuft]')){const t=document.createElement('button');t.dataset.cuft='1';t.className='cuft'+(CU1193.ft?' on':'');t.innerHTML=CU1193.ft?'Fine-tune &#9662;':'Fine-tune &#9656;';qb.after(t)}
    for(const k in CU_GROUP){const b=tabs.querySelector(`[data-tab="${k}"]`);if(b&&!(b.previousElementSibling&&b.previousElementSibling.classList.contains('cugr'))){const s=document.createElement('span');s.className='cugr';s.textContent=CU_GROUP[k];b.before(s)}}}
  const help=el.querySelector('.cashelp');if(help&&q)help.innerHTML=cu1193Help();else if(help&&input106()==='mouse'&&!q)help.innerHTML=help.innerHTML+' &nbsp; '+cu1193Keys('fine')+' fine-tune, '+cu1193Keys('tabs')+' tabs';
  const ft=el.querySelector('.casfoot');if(ft){const a=ft.querySelector('[data-rand="tab"]'),b=ft.querySelector('[data-rand="all"]');if(a)a.textContent=q?'Randomize':'Shuffle tab';if(b)b.textContent=q?'Randomize all':'Shuffle all'}
  if(body)CBT.rows.forEach((r,i)=>{if(r.cu){const n=body.querySelector(`.sr[data-r="${i}"]`);if(n)n.classList.add('cu-'+r.cu)}})}
addEventListener('click',ev=>{try{if(!CAS.on)return;const b=ev.target.closest&&ev.target.closest('#cas [data-cuft]');if(!b)return;ev.preventDefault();ev.stopPropagation();try{sfx.ui&&sfx.ui()}catch(_){}cu1193Fine(!CU1193.ft)}catch(_){}},true);
/* keyboard: the whole creator without a mouse */
function cu1193Undo(){const u=CAS.undo.pop();if(u){const d=CAS.draft;const uid=d.uid,v=d._v;CAS.draft=u;CAS.draft.uid=uid;CAS.draft._v=v;casDirty();casPanel();toast('undo','Undone',900)}}
addEventListener('keydown',ev=>{try{if(!CAS.on)return;const tg=ev.target;if(tg&&(tg.tagName==='TEXTAREA'||(tg.tagName==='INPUT'&&tg.type!=='range')||tg.isContentEditable))return;
  if(SCN.on){if(ev.code==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();scanClose()}return}
  const c=ev.code,sh=ev.shiftKey,ct=ev.ctrlKey||ev.metaKey;let ok=true;const T=cbTabs().map(t=>t[0]);const ti=T.indexOf(CBT.tab);
  if(c==='ArrowUp')cbSel(CBT.row-1);else if(c==='ArrowDown')cbSel(CBT.row+1);else if(c==='ArrowLeft')cbStep(CBT.row,-1,sh?10:1);else if(c==='ArrowRight')cbStep(CBT.row,1,sh?10:1);
  else if((c==='Enter'||c==='NumpadEnter')&&ct)casClose(true);else if(c==='Enter'||c==='NumpadEnter'||c==='Space'){if(!ev.repeat)cbPress(CBT.row)}
  else if(c==='BracketLeft'||c==='KeyQ')cbTab(T[(ti-1+T.length)%T.length]);else if(c==='BracketRight'||c==='KeyE')cbTab(T[(ti+1)%T.length]);
  else if(c==='KeyF'&&!ct&&!CAS.opts.limited)cu1193Fine(!CU1193.ft);else if(c==='KeyP'&&!ct&&!CAS.opts.limited)cu1193PhotoOpen();
  else if(c==='KeyR'&&!ct){casPush();casRandTab(CBT.tab==='quick'?'quick':(SCULPT[CBT.tab]||['skin','hair','body','outfit','style'].includes(CBT.tab)?CBT.tab:'face'));casDirty();casPanel()}
  else if((c==='KeyZ'&&ct)||c==='Backspace')cu1193Undo();
  else if(c==='Escape'){const now=performance.now();if(now-CU1193.escT<2200)casClose(false);else{CU1193.escT=now;toast('cas','Press Esc again to leave without saving.',2200)}}
  else ok=false;if(ok){ev.preventDefault();ev.stopImmediatePropagation()}}catch(err){console.warn('customize1193 key',err)}},true);
/* ---------- 3. Make me from a photo: automatic ----------
   Jessie (29 Nov): upload a front photo (and side photos if you like) and the person is made, with no points to place.
   - The landmarks come from face-api.js 0.22.2 (MIT): its tiny face detector and 68-point landmark net, run on the device. The
     library and its weights are local files (vendor/face-api.min.js, vendor/face-weights.js), added by <script> only when a
     photo is chosen; there is no fetch and no network call, and the service worker keeps them for offline play.
   - Side photos: the detector finds the profile, the landmarks say which way the nose points, and the face outline is traced as
     the strongest continuous edge on that side; brow, nose, lips and chin are read off its bumps and dips.
   - Then the existing matcher (scanApply: every face slider and the heritage weights fitted to the points) runs unchanged, and the
     colours are read again with the light corrected from the whites of the eyes (a backlit or warm photo comes out right),
     plus hair colour, hair length, fringe and stubble.
   - The hand-placed points are kept as the 'Adjust points by hand' fallback.
   - The photos stay in memory on this device. They are never saved, sent or put in the save file, and are gone when the game closes. */
function cu1193PhotoOpen(){try{SCN.auto=1;SCN.adjust=0;scanOpen('front')}catch(err){toast('scan','The photo scan could not open.',2500)}}
function cu1193Read(file){return new Promise(res=>{if(!file||!String(file.type||'').startsWith('image/')){toast('scan','Choose a photo image.',2500);res(null);return}
  if(file.size>25*1024*1024){toast('scan','Photo is too large (25 MB maximum).',3000);res(null);return}
  const url=URL.createObjectURL(file),img=new Image();const done=v=>{try{URL.revokeObjectURL(url)}catch(_){}res(v)};
  img.onload=()=>{try{const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*k));cv.height=Math.max(1,Math.round(img.naturalHeight*k));
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);done(as1193Trim(cv).cv)}catch(_){toast('scan','Could not read that photo. Try a JPG or PNG.',3000);done(null)}};
  img.onerror=()=>{toast('scan','That photo could not be opened.',2500);done(null)};img.src=url})}
function cu1193Put(view,cv){const V=scanVw(view);V.img=cv;V.w=cv.width;V.h=cv.height;V.url=cv.toDataURL('image/jpeg',.88);V.pts={};V.ok={};V.skip={};SCN.last=null;SCN.lastM=null;return V}
const CU_SIDE_KEYS=['glabella','nasion','tip','subnasale','lipUpF','stomion','lipLoF','pogonion','menton'];
async function cu1193Front(cv){const ph=CU1193.ph;ph.front='finding';ph.msg='Finding your face...';cu1193ScanDecorate();
  try{const V=cu1193Put('front',cv);const r=await as1193Front(cv);const P=as1193FrontPts(cv,r.pts);for(const k in P){V.pts[k]=P[k];V.ok[k]=1}
    for(const[k,, ,opt]of SFRONT)if(opt){V.skip[k]=1;V.ok[k]=0}ph.raw=r.pts;ph.front=r.detected?'ok':'weak';ph.msg=r.detected?'Face found.':'No clear face found; the points are a guess. Check them with Adjust points by hand.';return true}
  catch(err){ph.front='fail';ph.msg='The face finder could not run here ('+(err&&err.message||err)+'). Use Adjust points by hand.';return false}finally{cu1193ScanDecorate()}}
async function cu1193Side(cv){const ph=CU1193.ph;ph.msg='Reading the side of your face...';cu1193ScanDecorate();
  try{const r=await as1193Side(cv);if(!r){ph.msg='No profile found in that photo. Try one turned fully sideways against a plain wall.';return false}
    const V=cu1193Put(r.view,cv);for(const k of CU_SIDE_KEYS){V.pts[k]=r.pts[k];V.ok[k]=1}V.pts.earFront=r.pts.earFront;V.prof=(r.outline||[]).map(q=>[q[1],q[0]]);/* [119.4 claudeA on CUSTOMIZE] the traced profile, for the side fit */try{scanGuess(r.view)}catch(_){}ph.sides[r.view]='ok';ph.msg=(r.view==='left'?'Left':'Right')+' side read.';return true}
  catch(err){ph.msg='The side photo could not be read ('+(err&&err.message||err)+').';return false}finally{cu1193ScanDecorate()}}
async function cu1193Files(kind,files){const ph=CU1193.ph;if(ph.busy)return;ph.busy=true;try{for(const f of[...files].slice(0,3)){const cv=await cu1193Read(f);if(!cv)continue;if(kind==='front')await cu1193Front(cv);else await cu1193Side(cv)}}finally{ph.busy=false}
  if(SCN.V.front&&SCN.V.front.img&&ph.front&&ph.front!=='fail')cu1193Match();else cu1193ScanDecorate()}
/* run the existing matcher, then read colours, hair and stubble; back on the Quick tab with the result */
function cu1193Match(){const ph=CU1193.ph;if(SCN.busy)return;const prev=SCN.last;CU1193.matching=true;const ft=CU1193.ft;ph.msg='Making your face...';cu1193ScanDecorate();
  const d0=CAS.draft,keepC={skin:d0.skin,skinRGB:d0.skinRGB,eye:d0.eye,eye2:d0.eye2,hcol:d0.hair&&d0.hair.col};
  try{scanApply()}catch(err){CU1193.matching=false;ph.msg='Matching failed: '+(err&&err.message);cu1193ScanDecorate();return}
  const wait=()=>{if(SCN.busy){setTimeout(wait,60);return}CU1193.matching=false;if(SCN.last===prev){ph.msg='Not enough points to match. Use Adjust points by hand.';cu1193ScanDecorate();return}
    const d=CAS.draft;let notes=[];try{notes=cu1193Looks(d)}catch(err){console.warn('customize1193 looks',err)}if(CU1193.ph.mono){d.skin=keepC.skin;if(keepC.skinRGB)d.skinRGB=keepC.skinRGB;else delete d.skinRGB;d.eye=keepC.eye;d.eye2=keepC.eye2;if(d.hair&&keepC.hcol!=null)d.hair.col=keepC.hcol}CU1193.ft=ft;CBT.refShow='off';CBT.tab='quick';CAS.tab='quick';CAS.focus='face';CBT.zoomT=.95;CBT.rotT=.35;SCN.auto=0;CU1193.face=-1;CU1193.look=-1;
    casDirty();if(SCN.on)scanClose();casPanel();ph.note=notes.join(' ');ph.msg='Done. '+ph.note;toast('scan','Made from your photo. '+ph.note+' Change anything below, or Fine-tune.',6000)};setTimeout(wait,60)}
/* apply what the front photo shows (as1193Look: skin, eyes, hair length/texture/colour, beard, build) to the person being made */
function cu1193Looks(d){const V=SCN.V.front,P=CU1193.ph.raw;if(!V||!V.img||!P)return[];
  const L=as1193Look(V.img,P,{SKIN_RAMP,EYE_COLS,HAIR_COLS});const notes=L.notes.slice();CU1193.ph.look=L;CU1193.ph.mono=L.mono;const kid=cu1193Kid();
  if(L.mono)notes.push('Black-and-white photo: skin, eye and hair colours were left as they were.');
  if(L.skinRGB){d.skinRGB=L.skinRGB;d.skin=L.skinIdx/(SKIN_RAMP.length-1)}
  if(L.eye!=null){d.eye=L.eye;d.eye2=-1}
  /* build: only when the face is clear about it; otherwise the body you chose stays */
  if(!kid&&L.fem!=null){const want=L.fem?.12:.88;if((d.frame>=.5)!==(want>=.5))d.frame=want}else if(!kid&&L.fem==null)notes.push('The photo did not settle the build; choose it under Body if you like.');
  d.hair=Object.assign({},d.hair);if(L.hairCol!=null)d.hair.col=L.hairCol;if(HAIRS.includes(L.style))d.hair.style=L.style;
  /* facial hair comes from the photo whatever the build (beardOK keeps it on a feminine frame, as the game already allows) */
  if(!kid){d.beard=L.beard;if(L.beard!=='none')d.beardOK=1;else delete d.beardOK}
  return notes}
/* the automatic screen: shown over the scan screen until you choose to adjust points by hand */
function cu1193ScanDecorate(){const el=$('#scan');if(!el)return;try{cu1193ScanPadLine()}catch(_){}const auto=!!SCN.auto&&!SCN.adjust;el.classList.toggle('cuauto',auto);let A=el.querySelector('#cuAuto');
  if(!A){A=document.createElement('div');A.id='cuAuto';el.querySelector('.scmid').appendChild(A);
    A.insertAdjacentHTML('afterend','<input type="file" accept="image/*" id="cuF" style="display:none"><input type="file" accept="image/*" capture="user" id="cuFC" style="display:none"><input type="file" accept="image/*" multiple id="cuS" style="display:none">');
    el.querySelector('#cuF').addEventListener('change',ev=>{const f=ev.target.files;if(f&&f.length)cu1193Files('front',[f[0]]);ev.target.value=''});el.querySelector('#cuFC').addEventListener('change',ev=>{const f=ev.target.files;if(f&&f.length)cu1193Files('front',[f[0]]);ev.target.value=''});
    el.querySelector('#cuS').addEventListener('change',ev=>{const f=ev.target.files;if(f&&f.length)cu1193Files('side',f);ev.target.value=''});
    el.addEventListener('click',ev=>{const b=ev.target.closest('[data-cu]');if(!b)return;ev.preventDefault();ev.stopPropagation();cu1193Cmd(b.dataset.cu)},true)}
  let bar=el.querySelector('.sctop .cuviews');if(!bar){bar=document.createElement('span');bar.className='cuviews';el.querySelector('.sctop').insertBefore(bar,el.querySelector('.sctop .scsp'))}
  bar.innerHTML=SCN.adjust?['front','left','right'].map(v=>`<button data-cu="view:${v}" class="${SCN.view===v?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')+'<button data-cu="auto">Back to automatic</button>':'';
  if(!auto){A.style.display='none';return}A.style.display='flex';const ph=CU1193.ph;const thumb=v=>{const V=SCN.V[v];return V&&V.url?`<img src="${V.url}" alt="">`:'<i>No photo</i>'};
  const pad=document.body.classList.contains('pad'),g=n=>`<i class="gl">${bn(n)}</i>`;const fOK=SCN.V.front&&SCN.V.front.img;
  A.innerHTML=`<div class="cuin"><h3>Make me from a photo</h3><p>Choose a front photo: face the camera, eyes level, mouth closed, even light. Side photos are optional and make the nose, lips and chin closer. No points to place, the game finds your face.</p>
   <div class="cuslots"><div class="cuslot"><b>Front</b>${thumb('front')}<span class="cust ${ph.front}">${ph.front==='ok'?'Face found':ph.front==='weak'?'Unsure':ph.front==='finding'?'Finding...':ph.front==='fail'?'Not found':'Needed'}</span><div><button class="pri" data-cu="pickF">${pad?g(0)+' ':''}Choose a photo</button><button data-cu="takeF">${pad?g(3)+' ':''}Take one</button></div></div>
    <div class="cuslot"><b>Sides</b><div class="cuth2">${thumb('left')}${thumb('right')}</div><span class="cust">${Object.keys(ph.sides).map(v=>v==='left'?'Left read':'Right read').join(', ')||'Optional'}</span><div><button data-cu="pickS">${pad?g(2)+' ':''}Add side photos</button></div></div></div>
   <div class="cumsg">${ph.busy||SCN.busy?'<u class="cuspin"></u>':''}${ph.msg||''}</div>
   <div class="cubtns">${fOK?`<button class="pri" data-cu="match">${pad?g(9)+' ':''}Make my face again</button><button data-cu="adjust">Adjust points by hand</button>`:''}<button data-cu="back">${pad?g(1)+' ':''}Back</button></div>
   <p class="scpriv">The photos stay on this device. They are not saved or sent anywhere and are gone when the game closes.</p></div>`}
function cu1193Cmd(c){if(c==='pickF')$('#cuF').click();else if(c==='takeF')$('#cuFC').click();else if(c==='pickS')$('#cuS').click();else if(c==='match')cu1193Match();
  else if(c==='adjust'){SCN.adjust=1;SCN.view='front';scanDraw()}else if(c==='auto'){SCN.adjust=0;scanDraw()}else if(c==='back'){SCN.auto=0;scanClose()}else if(c.startsWith('view:')){SCN.view=c.slice(5);SCN.cur=0;scanDraw()}}
/* pad on the automatic screen; the hand-placing screen keeps its own pad handling */
try{HH.on('padTick:gate',function(){try{if(!CAS.on||!SCN.on||!SCN.auto||SCN.adjust)return;const g=padGet();if(!g)return false;const B=g.buttons.map(b=>b.pressed||b.value>.5);const P0=CU1193.padPrev||[];CU1193.padPrev=B;const pr=i=>B[i]&&!P0[i];
  if(pr(0))cu1193Cmd('pickF');if(pr(3))cu1193Cmd('takeF');if(pr(2))cu1193Cmd('pickS');if(pr(9)&&SCN.V.front&&SCN.V.front.img)cu1193Cmd('match');if(pr(1))cu1193Cmd('back');return false}catch(_){}},{id:'padTick@customize1193scan',owner:'sol',stage:'padTick#customize1193'})}catch(err){try{ERRLOG.push({m:'customize1193 scanpad '+(err&&err.message)})}catch(_){}}
/* the hand-placing screen's pad line named PlayStation buttons only; it now uses the connected pad's names */
function cu1193ScanPadLine(){const pd=$('#scPad');if(!pd||!SCN.on||!document.body.classList.contains('pad'))return;const g=n=>bn(n);pd.innerHTML=`Left stick move &nbsp; ${g(7)} hold fine &nbsp; ${g(0)} next &nbsp; ${g(4)} ${g(5)} previous next &nbsp; ${g(2)} skip &nbsp; ${g(3)} zoom &nbsp; ${g(9)} match &nbsp; ${g(1)} back`}
try{scanClose=HH.host('scanClose',scanClose,'scanClose#customize1193');HH.on('scanClose:after',function(){SCN.auto=0;SCN.adjust=0},{id:'scanClose@customize1193',owner:'sol',stage:'scanClose#customize1193'})}catch(err){try{ERRLOG.push({m:'customize1193 scanclose '+(err&&err.message)})}catch(_){}}
/* ---------- 4. styles (injected here; index.html is unchanged) ---------- */
{const st=document.createElement('style');st.id='cu1193css';st.textContent=`
#cas.cu1193 .castabs .cuft{background:rgba(233,190,110,.12)!important;color:#f1d39a!important;border-color:rgba(233,190,110,.45)!important;font-weight:800}
#cas.cu1193 .castabs .cuft.on{background:rgba(233,190,110,.28)!important;color:#fff!important}
#cas.cu1193 .castabs .cugr{font-size:.58rem;letter-spacing:.08em;text-transform:uppercase;color:#a99a85;padding:0 .1rem 0 .45rem;white-space:nowrap;border-left:1px solid rgba(255,255,255,.15)}
#cas.cu1193 .casbody.cuq .sr{min-height:2.55rem;padding:.25rem .55rem;margin:.18rem 0}
#cas.cu1193 .casbody.cuq .sr .sl{font-size:.8rem}
#cas.cu1193 .casbody.cuq .sr.ch{grid-template-columns:minmax(6.5rem,34%) 2.3rem 1fr 2.3rem}
#cas.cu1193 .casbody.cuq .sr.ch button{height:2.1rem;font-size:.9rem}
#cas.cu1193 .casbody.cuq .sr.ch em{font-size:.9rem}
#cas.cu1193 .casbody.cuq .sr.sw{grid-template-columns:minmax(6.5rem,34%) 1fr}
#cas.cu1193 .casbody.cuq .swb{width:1.75rem;height:1.75rem}
#cas.cu1193 .casbody.cuq .sr.bt button{padding:.6rem;font-size:.85rem}
#cas.cu1193 .casbody.cuq .sr.cu-photo button{background:#b4382f!important;color:#fff!important;font-size:.95rem;letter-spacing:.04em}
#cas.cu1193 .casbody.cuq .sr.cu-fine button{background:rgba(233,190,110,.16)!important;color:#f1d39a!important;border:1px dashed rgba(233,190,110,.5)!important}
@media (max-height:460px){#cas.cu1193 .casbody.cuq .sr{min-height:2.2rem;padding:.15rem .45rem;margin:.12rem 0}#cas.cu1193 .casbody.cuq .swb{width:1.5rem;height:1.5rem}#cas.cu1193 .casbody.cuq .sr.ch button{height:1.8rem}}
#scan.cuauto .scbot,#scan.cuauto #scCv,#scan.cuauto #scMini,#scan.cuauto #scStart,#scan.cuauto .sctop button,#scan.cuauto #scStep{display:none!important}
#cuAuto{position:absolute;inset:0;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:1rem}
#cuAuto .cuin{max-width:46rem;width:100%}#cuAuto h3{margin:.2rem 0 .4rem}#cuAuto p{font-size:.85rem;line-height:1.45;opacity:.9;margin:.3rem 0}
#cuAuto .cuslots{display:flex;gap:.8rem;margin:.6rem 0;flex-wrap:wrap}#cuAuto .cuslot{flex:1 1 14rem;background:#17130f;border:1px solid #2b241d;border-radius:.6rem;padding:.6rem;display:flex;flex-direction:column;gap:.4rem;align-items:flex-start}
#cuAuto .cuslot img{height:8.5rem;max-width:100%;object-fit:cover;border-radius:.4rem}#cuAuto .cuth2{display:flex;gap:.4rem}#cuAuto .cuth2 img{height:8.5rem;max-width:48%}#cuAuto .cuslot i{display:inline-block;height:3rem;line-height:3rem;opacity:.5;font-style:normal;padding:0 .4rem}
#cuAuto .cust{font-size:.75rem;padding:.1rem .45rem;border-radius:.3rem;background:rgba(255,255,255,.08)}#cuAuto .cust.ok{background:#2f6b38}#cuAuto .cust.fail,#cuAuto .cust.weak{background:#7a3b22}
#cuAuto button{border:0;border-radius:.45rem;padding:.55rem .8rem;margin:.15rem .3rem .15rem 0;background:rgba(255,255,255,.1);color:#efe6d8;font-weight:800;font-size:.85rem}#cuAuto button.pri{background:#b4382f;color:#fff}
#cuAuto .cumsg{min-height:1.4rem;font-size:.85rem;color:#f1d39a;margin:.3rem 0}#cuAuto .cubtns{margin:.4rem 0}#cuAuto .gl{display:inline-block;min-width:1.4em;padding:0 .25em;border-radius:.3em;background:#efe6d8;color:#1a1512;font-style:normal;font-weight:900;font-size:.7rem;text-align:center}
#cuAuto .cuspin{display:inline-block;width:.8rem;height:.8rem;border:2px solid #f1d39a;border-right-color:transparent;border-radius:50%;margin-right:.4rem;animation:cuspin 1s linear infinite;vertical-align:-1px}@keyframes cuspin{to{transform:rotate(360deg)}}
#scan .cuviews button.on{background:#b4382f;color:#fff}
#cas.v53 .sr.sw{width:auto;height:auto}`;document.head.appendChild(st)}
