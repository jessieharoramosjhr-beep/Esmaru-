/* UNRAVEL16: Lisuna losing herself, and her people watching (HH.unravel16). docs/plans/LISUNA-UNRAVELING.md.
   What: one hidden value inside her (d, 0..1, never shown), five stages named on screen the first time she falls into
   each, three separate routes to the hidden fifth, the household-need rule for kills, selling, and the Keilan sharing of
   a kill. Everything reads the same records the hunt already keeps (055zzzy prep16.hunt16), so this is one system:
     the eye (055zzzz) asks it how wanton her killing is and whether her own people have turned red;
     the hunt asks it how steady her hand is; the supper (055zzzy) tells what her people saw.
   Why, Jessie, 21 Dec 2026 (voice and chat): "losing herself, and her people watching"; "Add 4 stages, a fifth if you're
   like actually insane but have it hard to unlock"; Ash by killing her mother (never in the first chapters), or 300
   people, or 600 animals, "its own separate" count each; "Food kills don't count... only enough that her and her family
   would have enough to eat"; "No, it does count against her, she sells"; "animals in nature is not property"; a sale to
   her own people counts too, outside their sharing; her mother and Willa cut her kill; selling: "Both" (another hearth,
   and the Castilians on the beach); "No, do all of it."
   Stages and cards (Keilan words in tools/keilan/lexicon.json, checked 21 Dec):
     0 Kept (no card) · 1 Kosvu · The Break · 2 Humen · The Dark · 3 Silvu · The Cold · 4 Olsamel · The Unkept Hearth ·
     5 Loska · Ash (hidden: never hinted at until reached; only after Olsamel).
   Research (section 7 of the doc): [S] Hadza and Ache demand sharing, the hunter does not own the kill; [S] the Canarian
   apañada shares loose stock among owners; [S] raw goat ~109 kcal/100 g (USDA), a goat dresses out at about half its live
   weight (OPEN-DAYS-SOURCES). [G] every weight below; gap: how long meat kept on the islands (48 h assumed).
   Shown in: the stage cards; her thoughts (via the hunt); the supper's lines from Mother, Dara, Ivo (dialogue); a hand
   shake and a look back on her rig (poseBones:pose); a heartbeat after a kill while she frays, silence once cold
   (sound); the eye's colours; her aim (gameplay).
   Frame rules: one pass a real second from render() while her act runs; the pose layer is stateless noise from time;
   nothing allocated per frame (the card and the heartbeat allocate only on the event).
   Saves (optional; old saves load): story.unravel16 = {d, floor, betrayed, mother, n:{people,cast,kin,animals,sold,
   shared}, seen:{}, cards:{}, extinct:{}}. Owner claudeA. */
