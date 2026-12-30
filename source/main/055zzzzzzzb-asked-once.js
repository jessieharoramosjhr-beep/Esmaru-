/* =====================================================================================================================
   055zzzzzzzb ASKONCE16: a question the game asks again and again inside one picture gets the answer it got the first time.
   Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Can you make sure that the performance on iPhone 13 and 14 and Chromebook and like everything is like
   really good? Like I want the game to run extremely smoothly."
   Why: measured as a Chromebook, walking inland from the landing (work sheet 58), an ordinary picture took 23 thousandths of a
   second, and this was in every one of them:
     1.4  every body, every stray dog and the camera asked each of the 1,416 trees of the island whether it stood in the way;
     1.5  what can be done here (all of it: doors, animals, tools, people, quests) was worked out four times for one line of text;
     1.6  the objective card was written anew with the same words, the compass with all its letters, and then three others asked
          the browser where things stand on the page, which each time laid the page out once more.
   What:
     1. the trees are kept by squares of eight metres: a body asks the few of its own square. The test for each tree is 054's own;
     2. for the lines on the screen the list of what can be done is kept for as long as the same thing or person is in front of
        you, a tenth of a second at the most. Whoever presses the button gets a list made that very moment, as before;
     3. the words of the card are written once a picture, and only when they are others. (The compass moves its letters
        instead of writing them: 013.)
   Nothing is allocated in a picture. Off with ?askonce=old. Test: tests/asked-once.cjs
   ===================================================================================================================== */
