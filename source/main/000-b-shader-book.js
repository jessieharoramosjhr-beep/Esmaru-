/* ===================== [SHADER BOOK v1.16] BEGIN ===================== */
/* 28 Dec 2026. Jessie: "I can't even play the first supper without it like glitching out ... you can't even move the camera
   without it like taking like 4 seconds". Work sheet 58, docs/PERFORMANCE.md.
   What: the small programs that draw skin, hair, cloth, water and rock (shaders) are built while the title and the film are
   showing, not in the middle of play.
   Why: each one was built the first time something needed it. Building one stops the whole game until the chip is done, and
   the first frame of the supper needed dozens; turning the camera to something new needed more.
   How: the finished text of every shader the game asks for is kept in a book, in the order it was first needed. At the start
   the book is read and its shaders are sent to the chip a few at a time, without waiting (KHR_parallel_shader_compile says
   when one is done). When the game asks for one that is ready it gets it at once. One that is not in the book is built on
   the spot, as before, and written in.
   Two books: story/shader-book.json ships with the game, made by tools/perf/shader-book.cjs, so the first game is smooth as
   well; the player's own book (IndexedDB "esmaru-shaders") adds what this device asked for that the shipped one lacks.
   Text that no longer matches after an update is simply never asked for; the player's own book drops it after a few games.
   Off with ?book=0. SHADE16.state() reports. */
