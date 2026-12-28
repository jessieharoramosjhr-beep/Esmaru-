/* ===================== [CITY-LAW v112] BEGIN · claudeA · ROUTES, FIXED CAST, KIT, CENSUS, LAWS, STATUS, ARRIVALS, SUCCESSION =====================
   TEAM-PLAN §2–§9, §11. Pure state lives in city-law-engine.js (HollowCity112); this block feeds it the real world and applies
   its results. Public surface: HH.city112 / HG.city112 (docs/CITY-LAW-API.md). Saved as optional town.ext field d.city112 (v1),
   campaign worlds only: Creative/custom saves are never touched. Events: HH.run('city:<name>', payload) with world + generation. */
const CITY112 = { eng: null, world: null, want: 'firstLight', fresh: null, intro: null, scanT: 0, generation: 0, last: -1, panelBack: null };
const CREW112 = ['Fray Tomás', 'Gil', 'Battista', 'Inés', 'Arkaitz', 'Samuel', 'Diego'];
/* Stable cast IDs in Claude B's format. B's bible fills CAST_SPEC112 (exact DNA, names, ages); until then appearance is a
   deterministic draw seeded by the cast ID, so it is the same every playthrough and every terrain seed. */
const castId112 = name => name === 'player' ? 'pc.founder' : (CREW112.includes(name) ? 'crew.' : 'orig.') + String(name).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CAST_SPEC112 = {
  /* Confirmed by Jessie via Claude B, 23 Nov 2026 */
  'pc.founder': { trueName: 'Mateo Arnal', name: 'Álvaro de Lerma', title: 'Don Álvaro de Lerma', calledBy: ['Álvaro', 'Steward'], age: 23, sex: 'm', romance: 'any',
    dna: { beard: 'none', skinRGB: [.66, .50, .36], eye: 3, hair: { style: 'short', col: 0 } } },
  /* Jessie's canon elder ages (Claude B update, 23 Nov 2026) */
  'orig.lina-fen': { age: 81 }, 'orig.kellan-fen': { age: 78 }, 'orig.willa-reed': { age: 74 },
  /* C-6: dead. Not spawned in a new story (Claude B update 2). */
  'orig.sela-reed': { dead: true },
  'orig.amara-vale': { hybrid: true, needsFlesh: true }, 'orig.toma-fen': { hybrid: true, needsFlesh: false },
  'orig.soren-moss': { age: 86, pronoun: 'they' }
};
/* Claude B's story/cast.json (exact DNA in randomDNA field names). Codex: call HH.city112.applyCastData(json) at merge, or paste
   the entries here. Accepts an array or {people:[…]} of {id, name?, age?, sex?, dna?}; unknown fields are kept for B/Sol. */
function applyCastData112(json) { let list = Array.isArray(json) ? json : (json && (json.people || json.cast)) || []; if (!Array.isArray(list) && list && typeof list === 'object') list = Object.entries(list).map(([id, p]) => Object.assign({ id }, p)); let n = 0;
  for (const p of list) { if (!p || typeof p.id !== 'string') continue;
    /* story/cast.json v1 (Claude B M0): only spawned groups map onto runtime people; dead/pale/hidden/abandoned stay data for B and Sol */
    if (/^(pale|hidden|castilian)\./.test(p.id)) { CAST_DATA112[p.id] = p; continue; }
    const id = p.id === 'dead.sela-reed' ? 'orig.sela-reed' : p.id, spec = Object.assign({}, CAST_SPEC112[id] || {});
    if (p.id === 'pc.founder') { spec.trueName = p.name; spec.title = p.knownAs || spec.title; spec.name = String(p.knownAs || spec.name).replace(/^Don\s+/, ''); spec.calledBy = p.addressedAs || spec.calledBy; }
    else if (p.name) spec.name = p.name;
    if (p.age != null) spec.age = p.age; if (p.sex) spec.sex = p.sex; if (p.group === 'dead') spec.dead = true;
    if (p.dna) { const d = JSON.parse(JSON.stringify(p.dna)); delete d.sex; delete d.hairName; delete d.eyeName; spec.dna = d; }
    if (p.hybrid) { spec.hybrid = true; spec.needsFlesh = !!p.hybrid.needsFlesh; }
    CAST_SPEC112[id] = spec; CAST_DATA112[p.id] = p; n++; }
  return n; }
const CAST_DATA112 = {};
/* Claude B's M0 data is read from the game folder when present (story/cast.json). Missing file = the built-in table above.
   Codex: add story/*.json to sw.js CORE in the same CACHE bump that ships them (a missing CORE file breaks install). */
