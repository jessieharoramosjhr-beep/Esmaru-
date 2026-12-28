/* ===================== [ACTED 16] BEGIN · owner claudeA · HH.acted16 =====================
   Jessie, 26 Dec 2026: "The only thing I don't like is that you have to read the caption to understand the story. You should be able to see it from what they're doing, and then
   the caption should only be what they're saying."

   So a page of a story scene is two things now: what somebody says, which is the caption, and what everybody does, which is seen. This is the shared half of both:
     lines(text, speaker)   the words of a page that are spoken, and by whom. Everything else in it was narration and is not shown.
     rows [pattern, {...}]  the stage directions for a page, found by its first words (so voices, tests and saves that know a page by its words go on working):
         say    the lines, where the page's own have to be put another way: [[who, words, seconds before it], ...]
         near   metres: the scene is seen from this near, on the faces of the people in it, and comes back to that after a closer look
         hold   how long the picture has before the choices come up in the corner (A brings them sooner)
         act    [[seconds, S => ...], ...] what starts when. S is the stage below.
     beats [pattern, seconds, S => ..., words, who]  the same for one paragraph of a page made of several, whatever page it is in: a paragraph nobody says is something somebody does
       between two lines, for that long; one that is said starts with it. words: where the paragraph told what was said and did not quote it.
   The stage, all of it eased and none of it allocated by the frame:
     S.hand(who, 'l'|'r', spot, sec, fingers, arc)   a palm goes to a real place on a body or a thing (REACH16) and stays on it while both move; no spot lets go
     S.look(who, spot|'away'|'down'|'', sec)         the head turns to it, as far as a neck turns; the chest follows a third of the way
     S.set(who, {lean,twist,side,nod,tip,shake,sob,step,turn,drop}, sec)   the back, the head, and where they stand
     S.face(who, {lid,jaw,smile,brow,browIn,wide,pucker,tears}, sec)
     S.carry(who, 'l'|'r', prop) / S.lay(prop, who, spot, ahead, right) / S.gone(prop)        things in hands and on the ground
     S.lens(spot, metres, higher)   nearer, on a spot, from the side the scene stands on; S.lens() goes back. S.sound(name)
   Spots: 'Ralena.cheek', 'Ralena.hair', 'lap', 'mouth' (their own when no name is given), 'ground', 'front', 'thing:NAME'.
   Performance: only the people who have a direction; a page without one costs a test for null. [S] docs/HANDS.md for hands, docs/LISUNA-DAYS.md section 15 for what each page shows. */
