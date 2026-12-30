/* ===================== [WILD ARRIVALS v1.11] BEGIN (owner lead) · the animals the ships brought, how they move, and real voices =====================
   Jessie (7 Dec 2026): animal life and invasive species; research how they look and move; real recorded animal sounds.
   Research and sources: docs/animals/WILD-ARRIVALS-RESEARCH.md. Briefs: Game Bible and Reference Art Brief, "Wild arrivals (1.11)".

   What is true and what this builds on it:
   - Cats came to the Canaries with the 15th-century conquest; feral cats now live on every main island. They take the islands'
     lizards (Gallotia, including the giant lizards), birds, rabbits and rats. Island prey evolved with no hunter on the ground,
     so it does not run from a stalking cat ("island tameness"). Here: the ship cat (cat111) stalks, freezes, wiggles and pounces
     on ember lizards, ground doves, barrow rats, auks, reedhens and ship rats, then eats where it caught them.
   - The black rat (Rattus rattus): slender, big hairless ears, big eyes, a tail longer than head and body, a climber; it eats
     seabird eggs and chicks on islands. Here: the ship rat (shiprat111) scurries in stop-go bursts, sits up to sniff, steals
     bread at night and raids auk nests; the island's own barrow rat fades where it spreads (Canariomys went extinct).
   - The European rabbit was brought in the 15th century and spread to every island; it browses the endemic plants hardest.
     Rabbits thump the ground with a hind foot as an alarm and flash the white underside of the tail when they run; hares hold
     the tail down. Here: no rabbits before the colony (a dune hare takes the rabbit's place), more of them in the heir's time.
   - Pigs, goats, sheep and dogs were already kept by the first islanders and are not treated as arrivals here.
   Era (the same clock the sea uses, sea119Era): 0 the Originals' time, 1 the colony stands, 2 the heir's time.
   Voices: short recordings in audio/fauna/ (MANIFEST.json there gives every source, author and licence), played at the
   animal's position through the game's master volume. Nothing here changes saves from earlier versions. */
const ARR111 = { types: ['cat111', 'shiprat111'], natural: false, eraT: -1, era: 0, spawnT: 2, told: {}, voices: 0, err: null };
Object.assign(FAUNA72, {
  cat111: { label: 'Ship cat', es: 'gato asilvestrado', kei: 'kato', basis: 'the cats that came on the ships and went wild (feral cats)', kind: 'mouser', hab: 'town', time: 'any', w: .18, h: .3, hp: 5, speed: 4.6, flee: 6, meat: 1, price: 0, groupMax: 1, predator: true, arrival: 1 },
  shiprat111: { label: 'Ship rat', es: 'rata negra', kei: 'rata', basis: 'the black rats that came ashore with the ships', kind: 'scurrier', hab: 'town', time: 'night', w: .1, h: .14, hp: 2, speed: 3.8, flee: 6, meat: 0, price: 0, groupMax: 3, arrival: 1 }
});
for (const k of ARR111.types) { const f = FAUNA72[k]; MOBS[k] = { w: f.w, h: f.h, hp: f.hp, speed: f.speed, flee: f.flee || 0, label: f.label, fauna72: true }; MODELS[k] = MODELS72.rat72; }
Object.assign(WILDLEG110.leg, { cat111: .2, shiprat111: .05 });
Object.assign(FCOAT72, { cat111: [[.45, .38, .3], [.2, .17, .13]], shiprat111: [[.2, .18, .16], [.11, .1, .09]], rat72: [[.36, .3, .24], [.2, .16, .12]] });
/* what eats what, and who no longer comes back once the arrivals are here: [era 1 chance, era 2 chance] that a natural spawn of
   the native is replaced by the arrival that took its place (cats on the lizards' rocks, rats in the auk colonies and the old
   rat's runs, rabbits on the doves' woodland floor) */
const ARR111_SWAP = { lizard72: ['cat111', .35, .65], dove72: ['rabbit', .4, .75], rat72: ['shiprat111', .5, .85], auk72: ['shiprat111', .25, .55] };
const ARR111_PREY = new Set(['lizard72', 'dove72', 'rat72', 'shiprat111', 'auk72', 'reedhen72', 'shearwater72']);
const CAT111_COATS = [[[.45, .38, .3], [.2, .17, .13]], [[.09, .085, .08], [.05, .045, .04]], [[.7, .44, .22], [.42, .24, .1]], [[.47, .46, .44], [.26, .25, .24]]];

function era111() { const now = performance.now(); if (now - ARR111.eraT > 10000 || !running) { ARR111.eraT = now; try { ARR111.era = typeof sea119Era === 'function' ? sea119Era() : 0; } catch (_) { ARR111.era = 0; } } return ARR111.era; }
function arrivals111() { try { if (typeof CAMP70 !== 'undefined' && CAMP70) return (CAMP70.arrivals111 ||= { kills: {}, eggs: 0, bread: 0, seen: {} }); } catch (_) { } return (ARR111.mem ||= { kills: {}, eggs: 0, bread: 0, seen: {} }); }
function a111(e) { return e.a111 || (e.a111 = { mode: 'walk', t: 0, ph: Math.random(), prey: null, look: 0, call: 4 + Math.random() * 10, flee: false }); }
function dist111(e, x, z) { return Math.hypot(x - e.x, z - e.z); }
function tellOnce111(key, text, ms) { if (ARR111.told[key]) return; const S2 = arrivals111(); if (S2.seen[key]) { ARR111.told[key] = true; return; } ARR111.told[key] = true; S2.seen[key] = dayCount; try { toast('arr111' + key, text, ms || 6500); } catch (_) { } }

/* ---------- 1. who spawns: the arrivals only once the colony stands; the natives they push out come back less ---------- */
{ const old = faunaSpawn72; faunaSpawn72 = function (dt) { const hid = {}; for (const k of ARR111.types) { hid[k] = FAUNA72[k]; delete FAUNA72[k]; } ARR111.natural = true; try { return old.apply(this, arguments); } finally { ARR111.natural = false; Object.assign(FAUNA72, hid); } }; }
{ const old = spawnMob; spawnMob = function (type, x, y, z) {
  try { const era = era111();
    if (ARR111.raw) { }
    else if (type === 'rabbit' && era === 0) type = 'hare72'; /* no rabbits on the island before the ships */
    else if (ARR111.natural) { type = ecoSwap111(type, x, z); if (!type) return null; }
  } catch (_) { }
  return old.call(this, type, x, y, z); }; }
function arrivalSpawn111(dt) {
  ARR111.spawnT -= dt; if (ARR111.spawnT > 0 || !running || bmOn || IN.on) return; ARR111.spawnT = 5;
  const era = era111(); if (era < 1) return;
  const hr = gameHour(), night = hr >= 19 || hr < 5.5, cap = era >= 2 ? 6 : 3;
  const near = ents.filter(e => !e.dead && (e.type === 'cat111' || e.type === 'shiprat111' || e.type === 'rabbit') && dist111(e, P.x, P.z) < 60);
  if (near.length >= cap || Math.random() > (era >= 2 ? .7 : .4)) return;
  const a = Math.random() * 6.28, r = 20 + Math.random() * 22, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
  if (x < 3 || z < 3 || x > SX - 3 || z > SZ - 3 || !(surfaceY(x, z) > SEA) || !outOfView(x, z)) return;
  const hab = habitatAt72(x, z); let type = null, n = 1;
  if (hab === 'town' || hab === 'shore') type = night ? 'shiprat111' : (hab === 'town' && Math.random() < .5 ? 'cat111' : null);
  else if (hab === 'woods') type = night ? (Math.random() < .6 ? 'shiprat111' : 'cat111') : (Math.random() < .3 ? 'cat111' : null);
  else if (hab === 'rocks') type = Math.random() < .45 ? 'cat111' : 'rabbit';
  else if (hab === 'grass') type = 'rabbit';
  if (!type || Math.random() > ecoIdx111(type) * 1.4) return; /* as common as the island's balance says */
  if (type === 'shiprat111') n = 1 + Math.floor(Math.random() * 3); else if (type === 'rabbit') n = 2 + Math.floor(Math.random() * (era >= 2 ? 4 : 2));
  if (near.filter(e => e.type === 'cat111').length >= 2 && type === 'cat111') return;
  if (type === 'cat111' && Math.random() < .22) n = 2 + Math.floor(Math.random() * 3); /* a queen with her kittens */
  const fam = []; for (let i = 0; i < n; i++) { const p = wildSpot110(type, x + (Math.random() - .5) * 3, z + (Math.random() - .5) * 3); if (p && p.y > SEA) { const e = spawnMob(type, p.x, p.y, p.z); if (e) fam.push(e); } }
  family111(fam);
}
HH.on('tick:filter', function (r, dt) { try { arrivalSpawn111(dt); } catch (err) { ARR111.err = String(err && err.message || err); } return r; }, { id: 'tick@wildArrivals111', owner: 'lead', order: 15452, stage: 'tick#25', direct: null });