const CASTLOAD112 = { tried: false, n: 0, error: null };
/* [MERGE v112 · sol] story/cast.json embedded at build time (merge112.py): no runtime fetch */ const CAST_JSON112 = {"version":1,"author":"Claude B","baseline":"v111.0 Direct Melee Playtest; main JS sha256 0a8269376daa98aead47a113fb325d7c70c30bff6cb6651b1df1799a24784590","statusLegend":{"canon":"Already in the game or earlier Jessie decisions","jessie-2026-11-23":"Decided by Jessie with Claude B on 23 Nov 2026","proposed":"Claude B proposal; Jessie has not approved"},"dnaNotes":"Field names match randomDNA() in hollow-hearth.js. hair.col indexes HAIR_COLS/HAIR_NAMES; eye indexes EYE_COLS/EYE_NAMES; skinRGB overrides skin for the island (as seedValeResidents63 already does). Unlisted face keys are fixed values derived from the stable id. out (clothing) is left to Sol and the island dress system; signatureItem and look describe intent. uid must be assigned once per world and kept; it is not part of the identity spec.","ages":"Elders per Jessie canon (Soren 86, Lina 81, Kellan 78, Willa 74; Sela would be 71). Runtime ORIGINAL_AGES103 and ELDER_AGES72 still say 70: A to update for the new story.","houses":{"house0":{"name":"The Hearth House","keeper":"orig.willa-reed","residents":["orig.willa-reed","orig.ivo-reed","orig.toma-fen","orig.nessa-clay"]},"house1":{"name":"The Potter’s House","keeper":"orig.lina-fen","residents":["orig.lina-fen","orig.amara-vale","orig.soren-moss","orig.dara-wren"]},"house2":{"name":"The Reed House","keeper":"orig.mira-vale","keeperStatus":"jessie-2026-11-23","residents":["orig.oren-clay","orig.mira-vale","orig.tobin-moss"],"hidden":["hidden.linnet"]},"house3":{"name":"The Weaver’s House","keeper":"orig.asha-wren","residents":["orig.asha-wren","orig.kellan-fen","orig.bram-vale"]}},"people":[{"id":"pc.founder","group":"protagonist","status":"jessie-2026-11-23","name":"Mateo Arnal","knownAs":"Don Álvaro de Lerma","addressedAs":["Álvaro","Steward","Don Álvaro"],"age":23,"sex":"m","origin":"Castile (proposed: Medina del Campo, a muleteer family)","role":"Founder and steward of Valle de la Ceniza under a stolen charter","backstory":[["canon","Robbed two of the king’s wagons with Gil and murdered everyone who saw it."],["canon","Took a dead man’s name from his coffin and carries that man’s charter, which calls Valle de la Ceniza abandoned."],["canon","Sails with seven shipmates and lands as steward, not lord."],["proposed","Son of a muleteer who hauled for the Crown’s wagon trains; Mateo knew the routes and the guards’ habits because he grew up walking beside them."],["proposed","Álvaro de Lerma was a minor hidalgo who died of fever on the way to the port; nobody on the ship except Gil knows the face that should go with the name."]],"secret":"His real name. Only Gil knows it. Exposure would hang him for the wagons and void the charter.","romance":["jessie-2026-11-23","The player decides. He can be with men or women. Settlers and Fray Tomás react; the island does not care."],"languages":{"castilian":"native","keilan":"none at start","latin":"can sign the charter name, cannot read Latin","marks":"none"},"kinAtStart":[],"kinNote":"Kin are made during play (marriage, children, adopted household). The successor list draws from those records.","look":["jessie-2026-11-23","23, olive skin, dark hair, blue eyes, and a goatee where a hidalgo is shaved. Young enough that settlers doubt the hidalgo name, old enough to carry it."],"voice":"Quick, plain, a little too charming; drops the Don when tired. Never says his own name.","dna":{"sex":"m","frame":0.88,"height":0.58,"fat":0.18,"fit":0.55,"shoulders":0.52,"chest":0.464,"hips":0.58,"legs":0.58,"headW":0.498,"headL":0.357,"forehead":0.485,"cheek":0.44,"eyeSize":0.55,"eyeGap":0.63,"eyeTilt":0.381,"eyeY":0.546,"browThick":0.55,"browY":0.526,"browTilt":0.429,"noseLen":0.34,"noseW":0.505,"noseTip":0.387,"lipFull":0.457,"mouthW":0.494,"mouthY":0.523,"jaw":0.52,"chin":0.48,"chinFwd":0.617,"earSize":0.528,"earPoint":0.475,"skinRGB":[0.62,0.45,0.32],"freckles":0,"blush":0.18,"eye":3,"hair":{"style":"short","col":1},"beard":"none","walk":"confident","hairName":"Dark brown","eyeName":"Blue"},"startingGear":["sword (existing item definition)","dagger (existing item definition)","the charter","stolen royal gold"]},{"id":"crew.gil","group":"crew","status":"canon","name":"Gil","age":36,"sex":"m","origin":"Castile; Mateo’s partner in the wagon robbery","role":"Woodcutter and fixer; sells logs, keeps his share in his head","wants":"His full share of the gold, and land of his own that no clerk can trace.","promiseFromMateo":["canon","Mateo still owes Gil his share."],"fear":"That Mateo grows into the dead man’s name and forgets who carried the other end of the chest.","prejudice72":55,"voice":"Low, amused, threatening only when he smiles. “Not so close. We are not friends here.”","look":["proposed","A big frame gone thin in the arms and legs, a hard belly from drink, a gaunt flushed face, broken nose, short beard going grey at the chin, axe hands."],"darkPath":{"role":"Knows Mateo’s true name. On Dark Path he is the first person Mateo must buy, silence or bury.","betrayal":null,"arc":["jessie-2026-11-23","Sells Mateo out if unpaid: if Mateo never pays Gil’s share or turns on him, Gil can expose the real name to the Crown, which threatens the charter. Any route."]},"dna":{"sex":"m","frame":0.88,"height":0.5,"fat":0.45,"fit":0.65,"shoulders":0.7,"chest":0.446,"hips":0.487,"legs":0.544,"headW":0.501,"headL":0.434,"forehead":0.381,"cheek":0.486,"eyeSize":0.449,"eyeGap":0.69,"eyeTilt":0.636,"eyeY":0.621,"browThick":0.441,"browY":0.313,"browTilt":0.609,"noseLen":0.684,"noseW":0.62,"noseTip":0.436,"lipFull":0.514,"mouthW":0.515,"mouthY":0.666,"jaw":0.64,"chin":0.383,"chinFwd":0.516,"earSize":0.405,"earPoint":0.642,"skinRGB":[0.66,0.49,0.36],"freckles":0,"blush":0.3,"eye":0,"hair":{"style":"crop","col":1},"beard":"short","walk":"swagger","hairName":"Dark brown","eyeName":"Brown","fatMap":[0.87759,0.87876,0.87524,0.87642,0.88228,0.88345,0.87993,0.8811,0.86821,0.86938],"musMap":[1.04632,1.04749,1.04398,1.04515,1.05101,1.05218,1.04867,1.04984,1.0557,1.05687],"build":{"far":1,"trunk":[[-0.22,0.94,0.843,0.827],[-0.05,0.973,1.0,0.852],[0.08,1.041,1.158,0.856],[0.2,1.151,1.478,0.914],[0.35,1.24,1.617,1.0],[0.5,1.203,1.439,1.0],[0.64,1.041,1.065,1.0],[0.78,0.988,0.845,1.0],[0.92,1.0,0.835,0.999]],"arm":[[0,0.97],[0.45,0.818],[1,1],[1.3,0.956],[1.9,1]],"leg":[[0,0.95],[0.25,0.843],[0.6,0.845],[1,1],[1.4,0.888],[1.8,1],[2.1,1]]},"bodyV":1,"body1":"island"},"knowsTrueName":true},{"id":"crew.fray-tomas","group":"crew","status":"canon","name":"Fray Tomás","age":45,"sex":"m","origin":"Castile; a Franciscan friar","role":"Chronicler and priest; writes the colony’s record in Castilian and Latin","wants":"A church on Valle de la Ceniza and souls to count for it; a record that will make him matter in Seville.","promiseFromMateo":["proposed","Mateo promised him the first stone building would be a chapel."],"fear":"That the island’s smoke rites are not idolatry and he will have to say so in writing.","prejudice72":62,"voice":"Gentle, exact, lethal on paper. “Let me set that down before we forget the kind version.”","look":["proposed","Tonsure, soft hands, ink on the right middle finger, a robe mended many times."],"darkPath":{"role":"The Church’s eye. Dark Path: he blesses taking the land if the chapel gets the best of it.","betrayal":null},"dna":{"sex":"m","frame":0.88,"height":0.45,"fat":0.55,"fit":0.25,"shoulders":0.497,"chest":0.416,"hips":0.466,"legs":0.502,"headW":0.6,"headL":0.409,"forehead":0.677,"cheek":0.627,"eyeSize":0.45,"eyeGap":0.664,"eyeTilt":0.593,"eyeY":0.378,"browThick":0.537,"browY":0.57,"browTilt":0.414,"noseLen":0.527,"noseW":0.541,"noseTip":0.323,"lipFull":0.4,"mouthW":0.422,"mouthY":0.659,"jaw":0.569,"chin":0.438,"chinFwd":0.644,"earSize":0.635,"earPoint":0.326,"skinRGB":[0.7,0.54,0.42],"freckles":0,"blush":0.35,"eye":1,"hair":{"style":"tonsure","col":2},"beard":"none","walk":"slow","hairName":"Brown","eyeName":"Hazel"}},{"id":"crew.battista","group":"crew","status":"canon","name":"Battista","age":42,"sex":"m","origin":"Genoa; a merchant sailor","role":"Shipping and trade; the man who makes ships come back","wants":"A trading monopoly on Valle de la Ceniza goods and a cut of every passage from the mainland.","promiseFromMateo":["proposed","Mateo promised Battista the sole right to ship the colony’s goods."],"fear":"An island that pays in bowls and goodwill instead of coin.","prejudice72":80,"voice":"Numbers before names. “Ships return for profit.”","look":["proposed","Sun-dark face, gold ring in one ear, a merchant’s good coat ruined by salt."],"darkPath":{"role":"Brings the regular ships and the slaver contact. Dark Path: the fastest population lever, at the highest moral price.","betrayal":null},"dna":{"sex":"m","frame":0.88,"height":0.55,"fat":0.4,"fit":0.45,"shoulders":0.475,"chest":0.427,"hips":0.408,"legs":0.55,"headW":0.628,"headL":0.389,"forehead":0.687,"cheek":0.322,"eyeSize":0.362,"eyeGap":0.433,"eyeTilt":0.4,"eyeY":0.505,"browThick":0.378,"browY":0.407,"browTilt":0.596,"noseLen":0.64,"noseW":0.509,"noseTip":0.419,"lipFull":0.368,"mouthW":0.552,"mouthY":0.676,"jaw":0.472,"chin":0.551,"chinFwd":0.648,"earSize":0.397,"earPoint":0.521,"skinRGB":[0.6,0.43,0.3],"freckles":0,"blush":0.2,"eye":0,"hair":{"style":"short","col":0},"beard":"mustache","walk":"confident","hairName":"Black","eyeName":"Brown"}},{"id":"crew.ines","group":"crew","status":"canon","name":"Inés","age":31,"sex":"f","origin":"Castile; a widow from Jerez (proposed)","role":"Builder of households; organises food, beds and the first fields","wants":"Land in her own name that she can keep, which the charter will not give a woman.","promiseFromMateo":["canon","“Land in a name I can keep.”"],"fear":"Being made a guest again, in anyone’s house.","prejudice72":45,"voice":"Direct and impatient. “I did not come here to be a guest.”","look":["proposed","Strong forearms, hair bound under a kerchief, a burn scar along one hand from a bakery oven."],"darkPath":{"role":"The settler most like the Originals’ keepers: a woman who wants a hearth. Dark Path: she wants the best house taken, not shared.","betrayal":null},"dna":{"sex":"f","frame":0.12,"height":0.48,"fat":0.35,"fit":0.55,"shoulders":0.426,"chest":0.581,"hips":0.481,"legs":0.467,"headW":0.352,"headL":0.418,"forehead":0.625,"cheek":0.371,"eyeSize":0.446,"eyeGap":0.444,"eyeTilt":0.493,"eyeY":0.604,"browThick":0.354,"browY":0.571,"browTilt":0.339,"noseLen":0.621,"noseW":0.413,"noseTip":0.502,"lipFull":0.669,"mouthW":0.537,"mouthY":0.435,"jaw":0.56,"chin":0.517,"chinFwd":0.574,"earSize":0.394,"earPoint":0.36,"skinRGB":[0.68,0.5,0.37],"freckles":0.2,"blush":0.4,"eye":1,"hair":{"style":"bun","col":2},"beard":"none","walk":"normal","hairName":"Brown","eyeName":"Hazel"}},{"id":"crew.arkaitz","group":"crew","status":"canon","name":"Arkaitz","age":35,"sex":"m","origin":"Biscay; a Basque soldier for hire","role":"Wall and watch; becomes captain of the mainland soldiers when they arrive","wants":"Pay that arrives, and men under him who do not die stupidly.","promiseFromMateo":["canon","“Pay me, I keep the wall.”"],"fear":"Fighting islanders who fight better than he does.","prejudice72":52,"voice":"Few words, Basque oaths under his breath. Respects Ivo’s staff more than he admits.","look":["proposed","Tall, rangy, clean shaven, long dark hair tied back, a soldier’s brigandine."],"darkPath":{"role":"Commands soldiers for Mateo. His questions about orders are the voice of the soldiers’ conscience or lack of it.","betrayal":null},"dna":{"sex":"m","frame":0.88,"height":0.7,"fat":0.2,"fit":0.7,"shoulders":0.62,"chest":0.528,"hips":0.401,"legs":0.416,"headW":0.594,"headL":0.62,"forehead":0.347,"cheek":0.672,"eyeSize":0.457,"eyeGap":0.402,"eyeTilt":0.316,"eyeY":0.606,"browThick":0.656,"browY":0.482,"browTilt":0.542,"noseLen":0.6,"noseW":0.531,"noseTip":0.655,"lipFull":0.691,"mouthW":0.627,"mouthY":0.689,"jaw":0.43,"chin":0.396,"chinFwd":0.367,"earSize":0.396,"earPoint":0.536,"skinRGB":[0.72,0.56,0.44],"freckles":0.15,"blush":0.3,"eye":4,"hair":{"style":"long","col":0},"beard":"none","walk":"normal","hairName":"Black","eyeName":"Grey"}},{"id":"crew.samuel","group":"crew","status":"canon","name":"Samuel","age":46,"sex":"m","origin":"Toledo; a converso physician whose family fled after the riots of 1449, when he was a child","role":"Physician; studies the sickness and hunts a cure","wants":"A cure, and a place where nobody asks what his grandfather prayed.","promiseFromMateo":["proposed","Mateo promised him a house of his own with a lock, and no questions."],"fear":"The Holy Office. Being named.","prejudice72":22,"voice":"Careful, dry, kind in a way he hides. “I can tend a wound. That is not the same as promising a cure.”","look":["proposed","Thin, stooped from reading, short grey-shot beard, ink and herb stains, spectacles he rarely admits to needing."],"darkPath":{"role":"C-5: names the cured only with high Original standing and his story chain finished.","betrayal":["jessie-2026-11-23","Dark Path: Mateo can denounce Samuel to the Church as a secret Jew to win Fray Tomás’s and the Crown’s favour. Jessie chose this as a crew betrayal on 23 Nov 2026."]},"dna":{"sex":"m","frame":0.88,"height":0.5,"fat":0.25,"fit":0.25,"shoulders":0.503,"chest":0.478,"hips":0.59,"legs":0.483,"headW":0.665,"headL":0.317,"forehead":0.695,"cheek":0.342,"eyeSize":0.42,"eyeGap":0.632,"eyeTilt":0.641,"eyeY":0.306,"browThick":0.637,"browY":0.57,"browTilt":0.314,"noseLen":0.62,"noseW":0.311,"noseTip":0.531,"lipFull":0.513,"mouthW":0.45,"mouthY":0.517,"jaw":0.659,"chin":0.423,"chinFwd":0.436,"earSize":0.478,"earPoint":0.652,"skinRGB":[0.66,0.5,0.38],"freckles":0,"blush":0.2,"eye":6,"hair":{"style":"short","col":9},"beard":"short","walk":"slow","hairName":"Grey","eyeName":"Dark"}},{"id":"crew.diego","group":"crew","status":"canon","name":"Diego","age":52,"sex":"m","origin":"Castile; the oldest of the crew","role":"Fisherman and boatman; knows the sea road to the island","wants":"To find his father, one of the six men abandoned on Valle de la Ceniza fifty years ago and the one still alive in hiding (Jessie, 23 Nov 2026).","promiseFromMateo":["proposed","Mateo promised him a boat and time to search the coves."],"fear":"Hearing a man speak Castilian in the trees, and that it might be his father’s voice in something that is no longer his father.","prejudice72":40,"voice":"Old-sailor plain speech. “If you hear a man speaking Castilian in the trees, you come and get me.”","look":["proposed","Weathered, white stubble, missing two fingers on the left hand, rope-burned palms."],"darkPath":{"father":"castilian.hidden-man","role":"Bridge to the abandoned-men canon. Dark Path: he resists the war on the Pale if his father might be among them.","betrayal":null},"dna":{"sex":"m","frame":0.88,"height":0.45,"fat":0.3,"fit":0.45,"shoulders":0.578,"chest":0.548,"hips":0.537,"legs":0.434,"headW":0.495,"headL":0.378,"forehead":0.303,"cheek":0.36,"eyeSize":0.544,"eyeGap":0.638,"eyeTilt":0.434,"eyeY":0.436,"browThick":0.7,"browY":0.332,"browTilt":0.61,"noseLen":0.392,"noseW":0.402,"noseTip":0.415,"lipFull":0.43,"mouthW":0.498,"mouthY":0.328,"jaw":0.539,"chin":0.567,"chinFwd":0.455,"earSize":0.509,"earPoint":0.455,"skinRGB":[0.63,0.46,0.33],"freckles":0.1,"blush":0.3,"eye":1,"hair":{"style":"crop","col":10},"beard":"stubble","walk":"slow","hairName":"White","eyeName":"Hazel"}},{"id":"orig.willa-reed","group":"original","status":"canon","name":"Willa Reed","age":74,"sex":"f","home":"house0 · The Hearth House","esen":{"word":"Vastarei","say":"vas.ta.REI","root":"from vasta, to keep"},"role":"keeper of the Hearth House","carries":"the Keeping: how the island holds its doors at night","signatureItem":"shawl pin","gestureStyle":"resolve","settlementView":{"stance":"compromise","text":"Newcomers can live beside the hearths if they keep the doors the island’s way. She will not be grateful for what was hers."},"goals":["Keep fifteen alive, now fourteen, and say it as fourteen without flinching.","Bury Sela properly before she dies herself."],"materialConcerns":["Lamp fuel for her door every night.","Her yard and the path to the well, which settlers already cut across."],"boundaries":["She never opens her door after dusk, for anyone.","Nobody counts her household on paper without asking."],"languages":{"keilan":"native","shore":"fluent","castilian":"some (from the abandoned men)","latin":45,"marks":70},"kin":[["dead.sela-reed","sister","dead (C-6); the knocker uses her voice"],["orig.ivo-reed","household","not blood (C-4)"]],"attitudeToCrew":{"crew.gil":"Looked at his purse longer than his face. Trusts him least.","crew.ines":"Recognises a keeper and resents her for it.","crew.samuel":"Listens when he admits what he does not know."},"memories":["Sela came back thin as a reed and ate like a child; Willa had already buried her scarf.","She told the neighbours it was Sela. She still tells them that."],"personalQuest":{"id":"q.willa.scarf","title":"The Scarf","summary":"The knocker at Willa’s door speaks as Sela. Help Willa dig up the scarf and finish the burial, or leave the ground closed and let her keep the lie that lets her sleep.","stages":["Hear the knocking with Willa (night, inside her house).","Find where the scarf is buried (ask Kellan, who now carves the fed stones).","Willa decides at the grave: dig, or walk away.","Outcome: dig = the knocker stops using Sela’s name and Willa grieves openly; leave it = the knocks continue and Willa trusts you with her silence."],"chapter":2},"landStake":"The Hearth House yard, the well path, and the door itself. Expansion that puts a settler house within sight of her door needs her agreement.","ifKiller":{"motive":"Harm to her household, a settler opening her door at night, or Sela’s grave disturbed without leave.","how":"At dawn, at her own threshold, with the hearth knife, in front of witnesses so it is a judgement and not a murder."},"voice":"Short, counted sentences. Asks what you brought before who you are.","look":["proposed","Small, straight-backed, white hair in a long braid pinned with the shawl pin, deep lines at the eyes, dark ochre shawl."],"dna":{"sex":"f","frame":0.12,"height":0.35,"fat":0.3,"fit":0.3,"shoulders":0.509,"chest":0.46,"hips":0.463,"legs":0.491,"headW":0.44,"headL":0.448,"forehead":0.348,"cheek":0.38,"eyeSize":0.58,"eyeGap":0.664,"eyeTilt":0.458,"eyeY":0.666,"browThick":0.4,"browY":0.534,"browTilt":0.328,"noseLen":0.484,"noseW":0.621,"noseTip":0.509,"lipFull":0.38,"mouthW":0.438,"mouthY":0.624,"jaw":0.685,"chin":0.373,"chinFwd":0.536,"earSize":0.377,"earPoint":0.589,"skinRGB":[0.38,0.23,0.14],"freckles":0,"blush":0.2,"eye":0,"hair":{"style":"braid","col":10},"beard":"none","walk":"normal","hairName":"White","eyeName":"Brown"}},{"id":"orig.ivo-reed","group":"original","status":"canon","name":"Ivo Reed","age":32,"sex":"m","home":"house0 · The Hearth House","esen":{"word":"Vaanel","say":"VAA.nel","root":"from vaana, speech"},"role":"watcher","carries":"the routes at night and who walks them","signatureItem":"door cord","gestureStyle":"resolve","settlementView":{"stance":"resistance","text":"Thinks every new house is a new door the Pale can knock on and a new pair of feet he cannot place."},"goals":["Know every step on the night routes again.","Teach fighting to whoever will stand with the hearths, island or not."],"materialConcerns":["Clear sight lines from the Hearth House to the treeline.","Staffs of seasoned wood."],"boundaries":["He will not teach a settler to fight against an Original.","He does not lie about what he saw on a route."],"languages":{"keilan":"native","shore":"fluent","castilian":"little","marks":"reads tallies"},"kin":[["orig.willa-reed","household","he calls her tamaru, elder"]],"attitudeToCrew":{"crew.arkaitz":"Respects him as a fighter, distrusts him as a man who is paid.","crew.diego":"Likes him. Diego listens to the trees too.","crew.gil":"Has heard Gil walk at night where he should not."},"memories":["He knew people by their footsteps. Since the sickness, some footsteps belong to people who are not people any more."],"personalQuest":{"id":"q.ivo.footsteps","title":"Footsteps","summary":"New feet walk the night routes: settlers, soldiers, someone off the count. Walk the routes with Ivo and decide who he is allowed to know about.","stages":["Night walk with Ivo; he names each set of tracks.","A settler’s boot print where no settler should be (crew member at the treeline).","Choose: tell Ivo who it is, cover for them, or set a joint watch with Arkaitz.","Outcome changes who Ivo trusts at night and whether the watch is shared."],"chapter":2},"landStake":"The night routes and the clear ground around them. A palisade or field that blocks a route needs his say.","ifKiller":{"motive":"Settler or soldier violence on a night route, or Mateo’s men striking an Original he trained.","how":"On a night route, with the staff, alone; he lets Mateo see him first."},"voice":"Spare and physical. Teaches by doing, says “again” more than anything else.","look":["proposed","Lean fighter’s build, close-cropped hair, a healed split lip, door cord wrapped around his left wrist."],"dna":{"sex":"m","frame":0.88,"height":0.6,"fat":0.15,"fit":0.75,"shoulders":0.6,"chest":0.48,"hips":0.587,"legs":0.582,"headW":0.321,"headL":0.406,"forehead":0.663,"cheek":0.672,"eyeSize":0.495,"eyeGap":0.523,"eyeTilt":0.442,"eyeY":0.454,"browThick":0.62,"browY":0.378,"browTilt":0.574,"noseLen":0.38,"noseW":0.414,"noseTip":0.496,"lipFull":0.523,"mouthW":0.581,"mouthY":0.429,"jaw":0.6,"chin":0.553,"chinFwd":0.446,"earSize":0.485,"earPoint":0.628,"skinRGB":[0.32,0.19,0.12],"freckles":0,"blush":0.15,"eye":6,"hair":{"style":"crop","col":0},"beard":"stubble","walk":"normal","hairName":"Black","eyeName":"Dark"}},{"id":"orig.toma-fen","group":"original","status":"canon","name":"Toma Fen","age":32,"sex":"m","home":"house0 · The Hearth House","esen":{"word":"Kumelan","say":"ku.ME.lan","root":"from kumo, bowl"},"role":"potter","carries":"the glazes and the kiln","signatureItem":"clay cuff","gestureStyle":"count","settlementView":{"stance":"blending","text":"Pots go wherever people eat. He would trade with the mainland tomorrow if it kept the kiln lit and nobody looked at him too closely."},"goals":["Keep the kiln burning and his father’s glaze alive.","Never be found out."],"materialConcerns":["Kiln fuel (heavy wood use, his main reason to bargain over trees).","The clay pit by the stream."],"boundaries":["He will not break a bowl that came back from the woods.","He will not eat at a table where someone watches what he eats."],"languages":{"keilan":"native","shore":"fluent","castilian":"trade words"},"kin":[["pale.toma-father","father","Pale; still leaves bowls with the glaze in the woods"]],"attitudeToCrew":{"crew.battista":"Wants Battista’s trade and fears his eyes.","crew.samuel":"Avoids him. Samuel is looking for exactly what Toma is."},"memories":["His father taught him the green-brown glaze mix and then stopped coming back to correct him."],"personalQuest":{"id":"q.toma.glaze","title":"His Father’s Glaze","summary":"Extends the existing walking-bowl scene. Toma is a hybrid who does not need flesh. Help him keep the kiln and his father’s glaze, while Samuel’s research and the settlers’ count close in.","stages":["The glaze bowl comes back again, with something in it.","Samuel asks Toma to let him examine his hands (cold, no flush).","Choose: shield Toma, let Samuel examine him privately, or let it be done in public.","Outcome: a trading kiln for the town, Samuel’s cure chain advanced, or Toma exposed as tolnuvetan."],"chapter":3},"landStake":"The clay pit and the wood he burns. Felling near the kiln draws him in; he bargains rather than refuses.","ifKiller":{"motive":"His secret exposed and his father hunted.","how":"He does not strike. He lets the Pale through the kiln yard on the night Mateo is there.","note":"Toma is a candidate for the Originals ending only through what he allows; see CAMPAIGN-500 for whether this counts as Pale or Originals."},"voice":"Warm, practical, deflects with work. Talks to his hands.","look":["proposed","Broad hands, clay under the nails, a clay cuff on the left wrist, short curly hair; slightly cool undertone, never flushes."],"dna":{"sex":"m","frame":0.88,"height":0.5,"fat":0.4,"fit":0.55,"shoulders":0.496,"chest":0.499,"hips":0.417,"legs":0.419,"headW":0.58,"headL":0.639,"forehead":0.672,"cheek":0.6,"eyeSize":0.363,"eyeGap":0.522,"eyeTilt":0.594,"eyeY":0.667,"browThick":0.387,"browY":0.481,"browTilt":0.332,"noseLen":0.675,"noseW":0.502,"noseTip":0.616,"lipFull":0.413,"mouthW":0.489,"mouthY":0.602,"jaw":0.56,"chin":0.455,"chinFwd":0.475,"earSize":0.326,"earPoint":0.436,"skinRGB":[0.44,0.29,0.2],"freckles":0,"blush":0,"eye":0,"hair":{"style":"curly","col":0},"beard":"short","walk":"normal","hairName":"Black","eyeName":"Brown"},"hybrid":{"status":"jessie-2026-11-23","needsFlesh":false,"tells":"Cold hands, never flushes, sleeps very little."}},{"id":"orig.nessa-clay","group":"original","status":"canon","name":"Nessa Clay","age":32,"sex":"f","home":"house0 · The Hearth House","esen":{"word":"Silonai","say":"si.lo.NAI","root":"from silo, to hear"},"role":"keeper of secrets; hide maker","carries":"which households still feed their own at the treeline","signatureItem":"blue knot","gestureStyle":"guarded","settlementView":{"stance":"resistance","text":"Settlers write things down. Things written down get people hunted. She trades in silence."},"goals":["Keep the feeding households safe from settlers and from each other.","Make good hide, and be paid for it in things that matter."],"materialConcerns":["Hides, salt, and the drying racks behind the Hearth House.","The treeline places where food is left."],"boundaries":["She never names a feeding household to a settler, unless you have earned it with her (existing standing 60).","She will not be touched without asking."],"languages":{"keilan":"native","shore":"fluent","castilian":"understands more than she shows"},"kin":[],"attitudeToCrew":{"crew.fray-tomas":"Hates his pen.","crew.ines":"Grudging respect; Inés pays on time.","crew.gil":"Has seen him sell things that were not his."},"memories":["She has left food at the treeline herself, for someone she will not name."],"personalQuest":{"id":"q.nessa.treeline","title":"The Treeline List","summary":"Settlers find a food offering at the treeline and want to know who left it. Protect the feeders, bargain with them, or hand over a name.","stages":["A settler household finds a bowl of food at the treeline and raises it.","Nessa asks you, quietly, what you will say.","Choose: protect (cost: settler suspicion), bargain (feeders move their place, cost: Pale hunger at the old place), or name someone.","Outcome: Nessa’s trust, the feeders’ safety, and the night pressure on the town all change."],"chapter":3},"landStake":"The treeline and the drying racks. Clearing the treeline for fields is the issue she will fight hardest.","ifKiller":{"motive":"A feeding household exposed or hunted because of Mateo.","how":"Poison in a gift of salt or hide-cured meat. Nobody sees it; she makes sure he knows."},"voice":"Quiet, careful, answers questions with questions. “I hear a great deal. That is not the same as telling you.”","look":["proposed","Sharp face, watchful eyes, hair in a single tight plait tied with the blue knot, hide apron, stained hands."],"dna":{"sex":"f","frame":0.12,"height":0.5,"fat":0.25,"fit":0.55,"shoulders":0.414,"chest":0.436,"hips":0.476,"legs":0.56,"headW":0.614,"headL":0.603,"forehead":0.404,"cheek":0.62,"eyeSize":0.682,"eyeGap":0.577,"eyeTilt":0.58,"eyeY":0.337,"browThick":0.559,"browY":0.63,"browTilt":0.334,"noseLen":0.462,"noseW":0.422,"noseTip":0.58,"lipFull":0.64,"mouthW":0.485,"mouthY":0.663,"jaw":0.603,"chin":0.56,"chinFwd":0.606,"earSize":0.433,"earPoint":0.325,"skinRGB":[0.36,0.22,0.14],"freckles":0,"blush":0.2,"eye":6,"hair":{"style":"braid","col":0},"beard":"none","walk":"normal","hairName":"Black","eyeName":"Dark"}},{"id":"orig.lina-fen","group":"original","status":"canon","name":"Lina Fen","age":81,"sex":"f","home":"house1 · The Potter’s House","esen":{"word":"Samelin","say":"sa.ME.lin","root":"from samel, herb smoke"},"role":"healer; keeper of the Potter’s House","carries":"the herb craft: sameli smoke, bloom cloth, sleeping herbs","signatureItem":"herb tie","gestureStyle":"care","settlementView":{"stance":"coexistence","text":"Sick people are sick people. She will treat a settler. She will not lie to one about what treatment can do."},"goals":["Pass the herb craft on before she dies. She has no apprentice.","Keep the bloom customs alive in the face of settlers calling them superstition."],"materialConcerns":["The herb slope above the Potter’s House.","Cloth for masks."],"boundaries":["She never promises a cure.","She will not treat anyone who mocks the bloom cloth until they wear it."],"languages":{"keilan":"native","shore":"fluent","castilian":"some","marks":80},"kin":[],"attitudeToCrew":{"crew.samuel":"A colleague and a rival. Respects his hands, distrusts his hope.","crew.fray-tomas":"Lets him pray over the sick if he wears the cloth."},"memories":["She kept people alive fifty years beside carriers with cloth, smoke and sleeping apart. Loneliness is a treatment."],"personalQuest":{"id":"q.lina.apprentice","title":"Smoke and Samuel","summary":"Lina needs an apprentice; Samuel wants her knowledge. Broker a shared care house, find her an island apprentice, or let Samuel take notes she does not consent to.","stages":["The first bloom season with settlers: Lina asks for cloth and sameli.","Samuel asks for her recipes.","Choose an apprentice: an Original, a settler, or nobody (Lina refuses).","Outcome: a care house, a lost craft (if she dies first), or a stolen one."],"chapter":2},"landStake":"The herb slope. A field or house on it destroys the herbs; she will give ground only for a care house.","ifKiller":{"motive":"A settler epidemic used as an excuse to burn island houses, or the herb slope destroyed.","how":"Sleeping herbs in a cup she hands him herself. He goes to sleep."},"voice":"Slow, clinical, unexpectedly funny. “Cloth. Smoke. Sleep apart.”","look":["proposed","Very small, stooped, cropped white hair, herb tie at her belt, eyes still sharp."],"dna":{"sex":"f","frame":0.12,"height":0.3,"fat":0.25,"fit":0.2,"shoulders":0.433,"chest":0.493,"hips":0.485,"legs":0.537,"headW":0.364,"headL":0.458,"forehead":0.654,"cheek":0.35,"eyeSize":0.45,"eyeGap":0.316,"eyeTilt":0.66,"eyeY":0.423,"browThick":0.384,"browY":0.339,"browTilt":0.568,"noseLen":0.637,"noseW":0.517,"noseTip":0.468,"lipFull":0.35,"mouthW":0.382,"mouthY":0.324,"jaw":0.681,"chin":0.588,"chinFwd":0.472,"earSize":0.592,"earPoint":0.33,"skinRGB":[0.48,0.31,0.2],"freckles":0,"blush":0.15,"eye":1,"hair":{"style":"bob","col":10},"beard":"none","walk":"normal","hairName":"White","eyeName":"Hazel"}},{"id":"orig.amara-vale","group":"original","status":"canon","name":"Amara Vale","age":32,"sex":"f","home":"house1 · The Potter’s House","esen":{"word":"Anaimo","say":"a.NAI.mo","root":"from anai, the shared table"},"role":"host","carries":"the table, the music, and the place kept for her mother","signatureItem":"hearth clasp","gestureStyle":"welcome","settlementView":{"stance":"coexistence","text":"Everyone eats at a table eventually. She would rather choose who sits where than be told."},"goals":["Keep the place at the table for her mother.","Feed her own hunger without becoming what she fears."],"materialConcerns":["Food for the shared table, every evening.","The commons ground where suppers are held."],"boundaries":["She will not let her mother be hunted.","She never eats in front of settlers."],"languages":{"keilan":"native","shore":"fluent","castilian":"some"},"kin":[["pale.elin-vale","mother","Pale; the place at the table is hers"]],"attitudeToCrew":{"crew.ines":"Allies over food. Friends, if Inés stops calling it charity.","crew.samuel":"Afraid of him.","crew.battista":"Uses his greed to get salt."},"memories":["“I have met hunger. I have also met my mother.”","Her mother kept a lamp burning for the sick before she was one of them."],"personalQuest":{"id":"q.amara.table","title":"The Place at the Table","summary":"Amara is a hybrid who needs human flesh. She takes it from the dead, with the grave keepers’ silence. When the settler graveyard fills, she needs a choice: help her get it safely, look away, or expose her.","stages":["A settler grave is found disturbed.","Amara tells you, at the table, what she is (only with trust).","Choose: bring her what she needs from the dead under island custom, keep her secret but do nothing, or expose her.","Outcome: Amara’s survival, settler panic, or a Pale ending debt (see CAMPAIGN-500)."],"chapter":3},"landStake":"The commons ground and the shared table. Building on it ends the suppers.","ifKiller":{"motive":"Her mother killed by settlers, or her own exposure.","how":"At her table. A supper where only Mateo’s bowl is different. The Red Supper reversed."},"voice":"Warm, generous, every line an invitation with a hook in it. “Bring something useful to the table.”","look":["proposed","Tall, full-figured, long hair loose with a hearth clasp, wide smile that stops short of the eyes; cool undertone, never flushes."],"dna":{"sex":"f","frame":0.12,"height":0.62,"fat":0.5,"fit":0.4,"shoulders":0.461,"chest":0.478,"hips":0.6,"legs":0.5,"headW":0.559,"headL":0.517,"forehead":0.54,"cheek":0.628,"eyeSize":0.534,"eyeGap":0.498,"eyeTilt":0.613,"eyeY":0.657,"browThick":0.635,"browY":0.402,"browTilt":0.661,"noseLen":0.55,"noseW":0.666,"noseTip":0.442,"lipFull":0.6,"mouthW":0.6,"mouthY":0.559,"jaw":0.481,"chin":0.588,"chinFwd":0.68,"earSize":0.642,"earPoint":0.466,"skinRGB":[0.42,0.28,0.19],"freckles":0,"blush":0,"eye":5,"hair":{"style":"long","col":0},"beard":"none","walk":"graceful","hairName":"Black","eyeName":"Amber"},"hybrid":{"status":"jessie-2026-11-23","needsFlesh":true,"tells":"Never flushes, eats little in company, very still when hungry."}},{"id":"orig.soren-moss","group":"original","status":"canon","name":"Soren Moss","age":86,"sex":"m","home":"house1 · The Potter’s House","esen":{"word":"Olvukos","say":"ol.VU.kos","root":"from olvun and kosu, woods and tree"},"role":"veesatan; pathfinder","carries":"the inland paths and the hollow where the Pale shelter","signatureItem":"bell rope","gestureStyle":"listen","settlementView":{"stance":"mediator","text":"Soren stands at the door between hearth and path. Settles quarrels between hearths over land, and now between hearths and newcomers."},"goals":["Settle land fairly enough that nobody has to die over it.","Carry the dead with the grave keepers until there is someone to take the bell rope."],"materialConcerns":["The inland paths and the springs.","The smoke rites, which need wood from the kesmun groves."],"boundaries":["Never shows the path to the hollow to anyone who would hunt there.","Takes no side in a quarrel before hearing both."],"languages":{"keilan":"native","shore":"fluent","castilian":"some","marks":50},"kin":[],"attitudeToCrew":{"crew.fray-tomas":"A fellow door-keeper. They could be friends if Tomás stopped writing “idolatry”.","crew.diego":"Knows something about the abandoned men that Diego wants."},"memories":["Remembers the island before contact. Remembers the six Castilian men arriving, and what each of them became."],"personalQuest":{"id":"q.soren.council","title":"The Door One’s Judgement","summary":"Soren is the council’s voice on land. Every expansion in First Light passes through a Soren hearing. His personal thread: who will carry the bell rope after him.","stages":["First land hearing (M1).","Soren walks you to the springs (existing standing 40 lesson).","Soren asks you to sit as a witness at a quarrel between two Original hearths.","Choose a successor for the bell rope or leave it unchosen."],"chapter":1},"landStake":"Speaks for the council on every expansion. Has no hearth land of his own.","ifKiller":{"motive":"A false judgement forced on the council, or the hollow hunted.","how":"He walks Mateo inland on a path that does not come back, and comes back alone.","note":"Closest Original to a Pale ending; the selector must attribute it to Soren, not to the Pale."},"voice":"Formal, slow, every sentence weighed. Uses kin words, never names.","look":["proposed","Tall even stooped, long white hair, deeply lined face, a bell rope over one shoulder, veesatan dress (between keeper and walker)."],"dna":{"sex":"m","frame":0.88,"height":0.62,"fat":0.2,"fit":0.25,"shoulders":0.409,"chest":0.524,"hips":0.413,"legs":0.508,"headW":0.598,"headL":0.64,"forehead":0.519,"cheek":0.34,"eyeSize":0.35,"eyeGap":0.302,"eyeTilt":0.696,"eyeY":0.342,"browThick":0.577,"browY":0.401,"browTilt":0.596,"noseLen":0.6,"noseW":0.344,"noseTip":0.492,"lipFull":0.37,"mouthW":0.583,"mouthY":0.486,"jaw":0.431,"chin":0.327,"chinFwd":0.616,"earSize":0.662,"earPoint":0.612,"skinRGB":[0.43,0.27,0.17],"freckles":0,"blush":0.1,"eye":4,"hair":{"style":"long","col":10},"beard":"full","walk":"slow","hairName":"White","eyeName":"Grey"},"narrationPronoun":["jessie-2026-11-23","they (Keilan has no gendered pronoun; Soren is veesatan). Body rig male as in the current game."],"veesatan":true},{"id":"orig.dara-wren","group":"original","status":"canon","name":"Dara Wren","age":32,"sex":"f","home":"house1 · The Potter’s House","esen":{"word":"Thelasi","say":"the.LA.si","root":"from theke, to see"},"role":"witness","carries":"the true ferry ledger","signatureItem":"ferry knot","gestureStyle":"recall","settlementView":{"stance":"resistance","text":"They wrote abandoned after they threw her brother in the water. She wants the true account written before she trusts anything else written."},"goals":["Get the true account of the ferry written down by the same kind of hand that wrote the lie.","Live with Asha under one roof again."],"materialConcerns":["The old ferry landing and the boats."],"boundaries":["She will not agree to anything said without evidence (she speaks with the -tha ending only for what she saw).","She will not hear Oswin called a monster."],"languages":{"keilan":"native","shore":"fluent","castilian":"some"},"kin":[["pale.oswin-reed","brother","Pale; the ferryman"],["orig.asha-wren","partner (kaimon)","jessie-2026-11-23"]],"attitudeToCrew":{"crew.fray-tomas":"Needs his pen and hates needing it.","crew.diego":"Shares his fear of voices in the trees."},"memories":["Oswin came back alone and tied up the ferry. The ledger says nobody came back."],"personalQuest":{"id":"q.dara.ledger","title":"The True Ledger","summary":"Get Fray Tomás to record the true ferry account in the colony chronicle, against what the mainland would prefer.","stages":["Dara tells you what she saw (trust needed).","Oren tells it differently (“we carried an empty coat”).","Persuade Fray Tomás to write both accounts, or only one, or neither.","Outcome: Dara’s trust; Tomás’s standing with the Church; Oren and Dara reconciled or split."],"chapter":2},"landStake":"The old ferry landing. A settler wharf there needs her agreement and Oren’s.","ifKiller":{"motive":"Oswin hunted, or the ferry lie repeated in the colony’s record.","how":"She drowns him at the landing, as they drowned her brother."},"voice":"Precise, testifying. Says how she knows everything she says.","look":["proposed","Wiry, short hair, sea-roughened skin, ferry knot at her throat, always looking at the water."],"dna":{"sex":"f","frame":0.12,"height":0.5,"fat":0.2,"fit":0.55,"shoulders":0.437,"chest":0.502,"hips":0.576,"legs":0.509,"headW":0.684,"headL":0.54,"forehead":0.427,"cheek":0.677,"eyeSize":0.58,"eyeGap":0.529,"eyeTilt":0.498,"eyeY":0.682,"browThick":0.487,"browY":0.58,"browTilt":0.381,"noseLen":0.665,"noseW":0.539,"noseTip":0.491,"lipFull":0.609,"mouthW":0.344,"mouthY":0.3,"jaw":0.591,"chin":0.334,"chinFwd":0.502,"earSize":0.534,"earPoint":0.41,"skinRGB":[0.35,0.21,0.13],"freckles":0,"blush":0.2,"eye":6,"hair":{"style":"bob","col":0},"beard":"none","walk":"normal","hairName":"Black","eyeName":"Dark"}},{"id":"orig.oren-clay","group":"original","status":"canon","name":"Oren Clay","age":32,"sex":"m","home":"house2 · The Reed House","esen":{"word":"Hokalen","say":"ho.KA.len","root":"from hoka, to carry"},"role":"carrier and herder","carries":"what was really inside the coat at the church","signatureItem":"mended coat","gestureStyle":"guarded","settlementView":{"stance":"compromise","text":"The goats need grass and the settlers need meat. He would sell them meat to keep the grass."},"goals":["Keep the herd alive on enough grazing.","Never have to say aloud what the coat held."],"materialConcerns":["Grazing on the upper slopes, the goat pen at the Reed House."],"boundaries":["He will not carry a body for a settler.","He will not contradict Dara in public."],"languages":{"keilan":"native","shore":"fluent","castilian":"little"},"kin":[["pale.oswin-reed","loved him","canon: Oren Clay loved Oswin"]],"attitudeToCrew":{"crew.diego":"Gets on well; both work with animals or boats and say little.","crew.ines":"Sells her milk; she bargains hard."},"memories":["He helped Dara carry Oswin home. He says they carried an empty coat. The weight shifted when they reached the church."],"personalQuest":{"id":"q.oren.coat","title":"What Was in the Coat","summary":"Oren carried something in Oswin’s coat into the church. Find out what, and whether Oswin is still somewhere close.","stages":["Settlers want the upper grazing for wheat; Oren bargains.","Oren takes you to the church at night.","The coat is still there.","Choose what to tell Dara."],"chapter":3},"landStake":"The upper slopes. Fields there need his agreement and the Reed House keeper’s (Mira).","ifKiller":{"motive":"The herd seized, or Oswin hunted.","how":"Not with his own hands. He leads Mateo to Dara and stands aside.","note":"Usually an accomplice, rarely the killer."},"voice":"Few words, kind, evasive about the past. Carries things for people without asking.","look":["proposed","Big, soft-spoken, heavy shoulders, beard, the mended coat always on."],"dna":{"sex":"m","frame":0.88,"height":0.64,"fat":0.45,"fit":0.55,"shoulders":0.7,"chest":0.543,"hips":0.494,"legs":0.58,"headW":0.6,"headL":0.332,"forehead":0.606,"cheek":0.457,"eyeSize":0.384,"eyeGap":0.656,"eyeTilt":0.398,"eyeY":0.423,"browThick":0.624,"browY":0.558,"browTilt":0.511,"noseLen":0.387,"noseW":0.634,"noseTip":0.538,"lipFull":0.534,"mouthW":0.306,"mouthY":0.65,"jaw":0.62,"chin":0.545,"chinFwd":0.536,"earSize":0.583,"earPoint":0.418,"skinRGB":[0.35,0.27,0.2],"freckles":0,"blush":0.2,"eye":0,"hair":{"style":"short","col":1},"beard":"full","walk":"slow","hairName":"Dark brown","eyeName":"Brown"}},{"id":"orig.mira-vale","group":"original","status":"canon","name":"Mira Vale","age":50,"sex":"f","home":"house2 · The Reed House","esen":{"word":"Ralena","say":"ra.LE.na","root":"from the v70 prototype draft"},"role":"keeper of names; now keeper of the Reed House","carries":"the household records and the true names","signatureItem":"ink sash clasp","gestureStyle":"resolve","settlementView":{"stance":"blending","text":"Raised between the island and her Castilian father’s ideas. Thinks the only way through is to write the island into the colony’s papers before someone writes it out."},"goals":["Keep the Reed House Sela left her.","Be trusted by the island she was raised in, and by the colony she can read."],"materialConcerns":["The rush beds by the stream.","Paper and ink, which only the settlers have."],"boundaries":["She never writes a true name on paper.","She will not translate a lie without saying it is one."],"languages":{"keilan":"native","castilian":"fluent (learned from her father)","latin":80,"write":70,"marks":"reads"},"kin":[["dead.sela-reed","taught her rush work; she inherited Sela’s hearth","jessie-2026-11-23"],["castilian.vale-father","father","one of the six abandoned men (proposed)"]],"attitudeToCrew":{"crew.fray-tomas":"The only other person who writes. Allies, competitors.","crew.samuel":"Reads Latin with him at night; the island notices."},"memories":["“A name written down can protect somebody. It can also tell the wrong man where to find them.”"],"personalQuest":{"id":"q.mira.names","title":"Names on Paper","summary":"The colony needs a census and a land register. Mira can write it. Decide what goes on paper: settler names for the Originals, true names, or nothing.","stages":["Mira offers to be the colony’s clerk.","Fray Tomás wants baptismal names in the register.","Choose the register’s rule.","Outcome: Originals protected or exposed by paper; Mira trusted by one side and not the other."],"chapter":2},"landStake":"Keeper of the Reed House now: rush beds and the Reed House ground. Her agreement is needed for expansion near the Reed House (C-6 handover).","ifKiller":{"motive":"The register used to seize land or hunt the uncounted.","how":"She writes him out: a forged mainland order that brings soldiers to arrest Álvaro de Lerma, who never existed.","note":"Kills him through the colony’s own law. Still an Originals ending."},"voice":"Exact, bilingual, switches language mid-sentence when angry.","look":["jessie-2026-12-24","Old, tall, white hair slicked back into one long braid with a woven band, ink sash clasp, Castilian-cut sleeves on island dress."],"dna":{"sex":"f","frame":0.12,"height":0.6,"fat":0.35,"fit":0.35,"shoulders":0.552,"chest":0.586,"hips":0.479,"legs":0.517,"headW":0.676,"headL":0.58,"forehead":0.306,"cheek":0.409,"eyeSize":0.678,"eyeGap":0.594,"eyeTilt":0.613,"eyeY":0.676,"browThick":0.332,"browY":0.412,"browTilt":0.469,"noseLen":0.58,"noseW":0.616,"noseTip":0.329,"lipFull":0.345,"mouthW":0.342,"mouthY":0.446,"jaw":0.385,"chin":0.691,"chinFwd":0.544,"earSize":0.357,"earPoint":0.526,"skinRGB":[0.52,0.36,0.25],"freckles":0.1,"blush":0.2,"eye":1,"hair":{"style":"bun","col":10},"beard":"none","walk":"confident","hairName":"White","eyeName":"Hazel"},"inheritedFrom":{"id":"dead.sela-reed","what":["keeper of the Reed House","rush weaving"],"status":"jessie-2026-11-23"}},{"id":"orig.tobin-moss","group":"original","status":"canon","name":"Tobin Moss","age":32,"sex":"m","home":"house2 · The Reed House","esen":{"word":"Humelis","say":"hu.ME.lis","root":"from humei, night"},"role":"roofer","carries":"the high work and the roofs","signatureItem":"woven cord","gestureStyle":"restless","settlementView":{"stance":"blending","text":"Roofs are roofs. He will roof a settler house for pay and teach the island way while he does it."},"goals":["Keep Linnet hidden and alive.","Build the best roofs on the island, for anyone."],"materialConcerns":["Roofing rush and stone from the old quarry."],"boundaries":["Nobody goes into the Reed House roof.","He never works on a roof at night."],"languages":{"keilan":"native","shore":"fluent","castilian":"builder’s words"},"kin":[["hidden.linnet","half-sister","hidden in the Reed House roof space"],["pale.wenna-moss","mother","Pale"]],"attitudeToCrew":{"crew.ines":"Works with her; they build well together.","crew.gil":"Gil cuts the timber; Tobin trusts the wood, not the man."},"memories":["“There is no loft. Tell the pacing.”"],"personalQuest":{"id":"q.tobin.loft","title":"There Is No Loft","summary":"Something paces above the Reed House ceiling. Tobin says there is no loft. Find Linnet, and decide what the colony learns.","stages":["Hear the pacing while visiting the Reed House.","Tobin lies; Kellan’s count has twelve marks and thirteen bowls.","Meet Linnet (night, trust needed).","Choose: keep her off the count, bring her onto it as a resident, or expose her."],"chapter":2},"landStake":"The quarry and the roofing rush. Easy to bargain with; expansion near the Reed House is Mira’s call.","ifKiller":{"motive":"Linnet exposed or harmed.","how":"A roof beam that gives way under Mateo during a raising."},"voice":"Fast, jokey, changes the subject upward. Never finishes a sentence about the loft.","look":["proposed","Wiry, long arms, short tousled hair, rope-callused hands, woven cord around his waist."],"dna":{"sex":"m","frame":0.88,"height":0.55,"fat":0.15,"fit":0.6,"shoulders":0.423,"chest":0.587,"hips":0.412,"legs":0.6,"headW":0.336,"headL":0.491,"forehead":0.304,"cheek":0.695,"eyeSize":0.436,"eyeGap":0.58,"eyeTilt":0.613,"eyeY":0.387,"browThick":0.349,"browY":0.526,"browTilt":0.664,"noseLen":0.569,"noseW":0.509,"noseTip":0.391,"lipFull":0.518,"mouthW":0.58,"mouthY":0.5,"jaw":0.663,"chin":0.529,"chinFwd":0.451,"earSize":0.488,"earPoint":0.474,"skinRGB":[0.5,0.32,0.2],"freckles":0.1,"blush":0.25,"eye":1,"hair":{"style":"short","col":1},"beard":"stubble","walk":"perky","hairName":"Dark brown","eyeName":"Hazel"}},{"id":"orig.asha-wren","group":"original","status":"canon","name":"Asha Wren","age":32,"sex":"f","home":"house3 · The Weaver’s House","esen":{"word":"Laumeni","say":"lau.ME.ni","root":"from laume, song"},"role":"singer; keeper of the Weaver’s House","carries":"the songs, and which line must never be finished","signatureItem":"collar stitches","gestureStyle":"listen","settlementView":{"stance":"resistance","text":"Culture is what survives conquest. She will teach the songs to whoever will keep them, and never the last line."},"goals":["Keep the songs alive, including in settlers’ mouths if that is what it takes.","Bring Dara home to the Weaver’s House."],"materialConcerns":["The barley terraces below the Weaver’s House.","The quern."],"boundaries":["She never teaches the last line.","She keeps her hearth with a woman; any settler who calls it sin is not welcome inside."],"languages":{"keilan":"native","shore":"fluent","castilian":"a few words"},"kin":[["orig.dara-wren","partner (kaimon)","jessie-2026-11-23"]],"attitudeToCrew":{"crew.fray-tomas":"Hostile; he calls her hearth sin.","crew.ines":"Respect between keepers.","crew.arkaitz":"He sings Basque songs at night; she listens."},"memories":["“If the woods sing back, stop.” The last line calls the dead home."],"personalQuest":{"id":"q.asha.lastline","title":"The Last Line","summary":"Settler children are learning Asha’s songs from the island children. Someone is going to finish the line.","stages":["Hear a settler singing an island song wrong.","Asha asks you to stop it, or to help her teach it properly.","A night when the woods sing back.","Outcome: the song survives in the colony, is banned, or the line is finished and a Pale comes home."],"chapter":3},"landStake":"The barley terraces. Fields that take terrace water need her agreement.","ifKiller":{"motive":"Dara harmed, or the songs banned by Mateo’s law.","how":"She sings the last line under his window.","note":"Ambiguous: a Pale arrives because of her. The selector should attribute it to Asha (Originals ending) only if she chose it."},"voice":"Musical, ironic, speaks in half-sung phrases when happy.","look":["proposed","Medium height, strong singer’s chest, hair in two braids, collar stitches embroidered in a pattern only she wears."],"dna":{"sex":"f","frame":0.12,"height":0.5,"fat":0.35,"fit":0.45,"shoulders":0.565,"chest":0.58,"hips":0.575,"legs":0.539,"headW":0.523,"headL":0.626,"forehead":0.478,"cheek":0.375,"eyeSize":0.56,"eyeGap":0.686,"eyeTilt":0.48,"eyeY":0.35,"browThick":0.53,"browY":0.49,"browTilt":0.613,"noseLen":0.348,"noseW":0.527,"noseTip":0.431,"lipFull":0.687,"mouthW":0.6,"mouthY":0.591,"jaw":0.466,"chin":0.682,"chinFwd":0.617,"earSize":0.641,"earPoint":0.559,"skinRGB":[0.39,0.25,0.16],"freckles":0,"blush":0.25,"eye":0,"hair":{"style":"braid","col":0},"beard":"none","walk":"graceful","hairName":"Black","eyeName":"Brown"}},{"id":"orig.kellan-fen","group":"original","status":"canon","name":"Kellan Fen","age":78,"sex":"m","home":"house3 · The Weaver’s House","esen":{"word":"Lakemon","say":"la.KE.mon","root":"from lake, count"},"role":"counter; now carver of the fed stones","carries":"the isolation accounts, what the thirteenth bed means, and how the fed stones are carved","signatureItem":"tally cord","gestureStyle":"count","settlementView":{"stance":"compromise","text":"Counts are power. He keeps two: the true one, and the one he shows."},"goals":["Keep Linnet off every count.","Carve the fed stones as Sela taught him and teach the next carver."],"materialConcerns":["Wood for tallies; stone for the graveyard."],"boundaries":["He never writes the thirteenth.","He will not carve a fed stone for someone still living."],"languages":{"keilan":"native","castilian":"some","latin":20,"marks":75,"writeMarks":60},"kin":[["hidden.linnet","fed and hid her since birth","not kin by blood"]],"attitudeToCrew":{"crew.fray-tomas":"Watches him count souls and finds it funny.","crew.samuel":"Shares counting with him: the sick, the dead, the returned."},"memories":["“Twelve beds. They asked for thirteen bowls.”","Sela taught him the fed stones before she died."],"personalQuest":{"id":"q.kellan.thirteen","title":"Thirteen Bowls","summary":"The colony’s first census reaches the island houses. Kellan needs you to keep a person off it, and to keep that promise as the town grows to hundreds.","stages":["Existing count scene (piece02).","The first colony census.","The 100th resident: someone asks why the island count never changes.","Choose: keep the lie, bring Linnet in openly, or let her be found."],"chapter":2},"landStake":"No land of his own; his concern is the census, and the graveyard stones.","ifKiller":{"motive":"Linnet found and harmed; the true count used to hunt.","how":"He removes Mateo from the count: a tally of one, carved on a fed stone. Then lets the night take him.","note":"Effectively a Pale death arranged by Kellan; attribute to Kellan."},"voice":"Dry, exact, numbers in every sentence. “Do not congratulate yourself. Just bring bread.”","look":["proposed","Old, thin, bald with a white fringe, tally cord at his belt, carving dust on his sleeves."],"dna":{"sex":"m","frame":0.88,"height":0.5,"fat":0.2,"fit":0.25,"shoulders":0.452,"chest":0.46,"hips":0.478,"legs":0.55,"headW":0.45,"headL":0.527,"forehead":0.396,"cheek":0.54,"eyeSize":0.327,"eyeGap":0.687,"eyeTilt":0.303,"eyeY":0.67,"browThick":0.65,"browY":0.642,"browTilt":0.638,"noseLen":0.6,"noseW":0.529,"noseTip":0.565,"lipFull":0.342,"mouthW":0.524,"mouthY":0.322,"jaw":0.315,"chin":0.68,"chinFwd":0.481,"earSize":0.506,"earPoint":0.518,"skinRGB":[0.5,0.43,0.29],"freckles":0.1,"blush":0.15,"eye":1,"hair":{"style":"bald","col":10},"beard":"short","walk":"slow","hairName":"White","eyeName":"Hazel"},"inheritedFrom":{"id":"dead.sela-reed","what":["carving the fed stones"],"status":"jessie-2026-11-23"}},{"id":"orig.bram-vale","group":"original","status":"canon","name":"Bram Vale","age":50,"sex":"m","home":"house3 · The Weaver’s House","esen":{"word":"Hovenas","say":"ho.VE.nas","root":"toward the sea"},"role":"roadman","carries":"the horses and the way across the island","signatureItem":"travelling strap clasp","gestureStyle":"resolve","settlementView":{"stance":"ambivalent","text":"Raised between the island and his Castilian father. He has always wanted to leave. The ships are the first way out in fifty years."},"goals":["Leave the island, or find a reason not to.","Love someone openly."],"materialConcerns":["The horses, the paddock, and the road."],"boundaries":["He will not ride a horse into a kesmun grove.","He will not pretend to be someone else’s husband again."],"languages":{"keilan":"native","castilian":"fluent","shore":"fluent"},"kin":[["castilian.vale-father-b","father","one of the six abandoned men (proposed)"]],"attitudeToCrew":{"crew.battista":"Battista is his ticket off the island.","crew.arkaitz":"Drawn to him (proposed romance thread; Bram is gay, canon)."},"memories":["He tried to leave. The path brought him back to his own well."],"personalQuest":{"id":"q.bram.road","title":"The Road Out","summary":"Bram can leave on Battista’s ship, build the road that makes the island one place, or stay for someone.","stages":["Bram offers to build the road between the vale and the landing.","Battista offers him passage.","Bram asks you what there is to stay for.","Outcome: Bram leaves (resident lost, horses untended), stays as roadmaster, or stays for a partner."],"chapter":3},"landStake":"The road and the paddock. Roads through hearth land need the hearth’s agreement; Bram brokers it.","ifKiller":{"motive":"His leaving made impossible, or a partner harmed.","how":"An accident on the road: a horse spooked on the cliff path."},"voice":"Bilingual, wry, tired. Switches to Castilian to say the dangerous things.","look":["proposed","Weathered, grey at the temples, Castilian riding boots, travelling strap clasp, a rider’s posture."],"dna":{"sex":"m","frame":0.88,"height":0.6,"fat":0.3,"fit":0.55,"shoulders":0.548,"chest":0.409,"hips":0.526,"legs":0.552,"headW":0.342,"headL":0.496,"forehead":0.527,"cheek":0.338,"eyeSize":0.594,"eyeGap":0.453,"eyeTilt":0.463,"eyeY":0.432,"browThick":0.371,"browY":0.68,"browTilt":0.391,"noseLen":0.55,"noseW":0.696,"noseTip":0.638,"lipFull":0.402,"mouthW":0.651,"mouthY":0.551,"jaw":0.58,"chin":0.614,"chinFwd":0.565,"earSize":0.659,"earPoint":0.544,"skinRGB":[0.55,0.39,0.27],"freckles":0.1,"blush":0.2,"eye":2,"hair":{"style":"short","col":9},"beard":"short","walk":"confident","hairName":"Grey","eyeName":"Green"}},{"id":"dead.sela-reed","group":"dead","status":"canon","name":"Sela Reed","age":71,"ageNote":"age she would be now (Jessie canon list)","esen":{"word":"Tesenai","say":"te.se.NAI","root":"from tesen, stone"},"canon":"C-6 (15 Nov 2026): dead. The feral Pale who ate her remains sometimes believe they are her. The knocker at Willa’s door speaks as Sela.","rolesHandedOn":["jessie-2026-11-23","Mira Vale keeps the Reed House and the rush work; Kellan Fen carves the fed stones (Sela taught him)."],"runtimeNote":"CANON-010: the runtime still spawns a living Sela (seedValeResidents63, HOMES81, KEEPERS80, FIFTEEN72, MAKERS83, dialogue tables). New-story cast must not include her as living. Old saves: see HANDOFF."},{"id":"pale.oswin-reed","group":"pale","status":"canon","name":"Oswin Reed","relation":"Dara’s brother; Oren loved him","note":"Ferryman. Grave says 47. Brought the last ferry home; the ledger says it came back empty. Thrown in the water. True name Orivel.","census":"never counted (Jessie 23 Nov 2026)"},{"id":"pale.elin-vale","group":"pale","status":"jessie-2026-11-23","name":"Elin Vale","relation":"Amara’s mother","note":"Healer who kept a lamp for the sick; someone scratched the date from her stone. Turned, and bore Amara while Pale, which is why Amara is hybrid.","census":"never counted (Jessie 23 Nov 2026)"},{"id":"pale.toma-father","group":"pale","status":"jessie-2026-11-23","name":"Corran Fen","relation":"Toma’s father","note":"Potter. Leaves bowls with his green-brown glaze in the woods. Name approved by Jessie 23 Nov 2026.","census":"never counted (Jessie 23 Nov 2026)"},{"id":"pale.wenna-moss","group":"pale","status":"jessie-2026-11-23","name":"Wenna Moss","relation":"Tobin’s mother, Linnet’s mother (Jessie 23 Nov 2026)","note":"Came to the isolation house carrying Linnet; Kellan’s accounts record twelve beds and thirteen bowls.","census":"never counted (Jessie 23 Nov 2026)"},{"id":"hidden.linnet","group":"hidden","status":"jessie-2026-11-23","identityStatus":["jessie-2026-11-23","The thirteenth is an adult hybrid who does not need flesh, hidden off the count."],"name":"Linnet","age":27,"sex":"f","note":"Born at the isolation house to a mother already Pale (Wenna Moss). Kellan fed her off the count; Tobin hid her in the Reed House roof space. Has never been inside a settler’s sight. Speaks only Keilan and a little shore talk.","census":"Counts once she is a known resident; while hidden she is alive but off the paper. Bringing her onto the count is a story choice (q.kellan.thirteen).","dna":{"sex":"f","frame":0.12,"height":0.45,"fat":0.15,"fit":0.3,"shoulders":0.521,"chest":0.408,"hips":0.533,"legs":0.486,"headW":0.485,"headL":0.624,"forehead":0.458,"cheek":0.335,"eyeSize":0.62,"eyeGap":0.547,"eyeTilt":0.527,"eyeY":0.684,"browThick":0.584,"browY":0.351,"browTilt":0.317,"noseLen":0.637,"noseW":0.594,"noseTip":0.634,"lipFull":0.508,"mouthW":0.572,"mouthY":0.381,"jaw":0.432,"chin":0.446,"chinFwd":0.371,"earSize":0.523,"earPoint":0.473,"skinRGB":[0.46,0.33,0.24],"freckles":0,"blush":0,"eye":4,"hair":{"style":"long","col":1},"beard":"none","walk":"graceful","hairName":"Dark brown","eyeName":"Grey"},"hybrid":{"needsFlesh":false,"tells":"Grey eyes unusual on the island, never flushes, moves without sound."}},{"id":"castilian.vale-father","group":"abandoned-men","status":"proposed","name":"Mira’s father","note":"One of the six abandoned men (proposed)."},{"id":"castilian.vale-father-b","group":"abandoned-men","status":"proposed","name":"Bram’s father","note":"One of the six abandoned men (proposed)."},{"id":"castilian.hidden-man","group":"abandoned-men","status":"jessie-2026-11-23","name":"The man in hiding","note":"Canon: one of the six is still alive in hiding. Jessie 23 Nov 2026: he is Diego’s father."}]};
function loadCastData112() { if (CASTLOAD112.tried) return; CASTLOAD112.tried = true; try { const j = CAST_JSON112; if (j) CASTLOAD112.n = applyCastData112(JSON.parse(JSON.stringify(j))); } catch (e) { CASTLOAD112.error = String(e && e.message || e); } }
loadCastData112();
const BETRAYALS112 = { 'samuel-church': { crew: 'Samuel', text: 'Denounce Samuel to the Church as a secret Jew' } };
function city112() { return CITY112.eng && !demo94IsSandbox() && campaignOn70() ? CITY112.eng : null; }
function city112CanEnslave() { const C = city112(); return !C || C.canEnslave(); }
function pid112(e) { if (!e) return null; if (e === P || e === 'player') return 'uid:' + playerDNA().uid; const u = uid68(e); return u != null ? 'uid:' + u : null; }
function byPid112(id) { if (!id) return null; if (id === pid112(P)) return P; const u = String(id).replace(/^uid:/, ''); return villagers().find(o => String(uid68(o)) === u) || null; }
function save112(why) { if (!running || demo94IsSandbox()) return false; let ok = false; try { ok = writeSave(JSON.stringify(worldSnapshot63())) !== false; } catch (_) { ok = false; } if (!ok) { toast('save112', 'Could not save ' + why + ': this device’s storage is full. Free a world slot, then save.', 7000); logErr?.('save failed: ' + why, 'city112'); emit112('saveFailed', { why }); } return ok; }
function emit112(name, ev) { try { HH.run('city:' + name, Object.assign({ world: CITY112.world, generation: CITY112.generation, day: dayCount, hour: gameHour() }, ev || {})); } catch (err) { logErr?.(err && err.message, 'city112:' + name); } }
function cityWorld112(data) {
  const world = data?.world || ('ashvale-' + curSlot + '-' + SEED + '-' + Date.now().toString(36));
  let C = window.HollowCity112.create(world);
  if (data) { try { C.load(data); } catch (err) { logErr?.(err && err.message, 'city112:load'); C = window.HollowCity112.create(world); } }
  CITY112.eng = C; CITY112.world = world; return C;
}
function seeded112(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* the same person every run: randomDNA under a PRNG seeded by the cast ID; the world person ID (uid) is kept */
function castDNA112(castId, sex, old) {
  const keep = Math.random; let d; Math.random = seeded112('hollow-hearth-cast-v1:' + castId);
  try { d = randomDNA(sex); } finally { Math.random = keep; }
  if (old && old.uid != null) d.uid = old.uid; d._v = ((old && old._v) || 1) + 1; d.castId = castId;
  if (old && old.skinRGB) d.skinRGB = old.skinRGB.slice(); /* the Originals' palette is already fixed per name (seedValeResidents63) */
  const spec = CAST_SPEC112[castId]; if (spec && spec.dna) Object.assign(d, JSON.parse(JSON.stringify(spec.dna)));
  return d;
}
function groupOf112(e) {
  if (!e) return 'other'; if (e === P) return 'crew';
  const C = CITY112.eng, rec = C && C.person(pid112(e)); if (rec && rec.group && rec.group !== 'other' && rec.group !== 'settlers') return rec.group;
  try { if (society72()?.enslaved?.[e.v.dna?.uid]?.status === 'held') return 'enslaved'; } catch (_) {}
  if (e.v && e.v.native63) return 'originals'; if (CREW112.includes(e.v && e.v.name)) return 'crew'; return rec?.group || 'settlers';
}

/* ---------- new story: route, fixed cast, the weapon kit (plan §2) ---------- */
function fixCast112() {
  /* Sela Reed is dead (C-6): a new story spawns no living Sela. Mira Vale keeps her hearth (Claude B update 2). */
  const sela = villagers().find(e => e.v && e.v.name === 'Sela Reed');
  if (sela) { const i = ents.indexOf(sela); if (i >= 0) ents.splice(i, 1); delete CAMP70.cast['Sela Reed']; try { VALE63.natives = (VALE63.natives || []).filter(n => n !== 'Sela Reed'); ORIGINAL68.people = ORIGINAL68.people.filter(q => q.original !== 'Sela Reed'); SAGA69.actors = (SAGA69.actors || []).filter(q => q.original !== 'Sela Reed'); } catch (_) {} try { assignHomes(); } catch (_) {} }
  for (const [name, id] of Object.entries(CAMP70.cast || {})) {
    const e = actor69(id); if (!e || !e.v) continue; const cid = castId112(name), spec = CAST_SPEC112[cid] || {};
    e.v.dna = castDNA112(cid, spec.sex || e.v.sex || (e.v.dna?.frame < .5 ? 'f' : 'm'), e.v.dna); e.v.castId112 = cid;
    if (spec.age != null) { e.v.age = spec.age; e.v.authorAgePending70 = false; }
    if (spec.name) e.v.name = spec.name;
  }
  /* Confirmed (Claude B, 23 Nov 2026): the hybrids are Amara Vale (needs human flesh) and Toma Fen (does not), never a random pick */
  const amara = CAMP70.cast['Amara Vale'], toma = CAMP70.cast['Toma Fen']; if (amara && toma) CAMP70.secrets.flesh112 = { [amara]: true, [toma]: false }; /* the pick itself is in castCampaign70 */
  /* Asha Wren and Dara Wren are partners in separate houses at the start; moving in together is their story (B) */
  const asha = actor69(CAMP70.cast['Asha Wren']), dara = actor69(CAMP70.cast['Dara Wren']); if (asha && dara) { asha.v.partner66 = uid68(dara); dara.v.partner66 = uid68(asha); }
  const pc = CAST_SPEC112['pc.founder'];
  FAM.dna = castDNA112('pc.founder', pc.sex, FAM.dna); FAM.me = pc.name; FAM.age = pc.age; FAM.trueName112 = pc.trueName; FAM.castId112 = 'pc.founder';
  try { kidEyes(); } catch (_) {}
}
function grantKit112() {
  const C = CITY112.eng; if (!C || !C.once('kit:new-story', 'kit', dayCount)) return false;
  /* one usable sword and one usable dagger, existing definitions, in the bag: equip deliberately from the hotbar */
  giveItem('sword_3', 1, true); giveItem('dagger', 1, true); return true;
}
function registerAll112() {
  const C = CITY112.eng; if (!C) return;
  C.register(pid112(P), { group: 'crew', protagonist: true, castId: FAM.castId112 || null });
  for (const e of villagers()) { const id = pid112(e); if (!id) continue; const S = society72(), held = S?.enslaved?.[e.v.dna?.uid]?.status === 'held';
    const par = (e.v.parents66 || []).map(q => q && q.id != null ? 'uid:' + q.id : null);
    C.register(id, { group: groupOf112(e), castId: e.v.castId112 || null, legal: held ? 'enslaved' : 'free', parents: par.length ? { mother: par[0] || null, father: par[1] || null } : null }); }
}
function newStory112(route) {
  const C = CITY112.eng; C.startRoute(route, 'route-start', dayCount);
  fixCast112(); grantKit112(); registerAll112();
  if (route === 'darkPath') beginDark112();
  try { const g = P.onGround; P.onGround = true; checkpoint63(route === 'darkPath' ? 'Landfall · easy land' : 'Landfall · a stolen charter'); P.onGround = g; } catch (_) {}
  saveGame(false);
  emit112('route', { kind: 'start', route, cause: route === 'darkPath' ? 'direct-start' : null });
}
function beginDark112() {
  /* the First Light reels and notebook do not play; Sol's ship intro (route:intro) does, then the Dark Path notebook */
  VX84.lfDone = true; try { localStorage.setItem('hh84-landfall-' + curSlot + '-' + SEED, '1'); } catch (_) {}
  try { HH.darkPath107?.begin?.(); } catch (err) { logErr?.(err && err.message, 'city112:begin'); }
  CAMP70.dark = { v: 1, crossed: true, direct: true, door: 0, victim: null, by: null, day: dayCount, hour: gameHour(), list: { house: null, hostages: [], hearths: 0, castilian: 0, hold: 0, heir: false }, burned: true };
  if (CAMP70.supper && CAMP70.supper.status === 'planned') CAMP70.supper.status = 'darkpath';
  campaignEvent70('darkPath', 'You came ashore for easy land.', 0, { door: 0, direct: true });
  CITY112.intro = { route: 'darkPath', playing: false };
  try { darkEmit108('begin', { door: 0, direct: true, day: dayCount, hour: gameHour() }); } catch (_) {}
}
/* Sol's NEW Dark Path ship intro. A consumer sets ev.handled=true and calls ev.done() exactly once when the player has
   control on the landing. With no consumer, a plain title card stands in so the handover is real and testable. */
function playIntro112() {
  const I = CITY112.intro; if (!I || I.playing) return; I.playing = true; try { uncover105(); } catch (_) {} /* the title's black cover waits for a First Light reel that never comes */ const gen = CITY112.generation;
  let finished = false;
  /* beat 5's choice (Claude B): the truth / "it's empty like the paper says" / nothing → crewKnows plan / lie / nothing */
  const choose = v => { const r = city112()?.setCrewKnows(v, 'intro:crewKnows', dayCount); if (r && r.ok) emit112('route', { kind: 'crewKnows', crewKnows: v }); return r; };
  const done = (res) => { if (finished || gen !== CITY112.generation) return; if (res && res.crewKnows) choose(res.crewKnows); finished = true; CITY112.intro = null; city112()?.once('intro:darkPath:seen', 'intro', dayCount);
    /* beat 7: control returns with nothing equipped and no held input */ try { const empty = hotbar.indexOf(null); if (empty >= 0) sel = empty; CB.holster = true; releaseHeldInput(); refreshHotbar(); } catch (_) {}
    emit112('intro', { phase: 'done', route: I.route }); if (inMenu) try { closePanel(); } catch (_) {}
    setTimeout(() => { if (gen === CITY112.generation && running && campaignOn70()) openCampaign70(); }, 80); };
  const cast = {}; for (const n of CREW112) { const e = campaignPerson70(n); if (e) cast[castId112(n)] = pid112(e); }
  const ev = { route: I.route, protagonist: 'pc.founder', choose, cast, landing: (() => { try { return { ...landing72() }; } catch (_) { return null; } })(), handled: false, done };
  emit112('intro', { phase: 'start', route: I.route });
  try { HH.run('route:intro', ev); } catch (err) { logErr?.(err && err.message, 'city112:intro'); }
  if (!ev.handled) panel70('The Dark Path · Valle de la Ceniza',
    '<p class="intro112">Dawn at the rail. Through Battista’s spyglass: terraces, goats, smoke from only four houses. Someone has done the hard work, and there are too few of them to keep it. Nobody ordered this. It is your own idea.</p><p>Gil: “So. What do we tell them?”</p>',
    [['intro112Plan', 'The truth', () => done({ crewKnows: 'plan' })], ['intro112Lie', 'It’s empty, like the paper says', () => done({ crewKnows: 'lie' })], ['intro112Go', 'Nothing', () => done({ crewKnows: 'nothing' })]]);
  const go = $('#intro112Go'); if (go) go.dataset.a = 'back'; /* stand-in until Sol's scene (story/scenes/dark-path-intro.json): B Back = say nothing */
}
HH.on('openCampaign70:gate', function () { if (CITY112.intro && campaignOn70()) { playIntro112(); return false; } }, { id: 'claudeA/city112:intro', owner: 'claudeA', order: 100, stage: 'openCampaign70#menu94' });

/* ---------- lifecycle and save ---------- */
HH.on('startGame:before', function () { CITY112.eng = null; CITY112.world = null; CITY112.fresh = null; CITY112.intro = null; CITY112.scanT = 0; CITY112.last = -1; CITY112.generation++; }, { id: 'claudeA/city112:reset', owner: 'claudeA', order: -29990 });
HH.on('finishStart:before', function (loaded) { CITY112.fresh = !loaded && campaignIntent70 ? (CITY112.want || 'firstLight') : null; CITY112.want = 'firstLight'; }, { id: 'claudeA/city112:intent', owner: 'claudeA', order: 112, stage: 'finishStart#menu94' });
HH.on('finishStart:after', function () {
  if (demo94IsSandbox() || !campaignOn70()) { CITY112.eng = null; return; }
  const fresh = CITY112.fresh; CITY112.fresh = null;
  if (!CITY112.eng) cityWorld112(null);
  const C = CITY112.eng;
  if (fresh) newStory112(fresh);
  else if (!C.route().start) { /* an older campaign save: record what it already is, never rewrite its people */
    C.startRoute('firstLight', 'route-start:migrated', dayCount);
    if (dark108On()) C.commit('witnessed-killing', 'commit:migrated-dark108', CAMP70.dark.day || dayCount, { victim: CAMP70.dark.victim, migrated: true });
    registerAll112();
  } else if (C.route().start === 'darkPath' && !C.has('intro:darkPath:seen') && dark108On()) { CITY112.intro = { route: 'darkPath', playing: false }; setTimeout(() => { if (running && CITY112.intro) openCampaign70(); }, 400); }
  repairLaw112(); census112(true);
  const st = C.succession().stage; if (st === 'choosing' || st === 'handover') setTimeout(() => { if (running && city112()) openSuccession112(); }, 600);
}, { id: 'claudeA/city112:ready', owner: 'claudeA', order: 30010, stage: 'finishStart#menu94' });
HH.on('extSave:filter', function (d) { if (d && city112()) d.city112 = CITY112.eng.snapshot(); return d; }, { id: 'claudeA/city112:save', owner: 'claudeA', order: 30012 });
HH.on('extLoad:after', function (d) { if (demo94IsSandbox()) return; CITY112.eng = null; CITY112.intro = null; if (d && d.city112) cityWorld112(d.city112); }, { id: 'claudeA/city112:load', owner: 'claudeA', order: 30012 });

/* ---------- killings decide the route (plan §3) ---------- */
/* a credible witness is awake, at least ten, not the victim, near enough, and has a clear sight line to the killing */
function credible112(e, x, y, z, victim) {
  if (!e || e === victim || e === P || e.dead || e.hidden || !e.v || e.v.sleeping || e.v.captive || (e.v.age ?? 30) < 10 || groupOf(e) === 'pale') return false;
  const d = Math.hypot(e.x - x, e.z - z), lawman = e.v.job && (e.v.job.k === 'constable' || e.v.job.k === 'guard'); if (d > (lawman ? 20 : 14)) return false;
  try { return lawLOS(e.x, e.y + 1.6, e.z, x, y + 1.1, z) || lawLOS(e.x, e.y + 1.6, e.z, P.x, P.y + 1.2, P.z); } catch (_) { return d < 6; }
}
HH.on('deathAftermath:after', function (e, o) {
  try {
    const C = city112(); if (!C || !o || !o.murdered || !e || !e.v) return;
    const victim = pid112(e), adult = (e.v.age ?? 30) >= 14, x = o.x ?? e.x, z = o.z ?? e.z, y = e.y ?? P.y;
    const W = villagers().filter(w => credible112(w, x, y, z, e)).map(pid112);
    const ev = 'kill:' + victim + ':' + dayCount;
    const r = C.recordKill({ eventId: ev, victim, human: groupOf(e) !== 'pale', adult, witnesses: W, day: dayCount, group: groupOf112(e) });
    emit112('kill', { eventId: ev, victim, witnesses: W, secret: !W.length, effect: r.effect });
    if (r.effect === 'commit') { const by = byPid112(W[0]); darkCommit112(ev, e.v.name, by && by.v ? by.v.name : null, { witnessed: true, human: true }, 4); }
    else if (r.effect === 'unlock') { emit112('route', { kind: 'unlocked', cause: 'secret-killing', eventId: 'unlock:' + ev }); toast('route112', 'No one saw. ' + e.v.name + ' is dead, and the Dark Path is open to you. Nothing is decided yet.', 5200); }
  } catch (err) { logErr?.(err && err.message, 'city112:kill'); }
}, { id: 'claudeA/city112:kill', owner: 'claudeA', order: 112 });
/* the crossing itself is the v108 scene: engine guest save first, then the scene and notebook */
function darkCommit112(eventId, victim, by, evidence, door) {
  if (dark108On()) return true;
  if (door !== 4 && HH.darkPath107) { DARK108.ticket = null; try { DARK108.ticket = HH.darkPath107.prepareDoor(door) || null; } catch (_) {} }
  darkCross108(door, victim || 'Someone', by, evidence);
  const ok = dark108On(); emit112('route', { kind: ok ? 'committed' : 'commit-failed', eventId, victim, by, door }); return ok;
}
function commitChosen112() {
  const C = city112(); if (!C || !C.route().unlocked || C.route().current === 'darkPath') return false;
  const id = 'commit:chosen:' + dayCount + ':' + Math.round(gameHour() * 10); const r = C.commit('chosen', id, dayCount);
  if (!r.ok) return false; const last = C.route().unlocks.at(-1); return darkCommit112(id, last?.detail?.victim ? byPid112(last.detail.victim)?.v?.name || 'Someone' : 'Someone', null, { unlocked: true, chosen: true }, 6);
}

/* ---------- census to 500 (plan §4; Claude B: living only, hybrids count, Pale never count) ---------- */
function residents112() {
  const out = [{ id: pid112(P), alive: !P.dead, resident: true, group: 'crew' }];
  for (const e of ents) { if (e.type !== 'villager' || !e.v) continue; if (e.outlaw || e.cop || e.v.pale || groupOf(e) === 'pale') continue;
    out.push({ id: pid112(e), alive: !e.dead && !e._dyT, resident: !e.v.visitor112, group: groupOf112(e) }); }
  try { for (const q of JOURNEYS69.away || []) if (q.status === 'away') out.push({ id: 'uid:' + q.id, alive: true, resident: true, group: 'settlers' }); } catch (_) {}
  return out;
}
function census112(force) {
  const C = city112(); if (!C) return null; const r = C.census(residents112(), dayCount);
  if (r.changed || force) emit112('population', { count: r.count, prev: r.prev, byGroup: r.byGroup, target: r.target });
  if (r.reached) { emit112('established', { count: r.count, target: r.target }); crier('Valle de la Ceniza counts ' + r.count + ' living people. It is a city now.'); toast('city112', 'Valle de la Ceniza counts ' + r.count + ' living people. It is a city now.', 6000); }
  return r;
}
HH.on('tick:after', function (dt) {
  if (!city112() || inMenu) return; CITY112.scanT -= (typeof dt === 'number' && dt < 1 ? dt : .016); if (CITY112.scanT > 0) return; CITY112.scanT = 2;
  try { census112(false); marriageSync112(); arrivalTick112(); } catch (err) { logErr?.(err && err.message, 'city112:tick'); }
}, { id: 'claudeA/city112:tick', owner: 'claudeA', order: 112 });

/* ---------- settlement law: slavery allowed/abolished (plan §8) ---------- */
function setSlavery112(allowed) {
  const C = city112(); if (!C) return null; registerAll112();
  const living = villagers().map(pid112).concat(pid112(P)), id = 'law:slavery:' + (allowed ? 'allow' : 'abolish') + ':r' + (C.laws().revision + 1);
  const r = C.setSlavery(!!allowed, id, dayCount, living); if (!r.ok || r.unchanged) return r;
  if (!allowed) { const S = society72(); for (const pid of r.freed) { const e = byPid112(pid); const rec = e && S?.enslaved?.[e.v.dna?.uid];
      if (rec && rec.status === 'held') { rec.status = 'freed'; rec.freed = dayCount; rec.byLaw = r.revision; rec.heldDays = Math.max(0, dayCount - rec.bought); }
      if (e) remember68(e, 'abolition112', 'Was freed when the settlement abolished slavery.', playerDNA().uid); }
    socLog72('law', 'Slavery was abolished in the settlement. ' + r.freed.length + ' people were freed.'); crier('By the settlement’s law, nobody here may be held as property.'); }
  else crier('The settlement allows slavery again. Nobody freed is taken back.');
  campaignEvent70('law112', allowed ? 'Slavery was allowed again.' : 'Slavery was abolished; ' + r.freed.length + ' freed.', 0, { revision: r.revision });
  emit112('law', { eventId: id, law: 'slavery', slavery: r.slavery, revision: r.revision, freed: r.freed }); return r;
}
/* an old pre-abolition field in the society record can never re-enslave someone the law freed */
function repairLaw112() { const C = city112(), S = society72(); if (!C || !S || C.canEnslave()) return; for (const [uid, rec] of Object.entries(S.enslaved || {})) if (rec.status === 'held') { rec.status = 'freed'; rec.freed = rec.freed ?? dayCount; rec.byLaw = C.laws().revision; } }

/* ---------- marriage, rank and pay (plan §7) ---------- */
function marriageKey112(a, b) { return 'marriage:' + [a, b].sort().join('+'); }
function marriagePreview112(e) {
  const C = city112(); if (!C || !e) return null; registerAll112(); const me = C.person(pid112(P)), them = C.person(pid112(e)); if (!me || !them) return null;
  let d = 0; const why = [];
  if (them.occupation === 'sexWorker') { d += 1; why.push('a mainland sex worker'); }
  else if (['settlers', 'crew', 'soldiers', 'prisoners', 'soldierFamily'].includes(them.group) && them.legal === 'free') { d += 1; why.push('a single settler'); }
  if (them.legal === 'enslaved') { d -= 1; why.push('an enslaved person (marriage does not free them)'); }
  if (them.group === 'originals' && C.route().current === 'darkPath') { d -= 1; why.push('an Original, on the Dark Path'); }
  return { delta: d, from: me.rank, to: me.rank == null ? null : me.rank + d, why };
}
function marriageSync112() {
  const C = city112(); if (!C || !FAM.partner) return; const e = partnerEnt(); if (!e) return; const a = pid112(P), b = pid112(e), id = marriageKey112(a, b);
  if (C.has(id)) return; registerAll112(); const r = C.marry({ eventId: id, a, b, day: dayCount });
  if (r.ok) { const fx = r.effects[a]; emit112('marriage', { eventId: id, a, b, effects: r.effects }); if (fx && fx.delta) toast('rank112', 'Colonial rank ' + (fx.delta > 0 ? 'rises' : 'falls') + ' to ' + rankName112(fx.rank) + ': you ' + fx.why.join('; ') + '.', 5200); }
}
const RANKS112 = ['outcast', 'bonded', 'labourer', 'commoner', 'freeholder', 'goodman', 'notable', 'gentleman', 'steward'];
function rankName112(r) { return r == null ? 'no colonial rank' : RANKS112[Math.max(0, Math.min(RANKS112.length - 1, r + 3))]; }

/* ---------- mainland arrivals (plan §6). Batch sizes/timing are TUNING placeholders, not Jessie's rulings ---------- */
const ARRIVE_NAMES112 = { m: ['Rodrigo', 'Pedro', 'Martín', 'Sancho', 'Alonso', 'Lope', 'García', 'Íñigo', 'Fernán', 'Gonzalo', 'Juan', 'Andrés'], f: ['María', 'Juana', 'Catalina', 'Elvira', 'Teresa', 'Leonor', 'Mencía', 'Urraca', 'Beatriz', 'Isabel', 'Aldonza', 'Sancha'] };
function arrivalsOpen112() { if (!CAMP70.active) return false; return dark108On() ? !!CAMP70.dark?.list?.house : !!CAMP70.complete; } /* provisional: after the opening chapter; B's outline sets the real chapter gate */
function manifest112(shipId) {
  const rnd = seeded112('ship:' + CITY112.world + ':' + shipId), pick = a => a[Math.floor(rnd() * a.length)], out = [];
  const add = (group, sex, age, extra) => { const r = { key: shipId + '-' + out.length, group, sex, age, name: pick(ARRIVE_NAMES112[sex]), ...extra }; out.push(r); return r; };
  const soldiers = 2 + Math.floor(rnd() * 2); for (let i = 0; i < soldiers; i++) { const s = add('soldiers', 'm', 20 + Math.floor(rnd() * 18)); if (rnd() < .4) { const w = add('soldierFamily', 'f', 19 + Math.floor(rnd() * 16)); s.spouseKey = w.key; w.spouseKey = s.key; } }
  const workers = 1 + Math.floor(rnd() * 2); for (let i = 0; i < workers; i++) { const w = add('sexWorkers', 'f', 19 + Math.floor(rnd() * 12), { terms: 'a licence of passage as a servant, a marriage to be arranged' }); /* claudeA 119.3: Castile licensed single women's passage as servants and brides; it did not ship sex workers to its colonies (the forced-marriage ships were French, 1719-20) */ const single = out.find(o => o.group === 'soldiers' && !o.spouseKey); if (single && rnd() < .6) { single.spouseKey = w.key; w.spouseKey = single.key; w.terms = single.terms = 'marriage agreed before departure'; } }
  const prisoners = 2 + Math.floor(rnd() * 2); for (let i = 0; i < prisoners; i++) add('prisoners', rnd() < .75 ? 'm' : 'f', 20 + Math.floor(rnd() * 25), { married: rnd() < .25, terms: 'passage for labour' });
  /* v115 claudeB: free craftspeople and, where slavery is allowed, enslaved people on the ships */ if (typeof st115Manifest === 'function') st115Manifest(out, add, rnd, shipId);
  return out;
}
function arrivalTick112() {
  const C = city112(); if (!C || !arrivalsOpen112()) return; const T = window.HollowCity112.TUNING.arrival, ships = C.ships();
  if (!ships.some(s => s.status === 'expected')) { const n = ships.length + 1; C.scheduleArrival({ id: 'ship' + n, day: Math.max(dayCount + (n === 1 ? 1 : T.everyDays), 1), manifest: manifest112('ship' + n) }); emit112('arrival', { phase: 'scheduled', ship: 'ship' + n }); return; }
  const sh = ships.find(s => s.status === 'expected' && dayCount >= s.day && gameHour() >= 9 && gameHour() < 18); if (sh) landShip112(sh);
}
function landShip112(sh) {
  const C = city112(); if (!C) return false;/* v112 codex: validate before spawning; the ledger may replay an already-landed ship. */if(!sh||C.has('land:'+sh.id)||!C.ships().some(q=>q.id===sh.id&&q.status==='expected'))return false;let L; try { L = landing72(); } catch (_) { return false; }
  const made = {}, landed = [];
  for (const r of sh.manifest) { const e = spawnMob('villager', L.x + (Math.random() - .5) * 3, L.y, L.z + (Math.random() - .5) * 3); initVillager(e, { name: r.name, sex: r.sex, age: r.age, mood: 55 }); e.v.sex = r.sex; e.v.dna = randomDNA(r.sex); e.v.arrival112 = sh.id; made[r.key] = e; /* v115 claudeB */ if (r.group === 'enslaved' && typeof st115Enslave === 'function') st115Enslave(e, r); }
  for (const r of sh.manifest) { const e = made[r.key]; landed.push({ id: pid112(e), group: r.group, married: !!r.married || !!r.spouseKey, spouse: r.spouseKey ? pid112(made[r.spouseKey]) : null, terms: r.terms || null }); }
  try { assignHomes(); assignJobs(); } catch (_) {}
  const res = C.landArrival(sh.id, landed, 'land:' + sh.id, dayCount); if (!res.ok){for(const e of Object.values(made)){const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}return false;}/* v112 codex: rejected transactions leave no unregistered residents. */
  for (const m of res.marriages) { const a = byPid112(m.a), b = byPid112(m.b); if (a && b) { a.v.partner66 = uid68(b); b.v.partner66 = uid68(a); b.v.home = a.v.home || b.v.home; } }
  const homeless = Object.values(made).filter(e => !e.v.home).length;
  crier('A ship from the mainland put in: ' + sh.manifest.length + ' people with their terms in writing.');
  toast('ship112', 'A mainland ship landed ' + sh.manifest.length + ' people' + (homeless ? '. ' + homeless + ' have no bed yet: build housing.' : '.'), 6000);
  campaignEvent70('arrival112', 'A ship landed ' + sh.manifest.length + ' settlers.', 0, { ship: sh.id });
  emit112('arrival', { phase: 'landed', ship: sh.id, people: res.people, marriages: res.marriages, homeless }); census112(true); return true;
}

/* ---------- the canonical death and succession (plan §9). Ending choice: Jessie + Claude B, no rule here ---------- */
/* B's selector: HH.filter('ending:select', null, ctx) returns { ending:'pale'|'originals'|'sickness', scores:{pale,originals,sickness}, killer, helpers, refused }.
   Nothing is registered by A. canonicalDeath(opts) also accepts the result directly. */
function kin112() {
  const me = { v: { age: FAM.age, name: FAM.me, dna: playerDNA(), parents66: playerDNA().parents66 || [] } }, C = city112(), spouse = C?.person(pid112(P))?.spouse;
  return villagers().filter(e => !e.dead && e.v && (e.v.age ?? 0) >= 16 && groupOf(e) !== 'pale' && (familyRelated66(e, me) || isKid(e) || e.v.name === FAM.partner || pid112(e) === spouse));
}
function canonicalDeath112(opts) {
  const C = city112(); if (!C) return { ok: false, reason: 'not-campaign' };
  /* Selection: B supplies the three scores (opts.scores, or an 'ending:scores' filter) and the named killer; the confirmed rule
     (biggest threat wins, sick variants, gentle Pale) is HollowCity112.selectEnding. An explicit opts.ending is honoured as given. */
  let pick = opts && opts.ending ? opts : null;
  if (!pick) { let inp = opts && opts.scores ? opts : null; if (!inp) { try { inp = HH.filter('ending:scores', null, { route: C.route(), population: C.population(), opts }); } catch (_) {} }
    if (!inp) { const T = C.threats(); inp = { scores: T, sick: T.sick, killer: T.originalsBy, keys: T.keys }; } /* the saved threat values (CAMPAIGN-500 §7) */ const sel = window.HollowCity112.selectEnding(inp.scores, { sick: inp.sick, killer: inp.killer }); if (!sel.ok) return sel; pick = Object.assign({}, inp, sel); }
  const pre112 = C.succession().stage; /* v112 mantecas (A-3) */
  const r = C.canonicalDeath({ eventId: (opts && opts.eventId) || 'ending:death', ending: pick.ending, scores: pick.scores, killer: pick.killer, helpers: pick.helpers, refused: pick.refused, cause: (opts && opts.cause) || pick.ending, day: dayCount, candidates: kin112().map(pid112), returnsAsPale: pick.returnsAsPale, variant: pick.variant, sick: pick.sick, keys: pick.keys || null, force: !!(opts && opts.qaForce && QA102) });
  if (!r.ok) return r;
  if (pre112 !== 'none') { if (pre112 === 'choosing'&&!CINE84.on) openSuccession112();/* v112 codex: keep the active ending in control until its done callback. */ return Object.assign({}, r, { replayed: true }); } /* v112 mantecas (A-3): an eventId already recorded never replays ending:play */
  let kn112 = null, nb112 = []; try { kn112 = pick.knocker || end112Knocker(pick); nb112 = pick.nursedBy || end112Nursed(pick); } catch (_) {} /* v112 mantecas (G-3) */
  try { releaseCombat107('ending'); if (LAW.st !== 'none') lawClear(false); if (CINE84.on) cine84Stop('ending'); } catch (_) {}
  emit112('ending', { phase: 'death', ending: pick.ending, variant: pick.variant || null, sick: !!pick.sick, killer: pick.killer || null, scores: pick.scores || null, protagonist: pid112(P), knocker: kn112, nursedBy: nb112 });
  save112('the death'); /* the death is recorded before any scene: a reload goes to succession, never back to a living founder */
  const ev = { ending: pick.ending, variant: pick.variant || null, sick: !!pick.sick, killer: pick.killer || null, helpers: pick.helpers || [], refused: pick.refused || [], returnsAsPale: !!pick.returnsAsPale, knocker: kn112, nursedBy: nb112, handled: false, done: () => openSuccession112() };
  try { HH.run('ending:play', ev); } catch (err) { logErr?.(err && err.message, 'city112:ending'); }
  if (!ev.handled) openSuccession112(); return r;
}
function openSuccession112() {
  const C = city112(); if (!C) return false; const S = C.succession(); if (S.stage === 'handover') { completeHandover112(); return true; } if (S.stage !== 'choosing') return false;
  const K = S.candidates.map(byPid112).filter(e => e && !e.dead);
  panel70('After ' + FAM.me, '<p>' + htmlText67(FAM.me) + ' is dead. Valle de la Ceniza, its ' + C.population().count + ' people, its laws and what was done here go on. Who carries on?</p>' +
    (K.length ? '' : '<p class="small">No grown relative is living. A new person can take up the story.</p>'),
    K.map(e => ['succ112-' + uid68(e), e.v.name + ' · ' + lifeLabel(e), () => chooseSuccessor112('kin', e)]).concat(/* v118.2 claudeA: a new person can be Keilan, of the boats, Afro-Keilan or a settler */ typeof P118_HEIR !== 'undefined' ? [['succ112New', 'A new person: ' + P118_HEIR.settler, () => chooseSuccessor112('custom', null, 'settler')], ['succ112NewK', 'A new person: ' + P118_HEIR.keilan, () => chooseSuccessor112('custom', null, 'keilan')], ['succ112NewA', 'A new person: ' + P118_HEIR.main, () => chooseSuccessor112('custom', null, 'main')], ['succ112NewN', 'A new person: ' + P118_HEIR.nasi, () => chooseSuccessor112('custom', null, 'nasi')]] : [['succ112New', 'A new person, made in Create a Sim', () => chooseSuccessor112('custom', null)]]));
  return true;
}
function chooseSuccessor112(kind, e, origin) {
  const C = city112(); if (!C) return; try { if (typeof P118 !== 'undefined') P118.heirOrigin = kind === 'custom' ? (origin || 'settler') : null; } catch (_) {} const id = kind === 'kin' ? pid112(e) : 'new:' + Date.now().toString(36);
  const r = C.chooseSuccessor({ eventId: 'succession:choose:' + C.succession().generation, kind, id, day: dayCount }); if (!r.ok) { toast('succ112', 'That choice is not available (' + r.reason + ').', 3500); return; }
  completeHandover112();
}
function completeHandover112() {
  const C = city112(); if (!C) return; const S = C.succession(), ch = S.chosen; if (!ch) return;
  const founder = FAM.me, oldId = pid112(P);
  try { releaseCombat107('handover'); CB.lock = null; if (LAW.st !== 'none') lawClear(true); stopStoryNavigation69(); } catch (_) {}
  town.graves = town.graves || []; town.graves.push({ n: founder, age: Math.floor(FAM.age), job: 'Steward', d: dayCount, taken: 1, founder112: true }); town.deadNames = (town.deadNames || []).concat([founder]).slice(-200);
  if (ch.kind === 'kin') {
    const e = byPid112(ch.id); if (!e) { toast('succ112', 'That person is no longer here. Choose again.', 3500); return; }
    const v = e.v, spouse = C.person(ch.id)?.spouse, sp = spouse && byPid112(spouse);
    P.x = e.x; P.y = e.y + .05; P.z = e.z; P.vx = P.vy = P.vz = 0; P.hp = 100; P.dead = false;
    FAM.dna = JSON.parse(JSON.stringify(v.dna)); FAM.dna._v = (FAM.dna._v || 1) + 1;
    Object.assign(FAM, { me: v.name, age: v.age ?? 20, gen: (FAM.gen || 1) + 1, partner: sp ? sp.v.name : '', court: '', rom: {}, kids: villagers().filter(k => k.v.parent === v.name).map(k => k.v.name), expect: 0, trueName112: null, castId112: v.castId112 || null });
    const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); /* one person, now played: never an NPC copy as well */
  } else {
    FAM.dna = randomDNA(Math.random() < .5 ? 'f' : 'm'); Object.assign(FAM, { me: pick(NAMES), age: 24, gen: (FAM.gen || 1) + 1, partner: '', court: '', rom: {}, kids: [], expect: 0, trueName112: null, castId112: null });
    var og118 = null; try { if (typeof p118HeirOrigin === 'function') og118 = p118HeirOrigin(P118.heirOrigin); } catch (_) {}
    P.hp = 100; P.dead = false; setTimeout(() => { if (running) openCAS(holderPlayer(), { intro: true }); }, 400);
  }
  C.register(pid112(P), { group: ch.kind === 'kin' ? groupOf112(P) : (og118 || 'settlers') });
  const r = C.completeSuccession('succession:complete:' + S.generation, dayCount);
  try { kidEyes(); assignHomes(); assignJobs(); } catch (_) {}
  emit112('succession', { phase: 'complete', kind: ch.kind, from: oldId, to: pid112(P), generation: r.generation });
  closePanel();/* v112 codex: retire the chooser for custom successors too, before opening Create a Sim. */if (ch.kind === 'kin') { toast('succ112', 'You are ' + FAM.me + ' now. Valle de la Ceniza remembers ' + founder + '.', 6000); }
  try { const g = P.onGround; P.onGround = true; checkpoint63('A new steward'); P.onGround = g; } catch (_) {}
  save112('the new steward'); census112(true);
}

