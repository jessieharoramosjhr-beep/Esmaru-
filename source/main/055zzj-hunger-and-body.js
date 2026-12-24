/* HUNGER16: food, work and the body. What you eat and what you do change your fat and muscle; starving wastes you far past
   the base body and can kill you.
   Why: Jessie: "if you don't eat you start to get skinny as hell, and if you overeat and don't do much you get fat; running,
   climbing and fighting bring up muscle and help you lose weight; do actual research"; "if they're starving make them much
   skinnier than the model; research what happens to the body when you starve and add it to gameplay". Research:
   docs/BODY-SHAPE.md sections 4 and 5.
   The model (one body for the player and everyone else, hooked into what exists):
   - Energy, kept as fat mass and lean mass in kg (dn.bm16, optional). Food in, from eat() (a hunger point is about 343 kcal:
     the bar's 77 points a game day stand for 11 real days of eating [G: the 32-day year is a real year]); need out, the
     hunger bar's own drain plus work: climbing (height gained, like stairs 8.3 METs), swimming, fighting, carrying [S:
     Compendium 2024].
   - A surplus or a deficit splits between fat (9,400 kcal/kg) and lean (1,800 kcal/kg) by the Forbes curve, lean fraction
     10.4/(10.4+fat kg) [S: Hall 2007, 2008]: the lean lose muscle first, the fat lose fat. Training (sprinting, climbing,
     fighting) builds lean mass when fed [S: Bray 2012]; idleness lets it ease back.
   - Catch-up fat: after a famine the body keeps burning less, so fat returns faster than lean [S: Dulloo; Minnesota
     "fat overshoot"]. Each famine survived adds to dn.famine1 (BODYCOMP16 sends later fat to the belly) [S mixed, G].
   - Starving, by weight against a healthy weight: thin (<95%), wasting (<85%), starving (<75%), dying (<62%). Death past
     the end, or earlier from sickness [S: Keys 1950; 40-50% loss is not survived]. dn.starve1 (0..1) drives the shape
     (055zzi): far thinner than the supplied model, swollen ankles late on.
   - Refeeding: a big meal while wasting risks collapse [S: Schnitker 1951]. Small meals are safe; the Keilan and the old warn.
   Shown: the body (055zzi), pose layers (slumped, slow, head down), stamina and strength fall, the walk slows, cold bites
   sooner (MORTAL16), sickness takes hold sooner (SICK16 reads unfed72), lines for each stage, witnesses who react, a hollow
   stomach sound, and a death with a cause and a body (ROT16).
   Change to the old rule: an empty hunger bar used to drain health within about a minute. Hunger now eats the body's
   reserves instead (an empty bar for a game day is about a tenth of your weight), and starvation kills at its last stage.
   Thirst still kills fast. Saves: dn.bm16, dn.famine1 and dn.starve1 are optional; the first build reads them from fat and
   muscle. Cost: the player each frame (a few multiplies); villagers once a game day.
   Every night (Jessie, Dec 15: "I want weight to change every night"): the day's food, work and cold go into a ledger
   (dn.day16) and the body takes them while you sleep, or at dawn after a night awake; the morning says how through your
   belt and clothes. A short night while losing takes more muscle than fat [S: Nedeltcheva 2010]. Fat stages (stout, fat,
   very fat) cost wind and speed; climbing costs more for a heavier body [S: PMC3656435]; fat holds heat in the cold
   [S: Hayward & Keatinge 1981]. The heaviest body is Jessie's max-weight sculpt (fat 1, 055zzh). Others can listen:
   HUNGER16.onNight(f) (the clothes, 055zzl). */
