/* One story (Jessie, 15 Dec 2026: "merge First Light and Dark Path into one dynamic story mode").
   The title offers one Story. Every new story lands at the canoe as a guest (the First Light route, which is the open route
   underneath: the city-law engine already moves a guest onto the Dark Path when a killing is seen, opens it when one is not,
   and offers "Take the Dark Path" in the notebook once it is open). After the cargo is ashore, a shipmate asks what you came
   for. Your answer can take the Dark Path at once, keep you a guest, or leave it to what you do; it is never asked again.
   Old First Light and Dark Path saves load exactly as before. Debug: window.STORY1 */
const STORY1 = (() => {
  const api = { fork: null, asked: false, askedAt: 0, nudged: false, unloadedAt: 0 };
  const NAME = 'Valle de la Ceniza · The Story';
  const route = () => { try { return city112()?.route() || {}; } catch (_) { return {}; } };
  const dark = () => route().current === 'darkPath';
  /* ---------- the title: one Story ---------- */
  function title() {
    try {
      const b = document.getElementById('newCampaign70'), d = document.getElementById('newDarkPath112');
      if (b) { const label = 'The Story<small>Valle de la Ceniza · guest or conqueror: what you do decides</small>', sp = b.querySelector('span') || b;
        if (sp.innerHTML !== label) sp.innerHTML = label;
        b.dataset.desc94 = 'Castile, after 1449. You come ashore by canoe as steward, with a stolen charter and seven shipmates. Fourteen people already live in Valle de la Ceniza. Ask for a place among them, or take the land the paper gives you: what you say and do decides which story this becomes.';
        b.setAttribute('aria-label', 'The Story. Valle de la Ceniza. Guest or conqueror: what you do decides.'); }
      if (d && d.style.display !== 'none') { d.style.display = 'none'; d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; }
      const h = document.getElementById('newHeir1193'), sm = h && h.querySelector('small');
      if (sm && /First Light or the Dark Path/.test(sm.textContent)) sm.textContent = 'Eighteen years on, after the Story';
    } catch (_) {}
  }
  const ts = titleScreen; titleScreen = function () { const r = ts.apply(this, arguments); title(); setTimeout(title, 0); setTimeout(title, 300); return r; };
  const sc = startCampaign70; startCampaign70 = function (r0) {
    const r = sc.apply(this, arguments);
    if (r && r0 !== 'darkPath') { try { pendingName = NAME; metaSet(curSlot, { name: NAME }); } catch (_) {} road={answers:[],day:null}; api.fork = null; api.asked = false; api.nudged = false; api.unloadedAt = 0; }
    return r;
  };
  /* a new story on the title's small island reloads the page to resize it (009) and comes back through startGame, not
     startCampaign70: name it there too, so Continue reads "The Story" rather than "World 1" */
  const fs0 = finishStart; finishStart = function (loaded) {
    const fresh = !loaded && campaignIntent70 && !(typeof HR3 !== 'undefined' && HR3.start) && CITY112.want !== 'darkPath';
    const r = fs0.apply(this, arguments);
    if (fresh) { try { pendingName = NAME; metaSet(curSlot, { name: NAME }); } catch (_) {} road={answers:[],day:null}; api.fork = null; api.asked = false; api.nudged = false; api.unloadedAt = 0; }
    return r;
  };
  /* ---------- the fork at the landing ---------- */
  const ASKERS = ['Fray Tomás', 'Gil', 'Inés'];
  function asker(maxD) {
    let best = null, bd = maxD;
    for (const n of ASKERS) { const e = campaignPerson70(n); if (!e || e.dead || e.hidden || !e.v || e.v.sleeping) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  function choose(kind, who) {
    api.fork = kind; api.asked = true; api.when = dayCount;
    try { campaignEvent70('story1-fork', kind === 'dark' ? 'At the landing ' + FAM.me + ' told the crew to take the valley as the charter gives it.' : kind === 'light' ? 'At the landing ' + FAM.me + ' told the crew they would ask the households for a place.' : 'At the landing ' + FAM.me + ' would not say what they had come for.'); } catch (_) {}
    try { endStoryScene69(); } catch (_) {}
    if (kind === 'dark') {
      setTimeout(() => { try { const C = city112(); if (!C || dark()) return; C.unlock('story', 'unlock:story1:landing:' + dayCount, dayCount, { why: 'took the charter at its word', by: who }); commitChosen112(); } catch (err) { try { logErr(err && err.message, 'story1:dark'); } catch (_) {} } }, 250);
    } else if (kind === 'light') {
      try { toast('story1', 'The crew heard your promise. Ask for a place before you settle.', 5200); } catch (_) {}
    } else {
      try { toast('story1', 'Nothing is decided. Who you become here depends on what you do.', 5200); } catch (_) {}
    }
    try { saveGame(false); } catch (_) {}
    return true;
  }
  function ask(e) {
    if (api.asked || dark() || !e) return false;
    const line = e.v.name === 'Fray Tomás'
      ? 'I read the charter aloud on the crossing. “An empty valley.” I can see the smoke from here. What shall I tell the people whose fires those are?'
      : e.v.name === 'Gil'
      ? 'That last load is enough to put a roof over us tonight. Come morning, if the people up there ask who gave us leave to stay, what do I say?'
      : 'I counted the loaves twice on the crossing. Now I’m counting hearths. When the bread runs out, how will we go to those doors?';
    const opened = playStoryScene69({ id: 'story1-fork', actor: e, title: e.v.name + ' · what we came for', line, choices: [
      { id: 'light', text: 'We ask the households for a place among them.', run: () => choose('light', e.v.name) },
      { id: 'dark', text: 'We take what the charter gives us. The valley is ours.', run: () => choose('dark', e.v.name) },
      { id: 'open', text: 'Not yet. Let me see the valley before I answer.', run: () => choose('open', e.v.name) }] });
    const scene = CINE69.scene;
    if (scene?.id === 'story1-fork') {
      scene.landingStart = performance.now();
      scene.speakerUid = uid68(e);
      const el = document.getElementById('scene69');
      if (el) { el.classList.add('landfall'); el.classList.toggle('beats', !S.reduce); }
      // Use the conversation director's existing obstruction tests and fallback angles.
      if (!S.reduce) direct78([['establish', 1.55], ['ots_them', 0]], true);
      else direct78([['ots_them', 0]], true);
    }
    return opened;
  }
  // The speaker looks back inland, then meets the steward's eyes for the question.
  HH.on('poseBones:pose', (A,D,dn) => {
    const q = CINE69.scene;
    if (!q?.landingStart || dn.uid !== q.speakerUid || S.reduce) return;
    const t = (performance.now()-q.landingStart)*.001;
    if (t >= 3.4) return;
    const look = Math.sin(Math.PI*t/3.4);
    A.H1[1] += .35*look*look;
    A.T1[1] += .11*look;
    A.H1[0] += .055*Math.sin(t*1.85);
  }, {id:'story1/glance',owner:'lead',order:99633});
  const style = document.createElement('style');
  style.textContent = `
    #scene69.landfall .sub78{background:radial-gradient(ellipse at center,rgba(13,10,7,.62),transparent 72%)}
    #scene69.landfall .sceneLine69{max-width:50ch;margin-inline:auto;text-wrap:balance}
    @media(prefers-reduced-motion:no-preference){
      #scene69.landfall.beats .sceneChoices69{animation:landingChoices 1.8s ease-out both}
      #scene69.landfall.beats .sceneChoices69:focus-within{animation:none}
      @keyframes landingChoices{0%,55%{opacity:.64;translate:0 5px}100%{opacity:1;translate:0 0}}
    }`;
  document.head.appendChild(style);
  api.ask = ask; api.choose = choose;
  function due() {
    try {
      if (api.asked || dark() || !campaignOn70() || demo94IsSandbox()) return false;
      const S = HH.shore18; if (!S || !S.active()) return false;
      const st = S.state(); if (!st.unloaded || st.met) return false;
      return true;
    } catch (_) { return false; }
  }
  let tickT = 0;
  HH.on('tick:filter', function (r, dt) {
    try {
      tickT += Math.min(.1, dt || 0); if (tickT < .5) return r; tickT = 0;
      if (!due()) return r; const t = performance.now() / 1000;
      if (!api.unloadedAt) api.unloadedAt = t;
      if (t - api.unloadedAt < 4 || !running || inMenu || paused || CINE84.on || CINE69.scene || IN.on || ACT.cur || P.dead) return r;
      const e = asker(6); if (e) { api.askedAt = t; ask(e); return r; }
      if (!api.nudged && t - api.unloadedAt > 20) { api.nudged = true; const f = asker(200); if (f) { toast('story1', f.v.name + ' wants a word before the crew goes inland.', 5000); try { followCampaign70(f, 'Talk to ' + f.v.name); } catch (_) {} } }
    } catch (_) {}
    return r;
  }, { id: 'story1/fork', owner: 'lead', order: 99300 });
  /* talking to a shipmate also asks it (if you walked away) */
  HH.on('actionsFor:filter', a => { try { if (Array.isArray(a) && due() && tgtEnt?.v && ASKERS.includes(tgtEnt.v.name)) a.unshift({ n: 'What we came for', story105: true, fn: () => ask(tgtEnt) }); } catch (_) {} return a; }, { id: 'story1/talk', owner: 'lead', order: 99301 });
  // Fragments at the water. Keep the robbery private, outside the public journal.
  const ford = [
    ['The knocking', 'Water under the boards. Three knocks. For a moment the canoe is gone. The second wagon lies on its side in the ford. A man underneath it is knocking with his ring.',
      'Put your ear to the boards', '“Mind my hand,” he says. Very politely. As if you were helping him down from a horse.',
      'Look for Gil', 'Gil is waist deep in the ford, counting the sacks that got away. He has always been quick at sums. It is almost all you know about him.'],
    ['Before it tipped', 'The wheel catches in a rut. Don Álvaro reaches past you for the reins. You shove him out of your way. His heel slips. The wagon rolls over him. You meant to get past him.',
      'Remember the weight', 'You and Gil lift until your fingers bleed. When the axle finally rises, the knocking has stopped.',
      'Remember the silence', 'You keep shouting for Gil to lift with you. He already is. The voice you can no longer hear is the one under the wagon.'],
    ['The first order', 'At the gate a boy holds out his hand for the toll. You know that hand. At eight you stood outside a kitchen with yours out until the cook tipped the scraps into the mud. You show the boy the dead man’s seal.',
      'Remember what you said', '“Open it.” He opens the gate. You make him shut it and open it again.',
      'Remember what Gil said', '“It was open, Mateo. Why make him do it twice?” You let Gil wait for an answer all the way to the coast.'],
    ['Your usual place', 'The boy at the gate has your hands at thirteen. By then you slept wherever you could. For weeks a man at the inn kept a stool for you by the fire. One evening he asked you to steal a purse from a sleeping guest.',
      'Remember the people who took you in', 'You never knew your parents. You remember a woman who warmed your shirt by the fire. A man who cut your hair with his sheep shears. In every house you slept with your shoes beside you.',
      'Remember the next evening', 'You brought him the purse. He put it away without counting. “Where were you yesterday, lad? Your supper went cold.” Ten years later you can still hear it. Somebody had noticed you were gone.']
  ];
  let road={answers:[],day:null};
  function readyRoad(){
    return api.asked && road.answers.length<ford.length && road.day!==dayCount &&
      campaignOn70() && playerDNA()?.castId==='pc.founder' && !P.dead && !ACT.cur && !realFight837();
  }
  function remember(){
    if(!readyRoad())return;
    const i=road.answers.length, f=ford[i];
    const finish=choice=>{
      if(!readyRoad()||road.answers.length!==i)return;
      road.answers.push(choice);road.day=dayCount;
      panel70(f[0],'<p>'+f[3+choice*2]+'</p>',[['fordReturn','Back to the water',()=>{closePanel();saveGame(false);}]]);
    };
    panel70(f[0],'<p>'+f[1]+'</p>',[['fordListen',f[2],()=>finish(0)],['fordLook',f[4],()=>finish(1)],['fordLeave','Let it pass',closePanel]]);
  }
  api.readyRoad=readyRoad;api.remember=remember;
  HH.on('actionsFor:filter',a=>{
    if(Array.isArray(a)&&a.some(o=>o.n==='Look at your reflection')&&readyRoad())
      a.push({n:'Remember the ford',ic:'',fn:remember});
    return a;
  },{id:'story1/ford',owner:'lead',order:250011});
  /* saved with the game */
  HH.on('extSave:filter', d => { try { d.story1 = { road:{answers:road.answers.slice(),day:road.day}, fork: api.fork, asked: api.asked, when: api.when || null }; } catch (_) {} return d; }, { id: 'story1/save', owner: 'lead', order: 99302 });
  HH.on('extLoad:after', function (d) { const s = d && d.story1; road={answers:Array.isArray(s?.road?.answers)?s.road.answers.slice(0,ford.length):[],day:s?.road?.day??null}; api.fork = s ? s.fork : null; api.when = s ? s.when : null; api.nudged = false; api.unloadedAt = 0;
    /* a save from before the merge has already chosen its route at the menu, and a game past the landing is not asked */
    let past = true; try { const st = HH.shore18?.state(); past = !st || !st.on || !!st.met; } catch (_) {}
    api.asked = s ? !!s.asked : (past || dark()); }, { id: 'story1/load', owner: 'lead', order: 99303 });
  window.STORY1 = api; return api;
})();
