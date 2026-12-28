/* =====================================================================================================================
   055zzz7y NAMES17: names for everybody who is made and not written, drawn at random.
   What: a name a person of that people could have had, first and last, and what it means. The heirs' creator shows it with a
   button "Another name" (055zzz7i); whoever comes to live on the island and is given a face of their own (055zzz7w) gets a name
   from here too, once, and keeps it.
   Why: Jessie, 27 Dec 2026: "Make like a name randomizer for the character creator. Have like different last names, different
   first names". "look through the dictionary that we have for that and start making names. Make at least like 30."
   How the Originals use names (docs/NAMES.md; Jessie, 27 Dec 2026):
     "it would be their mother's name first, then it would be the clan name like middle, and then it would be the true name last". "The last name is the true name".
     "when people to distinguish them, because if there's people from the same clan, it'll be kind of a mix of the true name with the clan name." So what everybody hears is
     that mix: the clan's beginning and the true name's end (Raletan + Haluna: Raluna). It is the name in the game's lists.
     "They know each other's true name because they are within each other's clan now, but they don't let anybody else know that, like outsiders." So tell(q, true) is for one of
     their own (an Original on their own page), tell(q) for anybody else, and no list, prompt or page of an outsider ever shows a true name. dna.esen17 keeps it for the story.
     Seven clans came together long ago and are as good as one; the clans are names and stories now.
     [S, KEILAN72] the true name (esen) is given at the first hearth; to say it aloud calls that person home. [S] children belong to their mother's hearth, so the clan is hers.
     [G] a traditional name is a word of the dictionary with an ending, as Lisuna is lisu, rain; a plain one is only a name. Women's end in a vowel, men's in n, l or s, as
     the names did that were there already. [G] the seven clans' words and grounds, and how the mix is made. Jessie has not read the names themselves yet.
   Castilians (docs/NAMES.md): [S] in Seville's lists of the 1400s and of 1533 the women are Catalina, Isabel, Juana, María, Leonor, Ana,
     Beatriz, Francisca, Inés, Elvira, in that order; the men first of all Juan, Alonso and Pedro. [S] a first name and a patronymic no longer
     told people apart, so a place, a trade or a byname came with it or instead. [G] all weights.
   Rules: nobody who has a name in the story lends it. Two people are not given the same whole name. Old saves keep every name.
   Frame rules: nothing per frame; one draw when somebody is made. Test: tests/names-made.cjs
   ===================================================================================================================== */