/* ---------- the Settlement panel: people, route, law, arrivals, rank ---------- */
function openSettlement112(back) {
  const C = city112(); if (!C) return false; CITY112.panelBack = back || null; census112(false);
  const pop = C.population(), R = C.route(), L = C.laws(), me = C.person(pid112(P)), ships = C.ships().filter(s => s.status === 'expected');
  const S = society72(), held = villagers().filter(e => enslaved72(e));
  const groups = Object.entries(pop.byGroup || {}).map(([g, n]) => n + ' ' + ({ originals: 'Originals', crew: 'crew', settlers: 'settlers', soldiers: 'soldiers', soldierFamily: 'soldiers’ families', sexWorkers: 'women under a licence of passage', prisoners: 'former prisoners', enslaved: 'enslaved', other: 'others' }[g] || g)).join(' · ');
  const body = '<div class="note"><b>' + pop.count + ' of ' + window.HollowCity112.TUNING.target + ' living people</b><p>' + htmlText67(groups || 'Nobody counted yet.') + (pop.reached ? ' A city since day ' + pop.reached.day + '.' : '') + '</p></div>' +
    '<div class="note"><b>' + (R.current === 'darkPath' ? 'The Dark Path' : 'First Light') + '</b><p>' + htmlText67(R.current === 'darkPath' ? (R.committed?.cause === 'direct-start' ? 'You came for easy land.' : 'Committed on day ' + (R.committed?.day ?? '?') + ' (' + String(R.committed?.cause || '').replace(/-/g, ' ') + ').') : R.unlocked ? 'The Dark Path is open to you: ' + String(R.unlocks.at(-1)?.cause || '').replace(/-/g, ' ') + '. You have not taken it.' : 'You are their guest.') + '</p></div>' +
    '<div class="note"><b>Law · slavery ' + (L.slavery === 'abolished' ? 'abolished' : 'allowed') + '</b><p>' + htmlText67(L.slavery === 'abolished' ? 'Nobody may be bought or held here. Buying someone off a boat to free them is still possible.' : (held.length ? held.length + ' held now: ' + held.map(e => e.v.name).join(', ') + '. Abolishing frees every one of them, children included.' : 'Nobody is held now. Abolishing prevents anyone being held.')) + '</p></div>' +
    '<div class="note"><b>Your colonial rank · ' + htmlText67(rankName112(me?.rank)) + '</b><p>Pay ' + C.pay(pid112(P)) + ' a day. Rank is the Crown’s ledger, separate from what the Originals or your neighbours think of you.</p></div>' +
    '<div class="note"><b>Mainland ships</b><p>' + htmlText67(ships.length ? ships.map(s => s.id.replace('ship', 'Ship ') + ' expected day ' + s.day + ': ' + s.manifest.length + ' people (' + [...new Set(s.manifest.map(m => m.group))].join(', ') + ')').join('. ') : arrivalsOpen112() ? 'The next sailing is being arranged.' : 'No sailings until the settlement is established.') + '</p></div>';
  const buttons = [['law112', L.slavery === 'abolished' ? 'Allow slavery again' : 'Abolish slavery', () => confirmLaw112(L.slavery === 'abolished')]];
  if (R.unlocked && R.current !== 'darkPath') buttons.push(['commit112', 'Take the Dark Path', confirmCommit112]);
  buttons.push(['settle112Back', 'Back', () => { const b = CITY112.panelBack; CITY112.panelBack = null; if (b) b(); else closePanel(); }]);
  panel70('Valle de la Ceniza · people and laws', body, buttons); const bb = $('#settle112Back'); if (bb) bb.dataset.a = 'back'; return true;
}
function confirmLaw112(allow) {
  const C = city112(); const held = villagers().filter(e => enslaved72(e));
  panel70(allow ? 'Allow slavery again?' : 'Abolish slavery?', '<p>' + htmlText67(allow ? 'People could be bought and held in Valle de la Ceniza again. Nobody already freed is taken back.' : 'Everyone held is freed at once' + (held.length ? ': ' + held.map(e => e.v.name).join(', ') : '') + '. Nobody can be bought to keep while the law stands. Families and histories stay as they are.') + '</p>',
    [['lawYes112', allow ? 'Allow it' : 'Abolish it', () => { const r = setSlavery112(allow); if (r && r.freed?.length) toast('law112', r.freed.length + ' people are free by law.', 4200); openSettlement112(CITY112.panelBack); }], ['lawNo112', 'Back', () => openSettlement112(CITY112.panelBack)]]);
  const b = $('#lawNo112'); if (b) b.dataset.a = 'back';
}
function confirmCommit112() {
  panel70('Take the Dark Path?', '<p>The story turns to colonial power: land taken, settlers and soldiers, the Originals pushed out. A locked save keeps the last morning you were still a guest; inside the story there is no turning back.</p>',
    [['commitYes112', 'Take it', () => { closePanel(); if (!commitChosen112()) toast('route112', 'The story did not turn.', 3500); }], ['commitNo112', 'Back', () => openSettlement112(CITY112.panelBack)]]);
  const b = $('#commitNo112'); if (b) b.dataset.a = 'back';
}
HH.on('openPause:after', function () { if (!city112() || $('#settle112')) return; const panel = scr.querySelector('.panel'); if (!panel) return; const b = document.createElement('button'); b.id = 'settle112'; b.className = 'btn'; b.textContent = 'Valle de la Ceniza · people and laws'; b.onclick = () => openSettlement112(() => { closePanel(); try { openPause(); } catch (_) {} }); panel.appendChild(b); }, { id: 'claudeA/city112:pause', owner: 'claudeA', order: 30020 });