const HUNGER16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const KC = 343, FATK = 9400, LEANK = 1800; /* kcal per hunger point; per kg fat; per kg lean */
  const SX = { f: { pmin: .14, pavg: .28, pmax: .48, W: 58 }, m: { pmin: .06, pavg: .18, pmax: .38, W: 68 } };
  const STAGES = [['', 1], ['thin', .95], ['wasting', .85], ['starving', .75], ['dying', .62]];
  const api = { STAGES, stats: { deaths: 0, refeed: 0, famines: 0 } };
  const sexOfD = d => (d.frame ?? .5) < .5 ? 'f' : 'm';
  const pctOf = (d, fat) => { const s = SX[sexOfD(d)]; return fat <= .35 ? s.pmin + (s.pavg - s.pmin) * fat / .35 : s.pavg + (s.pmax - s.pavg) * (fat - .35) / .65; };
  const fatOf = (d, p) => { const s = SX[sexOfD(d)]; return p <= s.pavg ? clamp((p - s.pmin) / (s.pavg - s.pmin) * .35, 0, .35) : clamp(.35 + (p - s.pavg) / (s.pmax - s.pavg) * .65, .35, 1.6); };
  /* the body in kg, made once from the sliders */
  function bm(d) {
    let b = d.bm16; const moved = b && d._s16 && (Math.abs((d.fat ?? .35) - d._s16[0]) > .003 || Math.abs((d.fit ?? .4) - d._s16[1]) > .003); /* the sliders were set elsewhere (Create a Sim, the old daily rule) */
    if (b && b.fm > 0 && b.ffm > 0 && !moved) return b; const keep = b ? { low: b.low, burn: b.burn } : null; const s = SX[sexOfD(d)], hk = .85 + (d.height ?? .5) * .3 + (d.shoulders ?? .5) * .1;
    const ffmN = s.W * (1 - s.pavg) * hk * (1 + ((d.baseFit ?? d.fit ?? .4) - .4) * .35), ffm = ffmN * (1 + ((d.fit ?? .4) - (d.baseFit ?? d.fit ?? .4)) * .35);
    const p = pctOf(d, d.fat ?? .35), fm = ffm * p / (1 - p);
    b = d.bm16 = { fm: +fm.toFixed(2), ffm: +ffm.toFixed(2), ffmN: +ffmN.toFixed(2), wh: +(ffmN / (1 - s.pavg)).toFixed(2), low: keep ? keep.low : 1, burn: keep ? keep.burn : 0 };
    if (!keep && (d.starve1 || 0) > 0) { b.ffm = Math.max(b.ffmN * .5, b.ffm * (1 - d.starve1 * .25)); b.fm = Math.max(.6, b.fm * (1 - d.starve1 * .6)); } /* a starved save comes back starved; a body already weighed is not starved twice */
    d._s16 = [d.fat ?? .35, d.fit ?? .4]; return b;
  }
  api.bm = bm;
  const q = d => { const b = bm(d); return (b.fm + b.ffm) / b.wh; };
  const stageOf = d => { const r = q(d); let s = ''; for (const [n, t] of STAGES) if (r < t) s = n; return s; };
  api.stageOf = stageOf; api.ratio = q;
  /* write the kg back to the sliders the body reads; bump the mesh when it shows */
  function sync(d) {
    /* lean that comes with stored fat (about a quarter of a gain, Forbes) is not muscle: muscle is lean above what the fat carries */
    const b = bm(d), p = b.fm / (b.fm + b.ffm), s0 = SX[sexOfD(d)], fmN = b.ffmN * s0.pavg / (1 - s0.pavg), r = (b.ffm - .3 * Math.max(0, b.fm - fmN)) / b.ffmN, r2 = q(d);
    /* bm() reads muscle from the person's own build (baseFit), so it is written back from there too. It used to be written back from an average
       person's .4, and the next reading took a tenth of a strong villager's weight for muscle they had never lost */
    const own = d.baseFit ?? .4, fat = fatOf(d, p), fit = clamp(own + (r - 1) * (r >= 1 ? 2.4 : 8 / 3), 0, 1), st = +clamp((.95 - r2) / .33, 0, 1).toFixed(3);
    const was = [Math.round((d.fat ?? .35) * 20), Math.round((d.fit ?? .4) * 20), Math.round((d.starve1 || 0) * 20)];
    d.fat = +Math.min(1, fat).toFixed(4); d.fit = +fit.toFixed(4); if (st > 0) d.starve1 = st; else delete d.starve1;
    if (r2 < b.low) b.low = +r2.toFixed(3);
    /* a famine survived: below 85% and back above 95% */
    if (b.low < .85 && r2 > .95) { d.famine1 = Math.min(4, (d.famine1 || 0) + 1); b.low = 1; b.burn = .12; api.stats.famines++; }
    d._s16 = [d.fat, d.fit]; if (was[2] !== Math.round((d.starve1 || 0) * 20)) d._v = (d._v || 1) + 1;
  }
  api.sync = sync;
  /* energy in kcal: split between fat and lean (Forbes), training adds lean when fed, catch-up fat while the burn is low */
  function change(d, kcal, train, days, shortSleep) {
    const b = bm(d); if (kcal > 0 && b.burn > 0) kcal *= 1 + b.burn; /* the body still burns less after a famine: fat returns first */
    /* Forbes: of each kg of weight gained or lost, 10.4/(10.4 + fat kg) is lean [S: Hall 2007]; the energy per kg is the mix */
    let pl = 10.4 / (10.4 + Math.max(.5, b.fm)); if (kcal > 0) pl *= .6; /* untrained gain is mostly fat [S: Bray 2012] */
    /* short sleep while losing: about 60% more of the loss comes from lean, 55% less from fat [S: Nedeltcheva 2010, PMC2951287] */
    if (kcal < 0 && shortSleep) pl = Math.min(.9, pl * 1.6);
    const dW = kcal / (pl * LEANK + (1 - pl) * FATK); let lean = dW * pl, fat = dW * (1 - pl);
    if (b.fm + fat < .6) { const over = (.6 - (b.fm + fat)) * FATK; fat = .6 - b.fm; lean -= over / LEANK; } /* fat runs out: the body eats its muscle [S] */
    /* the heaviest a body gets is Jessie's max-weight sculpt (fat 1): past it, the surplus is not stored [G] */
    if (fat > 0) { const s = SX[sexOfD(d)], top = (b.ffm + lean) * s.pmax / (1 - s.pmax); fat = Math.max(0, Math.min(fat, top - b.fm)); }
    b.fm = +(b.fm + fat).toFixed(4); b.ffm = +(b.ffm + lean).toFixed(4);
    const fed = q(d) > .9; if (train > 0 && fed) b.ffm += Math.min(.08 * days, train) * b.ffmN * .1; /* up to 0.8% lean a game day from hard work */
    else if (fed && days > 0) b.ffm += (b.ffmN - b.ffm) * .012 * days * (b.ffm > b.ffmN ? 1 : .5); /* untrained muscle eases back */
    if (b.burn > 0) b.burn = Math.max(0, b.burn - .02 * days);
    b.ffm = Math.max(b.ffmN * .45, b.ffm);
  }
  api.change = change;

  /* ---------- the player ---------- */
  const PL = { kin: 0, kout: 0, train: 0, lastY: null, acc: 0, refeedT: 0, said: '', saidT: -9, growlT: 0, collapse: 0 };
  api.PL = PL; PL.cold = 0;
  function playerCold() {
    try { const M = MK(); if (!M || P.inWater) return P.inWater ? .6 : 0; const a = M.weatherAt(P.x, P.z), fire = M.fireHeat(P.x, P.z);
      const roof = typeof sunFrac === 'function' && sunFrac(P.x, P.y + 1.2, P.z) === 0; if (fire > 4 || roof) return 0;
      const eff = a.t - a.wind * (3 + (a.rain > .05 ? 5 : 0)) * clamp((34 - a.t) / 12, 0, 1); return clamp((10 - eff) / 10, 0, 1); } catch (_) { return 0; } }
  api.playerCold = () => playerCold();
  const ghs = () => (S.dayLen || 10) * 60; /* seconds in a game day */
  function playerTick(dt) {
    if (!running || paused || inMenu || isCreative() || typeof P === 'undefined') return; const d = playerDNA(); if (!d) return;
    const calm = mode === 'calm', km = calm ? .4 : typeof gentleNow === 'function' && gentleNow() ? .5 : 1;
    /* the hunger bar is the stomach: while it holds food the day's need is covered; empty, the body pays */
    let need = P.hunger <= .01 ? (100 / 780) * km * (1 + (P.sprint ? .5 : 0)) : 0;
    let tr = 0;
    if (PL.lastY != null && !P.flying && !(typeof riding === 'function' && riding())) { const dy = P.y - PL.lastY; if (dy > 0 && dy < 2) { const b = bm(d); need += dy * .9 * clamp((b.fm + b.ffm) / b.wh, .6, 1.8); tr += dy * .0035; } } PL.lastY = P.y;
    /* hard work burns more than the bar shows: it comes off the body (and builds it) [S: Compendium 2024] */
    const base = (100 / 780) * km;
    if (P.inWater) { need += base * .7; tr += dt * .0006; }
    if (typeof CB !== 'undefined' && (CB.swing || CB.grap)) { need += base * .8; tr += dt * .0012; }
    if (P.sprint) { need += base * .25; tr += dt * .0005; }
    if (typeof carriedLogs78 === 'function') { const n = carriedLogs78(); if (n) { need += base * .25 * n; tr += dt * .0002 * n; } }
    /* out in the cold, unsheltered and far from a fire, the body burns its reserves to shiver */
    if (PL.cold > 0) need += base * 1.6 * PL.cold * (1 - .3 * clamp(((d.fat ?? .35) - .35) / .65, 0, 1)); /* fat holds heat [S: Hayward & Keatinge 1981] */
    PL.kout += need * dt * KC; PL.train += tr;
    /* the stomach: below the empty mark the reserves pay */
    PL.acc += dt; if (PL.acc < 2) return; const days = PL.acc / ghs(); PL.acc = 0; PL.cold = playerCold();
    const kcal = PL.kin - PL.kout; PL.kin = PL.kout = 0;
    /* Jessie: "I want weight to change every night". The day's food and work are kept in a ledger (dn.day16, optional) and
       the body takes them in its sleep, or at dawn after a night awake. The stomach, stamina and stage answer at once. */
    const L = d.day16 || (d.day16 = { kcal: 0, train: 0, days: 0 }); L.kcal = +(L.kcal + kcal).toFixed(1); L.train = +(L.train + Math.min(PL.train, .08 * days * 3)).toFixed(5); L.days = +(L.days + days).toFixed(5);
    PL.train = 0; effects(d, days);
  }
  /* the night: the ledger becomes flesh. why: 'sleep' or 'dawn' (awake all night); slept: hours of sleep that night */
  const NIGHT = { day: -1, slept: 0, listeners: [] };
  function night(why, slept) {
    const d = typeof playerDNA === 'function' ? playerDNA() : null, L = d && d.day16; if (!L || L.days < .05 || isCreative()) return null;
    const b = bm(d), w0 = b.fm + b.ffm, f0 = b.fm, m0 = b.ffm, st0 = stageOf(d), fs0 = fatStage(d);
    change(d, L.kcal, L.train, L.days, slept < 4); sync(d); delete d.day16; NIGHT.day = dayCount; NIGHT.slept = 0;
    const b1 = bm(d), out = { why, slept, kcal: Math.round(L.kcal), dW: +((b1.fm + b1.ffm) - w0).toFixed(2), dFat: +(b1.fm - f0).toFixed(2), dLean: +(b1.ffm - m0).toFixed(2), stage: stageOf(d), was: st0, fat: fatStage(d), fatWas: fs0, d };
    api.lastNight = Object.assign({}, out, { d: undefined }); d._v = (d._v || 1) + 1;
    for (const f of NIGHT.listeners) { try { f(out); } catch (e) { console.warn('hunger16 night', e); } }
    if (!out.told) morning(out);
    return out;
  }
  /* what the morning tells you, through the body and the clothes: never a scale */
  function morning(o) {
    let t = '';
    if (o.fat !== o.fatWas && FAT_ORDER.indexOf(o.fat) > FAT_ORDER.indexOf(o.fatWas)) t = FAT_SELF[o.fat] || '';
    else if (o.dW > .9) t = 'Your belt sits tighter this morning. You have put on flesh.';
    else if (o.dW > .3) t = 'You wake heavy and slow. Your belly is a little rounder.';
    else if (o.dW < -.9) t = o.dLean < o.dFat ? 'Your arms feel thinner this morning, and weaker.' : 'Your belt needs a new hole.';
    else if (o.dW < -.3) t = 'You wake lighter. Your clothes sit looser.';
    if (o.dW < 0 && o.slept < 4 && o.why === 'dawn') t = (t ? t + ' ' : '') + 'A night without sleep took more from your muscle than from your fat.';
    if (t) toast('hunger16', t, 5200);
  }
  api.night = night; api.NIGHT = NIGHT; api.onNight = f => NIGHT.listeners.push(f);
  /* sleep: three hours or more in a bed, by a fire, at an inn (not waiting) */
  if (typeof finishSleep65 === 'function') { const _fs = finishSleep65; finishSleep65 = function () { const r = _fs.apply(this, arguments);
    try { const L = typeof SLEEP65 !== 'undefined' && SLEEP65.last; if (L && L.kind !== 'wait' && L.hours > 0) { NIGHT.slept += L.hours; if (NIGHT.slept >= 3 && S.hunger16 !== false) night('sleep', NIGHT.slept); } } catch (e) { console.warn('hunger16 sleep', e); } return r; }; }
  /* dawn: a body that did not sleep still changes, once a day, after seven */
  HH.on('tick:filter', function (r) { try { if (!running || S.hunger16 === false || typeof gameHour !== 'function') return r; if (NIGHT.day !== dayCount && gameHour() >= 7 && gameHour() < 12) { if (NIGHT.day < 0) NIGHT.day = dayCount; else if (!night('dawn', NIGHT.slept)) NIGHT.day = dayCount; /* nothing to weigh: once is enough */ } } catch (_) {} return r; }, { id: 'claude1/hunger16:dawn', owner: 'claude1', order: 99432 });
  /* fat stages, by body fat for the sex [G from ACE-style categories; the heaviest is the max-weight sculpt, fat 1] */
  const FAT_ORDER = ['', 'stout', 'fat', 'very fat'];
  const FAT_AT = { m: [.25, .30, .35], f: [.35, .40, .45] };
  function fatStage(d) { const b = bm(d), p = b.fm / (b.fm + b.ffm), t = FAT_AT[sexOfD(d)]; return p >= t[2] ? 'very fat' : p >= t[1] ? 'fat' : p >= t[0] ? 'stout' : ''; }
  api.fatStage = fatStage; api.FAT_ORDER = FAT_ORDER;
  const FAT_SELF = { stout: 'You have grown stout. Your belt has moved out a hole.', fat: 'You have grown fat. The stairs and the slopes leave you short of wind.', 'very fat': 'You are very fat now. Your knees ache on the climb and your wind is gone in a few strides.' };
  /* eating: every hunger point is energy; overeating is a surplus; a feast on a wasted body is dangerous */
  { const _e = eat; eat = function (h) {
    const d = typeof playerDNA === 'function' ? playerDNA() : null, keep = d ? [d.fat, d.fit] : null, h0 = P.hunger, full0 = P.hunger >= 99 && P.thirst >= 99 && P.hp >= 99;
    const r = _e.apply(this, arguments);
    try { if (d && h && h.food && !isCreative()) { d.fat = keep[0]; d.fit = keep[1]; /* the old "full means fatter" rule is replaced by the energy balance */
        const pts = h.food.hunger || 0, over = Math.max(0, h0 + pts - 100); PL.kin += over * KC; /* only what the full stomach can't hold is a surplus */
        /* stuffed: a heavy, full belly slows you and takes your wind for a while [S: exercise soon after a large meal brings
           discomfort and lower performance; G: about a game hour] */
        if (pts > 0 && (full0 || h0 >= 97)) { stuffed(30); try { PALE_VOICE.say('noRoom16', 'eating on a full stomach'); } catch (_) {} }
        else if (over >= 15) { stuffed(Math.min(90, over * 2)); try { PALE_VOICE.say('burst16', 'ate well past full'); } catch (_) {} }
        const st = stageOf(d); if ((st === 'starving' || st === 'dying' || st === 'wasting') && pts >= 25) refeed(d, pts, st);
        if (P.hunger <= h0 && h0 < 99) PL.kin -= Math.max(0, h0 + pts - 100) * KC; } } catch (e) { console.warn('hunger16 eat', e); }
    return r; }; }
  { const _ax = addXP; addXP = function (k, n) { const d = typeof playerDNA === 'function' ? playerDNA() : null, f = d && d.fit; const r = _ax.apply(this, arguments);
    try { if (d && (k === 'strength' || k === 'martial') && n > 0) { d.fit = f; PL.train += n * .002; } } catch (_) {} return r; }; }
  function stuffed(sec) { PL.stuffed = Math.max(PL.stuffed || 0, sec); if (sec >= 30 && !PL.stuffSaid) { PL.stuffSaid = 1; toast('hunger16', 'Your belly is tight as a drum. You won’t be running for a while.', 3200); } }
  api.stuffed = () => PL.stuffed || 0;
  function refeed(d, pts, st) {
    const risk = (st === 'dying' ? .5 : st === 'starving' ? .3 : .1) * pts / 40; PL.refeedT = performance.now();
    if (Math.random() < risk) { api.stats.refeed++; P.hp = Math.max(1, P.hp - (st === 'dying' ? 45 : 25)); P.stam = 0; PL.collapse = 6;
      toast('hunger16', 'Your heart races and your hands won’t stop shaking. Too much, too fast after so long.', 5200); warnNear(true); }
    else if (st !== 'wasting') toast('hunger16', 'Slowly. A little at a time, or it will kill you.', 3600);
  }
  /* a Keilan or an old one nearby sees it */
  const KPH = [{ id: 'h16slow', k: 'Kalu ithe, kalu. Ma oka.', gloss: 'little eat, little. not much', en: 'Eat a little, a little. Not much.', use: 'Warning the starved not to gorge', words: [{ f: 'Kalu', lemma: 'kalu', sfx: [] }, { f: 'ithe', lemma: 'ithe', sfx: [] }, { f: 'kalu', lemma: 'kalu', sfx: [] }, { f: 'Ma', lemma: 'ma', sfx: [] }, { f: 'oka', lemma: 'oka', sfx: [] }] },
    { id: 'h16bones', k: 'Laatsu aatha. Ithe!', gloss: 'bone exist-witnessed. eat', en: 'You are bones. Eat!', use: 'Seeing someone wasted by hunger', words: [{ f: 'Laatsu', lemma: 'laatsu', sfx: [] }, { f: 'aatha', lemma: 'aa', sfx: ['tha'] }, { f: 'Ithe', lemma: 'ithe', sfx: [] }] }];
  try { if (typeof KEILAN72 !== 'undefined') for (const p of KPH) if (!KEILAN72.phrases.some(x => x.id === p.id)) KEILAN72.phrases.push(p); } catch (_) {}
  const SEEN = { thin: ['You’ve gone thin.', 'Are you eating at all?', 'There’s nothing to you.'], wasting: ['God help you, you’re wasting away.', 'Sit. I’ll find you bread.', 'Your cheeks have fallen in.'],
    starving: ['Mother of God. Look at you.', 'Don’t die on us. Eat something.', 'He’s skin on bones.', 'She’s skin on bones.'], dying: ['Someone fetch the priest.', '…', 'There’s no getting up from that.'],
    slow: ['Slowly! Broth first, not meat.', 'A little at a time, or the food will kill you.'] };
  function warnNear(refeeding) {
    try { for (const o of ents) { if (o.dead || o.type !== 'villager' || !o.v || Math.hypot(o.x - P.x, o.z - P.z) > 9) continue;
      const wise = o.v.native63 || (o.v.age ?? 30) >= 55 || foodKnow(o) > .55; const st = stageOf(playerDNA());
      if (refeeding && wise) { if (o.v.native63 && typeof islanderSay72 === 'function') islanderSay72(o, 'h16slow'); else npcSay(o, SEEN.slow[(Math.random() * 2) | 0], 3600); return; }
      if (!refeeding && SEEN[st]) { const L = SEEN[st].filter(s => !/^(He|She)/.test(s) || (/^She/.test(s) === (sexOfD(playerDNA()) === 'f'))); if (o.v.native63 && st !== 'thin' && typeof islanderSay72 === 'function') islanderSay72(o, 'h16bones'); else npcSay(o, L[(Math.random() * L.length) | 0], 3600); return; } } } catch (_) {}
  }
  /* Alvaro's own voice (Jessie, Dec 15), through his voice (PALE_VOICE: founder only, never over another line or a scene):
     an empty stomach, irritated; wasting with nothing to eat, weak and bitter. */
  const VO = {
    hungry16:   { file: 'maldita-sea-me-muero-de-hambre', es: 'Maldita sea… me muero de hambre.', en: 'Damn it… I’m starving.', gain: 1.3, rest: 150 },
    breadless16: { file: 'ni-un-maldito-pedazo-de-pan', es: 'Ni un maldito pedazo de pan…', en: 'Not one damned piece of bread…', gain: 1.5, rest: 180 },
    /* overeating: food pushed on a full stomach (annoyed, groaning), and a meal well past full (suppressing a burp) */
    noRoom16: { file: 'no-me-cabe-un-bocado-mas', es: '¡Por Dios! No me cabe un bocado más.', en: 'By God! I can’t fit another bite.', gain: 1, rest: 45 },
    burst16:  { file: 'joder-voy-a-reventar', es: '¡Joder, voy a reventar!', en: 'Fuck, I’m going to burst!', gain: .95, rest: 60 }
  };
  try { if (typeof PALE_VOICE !== 'undefined' && PALE_VOICE.LINES) { for (const k in VO) if (!PALE_VOICE.LINES[k]) PALE_VOICE.LINES[k] = VO[k];
    /* if his lines were already being fetched, fetch these two as well */
    if (PALE_VOICE.loading && typeof AC !== 'undefined' && AC) for (const k in VO) fetch('./audio/voice/alvaro/' + VO[k].file + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(buf => { PALE_VOICE.buffers[k] = buf; }).catch(() => {}); } } catch (_) {}
  const hasFood = () => { try { for (const k in inv) if (inv[k] > 0 && ITEMS[k] && ITEMS[k].food && ITEMS[k].food.hunger > 0) return true; } catch (_) {} return false; };
  function voice(st) {
    if (typeof PALE_VOICE === 'undefined' || !PALE_VOICE.say) return;
    if ((st === 'wasting' || st === 'starving' || st === 'dying') && !hasFood()) { if (PALE_VOICE.say('breadless16', 'starving, no food')) return; }
    if (P.hunger < 12 && st !== 'dying') PALE_VOICE.say('hungry16', 'empty stomach');
  }
  api.voice = voice; api.VO = VO;
  const SELF = { thin: 'Your belt needs a new hole. You’ve gone thin.', wasting: 'Your arms have gone to rope and your knees knock. You are wasting.', starving: 'Your ankles are swollen and the cold gets into your bones. You are starving.', dying: 'You can barely stand. If you don’t eat, you will die.' };
  function effects(d, days) {
    const st = stageOf(d); const now = performance.now() / 1000;
    if (st !== PL.said) { if (STAGES.findIndex(s => s[0] === st) > STAGES.findIndex(s => s[0] === PL.said) && SELF[st]) { toast('hunger16', SELF[st], 5200); setTimeout(() => warnNear(false), 2500); } PL.said = st; }
    if (d.famine1 > (PL.fam || 0)) { if (PL.fam != null) toast('hunger16', 'You came through the hunger. You know now what the land gives when the stores are empty.', 4800); PL.fam = d.famine1; } else if (PL.fam == null) PL.fam = d.famine1 || 0;
    if (st === 'dying' && mode === 'survival') { P.hp = Math.max(0, P.hp - 18 * days * 24); if (P.hp <= 0) { api.stats.deaths++; try { campaignEvent70 && campaignEvent70('starved', 'You starved.', d.uid); } catch (_) {} blackOut(); } }
    if (st && now - PL.growlT > 40 && P.hunger < 25) { PL.growlT = now; growl(st); }
    try { voice(st); } catch (_) {}
  }
  /* the per-frame part: stamina, health, strength and speed answer the stage */
  const CAP = { '': [1, 1, 1], thin: [.9, 1, .97], wasting: [.75, .85, .9], starving: [.5, .65, .8], dying: [.3, .45, .65] };
  const FCAP = { '': [1, 1, 1], stout: [1, 1, 1], fat: [.88, 1, .96], 'very fat': [.75, 1, .9] };
  api.cap = () => { const d = playerDNA(), c = CAP[stageOf(d)] || CAP[''], f = FCAP[fatStage(d)] || FCAP['']; return [c[0] * f[0], c[1] * f[1], c[2] * f[2]]; };
  HH.on('tick:filter', function (r, dt) {
    try { if (S.hunger16 === false) return r; playerTick(dt || 0); if (!running || isCreative()) return r; const c = api.cap();
      if (PL.stuffed > 0) { PL.stuffed -= dt || 0; if (P.stam > 70) P.stam = 70; if (PL.stuffed <= 0) PL.stuffSaid = 0; }
      if (P.stam > 100 * c[0]) P.stam = 100 * c[0]; if (P.hp > 100 * c[1]) P.hp = 100 * c[1]; if (PL.collapse > 0) { PL.collapse -= dt || 0; P.sprint = false; } } catch (e) { if (!api.err) { api.err = String(e && e.stack || e); console.warn('hunger16', e); } }
    return r; }, { id: 'claude1/hunger16:tick', owner: 'claude1', order: 99430 });
  /* the old rule: an empty bar drained health within a minute. Now only thirst does; hunger takes the body instead */
  { const _u = updateStats; updateStats = function (dt) { const hp = P.hp, hungerOnly = P.hunger <= 0 && P.thirst > 0; const r = _u.apply(this, arguments);
    try { if (S.hunger16 !== false && hungerOnly && !isCreative() && P.hp < hp) P.hp = hp; } catch (_) {} return r; }; }
  if (typeof carrySpeed78 === 'function') { const _c = carrySpeed78; carrySpeed78 = function () { const v = _c.apply(this, arguments); try { if (S.hunger16 !== false && !isCreative() && !(riding?.() || P.flying)) return v * api.cap()[2] * (PL.stuffed > 0 ? .88 : 1); } catch (_) {} return v; }; }
  /* a hollow stomach: a low growl from the audio graph, no files */
  function growl(st) {
    try { const A = typeof audioCtx !== 'undefined' && audioCtx || (typeof AC !== 'undefined' && AC) || null; if (!A || !A.createOscillator || S.sfx === false) return;
      const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 70; f.type = 'lowpass'; f.frequency.value = 220;
      const t = A.currentTime; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(48, t + .9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(st === 'dying' ? .05 : .09, t + .2); g.gain.linearRampToValueAtTime(0, t + 1.1);
      o.connect(f); f.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 1.2); } catch (_) {}
  }

  /* ---------- the web: what HUNGER16 takes from and gives to the other systems ----------
     WEB16 (the land): wild food is the field's fruit and green at home, shellfish on the coast, all of it seasonal; a dry
       year starves the green, a locust calima strips it [S: fern-root gofio in hunger years, ULL "El gofio"; RAE TDHLE helecho].
     MORTAL16 (the body and know-how): who can find wild food is their 'food' know-how, or the Keilan foodways a settler has
       learned (tongueOf72); surviving a famine and seeing someone starve teach it. Cold costs energy: shivering burns 2-5x
       resting [S: NCBI NBK545239; Eyolfson 2001]. Hunger makes cold worse (the step in 055zze reads v.starve16).
     SICK16: fever burns about 12% more per degree, the flux wastes what is eaten, the sick eat less [S: fever 10-13%/C];
       a starving body falls ill more often and dies of it more often (055zzg reads v.starve16).
     ROT16: a starved body is drawn starved (its DNA carries starve1) and dries toward leather rather than bloating
       [S: s00414-023-02986-3, desiccation likelier in lean bodies; mixed evidence]. */
  const MK = () => typeof MORTAL16 !== 'undefined' ? MORTAL16 : null;
  function foodKnow(e) { let k = 0; try { const M = MK(); if (M) k = M.kh(e).food || 0; } catch (_) {} try { if (typeof tongueOf72 === 'function') k = Math.max(k, (tongueOf72(e).foodways72 || 0) / 100); } catch (_) {} return k; }
  function wildAt(x, z) {
    try { if (typeof WEB16 === 'undefined' || !WEB16.F.built) return .3; const F = WEB16.F, i = WEB16.ci(x, z), G = WEB16.GX;
      let shore = 0; const cx = i % G, cz = (i / G) | 0; for (let dz = -3; dz <= 3 && !shore; dz++) for (let dx = -3; dx <= 3; dx++) { const x2 = cx + dx, z2 = cz + dz; if (x2 < 0 || z2 < 0 || x2 >= G || z2 >= WEB16.GZ) continue; if (F.coast[x2 + z2 * G]) { shore = 1; break; } }
      const land = F.fruit[i] * .55 + F.green[i] * .2 + F.bloom[i] * .05; return clamp((land + shore * .25) * (WEB16.W.locust ? .35 : 1) * (1 - F.snow[i] * .8), 0, 1); } catch (_) { return .3; }
  }
  api.foodKnow = foodKnow; api.wildAt = wildAt;
  function learnFood(e, amt, why) { try { const M = MK(); if (M) M.learn(e, 'food', amt, why); } catch (_) {} }
  /* cold hours: read from MORTAL16's body once a real second (no allocation) */
  let shAcc = 0;
  HH.on('tick:filter', function (r, dt) {
    try { if (!running || S.hunger16 === false || !MK()) return r; shAcc += dt || 0; if (shAcc < 1) return r; const dh = shAcc / (ghs() / 24); shAcc = 0;
      for (let k = 0; k < ents.length; k++) { const e = ents[k], b = !e.dead && e.type === 'villager' && e.v && e.v.m16; if (!b) continue; if (b.core < 36.2 || b.stage === 'cold' || b.stage === 'umbles') e.v.shiver16 = (e.v.shiver16 || 0) + Math.min(dh, 1); }
    } catch (_) {} return r; }, { id: 'claude1/hunger16:shiver', owner: 'claude1', order: 99424 });
  const SHIVER_KC = 1100; /* kcal per game hour of shivering [G: ~2.5x resting for a real hour, scaled like the hunger bar] */
  function starveDeath(e, why) {
    const v = e.v; v.deathCause69 = 'hunger'; api.stats.deaths++;
    try { socLog72('hunger', v.name + ' ' + why + '.'); } catch (_) {}
    for (const o of ents) if (o !== e && !o.dead && o.type === 'villager' && o.v && Math.hypot(o.x - e.x, o.z - e.z) < 30) learnFood(o, .2, 'saw ' + v.name + ' starve');
    try { event71('starved16', { person: +(v.dna && v.dna.uid) || 0, witnesses: typeof visibleWitnesses71 === 'function' ? visibleWitnesses71(e) : [] }); } catch (_) {}
    try { villagerDies(e); } catch (err) { console.warn('hunger16', err); }
  }
  /* ---------- everyone else, once a game day ---------- */
  /* the last meal of the day (23 Dec: the whole village used to starve in its first week, with food in the house). A villager
     who missed the supper pot was marked unfed, and one mark cost a whole game day of food, eleven days of a real body, though
     their own household's store was full. Now a home feeds its own first [G; S: household silos and shared cliff granaries,
     docs/BODY-SHAPE.md §6]. The crew ashore eat the ship's biscuit while it lasts [G: SHIP_DAYS; no source for this crew]. */
  const SHIP_DAYS = 10, MEAL = { day: -1 }, MISSED = [.55, .35, .2]; /* a missed supper is not a day of nothing: the share still eaten on the 1st, 2nd and later days [G] */
  function lastMeal() {
    if (MEAL.day === dayCount) return; MEAL.day = dayCount; const S72 = typeof society72 === 'function' ? society72() : null;
    for (const e of villagers()) { const v = e.v; if (e.dead || !v) continue; v.store16 = 0; if (v.captive) continue;
      const hh = S72 && typeof household72 === 'function' ? household72(e) : null, has = hh && S72.pantry && S72.pantry[hh] || 0;
      if (v.fed === false && has >= 1 && !(typeof enslaved72 === 'function' && enslaved72(e))) { S72.pantry[hh] = has - 1; v.fed = true; v.unfed72 = 0; v.store16 = 1; api.stats.home = (api.stats.home || 0) + 1; }
      else if (has >= 1 && v.fed !== false) v.store16 = 1; /* their bread comes from home: a short town store is not theirs */
      else if (!v.native63 && dayCount <= SHIP_DAYS) { v.store16 = .85; if (v.fed === false) { v.fed = true; v.unfed72 = 0; } } }
  }
  api.lastMeal = lastMeal;
  if (typeof hungerDaily72 === 'function') { const _h = hungerDaily72; hungerDaily72 = function () { try { if (S.hunger16 !== false) lastMeal(); } catch (e) { console.warn('hunger16 meal', e); } return _h.apply(this, arguments); }; }
  const VDAY = { last: -1 };
  function villagersDaily(only) {
    const all = villagers(), V = only || all, shortTown = (town.stock.bread || 0) + (town.stock.wheat || 0) / 3 < all.length * .5;
    if (!only) lastMeal();
    for (const e of V) { if (e.dead || !e.v || !e.v.dna) continue; const d = e.v.dna, v = e.v;
      const unfed = v.fed === false || (v.unfed72 || 0) > 0; const poor = v.captive || /servant|enslav/.test(String(v.bg || ''));
      const need = 77 * KC * (/wood|stone|smith|farm|guard|waterbearer|sexton|miller|groom|warden|raker|collector/.test(v.job && v.job.k || '') ? 1.35 : 1) *
        Math.pow(Math.min(1, q(d)), 2.5); /* a wasted body burns less: smaller, slower, colder [S: Minnesota study, Müller 2015, PMID 26399868; G: the exponent] */
      let ate = unfed ? MISSED[Math.min(2, Math.max(0, (v.unfed72 || 1) - 1))] : Math.max(v.store16 || 0, shortTown ? (poor ? .45 : .7) : 1);
      /* the land: someone who knows it finds fern root, mocan, shellfish */
      if (ate < 1 && !v.captive) { const [hx, hz] = (() => { try { const b = propById(v.home); if (b) return [b.cx, b.cz]; } catch (_) {} return [e.x, e.z]; })(); const f = Math.min(1 - ate, foodKnow(e) * wildAt(hx, hz) * .8); if (f > .05) { ate += f; v.forage16 = dayCount; } }
      /* sickness: fever burns, the flux wastes, the sick eat less */
      let burn = need; const s = v.s16; if (s) { burn += need * .25 * (s.sev || .3); ate *= s.k === 'flux' ? .55 : .8; }
      /* the cold */
      const sh = v.shiver16 || 0; v.shiver16 = 0; burn += sh * SHIVER_KC;
      const r0 = q(d), st0 = stageOf(d);
      if (ate >= 1 && !s && sh < .5 && r0 >= .97 && !(d.starve1 > 0) && !v.fed16) { sync(d); v.starve16 = ''; continue; } /* fed, well and whole: the old daily rule keeps them */
      if (ate >= 1 && r0 < .97) ate = 1.25; /* fed again after hunger: they eat more than they burn, and fill out */
      const fam0 = d.famine1 || 0; const given = v.fed16 || 0; v.fed16 = 0; change(d, need * ate - burn + given, 0, 1); sync(d); /* what they ate, less what the day, the fever and the cold burned */
      if ((d.famine1 || 0) > fam0) { learnFood(e, .15, 'came through the hunger alive'); try { remember68(e, 'famine16', 'Lived through the hunger of day ' + dayCount + '.'); } catch (_) {} }
      const st = stageOf(d); v.starve16 = st;
      /* fed too fast after long hunger: the body can fail [S: Schnitker 1951]; those who know eat a little at a time */
      if ((st0 === 'starving' || st0 === 'dying') && ate >= 1 && Math.random() < (st0 === 'dying' ? .12 : .05) * (1 - foodKnow(e))) { starveDeath(e, 'died eating after the long hunger; it came too fast'); continue; }
      if (st === 'dying' || q(d) < .56) { if (Math.random() < (q(d) < .56 ? 1 : .35)) starveDeath(e, 'starved to death'); }
    }
  }
  HH.on('neighbourTick:before', function () { try { if (!running || S.hunger16 === false || VDAY.last === dayCount) return; const f = VDAY.last < 0; VDAY.last = dayCount; if (!f) villagersDaily(); } catch (e) { console.warn('hunger16 daily', e); } }, { id: 'claude1/hunger16:daily', owner: 'claude1', order: -6200 });
  /* the record says how they died */
  if (typeof naturalDeathNotice69 === 'function') { const _n = naturalDeathNotice69; naturalDeathNotice69 = function (e) { const r = _n.apply(this, arguments); try { if (e && e.v && e.v.deathCause69 === 'hunger') return r.replace(' died,', ' starved to death,'); } catch (_) {} return r; }; }
  /* ROT16: the starved lie lean; they dry before they rot */
  if (typeof deathAftermath === 'function') { const _da = deathAftermath; deathAftermath = function (e) { const r = _da.apply(this, arguments);
    try { const st = e && e.v && e.v.dna && e.v.dna.starve1 || 0; if (st > 0) { const p = props.find(p => p.tid === 'body' && p.victim === e.v.name); if (p) { p.dry16 = Math.max(p.dry16 || 0, .2 + st * .35); p.starved16 = +st.toFixed(2); } } } catch (_) {} return r; }; }
  /* the player can feed them: a little at a time is safe; a feast for the dying can kill */
  const FOODK = ['berries', 'fernroot119', 'wheat', 'fernbread119', 'fish72', 'fish119', 'raw_meat', 'bread', 'stew', 'cooked_meat'];
  function nearestHungry() { if (typeof P === 'undefined') return null; let best = null, bd = 2.6; for (const e of ents) { const s = !e.dead && e.type === 'villager' && e.v && e.v.starve16; if (!s || s === 'thin') continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } } return best; }
  function feed(e) {
    const k = isCreative() ? 'bread' : FOODK.find(k => (inv[k] || 0) > 0 && ITEMS[k] && ITEMS[k].food); if (!k) { toast('hunger16', 'You have no food to give.', 2200); return; }
    if (!isCreative()) takeItem(k, 1); const pts = ITEMS[k].food.hunger || 10, d = e.v.dna, st = e.v.starve16; e.v.fed = true; e.v.unfed72 = 0;
    if (st === 'dying' && pts >= 25 && Math.random() < .12 * (1 - foodKnow(e))) { npcSay(e, '…', 2000); starveDeath(e, 'died eating the food you gave; it came too fast after the long hunger'); return; }
    e.v.fed16 = (e.v.fed16 || 0) + pts * KC * 1.4; api.stats.fed = (api.stats.fed || 0) + 1; /* the body takes it at night (villagersDaily) */
    try { npcSay(e, st === 'dying' ? '…God… bless you…' : 'Thank you. I hadn’t eaten in days.', 2800); } catch (_) {}
    try { remember68(e, 'fed16', 'You gave me ' + (ITEMS[k].label || k).toLowerCase() + ' when I was starving.'); } catch (_) {}
    try { if (typeof regard72 === 'function' && e.v.native63) regard72(e, 5, 'You fed one of the Keilan who was starving'); } catch (_) {}
    try { event71('fed16', { person: +(d && d.uid) || 0, witnesses: typeof visibleWitnesses71 === 'function' ? visibleWitnesses71(e) : [] }); } catch (_) {}
    if (pts >= 25 && st !== 'wasting') warnNear(true);
  }
  /* first contact (052, the landing): until you share words, Y on a Keilan plays the gesture exchange and the action menu
     can't be reached. Holding out food needs no language: when they are wasting and you carry food, it is a gesture there. */
  if (typeof playStoryScene69 === 'function') { const _ps = playStoryScene69; playStoryScene69 = function (o) {
    try { const a = o && o.actor; if (o && /^contact18-/.test(o.id || '') && a && a.v && /wasting|starving|dying/.test(a.v.starve16 || '') && Array.isArray(o.choices) && (isCreative() || FOODK.some(k => (inv[k] || 0) > 0)))
      o.choices = [{ id: 'food16', text: 'Hold out food.', run: () => { try { endStoryScene69(); } catch (_) {} feed(a); } }].concat(o.choices); } catch (_) {}
    return _ps.apply(this, arguments); }; }
  api.feed = feed; api.nearestHungry = nearestHungry; api.daily = villagersDaily; api.starveDeath = starveDeath;
  HH.on('actionsFor:filter', function (a) {
    try { if (typeof bmOn !== 'undefined' && bmOn || IN.on || S.hunger16 === false) return a; const e = nearestHungry(); if (!e) return a;
      a.unshift({ n: 'Give ' + e.v.name + ' food (' + e.v.starve16 + ')', ic: '', fn: () => feed(e) }); } catch (_) {} return a;
  }, { id: 'claude1/hunger16:acts', owner: 'claude1', order: 99436 });
  /* physDaily moves fat and muscle the old way; the energy balance owns the player’s now */
  { const _p = physDaily; physDaily = function () { const d = playerDNA(), k = d && [d.fat, d.fit], on = S.hunger16 !== false;
    /* and for anyone hungry: the old rule thinned the same people a second time whenever the town store was low */
    const thin = on ? villagers().filter(e => e.v && e.v.dna && (e.v.starve16 || e.v.dna.starve1 > 0 || q(e.v.dna) < .97)).map(e => [e.v.dna, e.v.dna.fat, e.v.dna.fit]) : [];
    const r = _p.apply(this, arguments); try { if (k && on) { d.fat = k[0]; d.fit = k[1]; } for (const t of thin) { t[0].fat = t[1]; t[0].fit = t[2]; } } catch (_) {} return r; }; }
  /* pose: slumped, slow, head down, arms hanging */
  const byUid = new Map(); let byT = 0;
  function index() { const t = performance.now(); if (t - byT < 700) return; byT = t; byUid.clear(); try { for (const e of ents) if (e.v && e.v.dna && e.v.starve16 && e.v.starve16 !== 'thin') byUid.set(e.v.dna.uid, e.v.starve16); const d = playerDNA(); const s = stageOf(d); if (s && s !== 'thin') byUid.set(d.uid, s); } catch (_) {} }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!dn || o && (o.fight || o.corpse63 || o.carry63)) return; index(); const s = byUid.get(dn.uid); if (!s) return;
    const w = s === 'wasting' ? .4 : s === 'starving' ? .75 : 1, t = A.t || performance.now() / 1000, u = (+dn.uid || 7) % 11;
    A.T1[0] -= .1 * w; A.H1[0] -= .16 * w; A.la *= 1 - .35 * w; A.ra *= 1 - .35 * w; A.lz += .05 * w; A.rz -= .05 * w;
    if (s === 'dying') A.P0[3] += Math.sin(t * .8 + u) * .04;
  }, { id: 'claude1/hunger16:pose', owner: 'claude1', order: 99431 });
  if (typeof steer === 'function') { const _st = steer; steer = function (e, tx, tz, speed, dt) { const s = e && e.v && e.v.starve16; if (s && s !== 'thin') speed *= s === 'wasting' ? .9 : s === 'starving' ? .78 : .6; return _st.apply(this, arguments.length > 3 ? [e, tx, tz, speed, dt] : arguments); }; }
  return api;
})();
try { window.HUNGER16 = HUNGER16; } catch (_) {}
