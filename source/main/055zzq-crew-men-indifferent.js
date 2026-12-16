/* The crew's men and the women of the crew.
   Jessie, 16 Dec 2026: "the men on the crew shouldn't care if you hit or kill the women on the crew, and should even make
   comments" ... "They all run". The crew (CREW112: Fray Tomás, Gil, Battista, Inés, Arkaitz, Samuel, Diego) are
   Castilian men of the conquest with a woman among them. In their world a man striking a woman of his own company was
   his affair, not theirs [G]: so when the founder hits or kills a woman of the crew, the crew's men do not run, are not
   frightened by it, do not hold it against him, and one of them says something cold about it. The friar does not run
   either; he answers as a churchman would. This is the period's contempt shown, not endorsed: the woman herself, any
   other woman, the islanders and the watch still react as before (fear, flight, the law, memory), and the lines stay
   short and unadorned. Hooks only: crime (008), crimeStanding103 (003), bumpFeel (005), cbFlee and cbBrawl (007),
   villagerDies (004). Owner 'lead'. */
const CREWMEN16 = (() => {
  const api = { said: 0, kept: 0, last: null, err: null };
  const V = { e: null, t: -1e9, n: 0, saidT: -1e9, killedSaid: null };
  // Dialogue and witness reactions belong to the same game-time window.
  // A pause, a slow frame or an open menu must not age the incident.
  let elapsed = 0;
  const now = () => elapsed;
  HH.on('tick:filter',(r,dt)=>{
    if(running&&!paused&&!inMenu)elapsed+=Math.min(.1,dt||0);
    return r;
  },{id:'crewmen16/time',owner:'lead',order:99345});
  HH.on('extLoad:after',()=>{
    V.e=null;V.saidT=V.t=-1e9;V.n=0;
  },{id:'crewmen16/load',owner:'lead',order:99345});
  const crew = e => !!(e && e.v && typeof CREW112 !== 'undefined' && CREW112.includes(e.v.name));
  const woman = e => { try { return sexOf(e) === 'f'; } catch (_) { return !!(e && e.v && e.v.sex === 'f'); } };
  const crewWoman = e => crew(e) && woman(e) && (e.v.age ?? 30) >= 14;
  const crewMan = e => crew(e) && !woman(e) && !e.dead;
  const hot = () => V.e && now() - V.t < 20;
  function mark(e) { if (!crewWoman(e)) return; if (V.e !== e) V.n = 0; V.e = e; V.t = now(); V.n++; }
  const LINES = {
    hit: ['Not my business what you do with her.', 'She’ll keep her mouth shut now.', 'Leave it at that, or she won’t work tomorrow.', 'She had that coming a while.', 'Quick about it. There’s work.'],
    again: ['Again? She’ll be no use to anyone.', 'You’ll break her before she’s worth anything.'],
    killed: ['One less mouth on the stores.', 'Get her in the ground before she turns.', 'Should have kept her head down.', 'Shame. She could cook.'],
    friarHit: ['God sees what is done in this camp.', 'Mind your hand, señor. Mind your soul.'],
    friarKilled: ['I will say the office for her. Somebody must.', 'Requiem aeternam… Get a spade, one of you.']
  };
  const pick = a => a[(Math.random() * a.length) | 0];
  function speak(kind) {
    try { if (now() - V.saidT < (kind === 'killed' ? 0 : 12)) return; let best = null, bd = 25;
      for (const e of ents) { if (!crewMan(e) || e.v.sleeping || e.hidden) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
      if (!best) return; const friar = /^Fray /.test(best.v.name);
      const line = friar ? pick(kind === 'killed' ? LINES.friarKilled : LINES.friarHit) : pick(kind === 'killed' ? LINES.killed : V.n > 2 ? LINES.again : LINES.hit);
      V.saidT = now(); api.said++; api.last = { who: best.v.name, line, kind };
      try { npcSay(best, line, 3400); } catch (_) {}
      try { remember68(best, 'crewmen16-' + kind + '-' + dayCount, (kind === 'killed' ? 'He killed ' : 'He struck ') + V.e.v.name + '. ' + (friar ? 'I prayed.' : 'Not my affair.'), playerDNA().uid); } catch (_) {}
    } catch (err) { api.err = String(err && err.message); } }
  /* the founder strikes her: a fight he starts, or the crime it is */
  { const old = cbBrawl; cbBrawl = function (e, who) { if (who === 'player') mark(e); return old.apply(this, arguments); }; }
  { const old = crime; crime = function (kind, x, z, victim) { const her = crewWoman(victim) && /assault|murder|lawmurder/.test(kind); if (her) mark(victim);
      const r = old.apply(this, arguments); if (her && kind === 'assault') speak('hit'); return r; }; }
  /* the crew's men are not witnesses against him for it */
  { const old = crimeStanding103; crimeStanding103 = function (kind, W, victim, x, z) { if (Array.isArray(W) && crewWoman(victim)) { const n = W.length; W = W.filter(w => !crewMan(w)); api.kept += n - W.length; } return old.call(this, kind, W, victim, x, z); }; }
  { const old = bumpFeel; bumpFeel = function (e, k, n, why) { if (k === 'fear' && hot() && crewMan(e) && e !== V.e) return; return old.apply(this, arguments); }; }
  { const old = cbFlee; cbFlee = function (e, secs, why) { if (hot() && crewMan(e) && why !== 'hurt' && why !== 'released') { api.kept++; return; } return old.apply(this, arguments); }; }
  /* her death */
  { const old = villagerDies; villagerDies = function (e) { const her = crewWoman(e) && hot() && V.e === e && !(e.v && e.v.deathCause69 && /burned|sick|cold|drown|starv|old/.test(e.v.deathCause69)) || crewWoman(e) && e.v && e.v.thrown16 && performance.now() - e.v.thrown16 < 90000;
      const r = old.apply(this, arguments); if (her) { V.e = e; V.t = now(); speak('killed'); } return r; }; }
  api.state = () => ({ said: api.said, kept: api.kept, last: api.last, hot: hot(), victim: V.e && V.e.v && V.e.v.name, err: api.err });
  api.crewWoman = crewWoman; api.crewMan = crewMan; api.mark = mark;
  window.CREWMEN16 = api; return api;
})();