/* ---------- public surface ---------- */
const cityAPI112 = {
  state: () => CITY112.eng?.snapshot() || null, route: () => city112()?.route() || null, population: () => city112()?.population() || null,
  person: e => city112()?.person(typeof e === 'string' ? e : pid112(e)) || null, id: pid112, castId: castId112, castSpec: CAST_SPEC112,
  unlock: (cause, eventId, detail) => { const C = city112(); if (!C) return { ok: false, reason: 'not-campaign' }; const r = C.unlock(cause, eventId, dayCount, detail); if (r.ok && r.first) emit112('route', { kind: 'unlocked', cause, eventId }); return r; },
  suspect: (victim, by, eventId, why) => city112()?.suspect(victim, by, eventId, dayCount, why) || { ok: false },
  expose: (victim, evidence, eventId) => { const C = city112(); if (!C) return { ok: false }; const r = C.expose(victim, evidence, eventId, dayCount); if (r.ok && r.effect === 'commit') darkCommit112(eventId, byPid112(victim)?.v?.name || 'Someone', evidence?.by ? byPid112(evidence.by)?.v?.name : null, { proven: true }, 5); return r; },
  commitChosen: commitChosen112, setSlavery: setSlavery112, canEnslave: city112CanEnslave,
  setLegal: (e, status, eventId, why) => city112()?.setLegal(typeof e === 'string' ? e : pid112(e), status, eventId, dayCount, why) || { ok: false },
  recordBirth: b => city112()?.recordBirth({ ...b, day: dayCount }) || { ok: false },
  marriagePreview: marriagePreview112, rankName: rankName112, pay: e => city112()?.pay(typeof e === 'string' ? e : pid112(e)) || 0,
  ships: () => city112()?.ships() || [], delayShip: (id, days, eventId) => city112()?.delayArrival(id, days, eventId, dayCount) || { ok: false }, landShip: id => { const s = city112()?.ships().find(x => x.id === id); return s ? landShip112(s) : false; },
  threats: () => city112()?.threats() || null,
  addThreat: (kind, choiceId, points) => city112()?.addThreat(kind, choiceId, points, dayCount) || { ok: false },
  grievance: (person, choiceId, points, willingness) => city112()?.grievance(typeof person === 'string' ? person : pid112(person), choiceId, points, dayCount, willingness) || { ok: false },
  setSickness: (stage, choiceId) => city112()?.setSickness(stage, choiceId, dayCount) || { ok: false }, cureSickness: choiceId => city112()?.cureSickness(choiceId, dayCount) || { ok: false },
  crewKnows: () => city112()?.route().crewKnows || null, castData: id => CAST_DATA112[id] || null,
  applyCastData: applyCastData112, selectEnding: (scores, o) => window.HollowCity112.selectEnding(scores, o),
  betrayal: (key, eventId) => { const b = BETRAYALS112[key]; if (!b) return { ok: false, reason: 'not-approved' }; const C = city112(); if (!C) return { ok: false, reason: 'not-campaign' }; const r = C.unlock('crew-betrayal', eventId || 'betrayal:' + key, dayCount, { crew: b.crew, key }); if (r.ok && r.first) emit112('route', { kind: 'unlocked', cause: 'crew-betrayal', eventId: eventId || 'betrayal:' + key }); emit112('betrayal', { key, crew: b.crew, eventId: eventId || 'betrayal:' + key }); return r; },
  canonicalDeath: canonicalDeath112, openSuccession: openSuccession112, kin: () => kin112().map(pid112), openSettlement: openSettlement112, census: () => census112(true)
};
HH.city112 = cityAPI112; window.HG.city112 = cityAPI112;
/* ===================== [CITY-LAW v112] END ===================== */


