/* Esmaru 1.4: current soundtrack assets cache only when used; never bulk download the music library at installation. */
/* Esmaru 1.10.1: developer pages and the photo-face library (vendor/face-*) are not pre-downloaded; they cache on first use. */
/* Esmaru 1.3. Versioned offline cache; game saves remain in the existing browser storage. */
const BUILD = 'esmaru-1.14.26-202612280610';
const CACHE = 'esmaru-v' + BUILD.slice('esmaru-'.length);
const CORE = ['./play-esmaru-v110.html', './play-esmaru-v1.html', './images/esmaru-cover-1.0.jpg', './images/loading/loading-1.jpg', './images/loading/loading-2.jpg', './images/loading/loading-3.jpg', './images/loading/loading-4.jpg', './', './index.html', './manifest.json', './mh-data.js', './plant-life.js', './coast-hazards.js', './store.js', './sfx-catalog.js', './sfx-bank.js', './hollow-hearth.js', './neighbourhood-stories.js', './settlement-stories.js', './housing-stories.js', './canoe-motion.js', './dark-path-engine.js', './city-law-engine.js', './tree-law.js', './soundtrack/hearth-score.js', './soundtrack/hearth-sisters.js', './soundtrack/hearth-sisters-voices.js', './soundtrack/hearth-sisters-performances.js', './soundtrack/hearth-cultures.js', './soundtrack/hearth-shared.js', './soundtrack/hearth-production.js', './soundtrack/hearth-instruments.js', './soundtrack/hearth-clarity.js', './soundtrack/hearth-soft-instruments.js', './soundtrack/hearth-hand-drums.js', './soundtrack/hearth-roots.js', './soundtrack/hearth-ground.js', './soundtrack/hearth-foundations.js', './soundtrack/hearth-creator.js', './soundtrack/hearth-raw-instruments.js', './soundtrack/hearth-soundscape.js', './soundtrack/recorded-manifest.js', './soundtrack/hearth-recorded.js', './audio/music/current/manifest.json', './icons/esmaru-180-v1.png', './icons/esmaru-192-v1.png', './icons/esmaru-512-v1.png', './images/opening/01-ruts.jpg', './images/opening/02-stained-gold.jpg', './images/opening/03-charter-thumb.jpg', './images/opening/04-gil-share.jpg', './images/opening/05-sea-chest.jpg', './images/opening/06-seven-hands.jpg', './images/opening/07-green-shoulder.jpg', './images/opening/08-name-taken.jpg', './images/opening/09-to-shore.jpg', './images/opening/10-landfall.jpg', './images/opening/11-willa-door.jpg', './images/opening/12-boat-away.jpg', './images/opening/13-title.jpg'];
/* v106 mantecas: recorded CC0 ambience loops (Jessie's call) precached for offline play; optional, so a missing loop
   never fails the install and the soundscape falls back to its synthesised bed. File names match HearthSoundscape.ambFiles (14 files, 1.49 MB). */
const AMB = ['day-insects', 'night-insects', 'night-frog', 'dawn-chorus', 'bird-robin', 'gulls', 'surf-shingle', 'wind-trees', 'wind-door', 'rain', 'drips-well', 'fire', 'leaves', 'goats', 'activity-foley'].map(name => './audio/amb/' + name + '.mp3').concat(['cat-meow', 'cat-growl', 'rat-nibble', 'rodent-squeak', 'rabbit-thump', 'goat-bleat', 'goat-kid', 'cattle-low', 'pig-grunt'].map(name => './audio/fauna/' + name + '.mp3')); /* v1.11 the animals' own voices */ /* All recorded music, including aftermath cues, caches only on use. */
/* 1.10.1: the page already downloaded its scripts as file.js?hh_build=BUILD, so fetch that same address here and let the
   browser reuse its copy (before, cache:'reload' downloaded the two biggest files a second time on every first visit).
   Everything else is revalidated (a quick "has it changed?" request) rather than downloaded again. */
