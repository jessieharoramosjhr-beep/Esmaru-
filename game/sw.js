/* Esmaru 1.4: current soundtrack assets cache only when used; never bulk download the music library at installation. */
/* Esmaru 1.10.1: developer pages and the photo-face library (vendor/face-*) are not pre-downloaded; they cache on first use. */
/* Esmaru 1.3. Versioned offline cache; game saves remain in the existing browser storage. */
const BUILD = 'esmaru-1.14.25-202612280604';
const PRINT = '';   /* a fingerprint of this game's content, written by build.py --release: the same content keeps its tag */
const CORE = ['./story/shader-book.json', './play-esmaru-v110.html', './play-esmaru-v1.html', './images/esmaru-cover-1.0.jpg', './images/loading/loading-1.jpg', './images/loading/loading-2.jpg', './images/loading/loading-3.jpg', './images/loading/loading-4.jpg', './', './index.html', './manifest.json', './mh-data.js', './plant-life.js', './coast-hazards.js', './store.js', './sfx-catalog.js', './sfx-bank.js', './hollow-hearth.js', './neighbourhood-stories.js', './settlement-stories.js', './housing-stories.js', './canoe-motion.js', './dark-path-engine.js', './city-law-engine.js', './tree-law.js', './soundtrack/hearth-score.js', './soundtrack/hearth-sisters.js', './soundtrack/hearth-sisters-voices.js', './soundtrack/hearth-sisters-performances.js', './soundtrack/hearth-cultures.js', './soundtrack/hearth-shared.js', './soundtrack/hearth-production.js', './soundtrack/hearth-instruments.js', './soundtrack/hearth-clarity.js', './soundtrack/hearth-soft-instruments.js', './soundtrack/hearth-hand-drums.js', './soundtrack/hearth-roots.js', './soundtrack/hearth-ground.js', './soundtrack/hearth-foundations.js', './soundtrack/hearth-creator.js', './soundtrack/hearth-raw-instruments.js', './soundtrack/hearth-soundscape.js', './soundtrack/recorded-manifest.js', './soundtrack/hearth-recorded.js', './audio/music/current/manifest.json', './icons/esmaru-180-v1.png', './icons/esmaru-192-v1.png', './icons/esmaru-512-v1.png', './images/opening/01-ruts.jpg', './images/opening/02-stained-gold.jpg', './images/opening/03-charter-thumb.jpg', './images/opening/04-gil-share.jpg', './images/opening/05-sea-chest.jpg', './images/opening/06-seven-hands.jpg', './images/opening/07-green-shoulder.jpg', './images/opening/08-name-taken.jpg', './images/opening/09-to-shore.jpg', './images/opening/10-landfall.jpg', './images/opening/11-willa-door.jpg', './images/opening/12-boat-away.jpg', './images/opening/13-title.jpg'];
/* v106 mantecas: recorded CC0 ambience loops (Jessie's call) precached for offline play; optional, so a missing loop
   never fails the install and the soundscape falls back to its synthesised bed. File names match HearthSoundscape.ambFiles (14 files, 1.49 MB). */