/* ===== [CODEX v112.0] DIRECT WEAPONS, PREPARED ROPE AND CLEAR DISPLAY BEGIN ===== */
function kickKind112(kind){return kind==='kick'||kind==='heavykick'}
function armedHarm112(e){return !!(e?.v&&(e._armedHarm112||cbWeapon()||cbBow()))}
const ROPE112={who:null,anchor:null,tree:null,gen:-1,scan:0,handled:new Set()};
function preparedRope112(){
  if(!hangOn109())return null;const t=hangTree109();if(!t)return null;
  if(ROPE112.tree===t&&ROPE112.anchor)return ROPE112.anchor;
  for(const radius of [3.6,4.8,6])for(const a of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,Math.PI]){
    const x=t.x+Math.sin(a)*radius,z=t.z+Math.cos(a)*radius,y=((typeof terrainSupport111==='function'?terrainSupport111(x,z,.35):null)??groundY(Math.floor(x),Math.floor(z))+1)+.02;
    if(Math.abs(y-t.y-1)>2.5||plant106(x,y,z,.5)||cameraBlocked104(x,y+1,z,.3))continue;
    ROPE112.tree=t;return ROPE112.anchor={x,y,z,a};
  }return null;
}
function ropePerson112(e){return !!(e?.v&&e!==P&&!e.dead&&e._dyT===undefined&&Number.isFinite(e.v.age)&&e.v.age>=18&&(!e.hidden||e.carried63)&&(e.hold63||e.carried63||e.ko72||e.brawl?.ko>0))}
function ropeTrack112(e){if(!hangOn109()||!ropePerson112(e))return false;ROPE112.who=hookId102(e);ROPE112.gen=startGeneration105;return true}
function ropeSubject112(){if(!hangOn109()||ROPE112.gen!==startGeneration105)return null;const e=who105(ROPE112.who);return ropePerson112(e)?e:null}
function ropeGuideTarget112(){const e=ropeSubject112(),a=preparedRope112();if(!e||!a||HANG109.on)return null;return {x:a.x,y:a.y,z:a.z,title:'Prepared rope · old dragon tree',person:false}}
function ropeInteract112(e){
  if(!ropePerson112(e)){const tracked=ropeSubject112();if(tracked&&cbFacing(tracked)>.5&&cbClear111(tracked))e=tracked;}
  if(!hangOn109()||!ropePerson112(e)||e.carried63||Math.hypot(e.x-P.x,e.z-P.z)>2.8||BODY63.carry||BODY63.phase)return false;
  const acts=[];if(e.hold63)acts.push({n:'Untie '+e.v.name,fn:()=>beginUntie63(e)});else acts.push({n:'Bind '+e.v.name,fn:()=>beginLiving63(e,'bind')});
  acts.push({n:'Lift '+e.v.name+' · carry to the prepared rope',fn:()=>beginLiving63(e,'lift')});/* v115 claudeB: hostages */if(typeof st115HostActs==='function')st115HostActs(e,acts);acts.name=e.v.name;openPie(acts);return true;
}
function ropeInstructions112(e){
  if(realFight837())return 'Finish the fight before bringing them to the rope.';
  if(hangsLeft109()<=0)return 'The tree has reached today’s limit. Return after morning.';
  if(!canHang109(e))return 'Current law protects '+e.v.name+'. The tree cannot be used.';
  if(!e.carried63&&Math.hypot(e.x-P.x,e.z-P.z)>3)return 'Return to '+e.v.name+' and lift them. Follow the rope marker.';
  if(!e.carried63)return 'Interact with '+e.v.name+' to bind or lift them. Carry them to the prepared rope.';
  return 'Carry '+e.v.name+' to the prepared rope. The scene begins when you arrive.';
}
function ropeGuideUI112(e){let el=document.getElementById('ropeGuide112');if(!e||inMenu||bmOn||IN.on||CINE84.on||HANG109.on||P.dead||SURV63.pending){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='ropeGuide112';document.body.appendChild(el)}el.hidden=false;el.textContent=ropeInstructions112(e);
}
function prepareCondemned112(e){
  // The existing scene owns a standing, bound actor; stale knockout/carry poses must not hide them under the stool.
  e.hold63=e.hold63||{left:90,incident:null,custody:false};e.ko72=null;e.down72=false;e.brawl=null;e.knT=e.koT=e.stunT=0;e._b106=null;e.flee=null;e.v.sleeping=false;e.v.cur=null;
  if(S.people!==false){const dn=dnaOf(e),ok=outfitKeyFor(e),eff=ok==='work'?workOutfit(dn,e):null;const base=HU.res;try{for(const res of new Set([base,Math.max(1.3,base)])){HU.res=res;meshFor(dn,e.v.age,ok,eff)}}finally{HU.res=base}}
}
function ropeArrive112(e){
  const a=preparedRope112();if(!a||!ropePerson112(e)||HANG109.on||CINE84.on||inMenu||paused||IN.on||bmOn||P.dead||SURV63.pending||BODY63.phase||CARRY63.task)return false;
  if(Math.hypot(P.x-a.x,P.z-a.z)>2.6||Math.abs(P.y-a.y)>1.8)return false;
  if(!e.carried63&&(Math.hypot(e.x-a.x,e.z-a.z)>3.5||Math.abs(e.y-a.y)>2))return false;
  if(!canHang109(e)||hangsLeft109()<=0||realFight837())return false;
  // Only completed combat may yield to the existing tree scene. Do not clear a living opponent to force a cutscene.
  releaseCombat107('prepared-rope');COMBAT66.active=false;COMBAT66.linger=0;document.body.classList.remove('combat66');
  if(!cine84Ok())return false;
  const carried=!!e.carried63,savedCarry=BODY63.carry;
  if(carried){e.carried63=false;e.hidden=false;e.x=a.x;e.y=a.y;e.z=a.z;e.v.cur=null;BODY63.carry=null;document.body.classList.remove('carrying63');}
  const ok=stageHang109(e);
  if(!ok){if(carried){e.carried63=true;e.hidden=true;BODY63.carry=savedCarry;document.body.classList.add('carrying63')}return false}
  ROPE112.handled.add(hookId102(e));ROPE112.who=null;ropeGuideUI112(null);return true;
}
function ropeTick112(dt){
  if(!running||inMenu||paused)return;ROPE112.scan-=Math.min(.25,dt||0);if(ROPE112.scan>0)return;ROPE112.scan=.2;
  if(!hangOn109()||P.dead||SURV63.pending){ROPE112.who=null;ropeGuideUI112(null);return}
  if(HANG109.on||CINE84.on){ropeGuideUI112(null);return}
  const carrying=BODY63.carry?.living63&&carryEntity63();if(carrying)ropeTrack112(carrying);
  let e=ropeSubject112();if(!e){ROPE112.who=null;const nearby=villagers().filter(o=>ropePerson112(o)&&!ROPE112.handled.has(hookId102(o))&&Math.hypot(o.x-P.x,o.z-P.z)<12).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));if(nearby[0])ropeTrack112(nearby[0]);e=ropeSubject112()}
  ropeGuideUI112(e);if(e&&!(typeof st116RopeHold==='function'&&st116RopeHold(e)))ropeArrive112(e);/* v116 claudeB: arriving asks first */
}
function ropeReset112(){Object.assign(ROPE112,{who:null,anchor:null,tree:null,gen:-1,scan:0});ROPE112.handled.clear();ropeGuideUI112(null)}
HH.on('tick:after',ropeTick112,{id:'codex/rope112:guide',owner:'codex',order:30050});
HH.on('combat:ko',ev=>{const e=who105(ev?.listener||ev?.defender);if(e)ropeTrack112(e)},{id:'codex/rope112:knockout',owner:'codex',order:30050});
HH.on('startGame:before',ropeReset112,{id:'codex/rope112:reset',owner:'codex',order:-30050});
HH.on('extLoad:before',ropeReset112,{id:'codex/rope112:load-reset',owner:'codex',order:-30050});
HH.on('extSave:filter',d=>{const e=ropeSubject112();d.ropeGuide112=e?{who:hookId102(e)}:null;return d},{id:'codex/rope112:save',owner:'codex',order:30050});
HH.on('extLoad:after',d=>{const id=d?.ropeGuide112?.who;if(typeof id==='string'&&id.length<160){ROPE112.who=id;ROPE112.gen=startGeneration105}},{id:'codex/rope112:load',owner:'codex',order:30050});

// Triple ArrowUp (keyboard) is a reversible presentation preference; it never clears world/save data. On the controller
// the clear display is in the Menu hub (048), and hold View gives the lighter clean view (035): the body controls.
const CLEAR112={on:false,count:0,at:0,holster:false};
function clearTapReset112(){CLEAR112.count=0;CLEAR112.at=0}
function clearDisplaySync112(){document.body.classList.toggle('clearDisplay112',!!(CLEAR112.on&&running&&!inMenu&&!IN.on&&!CAS.on&&!CINE84.on&&!CINE69.scene&&!(typeof TVC78!=='undefined'&&TVC78.on)))}
function clearDisplay112(on){CLEAR112.on=!!on;clearDisplaySync112()}
function clearTap112(){
  const now=cbNow();if(now-CLEAR112.at>.65){CLEAR112.count=0;CLEAR112.holster=CB.holster}
  CLEAR112.at=now;CLEAR112.count++;if(CLEAR112.count<3)return false;
  CB.holster=CLEAR112.holster;clearDisplay112(!CLEAR112.on);clearTapReset112();return true;
}
addEventListener('keydown',ev=>{if(ev.code!=='ArrowUp'||ev.repeat||!running||inMenu||bmOn||CAS.on||CINE84.on||CINE69.scene||ev.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(clearTap112()){ev.preventDefault();ev.stopImmediatePropagation()}},true);
addEventListener('blur',clearTapReset112);
HH.on('render:before',clearDisplaySync112,{id:'codex/clear112:modal',owner:'codex',order:30050});
HH.on('startGame:before',()=>{clearTapReset112();clearDisplay112(false)},{id:'codex/clear112:reset',owner:'codex',order:30050});
const st112=document.createElement('style');st112.id='codex-rope-clear112';st112.textContent=`
#ropeGuide112{position:fixed;z-index:6;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 88px);transform:translateX(-50%);max-width:min(80vw,600px);padding:8px 14px;border:1px solid #c9a24f;border-radius:10px;background:#17120eeb;color:#f3ead2;font:16px/1.35 Georgia,serif;text-align:center;pointer-events:none}
#ropeGuide112[hidden]{display:none!important}
body.clearDisplay112 > :not(#gl):not(dialog):not(#look):not(#screen):not(#cas):not(#cine84):not(#gate72):not(#dlg):not(#pie):not(#padGuide):not(#stw):not(#mg):not(#capture64):not(#captureBlack64):not(#cbWheel):not(#padWheel){visibility:hidden!important;pointer-events:none!important}
`;document.head.appendChild(st112);
/* ===== [CODEX v112.0] DIRECT WEAPONS, PREPARED ROPE AND CLEAR DISPLAY END ===== */



/* ===================== [BUILDBOOK v113] BEGIN · claudeA · THE BUILD BOOK, LABOUR CREWS, ROUND HOUSES, WALKED ROADS ===================== */
/* Jessie, 24 Nov 2026 (concept art "Build" book). One book holds everything the town can raise: every house lineage and level,
   dense housing, workshops, shops, offices, civic buildings, services, campus, green works, decor and furniture, walls, roads and
   the Originals' round houses. Every page is drawn from the real blueprint or prop geometry, so the sketch is the building.
   Who builds it:
     - You (free, slow: carry the pieces to the marker flag, as before).
     - A crew, paid once when the blueprint is laid. Crews walk out, fell trees and cut stone on the island, haul it to the site and
       raise the building piece by piece. They never touch the town stockpile.
       Dark Path: enslaved labour (no wages, but each worker eats a ration from the stockpile every working day and works slowly if
       none is there; only while slavery is allowed), Originals (wage set by how the law treats them), settler convicts (cheap).
       First Light: townsfolk (paid well) and Originals (paid a lot more). No enslaved labour.
       Creative: every crew is free.
   Round houses: free to place in Creative. In a story, an Original must agree first. On the Dark Path that means a captured or
   bonded Original you ask; they direct the work, and the labour is the enslaved (while slavery is allowed) or Originals at the
   wage the law sets. Settlers cannot raise them, and neither can you.
   Roads: pick a road in the book, a blue marker is set at your feet, walk the route, and finish. The road follows the way you walked.
   Town View keeps every tool; its sheets are restyled as drafting blueprints and its plans use the same crews.
   Edits outside this block, all tagged "v113 claudeA": bpCost skips free pieces, constructTick draws crew materials from the
   site and builds only while the crew is there, buildAI leaves crew sites alone, planNeedsRoad exempts round houses, and the
   first-person ghost is the green blueprint frame. */
const BB113={tab:'house',sel:null,crew:{},sites:{},who:new Map(),isl:{asked:false,by:'',day:-1},sk:new Map(),walk:null,pending:null,t:0,mmLast:0,tvCrew:'self'};
const BB_RAW113={log:'log',planks:'log',stake:'log',thatch:'log',cobble:'cobble',dirt:'dirt'};
const bbH113=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bbFree113(){return isCreative()||S.buildCost==='free'||!!S.cheatBuild}
function bbDark113(){try{const r=city112()?.route();if(r&&r.current==='darkPath')return true}catch(_){}try{return!!(dpReady107()&&DP107.active())}catch(_){return false}}

function bbLaws113(){let slavery='allowed',orig='criminal';try{const C=city112();if(C)slavery=C.laws().slavery}catch(_){}try{const r=CAMP70&&CAMP70.dark&&CAMP70.dark.rule;if(r&&r.originals)orig=r.originals}catch(_){}return{slavery,orig}}
function bbUid113(e){try{const u=uid68(e);if(u!=null&&u!=='')return String(u)}catch(_){}return 'n:'+(e&&e.v?e.v.name:'?')}
function bbGroup113(e){if(!e||e===P||!e.v||e.dead)return null;try{if(enslaved72(e))return'enslaved'}catch(_){}
  let g=null;try{g=groupOf112(e)}catch(_){}if(g==='enslaved')return'enslaved';if(e.v.native63||g==='originals')return'originals';if(g==='crew')return'settlers';return'settlers'} /* [119.4 O-4] the people who came with you can be hired, as the Bible has it */
const BB_NOJOB113=new Set(['guard','constable','reeve']);
function bbCanWork113(e){const v=e&&e.v;if(!v||e.dead||e===P||e.type!=='villager')return false;if((v.age??30)<14||v.sick>0||v.captive||e.hold63||e.surr||e.carried63||v.departure69||e._dyT!==undefined)return false;
  if(v.job&&BB_NOJOB113.has(v.job.k))return false;try{if(groupOf(e)==='crown')return false}catch(_){}return true}
/* 1.12.2: people the story is using right now (the watcher at the landing, an interpreter walking with you, someone
   following you) are not free to be hired */
function bbStoryBusy113(e){const v=e&&e.v;if(!v)return true;if(v.follow13||v.report||['watch18','flee18','interpret18','moving19'].includes(v.cur))return true;
  try{const c=HH.contact18&&HH.contact18.state(),u=String(uid68(e));if(c&&(String(c.following)===u||String(c.scout)===u&&(c.phase==='watching'||c.phase==='fleeing')))return true}catch(_){}return false}
function bbPool113(g){return villagers().filter(e=>bbGroup113(e)===g&&bbCanWork113(e)&&!bbStoryBusy113(e)&&!BB113.who.has(bbUid113(e)))}
function bbPieces113(id){const d=BP_DEF[id];if(!d)return 0;if(d._bbN113==null)d._bbN113=d.gen().length;return d._bbN113}
function bbCrewSize113(id){return Math.max(2,Math.min(6,Math.round(bbPieces113(id)/45)))}
function bbFee113(id,mul){if(!mul||bbFree113())return 0;return Math.max(2,Math.round((4+bbPieces113(id)*.15)*mul))}
function bbPurse113(){return Math.max(0,Math.round(town.coin||0))+Math.max(0,Math.round(law.purse||0))}
function bbPay113(n){if(n<=0)return true;if(bbPurse113()<n)return false;const t=Math.min(n,Math.max(0,town.coin||0));town.coin-=t;law.purse-=n-t;try{ledger('labour',n)}catch(_){}return true}
/* ---------- the round house: the Originals' own way of building (rebuildHouse81 geometry), as a plan ---------- */
Object.assign(BP_ITEM,{dirt:'dirt',grass:'dirt',cl_red:'thatch'});Object.assign(BP_COL,{dirt:[.55,.4,.26],grass:[.42,.62,.3],cl_red:[.72,.26,.22],cpath:[.6,.58,.54]});
function bbIslGen113(){const L=[],O=2,put=(u,y,v,n)=>L.push([u+O,y,v+O,n]);
  for(let v=-2;v<=N81+1;v++)for(let u=-2;u<=N81+1;u++){const d=Math.hypot(u-MID81,v-MID81),inside=islInside81(u,v),door=u===MID81&&v===N81-1,lane=u===MID81&&v>=N81-1;if(d>BERMR81+.8&&!lane)continue;
    if(inside||door){put(u,-1,v,'cpath');put(u,2,v,door?'beam':(v%2?'slate':'beam'));put(u,3,v,'dirt');continue}
    if(lane){put(u,-1,v,'cpath');continue}
    if(d<=WALLR81){const face=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>islInside81(u+a,v+c));for(let y=0;y<=2;y++)put(u,y,v,face&&y<=1?(y===0&&v<=3?'cl_red':'plaster'):'cobble');put(u,3,v,'dirt');continue}
    if(d<=WALLR81+.6){put(u,0,v,'dirt');put(u,1,v,'grass')}else if(d<=BERMR81+.5)put(u,0,v,'grass')}
  return L}
defPlan('isl_round','Island Round House','isl',13,13,'The Originals build low and round: dry stone walls with a clay face, a timber and slate roof under a turf cap, and an earth berm that keeps the wind and the heat out. A hearth in the middle and four beds around it.',bbIslGen113,
  {beds:4,tier:1,rent:.8,lv:1,h:6,theme:'Originals',mark:[6,12],fin:[['door',6,10,0,0],['hearth',6,6,0,0],['bed',4,5,0,0],['bed',8,5,0,0],['bed',5,4,0,1],['bed',7,6,0,0],['jars81',7,4,0,0]],
   postFin(bp,d,lot){if(!lot||lot.player)return;for(const p of props.filter(p=>p.lot===lot.id&&p.tid==='housedoor'))removeProp(p,false);bpProp2(bp,'housedoor',6,10,0,0);const a=lotAnchor(lot);if(a){a.room=houseRoom(a);a.cap=d.beds}}});
