/* ===================== Tongue teachers, Castilian by district, crossing higher, charm and colour, Tomás (Claude A, 119.9) =====================
   Jessie's answers (30 Nov): Meisvaana as its own tongue; daily lessons with a teacher for each tongue in each village (Oren for Keilan,
   Antón for Bigbaka, Isabel Wren for Tolvaana, Inés for Meisvaana) and Fray Tomás for Castilian; towns outside a district much less likely
   to speak Castilian; a Keistila heir may cross one step higher and be written Castilian, at the same costs; colour in charm (Keistila
   suitors, Castilian patrons, Olvunsa and the quarter); some of the best charmers darker (Gaspar a mulatto soldier, Juana the island's
   best, a skill edge for dark heirs who learn a way, Nali the most dangerous of the Pale); Tomás joins the moreno militia. */
LG9_WORDS.meisvaana = [['meiskeila', 'of three hearths'], ['tavikeila', 'of two hearths'], ['kumpai', 'godparent; friend (from compadre)'], ['ndumokasa', 'home (Bigbaka ndumo and Castilian casa)'], ['bundosanto', 'the feast drum'], ['lambiya', 'a letter of freedom'], ['inumai', 'grandmother'], ['teelitera', 'to read (to see the paper)'], ['malonaka', 'calm water: all is well'], ['ruuta', 'the long road; the ships'], ['nasitudu', 'all of us together'], ['kivokemi', 'child of mixed hearths (a fond word)']];
LG9_WORDS.castilian = [['vecino', 'a householder with rights in the town'], ['merced', 'a grant or favour from the Crown'], ['data', 'a grant of land'], ['escribano', 'the notary who keeps the Book'], ['cristiano viejo', 'old Christian: no Moor, Jew or convert in the line'], ['limpieza de sangre', 'purity of blood'], ['fe de bautismo', 'proof of baptism'], ['pleito', 'a lawsuit'], ['vara', 'the staff of justice'], ['hidalgo', 'a man of minor nobility'], ['pardo', 'brown: the Book’s word for three hearths'], ['horro', 'freed, of a slave']];
{ const _n = lg9Name; lg9Name = function (t) { return { meisvaana: 'Meisvaana', castilian: 'Castilian' }[t] || _n.apply(this, arguments); }; }
{ const _s = lg9Speaker; lg9Speaker = function (e) { try { if (e && e.v && (e.v.name === 'Catalina Lambimay' || (e.v.p118 && e.v.p118.people === 'meiskeila'))) return 'meisvaana'; } catch (_) {} return _s.apply(this, arguments); }; }
{ const _t = ks9Tongue; ks9Tongue = function (g) { return g === 'meiskeila' ? 'meisvaana' : g === 'keistila' ? 'tolvaana' : _t.apply(this, arguments); }; }
function ks9HeirTongue() { const g = ks9From(); return ['settlers', 'soldiers', 'soldierFamily', 'crew', 'kastila'].includes(g) ? 'castilian' : ks9Tongue(g); }
function ks9Knows(t) { if (t === ks9HeirTongue()) return 99; if (t === 'tolvaana' && ks9From() === 'keistila') return 99; return ((lg9S().known || {})[t] || []).length; }

/* ---------- daily lessons with a teacher ---------- */
const LG9_LESSON = {
  'Oren Clay': { t: 'keilan', place: 'Olvunsa', phrases: [['Keila aulin aaruu', 'your hearth is lit, as it always is (the greeting at a door)'], ['Inu tamosa', 'mother is at home (all is well with us)'], ['Tolmi olvunsa vasta', 'the woods path by night light (go carefully)'], ['Humei aatha', 'the dead see it (a promise)']],
    scenes: ['He cuts a notch in his tally staff for every word he gives you. “So I remember what I spent.”', 'He names the hills from his doorway. Every one has a woman’s name. “The Castilians named them after saints. The saints have never been up here.”', 'He talks about Gorlan and the alcalde’s list, then stops. “A word for that? We have none. We never needed one before.”', '“Now you can greet a hearth properly. Do it at Mira’s, and watch her face.”'] },
  'Antón Gbakadi': { t: 'bigbaka', place: 'the Rosary quarter', phrases: [['Gbaka, ndoli', 'shipmate, peace (the greeting)'], ['Tudu lambi', 'everyone free (said at the end of the Rosary)'], ['Bundo kasol', 'the drum sings (the feast has begun)'], ['Ruta ndumo', 'the road home (said over the dead)'], ['Gbesi kemi', 'know the child (be good to the young)'], ['Amu teeli', 'the master is watching (be careful)']],
    scenes: ['He taps the words out on his drum as he says them. “The words came from six peoples on one ship. The drum came from all of them.”', '“Gbaka means the one who was in the hold with you. On the ship it was the only name we had.”', 'He shows you his letter of freedom, folded small in a pouch on a string. “Lambi. I keep it on me even when I sleep.”', '“Ruta ndumo. We say it over the dead. Nobody here has ever seen that home.”', 'Tomás sits in and corrects his father’s Castilian. Antón lets him.', '“Now you can argue in it. That is when a tongue is yours.”'] },
  'Fayitenjo': { t: 'bigbaka', place: 'the palenque', phrases: [['Ndoli baa? ... Ndoli dé', 'is there peace? ... there is peace (the Saro greeting)'], ['Àlóbe? ... Àlóbe gbà', 'the Tálowe greeting, and its answer'], ['Malon do? ... Malon', 'is the water calm? ... it is calm (the Hirombe greeting)']],
    scenes: ['“The quarter has the ship’s words. Up here we keep the words from before the ship. The Saro greeting first.”', '“The Tálowe say it twice, for the living and for the ones walking behind them.”', '“The Hirombe ask about the water, because the rice islands lived by it. Nali at the hollow still asks it, they say. She asks it of the dead.”'] },
  'Isabel Wren': { t: 'tolvaana', place: 'Tavikeila', phrases: [['Nasi van', 'we share bread (you are welcome here)'], ['Nera tera', 'not ours on paper (the land the Book took)'], ['Aka kasa, van kasa', 'water in the house, bread in the house (a blessing)']],
    scenes: ['She speaks it at her lace pillow with the door open. “The others whisper it as if it were dirty. It is only the island talking to itself.”', '“Thaal is the land your hearth works. Tera is the land in Mena’s book. In Castilian they are one word. Not here.”', '“My husband taught me some Bigbaka. I mix them when I am tired. Ana says it makes me sound like the quarter. Good.”'] },
  'Inés Gbakadi': { t: 'meisvaana', place: 'the Rosary quarter', phrases: [['Nasitudu, kumpai', 'all of us, friend (the greeting)'], ['Malonaka', 'all is well'], ['Teelitera, kivokemi', 'read it, little one'], ['Inumai ndumokasa', 'grandmother’s house (where everyone goes on feast days)']],
    scenes: ['“It is three tongues in one mouth: Mother’s Keilan, Father’s ship words, and the Castilian everyone has to have. Grown-ups think it is a mess. It is ours.”', '“Kumpai is from compadre. The Castilians gave us godfathers, so we gave them a word.”', '“Tomás says it faster than me. He uses more of Father’s words. I use more of Mother’s. Mena thinks we speak the same.”', '“Kivokemi is what we call each other. In the Book it says pardo. Kivokemi is nicer.”'] },
  'Fray Tomás': { t: 'castilian', place: 'Santa María', phrases: [['Por la gracia de Dios', 'by the grace of God (it opens every document)'], ['Vecino de esta villa', 'householder of this town (what you must be to sue or to vote in the council)'], ['Cristiano viejo, limpio de toda mala raza', 'old Christian, clean of all bad race (the oath in every enquiry into blood)'], ['Doy fe', 'I bear witness (the escribano’s last words on a page)']],
    scenes: ['He teaches from the catechism and from Mena’s formulary, side by side. “The prayers for your soul, the forms for your property.”', '“Cristiano viejo.” He hesitates over it. “I swore it myself, for my ordination. My grandmother was a convert. Nobody asked.”', '“The law speaks Castilian and does not listen in any other tongue. Learn it, and you can at least hear what it decides about you.”', '“Doy fe. With those two words Mena makes things true. Be careful of men who can do that, including me.”'] } };
function ks9Short(n) { return /^(Fray|Doña|Don) /.test(n) ? n.split(' ').slice(0, 2).join(' ') : n.split(' ')[0]; }
function lg9Lesson(e) { const L = LG9_LESSON[e.v.name], S = lg9S(); if (!L) return; S.lesson ||= {}; const R = S.lesson[e.v.name] ||= { n: 0, day: -1 };
  try { const K = ks9S(); if (K.st === 'written' && K.kin !== 'owned' && ks9Mine(e)) return panel70(e.v.name.split(' ')[0], ks9P('“You have a new name and a line in their book. Let them teach you.”'), [ks9Bye]); } catch (_) {}
  if (R.day === dayCount) return toast('lg9', ks9Short(e.v.name) + ': “Enough for today. Come back tomorrow.”', 3000);
  const W = LG9_WORDS[L.t], known = (S.known[L.t] ||= []), got = []; for (const [w, g] of W) { if (got.length >= 3) break; if (!known.includes(w)) { known.push(w); got.push([w, g]); } }
  try { if (L.t === 'keilan' && typeof knowWord72 === 'function') for (const [w] of got) knowWord72(w, e.v.name); } catch (_) {}
  const ph = L.phrases[R.n % L.phrases.length], sc = L.scenes[Math.min(R.n, L.scenes.length - 1)]; R.n++; R.day = dayCount; (S.phrases ||= {})[ph[0]] = ph[1]; try { addFriend(e, 2); } catch (_) {} lg9Hit('lesson:' + L.t);
  panel70(ks9Short(e.v.name) + ' teaches you ' + lg9Name(L.t), ks9P(sc) + (got.length ? ks9P(got.map(([w, g]) => '“' + w + '”: ' + g).join('; ') + '.') : ks9P('No new words today; you go over the old ones until they sit right.')) + ks9P('A phrase: “' + ph[0] + '”, ' + ph[1] + '.') + ks9Sm('Lesson ' + R.n + '. ' + lg9Name(L.t) + ': ' + known.length + ' of ' + W.length + ' words. One lesson a day; people in ' + L.place + ' will still teach you single words.'), [['lg9lOk', 'Go on', () => closePanel()]]); }
{ const _p = lg9Page; lg9Page = function () { let h = _p.apply(this, arguments); try { const P0 = lg9S().phrases || {}, k = Object.keys(P0); let add = ''; if (k.length) add += '<p class="small"><b>Phrases</b> · ' + htmlText67(k.map(p => '“' + p + '”: ' + P0[p]).join('; ')) + '</p>'; add += '<p class="small">' + htmlText67('Teachers: Oren Clay (Keilan, Olvunsa); Antón Gbakadi (Bigbaka, the Rosary quarter); Fayitenjo (the old mainland greetings, the palenque); Isabel Wren (Tolvaana, Tavikeila); Inés Gbakadi (Meisvaana, the quarter); Fray Tomás (Castilian, Santa María).') + '</p>'; const i = h.indexOf('<h3>The Book'); h = i >= 0 ? h.slice(0, i) + add + h.slice(i) : h + add; } catch (_) {} return h; }; }

/* ---------- Castilian, and the towns outside a district ---------- */
function ks9HomeVillage(e) { try { const id = uid68(e); for (const V of phVillages()) if ((V.people || []).includes(id)) return V; let best = null, bd = 1e9; for (const V of phVillages()) { const d = Math.hypot(V.x - e.x, V.z - e.z); if (d < bd) { bd = d; best = V; } } return best; } catch (_) { return null; } }
function ks9InDistrict(V) { try { if (!V) return false; if (V.key === 'main' || V.key === 'kastila') return true; const d = phDistAt(V.x, V.z); return !!(d && phDistNamed(d)); } catch (_) { return false; } }
function ks9SpeaksCastilian(e) { try { const c = cv5Culture(e); if (c === 'kastila' || c === 'english' || c === 'french') return true; if (e.v.ks9cast != null) return e.v.ks9cast; const V = ks9HomeVillage(e), inD = ks9InDistrict(V), q = c === 'keistila' ? (inD ? 1 : .6) : c === 'keilan' ? (inD ? .7 : .15) : (inD ? .75 : .25), h = (() => { let x = 2166136261; for (const ch of String(uid68(e))) x = Math.imul(x ^ ch.charCodeAt(0), 16777619); return (x >>> 0) % 1000 / 1000; })(); e.v.ks9cast = h < q; return e.v.ks9cast; } catch (_) { return true; } }
function ks9TheirTongue(e) { try { const s = lg9Speaker(e); if (s) return s; const c = cv5Culture(e); return c === 'keilan' ? 'keilan' : c === 'keistila' ? 'tolvaana' : c === 'mainland' ? 'bigbaka' : null; } catch (_) { return null; } }
try { dialogueOpening83 = (old => function (e) { try { if (vl8On() && e && e.v && e !== P && !e.v.ks9home && !LG9_LESSON[e.v.name] && !VL8_CAST[e.v.name] && !VL8_WOODS[e.v.name] && !KST9[e.v.name] && !KS9_VOICE[e.v.name] && !bg9Of(e) && !e.ph1195 && !ks9SpeaksCastilian(e)) { /* named story people keep their own lines and their own gates */ const t = ks9TheirTongue(e); if (t && ks9Knows(t) < 3) { const W = LG9_WORDS[t] || [], w = W.length ? W[(String(uid68(e)).length + dayCount) % W.length][0] : '…'; ks9Hit('noCast'); return '“' + w + ', ' + w + '…” (No Castilian here, and you have too few words of ' + lg9Name(t) + '. A teacher can help: see the J page.)'; } } } catch (_) {} return old.apply(this, arguments); })(dialogueOpening83); } catch (err) { live3Err('ks9Cast', err); }
/* an heir who grew up outside Castilian hears the villa in pieces until the friar has taught some of it */
try { dialogueOpening83 = (old => function (e) { const r = old.apply(this, arguments); try { if (vl8On() && e && e.v && cv5Culture(e) === 'kastila' && ks9HeirTongue() !== 'castilian' && !['keistila'].includes(ks9From()) && ks9Knows('castilian') < 4 && typeof r === 'string' && Math.random() < .5) return '(You catch only some of it.) ' + r.split(' ').map((w, i) => i % 3 === 2 ? '…' : w).join(' '); } catch (_) {} return r; })(dialogueOpening83); } catch (err) { live3Err('ks9CastHeir', err); }

/* ---------- crossing one step higher: a Keistila heir written Castilian ---------- */
{ const _c = ks9Can; ks9Can = function () { return _c.apply(this, arguments) || ks9From() === 'keistila'; }; }
function ks9Up() { const S = ks9S(); return S.up || (ks9From() === 'keistila' ? 'settlers' : 'keistila'); }

{ const _p = ks9People; ks9People = function (g) { return g === 'keistila' ? 'Keistila' : _p.apply(this, arguments); }; }
{ const _m = ks9Mine; ks9Mine = function (e) { try { if (ks9From() === 'keistila') return !!(KST9[e.v.name] || cv5Culture(e) === 'keistila' || e.v.name === 'Senara Fen'); } catch (_) {} return _m.apply(this, arguments); }; }
{ const _n = ks9Need; ks9Need = function () { let n = _n.apply(this, arguments); if (ks9Up() === 'settlers') n += 3; if (ks9HeirTongue() !== 'castilian' && ks9Knows('castilian') >= 6) n -= 1; return n; }; }
/* the upward write: group, crier and square all follow the step being taken */
{ const _w = ks9Write; ks9Write = function (way) { const S = ks9S(), up = ks9Up(); if (up !== 'settlers') return _w.apply(this, arguments); S.from = S.from || 'keistila'; S.up = 'settlers'; S.way = way; S.st = 'written'; S.start = dayCount; S.kinDay = dayCount + 2; S.wordDay = dayCount; ks9SetGroup('settlers', 'written an old Christian of Castile');
  try { crier('The heir is written in the Book at Santa María as an old Christian of Castile. Doña Leonor Alcaraz sent a cake. At Tavikeila they are saying who the heir’s grandmother was.'); } catch (_) {} ks9Hit('written-up:' + way); }; }
{ const _k = ks9KinScene; ks9KinScene = function () { const S = ks9S(); if (S.up !== 'settlers') return _k.apply(this, arguments); if (S.st !== 'written' || S.kin || dayCount < S.kinDay) return; const V = vl8V(); if (!V || Math.hypot(P.x - V.x, P.z - V.z) > 26 || gameHour() < 8 || gameHour() > 18) return; S.kin = 'met'; ks9Hit('kin-up');
  panel70('In the square at Santa María', ks9P('Your grandmother has walked down from Olvunsa in her goatskin, with figs and a pot of her own, to see where you live now. She calls you by your Keistila name across the square. Leonor Alcaraz and the alcalde’s clerk are at the rollo. They turn, and look at you.') + ks9P('“A woman from the woods,” Leonor says pleasantly. “Do you know her, my dear?”'), [
    ['ks9ku1', '“I have never seen her.”', () => ks9Done('Your grandmother puts the pot down at the foot of the rollo and walks home up the Camino de la Caña. Leonor sends the pot to the friar’s kitchen.', () => { S.kin = 'denied'; try { for (const o of villagers()) if (ks9Mine(o)) addFriend(o, -6); } catch (_) {} })],
    ['ks9ku2', '“My grandmother.” And take the pot.', () => ks9Done('Leonor smiles and says nothing, which is worse. By evening the villa knows the old Christian has a Keilan grandmother. The Book still says Castilian.', () => { S.kin = 'owned'; ch9S().honra = Math.max(0, ch9S().honra - 20); try { for (const o of villagers()) if (ks9Mine(o)) addFriend(o, 6); } catch (_) {} })],
    ['ks9ku3', 'Walk into the chapel', () => ks9Done('When you come out, the figs are on the chapel step and your grandmother is gone.', () => { S.kin = 'silent'; ch9S().honra = Math.max(0, ch9S().honra - 8); })]]); }; }
{ const _f = ks9Friar; ks9Friar = function (e) { const S = ks9S(); if (ks9Up() !== 'settlers' || S.st === 'crossing') return _f.apply(this, arguments); if (ks9Knows('castilian') < 4 && ks9HeirTongue() !== 'castilian' && ks9From() !== 'keistila') return panel70('Fray Tomás', ks9P('“First the catechism, in Castilian. Come to my lessons.”'), [ks9Bye]);
  panel70('Fray Tomás', ks9P('“You want me to write you an old Christian of Castile, with no Keilan grandmother in the line?” He is quiet. “I can write that you confessed and kept the sacraments as a Castilian does. What the town remembers is another matter.”') + ks9Sm(ks9Need() + ' days of the Castilian life: no Tolvaana where Castilians can hear, Mass at Santa María, not Tavikeila. Your Keistila neighbours will see it.'),
    [['ks9fu', 'Begin', () => { closePanel(); S.from = 'keistila'; S.up = 'settlers'; S.st = 'crossing'; S.way = 'baptism'; S.kept = 0; S.keptDay = dayCount; S.start = dayCount; toast('ks9', ks9Need() + ' days of the Castilian life, and Fray Tomás will write you an old Christian.', 5000); }], ks9Bye]); }; }
{ const _m = ks9MenaClean; ks9MenaClean = function (e) { const S = ks9S(); if (ks9Up() !== 'settlers') return _m.apply(this, arguments); panel70('Andrés Mena', ks9P('“An old Christian. That is a page with a grandmother torn out of it.” Mena names his price without looking up: eighty coins.') + ks9Sm('A forged line, and a bigger lie than the last step: the judge reads books, and Tavikeila remembers grandmothers.'), [['ks9mu', 'Pay eighty coins', () => { if ((law.purse || 0) < 80) return toast('ks9', 'You do not have eighty coins.', 3000); closePanel(); law.purse -= 80; S.forged = true; S.up = 'settlers'; S.from = 'keistila'; ks9Write('book'); }], ks9Bye]); }; }
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || !tgtEnt || tgtEnt.type !== 'villager' || !vl8On()) return o; const e = tgtEnt, n = e.v.name, S = ks9S(), add = (lab, fn, ic) => o.splice(1, 0, { n: lab, ic: ic || '✎', fn, live1193: 1 });
  if (LG9_LESSON[n]) add('Take today’s lesson in ' + lg9Name(LG9_LESSON[n].t), () => lg9Lesson(e));
  if (S.st === 'written' && S.up === 'settlers' && ks9Mine(e) && (n === 'Isabel Wren' || n === 'Juan Moss')) add('Ask to come back to Tavikeila', () => ks9Home(e), '⌂');
  if (n === 'Tomás Gbakadi') { const T = ks9S().tom ||= {}; if (!T.st && ks9S().ant.st && dayCount >= (ks9S().ant.day || 0) + 3) add('Ask Tomás what he wants', () => ks9Tomas(e), '⚔'); }
} catch (err) { live3Err('ks9bActs', err); } return o; }, { id: 'claudeA/ks9bacts', owner: 'claudeA', order: 119815 });
/* the step home from Castilian goes back to Keistila, not further */
{ const _h = ks9Home; ks9Home = function (e) { const S = ks9S(); if (S.up === 'settlers') S.from = 'keistila'; return _h.apply(this, arguments); }; }

/* ---------- colour in charm ---------- */
{ const _o = ch9Odds; ch9Odds = function (e, kind) { let p = _o.apply(this, arguments); try { const c = cv5Culture(e), b = ks9Band(P), mine = ks9Mine(e), W = ch9Ways(), ways = ['castilian', 'keilan', 'bigbaka'].filter(w => W[w]).length;
  if (c === 'keistila') p += b === 'light' ? .06 : b === 'dark' ? -.09 : 0; /* Keistila families want a lighter match */
  else if (c === 'kastila') p += b === 'light' ? .05 : b === 'dark' ? -.07 : 0; /* Castilian patrons favour lighter faces */
  else if (c === 'keilan' && !mine) p += b === 'light' ? -.05 : b === 'dark' ? .02 : 0; /* Olvunsa distrusts a Castilian face */
  else if ((c === 'mainland' || bg9Of(e)) && !mine) p += b === 'light' ? -.04 : b === 'dark' ? .03 : 0;
  if (b === 'dark' && ways) p += .07 + (W.bigbaka && cv5Me().sex === 'f' ? .03 : 0); /* “they look at your face first; make them remember your voice” */
  } catch (_) {} return Math.max(.03, Math.min(.92, p)); }; }
/* Gaspar: a mulatto soldier of the Italian wars; Juana: the best on the island; both say so */
try { CH9_MENTOR.m.title = 'Gaspar de Úbeda, a mulatto soldier of the Italian wars and vihuela player'; } catch (_) {}
setInterval(() => { try { if (!running || !vl8On()) return; const g = ch9MentorE && ch9MentorE('m'); if (g && !g.v.ks9tone) { g.v.ks9tone = 1; const d = dnaOf(g); d.skinRGB = [.42, .29, .2]; d.hair = Object.assign({}, d.hair || {}, { col: 0 }); d._v = (d._v || 0) + 1; } } catch (_) {} }, 6000);
Object.assign(KS9_VOICE, {
  'Gaspar de Úbeda': ['My mother was a Black woman of Úbeda, my father a captain who never said my name. In Italy nobody asked. They asked who could talk a gate open. I could.', 'A face like mine walks into a room and the room has already decided. So you make them decide again. That is all charm is.', 'Violante teaches the ladies to be looked at. I teach men to be listened to. Juana, in the quarter, teaches both, and better.'],
  'Violante Ruiz': ['If you want the best on this island, go to the Rosary quarter and ask for Juana Kasolwoyi. I will deny I said so.', 'A pale face opens doors in Seville. Here it opens the first door. After that you must talk like everyone else.'],
  'Juana Kasolwoyi': ['They look at your face first. Make them remember your voice.', 'Doña Violante sends me her hopeless cases. She thinks I do not know. I send her back women who could talk a bishop out of his ring.', 'The girls fight over who has the lighter baby, as if the baby will be written for them. I slap them both.'] });