HH.unravel16 = (() => {
  const CARDS = [null, ['Kosvu', 'The Break'], ['Humen', 'The Dark'], ['Silvu', 'The Cold'], ['Olsamel', 'The Unkept Hearth'], ['Loska', 'Ash']];
  const T = { brk: .005, dark: .15, cold: .45 };           // [G] d where each stage begins
  const ASH = { people: 300, animals: 600 };               // [S Jessie] the two counted routes; her mother is the third
  // [G] what each act does to d. Seeds in the three days are small (Jessie's rule 2: seeds only there).
  const PUSH = { left: { goat: .02, kid: .02, meat: .02, lizard: .01 }, lost: .01, over: { goat: .015, kid: .01, meat: .015, lizard: .004 },
    sold: { dara: .02, castilian: .03 }, extinct: .05, cast: .15, castWorse: .05, kin: .25, mother: .5, harsh: .005, raid: .03 };
  const PULL = { share: .01, lamp: .005, kind: .005, tell: .03 };
  // [G] need: who eats at her hearth (tamosen) x ~2,000 kcal a day x the ~48 h fresh meat keeps. In the three days that is
  // Lisuna, Ralena, Oren and Tobin (the reed house in 055zzzy); later her child adds one.
  const KC = { goat: 13000, kid: 5000, lizard: 150 }, KEEP = 48;
  const story = () => HH.lisunaDays?.live?.()?.story || null;
  const STATS = { passes: 0, cards: 0, beats: 0, shakes: 0, err: '' };
  const say = (t, s) => { try { HH.openHunt16?.say?.(t, s) } catch (_) { } };
  function st(sto) {
    const u = sto.unravel16 ??= { d: 0, floor: 0, betrayed: false };
    u.n ??= { people: 0, cast: 0, kin: 0, animals: 0, sold: 0, shared: 0 }; u.seen ??= {}; u.cards ??= {}; u.extinct ??= {};
    u.mother ??= false; return u;
  }
  const hearth = sto => 4 + (sto?.child16 ? 1 : 0);
  const need = sto => hearth(sto) * 2000 * KEEP / 24;
  const alive = () => document.body.classList.contains('lisuna16');

  // ---------- the hidden value ----------
  let lastKill = -1e9, lookBack = -1e9;
  function push(u, v) { u.d = Math.min(1, u.d + v); judge(u) }
  function pull(u, v, line) {
    if (u.betrayed) return false;                          // after the betrayal grounding plays fully and moves nothing
    const was = u.d; u.d = Math.max(u.floor, u.d - v); if (u.d < was) judge(u, line); return u.d < was;
  }
  function stageOf(u) {
    if (u.betrayed) return u.mother || u.n.people >= ASH.people || u.n.animals >= ASH.animals ? 5 : 4;
    if (u.d >= T.cold) return 3;
    if (u.d >= T.dark && (u.n.people > 0 || u.d >= 2 * T.dark)) return 2;
    return u.d >= T.brk ? 1 : 0;
  }
  const FIRST = [null, '', 'His hand was still warm. I keep looking at mine.', 'It was quicker this time. I didn’t look at his face.',
    'The lamp is lit. It isn’t for me.', ''];
  function judge(u, back) {
    const s = stageOf(u), was = u.stage ?? 0; u.stage = s;
    if (s > was && !u.cards[s]) { u.cards[s] = 1; card(s); HH.autosave16?.soon('card'); if (FIRST[s] && (s !== 3 || u.n.people)) say(FIRST[s], 7) }
    else if (s < was && back) say(back, 7);                // climbing back shows in her thoughts, never with a card
  }

  // ---------- the card, in the style of the part names ----------
  let el = null, hideT = 0;
  function card(s) {
    STATS.cards++;
    try {
      if (!el) {
        el = document.createElement('section'); el.id = 'unravel16';   // not a div: body.lisuna16>div is hidden (055zzz6)
        el.style.cssText = 'position:fixed;left:0;right:0;top:30%;text-align:center;pointer-events:none;user-select:none;z-index:60;' +
          'color:#efe6d6;text-shadow:0 2px 14px #000,0 0 3px #000;opacity:0;transition:opacity 1.6s ease';
        document.body.appendChild(el);
      }
      if (!el.isConnected) document.body.appendChild(el);   // her act's scenes rebuild the page; come back after
      el.innerHTML = '<div style="font:normal clamp(30px,4.4vw,58px)/1.1 Georgia,serif;letter-spacing:.08em">' + CARDS[s][0] +
        '</div><div style="font:italic clamp(15px,1.8vw,22px)/1.6 Georgia,serif;opacity:.85">' + CARDS[s][1] + '</div>';
      el.style.opacity = '1'; clearTimeout(hideT); hideT = setTimeout(() => { if (el) el.style.opacity = '0' }, 5200);
    } catch (_) { }
  }

  // ---------- reading the hunt's record: food up to need, waste, sales, sharing ----------
  function overNeed(R, i, sto) {
    const k = R.kills[i]; if (k.kind === 'meat') return false;
    let had = 0;
    for (let j = 0; j < i; j++) { const q = R.kills[j]; if (q.kind !== 'meat' && !wasted(R, j) && k.h >= q.h && k.h - q.h < KEEP) had += KC[q.kind] || 0 }
    return had >= need(sto);
  }
  function wasted(R, i) { const k = R.kills[i]; return k.st === 'lost' || k.st === 'sold' || k.soldN > 0 || (k.st === 'dead' && !!R.told?.['left' + i]) }
  function counted(u, i) { if (!u.seen['c' + i]) { u.seen['c' + i] = 1; u.n.animals++ } }
  function sync(sto) {
    const R = sto?.prep16?.hunt16; if (!R?.kills) return; const u = st(sto), K = R.kills;
    for (let i = 0; i < K.length; i++) {
      const k = K[i], key = k.kind === 'meat' ? 'goat' : k.kind;
      if (!u.seen['o' + i] && k.kind !== 'meat') { u.seen['o' + i] = 1; if (overNeed(R, i, sto)) { counted(u, i); push(u, PUSH.over[key] || .01) } }
      if (!u.seen['l' + i] && k.st === 'dead' && R.told?.['left' + i]) { u.seen['l' + i] = 1; counted(u, i); lookBack = performance.now(); push(u, PUSH.left[key] || .01) }
      if (!u.seen['x' + i] && k.st === 'lost') { u.seen['x' + i] = 1; counted(u, i); push(u, PUSH.lost) }
      if (!u.seen['h' + i] && k.st === 'home') { u.seen['h' + i] = 1; u.n.shared++; pull(u, PULL.share, 'I gave it up at the door and it stopped being mine. It felt like putting something down.') }
    }
    // Extinction on her island: every goat of the band, or every tesumal, killed by her hand.
    const D = HH.openHunt16?.debug?.();
    for (const [kind, list] of [['guanil', D?.band?.goats], ['tesumal', D?.lizards]]) {
      if (!list?.length || u.extinct[kind] || !list.every(e => e.kill16)) continue;
      u.extinct[kind] = 1; push(u, PUSH.extinct);
      say(kind === 'guanil' ? 'There are none left on the high slope. Not one. I did that.' : 'No tesumal on the warm stones any more. I keep looking for them.', 8);
    }
    if (sto.lamp === 'shielded' && !u.seen.lamp) { u.seen.lamp = 1; pull(u, PULL.lamp, 'Mother’s lamp is lit. She left it for me.') }
  }
  // How wanton her killing has been, 0..1, for the eye (moved here from 055zzzz, one rule for both): a kill she left, a
  // lame goat lost, a kill she sold, or a kill past what her hearth can eat; each fades over 48 game hours.
  function wild(p) {
    const R = p?.hunt16, K = R?.kills; if (!K || !K.length) return 0;
    const sto = story(), now = typeof HH.openHunt16?.clock === 'function' ? HH.openHunt16.clock(p) : K[K.length - 1].h;
    let w = 0;
    for (let i = 0; i < K.length; i++) {
      const k = K[i]; if (k.kind === 'meat') continue;
      const fade = Math.max(0, 1 - Math.max(0, now - k.h) / 48); if (!fade) continue;
      if (k.st === 'lost') { w += .35 * fade; continue }
      if (wasted(R, i)) { w += (k.kind === 'lizard' ? .25 : .5) * fade; continue }
      if (overNeed(R, i, sto)) w += (k.kind === 'lizard' ? .1 : .3) * fade;
    }
    return Math.min(1, w);
  }

  // ---------- acts from outside the hunt ----------
  function sold(i, who) {
    const sto = story(); if (!sto) return; const u = st(sto);
    if (!u.seen['s' + i]) { u.seen['s' + i] = 1; counted(u, i); u.n.sold++; push(u, PUSH.sold[who] || .02) }
  }
  // A person killed by her hand: {who:'castilian'|'kin'|'mother', unarmed, fleeing, asleep, child}.
  function killed(o = {}) {
    const sto = story(); if (!sto) return; const u = st(sto);
    u.n.people++; lastKill = performance.now();
    if (o.who === 'mother') { u.mother = true; u.n.kin++; push(u, PUSH.mother) }
    else if (o.who === 'kin') { u.n.kin++; push(u, PUSH.kin) }
    else { u.n.cast++; push(u, PUSH.cast + (o.unarmed || o.fleeing || o.asleep || o.child ? PUSH.castWorse : 0)) }
    heart();
  }
  function betray() { const sto = story(); if (!sto) return; const u = st(sto); if (u.betrayed) return; u.betrayed = true; u.floor = u.d; judge(u) }
  function raid(kind, n = 1) { const sto = story(); if (!sto) return; const u = st(sto); u.n.animals += n; push(u, PUSH.raid * Math.min(n, 10)) }
  function harsh() { const sto = story(); if (sto) push(st(sto), PUSH.harsh) }
  function kind() { const sto = story(); if (sto) pull(st(sto), PULL.kind, '') }
  function tell() { const sto = story(); if (sto) pull(st(sto), PULL.tell, 'I told Willa. She didn’t say it was all right. She stayed.') }
  // The hunt's kills of animals are on its record; a person killed in a fight comes through combat (attacker: her).
  HH.on('combat:kill', function (ev) {
    try {
      if (!ev || !alive() || ev.attacker !== hookId102(P)) return;
      const d = byPid112(ev.defender); if (!d?.v) return;
      const cid = typeof st114Cid === 'function' ? st114Cid(d) : '';
      killed({ who: cid === 'orig.ralena' ? 'mother' : d.v.native63 ? 'kin' : 'castilian', fleeing: d.state === 'flee', asleep: !!d.sleeping });
    } catch (err) { STATS.err = String(err && err.message || err) }
  }, { id: 'claudeA/unravel16:kill', owner: 'claudeA', order: 9171 });

  // ---------- gameplay: her hand ----------
  // Fraying: the aim wobbles for 20 s after a kill. Cold: steadier than it has ever been. Getting better is the horror.
  function aim() {
    const sto = story(); if (!sto?.unravel16) return 0; const s = stageOf(st(sto));
    if (s >= 3) return -.004;
    if (s === 2 && performance.now() - lastKill < 20000) return .012;
    return 0;
  }

  // ---------- sound: her heartbeat after a kill while she frays; nothing once she is cold ----------
  function heart() {
    const sto = story(); if (!sto || typeof AC === 'undefined' || !AC || S.sfx === false) return;
    const s = stageOf(st(sto)); if (s < 1 || s > 2) return;  // Silvu and down: silence where the heartbeat used to be
    try {
      const out = typeof master !== 'undefined' && master || AC.destination, t0 = AC.currentTime + .05;
      for (let b = 0; b < 10; b++) for (const [off, f, g] of [[0, 55, .32], [.18, 48, .2]]) {
        const o = AC.createOscillator(), v = AC.createGain(), t = t0 + b * .72 + off;
        o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * (1 - b / 14), t + .02);
        v.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(v); v.connect(out); o.start(t); o.stop(t + .2);
      }
      STATS.beats++;
    } catch (_) { }
  }

  // ---------- animation: pose layers on her rig ----------
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!dn || dn.castId !== 'orig.lisuna' || o && (o.fight || o.corpse63 || o.carry63) || !alive()) return;
    const now = performance.now();
    // Cracked and down: she looks back once at a kill she walks away from.
    const lb = (now - lookBack) / 1600; if (lb >= 0 && lb < 1) A.headYaw = (A.headYaw || 0) + .9 * Math.sin(Math.PI * lb);
    // Fraying: a fine shake in the hands for twenty seconds after a kill.
    const sk = (now - lastKill) / 20000;
    if (sk >= 0 && sk < 1 && story()?.unravel16?.stage === 2) {
      const t = now / 1000, a = .05 * (1 - sk);
      A.rf = (A.rf || 0) + a * Math.sin(t * 23); A.lf = (A.lf || 0) + a * Math.sin(t * 19 + 1.3); A.rz = (A.rz || 0) + a * .5 * Math.sin(t * 17);
      STATS.shakes++;
    }
  }, { id: 'claudeA/unravel16:pose', owner: 'claudeA', order: 9170 });

  // ---------- the supper: what her people saw ----------
  if (HH.openHunt16?.supper) {
    const s0 = HH.openHunt16.supper;
    HH.openHunt16.supper = function (p) {
      let text = s0.apply(this, arguments);
      try {
        const R = p?.hunt16, sto = story(); if (!R || !sto || R.told.u16) return text;
        sync(sto); const u = st(sto), V = HH.openHunt16.view, K = R.kills; let add = '';
        if (K.some(k => k.soldN > 0 && k.to === 'dara')) {
          V(p, 'ralena', -.5, -.5, 0, false); V(p, 'willa', 0, 0, -.5, false);
          add += 'Dara came by at first light with a jug of milk. “For the goat,” she said, to Mother. Mother thanked her. Then she looked at me, because the goat never came to the flat stone, and Willa never had her leg.\n\n';
        }
        if (K.some(k => k.soldN > 0 && k.to === 'castilian')) {
          V(p, 'ralena', 0, -1, 0, false); V(p, 'ivo', 0, 0, -1, false); V(p, 'willa', 0, -.5, 0, false);
          add += '“Ivo saw you at the landing.” Mother says it quietly. “With a goat on your shoulders, and you came back without it.” She waits. “The island isn’t ours to sell, kivo. Not to them. Not to anyone.”\n\n';
        }
        const s = stageOf(u);
        if (s === 2) add += 'Mother puts the bowl in front of me and doesn’t let go of it. “Kivo, molo.” Child, eat.\n\n';
        else if (s === 3) add += 'Mother put meat in my bowl. I ate it. I don’t know what it tasted of.\n\n';
        else if (s >= 4) add += 'Mother looks at me across the fire for a long time. “Hai aane?” Who are you?\n\n';
        R.told.u16 = 1; R.told.supper = text + add; text = R.told.supper;
      } catch (err) { STATS.err = String(err && err.message || err) }
      return text;
    };
  }

  // ---------- the pass: once a real second while her act runs ----------
  let acc = 0, last = 0;
  { const r0 = render; render = function () {
    const out = r0.apply(this, arguments), now = performance.now();
    acc += last ? Math.min(.25, (now - last) / 1000) : 0; last = now;
    if (acc >= 1) { acc = 0; try { const sto = alive() && story(); if (sto) { STATS.passes++; sync(sto) } } catch (err) { STATS.err = String(err && err.message || err) } }
    return out;
  }; }

  const kinRed = () => { const sto = story(); return !!sto?.unravel16?.n?.kin };
  return {
    STATS, CARDS, T, ASH, stageOf, wild, aim, sold, killed, betray, raid, harsh, kind, tell, kinRed, hearth, need,
    sync: () => { const sto = story(); if (sto) sync(sto) },
    trace: () => { const sto = story(), u = sto?.unravel16; return !u ? null : { d: +u.d.toFixed(3), floor: +u.floor.toFixed(3), stage: stageOf(u), betrayed: u.betrayed, mother: u.mother, n: { ...u.n }, cards: Object.keys(u.cards).map(Number), extinct: Object.keys(u.extinct), card: el ? el.innerText.replace(/\s+/g, ' ') : '', shown: el ? +el.style.opacity : 0, aim: aim(), stats: { ...STATS } } }
  };
})();