const NAMES17 = (() => {
  const api = { err: null, given: 0, ver: 1 };
  /* [name, the word it comes from, what it means, why it is given]. Jessie, 27 Dec 2026, asked whether the names tell of nature, birth order or family, or are
     only sounds: "Can we do like a little bit of everything?" Then: "traditionally they do have like names that signify those things, but also like not all of them are
     extremely traditional because that would just like be weird. And then it would also just like be like exoticizing them in a way. So yeah, there's some people
     that just have like names in the language that aren't related to those things. But there is a tradition." So: moment: what was there at the birth; wish: what is
     hoped for the child; order; line: the family; and most people have a plain name of the language that somebody liked, with nothing behind it.
     [G] the old lean to the tradition and the young away from it. Tavi was there already: two, the second child */
  const WHY = [['moment', 44], ['wish', 24], ['order', 14], ['line', 18]], trad = age => age == null ? .42 : age >= 60 ? .62 : age >= 35 ? .46 : .34;
  const K = api.keilan = {
    f: [['Olmena', 'olme', 'moon', 'moment'], ['Likina', 'liki', 'flower', 'moment'], ['Vasilai', 'vasi', 'beautiful', 'wish'], ['Elanai', 'ela', 'water', 'moment'], ['Taarenai', 'taaren', 'sun', 'moment'], ['Akolosi', 'akolos', 'dawn', 'moment'],
      ['Milolei', 'milol', 'star', 'moment'], ['Kaimorei', 'kaimo', 'love', 'wish'], ['Lirelai', 'lirel', 'dusk', 'moment'], ['Volekai', 'voleka', 'ground dove', 'moment'], ['Venalei', 'vena', 'sea', 'moment'],
      ['Rosinai', 'rosi', 'peace', 'wish'], ['Lenkena', 'lenkee', 'glad', 'wish'], ['Rahona', 'raho', 'bee, honey', 'moment'], ['Ulsinai', 'ulsi', 'to bless', 'wish'], ['Nulena', 'nule', 'leaf', 'moment'], ['Masaina', 'masai', 'sweet', 'wish'],
      ['Kaisolei', 'kaisola', 'the light kept for those coming home', 'wish'], ['Ihelai', 'ihel', 'the rains', 'moment'], ['Sitelai', 'sitel', 'grass', 'moment'], ['Aatenai', 'aate', 'dance', 'wish'], ['Nesasi', 'nesas', 'harvest', 'moment'],
      ['Hotalei', 'hotal', 'green, blue', 'moment'], ['Losinthai', 'losinthu', 'dream', 'wish'],
      ['Aanena', 'aan', 'the first child', 'order'], ['Meisena', 'meis', 'the third child', 'order'], ['Kathuna', 'kathu', 'the fourth child', 'order'], ['Ilmana', 'ilma', 'the fifth child', 'order'], ['Himutai', 'himutis', 'a twin', 'order'],
      ['Kerolai', 'kero', 'ancestor', 'line'], ['Nunulai', 'nunu', 'grandparent', 'line'], ['Kelnukai', 'kelnukan', 'grandchild', 'line']],
    plain_f: 'Melai Namei Sevai Ivena Arunei Mirena Thalina Senami Haluna Itana Rumena Kamiri Noranei Mahalei Tirena Anorei Isolena Marunai Kavena Neriva Uvelina Haremi Talisei Rinala Sorimei'.split(' '),
    m: [['Thevolan', 'thevoi', 'river', 'moment'], ['Miholen', 'miholo', 'hill', 'moment'], ['Kosumon', 'kosu', 'tree', 'moment'], ['Suthumel', 'suthumin', 'wind', 'moment'], ['Vetathel', 'vetatha', 'thunder', 'moment'], ['Arorel', 'aroru', 'storm', 'moment'],
      ['Suunos', 'suun', 'fire', 'moment'], ['Keivunos', 'keivun', 'heart', 'wish'], ['Sasilan', 'sasil', 'strong', 'wish'], ['Ruvulen', 'ruvu', 'fisher', 'wish'], ['Esuthel', 'esutha', 'hunter', 'wish'], ['Thuvanel', 'thuvan', 'smith', 'wish'],
      ['Kuunesel', 'kuunes', 'bow', 'moment'], ['Vohaumel', 'vohaume', 'dog', 'moment'], ['Aulimel', 'aulimaan', 'storm eagle', 'moment'], ['Vastalen', 'vasta', 'to keep, to guard', 'wish'], ['Othilan', 'othii', 'to build', 'wish'],
      ['Tolminas', 'tolmi', 'road, path', 'wish'], ['Temalon', 'temalos', 'stoneback tortoise', 'moment'], ['Tamarel', 'tamaru', 'elder', 'wish'], ['Mauhasel', 'mauhas', 'canoe', 'moment'], ['Rethaulis', 'rethau', 'well, healthy', 'wish'],
      ['Hulilan', 'hulil', 'sky', 'moment'], ['Thotalen', 'thota', 'to stand', 'wish'], ['Ranolis', 'ranol', 'to run', 'wish'], ['Luthemon', 'luthe', 'earth, soil', 'moment'],
      ['Aanel', 'aan', 'the first child', 'order'], ['Meisel', 'meis', 'the third child', 'order'], ['Kathumel', 'kathu', 'the fourth child', 'order'], ['Ilmanos', 'ilma', 'the fifth child', 'order'], ['Himutel', 'himutis', 'a twin', 'order'],
      ['Kerolan', 'kero', 'ancestor', 'line'], ['Nunulos', 'nunu', 'grandparent', 'line'], ['Kelnukel', 'kelnukan', 'grandchild', 'line']],
    plain_m: 'Ravun Kelmon Terus Orevis Narel Halis Iralen Maron Rumal Karis Eloran Hamil Torin Nelis Ariken Savol Mirun Thanel Oremis Ilaren Rasil Kovan Umaren Hanol Lutis'.split(' '),
    /* the seven clans: the clan in the language's "of" (-n), its word, what that is, the ground it lived on, and how it begins in a name. Jessie, 27 Dec 2026: "these group of people are the survivors
       of let's say like 10 different clans that kind of just like have to come together", then "Let's just say like 7 clans since the island isn't that big." By now "they're like one clan at this point": it is only names and stories. [G] which
       seven, and where each lived. The families of the story (Reed, Fen, Vale, Moss, Clay, Wren) are written people's and stay out until Jessie says which clan is whose */
    clans: [['Kesumin', 'kesumi', 'the sea urchin', 'the rocky shore', 'Kes', 'Kesu'], ['Lasivon', 'lasivo', 'the dune hare', 'the dunes', 'Las', 'Lasi'], ['Thevoin', 'thevoi', 'the river', 'the river valley', 'Thev', 'The'], ['Ulumain', 'ulumai', 'the slope cloud', 'the wet woods on the slopes', 'Ul', 'Ulu'],
      ['Keremin', 'keremi', 'the goat', 'the high pastures', 'Ker', 'Kere'], ['Raletan', 'raleta', 'the ash crane', 'the pools and the reed beds', 'Ral', 'Rale'], ['Loskan', 'loska', 'the ash', 'the black ground of the old fires', 'Losk', 'Lo']] };
  const C = api.castilian = {
    f: [['Catalina', 15], ['Isabel', 13], ['Juana', 12], ['María', 11], ['Leonor', 9], ['Ana', 7], ['Beatriz', 6], ['Francisca', 5], ['Inés', 5], ['Elvira', 4], ['Marina', 3], ['Teresa', 3], ['Mencía', 2], ['Constanza', 2], ['Lucía', 2], ['Aldonza', 1], ['Violante', 1], ['Brígida', 1], ['Antona', 1], ['Bartola', 1]],
    m: [['Juan', 21], ['Alonso', 13], ['Pedro', 12], ['Diego', 7], ['Fernando', 6], ['Francisco', 6], ['Antón', 5], ['Gonzalo', 5], ['Bartolomé', 4], ['Martín', 4], ['Cristóbal', 3], ['Rodrigo', 3], ['Miguel', 3], ['Andrés', 2], ['Luis', 2], ['Lope', 2], ['Sebastián', 2], ['Benito', 1], ['Blas', 1], ['Esteban', 1], ['Hernán', 1], ['Pascual', 1], ['Ginés', 1]],
    /* a father's name; a place they came from; a trade; a byname, which takes a woman's ending */
    of: [['Rodríguez', 'Rodrigo'], ['Fernández', 'Fernando'], ['González', 'Gonzalo'], ['García', ''], ['Martínez', 'Martín'], ['Sánchez', 'Sancho'], ['López', 'Lope'], ['Pérez', 'Pedro'], ['Díaz', 'Diego'], ['Ruiz', 'Ruy'], ['Jiménez', 'Jimeno'], ['Gómez', 'Gome'], ['Hernández', 'Hernando'], ['Núñez', 'Nuño'], ['Muñoz', 'Munio'], ['Alonso', 'Alonso'], ['Yáñez', 'Juan'], ['Benítez', 'Benito'], ['Suárez', 'Suero'], ['Vázquez', 'Vasco']],
    from: [['de Jerez', 'Jerez'], ['de Lebrija', 'Lebrija'], ['de Utrera', 'Utrera'], ['de Carmona', 'Carmona'], ['de Moguer', 'Moguer'], ['de Palos', 'Palos'], ['de Niebla', 'Niebla'], ['de Écija', 'Écija'], ['de Baeza', 'Baeza'], ['de Medina', 'Medina'], ['de Toledo', 'Toledo'], ['de Trujillo', 'Trujillo'], ['de Zamora', 'Zamora'], ['de Burgos', 'Burgos'], ['de Olmedo', 'Olmedo'], ['de Soria', 'Soria'], ['de Cuenca', 'Cuenca'], ['de Salamanca', 'Salamanca']],
    trade: [['Herrero', 'Herrera', 'smith'], ['Zapatero', 'Zapatera', 'shoemaker'], ['Molinero', 'Molinera', 'miller'], ['Tejedor', 'Tejedora', 'weaver'], ['Pastor', 'Pastora', 'shepherd'], ['Carpintero', 'Carpintera', 'carpenter'], ['Ollero', 'Ollera', 'potter'], ['Barbero', 'Barbera', 'barber'], ['Hortelano', 'Hortelana', 'market gardener'], ['Carretero', 'Carretera', 'carter'], ['Calero', 'Calera', 'lime burner'], ['Cordonero', 'Cordonera', 'rope maker']],
    by: [['Moreno', 'Morena', 'dark-haired'], ['Rubio', 'Rubia', 'fair'], ['Bermejo', 'Bermeja', 'red-haired'], ['Delgado', 'Delgada', 'thin'], ['Calvo', 'Calva', 'bald'], ['Crespo', 'Crespa', 'curly-haired'], ['Cano', 'Cana', 'grey-haired'], ['Zurdo', 'Zurda', 'left-handed'], ['Bravo', 'Brava', 'fierce'], ['Gallego', 'Gallega', 'from Galicia'], ['Montañés', 'Montañesa', 'from the mountains']] };

  const mix = (a, b) => { a = Math.imul((a ^ b) >>> 0, 0x9E3779B1); a ^= a >>> 15; a = Math.imul(a, 0x85EBCA6B); return (a ^ a >>> 13) >>> 0; };
  const rng = s => { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const flat = (l, r) => l[Math.floor(r() * l.length) % l.length], weighed = (l, r) => { let t = 0; for (const q of l) t += q[1]; let u = r() * t; for (const q of l) if ((u -= q[1]) <= 0) return q; return l[0]; };
  const PEOPLE = { keilan: 'keilan', castilian: 'castilian', settler: 'castilian' };
  /* a byname has to fit the person who bears it: nobody dark is called the fair one */
  const suits = (b, look) => { const h = look && look.hair; if (b === 'Calvo') return !!(look && look.bald); if (h == null) return !['Rubio', 'Bermejo', 'Cano', 'Moreno', 'Crespo'].includes(b); if (b === 'Rubio') return h === 'fair'; if (b === 'Bermejo') return h === 'red'; if (b === 'Cano') return h === 'grey'; if (b === 'Moreno') return h === 'dark'; if (b === 'Crespo') return !!look.curly; if (b === 'Delgado') return look.thin !== false; return true; };
  function given(people, sex, r, o) { if (people === 'keilan') { let k = null; const old = r() < trad(o && o.age); if (!old) k = [flat(K['plain_' + sex], r), '', '', 'plain']; if (!k) { const why = weighed(WHY, r)[0], l = K[sex].filter(x => x[3] === why && !(why === 'order' && o && o.order && !new RegExp(['', 'first', 'second', 'third', 'fourth', 'fifth'][o.order] || 'none').test(x[2]))); k = flat(l.length ? l : K[sex].filter(x => x[3] === 'moment'), r); } return { first: k[0], from: k[1], means: k[2], why: k[3] }; } return { first: weighed(C[sex], r)[0], from: '', means: '' }; }
  /* the name people use: how the clan begins and how the true name ends, short (Ral + una) or with a syllable more (Rale + luna) */
  const NOT = new Set(['Ralena', 'Lisuna', 'Lasuna', 'Keremi', 'Kerolai', 'Kerolan', 'Thevolan', 'Losinthai']), tail = (t, more) => { const m = [...t.toLowerCase().matchAll(/[aeiou]+/g)]; if (m.length < 2) return ''; let s = m[m.length - 2].index; if (more) { while (s > 0 && !/[aeiou]/.test(t[s - 1])) s--; if (!s) return ''; } return t.toLowerCase().slice(s); };
  const mix2 = (c, t, r) => { const u = r() < .35 ? 1 : 0; for (const k of [u, 1 - u]) { const e = tail(t, k), n = c[4 + k] + e; if (e && n.length < 10 && n !== t && !NOT.has(n)) return n; } return ''; };
  function original(sex, r, o) {
    const g = given('keilan', sex, r, o), own = String(o && o.mother || '').split(' ')[0], c = K.clans.find(c => c[0] === (o && o.clan)) || own && K.clans.find(c => own.startsWith(c[4])) || flat(K.clans, r), say = mix2(c, g.first, r); let m = own; for (let i = 0; i < 9 && !m; i++) { m = mix2(c, given('keilan', 'f', r, { age: 60 }).first, r); if (m === say) m = ''; }
    return say && m ? { first: say, last: '', full: say, kind: 'original', people: 'keilan', sex, mother: m, clan: c[0], true: g.first, whole: m + ' ' + c[0] + ' ' + g.first, word: g.from, why: g.why, means: g.means, lines: [] } : null; }
  function family(people, sex, r, look) {
    const u = r(); if (u < .50) { const o = flat(C.of, r); return { last: o[0], kind: 'father', means: o[1] && 'from a forefather called ' + o[1] }; } if (u < .78) { const p = flat(C.from, r); return { last: p[0], kind: 'place', means: 'from ' + p[1] }; }
    const w = sex === 'f' ? 1 : 0; if (u < .90) { const t = flat(C.trade, r); return { last: t[w], kind: 'trade', means: 'a ' + t[2] + '\u2019s family' }; }
    const l = C.by.filter(b => suits(b[0], look)), b = flat(l, r); return { last: b[w], kind: 'byname', means: b[2] }; }
  /* one name. o: { people, sex, seed, last (kept as it is), not (names already taken), look } */
  api.make = o => { o = o || {}; const sex = o.sex === 'm' ? 'm' : 'f', off = new Set(o.not || []), r = rng(mix((o.seed >>> 0) || 1, 47)); let q = null;
    for (let i = 0; i < 80; i++) { const people = o.people === 'two' ? (r() < .5 ? 'keilan' : 'castilian') : PEOPLE[o.people] || 'castilian';
      if (people === 'keilan') { const k = original(sex, r, o); if (!k) continue; q = k; if (o.last) { q.last = String(o.last); q.full = q.first + ' ' + q.last; } }
      else { const g = given(people, sex, r, o), f = o.last != null ? { last: String(o.last), kind: 'kept', means: '' } : family(people, sex, r, o.look); q = { first: g.first, last: f.last, full: f.last ? g.first + ' ' + f.last : g.first, kind: f.kind, people, sex, word: '', why: '', means: '', lines: f.means ? [[f.last, f.means]] : [] }; }
      if (!off.has(q.full)) { api.known.set(q.full, q); if (api.known.size > 200) api.known.delete(api.known.keys().next().value); return q; } }
    return q; };
  api.known = new Map();   /* what was drawn since the page was opened, by the name people use */
  /* what a page says under it */
  const SAY = { moment: q => ', from ' + q.word + ', ' + q.means + '. It was there at the birth.', wish: q => ', from ' + q.word + ', ' + q.means + '. A wish for the child.', order: q => ', from ' + q.word + ', ' + q.means + '.', line: q => ', from ' + q.word + ', ' + q.means + '. A name for the family line.' };
  const CLAN = c => { const k = K.clans.find(k => k[0] === c); return k ? k[2].replace(/^the /, '').replace(/(^|\s)\w/g, x => x.toUpperCase()) + ' clan' : ''; };
  /* own: said to one of their own people, or to themselves. A stranger gets the name in use and nothing more, not even that there is more: "The originals would kind of keep it private. They don't really want
     the Castilians to know too much about them at this point because they already are very weary" (Jessie, 27 Dec 2026) */
  api.tell = (q, own) => { if (!q) return ''; if (q.kind !== 'original') return (q.lines || []).map(l => l[0] + ': ' + l[1] + '.').join(' '); const her = q.sex === 'm' ? 'his' : 'her';
    return own ? q.whole + ': ' + her + ' mother, the ' + CLAN(q.clan) + ', and ' + her + ' true name. ' + q.true + (SAY[q.why] ? SAY[q.why](q) : '.') + ' Only ' + her + ' own people may know it.' : ''; };
  api.about = (full, own) => api.tell(api.known.get(String(full || '').trim()), own);
  /* what stays with a person: optional, read by nothing that an outsider sees */
  api.keep = (d, q) => { if (d && q && q.kind === 'original') d.esen17 = { mother: q.mother, clan: q.clan, true: q.true }; return d; };
  api.people = p => PEOPLE[p] || (p === 'two' ? 'two' : null);
  api.taken = () => { const t = []; try { for (const e of villagers()) if (e.v && e.v.name) t.push(e.v.name); } catch (_) {} try { if (FAM.me) t.push(FAM.me); } catch (_) {} try { for (const n of town.deadNames || []) t.push(n); } catch (_) {} return t; };
  /* how they look, for a byname */
  api.lookOf = d => { const h = d && d.face16 && d.face16.hair, o = {}; if (!h) return null; const root = h.root || [60, 40, 30], tip = h.tip || root, l = tip[0] * .3 + tip[1] * .59 + tip[2] * .11; o.hair = (h.grey || 0) > .5 ? 'grey' : tip[0] > tip[1] * 1.6 && tip[0] > 100 ? 'red' : l > 105 ? 'fair' : l < 62 ? 'dark' : 'brown'; o.curly = /curl/.test(h.style || ''); o.thin = (d.fat ?? .3) < .24; return o; };
  /* somebody new on the island. Only a name that a list gave them is replaced: never one the story, a family or a player gave */
  const listed = n => { try { if (/\s/.test(n)) return false; return NAMES.includes(n.replace(/ \d+$/, '')) || ARRIVE_NAMES112.m.includes(n) || ARRIVE_NAMES112.f.includes(n); } catch (_) { return false; } };
  api.arrive = (e, d, people) => { try { if (!e || !e.v || !api.people(people) || e.v.name17 || d.castId || e.v.castId112 || e.v.parent || (e.v.parents66 || []).length || !listed(String(e.v.name || ''))) return false;
      const was = e.v.name; if (villagers().some(o => o !== e && o.v && (o.v.name === was || o.v.spouse === was || o.v.parent === was)) || (typeof FAM !== 'undefined' && (FAM.partner === was || FAM.court === was || FAM.kids.includes(was)))) return false;
      const q = api.make({ people, sex: d.sex || (typeof sexOf === 'function' ? sexOf(e) : 'f'), seed: FEATURES16.seedOf('name17:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid), not: api.taken(), look: api.lookOf(d), age: e.v.age ?? 30 }); if (!q) return false;
      e.v.name = q.full; e.v.name17 = 1; api.keep(d, q); api.given++; return true; } catch (x) { api.err = String(x && x.message || x); return false; } };
  /* the name somebody comes to the creator with: one off the old lists gives way to one of their own people; a family's name stays */
  const isle = n => { try { return ST115_ISLAND_NAMES.includes(n); } catch (_) { return false; } };
  api.first = (name, o) => { const w = String(name || '').trim().split(/\s+/), p = o && api.people(o.people); if (!p) return name; const old = w.length < 2 ? !w[0] || listed(w[0]) || isle(w[0]) : p === 'keilan' && isle(w[0]); if (!old) return name; const q = api.make(Object.assign({ not: api.taken() }, o, w.length > 1 ? { last: w.slice(1).join(' ') } : {})); return q ? q.full : name; };
  if (typeof window !== 'undefined') window.NAMES17 = api; return api;
})();