/* ---------- Nali bi-Somu: the most dangerous of the Pale; officials follow her by night ---------- */
setInterval(() => { try { if (!running || !kg9On() || !vl8On()) return; const K = kg9S(), S = ks9S(); if (K.date || S._nali === dayCount) return; S._nali = dayCount; const h = gameHour(); if (h < 17) return;
  for (const k in K.off) { const O = K.off[k]; if (O.st !== 'here' || dayCount - O.arrive < 3 || Math.random() > .3) continue; K.date = { k, day: dayCount, bait: 'supper', alone: true, chap: null, nali: true }; ks9Hit('nali');
    crier(KG9_OFF[k].name + ' was seen at dusk on the woods path, walking behind a tall woman in a blue wrap. He did not look as if he minded.');
    toast('kg9', 'Nali bi-Somu has brought ' + KG9_OFF[k].name + ' to the woods. Supper at the Quiet Hearth tonight: be there, or the Pale will decide without you.', 7000); break; } } catch (err) { live3Err('ks9Nali', err); } }, 9000);
{ const _l = kg9LureOdds; kg9LureOdds = function (e) { let p = _l.apply(this, arguments); try { if (ch9S().naliTaught) p += .12; } catch (_) {} return Math.max(.03, Math.min(.95, p)); }; }
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || !tgtEnt) return o; const e = tgtEnt; if (!e.v || e.v.name !== 'Nali bi-Somu') return o; const pale = (() => { try { return isPalePlayer71() || phPass(); } catch (_) { return false; } })();
  if (pale && cv5Me().sex === 'f' && !ch9S().naliTaught) o.splice(1, 0, { n: 'Ask Nali how she brings them to the table', ic: '☾', live1193: 1, fn: () => panel70('Nali bi-Somu', ks9P('“Malon do?” she asks, as she always does. Then, in Castilian: “By day a Castilian will not look at me twice. By night he cannot stop looking. He thinks it is his own idea. Let him think so.”') + ks9P('“Walk ahead of him, never beside. Stop where the path forks, as if you were deciding. He will decide for you.”') + ks9Sm('Nali’s way: your lure works much better from now on.'), [['ks9nl', 'Go on', () => { closePanel(); ch9S().naliTaught = dayCount; ks9Hit('naliTaught'); }]]) }); } catch (err) { live3Err('ks9NaliAct', err); } return o; }, { id: 'claudeA/ks9nali', owner: 'claudeA', order: 119816 });

/* ---------- Tomás Gbakadi joins the moreno company ---------- */
function ks9Tomas(e) { const T = ks9S().tom ||= {}, A = ks9S().ant.st;
  panel70('Tomás Gbakadi', ks9P('“Hernán Ortiz is mustering a company of morenos to watch the landing. Boys my age can go as drummers. Father drums for the Rosary; I can drum for the King.”') + ks9P(A === 'split' ? '“Inés has the Book. I will have something the Book cannot take away.”' : A === 'both' ? '“The Book says I am of two hearths. The muster sergeant took one look and put me with the morenos. So be it.”' : '“Mena wrote me pardo. The company will write me moreno. At least they will write me as a soldier.”') + ks9Sm('Free men of colour served the Crown in their own militia companies from the 1550s, pardos and morenos mustered apart. Service brought arms, a fuero and some standing; it rarely changed what the Book said.'), [
    ['ks9t1', 'Speak to Hernán Ortiz for him', () => { const h = vl8E('Hernán Ortiz'), ok = !h || friendOf(h) >= 3 || ch9S().honra >= 50; ks9Done(ok ? 'Hernán looks the boy over. “Morenos at the back, drum on the left. Muster at dawn on Sundays.” Tomás runs all the way back to the quarter.' : '“I do not take boys on a stranger’s word.” Hernán turns away. Tomás goes to the muster anyway, the next Sunday, and is taken because they are short.', () => { T.st = 'drum'; T.day = dayCount; try { addFriend(e, 8); } catch (_) {} }); }],
    ['ks9t2', 'Ask Antón first', () => ks9Done('Antón is quiet a long time. “A moreno company is the only door the Crown leaves open for him. Let him walk through it.” He gives Tomás his old drumsticks.', () => { T.st = 'drum'; T.day = dayCount; try { addFriend(e, 6); const a = ks9E('Antón Gbakadi'); if (a) addFriend(a, 4); } catch (_) {} })],
    ['ks9t3', 'Tell him he is too young', () => ks9Done('“Everyone says that. The overseer did not say it when he put me at the kettles.” He will ask again.', () => { T.asked = dayCount; })], ks9Bye]); }
setInterval(() => { try { if (!running || !vl8On()) return; const T = ks9S().tom; if (!T || T.st !== 'drum' || dayCount < T.day + 6 || T._c === dayCount) return; T._c = dayCount;
  T.st = 'pike'; T.pikeDay = dayCount; ks9Hit('tomasPike'); crier('Sails off the landing at dawn: corsairs, three boats. The pardo company held the left, the morenos the beach. Tomás Gbakadi, the drummer boy, dropped his drum and picked up a dead man’s pike, and held. Hernán Ortiz has written him a pikeman of the moreno company.');
  try { const t = ks9E('Tomás Gbakadi'); if (t) { t.v.ks9home = [t.v.ks9home[0], t.v.ks9home[1], 'Cleaning a pike outside his father’s house']; t.v.age = Math.max(t.v.age || 12, 15); } } catch (_) {} } catch (err) { live3Err('ks9Tom', err); } }, 8000);
{ const _k = ks9Kid; ks9Kid = function (e) { const T = ks9S().tom || {}; if (T.st === 'pike' || T.st === 'drum') { const isT = e.v.name === 'Tomás Gbakadi'; const L = isT ? (T.st === 'pike' ? ['“Mena says he could write me of two hearths now, because I bled for the King. I told him to write me moreno and spell it right.”', '“The pardos in the company still march in front. In the boats they were behind us.”', '“Father cried. He says it was the smoke.”'] : ['“Morenos at the back, drum on the left. I am the loudest drum they have.”']) : (T.st === 'pike' ? ['“The Tavikeila girls asked me if the pikeman is my brother. I said yes. I said it loudly.”', '“Tomás has a cord on his shoulder now. I have a line in a book. I know which one I would rather have.”'] : ['“Tomás drums at the muster now. Mother pretends not to watch.”']);
  return panel70(e.v.name.split(' ')[0], ks9P(live3Pick(L, 'ks9tom' + isT)), [ks9Bye]); } return _k.apply(this, arguments); }; }
{ const _b = tk3Bark; tk3Bark = function (e) { try { if (vl8On() && e && e.v && Math.random() < .15 && ks9S().tom && ks9S().tom.st === 'pike') return { line: live3Pick(['The Gbakadi boy held the beach with a pike. A moreno. Hernán wrote it down himself.', 'They say the corsairs ran from a twelve-year-old with a pike. They say he is fifteen. They say a lot.'], 'ks9tb') }; } catch (_) {} return _b.apply(this, arguments); }; }
{ const _q = map8Quests; map8Quests = function () { const Q = _q.apply(this, arguments); try { const T = ks9S().tom || {}, t = ks9E('Tomás Gbakadi'); if (t && !T.st && ks9S().ant.st && dayCount >= (ks9S().ant.day || 0) + 3) Q.push({ id: 'ks9:tom', title: 'The drummer boy', step: 'Tomás Gbakadi wants something. Ask him.', x: t.x, z: t.z, kind: 'side', person: t }); } catch (_) {} return Q; }; }

/* ===================== [CLAUDEA PASS v119.9] END ===================== */
try { Object.assign(RELEASE83, { version: 119, point: 9, label: '119.9 · Datas and Tracks', source: 'v119.9-claudeA' }); } catch (_) {}
/* ===================== [MERGE PASS v119.9-2] (owner lead) =====================
   Played pass on the merged build (Claude A 119.9 game + Codex 119.9 music), phone landscape 844x390. Found and fixed here,
   each as a hook so no other owner's block is edited. Details in docs/HANDOFF-v119.9-2-merge.md. */
const MP1199 = { hits: {} }; window.MP1199 = MP1199;
/* 1. Day one: a Keilan morning greeting said "You slept under a roof. That is a start." before the steward had slept anywhere.
      Lines that need a night behind them are held back until the first night has passed. */
const MP1199_AFTER_NIGHT = /slept under a roof/i;
function mp1199FirstDay() { try { if (typeof campaignOn70 === 'function' && campaignOn70()) return dayCount <= (CAMP70.started || 0); return dayCount <= 1; } catch (_) { return false; } }
{ const _f = tk3From; tk3From = function (o, w, extra) { const L = _f.apply(this, arguments); if (!L || !mp1199FirstDay()) return L; const L2 = L.filter(x => !MP1199_AFTER_NIGHT.test(x)); if (L2.length < L.length) MP1199.hits.firstDay = (MP1199.hits.firstDay || 0) + 1; return L2.length ? L2 : L; }; }
/* 2. The objective card: on a phone held sideways the card (title + three lines) sat on top of the compass row for the whole
      chapter while the Quest Guide at the bottom already said where to go. Like RDR2's objective, the full card now shows when
      the step changes or the card comes back after a scene or menu, then folds to its title after 9 s on screen. The Dark Path list stays open. */
const MP1199_OBJ = { k: null, t: 0, quiet: false };
{ const _o = objectiveTick837; objectiveTick837 = function () { const r = _o.apply(this, arguments);
  try { const el = document.getElementById('obj837'); if (!el || el.classList.contains('hidden') || el.classList.contains('dark108') || !el.getClientRects().length) { if (el) el.classList.remove('quiet1199'); MP1199_OBJ.k = null; return r; }
    const now = performance.now(), k = el.dataset.k || el.textContent; /* the clock starts when the card is really on screen (not under a scene or the notebook) */
    if (k !== MP1199_OBJ.k) { MP1199_OBJ.k = k; MP1199_OBJ.t = now; el.classList.remove('quiet1199'); }
    else if (!el.classList.contains('quiet1199') && now - MP1199_OBJ.t > 9000) { el.classList.add('quiet1199'); MP1199.hits.fold = (MP1199.hits.fold || 0) + 1; }
  } catch (err) { logErr && logErr(err && err.message, 'mp1199obj'); } return r; }; }
{ const st = document.createElement('style'); st.textContent = '#obj837.quiet1199 p{display:none!important}#obj837.quiet1199{padding-bottom:7px!important}#obj837.quiet1199 b{margin-bottom:0!important}'; document.head.appendChild(st); }
/* ===================== [MERGE PASS v119.9-2] END ===================== */
/* ===================== [CREATIVE v120] BEGIN (owner lead) =====================
   Jessie, 30 Nov 2026: Creative Mode rebuilt to fit the game it has become. Everything is free and unlocked; the island's people
   can be made to any mix (up to 7+ peoples through great-grandparents) with a spawn item or a village spawner; anyone can have a
   child; laws are set for the island and per ward; dangers and story systems have their own switches; events can be called with a
   size dial; time can be skipped by days or years; you can possess anyone; census, family trees, maps and a chronicle show what
   your choices did; groups that share a town court, marry and mix by themselves (canon consent rules), and new communities form;
   the town can grow by itself in the style you built. Reached by the Creator's wheel (hold the touchpad, or C on a keyboard) and
   the Creative page in the pause menu. Starts from a scenario: classic sandbox, First Light's Ash Vale, the conquest, the heir's time.
   Every piece of the live score has a way to be heard: spawned people carry the exact identity HearthSharedMusic reads.
   Save: extSave d.cmx120. Debug: window.CMX120. */