const AMB = ['day-insects', 'night-insects', 'night-frog', 'dawn-chorus', 'bird-robin', 'gulls', 'surf-shingle', 'wind-trees', 'wind-door', 'rain', 'drips-well', 'fire', 'leaves', 'goats', 'activity-foley'].map(name => './audio/amb/' + name + '.mp3').concat(['cat-meow', 'cat-growl', 'rat-nibble', 'rodent-squeak', 'rabbit-thump', 'goat-bleat', 'goat-kid', 'cattle-low', 'pig-grunt'].map(name => './audio/fauna/' + name + '.mp3')); /* v1.11 the animals' own voices */ /* All recorded music, including aftermath cues, caches only on use. */
const EFFECTS = ["./audio/sfx/rooster.mp3","./audio/sfx/horse.mp3","./audio/sfx/goat.mp3","./audio/sfx/hen.mp3","./audio/sfx/donkey.mp3","./audio/sfx/cat.mp3","./audio/sfx/dog.mp3","./audio/sfx/horse-breath.mp3","./audio/sfx/cattle.mp3","./audio/sfx/rabbit-move.mp3","./audio/sfx/rat-feed.mp3","./audio/sfx/step-grass.mp3","./audio/sfx/step-grass-run.mp3","./audio/sfx/step-gravel.mp3","./audio/sfx/step-mud.mp3","./audio/sfx/step-wood.mp3","./audio/sfx/step-stone.mp3","./audio/sfx/step-leaves.mp3","./audio/sfx/hoof.mp3","./audio/sfx/splash-entry.mp3","./audio/sfx/water-hand.mp3","./audio/sfx/underwater.mp3","./audio/sfx/step-sand.mp3","./audio/sfx/step-water.mp3","./audio/sfx/heart.mp3","./audio/sfx/leather-grab.mp3","./audio/sfx/fist-light.mp3","./audio/sfx/fist-heavy.mp3","./audio/sfx/fist-variants.mp3","./audio/sfx/metal.mp3","./audio/sfx/blade.mp3","./audio/sfx/swish.mp3","./audio/sfx/wood-tap.mp3","./audio/sfx/wood-break.mp3","./audio/sfx/hammer.mp3","./audio/sfx/clay-break.mp3","./audio/sfx/clay-tap.mp3","./audio/sfx/stone-impact.mp3","./audio/sfx/page.mp3","./audio/sfx/cricket.mp3","./audio/sfx/insect-buzz.mp3","./audio/sfx/stream.mp3","./audio/sfx/pig.mp3","./audio/sfx/wolf.mp3","./audio/sfx/dove.mp3","./audio/sfx/shearwater.mp3","./audio/sfx/crane.mp3","./audio/sfx/reedhen.mp3","./audio/sfx/owl.mp3","./audio/sfx/eagle.mp3","./audio/sfx/deer.mp3","./audio/sfx/lynx.mp3","./audio/sfx/index.html","./audio/sfx/MANIFEST.json","./audio/sfx/CREDITS.md","./audio/voice/alvaro/quien-anda-ahi.mp3","./audio/voice/alvaro/dios-santo.mp3","./audio/voice/alvaro/adonde-vas.mp3","./audio/voice/alvaro/no-os-acerqueis.mp3","./audio/voice/alvaro/jesus-maria.mp3","./audio/voice/alvaro/ah-mierda.mp3","./audio/voice/alvaro/maldita-sea.mp3","./audio/voice/alvaro/me-cago-en-el-diablo.mp3","./audio/voice/alvaro/cuanta-sangre.mp3","./audio/voice/alvaro/no-quiero-morir.mp3","./audio/voice/alvaro/joder-un-momento.mp3","./audio/voice/alvaro/apenas-puedo-respirar.mp3","./audio/voice/alvaro/maldita-sea-me-muero-de-hambre.mp3","./audio/voice/alvaro/ni-un-maldito-pedazo-de-pan.mp3","./audio/voice/alvaro/no-me-cabe-un-bocado-mas.mp3","./audio/voice/alvaro/joder-voy-a-reventar.mp3","./audio/voice/alvaro/alvaro_general_01.mp3","./audio/voice/alvaro/alvaro_general_02.mp3","./audio/voice/alvaro/alvaro_keilan_01.mp3","./audio/voice/alvaro/alvaro_keilan_02.mp3","./audio/voice/alvaro/alvaro_enslaved_01.mp3","./audio/voice/alvaro/alvaro_enslaved_02.mp3","./audio/voice/alvaro/alvaro_settler_01.mp3","./audio/voice/alvaro/alvaro_settler_02.mp3","./audio/voice/alvaro/alvaro_settler_03.mp3","./audio/voice/alvaro/alvaro_universal_01.mp3","./audio/voice/alvaro/alvaro_universal_02.mp3","./audio/voice/alvaro/alvaro_stab_01.mp3","./audio/voice/alvaro/alvaro_hit_ah.mp3","./audio/voice/alvaro/alvaro_hit_cry.mp3","./audio/voice/alvaro/alvaro_death_scream_01.mp3","./audio/voice/alvaro/alvaro_death_scream_02.mp3","./audio/voice/alvaro/alvaro_death_scream_scared.mp3","./audio/voice/alvaro/alvaro_death_scream_long.mp3","./audio/voice/alvaro/alvaro_pale_01.mp3","./audio/voice/alvaro/alvaro_pale_02.mp3","./audio/voice/alvaro/alvaro_pale_03.mp3","./audio/voice/alvaro/alvaro_pet_01.mp3","./audio/voice/alvaro/alvaro_woke_01.mp3","./audio/voice/alvaro/alvaro_dark_01.mp3","./audio/voice/alvaro/alvaro_blocked_01.mp3","./audio/voice/alvaro/alvaro_fall_01.mp3","./audio/voice/alvaro/alvaro_drink_01.mp3","./audio/voice/alvaro/alvaro_corpse_01.mp3","./audio/voice/alvaro/alvaro_noise_01.mp3","./audio/voice/alvaro/alvaro_escape_01.mp3","./audio/voice/alvaro/alvaro_thorn_madre_01.mp3","./audio/voice/alvaro/alvaro_thorn_island_01.mp3","./audio/voice/alvaro/alvaro_thorn_plant_01.mp3","./audio/voice/alvaro/alvaro_thorn_cry_01.mp3","./audio/voice/alvaro/alvaro_thorn_spines_01.mp3","./audio/voice/alvaro/alvaro_thorn_hiss_01.mp3"];
/* 1.14.27 (Jessie, 28 Dec: "The offline version of the game is also not up to date like at all"; docs/IPHONE.md).
   What was wrong: a file loaded while playing was copied only after the page had already read it, which fails without a
   word, so every new face, hair, outfit and voice was missing offline; and each deploy threw the whole copy away.
   How it works now: files.json (made by build.py) lists every file of a build with a fingerprint of its content.
   - One store, "esmaru-files". A file is kept under its path and fingerprint, so an update downloads only what changed,
     and nothing kept can be the wrong version: the fingerprint is checked before it is kept.
   - "now" is the last build of which everything needed to start is here; it is what opens without a signal. A newer build
     is "next" until it is complete, and only then takes over and the old files go. A half-downloaded update never costs
     the working copy.
   - Needed: the core list, and whatever this player has used (faces, voices, films), kept up to date from then on. With
     "the whole game" switched on in Settings, every file.
   - Kept files are served without asking the network, so an installed copy also starts faster.
   - Sound and film are asked for in pieces on an iPhone; a kept file is cut to the piece asked for (206).
   The page (HH.offline16) asks for the filling while a menu is up, never in the middle of play. */