/* built round houses wear the same hand-made Originals art as the Vale homes (islMesh81): the turf cap and berm are hidden from the
   terrain smoother, which would otherwise draw them as a brown hill, and the mesh is turned to face the door */
function bbIslSkin113(l){try{const b=lotBP(l),rot=b.rot&3;const h={x:b.x0+2,z:b.z0+2,W:N81,D:N81,y:l.y,blocks:bpBuildList('isl_round',rot,b.x0,b.z0,b.base).map(q=>[q[0],q[1],q[2],q[3]]),style81:'isl',broken81:0,doorA81:[0,-Math.PI/2,Math.PI,Math.PI/2][rot],name:l.name};
  let hash=2166136261;for(const[x,y,z]of h.blocks)hash=Math.imul(hash^get(x,y,z),16777619);const sig='bb113isl:'+l.id+':'+rot+':'+(hash>>>0)+':'+islPropsSig81(h);
  return{sig,lot:{id:113000+l.id,x:h.x,z:h.z,W:h.W,D:h.D,rot:0,y:h.y,state:'done',isl81:h,islSig81:sig},st:null,d:null,cells:islHideCells81(h)}}catch(_){return null}}
{const old=valeSkins63;let key='',mine=[],src=null,out=[];valeSkins63=function(){const r=old.apply(this,arguments);try{const L=lots.filter(l=>l.plan==='isl_round'&&l.state==='done');const k=worldVer+':'+L.map(l=>l.id).join(',');
    if(k!==key){key=k;for(const it of mine)for(const i of it.cells)VALE_ART63.cells.delete(i);const before=new Set(mine.flatMap(it=>it.cells));mine=L.map(bbIslSkin113).filter(Boolean);src=null;
      const seen=new Set();for(const it of mine)for(const i of it.cells)before.delete(i)||seen.add(i);for(const i of[...before,...seen]){const y=(i/(SX*SZ))|0,rr=i-y*SX*SZ,z=(rr/SX)|0,x=rr-z*SX;dirtyChunks.add((x>>4)+(z>>4)*NCX)}}
    for(const it of mine)for(const i of it.cells)VALE_ART63.cells.add(i);if(!mine.length)return r;if(r!==src){src=r;out=r.concat(mine)}return out}catch(_){return r}}}
function bbIslOpen113(){if(isCreative())return{ok:true};if(!BB113.isl.asked)return{ok:false,why:bbDark113()?'Capture an Original, then ask them to raise round houses for you.':'Ask one of the Originals to show your people how they build.'};return{ok:true}}
/* ---------- crews ---------- */
function bbCrewOpts113(id){const d=BP_DEF[id],dark=bbDark113(),free=bbFree113(),L=bbLaws113(),out=[];const isl=d&&d.cat==='isl';const need=bbCrewSize113(id);
  const add=(k,label,sub,mul,ok,why,n)=>out.push({k,label,sub,mul,ok,why:ok?'':why,n:Math.min(n,need),fee:bbFee113(id,mul)});
  if(!isl||free)add('self','Build it yourself','Free. Gather the materials and carry every piece to the marker flag.',0,true,'',1);
  if(dark||free){const n=bbPool113('enslaved').length,allowed=L.slavery==='allowed'||free;
    add('enslaved','Enslaved labour',(isl&&BB113.isl.by?BB113.isl.by+' shows them how. ':'')+'No wages. Each worker eats a ration from the stockpile every working day, and works slowly when there is none.',0,allowed&&n>0,!allowed?'Slavery is abolished. Nobody can be forced to build.':'Nobody is held in bondage.',n)}
  {const n=bbPool113('originals').length;const mul=free?0:dark?({criminal:.6,law:1,protected:1.5}[L.orig]||1):3;
    const sub=dark?({criminal:'The law treats them as criminals, so they are pressed into work for a pittance.',law:'Judged by the act: they are paid an ordinary wage.',protected:'Under the Crown’s protection: they must be paid fairly.'}[L.orig]||''):'Island builders. They know this land, and they do not work cheaply for newcomers.';
    add('originals',isl?'Originals raise it':'Hire Originals',sub,mul,n>0,'No Originals are free to work.',n)}
  if(!isl||free){const n=bbPool113('settlers').length;add('settlers',dark?'Settler convicts':'Hire townsfolk',dark?'Prisoners off the ships, worked for their keep and a few coins.':'Your shipmates and the free townsfolk, for honest wages.',dark?.6:2,n>0,'No settlers are free to work.',n)}
  return out}
function bbAssign113(bp,k,fee){const d=BP_DEF[bp.type];if(!bp||!d)return;if(k==='self'){bp.auto=false;const l=bp.lot?lotOf(bp.lot):null;if(l){l.auto=false;l.manual=true}return}
  const f=planFoot(bp),cx=f.x0+f.w/2,cz=f.z0+f.h/2;const pool=bbPool113(k).sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz)).slice(0,bbCrewSize113(bp.type));
  bp.auto=true;const l=bp.lot?lotOf(bp.lot):null;if(l){l.auto=true;l.manual=false}
  BB113.sites[bp.id]={k,label:d.label,who:pool.map(bbUid113),names:pool.map(e=>e.v.name),mat:{log:0,cobble:0},fee:fee||0,day:dayCount,lead:d.cat==='isl'?BB113.isl.by:''};
  bbWho113();for(const e of pool){e.v.bb113=null;e.v.gk=null;e.v.path=null}
  try{HH.run('buildbook:crew',{site:bp.id,plan:bp.type,crew:k,workers:pool.length})}catch(_){}}
function bbWho113(){BB113.who.clear();for(const id in BB113.sites)for(const u of BB113.sites[id].who)BB113.who.set(u,+id)}

/* used by constructTick (v113 claudeA edit) */
function bbTake113(bp,it){const s=BB113.sites[bp.id];if(!s||s.k==='self')return stockTake(it);if(bbFree113())return true;const raw=BB_RAW113[it]||'log';if(raw==='dirt')return true;
  if((s.mat[raw]||0)>=1){s.mat[raw]--;return true}s.need=raw;return false}
function bbRate113(bp,rate){const s=BB113.sites[bp.id];if(!s||s.k==='self')return rate;const n=crewN(bp);if(!n)return 0;return(.5+bp.list.length/500)*n*(s.k==='enslaved'&&s.hungry===dayCount?.45:1)}
function bbOwned113(bp){const s=BB113.sites[bp.id];return!!(s&&s.k!=='self')}
/* materials still to come for a site, per raw */
function bbLeft113(bp){const o={log:0,cobble:0};for(let i=0;i<bp.list.length;i++){if(bp.done[i])continue;const r=BB_RAW113[bp.list[i][4]];if(r==='log'||r==='cobble')o[r]+=EFF_AUTO}o.log=Math.ceil(o.log);o.cobble=Math.ceil(o.cobble);return o}
function bbTree113(cx,cz,taken){let best=null,bd=1e9;for(let k=0;k<treeCanopies.length;k++){const t=treeCanopies[k];if(t.sacred81)continue;const x=Math.floor(t.x),z=Math.floor(t.z);const d=Math.hypot(x-cx,z-cz);if(d>46||d>=bd)continue;
    if(taken.has(x+','+z)||lotAt[x+z*SX]||roadG[x+z*SX])continue;if((VALE63.structures||[]).some(h=>Math.hypot(x-(h.x+h.W/2),z-(h.z+h.D/2))<11))continue;
    const y=t.y+1;let sp=null;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(standOK(x+dx,y,z+dz)){sp={tx:x,ty:y,tz:z,sx:x+dx,sy:y,sz:z+dz,tree:1};break}if(sp){best=sp;bd=d}}return best}
/* stone: exposed rock if there is any, otherwise the crew opens a quarry pit near the site. It strips the topsoil, then cuts stone,
   widening the pit rather than digging a deep hole, and the cut columns stay as a visible quarry. */
const BB_SOIL113=new Set([GRASS,DIRT,SAND]);
function bbStoneBelow113(x,z,d){const g=groundY(x,z);for(let y=g;y>=Math.max(1,g-d);y--)if(world[IDX(x,y,z)]===STONE)return y;return -1}
function bbQuarry113(s,cx,cz){if(s.q&&!lotAt[s.q.x+s.q.z*SX])return s.q;let best=null,bs=-1e9;for(let r=9;r<=34;r+=2)for(let a=0;a<6.28;a+=.45){const x=Math.floor(cx+Math.cos(a)*r),z=Math.floor(cz+Math.sin(a)*r);if(x<6||z<6||x>=SX-6||z>=SZ-6)continue;
    let ok=true;for(let dz=-4;dz<=4&&ok;dz++)for(let dx=-4;dx<=4;dx++){const i=(x+dx)+(z+dz)*SX;if(lotAt[i]||roadG[i]||roadT[i]){ok=false;break}}if(!ok)continue;const g=groundY(x,z);if(g<SEA+2||world[IDX(x,g+1,z)]===WATER)continue;
    const st=bbStoneBelow113(x,z,4);if(st<0)continue;const score=-(g-st)*3-r*.25-Math.abs(groundY(x+2,z)-g)-Math.abs(groundY(x,z+2)-g);if(score>bs){bs=score;best={x,z,g0:g,r:1}}}
  s.q=best;return best}
function bbStone113(cx,cz,taken,s){const a=stoneSpots(cx,cz,40).filter(q=>!taken.has(q.tx+','+q.tz)&&!lotAt[q.tx+q.tz*SX]&&!roadG[q.tx+q.tz*SX]);if(a.length){a.sort((p,q)=>Math.hypot(p.tx-cx,p.tz-cz)-Math.hypot(q.tx-cx,q.tz-cz));return a[Math.min(a.length-1,(Math.random()*4)|0)]}
  const Q=s&&bbQuarry113(s,cx,cz);if(!Q)return null;
  for(let tries=0;tries<4;tries++){let best=null,bh=-1e9;for(let dz=-Q.r;dz<=Q.r;dz++)for(let dx=-Q.r;dx<=Q.r;dx++){const x=Q.x+dx,z=Q.z+dz;if(taken.has(x+','+z))continue;const g=groundY(x,z);if(g<Q.g0-3||g<SEA+1)continue;if(bbStoneBelow113(x,z,4)<0)continue;
      let sp=null;for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+ox,Z=z+oz,G=groundY(X,Z);if(G<0)continue;if(standOK(X,G+1,Z)&&G>=g){sp={sx:X,sy:G+1,sz:Z};break}}
      if(!sp)for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+ox,Z=z+oz,G=groundY(X,Z);if(G>=0&&standOK(X,G+1,Z)){sp={sx:X,sy:G+1,sz:Z};break}}
      if(sp&&g+Math.random()*.5>bh){bh=g;best={tx:x,ty:g,tz:z,...sp,quarry:1}}}
    if(best)return best;if(Q.r>=3)return null;Q.r++}return null}
function bbCut113(sp,raw){if(raw==='log'){const k=treeCanopies.findIndex(t=>Math.floor(t.x)===sp.tx&&Math.floor(t.z)===sp.tz);if(k<0)return 3;const n=Math.max(3,Math.min(8,treeCanopies[k].h|0));grdFellTree(k);worldVer++;try{sfx.brk&&sfx.brk(LOG)}catch(_){}return n}
  if(lotAt[sp.tx+sp.tz*SX]||roadG[sp.tx+sp.tz*SX])return 1;let g=groundY(sp.tx,sp.tz),n=0;
  for(let k=0;k<2&&g>1&&BB_SOIL113.has(world[IDX(sp.tx,g,sp.tz)]);k++){if(pcell.has(IDX(sp.tx,g+1,sp.tz)))break;setBlock(sp.tx,g,sp.tz,AIR);g--}
  if(world[IDX(sp.tx,g,sp.tz)]===STONE&&get(sp.tx,g-1,sp.tz)&&!pcell.has(IDX(sp.tx,g+1,sp.tz))){setBlock(sp.tx,g,sp.tz,AIR);n=3;try{sfx.brk&&sfx.brk(STONE)}catch(_){}}
  try{const i=sp.tx+sp.tz*SX,ng=groundY(sp.tx,sp.tz);if(ng>=0)terrainHeights[i]=ng}catch(_){}
  return n||1}
/* the crew's day: hooked into the villager day through civicWant/civicCase */
function bbWork113(e,dt){const v=e.v,sid=BB113.who.get(bbUid113(e)),s=sid!=null&&BB113.sites[sid],bp=s&&bps.find(q=>q.id===sid);if(!bp)return false;
  const f=planFoot(bp),cx=f.x0+f.w/2,cz=f.z0+f.h/2,R=Math.max(f.w,f.h)/2,label=BP_DEF[bp.type].label;const st=v.bb113||(v.bb113={ph:'pick',t:0});
  if(s.k==='enslaved'&&v.bbDay113!==dayCount){v.bbDay113=dayCount;v.bbFed113=bbFree113()||eatFromStock();if(!v.bbFed113)s.hungry=dayCount}
  const slow=s.k==='enslaved'&&v.bbFed113===false,idx=s.who.indexOf(bbUid113(e));
  const site=()=>({goal:nearGoal(cx,cz,bp.base,R+2.2),gx:Math.floor(cx),gy:bp.base,gz:Math.floor(cz)});
  if(st.ph==='pick'){const left=s.left||bbLeft113(bp);s.left=left;const want=r=>(left[r]||0)>(s.mat[r]||0);
    const blocked=bp.wait&&s.need&&want(s.need);let raw=null;
    if(blocked)raw=s.need;else if(idx%2===0){raw=want('log')&&(s.mat.log||0)<=(s.mat.cobble||0)+2||!want('cobble')?(want('log')?'log':null):'cobble'}
    if(raw&&!bbFree113()){st.raw=raw;st.ph='find'}else{st.ph='build';st.t=0}}
  if(st.ph==='build'){const d=Math.hypot(cx-e.x,cz-e.z);
    if(d>R+3){const r=goTo(e,'bb113s'+bp.id,site,dt);if(r!=='arrived'){v.act='Walking to the '+label+' site';if(r==='fail'){st.fail=(st.fail||0)+1;if(st.fail>4){e.x=cx+R+1.5;e.z=cz;e.y=bp.base+.05;st.fail=0}}return true}}
    e.working=true;v.act=(slow?'Hungry, building slowly: ':'Building the ')+label;faceTo(e,cx-e.x,cz-e.z,8,dt);bp.crew=bp.crew||{};bp.crew['bb'+bbUid113(e)]=town.simT;
    st.t+=dt;if(st.t>5){st.t=0;s.left=bbLeft113(bp);st.ph='pick'}if(Math.random()<dt*1.2)burstCol(cx+(Math.random()-.5)*f.w,bp.base+.5+Math.random()*2.5,cz+(Math.random()-.5)*f.h,[.7,.58,.4],1,1.2);return true}
  if(st.ph==='find'){BB113.taken=BB113.taken||new Set();const sp=st.raw==='log'?bbTree113(cx,cz,BB113.taken):bbStone113(cx,cz,BB113.taken,s);
    if(!sp){s.short=st.raw;v.act='No '+(st.raw==='log'?'trees':'stone')+' left near the '+label;st.ph='build';st.t=0;return true}
    s.short=null;st.spot=sp;st.key=sp.tx+','+sp.tz;BB113.taken.add(st.key);st.ph='go';st.t=0}
  if(st.ph==='go'){const sp=st.spot;v.act=st.raw==='log'?'Going to fell a tree for the '+label:'Going to cut stone for the '+label;
    const r=goTo(e,'bb113g'+sp.sx+'_'+sp.sz,()=>({goal:id=>id===IDX(sp.sx,sp.sy,sp.sz),gx:sp.sx,gy:sp.sy,gz:sp.sz}),dt);
    if(r==='arrived'||Math.hypot(sp.sx+.5-e.x,sp.sz+.5-e.z)<1.3){st.ph='cut';st.t=0}else if(r==='fail'){BB113.taken.delete(st.key);st.fail=(st.fail||0)+1;st.ph=st.fail>3?'build':'find';if(st.fail>3)st.fail=0}return true}
  if(st.ph==='cut'){const sp=st.spot;e.working=true;v.act=(slow?'Hungry, ':'')+(st.raw==='log'?'Felling a tree':'Cutting stone');faceTo(e,sp.tx+.5-e.x,sp.tz+.5-e.z,8,dt);st.t+=dt*(slow?.45:1);
    if(Math.random()<dt*3)burstCol(sp.tx+.5,sp.ty+.6+(st.raw==='log'?Math.random()*2:0),sp.tz+.5,st.raw==='log'?[.6,.45,.25]:[.62,.62,.6],1,1.6);
    if(st.t>(st.raw==='log'?7:5)){st.load=bbCut113(sp,st.raw);BB113.taken.delete(st.key);st.ph='haul'}return true}
  if(st.ph==='haul'){v.act='Hauling '+(st.raw==='log'?'logs':'stone')+' to the '+label;const r=goTo(e,'bb113h'+bp.id,site,dt);
    if(r==='arrived'||r==='fail'||Math.hypot(cx-e.x,cz-e.z)<R+3){s.mat[st.raw]=(s.mat[st.raw]||0)+(st.load||0);st.load=0;s.need=null;bp.wait=null;st.ph='pick'}return true}
  st.ph='pick';return true}
/* 1.12.2: a hired crew works through the night until the building is done (villagers have no sleep need to break) */
HH.on('civicWant:filter',function(b,e,want,hr){try{if(!e||!e.v||!BB113.who.size)return b;if(!['work','idle','social','park','isl81','service66','sleep','home','eat','commons63'].includes(b))return b;if(bbStoryBusy113(e))return b;const id=BB113.who.get(bbUid113(e));if(id==null||!bps.some(q=>q.id===id))return b;if(!bbCanWork113(e))return b;return'bb113'}catch(_){return b}},{id:'claudeA-bb113-want',owner:'claudeA',order:99113});
HH.on('civicCase:filter',function(r,e,dt){try{if(!e||!e.v||e.v.cur!=='bb113')return r;return bbWork113(e,dt)||r}catch(_){return r}},{id:'claudeA-bb113-case',owner:'claudeA',order:113});
/* ---------- ask for round houses ---------- */
function bbCaptured113(e){try{if(enslaved72(e))return true}catch(_){}try{if(groupOf112(e)==='enslaved')return true}catch(_){}return!!(e.hold63||e.v.captive||e.surr)}
function bbAskIsl113(e){const dark=bbDark113(),L=bbLaws113(),nm=e.v.name;BB113.isl={asked:true,by:nm,day:dayCount};
  const lab=dark?(L.slavery==='allowed'?nm+' will direct the enslaved, stone by stone.':'Slavery is abolished, so '+nm+'’s people must be paid to raise them.')+' '+({criminal:'The law treats Originals as criminals, so their labour comes cheap.',law:'Originals are judged by the act, so they work for an ordinary wage.',protected:'Originals are under the Crown’s protection and must be paid fairly.'}[L.orig]||''):'They will build for wages, and they are not cheap.';
  panel70('Round houses',(dark?'<p>You tell '+bbH113(nm)+' you want houses raised the island way: round, walled in dry stone, roofed in timber and turf.</p><p>'+bbH113(nm)+' looks at the ropes, then at the hill, and says nothing for a long time. Then: "'+bbH113(st114RoundQ(e,1))+'"</p>':'<p>You ask '+bbH113(nm)+' how the island houses are built.</p><p>"'+bbH113(st114RoundQ(e,0))+'"</p>')+'<p class="small">'+bbH113(lab)+' Round houses are now in the Build Book under Housing.</p>',[['bbIslOk113','Close',()=>closePanel()]]);
  try{HH.run('buildbook:roundHouses',{by:nm,dark,day:dayCount})}catch(_){}}
HH.on('actionsFor:filter',function(a){try{if(bmOn||BB113.isl.asked||isCreative())return a;const e=tgtEnt;if(!e||!e.v||!e.v.native63||e.dead||!nearStoryActor69(e)&&!bbCaptured113(e))return a;
  if(bbDark113()?bbCaptured113(e):true)a.push({n:bbDark113()?'Order round houses':'Ask about round houses',ic:'',fn:()=>bbAskIsl113(e)})}catch(_){}return a},{id:'claudeA-bb113-ask',owner:'claudeA',order:113});
/* ---------- ink sketches drawn from the real geometry ---------- */
const BB_INK113='#3b2717';
function bbTone113(c,k){const l=Math.min(1,(.3*c[0]+.59*c[1]+.11*c[2])*k*1.1+.08);const w=.35;return'rgb('+Math.round((86+160*l)*(1-w)+c[0]*255*w*l*1.2)+','+Math.round((60+150*l)*(1-w)+c[1]*255*w*l*1.1)+','+Math.round((38+118*l)*(1-w)+c[2]*255*w*l)+')'}
function bbSketch113(key,W,H){const ck=key+'|'+W;if(BB113.sk.has(ck))return BB113.sk.get(ck);const cv=document.createElement('canvas'),dpr=2;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const boxes=[];const[kind,id]=key.split(':');
  if(kind==='p'){const d=BP_DEF[id];if(d){const L=d.gen(),seen=new Map();for(const[u,y,v,n]of L){if(n==='air')continue;seen.set(u+','+y+','+v,n)}
      for(const[k,n]of seen){const[u,y,v]=k.split(',').map(Number);const top=!seen.has(u+','+(y+1)+','+v),fr=!seen.has(u+','+y+','+(v+1)),rt=!seen.has((u+1)+','+y+','+v);if(!top&&!fr&&!rt)continue;boxes.push({x:u,y,z:v,w:1,h:1,d:1,c:BP_COL[n]||[.7,.7,.7],n,top,fr,rt})}}}
  else if(kind==='r'){const t=PROP_TYPES[id];if(t)for(const q of t.parts||[]){const[x,y,z,w,h,d,c]=q;boxes.push({x:x-w/2,y:y-h/2,z:z-d/2,w,h,d,c:c||[.7,.7,.7],top:1,fr:1,rt:1})}}
  const pr=(x,y,z)=>[(x-z)*.866,(x+z)*.5-y];
  if(kind==='road'){bbRoadSketch113(g,W,H,RT[+id]);}
  else if(boxes.length){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const b of boxes)for(const[px,py]of[pr(b.x,b.y,b.z+b.d),pr(b.x+b.w,b.y,b.z),pr(b.x,b.y+b.h,b.z),pr(b.x+b.w,b.y+b.h,b.z+b.d),pr(b.x+b.w,b.y,b.z+b.d)]){x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py)}
    const s=Math.min((W-10)/(x1-x0||1),(H-10)/(y1-y0||1),kind==='r'?60:40),ox=W/2-(x0+x1)/2*s,oy=H/2-(y0+y1)/2*s;
    boxes.sort((a,b)=>(a.x+a.w/2+a.z+a.d/2)-(b.x+b.w/2+b.z+b.d/2)||a.y-b.y);g.lineJoin='round';g.lineCap='round';const lw=Math.max(.45,Math.min(1.3,s*.07));
    const P2=(x,y,z)=>{const[px,py]=pr(x,y,z);return[ox+px*s,oy+py*s]};
    const fill=(pts,col)=>{g.beginPath();pts.forEach((q,i)=>{const[px,py]=P2(...q);i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=.6;g.stroke()};
    const ink=(a,b,wd)=>{const[x0,y0]=P2(...a),[x1,y1]=P2(...b);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineWidth=wd;g.stroke()};
    const vox=kind==='p'?new Map(boxes.map(b=>[b.x+','+b.y+','+b.z,b])):null;
    const COURSE=/^(log|logx|logz|planks|cobble|stone_brick|brick|beam|shingle|slate|stake|wfloor|tfloor|plaster)$/;const same=(x,y,z,b,f)=>{if(!vox)return false;const o=vox.get(x+','+y+','+z);return!!(o&&o.c===b.c&&o[f])};
    const faint=(a,b2,bx)=>{if(!COURSE.test(bx.n||''))return;const k=g.strokeStyle;g.strokeStyle='rgba(52,33,18,.3)';ink(a,b2,lw*.55);g.strokeStyle=k};
    for(const b of boxes){const{x,y,z,w,h,d,c}=b,X=x+w,Y=y+h,Z=z+d;g.strokeStyle='rgba(52,33,18,.85)';
      if(b.top){fill([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],bbTone113(c,1));g.strokeStyle='rgba(52,33,18,.8)';
        if(!same(x-1,y,z,b,'top'))ink([x,Y,z],[x,Y,Z],lw);else if(/^(logz)$/.test(b.n||''))faint([x,Y,z],[x,Y,Z],b);if(!same(x,y,z-1,b,'top'))ink([x,Y,z],[X,Y,z],lw);else if(/^(logx|shingle|slate|planks|wfloor)$/.test(b.n||''))faint([x,Y,z],[X,Y,z],b);if(!same(x+1,y,z,b,'top'))ink([X,Y,z],[X,Y,Z],lw);if(!same(x,y,z+1,b,'top'))ink([x,Y,Z],[X,Y,Z],lw)}
      if(b.fr){fill([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],bbTone113(c,.74));
        if(!same(x-1,y,z,b,'fr'))ink([x,y,Z],[x,Y,Z],lw);if(!same(x+1,y,z,b,'fr'))ink([X,y,Z],[X,Y,Z],lw);if(!same(x,y-1,z,b,'fr'))ink([x,y,Z],[X,y,Z],lw);else faint([x,y,Z],[X,y,Z],b);if(/^(cobble|stone_brick|brick)$/.test(b.n||'')&&same(x-1,y,z,b,'fr')&&(y&1))faint([x,y,Z],[x,Y,Z],b);if(!same(x,y+1,z,b,'fr'))ink([x,Y,Z],[X,Y,Z],lw);
        if(vox&&((x+y*3)%4===0)){g.strokeStyle='rgba(52,33,18,.22)';ink([x+.25,y+.2,Z],[x+.75,y+.2,Z],lw*.7)}}
      if(b.rt){fill([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],bbTone113(c,.56));g.strokeStyle='rgba(52,33,18,.85)';
        if(!same(x,y,z-1,b,'rt'))ink([X,y,z],[X,Y,z],lw);if(!same(x,y,z+1,b,'rt'))ink([X,y,Z],[X,Y,Z],lw);if(!same(x,y-1,z,b,'rt'))ink([X,y,z],[X,y,Z],lw);else faint([X,y,z],[X,y,Z],b);if(!same(x,y+1,z,b,'rt'))ink([X,Y,z],[X,Y,Z],lw);
        g.strokeStyle='rgba(52,33,18,.28)';ink([X,y+.15,z+.2],[X,y+.85,z+.8],lw*.6)}}
    /* a hand-drawn ground line under the sketch */
    g.strokeStyle='rgba(59,39,23,.35)';g.lineWidth=1;g.beginPath();const gy=oy+y1*s+3;for(let i=0;i<=12;i++){const px=W*.12+i*W*.76/12;g[i?'lineTo':'moveTo'](px,gy+Math.sin(i*1.7)*1.2)}g.stroke()}
  const url=cv.toDataURL();BB113.sk.set(ck,url);return url}