const CMX = { v: 1, hits: {}, log: [], spawners: {}, mix: null, law: null, sw: null, grow: null, goals: {}, story: false, dial: 2, hourKey: -1, day: -1, comm: {}, couples: 0, born: 0, seen: {}, music: {} };
window.CMX120 = CMX;
function cmxHit(k) { CMX.hits[k] = (CMX.hits[k] || 0) + 1; }
function cmxOn() { try { return running && isCreative() && !(typeof demo94IsSandbox === 'function' && demo94IsSandbox()); } catch (_) { return false; } } /* v120.1: never in the title's living sandbox */
function cmxErr(w, err) { try { logErr && logErr((err && err.message) || String(err), 'cmx:' + w); } catch (_) {} }
function cmxH(s) { return htmlText67(s); }
function cmxR(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function cmxPick(a, r) { return a[Math.floor((r ? r() : Math.random()) * a.length) % a.length]; }

/* ---------- the peoples ---------- */
/* cu: the character creator's people (CU_PEOPLE) for looks; look: which of its three looks; tongue: first tongue of someone raised in it */
const CMX_G = {
  keilan: { n: 'Keilan', kind: 'founding', cu: 'keilan', tongue: 'keilan', lean: -85 },
  castilian: { n: 'Castilian', kind: 'founding', cu: 'castilian', tongue: 'castilian', lean: 85 },
  french: { n: 'French', kind: 'founding', cu: 'french', tongue: 'french', lean: 70 },
  english: { n: 'English', kind: 'founding', cu: 'english', tongue: 'english', lean: 70 },
  ndasaro: { n: 'Ndasaro', kind: 'founding', cu: 'mainland', look: 0, tongue: 'saro', lean: 10 },
  talowe: { n: 'Tálowe', kind: 'founding', cu: 'mainland', look: 1, tongue: 'talo', lean: 10 },
  hirombe: { n: 'Hirombe', kind: 'founding', cu: 'mainland', look: 2, tongue: 'hiromb', lean: 10 },
  bigbaka: { n: 'Bigbaka', kind: 'community', cu: 'mainland', tongue: 'bigbaka', lean: 10, of: ['ndasaro', 'talowe', 'hirombe'] },
  keistila: { n: 'Keistila', kind: 'community', cu: 'keistila', tongue: 'castilian', lean: 0, of: ['keilan', 'castilian'] },
  nasi: { n: 'Vaana Nasi', kind: 'community', cu: 'nasi', tongue: 'keilan', lean: -40, of: ['keilan', 'ndasaro'] },
  ladino: { n: 'Ladino', kind: 'community', cu: 'mainland', tongue: 'castilian', lean: 30, of: ['castilian', 'ndasaro'] },
  meiskeila: { n: 'Meiskeila', kind: 'community', cu: 'nasi', tongue: 'keilan', lean: -20, of: ['keilan', 'keistila', 'talowe'] }
};
const CMX_ORDER = ['keilan', 'castilian', 'french', 'english', 'ndasaro', 'talowe', 'hirombe', 'bigbaka', 'keistila', 'nasi', 'ladino', 'meiskeila'];
const CMX_TONGUE = { keilan: 'Keilan', castilian: 'Castilian', french: 'French', english: 'English', saro: 'Saro', talo: 'Tálo', hiromb: 'Hiromb', bigbaka: 'Bigbaka', tolvaana: 'Tolvaana' };
const CMX_MAINLAND = ['ndasaro', 'talowe', 'hirombe'];
const CMX_CLASS = {
  auto: { n: 'From the family', rank: null },
  noble: { n: 'Noble or hidalgo', rank: 3 }, settler: { n: 'Settler farmer', rank: 0 }, artisan: { n: 'Artisan', rank: 1 }, clergy: { n: 'Clergy', rank: 2 },
  keeper: { n: 'Hearth keeper (island land)', rank: 1 }, commoner: { n: 'Island commoner', rank: 0 },
  enslaved: { n: 'Enslaved', rank: null }, freed: { n: 'Freed, with a carta', rank: -1 }
};
const CMX_NAMES = {
  french: { f: ['Jehanne', 'Marguerite', 'Perrette', 'Isabeau', 'Guillemette', 'Colette', 'Agnès', 'Alix'], m: ['Jehan', 'Guillaume', 'Pierre', 'Colin', 'Thibaut', 'Gauvain', 'Robin', 'Étienne'], s: ['Lefèvre', 'Mercier', 'Boucher', 'Duval', 'Le Breton', 'Caron', 'Morel', 'Giraud'] },
  english: { f: ['Agnes', 'Joan', 'Alice', 'Margery', 'Isabel', 'Cecily', 'Maud', 'Edith'], m: ['John', 'Thomas', 'William', 'Richard', 'Walter', 'Hugh', 'Robert', 'Geoffrey'], s: ['Fletcher', 'Ward', 'Cooper', 'Thatcher', 'Holt', 'Archer', 'Barker', 'Wright'] },
  castilian: { f: ['Juana', 'Catalina', 'Isabel', 'Leonor', 'Beatriz', 'Inés', 'María', 'Teresa'], m: ['Juan', 'Pedro', 'Diego', 'Alonso', 'Gonzalo', 'Rodrigo', 'Fernando', 'Martín'], s: ['García', 'Pérez', 'Ruiz', 'Navarro', 'Ortiz', 'Herrera', 'Molina', 'Castro'] },
  keilan: { f: ['Vastarei', 'Samelin', 'Ralena', 'Tesenai', 'Ivena', 'Koru', 'Melai', 'Tavira', 'Olvena', 'Kesira', 'Namei', 'Sevai', 'Tolai', 'Ruvena'], m: ['Lakemon', 'Olvukos', 'Kesu', 'Tamoki', 'Ravun', 'Esenai', 'Kolvat', 'Teru', 'Vasun', 'Kelmo', 'Tavun', 'Orvei', 'Samun', 'Lekai'], s: ['of the Reed hearth', 'of the Fen hearth', 'of the Moss hearth', 'of the Vale hearth', 'of the Wren hearth', 'of the Clay hearth', 'of the Shore hearth', 'of the Ridge hearth'] }
};
function cmxName(g, sex, seed) {
  const r = cmxR(seed); try { if (CMX_MAINLAND.includes(g)) { const n = p118NameFor(g, sex, seed); if (n && n.full) return n.full; } if (g === 'bigbaka') { const n = p118NameFor('bigbaka', sex, seed); if (n && n.full) return n.full; } } catch (_) {}
  const key = g === 'keistila' || g === 'ladino' ? 'castilian' : g === 'nasi' || g === 'meiskeila' ? 'keilan' : CMX_NAMES[g] ? g : 'castilian';
  const N = CMX_NAMES[key], taken = n => villagers().some(e => e.v && e.v.name === n); let name = '';
  for (let i = 0; i < 12; i++) { name = cmxPick(N[sex === 'f' ? 'f' : 'm'], r) + ' ' + cmxPick(N.s, r); if (!taken(name)) return name; }
  const base = name; let k = 2; while (taken(name)) name = base.replace(/^(\S+)/, '$1 ' + ['the younger', 'the elder', 'the third', 'the fourth'][Math.min(3, k++ - 2)]);
  return name;
}

/* ---------- looks for one person of one people (a ghost ancestor) ---------- */
function cmxLook(d, g, r) {
  const G = CMX_G[g] || CMX_G.castilian, fem = d.frame < .5;
  if (G.cu === 'french' || G.cu === 'english') {
    const sk = G.cu === 'english' ? cmxPick([0, 0, 1, 1, 2], r) : cmxPick([0, 1, 1, 2, 3], r); delete d.skinRGB; d.skin = clamp((sk + r() * .6) / 9, 0, 1);
    d.hair = Object.assign({}, d.hair || {}, { col: G.cu === 'english' ? cmxPick([1, 2, 3, 4, 5, 7, 8], r) : cmxPick([0, 1, 1, 2, 3, 4, 7], r) }); d.eye = cmxPick([0, 1, 2, 3, 3, 4], r);
    [d.ethAf, d.ethAs, d.ethEu] = [.01, .01, .98]; d.freckles = G.cu === 'english' && r() < .35 ? .3 + r() * .5 : d.freckles || 0; return d;
  }
  const Pp = (typeof CU_PEOPLE !== 'undefined' && CU_PEOPLE.find(p => p.k === G.cu)) || null; if (!Pp) return d;
  const L = Pp.looks[G.look != null ? G.look : Math.floor(r() * Pp.looks.length)] || Pp.looks[0];
  if (L.rgb) { const j = (r() - .5) * .1; d.skinRGB = L.rgb.map(v => clamp(v * (1 + j), 0, 1)); d.skin = .6; } else { delete d.skinRGB; d.skin = clamp((L.sk + r() * 1.6 - .8) / 9, 0, 1); }
  d.hair = Object.assign({}, d.hair || {}, { style: fem ? L.hf : L.hm, col: G.cu === 'castilian' ? cmxPick([0, 1, 1, 2, 3, L.hc], r) : (r() < .85 ? L.hc : 1) });
  d.eye = G.cu === 'castilian' ? cmxPick([0, 0, 1, 2, 3, L.e], r) : (r() < .7 ? L.e : 6); if (G.cu !== 'castilian') d.freckles = 0;
  const w = Pp.eth.map(v => Math.max(0, v + (r() - .5) * .1)), s = w[0] + w[1] + w[2]; [d.ethAf, d.ethAs, d.ethEu] = w.map(v => v / s);
  return d;
}
function cmxGhost(g, sex, seed) {
  const r = cmxR(seed); const d = randomDNA(sex); cmxLook(d, g, r); d.cmxG = g; d.uid = 900000000 + Math.floor(r() * 99999999);
  try { LIN119.widen(d, 'cmx:' + seed); } catch (_) {}
  try { LIN119.S.seen.set(Number(d.uid), d); } catch (_) {} return d;
}
function cmxBreed(A, B, sex, seed) {
  const c = randomDNA(sex); c.uid = 900000000 + Math.floor(cmxR(seed)() * 99999999);
  try { LIN119.mix(c, A, B, {}); } catch (err) { try { const k = inheritDNA(A, B, sex); Object.assign(c, k, { uid: c.uid }); } catch (_) {} }
  c.parents = [A.uid, B.uid]; c.cmxG = null; try { LIN119.S.seen.set(Number(c.uid), c); } catch (_) {} return c;
}

/* ---------- a mix: shares of peoples, an optional hand-set tree, how they were raised, class ---------- */
function cmxMixDefault() {
  return { shares: { keilan: 34, french: 33, bigbaka: 33 }, tree: { p: [null, null], gp: [null, null, null, null], ggp: Array(8).fill(null) }, cls: 'auto', raised: 'auto', sex: 'any', age: [18, 45], kids: false, pale: 'none', every: 1, cap: 12 };
}
function cmxSlots(shares, r) {
  const ks = Object.keys(shares).filter(k => shares[k] > 0 && CMX_G[k]); if (!ks.length) return Array(8).fill('castilian');
  const tot = ks.reduce((a, k) => a + shares[k], 0), raw = ks.map(k => [k, shares[k] / tot * 8]); const out = [];
  for (const [k, v] of raw) for (let i = 0; i < Math.floor(v); i++) out.push(k);
  const rest = raw.map(([k, v]) => [k, v - Math.floor(v)]).sort((a, b) => b[1] - a[1]); let i = 0; while (out.length < 8) out.push(rest[i++ % rest.length][0]);
  for (let j = out.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [out[j], out[q]] = [out[q], out[j]]; } return out;
}
/* the family tree for one new person: 8 great-grandparents, 4 grandparents, 2 parents, then them */
function cmxTree(mix, seed) {
  const r = cmxR(seed), T = mix.tree || {}; const ggp = cmxSlots(mix.shares, r).map((g, i) => (T.ggp && T.ggp[i]) || g);
  const gp = [0, 1, 2, 3].map(i => (T.gp && T.gp[i]) || null), p = [0, 1].map(i => (T.p && T.p[i]) || null);
  const anc = {}; const add = (g, w) => { anc[g] = (anc[g] || 0) + w; };
  for (let i = 0; i < 2; i++) { if (p[i]) { add(p[i], .5); continue; } for (let j = 0; j < 2; j++) { const gi = i * 2 + j; if (gp[gi]) add(gp[gi], .25); else { add(ggp[gi * 2], .125); add(ggp[gi * 2 + 1], .125); } } }
  return { ggp, gp, p, anc, seed };
}
function cmxTop(anc) { return Object.entries(anc).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
function cmxRaisedAuto(t) {
  const side = i => t.p[i] || (t.gp[i * 2] && t.gp[i * 2] === t.gp[i * 2 + 1] ? t.gp[i * 2] : null) || cmxTop(cmxSideAnc(t, i))[0];
  const a = side(0), b = side(1); if (a === b) return a; const s = new Set([a, b]);
  const is = k => s.has(k), main = [...s].some(k => CMX_MAINLAND.includes(k) || k === 'bigbaka');
  if (is('keilan') && is('castilian')) return 'keistila'; if (is('keilan') && main) return 'nasi'; if (is('castilian') && main) return 'ladino';
  if ([...s].every(k => CMX_MAINLAND.includes(k) || k === 'bigbaka')) return 'bigbaka'; if (is('keistila') && main) return 'meiskeila';
  return a; /* the mother's people raise the child */
}
function cmxSideAnc(t, i) { const o = {}; for (let j = 0; j < 2; j++) { const gi = i * 2 + j; if (t.gp[gi]) o[t.gp[gi]] = (o[t.gp[gi]] || 0) + .5; else { o[t.ggp[gi * 2]] = (o[t.ggp[gi * 2]] || 0) + .25; o[t.ggp[gi * 2 + 1]] = (o[t.ggp[gi * 2 + 1]] || 0) + .25; } } return o; }
function cmxAncText(anc) { return cmxTop(anc).map(k => Math.round(anc[k] * 100) + '% ' + (CMX_G[k] ? CMX_G[k].n : k)).join(' · '); }

/* ---------- identity: what the game, the law and the music read ---------- */
function cmxIdentity(e, raised, anc, cls, know) {
  const G = CMX_G[raised] || CMX_G.castilian, v = e.v; v.cmx = Object.assign(v.cmx || {}, { raised, anc, cls, made: dayCount });
  /* the music (HearthSharedMusic.identity) and the peoples system (f118Group) */
  try { delete v.nc3; } catch (_) {} if (raised === 'french') v.nc3 = Object.assign(v.nc3 || {}, { nat: 'fr' }); if (raised === 'english') v.nc3 = Object.assign(v.nc3 || {}, { nat: 'en' });
  try {
    if (CMX_MAINLAND.includes(raised)) p118Set(e, { people: raised, origin: raised, own: v.name.split(' ')[0], ownFull: v.name, imposed: v.name, faith: 'own', together: 0, arrived: dayCount, tongue: PEOPLES118[raised] ? PEOPLES118[raised].lang : CMX_TONGUE[G.tongue] });
    else if (['bigbaka', 'nasi', 'ladino', 'meiskeila'].includes(raised)) p118Set(e, { people: raised, origin: cmxTop(anc).find(k => CMX_MAINLAND.includes(k)) || 'ndasaro', own: v.name.split(' ')[0], faith: 'own', bigbaka: raised === 'bigbaka', arrived: dayCount, tongue: CMX_TONGUE[G.tongue] });
    else if (v.p118) delete v.p118;
  } catch (err) { cmxErr('p118', err); }
  try { const lean = raised === 'keistila' ? 0 : G.lean; v.idn118 = Object.assign(v.idn118 || {}, { lean, born: raised === 'keistila' ? 'keistila' : raised === 'keilan' ? 'keilan' : CMX_MAINLAND.includes(raised) ? 'mainland118' : 'kastila' }); if (CMX_MAINLAND.includes(raised)) v.idn118.mainland118 = raised; const dn = dnaOf(e); if (dn) dn.idn118 = v.idn118; } catch (_) {}
  /* tongues: the one they were raised in, plus what each side of the family spoke at home */
  const K = know || {}; K[G.tongue] = 100; for (const [k, w] of Object.entries(anc)) { const t = CMX_G[k] && CMX_G[k].tongue; if (t && t !== G.tongue) K[t] = Math.max(K[t] || 0, Math.round(25 + w * 90)); }
  v.cmxT = { first: G.tongue, know: K };
  try { if (typeof tongues72 === 'function' && tongues72()) storeTongue72(e, { first: G.tongue === 'keilan' ? 'keilan' : G.tongue === 'castilian' ? 'castilian' : 'other', otherName: CMX_TONGUE[G.tongue] || G.tongue, keilan: K.keilan || 0, castilian: K.castilian || 0, shore: 0 }); else v.tongue72 = { first: G.tongue === 'keilan' ? 'keilan' : G.tongue === 'castilian' ? 'castilian' : 'other', otherName: CMX_TONGUE[G.tongue] || G.tongue, keilan: K.keilan || 0, castilian: K.castilian || 0, shore: 0 }; } catch (_) {}
  cmxClass(e, cls, raised);
}
function cmxClassAuto(raised, r) {
  if (raised === 'keilan' || raised === 'nasi') return r() < .25 ? 'keeper' : 'commoner'; if (raised === 'castilian') return r() < .08 ? 'noble' : r() < .2 ? 'artisan' : 'settler';
  if (raised === 'french' || raised === 'english') return r() < .25 ? 'artisan' : 'settler'; if (CMX_MAINLAND.includes(raised)) return 'freed'; return r() < .3 ? 'artisan' : 'settler';
}
function cmxClass(e, cls, raised) {
  const v = e.v, uid = v.dna && v.dna.uid; v.cmx.cls = cls;
  try { const C = CITY112.eng, id = pid112(e); if (C && id) { const grp = raised === 'keilan' ? 'originals' : raised === 'keistila' ? 'keistila' : raised === 'ladino' ? 'ladino' : raised === 'meiskeila' ? 'meiskeila' : cls === 'enslaved' ? 'enslaved' : CMX_MAINLAND.includes(raised) || raised === 'bigbaka' || raised === 'nasi' ? 'other' : 'settlers';
      C.register(id, { group: grp }); const p = C.person(id); if (p) { const rk = CMX_CLASS[cls] && CMX_CLASS[cls].rank; if (rk != null) p.rank = rk; } C.setLegal(id, cls === 'enslaved' ? 'enslaved' : 'free', 'cmx-legal-' + id + '-' + dayCount + '-' + cls, dayCount, 'creative'); } } catch (err) { cmxErr('class', err); }
  try { const S = society72(); if (S && uid) { if (cls === 'enslaved') S.enslaved[uid] = { imposed: v.name, origin: raised, language: CMX_TONGUE[(CMX_G[raised] || {}).tongue] || 'Castilian', price: 0, bought: dayCount, owner: 'player', status: 'held', ownName: true };
      else if (cls === 'freed') S.enslaved[uid] = Object.assign(S.enslaved[uid] || { imposed: v.name, origin: raised, language: CMX_TONGUE[(CMX_G[raised] || {}).tongue] || 'Castilian', price: 0, bought: dayCount, owner: 'player', ownName: true }, { status: 'freed', redeemed: true, carta: dayCount });
      else if (S.enslaved[uid]) delete S.enslaved[uid]; } } catch (err) { cmxErr('society', err); }
  if (cls === 'clergy') v.cmx.faith = 'church'; if (cls === 'noble') v.cmx.don = true;
}

/* ---------- making a person ---------- */
function cmxSpot(x, z, r) { for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, d = (r || 2) * Math.random(); const X = clamp(x + Math.cos(a) * d, 4, SX - 4), Z = clamp(z + Math.sin(a) * d, 4, SZ - 4); const g = groundY(Math.floor(X), Math.floor(Z)); if (g > 0 && (typeof SEA === 'undefined' || g >= SEA)) return [X, g + 1, Z]; } return [x, groundY(Math.floor(x), Math.floor(z)) + 1, z]; }
function cmxSpawn(mix, x, z, o) {
  o = o || {}; const seed = 'cmx:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + dayCount + ':' + (CMX.seq = (CMX.seq || 0) + 1) + ':' + Math.random();
  const r = cmxR(seed), sex = o.sex || (mix.sex === 'f' || mix.sex === 'm' ? mix.sex : r() < .5 ? 'f' : 'm');
  const t = cmxTree(mix, seed), raised = o.raised || (mix.raised && mix.raised !== 'auto' ? mix.raised : cmxRaisedAuto(t));
  /* breed down the tree so looks really come from these ancestors (lineage v119.3 does the mixing) */
  const gg = t.ggp.map((g, i) => cmxGhost(g, i % 2 ? 'm' : 'f', seed + ':gg' + i));
  const gpD = [0, 1, 2, 3].map(i => t.gp[i] ? cmxGhost(t.gp[i], i % 2 ? 'm' : 'f', seed + ':g' + i) : cmxBreed(gg[i * 2], gg[i * 2 + 1], i % 2 ? 'm' : 'f', seed + ':gb' + i));
  const pD = [0, 1].map(i => t.p[i] ? cmxGhost(t.p[i], i ? 'm' : 'f', seed + ':p' + i) : cmxBreed(gpD[i * 2], gpD[i * 2 + 1], i ? 'm' : 'f', seed + ':pb' + i));
  const dna = cmxBreed(pD[0], pD[1], sex, seed + ':me');
  const age = o.age != null ? o.age : mix.kids ? Math.floor(r() * 12) + 2 : Math.floor(mix.age[0] + r() * Math.max(0, mix.age[1] - mix.age[0] + 1));
  const name = o.name || cmxName(raised, sex, seed);
  const [X, Y, Z] = cmxSpot(x, z, o.r || 1.8), e = spawnMob('villager', X, Y, Z);
  initVillager(e, { name, age, mood: 60, edu: age >= 14 ? 1 : 0 }); e.v.sex = sex; e.v.dna = dna; dna.uid = dna.uid || HU.uid++; e.v.dna.lin119 = e.v.dna.lin119 || { v: 1, k: 'cmx' };
  try { if (sex === 'f' && dna.beard && dna.beard !== 'none') dna.beard = 'none'; if (age < 16) dna.beard = 'none'; } catch (_) {}
  e.v.cmxTree = { ggp: t.ggp, gp: t.gp.map((g, i) => g || ('mix:' + cmxTop({ [t.ggp[i * 2]]: 1, [t.ggp[i * 2 + 1]]: 1 }).join('+'))), p: t.p.map((g, i) => g || cmxTop(cmxSideAnc(t, i)).join('+')) };
  const cls = o.cls || (mix.cls && mix.cls !== 'auto' ? mix.cls : cmxClassAuto(raised, r));
  cmxIdentity(e, raised, t.anc, cls);
  if (o.spawner) e.v.cmx.spawner = o.spawner;
  /* the Pale: a hybrid lives as a person (the census cannot tell); a full Pale One is one of the Pale */
  if (mix.pale === 'hybrid' || (mix.pale === 'some' && r() < .2)) { e.v.cmx.pale = 'hybrid'; e.v.cmx.flesh = r() < .5; e.v.hybrid120 = { flesh: e.v.cmx.flesh }; try { (CAMP70.secrets.hybrids ||= []).push(name); } catch (_) {} }
  if (mix.pale === 'pale') { const ent = cmxPaleOne(X, Z, name, dna); ents.splice(ents.indexOf(e), 1); cmxLog('pale', name + ' comes out of the trees already Pale.'); return ent; }
  try { assignHomes(); assignJobs(); } catch (_) {}
  CMX.seen[dna.uid] = 1; cmxHit('spawn');
  cmxLog('spawn', name + ' (' + cmxAncText(t.anc) + ', raised ' + (CMX_G[raised] ? CMX_G[raised].n : raised) + ', ' + (CMX_CLASS[cls] || { n: cls }).n.toLowerCase() + ') comes to live here.');
  return e;
}
function cmxPaleOne(x, z, name, dna) { const g = groundY(Math.floor(x), Math.floor(z)) + 1; const e = spawnMob('wanderer', x, g, z); try { e.turnedName = name; e.cdna = dna; e.cmx120 = 1; } catch (_) {} cmxHit('pale'); return e; }

/* ---------- the spawn item (like a Minecraft spawn egg) ---------- */
try { defI('cmx_spawn', 'Spawn a person', 'mat', { cmx: 1 }); } catch (err) { cmxErr('defI', err); }
function cmxAim(d) { const f = lookDir(), L = Math.hypot(f[0], f[2]) || 1; return [P.x + f[0] / L * (d || 3), P.z + f[2] / L * (d || 3)]; }
{ const old = doUse; doUse = function () { try { const h = held(); if (h && h.id === 'cmx_spawn' && !bmOn && !IN.on && !gp.on) { if (!isCreative()) { toast('cmx', 'The spawn item only works in Creative Mode.', 2400); return; } const [x, z] = cmxAim(3.2); const e = cmxSpawn(CMX.mix || (CMX.mix = cmxMixDefault()), x, z, {}); if (e && e.v) toast('cmx', e.v.name + ' · ' + cmxAncText(e.v.cmx.anc), 3600); return; } } catch (err) { cmxErr('use', err); } return old.apply(this, arguments); }; }

/* ---------- the village spawner: a post with a lamp; it keeps adding people with its mix until you change it ---------- */
try {
  defP('cmx_spawner', 'Village spawner', 'Creative', 1, 1, 1.9, { block: false, light: 1, emit: 7, desc: 'Creative Mode. Keeps adding people with its mix to this village: one every hour up to its limit, until you change it. Interact to set the mix: peoples, family tree, how they were raised, class, age, the Pale.' },
    [bx(0, 0, 0, .16, 1.6, .16, K.woodD), bx(0, 1.5, 0, .5, .08, .5, K.dark), bx(0, 1.58, 0, .26, .26, .26, K.flame, 1), bx(0, 1.84, 0, .34, .06, .34, K.iron), bx(0, 0, 0, .6, .1, .6, K.stoneD)]);
} catch (err) { cmxErr('defP', err); }
{ const old = bbSections113; bbSections113 = function (tab) { const out = old.apply(this, arguments); try { if (isCreative() && tab === 'tools' && PROP_TYPES.cmx_spawner) out.unshift({ title: 'Creative: people', items: [{ key: 'r:cmx_spawner', t: PROP_TYPES.cmx_spawner }] }); } catch (_) {} return out; }; }
function cmxSp(p) { const k = String(p.id); return CMX.spawners[k] || (CMX.spawners[k] = Object.assign(JSON.parse(JSON.stringify(CMX.mix || cmxMixDefault())), { on: true, made: [], last: -1 })); }
function cmxSpAlive(S) { const set = new Set(S.made); return villagers().filter(e => e.v && !e.dead && e.v.dna && set.has(e.v.dna.uid)).length; }
function cmxSpawnerTick() {
  const hk = dayCount * 24 + Math.floor(gameHour()); if (hk === CMX.hourKey) return; const steps = CMX.hourKey < 0 ? 1 : Math.min(48, hk - CMX.hourKey); CMX.hourKey = hk;
  for (const p of props) { if (p.tid !== 'cmx_spawner') continue; const S = cmxSp(p); if (!S.on) continue;
    for (let s = 0; s < steps; s++) { if (cmxSpAlive(S) >= S.cap) break; if (S.last >= 0 && hk - S.last < S.every) break; const e = cmxSpawn(S, p.cx, p.cz, { spawner: String(p.id), r: 4 }); if (e && e.v && e.v.dna) S.made.push(e.v.dna.uid); S.last = hk; } }
}
HH.on('actionsFor:filter', function (a) {
  try { if (!isCreative() || !Array.isArray(a)) return a; const t = tgt;
    if (t && t.prop && t.prop.tid === 'cmx_spawner') { const p = t.prop, S = cmxSp(p); a.length = 0; a.name = 'Village spawner'; a.icon = '';
      a.push({ n: 'Spawner settings', ic: '', fn: () => cmxMixPanel(S, 'Village spawner', () => closePanel(), p) });
      a.push({ n: 'Spawn one now', ic: '', fn: () => { const e = cmxSpawn(S, p.cx, p.cz, { spawner: String(p.id), r: 4 }); if (e && e.v && e.v.dna) S.made.push(e.v.dna.uid); } });
      a.push({ n: S.on ? 'Stop spawning (' + cmxSpAlive(S) + '/' + S.cap + ')' : 'Start spawning', ic: '', fn: () => { S.on = !S.on; toast('cmx', S.on ? 'The spawner is adding people again.' : 'The spawner has stopped.', 2200); } });
      a.push({ n: 'A child for a couple here', ic: '', fn: () => cmxCoupleChild(p.cx, p.cz, 30) });
      return a; }
    if (CMX.spirit) { a.length = 0; a.name = 'A blue light'; a.icon = ''; if (tgtEnt && !tgtEnt.dead && (tgtEnt.type === 'villager' || ['wanderer', 'husk'].includes(tgtEnt.type))) { const e = tgtEnt; a.name = e.v ? e.v.name : (e.turnedName || 'A Pale One'); a.push({ n: 'Take this body', ic: '', fn: () => cmxPossess(e) }); } return a; }
    if (tgtEnt && tgtEnt.type === 'villager' && !tgtEnt.dead && tgtEnt.v) { const e = tgtEnt, age = e.v.age ?? 30;
      if (age >= 16) { const pt = cmxPartnerOf(e); if (pt) a.push({ n: 'Have a child with ' + pt.v.name.split(' ')[0], ic: '', fn: () => cmxChild(e, pt) });
        a.push({ n: 'Have a child with you', ic: '', fn: () => cmxChild(e, 'player') }); a.push({ n: 'Have a child with someone nearby…', ic: '', fn: () => cmxChildPick(e) }); }
      a.push({ n: 'Possess ' + e.v.name.split(' ')[0], ic: '', fn: () => cmxPossess(e) });
      a.push({ n: 'Family and ancestry', ic: '', fn: () => cmxPersonPanel(e, closePanel) }); }
  } catch (err) { cmxErr('actions', err); } return a;
}, { id: 'actionsFor@creative120', owner: 'lead', order: 120000 });

/* ---------- children ---------- */
function cmxPartnerOf(e) { try { const id = e.v.partner66; if (id != null) { const o = villagers().find(q => q !== e && !q.dead && uid68(q) === id); if (o) return o; } if (e.v.cmxPartner) { const o = villagers().find(q => q !== e && !q.dead && q.v.dna && q.v.dna.uid === e.v.cmxPartner); if (o) return o; } } catch (_) {} return null; }
function cmxAncOf(e) { if (e === 'player' || e === P) { const d = playerDNA(); return (FAM.cmxAnc) || { [d.cmxG || 'castilian']: 1 }; } if (e.v && e.v.cmx && e.v.cmx.anc) return e.v.cmx.anc; let g = 'castilian'; try { const G = f118Group(e); g = G === 'kastila' ? 'castilian' : CMX_G[G] ? G : G === 'keilan' ? 'keilan' : 'castilian'; } catch (_) {} return { [g]: 1 }; }
function cmxRaisedOf(e) { if (e === 'player' || e === P) return FAM.cmxRaised || 'castilian'; if (e.v && e.v.cmx && e.v.cmx.raised) return e.v.cmx.raised; const a = cmxAncOf(e); return cmxTop(a)[0]; }
function cmxSexOf(x) { if (x === 'player' || x === P) return FAM.sex || (playerDNA().frame < .5 ? 'f' : 'm'); return sexOf(x); }
function cmxChild(a, b, o) {
  o = o || {}; const A = a === 'player' ? null : a, B = b === 'player' ? null : b; const sa = cmxSexOf(a), sb = cmxSexOf(b);
  if (sa === sb && !o.any) { toast('cmx', 'They cannot have a child together. Pick someone of the other sex, or adopt a child from a spawner.', 3200); return null; }
  const mom = sa === 'f' ? a : b, dad = mom === a ? b : a, momE = mom === 'player' ? null : mom, dadE = dad === 'player' ? null : dad;
  const host = momE || dadE; if (!host) return null;
  const dm = mom === 'player' ? playerDNA() : dnaOf(mom), dd = dad === 'player' ? playerDNA() : dnaOf(dad);
  const before = new Set(villagers()); const ids = []; try { ids.push({ id: id71(mom === 'player' ? P : mom) }, { id: id71(dad === 'player' ? P : dad) }); } catch (_) {}
  host.v.pendingBirth64 = { due: dayCount, dna: host === momE ? dm : dd, otherDNA: host === momE ? dd : dm, source: o.source || 'creative', parents66: ids };
  try { townBirths64(); } catch (err) { cmxErr('birth', err); }
  const kid = villagers().find(k => !before.has(k)); if (!kid) return null;
  const am = cmxAncOf(mom), ad = cmxAncOf(dad), anc = {}; for (const [k, w] of Object.entries(am)) anc[k] = (anc[k] || 0) + w / 2; for (const [k, w] of Object.entries(ad)) anc[k] = (anc[k] || 0) + w / 2;
  const rm = cmxRaisedOf(mom), rd = cmxRaisedOf(dad); const raised = o.raised || (rm === rd ? rm : cmxRaisedAuto({ p: [rm, rd], gp: [null, null, null, null], ggp: Array(8).fill(rm) }));
  kid.v.parents66 = kid.v.parents66 || ids; kid.v.cmxTree = { p: [rm, rd] };
  try { const sur = (x => { if (x === 'player') return (FAM.me || '').split(' ').slice(1).join(' '); const p = x.v.name.split(' '); return p.slice(1).join(' '); })(dad === 'player' ? 'player' : dad); const given = cmxName(raised, sexOf(kid), 'kid' + kid.v.dna.uid).split(' ')[0]; if (given) kid.v.name = given + (sur && !/hearth/.test(sur) ? ' ' + sur : (CMX_G[raised] || {}).tongue === 'keilan' ? ' of the ' + (cmxPick(['Reed', 'Fen', 'Moss', 'Vale'])) + ' hearth' : ''); } catch (_) {}
  /* the child's status follows the mother (the law of the time: partus sequitur ventrem) */
  let cls = 'auto'; try { cls = momE && momE.v.cmx && momE.v.cmx.cls === 'enslaved' ? 'enslaved' : (momE && p118Held(momE)) ? 'enslaved' : cmxClassAuto(raised, Math.random); } catch (_) {}
  cmxIdentity(kid, raised, anc, cls); kid.v.cmx.coerced = !!o.coerced; kid.v.cmx.born120 = true; kid.v.cmx.bornDay = dayCount;
  if (a === 'player' || b === 'player') { kid.v.kin = 'child'; kid.v.parent = FAM.me; }
  CMX.born++; cmxHit('child');
  cmxLog('birth', kid.v.name + ' is born to ' + cmxNm(mom) + ' and ' + cmxNm(dad) + ' (' + cmxAncText(anc) + ')' + (o.coerced ? '. The mother was held; the book calls it nothing.' : '.'));
  if (!o.quiet) toast('cmx', kid.v.name + ' is born. ' + cmxAncText(anc), 4200); return kid;
}
function cmxNm(x) { return x === 'player' || x === P ? (FAM.me || 'you') : x.v.name; }
function cmxChildPick(e) {
  const sx = sexOf(e), near = villagers().filter(o => o !== e && !o.dead && (o.v.age ?? 30) >= 16 && sexOf(o) !== sx).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, 8);
  if (!near.length) { toast('cmx', 'Nobody nearby can be the other parent.', 2400); return; }
  panel70('A child for ' + e.v.name, '<p>Pick the other parent. The child is born now, with looks mixed from both families.</p>', [...near.map((o, i) => ['cmxcp' + i, o.v.name + ' · ' + cmxAncText(cmxAncOf(o)), () => { closePanel(); cmxChild(e, o); }]), ['cmxcpB', 'Back', closePanel]]);
}
function cmxCoupleChild(x, z, rad) {
  const V = villagers().filter(e => !e.dead && (e.v.age ?? 30) >= 18 && (e.v.age ?? 30) <= 45 && Math.hypot(e.x - x, e.z - z) < rad);
  for (const e of V) { const p = cmxPartnerOf(e); if (p && sexOf(p) !== sexOf(e)) return cmxChild(e, p); }
  const f = V.find(e => sexOf(e) === 'f'), m = V.find(e => sexOf(e) === 'm'); if (f && m) return cmxChild(f, m);
  toast('cmx', 'No couple lives near this spawner yet.', 2400); return null;
}

