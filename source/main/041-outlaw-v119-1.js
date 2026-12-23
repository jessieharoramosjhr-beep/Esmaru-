/* ===================== [OUTLAW v119.1] END ===================== */



/* ===================== [LIVE v119.3] BEGIN · claudeA · PEOPLE WHO TALK BACK, FIXES FROM A PLAYED PASS, DETAIL AND SPEED =====================
   A played pass over 119.2 Lantern and Latch (First Light from the landing: Gil's logs, Willa's latch, Ivo's lane test, the walk to supper),
   with what was found fixed on the spot. Four parts:
   1. Talk (TK3): people speak to you as you pass and as you interact, from who they are (Keilan or Castilian, child, elder, trade, temper)
      and what is true right now (the hour, rain, the cloud, the sea on your clothes, blood on your hands, a blade out, what you carry,
      where First Light stands, what you have done to them). Keilan speakers use the island language through the existing tongue system,
      so ambient talk teaches words. The social menu's replies, greetings, the news and neighbour conversations are rewritten to belong to the
      island in the 1490s (no apple orchards, ale houses or frozen wells).
   2. Fixes found in play (FX3), each listed in the handoff.
   3. Speed (PF3): the wild horses were 372 draw calls a frame at 60 to 100 m; they now step down in detail with distance and stop past the haze.
   4. Detail (DT3): the settlers' trees near the colony were the old blocky oak, beech and birch; they are now figs and almonds built like the
      island plants, and the remaining thin spots found in play get their own pieces.
   Everything is owned by claudeA and hooks around other blocks; the few in-place edits are made by the apply script and listed in the handoff. */
const LIVE3 = { v: '119.3', t: 0, err: null };
function live3Err(where, e) { if (!LIVE3.err) LIVE3.err = where + ': ' + String(e && e.message || e); try { logErr?.(LIVE3.err, 'live119.3'); } catch (_) {} }
function live3Now() { return performance.now() / 1000; }
function live3Pick(list, key) { if (!list || !list.length) return null; const S = LIVE3.recent || (LIVE3.recent = new Map()); const last = S.get(key) || [];
  let pool = list.filter(x => !last.includes(x)); if (!pool.length) pool = list; const s = pool[(Math.random() * pool.length) | 0];
  last.push(s); if (last.length > Math.min(6, Math.max(1, list.length - 1))) last.shift(); S.set(key, last); return s; }
function live3First(e) { return (e && e.v && e.v.name || '').split(' ')[0]; }

/* ---------- 1. talk: who they are, what is true now, what you did ---------- */
const TK3 = { mem: new Map(), gap: 0, wetT: -999, fightT: -999, sit: null, sitT: 0, stats: { barks: 0, greet: 0, social: 0, keilan: 0 } };
function tk3Mem(e) { const k = e.v.name; let m = TK3.mem.get(k); if (!m) { m = { ev: [], greetDay: -1 }; TK3.mem.set(k, m); } return m; }
function tk3Note(e, kind) { try { const m = tk3Mem(e); m.ev.push({ k: kind, d: dayCount, t: live3Now() }); if (m.ev.length > 10) m.ev.shift(); } catch (_) {} }
function tk3Had(e, kinds, days) { const m = TK3.mem.get(e.v.name); if (!m) return null; for (let i = m.ev.length - 1; i >= 0; i--) { const x = m.ev[i]; if (kinds.includes(x.k) && dayCount - x.d <= (days ?? 1)) return x; } return null; }
function tk3Who(e) {
  const v = e.v, age = v.age ?? 30, born = v.idn118 && v.idn118.born;
  return { kei: born ? born === 'keilan' : !!v.native63, kas: born === 'kastila', kid: age < 13, young: age >= 13 && age < 20, old: age >= 60, f: v.sex === 'f',
    job: v.job && v.job.k, act: String(v.act || '').toLowerCase(), first: live3First(e), name: v.name, t: k => { try { return hasT(e, k); } catch (_) { return false; } },
    att: (() => { try { return attitude(e); } catch (_) { return 50; } })() };
}
function tk3Stage() { try { return campaignOn70() && !CAMP70.complete ? campaignStage70() : null; } catch (_) { return null; } }
function tk3Situation() {
  const now = live3Now(); if (TK3.sit && now - TK3.sitT < .4) return TK3.sit;
  const s = {}; let sd = 1; try { sd = skyDay(); } catch (_) {}
  let h = 12; try { h = gameHour(); } catch (_) {}
  s.hour = h; s.night = sd < .3; s.dawn = h >= 5 && h < 8; s.morning = h >= 5 && h < 12; s.evening = h >= 17 && h < 21; s.midday = h >= 12 && h < 15;
  s.rain = (WX.r || 0) > .3; s.storm = (WX.r || 0) > .7; s.fogW = (WX.fog || 0) > .4;
  try { s.wind = windNow() > .75; } catch (_) {}
  try { s.cloud = typeof FOG119 !== 'undefined' && FOG119.inside > .35; s.under = typeof FOG119 !== 'undefined' && FOG119.camSh > .6 && !s.cloud; s.above = typeof FOG119 !== 'undefined' && FOG119.above > .6; } catch (_) {}
  const swim = typeof SW119 !== 'undefined' && (SW119.swim || SW119.under); if (P.inWater || swim) TK3.wetT = now; s.swimming = !!swim; s.wet = !swim && now - TK3.wetT < 150;
  s.blood = (P.blood107 || 0) > 35; s.dirty = (law.dirt || 0) > 62; s.hurt = (P.hp ?? 100) < 45;
  try { const h = cbWeapon(); s.tool = !!h; s.blade = !!h && (!/axe|pick|hoe|shovel|sickle|hammer|saw|rake/.test(h.tool.type) || !!(CB.lock || CB.engaged)); } catch (_) {}
  try { s.carryBody = !!(BODY63 && BODY63.carry) || !!(typeof CARRY72 !== 'undefined' && CARRY72.e); } catch (_) {}
  s.logs = (inv.log || 0) >= 2; s.sprint = !!P.sprint; s.crouch = !!(typeof CB !== 'undefined' && CB.crouch);
  s.stage = tk3Stage(); try { s.test = FIGHT106S && FIGHT106S.done && FIGHT106S.day === dayCount ? FIGHT106S.outcome : null; } catch (_) {}
  try { s.latch = !!(CAMP70.repair && CAMP70.repair.done); } catch (_) {}
  s.fought = now - TK3.fightT < 90; s.season = (() => { try { return treeSeason(); } catch (_) { return 1; } })();
  TK3.sit = s; TK3.sitT = now; return s;
}
const TK3_KEI = {   /* Keilan phrases from the island language (KEILAN72) by situation; spoken through islanderSay72 so the player learns words */
  greet: ['welcome'], night: ['keepLight', 'shutDoor', 'paleMoon'], rain: ['rain'], sea: ['fish'], hearth: ['warm'], food: ['eatWhat'], kast: ['notKnowLand'], dark: ['whoCalled']
};
function tk3Keilan(e, kind) {
  try { if (typeof islanderSay72 !== 'function' || typeof phrase72 !== 'function') return false; const L = (TK3_KEI[kind] || []).filter(id => phrase72(id)); if (!L.length) return false;
    const ok = islanderSay72(e, live3Pick(L, 'kei:' + kind)); if (ok) TK3.stats.keilan++; return !!ok; } catch (_) { return false; }
}
function tk3Fill(s, e) { return String(s).replace(/\{me\}/g, live3First(e)).replace(/\{hour\}/g, (() => { const S = tk3Situation(); return S.night ? 'night' : S.evening ? 'evening' : S.morning ? 'morning' : 'day'; })()); }

/* what each person might say, by who they are; a list per situation, filtered by profile */
const TK3L = {
  greetMorning: {
    kei: ['The fire is up. Good.', 'Early. The goats were earlier.', 'You slept under a roof. That is a start.', 'Morning comes up the valley before it comes over the ridge.'],
    kas: ['God give you a good morning, Don Álvaro.', 'God give you a good morning.', 'Morning. The damp gets into everything here.', 'Up early, like the rest of us.', 'Good morning. Is there bread at the hearth yet?'],
    kid: ['Morning! Did you see the goats get out?', 'You are the one with the paper!', 'Morning. I am not allowed near the fire.'],
    old: ['Morning. My knees told me the weather before the sky did.', 'Sit a moment if you like. The day will wait.']
  },
  greetDay: {
    kei: ['You are walking the land. Look at it properly.', 'Mind the path. It goes where it goes for a reason.', 'You again. Good.', 'If you are lost, the hearthstone is the middle of everything.'],
    kas: ['God keep you.', 'The heat. You would think it was July.', 'Still finding your feet?', 'A good day, if the wind holds.'],
    kid: ['Watch this! ...No, wait. Watch again.', 'Do you have a knife? A real one?', 'My mother says I am not to bother you. Am I bothering you?'],
    old: ['Walk slowly. You will see more.', 'I have watched this valley a long time. It watches back.']
  },
  greetEvening: {
    kei: ['The light is going. Find your hearth.', 'Evening. The smoke is going straight up; it will be a still night.', 'Eat, then sleep. That is the order of things.'],
    kas: ['Evening. Is there wine left anywhere on this island?', 'The bells would be ringing at home now.', 'Evening. Keep near the fires.'],
    kid: ['It is nearly dark! I can stay up if I am quiet.', 'Did you see the bats?'],
    old: ['Evening. The day was long enough.', 'Bank the fire before you sleep. Always.']
  },
  greetNight: {
    kei: ['You should be by a fire.', 'Do not walk out past the last house.', 'Quiet. Voices carry at night.'],
    kas: ['Who is there? Ah. You.', 'Late to be out. Mind the dark.', 'I heard something by the trees. Probably nothing.'],
    kid: ['I am not out. I am going home.', 'Is it true the Pale walk at night?'],
    old: ['I sleep less now. The night is long.']
  },
  /* where First Light stands */
  stage: {
    door: { any: ['Willa’s door will not hold tonight unless someone mends the latch.', 'Gil has logs at the landing, if you have the coin.', 'The latch on Willa’s door. Before dark.'],
      Willa: ['The latch. Before the light goes. Gil has logs.', 'My door has not shut true since the rains.'], Gil: ['Three coins a log. Fair price on an island with no carts.', 'Willa’s latch needs wood. I have wood.'], Diego: ['I could mend Willa’s latch, if you asked me properly.'] },
    fight: { any: ['Ivo is in the lane by Willa’s door. He wants to see you.', 'Ivo has his staff out. Go and stand his test.', 'Everyone gets Ivo’s test. Keep your feet.'],
      Ivo: ['The lane. When you are ready.'], Willa: ['Ivo will test you. Let him. He means it kindly, in his way.'], Amara: ['Ivo first. Then supper.'] },
    supper: { any: ['Supper at a quarter past five. Amara decides where you sit.', 'Light the night lights before supper. Then eat.', 'There will be bread and fish at the table.'],
      Amara: ['Sit where I put you. Not before the lights are stocked.', 'Supper soon. Wash your hands.'], Willa: ['I am cooking for fifteen. Fourteen. ...Fifteen.'], Ivo: ['Sit where Amara puts you, not where you like.'] },
    count: { any: ['Kellan keeps the tally. Ask him to read it.', 'Somebody is missing from the count.'], Kellan: ['The tally staff does not lie. People do.'] },
    investigation: { any: ['Ask the ones who saw. Not the ones who talk.', 'Someone went out past the trees. That is what they say.'] },
    chronicle: { any: ['Whatever you write down, we will have to live with it.'] },
    morning: { any: ['You are still here. Good.'] }
  },
  /* what you look like and what you are doing */
  wet: { kei: ['You have been in the sea.', 'The sea gave you back. It does not always.', 'Salt on your clothes. Rinse them or they will rot.'],
    kas: ['You swim? I never learned. Seville has a river, not a sea.', 'You are dripping on my floor. On the ground. Anyway, dripping.', 'Mind the urchins out there. Black spines; they break off in you.'],
    kid: ['You swam! Did you see a turtle?', 'Did you touch the bottom? Nobody can touch the bottom.'], old: ['Get dry before the wind gets you.'] },
  swimming: { kei: ['Keep your head up!', 'Not past the rocks. The current turns there.'], kas: ['Madness. The sea is for boats.'], kid: ['Race you!'] },
  blood: { kei: ['There is blood on you. Yours?', 'Wash that off before you sit at anyone’s fire.'], kas: ['Mother of God, look at you.', 'Whose blood is that?'], kid: ['Are you hurt? Is that blood?'], old: ['Wash. The flies find blood first.'] },
  bloodTest: { any: ['Ivo’s work? He does not hold back.', 'You stood the test, then. It shows.', 'Wash before supper. Amara will not seat you like that.'] },
  hurt: { kei: ['You are hurt. Sit down before you fall down.', 'Lina has herbs for that.'], kas: ['You look terrible. Rest, for pity’s sake.'], kid: ['Does it hurt?'], old: ['Sit. Rest is the first medicine.'] },
  dirty: { kei: ['You smell of the goat pen.', 'The stream is that way.'], kas: ['A wash would not kill you.', 'Phew. Even for this island.'], kid: ['You smell!'], old: ['Wash at the stream, child. It is free.'] },
  blade: { kei: ['Put that away. Here we keep blades for meat.', 'Not near the children.'], kas: ['Steel out in the village? Sheathe it.', 'Careful with that.', 'No need for that here.'], kid: ['Is that a real knife?'], old: ['A drawn blade wants something. Put it away.'], timid: ['Please. Put it away.'] },
  carry: { kei: ['Who is that? What happened to them?', 'Put them down. Gently.'], kas: ['Jesus. Is he dead?', 'What have you done?'], kid: ['Is he asleep? Why are you carrying him?'] },
  logs: { any: ['Good logs. Dry ones.', 'Wood for Willa’s latch?', 'That is a heavy armful.'], Gil: ['Mind the ends. They splinter.'] },
  sprint: { any: ['Watch where you are going!', 'Slow down!', 'Mind yourself!'], kei: ['Running means something is wrong. Is something wrong?'], kid: ['Race!'] },
  crouch: { any: ['What are you creeping about for?', 'Lost something?'], kid: ['Are we hiding? Who from?'] },
  /* the weather and the cloud */
  rain: { kei: ['Rain. The cisterns will be glad.', 'Get under a roof.', 'The north side drinks today.', 'Rain on the roof turf. Good; it keeps it alive.', 'Cover the barley. Quickly.'], kas: ['It rains sideways here.', 'This will turn the lane to soup.', 'My boots will never be dry again.', 'Rain in this heat. Like soup from the sky.'], kid: ['I like the rain!', 'Puddles!'], old: ['My knees said this morning. Nobody listens to my knees.'] },
  storm: { any: ['Inside. Now.', 'This one will take a roof somewhere.'] },
  cloud: { kei: ['The cloud is down. Keep to the path; the edges are close.', 'In the cloud, call before you walk up to someone.', 'The pines drink the cloud. That is why the north is green.'],
    kas: ['I cannot see my own hand.', 'Like walking inside wet wool.'], kid: ['I cannot see anything! Where are you?'] },
  under: { kei: ['The cloud sits low today. It will lift by afternoon.'], kas: ['A grey lid on the sky. Every morning on this side.', 'The sun is up there somewhere.'] },
  above: { kei: ['Look. The cloud below us like a sea.'], kas: ['Up here you would think the world ends at that white.'] },
  wind: { kei: ['The wind is from the north-east. It always is.'], kas: ['This wind never stops.'] },
  /* by what they are doing right now (from their task) */
  act: [
    [/barley|grind/, ['Toasted barley. Grind it fine and it keeps for a year.', 'Grinding is slow. Eating is fast.', 'Hear the stone? That is supper.']],
    [/net/, ['A torn net catches nothing but excuses.', 'The fish come in close at dusk.']],
    [/goat/, ['Count them for me. I keep getting nineteen.', 'They climb anything. Even the roofs.']],
    [/stone|wall/, ['Every stone has one right place.', 'The walls keep the goats out and the wind off.']],
    [/clay|roof|earth/, ['Clay and earth for the roof. The rain will test it.', 'Mind the wet roof.']],
    [/rush|weav/, ['Rush for mats. The floors are cold otherwise.', 'Over, under. Over, under.']],
    [/water|well/, ['The well is low. Do not waste it.', 'Water first, everything else after.']],
    [/grave/, ['The dead need tending too.', 'Quiet here. Walk softly.']],
    [/herb/, ['Herbs for the cough season.', 'Smell that. It cures nothing, but it smells good.']],
    [/sameli|smok/, ['Smoke the doorway clean. Old custom. Good custom.', 'The smoke keeps the bloom-cough out.']],
    [/tally/, ['One notch for every soul. I do not like an empty notch.', 'Do not jog my arm.']],
    [/timber|landing/, ['Logs from the landing. Ship’s spare, dried out on the beach.', 'Buy now; the price goes up after dark.']],
    [/meal|cook|hearth/, ['Mind the pot. Do not mind me.', 'Fifteen mouths. One fire.']],
    [/wander/, null]
  ],
  /* what you did to them */
  insulted: { any: ['I have not forgotten what you said.', 'Say something kind or say nothing.', 'Go on, then. Insult me again.'], kei: ['Words are not wind here. They stay.'] },
  gifted: { any: ['Thank you again for the gift.', 'You are welcome at my fire.'], kei: ['You gave at my hearth. I remember.'] },
  hit: { any: ['Stay away from me.', 'You struck me. I have not forgotten.'], kid: ['You hit me!'] },
  latchWilla: ['My door shuts. First night in a month it will.', 'You mended it yourself. I watched.'],
  latchAny: ['Willa’s door shuts now. People noticed who did it.', 'You fixed the latch. Good hands.'],
  testWin: { any: ['You put Ivo on the ground? Hm.', 'Ivo will be sore in the morning. So will you.'], Ivo: ['You kept your feet. That makes two things I know about you.'] },
  testOther: { any: ['You stood Ivo’s test. That counts.', 'Ivo says you listen. That is rare.'], Ivo: ['Again tomorrow, if you want. Not today.'] },
  /* the Pale: Keilan kin in the woods; food is still left at the treeline (Game Bible) */
  pale: ['Someone will carry a bowl to the treeline tonight. Do not follow them.', 'They were our neighbours once. Some of them still are.', 'If you hear crying in the pines, it stops when you look. Do not look.', 'We leave food at the edge of the trees. It is gone by morning.'],
  /* when nothing else is true, by trade and temper */
  trait: {
    grumpy: ['What.', 'Mm.', 'Busy.', 'Another day of this.'], cheerful: ['Good to see a new face. Good to see any face!', 'Sun’s out. Can’t complain. I will, but I can’t.'],
    shy: ['Oh. Hello.', '...Hello.'], gossip: ['Have you heard? No? Then I will not say.', 'Ask me later. I will know more by then.'],
    pious: ['Peace on your hearth.'], piousKas: ['God keep you.', 'Go with God.'], timid: ['Oh! You startled me.', 'I was just going.'], hotheaded: ['Do not stand so close.', 'Something on your mind? Say it.'],
    kind: ['If you need anything, ask.', 'Have you eaten?'], greedy: ['Anything to trade?', 'Coin is coin, whoever’s it is.'], romantic: ['The sea is pretty in this light.', 'You have kind eyes. For a stranger.']
  }
};
/* cast voices: a few lines only these people say */
const TK3_CAST = {   /* voices from the Game Bible's cast notes: roles, houses and temper as written there */
  'Willa Reed': ['Fifteen at the table. I count every night.', 'A sound door first. A fine speech burns for less time.', 'There are names on this land older than the ink.', 'Do not touch the pot. Ask, and I will give you some.'],
  'Ivo Reed': ['Feet first. Look where you will stand when the other person moves.', 'The staff is a fence you carry.', 'If someone calls your name out there at night, do not answer.'],
  'Amara Vale': ['Eat what is in front of you.', 'Mind the bowl beside you. That place is kept.', 'Bring enough that the last person gets a real portion.'],
  'Soren Moss': ['Watch the fog. Keep a way back in sight.', 'A voice using your language has not promised to be your friend.', 'Leave word where you went, for the one who will have to look.'],
  'Lina Fen': ['Cloth first. Clean water. Then tell me what hurts.', 'Certainty is not a medicine.'],
  'Kellan Fen': ['I have counted the mouths. That is not the same as knowing who gets the last bowl.', 'Every soul, one notch.'],
  'Toma Fen': ['Wet clay remembers a careless thumb.', 'A bowl is for a household, not a shelf.'],
  'Nessa Clay': ['Hearing a thing is not permission to repeat it.', 'Look at the knot. The knot keeps it together.'],
  'Dara Wren': ['Ask me what I saw. Not what happened.', 'A place, a time, who stood close enough to hear.'],
  'Oren Clay': ['Set the weight close to your body.', 'Weight is the simple part.'],
  'Mira Vale': ['Say the name back to me. The name, not near it.', 'A number can be fed and still left out of the room.'],
  'Tobin Moss': ['Look up. The dark patch. Water has better patience than either of us.', 'Make the first house sound before you name the second street.'],
  'Asha Wren': ['A song can keep a place open more quietly than a bowl.', 'Let them listen, for once.'],
  'Bram Vale': ['A road always goes somewhere for somebody.', 'Straight is not the only sort of good.'],
  'Fray Tomás': ['Let me write the name before we settle on the flattering version.', 'Have you confessed since the ship, Don Álvaro?', 'The Lord sees this island too.'],
  'Gil': ['Three logs are nine coins. Friendship is extra.', 'I owe you exactly what we agreed.', 'Food before a market. A dry store before a second cargo.'],
  'Battista': ['Ships return for a cargo. Give me one worth loading after winter.', 'A market comes after there is something to put on it.'],
  'Inés': ['Beds, water, somewhere to put the food. Pick one and finish it.', 'Impress me with a house that is dry inside.'],
  'Arkaitz': ['Know the exits before you choose where to stand.', 'Put the people behind you, not the trouble.'],
  'Samuel': ['Show me the wound before you tell me the story.', 'Medicine has an unglamorous appetite: cloth, water, food, rest.'],
  'Diego': ['Watch the water before you watch the boat.', 'Start with the tide. It is a patient listener.', 'The fish come close at dusk off the black rocks.']
};
/* only Gil knows the steward's real name: alone with you, he sometimes uses it (Bible: Mateo Arnal, landing as Don Álvaro de Lerma) */
function tk3GilAlone(e) { try { if (e.v.name !== 'Gil') return false; for (const o of villagers()) if (o !== e && !o.hidden && Math.hypot(o.x - P.x, o.z - P.z) < 9) return false; return true; } catch (_) { return false; } }
/* only when nobody else is in earshot: Gil's slips are canon (Claude B's intro: "Two wagons, Mateo... Don Álvaro. Sorry. I'll practise.") */
const TK3_GIL_MATEO = ['Mateo. ...Don Álvaro. Habit.', 'Nobody here has heard the name Mateo. Keep it that way.', 'The charter fits you better every day. Do not get comfortable in it.', 'If the friar asks where we met, it was Seville. A church step. Remember.'];
function tk3From(o, w, extra) {
  if (!o) return null; if (Array.isArray(o)) return o.slice();
  const L = []; if (extra && o[extra]) L.push(...o[extra]);
  if (w.kid && o.kid) L.push(...o.kid); else if (w.old && o.old) { L.push(...o.old); if (w.kei && o.kei) L.push(...o.kei); else if (o.kas && w.kas) L.push(...o.kas); }
  else if (w.kei && o.kei) L.push(...o.kei); else if (w.kas && o.kas) L.push(...o.kas);
  if (w.t('timid') && o.timid) L.push(...o.timid); if (o.any) L.push(...o.any); return L.length ? L : null;
}
/* the bark: one line from a person you pass, from the most pressing thing that is true */
function tk3Bark(e) {
  const w = tk3Who(e), s = tk3Situation(), first = w.name, m = tk3Mem(e), any = (o, x) => tk3From(o, w, x);
  const me = w.first, pick = (L, key) => { if (!L || !L.length) return null; const L2 = L.filter(x => x.indexOf(me) < 0); return live3Pick(L2.length ? L2 : L, key + ':' + first); };
  if (s.carryBody) return { line: pick(any(TK3L.carry), 'carry'), urgent: 1 };
  if (s.blade) return { line: pick(any(TK3L.blade), 'blade'), urgent: 1 };
  if (s.sprint && Math.hypot(e.x - P.x, e.z - P.z) < 2.2) return { line: pick(any(TK3L.sprint), 'sprint') };
  if (s.swimming) return { line: pick(any(TK3L.swimming), 'swim') };
  if (tk3Had(e, ['hit', 'attack', 'shove'], 2)) return { line: pick(any(TK3L.hit), 'hit') };
  if (tk3Had(e, ['insult', 'mock'], 2) && Math.random() < .7) return { line: pick(any(TK3L.insulted), 'ins') };
  if (s.blood) return { line: pick(s.test ? any(TK3L.bloodTest) : any(TK3L.blood), 'blood') };
  if (s.hurt) return { line: pick(any(TK3L.hurt), 'hurt') };
  /* first time you meet them today: a greeting for the hour, sometimes in Keilan */
  if (m.greetDay !== dayCount) { m.greetDay = dayCount; TK3.stats.greet++;
    if (w.kei && !w.kid && Math.random() < .35 && tk3Keilan(e, s.night ? 'night' : 'greet')) return { done: 1 };
    const g = s.night ? TK3L.greetNight : s.evening ? TK3L.greetEvening : s.morning ? TK3L.greetMorning : TK3L.greetDay; return { line: pick(any(g), 'greet') }; }
  /* quest-aware lines from the people the step is about, and sometimes from anyone */
  const st = s.stage && TK3L.stage[s.stage]; if (st && (st[first] || st[w.first]) && Math.random() < .7) return { line: pick(st[first] || st[w.first], 'st:' + s.stage) };
  if (s.wet) return { line: pick(any(TK3L.wet), 'wet') };
  if (s.dirty && Math.random() < .6) return { line: pick(any(TK3L.dirty), 'dirty') };
  if (s.cloud) { if (w.kei && Math.random() < .3 && tk3Keilan(e, 'dark')) return { done: 1 }; return { line: pick(any(TK3L.cloud), 'cloud') }; }
  if (s.storm) return { line: pick(any(TK3L.storm), 'storm') };
  if (s.rain) { if (w.kei && Math.random() < .35 && tk3Keilan(e, 'rain')) return { done: 1 }; return { line: pick(any(TK3L.rain), 'rain') }; }
  if (s.logs && Math.random() < .5) return { line: pick(any(TK3L.logs, first), 'logs') };
  if (s.latch && first === 'Willa Reed' && !tk3Had(e, ['latchThanks'], 0)) { tk3Note(e, 'latchThanks'); return { line: pick(TK3L.latchWilla, 'latchW') }; }
  if (s.test && !tk3Had(e, ['testTalk'], 0) && Math.random() < .6) { tk3Note(e, 'testTalk'); const T = s.test === 'win' ? TK3L.testWin : TK3L.testOther; return { line: pick(T[first] || T.any, 'test') }; }
  if (st && st.any && Math.random() < .3) return { line: pick(st.any, 'st:' + s.stage) };
  if (s.latch && Math.random() < .12 && !tk3Had(e, ['latchThanks'], 1)) { tk3Note(e, 'latchThanks'); return { line: pick(TK3L.latchAny, 'latchA') }; }
  if (s.night && w.kei && Math.random() < .4 && tk3Keilan(e, 'night')) return { done: 1 };
  if (tk3Had(e, ['gift'], 2) && Math.random() < .4) return { line: pick(any(TK3L.gifted), 'gift') };
  if (s.under && Math.random() < .3) return { line: pick(any(TK3L.under), 'under') };
  if (s.above && !s.night && !tk3Had(e, ['above'], 0) && Math.random() < .3) { tk3Note(e, 'above'); return { line: pick(any(TK3L.above), 'above') }; }
  if (s.wind && Math.random() < .2) return { line: pick(any(TK3L.wind), 'wind') };
  if (s.crouch && Math.random() < .5) return { line: pick(any(TK3L.crouch), 'crouch') };
  if (tk3GilAlone(e) && Math.random() < .5) return { line: pick(TK3_GIL_MATEO, 'mateo') };
  if (w.kei && (s.evening || s.night) && Math.random() < .25) return { line: pick(TK3L.pale, 'pale') };
  if (TK3_CAST[first] && Math.random() < .45) return { line: pick(TK3_CAST[first], 'cast') };
  for (const [re, L] of TK3L.act) if (re.test(w.act)) { if (L && Math.random() < .65) return { line: pick(L, 'act:' + re.source) }; break; }
  for (const t of ['grumpy', 'cheerful', 'shy', 'gossip', 'pious', 'timid', 'hotheaded', 'kind', 'greedy', 'romantic']) if (w.t(t) && Math.random() < .5) return { line: pick(TK3L.trait[t === 'pious' && w.kas ? 'piousKas' : t], 'tr:' + t) };
  return null;
}
/* the pass: replaces the v25 reaction tick with the same rules (people busy, sleeping, fleeing or reporting are left alone) */
function tk3Busy(e, now) { const v = e.v; return e.hidden || e.dead || v.sleeping || v.report || e.brawl || e.flee || e.cop || v.captive || (v.chatT > now) || (e._rx && now < e._rx) || (typeof BUB !== 'undefined' && BUB.conv.some(c => c.a === e || c.b === e)); }
function tk3Tick(dt) {
  if (!running || inMenu || bmOn || IN.on || (typeof CAS !== 'undefined' && CAS.on)) return;
  try { if (FIGHT106.on || (typeof CB !== 'undefined' && (CB.engaged || CB.lock && CB.lock.brawl))) { TK3.fightT = live3Now(); return; } } catch (_) {}
  try { if (typeof CINE84 !== 'undefined' && CINE84.on) return; if (typeof CINE69 !== 'undefined' && CINE69.scene) return; } catch (_) {}
  TK3.gap -= dt; if (TK3.gap > 0) return; TK3.gap = .5;
  const now = performance.now(); if (TK3.next && now < TK3.next) return;
  let fx = 0, fz = -1; try { [fx, fz] = cbFwd(); } catch (_) {}
  const s = tk3Situation(), R = s.carryBody || s.blade ? 7 : 4.6; let best = null, bd = R;
  for (const e of villagers()) { if (tk3Busy(e, now)) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > bd || Math.abs(e.y - P.y) > 3) continue; if (d > 2 && (fx * dx + fz * dz) / d < .3) continue; bd = d; best = e; }
  if (!best) return; let r = null; try { r = tk3Bark(best); } catch (err) { live3Err('bark', err); }
  best._rx = now + (r && r.urgent ? 25000 : 60000 + Math.random() * 40000);
  if (!r || (!r.line && !r.done)) { TK3.next = now + 2500; return; }
  TK3.next = now + (r.urgent ? 4000 : 7000 + Math.random() * 5000); TK3.stats.barks++;
  try { faceTo(best, P.x - best.x, P.z - best.z, 20, 1); } catch (_) {}
  if (r.line) npcSay(best, tk3Fill(r.line, best), 2600 + r.line.length * 25);
}
{ const _rt = typeof reactTick === 'function' ? reactTick : null; if (_rt) reactTick = function (dt) { try { tk3Tick(dt); } catch (e) { live3Err('tk3Tick', e); } }; }

/* greetings (Chat, Greet, the Talk panel) from the same knowledge */
{ const _gl = greetLine; greetLine = function (e) {
  try { if (!e || !e.v) return _gl.apply(this, arguments); const w = tk3Who(e), s = tk3Situation(), any = o => tk3From(o, w), first = w.name;
    const L = [];
    const g = s.night ? TK3L.greetNight : s.evening ? TK3L.greetEvening : s.morning ? TK3L.greetMorning : TK3L.greetDay; L.push(...(any(g) || []));
    if (TK3_CAST[first]) L.push(...TK3_CAST[first]); const st = s.stage && TK3L.stage[s.stage]; if (st && st[first]) L.push(...st[first], ...st[first]);
    if (s.wet) L.push(...(any(TK3L.wet) || [])); if (s.blood) L.push(...(any(s.test ? TK3L.bloodTest : TK3L.blood) || [])); if (s.rain) L.push(...(any(TK3L.rain) || []));
    if (tk3Had(e, ['insult', 'mock'], 2)) return live3Pick(any(TK3L.insulted), 'gins:' + first);
    if (w.att < 30) return _gl.apply(this, arguments);
    let line = live3Pick(L, 'g:' + first) || _gl.apply(this, arguments);
    if (law.dirt > 65 && Math.random() < .4) line += ' ' + live3Pick(any(TK3L.dirty) || ['Wash, would you?'], 'gdirty');
    return tk3Fill(line, e);
  } catch (err) { live3Err('greetLine', err); return _gl.apply(this, arguments); } }; }

/* the social menu's replies: same effects and odds, new words */
const TK3_SOC = {
  chat: { ok: { kei: ['The goats found the barley again. Every year.', 'We used to have more people at this hearth. You noticed the empty places.', 'The sea was flat this morning. Good for nets.', 'Do you know any of our words yet? Say keila. Hearth. Good.'],
      kas: ['The friar wants a chapel. With what stone, I ask him.', 'Nobody at home will believe what this place looks like.', 'The islanders toast their barley before they grind it. Keivami, they call it; it is gofio, the same as on the Canaries. It grows on you.', 'The ship is not coming back until spring. Maybe.'],
      kid: ['I found a crab with one claw. I named it Claw.', 'Can you whistle? Ivo can whistle with two fingers.'], old: ['When I was young, the dragon tree was already old.', 'Sit with me. We will say nothing for a while. It is good for you.'] },
    no: { any: ['Not now. My hands are full.', 'Later. Truly.', 'Mm.'] } },
  compliment: { ok: { kei: ['Hm. Kind words cost nothing. Thank you anyway.', 'You say that like you mean it.'], kas: ['You are too kind.', 'Flattery! On this island! I will take it.'], kid: ['Really? Really really?'], old: ['At my age, I will take any compliment going.'] },
    no: { any: ['Is that meant to be flattery?', 'Save it for someone who believes you.'] } },
  joke: { ok: { kei: ['Ha! That is a terrible joke. Tell it at supper.', 'Hah. The goats would laugh at that.'], kas: ['Ha! That one would go round the wine shop at home.', 'Ha! Terrible. Wonderful.'], kid: ['Hahaha! Again!'] },
    no: { kei: ['I do not understand. Is it a Castilian joke?'], any: ['...I do not get it.', 'Was that the end?'] } },
  story: { ok: { any: ['A shark as long as the boat? Of course it was.', 'And then? Do not stop there!'] }, no: { any: ['Nobody believes that one.', 'You told that one already. To me.'] } },
  impression: { ok: { any: ['Ha! That is the friar exactly!', 'Do Gil! Do Gil selling logs!'] }, no: { any: ['Who was that meant to be?'] } },
  day: null,
  insult: { ok: { kei: ['Words stay here. Remember that.', 'You are a guest at our hearths. Act like one.'], kas: ['How dare you!', 'Say that again and see.'], kid: ['That is mean!'], old: ['I have outlived worse than you.'] }, no: null },
  mock: { ok: { any: ['Very funny. Laugh while you can.', 'Is that how they talk where you come from?'] }, no: null },
  hug: { ok: { any: ['Oh! All right then.', 'Hm. You are warm, at least.'], kid: ['*hugs you round the middle*'] }, no: { any: ['Let us not.', 'I do not know you that well.'] } },
  flirt: { ok: { any: ['You are bold for a stranger.', 'Careful. I might believe you.'] }, no: { any: ['Not a chance.', 'Try that on someone else.'] } },
  apologize: { ok: { any: ['Fine. Do not do it again.', 'All right. We start again.'] }, no: { any: ['Words are easy.'] } },
  ask: { ok: { kei: ['The smell of the hearth when the barley is toasting.', 'The sea at night when it shines.', 'My children asleep. All of them, safe.'], kas: ['Wine. Real wine. And a bed that does not move.', 'Letters from home. None have come.', 'The bells. You do not know what you miss until it is gone.'], kid: ['Crabs! And climbing. And nobody telling me to stop.'], old: ['The sun on my back. A quiet morning.'] }, no: null }
};
for (const id of Object.keys(TK3_SOC)) { const S = typeof SOC !== 'undefined' && SOC[id]; if (!S || !TK3_SOC[id]) continue; const old = S.run;
  S.run = function (e) { const r = old.apply(this, arguments); try { tk3Note(e, id); TK3.stats.social++; if (r && r.say) { const T = TK3_SOC[id], w = tk3Who(e), o = T[r.ok ? 'ok' : 'no'];
        const L = o && tk3From(o, w); if (L && L.length && !/^For me\?|Coin!|^\*/.test(r.say)) r.say = tk3Fill(live3Pick(L, 'soc:' + id + ':' + e.v.name), e); } } catch (err) { live3Err('soc ' + id, err); } return r; }; }
for (const id of ['gift', 'coin', 'shove', 'attack', 'insult', 'mock', 'kiss', 'hands', 'sweet']) { const S = typeof SOC !== 'undefined' && SOC[id]; if (!S || TK3_SOC[id]) continue; const old = S.run; S.run = function (e) { tk3Note(e, id); return old.apply(this, arguments); }; }

/* the news: what is true in Valle de la Ceniza today first, then the old rumours */
{ const _ru = rumours; rumours = function () {
  const R = (_ru.apply(this, arguments) || []).slice(), A = [], s = tk3Situation();
  try { if (s.latch) A.push('Willa’s door shuts properly now. People noticed who mended it.'); } catch (_) {}
  try { if (FIGHT106S && FIGHT106S.done) A.push(FIGHT106S.outcome === 'win' ? 'They say you put Ivo on the ground. Nobody does that.' : 'Ivo says the new one listens. From Ivo that is praise.'); } catch (_) {}
  try { if (typeof FOG119 !== 'undefined' && FOG119.dens > .6) A.push('The cloud lay on the north slopes all morning. It will come back tonight.'); } catch (_) {}
  try { if (typeof SEA_119 !== 'undefined' && SEA_119.agents().some(a => a.type === 'seal')) A.push('There are sea wolves on the black rocks to the north. Leave them be; they bite.'); } catch (_) {}
  try { if (typeof SEA_119 !== 'undefined' && SEA_119.agents().some(a => a.type === 'turtle')) A.push('A turtle was grazing in the shallows off the south beach. Big as a door.'); } catch (_) {}
  try { if (CAMP70 && CAMP70.gil && CAMP70.gil.wood != null) A.push('Gil has ' + CAMP70.gil.wood + ' logs left at the landing. The price will not get better.'); } catch (_) {}
  try { if (s.stage === 'supper') A.push('Supper is at a quarter past five. Amara is setting fifteen places.'); } catch (_) {}
  if ((s.season === 1)) A.push('Hot wind from the east tomorrow, maybe. The air goes yellow when it comes.'); else if (s.season === 3) A.push('The rains are due. Check your roof.');
  return A.concat(R).slice(0, 7); }; }

/* neighbours talking to each other: drop what does not belong on the island, add what does */
const TK3_OUT = /apple|\bale\b|tavern|freeze the well|salt the pork|snow again|wolves will come|Mass on Sunday/i;
function tk3Pair(a, b) {
  const A = tk3Who(a), B = tk3Who(b), an = A.first, bn = B.first, T = [];
  if (A.kei && B.kei) T.push(
    [[a, 'Did the cloud reach your house this morning?'], [b, 'Up to the door. I could not see the goats.'], [a, 'They saw you, though.']],
    [[a, 'The Castilians count everything. Houses, people, goats.'], [b, 'Let them count. Counting is not keeping.']],
    [[a, 'Fish came in close last night.'], [b, 'Then we go out before the light, ' + bn + '.']],
    [[a, 'The bloom is coming. Keep the cloth on.'], [b, 'And burn the sameli at the door. I know.']],
    [[a, 'Kellan cut a new notch today.'], [b, 'For the new one?'], [a, 'For the new one.']],
    [[a, 'My grandmother said the dragon tree bleeds when it is cut.'], [b, 'It does. Red. I have seen it.']]);
  if (A.kas && B.kas) T.push(
    [[a, 'How long until the ship comes back?'], [b, 'Spring. If God wills it, and the captain does.']],
    [[a, 'The friar wants a chapel by Easter.'], [b, 'Out of what? Rushes and goat dung?']],
    [[a, 'There is no wine left. None.'], [b, 'Then we drink water like the islanders. God help us.']],
    [[a, 'The islanders eat that toasted barley with everything.'], [b, 'I tried it. With milk it is not so bad.']],
    [[a, 'Do you miss Seville?'], [b, 'Every day. And not at all.']],
    [[a, 'That cloud on the hills every morning. Like a lid.'], [b, 'The islanders say the pines drink it.']]);
  if ((A.kei && B.kas) || (A.kas && B.kei)) { const k = A.kei ? a : b, c = A.kei ? b : a; T.push(
    [[c, 'What is your word for water?'], [k, 'Ela.'], [c, 'Ela. Ela. I will remember it.']],
    [[c, 'Good morning to you.'], [k, 'Mm.']],
    [[k, 'Your friar stares at our doors.'], [c, 'He stares at everything. Do not mind him.']],
    [[c, 'Is it true you can talk with whistles across the valleys?'], [k, 'Some can. Not to you.']]); }
  T.push([[a, 'Have you seen ' + (bn === an ? 'Gil' : 'the new one') + ' today?'], [b, 'Walking the lanes like they own them. Maybe they do, now.']]);
  return T;
}
if (typeof convTopics === 'function') { const _ct = convTopics; convTopics = function (a, b, argue) {
  let T = _ct.apply(this, arguments) || []; try { if (argue) return T; T = T.filter(t => !t.some(L => TK3_OUT.test(String(L[1])))); const add = tk3Pair(a, b); T = T.concat(add, add); } catch (err) { live3Err('convTopics', err); } return T; }; }

/* the bubbles: a paper slip with an ink edge, readable over leaves and sky */
(function tk3Css() { try { if (document.getElementById('live3css')) return; const st = document.createElement('style'); st.id = 'live3css';
  st.textContent = '#bubbles .bub{background:rgba(247,240,224,.94)!important;color:#2a1c0c!important;border:1px solid rgba(60,40,20,.55);border-radius:10px;padding:5px 9px;width:fit-content!important;max-width:15rem;margin:0!important;translate:-50% calc(-100% - 8px);font:600 13px/1.3 Georgia,serif!important;box-shadow:0 2px 8px rgba(0,0,0,.35)}#bubbles .bub::after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:10px;margin-left:-5px;background:rgba(247,240,224,.94);border-right:1px solid rgba(60,40,20,.55);border-bottom:1px solid rgba(60,40,20,.55);transform:rotate(45deg)}#bubbles .bub{position:fixed}';
  document.head.appendChild(st); } catch (_) {} })();
window.TALK_1193 = { stats: () => Object.assign({}, TK3.stats), say: (n) => { const e = villagers().find(x => x.v.name.startsWith(n)); return e ? tk3Bark(e) : null; }, sit: () => tk3Situation() };

/* ---------- 2. fixes found in play (FX3) ---------- */
const FX3 = { n: {} };
function fx3Hit(k) { FX3.n[k] = (FX3.n[k] || 0) + 1; }
/* F1 'Valle de la Ceniza will remember that. you put your hands…': the remembered deed starts a sentence */
{ const _toast = toast; toast = function (kind, text) {
  if (typeof text === 'string') { if (kind === 'remember86') { const t2 = text.replace(/(remember that\.\s+)([a-z])/, (m, a, b) => a + b.toUpperCase()); if (t2 !== text) { fx3Hit('remember'); arguments[1] = t2; } }
  }
  return _toast.apply(this, arguments); }; }
/* F2 buying logs finished the tutorial goal 'Fell a tree…': the goal is about having logs, by any honest means */
try { const g = GOALS.find(g => g.id === 'log'); if (g) g.txt = 'Get logs: fell a tree with the work action and collect them with USE, or buy them'; } catch (_) {}
/* F3 a plant's gather prompt ('Dig bracken root') showed while you were facing a person to talk to them */
if (typeof findGather119 === 'function') { const _fg3 = findGather119; findGather119 = function () { const e = tgtEnt; if (e && e.v && !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 4.5) { fx3Hit('gather'); return null; } return _fg3.apply(this, arguments); }; }
/* F4 ground mist at midday: the valley mist belongs to cool mornings and dusk, not noon (my FOG v119 left a 30% floor) */
if (typeof fog9Amount === 'function') { const _fa = fog9Amount; fog9Amount = function () { const r = _fa.apply(this, arguments);
  try { const ph = phaseOf(tod) * 6.28318, s = Math.sin(ph), c = Math.cos(ph); const cool = (s > -.15 && s < .38 && c > -.2) || (s > -.15 && s < .25 && c < 0); if (!cool) FOG119.mist = Math.min(FOG119.mist, (WX.fog || 0) * .5);
    /* the evening cloud, lit pink by a low sun, filled the whole background of the first supper (a blown-out pink wall behind the faces,
       drawn over with ink lines). Thinner in the evening, and thinner still behind a cinematic. */
    if (c < 0 && s > -.2 && s < .32) { FOG119.dens *= .62; FOG119.mist *= .6; } if (typeof CINE84 !== 'undefined' && CINE84.on) { FOG119.dens = Math.min(FOG119.dens, .42); FOG119.mist = Math.min(FOG119.mist, .2); } } catch (_) {} return r; }; }
window.FIX_1193 = { hits: () => Object.assign({}, FX3.n) };
/* F5 Ivo's lane test ended badly in play: in the free round a swing with the work axe in hand ended the test as 'stopped' and unholstered the
   axe, the brawl went on, and Ivo lay unconscious in a bush for '15 min' with no closing beat. The test is fists only: a swing with a tool in
   hand now puts the tool away first (once told), and if Ivo is still knocked down at the end of a consented test it counts as a win and he comes
   round within half a minute. */
if (typeof cbStart === 'function') { const _cbs = cbStart; cbStart = function (kind) {
  try { if (FIGHT106.on && !CB.holster && cbWeapon() && !(typeof kickKind112 === 'function' && kickKind112(kind))) { CB.holster = true; FIGHT106.holster = true; fx3Hit('testHolster');
      if (!FX3.toldHolster) { FX3.toldHolster = 1; toast('fight1193', 'You put the axe away. Ivo’s test is fists only.', 2600); } } } catch (_) {}
  return _cbs.apply(this, arguments); }; }
/* a knockout in the free round is the test's end, not a crime: Ivo does not wake 'knowing' you assaulted him, witnesses do not run to raise
   the hearths over it, and he comes round as the man who asked for the test. (Shortening the knockout on its own, tried first, woke him mid-brawl.) */
function fx3TestKO(e) { try { if (!e || !e.v) return false; const iv = typeof ivo106 === 'function' ? ivo106() : null; if (e !== iv && e !== FIGHT106.e) return false;
  return !!(FIGHT106.on || (FIGHT106S && FIGHT106S.done && FIGHT106S.day === dayCount && live3Now() - (FX3.testEndT || -99) < 30)); } catch (_) { return false; } }
function fx3Consent(e) { try { if (e.ko72) e.ko72.knows = false; if (e.v.ko105) e.v.ko105.pending = 0; e.v.testKO1193 = dayCount;
  for (const w of villagers()) if (w.v.report && w.v.report.kind === 'assault' && (w.v.report.t || 0) < 40) { w.v.report = null; w.cur = null; fx3Hit('witnessCleared'); } } catch (_) {} }
if (typeof endTest106 === 'function') { const _et = endTest106; endTest106 = function (outcome, yielder) {
  const e = FIGHT106.e;
  try { if (FIGHT106.on && e && outcome === 'stopped' && FIGHT106.real && ((e.brawl && e.brawl.ko > 0) || (typeof asleep72 === 'function' && asleep72(e)))) { outcome = 'win'; fx3Hit('testWin'); } } catch (_) {}
  FX3.testEndT = live3Now(); const r = _et.call(this, outcome, yielder);
  try { if (e && (e.ko72 || (e.brawl && e.brawl.ko > 0))) fx3Consent(e); } catch (_) {}
  return r; }; }
if (typeof ko72 === 'function') { const _ko = ko72; ko72 = function (e, how, by) { const r = _ko.apply(this, arguments);
  try { if (r && fx3TestKO(e)) { fx3Consent(e); if (e.ko72 && typeof now71 === 'function') e.ko72.until = Math.min(e.ko72.until, now71() + 1.5 / 60); fx3Hit('testKO'); } } catch (_) {} return r; }; }
try { HH.on('wake72:after', function (e) { try { if (e && e.v && e.v.testKO1193 === dayCount) { e.v.testKO1193 = -1; e.flee = null; if (e.state === 'flee') e.state = null;
      npcSay(e, live3Pick(['Good. You kept your feet. My head will not thank you.', 'Ha. That is the test passed. Help me up.', 'Enough. You can stand in a doorway. That is all I wanted to know.'], 'ivoWake'), 3600); fx3Hit('ivoWake'); } } catch (_) {} }, { id: 'live3/ivoWake', owner: 'claudeA', order: 900 }); } catch (_) {}
/* F6 the action list on a person ran to 20-27 entries (lead's note N4: long for a phone; seven pages of the wheel on Ivo). The six social
   categories (Friendly, Funny, Romance, Mean, Mischief, Work) are folded into one "Social…" entry that opens them, in their old order,
   where the first of them stood. Story steps, Talk and the topic asks stay on the first pages. */
const FX3_CATS = ['Friendly', 'Funny', 'Romance', 'Mean', 'Mischief', 'Work'];
try { HH.on('actionsFor:filter', function (o) { try {
    if (!Array.isArray(o) || o.length < 10) return o; const idx = []; o.forEach((a, i) => { if (a && FX3_CATS.includes(a.n)) idx.push(i); }); if (idx.length < 3) return o;
    const sub = idx.map(i => o[i]); sub.name = 'Social with ' + String((tgtEnt && tgtEnt.v && tgtEnt.v.name) || o.name || '').split(' ')[0]; /* not the full name: openConv78 takes any pie named for the target */ sub.icon = o.icon || ''; const first = idx[0];
    const out = o.filter((a, i) => !idx.includes(i)); out.splice(first, 0, { n: 'Social…', ic: '', fn: () => { try { openPie(sub); } catch (_) {} }, live1193: 1 });
    for (const k of Object.keys(o)) if (isNaN(+k)) out[k] = o[k]; fx3Hit('social'); return out; } catch (e) { return o; } }, { id: 'live3/socialFold', owner: 'claudeA', order: 99000 }); } catch (e) { live3Err('F6', e); }
/* F5b the wake72:after hook above did not run in play (Ivo woke through another path and spent fifty seconds "Fighting you" with flee set).
   A tick check does the same job whichever path wakes him: once the test knockout is over, the flee and brawl are cleared and he speaks. */
function fx3WakeCheck() { try { for (const e of villagers()) { if (!e.v || e.v.testKO1193 !== dayCount || e.ko72 || e.dead) continue;
    e.v.testKO1193 = -1; e.flee = null; e.brawl = null; if (e.state === 'flee') e.state = 'wander'; if (/Fighting you|Down for the count/.test(e.v.act || '')) e.v.act = 'Getting up after the test';
    npcSay(e, live3Pick(['Good. You kept your feet. My head will not thank you.', 'Ha. That is the test passed. Help me up.', 'Enough. You can stand in a doorway. That is all I wanted to know.'], 'ivoWake'), 3600); fx3Hit('ivoWake'); } } catch (_) {} }
try { let acc = 0; HH.on('tick:after', function (dt) { acc += dt || 0; if (acc < .5) return; acc = 0; fx3WakeCheck(); }, { id: 'live3/ivoWakeTick', owner: 'claudeA', order: 99001 }); } catch (e) { live3Err('F5b', e); }
/* F7 the first supper scene began when the third person sat down. In play that was Gil, Diego and Ines; Amara (the host), Willa and
   Kellan were still walking up the lane, so the 119.2 reshoot could not find them, fell back to the v86 reel, and the scene played
   Amara's, Willa's and Kellan's lines over a headless torso and the backs of strangers. Now the scene waits for the host and four at
   the table (Jessie's choice), or plays near the end of supper if Amara never comes, and plays only when the reshot reel has its people; it never falls back to the old reel. */
function fx3SupperReady() { try { const q = CAMP70.supper; if (!q || q.status !== 'open') return false; const T = supperTable86(); if (!T) return false;
    const near = n => villagers().some(e => e.v && e.v.name === n && !e.dead && Math.hypot(e.x - T.x, e.z - T.z) < 4.5);
    const seated = Object.values(q.people || {}).filter(p => p.t > 2).length, inv = (q.invited || []).length || 6;
    if (near('Amara Vale') && seated >= Math.min(4, inv)) return true; /* Jessie's call (119.3): wait for the host */
    const amara = villagers().find(e => e.v && e.v.name === 'Amara Vale' && !e.dead); if (!amara && seated >= 3) return true;
    return gameHour() >= q.end - .3 && seated >= 3; } catch (_) { return false; } }
try { const old = supperCheck86; supperCheck86 = function (dt) { if (!fx3SupperReady()) return;
    let ok = false; try { const s = reelSupper119(); ok = !!(s && s.length >= 3); } catch (_) {} if (!ok) return; fx3Hit('supperScene'); return old.apply(this, arguments); }; } catch (e) { live3Err('F7', e); }
/* F8 in the supper scene Amara was filmed from behind for both of her lines: the shot picks its angle in front of her face on the
   first frame, then she kept walking to her place and turned away. Now a person being filmed holds still and keeps facing the lens
   for the length of their shot (the people at the table are seated anyway). */
try { const old = reelSupper119; reelSupper119 = function () { const shots = old.apply(this, arguments); try { for (const s of shots || []) { if (!s || !s.e119 || !s.stage) continue; const st = s.stage, e = s.e119;
        s.stage = function () { if (s._hx == null) { s._hx = e.x; s._hz = e.z; } st.apply(this, arguments); try { e.x = s._hx; e.z = s._hz; e.vx = 0; e.vz = 0; if (s._a != null) e.yaw = s._a - Math.PI - .35; } catch (_) {} }; fx3Hit('supFace'); } } catch (_) {} return shots; }; } catch (e) { live3Err('F8', e); }

/* ---------- F9. climbing out of the sea ----------
   Jessie (28 Nov): "swimming around the island, in many places you can't get back on". Measured: of 80 random shore spots, 36 would
   not let a swimmer out, including 10 of 46 flat beaches. The haul-out only looked at ledges under 1.45 m and judged their height
   from the ground blocks alone (rock that is not dirt or stone was invisible to it), and a wader pushing into a one-block step under
   water could not jump it. Here the column ahead is read as the body meets it: a swimmer or wader pushing into anything whose top is
   up to 2.6 m over the water scrambles out over a moment (rough island rock has holds; a person can pull up onto a ledge of chest to
   head height from the water with effort). Higher cliffs say so once and point to the nearest place to land. */
const SC3 = { on: null, push: 0, hintT: 0, n: 0, fail: 0 };
function sc3Ledge(ax, az, y0) { for (let y = y0; y <= y0 + 4; y++) if (solidAt(ax, y - 1, az) && !solidAt(ax, y, az) && !solidAt(ax, y + 1, az) && world[IDX(ax, y, az)] !== WATER) return y; return null; }
function sc3Exit(maxH) { let best = null; const px = Math.floor(P.x), pz = Math.floor(P.z), sfc = SEA + 1;
  for (let r = 2; r <= 48 && !best; r += 2) for (let a = 0; a < 32; a++) { const x = Math.floor(px + Math.cos(a / 32 * 6.283) * r), z = Math.floor(pz + Math.sin(a / 32 * 6.283) * r); if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2) continue; if (world[IDX(x, SEA, z)] !== WATER) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = sc3Ledge(x + dx, z + dz, SEA); if (t != null && t - sfc <= maxH) { best = { x: x + dx, z: z + dz, r }; break; } } if (best) break; }
  return best; }
function sc3Tick(dt) {
  if (!running || inMenu || SC3.off) return; if (SC3.on) { const S = SC3.on; S.t += dt; const k = Math.min(1, S.t / S.dur), up = Math.min(1, k / .7), e = up * up * (3 - 2 * up), f = Math.max(0, (k - .45) / .55);
      P.x = S.a[0] + (S.b[0] - S.a[0]) * f; P.z = S.a[2] + (S.b[2] - S.a[2]) * f; P.y = S.a[1] + (S.b[1] - S.a[1]) * e; P.vx = P.vz = 0; P.vy = 0;
      if (k >= 1) { P.onGround = true; SC3.on = null; SC3.n++; } return; }
  const wet = (typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade)) || waterAt(P.x, P.y + .3, P.z); if (!wet) { SC3.push = 0; return; }
  const [kx, kz] = kbMove(); const ix = inp.mx + kx, iz = inp.mz + kz; if (Math.hypot(ix, iz) < .4) { SC3.push = 0; return; }
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw); let dx = -sy * iz + cy * ix, dz = -cy * iz - sy * ix; const dl = Math.hypot(dx, dz); dx /= dl; dz /= dl;
  const ax = Math.floor(P.x + dx * (P.hw + .45)), az = Math.floor(P.z + dz * (P.hw + .45)), fy = Math.floor(P.y + .05);
  if (!solidAt(ax, fy, az) && !solidAt(ax, fy + 1, az)) { SC3.push = 0; return; } /* nothing in the way */
  SC3.push += dt; if (SC3.push < .22) return;
  const top = sc3Ledge(ax, az, fy), surf = (typeof SW119 !== 'undefined' && SW119.surf != null) ? SW119.surf : SEA + 1;
  if (top != null && top - surf <= (SC3.max ?? 2.6) && top - P.y <= 3.8) { const bx = ax + .5 - dx * .05, bz = az + .5 - dz * .05; if (coll(bx, top + .02, bz, P.hw, P.h)) return;
    const hgt = Math.max(.3, top - P.y); SC3.on = { t: 0, dur: .3 + hgt * .32, a: [P.x, P.y, P.z], b: [bx, top + .02, bz] }; SC3.push = 0;
    if (!isCreative()) P.stam = Math.max(0, P.stam - 4 - hgt * 3); try { sw119Sfx('haul'); } catch (_) {} return; }
  if (SC3.push > 1.4 && SW119 && SW119.swim && performance.now() > SC3.hintT) { SC3.hintT = performance.now() + 25000; SC3.fail++;
    const ex = sc3Exit(2.6), way = ex ? (() => { const a = Math.atan2(ex.x + .5 - P.x, -(ex.z + .5 - P.z)); return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; })() : null;
    toast('sc3', ex ? 'Too sheer to climb here. Lower rock about ' + Math.max(6, Math.round(Math.hypot(ex.x - P.x, ex.z - P.z) * 3.281)) + ' feet ' + way + '.' : 'Too sheer to climb here. Swim along the shore for a beach or low rocks.', 5000); }
}
try { HH.on('tick:after', function (dt) { try { sc3Tick(Math.min(.1, dt || 1 / 60)); } catch (err) { live3Err('F9', err); } }, { id: 'live3/scramble', owner: 'claudeA', order: 99002 }); } catch (e) { live3Err('F9hook', e); }
window.SCRAMBLE_1193 = SC3;

/* ---------- F10. shrines: an action, not a pop-up every time ----------
   Walking slowly past any wayside cross, hearth-stone or shrine opened a modal panel each time (found while building next to the
   settlers' cross). The panel now opens on the first visit only (in-place edit); after that, standing at a shrine offers an action. */
try { HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a) || typeof f118On !== 'function' || !f118On()) return a; const F = f118S(), sh = F.shrines.find(s => Math.hypot(s.x - P.x, s.z - P.z) < 2.6); if (!sh) return a; const D = FAITH118[sh.g]; if (!D) return a;
    if (!a.some(x => x && /offering/i.test(x.n || ''))) a.push({ n: 'Leave an offering · ' + D.name, ic: '', fn: () => f118Offer(sh) }); } catch (err) { live3Err('F10', err); } return a; }, { id: 'live3/shrineAction', owner: 'claudeA', order: 99003 }); } catch (e) { live3Err('F10hook', e); }

/* ---------- F11. questions in their own fold ----------
   Gil in the heir's time offered 23 actions (side quest, the father, trade, carry, eleven questions...). The pure questions ("Who is
   Gil?", "Ask about the yard boundary", "The ship", "Talk about life in this town"...) now sit in one "Questions…" entry where the first
   of them stood. Story steps, trade, Talk, Social and verbs stay on the first page. */
const FX3_Q = /^(Who |What |Where |Why |How |Ask (about|[A-Z][\w’']+ about) |Ask to see |Talk about |Speak about |The [a-z ]+$|Is |Are |Do |Does )/;
try { HH.on('actionsFor:filter', function (o) { try {
    if (!Array.isArray(o) || o.length < 12) return o; const idx = []; o.forEach((a, i) => { if (a && !a.live1193 && !a.story && FX3_Q.test(a.n || '') && !/my father|Side quest/.test(a.n)) idx.push(i); }); if (idx.length < 4) return o;
    const sub = idx.map(i => o[i]); sub.name = 'Questions for ' + String((tgtEnt && tgtEnt.v && tgtEnt.v.name) || o.name || '').split(' ')[0]; sub.icon = o.icon || ''; const first = idx[0];
    const out = o.filter((a, i) => !idx.includes(i)); out.splice(first, 0, { n: 'Questions…', ic: '', fn: () => { try { openPie(sub); } catch (_) {} }, live1193: 1 });
    for (const k of Object.keys(o)) if (isNaN(+k)) out[k] = o[k]; fx3Hit('questions'); return out; } catch (e) { return o; } }, { id: 'live3/questionFold', owner: 'claudeA', order: 99010 }); } catch (e) { live3Err('F11', e); }

/* ---------- 3. speed (PF3) ---------- */
/* P1 wild horses: every horse was ~31 separate draws at full detail at any distance (12 horses at 60-100 m = 372 draws a frame, half of all draws).
   Past 30 m the small parts go (eyes, nostrils, ears, hooves, upper leg caps, the second tail piece, tack details); past 60 m only body, neck,
   head, mane and lower legs remain; past the haze (where FOG v119 dissolves trees) they are not drawn at all. */
const PF3 = { lod: 0, skipped: 0, drawn: 0, sets: null };
function pf3Sets() { if (PF3.sets || typeof HMESH === 'undefined' || !HMESH.ok) return PF3.sets; const M = HMESH;
  const small = new Set([M.eye, M.nostril, M.ear, M.hoof, M.pommel].filter(Boolean)), mid = new Set([...small, M.shoulder, M.quarter, M.tail2, M.muzzle, M.withers, M.croup, M.blanket, M.gaskin].filter(Boolean));
  PF3.sets = [null, small, mid]; return PF3.sets; }
if (typeof hm === 'function') { const _hm = hm; hm = function (par, M, mesh) { if (PF3.lod) { const S = PF3.sets && PF3.sets[PF3.lod]; if (S && S.has(mesh)) { PF3.skipped++; return; } } return _hm.apply(this, arguments); }; }
if (typeof drawHorse === 'function') { const _dh = drawHorse; drawHorse = function (h) {
  if (!h || bmOn || (typeof CAS !== 'undefined' && CAS.on) || h === (typeof myHorse !== 'undefined' ? myHorse : null) || P.riding) return _dh.apply(this, arguments);
  const d = Math.hypot(h.x - camEx, h.z - camEz); const haze = typeof FOG119 !== 'undefined' && FOG119.on && FOG119.treeD ? FOG119.treeD + 6 : 1e9;
  if (d > haze) { PF3.skipped += 31; return; } pf3Sets(); PF3.lod = d > 60 ? 2 : d > 30 ? 1 : 0; PF3.drawn++;
  try { return _dh.apply(this, arguments); } finally { PF3.lod = 0; } }; }
window.PERF_1193 = { horses: () => ({ drawn: PF3.drawn, skipped: PF3.skipped }) };

/* ---------- 4. detail (DT3) ---------- */
/* D1 the settlers' trees. Near the colony's buildings FLORA v119 brings back the settlers' trees, but they were drawn with the old blocky
   oak, beech and birch crowns (stacked cubes), the least detailed thing on the island, and the wrong trees: the Castilians who settled the
   Canaries in the 1400s planted figs, vines and almonds first (chestnuts came later). Now:
   - Fig (Ficus carica): smooth pale-grey bark, a low trunk that splits into sinuous limbs and spreads wider than it is tall, big dark lobed
     leaves clustered at the twig ends, green-purple figs in summer and autumn, bare grey limbs in winter.
   - Scots pine and spruce (never planted here) are drawn as the island pine.
   - Almond (Prunus dulcis): dark fissured bark, a twisted trunk, an open vase of upswept limbs, narrow pale leaves; in late winter it
     flowers white and pink before the leaves (the almond blossom of the Canary uplands). */
const DT3 = { built: 0, swapped: 0 };
function dt3Lobed(s, p, d, len, c0, c1, ink) {   /* a fig leaf: five lobes fanned from one stalk, read as the lobed silhouette */
  const up = [0, 1, 0], side = nrm82([d[2], 0, -d[0]]).map(v => isFinite(v) ? v : 0);
  for (let i = -2; i <= 2; i++) { const a = i * .5, dd = nrm82([d[0] + side[0] * a, d[1] + .08 * (2 - Math.abs(i)), d[2] + side[2] * a]);
    leaf119(s, { p, d: dd, len: len * (1 - Math.abs(i) * .16), w: len * .32, seg: 2, cols: 5, shape: 'oval', droop: .1, c0, c1, vein: [.55, .66, .4], ink, inkK: .7, upN: .55 }); }
}
function fig1193(s0, seed, lite, mode) {   /* mode: 'leaf', 'fruit' (summer/autumn), 'bare' (winter) */
  const rnd = k => hash81(Math.floor(seed * 1000) + 61, k, 1193);
  const s = shade119(s0, (x, y, z) => y > 1.6 ? cl119(.55 + Math.hypot(x, z) * .14 + (y - 1.6) * .08) : cl119(.72 + y * .12));
  const bark = (p, n) => { const v = vn82(p[0] * 6 + seed, p[1] * 3, p[2] * 6), li = fbm82(p[0] * 4, p[1] * 4 + seed, p[2] * 4); let c = mix82([.52, .52, .5], [.7, .7, .67], v); if (li > .62) c = mix82(c, [.74, .76, .62], cl119((li - .62) * 5)); if (n[1] < -.2) c = scl82(c, .82); return c; };
  /* the trunk: short, a little twisted, flaring at the foot */
  const tr = []; for (let i = 0; i <= 5; i++) { const t = i / 5; tr.push({ p: [Math.sin(t * 3 + seed * 6) * .1, t * 1.2, Math.cos(t * 2.5 + seed) * .08], r: .2 * (1 - t * .35) + (t < .15 ? (.15 - t) * .8 : 0) }); }
  tube82(s, tr, { seg: lite ? 6 : 10, col: bark, rf: (a, t) => 1 + .12 * Math.sin(a * 4 + t * 3) });
  const tips = [], limbs = lite ? 4 : 6;
  for (let i = 0; i < limbs; i++) {
    const a = i / limbs * 6.2832 + rnd(i) * .7, L = 1.7 + rnd(10 + i) * .9, rise = 1.3 + rnd(20 + i) * .9;
    const b = [Math.cos(a) * .08, 1.15, Math.sin(a) * .08], m = [Math.cos(a) * L * .45, 1.15 + rise * .55, Math.sin(a) * L * .45], e = [Math.cos(a) * L, 1.1 + rise, Math.sin(a) * L];
    tube82(s, path119(b, m, e, lite ? 3 : 6, .11, .03), { seg: lite ? 5 : 7, col: bark });
    for (let j = 0; j < (lite ? 1 : 3); j++) { const t = .55 + j * .18, c = bez119(b, m, e, t), ba = a + (j - 1) * .9, l2 = .7 + rnd(30 + i * 3 + j) * .5, tip = [c[0] + Math.cos(ba) * l2, c[1] + .35 + rnd(40 + j) * .3, c[2] + Math.sin(ba) * l2];
      tube82(s, [{ p: c, r: .04 }, { p: tip, r: .014 }], { seg: 4, col: bark }); tips.push(tip); }
    tips.push(e);
  }
  if (mode === 'bare') { for (const t of tips) for (let k = 0; k < (lite ? 1 : 3); k++) { const a = k * 2.1 + t[0], e = [t[0] + Math.cos(a) * .35, t[1] + .25, t[2] + Math.sin(a) * .35]; tube82(s, [{ p: t, r: .014 }, { p: e, r: .005 }], { seg: 3, col: bark }); } return; }
  let k = 0;
  for (const t of tips) {
    const R = .62 + rnd(50 + k) * .25;
    /* a soft inner mass so the crown reads solid from afar, then the big leaves on the outside */
    lump82(s, { x: t[0], y: t[1] + .1, z: t[2], rx: R * (lite ? .95 : .6), ry: R * (lite ? .6 : .38), rz: R * (lite ? .95 : .6), seg: lite ? 7 : 8, ring: lite ? 4 : 5, rough: .45, seed: k * 7 + seed,
      col: (q, n) => { const sp = vn82(q[0] * 7 + k, q[1] * 7, q[2] * 7), sun = Math.max(0, n[1] * .7 + n[0] * .3); return mix82([.07, .17, .06], [.22, .4, .12], sun * .7 + sp * .3); } });
    if (!lite) for (let i = 0; i < 16; i++) { const u = hash81(k * 13 + 3, i, 7), v = hash81(k * 7 + 5, i, 9), th = Math.acos(1 - 1.6 * u), ph = v * 6.2832, nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const p = [t[0] + nn[0] * R * .8, t[1] + .1 + nn[1] * R * .5, t[2] + nn[2] * R * .8], sun = Math.max(0, nn[1] * .6 + nn[0] * .3);
      dt3Lobed(s, p, nrm82([nn[0], nn[1] * .6 + .35, nn[2]]), .26 + hash81(i, k, 3) * .08, mix82([.08, .2, .07], [.16, .34, .11], sun), mix82([.17, .36, .12], [.4, .6, .2], sun), [.02, .06, .02]);
      if (mode === 'fruit' && i % 4 === 0) { const f = [p[0] - nn[0] * .08, p[1] - .08, p[2] - nn[2] * .08], ripe = hash81(i, k, 21);
        lump82(s, { x: f[0], y: f[1], z: f[2], rx: .04, ry: .055, rz: .04, seg: 6, ring: 4, seed: i, col: (q, n) => mix82(ripe > .5 ? [.26, .1, .22] : [.32, .44, .16], ripe > .5 ? [.52, .26, .42] : [.56, .66, .3], Math.max(0, n[1]) * .7) }); } }
    k++;
  }
}
function almond1193(s0, seed, lite, mode) {   /* mode: 'leaf' or 'bloom' */
  const rnd = k => hash81(Math.floor(seed * 1000) + 83, k, 1194);
  const s = shade119(s0, (x, y, z) => y > 1.4 ? cl119(.6 + Math.hypot(x, z) * .15) : cl119(.7 + y * .15));
  const bark = (p, n) => { const f = Math.abs(Math.sin(p[1] * 22 + vn82(p[0] * 9, p[1] * 2, p[2] * 9) * 6)), v = vn82(p[0] * 5 + seed, p[1] * 5, p[2] * 5); let c = mix82([.16, .12, .1], [.32, .25, .2], v); if (f > .85) c = scl82(c, .6); return c; };
  const tr = []; for (let i = 0; i <= 5; i++) { const t = i / 5; tr.push({ p: [Math.sin(t * 5 + seed * 4) * .12, t * 1.1, Math.cos(t * 4) * .1], r: .14 * (1 - t * .4) }); }
  tube82(s, tr, { seg: lite ? 5 : 9, col: bark, rf: (a, t) => 1 + .18 * Math.sin(a * 5 + t * 7) });
  const tips = [], limbs = lite ? 4 : 5;
  for (let i = 0; i < limbs; i++) { const a = i / limbs * 6.2832 + rnd(i) * .8, L = .9 + rnd(10 + i) * .6, H = 2.6 + rnd(20 + i) * 1.1;
    const b = [0, 1.05, 0], m = [Math.cos(a) * L * .5, 1.9, Math.sin(a) * L * .5], e = [Math.cos(a) * L * 1.3, H, Math.sin(a) * L * 1.3];
    tube82(s, path119(b, m, e, lite ? 3 : 6, .08, .02), { seg: lite ? 4 : 6, col: bark });
    for (let j = 0; j < (lite ? 2 : 5); j++) { const t = .4 + j * .12, c = bez119(b, m, e, t), ba = a + (j % 2 ? .8 : -.8) + rnd(30 + j) * .4, l2 = .45 + rnd(40 + i + j) * .4, tip = [c[0] + Math.cos(ba) * l2, c[1] + .4 + rnd(50 + j) * .25, c[2] + Math.sin(ba) * l2];
      tube82(s, [{ p: c, r: .025 }, { p: tip, r: .008 }], { seg: 3, col: bark }); tips.push(tip); }
    tips.push(e); }
  let k = 0;
  for (const t of tips) {
    if (mode === 'bloom') {   /* white-pink clusters along bare twigs */
      lump82(s, { x: t[0], y: t[1], z: t[2], rx: lite ? .42 : .26, ry: lite ? .32 : .2, rz: lite ? .42 : .26, seg: lite ? 6 : 7, ring: 4, rough: .6, seed: k, col: (q, n) => { const sp = vn82(q[0] * 16 + k, q[1] * 16, q[2] * 16); return mix82([.86, .74, .78], [.99, .95, .96], sp * .6 + Math.max(0, n[1]) * .4); } });
      if (!lite) for (let i = 0; i < 9; i++) { const a = i * 2.39996 + k, r = .2 + hash81(i, k, 3) * .14, p = [t[0] + Math.cos(a) * r, t[1] + (hash81(i, k, 5) - .5) * .3, t[2] + Math.sin(a) * r];
        for (let q = 0; q < 5; q++) { const qa = q * 1.2566 + i; blade82(s, { p, d: nrm82([Math.cos(qa), .5, Math.sin(qa)]), len: .05, w: .035, seg: 1, shape: 'leaf', c0: [.96, .82, .86], c1: [1, .97, .98] }); }
        lump82(s, { x: p[0], y: p[1] + .01, z: p[2], rx: .012, ry: .012, rz: .012, seg: 4, ring: 3, col: () => [.82, .3, .42] }); }
    } else {
      lump82(s, { x: t[0], y: t[1] + .05, z: t[2], rx: lite ? .5 : .32, ry: lite ? .36 : .24, rz: lite ? .5 : .32, seg: lite ? 6 : 8, ring: lite ? 4 : 5, rough: .5, seed: k, col: (q, n) => mix82([.2, .3, .14], [.42, .54, .26], Math.max(0, n[1]) * .6 + vn82(q[0] * 9, q[1] * 9, q[2] * 9) * .3) });
      if (!lite) for (let i = 0; i < 16; i++) { const u = hash81(k * 11, i, 3), v = hash81(k * 5, i, 4), th = Math.acos(1 - 1.6 * u), ph = v * 6.2832, nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
        const sun = Math.max(0, nn[1] * .6 + nn[0] * .3); leaf119(s, { p: [t[0] + nn[0] * .34, t[1] + .05 + nn[1] * .26, t[2] + nn[2] * .34], d: nrm82([nn[0], nn[1] * .5 + .3, nn[2]]), len: .17, w: .03, seg: 2, droop: .15, c0: mix82([.26, .38, .2], [.4, .52, .28], sun), c1: mix82([.42, .56, .3], [.66, .76, .44], sun), ink: [.06, .1, .05], upN: .6 }); }
    }
    k++;
  }
}
try { for (let v = 0; v < 3; v++) { const sd = [.21, .53, .84][v];
    def119('fig1193' + v, (s, l) => fig1193(s, sd, l, 'leaf'), { sway: .12, H: 4.2, push: [0, 0, 1, .4], gloss: .35, near: 18 });
    def119('figf1193' + v, (s, l) => fig1193(s, sd, l, 'fruit'), { sway: .12, H: 4.2, push: [0, 0, 1, .4], gloss: .35, near: 18 });
    def119('figb1193' + v, (s, l) => fig1193(s, sd, l, 'bare'), { sway: .04, H: 4.2, push: [0, 0, 1, .1], gloss: .1, near: 18 });
    def119('alm1193' + v, (s, l) => almond1193(s, sd, l, 'leaf'), { sway: .14, H: 4, push: [0, 0, 1, .4], gloss: .2, near: 16 });
    def119('almb1193' + v, (s, l) => almond1193(s, sd, l, 'bloom'), { sway: .1, H: 4, push: [0, 0, 1, .3], gloss: .1, near: 16 }); } DT3.built = 1; } catch (e) { live3Err('D1 defs', e); }
const DT3_EU = new Set(['oak', 'beech', 'birch', 'apple', 'poplar', 'willow']);
if (typeof treeModel === 'function') { const _tm = treeModel; treeModel = function (sp, h, seed, season) {
  try { if (DT3.built && DT3_EU.has(sp) && IB.ext && !(typeof FALL82 !== 'undefined' && FALL82.on) && F119.island()) {
      const v = Math.floor((seed || 0) * 2.999), fig = ((seed || 0) * 7.31) % 1 < .62, tint = .94 + ((seed * 5.17) % 1) * .12, se = season ?? (typeof treeSeason === 'function' ? treeSeason() : 1);
      const name = fig ? (se === 3 ? 'figb1193' : se === 1 || se === 2 ? 'figf1193' : 'fig1193') + v : (se === 3 ? 'almb1193' : 'alm1193') + v, k = (h || 5) / (fig ? 4.6 : 4.4); DT3.swapped++;
      return [[name, 0, 0, 0, k, k, k, tint, tint, tint, 1]]; }
    if (DT3.built && (sp === 'pine' || sp === 'spruce') && IB.ext && !(typeof FALL82 !== 'undefined' && FALL82.on) && F119.island()) { const v = Math.floor((seed || 0) * 2.999), k = (h || 8) / 10, tint = .94 + ((seed * 7.13) % 1) * .12; DT3.swapped++; return [['pine82' + v, 0, 0, 0, k, k, k, tint, tint, tint, 1]]; } } catch (e) { live3Err('D1 model', e); }
  return _tm.apply(this, arguments); }; }
/* D2 the coin of the opening shot (the first thing the game shows): it was a plain twelve-sided disc. A hand-struck gold dobla of Juan II:
   a round, slightly uneven flan, a raised rim of beading, and the castle of Castile struck in the middle (three towers on a wall), a little worn. */
if (typeof c117CoinOne === 'function') { c117CoinOne = function (d, stained) {
  const gold = stained ? [.85, .38, .16] : K117.gold, hi = gold.map(v => Math.min(1, v * 1.18)), lo = gold.map(v => v * .78);
  mbCyl(d, [0, 0, 0], [0, .0045, 0], .0182, .0178, 22, gold, true, 7);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, r = .0164; mbBox(d, Math.cos(a) * r, .0048, Math.sin(a) * r, .0016, .0009, .0016, hi, a, 0, 0, i); }
  mbBox(d, 0, .0049, .0025, .0118, .0012, .0034, hi, 0, 0, 0, 31);                         /* the wall */
  for (const [x, h] of [[-.0046, .0058], [0, .0074], [.0046, .0058]]) mbBox(d, x, .0049, -.0011 - h * .35, .0026, .0012, h, hi, 0, 0, 0, 40 + x * 1e4);   /* three towers */
  mbBox(d, 0, .0050, .0032, .0024, .0011, .0018, lo, 0, 0, 0, 51);                         /* the gate */
  if (stained) mbEll(d, [.004, .0052, -.003], [.01, .0016, .008], K117.stain, 5, .3, 3);
}; DT3.coin = 1; }

/* ---------- 5. tongues and cultures in play (TG3) ----------
   Built on the existing language data (KEILAN72, CONTACT72) and the Game Bible's Languages section and the mainland peoples brief.
   - Keilan: words for what this pass put in front of the player (the cloud, the sea's animals, black sand, the friar's writing, the
     settlers' new trees) made by the island's sound rules (m n t k s h v l r th, open syllables or final n/l/s, no b p g d), and phrases
     built by its grammar (SOV, case endings, every statement marks how the speaker knows it: -tha saw, -sen told, -ka worked out, -ruu custom).
   - Acceptance is heard, not shown: an islander greets a newcomer with "Keilasa si" (you are at the hearth) and switches to
     "Keilasa nasi" (we are at the hearth, you with us) once they feel warm toward you. In talk, nera (we, not you) becomes nasi.
   - Shore talk, the first jargon between the hearths and the settlers, is heard when a Keilan and a Castilian talk to each other.
   - Castilians keep their own worlds: the friar's Latin, the Basque watchman's words, the Genoese trader's oaths.
   - The mainland peoples (when the boat has come) greet and grieve in Saro, Tálo and Hiromb, shown with their meaning. */
const TG3 = { added: 0, phrases: 0, heard: {} };
const TG3_LEX = [
  { w: 'ulumai', gloss: 'cloud; the wet cloud that lies on the slopes', short: 'cloud', pos: 'noun', tier: 2, say: 'u.lu.MAI' },
  { w: 'ulumaivena', gloss: 'the cloud sea: the cloud lying below the high ground like water', short: 'cloud sea', pos: 'noun', tier: 3, say: 'u.lu.mai.VE.na' },
  { w: 'tesenkai', gloss: 'limpet ("stone-clinger")', short: 'limpet', pos: 'noun', tier: 2, say: 'te.SEN.kai' },
  { w: 'kesumi', gloss: 'sea urchin; anything that leaves spines in you', short: 'urchin', pos: 'noun', tier: 3, say: 'ke.SU.mi' },
  { w: 'venatemalos', gloss: 'sea turtle ("sea stoneback")', short: 'sea turtle', pos: 'noun', tier: 3, say: 've.na.te.MA.los' },
  { w: 'vaalu', gloss: 'sand', short: 'sand', pos: 'noun', tier: 2, say: 'VAA.lu' },
  { w: 'humenvaalu', gloss: 'black sand, the beaches of the north', short: 'black sand', pos: 'noun', tier: 3, say: 'hu.men.VAA.lu' },
  { w: 'kithetan', gloss: 'mark-maker: the friar who writes in the European marks', short: 'the friar', pos: 'noun', tier: 2, say: 'ki.THE.tan' },
  { w: 'hiko', gloss: 'fig, the settlers’ tree (loanword from higo)', short: 'fig', pos: 'noun', tier: 3, say: 'HI.ko' },
  { w: 'vinu', gloss: 'wine (loanword from vino); the settlers’ sour red water', short: 'wine', pos: 'noun', tier: 3, say: 'VI.nu' },
  { w: 'kamana', gloss: 'bell (loanword from campana)', short: 'bell', pos: 'noun', tier: 3, say: 'ka.MA.na' },
  { w: 'olvunsel', gloss: 'the edge of the woods, where food is left for the Pale', short: 'treeline', pos: 'noun', tier: 2, say: 'ol.VUN.sel' }
];
const TG3_PH = [
  { id: 'tg3Cloud', k: 'Ulumai humeisa aikonka.', gloss: 'cloud tonight come-FUT-worked.out', en: 'The cloud will come tonight, by the look of it.', w: [['Ulumai', 'ulumai', []], ['humeisa', 'humeisa', []], ['aikonka', 'aiko', ['on', 'ka']]], use: 'cloud' },
  { id: 'tg3CloudSea', k: 'Ulumaivena aatha. Theke!', gloss: 'cloud.sea is-saw. see!', en: 'There is the cloud sea. Look!', w: [['Ulumaivena', 'ulumaivena', []], ['aatha', 'aa', ['tha']], ['Theke', 'theke', []]], use: 'above' },
  { id: 'tg3SeaGave', k: 'Vena si nomiltha.', gloss: 'sea you give-PAST-saw', en: 'The sea gave you back. I saw it.', w: [['Vena', 'vena', []], ['si', 'si', []], ['nomiltha', 'noma', ['il', 'tha']]], use: 'wet' },
  { id: 'tg3Limpets', k: 'Tesenkaili tesensa aatha.', gloss: 'limpet-PL stone-at is-saw', en: 'There are limpets on the stones. I have seen them.', w: [['Tesenkaili', 'tesenkai', ['li']], ['tesensa', 'tesen', ['sa']], ['aatha', 'aa', ['tha']]], use: 'shore' },
  { id: 'tg3Urchin', k: 'Kesumi! Tesa ma tole.', gloss: 'urchin! here not go', en: 'Urchins! Do not walk here.', w: [['Kesumi', 'kesumi', []], ['Tesa', 'tesa', []], ['ma', 'ma', []], ['tole', 'tole', []]], use: 'shore' },
  { id: 'tg3Bowl', k: 'Kumo olvunselki hokiltha.', gloss: 'bowl treeline-toward carry-PAST-saw', en: 'I saw a bowl carried to the treeline.', w: [['Kumo', 'kumo', []], ['olvunselki', 'olvunsel', ['ki']], ['hokiltha', 'hoka', ['il', 'tha']]], use: 'pale' },
  { id: 'tg3Friar', k: 'Kithetan kitheke. Thaal ma tensi.', gloss: 'mark.maker reads. land not know', en: 'The friar reads his marks. He does not know the land.', w: [['Kithetan', 'kithetan', []], ['kitheke', 'kitheke', []], ['Thaal', 'thaal', []], ['tensi', 'tensi', []]], use: 'kast' },
  { id: 'tg3NeraEat', k: 'Nera molo. Si tavu.', gloss: 'we(not.you) eat. you wait', en: 'We eat. You wait.', w: [['Nera', 'nera', []], ['molo', 'molo', []], ['Si', 'si', []], ['tavu', 'tavu', []]], use: 'cold' },
  { id: 'tg3NasiEat', k: 'Nasi molo. Vaise!', gloss: 'we(with.you) eat. share.the.table!', en: 'We eat, you with us. Sit with us!', w: [['Nasi', 'nasi', []], ['molo', 'molo', []], ['Vaise', 'vaise', []]], use: 'warm' },
  { id: 'tg3Bell', k: 'Kamana silo? Kastila hula.', gloss: 'bell hear? Castilians call', en: 'Hear the bell? The Castilians are calling each other.', w: [['Kamana', 'kamana', []], ['silo', 'silo', []], ['Kastila', 'Kastila', []], ['hula', 'hula', []]], use: 'kast' },
  { id: 'tg3Fig', k: 'Hiko kosu. Kastila ulultha.', gloss: 'fig tree. Castilians sow-PAST-saw', en: 'A fig tree. The Castilians planted it. I saw them.', w: [['Hiko', 'hiko', []], ['kosu', 'kosu', []], ['Kastila', 'Kastila', []], ['ulultha', 'ulu', ['il', 'tha']]], use: 'colony' }
];
(function tg3Init() { try {
  if (typeof KEILAN72 === 'undefined') return;
  for (const L of TG3_LEX) if (!KEILAN72.lexicon.some(x => x.w === L.w)) { KEILAN72.lexicon.push(Object.assign({ v1193: 1 }, L)); try { LEX72.set(L.w.toLowerCase(), L); } catch (_) {} TG3.added++; }
  for (const p of TG3_PH) if (!KEILAN72.chatter.some(x => x.id === p.id)) { KEILAN72.chatter.push({ id: p.id, k: p.k, gloss: p.gloss, en: p.en, use: p.use, words: p.w.map(([f, lemma, sfx]) => ({ f, lemma, sfx })), v1193: 1 }); TG3.phrases++; }
  Object.assign(TK3_KEI, { greetCold: ['welcome'], greetWarm: ['welcomeIn'], cloud: ['tg3Cloud'], above: ['tg3CloudSea'], wet: ['tg3SeaGave'], shore: ['tg3Limpets', 'tg3Urchin'], pale: ['tg3Bowl'],
    kast: ['tg3Friar', 'tg3Bell', 'notKnowLand'], cold: ['tg3NeraEat'], warm: ['tg3NasiEat'], colony: ['tg3Fig'] });
} catch (e) { live3Err('tg3Init', e); } })();
/* acceptance in the greeting: "you are at the hearth" for a newcomer, "we are at the hearth, you with us" once they are warm to you */
{ const _kei = tk3Keilan; tk3Keilan = function (e, kind) { if (kind === 'greet') { let a = 50; try { a = attitude(e); } catch (_) {} kind = a >= 62 ? 'greetWarm' : 'greetCold'; }
  return _kei.call(this, e, kind); }; }
/* more islander moments: wet from the sea, by the shore, near the settlers' trees, with the friar about, at supper */
{ const _bark = tk3Bark; tk3Bark = function (e) {
  const w = tk3Who(e), s = tk3Situation();
  try { if (w.kei && !w.kid && !s.blade && !s.carryBody && !s.sprint && !s.blood && !s.swimming && Math.random() < .3) {
      if (s.wet && tk3Keilan(e, 'wet')) return { done: 1 };
      if (s.above && tk3Keilan(e, 'above')) return { done: 1 };
      if (s.cloud && tk3Keilan(e, 'cloud')) return { done: 1 };
      if (tg3NearShore() && tk3Keilan(e, 'shore')) return { done: 1 };
      const fray = villagers().find(o => o.v.name === 'Fray Tomás' && !o.hidden && Math.hypot(o.x - e.x, o.z - e.z) < 10); if (fray && tk3Keilan(e, 'kast')) return { done: 1 };
      if (s.stage === 'supper') { let a = 50; try { a = attitude(e); } catch (_) {} if (tk3Keilan(e, a >= 62 ? 'warm' : 'cold')) return { done: 1 }; }
      if ((s.evening || s.night) && tk3Keilan(e, 'pale')) return { done: 1 };
      if (tg3NearColonyTree() && tk3Keilan(e, 'colony')) return { done: 1 };
    }
    const M = tg3Mainland(e); if (M) { const r = tg3MainlandBark(e, M, s); if (r) return r; }
    const C = TG3_CAS[w.name]; if (C && Math.random() < .35) return { line: live3Pick(C, 'cas:' + w.name) };
  } catch (err) { live3Err('tg3Bark', err); }
  return _bark.apply(this, arguments); }; }
function tg3NearShore() { try { for (let a = 0; a < 6.28; a += .785) { const x = Math.floor(P.x + Math.cos(a) * 6), z = Math.floor(P.z + Math.sin(a) * 6); if (terrainHeights[x + z * SX] <= SEA) return true; } } catch (_) {} return false; }
function tg3NearColonyTree() { try { for (const t of treeCanopies) { if (Math.abs(t.x - P.x) > 9 || Math.abs(t.z - P.z) > 9) continue; if (DT3_EU.has(t.sp)) return true; } } catch (_) {} return false; }
/* Castilian worlds inside the crew */
const TG3_CAS = {
  'Fray Tomás': ['Pax vobiscum. ...They do not answer. They will learn.', 'Deo gratias for a dry morning.', 'Ora pro nobis. Pray for us; this island needs it.'],
  'Arkaitz': ['Agur. That is how we say it at home: go well.', 'My aita built walls in the mountains. Straight ones. I build them crooked here; the ground wants it.', 'In Basque there is a word for this rain. There is no word for this cloud.'],
  'Battista': ['Madonna santa, the heat.', 'In Genoa this would be a fortune in sugar land. Here it is goats.', 'Every port says the same prayer. Let the ship come back.'],
  'Samuel': ['The humours are unsettled in this damp. Mine certainly are.', 'I read the Latin; the islanders read the plants. I am not sure who reads better.'],
  'Inés': ['On Saint John’s night at home we jump over fires. Here they keep them.', 'Friday. Fish again. Diego will be pleased.'],
  'Diego': ['Off Sanlúcar the water is brown. Here you can see your own feet at six fathoms.', 'Fish on a Friday is easy on an island. Everything else is hard.'],
  'Gil': ['In Seville I knew a man who sold the same horse three times.', 'Palos to here in eleven days. The longest eleven days of my life.']
};
/* shore talk between the hearths and the settlers */
const TG3_SHORE_NEW = [
  { id: 'shoreWine', k: 'Vinu? No ai. Aka.', en: 'Wine? None. Water.' },
  { id: 'shoreFish', k: 'Maise. Muso maise. Vene!', en: 'Fish. Lots of fish. Come!' },
  { id: 'shoreFriar', k: 'Kura? Ta kitheke. Thaal no tensi.', en: 'The priest? He reads. He does not know the land.' },
  { id: 'shoreCloud', k: 'Ulumai. Tolmi tesa. No kosa.', en: 'Cloud. Path here. Not there.' }
];
function tg3Shore(id) { try { return (CONTACT72.shore.phrases || []).concat(TG3_SHORE_NEW).find(p => p.id === id) || null; } catch (_) { return TG3_SHORE_NEW.find(p => p.id === id) || null; } }
function tg3ShoreLine(id) { const p = tg3Shore(id); if (!p) return ''; const n = TG3.heard[id] = (TG3.heard[id] || 0) + 1; let skill = 0; try { skill = letters72()?.shore72 || 0; } catch (_) {}
  return n <= 2 || skill < 30 ? p.k + ' (' + p.en + ')' : p.k; }
{ const _pair = tk3Pair; tk3Pair = function (a, b) { const T = _pair.apply(this, arguments);
  try { const A = tk3Who(a), B = tk3Who(b); if ((A.kei && B.kas) || (A.kas && B.kei)) { const k = A.kei ? a : b, c = A.kei ? b : a;
      T.push([[c, tg3ShoreLine('shoreBread')], [k, tg3ShoreLine('shoreCome')]], [[k, tg3ShoreLine('shoreFish')], [c, 'Fish? ...Maise. Yes. Maise.']],
        [[c, tg3ShoreLine('shoreWine')], [k, 'Ela. Ela is good.']], [[k, tg3ShoreLine('shoreFriar')], [c, 'Do not let him hear you say that.']],
        [[k, tg3ShoreLine('shoreCloud')], [c, 'The path. Here. I understand.']], [[c, tg3ShoreLine('shorePrice')], [k, 'Muso. No.']]); } } catch (err) { live3Err('tg3Pair', err); }
  return T; }; }
/* the mainland peoples, when the boat has brought them: their own speech, shown with its meaning (brief: Saro, Tálo, Hiromb) */
const TG3_MAIN = {
  ndasaro: { greet: ['Ndoli baa? (Are you at peace?)', 'Ndoli baa? ...Ndoli dé. (Are you at peace? ...Peace indeed.)'], thanks: 'Mbari. (Thank you.)',
    home: ['Mi bula taaru ndumo. (I want to go home.)', 'The river has seen them. (They are dead.)', 'Saroma keeps the drowned. Not the ones taken by ships.'],
    free: 'Mi lambi. (I am free.)', night: ['Fire, faayi. At home the praise-singer would sing now.', 'Ndiiru. (Sorrow.) It has no bottom.'], name: 'My name I give when you have earned it.' },
  talowe: { greet: ['Àlóbe? (You came through the day?)', 'Àlóbe gbà. (I came through it.)'], thanks: 'Kpéyo. (Thank you.)',
    home: ['Ń ùlo lò Àsu. (I want to go to my town.)', 'Osàme has seen them. (They are dead.)', 'Today is the fourth day. At home, the market. Here, the same work.'],
    free: 'Ń wòsi. (I am free.)', night: ['Kùlo, the drum, would speak tonight. Nobody here hears it.', 'Fàyi carries prayers. I hope he crosses water.'], name: 'Weavers know weavers. Are you a weaver? No. Then wait.' },
  hirombe: { greet: ['Malon do? (Is the water calm?)', 'Malon. (It is calm.)'], thanks: 'Ihelem. (Thank you.)',
    home: ['Ni lak bun kalëm. (I want to go home.)', 'The tide has seen them. (They are dead.)', 'Seed. Keep any seed you find. Seed is how you go home.'],
    free: 'Ni fal. (I am free.)', night: ['Silence for a full moon. That is how we mourn. I have been silent longer.', 'Ambaru gives the fields and takes them back.'], name: 'Who said you rule? A council? Show me the council.' }
};
function tg3Mainland(e) { try { const p = e.v.p118; if (!p || typeof p !== 'object') return null; const o = isw118Three(p.people) ? p.people : isw118Three(p.origin) ? p.origin : null; return o; } catch (_) { return null; } }
function tg3MainlandBark(e, O, s) { const T = TG3_MAIN[O]; if (!T) return null; const m = tk3Mem(e);
  if (m.mainGreet !== dayCount) { m.mainGreet = dayCount; return { line: live3Pick(T.greet, 'mg:' + O) }; }
  const free = (() => { try { return !e.v.captive && !(e.v.p118 && e.v.p118.held); } catch (_) { return false; } })();
  if (free && Math.random() < .2) return { line: T.free };
  if ((s.night || s.evening) && Math.random() < .5) return { line: live3Pick(T.night, 'mn:' + O) };
  if (Math.random() < .35) return { line: live3Pick(T.home, 'mh:' + O) };
  if (Math.random() < .2) return { line: T.name };
  return null; }
window.TONGUES_1193 = { state: () => ({ words: TG3.added, phrases: TG3.phrases, shoreHeard: Object.assign({}, TG3.heard) }) };

/* ---------- part 5 · moonlit nights (NT3) ----------
   The brief asks for "moonlit blue outside"; at 23:00 the vale read as black with a few edges (mean frame brightness 17 of 255,
   houses and the path lost). Jessie chose the lift in 119.3. Outdoors at night the sky light that every lit shader multiplies
   by (sk.sc) is raised and cooled, and the sky and horizon (which set the night fog) get a little moonlit haze, so trees, roofs,
   the path and people read as blue shapes while fires and lanterns stay the warm key. It follows the moon: a full moon gives the
   whole lift, a new moon a bit over half. Colonization's green souring and the dread darkening (LOOK831) still apply on top,
   because this scales their result. Interiors, Town View and story interiors are untouched. */
const NT3 = { on: true, sc: [.95, .92, .62], sky: .6, lvl: .05 };
function nt3Moon() { try { const m = L116 && L116.mph != null ? .5 - .5 * Math.cos(L116.mph * 6.2832) : .8; return .55 + .45 * m; } catch (_) { return .8; } }
try { const old = skyState; skyState = function () { const r = old.apply(this, arguments);
    try { if (!NT3.on || (typeof IN !== 'undefined' && IN.on) || bmOn) return r; const n = Math.max(0, 1 - (r.day || 0) * 1.6); if (n <= 0) return r;
      const k = n * n * (3 - 2 * n) * nt3Moon(); const o = Object.assign({}, r);
      o.sc = r.sc.map((v, i) => v * (1 + NT3.sc[i] * k));
      o.top = r.top.map((v, i) => v * (1 + NT3.sky * k) + [0, .006, .022][i] * k);
      o.hor = r.hor.map((v, i) => v * (1 + NT3.sky * k) + [.004, .012, .03][i] * k);
      o.lvl = r.lvl + NT3.lvl * k; return o; } catch (_) { return r; } }; } catch (e) { live3Err('NT3', e); }
window.NIGHT_1193 = NT3;

/* ---------- part 6 · the kept mark: a peaceful road to Olvunsa (PC3) ----------
   Jessie asked for a way to the forest village in First Light that is peaceful, works differently from the Dark Path deal, and is
   diverse in a different way because different laws shaped it. Built on the real Tenerife "bandos de paces": the Castilians promised
   some Guanche kingdoms they would not be held as captives, and a notary wrote the pact down. The conquerors still enslaved many of
   them afterwards. Some principal men of the peace kingdoms got land grants, and the peace kingdoms were expected to hand back
   runaways ("alzados").

   Dark Path deal (claudeA peoples 118): a hostage's house traded for lives. The Keilan leave the vale for good. Under the founder,
   only Keilan go and the freed go to the free quarters. The village doesn't trade once the deal breaks, and it hides runaways.
   The kept mark (here): Willa and the elders choose to send the young households up to the wet woods by agreement, before
   somebody takes the land by rope. Fray Tomás writes it down. The elders keep their houses in the vale, so the island has two Keilan
   places, and the woods village trades openly from the first day. The law shapes its people: under the pact, freed people who hold a
   paper may live there from the founder's time. Who else comes depends on the clauses the player writes:
     - the runaway clause: hand back anyone who runs (it holds in a Castilian court, and Olvunsa turns runaways away into the cloud), or
       strike it (the Crown trusts the pact less, and runaways reach the fire);
     - the friar clause: Fray Tomás may come on feast days if invited (Castilian words, saints and later Tolvaana creep in), or no friar.
   Breaking it (taking any Keilan captive, building on their clearing, killing one of them) ends the pact, and the village closes
   like the Dark Path one. */
const PC3 = { offered: 0, hits: {} };
function pc3Hit(k) { PC3.hits[k] = (PC3.hits[k] || 0) + 1; }
function pc3Pact() { try { return P118 && P118.pact ? P118.pact : null; } catch (_) { return null; } }
function pc3Kept() { const p = pc3Pact(); return !!(p && !p.broken); }
const PC3_ELDERS = ['Willa', 'Soren', 'Lina', 'Kellan', 'Sela', 'Amara'];
function pc3Elder(e) { const f = String(e.v.name || '').split(' ')[0]; return PC3_ELDERS.includes(f) || (e.v.age ?? 30) >= 60; }
function pc3Goers() {
  const kei = villagers().filter(e => e && e.v && !e.dead && e.v.native63 && !e.hold63 && !(e.v.captive));
  const adults = kei.filter(e => !pc3Elder(e) && (e.v.age ?? 30) >= 14 && (e.v.age ?? 30) <= 55).sort((a, b) => (a.v.age ?? 30) - (b.v.age ?? 30)).slice(0, 5);
  const fam = new Set(adults.map(e => { try { return familyId66x(e); } catch (_) { return uid68(e); } }));
  const kids = kei.filter(e => (e.v.age ?? 30) < 14 && (e.v.parents66 || []).some(p => fam.has(p.id)));
  let freed = []; try { freed = villagers().filter(o => !o.dead && p118Freed(o) && !o.v.native63); } catch (_) {}
  return { adults, kids, freed };
}
function pc3Offer() {
  try { if (!campaignOn70() || !P118 || P118.pact || P118.forest || P118.deal) return false; if (typeof dark108On === 'function' && dark108On()) return false;
    const st = campaignStage70(); if (!(CAMP70.complete || st === 'morning' || dayCount >= 3)) return false;
    if (villagers().some(o => o.v && o.v.native63 && !o.dead && (o.hold63 || (typeof st115HeldSafe === 'function' && st115HeldSafe(o))))) return false;
    return pc3Goers().adults.length >= 2; } catch (_) { return false; }
}
function pc3Fray() { return villagers().find(o => o.v && o.v.name === 'Fray Tomás' && !o.dead) || null; }
/* the scenes: Willa speaks for the elders; the friar's words come in as she reports them, since he writes and she decides */
function pc3Scene(e, id, line, choices) { return playStoryScene69({ id: 'pc3-' + id + '-' + uid68(e), actor: e, title: e.v.name + ' · the wet woods', gesture: 'talk', line, choices }); }
function pc3Open(e) {
  const g = pc3Goers(), names = g.adults.map(p118First).slice(0, 4).join(', ');
  return pc3Scene(e, 'open', '“The vale is in your charter now. Four houses, fourteen of us, and your people still coming off the boat. The young ones want the wet woods above the laurel, where the cloud sits: ' + names + ' and theirs. We go by agreement, not by rope. Have the friar write it in his marks, and the old ones keep their houses here.”', [
    { id: 'what', text: '“Tell me what you want in it.”', run: () => pc3Terms(e) },
    { id: 'write', text: '“Bring Fray Tomás. We write it now.”', run: () => pc3Runaway(e) },
    { id: 'later', text: '“Not yet.”', run: () => storyResponse69(e, '“Then not yet. The cloud comes down every evening whether you write or not.”') }]);
}
function pc3Terms(e) {
  return pc3Scene(e, 'terms', '“Three things. Nobody of ours is taken as a captive, ever, in the vale or in the woods. The woods above the laurel are ours to cut and plant, and nobody builds on our clearing. And anyone who holds your paper of freedom may live with us, if they want to. Your people will ask for a fourth thing. They always do.”', [
    { id: 'write', text: '“Bring Fray Tomás. We write it now.”', run: () => pc3Runaway(e) },
    { id: 'later', text: '“Let me think on it.”', run: () => storyResponse69(e, '“Think. Kellan counts the days for you anyway.”') }]);
}
function pc3Runaway(e) {
  const fr = pc3Fray(); PC3.draft = { runaway: null, friar: null };
  return pc3Scene(e, 'runaway', (fr ? 'Fray Tomás comes with ink, a board across his knees. ' : 'You write it yourself; there is no friar to ask. ') + 'FRAY TOMÁS: “I will write it as a notary would. The governor’s men will want one clause above all others: anyone who runs from a master and comes to the woods is handed back.” Willa does not look at him. She looks at you.', [
    { id: 'keep', text: '“Write it in. The pact has to hold in a Castilian court.”', run: () => { PC3.draft.runaway = true; pc3Friar(e); } },
    { id: 'strike', text: '“Strike it. What the woods take in is the woods’ business.”', run: () => { PC3.draft.runaway = false; pc3Friar(e); } }]);
}
function pc3Friar(e) {
  const kept = PC3.draft.runaway;
  return pc3Scene(e, 'friar', (kept ? '“So we turn away the ones who run. Write that we hate it.” ' : '“Good. A court will call that a weak paper. We will call it a paper.” ') + 'She turns to the friar. “And you, mark-maker. Will you climb up to us?” FRAY TOMÁS: “Only if I am asked. I would like to be asked.”', [
    { id: 'visit', text: '“He may come on feast days, if they invite him.”', run: () => { PC3.draft.friar = true; pc3Seal(e); } },
    { id: 'none', text: '“No friar in the woods. That is their hearth.”', run: () => { PC3.draft.friar = false; pc3Seal(e); } }]);
}
function pc3Seal(e) {
  const d = PC3.draft || { runaway: true, friar: false }, g = pc3Goers();
  return pc3Scene(e, 'seal', '“Kithavasta,” Willa says: the kept mark. “Read it back to me.” The friar reads: no Keilan held as a captive; the woods above the laurel theirs; the freed with papers welcome' + (d.runaway ? '; runaways handed back' : '') + (d.friar ? '; the friar on feast days, if asked' : '; no friar in the woods') + '. ' + g.adults.length + ' grown people' + (g.kids.length ? ' and ' + g.kids.length + (g.kids.length === 1 ? ' child' : ' children') : '') + ' will go up today.', [
    { id: 'mark', text: '“Make the marks.”', run: () => { pc3Found(e, d); storyResponse69(e, '“Ne kitha nomiltha.” She cuts three lines into the board’s edge beside your name. “I gave my mark. Now keep yours.”'); } },
    { id: 'wait', text: '“Not today.”', run: () => storyResponse69(e, '“Then the board stays blank.”') }]);
}
function pc3Found(e, d) {
  const g = pc3Goers(); const go = [...g.adults, ...g.kids];
  P118.pact = { v: 1, day: dayCount, runaway: !!d.runaway, friar: !!d.friar, by: 'player', broken: null, why: null, elder: e.v.name, people: go.map(o => o.v.name), freed: [] };
  try { s118Promise('pc3-pact', { owner: s118Cid(e) || e.v.name, kind: 'pact1193', day: dayCount, text: 'No Keilan held as a captive; the woods above the laurel are theirs.', keepLine: 'You kept the mark.', brokeLine: 'You broke the kept mark.', weight: 12, grieve: 8 }); } catch (_) {}
  try { addStandings({ originals: 3, crown: d.runaway ? 1 : -2, church: d.friar ? 1 : 0 }, 'the kept mark (las paces) with the Keilan', { public: true }); } catch (_) {}
  for (const o of villagers()) if (o.v && o.v.native63 && !o.dead) { try { addFriend(o, d.runaway ? 2 : 4); remember68(o, 'pc3-pact', d.runaway ? 'The steward wrote the kept mark with us. The runaway clause is in it.' : 'The steward wrote the kept mark with us and struck out the runaway clause.', playerDNA().uid); } catch (_) {} }
  try { p118ForestFound(go); } catch (err) { live3Err('pc3Found', err); }
  try { const F = P118.forest; if (F) { F.pact = 1; for (const o of g.freed) { const id = uid68(o); if (!F.people.includes(id)) { F.people.push(id); p118Set(o, { forest: dayCount, pact: 1 }); o.v.forest118 = dayCount; P118.pact.freed.push(o.v.name); } } p118Home(F); } } catch (err) { live3Err('pc3Freed', err); }
  p118Log('The kept mark (las paces) was written with the Keilan elders. ' + go.length + ' Keilan went up to the wet woods to build Olvunsa' + (P118.pact.freed.length ? ', with ' + P118.pact.freed.length + ' freed people who hold papers' : '') + '. The elders kept their houses in the vale.');
  try { crier('The Keilan have a written peace. Their young households are building in the wet woods above the laurel.'); } catch (_) {}
  try { HH.run('peoples:pact', { day: dayCount, runaway: !!d.runaway, friar: !!d.friar, people: go.map(o => o.v.name) }); } catch (_) {}
  pc3Hit('found');
}
/* founding filters to Keilan only under the founder (the Dark Path rule); the pact lets the freed with papers come too */
/* building: under the founder the pact village has its two island houses plus a mainland round house once freed families live there */
{ const old = p118BuildNext; p118BuildNext = function (V, now) {
    try { if (!V || V !== P118.forest || !V.pact || mix118On()) return old.apply(this, arguments);
      if (V.fire) p118FireProp(V.fire); const freed = V.people.some(id => { const o = villagers().find(q => uid68(q) === id); return o && !o.v.native63; });
      const need = 2 + (freed ? 1 : 0); if (V.houses.length >= need) return false; if (!now && dayCount < V.next) return false;
      const slots = p118Slots(V, 6), i = V.houses.length, [x, z] = slots[i]; const g = Math.max(SEA + 2, Math.round((p118Ground(x, z) + V.y) / 2));
      const island = i < 2; const h = island ? p118Island(x, z, g, 'House ' + (i + 1) + ' at ' + V.name) : p118Round(x, z, g, 'Round house ' + (i + 1) + ' at ' + V.name, { noGranary: false });
      V.houses.push({ x, z, y: g, style: h.style, beds: h.beds, apex: h.apex, granary: h.granary || null, day: dayCount, name: h.name, id: (P118.hid = (P118.hid || 0) + 1), blocks: h.blocks.map(b => b.slice(0, 4)), hx: h.x, hz: h.z, W: h.W, D: h.D });
      P118.skinVer = (P118.skinVer || 0) + 1; V.next = dayCount + 1; V.built++; const got = p118Gather(V, island);
      p118Log(V.name + ': ' + (island ? 'an island round house with a turf berm' : 'a mainland round house for the freed families, under island thatch') + ' is up' + (got ? ' (' + got + ')' : '') + '.'); p118Home(V); pc3Hit('build'); return true;
    } catch (err) { live3Err('pc3Build', err); return old.apply(this, arguments); } }; }
/* daily: the pact can break; runaways and the friar follow the clauses */
function pc3Break(why) {
  const p = pc3Pact(); if (!p || p.broken) return; p.broken = dayCount; p.why = why; try { s118Break('pc3-pact'); } catch (_) {}
  for (const o of villagers()) if (o.v && o.v.native63 && !o.dead) { try { remember68(o, 'pc3-broken', 'Kithavasta aanve. The steward ' + why + ' after making the marks.', playerDNA().uid); } catch (_) {} }
  try { addStandings({ originals: -6 }, 'broke the kept mark', { public: true }); } catch (_) {}
  p118Log('The kept mark is broken: the steward ' + why + '. Olvunsa stops trading, and from now on it hides anyone who runs.'); try { crier('The Keilan say the kept mark is broken. The woods are closed to the town.'); } catch (_) {}
  P118.deal = P118.deal || { day: p.day, house: -1, houseName: 'the kept mark', hostage: null, broken: dayCount, why, family: [], pact: 1 }; /* the 118 code reads a broken deal as a closed village that hides runaways */
  pc3Hit('broken');
}
function pc3Daily() {
  const p = pc3Pact(), F = P118.forest; if (!p || !F) return;
  if (!p.broken) {
    let why = null; for (const o of villagers()) { if (!o.v || !o.v.native63 || o.dead) continue; try { if (st115HeldSafe(o) || p118Held(o)) why = 'took a Keilan captive'; } catch (_) {} }
    try { for (const l of lots) if (Math.hypot(l.x + l.W / 2 - F.x, l.z + l.D / 2 - F.z) < 40 && (l.made || dayCount) >= p.day && l.state !== 'done') why = why || 'built on their clearing'; } catch (_) {}
    if (why) pc3Break(why);
  }
  const S = society72(); if (S && S.enslaved && !p.broken) {
    for (const [uid, r] of Object.entries(S.enslaved)) { if (r.status !== 'fled' || r.pc3) continue; r.pc3 = dayCount;
      if (p.runaway) { p118Log((r.imposed || 'Someone') + ' ran for the woods. Under the kept mark Olvunsa would not open the door; they say ' + (r.imposed || 'they') + ' went higher, into the cloud.'); try { crier('A runaway was turned away at Olvunsa and went up into the cloud.'); } catch (_) {} }
      else { const keep = P118.deal; P118.deal = { broken: dayCount, pc3tmp: 1 }; try { p118Runaways(); } catch (_) {} P118.deal = keep; } } }
  if (p.friar && !p.broken && dayCount % 7 === 0 && p.feast !== dayCount) { p.feast = dayCount; p118Log('Feast day: Fray Tomás climbed to Olvunsa. They let him speak at the fire, fed him, and sent him down before the cloud.'); p.feasts = (p.feasts || 0) + 1; }
}
{ const old = p118Daily; p118Daily = function () { const r = old.apply(this, arguments); try { pc3Daily(); } catch (err) { live3Err('pc3Daily', err); } return r; }; }
HH.on('deathAftermath:after', function (e, o) { try { const p = pc3Pact(); if (!p || p.broken || !e || !e.v || !e.v.native63) return; if (o && (o.killer === P || o.by === 'player' || o.cause === 'player')) pc3Break('killed one of the Keilan'); } catch (_) {} }, { id: 'claudeA-pc3-death', owner: 'claudeA', order: 1193 });
/* the offer: an action on Willa, or another elder if she is gone */
HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a) || bmOn) return a; const e = tgtEnt; if (!e || !e.v || e.dead || !e.v.native63 || !pc3Elder(e)) return a; if (!pc3Offer()) return a;
    const willa = villagers().find(o => o.v && o.v.name === 'Willa Reed' && !o.dead); if (willa && e !== willa) return a;
    a.splice(Math.min(1, a.length), 0, { n: 'Talk about the wet woods', ic: '', fn: () => pc3Open(e), story105: 1, pc3: 1 }); PC3.offered = dayCount; } catch (_) {} return a; }, { id: 'live3/pc3offer', owner: 'claudeA', order: 98990 });

/* ---------- Olvunsa, made to be lived in (both roads; some things only on one) ----------
   Gardens (the Bible: up to six beds), a drying rack with fish and herbs, a woodpile, water jars, the shell lamp at the fire (Bible:
   Faith), a quern stone. On the pact road: a Castilian boundary cairn with a cross slab (a mojón, as land grants were marked) and a
   Keilan carved post with the hearth marks of the kept mark, side by side where the path comes in. In the heir's time: a shared fire
   shelter of laurel poles and heather thatch over the fire. Drawn as its own yard piece beside the 118 yard. */
function pc3Yard(V) {
  const out = [], s = hsInto82(out), F = V.fire; if (!F) return out; const cx = F.x + .5, cz = F.z + .5, sd = (V.x * 7 + V.z * 13) % 97;
  const gy = (x, z) => groundY(Math.floor(x), Math.floor(z)) + 1, H = p118Hc, at = (a, r) => [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
  const door = (V.houses || []).map(h => Math.atan2(h.x - cx, h.z - cz)); const free = a => door.every(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > .5);
  /* the gardens: six beds in an arc on the open side, banked with stones, rows of green */
  let placed = 0; for (let k = 0; k < 16 && placed < 6; k++) { const a = 2.4 + k * .32; if (!free(a)) continue; const [x, z] = at(a, 10.2), y = gy(x, z); const yaw = -a;
    lump82(s, { x, y: y + .05, z, rx: 1.0, ry: .12, rz: .5, yaw, seg: 12, ring: 4, rough: .25, seed: sd + k, col: () => [.24, .18, .13] });
    for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * .55, v = (Math.floor(i / 3) - 1) * .28, px = x + Math.cos(-yaw) * u - Math.sin(-yaw) * v, pz = z + Math.sin(-yaw) * u + Math.cos(-yaw) * v;
      lump82(s, { x: px, y: y + .2, z: pz, rx: .14, ry: .12 + H(i, k, sd) * .08, rz: .14, seg: 7, ring: 4, rough: .5, seed: sd + 20 + i + k * 9, col: () => [[.26, .42, .16], [.33, .47, .18], [.4, .44, .2]][(i + k) % 3] }); }
    for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283, px = x + Math.cos(-yaw) * Math.cos(t) * 1.1 - Math.sin(-yaw) * Math.sin(t) * .6, pz = z + Math.sin(-yaw) * Math.cos(t) * 1.1 + Math.cos(-yaw) * Math.sin(t) * .6;
      lump82(s, { x: px, y: y + .06, z: pz, rx: .13, ry: .08, rz: .11, seg: 6, ring: 3, rough: .3, seed: sd + 60 + i + k * 11, col: stoneCol82(BASALT82[i % BASALT82.length], sd + i + k, .3) }); }
    placed++; }
  /* drying rack: two laurel posts and a pole hung with split fish and herb bunches */
  { const a = .9, [x, z] = at(a, 6.2), y = gy(x, z), ux = Math.cos(a), uz = -Math.sin(a);
    for (const sgn of [-1, 1]) cyl81(out, x + ux * 1.1 * sgn, z + uz * 1.1 * sgn, .045, y, y + 1.55, 6, P118_LAUREL);
    for (let i = 0; i < 12; i++) { const t = (i / 11 - .5) * 2.1; lump82(s, { x: x + ux * t, y: y + 1.53, z: z + uz * t, rx: .035, ry: .035, rz: .035, seg: 5, ring: 3, rough: 0, seed: sd + 80 + i, col: () => P118_LAUREL }); }
    for (let i = 0; i < 7; i++) { const t = (i / 6 - .5) * 1.8, fish = i % 2 === 0; lump82(s, { x: x + ux * t, y: y + (fish ? 1.25 : 1.32), z: z + uz * t, rx: fish ? .05 : .08, ry: fish ? .22 : .16, rz: fish ? .1 : .08, seg: 7, ring: 4, rough: fish ? .1 : .6, seed: sd + 90 + i, col: () => fish ? [.62, .55, .42] : [.33, .4, .22] }); } }
  /* woodpile against a house side, split laurel and pine */
  { const a = -1.2, [x, z] = at(a, 5.4), y = gy(x, z); for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const t = (i - (5 - r) / 2) * .19;
      lump82(s, { x: x + Math.cos(a) * t, y: y + .1 + r * .17, z: z - Math.sin(a) * t, rx: .085, ry: .085, rz: .55, yaw: -a, seg: 7, ring: 3, rough: .2, seed: sd + 120 + r * 7 + i, col: () => (i + r) % 2 ? P118_PINE : [.52, .42, .3] }); } }
  /* water jars and the quern by the fire */
  for (let i = 0; i < 3; i++) { const [x, z] = at(-2.3 + i * .28, 3.4), y = gy(x, z); lump82(s, { x, y: y + .26, z, rx: .2, ry: .27, rz: .2, seg: 12, ring: 7, rough: .04, seed: sd + 140 + i, col: () => P118_MUD[i % 5].map(v => v * .9) }); cyl81(out, x, z, .1, y + .5, y + .56, 10, [.25, .19, .14]); }
  { const [x, z] = at(-1.4, 2.6), y = gy(x, z); lump82(s, { x, y: y + .1, z, rx: .36, ry: .1, rz: .36, seg: 14, ring: 4, rough: .1, seed: sd + 150, col: stoneCol82(BASALT82[0], sd, .2) }); lump82(s, { x, y: y + .24, z, rx: .3, ry: .07, rz: .3, seg: 14, ring: 4, rough: .1, seed: sd + 151, col: stoneCol82(BASALT82[2], sd + 1, .2) }); cyl81(out, x + .2, z, .025, y + .3, y + .5, 6, P118_PINE); }
  /* the shell lamp: a big sea shell of oil on a flat stone by the fire, a wick of rush */
  { const [x, z] = at(.5, 1.6), y = gy(x, z); lump82(s, { x, y: y + .07, z, rx: .24, ry: .07, rz: .2, seg: 10, ring: 3, rough: .2, seed: sd + 160, col: stoneCol82(BASALT82[1], sd + 2, .2) });
    lump82(s, { x, y: y + .2, z, rx: .17, ry: .08, rz: .12, seg: 12, ring: 5, rough: .15, seed: sd + 161, col: () => [.86, .78, .66] }); lump82(s, { x: x + .02, y: y + .25, z, rx: .11, ry: .015, rz: .07, seg: 10, ring: 3, rough: 0, seed: sd + 162, col: () => [.42, .32, .12] }); lump82(s, { x: x + .1, y: y + .3, z, rx: .012, ry: .05, rz: .012, seg: 5, ring: 3, rough: 0, seed: sd + 163, col: () => [1, .78, .36] }); }
  /* the pact road: a Castilian boundary cairn with a cross slab, and the Keilan post cut with the kept mark */
  if (V.pact) { const a = Math.PI + .25, [x, z] = at(a, 12.6), y = gy(x, z);
    for (let i = 0; i < 9; i++) { const r = i < 5 ? .38 : i < 8 ? .26 : .14, t = i / (i < 5 ? 5 : 3) * 6.283; lump82(s, { x: x + Math.sin(t) * r * .6, y: y + .12 + Math.floor(i / 5 + i / 8) * .22, z: z + Math.cos(t) * r * .6, rx: .2, ry: .13, rz: .17, seg: 7, ring: 3, rough: .3, seed: sd + 170 + i, col: stoneCol82(BASALT82[i % BASALT82.length], sd + 170 + i, .3) }); }
    lump82(s, { x, y: y + .95, z, rx: .05, ry: .3, rz: .16, yaw: -a, seg: 6, ring: 3, rough: .05, seed: sd + 180, col: () => [.5, .48, .45] }); lump82(s, { x, y: y + 1.05, z, rx: .05, ry: .06, rz: .3, yaw: -a, seg: 6, ring: 3, rough: .05, seed: sd + 181, col: () => [.5, .48, .45] });
    const [px, pz] = at(a + .16, 12.8), py = gy(px, pz); cyl81(out, px, pz, .11, py, py + 1.7, 8, P118_PINE.map(v => v * 1.1));
    for (let i = 0; i < 7; i++) lump82(s, { x: px + Math.sin(a) * .1, y: py + .5 + i * .16, z: pz + Math.cos(a) * .1, rx: .07, ry: .012, rz: .04, yaw: -a, seg: 5, ring: 3, rough: 0, seed: sd + 190 + i, col: () => [.2, .14, .1] });
    lump82(s, { x: px, y: py + 1.74, z: pz, rx: .13, ry: .06, rz: .13, seg: 8, ring: 3, rough: .2, seed: sd + 199, col: () => [.88, .82, .7] }); /* a white shell on the post top */ }
  /* the heir's time: a shared fire shelter over the fire, four laurel poles and a low heather roof */
  if (mix118On()) { const R = 3.0, y0 = F.y + 1; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785, [x, z] = at(a, R); cyl81(out, x, z, .07, gy(x, z), y0 + 2.5, 7, P118_LAUREL); }
    lump82(s, { x: cx, y: y0 + 2.75, z: cz, rx: 3.3, ry: .5, rz: 3.3, seg: 16, ring: 6, rough: .35, seed: sd + 210, col: () => P118_STRAW[(sd) % P118_STRAW.length] });
    lump82(s, { x: cx, y: y0 + 3.15, z: cz, rx: .5, ry: .25, rz: .5, seg: 10, ring: 4, rough: .3, seed: sd + 211, col: () => [.3, .28, .25] }); /* the smoke hole collar */ }
  return out;
}
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { const V = P118.forest; if (!V || !V.fire) return r;
      const sig = 'pc3y:' + V.x + ':' + V.z + ':' + (V.pact ? 1 : 0) + ':' + (mix118On() ? 1 : 0) + ':' + (V.houses || []).length; if (!ISLMESH81.has(sig)) ISLMESH81.set(sig, pc3Yard(V));
      r.push({ sig, lot: { id: 118950, x: V.fire.x - 14, z: V.fire.z - 14, W: 29, D: 29, rot: 0, y: V.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: [] }); } catch (err) { live3Err('pc3Yard', err); } return r; }; } catch (e) { live3Err('pc3Skins', e); }

/* ---------- voices at Olvunsa and about it ----------
   Keilan (built by the grammar), Vaana Nasi creole (Keilan words with Ndasaro, Tálowe and Hirombe words, Keilan endings as free
   particles il past, on future, tha "I saw it", the case endings loose too (ve from, sa at), and Castilian fillers), the freed in their own tongues, and the crew. */
const PC3_LEX = [{ w: 'kithavasta', gloss: 'the kept mark: a written agreement both sides keep (what the Castilians call las paces)', short: 'the kept mark', pos: 'noun', tier: 3, say: 'ki.tha.VAS.ta' }];
const PC3_PH = [
  { id: 'pc3Mark', k: 'Kithavasta nasin aatha.', gloss: 'kept.mark we.incl-of is-saw', en: 'The kept mark is ours, yours and ours. I have seen it.', w: [['Kithavasta', 'kithavasta', []], ['nasin', 'nasi', ['n']], ['aatha', 'aa', ['tha']]], use: 'pact' },
  { id: 'pc3Go', k: 'Nera olvunki tolilka.', gloss: 'we.excl woods-toward go-PAST-worked.out', en: 'We went up to the woods, as anyone can see.', w: [['Nera', 'nera', []], ['olvunki', 'olvun', ['ki']], ['tolilka', 'tole', ['il', 'ka']]], use: 'pact' },
  { id: 'pc3Elders', k: 'Tamaruli tamosa tavutha.', gloss: 'elder-PL house-at wait-saw', en: 'The elders wait in the old houses. I have seen them.', w: [['Tamaruli', 'tamaru', ['li']], ['tamosa', 'tamo', ['sa']], ['tavutha', 'tavu', ['tha']]], use: 'pact' },
  { id: 'pc3KeepQ', k: 'Kastila vastone?', gloss: 'Castilians keep-FUT-question', en: 'Will the Castilians keep it?', w: [['Kastila', 'Kastila', []], ['vastone', 'vasta', ['on', 'ne']]], use: 'pact' },
  { id: 'pc3Broken', k: 'Kithavasta aanve aatha.', gloss: 'kept.mark broken.keeping is-saw', en: 'The kept mark is broken. I have seen it.', w: [['Kithavasta', 'kithavasta', []], ['aanve', 'aanve', []], ['aatha', 'aa', ['tha']]], use: 'broken' },
  { id: 'pc3NoDoor', k: 'Veesa ma kaala. Kitharuu.', gloss: 'door not open. mark-carried', en: 'Do not open the door. The mark says so.', w: [['Veesa', 'veesa', []], ['ma', 'ma', []], ['kaala', 'kaala', []], ['Kitharuu', 'kitha', ['ruu']]], use: 'runaway' }
];
try { for (const L of PC3_LEX) if (!KEILAN72.lexicon.some(x => x.w === L.w)) { KEILAN72.lexicon.push(Object.assign({ v1193: 1 }, L)); try { LEX72.set(L.w.toLowerCase(), L); } catch (_) {} }
  for (const p of PC3_PH) if (!KEILAN72.chatter.some(x => x.id === p.id)) KEILAN72.chatter.push({ id: p.id, k: p.k, gloss: p.gloss, en: p.en, use: p.use, words: p.w.map(([f, lemma, sfx]) => ({ f, lemma, sfx })), v1193: 1 });
  Object.assign(TK3_KEI, { pc3Pact: ['pc3Mark', 'pc3Go', 'pc3Elders', 'pc3KeepQ'], pc3Broken: ['pc3Broken'], pc3Runaway: ['pc3NoDoor'] }); } catch (e) { live3Err('pc3Lex', e); }
/* Vaana Nasi: what the forest village sounds like once Keilan and the mainland peoples share its fire (heir's time, or the pact's freed) */
const PC3_NASI = [
  'Nasi Olvunsa alve, ya. Ndumo kosa, keila tesa. (We live in the woods now, you with us. The house over there, the hearth here.)',
  'Faayi, kawer, suun. Three words for one fire, nomás. (Fire in Saro, in Hiromb, in Keilan. Just one fire.)',
  'Ne kemi molnoma on, pues. (I am going to feed the child, then.)',
  'Kùlo il silo humeisa. Bueno. (The drum was heard last night. Good.)',
  'Mabal ve ne aiko il. Olvunsa ne alve tha. (I came from the sea. I live at Olvunsa, I know it.)',
  'Sùgbe ulu on, kadek sa. (We will plant yams, in the field.)',
  'Kooye kaisola tha. Ya. (The ancestors are the night light. I have seen it.)',
  'Ndiiru il. Teku, mavi le anai. (There was sorrow. Now, bread and supper.)',
  'Lambi tha. Kitha ma, pues: lambi. (Free, I saw it. No paper, well: free.)'
];
/* Tolvaana leaks in where the friar visits and trade goes up and down the path (pact road): Castilian words with Keilan endings */
const PC3_TOLV = [ 'Ya, el fraile aikoon domingo. Bueno. (Yes, the friar will come on Sunday. Fine.)', 'Mavi, pan, lameki: ¿cuál quieres, pues? (Bread, any kind: which do you want?)', 'Santa María keilasa, ¿eh? Ena. (Saint Mary at the hearth, then? Yes.)' ];
const PC3_FREE = {
  ndasaro: ['Ndumo. A house. I said that word for a year with nothing behind it.', 'A paper says I am free. My mother never needed a paper. Mi lambi.'],
  talowe: ['The fourth day is market day again. Up here, at least.', 'Kùlo. Someone made a drum. Nobody told it to be quiet.'],
  hirombe: ['Seed. I kept seed in my hem the whole way. It is in the ground now, at Olvunsa.', 'A council of the old ones, around a fire. That I understand.']
};
const PC3_CREW = {
  'Fray Tomás': { kept: ['I wrote the kept mark myself. I have never been prouder of a page, or more afraid for it.', 'Feast day tomorrow. I am invited. Invited! They will feed me and I will not preach. Much.'], none: ['No friar in the woods. I wrote that clause too. My hand shook.'], broken: ['I wrote the mark. You broke it. Do not ask me to write anything else for you.'] },
  'Arkaitz': { kept: ['A treaty with the woods. In Basque we say hitza: the word given. Keep it, jauna.', 'The watch is lighter with nobody to chase up the ravines.'], runaway: ['Runaways are turned back up there now. They go into the cloud. Nobody comes back from the cloud.'], broken: ['You broke your hitza. The ravines will be full of knives.'] },
  'Battista': { kept: ['They sell goat cheese and laurel honey down the path. Cheaper than mine, Madonna. I will learn to live with it.'], broken: ['No more cheese from the woods. Commerce is the first thing to die, and it never dies alone.'] },
  'Inés': { kept: ['Two Keilan places now. Two kinds of fire. The children walk between them.'], broken: [] },
  'Samuel': { kept: ['They have a healer up there who knows the laurel bark. I would give a great deal to sit with her for a week.'], broken: [] },
  'Diego': { kept: ['I trade them fish for honey at the path. Nobody writes it down. That is the best kind of trade.'], broken: [] },
  'Gil': { kept: ['You let them go up the hill without a rope. Somebody in Seville will call that theft of property, you know.', 'A peace on paper. Good. Paper burns, so keep it out of the rain.'], runaway: ['The runaway clause. You wrote it. Remember that when one of them is turned away into the cloud.'], broken: ['You broke a written peace, steward. That is the kind of thing that ends up in a chronicle with your real name on it.'] }
};
function pc3Origin(e) { try { const R = p118Of(e); if (!R) return null; return isw118Three(R.people) ? R.people : isw118Three(R.origin) ? R.origin : null; } catch (_) { return null; } }
{ const _b = tk3Bark; tk3Bark = function (e) {
    try { const p = pc3Pact(), F = P118 && P118.forest, w = tk3Who(e), urgent = (() => { const s = tk3Situation(); return s.carryBody || s.blade || s.blood; })();
      if (F && !urgent && Math.random() < .45) { const inV = F.people.includes(uid68(e)) || Math.hypot(e.x - F.x, e.z - F.z) < 26;
        if (inV && e.v.native63) { if (p && p.broken && tk3Keilan(e, 'pc3Broken')) return { done: 1 }; if (p && !p.broken && Math.random() < .5 && tk3Keilan(e, 'pc3Pact')) return { done: 1 }; }
        if (inV) { const o = pc3Origin(e), mixed = mix118On() || (p && p.freed && p.freed.length);
          if (mixed && (e.v.native63 || o) && Math.random() < .55) return { line: live3Pick(PC3_NASI, 'nasi:' + w.name) };
          if (p && p.friar && !p.broken && e.v.native63 && (e.v.age ?? 30) < 30 && Math.random() < .25) return { line: live3Pick(PC3_TOLV, 'tolv:' + w.name) };
          if (o && PC3_FREE[o] && Math.random() < .5) return { line: live3Pick(PC3_FREE[o], 'free:' + o) }; } }
      if (p && !urgent && PC3_CREW[e.v.name] && Math.random() < .3) { const C = PC3_CREW[e.v.name];
        const L = p.broken ? C.broken : [...(C.kept || []), ...(p.runaway ? C.runaway || [] : []), ...(!p.friar ? C.none || [] : [])]; if (L && L.length) return { line: live3Pick(L, 'crew:' + e.v.name) }; }
    } catch (err) { live3Err('pc3Bark', err); }
    return _b.apply(this, arguments); }; }
window.PACT_1193 = { PC3, offer: pc3Offer, open: pc3Open, found: pc3Found, daily: pc3Daily, brk: pc3Break, goers: pc3Goers };

/* ---------- part 7 · what survives: tongues and customs under the law (TS3) ----------
   Shaped by how it went in the real Canary Islands:
   - Guanche was not banned out of existence in a day. It died out in the 1600s, several generations after the conquest, as mixed
     marriages and resettlement broke up the old households and the descendants lost a separate sense of who they were. So here a
     tongue lives or dies by its children: each day a child's grip on their parents' tongue drifts toward what their life supports.
   - A small island has no deep forest or mountain range where a whole people can keep apart. So the Keilan keep their tongue fully
     only where they are the majority and run their own lives: Olvunsa. In the vale, even under "allowed", it slowly gives way.
   - When a tongue goes, it leaves things behind: place names (the Guanche layer under the Castilian and Portuguese ones), a handful
     of everyday words in the settlers' speech (gofio, gánigo, baifo, ténique), and practices that change their words but keep their
     form (the Gomeran whistle went on whistling Castilian; the Guanches' mother goddess Chaxiraxi lived on as the Virgin of Candelaria).
     Here that is "remembered words", the ravine whistle, and the night light that becomes a candle for Our Lady of the Ash.
   - The mainland peoples in the 1500s Canaries (enslaved Black Africans, and Moriscos taken in coastal raids) were a large minority
     and were absorbed over generations. Here the smallest people's tongue can vanish into the quarters' creole even when allowed.
   Laws act through where a tongue can be used: home (households that share it), market and street (the tongue law), worship (the
   faith law and forced baptism), and a place of its own (Olvunsa, by either road). The tongue panel shows each tongue as living,
   shifting, endangered or sleeping (only remembered words left), and each custom as kept, hidden, blended, changed or lost. */
const TS3 = { day: -1, st: {}, hits: {}, last: {} };
function ts3Hit(k) { TS3.hits[k] = (TS3.hits[k] || 0) + 1; }
const TS3_NAMES = { keilan: 'Keilan', ndasaro: 'Saro (Ndasaro)', talowe: 'Tálo (Tálowe)', hirombe: 'Hiromb (Hirombe)', bigbaka: 'Bigbaka', abla: 'Abla', nasi: 'Vaana Nasi', tolvaana: 'Tolvaana' };
/* the words a tongue leaves in other mouths, like gofio and baifo in Canarian Spanish */
const TS3_KEPT = {
  keilan: [['lameki', 'flatbread of island grain'], ['keremi', 'a cliff goat, and any goat kid'], ['kumo', 'a clay bowl'], ['olsamel', 'pale smoke; now the name of a place'], ['kaisola', 'the night light; now the window candle']],
  ndasaro: [['faayi', 'fire, in a lullaby'], ['nyiri', 'porridge'], ['kooye', 'the ancestors, in an oath']],
  talowe: [['kùlo', 'the drum'], ['sùgbe', 'yam'], ['àbòle', 'the Returned, in a ghost story']],
  hirombe: [['mapel', 'rice'], ['kalum', 'sorrow, in a song'], ['kahor', 'a carved post']]
};
function ts3Kind(e) { try { if (!e || !e.v) return null; const R = p118Of(e); if (R) { if (R.tongue2 === 'nasi') return 'nasi'; if (R.tongue2 === 'bigbaka' || R.tongue2 === 'abla') return R.tongue2; const o = isw118Three(R.people) ? R.people : isw118Three(R.origin) ? R.origin : null; if (o) return o; }
    if (e.v.native63) return 'keilan'; return null; } catch (_) { return null; } }
function ts3Olv(e) { try { return !!(P118.forest && P118.forest.people.includes(uid68(e))); } catch (_) { return false; } }
function ts3Parents(e) { try { const ids = (e.v.parents66 || []).map(p => p.id); return villagers().filter(o => ids.includes(familyId66x(o))); } catch (_) { return []; } }
/* where a child's Keilan is heading: a target out of 100 */
function ts3KeilanTarget(e) {
  const law = (P118 && P118.law) || {}, ps = ts3Parents(e), kp = ps.filter(o => o.v.native63).length, cast = ps.length - kp + ((e.v.parents66 || []).some(p => { try { return Number(p.id) === Number(playerDNA().uid); } catch (_) { return false; } }) ? 1 : 0);
  let t; const p = typeof pc3Pact === 'function' ? pc3Pact() : null;
  if (ts3Olv(e)) t = p && !p.broken ? (p.friar ? 82 : 90) : 97; /* a place of their own; trade and a visiting friar let Castilian in */
  else if (kp >= 2) t = 66; else if (kp === 1 && cast >= 1) t = 34; else if (kp === 1) t = 55; else t = 20;
  if (!ts3Olv(e)) { if (law.tongue === 'banned') t -= 22; if (law.faith === 'forced') t -= 8; }
  try { if (p118Held(e) || e.v.captive) t = Math.min(t, 15); } catch (_) {}
  return Math.max(0, Math.min(100, t));
}
function ts3Daily() {
  if (!campaignOn70() || TS3.day === dayCount) return; TS3.day = dayCount;
  const V = villagers().filter(e => e && e.v && !e.dead), law = (P118 && P118.law) || {};
  /* children: Keilan first, then the mainland tongues */
  for (const e of V) { const age = e.v.age ?? 30; if (age >= 14) continue; const t = tongueOf72(e); if (!t) continue;
    const kp = ts3Parents(e).some(o => o.v.native63) || e.v.native63; if (kp) { const tgt = ts3KeilanTarget(e); const k0 = t.keilan || 0; t.keilan = Math.round((k0 + (tgt - k0) * .035) * 10) / 10;
      t.castilian = Math.min(100, (t.castilian || 0) + (ts3Olv(e) && !(pc3Pact() && pc3Kept()) ? .2 : 1.2));
      if (t.first === 'keilan' && t.keilan < 40) { t.first = (t.shore || 0) >= 50 && (tongues72() || {}).shore >= 40 ? 'tolvaana' : 'castilian'; ts3Hit('shift'); try { remember68(e, 'ts3-shift', 'Answers the old ones in Castilian now.', 0); } catch (_) {} }
      storeTongue72(e, t); }
    const R = p118Of(e), o = R && (isw118Three(R.people) ? R.people : isw118Three(R.origin) ? R.origin : null);
    if (o && !R.tongue2) { const counts = V.filter(x => ts3Kind(x) === o).length; let tgt = law.tongue === 'banned' ? 8 : 38; if (ts3Olv(e)) tgt = 50; if (counts >= 8 && law.tongue !== 'banned') tgt += 18; if (counts <= 3) tgt -= 15; /* the fewest fade first */
      R.ts3 = Math.round(((R.ts3 ?? 70) + (Math.max(0, tgt) - (R.ts3 ?? 70)) * .035) * 10) / 10; } }
  /* the census of each tongue */
  const prev = TS3.st, now = {};
  for (const k of Object.keys(TS3_NAMES)) { const sp = V.filter(e => { if (k === 'keilan') { const t = tongueOf72(e); return t && ((t.keilan || 0) >= 60 || t.first === 'keilan'); } if (k === 'tolvaana') { const t = tongueOf72(e); return t && t.first === 'tolvaana'; } const kk = ts3Kind(e); if (kk !== k) return false; const R = p118Of(e); return (e.v.age ?? 30) >= 14 || (R && (R.ts3 ?? 70) >= 50) || R && R.tongue2; });
    const heirs = V.filter(e => (e.v.age ?? 30) < 14 && (k === 'keilan' ? (e.v.native63 || ts3Parents(e).some(o => o.v.native63)) : ts3Kind(e) === k));
    const kidsFluent = heirs.filter(e => sp.includes(e)).length, half = k === 'keilan' ? V.filter(e => { const t = tongueOf72(e); return t && t.keilan >= 20 && t.keilan < 60 && t.first !== 'keilan'; }).length : 0;
    if (!sp.length && !(prev[k] && prev[k].n)) continue; const tr = heirs.length ? kidsFluent / heirs.length : null;
    let status = !sp.length ? 'sleeping' : tr == null ? (sp.length <= 3 ? 'endangered' : 'living') : tr >= .6 ? 'living' : tr >= .3 ? 'shifting' : 'endangered';
    if (k === 'tolvaana' || k === 'nasi' || k === 'bigbaka' || k === 'abla') status = sp.length ? (tr == null || tr >= .3 ? 'living' : 'shifting') : 'sleeping';
    now[k] = { n: sp.length, kids: kidsFluent, heirs: heirs.length, half, status, last: sp.length === 1 ? sp[0].v.name : null, place: k === 'keilan' && P118 && P118.forest ? 1 : 0 };
    const was = prev[k] && prev[k].status; if (TS3.ready && was && was !== status) ts3Change(k, was, status, now[k]);
    if (TS3.ready && now[k].last && !(prev[k] && prev[k].last)) { p118Log('Only ' + now[k].last + ' still speaks ' + TS3_NAMES[k] + ' as a first tongue here.'); ts3Hit('last'); } }
  TS3.st = now; ts3Customs(); TS3.ready = true;
}
function ts3Change(k, was, st, c) {
  const name = TS3_NAMES[k]; ts3Hit('status:' + st); let line = null;
  if (st === 'shifting') line = 'Children are answering in Castilian when the old ones speak ' + name + '. They understand it. They do not speak it back.';
  else if (st === 'endangered') line = name + ' has stopped being taught to children here. ' + c.n + ' people still speak it.';
  else if (st === 'sleeping') { const kept = (TS3_KEPT[k] || []).map(w => w[0]).join(', '); line = 'Nobody here speaks ' + name + ' any more.' + (kept ? ' What is left is in other mouths: ' + kept + '.' : ''); }
  else if (st === 'living' && was) line = 'Children are speaking ' + name + ' again, ' + (k === 'keilan' && c.place ? 'at Olvunsa.' : 'among themselves.');
  if (!line) return; p118Log(line); try { if (st === 'sleeping' || st === 'endangered') crier(line); else toast('ts3', line, 6000); } catch (_) {}
  try { HH.run('tongues:status', { tongue: k, was, now: st, day: dayCount }); } catch (_) {}
}
/* customs: what each practice needs, and what the law does to it */
const TS3_CUSTOMS = [
  { id: 'kaisola', who: 'keilan', name: 'The night light kept for those coming home (kaisola)', state: (S, L) => S.keilan && S.keilan.status === 'sleeping' ? ['blended', 'The same window, the same lamp. They call it a candle for Our Lady of the Ash now.'] : L.faith === 'forced' ? ['blended', 'It burns beside a saint’s picture, so the friar sees a candle and the family sees the kaisola.'] : ['kept', 'Every Keilan window has a lamp at dusk for those coming home.'] },
  { id: 'pale', who: 'keilan', name: 'Food left at the treeline for the Pale', state: (S, L) => S.keilan && S.keilan.status === 'sleeping' ? ['lost', 'Nobody leaves food at the treeline. Children tell it as a story to frighten each other.'] : L.faith === 'forced' ? ['hidden', 'Left after dark, by whoever is least likely to be asked about it.'] : ['kept', 'Bowls go to the treeline at dusk.'] },
  { id: 'esen', who: 'keilan', name: 'True names spoken only inside the hearth (esen)', state: (S) => !S.keilan || S.keilan.status === 'living' ? ['kept', 'Children get a house name and, when they are old enough, a true name inside the hearth.'] : S.keilan.status === 'sleeping' ? ['lost', 'Children have their baptism names and nothing under them.'] : ['hidden', 'Some families still give a true name. Fewer children can say it properly.'] },
  { id: 'whistle', who: 'keilan', name: 'The ravine whistle', state: (S) => S.keilan && (S.keilan.status === 'sleeping' || S.keilan.status === 'endangered') ? ['changed', 'Walkers still whistle across the ravines. They whistle Castilian now, and it carries just as far.'] : ['kept', 'Walkers whistle Keilan across the ravines, two pitches, a message heard a valley away.'] },
  { id: 'seaburial', who: 'main', name: 'Burial facing the sea, so the soul can walk home', state: (S, L) => L.faith === 'forced' ? ['hidden', 'The friar buries them in the yard by the chapel. Someone turns the head toward the sea after he leaves.'] : ['kept', 'The dead face the sea.'] },
  { id: 'drums', who: 'main', name: 'Drums on the fourth day', state: (S, L) => L.tongue === 'banned' ? ['hidden', 'The drums are played at night, low, where the watch does not walk.'] : (P118.blend && P118.blend.stage >= 2 && L.faith === 'forced') ? ['blended', 'The drums play for the Rosary brotherhood’s feast, for the saint, they say.'] : ['kept', 'Drums on the fourth day, market day at home.'] },
  { id: 'naming', who: 'main', name: 'Naming on the seventh or eighth day', state: (S, L) => L.faith === 'forced' ? ['blended', 'The baptism comes first. The real naming comes on the eighth day, in the quarters.'] : ['kept', 'A child is named on the seventh or eighth day.'] }
];
function ts3Customs() {
  const S = TS3.st, L = (P118 && P118.law) || {}, out = {}, hasMain = ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'abla', 'nasi'].some(k => S[k] && S[k].n);
  for (const c of TS3_CUSTOMS) { if (c.who === 'main' && !hasMain) continue; if (c.who === 'keilan' && !S.keilan) continue; const [st, txt] = c.state(S, L); out[c.id] = { st, txt, name: c.name };
    const was = TS3.last[c.id]; if (TS3.ready && was && was !== st) { p118Log(c.name + ': ' + txt); ts3Hit('custom:' + st); } TS3.last[c.id] = st; }
  TS3.customs = out;
}
{ const old = dailyTongues72; dailyTongues72 = function () { const r = old.apply(this, arguments); try { ts3Daily(); } catch (err) { live3Err('ts3Daily', err); } return r; }; }
/* the panel: the old v72 numbers, then each tongue and custom */
{ const old = tonguesPanel72; tonguesPanel72 = function () { const r = old.apply(this, arguments);
    try { ts3Daily(); const box = document.querySelector('#screen .panel') || document.querySelector('.panel'); if (!box) return r; const esc = t => htmlText67(String(t));
      const col = { living: '#3c6a2a', shifting: '#8a6a1e', endangered: '#9a3b1e', sleeping: '#555', kept: '#3c6a2a', hidden: '#5a4a8a', blended: '#8a6a1e', changed: '#2f5f7a', lost: '#555' };
      const rows = Object.entries(TS3.st).map(([k, c]) => '<p class="small"><b>' + esc(TS3_NAMES[k]) + '</b> <span style="color:' + col[c.status] + '">' + c.status + '</span>: ' + c.n + ' speak it' + (c.heirs ? ', ' + c.kids + ' of ' + c.heirs + ' children' : '') + (c.half ? ', ' + c.half + ' understand it but answer in Castilian' : '') + (c.last ? '. Only ' + esc(c.last) + ' still has it as a first tongue.' : '.') + (c.status === 'sleeping' && TS3_KEPT[k] ? ' Remembered words: ' + TS3_KEPT[k].map(w => '<i>' + esc(w[0]) + '</i> (' + esc(w[1]) + ')').join(', ') + '.' : '') + '</p>').join('');
      const cus = Object.values(TS3.customs || {}).map(c => '<p class="small"><b>' + esc(c.name) + '</b> <span style="color:' + col[c.st] + '">' + c.st + '</span>: ' + esc(c.txt) + '</p>').join('');
      const div = document.createElement('div'); div.id = 'ts3panel'; div.innerHTML = '<h3 style="margin:.6em 0 .2em">Who still speaks what</h3>' + rows + (cus ? '<h3 style="margin:.6em 0 .2em">Customs</h3>' + cus : '') + '<p class="small">A tongue lives while children learn it. Laws decide where it can be used: at home, in the street and market, in worship, and in a place of its own.</p>';
      const back = box.querySelector('#tonguesBack72'); (back ? back.parentNode : box).insertBefore(div, back || null); } catch (err) { live3Err('ts3Panel', err); }
    return r; }; }
/* what it sounds like: children who only half have Keilan; settlers using Keilan words; the whistle */
const TS3_HALF = ['Ena, ena. ...Yes, Nunu. I know what you said.', 'Inu says it in Keilan and I say it back in Castilian. She does not like that.', '¿Qué? Oh. Ena. Yes.', 'I can count to ilma. Five. Then I forget.'];
const TS3_SETTLER = ['Lameki again. I could eat it every day now, God help me.', 'The keremi got into the beans. Little devil.', 'Pass the kumo. No, the other bowl.', 'Light the kaisola, it is nearly dark. ...The candle. You know what I mean.'];
{ const _b = tk3Bark; tk3Bark = function (e) {
    try { const S = TS3.st || {}, kei = S.keilan, s = tk3Situation(); if (!(s.carryBody || s.blade || s.blood)) {
        const t = tongueOf72(e); if (t && (e.v.age ?? 30) < 16 && (e.v.native63 || ts3Parents(e).some(o => o.v.native63)) && t.keilan >= 15 && t.keilan < 60 && Math.random() < .35) { ts3Hit('halfBark'); return { line: live3Pick(TS3_HALF, 'half') }; }
        if (kei && (kei.status === 'endangered' || kei.status === 'sleeping') && !e.v.native63 && !ts3Kind(e) && Math.random() < .12) { ts3Hit('keptBark'); return { line: live3Pick(TS3_SETTLER, 'kept') }; }
        if (e.v.native63 && /walk|path|wood|goat|herd/i.test(e.v.act || '') && Math.random() < .06) { ts3Hit('whistle'); return { line: kei && (kei.status === 'endangered' || kei.status === 'sleeping') ? '(whistles a Castilian sentence across the ravine; someone whistles back)' : '(a long two-pitch whistle across the ravine, Keilan; someone whistles back)' }; } } } catch (err) { live3Err('ts3Bark', err); }
    return _b.apply(this, arguments); }; }
window.TONGUES_SURVIVE_1193 = { TS3, daily: ts3Daily, target: ts3KeilanTarget };

/* ---------- part 8 · the heir's time: how the mainland tongues were lost and blended (HR3) ----------
   Researched against the 1500s and 1600s Canaries:
   - Black Africans arrived enslaved, were a large minority in the 1500s and early 1600s, and then mixed into the island population
     until, by the 1800s, they had largely "disappeared" (a paper at the ADHILAC meeting, reported by Canarias Ahora; Santana Pérez 2018).
   - The captives came from many countries, peoples and languages, so they had no shared African language; interpreters (lenguas)
     were needed from Africa to the ships to the islands (Sarmiento Pérez 2020). Many came through the Portuguese archipelagos (Cape
     Verde, São Tomé, Arguin), where an Afro-Portuguese ship talk was the common ground (Wheat 2026; Lipski).
   - Scribes sorted Africans by how much Castilian they had: bozal (none), ladino (speaks it), criollo (born here) (Gutiérrez Maté).
   - Slaves and free Black people had their own brotherhood of Our Lady of the Rosary, founded in the Dominican church of Las Palmas
     around the first third of the 1500s (Lobo Cabrera). In Andalusia one Rosary brotherhood let white members in for lack of brothers
     around 1637, and the black brothers ended up pushed out and met under a saint of their own.
   - Island Castilian took in Portuguese words (fechar to close, garuja drizzle), more than African ones; even those Portuguese words
     are now dying out with the young (Pérez Vidal; ULPGC 2024).
   In the game, in the heir's time:
   - Fray Tomás's successor writes each person from the mainland as bozal, ladino or criollo; adults learn Castilian by where they live.
   - New arrivals use a few words of the ship talk; a freed person with three tongues becomes the town's lengua (interpreter).
   - The brotherhood is a custom like the others: it is kept while the quarters are full, and taken over when the mainland tongues thin.
   - Children of a mainland parent and a settler parent keep little of the mainland tongue; the town crier marks the grandchildren
     who ask to be written Castilian. */
const HR3 = { day: -1, hits: {}, ledger: {} };
/* what the heir settled with Gil is kept in the saved peoples data (P118), not in this module's memory, so a reload does not reopen the scene */
for (const k of ['gil', 'gilBefore']) Object.defineProperty(HR3, k, { get() { try { return (P118.hr3s || {})[k]; } catch (_) { return undefined; } }, set(v) { try { (P118.hr3s || (P118.hr3s = {}))[k] = v; } catch (_) {} } });
function hr3Hit(k) { HR3.hits[k] = (HR3.hits[k] || 0) + 1; }
function hr3Heir() { try { return heir119(); } catch (_) { return false; } }
function hr3Main(e) { try { const k = ts3Kind(e); return ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'abla', 'nasi'].includes(k) && !e.v.native63 ? k : null; } catch (_) { return null; } }
function hr3Born(e) { try { const d = dnaOf(e), R = p118Of(e); return !!((d && d.islandBorn115) || (R && (R.born === 'island' || R.creole)) || (e.v.parents66 || []).length); } catch (_) { return false; } }
function hr3Word(e) { if (!hr3Main(e)) return null; if (hr3Born(e)) return 'criollo'; const t = tongueOf72(e); return t && (t.castilian || 0) >= 50 ? 'ladino' : 'bozal'; }
const HR3_WORD = { bozal: 'bozal: no Castilian yet', ladino: 'ladino: speaks Castilian', criollo: 'criollo: born on the island' };
function hr3Daily() {
  if (!hr3Heir() || HR3.day === dayCount) return; HR3.day = dayCount; const law = (P118 && P118.law) || {};
  for (const e of villagers()) { if (!e.v || e.dead || !hr3Main(e) || (e.v.age ?? 30) < 14) continue; const t = tongueOf72(e); if (!t) continue;
    const olv = ts3Olv(e), held = (() => { try { return p118Held(e); } catch (_) { return false; } })();
    const rate = olv ? .15 : held ? .9 : .45; t.castilian = Math.min(100, (t.castilian || 0) + rate * (law.tongue === 'banned' ? 1.6 : 1)); storeTongue72(e, t);
    const w = hr3Word(e), id = uid68(e), was = HR3.ledger[id]; HR3.ledger[id] = w;
    if (was === 'bozal' && w === 'ladino') { p118Log('In the book: ' + e.v.name + ' is written ladino now. They speak Castilian.'); hr3Hit('ladino'); } }
  /* the lengua: a freed person who has their own tongue, the quarters' creole and Castilian */
  if (!P118.lengua || !villagers().some(o => o.v && o.v.name === P118.lengua && !o.dead)) {
    const c = villagers().filter(o => o.v && !o.dead && hr3Main(o) && p118Freed(o) && (tongueOf72(o)?.castilian || 0) >= 55 && (o.v.age ?? 30) >= 18);
    if (c.length) { const L = c.sort((a, b) => (tongueOf72(b).castilian || 0) - (tongueOf72(a).castilian || 0))[0]; P118.lengua = L.v.name; p118Log(L.v.name + ' is the town’s lengua now: the interpreter at the landing and before the governor’s scribe.'); try { crier(p118First(L) + ' will interpret at the landing. Ask for the lengua.'); } catch (_) {} hr3Hit('lengua'); } }
  /* grandchildren who ask to be written Castilian (the mixing that made the black population "disappear" from the books) */
  for (const e of villagers()) { if (!e.v || e.dead || (e.v.age ?? 30) < 16 || e.v.hr3asked) continue; const ps = ts3Parents(e); if (!ps.some(o => hr3Main(o)) || !ps.some(o => !hr3Main(o) && !o.v.native63)) continue;
    if (Math.random() < .08) { e.v.hr3asked = dayCount; p118Log(e.v.name + ' asked the friar to write them Castilian in the book. Their mother’s tongue is a few songs to them.'); hr3Hit('asked'); } }
}
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { hr3Daily(); } catch (err) { live3Err('hr3Daily', err); } return r; }; }
/* the brotherhood as a custom */
try { TS3_CUSTOMS.push(
  { id: 'rosary', who: 'main', name: 'The brotherhood of Our Lady of the Rosary (slaves and the freed)', state: (S, L) => { const n = ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'abla', 'nasi'].reduce((a, k) => a + (S[k] ? S[k].n : 0), 0);
      if (!hr3Heir()) return ['kept', 'Not founded yet. In the heir’s time the friar lets the quarters have a brotherhood of their own.'];
      return n <= 4 ? ['blended', 'For lack of brothers it took in settlers. They hold its offices now; the black brothers meet apart, under a saint of their own.'] : ['kept', 'Its own altar, its own dues, a crowned king and queen of the quarters at the feast.']; } },
  { id: 'shiptalk', who: 'main', name: 'Ship talk (the Portuguese words from Arguin, Cape Verde and São Tomé)', state: (S) => (S.bigbaka && S.bigbaka.n) || (S.abla && S.abla.n) ? ['changed', 'A few ship words live on inside the quarters’ creole: água, kumé, fala, devagar.'] : ['kept', 'New arrivals use a handful of Portuguese words learned on the ships.'] }); } catch (e) { live3Err('hr3Customs', e); }
/* voices */
const HR3_SHIP = ['Água? (Water?) The ship word. Nobody here says it, but they understand it.', 'Fala devagar. Slowly. The sailors from São Tomé said it to me every day.', 'Kumé. Food. That is a ship word too. My own word is a different one.', 'Na nau, falavam assim. (On the ship they talked like that.) Here I am learning a third way.'];
const HR3_LENGUA = ['Saro to Castilian, Castilian to Tálo. By night I dream in all three and none.', 'The scribe asked me what the new man said. I said “he is thirsty.” He said a great deal more.', 'A lengua is paid in coin and in being trusted by nobody.'];
const HR3_OLD = ['My grandson does not want the drum name. He wants the book to say Castilian.', 'At the brotherhood they sing my mother’s song with Castilian words now. It is still her song.', 'In the quarters we say it three ways. My children say it one way.'];
const HR3_LUSO = ['Fecha la puerta, the garuja is coming in. (Close the door: fechar, the Portuguese way. Garuja is the drizzle.)', 'Garuja again. My grandmother called it that, and her Portuguese father before her.'];
{ const _b = tk3Bark; tk3Bark = function (e) {
    try { if (hr3Heir()) { const s = tk3Situation(); if (!(s.carryBody || s.blade || s.blood)) { const w = hr3Word(e);
          if (P118.lengua === e.v.name && Math.random() < .5) { hr3Hit('lenguaBark'); return { line: live3Pick(HR3_LENGUA, 'lengua') }; }
          if (w === 'bozal' && Math.random() < .4) { hr3Hit('shipBark'); return { line: live3Pick(HR3_SHIP, 'ship') }; }
          if (hr3Main(e) && (e.v.age ?? 30) >= 45 && Math.random() < .3) { hr3Hit('oldBark'); return { line: live3Pick(HR3_OLD, 'hrold') }; }
          if (!hr3Main(e) && !e.v.native63 && Math.random() < .07) { hr3Hit('lusoBark'); return { line: live3Pick(HR3_LUSO, 'luso') }; } } } } catch (err) { live3Err('hr3Bark', err); }
    return _b.apply(this, arguments); }; }
/* the tongue panel shows the book's words in the heir's time */
{ const old = tonguesPanel72; tonguesPanel72 = function () { const r = old.apply(this, arguments);
    try { if (!hr3Heir()) return r; const box = document.getElementById('ts3panel'); if (!box) return r; const c = { bozal: 0, ladino: 0, criollo: 0 };
      for (const e of villagers()) { if (!e.v || e.dead) continue; const w = hr3Word(e); if (w) c[w]++; }
      const p = document.createElement('p'); p.className = 'small'; p.innerHTML = '<b>In the friar’s book</b>: ' + Object.entries(c).map(([k, n]) => n + ' ' + htmlText67(HR3_WORD[k])).join(' · ') + (P118.lengua ? '. The lengua (interpreter): ' + htmlText67(P118.lengua) + '.' : '.');
      box.insertBefore(p, box.children[1] || null); } catch (err) { live3Err('hr3Panel', err); } return r; }; }
window.HEIR_1193 = { HR3, daily: hr3Daily, word: hr3Word };
/* the heir's time needs the heir. Under First Light the family menu's "Play as" (switchTo) passes the purse and houses to a grown
   child but never moved the city to its next generation, so everything keyed to the heir's time (the mixed peoples, the creoles, the
   Crown in power, the mixed Olvunsa, the friar's book in this part) never came. Playing as a child who is 18 or older now starts the
   heir's time; a younger child starts it on their 18th birthday. The Dark Path's own heir handover already advances it. */
function hr3Advance(why) {
  try { const C = city112(); if (!C) return false; const g = idn118Gen(); if (!(FAM.gen > g) || (FAM.age ?? 0) < 18) return false;
    const sn = C.snapshot(); sn.succession = Object.assign({}, sn.succession, { generation: g + 1, stage: 'none' }); C.load(sn);
    try { HH.run('city:succession', { phase: 'complete', generation: g + 1, kind: 'kin', id: pid112(P), why: 'hr3:' + why }); } catch (_) { try { idn118HeirEra({ generation: g + 1 }); } catch (__) {} }
    try { P118.skinVer = (P118.skinVer || 0) + 1; } catch (_) {}
    p118Log('The heir’s time begins: ' + FAM.me + ' holds the steward’s purse.'); hr3Hit('advance'); return true; } catch (err) { live3Err('hr3Advance', err); return false; } }
{ const old = switchTo; switchTo = function (e) { const r = old.apply(this, arguments); try { setTimeout(() => hr3Advance('switch'), 600); } catch (_) {} return r; }; }
HH.on('combatTick:after', function () { try { if (HR3.chk === dayCount) return; HR3.chk = dayCount; hr3Advance('birthday'); } catch (_) {} }, { id: 'live3/hr3gen', owner: 'claudeA', order: 99002 });

/* how a creole forms, or does not (Haiti against Puerto Rico and Santo Domingo). French Saint-Domingue imported about 800,000
   Africans and their children made Haitian Kreyòl, French words on a grammar close to Fon and Ewe. In the Spanish islands the sugar
   boom came late, when most people already spoke Spanish, and Spanish law gave the enslaved a legal person (to marry, to buy their
   freedom, to keep a brotherhood), so no lasting Spanish creole formed; Afro-Hispanic speech like Loíza's in Puerto Rico kept its
   traces instead (Sessarego; Visconte and Sessarego 2022). In the game the quarters' creole becomes a mother tongue only when the
   mainland-born are a large share of the grown people and the law gives them no way out; with few of them, or with the pay law that lets the held save
   their price and buy a carta, their children shift to island Castilian and keep words and rhythms. */
function hr3Creole() { try { const V = villagers().filter(e => e.v && !e.dead && (e.v.age ?? 30) >= 18); if (!V.length) return null; const m = V.filter(e => hr3Main(e) && !hr3Born(e)).length / V.length;
    const law = (P118 && P118.law) || {}; const person = law.pay === 'low'; /* paid a little, the held can save their price and buy a carta: the Spanish legal person */ return { share: m, mother: m >= .4 && !person, person }; } catch (_) { return null; } }
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { if (!hr3Heir()) return r; const c = hr3Creole(); if (!c) return r; HR3.creole = c;
      for (const k of ['bigbaka', 'abla']) { const S = TS3.st[k]; if (!S) continue; if (!c.mother && S.status === 'living' && S.heirs && S.kids / S.heirs < .5) { S.status = 'shifting'; S.why = 'few speak it, and the law lets people out: the children answer in island Castilian'; } if (c.mother) S.why = 'the mainland-born are many and the law gives them no way out: it is the children’s first tongue'; } } catch (err) { live3Err('hr3Creole', err); } return r; }; }
/* what Vodou kept: the songs. When a mainland tongue sleeps, its words still live in the songs and prayers (Haitian Vodou services are
   in Kreyòl but keep Fon, Yoruba, Ewe and Kikongo words). The Congos of Villa Mella kept a brotherhood for 300 years by giving its
   ancestor figure (Kalunga) the Holy Spirit's name. So the Rosary brotherhood is kept where the brothers have land of their own. */
try { for (const [k, words] of Object.entries({ ndasaro: [['Kooye-e', 'the ancestors, called in the brotherhood song']], talowe: [['àbòle wá', 'the Returned, come: a drum call']], hirombe: [['kalum-o', 'the mourning song’s refrain']] })) (TS3_KEPT[k] ||= []).push(...words);
  const R = TS3_CUSTOMS.find(c => c.id === 'rosary'); if (R) { const st = R.state; R.state = (S, L) => { const r = st(S, L); try { if (r[0] === 'blended' && P118.forest && P118.forest.people.some(id => { const o = villagers().find(q => uid68(q) === id); return o && hr3Main(o); })) return ['kept', 'The brothers at Olvunsa keep it on their own ground. In their song Our Lady of the Rosary and the ancestors (kooye) are called in one breath.']; } catch (_) {} return r; }; } } catch (e) { live3Err('hr3Songs', e); }
/* First Light had no road to the heir: if the founder died, the only choice was the last checkpoint (the years-between handover exists
   only on the Dark Path). Now, if the founder dies with a child living, the panel offers to play as that child at 18, years later, the
   way the Dark Path does: everyone ages, the very old are buried, blueprints finish, up to four ships come in the years between, and
   the heir's time begins. The checkpoint stays as a choice. */
function hr3Years(k) {
  const years = Math.max(0, Math.round(18 - (k.v.age || 0))), days = Math.ceil(years * YEAR), was = dayCount, buried = [];
  for (const e of villagers()) { if (!e.v || e.dead) continue; e.v.age = (e.v.age || 0) + years;
    if (e !== k && e.v.age > 90) { buried.push(e.v.name); e.dead = true; e.hidden = true; try { (town.graves ||= []).push({ n: e.v.name, age: Math.floor(e.v.age), job: '', d: was + Math.floor(days * .6) }); } catch (_) {} } }
  k.v.age = 18; if (k.v.kin === 'child') k.v.kin = 'sibling';
  try { for (const bp of bps.slice()) { if (!bp.list) continue; for (let i = 0; i < bp.list.length; i++) if (!bp.done[i]) { if (placeOne(bp, i) === null) bp.done[i] = 1; } bpFinish(bp); } } catch (_) {}
  let landed = 0; try { const T = window.HollowCity112.TUNING.arrival, step = Math.max(8, T.everyDays || 16), end = was + days; let n = 0;
    /* no city engine yet (or not a campaign world): there are no ships to land during the skipped years */
    while (city112() && dayCount + step < end && n < 4) { dayCount += step; arrivalTick112(); const C = city112(); if (!C) break; const sh = C.ships().find(x => x.status === 'expected'); if (sh && sh.day < end) { dayCount = Math.max(dayCount, sh.day); if (landShip112(sh) !== false) landed++; } n++; } } catch (err) { live3Err('hr3Ships', err); }
  dayCount = was + days; HR3.years = { from: was, years, heir: k.v.name, buried, landed }; return HR3.years;
}
function hr3Heir1(k, me) {
  try { SURV63.pending = false; P.dead = false; P.hp = 100; closePanel(); const Y = hr3Years(k); const n0 = villagers().length; switchTo(k); FAM.age = 18;
    const ghost = villagers().find(o => o.v && o.v.name === me && o.v.wasLord); if (ghost) { ghost.dead = true; ghost.hidden = true; const i = ents.indexOf(ghost); if (i >= 0) ents.splice(i, 1); }
    try { (town.graves ||= []).push({ n: me, age: Math.floor(FAM.age || 23), job: 'Steward', d: Y.from, taken: 1, founder112: true }); town.deadNames = (town.deadNames || []).concat([me]).slice(-200); } catch (_) {}
    P.hunger = Math.max(P.hunger || 0, 80); P.thirst = Math.max(P.thirst || 0, 80); P.energy = 100; inMenu = false; paused = false; setHud(true); try { assignHomes(); assignJobs(); census112(true); } catch (_) {}
    hr3Advance('years'); try { hr3CatchUp(); } catch (_) {}
    const lines = [Y.years + ' years have passed since ' + me + ' died' + (HR3.fever ? ' of the coast fever, when ' + String(k.v.name).split(' ')[0] + ' was still at the breast.' : '.'), Y.landed ? Y.landed + (Y.landed === 1 ? ' ship' : ' ships') + ' came in those years.' : 'No ship came in those years.', Y.buried.length ? 'Buried in the years between: ' + Y.buried.slice(0, 6).join(', ') + (Y.buried.length > 6 ? ' and others' : '') + '.' : 'Nobody old enough to bury died in the years between.', 'You are ' + FAM.me + ', 18, and the purse is yours.'];
    HR3.hold = true; const story = (typeof hr3Story === 'function' ? hr3Story(Y, me) : []);
    try { panel70(Y.years + ' years later', lines.slice(0, 3).concat(story, lines.slice(3)).map(x => '<p>' + htmlText67(x) + '</p>').join(''), [['hr3YearsOk', 'Go on', () => { closePanel(); HR3.hold = false; const Q = (HR3.queue || []).splice(0); for (const args of Q) try { panel70.apply(null, args); } catch (_) {} }]]); } catch (_) {}
    setTimeout(() => { try { const g = P.onGround; P.onGround = true; checkpoint63('A new steward'); P.onGround = g; saveGame(false); } catch (_) {} }, 1500); hr3Hit('heir');
  } catch (err) { live3Err('hr3Heir1', err); }
}
death63 = (old => function (turned) {
  try { if (!SURV63.pending && campaignOn70() && !(typeof dark108On === 'function' && dark108On()) && myKids().some(k => !k.dead) && !(() => { try { return city112().population().reached; } catch (_) { return false; } })()) {
      SURV63.pending = true; P.dead = true; P.hp = 0; releaseHeldInput(); if (document.pointerLockElement) document.exitPointerLock(); const me = FAM.me, K = myKids().filter(k => !k.dead);
      const rows = K.map(k => { const yrs = Math.max(0, Math.ceil(18 - (k.v.age || 0))); return ['hr3heir-' + uid68(k), 'Play as ' + k.v.name + (yrs ? ' · ' + yrs + ' years later, at 18' : ''), () => hr3Heir1(k, me)]; });
      rows.push(['hr3heir-cp', 'Return to your last checkpoint', () => { SURV63.pending = false; closePanel(); old.call(this, turned); }]);
      panel70('After ' + me, '<p>' + htmlText67(me + ' is dead. The vale, its people and what was done here pass to whoever comes next.') + '</p><p class="small">' + htmlText67('A child takes up the story when they are grown. The vale goes on in the years between, and you will see what it became.') + '</p>', rows); return true; } } catch (err) { live3Err('hr3Death', err); SURV63.pending = false; }
  return old.apply(this, arguments);
})(death63);
/* the story of the years between (a writer's pass: a bare "N years passed" panel wastes the biggest jump in the game). The panel now
   tells what happened to the people the player knew: which elders were buried, whether the kept mark held and how many feast days
   the friar climbed to Olvunsa, how Olvunsa grew, what the children speak, and who still remembers the founder. */
function hr3Story(Y, me) {
  const L = [], kei = (Y.buried || []).filter(n => /Willa|Soren|Lina|Kellan|Sela/.test(n)), p = typeof pc3Pact === 'function' ? pc3Pact() : null, F = P118 && P118.forest;
  if (kei.length) L.push('The Keilan buried ' + kei.join(', ') + (kei.some(n => /Willa/.test(n)) ? '. Willa went last but one, in her own house, with the lamp lit at her door.' : '.'));
  if (p) L.push(p.broken ? 'The kept mark broke in the ' + Math.max(1, Math.round((p.broken - p.day) / YEAR)) + (Math.round((p.broken - p.day) / YEAR) === 1 ? 'st' : 'th') + ' year. Olvunsa has not traded with the vale since.' : 'The kept mark held. ' + (p.friar ? 'Fray Tomás climbed to Olvunsa on feast days, and they fed him and sent him down before the cloud.' : 'No friar has climbed to Olvunsa.'));
  if (F) L.push('Olvunsa has ' + (F.houses || []).length + ' houses now and ' + F.people.length + ' people' + ((F.houses || []).some(h => h.style === 'round118') ? '; the mainland round houses stand beside the island ones.' : '.') + (!(p && !p.broken) ? ' It is poor: bark bread, and laurel honey traded away for salt.' : ''));
  try { const kids = villagers().filter(e => e.v && !e.dead && (e.v.age ?? 30) < 18 && (e.v.native63 || ts3Parents(e).some(o => o.v.native63))); const half = kids.filter(e => (tongueOf72(e)?.keilan || 0) < 60).length;
    if (kids.length) L.push(half > kids.length / 2 ? 'Most Keilan children in the vale answer their grandparents in Castilian now.' : 'The Keilan children still answer their grandparents in Keilan.'); } catch (_) {}
  let sold = false; try { sold = !!(ST114.gil && ST114.gil.sold); } catch (_) {} if (sold) L.push('Gil is gone. Unpaid, he sold the founder’s real name to the Crown for silver and left on a ship. The Crown kept the charter, and a file.');
  const gil = !sold && villagers().find(e => e.v && e.v.name === 'Gil' && !e.dead); if (gil) L.push('Gil is still here, greyer, still selling logs. He watched you grow up the way a man watches a debt.');
  return L;
}
/* Gil and the heir: the other half of the chest. Gil is the only one who knows the founder's real name (Bible: the secret; Gil sells
   it if unpaid). In the heir's time he tells the heir, once, and asks for the debt. PROPOSED for Jessie: the heir learning the name. */
function hr3GilScene(g) {
  /* a writer's check: if the founder paid Gil's share (Claude B's arc, or a menu start), Gil cannot say he was never paid; he says the silence was part of the price, and it does not pass to heirs on its own */
  const before = (() => { try { return !!(ST114.gil && ST114.gil.settled); } catch (_) { return false; } })(); HR3.gilBefore = before;
  const pay = Math.min(before ? 20 : 40, Math.max(0, Math.floor(bbPurse113())));
  return playStoryScene69({ id: 'hr3-gil-' + dayCount, actor: g, title: 'Gil · the other half of the chest', gesture: 'talk', line: '“So you’re the steward now. You have his walk. Not his name, thank God.”', choices: [
    { id: 'name', text: '“What do you mean, not his name?”', run: () => playStoryScene69({ id: 'hr3-gil2-' + dayCount, actor: g, title: 'Gil · the other half of the chest', gesture: 'talk',
        line: '“He came off that boat as Don Álvaro de Lerma, the man in the friar’s book. Don Álvaro died of fever on the road to the port. Your father was Mateo Arnal, a muleteer’s son, and he and I took two of the king’s wagons. ' + (before ? 'He paid me my half in the end, coin by coin, and my silence came with it. A silence is not left in a will.”' : 'He owed me half a chest when he died. Dead men don’t pay.”'), choices: [
          { id: 'pay', text: before ? (pay ? '“Then I will buy it again.” (' + pay + ' coins)' : '“I will buy it again when I have coin.”') : pay ? '“Here. His debt is mine.” (' + pay + ' coins)' : '“I will pay it. I have nothing yet.”', run: () => { if (pay && bbPay113(pay)) { HR3.gil = 'paid'; } else HR3.gil = 'promised'; try { addFriend(g, 8); } catch (_) {} storyResponse69(g, before ? (pay ? '“Cheaper than his. You learn fast.”' : '“A promise from an Arnal. He kept his, slowly.”') : pay ? '“Half a chest is more than that. But it’s a start, and you started it. That buys my mouth for a while.”' : '“A promise from an Arnal. I have had one of those before.”'); hr3Hit('gilPay'); } },
          { id: 'keep', text: '“Tell no one, and I will see you right.”', run: () => { HR3.gil = 'promised'; try { s118Promise('hr3-gil', { owner: s118Cid(g) || 'Gil', kind: 'debt1193', day: dayCount, text: 'See Gil right for the half of the chest.', keepLine: 'You saw Gil right.', brokeLine: 'You never saw Gil right.', weight: 6 }); } catch (_) {} storyResponse69(g, '“See me right before winter, steward. Charters burn faster than logs.”'); hr3Hit('gilPromise'); } },
          { id: 'no', text: before ? '“He paid you. You will get nothing more from us.”' : '“My father is dead. So is his debt.”', run: () => { HR3.gil = 'refused'; try { addFriend(g, -12); } catch (_) {} storyResponse69(g, before ? '“Then I am a free man with a story. Ships carry letters.”' : '“Debts don’t die. They change hands. Like charters.”'); hr3Hit('gilRefuse'); } }] }) },
    { id: 'later', text: '“Not now, Gil.”', run: () => storyResponse69(g, '“Not now. Your father liked not now too.”') }] });
}
HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a) || !hr3Heir() || HR3.gil) return a; try { if (ST114.gil && ST114.gil.sold) return a; } catch (_) {} const e = tgtEnt; if (!e || !e.v || e.v.name !== 'Gil' || e.dead || FAM.gen < 2) return a;
    a.splice(Math.min(1, a.length), 0, { n: 'Ask about my father', ic: '', fn: () => hr3GilScene(e), story105: 1 }); } catch (_) {} return a; }, { id: 'live3/hr3gil', owner: 'claudeA', order: 98991 });
{ const _b = tk3Bark; tk3Bark = function (e) { try { if (hr3Heir() && e.v && e.v.name === 'Gil' && HR3.gil && Math.random() < .5) { hr3Hit('gilBark');
        return { line: HR3.gil === 'refused' ? live3Pick(['Debts change hands, steward.', 'There is a ship in next month. Ships carry letters.'], 'gilR') : HR3.gil === 'paid' ? live3Pick(HR3.gilBefore ? ['Your father paid slow. You pay quick.', 'I sleep better since you paid. Odd, that.'] : ['Your father never paid me a coin. You are a strange sort of Arnal.', 'I sleep better since you paid. Odd, that.'], 'gilP') : live3Pick(['Before winter, steward. You said.', 'I am counting, you know. I always count.'], 'gilQ') }; } } catch (_) {} return _b.apply(this, arguments); }; }
/* the years panel comes first: panels opened while it is up (the Crown is in power, and the like) wait until it closes */
{ const old = panel70; panel70 = function (title) { try { if (HR3.hold && !/ years later$/.test(String(title))) { (HR3.queue ||= []).push([...arguments]); hr3Hit('queued'); return; } } catch (_) {} return old.apply(this, arguments); }; }
/* ---------- begin in the heir's time (Jessie, 28 Nov: a menu option to skip to the heir's era; skipping makes it the Dark Path, with
   the Castilians the dominant culture across the island; the player chooses what happened to the Keilan, the law in the quarters,
   and who the heir is). A third story start on the title menu. First the Dark Path begins as usual; then the founder's years are
   set off screen from the answers: the forest deal (a Keilan house traded for their lives, the family gone to the woods to found
   Olvunsa) or the Keilan kept in the vale under the steward's law; the quarters' law; a wife and a child. The founder dies of the
   coast fever, and the Dark Path's own handover runs: eighteen years, the captives' fates, the ships, the burials. A last panel says
   what the years made of the people the founder knew. */
const HR3_START = { q: [
  { id: 'keilan', title: 'What happened to the Keilan?', opts: [['deal', 'The forest deal', 'He took a house and traded it for their lives. That family went deep into the woods and built Olvunsa. Nobody follows them.'], ['stayed', 'They stayed, under his law', 'The Keilan kept to the vale, written below the settlers in the friar’s book.']] },
  { id: 'law', title: 'What law did he keep in the quarters?', opts: [['open', 'Tongues allowed, a little pay', 'The held could save their price and buy a carta of freedom. Their children took up island Castilian.'], ['closed', 'Tongues banned, no pay', 'No way out but running. In the quarters a creole became the children’s first tongue.']] },
  { id: 'heir', title: 'Who is the heir?', opts: [['df', 'His daughter, born to a settler wife', 'Teresa Lugo came on the second ship.'], ['sf', 'His son, born to a settler wife', 'Teresa Lugo came on the second ship.'], ['dk', 'His daughter, of two hearths', 'Her mother is Keilan, and married him by her own choice.'], ['sk', 'His son, of two hearths', 'His mother is Keilan, and married him by her own choice.']] }] };
function hr3StartPanel() {
  const ans = {}; let i = 0; const box = document.createElement('div'); box.id = 'hr3start'; box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.72);overflow:auto';
  const draw = () => { const Q = HR3_START.q[i]; box.innerHTML = '<div class="panel" style="max-width:540px"><h2>The heir’s time</h2><p class="small">The Dark Path, eighteen years on. Don Álvaro de Lerma took the island and the Castilians hold it. He is dead of the coast fever, and his child is 18. ' + (i + 1) + ' of ' + HR3_START.q.length + '</p><h3>' + htmlText67(Q.title) + '</h3><div id="hr3opts"></div><button class="btn" id="hr3back">Back</button></div>';
    const o = box.querySelector('#hr3opts'); for (const [k, label, sub] of Q.opts) { const b = document.createElement('button'); b.className = 'btn pri'; b.dataset.k = k; b.innerHTML = htmlText67(label) + '<small>' + htmlText67(sub) + '</small>'; b.onclick = e => { e.stopPropagation(); ans[Q.id] = k; i++; if (i < HR3_START.q.length) draw(); else { box.remove(); HR3.start = ans; try { localStorage.setItem('hr3start', JSON.stringify(ans)); } catch (_) {} startCampaign70('darkPath'); } }; o.appendChild(b); }
    box.querySelector('#hr3back').onclick = e => { e.stopPropagation(); if (i > 0) { i--; draw(); } else box.remove(); }; };
  draw(); document.body.appendChild(box);
}
setInterval(() => { try { if (running && !(typeof DEMO94 !== 'undefined' && DEMO94.on)) return; /* adopted from [PLAYFIX v119.4 DF-1] sol: the live menu world runs behind the title, so 'running' alone hid the button */ const dp = document.getElementById('newDarkPath112'); if (!dp || document.getElementById('newHeir1193')) return; const b = dp.cloneNode(true); b.id = 'newHeir1193'; b.classList.remove('pri');
    const sp = b.querySelector('span'); const label = 'The Heir’s Time<small>The Dark Path · eighteen years on</small>'; if (sp) sp.innerHTML = label; else b.innerHTML = label;
    b.dataset.desc94 = 'Begin as Don Álvaro’s child at 18, on the island he took. Choose what happened to the Keilan, the law he kept in the quarters, and who you are.';
    b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); hr3StartPanel(); }, true); dp.after(b); hr3Hit('menu'); } catch (_) {} }, 1000);
function hr3StagedStart() {
  const A = HR3.start; if (!A) return false; HR3.start = null; HR3.heirStart = A; try { localStorage.removeItem('hr3start'); } catch (_) {}
  try { if (CINE84.on) cine84Stop('heir1193'); const c = document.getElementById('darkClose108'); if (c) c.click(); if (CINE69.scene) endStoryScene69(false); if (inMenu) closePanel(); } catch (_) {}
  /* eighteen years of the Dark Path: the founder's own goals were met long ago (the vale is Castilian; Santa María de Lerma stands) */
  try { const L = CAMP70.dark && CAMP70.dark.list; if (L) { L.cast1187 = Object.assign({}, L.cast1187, { built: 3 }); L.break1187 = Object.assign({}, L.break1187, { out: 3, looted: 3, groves: 3 }); L.hearths = 3; L.castilian = 3; L.hold = Math.max(L.hold || 0, 30); } } catch (_) {}
  /* Gil was paid off in the founder's years: his deadline must not fall due eighteen years later */
  try { if (typeof ST114 !== 'undefined' && ST114.gil && !ST114.gil.sold && !ST114.gil.settled) { ST114.gil.settled = 'coin'; ST114.gil.warned = true; } if (typeof ST114 !== 'undefined' && ST114.q) ST114.q['q.gil.share'] = { stage: 'done', at: dayCount, path: ['paid-in-the-founder-years'], outcome: 'coin' }; } catch (_) {}
  try { P118.law = A.law === 'closed' ? { tongue: 'banned', faith: 'forced', pay: 'none' } : { tongue: 'allowed', faith: 'free', pay: 'low' }; } catch (_) {}
  let wife = null; const two = A.heir === 'dk' || A.heir === 'sk';
  if (A.keilan === 'deal') try { const hi = 2; const h = VALE63.structures[hi], fam = structureResidents70(h).filter(o => o.v.native63 && !o.dead); const keeper = fam.find(o => (o.v.age ?? 30) >= 18) || fam[0]; if (keeper) p118Deal(keeper, hi); } catch (err) { live3Err('hr3Deal', err); }
  try { if (two) { wife = villagers().find(e => e.v && e.v.native63 && !e.dead && e.v.sex === 'f' && (e.v.age ?? 30) >= 18 && (e.v.age ?? 30) <= 40 && !ts3Olv(e) && !(P118.deal && (P118.deal.family || []).includes(e.v.name))); }
    if (!wife) { wife = spawnMob('villager', P.x + 1, P.y, P.z); initVillager(wife, { name: 'Teresa Lugo', age: 26, sex: 'f', mood: 70 }); }
    FAM.partner = wife.v.name; wife.v.spouse = FAM.me; wife.v.hr3wife = 1;
    const before = myKids().length; birth(); const k = myKids()[before] || myKids()[0]; const sex = (A.heir === 'df' || A.heir === 'dk') ? 'f' : 'm';
    /* the birth table's names are the old generic list (it gave a daughter "Ulric"): a child baptised in a Castilian villa gets a Castilian name, of the right sex */
    if (k) { const used = new Set(villagers().map(e => e.v && e.v.name)), L = sex === 'f' ? ['Catalina', 'Leonor', 'Beatriz', 'Inés', 'Juana', 'Elvira', 'Isabel', 'Mencía', 'Constanza', 'Aldonza'] : ['Diego', 'Rodrigo', 'Alonso', 'Gonzalo', 'Martín', 'Fernando', 'Pedro', 'Sancho', 'Lope', 'Íñigo'];
      const nm = L.filter(n => !used.has(n))[Math.floor(Math.random() * 8) % Math.max(1, L.filter(n => !used.has(n)).length)] || L[0]; try { k.v.name = nm + ' de Lerma'; } catch (_) {} } /* the father's surname: ships land in the eighteen years with plain Juanas and Mencías */
    if (k) { k.v.sex = sex; try { if (k.v.dna) { const o = k.v.dna; if (o.sex !== sex && typeof randomDNA === 'function') { /* a flipped sex kept the boy's bald head and beard: draw a new body of the right sex and keep the parents' skin */
          const n = randomDNA(sex); for (const key of ['skin', 'skinRGB', 'islandBorn115', 'eye', 'freckles']) if (o[key] !== undefined) n[key] = o[key]; n.uid = o.uid; k.v.dna = n; }
        k.v.dna.sex = sex; k.v.dna._v = (o._v || 0) + 1; } } catch (_) {} if (two) { k.v.parents66 = (k.v.parents66 || []).concat([{ id: familyId66x(wife), name: wife.v.name }]); k.v.hr3TwoHearths = 1; } }
    try { if (CINE84.on) cine84Stop('heir1193'); if (CINE69.scene) endStoryScene69(false); if (inMenu) closePanel(); } catch (_) {}
    HR3.fever = 1; hr3Hit('stagedStart');
    /* the founder dies of the coast fever: the Dark Path's own death and handover */
    setTimeout(() => { try { try { if (CINE84.on) cine84Stop('heir1193'); if (CINE69.scene) endStoryScene69(false); hideScreen(); inMenu = false; paused = false; setHud(true); } catch (_) {} damagePlayer(999, 'fever'); let n = 0; const click = () => { try { const b = [...document.querySelectorAll('#screen button')].find(b => /^Play as/.test(b.textContent)); if (b) { b.click(); return; } } catch (_) {} if (n++ < 40) setTimeout(click, 500); }; setTimeout(click, 600); } catch (err) { live3Err('hr3Fever', err); } }, 300);
    return true; } catch (err) { live3Err('hr3Start', err); return false; }
}
HH.on('combatTick:after', function () { try { if (!HR3.start) { try { const s = localStorage.getItem('hr3start'); if (s && running && campaignOn70() && dayCount <= 1 && !HR3.started) HR3.start = JSON.parse(s); } catch (_) {} }
    if (HR3.start && running && campaignOn70() && !HR3.started && villagers().some(e => e.v && e.v.name === 'Willa Reed')) { HR3.started = 1; setTimeout(hr3StagedStart, 800); } } catch (_) {} }, { id: 'live3/hr3start', owner: 'claudeA', order: 99003 });
/* after the Dark Path's own years card: what the years made of the people the founder knew */
/* eighteen years of Castilian, all at once: the daily learning never ran over the skipped years, so a menu start found every mainland
   adult still bozal. Those who came in the first ships have long been ladino; the last ship's people are still learning. */
function hr3CatchUp() { try { if ((P118.hr3s || {}).caught) return; if (!villagers().some(e => e.v && !e.dead && hr3Main(e))) return; (P118.hr3s || (P118.hr3s = {})).caught = dayCount; const law = (P118 && P118.law) || {}; let n = 0;
  for (const e of villagers()) { if (!e.v || e.dead || !hr3Main(e) || (e.v.age ?? 30) < 14 || hr3Born(e)) continue; const t = tongueOf72(e); if (!t) continue; const yrs = Math.random() * 18, olv = ts3Olv(e);
    const rate = (olv ? .15 : .45) * (law.tongue === 'banned' ? 1.6 : 1); t.castilian = Math.min(96, (t.castilian || 0) + rate * yrs * 120); storeTongue72(e, t); HR3.ledger[uid68(e)] = hr3Word(e); n++; }
  hr3Hit('catchUp:' + n); hr3Generation(); } catch (err) { live3Err('hr3CatchUp', err); } }
/* the generation the eighteen years made: the skip buried the old and landed ships but bore no children, so the heir walked an island
   with no one younger than themselves. Couples who were together get the children they would have had (at most fourteen in all),
   named by the parents and the law, of the parents' looks, in their parents' house. */
function hr3Generation() { try { if ((P118.hr3s || {}).gen1193) return; P118.hr3s.gen1193 = dayCount; const seen = new Set(), pairs = [];
  /* nobody had married in the eighteen years either: unmarried adults pair up, most within their own people, some across (whose children are Keistila) */
  try { const free = villagers().filter(e => e.v && !e.dead && !e.v.spouse && e.v.name !== FAM.me && (e.v.age ?? 30) >= 24 && (e.v.age ?? 30) <= 58 && !/^(Fray|Gil\b)/.test(e.v.name) && !e.v.captive && !e.v.tw3 && !(FAM.partner && e.v.name === FAM.partner));
    const band = e => { try { return idn118Of(e).born; } catch (_) { return e.v.native63 ? 'keilan' : 'kastila'; } }, W = free.filter(e => sexOf(e) === 'f'), Mn = free.filter(e => sexOf(e) === 'm'); let wed = 0;
    for (const w of W) { if (wed >= 6) break; const same = Mn.filter(m => !m.v.spouse && band(m) === band(w) && Math.abs((m.v.age ?? 30) - (w.v.age ?? 30)) < 14), any = Mn.filter(m => !m.v.spouse && Math.abs((m.v.age ?? 30) - (w.v.age ?? 30)) < 14);
      const m = (same.length && Math.random() < .75) ? pick(same) : any.length ? pick(any) : null; if (!m) continue; w.v.spouse = m.v.name; m.v.spouse = w.v.name; m.v.home = w.v.home || m.v.home; wed++; try { remember68(w, 'hr3-wed', 'Married ' + m.v.name + ' in the years after the house was taken.', 0); } catch (_) {} }
    if (wed) p118Log('Eighteen years: ' + wed + ' marriages were written in the friar’s book.'); hr3Hit('wed:' + wed); } catch (err) { live3Err('hr3Wed', err); }
  for (const a of villagers()) { if (!a.v || a.dead || !a.v.spouse || a.v.name === FAM.me) continue; const b = villagers().find(o => o.v && !o.dead && o.v.name === a.v.spouse); if (!b) continue; const k = [a.v.name, b.v.name].sort().join('|'); if (seen.has(k)) continue; seen.add(k);
    const f = sexOf(a) === 'f' ? a : sexOf(b) === 'f' ? b : null, m = f === a ? b : a; if (!f || (f.v.age ?? 30) < 22 || (f.v.age ?? 30) > 62) continue; pairs.push([f, m]); }
  let made = 0; const forced = ((P118 && P118.law) || {}).faith === 'forced' || (typeof dark108On === 'function' && dark108On());
  for (const [f, m] of pairs) { const span = Math.min(17, (f.v.age ?? 30) - 19), n = Math.min(3, Math.floor(Math.random() * 3.2)); for (let i = 0; i < n && made < 14; i++) {
      const age = Math.max(1, Math.round(Math.random() * span)), sex = Math.random() < .5 ? 'f' : 'm', settler = !f.v.native63 || !m.v.native63;
      const nm = (settler || forced) ? hr3BabyName(sex) : (pick(NAMES.filter(x => !villagers().some(o => o.v.name === x) && (sex === 'f') === FEM.has(x))) || null); if (!nm) continue;
      const e = spawnMob('villager', f.x + (Math.random() - .5) * 2, f.y, f.z + (Math.random() - .5) * 2); initVillager(e, { name: nm, age, edu: age >= 7 ? 1 : 0, home: f.v.home, parent: f.v.name });
      e.v.sex = sex; e.v.home = f.v.home; e.v.parents66 = [{ id: uid68(f), name: f.v.name }, { id: uid68(m), name: m.v.name }]; try { e.v.dna = inheritDNA(f.v.dna || randomDNA('f'), m.v.dna || randomDNA('m'), sex); } catch (_) {}
      if (f.v.native63 && m.v.native63) e.v.native63 = true; made++; } }
  if (made) p118Log('Eighteen years: ' + made + ' children were born on the island who never saw the ships come in.'); hr3Hit('generation:' + made); } catch (err) { live3Err('hr3Gen', err); } }
HH.on('darkPath:heir', function (ev) { try { hr3CatchUp(); for (const ms of [3000, 9000, 20000]) setTimeout(() => { try { hr3CatchUp(); } catch (_) {} }, ms); try { const h = gameHour(); if (h < 6.5 || h > 17) { tod = sleepTod65((7.2 - 6) / 24); } } catch (_) {} /* the heir's first morning, not the hour the father died */ let tries = 0; const show = () => { if (inMenu && tries++ < 40) { setTimeout(show, 1000); return; } try { const L = hr3Story({ buried: (town.graves || []).filter(g => !g.founder112).map(g => g.n) }, ev && ev.founder || '');
      const A = HR3.heirStart; if (A) L.unshift(A.law === 'closed' ? 'In the quarters the drums are played low, at night. The children speak the creole first and Castilian when the watch is near.' : 'In the quarters some have bought their cartas. Their children answer in island Castilian.');
      if (!L.length) return; panel70('What the years made', L.map(x => '<p>' + htmlText67(x) + '</p>').join(''), [['hr3madeOk', 'Go on', () => closePanel()]]); hr3Hit('made'); } catch (err) { live3Err('hr3Made', err); } }; setTimeout(show, 3200); } catch (_) {} }, { id: 'live3/hr3made', owner: 'claudeA', order: 99004 });

/* ---- the heir's own road (Dark Path, eighteen years on) ----
   The founder's card ("Make it Castilian", "Have an heir") belonged to the father. The heir is first sent to see what the years made:
   the Castilian villa, the forest village the father's peace or war left, the Keistila hamlet the poor are walking to, and Gil, who
   knows the father's real name. Only then does the inherited card take over. */
const HR3W = { seen: null };
function hr3Seen() { P118.hr3seen = P118.hr3seen || {}; return P118.hr3seen; }
function hr3Way(x, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz), k = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
  return d < 12 ? 'here' : Math.round(d * 3.281) + ' feet ' + k; } /* feet, as the compass shows them */
function hr3HeirGoal() {
  if (!mix118On() || !CAMP70.dark || !(CAMP70.dark.skips1187 || []).length) return null; const S = hr3Seen(), T = P118.towns1193 || [], cas = T.find(V => V.key === 'kastila'), kei = T.find(V => V.key === 'keistila'), F = P118.forest;
  if (cas && !S.cas) return { title: 'Ride to Santa María de Lerma', step: 'The villa your father chartered has a square, a chapel and a rollo of justice now. It lies ' + hr3Way(cas.x, cas.z) + '.', at: [cas.x, cas.y, cas.z, 'Santa María de Lerma'] };
  if (F && F.x != null && !S.olv) return { title: 'Go down to ' + (F.name || 'Olvunsa'), step: 'The Keilan who were left live in the wet woods, ' + hr3Way(F.x, F.z) + '. See what eighteen years made of them.', at: [F.x, F.y, F.z, F.name || 'Olvunsa'] };
  if (kei && !S.kei) return { title: 'Find Tavikeila', step: 'Mixed families keep a hamlet of their own, ' + hr3Way(kei.x, kei.z) + '. The forest’s young walk there for work.', at: [kei.x, kei.y, kei.z, 'Tavikeila'] };
  const gil = villagers().find(e => !e.dead && /^Gil\b/.test(e.v.name)); if (gil && !(typeof ST114 !== 'undefined' && ST114.gil && ST114.gil.sold) && !HR3.gil) return { title: 'Ask Gil about your father', step: 'Gil was there when the house was taken. He knows the name your father arrived with.', at: [gil.x, gil.y, gil.z, gil.v.name], person: gil };
  return null;
}
try { darkNext108 = (old => function () { try { const g = hr3HeirGoal(); if (g) return g; } catch (err) { live3Err('hr3Goal', err); } return old.apply(this, arguments); })(darkNext108); } catch (e) { live3Err('hr3GoalHook', e); }
try { darkTarget108 = (old => function () { try { const g = dark108On() && hr3HeirGoal(); if (g && g.at) { const [x, y, z, name] = g.at; return { x, y: (y != null ? y : surfaceY(x, z)) + 1, z, title: name, person: g.person ? uid68(g.person) : 0 }; } } catch (err) { live3Err('hr3Target', err); } return old.apply(this, arguments); })(darkTarget108); } catch (e) { live3Err('hr3TargetHook', e); }
HH.on('tick:after', function () {
  try { if (!mix118On() || !CAMP70.dark) return; HR3W.t = (HR3W.t || 0) + 1; if (HR3W.t % 30) return; const S = hr3Seen(), T = P118.towns1193 || [], F = P118.forest, near = (x, z, r) => Math.hypot(x - P.x, z - P.z) < r;
    const mark = (k, line) => { if (S[k]) return; S[k] = dayCount; toast('hr3seen', line, 6000); };
    for (const V of T) if (near(V.x, V.z, 22)) mark(V.key === 'kastila' ? 'cas' : V.key === 'keistila' ? 'kei' : V.key, ({ kastila: 'Santa María de Lerma · Castilian spoken in the square, Keilan only under the breath.', keistila: 'Tavikeila · Castilian in church, in name and in law; Keilan in the pots on the shelf and the patterns in the lace.', bg9barrio: 'The Rosary quarter · freed shipmates, a cofradía and a drum behind the cross.', bg9salinas: 'The salt pans · the sea mother’s stone and the boats of free men.', bg9quarters: 'The mill quarters · the people Don Gonzalo holds, and the songs they sing low.', bg9palenque: 'The palenque · nobody here was ever counted.' })[V.key] || V.name); /* 119.9: each settlement its own line (the Bigbaka places were getting Tavikeila's) */
    if (F && F.x != null && near(F.x, F.z, 20)) mark('olv', (F.name || 'Olvunsa') + ' · ' + ((F.people || []).length) + ' people, and the smoke of fewer fires than houses.');
  } catch (err) { live3Err('hr3Seen', err); }
}, { id: 'live3/hr3seen', owner: 'claudeA', order: 30411 });

/* ---- what a baby is called ----
   Town births drew from one list (Mara, Tobin, Ulric...), the English rendering used for Keilan names, so settlers' children in a
   Castilian colony were called Garrick and Wystan. A child with a settler parent gets a Castilian name; under forced baptism, so does
   every child the friar reaches (the island name, if any, is kept inside the hearth, as esen). Keilan parents under free faith keep
   the island list. */
const HR3_CAS_F = ['Catalina', 'Leonor', 'Beatriz', 'Inés', 'Juana', 'Elvira', 'Isabel', 'Mencía', 'Constanza', 'Aldonza', 'Teresa', 'María', 'Ana', 'Francisca', 'Lucía', 'Marina'], HR3_CAS_M = ['Diego', 'Rodrigo', 'Alonso', 'Gonzalo', 'Martín', 'Fernando', 'Pedro', 'Sancho', 'Lope', 'Íñigo', 'Juan', 'Andrés', 'Hernán', 'Bartolomé', 'Cristóbal', 'Blas'];
function hr3BabyName(sex) { const used = new Set(villagers().map(e => e.v && e.v.name)), L = (sex === 'f' ? HR3_CAS_F : HR3_CAS_M).filter(n => !used.has(n)); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
try { townBirths64 = (old => function () { const before = new Set(villagers()); const r = old.apply(this, arguments); try {
      for (const e of villagers()) { if (before.has(e) || !e.v || (e.v.age ?? 1) > .5) continue; const par = villagers().find(o => o.v && o.v.name === e.v.parent); if (!par) continue;
        const settler = !par.v.native63 && !hr3Main(par), forced = ((P118 && P118.law) || {}).faith === 'forced' || (typeof dark108On === 'function' && dark108On());
        if (!settler && !forced) continue; const nm = hr3BabyName(sexOf(e)); if (!nm) continue; const old = e.v.name; e.v.name = nm; if (!settler) e.v.esen1193 = old;
        hr3Hit('babyName'); try { p118Log(settler ? old + ' is written ' + nm + ' in the friar’s book.' : 'The friar baptised ' + par.v.name.split(' ')[0] + '’s child ' + nm + '. Inside the hearth the child is ' + old + '.'); } catch (_) {} } } catch (err) { live3Err('hr3Baby', err); } return r; })(townBirths64); } catch (e) { live3Err('hr3BabyHook', e); }
/* sexOf guesses from the name when none is stored (FEM, else "ends in a or e"): Isabel, Leonor, Inés, Beatriz and most mainland women's
   names (Hilen, Apel, Sibon) came out as men. The Castilian and mainland women's names are added to the list. */
try { for (const n of HR3_CAS_F) FEM.add(n); for (const g of Object.values(NAMES118 || {})) for (const n of Object.keys((g && g.f) || {})) FEM.add(n); } catch (e) { live3Err('hr3Fem', e); }

/* ---------- part 9 · the heir's island: the dominant towns, and the poverty that empties the woods (TW3) ----------
   Jessie (28 Nov): in the heir's time there are other settlements of the dominant groups, the Castilians and the Keistila, far from
   the forest village; Olvunsa is so poor that its people are pushed into Keistila society to survive.
   Research behind it: after the conquest the Guanches went from a people to a class. Their descendants turned up as day labourers and
   servants, and historians describe the change as "from ethnic identity to class identity" (Baucells Mesa 2014, on the Pleito de los
   naturales). Land went by grant (repartimiento) to settlers; the few natives left on their own ground were the poorest.
   - Santa María de Lerma: a Castilian town on the far side of the island, named for the dead founder's borrowed name. Whitewashed
     plaster houses on stone corners under red tile, a chapel with a bell tower, a cobbled square. Castilian only.
   - Tavikeila ("of two hearths", what islanders call the Keistila): a hamlet between the town and the cane, where the children of both
     hearths live. Castilian house plans on a basalt course, daubed island earth, island thatch; a cross and a kaisola lamp on the same
     door. They speak Tolvaana, are written mestizo, and work for wages.
   - Olvunsa is poor: bark bread, laurel honey traded away for salt, no land grant. Each day a young person may go down to Tavikeila for
     wages and a name the friar can write; once there they are Keistila, and their children will be. On the kept-mark road (First
     Light) Olvunsa trades, so fewer go. */
const TW3 = { hits: {}, day: -1 };
function tw3Hit(k) { TW3.hits[k] = (TW3.hits[k] || 0) + 1; }
const TW3_CAS = [['Rodrigo Alcaraz', 'm', 44], ['Leonor Alcaraz', 'f', 39], ['Hernán Ortiz', 'm', 31], ['Catalina Ortiz', 'f', 28], ['Gonzalo Pineda', 'm', 52], ['Beatriz Pineda', 'f', 23], ['Andrés Mena', 'm', 36]];
const TW3_KEI = [['Ana Vale', 'f', 26], ['Tomé Fen', 'm', 29], ['María Clay', 'f', 19], ['Juan Moss', 'm', 34], ['Isabel Wren', 'f', 31]];
const TW3_BUILT = new Set(['stone_brick', 'plaster', 'planks', 'wfloor', 'brick', 'shingle', 'window', 'cpath', 'thatch', 'log_wall', 'fence'].map(k => BID[k]).filter(v => v != null));
function tw3Built(x, z, r) { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (dx * dx + dz * dz > r * r) continue; const X = x + dx, Z = z + dz; if (X < 1 || Z < 1 || X >= SX - 1 || Z >= SZ - 1) continue; const t = topOpq[X + Z * SX]; for (let y = t - 2; y <= t; y++) if (TW3_BUILT.has(world[IDX(X, y, Z)])) return true; } return false; }
function tw3Site(kind, loose) {
  const hall = town.hall ? [town.hall.cx, town.hall.cz] : [SX / 2, SZ / 2], F = P118.forest; let best = null;
  const avoid = []; try { for (const l of lots) avoid.push([l.x + l.W / 2, l.z + l.D / 2, 30]); for (const h of CAMP70.homes || []) if (h.door) avoid.push([h.door.x, h.door.z, 30]); } catch (_) {}
  for (const V of [P118.forest, P118.quarters, ...(P118.towns1193 || [])]) if (V) avoid.push([V.x, V.z, 70]);
  for (let x = 30; x < SX - 30; x += 6) for (let z = 30; z < SZ - 30; z += 6) {
    const g = p118Ground(x, z); if (g <= SEA + 2) continue; if (avoid.some(([ax, az, r]) => Math.hypot(ax - x, az - z) < r)) continue; if (tcKeepOut112(x, z, 50)) continue; /* not by a time cave */
    const flat = p118Flat(x, z, 18); if (flat > 1.4) continue; if (!loose && tw3Built(x, z, 24)) continue; /* never on top of someone's walls */ const dh = Math.hypot(x - hall[0], z - hall[1]), df = F ? Math.hypot(x - F.x, z - F.z) : 200;
    if (df < 110) continue; /* far from the forest village */ if (kind === 'kastila' && dh < 70) continue; if (kind === 'keistila' && (dh < 45 || dh > 120)) continue;
    let trees = 0; for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - x, t.z - z) < 18) trees++;
    const sc = df * .4 - flat * 20 - trees * 1.5 + (kind === 'kastila' ? dh * .3 : -Math.abs(dh - 75) * .8);
    if (!best || sc > best.sc) best = { x, z, g, sc }; }
  return best;
}
function tw3Put(h) { return (x, y, z, b) => { if (!inB(x, y, z)) return; setBlock(x, y, z, b); h.blocks.push([x, y, z, b]); }; }
function tw3Prop(id, x, y, z, rot) { try { const t = PROP_TYPES[id]; if (t && canPlaceProp(t, x, y, z, rot || 0) === null) return addProp(id, x, y, z, rot || 0, {}); } catch (_) {} return null; }
/* a Castilian house: plaster on stone corners, windows, a pitched red tile roof; or a Keistila house: basalt course, daubed earth, thatch */
/* old field walls and rubble in a new yard are taken down for the stone (as settlers did); nothing of a hearth's is touched */
function tw3Yard(xa, xb, za, zb, g) { const rub = new Set([BID.cobble, BID.stone_brick, BID.mossy, BID.mossy_cobble].filter(v => v != null)); let n = 0;
  for (let x = xa; x <= xb; x++) for (let z = za; z <= zb; z++) for (let y = g + 1; y <= g + 8; y++) { if (!inB(x, y, z)) continue; if (rub.has(world[IDX(x, y, z)])) { setBlock(x, y, z, AIR); n++; } } if (n) tw3Hit('yard:' + n); }
function tw3House(cx, cz, g, kind, name) {
  const W = 7, D = 6, x0 = cx - 3, z0 = cz - 3, h = { x: x0, z: z0, W, D, y: g, name, kind, blocks: [], beds: [] }, put = tw3Put(h); const cas = kind === 'kastila';
  p118Clear(cx, cz, 5.5); p118Pad(cx, cz, 5.2, g); tw3Yard(x0 - 3, x0 + W + 3, z0 - 5, z0 + D + 9, g);
  for (let x = x0; x < x0 + W; x++) for (let z = z0; z < z0 + D; z++) { const edge = x === x0 || x === x0 + W - 1 || z === z0 || z === z0 + D - 1, corner = (x === x0 || x === x0 + W - 1) && (z === z0 || z === z0 + D - 1);
    put(x, g, z, cas ? BID.wfloor : BID.cpath); if (!edge) continue; const door = z === z0 + D - 1 && x === cx, win = !door && !corner && (x === cx - 2 || x === cx + 2 || z === cz) ;
    for (let y = g + 1; y <= g + 3; y++) { if (door && y <= g + 2) continue; if (win && y === g + 2) { put(x, y, z, cas ? BID.window : BID.dirt); continue; }
      put(x, y, z, cas ? (corner || y === g + 1 ? BID.stone_brick : BID.plaster) : (y === g + 1 ? BID.stone : BID.dirt)); } }
  /* a flat ceiling layer only: the drawn roof is what you see, and the blocks stay under it so the camera and rain meet the house where it is drawn */
  for (let x = x0; x < x0 + W; x++) for (let z = z0; z < z0 + D; z++) put(x, g + 4, z, cas || kind === 'ingles' || kind === 'frances' ? BID.planks : BID.thatch); /* planks under a drawn roof: grass tufts grew on the hidden thatch blocks and poked through the English roofs */
  tw3Prop('door', cx, g + 1, z0 + D - 1, 0); const b1 = tw3Prop('bed', x0 + 1, g + 1, z0 + 1, 0), b2 = tw3Prop('bed', x0 + W - 2, g + 1, z0 + 1, 0); tw3Prop(cas ? 'hearth' : 'hearth', cx, g + 1, z0 + 2, 0);
  h.beds = [b1, b2].filter(Boolean).map(p => p.id); if (!cas) { tw3Prop('jars81', x0 + 1, g + 1, z0 + D - 2, 0); }
  try { worldVer++; ovDirty = true; town.anaVer = -1; } catch (_) {} return h;
}
function tw3Chapel(cx, cz, g) {
  const h = { x: cx - 3, z: cz - 5, W: 7, D: 10, y: g, name: 'the chapel of Santa María', blocks: [] }, put = tw3Put(h); p118Clear(cx, cz, 7); p118Pad(cx, cz, 6.5, g);
  for (let x = cx - 3; x <= cx + 3; x++) for (let z = cz - 5; z <= cz + 4; z++) { const edge = x === cx - 3 || x === cx + 3 || z === cz - 5 || z === cz + 4; put(x, g, z, BID.cobble); if (!edge) continue; const door = z === cz + 4 && Math.abs(x - cx) < 1;
    for (let y = g + 1; y <= g + 4; y++) { if (door && y <= g + 3) continue; put(x, y, z, (x === cx - 3 || x === cx + 3) && (z === cz - 5 || z === cz + 4) ? BID.stone_brick : BID.plaster); } }
  for (let k = 0; k <= 4; k++) for (let z = cz - 6; z <= cz + 5; z++) for (const x of [cx - 4 + k, cx + 4 - k]) put(x, g + 5 + k, z, BID.shingle);
  for (let y = g + 1; y <= g + 12; y++) for (let x = cx + 2; x <= cx + 4; x++) for (let z = cz - 7; z <= cz - 5; z++) { const hole = y >= g + 9 && y <= g + 10 && x === cx + 3; if (!hole) put(x, y, z, BID.stone_brick); } /* the bell tower */
  put(cx + 3, g + 13, cz - 6, BID.slate); put(cx + 3, g + 14, cz - 6, BID.slate);
  try { worldVer++; ovDirty = true; } catch (_) {} return h;
}
function tw3Spawn(V, list, kind) {
  for (const [name, sex, age] of list) { if (villagers().some(e => e.v && e.v.name === name)) continue; const e = spawnMob('villager', V.x + (Math.random() - .5) * 8, V.y + 1, V.z + (Math.random() - .5) * 8); initVillager(e, { name, sex, age, mood: 55 }); e.v.sex = sex;
    try { e.v.dna = randomDNA(sex); if (kind === 'keistila') { e.v.dna.islandBorn115 = true; e.v.dna.skinRGB = [.5 + Math.random() * .1, .34 + Math.random() * .06, .23 + Math.random() * .05]; } } catch (_) {}
    e.v.idn118 = { lean: kind === 'kastila' ? 85 : (Math.random() * 30 - 15), born: kind === 'kastila' ? 'kastila' : 'keistila', crown: kind === 'kastila' ? 'settlers' : 'mestizo', day: dayCount };
    try { const t = tongueOf72(e) || {}; if (kind === 'keistila') { t.first = 'tolvaana'; t.keilan = 35; t.castilian = 85; t.shore = 70; } else { t.first = 'castilian'; t.castilian = 100; t.keilan = 0; } storeTongue72(e, t); } catch (_) {}
    e.v.tw3 = V.key; V.people.push(uid68(e)); }
  tw3Home(V);
}
function tw3Home(V) { const beds = V.houses.flatMap(h => h.beds || []); if (!beds.length) return; let i = 0; for (const id of V.people) { const e = villagers().find(o => uid68(o) === id); if (!e || e.dead) continue; const b = beds[i % beds.length]; i++; if (e.v.home !== b) { e.v.home = b; e.v.gk = null; e.v.path = null; } } }
function tw3Found(kind) {
  const s = tw3Site(kind) || tw3Site(kind, true); if (!s) { tw3Hit('nosite:' + kind); return null; }
  const V = { key: kind, x: s.x, z: s.z, y: s.g, name: kind === 'kastila' ? 'Santa María de Lerma' : 'Tavikeila', founded: dayCount, people: [], houses: [] };
  (P118.towns1193 ||= []).push(V);
  const n = kind === 'kastila' ? 5 : 3, R = kind === 'kastila' ? 14 : 11;
  if (kind === 'kastila') { p118Clear(s.x, s.z, 9); tw3Yard(s.x - 11, s.x + 11, s.z - 9, s.z + 13, s.g); }
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4, x = Math.round(s.x + Math.cos(a) * R), z = Math.round(s.z + Math.sin(a) * R), g = Math.max(SEA + 2, Math.round((p118Ground(x, z) + s.g) / 2)); const hh = tw3House(x, z, g, kind, (kind === 'kastila' ? (i === 0 ? 'The townhouse' : 'Cottage ' + i) : 'Hearth ' + (i + 1)) + ' at ' + V.name); hh.style1193 = kind === 'kastila' ? (i === 0 ? 'town' : 'cottage') : 'hearth'; V.houses.push(hh); }
  if (kind === 'kastila') { V.chapel = tw3Chapel(s.x, s.z, s.g); } else { V.fire = p118Fire(s.x, s.z, s.g); }
  tw3Spawn(V, kind === 'kastila' ? TW3_CAS : TW3_KEI, kind);
  p118Log(kind === 'kastila' ? 'Santa María de Lerma, a Castilian town with a chapel and a bell, stands on the far side of the island.' : 'Tavikeila, the hamlet of two hearths, lies between the town and the cane. The Keistila live there and work for wages.');
  tw3Hit('found:' + kind); return V;
}
function tw3Setup() { if (!hr3Heir() || TW3.setup) return; TW3.setup = 1; try { const have = k => (P118.towns1193 || []).some(V => V.key === k); if (!have('kastila')) tw3Found('kastila'); if (!have('keistila')) tw3Found('keistila');
    const C = (P118.towns1193 || []).find(V => V.key === 'kastila'); if (C && !C.fuerte) tw3FuerteFound(C); } catch (err) { live3Err('tw3Setup', err); } }
/* the grant holder's casa fuerte, on the edge of the villa where it can see the road (added to old saves too) */
function tw3FuerteFound(V) { let best = null;
  for (let a = 0; a < 16; a++) for (const R of [25, 30]) { const x = Math.round(V.x + Math.cos(a / 16 * 6.283) * R), z = Math.round(V.z + Math.sin(a / 16 * 6.283) * R); const g = p118Ground(x, z); if (g <= SEA + 2) continue;
    if ([...V.houses, V.chapel].filter(Boolean).some(q => Math.hypot(q.x + q.W / 2 - x, q.z + q.D / 2 - z) < 13)) continue; const fl = p118Flat(x, z, 8); if (fl > 2) continue; const sc = -fl * 10 - Math.abs(g - V.y) * 2 + (tw3Built(x, z, 8) ? -40 : 0); if (!best || sc > best.sc) best = { x, z, g, sc }; }
  if (!best) { tw3Hit('nofuerte'); return null; } const g = Math.round((best.g + V.y) / 2), W = 9, D = 8, x0 = best.x - 4, z0 = best.z - 4, h = { x: x0, z: z0, W, D, y: g, name: 'The casa fuerte at ' + V.name, kind: 'kastila', blocks: [], beds: [], style1193: 'fuerte' }, put = tw3Put(h);
  p118Clear(best.x, best.z, 7); p118Pad(best.x, best.z, 6.6, g); tw3Yard(x0 - 3, x0 + W + 3, z0 - 4, z0 + D + 6, g);
  for (let x = x0; x < x0 + W; x++) for (let z = z0; z < z0 + D; z++) { put(x, g, z, BID.cobble); const edge = x === x0 || x === x0 + W - 1 || z === z0 || z === z0 + D - 1; if (!edge) continue; const door = z === z0 + D - 1 && Math.abs(x - best.x) <= 1;
    for (let y = g + 1; y <= g + 6; y++) { if (door && y <= g + 2) continue; put(x, y, z, BID.stone_brick); } }
  for (let x = x0; x < x0 + W; x++) for (let z = z0; z < z0 + D; z++) put(x, g + 7, z, BID.stone_brick);
  for (let x = x0 + W - 3; x < x0 + W; x++) for (let z = z0; z < z0 + 3; z++) for (let y = g + 8; y <= g + 10; y++) put(x, y, z, BID.stone_brick);
  tw3Prop('door', best.x, g + 1, z0 + D - 1, 0); const b1 = tw3Prop('bed', x0 + 1, g + 1, z0 + 1, 0); tw3Prop('hearth', x0 + 4, g + 1, z0 + 1, 0); h.beds = [b1].filter(Boolean).map(p => p.id);
  V.fuerte = h; V.houses.push(h);
  /* the grant holder moves in: the eldest Castilian man of the villa (or the eldest of anyone) */
  try { const ppl = villagers().filter(e => e.v && !e.dead && e.v.tw3 === V.key).sort((a, b) => (b.v.age ?? 30) - (a.v.age ?? 30)); const g0 = ppl.find(e => sexOf(e) === 'm') || ppl[0]; if (g0 && h.beds[0]) { g0.v.home = h.beds[0]; g0.v.tw3grant = 1; } } catch (_) {} try { worldVer++; ovDirty = true; } catch (_) {} p118Log('At ' + V.name + ' the grant holder has raised a casa fuerte: squared stone, the arms over the gate, a tower to see the road.'); tw3Hit('fuerte'); return h; }
/* Olvunsa's poverty, and who goes down to Tavikeila */
function tw3Daily() {
  if (!hr3Heir() || TW3.day === dayCount) return; TW3.day = dayCount; const F = P118.forest, K = (P118.towns1193 || []).find(V => V.key === 'keistila'); if (!F || !K) return;
  const trade = typeof pc3Kept === 'function' && pc3Kept(); const odds = trade ? .03 : .09;
  if (Math.random() > odds) return; const young = F.people.map(id => villagers().find(o => uid68(o) === id)).filter(e => e && !e.dead && (e.v.age ?? 30) >= 16 && (e.v.age ?? 30) <= 35);
  if (young.length <= 1) return; const e = young[(Math.random() * young.length) | 0], id = uid68(e);
  F.people = F.people.filter(x => x !== id); K.people.push(id); e.v.tw3 = 'keistila'; e.v.tw3left = dayCount;
  try { const I = idn118Of(e); if (I) { I.lean = Math.max(I.lean, -30); I.born = 'keistila'; I.crown = 'mestizo'; } } catch (_) {}
  try { remember68(e, 'tw3-left', 'Went down from Olvunsa to Tavikeila for wages and a name the friar can write.', 0); } catch (_) {}
  tw3Home(K); try { p118Home(F); } catch (_) {}
  p118Log(e.v.name + ' left Olvunsa for Tavikeila: wages in barley, and the friar writes them mestizo now.'); try { crier('Another one came down from the woods to work the cane at Tavikeila.'); } catch (_) {} tw3Hit('left');
}
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { tw3Setup(); tw3Daily(); } catch (err) { live3Err('tw3Daily', err); } return r; }; }
HH.on('combatTick:after', function () { try { if (!TW3.setup && hr3Heir() && running && !inMenu) tw3Setup(); } catch (_) {} }, { id: 'live3/tw3setup', owner: 'claudeA', order: 99005 });
/* voices: the poor woods, the hamlet of two hearths, the Castilian town */
const TW3_OLV = ['Bark bread again. The laurel honey went for salt.', 'My brother went down to Tavikeila. He sends barley and does not come up.', 'No paper gives us this ground. Only the bargain, and the dead who made it.', 'The cane pays in barley and a new name. The woods pay in nothing.'];
const TW3_TAV = ['They pay in barley and a name the friar can write. I took both.', 'Up there my grandmother speaks Keilan. Down here I answer her in Tolvaana.', 'A cross and a kaisola on the same door. The friar sees one, my mother sees the other.', 'Two hearths. Neither of them asks me to choose until the friar does.'];
const TW3_CAS_L = ['The bell rings for Mass at Santa María. Here, at least, things are done properly.', 'Tavikeila sends us cane cutters. Good workers, when the friar keeps an eye on them.', 'Olvunsa? Savages in the laurel. The governor lets them be, for now.'];
/* only the grant holder (who sleeps in the casa fuerte) speaks of the grant */
const TW3_GRANT = ['My grant runs from the ravine to the cane. The Crown’s seal is on it.', 'The arms over my gate were cut in Burgos. The stone is from here.', 'From the tower I see the road, the cane and the smoke of Tavikeila. That is the grant.', 'Your father and I signed the same paper. His hand was steadier than mine, for a man who never learned his letters young.'];
function tw3Grantee(e) { try { if (e.v.tw3grant) return true; const V = (P118.towns1193 || []).find(q => q.key === 'kastila'); return !!(V && V.fuerte && (V.fuerte.beds || []).includes(e.v.home)); } catch (_) { return false; } }
{ const _b = tk3Bark; tk3Bark = function (e) { try { if (hr3Heir() && Math.random() < .55) { const s = tk3Situation(); if (!(s.carryBody || s.blade || s.blood)) {
        if (e.v.tw3 === 'keistila') { tw3Hit('tavBark'); return { line: live3Pick(TW3_TAV, 'tav') }; }
        if (e.v.tw3 === 'kastila') { tw3Hit('casBark'); return { line: tw3Grantee(e) && Math.random() < .6 ? live3Pick(TW3_GRANT, 'grant') : live3Pick(TW3_CAS_L, 'castown') }; }
        if (P118.forest && P118.forest.people.includes(uid68(e)) && !(typeof pc3Kept === 'function' && pc3Kept()) && Math.random() < .5) { tw3Hit('olvBark'); return { line: live3Pick(TW3_OLV, 'olvpoor') }; } } } } catch (err) { live3Err('tw3Bark', err); } return _b.apply(this, arguments); }; }
window.TOWNS_1193 = { TW3, found: tw3Found, daily: tw3Daily, setup: tw3Setup };
/* ---------- the towns, drawn (Jessie's photos of Castilian homes, 28 Nov, and her notes on the three kinds of Castilian house) ----------
   Blocks keep collision and rooms; what you see is drawn, like the island houses, so nothing is blocky. Santa María de Lerma has
   - peasant cottages (casas campesinas, most of the town): single storey, about 4 m by 7 m, rammed earth or adobe under an ochre or
     off-white lime plaster (or uncut fieldstone), a low stone plinth, a pitched roof of curved terracotta barrel tiles (teja árabe) with
     no chimney (the smoke finds the gaps), one planked door on iron straps, tiny window slits with solid shutters, a wattle corral
     lean-to at the back;
   - a townhouse (casa urbana) on the square: a rubble-stone ground floor, a jettied upper floor of half-timbering (entramado) with
     ochre adobe panels, posts and diagonal braces, beam ends under the jetty, small shuttered windows, wide eaves on rafter ends and a
     conical chimney pot, like the photos from Calatañazor;
   - the chapel: whitewashed nave, tile roof, a stone bell tower with the bell in its arch and a cross.
   Tavikeila's hearths keep the Castilian plan on a basalt course with daubed island earth and island thatch, a cross on the gable and
   the kaisola lamp by the door. */
function tw3Mesh() {
  const V = [], push = (p, n, c, e) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], e || 0);
  const nrm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(x => x / l); };
  const quad = (a, b, c, d, col, e) => { const n = nrm(a, b, c); for (const p of [a, b, c, a, c, d]) push(p, n, col, e); };
  const jit = (col, s, k) => { const h = Math.sin(s * 12.9898 + 78.233) * 43758.5453, f = 1 + ((h - Math.floor(h)) - .5) * (k || .12); return col.map(x => Math.min(1, x * f)); };
  /* a box between two points with a square-ish section (w across, t deep): posts, beams, braces, tiles, planks */
  const beam = (a, b, w, t, col, e) => { const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...ax) || 1, d = ax.map(x => x / L); let up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let s1 = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]; const l1 = Math.hypot(...s1) || 1; s1 = s1.map(x => x / l1 * w / 2); let s2 = [d[1] * s1[2] - d[2] * s1[1], d[2] * s1[0] - d[0] * s1[2], d[0] * s1[1] - d[1] * s1[0]]; const l2 = Math.hypot(...s2) || 1; s2 = s2.map(x => x / l2 * (t || w) / 2);
    const P = (p, i, j) => [p[0] + s1[0] * i + s2[0] * j, p[1] + s1[1] * i + s2[1] * j, p[2] + s1[2] * i + s2[2] * j];
    const A = [P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1)], B = [P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), P(b, -1, 1)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(A[i], A[j], B[j], B[i], col, e); } quad(A[3], A[2], A[1], A[0], col, e); quad(B[0], B[1], B[2], B[3], col, e); };
  const box = (x0, y0, z0, x1, y1, z1, col, e) => { const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    quad(c[1], c[0], c[3], c[2], col, e); quad(c[4], c[5], c[6], c[7], col, e); quad(c[0], c[4], c[7], c[3], col, e); quad(c[5], c[1], c[2], c[6], col, e); quad(c[3], c[7], c[6], c[2], col, e); quad(c[0], c[1], c[5], c[4], col, e); };
  /* rounded stones (the round houses' lump82), never boxes: one stone, a stone fitted to a box's extents, a rubble face along a line, and a lathe for pots and querns */
  const rnd = (i, sd) => { const q = Math.sin(i * 12.9898 + sd * 78.233) * 43758.5453; return q - Math.floor(q); };
  const stone = (x, y, z, rx, ry, rz, col, seed, yaw, flat) => { const sd = (seed || 0) % 997; if (typeof lump82 !== 'function') return box(x - rx, y - ry, z - rz, x + rx, y + ry, z + rz, col);
    lump82(hsInto82(V), { x, y, z, rx, ry, rz, yaw: yaw || 0, seg: 7, ring: 4, rough: .22, sq: .72, flat: flat || 0, seed: sd, col: stoneCol82(col, sd, .5) }); };
  const sbox = (x0, y0, z0, x1, y1, z1, col, seed) => stone((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) * .58, Math.abs(y1 - y0) * .6, Math.abs(z1 - z0) * .58, col, seed ?? Math.abs(Math.round(x0 * 131 + z0 * 71 + y0 * 37)));
  /* a rubble face or a dry-stone wall between (ax,az) and (bx,bz) from y0 to y1: courses of stones of varied size, staggered, each set across th of depth */
  const rubble = (ax, az, bx, bz, y0, y1, col, seed, th, skip) => { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, yaw = Math.atan2(-uz, ux); let y = y0, k = 0;
    while (y < y1 - .05) { const top = y1 - y, hc = Math.min(top, .2 + rnd(k, seed) * .12); let u = -rnd(k + 50, seed) * .2, j = 0;
      while (u < L) { const w = .26 + rnd(k * 31 + j, seed) * .26, m = Math.max(0, u) + Math.min(w, L - Math.max(0, u)) / 2, x = ax + ux * m, z = az + uz * m, ww = Math.min(w, L - Math.max(0, u));
        if (ww > .06 && !(skip && skip(x, z, y))) stone(x, y + hc / 2, z, ww * .56, hc * .58, th * (.85 + rnd(j + k * 7, seed + 3) * .3), M_col(col, k * 13 + j, seed), seed + k * 17 + j, yaw + (rnd(j, seed + k) - .5) * .25, 0);
        u += w; j++; } y += hc; k++; } };
  const M_col = (col, i, sd) => jit(col, i + sd * 3, .32);
  const lathe = (cx, y, cz, prof, col, seg) => { const S = seg || 14, n = prof.length, R = [];
    for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], tr = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tr, ty) || 1; R.push([ty / l, -tr / l]); }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < S; k++) { const t0 = k / S * 6.2832, t1 = (k + 1) / S * 6.2832, P = (j, t) => [cx + Math.cos(t) * prof[j][0], y + prof[j][1], cz + Math.sin(t) * prof[j][0]], N = (j, t) => [Math.cos(t) * R[j][0], R[j][1], Math.sin(t) * R[j][0]];
      for (const [j, t] of [[i, t0], [i + 1, t0], [i + 1, t1], [i, t0], [i + 1, t1], [i, t1]]) push(P(j, t), N(j, t), col); } };
  return { V, quad, beam, box, jit, push, stone, sbox, rubble, lathe };
}
const TW3_TILE = [.66, .33, .2], TW3_TILE2 = [.58, .28, .17], TW3_WOOD = [.36, .25, .16], TW3_DARKWOOD = [.24, .17, .11], TW3_IRON = [.16, .15, .14];
/* a pitched roof along x between xa and xb, eaves at z0 and z1 at height y0, ridge at yr: two tile slopes, barrel courses, ridge tiles, underside */

/* the gable triangles closing each end */
function tw3Gable(M, x, z0, z1, y0, yr, col, outward) { const zm = (z0 + z1) / 2; if (outward > 0) M.quad([x, y0, z0], [x, y0, z1], [x, yr, zm], [x, yr, zm], col); else M.quad([x, y0, z1], [x, y0, z0], [x, yr, zm], [x, yr, zm], col); }
function tw3Shutter(M, x, y, z, nz, w, h) { /* a small window: dark opening, solid plank shutters on iron straps */ const d = nz * .04;
  M.box(x - w / 2, y, z - .02 + d, x + w / 2, y + h, z + .02 + d, [.08, .07, .06]); M.box(x - w / 2 - .06, y - .05, z + d * 2 - .03, x + w / 2 + .06, y, z + d * 2 + .03, TW3_WOOD);
  M.box(x - w / 2 - .02, y, z + d * 3 - .03, x - .01, y + h, z + d * 3 + .03, M.jit(TW3_WOOD, x * 7 + y, .2)); }
function tw3DoorMesh(M, x, y, z, nz, w, h) { const d = nz * .06; M.box(x - w / 2, y, z - .04 + d, x + w / 2, y + h, z + .04 + d, M.jit(TW3_WOOD, x + z, .15));
  for (let i = 0; i < 4; i++) M.box(x - w / 2 + .05 + i * (w - .1) / 4, y + .02, z + d * 1.6 - .01, x - w / 2 + .07 + i * (w - .1) / 4, y + h - .02, z + d * 1.6 + .01, TW3_DARKWOOD);
  for (const yy of [y + .35, y + h - .4]) M.box(x - w / 2 + .04, yy, z + d * 1.8 - .015, x + w * .2, yy + .07, z + d * 1.8 + .015, TW3_IRON); }
/* ---- details from the research (Castilian popular architecture; Calatañazor; the Páramo de León "arquitectura del barro") ----
   Walls of tapial (rammed earth) rise from a "puntido", a footing of river cobbles set in lime or mud; the tapial shows its lifts
   (horizontal seams about every 0.8 m) and the putlog holes (mechinales) left by the formwork, under a lime plaster that flakes.
   Roofs are teja árabe on boarding or woven branches: concave "canal" tiles in rows with convex "cobija" tiles over the joints, the
   eave doubled out over the wall; the poorest have bundled straw instead (tile beside thatch was a sign of better living). Posts of a
   timber frame stand on truncated stone cones (basas troncocónicas). Upper floors are entramado of sabina (juniper) with adobe infill.
   Chimneys in the pine country of Soria are tall cones (chimeneas pinariegas). Lanes and squares are paved with river cobbles. A
   villa with its own justice raised a stone rollo in the square; a fountain with a trough served the street. Doors are planked on iron
   straps, sometimes with a small wicket (postigo); a stone bench (poyo) sits beside many doors; windows are small, shuttered, and on
   the street floor of a better house barred with an iron reja. */
function tw3Cobbles(M, cx, cz, r, y, seed, n) { for (let i = 0; i < (n || 90); i++) { const a = (i * 137.5) * Math.PI / 180, d = Math.sqrt(i / (n || 90)) * r, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, w = .14 + ((i * 7) % 5) / 40; M.stone(x, y + .02, z, w * 1.05, .06, w * .85, M.jit([.55, .52, .47], seed + i, .3), seed + i, a, .3); } }
function tw3Tapial(M, x0, x1, z0, z1, ya, yb, nx, nz, col, seed) { /* lifts and putlog holes on one wall face (nx,nz is the outward normal) */
  const L = nx ? (z1 - z0) : (x1 - x0), at = (u, y, o) => nx ? [nx > 0 ? x1 + o : x0 - o, y, z0 + u] : [x0 + u, y, nz > 0 ? z1 + o : z0 - o];
  for (let y = ya + .8; y < yb - .1; y += .8) { const a = at(0, y, .005), b = at(L, y, .005); M.beam(a, b, .04, .02, M.jit(col, seed + y, .1).map(v => v * .82)); }
  for (let y = ya + .8, k = 0; y < yb - .1; y += .8, k++) for (let u = .5 + (k % 2) * .4; u < L - .3; u += 1.1) { const c = at(u, y + .06, .01); M.box(c[0] - .05, c[1] - .05, c[2] - .05, c[0] + .05, c[1] + .05, c[2] + .05, [.12, .1, .08]); } }
function tw3Puntido(M, x0, x1, z0, z1, y, seed) { for (let i = 0; i < 80; i++) { const side = i % 4, u = ((i * 47) % 100) / 100, w = .12 + ((i * 11) % 6) / 50, c = M.jit([.6, .57, .52], seed + i, .3);
    const yy = y + ((i * 13) % 3) * .09; if (side === 0) M.sbox(x0 + u * (x1 - x0) - w, yy, z1 - .02, x0 + u * (x1 - x0) + w, yy + .12, z1 + .07, c); else if (side === 1) M.sbox(x0 - .07, yy, z0 + u * (z1 - z0) - w, x0 + .02, yy + .12, z0 + u * (z1 - z0) + w, c); else if (side === 2) M.sbox(x1 - .02, yy, z0 + u * (z1 - z0) - w, x1 + .07, yy + .12, z0 + u * (z1 - z0) + w, c); else M.sbox(x0 + u * (x1 - x0) - w, yy, z0 - .07, x0 + u * (x1 - x0) + w, yy + .12, z0 + .02, c); } }
/* teja árabe laid properly: canal rows low, cobija rows high over the joints, a doubled eave, ridge tiles, a few tiles slipped */
function tw3Teja(M, xa, xb, z0, z1, y0, yr, seed) {
  const zm = (z0 + z1) / 2; M.quad([xa, y0, z1], [xb, y0, z1], [xb, yr, zm], [xa, yr, zm], [.48, .26, .17]); M.quad([xb, y0, z0], [xa, y0, z0], [xa, yr, zm], [xb, yr, zm], [.48, .26, .17]);
  M.quad([xa, yr - .1, zm], [xb, yr - .1, zm], [xb, y0 - .1, z1], [xa, y0 - .1, z1], TW3_DARKWOOD); M.quad([xb, yr - .1, zm], [xa, yr - .1, zm], [xa, y0 - .1, z0], [xb, y0 - .1, z0], TW3_DARKWOOD);
  for (let x = xa + .1, i = 0; x < xb - .05; x += .17, i++) { const cob = i % 2 === 1, c = M.jit(cob ? TW3_TILE : TW3_TILE2, seed + i * 3, .22), lift = cob ? .07 : .02, w = cob ? .15 : .19;
    for (const zE of [z1 + .12, z0 - .12]) { const slip = ((i * 31 + seed + (zE > zm ? 7 : 0)) % 23 === 0) ? .12 : 0; M.beam([x, yr + lift, zm], [x, y0 + lift - slip, zE + (zE > zm ? slip : -slip)], w, .06, c); }
    if (cob) for (const [zE, s] of [[z1 + .12, 1], [z0 - .12, -1]]) M.beam([x, y0 + .02, zE], [x, y0 - .03, zE + s * .1], .13, .1, M.jit(TW3_TILE2, seed + i, .2)); /* the doubled eave course */ }
  for (let x = xa, i = 0; x < xb; x += .36, i++) M.beam([x, yr + .12, zm], [Math.min(xb, x + .38), yr + .12, zm], .24, .15, M.jit(TW3_TILE2, seed + 40 + i, .2));
}
function tw3Straw(M, xa, xb, z0, z1, y0, yr, seed) { /* bundled straw: thick, shaggy, bound at the ridge */
  const zm = (z0 + z1) / 2, st = [.62, .54, .36]; M.quad([xa, y0, z1], [xb, y0, z1], [xb, yr, zm], [xa, yr, zm], st); M.quad([xb, y0, z0], [xa, y0, z0], [xa, yr, zm], [xb, yr, zm], st);
  M.quad([xa, yr - .12, zm], [xb, yr - .12, zm], [xb, y0 - .12, z1], [xa, y0 - .12, z1], [.22, .18, .12]); M.quad([xb, yr - .12, zm], [xa, yr - .12, zm], [xa, y0 - .12, z0], [xb, y0 - .12, z0], [.22, .18, .12]);
  for (let x = xa, i = 0; x < xb; x += .22, i++) for (const zE of [z1 + .1, z0 - .1]) M.beam([x, yr + .06, zm], [x + ((i * 7) % 3 - 1) * .05, y0 - .05, zE], .2, .1, M.jit(st, seed + i * 2 + (zE > zm ? 1 : 0), .28));
  M.beam([xa - .1, yr + .1, zm], [xb + .1, yr + .1, zm], .4, .3, M.jit([.5, .44, .3], seed, .2)); for (let x = xa + .3; x < xb; x += .9) M.beam([x, yr + .28, zm - .22], [x, yr + .28, zm + .22], .05, .05, [.3, .24, .16]); }
function tw3Poyo(M, x, y, z, nz, len) { M.box(x - len / 2, y, z + nz * .02, x + len / 2, y + .42, z + nz * .45, [.6, .57, .52]); M.box(x - len / 2 - .05, y + .42, z + nz * .0, x + len / 2 + .05, y + .5, z + nz * .5, [.66, .63, .57]); }
function tw3Props(M, x, y, z, nz, seed) { /* life at the door: a cántaro, firewood, a cart wheel, garlic and peppers drying, a mule ring */
  M.beam([x, y, z + nz * .35], [x, y + .5, z + nz * .35], .26, .26, M.jit([.7, .45, .3], seed, .15)); M.beam([x, y + .5, z + nz * .35], [x, y + .62, z + nz * .35], .12, .12, [.62, .4, .26]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) M.beam([x + 1.2 + i * .14 + r * .07, y + .07 + r * .13, z + nz * .15], [x + 1.2 + i * .14 + r * .07, y + .07 + r * .13, z + nz * .75], .12, .12, M.jit([.5, .38, .25], seed + r * 5 + i, .2));
  const wx = x - 1.1; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, b = (k + 1) / 10 * 6.283; M.beam([wx + Math.cos(a) * .5, y + .5 + Math.sin(a) * .5, z + nz * .1], [wx + Math.cos(b) * .5, y + .5 + Math.sin(b) * .5, z + nz * .1], .08, .07, TW3_WOOD); } for (let k = 0; k < 5; k++) { const a = k / 5 * 3.1416; M.beam([wx - Math.cos(a) * .5, y + .5 - Math.sin(a) * .5, z + nz * .1], [wx + Math.cos(a) * .5, y + .5 + Math.sin(a) * .5, z + nz * .1], .04, .04, TW3_WOOD); }
  for (let i = 0; i < 6; i++) { const yy = y + 2.0 - i * .13; M.box(x + .4 - .06, yy, z + nz * .05 - .06, x + .4 + .06, yy + .1, z + nz * .05 + .06, i % 2 ? [.9, .86, .76] : [.72, .14, .1]); }
  M.box(x + .85, y + 1.3, z + nz * .02 - .02, x + .95, y + 1.4, z + nz * .02 + .04, TW3_IRON); }
function tw3CottageMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 31 + h.z * 17) % 97 + 97) % 97, wallH = 2.5, t = .4, poor = h.poor != null ? h.poor : s % 4 === 1;
  const kinds = [[.76, .6, .42], [.8, .77, .69], [.58, .52, .45], [.72, .55, .37]], wall = kinds[s % 4], stone = s % 4 === 2, cx = (x0 + x1) / 2, front = z1;
  M.box(x0 - .06, g - .02, z0 - .06, x1 + .06, g + .34, z1 + .06, [.5, .47, .42]); tw3Puntido(M, x0, x1, z0, z1, g, s); /* the cobble footing */
  M.box(x0, g + .32, z0, x1, g + wallH, z0 + t, M.jit(wall, s)); M.box(x0, g + .32, z0, x0 + t, g + wallH, z1, M.jit(wall, s + 1)); M.box(x1 - t, g + .32, z0, x1, g + wallH, z1, M.jit(wall, s + 2));
  M.box(x0, g + .32, front - t, cx - .55, g + wallH, front, M.jit(wall, s + 3)); M.box(cx + .55, g + .32, front - t, x1, g + wallH, front, M.jit(wall, s + 4)); M.box(cx - .55, g + 2.05, front - t, cx + .55, g + wallH, front, M.jit(wall, s + 5));
  if (!stone) { tw3Tapial(M, x0, x1, z0, z1, g + .32, g + wallH, 0, 1, wall, s); tw3Tapial(M, x0, x1, z0, z1, g + .32, g + wallH, -1, 0, wall, s + 1); tw3Tapial(M, x0, x1, z0, z1, g + .32, g + wallH, 1, 0, wall, s + 2); tw3Tapial(M, x0, x1, z0, z1, g + .32, g + wallH, 0, -1, wall, s + 3);
    for (let i = 0; i < 16; i++) { const u = ((i * 41) % 100) / 100, v = ((i * 23) % 100) / 100, w = .25 + v * .5; M.box(x0 + .2 + u * (h.W - 1), g + .5 + v * 1.6, front + .006, x0 + .2 + u * (h.W - 1) + w, g + .5 + v * 1.6 + .1 + u * .25, front + .02, M.jit([.6, .47, .33], i, .2)); } } /* flaked lime showing the earth */
  else for (let i = 0; i < 90; i++) { const side = i % 4, u = ((i * 37) % 100) / 100, v = ((i * 61) % 100) / 100, y = g + .4 + v * (wallH - .5), w = .16 + ((i * 7) % 6) / 30, c = M.jit([.56, .52, .46], i, .28);
    if (side === 0) M.sbox(x0 + .1 + u * (h.W - .5), y, front - .02, x0 + .1 + u * (h.W - .5) + w * 2, y + w, front + .04, c); else if (side === 1) M.sbox(x0 - .04, y, z0 + .1 + u * (h.D - .5), x0 + .02, y + w, z0 + .1 + u * (h.D - .5) + w * 2, c); else if (side === 2) M.sbox(x1 - .02, y, z0 + .1 + u * (h.D - .5), x1 + .04, y + w, z0 + .1 + u * (h.D - .5) + w * 2, c); else M.sbox(x0 + .1 + u * (h.W - .5), y, z0 - .04, x0 + .1 + u * (h.W - .5) + w * 2, y + w, z0 + .02, c); }
  M.box(cx - .62, g + 2.02, front - .02, cx + .62, g + 2.15, front + .07, TW3_DARKWOOD); M.box(cx - .6, g + .3, front, cx + .6, g + .38, front + .35, [.6, .57, .52]); /* lintel, threshold step */
  tw3DoorMesh(M, cx, g + .38, front, 1, 1.0, 1.66); M.box(cx - .25, g + .9, front + .1, cx + .25, g + 1.5, front + .115, TW3_DARKWOOD); /* the postigo */
  tw3Shutter(M, x0 + 1.25, g + 1.5, front, 1, .26, .36); tw3Shutter(M, x1 - 1.25, g + 1.5, front, 1, .26, .36); tw3Shutter(M, x0, g + 1.6, (z0 + z1) / 2, -1, .22, .3);
  tw3Poyo(M, x0 + 1.3, g + .3, front, 1, 1.1); tw3Props(M, x1 - 1.6, g + .3, front, 1, s);
  const yr = g + wallH + 1.25; tw3Gable(M, x0, z0, z1, g + wallH, yr, M.jit(wall, s + 6), -1); tw3Gable(M, x1, z0, z1, g + wallH, yr, M.jit(wall, s + 7), 1);
  if (poor) tw3Straw(M, x0 - .3, x1 + .3, z0 - .45, z1 + .45, g + wallH - .15, yr + .15, s); else { tw3Teja(M, x0 - .3, x1 + .3, z0 - .4, z1 + .4, g + wallH - .1, yr, s);
  }
  /* the corral: a tapial wall capped with tiles, a gate, a lean-to on posts set on stone cones */
  const bz = z0 - 3.2; M.box(x0 - .2, g, bz - .2, x1 + .2, g + 1.5, bz + .2, M.jit(wall, s + 9)); for (const x of [x0 - .2, x1 - .2]) M.box(x, g, bz, x + .4, g + 1.5, z0, M.jit(wall, s + 10));
  for (let x = x0 - .3, i = 0; x < x1 + .3; x += .18, i++) M.beam([x, g + 1.66, bz - .28], [x, g + 1.66, bz + .28], i % 2 ? .15 : .19, .07, M.jit(i % 2 ? TW3_TILE : TW3_TILE2, s + i, .2));
  for (const x of [x0 + .9, x1 - .9]) { M.beam([x, g, bz + 1.2], [x, g + .25, bz + 1.2], .3, .3, [.55, .52, .47]); M.beam([x, g + .25, bz + 1.2], [x, g + 1.9, bz + 1.2], .12, .12, TW3_WOOD); }
  M.quad([x0 + .4, g + 1.9, bz + 1.0], [x1 - .4, g + 1.9, bz + 1.0], [x1 - .4, g + 2.35, z0], [x0 + .4, g + 2.35, z0], poor ? [.58, .5, .34] : TW3_TILE2);
  tw3Cobbles(M, cx, front + 1.6, 1.6, g - .02, s, 40);
  return M.V;
}
function tw3TownMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 13 + h.z * 29) % 97 + 97) % 97, gH = 2.7, uH = 2.4, jet = .5;
  const stone = [.62, .55, .44], ochre = [.8, .6, .37], sab = [.36, .3, .24] /* sabina, grey-brown */, cx = (x0 + x1) / 2;
  M.box(x0, g, z0, x1, g + gH, z1, [.64, .58, .48]); tw3Puntido(M, x0, x1, z0, z1, g, s);
  for (let i = 0; i < 170; i++) { const side = i % 3, u = ((i * 53) % 101) / 101, v = ((i * 29) % 97) / 97, y = g + .3 + v * (gH - .45), w = .26 + ((i * 7) % 10) / 28, hh = .15 + ((i * 11) % 10) / 55, c = M.jit(stone, i, .32);
    if (side === 0) M.sbox(x0 + u * (h.W - w), y, z1 - .01, x0 + u * (h.W - w) + w, y + hh, z1 + .06, c); else if (side === 1) M.sbox(x0 - .06, y, z0 + u * (h.D - w), x0 + .01, y + hh, z0 + u * (h.D - w) + w, c); else M.sbox(x1 - .01, y, z0 + u * (h.D - w), x1 + .06, y + hh, z0 + u * (h.D - w) + w, c); }
  for (const x of [x0, x1 - .45]) for (let y = g; y < g + gH; y += .45) M.box(x - .03, y, z1 - .45, x + .48, y + .4, z1 + .07, M.jit([.7, .65, .56], x + y, .1)); /* cut quoins at the corners */
  /* the portón: a wide gate under a beam, stone jambs, a postigo in one leaf */
  const gx = cx - 1.2; M.box(gx - .8, g, z1 - .02, gx - .62, g + 2.2, z1 + .1, [.7, .65, .56]); M.box(gx + .62, g, z1 - .02, gx + .8, g + 2.2, z1 + .1, [.7, .65, .56]); M.box(gx - .85, g + 2.2, z1 - .02, gx + .85, g + 2.42, z1 + .14, sab);
  tw3DoorMesh(M, gx - .31, g, z1 + .04, 1, .6, 2.18); tw3DoorMesh(M, gx + .31, g, z1 + .04, 1, .6, 2.18); M.box(gx + .12, g + .5, z1 + .16, gx + .5, g + 1.6, z1 + .17, TW3_DARKWOOD);
  /* a street window behind an iron reja, and the poyo */
  const wx = cx + 1.5; M.box(wx - .35, g + 1.1, z1 - .01, wx + .35, g + 1.8, z1 + .03, [.07, .06, .05]); for (let i = 0; i < 5; i++) M.beam([wx - .3 + i * .15, g + 1.08, z1 + .1], [wx - .3 + i * .15, g + 1.82, z1 + .1], .025, .025, TW3_IRON); for (const y of [g + 1.25, g + 1.62]) M.beam([wx - .38, y, z1 + .1], [wx + .38, y, z1 + .1], .025, .025, TW3_IRON);
  tw3Poyo(M, wx, g, z1, 1, 1.3);
  /* posts on stone cones under the jetty corners (soportal posts), the jetty beams and the sill */
  for (const x of [x0 + .2, x1 - .2]) { M.beam([x, g, z1 + jet - .05], [x, g + .3, z1 + jet - .05], .34, .34, [.6, .56, .5]); M.beam([x, g + .3, z1 + jet - .05], [x, g + gH - .05, z1 + jet - .05], .2, .2, sab); M.box(x - .28, g + gH - .2, z1 + jet - .2, x + .28, g + gH - .05, z1 + jet + .1, sab); } /* zapatas on the posts */
  for (let x = x0 + .25; x < x1; x += .6) M.beam([x, g + gH - .1, z1 - .3], [x, g + gH - .1, z1 + jet + .12], .15, .17, sab);
  M.box(x0 - .06, g + gH, z0 - .06, x1 + .06, g + gH + .15, z1 + jet + .06, sab);
  const ya = g + gH + .15, yb = ya + uH, fz = z1 + jet; M.box(x0, ya, z0, x1, yb, fz - .05, M.jit(ochre, s, .1));
  const posts = []; for (let x = x0; x <= x1 + .01; x += h.W / 5) posts.push(x);
  const side = (x, a, b) => { M.beam([x0 - .03, a, z0 + (x - x0) / h.W * (fz - z0)], [x0 - .03, b, z0 + (x - x0) / h.W * (fz - z0)], .13, .11, sab); M.beam([x1 + .03, a, z0 + (x - x0) / h.W * (fz - z0)], [x1 + .03, b, z0 + (x - x0) / h.W * (fz - z0)], .13, .11, sab); };
  for (const x of posts) { M.beam([x, ya, fz], [x, yb, fz], .17, .12, M.jit(sab, x, .15)); side(x, ya, yb); }
  M.beam([x0, ya + uH * .5, fz + .01], [x1, ya + uH * .5, fz + .01], .11, .1, sab); M.beam([x0, yb, fz + .01], [x1, yb, fz + .01], .17, .15, sab);
  for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1]; if (i % 2 === 0) M.beam([a, ya + .05, fz + .02], [b, ya + uH * .5, fz + .02], .09, .09, sab); else M.beam([a, ya + uH * .5, fz + .02], [b, yb - .05, fz + .02], .09, .09, sab);
    if (i === 3) for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { const bx = a + .12 + k * .2, by = ya + .1 + r * .15, d = (r + k) % 2; M.beam([bx, by, fz + .015], [bx + .16, by + (d ? .07 : -.07) + .07, fz + .015], .06, .02, M.jit([.66, .36, .24], r * 4 + k, .2)); } } /* one panel of herringbone brick */
  for (let i = 0; i < 20; i++) { const u = ((i * 43) % 100) / 100, v = ((i * 17) % 100) / 100; M.box(x0 + .2 + u * (h.W - .8), ya + .2 + v * (uH - .5), fz + .006, x0 + .2 + u * (h.W - .8) + .2 + v * .3, ya + .2 + v * (uH - .5) + .08 + u * .14, fz + .02, M.jit([.66, .5, .32], i, .2)); } /* weathered adobe */
  /* the balcony: a little wooden one, from the photos */
  const bxa = posts[1] + .1, bxb = posts[2] - .1; M.box(bxa - .1, ya + .65, fz, bxb + .1, ya + .73, fz + .55, sab); for (let x = bxa; x <= bxb + .01; x += .14) M.beam([x, ya + .73, fz + .5], [x, ya + 1.55, fz + .5], .04, .04, sab); M.beam([bxa - .1, ya + 1.57, fz + .5], [bxb + .1, ya + 1.57, fz + .5], .07, .07, sab);
  M.box((bxa + bxb) / 2 - .32, ya + .73, fz - .01, (bxa + bxb) / 2 + .32, ya + 2.0, fz + .03, [.08, .07, .06]); M.box((bxa + bxb) / 2 - .32, ya + .73, fz + .04, (bxa + bxb) / 2, ya + 2.0, fz + .08, TW3_WOOD);
  tw3Shutter(M, (posts[3] + posts[4]) / 2, ya + uH * .55, fz + .03, 1, .4, .48); tw3Shutter(M, (posts[0] + posts[1]) / 2, ya + uH * .55, fz + .03, 1, .34, .42);
  /* an iron lantern on a bracket at the corner */
  M.beam([x1 + .03, ya - .2, fz - .2], [x1 + .5, ya - .2, fz - .2], .04, .04, TW3_IRON); M.box(x1 + .38, ya - .62, fz - .32, x1 + .62, ya - .22, fz - .08, [1, .82, .5], .8); M.box(x1 + .34, ya - .22, fz - .36, x1 + .66, ya - .16, fz - .04, TW3_IRON);
  /* the roof: carved rafter ends (canecillos) under wide eaves, teja árabe, and a tall conical pinariega chimney */
  const yr = yb + 1.45, ez0 = z0 - .75, ez1 = fz + .75; tw3Gable(M, x0, z0, fz, yb, yr, M.jit(ochre, s + 3, .1), -1); tw3Gable(M, x1, z0, fz, yb, yr, M.jit(ochre, s + 4, .1), 1);
  for (let x = x0 + .15; x < x1; x += .45) { M.beam([x, yb - .04, fz - .2], [x, yb - .2, ez1 - .05], .09, .11, sab); M.box(x - .06, yb - .3, ez1 - .2, x + .06, yb - .16, ez1 - .02, sab); M.beam([x, yb - .04, z0 + .2], [x, yb - .2, ez0 + .05], .09, .11, sab); }
  tw3Teja(M, x0 - .5, x1 + .5, ez0, ez1, yb - .1, yr, s);
  const chx = x1 - 1.2, chz = (z0 + fz) / 2 - .9; M.box(chx - .55, yr - 1.0, chz - .55, chx + .55, yr - .2, chz + .55, [.62, .55, .46]);
  for (let k = 0; k < 9; k++) { const r = .6 - k * .062, y = yr - .2 + k * .2; M.box(chx - r, y, chz - r, chx + r, y + .2, chz + r, M.jit(k % 3 ? [.6, .54, .45] : TW3_TILE2, k + s, .15)); }
  M.beam([chx, yr + 1.6, chz], [chx, yr + 1.85, chz], .14, .14, TW3_TILE2);
  tw3Cobbles(M, cx, fz + 1.8, 2.2, g - .02, s, 70);
  return M.V;
}
/* the square of Santa María: river cobbles, the rollo of justice on its steps, a fountain with its trough */
function tw3PlazaMesh(V) {
  const M = tw3Mesh(), g = V.y + 1, cx = V.x + 7, cz = V.z + 6; tw3Cobbles(M, V.x + 2, V.z + 4, 7.5, g - .03, 11, 260);
  for (let i = 0; i < 3; i++) M.box(cx - 1.2 + i * .3, g - .02 + i * .22, cz - 1.2 + i * .3, cx + 1.2 - i * .3, g + .2 + i * .22, cz + 1.2 - i * .3, M.jit([.66, .62, .55], i, .1));
  M.beam([cx, g + .6, cz], [cx, g + 3.4, cz], .32, .32, [.7, .66, .58]); M.box(cx - .3, g + 3.4, cz - .3, cx + .3, g + 3.62, cz + .3, [.68, .64, .56]);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; M.beam([cx, g + 3.6, cz], [cx + Math.cos(a) * .42, g + 3.75, cz + Math.sin(a) * .42], .1, .1, [.66, .62, .55]); } M.beam([cx, g + 3.62, cz], [cx, g + 4.1, cz], .14, .14, [.7, .66, .58]);
  const fx = V.x - 4, fz = V.z + 7; M.box(fx - 1.4, g, fz - .5, fx + 1.4, g + .6, fz + .5, [.62, .58, .52]); M.box(fx - 1.25, g + .5, fz - .38, fx + 1.25, g + .58, fz + .38, [.3, .42, .46], .05);
  M.box(fx - .3, g, fz - .7, fx + .3, g + 1.5, fz - .4, [.64, .6, .53]); M.beam([fx, g + 1.15, fz - .4], [fx, g + 1.12, fz - .1], .05, .05, TW3_IRON);
  return M.V;
}
/* the chapel, after the small Romanesque churches of Soria: rubble walls with ashlar quoins, a semicircular apse, buttresses,
   carved corbels (canecillos) under the eaves, a portal of stepped archivolts, an arcaded porch (galería porticada) along the south
   wall where the concejo met, and a square stone tower with belfry arches on four sides */
function tw3Arch(M, cx, y, z, r, nz, col, n) { for (let a = 0; a < (n || 10); a++) { const t0 = a / (n || 10) * Math.PI, t1 = (a + 1) / (n || 10) * Math.PI; M.beam([cx - Math.cos(t0) * r, y + Math.sin(t0) * r, z], [cx - Math.cos(t1) * r, y + Math.sin(t1) * r, z], .16, .14, col); } }
function tw3ArchX(M, x, y, cz, r, col, n) { for (let a = 0; a < (n || 10); a++) { const t0 = a / (n || 10) * Math.PI, t1 = (a + 1) / (n || 10) * Math.PI; M.beam([x, y + Math.sin(t0) * r, cz - Math.cos(t0) * r], [x, y + Math.sin(t1) * r, cz - Math.cos(t1) * r], .14, .16, col); } }
function tw3ChapelMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, cx = h.x + 3.5, cz = h.z + 5, x0 = cx - 3.5, x1 = cx + 3.5, z0 = cz - 5, z1 = cz + 5, wall = [.74, .68, .58], stone = [.66, .6, .5], ash = [.76, .7, .6];
  M.box(x0 - .1, g - .02, z0 - .1, x1 + .1, g + .45, z1 + .1, stone); M.box(x0, g + .45, z0, x1, g + 4.6, z1, wall);
  for (let i = 0; i < 220; i++) { const side = i % 3, u = ((i * 53) % 101) / 101, v = ((i * 29) % 97) / 97, y = g + .5 + v * 3.9, w = .22 + ((i * 7) % 9) / 26, hh = .14 + ((i * 11) % 8) / 50, c = M.jit(stone, i, .3);
    if (side === 0) M.box(x0 - .04, y, z0 + u * (z1 - z0 - w), x0 + .01, y + hh, z0 + u * (z1 - z0 - w) + w, c); else if (side === 1) M.box(x1 - .01, y, z0 + u * (z1 - z0 - w), x1 + .04, y + hh, z0 + u * (z1 - z0 - w) + w, c); else M.box(x0 + u * (7 - w), y, z1 - .01, x0 + u * (7 - w) + w, y + hh, z1 + .04, c); } /* rubble coursing */
  for (const x of [x0, x1 - .45]) for (const z of [z0, z1 - .45]) for (let y = g + .45, k = 0; y < g + 4.6; y += .42, k++) M.box(x - .04 - (k % 2) * .08, y, z - .04, x + .49 + (k % 2) * .08, y + .38, z + .49, M.jit(ash, x + z + y, .08)); /* ashlar quoins */
  for (const z of [cz - 2.6, cz + .8]) for (const x of [x0 - .5, x1]) { M.box(x, g, z, x + .5, g + 3.4, z + .6, M.jit(ash, z, .08)); M.quad([x, g + 3.4, z], [x + .5, g + 3.4, z], [x + .5, g + 3.9, z], [x, g + 3.9, z], ash); } /* buttresses */
  /* the portal on the west front: three stepped archivolts on little columns, an iron-strapped door */
  M.box(cx - 1.25, g + .45, z1 - .02, cx + 1.25, g + 3.4, z1 + .32, M.jit(ash, 3, .06)); M.box(cx - .62, g + .45, z1 + .3, cx + .62, g + 2.25, z1 + .34, [.08, .07, .06]);
  for (let k = 0; k < 3; k++) { const r = .62 + k * .22; tw3Arch(M, cx, g + 2.25, z1 + .36 - k * .1, r, 1, M.jit(ash, k, .1)); for (const sx of [-1, 1]) M.beam([cx + sx * r, g + .45, z1 + .36 - k * .1], [cx + sx * r, g + 2.25, z1 + .36 - k * .1], .13, .13, M.jit(ash, k + 5, .1)); }
  tw3DoorMesh(M, cx, g + .45, z1 + .36, 1, 1.2, 1.78); M.box(cx - .4, g + 3.7, z1 - .01, cx + .4, g + 4.2, z1 + .05, [.1, .08, .07]); /* a slit window over the portal */
  for (const z of [cz - 3.4, cz - .2, cz + 2.6]) for (const [x, n] of [[x0 - .02, -1], [x1 + .02, 1]]) { M.box(x - .03, g + 2.7, z, x + .03, g + 3.7, z + .26, [.08, .07, .06]); tw3ArchX(M, x + n * .02, g + 3.7, z + .13, .2, ash, 5); }
  /* the apse at the east end: a half drum with its own half cone of tile and a single slit */
  const ar = 2.5; for (let a = 0; a < 14; a++) { const t0 = a / 14 * Math.PI, t1 = (a + 1) / 14 * Math.PI, p0 = [cx - Math.cos(t0) * ar, z0 - Math.sin(t0) * ar], p1 = [cx - Math.cos(t1) * ar, z0 - Math.sin(t1) * ar];
    M.quad([p0[0], g, p0[1]], [p1[0], g, p1[1]], [p1[0], g + 4, p1[1]], [p0[0], g + 4, p0[1]], M.jit(wall, a, .08)); M.quad([p1[0], g + 4, p1[1]], [p0[0], g + 4, p0[1]], [cx, g + 5.4, z0], [cx, g + 5.4, z0], M.jit(TW3_TILE, a, .15));
    M.beam([p0[0] * 1.0, g + 4, p0[1]], [cx + (p0[0] - cx) * 1.12, g + 3.92, z0 + (p0[1] - z0) * 1.12], .12, .12, ash); }
  M.box(cx - .08, g + 2.2, z0 - ar - .03, cx + .08, g + 3.3, z0 - ar + .05, [.08, .07, .06]);
  const yr = g + 4.6 + 2.0, xm = cx;
  M.quad([x1 + .35, g + 4.5, z0 - .3], [x1 + .35, g + 4.5, z1 + .3], [xm, yr, z1 + .3], [xm, yr, z0 - .3], [.48, .26, .17]); M.quad([x0 - .35, g + 4.5, z1 + .3], [x0 - .35, g + 4.5, z0 - .3], [xm, yr, z0 - .3], [xm, yr, z1 + .3], [.48, .26, .17]);
  for (let z = z0 - .2, i = 0; z < z1 + .3; z += .17, i++) { const cob = i % 2, c = M.jit(cob ? TW3_TILE : TW3_TILE2, i, .2), l = cob ? .07 : .02; M.beam([xm, yr + l, z], [x1 + .37, g + 4.5 + l, z], cob ? .14 : .18, .06, c); M.beam([xm, yr + l, z], [x0 - .37, g + 4.5 + l, z], cob ? .14 : .18, .06, c); }
  M.beam([xm, yr + .12, z0 - .3], [xm, yr + .12, z1 + .3], .22, .15, TW3_TILE2);
  for (let z = z0 + .2; z < z1; z += .55) for (const [x, n] of [[x0, -1], [x1, 1]]) M.box(Math.min(x, x + n * .3), g + 4.3, z, Math.max(x, x + n * .3), g + 4.5, z + .16, ash); /* canecillos */
  M.quad([x0, g + 4.6, z1], [x1, g + 4.6, z1], [xm, yr, z1], [xm, yr, z1], wall); M.quad([x1, g + 4.6, z0], [x0, g + 4.6, z0], [xm, yr, z0], [xm, yr, z0], wall);
  M.beam([xm, yr + .1, z1 + .1], [xm, yr + 1.0, z1 + .1], .12, .12, ash); M.beam([xm - .35, yr + .72, z1 + .1], [xm + .35, yr + .72, z1 + .1], .1, .1, ash);
  /* the porch along the south wall: a low parapet, four round arches on paired columns, a lean-to roof */
  const px = x1 + .05, po = 2.2; M.box(px, g - .02, z0 + 1.2, px + po, g + .1, z1 - 1, stone); M.box(px + po - .35, g, z0 + 1.2, px + po, g + .8, z1 - 1, M.jit(ash, 9, .06));
  const bays = 4, bz = (z1 - 1 - (z0 + 1.2)) / bays; for (let k = 0; k <= bays; k++) { const z = z0 + 1.2 + k * bz; for (const o of [-.08, .08]) M.beam([px + po - .17, g + .8, z + o], [px + po - .17, g + 1.9, z + o], .09, .09, ash); M.box(px + po - .3, g + 1.9, z - .2, px + po - .04, g + 2.05, z + .2, ash); }
  for (let k = 0; k < bays; k++) { const zc = z0 + 1.2 + (k + .5) * bz; tw3ArchX(M, px + po - .17, g + 2.05, zc, bz / 2 - .05, ash, 8); }
  M.box(px + po - .32, g + 2.05 + bz / 2, z0 + 1.15, px + po - .02, g + 2.35 + bz / 2, z1 - .95, ash);
  for (let z = z0 + 1.1, i = 0; z < z1 - .9; z += .17, i++) M.beam([px - .02, g + 4.1, z], [px + po + .3, g + 2.4 + bz / 2, z], i % 2 ? .14 : .18, .06, M.jit(i % 2 ? TW3_TILE : TW3_TILE2, i + 50, .2));
  /* the tower (aligned to its blocks): ashlar on every face, string courses, belfry arches with bells, a low pyramid of tile */
  const tx = cx + 3, tz = cz - 5.5, top = g + 12, tr = 1.52; M.box(tx - tr, g, tz - tr, tx + tr, top, tz + tr, M.jit(stone, 4, .05));
  for (let y = g, k = 0; y < top - 3.2; y += .45, k++) for (let u = -tr + (k % 2) * .35; u < tr - .2; u += .7) { const c = M.jit(ash, k * 9 + u * 10, .12), w = .66; M.box(tx + u, y + .02, tz + tr, tx + u + w, y + .42, tz + tr + .04, c); M.box(tx + u, y + .02, tz - tr - .04, tx + u + w, y + .42, tz - tr, c); M.box(tx - tr - .04, y + .02, tz + u, tx - tr, y + .42, tz + u + w, c); M.box(tx + tr, y + .02, tz + u, tx + tr + .04, y + .42, tz + u + w, c); }
  for (const y of [g + 4.6, top - 3.3, top - .1]) M.box(tx - tr - .12, y, tz - tr - .12, tx + tr + .12, y + .2, tz + tr + .12, ash);
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const fx = tx + nx * (tr + .05), fz = tz + nz * (tr + .05);
    if (nz) { M.box(tx - .5, top - 3.1, fz - .03, tx + .5, top - 1.6, fz + .03, [.07, .06, .05]); tw3Arch(M, tx, top - 1.6, fz + nz * .04, .55, nz, ash, 8); } else { M.box(fx - .03, top - 3.1, tz - .5, fx + .03, top - 1.6, tz + .5, [.07, .06, .05]); tw3ArchX(M, fx + nx * .04, top - 1.6, tz, .55, ash, 8); } }
  M.beam([tx, top - 2.6, tz + tr - .25], [tx, top - 1.9, tz + tr - .25], .5, .45, [.55, .44, .22]); M.beam([tx - .9, top - 1.75, tz], [tx + .9, top - 1.75, tz], .12, .12, TW3_DARKWOOD); /* the bell on its yoke */
  M.quad([tx - tr - .2, top + .1, tz + tr + .2], [tx + tr + .2, top + .1, tz + tr + .2], [tx, top + 1.4, tz], [tx, top + 1.4, tz], TW3_TILE2); M.quad([tx + tr + .2, top + .1, tz - tr - .2], [tx - tr - .2, top + .1, tz - tr - .2], [tx, top + 1.4, tz], [tx, top + 1.4, tz], TW3_TILE2);
  M.quad([tx - tr - .2, top + .1, tz - tr - .2], [tx - tr - .2, top + .1, tz + tr + .2], [tx, top + 1.4, tz], [tx, top + 1.4, tz], TW3_TILE); M.quad([tx + tr + .2, top + .1, tz + tr + .2], [tx + tr + .2, top + .1, tz - tr - .2], [tx, top + 1.4, tz], [tx, top + 1.4, tz], TW3_TILE);
  M.beam([tx, top + 1.4, tz], [tx, top + 2.3, tz], .07, .07, TW3_IRON); M.beam([tx - .28, top + 2.0, tz], [tx + .28, top + 2.0, tz], .06, .06, TW3_IRON);
  return M.V;
}
/* Tavikeila: a Castilian rectangle built the island way. Like the casas terreras and the thatched pajeros of the western islands:
   a footing and lower course of basalt laid in mud, daub above with lime only where it could be afforded, corner posts of pine
   heartwood, a thick straw roof held down against the wind by ropes weighted with stones, a ramada of brushwood for shade, and
   the yard of a household that grinds gofio and keeps goats. A cross on the gable and a kaisola lamp at the door: both faiths. */
function tw3HearthMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = (h.x * 7 + h.z * 3) % 97, daub = [.56, .46, .35], lime = [.84, .82, .76], bas = [.3, .29, .28], tea = [.4, .24, .14], wallH = 2.3, t = .38, cx = (x0 + x1) / 2;
  M.box(x0 - .02, g - .02, z0 - .02, x1 + .02, g + 1.0, z1 + .02, [.17, .16, .15]); M.box(x0, g + 1.0, z0, x1, g + wallH, z1, M.jit(daub, s, .1)); /* the dark of the joints behind the stones */
  { const rb = [.34, .33, .31], e = .1; /* basalt rubble, laid in rough courses, wrapped round the corners */
    M.rubble(x0 - e, z1 + e, x1 + e, z1 + e, g - .04, g + 1.04, rb, s + 1, .15, (x) => Math.abs(x - cx) < .62); M.rubble(x1 + e, z0 - e, x0 - e, z0 - e, g - .04, g + 1.04, rb, s + 2, .15);
    M.rubble(x0 - e, z0 - e, x0 - e, z1 + e, g - .04, g + 1.04, rb, s + 3, .15); M.rubble(x1 + e, z1 + e, x1 + e, z0 - e, g - .04, g + 1.04, rb, s + 4, .15); }
  M.box(x0 + .4, g + 1.05, z1 + .005, cx - .6, g + wallH - .1, z1 + .02, M.jit(lime, s, .06)); M.box(x1 - 1.6, g + 1.2, z1 + .005, x1 - .3, g + 2.0, z1 + .02, M.jit(lime, s + 3, .08)); /* lime where it reached */
  for (let i = 0; i < 10; i++) { const u = ((i * 37) % 100) / 100, v = ((i * 59) % 100) / 100, x = x0 + .4 + u * (h.W - 1.2), y = g + 1.15 + v * 1.0; M.box(x, y, z1 + .021, x + .3, y + .18, z1 + .03, M.jit(daub, i, .15).map(c => c * .85)); for (let k = 0; k < 3; k++) M.beam([x + .04 + k * .1, y + .02, z1 + .035], [x + .04 + k * .1, y + .16, z1 + .035], .02, .01, [.45, .35, .22]); } /* daub fallen off the wattle */
  for (const x of [x0 - .05, x1 - .2]) for (const z of [z0 - .05, z1 - .2]) M.beam([x + .12, g + .95, z + .12], [x + .12, g + wallH + .1, z + .12], .2, .2, M.jit(tea, x + z, .12)); /* tea posts */
  M.beam([x0 - .05, g + wallH, z1 + .05], [x1 + .05, g + wallH, z1 + .05], .16, .14, tea);
  M.stone(cx, g + .04, z1 + .28, .62, .09, .22, [.36, .35, .33], s + 9, 0, .4); M.box(cx - .5, g + .1, z1 + .1, cx + .5, g + 2.0, z1 + .16, [.1, .08, .06]); M.box(cx - .58, g + 2.0, z1 + .08, cx + .58, g + 2.14, z1 + .2, tea); /* a stone sill, the dark of the doorway, a pine lintel */
  tw3DoorMesh(M, cx, g + .1, z1 + .17, 1, .92, 1.88);
  tw3Shutter(M, x0 + 1.2, g + 1.6, z1, 1, .28, .32); tw3Shutter(M, x1, g + 1.6, (z0 + z1) / 2, 1, .24, .3);
  const yr = g + wallH + 1.7; tw3Gable(M, x0, z0, z1, g + wallH, yr, M.jit(daub, s + 6), -1); tw3Gable(M, x1, z0, z1, g + wallH, yr, M.jit(daub, s + 7), 1);
  tw3Straw(M, x0 - .4, x1 + .4, z0 - .55, z1 + .55, g + wallH - .2, yr + .1, s);
  const zm = (z0 + z1) / 2; for (let x = x0 + .4; x < x1 - .2; x += 1.15) for (const [ze, sg] of [[z1 + .62, 1], [z0 - .62, -1]]) { M.beam([x, yr + .32, zm], [x, g + wallH - .25, ze], .03, .03, [.36, .3, .2]); M.beam([x, g + wallH - .3, ze + sg * .02], [x, g + wallH - .75, ze + sg * .04], .02, .02, [.36, .3, .2]); M.stone(x, g + wallH - .86, ze + sg * .04, .13, .12, .11, M.jit(bas, x * 9, .3), Math.round(x * 9) + s); } /* ropes and hanging stones */
  M.beam([x1 + .2, yr - .5, zm], [x1 + .2, yr + .5, zm], .07, .07, TW3_DARKWOOD); M.beam([x1 + .2, yr + .2, zm - .28], [x1 + .2, yr + .2, zm + .28], .06, .06, TW3_DARKWOOD); /* the cross */
  M.box(cx + .64, g + 1.9, z1 + .02, cx + .8, g + 2.08, z1 + .14, [1, .78, .4], 1); M.box(cx + .6, g + 2.08, z1 + .02, cx + .84, g + 2.13, z1 + .16, TW3_IRON); /* the kaisola lamp */
  /* the ramada: four rough posts and a mat of brushwood over the door */
  const ra = x0 + .3, rb = x1 - .3, rz = z1 + 2.4; for (const x of [ra, rb]) { M.beam([x, g, rz], [x, g + 2.15, rz], .13, .13, M.jit(tea, x, .2)); M.beam([x, g + 2.15, rz], [x, g + 2.3, z1 + .05], .1, .1, tea); }
  M.beam([ra, g + 2.17, rz], [rb, g + 2.17, rz], .11, .11, tea); for (let x = ra, i = 0; x <= rb; x += .26, i++) M.beam([x, g + 2.26, rz + .15], [x + ((i * 5) % 3 - 1) * .06, g + 2.36, z1 + .1], .22, .05, M.jit(i % 3 ? [.45, .4, .25] : [.38, .42, .24], s + i, .25));
  /* the yard: a hand quern for gofio, island pots, a fig rack, a dry-stone goat pen at the back */
  const qx = x0 + .9, qz = z1 + 1.4; M.stone(qx, g + .04, qz, .5, .1, .46, [.34, .33, .31], s + 21, .3, .5); /* the bed stone, the lower and the upper quern, the handle */
  M.lathe(qx, g + .1, qz, [[0, 0], [.33, 0], [.35, .04], [.35, .16], [.32, .2], [0, .21]], [.38, .37, .35], 16); M.lathe(qx, g + .3, qz, [[0, 0], [.31, 0], [.32, .03], [.32, .13], [.29, .16], [.09, .16], [.06, .12], [0, .12]], [.42, .41, .38], 16); M.beam([qx + .2, g + .44, qz], [qx + .21, g + .68, qz], .045, .045, TW3_WOOD);
  for (let k = 0; k < 3; k++) { const px = x1 - .8 - k * .45, pz = z1 + 1.2 + (k % 2) * .3; const r = .19 - k * .02, c = M.jit([.32, .22, .16], k + s, .15); M.lathe(px, g, pz, [[0, 0], [r * .55, 0], [r * .9, .08], [r, .2], [r * .92, .32], [r * .62, .42], [r * .56, .47], [r * .62, .5], [r * .5, .5], [r * .45, .44], [0, .42]], c, 14); } /* gánigos: round-bellied, a short neck, a lip */
  M.beam([cx + 1.4, g + 1.3, rz - .3], [cx + 2.6, g + 1.3, rz - .3], .04, .04, TW3_WOOD); for (let k = 0; k < 7; k++) M.box(cx + 1.48 + k * .16, g + 1.12, rz - .34, cx + 1.56 + k * .16, g + 1.28, rz - .26, [.42, .3, .24]);
  const bz = z0 - 3.4, pb = [.33, .32, .3]; /* the goat pen: a dry-stone wall, wider at the foot, a row of flat capstones */
  for (const [ax, az, bx, bzz, sd] of [[x0, bz, x1, bz, 31], [x0, bz, x0, z0 - .3, 32], [x1, z0 - .3, x1, bz, 33]]) { M.rubble(ax, az, bx, bzz, g - .05, g + .7, pb, s + sd, .22); M.rubble(ax, az, bx, bzz, g + .7, g + .92, pb, s + sd + 40, .17); }
  return M.V;
}
/* register: the house blocks above the floor are hidden; the drawn house shows instead */
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { for (const V of P118.towns1193 || []) { for (const q of [...V.houses, V.chapel].filter(Boolean)) {
          const cells = []; for (const [x, y, z, b] of q.blocks || []) { if (y > q.y && get(x, y, z) === b) cells.push(IDX(x, y, z)); }
          const style = q.style1193 || (V.key === 'keistila' ? 'hearth' : q.name && /chapel/.test(q.name) ? 'chapel' : 'cottage'); const sig = 'tw3:' + style + ':' + q.x + ':' + q.z + ':' + cells.length;
          if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, NC3_STYLE[style] ? NC3_STYLE[style](q) : style === 'fuerte' ? tw3FuerteMesh(q) : style === 'chapel' ? tw3ChapelMesh(q) : style === 'town' ? tw3TownMesh(q) : style === 'hearth' ? tw3HearthMesh(q) : tw3CottageMesh(q)); } catch (err) { live3Err('tw3Mesh:' + style, err); continue; } }
          const W = q.W + 6, D = q.D + 9; r.push({ sig, lot: { id: 119300 + ((q.x * 7 + q.z) % 600), x: q.x - 3, z: q.z - 4, W, D, rot: 0, y: q.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); }
        if (V.key === 'kastila') { const sig = 'tw3:plaza:' + V.x + ':' + V.z; if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, tw3PlazaMesh(V)); } catch (err) { live3Err('tw3Plaza', err); } } if (ISLMESH81.has(sig)) r.push({ sig, lot: { id: 119299, x: V.x - 9, z: V.z - 6, W: 22, D: 20, rot: 0, y: V.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: [] }); } } } catch (err) { live3Err('tw3Skins', err); } return r; }; } catch (e) { live3Err('tw3SkinsHook', e); }


/* ---- Castilian houses in the Build Book ----
   The settlers are Castilian, but the Build Book only offered an English cottage line (Peasant Hut, Cottage, Timber House). This adds
   the three Castilian types from the research, as one lineage that grows in place like the others:
     Casa de labor: one storey of tapial on a cobble footing, straw roof (the poorest houses were thatched), a corral behind.
     Casa de labranza: the same house once the family prospers: lime plaster, teja árabe, a tiled corral wall.
     Casa de entramado: the townhouse, a stone ground floor and a jettied sabina-and-adobe upper floor, balcony and cone chimney.
   The blocks are laid and the crews raise them as for any plan; once a lot is finished it is drawn with the same meshes as Santa
   María de Lerma, turned to the lot's facing. */
try { if (typeof defLin === 'function' && !LINS.castile) {
  defLin('castile', { name: 'Castilian houses', plot: [7, 6], zone: 1, cat: 'home' }, [
    { n: 'Casa de labor', lv: 0, tier: 1, wall: 'plaster', corner: 'stone_brick', roof: 'thatch', beds: 2, rent: .9, lvb: -1, desc: 'A Castilian peasant house: one room of rammed earth on a footing of river stones, a straw roof, a corral behind for the mule and the hens. Most of Castile lived like this.' },
    { n: 'Casa de labranza', lv: 30, tier: 2, wall: 'plaster', corner: 'stone_brick', roof: 'shingle', beds: 3, rent: 1.2, lvb: 0, needs: ['water'], desc: 'The same house once the family prospers: limed walls, a roof of curved clay tiles laid canal and cover, a stone bench by the door and a tiled wall round the corral.' },
    { n: 'Casa de entramado', lv: 44, tier: 3, F: 2, wall: 'plaster', top: 'plaster', corner: 'stone_brick', roof: 'shingle', beds: 4, rent: 1.8, lvb: 2, needs: ['water', 'market'], desc: 'A townhouse: a stone ground floor with a wide gate, and an upper floor of juniper timber and adobe jettied over the street, a wooden balcony, and a tall cone chimney.' }]);
  defLin('castilefort', { name: 'Castilian houses', plot: [9, 8], zone: 1, cat: 'home' }, [
    { n: 'Casa fuerte', lv: 56, tier: 5, F: 2, wall: 'stone_brick', top: 'stone_brick', corner: 'stone_brick', roof: 'shingle', beds: 6, rent: 3, lvb: 6, needs: ['water', 'market', 'safety'], desc: 'A noble fortified house: squared ashlar, a round-arched gate of long voussoirs with the family arms above it, an iron-studded door, a paired Gothic window on the noble floor, a crenellated parapet and a corner tower to watch the road.' }]);
  for (const k of ['castile1', 'castile2', 'castile3', 'castilefort1']) { const d = BP_DEF[k]; if (d) { d.theme = 'Castilian houses'; d.castile1193 = true; } }
} } catch (e) { live3Err('castileLin', e); }
function tw3Xform(V, lot) { /* local mesh (0..W, 0..D) to the lot's place and facing, as rotUV does for cells */
  if(!Number.isInteger(lot.rot)){const out=Array.from(V);for(let i=0;i<out.length;i+=10){const p=FREE_BUILD.point(lot,V[i],V[i+1],V[i+2]),n=FREE_BUILD.normal(lot,V[i+3],V[i+4],V[i+5]);for(let k=0;k<3;k++){out[i+k]=p[k];out[i+3+k]=n[k];}}return out;}
  const r = bpRotOfLot(lot) & 3, W = lot.W, D = lot.D, X = lot.x, Z = lot.z, out = new Array(V.length);
  for (let i = 0; i < V.length; i += 10) { const u = V[i], v = V[i + 2], nu = V[i + 3], nv = V[i + 5]; let pu, pv, qu, qv;
    if (r === 0) { pu = u; pv = v; qu = nu; qv = nv; } else if (r === 1) { pu = D - v; pv = u; qu = -nv; qv = nu; } else if (r === 2) { pu = W - u; pv = D - v; qu = -nu; qv = -nv; } else { pu = v; pv = W - u; qu = nv; qv = -nu; }
    out[i] = X + pu; out[i + 1] = V[i + 1]; out[i + 2] = Z + pv; out[i + 3] = qu; out[i + 4] = V[i + 4]; out[i + 5] = qv; for (let k = 6; k < 10; k++) out[i + k] = V[i + k]; }
  return out; }
function tw3LotMesh(lot) { const lv = +String(lot.plan).slice(7) || 1, h = { x: 0, z: 0, y: lot.y, W: lot.W, D: lot.D, seed: lot.id * 7 + 3 };
  const V = lot.plan === 'castilefort1' ? tw3FuerteMesh(h) : lv >= 3 ? tw3TownMesh(h) : (h.poor = lv === 1, tw3CottageMesh(h)); return tw3Xform(V, lot); }
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { for (const lot of lots) { if (lot.state !== 'done' || !/^castile(?:[123]|fort1)$/.test(lot.plan || '')) continue;
      const cells = hsCellsOf(lot).filter(i => world[i] && world[i] !== WATER);
      const sig = 'tw3lot:' + lot.id + ':' + lot.plan + ':' + lot.rot + ':' + cells.length; if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, tw3LotMesh(lot)); } catch (err) { live3Err('tw3Lot', err); continue; } }
      r.push({ sig, lot: { id: 119900 + lot.id, x: lot.x - 3, z: lot.z - 4, W: lot.W + 6, D: lot.D + 9, rot: 0, y: lot.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); } } catch (err) { live3Err('tw3LotSkins', err); } return r; }; } catch (e) { live3Err('tw3LotHook', e); }
/* the generic drawn skin (grey slate, English timber) must not also draw over a finished Castilian house; while it is being raised
   the generic scaffold skin still shows the work */
try { houseSkinned = (old => function (lot) { if (lot && lot.state === 'done' && /^castile(?:[123]|fort1)$/.test(lot.plan || '')) return false; return old.apply(this, arguments); })(houseSkinned); } catch (e) { live3Err('tw3Skinned', e); }
/* a lot finishing does not change worldVer, so the cached vale skins (keyed on it) did not yet hold the new Castilian skin while the
   generic one had already let go: for a moment, or until the next block changed anywhere, the raw blocks showed. Nudge both caches. */
try { let acc = 0; HH.on('tick:after', function (dt) { acc += dt || 0; if (acc < 1) return; acc = 0; try { let n = 0; for (const l of lots) if (l.state === 'done' && /^castile(?:[123]|fort1)$/.test(l.plan || '') && l.tw3k !== l.plan + l.rot) { l.tw3k = l.plan + l.rot; n++; }
    if (n) { worldVer++; HS.sig = ''; try { hsSync(true); } catch (_) {} } } catch (err) { live3Err('tw3LotNudge', err); } }, { id: 'live3/castileNudge', owner: 'claudeA', order: 30412 }); } catch (e) { live3Err('tw3NudgeHook', e); }
/* drawn meshes are kept as Float32Array: a plain JS array holds each float as 8 bytes and the towns alone are ~25 MB that way */
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { for (const k of r) { const m = ISLMESH81.get(k.sig); if (Array.isArray(m)) ISLMESH81.set(k.sig, Float32Array.from(m)); } } catch (_) {} return r; }; } catch (e) { live3Err('tw3F32', e); }
/* Build Book pictures for the Castilian houses: the sketch was the plan's raw blocks (a stepped block house). It is now the drawn house
   itself, projected the same way as the other sketches and painted back to front, so the book shows what you will get. */
function rd3Sketch(V, st, W, H, o) { /* a small software renderer with a depth buffer, so a door is never painted under its own wall */
  o = o || {}; const dpr = 2, PW = W * dpr, PH = H * dpr, cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d');
  const yaw = o.yaw != null ? o.yaw : .785, pit = o.pitch != null ? o.pitch : .5, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), sun = [.45, .75, .5], view = [sy * cp, sp, cy * cp];
  const pr = (x, y, z) => { const u = x * cy - z * sy, w = x * sy + z * cy; return [u, -(y * cp - w * sp), y * sp + w * cp]; };
  const n3 = V.length / st | 0, P = new Float32Array(n3 * 3); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n3; k++) { const q = pr(V[k * st], V[k * st + 1], V[k * st + 2]); P[k * 3] = q[0]; P[k * 3 + 1] = q[1]; P[k * 3 + 2] = q[2]; if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  const sc = Math.min((PW - 16) / (x1 - x0 || 1), (PH - 16) / (y1 - y0 || 1)), ox = PW / 2 - (x0 + x1) / 2 * sc, oy = PH / 2 - (y0 + y1) / 2 * sc;
  const img = g.createImageData(PW, PH), D = img.data, Z = new Float32Array(PW * PH).fill(-1e9);
  g.fillStyle = 'rgba(59,39,23,.12)'; g.beginPath(); g.ellipse(PW / 2, oy + y1 * sc - 2, (x1 - x0) * sc * .42, 6, 0, 0, 6.283); g.fill(); const sh = g.getImageData(0, 0, PW, PH).data; D.set(sh);
  for (let t = 0; t + 2 < n3; t += 3) { const i = t * st, n = [V[i + 3], V[i + 4], V[i + 5]], dv = n[0] * view[0] + n[1] * view[1] + n[2] * view[2]; if (!o.twoSided && dv < -.05) continue;
    const nf = o.twoSided && dv < 0 ? -1 : 1, l = .55 + .5 * Math.max(0, (n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) * nf) + (st === 10 && V[i + 9] ? .3 : 0);
    const r = Math.min(255, V[i + 6] * l * 255) | 0, gg = Math.min(255, V[i + 7] * l * 255) | 0, b = Math.min(255, V[i + 8] * l * 255) | 0;
    const ax = P[t * 3] * sc + ox, ay = P[t * 3 + 1] * sc + oy, az = P[t * 3 + 2], bx = P[t * 3 + 3] * sc + ox, by = P[t * 3 + 4] * sc + oy, bz = P[t * 3 + 5], qx = P[t * 3 + 6] * sc + ox, qy = P[t * 3 + 7] * sc + oy, qz = P[t * 3 + 8];
    const area = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax); if (Math.abs(area) < 1e-6) continue;
    const mnx = Math.max(0, Math.floor(Math.min(ax, bx, qx))), mxx = Math.min(PW - 1, Math.ceil(Math.max(ax, bx, qx))), mny = Math.max(0, Math.floor(Math.min(ay, by, qy))), mxy = Math.min(PH - 1, Math.ceil(Math.max(ay, by, qy)));
    for (let py = mny; py <= mxy; py++) for (let px = mnx; px <= mxx; px++) { const cx = px + .5, cyy = py + .5;
      const w0 = ((bx - cx) * (qy - cyy) - (by - cyy) * (qx - cx)) / area, w1 = ((qx - cx) * (ay - cyy) - (qy - cyy) * (ax - cx)) / area, w2 = 1 - w0 - w1; if (w0 < -.002 || w1 < -.002 || w2 < -.002) continue;
      const z = w0 * az + w1 * bz + w2 * qz, k = py * PW + px; if (z <= Z[k]) continue; Z[k] = z; D[k * 4] = r; D[k * 4 + 1] = gg; D[k * 4 + 2] = b; D[k * 4 + 3] = 255; } }
  if (!o.noInk) { /* a thin ink line where depth jumps: the book's drawn look */ for (let py = 1; py < PH - 1; py++) for (let px = 1; px < PW - 1; px++) { const k = py * PW + px; if (Z[k] < -1e8) continue; const dz = Math.max(Math.abs(Z[k] - Z[k + 1]), Math.abs(Z[k] - Z[k + PW])); if (dz > .35 || Z[k + 1] < -1e8 || Z[k + PW] < -1e8) { D[k * 4] = D[k * 4] * .35 | 0; D[k * 4 + 1] = D[k * 4 + 1] * .3 | 0; D[k * 4 + 2] = D[k * 4 + 2] * .25 | 0; } } }
  g.putImageData(img, 0, 0); return cv; }
function tw3Sketch(lv, W, H) { const fort = lv === 'fort1', h = { x: 0, z: 0, y: -1, W: fort ? 9 : 7, D: fort ? 8 : 6, seed: 11 + (+lv || 4) }; const V = fort ? tw3FuerteMesh(h) : lv >= 3 ? tw3TownMesh(h) : (h.poor = lv === 1, tw3CottageMesh(h));
  const cv = document.createElement('canvas'), dpr = 2; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const pr = (x, y, z) => [(x - z) * .866, (x + z) * .5 - y], T = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const sun = [.45, .75, .5];
  for (let i = 0; i + 29 < V.length; i += 30) { const n = [V[i + 3], V[i + 4], V[i + 5]]; if (n[0] * .6 + n[2] * .6 + n[1] * .5 < -.05) continue; /* faces turned away from the viewer */
    const P = [0, 10, 20].map(o => pr(V[i + o], V[i + o + 1], V[i + o + 2])); for (const [px, py] of P) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    const dep = [0, 10, 20].reduce((a, o) => a + V[i + o] + V[i + o + 2] + V[i + o + 1] * .3, 0) / 3, l = .62 + .45 * Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) + (V[i + 9] ? .3 : 0);
    T.push([dep, P, 'rgb(' + [6, 7, 8].map(k => Math.round(Math.min(1, V[i + k] * l) * 255)).join(',') + ')']); }
  T.sort((a, b) => a[0] - b[0]); const s = Math.min((W - 8) / (x1 - x0 || 1), (H - 8) / (y1 - y0 || 1)), ox = W / 2 - (x0 + x1) / 2 * s, oy = H / 2 - (y0 + y1) / 2 * s;
  g.lineJoin = 'round'; for (const [, P, c] of T) { g.beginPath(); P.forEach(([px, py], k) => k ? g.lineTo(ox + px * s, oy + py * s) : g.moveTo(ox + px * s, oy + py * s)); g.closePath(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = .35; g.fill(); g.stroke(); }
  return cv; }
try { bbSketch113 = (old => function (key, W, H) { const m = /^p:castile([123]|fort1)$/.exec(key || ''); if (m) { const ck = key + '|' + W; if (BB113.sk.has(ck)) return BB113.sk.get(ck); try { const url = tw3Sketch(m[1] === 'fort1' ? 'fort1' : +m[1], W, H).toDataURL(); BB113.sk.set(ck, url); return url; } catch (err) { live3Err('tw3Sketch', err); } } return old.apply(this, arguments); })(bbSketch113); } catch (e) { live3Err('tw3SketchHook', e); }

/* ---- the casa fuerte: the grant holder's fortified house ----
   From Jessie's notes on noble houses and the fortified houses of Castile (casas fuertes, casas torre): walls of squared ashlar, a
   round-arched portal of long radiating voussoirs (dovelas) with the family's arms carved above it, an iron-studded door, few and
   small windows low down (barred), a paired Gothic window (ajimez) on the noble floor, a crenellated parapet on corbels, a corner tower
   rising a storey higher, stone spouts throwing rain clear of the walls, and a tiled roof hidden behind the parapet. */
function tw3FuerteMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 5 + h.z * 3) % 97 + 97) % 97, H = 6.4, ash = [.72, .66, .55], ash2 = [.66, .6, .5], cx = (x0 + x1) / 2;
  M.box(x0 - .15, g - .02, z0 - .15, x1 + .15, g + .5, z1 + .15, [.6, .55, .47]); M.box(x0, g + .5, z0, x1, g + H, z1, ash);
  /* ashlar courses on the faces, staggered joints */
  for (let y = g + .5, k = 0; y < g + H - .1; y += .42, k++) { const off = (k % 2) * .4;
    for (let u = -off; u < h.W; u += .8) { const a = Math.max(0, u), b = Math.min(h.W, u + .78), c = M.jit(ash2, k * 13 + u * 7, .1); if (b - a < .1) continue; M.box(x0 + a, y, z1, x0 + b, y + .4, z1 + .025, c); M.box(x0 + a, y, z0 - .025, x0 + b, y + .4, z0, c); }
    for (let u = -off; u < h.D; u += .8) { const a = Math.max(0, u), b = Math.min(h.D, u + .78), c = M.jit(ash2, k * 17 + u * 5, .1); if (b - a < .1) continue; M.box(x0 - .025, y, z0 + a, x0, y + .4, z0 + b, c); M.box(x1, y, z0 + a, x1 + .025, y + .4, z0 + b, c); } }
  M.box(x0 - .08, g + 3.25, z0 - .08, x1 + .08, g + 3.42, z1 + .08, [.78, .72, .6]); /* string course at the noble floor */
  /* the portal: radiating dovelas round a round arch, the door with iron studs, the arms above in a frame */
  const pr = 1.0, py = g + 2.2; M.box(cx - pr, g + .5, z1 + .02, cx + pr, py, z1 + .06, [.07, .06, .05]);
  for (let a = 0; a < 13; a++) { const t0 = a / 13 * Math.PI, t1 = (a + 1) / 13 * Math.PI, tm = (t0 + t1) / 2, r0 = pr, r1 = pr + .75 + (a % 2) * .12; M.quad([cx - Math.cos(t0) * r0, py + Math.sin(t0) * r0, z1 + .08], [cx - Math.cos(t1) * r0, py + Math.sin(t1) * r0, z1 + .08], [cx - Math.cos(t1) * r1, py + Math.sin(t1) * r1, z1 + .08], [cx - Math.cos(t0) * r1, py + Math.sin(t0) * r1, z1 + .08], M.jit([.8, .74, .62], a, .08)); M.beam([cx - Math.cos(t0) * r0, py + Math.sin(t0) * r0, z1 + .085], [cx - Math.cos(t0) * r1, py + Math.sin(t0) * r1, z1 + .085], .02, .01, [.45, .4, .33]); }
  for (const sx of [-1, 1]) for (let y = g + .5, k = 0; y < py; y += .42, k++) M.box(cx + sx * pr - (sx > 0 ? 0 : .32 + (k % 2) * .18), y, z1 + .02, cx + sx * pr + (sx > 0 ? .32 + (k % 2) * .18 : 0), y + .4, z1 + .08, M.jit([.8, .74, .62], k + sx, .08));
  M.box(cx - .92, g + .5, z1 + .07, cx + .92, py + .55, z1 + .13, M.jit(TW3_DARKWOOD, s, .1)); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) M.box(cx - .78 + i * .26 - .03, g + .75 + j * .5 - .03, z1 + .13, cx - .78 + i * .26 + .03, g + .75 + j * .5 + .03, z1 + .17, TW3_IRON); /* the studs */
  M.box(cx + .45, g + 1.3, z1 + .13, cx + .6, g + 1.5, z1 + .19, TW3_IRON); M.box(cx - .6, py + 1.05, z1 + .02, cx + .6, py + 2.35, z1 + .1, [.78, .72, .6]); /* the arms: a framed panel */
  M.quad([cx - .4, py + 2.15, z1 + .12], [cx + .4, py + 2.15, z1 + .12], [cx + .4, py + 1.55, z1 + .12], [cx - .4, py + 1.55, z1 + .12], [.84, .78, .66]); M.quad([cx - .4, py + 1.55, z1 + .12], [cx + .4, py + 1.55, z1 + .12], [cx, py + 1.2, z1 + .12], [cx, py + 1.2, z1 + .12], [.84, .78, .66]);
  M.box(cx - .16, py + 1.6, z1 + .13, cx + .16, py + 1.98, z1 + .15, [.6, .54, .44]); M.box(cx - .22, py + 1.95, z1 + .13, cx + .22, py + 2.05, z1 + .15, [.6, .54, .44]); /* a castle in the field */ M.box(cx - .5, py + 2.3, z1 + .02, cx + .5, py + 2.45, z1 + .2, [.78, .72, .6]);
  /* windows: barred slits low, an ajimez on the noble floor */
  for (const x of [x0 + 1.2, x1 - 1.2]) { M.box(x - .14, g + 1.6, z1 + .01, x + .14, g + 2.3, z1 + .04, [.07, .06, .05]); for (let i = 0; i < 2; i++) M.beam([x - .05 + i * .1, g + 1.6, z1 + .07], [x - .05 + i * .1, g + 2.3, z1 + .07], .025, .025, TW3_IRON); }
  for (const x of [x0 + 1.7, x1 - 1.7]) { const wy = g + 3.8; for (const sx of [-.24, .24]) { M.box(x + sx - .17, wy, z1 + .01, x + sx + .17, wy + .95, z1 + .04, [.07, .06, .05]); tw3Arch(M, x + sx, wy + .95, z1 + .06, .2, 1, [.8, .74, .62], 6); } M.beam([x, wy, z1 + .08], [x, wy + 1.0, z1 + .08], .07, .07, [.8, .74, .62]); M.box(x - .55, wy - .12, z1, x + .55, wy, z1 + .14, [.8, .74, .62]); }
  for (const z of [z0 + 2, z1 - 2]) for (const [x, n] of [[x0, -1], [x1, 1]]) M.box(x + n * .01 - .02, g + 4.0, z - .14, x + n * .01 + .02, g + 4.6, z + .14, [.07, .06, .05]);
  /* the parapet on corbels, with merlons; stone spouts; a hipped tile roof behind */
  const ph = g + H, oo = .22; for (let x = x0 + .2; x < x1; x += .55) for (const [z, n] of [[z1, 1], [z0, -1]]) M.box(x - .1, ph - .35, Math.min(z, z + n * oo), x + .1, ph, Math.max(z, z + n * oo), ash);
  for (let z = z0 + .2; z < z1; z += .55) for (const [x, n] of [[x1, 1], [x0, -1]]) M.box(Math.min(x, x + n * oo), ph - .35, z - .1, Math.max(x, x + n * oo), ph, z + .1, ash);
  M.box(x0 - oo, ph, z0 - oo, x1 + oo, ph + .7, z0 - oo + .35, ash); M.box(x0 - oo, ph, z1 + oo - .35, x1 + oo, ph + .7, z1 + oo, ash); M.box(x0 - oo, ph, z0 - oo, x0 - oo + .35, ph + .7, z1 + oo, ash); M.box(x1 + oo - .35, ph, z0 - oo, x1 + oo, ph + .7, z1 + oo, ash);
  const mer = (xa, za, xb, zb) => M.box(xa, ph + .7, za, xb, ph + 1.25, zb, M.jit(ash, xa + za, .06));
  for (let x = x0 - oo; x < x1 + oo - .3; x += .9) { mer(x, z1 + oo - .35, x + .45, z1 + oo); mer(x, z0 - oo, x + .45, z0 - oo + .35); } for (let z = z0 - oo; z < z1 + oo - .3; z += .9) { mer(x0 - oo, z, x0 - oo + .35, z + .45); mer(x1 + oo - .35, z, x1 + oo, z + .45); }
  for (const x of [x0 + 2.3, x1 - 2.3]) M.beam([x, ph + .2, z1 + oo], [x, ph + .1, z1 + oo + .65], .16, .14, ash2);
  const rh = ph + 1.3; M.quad([x0 + .3, ph + .3, z1 - .3], [x1 - .3, ph + .3, z1 - .3], [x1 - 2, rh, (z0 + z1) / 2], [x0 + 2, rh, (z0 + z1) / 2], TW3_TILE); M.quad([x1 - .3, ph + .3, z0 + .3], [x0 + .3, ph + .3, z0 + .3], [x0 + 2, rh, (z0 + z1) / 2], [x1 - 2, rh, (z0 + z1) / 2], TW3_TILE2);
  /* the corner tower: a storey higher, its own string course, corbelled parapet and merlons */
  const ta = x1 - 3, tb = x1 + .3, tc = z0 - .3, td = z0 + 3, tt = ph + 3.2; M.box(ta, g + .5, tc, tb, tt, td, M.jit(ash, 9, .04));
  for (let y = ph + .7, k = 0; y < tt; y += .42, k++) for (let u = (k % 2) * .4; u < 3.3; u += .8) { const c = M.jit(ash2, k * 3 + u, .1); M.box(ta + u, y, td, Math.min(tb, ta + u + .78), y + .4, td + .025, c); M.box(tb, y, tc + u, tb + .025, y + .4, Math.min(td, tc + u + .78), c); }
  M.box(ta + 1.2, tt - 2.1, td, ta + 1.5, tt - 1.2, td + .04, [.07, .06, .05]); M.box(tb, tt - 2.1, tc + 1.4, tb + .04, tt - 1.2, tc + 1.7, [.07, .06, .05]);
  M.box(ta - .25, tt, tc - .25, tb + .25, tt + .65, td + .25, ash); for (let k = 0; k < 4; k++) { mer(ta - .25 + k * .9, td - .1, ta + .2 + k * .9, td + .25); mer(tb - .1, tc - .25 + k * .9, tb + .25, tc + .2 + k * .9); mer(ta - .25 + k * .9, tc - .25, ta + .2 + k * .9, tc + .1); mer(ta - .25, tc - .25 + k * .9, ta + .1, tc + .2 + k * .9); }
  for (let u = 0; u < 3.3; u += .45) { M.box(ta + u, tt - .3, td, ta + u + .18, tt, td + .25, ash2); M.box(tb, tt - .3, tc + u, tb + .25, tt, tc + u + .18, ash2); }
  M.beam([tb - .4, tt + .65, td - .4], [tb - .4, tt + 2.4, td - .4], .05, .05, TW3_DARKWOOD); M.quad([tb - .4, tt + 2.35, td - .4], [tb - .4, tt + 1.9, td - .4], [tb + .35, tt + 2.0, td - .4], [tb + .35, tt + 2.3, td - .4], [.62, .14, .12]); /* a pennant */
  tw3Cobbles(M, cx, z1 + 2.2, 2.4, g - .02, s, 70); return M.V;
}

/* ---- the village well: a pozo under a tiled roof, not a market awning ----
   The well's house was drawn with the open hall style and a blue-striped canvas roof (read from a distance as a flat blue rectangle,
   and as a market stall up close). Castilian and island wells were a stone curb under a small roof of curved tiles on two stone
   pillars, with a beam and pulley, a paved apron and a trough for the animals. */
function tw3WellMesh(W, D, y) { const M = tw3Mesh(), g = y + 1, cx = W / 2, cz = D / 2, st = [.66, .62, .55];
  tw3Cobbles(M, cx, cz, Math.min(W, D) / 2 + .2, g - .03, 5, 70);
  for (const x of [.25, W - .25]) { for (let k = 0; k < 6; k++) M.stone(x, g + k * .4 + .2, cz, .25 + (k % 2) * .03, .22, .25 + ((k + 1) % 2) * .03, M.jit(st, x + k, .1), Math.round(x * 10) + k, k * .7); M.box(x - .28, g + 2.4, cz - .28, x + .28, g + 2.52, cz + .28, [.72, .68, .6]); }
  M.beam([.25, g + 2.42, cz], [W - .25, g + 2.42, cz], .18, .2, TW3_DARKWOOD); M.beam([cx, g + 2.33, cz - .12], [cx, g + 2.33, cz + .12], .32, .32, TW3_WOOD); /* the pulley */
  M.beam([cx + .16, g + 2.25, cz], [cx + .16, g + 1.1, cz], .025, .025, [.55, .48, .35]); M.beam([cx + .16, g + .95, cz], [cx + .16, g + 1.15, cz], .26, .26, TW3_WOOD); M.box(cx + .02, g + 1.13, cz - .14, cx + .3, g + 1.16, cz + .14, TW3_IRON);
  tw3Teja(M, -.25, W + .25, cz - 1.45, cz + 1.45, g + 2.5, g + 3.3, 7);
  M.stone(W / 2, g + .27, .3, (W - 1.4) / 2 + .06, .29, .28, [.42, .4, .37], 77, 0, .55); M.box(.82, g + .45, .15, W - .82, g + .5, .45, [.32, .42, .46], .05); /* the trough */
  return M.V; }
try { hallSkins = (old => function () { const r = old.apply(this, arguments); try { for (let i = 0; i < r.length; i++) { const e = r[i], k = +String(e.sig).slice(1).split(':')[0], h = HALL[k]; if (!h || h.tid !== 'well') continue;
      const sig = 'tw3well:' + k + ':' + h.x + ':' + h.z + ':' + h.rot + ':' + h.W + ':' + h.D; if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, Float32Array.from(tw3Xform(tw3WellMesh(h.W, h.D, h.y), { x: h.x, z: h.z, W: h.W, D: h.D, rot: h.rot }))); } catch (err) { live3Err('tw3Well', err); continue; } }
      r[i] = { sig, lot: { id: e.lot.id, x: h.x - 1, z: h.z - 1, W: h.W + 2, D: h.D + 2, rot: 0, y: h.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: e.cells || [] }; } } catch (err) { live3Err('tw3WellSkin', err); } return r; })(hallSkins); } catch (e) { live3Err('tw3WellHook', e); }

/* ---- the far settlements keep their people ----
   Found in play: at 9 in the morning every one of Santa María's and Tavikeila's people had walked 50 to 90 m into the vale, because the
   day wants (work, idle, social) send everyone to the vale's own places. A town you ride to should have its people in it. By day they
   now keep to their own town: their doors, the square or the fire, the fountain or the quern, the chapel porch or the goat pen. */
const TW3_SPOTS = { kastila: [['door', 'At the door of the house', 2], ['door', 'Mending a harness by the door', 2], ['square', 'Talking in the square', 4], ['fountain', 'Drawing water at the fountain', 1.5], ['chapel', 'Under the chapel porch', 2], ['corral', 'Seeing to the mule in the corral', 2]],
  keistila: [['door', 'Grinding gofio at the quern', 1.5], ['door', 'Under the ramada, out of the sun', 2], ['fire', 'Keeping the fire', 2.5], ['fire', 'Talking two tongues by the fire', 3], ['pen', 'Seeing to the goats', 2], ['door', 'Drying figs on the rack', 2]] };
function tw3Spot(e, V) { const v = e.v, L = TW3_SPOTS[V.key] || TW3_SPOTS.kastila; if (v.tw3s && v.tw3s.until > performance.now() / 1000) return v.tw3s;
  const [k, act, rad] = L[Math.floor(Math.random() * L.length)]; const own = V.houses.find(h => (h.beds || []).includes(v.home)) || V.houses[Math.floor(Math.random() * V.houses.length)]; let x = V.x, z = V.z;
  if (k === 'door' && own) { x = own.x + own.W / 2; z = own.z + own.D + 1.6; } else if (k === 'corral' && own) { x = own.x + own.W / 2; z = own.z - 1.8; } else if (k === 'pen' && own) { x = own.x + own.W / 2; z = own.z - 1.8; }
  else if (k === 'fountain') { x = V.x - 4; z = V.z + 7.8; } else if (k === 'chapel' && V.chapel) { x = V.chapel.x + V.chapel.W + 1.2; z = V.chapel.z + V.chapel.D / 2; } else if (k === 'square') { x = V.x + 4 + Math.random() * 4; z = V.z + 4 + Math.random() * 4; }
  v.tw3s = { x, z, act, rad, until: performance.now() / 1000 + 30 + Math.random() * 60 }; return v.tw3s; }
try { civicWant = (old => function (e, want, hr) { const r = old.apply(this, arguments); try { const v = e && e.v; if (!v || !v.tw3 || !hr3Heir()) return r; if (e.flee || e.brawl || e.cop || e.outlaw || v.report || v.captive || e.carried63 || e.hold63 || v.sick > 0) return r;
      if ((r === 'idle' || r === 'work' || r === 'social') && hr >= 6 && hr < 20.5) return 'tw3life'; } catch (_) {} return r; })(civicWant); } catch (e) { live3Err('tw3Want', e); }
try { civicCase = (old => function (e, dt, hr) { try { const v = e.v; if (v && v.cur === 'tw3life') { const V = (P118.towns1193 || []).find(q => q.key === v.tw3); if (!V) { v.cur = null; return false; } const s = tw3Spot(e, V);
          /* someone whose path home keeps failing (a ravine, a fence) walks it while nobody is looking, rather than standing in the vale all day */
          const far = Math.hypot(e.x - s.x, e.z - s.z); if (far > 40 && Math.hypot(e.x - P.x, e.z - P.z) > 45 && Math.hypot(s.x - P.x, s.z - P.z) > 45) { v.tw3stuck = (v.tw3stuck || 0) + dt; if (v.tw3stuck > 20) { v.tw3stuck = 0; e.x = s.x; e.z = s.z; e.y = surfaceY(Math.floor(s.x), Math.floor(s.z)) + 1.02; v.path = null; v.gk = null; tw3Hit('walkedHome'); } } else v.tw3stuck = 0;
          wander(e, dt, s.x, s.z, s.rad, s.act); return true; } } catch (err) { live3Err('tw3Case', err); } return old.apply(this, arguments); })(civicCase); } catch (e) { live3Err('tw3CaseHook', e); }

/* ===== b9_towns2.js: the Build Book's first houses, made Castilian (29 Nov, Jessie: "the first buildings shown in the book still look
   very blocky ... level those up too, make them more Castilian") =====
   The housing families in the Build Book (cabin, lean-to, cottage, croft, nook, narrow cottage, longhouse, grange, row houses, terraces,
   tenements, courtyard blocks, estates) were English block houses under stepped block roofs. They keep their sizes, beds, storeys, costs and
   rules, but are now Castilian and Canarian houses of the 1500s, drawn like Santa María's, and named as a Castilian would name them:
   - the poor: the choza of dry stone and straw, the ramada of poles and brushwood, the pajero and casa terrera (one room on the ground) of
     the islands;
   - the farm: tapial or rubble walls on a cobble footing (puntido), limed where it could be afforded, thatch for the poorest and curved
     clay tiles (teja árabe) for the rest, a corral wall, a poyo by the door;
   - the town: houses of two to four floors with a stone ground floor and a wide gate, limed upper floors, iron rejas on the street windows,
     and the Canarian wooden balcony of tea (heart of island pine) on the upper floor, under its own little roof of tiles;
   - the hidalgo and the noble: ashlar quoins and a round-arched portal of long voussoirs with the family arms over it, a paired Gothic
     window on the noble floor, a corner tower (the casa-torre) for the greatest.
   Finished lots are drawn with these meshes, turned to the lot's facing; the Build Book pictures are the meshes themselves. */
const CS3 = { hits: {} };
function cs3Hit(k) { CS3.hits[k] = (CS3.hits[k] || 0) + 1; }
const CS3_FAM = { rustic: 'rural', croft: 'rural', long: 'rural', grange: 'rural', nook: 'hut', pair: 'rural', row: 'urban', flats: 'urban', narrow: 'urban', terrace: 'urban', block: 'urban', estate: 'estate' };
const CS3_NAME = { cabin: 'Choza de piedra seca', leanto: 'Ramada', rustic1: 'Pajero', rustic2: 'Casa terrera', rustic3: 'Casa de tapial', rustic4: 'Casa de dos plantas', rustic5: 'Casa con balcón',
  estate1: 'Casa solariega', estate2: 'Casa de hidalgo', estate3: 'Casa principal', estate4: 'Casa-torre', row1: 'Casa de vecinos', row2: 'Casa alta', row3: 'Casa de mercader', row4: 'Casa de regidor',
  flats1: 'Casa de vecindad', flats2: 'Casa de vecindad alta', flats3: 'Casa de la cofradía', flats4: 'Torre de vecinos', nook1: 'Chozo', nook2: 'Chozo encalado', nook3: 'Chozo de piedra',
  pair1: 'Casilla', pair2: 'Casilla encalada', pair3: 'Casilla de piedra', croft1: 'Casa de labriego', croft2: 'Casa de labriego encalada', croft3: 'Casa de labriego con teja', croft4: 'Casa de labriego de piedra',
  long1: 'Casa larga', long2: 'Casa larga con pajar', long3: 'Casa larga de dos plantas', grange1: 'Granero', grange2: 'Granero de piedra', narrow1: 'Casa estrecha', narrow2: 'Casa estrecha alta',
  terrace1: 'Casas en hilera', terrace2: 'Casas en hilera encaladas', terrace3: 'Casas en hilera de piedra', block1: 'Casa de patio', block2: 'Casa de patio grande' };
const CS3_THEME = { 'Cottage family': 'Casas de labor', 'Estate family': 'Casas de hidalgos', 'Row house family': 'Casas de vecinos', 'Tenement family': 'Casas de vecindad', 'Nook family': 'Chozos', 'Narrow cottage family': 'Casillas',
  'Croft family': 'Casas de labriego', 'Longhouse family': 'Casas largas', 'Grange family': 'Graneros', 'Narrow townhouse family': 'Casas estrechas', 'Terrace family': 'Casas en hilera', 'Courtyard block family': 'Casas de patio', Rustic: 'Chozas' };
function cs3Plan(id) { const d = BP_DEF[id]; if (!d) return null; if (id === 'cabin') return { kind: 'hut', tier: 1 }; if (id === 'leanto') return { kind: 'ramada', tier: 1 };
  const m = /^([a-z]+)(\d)$/.exec(id); if (!m || !CS3_FAM[m[1]]) return null; const tier = +m[2], fam = m[1]; let kind = CS3_FAM[fam];
  if (fam === 'flats' && tier === 4) kind = 'tower'; if (fam === 'estate' && tier === 4) kind = 'estatetower';
  return { kind, tier, fam, lattice: (fam === 'flats' && tier === 3) || (fam === 'row' && tier >= 3) || (fam === 'block'), red: fam === 'estate' || (fam === 'row' && tier === 4), stone: /Stone/.test(d.label || '') || /de piedra/.test(CS3_NAME[id] || ''), lime: /Plaster|encalad/.test((d.label || '') + (CS3_NAME[id] || '')), F: d.F || 1 }; }
function cs3Top(id) { const d = BP_DEF[id]; if (!d) return 6; if (d._cs3Top == null) { try { const L = d.gen().filter(b => b[3] !== 'air'); d._cs3Top = Math.max(3, ...L.map(b => b[1])); } catch (_) { d._cs3Top = 6; } } return d._cs3Top; }
/* a Canarian balcony: a projecting gallery of tea pine on carved brackets, turned balusters, a solid lower panel, a tiled roof of its own */

/* Jessie's reference sheet (Esmaru: Those Who Come Home: Castilian buildings, matched views and a palette): dry-laid stone #78654E, straw thatch #998269,
   rammed earth #B29374, limewash #C3BAB5, fired clay tile #936B4E, door timber #4E3F35, vine #636D28 */
let CS3G = null;
const CS3_P = { stone: [.47, .4, .31], thatch: [.6, .51, .41], earth: [.7, .58, .45], lime: [.76, .73, .71], tile: [.58, .42, .31], door: [.31, .25, .21], vine: [.39, .43, .16] };
const hx = (c, k, s) => { const j = ((Math.sin(k * 12.9898 + s * 78.233) * 43758.5453) % 1 + 1) % 1; return c.map(v => Math.max(0, Math.min(1, v * (1 - (s || .12) / 2 + j * (s || .12))))); };
/* stones set in a wall face: tight irregular faces with recessed joints for dry stone and rubble; on limewash only where the lime has
   worn away; on rammed earth a scatter of pebbles and pits */
function cs3Stones(M, face, a0, a1, ya, yb, w, mat, seed, dens) { const n = Math.max(6, Math.floor((a1 - a0) * (yb - ya) * (dens || 5))), k = mat === 'lime' ? .55 : 1;
  for (let i = 0; i < n; i++) { const u = ((Math.sin((i + seed) * 91.7) * 1e4) % 1 + 1) % 1, v = ((Math.sin((i + seed) * 47.3) * 1e4) % 1 + 1) % 1, r = ((Math.sin((i + seed) * 13.1) * 1e4) % 1 + 1) % 1;
    if (mat === 'lime' && Math.sin(u * 9 + seed) * Math.sin(v * 7 + seed * .3) < .15) continue; /* the lime holds here */
    const sw = (mat === 'earth' ? .06 : .18) + r * (mat === 'earth' ? .08 : .26), sh = (mat === 'earth' ? .05 : .12) + r * (mat === 'earth' ? .05 : .14), a = a0 + u * (a1 - a0 - sw), y = ya + v * (yb - ya - sh), out = mat === 'earth' ? .012 : .022 * k, col = hx(mat === 'earth' ? [.6, .52, .42] : CS3_P.stone, i + seed, .32); if (face === 'z+' && CS3G && a + sw > CS3G[0] && a < CS3G[1] && y < CS3G[2]) continue;
    if (face === 'z+') M.box(a, y, w - .01, a + sw, y + sh, w + out, col); else if (face === 'z-') M.box(a, y, w - out, a + sw, y + sh, w + .01, col); else if (face === 'x+') M.box(w - .01, y, a, w + out, y + sh, a + sw, col); else M.box(w - out, y, a, w + .01, y + sh, a + sw, col); } }
function cs3Walls(M, x0, x1, z0, z1, ya, yb, mat, seed, dens) { cs3Stones(M, 'z+', x0, x1, ya, yb, z1, mat, seed, dens); cs3Stones(M, 'z-', x0, x1, ya, yb, z0, mat, seed + 3, dens); cs3Stones(M, 'x+', z0, z1, ya, yb, x1, mat, seed + 5, dens); cs3Stones(M, 'x-', z0, z1, ya, yb, x0, mat, seed + 7, dens); }
/* a door leaf hung on its hinge-side jamb: ang 0 shut, 1 open (swung in, 95 degrees). The leaf is boards with darker gaps and iron straps */
function cs3Door(M, x, y, z, w, h, ang) { const a = (ang || 0) * 1.66, hx0 = x - w / 2, c = Math.cos(a), sn = Math.sin(a), P = (u, yy, d) => [hx0 + c * u - sn * d, yy, z - sn * u - c * d];
  M.box(x - w / 2 - .02, y, z - .14, x + w / 2 + .02, y + h, z - .1, [.06, .05, .04]); /* the dark of the room behind */
  const T = .07, boards = 4; for (let i = 0; i < boards; i++) { const u0 = i * w / boards + .008, u1 = (i + 1) * w / boards - .008, col = hx(CS3_P.door, i + x * 3, .2);
    M.quad(P(u0, y, -T / 2), P(u1, y, -T / 2), P(u1, y + h, -T / 2), P(u0, y + h, -T / 2), col); M.quad(P(u1, y, T / 2), P(u0, y, T / 2), P(u0, y + h, T / 2), P(u1, y + h, T / 2), col); }
  M.quad(P(w, y, -T / 2), P(w, y, T / 2), P(w, y + h, T / 2), P(w, y + h, -T / 2), CS3_P.door);
  for (const yy of [y + .3, y + h - .35]) M.quad(P(0, yy, -T / 2 - .012), P(w * .75, yy, -T / 2 - .012), P(w * .75, yy + .06, -T / 2 - .012), P(0, yy + .06, -T / 2 - .012), TW3_IRON);
  const kn = P(w * .82, y + h * .5, -T / 2 - .03); M.box(kn[0] - .025, kn[1] - .025, kn[2] - .025, kn[0] + .025, kn[1] + .025, kn[2] + .025, TW3_IRON); }
/* a fringe of straw tips along the lower edge of a thatched roof, marked to move in the wind (aE < 0 in the house shader) */
function cs3Fringe(M, xa, xb, y, z, nz, seed) { for (let x = xa, i = 0; x < xb; x += .07, i++) { const L = .08 + ((i * 37 + seed) % 7) / 60, c = hx(CS3_P.thatch, i + seed, .3); M.quad([x, y + .02, z], [x + .05, y + .02, z], [x + .04, y - L, z + nz * .06], [x + .01, y - L, z + nz * .06], c, i % 5 === 0 ? -.9 : -.45); } }
function cs3Leaves(M, c, r, n, seed, col, sway) { for (let i = 0; i < n; i++) { const u = ((Math.sin((i + seed) * 3.3) * 1e4) % 1 + 1) % 1, v = ((Math.sin((i + seed) * 7.7) * 1e4) % 1 + 1) % 1, w = ((Math.sin((i + seed) * 5.1) * 1e4) % 1 + 1) % 1, p = [c[0] + (u - .5) * r * 2, c[1] + (v - .5) * r, c[2] + (w - .5) * r * 2], s = .09 + w * .06, cc = hx(col, i + seed, .35), e = -(.35 + v * .5) * (sway ?? 1);
    M.quad([p[0] - s, p[1], p[2] - s * .3], [p[0] + s, p[1] + s * .2, p[2] - s * .2], [p[0] + s * .6, p[1] + s * .1, p[2] + s], [p[0] - s * .7, p[1] - s * .1, p[2] + s * .6], cc, e); } }
function cs3Balcony(M, xa, xb, y, z, nz, s, closed) { const d = .75 * nz, tea = [.42, .26, .14];
  for (let x = xa; x <= xb + .01; x += (xb - xa) / 3) { M.beam([x, y - .5, z], [x, y, z + d], .1, .12, tea); }
  M.box(Math.min(xa, xb), y, Math.min(z, z + d), Math.max(xa, xb), y + .1, Math.max(z, z + d), tea); M.box(xa, y + .1, z + d - .04 * nz, xb, y + .5, z + d, M.jit(tea, s, .08));
  if (closed) { M.box(xa, y + .5, z + d - .03 * nz, xb, y + 2.05, z + d, [.1, .07, .05]); for (let k = 0; k < 14; k++) { const t = k / 13; M.beam([xa + (xb - xa) * t, y + .5, z + d + .02 * nz], [Math.min(xb, xa + (xb - xa) * t + 1.2), y + 2.05, z + d + .02 * nz], .03, .02, tea); M.beam([xa + (xb - xa) * t, y + 2.05, z + d + .03 * nz], [Math.min(xb, xa + (xb - xa) * t + 1.2), y + .5, z + d + .03 * nz], .03, .02, tea); } } /* a celosía: the closed lattice balcony, as on the ex-convent of San Agustín at La Laguna (founded c.1506) */
  else for (let x = xa + .1; x < xb - .05; x += .16) M.beam([x, y + .5, z + d], [x, y + 1.05, z + d], .05, .05, M.jit(tea, x * 9, .1)); M.beam([xa, y + 1.08, z + d], [xb, y + 1.08, z + d], .1, .08, tea);
  for (const x of [xa, xb]) M.beam([x, y + .1, z + d], [x, y + 2.1, z + d], .09, .09, tea);
  M.quad([xa - .15, y + 2.1, z + d + .25 * nz], [xb + .15, y + 2.1, z + d + .25 * nz], [xb + .15, y + 2.45, z], [xa - .15, y + 2.45, z], TW3_TILE2);
  for (let x = xa - .1, i = 0; x < xb + .1; x += .17, i++) M.beam([x, y + 2.13, z + d + .22 * nz], [x, y + 2.42, z + .02 * nz], i % 2 ? .12 : .15, .06, M.jit(i % 2 ? TW3_TILE : TW3_TILE2, s + i, .2)); }
function cs3Reja(M, wx, y, z, nz, w, h) { M.box(wx - w / 2, y, z - .01 * nz, wx + w / 2, y + h, z + .03 * nz, [.07, .06, .05]); for (let i = 0; i <= 4; i++) M.beam([wx - w / 2 + .05 + i * (w - .1) / 4, y - .02, z + .1 * nz], [wx - w / 2 + .05 + i * (w - .1) / 4, y + h + .02, z + .1 * nz], .025, .025, TW3_IRON);
  for (const yy of [y + .15, y + h - .15]) M.beam([wx - w / 2, yy, z + .1 * nz], [wx + w / 2, yy, z + .1 * nz], .025, .025, TW3_IRON); M.box(wx - w / 2 - .08, y - .08, z, wx + w / 2 + .08, y, z + .08 * nz, [.7, .65, .56]); }
function cs3Arms(M, cx, y, z, nz, s) { M.box(cx - .32, y, z, cx + .32, y + .7, z + .08 * nz, [.72, .66, .56]); M.box(cx - .22, y + .1, z + .08 * nz, cx + .22, y + .55, z + .12 * nz, s % 2 ? [.6, .2, .16] : [.24, .3, .5]); M.box(cx - .08, y + .2, z + .12 * nz, cx + .08, y + .45, z + .13 * nz, [.8, .68, .3]); } /* the family's arms */
function cs3Mesh(h) { /* h: x,z,y,W,D, seed, kind, tier, F, top, stone, lime */
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 31 + h.z * 17) % 97 + 97) % 97, cx = (x0 + x1) / 2, K = h.kind, T = h.tier || 1;
  const earth = hx(CS3_P.earth, s, .08), lime = hx(CS3_P.lime, s + 1, .06), rub = hx(CS3_P.stone, s + 2, .08), ash = [.66, .6, .5];
  if (K === 'ramada') { /* the parra: a grape arbour on four posts, as in every Canarian and Castilian yard; the vine is trained up the posts and across the beams, and a stone pila of water stands in its shade */
    for (const [x, z] of [[x0 + .2, z0 + .2], [x1 - .2, z0 + .2], [x0 + .2, z1 - .2], [x1 - .2, z1 - .2]]) { M.beam([x, g - .02, z], [x, g + .2, z], .3, .3, rub); M.beam([x, g + .2, z], [x, g + 2.1, z], .12, .12, M.jit(TW3_WOOD, x + z, .15)); }
    for (let x = x0; x <= x1 + .01; x += .5) M.beam([x, g + 2.15, z0 - .3], [x, g + 2.0, z1 + .3], .07, .07, TW3_WOOD);
    for (let z = z0 + .2; z <= z1 - .1; z += (h.D - .4) / 2) M.beam([x0 - .3, g + 2.1, z], [x1 + .3, g + 2.1, z], .09, .09, TW3_WOOD); for (let i = 0; i < 14; i++) { const z = z0 + i * (h.D / 13), wv = Math.sin(i * 2.1) * .06; M.beam([x0 - .1, g + 2.24 + wv, z], [x1 + .1, g + 2.24 - wv, z + Math.sin(i) * .2], .025, .025, [.34, .26, .18]); } /* crossbeams and the vine's canes tied along them */
    for (const [x, z] of [[x0 + .2, z0 + .2], [x1 - .2, z0 + .2], [x0 + .2, z1 - .2], [x1 - .2, z1 - .2]]) { let px = x, pz = z; for (let k = 0; k < 7; k++) { const nx = x + Math.sin(k * 1.9 + x) * .12, nz = z + Math.cos(k * 1.7 + z) * .12; M.beam([px, g + k * .32, pz], [nx, g + (k + 1) * .32, nz], .07 - k * .004, .07 - k * .004, [.36, .28, .2]); px = nx; pz = nz; } } /* the vine stems twisting up the posts */
    for (let x = x0 - .2, i = 0; x <= x1 + .21; x += .42, i++) for (let z = z0 - .25; z < z1 + .3; z += .5) cs3Leaves(M, [x, g + 2.32, z], .36, 7, i * 13 + z * 7, CS3_P.vine, 1); /* leaf clusters along the canes, offset so neighbours sway apart */
    for (let i = 0; i < 14; i++) { const gx = x0 + .4 + ((i * 37) % 100) / 100 * (h.W - .8), gz = z0 + .3 + ((i * 61) % 100) / 100 * (h.D - .6); M.beam([gx, g + 2.2, gz], [gx, g + 2.02, gz], .015, .015, [.3, .24, .14], -.2); for (let r = 0; r < 5; r++) for (let k = 0; k <= 4 - r; k++) { const a = k * 2.4 + r, rr = (4 - r) * .025; M.box(gx + Math.cos(a) * rr - .03, g + 2.0 - r * .06, gz + Math.sin(a) * rr - .03, gx + Math.cos(a) * rr + .03, g + 2.06 - r * .06, gz + Math.sin(a) * rr + .03, hx(i % 4 ? [.26, .14, .3] : [.56, .62, .26], i * 7 + k, .25), -.25); } } /* bunches of black grapes, and a few of white, hanging under the leaves */
    { const bx = (x0 + x1) / 2, bz = (z0 + z1) / 2, R = Math.min(.75, h.D * .22), P = (a, r, y) => [bx + Math.cos(a) * r, y, bz + Math.sin(a) * r]; for (let k = 0; k < 12; k++) { const a0 = k / 12 * 6.283, a1 = (k + 1) / 12 * 6.283, c = hx(CS3_P.stone, k, .35); M.quad(P(a1, R, g), P(a0, R, g), P(a0, R, g + .6), P(a1, R, g + .6), c); M.quad(P(a0, R - .14, g + .6), P(a1, R - .14, g + .6), P(a1, R, g + .6), P(a0, R, g + .6), hx([.62, .58, .5], k, .2)); M.quad(P(a0, R - .14, g + .6), P(a0, R - .14, g + .3), P(a1, R - .14, g + .3), P(a1, R - .14, g + .6), c); M.quad(P(a1, R - .14, g + .5), P(a0, R - .14, g + .5), [bx, g + .5, bz], [bx, g + .5, bz], [.22, .34, .4]); }
      M.box(bx - .1, g + .5, bz - R - .25, bx + .1, g + .62, bz - R + .02, CS3_P.stone); M.box(bx - .3, g, bz - R - .55, bx + .3, g + .15, bz - R - .15, hx(CS3_P.stone, 3, .3)); for (let k = 0; k < 6; k++) M.box(bx + Math.cos(k) * (R + .3) - .12, g, bz + Math.sin(k) * (R + .3) - .12, bx + Math.cos(k) * (R + .3) + .12, g + .05, bz + Math.sin(k) * (R + .3) + .12, hx([.55, .5, .44], k, .3)); } /* the round stone pila, its spout and step, flags round it */
    return M.V; }
  const top = h.top || 6, F = h.F || 1, wallTop = g + Math.max(2.4, (top + 1) * (K === 'hut' ? .55 : .7)), fh = (wallTop - g) / F;
  const poor = (K === 'hut' || (K === 'rural' && T === 1)) && !h.stone, stoneWall = h.stone || K === 'hut' || K === 'estate' || K === 'estatetower' || K === 'tower', limed = !stoneWall && (h.lime || T >= 2 || K === 'urban');
  const wallC = stoneWall ? rub : limed ? lime : earth;
  M.box(x0 - .06, g - .02, z0 - .06, x1 + .06, g + .34, z1 + .06, [.5, .47, .42]); tw3Puntido(M, x0, x1, z0, z1, g, s);
  /* the ground floor: rubble for town and noble houses (the stone storey), the wall material for the rest */
  const gTop = K === 'urban' || K === 'estate' || K === 'estatetower' || K === 'tower' || (K === 'rural' && F >= 2) ? g + fh : wallTop;
  const gcol = M.jit(K === 'urban' || (K === 'rural' && F >= 2) ? rub : wallC, s), PATIO = h.fam === 'block' && h.W >= 6 && h.D >= 5; let pg = null;
  if (PATIO) { /* the casa de patio is built round its courtyard: the zaguán runs through the front range, and the patio opens behind it */
    const dx0 = x0 + (h.W >> 1) + .5, pa = dx0 - .7, pb = dx0 + .7, ca = Math.max(x0 + 1, dx0 - 1.7), cb = Math.min(x1 - 1, dx0 + 1.7), fz = z1 - 1.1, bz = z0 + .7, pt = g + 2.3; pg = [pa, pb, pt];
    M.box(x0, g + .32, z0, ca, gTop, z1, gcol); M.box(cb, g + .32, z0, x1, gTop, z1, gcol); M.box(ca, g + .32, fz, pa, gTop, z1, gcol); M.box(pb, g + .32, fz, cb, gTop, z1, gcol); M.box(pa, pt, fz, pb, gTop, z1, gcol); M.box(ca, g + .32, z0, cb, gTop, bz, gcol);
    M.box(ca, gTop - .25, bz, cb, gTop, fz, [.32, .25, .2]); for (let x = ca + .2; x < cb; x += .45) M.box(x, gTop - .38, bz, x + .12, gTop - .25, fz, CS3_P.door); /* the gallery floor overhead, on its joists */
    h.patioBox = { ca, cb, fz, bz, pa, pb, pt, dx0 }; }
  else M.box(x0, g + .32, z0, x1, gTop, z1, gcol);
  CS3G = pg;
  if (K === 'urban' || stoneWall || (K === 'rural' && F >= 2)) for (let i = 0; i < Math.min(260, 26 * (h.W + h.D)); i++) { const side = i % 4, u = ((i * 53) % 101) / 101, v = ((i * 29) % 97) / 97, ya = g + .35, yb = gTop, y = ya + v * (yb - ya - .2), w = .2 + ((i * 7) % 9) / 26, hh = .13 + ((i * 11) % 8) / 50, c = M.jit(rub, i, .3);
    if (side === 0 && pg && x0 + u * (h.W - w) + w > pg[0] && x0 + u * (h.W - w) < pg[1] && y < pg[2]) continue; if (side === 0) M.box(x0 + u * (h.W - w), y, z1 - .01, x0 + u * (h.W - w) + w, y + hh, z1 + .05, c); else if (side === 1) M.box(x0 - .05, y, z0 + u * (h.D - w), x0 + .01, y + hh, z0 + u * (h.D - w) + w, c); else if (side === 2) M.box(x1 - .01, y, z0 + u * (h.D - w), x1 + .05, y + hh, z0 + u * (h.D - w) + w, c); else M.box(x0 + u * (h.W - w), y, z0 - .05, x0 + u * (h.W - w) + w, y + hh, z0 + .01, c); }
  if (!(K === 'urban' || stoneWall || (K === 'rural' && F >= 2))) { tw3Tapial(M, x0, x1, z0, z1, g + .32, gTop, 0, 1, wallC, s); tw3Tapial(M, x0, x1, z0, z1, g + .32, gTop, -1, 0, wallC, s + 1); tw3Tapial(M, x0, x1, z0, z1, g + .32, gTop, 1, 0, wallC, s + 2); }
  cs3Walls(M, x0, x1, z0, z1, g + .36, gTop - .05, stoneWall || K === 'urban' || (K === 'rural' && F >= 2) ? 'stone' : limed ? 'lime' : 'earth', s, stoneWall ? 7 : 4);
  if (limed && K !== 'urban') for (let i = 0; i < 4 + h.W; i++) { const u = ((i * 41) % 100) / 100, v = ((i * 23) % 100) / 100, w = .25 + v * .5; M.box(x0 + .2 + u * Math.max(.2, h.W - 1), g + .5 + v * (gTop - g - 1), z1 + .006, x0 + .2 + u * Math.max(.2, h.W - 1) + w, g + .6 + v * (gTop - g - 1) + u * .25, z1 + .012, M.jit(earth, i, .1)); } /* lime fallen to show the earth */
  if (stoneWall || K === 'urban' || K === 'estate') for (const x of [x0, x1 - .42]) for (let y = g + .32, k = 0; y < (K === 'urban' ? gTop : wallTop); y += .42, k++) M.box(x - .03 - (k % 2) * .06, y, z1 - .42, x + .45 + (k % 2) * .06, y + .38, z1 + .06, M.jit(ash, x + y, .08)); /* cut quoins */
  /* upper floors: limed, with the Canarian balcony on the first of them */
  if (gTop < wallTop) { const allStone = K === 'estate' || K === 'estatetower' || K === 'tower' || h.fam === 'row' && T === 4; M.box(x0, gTop, z0, x1, wallTop, z1, M.jit(allStone ? rub : lime, s + 4)); cs3Walls(M, x0, x1, z0, z1, gTop + .1, wallTop - .05, allStone ? 'stone' : 'lime', s + 20, allStone ? 6 : 4); M.box(x0 - .05, gTop - .06, z1, x1 + .05, gTop + .1, z1 + .1, ash); /* the string course */
    for (let f = 1; f < F; f++) { const fy = g + fh * f; const n = Math.max(1, Math.floor(h.W / 2.4));
      for (let i = 0; i < n; i++) { const wx = x0 + (i + .5) * h.W / n; if (f === 1 && (K === 'urban' || K === 'rural') && h.W >= 4 && i === Math.floor(n / 2)) continue; if ((K === 'estate' || K === 'estatetower') && f === 1 && i === Math.floor(n / 2)) { /* the ajimez: a paired Gothic window */ M.box(wx - .55, fy + .7, z1 - .01, wx + .55, fy + 1.9, z1 + .03, [.07, .06, .05]); M.beam([wx, fy + .7, z1 + .05], [wx, fy + 1.9, z1 + .05], .07, .07, ash); tw3Arch(M, wx - .28, fy + 1.6, z1 + .06, .27, 1, ash, 6); tw3Arch(M, wx + .28, fy + 1.6, z1 + .06, .27, 1, ash, 6); continue; }
        const ww = Math.min(.36, h.W / n * .2); if (K !== 'rural') M.box(wx - ww - .12, fy + .6, z1 - .01, wx + ww + .12, fy + 1.82, z1 + .05, M.jit(h.red ? [.6, .32, .24] : ash, f + i, .06)); /* a dressed stone frame */ tw3Shutter(M, wx, fy + 1.2, z1, 1, ww, .42); }
      if (f === 2 && h.fam === 'flats' && T === 3) { M.box(cx - .4, fy + .5, z1 - .25, cx + .4, fy + 1.7, z1 + .02, [.12, .1, .08]); tw3Arch(M, cx, fy + 1.7, z1 + .04, .42, 1, ash, 8); M.box(cx - .4, fy + .5, z1 - .26, cx + .4, fy + 1.7, z1 - .2, [.32, .42, .6]); M.beam([cx, fy + .55, z1 - .12], [cx, fy + 1.3, z1 - .12], .3, .2, [.62, .2, .16]); M.beam([cx, fy + 1.3, z1 - .12], [cx, fy + 1.6, z1 - .12], .14, .14, [.86, .7, .56]); M.box(cx - .18, fy + 1.58, z1 - .14, cx + .18, fy + 1.62, z1 - .1, [.9, .76, .3]); M.box(cx - .05, fy + .55, z1 + .02, cx + .05, fy + .7, z1 + .12, [1, .8, .4], 2.5); M.box(cx - .5, fy + .45, z1, cx + .5, fy + .52, z1 + .14, ash); } /* the cofradía's saint in a niche */
      if (f === 1 && (K === 'urban' || K === 'rural') && h.W >= 4) cs3Balcony(M, cx - Math.min(1.6, h.W * .3), cx + Math.min(1.6, h.W * .3), fy + .1, z1, 1, s, h.lattice); }
    for (let f = 1; f < F; f++) tw3Shutter(M, x0, g + fh * f + 1.2, (z0 + z1) / 2, -1, .22, .32); }
  /* the door: a plank door under a beam for the poor, a stone portal for the town, a round arch of voussoirs with arms for the hidalgo */
  const dw = Math.min(1.0, h.W * .3), dx = x0 + (h.W >> 1) + .5, dang = h.dang || 0, shop = h.fam === 'row' && T === 3, patio = h.fam === 'block';
  const cant = h.red ? [.6, .32, .24] : ash; /* dressed red stone, as on the Casa del Corregidor (1545) and the Casa Riquel at La Laguna */
  if (K === 'estate' || K === 'estatetower') { M.box(dx - .8, g + .32, z1 - .02, dx + .8, g + 2.1, z1 + .02, [.07, .06, .05]); for (const sx of [-1, 1]) for (let y = g + .32, k = 0; y < g + 2.1; y += .32, k++) M.box(dx + sx * .8 - (sx > 0 ? 0 : .3) - (k % 2) * .08 * sx, y, z1 - .02, dx + sx * .8 + (sx > 0 ? .3 : 0) + (k % 2) * .08 * sx, y + .3, z1 + .1, M.jit(cant, k, .08)); tw3Arch(M, dx, g + 2.1, z1 + .04, .82, 1, cant, 12); tw3Arch(M, dx, g + 2.1, z1 + .02, 1.12, 1, cant, 14); cs3Door(M, dx - .37, g + .32, z1 + .02, .74, 1.95, dang); cs3Door(M, dx + .37, g + .32, z1 + .02, .74, 1.95, 0); for (let k = 0; k < 7; k++) M.box(dx - .55 + k * .18, g + 1.3, z1 + .1, dx - .5 + k * .18, g + 1.35, z1 + .13, TW3_IRON); cs3Arms(M, dx, g + 3.05, z1 + .02, 1, s); }
  else if (K === 'urban' || K === 'tower') { if (!(patio && h.patioBox)) { M.box(dx - dw / 2 - .16, g + .32, z1 - .02, dx - dw / 2, g + 2.2, z1 + .09, ash); M.box(dx + dw / 2, g + .32, z1 - .02, dx + dw / 2 + .16, g + 2.2, z1 + .09, ash); } if (!(patio && h.patioBox)) M.box(dx - dw / 2 - .2, g + 2.2, z1 - .02, dx + dw / 2 + .2, g + 2.42, z1 + .12, ash); if (!(patio && h.patioBox)) cs3Door(M, dx, g + .32, z1 + .03, dw, 1.86, dang);
    if (shop) { const sx0 = x0 + .3, sx1 = dx - dw / 2 - .3, sy0 = g + .85, sy1 = g + 1.95, Z = z1 + .012; if (sx1 - sx0 > 1) { /* a Castilian tienda: the shop window has two leaves, the lower let down as a counter, the upper propped up as an awning */
      M.box(sx0, sy0, z1 - .3, sx1, sy1, Z, [.1, .08, .06]); M.box(sx0 - .1, sy0 - .08, z1 - .02, sx1 + .1, sy0, z1 + .08, ash); M.box(sx0 - .1, sy1, z1 - .02, sx1 + .1, sy1 + .12, z1 + .1, ash); M.box(sx0 - .1, sy0, z1 - .02, sx0, sy1, z1 + .08, ash); M.box(sx1, sy0, z1 - .02, sx1 + .1, sy1, z1 + .08, ash); /* the opening in its stone frame */
      for (let x = sx0 + .1; x < sx1; x += .3) M.box(x, sy0 + .5, z1 - .28, x + .25, sy0 + .52, z1 - .05, [.4, .3, .2]); for (let i = 0; i < 5; i++) M.box(sx0 + .1 + i * .25, sy0 + .52, z1 - .25, sx0 + .28 + i * .25, sy0 + .75, z1 - .1, hx([.6, .4, .26], i + 5, .4)); /* a shelf of pots inside */
      M.box(sx0, sy0 - .05, Z, sx1, sy0, Z + .5, hx(CS3_P.door, 4, .15)); M.beam([sx0 + .1, g + .34, Z + .45], [sx0 + .1, sy0 - .05, Z + .45], .06, .06, CS3_P.door); M.beam([sx1 - .1, g + .34, Z + .45], [sx1 - .1, sy0 - .05, Z + .45], .06, .06, CS3_P.door); /* the counter leaf on its two props */
      M.quad([sx0, sy1, Z], [sx1, sy1, Z], [sx1, sy1 + .32, Z + .7], [sx0, sy1 + .32, Z + .7], hx(CS3_P.door, 7, .15)); M.quad([sx1, sy1 - .03, Z], [sx0, sy1 - .03, Z], [sx0, sy1 + .29, Z + .7], [sx1, sy1 + .29, Z + .7], [.2, .15, .12]); M.beam([sx0 + .1, sy0, Z + .02], [sx0 + .1, sy1 + .3, Z + .68], .04, .04, CS3_P.door); M.beam([sx1 - .1, sy0, Z + .02], [sx1 - .1, sy1 + .3, Z + .68], .04, .04, CS3_P.door); /* the awning leaf on its poles */
      const cx2 = (sx0 + sx1) / 2; M.beam([sx0 + .2, sy0, Z + .2], [sx0 + .2, sy0 + .3, Z + .2], .2, .2, [.58, .38, .24]); M.beam([sx0 + .45, sy0, Z + .3], [sx0 + .45, sy0 + .22, Z + .3], .16, .16, [.66, .46, .3]); /* oil jars */
      M.box(cx2 - .2, sy0, Z + .1, cx2 + .2, sy0 + .1, Z + .38, [.52, .2, .18]); M.box(cx2 - .18, sy0 + .1, Z + .12, cx2 + .18, sy0 + .18, Z + .36, [.3, .36, .52]); /* bolts of cloth, madder red and woad blue */
      M.beam([sx1 - .3, sy0, Z + .25], [sx1 - .3, sy0 + .4, Z + .25], .03, .03, TW3_IRON); M.beam([sx1 - .45, sy0 + .4, Z + .25], [sx1 - .15, sy0 + .4, Z + .25], .02, .02, TW3_IRON); M.box(sx1 - .5, sy0 + .22, Z + .2, sx1 - .4, sy0 + .24, Z + .3, [.7, .55, .2]); M.box(sx1 - .2, sy0 + .26, Z + .2, sx1 - .1, sy0 + .28, Z + .3, [.7, .55, .2]); /* the balance and its pans */
      for (let i = 0; i < 3; i++) M.beam([sx0 + .2 + i * .4, g + .34, Z + .75], [sx0 + .2 + i * .4, g + .7, Z + .75], .28, .28, i === 1 ? [.82, .78, .66] : [.48, .34, .2]); } } /* a sack of grain between two casks, set out beside the counter, clear of the door's swing */
    if (patio && h.patioBox) { const B = h.patioBox; tw3Arch(M, B.dx0, B.pt, z1 + .05, .78, 1, ash, 10); M.box(B.pa - .12, g + .32, z1 - .02, B.pa, B.pt, z1 + .1, ash); M.box(B.pb, g + .32, z1 - .02, B.pb + .12, B.pt, z1 + .1, ash); /* the zaguán: a dressed arch and jambs */
      for (const [x, sg] of [[B.pa + .02, 1], [B.pb - .02, -1]]) M.box(Math.min(x, x + sg * .07), g + .34, z1 - .8, Math.max(x, x + sg * .07), B.pt - .1, z1 - .06, hx(CS3_P.door, x, .2)); /* its two leaves folded back against the passage walls */
      for (let i = 0; i < 6; i++) M.box(B.pa + .05 + (i % 2) * .65, g + .32, B.fz + Math.floor(i / 2) * .37, B.pa + .65 + (i % 2) * .65, g + .345, B.fz + Math.floor(i / 2) * .37 + .34, hx([.56, .52, .46], i, .3)); /* flagstones in the passage */
      for (let i = 0; i < 40; i++) { const u = (i % 8) / 8, v = Math.floor(i / 8) / 5; M.box(B.ca + u * (B.cb - B.ca) + .02, g + .32, B.bz + v * (B.fz - B.bz) + .02, B.ca + (u + 1 / 8) * (B.cb - B.ca) - .02, g + .34 + (i % 3) * .004, B.bz + (v + .2) * (B.fz - B.bz) - .02, hx([.66, .6, .5], i, .3)); } /* the patio's cobbles */
      { const wx = B.dx0, wz = (B.bz + B.fz) / 2; for (let k = 0; k < 8; k++) { const a0 = k / 8 * 6.283, a1 = (k + 1) / 8 * 6.283; M.box(wx + Math.cos(a0) * .42 - .1, g + .32, wz + Math.sin(a0) * .42 - .1, wx + Math.cos(a0) * .42 + .1, g + .95, wz + Math.sin(a0) * .42 + .1, hx(CS3_P.stone, k, .3)); } M.box(wx - .34, g + .9, wz - .34, wx + .34, g + .93, wz + .34, [.12, .18, .22]); M.beam([wx - .45, g + .95, wz], [wx - .45, g + 1.9, wz], .06, .06, CS3_P.door); M.beam([wx + .45, g + .95, wz], [wx + .45, g + 1.9, wz], .06, .06, CS3_P.door); M.beam([wx - .5, g + 1.9, wz], [wx + .5, g + 1.9, wz], .06, .06, CS3_P.door); M.box(wx - .06, g + 1.3, wz - .06, wx + .06, g + 1.5, wz + .06, [.5, .38, .26]); } /* the well (aljibe) with its frame and bucket */
      for (const [x, z] of [[B.ca + .4, B.bz + .4], [B.cb - .4, B.bz + .4]]) { M.box(x - .22, g + .32, z - .22, x + .22, g + .8, z + .22, [.62, .38, .26]); cs3Leaves(M, [x, g + 1.15, z], .45, 14, x * 9, [.24, .42, .16], .5); } /* geraniums and basil in pots */
      for (let x = B.ca + .25; x < B.cb - .1; x += (B.cb - B.ca - .5) / 3) { M.beam([x, g + .32, B.fz - .25], [x, gTop - .38, B.fz - .25], .14, .14, CS3_P.door); M.box(x - .2, gTop - .5, B.fz - .45, x + .2, gTop - .38, B.fz - .05, CS3_P.door); } } /* the wooden posts and zapatas of the gallery round the patio */
    if (h.W >= 4) cs3Reja(M, x1 - Math.min(1.2, h.W * .25), g + 1.1, z1, 1, .7, .75); }
  else { M.box(dx - dw / 2 - .05, g + 2.0, z1 - .02, dx + dw / 2 + .05, g + 2.12, z1 + .07, TW3_DARKWOOD); cs3Door(M, dx, g + .36, z1 + .02, dw, Math.min(1.62, gTop - g - .5), dang); if (h.W >= 4) { tw3Shutter(M, x0 + .9, g + 1.45, z1, 1, .24, .32); tw3Poyo(M, x1 - 1.2, g + .3, z1, 1, Math.min(1.1, h.W * .25)); } }
  if (K === 'rural' && h.W >= 4) tw3Props(M, x0 + .9, g + .3, z1, 1, s);
  if (h.W >= 4) { tw3Shutter(M, cx + .9, g + 1.6, z0, -1, .22, .3); if (K !== 'tower' && !patio) { M.box(cx - 1.0, g + .34, z0 + .03, cx - .2, g + 1.9, z0 - .03, [.07, .06, .05]); tw3DoorMesh(M, cx - .6, g + .34, z0, -1, .75, 1.55); } } /* the back door to the corral */
  if (h.D >= 4) tw3Shutter(M, x1, g + 1.5, (z0 + z1) / 2, 1, .2, .28);
  /* the rural yard (casa terrera): cooking and eating were done outside, so a hearth under a little lean-to and a domed bread oven; with more
     means the house becomes an L, a wing under a single slope of loose tiles (teja vana) for the beasts, opening onto the yard */
  if (K === 'rural' && h.W >= 5 && h.D >= 4) { const kx = x1 + .4, kz = z1 - 1.6;
    M.box(kx, g - .02, kz - 1.0, kx + 1.6, g + .5, kz + .6, rub); M.box(kx + .2, g + .5, kz - .7, kx + 1.4, g + .9, kz + .3, [.2, .16, .12]); for (let i = 0; i < 4; i++) M.box(kx + .3 + i * .28, g + .9, kz - .5, kx + .5 + i * .28, g + 1.0, kz + .1, [.3, .2, .14]); /* the hearth and its pots */
    for (const z of [kz - 1.0, kz + .6]) M.beam([kx + 1.6, g, z], [kx + 1.6, g + 1.9, z], .1, .1, TW3_WOOD); M.quad([x1, g + 2.2, kz - 1.2], [kx + 1.8, g + 1.9, kz - 1.2], [kx + 1.8, g + 1.9, kz + .8], [x1, g + 2.2, kz + .8], poor ? [.58, .5, .34] : TW3_TILE2);
    const ox = x0 - 1.6, oz = z1 + 1.4; M.box(ox - .7, g - .02, oz - .7, ox + .7, g + .45, oz + .7, rub); for (let r = 0; r < 5; r++) { const rr = .62 * Math.cos(r / 5 * 1.4), yy = g + .45 + .62 * Math.sin(r / 5 * 1.4); M.box(ox - rr, yy, oz - rr, ox + rr, yy + .14, oz + rr, M.jit(lime, r, .05)); } M.box(ox - .22, g + .48, oz + .55, ox + .22, g + .8, oz + .62, [.08, .06, .05]); /* the horno, a dome of limed stone */
    if (T >= 2) { const wz0 = z0 - .2, wx1 = x0 - .2; M.box(wx1 - 2.6, g + .3, wz0 - 3.4, wx1, g + 2.0, wz0, M.jit(wallC, s + 11)); for (let i = 0; i < 18; i++) M.beam([wx1 - 2.8 + i * .17, g + 2.35, wz0 - 3.6], [wx1 - 2.8 + i * .17, g + 1.95, wz0 + .1], i % 2 ? .13 : .16, .06, M.jit(i % 2 ? TW3_TILE : TW3_TILE2, s + i, .2)); M.box(wx1 - 1.9, g + .3, wz0 - 3.42, wx1 - .7, g + 1.6, wz0 - 3.38, [.07, .06, .05]); } } /* the stable wing */
  /* roofs: straw for the poor, curved tiles for the rest; the towers get a pyramid of tiles; the hut a low hip of straw */
  const yr = wallTop + Math.min(1.6, Math.max(.9, h.D * .2));
  if (K === 'tower' || K === 'estatetower') { const tx0 = K === 'tower' ? x0 : x1 - Math.min(3.2, h.W * .4), tz0 = K === 'tower' ? z0 : z1 - Math.min(3.2, h.D * .4), tT = wallTop + (K === 'tower' ? .4 : fh), tcx = (tx0 + x1) / 2, tcz = (tz0 + z1) / 2, r = Math.max(x1 - tx0, z1 - tz0) / 2 + .25;
    if (K === 'estatetower') { M.box(tx0, wallTop - .1, tz0, x1, tT, z1, M.jit(ash, s + 8)); tw3Gable(M, x0, z0, z1, wallTop, yr, M.jit(wallC, s + 6), -1); tw3Gable(M, x1, z0, z1, wallTop, yr, M.jit(wallC, s + 7), 1); tw3Teja(M, x0 - .3, x1 + .3, z0 - .4, z1 + .4, wallTop - .1, yr, s); }
    for (let i = 0; i < 4 * Math.round(r * 2); i++) { const a = i / (4 * Math.round(r * 2)) * 6.283; M.box(tcx + Math.cos(a) * (r - .2) - .14, tT, tcz + Math.sin(a) * (r - .2) - .14, tcx + Math.cos(a) * (r - .2) + .14, tT + (i % 2 ? .45 : .2), tcz + Math.sin(a) * (r - .2) + .14, ash); } /* a crenellated parapet on corbels */
    for (const [a, b] of [[[-1, 1], [1, 1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[1, 1], [1, -1]]]) M.quad([tcx + a[0] * (r - .3), tT - .1, tcz + a[1] * (r - .3)], [tcx + b[0] * (r - .3), tT - .1, tcz + b[1] * (r - .3)], [tcx, tT + 1.0, tcz], [tcx, tT + 1.0, tcz], M.jit(CS3_P.tile, a[0] + b[1] + s, .1));
    for (const [x, z] of [[tx0, tcz], [x1, tcz]]) M.beam([x, tT - .3, z], [x + (x === x1 ? .5 : -.5), tT - .3, z], .12, .12, ash); /* spouts */ return M.V; }
  tw3Gable(M, x0, z0, z1, wallTop, yr, M.jit(gTop < wallTop ? lime : wallC, s + 6), -1); tw3Gable(M, x1, z0, z1, wallTop, yr, M.jit(gTop < wallTop ? lime : wallC, s + 7), 1);
  if (poor) { tw3Straw(M, x0 - .3, x1 + .3, z0 - .45, z1 + .45, wallTop - .15, yr + .15, s); cs3Fringe(M, x0 - .3, x1 + .3, wallTop - .3, z1 + .5, 1, s); cs3Fringe(M, x0 - .3, x1 + .3, wallTop - .3, z0 - .5, -1, s + 3); } else tw3Teja(M, x0 - .3, x1 + .3, z0 - .4, z1 + .4, wallTop - .1, yr, s);
  if (F >= 2 && (K === 'urban' || K === 'estate')) { const chx = x1 - .9; M.box(chx - .3, yr - .6, z0 + 1, chx + .3, yr + .9, z0 + 1.6, M.jit(lime, s + 9)); M.box(chx - .38, yr + .9, z0 + .92, chx + .38, yr + 1.0, z0 + 1.68, TW3_TILE2); } /* the chimney */
  if (K === 'rural' && h.D >= 4) { const bz = z0 - 2.4; M.box(x0 - .2, g, bz - .2, x1 + .2, g + 1.3, bz + .2, M.jit(wallC, s + 9)); for (let x = x0 - .3, i = 0; x < x1 + .3; x += .18, i++) M.beam([x, g + 1.44, bz - .26], [x, g + 1.44, bz + .26], i % 2 ? .14 : .18, .07, M.jit(i % 2 ? TW3_TILE : TW3_TILE2, s + i, .2)); } /* the corral wall */
  if (K === 'hut') { for (let i = 0; i < 6; i++) M.box(x0 - .3 + i * h.W / 5, wallTop + .1, z1 + .35, x0 - .1 + i * h.W / 5, wallTop + .35, z1 + .55, M.jit(rub, i, .3)); } /* stones holding the straw against the wind */
  return M.V; }
function cs3LotMesh(lot) { const p = cs3Plan(lot.plan); const h = Object.assign({ x: 0, z: 0, y: lot.y, W: lot.W, D: lot.D, seed: lot.id * 7 + 3, top: cs3Top(lot.plan), dang: lot.cs3d || 0 }, p); return tw3Xform(cs3Mesh(h), lot); }
/* names and themes in the book */
try { for (const [id, n] of Object.entries(CS3_NAME)) { const d = BP_DEF[id]; if (!d) continue; d.label0 = d.label0 || d.label; d.label = n; if (d.theme && CS3_THEME[d.theme]) d.theme = CS3_THEME[d.theme]; } } catch (e) { live3Err('cs3Names', e); }
try { for (const L of Object.values(LINS)) { if (L && L.name && CS3_THEME[L.name]) L.name = CS3_THEME[L.name]; } } catch (_) {}
/* finished lots: drawn with the Castilian meshes */
const CS3_RE = /^(cabin|leanto|rustic[1-5]|estate[1-4]|row[1-4]|flats[1-4]|nook[1-3]|pair[1-3]|croft[1-4]|long[1-3]|grange[12]|narrow[12]|terrace[1-3]|block[12])$/;
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { for (const lot of lots) { if (lot.state !== 'done' || !CS3_RE.test(lot.plan || '')) continue;
      const cells = hsCellsOf(lot).filter(i => world[i] && world[i] !== WATER);
      const sig = 'cs3lot:' + lot.id + ':' + lot.plan + ':' + lot.rot + ':' + cells.length + ':d' + Math.round((lot.cs3d || 0) * 6); if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, Float32Array.from(cs3LotMesh(lot))); } catch (err) { live3Err('cs3Lot', err); continue; } }
      r.push({ sig, lot: { id: 139900 + lot.id, x: lot.x - 3, z: lot.z - 4, W: lot.W + 6, D: lot.D + 9, rot: 0, y: lot.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); cs3Hit('skin'); } } catch (err) { live3Err('cs3LotSkins', err); } return r; }; } catch (e) { live3Err('cs3LotHook', e); }
try { houseSkinned = (old => function (lot) { if (lot && lot.state === 'done' && CS3_RE.test(lot.plan || '')) return false; return old.apply(this, arguments); })(houseSkinned); } catch (e) { live3Err('cs3Skinned', e); }
try { let acc = 0; HH.on('tick:after', function (dt) { acc += dt || 0; if (acc < 1) return; acc = 0; try { let n = 0; for (const l of lots) if (l.state === 'done' && CS3_RE.test(l.plan || '') && l.cs3k !== l.plan + l.rot) { l.cs3k = l.plan + l.rot; n++; }
    if (n) { worldVer++; HS.sig = ''; try { hsSync(true); } catch (_) {} } } catch (err) { live3Err('cs3LotNudge', err); } }, { id: 'live3/cs3LotNudge', owner: 'claudeA', order: 30414 }); } catch (e) { live3Err('cs3NudgeHook', e); }
try { bbSketch113 = (old => function (key, W, H) { const m = /^p:(.+)$/.exec(key || ''); if (!m || !CS3_RE.test(m[1])) return old.apply(this, arguments); const ck = key + '|' + W; if (BB113.sk.has(ck)) return BB113.sk.get(ck);
  try { const d = BP_DEF[m[1]], p = cs3Plan(m[1]); const V = cs3Mesh(Object.assign({ x: 0, z: 0, y: -1, W: d.W, D: d.D, seed: 13, top: cs3Top(m[1]) }, p)); const url = rd3Sketch(V, 10, W, H).toDataURL(); BB113.sk.set(ck, url); return url; } catch (err) { live3Err('cs3Sketch', err); return old.apply(this, arguments); } })(bbSketch113); } catch (e) { live3Err('cs3SketchHook', e); }
window.HOUSES_1193 = { CS3, mesh: cs3Mesh, plan: cs3Plan };
const CS3_DESC = {
  cabin: 'A choza: dry-stone walls laid without mortar, a low roof of straw held down with stones against the wind, one door. The first shelter of a family with nothing; a bed, a hearth and a door.',
  leanto: 'A ramada: four poles on stones and a roof of brushwood and palm fronds. Shade by day and somewhere dry to sleep.',
  rustic: ['A pajero: one room of earth on a footing of river stones, a straw roof, a corral for the goats. How most of the island lived.', 'A casa terrera: one storey on the ground, the walls limed white, a roof of curved clay tiles laid canal and cover, a poyo by the door.', 'Rammed-earth walls built in lifts in timber formwork (tapial), limed, under teja árabe, with a walled corral behind.', 'Two floors: a rubble ground floor for the animals and the store, the family above behind shutters, the Canarian wooden balcony over the door.', 'The farmer who prospered: two floors, the balcony of tea pine under its own little roof of tiles, a chimney, a walled corral.'],
  estate: ['A casa solariega: the family seat, ashlar quoins, a round-arched portal of long voussoirs with the arms over it.', 'A hidalgo’s house: the arched portal and its arms, a paired Gothic window on the noble floor, a tiled roof.', 'The principal house of the villa: three floors of stone and lime, the ajimez, the arms, a great studded door.', 'A casa-torre: the noble house with its tower, a crenellated parapet on corbels, spouts to throw the rain clear.'],
  row: ['A casa de vecinos: a narrow town house of two floors on a stone ground floor, a stone door frame, an iron reja on the street window.', 'Three floors over the street with a Canarian balcony and a stone door frame.', 'A merchant’s town house: the counting room behind the reja, the family above, a balcony and a chimney.', 'A regidor’s house: three floors, stone and lime, a balcony, and the means to show it.'],
  flats: ['A casa de vecindad: rooms let to several families round a stair, a stone ground floor, limed floors above.', 'Taller, more families, a balcony along the front.', 'The house of a cofradía: rooms for its members and a hall for its meetings.', 'A tower of rooms with a crenellated top, the way the old casas-torre stood in the towns.'],
  nook: ['A chozo: a hut of dry stone and straw just big enough for a bed.', 'The chozo, limed white.', 'The chozo built of rubble stone.'],
  pair: ['A casilla: a narrow hut on the ground.', 'The casilla, limed and tiled.', 'The casilla of rubble stone.'],
  croft: ['A labourer’s house: earth on a cobble footing, straw.', 'The same, limed.', 'The same with a tiled roof.', 'Two floors of rubble stone.'],
  long: ['A long house with the room and the store under one roof.', 'The long house with a hayloft.', 'The long house raised to two floors.'],
  grange: ['A granero: a long store barn of limed earth under tiles.', 'The granero of rubble stone, two floors.'],
  narrow: ['A narrow town house of two floors on a stone ground floor.', 'The narrow house raised to three floors with a balcony.'],
  terrace: ['Houses built in a row, wall to wall, two floors.', 'The row limed white.', 'The row in rubble stone.'],
  block: ['A casa de patio: rooms round an inner courtyard, three floors, a stone gate.', 'The great courtyard house of four floors.'] };
try { for (const id of Object.keys(CS3_NAME)) { const d = BP_DEF[id]; if (!d) continue; const m = /^([a-z]+)(\d)$/.exec(id), D = CS3_DESC[id] || (m && CS3_DESC[m[1]] && CS3_DESC[m[1]][+m[2] - 1]); if (D) { d.desc0 = d.desc0 || d.desc; d.desc = D; } } } catch (e) { live3Err('cs3Desc', e); }
bbSections113 = (old => function (tab) { const r = old.apply(this, arguments); try { for (const s of r) s.title = ({ 'Shelters & cabins': 'Chozas y ramadas', 'Dense housing': 'Casas de la villa', 'Island round houses': 'Island round houses' }[s.title] || CS3_THEME[s.title] || s.title); } catch (_) {} return r; })(bbSections113);

/* doors: the drawn leaf follows the real door. It eases open over about 0.7 s when someone comes to it, and stays shut when the door has
   been closed with "Open or close". The skin is rebuilt in six steps while it swings. */
try { let acc = 0; HH.on('tick:after', function (dt) { dt = dt || 0; acc += dt; try { let ch = 0; for (const l of lots) { if (l.state !== 'done' || !CS3_RE.test(l.plan || '') || l.plan === 'leanto') continue; const dx = l.x + l.W / 2 - P.x, dz = l.z + l.D / 2 - P.z; if (dx * dx + dz * dz > 900) continue;
      let dp = l._cs3door; if (!dp || !props.includes(dp)) dp = l._cs3door = props.find(p => p.tid === 'door' && p.lot === l.id) || null; if (!dp) continue;
      const near = Math.hypot(dp.cx - P.x, dp.cz - P.z) < 1.7 || villagers().some(e => !e.dead && Math.abs(e.x - dp.cx) < 1.3 && Math.abs(e.z - dp.cz) < 1.3), target = dp.open105 === false ? 0 : near ? 1 : 0, cur = l.cs3d || 0;
      if (Math.abs(target - cur) > .001) { const nv = cur + Math.sign(target - cur) * Math.min(Math.abs(target - cur), dt / .7); const step = Math.round(nv * 6) !== Math.round(cur * 6); l.cs3d = nv; if (step) ch++; } }
    if (ch) { HS.sig = ''; try { hsSync(true); } catch (_) {} } } catch (err) { live3Err('cs3Door', err); } }, { id: 'live3/cs3door', owner: 'claudeA', order: 30415 }); } catch (e) { live3Err('cs3DoorHook', e); }
/* smoke from an occupied hearth: a few soft wisps over the chimney only while the fire is in (mornings, evenings, the cold months),
   lifted, then carried sideways and faded as they widen */
function cs3Chimney(l) { const p = cs3Plan(l.plan); if (!p || !(p.F >= 2 && (p.kind === 'urban' || p.kind === 'estate'))) return null; const top = cs3Top(l.plan), g = l.y + 1, wallTop = g + Math.max(2.4, (top + 1) * .7), yr = wallTop + Math.min(1.6, Math.max(.9, l.D * .2));
  const v = tw3Xform([l.W - .9, yr + 1.05, 1.3, 0, 1, 0, 0, 0, 0, 0], l); return [v[0], v[1], v[2]]; }
try { const old = smokeDraw; smokeDraw = function (sk, amb, fogNear, fogFar, fogCol) { old.apply(this, arguments); try { if (S.reduce) return; const lit = tod < .34 || tod > .72 || (typeof seasonName === 'function' && /Winter/.test(seasonName()));
    if (!lit) return; if (!CS3.occT || t0cs3() - CS3.occT > 5) { CS3.occT = t0cs3(); CS3.occ = new Set(lots.filter(l => l.state === 'done' && CS3_RE.test(l.plan || '') && residentsOf(l).length).map(l => l.id)); } const L = lots.filter(l => CS3.occ.has(l.id) && !l.debt); if (!L.length) return; const t = performance.now() / 1000;
    gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, crownBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, sk.sc); gl.uniform1f(progE.u.uSkyLevel, sk.lvl); gl.uniform1f(progE.u.uAmb, amb); gl.uniform1f(progE.u.uSunF, 1); gl.uniform1f(progE.u.uBL, 0); gl.uniform1f(progE.u.uEmit, 0); setFogU(progE, fogNear, fogFar, fogCol);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (const l of L) { const c = l._cs3ch || (l._cs3ch = cs3Chimney(l)); if (!c) continue; if (Math.hypot(c[0] - camEx, c[2] - camEz) > 70) continue; const sd = hsHash(l.id);
      for (let k = 0; k < 4; k++) { const ph = ((t * .3 + k / 4 + sd) % 1), r = .12 + ph * .45, lift = Math.min(1, ph * 2.2); setTRS(tA, c[0] + Math.sin(t * .6 + k + sd * 6) * .15 * ph + Math.max(0, ph - .35) * 1.4, c[1] + .2 + lift * 1.6 + ph * .6, c[2] + Math.max(0, ph - .35) * .5, 0, r, r * .8, r);
        gl.uniformMatrix4fv(progE.u.uModel, false, tA); gl.uniform4f(progE.u.uColor, .9, .9, .92, (1 - ph) * .4); gl.drawArrays(gl.TRIANGLES, 0, crownV.length / 6); } }
    gl.depthMask(true); gl.disable(gl.BLEND); cs3Hit('smoke'); } catch (err) { live3Err('cs3Smoke', err); } }; } catch (e) { live3Err('cs3SmokeHook', e); }
function t0cs3() { return performance.now() / 1000; }

/* ===== b9_trees.js: the settlers' trees (29 Nov, Jessie: "research European trees that come from the corresponding areas and make sure
   those grow in the villages of the settlers") =====
   People carried the trees of home with them, or planted the island's nearest equivalents, and a village is read by its trees as much as
   by its roofs:
   - The English: the hedgerow elm (the English elm, Ulmus minor 'Atinia', the tree of every English field boundary until Dutch elm
     disease), oak standards in the hedges, an orchard of apples behind the cottages, a pollarded willow at the water. Yew is the
     churchyard tree; with no church at the Hard it stands by the barracks gate, where the dead will be buried.
   - The Normans: the cider orchard (the "clos masure" of the Pays de Caux is an orchard of standard apple trees round the house, closed by
     high earth banks planted with beech and oak); a pear for perry.
   - The Gascons, Saintongeais and the Rouergue (the Maison de Jeanne country): the sweet chestnut, the "bread tree" of the Massif Central
     uplands, dried and ground for flour; the walnut, for oil and wood; the fig against the south wall of the logis.
   - The Castilians: they planted chestnuts on Tenerife after the conquest (the old chestnut groves of Acentejo and La Orotava), figs and
     almonds by the house; the drawn trees here give Santa María its figs and chestnuts.
   - The people from the mainland: the tamarind (the game already has them plant tamarind seed for the grove spirit) and the oil palm,
     whose seed came across the Atlantic with the enslaved to Bahia, where dendê became the cooking oil of Afro-Brazilian food.
   Each is drawn as its own tree, with the same tools as the island trees (tube trunks, lumped crowns, single leaves near the camera). */
const EU3 = { hits: {} };
function eu3Hit(k) { EU3.hits[k] = (EU3.hits[k] || 0) + 1; }
Object.assign(TSP, {
  chestnut3: { n: 'Sweet Chestnut', cost: 4, h: [7, 9], bark: [.36, .27, .2], tw: 1.6, sap: .4, pal: [[.3, .48, .16], [.22, .4, .12], [.62, .44, .12], [.42, .3, .16]] },
  walnut3: { n: 'Walnut', cost: 4, h: [7, 9], bark: [.6, .58, .54], tw: 1.2, sap: .4, pal: [[.42, .56, .22], [.34, .48, .18], [.66, .56, .2], [.5, .44, .3]] },
  elm3: { n: 'English Elm', cost: 3, h: [9, 12], bark: [.34, .3, .26], tw: 1.2, sap: .45, pal: [[.22, .4, .14], [.18, .34, .12], [.6, .52, .14], [.4, .32, .2]] },
  yew3: { n: 'Yew', cost: 4, h: [5, 7], bark: [.5, .28, .2], tw: 1.6, sap: .3, ev: 1, pal: [[.1, .2, .1], [.1, .2, .1], [.1, .2, .1], [.1, .2, .1]] },
  fig3: { n: 'Fig', cost: 3, h: [3.5, 5], bark: [.62, .62, .58], tw: .9, sap: .3, pal: [[.36, .52, .22], [.3, .46, .18], [.5, .52, .2], [.46, .44, .36]] },
  apple3: { n: 'Cider Apple', cost: 3, h: [4.5, 6], bark: [.4, .34, .28], tw: 1.0, sap: .4, pal: [[.34, .5, .2], [.28, .44, .16], [.58, .48, .16], [.42, .34, .22]] },
  tamarind3: { n: 'Tamarind', cost: 4, h: [7, 9], bark: [.32, .28, .24], tw: 1.2, sap: .3, ev: 1, pal: [[.24, .42, .16], [.24, .42, .16], [.24, .42, .16], [.24, .42, .16]] },
  willow3: { n: 'Pollard Willow', cost: 3, h: [5, 6], bark: [.4, .36, .3], tw: 1.2, sap: .5, pal: [[.5, .6, .44], [.46, .56, .4], [.62, .6, .3], [.44, .4, .3]] },
  oilpalm3: { n: 'Oil Palm', cost: 4, h: [7, 9], bark: [.36, .3, .22], tw: 1.1, sap: .3, ev: 1, pal: [[.2, .4, .14], [.2, .4, .14], [.2, .4, .14], [.2, .4, .14]] }
});
/* a broadleaf: trunk with flare and its own bark, limbs as curved tubes, the crown as rough lumps at the limb tips with single leaves on the
   near version and fruit where the species bears it */
function eu3Broad(s0, seed, lite, K) {
  const rnd = k => hash81(Math.floor(seed * 1000) + K.salt, k, 731), TH = K.trunkH;
  const s = shade119(s0, (x, y, z) => y > TH ? cl119(.5 + Math.hypot(x, z) * .1 + (y - TH) * .06) : cl119(.62 + y * .1));
  const tr = []; for (let i = 0; i <= 7; i++) { const t = i / 7; tr.push({ p: [Math.sin(t * 2.6 + seed * 5) * K.lean * t, t * TH, Math.cos(t * 2.1 + seed * 3) * K.lean * .6 * t], r: K.r0 * (1 - t * .38) * (i === 0 ? 1.25 : 1) }); }
  if (K.stems) { for (let i = 0; i < K.stems; i++) { const a = i / K.stems * 6.2832 + seed * 3, sp = K.stemSpread || .5, P = []; for (let q = 0; q <= 6; q++) { const t = q / 6; P.push({ p: [Math.cos(a) * (K.r0 * .6 + sp * t), t * TH * (.85 + rnd(60 + i) * .3), Math.sin(a) * (K.r0 * .6 + sp * t)], r: K.r0 * .55 * (1 - t * .4) }); } tube82(s, P, { seg: lite ? 5 : 9, col: K.bark }); } } /* several stems from the ground: fig */
  else if (K.columns && !lite) { for (let i = 0; i < K.columns; i++) { const a = i / K.columns * 6.2832 + seed, P = []; for (let q = 0; q <= 6; q++) { const t = q / 6; P.push({ p: [Math.cos(a) * K.r0 * (.75 - t * .35), t * TH * 1.05, Math.sin(a) * K.r0 * (.75 - t * .35)], r: K.r0 * (.42 - t * .1) * (q === 0 ? 1.3 : 1) }); } tube82(s, P, { seg: 8, col: K.bark, rf: (aa, t) => 1 + .14 * Math.abs(Math.sin(aa * 4 + i)) }); }
    lump82(s, { x: 0, y: TH * .45, z: 0, rx: K.r0 * .5, ry: TH * .5, rz: K.r0 * .5, seg: 8, ring: 5, seed: 3, col: () => [.08, .05, .04] }); } /* an ancient yew: fused columns of living wood round a dark hollow */
  else tube82(s, tr, { seg: lite ? 6 : 12, col: K.bark, rf: K.rf || ((a, t) => 1 + .05 * Math.sin(a * 5 + t * 9)) });
  if (!lite) for (let i = 0; i < 4; i++) { const a = i * 1.5708 + seed * 2, b = [Math.cos(a) * K.r0 * .6, .3, Math.sin(a) * K.r0 * .6], e = [Math.cos(a) * K.r0 * 1.9, -.05, Math.sin(a) * K.r0 * 1.9]; tube82(s, path119(b, [(b[0] + e[0]) / 2, .14, (b[2] + e[2]) / 2], e, 3, K.r0 * .32, K.r0 * .08), { seg: 6, col: K.bark }); } /* root flare */
  const top = tr[tr.length - 1].p, tips = [];
  if (K.pollard) { lump82(s, { x: top[0], y: TH + .15, z: top[2], rx: K.r0 * 1.3, ry: K.r0 * .9, rz: K.r0 * 1.3, seg: 9, ring: 6, rough: .7, seed: seed * 3, col: (q, n) => mix82([.26, .23, .19], [.46, .42, .34], vn82(q[0] * 9, q[1] * 9, q[2] * 9)) }); /* the swollen head cut back every few years */
    for (let i = 0; i < (lite ? 10 : 34); i++) { const a = i * 2.39996 + seed, r = K.r0 * (.4 + rnd(i) * .8), b0 = [top[0] + Math.cos(a) * r, TH + .3, top[2] + Math.sin(a) * r], L = 2.0 + rnd(50 + i) * 1.6, e = [b0[0] + Math.cos(a) * L * .22, b0[1] + L, b0[2] + Math.sin(a) * L * .22];
      tube82(s, [{ p: b0, r: .035 }, { p: e, r: .012 }], { seg: 4, col: () => [.42, .36, .2] }); if (!lite) for (let q = 0; q < 14; q++) { const t = .2 + q * .055, pq = [b0[0] + (e[0] - b0[0]) * t, b0[1] + (e[1] - b0[1]) * t, b0[2] + (e[2] - b0[2]) * t]; blade82(s, { p: pq, d: nrm82([Math.cos(a + q * 2.4), .45, Math.sin(a + q * 2.4)]), len: K.leaf.len, w: K.leaf.w, seg: 2, droop: .2, c0: K.dark, c1: K.hi, upN: .5 }); } else blade82(s, { p: e, d: [0, 1, 0], len: .8, w: .25, seg: 1, c0: K.dark, c1: K.light }); }
    return; }
  for (let i = 0; i < K.limbs; i++) {
    const a = i / K.limbs * 6.2832 + rnd(i) * .9, L = K.spread * (.72 + rnd(10 + i) * .5), y0 = TH * (K.fork || .82) + (rnd(20 + i) - .5) * .6;
    const b = [top[0] * .8, y0, top[2] * .8], e = [b[0] + Math.cos(a) * L, y0 + L * K.up + rnd(30 + i) * K.up * 1.4, b[2] + Math.sin(a) * L], m = [b[0] + Math.cos(a) * L * .35, y0 + L * K.up * .75 + (K.arch || 0), b[2] + Math.sin(a) * L * .35];
    tube82(s, path119(b, m, e, lite ? 3 : 7, K.r0 * .5, K.r0 * .1), { seg: lite ? 4 : 8, col: K.bark }); tips.push(e);
    if (!lite) for (let j = 0; j < 2; j++) { const t = .5 + j * .22, c = bez119(b, m, e, t), ba = a + (j ? .9 : -.9), l2 = L * .45, tp = [c[0] + Math.cos(ba) * l2, c[1] + l2 * K.up * 1.2 + .2, c[2] + Math.sin(ba) * l2];
      tube82(s, [{ p: c, r: K.r0 * .16 }, { p: add119(mul119(add119(c, tp), .5), [0, .12, 0]), r: K.r0 * .1 }, { p: tp, r: K.r0 * .05 }], { seg: 5, col: K.bark }); tips.push(tp); }
  }
  if (K.mid) tips.push([top[0], TH + K.spread * K.up * 1.6 + K.crownR * .4, top[2]]);
  if (K.tiers) for (const [f, off, n] of K.tiers) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + f * 9 + seed * 4, c = [Math.cos(a) * off, TH * f, Math.sin(a) * off]; tube82(s, [{ p: [0, TH * f - .3, 0], r: K.r0 * .3 }, { p: c, r: K.r0 * .12 }], { seg: 5, col: K.bark }); tips.push(c); }
  let k = 0;
  for (const tp of tips) {
    const R = K.crownR * (.75 + rnd(80 + k) * .45), c = [tp[0], tp[1] + R * .2, tp[2]], sq = K.squash || .78;
    lump82(s, { x: c[0], y: c[1], z: c[2], rx: R * (lite ? .86 : .8), ry: R * (lite ? .86 : .8) * sq, rz: R * (lite ? .86 : .8), seg: lite ? 8 : 10, ring: lite ? 5 : 6, rough: K.rough || .45, seed: k * 5 + seed * 9, ...(K.airy && !lite ? { rx: R * .55, ry: R * .55 * sq, rz: R * .55 } : {}),
      col: (q, n) => { const sp = vn82(q[0] * 7 + k, q[1] * 7, q[2] * 7); let cc = mix82(K.dark, K.light, cl119(Math.max(0, n[1]) * .55 + sp * .45)); if (sp < .22) cc = scl82(cc, .7); return cc; } });
    const N = lite ? 16 : K.leaves || 90;
    for (let i = 0; i < N; i++) {
      const u = hash81(k * 31 + 7, i, 3), v = hash81(k * 17 + 3, i, 5), th = Math.acos(1 - 1.7 * u), ph = v * 6.2832, nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const rr = .74 + hash81(i, k, 15) * .26, p = [c[0] + nn[0] * R * rr, c[1] + nn[1] * R * rr * sq, c[2] + nn[2] * R * rr], d = nrm82([nn[0] + (hash81(i, k, 9) - .5), nn[1] * .5 + (K.droopUp != null ? K.droopUp : .2), nn[2] + (hash81(i, k, 11) - .5)]);
      const g = hash81(i, k, 13), sun = Math.max(0, nn[1] * .6 + nn[0] * .3) * rr, c0 = mix82(scl82(K.dark, 1.1), K.light, sun * .6), c1 = mix82(K.light, K.hi || K.light, sun * (.6 + g * .5));
      if (lite) { blade82(s, { p, d, len: K.leaf.len * 2.2, w: K.leaf.w * 2.6, droop: .1, seg: 1, c0: scl82(c0, .85), c1, upN: .6 }); continue; }
      if (K.leaf.pinnate && i % 4 === 0) { for (let q = 0; q < 5; q++) { const pq = [p[0] + d[0] * q * .07, p[1] + d[1] * q * .07, p[2] + d[2] * q * .07]; for (const sd of [-1, 1]) blade82(s, { p: pq, d: nrm82([d[0] + sd * d[2] * 1.4, d[1] - .2, d[2] - sd * d[0] * 1.4]), len: K.leaf.len, w: K.leaf.w, seg: 1, shape: 'leaf', droop: .1, c0, c1, upN: .6 }); } continue; }
      if (i % 3 === 0) leaf119(s, { p, d, len: K.leaf.len * (1 + g * .3), w: K.leaf.w, seg: 2, cols: 5, droop: K.leaf.droop || .08, roll: (g - .5) * 1.4, c0, c1, vein: K.leaf.vein || [.6, .7, .4], ink: [.03, .05, .02], inkK: .7, upN: .6, shape: K.leaf.shape });
      else blade82(s, { p, d, len: K.leaf.len * (1 + g * .3), w: K.leaf.w, droop: K.leaf.droop || .08, roll: (g - .5) * 1.4, seg: 2, shape: 'leaf', c0: scl82(c0, .85), c1, upN: .6 });
    }
    if (K.fruit && !lite) for (let i = 0; i < K.fruit.n; i++) { const u = hash81(k, i, 41), v = hash81(k, i, 43), ph = v * 6.2832, th = Math.acos(1 - 1.4 * u), nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const p = [c[0] + nn[0] * R * .66, c[1] + nn[1] * R * .5 - .05, c[2] + nn[2] * R * .66]; K.fruit.draw(s, p, i + k * 7); }
    k++;
  }
}
const EU3_SPEC = { /* shaped from Jessie's photo guide (29 Nov): Powderham elm, Phillips Orchard, churchyard yews, the Siete Pernadas chestnut at Aguamansa, open-grown walnut and fig, tamarind and oil palm from IDtools/UF-IFAS */
  chestnut3: { H: 8, salt: 11, trunkH: 2.1, r0: .5, lean: .2, limbs: 8, spread: 2.7, up: .55, arch: .35, crownR: 1.75, squash: .86, mid: 1, tiers: [[1.35, 1.2, 4]], dark: [.08, .2, .06], light: [.22, .42, .12], hi: [.44, .6, .2],
    bark: (p, n, t, a) => { const sp = Math.sin((a || 0) * 7 + p[1] * 3.2); return mix82([.26, .2, .16], [.5, .42, .34], sp * .5 + .5); }, rf: (a, t) => 1 + .1 * Math.sin(a * 7 + t * 14), /* spiral-fissured bark; old limbs reaching far past the trunk, as at Siete Pernadas */
    leaf: { len: .24, w: .045, vein: [.66, .74, .4] }, leaves: 100,
    fruit: { n: 9, draw: (s, p, i) => { const open = i % 3 === 0; lump82(s, { x: p[0], y: p[1], z: p[2], rx: .075, ry: .065, rz: .075, seg: 6, ring: 4, rough: .9, seed: i, col: (q, n) => mix82([.5, .58, .16], [.76, .8, .32], Math.max(0, n[1])) });
      for (let j = 0; j < 7; j++) blade82(s, { p, d: nrm82([Math.cos(j * 1.1), .3 + (j % 3) * .2, Math.sin(j * 1.1)]), len: .08, w: .005, seg: 1, c0: [.52, .6, .22], c1: [.8, .82, .42] });
      if (open) for (let j = 0; j < 2; j++) lump82(s, { x: p[0] + (j ? .03 : -.03), y: p[1] + .04, z: p[2] + .05, rx: .03, ry: .032, rz: .022, seg: 6, ring: 4, seed: j + i, col: (q, n) => mix82([.3, .14, .06], [.62, .36, .16], Math.max(0, n[1])) }); } } }, /* the burr split open round two glossy nuts */
  walnut3: { H: 8, salt: 13, trunkH: 2.1, r0: .36, lean: .18, limbs: 5, spread: 2.6, up: .45, arch: .3, crownR: 1.5, squash: .74, dark: [.16, .28, .09], light: [.38, .52, .18], hi: [.58, .7, .3],
    bark: (p, n, t, a) => { const r = Math.abs(Math.sin((a || 0) * 9 + vn82(p[0] * 2, p[1] * .8, p[2] * 2) * 3)); return mix82([.34, .33, .3], [.6, .58, .54], r); }, rf: (a, t) => 1 + .06 * Math.abs(Math.sin(a * 9)), /* long ridges, grey */
    leaf: { len: .1, w: .045, pinnate: 1 }, leaves: 80,
    fruit: { n: 7, draw: (s, p, i) => { lump82(s, { x: p[0], y: p[1], z: p[2], rx: .05, ry: .055, rz: .05, seg: 6, ring: 4, seed: i, col: (q, n) => mix82([.34, .48, .16], [.56, .68, .3], Math.max(0, n[1])) }); if (i % 3 === 0) lump82(s, { x: p[0] + .025, y: p[1] + .01, z: p[2] + .03, rx: .028, ry: .032, rz: .026, rough: .6, seg: 6, ring: 4, seed: i + 5, col: (q, n) => mix82([.4, .3, .18], [.62, .5, .32], Math.max(0, n[1])) }); } } }, /* green husks, one split on the brown shell */
  elm3: { H: 11, salt: 17, trunkH: 4.6, r0: .44, lean: .12, limbs: 6, spread: 1.6, up: .95, fork: .7, crownR: 1.75, squash: .92, mid: 1, rough: .55, dark: [.08, .18, .06], light: [.2, .36, .12], hi: [.34, .5, .18],
    tiers: [[.34, 1.35, 4], [.52, 1.7, 5], [.74, 1.5, 4], [.92, 1.0, 3]], /* the crown swells at several heights up the trunk, as in the Powderham elm */
    bark: (p, n, t, a) => { const r = Math.abs(Math.sin((a || 0) * 11 + vn82(p[0] * 3, p[1] * 2, p[2] * 3) * 3)); return mix82([.22, .19, .16], [.44, .39, .32], r); }, rf: (a, t) => (1 + .09 * Math.abs(Math.sin(a * 11))) * (t < .12 ? 1.3 - t * 2.5 : 1), /* deeply ridged; a broad old base */
    leaf: { len: .11, w: .07, shape: 'oval' }, leaves: 110 },
  yew3: { H: 6, salt: 19, trunkH: 1.4, r0: .7, lean: .05, limbs: 7, spread: 1.5, up: .6, crownR: 1.6, squash: .95, mid: 1, rough: .3, columns: 5, dark: [.03, .08, .04], light: [.08, .18, .08], hi: [.16, .28, .12],
    bark: (p, n, t, a) => { const pe = vn82(p[0] * 9, p[1] * 4, p[2] * 9); return pe > .55 ? mix82([.62, .3, .2], [.76, .44, .3], pe) : mix82([.36, .2, .16], [.52, .3, .22], pe); }, /* fluted, peeling red */
    leaf: { len: .07, w: .014, droop: .02 }, leaves: 150, droopUp: .05,
    fruit: { n: 12, draw: (s, p, i) => { lump82(s, { x: p[0], y: p[1], z: p[2], rx: .024, ry: .026, rz: .024, seg: 6, ring: 4, seed: i, col: (q, n) => n[1] > .7 ? [.12, .1, .08] : [.86, .12, .12] }); } } }, /* the red aril, open at the end on the dark seed */
  fig3: { H: 4, salt: 23, trunkH: 1.0, r0: .2, lean: .3, stems: 4, stemSpread: .6, limbs: 6, spread: 1.7, up: .45, crownR: .9, squash: .7, dark: [.16, .3, .1], light: [.34, .5, .18], hi: [.5, .64, .28],
    bark: (p, n) => mix82([.56, .57, .54], [.74, .74, .7], vn82(p[0] * 9, p[1] * 9, p[2] * 9)), leaf: { len: .26, w: .22, shape: 'oval', droop: .2 }, leaves: 50,
    fruit: { n: 6, draw: (s, p, i) => lump82(s, { x: p[0], y: p[1], z: p[2], rx: .045, ry: .06, rz: .045, seg: 6, ring: 4, seed: i, col: (q, n) => mix82([.28, .14, .24], [.5, .3, .42], Math.max(0, n[1])) }) } },
  apple3: { H: 5, salt: 29, trunkH: 2.0, r0: .2, lean: .25, limbs: 6, spread: 2.0, up: .32, arch: .25, crownR: .95, squash: .66, fork: .95, dark: [.12, .26, .08], light: [.3, .46, .16], hi: [.48, .62, .26], /* a standard: forks high enough to walk under, daylight below the canopy */
    bark: (p, n) => mix82([.3, .26, .22], [.48, .42, .36], vn82(p[0] * 7, p[1] * 3, p[2] * 7)), rf: (a, t) => 1 + .12 * Math.sin(a * 3 + t * 8), leaf: { len: .1, w: .05, shape: 'oval' }, leaves: 80,
    fruit: { n: 10, draw: (s, p, i) => lump82(s, { x: p[0], y: p[1], z: p[2], rx: .05, ry: .046, rz: .05, seg: 6, ring: 4, seed: i, col: (q, n) => i % 3 ? mix82([.62, .1, .06], [.86, .3, .14], Math.max(0, n[1])) : mix82([.56, .6, .16], [.8, .76, .3], Math.max(0, n[1])) }) } },
  tamarind3: { H: 8, salt: 31, trunkH: 2.2, r0: .36, lean: .2, limbs: 7, spread: 2.3, up: .5, crownR: 1.4, mid: 1, tiers: [[1.5, 1.1, 4]], squash: .76, rough: .6, dark: [.1, .22, .07], light: [.26, .44, .16], hi: [.42, .58, .24], airy: 1, /* an airy rounded canopy of fine leaflets */
    bark: (p, n) => mix82([.2, .18, .16], [.38, .34, .3], Math.abs(Math.sin(p[1] * 9 + vn82(p[0] * 5, 0, p[2] * 5) * 4))), leaf: { len: .045, w: .016, pinnate: 1 }, leaves: 120,
    fruit: { n: 8, draw: (s, p, i) => tube82(s, [{ p, r: .022 }, { p: [p[0] + .04, p[1] - .1, p[2]], r: .028 }, { p: [p[0] + .02, p[1] - .2, p[2] + .03], r: .026 }, { p: [p[0] - .02, p[1] - .27, p[2] + .02], r: .018 }], { seg: 5, col: () => [.52, .38, .24] }) } }, /* curved brown pods */
  willow3: { H: 6, salt: 37, trunkH: 2.0, r0: .38, lean: .08, limbs: 0, spread: .1, up: 1, crownR: .7, squash: 1.4, pollard: 1, dark: [.3, .4, .26], light: [.5, .6, .44], hi: [.66, .74, .6],
    bark: (p, n, t, a) => mix82([.3, .27, .22], [.5, .46, .38], Math.abs(Math.sin((a || 0) * 8 + p[1] * 2))), rf: (a, t) => 1 + .1 * Math.abs(Math.sin(a * 8)) + (t > .85 ? (t - .85) * 4 : 0), leaf: { len: .34, w: .07 }, leaves: 70 } /* a pollard: a short thick trunk, a swollen head, straight rods growing up from it */
};

function eu3OilPalm(s0, seed, lite) { /* trunk shingled with the bases of cut fronds, a crown of long arching pinnate fronds, bunches of orange-red fruit */
  const H = 5.6, rnd = k => hash81(Math.floor(seed * 1000) + 37, k, 733), s = shade119(s0, (x, y, z) => y > H - 1 ? cl119(.6 + Math.hypot(x, z) * .12) : cl119(.7 + y * .03));
  const tr = []; for (let i = 0; i <= 8; i++) { const t = i / 8; tr.push({ p: [Math.sin(t * 2 + seed * 4) * .3 * t, t * H, Math.cos(t * 1.7) * .2 * t], r: .36 - t * .06 }); } tube82(s, tr, { seg: lite ? 6 : 10, col: (p, n) => mix82([.28, .22, .16], [.44, .36, .24], vn82(p[0] * 6, p[1] * 6, p[2] * 6)) });
  if (!lite) for (let y = H * .45; y < H - .2; y += .28) for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832 + y * 1.7, c = bez119(tr[0].p, tr[4].p, tr[8].p, y / H), r = .27 - y / H * .05;
    tube82(s, [{ p: [c[0] + Math.cos(a) * r * .8, c[1], c[2] + Math.sin(a) * r * .8], r: .045 }, { p: [c[0] + Math.cos(a) * (r + .14), c[1] + .12, c[2] + Math.sin(a) * (r + .14)], r: .03 }], { seg: 4, col: () => [.36, .3, .2] }); } /* old frond bases */
  const top = tr[8].p, N = lite ? 16 : 30;
  for (let f = 0; f < N; f++) { const a = f * 2.39996 + seed, up = .2 + (f % 3) * .22, L = 4.2 + rnd(f) * 1.1, b = [top[0], top[1] + .1, top[2]], m = [b[0] + Math.cos(a) * L * .45, b[1] + L * up * .9, b[2] + Math.sin(a) * L * .45], e = [b[0] + Math.cos(a) * L, b[1] + L * up - 1.6, b[2] + Math.sin(a) * L];
    tube82(s, path119(b, m, e, lite ? 3 : 7, .04, .012), { seg: 3, col: () => [.34, .44, .16] });
    const n = lite ? 6 : 20; for (let q = 1; q < n; q++) { const t = q / n, p = bez119(b, m, e, t), tg = nrm82([e[0] - b[0], 0, e[2] - b[2]]); for (const sd of [-1, 1]) { const d = nrm82([-tg[2] * sd + tg[0] * .3, -.25 - (f % 2) * .2, tg[0] * sd + tg[2] * .3]);
        blade82(s, { p, d, len: .55 * (1 - Math.abs(t - .45)), w: .03, droop: .25, seg: lite ? 1 : 2, c0: [.12, .26, .08], c1: [.3, .5, .16], upN: .5 }); } } }
  if (!lite) for (let b = 0; b < 3; b++) { const a = b * 2.1 + seed; lump82(s, { x: top[0] + Math.cos(a) * .3, y: top[1] - .35, z: top[2] + Math.sin(a) * .3, rx: .22, ry: .26, rz: .22, seg: 8, ring: 6, rough: .7, seed: b, col: (q, n) => { const k = vn82(q[0] * 30, q[1] * 30, q[2] * 30); return k > .5 ? [.86, .3, .06] : mix82([.2, .08, .06], [.6, .16, .06], Math.max(0, n[1])); } }); }
}
for (let v = 0; v < 3; v++) {
  for (const [sp, K] of Object.entries(EU3_SPEC)) def119('eu3' + sp + v, (s, l) => eu3Broad(s, [.21, .52, .83][v], l, K), { sway: .1, H: K.H, push: [0, 0, 1, .4], gloss: sp === 'yew3' ? .5 : .3, near: 18 });
  def119('eu3oilpalm3' + v, (s, l) => eu3OilPalm(s, [.21, .52, .83][v], l), { sway: .35, H: 7.2, push: [0, 0, 1, .3], gloss: .4, near: 18 });
}
{ const old = treeModel; treeModel = function (sp, h, seed, season) {
  if ((typeof FALL82 !== 'undefined' && FALL82.on) || !IB.ext || !TSP[sp] || !/3$/.test(sp) || !(sp in EU3_SPEC || sp === 'oilpalm3')) return old.apply(this, arguments);
  const v = Math.floor((seed || 0) * 2.999), tint = .94 + ((seed * 7.13) % 1) * .12, H = sp === 'oilpalm3' ? 7.2 : EU3_SPEC[sp].H;
  return [['eu3' + sp + v, 0, 0, 0, h / H, h / H, h / H, tint, tint, tint, 1]]; }; }
/* planting: a tree only on open ground, clear of houses, other trees and the drawn yards */
function eu3Free(x, z) { const ix = Math.floor(x), iz = Math.floor(z), g = groundY(ix, iz); if (g <= SEA + 1) return null;
  for (let y = g + 1; y <= g + 5; y++) { const b = get(ix, y, iz); if (b && !(B[b] && B[b].bush)) return null; }
  for (const V of P118.towns1193 || []) for (const h of V.houses) if (x > h.x - 1.8 && x < h.x + h.W + 1.8 && z > h.z - 1.8 && z < h.z + h.D + 3.5) return null;
  for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - x, t.z - z) < 2.6) return null;
  try { if (roadG[ix + iz * SX] || lotAt[ix + iz * SX]) return null; } catch (_) {} return g; }
function eu3Plant(x, z, sp) { const g = eu3Free(x, z); if (g == null) return null; const T = TSP[sp], seed = hash81(Math.floor(x), Math.floor(z), 977), h = T.h[0] + (T.h[1] - T.h[0]) * seed;
  const tr = { x: Math.floor(x) + .5, y: g, z: Math.floor(z) + .5, h: Math.round(h), pine: false, seed, planted: true, sp, eu3: 1 }; treeCanopies.push(tr); try { writeTreeBlocks(tr); } catch (_) {} eu3Hit('plant:' + sp); return tr; }
function eu3Ring(V, list, r0, r1) { let n = 0; for (const [sp, k] of list) for (let i = 0, tries = 0; i < k && tries < 60; tries++) { const a = hash81(tries, n, V.x + V.z) * 6.2832, r = r0 + hash81(n, tries, 31) * (r1 - r0); if (eu3Plant(V.x + Math.cos(a) * r, V.z + Math.sin(a) * r, sp)) { i++; n++; } } return n; }
function eu3Row(V, sp, n) { /* a line of trees along the farm boundary, on the raised bank of a Norman masure */ let got = 0; const a = hash81(V.x, V.z, 5) * 6.2832, ox = V.x + Math.cos(a) * 17, oz = V.z + Math.sin(a) * 17, dx = -Math.sin(a), dz = Math.cos(a);
  for (let i = -n; i <= n && got < n; i++) if (eu3Plant(ox + dx * i * 3.4, oz + dz * i * 3.4, sp)) got++; return got; }
function eu3Grove(V) { if (!V || V.eu3) return; let n = 0;
  if (V.key === 'ingles') n = eu3Ring(V, [['elm3', 4], ['apple3', 4], ['oak', 1], ['yew3', 1], ['willow3', 2]], 9, 20);
  else if (V.key === 'frances') n = eu3Ring(V, [['apple3', 6], ['chestnut3', 2], ['walnut3', 2], ['fig3', 1]], 8, 20) + eu3Row(V, 'beech', 5);
  else if (V.key === 'kastila') n = eu3Ring(V, [['fig3', 2], ['chestnut3', 2]], 12, 22);
  else if (V.key === 'afro' || V.key === 'palenque') n = eu3Ring(V, [['tamarind3', 2], ['oilpalm3', 2]], 8, 18);
  V.eu3 = dayCount; if (n) { try { worldVer++; ovDirty = true; } catch (_) {} eu3Hit('grove:' + V.key); } }
HH.on('tick:after', function () { try { if (inMenu || !P118 || !P118.towns1193) return; for (const V of P118.towns1193) if (!V.eu3) eu3Grove(V); } catch (err) { live3Err('eu3Grove', err); } }, { id: 'live3/eu3grove', owner: 'claudeA', order: 30430 });


/* ------------------------------------------------------------------ growing trees by hand ---------------------------------------------
   The game already lets you plant a sapling (leaves drop saplings of their own tree, two saplings craft from a stick and fibre) and it grows
   in three days. Added, as each tree is really grown:
   - nuts and seeds you gather from the tree and sow: chestnuts, walnuts, acorns, tamarind seed, palm kernels. A seedling takes six days.
   - the English elm sets no fertile seed: it spreads by root suckers, so you dig a sucker at the foot of an elm.
   - figs are grown from cuttings.
   - apples do not come true from pips: a pip grows a wild crab apple. Cider apples are grafted: cut a scion from a cider tree and graft it
     onto a seedling or a crab apple tree. */
for (const k of Object.keys(EU3_SPEC).concat('oilpalm3')) if (!ITEMS['sap_' + k]) defI('sap_' + k, TSP[k].n + ' Sapling', 'mat');
defI('eu3_chestnut', 'Chestnuts', 'food', { food: { hunger: 7, thirst: 0, hp: 1 } }); defI('eu3_walnut', 'Walnuts', 'food', { food: { hunger: 6, thirst: 0, hp: 1 } });
defI('eu3_fig', 'Figs', 'food', { food: { hunger: 6, thirst: 3, hp: 1 } }); defI('eu3_tamarind', 'Tamarind Pods', 'food', { food: { hunger: 4, thirst: 2, hp: 1 } });
defI('eu3_palmfruit', 'Palm Fruit', 'food', { food: { hunger: 5, thirst: 0, hp: 1 } }); defI('eu3_acorn', 'Acorns', 'mat');
defI('eu3_scion', 'Apple Scion', 'mat'); defI('eu3_sucker', 'Elm Sucker', 'mat'); defI('eu3_figcut', 'Fig Cutting', 'mat');
const EU3_SOW = { eu3_chestnut: ['chestnut3', 6, 'Sow the chestnuts'], eu3_walnut: ['walnut3', 6, 'Sow the walnuts'], eu3_acorn: ['oak', 6, 'Sow the acorns'], eu3_tamarind: ['tamarind3', 6, 'Sow the tamarind seed'],
  eu3_palmfruit: ['oilpalm3', 6, 'Sow the palm kernels'], apple: ['apple', 6, 'Sow the apple pips'], eu3_sucker: ['elm3', 3, 'Plant the elm sucker'], eu3_figcut: ['fig3', 3, 'Plant the fig cutting'] };
const EU3_GATHER = { chestnut3: [['eu3_chestnut', 3, 'Gather chestnuts']], walnut3: [['eu3_walnut', 3, 'Gather walnuts']], oak: [['eu3_acorn', 3, 'Gather acorns']], fig3: [['eu3_fig', 3, 'Pick figs'], ['eu3_figcut', 1, 'Take a fig cutting']],
  apple3: [['apple', 3, 'Pick cider apples'], ['eu3_scion', 1, 'Cut a scion for grafting']], apple: [['apple', 2, 'Pick crab apples']], elm3: [['eu3_sucker', 1, 'Dig a root sucker']], tamarind3: [['eu3_tamarind', 3, 'Pick tamarind pods']], oilpalm3: [['eu3_palmfruit', 3, 'Cut a bunch of palm fruit']] };
{ const old = iconURL; iconURL = function (id) { if (!/^eu3_/.test(id || '')) return old.apply(this, arguments); if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), px = (a, b, col, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
  const D = { eu3_chestnut: ['#6b3f1d', '#8a5528'], eu3_walnut: ['#9a8250', '#b9a06a'], eu3_fig: ['#5a2c4a', '#7a4366'], eu3_tamarind: ['#6a4426', '#8a5c34'], eu3_palmfruit: ['#c2421a', '#e06a24'], eu3_acorn: ['#7a5a2a', '#4a3a1e'] }[id];
  if (D) { px(4, 6, D[0], 3, 3); px(9, 5, D[0], 3, 3); px(6, 10, D[0], 3, 3); px(4, 6, D[1], 1, 1); px(9, 5, D[1], 1, 1); px(6, 10, D[1], 1, 1); }
  else if (id === 'eu3_scion') { px(3, 12, '#5a3d22', 10, 1); px(4, 11, '#6b4a2a', 8, 1); px(11, 9, '#4f8a2a', 2, 2); }
  else if (id === 'eu3_sucker') { px(7, 4, '#3f6a22', 3, 4); px(8, 8, '#5a3d22', 1, 4); px(5, 12, '#6b4a2a', 6, 2); }
  else { px(7, 3, '#4f8a2a', 3, 3); px(8, 6, '#6b6b62', 1, 7); } return iconCache[id] = c.toDataURL(); }; }
function eu3Sapling(x, z, sp, days) { const g = groundY(x, z); if (g < 0 || get(x, g + 1, z) !== 0 || ![GRASS, DIRT, SAND].includes(get(x, g, z))) return false; if (treeSaplings.some(t => Math.abs(Math.floor(t.x) - x) < 2 && Math.abs(Math.floor(t.z) - z) < 2)) return false;
  setBlock(x, g + 1, z, BID.bush); saplingCellSet.add(IDX(x, g + 1, z)); treeSaplings.push({ x: x + .5, z: z + .5, plantedDay: dayCount, plantedT: gtime(), pine: !!TSP[sp].pine, seed: Math.random(), sp, seedling: days > 3 ? days : 0 }); return true; }
growPlantedTree = (old => function (sap) { if (sap && sap.seedling && gtime() - (sap.plantedT ?? sap.plantedDay ?? dayCount) < sap.seedling) return false; return old.apply(this, arguments); })(growPlantedTree);
function eu3TreeAt() { if (!tgt || tgt.none) return null; let best = null, bd = 3.2; for (const t of treeCanopies) { if (t.felled) continue; const d = Math.hypot(t.x - tgt.x - .5, t.z - tgt.z - .5); if (d < bd && tgt.y >= t.y - 1 && tgt.y <= t.y + t.h + 4) { bd = d; best = t; } } return best; }
function eu3SapAt() { if (!tgt || tgt.none) return null; return treeSaplings.find(t => Math.floor(t.x) === tgt.x && Math.floor(t.z) === tgt.z) || null; }
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || inMenu || tgtEnt) return o; const h = held(), id = h && h.id;
    if (EU3.aim) { o.push({ n: 'Plant ' + EU3.aim.n + ' ' + TSP[EU3.aim.sp].n.toLowerCase() + (EU3.aim.n > 1 ? ' saplings' : ' sapling') + ' here', ic: '', fn: eu3AimPlant, live1193: 1 }); o.push({ n: 'Stop planting', ic: '', fn: () => { EU3.aim = null; toast('eu3', 'Planting stopped.', 1500); } }); return o; }
    const sap = eu3SapAt(); if (sap && id === 'eu3_scion' && sap.sp === 'apple') { o.push({ n: 'Graft the scion onto the seedling', ic: '', fn: () => { sap.sp = 'apple3'; sap._mc = null; takeItem('eu3_scion', 1); toast('eu3', 'Grafted: the scion of a cider tree, bound on with bast and clay. It will bear cider apples, not crabs.', 3600); eu3Hit('graft'); } }); return o; }
    const tr = eu3TreeAt(); if (tr) { const sp = spOf(tr);
      if (id === 'eu3_scion' && sp === 'apple') o.push({ n: 'Graft the scion onto this crab apple', ic: '', fn: () => { tr.sp = 'apple3'; tr.planted = true; tr._mc = null; takeItem('eu3_scion', 1); try { worldVer++; ovDirty = true; } catch (_) {} toast('eu3', 'Top-worked: the crab apple now carries cider wood. From next year it bears cider apples.', 3600); eu3Hit('graftTree'); } });
      for (const [item, n, label] of (EU3_GATHER[sp] || [])) o.push({ n: label, ic: '', fn: () => { tr.eu3g = tr.eu3g || {}; if (tr.eu3g[item] === dayCount) { toast('eu3', 'Nothing more to take from this tree today.', 1800); return; } tr.eu3g[item] = dayCount; const k = item === 'eu3_scion' || item === 'eu3_sucker' || item === 'eu3_figcut' ? 1 : n + ((Math.random() * 2) | 0); giveItem(item, k); toast('eu3', '+' + k + ' ' + ITEMS[item].label.toLowerCase() + '.', 1600); eu3Hit('gather:' + item); } });
      return o; }
    if (id && EU3_SOW[id] && tgt && !tgt.none && tgt.ny === 1) { const [sp, days, label] = EU3_SOW[id]; o.push({ n: label + (days > 3 ? ' (a seedling: ' + days + ' days)' : ' (3 days)'), ic: '', fn: () => { const x = Math.floor(tgt.x), z = Math.floor(tgt.z); if (Math.hypot(x + .5 - P.x, z + .5 - P.z) > 5.5) { toast('eu3', 'Too far away.', 1500); return; } if (!eu3Sapling(x, z, sp, days)) { toast('eu3', 'Sow on open grass, dirt or sand, away from other saplings.', 2200); return; } takeItem(id, 1);
        toast('eu3', id === 'apple' ? 'Pips sown. Apples do not come true from seed: this will grow a wild crab apple unless you graft it with a scion from a cider tree.' : id === 'eu3_sucker' ? 'The sucker is planted. English elm sets no fertile seed; every hedgerow elm is a sucker of another.' : TSP[sp].n + (days > 3 ? ' sown. A seedling shows in a few days.' : ' planted.'), 3600); eu3Hit('sow:' + sp); } }); }
  } catch (err) { live3Err('eu3Act', err); } return o; }, { id: 'live3/eu3act', owner: 'claudeA', order: 30440 });

/* ------------------------------------------------------------------ the Build Book page: Trees & Plants -------------------------------
   Every tree the game can grow, listed by where it comes from, with a sketch, where it grew at home and what it was for. Buy a sapling to
   plant yourself, or have the gardeners plant a row or an orchard where you aim. The settlers' trees come with the settlers: their stock
   is for sale once their town is on the island. */
const EU3_BOOK = [
  ['On the island', [['laurel', 'Laurel', 'The wet laurel woods of the trade-wind slopes. Keilan bark bread, honey from the flowers.'], ['islpine', 'Island Pine', 'Fire-proof pine of the high slopes; resin for torches, heartwood (tea) for beams and balconies.'], ['dragon', 'Dragon Tree', 'Its red resin is dragon’s blood, a dye and a medicine. Slow: a lifetime to branch.'], ['palm119', 'Island Palm', 'Fronds for thatch and baskets, the trunk tapped for guarapo syrup.'], ['sabina119', 'Sabina Juniper', 'Bent by the trade wind on the dry coast; the wood never rots.'], ['heath', 'Tree Heath', 'Poles, charcoal and hurdles from the cloud forest.']]],
  ['Castilian', [['fig3', 'Fig', 'Grown from cuttings by every house in Andalusia; brought to the islands at the conquest. Dried figs kept the winter.', 'kastila'], ['chestnut3', 'Sweet Chestnut', 'Castilians planted chestnut groves on the north slopes after the conquest; roasted, or dried and ground to flour.', 'kastila']]],
  ['English', [['elm3', 'English Elm', 'The hedgerow tree of every English field. Sets no fertile seed: grown from root suckers.', 'ingles'], ['apple3', 'Cider Apple', 'Grafted orchard apples: small, sour, for cider. Pips grow only crabs.', 'ingles'], ['yew3', 'Yew', 'The churchyard tree; its wood made the longbow. Poison to cattle, so it grows where they cannot reach.', 'ingles'], ['oak', 'Oak', 'Hedgerow standards: timber for frames, acorns for the pigs.'], ['willow3', 'Pollard Willow', 'White willow cut back to a swollen head by the water every few years for withies: hurdles, baskets, the wattle in the walls.', 'ingles']]],
  ['French', [['apple3', 'Cider Apple', 'The Pays de Caux closes each farm in an orchard of standard apple trees: cider, and calvados later.', 'frances'], ['chestnut3', 'Sweet Chestnut', 'The bread tree of the Rouergue uplands: dried in the séchoir and ground to flour.', 'frances'], ['walnut3', 'Walnut', 'Oil for the lamp and the pan in the south-west, and the best furniture wood.', 'frances'], ['beech', 'Beech', 'Planted on the earth banks round a Norman masure to break the wind.']]],
  ['From the mainland', [['tamarind3', 'Tamarind', 'Sour pulp for drinks and sauces; a shade tree, and a home for the grove spirit.', 'afro'], ['oilpalm3', 'Oil Palm', 'Red palm oil for cooking: its seed went with the enslaved to Bahia, where dendê is still the taste of Afro-Brazilian food.', 'afro']]],
  ['Old country', [['birch', 'Birch', 'Bark for tinder, sap in spring.'], ['poplar', 'Poplar', 'Fast and tall, by water.'], ['pine', 'Scots Pine', 'Pitch and masts.'], ['spruce', 'Spruce', 'Straight poles.'], ['apple', 'Crab Apple', 'The wild apple that grows from pips.']]]
];
function eu3BookLock(town) { if (!town) return ''; if (town === 'afro') return (P118.quarters || P118.palenque1193 || villagers().some(e => p118Of(e) && !e.dead)) ? '' : 'Comes with the people from the mainland';
  return (P118.towns1193 || []).some(V => V.key === town) ? '' : ({ ingles: 'Comes with the English at Botolph’s Hard', frances: 'Comes with the French at Grainville', kastila: 'Comes with Santa María' }[town] || ''); }
function eu3Price(sp) { return 2 + (TSP[sp] ? TSP[sp].cost : 3) * 2; }
BB_TABS113.push(['trees', 'Trees & Plants']); BB_TABICON113.trees = '<path d="M12 21v-6M12 15c-4 0-7-2.6-7-6s3-6 7-6 7 2.6 7 6-3 6-7 6z" fill="none" stroke-width="1.7"/><path d="M8 21h8" stroke-width="1.7"/>';
bbSections113 = (old => function (tab) { if (tab !== 'trees') return old.apply(this, arguments);
  return EU3_BOOK.map(([title, L]) => ({ title, items: L.filter(r => TSP[r[0]]).map(r => ({ key: 'tree:' + title + ':' + r[0], tree: { sp: r[0], n: r[1], d: r[2], town: r[3] || null, from: title } })) })); })(bbSections113);
bbName113 = (old => function (it) { return it && it.tree ? it.tree.n : old.apply(this, arguments); })(bbName113);
bbSketch113 = (old => function (key, W, H) { const m = /^tree:[^:]+:(.+)$/.exec(key || ''); if (!m) return old.apply(this, arguments); const ck = key + '|' + W; if (BB113.sk.has(ck)) return BB113.sk.get(ck);
  try { const url = eu3TreeSketch(m[1], W, H); if (url) { BB113.sk.set(ck, url); return url; } } catch (err) { live3Err('eu3TreeSketch', err); }
  const sp = m[1], T = TSP[sp] || TSP.oak, cv = document.createElement('canvas'), dpr = 2; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); const ink = '#3b2717', col = 'rgb(' + T.pal[0].map(v => Math.round(v * 255)).join(',') + ')', bk = 'rgb(' + T.bark.map(v => Math.round(v * 255)).join(',') + ')';
  const cx = W / 2, base = H - 6; g.strokeStyle = ink; g.lineWidth = 1.2; g.fillStyle = 'rgba(59,39,23,.08)'; g.beginPath(); g.ellipse(cx, base + 1, W * .3, 3, 0, 0, 6.28); g.fill();
  const tall = { elm3: [.18, .62], poplar: [.12, .7], yew3: [.34, .5], fig3: [.36, .34], palm119: [.3, .6], oilpalm3: [.32, .6], pine: [.2, .6], spruce: [.2, .66], islpine: [.2, .66], dragon: [.3, .5], sabina119: [.34, .4], walnut3: [.38, .48], chestnut3: [.38, .52] }[sp] || [.32, .48], cr = W * tall[0], ch = H * tall[1];
  g.fillStyle = bk; g.fillRect(cx - 2.2, base - ch * .7, 4.4, ch * .7); g.strokeRect(cx - 2.2, base - ch * .7, 4.4, ch * .7);
  g.fillStyle = col; if (sp === 'oilpalm3' || sp === 'palm119') { for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; g.beginPath(); g.moveTo(cx, base - ch); g.quadraticCurveTo(cx + Math.cos(a) * cr * .6, base - ch - 10, cx + Math.cos(a) * cr * 1.2, base - ch + 8 + Math.abs(Math.sin(a)) * 4); g.stroke(); } }
  else if (sp === 'pine' || sp === 'spruce' || sp === 'islpine') { g.beginPath(); g.moveTo(cx, base - ch - 10); g.lineTo(cx + cr, base - ch * .35); g.lineTo(cx - cr, base - ch * .35); g.closePath(); g.fill(); g.stroke(); }
  else { const lobes = sp === 'elm3' ? [[0, -.95, .6], [-.4, -.62, .55], [.38, -.5, .55], [0, -.3, .7]] : [[-.5, -.55, .62], [.5, -.55, .62], [0, -.85, .7], [0, -.42, .78]]; for (const [ox, oy, r] of lobes) { g.beginPath(); g.ellipse(cx + ox * cr, base - ch * .55 + oy * ch * .5, cr * r, cr * r * .78, 0, 0, 6.28); g.fill(); g.stroke(); }
    const fr = { apple3: '#b8261c', apple: '#9a8a2a', fig3: '#5a2c4a', chestnut3: '#8a9a2a', walnut3: '#6a8a3a', tamarind3: '#6a4426', yew3: '#c01818' }[sp]; if (fr) { g.fillStyle = fr; for (let i = 0; i < 7; i++) g.fillRect(cx - cr * .8 + ((i * 37) % 100) / 100 * cr * 1.6, base - ch * .4 - ((i * 53) % 100) / 100 * ch * .45, 2.4, 2.4); } }
  const url = cv.toDataURL(); BB113.sk.set(ck, url); return url; })(bbSketch113);
bbEntry113 = (old => function (it) { if (!it || !it.tree) return old.apply(this, arguments); const T = it.tree, lock = eu3BookLock(T.town);
  return '<button class="bbE' + (BB113.sel === it.key ? ' on' : '') + (lock ? ' lock' : '') + '" data-bbsel="' + bbH113(it.key) + '"><img alt="" src="' + bbSketch113(it.key, 104, 74) + '"><span><b>' + bbH113(T.n) + '</b><small>' + bbH113(lock || ('Sapling ' + eu3Price(T.sp) + ' coins')) + '</small></span></button>'; })(bbEntry113);
bbDetail113 = (old => function (it) { if (!it || !it.tree) return old.apply(this, arguments); const T = it.tree, lock = eu3BookLock(T.town), p = eu3Price(T.sp), n = BB113.treeN || 1;
  const how = { elm3: 'Grown from a root sucker dug at the foot of an elm.', apple3: 'Grafted. A scion cut from a cider tree, bound onto a seedling.', fig3: 'Grown from a cutting.', chestnut3: 'Sown from a nut; a seedling in six days.', walnut3: 'Sown from a nut; a seedling in six days.', tamarind3: 'Sown from the seed in the pod.', oilpalm3: 'Sown from a palm kernel.', oak: 'Sown from an acorn.', apple: 'Grows from an apple pip.' }[T.sp] || 'From a sapling: leaves drop saplings of their own tree, or buy one here.';
  return '<div class="bbDet"><h3>' + bbH113(T.n) + '</h3><img alt="" style="width:100%;max-width:18rem" src="' + bbSketch113(it.key, 208, 148) + '"><p>' + bbH113(T.d) + '</p><p><b>How it is grown:</b> ' + bbH113(how) + '</p><p class="small">' + bbH113(T.from) + (T.town ? ' stock' : '') + '. A sapling grows into a tree in three days; trees lift land value and shade the street.</p>' +
    (lock ? '<p><b>' + bbH113(lock) + '</b></p></div>' : '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.35rem;margin:.5rem 0">' + [[1, 'One'], [4, 'A row of 4'], [9, 'An orchard of 9']].map(([k, t]) => '<button data-eu3n="' + k + '" style="padding:.45rem .3rem;border-radius:.4rem;border:1.5px solid #6b4a2a;font:600 .85rem Georgia,serif;cursor:pointer;background:' + (n === k ? '#6b4a2a;color:#f6ecd4' : '#f3e7cb;color:#3b2717') + '">' + t + '</button>').join('') + '</div>' +
    '<button class="bbGo" data-eu3buy="1">Buy a sapling to plant yourself (' + p + ' coins)</button><button class="bbGo" data-bbgo="1">Have the gardeners plant ' + (n === 1 ? 'one' : n) + ' where you aim (' + (p * n + n) + ' coins)</button></div>'); })(bbDetail113);
bbGo113 = (old => function (it) { if (!it || !it.tree) return old.apply(this, arguments); const T = it.tree; if (eu3BookLock(T.town)) return; const n = BB113.treeN || 1, fee = eu3Price(T.sp) * n + n;
  if (bbPurse113() < fee) { toast('coin', 'That costs ' + fee + ' coins.', 2200); return; } bbClose113(); EU3.aim = { sp: T.sp, n, fee }; toast('eu3', 'Aim at open ground and press USE to plant ' + (n > 1 ? n + ' ' : 'the ') + T.n.toLowerCase() + (n > 1 ? ' saplings in rows' : ' sapling') + '. ' + fee + ' coins when they go in.', 4200); })(bbGo113);
{ const old = bbOpen113; bbOpen113 = function () { const r = old.apply(this, arguments); try { const prev = scr.onclick; scr.onclick = ev => { const b = ev.target.closest('button'); if (b && b.dataset.eu3n) { BB113.treeN = +b.dataset.eu3n; $('#bbRight113').innerHTML = bbDetail113(bbFind113(BB113.sel)); return; }
      if (b && b.dataset.eu3buy) { const it = bbFind113(BB113.sel); if (!it || !it.tree || eu3BookLock(it.tree.town)) return; const p = eu3Price(it.tree.sp); if (!bbPay113(p)) { toast('coin', 'A sapling costs ' + p + ' coins.', 2000); return; } const id = 'sap_' + it.tree.sp; giveItem(id, 1); const i = hotbar.indexOf(id); if (i >= 0) sel = i; bbClose113(); toast('eu3', it.tree.n + ' sapling in your hand. Aim at open ground and press USE.', 3200); eu3Hit('buy:' + it.tree.sp); return; }
      return prev && prev(ev); }; } catch (_) {} return r; }; }
function eu3AimPlant() { const A = EU3.aim; if (!A || !tgt || tgt.none) return; let x0 = Math.floor(tgt.x), z0 = Math.floor(tgt.z); if (tgt.ny !== 1) { x0 = Math.floor(tgt.x + (tgt.nx || 0)); z0 = Math.floor(tgt.z + (tgt.nz || 0)); }
  if (!bbPay113(A.fee)) { toast('coin', 'You need ' + A.fee + ' coins.', 2000); return; }
  const yaw = P.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, gap = 4, cols = A.n === 4 ? 4 : Math.ceil(Math.sqrt(A.n)), rows = Math.ceil(A.n / cols) + 2; let got = 0;
  for (let r = 0; r < rows && got < A.n; r++) for (let c = 0; c < cols + 2 && got < A.n; c++) { const cc = c - (cols - 1) / 2 - (c >= cols ? 0 : 0); const x = Math.round(x0 + rx * cc * gap + fx * r * gap), z = Math.round(z0 + rz * cc * gap + fz * r * gap); if (eu3Sapling(x, z, A.sp, 3)) got++; }
  const refund = (A.n - got) * Math.round(A.fee / A.n); if (refund > 0) { try { town.coin = (town.coin || 0) + refund; } catch (_) {} }
  toast('eu3', got ? got + ' ' + TSP[A.sp].n.toLowerCase() + (got > 1 ? ' saplings' : ' sapling') + ' planted' + (refund ? '; ' + refund + ' coins back for the spots that were not clear' : '') + '. They grow in three days.' : 'No clear ground there: open grass, dirt or sand, away from roads and plots.', 3800); if (got) EU3.aim = null; eu3Hit('aimPlant:' + got); }
window.TREES_1193 = { EU3, plant: eu3Plant, grove: eu3Grove, sapling: eu3Sapling };

/* the Build Book picture of a tree is the tree itself: the same instanced mesh the world draws, built into a buffer and painted back to
   front from the same three-quarter view as the house plans */
function eu3TreeSketch(sp, W, H) { let mdl = null; try { mdl = treeModel(sp, (TSP[sp].h[0] + TSP[sp].h[1]) / 2, .52, 0); } catch (_) { return null; }
  const name = mdl && mdl[0] && mdl[0][0]; const M = name && IB82.M[name]; if (!M || typeof M.build !== 'function') return null;
  const sk = sink82('ib'); M.build(sk); if (!sk.V.length) return null; return rd3Sketch(sk.V, 9, W, H, { twoSided: true, pitch: .18, yaw: .6 }).toDataURL(); }

/* ============================================================================================================================
   [LIVE v119.3] b9_wfix · Claude A · 119.4 fixes from Sol's playthrough, decided by Jessie (29 Nov)
   O-5  death keeps building progress: the checkpoint returns you to its safe place and condition, but the world you come back to is
        the world as it is now (lots, blueprints and the work paid for, blocks, people). Death costs time, not finished work.
   O-6  the heir eats: a first meal on arrival, the family table at the casa fuerte morning and evening, and the house's stores, which
        run down and are refilled from the harvest each week. A custom life eats with its own household the same way.
   ========================================================================================================================== */
const WF4 = { hits: {} };
function wf4Hit(k) { WF4.hits[k] = (WF4.hits[k] || 0) + 1; }

/* ---------- O-5 ---------- */
try { restoreCheckpoint63 = (old => function () {
  let merged = null;
  try { if (!SURV63.restoring && running && !demo94IsSandbox()) { const d = checkpointData63(); if (d) { const cur = worldSnapshot63();
        merged = Object.assign({}, cur, { P: Object.assign({}, cur.P, d.P), spawnPt: cur.spawnPt, checkpoint63: d.checkpoint63, seed: d.seed, mode: d.mode });
        merged.P.hp = Math.max(merged.P.hp || 0, 60); merged.P.flying = false; wf4Hit('keepWork'); } } } catch (err) { live3Err('wf4Death', err); merged = null; }
  if (!merged) return old.apply(this, arguments);
  const real = checkpointData63; checkpointData63 = () => merged; try { return old.apply(this, arguments); } finally { checkpointData63 = real; } })(restoreCheckpoint63); } catch (e) { live3Err('wf4DeathHook', e); }

/* ---------- O-6 ---------- */
function wf4S() { return (P118.wf4 ||= { stores: 12, week: 0, meals: {}, first: 0 }); }
/* the family house: the casa fuerte of Santa María for the heir; for a custom life, the nearest house of their own town */
function wf4House() { try { if (typeof cu3Custom === 'function' && cu3Custom()) { const S = cu3S(), V = S && S.C ? cu3Where(S.C) : null; const H = V && V.houses || []; let b = null, bd = 1e9; for (const h of H) { const d = Math.hypot(h.x + h.W / 2 - P.x, h.z + h.D / 2 - P.z); if (d < bd) { bd = d; b = h; } } return b ? { h: b, d: bd, who: 'household' } : null; }
    if (!hr3Heir()) return null; const V = (P118.towns1193 || []).find(t => t.key === 'kastila'); const h = V && (V.fuerte || (V.houses || []).find(q => /casa fuerte/i.test(q.name || '')));
    return h ? { h, d: Math.hypot(h.x + h.W / 2 - P.x, h.z + h.D / 2 - P.z), who: 'family' } : null; } catch (_) { return null; } }
function wf4MealNow() { return tod > .22 && tod < .42 ? 'morning' : tod > .62 && tod < .86 ? 'evening' : null; }
function wf4Eat(H) { const S = wf4S(), m = wf4MealNow(), key = dayCount + ':' + m; if (!m) { toast('wf4', 'The table is laid in the morning and the evening.', 2600); return; } if (S.meals[key]) { toast('wf4', 'You have eaten this ' + m + ' already.', 2400); return; }
  S.meals = { [key]: 1 }; P.hunger = Math.min(100, P.hunger + 55); P.thirst = Math.min(100, (P.thirst || 0) + 30); P.hp = Math.min(100, P.hp + 5);
  const fare = H.who === 'family' ? live3Pick(['Gofio stirred into goat’s milk, and bread from the house’s own wheat.', 'Goat stewed with gofio; the cook watches you eat.', 'Fish from the boats, bread, watered wine.', 'Lentils, a little cheese, and figs after.'], 'wf4f') : live3Pick(['A bowl of what the household has.', 'Bread and broth with the others.', 'Gofio and milk, shared round.'], 'wf4h');
  toast('wf4', fare, 3200); wf4Hit('meal'); }
function wf4Stores() { const S = wf4S(); if (S.stores <= 0) { toast('wf4', 'The stores are empty until the next harvest comes in.', 3000); return; } S.stores--; giveItem('bread', 1); toast('wf4', 'You take a loaf from the stores (' + S.stores + ' left).', 2600); wf4Hit('stores'); }
function wf4Convict() { try { return typeof cu3Custom === 'function' && cu3Custom() && /convict/.test((cu3S().C || {}).role || ''); } catch (_) { return false; } }
function wf4Ration() { const S = wf4S(), wk = Math.floor(dayCount / 7); if (S.ration === wk) { toast('wf4', 'The week’s ration is drawn. The next issue is on the first day of the week.', 3000); return; }
  S.ration = wk; const lean = (town && town.stock && (town.stock.grain || town.stock.wheat || 0)) < 15; giveItem('bread', lean ? 4 : 6); giveItem('stew', lean ? 1 : 2);
  toast('wf4', lean ? 'The commissary cuts the ration by a third: the harvest failed. Flour, a little salt pork, peas.' : 'The commissary weighs out the week: seven pounds of flour, four of salt pork, three pints of peas, six ounces of butter.', 5200); wf4Hit('ration'); }
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || tgtEnt) return o; const H = wf4House(); if (H && wf4Convict()) { if (H.d < Math.max(H.h.W, H.h.D) * .5 + 4) o.push({ n: 'Draw the week’s ration', ic: '⚖', fn: wf4Ration, live1193: 1 }); return o; } if (!H || H.d > Math.max(H.h.W, H.h.D) * .5 + 4) return o;
    const m = wf4MealNow(), S = wf4S(); o.push({ n: H.who === 'family' ? 'Eat at the family table' + (m ? '' : ' (morning, evening)') : 'Eat with your household' + (m ? '' : ' (morning, evening)'), ic: '🍞', fn: () => wf4Eat(H), live1193: 1 });
    if (H.who === 'family') o.push({ n: 'Take bread from the stores (' + S.stores + ')', ic: '🧺', fn: wf4Stores, live1193: 1 }); } catch (err) { live3Err('wf4Act', err); } return o; }, { id: 'live3/wf4food', owner: 'claudeA', order: 30471 });
/* the first meal, and the weekly refill from the harvest */
HH.on('tick:after', function () { try { if ((WF4.t = (WF4.t || 0) + 1) % 45 || !running) return; if (!hr3Heir() && !(typeof cu3Custom === 'function' && cu3Custom())) return; const S = wf4S();
    if (!S.first) { S.first = dayCount; giveItem('bread', 3, true); giveItem('stew', 1, true); toast('wf4', wf4Convict() ? 'You were issued a little bread off the ship. The commissary gives out the week’s ration at the barracks.' : 'The cook sends you off with bread and a pot of stew. Eat at the family table, morning and evening.', 5000); wf4Hit('first'); }
    const wk = Math.floor(dayCount / 7); if (wk !== S.week) { S.week = wk; const add = Math.max(2, Math.min(8, Math.round(((town && town.stock && (town.stock.grain || town.stock.wheat || 0)) || 20) / 10))); S.stores = Math.min(24, S.stores + add); } } catch (err) { live3Err('wf4Tick', err); } }, { id: 'live3/wf4tick', owner: 'claudeA', order: 30472 });

/* ---------- the heir's own notebook ----------
   Played: in the heir's time the notebook button opened the father's Dark Path list ("Kill or take the Originals · 14 still free",
   "Take a house", "Break the hearths"). The heir inherited all that; it is not theirs to do. The heir's notebook shows what is: the goal,
   the house and its debts, the laws and where the council stands, piety and prestige, and the towns of the island. A custom life gets
   its own page: who you are, who rules, and the laws you live under. */
function wf4LawRows() { const L = P118.law || {}, out = []; for (const [k, [n, vals]] of Object.entries(typeof FC3_LAWS !== 'undefined' ? FC3_LAWS : {})) { const v = L[k] || (k === 'heritage' ? 'convert' : null); if (v && vals[v]) out.push([n, vals[v]]); } return out; }
function wf4Notebook() {
  const custom = typeof cu3Custom === 'function' && cu3Custom(), g = (() => { try { return darkNext108(); } catch (_) { return null; } })(), S = typeof fc3S === 'function' ? fc3S() : { pp: {} };
  const rows = (A) => A.map(([a, b]) => '<div class="dl108"><b>' + htmlText67(a) + '</b><span>' + htmlText67(b) + '</span></div>').join('');
  let body = '';
  if (custom) { const C = cu3S(), h = cu3Heir && cu3Heir(); body += '<div class="ash108">A life on the island · ' + htmlText67(FAM.me) + '</div><p>' + htmlText67((h ? h.v.name : 'The heir of Lerma') + ' rules, and is ' + (C.pers || 'hard to read') + ', people say. You live under the laws; you can petition, not decree.') + '</p>'; }
  else { body += '<div class="ash108">The Heir’s Time · Santa María de Lerma</div><p>' + htmlText67('You came home at eighteen to what your father built and what it cost. The vale is Castilian now; what it becomes is yours to decide.') + '</p>'; }
  if (g) body += '<div class="note"><b>' + htmlText67(g.title) + '</b><p>' + htmlText67(g.step) + '</p></div>';
  body += '<h3>The laws in force</h3>' + rows(wf4LawRows());
  if (!custom && typeof fc3Members === 'function') { const M = fc3Members(); body += '<h3>The council in the chapel porch</h3>' + rows(M.map(m => [m.e.v.name + ' · ' + m.role, (v => v > 15 ? 'well disposed' : v < -15 ? 'set against you' : 'waits to see')((S.op || {})[m.k] || 0)])); }
  body += '<h3>Standing</h3>' + rows([['Piety', String(Math.round((S.pp || {}).piety || 0))], ['Prestige', String(Math.round((S.pp || {}).prestige || 0))]].concat(!custom ? [['The house’s stores', (wf4S().stores) + ' loaves']] : []));
  body += '<h3>The island</h3>' + rows((P118.towns1193 || []).map(t => [t.name, (t.people || []).length + ' people · ' + hr3Way(t.x, t.z)]));
  const btn = [];
  if (g && g.at) btn.push(['wf4go', 'Show me the way: ' + g.title, () => { closePanel(); try { followCampaign70({ x: g.at[0], y: g.at[1], z: g.at[2] }, g.at[3] || g.title); } catch (_) {} }]);
  if (typeof openWords108 === 'function') btn.push(['wf4words', 'Their words · what you understand', () => openWords108(wf4Notebook)]);
  btn.push(['wf4close', 'Return to the island', closePanel]);
  panel70(custom ? 'A Life on the Island' : 'The Heir’s Time', body, btn); wf4Hit('notebook'); }
HH.on('openCampaign70:gate', function () { try { if (hr3Heir() || (typeof cu3Custom === 'function' && cu3Custom())) { wf4Notebook(); return false; } } catch (err) { live3Err('wf4Notebook', err); } }, { id: 'live3/wf4:notebook', owner: 'claudeA', order: 100, stage: 'openCampaign70#menu94' });

/* ---------- Jessie's movement choices (29 Nov), set on Sol's movement layer without editing it ----------
   The run clip's breaststroke at the surface (MV.cfg.swimRef = 1), and a quicker guarded shuffle for wilder fights: 2.0 m/s squared
   up to a locked foe, between the clip's 1.3 and the old 2.3. Sol: these can become your defaults. */
HH.on('tick:after', function () { try { if (WF4.mv) return; const MV = HH.movement1194; if (!MV || !MV.cfg) return; MV.cfg.swimRef = 1; if (MV.REF) MV.REF.shuffle = 2.0; WF4.mv = 1; wf4Hit('movement'); } catch (err) { live3Err('wf4Move', err); WF4.mv = 1; } }, { id: 'live3/wf4move', owner: 'claudeA', order: 30473 });

/* ---------- O-9: the provision tally answers from every side ----------
   Sol found the tally only answered from its north and west, and not from downslope: Y needed the crosshair on its pick box. Standing
   within reach of the chest from any side, at any height a person could reach it, now offers "Read the provision tally". */
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || typeof campaignOn70 !== 'function' || !campaignOn70()) return o; const p = CAMP70.desk; if (!p) return o;
    const dh = Math.hypot(P.x - p.x - .5, P.z - p.z - .5), dy = Math.abs(P.y - p.y); if (dh > 3.2 || dy > 4.5 || o.some(a => /tally/i.test(a.n || ''))) return o;
    o.push({ n: 'Read the provision tally', ic: '📜', fn: () => { try { readTally70(); } catch (_) {} openCount70(); wf4Hit('tally'); }, live1193: 1 }); } catch (err) { live3Err('wf4Tally', err); } return o; }, { id: 'live3/wf4tally', owner: 'claudeA', order: 30474 });

/* ---------- no story panel over the creator ----------
   Played: the Crown's papers (queued by the heir's opening) came up on top of the appearance editor, hiding it. A panel that asks to
   open while the editor is up now waits until the editor closes. */
(() => { const st = document.createElement('style'); st.textContent = '#screen.wf4held,.wf4held{display:none!important}'; document.head.appendChild(st); })();
HH.on('tick:after', function () { try { const on = typeof CAS !== 'undefined' && CAS.on, el = typeof scr !== 'undefined' && scr; if (!el) return; const story = el.querySelector && el.querySelector('.chapter70');
    if (on && story && !el.classList.contains('wf4held')) { el.classList.add('wf4held'); wf4Hit('panelHeld'); } else if ((!on || !story) && el.classList.contains('wf4held')) el.classList.remove('wf4held'); } catch (err) { live3Err('wf4PanelHold', err); } }, { id: 'live3/wf4panel', owner: 'claudeA', order: 30475 });

