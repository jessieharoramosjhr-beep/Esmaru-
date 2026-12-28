/* =====================================================================================================================
   055zzzzz1 NIGHT16: the score of Lisuna's night of the second knock, and of Ralena's memory at supper (23 Dec).
   What: the cues rendered by tools/music/render-night.py (game/audio/music/night/, docs/NIGHT-SCORE.md) play at the
   moments they were written for, in place of the Keilan cue SCORE16 (055zzzzj) would choose:
     the chase after Aulinai in the woods (island mode 'chase', no leg)   woods   "The Last Two Children"
     Aulinai in the ravine (mode 'friend')                                 ravine  "The Smaller Piece"
     the crawl away from the landing (CRAWL16, 055zzzzz, holds the night)  tide, boat, crawl-bed under crawl-tension,
                                                                           rage, sting-light, sting-voice, sting-safe
     the run back through the ravine (the 'lamp' leg)                     run     "Home Before Them"
     Ralena's memory (055zzzl)                                             ralena-main on the memory's own clock,
                                                                           ralena-fight raised with her run and her
                                                                           blows (the memory's force), ralena-letgo
                                                                           from the moment she lets him go
   The look builds with the music: a dark edge round the screen (one fixed layer; only its opacity changes) deepens with
   the dread of the moment, over the chase and with how close the crawl is to being seen, and kicks with the heartbeat
   the crawl plays.
   Every cue plays through MUSICPOOL16 (above): an element unlocked by the first tap, through a Web Audio gain into the
   master bus, so it sounds on an iPhone when the story starts it from the pad, at the level it is given.
   Why: Jessie, 23 Dec: "the music and everything should feel scary as hell", "All of it should feel scary but in its
   own way", "The suspense should build up, especially in the music and the way the game looks", "Use the existing
   keilan music as the base and make her her own music as well" (both Lisuna and Aulinai), and for Ralena's memory,
   music that takes the player "along that fucked up journey".
   Research: docs/NIGHT-SCORE.md. [S] the Keilan cues' own keys (measured: the hearth in D with F sharp, danger and
   grief with F); layered adaptive music and a score locked to a scene's clock; nonlinear analogues in film scores
   (Blumstein, Davitian & Kaye 2010); freezing and a slowing heart under threat (Roelofs et al. 2010). [G] the levels,
   the mapping and the edge.
   Hooks: wraps SCORE16.mix and SCORE16.close; wraps HH.islandNight.begin (the island's mode and leg, read at 4 Hz);
   wraps HH.ralenaMemory.create (the memory's clock, force, released and present, read each frame).
   Save: nothing.
   Frame rules: one pooled media element per cue (streamed, nothing decoded), taken on first use; each frame one gain
   step per cue and no allocation; a cue silent for 3 s is paused and, unless a scene keeps it, goes back to the pool
   after 8 s; the memory's stems are re-seeked only when they drift 0.25 s from its clock.
   ===================================================================================================================== */
/* MUSICPOOL16: the media elements every score cue plays through (NIGHT16 below, and SCORE16, 055zzzzj).
   Why: on an iPhone a media element plays with sound only when its first play() comes inside a touch or a click, and
   a controller press is not one (docs/IPHONE.md: WebKit bug 217675). The night's cues start from the story's own
   clock, mostly on the pad, so they were silent there. As audio libraries do (Howler's HTML5 pool), the first tap or
   click plays a short silence on a pool of elements, which unlocks them; a cue then takes an unlocked element, sets
   its source and plays it whenever it is due. Each element plays through a Web Audio gain into the master bus, so its
   level holds on an iPhone too, where a media element's own volume can't be set from script (it always reads 1).
   Cost: twelve idle elements with a 64-byte silence; a cue's file streams, nothing is decoded into memory. */