/* ---------- groups that share a town court and mix by themselves ---------- */
function cmxMain(e) { return cmxRaisedOf(e); }
function cmxTalk(a, b) { const ka = (a.v.cmxT && a.v.cmxT.know) || { [CMX_G[cmxMain(a)] ? CMX_G[cmxMain(a)].tongue : 'castilian']: 100 }, kb = (b.v.cmxT && b.v.cmxT.know) || { [CMX_G[cmxMain(b)] ? CMX_G[cmxMain(b)].tongue : 'castilian']: 100 }; let best = 0; for (const t in ka) if (kb[t]) best = Math.max(best, Math.min(ka[t], kb[t])); return best / 100; }
function cmxHeld(e) { try { return (e.v.cmx && e.v.cmx.cls === 'enslaved') || p118Held(e); } catch (_) { return false; } }
function cmxRank(e) { const c = e.v.cmx && e.v.cmx.cls; return c && CMX_CLASS[c] && CMX_CLASS[c].rank != null ? CMX_CLASS[c].rank : 0; }
function cmxPairOdds(a, b) {
  const ga = cmxMain(a), gb = cmxMain(b), mixed = ga !== gb; let w = 1;
  const [ha, hb] = [homeOf(a), homeOf(b)], d = Math.hypot(ha[0] - hb[0], ha[1] - hb[1]); w *= d < 14 ? 1.6 : d < 30 ? 1 : d < 60 ? .45 : .1;
  try { if (wardIdAt(ha[0], ha[1]) && wardIdAt(ha[0], ha[1]) === wardIdAt(hb[0], hb[1])) w *= 1.3; } catch (_) {}
  try { if (a.v.job && b.v.job && a.v.job.k === b.v.job.k) w *= 1.3; } catch (_) {}
  w *= .25 + cmxTalk(a, b) * .9; /* people who cannot talk court less, and learn */
  if (mixed) { w *= .35; const L = cmxLawAt(ha[0], ha[1]); w *= L.wed === 'banned' ? 0 : L.wed === 'rewarded' ? 1.8 : 1;
    const settler = x => ['castilian', 'french', 'english'].includes(cmxMain(x)), nobleA = (a.v.cmx && a.v.cmx.cls === 'noble') || (b.v.cmx && b.v.cmx.cls === 'noble');
    const other = x => !settler(x); if ((settler(a) && other(b)) || (settler(b) && other(a))) w *= L.casta === 'abolished' ? .75 : .45; if (nobleA) w *= .4;
    if ((cmxMain(a) === 'keilan' && settler(b)) || (cmxMain(b) === 'keilan' && settler(a))) w *= .7; }
  w *= Math.max(.25, 1 - Math.abs(cmxRank(a) - cmxRank(b)) * .22); return w;
}
function cmxCourtDaily() {
  const V = villagers().filter(e => !e.dead && e.v && (e.v.age ?? 30) >= 18 && (e.v.age ?? 30) <= 55 && !e.hidden);
  const single = V.filter(e => !cmxPartnerOf(e) && !e.v.spouse); if (single.length < 2) return;
  const settled = e => !(e.v.castId112 && campaignOn70()) && dayCount - ((e.v.cmx && e.v.cmx.made) ?? (CMX.startDay ?? 1)) >= 6; /* newcomers settle in first; the story's own cast keep their canon */
  for (const a of single) { if (cmxPartnerOf(a) || !settled(a) || Math.random() > .035) continue; let best = null, bw = 0;
    for (const b of single) { if (b === a || cmxPartnerOf(b) || !settled(b) || sexOf(b) === sexOf(a) && Math.random() > .12) continue; const w = cmxPairOdds(a, b) * (.5 + Math.random()); if (w > bw) { bw = w; best = b; } }
    if (!best || bw < .35) continue; const held = cmxHeld(a) !== cmxHeld(best);
    /* canon: a holder and someone held is never courting. Where slavery stands it happens anyway, as coercion, and the book says nothing */
    if (held) { const h = cmxHeld(a) ? best : a, q = h === a ? best : a; let slavery = true; try { const C = CITY112.eng; slavery = !C || C.laws().slavery !== 'abolished'; } catch (_) {} const L = cmxLawAt(homeOf(q)[0], homeOf(q)[1]);
      if (!slavery || L.free || (CMX.sw && CMX.sw.coercion === false) || sexOf(h) === sexOf(q)) continue;
      q.v.cmxHeldBy = h.v.dna.uid; h.v.cmxHolds = q.v.dna.uid; cmxLog('coercion', h.v.name + ' holds ' + q.v.name + '. What happens in that house is not courting, and nobody will call it anything.'); continue; }
    a.v.cmxPartner = best.v.dna.uid; best.v.cmxPartner = a.v.dna.uid; try { a.v.partner66 = uid68(best); best.v.partner66 = uid68(a); } catch (_) {}
    CMX.couples++; const mixed = cmxMain(a) !== cmxMain(best);
    cmxLog('couple', mixed ? a.v.name + ' (' + CMX_G[cmxMain(a)].n + ') and ' + best.v.name + ' (' + CMX_G[cmxMain(best)].n + ') are courting, and the town has opinions.' : a.v.name + ' and ' + best.v.name + ' are courting.'); }
  /* couples have children: about one a year between 18 and 42 */
  const yr = typeof yearsPerDay === 'number' ? yearsPerDay : .125;
  for (const f of V) { if (sexOf(f) !== 'f' || (f.v.age ?? 30) > 42 || f.v.pendingBirth64) continue; const m = cmxPartnerOf(f); if (m && sexOf(m) === 'm' && !m.dead) { if (Math.random() < yr * .4) cmxChild(f, m, { quiet: true }); continue; }
    if (f.v.cmxHeldBy) { const h = villagers().find(q => q.v.dna && q.v.dna.uid === f.v.cmxHeldBy && !q.dead); if (h && sexOf(h) === 'm' && cmxHeld(f) && Math.random() < yr * .5) cmxChild(f, h, { quiet: true, coerced: true }); } }
}

/* ---------- new communities: mixed children who come of age together become a people ---------- */
const CMX_KNOWN_COMM = [[['keilan', 'castilian'], 'keistila'], [['keilan', 'ndasaro'], 'nasi'], [['keilan', 'talowe'], 'nasi'], [['keilan', 'hirombe'], 'nasi'], [['keilan', 'bigbaka'], 'nasi'], [['castilian', 'ndasaro'], 'ladino'], [['castilian', 'talowe'], 'ladino'], [['castilian', 'hirombe'], 'ladino'], [['castilian', 'bigbaka'], 'ladino'], [['keistila', 'ndasaro'], 'meiskeila'], [['keistila', 'bigbaka'], 'meiskeila'], [['ndasaro', 'talowe'], 'bigbaka'], [['ndasaro', 'hirombe'], 'bigbaka'], [['talowe', 'hirombe'], 'bigbaka']];
function cmxCommName(a, b) { const s = k => (CMX_G[k] ? CMX_G[k].n : k).replace(/[^A-Za-zÁÉÍÓÚáéíóú]/g, ''); const x = s(a).slice(0, 3), y = s(b).slice(-4).toLowerCase(); return x + y; }
function cmxCommDaily() {
  const by = {}; for (const e of villagers()) { if (e.dead || !e.v.cmx || !e.v.cmx.born120 || (e.v.age ?? 0) < 16) continue; const top = cmxTop(e.v.cmx.anc).slice(0, 2); if (top.length < 2 || e.v.cmx.anc[top[1]] < .2) continue;
    const key = top.slice().sort().join('+'); (by[key] ||= []).push(e); }
  for (const [key, L] of Object.entries(by)) { if (L.length < 4 || CMX.comm[key]) continue; const [a, b] = key.split('+');
    const known = (CMX_KNOWN_COMM.find(([p]) => p.includes(a) && p.includes(b)) || [])[1]; const name = known ? CMX_G[known].n : cmxCommName(a, b);
    CMX.comm[key] = { name, known: known || null, day: dayCount, of: [a, b] };
    if (!known) { CMX_G['c_' + key] = { n: name, kind: 'new', cu: CMX_G[a].cu, tongue: CMX_G[a].tongue, lean: Math.round((CMX_G[a].lean + CMX_G[b].lean) / 2), of: [a, b] }; }
    for (const e of L) { try { cmxIdentity(e, known || ('c_' + key), e.v.cmx.anc, e.v.cmx.cls || 'auto', e.v.cmxT && e.v.cmxT.know); } catch (_) {} }
    cmxLog('community', 'The children of ' + CMX_G[a].n + ' and ' + CMX_G[b].n + ' hearths have grown up together. They call themselves ' + name + ' now, and they have their own way of talking.');
    toast('cmx', 'A new people: ' + name + '.', 4200); }
}

/* ---------- free building: nothing locked in Creative ---------- */
{ const old = bbPlanLocked113; bbPlanLocked113 = function (d) { if (isCreative()) return ''; return old.apply(this, arguments); }; }
{ const old = bbPropLocked113; bbPropLocked113 = function (t) { if (isCreative() && !(t && t.id === 'hall' && town.hall)) return ''; return old.apply(this, arguments); }; }
{ const old = bbCrewOpts113; bbCrewOpts113 = function (id) { const r = old.apply(this, arguments); try { if (isCreative() && Array.isArray(r)) for (const o of r) { o.ok = true; o.fee = 0; o.why = ''; } } catch (_) {} return r; }; }
{ const old = planLocked; planLocked = function (d) { if (isCreative()) return false; return old.apply(this, arguments); }; }
/* remember what you place, so the town can grow in your style */
let CMX_STYLE = id => { const d = BP_DEF[id]; if (!d) return null; if (d.cat === 'isl' || d.theme === 'Originals') return 'keilan'; if (d.theme === 'English houses') return 'english'; if (d.theme === 'French houses') return 'french'; if (d.theme === 'Castilian houses') return 'castilian'; return d.cat === 'wild' ? null : 'castilian'; };
{ const old = gpPlace; gpPlace = function () { const n = bps.length, key = gp.key, kind = gp.kind; const r = old.apply(this, arguments); try { if (isCreative() && kind === 'bp' && bps.length > n) { const st = CMX_STYLE(key); if (st) { CMX.placed = CMX.placed || {}; CMX.placed[key] = (CMX.placed[key] || 0) + 1; } } } catch (_) {} return r; }; }

/* ---------- the law book: island law, and each ward's own ---------- */
function cmxLawDefault() { return { tongue: {}, faith: 'free', names: 'own', slavery: 'allowed', casta: 'kept', pay: 'none', wed: 'allowed', dress: 'allowed', land: 'respected', curfew: false, pale: 'hunt', newFaith: 'tolerated', free: false }; }
const CMX_LAWS = {
  faith: { n: 'Faith', v: { free: 'Free worship', forced: 'Forced baptism' } },
  names: { n: 'Names', v: { own: 'People keep their own names', baptismal: 'Saints’ names at baptism' } },
  slavery: { n: 'Slavery', v: { allowed: 'Slavery allowed', abolished: 'Slavery abolished' } },
  casta: { n: 'Casta', v: { kept: 'Casta labels kept', abolished: 'Casta abolished' } },
  pay: { n: 'Pay for the held', v: { none: 'No pay', low: 'A little pay (cartas can be bought)', fair: 'Fair pay' } },
  wed: { n: 'Mixed marriage', v: { banned: 'Banned', allowed: 'Allowed', rewarded: 'Rewarded with land' } },
  dress: { n: 'Island dress', v: { banned: 'Banned in public', allowed: 'Allowed', protected: 'Protected' } },
  land: { n: 'Originals’ hearth land', v: { respected: 'Respected', seized: 'Seized for the Crown' } },
  curfew: { n: 'Curfew', v: { false: 'No curfew', true: 'Curfew bell at dusk' } },
  pale: { n: 'The Pale', v: { hunt: 'Hunted', keep: 'Kept and fed', count: 'Counted as people' } },
  newFaith: { n: 'New faiths', v: { banned: 'Banned', tolerated: 'Tolerated', protected: 'Protected' } },
  free: { n: 'Free ward', v: { false: 'Under the island law', true: 'A free ward: nobody is held here' } }
};
const CMX_TLAW = { allowed: 'Allowed', banned: 'Banned', protected: 'Protected', forced: 'Forced on everyone' };
function cmxLaw() { return CMX.law || (CMX.law = cmxLawDefault()); }
function cmxLawAt(x, z) { const L = cmxLaw(); let w = null; try { const id = wardIdAt(x, z); w = id && CMX.wardLaw && CMX.wardLaw[id]; } catch (_) {} if (!w) return L; return Object.assign({}, L, w, { tongue: Object.assign({}, L.tongue, w.tongue || {}) }); }
function cmxSetLaw(k, v, wid) {
  const target = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(); const old = target[k]; target[k] = v; const where = wid ? (wardById(wid) || { name: 'the ward' }).name : 'the island';
  cmxLog('law', 'Law for ' + where + ': ' + (CMX_LAWS[k] ? CMX_LAWS[k].n.toLowerCase() + ', ' + String(CMX_LAWS[k].v[v] || v).toLowerCase() : k + ' ' + v) + '.');
  if (!wid) cmxLawToGame(k, v, old);
}
function cmxSetTongueLaw(t, v, wid) { const target = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(); target.tongue = target.tongue || {}; if (v === 'forced') for (const k in target.tongue) if (target.tongue[k] === 'forced') target.tongue[k] = 'allowed'; target.tongue[t] = v;
  cmxLog('law', 'Law for ' + (wid ? (wardById(wid) || { name: 'the ward' }).name : 'the island') + ': ' + (CMX_TONGUE[t] || t) + ' ' + CMX_TLAW[v].toLowerCase() + '.'); if (!wid) cmxLawToGame('tongue'); }
/* the island law drives the game's own law systems where they exist */
function cmxLawToGame(k, v) {
  const L = cmxLaw();
  try { if (typeof P118 !== 'undefined' && P118.law) { const ban = Object.entries(L.tongue).some(([t, s]) => s === 'banned' && t !== 'castilian') || L.tongue.castilian === 'forced'; P118.law.tongue = ban ? 'banned' : 'allowed'; P118.law.faith = L.faith === 'forced' ? 'forced' : 'free'; P118.law.pay = L.pay === 'none' ? 'none' : 'low'; } } catch (_) {}
  try { const C = CITY112.eng; if (C) { if (k === 'slavery') C.setSlavery(v !== 'abolished', 'cmx-slav-' + dayCount + '-' + v + '-' + Math.random(), dayCount, villagers().map(e => pid112(e)).filter(Boolean)); if (k === 'casta') C.setCasta(v !== 'abolished', 'cmx-casta-' + dayCount + '-' + v + '-' + Math.random(), dayCount); } } catch (err) { cmxErr('law', err); }
  if (k === 'slavery' && v === 'abolished') for (const e of villagers()) if (cmxHeld(e)) cmxFree(e, 'the law');
}
function cmxFree(e, why) { try { const S = society72(), uid = e.v.dna.uid; if (S && S.enslaved[uid]) Object.assign(S.enslaved[uid], { status: 'freed', redeemed: true, carta: dayCount }); const C = CITY112.eng; if (C) C.setLegal(pid112(e), 'free', 'cmx-free-' + uid + '-' + dayCount, dayCount, why); } catch (_) {} if (e.v.cmx) e.v.cmx.cls = 'freed'; e.v.cmxHeldBy = null; cmxLog('free', e.v.name + ' is free, by ' + why + '.'); }
const CMX_SAINTS = { f: ['María', 'Ana', 'Catalina', 'Isabel', 'Magdalena', 'Lucía', 'Juana', 'Inés'], m: ['Pedro', 'Pablo', 'Juan', 'Andrés', 'Bartolomé', 'Tomás', 'Diego', 'Francisco'] };
function cmxMood(e, d) { e.v.mood = clamp((e.v.mood ?? 60) + d, 0, 100); }
/* what the law does to people, each day, where they live */
function cmxLawDaily() {
  for (const e of villagers()) { if (e.dead || !e.v) continue; const [hx, hz] = homeOf(e), L = cmxLawAt(hx, hz), T = e.v.cmxT, raised = cmxRaisedOf(e), age = e.v.age ?? 30;
    if (T) { const st = L.tongue[T.first]; if (st === 'banned') { cmxMood(e, -1.5); e.v.cmx && (e.v.cmx.hides = true); if (age < 7 && Math.random() < .08) { const f = Object.entries(L.tongue).find(([, s]) => s === 'forced'); const nt = f ? f[0] : 'castilian'; T.lost = (T.lost || []).concat(T.first); T.first = nt; T.know[nt] = 100; cmxLog('tongue', e.v.name + ', still small, answers in ' + (CMX_TONGUE[nt] || nt) + ' now. The other words are going.'); } }
      else if (st === 'protected') cmxMood(e, .5);
      for (const [t, s] of Object.entries(L.tongue)) if (s === 'forced') { T.know[t] = Math.min(100, (T.know[t] || 0) + (age < 14 ? 4 : 1.5)); if (T.first !== t) cmxMood(e, -.5); }
      /* tongues spread by living together */ if (Math.random() < .1) { const n = villagers().find(o => o !== e && !o.dead && o.v.cmxT && Math.hypot(o.x - e.x, o.z - e.z) < 12); if (n) { const t = n.v.cmxT.first; if (L.tongue[t] !== 'banned') T.know[t] = Math.min(100, (T.know[t] || 0) + (age < 14 ? 3 : 1)); } } }
    if (L.faith === 'forced' && e.v.cmx && e.v.cmx.faith !== 'church' && Math.random() < .05) { e.v.cmx.faith0 = e.v.cmx.faith || cmxFaithOf(e); e.v.cmx.faith = 'church'; if (L.names === 'baptismal') { const sx = sexOf(e) === 'f' ? 'f' : 'm', parts = e.v.name.split(' '); e.v.cmx.own = e.v.cmx.own || e.v.name; const nn = cmxPick(CMX_SAINTS[sx]) + (parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''); cmxLog('faith', e.v.name + ' is baptised. The friar writes ' + nn + ' in the book.'); e.v.name = nn; } else cmxLog('faith', e.v.name + ' is baptised by the law.'); cmxMood(e, -6); }
    if (L.free && cmxHeld(e)) cmxFree(e, 'the free ward');
    if (cmxHeld(e)) cmxMood(e, L.pay === 'none' ? -1 : L.pay === 'fair' ? .5 : 0);
    if ((raised === 'keilan' || raised === 'nasi') && L.dress === 'banned') cmxMood(e, -1); if ((raised === 'keilan' || raised === 'nasi') && L.dress === 'protected') cmxMood(e, .4);
    if (raised === 'keilan' && L.land === 'seized') { cmxMood(e, -2); if (e.v.cmx && e.v.cmx.cls === 'keeper' && Math.random() < .05) { e.v.cmx.cls = 'commoner'; cmxLog('land', e.v.name + '’s hearth land is written into the Crown’s book. They keep no land now.'); } }
    if (L.curfew === true || L.curfew === 'true') cmxMood(e, -.3);
    if (L.casta === 'kept' && e.v.cmx && Object.keys(e.v.cmx.anc || {}).length > 1) cmxMood(e, -.3);
    if (e.v.hybrid120 && L.pale === 'hunt' && Math.random() < .004) { cmxLog('pale', 'Someone saw ' + e.v.name + ' at the wrong hour. The town is talking about the Pale.'); cmxMood(e, -10); } }
}

/* ---------- faiths and cultures you make ---------- */
const CMX_BELIEFS = {
  paleKin: { n: 'The Pale are kin', d: 'Raids pass over their homes. They never report a hybrid.' },
  tree: { n: 'The sacred tree must be guarded', d: 'On holy days they gather at the dragon tree.' },
  feast: { n: 'Eat together', d: 'Holy days lift the mood of everyone near them.' },
  silence: { n: 'Silence before the dead', d: 'When one of theirs dies, they stop work for a day.' },
  tongues: { n: 'Every tongue is holy', d: 'They learn tongues faster and keep banned ones alive.' },
  freedom: { n: 'No one owns another', d: 'Followers who hold people free them. The held who follow run.' }
};
function cmxFaithOf(e) { if (e.v.cmx && e.v.cmx.faith) return e.v.cmx.faith; const r = cmxRaisedOf(e); return ['castilian', 'french', 'english', 'keistila', 'ladino'].includes(r) ? 'church' : r === 'keilan' || r === 'nasi' || r === 'meiskeila' ? 'keilan' : 'own'; }
const CMX_FAITH0 = { church: 'The Church', keilan: 'The Keilan way', own: 'Their own gods' };
function cmxFaithName(k) { return CMX_FAITH0[k] || (CMX.faiths && CMX.faiths[k] ? CMX.faiths[k].name : k); }
function cmxNewFaith(o) { CMX.faiths ||= {}; const id = 'f' + (Object.keys(CMX.faiths).length + 1); CMX.faiths[id] = Object.assign({ id, name: 'The New Way', mark: '✶', col: '#c9a24f', beliefs: ['feast'], holy: 7, roots: [], prophet: null, made: dayCount, shrines: [] }, o || {}); cmxLog('faith', 'A new faith is spoken of: ' + CMX.faiths[id].name + '.'); CMX.goalsDone = Object.assign(CMX.goalsDone || {}, { newWay: dayCount }); return CMX.faiths[id]; }
try { defP('cmx_shrine', 'Shrine of a new faith', 'Creative', 1, 1, 1.4, { block: false, light: 1, emit: 5, desc: 'Creative Mode. A shrine for a faith you made. People who live near it are drawn to it.' }, [bx(0, 0, 0, .8, .2, .8, K.stone), bx(0, .2, 0, .5, .9, .5, K.stoneD), bx(0, 1.1, 0, .22, .22, .22, K.gold, 1)]); } catch (err) { cmxErr('shrine', err); }
{ const old = bbSections113; bbSections113 = function (tab) { const out = old.apply(this, arguments); try { if (isCreative() && tab === 'tools' && CMX.faiths && Object.keys(CMX.faiths).length) out.unshift({ title: 'Creative: faith', items: [{ key: 'r:cmx_shrine', t: PROP_TYPES.cmx_shrine }] }); } catch (_) {} return out; }; }
function cmxFaithDaily() {
  const F = CMX.faiths || {}; if (!Object.keys(F).length) return; const shrines = props.filter(p => p.tid === 'cmx_shrine');
  for (const e of villagers()) { if (e.dead || !e.v) continue; const mine = cmxFaithOf(e), L = cmxLawAt(e.x, e.z);
    for (const f of Object.values(F)) { if (mine === f.id) continue; let pull = 0; const prophet = f.prophet && villagers().find(q => q.v.dna && q.v.dna.uid === f.prophet && !q.dead);
      if (prophet && Math.hypot(prophet.x - e.x, prophet.z - e.z) < 18) pull += .03; for (const s of shrines) if ((s.cmxFaith || Object.keys(F)[0]) === f.id && Math.hypot(s.cx - e.x, s.cz - e.z) < 16) pull += .02;
      const pt = cmxPartnerOf(e); if (pt && cmxFaithOf(pt) === f.id) pull += .02; if (L.newFaith === 'banned') pull *= .4; if (L.newFaith === 'protected') pull *= 1.5; if (L.faith === 'forced') pull *= .6;
      if (pull && Math.random() < pull) { (e.v.cmx ||= {}).faith0 = mine; e.v.cmx.faith = f.id; e.v.cmx.secret = L.newFaith === 'banned' || L.faith === 'forced'; cmxLog('faith', e.v.name + (e.v.cmx.secret ? ' keeps ' + f.name + ' in secret now.' : ' follows ' + f.name + ' now.')); break; } } }
  /* beliefs at work, holy days, and the Church's answer */
  for (const f of Object.values(F)) { const fol = villagers().filter(e => !e.dead && e.v.cmx && e.v.cmx.faith === f.id); if (!fol.length) continue;
    if (f.beliefs.includes('freedom')) for (const e of fol) { if (e.v.cmxHolds) { const q = villagers().find(o => o.v.dna && o.v.dna.uid === e.v.cmxHolds); if (q && cmxHeld(q)) cmxFree(q, e.v.name + '’s faith'); e.v.cmxHolds = null; } }
    if (f.beliefs.includes('tongues')) for (const e of fol) if (e.v.cmxT) for (const t in e.v.cmxT.know) e.v.cmxT.know[t] = Math.min(100, e.v.cmxT.know[t] + .5);
    if (f.holy && dayCount % f.holy === 0) { const at = f.beliefs.includes('tree') ? cmxSacredTree() : shrines[0] ? [shrines[0].cx, shrines[0].cz] : null; for (const e of fol) { cmxMood(e, f.beliefs.includes('feast') ? 4 : 2); if (at) e.v.cmxGather = { x: at[0], z: at[1], day: dayCount }; }
      if (f.beliefs.includes('feast')) for (const e of villagers()) if (!e.dead && fol.some(q => Math.hypot(q.x - e.x, q.z - e.z) < 10)) cmxMood(e, 1);
      cmxLog('holy', 'A holy day of ' + f.name + ': ' + fol.length + ' gather' + (at ? (f.beliefs.includes('tree') ? ' at the dragon tree' : ' at the shrine') : '') + '.'); }
    if (CMX.sw && CMX.sw.church) for (const e of fol) if (Math.random() < .01) { cmxLog('church', 'The friar has found out ' + e.v.name + '. ' + (cmxLawAt(e.x, e.z).newFaith === 'protected' ? 'The ward law shields them; the friar writes to Seville.' : 'They are made to kneel in the square and recant.')); if (cmxLawAt(e.x, e.z).newFaith !== 'protected') { e.v.cmx.faith = 'church'; cmxMood(e, -15); } } }
}
function cmxSacredTree() { try { const t = treeCanopies.find(q => q && q.sacred81); if (t) return [t.x, t.z]; } catch (_) {} return town.hall ? [town.hall.cx, town.hall.cz] : null; }
/* people walking to a gathering on a holy day */
try { villagerAI = (old => function (e, dt) { try { const G = e.v && e.v.cmxGather; if (G && G.day === dayCount && isCreative() && !e.v.sleeping && gameHour() > 9 && gameHour() < 17 && Math.hypot(e.x - G.x, e.z - G.z) > 3) { wander(e, dt, G.x, G.z, 2.5, 'Going to a holy day'); return; } } catch (_) {} return old.apply(this, arguments); })(villagerAI); } catch (err) { cmxErr('ai', err); }
function cmxNewCulture(o) { const id = 'u' + Object.keys(CMX.cultures || (CMX.cultures = {})).length; const C = CMX.cultures[id] = Object.assign({ id, name: 'New people', col: '#8fb36a', mark: '◆', roots: ['keilan', 'castilian'], tongue: 'keilan', dress: 'keilan', music: ['keilan'], made: dayCount }, o || {});
  CMX_G[id] = { n: C.name, kind: 'made', cu: (CMX_G[C.dress] || CMX_G.keilan).cu, tongue: C.tongue, lean: Math.round(C.roots.reduce((a, k) => a + ((CMX_G[k] || {}).lean || 0), 0) / Math.max(1, C.roots.length)), of: C.roots };
  cmxLog('culture', 'A new people is named: ' + C.name + '.'); CMX.goalsDone = Object.assign(CMX.goalsDone || {}, { newWay: dayCount }); return C; }

