/* Esmaru 1.4: current soundtrack assets cache only when used; never bulk download the music library at installation. */
/* Esmaru 1.10.1: developer pages and the photo-face library (vendor/face-*) are not pre-downloaded; they cache on first use. */
/* Esmaru 1.3. Versioned offline cache; game saves remain in the existing browser storage. */
const BUILD = 'esmaru-1.11.2-202612080422';
const CACHE = 'esmaru-v' + BUILD.slice('esmaru-'.length);
const CORE = ['./play-esmaru-v110.html', './play-esmaru-v1.html', './images/esmaru-cover-1.0.jpg', './', './index.html', './manifest.json', './mh-data.js', './plant-life.js', './hollow-hearth.js', './neighbourhood-stories.js', './settlement-stories.js', './housing-stories.js', './canoe-motion.js', './dark-path-engine.js', './city-law-engine.js', './tree-law.js', './soundtrack/hearth-score.js', './soundtrack/hearth-cultures.js', './soundtrack/hearth-shared.js', './soundtrack/hearth-production.js', './soundtrack/hearth-instruments.js', './soundtrack/hearth-clarity.js', './soundtrack/hearth-soft-instruments.js', './soundtrack/hearth-hand-drums.js', './soundtrack/hearth-roots.js', './soundtrack/hearth-ground.js', './soundtrack/hearth-foundations.js', './soundtrack/hearth-creator.js', './soundtrack/hearth-raw-instruments.js', './soundtrack/hearth-soundscape.js', './soundtrack/recorded-manifest.js', './soundtrack/hearth-recorded.js', './audio/music/current/manifest.json', './icons/esmaru-180-v1.png', './icons/esmaru-192-v1.png', './icons/esmaru-512-v1.png', './images/opening/01-ruts.jpg', './images/opening/02-stained-gold.jpg', './images/opening/03-charter-thumb.jpg', './images/opening/04-gil-share.jpg', './images/opening/05-sea-chest.jpg', './images/opening/06-seven-hands.jpg', './images/opening/07-green-shoulder.jpg', './images/opening/08-name-taken.jpg', './images/opening/09-to-shore.jpg', './images/opening/10-landfall.jpg', './images/opening/11-willa-door.jpg', './images/opening/12-boat-away.jpg', './images/opening/13-title.jpg'];
/* v106 mantecas: recorded CC0 ambience loops (Jessie's call) precached for offline play; optional, so a missing loop
   never fails the install and the soundscape falls back to its synthesised bed. File names match HearthSoundscape.ambFiles (14 files, 1.49 MB). */
const AMB = ['day-insects', 'night-insects', 'night-frog', 'dawn-chorus', 'bird-robin', 'gulls', 'surf-shingle', 'wind-trees', 'wind-door', 'rain', 'drips-well', 'fire', 'leaves', 'goats', 'activity-foley'].map(name => './audio/amb/' + name + '.mp3').concat(['cat-meow', 'cat-growl', 'rat-nibble', 'rodent-squeak', 'rabbit-thump', 'goat-bleat', 'goat-kid', 'cattle-low', 'pig-grunt'].map(name => './audio/fauna/' + name + '.mp3')); /* v1.11 the animals' own voices */ /* All recorded music, including aftermath cues, caches only on use. */
/* 1.10.1: the page already downloaded its scripts as file.js?hh_build=BUILD, so fetch that same address here and let the
   browser reuse its copy (before, cache:'reload' downloaded the two biggest files a second time on every first visit).
   Everything else is revalidated (a quick "has it changed?" request) rather than downloaded again. */
const coreRequest = url => /\.js$|manifest\.json$/.test(url) && !url.startsWith('./audio/')
  ? new Request(url + '?hh_build=' + BUILD)
  : new Request(url, { cache: 'no-cache' });
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => Promise.all(CORE.map(url => fetch(coreRequest(url)).then(res => {
      if (!res.ok) throw new Error('core file ' + url + ' ' + res.status);
      return cache.put(url, res);
    }))).then(() => Promise.all(AMB.map(url => fetch(new Request(url, { cache: 'no-cache' })).then(res => res.ok && cache.put(url, res)).catch(() => {})))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('hollow-hearth-v') || key.startsWith('esmaru-v')) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => { if (event.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const sameBuild = new URL(event.request.url).searchParams.get('hh_build') === BUILD;
    const cached = await cache.match(event.request, { ignoreSearch: event.request.mode === 'navigate' || sameBuild });
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      if (event.request.mode === 'navigate') return await cache.match('./index.html') || Response.error();
      return Response.error();
    }
  }));
});
