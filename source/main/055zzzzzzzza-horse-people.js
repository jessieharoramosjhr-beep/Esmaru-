/* ===================== [THE HORSES' PEOPLE] BEGIN · owner claudeB · HH.horsefolk16 =====================
   Jessie, 30 Dec 2026: "Read the story briefs, read the script, read about the characters, like really like figure out how this would fit into the story and fit well."
   What people have to do with the five horses (docs/HORSES-IN-THE-STORY.md; the lines, with the Castilian: docs/scripts/mateo/ash-vale/the-horses/dialogue.md). All of it [G] until Jessie has said yes.
     Battista  has it in writing whose they are, and the freight has not been paid. "They are not mine" is as good as saying who you are not.
     Gil       heard the dead man beg for them. He also saw from which side he went to the bay mare.
     Oren      has his grass eaten, and wants them off it or in the pot. Each one led away is thanked, with a hide Nessa can use: the saddle starts there.
     Bram      has every word and has never touched one. He knows how it is done; you have the hands. You can tell him where you learned it. Then he stands up for you.
               At the end he puts his hand on her neck, and you can give him the horse. What he does with it is left open.
   Nothing is told under the picture: only what they say. Who has something to say about them says so once when you come near; it is their first button and the first line of any talk with them.
   Save: HH.wild16's own record (W.folk). Performance: twice a second a look at four people, nothing else until somebody is spoken to. */