/* ---------- switches for the game's dangers ---------- */
function cmxSw() { return CMX.sw || (CMX.sw = { pale: false, sickness: false, cause: true, unrest: false, hunger: false, church: false, coercion: true, mixing: true, story: false }); }
const CMX_SW = { mixing: ['Groups mix by themselves', 'People who share a town court and marry across peoples, shaped by law, tongue, class and prejudice.'], coercion: ['Canon coercion', 'Where slavery stands, holders and the held: recorded as coercion, never as courting.'],
  pale: ['The Pale come at night', 'Pale Ones come out of the trees at night, more as the dial goes up.'], sickness: ['The sickness spreads', 'A Pale bite can pass the sickness on.'], cause: ['The cause for freedom', 'The held and the freed organise. Unhappy ones run for the high ground.'],
  unrest: ['Unrest', 'Wards where people are miserable riot.'], hunger: ['Hunger', 'People need the town’s food; an empty store makes them miserable.'], church: ['The Church hunts new faiths', 'Friars look for people following a faith you made.'], story: ['Story guidance', 'Show the story objective and quest guide (story scenarios).'] };
function cmxDangerDaily() {
  const sw = cmxSw(), V = villagers().filter(e => !e.dead && e.v);
  /* v1.3: runaways no longer vanish into a number; they walk to a real palenque ([RESISTANCE v1.3]) */
  if (sw.unrest) { const by = {}; for (const e of V) { const id = wardIdAt(e.x, e.z) || 0; (by[id] ||= []).push(e); } for (const [id, L] of Object.entries(by)) { const m = L.reduce((a, e) => a + (e.v.mood ?? 60), 0) / L.length; if (L.length >= 4 && m < 30 && Math.random() < .25) { cmxLog('unrest', 'A riot in ' + (wardById(+id) || { name: 'the town' }).name + ': shutters broken, a fire in the street, two men taken by the watch.'); for (const e of L) cmxMood(e, 3); } } }
  if (sw.hunger) { const food = Object.entries(town.stock || {}).reduce((a, [k, n]) => a + (['bread', 'stew', 'cooked_meat', 'fish', 'wheat', 'berries', 'apple'].includes(k) ? n : 0), 0); if (food < V.length) { for (const e of V) cmxMood(e, -3); cmxLog('hunger', 'The store is nearly empty. People are eating once a day.'); } else { let eat = V.length; for (const k of ['bread', 'stew', 'fish', 'cooked_meat', 'wheat', 'berries', 'apple']) { if (eat <= 0) break; const n = Math.min(town.stock[k] || 0, eat); town.stock[k] = (town.stock[k] || 0) - n; eat -= n; } } /* v120.1: one meal each, not one of every food each */ }
}
function cmxNightTick() { const sw = cmxSw(); if (!sw.pale) return; const h = gameHour(); if (h < 21 && h > 4) return; const k = dayCount + ':' + (h < 12 ? 'm' : 'e'); if (CMX.paleNight === k) return; CMX.paleNight = k; if (Math.random() < .5) cmxPaleRaid(CMX.dial === 3 ? 2 : 1, null, true); }

/* ---------- events, with a size dial ---------- */
const CMX_DIAL = { 1: 'Small', 2: 'Medium', 3: 'Huge' };
function cmxLanding() { try { const L = landing72(); if (L) return [L.x, L.z]; } catch (_) {} return town.hall ? [town.hall.cx + 6, town.hall.cz + 6] : [P.x, P.z]; }
const CMX_SHIPS = {
  settlers: { n: 'Settlers from Castile', mix: { castilian: 100 }, cls: null, line: 'A caravel from Seville puts in. Families with chests and seed and the Crown’s paper.' },
  french: { n: 'French newcomers', mix: { french: 100 }, cls: null, line: 'A Norman ship anchors off the point. They ask in bad Castilian where they may build.' },
  english: { n: 'English newcomers', mix: { english: 100 }, cls: null, line: 'An English ship from Bristol, blown south. Some of them will stay.' },
  enslaved: { n: 'An enslaved cargo', mix: { ndasaro: 40, talowe: 30, hirombe: 30 }, cls: 'enslaved', line: 'A slaver drops anchor. People in chains are walked up the beach and counted like barrels.' },
  crown: { n: 'A Crown inspector', mix: { castilian: 100 }, cls: 'noble', n2: 3, line: 'The Crown’s inspector lands with a clerk and four soldiers, and asks for the census.' },
  friar: { n: 'A friar with orders', mix: { castilian: 100 }, cls: 'clergy', n2: 1, line: 'A Franciscan friar comes ashore with orders from the bishop.' }
};
function cmxShip(kind, size) {
  const S = CMX_SHIPS[kind]; if (!S) return; const n = S.n2 ? S.n2 * (size || 2) : [0, 4, 10, 25][size || 2]; const [x, z] = cmxLanding(); const made = [];
  const mix = Object.assign(cmxMixDefault(), { shares: S.mix, cls: S.cls || 'auto', raised: 'auto', age: [16, 50], tree: null });
  for (let i = 0; i < n; i++) { const e = cmxSpawn(mix, x, z, { r: 5 }); if (e) made.push(e); }
  try { moorShip72(kind === 'enslaved' ? 'slaver' : 'settler', true); setTimeout(() => { try { moorShip72(kind === 'enslaved' ? 'slaver' : 'settler', false); } catch (_) {} }, 90000); } catch (_) {}
  cmxLog('ship', S.line + ' ' + made.length + ' people come ashore.'); toast('cmx', S.n + ': ' + made.length + ' people.', 3600); cmxHit('ship'); return made;
}
function cmxPaleRaid(size, ward, quiet) {
  const n = [0, 3, 8, 20][size || 2]; let c = null; if (ward) { const pts = []; for (let i = 0; i < dist.length; i += 7) if (dist[i] === ward) pts.push([i % SX, Math.floor(i / SX)]); if (pts.length) c = cmxPick(pts); }
  if (!c) { const V = villagers().filter(e => !e.dead); const t = V.length ? cmxPick(V) : P; c = [t.x, t.z]; }
  const made = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = 26 + Math.random() * 14; const x = clamp(c[0] + Math.cos(a) * d, 4, SX - 4), z = clamp(c[1] + Math.sin(a) * d, 4, SZ - 4); const e = cmxPaleOne(x, z, null, null); e.raid120 = { tx: c[0], tz: c[1], day: dayCount }; made.push(e); }
  CMX.raid = { day: dayCount, size, at: c, before: villagers().filter(e => !e.dead && Math.hypot(e.x - c[0], e.z - c[1]) < 30).length };
  cmxLog('raid', (size === 3 ? 'A great many' : size === 1 ? 'A few' : 'A pack of') + ' Pale come out of the trees toward ' + ((wardById(wardIdAt(c[0], c[1])) || {}).name || 'the houses') + '.'); if (!quiet) toast('cmx', 'The Pale are coming: ' + n + '.', 3600); cmxHit('raid'); return made;
}
function cmxSickness(size) {
  const V = villagers().filter(e => !e.dead && !(e.v.cmx && e.v.cmx.pale)); const n = Math.min(V.length, [0, 2, 6, 15][size || 2]); let k = 0;
  for (let i = 0; i < n; i++) { const e = V.splice(Math.floor(Math.random() * V.length), 1)[0]; try { const q = record71(e); if (q) { q.course = { stage: 'symptoms', elapsed: 4, lastAt: now71() }; k++; } else { e.v.sick120 = { day: dayCount }; k++; } } catch (_) { e.v.sick120 = { day: dayCount }; k++; } }
  cmxLog('sick', 'The sickness: ' + k + ' people are feverish and cold to the touch.'); toast('cmx', 'The sickness breaks out: ' + k + ' sick.', 3600); cmxHit('sick');
}
/* Pale Ones from a raid walk toward the houses (the survival AI does the rest where it runs) */
function cmxRaidTick(dt) { for (const e of ents) { if (!e.raid120 || e.dead) continue; const R = e.raid120; if (R.day !== dayCount && R.day !== dayCount - 1) { e.raid120 = null; continue; } const dx = R.tx - e.x, dz = R.tz - e.z, d = Math.hypot(dx, dz); if (d > 3) { e.vx = dx / d * 2.2; e.vz = dz / d * 2.2; e.yaw = Math.atan2(-dx, -dz); }
    for (const v of villagers()) { if (v.dead || Math.hypot(v.x - e.x, v.z - e.z) > 1.4) continue; const F = Object.values(CMX.faiths || {}).find(f => f.beliefs.includes('paleKin') && v.v.cmx && v.v.cmx.faith === f.id); if (F) continue;
      if (!v.flee) { v.flee = { t: 8, why: 'the Pale' }; cmxMood(v, -10); if (cmxSw().sickness && Math.random() < .35) { try { const q = record71(v); if (q && !q.course) q.course = { stage: 'symptoms', elapsed: 0, lastAt: now71() }; } catch (_) { v.v.sick120 = { day: dayCount }; } cmxLog('sick', v.v.name + ' was bitten.'); } } } } }

/* ---------- time: skip days, or jump years ---------- */
function cmxSkipDays(n, done) { let i = 0; inMenu = false; paused = false; hideScreen(); toast('cmx', 'Skipping ' + n + ' day' + (n > 1 ? 's' : '') + '…', 2000);
  const step = () => { if (i++ >= n) { cmxLog('time', n + ' day' + (n > 1 ? 's' : '') + ' passed.'); toast('cmx', 'Day ' + dayCount + '.', 2400); if (done) done(); return; } dayCount++; tod = .02; try { for (let k = 0; k < 6; k++) { vibeTick(1 / 30); tick(1 / 30); } } catch (err) { cmxErr('skip', err); } cmxDaily(true); setTimeout(step, 30); }; step(); }
function cmxJumpYears(Y) {
  const ypd = typeof yearsPerDay === 'number' ? yearsPerDay : .125, days = Math.round(Y / ypd); let deaths = 0, births = 0;
  for (let y = 0; y < Y; y++) { for (const e of villagers().slice()) { if (e.dead || !e.v) continue; e.v.age = (e.v.age ?? 20) + 1; const a = e.v.age, p = a > 80 ? .3 : a > 70 ? .12 : a > 60 ? .05 : a > 45 ? .012 : .004;
      if (Math.random() < p) { deaths++; cmxLog('death', e.v.name + ' died, aged ' + Math.floor(a) + '.'); try { e.dead = true; const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); (CEM63 && CEM63.graves || []).push && CEM63.graves.push({ name: e.v.name, day: dayCount, age: a }); } catch (_) {} } }
    const b0 = CMX.born; for (let k = 0; k < Math.round(1 / ypd); k++) { dayCount++; if (cmxSw().mixing) cmxCourtDaily(); cmxLawDaily(); } cmxCommDaily(); cmxFaithDaily(); births += CMX.born - b0;
    for (const k of villagers()) if (k.v.cmx && k.v.cmx.born120 && (k.v.age ?? 0) < 1 && k.v.cmx.bornDay < dayCount - 2) k.v.age = Math.max(k.v.age ?? 0, (dayCount - k.v.cmx.bornDay) * ypd);
    FAM.age = (FAM.age || 20) + 1; }
  tod = .1; try { assignHomes(); assignJobs(); } catch (_) {}
  cmxLog('time', Y + ' year' + (Y > 1 ? 's' : '') + ' passed: ' + births + ' born, ' + deaths + ' died. ' + villagers().filter(e => !e.dead).length + ' living.'); toast('cmx', Y + ' years on. ' + births + ' born, ' + deaths + ' died.', 5000); cmxHit('jump');
}

/* ---------- possess anyone; the life you leave goes on ---------- */
function cmxPossess(e) {
  if (!e || e.dead) return; closePanel();
  if (e.type !== 'villager') { try { if (typeof beginPalePlayer71 === 'function' && med71()) { if (CMX.spirit) cmxSpiritEnd(); else cmxLeaveBody(); P.x = e.x; P.y = e.y + .05; P.z = e.z; const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); FAM.me = e.turnedName || 'A Pale One'; beginPalePlayer71(); CMX.paleBody = { name: FAM.me }; toast('cmx', 'You are one of the Pale. The hunger is yours now.', 4200); cmxLog('possess', 'You take the body of a Pale One.'); return; } } catch (err) { cmxErr('palepossess', err); } toast('cmx', 'That one cannot be possessed in this world.', 2400); return; }
  if (CMX.spirit) cmxSpiritEnd(); else cmxLeaveBody(); const v = e.v; (CMX.bodies ||= {})[v.name] = v; P.x = e.x; P.y = e.y + .05; P.z = e.z; P.vx = P.vz = P.vy = 0; const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1);
  if (v.sk) { Object.assign(SK.lv, v.sk.lv); Object.assign(SK.xp, v.sk.xp); }
  Object.assign(FAM, { me: v.name, age: v.age ?? 20, sex: sexOf(e), dna: v.dna, partner: (cmxPartnerOf({ v }) || { v: {} }).v.name || '', court: '', cmxAnc: v.cmx && v.cmx.anc, cmxRaised: v.cmx && v.cmx.raised });
  try { FAM.dna._v = (FAM.dna._v || 0) + 1; } catch (_) {} cmxHit('possess');
  toast('cmx', 'You are ' + v.name + ', ' + Math.floor(v.age ?? 20) + '. ' + (v.cmx && v.cmx.anc ? cmxAncText(v.cmx.anc) : ''), 4600); cmxLog('possess', 'You step into ' + v.name + '’s life.');
}
/* the body you leave becomes a person again, with their own memory (or, the first time, the founder walks on as a villager) */
function cmxLeaveBody() {
  const name = FAM.me; if (!name) return; if (CMX.paleBody) { CMX.paleBody = null; const g = typeof governance71 === 'function' && governance71(); if (g) g.form = 'human'; const w = spawnMob('wanderer', P.x, P.y, P.z); w.turnedName = name; return; }
  const n = spawnMob('villager', P.x, P.y, P.z); const keep = CMX.bodies && CMX.bodies[name];
  if (keep) { n.v = keep; n.v.age = FAM.age; n.tint = n.v.tint; n.hatc = n.v.hat; Object.assign(n.v, { path: null, pi: 0, cur: 'idle', sleeping: false }); delete CMX.bodies[name]; }
  else { initVillager(n, { name, age: FAM.age, edu: 2, tint: playerTint(), wasLord: true, sk: { lv: Object.assign({}, SK.lv), xp: Object.assign({}, SK.xp) } }); n.v.dna = JSON.parse(JSON.stringify(playerDNA())); n.v.sex = FAM.sex; n.v.cmx = { anc: FAM.cmxAnc || { castilian: 1 }, raised: FAM.cmxRaised || 'castilian', cls: 'noble' }; }
  n.v.sk = { lv: Object.assign({}, SK.lv), xp: Object.assign({}, SK.xp) }; try { assignHomes(); } catch (_) {}
}
/* Creative culls every Pale One each frame (the game's 'no enemies' rule). With the Pale switch on, or a called raid, they live:
   the frame's entity update runs under Survival rules, and the player stays untouchable as Creative promises */
{ const old = updateEnts; updateEnts = function () { if (isCreative() && running && (cmxSw().pale || ents.some(e => e.raid120 || e.cmx120))) { const m = mode; mode = 'survival'; CMX.swap = true; try { return old.apply(this, arguments); } finally { mode = m; CMX.swap = false; } } return old.apply(this, arguments); }; }
/* Jessie: in Creative the danger is real for you too when the dangers are on; if you die you become a drifting blue light and take a new host body */
function cmxHurtable() { const sw = cmxSw(); return !CMX.spirit && (sw.pale || sw.sickness || sw.unrest || ents.some(e => e.raid120 && !e.dead)); }
{ const old = damagePlayer; damagePlayer = function () { if (CMX.spirit) return; if (isCreative() && cmxHurtable() && !bmOn) { const m = mode, sw = CMX.swap; mode = 'survival'; CMX.hurt = true; try { return old.apply(this, arguments); } finally { mode = m; CMX.hurt = false; CMX.swap = sw; } } if (CMX.swap) return; return old.apply(this, arguments); }; }
{ const old = blackOut; blackOut = function () { if (isCreative() || CMX.hurt) { cmxSpirit(); return; } return old.apply(this, arguments); }; }
function cmxSpirit() { if (CMX.spirit) return; const name = FAM.me || 'You'; CMX.spirit = { from: name, day: dayCount }; cmxLog('death', name + ' dies. Something blue rises out of the body and drifts.'); try { const b = spawnMob('villager', P.x, P.y, P.z); initVillager(b, { name, age: FAM.age, mood: 0 }); b.v.dna = JSON.parse(JSON.stringify(playerDNA())); b.v.sex = FAM.sex; b.dead = true; } catch (_) {}
  P.hp = 100; P.hurtT = 2; P.flying = true; try { updateFlyUI(); } catch (_) {} FAM.me = ''; document.body.classList.add('cmxSpirit'); toast('cmx', 'You are a blue light now. Drift to anyone and press Interact (Y) to take their body.', 7000); cmxHit('spirit'); }
function cmxSpiritEnd() { if (!CMX.spirit) return; CMX.spirit = null; document.body.classList.remove('cmxSpirit'); P.flying = false; try { updateFlyUI(); } catch (_) {} }
{ const old = thirdPerson63; thirdPerson63 = function () { if (CMX.spirit) return false; return old.apply(this, arguments); }; }
{ const old = drawViewModel; drawViewModel = function () { if (CMX.spirit) return; return old.apply(this, arguments); }; }
HH.on('light116:lights', function (list) { try { if (CMX.spirit && Array.isArray(list)) { const t = performance.now() / 1000; list.unshift({ x: P.x, y: P.y + .6 + Math.sin(t * 2) * .12, z: P.z, r: 11, c: [.25, .5, 1], i: 4 + Math.sin(t * 3) * .5, ph: 0 }); } } catch (_) {} return list; }, { id: 'light116@creative120spirit', owner: 'lead', order: 120000 });
{ const st = document.createElement('style'); st.textContent = 'body.cmxSpirit::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(circle at 50% 58%,rgba(120,175,255,.22) 0,rgba(60,110,240,.16) 30%,rgba(20,50,160,.32) 70%,rgba(5,15,70,.7) 100%)}body.cmxSpirit::before{content:"";position:fixed;left:50%;top:60%;width:9vh;height:9vh;margin:-4.5vh 0 0 -4.5vh;border-radius:50%;pointer-events:none;z-index:5;background:radial-gradient(circle,rgba(230,245,255,.95) 0,rgba(120,180,255,.7) 30%,rgba(60,120,255,0) 70%);filter:blur(2px);animation:cmxWisp 2.2s ease-in-out infinite}@keyframes cmxWisp{50%{transform:translateY(-6px) scale(1.12);opacity:.8}}'; document.head.appendChild(st); }

/* ---------- the chronicle ---------- */
function cmxLog(kind, t) { CMX.log.push({ d: dayCount, h: Math.floor(gameHour ? gameHour() : 12), k: kind, t }); if (CMX.log.length > 400) CMX.log.splice(0, CMX.log.length - 400); try { if (['community', 'ship', 'raid', 'law', 'culture', 'faith'].includes(kind)) crier(t); } catch (_) {} }

/* ---------- panels (controller: every choice is a focusable button) ---------- */
let CMX_UI = {};
function cmxPanel(title, html, back, extra) {
  CMX_UI = {}; let n = 0; const body = html.replace(/<cx ([a-z0-9_]+)( on)?>([\s\S]*?)<\/cx>/g, (m, k, on, label) => '<button class="btn cmxb' + (on ? ' on' : '') + '" data-cx="' + k + '">' + label + '</button>');
  panel70(title, '<div class="cmx120">' + body + '</div>', [...(extra || []), ['cmxBack', 'Back', back || closePanel]]); const b = document.getElementById('cmxBack'); if (b) b.dataset.a = 'back';
  for (const el of document.querySelectorAll('#screen [data-cx]')) el.onclick = ev => { ev.stopPropagation(); const f = CMX_UI[el.dataset.cx]; if (f) { try { f(); } catch (err) { cmxErr('ui', err); } } };
  try { const f = document.querySelector('#screen .cmxb'); if (f && typeof padFocus === 'function' && PAD.on) padFocus(f); } catch (_) {}
}
let CMX_K = 0; function cx(label, fn, on) { const k = 'k' + (CMX_K++); CMX_UI[k] = fn; return '<cx ' + k + (on ? ' on' : '') + '>' + label + '</cx>'; }
function cmxRender(title, build, back) { CMX_K = 0; const fns = {}; const save = CMX_UI; CMX_UI = fns; const html = build(); const keep = CMX_UI; cmxPanel(title, html, back); Object.assign(CMX_UI, keep); for (const el of document.querySelectorAll('#screen [data-cx]')) el.onclick = ev => { ev.stopPropagation(); const f = keep[el.dataset.cx]; if (f) { try { f(); } catch (err) { cmxErr('ui', err); } } }; }
{ const st = document.createElement('style'); st.textContent = `
.cmx120{max-height:calc(100vh - 150px);overflow:auto;padding-right:4px}#screen .panel:has(.cmx120){max-width:min(97vw,1000px)!important;width:97vw!important;max-height:96vh!important;padding-top:.6rem!important;padding-bottom:.6rem!important}#screen .panel:has(.cmx120) h2{margin:.1rem 0 .3rem!important;font-size:1.05rem!important}.cmx120 h3{margin:.7rem 0 .3rem;font-size:.85rem;letter-spacing:.12em;text-transform:uppercase;color:#d9b45a}
.cmx120 .row{display:flex!important;flex-wrap:wrap;gap:.3rem;align-items:center;justify-content:flex-start!important;margin:.1rem 0!important;padding:.15rem 0!important;border:0!important;min-height:0!important}.cmx120 .lab{min-width:8.5rem;font-size:.82rem;color:#e2d5b6}.cmx120 .grid2{display:grid;grid-template-columns:1fr 1fr;column-gap:.8rem}
.cmx120 .cmxb{min-height:32px!important;height:auto!important;padding:.2rem .6rem!important;margin:0!important;font-size:.82rem!important;width:auto!important;display:inline-block!important}.cmx120 .cmxb::after{content:none!important;display:none!important}.cmx120 .cmxb.on{background:#8a3a2a;color:#fff;border-color:#e0a070}
.cmx120 p.small{opacity:.85;font-size:.8rem;line-height:1.4}.cmx120 .tree{display:grid;grid-template-columns:repeat(8,1fr);gap:.25rem;font-size:.72rem;text-align:center}
.cmx120 .tree .c{background:#1d1712;border:1px solid #3a2e22;border-radius:6px;padding:.2rem .1rem}.cmx120 .tree .cmxb{font-size:.72rem!important;padding:.1rem .3rem!important;min-height:26px!important}.cmx120 .tree .c.s2{grid-column:span 2}.cmx120 .tree .c.s4{grid-column:span 4}.cmx120 .tree .c.s8{grid-column:span 8}
.cmx120 .log p{margin:.15rem 0;font-size:.8rem;border-bottom:1px solid #2a221a;padding-bottom:.15rem}.cmx120 canvas{width:min(62vh,100%);aspect-ratio:1;border:1px solid #5a4a34;border-radius:6px;display:block;margin:.3rem auto}
#cmxWheel{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#0008 0,#000c 70%)}#cmxWheel .ring{position:relative;width:min(96vw,980px);height:90vh}
#cmxWheel button{position:absolute;transform:translate(-50%,-50%);width:7.6rem;min-height:2.5rem;border-radius:1.3rem;background:#1d1712ee;border:1.5px solid #c9a24f;color:#fff3d6;font:600 .76rem Georgia,serif;padding:.25rem .45rem}
#cmxWheel button.padfocus,#cmxWheel button:focus{background:#8a3a2a;border-color:#ffd38a}#cmxWheel .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;color:#e2d5b6;font:italic .8rem Georgia,serif;width:10rem}
body.cmx120:not(.cmxStory) #obj837,body.cmx120:not(.cmxStory) #qg837{display:none!important}`; document.head.appendChild(st); }