const MUSICPOOL16 = (() => {
  const SILENCE = 'data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', SIZE = 12, pool = [];
  // The counts are getters on the object itself: Object.assign would copy their value once.
  const api = { blocked: 0, made: 0,
    get size() { return pool.length; },
    get busy() { let n = 0; for (const p of pool) n += p.busy; return n; },
    get unlocked() { let n = 0; for (const p of pool) n += p.unlocked; return n; } };
  function route(p) {
    if (p.g || typeof AC === 'undefined' || !AC || typeof master === 'undefined' || !master || !AC.createMediaElementSource) return;
    try { const g = AC.createGain(); g.gain.value = 0; const s = AC.createMediaElementSource(p.a); s.connect(g); g.dry16 = true; g.connect(master); p.g = g; p.s = s; p.a.volume = 1; } catch (_) {}
  }
  function entry() {
    const a = new Audio(); a.preload = 'auto';
    const p = { a, g: null, s: null, busy: false, unlocked: false, trying: false, blocked: false };
    route(p); if (!p.g) a.volume = 0;
    pool.push(p); api.made++;
    return p;
  }
  // An element that has played once is allowed to play again (an iPhone asks that the first play be inside a tap).
  function tried(p, r, free) {
    p.trying = true;
    if (r) r.then(() => { p.trying = false; p.unlocked = true; p.blocked = false; if (free && !p.busy) p.a.pause(); })
      .catch(e => { p.trying = false; if (e && e.name === 'NotAllowedError' && !p.unlocked) { p.blocked = true; api.blocked++; } });
  }
  function unlock() {
    try { audioInit(); } catch (_) {}
    if (typeof AC === 'undefined' || !AC) return;
    while (pool.length < SIZE) entry();
    for (const p of pool) {
      route(p);
      if (p.unlocked) continue;
      // A cue taken before the first tap: its play() inside this tap is what lets it sound (a paused one waits).
      if (p.busy) { if (p.blocked || p.trying) { p.blocked = false; try { tried(p, p.a.play(), false); } catch (_) {} } continue; }
      if (p.trying) continue;
      try { p.a.src = SILENCE; tried(p, p.a.play(), true); } catch (_) {}
    }
  }
  for (const ev of ['touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { capture: true, passive: true });
  // A free element, unlocked first; its level starts at 0. src streams from the start.
  function take(src, loop) {
    let p = null;
    for (const q of pool) if (!q.busy && (q.unlocked || !p)) { p = q; if (q.unlocked) break; }
    if (!p) p = entry();
    route(p);
    // A new source ends a pending play of the silence, so the element is free to start the cue.
    p.busy = true; p.trying = false; p.a.loop = !!loop; p.a.src = src;
    if (p.g) p.g.gain.value = 0; else p.a.volume = 0;
    return p;
  }
  function play(p) {
    if (p.blocked || p.a.error || p.trying) return;
    tried(p, p.a.play(), false);
  }
  // Back to the pool: silent, its stream dropped (the silence keeps it unlocked).
  function give(p) {
    if (!p || !p.busy) return;
    p.busy = false; p.blocked = false;
    try { p.a.pause(); p.a.playbackRate = 1; } catch (_) {}
    if (p.g) p.g.gain.value = 0;
    p.a.loop = false;
    try { p.a.src = SILENCE; } catch (_) {}
  }
  return Object.assign(api, { take, play, give, unlock });
})();
const NIGHT16 = { on: true, current: '', owner: '', dread: 0, err: null, made: 0, seeks: 0, starts: 0 };
{
  const N = NIGHT16, BASE = 'audio/music/night/';
  // Level at full volume, before the master bus. The Keilan cues sit at -22.5 LUFS and play at .16 (scenes) to .30
  // (chases) of the volume; these files sit 0 to 3 dB above them (night/manifest.json), and the night is louder.
  const GAIN = { woods: .30, ravine: .2, run: .30, 'crawl-bed': .24, 'crawl-tension': .30, tide: .32, boat: .34, rage: .26,
    'sting-light': .3, 'sting-voice': .3, 'sting-safe': .2, 'ralena-main': .30, 'ralena-fight': .32, 'ralena-letgo': .22 };
  const LOOP = { woods: 1, ravine: 1, run: 1, 'crawl-bed': 1, 'crawl-tension': 1 };
  const BEDS = { woods: ['woods'], ravine: ['ravine'], run: ['run'], crawl: ['crawl-bed', 'crawl-tension'] };
  const DREAD = { woods: .3, ravine: .14, run: .26, crawl: .3 };
  const list = [], byName = Object.create(null);
  let island = null, memory = null, last = performance.now(), poll = 0, duck = 1, duckTo = 1, duckUntil = 0, kick = 0;
  let edge = null, edgeV = -1, shown = 0, bedFor = 0, letgo = false;
  function make(name) {
    let c = byName[name];
    if (c) return c;
    const p = MUSICPOOL16.take(BASE + name + '.m4a', !!LOOP[name]);
    c = { name, p, a: p.a, v: 0, t: 0, rise: 1.4, fall: 1.6, idle: 0, gain: GAIN[name] || .25, one: !LOOP[name], keep: false, seekAt: 0, seeked: false, fails: 0 };
    byName[name] = c; list.push(c); N.made++;
    return c;
  }
  // v: the cue's loudness at full volume. Through the master bus (S.volume * .7) that is a gain of v / .7.
  function level(c, v) {
    c.v = v;
    if (c.p.g) c.p.g.gain.value = v / .7;
    else c.a.volume = Math.max(0, Math.min(1, v * (S.volume || 0)));
  }
  // Load ahead what a scene will need (the boat and the crawl as soon as her tracks reach the water); kept till it ends.
  function warm(names, keep) { for (const n of names) make(n).keep = keep !== false; }
  function release(names) { for (const n of names) { const c = byName[n]; if (c) c.keep = false; } }
  function start(c, at) {
    try { if (Math.abs(c.a.currentTime - at) > .05) c.a.currentTime = at; } catch (_) {}
    MUSICPOOL16.play(c.p); c.idle = 0; N.starts++;
  }
  // The bed: one looping cue (the crawl's two layers start together), cross-faded; '' hands the night back to SCORE16.
  function bed(name, o) {
    name = name || '';
    if (name === N.current) return;
    N.current = name; bedFor = 0;
    const want = BEDS[name] || [];
    for (const k in BEDS) for (const n of BEDS[k]) { const c = byName[n]; if (c && !want.includes(n)) { c.t = 0; c.fall = o?.fall ?? 1.6; } }
    for (const n of want) {
      const c = make(n);
      c.t = n === 'crawl-tension' ? 0 : 1; c.rise = o?.rise ?? 1.4; c.fall = o?.fall ?? 1.6;
      if (c.a.paused || c.v < .01) start(c, 0);
    }
  }
  // A layer's share of its bed (the crawl's tension: how close she is to being seen).
  function layer(name, g) { const c = byName[name]; if (c) c.t = g < 0 ? 0 : g > 1 ? 1 : g; }
  // A one-shot from its top, now.
  function sting(name, o) {
    const c = make(name);
    c.t = o?.level ?? 1; c.rise = o?.rise ?? .02; c.fall = o?.fall ?? .8; level(c, 0); start(c, o?.at || 0);
    return c;
  }
  // Where a cue is (s), or -1: the crawl times the lamps to the instant the tide cue cuts out.
  function time(name) { const c = byName[name]; return c && !c.a.paused ? c.a.currentTime : -1; }
  function cut(name) { const c = byName[name]; if (c) { c.t = 0; level(c, 0); c.a.pause(); } }
  function stopAll(fall) { for (let i = 0; i < list.length; i++) { list[i].t = 0; if (fall) list[i].fall = fall; } N.current = ''; }
  // Everything on the beds drops under a sound that must be heard (the man's voice, her whisper).
  function dip(to, seconds) { duckTo = to; duckUntil = performance.now() + seconds * 1000; }
  function beat(k) { kick = Math.max(kick, k ?? 1); }
  function hold(owner) { N.owner = owner || ''; if (!owner) { N.dread = 0; } }
  function auto() {
    if (N.owner || !island) return;
    if (!HH.islandNight.active) { if (N.current) bed(''); return; }
    const m = island.mode, leg = m === 'chase' ? island.leg : null;
    bed(m === 'chase' ? (leg ? (leg.id === 'lamp' ? 'run' : '') : 'woods') : m === 'friend' ? 'ravine' : '');
  }
  // Ralena's memory: the stems run on its clock; the fight layer rides her force (her push in the run, her blows in the
  // struggle); one held note from the moment she lets him go, gone by the time the struggle ends.
  function warmMemory() {
    letgo = false;
    const m = make('ralena-main'), f = make('ralena-fight'), l = make('ralena-letgo'); m.keep = f.keep = l.keep = true;
    m.rise = .25; m.fall = 2.5; f.rise = .3; f.fall = .9; l.rise = 2.5; l.fall = 3.5;
  }
  // A stem still loading or seeking is left to catch up (seeking it again only restarts the wait). Once it plays, a small
  // drift is taken up by playing up to 6% faster or slower (as a video player keeps its sound on the picture; the pitch
  // holds); past 0.6 s it is put back on the clock, at most once in 1.5 s. A seek that doesn't hold twice (a host that
  // can't serve part of a file) ends the seeking: the stem plays on from where it is rather than stuttering.
  function sync(c, t) {
    const now = performance.now();
    if (c.a.paused) { start(c, t); c.seekAt = now; return; }
    if (c.fails > 1 || c.a.seeking || c.a.readyState < 3) return;
    const d = c.a.currentTime - t, ad = d < 0 ? -d : d;
    const rate = ad < .04 ? 1 : 1 - Math.max(-.06, Math.min(.06, d * .12));
    if (c.a.playbackRate !== rate && (rate === 1 || Math.abs(c.a.playbackRate - rate) > .004)) { try { c.a.playbackRate = rate; } catch (_) {} }
    if (ad > .6 && now - c.seekAt >= 1500) {
      if (c.seeked && ad > 1) c.fails++;
      try { c.a.currentTime = t; } catch (_) {}
      c.seekAt = now; c.seeked = true; N.seeks++;
    } else if (ad < .3) c.seeked = false;
  }
  function follow() {
    const m = memory, main = byName['ralena-main'], fight = byName['ralena-fight'], lg = byName['ralena-letgo'];
    if (!main || !fight || !lg) return;
    const t = m.clock, live = m.started && !m.finished && !m.closed && !document.hidden && t > .05 && t < 91.5;
    if (live) {
      main.t = m.present ? .45 : 1;
      fight.t = t >= 11.65 && t < 69 && m.released < 0 ? Math.min(1, m.force * 1.15) : 0;
      sync(main, t); sync(fight, t);
      if (m.released >= 0 && !letgo) { letgo = true; sting('ralena-letgo', { rise: 2.5, fall: 3.5 }); }
      lg.t = letgo && t < 69 ? 1 : 0;
    } else {
      main.t = fight.t = lg.t = 0;
      if ((m.finished || m.closed) && main.v < .003 && fight.v < .003 && lg.v < .003) { memory = null; main.keep = fight.keep = lg.keep = false; }
    }
  }
  function edges(dt, on) {
    shown += ((on ? N.dread : 0) - shown) * Math.min(1, dt / .9);
    kick *= Math.exp(-dt * 5);
    const v = Math.min(.96, shown * .85 + kick * .22 * (shown > .05 ? 1 : 0));
    const q = Math.round(v * 100) / 100;
    if (q === edgeV) return;
    edgeV = q;
    if (!edge) {
      if (q <= 0) return;
      edge = document.createElement('section'); edge.id = 'night16edge';
      edge.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;will-change:opacity;' +
        'background:radial-gradient(ellipse 78% 72% at 50% 50%,transparent 44%,rgba(4,5,9,.5) 74%,rgba(0,0,0,.94) 100%)';
      document.body.append(edge);
    }
    edge.style.opacity = String(q);
  }
  // Called by 055zzz6 each frame through SCORE16.mix. True while a night cue sounds, so the Keilan cue fades under it.
  function mix() {
    if (!N.on) return false;
    try {
      const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now;
      if ((poll -= dt) <= 0) { poll = .25; auto(); }
      if (memory) follow();
      bedFor += dt;
      if (!N.owner) N.dread = N.current === 'woods' ? DREAD.woods + .18 * Math.min(1, bedFor / 45) : DREAD[N.current] || 0;
      const on = !!S.music && !document.hidden;
      const d = now < duckUntil ? duckTo : 1;
      duck += (d - duck) * Math.min(1, dt / (d < duck ? .07 : .9));
      let sounding = false;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.one && c.a.ended) c.t = 0;
        const target = on ? c.t * c.gain * (c.one ? 1 : duck) : 0;
        const k = Math.min(1, dt / Math.max(.01, target > c.v ? c.rise : c.fall));
        level(c, c.v + (target - c.v) * k);
        if (target > 0 && !c.one && c.a.paused) start(c, c.a.currentTime);
        if (c.v > .003 || target > 0) { sounding = true; c.idle = 0; }
        else if ((c.idle += dt) > 3) {
          if (!c.a.paused) c.a.pause();
          // A cue no scene still needs goes back to the pool after 8 s of silence (the loop then sees the next one).
          if (!c.keep && c.idle > 8) { MUSICPOOL16.give(c.p); delete byName[c.name]; list.splice(i--, 1); }
        }
      }
      edges(dt, HH.islandNight.active);
      return sounding || !!N.current;
    } catch (e) { N.err = e.message; return false; }
  }
  function close() {
    for (const c of list) MUSICPOOL16.give(c.p);
    list.length = 0; for (const k in byName) delete byName[k];
    N.current = N.owner = ''; N.dread = 0; memory = null; island = null; kick = shown = 0; edgeV = -1;
    edge?.remove(); edge = null;
  }
  function debug() {
    const v = {}; for (const c of list) v[c.name] = +c.v.toFixed(3) + (c.a.paused ? ' paused' : ' ' + c.a.currentTime.toFixed(2)) + (c.p.g ? '' : ' element') + (c.p.blocked ? ' blocked' : '') + (c.a.error ? ' error ' + c.a.error.code : '');
    return { bed: N.current, owner: N.owner, dread: +N.dread.toFixed(2), edge: edgeV, memory: !!memory, clock: memory ? +memory.clock.toFixed(2) : null,
      released: memory ? memory.released : null, force: memory ? +memory.force.toFixed(2) : null, mode: island ? island.mode : '', letgo, levels: v, seeks: N.seeks, pool: [MUSICPOOL16.busy, MUSICPOOL16.size, MUSICPOOL16.unlocked, MUSICPOOL16.blocked], err: N.err };
  }
  Object.assign(N, { make, warm, release, bed, layer, sting, time, cut, stopAll, dip, beat, hold, mix, close, debug });
  try {
    if (typeof SCORE16 !== 'undefined' && SCORE16.mix) {
      const mix0 = SCORE16.mix, close0 = SCORE16.close;
      SCORE16.mix = (own, music) => { const n = mix(); return mix0(own, n ? 0 : music); };
      SCORE16.close = () => { close(); close0(); };
    }
    const begin0 = HH.islandNight?.begin;
    if (begin0) HH.islandNight.begin = function (...a) { const isl = begin0.apply(this, a); island = isl; return isl; };
    const create0 = HH.ralenaMemory?.create;
    if (create0) HH.ralenaMemory.create = function (...a) { const m = create0.apply(this, a); try { memory = m; warmMemory(); } catch (_) {} return m; };
  } catch (e) { N.err = e.message; }
}