const EFFECTS = ["./audio/sfx/rooster.mp3","./audio/sfx/quern.mp3","./audio/sfx/breath_blown.mp3","./audio/sfx/horse.mp3","./audio/sfx/goat.mp3","./audio/sfx/hen.mp3","./audio/sfx/donkey.mp3","./audio/sfx/cat.mp3","./audio/sfx/dog.mp3","./audio/sfx/horse-breath.mp3","./audio/sfx/cattle.mp3","./audio/sfx/rabbit-move.mp3","./audio/sfx/rat-feed.mp3","./audio/sfx/step-grass.mp3","./audio/sfx/step-grass-run.mp3","./audio/sfx/step-gravel.mp3","./audio/sfx/step-mud.mp3","./audio/sfx/step-wood.mp3","./audio/sfx/step-stone.mp3","./audio/sfx/step-leaves.mp3","./audio/sfx/hoof.mp3","./audio/sfx/splash-entry.mp3","./audio/sfx/water-hand.mp3","./audio/sfx/underwater.mp3","./audio/sfx/step-sand.mp3","./audio/sfx/step-water.mp3","./audio/sfx/heart.mp3","./audio/sfx/leather-grab.mp3","./audio/sfx/fist-light.mp3","./audio/sfx/fist-heavy.mp3","./audio/sfx/fist-variants.mp3","./audio/sfx/metal.mp3","./audio/sfx/blade.mp3","./audio/sfx/swish.mp3","./audio/sfx/wood-tap.mp3","./audio/sfx/wood-break.mp3","./audio/sfx/hammer.mp3","./audio/sfx/clay-break.mp3","./audio/sfx/clay-tap.mp3","./audio/sfx/stone-impact.mp3","./audio/sfx/page.mp3","./audio/sfx/cricket.mp3","./audio/sfx/insect-buzz.mp3","./audio/sfx/stream.mp3","./audio/sfx/pig.mp3","./audio/sfx/wolf.mp3","./audio/sfx/dove.mp3","./audio/sfx/shearwater.mp3","./audio/sfx/crane.mp3","./audio/sfx/reedhen.mp3","./audio/sfx/owl.mp3","./audio/sfx/eagle.mp3","./audio/sfx/deer.mp3","./audio/sfx/lynx.mp3","./audio/sfx/index.html","./audio/sfx/MANIFEST.json","./audio/sfx/CREDITS.md","./audio/voice/alvaro/quien-anda-ahi.mp3","./audio/voice/alvaro/dios-santo.mp3","./audio/voice/alvaro/adonde-vas.mp3","./audio/voice/alvaro/no-os-acerqueis.mp3","./audio/voice/alvaro/jesus-maria.mp3","./audio/voice/alvaro/ah-mierda.mp3","./audio/voice/alvaro/maldita-sea.mp3","./audio/voice/alvaro/me-cago-en-el-diablo.mp3","./audio/voice/alvaro/cuanta-sangre.mp3","./audio/voice/alvaro/no-quiero-morir.mp3","./audio/voice/alvaro/joder-un-momento.mp3","./audio/voice/alvaro/apenas-puedo-respirar.mp3","./audio/voice/alvaro/maldita-sea-me-muero-de-hambre.mp3","./audio/voice/alvaro/ni-un-maldito-pedazo-de-pan.mp3","./audio/voice/alvaro/no-me-cabe-un-bocado-mas.mp3","./audio/voice/alvaro/joder-voy-a-reventar.mp3","./audio/voice/alvaro/alvaro_general_01.mp3","./audio/voice/alvaro/alvaro_general_02.mp3","./audio/voice/alvaro/alvaro_keilan_01.mp3","./audio/voice/alvaro/alvaro_keilan_02.mp3","./audio/voice/alvaro/alvaro_enslaved_01.mp3","./audio/voice/alvaro/alvaro_enslaved_02.mp3","./audio/voice/alvaro/alvaro_settler_01.mp3","./audio/voice/alvaro/alvaro_settler_02.mp3","./audio/voice/alvaro/alvaro_settler_03.mp3","./audio/voice/alvaro/alvaro_universal_01.mp3","./audio/voice/alvaro/alvaro_universal_02.mp3","./audio/voice/alvaro/alvaro_stab_01.mp3","./audio/voice/alvaro/alvaro_hit_ah.mp3","./audio/voice/alvaro/alvaro_hit_cry.mp3","./audio/voice/alvaro/alvaro_death_scream_01.mp3","./audio/voice/alvaro/alvaro_death_scream_02.mp3","./audio/voice/alvaro/alvaro_death_scream_scared.mp3","./audio/voice/alvaro/alvaro_death_scream_long.mp3","./audio/voice/alvaro/alvaro_pale_01.mp3","./audio/voice/alvaro/alvaro_pale_02.mp3","./audio/voice/alvaro/alvaro_pale_03.mp3","./audio/voice/alvaro/alvaro_pet_01.mp3","./audio/voice/alvaro/alvaro_woke_01.mp3","./audio/voice/alvaro/alvaro_dark_01.mp3","./audio/voice/alvaro/alvaro_blocked_01.mp3","./audio/voice/alvaro/alvaro_fall_01.mp3","./audio/voice/alvaro/alvaro_drink_01.mp3","./audio/voice/alvaro/alvaro_corpse_01.mp3","./audio/voice/alvaro/alvaro_noise_01.mp3","./audio/voice/alvaro/alvaro_escape_01.mp3","./audio/voice/alvaro/alvaro_thorn_madre_01.mp3","./audio/voice/alvaro/alvaro_thorn_island_01.mp3","./audio/voice/alvaro/alvaro_thorn_plant_01.mp3","./audio/voice/alvaro/alvaro_thorn_cry_01.mp3","./audio/voice/alvaro/alvaro_thorn_spines_01.mp3","./audio/voice/alvaro/alvaro_thorn_hiss_01.mp3"];
const coreRequest = url => /\.js$|manifest\.json$/.test(url) && !url.startsWith('./audio/')
  ? new Request(url + '?hh_build=' + BUILD)
  : new Request(url, { cache: 'no-cache' });
