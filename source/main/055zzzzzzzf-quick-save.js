/* =====================================================================================================================
   055zzzzzzzf QUICKSAVE16: the quiet save every half minute no longer stops the picture. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Like I want the game to run extremely smoothly."
   Why: every 25 seconds the island is saved. That took 75 to 122 thousandths of a second in one picture (28 Dec 2026, a Chromebook's
   profile): every block that differs from the island as it was made went into the save as two numbers of a long list, the list was turned
   into text and read back in, a small list was made for each block to put them in order, and the whole save was turned into text four more
   times, twice of them only to see how long it is.
   What: the same save, letter for letter.
     1. the blocks are put in order as plain numbers, and how long the list would have been is counted, not written (011 packEdits66);
     2. a quiet save packs them before anything is turned into text;
     3. whether a save is long enough for the table of looks (028 save112Pack) is known from its length.
   Off with ?quicksave=old. Test: tests/start-and-save.cjs
   ===================================================================================================================== */
HH.quickSave16 = (() => {
  const api = { on: !/[?&]quicksave=old/.test(location.search), packed: 0, early: 0, known: 0, ms: 0, err: null };
  let K = new Float64Array(0), Y = new Uint8Array(0), quiet = false, raw = 0, cut = 0;
  const digits = n => n < 10 ? 1 : n < 100 ? 2 : n < 1e3 ? 3 : n < 1e4 ? 4 : n < 1e5 ? 5 : n < 1e6 ? 6 : n < 1e7 ? 7 : 8;
  const pack0 = api.pack0 = packEdits66; packEdits66 = function (d) {
    cut = 0; if (!api.on) return pack0.apply(this, arguments); if (!d || !Array.isArray(d.edits) || d.edits.length < 256) return d;
    const flat = d.edits, L = flat.length, n = L / 2, all = SX * SY * SZ; if (L % 2) throw Error('Invalid voxel edits');
    if (K.length < n) { K = new Float64Array(Math.ceil(n * 1.3)); Y = new Uint8Array(K.length * 8); }
    let long = L + 1; for (let i = 0; i < L; i += 2) { const id = flat[i], b = flat[i + 1]; if (!Number.isInteger(id) || id < 0 || id >= all || !Number.isInteger(b) || b < 0 || !B[b]) throw Error('Invalid voxel edit'); K[i >> 1] = id * 1024 + b; long += digits(id) + digits(b); }
    const A = K.subarray(0, n); A.sort(); let end = 0, hash = 2166136261, m = 0;
    const put = v => { while (v >= 128) { const q = v & 127 | 128; Y[m++] = q; hash = Math.imul(hash ^ q, 16777619) >>> 0; v = Math.floor(v / 128); } Y[m++] = v; hash = Math.imul(hash ^ v, 16777619) >>> 0; };
    for (let i = 0; i < n;) { const id = Math.floor(A[i] / 1024), b = A[i] - id * 1024; if (id < end) throw Error('Repeated voxel edit'); let k = 1; while (i + k < n && A[i + k] === (id + k) * 1024 + b) k++; put(id - end); put(k); put(b); end = id + k; i += k; }
    let s = ''; for (let i = 0; i < m; i += 16384) s += String.fromCharCode.apply(null, Y.subarray(i, Math.min(m, i + 16384)));
    const edits66 = { codec: 'runs1', n, hash, data: btoa(s) }, now = JSON.stringify(edits66).length + 2; if (now >= long) return d;
    cut = long - now; const packed = { ...d, edits66 }; delete packed.edits; api.packed++; return packed;
  };
  const world0 = packWorld66; packWorld66 = function (d) {
    if (!api.on || !raw) return world0.apply(this, arguments); const p = packEdits66(d); if (raw - cut < SAVE112.threshold && !d.dna112) { api.known++; return p; } try { return save112Pack(p); } catch (_) { return p; } };
  // Move the sort and run encoding off the timer save's frame. Only the voxel
  // pairs can be reused. The actual snapshot and write still happen together,
  // including on pagehide. Never infer equality from size or a hash.
  let ready = null;
  api.reused = 0;
  HH.on('tick:after', function () {
    if (!api.on || !S.phone1202 || saveT > .3 || !running || HH.islandNight?.active) { ready = null; return; }
    if (ready || edits.size < 128 || SLEEP65.simulating) return;
    try {
      const flat = new Array(edits.size * 2);
      let i = 0;
      edits.forEach((block, id) => { flat[i++] = id; flat[i++] = block; });
      const packed = packEdits66({ edits: flat });
      ready = { flat, encoded: packed.edits66 };
    } catch (err) { api.err = String(err).slice(0, 120); }
  }, { id: 'phone-save-prepare', owner: 'codex', order: 99998 });
  function same(a, b) {
    if (!b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  const snap0 = worldSnapshot63;
  worldSnapshot63 = function () {
    const d = snap0.apply(this, arguments);
    if (!quiet) return d;
    quiet = false;
    const prior = ready;
    ready = null;
    try {
      if (prior?.encoded && same(prior.flat, d.edits)) {
        const p = { ...d, edits66: prior.encoded };
        delete p.edits;
        api.early++; api.reused++;
        return p;
      }
      const p = packEdits66(d);
      if (p !== d) api.early++;
      return p;
    } catch (e) { api.err = String(e && e.message || e).slice(0, 120); return d; }
  };
  const write0 = writeSave; writeSave = function (json, encoded) { if (!api.on || encoded || typeof json !== 'string') return write0.apply(this, arguments); raw = json.length; try { return write0.apply(this, arguments); } finally { raw = 0; } };
  const save0 = saveGame; saveGame = function (msg) { if (msg || !api.on) return save0.apply(this, arguments); const t = performance.now(); quiet = true; try { return save0.apply(this, arguments); } finally { quiet = false; api.ms = +(performance.now() - t).toFixed(1); } };
  return api;
})();
window.QUICKSAVE16 = HH.quickSave16;
/* ===================== [QUICK SAVE 16] END ===================== */
