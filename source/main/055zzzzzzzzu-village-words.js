/* ===================== [VILLAGE WORDS 16] BEGIN · owner claudeA · HH.vwords16 =====================
   A Keilan word for every plant and every thing that was made for Lisuna's village, and lines in which people use them.

   Jessie, 31 Dec 2026: "For all the plants, all the objects, all of that stuff that you built, make sure that there's a word for it in their language." and "don't check in with me. Just use the sentence and word checker."
   How the words are made: out of words the language already has, the way it has always done it, what tells it apart first and the thing itself last (kosu-viiken, tree nut; ela-veesa, water door; kumo-tamo, bowl house). Where two
     vowels or the same consonant would meet, one goes. What each is made of, and why: docs/research/VILLAGE-WORDS.md. [G] all of them: the language is ours.
   Checked: node tools/keilan/check.cjs (words and sounds) and its sentence check, every line. Test: tests/village-words.cjs
   In play: when two islanders begin to talk, about every other time they speak of what is beside them: the quern they stand at, the flower that is open there, the rain on the roof. A line is only said where its thing is: rain while it rains, a bud where a bud stands. The words are learned
     by ear as all others are (011), stand in the book of tongues and are taught by those who teach.
   Cost: nothing in a picture; one look round when a talk begins. Off: ?vwords=off */