/* ---------- the Creator's hub (the wheel) ---------- */
const CMX_HUB = [
  ['Build Book', () => { cmxWheelClose(); try { bbOpen113(); } catch (_) { try { toggleTV(); } catch (__) {} } }],
  ['People & spawning', () => cmxPeopleHub()], ['Law book', () => cmxLawPanel(null)], ['Events', () => cmxEventsPanel()], ['Time', () => cmxTimePanel()],
  ['Possess someone', () => cmxPossessPick()], ['Census & families', () => cmxCensus(0)], ['Maps', () => cmxMapPanel('culture')], ['Chronicle', () => cmxChronicle(0)],
  ['Faith & culture', () => cmxFaithPanel()], ['Town growth', () => cmxGrowPanel()], ['Goals & switches', () => cmxGoalsPanel()]];
function cmxWheel() {
  if (!cmxOn()) return; if (document.getElementById('cmxWheel')) return cmxWheelClose(); if (inMenu && !paused) return; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
  inMenu = true; paused = true; setHud(false); const w = document.createElement('div'); w.id = 'cmxWheel'; const n = CMX_HUB.length;
  w.innerHTML = '<div class="ring">' + CMX_HUB.map(([l], i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return '<button data-i="' + i + '" style="left:' + (50 + Math.cos(a) * 42).toFixed(1) + '%;top:' + (50 + Math.sin(a) * 41).toFixed(1) + '%">' + cmxH(l) + '</button>'; }).join('') + '<div class="mid">The Creator<br><small>Day ' + dayCount + ' · ' + villagers().filter(e => !e.dead).length + ' living</small></div></div>';
  document.body.appendChild(w); for (const b of w.querySelectorAll('button')) b.onclick = ev => { ev.stopPropagation(); const f = CMX_HUB[+b.dataset.i][1]; w.remove(); f(); };
  w.onclick = () => cmxWheelClose(); try { if (PAD.on) padFocus(w.querySelector('button')); } catch (_) {} cmxHit('wheel');
}
function cmxWheelClose() { const w = document.getElementById('cmxWheel'); if (w) w.remove(); if (scr.classList.contains('hidden')) { inMenu = false; paused = false; setHud(true); } }
function cmxBack() { closePanel(); cmxWheel(); }
/* the wheel is focusable like any panel: point the pad focus helpers at it */
{ const old = padRoot; padRoot = function () { const w = document.getElementById('cmxWheel'); if (w) return w; return old.apply(this, arguments); }; }
/* touchpad: a quick press is the map as before; held for half a second it is the Creator's wheel. Keyboard: C */
const CMX_TP = { t: 0, down: false, fired: false };
HH.on('padTick:before', function (dt) { try { if (!cmxOn()) return; const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); const b = g && g.buttons && g.buttons[17]; const down = !!(b && b.pressed);
  if (down) { CMX_TP.t += (typeof dt === 'number' && dt < 1 ? dt : .016); if (!CMX_TP.fired && CMX_TP.t > .45) { CMX_TP.fired = true; cmxWheel(); } } else { CMX_TP.t = 0; CMX_TP.fired = false; }
  if (document.getElementById('cmxWheel') && g && g.buttons[1] && g.buttons[1].pressed && !CMX_TP.b1) cmxWheelClose(); CMX_TP.b1 = !!(g && g.buttons[1] && g.buttons[1].pressed);
} catch (_) {} }, { id: 'padTick@creative120', owner: 'lead', order: -120 });
addEventListener('keydown', ev => { try { if ((ev.key === 'c' || ev.key === 'C') && cmxOn() && !/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) { ev.preventDefault(); cmxWheel(); } } catch (_) {} });
/* and a Creative page in the pause menu */
HH.on('openPause:filter', function (r) { try { if (!isCreative()) return r; const p = scr.querySelector('.panel'); if (p && !p.querySelector('#cmxPause')) { const b = document.createElement('button'); b.id = 'cmxPause'; b.className = 'btn pri'; b.innerHTML = 'Creative tools<small>Spawn people, laws, events, time, possess, census, maps, chronicle (hold the touchpad in play)</small>'; b.onclick = e => { e.stopPropagation(); hideScreen(); inMenu = false; paused = false; cmxWheel(); }; const first = p.querySelector('button'); if (first) first.insertAdjacentElement('afterend', b); else p.appendChild(b); } } catch (err) { cmxErr('pause', err); } return r; }, { id: 'openPause@creative120', owner: 'lead', order: 120000 });

/* ---------- people: the mix editor (used by the spawn item and each spawner) ---------- */
function cmxPeopleHub() { const M = CMX.mix || (CMX.mix = cmxMixDefault());
  cmxRender('People', () => '<p class="small">The spawn item (in your bag and hotbar) and each village spawner make people from a mix. Place a spawner from the Build Book (Tools), then interact with it to give it its own mix.</p>' +
    '<div class="row">' + cx('Edit the spawn item’s mix', () => cmxMixPanel(M, 'Spawn item mix', cmxPeopleHub)) + cx('Put the spawn item in my hands', () => { giveItem('cmx_spawn', 1, true); const i = hotbar.indexOf('cmx_spawn'); if (i >= 0) sel = i; try { refreshHotbar(); } catch (_) {} closePanel(); toast('cmx', 'Aim at clear ground and press Y to create a person.', 3400); }) + cx('Spawn one here now', () => { closePanel(); const [x, z] = cmxAim(3); cmxSpawn(M, x, z, {}); }) + '</div>' +
    '<p class="small">Current mix: ' + cmxH(cmxMixText(M)) + '</p><h3>Spawners on the island</h3>' + (props.filter(p => p.tid === 'cmx_spawner').map(p => { const S = cmxSp(p); return '<div class="row"><span class="lab">' + cmxH(cmxMixText(S)) + ' · ' + cmxSpAlive(S) + '/' + S.cap + '</span>' + cx('Settings', () => cmxMixPanel(S, 'Village spawner', cmxPeopleHub, p)) + cx('Go there', () => { P.x = p.cx + 2; P.z = p.cz + 2; P.y = groundY(Math.floor(P.x), Math.floor(P.z)) + 1.1; closePanel(); }) + '</div>'; }).join('') || '<p class="small">None yet.</p>'), cmxBack); }
function cmxMixText(M) { const s = Object.entries(M.shares || {}).filter(([, v]) => v > 0); const t = s.reduce((a, [, v]) => a + v, 0) || 1; return s.map(([k, v]) => Math.round(v / t * 100) + '% ' + (CMX_G[k] ? CMX_G[k].n : k)).join(' · ') + (M.raised && M.raised !== 'auto' ? ', raised ' + (CMX_G[M.raised] || { n: M.raised }).n : '') + (M.cls && M.cls !== 'auto' ? ', ' + CMX_CLASS[M.cls].n.toLowerCase() : ''); }
function cmxGroupKeys() { return CMX_ORDER.concat(Object.keys(CMX_G).filter(k => !CMX_ORDER.includes(k))); }
function cmxMixPanel(M, title, back, prop) {
  const again = () => cmxMixPanel(M, title, back, prop); const G = cmxGroupKeys(); const sh = M.shares, tot = Object.values(sh).reduce((a, v) => a + (v > 0 ? v : 0), 0) || 1;
  cmxRender(title, () => {
    let h = '<h3>Ancestry shares</h3><p class="small">Up to every people at once. The game builds 8 great-grandparents to match, then breeds down so looks really come from them.</p>';
    h += '<div class="grid2">'; for (const k of G) { const v = sh[k] || 0; h += '<div class="row"><span class="lab" style="min-width:7.5rem">' + cmxH(CMX_G[k].n) + ' · ' + Math.round(v / tot * 100) + '%</span>' + cx('−', () => { sh[k] = Math.max(0, v - 10); if (!sh[k]) delete sh[k]; again(); }) + cx('+', () => { sh[k] = v + 10; again(); }) + cx('Only', () => { for (const q in sh) delete sh[q]; sh[k] = 100; again(); }) + '</div>'; } h += '</div>';
    h += '<h3>Family tree (optional)</h3><p class="small">Set any parent, grandparent or great-grandparent by hand. Empty slots follow the shares.</p>' + cmxTreeEditor(M, again);
    h += '<h3>Raised in</h3><div class="row">' + [['auto', 'From the family']].concat(G.map(k => [k, CMX_G[k].n])).map(([k, n]) => cx(cmxH(n), () => { M.raised = k; again(); }, M.raised === k)).join('') + '</div><p class="small">Blood sets the looks. Where they were raised sets their first tongue, faith and dress; the law can still ban or force those.</p>';
    h += '<h3>Class</h3><div class="row">' + Object.entries(CMX_CLASS).map(([k, c]) => cx(cmxH(c.n), () => { M.cls = k; again(); }, M.cls === k)).join('') + '</div>';
    h += '<h3>Who</h3><div class="row"><span class="lab">Sex</span>' + [['any', 'Any'], ['f', 'Women'], ['m', 'Men']].map(([k, n]) => cx(n, () => { M.sex = k; again(); }, M.sex === k)).join('') + '</div>';
    h += '<div class="row"><span class="lab">Age ' + M.age[0] + '–' + M.age[1] + '</span>' + cx('Younger', () => { M.age = [Math.max(16, M.age[0] - 5), Math.max(18, M.age[1] - 5)]; again(); }) + cx('Older', () => { M.age = [Math.min(70, M.age[0] + 5), Math.min(85, M.age[1] + 5)]; again(); }) + cx('Children instead', () => { M.kids = !M.kids; again(); }, M.kids) + '</div>';
    h += '<div class="row"><span class="lab">The Pale</span>' + [['none', 'Human'], ['some', 'Some hybrids'], ['hybrid', 'All hybrids'], ['pale', 'Pale Ones']].map(([k, n]) => cx(n, () => { M.pale = k; again(); }, M.pale === k)).join('') + '</div>';
    if (prop) { h += '<h3>This spawner</h3><div class="row"><span class="lab">One every ' + M.every + ' h, up to ' + M.cap + '</span>' + cx('Faster', () => { M.every = Math.max(1, M.every - 1); again(); }) + cx('Slower', () => { M.every = Math.min(48, M.every + 1); again(); }) + cx('Cap −', () => { M.cap = Math.max(1, M.cap - 2); again(); }) + cx('Cap +', () => { M.cap = Math.min(200, M.cap + 2); again(); }) + cx(M.on ? 'Spawning: on' : 'Spawning: off', () => { M.on = !M.on; again(); }, M.on) + '</div>'; }
    h += '<div class="row">' + cx('Preview one', () => { const t = cmxTree(M, 'preview' + Math.random()); toast('cmx', cmxAncText(t.anc) + ' · raised ' + ((CMX_G[M.raised !== 'auto' ? M.raised : cmxRaisedAuto(t)] || {}).n || ''), 4200); }) + cx('Spawn one now', () => { closePanel(); const [x, z] = prop ? [prop.cx, prop.cz] : cmxAim(3); const e = cmxSpawn(M, x, z, prop ? { spawner: String(prop.id), r: 4 } : {}); if (prop && e && e.v && e.v.dna) M.made.push(e.v.dna.uid); }) + cx('Copy to the spawn item', () => { CMX.mix = Object.assign(JSON.parse(JSON.stringify(M)), { made: undefined }); toast('cmx', 'The spawn item uses this mix now.', 2000); }) + '</div>';
    return h; }, back);
}
function cmxTreeEditor(M, again) {
  const T = M.tree || (M.tree = { p: [null, null], gp: [null, null, null, null], ggp: Array(8).fill(null) }); const G = cmxGroupKeys();
  const cyc = (arr, i) => () => { const cur = arr[i], j = cur == null ? 0 : G.indexOf(cur) + 1; arr[i] = j >= G.length ? null : G[j]; again(); };
  const cell = (arr, i, span, who) => '<div class="c s' + span + '">' + who + '<br>' + cx(cmxH(arr[i] ? CMX_G[arr[i]].n : 'auto'), cyc(arr, i), !!arr[i]) + '</div>';
  return '<div class="tree">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => cell(T.ggp, i, 1, 'GG' + (i + 1))).join('') + [0, 1, 2, 3].map(i => cell(T.gp, i, 2, ['Mother’s mother', 'Mother’s father', 'Father’s mother', 'Father’s father'][i])).join('') + [0, 1].map(i => cell(T.p, i, 4, i ? 'Father' : 'Mother')).join('') + '</div><div class="row">' + cx('Clear the tree', () => { M.tree = null; again(); }) + '</div>';
}

/* ---------- the law book ---------- */
function cmxLawPanel(wid) {
  const L = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(), again = () => cmxLawPanel(wid), base = cmxLaw();
  cmxRender(wid ? 'Ward law: ' + ((wardById(wid) || {}).name || 'ward') : 'The island’s law', () => {
    let h = wid ? '<p class="small">This ward follows the island’s law unless you set something here.</p>' : '<p class="small">The island’s law. Wards can override it below. It drives the game’s own law for the enslaved and the Crown’s census where those run.</p>';
    h += '<h3>Tongues</h3>'; for (const t of ['keilan', 'castilian', 'french', 'english', 'saro', 'talo', 'hiromb', 'bigbaka']) { const cur = (L.tongue && L.tongue[t]) || (wid ? null : 'allowed'); h += '<div class="row"><span class="lab">' + CMX_TONGUE[t] + '</span>' + Object.entries(CMX_TLAW).map(([k, n]) => cx(n, () => { cmxSetTongueLaw(t, k, wid); again(); }, cur === k)).join('') + (wid && cur ? cx('Island law', () => { delete L.tongue[t]; again(); }) : '') + '</div>'; }
    for (const [k, D] of Object.entries(CMX_LAWS)) { if (k === 'free' && !wid) continue; const cur = L[k] != null ? String(L[k]) : wid ? null : String(base[k]); h += '<h3>' + cmxH(D.n) + '</h3><div class="row">' + Object.entries(D.v).map(([v, n]) => cx(cmxH(n), () => { cmxSetLaw(k, v === 'true' ? true : v === 'false' ? false : v, wid); again(); }, cur === v)).join('') + (wid && L[k] != null ? cx('Island law', () => { delete L[k]; again(); }) : '') + '</div>'; }
    if (!wid) { h += '<h3>Wards</h3>' + (wards.length ? wards.map(w => '<div class="row"><span class="lab">' + cmxH(w.name) + '</span>' + cx('Its law', () => cmxLawPanel(w.id)) + '</div>').join('') : '<p class="small">No wards yet. Paint wards in the Town panel (Wards tab), like districts in Skylines.</p>') + '<div class="row">' + cx('Paint wards', () => { closePanel(); openTown('wards'); }) + '</div>'; }
    return h; }, wid ? () => cmxLawPanel(null) : cmxBack);
}

/* ---------- events, time ---------- */
function cmxEventsPanel() { const again = cmxEventsPanel; cmxRender('Events', () => '<div class="row"><span class="lab">Size</span>' + [1, 2, 3].map(d => cx(CMX_DIAL[d], () => { CMX.dial = d; again(); }, CMX.dial === d)).join('') + '</div><h3>Ships</h3><div class="row">' + Object.entries(CMX_SHIPS).map(([k, S]) => cx(cmxH(S.n), () => { closePanel(); cmxShip(k, CMX.dial); })).join('') + '</div><h3>The Pale</h3><div class="row">' + cx('A Pale raid now', () => { closePanel(); cmxPaleRaid(CMX.dial, null); }) + (wards.length ? wards.map(w => cx('Raid on ' + cmxH(w.name), () => { closePanel(); cmxPaleRaid(CMX.dial, w.id); })).join('') : '') + cx('The sickness breaks out', () => { closePanel(); cmxSickness(CMX.dial); }) + '</div><p class="small">Events run full strength. A huge raid can empty a ward.</p>', cmxBack); }
function cmxTimePanel() { cmxRender('Time', () => '<p class="small">Day ' + dayCount + ', ' + String(Math.floor(gameHour())).padStart(2, '0') + ':00. ' + villagers().filter(e => !e.dead).length + ' living.</p><h3>Skip days</h3><div class="row">' + [1, 3, 7].map(n => cx(n + (n > 1 ? ' days' : ' day'), () => cmxSkipDays(n))).join('') + '</div><h3>Jump years</h3><p class="small">People age, court, marry, have children and die; laws wear tongues down; new peoples form. Like the heir’s 18-year skip.</p><div class="row">' + [1, 5, 10, 18].map(y => cx(y + (y > 1 ? ' years' : ' year'), () => { closePanel(); cmxJumpYears(y); })).join('') + '</div><h3>Clock</h3><div class="row">' + cx(timeFrozen ? 'Time is stopped' : 'Stop time', () => { timeFrozen = !timeFrozen; cmxTimePanel(); }, timeFrozen) + cx('Morning', () => { tod = .02; cmxTimePanel(); }) + cx('Noon', () => { tod = .25; cmxTimePanel(); }) + cx('Dusk', () => { tod = .55; cmxTimePanel(); }) + cx('Midnight', () => { tod = .75; cmxTimePanel(); }) + '</div>', cmxBack); }
function cmxPossessPick() { const V = villagers().filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 14); const pale = ents.filter(e => !e.dead && ['wanderer', 'husk'].includes(e.type)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 3);
  cmxRender('Possess someone', () => '<p class="small">Step into anyone’s life: their body, tongues, standing and family. The life you leave goes on without you, and remembers what you did.</p>' + V.map(e => '<div class="row"><span class="lab">' + cmxH(e.v.name) + ' · ' + Math.floor(e.v.age ?? 20) + '</span>' + cx('Possess', () => cmxPossess(e)) + '</div>').join('') + (pale.length ? '<h3>The Pale</h3>' + pale.map(e => '<div class="row"><span class="lab">' + cmxH(e.turnedName || 'A Pale One') + '</span>' + cx('Possess', () => cmxPossess(e)) + '</div>').join('') : ''), cmxBack); }

/* ---------- census, families, person ---------- */
function cmxCensus(page) {
  const V = villagers().filter(e => !e.dead), c = (f) => { const o = {}; for (const e of V) { const k = f(e); if (k) o[k] = (o[k] || 0) + 1; } return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => n + ' ' + k).join(' · '); };
  const per = 10, P0 = page * per, list = V.slice().sort((a, b) => a.v.name.localeCompare(b.v.name)).slice(P0, P0 + per);
  cmxRender('Census', () => '<p class="small"><b>' + V.length + ' living.</b> ' + CMX.couples + ' couples formed, ' + CMX.born + ' born in Creative' + (CMX.palenque ? ', ' + CMX.palenque + ' free on the high ground' : '') + '.</p>' +
    '<h3>Raised as</h3><p class="small">' + cmxH(c(e => (CMX_G[cmxRaisedOf(e)] || {}).n)) + '</p><h3>Mixed ancestry</h3><p class="small">' + V.filter(e => e.v.cmx && Object.keys(e.v.cmx.anc || {}).length > 1).length + ' people of more than one people. ' + cmxH(c(e => e.v.cmx && Object.keys(e.v.cmx.anc || {}).length > 2 ? 'of ' + Object.keys(e.v.cmx.anc).length + ' peoples' : null)) + '</p>' +
    '<h3>First tongue</h3><p class="small">' + cmxH(c(e => e.v.cmxT ? CMX_TONGUE[e.v.cmxT.first] : null)) + '</p><h3>Class</h3><p class="small">' + cmxH(c(e => e.v.cmx ? (CMX_CLASS[e.v.cmx.cls] || {}).n : null)) + '</p><h3>Faith</h3><p class="small">' + cmxH(c(e => cmxFaithName(cmxFaithOf(e)))) + '</p>' +
    (Object.keys(CMX.comm).length ? '<h3>Peoples that formed here</h3><p class="small">' + cmxH(Object.values(CMX.comm).map(q => q.name + ' (day ' + q.day + ')').join(' · ')) + '</p>' : '') +
    '<h3>Everyone</h3>' + list.map(e => '<div class="row"><span class="lab">' + cmxH(e.v.name) + ' · ' + Math.floor(e.v.age ?? 0) + '</span>' + cx('Family', () => cmxPersonPanel(e, () => cmxCensus(page))) + '</div>').join('') + '<div class="row">' + (page > 0 ? cx('Previous', () => cmxCensus(page - 1)) : '') + (P0 + per < V.length ? cx('Next', () => cmxCensus(page + 1)) : '') + '</div>', cmxBack);
}
function cmxPersonPanel(e, back) {
  const v = e.v, T = v.cmxTree, kids = villagers().filter(k => !k.dead && (k.v.parents66 || []).some(p => p && Number(p.id) === Number(id71(e)))), par = (v.parents66 || []).map(p => villagers().find(o => Number(id71(o)) === Number(p && p.id))).filter(Boolean), pt = cmxPartnerOf(e);
  cmxRender(v.name, () => '<p class="small">' + Math.floor(v.age ?? 0) + ' · ' + (sexOf(e) === 'f' ? 'woman' : 'man') + ' · raised ' + cmxH((CMX_G[cmxRaisedOf(e)] || {}).n || '') + ' · ' + cmxH(v.cmx ? (CMX_CLASS[v.cmx.cls] || { n: '' }).n : '') + (cmxHeld(e) ? ' · held' : '') + (v.cmx && v.cmx.pale ? ' · a hybrid' + (v.cmx.flesh ? ' who needs flesh' : '') : '') + '</p>' +
    '<p class="small"><b>Ancestry:</b> ' + cmxH(cmxAncText(cmxAncOf(e))) + '</p><p class="small"><b>Tongues:</b> ' + cmxH(v.cmxT ? Object.entries(v.cmxT.know).filter(([, n]) => n >= 20).sort((a, b) => b[1] - a[1]).map(([t, n]) => (CMX_TONGUE[t] || t) + (t === v.cmxT.first ? ' (first)' : '') + ' ' + Math.round(n)).join(', ') + (v.cmxT.lost ? '. Lost: ' + v.cmxT.lost.map(t => CMX_TONGUE[t] || t).join(', ') : '') : '') + '</p>' +
    '<p class="small"><b>Faith:</b> ' + cmxH(cmxFaithName(cmxFaithOf(e))) + (v.cmx && v.cmx.secret ? ' (in secret)' : '') + (v.cmx && v.cmx.own ? '. Born ' + cmxH(v.cmx.own) : '') + '</p>' +
    (T ? '<h3>Family tree</h3><div class="tree">' + (T.ggp ? T.ggp.map(g => '<div class="c">' + cmxH((CMX_G[g] || { n: g }).n) + '</div>').join('') : '') + (T.gp ? T.gp.map(g => '<div class="c s2">' + cmxH(String(g).replace(/^mix:/, '').split('+').map(k => (CMX_G[k] || { n: k }).n).join(' + ')) + '</div>').join('') : '') + (T.p || []).map((g, i) => '<div class="c s4">' + (i ? 'Father: ' : 'Mother: ') + cmxH(String(g).split('+').map(k => (CMX_G[k] || { n: k }).n).join(' + ')) + '</div>').join('') + '<div class="c s8">' + cmxH(v.name) + '</div></div>' : '') +
    '<h3>Family</h3><div class="row">' + par.map(p => cx('Parent: ' + cmxH(p.v.name), () => cmxPersonPanel(p, back))).join('') + (pt ? cx('Partner: ' + cmxH(pt.v.name), () => cmxPersonPanel(pt, back)) : '') + kids.map(k => cx('Child: ' + cmxH(k.v.name), () => cmxPersonPanel(k, back))).join('') + '</div><div class="row">' + cx('Possess', () => cmxPossess(e)) + ((v.age ?? 0) >= 16 ? cx('Have a child with…', () => cmxChildPick(e)) : '') + cx('Make them a prophet', () => cmxProphet(e)) + '</div>', back || cmxBack);
}