HH.horsefolk16 = (() => {
  'use strict';
  const X = HH.wild16, V = { err: null, freight: 24 }, bad = (e, w) => { V.err = (w || '') + ' ' + String(e && e.stack || e).slice(0, 300); };
  const F = () => X.W.folk || (X.W.folk = { paper: 0, gil: 0, oren: 0, n: 0, bram: 0, mules: 0, hand: 0, gift: 0, hail: {} });
  const on = () => X.story() && X.era() < 2 && !!X.W.five, me = () => playerDNA().uid, end = () => endStoryScene69();
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), nameOf = h => h && h.name || 'the horse', her = h => h.sex === 'm' ? 'him' : 'her', she = h => h.sex === 'm' ? 'He' : 'She';
  const keep = () => { try { saveGame(false); } catch (_) {} }, note = (e, k, t) => { try { remember68(e, k, t, me()); } catch (_) {} }, log = (t, e) => { try { campaignEvent70('horse16', t, e ? uid68(e) : 0); } catch (_) {} };
  const say = (e, id, line, choices) => playStoryScene69({ id: 'horse16-' + id, actor: e, title: e.v.name, gesture: 'listen', line, choices });
  const leave = { id: 'end', text: 'Leave the conversation', run: end };
  const answer = (e, id, line, then) => say(e, id, line, then || [leave]);
  const grass = () => X.W.born < dayCount || WILD.list.some(h => h.st !== 'swim' && Math.hypot(h.x - h.hx, h.z - h.hz) < 20 && Math.hypot(h.x - X.SHORE.x, h.z - X.SHORE.z) > 25);
  /* the horse that stands with you: the one on your rope, or yours */
  const yours = r => { const h = X.LEAD.h || myHorse; return h && !(h.downT > 0) && !P.riding && !TAME.on && Math.hypot(h.x - P.x, h.z - P.z) < r ? h : null; };

  /* ---------- Battista: five horses, freight not paid ---------- */
  function paper(e) {
    const f = F(), done = n => { f.paper = n; keep(); };
    return say(e, 'paper', '“Five horses for Don Álvaro de Lerma, sent on by his house. They were found loose on the road. The ship put them over the side for want of water. The freight has not been paid.”', [
      { id: 'pay', text: '“I’ll pay it.” · ' + V.freight + ' coins', run: () => { if (!pay(V.freight)) return answer(e, 'short', '“I can wait. The number can’t. It grows.”'); done(1); addFriend(e, 3); note(e, 'horse16', 'He paid the freight on his horses without being asked twice.'); log('Don Álvaro paid the freight on five horses sent from Lerma.', e); answer(e, 'paid', '“Paid. On paper they’re yours. On the grass they’re nobody’s.”'); } },
      { id: 'lerma', text: '“Send the bill to Lerma.”', run: () => { done(2); addFriend(e, -3); note(e, 'horse16', 'The house of Lerma says he is good for the freight. He says Lerma is.'); answer(e, 'lerma', '“It came from Lerma. They think you’re good for it.”'); } },
      { id: 'not', text: '“They are not mine.”', run: () => { done(3); X.W.doubt += 2; note(e, 'hands16', 'He said the horses of Don Álvaro de Lerma were not his.'); log('Battista heard Don Álvaro say that Don Álvaro’s horses were not his.', e);
        answer(e, 'not', '“It says Álvaro de Lerma. Is that not you?”', [{ id: 'is', text: '“It is. Give it here.”', run: () => answer(e, 'is', '“I thought so.”') }, { id: 'quiet', text: 'Say nothing.', run: () => answer(e, 'quiet', '“Well. The ink says they’re yours.”') }]); } }, leave]); }

  /* ---------- Gil: he was there ---------- */
  function gil(e) {
    const f = F(); return say(e, 'gil', '“Have you seen them? He begged for them. ‘Take the wagons,’ he said. ‘Leave me my horses.’ Well. Here they are.”', [
      { id: 'names', text: '“Did they have names?”', run: () => { f.gil = 1; keep(); answer(e, 'names', '“All five. I had the rope in my hand and he stood there telling me their names. The bay the others follow, that’s la Zurda. He went to her from the wrong side. I thought he was drunk.”'); } },
      { id: 'low', text: '“Keep your voice down.”', run: () => { f.gil = 1; keep(); answer(e, 'low', '“I’m the only one here who’s whispering, Mateo.”'); } },
      { id: 'sell', text: '“I’ll sell them.”', run: () => { f.gil = 1; keep(); answer(e, 'sell', '“Who to? You’re the only gentleman on the island.”'); } }, leave]); }

  /* ---------- Oren: the upper grass ---------- */
  /* an arm toward them, for four seconds */
  const PT = { b: null, h: null, t: 0, id: '' };
  function shows(e) { const h = WILD.list.find(h => !h.own16); if (h) { PT.b = e; PT.h = h; PT.t = 0; PT.id = String(uid68(e)); } }
  function where() { const h = WILD.list.find(h => !h.own16); if (h) followCampaign70({ x: h.x, z: h.z, y: h.y }, 'The horses on the upper grass'); }
  function oren(e) {
    const f = F(), yes = () => { f.oren = 1; f.n = X.W.caught; note(e, 'horse16', 'I told the newcomer about the horses on the upper grass.'); log('Oren asked for the horses to be taken off the upper grass.', e); keep(); };
    /* nobody there to translate: his own words, and his arm. The horses eat the grass. The goats do not eat. */
    if (!HH.contact18.canUnderstand(e)) return playStoryScene69({ id: 'contact18-horse16-oren', actor: e, title: e.v.name, gesture: 'listen', line: '“Toveli sitel molotha. Keremili ma molotha.”', choices: [{ id: 'look', text: 'Look where he points.', run: () => { yes(); end(); where(); shows(e); } }, leave] });
    return say(e, 'oren', '“Something is eating the upper grass. It is not mine. It is as tall as the door and it does not fear the dogs.”', [
      { id: 'mine', text: '“They came off the ship. They’re mine.”', run: () => { yes(); answer(e, 'mine', '“Then you are a herder now. Get them off the grass, or eat them. I would not mind which.”', [{ id: 'go', text: '“Where are they?”', run: () => { end(); where(); shows(e); } }, leave]); } },
      { id: 'take', text: '“I’ll take them off it.”', run: () => { yes(); answer(e, 'take', '“Do it while there is something left to stand on. After that I count goats, and I count badly when I am angry.”', [{ id: 'go', text: '“Where are they?”', run: () => { end(); where(); shows(e); } }, leave]); } }, leave]); }
  function thanks(e) {
    const f = F(), n = X.W.caught - f.n, left = WILD.list.filter(h => !h.own16).length; f.n = X.W.caught; giveItem('pelt1_72', Math.max(1, n), true); addFriend(e, left ? 2 : 5); try { gesture68(e, 'handover68'); } catch (_) {} note(e, 'horse16', left ? 'One less on the upper grass. I gave the newcomer a hide for it.' : 'The upper grass is ours again. The newcomer took every one.'); keep();
    return answer(e, 'thanks', left ? '“One less. The grass is standing up where it stood. Take this. The goat fell, nobody killed it. Nessa will tell you what a hide is good for.”' : '“I counted twice this morning. Only goats. Take this. It was going to Nessa.”'); }

  /* ---------- Bram: the words ---------- */
  function bram(e) {
    const f = F(), told = () => { f.bram = 1; keep(); };
    const how = () => { told(); answer(e, 'how', '“That you don’t. He said a horse is not broken. It is asked. Once a day, and never by an angry man. Walk where it can see you. When it worries, step back. He said that was all of it, and that it took him thirty years.”', next()); };
    const next = () => [{ id: 'come', text: '“Come and see them.”', run: () => { told(); answer(e, 'come', '“I’m fifty. I had stopped waiting.”', [{ id: 'walk', text: 'Walk with him.', run: () => { end(); try { HH.contact18.escort(e); } catch (_) {} where(); } }, leave]); } }, ...(f.mules ? [] : [{ id: 'mules', text: '“I grew up with mules.”', run: () => { told(); f.mules = 1; X.W.doubt++; addFriend(e, 5); note(e, 'mules16', 'He told me he grew up with mules. A gentleman. I said I would not say it twice.'); keep(); answer(e, 'mules', '“A gentleman, with mules.” … “I won’t say it twice. If anybody asks, I showed you.”'); } }]), leave];
    return say(e, 'bram', '“My father talked about them the way other men talk about God. I know the word for every strap. I have never touched one.”', [{ id: 'how', text: '“What did he say about catching one?”', run: how }, ...next()]); }

  /* ---------- Bram's hand on a horse's neck. No words until it lies there ---------- */
  const T = { b: null, h: null, t: 0, k: 0, s: 1, said: 0, id: '' };
  function touch(e) { const h = yours(5); if (!h) return false; const dx = e.x - h.x, dz = e.z - h.z; end(); T.b = e; T.h = h; T.t = T.k = T.said = 0; T.id = String(uid68(e)); T.s = dx * Math.cos(h.yaw) - dz * Math.sin(h.yaw) >= 0 ? 1 : -1; if (h.shy16) T.s = -h.shy16; e.v.path = null; e.v.gk = null; return true; }
  function off() { T.b = null; T.k = 0; try { HH.reach16.clear(); } catch (_) {} }
  function touchTick(dt) {
    const e = T.b, h = T.h; if (!e) return; T.t += dt; if (e.dead || h.downT > 0 || T.t > 26 || dist(h, P) > 9 || P.riding) { off(); return; } const n = h.hold16[0]; n.s = T.s; n.out = T.s > 0 ? .07 : .03; h.wait16 = .5; h.balk = .4; h.wary16 = Math.min(h.wary16 || 0, .2);   /* it stands for him */
    if (T.k > .92) { T.said += dt; if (T.said > .9 && T.said - dt <= .9) { h.lick16 = 2.4; X.sound('blow', h); } if (T.said > 2.2 && T.said - dt <= 2.2) tell(e, she(h) + '’s warm.', 3000); if (T.said > 6 && T.said - dt <= 6) { tell(e, 'He never said they were warm.', 4200); F().hand = 1; addFriend(e, 6); note(e, 'hand16', 'I put my hand on ' + nameOf(h) + '’s neck. ' + she(h) + ' was warm. My father never said they were warm.'); log('Bram Vale put his hand on a horse for the first time.', e); keep(); } if (T.said > 10) off(); } }
  /* nobody chats through it */
  let mine = false; { const was = npcSay; npcSay = function (e) { if (T.b && e === T.b && !mine) return; return was.apply(this, arguments); }; }
  const tell = (e, t, ms) => { mine = true; try { npcSay(e, t, ms); } finally { mine = false; } };
  { const was = villagerAI; villagerAI = function (e, dt) { if (e === PT.b && e) { PT.t += dt; if (PT.t > 4.2 || e.dead) PT.b = null; e.dirx = e.dirz = 0; e.wantSp = 0; faceTo(e, PT.h.x - e.x, PT.h.z - e.z, 5, dt); return; } if (e !== T.b || !T.b) return was.apply(this, arguments); const h = T.h, n = h.hold16[0], sx = Math.cos(h.yaw) * T.s, sz = -Math.sin(h.yaw) * T.s, ok = n.f > 0, x = (ok ? n.p[0] : h.x) + sx * .36, z = (ok ? n.p[2] : h.z) + sz * .36, d = Math.hypot(x - e.x, z - e.z); e.v.act = 'With the horse'; e.v.cur = 'horse16'; e.working = false;
    if (d > .22 && T.k < .1) { /* not through her: first beside her, then up to the neck */ const l = (e.x - h.x) * sx + (e.z - h.z) * sz, near = l < .6 && d > .9, tx = near ? e.x + sx : x, tz = near ? e.z + sz : z; steer(e, tx, tz, Math.min(1.0, .35 + d * .8), dt); T.k = Math.max(0, T.k - dt * 2); return; }
    e.dirx = e.dirz = 0; e.wantSp = 0; if (ok) { faceTo(e, n.p[0] - e.x, n.p[2] - e.z, 6, dt); if (d > .03 && d < .5) { /* he shifts his weight in while he reaches */ const q = Math.min(1, .22 * dt / d); e.x += (x - e.x) * q; e.z += (z - e.z) * q; } } T.k = Math.min(1, T.k + dt * (T.k < .55 ? .55 : .30)); }; }                                     /* the last bit slowly: he stops short of it, and then he does it */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (PT.b && String(dn.uid) === PT.id && !(o && (o.player63 || o.arms16))) { const k = Math.min(1, PT.t * 1.6, (4.2 - PT.t) * 2), q = k <= 0 ? 0 : k * k * (3 - 2 * k), up = Math.atan2(PT.h.y - PT.b.y, Math.max(6, dist(PT.h, PT.b))); A.ra += (1.42 + up - A.ra) * q; A.rf += (.14 - A.rf) * q; A.rz += (-.12 - A.rz) * q; return; } if (!T.b || !(T.k > 0) || String(dn.uid) !== T.id || o && (o.player63 || o.arms16)) return; const k = T.k * T.k * (3 - 2 * T.k); A.H1[1] += (-.12 - A.H1[1]) * k; A.H1[0] += (.20 - A.H1[0]) * k * .8; A.T1[1] += (.16 - A.T1[1]) * k; A.T1[0] += .05 * k; }, { id: 'horsefolk16/hand', owner: 'claudeB', order: 990020 });

  /* the palm itself goes to the place on her neck and stays there while she breathes (REACH16, made for the acted scenes) */
  const ID = { uid: 0 }, RO = { roll: -.5, out: .1, wrist: .62 };
  { const was = poseBones; poseBones = function (b, D, dn, a, m, t, o) { if (!T.b || !(T.k > .02) || !dn || !o || o.player63 || o.pose117 !== undefined || String(dn.uid) !== T.id || !HH.reach16) return was.apply(this, arguments); const n = T.h.hold16[0]; if (!(n.f > 0)) return was.apply(this, arguments); ID.uid = +dn.uid; HH.reach16.hand(ID, 1, n.p[0], n.p[1], n.p[2], T.k * T.k * (3 - 2 * T.k), RO); HH.reach16.fingers(ID, 1, 'limp', 'open', T.k); o.pose117 = null; try { return was.apply(this, arguments); } finally { delete o.pose117; } }; }

  /* ---------- and then it is his ---------- */
  function gift(e) {
    const h = myHorse; if (!h) return false; return say(e, 'gift', '“You’ll be wanting ' + her(h) + ' back.”', [
      { id: 'give', text: '“No. ' + (h.sex === 'm' ? 'He’s' : 'She’s') + ' yours.”', run: () => { give(e, h); answer(e, 'given', '“Fifty years I’ve wanted something that could take me away from here.” … “Now I don’t know which way to point ' + her(h) + '.”'); } },
      { id: 'yes', text: '“Yes.”', run: () => { F().gift = -dayCount; answer(e, 'back', '“Of course.”'); } }, leave]); }
  function give(e, h) {
    X.drop(); if (HH.saddle16) HH.saddle16.shed(h); let x = h.x, z = h.z; try { const q = campaignHome70(3), c = q && (q.door || q.lot); if (c) for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 5 + i * .3, X_ = c.x + Math.sin(a) * r, Z_ = c.z + Math.cos(a) * r, y = X.gy(X_, Z_); if (Math.abs(y - (c.y ?? y)) < 1.6 && !coll(X_, y + .7, Z_, .6, 1.4)) { x = X_; z = Z_; break; } } } catch (_) {}
    const g = X.make({ id: h.id16, name: h.name, sex: h.sex, shy: h.shy16, breed: h.breed, coat: 'bay', sock: h.sock, seed: h.seed, tr: .95, step: 4, halter16: true }, h.x, h.z, x, z); g.coat = h.coat; g.yaw = h.yaw; g.own16 = e.v.name; WILD.list.push(g); if (HORSE16.move) HORSE16.move(h, g); myHorse = null; try { syncHorseBtn(); } catch (_) {}
    F().gift = 1; addFriend(e, 14); note(e, 'gift16', 'He gave me ' + nameOf(h) + '. ' + she(h) + ' stands by my door.'); log('Don Álvaro gave ' + nameOf(h) + ' to Bram Vale.', e); keep(); }

  /* ---------- who has something to say, and how you get to it ---------- */
  const MORE = [];   /* what others add to it: 055zzzzzzzzb, the saddle */
  function topic(e) { const t = own(e); if (t || !on() || !e || !e.v || e.dead || e.v.captive) return t; for (const m of MORE) { const q = m(e); if (q) return q; } return null; }
  function own(e) {
    if (!on() || !e || !e.v || e.dead || e.v.captive) return null; const f = F(), n = e.v.name;
    if (n === 'Battista') return f.paper ? null : { n: 'The paper about the horses', t: '“You have a paper for me.”', fn: paper, h: 'Don Álvaro. A word about your horses.' };
    if (n === 'Gil') return f.gil || !(f.paper || X.W.caught || grass()) ? null : { n: 'The horses', t: '“You’ve seen the horses.”', fn: gil, h: 'You’ve seen what came ashore.' };
    if (n === 'Oren Clay') { if (!grass()) return null; if (!f.oren) return { n: 'The upper grass', t: '“What’s wrong with the grass?”', fn: oren, h: 'You. Is that yours, up there?' }; return X.W.caught > f.n ? { n: 'One horse less', t: '“There’s one less on your grass.”', fn: thanks, h: '' } : null; }
    if (n === 'Bram Vale') { if (T.b === e) return null; const h = yours(5); if (h && !f.hand) return { n: 'Let him touch ' + her(h), t: '“Put your hand here.”', fn: touch, h: '' }; if (!f.bram) return { n: 'Horses', t: '“You know about horses.”', fn: bram, h: 'Is it true? There are horses?' }; if (f.hand && f.gift < 1 && f.gift !== -dayCount && h && h === myHorse && !h.green16) return { n: 'Give him ' + nameOf(h), t: '“About ' + nameOf(h) + '.”', fn: gift, h: '' }; }
    return null; }
  HH.on('actionsFor:filter', a => { try { if (!Array.isArray(a) || bmOn || IN.on || !tgtEnt) return a; const e = tgtEnt, t = topic(e); if (!t || a.some(x => x && x.id105 === 'horse16')) return a; const out = [{ n: t.n, ic: '', story105: true, id105: 'horse16', fn: () => t.fn(e) }, ...a]; out.name = a.name; out.icon = a.icon; return out; } catch (e) { bad(e, 'actions'); return a; } }, { id: 'horsefolk16/ask', owner: 'claudeB', order: 190002 });
  /* any other talk with them can turn to it as well */
  { const was = playStoryScene69; playStoryScene69 = function (q) { try { const e = q && q.actor; if (e && Array.isArray(q.choices) && !q.mission && !/^(horse16-|response-|contact18-horse16)/.test(q.id || '') && q.choices.length < 7) { const t = topic(e); if (t && !q.choices.some(c => c.id === 'horse16')) return was.call(this, { ...q, choices: [{ id: 'horse16', text: t.t, run: () => { end(); t.fn(e); } }, ...q.choices] }); } } catch (e) { bad(e, 'scene'); } return was.apply(this, arguments); }; }
  let slow = 0; const WHO = ['Battista', 'Gil', 'Oren Clay', 'Bram Vale'];
  function tick(d) { const dt = typeof d === 'number' && d < 1 ? d : .016; if (!running) return; try { if (T.b) touchTick(dt); if ((slow -= dt) > 0) return; slow = .5; if (!on() || IN.on || inMenu || P.riding || CB.lock) return; const f = F(); for (const n of WHO) { if (f.hail[n]) continue; const e = X.person(n); if (!e || e.hidden || e.v.sleeping || dist(e, P) > 8 || Math.abs(e.y - P.y) > 3) continue; const t = topic(e); if (!t || !t.h) continue; f.hail[n] = 1; try { faceTo(e, P.x - e.x, P.z - e.z, 20, 1); } catch (_) {} npcSay(e, t.h, 4200); break; } } catch (e) { bad(e, 'tick'); } }
  HH.on('vibeTick:before', tick, { id: 'tick@horsefolk16', owner: 'claudeB' });
  return { V, T, PT, F, MORE, say, answer, leave, end, note, log, keep, on, topic, touch, give, grass, yours, tick };
})();
/* ===================== [THE HORSES' PEOPLE] END ===================== */