function bbRoadSketch113(g,W,H,T){if(!T)return;const w=Math.min(26,6+T.w*5),stone=T.blk==='cobble';g.lineCap='round';
  const path=()=>{g.beginPath();g.moveTo(W*.08,H*.85);g.bezierCurveTo(W*.38,H*.95,W*.42,H*.2,W*.92,H*.25)};
  g.strokeStyle='rgba(59,39,23,.85)';g.lineWidth=w+3;path();g.stroke();g.strokeStyle=stone?'#c9bba0':'#c7a878';g.lineWidth=w;path();g.stroke();
  if(stone){g.setLineDash([3,3]);g.strokeStyle='rgba(59,39,23,.45)';g.lineWidth=w*.8;path();g.stroke();g.setLineDash([])}else{g.setLineDash([1,6]);g.strokeStyle='rgba(59,39,23,.4)';g.lineWidth=w*.5;path();g.stroke();g.setLineDash([])}
  if(T.mid||T.median){g.strokeStyle=T.median?'#5f7f45':'#9d9584';g.lineWidth=T.median?4:2.5;path();g.stroke()}
  g.strokeStyle='rgba(59,39,23,.55)';g.lineWidth=1;for(let i=0;i<9;i++){const x=W*(.1+i*.09),y=H*(.12+((i*37)%5)*.04);g.beginPath();g.moveTo(x,y+6);g.lineTo(x+2,y);g.moveTo(x+3,y+6);g.lineTo(x+5,y+1);g.stroke()}}
/* small ink icons for materials */
const BB_ICON113={log:'<path d="M3 13l12-7" stroke-width="5" stroke-linecap="round"/><ellipse cx="15.5" cy="5.8" rx="2.4" ry="2.6" fill="#d9c6a0"/>',planks:'<path d="M2 8h16M2 12h16" stroke-width="3.4"/>',stake:'<path d="M5 17L9 3M11 17l4-14" stroke-width="2.4"/>',
  thatch:'<path d="M3 16C6 9 9 6 10 3M8 16c1-6 2-9 2-13M13 16c-1-6-2-9-3-13M17 16c-3-7-6-10-7-13" stroke-width="1.6" fill="none"/>',cobble:'<path d="M3 14c0-4 3-6 7-6s7 2 7 6z"/>',stone:'<path d="M3 14c0-4 3-6 7-6s7 2 7 6z"/>',
  dirt:'<path d="M2 15c3-5 13-5 16 0z"/>',coin:'<circle cx="10" cy="10" r="6.5"/><path d="M10 6v8" stroke="#e9dcbf" stroke-width="1.6"/>',rope:'<path d="M4 6c4-4 8 4 12 0M4 11c4-4 8 4 12 0M4 16c4-4 8 4 12 0" stroke-width="1.8" fill="none"/>',
  stick:'<path d="M4 16L16 4" stroke-width="2.2"/>',fiber:'<path d="M5 16c2-6 4-9 5-13M10 16c0-5 1-9 3-12M15 16c-1-5-1-8 0-11" stroke-width="1.5" fill="none"/>',worker:'<circle cx="10" cy="5" r="3"/><path d="M4 18c0-6 3-8 6-8s6 2 6 8z"/>'};
function bbIcon113(k){return'<svg class="bbI" viewBox="0 0 20 20" fill="'+BB_INK113+'" stroke="'+BB_INK113+'">'+(BB_ICON113[k]||'<rect x="5" y="5" width="10" height="10" rx="2"/>')+'</svg>'}
function bbCostRow113(c){return Object.keys(c||{}).filter(k=>c[k]>0&&(ITEMS[k]||k==='coin')).map(k=>'<span class="bbC" title="'+bbH113(k==='coin'?'coins':ITEMS[k].label)+'">'+bbIcon113(k)+'<b>x'+c[k]+'</b></span>').join('')}
/* ---------- what is in the book ---------- */
const BB_TABS113=[['house','Housing'],['walls','Walls & Defenses'],['work','Work & Farms'],['svc','Services'],['tools','Tools'],['road','Roads & Paths'],['furn','Furnish & Decor'],['town','Town']];
const BB_TABICON113={house:'<path d="M3 11L12 3l9 8v10H3z"/><rect x="10" y="14" width="4" height="7" fill="#e9dcbf"/>',walls:'<path d="M3 20V7l2-3 2 3v13M9 20V7l2-3 2 3v13M15 20V7l2-3 2 3v13M2 11h20M2 16h20" fill="none" stroke-width="1.6"/>',
  work:'<path d="M12 21V8M12 9c-3-1-4-3-4-6 3 1 4 3 4 6zM12 9c3-1 4-3 4-6-3 1-4 3-4 6zM12 14c-3-1-4-3-4-6 3 1 4 3 4 6zM12 14c3-1 4-3 4-6-3 1-4 3-4 6z" stroke-width="1.2"/>',svc:'<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/>',
  tools:'<path d="M14 3l6 6-3 3-2-2-9 9-3-3 9-9-2-2z"/>',road:'<path d="M5 21c0-6 14-4 14-10S9 7 9 3" fill="none" stroke-width="3.2" stroke-linecap="round"/>',furn:'<path d="M5 3v18M5 12h8v9M13 12V7M3 21h0M15 9h6M18 9v12" fill="none" stroke-width="2"/>',
  town:'<path d="M6 21V3M6 4h12l-3 4 3 4H6" stroke-width="1.6"/>'};
function bbPlanLocked113(d){if(d.cat==='isl'){const o=bbIslOpen113();return o.ok?'':o.why}if(planLocked(d))return'Unlocks at '+TOWN_LEVELS[d.tier-1].n;return''}
function bbPropLocked113(t){if(t.id==='hall'&&town.hall)return'The town already has its hearthstone.';if(!isCreative()&&S.freeBuild62===false&&(t.lvl||1)>1&&town.level<(t.lvl||1)&&TOWN_LEVELS[(t.lvl||1)-1])return'Unlocks at '+TOWN_LEVELS[(t.lvl||1)-1].n;return''}
const BB_SKIPPROP113=new Set(['vale_record','vale_clue','bpmark','tower_svc','household','housedoor']);
function bbProps113(cats){return PROP_LIST.filter(t=>cats.includes(t.cat)&&!BB_SKIPPROP113.has(t.id)&&t.parts&&t.parts.length)}
function bbPlans113(cats){return PLAN_LIST.filter(d=>cats.includes(d.cat))}
function bbSections113(tab){const P=(title,list)=>({title,items:list.map(d=>({key:'p:'+d.id,d})).filter(x=>x.d)}),R=(title,list)=>({title,items:list.map(t=>({key:'r:'+t.id,t}))});
  const by=id=>BP_DEF[id];
  switch(tab){
  case'house':{const fam={};for(const d of bbPlans113(['home']))(fam[d.theme||'Homes']||(fam[d.theme||'Homes']=[])).push(d);
    const out=[P('Shelters & cabins',['cabin','leanto'].map(by))];for(const k in fam){const l=fam[k].filter(d=>d.id!=='cabin');if(l.length)out.push(P(k,l))}
    out.push(P('Dense housing',bbPlans113(['dense'])));out.push(P('Island round houses',[by('isl_round')]));const cr=bbPlans113(['custom']);if(cr.length)out.push(P('Rooms you drew',cr));return out}
  case'walls':return[P('Walls & towers',['palisade','tower'].map(by)),R('Traps & watch',bbProps113(['Wild']).filter(t=>t.id==='spiketrap').concat(PROP_LIST.filter(t=>t.id==='watch'||t.id==='bucket')))];
  case'work':return[P('Workshops',bbPlans113(['work'])),R('Work posts',bbProps113(['Work'])),R('Green works',bbProps113(['Green']))];
  case'svc':return[R('Village services',bbProps113(['Service']).filter(t=>t.id!=='watch'&&t.id!=='bucket')),R('Campus',bbProps113(['Campus']))];
  case'furn':return[R('Furniture',bbProps113(['Home'])),R('Decor',bbProps113(['Decor']))];
  case'town':return[P('Shops',bbPlans113(['shop'])),P('Offices',bbPlans113(['office'])),P('Civic',bbPlans113(['civic'])),R('Shop fittings',bbProps113(['Shop'])),R('Camp & town',bbProps113(['Town','Wild']).filter(t=>t.id!=='spiketrap'))];
  case'road':return[{title:'Roads & paths',items:RT.filter(t=>t&&!t.wall&&!t.hidden).map(t=>({key:'road:'+t.id,rt:t}))}];
  case'tools':return[{title:'Hand tools',items:[['room','Draw a room','Hold USE at one corner, walk to the other. Walls, door and roof are added.'],['door','Cut a door','Aim at a wall you built.'],['window','Window','Swap a wall piece for a window.'],['paint','Paint a wall','Change a whole wall to a new material.'],['sledge','Sledgehammer','Knock down what you built, a whole house, or the old stonework of ruins and walls. You are asked before a house comes down.'],['tv','Town View','The overhead drafting table: zones, wards, land, budget and every Town View tool.']].map(([k,n,dd])=>({key:'t:'+k,tool:{k,n,d:dd}}))}]}
  return[]}
function bbName113(it){return it.d?it.d.label:it.t?it.t.label:it.rt?it.rt.n:it.tool?it.tool.n:''}
function bbCostOf113(it){if(it.d)return bbPlanCost113(it.d.id,1);if(it.t)return Object.assign({},it.t.cost||{},it.t.coin?{coin:it.t.coin}:{});if(it.rt)return{coin:it.rt.cost};return{}}
function bbPlanCost113(id,eff){const c=bpPlanCost(id,eff);for(const k in c)if(!ITEMS[k]||k==='dirt')delete c[k];return c}
/* ---------- the book ---------- */
function bbCss113(){if(document.getElementById('bb113css'))return;const s=document.createElement('style');s.id='bb113css';s.textContent=`
#screen.bb113scr{background:linear-gradient(90deg,rgba(20,14,8,0) 0%,rgba(20,14,8,.25) 40%,rgba(20,14,8,.55) 100%)!important;display:flex;align-items:center;justify-content:flex-end;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
.bb113{position:relative;width:min(56rem,100%);height:min(40rem,calc(100vh - 16px));display:flex;flex-direction:column;font-family:'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif;color:#3b2717;animation:bb113in .22s ease-out}
@keyframes bb113in{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
.bbTabs{display:flex;gap:.25rem;padding:0 1.6rem 0 2.4rem;position:relative;z-index:2;margin-bottom:-.35rem}
.bbTabs button{flex:1;min-width:0;height:2.7rem;border:2px solid #4a2f1a;border-bottom:none;border-radius:.7rem .7rem 0 0;background:linear-gradient(#c9a978,#a8834f);color:#3b2717;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,240,210,.35)}
.bbTabs button svg{width:1.45rem;height:1.45rem;fill:#3b2717;stroke:#3b2717}
.bbTabs button.on{background:linear-gradient(#f0e2c2,#e3cfa6);height:3.05rem;margin-top:-.35rem}
.bbTabs button:focus-visible{outline:3px solid #f0c466;outline-offset:-3px}
.bbBook{flex:1;min-height:0;display:flex;background:#5a3920;border:2px solid #2e1d10;border-radius:1rem;padding:.55rem .55rem .7rem 1.6rem;box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 0 3px #7a5230;position:relative}
.bbBook:before{content:'';position:absolute;left:.35rem;top:1.2rem;bottom:1.2rem;width:.9rem;border-radius:.4rem;background:repeating-linear-gradient(#6d4627 0 .8rem,#4a2f1a .8rem 1rem)}
.bbPage{flex:1;min-width:0;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 40%,#f3e7cb 0%,#e8d6af 65%,#d7bf8f 100%);position:relative;overflow:hidden}
.bbL{border-radius:.5rem 0 0 .5rem;box-shadow:inset -14px 0 18px -10px rgba(80,50,20,.45)}
.bbR{border-radius:0 .5rem .5rem 0;box-shadow:inset 14px 0 18px -10px rgba(80,50,20,.45)}
.bbHead{text-align:center;font-style:italic;font-size:1.85rem;padding:.35rem 0 0;letter-spacing:.02em}
.bbHead i{font-style:normal;font-size:1rem;opacity:.7;margin:0 .5rem;vertical-align:middle}
.bbScroll{flex:1;min-height:0;overflow-y:auto;padding:.2rem .9rem .9rem;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#a8834f transparent}
.bbSec{font-size:1.15rem;margin:.55rem .1rem .25rem;display:flex;align-items:center;gap:.4rem}
.bbSec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(59,39,23,.45),transparent)}
.bbGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(10.5rem,1fr));gap:.35rem}
.bbE{display:grid;grid-template-columns:5.2rem 1fr;align-items:center;gap:.3rem;text-align:left;background:rgba(255,248,230,.35);border:1.5px solid rgba(74,47,26,.45);border-radius:.35rem;padding:.3rem .35rem;color:#3b2717;font:inherit;cursor:pointer;position:relative;min-height:4.4rem}
.bbE:after{content:'';position:absolute;inset:2px;border:1px solid rgba(74,47,26,.18);border-radius:.25rem;pointer-events:none}
.bbE img{width:5.2rem;height:3.7rem;object-fit:contain}
.bbE b{display:block;font-size:.82rem;line-height:1.1;font-weight:700}
.bbE small{display:block;font-size:.66rem;opacity:.75;margin-top:.1rem}
.bbE.on{background:rgba(255,250,236,.85);border-color:#8a3b22;box-shadow:0 0 0 2px rgba(138,59,34,.35)}
.bbE.lock{opacity:.55}.bbE:focus-visible{outline:3px solid #b5651d;outline-offset:1px}
.bbCs{display:flex;flex-wrap:wrap;gap:.1rem .45rem;margin-top:.2rem}
.bbC{display:inline-flex;align-items:center;gap:.12rem;font-size:.7rem}.bbC b{font-weight:700}
.bbI{width:1rem;height:1rem;flex:none}
.bbDet h3{font-size:1.45rem;margin:.5rem 0 0;text-align:center;font-weight:400;font-style:italic}
.bbDet .bbTheme{text-align:center;font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.bbDet img.bbBig{display:block;width:100%;max-width:19rem;height:10.5rem;object-fit:contain;margin:.2rem auto}
.bbDet p{font-size:.86rem;line-height:1.38;margin:.35rem 0}
.bbFacts{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem .8rem;font-size:.76rem;margin:.2rem 0 .3rem}
.bbFacts span{white-space:nowrap}
.bbMats{display:flex;flex-wrap:wrap;justify-content:center;gap:.2rem .7rem;padding:.35rem;border-top:1px solid rgba(59,39,23,.3);border-bottom:1px solid rgba(59,39,23,.3);margin:.3rem 0}
.bbMats .bbC{font-size:.8rem}.bbMats .bbC i{font-style:normal;opacity:.65;font-size:.7rem}
.bbCrewT{font-size:1rem;margin:.5rem 0 .25rem;font-style:italic}
.bbCrew{display:grid;grid-template-columns:1fr auto;gap:.1rem .5rem;width:100%;text-align:left;background:rgba(255,248,230,.35);border:1.5px solid rgba(74,47,26,.4);border-radius:.35rem;padding:.35rem .5rem;margin:.2rem 0;color:#3b2717;font:inherit;cursor:pointer}
.bbCrew b{font-size:.86rem}.bbCrew small{grid-column:1/3;font-size:.72rem;opacity:.8;line-height:1.3}.bbCrew em{font-style:normal;font-weight:700;font-size:.8rem;text-align:right}
.bbCrew.on{background:rgba(255,250,236,.9);border-color:#8a3b22;box-shadow:0 0 0 2px rgba(138,59,34,.3)}
.bbCrew.off{opacity:.5}.bbCrew:focus-visible{outline:3px solid #b5651d}
.bbGo{display:block;width:100%;margin:.55rem 0 .2rem;padding:.6rem;border-radius:.45rem;border:2px solid #2e4a1e;background:linear-gradient(#7fa860,#5d8443);color:#fff8e6;font:700 1rem 'Palatino Linotype',Georgia,serif;letter-spacing:.03em;cursor:pointer;text-shadow:0 1px 0 rgba(0,0,0,.35)}
.bbGo[disabled]{filter:grayscale(.8);opacity:.6;cursor:default}
.bbWarn{color:#8a3b22;font-size:.78rem;text-align:center;margin:.2rem 0}
.bbFoot{display:flex;justify-content:space-between;align-items:center;gap:.5rem;padding:.35rem 1rem 0 1.8rem;color:#f3e7cb;font-size:.8rem}
.bbFoot button{background:rgba(34,25,18,.85);color:#f3e7cb;border:1.5px solid #a8834f;border-radius:.6rem;padding:.35rem .8rem;font:600 .8rem Georgia,serif;cursor:pointer}
.bbFoot .bbPurse{display:flex;align-items:center;gap:.3rem;background:rgba(34,25,18,.85);border:1.5px solid #a8834f;border-radius:.6rem;padding:.3rem .7rem}
.bbFoot .bbPurse .bbI{fill:#f0c466;stroke:#f0c466}
.bbEmpty{font-style:italic;opacity:.7;text-align:center;margin-top:3rem;font-size:.95rem}
@media (max-width:760px),(max-height:430px){.bbHead{font-size:1.35rem}.bbTabs button{height:2.2rem}.bbTabs button.on{height:2.5rem}.bbE{grid-template-columns:4rem 1fr;min-height:3.6rem}.bbE img{width:4rem;height:2.9rem}.bbDet img.bbBig{height:7rem}.bbGrid{grid-template-columns:repeat(auto-fill,minmax(9rem,1fr))}.bbBook{padding-left:1.2rem}}
@media (max-width:620px){.bbBook{flex-direction:column}.bbL,.bbR{border-radius:.5rem}.bbL{flex:1.2}.bbR{flex:1;margin-top:.3rem}.bbTabs{padding:0 .5rem}}
body:has(#screen.bb113scr:not(.hidden)) :is(#compass837,#qg837,#obj837,#chev837,#mm111,.mm111){visibility:hidden!important}
/* the walked road and the first-person placing bar, in the concept's style */
#gbar{background:rgba(24,18,13,.86)!important;border:1.5px solid rgba(232,214,175,.35)!important;border-radius:2rem!important;padding:.35rem .8rem!important;gap:.9rem!important;font-family:Georgia,serif}
#gbar button{background:transparent!important;border:none!important;display:inline-flex;align-items:center;gap:.35rem;color:#f3e7cb!important;font-weight:600;padding:.35rem .2rem!important}
#gbar .bbK,#bbRoadBar .bbK{display:inline-flex;align-items:center;justify-content:center;min-width:1.35rem;height:1.35rem;border-radius:.3rem;background:#f3e7cb;color:#2b1d12;font:800 .72rem system-ui,sans-serif;padding:0 .25rem}
#gbar #gmsg{color:#f3e7cb;font-style:italic;max-width:14rem}
#bbRoadBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--slot,4rem) + 6.2rem);display:flex;gap:.8rem;align-items:center;background:rgba(24,18,13,.88);border:1.5px solid rgba(232,214,175,.35);border-radius:2rem;padding:.35rem .9rem;z-index:6;color:#f3e7cb;font:600 .8rem Georgia,serif;pointer-events:auto;white-space:nowrap;max-width:94vw;flex-wrap:wrap;justify-content:center}
#bbRoadBar button{background:transparent;border:none;color:#f3e7cb;display:inline-flex;align-items:center;gap:.35rem;font:inherit;cursor:pointer;padding:.3rem .15rem}
#bbRoadBar .dot{width:.8rem;height:.8rem;border-radius:50%;background:#4aa3ff;box-shadow:0 0 8px #4aa3ff}
#bbRoadBar .bad{color:#ffb4a2}
/* Town View as a drafting blueprint sheet */
#tv #tvTools .tool,#tv .chip2{font-family:Georgia,serif;background:linear-gradient(#efe1c1,#e0c99c)!important;color:#3b2717!important;border:1.5px solid #6b4a2b!important;box-shadow:inset 0 0 0 1px rgba(255,248,230,.5)}
#tv #tvTools .tool.on,#tv .chip2.on{background:linear-gradient(#3d6a8f,#2d5476)!important;color:#f3ead2!important;border-color:#1d3850!important}
#tv #tvOpts{background-color:rgba(32,58,82,.82)!important;background-image:linear-gradient(rgba(220,235,250,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(220,235,250,.08) 1px,transparent 1px)!important;background-size:12px 12px!important;border:1.5px solid rgba(220,235,250,.35);border-radius:.6rem;padding:.3rem!important}
#tv #tvInfo,#tv #tvConfirm{background-color:rgba(32,58,82,.9)!important;background-image:linear-gradient(rgba(220,235,250,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(220,235,250,.08) 1px,transparent 1px)!important;background-size:10px 10px!important;color:#eef4fa!important;border:1.5px solid rgba(220,235,250,.45)!important;font-family:Georgia,serif}
#tv #tvTools{background:rgba(32,58,82,.55);border-radius:.7rem;padding:.25rem}
#tvBook113{pointer-events:auto;flex:none;font:700 .78rem Georgia,serif;background:linear-gradient(#efe1c1,#e0c99c);color:#3b2717;border:1.5px solid #6b4a2b;border-radius:.7rem;padding:.4rem .7rem;display:inline-flex;align-items:center;gap:.3rem}
#tvBook113 svg{width:1rem;height:1rem;fill:#3b2717}
`;document.head.appendChild(s)}
function bbItems113(tab){const out=[];for(const s of bbSections113(tab))for(const it of s.items)out.push(it);return out}
function bbFind113(key){for(const[t]of BB_TABS113)for(const it of bbItems113(t))if(it.key===key)return it;return null}
function bbEntry113(it){const nm=bbName113(it);let lock='',sub='';
  if(it.d){lock=bbPlanLocked113(it.d);const b=[];if(it.d.beds)b.push(it.d.beds+(it.d.beds>1?' beds':' bed'));if(it.d.F>1)b.push(it.d.F+' storeys');sub=b.join(' · ')}
  else if(it.t){lock=bbPropLocked113(it.t);if(it.t.svc)sub=({safety:'Safety',water:'Water',faith:'Faith',health:'Health',market:'Market',social:'Social',learn:'Learning',fire:'Fire'}[it.t.svc.t]||it.t.svc.t)+' service'}
  else if(it.rt)sub=it.rt.w+' wide · '+it.rt.cost+' coin a block';
  const img=it.tool?'':'<img alt="" src="'+bbSketch113(it.key,104,74)+'">';const icon=it.tool?'<svg viewBox="0 0 24 24" style="width:3rem;height:3rem;margin:auto;fill:#3b2717;stroke:#3b2717">'+(BB_TABICON113[it.tool.k==='tv'?'town':'tools'])+'</svg>':img;
  return'<button class="bbE'+(BB113.sel===it.key?' on':'')+(lock?' lock':'')+'" data-bbsel="'+bbH113(it.key)+'">'+icon+'<span><b>'+bbH113(nm)+'</b>'+(sub?'<small>'+bbH113(sub)+'</small>':'')+(lock?'<small>'+bbH113(lock)+'</small>':'<span class="bbCs">'+bbCostRow113(bbCostOf113(it))+'</span>')+'</span></button>'}
function bbDetail113(it){if(!it)return'<div class="bbEmpty">Pick something from the left page.</div>';const nm=bbName113(it);let h='<div class="bbDet">';
  if(it.tool){h+='<h3>'+bbH113(nm)+'</h3><p>'+bbH113(it.tool.d)+'</p><button class="bbGo" data-bbgo="1">'+(it.tool.k==='tv'?'Open Town View':'Use it')+'</button></div>';return h}
  h+='<img class="bbBig" alt="" src="'+bbSketch113(it.key,300,170)+'"><h3>'+bbH113(nm)+'</h3>';
  if(it.d){const d=it.d,lock=bbPlanLocked113(d),c=bbPlanCost113(d.id,1);h+=(d.theme?'<div class="bbTheme">'+bbH113(d.theme)+'</div>':'')+'<div class="bbFacts"><span>'+d.W+' x '+d.D+'</span>'+(d.F>1?'<span>'+d.F+' storeys</span>':'')+(d.beds?'<span>'+d.beds+(d.beds>1?' beds':' bed')+'</span>':'')+'<span>'+bbPieces113(d.id)+' pieces</span>'+(d.inc?'<span>+'+d.inc+' income</span>':'')+'</div><p>'+bbH113(d.desc)+'</p>';
    h+='<div class="bbMats">'+Object.keys(c).map(k=>'<span class="bbC">'+bbIcon113(k)+'<b>x'+c[k]+'</b> <i>'+bbH113(ITEMS[k].label)+'</i></span>').join('')+'</div>';
    if(lock){h+='<p class="bbWarn">'+bbH113(lock)+'</p></div>';return h}
    const opts=bbCrewOpts113(d.id);let sel=BB113.crew[d.id];if(!opts.some(o=>o.k===sel&&o.ok))sel=(opts.find(o=>o.ok&&o.k!=='self')||opts.find(o=>o.ok)||{}).k;BB113.crew[d.id]=sel;
    h+='<div class="bbCrewT">Who builds it</div>'+opts.map(o=>'<button class="bbCrew'+(o.k===sel?' on':'')+(o.ok?'':' off')+'" data-bbcrew="'+o.k+'"'+(o.ok?'':' aria-disabled="true"')+'><b>'+bbH113(o.label)+'</b><em>'+(o.k==='self'||bbFree113()?'Free':(o.fee?o.fee+' coins':'No wages'))+(o.k!=='self'&&o.ok?' · '+o.n+' '+bbIcon113('worker'):'')+'</em><small>'+bbH113(o.ok?o.sub:o.why)+'</small></button>').join('');
    const o=opts.find(q=>q.k===sel);const poor=o&&o.fee>bbPurse113();h+=(poor?'<p class="bbWarn">You need '+o.fee+' coins. Town chest and purse hold '+bbPurse113()+'.</p>':'')+'<button class="bbGo" data-bbgo="1"'+(!o||poor?' disabled':'')+'>Lay the blueprint</button>';
    if(o&&o.k!=='self')h+='<p class="small" style="font-size:.72rem;opacity:.75;text-align:center">The crew fells trees and cuts stone on the island and hauls it to the site. The stockpile is left alone'+(o.k==='enslaved'?', apart from their rations':'')+'.</p>'}
  else if(it.t){const t=it.t,lock=bbPropLocked113(t),c=bbCostOf113(it);h+='<div class="bbTheme">'+bbH113(t.cat)+'</div><p>'+bbH113(t.desc||'')+'</p><div class="bbFacts"><span>'+t.w+' x '+t.d+'</span>'+(t.svc?'<span>Reaches '+t.svc.r+' blocks</span>':'')+(t.job?'<span>'+t.job.n+' '+bbH113(JOBNAME[t.job.k]||t.job.k)+(t.job.n>1?'s':'')+'</span>':'')+(t.upkeep?'<span>Upkeep '+t.upkeep+'</span>':'')+'</div>';
    if(Object.keys(c).length)h+='<div class="bbMats">'+Object.keys(c).map(k=>'<span class="bbC">'+bbIcon113(k)+'<b>x'+c[k]+'</b> <i>'+bbH113(k==='coin'?'coins':ITEMS[k]?.label||k)+'</i> <i>('+(k==='coin'?bbPurse113():haveAny(k))+')</i></span>').join('')+'</div>';
    h+=lock?'<p class="bbWarn">'+bbH113(lock)+'</p>':'<button class="bbGo" data-bbgo="1">Place it</button>'}
  else if(it.rt){const T=it.rt,lock=!isCreative()&&S.freeBuild62===false&&town.level<T.tier?'Unlocks at '+TOWN_LEVELS[T.tier-1].n:'';h+='<p>'+bbH113(T.d)+'</p><div class="bbFacts"><span>'+T.w+' wide</span><span>'+(isCreative()?'Free':T.cost+' coin a block')+'</span><span>Speed x'+T.spd+'</span><span>Land value +'+T.lv+'</span></div>';
    h+='<p>A blue marker goes down where you stand. Walk the way you want the road to go: around the hill, past the well, up to a door. Finish when you get there and the road is laid along your steps.</p>';
    h+=lock?'<p class="bbWarn">'+bbH113(lock)+'</p>':'<button class="bbGo" data-bbgo="1">Walk the road</button>'}
  return h+'</div>'}
