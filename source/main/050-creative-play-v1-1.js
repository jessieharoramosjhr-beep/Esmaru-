/* ===================== [CREATIVE PLAY v1.1] END ===================== */

/* ===================== [THE WEIGHT v1.2] (owner claudeA) =====================
   Jessie: "you should be able to kill anyone in the game but it should feel heavy, not fun. It's a game about colonialism,
   somebody's life is being taken." Her answers: a strong minute that lingers for days; show who they were, their family
   coming, their absence and their last words; strong blood; it never gets easier. Children can never be killed. The law is
   unjust the way colonial law was, and in Creative you choose which group rules. Story people can die and the story bends.
   Afterwards: revenge, fear, mourning rites in the victim's culture, orphans.
   Music: "The Weight of a Life" v1.2.2 (Codex), one 30 s loop per culture, chosen by the PLAYER's upbringing.
   Debug: window.WEIGHT12. */
(function () {
  'use strict';
  const WG = { v: 1, err: [], kills: 0, deaths: [], linger: 0, scale: 1, moment: null, revenge: [], rites: [], music: null, dreamt: -1, lastDay: -1, plays: 0, spared: 0, unpunished: 0 };
  window.WEIGHT12 = WG;
  const err = (w, x) => { WG.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (WG.err.length > 40) WG.err.shift(); };
  const LINES = {"keilan":{"last":[["Inu… aulin humen.","Mother… the light is dark."],["Nen kivoli… hai hokane?","My children… who will carry them?"],["Ma teku… ma teku.","Not now… not now."]],"mourn":[["Nuve, nuve. Kaisola vasta.","Come home, come home. The lamp is kept."],["Hai si thunsoilne?","Who killed you?"],["Sin esen ne hoka.","I carry your name."]],"revenge":[["Si nen talo thunsoiltha. Vithi!","You killed my own. I saw it. Pay!"]],"refuse":[["Tole! Si vosa thoike.","Go! You have blood on you."]],"orphan":[["Inu? Voi?","Mother? Where?"],["Atho? Voi?","Father? Where?"]]},"castilian":{"last":[["Madre… ya no hay luz.","Mother… there is no more light."],["Mis hijos… ¿quién los criará?","My children… who will raise them?"],["Jesús… aún no.","Jesus… not yet."]],"mourn":[["Requiem aeternam dona ei, Domine.","Grant them eternal rest, O Lord."],["¿Quién te mató?","Who killed you?"],["Rezaremos por tu alma.","We will pray for your soul."]],"revenge":[["Mataste a mi sangre. Pagarás.","You killed my blood. You will pay."]],"refuse":[["¡Apártate! Tienes sangre en las manos.","Get away! You have blood on your hands."]],"orphan":[["¿Madre? ¿Dónde estás?","Mother? Where are you?"],["¿Padre? ¿Dónde estás?","Father? Where are you?"]]},"french":{"last":[["Mère… il fait noir.","Mother… it is dark."],["Mes enfants…","My children…"],["Pas encore…","Not yet…"]],"mourn":[["Requiem aeternam dona ei, Domine.","Grant them eternal rest, O Lord."],["Qui t'a tué?","Who killed you?"],["Nous veillerons sur toi.","We will keep vigil over you."]],"revenge":[["Tu as tué les miens. Tu paieras.","You killed my own. You will pay."]],"refuse":[["Va-t'en! Tu as du sang sur les mains.","Go away! You have blood on your hands."]],"orphan":[["Mère? Où es-tu?","Mother? Where are you?"],["Père? Où es-tu?","Father? Where are you?"]]},"english":{"last":[["Moder… hit wurþ derk.","Mother… it grows dark."],["Min kildern…","My children…"],["Nit nuu… nit nuu.","Not now… not now."]],"mourn":[["Gud hebbe mildse on þin saul.","God have mercy on your soul."],["Hwa dide þik þis?","Who did this to you?"],["Ik kepe en kandel for þik.","I will keep a candle for you."]],"revenge":[["Þu slog min agen. Þu skalt jelden.","You slew my own. You shall pay."]],"refuse":[["Aweg! Bloed is on þin handen.","Away! There is blood on your hands."]],"orphan":[["Moder? Hwar bistu?","Mother? Where are you?"],["Fader? Hwar bistu?","Father? Where are you?"]]},"ndasaro":{"last":[["Nyaasa… faalo ngaaya.","Mother… the light is dark."],["Kemiyo ka mi… ndayi bula beende baa?","My children… who will carry them?"],["Nde seeni… nde seeni.","Not now… not now."]],"mourn":[["Wuru, wuru.","Come back, come back."],["Ndayi taa ndeki wo baa?","Who killed you?"],["Mi ndoo toro ka wo.","I keep your name in the line."]],"revenge":[["Wo taa ndeki ndayi ka mi. Kaasa!","You killed my own. Pay!"]],"refuse":[["Taaru! Woore duu kaaba ka wo.","Go! There is blood on your hand."]],"orphan":[["Nyaasa? Dooba baa?","Mother? Where?"],["Daamo? Dooba baa?","Father? Where?"]]},"talowe":{"last":[["Máyo… lúmà agé.","Mother… the light is dark."],["Kíti ń… àbé bè tòkólò?","My children… who will carry them?"],["Kpò tòlé… kpò tòlé.","Not now… not now."]],"mourn":[["Àbòle wá! Àbòle wá!","Returned ones, come! Returned ones, come!"],["Àbé dè kúkpà yè?","Who killed them?"],["Ń kpékpo tèle yè.","I keep their name."]],"revenge":[["Wà dè kúkpà gbèdí ń. Lúgì!","You killed my own. Pay!"]],"refuse":[["Lò! Áyu nù gbìgú wà.","Go! There is blood on your hand."]],"orphan":[["Máyo? Dòbé?","Mother? Where?"],["Bàdo? Dòbé?","Father? Where?"]]},"hirombe":{"last":[["Aninka… kawer katul.","Mother… the fire is dark."],["Biyon ni… ahë wes do?","My children… who carries them?"],["Sem tëna… sem tëna.","Not now… not now."]],"mourn":[["Kalum-o… kalum-o.","(the mourning refrain)"],["Ahë biret ay do?","Who killed them?"],["Ni sës kahin ay.","I keep their name."]],"revenge":[["Ham biret aleb ni. Nes!","You killed my own. Pay!"]],"refuse":[["Bun! Homup ten hokun ham.","Go! There is blood in your hand."]],"orphan":[["Aninka? Fuhë do?","Mother? Where?"],["Adël? Fuhë do?","Father? Where?"]]},"bigbaka":{"last":[["Nyaa… faalo ngaaya, pues.","Mother… the light is dark."],["Bikemi ka mi… ahe wes, do?","My children… who carries them?"],["Tum ora… tum ora.","Not now… not now."]],"mourn":[["Buelbe, buelbe pe mabal.","Go home, go home by the sea."],["Ahe ja ndeki ay, do?","Who killed them?"],["Mi kpekpo toro ka ay.","I keep their name."]],"revenge":[["Wa ja ndeki ndai ka mi. Lugi!","You killed my own. Pay!"]],"refuse":[["Bun! Woore pe kaaba ka wa.","Go! There is blood on your hand."]],"orphan":[["Nyaa? Fuhe, do?","Mother? Where?"],["Daamo? Fuhe, do?","Father? Where?"]]},"nasi":{"last":[["Inu… kaisola humen, ya.","Mother… the light is dark."],["Ne kivoli… hai hoka, do?","My children… who carries them?"],["Ma teku… ma teku.","Not now… not now."]],"mourn":[["Nuve, nuve. Kaisola vena sa vasta.","Come home. The shore lamp is kept."],["Hai il thunso ta, do?","Who killed them?"],["Ne hoka toro ta.","I carry their name."]],"revenge":[["Si il thunso ne talo. Lugi!","You killed my own. Pay!"]],"refuse":[["Tole! Vosa nute sa.","Go! Blood on the hand."]],"orphan":[["Inu? Voi, do?","Mother? Where?"],["Atho? Voi, do?","Father? Where?"]]},"ladino":{"last":[["Mamá… la lus ta bai.","Mother… the light is going."],["Mi ihu dem… ¿ken ta kriá?","My children… who will raise them?"],["Toabía no… toabía no.","Not yet… not yet."]],"mourn":[["Señora di la Orilla, yébalo a kasa.","Our Lady of the Shore, take them home."],["¿Ken a matá?","Who killed?"],["Mi ta karga su nombre.","I carry their name."]],"revenge":[["Bo a matá mi hente. Bo ta pagá.","You killed my people. You will pay."]],"refuse":[["¡Bai! Bo tin sangre na mano.","Go! You have blood on your hand."]],"orphan":[["¿Mamá? ¿Unde bo ta?","Mother? Where are you?"],["¿Tata? ¿Unde bo ta?","Father? Where are you?"]]},"keistila":{"last":[["Inu… ya no ai koro.","Mother… there is no more light."],["Mis kivoli… ¿hai hoka?","My children… who carries them?"],["Teku no… teku no.","Not now… not now."]],"mourn":[["Señora de la Seniza, aulin vasta.","Our Lady of the Ash, the light is kept."],["¿Hai thunso?","Who killed?"],["Nera hoka su esen.","We carry their name."]],"revenge":[["Bo thunso mi kasa. Vithi.","You killed my house. Pay."]],"refuse":[["¡Tole! Vosa en tu nute.","Go! Blood on your hand."]],"orphan":[["¿Inu? ¿Voi?","Mother? Where?"],["¿Atho? ¿Voi?","Father? Where?"]]},"meiskeila":{"last":[["Inu… aulin ta bai.","Mother… the light is going."],["Kivo mi dem… ¿hai ta hoka?","My children… who will carry them?"],["Teku no… teku no.","Not now… not now."]],"mourn":[["Meis Inu, abri tres kasa pa ele.","Mother of Three Hearths, open three houses for them."],["¿Hai a thunso ele?","Who killed them?"],["Mi ta hoka su esen.","I carry their name."]],"revenge":[["Bo a thunso mi hente. Bo ta vithi.","You killed my people. You will pay."]],"refuse":[["¡Tole! Bo tin vosa na nute.","Go! You have blood on your hand."]],"orphan":[["¿Inu? ¿Voi bo ta?","Mother? Where are you?"],["¿Tata? ¿Voi bo ta?","Father? Where are you?"]]}}, RITES = {"keilan": "They set a lamp burning at the door for the one coming home, and say the name so it is not lost.", "castilian": "A friar says the Office of the Dead over the bier. Candles, and the prayer nobody can finish.", "french": "They keep vigil around the bier through the night and pray the Office of the Dead.", "english": "They pray for the soul as the old books teach and leave a candle burning.", "ndasaro": "The praise-singer calls the line of names, and stops where this name used to be. Food is set at the threshold for the dead.", "talowe": "The masked Returned come to the funeral and look at the living. Everyone is judged a little.", "hirombe": "No drum, no bell. They sit in silence under the moon and the refrain comes, low: kalum-o.", "bigbaka": "Water is poured at the one post for all the dead. The grave faces the sea so the soul can walk home.", "nasi": "A lamp is lit at the shore for both kinds of dead, and Ma Kaisola is asked to light the water.", "ladino": "The brotherhood carries the saint. Under the saint, the ancestor post keeps the name only family says.", "keistila": "Ash on the brow, a candle for Our Lady of the Ash, and the hearth kept burning one more night.", "meiskeila": "Three fires are lit, one for each hearth, and a place is left empty at all three."};
  const TRACKS = ['keilan', 'castilian', 'ndasaro', 'talowe', 'hirombe', 'french', 'english', 'bigbaka', 'ladino', 'nasi', 'keistila', 'meiskeila'];
  const ALIAS = { kastila: 'castilian', castile: 'castilian', fr: 'french', en: 'english', original: 'keilan', originals: 'keilan', abla: 'ladino', tolvaana: 'keistila', 'keistila-main': 'keistila', meisvaana: 'meiskeila', saro: 'ndasaro', talo: 'talowe', hiromb: 'hirombe', vaananasi: 'nasi', keisaro: 'nasi', keitalo: 'nasi', keiromb: 'nasi' };
  const LABEL = { keilan: 'Keilan', castilian: 'Castilian', french: 'French', english: 'English', ndasaro: 'Saro', talowe: 'Tálo', hirombe: 'Hiromb', bigbaka: 'Bigbaka', ladino: 'Ladino', nasi: 'Vaana Nasi', keistila: 'Keistila', meiskeila: 'Meiskeila' };
  const TONGUE = { keilan: 'Keilan', castilian: 'Castilian', french: 'French', english: 'English', ndasaro: 'Saro', talowe: 'Tálo', hirombe: 'Hiromb', bigbaka: 'Bigbaka', ladino: 'Abla', nasi: 'Vaana Nasi', keistila: 'Tolvaana', meiskeila: 'Meisvaana' };
  const norm = k => { k = String(k || '').toLowerCase(); k = ALIAS[k] || k; return TRACKS.includes(k) ? k : null; };
  const fmt = p => { try { if (HH.heard13) return HH.heard13.line(p); } catch (_) {} return p[0] + ' (' + p[1] + ')'; }; /* v1.3: English only if you know the tongue */
  const pick = a => a[(Math.random() * a.length) | 0];
  const kid = e => !!(e && e.v && (e.v.age ?? 30) < 18);
  const first = n => String(n || '').split(' ')[0];
  let clock = 0;
  /* ---------------- whose culture ---------------- */
  function peopleOf(e) {
    try {
      const v = e && e.v; if (!v) return 'castilian';
      if (v.cmx && v.cmx.raised) { const r = norm(v.cmx.raised) || norm(CMX_G[v.cmx.raised] && CMX_G[v.cmx.raised].cu); if (r) return r; }
      if (v.nc3 && v.nc3.nat === 'en') return 'english'; if (v.nc3 && v.nc3.nat === 'fr') return 'french';
      const r = v.p118 || {}; if (r.people && norm(r.people)) return norm(r.people); if (r.bigbaka) return 'bigbaka';
      const b = v.idn118 && v.idn118.born; if (b === 'keistila') return 'keistila'; if (b === 'keilan') return 'keilan';
      if (v.native63 || v.islandBorn115) return 'keilan';
    } catch (_) {}
    return 'castilian';
  }
  function playerCulture() {
    try { const body = CMX && CMX.bodies && FAM && FAM.me && CMX.bodies[FAM.me]; const r = body && body.cmx && body.cmx.raised; if (r) return norm(r) || norm(CMX_G[r] && CMX_G[r].cu) || 'castilian'; } catch (_) {}
    try { const r = FAM.cmxRaised; if (r) return norm(r) || norm(CMX_G[r] && CMX_G[r].cu) || 'castilian'; } catch (_) {}
    return 'castilian';
  }
  /* ---------------- who rules: the law is not just ---------------- */
  const RULERS = { castilian: ['castilian', 'french', 'english'], keilan: ['keilan'], ndasaro: ['ndasaro'], talowe: ['talowe'], hirombe: ['hirombe'], bigbaka: ['bigbaka'], french: ['french', 'castilian', 'english'], english: ['english', 'castilian', 'french'] };
  const RULER_NAME = { castilian: 'The Crown', keilan: 'The Keilan elders', ndasaro: 'The Saro lineage heads', talowe: 'The Tálo compound heads', hirombe: 'The Hiromb age-set', bigbaka: 'The shipmates\' council', french: 'The French captain', english: 'The English captain' };
  function ruler() { try { if (isCreative() && typeof cmxSw === 'function') { const d = cmxSw().dominant; if (d) return d; } } catch (_) {} return 'castilian'; }
  const heldPerson = e => !!(e && e.v && (e.v.captive || e.v.enslaved || e.v.slave || e.v.bonded || e.hold63));
  function verdict(e) {
    const R = ruler(), who = peopleOf(e), mine = playerCulture();
    if (R === 'none') return { kind: 'law', line: 'Every killing is judged the same here. They will come for you.' };
    const protectedSet = RULERS[R] || [R], name = RULER_NAME[R] || 'The rulers';
    if (heldPerson(e)) return { kind: 'property', line: name + '\'s clerk writes it down as damaged property. You owe the owner 10 coins. Nobody else is sent for you.' };
    if (protectedSet.includes(who)) return { kind: 'law', harsh: !protectedSet.includes(mine), line: name + ' will want your neck for this.' + (!protectedSet.includes(mine) ? ' And they will make your people pay for it too.' : '') };
    return { kind: 'none', line: name + ' will not count this death. ' + (LABEL[who] || 'Their') + ' people will.' };
  }
  const PENDING = []; /* murder()'s own crime() call can come a second later, after the dying fall */
  { const old = crime; crime = function (kind, x, z, victim) {
      try {
        if (kind === 'murder' || kind === 'assault') {
          let V = null; if (victim && victim.v) V = verdict(victim); else { const i = PENDING.findIndex(p => Math.hypot(p.x - x, p.z - z) < 5 && clock - p.t < 30); if (i >= 0) V = PENDING[i].v; }
          if (V && (V.kind === 'none' || V.kind === 'property')) { WG.unpunished++; return; }
          const r = old.apply(this, arguments);
          if (V && V.harsh && kind === 'murder') { try { law.wanted = Math.max(law.wanted || 0, 120); town.fear = Math.min(100, (town.fear || 0) + 20); } catch (_) {} }
          return r;
        }
      } catch (x2) { err('crime', x2); }
      return old.apply(this, arguments); }; }
  /* ---------------- family ---------------- */
  const fidOf = e => { try { return familyId66(e); } catch (_) { return null; } };
  const byFid = id => { try { return id ? familyPerson66(id) : null; } catch (_) { return null; } };
  function kinOf(e) {
    const v = e.v, fid = fidOf(e), out = { partner: null, children: [], parents: [], siblings: [] };
    try { out.partner = v.partner66 ? byFid(v.partner66) : null; if (out.partner && out.partner.dead) out.partner = null; } catch (_) {}
    try { for (const p of (v.parents66 || [])) { const q = byFid(p.id); if (q && !q.dead && q !== e) out.parents.push(q); } } catch (_) {}
    try { for (const o of villagers()) { if (o === e || o.dead || !o.v) continue; const ps = o.v.parents66 || []; if (fid && ps.some(p => p.id === fid)) out.children.push(o); else if ((v.parents66 || []).length && ps.some(p => (v.parents66 || []).some(q => q.id === p.id))) out.siblings.push(o); } } catch (_) {}
    return out;
  }
  function familyLine(e, K) {
    const v = e.v, she = (v.sex || v.g) === 'f' || /^(f|female)$/i.test(v.sex || ''), bits = [];
    if (K.partner) bits.push((she ? 'Wife of ' : 'Husband of ') + first(K.partner.v.name) + '.');
    const nm = o => first(o.v.name) === first(v.name) ? o.v.name : first(o.v.name);
    if (K.children.length) bits.push((she ? 'Mother of ' : 'Father of ') + K.children.slice(0, 4).map(c => nm(c) + ' (' + Math.floor(c.v.age ?? 5) + ')').join(', ') + (K.children.length > 4 ? ' and ' + (K.children.length - 4) + ' more' : '') + '.');
    if (K.parents.length) bits.push((she ? 'Daughter of ' : 'Son of ') + K.parents.map(p => first(p.v.name)).join(' and ') + '.');
    if (!bits.length) bits.push('Somebody waited for ' + (she ? 'her' : 'him') + ' to come home tonight.');
    return bits.join(' ');
  }
  /* ---------------- the music: The Weight of a Life ---------------- */
  const BUF = {}, loadingWeight13 = {};
  let weightMusicRequest13 = 0;
  async function load(id) {
    if (BUF[id]) return BUF[id];
    if (loadingWeight13[id]) return loadingWeight13[id];
    loadingWeight13[id] = (async () => {
      const r = await fetch('audio/music/conscience12/' + id + '.m4a?hh_build=esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-1.14.95-202612312035-202612312035-202612312029-202612312020-202612312009-202612312002-202612311936');
      if (!r.ok) throw Error('Conscience music ' + id + ' ' + r.status);
      const a = await r.arrayBuffer();
      const buffer = await (window.EsmaruPerf131 ? window.EsmaruPerf131.decodeAudio(a, AC) : new Promise((res, rej) => { try { const p = AC.decodeAudioData(a, res, rej); if (p && p.then) p.then(res, rej); } catch (x) { rej(x); } }));
      BUF[id] = buffer;
      for (const k of Object.keys(BUF)) if (k !== id) delete BUF[k]; /* one decoded track at a time: each is many megabytes */
      return buffer;
    })();
    try { return await loadingWeight13[id]; } finally { delete loadingWeight13[id]; }
  }
  function musicOn() { return S.music !== false && (S.volume ?? 1) > 0; }
  async function playWeight(id, seconds) {
    try {
      if (!musicOn()) return; try { audioInit(); } catch (_) {} if (!AC || !master) return;
      const M = WG.music; const now = AC.currentTime;
      if (M && M.id === id && M.src && !M.fading) { M.until = Math.min(now + 150, Math.max(M.until, now) + seconds * .6); return; } /* another death: extend, never stack */
      const request = ++weightMusicRequest13, person = FAM.me;
      const generation = typeof startGeneration105 === 'number' ? startGeneration105 : null;
      const buf = await load(id);
      if (!buf || !AC || request !== weightMusicRequest13 || !running || !musicOn() || FAM.me !== person ||
          (generation !== null && generation !== startGeneration105)) return;
      const previous = WG.music;
      if (previous && previous.src) {
        try { previous.gain.gain.setTargetAtTime(0, AC.currentTime, .4); const oldSource = previous.src;
          setTimeout(() => { try { oldSource.stop(); } catch (_) {} }, 1600); } catch (_) {}
      }
      const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = 0; src.loopEnd = Math.min(30, buf.duration);
      const g = AC.createGain(); g.gain.value = 0; src.connect(g); g.dry16 = true; g.connect(master);
      const lvl = .95 * (Number.isFinite(Number(S.musicLevel)) ? Math.max(0, Math.min(1, Number(S.musicLevel))) : 1);
      const t = AC.currentTime + .7; /* a half-second hush in the score first */
      g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(lvl, t + 1.2); src.start(t);
      WG.music = { id, src, gain: g, until: AC.currentTime + seconds, lvl }; WG.plays++;
    } catch (x) { err('music', x); }
  }
  function musicTick() {
    const M = WG.music; if (!M || !AC) return;
    try {
      const now = AC.currentTime; if (window.HearthSoundtrack) HearthSoundtrack.hush(Math.max(0, M.until - now) + 4);
      if (!musicOn()) M.until = Math.min(M.until, now);
      if (now >= M.until && !M.fading) { M.fading = true; M.gain.gain.cancelScheduledValues(now); M.gain.gain.setValueAtTime(M.gain.gain.value, now); M.gain.gain.linearRampToValueAtTime(0, now + 9); const s = M.src; setTimeout(() => { try { s.stop(); } catch (_) {} if (WG.music && WG.music.src === s) WG.music = null; }, 9500); }
    } catch (x) { err('musicTick', x); }
  }
  /* ---------------- the screen ---------------- */
  const css = document.createElement('style'); css.id = 'weight12css';
  css.textContent = `#wg12{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}
#wg12 .vig{position:absolute;inset:-6%;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 38%,rgba(40,0,0,.55) 70%,rgba(8,0,0,.95) 100%);opacity:0;transition:opacity 1.2s}
#wg12 .blood{position:absolute;inset:0;opacity:0;transition:opacity .12s}
#wg12 .blood svg{position:absolute;inset:0;width:100%;height:100%}
#wg12 .run{transform-box:fill-box;transform-origin:top;animation:wg12run 22s cubic-bezier(.3,.1,.4,1) forwards;transform:scaleY(.05)}
@keyframes wg12run{to{transform:scaleY(1)}}
#wg12card{position:fixed;left:50%;top:11%;transform:translateX(-50%);max-width:min(88vw,640px);text-align:center;color:#efe6d6;font-family:Georgia,'Times New Roman',serif;text-shadow:0 2px 8px #000,0 0 2px #000;opacity:0;transition:opacity 2.4s;pointer-events:none;z-index:41}
#wg12card .n{font-size:1.35rem;letter-spacing:.04em}#wg12card .l{font-size:.92rem;margin-top:.35rem;color:#d9cdb6}#wg12card .w{font-size:1rem;margin-top:.6rem;font-style:italic;color:#f3e3c8}#wg12card .law{font-size:.8rem;margin-top:.7rem;color:#c9a27a;letter-spacing:.02em}
#wg12dream{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#000;color:#d8ccb8;font-family:Georgia,serif;font-size:1.15rem;text-align:center;padding:12%;opacity:0;transition:opacity 2s;pointer-events:none;z-index:60}
body.wg12-quiet #job13,body.wg12-quiet #hud,body.wg12-quiet #pr70,body.wg12-quiet #padHints,body.wg12-quiet #mm111,body.wg12-quiet #compass837,body.wg12-quiet .wg12-dim{opacity:.1!important;transition:opacity 1.5s}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'wg12'; root.innerHTML = '<div class="vig"></div><div class="blood"></div>'; document.body.appendChild(root);
  const card = document.createElement('div'); card.id = 'wg12card'; document.body.appendChild(card);
  const dream = document.createElement('div'); dream.id = 'wg12dream'; document.body.appendChild(dream);
  const vig = root.querySelector('.vig'), blood = root.querySelector('.blood');
  function splatter(strength) {
    /* strong. Spatter thrown onto the lens from the edges: a dense core, a spray of droplets flung one way, runs that
       crawl down from the heavier splats and end in a bead, and dragged finger smears low on both sides where your hands are.
       Organic edges come from a turbulence displacement, rendered once; only opacity and the runs animate. */
    const W = 1000, H = 560, R = Math.random, seed = (R() * 999) | 0; let core = '', spray = '', runs = '';
    const edge = () => { const s = R(); return s < .3 ? [R() * W, R() * 70] : s < .5 ? [R() * 120, 40 + R() * (H - 80)] : s < .7 ? [W - R() * 120, 40 + R() * (H - 80)] : [R() * W, H - R() * 60]; };
    const n = Math.round(9 * strength);
    for (let i = 0; i < n; i++) {
      const [x, y] = edge(), r = 10 + R() * 30 * strength, ang = Math.atan2(H / 2 - y, W / 2 - x) + (R() - .5) * 1.1;
      core += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r.toFixed(1) + '"/>' + '<circle cx="' + (x + Math.cos(ang) * r * .6).toFixed(0) + '" cy="' + (y + Math.sin(ang) * r * .6).toFixed(0) + '" r="' + (r * .62).toFixed(1) + '"/>';
      for (let k = 0; k < 10; k++) { const d = r * (1 + R() * 3.2), rr = Math.max(1.2, r * .22 * (1 - d / (r * 4.4)) + R() * 2), a2 = ang + (R() - .5) * .5; spray += '<ellipse cx="' + (x + Math.cos(a2) * d).toFixed(0) + '" cy="' + (y + Math.sin(a2) * d).toFixed(0) + '" rx="' + (rr * 1.5).toFixed(1) + '" ry="' + rr.toFixed(1) + '" transform="rotate(' + (a2 * 57.3).toFixed(0) + ' ' + (x + Math.cos(a2) * d).toFixed(0) + ' ' + (y + Math.sin(a2) * d).toFixed(0) + ')"/>'; }
      if (r > 18 && y < H * .7 && R() < .75) { const len = 50 + R() * 170, w = 3 + R() * 4, x2 = x + (R() - .5) * r * .8, wob = (R() - .5) * 8;
        runs += '<g class="run" style="animation-delay:' + (R() * 2.5).toFixed(1) + 's;--len:' + len.toFixed(0) + 'px"><path d="M' + (x2 - w / 2).toFixed(1) + ' ' + y.toFixed(0) + ' C ' + (x2 - w / 2 + wob).toFixed(1) + ' ' + (y + len * .4).toFixed(0) + ',' + (x2 - w * .3).toFixed(1) + ' ' + (y + len * .8).toFixed(0) + ',' + x2.toFixed(1) + ' ' + (y + len).toFixed(0) + ' C ' + (x2 + w * .3).toFixed(1) + ' ' + (y + len * .8).toFixed(0) + ',' + (x2 + w / 2 + wob).toFixed(1) + ' ' + (y + len * .4).toFixed(0) + ',' + (x2 + w / 2).toFixed(1) + ' ' + y.toFixed(0) + 'Z"/><circle cx="' + x2.toFixed(1) + '" cy="' + (y + len).toFixed(0) + '" r="' + (w * .9).toFixed(1) + '"/></g>'; }
    }
    const smear = (x0, dir) => { let g = ''; for (let f = 0; f < 4; f++) { const x = x0 + dir * f * 26, y = H + 10, len = 150 + R() * 70 - f * 18, bend = dir * (20 + f * 10); g += '<path d="M' + x + ' ' + y + ' q ' + bend + ' ' + (-len * .55).toFixed(0) + ' ' + (bend * 1.6).toFixed(0) + ' ' + (-len).toFixed(0) + '" stroke-width="' + (16 - f * 2.2).toFixed(1) + '" stroke-linecap="round" fill="none" opacity="' + (.75 - f * .1).toFixed(2) + '"/>'; } return g; };
    /* v1.12.2: the filtered spatter is drawn once into a picture. A live full-screen SVG with turbulence filters,
       repainted while the runs crawl, ran phones out of graphics memory and the browser reloaded the game. Only the
       plain runs stay live. */
    const svgStatic = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs>' +
      '<radialGradient id="wgb" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#9b1010"/><stop offset=".55" stop-color="#5e0707"/><stop offset="1" stop-color="#2b0101"/></radialGradient>' +
      '<filter id="wgf" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="' + seed + '"/><feDisplacementMap in="SourceGraphic" scale="22"/><feGaussianBlur stdDeviation=".5"/></filter>' +
      '<filter id="wgs"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="' + (seed + 7) + '"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs>' +
      '<g filter="url(#wgf)" fill="url(#wgb)" opacity=".92">' + core + '</g><g filter="url(#wgs)" fill="#5a0606" opacity=".85">' + spray + '</g>' +
      '<g filter="url(#wgs)" stroke="#4a0404">' + smear(60, 1) + smear(W - 60, -1) + '</g></svg>';
    paintBlood(svgStatic, '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><g fill="#4f0505" opacity=".88">' + runs + '</g></svg>', W, H);
  }
  function paintBlood(svgStatic, svgRuns, W, H) {
    const k = Math.max(.5, Math.min(1, (innerWidth || 1000) * Math.min(1.5, devicePixelRatio || 1) / W));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    blood.innerHTML = svgRuns; blood.insertBefore(c, blood.firstChild);
    const draw = (src, fallback) => { const img = new Image(); img.onload = () => { try { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); } catch (_) { if (fallback) fallback(); } }; img.onerror = () => { if (fallback) fallback(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); };
    draw(svgStatic, () => draw(svgStatic.replace(/ filter="url\(#wg[fs]\)"/g, ''), null));
  }
  /* the colour drains inside the renderer (every world shader's saturation), not with a CSS filter on the 3D canvas:
     a filter on a full-screen WebGL canvas, changed every frame for a minute, is what overloaded phones */
  WG.sat = 1;
  { const old = setFogU; setFogU = function (p) { const r = old.apply(this, arguments); try { if (WG.sat < .999 && p && p.u && p.u.uSat) gl.uniform1f(p.u.uSat, (S.soft ?? 1) * WG.sat); } catch (_) {} return r; }; }
  const dim = document.createElement('div'); dim.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0'; root.insertBefore(dim, root.firstChild);
  let lastLook = '';
  function look(sat, darken, bloodOp) { WG.sat = 1; /* v1.12.5: Jessie did not want the world to go black and white; colour stays */ const key = (darken * 50 | 0) + ':' + (bloodOp * 50 | 0); if (key === lastLook) return; lastLook = key; dim.style.opacity = darken.toFixed(2); if (bloodOp !== null) blood.style.opacity = bloodOp.toFixed(2); }
  /* ---------------- the moment ---------------- */
  /* v1.12.5 guilt that wears away. Jessie: "if you keep killing people that won't show anymore cause you don't feel guilty".
     Each killing adds to WG.numb; a quiet day takes a little back. The first death stops time, the second less, and by the
     fourth or fifth there is nothing: no held breath, no heartbeat, no music, no card. Only the blood on your hands. */
  function guilt() { return Math.max(0, Math.min(1, 1 - (WG.numb || 0) * .3)); }
  function moment(e, info) {
    const f = guilt(); WG.numb = Math.min(8, (WG.numb || 0) + 1); WG.lastKillDay = dayCount;
    try { hyg107Bloody(P, 70, 'kill'); } catch (_) {}
    try { bloodPool(info.x, info.z, 1.5, .25, info.y); } catch (_) {}
    if (f < .08) { WG.numbKills = (WG.numbKills || 0) + 1; return; } /* you do not feel it any more */
    const t0 = performance.now(), M = WG.moment;
    const strength = .55 + .6 * f;
    WG.moment = { t0, until: t0 + 62000 * f, e, beat: 0, name: e.v.name, f };
    lastLook = ''; splatter(strength); blood.style.transition = 'opacity .12s'; blood.style.opacity = f.toFixed(2);
    document.body.classList.add('wg12-quiet'); setTimeout(() => document.body.classList.remove('wg12-quiet'), 16000 * f);
    WG.scale = f > .5 ? .32 : f > .25 ? .6 : 1; /* time drags, less each time */
    WG.linger = Math.min(1.6, WG.linger + .45 * f);
    if (f > .3) playWeight(playerCulture(), Math.round(62 * f));
    /* who they were */
    const L = LINES[info.cul] || LINES.castilian, last = info.last;
    card.innerHTML = '<div class="n">' + htmlText67(e.v.name) + ' · ' + Math.floor(e.v.age ?? 30) + '</div>' +
      '<div class="l">' + htmlText67([info.job, 'Spoke ' + (TONGUE[info.cul] || 'their own tongue') + '.'].filter(Boolean).join('. ')) + '</div>' +
      (f > .5 ? '<div class="l">' + htmlText67(info.family) + '</div>' : '') +
      (f > .5 && info.orphans ? '<div class="l">' + htmlText67(info.orphans) + '</div>' : '') +
      (f > .6 && info.unlived ? '<div class="w" style="font-style:normal">' + htmlText67(info.unlived) + '</div>' : '') +
      '<div class="w">' + htmlText67(last[0]) + '<br><span style="font-size:.85em;opacity:.85">' + htmlText67((() => { try { return HH.heard13 ? HH.heard13.gloss(last) : last[1]; } catch (_) { return last[1]; } })()) + '</span></div>' +
      (info.far ? '<div class="law">' + htmlText67(info.far) + '</div>' : '') +
      '<div class="law">' + htmlText67(info.verdict.line) + '</div>';
    setTimeout(() => { card.style.opacity = '1'; }, 2200);
    setTimeout(() => { card.style.opacity = '0'; }, 6000 + 20000 * f);
    if (!M) requestAnimationFrame(frame);
  }
  let lastBeat = 0;
  function frame() {
    const M = WG.moment, now = performance.now();
    try {
      if (M) {
        const t = (now - M.t0) / 1000, k = Math.max(0, Math.min(1, t / 60));
        /* time drags for a breath, then comes back */
        const f = M.f ?? 1, s0 = f > .5 ? .32 : f > .25 ? .6 : 1; WG.scale = t < 1.6 ? s0 : t < 3.2 ? s0 + (t - 1.6) / 1.6 * (1 - s0) : 1;
        /* the colour drains out, then seeps back to the lingering level */
        /* v1.12.5: no colour drain. The light dims a little and the blood stays on your eyes */
        const bOp = (t < 25 ? 1 : Math.max(0, 1 - (t - 25) / 40)) * f; blood.style.transition = 'none'; look(1, (.16 - .12 * k) * f, bOp);
        /* heartbeat: the edges close in, and the controller thumps */
        const bpm = 58 - 14 * k, period = 60 / bpm, ph = (t % period) / period, pulse = ph < .12 ? ph / .12 : ph < .3 ? 1 - (ph - .12) / .18 : 0;
        vig.style.transition = 'none'; vig.style.opacity = (f * Math.max(.2, 1 - k * .75) * (.75 + .25 * pulse)).toFixed(3);
        if (t < 30 && Math.floor(t / period) !== lastBeat) { lastBeat = Math.floor(t / period); try { if (S.haptics !== false) { const a = .65 * f * (1 - t / 34); rumble(a, a * .5, 90); setTimeout(() => rumble(a * .6, a * .3, 70), 200); } } catch (_) {} }
        if (now > M.until) { WG.moment = null; vig.style.transition = 'opacity 3s'; vig.style.opacity = '0'; blood.style.opacity = '0'; }
      }
      if (!WG.moment) look(1, 0, null);
    } catch (x) { err('frame', x); }
    if (WG.moment) requestAnimationFrame(frame);
  }
  /* time itself drags in the first breath */
  { const old = tick; tick = function (dt) { return old.call(this, WG.scale < 1 ? dt * WG.scale : dt); }; }
  /* ---------------- dying: children never; everyone else, heavy ---------------- */
  function spareChild(e) {
    WG.spared++; try { e.dead = false; e.hp = Math.max(e.hp || 0, 6); e._dyT = undefined; e._dyFn = null; e._dyDone = undefined; e.bleed = null; if (e.v) e.v.wound11 = null; e.flee = { t: 12, why: 'child' }; } catch (_) {}
    try { npcSay(e, pick((LINES[peopleOf(e)] || LINES.castilian).orphan)[0], 2600); } catch (_) {}
    try { toast('kid', 'You cannot hurt a child.', 2400); } catch (_) {}
    return false;
  }
  { const old = murder; murder = function (e) {
      if (!e || !e.v) return old.apply(this, arguments);
      if (kid(e)) return spareChild(e);
      if (e._weight12) return old.apply(this, arguments);
      const x = e.x, y = e.y, z = e.z, cul = peopleOf(e), V = verdict(e), K = kinOf(e), near = Math.hypot(x - P.x, z - P.z) < 45;
      const L = LINES[cul] || LINES.castilian, last = pick(L.last);
      PENDING.push({ x, z, t: clock, v: V }); if (PENDING.length > 20) PENDING.shift();
      e._weight12 = true; try { if (near) npcSay(e, fmt(last), 4200); } catch (_) {}
      const r = old.apply(this, arguments);
      try {
        if (!(e.dead || e._dyT !== undefined)) { e._weight12 = false; return r; } /* something else spared them */
        WG.kills++;
        let job = null; try { job = e.v.job && JOBNAME[e.v.job.k] ? JOBNAME[e.v.job.k].replace(/^./, c => c.toUpperCase()) : null; } catch (_) {}
        /* orphans: children whose other parent is gone too */
        const orph = K.children.filter(c => kid(c) && !K.partner); orph.forEach(c => { c.v.orphan12 = { of: e.v.name, day: dayCount, x, z, sex: e.v.sex }; });
        const kidsLeft = K.children.filter(kid);
        const orphans = orph.length ? (orph.map(c => first(c.v.name)).join(' and ') + (orph.length > 1 ? ' have' : ' has') + ' no one now.') : kidsLeft.length ? kidsLeft.map(c => first(c.v.name)).join(' and ') + (kidsLeft.length > 1 ? ' still have ' : ' still has ') + first(K.partner.v.name) + '.' : '';
        const fn = first(e.v.name), unlived = kidsLeft.length ? first(kidsLeft[0].v.name) + ' will wait up for ' + fn + ' tonight.'
          : (K.partner && !K.partner.dead) ? first(K.partner.v.name) + ' will set out two bowls tonight, out of habit.'
          : job ? fn + ' was the ' + job.toLowerCase() + ' here. In the morning nobody will do that work.'
          : (K.parents.find(p => p && !p.dead)) ? first(K.parents.find(p => p && !p.dead).v.name) + ' has outlived their child.'
          : 'Whatever ' + fn + ' meant to do tomorrow, nobody will ever know.';
        const info = { x, y, z, cul, job, unlived, family: familyLine(e, K), orphans, last, verdict: V, far: near ? '' : first(e.v.name) + ' died away from you, of what you did.' };
        WG.deaths.push({ name: e.v.name, cul, day: dayCount, x, z, kin: [K.partner, ...K.parents, ...K.siblings].filter(Boolean).map(fidOf), verdict: V.kind });
        if (WG.deaths.length > 60) WG.deaths.shift();
        if (V.kind === 'property') { try { law.purse = Math.max(0, (law.purse || 0) - 10); } catch (_) {} }
        moment(e, info);
        /* the family comes running */
        const comers = [K.partner, ...K.children, ...K.parents, ...K.siblings].filter(o => o && !o.dead && o.v && !o.v.captive && Math.hypot(o.x - x, o.z - z) < 260);
        comers.forEach((o, i) => { o.v._mourn12 = { x: x + Math.cos(i * 1.7) * 1.3, z: z + Math.sin(i * 1.7) * 1.3, until: clock + 110, cul: peopleOf(o), said: 0 }; o.v.phase = 0; o.v.target = null; });
        /* fear: witnesses, kin and their people keep away from you */
        const days = 3;
        for (const o of villagers()) { if (!o.v || o.dead || o === e) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < 30 || comers.includes(o) || (peopleOf(o) === cul && d < 160)) o.v.fear12 = Math.max(o.v.fear12 || 0, dayCount) + days; }
        /* the rite at the next dusk, in their culture; revenge after it */
        WG.rites.push({ name: e.v.name, cul, x, z, day: gameHour() < 16 ? dayCount : dayCount + 1, kin: comers.map(fidOf), done: false });
        const avenger = [K.partner, ...K.parents, ...K.siblings].find(o => o && !o.dead && !kid(o) && !o.v.captive);
        if (avenger && Math.random() < .8) WG.revenge.push({ fid: fidOf(avenger), name: avenger.v.name, of: e.v.name, cul: peopleOf(avenger), day: dayCount + 1 + (Math.random() < .5 ? 1 : 0), tries: 0, done: false });
        try { cmxLog && isCreative() && cmxLog('death', e.v.name + ' was killed by your hand.'); } catch (_) {}
        try { crier(e.v.name + ' is dead. ' + (V.kind === 'none' ? 'The clerk did not write it down.' : V.kind === 'property' ? 'The clerk wrote it as property.' : 'The Crown is asking who.'), 'weight'); } catch (_) {}
        storyBends(e);
      } catch (x2) { err('murder', x2); }
      return r; }; }
  /* ---------------- the story bends: the first people of this shore can die ---------------- */
  function storyBends(e) {
    try {
      if (typeof st114On !== 'function' || !st114On()) return; const cid = st114Cid(e) || ''; if (!/^orig\./.test(cid)) return;
      const left = st115AliveOriginals().length;
      if (left === 0 && !(ST114.flags && ST114.flags.originalsGone)) { ST114.flags.originalsGone = dayCount; crier('The last of the first people of this shore is dead. Nobody is left who remembers the island before Castile.', 'weight'); toast('weight', 'The last of the first people of this shore is dead. Nobody is left who remembers the island before Castile.', 8000); }
      else if (left > 0 && left <= 5) toast('weight', 'Only ' + left + ' of the first people of this shore are left alive.', 5000);
    } catch (x) { err('story', x); }
  }
  /* ---------------- after: mourning, rites, fear, revenge, orphans ---------------- */
  function deadAt(x, z) { try { return props.find(p => p.tid === 'body' && Math.hypot(p.cx - x, p.cz - z) < 3); } catch (_) { return null; } }
  { const old = villagerAI; villagerAI = function (e, dt) {
      try {
        const v = e && e.v; if (!v || e.brawl || e._hhFight) return old.apply(this, arguments);
        const A = v._avenge12;
        if (A && !e.ko72) {
          const d = Math.hypot(e.x - P.x, e.z - P.z); A.t = (A.t || 0) + dt;
          v.act = 'Coming for you'; e.flee = null;
          if (d > 1.7) { if (d > 14) { wander(e, dt, P.x, P.z, 2, 'Coming for you'); e.wantSp = Math.max(e.wantSp || 0, 2.8); } else { const dx = P.x - e.x, dz = P.z - e.z; e.dirx = dx / d; e.dirz = dz / d; e.wantSp = 3.2; } return; }
          if (!A.said) { A.said = 1; npcSay(e, fmt(pick((LINES[A.cul] || LINES.castilian).revenge)), 3400); }
          e.vx *= .3; e.vz *= .3; A.hit = (A.hit || 0) - dt;
          if (A.hit <= 0 && !P.dead) { A.hit = 1.5; try { const hp0 = P.hp; damagePlayer(7, 'hit', e.x, e.z); if (P.hp < hp0 - .5) { const W0 = P.wound11; P.wound11 = { n: Math.min(4, (W0 && W0.n || 0) + 1), left: Math.min(W0 && W0.left || 240, 240), src: 'knife' }; } } catch (_) {} }
          return;
        }
        const M = v._mourn12;
        if (M) {
          if (clock > M.until) { v._mourn12 = null; }
          else { goNear(e, dt, M.x, M.z, 'Mourning', kid(e) ? 2.6 : 2.2);
            if (clock - (M.said || 0) > 7 + Math.random() * 6 && Math.hypot(e.x - M.x, e.z - M.z) < 4) { M.said = clock; const L = LINES[M.cul] || LINES.castilian; npcSay(e, fmt(kid(e) ? pick(L.orphan) : pick(L.mourn)), 3200); }
            return; }
        }
        const Ri = v._rite12;
        if (Ri) { if (clock > Ri.until) v._rite12 = null; else { goNear(e, dt, Ri.x, Ri.z, 'At the funeral', 1.4); return; } }
        const O = v.orphan12; const hr = gameHour();
        if (O && dayCount - O.day <= 7 && hr >= 17 && hr < 20) { wander(e, dt, O.x, O.z, 1.2, 'Waiting by the grave'); if (Math.hypot(e.x - P.x, e.z - P.z) < 12 && Math.random() < .003) { const L = LINES[peopleOf(e)] || LINES.castilian; npcSay(e, fmt(L.orphan[O.sex === 'm' ? 1 : 0] || L.orphan[0]), 3000); } return; }
      } catch (x) { err('ai', x); }
      return old.apply(this, arguments); }; }
  /* walk to a place: paths for the long way, straight steps for the last stretch (a failed path left a grieving child standing ten metres off) */
  function goNear(e, dt, x, z, act, sp) {
    const d = Math.hypot(e.x - x, e.z - z); e.v.act = act;
    if (d < 1.4) { e.v.path = null; e.v._go12 = null; e.vx *= .4; e.vz *= .4; e.wantSp = 0; return; }
    /* stuck against a wall or a tree: step sideways, then let the path finder try */
    const G = e.v._go12 || (e.v._go12 = { d, t: 0, side: Math.random() < .5 ? 1 : -1 }); if (d < G.d - .3) { G.d = d; G.t = 0; } else G.t += dt;
    if (G.t > 7) { if (G.t > 14) { G.t = 0; G.d = d; } wander(e, dt, x, z, 2.5, act); return; }
    if (d < 18 || e.v.pf) { e.v.path = null; e.v.gk = 'weight12'; e.v.pf = false; let dx = (x - e.x) / d, dz = (z - e.z) / d; if (G.t > 3) { const k = G.side; [dx, dz] = [dx * .3 - dz * k, dz * .3 + dx * k]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; } e.dirx = dx; e.dirz = dz; e.wantSp = sp || 1.6; return; }
    wander(e, dt, x, z, 1.5, act);
  }
  /* they will not talk to you */
  { const old = openConv78; openConv78 = function (e) { try { if (e && e.v && (e.v.fear12 || 0) >= dayCount) { const L = LINES[peopleOf(e)] || LINES.castilian; npcSay(e, fmt(pick(L.refuse)), 3000); e.flee = { t: 5, why: 'killer' }; toast('weight', first(e.v.name) + ' will not speak to you.', 2400); return false; } } catch (x) { err('conv', x); } return old.apply(this, arguments); }; }
  function grave(R) {
    try { const b = deadAt(R.x, R.z); if (b) removeProp(b, false, 'buried'); } catch (_) {}
    try { const gx = Math.floor(R.x), gz = Math.floor(R.z), gy = Math.floor(groundY(gx, gz)); const cross = ['castilian', 'french', 'english', 'ladino', 'keistila'].includes(R.cul); addProp(cross ? 'grave12c' : 'grave12', gx, gy + 1, gz, 0, { victim: R.name, cul: R.cul, day: dayCount }); } catch (x) { err('grave', x); }
  }
  function ritesTick() {
    const hr = gameHour();
    for (const R of WG.rites) {
      if (R.done || dayCount < R.day) continue;
      if (dayCount > R.day + 1) { R.done = true; grave(R); continue; }
      if (hr >= 18 && hr < 21 && !R.on) {
        R.on = true; const people = villagers().filter(o => o.v && !o.dead && !o.v.captive && !o.v._avenge12 && (R.kin.includes(fidOf(o)) || (peopleOf(o) === R.cul && Math.hypot(o.x - R.x, o.z - R.z) < 150))).slice(0, 16);
        people.forEach((o, i) => { const a = i / Math.max(1, people.length) * Math.PI * 2; o.v._rite12 = { x: R.x + Math.cos(a) * 2.6, z: R.z + Math.sin(a) * 2.6, until: clock + 150 }; o.v.phase = 0; o.v.target = null; });
        R.until = clock + 150; R.people = people;
        if (Math.hypot(P.x - R.x, P.z - R.z) < 90) toast('weight', 'The funeral of ' + R.name + '. ' + (RITES[R.cul] || ''), 9000);
        try { crier('The funeral of ' + R.name + '. ' + (RITES[R.cul] || ''), 'weight'); } catch (_) {}
      }
      if (R.on && !R.done) {
        if (Math.random() < .02) { const o = pick((R.people || []).filter(q => !q.dead && Math.hypot(q.x - R.x, q.z - R.z) < 5)); if (o) npcSay(o, fmt(pick((LINES[R.cul] || LINES.castilian).mourn)), 3400); }
        if (clock > R.until) { R.done = true; grave(R); }
      }
    }
  }
  function revengeTick() {
    for (const A of WG.revenge) {
      if (A.done || dayCount < A.day) continue;
      const e = byFid(A.fid); if (!e || e.dead || e.v.captive) { A.done = true; continue; }
      if (e.v._avenge12) { if (e.ko72 || P.dead || Math.hypot(e.x - P.x, e.z - P.z) > 90) { e.v._avenge12 = null; A.tries++; A.day = dayCount + 1; if (A.tries >= 3) A.done = true; } continue; }
      if (Math.hypot(e.x - P.x, e.z - P.z) < 60 && !IN.on && !inMenu) { e.v._avenge12 = { cul: A.cul, t: 0 }; e.v.temper11 = null; e.flee = null; e.v.fear12 = 0; toast('weight', A.name + ' has come for you, for ' + first(A.of) + '.', 4200); }
    }
  }
  function fearTick() {
    for (const o of villagers()) {
      const v = o.v; if (!v || o.dead || !(v.fear12 >= dayCount) || v._avenge12 || v._mourn12 || v._rite12) continue;
      if (Math.hypot(o.x - P.x, o.z - P.z) < 5 && !o.flee) { o.flee = { t: 4, why: 'killer' }; if (Math.random() < .25) npcSay(o, fmt(pick((LINES[peopleOf(o)] || LINES.castilian).refuse)), 2600); }
    }
  }
  /* ---------------- sleep: you dream of them ---------------- */
  const DREAM = { keilan: 'lighting the lamp at the door for someone coming home', castilian: 'at the bier, and the prayer will not finish', french: 'keeping vigil, and the night does not end', english: 'holding a candle that will not stay lit', ndasaro: 'standing in the line of names, and the line stops at them', talowe: 'behind a mask, watching you', hirombe: 'under a moon that gives no answer', bigbaka: 'walking home over the sea', ladino: 'beneath the saint, saying a name only family knows', nasi: 'at the shore lamp, waiting', keistila: 'with ash on their brow', meiskeila: 'at three hearths, and every place is empty' };
  { const old = sleepFrame65; sleepFrame65 = function (dt) {
      try { if (SLEEP65.phase === 'running' && WG.dreamt !== dayCount) { const D = WG.deaths.filter(d => dayCount - d.day <= 7); if (D.length) { WG.dreamt = dayCount; const d = D[D.length - 1 - ((Math.random() * Math.min(3, D.length)) | 0)]; dream.innerHTML = '<div>You dream of ' + htmlText67(d.name) + ',<br>' + htmlText67(DREAM[d.cul] || 'and they do not know yet') + '.<br><br><span style="font-size:.85em;opacity:.7">In the dream they are still alive.</span></div>'; dream.style.opacity = '1'; setTimeout(() => { dream.style.opacity = '0'; }, 6500); } } } catch (x) { err('dream', x); }
      return old.apply(this, arguments); }; }
  /* ---------------- graves ---------------- */
  try {
    defP('grave12', 'Grave', 'Hidden', 1, 2, 1, { block: false, desc: 'A grave. Somebody you killed is buried here.' }, [bx(0, 0, 0, .7, .28, 1.8, [.29, .23, .18]), bx(0, .55, -.8, .1, 1.1, .1, [.42, .33, .24])]);
    defP('grave12c', 'Grave', 'Hidden', 1, 2, 1, { block: false, desc: 'A grave with a cross. Somebody you killed is buried here.' }, [bx(0, 0, 0, .7, .28, 1.8, [.29, .23, .18]), bx(0, .6, -.8, .09, 1.2, .09, [.4, .31, .22]), bx(0, .95, -.8, .55, .08, .08, [.4, .31, .22])]);
  } catch (x) { err('defP', x); }
  /* ---------------- clock, linger, saves ---------------- */
  HH.on('tick:after', function (dt) {
    try {
      if (!running || typeof dt !== 'number') return; clock += Math.min(.1, dt);
      if (WG.lastDay !== dayCount) { if (WG.lastDay >= 0) { WG.linger = Math.max(0, WG.linger * .8 - .02); if (dayCount - (WG.lastKillDay ?? -99) >= 2) WG.numb = Math.max(0, (WG.numb || 0) - .15); } WG.lastDay = dayCount; }
      musicTick(); ritesTick(); revengeTick(); if (Math.random() < .25) fearTick();
      if (!WG.moment && WG.linger > .01 && Math.random() < .02) frame();
      while (PENDING.length && clock - PENDING[0].t > 60) PENDING.shift();
    } catch (x) { err('tick', x); }
  }, { id: 'weight12:tick', owner: 'claudeA', order: 45 });
  HH.on('extSave:filter', function (o) { try { o.weight12 = { linger: WG.linger, deaths: WG.deaths.slice(-30), rites: WG.rites.filter(r => !r.done).map(r => ({ name: r.name, cul: r.cul, x: r.x, z: r.z, day: r.day, kin: r.kin })), revenge: WG.revenge.filter(a => !a.done), kills: WG.kills, numb: WG.numb || 0, lastKillDay: WG.lastKillDay ?? null }; } catch (x) { err('save', x); } return o; }, { id: 'weight12:save', owner: 'claudeA', order: 45 });
  HH.on('extLoad:after', function (o) { try { const s = o && o.weight12; WG.moment = null; WG.music = null; WG.scale = 1; look(1, 0, 0); WG.numb = 0; WG.lastKillDay = null; if (!s) return; WG.linger = +s.linger || 0; WG.deaths = s.deaths || []; WG.rites = (s.rites || []).map(r => Object.assign(r, { done: false })); WG.revenge = s.revenge || []; WG.kills = s.kills || 0; WG.numb = +s.numb || 0; WG.lastKillDay = s.lastKillDay ?? null; } catch (x) { err('load', x); } }, { id: 'weight12:load', owner: 'claudeA', order: 45 });
  { const oldR = extReset; extReset = function () { const r = oldR.apply(this, arguments); WG.numb = 0; WG.lastKillDay = null; WG.linger = 0; return r; }; }
  HH.weight12 = { state: WG, peopleOf, playerCulture, verdict, kinOf, LINES, RITES, playWeight, moment, goNear };
})();
/* ===================== [THE WEIGHT v1.2] END ===================== */
/* ===================== [TONGUES HEARD v1.3] (owner claudeA) =====================
   Jessie: "Make the pleas in each language, it should only render as English if the player knows the language in game."
   And: "For the English settlers, can we make a fake language that's based off of English? That way the understanding
   mechanism applies for them too."
   People speak to you in a tongue you share; with none, they speak their own. Every line in a tongue (pleas, last words,
   mourning, refusals, everyday talk, a talk with Y) shows in English only when you know that tongue. Half known, you catch some of the words. Not known, you hear only the tongue.
   You learn a tongue by hearing it spoken near you. The English settlers speak Ænglisk, English worn into a new shape by
   fixed sound changes. Creative: Goals & switches can make every tongue understood.
   Debug: window.HEARD13. */
(function () {
  'use strict';
  const H = { v: 1, err: [], ear: {}, told: {}, pleas: 0, shown: { en: 0, half: 0, raw: 0 }, pend: null, heard: 0 };
  window.HEARD13 = H;
  const err = (w, x) => { H.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (H.err.length > 30) H.err.shift(); };
  const PLEAS = {"keilan":{"mercy":[["Sanva… sanva…","Mercy… mercy…"]],"children":[["Noka… ne kivoli thoike…","Please… I have children…"]],"yield":[["Ne ma veken. Ne ma veken.","I do not fight. I do not fight."]],"enough":[["Thonu. Ne alve, noka.","Enough. Let me live, please."]],"god":[["Keroli… keroli…","Ancestors… ancestors…"]],"help":[["Remus! Temes talo, remus!","Help! Someone, help!"]],"leave":[["Ne mokis tole!","Go from me!"]],"nohurt":[["Noka, ne ma thunso!","Please, do not kill me!"]],"child":[["Ne kivo huthin! Inu!","I am only a child! Mother!"]],"bleed":[["Nen vosa! Ne remus!","My blood! Help me!"]],"saw":[["Ne ma thekeil! Ne nale!","I did not see! I swear!"]],"home":[["Ne tamoki tole, noka.","Let me go home, please."]],"water":[["Ela… noka.","Water… please."]],"stop":[["Thonu… ma kauthes… noka.","Enough… not again… please."]],"take":[["Kuthe, tole! Noka!","Take it, go! Please!"]],"ow":[["Ai! Thonu!","Ow! Enough!"]],"hey":[["Ai! Theke!","Hey! Look out!"]]},"castilian":{"mercy":[["Piedad… piedad…","Mercy… mercy…"]],"children":[["Por Dios… tengo hijos…","For God's sake… I have children…"]],"yield":[["Me rindo. Me rindo.","I yield. I yield."]],"enough":[["Basta. Perdóname la vida.","Enough. Spare my life."]],"god":[["Madre de Dios…","Mother of God…"]],"help":[["¡Socorro! ¡Que alguien me ayude!","Help! Somebody help me!"]],"leave":[["¡Déjame en paz!","Leave me in peace!"]],"nohurt":[["¡Por Dios, no me mates!","For God's sake, do not kill me!"]],"child":[["¡Solo soy una criatura! ¡Madre!","I am only a little one! Mother!"]],"bleed":[["¡Me desangro! ¡Ayúdame!","I am bleeding out! Help me!"]],"saw":[["¡No vi nada! ¡Lo juro!","I saw nothing! I swear it!"]],"home":[["Déjame volver a casa, por favor.","Let me go home, please."]],"water":[["Agua… por favor.","Water… please."]],"stop":[["Basta… no más… por favor.","Enough… no more… please."]],"take":[["¡Tómalo y vete! ¡Por favor!","Take it and go! Please!"]],"ow":[["¡Ay! ¡Basta!","Ow! Enough!"]],"hey":[["¡Eh! ¡Cuidado!","Hey! Careful!"]]},"french":{"mercy":[["Pitié… pitié…","Mercy… mercy…"]],"children":[["Je vous en prie… j'ai des enfants…","I beg you… I have children…"]],"yield":[["Je me rends. Je me rends.","I yield. I yield."]],"enough":[["Assez. Laissez-moi vivre.","Enough. Let me live."]],"god":[["Sainte Mère de Dieu…","Holy Mother of God…"]],"help":[["Au secours! Quelqu'un, à l'aide!","Help! Someone, help!"]],"leave":[["Laissez-moi tranquille!","Leave me alone!"]],"nohurt":[["Par pitié, ne me tuez pas!","For pity’s sake, do not kill me!"]],"child":[["Je ne suis qu'un enfant! Maman!","I am only a child! Mama!"]],"bleed":[["Je saigne! Aidez-moi!","I am bleeding! Help me!"]],"saw":[["Je n'ai rien vu! Je le jure!","I saw nothing! I swear it!"]],"home":[["Laissez-moi rentrer chez moi, je vous en prie.","Let me go home, I beg you."]],"water":[["De l'eau… je vous en prie.","Water… I beg you."]],"stop":[["Assez… arrêtez… pitié.","Enough… stop… mercy."]],"take":[["Prenez-le et partez! Je vous en prie!","Take it and go! I beg you!"]],"ow":[["Aïe! Assez!","Ow! Enough!"]],"hey":[["Hé! Attention!","Hey! Careful!"]]},"english":{"mercy":[["Mildse… mildse…","Mercy… mercy…"]],"children":[["Ik bidde… ik hebbe kildern…","I beg you… I have children…"]],"yield":[["Ik buuge. Ik fehte nit.","I yield. I fight no more."]],"enough":[["Genog. Spar min lif.","Enough. Spare my life."]],"god":[["Moder Gudes…","Mother of God…"]],"help":[["Hulp! Sumwa, hulp!","Help! Somebody, help!"]],"leave":[["Lat mik wesen! Gaa aweg!","Let me be! Go away!"]],"nohurt":[["Ik bidde, slaa mik nit!","I beg you, do not kill me!"]],"child":[["Ik bin anlik en kild! Mamme!","I am only a child! Mama!"]],"bleed":[["Ik bledde! Hulp mik!","I am bleeding! Help me!"]],"saw":[["Ik sag nauht! Ik swere hit!","I saw nothing! I swear it!"]],"home":[["Lat mik haam gaan, ik bidde.","Let me go home, I beg you."]],"water":[["Wæter… ik bidde.","Water… I beg you."]],"stop":[["Genog… nit mær… ik bidde.","Enough… no more… I beg you."]],"take":[["Nim hit und gaa! Ik bidde!","Take it and go! I beg you!"]],"ow":[["Au! Genog!","Ow! Enough!"]],"hey":[["Hei! Ward þik!","Hey! Beware!"]]},"ndasaro":{"mercy":[["Moolee… moolee…","Mercy… mercy…"]],"children":[["Njaaka… mi baabe kemiyo…","Please… I have children…"]],"yield":[["Mi nde kambo. Mi nde kambo.","I do not fight. I do not fight."]],"enough":[["Dolaja. Mi wuuyo, njaaka.","Enough. Let me live, please."]],"god":[["Saroma… Saroma…","River Mother… River Mother…"]],"help":[["Loongi! Ndayi sitti, loongi!","Help! Someone, help!"]],"leave":[["Taaru jee mi!","Go from me!"]],"nohurt":[["Njaaka, nde ndeki mi!","Please, do not kill me!"]],"child":[["Mi kemi taanyi! Nyaasa!","I am only a child! Mother!"]],"bleed":[["Woore ka mi! Loongi mi!","My blood! Help me!"]],"saw":[["Mi nde teeli! Mi ndaasaa!","I did not see! I swear!"]],"home":[["Mi taaru ndumo, njaaka.","Let me go home, please."]],"water":[["Ngiri… njaaka.","Water… please."]],"stop":[["Dolaja… nde kooma… njaaka.","Enough… not again… please."]],"take":[["Mbuta, taaru! Njaaka!","Take it, go! Please!"]],"ow":[["Ee! Dolaja!","Ow! Enough!"]],"hey":[["Ee! Teeli!","Hey! Look out!"]]},"talowe":{"mercy":[["Kogbísa… kogbísa…","Mercy… mercy…"]],"children":[["Dúgbé… ń kètí kíti…","Please… I have children…"]],"yield":[["Ń kpò kpèlí. Ń kpò kpèlí.","I do not fight. I do not fight."]],"enough":[["Fìfú. Ń wàlé, dúgbé.","Enough. Let me live, please."]],"god":[["Àbòle… Àbòle…","Ancestors… ancestors…"]],"help":[["Dènà! Gbèdí fèdé, dènà!","Help! Someone, help!"]],"leave":[["Lò dèlé ń!","Go from me!"]],"nohurt":[["Dúgbé, kpò kúkpà ń!","Please, do not kill me!"]],"child":[["Ń kíti kpétó! Máyo!","I am only a child! Mother!"]],"bleed":[["Áyu ń! Dènà ń!","My blood! Help me!"]],"saw":[["Ń kpò fénù! Ń lùndé!","I did not see! I swear!"]],"home":[["Ń lò lòkpe, dúgbé.","Let me go home, please."]],"water":[["Ìmi… dúgbé.","Water… please."]],"stop":[["Fìfú… kpò kpàsí… dúgbé.","Enough… not again… please."]],"take":[["Tòkó, lò! Dúgbé!","Take it, go! Please!"]],"ow":[["Èè! Fìfú!","Ow! Enough!"]],"hey":[["Èè! Fénù!","Hey! Look out!"]]},"hirombe":{"mercy":[["Lengëp… lengëp…","Mercy… mercy…"]],"children":[["Mefel… ni som biyon…","Please… I have children…"]],"yield":[["Ni sem din. Ni sem din.","I do not fight. I do not fight."]],"enough":[["Pedom. Ni hel, mefel.","Enough. Let me live, please."]],"god":[["Bihoran… bihoran…","Ancestors… ancestors…"]],"help":[["Kok! Aleb-ser, kok!","Help! Someone, help!"]],"leave":[["Bun su ni!","Go from me!"]],"nohurt":[["Mefel, sem bir ni!","Please, do not kill me!"]],"child":[["Ni ayon bes! Aninka!","I am only a child! Mother!"]],"bleed":[["Homup ni! Kok ni!","My blood! Help me!"]],"saw":[["Ni sem bën! Ni lël!","I did not see! I swear!"]],"home":[["Ni bun kalëm, mefel.","Let me go home, please."]],"water":[["Malo… mefel.","Water… please."]],"stop":[["Pedom… sem tak… mefel.","Enough… not again… please."]],"take":[["Hes, bun! Mefel!","Take it, go! Please!"]],"ow":[["Aw! Pedom!","Ow! Enough!"]],"hey":[["Aw! Bën!","Hey! Look out!"]]},"bigbaka":{"mercy":[["Moole… moole…","Mercy… mercy…"]],"children":[["Dugbe… mi keti bikemi…","Please… I have children…"]],"yield":[["Mi tum kambo. Mi tum kambo, ya.","I do not fight. I do not fight, okay."]],"enough":[["Basta. Mi wuuyo, dugbe.","Enough. Let me live, please."]],"god":[["Ndaa… Ndaa…","Sky… Sky…"]],"help":[["Loongi! Ndai unu, loongi!","Help! Someone, help!"]],"leave":[["Bun jee mi!","Go from me!"]],"nohurt":[["Dugbe, tum ndeki mi!","Please, do not kill me!"]],"child":[["Mi kemi nomas! Nyaa!","I am only a child! Mother!"]],"bleed":[["Woore ka mi! Loongi mi!","My blood! Help me!"]],"saw":[["Mi tum ja teeli! Mi ndaasaa!","I did not see! I swear!"]],"home":[["Mi bun ndumo, dugbe.","Let me go home, please."]],"water":[["Malo… dugbe.","Water… please."]],"stop":[["Basta… tum otrabe… dugbe.","Enough… not again… please."]],"take":[["Mbuta, bun! Dugbe!","Take it, go! Please!"]],"ow":[["Ee! Basta!","Ow! Enough!"]],"hey":[["Ee! Teeli!","Hey! Look out!"]]},"nasi":{"mercy":[["Sanva… sanva, ya…","Mercy… mercy, now…"]],"children":[["Noka… ne kivoli thoike…","Please… I have children…"]],"yield":[["Ne kambo ma. Kambo ma.","I do not fight. No fighting."]],"enough":[["Basta. Ne alve, noka.","Enough. Let me live, please."]],"god":[["Kooye… kooye…","Ancestors… ancestors…"]],"help":[["Loongi! Temes talo, loongi!","Help! Someone, help!"]],"leave":[["Tole ne ve!","Go from me!"]],"nohurt":[["Noka, ne thunso ma!","Please, do not kill me!"]],"child":[["Ne kivo nomás! Inu!","I am only a child! Mother!"]],"bleed":[["Ne vosa! Loongi ne!","My blood! Help me!"]],"saw":[["Ne il theke ma! Ndaasaa!","I did not see! I swear!"]],"home":[["Ne tamo tole, noka.","Let me go home, please."]],"water":[["Ela… noka.","Water… please."]],"stop":[["Basta… kauthes ma… noka.","Enough… not again… please."]],"take":[["Kuthe, tole! Noka!","Take it, go! Please!"]],"ow":[["Ai! Basta!","Ow! Enough!"]],"hey":[["Ai! Theke!","Hey! Look out!"]]},"ladino":{"mercy":[["Piedá… piedá…","Mercy… mercy…"]],"children":[["Pur fabor… mi tin ihu dem…","Please… I have children…"]],"yield":[["Mi ka ta luta. Mi ka ta luta.","I will not fight. I will not fight."]],"enough":[["Basta. Dexa-m bibe.","Enough. Let me live."]],"god":[["Mai di Dios…","Mother of God…"]],"help":[["¡Djuda! ¡Algen, djuda-m!","Help! Someone, help me!"]],"leave":[["¡Bai di mi!","Go from me!"]],"nohurt":[["¡Pur fabor, ka bo mata-m!","Please, do not kill me!"]],"child":[["¡Mi é so un mininu! ¡Mamá!","I am only a child! Mama!"]],"bleed":[["¡Mi sangre ta kore! ¡Djuda-m!","My blood is running! Help me!"]],"saw":[["¡Mi ka odja nada! ¡Mi ta jura!","I saw nothing! I swear!"]],"home":[["Dexa-m bai kasa, pur fabor.","Let me go home, please."]],"water":[["Agu… pur fabor.","Water… please."]],"stop":[["Basta… ka mas… pur fabor.","Enough… no more… please."]],"take":[["¡Toma i bai! ¡Pur fabor!","Take it and go! Please!"]],"ow":[["¡Ai! ¡Basta!","Ow! Enough!"]],"hey":[["¡Ei! ¡Kuidadu!","Hey! Careful!"]]},"keistila":{"mercy":[["Piedad… sanva…","Mercy… mercy…"]],"children":[["Por favor… tengo kivoli…","Please… I have children…"]],"yield":[["No veken. No veken más.","No fighting. No more fighting."]],"enough":[["Basta. Déjame alve.","Enough. Let me live."]],"god":[["Keroli… Madre de Dios…","Ancestors… Mother of God…"]],"help":[["¡Remus! ¡Alguien, remus!","Help! Someone, help!"]],"leave":[["¡Tole de mí!","Go from me!"]],"nohurt":[["¡Por favor, no me thunso!","Please, do not kill me!"]],"child":[["¡Solo soy kivo! ¡Inu!","I am only a child! Mother!"]],"bleed":[["¡Mi vosa! ¡Remus me!","My blood! Help me!"]],"saw":[["¡No theke nada! ¡Nale!","I saw nothing! I swear!"]],"home":[["Déjame tole a tamo, por favor.","Let me go home, please."]],"water":[["Ela… por favor.","Water… please."]],"stop":[["Basta… no kauthes… por favor.","Enough… not again… please."]],"take":[["¡Kuthe y tole! ¡Por favor!","Take it and go! Please!"]],"ow":[["¡Ay! ¡Thonu!","Ow! Enough!"]],"hey":[["¡Eh! ¡Theke!","Hey! Look out!"]]},"meiskeila":{"mercy":[["Sanva… sanva…","Mercy… mercy…"]],"children":[["Pur fabor… mi tin kivo dem…","Please… I have children…"]],"yield":[["Mi ka ta veken. Mi ka ta veken.","I will not fight. I will not fight."]],"enough":[["Basta. Dexa-m alve.","Enough. Let me live."]],"god":[["Keroli… Mai di Dios…","Ancestors… Mother of God…"]],"help":[["¡Remus! ¡Algen, remus!","Help! Someone, help!"]],"leave":[["¡Tole di mi!","Go from me!"]],"nohurt":[["¡Pur fabor, ka bo thunso-m!","Please, do not kill me!"]],"child":[["¡Mi é so kivo! ¡Inu!","I am only a child! Mother!"]],"bleed":[["¡Mi vosa ta kore! ¡Remus-m!","My blood is running! Help me!"]],"saw":[["¡Mi ka theke nada! ¡Mi ta nale!","I saw nothing! I swear!"]],"home":[["Dexa-m tole tamo, pur fabor.","Let me go home, please."]],"water":[["Ela… pur fabor.","Water… please."]],"stop":[["Basta… ka mas… pur fabor.","Enough… no more… please."]],"take":[["¡Kuthe i tole! ¡Pur fabor!","Take it and go! Please!"]],"ow":[["¡Ai! ¡Basta!","Ow! Enough!"]],"hey":[["¡Ei! ¡Theke!","Hey! Look out!"]]}}, SRC = {"mercy":["Mercy... mercy...","Mercy... God, mercy..."],"children":["Please... I have children..."],"yield":["Don't... I yield...","I yield... I yield...","Do not... I have no fight left.","Enough. I yield.","Hold. I will not fight on.","I will not fight on."],"enough":["Enough... I am done...","Leave me be... I'm done...","Enough... I am done fighting.","I am done. Spare me.","Hold. I am done. Spare me."],"god":["Mother of God..."],"help":["Help! Somebody help!","Help! Help!","Watch! Someone help!","Someone help me!","Help!","Help me!","Help! Someone!","Help! Help me!","Help! Somebody!"],"leave":["Leave me be!","Get away from me!","Stay away from me!","L-leave me alone!","Leave me alone!","D-don't come any closer!","Keep away from me!","You! Keep away from me!"],"nohurt":["I want no trouble!","Please, do not hurt me!","Please, I don't want trouble."],"child":["I am just a child! Mama!"],"bleed":["I am bleeding! Help me!"],"saw":["I saw nothing! I swear it!","Please! I will not say a word!","Alright! Alright! I saw nothing!"],"home":["Untie me!","Let me go. Please.","Let me go home.","Let me go!","No! Untie me!"],"water":["Water. Please.","Water too. Please."],"stop":["Stop! Stop. Please.","Enough. Enough.","Please...","No more...","Stop! Please!","Stop... please..."],"take":["Take it and go! Please!"],"ow":["Ow! What was that for?","Have you lost your mind?","Ahh!","No!","No! NO!","Don’t!","What are you…","Get off me!","Enough!","Stop it!","Madman!","Keep your hands off me!"],"hey":["Watch it!","Hey! Careful!","Mind that!","Are you mad?","Ease off!","You nearly had me!"]}, SETTLER = {"english":[["Gud dai to þik.","Good day to you."],["Se wind kumþ fram se sæ.","The wind comes from the sea."],["Ik wille haam. Hit is fer.","I want to go home. It is far."],["Wie bidden for regn.","We pray for rain."],["Hwat wilt þu?","What do you want?"],["Þis land is nit unser.","This land is not ours."],["Hald þin tunge.","Hold your tongue."],["Laverd, kep uns þis niht.","Lord, keep us this night."],["Se fisk is gud todai.","The fish is good today."],["Hwar is min wif?","Where is my wife?"],["Se Spanjard nimþ al.","The Spaniard takes everything."],["Ik bin wery.","I am weary."]],"french":[["Bonjour à vous.","Good day to you."],["Le vent vient de la mer.","The wind comes from the sea."],["La France est loin.","France is far away."],["Que Dieu nous garde cette nuit.","May God keep us this night."],["Le poisson est bon aujourd’hui.","The fish is good today."],["Ces Espagnols prennent tout.","These Spaniards take everything."],["Que voulez-vous?","What do you want?"]]}, ANGL = {"intro":"Ænglisk is English as these settlers speak it. It grew from the English of their grandparents by sound changes that run through every word, so a word you know is often still in there, just worn into a new shape.","rules":[["th → þ","the thorn letter, said like th: þu (thou), þis, þin (thy)"],["ch → k","child → kild, church → kirk"],["wh → hw","what → hwat, where → hwar, who → hwa"],["long ee, ea → ie or e","see → sien, speak → speken"],["oo, ou → oe, uu","blood → bloed, now → nuu, house → huus"],["ight → iht","night → niht, light → liht"],["plural -en","children → kildern, hands → handen"],["verb then nit","I fight not: ik fehte nit"]],"words":[["ik, mik, min","I, me, my"],["þu, þik, þin","you, you (object), your"],["wie, uns, unser","we, us, our"],["hie, sjo, þei","he, she, they"],["se","the"],["en","a"],["und","and"],["nit","not"],["nae, jae","no, yes"],["hwa, hwat, hwar","who, what, where"],["nuu","now"],["mær","more"],["nauht","nothing"],["sumwa","somebody"],["moder, fader","mother, father"],["kild, kildern","child, children"],["Gud, Laverd","God, Lord"],["saul","soul"],["bloed","blood"],["hand, handen","hand, hands"],["haam, huus","home, house"],["wæter","water"],["lif","life"],["ik bidde","please (I beg)"],["mildse","mercy"],["genog","enough"],["hulp","help"],["lat","let"],["gaa, kuman","go, come"],["slaa, slog","kill, killed"],["sterven","to die"],["jelden","to pay"],["buugen","to yield, to bow"],["fehten","to fight"],["bledden","to bleed"],["sweren","to swear"],["sien, sag","see, saw"],["nim","take"],["gif","give"],["kepen","to keep"],["aweg","away"],["derk","dark"],["wery","weary"],["regn","rain"],["sæ","sea"],["fisk","fish"],["Spanjard","Spaniard"]]}, NEWW = {"keilan":[["noka","please"],["sanva","mercy"],["thonu","enough"]],"saro":[["njaaka","please"],["moolee","mercy"],["dolaja","enough"]],"talo":[["dúgbé","please"],["kogbísa","mercy"],["fìfú","enough"]],"hiromb":[["mefel","please"],["lengëp","mercy"],["pedom","enough"]],"bigbaka":[["dugbe","please (from Tálo dúgbé)"],["moole","mercy (from Saro moolee)"],["basta","enough (from Castilian)"]],"vaananasi":[["noka","please (from Keilan)"],["sanva","mercy (from Keilan)"],["basta","enough (from Bigbaka)"]]}, ES = {"God give you a good morning, Don Álvaro.":"Dios os dé buenos días, don Álvaro.","God give you a good morning.":"Dios os dé buenos días.","Morning.":"Buenos días.","The damp gets into everything here.":"Aquí la humedad se mete en todo.","Up early, like the rest of us.":"Madrugando, como todos.","Good morning.":"Buenos días.","Is there bread at the hearth yet?":"¿Hay pan en el fogón ya?","Morning!":"¡Buenos días!","Did you see the goats get out?":"¿Viste cómo se escaparon las cabras?","You are the one with the paper!":"¡Tú eres el del papel!","I am not allowed near the fire.":"No me dejan acercarme al fuego.","My knees told me the weather before the sky did.":"Mis rodillas me dijeron el tiempo antes que el cielo.","Sit a moment if you like.":"Siéntate un rato, si quieres.","The day will wait.":"El día puede esperar.","God keep you.":"Dios os guarde.","The heat.":"Qué calor.","You would think it was July.":"Cualquiera diría que estamos en julio.","Still finding your feet?":"¿Todavía haciéndote a esto?","A good day, if the wind holds.":"Buen día, si aguanta el viento.","Watch this!":"¡Mira esto!","No, wait.":"No, espera.","Watch again.":"Mira otra vez.","Do you have a knife?":"¿Tienes un cuchillo?","A real one?":"¿Uno de verdad?","My mother says I am not to bother you.":"Mi madre dice que no te moleste.","Am I bothering you?":"¿Te molesto?","Walk slowly.":"Camina despacio.","You will see more.":"Verás más.","I have watched this valley a long time.":"Llevo mucho tiempo mirando este valle.","It watches back.":"Y él me mira a mí.","Evening.":"Buenas tardes.","Is there wine left anywhere on this island?":"¿Queda vino en algún rincón de esta isla?","The bells would be ringing at home now.":"En casa ya estarían tocando las campanas.","Keep near the fires.":"No te alejes de los fuegos.","It is nearly dark!":"¡Ya casi es de noche!","I can stay up if I am quiet.":"Puedo quedarme despierto si no hago ruido.","Did you see the bats?":"¿Viste los murciélagos?","The day was long enough.":"Bastante largo ha sido el día.","Bank the fire before you sleep.":"Cubre las brasas antes de dormir.","Always.":"Siempre.","Who is there?":"¿Quién anda ahí?","Ah.":"Ah.","You.":"Tú.","Late to be out.":"Tarde para andar fuera.","Mind the dark.":"Cuidado con la oscuridad.","I heard something by the trees.":"Oí algo junto a los árboles.","Probably nothing.":"Seguramente nada.","I am not out.":"No estoy fuera.","I am going home.":"Me voy a casa.","Is it true the Pale walk at night?":"¿Es verdad que los Pálidos andan de noche?","I sleep less now.":"Ahora duermo menos.","The night is long.":"La noche es larga.","Willa’s door will not hold tonight unless someone mends the latch.":"La puerta de Willa no aguantará esta noche si nadie le arregla el pestillo.","Gil has logs at the landing, if you have the coin.":"Gil tiene leña en el desembarcadero, si tienes con qué pagar.","The latch on Willa’s door.":"El pestillo de la puerta de Willa.","Before dark.":"Antes de que oscurezca.","The latch.":"El pestillo.","Before the light goes.":"Antes de que se vaya la luz.","Gil has logs.":"Gil tiene leña.","My door has not shut true since the rains.":"Mi puerta no cierra bien desde las lluvias.","Three coins a log.":"Tres monedas el tronco.","Fair price on an island with no carts.":"Precio justo en una isla sin carretas.","Willa’s latch needs wood.":"El pestillo de Willa necesita madera.","I have wood.":"Yo tengo madera.","I could mend Willa’s latch, if you asked me properly.":"Podría arreglar el pestillo de Willa, si me lo pidieras como es debido.","Ivo is in the lane by Willa’s door.":"Ivo está en el callejón, junto a la puerta de Willa.","He wants to see you.":"Quiere verte.","Ivo has his staff out.":"Ivo ha sacado el bastón.","Go and stand his test.":"Ve y aguanta su prueba.","Everyone gets Ivo’s test.":"Todos pasan la prueba de Ivo.","Keep your feet.":"No te caigas.","The lane.":"El callejón.","When you are ready.":"Cuando estés listo.","Ivo will test you.":"Ivo te pondrá a prueba.","Let him.":"Déjale.","He means it kindly, in his way.":"Lo hace con buena intención, a su manera.","Ivo first.":"Primero Ivo.","Then supper.":"Luego la cena.","Supper at a quarter past five.":"La cena, a las cinco y cuarto.","Amara decides where you sit.":"Amara decide dónde te sientas.","Light the night lights before supper.":"Enciende las luces de la noche antes de cenar.","Then eat.":"Luego, a comer.","There will be bread and fish at the table.":"Habrá pan y pescado en la mesa.","Sit where I put you.":"Siéntate donde yo te ponga.","Not before the lights are stocked.":"No antes de que las luces tengan aceite.","Supper soon.":"Pronto se cena.","Wash your hands.":"Lávate las manos.","I am cooking for fifteen.":"Estoy cocinando para quince.","Fourteen.":"Catorce.","Fifteen.":"Quince.","Sit where Amara puts you, not where you like.":"Siéntate donde te ponga Amara, no donde te dé la gana.","Kellan keeps the tally.":"Kellan lleva la cuenta.","Ask him to read it.":"Pídele que te la lea.","Somebody is missing from the count.":"Falta alguien en la cuenta.","The tally staff does not lie.":"El palo de la cuenta no miente.","People do.":"La gente sí.","Ask the ones who saw.":"Pregunta a los que lo vieron.","Not the ones who talk.":"No a los que hablan.","Someone went out past the trees.":"Alguien salió más allá de los árboles.","That is what they say.":"Eso dicen.","Whatever you write down, we will have to live with it.":"Lo que escribas, tendremos que vivir con ello.","You are still here.":"Sigues aquí.","Good.":"Bien.","You swim?":"¿Sabes nadar?","I never learned.":"Yo nunca aprendí.","Seville has a river, not a sea.":"Sevilla tiene río, no mar.","You are dripping on my floor.":"Me estás goteando el suelo.","On the ground.":"La tierra, quiero decir.","Anyway, dripping.":"En fin, goteando.","Mind the urchins out there.":"Cuidado con los erizos ahí fuera.","Black spines; they break off in you.":"Púas negras; se te quedan dentro.","You swam!":"¡Has nadado!","Did you see a turtle?":"¿Viste una tortuga?","Did you touch the bottom?":"¿Tocaste el fondo?","Nobody can touch the bottom.":"Nadie puede tocar el fondo.","Get dry before the wind gets you.":"Sécate antes de que te coja el viento.","Madness.":"Qué locura.","The sea is for boats.":"El mar es para las barcas.","Race you!":"¡Te echo una carrera!","Mother of God, look at you.":"Madre de Dios, mírate.","Whose blood is that?":"¿De quién es esa sangre?","Are you hurt?":"¿Estás herido?","Is that blood?":"¿Eso es sangre?","Wash.":"Lávate.","The flies find blood first.":"Las moscas encuentran la sangre primero.","Ivo’s work?":"¿Obra de Ivo?","He does not hold back.":"No se contiene.","You stood the test, then.":"Así que aguantaste la prueba.","It shows.":"Se nota.","Wash before supper.":"Lávate antes de cenar.","Amara will not seat you like that.":"Amara no te sentará así.","You look terrible.":"Tienes una pinta horrible.","Rest, for pity’s sake.":"Descansa, por piedad.","Does it hurt?":"¿Te duele?","Sit.":"Siéntate.","Rest is the first medicine.":"El descanso es la primera medicina.","A wash would not kill you.":"Un buen lavado no te mataría.","Phew.":"Uf.","Even for this island.":"Incluso para esta isla.","You smell!":"¡Hueles mal!","Wash at the stream, child.":"Lávate en el arroyo, criatura.","It is free.":"Es gratis.","Steel out in the village?":"¿Acero desenvainado en el pueblo?","Sheathe it.":"Envaínalo.","Careful with that.":"Cuidado con eso.","No need for that here.":"Aquí no hace falta eso.","Is that a real knife?":"¿Es un cuchillo de verdad?","A drawn blade wants something.":"Una hoja desenvainada busca algo.","Put it away.":"Guárdalo.","Please.":"Por favor.","Jesus.":"Jesús.","Is he dead?":"¿Está muerto?","What have you done?":"¿Qué has hecho?","Is he asleep?":"¿Está dormido?","Why are you carrying him?":"¿Por qué lo llevas a cuestas?","Good logs.":"Buena leña.","Dry ones.":"Seca.","Wood for Willa’s latch?":"¿Madera para el pestillo de Willa?","That is a heavy armful.":"Eso pesa lo suyo.","Mind the ends.":"Cuidado con las puntas.","They splinter.":"Se astillan.","Watch where you are going!":"¡Mira por dónde vas!","Slow down!":"¡Más despacio!","Mind yourself!":"¡Cuidado!","Race!":"¡Carrera!","What are you creeping about for?":"¿Por qué vas a hurtadillas?","Lost something?":"¿Perdiste algo?","Are we hiding?":"¿Nos escondemos?","Who from?":"¿De quién?","It rains sideways here.":"Aquí llueve de lado.","This will turn the lane to soup.":"Esto va a volver el callejón un caldo.","My boots will never be dry again.":"Mis botas no volverán a estar secas.","Rain in this heat.":"Lluvia con este calor.","Like soup from the sky.":"Como caldo que cae del cielo.","I like the rain!":"¡Me gusta la lluvia!","Puddles!":"¡Charcos!","My knees said this morning.":"Mis rodillas lo dijeron esta mañana.","Nobody listens to my knees.":"Nadie hace caso a mis rodillas.","Inside.":"Adentro.","Now.":"Ya.","This one will take a roof somewhere.":"Esta se llevará algún tejado.","I cannot see my own hand.":"No me veo ni la mano.","Like walking inside wet wool.":"Como andar dentro de lana mojada.","I cannot see anything!":"¡No veo nada!","Where are you?":"¿Dónde estás?","A grey lid on the sky.":"Una tapa gris sobre el cielo.","Every morning on this side.":"Todas las mañanas, de este lado.","The sun is up there somewhere.":"El sol anda por ahí arriba, en algún sitio.","Up here you would think the world ends at that white.":"Aquí arriba dirías que el mundo se acaba en ese blanco.","This wind never stops.":"Este viento no para nunca.","Toasted barley.":"Cebada tostada.","Grind it fine and it keeps for a year.":"Muélela fina y aguanta un año.","Grinding is slow.":"Moler es lento.","Eating is fast.":"Comer es rápido.","Hear the stone?":"¿Oyes la piedra?","That is supper.":"Esa es la cena.","A torn net catches nothing but excuses.":"Una red rota no pesca más que excusas.","The fish come in close at dusk.":"Al anochecer el pescado se acerca.","Count them for me.":"Cuéntamelas.","I keep getting nineteen.":"A mí siempre me salen diecinueve.","They climb anything.":"Se suben a todo.","Even the roofs.":"Hasta a los tejados.","Every stone has one right place.":"Cada piedra tiene su sitio.","The walls keep the goats out and the wind off.":"Los muros paran a las cabras y al viento.","Clay and earth for the roof.":"Barro y tierra para el tejado.","The rain will test it.":"La lluvia lo pondrá a prueba.","Mind the wet roof.":"Cuidado con el tejado mojado.","Rush for mats.":"Junco para las esteras.","The floors are cold otherwise.":"Si no, el suelo está frío.","Over, under.":"Por encima, por debajo.","The well is low.":"El pozo está bajo.","Do not waste it.":"No la malgastes.","Water first, everything else after.":"Primero el agua, lo demás después.","The dead need tending too.":"Los muertos también necesitan cuidados.","Quiet here.":"Silencio aquí.","Walk softly.":"Pisa con cuidado.","Herbs for the cough season.":"Hierbas para la temporada de la tos.","Smell that.":"Huele esto.","It cures nothing, but it smells good.":"No cura nada, pero huele bien.","Smoke the doorway clean.":"Sahúma la puerta.","Old custom.":"Costumbre vieja.","Good custom.":"Buena costumbre.","The smoke keeps the bloom-cough out.":"El humo aparta la tos de la flor.","One notch for every soul.":"Una muesca por cada alma.","I do not like an empty notch.":"No me gusta una muesca vacía.","Do not jog my arm.":"No me empujes el brazo.","Logs from the landing.":"Leña del desembarcadero.","Ship’s spare, dried out on the beach.":"Sobras del barco, secadas en la playa.","Buy now; the price goes up after dark.":"Compra ahora; de noche sube el precio.","Mind the pot.":"Cuidado con la olla.","Do not mind me.":"No me hagas caso.","Fifteen mouths.":"Quince bocas.","One fire.":"Un solo fuego.","I have not forgotten what you said.":"No he olvidado lo que dijiste.","Say something kind or say nothing.":"Di algo amable o no digas nada.","Go on, then.":"Venga, pues.","Insult me again.":"Insúltame otra vez.","Thank you again for the gift.":"Gracias otra vez por el regalo.","You are welcome at my fire.":"Eres bienvenido a mi fuego.","Stay away from me.":"No te me acerques.","You struck me.":"Me pegaste.","I have not forgotten.":"No lo he olvidado.","You hit me!":"¡Me has pegado!","My door shuts.":"Mi puerta cierra.","First night in a month it will.":"La primera noche en un mes.","You mended it yourself.":"Lo arreglaste tú mismo.","I watched.":"Yo lo vi.","Willa’s door shuts now.":"La puerta de Willa ya cierra.","People noticed who did it.":"La gente se fijó en quién lo hizo.","You fixed the latch.":"Arreglaste el pestillo.","Good hands.":"Buenas manos.","You put Ivo on the ground?":"¿Tiraste a Ivo al suelo?","Hm.":"Hum.","Ivo will be sore in the morning.":"A Ivo le dolerá todo mañana.","So will you.":"Y a ti también.","You kept your feet.":"Aguantaste de pie.","That makes two things I know about you.":"Ya van dos cosas que sé de ti.","You stood Ivo’s test.":"Aguantaste la prueba de Ivo.","That counts.":"Eso cuenta.","Ivo says you listen.":"Ivo dice que escuchas.","That is rare.":"Eso es raro.","Again tomorrow, if you want.":"Otra vez mañana, si quieres.","Not today.":"Hoy no.","Someone will carry a bowl to the treeline tonight.":"Esta noche alguien llevará un cuenco hasta los árboles.","Do not follow them.":"No le sigas.","They were our neighbours once.":"Una vez fueron nuestros vecinos.","Some of them still are.":"Algunos todavía lo son.","If you hear crying in the pines, it stops when you look.":"Si oyes llorar en los pinos, para cuando miras.","Do not look.":"No mires.","We leave food at the edge of the trees.":"Dejamos comida en la linde de los árboles.","It is gone by morning.":"Por la mañana ya no está.","What.":"Qué.","Mm.":"Mm.","Busy.":"Ocupado.","Another day of this.":"Otro día más de esto.","Good to see a new face.":"Da gusto ver una cara nueva.","Good to see any face!":"¡Da gusto ver cualquier cara!","Sun’s out.":"Ha salido el sol.","Can’t complain.":"No me puedo quejar.","I will, but I can’t.":"Me quejaré, pero no puedo.","Oh.":"Oh.","Hello.":"Hola.","Have you heard?":"¿Te has enterado?","No?":"¿No?","Then I will not say.":"Pues no lo diré.","Ask me later.":"Pregúntame luego.","I will know more by then.":"Para entonces sabré más.","Peace on your hearth.":"Paz en tu hogar.","Go with God.":"Ve con Dios.","Oh!":"¡Ay!","You startled me.":"Me has asustado.","I was just going.":"Ya me iba.","Do not stand so close.":"No te pongas tan cerca.","Something on your mind?":"¿Algo te ronda la cabeza?","Say it.":"Dilo.","If you need anything, ask.":"Si necesitas algo, pide.","Have you eaten?":"¿Has comido?","Anything to trade?":"¿Algo para cambiar?","Coin is coin, whoever’s it is.":"La moneda es moneda, sea de quien sea.","The sea is pretty in this light.":"El mar está bonito con esta luz.","You have kind eyes.":"Tienes ojos buenos.","For a stranger.":"Para ser forastero.","Good morrow, steward.":"Buenos días, señor mayordomo.","Always a pleasure.":"Siempre es un placer.","Ah, it is you!":"¡Ah, sois vos!","Come in, come in.":"Pasad, pasad.","The whole village speaks well of you.":"Todo el pueblo habla bien de vos.","Bless you for all you have built here.":"Dios os bendiga por todo lo que habéis levantado aquí.","The colony is luckier for you, I think.":"La colonia tiene más suerte con vos, creo yo.","Come in.":"Pasad.","There is always a place for the steward here.":"Aquí siempre hay sitio para el mayordomo.","You have done right by us, more often than not.":"Os habéis portado bien con nosotros, casi siempre.","Good day to you.":"Buenos días tengáis.","Welcome.":"Bienvenido.","Take your time.":"Sin prisa.","What can I do for you?":"¿En qué os puedo servir?","Fair weather today, is it not?":"Buen tiempo hoy, ¿verdad?","A fair day for a walk, if you have the time.":"Buen día para pasear, si tenéis tiempo.","Stop a moment, if you like.":"Pararos un momento, si queréis.","I am not in a hurry.":"Yo no tengo prisa.","You are welcome.":"Sed bienvenido.","No need to stand on the threshold.":"No os quedéis en el umbral.","Hmm.":"Hum.","Can I help you?":"¿Queréis algo?","Mind your hands near the shelves.":"Cuidado con las manos cerca de los estantes.","Make it quick, if you please.":"Abreviad, si os place.","I have heard things about you.":"He oído cosas de vos.","I will hear you.":"Os escucharé.","That is not the same as trusting you.":"Eso no es lo mismo que fiarme de vos.","State your business, and then we will see.":"Decid a qué venís, y luego veremos.","I have not forgotten the last time you passed this way.":"No he olvidado la última vez que pasasteis por aquí.","We do not want trouble here.":"Aquí no queremos problemas.","I know your face from the notice board.":"Conozco vuestra cara del tablón de avisos.","Coin first.":"Primero la moneda.","Then we talk.":"Luego hablamos.","Stay where I can see you.":"Quedaos donde os vea.","Finish what you came for and go.":"Acabad lo que vinisteis a hacer y marchaos.","I will not pretend we are neighbours today.":"Hoy no voy a fingir que somos vecinos.","Keep your hands where I can see them, and be brief.":"Las manos donde yo las vea, y sed breve.","And you smell of the swamp.":"Y oléis a ciénaga.","Wash at the well, would you?":"Lavaos en el pozo, ¿queréis?","What fine clothes!":"¡Qué ropas tan finas!","Blasted rain.":"Maldita lluvia.","My washing is still out.":"Tengo la ropa tendida.","Good for the turnips, at least.":"Buena para los nabos, al menos.","In you come, it is pouring!":"¡Entra, que está diluviando!","My boots will never dry.":"Mis botas no se secarán nunca.","Did you hear that thunder?":"¿Oíste ese trueno?","Stay off the hill.":"No subas a la colina.","Get indoors, the sky is angry tonight.":"Métete en casa, el cielo está furioso esta noche.","The old oak got struck once, you know.":"Al roble viejo le cayó un rayo una vez, ¿sabes?","Mind the ice by the well.":"Cuidado con el hielo junto al pozo.","Snow on the roofs again.":"Otra vez nieve en los tejados.","Pretty, but cold.":"Bonito, pero frío.","The children will want to make a snow knight.":"Los niños querrán hacer un caballero de nieve.","Cannot see my own hand in this mist.":"No me veo la mano con esta niebla.","Mist like this, the Pale Ones love it.":"A los Pálidos les encanta una niebla así.","Stay on the road in this murk.":"No te salgas del camino con esta bruma.","Help!":"¡Socorro!","Somebody help!":"¡Que alguien me ayude!","Leave me be!":"¡Déjame en paz!","I want no trouble!":"¡No quiero problemas!","I am just a child!":"¡Solo soy una criatura!","Mama!":"¡Madre!","I am bleeding!":"¡Estoy sangrando!","Help me!":"¡Ayúdame!","Watch!":"¡La guardia!","Someone help!":"¡Ayuda!","Get away from me!":"¡Apártate de mí!","It is them!":"¡Son ellos!","Run!":"¡Corred!","Stay away from me!":"¡No te me acerques!","Please, do not hurt me!":"¡Por favor, no me hagas daño!","Lock your doors, it is the brute!":"¡Cerrad las puertas, es el bruto!","Put that away!":"¡Guarda eso!","They have a weapon!":"¡Lleva un arma!","You do not frighten me!":"¡No me das miedo!","The watch will hear of this!":"¡La guardia se va a enterar de esto!","Threaten me, will you?":"¿Me amenazas, eh?"}, FILL = {"q":["¿Y bien?","¿Me oyes?","¿Qué me dices?","¿Entiendes?","¿No?","¿Verdad?","¿Cómo?"],"x":["¡Anda!","¡Vaya!","¡Mira tú!","¡Por Dios!","¡Venga!","¡Ojo!"],"s":["Ya, ya.","Pues eso.","Bueno.","Así son las cosas.","Ya veremos.","Qué le vamos a hacer.","Mira, da igual.","Lo que te digo.","Ni idea.","Así es."]};
  /* culture (weight12's keys) to tongue (CMX_TONGUE's keys) */
  const CUL2T = { keilan: 'keilan', castilian: 'castilian', french: 'french', english: 'english', ndasaro: 'saro', talowe: 'talo', hirombe: 'hiromb', bigbaka: 'bigbaka', nasi: 'nasi', ladino: 'abla', keistila: 'tolvaana', meiskeila: 'meisvaana', foyeila: 'foyeila' };
  
  /* tongues that share words: knowing the one on the right lets you catch part of the one on the left */
  const KIN = { abla: { castilian: .35 }, tolvaana: { castilian: .4, keilan: .4 }, meisvaana: { keilan: .3, castilian: .25, abla: .45, tolvaana: .45 }, nasi: { keilan: .4, bigbaka: .4 }, bigbaka: { saro: .3, talo: .3, hiromb: .3 }, french: { castilian: .15 }, castilian: { french: .15, abla: .3, tolvaana: .3 }, keilan: { tolvaana: .3, nasi: .3 } };
  const NAME = { keilan: 'Keilan', castilian: 'Castilian', french: 'French', english: 'Ænglisk', saro: 'Saro', talo: 'Tálo', hiromb: 'Hiromb', bigbaka: 'Bigbaka', nasi: 'Vaana Nasi', abla: 'Abla', tolvaana: 'Tolvaana', meisvaana: 'Meisvaana', foyeila: 'Foyeila' };
  const label = t => NAME[t] || (typeof CMX_TONGUE === 'object' && CMX_TONGUE[t]) || t;
  const RATE = .14; /* ear points per line heard close by. Jessie chose medium: you catch some at 20 (about 140 lines, half an hour among speakers), understand at 60 (a few in-game weeks) */
  const key = s => String(s || '').toLowerCase().replace(/…/g, '...').replace(/[^a-z]/g, '');
  const PLEA_OF = new Map(); for (const [m, arr] of Object.entries(SRC)) for (const s of arr) PLEA_OF.set(key(s), m);
  const pick = a => a[(Math.random() * a.length) | 0];
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const sw = () => { try { return creative() && typeof cmxSw === 'function' ? cmxSw() : {}; } catch (_) { return {}; } };
  function cultureOf(e) { try { return HH.weight12.peopleOf(e); } catch (_) { return 'castilian'; } }
  function tongueOf(e) { return CUL2T[cultureOf(e)] || 'castilian'; }
  /* what you know without learning by ear, 0 to 1 */
  function own(t) {
    if (creative()) {
      let raised = FAM.cmxRaised || 'castilian', T = null;
      try { const b = CMX.bodies && FAM.me && CMX.bodies[FAM.me]; if (b) { raised = (b.cmx && b.cmx.raised) || raised; T = b.cmxT; } } catch (_) {}
      let k = 0; try { if (CUL2T[raised] === t || (typeof CUL_TONGUE_OF === 'function' && CUL_TONGUE_OF(raised) === t)) k = 1; } catch (_) {}
      if (T && T.know) { const n = T.know[t] || 0; k = Math.max(k, n >= 60 ? 1 : n / 100); }
      return k;
    }
    try { return phKnow(t); } catch (_) { return t === 'castilian' ? 1 : 0; }
  }
  const earK = t => { const n = H.ear[t] || 0; return n >= 60 ? 1 : n / 60 * .9; };
  function know(t) {
    if (!t || t === 'none') return 1;
    if (sw().hearAll) return 1;
    let k = Math.max(own(t), earK(t));
    const R = KIN[t]; if (R) for (const o in R) k = Math.max(k, R[o] * Math.max(own(o), earK(o)));
    return Math.min(1, k);
  }
  /* half known: the words you catch, deterministic so the same line always gives the same pieces */
  function glimpse(en, k) {
    const out = []; let gap = false;
    for (const w of String(en).split(/\s+/)) { let h = 7; for (const c of w.toLowerCase().replace(/[^a-z']/g, '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; if ((h % 1000) / 1000 < k) { out.push(w); gap = false; } else if (!gap) { out.push('…'); gap = true; } }
    return out.join(' ');
  }
  /* the line as you hear it */
  function render(t, p) {
    const k = know(t); H.pend = { t, at: performance.now() };
    if (k >= 1) { H.shown.en++; return { text: p[1], level: 'en', k }; }
    if (k >= .25) { H.shown.half++; return { text: p[0] + ' (' + glimpse(p[1], k) + ')', level: 'half', k }; }
    H.shown.raw++; return { text: p[0], level: 'raw', k };
  }
  const fmt = (t, p) => render(t, p).text;
  /* weight12's lines: find the tongue by the line itself */
  let LINE_T = null;
  function lineTongue(p) {
    if (!LINE_T) { LINE_T = new Map(); try { const L = HH.weight12.LINES; for (const c in L) for (const cat in L[c]) for (const q of L[c][cat]) LINE_T.set(q, CUL2T[c] || 'castilian'); } catch (x) { err('lines', x); } }
    return LINE_T.get(p) || 'castilian';
  }
  function gloss(p) { const t = lineTongue(p), k = know(t); if (k >= 1) return p[1]; if (k >= .25) return glimpse(p[1], k); return 'In ' + label(t) + '. You do not understand it.'; }
  /* learning by ear */
  function hear(e, t) {
    try {
      if (!e || !t || t === 'none' || e === P) return; if (Math.hypot(e.x - P.x, e.z - P.z) > 14) return; if (own(t) >= 1 || sw().hearAll) return;
      const a = H.ear[t] || 0, b = Math.min(100, a + RATE); H.ear[t] = b; H.heard++;
      if (a < 20 && b >= 20 && !H.told[t + 20]) { H.told[t + 20] = 1; toast('heard13', 'You are starting to catch some ' + label(t) + '.', 3800); }
      if (a < 60 && b >= 60 && !H.told[t + 60]) { H.told[t + 60] = 1; toast('heard13', 'You understand ' + label(t) + ' now. You learned it by ear.', 4600); }
    } catch (x) { err('hear', x); }
  }
  /* pleas: the game's English cries become the speaker's own tongue */
  { const old = npcSay; npcSay = function (e, text, ms) {
      try {
        if (typeof text === 'string' && e && e.v && e !== P) {
          const m = PLEA_OF.get(key(text));
          if (m) { const c = cultureOf(e), set = PLEAS[c] || PLEAS.castilian, L = set[m]; if (L) { const t = CUL2T[c] || 'castilian'; text = fmt(t, pick(L)); H.pleas++; } }
          else if (!(H.pend && performance.now() - H.pend.at < 80)) { const r = everyday(e, text); if (r) text = r; }
          if (H.pend && performance.now() - H.pend.at < 80) hear(e, H.pend.t);
        }
      } catch (x) { err('say', x); }
      H.pend = null; return old.call(this, e, text, ms);
    }; }
  /* Castilian, for a player raised another way: Jessie, "if you're playing as a different race or culture, Castilian should show up
     as Spanish if you don't know it in game". Sentence by sentence from ES; a sentence not translated yet becomes everyday Castilian
     of the same kind (question, cry, statement) and is counted in HEARD13.missing so it can be translated next. */
  const SENT = /[^.!?…]+[.!?…]+[’"”]?|[^.!?…]+$/g;
  const hashOf = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const FEM = [[/\bherido\b/g, 'herida'], [/\blisto\b/g, 'lista'], [/\bforastero\b/g, 'forastera'], [/\b([Bb])ienvenido\b/g, '$1ienvenida'], [/tú mismo\b/g, 'tú misma'], [/¡Tú eres el del papel!/g, '¡Tú eres la del papel!'], [/señor mayordomo/g, 'señora mayordoma'], [/\bel mayordomo\b/g, 'la mayordoma'], [/\bcansado\b/g, 'cansada']];
  H.missing = {};
  function toSpanish(text) {
    let miss = 0, filled = false; const out = [];
    for (const p of String(text).match(SENT) || [String(text)]) {
      const t = p.trim(); if (!t) continue;
      if (ES[t]) { out.push(ES[t]); filled = false; continue; }
      if (/^[.…\s]+$/.test(t)) { out.push(t); continue; }
      miss++; if (Object.keys(H.missing).length < 400 || H.missing[t]) H.missing[t] = (H.missing[t] || 0) + 1;
      if (!filled) { const kind = /\?["”’]?$/.test(t) ? 'q' : /!["”’]?$/.test(t) ? 'x' : 's', L = FILL[kind]; out.push(L[hashOf(t) % L.length]); filled = true; }
    }
    let es = out.join(' '); try { if (FAM.sex === 'f') for (const [a, b] of FEM) es = es.replace(a, b); } catch (_) {}
    return { es, miss };
  }
  const plainLine = t => typeof t === 'string' && t.length > 1 && !/^[*(\u0001♪]/.test(t);
  /* everyday speech: people talk to you in a tongue you share; with none, in their own. A Keilan elder who knows Castilian speaks
     Castilian to a Castilian, and you read English. Lines the game only has in English become that tongue's own everyday speech. */
  const ALL = ['castilian', 'keilan', 'english', 'french', 'saro', 'talo', 'hiromb', 'bigbaka', 'nasi', 'abla', 'tolvaana', 'meisvaana'];
  function speakerKnows(e, t) {
    try { const v = e.v; if (tongueOf(e) === t) return true;
      if (v.cmxT && v.cmxT.know) return v.cmxT.first === t || (v.cmxT.know[t] || 0) >= 40;
      if ((t === 'castilian' || t === 'keilan') && typeof tongueOf72 === 'function') { const T = tongueOf72(e); return !!T && (T.first === t || (T[t] || 0) >= 50); }
    } catch (_) {} return false;
  }
  function shared(e) { for (const t of ALL) if (know(t) >= 1 && speakerKnows(e, t)) return t; return null; }
  const NOT_EVERYDAY = /my name is|\((hello|the reply)\)/i;
  function poolOf(t) {
    try {
      if (t === 'english' || t === 'french') return SETTLER[t];
      const S = HH.tongues11 && HH.tongues11.data.say[t]; if (S) return S.phrase.concat(S.proverb).filter(p => !NOT_EVERYDAY.test(p[1]));
      const T = typeof TONGUES118 === 'object' && TONGUES118[t]; if (T && T.lines) return T.lines;
    } catch (_) {} return null;
  }
  /* v1.3: the hundred everyday lines heard most, translated into each island tongue (lang/top100.py). A line made of known
     sentences is said in full; an unknown sentence falls back to an everyday line of that tongue and is counted in HEARD13.missingT. */
  const TOP13 = {"keilan":{"God keep you.":"Keroli si vaston.","Good morning.":"Akolos kehi.","Morning.":"Akolos.","Evening.":"Lirel.","Good day to you.":"Kaavi kehi siki.","Hello.":"Keilasa si.","Welcome.":"Keilasa si.","You are welcome.":"Keilasa si.","You are welcome at my fire.":"Nen suunsa si kehi aatha.","Peace on your hearth.":"Sin keilasa rosi.","Go with God.":"Kerolira tole.","Good to see a new face.":"Sisun reihau theketha. Kehi.","Who is there?":"Hai kosa aane?","Who is it?":"Hai aane?","Ah.":"Aa.","Oh.":"O.","You.":"Si.","The heat.":"Te keivu.","You would think it was July.":"Lerata aaka.","A good day, if the wind holds.":"Kaavi kehi aaka, kei suthumin temi.","A fair day for a walk, if you have the time.":"Evalki kaavi kehi aatha.","Fair weather today, is it not?":"Tekaavi kehi aane?","My knees told me the weather before the sky did.":"Nen aho lisu hulil ethonluu leniltha.","It rains sideways here.":"Tesa lisu suthumin muvi aikoruu.","I like the rain!":"Ne lisu kaimotha!","This wind never stops.":"Te suthumin eto tavutha.","Stay off the hill.":"Miholoki ma tole.","Get indoors, the sky is angry tonight.":"Tamoki aiko! Humeisa hulil thihal aaka.","Late to be out.":"Sonkin aatha. Tamoki nuve.","It is nearly dark!":"Humei aikontha!","Mind the dark.":"Humen theke.","Before dark.":"Humei ethonluu.","The night is long.":"Humei tano aatha.","Voices carry at night.":"Humeisa vuha tihun hokaruu.","The day was long enough.":"Kaavi tano ailtha. Thonu.","The sea is pretty in this light.":"Taarensa vena vasi aatha.","The fish come in close at dusk.":"Lirelsa maise thethel aikoruu.","Keep near the fires.":"Suun thethel temi.","Bank the fire before you sleep.":"Huva ethonluu suun vasta.","Supper soon.":"Anai teku aikonka.","Have you eaten?":"Si molilne?","Is there bread at the hearth yet?":"Keilasa mavi aane?","The well is low.":"Ela thinlis aatha.","Do not waste it.":"Ma ulme.","Busy.":"Ne netitha.","Another day of this.":"Kaavi kauthes.","I am going home.":"Ne tamoki toletha.","I was just going.":"Ne teku toletha.","I am not in a hurry.":"Ne hoinul aatha.","Take your time.":"Hoinul aa.","Walk slowly.":"Hoinul eval.","Walk softly.":"Heimes eval.","Mind the path.":"Tolmi theke.","Quiet.":"Heimes.","Quiet here.":"Tesa heimes aatha.","Sit.":"Tithul.","Sit a moment if you like.":"Kei thasva, tesa tithul.","Stop a moment, if you like.":"Kei thasva, tavu.","No need to stand on the threshold.":"Veesasa ma thota. Aiko.","The day will wait.":"Kaavi tavonka.","Still finding your feet?":"Sin lumi therinne?","You will see more.":"Si temes thekonka.","I heard something by the trees.":"Kosusa molu sililtha.","Probably nothing.":"Molu ma aaka.","Something on your mind?":"Sin nelosa molu aane?","Have you heard?":"Si sililne?","Ask me later.":"Sailautho neki kula.","Ask me again tomorrow.":"Rimankul neki kauthes kula.","If you need anything, ask.":"Kei si molu thasva, kula.","What can I do for you?":"Siki hen nokune?","Can I help you?":"Ne si remusne?","Anything to trade?":"Telu molu aane?","Coin first.":"Thathan ethonluu.","Fresh this morning.":"Akolosa reihau.","Take this.":"Te kuthe.","Nothing today, thank you kindly.":"Tekaavi molu ma. Ethu.","Not today.":"Tekaavi ma.","Not here.":"Tesa ma.","Stay where I can see you.":"Tesa temi. Ne si theketha.","I will see to it.":"Ne ko vastontha.","Go on, then.":"Tole, ilu.","Thank you.":"Ethu.","Thank you kindly.":"Ethu, meirin.","Thank you, truly.":"Ethu. Aanotha.","You are too kind.":"Si meirin kehi aatha.","Bless you.":"Keroli si ulson.","Good.":"Kehi.","Are you hurt?":"Si liisai thoikene?","Does it hurt?":"Liisai aane?","Careful with that.":"Ko theke.","Put it away.":"Ko hene.","Watch where you are going!":"Sin tolmi theke!","Slow down!":"Hoinul!","You startled me.":"Si ne tohu nokiltha.","Can we play later?":"Sailautho nasi rarelne?","We will talk at home.":"Nasi tamosa lenonka.","Stay a moment with me.":"Ne muvi tavu.","Do not be late.":"Sonkin ma aa.","Then forget we spoke.":"Ilu, vaana ulme.","We will remember who fed us.":"Molnomiltan nera orilontha."},"saro":{"God keep you.":"Ndaa ndoo wo.","Good morning.":"Ngaataa teeni.","Morning.":"Ngaataa.","Evening.":"Faalotaa.","Good day to you.":"Wuro teeni dii wo.","Hello.":"Ndoli baa?","Welcome.":"Jende boo ndoli.","You are welcome.":"Wo jende boo ndoli.","You are welcome at my fire.":"Wo teeni duu faayi ka mi.","Peace on your hearth.":"Ndoli ndaali faayi ka wo.","Go with God.":"Taaru boo Ndaa.","Good to see a new face.":"Mi teeli ndeela suule. Teeni.","Who is there?":"Ndayi baa njoo?","Who is it?":"Ndayi baa?","Ah.":"Aa.","Oh.":"Oo.","You.":"Wo.","The heat.":"Faayike dé.","You would think it was July.":"Nje yee faamo.","A good day, if the wind holds.":"Wuro teeni, joki wuusu siira.","A fair day for a walk, if you have the time.":"Wuro teeni dé ka nyaaru.","Fair weather today, is it not?":"Wuro nje teeni, nde baa?","My knees told me the weather before the sky did.":"Ngaami ka mi taa wule jiima ndaa.","It rains sideways here.":"Ndaangiri jende boo wuusu njaa.","I like the rain!":"Mi nyaame ndaangiri!","This wind never stops.":"Wuusu nje nde wuro sooyo.","Stay off the hill.":"Nde taaru bindo.","Get indoors, the sky is angry tonight.":"Jende ndumo! Ndaa faayiye ngaa nje.","Late to be out.":"Nyiise dé.","It is nearly dark!":"Ngaa duu jende!","Mind the dark.":"Teeli ngaaya.","Before dark.":"Jiima ngaa.","The night is long.":"Ngaa toolo.","Voices carry at night.":"Woyiya beende joolo duu ngaa.","The day was long enough.":"Wuro taa toolo. Dolaja.","The sea is pretty in this light.":"Mbaalo mbelo duu faalo nje.","The fish come in close at dusk.":"Mbeeri jende noore duu faalotaa.","Keep near the fires.":"Duu noore faayi.","Bank the fire before you sleep.":"Ndoo faayi jiima wo nduuyo.","Supper soon.":"Nyiri duu jende.","Have you eaten?":"Wo taa nyiri baa?","Is there bread at the hearth yet?":"Jorondi duu faayi baa?","The well is low.":"Ngiri mbiili duu kunde.","Do not waste it.":"Nde ngeesi le.","Busy.":"Mi duu nduuli.","Another day of this.":"Wuro kooma.","I am going home.":"Mi duu taaru ndumo.","I was just going.":"Mi taa duu taaru.","I am not in a hurry.":"Mi dime.","Take your time.":"Nde jiime.","Walk slowly.":"Nyaaru dime.","Walk softly.":"Nyaaru ndoliya.","Mind the path.":"Teeli nyende.","Quiet.":"Ndoliya.","Quiet here.":"Njaa ndoliya.","Sit.":"Loodo.","Sit a moment if you like.":"Loodo njaa, joki wo bula.","Stop a moment, if you like.":"Sooyo, joki wo bula.","No need to stand on the threshold.":"Nde teende duu ndumobaari. Jende.","The day will wait.":"Wuro bula sooyo.","Still finding your feet?":"Wo duu sooro toonde ka wo baa?","You will see more.":"Wo bula teeli yoowa.","I heard something by the trees.":"Mi taa nooko duunu noore luunu.","Probably nothing.":"Duunu nde, mi naasa.","Something on your mind?":"Duunu duu naasa ka wo baa?","Have you heard?":"Wo taa nooko baa?","Ask me later.":"Teebe mi koobe.","Ask me again tomorrow.":"Teebe mi kooma wuro bula.","If you need anything, ask.":"Joki wo bula duunu, teebe.","What can I do for you?":"Mi fuuda loobu baa dii wo?","Can I help you?":"Mi loongi wo baa?","Anything to trade?":"Duunu ka luuse baa?","Coin first.":"Mbeye jiima.","Fresh this morning.":"Suule ngaataa nje.","Take this.":"Mbuta nje.","Nothing today, thank you kindly.":"Duunu nde wuro nje. Mbari dé.","Not today.":"Nde wuro nje.","Not here.":"Nde njaa.","Stay where I can see you.":"Duu dooba mi teeli wo.","I will see to it.":"Mi bula ndoo le.","Go on, then.":"Taaru, pues.","Thank you.":"Mbari.","Thank you kindly.":"Mbari dé.","Thank you, truly.":"Mbari. Seebi.","You are too kind.":"Wo teeni dé.","Bless you.":"Ndaa ndaawe wo.","Good.":"Teeni.","Are you hurt?":"Wo baabe lera baa?","Does it hurt?":"Lera duu baa?","Careful with that.":"Teeli njo.","Put it away.":"Lumbu le.","Watch where you are going!":"Teeli nyende ka wo!","Slow down!":"Dime!","You startled me.":"Wo taa fuuda mi booti.","Can we play later?":"Ndamu soodi koobe baa?","We will talk at home.":"Ndamu bula wule duu ndumo.","Stay a moment with me.":"Sooyo boo mi.","Do not be late.":"Nde nyiise.","Then forget we spoke.":"Pues, nyuuma laako.","We will remember who fed us.":"Ndamu bula fooro ndayi taa toobi nyiri."},"talo":{"God keep you.":"Bálòsi bè kpékpo wà.","Good morning.":"Àkpù nànsé.","Morning.":"Àkpù.","Evening.":"Agbìbí.","Good day to you.":"Àló nànsé lò wà.","Hello.":"Àlóbe?","Welcome.":"Dé pè àlóbe.","You are welcome.":"Wà dé pè àlóbe.","You are welcome at my fire.":"Wà nànsé nù fúla ń.","Peace on your hearth.":"Àlóbe fàkó fúla wà.","Go with God.":"Lò pè Bálòsi.","Good to see a new face.":"Ń fénù gbàgi kpàtú. Nànsé.","Who is there?":"Àbé fàsi nòdó?","Who is it?":"Àbé fàsi?","Ah.":"Àà.","Oh.":"Òò.","You.":"Wà.","The heat.":"Ugù gbágbá.","You would think it was July.":"Nà fàsi táfògbu.","A good day, if the wind holds.":"Àló nànsé, kpàlé gbègbìlé dúsì.","A fair day for a walk, if you have the time.":"Àló nànsé lò dómo.","Fair weather today, is it not?":"Àló nà nànsé, kpò ké?","My knees told me the weather before the sky did.":"Òkpó ń dè kàlá kpàsà àlìtá.","It rains sideways here.":"Kòdú dé pè gbègbìlé nàdó.","I like the rain!":"Ń wòlá kòdú!","This wind never stops.":"Gbègbìlé nà kpò sá kpé gákú.","Stay off the hill.":"Kpò lò dubò.","Get indoors, the sky is angry tonight.":"Dé lòkpe! Àlìtá kìkpú tifí nà.","Late to be out.":"Úkpò gbágbá.","It is nearly dark!":"Tifí lá dé!","Mind the dark.":"Fénù agé.","Before dark.":"Kpàsà tifí.","The night is long.":"Tifí góbú.","Voices carry at night.":"Ìkpù tòkólò gbòtó nù tifí.","The day was long enough.":"Àló dè góbú. Fìfú.","The sea is pretty in this light.":"Osàme ímò nù lúmà nà.","The fish come in close at dusk.":"Kpàfè dé dèdé nù agbìbí.","Keep near the fires.":"Dúsì dèdé fúla.","Bank the fire before you sleep.":"Kpékpo fúla kpàsà wà sùkpò.","Supper soon.":"Sùgbe bè dé tòlé.","Have you eaten?":"Wà dè kpàmí?","Is there bread at the hearth yet?":"Gbódè fàsi nù fúla si ké?","The well is low.":"Ìmi títà.","Do not waste it.":"Kpò ígbù yè.","Busy.":"Ń lá sùlé.","Another day of this.":"Àló kpàsí.","I am going home.":"Ń lá lò lòkpe.","I was just going.":"Ń dè lá lò.","I am not in a hurry.":"Ń kpèkpé.","Take your time.":"Kpò bogù.","Walk slowly.":"Dómo kpèkpé.","Walk softly.":"Dómo dùfé.","Mind the path.":"Fénù lo.","Quiet.":"Dùfé.","Quiet here.":"Nàdó dùfé.","Sit.":"Tókí.","Sit a moment if you like.":"Tókí nàdó, kpàlé wà ùlo.","Stop a moment, if you like.":"Gákú, kpàlé wà ùlo.","No need to stand on the threshold.":"Kpò wègbá nù úkpe. Dé.","The day will wait.":"Àló bè gákú.","Still finding your feet?":"Wà lá áká ódi wà?","You will see more.":"Wà bè fénù kéle.","I heard something by the trees.":"Ń dè gbòlà sóbó dèdé lúto.","Probably nothing.":"Sóbó kpò, ń gbùkpi.","Something on your mind?":"Sóbó fàsi nù gbùkpi wà?","Have you heard?":"Wà dè gbòlà?","Ask me later.":"Sásè ń lèsé.","Ask me again tomorrow.":"Sásè ń kpàsí àlóbè.","If you need anything, ask.":"Kpàlé wà ùlo sóbó, sásè.","What can I do for you?":"Ń kàdó bé lò wà?","Can I help you?":"Ń dènà wà?","Anything to trade?":"Sóbó lò ísú?","Coin first.":"Kpe kpàsà.","Fresh this morning.":"Kpàtú àkpù nà.","Take this.":"Tòkó nà.","Nothing today, thank you kindly.":"Sóbó kpò àló nà. Kpéyo gbágbá.","Not today.":"Kpò àló nà.","Not here.":"Kpò nàdó.","Stay where I can see you.":"Dúsì nòdó ń fénù wà.","I will see to it.":"Ń bè kpékpo yè.","Go on, then.":"Lò, kàfá.","Thank you.":"Kpéyo.","Thank you kindly.":"Kpéyo gbágbá.","Thank you, truly.":"Kpéyo. Àfèsò.","You are too kind.":"Wà nànsé gbágbá.","Bless you.":"Bálòsi téwá wà.","Good.":"Nànsé.","Are you hurt?":"Wà kètí gbòfá?","Does it hurt?":"Gbòfá fàsi?","Careful with that.":"Fénù nò.","Put it away.":"Àgó yè.","Watch where you are going!":"Fénù lo wà!","Slow down!":"Kpèkpé!","You startled me.":"Wà dè kàdó ń kpìlè.","Can we play later?":"Ńwe megbà lèsé?","We will talk at home.":"Ńwe bè kàlá nù lòkpe.","Stay a moment with me.":"Gákú pè ń.","Do not be late.":"Kpò úkpò.","Then forget we spoke.":"Kàfá, lùmé wèlé.","We will remember who fed us.":"Ńwe bè dòmí àbé dè wèná sùgbe."},"hiromb":{"God keep you.":"Afëp asësar ham.","Good morning.":"Dirikrom dilap.","Morning.":"Dirikrom.","Evening.":"Didabo.","Good day to you.":"Dirol dilap ri ham.","Hello.":"Malon do?","Welcome.":"Rak kin malon.","You are welcome.":"Ham rak kin malon.","You are welcome at my fire.":"Ham lap ten kawer ni.","Peace on your hearth.":"Malon por kawer ham.","Go with God.":"Bun kin afëp.","Good to see a new face.":"Ni bën hosas homiyi. Lap.","Who is there?":"Ahë bam funo do?","Who is it?":"Ahë bam do?","Ah.":"Ha.","Oh.":"Oh.","You.":"Ham.","The heat.":"Dibës.","You would think it was July.":"Dinu dirakën.","A good day, if the wind holds.":"Dirol dilapok, mak dilanë ditëm.","A fair day for a walk, if you have the time.":"Dirol dilapën, pëm.","Fair weather today, is it not?":"Dirol dini dilap do?","My knees told me the weather before the sky did.":"Hofë ni horanet lëm fupël.","It rains sideways here.":"Mamet marakën funi.","I like the rain!":"Ni mur mamet!","This wind never stops.":"Dilanë dini sem dirol disel.","Stay off the hill.":"Sem bun fuyë.","Get indoors, the sky is angry tonight.":"Rak kalëm! Fupël fuwërok dimepnu dini.","Late to be out.":"Didukan.","It is nearly dark!":"Dimepnu dirakën!","Mind the dark.":"Bën dimepnu.","Before dark.":"Lëm dimepnu.","The night is long.":"Dimepnu dihemum.","Voices carry at night.":"Howu howesum wëy ten dimepnu.","The day was long enough.":"Dirol dihemet. Pedom.","The sea is pretty in this light.":"Mabal mayotën ten dilot dini.","The fish come in close at dusk.":"Ika irakum kow ten didabo.","Keep near the fires.":"Tëm kow kawer.","Bank the fire before you sleep.":"Sës kawer lëm ham nom.","Supper soon.":"Mapel marakar tëna.","Have you eaten?":"Ham pelet do?","Is there bread at the hearth yet?":"Katë kabam ten kawer do?","The well is low.":"Malo makitën.","Do not waste it.":"Sem luk ay.","Busy.":"Ni disëk.","Another day of this.":"Dirol tak.","I am going home.":"Ni bun kalëm.","I was just going.":"Ni bun tëna.","I am not in a hurry.":"Ni sasë.","Take your time.":"Sem neng.","Walk slowly.":"Pëm sasë.","Walk softly.":"Pëm hus.","Mind the path.":"Bën fuyektu.","Quiet.":"Hus.","Quiet here.":"Funi fuhusën.","Sit.":"Fëk.","Sit a moment if you like.":"Fëk funi, mak ham lak.","Stop a moment, if you like.":"Sel, mak ham lak.","No need to stand on the threshold.":"Sem bal ten kakos. Rak.","The day will wait.":"Dirol diselar.","Still finding your feet?":"Ham dër hofo ham do?","You will see more.":"Ham bënar diwol.","I heard something by the trees.":"Ni loket kanop kow ekos.","Probably nothing.":"Kanop sem bamok.","Something on your mind?":"Kanop kabam ten didek ham do?","Have you heard?":"Ham loket do?","Ask me later.":"Wang ni ëno.","Ask me again tomorrow.":"Wang ni tak dirolar.","If you need anything, ask.":"Mak ham lak kanop, wang.","What can I do for you?":"Ni pon kahë ri ham do?","Can I help you?":"Ni kok ham do?","Anything to trade?":"Kanop ri kak do?","Coin first.":"Ingap lëm.","Fresh this morning.":"Kamiyi dirikrom dini.","Take this.":"Hes kani.","Nothing today, thank you kindly.":"Kanop sem dirol dini. Ihelem dëm.","Not today.":"Sem dirol dini.","Not here.":"Sem funi.","Stay where I can see you.":"Tëm funo ni bën ham.","I will see to it.":"Ni sësar ay.","Go on, then.":"Bun, pues.","Thank you.":"Ihelem.","Thank you kindly.":"Ihelem dëm.","Thank you, truly.":"Ihelem. Difël.","You are too kind.":"Ham lap dëm.","Bless you.":"Afëp awup ham.","Good.":"Lap.","Are you hurt?":"Ham som diroro do?","Does it hurt?":"Diroro dibam do?","Careful with that.":"Bën kano.","Put it away.":"Ngëp ay.","Watch where you are going!":"Bën fuyektu ham!","Slow down!":"Sasë!","You startled me.":"Ham ponet ni wën.","Can we play later?":"Nikun mëwa ëno do?","We will talk at home.":"Nikun ranar ten kalëm.","Stay a moment with me.":"Sel kin ni.","Do not be late.":"Sem didukan.","Then forget we spoke.":"Pues, nos dikël.","We will remember who fed us.":"Nikun dunar ahë nelet mapel."},"bigbaka":{"God keep you.":"Ndaa mà kpekpo wa.","Good morning.":"Ngaataa teeni.","Morning.":"Ngaataa.","Evening.":"Faalotaa.","Good day to you.":"Wuro teeni pa wa.","Hello.":"Ndoli?","Welcome.":"Rak ku ndoli.","You are welcome.":"Wa rak ku ndoli.","You are welcome at my fire.":"Wa teeni pe fula ka mi.","Peace on your hearth.":"Ndoli pe fula ka wa.","Go with God.":"Bun ku Ndaa.","Good to see a new face.":"Mi teeli ndeela kpatu. Teeni.","Who is there?":"Ahe fasi njoo do?","Who is it?":"Ahe do?","Ah.":"Aa.","Oh.":"Oo.","You.":"Wa.","The heat.":"Faayike, pues.","You would think it was July.":"Faamo ja rak, pues.","A good day, if the wind holds.":"Wuro teeni, si wuusu kar.","A fair day for a walk, if you have the time.":"Wuro teeni pa pem, pues.","Fair weather today, is it not?":"Oy teeni, tum do?","My knees told me the weather before the sky did.":"Ngaami ka mi ja kala ante ndaa.","It rains sideways here.":"Mamet rak ku wuusu njaa.","I like the rain!":"Mi nyaame mamet!","This wind never stops.":"Wuusu nje nunka sel.","Stay off the hill.":"Tum bun bindo.","Get indoors, the sky is angry tonight.":"Rak ndumo! Ndaa faayiye ngaa nje.","Late to be out.":"Tadi, pues.","It is nearly dark!":"Ngaa ta rak!","Mind the dark.":"Teeli ngaa.","Before dark.":"Ante ngaa.","The night is long.":"Ngaa toolo.","Voices carry at night.":"Woyiya wes wey pe ngaa.","The day was long enough.":"Wuro ja toolo. Basta.","The sea is pretty in this light.":"Mabal mbelo pe faalo nje.","The fish come in close at dusk.":"Ika rak kow pe faalotaa.","Keep near the fires.":"Kar kow fula.","Bank the fire before you sleep.":"Kpekpo fula ante wa nom.","Supper soon.":"Mapel mà rak ora.","Have you eaten?":"Wa ja pel do?","Is there bread at the hearth yet?":"Pan fasi pe fula, ya do?","The well is low.":"Malo tita, pues.","Do not waste it.":"Tum ngeesi ay.","Busy.":"Mi ta trabu.","Another day of this.":"Wuro otrabe.","I am going home.":"Mi ta bun ndumo.","I was just going.":"Mi ja ta bun nomás.","I am not in a hurry.":"Mi sase, pues.","Take your time.":"Tum neng, pues.","Walk slowly.":"Pem sase.","Walk softly.":"Pem ndoliya.","Mind the path.":"Teeli nyende.","Quiet.":"Ndoliya.","Quiet here.":"Njaa ndoliya.","Sit.":"Fek.","Sit a moment if you like.":"Fek njaa, si wa lak.","Stop a moment, if you like.":"Sel, si wa lak.","No need to stand on the threshold.":"Tum bal pe pueta. Rak.","The day will wait.":"Wuro mà sel.","Still finding your feet?":"Wa ta der toonde ka wa do?","You will see more.":"Wa mà teeli kele.","I heard something by the trees.":"Mi ja nooko kanop kow ekos.","Probably nothing.":"Kanop tum, ok.","Something on your mind?":"Kanop fasi pe gbukpi ka wa do?","Have you heard?":"Wa ja nooko do?","Ask me later.":"Sase mi depue.","Ask me again tomorrow.":"Sase mi otrabe manyana.","If you need anything, ask.":"Si wa lak kanop, sase.","What can I do for you?":"Mi fuuda ke pa wa do?","Can I help you?":"Mi loongi wa do?","Anything to trade?":"Kanop pa isu do?","Coin first.":"Kpekpe ante.","Fresh this morning.":"Kpatu ngaataa nje.","Take this.":"Mbuta nje.","Nothing today, thank you kindly.":"Kanop tum oy. Mbari muchu.","Not today.":"Tum oy.","Not here.":"Tum njaa.","Stay where I can see you.":"Kar njaa mi teeli wa.","I will see to it.":"Mi mà kpekpo ay.","Go on, then.":"Bun, entonces.","Thank you.":"Mbari.","Thank you kindly.":"Mbari muchu.","Thank you, truly.":"Ihelembari.","You are too kind.":"Wa teeni muchu.","Bless you.":"Ndaa ndaawe wa.","Good.":"Teeni.","Are you hurt?":"Wa keti lera do?","Does it hurt?":"Lera fasi do?","Careful with that.":"Teeli njo.","Put it away.":"Ngep ay.","Watch where you are going!":"Teeli nyende ka wa!","Slow down!":"Sase!","You startled me.":"Wa ja fuuda mi booti.","Can we play later?":"Bu sodi depue do?","We will talk at home.":"Bu mà kala pe ndumo.","Stay a moment with me.":"Sel ku mi.","Do not be late.":"Tum tadi.","Then forget we spoke.":"Entonces, nos wele.","We will remember who fed us.":"Bu mà domi ahe ja toobi mapel."},"nasi":{"God keep you.":"Osame on vasta si.","Good morning.":"Akolos kehi, pues.","Morning.":"Akolos.","Evening.":"Lirel.","Good day to you.":"Kaavi kehi si ki.","Hello.":"Ndoli?","Welcome.":"Keilasa si, pues.","You are welcome.":"Keila sa si, pues.","You are welcome at my fire.":"Si kehi suun ne sa.","Peace on your hearth.":"Ndoli keila si sa.","Go with God.":"Tole Osame ra.","Good to see a new face.":"Ne theke sisun reihau, tha. Kehi.","Who is there?":"Hai aa kosa do?","Who is it?":"Hai aa do?","Ah.":"Aa.","Oh.":"O.","You.":"Si.","The heat.":"Keivu, pues.","You would think it was July.":"Lerata aiko il, ka.","A good day, if the wind holds.":"Kaavi kehi, si suthumin temi, ka.","A fair day for a walk, if you have the time.":"Kaavi kehi, tha. Eval nomás.","Fair weather today, is it not?":"Tekaavi kehi, ma do?","My knees told me the weather before the sky did.":"Aho ne lenu il ethonluu hulil, ok.","It rains sideways here.":"Lisu aiko tesa, tha.","I like the rain!":"Ne kaimo lisu!","This wind never stops.":"Suthumin te tavu ma, tha.","Stay off the hill.":"Miholo ki tole ma.","Get indoors, the sky is angry tonight.":"Aiko tamo ki! Hulil thihal humei te, ka.","Late to be out.":"Sonkin, pues.","It is nearly dark!":"Humei ta aiko!","Mind the dark.":"Theke humen.","Before dark.":"Ethonluu humei.","The night is long.":"Humei tano, tha.","Voices carry at night.":"Vuha hoka tihun humei sa, ruu.","The day was long enough.":"Kaavi tano il, tha. Basta.","The sea is pretty in this light.":"Vena vasi taaren te sa, tha.","The fish come in close at dusk.":"Maise aiko thethel lirel sa, ruu.","Keep near the fires.":"Temi thethel suun.","Bank the fire before you sleep.":"Vasta suun ethonluu huva.","Supper soon.":"Anai aiko on teku.","Have you eaten?":"Si molo il do?","Is there bread at the hearth yet?":"Mavi aa keila sa, ya do?","The well is low.":"Ela thinlis, tha.","Do not waste it.":"Ulme ma.","Busy.":"Ne ta trabu.","Another day of this.":"Kaavi kauthes, pues.","I am going home.":"Ne ta tole tamo ki.","I was just going.":"Ne ta tole nomás.","I am not in a hurry.":"Ne hoinul, pues.","Take your time.":"Ranol ma.","Walk slowly.":"Eval hoinul.","Walk softly.":"Eval heimes.","Mind the path.":"Theke tolmi.","Quiet.":"Heimes.","Quiet here.":"Tesa heimes, tha.","Sit.":"Tithul.","Sit a moment if you like.":"Tithul tesa, si si thasva.","Stop a moment, if you like.":"Tavu, si si thasva.","No need to stand on the threshold.":"Thota veesa sa ma. Aiko.","The day will wait.":"Kaavi tavu on.","Still finding your feet?":"Si ta therin lumi si do?","You will see more.":"Si theke on olsu.","I heard something by the trees.":"Ne silo il molu kosu sa.","Probably nothing.":"Molu ma, ka.","Something on your mind?":"Molu aa nelo si sa do?","Have you heard?":"Si silo il do?","Ask me later.":"Kula ne sailautho.","Ask me again tomorrow.":"Kula ne kauthes manyana.","If you need anything, ask.":"Si si thasva molu, kula.","What can I do for you?":"Ne noku hen si ki do?","Can I help you?":"Ne remus si do?","Anything to trade?":"Molu pa isu do?","Coin first.":"Kpekpe ethonluu.","Fresh this morning.":"Reihau akolos te sa.","Take this.":"Kuthe te.","Nothing today, thank you kindly.":"Molu ma tekaavi. Mbari, pues.","Not today.":"Tekaavi ma.","Not here.":"Tesa ma.","Stay where I can see you.":"Temi tesa, ne theke si.","I will see to it.":"Ne vasta on.","Go on, then.":"Tole, entonces.","Thank you.":"Mbari.","Thank you kindly.":"Ethu muchu.","Thank you, truly.":"Ethu, tha.","You are too kind.":"Si kehi muchu, tha.","Bless you.":"Osame ndaawe si.","Good.":"Kehi.","Are you hurt?":"Si thoike lera do?","Does it hurt?":"Lera aa do?","Careful with that.":"Theke ko.","Put it away.":"Hene ko.","Watch where you are going!":"Theke tolmi si!","Slow down!":"Hoinul!","You startled me.":"Si noku il ne tohu.","Can we play later?":"Nasi rarel sailautho do?","We will talk at home.":"Nasi lenu on tamo sa.","Stay a moment with me.":"Tavu ne ra.","Do not be late.":"Sonkin ma.","Then forget we spoke.":"Entonces, ulme vaana.","We will remember who fed us.":"Nasi orili on hai molnoma il nasi."}};
  const TOPNEW13 = {"keilan":[["ethu","thanks"],["hoinul","slow"],["sonkin","late"],["aslu","to play"],["reihau","new"],["liisai","pain"]],"saro":[["dime","slow"],["nyiise","late"],["suule","new"],["lera","pain"],["duunu","thing"]],"talo":[["kpèkpé","slow"],["úkpò","late"],["gbòfá","pain"],["sóbó","thing"]],"hiromb":[["-sasë","slow (takes the class prefix)"],["-dukan","late (takes the class prefix)"],["-miyi","new (takes the class prefix)"],["diroro","pain (di- class)"]],"bigbaka":[["sase","slow (from Hiromb)"],["tadi","late (from Castilian tarde)"],["kpatu","new (from Tálo kpàtú)"],["lera","pain (from Saro)"]],"vaananasi":[["ethu","thanks (from Keilan)"],["hoinul","slow (from Keilan)"],["sonkin","late (from Keilan)"],["reihau","new (from Keilan)"],["lera","pain (from Bigbaka)"]]};
  H.missingT = {};
  function topLine(t, text) { const D = TOP13[t]; if (!D) return null; let hit = 0, filled = false; const out = [];
    for (const p of String(text).match(SENT) || [String(text)]) { const k = p.trim(); if (!k) continue; if (D[k]) { out.push(D[k]); hit++; filled = false; continue; } if (/^[.…\s]+$/.test(k)) { out.push(k); continue; }
      if (Object.keys(H.missingT).length < 400 || H.missingT[k]) H.missingT[k] = (H.missingT[k] || 0) + 1; if (!filled) { const L = poolOf(t); if (L && L.length) out.push(L[hashOf(k) % L.length][0]); filled = true; } }
    return hit ? out.join(' ') : null; }
  function inTongue(t, text) { /* the native words for an English line */
    if (t === 'castilian') return toSpanish(text).es;
    { const r = topLine(t, text); if (r) return r; }
    const L = poolOf(t); if (!L || !L.length) return toSpanish(text).es;
    return L[hashOf(text) % L.length][0];
  }
  function everyday(e, text) {
    if (!plainLine(text) || shared(e)) return null;
    const t = mixedTongue(e), own = t.indexOf('switch:') === 0 ? t.slice(7) : t, k = know(own);
    const native = inTongue(own, text); H.everyday = (H.everyday || 0) + 1; (H.recent ||= []).push(text); if (H.recent.length > 12) H.recent.shift(); H.pend = { t: own, at: performance.now() };
    return k >= .25 ? native + ' (' + glimpse(text, k) + ')' : native;
  }
  /* their words in a talk (Y) follow the same rule; your own choices stay in English, because you know what you mean to say */
  function sceneTongue() {
    try {
      const q = CINE69.scene, e = (typeof CONV78 === 'object' && CONV78.e) || (q && q.actor), ln = document.querySelector('#scene69 .sceneLine69'); if (!e || !ln || !e.v) return;
      const raw = ln.textContent || ''; if (!raw.trim() || ln.dataset.t13 === raw) return;
      const m = /^([“"]?)([\s\S]*?)([”"]?)(\s*\(.*\))?$/.exec(raw.trim()); const body = m ? m[2] : raw;
      const said = everyday(e, body); if (!said) return; const t = H.pend && H.pend.t;
      ln.textContent = (m && m[1] ? '“' : '') + said + (m && m[3] ? '”' : ''); ln.dataset.t13 = ln.textContent; if (t) hear(e, t);
    } catch (x) { err('scene', x); }
  }
  if (typeof renderConv78 === 'function') { const old = renderConv78; renderConv78 = function () { const r = old.apply(this, arguments); sceneTongue(); return r; }; }
  if (typeof playStoryScene69 === 'function') { const old = playStoryScene69; playStoryScene69 = function () { const r = old.apply(this, arguments); sceneTongue(); return r; }; }
  /* the mainland peoples' talk: lines written "tongue (English)" now follow what you know */
  const ENGLISHY = /\b(the|is|has|have|them|they|you|your|my|and|of|to|it|at|here|home|we|not|who|when|that|this|there|their|a)\b/gi;
  function splitLine(s) {
    const song = s.slice(0, 2) === '♪ ', b = song ? s.slice(2) : s, i = b.indexOf(' (');
    if (i <= 0 || b[b.length - 1] !== ')') return null;
    const raw = b.slice(0, i), en = b.slice(i + 2, -1);
    if ((raw.match(ENGLISHY) || []).length >= 2) return null; /* already English with a note, leave it */
    return { song, raw, en };
  }
  if (typeof tg3MainlandBark === 'function') { const old = tg3MainlandBark; tg3MainlandBark = function (e) {
      const r = old.apply(this, arguments);
      try { if (r && typeof r.line === 'string') { const q = splitLine(r.line); if (q) { const t = mixedTongue(e); r.line = (q.song ? '♪ ' : '') + fmtMixed(t, [q.raw, q.en]); } } } catch (x) { err('bark', x); }
      return r; }; }
  /* Creative greetings were always written "tongue (English)": found while testing, a Keilan woman greeted a Castilian founder in full English */
  try { if (typeof CMP_HELLO === 'object') CMP_HELLO.english = ['Gud gif þik gud dai.', 'God give you good day.']; } catch (_) {}
  if (typeof cmpHello === 'function') { const old = cmpHello; cmpHello = function (e) {
      const r = old.apply(this, arguments);
      try { if (typeof r === 'string') { const q = splitLine(r); if (q) return fmtMixed(mixedTongue(e), [q.raw, q.en]); } } catch (x) { err('hello', x); }
      return r; }; }
  /* people who switch between Keilan and a mainland tongue: you need both */
  function mixedTongue(e) { try { const p = e.v.p118, t2 = p && p.tongue2; if (t2 && typeof TONGUES118 === 'object' && TONGUES118[t2] && TONGUES118[t2].switch) return 'switch:' + (CUL2T[p.people] || 'saro'); } catch (_) {} return tongueOf(e); }
  function fmtMixed(t, p) {
    if (t.indexOf('switch:') !== 0) return fmt(t, p);
    const m = t.slice(7), a = know(m), b = know('keilan'), k = a >= 1 && b >= 1 ? 1 : Math.max(a, b) * .85;
    H.pend = { t: a <= b ? m : 'keilan', at: performance.now() };
    if (k >= 1) { H.shown.en++; return p[1]; } if (k >= .25) { H.shown.half++; return p[0] + ' (' + glimpse(p[1], k) + ')'; } H.shown.raw++; return p[0];
  }
  /* the book: Ænglisk, the pleas of each tongue, and what you understand */
  const esc = s => htmlText67(String(s));
  const rows = L => L.map(([a, b]) => '<i>' + esc(a) + '</i> · ' + esc(b)).join('<br>');
  const PAGE_CUL = { Keilan: 'keilan', Saro: 'ndasaro', 'Tálo': 'talowe', Hiromb: 'hirombe', Bigbaka: 'bigbaka', 'Vaana Nasi': 'nasi' };
  const C2T13 = { keilan: 'keilan', ndasaro: 'saro', talowe: 'talo', hirombe: 'hiromb', bigbaka: 'bigbaka', nasi: 'nasi' };
  function pleaRows(c) { const S = PLEAS[c]; if (!S) return ''; const D = TOP13[C2T13[c]]; return '<p class="small"><b>Pleas</b><br>' + rows(Object.values(S).map(L => L[0])) + '</p>' + (D ? '<p class="small"><b>Everyday speech</b> (the lines you hear most)<br>' + rows(Object.entries(D).slice(0, 30).map(([en, nat]) => [nat, en])) + '</p>' : ''); }
  function anglPage() {
    return '<p class="small">' + esc(ANGL.intro) + '</p><p class="small"><b>How English became Ænglisk</b><br>' + ANGL.rules.map(([a, b]) => '<b>' + esc(a) + '</b> ' + esc(b)).join('<br>') + '</p>' +
      '<p class="small"><b>Words</b><br>' + ANGL.words.map(([a, b]) => '<b>' + esc(a) + '</b> ' + esc(b)).join(' · ') + '</p>' +
      '<p class="small"><b>Everyday</b><br>' + rows(SETTLER.english) + '</p>' + pleaRows('english');
  }
  function knownList() {
    const all = ['castilian', 'keilan', 'english', 'french', 'saro', 'talo', 'hiromb', 'bigbaka', 'nasi', 'abla', 'tolvaana', 'meisvaana'];
    const yes = all.filter(t => know(t) >= 1), some = all.filter(t => { const k = know(t); return k >= .25 && k < 1; });
    return '<p class="small">You understand: ' + esc(yes.map(label).join(', ') || 'no tongue but your own') + '.' + (some.length ? ' You catch some ' + esc(some.map(label).join(', ')) + '.' : '') + ' You learn a tongue by hearing it spoken near you.</p>';
  }
  { const old = cmxRender; cmxRender = function (title, build, back) {
      const b0 = build;
      try {
        if (title === 'The tongues') build = function () { return knownList() + b0.apply(this, arguments) + '<div class="row">' + cx('Ænglisk (the English settlers)', () => cmxRender('Ænglisk', anglPage, back)) + '</div>'; };
        else if (PAGE_CUL[title]) build = function () { return b0.apply(this, arguments) + pleaRows(PAGE_CUL[title]); };
        else if (title === 'Goals & switches') build = function () { const s = cmxSw(); return b0.apply(this, arguments) + '<h3>Tongues</h3><div class="row"><span class="lab">Hearing</span>' + cx(s.hearAll ? 'On: you understand every tongue' : 'Off: you understand only the tongues you know', () => { s.hearAll = !s.hearAll; cmxGoalsPanel(); }, !!s.hearAll) + '</div>' + knownList(); };
      } catch (x) { err('panel', x); }
      return old.call(this, title, build, back); }; }
  { const old = panel70; let lastTongues = null; panel70 = function (title, body, buttons) {
      try {
        if (title === 'The tongues' && Array.isArray(buttons)) { lastTongues = [title, body, buttons]; body = knownList() + body; buttons = buttons.slice(); buttons.splice(Math.max(0, buttons.length - 1), 0, ['h13en', 'Ænglisk (the English settlers)', () => panel70('Ænglisk', anglPage(), [['h13b', 'Back', () => lastTongues && panel70.apply(null, lastTongues)]])]); }
        else if (PAGE_CUL[title]) body = body + pleaRows(PAGE_CUL[title]);
      } catch (x) { err('panel70', x); }
      return old.call(this, title, body, buttons); }; }
  /* the new Keilan words are learnable like the rest (marked v11, so they do not change how Keilan skill is measured) */
  try { for (const [w, g] of TOPNEW13.keilan || []) if (!LEX72.has(w)) { const x = { w, gloss: g, short: g, pos: 'word', tier: 3, v11: 1, top13: 1 }; KEILAN72.lexicon.push(x); LEX72.set(w, x); } } catch (x) { err('words', x); }
  try { for (const [w, g] of NEWW.keilan || []) if (!LEX72.has(w)) { const x = { w, gloss: g, short: g, pos: 'word', tier: 3, v11: 1, plea13: 1 }; KEILAN72.lexicon.push(x); LEX72.set(w, x); } } catch (x) { err('words', x); }
  /* save */
  HH.on('extSave:filter', function (o) { try { o.heard13 = { ear: H.ear, told: H.told }; } catch (x) { err('save', x); } return o; }, { id: 'heard13:save', owner: 'claudeA', order: 46 });
  HH.on('extLoad:after', function (o) { try { const s = o && o.heard13; H.ear = (s && s.ear) || {}; H.told = (s && s.told) || {}; } catch (x) { err('load', x); } }, { id: 'heard13:load', owner: 'claudeA', order: 46 });
  HH.heard13 = { state: H, TOP13, topLine, toSpanish, know, own, render, fmt, gloss, line: p => fmt(lineTongue(p), p), glimpse, hear, tongueOf, cultureOf, PLEAS, SETTLER, ANGL, label };
})();
/* ===================== [TONGUES HEARD v1.3] END ===================== */
/* ===================== [HOUSEHOLD v1.3] (owner claudeA) =====================
   Jessie: "It should feel like a colonial take of GTA 6 and the Sims 4, a life simulator." Creative now plays as a household:
   - Press both sticks (L3 + R3) to step into the next person in your family. They keep their own needs; the one you leave
     carries on with their life.
   - Creator's hub → Your household: everyone in your family, their needs, mood and life goal, and the family tree, which you can
     walk generation by generation and step into anyone on it. Tongues and faith show how the family changes down the line.
   - The needs rings (energy, hygiene, social, fun) and hunger and thirst now run in Creative, gently, and never hurt you.
     Family members have the same needs; ignore them and their mood sinks, and moody people act on it (unrest, the high ground).
   Goals & switches → Daily needs turns it off. Debug: window.HOUSE13. */
(function () {
  'use strict';
  const HS = { v: 1, err: [], switches: 0, chords: 0, goalsDone: 0, pre: null, chord: false };
  window.HOUSE13 = HS;
  const err = (w, x) => { HS.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (HS.err.length > 30) HS.err.shift(); };
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const sw = () => { try { return cmxSw(); } catch (_) { return {}; } };
  const needsOn = () => creative() && sw().needs13 !== false;
  const esc = s => htmlText67(String(s));
  const num = x => Number(x) || 0;
  const uidOf = e => { try { return num(dnaOf(e).uid); } catch (_) { return 0; } };
  const myUid = () => { try { return num(playerDNA().uid); } catch (_) { return 0; } };
  const myV = () => { try { return (CMX.bodies && FAM.me && CMX.bodies[FAM.me]) || null; } catch (_) { return null; } };
  const living = () => villagers().filter(e => !e.dead && e.v && e._dyT === undefined);
  const parentIds = v => new Set([...((v && v.parents66) || []), ...((v && v.dna && v.dna.parents66) || [])].map(p => num(p && p.id)).filter(Boolean));
  const myParents = () => { const v = myV(); return { parents66: [...((v && v.parents66) || []), ...((playerDNA().parents66) || [])], partner66: v && v.partner66, dna: null }; };
  const first = n => String(n || '').split(' ')[0];
  /* ---------------- who is family ---------------- */
  const REL = { partner: 'partner', child: ['son', 'daughter'], parent: ['father', 'mother'], sibling: ['brother', 'sister'], grandchild: ['grandson', 'granddaughter'], grandparent: ['grandfather', 'grandmother'] };
  const relWord = (k, e) => { const r = REL[k]; return Array.isArray(r) ? r[sexOf(e) === 'f' ? 1 : 0] : r; };
  function family() {
    const me = myUid(), mv = myParents(), V = living(), out = [], seen = new Set();
    const add = (e, k) => { if (!e || seen.has(e)) return; seen.add(e); out.push({ e, k, rel: relWord(k, e) }); };
    const mine = parentIds(mv);
    for (const e of V) if (num(mv.partner66) === uidOf(e) || num(e.v.partner66) === me || (FAM.partner && e.v.name === FAM.partner)) add(e, 'partner');
    const kids = []; for (const e of V) if (parentIds(e.v).has(me)) { add(e, 'child'); kids.push(uidOf(e)); }
    const pars = []; for (const e of V) if (mine.has(uidOf(e))) { add(e, 'parent'); pars.push(e); }
    for (const e of V) if (mine.size && [...parentIds(e.v)].some(id => mine.has(id))) add(e, 'sibling');
    for (const e of V) if ([...parentIds(e.v)].some(id => kids.includes(id))) add(e, 'grandchild');
    for (const p of pars) { const gp = parentIds(p.v); for (const e of V) if (gp.has(uidOf(e))) add(e, 'grandparent'); }
    return out;
  }
  /* the household is the whole family web, three steps out (so your mother-in-law is still family after you step into your
     wife), in a fixed order, eldest first, so pressing again walks round all of it */
  function clan() {
    const V = living(), byUid = new Map(V.map(e => [uidOf(e), e])), me = myUid(), mv = myParents();
    const links = (u, v) => { const out = [num(v && v.partner66), ...parentIds(v)]; for (const e of V) if (num(e.v.partner66) === u || parentIds(e.v).has(u)) out.push(uidOf(e)); if (FAM.partner && u === me) { const p = V.find(e => e.v.name === FAM.partner); if (p) out.push(uidOf(p)); } return out.filter(Boolean); };
    const seen = new Set([me]); let front = [me];
    for (let d = 0; d < 3 && seen.size < 17; d++) { const nx = []; for (const u of front) for (const w of links(u, u === me ? mv : byUid.get(u) && byUid.get(u).v)) if (!seen.has(w) && byUid.has(w)) { seen.add(w); nx.push(w); } front = nx; }
    seen.delete(me); return [...seen].map(u => byUid.get(u));
  }
  function roster() {
    const direct = new Map(family().map(o => [o.e, o]));
    const R = clan().map(e => direct.get(e) || { e, k: 'kin', rel: 'family' });
    return [{ e: null, k: 'me', rel: 'you', age: num(FAM.age), uid: myUid() }, ...R.map(o => Object.assign(o, { age: num(o.e.v.age), uid: uidOf(o.e) }))].sort((a, b) => b.age - a.age || a.uid - b.uid);
  }
  function stepInto(e, rel) {
    if (!e || e.dead) return false; const from = FAM.me;
    try { if (typeof cmxHeld === 'function' && cmxHeld(e)) toast('house13', first(e.v.name) + ' is held. You step into a life that is not their own to run.', 3600); } catch (_) {}
    cmxPossess(e); HS.switches++;
    toast('house13', 'You are ' + e.v.name + ' now' + (rel ? ', ' + rel + ' of ' + first(from) : '') + '. ' + first(from) + ' carries on.', 3800);
    return true;
  }
  function switchNext() {
    if (!creative()) return false;
    const R = roster(); if (R.length < 2) { toast('house13', 'You have no family here yet. Court someone, or spawn a family from People & spawning.', 3800); return false; }
    const i = R.findIndex(o => o.k === 'me'), nx = R[(i + 1) % R.length]; return stepInto(nx.e, nx.rel);
  }
  /* ---------------- both sticks: step into the next person ---------------- */
  HH.on('padTick:before', function () {
    try {
      if (!creative() || !running) return; const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g || !g.buttons) return;
      const l = !!(g.buttons[10] && g.buttons[10].pressed), r = !!(g.buttons[11] && g.buttons[11].pressed);
      if (!l && !r) { HS.chord = false; HS.pre = { flying: P.flying, lock: CB.lock, spr: RDP.spr, t: performance.now() }; return; }
      if (l && r && !HS.chord) {
        HS.chord = true; HS.chords++;
        /* a stick pressed a moment early has already toggled flight or sprint or the lock: put them back */
        const q = HS.pre; if (q && performance.now() - q.t < 600) { if (P.flying !== q.flying) { P.flying = q.flying; try { updateFlyUI(); } catch (_) {} } CB.lock = q.lock; RDP.spr = q.spr; }
        if (!inMenu) switchNext();
      }
    } catch (x) { err('chord', x); }
  }, { id: 'house13:chord', owner: 'claudeA', order: 60 });
  /* while both sticks are down, the second one must not toggle anything: the press is eaten after the frame too */
  HH.on('padTick:after', function () { try { if (!HS.chord) return; const q = HS.pre; if (q && P.flying !== q.flying) { P.flying = q.flying; try { updateFlyUI(); } catch (_) {} } if (q) RDP.spr = q.spr; } catch (x) { err('chord2', x); } }, { id: 'house13:chordAfter', owner: 'claudeA', order: 60 });
  /* ---------------- needs: each life keeps its own ---------------- */
  const NEEDS = ['hunger', 'thirst', 'energy', 'social', 'fun'];
  const snapP = () => { const o = {}; for (const k of NEEDS) o[k] = Math.round(P[k] ?? 80); return o; };
  const fresh = () => ({ hunger: 75, thirst: 75, energy: 80, social: 65, fun: 60 });
  { const old = cmxPossess; cmxPossess = function (e) {
      let snap = null, from = FAM.me; try { if (e && e.type === 'villager' && needsOn()) { snap = snapP(); const ov = myV(); if (ov) ov.needs13 = snap; } } catch (x) { err('leave', x); }
      const r = old.apply(this, arguments);
      try { const left = villagers().find(o => o.v && o.v.name === from); if (left && !left.v.parents66 && left.v.dna && left.v.dna.parents66) left.v.parents66 = left.v.dna.parents66.slice(); /* the founder's parents were only on the DNA */
        if (snap) { if (left && !left.v.needs13) left.v.needs13 = snap; const nv = myV(); Object.assign(P, (nv && nv.needs13) || fresh()); } } catch (x) { err('enter', x); }
      return r; }; }
  /* the player's rings and hunger in Creative: gentle (Calm pace), never harmful */
  { const old = needsTick; needsTick = function (dt) { if (!needsOn()) { if (creative()) { const h = document.getElementById('needs'); if (h) h.classList.add('hidden'); } return old.apply(this, arguments); } const m = mode; mode = 'calm'; try { return old.apply(this, arguments); } finally { mode = m; } }; }
  { const old = updateStats; updateStats = function (dt) {
      if (!needsOn()) return old.apply(this, arguments);
      if (paused || !running) return; const k = .4 * Math.min(.1, dt || 0);
      P.hunger = Math.max(0, (P.hunger ?? 80) - (100 / 780) * k); P.thirst = Math.max(0, (P.thirst ?? 80) - (100 / 560) * k); P.hp = 100; }; }
  /* the old heir switch ("Play as" in the Needs panel) runs through the household in Creative, so bodies are kept */
  if (typeof confirmSwitch === 'function') { const old = confirmSwitch; confirmSwitch = function (e) { if (creative() && e && e.v) { closePanel(); return stepInto(e, relWord('child', e)); } return old.apply(this, arguments); }; }
  /* the family lives too: needs drain and refill with their day; time with you counts */
  let nT = 0;
  function familyTick(dt) {
    nT += dt; if (nT < 2) return; const s = nT; nT = 0; if (!needsOn()) return;
    let hr = 12; try { hr = gameHour(); } catch (_) {}
    const meal = (hr >= 7 && hr < 8) || (hr >= 12 && hr < 13) || (hr >= 19 && hr < 20);
    for (const o of family()) {
      const e = o.e, v = e.v, N = v.needs13 || (v.needs13 = fresh()); const held = typeof cmxHeld === 'function' && cmxHeld(e);
      const k = .4 * s;
      N.hunger = Math.max(0, N.hunger - (100 / 780) * k + (meal && !held ? 1.2 * s : 0) + (meal && held ? .4 * s : 0));
      N.thirst = Math.max(0, N.thirst - (100 / 560) * k + (meal ? 1.2 * s : 0));
      N.energy = v.sleeping ? Math.min(100, N.energy + .8 * s) : Math.max(0, N.energy - (100 / 1500) * k * (held ? 1.6 : 1));
      const near = Math.hypot(e.x - P.x, e.z - P.z) < 5, company = near || villagers().some(q => q !== e && !q.dead && Math.hypot(q.x - e.x, q.z - e.z) < 3.5);
      N.social = Math.max(0, Math.min(100, N.social + (near ? .9 * s : company ? .15 * s : -(100 / 900) * s))); /* alone, a full day empties it */
      N.fun = Math.max(0, Math.min(100, N.fun - (100 / 1400) * k + ((hr >= 18 && hr < 21 && company) ? .3 * s : 0)));
      for (const n of NEEDS) N[n] = Math.min(100, N[n]);
      const avg = NEEDS.reduce((a, n) => a + N[n], 0) / NEEDS.length; v.mood = Math.max(0, Math.min(100, (v.mood ?? 60) + (avg - (v.mood ?? 60)) * .01 * s));
      if (avg < 25 && !v.said13 && Math.random() < .05) { v.said13 = dayCount; try { npcSay(e, N.hunger < 20 ? 'I am hungry. Nobody thinks of that.' : N.social < 20 ? 'You walk past me like I am a post.' : 'I am worn through.', 3200); } catch (_) {} }
      if (v.said13 && v.said13 !== dayCount) v.said13 = 0;
    }
  }
  /* ---------------- life goals ---------------- */
  const GOALS = {
    free: ['Free my family', o => !family().some(f => cmxHeld(f.e)) && !(myV() && cmxHeld({ v: myV() }))],
    family: ['Raise a family', () => family().filter(f => f.k === 'child').length >= 2],
    tongue: ['Keep our tongue alive', () => { const t = heritage(); return family().some(f => f.k === 'child' && f.e.v.cmxT && f.e.v.cmxT.first === t); }],
    home: ['A house of our own', () => !!(myV() ? myV().home : null) || family().some(f => f.k === 'partner' && f.e.v.home)],
    trade: ['Master a trade', () => Object.values(SK.lv || {}).some(l => l >= 6)],
    across: ['Go home across the sea', () => false],
    grow: ['Grow up safe', () => num(FAM.age) >= 18],
  };
  function heritage() { try { const v = myV(); const r = (v && v.cmx && v.cmx.raised) || FAM.cmxRaised || 'castilian'; return CUL_TONGUE_OF(r); } catch (_) { return 'castilian'; } }
  function goalOf(v) {
    if (!v) return null; if (v.goal13) return v.goal13;
    let id = 'family'; try { const r = (v.cmx && v.cmx.raised) || 'castilian'; const held = cmxHeld({ v });
      id = (v.age ?? 30) < 16 ? 'grow' : held ? 'free' : ['ndasaro', 'talowe', 'hirombe', 'bigbaka'].includes(r) && Math.random() < .4 ? 'across' : r !== 'castilian' && Math.random() < .5 ? 'tongue' : (v.age ?? 30) > 30 ? (Math.random() < .5 ? 'home' : 'trade') : 'family'; } catch (_) {}
    return (v.goal13 = { id, done: false, day: dayCount });
  }
  function goalTick() {
    const v = myV(); if (!v) return; const G = goalOf(v), D = GOALS[G.id]; if (!D || G.done) return;
    try { if (D[1]()) { G.done = true; HS.goalsDone++; toast('house13', first(FAM.me) + ': "' + D[0] + '". Done.', 4200); try { cmxLog('family', FAM.me + ' lived to see it: ' + D[0].toLowerCase() + '.'); } catch (_) {} } } catch (x) { err('goal', x); }
  }
  /* ---------------- panels ---------------- */
  const moodWord = m => m >= 70 ? 'content' : m >= 45 ? 'getting by' : m >= 25 ? 'unhappy' : 'miserable';
  const tongueOf = v => { try { return v.cmxT ? (CMX_TONGUE[v.cmxT.first] || v.cmxT.first) : (CMX_TONGUE[CUL_TONGUE_OF(v.cmx && v.cmx.raised || 'castilian')] || 'Castilian'); } catch (_) { return ''; } };
  const faithOf = e => { try { return cmxFaithName(cmxFaithOf(e)); } catch (_) { return ''; } };
  const bars = N => N ? ['hunger', 'energy', 'social', 'fun'].map(k => '<span class="nd13' + (N[k] < 30 ? ' low' : '') + '">' + ({ hunger: 'Food', energy: 'Rest', social: 'Company', fun: 'Fun' })[k] + ' ' + Math.round(N[k]) + '</span>').join(' ') : '';
  function housePanel() {
    const R = roster();
    cmxRender('Your household', () => {
      const meV = myV(), myG = goalOf(meV || (FAM.goal13v ||= {}));
      let h = '<p class="small">Press both sticks to step into the next person. The one you leave carries on with their own life.' + (needsOn() ? '' : ' Daily needs are off (Goals & switches).') + '</p>';
      h += '<div class="row"><span class="lab"><b>' + esc(FAM.me) + '</b> (you) · ' + Math.floor(FAM.age) + ' · ' + esc(tongueOf(meV || { cmx: { raised: FAM.cmxRaised } })) + (myG ? ' · ' + (myG.done ? '✔ ' : '○ ') + esc(GOALS[myG.id][0]) : '') + '<br>' + bars(snapP()) + '</span>' + cx('Family tree', () => treePanel(null)) + '</div>';
      for (const o of R) { if (o.k === 'me') continue; const v = o.e.v, G = goalOf(v);
        h += '<div class="row"><span class="lab"><b>' + esc(v.name) + '</b> · ' + esc(o.rel) + ' · ' + Math.floor(v.age ?? 0) + ' · ' + moodWord(v.mood ?? 60) + (cmxHeld(o.e) ? ' · held' : '') + (G ? ' · ' + (G.done ? '✔ ' : '○ ') + esc(GOALS[G.id][0]) : '') + '<br>' + bars(v.needs13) + '</span>' + cx('Step in', () => { closePanel(); stepInto(o.e, o.rel); }) + cx('Tree', () => treePanel(o.e)) + '</div>'; }
      if (R.length < 2) h += '<p class="small">No family yet. Court someone and marry, or spawn a family from People & spawning (it makes parents, partners and children).</p>';
      return h;
    }, cmxBack);
  }
  /* the walkable tree, centred on one person: grandparents, parents, them and their brothers and sisters, children, grandchildren */
  function treePanel(center) {
    const V = living(), byUid = new Map(V.map(e => [uidOf(e), e])), isMe = !center, cu = isMe ? myUid() : uidOf(center), cv = isMe ? Object.assign({}, myV() || {}, myParents()) : center.v;
    const nameOf = (id, fallback) => byUid.get(id) ? byUid.get(id).v.name : fallback;
    const parentsOf = (id, v) => { const seen = new Set(); return [...((v && v.parents66) || []), ...((v && v.dna && v.dna.parents66) || [])].filter(p => p && !seen.has(num(p.id)) && seen.add(num(p.id))).map(p => ({ id: num(p.id), name: p.name })); };
    const kidsOf = id => V.filter(e => parentIds(e.v).has(id));
    const pars = parentsOf(cu, cv), gps = pars.flatMap(p => { const pe = byUid.get(p.id); return parentsOf(p.id, pe && pe.v); });
    const sibs = pars.length ? V.filter(e => uidOf(e) !== cu && [...parentIds(e.v)].some(id => pars.some(p => p.id === id))) : [];
    const kids = kidsOf(cu), gkids = kids.flatMap(k => kidsOf(uidOf(k)));
    const box = (e, name, tag) => { if (!e) return '<div class="t13 gone">† ' + esc(name || 'unknown') + '</div>'; const v = e.v;
      return cx('<b>' + esc(v.name) + '</b><br>' + Math.floor(v.age ?? 0) + ' · ' + esc(tongueOf(v)) + '<br><small>' + esc(faithOf(e)) + (tag ? ' · ' + esc(tag) : '') + '</small>', () => treePanel(e)); };
    const meBox = () => isMe ? '<div class="t13 me"><b>' + esc(FAM.me) + '</b><br>' + Math.floor(FAM.age) + ' · ' + esc(tongueOf(cv.cmxT ? cv : { cmx: { raised: FAM.cmxRaised } })) + '<br><small>you</small></div>' : box(center, null, 'here');
    const row = (label, items) => '<h3>' + label + '</h3><div class="row tree13">' + (items.length ? items.join('') : '<span class="small">none</span>') + '</div>';
    /* how the tongue travels down the line */
    const line = [gps.map(g => byUid.get(g.id)).filter(Boolean), pars.map(p => byUid.get(p.id)).filter(Boolean), isMe ? [] : [center], kids, gkids].map(G => { const c = {}; for (const e of G) { const t = tongueOf(e.v); c[t] = (c[t] || 0) + 1; } return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x[0])[0]; }).filter(Boolean);
    const drift = line.length > 1 && line[0] !== line[line.length - 1] ? 'The family began in ' + line[0] + '. The youngest speak ' + line[line.length - 1] + '.' : line.length ? 'The family has kept ' + line[0] + '.' : '';
    cmxRender('Family tree', () => '<p class="small">' + esc(drift) + ' Tap anyone to stand them at the centre.</p>' +
      row('Grandparents', gps.map(g => box(byUid.get(g.id), g.name))) + row('Parents', pars.map(p => box(byUid.get(p.id), p.name))) +
      row(isMe ? 'You, and your brothers and sisters' : esc(first(center.v.name)) + ', and brothers and sisters', [meBox(), ...sibs.map(e => box(e))]) +
      row('Children', kids.map(e => box(e))) + row('Grandchildren', gkids.map(e => box(e))) +
      (isMe ? '' : '<div class="row">' + cx('Step into ' + esc(first(center.v.name)) + '’s life', () => { closePanel(); stepInto(center, ''); }) + cx('Back to you', () => treePanel(null)) + '</div>'), housePanel);
  }
  try { const s = document.createElement('style'); s.textContent = '.nd13{display:inline-block;font-size:.78em;opacity:.85;margin-right:.6em}.nd13.low{color:#e2614f;opacity:1}.tree13{flex-wrap:wrap;gap:.4em}.t13{display:inline-block;padding:.35em .6em;border:1px solid #fff3;border-radius:6px;font-size:.85em;margin:.15em}.t13.gone{opacity:.55;font-style:italic}.t13.me{border-color:#e4c94a}'; document.head.appendChild(s); } catch (_) {}
  try { CMX_HUB.push(['Your household', () => housePanel()]); CMP_HUBD['Your household'] = 'Your family: needs, moods, life goals and the family tree. Press both sticks to step into the next person.'; } catch (x) { err('hub', x); }
  { const old = cmxRender; cmxRender = function (title, build, back) {
      const b0 = build;
      if (title === 'Goals & switches') build = function () { const s = cmxSw(); return b0.apply(this, arguments) + '<h3>Daily life</h3><div class="row"><span class="lab">Needs</span>' + cx(s.needs13 === false ? 'Off: nobody gets hungry or tired' : 'On: food, rest, company and fun, for everyone in your family', () => { s.needs13 = s.needs13 === false; if (s.needs13 === false) { P.hunger = P.thirst = P.energy = P.social = P.fun = 100; } cmxGoalsPanel(); }, s.needs13 !== false) + '</div>'; };
      return old.call(this, title, build, back); }; }
  HH.on('tick:after', function (dt) { try { if (!running || paused || typeof dt !== 'number' || !creative()) return; familyTick(Math.min(.1, dt)); if ((HS.gT = (HS.gT || 0) + dt) > 5) { HS.gT = 0; goalTick(); } } catch (x) { err('tick', x); } }, { id: 'house13:tick', owner: 'claudeA', order: 47 });
  HH.house13 = { state: HS, family, roster, switchNext, stepInto, housePanel, treePanel, goalOf, GOALS };
})();
/* ===================== [HOUSEHOLD v1.3] END ===================== */
/* ===================== [RESISTANCE v1.3] (owner claudeA) =====================
   Jessie chose: oppression and resistance, a real hidden palenque, uprisings either side can win, and the player on any side.
   Pressure: each people that does not rule feels the law (held, their tongue pushed down, casta, their dead, their mood).
   As it rises they push back, step by step: slowdowns, sabotage, runaways to the palenque, raids from it, an uprising.
   The palenque is a real place on the highest ground, built the way they were: a ring of pointed stakes (palenque means
   palisade), gates sealed with fallen trees, thatched huts on raised floors, a garden, a lookout, an ancestor shrine and
   spikes hidden in the brush on the way up. You can find it, bring it food, live there, or tell the rulers where it is.
   An uprising is decided by numbers, your side and luck: a win changes who rules the island; a loss is paid for in blood.
   Goals & switches → The cause for freedom (now on by default) turns it all on or off. Law book → Pressure shows it.
   Debug: window.RES13. */
(function () {
  'use strict';
  const RS = { v: 1, err: [], pr: {}, pal: null, up: null, cd: 0, raidDay: -9, slowDay: {}, sabDay: {}, betrayed: 0, log: 0 };
  window.RES13 = RS;
  const err = (w, x) => { RS.err.push({ w, m: String((x && x.message) || x).slice(0, 160) }); if (RS.err.length > 30) RS.err.shift(); };
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const on = () => { try { return creative() && cmxSw().cause !== false; } catch (_) { return false; } };
  const pick = a => a[(Math.random() * a.length) | 0];
  const first = n => String(n || '').split(' ')[0];
  const living = () => villagers().filter(e => !e.dead && e.v && e._dyT === undefined);
  const cul = e => { try { return HH.weight12.peopleOf(e); } catch (_) { return 'castilian'; } };
  const NAME = { keilan: 'Keilan', castilian: 'Castilians', french: 'French', english: 'English', ndasaro: 'Saro', talowe: 'Tálo', hirombe: 'Hiromb', bigbaka: 'Bigbaka', nasi: 'Vaana Nasi people', ladino: 'Abla speakers', keistila: 'Keistila', meiskeila: 'Meiskeila' };
  const RSET = { castilian: ['castilian', 'french', 'english'], keilan: ['keilan'], ndasaro: ['ndasaro'], talowe: ['talowe'], hirombe: ['hirombe'], bigbaka: ['bigbaka'], french: ['french', 'castilian', 'english'], english: ['english', 'castilian', 'french'], none: [] };
  const CAN_RULE = ['castilian', 'keilan', 'ndasaro', 'talowe', 'hirombe', 'bigbaka', 'french', 'english'];
  const ruler = () => { try { return cmxSw().dominant || 'castilian'; } catch (_) { return 'castilian'; } };
  const ruled = c => (RSET[ruler()] || [ruler()]).includes(c);
  const held = e => { try { return cmxHeld(e); } catch (_) { return false; } };
  const T = c => { try { return HH.heard13 ? ({ ndasaro: 'saro', talowe: 'talo', hirombe: 'hiromb', ladino: 'abla', keistila: 'tolvaana', meiskeila: 'meisvaana' })[c] || c : c; } catch (_) { return c; } };
  try { if (typeof CMX_CLASS === 'object' && !CMX_CLASS.maroon) CMX_CLASS.maroon = { n: 'Maroon, free in the hills' }; } catch (_) {}
  try { CMX_SW.cause = ['The cause for freedom', 'The pressed push back: slowdowns, sabotage, runaways to the palenque, raids, uprisings.']; } catch (_) {}
  /* ---------------- pressure ---------------- */
  function target(c, V) {
    if (ruled(c)) return 0; const L = cmxLaw(), mine = V.filter(e => cul(e) === c); if (!mine.length) return 0;
    let p = 15;
    p += 50 * mine.filter(held).length / mine.length;
    const tl = L.tongue || {}, t = T(c), offi = Object.keys(tl).filter(k => tl[k] === 'official' || tl[k] === 'forced');
    if (offi.length && !offi.includes(t)) p += 10; if (tl[t] === 'banned') p += 15; if (Object.values(tl).includes('forced') && tl[t] !== 'forced') p += 10;
    if (L.slavery && L.slavery !== 'abolished') p += 5; if (L.casta && L.casta !== 'abolished') p += 5;
    const mood = mine.reduce((a, e) => a + (e.v.mood ?? 60), 0) / mine.length; p += Math.max(0, (55 - mood) * .6);
    try { p += Math.min(24, 6 * window.WEIGHT12.deaths.filter(d => d.cul === c && dayCount - d.day <= 10).length); } catch (_) {}
    return Math.max(0, Math.min(100, p));
  }
  const stage = p => p >= 85 ? 'ready to rise' : p >= 70 ? 'raiding' : p >= 55 ? 'running' : p >= 45 ? 'sabotage' : p >= 30 ? 'working slow' : p >= 15 ? 'enduring' : 'at ease';
  /* ---------------- the palenque ---------------- */
  function palSite() {
    const base = town.hall ? { x: town.hall.cx, z: town.hall.cz } : { x: P.x, z: P.z }; let best = null;
    for (let z = 26; z < SZ - 26; z += 6) for (let x = 26; x < SX - 26; x += 6) {
      const d = Math.hypot(x - base.x, z - base.z); if (d < 70 || d > 210) continue; const h = terrainHeights[x + z * SX]; if (!(h > SEA + 3)) continue;
      let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += .785) { const q = terrainHeights[Math.floor(x + Math.cos(a) * 16) + Math.floor(z + Math.sin(a) * 16) * SX]; lo = Math.min(lo, q); hi = Math.max(hi, q); }
      if (hi - lo > 7) continue; const sc = h + d * .02; if (!best || sc > best.sc) best = { x, z, sc };
    }
    return best || { x: Math.min(SX - 20, base.x + 90), z: Math.min(SZ - 20, base.z + 90) };
  }
  const gY = (x, z) => { try { return groundY(Math.floor(x), Math.floor(z)); } catch (_) { return 20; } };
  function put(x, y, z, b) { try { if (b) setBlock(x, y, z, b); } catch (_) {} }
  /* ---------------- the houses, after photographs Jessie sent ----------------
     The meeting house: round, after the Palmares memorial at Serra da Barriga (ochre daub in panels between posts, a tall cone of
     thatch, a lantern of green lattice under its own little roof, a pergola of poles).
     The family houses: rectangular, after San Basilio de Palenque (bahareque walls of washed yellow-green and ochre daub, weathered
     in patches and darker at the foot; a raised plinth along the front; a blue plank door, a lattice window and a fan of slats
     over the door; red flowers painted in a row; thick shaggy palm thatch on a hipped roof with a ridge pole and a ragged fringe).
     Thatch is not a smooth surface: it is thousands of strands laid in courses, each running down the slope. */
  const hc = (a, b, c) => p118Hc(a, b, c);
  const DAUB_R = [[.80, .69, .45], [.76, .65, .42], [.83, .72, .48], [.73, .62, .40]], POST = [.42, .35, .26], SPLASH = [.55, .46, .32];
  const DAUB_SB = [[.78, .77, .52], [.74, .70, .47], [.82, .79, .58], [.70, .66, .45]], STRAW_SB = [[.88, .79, .60], [.81, .72, .54], [.94, .86, .68], [.68, .57, .39]], STRAW_R = [[.70, .64, .54], [.63, .57, .48], [.76, .70, .60], [.52, .45, .36]];
  let STRAW = STRAW_SB;
  const GREEN = [.33, .45, .37], POLE = [.58, .53, .45], DOOR_BLUE = [.45, .58, .66], RED = [.66, .17, .14], WOOD = [.36, .29, .21];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* a writer that turns everything about the house centre (for houses that face the yard) */
  const turned = (s, cx, cz, ang) => { const c = Math.cos(ang), sn = Math.sin(ang); return { v(x, y, z, nx, ny, nz, col) { const lx = x - cx, lz = z - cz; s.v(cx + lx * c + lz * sn, y, cz - lx * sn + lz * c, nx * c + nz * sn, ny, -nx * sn + nz * c, col); } }; };
  function tri(s, a, b, c, col) { const n = nrm(crs(sub(b, a), sub(c, a))); for (const q of [a, b, c]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], col); }
  /* a thatched triangle: a dark under-layer, then strands laid down the slope in courses, lifted a little more each course */
  function shag(s, a, b, c, dens, sd, eave) {
    tri(s, a, b, c, STRAW[3].map(v => v * .95)); const n = nrm(crs(sub(b, a), sub(c, a))); let d = [-n[0] * n[1], -1 + n[1] * n[1], -n[2] * n[1]]; d = nrm(d);
    const area = Math.hypot(...crs(sub(b, a), sub(c, a))) / 2, N = Math.round(area * dens);
    for (let i = 0; i < N; i++) { let u = hc(i, 1, sd), v = hc(i, 2, sd); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v), lift = .02 + hc(i, 3, sd) * .1, tone = .86 + hc(i, 4, sd) * .28, base = STRAW[(i + sd) % 3];
      const jit = [(hc(i, 5, sd) - .5) * .25, 0, (hc(i, 6, sd) - .5) * .25], dir = nrm([d[0] + jit[0], d[1], d[2] + jit[2]]);
      blade82(s, { p: [p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift], d: dir, len: .55 + hc(i, 7, sd) * .5, w: .16 + hc(i, 8, sd) * .1, droop: .05, seg: 2, c0: STRAW[3].map(v => v * tone * .92), c1: base.map(v => Math.min(1, v * tone * 1.05)) }); }
    if (eave) { const [e0, e1, out] = eave, L = Math.hypot(...sub(e1, e0)), M = Math.round(L * 34); /* the ragged fringe hanging from the eave */
      for (let i = 0; i < M; i++) { const t = (i + hc(i, 9, sd)) / M, p = [0, 1, 2].map(k => e0[k] + (e1[k] - e0[k]) * t), o = .12 + hc(i, 10, sd) * .22, tone = .82 + hc(i, 11, sd) * .3;
        blade82(s, { p: [p[0] + out[0] * .05, p[1] - .02, p[2] + out[2] * .05], d: nrm([out[0] * o, -1, out[2] * o]), len: .45 + hc(i, 12, sd) * .6, w: .13 + hc(i, 13, sd) * .08, droop: .12, seg: 2, c0: STRAW[1].map(v => v * tone * .8), c1: STRAW[2].map(v => Math.min(1, v * tone)) }); } }
  }
  /* a wall panel of blotchy daub: weathered patches, a dirt band at the foot, shadow under the eave */
  function daub(s, x0, z0, x1, z1, y0, y1, pal, sd, n, holes) {
    const L = Math.hypot(x1 - x0, z1 - z0), nu = Math.max(2, Math.round(L / .28)), nv = Math.max(2, Math.round((y1 - y0) / .28));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, um = (u0 + u1) / 2 * L, ym = y0 + (v0 + v1) / 2 * (y1 - y0);
      if (holes && holes.some(([ha, hb, hy0, hy1]) => um > ha && um < hb && ym > hy0 && ym < hy1)) continue;
      const blot = Math.sin(um * 1.7 + ym * 2.3 + sd) * .5 + Math.sin(um * 4.1 - ym * 3.3 + sd * 2) * .3 + Math.sin(um * 9 + ym * 7) * .2, base = pal[(blot > .25 ? 2 : blot < -.35 ? 3 : (i + j) % 2)];
      const foot = Math.max(0, 1 - (ym - y0) / .55), eaveSh = Math.max(0, (ym - (y1 - .35)) / .35), t = (.95 + hc(i, j, sd) * .06) * (1 - eaveSh * .25);
      const c = base.map((v, q) => (v * (1 - foot * .55) + SPLASH[q] * foot * .55) * t);
      const P = (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z0 + (z1 - z0) * u];
      for (const q of [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v0), P(u1, v1), P(u0, v1)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], c);
      const ci = c.map(v => v * .4), off = [-n[0] * .14, 0, -n[2] * .14]; for (const q of [P(u1, v0), P(u0, v0), P(u0, v1), P(u1, v0), P(u0, v1), P(u1, v1)]) s.v(q[0] + off[0], q[1], q[2] + off[2], -n[0], 0, -n[2], ci); }
  }
  function box(s, x, y, z, rx, ry, rz, col) { /* a true box: six faces */
    const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]], E = [rx, ry, rz];
    for (const [n, u, v] of F) { const c = [x + n[0] * rx, y + n[1] * ry, z + n[2] * rz], du = u.map((q, k) => q * E[k]), dv = v.map((q, k) => q * E[k]), P = (a, b) => [c[0] + du[0] * a + dv[0] * b, c[1] + du[1] * a + dv[1] * b, c[2] + du[2] * a + dv[2] * b];
      const sh = n[1] > 0 ? 1 : n[1] < 0 ? .5 : .85; for (const q of [P(-1, -1), P(1, -1), P(1, 1), P(-1, -1), P(1, 1), P(-1, 1)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], col.map(t => t * sh)); } }
  const stick = (s, p, q, col, w) => { const d = sub(q, p), l = Math.hypot(d[0], d[1], d[2]); blade82(s, { p, d: d.map(v => v / l), len: l, w: w || .07, droop: 0, seg: 1, c0: col, c1: col }); };
  /* ---- the San Basilio house: 6 by 4.2, door to the front ---- */
  function sbMesh(h, burned) {
    const V = [], s0 = hsInto82(V), cx = h.cx + .5, cz = h.cz + .5, g = h.g + 1, sd = (h.cx * 7 + h.cz * 13) % 97, s = turned(s0, cx, cz, h.ang);
    const W = 3, D = 2.1, H = 2.4, pal = burned ? DAUB_SB.map(c => c.map(v => v * .3)) : DAUB_SB, x0 = cx - W, x1 = cx + W, z0 = cz - D, z1 = cz + D;
    const door = [W - .55, W + .55, 0, 1.95], win = [W - 2.25, W - 1.45, .95, 1.75], door2 = [W + 1.45, W + 2.25, 0, 1.95];
    daub(s, x0, z1, x1, z1, g, g + H, pal, sd, [0, 0, 1], [door, win, door2]); daub(s, x1, z0, x0, z0, g, g + H, pal, sd + 3, [0, 0, -1]);
    daub(s, x1, z1, x1, z0, g, g + H, pal, sd + 5, [1, 0, 0]); daub(s, x0, z0, x0, z1, g, g + H, pal, sd + 7, [-1, 0, 0]);
    p118Cone(s, cx, cz, g + .02, 2.9, g + .02, .01, 4, 1, () => [.25, .21, .16], 999);
    /* the plinth along the front, and a step at the door */
    box(s, cx, g + .14, z1 + .32, W + .25, .16, .3, burned ? [.2, .17, .13] : [.72, .62, .42], sd); box(s, cx, g + .1, z1 + .75, .6, .11, .2, [.66, .58, .42], sd + 1);
    if (!burned) {
      /* the blue plank door, a little open; a second door to the side, dark inside; the lattice window; the fan over the door */
      for (let k = 0; k < 5; k++) box(s, cx - .4 + k * .2 + .25, g + .97, z1 + .02 + k * .06, .095, .96, .03, DOOR_BLUE.map(v => v * (.92 + hc(k, 1, sd) * .1)), sd + k);
      box(s, cx + 1.85, g + .97, z1 - .1, .4, .97, .02, [.12, .1, .08], sd); box(s, cx - 1.85, g + 1.35, z1 - .1, .4, .4, .02, [.1, .09, .08], sd);
      for (let k = 0; k < 5; k++) stick(s, [cx - 2.2 + k * .19, g + .95, z1 + .02], [cx - 2.2 + k * .19, g + 1.75, z1 + .02], WOOD, .05);
      for (const yy of [g + .95, g + 1.75]) stick(s, [cx - 2.27, yy, z1 + .03], [cx - 1.43, yy, z1 + .03], WOOD, .07);
      for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6; stick(s, [cx, g + 1.97, z1 + .03], [cx + Math.cos(a) * .52, g + 1.97 + Math.sin(a) * .34, z1 + .03], [.42, .37, .3], .04); }
      /* red flowers painted in a row at shoulder height */
      for (let k = 0; k < 12; k++) { const xx = x0 + .35 + k * .48; if (xx > cx - .65 && xx < cx + .65) continue; if (xx > cx - 2.3 && xx < cx - 1.4) continue; if (xx > cx + 1.4 && xx < cx + 2.3) continue;
        for (let p = 0; p < 4; p++) { const a = p * 1.57 + k; box(s, xx + Math.cos(a) * .06, g + 1.35 + Math.sin(a) * .06, z1 + .015, .045, .045, .01, RED, sd + k * 4 + p); } }
    }
    if (burned) return V;
    /* the hipped roof: eave at the wall top with a deep overhang, a ridge along the length, thick shaggy palm */
    const E = g + H - .05, O = .75, Rh = E + 2.6, ex0 = x0 - O, ex1 = x1 + O, ez0 = z0 - O, ez1 = z1 + O, rx0 = cx - W * .45, rx1 = cx + W * .45;
    const A = [ex0, E, ez1], B = [ex1, E, ez1], C = [ex1, E, ez0], Dd = [ex0, E, ez0], R0 = [rx0, Rh, cz], R1 = [rx1, Rh, cz];
    shag(s, A, B, R1, 42, sd + 1, [A, B, [0, 0, 1]]); shag(s, A, R1, R0, 42, sd + 2);
    shag(s, C, Dd, R0, 42, sd + 3, [C, Dd, [0, 0, -1]]); shag(s, C, R0, R1, 42, sd + 4);
    shag(s, B, C, R1, 42, sd + 5, [B, C, [1, 0, 0]]); shag(s, Dd, A, R0, 42, sd + 6, [Dd, A, [-1, 0, 0]]);
    for (const [p, q] of [[[ex0, E - .05, ez1], [ex1, E - .05, ez1]], [[ex1, E - .05, ez0], [ex0, E - .05, ez0]]]) { const n = [0, -1, 0]; for (const r of [p, q, [q[0], q[1], cz], p, [q[0], q[1], cz], [p[0], p[1], cz]]) s.v(r[0], r[1], r[2], n[0], n[1], n[2], [.18, .16, .13]); }
    stick(s, [rx0 - .5, Rh + .12, cz], [rx1 + .5, Rh + .12, cz], [.42, .36, .28], .07); /* the ridge pole on top */
    return V;
  }
  /* ---- the round meeting house of Serra da Barriga ---- */
  function roundMesh(h, burned) {
    const V = [], s = hsInto82(V), cx = h.cx + .5, cz = h.cz + .5, g = h.g, sd = (h.cx * 7 + h.cz * 13) % 97;
    const R = 5.2, WH = 2.5, top = g + 1 + WH, SEG = 96, panels = Math.round(6.2832 * R / 1.35), inDoor = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .2, char = c => burned ? c.map(v => v * .32) : c;
    for (let k = 0; k < SEG; k++) { const a0 = k / SEG * 6.2832, a1 = (k + 1) / SEG * 6.2832, am = (a0 + a1) / 2; if (inDoor(am)) continue; const n = [Math.sin(am), 0, Math.cos(am)], pi = Math.floor(am / 6.2832 * panels);
      for (let j = 0; j < 6; j++) { const ya = g + 1 + j * WH / 6, yb = ya + WH / 6, base = DAUB_R[pi % 4], blot = Math.sin(am * 9 + ya * 3 + sd) * .03, t = .96 + hc(k, j, sd) * .05 + blot - (j === 5 ? .16 : 0);
        const c = char((j === 0 ? base.map((v, q) => v * .35 + SPLASH[q] * .65) : base).map(v => v * t)), P = (a, y, r) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
        for (const q of [P(a0, ya, R), P(a1, ya, R), P(a1, yb, R), P(a0, ya, R), P(a1, yb, R), P(a0, yb, R)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], c);
        const ci = c.map(v => v * .42); for (const q of [P(a1, ya, R - .14), P(a0, ya, R - .14), P(a0, yb, R - .14), P(a1, ya, R - .14), P(a0, yb, R - .14), P(a1, yb, R - .14)]) s.v(q[0], q[1], q[2], -n[0], 0, -n[2], ci); } }
    for (let i = 0; i < panels; i++) { const a = i / panels * 6.2832; if (inDoor(a)) continue; lump82(s, { x: cx + Math.sin(a) * (R + .02), y: g + 1 + WH / 2, z: cz + Math.cos(a) * (R + .02), rx: .045, ry: WH / 2, rz: .045, seg: 5, ring: 3, rough: .05, seed: sd + i, col: () => char(POST) }); }
    p118Cone(s, cx, cz, g + 1.03, R - .14, g + 1.03, .01, 32, 1, () => [.24, .2, .15], 999);
    if (burned) return V;
    /* the cone, in 24 thatched facets, each laid with strands; the fringe hangs low past the wall */
    const E = top + .05, RE = R + 1.75, A = E + 5.8, Ac = A - 1.7, rad = y => RE * (1 - (y - E) / (A - E)), F = 24;
    for (let k = 0; k < F; k++) { const a0 = k / F * 6.2832, a1 = (k + 1) / F * 6.2832, P = (a, y) => [cx + Math.sin(a) * rad(y), y, cz + Math.cos(a) * rad(y)], am = (a0 + a1) / 2;
      const p0 = P(a0, E), p1 = P(a1, E), q0 = P(a0, Ac), q1 = P(a1, Ac); shag(s, p0, p1, q1, 34, sd + k, [p0, p1, [Math.sin(am), 0, Math.cos(am)]]); shag(s, p0, q1, q0, 34, sd + k + 50); }
    p118Cone(s, cx, cz, E - .24, RE, E - .24, R - .05, SEG, 1, () => [.2, .18, .15], -999);
    p118Cone(s, cx, cz, Ac, rad(Ac), Ac + .06, .95, SEG, 1, () => STRAW[3]);
    const L = .82, y0 = Ac - .05, y1 = Ac + 1.05;
    for (const [px, pz] of [[-L, -L], [L, -L], [-L, L], [L, L]]) lump82(s, { x: cx + px, y: (y0 + y1) / 2, z: cz + pz, rx: .06, ry: (y1 - y0) / 2, rz: .06, seg: 5, ring: 3, seed: sd + px * 3 + pz, col: () => GREEN });
    for (const [ax, az, bx, bz] of [[-L, -L, L, -L], [L, -L, L, L], [L, L, -L, L], [-L, L, -L, -L]]) { const P0 = [cx + ax, y0 + .05, cz + az], P1 = [cx + bx, y0 + .05, cz + bz], Q0 = [cx + ax, y1 - .05, cz + az], Q1 = [cx + bx, y1 - .05, cz + bz]; stick(s, P0, P1, GREEN); stick(s, Q0, Q1, GREEN); stick(s, P0, Q1, GREEN); stick(s, P1, Q0, GREEN); }
    p118Cone(s, cx, cz, y0 + .3, .7, y0 + .3, .01, 4, 1, () => [.1, .1, .09], 999);
    const lp = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].map(([a, b]) => [cx + a, y1 - .05, cz + b]), ap = [cx, y1 + 1.35, cz];
    for (let k = 0; k < 4; k++) { const p = lp[k], q = lp[(k + 1) % 4], m = nrm([(p[0] + q[0]) / 2 - cx, 0, (p[2] + q[2]) / 2 - cz]); shag(s, p, q, ap, 26, sd + 80 + k, [p, q, m]); }
    const px0 = cx + R + .9, pz0 = cz - 1.6; for (const [ox, oz] of [[0, 0], [1.9, 0], [0, 3.2], [1.9, 3.2]]) lump82(s, { x: px0 + ox, y: g + 2.15, z: pz0 + oz, rx: .07, ry: 1.15, rz: .07, seg: 6, ring: 3, rough: .1, seed: sd + 60 + ox + oz, col: () => POLE });
    for (const ox of [0, 1.9]) stick(s, [px0 + ox, g + 3.27, pz0 - .3], [px0 + ox, g + 3.27, pz0 + 3.5], POLE);
    for (let i = 0; i < 8; i++) stick(s, [px0 - .35, g + 3.36, pz0 + i * .45], [px0 + 2.25, g + 3.36, pz0 + i * .45], POLE);
    return V;
  }
  const palHouseMesh = (h, burned) => { STRAW = h.big ? STRAW_R : STRAW_SB; return h.big ? roundMesh(h, burned) : sbMesh(h, burned); };
  /* the yard, the palisade, the gates and the lookout, drawn: worn earth with a ragged edge and grass at the rim (never ground
     blocks), pointed stakes lashed in a ring, fallen trunks across the two gates, a lookout of poles with a thatched cap */
  function yardMesh(P) {
    const V = [], s = hsInto82(V), cx = P.x, cz = P.z, g = P.y + 1.03, sd = 31, RY = 16, RP = 19;
    const edge = a => RY + Math.sin(a * 5 + 1) * .9 + Math.sin(a * 11 + 2) * .5 + Math.sin(a * 23) * .3;
    /* colour comes from the place, per corner, so the earth shades smoothly: warm ochre-tan, paler where feet wear it, darker
       and redder in hollows, greener at the rim where the grass creeps back */
    const earth = (x, z, t) => { const u = x - cx, w = z - cz, worn = Math.max(0, 1 - Math.abs(Math.hypot(u, w) - 7) / 3) * .5 + Math.max(0, 1 - Math.abs(u * .2 - w) / 1.4) * .35;
      const b = Math.sin(u * .43 + w * .31) * .5 + Math.sin(u * 1.1 - w * .9 + 2) * .3 + Math.sin(u * 2.7 + w * 2.3) * .2, rim = Math.max(0, (t - .82) / .18);
      const c = [.78 + .06 * worn + .04 * b, .63 + .05 * worn + .03 * b, .44 + .04 * worn + .015 * b]; return c.map((v, q) => v * (1 - rim * .5) + [.5, .55, .3][q] * rim * .5); };
    for (let ring = 0; ring < 18; ring++) { const t0 = ring / 18, t1 = (ring + 1) / 18;
      for (let k = 0; k < 120; k++) { const a0 = k / 120 * 6.2832, a1 = (k + 1) / 120 * 6.2832, Pp = (a, t) => [cx + Math.sin(a) * edge(a) * t, g + (1 - t) * .01, cz + Math.cos(a) * edge(a) * t];
        for (const [a, t] of [[a0, t0], [a1, t0], [a1, t1], [a0, t0], [a1, t1], [a0, t1]]) { const q = Pp(a, t); s.v(q[0], q[1], q[2], 0, 1, 0, earth(q[0], q[2], t)); } } }
    for (let i = 0; i < 520; i++) { const a = hc(i, 1, sd) * 6.2832, r = edge(a) - .4 + hc(i, 2, sd) * 1.4, b = [cx + Math.sin(a) * r, g, cz + Math.cos(a) * r];
      for (let j = 0; j < 4; j++) blade82(s, { p: b, d: nrm([(hc(i, j + 3, sd) - .5) * .7, 1, (hc(i, j + 7, sd) - .5) * .7]), len: .12 + hc(i, j, 4) * .18, w: .035, droop: .3, seg: 2, c0: [.3, .38, .17], c1: [.55, .6, .3] }); }
    for (let i = 0; i < 40; i++) { const a = hc(i, 3, sd) * 6.2832, r = 3 + hc(i, 4, sd) * 12; lump82(s, { x: cx + Math.sin(a) * r, y: g + .02, z: cz + Math.cos(a) * r, rx: .1 + hc(i, 5, sd) * .12, ry: .05, rz: .09 + hc(i, 6, sd) * .1, yaw: a, seg: 6, ring: 3, rough: .3, seed: i, col: () => [.5, .47, .42] }); }
    const gate = a => Math.min(Math.abs(Math.atan2(Math.sin(a - .3), Math.cos(a - .3))), Math.abs(Math.atan2(Math.sin(a - 3.5), Math.cos(a - 3.5)))) < .1;
    const N = Math.round(6.2832 * RP / .24); for (let i = 0; i < N; i++) { const a = i / N * 6.2832; if (gate(a)) continue; const r = RP + (hc(i, 1, sd) - .5) * .08, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 1.9 + hc(i, 2, sd) * .45, rr = .09 + hc(i, 3, sd) * .03, col = [.42, .33, .23].map(v => v * (.85 + hc(i, 4, sd) * .25));
      cyl81(V, x, z, rr, g - .1, g + h, 6, col); p118Cone(s, x, z, g + h, rr, g + h + .32, .01, 6, 1, () => col.map(v => v * .9)); }
    for (const yy of [g + .55, g + 1.45]) for (let i = 0; i < 180; i++) { const a0 = i / 180 * 6.2832, a1 = (i + 1) / 180 * 6.2832; if (gate((a0 + a1) / 2)) continue; stick(s, [cx + Math.cos(a0) * (RP - .12), yy, cz + Math.sin(a0) * (RP - .12)], [cx + Math.cos(a1) * (RP - .12), yy, cz + Math.sin(a1) * (RP - .12)], [.36, .3, .2], .06); }
    for (const a of [.3, 3.5]) { const x = cx + Math.cos(a) * RP, z = cz + Math.sin(a) * RP; lump82(s, { x, y: g + .32, z, rx: 2.4, ry: .3, rz: .3, yaw: -a, seg: 10, ring: 6, rough: .12, seed: a * 10, col: () => [.36, .28, .2] });
      for (let b = 0; b < 4; b++) { const t = (b - 1.5) * .9, bx = x - Math.sin(a) * t, bz = z + Math.cos(a) * t; stick(s, [bx, g + .4, bz], [bx + Math.cos(a) * .3 * (b % 2 ? 1 : -1), g + 1.1, bz + Math.sin(a) * .3 * (b % 2 ? 1 : -1)], [.33, .26, .18], .05); } }
    const lx = cx - 16, lz = cz + 3; for (const [ox, oz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) cyl81(V, lx + ox, lz + oz, .1, g - .1, g + 5.2, 6, [.4, .32, .22]);
    for (let i = 0; i < 9; i++) box(s, lx, g + 4.55, lz - .9 + i * .225, 1.05, .04, .1, [.5, .42, .3].map(v => v * (.9 + hc(i, 1, sd) * .15)));
    for (let k = 0; k < 4; k++) { const L4 = [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]], p = [lx + L4[k][0], g + 5.4, lz + L4[k][1]], q = [lx + L4[(k + 1) % 4][0], g + 5.4, lz + L4[(k + 1) % 4][1]], m = nrm([(p[0] + q[0]) / 2 - lx, 0, (p[2] + q[2]) / 2 - lz]); STRAW = STRAW_SB; shag(s, p, q, [lx, g + 6.5, lz], 30, sd + k, [p, q, m]); }
    for (const [ox, oz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) cyl81(V, lx + ox, lz + oz, .08, g + 4.6, g + 5.45, 6, [.4, .32, .22]);
    return V;
  }
  /* blocks only so you walk into walls; the mesh is what you see. Family houses turn their door to the yard */
  function palHouse(cx, cz, g, big, face) {
    const h = { cx, cz, g, big, id: (RS.hid = (RS.hid || 0) + 1), cells: [], ang: 0 };
    if (big) { const R = 5.2; for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) for (let z = Math.floor(cz - R - 1); z <= Math.ceil(cz + R + 1); z++) {
        const d = Math.hypot(x - cx, z - cz); if (d < R - .55 || d > R + .45) continue; if (z - cz > 0 && Math.abs(x - cx) < 1.2) continue; for (let y = g + 1; y <= g + 2; y++) { put(x, y, z, BID.dirt); h.cells.push(IDX(x, y, z)); } } }
    else { const q = ((Math.round(Math.atan2(face[0], face[1]) / (Math.PI / 2)) % 4) + 4) % 4; h.ang = q * Math.PI / 2; const c = Math.cos(h.ang), sn = Math.sin(h.ang);
      for (let lx = -3; lx <= 3; lx++) for (let lz = -2; lz <= 2; lz++) { const edge = Math.abs(lx) === 3 || Math.abs(lz) === 2; if (!edge || (lz === 2 && Math.abs(lx) <= 0)) continue;
        const x = Math.round(cx + lx * c + lz * sn), z = Math.round(cz - lx * sn + lz * c); for (let y = g + 1; y <= g + 2; y++) { put(x, y, z, BID.dirt); h.cells.push(IDX(x, y, z)); } } }
    try { addPropNear81('bed', cx, cz, g); } catch (_) {}
    return h;
  }
  /* the houses join the game's own skin pass, the one that draws the mainland round houses */
  let skinCache = { key: '', out: [] };
  HH.on('valeSkins63:filter', function (r) {
    try { const H = RS.pal && RS.pal.houses; if (!running || !H || !H.length) return r; const burned = !!RS.pal.burned, key = H.map(h => h.id).join('.') + ':' + burned;
      if (skinCache.key !== key) { const P = RS.pal; skinCache = { key, out: H.map(h => { const sig = 'pal13v3:' + h.id + ':' + (burned ? 'b' : 'w'); if (!ISLMESH81.has(sig)) ISLMESH81.set(sig, palHouseMesh(h, burned)); const W = h.big ? 22 : 12;
          return { sig, lot: { id: 131000 + h.id, x: h.cx - W / 2, z: h.cz - W / 2, W, D: W, rot: 0, y: h.g, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: h.cells || [] }; }) };
        const ys = 'pal13yard:' + Math.round(P.x) + ':' + Math.round(P.z); if (!ISLMESH81.has(ys)) ISLMESH81.set(ys, yardMesh(P));
        skinCache.out.push({ sig: ys, lot: { id: 131900, x: P.x - 22, z: P.z - 22, W: 44, D: 44, rot: 0, y: P.y, state: 'done', isl81: { r118: 1 }, islSig81: ys }, st: null, d: null, cells: P.hide || [] }); }
      return skinCache.out.concat(r || []);
    } catch (x) { err('skin', x); return r; } }, { id: 'valeSkins63@res13', owner: 'claudeA', stage: 'valeSkins63#peoples118', order: 2 });
  function buildPal() {
    if (RS.pal && RS.pal.built) return RS.pal; const S = palSite(), x0 = Math.floor(S.x), z0 = Math.floor(S.z), g0 = gY(x0, z0);
    const quiet = toast; toast = function () {}; /* nobody announces a palenque: felling for the clearing is silent */
    const houses = [];
    try {
    try {
      /* a level, swept yard of bare earth, like the photographs; the forest stays thick outside the stakes as cover */
      try { p118Clear(x0, z0, 19); p118Pad(x0, z0, 17, g0); const keep = terrainEdit.radius; terrainEdit.radius = 19; clearTrees([x0, z0]); terrainEdit.radius = keep; ovDirty = true; } catch (x) { err('clear', x); }
      /* the palisade: a ring of pointed stakes, two gates sealed with fallen trees */
      const hide = []; houses.hide = hide;
      for (let a = 0; a < 6.283; a += .045) { const x = Math.round(x0 + Math.cos(a) * 19), z = Math.round(z0 + Math.sin(a) * 19), g = gY(x, z); const gate = Math.abs(a - .3) < .1 || Math.abs(a - 3.5) < .1;
        if (gate) { put(x, g + 1, z, Math.abs(Math.cos(a)) > .7 ? BID.logz : BID.logx); hide.push(IDX(x, g + 1, z)); continue; } for (const y of [g + 1, g + 2]) { put(x, y, z, BID.stake || BID.log); hide.push(IDX(x, y, z)); } } /* blocks for walking into; the stakes you see are drawn */
      for (let a = 0; a < 6.283; a += .3) { const x = Math.round(x0 + Math.cos(a) * (21 + Math.random() * 3)), z = Math.round(z0 + Math.sin(a) * (21 + Math.random() * 3)); put(x, gY(x, z) + 1, z, BID.bush); }
      /* the meeting house to the north, four family houses round the yard, the fire between them */
      houses.push(palHouse(x0, z0 - 7, g0, true));
      for (const a of [1.35, 2.35, 4.45, 5.45]) { const hx = Math.round(x0 + Math.cos(a) * 11), hz = Math.round(z0 + Math.sin(a) * 11); houses.push(palHouse(hx, hz, g0, false, [x0 - hx, z0 - hz])); }
      try { p118Fire(x0, z0 + 3, g0); } catch (_) { put(x0, g0 + 1, z0 + 3, BID.campfire); }
      for (let dz = -2; dz <= 2; dz++) for (let dx = -3; dx <= 3; dx++) { const x = x0 + 13 + dx, z = z0 - 4 + dz; put(x, gY(x, z), z, BID['farm' + ((dx + dz) & 3)] || BID.farm0); }
      /* the lookout is drawn (yardMesh): poles, a platform and a thatched cap */
      try { addPropNear81('shrine', x0 + 3, z0 - 1, g0); } catch (_) {}
      try { for (const a of [.3, 3.5]) for (const r of [22, 25]) { const x = Math.round(x0 + Math.cos(a) * r), z = Math.round(z0 + Math.sin(a) * r); addPropNear81('spiketrap', x, z, gY(x, z)); } } catch (_) {}
      try { worldVer++; } catch (_) {}
    } catch (x) { err('build', x); }
    } finally { toast = quiet; }
    RS.pal = { x: x0 + .5, z: z0 + .5, y: g0, built: true, found: false, day: dayCount, fed: 0, houses: houses.map(h => ({ cx: h.cx, cz: h.cz, g: h.g, big: h.big, id: h.id, ang: h.ang, cells: h.cells })), hide: houses.hide || [] };
    try { cmxLog('cause', 'Somewhere on the high ground, behind a ring of stakes, people who ran are building a town of their own.'); } catch (_) {}
    return RS.pal;
  }
  const residents = () => living().filter(e => e.v.pal13);
  /* ---------------- the ladder ---------------- */
  function stock(frac, kinds) { try { const S = town.stock || {}; const ks = Object.keys(S).filter(k => S[k] > 0 && (!kinds || kinds.includes(k))); if (!ks.length) return null; const k = pick(ks); S[k] = Math.floor(S[k] * (1 - frac)); return k; } catch (_) { return null; } }
  function daily() {
    if (!on()) return; const V = living(), peoples = [...new Set(V.map(cul))];
    for (const c of Object.keys(RS.pr)) if (!peoples.includes(c)) delete RS.pr[c];
    CMX.palenque = residents().length; /* the Census line reads this */
    for (const c of peoples) { const t = target(c, V); RS.pr[c] = Math.round((RS.pr[c] ?? t) * .5 + t * .5); }
    for (const c of peoples) {
      const p = RS.pr[c], n = NAME[c] || c, mine = V.filter(e => cul(e) === c); if (ruled(c) || !mine.length) continue;
      if (p >= 30 && (RS.slowDay[c] || -9) <= dayCount - 3 && Math.random() < .5) { RS.slowDay[c] = dayCount; const k = stock(.1); cmxLog('cause', 'The ' + n + ' work slow. Nothing is broken; nothing gets finished' + (k ? '. The ' + k.replace(/[0-9_]+$/, '').replace(/_/g, ' ') + ' stores are thinner' : '') + '.'); for (const e of mine) e.v.slow13 = dayCount; }
      if (p >= 45 && (RS.sabDay[c] || -9) <= dayCount - 4 && Math.random() < .3) { RS.sabDay[c] = dayCount; const k = stock(.4, ['bread', 'fish72', 'fish119', 'stew', 'raw_meat', 'cooked_meat', 'wheat', 'berries']); cmxLog('cause', k ? 'Sabotage: the ' + k.replace(/[0-9_]+$/, '').replace(/_/g, ' ') + ' in the store has gone bad overnight. Nobody saw anything.' : 'Sabotage: tools are found broken in the morning. Nobody saw anything.'); }
      if (p >= 55) { let n2 = 0; for (const e of mine) { if (n2 >= 2) break; if (e.v.run13 || e.v.pal13 || (e.v.age ?? 30) < 14 || e.v._mourn12 || e.v.orphan12 || (e.v.fear12 || 0) >= dayCount) continue; /* the grieving stay for the rites first */ if ((held(e) || (e.v.cmx && e.v.cmx.cls === 'freed') || (e.v.mood ?? 60) < 35) && Math.random() < .08) { buildPal(); e.v.run13 = { day: dayCount }; n2++; cmxLog('cause', e.v.name + ' is gone in the night, up the goat paths to the high ground.'); } } }
      if (p >= 85 && !RS.up && dayCount >= RS.cd && mine.filter(e => (e.v.age ?? 30) >= 16).length + residents().length >= 4) RS.pendUp = c;
    }
  }
  /* ---------------- the uprising ---------------- */
  function startUp(c) {
    const V = living(), rebels = V.filter(e => (e.v.age ?? 30) >= 16 && (cul(e) === c || e.v.pal13)), rulers = V.filter(e => (e.v.age ?? 30) >= 16 && ruled(cul(e)) && !e.v.pal13);
    if (rebels.length < 3 || !rulers.length) return false; const cx = town.hall ? town.hall.cx : rulers.reduce((a, e) => a + e.x, 0) / rulers.length, cz = town.hall ? town.hall.cz : rulers.reduce((a, e) => a + e.z, 0) / rulers.length;
    RS.up = { cul: c, t: 0, phase: 'gather', x: cx, z: cz, rebels: rebels.map(e => e.v.name), rulers: rulers.map(e => e.v.name), joined: 0, crown: 0, luck: .75 + Math.random() * .5 }; RS.pendUp = null;
    for (const e of rebels) { e.v.up13 = 'rebel'; e.v.run13 = null; } for (const e of rulers) e.v.up13 = 'ruler';
    const n = NAME[c] || c; try { crier('The ' + n + ' have risen! They are marching on ' + (town.hall ? 'the hall' : 'the town') + '.'); } catch (_) {} toast('res13', 'The ' + n + ' rise. Talk to one of them to stand with them, or to the rulers to stand against them.', 6000); cmxLog('cause', 'The ' + n + ' rise. ' + rebels.length + ' march; ' + rulers.length + ' stand against them.');
    try { HH.weight12 && HH.weight12.playWeight && 0; } catch (_) {}
    return true;
  }
  function upTick(dt) {
    const U = RS.up; if (!U) return; U.t += dt; const V = living(), byName = n => V.find(e => e.v.name === n);
    if (U.phase === 'gather' && U.t > 25) { U.phase = 'fight'; U.t = 0; }
    if (U.phase === 'fight') {
      const R = U.rebels.map(byName).filter(Boolean).filter(e => !e._hhFight && !e.ko72), C = U.rulers.map(byName).filter(Boolean).filter(e => !e._hhFight && !e.ko72);
      for (let i = 0; i < Math.min(R.length, C.length, 3); i++) { try { if (Math.hypot(R[i].x - C[i].x, R[i].z - C[i].z) < 6) hh28BeginPair(R[i], C[i], 'uprising'); } catch (_) {} }
      if (U.t > 75) resolve();
    }
  }
  function resolve() {
    const U = RS.up; if (!U) return; const V = living(), n = NAME[U.cul] || U.cul;
    const r = U.rebels.filter(x => V.some(e => e.v.name === x)).length * (1 + .45 * U.joined) * U.luck, c = U.rulers.filter(x => V.some(e => e.v.name === x)).length * 1.5 * (1 + .45 * U.crown) * (1.5 - U.luck + .5);
    const won = r > c; U.won = won; RS.last = { cul: U.cul, won, day: dayCount, r: Math.round(r * 10) / 10, c: Math.round(c * 10) / 10 }; RS.up = null; RS.cd = dayCount + 20;
    for (const e of V) { e.v.up13 = null; e._hhFight = null; }
    if (won) {
      const nr = CAN_RULE.includes(U.cul) ? U.cul : 'none'; cmxSw().dominant = nr; try { if (cmxLaw().slavery && cmxLaw().slavery !== 'abolished') cmxSetLaw('slavery', 'abolished'); } catch (_) {} for (const e of V) if (held(e)) try { cmxFree(e, 'the uprising'); } catch (_) {}
      for (const e of V) if (cul(e) === U.cul) cmxMood(e, 25); RS.pr[U.cul] = 5;
      toast('res13', 'The ' + n + ' have won. ' + (nr === 'none' ? 'Nobody rules now: one law for everyone.' : 'They rule the island now.') + ' The held are free.', 7000); cmxLog('cause', 'The uprising of the ' + n + ' won. ' + (nr === 'none' ? 'No people rules the island now.' : 'The ' + n + ' rule the island.') + ' Every held person walked out free that night.');
    } else {
      const rb = V.filter(e => U.rebels.includes(e.v.name) && !e.v.pal13 && (e.v.age ?? 30) >= 18), dead = rb.sort(() => Math.random() - .5).slice(0, 2);
      for (const e of dead) { e.dead = true; e.hp = 0; } for (const e of V) if (cul(e) === U.cul) cmxMood(e, -20); RS.pr[U.cul] = 50;
      toast('res13', 'The uprising is broken. ' + (dead.length ? dead.map(e => first(e.v.name)).join(' and ') + ' hang at the gate by morning.' : 'They scatter into the hills.'), 7000);
      cmxLog('cause', 'The uprising of the ' + n + ' was broken. ' + (dead.length ? dead.map(e => e.v.name).join(' and ') + ' were hanged at the gate, and left there for everyone to see.' : 'They scattered into the hills.'));
    }
  }
  /* ---------------- people on the move ---------------- */
  /* the palisade has two gates, each sealed by a fallen tree: people come and go through them, climbing over the trunk */
  const GATES = [.3, 3.5];
  function nearGate(x, z, r) { const p = RS.pal; let best = null; for (const a of GATES) { const gx = p.x + Math.cos(a) * r, gz = p.z + Math.sin(a) * r, d = Math.hypot(x - gx, z - gz); if (!best || d < best.d) best = { a, x: gx, z: gz, d }; } return best; }
  function hop(e, x, z) { e.x = x; e.z = z; try { e.y = groundY(Math.floor(x), Math.floor(z)) + 1; } catch (_) {} e.vx = e.vz = 0; }
  /* no progress toward the goal for eight seconds (a slope, a wall): they know a hidden path, and take it a few steps on */
  function unstick(e, dt, tx, tz) {
    const d = Math.hypot(tx - e.x, tz - e.z), m = e._pp13 && e._pp13.tx === tx ? e._pp13 : (e._pp13 = { tx, best: d, t: 0 }); m.t += dt;
    if (d < m.best - 1.5) { m.best = d; m.t = 0; }
    else if (m.t > 8) { const k = Math.min(6, d - 1); hop(e, e.x + (tx - e.x) / (d || 1) * k, e.z + (tz - e.z) / (d || 1) * k); m.best = Math.hypot(tx - e.x, tz - e.z); m.t = 0; RS.hidden = (RS.hidden || 0) + 1; }
    e.v.pf = true; /* steer straight for it: the path finder gives up on long trips across the island */
  }
  function toPal(e, dt, act) { /* true while still on the way */
    const p = RS.pal, d = Math.hypot(e.x - p.x, e.z - p.z), go = HH.weight12.goNear; if (d < 17) return false;
    const g = nearGate(e.x, e.z, 21.5); if (g.d < 2.2) { const a = g.a; hop(e, p.x + Math.cos(a) * 15, p.z + Math.sin(a) * 15); return false; }
    unstick(e, dt, g.x, g.z); go(e, dt, g.x, g.z, act, 3); return true;
  }
  function fromPal(e, dt, x, z, act) { const p = RS.pal; if (Math.hypot(e.x - p.x, e.z - p.z) < 19.5) { const g = nearGate(x, z, 16); if (Math.hypot(e.x - g.x, e.z - g.z) < 2.2) { hop(e, p.x + Math.cos(g.a) * 22, p.z + Math.sin(g.a) * 22); return; } unstick(e, dt, g.x, g.z); HH.weight12.goNear(e, dt, g.x, g.z, act, 2.6); return; } unstick(e, dt, x, z); HH.weight12.goNear(e, dt, x, z, act, 3.2); }

  { const old = villagerAI; villagerAI = function (e, dt) {
      try { const v = e.v, go = HH.weight12 && HH.weight12.goNear; if (v && go && on()) {
          if (v.up13 === 'rebel' && RS.up) { if (RS.up.phase === 'gather' || !e._hhFight) { const tx = RS.up.x + Math.sin(e.id || 1) * 4, tz = RS.up.z + Math.cos(e.id || 1) * 4; if (v.pal13 && RS.pal) fromPal(e, dt, tx, tz, 'Rising'); else go(e, dt, tx, tz, 'Rising', 2.6); return; } }
          if (v.run13 && RS.pal) { if (!toPal(e, dt, 'Running for the hills')) { v.run13 = null; v.pal13 = true; if (held(e) && v.cmx) v.cmx.cls = 'maroon'; v.job = null; cmxLog('cause', v.name + ' reached the palenque. Free, if they can stay free.'); } else return; }
          if (v.raid13 && RS.pal) { const R = v.raid13, tg = R.target && living().find(o => o.v.name === R.target); if (R.phase === 'go' && tg) { if (Math.hypot(e.x - tg.x, e.z - tg.z) < 2.5) { try { cmxFree(tg, 'a raid from the palenque'); } catch (_) {} tg.v.run13 = { day: dayCount }; R.phase = 'home'; stock(.25, ['bread', 'fish72', 'fish119', 'stew', 'cooked_meat']); } else { fromPal(e, dt, tg.x, tg.z, 'Raiding'); return; } } else R.phase = 'home'; if (R.phase === 'home') { if (!toPal(e, dt, 'Back to the hills')) v.raid13 = null; else return; } }
          if (v.pal13 && RS.pal && !RS.up) { const hr = gameHour(); if (v.sleeping || hr < 6 || hr > 21) { wander(e, dt, RS.pal.x, RS.pal.z, 5, 'Asleep in the palenque'); } else wander(e, dt, RS.pal.x, RS.pal.z, 14, pick(['Tending the garden', 'At the lookout', 'At the fire', 'Mending the stakes'])); return; }
        } } catch (x) { err('ai', x); }
      return old.apply(this, arguments); }; }
  function nightRaid() {
    if (!RS.pal || dayCount - RS.raidDay < 4) return; const hr = gameHour(); if (!(hr >= 22 || hr < 3)) return;
    const hot = Object.entries(RS.pr).filter(([c, p]) => p >= 70 && !ruled(c)); if (!hot.length) return; const R = residents(); if (R.length < 3) return;
    const H = living().filter(held); if (!H.length) return; RS.raidDay = dayCount; const tg = pick(H);
    for (const e of R.slice(0, 3)) e.v.raid13 = { phase: 'go', target: tg.v.name };
    cmxLog('cause', 'A raid from the palenque, by night: they came for ' + tg.v.name + '.');
  }
  /* ---------------- you, in all this ---------------- */
  HH.on('actionsFor:filter', function (a) {
    try { const e = tgtEnt; if (!e || !e.v || !creative() || !on()) return a;
      if (RS.up && e.v.up13 === 'rebel') a.push({ n: 'Join the uprising', ic: '', fn: () => { RS.up.joined++; toast('res13', 'You stand with the ' + (NAME[RS.up.cul] || RS.up.cul) + '.', 3200); cmxLog('cause', FAM.me + ' joined the uprising.'); } });
      if (RS.up && e.v.up13 === 'ruler') a.push({ n: 'Stand with the rulers', ic: '', fn: () => { RS.up.crown++; toast('res13', 'You stand with the rulers against the uprising.', 3200); cmxLog('cause', FAM.me + ' stood against the uprising.'); } });
      if (e.v.pal13) a.push({ n: 'Bring the palenque food', ic: '', fn: () => { const k = ['bread', 'fish72', 'fish119', 'cooked_meat', 'stew', 'fernbread119'].find(k => (inv[k] || 0) > 0); if (!k) { toast('res13', 'You have no food to give.', 2400); return; } inv[k]--; RS.pal.fed = (RS.pal.fed || 0) + 1; e.v.mood = Math.min(100, (e.v.mood ?? 60) + 10); try { npcSay(e, 'Thank you. We will remember who fed us.', 3000); } catch (_) {} if (RS.pal.fed === 3) { giveItem('pelt1_72', 1); toast('res13', 'They give you a pelt and show you the hidden path down.', 3600); } } });
      if (RS.pal && RS.pal.found && ruled(cul(e)) && !e.v.pal13 && (e.v.age ?? 30) >= 18) a.push({ n: 'Tell them where the palenque is', ic: '', fn: () => betray(e) });
    } catch (x) { err('acts', x); }
    return a; }, { id: 'res13:acts', owner: 'claudeA', order: 47 });
  function betray(e) {
    const R = residents(); RS.betrayed++; cmxLog('cause', FAM.me + ' told ' + e.v.name + ' where the palenque is.');
    toast('res13', first(e.v.name) + ' sends for the soldiers. They will go up tonight.', 4200);
    setTimeout(() => { try {
      const L = residents(), dead = L.sort(() => Math.random() - .5).slice(0, Math.min(2, L.length)), taken = L.filter(x => !dead.includes(x));
      for (const x of dead) { x.dead = true; x.hp = 0; } for (const x of taken) { x.v.pal13 = false; if (x.v.cmx) x.v.cmx.cls = 'enslaved'; x.x = (town.hall ? town.hall.cx : P.x) + (Math.random() - .5) * 8; x.z = (town.hall ? town.hall.cz : P.z) + (Math.random() - .5) * 8; }
      RS.pal.burned = dayCount; for (const v of living()) if (!ruled(cul(v))) { cmxMood(v, -15); v.v.fear12 = dayCount + 5; }
      for (const c of Object.keys(RS.pr)) if (!ruled(c)) RS.pr[c] = Math.min(100, RS.pr[c] + 20);
      toast('res13', 'The palenque burned. ' + dead.length + ' killed, ' + taken.length + ' brought down in chains. Everyone knows who told.', 7000);
      cmxLog('cause', 'Soldiers went up to the palenque by night. They burned it. ' + (dead.map(x => x.v.name).join(' and ') || 'Nobody') + ' died there; ' + taken.length + ' were brought down in chains. People say ' + FAM.me + ' told them the way.');
    } catch (x) { err('betray', x); } }, 4000);
  }
  /* ---------------- the Law book shows the pressure; the map shows the palenque once you have found it ---------------- */
  { const old = cmxLawPanel; cmxLawPanel = function (wid) { const r = old.apply(this, arguments); try { if (!creative()) return r; const box = document.querySelector('#screen .panel'); if (!box || box.querySelector('#res13')) return r;
      const d = document.createElement('div'); d.id = 'res13'; const rows = Object.entries(RS.pr).filter(([c]) => !ruled(c)).sort((a, b) => b[1] - a[1]).map(([c, p]) => '<div class="nbar"><span>' + htmlText67(NAME[c] || c) + ' · ' + stage(p) + '</span><i><u style="width:' + p + '%;background:' + (p >= 70 ? '#e2614f' : p >= 45 ? '#e4c94a' : '#5fd26a') + '"></u></i></div>').join('');
      d.innerHTML = '<h3>Pressure</h3><p class="small">How hard the law presses on each people that does not rule. As it rises they work slow, then sabotage, run, raid and rise.' + (on() ? '' : ' The cause for freedom is off (Goals & switches).') + '</p>' + (rows || '<p class="small">Nobody here is pressed. Everyone belongs to the ruling people.</p>') +
        '<p class="small">' + (RS.pal ? (RS.pal.burned ? 'The palenque was burned on day ' + RS.pal.burned + '.' : RS.pal.found ? 'The palenque: ' + residents().length + ' live free on the high ground. You know the way.' : 'People have run to the high ground. Nobody will tell you where.') : '') + (RS.up ? ' The ' + (NAME[RS.up.cul] || RS.up.cul) + ' are rising now.' : RS.last ? ' The last uprising (the ' + (NAME[RS.last.cul] || RS.last.cul) + ', day ' + RS.last.day + ') ' + (RS.last.won ? 'won.' : 'was broken.') : '') + '</p>';
      box.appendChild(d); } catch (x) { err('law', x); } return r; }; }
  { const old = cmxMapPanel; cmxMapPanel = function () { const r = old.apply(this, arguments); try { if (RS.pal && RS.pal.found) { const cv = document.getElementById('cmxMapCv'), g = cv && cv.getContext('2d'); if (g) { const x = RS.pal.x * 512 / SX, z = RS.pal.z * 512 / SZ; g.strokeStyle = RS.pal.burned ? '#888' : '#e0c060'; g.lineWidth = 2; g.beginPath(); g.arc(x, z, 9, 0, 6.283); g.stroke(); g.fillStyle = '#fff'; g.font = '12px serif'; g.fillText(RS.pal.burned ? 'the burned palenque' : 'the palenque', x + 11, z + 4); } } } catch (x) { err('map', x); } return r; }; }
  /* ---------------- clocks ---------------- */
  let day = -1;
  HH.on('tick:after', function (dt) {
    try { if (!running || paused || typeof dt !== 'number' || !creative()) return; if (!on()) return;
      if (day !== dayCount) { day = dayCount; daily(); }
      if (RS.pendUp) { const h = gameHour(); if (h >= 17 && h < 19) startUp(RS.pendUp); }
      upTick(Math.min(.1, dt)); nightRaid();
      if (RS.pal && !RS.pal.found && Math.hypot(P.x - RS.pal.x, P.z - RS.pal.z) < 34) { RS.pal.found = true; toast('res13', 'You found the palenque: a ring of stakes on the high ground. ' + (residents().length === 1 ? 'One person lives' : residents().length + ' people live') + ' free here.', 5200); cmxLog('cause', FAM.me + ' found the palenque.'); }
    } catch (x) { err('tick', x); } }, { id: 'res13:tick', owner: 'claudeA', order: 48 });
  HH.on('extSave:filter', function (o) { try { if (creative()) o.res13 = { pr: RS.pr, pal: RS.pal, cd: RS.cd, last: RS.last, raidDay: RS.raidDay, betrayed: RS.betrayed }; } catch (x) { err('save', x); } return o; }, { id: 'res13:save', owner: 'claudeA', order: 48 });
  HH.on('extLoad:after', function (o) { try { const s = o && o.res13; RS.up = null; RS.pendUp = null; if (!s) { RS.pr = {}; RS.pal = null; return; } Object.assign(RS, { pr: s.pr || {}, pal: s.pal || null, cd: s.cd || 0, last: s.last || null, raidDay: s.raidDay ?? -9, betrayed: s.betrayed || 0 }); } catch (x) { err('load', x); } }, { id: 'res13:load', owner: 'claudeA', order: 48 });
  HH.res13 = { state: RS, daily, target, stage, buildPal, startUp, resolve, residents, betray, ruled };
})();
