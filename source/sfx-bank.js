/* Recorded effects: local-only audio, bounded decoding, no late world events. */
(function (root) {
  'use strict';
  const instances = new WeakMap();
  function create(ctx, catalog = root.HearthSfxCatalog) {
    const cache = new Map(), queue = [], last = new Map();
    let loading = 0, bytes = 0, disposed = false;
    const budget = 12 * 1024 * 1024;
    function trim(protect) {
      for (const [id, a] of [...cache].sort((a, b) => a[1].used - b[1].used)) {
        if (bytes <= budget) break;
        if (id === protect || !a.buffer) continue;
        bytes -= a.bytes; cache.delete(id);
      }
    }
    function pump() {
      while (!disposed && loading < 2 && queue.length) {
        const [id, a] = queue.shift(); loading++;
        const controller = new AbortController(); a.controller = controller;
        const timeout = setTimeout(() => controller.abort(), 15000);
        fetch(catalog.assets[id].file, { signal: controller.signal })
          .then(r => { if (!r.ok) throw Error('SFX ' + r.status); return r.arrayBuffer(); })
          .then(data => new Promise((resolve, reject) => {
            const pending = ctx.decodeAudioData(data, resolve, reject);
            if (pending?.catch) pending.catch(reject);
          }))
          .then(buffer => {
            if (disposed) return;
            a.buffer = buffer; a.bytes = buffer.length * buffer.numberOfChannels * 4;
            a.state = 'ready'; a.used = ctx.currentTime; bytes += a.bytes; trim(id);
          })
          .catch(() => { a.state = 'missing'; a.retry = ctx.currentTime + 30; })
          .finally(() => { clearTimeout(timeout); loading--; a.resolve(); pump(); });
      }
    }
    function load(id) {
      if (disposed || !catalog?.assets[id]) return null;
      let a = cache.get(id);
      if (a?.state === 'missing' && ctx.currentTime >= a.retry) { cache.delete(id); a = null; }
      if (!a) {
        a = { state: 'loading', used: ctx.currentTime, buffer: null, bytes: 0 };
        a.done = new Promise(resolve => { a.resolve = resolve; });
        cache.set(id, a); queue.push([id, a]); pump();
      }
      a.used = ctx.currentTime;
      return a;
    }
    function entries(kind, options = {}) {
      let key = kind;
      if (kind === 'hitBlade') key = options.item === 'axe' ? 'hitAxe' : options.item === 'knife' || options.item === 'dagger' ? 'hitKnife' : kind;
      if (kind === 'block' && options.item && options.item !== 'fist' && options.item !== 'fists') key = options.item === 'jar' ? 'hitClay' : options.item === 'stone' ? 'hitStone' : ['stool', 'log', 'staff', 'club', 'blunt'].includes(options.item) ? 'hitWood' : 'parry';
      if (kind === 'weaponBreak') key = options.item === 'jar' ? 'breakClay' : 'breakWood';
      if (kind === 'hitJar') key = options.broke ? 'breakClay' : 'hitClay';
      if (kind === 'hitFist' && options.heavy) key = 'hitFistHeavy';
      return catalog?.cues[key] || [];
    }
    function prime(kinds) {
      const waits = [];
      for (const key of kinds) for (const id of entries(key)) { const a = load(id); if (a) waits.push(a.done); }
      return Promise.all(waits);
    }
    function pick(kind, options = {}) {
      const ids = entries(kind, options);
      if (!ids.length) return null;
      // Load the whole small variation family; an unloaded event is never replayed later.
      const ready = ids.map(id => [id, load(id)]).filter(([, a]) => a?.buffer);
      if (!ready.length) return null;
      const all = ready.flatMap(([id, a]) => catalog.assets[id].slices.map((slice, i) => ({ id, a, slice, i })));
      // Not the last few again: with five steps to choose from, the same one every other time is heard as a machine.
      let past = last.get(kind); if (!past) last.set(kind, past = []);
      const keep = Math.min(4, Math.floor(all.length / 2)); while (past.length > keep) past.shift();
      const pool = all.filter(v => !past.includes(v.id + ':' + v.i));
      const chosen = (pool.length ? pool : all)[Math.floor(Math.random() * (pool.length || all.length))];
      past.push(chosen.id + ':' + chosen.i);
      return { buffer: chosen.a.buffer, offset: chosen.slice[0], duration: chosen.slice[1], asset: chosen.id };
    }
    return { prime, pick, has: key => entries(key).length > 0,
      dispose() { disposed = true; for (const a of cache.values()) { a.controller?.abort(); a.resolve(); } queue.length = 0; cache.clear(); bytes = 0; },
      get status() { return { bytes, loading, queued: queue.length, assets: Object.fromEntries([...cache].map(([id, a]) => [id, a.state])) }; }
    };
  }
  root.HearthSfxBank = { create, shared(ctx) { let bank = instances.get(ctx); if (!bank) { bank = create(ctx); instances.set(ctx, bank); } return bank; } };
})(globalThis);