HH.acted16 = (() => {
  const E = { on: true, err: null, row: null, t: 0, until: 0, page: '', shown: 0, lens: '', rows: [], paras: [], made: 0 }, R = HH.reach16, ss = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }, wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const bad = (e, w) => { E.err = (w || '') + ' ' + String(e && e.stack || e).slice(0, 300); };

  /* ---------- the words that are said ---------- */
  const NAME = { Mother: 'Ralena', 'Mira Vale': 'Ralena', 'Asha Wren': 'Asha', 'Ivo Reed': 'Ivo', player: 'Mateo' }, PEOPLE = /^(Lisuna|Ralena|Mother|Asha|Ivo|Oren|Oswin|Dara|Aulinai|Gil|Mateo|Diego|Samuel|Battista|Nessa|Tavi|Avela|Álvaro|Kellan|Sela|Willa)/;
  const cached = new Map();
  function lines(text, speaker) {
    const key = speaker + '|' + text; let L = cached.get(key); if (L) return L; L = []; const who = NAME[speaker] || (PEOPLE.exec(speaker || '') || [''])[0] || speaker || '';
    const P = String(text || '').split('\n\n'); for (let p = 0; p < P.length; p++) { let s = '', m; const q = /“([^”]*)”/g; let end = 0; while ((m = q.exec(P[p]))) { if (s && /,$/.test(s) && /[.!?]\s*$/.test(P[p].slice(end, m.index))) s = s.slice(0, -1) + '.'; /* “Walk in front,” Dara says. “He follows...” is two sentences */ s += (s ? ' ' : '') + m[1].trim(); end = q.lastIndex; }
      /* a sentence of Keilan and what it means, two spaces apart, is said too */ if (!s && /\S\s{2,}\S/.test(P[p])) s = P[p].trim(); if (s) L.push({ who, say: /^“/.test(s) ? s : '“' + s + '”', part: p }); }
    if (cached.size > 90) cached.clear(); cached.set(key, L); return L;
  }
  /* ---------- the caption: one line at a time, each when it is said ---------- */
  /* now: the page that is up. holds: the choices are waiting for the picture. up: bring them up now */
  const now = { on: false, holds: false, up: false, hold: 0, L: [], i: -1, t: 0, end: 0, cue: null, n: 0 };
  /* pages that tell the player what to do, not the story: they stay as they are written */
  const PLAIN = new Set(['Mission failed', 'The gully', 'Loose stones', 'The last tree']);
  function begin(title, text, speaker, cue, take, options) {
    if (!E.on || !text || PLAIN.has(title)) { close(); return null; } const r = page(text), L = now.L; L.length = 0; const said = r && r.say;
    if (said && !cue) for (const q of said) L.push({ who: NAME[q[0]] || q[0], say: '“' + q[1] + '”', wait: q[2] ?? .35, take: -1, part: 0 });
    else { const Q = lines(text, speaker), parts = cue ? cue.takes : []; let any = -1; const N = String(text || '').split('\n\n').length;
      for (let p = 0; p < N; p++) { let has = false; for (const k of parts) if (k.part === p) { L.push({ who: k.who, say: '“' + k.say + '”', wait: 0, take: k.k, part: p }); has = true; } if (!has) for (const q of Q) if (q.part === p) L.push({ who: q.who, say: q.say, wait: .35, take: -1, part: p }); } }
    if (r && r.beats) interleave(L, r.beats, text);
    if (L.length && take && !cue) L[0].wait = 0; now.on = true; now.text = text; now.said = -1; now.quiet = false; now.cue = cue; now.i = -1; now.t = 0; now.end = L.length && take && !cue ? 0 : .25; now.take0 = take || 0; now.up = false; now.n = options; now.holds = !!(r && (r.hold != null || r.beats) && options); now.hold = r && r.hold || 0; return now;
  }
  /* a paragraph nobody says is a beat between the lines: somebody does it, for as long as it takes */
  function interleave(L, B, text) { const old = L.slice(); L.length = 0; for (let p = 0; p < B.length; p++) { const b = B[p]; let first = true; for (const n of old) if (n.part === p) { if (first && b) { n.go = b[2]; if (b[3]) { n.say = '“' + b[3] + '”'; n.who = b[4] || n.who; } } if (first || !b || !b[3]) L.push(n); first = false; } if (first && b) L.push({ who: b[3] ? b[4] || '' : '', say: b[3] ? '“' + b[3] + '”' : '', wait: 0, take: -1, part: p, sec: b[1], go: b[2] }); } }
  /* called with the scene's own clock; gives the line that has just begun, or null */
  function run(dt, island) {
    if (!now.on) return null; now.t += dt; let out = null; const n = now.L[now.i + 1];
    if (n && (n.take >= 0 ? now.cue.began(n.take) : now.t >= now.end + n.wait && (!now.cue || now.cue.shown(n.part)))) {
      now.i++; if (n.go) try { n.go(S, now.text); } catch (e) { bad(e, 'beat'); } if (!n.say) { now.end = now.t + n.sec; now.quiet = true; return null; }
      const s = Math.max(1.3, Math.min(6.5, (n.say.length - 2) * .062)), d = now.i === 0 && now.take0 ? Math.max(s, now.take0) : s; now.end = now.t + Math.max(d + .3, n.sec || 0); out = n; if (n.take < 0) island?.speak(n.who, d); }
    if (now.i >= 0 && !out && now.said !== now.i && now.t > now.end + 1.1) { now.said = now.i; now.quiet = true; }
    if (now.holds && now.t >= now.hold && now.i >= now.L.length - 1 && (!E.row || !E.row.beats || now.t >= now.end - .4)) sooner();
    return out;
  }
  function sooner() { now.holds = false; now.up = true; }
  const row = text => { if (!E.on || !text) return null; for (const r of E.rows) if (r[0].test(text)) return r[1]; const P = text.split('\n\n'); let B = null, near = 0; for (let p = 0; p < P.length; p++) for (const b of E.paras) if (b[0].test(P[p])) { (B ||= new Array(P.length).fill(null))[p] = b; near = near || b[5] || 0; break; } return B ? { beats: B, near } : null; };

  /* ---------- the people ---------- */
  let cuts = 0;
  const VAL = ['lean', 'twist', 'side', 'nod', 'tip', 'shake', 'sob', 'step', 'turn', 'drop', 'stepSide'], FACEV = ['lid', 'jaw', 'smile', 'brow', 'browIn', 'wide', 'pucker', 'tears', 'lx', 'ly'], by = new Map(), byUid = new Map();
  const mkHand = s => ({ s, at: '', p: new Float64Array(3), was: new Float64Array(3), k: 0, kt: 0, u: 1, sec: 1, arc: .05, fr: 'rest', ft: 'rest', fu: 1, prop: '', tap: 0, tapT: 9, rub: 0, rubHz: 0, o: { roll: 0, out: 0, wrist: .1 } });
  const mkBody = who => { E.made++; const b = { who, on: false, dna: null, ent: null, bones: null, x: 0, y: 0, z: 0, yaw: 0, v: {}, f: {}, face: {}, look: '', lk: 0, lt: 0, lsec: .6, ly: 0, lp: 0, h: [mkHand(0), mkHand(1)], clock: 0, bend: 0, bendB: 0, far: 0, farT: 0 }; for (const n of VAL) b.v[n] = { a: 0, b: 0, to: 0, s: 1 }; for (const n of FACEV) b.f[n] = { a: 0, b: 0, to: null, s: .6, k: 0 }; by.set(who, b); return b; };
  const firsts = new Map(), first = w => { let n = firsts.get(w); if (n === undefined) { n = NAME[w] || String(w || '').split(' ')[0]; firsts.set(w, n); } return n; };
  const get = who => by.get(who) || mkBody(who), full = who => NAME[who] || who;
  function still(b) { for (const n of VAL) { const q = b.v[n]; q.a = q.b = q.to = 0; } for (const n of FACEV) { const q = b.f[n]; q.to = null; q.k = q.a = q.b = 0; } b.look = ''; b.lk = b.lt = b.ly = b.lp = 0; b.go = 0; b.pose = ''; for (const h of b.h) { h.k = h.kt = 0; h.u = h.fu = 1; h.tap = h.rub = 0; h.at = h.prop = ''; h.fr = h.ft = 'rest'; h.p.fill(0); } }

  /* ---------- places ---------- */
  /* the ones a scene names for itself (the lamp, the sea, the door): x, y, z and how far to either side of it a hand goes */
  const MARK = {}; E.mark = (n, x, y, z, w) => { const m = MARK[n] || (MARK[n] = [0, 0, 0, 0]); m[0] = x; m[1] = y; m[2] = z; m[3] = w || 0; };
  const V = new Float64Array(3), things = new Map();
  const on = (M, b, x, y, z) => { const o = b * 16; V[0] = M[o + 12] + M[o] * x + M[o + 4] * y + M[o + 8] * z; V[1] = M[o + 13] + M[o + 1] * x + M[o + 5] * y + M[o + 9] * z; V[2] = M[o + 14] + M[o + 2] * x + M[o + 6] * y + M[o + 10] * z; };
  const split = new Map(), part = s => { let p = split.get(s); if (!p) { const i = s.indexOf('.'); p = i > 0 ? [s.slice(0, i), s.slice(i + 1)] : ['', s]; split.set(s, p); } return p; };
  /* the point, in V, and how the wrist comes to it, in o. me: whose hand; h: which */
  function spot(name, me, h, o) {
    const mk = MARK[name]; if (mk) { const e = h ? h.s ? 1 : -1 : 0, w = mk[3] || 0; V[0] = mk[0] + Math.cos(me.yaw) * e * w; V[1] = mk[1]; V[2] = mk[2] - Math.sin(me.yaw) * e * w; if (o) { o.roll = .15; o.out = .2; o.wrist = -.25; } return true; }
    if (name.startsWith('thing:')) { const t = things.get(name.slice(6)); if (!t) return false; V[0] = t.x; V[1] = t.y + .03; V[2] = t.z; if (o) { o.roll = .8; o.out = .15; o.wrist = -.2; } return true; }
    const [w, k] = part(name), T = w ? by.get(full(w)) : me; if (!T || !T.bones) return false; const M = T.bones, own = T === me, s = h ? h.s : 1, e = s ? 1 : -1, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
    /* onto somebody else: from this body's side of them */ let nx = me.x - T.x, nz = me.z - T.z; const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n; const c = o || {}; c.roll = .4; c.out = .15; c.wrist = -.1;
    switch (k) {
      case 'head': on(M, 2, 0, .09, 0); return true;
      case 'face': on(M, 2, 0, .06, -.09); return true;
      case 'cheek': if (own) { on(M, 2, e * .075, .035, -.055); c.roll = .2; c.out = .35; c.wrist = -.4; } else { on(M, 2, 0, .05, -.04); V[0] += nx * .085; V[2] += nz * .085; c.roll = .3; c.out = .2; c.wrist = -.25; } return true;
      case 'mouth': on(M, 2, e * .02, .005, own ? -.135 : -.12); c.roll = .1; c.out = .3; c.wrist = -.2; return true;
      case 'brow': on(M, 2, e * .03, .125, -.12); c.roll = .2; c.out = .4; c.wrist = -.3; return true;
      case 'ear': on(M, 2, e * .085, .06, 0); c.out = .4; c.wrist = -.35; return true;
      case 'hair': if (own) { on(M, 1, e * .10, .16, -.125); c.roll = .2; c.out = .5; c.wrist = -.3; } else { on(M, 2, 0, .02, .02); V[0] += nx * .115; V[2] += nz * .115; c.roll = .2; c.out = .25; c.wrist = -.2; } return true;
      case 'crown': on(M, 2, 0, .185, .02); c.roll = .3; c.out = .3; c.wrist = -.3; return true;
      case 'chest': on(M, 1, own ? -e * .03 : 0, .06, -.145); c.roll = .45; c.out = .4; c.wrist = -.1; return true;
      case 'belly': on(M, 11, -e * .02, .02, -.15); c.roll = .5; c.out = .4; return true;
      case 'throat': on(M, 1, 0, .20, -.10); c.roll = .3; c.out = .4; c.wrist = -.35; return true;
      case 'shoulder': { const L = M[3 * 16 + 12], Lz = M[3 * 16 + 14], q = own ? (s ? 3 : 5) : Math.hypot(L - me.x, Lz - me.z) < Math.hypot(M[5 * 16 + 12] - me.x, M[5 * 16 + 14] - me.z) ? 3 : 5; on(M, q, 0, .02, 0); V[1] += .055; V[0] += (own ? 0 : nx) * .03; V[2] += (own ? 0 : nz) * .03; c.roll = .8; c.out = .2; c.wrist = -.3; return true; }
      case 'arm': { const q = own ? (s ? 4 : 6) : near(M, me, 4, 6), a = q * 16, b2 = (q === 4 ? 19 : 21) * 16; V[0] = M[a + 12] * .5 + M[b2 + 12] * .5; V[1] = M[a + 13] * .5 + M[b2 + 13] * .5 + .045; V[2] = M[a + 14] * .5 + M[b2 + 14] * .5; if (!own) { V[0] += nx * .02; V[2] += nz * .02; } else { V[0] += fx * .035; V[2] += fz * .035; } c.roll = .7; c.out = .3; return true; }
      /* arms round herself: each hand on the other arm above the elbow. A place on her chest, not on the arm: two hands that each went after the other's arm chased each other up behind her (26 Dec) */
      case 'hug': on(M, 1, -e * .200, s ? -.040 : .010, s ? -.100 : -.075); c.roll = .55; c.out = .05; c.wrist = -.2; return true;
      case 'wrist': { const q = own ? (s ? 19 : 21) : near(M, me, 19, 21); on(M, q, 0, .035, 0); V[1] += .03; c.roll = .7; c.out = .2; c.wrist = -.15; return true; }
      case 'hand': case 'left': case 'right': { const q = k === 'left' ? 19 : k === 'right' ? 21 : own ? (s ? 19 : 21) : near(M, me, 19, 21); on(M, q, 0, -.07, 0); V[1] += .035; c.roll = .9; c.out = .15; c.wrist = -.2; return true; }
      case 'knee': on(M, s ? 10 : 8, 0, .02, -.04); V[1] += .045; c.roll = 1; c.wrist = -.2; return true;
      case 'lap': on(M, s ? 9 : 7, 0, -.22, -.075); c.roll = 1; c.wrist = -.15; return true;
      case 'foot': on(M, s ? 24 : 22, 0, .03, -.04); V[1] += .05; c.roll = .9; c.wrist = -.2; return true;
      case 'feet': on(M, 22, 0, 0, 0); return true;
      case 'belt': on(M, 0, e * .10, .075, -.135); c.roll = .1; c.out = .3; return true;
      case 'front': { if (!own) { V[0] = M[16 + 12] + nx * .30; V[1] = M[16 + 13] - .08; V[2] = M[16 + 14] + nz * .30; c.roll = 1.5; c.out = .1; c.wrist = 0; return true; } const d = .38; V[0] = M[16 + 12] + fx * d + -fz * e * .06; V[1] = M[16 + 13] - .06; V[2] = M[16 + 14] + fz * d + fx * e * .06; c.roll = 1.5; c.out = .1; c.wrist = 0; return true; }   /* held out, palm up */
      case 'out': V[0] = M[16 + 12] + fx * .60 - fz * e * .20; V[1] = M[16 + 13] + .20; V[2] = M[16 + 14] + fz * .60 + fx * e * .20; c.roll = .2; c.out = .3; c.wrist = 0; return true;
      case 'show': { V[0] = M[2 * 16 + 12] + fx * .33 - fz * e * .02; V[1] = M[2 * 16 + 13] - .09; V[2] = M[2 * 16 + 14] + fz * .33 + fx * e * .02; c.roll = .2; c.out = .25; c.wrist = -.2; return true; }   /* up before their own eyes */
      case 'ground': { V[0] = me.x + fx * .46 - fz * e * .10; V[2] = me.z + fz * .46 + fx * e * .10; V[1] = c117Gy(V[0], V[2]) + .05; c.roll = .9; c.out = .15; c.wrist = -.3; return true; }
      case 'both': { let n = 0; V[0] = V[1] = V[2] = 0; for (const o of by.values()) if (o.on && o.bones && Math.hypot(o.x - me.x, o.z - me.z) < 3) { const m = o.bones; V[0] += m[2 * 16 + 12]; V[1] += m[2 * 16 + 13]; V[2] += m[2 * 16 + 14]; n++; } if (!n) return false; V[0] /= n; V[1] = V[1] / n - .22; V[2] /= n; return true; }
      case 'between': { V[0] = me.x + fx * .46; V[2] = me.z + fz * .46; V[1] = c117Gy(V[0], V[2]) + .06; c.roll = .9; c.wrist = -.25; return true; }
      case 'side': on(M, s ? 9 : 7, e * .16, -.20, 0); c.roll = .2; return true;
    }
    return false;
  }
  const near = (M, me, a, b) => Math.hypot(M[a * 16 + 12] - me.x, M[a * 16 + 14] - me.z) < Math.hypot(M[b * 16 + 12] - me.x, M[b * 16 + 14] - me.z) ? a : b;

  /* ---------- the stage directions ---------- */
  const S = {
    hand(who, s, at, sec, fing, arc) { const h = get(full(who)).h[s === 'r' ? 1 : 0]; if (fing && h.ft !== fing) { h.fr = h.ft; h.ft = fing; h.fu = 0; } h.sec = sec || 1; if (!at) { h.kt = 0; return S; } if (h.k < .02) h.u = 1; else { h.was.set(h.p); h.u = 0; } h.at = at; h.kt = 1; h.arc = arc ?? .04; return S; },
    /* n knocks with that hand where it is; a rubbing, stirring, folding movement of so many metres */
    tap(who, s, n, kind) { const h = get(full(who)).h[s === 'r' ? 1 : 0]; h.tap = n || 2; h.tapT = 0; h.kind = kind || ''; return S; },
    rub(who, s, m, hz) { const h = get(full(who)).h[s === 'r' ? 1 : 0]; h.rub = m || 0; h.rubHz = hz || 2; return S; },
    /* gets up and goes, that way round from where they face; the picture should be on somebody else while they rise */
    go(who, turn, speed) { const b = get(full(who)); b.go = speed || 0; b.goYaw = turn || 0; b.goX = b.goZ = b.goD = 0; return S; },
    pose(who, p) { get(full(who)).pose = p || ''; return S; },
    look(who, at, sec) { const b = get(full(who)); if (at) b.look = at; b.lt = at ? 1 : 0; b.lsec = sec || .7; return S; },
    set(who, o, sec) { const b = get(full(who)); for (const n in o) { const q = b.v[n]; if (q) { q.to = o[n]; q.s = sec || 1; } } return S; },
    face(who, o, sec) { const b = get(full(who)); for (const n in o) { const q = b.f[n]; if (q) { q.to = o[n]; q.s = sec || .7; } } return S; },
    carry(who, s, prop) { get(full(who)).h[s === 'r' ? 1 : 0].prop = prop || ''; things.delete(prop); return S; },
    lay(prop, who, at, ahead, right) { const b = get(full(who)); if (spot(at || 'between', b, b.h[1], null)) { if (ahead || right) { const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw); V[0] += -sy * (ahead || 0) - cy * (right || 0); V[2] += -cy * (ahead || 0) + sy * (right || 0); } let t = things.get(prop); if (!t) things.set(prop, t = { x: 0, y: 0, z: 0, yaw: 0, M: new Float32Array(16) }); t.x = V[0]; t.z = V[2]; t.y = c117Gy(V[0], V[2]) + slab(V[0], V[2]); t.yaw = b.yaw; } for (const q of by.values()) for (const h of q.h) if (h.prop === prop) h.prop = ''; return S; },
    gone(prop) { things.delete(prop); for (const q of by.values()) for (const h of q.h) if (h.prop === prop) h.prop = ''; return S; },
    lens(at, d, up) { if (!at && E.row && E.row.near) { at = 'both'; d = E.row.near; } E.lens = E.lensA = at || ''; E.lensB = d; E.lensC = up || 0; E.lensT = ++cuts; E.lensAt = E.t; return S; },
    sound(k, level) { try { effect112(k, { level: level ?? .6, cooldown: 0 }); } catch (_) {} return S; },
  };
  E.S = S;

  /* ---------- a page begins ---------- */
  let q = 0, begun = 0, last = 0;
  function page(text) { E.page = text || ''; const r = row(E.page); E.row = r; E.t = 0; q = 0; begun++; E.lens = E.lensA = ''; if (r && r.near) S.lens(); if (!r) for (const b of by.values()) { b.go = 0; b.pose = ''; for (const h of b.h) { h.kt = 0; h.sec = .7; h.prop = ''; h.rub = 0; if (h.ft !== 'rest') { h.fr = h.ft; h.ft = 'rest'; h.fu = 0; } } b.lt = 0; for (const n of VAL) b.v[n].to = 0; for (const n of FACEV) b.f[n].to = null; } things.clear(); return r; }
  function close() { now.on = now.holds = now.up = false; E.row = null; E.page = ''; E.lens = ''; things.clear(); for (const b of by.values()) still(b); }

  /* ---------- every picture: after the scene has put its people down ---------- */
  function apply(cast, act, watched) {
    if (!E.on) return; if (act && act.camera && !E.lens) { const c = act.camera; E.mark('past', c.x + Math.cos(c.yaw) * 1.1, c.y - .15, c.z - Math.sin(c.yaw) * 1.1); } try { if (E.lens && act && act.camera && !watched && shoot(act.camera)) for (let i = 0; i < cast.length; i++) if (cast[i].eyes16) cast[i].eyes16 = false;   /* seen from outside she has a head: the scene had drawn her for her own eyes */ } catch (e) { bad(e, 'lens'); E.lens = ''; }  const now = performance.now(), dt = Math.min(.18, last ? (now - last) / 1000 : .016); if (now - last < 1) return; last = now; if (!E.row && !busy()) return;
    try { step(cast, E.dt ?? dt); } catch (e) { bad(e, 'apply'); E.row = null; }
  }
  const busy = () => { for (const b of by.values()) { if (b.lk > .01) return true; for (const h of b.h) if (h.k > .01) return true; for (const n of VAL) if (Math.abs(b.v[n].b) > .002) return true; for (const n of FACEV) if (b.f[n].k > .01) return true; } return false; };
  function step(cast, dt) {
    byUid.clear(); for (const b of by.values()) b.on = false;
    for (let i = 0; i < cast.length; i++) { const c = cast[i], n = first(c.who); if (!n || !c.dna) continue; let b = by.get(n); if (!b) { if (!E.row) continue; b = mkBody(n); } if (b.on) continue; /* the scene has cut to another place: whatever they were doing there is over */ if (b.seen && Math.hypot(c.x - b.cx, c.z - b.cz) > 1.2) still(b); b.cx = c.x; b.cz = c.z; b.on = true; b.ent = c; b.dna = c.dna; b.x = c.x; b.y = c.y; b.z = c.z; b.yaw = c.yaw; R.watch(c.dna); b.bones = R.of(c.dna); byUid.set(+c.dna.uid, b); }
    E.t += dt; if (E.row && E.row.act) for (; q < E.row.act.length && E.row.act[q][0] <= E.t; q++) E.row.act[q][1](S, E.page);
    for (const b of by.values()) { if (!b.on) { if (b.seen && (b.gone = (b.gone || 0) + dt) > 1) { still(b); b.seen = false; } continue; } b.seen = true; b.gone = 0; move(b, dt); }
    for (const [k, t] of things) { if (k === 'aulin16') lamp(t.x, t.y, t.z, t.yaw); else c117Put(k, c117TRS(t.x, t.y, t.z, t.yaw)); }
  }
  /* ---------- the camera: from the side the scene already stands on, nearer to what matters ---------- */
  /* lens(name, spot, distance): 'close' looks at the spot from that far; it goes there with a cut and drifts in a little. Blocked by anything, the scene's own picture stays. */
  const SIDES = [0, .3, -.3, .6, -.6, .9, -.9, 1.25, -1.25, 1.6, -1.6];
  /* how much air there is round a lens there, up to .5 m; 0 or less: it can't stand there */
  /* the stones that line the way in to a round house (012) are drawn, and in none of the game's own checks: 1.84 m apart, as high as somebody sitting */
  const stones = (x, y, z) => { if (HH.stones16 && HH.stones16.at(x, y, z)) return true; for (const h of (typeof VLIGHT16 !== 'undefined' ? VLIGHT16.homes : [])) { const u = x - h.x, w = z - h.z - 4.75; if (w > -.1 && w < 2.45 && Math.abs(Math.abs(u) - .98) < .44 && y < h.g + 2.08) return true; } return false; };
  const past = (x, y, z, X, Y, Z) => { for (let i = 0; i < 9; i++) { const k = i / 9; if (stones(x + (X - x) * k, y + (Y - y) * k, z + (Z - z) * k)) return false; } return true; };
  function clear(x, y, z, X, Y, Z) { if (cameraBlocked63(x, y, z) || !lawLOS(x, y, z, X, Y + .02, Z) || !past(x, y, z, X, Y, Z)) return 0; let r = .5; for (let i = 0; i < 5; i++) { const h = i ? .34 : 0, a = i * 1.5708, px = x + Math.sin(a) * h, pz = z + Math.cos(a) * h; let g = c117Gy(px, pz); if (typeof ringGround === 'function') g = Math.max(g, ringGround(px, pz)); r = Math.min(r, y - g - .06); if (i && cameraBlocked63(px, y, pz)) r = Math.min(r, .16); } return r; }
  /* leaves are not walls: a crown overhead is no reason to stand back, twigs across the picture are a poor place */ const leaves = (x, y, z, X, Y, Z) => (typeof lisunaLensRoom === 'function' ? Math.max(-.6, Math.min(.4, lisunaLensRoom(x, y, z))) * .3 : 0) - (typeof lisunaGrowthBetween === 'function' && lisunaGrowthBetween(x, y, z, X, Y, Z) ? .5 : 0);
  /* nobody else's head or back between it and what it looks at */
  function crowd(x, y, z, X, Y, Z, who) {
    let w = 0; const dx = X - x, dy = Y - y, dz = Z - z, l2 = dx * dx + dy * dy + dz * dz || 1;
    for (const b of by.values()) { if (!b.on || !b.bones || b.who === who) continue; const M = b.bones; for (let j = 1; j < 3; j++) { const o = j * 16, px = M[o + 12] - x, py = M[o + 13] - y, pz = M[o + 14] - z; let u = (px * dx + py * dy + pz * dz) / l2; u = u < 0 ? 0 : u > .92 ? .92 : u; const m = Math.hypot(px - dx * u, py - dy * u, pz - dz * u); if (m < .34) w += (.34 - m) * 3.2; } }
    return w;
  }
  /* the flat stones of the way to a door (012: one every .72 m, 7 cm thick): what is laid down there lies on them */
  const slab = (x, z) => { for (const h of (typeof VLIGHT16 !== 'undefined' ? VLIGHT16.homes : [])) { const w = z - h.z - 5.4; if (Math.abs(x - h.x) < .36 && w > -.28 && w < 2.44 && Math.abs(w - Math.round(w / .72) * .72) < .25) return .062; } return 0; };
  E.air = clear; E.stones = stones;   /* for the scenes that choose where people stand (055zzzzzzp level) */
  /* of two people the lens sees both: standing in line with them, one has the other's back in front of the face (Ralena behind what she held up, 27 Dec). V2: the line from the one nearest the spot to the next */
  const V2 = new Float64Array(2); function pair(X, Z) { let a = null, b = null, da = 9, db = 9; for (const p of by.values()) { if (!p.on || !p.bones) continue; const q = Math.hypot(p.x - X, p.z - Z); if (q < da) { b = a; db = da; a = p; da = q; } else if (q < db) { b = p; db = q; } } V2[0] = V2[1] = 0; if (!b || db > 2) return; const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; V2[0] = (b.x - a.x) / l; V2[1] = (b.z - a.z) / l; }
  let camAt = -1, camX = 0, camZ = 0, camOk = false, camA = 0, camD = 1, lensT = 0; const C = new Float64Array(3);
  function shoot(cam) {
    const n = E.lensA; if (!n) return; const b0 = get(LEAD(n)); if (!b0.bones || !spot(n, b0, b0.h[1], null)) return; const X = V[0], Y = V[1], Z = V[2], d = (E.lensB || .8) * (1 - .06 * Math.min(1, (E.t - E.lensAt) / 5));
    let dx = cam.x - X, dy = (cam.y - Y) * .75 + (E.lensC || 0), dz = cam.z - Z; const m = Math.hypot(dx, dy, dz) || 1; dx /= m; dy /= m; dz /= m;
    /* where it can stand: the scene's own side if there is room, or as little round from it as there has to be, and nearer their face than their back */
    if (camAt !== E.lensT || Math.abs(X - camX) + Math.abs(Z - camZ) > .30 && /both$/.test(n)) { camX = X; camZ = Z; camAt = E.lensT;   /* and again when they have come to stand somewhere else since */
      camOk = false; camD = 1; const two = /both$/.test(n); if (two) pair(X, Z); let best = -9;
      for (let near = 0; near < (two ? 2 : 1); near++) { const q = near ? .84 : 1;   /* two people in a small room: a step nearer before going round behind one of them */
        for (let i = 0; i < SIDES.length; i++) { const a = SIDES[i], c = Math.cos(a), k = Math.sin(a), ux = dx * c + dz * k, uz = dz * c - dx * k, x = X + ux * d * q, y = Y + dy * d * q, z = Z + uz * d * q, r = clear(x, y, z, X, Y, Z); if (r <= 0) continue; const see = -(ux * Math.sin(b0.yaw) + uz * Math.cos(b0.yaw)), line = Math.max(0, Math.abs(ux * V2[0] + uz * V2[1]) - .5) * 1.5;
          const w = (two ? r * .5 - Math.abs(a) * .35 - line - near * .06 : r - Math.abs(a) * .25 + see * .5 - crowd(x, y, z, X, Y, Z, LEAD(n))) - (i ? .04 : 0) + leaves(x, y, z, X, Y, Z); if (w > best) { best = w; camA = a; camD = q; camOk = true; } } }
      if (!camOk) E.lensNo = (E.lensNo || 0) + 1; }
    if (!camOk) return; const c = Math.cos(camA), k = Math.sin(camA), x = X + (dx * c + dz * k) * d * camD, y = Y + dy * d * camD, z = Z + (dz * c - dx * k) * d * camD;
    /* a little under it: the words have the bottom of the picture */ const ax = X, ay = /both$/.test(n) ? Y + .05 : Y - d * .10, az = Z;   /* of two people standing, their heads are in it (they were cut off at the eyes, 27 Dec) */ cam.x = x; cam.y = y; cam.z = z; cam.yaw = c117Yaw(ax - x, az - z); cam.pitch = Math.atan2(ay - y, Math.hypot(ax - x, az - z)); return true;
  }
  const LEAD = n => { const p = part(n); return p[0] ? full(p[0]) : 'Lisuna'; };
  /* how much too far the place V is for this arm: from the shoulder, along an arm that is nearly straight */
  const LOW = /^(ground|between|feet|foot)$/;
  function short(b, h) {
    const M = b.bones, a = h.s ? 80 : 48, c = a + 16, d = h.s ? 336 : 304, L = Math.hypot(M[c + 12] - M[a + 12], M[c + 13] - M[a + 13], M[c + 14] - M[a + 14]) + Math.hypot(M[d + 12] - M[c + 12], M[d + 13] - M[c + 13], M[d + 14] - M[c + 14]) + .06;
    const q = Math.hypot(V[0] - M[a + 12], V[1] - M[a + 13], V[2] - M[a + 14]) - L * .95; if (q > b.far) b.far = q; if (LOW.test(h.at) || h.at.startsWith('thing:') && V[1] < b.y + .15) b.farT = 1.15;   /* a print on the ground is as low as the ground: her back stopped short of it (27 Dec) */
  }
  function move(b, dt) {
    b.clock += dt; const c = b.ent; for (const n of VAL) { const g = b.v[n], f = 1 - Math.exp(-dt * 4.4 / g.s); g.a += (g.to - g.a) * f; g.b += (g.a - g.b) * f; }
    if (b.pose) c.pose = b.pose;
    if (b.go) { b.goD += dt * b.go * Math.min(1, .35 + b.goD * .5); const h = c.yaw + b.goYaw; c.x -= Math.sin(h) * b.goD; c.z -= Math.cos(h) * b.goD; c.y = c117Gy(c.x, c.z); c.yaw = h; c.pose = null; c.mvf = Math.min(1, b.go / 2.6); c.spd = b.go; c.anim = b.goD * 2.6; b.x = c.x; b.y = c.y; b.z = c.z; b.yaw = c.yaw; c.face = null; return; }
    /* where they stand */ const st = b.v.step.b, sd = b.v.stepSide.b, tn = b.v.turn.b; if (st || sd || tn) { const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), x = c.x + fx * st - fz * sd, z = c.z + fz * st + fx * sd, y0 = c117Gy(c.x, c.z); c.y += c117Gy(x, z) - y0; c.x = x; c.z = z; c.yaw += tn; b.x = c.x; b.y = c.y; b.z = c.z; b.yaw = c.yaw; }
    /* the face: laid over whatever the scene gave it */ let any = false; for (const n of FACEV) { const g = b.f[n], w = g.to == null ? 0 : 1, f = 1 - Math.exp(-dt * 4.4 / g.s); g.k += (w - g.k) * f; if (w) { g.a += (g.to - g.a) * f; g.b += (g.a - g.b) * f; } if (g.k > .01) any = true; }
    if (any) { const o = b.face, was = c.face; for (const n in o) delete o[n]; if (was) for (const n in was) if (typeof was[n] === 'number') o[n] = was[n]; for (const n of FACEV) { const g = b.f[n]; if (g.k > .01) { const base = was && typeof was[n] === 'number' ? was[n] : 0; o[n] = n === 'jaw' ? Math.max(base, g.b * g.k) : base + (g.b - base) * g.k; } } c.face = o; }
    /* the hands */ b.far = -1; b.farT = .4; for (const h of b.h) { if (h.u < 1) h.u = Math.min(1, h.u + dt / h.sec); h.k = h.kt ? Math.min(1, h.k + dt / h.sec) : Math.max(0, h.k - dt / h.sec); if (h.fu < 1) h.fu = Math.min(1, h.fu + dt / .5);
      if (!b.bones) continue; if (h.k > .001 && h.at && spot(h.at, b, h, h.o)) { short(b, h); const u = ss(h.u), l = h.arc * Math.sin(Math.PI * u); if (h.u >= 1) h.p.set(V); else { h.p[0] = h.was[0] + (V[0] - h.was[0]) * u; h.p[1] = h.was[1] + (V[1] - h.was[1]) * u + l; h.p[2] = h.was[2] + (V[2] - h.was[2]) * u; }
        if (h.rub) { const a = b.clock * h.rubHz * 6.2832, m = h.rub * ss(h.u); h.p[0] += Math.cos(b.yaw) * Math.sin(a) * m; h.p[2] -= Math.sin(b.yaw) * Math.sin(a) * m; h.p[1] += Math.cos(a) * m * .3; }
        if (h.tap) { const t0 = h.tapT; h.tapT += dt; const p = h.tapT % .42; if (h.tapT < h.tap * .42) { h.p[1] += .07 * Math.sin(Math.PI * Math.min(1, p / .34)); if (Math.floor((t0 + .08) / .42) < Math.floor((h.tapT + .08) / .42)) try { E.knock?.(h.p, h.kind); } catch (_) {} } else h.tap = 0; } }
      /* the picture has gone to another place, and what the hand was on is not there any more */ if (h.k > .001 && b.bones && Math.abs(h.p[0] - b.bones[12]) + Math.abs(h.p[2] - b.bones[14]) > 4) { h.k = 0; h.u = 1; }
      if (h.k > .001 && h.p[1]) R.hand(b.dna, h.s, h.p[0], h.p[1], h.p[2], ss(h.k), h.o); if (h.ft !== 'rest' || h.fu < 1) R.fingers(b.dna, h.s, h.fr, h.ft, ss(h.fu));
      if (h.prop) held(b, h); }
    /* what the arm can't reach the back does: she bends down to the ash, she doesn't point at it */ if (b.far > 0) b.bend = Math.min(b.farT, b.bend + Math.min(.4, b.far) * dt * 6); else if (b.far < -.12) b.bend *= Math.exp(-dt * 2.4); b.bendB += (b.bend - b.bendB) * (1 - Math.exp(-dt * 6));
    /* the look: how far the head has to turn from where the body faces */ b.lk += (b.lt - b.lk) * (1 - Math.exp(-dt * 4.4 / b.lsec));
    if (b.lk > .01 && b.bones) { let y = 0, p = 0; if (b.look === 'down') p = -.62; else if (b.look === 'away') { y = .85; p = -.18; } else if (b.look === 'other') { y = -.85; p = -.12; } else if (b.look === 'up') p = .38; else if (spot(b.look, b, b.h[1], null) || point(b.look)) { const m = b.bones, X = V[0] - m[44], Y = V[1] - m[45] - .07, Z = V[2] - m[46]; y = wrap(Math.atan2(-X, -Z) - b.yaw); p = Math.atan2(Y, Math.hypot(X, Z)); } y = y > 1.25 ? 1.25 : y < -1.25 ? -1.25 : y; p = p > .5 ? .5 : p < -.85 ? -.85 : p; const f = 1 - Math.exp(-dt * 5 / b.lsec); b.ly += (y - b.ly) * f; b.lp += (p - b.lp) * f; } else { b.ly *= .9; b.lp *= .9; }
  }
  const point = n => { const m = MARK[n]; if (!m) return false; V[0] = m[0]; V[1] = m[1]; V[2] = m[2]; return true; };


  /* In a scene she is put where the player left off, at the height the game's own blocks give. The ground is drawn a little higher or lower than that, so she stood 23 cm deep and her
     legs folded up under her to keep her feet on the grass (the treeline, 27 Dec). A scene stands her on the ground as it is drawn; while she walks (chase16) nothing changes. */
  { const c0 = c117Cast; c117Cast = function (n, x, y, z, yaw, pose, o) { if (n === 'Lisuna' && x === P.x && z === P.z && y === P.y && !(o && o.chase16) && !P.inW) { const g = c117Gy(x, z); if (Math.abs(g - y) < .6) y = g; } return c0.call(this, n, x, y, z, yaw, pose, o); }; }
  /* a thing in a hand: across the palm, turning with it */
  const HOLD = {};
  /* the fat lamp, in a hand or on the ground: with its flame, and where the flame was last, so the scene's light can come from it: A.lit(x, y, z) gives that place, or the one asked with when no lamp is out */
  const FL = { x: 0, y: 0, z: 0, t: -1e9 }; const lamp = (x, y, z, a) => { aulin16(x, y, z, a, 1, 1); FL.x = x; FL.y = y + .10; FL.z = z; FL.t = performance.now(); };
  E.flame = () => performance.now() - FL.t < 4000;   /* four seconds, as a room holds its light: on a slow machine a frame can take one */
  E.lit = (x, y, z, r, c, i) => { const k = performance.now() - FL.t < 4000 && Math.abs(FL.x - x) + Math.abs(FL.z - z) < 5; c117Light(k ? FL.x : x, k ? FL.y : y, k ? FL.z : z, r, c, i, true); };
  E.grip = HOLD;   /* prop: [off x, y, z, pitch, yaw, roll, scale] in the hand's own axes */
  function held(b, h) {
    const o = (h.s ? 21 : 19) * 16, M = b.bones, g = HOLD[h.prop] || HOLD.any; let m = h.M || (h.M = new Float32Array(16)); const sx = Math.hypot(M[o], M[o + 1], M[o + 2]) || 1, sy = Math.hypot(M[o + 4], M[o + 5], M[o + 6]) || 1, sz = Math.hypot(M[o + 8], M[o + 9], M[o + 10]) || 1;
    on(M, h.s ? 21 : 19, g[0] * (h.s ? 1 : -1), g[1], g[2]); const q = g[6]; if (h.prop === 'aulin16') return lamp(V[0], V[1] - g[7], V[2], b.yaw); if (g.length > 7) { c117Put(h.prop, c117TRS(V[0], V[1] - g[7], V[2], b.yaw, 0, 0, q)); return; }   /* a bowl stays level, a cord hangs */
    /* column by column: the thing's x along the palm, y out of it, z along the fingers */
    for (let i = 0; i < 3; i++) { m[i] = M[o + i] / sx * q; m[4 + i] = -M[o + 8 + i] / sz * q * g[3]; m[8 + i] = M[o + 4 + i] / sy * q * g[3]; } m[3] = m[7] = m[11] = 0; m[12] = V[0]; m[13] = V[1]; m[14] = V[2]; m[15] = 1; c117Put(h.prop, m);
  }
  HOLD.any = [0, -.085, -.035, 1, 0, 0, 1]; HOLD.aulin16 = [0, -.085, -.02, 1, 0, 0, 1, -.012];

  /* ---------- the body under it ---------- */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!o || !o.pose117 || !byUid.size || !dn) return; const b = byUid.get(+dn.uid); if (!b || !b.on) return; const v = b.v, t = b.clock, sh = v.shake.b, so = v.sob.b;
    const br = so ? Math.max(0, Math.sin(t * 7.9)) * so * .10 + Math.sin(t * 2.3) * so * .03 : 0, q = sh ? Math.sin(t * 31) * sh * .012 + Math.sin(t * 23 + 1) * sh * .010 : 0, k = b.lk;
    const lean = v.lean.b - b.bendB; if (lean) { const p = lean * .4; A.P0[1] += p; if (A.legs) { SAVE[0] = A.legs[0] - p; SAVE[1] = A.legs[1]; SAVE[2] = A.legs[2] - p; SAVE[3] = A.legs[3]; A.legs = SAVE; } A.T1[0] += lean - p; }
    A.P0[0] -= v.drop.b; A.T1[0] += br * -.6 + q; A.T1[1] += v.twist.b + b.ly * k * .26 + q; A.T1[2] += v.side.b; A.H1[0] += v.nod.b + br * .5; A.H1[2] += v.tip.b + q;
    if (k > .01) { A.H1[1] = A.H1[1] * (1 - k) + (b.ly * .74) * k; A.H1[0] = A.H1[0] * (1 - k) + (b.lp - A.T1[0] * .55) * k + v.nod.b * k; }
  }, { id: 'poseBones:pose@acted16', owner: 'claudeA', order: 9100 });
  const SAVE = [0, 0, 0, 0];

  return Object.assign(E, { lines, row, turnTo: page, begin, run, sooner, now, close, apply, get, spot, V, things, MARK, by, name: w => NAME[w] || w, add: (r, o) => { for (const x of r) E.rows.push([x[0], { ...o, ...x[1] }]); }, beats: (r, near) => { for (const x of r) E.paras.push([x[0], x[1], x[2], x[3], x[4], near]); } });
})();
/* ===================== [ACTED 16] END ===================== */