var SHADE16 = { on: false, list: [], pool: new Map(), used: [], stats: { sent: 0, ready: 0, hits: 0, waits: 0, misses: 0, missMs: 0 } };
(function (A) {
  const off = /[?&]book=0/.test(location.search), N = A.stats; let gl = null, ext = null, queue = [], flight = [], db = null, saveT = 0, game = 0, hold = false, fast = false;
  const key = (v, f) => v + '\u0001' + f;
  // Share identical stages only while warming the book. Linked programs stay
  // independent: each owner sets its own uniforms and may delete its program.
  const vertex = new Map(), fragment = new Map(), pending = new Set();
  let timer = null;
  Object.assign(N, { compiled: 0, reused: 0, cancelled: 0 });
  function stage(type, src, cache) {
    let shader = cache && cache.get(src);
    if (shader) { N.reused++; return shader; }
    shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (cache) cache.set(src, shader);
    N.compiled++;
    return shader;
  }
  function build(v, f) {
    const p = gl.createProgram(), share = A.on && timer !== null;
    gl.attachShader(p, stage(gl.VERTEX_SHADER, v, share && vertex));
    gl.attachShader(p, stage(gl.FRAGMENT_SHADER, f, share && fragment));
    gl.linkProgram(p);
    return { p, done: false };
  }
  // Both compiles and the link can run before the first synchronous query.
  // Preserve the source inspection used by sea, blood and lighting passes.
  A.cold = function (v, f) {
    const start = performance.now(), { p } = build(v, f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p) || '';
      let detail = '';
      for (const sh of gl.getAttachedShaders(p) || []) {
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) detail += gl.getShaderInfoLog(sh);
      }
      gl.deleteProgram(p);
      throw new Error(detail || log || 'Shader link failed');
    }
    const program = names(p);
    A.note(v, f, performance.now() - start);
    return program;
  };
  function names(p) { const u = {}, a = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < n; i++) { const x = gl.getActiveUniform(p, i); u[x.name] = gl.getUniformLocation(p, x.name); } for (let i = 0; i < m; i++) { const x = gl.getActiveAttrib(p, i); a[x.name] = gl.getAttribLocation(p, x.name); } return { p, u, a }; }
  A.start = function (g) { gl = g; if (off) return; A.on = true; ext = gl.getExtension('KHR_parallel_shader_compile');
    const add = L => { let n = 0; for (const [v, f] of L) { if (typeof v !== 'string' || typeof f !== 'string') continue; const k = key(v, f); if (A.pool.has(k) || A.have.has(k)) continue; A.have.add(k); pending.add(k); queue.push([v, f, k]); n++; }
      if (n && timer === null) timer = setInterval(pump, 40);
      return n; };
    A.add = add;
    /* the shipped book: texts are stored once and named by number */
    fetch('story/shader-book.json').then(r => r.ok ? r.json() : null).then(b => { if (b && b.text) { A.shipped = b.pairs.length; add(b.pairs.map(([v, f]) => [b.text[v], b.text[f]])); } }).catch(() => {}).then(() => own());
  };
  A.have = new Set();
  /* the player's own book */
  function own() { try { const q = indexedDB.open('esmaru-shaders', 1); q.onupgradeneeded = () => q.result.createObjectStore('b'); q.onerror = () => {}; q.onsuccess = () => { db = q.result; const r = db.transaction('b').objectStore('b').get('own'); r.onsuccess = () => { const b = r.result; if (b && Array.isArray(b.L)) { game = (b.game || 0) + 1; A.mine = b.L.filter(e => game - e[2] < 6); A.add(A.mine); } else A.mine = []; }; }; } catch (_) {} }
  function save() { saveT = 0; if (!db || !A.mine) return; try { for (const [v, f] of A.fresh) A.mine.push([v, f, game]); A.fresh.length = 0; if (A.mine.length > 260) A.mine.splice(0, A.mine.length - 260); db.transaction('b', 'readwrite').objectStore('b').put({ game, L: A.mine }, 'own'); } catch (_) {} }
  A.fresh = [];
  /* a few at a time, so the title and the film stay smooth; faster while the loading screen covers everything */
  function pump() {
    if (!gl || document.hidden) return; const max = fast || document.getElementById('boot110') ? 8 : hold ? 0 : 3;
    for (let i = flight.length - 1; i >= 0; i--) { const e = flight[i]; if (e.taken) { flight.splice(i, 1); continue; } if (!ext || gl.getProgramParameter(e.p, ext.COMPLETION_STATUS_KHR)) { e.done = true; N.ready++; flight.splice(i, 1); } }
    while (queue.length && flight.length < max) { const [v, f, k] = queue.shift(); if (!pending.delete(k) || (A.skip && A.skip.has(k))) continue; const e = build(v, f); e.at = performance.now(); A.pool.set(k, e); flight.push(e); N.sent++; }
    if (!queue.length && !flight.length) {
      clearInterval(timer); timer = null;
      vertex.clear(); fragment.clear();
    }
  }
  /* a scene can hold the warm-up back while it needs every frame */
  A.hold = v => { hold = !!v; };
  /* behind a dark screen nothing has to be smooth: as many at once as while loading */
  A.fast = v => { fast = !!v; };
  A.left = () => pending.size + flight.length;
  A.take = function (v, f) {
    if (!A.on) return null; const k = key(v, f); if (A.used.length < 600) A.used.push([v, f]);
    if (A.mine) for (const e of A.mine) if (e[0] === v && e[1] === f) e[2] = game;
    const e = A.pool.get(k); if (!e) return null; A.pool.delete(k); e.taken = true; if (e.done) N.hits++; else N.waits++;
    if (!gl.getProgramParameter(e.p, gl.LINK_STATUS)) { gl.deleteProgram(e.p); return null; } return names(e.p);
  };
  A.note = function (v, f, ms) { if (!A.on) return; N.misses++; N.missMs += ms; const k = key(v, f); if (pending.delete(k)) N.cancelled++; // already built on demand
    if (A.have.has(k)) return; A.have.add(k); A.fresh.push([v, f]); if (!saveT) saveT = setTimeout(save, 4000); };
  A.state = () => ({ on: A.on, parallel: !!ext, shipped: A.shipped || 0, mine: A.mine ? A.mine.length : -1, left: A.left(), asked: A.used.length, ...N, missMs: Math.round(N.missMs) });
})(SHADE16);
/* ===================== [SHADER BOOK v1.16] END ===================== */