/* 1.14.12: one version at a time, always the newest when online (the iPhone Home Screen app kept showing an old title with
   the Dark Path and First Light buttons, and tapping The Story did nothing).
   - Install never fails: a missing file or a full cache (iOS gives a Home Screen app little room, and the old copy was still
     there during the install) used to throw, so the new worker never installed and the old one served its old page forever.
     Old copies are deleted first to make room, and each file is copied on its own.
   - The page, scripts, manifests and model data are fetched from the network first, so the page and the files it reads are
     always the same build; the cache is only the offline fallback. Pictures, sound, video and fonts never change under the
     same name and stay cache-first.
   - The page no longer reloads itself when a new worker takes over (056): it is already the newest page. */
/* Saves live in the same storage as this offline copy. Copies made while playing (character models are about 100 MB) stop
   once the copy would take this origin past 60% of what the browser grants, so a save always has room; a file not copied
   still downloads, it just is not kept for offline play. The page, scripts and data the core list needs are copied at install. */
let roomAt = 0, roomOk = true;
const room = res => {
  if (!(self.navigator && navigator.storage && navigator.storage.estimate)) return Promise.resolve(true);
  const size = +(res.headers.get('content-length') || 0), now = Date.now();
  if (now - roomAt < 4000 && !size) return Promise.resolve(roomOk);
  return navigator.storage.estimate().then(e => { roomAt = now; roomOk = !e.quota || (e.usage || 0) + size < e.quota * .6; return roomOk; }, () => true);
};
const OLD = key => (key.startsWith('hollow-hearth-v') || key.startsWith('esmaru-v')) && key !== CACHE;
const dropOld = () => caches.keys().then(keys => Promise.all(keys.filter(OLD).map(key => caches.delete(key)))).catch(() => {});
self.addEventListener('install', event => {
  event.waitUntil(dropOld().then(() => caches.open(CACHE))
    .then(cache => Promise.all(CORE.map(url => fetch(coreRequest(url)).then(res => res.ok && cache.put(url, res)).catch(() => {})))
      /* the recorded ambience and effects are optional: copied only while there is room left for saves */
      .then(() => Promise.all([...AMB, ...EFFECTS].map(url => fetch(new Request(url, { cache: 'no-cache' })).then(res => res.ok && room(res).then(ok => ok && cache.put(url, res))).catch(() => {})))))
    .catch(() => {})
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => { event.waitUntil(dropOld().then(() => self.clients.claim())); });
self.addEventListener('message', event => { if (event.data === 'skipWaiting') self.skipWaiting(); });
const LIVE = /\.(js|json|html|bin|idx|glb|gltf|astc|ktx2|txt)$/i;
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const u = new URL(req.url), nav = req.mode === 'navigate', sameBuild = u.searchParams.get('hh_build') === BUILD;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const keep = res => { if (res && res.ok && res.type === 'basic') event.waitUntil(room(res).then(ok => ok && cache.put(nav ? './index.html' : req, res.clone())).catch(() => {})); return res; };
    const fallback = async () => (await cache.match(req, { ignoreSearch: true })) || (nav ? await cache.match('./index.html') : null) || Response.error();
    /* this build's own scripts (file.js?hh_build=BUILD) never change: cache-first */
    if (sameBuild) { const hit = await cache.match(req, { ignoreSearch: true }); if (hit) return hit; }
    if (nav || LIVE.test(u.pathname)) {
      try { return keep(await fetch(nav ? new Request(req.url, { cache: 'no-cache' }) : req)); } catch (_) { return fallback(); }
    }
    const hit = await cache.match(req); if (hit) return hit;
    try { return keep(await fetch(req)); } catch (_) { return fallback(); }
  }));
});