const STORE = 'esmaru-files', scope = new URL(self.registration.scope), at = p => new URL(p.split('/').map(encodeURIComponent).join('/'), scope).href;
const pathOf = u => decodeURIComponent(u.pathname.slice(scope.pathname.length)) || 'index.html', keyOf = (p, h) => at(p) + '?v=' + h, bare = u => { const p = u.replace(/^\.\//, ''); return p || 'index.html'; };
let now = null, next = null, want = new Set(), whole = false, serve = null, following = null, wantT = 0, filling = null, store = null;
const read = async k => { const r = await store.match(at(k)); return r ? r.json() : null; };
const write = (k, v) => store.put(at(k), new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } }));
const ready = (async () => { store = await caches.open(STORE); now = await read('__now'); next = await read('__next'); const w = await read('__want'); if (w) { want = new Set(w.used || []); whole = !!w.whole; } serve = (await read('__serve')) || (now ? 'now' : null); })().catch(() => {});
const list = () => serve === 'next' ? next : serve === 'now' ? now : null;
const setServe = v => { if (serve !== v) { serve = v; write('__serve', v).catch(() => {}); } };
const saveWant = () => write('__want', { used: [...want], whole });
/* a player's saves live in the same storage: copies beyond the core stop at 60% of what the browser grants */
let roomAt = 0, roomLeft = Infinity, full = false;
const room = async size => { if (!(self.navigator && navigator.storage && navigator.storage.estimate)) return true;
  if (Date.now() - roomAt > 5000) { try { const e = await navigator.storage.estimate(); roomLeft = e.quota ? e.quota * .6 - (e.usage || 0) : Infinity; } catch (_) { roomLeft = Infinity; } roomAt = Date.now(); }
  full = size > roomLeft; if (full) return false; roomLeft -= size; return true; };