/* ---------- 2. real voices, placed where the animal is ---------- */
const VOICE111 = { slots: [null,null,null,null], voices: 0, next: 0, buf: {}, wait: {}, last: 0, files: ['cat-meow', 'cat-growl', 'rat-nibble', 'rodent-squeak', 'rabbit-thump', 'goat-bleat', 'goat-kid', 'cattle-low', 'pig-grunt'] };
function voiceBuf111(n) {
  if (n in VOICE111.buf) return VOICE111.buf[n];
  if (!VOICE111.wait[n] && AC && typeof fetch === 'function' && !/^file:/.test(location.protocol)) VOICE111.wait[n] = fetch('audio/fauna/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((res, rej) => { const p = AC.decodeAudioData(b, res, rej); if (p && p.catch) p.catch(rej); })).then(b => { VOICE111.buf[n] = b; }).catch(() => { VOICE111.buf[n] = null; });
  return null;
}
// These short calls can overlap a camera turn. Keep their sources on the
// animal and reuse the listener from the fold. See docs/MISSION-CRAFT.md.
function placeCall111(v, now, first) {
  const e=v.e, y=(e.y??P.y)+.65, dx=e.x-camEx, dy=y-camEy, dz=e.z-camEz;
  const d=Math.hypot(dx,dy,dz), near=Math.max(0,1-d/v.range);
  const hidden=d>4&&!IN.on&&!lawLOS(camEx,camEy,camEz,e.x,y,e.z);
  const focus=CINE69.scene||CINE84.on||inMenu;
  const pos=islandPan16(v.pos,dx,dy,dz,mView[0],mView[8],v.range*.52);
  const volume=v.volume*Math.pow(near,1.4)*pos.level*(hidden?.44:1)*(focus?.33:1);
  const cutoff=Math.min(pos.hz,900+15000*near*near,hidden?1350:16000);
  if(first){
    v.lp.frequency.value=cutoff;v.g.gain.value=volume;
    if(v.pan)v.pan.pan.value=pos.pan;
  }else{
    v.lp.frequency.setTargetAtTime(cutoff,now,.07);
    v.g.gain.setTargetAtTime(volume,now,.065);
    if(v.pan)v.pan.pan.setTargetAtTime(pos.pan,now,.045);
  }
}
function updateCalls111(){
  if(!VOICE111.voices||!AC||AC.currentTime<VOICE111.next)return;
  const now=AC.currentTime;VOICE111.next=now+.08;
  for(const v of VOICE111.slots)if(v)placeCall111(v,now,false);
}
HH.on('render:after',updateCalls111,{id:'wild111/listener',owner:'codex',order:111010});
function voice111(e, n, o = {}) {
  try {
    if (!AC || !master || S.volume <= 0 || !running || inMenu || IN.on || AC.state !== 'running') return false;
    const range=o.range||30,d=dist111(e,camEx,camEz);
    if(d>range||VOICE111.voices>=VOICE111.slots.length)return false;
    const t=AC.currentTime;
    for(const a of VOICE111.slots)if(a&&(a.e===e||a.name===n&&t-a.began<.44))return false;
    const buf=voiceBuf111(n);if(!buf)return false;
    const slot=VOICE111.slots.indexOf(null);
    if(slot<0)return false;
    const src=AC.createBufferSource(),lp=AC.createBiquadFilter(),g=AC.createGain(),pan=AC.createStereoPanner?.();
    const v={src,lp,g,pan,e,range,began:t,name:n,volume:o.vol??.5,pos:{}};
    src.buffer=buf;src.playbackRate.value=(o.rate||1)*(.94+Math.random()*.12);
    lp.type='lowpass';placeCall111(v,t,true);
    src.connect(lp);lp.connect(g);
    (pan||g).outside16=!!HH.placeSound16?.cut(e.x,e.y+1,e.z);if(pan){g.connect(pan);pan.connect(master)}else g.connect(master);
    src.onended=()=>{
      if(VOICE111.slots[slot]!==v)return;
      VOICE111.slots[slot]=null;VOICE111.voices--;
      src.disconnect();lp.disconnect();g.disconnect();pan?.disconnect();
    };
    src.start(t+.02);VOICE111.slots[slot]=v;VOICE111.voices++;
    if(o.cap&&S.captions&&d<14&&performance.now()-VOICE111.last>6000){VOICE111.last=performance.now();caption(o.cap)}
    return true;
  }catch(_){return false}
}
/* who calls, and how often (from life: feral cats hardly meow to each other, only to people; pigs grunt as they root; goats call
   to the herd; rats are mostly heard eating; rabbits thump once when alarmed) */
function calls111(e, dt) {
  if (e.dead || e.carcass72 || e.ko72 || e.drag72) return; const A = a111(e); A.call -= dt; const d = dist111(e, P.x, P.z);
  if (e.type === 'goat72') { if (A.call <= 0) { A.call = 18 + Math.random() * 30; if (d < 35) voice111(e, Math.random() < .25 ? 'goat-kid' : 'goat-bleat', { range: 40, vol: .45 }); } }
  else if (e.type === 'boar72') { if (A.call <= 0) { A.call = 5 + Math.random() * 10; if (d < 18) voice111(e, 'pig-grunt', { range: 22, vol: .5, rate: .85 }); } }
  else if (e.type === 'aurochs72') { if (A.call <= 0) { A.call = 35 + Math.random() * 40; if (d < 60) voice111(e, 'cattle-low', { range: 70, vol: .6, rate: .78, cap: '[ a deep bellow across the grass ]' }); } }
  else if (e.type === 'cat111') { if (A.call <= 0) { A.call = 25 + Math.random() * 40; if (d < 7 && A.mode === 'walk' && !(e.hurt > 0)) voice111(e, 'cat-meow', { range: 18, vol: .45 }); } }
  else if (e.type === 'shiprat111' || e.type === 'rat72') { if (A.call <= 0) { A.call = 6 + Math.random() * 8; if (d < 7 && (A.mode === 'sit' || A.mode === 'sniff')) voice111(e, 'rat-nibble', { range: 9, vol: .35, rate: e.type === 'rat72' ? .85 : 1 }); } }
}

/* ---------- 3. how they behave ---------- */
function preyFor111(e, r) { let best = null, bd = r; for (const o of ents) { if (o === e || o.dead || o.hidden || o.carcass72 || o.drag72 || !ARR111_PREY.has(o.type) || o.fly72) continue; const d = dist111(e, o.x, o.z); if (d < bd) { bd = d; best = o; } } return best; }
function catBrain111(e, dt) {
  const f = FAUNA72[e.type], A = a111(e), d = dist111(e, P.x, P.z);
  e.dirx = e.dirz = e.wantSp = 0; e.t = (e.t || 0) + dt; if (e.hurt > 0) e.hurt -= dt; if (d > 90) { e.dead = true; return; }
  const sneaking = CB.crouch && !P.sprint, threat = e.hurt > 0 || d < (P.sprint ? 9 : sneaking ? 2.2 : 4.5);
  if (threat) { if (A.mode !== 'flee') { A.mode = 'flee'; A.prey = null; if (d < 2.4) voice111(e, 'cat-growl', { range: 12, vol: .55, cap: '[ a cat growls ]' }); } A.t = 3; wildFlee110(e, P.x, P.z, f.speed, dt); return; }
  if (A.mode === 'flee') { A.t -= dt; if (A.t > 0) { wildFlee110(e, P.x, P.z, f.speed * .8, dt); return; } A.mode = 'walk'; }
  if (A.mode === 'eat') { A.t -= dt; const m = A.meal; if (m && !m.dead) faceTo(e, m.x - e.x, m.z - e.z, 6, dt); if (A.t <= 0) { if (m && m.carcass72 && !m.dead && !m.drag72) removeEnt72(m); A.meal = null; A.mode = 'walk'; A.cool = 25; } return; }
  A.cool = Math.max(0, (A.cool || 0) - dt); A.look -= dt;
  if (A.prey && (A.prey.dead || A.prey.carcass72 || A.prey.hidden || A.prey.fly72 || dist111(e, A.prey.x, A.prey.z) > 20)) { A.prey = null; A.mode = 'walk'; }
  if (!A.prey && A.cool <= 0 && A.look <= 0) { A.look = 1; A.prey = preyFor111(e, 16); }
  const q = A.prey; if (!q) { A.mode = 'walk'; wildWander110(e, f.speed * .22, dt); return; }
  const pd = dist111(e, q.x, q.z);
  if (pd < 10 && d < 16 && lawLOS?.(P.x, P.y + 1.5, P.z, e.x, e.y + .3, e.z)) tellOnce111('stalk' + q.type, q.type === 'lizard72' ? 'A ship cat is stalking an ember lizard. The lizard does not run: nothing on this island ever hunted it from the ground.' : 'A ship cat is creeping up on ' + nameOf72(q) + '. It does not know to be afraid.');
  switch (A.mode) {
    case 'stalk': if (pd > 2.4) steer(e, q.x, q.z, f.speed * .14, dt); else { A.mode = 'freeze'; A.t = .9 + Math.random() * 1.1; } break;
    case 'freeze': faceTo(e, q.x - e.x, q.z - e.z, 5, dt); A.t -= dt; if (A.t <= 0) { A.mode = 'wiggle'; A.t = .5; } break;
    case 'wiggle': faceTo(e, q.x - e.x, q.z - e.z, 5, dt); A.t -= dt; if (A.t <= 0) { A.mode = 'pounce'; A.t = .45; if (FAUNA72[q.type]?.flies !== undefined && Math.random() < .4 && typeof wildTakeoff110 === 'function') wildTakeoff110(q); } break;
    case 'pounce': steer(e, q.x, q.z, f.speed * 1.6, dt); A.t -= dt;
      if (pd < .65 && q.type === 'rat72' && !q.young111 && !q.fought111 && Math.random() < .4) { q.fought111 = true; if (startFight111(e, q, 'catrat')) { const D = e.act111; D.phase = q.act111.phase = 'clash'; D.t = q.act111.t = 1.2 + Math.random() * 1.5; } else { A.mode = 'walk'; A.prey = null; A.cool = 5; } break; } /* a big rat fights back */
      if (pd < .65) { if (q.type === 'shiprat111' || q.type === 'rat72') voice111(q, 'rodent-squeak', { range: 14, vol: .4 }); q.hp = 0; makeCarcass72(q, null); if (q.carcass72) q.carcass72.q = 1; q.eatenBy72 = e; A.meal = q; A.mode = 'eat'; A.t = 8 + Math.random() * 6; const K = arrivals111().kills; K[q.type] = (K[q.type] || 0) + 1; }
      else if (A.t <= 0) { A.mode = 'walk'; A.prey = null; A.cool = 8; }
      break;
    default: A.mode = 'stalk';
  }
}
function ratBrain111(e, dt) {
  const f = FAUNA72[e.type], A = a111(e), d = dist111(e, P.x, P.z), hr = gameHour(), night = hr >= 19 || hr < 5.5;
  e.dirx = e.dirz = e.wantSp = 0; e.t = (e.t || 0) + dt; if (e.hurt > 0) e.hurt -= dt; if (d > 90) { e.dead = true; return; }
  const sneaking = CB.crouch && !P.sprint, scared = e.hurt > 0 || d < f.flee * (sneaking ? .35 : P.sprint ? 1.3 : .8);
  if (scared) { if (A.mode !== 'flee') { A.mode = 'flee'; if (d < 8) voice111(e, 'rodent-squeak', { range: 12, vol: .3, rate: 1.1 }); } A.t = 2; wildFlee110(e, P.x, P.z, f.speed, dt); return; }
  if (A.mode === 'flee') { A.t -= dt; if (A.t > 0) { wildFlee110(e, P.x, P.z, f.speed * .8, dt); return; } A.mode = 'walk'; A.t = 0; }
  /* at night: the town's bread and the auks' nests */
  if (night && Math.random() < dt * .02 && town.hall && dist111(e, town.hall.cx, town.hall.cz) < 20 && (town.stock?.bread || 0) > 0) { stockAdd('bread', -1); arrivals111().bread++; tellOnce111('bread', 'Ship rats have been into the bread store. The old island rats never came into town like this.'); }
  if (night && !A.nest && A.look <= 0) { A.look = 3; let best = null, bd = 12; for (const o of ents) if (o.type === 'auk72' && !o.dead && !o.carcass72 && !o.raided111) { const dd = dist111(e, o.x, o.z); if (dd < bd) { bd = dd; best = o; } } A.nest = best; }
  A.look = (A.look || 0) - dt;
  if (A.nest) { const n = A.nest; if (n.dead || n.raided111) A.nest = null; else if (dist111(e, n.x, n.z) > .7) { steer(e, n.x, n.z, f.speed * .5, dt); return; } else { n.raided111 = dayCount; A.nest = null; A.mode = 'sit'; A.t = 3; arrivals111().eggs++; if (d < 16) tellOnce111('eggs', 'A ship rat is at the auks\' eggs. The bobo auks sit tight on their nests: they have nothing to fear from the ground.'); } }
  /* stop and go: a short dash, then a pause to sit up and sniff */
  A.t -= dt;
  if (A.mode === 'walk') { wildWander110(e, f.speed * .75, dt); if (A.t <= 0) { A.mode = Math.random() < .45 ? 'sit' : 'sniff'; A.t = .6 + Math.random() * 1.8; } }
  else if (A.t <= 0) { A.mode = 'walk'; A.t = .35 + Math.random() * .9; }
}
{ const old = brain72; brain72 = function (e, dt) { if (e && e.type === 'cat111') return catBrain111(e, dt); if (e && (e.type === 'shiprat111' || e.type === 'rat72')) return ratBrain111(e, dt); return old.apply(this, arguments); }; }
/* rabbits: one thump and the white scut raised when they bolt; leg phase for the small animals follows their real stride */
{ const old = updateEnt; updateEnt = function (e, dt) {
  if (e && e.hold111) { const h = e.hold111, A = a111(e); e.vx = e.vz = 0; A.mode = h.mode; A.sp = h.sp || 0; A.ph = (A.ph || 0) + (h.sp || 0) * dt / (h.stride || .4); if (h.state) e.state = h.state; if (h.yaw != null) e.yaw = h.yaw; if (h.flag) e.flag111 = h.flag; return; }
  const was = e && e.state; const r = old.apply(this, arguments);
  try {
    if (!e || e.dead) return r;
    if (e.type === 'rabbit') { const A = a111(e); if (e.state === 'flee' && was !== 'flee' && !A.flee) { A.flee = true; e.flag111 = 2.6; voice111(e, 'rabbit-thump', { range: 16, vol: .55, cap: '[ a rabbit thumps the ground ]' }); } if (e.state !== 'flee') A.flee = false; if (e.flag111 > 0) e.flag111 -= dt; }
    if (e.type === 'cat111' || e.type === 'shiprat111' || e.type === 'rat72' || e.type === 'rabbit') { const A = a111(e), sp = Math.hypot(e.vx || 0, e.vz || 0), stride = e.type === 'cat111' ? .42 : e.type === 'rat72' ? .2 : e.type === 'rabbit' ? .35 : .12; A.ph += sp * dt / stride; A.sp = sp; }
    if (fauna72(e) || e.type === 'rabbit') calls111(e, dt);
  } catch (err) { ARR111.err = String(err && err.message || err); }
  return r; }; }

/* ---------- 4. bodies: the ship cat, the ship rat, the barrow rat and the rabbit, shaped and painted from life ----------
   Jessie (7 Dec): as much detail as possible; light, shade and lines; replicate how their bodies are really shaped.
   Each animal is lofted from many rings taken from its real proportions (a cat's deep chest, tucked waist and heavy haunch; a
   rat's pear-shaped body, pointed head and naked scaly tail; a rabbit's high round rump, long hind feet and long ears), with
   jointed legs that bend at the real joints (a cat and a rabbit walk on their toes behind, a rat on the whole sole). Coats are
   painted into the mesh: countershading (dark back, pale belly), the cat's mackerel tabby stripes, leg bars, tail rings and the
   "M" on the brow, the rat's grizzled back and pale belly and the rings of scales on its tail, the rabbit's agouti, rusty nape,
   black-rimmed ears and white scut. Their own shader adds the light: the sun with the island's soft wrap, sky fill from above,
   short fur strokes that follow the grain (fading with distance), a sheen across the fur, light glowing through thin ears,
   wet eyes and noses with a sharp highlight, cat eyeshine at night, a back-light on the fur's edge, and an inked line where
   the body turns away, like everything else on the island. */
const FUR111 = { prog: null, fail: false, M: {} };
function furProg111() {
  if (FUR111.prog || FUR111.fail) return FUR111.prog;
  try {
    FUR111.prog = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute vec3 aF;uniform mat4 uVP,uModel;uniform vec3 uCam;varying vec3 vN,vV,vC,vF,vW;varying float vD;
void main(){vec4 wp=uModel*vec4(aPos,1.);vW=wp.xyz;gl_Position=uVP*wp;vN=normalize((uModel*vec4(aNor,0.)).xyz);vV=uCam-wp.xyz;vD=length(vV);vC=aCol;vF=aF;}`,
`precision mediump float;uniform vec4 uColor;uniform vec3 uSkyCol,uSunD,uSunC;uniform float uSkyLevel,uAmb,uSunF,uBL,uShade,uSunUp,uInk,uNight;uniform vec4 uRim,uFlesh,uFlesh2,uPeel;varying vec3 vN,vV,vC,vF,vW;varying float vD;${FOGF}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(vN);vec3 V=normalize(vV);float facing=dot(n,V);if(facing<0.){n=-n;facing=-facing;}
vec3 L=length(uSunD)>.1?normalize(uSunD):normalize(vec3(.4,.8,-.45));float key=uShade*uSunUp;float ndl=dot(n,L);float kind=vF.z;
float fd=dot(vW,uPeel.xyz)+uPeel.w;float fm=uFlesh.a*smoothstep(-.002,.002,fd);float lip=uFlesh.a*(1.-smoothstep(0.,.024,-fd))*step(fd,0.);if(fm>.5)kind=3.;
float fur=1.-step(.5,kind);float near=1.-smoothstep(2.5,9.,vD);
vec2 g=vec2(vF.x*160.,vF.y*100.);vec2 cell=floor(g);float r=h21(cell);vec2 f=fract(g);
float stroke=fur*near*step(.38,r)*smoothstep(0.,.2,f.x)*(1.-smoothstep(.6,1.,f.x))*(1.-smoothstep(.05,.3,abs(f.y-.5+(r-.5)*.5)));
float grain=mix(1.,.94+.12*h21(floor(vec2(vF.x*260.,vF.y*170.))),fur*near);
vec3 alb=vC*uColor.rgb*grain*(1.-stroke*.3)+vC*uColor.rgb*fur*near*.08*step(.95,r)*smoothstep(.3,.0,abs(f.x-.4));
if(uFlesh.a>0.){float mv=.86+.26*sin(vW.x*95.+sin(vW.z*61.+vW.y*40.)*2.4)*sin(vW.y*73.+vW.z*35.);float fas=smoothstep(.9,1.,abs(sin(vW.z*52.+vW.x*21.+sin(vW.y*30.))));float spot=step(.985,h21(floor(vW.xz*260.)));
vec3 fl=mix(uFlesh.rgb*mv,uFlesh2.rgb,fas*uFlesh2.a);fl=mix(fl,vec3(.42,.04,.05),spot*.8);alb=mix(alb,fl,fm);alb=mix(alb,alb*.55+vec3(.06,.05,.05),lip*.85);}
float d=clamp((ndl+.35)/1.35,0.,1.);float s=.46+.54*d*key+.26*(1.-key)*(n.y*.5+.5);
vec3 hemi=mix(vec3(.72,.66,.58),vec3(1.04,1.04,1.07),n.y*.5+.5);
vec3 lit=max(uSkyCol*uSkyLevel*uSunF,vec3(.8,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL;if(kind>2.5&&kind<3.5)lit=mix(lit,vec3(dot(lit,vec3(.30,.59,.11)))*vec3(1.14,.98,.89),.82);/* raw flesh keeps its red in the shade: red light travels about in it, blue is swallowed */
vec3 H=normalize(L+V);float skin=step(3.1,kind)*step(kind,3.4),dew=0.,dw2=0.;if(skin>.5){dew=vn2(vF.xy*34.);dw2=vn2(vF.yx*61.+7.);}/* the flesh side of a hide: damp in places, never one long streak */float nh=max(dot(normalize(n+skin*vec3(dew-.5,0.,dw2-.5)*.34),H),0.);
float spec=(skin>.5?pow(nh,30.)*(.03+.36*dew*dw2):kind>2.5?pow(nh,110.)*2.2+pow(nh,12.)*.12:kind>.5&&kind<1.5?pow(nh,28.)*.22:pow(nh,9.)*.08*fur)*max(key,.25);
float thru=(kind>1.5&&kind<2.5)?pow(max(0.,dot(-V,L)),2.)*.9*key+max(0.,-ndl)*.35*key:0.;
float edge=pow(1.-facing,2.2);float rimL=edge*(.12+.55*uRim.w)*fur*max(0.,dot(n,normalize(uRim.xyz+vec3(0.,.0001,0.))))+edge*.1*fur*key*max(0.,ndl);
vec3 c=alb*lit*s*hemi*mix(vec3(1.),uSunC,d*key*.6)+lit*spec+alb*lit*thru*vec3(1.,.5,.42)+lit*rimL*mix(vC,vec3(1.),.35);
if(kind>3.5)c+=vec3(.5,.9,.35)*uNight*pow(facing,5.)*1.6;
float ink=smoothstep(.24,.07,facing)*uInk*(kind>2.5?.4:1.);c=mix(c,vec3(.055,.045,.04),ink*.88);
gl_FragColor=vec4(post(c,vD),uColor.a);}`);
  } catch (err) { FUR111.fail = true; ARR111.err = 'fur shader: ' + (err && err.message); }
  return FUR111.prog;
}
/* --- mesh building: rings lofted along an axis, smoothed, with per-vertex colour and fur coordinates --- */
const sst111 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix111 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul111 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
function hash111(x, y, z) { let h = Math.imul((x | 0) * 73856093 ^ (y | 0) * 19349663 ^ (z | 0) * 83492791, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h >>> 8) / 16777216; }
function noise111(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz); const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash111(X, Y, Z), hash111(X + 1, Y, Z), u), L(hash111(X, Y + 1, Z), hash111(X + 1, Y + 1, Z), u), v), L(L(hash111(X, Y, Z + 1), hash111(X + 1, Y, Z + 1), u), L(hash111(X, Y + 1, Z + 1), hash111(X + 1, Y + 1, Z + 1), u), v), w); }
function smoothRings111(R, sub) { if (R.length < 3 || sub < 2) return R; const out = [], keys = Object.keys(R[0]).filter(k => typeof R[0][k] === 'number');
  for (let i = 0; i < R.length - 1; i++) for (let s = 0; s < sub; s++) { const t = s / sub, p0 = R[Math.max(0, i - 1)], p1 = R[i], p2 = R[i + 1], p3 = R[Math.min(R.length - 1, i + 2)], o = {};
    for (const k of keys) { const a = p0[k] ?? p1[k], b = p1[k] ?? 0, c = p2[k] ?? b, d = p3[k] ?? c; o[k] = .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t); }
    out.push(o); }
  out.push(Object.assign({}, R[R.length - 1])); return out; }
/* axis 'z': rings {t, rx, ry, cx, cy, bot (scales the lower half), top}; axis 'y': rings {t, rx, rz, cx, cz, back (scales +z half)} */
let LOFTK111 = 1; /* fur length: radii grow for a longhaired coat while its parts are built */
function loft111(V, rings, axis, seg, colF, kind, sub) {
  if (LOFTK111 !== 1) rings = rings.map(r => Object.assign({}, r, { rx: r.rx * LOFTK111, ry: r.ry != null ? r.ry * LOFTK111 : r.ry, rz: r.rz != null ? r.rz * LOFTK111 : r.rz }));
  const R = smoothRings111(rings, sub || 3), S = seg, P = [], Nn = [];
  const pt = (r, a) => { const c = Math.cos(a), s = Math.sin(a);
    if (axis === 'z') { const ry = s < 0 ? r.ry * (r.bot || 1) : r.ry * (r.top || 1); return [(r.cx || 0) + c * r.rx, (r.cy || 0) + s * ry, r.t]; }
    const rz = s > 0 ? r.rz * (r.back || 1) : r.rz; return [(r.cx || 0) + c * r.rx, r.t, (r.cz || 0) + s * rz]; };
  for (const r of R) { const row = []; for (let j = 0; j <= S; j++) row.push(pt(r, j / S * Math.PI * 2)); P.push(row); }
  const ctr = r => axis === 'z' ? [r.cx || 0, r.cy || 0, r.t] : [r.cx || 0, r.t, r.cz || 0];
  for (let i = 0; i < R.length; i++) { const row = []; for (let j = 0; j <= S; j++) { const jl = (j - 1 + S) % S, jr = (j + 1) % S, a = P[i][jr], b = P[i][jl], c = P[Math.max(0, i - 1)][j % S], d = P[Math.min(R.length - 1, i + 1)][j % S];
    const tx = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ty = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; let n = [tx[1] * ty[2] - tx[2] * ty[1], tx[2] * ty[0] - tx[0] * ty[2], tx[0] * ty[1] - tx[1] * ty[0]];
    const C = ctr(R[i]), p = P[i][j]; if (n[0] * (p[0] - C[0]) + n[1] * (p[1] - C[1]) + n[2] * (p[2] - C[2]) < 0) n = n.map(v => -v); const l = Math.hypot(...n) || 1; row.push(n.map(v => v / l)); } Nn.push(row); }
  const along = [0]; for (let i = 1; i < R.length; i++) { const a = ctr(R[i - 1]), b = ctr(R[i]); along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const tot = along[along.length - 1] || 1;
  const put = (i, j) => { const p = P[i][j], n = Nn[i][j], r = R[i], rr = axis === 'z' ? (r.rx + r.ry) * .5 : (r.rx + r.rz) * .5, a = j / S * Math.PI * 2; const c = colF(p, n, along[i] / tot, a, along[i]); V.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], along[i], a * rr, c[3] ?? kind); };
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < S; j++) for (const [q, w] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) put(q, w);
  for (const [i, sg] of [[0, -1], [R.length - 1, 1]]) { const r = R[i]; if (r.rx < .0015) continue; const C = ctr(r), nn = axis === 'z' ? [0, 0, sg] : [0, sg, 0], cc = colF(C, nn, i ? 1 : 0, 0, along[i]);
    for (let j = 0; j < S; j++) for (const p of [C, P[i][j], P[i][j + 1]]) V.push(p[0], p[1], p[2], nn[0], nn[1], nn[2], cc[0], cc[1], cc[2], along[i], 0, cc[3] ?? kind); }
  return V;
}
function ell111(V, c, r, seg, ring, colF, kind) {
  if (LOFTK111 !== 1) r = r.map(v => v * LOFTK111);
  const p = (i, j) => { const th = Math.PI * i / ring, ph = Math.PI * 2 * j / seg, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], n = [d[0] / r[0], d[1] / r[1], d[2] / r[2]], l = Math.hypot(...n) || 1;
    return [[c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]], n.map(v => v / l), th * (r[0] + r[1]) * .5, ph * (r[0] + r[2]) * .5]; };
  for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) { const [P2, N2, u, v] = q[k], cc = colF(P2, N2, i / ring, j / seg * 6.283, u); V.push(...P2, ...N2, cc[0], cc[1], cc[2], u, v, cc[3] ?? kind); } }
  return V;
}
function buf111(V) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); return { b, n: V.length / 12 }; }
function part111(fn) { const V = []; fn(V); return buf111(V); }
const solid111 = (c, kind) => () => kind == null ? c : [c[0], c[1], c[2], kind];
/* --- drawing with the fur shader --- */
function furBegin111(e) {
  const pr = furProg111(), F = HU.frame; if (!pr || !F) return false;
  gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aF);
  const sf = sunFrac(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z));
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, F.sk.sc); gl.uniform1f(pr.u.uSkyLevel, F.sk.lvl); gl.uniform1f(pr.u.uAmb, F.amb); gl.uniform1f(pr.u.uSunF, sf); gl.uniform1f(pr.u.uBL, 0);
  if (pr.u.uInk) gl.uniform1f(pr.u.uInk, (S.drawn84 === 'off' || S.drawn84 === false) ? .55 : 1); if (pr.u.uNight) gl.uniform1f(pr.u.uNight, Math.max(0, 1 - skyDay() * 1.6));
  setFogU(pr, F.fogNear, F.fogFar, F.fogCol); try { bodyLightU(pr, e.x, e.z, { vp: mVP, sunF: sf }); } catch (_) { }
  return true;
}
function fd111(W, mesh, tint) { const pr = FUR111.prog; gl.uniformMatrix4fv(pr.u.uModel, false, W); const t = tint || [1, 1, 1]; gl.uniform4f(pr.u.uColor, t[0], t[1], t[2], 1); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b);
  gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(pr.a.aF, 3, gl.FLOAT, false, 48, 36); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }
/* a jointed limb: segments hang down local -y; each joint turns about x by the given net angle (positive swings the foot forward, -z) */
function limb111(B, at, segs, lens, net, tint) { let T = mM(B, mT(at[0], at[1], at[2]), mRx(net[0])); for (let i = 0; i < segs.length; i++) { if (i) T = mM(T, mT(0, -lens[i - 1], 0), mRx(net[i] - net[i - 1])); if (segs[i]) fd111(T, segs[i], tint); } return mM(T, mT(0, -lens[lens.length - 1], 0), mRx(-net[net.length - 1])); }
function chain111(B, segs, lens, bends, tint) { let T = B; for (let i = 0; i < segs.length; i++) { fd111(T, segs[i], tint); T = mM(T, mT(0, -lens[i], 0), mRx(bends[i][0]), mRz(bends[i][1])); } return T; }

/* ===== the ship cat ===== feral house cat, about 46 cm head and body, a 28 cm tail, 25 cm at the shoulder */
const CATCOAT111 = [
  { name: 'brown mackerel tabby', base: [.4, .33, .24], stripe: [.085, .066, .05], belly: [.66, .58, .45], k: 1, white: 0, nose: [.6, .34, .32], eye: [.66, .62, .2] },
  { name: 'black', base: [.06, .055, .05], stripe: [.035, .032, .03], belly: [.085, .078, .072], k: .35, white: 0, nose: [.1, .085, .085], eye: [.78, .62, .12] },
  { name: 'ginger tabby', base: [.74, .44, .2], stripe: [.5, .22, .07], belly: [.88, .72, .52], k: .9, white: 0, nose: [.78, .46, .42], eye: [.74, .56, .14] },
  { name: 'grey tabby and white', base: [.45, .44, .42], stripe: [.13, .13, .14], belly: [.92, .91, .89], k: 1, white: 1, nose: [.75, .5, .5], eye: [.5, .64, .24] },
  { name: 'black and white', base: [.06, .055, .05], stripe: [.04, .036, .032], belly: [.92, .91, .89], k: .2, white: 1, nose: [.72, .5, .5], eye: [.66, .66, .2] },
  { name: 'tortoiseshell', base: [.07, .06, .05], stripe: [.04, .035, .03], belly: [.12, .1, .08], k: .3, white: 0, patch: [.66, .38, .16], nose: [.3, .2, .2], eye: [.74, .56, .14], female: 1 },
  { name: 'calico', base: [.08, .07, .06], stripe: [.05, .045, .04], belly: [.93, .92, .9], k: .2, white: 1, patch: [.78, .46, .2], nose: [.78, .55, .55], eye: [.7, .6, .18], female: 1 },
  { name: 'blue (grey)', base: [.36, .37, .39], stripe: [.3, .31, .33], belly: [.42, .43, .45], k: .4, white: 0, nose: [.36, .36, .4], eye: [.76, .6, .16] },
  { name: 'ginger and white', base: [.74, .44, .2], stripe: [.52, .24, .08], belly: [.93, .92, .9], k: .8, white: 1, nose: [.82, .55, .52], eye: [.72, .58, .16] }];
/* Jessie's strays, from her photos: Mantecas, an old cream longhair (heavy ruff, plumed tail, faint darker shading on the back),
   and Cheto, a slim orange mackerel tabby with clear rings on the tail and a small white patch low on the belly */
const STRAYCAT111 = {
  cream: { name: 'cream longhair', base: [.86, .68, .46], stripe: [.74, .54, .34], belly: [.95, .86, .7], k: .25, white: 0, nose: [.78, .52, .5], eye: [.66, .55, .24], long: 1 },
  tabby: { name: 'orange mackerel tabby', base: [.8, .48, .2], stripe: [.5, .22, .06], belly: [.9, .72, .5], k: 1, white: 0, nose: [.86, .54, .52], eye: [.78, .62, .2], bellyPatch: 1 } };
/* how common each coat is among feral cats (tabbies and blacks the most); ginger cats are mostly toms, tortoiseshells and calicos queens */
const CATCOATW111 = [30, 15, 10, 10, 12, 7, 5, 5, 6];
function catCol111(C, part) {
  return (p, n, u, a, al) => {
    const nz = noise111(p[0] * 60 + 5, p[1] * 60, p[2] * 60), up = sst111(-.45, .3, n[1]);
    let c = mix111(C.belly, C.base, up), st = 0;
    if (part === 'body') {
      st = sst111(.55, .82, Math.sin(p[2] * 96 + nz * 1.5 + p[1] * 10)) * sst111(-.25, .2, n[1]) + sst111(.9, .97, n[1]) * sst111(.17, -.1, p[2]) * .85;
      if (C.white && (p[2] < -.11 && n[1] < .35 || n[1] < -.55)) c = mix111(c, C.belly, sst111(.35, -.2, n[1]) + (p[2] < -.15 ? .8 : 0));
      if (C.bellyPatch && n[1] < -.55 && p[2] > .0 && p[2] < .09) { c = mix111(c, [.95, .92, .86], sst111(-.55, -.8, n[1])); st *= .2; }
    } else if (part === 'neck') { st = sst111(.5, .85, Math.sin(al * 95 + nz * 2)) * sst111(-.3, .4, -n[2] * 0 + n[1] + .2) * .8; if (C.white) c = mix111(c, C.belly, sst111(.0, -.6, n[2] + (n[1] < 0 ? .4 : 0))); }
    else if (part === 'leg') { st = sst111(.45, .8, Math.sin(al * 70 + nz)) * sst111(-.6, .3, n[2] * -1 + n[0] * .3) * .85; }
    else if (part === 'paw') { if (C.white) c = C.belly; }
    else if (part === 'tail') { st = C.long ? 0 : sst111(.25, .65, Math.sin(al * 52)) + sst111(.85, 1, u) * 2; if (C.long) c = mix111(c, C.belly, sst111(.4, 1, u) * .6); } /* a longhair's plume: no rings, paler to the end */
    else if (part === 'head') {
      const fore = p[1] > .012 && p[2] > -.035 && p[2] < .025 && Math.abs(p[0]) < .03, cheek = p[1] < .005 && p[1] > -.02 && Math.abs(p[0]) > .03 && p[2] > -.03;
      if (fore) st = sst111(.4, .8, Math.sin(p[0] * 210 + Math.sin(p[2] * 80) * 1.2)) * sst111(.012, .03, p[1]); /* the M and the brow bars */
      if (cheek) st = Math.max(st, sst111(.75, .95, Math.sin((p[1] - p[2] * .35) * 260)));
      if (p[2] < -.04 || p[1] < -.022) c = mix111(c, C.white ? C.belly : mix111(C.base, C.belly, .6), .75); /* paler muzzle and chin */
    }
    c = mix111(c, C.stripe, Math.min(1, st) * C.k);
    if (C.patch && n[1] > -.5 && part !== 'paw') { const pn = noise111(p[0] * 22 + 7, p[1] * 22, p[2] * 22 + 3); c = mix111(c, C.patch, sst111(.5, .56, pn)); }
    return mul111(c, .93 + .14 * nz);
  };
}
function catBuild111(v) {
  if (FUR111.M['cat' + v]) return FUR111.M['cat' + v]; const C = typeof v === 'string' ? STRAYCAT111[v] : CATCOAT111[v], M = { _x: 'cat', C }, FL = k => { LOFTK111 = C.long ? k : 1; };
  try { FL(1.3);
  M.body = part111(V => loft111(V, [{ t: -.215, rx: .02, ry: .026, cy: .205 }, { t: -.2, rx: .046, ry: .058, cy: .2, bot: 1.1 }, { t: -.165, rx: .062, ry: .076, cy: .196, bot: 1.18 }, { t: -.115, rx: .068, ry: .08, cy: .2, bot: 1.15 }, { t: -.055, rx: .065, ry: .07, cy: .206, bot: 1.02 }, { t: .005, rx: .058, ry: .058, cy: .214, bot: .82 }, { t: .06, rx: .06, ry: .06, cy: .216, bot: .92 }, { t: .11, rx: .066, ry: .067, cy: .214 }, { t: .155, rx: .064, ry: .066, cy: .21 }, { t: .19, rx: .05, ry: .056, cy: .207 }, { t: .214, rx: .026, ry: .03, cy: .207 }, { t: .222, rx: .008, ry: .01, cy: .207 }], 'z', 26, catCol111(C, 'body'), 0, 3));
  M.scap = part111(V => ell111(V, [0, 0, 0], [.017, .013, .034], 12, 7, catCol111(C, 'body'), 0));
  M.haunch = part111(V => ell111(V, [0, -.02, .005], [.026, .05, .042], 14, 8, catCol111(C, 'body'), 0));
  FL(1.7); M.neck = part111(V => loft111(V, [{ t: -.01, rx: .044, rz: .05 }, { t: .03, rx: .04, rz: .044 }, { t: .065, rx: .033, rz: .036 }, { t: .085, rx: .028, rz: .03 }], 'y', 16, catCol111(C, 'neck'), 0, 3));
  if (C.long) { FL(1.9); M.ruff = part111(V => ell111(V, [0, 0, 0], [.05, .04, .046], 16, 9, catCol111(C, 'neck'), 0, .18, 9)); } /* the longhair's ruff, a mane round the neck and chest */
  FL(1.12); M.head = part111(V => loft111(V, [{ t: .036, rx: .016, ry: .016, cy: .004 }, { t: .028, rx: .034, ry: .033, cy: .004 }, { t: .012, rx: .045, ry: .04, cy: .002 }, { t: -.008, rx: .05, ry: .04, cy: -.006, bot: 1.08 }, { t: -.026, rx: .044, ry: .034, cy: -.011, bot: 1.05 }, { t: -.042, rx: .031, ry: .025, cy: -.016 }, { t: -.053, rx: .022, ry: .019, cy: -.019 }, { t: -.06, rx: .012, ry: .011, cy: -.02 }, { t: -.063, rx: .003, ry: .003, cy: -.02 }], 'z', 22, catCol111(C, 'head'), 0, 3));
  FL(1); M.pad = part111(V => ell111(V, [0, 0, 0], [.012, .01, .011], 10, 6, () => C.white ? C.belly : mix111(C.base, C.belly, .7), 0));
  M.chin = part111(V => ell111(V, [0, 0, 0], [.012, .008, .013], 10, 6, () => C.white ? C.belly : mix111(C.base, C.belly, .55), 0));
  M.nose = part111(V => ell111(V, [0, 0, 0], [.0075, .0055, .004], 10, 6, () => [...C.nose, 3], 3));
  M.lid = part111(V => ell111(V, [0, 0, 0], [.0125, .0108, .006], 12, 7, () => [.05, .04, .035, 1], 1));
  M.iris = part111(V => ell111(V, [0, 0, 0], [.0105, .0093, .0055], 14, 8, () => [...C.eye, 4], 4));
  M.pupil = part111(V => ell111(V, [0, 0, 0], [.0021, .0078, .0024], 8, 6, () => [.01, .01, .01, 3], 3));
  M.ear = part111(V => loft111(V, [{ t: 0, rx: .019, rz: .007, cz: .002 }, { t: .014, rx: .015, rz: .006, cz: 0 }, { t: .028, rx: .009, rz: .004, cz: -.002 }, { t: .038, rx: .003, rz: .002, cz: -.002 }, { t: .041, rx: .0005, rz: .0005, cz: -.002 }], 'y', 14,
    (p, n) => { const inner = n[2] < -.2 && Math.abs(p[0]) < .012 * (1 - p[1] / .045); return inner ? [.82, .62, .58, 2] : [...mix111(C.base, C.stripe, .25 * C.k), 2]; }, 2, 3));
  M.whisk = part111(V => loft111(V, [{ t: 0, rx: .0007, rz: .0007 }, { t: .045, rx: .0002, rz: .0002 }], 'y', 4, () => [.95, .93, .88, 1], 1, 1));
  const legC = catCol111(C, 'leg'); FL(1.22);
  M.upperF = part111(V => loft111(V, [{ t: .02, rx: .026, rz: .032 }, { t: -.02, rx: .022, rz: .026 }, { t: -.07, rx: .016, rz: .019 }, { t: -.1, rx: .014, rz: .015 }], 'y', 14, legC, 0, 3));
  M.foreF = part111(V => loft111(V, [{ t: .008, rx: .015, rz: .016 }, { t: -.04, rx: .012, rz: .013, back: 1.2 }, { t: -.09, rx: .009, rz: .01 }, { t: -.105, rx: .01, rz: .011 }], 'y', 12, legC, 0, 3));
  M.thigh = part111(V => loft111(V, [{ t: .025, rx: .03, rz: .04, back: 1.2 }, { t: -.02, rx: .028, rz: .036, back: 1.3 }, { t: -.06, rx: .019, rz: .024 }, { t: -.09, rx: .014, rz: .016 }], 'y', 14, legC, 0, 3));
  M.shin = part111(V => loft111(V, [{ t: .006, rx: .014, rz: .016 }, { t: -.04, rx: .011, rz: .013, back: 1.25 }, { t: -.095, rx: .008, rz: .009 }], 'y', 12, legC, 0, 3));
  M.meta = part111(V => loft111(V, [{ t: .006, rx: .009, rz: .012, back: 1.4 }, { t: -.03, rx: .008, rz: .009 }, { t: -.065, rx: .0085, rz: .009 }], 'y', 10, legC, 0, 3));
  FL(1.1); M.paw = part111(V => { ell111(V, [0, .006, -.006], [.015, .01, .019], 12, 7, catCol111(C, 'paw'), 0); for (let k = -1.5; k <= 1.5; k++) ell111(V, [k * .0075, .004, -.022], [.0045, .0045, .005], 6, 4, catCol111(C, 'paw'), 0); });
  FL(2.5); M.tail = []; const tc = catCol111(C, 'tail'), n = 9; const plume = j => C.long ? 1 + .55 * Math.sin(Math.PI * Math.min(1, (j + 1.5) / (n + 1))) : 1; for (let i = 0; i < n; i++) { const r0 = (.0155 - i * .0004) * plume(i), r1 = (.0155 - (i + 1) * .0004) * plume(i + 1); M.tail.push(part111(V => loft111(V, [{ t: C.long ? .012 : .004, rx: r0, rz: r0 }, { t: C.long ? -.04 : -.033, rx: r1, rz: r1 }], 'y', 12, (p, nn, u, a, al) => tc(p, nn, (i + u) / n, a, i * .033 + al), 0, 2))); }
  if (C.long) { FL(2.3); M.plume = part111(V => loft111(V, Array.from({ length: 13 }, (_, j) => { const k = j / 12, r = .0155 * (1 + .75 * Math.sin(Math.PI * Math.min(1, k * 1.15 + .08))) * (k > .92 ? (1 - k) / .08 * .8 + .2 : 1); return { t: .01 - k * .3, rx: r, rz: r * 1.08, cz: -k * k * .045 }; }), 'y', 16, (p, nn, u, a, al) => tc(p, nn, Math.min(1, -p[1] / .3), a, al), 0, 3)); } /* one soft plume, not a string of beads */
  FL(C.long ? 2.6 : 1); M.tip = part111(V => ell111(V, [0, -.004, 0], [.012, .016, .012], 10, 6, () => C.long ? C.belly : mix111(C.stripe, C.base, 1 - C.k), 0));
  } finally { LOFTK111 = 1; }
  return FUR111.M['cat' + v] = M;
}
function drawCat111(e, B, down, t) {
  const A = a111(e), v = e.coat111 ?? (e.coat111 = Math.floor(hash111(e.x * 13 | 0, e.z * 7 | 0, 3) * CATCOAT111.length)), M = catBuild111(v), TAU = 6.2832;
  const mode = down ? 'down' : A.mode, sp = A.sp || 0, ph = A.ph || 0, walk = Math.min(1, sp / .5);
  const arch = mode === 'arch', fight = mode === 'fight', play = mode === 'play', young = e.young111 ? 1 : 0;
  const sit = mode === 'sit' || mode === 'groom' || mode === 'slouch', loaf = mode === 'loaf', sprawl = mode === 'sprawl', rest = sit || loaf || sprawl;
  const pitch = mode === 'slouch' ? 1.2 : .8, br = e.breath111 ? Math.sin(t * 1.6) * .012 : 0;
  const crouch = (mode === 'stalk' || mode === 'freeze' || mode === 'wiggle' || play) ? 1 : mode === 'eat' ? .7 : 0, run = mode === 'flee' || mode === 'pounce' || sp > 2.2;
  let body = mM(B, mT(0, -.068 * crouch, 0));
  if (play) body = mM(body, mT(0, Math.max(0, Math.sin(t * 6.5 + (e.seed72 || 0))) * .07, 0), mRx(Math.max(0, Math.sin(t * 6.5 + (e.seed72 || 0))) * -.25));
  if (arch) body = mM(B, mT(0, .03, 0), mRz(Math.sin(t * 1.3) * .02)); /* up on stiff legs, side-on, to look as big as it can */
  if (fight) body = mM(B, mT(0, 0, .15), mRx(.6 + Math.sin(t * 9) * .18), mT(0, .01, -.15), mRz(Math.sin(t * 13 + (e.seed72 || 0)) * .14)); /* rearing up on the hind legs, raking and swatting */
  if (sit) body = mM(B, mT(0, -.16, 0), mT(0, .21, .15), mRx(pitch), mT(0, -.21, -.15)); /* sitting: the body pivots up on the hips, rump on the ground */
  if (loaf) body = mM(B, mT(0, -.15, 0), mS(1, 1 + br, 1)); /* the loaf: legs folded out of sight under the body */
  if (sprawl) body = mM(B, mT(0, .066, 0), mRz(1.5 * (e.side111 || 1)), mT(0, -.205, 0), mS(1, 1 + br, 1 + br)); /* asleep on its side, stretched out */
  if (mode === 'wiggle') body = mM(body, mT(0, 0, .2), mRy(Math.sin(t * 21) * .07), mT(0, 0, -.2));
  if (mode === 'pounce') { const k = Math.sin(Math.min(1, Math.max(0, (.45 - A.t) / .45)) * Math.PI); body = mM(B, mT(0, .02 + k * .12, 0), mRx(.28 - k * .5)); }
  else if (run) body = mM(body, mT(0, Math.abs(Math.sin(ph * Math.PI)) * .035, 0), mRx(Math.sin(ph * TAU) * .1));
  else if (!crouch) body = mM(body, mT(0, Math.abs(Math.sin(ph * TAU)) * .004 * walk, 0), mRz(Math.sin(ph * TAU) * .02 * walk));
  fd111(body, M.body);
  /* legs: walk in lateral sequence (left hind, left fore, right hind, right fore); rotary gallop in a run */
  const P2 = run ? [.08, 0, .55, .48] : [.25, .75, 0, .5], amp = run ? .95 : .42 * walk;
  for (let i = 0; i < 4; i++) {
    const front = i < 2, sd = i % 2 ? 1 : -1, ph2 = (ph + P2[i]) * TAU, swing = Math.sin(ph2) * amp, lift = Math.max(0, Math.cos(ph2)) * (run ? 1 : walk);
    if (front) {
      let n0 = -.34 + swing, n1 = .1 + swing * .55 - lift * .55, n2 = 0;
      if (crouch) { n0 = -1.05 + (mode === 'stalk' ? Math.sin(ph2) * .2 : 0); n1 = .35 + (mode === 'stalk' ? Math.sin(ph2) * .15 : 0); }
      if (mode === 'pounce') { n0 = .9; n1 = 1.25; } if (mode === 'down') { n0 = 1.2; n1 = 1.3; }
      if (sit) { n0 = -pitch + .04; n1 = 0; if (mode === 'slouch' && sd > 0) { n0 = .5; n1 = 1.9; } } if (loaf) { n0 = 1.45; n1 = -1.5; } if (sprawl) { n0 = .95 + (sd > 0 ? .25 : 0); n1 = .15; }
      if (arch) { n0 = -.12; n1 = .04; } if (fight) { n0 = 1.25 + Math.sin(t * 15 + sd * 1.9) * .85; n1 = .5 + Math.sin(t * 15 + sd * 1.9 + 1) * .4; }
      const at = [sd * .036, .214, -.135], scapY = crouch * .014 + Math.max(0, -swing) * .01;
      fd111(mM(body, mT(sd * .03, .262 + scapY, -.128), mRx(-.25 + swing * .4)), M.scap);
      const end = limb111(body, at, [M.upperF, M.foreF], [.1, .105], [n0, n1]); fd111(mM(end, mRx(n2 - lift * .6)), M.paw);
    } else {
      let n0 = .55 + swing, n1 = -.72 + swing * .4 - lift * .7, n2 = .06 + swing * .2 + lift * .2;
      if (crouch) { n0 = 1.15 + (mode === 'wiggle' ? Math.sin(t * 21 + i) * .12 : 0); n1 = -1.45; n2 = .35; }
      if (mode === 'pounce') { n0 = -.55; n1 = -.35; n2 = -.25; } if (mode === 'down') { n0 = -1.1; n1 = -1.0; n2 = -1.0; }
      if (sit) { n0 = 1.57 - pitch; n1 = -1.57 - pitch; n2 = 1.57 - pitch; if (mode === 'groom' && sd > 0) { n0 = 2.6 - pitch; n1 = 2.7 - pitch; n2 = 2.7 - pitch; } }
      if (loaf) { n0 = 1.5; n1 = -2.7; n2 = 1.5; } if (sprawl) { n0 = .75 + (sd > 0 ? .3 : 0); n1 = -.9; n2 = .35; }
      if (arch) { n0 = .32; n1 = -.42; n2 = .1; } if (fight) { n0 = .95; n1 = -1.35; n2 = .3; }
      const at = [sd * .038, .222, .14]; fd111(mM(body, mT(sd * .036, .205, .13), mRx(n0 * .5)), M.haunch);
      const end = limb111(body, at, [M.thigh, M.shin, M.meta], [.09, .095, .065], [n0, n1, n2]); fd111(mM(end, mRx(-lift * .5)), M.paw);
    }
  }
  /* tail: up with a hooked tip at ease; low and straight when hunting, only the end twitching; streaming behind in a run */
  const tb = mM(body, mT(0, .222, .205)); let base, curl, wave, fq;
  if (mode === 'pounce' || run) { base = -1.65; curl = -.03; wave = .1; fq = 9; }
  else if (crouch) { base = -1.42; curl = .015; wave = mode === 'freeze' || mode === 'wiggle' ? .22 : .08; fq = mode === 'freeze' ? 12 : 5; }
  else if (mode === 'down') { base = -1.5; curl = 0; wave = 0; fq = 1; }
  else { base = -2.85; curl = .16; wave = .06; fq = 2; }
  if (arch) { base = -2.55; curl = -.06; wave = .03; fq = 3; } if (fight) { base = -1.9; curl = 0; wave = .32; fq = 14; }
  if (play) { base = -2.7; curl = .1; wave = .2; fq = 6; }
  if (sit) { base = -1.57 - pitch + .05; curl = 0; wave = .04; fq = 1.2; } if (loaf || sprawl) { base = -1.62; curl = 0; wave = .02; fq = 1; }
  const wrap = sit || loaf ? .3 : 0; /* resting, the tail wraps round the body */
  const puff = arch || fight ? 1.85 : 1, tl = young ? .7 : 1; /* the fur stands on end: the tail bottle-brushes */
  if (M.plume) { fd111(mM(tb, mRx(base), mRz(Math.sin(t * fq) * wave * .8 + wrap * .6), mRx(curl * .8), mS(puff, young ? .7 : 1, puff)), M.plume); } else { let T = mM(tb, mRx(base)); for (let i = 0; i < M.tail.length; i++) { fd111(mM(T, mS(puff, tl, puff)), M.tail[i]); const k = i / (M.tail.length - 1), tw = (crouch && k < .6) ? .15 : 1; T = mM(T, mT(0, -.033 * tl, 0), mRz(wrap * (k > .15 ? 1 : 0)), mRx(curl * (k > .6 ? 2.4 : .6)), mRz(Math.sin(t * fq - i * .8) * wave * tw * (.3 + k))); } fd111(T, M.tip); }
  /* neck and head: low and level, eyes locked, ears pricked forward on the stalk; down at the meal; ears flat back in flight */
  const na = sit ? (mode === 'groom' ? .4 : -1.57 - (pitch - .8) * .5 + .45) : loaf ? (e.shut111 > .8 ? -.25 : -.75) : sprawl ? -1.35 : mode === 'eat' ? .55 : arch ? -.75 : fight ? -.2 : crouch ? -1.25 : mode === 'pounce' ? -.95 : mode === 'down' ? -1.4 : -.42 + Math.sin(t * .6) * .05;
  const N = mM(body, mT(0, .238, -.17), mRx(na)); fd111(N, M.neck); if (M.ruff) fd111(mM(N, mT(0, .02, -.014)), M.ruff);
  const look = mode === 'groom' ? .75 : A.headYaw != null && (arch || fight || rest) ? A.headYaw : crouch || mode === 'eat' ? 0 : Math.sin(t * .37 + (e.seed72 || 0)) * .35, hk = young ? 1.3 : e.male111 ? 1.07 : 1;
  const Hd = mM(N, mT(0, .085, -.004), mRy(look), mRx(-na - (mode === 'eat' ? 1.0 : .12)), mT(0, .016, 0), mS(hk * (e.male111 ? 1.05 : 1), hk, hk)); fd111(Hd, M.head);
  fd111(mM(Hd, mT(0, -.03, -.036)), M.chin); fd111(mM(Hd, mT(0, -.0115, -.0605), mRx(.35)), M.nose);
  for (const sd of [-1, 1]) {
    fd111(mM(Hd, mT(sd * .0115, -.0205, -.05)), M.pad);
    const Ey = mM(Hd, mT(sd * .0195, .006, -.0385), mRy(-sd * .38)), shut = Math.min(1, e.shut111 || 0); fd111(mM(Ey, mT(0, 0, .0012)), M.lid); fd111(mM(Ey, mS(1, Math.max(.06, 1 - shut * .95), 1)), M.iris);
    const dil = skyDay() < .3 || fight ? 3.2 : crouch || arch ? 2 : 1; if (shut < .7) fd111(mM(Ey, mT(0, 0, -.0045), mS(dil, Math.max(.1, 1 - shut), 1)), M.pupil);
    const flat = mode === 'flee' || arch || fight ? 1 : 0, prick = crouch ? .25 : 0, tw = Math.sin(t * 1.7 + sd * 2.3) > .96 ? .25 : 0;
    fd111(mM(Hd, mT(sd * .024, .028, .006), mRz(-sd * (.32 + flat * .9 - prick * .3)), mRx(-.18 - prick + flat * .9 + tw)), M.ear);
    for (let w = 0; w < 4; w++) fd111(mM(Hd, mT(sd * .016, -.022 - w * .0018, -.052), mRz(-sd * (1.35 + w * .09)), mRx(-.15 + w * .05)), M.whisk);
  }
}

/* ===== the rats: the ship rat (Rattus rattus, about 18 cm and a 21 cm tail) and the island's own barrow rat (a heavier burrower,
   reconstructed after the extinct giant rats: half as big again, stocky, small ears, a shorter, thicker tail) ===== */
const RATCOAT111 = { ship: { back: [.27, .23, .19], tip: [.42, .37, .3], belly: [.62, .58, .5], ear: [.6, .46, .45], foot: [.8, .64, .6], tail: [.34, .29, .28] },
  shipCream: { back: [.33, .26, .19], tip: [.46, .38, .28], belly: [.86, .82, .72], ear: [.62, .48, .46], foot: [.82, .66, .62], tail: [.36, .3, .28], sharp: 1 },
  shipBlack: { back: [.075, .07, .068], tip: [.14, .13, .12], belly: [.2, .19, .18], ear: [.36, .3, .3], foot: [.58, .46, .44], tail: [.2, .18, .18] },
  barrow: { back: [.36, .27, .18], tip: [.52, .42, .3], belly: [.7, .6, .46], ear: [.44, .34, .3], foot: [.62, .5, .44], tail: [.3, .24, .2] } };
function ratCol111(C, part) {
  return (p, n, u, a, al) => {
    const nz = noise111(p[0] * 150, p[1] * 150, p[2] * 150), gr = hash111(p[0] * 900 | 0, p[1] * 900 | 0, p[2] * 900 | 0);
    if (part === 'tail') { const ring = sst111(.72, .95, Math.abs(Math.sin(al * 260))); return [...mul111(C.tail, (.85 + .2 * nz) * (1 - ring * .45)), 1]; }
    if (part === 'foot') return [...C.foot, 1];
    let c = mix111(C.belly, C.back, C.sharp ? sst111(-.12, -.04, n[1]) : sst111(-.4, .05, n[1])); /* the white-bellied form has a sharp line between back and belly */ c = mix111(c, C.tip, gr > .7 ? .5 : 0); /* grizzled guard hairs */
    if (part === 'head' && p[2] < -.035) c = mix111(c, C.foot, sst111(-.035, -.05, p[2]) * .5);
    return mul111(c, .88 + .24 * nz);
  };
}
function ratBuild111(kind) {
  if (FUR111.M['rat' + kind]) return FUR111.M['rat' + kind]; const C = RATCOAT111[kind], big = kind === 'barrow', s = big ? 1.5 : 1, w = big ? 1.15 : 1, M = { _x: 'rat', s, big, C };
  const R = (list, axis) => list.map(r => { const o = Object.assign({}, r); o.t *= s; for (const k of ['rx', 'ry', 'rz', 'cy', 'cz', 'cx']) if (o[k] != null) o[k] *= s * (k === 'rx' ? w : 1); return o; });
  M.body = part111(V => loft111(V, R([{ t: -.092, rx: .01, ry: .012, cy: .04 }, { t: -.078, rx: .022, ry: .024, cy: .042 }, { t: -.055, rx: .028, ry: .03, cy: .045, bot: 1.05 }, { t: -.025, rx: .032, ry: .033, cy: .049 }, { t: .01, rx: .036, ry: .036, cy: .052, bot: 1.08 }, { t: .042, rx: .039, ry: .037, cy: .052, bot: 1.05 }, { t: .068, rx: .036, ry: .034, cy: .05 }, { t: .086, rx: .025, ry: .024, cy: .047 }, { t: .096, rx: .01, ry: .01, cy: .046 }, { t: .099, rx: .002, ry: .002, cy: .046 }]), 'z', 22, ratCol111(C, 'body'), 0, 3));
  M.head = part111(V => loft111(V, R([{ t: .02, rx: .012, ry: .013, cy: .002 }, { t: .012, rx: .02, ry: .02, cy: .002 }, { t: -.004, rx: .021, ry: .019, cy: -.002, bot: 1.1 }, { t: -.022, rx: .016, ry: .014, cy: -.006 }, { t: -.036, rx: .01, ry: .009, cy: -.009 }, { t: -.046, rx: .005, ry: .005, cy: -.011 }, { t: -.05, rx: .0015, ry: .0015, cy: -.011 }]), 'z', 18, ratCol111(C, 'head'), 0, 3));
  M.nose = part111(V => ell111(V, [0, 0, 0], [.0035 * s, .0028 * s, .0025 * s], 8, 5, () => [...mix111(C.foot, [.3, .2, .2], .3), 3], 3));
  M.eye = part111(V => ell111(V, [0, 0, 0], [.0052 * s * (big ? .8 : 1), .0052 * s * (big ? .8 : 1), .0045 * s], 12, 7, () => [.015, .012, .012, 3], 3));
  const er = big ? .65 : 1; M.ear = part111(V => loft111(V, [{ t: 0, rx: .005 * s * er, rz: .0016 * s, cz: .001 }, { t: .007 * s * er, rx: .012 * s * er, rz: .0015 * s, cz: -.001 * s }, { t: .015 * s * er, rx: .014 * s * er, rz: .0014 * s, cz: -.002 * s }, { t: .022 * s * er, rx: .011 * s * er, rz: .0012 * s, cz: -.0015 * s }, { t: .027 * s * er, rx: .004 * s * er, rz: .001 * s }, { t: .028 * s * er, rx: .0005, rz: .0005 }], 'y', 14, () => [...C.ear, 2], 2, 3));
  M.whisk = part111(V => loft111(V, [{ t: 0, rx: .0005, rz: .0005 }, { t: .032 * s, rx: .00015, rz: .00015 }], 'y', 4, () => [.12, .1, .09, 1], 1, 1));
  const fc = ratCol111(C, 'body'), ft = ratCol111(C, 'foot');
  M.thigh = part111(V => loft111(V, [{ t: .008 * s, rx: .014 * s, rz: .02 * s }, { t: -.012 * s, rx: .012 * s, rz: .016 * s }, { t: -.026 * s, rx: .007 * s, rz: .008 * s }], 'y', 12, fc, 0, 3));
  M.shin = part111(V => loft111(V, [{ t: .003 * s, rx: .006 * s, rz: .007 * s }, { t: -.022 * s, rx: .004 * s, rz: .004 * s }], 'y', 10, ft, 1, 2));
  M.foot = part111(V => { loft111(V, [{ t: .004 * s, rx: .004 * s, ry: .003 * s, cy: .002 * s }, { t: -.016 * s, rx: .0055 * s, ry: .0024 * s, cy: .002 * s }, { t: -.032 * s, rx: .006 * s, ry: .002 * s, cy: .0018 * s }, { t: -.036 * s, rx: .002 * s, ry: .001 * s, cy: .0018 * s }], 'z', 10, ft, 1, 2);
    for (let k = -2; k <= 2; k++) loft111(V, [{ t: -.032 * s, rx: .0012 * s, ry: .0012 * s, cx: k * .0026 * s, cy: .0018 * s }, { t: -.039 * s, rx: .0006 * s, ry: .0006 * s, cx: k * .0034 * s, cy: .001 * s }], 'z', 5, ft, 1, 1); });
  M.arm = part111(V => loft111(V, [{ t: .006 * s, rx: .009 * s, rz: .011 * s }, { t: -.02 * s, rx: .005 * s, rz: .006 * s }], 'y', 10, fc, 0, 2));
  M.fore = part111(V => loft111(V, [{ t: .003 * s, rx: .0045 * s, rz: .005 * s }, { t: -.02 * s, rx: .003 * s, rz: .0035 * s }], 'y', 8, ft, 1, 2));
  M.hand = part111(V => { ell111(V, [0, .002 * s, -.004 * s], [.0045 * s, .002 * s, .006 * s], 8, 5, ft, 1); for (let k = -1.5; k <= 1.5; k++) loft111(V, [{ t: -.008 * s, rx: .0009 * s, ry: .0009 * s, cx: k * .0022 * s, cy: .0015 * s }, { t: -.013 * s, rx: .0004 * s, ry: .0004 * s, cx: k * .003 * s, cy: .0008 * s }], 'z', 5, ft, 1, 1); });
  M.tail = []; const n = big ? 9 : 12, segL = (big ? .019 : .018) * (big ? 1.25 : 1), r0 = (big ? .009 : .0062), r1 = (big ? .0035 : .0022), tcol = ratCol111(C, 'tail');
  for (let i = 0; i < n; i++) { const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n; M.tail.push(part111(V => loft111(V, [{ t: .002, rx: a, rz: a }, { t: -segL, rx: b, rz: b }], 'y', 9, (p, nn, u, aa, al) => tcol(p, nn, u, aa, i * segL + al), 1, 2))); }
  M.segL = segL; return FUR111.M['rat' + kind] = M;
}
function drawRat111(e, B, down, t) {
  const A = a111(e), kind = e.type === 'rat72' ? 'barrow' : ['ship', 'shipCream', 'shipBlack'][e.coat111 ?? (e.coat111 = 0)] || 'ship', M = ratBuild111(kind), s = M.s, TAU = 6.2832;
  const box = mode0111(A, down) === 'box', fight = mode0111(A, down) === 'fight', hk = e.young111 ? 1.25 : 1;
  const mode = down ? 'down' : A.mode, sp = A.sp || 0, ph = A.ph || 0, walk = Math.min(1, sp / .3), bound = mode === 'flee' || sp > 1.4;
  /* sitting up the body pivots on the hips nearly upright; a bounding rat arches and stretches; a walking rat keeps its belly low */
  let body = B; const hip = .045 * s;
  if (mode === 'sit' || box) body = mM(B, mT(0, 0, hip), mRx(box ? 1.15 + Math.sin(t * 11) * .08 : 1.0), mT(0, 0, -hip));
  else if (fight) body = mM(B, mT(0, .01 * s, 0), mRz(Math.sin(t * 17 + (e.seed72 || 0)) * .6), mRx(.35 + Math.sin(t * 11) * .2)); /* a rolling, kicking tussle */
  else if (mode === 'down') body = B;
  else if (bound) body = mM(B, mT(0, Math.abs(Math.sin(ph * Math.PI)) * .016 * s, 0), mRx(Math.sin(ph * TAU) * .22));
  else body = mM(B, mT(0, -.004 * s * (1 - walk), 0));
  fd111(body, M.body);
  const P2 = bound ? [0, .06, .5, .56] : [0, .5, .5, 0];
  for (let i = 0; i < 4; i++) {
    const front = i < 2, sd = i % 2 ? 1 : -1, ph2 = (ph + P2[i]) * TAU, g = bound ? 1 : walk, swing = Math.sin(ph2) * (bound ? .9 : .55) * g, lift = Math.max(0, Math.cos(ph2)) * g;
    if (front) { let n0 = -.5 + swing, n1 = .45 + swing * .4 - lift * .4; if (mode === 'sit') { n0 = .9; n1 = 2.2; } if (mode === 'down') { n0 = .5; n1 = .5; }
      if (box) { n0 = 1.5 + Math.sin(t * 13 + sd * 1.6) * .55; n1 = .3; } if (fight) { n0 = 1.2 + Math.sin(t * 19 + sd) * .9; n1 = .8; } /* boxing: up on the hind feet, pushing and cuffing */
      const end = limb111(body, [sd * .016 * s, .04 * s, -.06 * s], [M.arm, M.fore], [.02 * s, .02 * s], [n0, n1]); fd111(mM(end, mRx(mode === 'sit' ? -1.4 : -lift * .5)), M.hand); }
    else { let n0 = .7 + swing, n1 = -.9 + swing * .3 - lift * .5; if (mode === 'sit' || box) { n0 = 1.6; n1 = -1.9; } if (mode === 'down') { n0 = -.6; n1 = -.6; } if (fight) { n0 = .4 + Math.sin(t * 21 + sd) * .9; n1 = -.6; }
      const end = limb111(body, [sd * .024 * s * (M.big ? 1.15 : 1), .042 * s, .05 * s], [M.thigh, M.shin], [.026 * s, .022 * s], [n0, n1]); fd111(mM(end, mRx(mode === 'sit' ? -.6 + 1.0 : -lift * .7 + (bound ? -.4 : 0))), M.foot); }
  }
  /* the tail: near the ground, swaying as it goes; in a sit it lies along the ground behind */
  let T = mM(body, mT(0, .046 * s, .096 * s), mRx(mode === 'sit' || box ? -.55 : -1.5 + (bound ? .12 : 0)));
  for (let i = 0; i < M.tail.length; i++) { fd111(T, M.tail[i]); const k = i / M.tail.length; T = mM(T, mT(0, -M.segL, 0), mRx(mode === 'sit' ? -.12 : (k < .3 ? -.06 : .025)), mRz(Math.sin(t * (bound ? 11 : 3.5) - i * .7) * (mode === 'sit' ? .03 : bound ? .14 : .1))); }
  /* head: sniffing bobs it fast and twitches the nose; up and level when sitting */
  const bob = mode === 'sniff' || mode === 'eat' ? Math.sin(t * 24) * .07 : 0, na = mode === 'sit' || box ? -1.0 : mode === 'eat' ? .5 + bob : bound ? -.05 : -.12 + bob;
  const Hd = mM(body, mT(0, .05 * s, -.09 * s), mRx(-na * .8), mRy(mode === 'sniff' ? Math.sin(t * 3.1) * .3 : 0), mT(0, .004 * s, -.014 * s), mS(hk, hk, hk)); fd111(Hd, M.head);
  const tw = mode === 'sniff' || mode === 'sit' ? 1 + Math.sin(t * 38) * .25 : 1; fd111(mM(Hd, mT(0, -.011 * s, -.0495 * s), mS(tw, tw, 1)), M.nose);
  for (const sd of [-1, 1]) {
    fd111(mM(Hd, mT(sd * .0125 * s, .0055 * s, -.008 * s)), M.eye);
    fd111(mM(Hd, mT(sd * .013 * s, .014 * s, .009 * s), mRz(-sd * .55), mRx(-.15 + (mode === 'flee' ? .9 : 0))), M.ear);
    for (let w = 0; w < 5; w++) fd111(mM(Hd, mT(sd * .005 * s, -.008 * s, -.042 * s), mRz(-sd * (1.25 + w * .12)), mRx(-.35 + w * .14 + Math.sin(t * 30 + w) * .05 * tw)), M.whisk);
  }
}

/* ===== the rabbit (Oryctolagus cuniculus): about 40 cm, high round rump, long hind feet, 8 to 9 cm ears with black rims ===== */
const RABCOAT111 = { back: [.46, .38, .29], tick: [.2, .16, .12], tickL: [.66, .58, .45], belly: [.88, .84, .76], nape: [.66, .42, .22], ear: [.5, .42, .33], earIn: [.78, .62, .56], rim: [.06, .05, .045], scutTop: [.22, .18, .15], scutUnder: [.97, .96, .94] };
/* wild rabbits are agouti, but individuals run sandier or greyer; a few in a hundred are black (melanistic) */
const RABVAR111 = [{ k: [1, 1, 1], w: 55 }, { k: [1.12, 1.05, .92], w: 20 }, { k: [.92, .95, 1.02], w: 20 }, { k: [.22, .21, .21], w: 5, black: 1 }];
function rabCol111(part, v) {
  const C = RABCOAT111, Vv = RABVAR111[v || 0];
  return (p, n, u, a, al) => {
    const nz = noise111(p[0] * 90, p[1] * 90, p[2] * 90), gr = hash111(p[0] * 1100 | 0, p[1] * 1100 | 0, p[2] * 1100 | 0);
    let c = mix111(C.belly, C.back, sst111(-.5, .1, n[1])); c = mix111(c, gr > .6 ? C.tickL : C.tick, gr > .82 || gr < .2 ? .5 : 0); /* agouti ticking */
    if (part === 'neck' && n[1] > -.2 && n[2] > -.3) c = mix111(c, C.nape, .7);
    if (part === 'head') { const eyeRing = Math.hypot(Math.abs(p[0]) - .029, p[1] - .012, p[2] + .02) < .017 && Math.abs(p[0]) > .02; if (eyeRing) c = mix111(c, C.belly, .7); if (p[1] < -.02) c = mix111(c, C.belly, .6); }
    if (part === 'foot') c = mix111(C.belly, C.back, .35);
    if (Vv.black) c = mul111(mix111(c, [.2, .18, .17], .8), 1); else c = [c[0] * Vv.k[0], c[1] * Vv.k[1], c[2] * Vv.k[2]];
    return mul111(c, .93 + .14 * nz);
  };
}
function rabBuild111(v) {
  v = v || 0; if (FUR111.M['rab' + v]) return FUR111.M['rab' + v]; const C = RABCOAT111, M = { _x: 'rabbit111' }, rabCol111v = part => rabCol111(part, v);
  M.body = part111(V => loft111(V, [{ t: -.17, rx: .022, ry: .026, cy: .118 }, { t: -.15, rx: .052, ry: .06, cy: .118, bot: 1.1 }, { t: -.11, rx: .066, ry: .078, cy: .124, bot: 1.1 }, { t: -.05, rx: .074, ry: .088, cy: .135 }, { t: .02, rx: .082, ry: .096, cy: .146 }, { t: .08, rx: .088, ry: .098, cy: .15 }, { t: .13, rx: .082, ry: .088, cy: .146 }, { t: .165, rx: .062, ry: .066, cy: .14 }, { t: .186, rx: .034, ry: .036, cy: .135 }, { t: .196, rx: .008, ry: .01, cy: .135 }], 'z', 26, rabCol111v('body'), 0, 3));
  M.haunch = part111(V => ell111(V, [0, 0, 0], [.03, .058, .072], 14, 8, rabCol111v('body'), 0));
  M.neck = part111(V => loft111(V, [{ t: -.01, rx: .046, rz: .05 }, { t: .03, rx: .04, rz: .042 }, { t: .05, rx: .035, rz: .036 }], 'y', 16, rabCol111v('neck'), 0, 3));
  M.head = part111(V => loft111(V, [{ t: .042, rx: .022, ry: .026, cy: .004 }, { t: .03, rx: .036, ry: .04, cy: .004 }, { t: .008, rx: .043, ry: .045, cy: 0, bot: 1.05 }, { t: -.018, rx: .04, ry: .039, cy: -.008, bot: 1.1 }, { t: -.045, rx: .031, ry: .029, cy: -.015 }, { t: -.064, rx: .022, ry: .021, cy: -.019 }, { t: -.075, rx: .013, ry: .013, cy: -.02 }, { t: -.08, rx: .003, ry: .003, cy: -.02 }], 'z', 22, rabCol111v('head'), 0, 3));
  M.eye = part111(V => ell111(V, [0, 0, 0], [.0105, .012, .011], 14, 8, () => [.05, .03, .02, 3], 3));
  M.nose = part111(V => ell111(V, [0, 0, 0], [.009, .006, .005], 10, 6, () => [.68, .52, .48, 3], 3));
  M.lip = part111(V => ell111(V, [0, 0, 0], [.011, .009, .009], 10, 6, () => C.belly, 0));
  M.ear = part111(V => loft111(V, [{ t: 0, rx: .011, rz: .008, cz: .002 }, { t: .015, rx: .017, rz: .005, cz: -.001 }, { t: .04, rx: .02, rz: .0042, cz: -.003 }, { t: .065, rx: .017, rz: .0035, cz: -.003 }, { t: .082, rx: .01, rz: .003, cz: -.002 }, { t: .09, rx: .003, rz: .002 }, { t: .092, rx: .0005, rz: .0005 }], 'y', 16,
    (p, n) => { const top = sst111(.07, .08, p[1]), edge = sst111(.8, 1, Math.abs(p[0]) / Math.max(.004, .02 * (1 - Math.abs(p[1] - .042) / .06))) * sst111(.04, .075, p[1]); const inner = n[2] < -.3 && Math.abs(p[0]) < .014; let c = inner ? C.earIn : C.ear; c = mix111(c, C.rim, Math.max(top, edge)); return [...c, 2]; }, 2, 3));
  M.whisk = part111(V => loft111(V, [{ t: 0, rx: .0006, rz: .0006 }, { t: .05, rx: .00015, rz: .00015 }], 'y', 4, () => [.86, .84, .8, 1], 1, 1));
  M.scut = part111(V => ell111(V, [0, 0, 0], [.024, .028, .02], 12, 7, (p, n) => mix111(C.scutUnder, C.scutTop, sst111(-.2, .3, n[2] * -1 + n[1] * .3)), 0));
  const lc = rabCol111v('leg'), fc = rabCol111v('foot');
  M.thigh = part111(V => loft111(V, [{ t: .02, rx: .026, rz: .04 }, { t: -.03, rx: .022, rz: .032 }, { t: -.07, rx: .014, rz: .018 }], 'y', 14, lc, 0, 3));
  M.shin = part111(V => loft111(V, [{ t: .006, rx: .013, rz: .016 }, { t: -.075, rx: .008, rz: .01 }], 'y', 10, lc, 0, 2));
  M.hfoot = part111(V => loft111(V, [{ t: .01, rx: .01, ry: .009, cy: .008 }, { t: -.03, rx: .013, ry: .009, cy: .008 }, { t: -.07, rx: .012, ry: .007, cy: .007 }, { t: -.088, rx: .006, ry: .005, cy: .006 }, { t: -.092, rx: .001, ry: .001, cy: .006 }], 'z', 12, fc, 0, 3));
  M.arm = part111(V => loft111(V, [{ t: .01, rx: .016, rz: .02 }, { t: -.05, rx: .009, rz: .011 }], 'y', 10, lc, 0, 2));
  M.fore = part111(V => loft111(V, [{ t: .004, rx: .008, rz: .009 }, { t: -.045, rx: .0065, rz: .007 }], 'y', 10, fc, 0, 2));
  M.paw = part111(V => ell111(V, [0, .004, -.008], [.008, .005, .013], 10, 6, fc, 0));
  return FUR111.M['rab' + v] = M;
}
function drawRabbit111(e, B, down, t, step, walkIn) {
  const M = rabBuild111(e.coat111 || 0), A = a111(e), TAU = 6.2832, sp = A.sp || Math.hypot(e.vx || 0, e.vz || 0), ph = A.ph || 0, d = dist111(e, P.x, P.z);
  const act = e.act111 && !down ? A.mode : null, box = act === 'box', leap = act === 'leap', young = e.young111 ? 1 : 0;
  const flee = e.state === 'flee' || act === 'rout', thump = (e.flag111 || 0) > 2.35, moving = sp > .25 && !box, run = flee || sp > 2.4, alert = !moving && !flee && !box && d < 11 && !down, graze = !moving && !alert && !down && !box;
  const hopK = moving ? Math.sin(Math.min(1, (ph % 1) / .62) * Math.PI) * ((ph % 1) < .62 ? 1 : 0) : 0, hp = ph % 1;
  let body = B;
  if (down) body = B;
  else if (box) body = mM(B, mT(0, 0, .12), mRx(.95 + Math.sin(t * 12) * .06), mT(0, .03, -.12)); /* standing up, cuffing each other */
  else if (leap) body = mM(B, mT(0, Math.abs(Math.sin(t * 5)) * .32, 0), mRy(Math.sin(t * 5) * .9), mRz(Math.sin(t * 2.5) * .3)); /* the vertical leap and twist of a buck fight */
  else if (alert) body = mM(B, mT(0, .0, .12), mRx(.55), mT(0, .015, -.12)); /* up on the haunches, watching */
  else if (moving) body = mM(B, mT(0, hopK * (run ? .13 : .06), 0), mRx((hp < .3 ? .25 : hp < .62 ? -.2 : 0) * (run ? 1.2 : .7)));
  if (thump) body = mM(body, mT(0, .012, .1), mRx(-.12), mT(0, 0, -.1));
  fd111(body, M.body);
  /* hind legs: folded under the haunch at rest with the long foot flat; driving back together on the push; tucked in the air */
  for (const sd of [-1, 1]) {
    let n0 = 1.25, n1 = -2.35, foot = 0;
    if (moving) { if (hp < .3) { const k = hp / .3; n0 = 1.1 - k * 1.8; n1 = -2.2 + k * 1.5; foot = -k * .9; } else if (hp < .62) { n0 = .9; n1 = -2.0; foot = .2; } else { n0 = 1.25; n1 = -2.3; } }
    if (alert || box) { n0 = .85; n1 = -2.0; } if (leap) { n0 = .2 + Math.sin(t * 10) * .4; n1 = -.9; foot = -.4; } if (thump) { n0 = .4; n1 = -1.2; foot = -.4; } if (down) { n0 = -.5; n1 = -.4; }
    fd111(mM(body, mT(sd * .056, .118, .1), mRx(-.25)), M.haunch);
    const end = limb111(body, [sd * .055, .105, .12], [M.thigh, M.shin], [.07, .075], [n0, n1]); fd111(mM(end, mRx(foot), mT(0, -.006, .062)), M.hfoot);
  }
  /* forelegs: under the chest at rest; reaching forward to land in a hop, one a little ahead of the other */
  for (const sd of [-1, 1]) {
    let n0 = .05, n1 = -.05; if (moving) { if (hp > .4) { const k = Math.min(1, (hp - .4) / .3) + (sd > 0 ? .1 : 0); n0 = .9 - k * .9; n1 = .2; } else { n0 = -.6; n1 = .9; } }
    if (alert) { n0 = .6; n1 = .9; } if (box) { n0 = 1.45 + Math.sin(t * 14 + sd * 2.2) * .6; n1 = .25; } if (leap) { n0 = .9; n1 = .6; } if (graze) { n0 = .25; n1 = -.1; } if (down) { n0 = .9; n1 = .2; }
    const end = limb111(body, [sd * .03, .105, -.12], [M.arm, M.fore], [.05, .045], [n0, n1]); fd111(end, M.paw);
  }
  /* the tail: a dark tuft held down at rest; flipped up to show the white underside as it runs */
  fd111(mM(body, mT(0, .16, .19), mRx((e.flag111 || 0) > 0 ? -1.2 : .25)), M.scut);
  /* neck, head and ears */
  const na = graze ? .7 + Math.sin(t * 1.3) * .08 : alert || box ? -.55 : -.2, hk = young ? 1.25 : 1;
  const N = mM(body, mT(0, .16, -.125), mRx(na)); fd111(N, M.neck);
  const Hd = mM(N, mT(0, .05, -.01), mRy(alert ? Math.sin(t * .8) * .4 : 0), mRx(-na + (graze ? .5 : 0)), mT(0, .02, 0), mS(hk, hk, hk)); fd111(Hd, M.head);
  const tw = 1 + Math.sin(t * (graze ? 14 : alert ? 22 : 8)) * .18;
  fd111(mM(Hd, mT(0, -.012, -.077), mS(tw, tw, 1)), M.nose); fd111(mM(Hd, mT(0, -.026, -.066)), M.lip);
  for (const sd of [-1, 1]) {
    fd111(mM(Hd, mT(sd * .031, .012, -.02), mRy(-sd * .2)), M.eye);
    const back = run || box || leap ? 1.25 : alert ? -.1 : moving ? .5 : .3, swiv = alert ? Math.sin(t * 1.1 + sd * 1.7) * .4 : 0;
    fd111(mM(Hd, mT(sd * .013, .036, .022), mRy(swiv), mRz(-sd * (alert ? .08 : .16)), mRx(back), mS(1, young ? .72 : 1, 1)), M.ear);
    for (let w = 0; w < 4; w++) fd111(mM(Hd, mT(sd * .012, -.016, -.07), mRz(-sd * (1.3 + w * .1)), mRx(-.25 + w * .12)), M.whisk);
  }
}
{ const old = buildFauna72; buildFauna72 = function (type) {
  if (FMESH[type]) return FMESH[type];
  if (type === 'cat111' || type === 'shiprat111' || type === 'rat72' || type === 'rabbit') return FMESH[type] = { parts: { _x: type === 'cat111' ? 'cat' : type === 'rabbit' ? 'rabbit111' : 'rat', _o: { len: .4, girth: .1, belly: .2, leg: .2, neck: .1, head: .1, headR: .05 } }, shape: 'quad' };
  return old.apply(this, arguments); }; }
{ const old = drawQuad72; drawQuad72 = function (B, M, coat, dk, e, step, walk, down, t) {
  const x = M && M._x; if (x !== 'cat' && x !== 'rat' && x !== 'rabbit111') return old.apply(this, arguments);
  if (!furBegin111(e)) return; try { const sz = size111(e); if (sz !== 1) B = mM(B, mS(sz, sz, sz)); try { softShadow?.(e.x, e.y, e.z, (x === 'rat' ? .12 : .22) * sz, (x === 'rat' ? .25 : .45) * sz); } catch (_) { }
    if (x === 'cat') drawCat111(e, B, down, t); else if (x === 'rat') drawRat111(e, B, down, t); else drawRabbit111(e, B, down, t, step, walk);
  } catch (err) { ARR111.err = 'draw ' + e.type + ': ' + (err && err.message); } finally { hmBegin(e.x, e.y, e.z); } }; }
/* ---------- 5. what the player can know: the study card and the animals' page ---------- */
{ const old = study72; study72 = function (e) { const r = old.apply(this, arguments); try { const f = fauna72(e); if (f && f.arrival) toast('study111', f.label + ' · ' + f.es + ' · ' + f.kei + ' (a Castilian word). It came on the ships. ' + (e.type === 'cat111' ? 'It hunts the lizards, doves and rats, which never learned to run from it.' : 'It eats seeds, bread and the eggs of birds that nest on the ground.'), 6500); else if (e?.type === 'rabbit') toast('study111', 'Rabbit · conejo · koneho (a Castilian word). The settlers let them go for the hunting. They eat the island\'s own plants to the root.', 6500); } catch (_) { } return r; }; }
{ const old = bestiaryPanel72; bestiaryPanel72 = function () {
  const r = old.apply(this, arguments);
  try { const p = $('#screen .panel'); if (p && !p.querySelector('#arrivals111')) { const era = era111(), S2 = arrivals111(), K = S2.kills || {}, ate = Object.entries(K).filter(([, n]) => n > 0).map(([k, n]) => n + ' ' + (FAUNA72[k]?.label || k).toLowerCase() + (n > 1 ? 's' : '')).join(', ');
    const d = document.createElement('div'); d.id = 'arrivals111'; d.className = 'note';
    d.innerHTML = '<b>Came with the ships</b><p class="small">' + (era === 0 ? 'Nothing yet. The island has no cats, no black rats and no rabbits, and its lizards, doves and auks have never had to run from a hunter on the ground.' : 'Ship cats, ship rats and rabbits. ' + (era >= 2 ? 'In the heir\'s time they are everywhere, and the ember lizards, ground doves, barrow rats and auks are getting hard to find.' : 'They spread out from the colony. Where they go, the island\'s own animals start to thin.')) + '</p>' + (ate ? '<p class="small">Seen taken by ship cats: ' + htmlText67(ate) + '.</p>' : '') + (S2.eggs ? '<p class="small">Auk nests robbed by rats: ' + S2.eggs + '.</p>' : '') + '</p>';
    const act = p.querySelector('#actions70'); p.insertBefore(d, act || null); } } catch (_) { }
  return r; }; }
/* test hook, like the sea's */
window.__wild111 = { era: () => era111(), state: () => ({ running, inMenu, talk: !!IN.on, era: ARR111.era, err: ARR111.err, voices: VOICE111.voices, loaded: Object.keys(VOICE111.buf).filter(k => VOICE111.buf[k]), arrivals: arrivals111() }), spawn: (type, x, z) => { const p = wildSpot110(type, x ?? P.x + 3, z ?? P.z + 3); return p ? spawnMob(type, p.x, p.y, p.z) : null; }, voice: n => voiceBuf111(n),
  place: (type, fwd, side) => { const L = lookDir(), l = Math.hypot(L[0], L[2]) || 1, fx = L[0] / l, fz = L[2] / l, x = P.x + fx * fwd + fz * side, z = P.z + fz * fwd - fx * side, y = surfaceY(x, z); if (!(y > SEA)) return null; ARR111.raw = true; try { const e = spawnMob(type, x, y + .05, z); if (e) e.test111 = true; return e; } finally { ARR111.raw = false; } },
  /* close-up for checking the models: one animal held in a pose, side-on, a short way in front of the camera */
  closeup: (type, mode, d, side, o) => { for (const q of ents) if (q.test111) q.dead = true; let fx = P.x - camEx, fz = P.z - camEz; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; if (d < 1) d *= l; const x = camEx + fx * d + fz * (side || 0), z = camEz + fz * d - fx * (side || 0), y = surfaceY(x, z); ARR111.raw = true; try { const e = spawnMob(type, x, y + .02, z); if (!e) return null; e.test111 = true; e.hold111 = Object.assign({ mode, yaw: Math.atan2(fx, fz) + Math.PI / 2 }, o || {}); if (o && o.coat != null) e.coat111 = o.coat; return true; } finally { ARR111.raw = false; } },
  /* where the held animal is on screen (0..1), for cropping */
  where: () => { const e = ents.find(q => q.test111 && !q.dead); if (!e) return null; const m = mVP, p = [e.x, e.y + .12, e.z, 1], o = [0, 1, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [o[0] / o[2] * .5 + .5, .5 - o[1] / o[2] * .5, Math.hypot(e.x - camEx, e.y - camEy, e.z - camEz)]; },
  cam: () => [camEx, camEy, camEz, P.x, P.z, P.yaw, P.pitch],
  aim: pitch => { P.pitch = pitch; return P.pitch; }, crouch: on => { CB.crouch = !!on; return CB.crouch; },
  near: () => ents.filter(e => !e.dead && (e.test111 || e.type === 'cat111' || e.type === 'shiprat111') && Math.hypot(e.x - P.x, e.z - P.z) < 30).map(e => e.type + ':' + (e.a111?.mode || e.state) + (e.carcass72 ? '(carcass)' : '') + '@' + Math.hypot(e.x - P.x, e.z - P.z).toFixed(1)) };
/* ===================== [WILD ARRIVALS v1.11] END ===================== */