HH.vwords16 = (() => {
  const M = { on: !/[?&]vwords=off/.test(location.search), err: null, words: 0, lines: 0, said: 0, last: '' }; if (!M.on || typeof KEILAN72 === 'undefined' || typeof LEX72 === 'undefined') { M.on = false; return M; }
  const WORDS = [
    /* trees */
    { w: 'vosakosu', gloss: 'the dragon tree (blood tree)', short: 'dragon tree', pos: 'noun', tier: 1 },
    { w: 'kosuvosa', gloss: 'the red sap of the dragon tree (tree’s blood)', short: 'dragon’s blood', pos: 'noun', tier: 2 },
    { w: 'rotetami', gloss: 'a dyed thong tied to the old tree as a gift (gift rope)', short: 'gift thong', pos: 'noun', tier: 2 },
    { w: 'viikenkosu', gloss: 'the island pine (nut tree)', short: 'pine', pos: 'noun', tier: 1 },
    { w: 'kosukehel', gloss: 'bark (tree skin)', short: 'bark', pos: 'noun', tier: 1 },
    { w: 'olvunule', gloss: 'bracken, fern (forest leaf)', short: 'bracken', pos: 'noun', tier: 1 },
    { w: 'tesenveel', gloss: 'moss (stone’s cloth)', short: 'moss', pos: 'noun', tier: 2 },
    /* flowers and what grows behind the houses */
    { w: 'iheliki', gloss: 'the sand crocus (flower of the rains)', short: 'sand crocus', pos: 'noun', tier: 2 },
    { w: 'elaliki', gloss: 'the island buttercup (water flower)', short: 'buttercup', pos: 'noun', tier: 2 },
    { w: 'raholiki', gloss: 'the purple viper’s bugloss (bee flower)', short: 'bugloss', pos: 'noun', tier: 2 },
    { w: 'ulunliki', gloss: 'the field marigold (field flower)', short: 'marigold', pos: 'noun', tier: 2 },
    { w: 'tesenliki', gloss: 'the island alison, white on rock and wall (stone flower)', short: 'alison', pos: 'noun', tier: 2 },
    { w: 'miloliki', gloss: 'the asphodel (star flower)', short: 'asphodel', pos: 'noun', tier: 2 },
    { w: 'hauliki', gloss: 'the island lavender (breath flower)', short: 'lavender', pos: 'noun', tier: 2 },
    { w: 'taarenliki', gloss: 'the marguerite (sun flower)', short: 'marguerite', pos: 'noun', tier: 2 },
    { w: 'suunliki', gloss: 'the trefoil, yellow going to red (fire flower)', short: 'trefoil', pos: 'noun', tier: 2 },
    { w: 'lireliki', gloss: 'the cineraria, mauve in the shade (dusk flower)', short: 'cineraria', pos: 'noun', tier: 2 },
    { w: 'nutenule', gloss: 'the mallow (hand leaf)', short: 'mallow', pos: 'noun', tier: 2 },
    { w: 'volsenule', gloss: 'the nettle (burning leaf)', short: 'nettle', pos: 'noun', tier: 1 },
    { w: 'likikivo', gloss: 'a bud (flower child)', short: 'bud', pos: 'noun', tier: 1 },
    { w: 'likinule', gloss: 'a petal (flower leaf)', short: 'petal', pos: 'noun', tier: 1 },
    { w: 'likikatu', gloss: 'the stalk of a flower (flower neck)', short: 'stalk', pos: 'noun', tier: 2 },
    { w: 'lethesitel', gloss: 'straw, dry grass', short: 'straw', pos: 'noun', tier: 1 },
    { w: 'siteluthe', gloss: 'turf, sod (grass earth)', short: 'turf', pos: 'noun', tier: 1 },
    /* wood and fire */
    { w: 'kosaho', gloss: 'a log (tree bone)', short: 'log', pos: 'noun', tier: 1 },
    { w: 'kosunel', gloss: 'a stick', short: 'stick', pos: 'noun', tier: 1 },
    { w: 'suunkosu', gloss: 'firewood (fire tree)', short: 'firewood', pos: 'noun', tier: 1 },
    { w: 'suunathi', gloss: 'an ember (fire seed)', short: 'ember', pos: 'noun', tier: 1 },
    { w: 'suunlemai', gloss: 'a flame (fire’s tongue)', short: 'flame', pos: 'noun', tier: 1 },
    { w: 'suunaho', gloss: 'charcoal (fire bone)', short: 'charcoal', pos: 'noun', tier: 2 },
    { w: 'havunloska', gloss: 'soot (smoke ash)', short: 'soot', pos: 'noun', tier: 1 },
    { w: 'keilatesen', gloss: 'a hearthstone', short: 'hearthstone', pos: 'noun', tier: 1 },
    { w: 'vaanalamul', gloss: 'the ring of seats round the common fire, where people speak (speech ring)', short: 'speaking ring', pos: 'noun', tier: 2 },
    { w: 'tithultesen', gloss: 'a stone to sit on', short: 'seat stone', pos: 'noun', tier: 1 },
    /* clay */
    { w: 'kulenoluthe', gloss: 'potter’s clay (pot earth)', short: 'clay', pos: 'noun', tier: 1 },
    { w: 'kulenotan', gloss: 'a potter (pot one)', short: 'potter', pos: 'noun', tier: 1 },
    { w: 'elakuleno', gloss: 'a water jar (water pot)', short: 'water jar', pos: 'noun', tier: 1 },
    { w: 'kulenokosvu', gloss: 'a sherd, a broken pot', short: 'sherd', pos: 'noun', tier: 2 },
    { w: 'samelkumo', gloss: 'the bowl the herbs smoulder in (smoke bowl)', short: 'smoke bowl', pos: 'noun', tier: 2 },
    /* hide, rush and cord */
    { w: 'keremikehel', gloss: 'a goatskin', short: 'goatskin', pos: 'noun', tier: 1 },
    { w: 'netikehel', gloss: 'leather (worked skin)', short: 'leather', pos: 'noun', tier: 2 },
    { w: 'kehelkosu', gloss: 'the frame a skin is stretched in (skin tree)', short: 'skin frame', pos: 'noun', tier: 2 },
    { w: 'rovitami', gloss: 'cord of rush', short: 'cord', pos: 'noun', tier: 1 },
    { w: 'roviveel', gloss: 'a mat of rush (rush cloth)', short: 'rush mat', pos: 'noun', tier: 1 },
    { w: 'atelnel', gloss: 'a netting needle (net stick)', short: 'netting needle', pos: 'noun', tier: 2 },
    /* the quern */
    { w: 'ulunathi', gloss: 'barley (field seed)', short: 'barley', pos: 'noun', tier: 1 },
    { w: 'maviluthe', gloss: 'flour, meal (bread earth)', short: 'flour', pos: 'noun', tier: 1 },
    { w: 'mavitesen', gloss: 'a quern (bread stone)', short: 'quern', pos: 'noun', tier: 1 },
    { w: 'nutetesen', gloss: 'the stone pushed over the quern (hand stone)', short: 'hand stone', pos: 'noun', tier: 2 },
    /* stone and earth */
    { w: 'tesenlotun', gloss: 'a dry stone wall (stone’s back)', short: 'stone wall', pos: 'noun', tier: 1 },
    { w: 'uluntesen', gloss: 'a field stone', short: 'field stone', pos: 'noun', tier: 1 },
    { w: 'huveltesen', gloss: 'a slab, a flat stone (bed stone)', short: 'slab', pos: 'noun', tier: 2 },
    { w: 'tesenmiholo', gloss: 'a heap of stones (stone hill)', short: 'stone heap', pos: 'noun', tier: 1 },
    { w: 'tesenvaalu', gloss: 'gravel (stone sand)', short: 'gravel', pos: 'noun', tier: 2 },
    { w: 'kithatesen', gloss: 'a stone with marks cut in it', short: 'marked stone', pos: 'noun', tier: 2 },
    { w: 'muvutesen', gloss: 'obsidian (black stone)', short: 'obsidian', pos: 'noun', tier: 2 },
    { w: 'lakusluthe', gloss: 'red ochre (red earth)', short: 'ochre', pos: 'noun', tier: 2 },
    { w: 'loskamiholo', gloss: 'the heap by the door: ash, shells, bones (ash hill)', short: 'ash heap', pos: 'noun', tier: 2 },
    { w: 'venaho', gloss: 'a shell (sea bone)', short: 'shell', pos: 'noun', tier: 1 },
    { w: 'keremitamo', gloss: 'the goats’ pen of dry stone (goat house)', short: 'goat pen', pos: 'noun', tier: 1 },
    /* the house */
    { w: 'tamokeske', gloss: 'a roof (the house’s head)', short: 'roof', pos: 'noun', tier: 1 },
    { w: 'tamolumi', gloss: 'a floor (the house’s foot)', short: 'floor', pos: 'noun', tier: 2 },
    { w: 'veesakosu', gloss: 'a doorpost (door tree)', short: 'doorpost', pos: 'noun', tier: 2 },
    { w: 'lumitesen', gloss: 'a step, a stepping stone (foot stone)', short: 'step', pos: 'noun', tier: 1 },
    { w: 'lumikosu', gloss: 'the notched pole one climbs to the roof by (foot tree)', short: 'climbing pole', pos: 'noun', tier: 2 },
    /* water and weather */
    { w: 'elakumo', gloss: 'a pool, the basin of a spring (water bowl)', short: 'pool', pos: 'noun', tier: 1 },
    { w: 'lisukumo', gloss: 'a puddle (rain bowl)', short: 'puddle', pos: 'noun', tier: 1 },
    { w: 'tamothon', gloss: 'the drip from the eaves (the house’s tears)', short: 'eaves drip', pos: 'noun', tier: 2 },
    { w: 'silvuloska', gloss: 'snow (cold ash)', short: 'snow', pos: 'noun', tier: 1 },
    /* what one holds */
    { w: 'kosukesa', gloss: 'an axe (tree cutter)', short: 'axe', pos: 'noun', tier: 1 },
    { w: 'tesenkesa', gloss: 'a pick (stone cutter)', short: 'pick', pos: 'noun', tier: 1 },
    { w: 'luthenel', gloss: 'a digging stick (earth stick)', short: 'digging stick', pos: 'noun', tier: 1 },
    { w: 'evalnel', gloss: 'a staff (walking stick)', short: 'staff', pos: 'noun', tier: 1 },
    { w: 'kosunatau', gloss: 'a club (tree blow)', short: 'club', pos: 'noun', tier: 1 },
    { w: 'nataumolu', gloss: 'a hammer, a mace (blow thing)', short: 'hammer', pos: 'noun', tier: 2 },
    /* what the ships brought */
    { w: 'kosukuleno', gloss: 'a barrel, a cask (tree pot)', short: 'barrel', pos: 'noun', tier: 2 },
    { w: 'kosuvavu', gloss: 'a crate, a chest (tree basket)', short: 'crate', pos: 'noun', tier: 2 }
  ];
  /* in the Language Brief, but not in the game's book until now */
  const OLD = [{ short: 'scraper', w: 'kesel', gloss: 'the curved wooden scraper for a skin', pos: 'noun', tier: 2 }];
  /* id | what is said | word for word | English | the words: form=root+ending, only where the form is not the root itself */
  const LINES = [
    'treeA | Vosakosu tama aaruu. | blood.tree old be-carried | The blood tree is old. So it was always told. | aaruu=aa+ruu',
    'treeB | Kosuvosa lakus aatha. | tree.blood red be-I.saw | Its blood is red. I have seen it. | aatha=aa+tha',
    'giftA | Rotetami vosakosusa roma. | gift.rope blood.tree-at tie | Tie the gift cord to the blood tree. | vosakosusa=vosakosu+sa',
    'giftB | Nunuli thekeruu. | grandparents see-carried | The grandparents see it. They always have. | nunuli=nunu+li thekeruu=theke+ruu',
    'pineA | Viikenkosu suunsa ma hentaruu. | nut.tree fire-in not die-carried | A pine does not die in a fire. It never has. | suunsa=suun+sa hentaruu=henta+ruu',
    'pineB | Kosukehel muvu aatha. | tree.skin black be-I.saw | Its bark is black. | aatha=aa+tha',
    'fernA | Olvunule tamoki hoka. | forest.leaf house-toward carry | Carry the bracken home. | tamoki=tamo+ki',
    'fernB | Hirail tama aatha. | sleeping.mat old be-I.saw | The sleeping mat is old. | aatha=aa+tha',
    'rom | Iheliki! Ihel aikiltha. | rains.flower! rains come-past-I.saw | The rain flower! The rains have come. | aikiltha=aiko+il+tha',
    'but | Elaliki ela thasvaka. | water.flower water want-I.worked.out | The water flower wants water. | thasvaka=thasva+ka',
    'ech | Raho raholiki kaimoruu. | bee bee.flower love-carried | The bee loves the bee flower. It always has. | kaimoruu=kaimo+ruu',
    'cal | Ulunliki ulunsa aatha. | field.flower field-in be-I.saw | The field flower is out in the field. | ulunsa=ulun+sa aatha=aa+tha',
    'ali | Tesenliki tesenve vikatha. | stone.flower stone-from be.born-I.saw | The stone flower is born out of the stone. | tesenve=tesen+ve vikatha=vika+tha',
    'asp | Keremi miloliki ma moloruu. | goat star.flower not eat-carried | A goat does not eat the star flower. None ever has. | moloruu=molo+ruu',
    'lav | Hauliki tamoki rosnun. | breath.flower house-toward bring | Bring breath flower home. | tamoki=tamo+ki',
    'mar | Taarenliki taaren theketha. | sun.flower sun see-I.saw | The sun flower is looking at the sun. | theketha=theke+tha',
    'lot | Suunliki vasi aatha. | fire.flower beautiful be-I.saw | The fire flower is beautiful. | aatha=aa+tha',
    'cin | Lireliki humensa alvetha. | dusk.flower dark-in live-I.saw | The dusk flower lives where it is dark. | humensa=humen+sa alvetha=alve+tha',
    'mal | Keremi nutenule moloruu. | goat hand.leaf eat-carried | The goat eats the hand leaf. It always has. | moloruu=molo+ruu',
    'netA | Volsenule! Ma kuthe. | burning.leaf! not take | Burning leaf! Do not pick it. | ',
    'netB | Volsenule nen kehel volsiltha. | burning.leaf I-of skin burn-past-I.saw | It burned my skin. | nen=ne+n volsiltha=volse+il+tha',
    'bud | Likikivo rimankul kaalonka. | flower.child tomorrow open-future-I.worked.out | The bud will open tomorrow, I would say. | kaalonka=kaala+on+ka',
    'seed | Suthumin likinule kuthiltha. | wind flower.leaf take-past-I.saw | The wind took the petals. | kuthiltha=kuthe+il+tha',
    'dry | Likikatu huthin temitha. | flower.neck only remain-I.saw | Only the stalk remains. | temitha=temi+tha',
    'ringA | Vaanalamulsa tithul. | speech.ring-in sit | Sit in the speaking ring. | vaanalamulsa=vaanalamul+sa',
    'ringB | Tithultesen keivu aatha. | seat.stone warm be-I.saw | The seat is warm. | aatha=aa+tha',
    'woodA | Si suunkosu hokilne? | you fire.tree carry-past-? | Did you carry firewood? | hokilne=hoka+il+ne',
    'woodB | Kosaho naurol aatha. | tree.bone heavy be-I.saw | The log is heavy. | aatha=aa+tha',
    'emberA | Suunathi vasta. | fire.seed keep | Keep the ember. | ',
    'emberB | Suun aikoruu. | fire come-carried | The fire comes. It always has. | aikoruu=aiko+ruu',
    'sootA | Havunloska sin sisunsa aatha. | smoke.ash you-of face-at be-I.saw | There is soot on your face. | sin=si+n sisunsa=sisun+sa aatha=aa+tha',
    'sootB | Ne tekaavi ma sauliltha. | I today not wash-past-I.saw | I have not washed today. | sauliltha=sauli+il+tha',
    'flameA | Suunlemai theke. | fire.tongue see | Look at the flame. | ',
    'flameB | Keilatesen keivu aatha. | hearth.stone hot be-I.saw | The hearthstone is hot. | aatha=aa+tha',
    'potA | Kulenotan elakuleno nokutha. | potter water.pot make-I.saw | The potter is making a water jar. | nokutha=noku+tha',
    'potB | Kivo kuleno kosviltha. | child pot break-past-I.saw | A child broke the pot. | kosviltha=kosvu+il+tha',
    'clayA | Kulenoluthe uhuun aatha. | pot.earth wet be-I.saw | The clay is wet. | aatha=aa+tha',
    'clayB | Lethesitel rosnun. | dry.grass bring | Bring straw. | ',
    'digA | Luthenel kosviltha. | earth.stick break-past-I.saw | The digging stick broke. | kosviltha=kosvu+il+tha',
    'digB | Kosunel kuthe. | stick take | Take a stick. | ',
    'smokeA | Samelkumo veesasa aatha. | smoke.bowl door-at be-I.saw | The smoke bowl is at the door. | veesasa=veesa+sa aatha=aa+tha',
    'smokeB | Hauliki rosnun. | breath.flower bring | Bring breath flower. | ',
    'hideA | Keremikehel letheen aatha. | goat.skin dry be-I.saw | The goatskin is dry. | aatha=aa+tha',
    'hideB | Kesel kuthe. | scraper take | Take the scraper. | ',
    'rushA | Roviveel tano aatha. | rush.cloth long be-I.saw | The mat is long. | aatha=aa+tha',
    'rushB | Rovitami like aaka. | rush.rope weak be-I.worked.out | The cord is weak, I would say. | aaka=aa+ka',
    'netwA | Atelnel voi aane? | net.stick where be-? | Where is the netting needle? | aane=aa+ne',
    'netwB | Roviveelsa aatha. | rush.cloth-at be-I.saw | On the mat. | roviveelsa=roviveel+sa aatha=aa+tha',
    'millA | Mavitesen naurol aatha. | bread.stone heavy be-I.saw | The quern is heavy. | aatha=aa+tha',
    'millB | Nutetesen kuthe. | hand.stone take | Take the hand stone. | ',
    'mealA | Ulunathi tesa aatha. | field.seed here be-I.saw | The barley is here. | aatha=aa+tha',
    'mealB | Ne maviluthe nokontha. | I bread.earth make-future-I.saw | I will make flour. | nokontha=noku+on+tha',
    'wallA | Lisu tesenlotun kosviltha. | rain stone.back break-past-I.saw | The rain broke the wall. | kosviltha=kosvu+il+tha',
    'wallB | Uluntesen rosnun. | field.stone bring | Bring field stones. | ',
    'heapA | Tesenmiholo nesis aatha. | stone.hill big be-I.saw | The heap of stones is big. | aatha=aa+tha',
    'heapB | Nera uluntesen hokiltha. | we field.stone carry-past-I.saw | We carried the stones out of the field. | hokiltha=hoka+il+tha',
    'carveA | Ne evalnel nokutha. | I walk.stick make-I.saw | I am making a staff. | nokutha=noku+tha',
    'carveB | Kosukesa voi aane? | tree.cutter where be-? | Where is the axe? | aane=aa+ne',
    'penA | Keremi voi aane? | goat where be-? | Where is the goat? | aane=aa+ne',
    'penB | Keremitamosa aatha. | goat.house-in be-I.saw | In the pen. | keremitamosa=keremitamo+sa aatha=aa+tha',
    'ashA | Venaho loskamiholosa aatha. | sea.bone ash.hill-at be-I.saw | The shells are on the ash heap. | loskamiholosa=loskamiholo+sa aatha=aa+tha',
    'ashB | Kulenokosvu lumi kesiltha. | broken.pot foot cut-past-I.saw | A sherd cut my foot. | kesiltha=kesa+il+tha',
    'ochreA | Sin nute lakus aatha. | you-of hand red be-I.saw | Your hand is red. | sin=si+n aatha=aa+tha',
    'ochreB | Lakusluthe aatha. | red.earth be-I.saw | It is red earth. | aatha=aa+tha',
    'ruinA | Tamensu aatha. Ma lenu. | emptied.house be-I.saw. not speak | This is an emptied house. Do not speak. | aatha=aa+tha',
    'ruinB | Nunuli silotha. | grandparents hear-I.saw | The grandparents hear us. | nunuli=nunu+li silotha=silo+tha',
    'roofA | Tamokeske uhuun aatha. | house.head wet be-I.saw | The roof is wet. | aatha=aa+tha',
    'roofB | Siteluthe rosnun. | grass.earth bring | Bring turf. | ',
    'dripA | Si tamothon silone? | you house.tears hear-? | Do you hear the eaves drip? | silone=silo+ne',
    'dripB | Veesa tulme. | door close | Close the door. | ',
    'pudA | Lisukumo nesis aatha. | rain.bowl big be-I.saw | That is a big puddle. | aatha=aa+tha',
    'pudB | Lumitesensa tole. | foot.stone-at go | Walk on the stepping stones. | lumitesensa=lumitesen+sa',
    'snowA | Silvuloska! Theke! | cold.ash! see! | Snow! Look! | ',
    'snowB | Suunkosu tamoki hoka. | fire.tree house-toward carry | Carry firewood home. | tamoki=tamo+ki',
    'poolA | Elakumo lauve aatha. | water.bowl full be-I.saw | The pool is full. | aatha=aa+tha',
    'poolB | Tesenveel uhuun aatha. | stone.cloth wet be-I.saw | The moss is wet. | aatha=aa+tha',
    'caskA | Te kastilan kosukuleno aaka. | this Castilian-of tree.pot be-I.worked.out | That is a Castilian barrel, I would say. | kastilan=Kastila+n aaka=aa+ka',
    'caskB | Ma kaala. | not open | Do not open it. | '
  ];
  try {
    for (const L of WORDS.concat(OLD)) { if (LEX72.has(L.w)) continue; const S = marksWord72(L.w).map(q => q.join('')), k = S.length - 1, at = /aa|ee|ii|oo|uu|ai|ei|au|oi/.test(S[k]) || !k ? k : k - 1; L.say = S.map((q, i) => i === at ? q.toUpperCase() : q).join('.'); KEILAN72.lexicon.push(L); LEX72.set(L.w, L); M.words++; }
    for (const l of LINES) { const [id, k, gloss, en, f] = l.split('|').map(q => q.trim()), F = {}; for (const q of f.split(' ')) if (q) { const [a, b] = q.split('='); F[a] = b.split('+'); }
      const words = k.replace(/[.,!?]/g, '').split(' ').map(f => { const r = F[f.toLowerCase()] || [f.toLowerCase()]; return { f, lemma: r[0], sfx: r.slice(1) }; }); KEILAN72.phrases.push({ id: 'vw16' + id, k, gloss, en, use: 'village things', words }); M.lines++; }
  } catch (e) { M.err = 'words: ' + String(e && e.stack || e).slice(0, 300); M.on = false; return M; }

  /* ---- what is beside them? only what is there, and only while it is so ---- */
  const BY = { pots81: ['potA potB', 'clayA clayB'], mud81: ['clayA clayB', 'digA digB'], smoke81: ['smokeA smokeB'], hide81: ['hideA hideB'], rush81: ['rushA rushB'], net81: ['netwA netwB'], quern81: ['millA millB', 'mealA mealB'], fieldwall81: ['wallA wallB'], stones81: ['heapA heapB'],
    carve81: ['carveA carveB'], bonfire: ['ringA ringB', 'woodA woodB', 'emberA emberB', 'sootA sootB', 'flameA flameB'], well: ['poolA poolB'], crate: ['caskA caskB'], barrel: ['caskA caskB'] };
  const d2 = (x, z, a) => (x - a.x) ** 2 + (z - a.z) ** 2;
  M.about = a => { const out = [], F = HH.flowers16, W = HH.marks16, near = (x, z, r) => d2(x, z, a) < r * r; let b = null, m = 36;
    for (const p of props) { if (!BY[p.tid]) continue; const d = d2(p.cx, p.cz, a); if (d < m) { m = d; b = p; } } if (b) { const L = BY[b.tid]; for (const q of L) if (!/^ring/.test(q) || HH.seats16 && HH.seats16.n) out.push(q); }
    if (ISL81.sacred && near(ISL81.sacred.x, ISL81.sacred.z, 9)) out.push('treeA treeB', 'giftA giftB');
    if (HH.pen16 && props.some(p => p._pen16 && near(p.cx, p.cz, 8))) out.push('penA penB');
    if (HH.heap16 && HH.heap16.by && HH.heap16.by(a.x, a.z, 4)) out.push('ashA ashB');
    for (const h of VALE63.structures || []) if (h && h.style82 && near(h.x + 4.5, h.z + 4.5, 8)) { if (/Empty/.test(h.name || '')) out.push('ruinA ruinB'); if (/Potter/.test(h.name || '')) out.push('ochreA ochreB'); break; }
    if (W && W.on) { if (W.snow > .1) out.push('snowA snowB'); else if (W.rain > .15) out.push('roofA roofB', 'dripA dripB'); else if (W.pools > .3) out.push('pudA pudB'); }
    if (F && F.near16) { const N = F.near16; let j = -1, n = 16; for (let i = 0; i < N.n; i++) { const d = (N.x[i] - a.x) ** 2 + (N.z[i] - a.z) ** 2; if (d < n) { n = d; j = i; } } if (j >= 0) { const s = N.s[j], k = F.sp[N.k[j]].k; if (k === 'net') out.push('netA netB'); else if (k === 'mal') out.push('mal'); else if (s === 1) out.push('bud'); else if (s === 5) out.push('seed'); else if (s === 6) out.push('dry'); else if ((s === 2 || s === 3) && phrase72('vw16' + k) /* a plant of another place has no line here */ && (k !== 'mar' || gameHour() > 8 && gameHour() < 18)) out.push(k); } }
    if (!out.length && typeof treeCanopies !== 'undefined') for (const t of treeCanopies) if (t.sp === 'islpine' && !t.felled && near(t.x, t.z, 6)) { out.push('pineA pineB', 'fernA fernB'); break; }
    return out; };
  { const was = convStart; convStart = function (a, b, argue) {
      try { if (!argue && a && b && a.v && b.v && a.v.native63 && b.v.native63 && campaignOn70() && Math.random() < .5) { const L = M.about(a); if (L.length) { const [p, q] = L[Math.floor(Math.random() * L.length)].split(' '), lines = [[a, '\u0001vw16' + p]]; if (q) lines.push([b, '\u0001vw16' + q]); BUB.conv.push({ lines, i: 0, t: .3 + Math.random() * .6, a, b }); M.said++; M.last = p; return; } } } catch (e) { if (!M.err) M.err = 'talk: ' + String(e && e.stack || e).slice(0, 300); }
      return was.apply(this, arguments); }; }
  return M;
})();
/* ===================== [VILLAGE WORDS 16] END ===================== */