function bbOpen113(tab){if(!running||bmOn)return;if(tab)BB113.tab=tab;bbCss113();if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const secs=bbSections113(BB113.tab);const items=secs.flatMap(s=>s.items);if(!items.some(i=>i.key===BB113.sel))BB113.sel=items[0]?items[0].key:null;
  const tabs=BB_TABS113.map(([k,n])=>'<button class="'+(BB113.tab===k?'on':'')+'" data-bbtab="'+k+'" title="'+bbH113(n)+'" aria-label="'+bbH113(n)+'"><svg viewBox="0 0 24 24">'+BB_TABICON113[k]+'</svg></button>').join('');
  const left=secs.filter(s=>s.items.length).map(s=>'<div class="bbSec">'+bbH113(s.title)+'</div><div class="bbGrid">'+s.items.map(bbEntry113).join('')+'</div>').join('')||'<div class="bbEmpty">Nothing here yet.</div>';
  const tn=(BB_TABS113.find(t=>t[0]===BB113.tab)||[])[1]||'';
  showScreen('<div class="bb113"><div class="bbTabs">'+tabs+'</div><div class="bbBook"><div class="bbPage bbL"><div class="bbHead"><i>&#8605;</i>Build<i>&#8604;</i></div><div class="bbScroll" id="bbLeft113"><div class="bbSec" style="font-size:1.25rem">'+bbH113(tn)+'</div>'+left+'</div></div><div class="bbPage bbR"><div class="bbScroll" id="bbRight113">'+bbDetail113(bbFind113(BB113.sel))+'</div></div></div>'+
    '<div class="bbFoot"><button data-bbx="1">Close <span class="bbK" style="background:#f3e7cb;color:#2b1d12;border-radius:.25rem;padding:0 .3rem;font:800 .7rem system-ui">N</span></button><span class="bbPurse">'+bbIcon113('coin')+' '+bbPurse113()+' coins</span><button data-bbtv="1">Town View</button></div></div>',true);
  scr.classList.add('bb113scr');BB113.open=true;
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;try{sfx.ui&&sfx.ui()}catch(_){}const ds=b.dataset;
    if(ds.bbx){bbClose113();return}
    if(ds.bbtv){bbClose113();toggleTV();return}
    if(ds.bbtab){BB113.tab=ds.bbtab;BB113.sel=null;bbOpen113();return}
    if(ds.bbsel){BB113.sel=ds.bbsel;for(const x of scr.querySelectorAll('.bbE'))x.classList.toggle('on',x.dataset.bbsel===ds.bbsel);$('#bbRight113').innerHTML=bbDetail113(bbFind113(ds.bbsel));$('#bbRight113').scrollTop=0;return}
    if(ds.bbcrew){const it=bbFind113(BB113.sel);if(!it||!it.d||b.classList.contains('off'))return;BB113.crew[it.d.id]=ds.bbcrew;$('#bbRight113').innerHTML=bbDetail113(it);return}
    if(ds.bbgo){bbGo113(bbFind113(BB113.sel));return}};
  setTimeout(()=>{const f=scr.querySelector('.bbE.on')||scr.querySelector('.bbE');try{f&&f.focus({preventScroll:false})}catch(_){}},30)}
function bbClose113(){BB113.open=false;closePanel()}
function bbGo113(it){if(!it)return;
  if(it.tool){bbClose113();if(it.tool.k==='tv'){toggleTV();return}wbStart(it.tool.k);return}
  if(it.rt){bbClose113();bbRoadStart113(it.rt.id);return}
  if(it.t){if(bbPropLocked113(it.t))return;bbClose113();gp.on=true;gp.key=it.t.id;gp.kind='prop';gp.rot=0;gp.blocks=null;BB113.pending=null;$('#gbar').classList.remove('hidden');bbGbar113();toast('gp','Aim at the ground. Rotate, then Place.',2600);return}
  if(it.d){const d=it.d;if(bbPlanLocked113(d))return;const k=BB113.crew[d.id]||'self',o=bbCrewOpts113(d.id).find(q=>q.k===k);if(!o||!o.ok)return;if(o.fee>bbPurse113()){toast('coin','That crew costs '+o.fee+' coins.',2400);return}
    bbClose113();BB113.pending={crew:k,fee:o.fee,plan:d.id};gp.on=true;gp.key=d.id;gp.kind='bp';gp.rot=0;gp.blocks=null;$('#gbar').classList.remove('hidden');bbGbar113();
    toast('gp',k==='self'?'Aim at the ground. Rotate, then Place. You will carry the pieces yourself.':'Aim at the ground. Rotate, then Place. '+({enslaved:'The enslaved crew',originals:'The Originals',settlers:bbDark113()?'The convicts':'The townsfolk'}[k]||'The crew')+' come once it is laid.',3200)}}
/* placing: the crew is paid and assigned the moment the blueprint goes down */
{const old=gpPlace;gpPlace=function(){const pend=BB113.pending,kind=gp.kind,n=bps.length;if(kind==='bp'&&pend&&pend.fee>bbPurse113()){toast('coin','You need '+pend.fee+' coins to pay the crew.',2600);return}
  const r=old.apply(this,arguments);if(kind==='bp'&&pend&&bps.length>n){const bp=bps[bps.length-1];if(bbPay113(pend.fee)){bbAssign113(bp,pend.crew,pend.fee);const s=BB113.sites[bp.id];
      toast('bp',pend.crew==='self'?BP_DEF[bp.type].label+' blueprint laid. Bring the materials and press USE on the marker flag.':BP_DEF[bp.type].label+' laid'+(pend.fee?', '+pend.fee+' coins paid':'')+'. '+(s&&s.names.length?s.names.slice(0,3).join(', ')+(s.names.length>3?' and others':'')+' are on their way, and will work day and night until it is built.':'No one could come yet.'),5200)}BB113.pending=null}
  else if(kind!=='bp')BB113.pending=null;return r}}
/* big blueprints: aim out to 40 blocks along the ground, and keep the frame in front of you, never over your feet */
{const old=updateGP;updateGP=function(){if(!gp.on||gp.kind!=='bp'||!BP_DEF[gp.key])return old.apply(this,arguments);const keep=tgt;try{const d=lookDir();const h=raycast(P.x,P.y+P.eye,P.z,d[0],d[1],d[2],40);
    if(h&&!h.none&&!h.prop){const D=BP_DEF[gp.key],half=Math.max(D.W,D.D)/2+1.6;let hx=h.ny?h.x:h.x+h.nx,hz=h.ny?h.z:h.z+h.nz;const fl=Math.hypot(d[0],d[2])||1,fx=d[0]/fl,fz=d[2]/fl;const dist=Math.hypot(hx+.5-P.x,hz+.5-P.z);
      if(dist<half){hx=Math.floor(P.x+fx*half);hz=Math.floor(P.z+fz*half)}tgt={x:hx,y:groundY(hx,hz),z:hz,nx:0,ny:1,nz:0,t:h.t}}
    return old.apply(this,arguments)}finally{tgt=keep}}}
{const old=gpEnd;gpEnd=function(){const r=old.apply(this,arguments);if(!gp.on)BB113.pending=null;return r}}
function bbGbar113(){const g=$('#gbar');if(!g||g.dataset.bb113)return;g.dataset.bb113='1';const set=(id,k,t)=>{const b=$(id);if(b)b.innerHTML='<span class="bbK">'+k+'</span>'+t};set('#gOk','&#9654;','Place');set('#gRot','R','Rotate');set('#gNo','Esc','Cancel');
  const bk=document.createElement('button');bk.id='gBook113';bk.innerHTML='<span class="bbK">N</span>Open Build Book';bk.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();gpEnd();bbOpen113()});g.appendChild(bk)}
/* N opens and closes the book; in Town View the book is one button away */
addEventListener('keydown',e=>{if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;if(!running)return;
  if(BB113.open&&inMenu){e.preventDefault();bbClose113();return}if(inMenu||bmOn)return;e.preventDefault();if(gp.on)gpEnd();if(BB113.walk)bbRoadEnd113(false);bbOpen113()});
openWalkBuild=function(){bbOpen113()};
/* ---------- walked roads ---------- */
function bbRoadStart113(type){const T=RT[type];if(!T)return;const sn=snapPoint([P.x,P.z]);BB113.walk={type,pts:[sn.p.slice()],t:0,msg:'',ok:true,cost:0,pieces:[]};bbRoadBar113();toast('road','Blue marker set. Walk the route, then press Finish where the road should end.',3800)}
function bbRoadEnd113(build){const w=BB113.walk;if(!w)return;BB113.walk=null;const bar=$('#bbRoadBar');if(bar)bar.classList.add('hidden');if(!build)return;
  const pcs=bbRoadPieces113(w);if(!pcs.length){toast('road','Walk a little further first. A road needs at least a few steps.',2600);return}
  const T=RT[w.type];let total=0;for(const q of pcs){const ck=roadCheck(q[0],q[1],q[2],w.type);total+=ck.cost+(ck.water>1&&!isCreative()?ck.water*4:0)}
  if(!isCreative()&&bbPurse113()<total){toast('coin','That road costs '+total+' coins. Town chest and purse hold '+bbPurse113()+'.',3200);return}if(!isCreative()&&town.coin<total){const t=Math.ceil(total-Math.max(0,town.coin));law.purse-=t;town.coin+=t}
  let made=0,why='';for(const q of pcs){const ck=roadCheck(q[0],q[1],q[2],w.type);if(ck.rule||ck.lots){why=ck.rule||'A building is in the way';break}if(placeRoad(q[0],q[1],q[2],w.type))made++;else{why='Part of the route could not take a road';break}}
  if(made)toast('road',(made===pcs.length?T.n+' laid along your route':T.n+' laid for part of the way. It stops where: '+why)+'.',3800);else toast('road',(why||'That road could not be built')+'.',3000);
  try{HH.run('buildbook:road',{type:w.type,pieces:made})}catch(_){}}
/* resample the walked trail every few metres and join it with quadratic curves that meet smoothly (tangent continuous) */
function bbRoadPieces113(w){const raw=w.pts.slice();const last=raw[raw.length-1];if(Math.hypot(P.x-last[0],P.z-last[1])>.6)raw.push([P.x,P.z]);
  let L=0;for(let i=1;i<raw.length;i++)L+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);if(L<3.5)return[];
  const S=Math.max(5,Math.min(9,L/3)),Q=[raw[0]];let acc=0;for(let i=1;i<raw.length;i++){const a=raw[i-1],b=raw[i];let seg=Math.hypot(b[0]-a[0],b[1]-a[1]),t0=0;while(acc+seg*(1-t0)>=S){const need=S-acc;const t=t0+need/seg;Q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);t0=t;acc=0}acc+=seg*(1-t0)}
  const end=raw[raw.length-1];if(Math.hypot(end[0]-Q[Q.length-1][0],end[1]-Q[Q.length-1][1])>S*.45)Q.push(end.slice());else Q[Q.length-1]=end.slice();
  const sn=snapPoint(Q[Q.length-1]);Q[Q.length-1]=sn.p.slice();
  const n=Q.length-1,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],out=[];if(n<1)return[];if(n===1)return[[Q[0],null,Q[1]]];if(n===2)return[[Q[0],Q[1],Q[2]]];
  out.push([Q[0],Q[1],mid(Q[1],Q[2])]);for(let i=1;i<n-2;i++)out.push([mid(Q[i],Q[i+1]),Q[i+1],mid(Q[i+1],Q[i+2])]);out.push([mid(Q[n-2],Q[n-1]),Q[n-1],Q[n]]);
  /* nearly straight pieces become straight */
  for(const q of out){const[a,c,b]=q;if(!c)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;const off=Math.abs((c[0]-a[0])*dz-(c[1]-a[1])*dx)/l;if(off<.35)q[1]=null}return out}
function bbRoadBar113(){let b=$('#bbRoadBar');if(!b){b=document.createElement('div');b.id='bbRoadBar';document.body.appendChild(b);b.addEventListener('pointerdown',e=>{const c=e.target.closest('button');if(!c)return;e.preventDefault();e.stopPropagation();try{sfx.ui&&sfx.ui()}catch(_){}
    if(c.dataset.fin)bbRoadEnd113(true);else if(c.dataset.x)bbRoadEnd113(false);else if(c.dataset.bk){bbRoadEnd113(false);bbOpen113('road')}})}
  const w=BB113.walk;if(!w){b.classList.add('hidden');return}b.classList.remove('hidden');const T=RT[w.type];
  b.innerHTML='<span class="dot"></span><b>'+bbH113(T.n)+'</b><span class="'+(w.ok?'':'bad')+'">'+bbH113(w.msg||'Walk the route')+'</span><button data-fin="1"><span class="bbK">Enter</span>Finish here</button><button data-x="1"><span class="bbK">Esc</span>Cancel</button><button data-bk="1"><span class="bbK">N</span>Build Book</button>'}
function bbRoadTick113(dt){const w=BB113.walk;if(!w)return;if(bmOn||!running||P.dead){bbRoadEnd113(false);return}const last=w.pts[w.pts.length-1];if(Math.hypot(P.x-last[0],P.z-last[1])>=1.2&&w.pts.length<900)w.pts.push([P.x,P.z]);
  w.t-=dt;if(w.t>0)return;w.t=.45;const pcs=bbRoadPieces113(w);w.pieces=pcs;let cost=0,bad='';for(const q of pcs){const ck=roadCheck(q[0],q[1],q[2],w.type);cost+=ck.cost+(ck.water>1&&!isCreative()?ck.water*4:0);if(!bad&&(ck.rule||ck.lots))bad=ck.rule||'A building is in the way'}
  let L=0;for(let i=1;i<w.pts.length;i++)L+=Math.hypot(w.pts[i][0]-w.pts[i-1][0],w.pts[i][1]-w.pts[i-1][1]);w.ok=!bad&&(isCreative()||bbPurse113()>=cost);w.msg=Math.round(L)+' m · '+(isCreative()?'free':cost+' coins')+(bad?' · '+bad:(!w.ok?' · not enough coins':''));if(!inMenu)bbRoadBar113()}
addEventListener('keydown',e=>{if(!BB113.walk||inMenu)return;if(e.code==='Enter'){e.preventDefault();bbRoadEnd113(true)}else if(e.code==='Escape'){e.preventDefault();bbRoadEnd113(false)}});
/* the blue marker, the trail, and the curved road preview, drawn like the walk-build ghosts */
function bbDrawRoad113(){const w=BB113.walk;if(!w||bmOn||IN.on)return;gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform1f(progE.u.uEmit,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  const box=(x,y,z,sx,sy,sz,c)=>{setTRS(tA,x,y,z,0,sx,sy,sz);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],c[3]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)};
  const s=w.pts[0],gy=groundY(Math.floor(s[0]),Math.floor(s[1]))+1,pulse=.75+.25*Math.sin(performance.now()/260);
  box(s[0],gy+.04,s[1],1.5,.08,1.5,[.29,.64,1,.55*pulse]);box(s[0],gy+1.3,s[1],.18,2.6,.18,[.35,.7,1,.85]);box(s[0],gy+2.7,s[1],.5,.5,.5,[.45,.78,1,.9*pulse]);
  const T=RT[w.type],col=w.ok?[.45,.95,.55,.32]:[1,.45,.35,.32];
  for(const q of w.pieces||[]){const[a,c,b]=q;const L=curveLen(a,c,b),n=Math.max(2,Math.ceil(L/.8));for(let k=0;k<=n;k++){const p=bez(a,c,b,k/n),d=bezD(a,c,b,k/n);const yy=groundY(Math.floor(p[0]),Math.floor(p[1]))+1+(HH.hills1206?.preview(p[0],p[1])||0);const ang=Math.atan2(d[0],d[1]);
      setTRS(tA,p[0],yy+.05,p[1],ang,T.w,.06,.9);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],col[3]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
  const ey=groundY(Math.floor(P.x),Math.floor(P.z))+1;box(P.x,ey+.04,P.z,1,.06,1,[.29,.64,1,.35]);
  gl.depthMask(true);gl.enable(gl.CULL_FACE)}
{const _d=drawBPOverlay;drawBPOverlay=function(){_d();try{bbDrawRoad113()}catch(_){}}}
/* the corner chart: blue dots for the road marker and for every building site with a crew */
{const old=mmDraw111;mmDraw111=function(){const r=old.apply(this,arguments);try{if(MM111.last===BB113.mmLast)return r;BB113.mmLast=MM111.last;if(!MM111.shown||!MM111.cx)return r;const el=mmEls111(),g=MM111.cx,W=el.clientWidth,Hh=el.clientHeight-16;if(W<20||Hh<20)return r;
    const k=W/90,cx=W/2,cy=Hh*.56,head=-P.yaw,ca=Math.cos(-head),sa=Math.sin(-head),toS=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[cx+(dx*ca-dz*sa)*k,cy+(dx*sa+dz*ca)*k]};
    const dot=(x,z,rr)=>{const s=toS(x,z);if(s[0]<-6||s[1]<-6||s[0]>W+6||s[1]>Hh+6)return;g.fillStyle='#3b8de0';g.strokeStyle='#f4e3b0';g.lineWidth=1.2;g.beginPath();g.arc(s[0],s[1],rr,0,6.283);g.fill();g.stroke()};
    for(const bp of bps){const f=planFoot(bp);dot(f.x0+f.w/2,f.z0+f.h/2,BB113.sites[bp.id]?3.4:2.6)}
    const w=BB113.walk;if(w){g.strokeStyle='rgba(59,141,224,.9)';g.lineWidth=2.4;g.setLineDash([4,3]);g.beginPath();w.pts.forEach((p,i)=>{const s=toS(p[0],p[1]);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.lineTo(cx,cy);g.stroke();g.setLineDash([]);dot(w.pts[0][0],w.pts[0][1],4.2)}}catch(_){}return r}}
/* ---------- Town View: the same plans, the same crews, one button to the book ---------- */
{const old=renderPlanOpts;renderPlanOpts=function(row){const r=old.apply(this,arguments);try{
    for(const c of document.querySelectorAll('#tvOpts .chip2'))if(/^(Town builders|I will build it)$/.test(c.textContent.trim()))c.style.display='none';
    const r3=row();const lab=document.createElement('span');lab.textContent='Who builds:';lab.style.cssText='font:italic .75rem Georgia,serif;color:#eef4fa;align-self:center;margin:0 .2rem';r3.appendChild(lab);
    const id=bm.planSel||(PLAN_BY_CAT(bm.planCat||'home')[0]||{}).id;const opts=id?bbCrewOpts113(id):[{k:'self',label:'Build it yourself',ok:true,fee:0}];if(!opts.some(o=>o.k===BB113.tvCrew&&o.ok))BB113.tvCrew='self';
    for(const o of opts)r3.appendChild(chip(bbH113(o.label)+(o.k!=='self'?' <small>'+(o.fee?o.fee+'c':'no wages')+'</small>':''),BB113.tvCrew===o.k,()=>{if(!o.ok){toast('crew',o.why,2400);return}BB113.tvCrew=o.k;bm.planAuto=o.k!=='self';renderOpts()}));
    r3.appendChild(chip('Open the Build Book',false,()=>{exitTV();setTimeout(()=>bbOpen113('house'),60)}))}catch(_){}return r}}
{const old=planPlace;planPlace=function(){const id=bm.planSel,k=BB113.tvCrew||'self',o=id?bbCrewOpts113(id).find(q=>q.k===k):null;const fee=o&&o.ok?o.fee:0;if(fee>bbPurse113()){toast('coin','That crew costs '+fee+' coins.',2400);return}
  bm.planAuto=k!=='self';const n=bps.length;const r=old.apply(this,arguments);if(bps.length>n&&bbPay113(fee))bbAssign113(bps[bps.length-1],o&&o.ok?k:'self',fee);return r}}
function bbTvButton113(){bbCss113();const top=$('#tvTop');if(!top||$('#tvBook113'))return;const b=document.createElement('button');b.id='tvBook113';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 4h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v15h-7a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3z"/></svg>Build Book';
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();exitTV();setTimeout(()=>bbOpen113(),60)});top.appendChild(b)}
/* the site panel names the crew and shows what they have gathered */
{const old=openLotPanel;openLotPanel=function(lot,fp){const r=old.apply(this,arguments);try{const bp=bpOfLot(lot),s=bp&&BB113.sites[bp.id];if(!s||s.k==='self')return r;const p=scr.querySelector('.panel');if(!p)return r;const left=bbLeft113(bp);
    const crewName={enslaved:'Enslaved labour',originals:'Originals',settlers:bbDark113()?'Settler convicts':'Townsfolk'}[s.k]||s.k;const n=document.createElement('div');n.className='note';
    n.innerHTML='<b>'+bbH113(crewName)+'</b>'+(s.lead?' directed by '+bbH113(s.lead):'')+': '+bbH113(s.names.join(', ')||'nobody yet')+'.<br>At the site: '+(s.mat.log||0)+' logs, '+(s.mat.cobble||0)+' stone. Still to gather: about '+Math.max(0,left.log-(s.mat.log||0))+' logs and '+Math.max(0,left.cobble-(s.mat.cobble||0))+' stone.'+(s.k==='enslaved'&&s.hungry===dayCount?'<br><span style="color:#e9a08a">No rations today: they are working slowly. Put food in the stockpile.</span>':'')+(s.short?'<br><span style="color:#e9a08a">No '+(s.short==='log'?'trees':'stone')+' left within reach of this site.</span>':'');
    const h=p.querySelector('h2');(h&&h.nextSibling?p.insertBefore(n,h.nextSibling.nextSibling):p.appendChild(n));
    for(const b of p.querySelectorAll('button[data-a="auto"]'))b.style.display='none'}catch(_){}return r}}
/* ---------- the crew's book-keeping ---------- */
function bbTick113(dt){if(!running)return;bbRoadTick113(dt);if(bmOn)bbTvButton113();BB113.t-=dt;if(BB113.t>0)return;BB113.t=1.5;let ch=false;
  for(const id of Object.keys(BB113.sites)){const s=BB113.sites[id],bp=bps.find(q=>q.id===+id);
    if(!bp){const done=s.k!=='self';delete BB113.sites[id];ch=true;if(done)toast('crew','The crew at the '+(s.label||'site')+' has packed up and gone back to their own lives.',3200);continue}
    if(s.k==='self')continue;
    /* anyone who died, fled, was freed into another group or cannot work is replaced from the same people, if anyone is left */
    const live=[],names=[];for(let i=0;i<s.who.length;i++){const e=villagers().find(q=>bbUid113(q)===s.who[i]);if(e&&bbGroup113(e)===s.k&&bbCanWork113(e)){live.push(s.who[i]);names.push(e.v.name)}else ch=true}
    if(live.length<s.who.length){s.who=live;s.names=names;bbWho113();const add=bbPool113(s.k).slice(0,bbCrewSize113(bp.type)-live.length);for(const e of add){s.who.push(bbUid113(e));s.names.push(e.v.name)}ch=true}
    if(s.k==='enslaved'&&bbLaws113().slavery!=='allowed'&&!bbFree113()){s.k='self';s.who=[];s.names=[];bp.auto=false;ch=true;toast('crew','Slavery is abolished. The enslaved crew at the '+BP_DEF[bp.type].label+' are free to go; finish it yourself or hire a crew.',4200)}}
  if(ch)bbWho113()}
HH.on('tick:after',function(dt){try{bbTick113(dt)}catch(_){}},{id:'claudeA-bb113-tick',owner:'claudeA',order:113});
HH.on('extSave:filter',function(d){try{if(d)d.buildBook113={v:1,sites:BB113.sites,isl:BB113.isl}}catch(_){}return d},{id:'claudeA-bb113-save',owner:'claudeA',order:113});
HH.on('extLoad:after',function(d){try{const b=d&&d.buildBook113;BB113.sites={};BB113.isl={asked:false,by:'',day:-1};BB113.walk=null;BB113.pending=null;BB113.taken=new Set();
  if(b&&b.v===1){for(const[id,s]of Object.entries(b.sites||{})){if(!s||!/^\d+$/.test(id)||!['self','enslaved','originals','settlers'].includes(s.k))continue;BB113.sites[id]={k:s.k,who:(s.who||[]).map(String).slice(0,8),names:(s.names||[]).map(String).slice(0,8),mat:{log:Math.max(0,+s.mat?.log||0),cobble:Math.max(0,+s.mat?.cobble||0)},label:String(s.label||'').slice(0,80),q:s.q&&Number.isFinite(+s.q.x)&&Number.isFinite(+s.q.z)?{x:+s.q.x|0,z:+s.q.z|0,g0:+s.q.g0|0,r:Math.max(1,Math.min(3,+s.q.r|0))}:null,fee:+s.fee||0,day:+s.day||0,lead:String(s.lead||'')}}
    if(b.isl&&b.isl.asked)BB113.isl={asked:true,by:String(b.isl.by||'').slice(0,60),day:+b.isl.day||0}}bbWho113()}catch(_){}},{id:'claudeA-bb113-load',owner:'claudeA',order:113});
HH.on('startGame:before',function(){BB113.sites={};BB113.who.clear();BB113.isl={asked:false,by:'',day:-1};BB113.walk=null;BB113.pending=null;BB113.taken=new Set();const b=$('#bbRoadBar');if(b)b.classList.add('hidden')},{id:'claudeA-bb113-reset',owner:'claudeA',order:113});
HH.buildBook113={open:bbOpen113,crews:bbCrewOpts113,sites:()=>JSON.parse(JSON.stringify(BB113.sites)),roundHouses:()=>({...BB113.isl}),askRoundHouses:e=>e&&e.v&&bbAskIsl113(e),startRoad:bbRoadStart113,finishRoad:()=>bbRoadEnd113(true),state:BB113};
window.HG&&(window.HG.buildBook113=HH.buildBook113);