/* ---------- maps ---------- */
const CMX_COL = { keilan: '#c8743a', castilian: '#c9a24f', french: '#6f8fd0', english: '#c85a6a', ndasaro: '#5aa070', talowe: '#8a6ac8', hirombe: '#3aa0a8', bigbaka: '#e0c060', keistila: '#d89a50', nasi: '#a06a3a', ladino: '#b0b0b0', meiskeila: '#c87aa0' };
function cmxColOf(k, i) { return CMX_COL[k] || (CMX.cultures && CMX.cultures[k] && CMX.cultures[k].col) || (CMX.faiths && CMX.faiths[k] && CMX.faiths[k].col) || ['#9ad', '#d9a', '#ad9', '#da9', '#9da', '#a9d'][i % 6]; }
function cmxMapPanel(layer) {
  cmxRender('Maps', () => '<div class="row">' + [['culture', 'Peoples'], ['tongue', 'First tongues'], ['faith', 'Faiths'], ['mood', 'Mood & unrest'], ['danger', 'Danger: the Pale and the held']].map(([k, n]) => cx(n, () => cmxMapPanel(k), layer === k)).join('') + '</div><canvas id="cmxMapCv" width="512" height="512"></canvas><p class="small" id="cmxMapKey"></p>', cmxBack);
  try { const cv = document.getElementById('cmxMapCv'), g = cv.getContext('2d'); try { const T = map8Terrain(); g.drawImage(T, 0, 0, 512, 512); } catch (_) { g.fillStyle = '#2a2418'; g.fillRect(0, 0, 512, 512); } g.fillStyle = '#0006'; g.fillRect(0, 0, 512, 512);
    const sx = 512 / SX, sz = 512 / SZ, key = {}, keys = []; const val = e => layer === 'culture' ? cmxRaisedOf(e) : layer === 'tongue' ? (e.v.cmxT ? e.v.cmxT.first : 'castilian') : layer === 'faith' ? cmxFaithOf(e) : null;
    for (const e of ents) { if (e.dead) continue; let col = null;
      if (e.type === 'villager' && e.v) { if (layer === 'mood') { const m = e.v.mood ?? 60; col = m < 30 ? '#e04030' : m < 50 ? '#e0a030' : '#60c060'; } else if (layer === 'danger') col = e.v.hybrid120 ? '#d0d0ff' : cmxHeld(e) ? '#e0a030' : null; else { const k = val(e); if (!(k in key)) { key[k] = keys.length; keys.push(k); } col = cmxColOf(k, key[k]); } }
      else if (layer === 'danger' && ['wanderer', 'husk', 'burster'].includes(e.type)) col = '#ffffff';
      if (col) { g.fillStyle = col; g.beginPath(); g.arc(e.x * sx, e.z * sz, layer === 'danger' && e.type !== 'villager' ? 5 : 3.2, 0, 6.283); g.fill(); } }
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(P.x * sx, P.z * sz, 6, 0, 6.283); g.stroke();
    const K = document.getElementById('cmxMapKey'); if (K) K.innerHTML = layer === 'mood' ? 'Green content · amber unhappy · red miserable (riots when a ward stays red, if Unrest is on).' : layer === 'danger' ? 'White: Pale Ones · pale blue: hybrids · amber: people held.' : keys.map((k, i) => '<span style="color:' + cmxColOf(k, i) + '">●</span> ' + cmxH(layer === 'tongue' ? (CMX_TONGUE[k] || k) : layer === 'faith' ? cmxFaithName(k) : (CMX_G[k] || { n: k }).n)).join(' · ') + ' · ○ you';
  } catch (err) { cmxErr('map', err); }
}
function cmxChronicle(page) { const L = CMX.log.slice().reverse(), per = 25; cmxRender('Chronicle', () => '<div class="log">' + (L.slice(page * per, page * per + per).map(q => '<p><b>Day ' + q.d + '</b> · ' + cmxH(q.t) + '</p>').join('') || '<p>Nothing written yet.</p>') + '</div><div class="row">' + (page > 0 ? cx('Newer', () => cmxChronicle(page - 1)) : '') + ((page + 1) * per < L.length ? cx('Older', () => cmxChronicle(page + 1)) : '') + '</div>', cmxBack); }

/* ---------- faith and culture designer ---------- */
const CMX_MARKS = ['✶', '◆', '☼', '☾', '✚', '◎', '▲', '❖']; const CMX_COLS = ['#c9a24f', '#8fb36a', '#6f8fd0', '#c85a6a', '#a87ad0', '#d89a50', '#58b0a8', '#e0e0e0'];
const CMX_FAITH_NAMES = ['The Shore Way', 'The Kept Fire', 'The Quiet Bread', 'The Two Hearths', 'The Open Door', 'The Salt Saints', 'The Tree Watch', 'The Low Moon'];
const CMX_CULT_NAMES = ['Salt-born', 'Ridge folk', 'Harbour people', 'Tide-kin', 'The between people', 'Ash-born'];
function cmxFaithPanel() {
  const F = CMX.faiths || {}, U = CMX.cultures || {};
  cmxRender('Faith & culture', () => '<h3>Faiths</h3>' + (Object.values(F).map(f => '<div class="row"><span class="lab" style="color:' + f.col + '">' + f.mark + ' ' + cmxH(f.name) + ' · ' + villagers().filter(e => !e.dead && e.v.cmx && e.v.cmx.faith === f.id).length + '</span>' + cx('Design', () => cmxFaithDesign(f)) + '</div>').join('') || '<p class="small">None made yet.</p>') + '<div class="row">' + cx('Found a new faith', () => cmxFaithDesign(cmxNewFaith({ name: cmxPick(CMX_FAITH_NAMES) }))) + '</div>' +
    '<h3>Cultures</h3><p class="small">Peoples also form by themselves from mixing (see the census). Here you can found one by hand.</p>' + (Object.values(U).map(c => '<div class="row"><span class="lab" style="color:' + c.col + '">' + c.mark + ' ' + cmxH(c.name) + '</span>' + cx('Design', () => cmxCultureDesign(c)) + '</div>').join('') || '') + '<div class="row">' + cx('Found a new culture', () => cmxCultureDesign(cmxNewCulture({ name: cmxPick(CMX_CULT_NAMES) }))) + '</div>', cmxBack);
}
function cmxNameRow(o, list, again) { return '<div class="row"><span class="lab">Name: ' + cmxH(o.name) + '</span>' + cx('Another name', () => { o.name = cmxPick(list.filter(n => n !== o.name)); again(); }) + cx('Type a name', () => { const n = prompt('Name', o.name); if (n && n.trim()) { o.name = n.trim().slice(0, 40); again(); } }) + '</div><div class="row"><span class="lab">Mark</span>' + CMX_MARKS.map(m => cx(m, () => { o.mark = m; again(); }, o.mark === m)).join('') + '</div><div class="row"><span class="lab">Colour</span>' + CMX_COLS.map(c => cx('<span style="color:' + c + '">●</span>', () => { o.col = c; again(); }, o.col === c)).join('') + '</div>'; }
function cmxFaithDesign(f) { const again = () => cmxFaithDesign(f); const pr = f.prophet && villagers().find(e => e.v.dna && e.v.dna.uid === f.prophet);
  cmxRender(f.mark + ' ' + f.name, () => cmxNameRow(f, CMX_FAITH_NAMES, again) + '<h3>Beliefs (they act on these)</h3>' + Object.entries(CMX_BELIEFS).map(([k, b]) => '<div class="row">' + cx(cmxH(b.n), () => { const i = f.beliefs.indexOf(k); if (i >= 0) f.beliefs.splice(i, 1); else f.beliefs.push(k); again(); }, f.beliefs.includes(k)) + '<span class="small">' + cmxH(b.d) + '</span></div>').join('') +
    '<h3>Holy days</h3><div class="row">' + [[7, 'Every week'], [14, 'Every two weeks'], [30, 'Every month']].map(([n, l]) => cx(l, () => { f.holy = n; again(); }, f.holy === n)).join('') + '</div><h3>Roots</h3><div class="row">' + ['church', 'keilan', 'own'].map(k => cx(cmxFaithName(k), () => { const i = f.roots.indexOf(k); if (i >= 0) f.roots.splice(i, 1); else f.roots.push(k); again(); }, f.roots.includes(k))).join('') + '</div>' +
    '<h3>Spreading it</h3><p class="small">Prophet: ' + (pr ? cmxH(pr.v.name) : 'none') + '. Shrines: build “Shrine of a new faith” from the Build Book (Tools). Families pass it on; ward law can protect or ban it.</p><div class="row">' + cx('Make the nearest person its prophet', () => { const e = villagers().filter(q => !q.dead).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (e) cmxProphet(e, f); again(); }) + cx('I follow it myself', () => { FAM.cmxFaith = f.id; toast('cmx', 'You follow ' + f.name + '.', 2400); }) + '</div>', cmxFaithPanel); }
function cmxProphet(e, f) { f = f || Object.values(CMX.faiths || {})[0] || cmxNewFaith({ name: cmxPick(CMX_FAITH_NAMES) }); f.prophet = e.v.dna.uid; (e.v.cmx ||= {}).faith = f.id; cmxLog('faith', e.v.name + ' begins to preach ' + f.name + '.'); toast('cmx', e.v.name + ' preaches ' + f.name + '.', 3000); }
function cmxCultureDesign(c) { const again = () => cmxCultureDesign(c); const G = cmxGroupKeys().filter(k => !k.startsWith('u'));
  const sync = () => { CMX_G[c.id] = Object.assign(CMX_G[c.id] || {}, { n: c.name, cu: (CMX_G[c.dress] || CMX_G.keilan).cu, tongue: c.tongue, of: c.roots }); };
  cmxRender(c.mark + ' ' + c.name, () => { sync(); return cmxNameRow(c, CMX_CULT_NAMES, () => { sync(); again(); }) + '<h3>Roots</h3><div class="row">' + G.map(k => cx(cmxH(CMX_G[k].n), () => { const i = c.roots.indexOf(k); if (i >= 0) c.roots.splice(i, 1); else c.roots.push(k); again(); }, c.roots.includes(k))).join('') + '</div><h3>First tongue</h3><div class="row">' + Object.entries(CMX_TONGUE).map(([t, n]) => cx(n, () => { c.tongue = t; again(); }, c.tongue === t)).join('') + '</div><h3>Dress and looks of</h3><div class="row">' + G.map(k => cx(cmxH(CMX_G[k].n), () => { c.dress = k; again(); }, c.dress === k)).join('') + '</div><h3>Music grows from</h3><div class="row">' + ['keilan', 'castilian', 'french', 'english', 'ndasaro', 'talowe', 'hirombe'].map(k => cx(cmxH(CMX_G[k].n), () => { const i = c.music.indexOf(k); if (i >= 0) c.music.splice(i, 1); else c.music.push(k); again(); }, c.music.includes(k))).join('') + '</div>' +
    '<h3>Give it to people</h3><div class="row">' + cx('Raise the spawn item’s people in it', () => { (CMX.mix ||= cmxMixDefault()).raised = c.id; toast('cmx', 'New spawns are raised ' + c.name + '.', 2400); }) + cx('Everyone within 20 m', () => { let n = 0; for (const e of villagers()) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 20) { cmxIdentity(e, c.id, cmxAncOf(e), (e.v.cmx && e.v.cmx.cls) || 'auto', e.v.cmxT && e.v.cmxT.know); n++; } toast('cmx', n + ' people are ' + c.name + ' now.', 2400); }) + '</div>'; }, cmxFaithPanel); }

/* ---------- goals and switches ---------- */
function cmxGoals() { const V = villagers().filter(e => !e.dead), D = CMX.goalsDone || (CMX.goalsDone = {});
  const gens = e => { let g = 1, cur = e, seen = 0; while (cur && seen++ < 8) { const p = (cur.v.parents66 || []).map(q => villagers().find(o => Number(id71(o)) === Number(q && q.id))).find(Boolean); if (!p) break; g++; cur = p; } return g; };
  const L = cmxLaw(), banned = Object.entries(L.tongue).filter(([, s]) => s === 'banned').map(([t]) => t);
  const keep = banned.some(t => V.some(e => e.v.cmxT && (e.v.cmxT.know[t] || 0) >= 50 && gens(e) >= 3));
  const free = V.length && !V.some(cmxHeld) && L.slavery === 'abolished';
  const G = [['Grow the town: 500 residents', V.length >= 500, V.length + '/500'], ['A new people forms', Object.keys(CMX.comm).length > 0, Object.keys(CMX.comm).length + ' formed'], ['Three generations in one family', V.some(e => gens(e) >= 3), ''],
    ['Keep a banned tongue alive for 3 generations', keep, banned.length ? banned.map(t => CMX_TONGUE[t]).join(', ') + ' banned' : 'ban a tongue first'], ['Free the island: nobody held, slavery abolished', free, ''],
    ['Hold a ward through a huge raid', !!D.heldRaid, ''], ['Live beside the Pale 10 days without a death', !!D.paleBeside, ''], ['Create a new culture or religion', !!D.newWay, '']];
  for (const [n, ok] of G) if (ok && !D[n]) { D[n] = dayCount; cmxLog('goal', 'Goal reached: ' + n + '.'); toast('cmx', 'Goal reached: ' + n, 4000); } return G; }
function cmxGoalsPanel() { const sw = cmxSw(); cmxRender('Goals & switches', () => '<h3>Optional goals</h3>' + cmxGoals().map(([n, ok, p]) => '<p class="small">' + (ok ? '✔ ' : '○ ') + cmxH(n) + (p ? ' · ' + cmxH(p) : '') + '</p>').join('') + '<h3>Switches</h3>' + Object.entries(CMX_SW).map(([k, [n, d]]) => '<div class="row">' + cx(cmxH(n) + ': ' + (sw[k] ? 'on' : 'off'), () => { sw[k] = !sw[k]; document.body.classList.toggle('cmxStory', !!sw.story); cmxGoalsPanel(); }, sw[k]) + '<span class="small">' + cmxH(d) + '</span></div>').join('') + '<div class="row">' + cx('Replay the tour', () => cmxTour(0)) + '</div><div class="row"><span class="lab">Danger size</span>' + [1, 2, 3].map(d => cx(CMX_DIAL[d], () => { CMX.dial = d; cmxGoalsPanel(); }, CMX.dial === d)).join('') + '</div>', cmxBack); }

/* ---------- the town grows by itself, in the style you built ---------- */
function cmxGrowDefault() { return { on: false, speed: 2, t: 0, made: 0 }; }
function cmxGrowPanel() { const G = CMX.grow || (CMX.grow = cmxGrowDefault()); const st = cmxStyle();
  cmxRender('Town growth', () => '<p class="small">Once you have placed some buildings and people, the town adds more next to them: houses in the same cultures you used (in the same proportions), workshops and services as it grows, and new residents from the nearest spawner’s mix or the neighbours’ own peoples. Ward law is respected: no new building on the Originals’ hearth land where it is respected, a chapel where faith is forced. Bulldoze anything you don’t want.</p>' +
    '<div class="row">' + cx(G.on ? 'Growth: on' : 'Growth: off', () => { G.on = !G.on; cmxGrowPanel(); }, G.on) + [[1, 'Slow'], [2, 'Steady'], [3, 'Fast']].map(([k, n]) => cx(n, () => { G.speed = k; cmxGrowPanel(); }, G.speed === k)).join('') + cx('Grow once now', () => { closePanel(); cmxGrowStep(true); }) + '</div><p class="small">Your style so far: ' + cmxH(Object.entries(st).map(([k, n]) => (CMX_G[k] || { n: k }).n + ' ' + n).join(' · ') || 'nothing placed yet') + '. Added by growth: ' + G.made + '.</p>', cmxBack); }
function cmxStyle() { const o = {}; for (const [id, n] of Object.entries(CMX.placed || {})) { const s = CMX_STYLE(id); if (s) o[s] = (o[s] || 0) + n; } return o; }
function cmxGrowStep(force) {
  const G = CMX.grow; if (!G || (!G.on && !force)) return; const st = cmxStyle(), tot = Object.values(st).reduce((a, n) => a + n, 0); if (!tot && !force) return;
  const pickStyle = () => { let r = Math.random() * (tot || 1); for (const [k, n] of Object.entries(st)) if ((r -= n) <= 0) return k; return 'castilian'; };
  const style = tot ? pickStyle() : 'castilian'; const homes = Object.values(BP_DEF).filter(d => (d.cat === 'home' || d.cat === 'isl' || d.city1205) && CMX_STYLE(d.id) === style && !d.nc3fort && !/fort/.test(d.id));
  const V = villagers().filter(e => !e.dead), beds = (() => { try { return town.beds || 0; } catch (_) { return 0; } })();
  let want = homes.length ? cmxPick(homes) : null;
  if (V.length > 25 && Math.random() < .25) { const svc = Object.values(BP_DEF).filter(d => ['work', 'shop', 'civic'].includes(d.cat) && (CMX_STYLE(d.id) === style || style === 'keilan')); if (svc.length) want = cmxPick(svc); }
  if (!want) return;
  const anchors = (bps.length ? bps.map(b => [b.cx, b.cz]) : []).concat(lots.map(l => [l.x, l.z])).concat(props.filter(p => p.tid === 'cmx_spawner').map(p => [p.cx, p.cz])); if (!anchors.length && town.hall) anchors.push([town.hall.cx, town.hall.cz]); if (!anchors.length) return;
  for (let k = 0; k < 90; k++) { const a = cmxPick(anchors), ang = Math.random() * 6.283, d = 10 + Math.random() * (k < 45 ? 22 : 40), cx2 = Math.round(a[0] + Math.cos(ang) * d), cz2 = Math.round(a[1] + Math.sin(ang) * d), rot = Math.floor(Math.random() * 4);
    const L = cmxLawAt(cx2, cz2); if (L.land === 'respected' && cmxNearKeilanHearth(cx2, cz2)) continue;
    let s = null; try { s = bpSite(want.id, rot, cx2, cz2); } catch (_) {} if ((!s || !s.ok) && k > 60 && typeof p118Clear === 'function') { try { p118Clear(cx2, cz2, 6); s = bpSite(want.id, rot, cx2, cz2); } catch (_) {} } if (!s || !s.ok) continue;
    let ok = false; try { ok = placeBP(want.id, rot, cx2, cz2, { quiet: true }); } catch (err) { cmxErr('grow', err); } if (!ok) continue;
    G.made++; cmxLog('grow', 'The town grows: a ' + (want.label || want.id).toLowerCase() + ' goes up' + (style !== 'castilian' ? ' in the ' + (CMX_G[style] || { n: style }).n + ' way' : '') + '.');
    /* new neighbours: the nearest spawner's mix, or the people who already live here */
    const sp = props.filter(p => p.tid === 'cmx_spawner').sort((p, q) => Math.hypot(p.cx - cx2, p.cz - cz2) - Math.hypot(q.cx - cx2, q.cz - cz2))[0];
    const mix = sp && Math.hypot(sp.cx - cx2, sp.cz - cz2) < 80 ? cmxSp(sp) : cmxNeighbourMix(cx2, cz2); const n = want.beds ? Math.min(4, want.beds) : (want.cat === 'home' ? 2 : 0);
    for (let i = 0; i < n; i++) cmxSpawn(mix, cx2, cz2, { r: 3 });
    if (L.faith === 'forced' && !props.some(p => p.t && p.t.svc && p.t.svc.t === 'faith' && Math.hypot(p.cx - cx2, p.cz - cz2) < 40)) cmxLog('grow', 'The friar asks for a chapel here. (Faith is forced in this ward.)');
    return true; }
  return false;
}
function cmxNearKeilanHearth(x, z) { try { return (VALE63.structures || []).some(s => s && !s.removed && Math.hypot(s.x + 4.5 - x, s.z + 4.5 - z) < 14); } catch (_) { return false; } }
function cmxNeighbourMix(x, z) { const sh = {}; for (const e of villagers()) { if (e.dead || Math.hypot(e.x - x, e.z - z) > 40) continue; for (const [k, w] of Object.entries(cmxAncOf(e))) sh[k] = (sh[k] || 0) + w * 10; } if (!Object.keys(sh).length) sh.castilian = 100; return Object.assign(cmxMixDefault(), { shares: sh, tree: null }); }

/* ---------- the day and the hour ---------- */
function cmxDaily(skip) {
  if (CMX.day === dayCount) return; CMX.day = dayCount;
  try { if (cmxSw().mixing) cmxCourtDaily(); } catch (err) { cmxErr('court', err); } try { cmxCommDaily(); } catch (err) { cmxErr('comm', err); } try { cmxLawDaily(); } catch (err) { cmxErr('law', err); }
  try { cmxFaithDaily(); } catch (err) { cmxErr('faith', err); } try { cmxDangerDaily(); } catch (err) { cmxErr('danger', err); } try { cmxGoals(); } catch (_) {}
  try { if (CMX.raid && dayCount === CMX.raid.day + 1) { const c = CMX.raid.at, now = villagers().filter(e => !e.dead && Math.hypot(e.x - c[0], e.z - c[1]) < 30).length; if (CMX.raid.size === 3 && CMX.raid.before >= 4 && now >= CMX.raid.before * .8) (CMX.goalsDone ||= {}).heldRaid = dayCount; } } catch (_) {}
  try { const sw = cmxSw(); if (sw.pale) { CMX.paleDays = (CMX.paleDays || 0) + 1; CMX.deaths0 ??= 0; if (CMX.paleDays >= 10 && !(CMX.goalsDone || {}).paleBeside) (CMX.goalsDone ||= {}).paleBeside = dayCount; } else CMX.paleDays = 0; } catch (_) {}
}
HH.on('tick:after', function (dt) { try { if (!cmxOn()) return; if (!CMX.inited) { CMX.inited = true; cmxInit(CMX.loaded); CMX.loaded = false; } document.body.classList.add('cmx120'); cmxSpawnerTick(); cmxDaily(); cmxNightTick(); cmxRaidTick(dt);
  const G = CMX.grow; if (G && G.on) { G.t += (typeof dt === 'number' && dt < 1 ? dt : .016) * [0, .25, .6, 1.6][G.speed || 2]; if (G.t > 40) { G.t = 0; cmxGrowStep(false); } } } catch (err) { cmxErr('tick', err); } }, { id: 'tick@creative120', owner: 'lead', order: 120000 });