const print = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-1', buf))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
const CORE_SET = new Set(CORE.map(bare));
async function put(p, L, res) {
  const f = L.files[p]; if (!f) return false; const buf = await res.arrayBuffer(); if (await print(buf) !== f[0]) return false;
  if (!CORE_SET.has(p) && !await room(f[1])) return false;
  const h = new Headers({ 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(buf.byteLength) });
  const save = () => store.put(keyOf(p, f[0]), new Response(buf, { headers: h }));
  try { await save(); } catch (_) { await dropOld(); try { await save(); } catch (_) { return false; } } return true;
}
/* copies made by the versions before this one */
const dropOld = () => caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hollow-hearth-v') || k.startsWith('esmaru-v')).map(k => caches.delete(k)))).catch(() => {});
/* a new page says which build it is: get that build's list */
function follow(build) {
  if (!build) { setServe(null); return Promise.resolve(); } if (now && now.build === build) { setServe('now'); return Promise.resolve(); } if (next && next.build === build) { setServe('next'); return Promise.resolve(); }
  return fetch(at('files.json') + '?hh_build=' + build, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(async L => { if (L && L.build === build && L.files) { next = L; await write('__next', L); setServe('next'); } else setServe(null); }).catch(() => setServe(null));
}
const some = async p => { for (const L of [now, next]) { const f = L && L.files[p], r = f && await store.match(keyOf(p, f[0])); if (r) return r; } const any = await store.match(at(p), { ignoreSearch: true }); return any || await caches.match(at(p), { ignoreSearch: true }); };
async function piece(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || ''); if (!m || res.status !== 200) return res; const b = await res.blob(), n = b.size, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}
async function openPage(req, event) {
  await ready; const p = pathOf(new URL(req.url));
  try {
    const net = fetch(new Request(req.url, { cache: 'no-cache' }));
    /* a signal that is there in name only: after 8 s the kept copy opens instead */
    const res = await (now ? Promise.race([net, new Promise((_, no) => setTimeout(no, 8000))]) : net);
    if (res.ok) { if (p === 'index.html') { const copy = res.clone(); following = copy.text().then(t => follow((/hh_build=(esmaru-[\w.-]+)/.exec(t) || [])[1])); event.waitUntil(following); } return res; }
  } catch (_) {}
  if (p === 'index.html') { following = null; setServe(now ? 'now' : null); }
  return (await some(p)) || (await some('index.html')) || Response.error();
}
function used(p) { if (want.has(p) || CORE_SET.has(p)) return; want.add(p); if (!wantT) wantT = setTimeout(() => { wantT = 0; saveWant().catch(() => {}); }, 3000); }
async function openFile(req, event) {
  await ready; if (following) await following; const p = pathOf(new URL(req.url)), L = list(), f = L && L.files[p];
  if (f) { used(p); const hit = await store.match(keyOf(p, f[0])); if (hit) return piece(req, hit);
    try { const res = await fetch(req, { cache: 'no-cache' }); if (res.status === 200 && res.type === 'basic') { const copy = res.clone(); event.waitUntil(put(p, L, copy).catch(() => {})); } if (res.ok || !now) return res; } catch (_) {}
    const old = await some(p); return old ? piece(req, old) : Response.error(); }
  try { return await fetch(req); } catch (_) { const old = await some(p); return old ? piece(req, old) : Response.error(); }
}
const kept = async () => new Set((await store.keys()).map(r => r.url));
const needed = L => { const s = new Set(CORE_SET); for (const p of want) s.add(p); for (const p of [...AMB, ...EFFECTS]) s.add(bare(p)); if (whole) for (const p in L.files) if (!SKIP.test(p)) s.add(p); return [...s].filter(p => L.files[p]); };
/* pages for making the game, not for playing it */
const SKIP = /^(charlab|pale-lab|files|sw)\.|^soundtrack\/(research|listen)|\/README/;
async function fill(ms, gentle) {
  await ready; if (following) await following; if (filling) return filling;
  return filling = (async () => { const L = next || now; if (!L) return; const end = Date.now() + ms, have = await kept();
    const todo = needed(L).filter(p => !have.has(keyOf(p, L.files[p][0])));
    /* the core first; three at a time in a menu, one in play */
    todo.sort((a, b) => CORE_SET.has(b) - CORE_SET.has(a)); let i = 0;
    const one = async () => { while (i < todo.length && Date.now() < end) { const p = todo[i++]; try { const r = await fetch(at(p) + (/\.js$|\.json$/.test(p) ? '?hh_build=' + L.build : ''), { cache: 'no-cache' }); if (r.ok) await put(p, L, r); } catch (_) {} } };
    await Promise.all(gentle ? [one()] : [one(), one(), one()]);
    /* what is really in the store decides, not what this round managed: a file may have come in by being played */
    const got = await kept();
    if (L === next && [...CORE_SET].every(p => !L.files[p] || got.has(keyOf(p, L.files[p][0])))) { now = next; next = null; await write('__now', now); await store.delete(at('__next')); if (serve === 'next') setServe('now'); await dropOld(); }
    if (L === now) await sweep();
  })().catch(() => {}).finally(() => { filling = null; });
}
/* older versions go once the new one is here */
async function sweep() { const keys = await store.keys(), have = new Set(keys.map(r => r.url)); for (const r of keys) { const u = new URL(r.url), v = u.searchParams.get('v'); if (!v) continue; const f = now.files[pathOf(u)]; if (!f || f[0] !== v && have.has(keyOf(pathOf(u), f[0]))) await store.delete(r); } }
async function status() { await ready; const L = next || now; if (!L) return { build: BUILD, now: null, need: 0, have: 0, needMB: 0, haveMB: 0, whole, allMB: 0 };
  const have = await kept(), N = needed(L); let n = 0, b = 0, B = 0, all = 0; for (const p of N) { const f = L.files[p]; B += f[1]; if (have.has(keyOf(p, f[0]))) { n++; b += f[1]; } } for (const p in L.files) if (!SKIP.test(p)) all += L.files[p][1];
  return { build: L.build, now: now && now.build, need: N.length, have: n, needMB: B / 1048576, haveMB: b / 1048576, whole, full, allMB: all / 1048576 }; }
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('message', event => { const d = event.data, say = v => event.source && event.source.postMessage(v);
  if (d === 'skipWaiting') return self.skipWaiting(); if (!d || !d.offline16) return;
  event.waitUntil((async () => { await ready;
    if (following) await following;
    if (d.build && !(next && next.build === d.build) && !(now && now.build === d.build)) { following = follow(d.build); await following; }
    if (d.used) { const L = next || now; for (const u of d.used) { try { const p = pathOf(new URL(u)); if (L && L.files[p]) used(p); } catch (_) {} } }
    if (d.whole !== undefined) { whole = !!d.whole; await saveWant(); }
    if (d.fill) await fill(d.fill, d.gentle); say({ offline16: await status() }); })().catch(() => {})); });
self.addEventListener('fetch', event => { const req = event.request; if (req.method !== 'GET' || !req.url.startsWith(scope.href)) return; if (/\/(sw\.js|files\.json)$/.test(new URL(req.url).pathname)) return; event.respondWith(req.mode === 'navigate' ? openPage(req, event) : openFile(req, event)); });