HH.once16 = (() => {
  const api = { on: !/[?&]askonce=old/.test(location.search), laid: 0, asked: 0, looked: 0, lists: 0, kept: 0, wrote: 0, spared: 0, err: null };

  /* 1. trees by square (054 plTrunkHit) */
  if (typeof plTrunkHit === 'function' && typeof treeCanopies !== 'undefined') {
    const Q = 8, whole = plTrunkHit; api.trunk0 = whole;
    let n = -1, nx = 0, nz = 0, T = [], X = new Float32Array(0), Z = X, R = X, from = new Uint16Array(1), list = new Uint16Array(0), at = 0;
    const sq = (v, m) => { const q = Math.floor(v / Q); return q < 0 ? 0 : q >= m ? m - 1 : q; };
    /* a tree is written down in every square from which it can be reached: 054 lets nobody nearer than its trunk, and looks no farther than two metres past it. Trunks not measured yet count as 1.2 m */
    const lay = () => {
      const L = treeCanopies, N = L.length; nx = Math.ceil(SX / Q); nz = Math.ceil(SZ / Q); if (X.length < N) { X = new Float32Array(N + 256); Z = new Float32Array(N + 256); R = new Float32Array(N + 256); } if (from.length < nx * nz + 1) from = new Uint16Array(nx * nz + 1);
      from.fill(0); T.length = N; let sum = 0;
      for (let i = 0; i < N; i++) { const t = L[i]; T[i] = t; X[i] = t ? t.x : 0; Z[i] = t ? t.z : 0; R[i] = Math.max(1.2, (t && t._rad || 0) * 1.04 + .05); if (!t) continue; const r = R[i] + 2.05; for (let z = sq(Z[i] - r, nz), z1 = sq(Z[i] + r, nz); z <= z1; z++) for (let x = sq(X[i] - r, nx), x1 = sq(X[i] + r, nx); x <= x1; x++) { from[x + z * nx]++; sum++; } }
      if (sum > 65000) { api.on = false; return; } if (list.length < sum) list = new Uint16Array(sum + 512);
      let s = 0; for (let q = 0; q < nx * nz; q++) { s += from[q]; from[q] = s; } from[nx * nz] = s;
      for (let i = N - 1; i >= 0; i--) { if (!T[i]) continue; const r = R[i] + 2.05; for (let z = sq(Z[i] - r, nz), z1 = sq(Z[i] + r, nz); z <= z1; z++) for (let x = sq(X[i] - r, nx), x1 = sq(X[i] + r, nx); x <= x1; x++) list[--from[x + z * nx]] = i; }
      n = N; at = 0; api.laid++; };
    /* R has room to grow in: a Float32Array rounds, half of the thick trunks came out a hair thinner than they are, were "grown" at the next look, and the whole island was laid anew for nearly every body that asked (30 Dec 2026) */
    /* is what is written down still so? A few trees every time, so that one that grew, moved or took another's place is found within a picture or two */
    const still = k => { const L = treeCanopies; for (; k > 0 && n; k--) { if (++at >= n) at = 0; const t = L[at]; if (t !== T[at] || t && (t.x !== T[at].x || Math.abs(t.x - X[at]) > .001 || Math.abs(t.z - Z[at]) > .001 || (t._rad || 0) > R[at])) return false; } return true; };
    plTrunkHit = function (x, y, z, hw) {
      if (!api.on) return whole.apply(this, arguments);
      if (treeCanopies.length !== n || !still(24)) { lay(); if (!api.on) return whole.apply(this, arguments); }
      api.asked++; const reach = (hw || .3) + .15, q = sq(x, nx) + sq(z, nz) * nx;
      for (let i = from[q], e = from[q + 1]; i < e; i++) { const t = T[list[i]]; api.looked++;
        if (!t._rad || t._phase === 'gone' || t._phase === 'fallen') continue;
        if (Math.abs(t.x - x) > t._rad + 2 || Math.abs(t.z - z) > t._rad + 2) continue;
        if (Math.hypot(t.x - x, t.z - z) < t._rad + reach && y < t.y + Math.max(1.2, (t._vh || 4) * .72) && y > t.y - 1.2) return true; }
      return false; };
  }

  /* 2. what can be done here, for the lines on the screen */
  { let ask = 0, L = null, till = 0, ent = null, prop = null, tx = 0, ty = 0, tz = 0, tb = 0, carry = null, riding = false;
    const make = actionsFor; actionsFor = function () {
      if (!ask || !api.on || arguments.length) { L = null; return make.apply(this, arguments); }
      const now = performance.now(), t = tgt, p = t && t.prop || null, x = t && !t.none ? t.x : 0, y = t && !t.none ? t.y : 0, z = t && !t.none ? t.z : 0, b = t && !t.none ? t.b : 0, c = BODY63.carry || CARRY72.e || null;
      if (L && now < till && ent === tgtEnt && prop === p && tx === x && ty === y && tz === z && tb === b && carry === c && riding === !!P.riding) { api.kept++; return L; }
      L = null; const r = make.apply(this, arguments); L = r; till = now + 100; ent = tgtEnt; prop = p; tx = x; ty = y; tz = z; tb = b; carry = c; riding = !!P.riding; api.lists++; return r; };
    const only = f => function () { ask++; try { return f.apply(this, arguments); } finally { ask--; } };
    if (typeof promptTick === 'function') promptTick = only(promptTick); if (typeof promptTick70 === 'function') promptTick70 = only(promptTick70); }

  /* 3. the words of the objective card: whoever has something to say about it (013, 027, 052, 055u) says so in turn, the last one is written, and only if it is not there already */
  if (typeof objectiveTick837 === 'function') {
    const own = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'), lines = []; let wait = false, card = null;
    const line = el => { const q = { el, want: own.get.call(el), there: null, put() { if (q.want !== q.there) { q.there = q.want; own.set.call(el, q.want); api.wrote++; } else api.spared++; } }; q.there = q.want;
      Object.defineProperty(el, 'textContent', { configurable: true, get: () => q.want, set(v) { q.want = v == null ? '' : String(v); if (!wait) q.put(); } }); return q; };
    const old = objectiveTick837; objectiveTick837 = function () {
      if (!api.on) return old.apply(this, arguments);
      if (!card || !card.isConnected) { card = document.getElementById('obj837'); lines.length = 0; if (card) for (const s of ['small', 'b', 'p']) { const el = card.querySelector(s); if (el) lines.push(line(el)); } }
      if (wait) return old.apply(this, arguments); wait = true; try { return old.apply(this, arguments); } finally { wait = false; for (let i = 0; i < lines.length; i++) lines[i].put(); } }; }
  return api;
})();
window.ASKONCE16 = HH.once16;
/* ===================== [ASKED ONCE 16] END ===================== */