/* people who die are remembered in the chronicle */
HH.on('killEnt:after', function (e) { try { if (isCreative() && e && e.type === 'villager' && e.v) cmxLog('death', e.v.name + ' is dead.'); } catch (_) {} }, { id: 'killEnt@creative120', owner: 'lead', order: 120000 });

/* ---------- save and load ---------- */
const CMX_PF = ['cmx', 'cmxT', 'cmxTree', 'cmxPartner', 'hybrid120', 'nc3', 'cmxHeldBy', 'cmxHolds', 'partner66', 'parents66', 'cmxGather'];
function cmxPeopleSave() { const o = {}; for (const e of villagers()) { if (e.dead || !e.v || !e.v.dna || e.v.dna.uid == null) continue; const r = {}; let any = false; for (const k of CMX_PF) if (e.v[k] != null) { r[k] = e.v[k]; any = true; } if (any) o[e.v.dna.uid] = r; } return o; }
function cmxPeopleLoad(o) { const apply = () => { let n = 0; for (const e of villagers()) { const r = e.v && e.v.dna && o[e.v.dna.uid]; if (!r) continue; for (const k of CMX_PF) if (r[k] != null && e.v[k] == null) e.v[k] = r[k]; n++; } return n; }; if (!apply()) setTimeout(apply, 1500); else setTimeout(apply, 1500); }
HH.on('extSave:filter', function (d) { try { if (d && isCreative()) d.cmx120 = { v: 1, log: CMX.log.slice(-300), spawners: CMX.spawners, mix: CMX.mix, law: CMX.law, wardLaw: CMX.wardLaw, sw: CMX.sw, grow: CMX.grow, goalsDone: CMX.goalsDone, comm: CMX.comm, couples: CMX.couples, born: CMX.born, dial: CMX.dial, placed: CMX.placed, toured: CMX.toured, spirit: CMX.spirit, startDay: CMX.startDay, houses: CMX.houses, pendTake: CMX.pendTake, faiths: CMX.faiths, cultures: CMX.cultures, palenque: CMX.palenque, bodies: CMX.bodies, scenario: CMX.scenario, people: cmxPeopleSave(), famX: { anc: FAM.cmxAnc, raised: FAM.cmxRaised, faith: FAM.cmxFaith } }; } catch (err) { cmxErr('save', err); } return d; }, { id: 'extSave@creative120', owner: 'lead', order: 120000 });
HH.on('extLoad:after', function (d) { try { const S = d && d.cmx120; for (const k of ['toured', 'spirit', 'startDay', 'houses', 'pendTake', 'log', 'spawners', 'mix', 'law', 'wardLaw', 'sw', 'grow', 'goalsDone', 'comm', 'faiths', 'cultures', 'bodies', 'placed', 'scenario']) CMX[k] = S ? S[k] || (k === 'log' ? [] : k === 'spawners' || k === 'comm' ? {} : null) : (k === 'log' ? [] : k === 'spawners' || k === 'comm' ? {} : null);
  CMX.inited = false; CMX.loaded = true; CMX.couples = S ? S.couples || 0 : 0; CMX.born = S ? S.born || 0 : 0; CMX.dial = S ? S.dial || 2 : 2; CMX.palenque = S ? S.palenque || 0 : 0; CMX.day = -1; CMX.hourKey = -1;
  if (S && S.famX) { FAM.cmxAnc = S.famX.anc; FAM.cmxRaised = S.famX.raised; FAM.cmxFaith = S.famX.faith; }
  for (const [key, q] of Object.entries(CMX.comm || {})) if (!q.known && q.of) CMX_G['c_' + key] = { n: q.name, kind: 'new', cu: (CMX_G[q.of[0]] || CMX_G.castilian).cu, tongue: (CMX_G[q.of[0]] || CMX_G.castilian).tongue, lean: 0, of: q.of };
  for (const c of Object.values(CMX.cultures || {})) CMX_G[c.id] = { n: c.name, kind: 'made', cu: (CMX_G[c.dress] || CMX_G.keilan).cu, tongue: c.tongue, lean: 0, of: c.roots };
  if (S && S.people) cmxPeopleLoad(S.people);
  document.body.classList.toggle('cmxStory', !!(CMX.sw && CMX.sw.story)); document.body.classList.toggle('cmxSpirit', !!CMX.spirit); if (CMX.spirit) P.flying = true; } catch (err) { cmxErr('load', err); } }, { id: 'extLoad@creative120', owner: 'lead', order: 120000 });

/* ---------- starting Creative: pick a scenario ---------- */
const CMX_SCEN = [['empty','Empty Sandbox','Natural island, plants and wildlife. No preset towns, residents, streets or story.']];

function cmxScenarioPanel(){return HH.routes1208.newSandbox()}

function cmxInit(loaded) { try { if (!isCreative()) return; if (!loaded) { CMX.scenario = CMX.scenario || 'empty'; CMX.log = CMX.log && CMX.log.length ? CMX.log : []; CMX.mix = CMX.mix || cmxMixDefault(); cmxSw(); cmxLaw(); CMX.grow = CMX.grow || cmxGrowDefault();
    CMX.startDay = dayCount; if (CMX.fromPicker && !hotbar.includes('cmx_spawn')) giveItem('cmx_spawn', 1, true); if (!CMX.log.length) cmxLog('start', 'Creative begins: ' + ((CMX_SCEN.find(s => s[0] === CMX.scenario) || [0, 'Sandbox'])[1]) + '.'); setTimeout(() => { try { toast('cmx', 'Creative: hold Menu for tools. Down opens the Build Book; hold Down for Inventory.', 7000); } catch (_) {} }, 2500); }
 document.body.classList.add('cmx120'); document.body.classList.toggle('cmxStory', !!(CMX.sw && CMX.sw.story)); } catch (err) { cmxErr('start', err); } }
HH.on('tick:after', function () { try { if (!CMX.heirPending || !running || isCreative()) return; if (typeof hr3Heir === 'function' && hr3Heir()) { CMX.heirPending = false; mode = 'creative'; CMX.scenario = 'heir'; CMX.inited = false; try { metaSet(curSlot, { mode: 'creative' }); } catch (_) {} try { $('#stats').style.display = 'none'; syncTerrainButton(); refreshHotbar(); } catch (_) {} toast('cmx', 'The heir’s time, in Creative. Hold Menu for Creative tools.', 6000); } } catch (err) { cmxErr('heirswitch', err); } }, { id: 'tick@creative120heir', owner: 'lead', order: 120002 });
/* the title's Creative button opens the scenario picker */
document.addEventListener('click', ev => { try { const b = ev.target && ev.target.closest && ev.target.closest('[data-a=new-creative]'); if (!b || (running && !(typeof demo94IsSandbox === 'function' && demo94IsSandbox()))) return; ev.stopPropagation(); ev.preventDefault(); cmxScenarioPanel(); } catch (_) {} }, true);
/* a fresh Creative world starts clean */
{ const old = resetTown; resetTown = function () { const r = old.apply(this, arguments); try { if (!CMX.heirPending) CMX.scenario = CMX.scenario; Object.assign(CMX, { fromPicker: CMX.fromPicker, toured: false, tourT: 0, spirit: null, inited: false, loaded: false, log: [], spawners: {}, law: null, wardLaw: null, sw: null, grow: null, goalsDone: {}, comm: {}, couples: 0, born: 0, placed: {}, faiths: null, cultures: null, palenque: 0, bodies: null, day: -1, hourKey: -1 }); } catch (_) {} return r; }; }

/* ---------- every piece of the score can be heard in play ---------- */
/* Codex's selector picks by who is around (HearthSharedMusic.identity), which spawned people now carry exactly. This audit lists what the
   people on the island can reach; CMX.music.heard records what has actually played this session. */
try { const old = HearthScore.create; HearthScore.create = function () { const eng = old.apply(this, arguments); try { const sb = eng.scheduleBar, cb = eng.createBus; eng.scheduleBar = function (scene) { if (scene) CMX.music[scene] = (CMX.music[scene] || 0) + 1; return sb.apply(this, arguments); }; eng.createBus = function (scene) { if (scene) CMX.music[scene] = (CMX.music[scene] || 0) + 1; return cb.apply(this, arguments); }; } catch (_) {} return eng; }; } catch (err) { cmxErr('music', err); }
function cmxMusicAudit() { const S = (window.HearthCultures && HearthCultures.scenes) || {}; const ids = new Set(); for (const e of villagers()) { if (e.dead) continue; try { const k = HearthSharedMusic.identity(e); if (k) ids.add(k); } catch (_) {} }
  const reach = Object.keys(S).filter(id => { const ks = id.replace(/^(culture|community|courtyard|camp1198|mix|contact|grown|public|heritage)_/, '').replace(/^(mix|community)_/, '').split('_'); return ks.some(k => ids.has(k)); });
  return { scenes: Object.keys(S).length, peoplesHere: [...ids], reachable: reach.length, heard: Object.keys(CMX.music).length }; }
window.CMX120.audit = cmxMusicAudit;
/* ---------- a short tour the first time Creative starts ---------- */
const CMX_TOUR = [
  ['Creative Mode', 'Everything is free and unlocked, and the whole island is yours to shape: build anything, make people of any mix, set the law, call ships and the Pale, skip years, and step into anyone’s life.'],
  ['The Creator’s wheel', 'Hold the touchpad for half a second (or press C) to open the wheel. A quick touchpad press is still the map. The pause menu has a Creative tools button too. D-pad or stick to pick, A to open, B to close.'],
  ['Make people', 'The spawn item is in your hotbar. Hold it, aim at the ground and press RT: a person comes out of the mix (it starts as Keilan, French and Bigbaka). Change the mix in the wheel under People & spawning: shares of every people, a family tree down to great-grandparents, how they were raised, class, age, the Pale.'],
  ['Village spawners', 'Build Book, Tools: place a Village spawner in a village. Interact with it for its own settings. It adds one person every hour up to its limit until you change it, and you can ask it for a child for a couple who live there.'],
  ['People', 'Interact with anyone for Have a child (with their partner, with you, or someone nearby), Possess, and Family and ancestry. Groups who share a town court and mix by themselves, and their children can become a new people.'],
  ['Rule and watch', 'Law book: the island’s law and each ward’s (tongues, faith, slavery, casta, marriage, dress, land, the Pale, new faiths). Events: ships and the Pale. Time: skip days or jump years. Census, Maps and the Chronicle show what your choices did. Goals & switches turn dangers on and off.'],
  ['If you die', 'With dangers on, they are real for you too. If you die you become a blue light: drift to anyone, press Interact and take their body.']];
function cmxTour(i) { i = i || 0; const T = CMX_TOUR[i]; if (!T) { CMX.toured = true; closePanel(); return; }
  panel70(T[0] + ' (' + (i + 1) + '/' + CMX_TOUR.length + ')', '<p>' + cmxH(T[1]) + '</p>', [['cmxTourNext', i + 1 < CMX_TOUR.length ? 'Next' : 'Start creating', () => cmxTour(i + 1)], ['cmxTourSkip', 'Skip the tour', () => { CMX.toured = true; closePanel(); }]]); const b = document.getElementById('cmxTourSkip'); if (b) b.dataset.a = 'back'; }
const CMX_QA = /[?&]qa\b/.test(location.search); /* automated checks drive the game themselves: no tour cards in their way */
HH.on('tick:after', function () { try { if (!cmxOn() || CMX_QA || !CMX.fromPicker || CMX.toured || inMenu || paused || (typeof CINE84 !== 'undefined' && CINE84.on) || (typeof CAS !== 'undefined' && CAS.on) || !CMX.inited) return; CMX.tourT = (CMX.tourT || 0) + 1; if (CMX.tourT < 90) return; CMX.toured = true; cmxTour(0); } catch (_) {} }, { id: 'tick@creative120tour', owner: 'lead', order: 120003 });

/* ---------- the Dark Path in Creative ---------- */
function cmxDark() { try { return typeof dark108On === 'function' ? dark108On() : !!(CAMP70.dark && campaignOn70()); } catch (_) { return false; } }
function cmxDarkWorld() { try { return cmxDark() || (city112() && city112().route().current === 'darkPath'); } catch (_) { return false; } }
CMX_CLASS.captive = { n: 'Captive (Dark Path)', rank: null }; CMX_CLASS.hostage = { n: 'Hostage (Dark Path)', rank: null };
function cmxNearHouse() { let best = -1, bd = 1e9; (VALE63.structures || []).forEach((h, i) => { if (!h || h.removed) return; const d = Math.hypot(h.x + (h.W || 9) / 2 - P.x, h.z + (h.D || 9) / 2 - P.z); if (d < bd) { bd = d; best = i; } }); return best; }
function cmxTakeHouse(i) {
  const h = darkHouse108(i); if (!h) return; const d = CAMP70.dark;
  if (d && !d.list.house) { try { darkTakeHouse108(i); } catch (err) { cmxErr('take', err); } }
  else { (CMX.houses ||= []).push(i); try { for (const e of structureResidents70(h)) if (e.v.native63 || cmxRaisedOf(e) === 'keilan') e.v.evicted108 = i; } catch (_) {} }
  try { addStandings({ originals: -6, settlers: 1 }, 'a house taken', { public: true }); } catch (_) {}
  cmxLog('dark', 'You take ' + (h.name || 'a house') + '. The family is put out on the path with what they can carry.'); toast('cmx', 'You took ' + (h.name || 'the house') + '.', 3000);
}
function cmxHostage(e) { if (!e || !e.v) return false; let h = null; try { h = st115MyHouse(); } catch (_) {} if (!h) { const i = cmxNearHouse(); cmxTakeHouse(i); try { h = st115MyHouse(); } catch (_) {} }
  let ok = false; try { ok = st115TakeHostage(e, h); } catch (err) { cmxErr('hostage', err); } if (!ok) { try { const k = st116Key(e); ST114.host[k] = Object.assign(ST114.host[k] || {}, { held: true, day: dayCount, stage: 'held', talks: 0, cruelty: 0 }); ok = true; } catch (_) {} }
  if (ok) { (e.v.cmx ||= {}).cls = 'hostage'; cmxLog('dark', e.v.name + ' is held in your house.'); } return ok; }
function cmxHostRec(e) { try { const k = st116Key(e); return ST114.host[k] || null; } catch (_) { return null; } }
const CMX_HSTAGE = {
  held: ['Held', H => { H.stage = 'held'; H.held = true; H.free = false; }],
  cruel: ['Broken by cruelty', (H, e) => { H.stage = 'broken'; H.cruelty = (H.cruelty || 0) + 3; cmxMood(e, -25); cmxLog('dark', e.v.name + ' is dragged into the back room. The screaming carries to the next house. Afterwards they do as they are told.'); }],
  kind: ['Won over by kindness', (H, e) => { H.kind = (H.kind || 0) + 4; try { addFriend(e, 18); } catch (_) {} cmxMood(e, 8); }],
  loyal: ['Truly loyal', (H, e) => { H.stage = 'done'; H.loyal120 = true; H.kind = Math.max(H.kind || 0, 8); try { addFriend(e, 40); } catch (_) {} cmxLog('dark', e.v.name + ' would stand between you and a blade now. Nobody in the hearths will say their name.'); }],
  betray: ['Caught betraying you', (H, e) => { H.stage = 'held'; H.betrayed120 = dayCount; H.cruelty = (H.cruelty || 0) + 2; H.loyal120 = false; cmxMood(e, -20); cmxLog('dark', e.v.name + ' was caught passing word to the hearths. Back to the back room.'); }],
  free: ['Let go', (H, e) => { H.held = false; H.free = true; H.stage = 'free'; cmxLog('dark', e.v.name + ' is let go. They do not look back.'); }]
};
function cmxHostPanel(e, back) { const H = cmxHostRec(e), again = () => cmxHostPanel(e, back);
  cmxRender('Hostage: ' + e.v.name, () => '<p class="small">' + (H ? 'Stage: ' + cmxH(H.stage || 'held') + ' · cruelty ' + (H.cruelty || 0) + ' · kindness ' + (H.kind || 0) + (H.job ? ' · works as ' + cmxH(H.job) : '') : 'Not held.') + '</p>' +
    (H ? '<h3>Their stage</h3><div class="row">' + Object.entries(CMX_HSTAGE).map(([k, [n, f]]) => cx(n, () => { f(H, e); again(); })).join('') + '</div><h3>Their work (forced by cruelty, or offered with kindness)</h3><div class="row">' + ['cook', 'nanny', 'cleaner', 'builder', 'none'].map(j => cx(j === 'none' ? 'No work' : j[0].toUpperCase() + j.slice(1), () => { H.job = j === 'none' ? null : j; H.role = j === 'builder' ? 'build' : j === 'none' ? H.role : 'household'; cmxLog('dark', e.v.name + (j === 'none' ? ' is given no work.' : ' works as your ' + j + ((H.kind || 0) > (H.cruelty || 0) ? ', because they chose to.' : ', because they were made to.'))); again(); }, H.job === j)).join('') + '</div>' : '<div class="row">' + cx('Take them hostage', () => { cmxHostage(e); again(); }) + '</div>'), back || cmxDarkPanel); }
function cmxDarkPanel() {
  const D = cmxDarkWorld(), hs = villagers().filter(e => !e.dead && cmxHostRec(e) && cmxHostRec(e).held);
  cmxRender('The Dark Path', () => (D ? '' : '<p class="small">This world is on First Light. Crossing over makes it the Dark Path for good (the story never goes back), so a save is made first.</p><div class="row">' + cx('Cross over to the Dark Path', cmxCrossOver) + '</div>') +
    '<h3>Houses</h3><div class="row">' + cx('Take the nearest house', () => { cmxTakeHouse(cmxNearHouse()); cmxDarkPanel(); }) + '</div><h3>Hostages and captives (' + hs.length + ')</h3>' + hs.map(e => '<div class="row"><span class="lab">' + cmxH(e.v.name) + ' · ' + cmxH((cmxHostRec(e) || {}).stage || 'held') + '</span>' + cx('Manage', () => cmxHostPanel(e, cmxDarkPanel)) + '</div>').join('') +
    '<div class="row">' + cx('Take the nearest person hostage', () => { const e = villagers().filter(q => !q.dead && !(cmxHostRec(q) || {}).held).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (e) cmxHostage(e); cmxDarkPanel(); }) + '</div>' +
    '<h3>Rumours and fear</h3><p class="small">Fear in town: ' + Math.round(town.fear || 0) + '. Rumours of cruelty turn loyal hostages and frighten the hearths.</p><div class="row">' + cx('Spread a rumour of cruelty', () => { town.fear = (town.fear || 0) + 15; for (const e of villagers()) { const H = cmxHostRec(e); if (H && H.loyal120 && Math.random() < .5) { H.loyal120 = false; H.stage = 'held'; } } cmxLog('dark', 'A story goes round the hearths about what happens in your back room.'); cmxDarkPanel(); }) + cx('Quiet the talk', () => { town.fear = Math.max(0, (town.fear || 0) - 15); cmxDarkPanel(); }) + '</div>' +
    '<h3>How afraid each people is of you</h3>' + [['originals', 'The hearths (Originals)'], ['settlers', 'The settlers'], ['crown', 'The Crown']].map(([k, n]) => { let v = 0; try { v = Math.round(standing(k)); } catch (_) {} return '<div class="row"><span class="lab">' + n + ' · standing ' + v + '</span>' + cx('More afraid', () => { try { addStandings({ [k]: -8 }, 'fear', { public: true }); } catch (_) {} cmxDarkPanel(); }) + cx('Less afraid', () => { try { addStandings({ [k]: 8 }, 'calm', { public: true }); } catch (_) {} cmxDarkPanel(); }) + '</div>'; }).join('') +
    '<h3>The Pale (Dark Path: much more hostile)</h3><div class="row">' + [1, 2, 3].map(d => cx(CMX_DIAL[d], () => { CMX.dial = d; cmxSw().pale = true; cmxDarkPanel(); }, CMX.dial === d && cmxSw().pale)) .join('') + cx('Off', () => { cmxSw().pale = false; cmxDarkPanel(); }, !cmxSw().pale) + '</div>' +
    '<h3>The Dark Path’s law on the Originals</h3><div class="row">' + [['criminal', 'Criminals: hunted'], ['subjects', 'Subjects of the Crown'], ['pardoned', 'Pardoned']].map(([k, n]) => cx(n, () => { try { darkRule109().originals = k; } catch (_) { CMX.darkRule = k; } cmxLog('law', 'The Originals are ' + n.toLowerCase() + ' now.'); cmxDarkPanel(); }, (() => { try { return darkRule109().originals === k; } catch (_) { return CMX.darkRule === k; } })())).join('') + '</div>', cmxBack);
}
function cmxCrossOver() { try { saveGame(false); } catch (_) {} const C = city112(); if (!C) { toast('cmx', 'This world has no story running (Sandbox). Start Creative in Ash Vale in First Light to cross over.', 4200); return; }
  try { C.unlock('story', 'unlock:cmx:' + dayCount + ':' + Math.random(), dayCount, {}); } catch (_) {} closePanel(); let ok = false; try { ok = commitChosen112(); } catch (err) { cmxErr('cross', err); }
  cmxLog('dark', ok ? 'You cross over. There is no going back from this.' : 'The crossing did not take.'); }
/* spawned captives and hostages, in the Dark Path */
{ const old = cmxClass; cmxClass = function (e, cls, raised) { if (cls === 'captive' || cls === 'hostage') { old.call(this, e, 'enslaved', raised); e.v.cmx.cls = cls; if (cmxDarkWorld()) setTimeout(() => { try { if (cls === 'hostage') cmxHostage(e); else { const k = st116Key(e); ST114.host[k] = Object.assign(ST114.host[k] || {}, { held: true, day: dayCount, stage: 'held', talks: 0, cruelty: 0 }); } } catch (_) {} }, 0); return; } return old.apply(this, arguments); }; }
/* a Dark Path start that skips ahead past the takeover */
function cmxLivedHouse() { let best = -1, bn = 0; (VALE63.structures || []).forEach((h, i) => { if (!h || h.removed) return; let n = 0; try { n = structureResidents70(h).filter(e => !e.dead && e.v.native63).length; } catch (_) {} const d = Math.hypot(h.x + (h.W || 9) / 2 - P.x, h.z + (h.D || 9) / 2 - P.z); const sc = n * 100 - d; if (n && sc > bn) { bn = sc; best = i; } }); return best >= 0 ? best : cmxNearHouse(); }
function cmxAfterTake() { if (!CMX.pendTake || !running || inMenu || (typeof CINE84 !== 'undefined' && CINE84.on)) return; CMX.pendTake = false;
  const i = cmxLivedHouse(); cmxTakeHouse(i); const h = darkHouse108(i); let fam = []; try { fam = structureResidents70(h).filter(e => !e.dead); } catch (_) {} for (const e of fam.slice(0, 3)) cmxHostage(e);
  cmxSw().pale = true; CMX.dial = 2; cmxLog('dark', 'It is done. The house is yours, ' + fam.slice(0, 3).length + ' of its people are held, and the Pale are awake.'); }
/* the scenarios list and the hub get the Dark Path */
CMX_HUB.splice(9, 0, ['The Dark Path', () => cmxDarkPanel()]);
HH.on('tick:after', function () { try { if (cmxOn()) cmxAfterTake(); } catch (err) { cmxErr('after', err); } }, { id: 'tick@creative120dark', owner: 'lead', order: 120001 });
HH.on('actionsFor:filter', function (a) { try { if (!isCreative() || !cmxDarkWorld() || !Array.isArray(a) || !tgtEnt || tgtEnt.type !== 'villager' || tgtEnt.dead) return a; const e = tgtEnt, H = cmxHostRec(e); a.push(H && H.held ? { n: 'Hostage: their stage and work', ic: '', fn: () => cmxHostPanel(e, closePanel) } : { n: 'Take ' + e.v.name.split(' ')[0] + ' hostage', ic: '', fn: () => cmxHostage(e) }); } catch (_) {} return a; }, { id: 'actionsFor@creative120dark', owner: 'lead', order: 120001 });
