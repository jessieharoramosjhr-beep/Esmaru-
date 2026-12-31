/* ===================== [PHOTO LIBRARY 16] BEGIN · owner claudeA · HH.photoLib16 =====================
   What the studio keeps: poses first of all, and lights, camera spots, looks, whole shots and names.

   Jessie, 30 Dec 2026: "each time they use this tool to save the poses that they do in the library", and yes to the tool doing it by itself whenever a shot is saved, taken or exported. "I want the dev tool to
   really be something that helps build the game up".

   Two places. game/studio/library.json is everybody's: it is in the game, and tools/photo/shoot.cjs writes what is new into it (commit it). What is made on a phone or a computer in the studio itself waits in
   that browser (IndexedDB) until Export hands it over as a file.
   A pose is the whole body: 56 turns (quaternions) and where the hips are, in measures of the leg, so it fits everybody. Fingers and face go with it. Its first name says what the body does ("Lisuna, sitting,
   leaning on the left hand"); whoever knows better renames it. The same pose is not kept twice (less than three degrees apart, on average, over the 26 big joints). */
HH.photoLib16 = (() => {
  'use strict';
  const S = HH.photo16, M = { err: null, ready: false, fresh: { poses: [] } }; if (!S || !S.open) return M; const { min, max, hypot, abs, acos, PI } = Math;
  const KINDS = ['poses', 'lights', 'cams', 'looks', 'shots', 'scenes', 'seats', 'people'], blank = () => ({ v: 1, poses: [], lights: [], cams: [], looks: [], shots: [], scenes: [], seats: [], people: [], names: {} }); M.all = blank(); M.own = blank();
  /* ---------- the browser's own cupboard ---------- */
  let DB = null; const db = () => DB || (DB = new Promise((ok, no) => { const r = indexedDB.open(MAKER ? 'hh-studio16' : 'hh-photo16', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  M.get = k => db().then(d => new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); })).catch(() => undefined);
  M.set = (k, v) => db().then(d => new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); v === undefined ? t.objectStore('kv').delete(k) : t.objectStore('kv').put(v, k); t.oncomplete = () => ok(true); t.onerror = () => no(t.error); })).catch(e => { M.err = 'kept nothing: ' + e; return false; });
  let going = null; M.load = () => going || (going = Promise.all([MAKER ? fetch('studio/library.json').then(r => r.ok ? r.json() : blank()).catch(blank) : blank(), M.get('library')]).then(([a, b]) => { M.shared = a; M.own = Object.assign(blank(), b); gather(); M.ready = true; return M; }));
  function gather() { const A = M.all = blank(); for (const L of [M.shared || {}, M.own]) { for (const k of KINDS) for (const e of L[k] || []) { const i = A[k].findIndex(q => q.id === e.id); if (i >= 0) A[k][i] = e; else A[k].push(e); } Object.assign(A.names, L.names); } if (HH.photoWorld16) { HH.photoWorld16.names = Object.assign({}, A.names); HH.photoWorld16.catalog(true); } }
  let wait = 0; const store = () => { clearTimeout(wait); wait = setTimeout(() => M.set('library', JSON.parse(JSON.stringify(M.own))), 200); };
  const id = p => p + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36);
  M.keep = (kind, e) => { e.id = e.id || id(kind[0]); const L = M.own[kind], i = L.findIndex(q => q.id === e.id); if (i >= 0) L[i] = e; else L.push(e); gather(); store(); return e; };
  M.rename = (kind, idd, n) => { const e = M.all[kind].find(q => q.id === idd); if (!e) return false; M.keep(kind, Object.assign({}, e, { n })); return true; };
  M.forget = (kind, idd) => { const L = M.own[kind], i = L.findIndex(q => q.id === idd); if (i < 0) return false; L.splice(i, 1); gather(); store(); return true; };   /* only what is in this browser: what is in the game goes by hand, in the file */
  M.call = (key, n) => { M.own.names[key] = n; gather(); store(); };
  /* for a file: everybody's and this browser's together, one entry a line so that two people's changes can be put together */
  M.text = lib => { const o = lib || M.all; return '{"v":1,\n' + KINDS.map(k => JSON.stringify(k) + ':[' + ((o[k] || []).length ? '\n' + o[k].map(e => JSON.stringify(e)).join(',\n') + '\n' : '') + ']').join(',\n') + ',\n"names":' + JSON.stringify(o.names || {}) + '}\n'; };
  M.take = text => { const o = typeof text === 'string' ? JSON.parse(text) : text; let n = 0; for (const k of KINDS) for (const e of o[k] || []) if (e && e.id && !M.all[k].some(q => q.id === e.id)) { M.own[k].push(e); n++; } Object.assign(M.own.names, o.names); gather(); store(); return n; };

  /* ---------- what a body does, in words ---------- */
  const at = (W, i, o) => { o[0] = W[i * 16 + 12]; o[1] = W[i * 16 + 13]; o[2] = W[i * 16 + 14]; return o; }, V = Array.from({ length: 10 }, () => [0, 0, 0]);
  M.words = function (a) {
    const W = a.W, H = 1.49 * (a.D ? a.D.H / 1.75 : 1) * (a.p.size || 1), hip = at(W, 0, V[0]), ch = at(W, 13, V[1]), kl = at(W, 8, V[2]), kr = at(W, 10, V[3]), fl = at(W, 22, V[4]), fr = at(W, 24, V[5]), hl = at(W, 19, V[6]), hr = at(W, 21, V[7]), sl = at(W, 3, V[8]), sr = at(W, 5, V[9]), g = a.y, up = (ch[1] - hip[1]) / (hypot(ch[0] - hip[0], ch[1] - hip[1], ch[2] - hip[2]) || 1), h = (hip[1] - g) / H, knee = min(kl[1], kr[1]) - g, z = [-W[16 + 8], -W[16 + 9], -W[16 + 10]], fy = z[1] / (hypot(...z) || 1), out = [];
    if (up < .42) out.push(fy > .45 ? 'lying on the back' : fy < -.45 ? 'lying face down' : 'lying on one side'); else if (h > .46) { const s = hypot(fl[0] - fr[0], fl[2] - fr[2]); out.push(s > .42 * H ? 'in a long step' : 'standing'); if (up < .86) out.push('bent forward'); } else if (knee < .07 * H && h > .14) out.push(abs(kl[1] - kr[1]) > .13 * H ? 'on one knee' : 'kneeling'); else if (h > .2 && knee > h * H * .9) out.push('crouching'); else out.push('sitting');
    const f = [-Math.sin(a.yaw), -Math.cos(a.yaw)], arm = (n, hd, sh) => { const dy = (hd[1] - sh[1]) / H, fw = ((hd[0] - sh[0]) * f[0] + (hd[2] - sh[2]) * f[1]) / H; if (dy > .06) return n + ' hand up'; if (hd[1] - g < .05 * H && up > .42) return n + ' hand on the ground'; if (fw > .19) return n + ' hand reaching'; if (fw > .1 && dy > -.2) return n + ' hand raised'; return ''; }, l = arm('left', hl, sl), r = arm('right', hr, sr); if (l && r && l.slice(5) === r.slice(6)) out.push('both hands' + l.slice(9)); else { if (l) out.push(l); if (r) out.push(r); }
    const hy = -W[2 * 16 + 9] / (hypot(W[40], W[41], W[42]) || 1); if (up > .42 && hy < -.45) out.push('head down'); else if (up > .42 && hy > .4) out.push('looking up'); return out.join(', '); };
  const near = (a, b) => { let s = 0; for (let i = 0; i < 26; i++) { const k = i * 4; s += 2 * acos(min(1, abs(a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3]))); } return s / 26 * 180 / PI; }; M.near = near;
  /* everybody of the open shot, filed. Standing about with nothing done to them is no pose */
  M.file = function (from) {
    const out = []; if (!S.on || !S.cast.length) return out; S.cast.forEach((a, i) => { const p = a.p; if (p.off || !p.pose && !p.ch && !p.b && !a.turn.length && !(p.reach && Object.keys(p.reach).length) && !p.torso) return; const q = S.bake(i), old = M.all.poses.find(e => near(S.unpack(e.b), q) < 3); if (old && !(S.shot.fileAll && p.poseName && old.n !== p.poseName)) { p.poseId = old.id; return; } /* fileAll: a shot made for the library files each pose under its own name, near to another or not */
      const w = M.words(a), e = { id: id('p'), n: p.poseName || (S.alias[p.who] ? p.who : p.who) + ', ' + w, who: p.who, w, b: S.pack(q), from: from || S.shot.name || '', at: new Date().toISOString().slice(0, 10) }; if (p.hands && (p.hands.l || p.hands.r)) e.hands = p.hands; if (p.face) e.face = p.face; if (S.extraFields) S.extraFields(e, p); M.keep('poses', e); M.fresh.poses.push(e); p.poseId = e.id; out.push(e); }); return out; };
  /* somebody takes a pose of the library: the body alone, or with the fingers and the face it came with */
  M.wear = (p, e, o) => { delete p.wrist; if (typeof e === 'string') e = M.all.poses.find(q => q.id === e || q.n === e); if (!e) return false; for (const k of ['pose', 'ch', 'k', 't', 'torso', 'nod', 'root', 'plain']) delete p[k]; p.turn = {}; p.reach = {}; p.b = e.b; p.poseId = e.id; if (!o || o.hands !== false) delete p.hands; if (e.face && o && o.face) p.face = e.face; S.dress(); return true; };
  /* for the picture tool (tools/photo/shoot.cjs), which writes them into the game's own file: the poses of the open shot as they are now, in place of what earlier tries of the same shot had filed in this browser */
  M.ofShot = async () => { await M.load(); const n = S.shot.name || ''; M.own.poses = M.own.poses.filter(e => e.from !== n); const sh = M.shared || {}; M.shared = Object.assign({}, sh, { poses: (sh.poses || []).filter(e => e.from !== n) }); gather(); try { return JSON.stringify(M.file()); } finally { M.shared = sh; gather(); } };
  { const was = S.take; S.take = async function (o) { const c = await was.apply(this, arguments); if (!(o && o.file === false)) try { await M.load(); M.file(); } catch (e) { M.err = String(e); } return c; }; }   /* a picture was taken: its poses are kept */
  return M;
})();
/* ===================== [PHOTO LIBRARY 16] END ===================== */
