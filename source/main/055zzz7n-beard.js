/* =====================================================================================================================
   055zzz7n BEARD16: Mateo's beard grows with the days, and what he does about it matters.
   What:
     - Growth. One day here stands for about eleven, so it grows 4.4 mm a game day (0.38 mm a real day), awake, asleep or away.
       Under 1.2 mm he is shaved, to 6 stubble, to 18 short, to 45 full, past that long and wild. 055zzz7l draws what
       BEARD16.mm(e), BEARD16.shape() and BEARD16.parts(e) say: the longest of it, how it is kept, and moustache, chin and
       cheeks apart where they differ. He steps ashore with a goatee and a week's growth on the cheeks (Jessie, 25 Dec 2026:
       "it's his way of rebelling as he does").
     - Shapes: the goatee, boxed (from 12 mm), a tuft with a moustache (from 10), a point (from 40). Cutting one is keeping it:
       for five days, the point for eight, he keeps it trimmed; then he has let it go and it grows on from there. LENGTHS and
       SHAPES are one table (STYLES), for the heirs' character creator later.
     - Cutting it. At still water, in "Look at your reflection" (055zy), with a knife he has. Stroke by stroke: the hand steadies
       and shakes, and a stroke drawn while it shakes goes wrong more often. Cold, wind, rough water, dark, rain, a hurt arm, a
       bone blade and hunger all make it shake more. A slip is a small real cut (HH.wounds16) that can turn bad on the odds of
       SICK16. By himself a shape can come out crooked. Gil has a barber's razor, and does it well: a quiet scene with the blade
       at Mateo's throat, different while his share is paid, owed or refused. When Gil is an enemy there is no such scene.
       BEARD16.cutBy(e, to, o) is the one call for a barber or another trusted hand later.
     - What it does. A steward was expected to be shaved: with a grown beard the settlers begin to doubt the name he took, or
       ask who died; the friar asks if it is a vow, and remembers the answer. The Keilan men wear beards themselves; to them it
       says he means to stay. Salt, blood and food stay in a long one until it is washed; wet, it keeps the cold on him, dry it
       keeps a little of it off. People speak of it only when they can see his face, seldom, and never the same thing twice.
     - His hands: he feels his jaw now and then when he stands still, draws the blade at the water, and Gil's hands do it in
       their scene. All three are one two-bone reach after the rig is written (rig97Write), elbow low and close to the body.
   Why: Jessie, 25 Dec 2026: "And make different beard lengths for gameplay". The three shapes come from three concept pictures
     Jessie picked.
   Research: docs/MATEO.md, "His beard". Shaved was the fashion for a young Castilian of standing in the 1490s, about once a
     week, by a barber; a long beard was read as age, captivity, a vow, grief, a Moor's or a Jew's; nobody shaved well at sea.
     The three shapes are decades early: here they are his own idea, and people say so.
   Save: beard16, optional. An old save starts with the goatee, which is how he looks since 25 Dec 2026. (Per save, not in the settings S.)
   Frame rules: one look a second for the growth, the cold and who sees him; the reach allocates nothing.
   ===================================================================================================================== */
const BEARD16 = (() => {
  const RATE = 4.4, MAX = 80, api = { on: true, err: null, force: null, RATE, MAX, draws: 0 };
  /* id, its name, the least length; for a shape also how many days he keeps it up, what a cut leaves at the most (moustache, chin, cheeks), and how long he lets each get while he keeps it */
  const STYLES = Object.freeze([
    { id: 'shaved', name: 'Clean shaven', least: 0 }, { id: 'stubble', name: 'Stubble', least: 1.2 }, { id: 'short', name: 'Short beard', least: 6 },
    { id: 'full', name: 'Full beard', least: 18 }, { id: 'long', name: 'Long beard', least: 45 },
    { id: 'goatee', name: 'Goatee', least: 8, shape: true, keep: 5, most: [7, 10, 0], hold: [12, 16, 2.4] },
    { id: 'boxed', name: 'Boxed beard', least: 12, shape: true, keep: 5, most: [22, 22, 22], hold: [25, 25, 25] }, { id: 'tuft', name: 'Moustache and tuft', least: 10, shape: true, keep: 5, most: [28, 28, 0], hold: [30, 30, .6] },
    { id: 'point', name: 'Pointed beard', least: 40, shape: true, keep: 8, most: [80, 80, 80], hold: [80, 80, 80] }].map(Object.freeze)), LAND = [7, 10, 2.4];   /* how he steps ashore: lip, chin, cheeks */
  const LENGTHS = STYLES.filter(s => !s.shape), SHAPES = STYLES.filter(s => s.shape), BY = {}; for (const q of STYLES) BY[q.id] = q; const style = id => BY[id];
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const fail = x => { api.err = api.err || String(x && x.stack || x); };
  const now = () => (typeof dayCount === 'number' ? dayCount : 0) + (typeof tod === 'number' ? tod : 0);
  const founder = () => { try { return playerDNA()?.castId === 'pc.founder'; } catch (_) { return false; } };
  const cid = e => { try { return st114Cid(e); } catch (_) { return null; } };

  /* ---------- how long it is ---------- */
  /* at: the day and hour mm was measured. null until the clock runs: a load and a new game set the clock after everything else.
     p: moustache, chin and cheeks (jaw and throat too) where they differ, else null; mm is the longest of them. age: how many days he has kept the shape sh */
  const fresh = () => ({ v: 1, mm: LAND[1], p: LAND.slice(), at: null, age: 0, sh: 'goatee', crooked: false, cutAt: -99, by: null, lost: 0, reason: null, told: false, nick: null, wet: 0,
    hold: { salt: 0, blood: 0, food: 0 }, said: {}, quiet: null, gil: { n: 0, day: -1 }, away: false });
  let own = null;
  const st = () => { try { return CAMP70.beard16 ||= fresh(); } catch (_) { return own ||= fresh(); } };
  const lab = (() => { try { if (!CHARLAB.on) return null; const q = new URLSearchParams(location.search), p = (q.get('parts') || '').split(',').map(Number); if (!q.has('beard')) return { mm: LAND[1], shape: 'natural', parts: LAND }; return { mm: +q.get('beard') || 0, shape: q.get('shape') || 'natural', parts: p.length === 3 && p.every(isFinite) ? p : null }; } catch (_) { return null; } })();
  /* days since it was measured. While somebody else is played he looks after himself: it stays as it was */
  const since = s => s.at === null || s.away ? 0 : Math.max(0, now() - s.at);
  /* one part of it (0 moustache, 1 chin, 2 cheeks) d days on. While he keeps a shape it is trimmed to what that shape holds; never shorter by itself */
  function grown(s, i, d) { let v = s.p ? s.p[i] : s.mm; const q = s.sh && style(s.sh); if (q) { const k = cl(q.keep - s.age, 0, d); v = Math.max(v, Math.min(v + k * RATE, q.hold[i])); d -= k; } return Math.min(MAX, v + d * RATE); }
  function mm() { const f = api.force || lab; if (f) return cl(+f.mm || 0, 0, MAX); const s = st(), d = since(s); return s.p ? Math.max(grown(s, 0, d), grown(s, 1, d), grown(s, 2, d)) : grown(s, 1, d); }
  const PARTS = [0, 0, 0];   /* one array for good: this is asked for every picture */
  function parts() { const f = api.force || lab; if (f) return f.parts || null; const s = st(); if (!s.p) return null; const d = since(s); for (let i = 0; i < 3; i++) PARTS[i] = grown(s, i, d); return PARTS; }
  /* what has grown is written down once a second, so an hour set back in a scene never makes it shorter */
  function settle(s) {
    if (s.at === null || s.away) { s.at = now(); s.away = false; return s; } const d = now() - s.at; s.at = now(); if (!(d > 0)) return s;
    const a = grown(s, 0, d), b = grown(s, 1, d), c = grown(s, 2, d); s.mm = s.p ? Math.max(a, b, c) : b; if (s.p) { s.p[0] = a; s.p[1] = b; s.p[2] = c; if (s.mm - Math.min(a, b, c) < .8 || Math.min(a, b, c) > 30) s.p = null; }
    if (s.sh) { s.age += d; if (s.age >= style(s.sh).keep) s.sh = null; } return s;
  }
  /* the shape he keeps, the goatee with them; shape() is what the drawing asks: a goatee is a natural beard there, with its three lengths apart */
  function form() { const f = api.force || lab; if (f) return f.shape || 'natural'; const s = st(), q = s.sh && style(s.sh); return q && s.age + since(s) < q.keep && mm() >= q.least * .8 ? s.sh : 'natural'; }
  function shape() { const f = form(); return f === 'goatee' ? 'natural' : f; }
  /* what somebody who looks at him sees: also a goatee that nobody keeps up any more, for as long as the cheeks are short */
  function seen() { const f = form(); if (f !== 'natural') return f; const p = parts(), v = mm(); return p && p[2] < 4.5 && v >= 4 && v <= 16 ? 'goatee' : 'natural'; }
  const stageOf = v => v < 1.2 ? 'shaved' : v < 6 ? 'stubble' : v < 18 ? 'short' : v < 45 ? 'full' : 'long';
  const stage = () => stageOf(mm());
  /* the growth on his cheeks, mm: under a goatee or a tuft they are scraped */
  const cheeks = () => { const p = parts(); return p ? p[2] : mm(); };
  /* v: one length, or [moustache, chin, cheeks] */
  function set(v, sh, o) { const s = st(), p = Array.isArray(v) ? v.map(x => cl(x, 0, MAX)) : null; o = o || {}; s.mm = p ? Math.max(...p) : cl(v, 0, MAX); s.p = p && s.mm - Math.min(...p) >= .8 ? p : null; s.at = now(); s.away = false; s.sh = sh && sh !== 'natural' ? sh : null; s.age = 0; s.crooked = !!o.crooked; if (o.by !== undefined) { s.by = o.by; s.cutAt = now(); } return s; }
  const three = () => { const p = parts(); return p ? p.slice() : [mm(), mm(), mm()]; };
  const holds = () => { const h = st().hold; return h.salt > .3 || h.blood > .3 || h.food > .5; };
  function wash(k = 1) { const s = st(), h = s.hold; h.salt *= 1 - k; h.blood *= 1 - k; h.food *= 1 - k; s.wet = Math.max(s.wet, .7); if (s.nick) s.nick.washed = true; }

  /* ---------- cutting it ---------- */
  function knife() {
    try { if (isCreative()) return { id: 'dagger', poor: false }; let bone = null;
      if (inv.dagger > 0) return { id: 'dagger', poor: false };
      for (const id in inv) if (inv[id] > 0 && ITEMS[id]?.tool?.type === 'dagger') { if ((ITEMS[id].tool.tier || 1) >= 2) return { id, poor: false }; bone = bone || { id, poor: true }; }
      return bone; } catch (_) { return null; }
  }
  /* what makes the hand shake, each 0..1; o puts in values for a test or for another place */
  const NAG = [['cold', .22, 'Your fingers are stiff with cold.'], ['wind', .10, 'The wind pushes at your elbow.'], ['rough', .14, 'The water will not hold your face still.'], ['dark', .22, 'There is hardly any light.'],
    ['rain', .06, 'Rain runs into your eyes.'], ['hurt', .20, 'Your cut arm drags.'], ['poor', .12, 'A bone edge. It pulls more than it cuts.'], ['hungry', .10, 'You have not eaten, and your hand knows it.']];
  function conditions(o) {
    const c = { cold: 0, wind: 0, rough: 0, dark: 0, rain: 0, hurt: 0, poor: 0, hungry: 0 };
    try { c.cold = typeof HUNGER16 !== 'undefined' && HUNGER16.playerCold ? cl(HUNGER16.playerCold()) : 0; } catch (_) {}
    try { const a = MORTAL16.weatherAt(P.x, P.z), fire = MORTAL16.fireHeat(P.x, P.z); c.wind = cl((a.wind - .35) / .9); c.rain = cl(a.rain * 1.4);
      const h = gameHour(), lit = h < 5.5 || h > 20.5 ? 0 : h < 7 ? (h - 5.5) / 1.5 : h > 19 ? (20.5 - h) / 1.5 : 1; c.dark = cl(1 - lit - (fire > 3 ? .7 : 0));
      const w = ALVARO_WEAR.active ? ALVARO_WEAR.spot() : ALVARO_WEAR.waterSpot(), river = w && typeof st116RiverW === 'function' && st116RiverW(w.x, w.z);
      c.rough = cl(Math.max(c.wind * .4, c.rain * .8, w && !river && typeof WEB16 !== 'undefined' && WEB16.F?.built ? WEB16.swellAt(w.x, w.z) * 1.2 : 0)); } catch (_) {}
    try { const W = HH.wounds16, q = W && W.by.get(W.uidOf(P)); for (const w of q ? q.w : []) if (w.z === 'arm') c.hurt = Math.max(c.hurt, cl((w.v || .3) * 1.6) * cl(1 - (now() - w.t - 1) / 5)); } catch (_) {}
    { const k = knife(); c.poor = k && k.poor ? 1 : 0; } c.hungry = cl((18 - (P.hunger ?? 60)) / 18);
    return Object.assign(c, o || {});
  }
  const RISK = { shaved: 1, tuft: .8, stubble: .6, goatee: .55, boxed: .5, point: .3, short: .25 }, STROKES = { shaved: 5, stubble: 4, short: 3, goatee: 3, boxed: 5, tuft: 5, point: 4 };
  function shake(c) { let t = 0; for (const [k, w] of NAG) t += w * (c[k] || 0); return cl(t, 0, .85); }
  /* the odds that this cut draws blood somewhere, and at one stroke of it (steady: the hand is still, or not) */
  const odds = (c, to) => cl((.05 + shake(c)) * (RISK[to] ?? 1), .01, .9);
  function strokeOdds(c, to, steady) { const n = STROKES[to] || 5, p = 1 - Math.pow(1 - odds(c, to), 1 / n); return cl(p * (steady ? .4 : 1.7), 0, .9); }
  const crookedOdds = (c, to) => cl(({ goatee: .06, boxed: .24, tuft: .32, point: .18 }[to] || 0) + shake(c) * .6, 0, .85);
  /* what can be done with it now. A shape needs hair where the shape has hair: no square beard out of bare cheeks */
  function can(to) { const v = mm(), q = style(to); if (!q) return false; if (q.shape) { const c = cheeks(), l = parts() ? parts()[0] : v; if (v < q.least || l < q.least * .6) return false; return to === 'boxed' ? c >= 9 : to === 'point' ? c >= 12 : to === 'goatee' ? c > .8 || v > 10.8 || form() !== 'goatee' : true; } return to === 'shaved' ? v >= .6 : to === 'stubble' ? v > 4 : to === 'short' ? v > 11 && seen() !== 'goatee' : false; }
  /* what a cut leaves of the three, never more than there was. by: another hand gets closer than he does */
  function left(to, by) { const q = style(to), m = to === 'shaved' ? by ? 0 : .3 : to === 'stubble' ? 3 : 10; return three().map((v, i) => Math.min(v, q.shape ? Math.max(q.most[i], by ? 0 : .3) : m)); }

  /* a slip: a small cut in his own skin, where the blade was. at: 'cheek' | 'jaw' | 'throat'; side -1 left, 1 right */
  function nick(at, side, sev, poor) {
    const s = st(); sev = cl(sev, .05, .22); let w = null;
    try { const yaw = P.yaw || 0, dx = side * .75, dz = -.65, fx = -(dx * Math.cos(yaw) + dz * Math.sin(yaw)), fz = -(-dx * Math.sin(yaw) + dz * Math.cos(yaw));
      w = HH.wounds16 && HH.wounds16.add(P, at === 'throat' ? 'neck' : 'head', [fx, fz], 'cut', sev, { h: at === 'cheek' ? .15 : .07, by: '', fatal: false, b: .03 }); if (w) { /* a razor's nick: a drop that runs, tenths of a millilitre [G], not the flesh wound a cut of a blade is */ w.ves = 'graze'; /* where the blade was: a blow is scattered over the head, and a nick scattered that way sat on his ear */ const a = (at === 'cheek' ? .44 : at === 'jaw' ? .34 : .28) + (Math.random() - .5) * .14; w.th = Math.atan2(side * Math.sin(a), -Math.cos(a)); w.s = 0; w.L = .007 + .03 * sev; w.W = .0012 + .004 * sev; w.b = .24 + sev; w.hs = .3; /* nobody holds his face for a nick: without this his hand hung half way to it for two minutes */ } } catch (x) { fail(x); }
    let dirty = !!poor; try { dirty = dirty || (law.dirt || 0) > 60 || (P.blood107 || 0) > 30; } catch (_) {}
    s.nick = { at, side, sev, day: now(), rolled: now(), dirty, washed: false, bad: 0, wound: !!w };
    try { noiseHit(.16, .10, 4600, 'highpass'); rumble(.5, .3, 160); buzz(40); caption('You draw a breath through your teeth.'); } catch (_) {}
    return s.nick;
  }
  /* once a day while it is fresh: does it turn? on the odds of a wound in SICK16 */
  function nickTurns(n) {
    let p = .02; try { p = SICK16.risk({ x: P.x, z: P.z, type: 'villager', v: { hurt16: cl(n.sev * 2.2), age: FAM.age, sex: 'm', name: FAM.me } }, 'wound') || .02; } catch (_) {}
    return cl(p * (n.dirty ? 2 : 1) * (n.washed ? .4 : 1), 0, .3);
  }

  /* one call for whoever holds the blade: himself (e null), Gil, a barber later. o: { crooked }; at the water also what the strokes have left (sure, was, left). Returns what came of it */
  function cutBy(e, to, o) {
    o = o || {}; if (!o.sure && !can(to)) return null; const s = st(), q = style(to), was = o.was || stage(), crooked = q.shape && !!o.crooked; vowCheck(s.reason, to);
    set(o.left || left(to, !!e), q.shape && !crooked ? to : null, { by: e ? id71(e) : 0, crooked });   /* crooked, it is no shape but what is left of one */
    if (to === 'shaved') { s.reason = null; wash(1); }
    try { event71('beard', { by: e ? id71(e) : id71(P), to, crooked }); } catch (_) {}
    try { HH.run('beard:cut', { by: e || null, to, mm: s.mm, was, crooked }); } catch (_) {}
    return { to, was, mm: s.mm, crooked };
  }

  /* ---------- the blade, heard ---------- */
  function scrape(len, thick, soft) {
    try { if (!AC || !noiseBuffer || S.volume <= 0) return; const t = AC.currentTime, a = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain();
      a.buffer = noiseBuffer; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(2100, t); f.frequency.linearRampToValueAtTime(3900, t + len);
      const v = (soft ? .035 : .06) * (.6 + .4 * cl(thick)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.setValueAtTime(v, t + len - .12); g.gain.linearRampToValueAtTime(0, t + len);
      l.type = 'sawtooth'; l.frequency.value = 26 + 22 * cl(thick); lg.gain.value = v * .55; l.connect(lg); lg.connect(g.gain);   /* hair by hair */
      a.connect(f); f.connect(g); g.connect(master); a.start(t, Math.random() * 1.2, len + .05); l.start(t); l.stop(t + len); } catch (_) {}
  }
  function water() { try { effect112('swimHaul', { level: .5 }, P); } catch (_) {} }

  /* ---------- hands: one reach after the rig ----------
     Each arm has a goal in the head's own frame (metres from the head joint, right +x, up +y, back +z): c where the fingers or the
     edge rest, d from there to the palm, s the way the edge lies along the skin. Everything drifts to its goal, so nothing jumps. */
  const arm = () => ({ w: 0, to: 0, c: new Float32Array(3), C: new Float32Array(3), d: new Float32Array(3), D: new Float32Array(3), s: new Float32Array(3), S: new Float32Array(3), roll: 0, out: .4, fresh: true });
  const rig = held => ({ L: arm(), R: arm(), held, pitch: 0, Pitch: 0, yaw: 0, Yaw: 0, tilt: 0, Tilt: 0, lean: 0, own: true, PM: new Float32Array(16), shown: false, last: 0, k: 9 });
  const SELF = rig('knife'), GILS = rig('razor'), SIT = rig(null), MH = new Float32Array(16);
  const put = (a, x, y, z) => { a[0] = x; a[1] = y; a[2] = z; };
  function goal(a, cx, cy, cz, dx, dy, dz, sx, sy, sz) { put(a.C, cx, cy, cz); put(a.D, dx, dy, dz); put(a.S, sx, sy, sz); if (a.fresh || a.w < .02) { a.c.set(a.C); a.d.set(a.D); a.s.set(a.S); a.fresh = false; } }
  function drift(r) {
    const t = performance.now() / 1000, dt = Math.min(.1, Math.max(0, t - r.last)); r.last = t; const k = 1 - Math.exp(-dt * r.k), kw = dt / .75;
    for (let n = 0; n < 2; n++) { const a = n ? r.R : r.L; a.w = a.to > a.w ? Math.min(a.to, a.w + kw) : Math.max(a.to, a.w - kw); for (let i = 0; i < 3; i++) { a.c[i] += (a.C[i] - a.c[i]) * k; a.d[i] += (a.D[i] - a.d[i]) * k; a.s[i] += (a.S[i] - a.s[i]) * k; } }
    const kh = 1 - Math.exp(-dt * 3.2); r.pitch += (r.Pitch - r.pitch) * kh; r.yaw += (r.Yaw - r.yaw) * kh; r.tilt += (r.Tilt - r.tilt) * kh;
  }
  let SUB = null; const R9 = new Float32Array(9), T1 = new Float32Array(3), T2 = new Float32Array(3);
  function subs() { if (SUB || typeof RIG97 === 'undefined' || !RIG97.order) return SUB; const under = root => { const k = new Uint8Array(56), out = []; for (const i of RIG97.order) if (i === root || RIG97.par[i] >= 0 && k[RIG97.par[i]]) { k[i] = 1; out.push(i); } return Int16Array.from(out); };
    return SUB = [[under(3), under(4), under(18), under(19), 3, 4, 19], [under(5), under(6), under(20), under(21), 5, 6, 21]]; }
  /* turn a chain of drawn bones about a point */
  function spin(list, px, py, pz) { const w = HM.w, R = R9; for (let n = 0; n < list.length; n++) { const m = w[list[n]]; for (let c = 0; c < 16; c += 4) { const o = c === 12, x = m[c] - (o ? px : 0), y = m[c + 1] - (o ? py : 0), z = m[c + 2] - (o ? pz : 0);
    m[c] = R[0] * x + R[3] * y + R[6] * z + (o ? px : 0); m[c + 1] = R[1] * x + R[4] * y + R[7] * z + (o ? py : 0); m[c + 2] = R[2] * x + R[5] * y + R[8] * z + (o ? pz : 0); } } }
  function about(x, y, z, a) { const c = Math.cos(a), s = Math.sin(a), t = 1 - c, R = R9; R[0] = t * x * x + c; R[1] = t * x * y + s * z; R[2] = t * x * z - s * y; R[3] = t * x * y - s * z; R[4] = t * y * y + c; R[5] = t * y * z + s * x; R[6] = t * x * z + s * y; R[7] = t * y * z - s * x; R[8] = t * z * z + c; }
  /* the shortest turn from one direction to another, no further than most */
  function between(ax, ay, az, bx, by, bz, most) { const A = Math.hypot(ax, ay, az) || 1, B = Math.hypot(bx, by, bz) || 1; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const n = Math.hypot(x, y, z), an = Math.atan2(n, ax * bx + ay * by + az * bz); if (n < 1e-9 * A * B || n === 0) { about(1, 0, 0, 0); return; } about(x / n, y / n, z / n, Math.min(an, most)); }
  function world(M, v, out) { out[0] = M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12]; out[1] = M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13]; out[2] = M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]; }
  function turn(M, v, out) { out[0] = M[0] * v[0] + M[4] * v[1] + M[8] * v[2]; out[1] = M[1] * v[0] + M[5] * v[1] + M[9] * v[2]; out[2] = M[2] * v[0] + M[6] * v[1] + M[10] * v[2]; }
  const PALM = .078, CT = new Float32Array(3), DT = new Float32Array(3), ST = new Float32Array(3);
  function reach(i, a, H, exact) {
    const e = ease(a.w); if (e < .002) return; const w0 = HM.w[SUB[i][6]], x0 = w0[12], y0 = w0[13], z0 = w0[14]; solve(i, a, H, e, x0, y0, z0, 0);
    if (exact) for (let n = 1; n < 4; n++) { put(OFF, w0[12] - palm(w0, 0), w0[13] - palm(w0, 1), w0[14] - palm(w0, 2)); solve(i, a, H, e, x0, y0, z0, n); }   /* a hand that holds an edge has to be where the edge needs it */
    const LA = SUB[i][0], w = HM.w, bones = HU.bones; for (let n = 0; n < LA.length; n++) bones.set(w[LA[n]], LA[n] * 16);
  }
  const OFF = new Float32Array(3),   /* from the palm to the wrist */
     palm = (W, c) => W[12 + c] - W[4 + c] * PALM - W[8 + c] * .018;
  function solve(i, a, H, e, x0, y0, z0, pass) {
    const [LA, LF, LT, LH, up, fo, hd] = SUB[i], w = HM.w, U = w[up], E = w[fo], W = w[hd], B = w[1];
    world(H, a.c, CT); turn(H, a.d, DT);
    const px = CT[0] + DT[0], py = CT[1] + DT[1], pz = CT[2] + DT[2];   /* where the palm goes */
    const ux = U[12], uy = U[13], uz = U[14], Lu = Math.hypot(E[12] - ux, E[13] - uy, E[14] - uz), Lf = Math.hypot(W[12] - E[12], W[13] - E[13], W[14] - E[14]), sc = Math.hypot(B[4], B[5], B[6]) || 1;
    /* the wrist lies behind the palm, on the elbow's side of it: the hand comes up from below */
    const side = i ? 1 : -1, gx = B[0] * side * a.out - B[4] + B[8] * .18, gy = B[1] * side * a.out - B[5] + B[9] * .18, gz = B[2] * side * a.out - B[6] + B[10] * .18, gl = Math.hypot(gx, gy, gz) || 1; if (!pass) put(OFF, gx / gl * PALM * sc, gy / gl * PALM * sc, gz / gl * PALM * sc);
    const wx = px + OFF[0], wy = py + OFF[1], wz = pz + OFF[2], arc = Math.sin(Math.PI * e) * .11;
    let tx = x0 + (wx - x0) * e - B[8] / sc * arc, ty = y0 + (wy - y0) * e - B[9] / sc * arc, tz = z0 + (wz - z0) * e - B[10] / sc * arc;
    let nx = tx - ux, ny = ty - uy, nz = tz - uz, d = Math.hypot(nx, ny, nz) || 1e-6; const dd = cl(d, Math.abs(Lu - Lf) + .02, (Lu + Lf) * .992); nx /= d; ny /= d; nz /= d; d = dd; tx = ux + nx * d; ty = uy + ny * d; tz = uz + nz * d;
    const al = (Lu * Lu - Lf * Lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, Lu * Lu - al * al));
    let qx = (E[12] - ux) / Lu * (1 - e) + gx / gl * e, qy = (E[13] - uy) / Lu * (1 - e) + gy / gl * e, qz = (E[14] - uz) / Lu * (1 - e) + gz / gl * e; const on = qx * nx + qy * ny + qz * nz; qx -= nx * on; qy -= ny * on; qz -= nz * on; const ql = Math.hypot(qx, qy, qz) || 1;
    const ex = ux + nx * al + qx / ql * h, ey = uy + ny * al + qy / ql * h, ez = uz + nz * al + qz / ql * h;
    between(E[12] - ux, E[13] - uy, E[14] - uz, ex - ux, ey - uy, ez - uz, 3); spin(LA, ux, uy, uz);
    /* the upper arm turns about itself so the elbow bends the way an elbow does */
    { const ax = (ex - ux) / Lu, ay = (ey - uy) / Lu, az = (ez - uz) / Lu, vx = tx - ex, vy = ty - ey, vz = tz - ez, Nx = ay * vz - az * vy, Ny = az * vx - ax * vz, Nz = ax * vy - ay * vx, hx = U[0], hy = U[1], hz = U[2];
      const s = (hy * Nz - hz * Ny) * ax + (hz * Nx - hx * Nz) * ay + (hx * Ny - hy * Nx) * az, o = hx * ax + hy * ay + hz * az, c = (hx - ax * o) * Nx + (hy - ay * o) * Ny + (hz - az * o) * Nz; about(ax, ay, az, cl(Math.atan2(s, c), -1.35, 1.35) * e); spin(LA, ux, uy, uz); }
    between(W[12] - E[12], W[13] - E[13], W[14] - E[14], tx - E[12], ty - E[13], tz - E[14], 3); spin(LF, E[12], E[13], E[14]);
    /* the forearm rolls, half of it below the elbow, half at the wrist; then the hand points at what it holds or touches */
    if (a.roll && !pass) { const fx = (W[12] - E[12]) / Lf, fy = (W[13] - E[13]) / Lf, fz = (W[14] - E[14]) / Lf; about(fx, fy, fz, a.roll * e * .5); spin(LT, E[12], E[13], E[14]); spin(LH, W[12], W[13], W[14]); }
    between(-W[4], -W[5], -W[6], CT[0] + DT[0] * .45 - W[12], CT[1] + DT[1] * .45 - W[13], CT[2] + DT[2] * .45 - W[14], 1.0 * e); spin(LH, W[12], W[13], W[14]);
  }
  /* the blade lies from the palm to the skin */
  function blade(r, H) {
    const a = r.R, W = HM.w[21], sc = Math.hypot(W[4], W[5], W[6]) || 1, M = r.PM; world(H, a.c, CT); turn(H, a.s, ST);
    const px = palm(W, 0), py = palm(W, 1), pz = palm(W, 2); let yx = CT[0] - px, yy = CT[1] - py, yz = CT[2] - pz, l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l;
    let zx = ST[0], zy = ST[1], zz = ST[2]; const o = zx * yx + zy * yy + zz * yz; zx -= yx * o; zy -= yy * o; zz -= yz * o; l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    M[0] = (yy * zz - yz * zy) * sc; M[1] = (yz * zx - yx * zz) * sc; M[2] = (yx * zy - yy * zx) * sc; M[4] = yx * sc; M[5] = yy * sc; M[6] = yz * sc; M[8] = zx * sc; M[9] = zy * sc; M[10] = zz * sc; M[12] = px; M[13] = py; M[14] = pz; M[15] = 1; r.shown = a.w > .3;
  }
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) {
      const r = old.apply(this, arguments); const b = o && o.beard16; if (!b || !subs()) return r;
      try { api.draws++; if (b === SIT) MH.set(HM.w[2]); const H = b.own ? HM.w[2] : MH; reach(0, b.L, H, false); reach(1, b.R, H, !!b.held); if (b.held) blade(b, H); else b.shown = false; } catch (x) { fail(x); }
      return r; };
    try { window.rig97Write = rig97Write; } catch (_) {} }
  /* the blades and the log he sits on: rings of points along the length. rows: [y, half width x, half width z, z of the middle, colour] */
  function loft(d, rows, seg, flat) {
    const ring = (q, k) => { const a = k / seg * Math.PI * 2; return [Math.cos(a) * q[1], q[0], Math.sin(a) * q[2] + (q[3] || 0)]; };
    for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < seg; k++) { const a = rows[i], b = rows[i + 1], q = [ring(a, k), ring(b, k), ring(b, k + 1), ring(a, k + 1)], N = (r, k1) => { const t = k1 / seg * Math.PI * 2, x = Math.cos(t) / Math.max(1e-4, r[1]), z = Math.sin(t) / Math.max(1e-4, r[2]), l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; };
      let n = null; if (flat) { const u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], v = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); if (n[0] * (q[0][0] + q[2][0]) + n[2] * (q[0][2] + q[2][2] - (a[3] || 0) - (b[3] || 0)) < 0) n = n.map(x => -x); }
      const V = [[q[0], n || N(a, k), a[4]], [q[1], n || N(b, k), b[4]], [q[2], n || N(b, k + 1), b[4]], [q[3], n || N(a, k + 1), a[4]]]; for (const x of [0, 1, 2, 0, 2, 3]) { const [p, m, c] = V[x]; d.push(p[0], p[1], p[2], m[0], m[1], m[2], c[0], c[1], c[2]); } } }
  const HORN = [.20, .135, .08], HORN2 = [.31, .22, .13], IRON = [.42, .42, .43], EDGE = [.74, .75, .76], WOOD = [.27, .17, .09], WOOD2 = [.36, .24, .13], BONE = [.78, .70, .55], BONE2 = [.68, .58, .42];
  C117_BUILD.razor16b = d => { loft(d, [[-.070, .001, .002, 0, HORN], [-.066, .0052, .0085, 0, HORN], [-.02, .0060, .0098, .001, HORN2], [.03, .0056, .0090, .001, HORN], [.060, .0050, .0080, 0, HORN2], [.064, .001, .002, 0, HORN]], 10);
    loft(d, [[.052, .0016, .0045, 0, IRON], [.066, .0020, .0060, 0, IRON], [.070, .0019, .0110, -.002, EDGE], [.166, .0016, .0112, -.002, EDGE], [.170, .0010, .0075, .0015, IRON]], 4, true); };
  const small = (h1, h2, e1, e2) => d => { loft(d, [[-.058, .001, .002, 0, h1], [-.054, .0085, .0115, 0, h1], [-.02, .0100, .0128, 0, h2], [.02, .0090, .0115, 0, h1], [.046, .0088, .0108, 0, h2], [.049, .0088, .0108, 0, e1]], 12);
    loft(d, [[.048, .0060, .0090, 0, e1], [.053, .0024, .0100, 0, e1], [.085, .0022, .0102, 0, e2], [.125, .0018, .0092, .0008, e2], [.150, .0012, .0060, .003, e2], [.166, .0004, .0010, .006, e2]], 4, true); };
  C117_BUILD.knife16b = small(WOOD, WOOD2, IRON, EDGE); C117_BUILD.bone16b = small(WOOD, WOOD2, BONE2, BONE);
  C117_BUILD.log16b = d => { const bark = k => { const v = .72 + .5 * Math.abs(Math.sin(k * 12.9898) * 43758.5453 % 1); return [.23 * v, .165 * v, .105 * v]; }, rows = []; for (let i = 0; i <= 9; i++) rows.push([i * .051, .198 + .012 * Math.sin(i * 2.1), .186 + .010 * Math.cos(i * 1.7), 0, bark(i)]); loft(d, rows, 22);
    for (let i = 0; i < 9; i++) { const r0 = .198 * (1 - i / 9), r1 = .198 * (1 - (i + 1) / 9), v = i % 2 ? .88 : 1, c = i === 0 ? [.30, .21, .13] : [.60 * v, .455 * v, .285 * v]; for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, b = (k + 1) / 22 * Math.PI * 2; for (const [r, t] of [[r0, a], [r1, a], [r1, b], [r0, a], [r1, b], [r0, b]]) d.push(Math.cos(t) * r, .4592, Math.sin(t) * r * .94, 0, 1, 0, c[0], c[1], c[2]); } } };

  /* ---------- he feels his jaw ----------
     Now and then, standing still with a hand free, in the third person. Never while he talks, works, fights or carries. */
  const IDLE = rig(null); IDLE.k = 5; const idle = { next: 25, t: -1, right: true };
  function idleTick(dt) {
    if (idle.t >= 0) { idle.t += dt; if (!still()) idle.t = Math.max(idle.t, 3.4 * .74); /* he moves or is spoken to: the hand goes down */ const u = idle.t / 3.4; const a = idle.right ? IDLE.R : IDLE.L, s = idle.right ? 1 : -1;
      const m = .5 - .5 * Math.cos(cl((u - .24) / .5) * Math.PI * 3);   /* along the jaw to the chin and back, once and a half */
      put(a.C, s * (.056 - .042 * m), .016 - .014 * m, -.082 - .078 * m); put(a.D, s * (.034 + .010 * m), -.042, -.012 - .012 * m); a.to = u < .74 ? 1 : 0; IDLE.Pitch = u < .74 ? -.05 : 0; IDLE.Yaw = u < .74 ? s * -.07 : 0; IDLE.Tilt = u < .74 ? s * .04 : 0;
      if (u > 1.1 && a.w <= 0) idle.t = -1; return; }
    if (!still()) { idle.next = Math.max(idle.next, 12); return; } idle.next -= dt; if (idle.next > 0) return;
    let hold = null; try { hold = typeof held === 'function' && held(); } catch (_) {}
    idle.right = hold ? false : Math.random() < .75; idle.next = (mm() < 1.2 && now() - st().cutAt > .5 ? 150 : 65) + Math.random() * 90; start(idle.right);
  }
  function start(right) { idle.right = right; idle.t = 0; for (const a of [IDLE.L, IDLE.R]) { a.to = 0; a.fresh = true; a.roll = 0; a.out = .55; } const a = right ? IDLE.R : IDLE.L; a.w = 0; IDLE.last = performance.now() / 1000; }
  function still() { try { return founder() && !inMenu && !paused && !IN.on && !P.riding && !P.inWater && !P.dead && !BODY63.carry && !BODY63.phase && !CB.swing && !CB.block && !CB.grap && !(ACT && ACT.cur) && Math.hypot(P.vx || 0, P.vz || 0) < .1 && !ALVARO_WEAR.active && thirdPerson63(); } catch (_) { return false; } }
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (!o) return;
    if (idle.t >= 0 && o.player63 && !o.viewmodel63 && !o.armsOnly63 && !o.eyes16 && !o.fight && !o.talk && (o.spd || 0) < .15) o.beard16 = IDLE;
    if (o.alvaroReflect && scene.on) o.beard16 = SELF;
    const b = o.beard16; if (!b) return; drift(b); A.H1[0] += b.pitch; A.H1[1] += b.yaw; A.H1[2] += b.tilt; A.T1[0] += b.lean;
    if (b.held) { o.handR16 = 'grip'; if (b.L.w > .15) o.handL16 = 'half'; } else if (b.L.w > .15) o.handL16 = 'half'; else if (b.R.w > .15) o.handR16 = 'half';
  }, { id: 'poseBones:pose@beard16', owner: 'claude1', order: 1320 });

  /* ---------- at the water ----------
     Strokes: where the edge starts and where it ends, in the head's frame, and which way his face turns for it. */
  const STROKE = [
    { n: 'The right cheek', at: 'cheek', side: 1, a: [.069, .010, -.052], b: [.053, .004, -.108], d: [-.004, -.095, -.030], yaw: .42, pitch: .04 },
    { n: 'The left cheek', at: 'cheek', side: -1, a: [-.060, .030, -.094], b: [-.052, -.022, -.104], d: [.044, -.058, -.080], yaw: -.42, pitch: .04 },
    { n: 'The lip', at: 'jaw', side: 1, a: [.026, .029, -.158], b: [.010, .021, -.162], d: [.106, -.022, .012], yaw: .06, pitch: .02 },
    { n: 'The chin', at: 'jaw', side: -1, a: [.022, -.004, -.160], b: [.010, -.034, -.150], d: [.102, -.030, .008], yaw: -.05, pitch: .16 },
    { n: 'Under the jaw', at: 'throat', side: 1, a: [.026, -.070, -.086], b: [.020, -.036, -.128], d: [.102, -.036, -.006], yaw: .05, pitch: .32 }];
  const ZONE = [2, 2, 0, 1, 1];   /* which part each stroke takes: cheeks, cheeks, lip, chin, chin and throat */
  const PLAN = { shaved: [0, 1, 2, 3, 4], stubble: [0, 1, 3, 4], short: [0, 1, 3], boxed: [0, 1, 2, 3, 4], tuft: [0, 1, 2, 3, 4], point: [0, 1, 3, 4], goatee: [0, 1, 4] };
  const scene = { on: false, phase: '', to: null, i: 0, t: 0, osc: 0, steady: true, c: null, note: '', cuts: 0, note0: '', kn: null, from: null, goal: null, was: '' };
  const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  function days(v) { const n = Math.round(v / .38); return n < 1 ? 'Shaved this morning' : n === 1 ? 'A day of beard' : n < 13 ? WORDS[n] + ' days of beard' : n < 31 ? 'About ' + (n < 18 ? 'two' : n < 25 ? 'three' : 'four') + ' weeks of beard' : 'About ' + WORDS[Math.min(12, Math.round(n / 30))].toLowerCase() + (Math.round(n / 30) === 1 ? ' month' : ' months') + ' of beard'; }
  function face() { const v = mm(), sh = seen(), s = st(), h = s.hold, out = [], c = cheeks();
    out.push(sh !== 'natural' ? { goatee: c > 1.2 ? 'Lip and chin, as you like it, and some days of beard on the cheeks' : 'Lip and chin, as you like it. The rest is bare', boxed: 'A square, trimmed beard', tuft: 'A moustache, and a tuft on the chin', point: 'A long beard, drawn to a point' }[sh] + (form() !== sh || style(sh).keep - s.age < 1.5 ? ', and it is growing out of its shape.' : '.') : v - c > 6 && c < 15 ? 'Long on the chin, and the cheeks are filling in.' : days(v) + (s.crooked && v > 3 ? ', lower on one side.' : '.'));
    if (v > 6) { if (h.blood > .3) out.push('There is dried blood in it.'); if (h.salt > .3) out.push('Salt has dried white in it.'); if (h.food > .5) out.push(h.salt > .3 ? 'So has your supper.' : 'Some of your supper is still in it.'); }
    if (s.nick && now() - s.nick.day < 4) out.push(s.nick.bad ? 'The cut by your jaw is swollen and hot.' : 'The cut by your jaw has closed.'); return out.join(' '); }
  function hands(c, to) { const o = odds(c, to || 'shaved'), why = NAG.filter(([k, w]) => w * (c[k] || 0) > .035).sort((a, b) => b[1] * c[b[0]] - a[1] * c[a[0]]).slice(0, 2).map(x => x[2]); return (why.length ? why.join(' ') : 'The water is still and so is your hand.') + (o > .4 ? ' You will likely cut yourself.' : o > .2 ? ' You may cut yourself.' : ''); }
  const NAMES = { shaved: 'Shave it off', short: 'Cut it short', stubble: 'Cut it down to stubble', boxed: 'Square it off', tuft: 'Leave a moustache and a tuft', point: 'Draw it to a point', goatee: 'Scrape the cheeks, keep the goatee' };
  function row() { if (!founder()) return null; return { id: 'beard16', n: 'Your beard', note: style(seen() !== 'natural' ? seen() : stage()).name, fn: () => menu() }; }
  function menu(said) {
    scene.job = null; const k = knife(), c = conditions(), now0 = form(), rows = []; scene.on = !!k; scene.phase = 'menu'; scene.c = c; scene.kn = k; SELF.held = k ? 'knife' : null; api.view = true; document.body.classList.add('beard16');
    if (k) for (const to of ['shaved', 'goatee', 'stubble', 'short', 'boxed', 'tuft', 'point']) if (can(to)) rows.push({ id: 'cut16-' + to, n: to === now0 ? 'Tidy its edges' : NAMES[to], fn: () => begin(to) });
    if (mm() > 6 && (holds() || st().wet < .3) || st().nick && !st().nick.washed) rows.push({ id: 'cut16-wash', n: 'Wash it out', fn: () => { wash(1); water(); menu('The water comes away cloudy, then clear.'); } });
    if (!rows.length) rows.push({ id: 'cut16-leave', n: 'Leave it', fn: close });
    ALVARO_WEAR.page = { title: 'Your beard', note: said || face() + ' ' + (k ? can('shaved') ? hands(c) : '' : 'You have no knife. A sword is no razor.'), rows, back: close, leave: rows[0].id === 'cut16-leave' ? 'Back' : 'Leave it' }; ALVARO_WEAR.select(0);
  }
  function close() { scene.on = false; scene.job = null; scene.phase = ''; api.view = false; document.body.classList.remove('beard16'); SELF.L.to = SELF.R.to = 0; SELF.L.w = SELF.R.w = 0; ALVARO_WEAR.page = null; ALVARO_WEAR.select(0); }
  function aim(q, u) {   /* the edge at u of its way down a stroke */
    const a = SELF.R, k = ease(u); put(a.C, q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k, q.a[2] + (q.b[2] - q.a[2]) * k); put(a.D, q.d[0], q.d[1], q.d[2]); put(a.S, q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]); SELF.Yaw = q.yaw; SELF.Pitch = q.pitch;
    /* the other hand draws the skin tight on the far side */
    const l = SELF.L, m = q.at === 'cheek' ? .55 : .12; l.to = q.at === 'cheek' && q.side < 0 ? 0 : 1; put(l.C, -(.056 - .042 * m), .016 - .014 * m, -.082 - .078 * Math.min(1, m)); put(l.D, -.036, -.042, -.016); put(l.S, 0, -1, 0);
  }
  /* what is left of each part once n strokes are done; a part no stroke is drawn for goes down with the rest. The last stroke is done(): the shape is only there when all of it is */
  function taken(n) { const plan = PLAN[scene.to], had = [0, 0, 0], all = [0, 0, 0]; for (let i = 0; i < plan.length; i++) { const z = ZONE[plan[i]]; all[z]++; if (i < n) had[z]++; } set(scene.from.map((v, z) => v + (scene.goal[z] - v) * (all[z] ? had[z] / all[z] : n / plan.length))); }
  function begin(to) {
    scene.from = three(); scene.goal = left(to, false); scene.was = stage(); scene.on = true; scene.to = to; scene.i = 0; scene.cuts = 0; scene.note = ''; scene.osc = 0; scene.phase = 'wait'; scene.t = 0; scene.steady = true; for (const a of [SELF.L, SELF.R]) { a.w = 0; a.fresh = true; a.to = 1; a.roll = 0; a.out = .5; } SELF.last = performance.now() / 1000; aim(STROKE[PLAN[to][0]], 0); for (const a of [SELF.L, SELF.R]) { a.c.set(a.C); a.d.set(a.D); a.s.set(a.S); }
    water(); page();
  }
  function page() {
    const q = STROKE[PLAN[scene.to][scene.i]], w = scene.phase === 'wait';
    ALVARO_WEAR.page = { title: NAMES[scene.to], leave: 'Stop', note: (scene.note ? scene.note + ' ' : '') + q.n + '. ' + (!w ? '' : scene.steady ? 'Your hand is steady.' : 'Your hand shakes.'), rows: [{ id: 'cut16-stroke', n: w ? 'Draw the blade' : '…', fn: stroke }], back: stop }; ALVARO_WEAR.select(0);
  }
  function stroke() {
    if (scene.phase !== 'wait' || SELF.R.w < .85) return; const q = STROKE[PLAN[scene.to][scene.i]]; scene.phase = 'stroke'; scene.t = 0; scene.note = ''; scene.slip = Math.random() < strokeOdds(scene.c, scene.to, scene.steady);
    scrape(.95, mm() / 20); try { if (scene.i === 0) caption('The blade scrapes.'); } catch (_) {} page(); return q;
  }
  function stop() {   /* half done is worse than not begun */
    if (scene.i > 0 && scene.phase !== 'done') { const s = st(); set(three(), null, { by: 0, crooked: true }); s.told = true; menu('You stop with half of it done. It shows.'); } else menu();
  }
  function done() {
    const to = scene.to, q = style(to), crooked = q.shape && Math.random() < crookedOdds(scene.c, to), r = cutBy(null, to, { crooked, sure: true, was: scene.was, left: scene.goal }); st().told = true; if (!scene.cuts) wash(1); water(); api.last = { to, cuts: scene.cuts, crooked, r };
    const cut = scene.cuts ? (scene.cuts > 1 ? ' You cut yourself more than once.' : ' You cut yourself once.') : '';
    const v = mm(), again = crooked && v * .72 >= q.least;
    if (!crooked) return menu((to === 'shaved' ? 'Bare skin, and the wind on it.' : q.shape ? 'It holds its shape. For a few days.' : 'Shorter. Even, more or less.') + cut);
    scene.phase = 'done'; ALVARO_WEAR.page = { title: 'Your beard', note: 'One side sits higher than the other.' + cut, back: () => menu(), rows: [again ? { id: 'cut16-level', n: 'Take the other side down to match', fn: () => { set(three().map(x => x * .72)); begin(to); } } : { id: 'cut16-off', n: 'Cut it short and be done', fn: () => begin(v > 11 ? 'short' : 'shaved') }, { id: 'cut16-keep', n: 'Leave it crooked', fn: () => menu() }] }; ALVARO_WEAR.select(0);
  }
  function sceneTick(dt) {
    if (!scene.on) return; if (scene.job) { if (!ALVARO_WEAR.active || !ALVARO_WEAR.page) { const j = scene.job; close0(); j.left(); } else scene.job.tick(dt); return; }      /* his hair at the same water, with the same hands: 055zzz7p */
    if (!ALVARO_WEAR.active || !ALVARO_WEAR.page) { /* hit, or called away */ if (scene.i > 0 && (scene.phase === 'wait' || scene.phase === 'stroke')) st().crooked = true; scene.on = false; api.view = false; document.body.classList.remove('beard16'); return; } scene.t += dt; const a = SELF.R, plan = PLAN[scene.to];
    if (scene.phase === 'menu' || scene.phase === 'done') { SELF.R.to = SELF.L.to = 0; SELF.Yaw = SELF.Pitch = 0; return; }
    const q = STROKE[plan[scene.i]];
    if (scene.phase === 'wait') { aim(q, 0); scene.osc += dt; const T = shake(scene.c), duty = cl(.16 + T * 1.05, .16, .74), was = scene.steady; scene.steady = (scene.osc % 2.9) / 2.9 >= duty;
      if (!scene.steady) { const j = .0016 + .005 * T; a.C[0] += Math.sin(scene.osc * 47) * j; a.C[1] += Math.sin(scene.osc * 39 + 1) * j; if (was) try { rumble(.08 + T * .25, .12, 260); } catch (_) {} } if (was !== scene.steady) page(); }
    else if (scene.phase === 'stroke') { const u = scene.t / 1.0; aim(q, u);
      if (scene.slip && u > .55) { scene.slip = false; scene.cuts++; nick(q.at, q.side, .07 + shake(scene.c) * .16 * (.6 + Math.random() * .6), scene.kn && scene.kn.poor); scene.note = 'The blade slips, and the water takes the red.'; }
      if (u >= 1) { scene.i++; if (scene.i >= plan.length) { done(); return; } taken(scene.i); scene.phase = 'wait'; scene.t = 0; scene.osc = Math.random() * 2.9; scene.steady = true; if (scene.i === 2) water(); page(); } }
  }
  /* his face fills the water while he is at it */
  { const cine = cinematicFrame69; cinematicFrame69 = function () {
      if (gil.on) { const g = gilCamera(); if (g) { CONV78.shot = false; return g; } }
      if (!ALVARO_WEAR.active || !api.view) return cine.apply(this, arguments);
      const v = ALVARO_WEAR.viewState, H = bodyDims(playerDNA(), FAM.age).H * HSC, a = ALVARO_WEAR.yaw() + v.orbit, ty = P.y + H * .855, y = ty - H * (.13 - v.tilt * .2), up = innerWidth < innerHeight, low = !up && innerHeight < 440, d = H * (up ? .62 : .50) * Math.max(.7, v.zoom);   /* a phone upright: his face above the words; on its side: beside them */
      return { x: P.x - Math.sin(a) * d, y, z: P.z - Math.cos(a) * d, yaw: a + Math.PI + (up ? 0 : low ? .33 : .075), pitch: Math.atan2(ty - y, d) - (up ? .20 : 0) }; }; }
  { const f = camFovY; camFovY = function (asp) { return gil.on ? (asp < 1 ? 46 : gil.fov) * Math.PI / 180 : f.apply(this, arguments); }; }
  { const vm = drawViewModel; drawViewModel = function () { if (gil.on) return; return vm.apply(this, arguments); }; }
  { const dp = drawProps; drawProps = function () { const r = dp.apply(this, arguments); if (gil.on) try { gilDraw(); } catch (x) { fail(x); } return r; }; }
  HH.on('drawAmbient:after', L => { const r = gil.on ? GILS : ALVARO_WEAR.active && scene.on ? SELF : null; if (!r && !gil.on) return; try {
      const keep = C117.q, q = PROPS; let n = 0; if (r && r.shown) { q[n].m = r.held === 'razor' ? 'razor16b' : r.held === 'shears' ? 'shears16b' : scene.kn && scene.kn.poor ? 'bone16b' : 'knife16b'; q[n++].M = r.PM; } if (gil.on) { q[n].m = 'log16b'; q[n++].M = gil.LM; } if (!n) return;
      LIST.length = 0; for (let i = 0; i < n; i++) LIST.push(q[i]); C117.q = LIST; try { c117Draw(L); } finally { C117.q = keep; restoreProgE(); } } catch (x) { fail(x); } }, { id: 'drawAmbient@beard16', owner: 'claude1', order: 1200 });
  const PROPS = [{ m: '', M: null }, { m: '', M: null }], LIST = [];

  /* ---------- Gil and the razor ----------
     He is the one man who knows the name, and he is owed for it. How the talk goes hangs on his share. */
  const gil = { on: false, e: null, to: null, x: 0, y: 0, z: 0, yaw: 0, gx: 0, gy: 0, gz: 0, shot: 'wide', t: 0, last: 0, st: 0, i: 0, hold: false, cut: false, smile: 0, fov: 34, side: 1, LM: new Float32Array(16), last0: 0 };
  function gilState() { try { const G = ST114.gil || {}, q = ST114.q && ST114.q['q.gil.share']; if (G.sold || (law.rel && law.rel.Gil || 0) <= ST115_Q.gil.regardFloor) return 'enemy'; if (G.settled) return 'paid'; if (ST114.flags && ST114.flags.gilThreatened || q && q.outcome === 'refused') return 'refused'; return 'owed'; } catch (_) { return 'owed'; } }
  function gilCan(e) { try { return founder() && !!e && !!e.v && !e.dead && e.v.name === 'Gil' && !e.v.captive && !e.hidden && !IN.on && !bmOn && !CB.swing && gilState() !== 'enemy' && nearStoryActor69(e) && s118Private(e) && (can('shaved') || SHAPES.some(s => can(s.id))) && mm() >= 1.2 && st().gil.day !== dayCount; } catch (_) { return false; } }
  /* the list shows three at a time and has up to fifteen: this one opens the second page. The first page stays as it was, and so does what a tap of Y does */
  function onPageTwo(a, o) { a.splice(Math.min(3, a.length), 0, o); }
  HH.on('actionsFor:filter', a => { try { const e = tgtEnt; if (e && e.v && e.v.name === 'Gil' && gilCan(e) && !a.some(o => o.n === 'Ask Gil for a shave')) onPageTwo(a, { n: 'Ask Gil for a shave', ic: '', fn: () => gilStart(e) }); } catch (_) {} return a; }, { id: 'actionsFor@beard16-gil', owner: 'claude1', order: 1210 });
  const TALK = {
    open: {
      paid: ['(He has a cut log on its end before you ask.) “Sit, Mateo. Square men get the sharp side.”', '(He holds out his palm first.) “Two coins. I said we were square. I did not say free.”', '(He points at the log.)'],
      owed: ['(He turns a cut log on its end and pats it. A razor opens in his other hand.) “Sit. It was a barber’s. He owed me as well.”', '(He wipes the razor on his sleeve.) “Sit. No charge. It all goes on the one bill.”', '(The log is already on its end.)'],
      refused: ['(He looks at your throat before he looks at you.) “You want steel there. My steel. Today.”', '(He opens the razor and waits for you to think better of it.) “Still brave. Or still hairy.”', '(He opens the razor. He says nothing.)'] },
    blade: {
      paid: [{ l: '(The edge comes up under your jaw and rests there.) “I used to think about this. Your throat, my hand. It went another way in my head.”', a: [
          ['now', '“And now?”', '“Now I think about my dinner.”', 1, 'He asked what I think about now, with my razor on him. I told him dinner.'], ['nights', '“You had every night on the ship for it.”', '(He smiles. The blade does not move.) “I know how many nights there were.”', 0, 'He knows I could have done it on the ship.'], ['still', '(Hold still. Say nothing.)', '“Good. That is how a gentleman sits.”', 1, 'He sat still under my razor and did not talk.']] },
        { l: '(He pulls the skin tight with his thumb.) “A steward who pays. They will put up a statue. No nose on it, but a statue.”', a: [
          ['nose', '“Give it yours.”', '(A breath, down that nose.) “Mind the blade when you are funny.”', 1, 'He makes jokes with a razor on his neck.'], ['owe', '“I pay what I owe.”', '“You pay what is looking at you. It is not the same.”', 0, 'He says he pays what he owes.']] }],
      owed: [{ l: '(Cold steel under your jaw. He is in no hurry.) “%N coins. I carried the other end of that chest, your lordship. My back remembers it in the mornings.”', a: [
          ['promise', '“You will have it before the year turns.”', '(One long stroke, chin to ear.) “I heard that. The razor heard it too.”', 1, 'He promised me my share before the year turns, with my razor on his neck.'], ['dead', '“Cut me, and a dead man owes you.”', '(He laughs down his nose.) “That is all that keeps your collar clean.”', 0, 'He knows why I will not cut him. He said it out loud.'], ['lord', '“A gentleman does not talk money in the chair.”', '(He smiles.) “No. He sits very still.”', -1, 'He played the lord with me, alone, with my razor on his neck.']] },
        { l: '(He stops with the edge on the apple of your throat.) “The other one was shaved, you know. The real one. I was close enough to see.”', a: [
          ['like', '“Then make me look like him.”', '“I am trying. You keep talking like you.”', 1, 'He asked me to make him look like the dead man.'], ['dont', '“Do not speak of him.”', '(He smiles.) “Why? He never says anything back.”', -1, 'He does not like to hear about the dead man.'], ['look', '(Look at him. Say nothing.)', '(He looks back longer than a barber should. Then he goes on.)', 0, 'I spoke of the dead man and he only looked at me.']] }],
      refused: [{ l: '(The edge sits where the blood runs closest.) “You told me there was no share. Say it again. Slowly. Mind your chin.”', a: [
          ['own', '“There is a share. I should not have said it.”', '(The blade lifts by a hair.) “Is that you talking, or the razor?”', 2, 'He took it back. He said there is a share. My razor was on his neck when he said it.'], ['say', '“I said it. I still say it.”', '(He smiles.) “Then this is only a shave.”', -1, 'He told me again there is no share, with my razor on his neck.'], ['swallow', '(Swallow. Say nothing.)', '“I felt that.”', 0, 'I asked him about my share with a razor on his neck. He swallowed.']] },
        { l: '(He says nothing until the last of it, under your jaw.) “Ships carry letters. They carry razors too. I have not decided which I like.”', a: [
          ['settle', '“Name what would settle it.”', '“You know the number. It has not changed. You have.”', 1, 'He asked what would settle it.'], ['neck', '“You are fond of your own neck.”', '(He smiles.) “There he is. Good morning, Mateo.”', 0, 'For a moment he spoke like the man I met on the road.']] }] },
    quiet: '(He works without a word. The razor is loud.)',
    end: { shaved: ['(He turns your face to the light with one thumb.) “There. Don Álvaro de Lerma. He never looked so well.”', '(He wipes the razor twice and closes it.) “Go and be looked at.”'], stubble: ['“I left you a week of it. Tell them you were at sea.”'], short: ['“Short. It says you work. That will frighten them.”'],
      goatee: ['(He leaves the chin as if it smelled.) “Your dead man was shaved. All of him. You keep the one thing they will ask about.”', '“There. Your chin, your neck.”'],
      boxed: ['“Square as a door. I have hung worse.”'], tuft: ['(He leans back to see the whole of it.) “I never saw that on a living man. You made it up.”'], point: ['“You could sign with that. Nobody will look at your eyes now. Was that the idea?”'] } };
  /* the ground he sits on: flat, with room for Gil behind him and for the eye in front */
  function place(e) {
    let best = null; for (let k = 0; k < 16; k++) { const a = P.yaw + k * Math.PI / 8, fx = -Math.sin(a), fz = -Math.cos(a), y = c117Gy(P.x, P.z); let bad = 0; const g = c117Gy(P.x - fx * .32, P.z - fz * .32); bad += Math.abs(g - y) * 5 + (Math.abs(y - P.y) > .6 ? 4 : 0);
      for (const [f, s, h] of [[1.0, .5, 1.1], [1.9, 1.0, 1.3], [1.0, -.5, 1.1], [-.5, 0, 1.2], [-.5, 0, .7]]) if (cameraBlocked63(P.x + fx * f - fz * s, y + h, P.z + fz * f + fx * s)) bad += 3; bad += k * .01; if (!best || bad < best.bad) best = { bad, a, y, g }; }
    const a = best.a, fx = -Math.sin(a), fz = -Math.cos(a); gil.x = P.x; gil.y = best.y; gil.z = P.z; gil.yaw = a; gil.gx = P.x - fx * .33 - fz * .04; gil.gz = P.z - fz * .33 + fx * .04; gil.gy = c117Gy(gil.gx, gil.gz); if (Math.abs(gil.gy - gil.y) > .3) gil.gy = gil.y;
    const M = c117TRS(gil.x + fx * -.02, gil.y, gil.z + fz * -.02, a + .4, 0, 0, HSC); gil.LM.set(M); gil.eye = null; MH[15] = 0; return best;
  }
  function gilStart(e) {
    if (!gilCan(e)) return false; const n = st().gil.n, mode = gilState(); gil.e = e; gil.mode = mode; gil.cut = false; gil.fee = mode === 'paid' && n > 0 && (law.purse || 0) >= 2 ? 2 : 0;
    const said = mode === 'paid' && n > 0 && !gil.fee ? '(He looks at your purse, then at your chin.) “On the bill, then. We are good at bills, you and I.”' : TALK.open[mode][Math.min(n, 2)], list = [];
    for (const to of ['shaved', 'short', 'stubble']) if (can(to) && list.length < 2) list.push({ id: to, text: { shaved: '“Take it all off.”', short: '“Leave it short.”', stubble: '“Leave me a few days of it.”' }[to], run: () => gilWork(e, to) });
    const sh = SHAPES.filter(s => can(s.id)), ask = { goatee: '“Only the cheeks. My lip and my chin stay.”', boxed: '“Square it. Clean edges.”', tuft: '“All of it off but the moustache, and a tuft on the chin.”', point: '“Draw it to a point.”' };
    if (sh.length === 1) list.push({ id: sh[0].id, text: ask[sh[0].id], run: () => gilWork(e, sh[0].id) }); else if (sh.length) list.push({ id: 'shape', text: '“I want a shape to it.”', run: () => gilPage(e, 'shape', '(He tilts his head one way, then the other.) “Go on. Draw it in the air.”', sh.map(s => ({ id: s.id, text: ask[s.id], run: () => gilWork(e, s.id) }))) });
    list.push({ id: 'no', text: '“Another day.”', run: () => { if (mode === 'refused') storyResponse69(e, '(The razor closes.) “It will keep.”'); else endStoryScene69(); } });
    return playStoryScene69({ id: 'beard16-ask', actor: e, title: 'Gil · a razor', gesture: 'listen', line: said, choices: list });
  }
  function gilPage(e, id, line, choices) { gil.smile = /smiles|laughs/.test(line) ? .6 : id === 'end' ? .25 : 0; return playStoryScene69({ id: 'beard16-gil-' + id, actor: e, title: gil.job ? gil.job.title : 'Gil · a razor', gesture: 'listen', line, choices }); }
  /* on the log, with Gil behind him. job: something else than a shave (055zzz7p: his hair), with aim, sound and left of its own */
  function seat(e, to, hold, job) {
    gil.e = e; gil.to = to; gil.job = job || null; GILS.held = job && job.held || 'razor'; place(e); gil.on = true; ALVARO_WEAR.bare = true; gil.t = 0; gil.i = 0; gil.st = 0; gil.hold = !!hold; gil.shot = 'blade'; gil.last = performance.now() / 1000; for (const a of [GILS.L, GILS.R]) { a.fresh = true; a.w = 1; a.to = 1; } GILS.own = false; GILS.lean = -.40; GILS.Pitch = GILS.pitch = -.42; GILS.L.out = .55; GILS.R.out = .55; SIT.k = 4; gilAim(); for (const a of [GILS.L, GILS.R]) { a.c.set(a.C); a.d.set(a.D); a.s.set(a.S); }
  }
  function gilWork(e, to) {
    const n = st().gil.n, mode = gil.mode || gilState(), set0 = TALK.blade[mode] || TALK.blade.owed, B = set0[n]; if (gil.fee) { law.purse -= gil.fee; gil.fee = 0; }
    seat(e, to, !!B); st().gil.day = dayCount;
    if (!B) { if (!gilPage(e, 'work', TALK.quiet, [{ id: 'on', text: '(Hold still.)', run: () => gilEnd(e, to, null) }])) gil.on = false; return; }
    let owe = 80; try { owe = st115GilOwed(); } catch (_) {}
    if (!gilPage(e, 'blade', B.l.replace('%N', owe > 0 ? owe : 'Eighty'), B.a.map(([id, text, line, reg, mem]) => ({ id, text, run: () => { try { if (reg) addFriend(e, reg); remember68(e, 'razor-' + id, mem, id71(P)); event71('razorAtThroat', { by: id71(e), said: id, mode }); } catch (_) {} gil.hold = false; gil.shot = 'near'; gil.st = 0; gilPage(e, 'answer', line, [{ id: 'on', text: '(Hold still.)', run: () => gilEnd(e, to, id) }]); } })))) gil.on = false;
  }
  function gilEnd(e, to) {
    const r = cutBy(e, to, {}); gil.cut = true; const s = st(), L = TALK.end[to] || TALK.end.shaved, k = 'gil-end-' + to, line = L[Math.min(L.length - 1, s.said[k] ? 1 : 0)]; s.said[k] = dayCount; s.gil.n++; s.told = true; api.last = { to, by: 'Gil', r }; gil.hold = true; gil.shot = 'end'; gil.off = true; GILS.R.to = 0; try { remember68(e, 'shave', 'I shaved the steward.', id71(P)); } catch (_) {}
    gil.done = true; if (!gilPage(e, 'end', line, [{ id: 'up', text: '(Stand up.)', run: () => { gilOff(); endStoryScene69(); } }])) gilOff();
  }
  function gilOff() { gil.on = false; gil.job = null; ALVARO_WEAR.bare = false; gil.done = false; gil.off = false; GILS.shown = false; GILS.R.to = GILS.L.to = 1; }
  function gilAim() {   /* the left hand holds his chin up; the razor goes down the cheek, over the jaw, up the throat */
    if (gil.job) { gil.job.aim(gil, GILS, SIT); return; }
    const u = ease(cl(gil.st / 1.25)), q = gil.hold && !gil.done ? { a: [.034, -.066, -.082], b: [.034, -.066, -.082] } : [{ a: [.066, .034, -.074], b: [.060, -.024, -.090] }, { a: [.058, -.010, -.100], b: [.030, -.034, -.132] }, { a: [.036, -.080, -.064], b: [.028, -.040, -.116] }][gil.i % 3], a = GILS.R;
    put(a.C, q.a[0] + (q.b[0] - q.a[0]) * u, q.a[1] + (q.b[1] - q.a[1]) * u, q.a[2] + (q.b[2] - q.a[2]) * u); put(a.D, .108, -.022, .012); if (gil.hold) put(a.S, -.2, 1, -.5); else put(a.S, q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]);
    const l = GILS.L; put(l.C, gil.off ? -.062 : -.046, gil.off ? -.030 : -.046, gil.off ? -.050 : -.094); put(l.D, -.060, -.010, .020); put(l.S, 0, 1, 0);
    SIT.Pitch = gil.done ? -.02 : gil.hold || gil.i % 3 === 2 ? .30 : .14; SIT.Yaw = gil.done ? -.22 : gil.hold ? -.06 : gil.i % 3 === 0 ? -.24 : -.10;
  }
  const FACE = () => Object.assign({}, FNEU), SFACE = FACE(), GFACE = FACE();
  const SOPT = { face: SFACE, pose117: 'sit', k117: 0, spd: 0, look: 0, noGround118: true, beard16: SIT }, GOPT = { face: GFACE, spd: 0, look: 0, noGround118: false, beard16: GILS };
  function gilDraw() {
    const t = performance.now() / 1000, dt = Math.min(.1, Math.max(0, t - gil.last)); gil.last = t; gil.t += dt; if (!CINE69.scene || !/^beard16-/.test(CINE69.scene.id || '')) { gilLeft(); return; }
    if (!gil.hold) { const s0 = gil.st; gil.st += dt; if (s0 < .02 || s0 === 0) { if (gil.job) gil.job.sound(gil); else scrape(1.15, mm() / 20, true); } if (gil.st > 2.1) { gil.st = 0; gil.i++; } } gilAim();
    const L = rideL(1), res = HU.res, det = HU.singleActorDetail; SOPT.pose117 = 'sit'; SOPT.beard16 = SIT; GOPT.beard16 = GILS; GFACE.smile = gil.smile; GFACE.brow = .1; SFACE.wide = gil.hold && !gil.done ? .22 : 0; SFACE.browIn = gil.hold && !gil.done ? .12 : 0;
    try { HU.res = Math.max(1.35, res || 1); HU.singleActorDetail = 1.35; drawHumanMesh(playerDNA(), FAM.age, 'everyday', null, gil.x, gil.y, gil.z, gil.yaw, 0, 0, t, SOPT, L); drawHumanMesh(dnaOf(gil.e), gil.e.v.age ?? 36, 'everyday', null, gil.gx, gil.gy, gil.gz, gil.yaw + .04, 0, 0, t + 3.1, GOPT, L); } finally { HU.res = res; HU.singleActorDetail = det; restoreProgE(); }
  }
  /* he got up before it was done */
  function gilLeft() { if (gil.job) { const j = gil.job; gilOff(); j.left(); return; } const e = gil.e, began = !gil.cut && !gil.done && gil.i > 0; const to = gil.to; gilOff(); if (began && to) { const t = left(to, true); set(three().map((v, i) => v + (t[i] - v) * .5), null, { by: 0, crooked: true }); try { npcSay(e, 'Half a gentleman. Come back for the other half.', 3800); } catch (_) {} } }
  const SHOTS = { blade: [1.34, -.60, .20, .19, 42, .03], near: [1.06, -.80, .12, .15, 40, .02], end: [.86, .36, .06, .07, 34, -.04] };
  function gilCamera() {
    if (!CINE69.scene || !/^beard16-gil/.test(CINE69.scene.id || '')) return null; /* [how far off, how far round, over his face, what it looks at over his face, the lens] */
    const V = SHOTS[gil.shot] || SHOTS.blade, k = 1 - .04 * Math.min(1, gil.t / 14), hy = MH[15] ? MH[13] : gil.y + .86, hx = MH[15] ? MH[12] : gil.x, hz = MH[15] ? MH[14] : gil.z;
    const a = gil.yaw + V[1], fx = -Math.sin(a), fz = -Math.cos(a), d = V[0] * k; gil.fov = V[4]; if (!gil.eye) gil.eye = [hx, hy, hz]; const E = gil.eye; E[0] += (hx - E[0]) * .06; E[1] += (hy - E[1]) * .06; E[2] += (hz - E[2]) * .06; const x = E[0] + fx * d, z = E[2] + fz * d, y = E[1] + V[2], ty = E[1] + V[3];
    return { x, y, z, yaw: a + Math.PI + V[5], pitch: Math.atan2(ty - y, d) }; }
  /* while the scene draws him at the chair he is not also standing beside it (the frame is drawn in more than one pass) */
  { const h = humanDraw; humanDraw = function (e) { if (gil.on && e === gil.e) return true; return h.apply(this, arguments); }; }

  /* ---------- what people say ----------
     Only when they can see his face. K: what they see. Each line is said once by one person, and they remember it. */
  const LINES = {
    'crew.fray-tomas': { goatee: 'Half shaved, Don Álvaro, or half unshaved? The record has room for one of them.', clean: 'Shaved. Then I may write “gentleman” and not have to explain it.', short: 'Is it a vow, Don Álvaro, or grief, or only a dull knife? I ask because I must choose one word.', full: 'In Castile they would ask whose son you were. I only ask when you last sat still.', long: 'I have seen beards like that come home from Moorish prisons. The men inside them had reasons.', boxed: 'It has corners. Vanity usually hides them.', tuft: 'Three small beards where God put one. I will leave it out of the record.', point: 'Our Lord wore His plain. I say only that.', crooked: 'One side is more contrite than the other.', nick: 'A cut. From shaving, I hope. I had begun another page.' },
    'crew.battista': { goatee: 'A gentleman takes off all of it. A clerk notices that. So does a creditor.', clean: 'Better. A shaved man gets his credit at sight.', short: 'Every day without a razor costs a man half a point of interest. I have done the sum.', full: 'With a beard like that the bank asks for a second signature.', long: 'I would not lend that beard a rowing boat.', boxed: 'Straight edges. I trust a man who can draw a line.', tuft: 'Turned up at the ends like a Venetian boat. I do not mean it kindly.', point: 'How much did that cost you? In time, I mean. Time is money with hair on it.' },
    'crew.ines': { goatee: 'You missed a piece. The middle.', clean: 'Good. Now I can see when you are lying.', short: 'Flour sticks to hair like that. Stay out of my oven.', full: 'Shave or help. You look like a man waiting to be served.', long: 'Something could nest in that. Not near my bread.', boxed: 'Very straight. The shed could use some of that.', tuft: 'You had time for that?', point: 'You had time for that?', dirty: 'That is my soup in your beard. From two days ago.' },
    'crew.arkaitz': { goatee: 'You left them a handle.', clean: 'Good. Nothing to grab.', short: 'Dull knife?', full: 'The strap of a helmet will hate that.', long: 'A man can hold you by that. I would.', tuft: '…No.', point: 'It points. At what?', nick: 'Who won?' },
    'crew.samuel': { goatee: 'Where we come from a beard is a question. You have brought half of one.', short: 'Keep it short, or keep a reason ready.', full: 'Wash it every day. What lives in it does not care about your title.', nick: 'Wine on that, a clean cloth, and your fingers nowhere near it.', dirty: 'There is old blood in that beard. Wash it before I have to.', bad: 'That cut is hot. Sit down with me before it is a fever.' },
    'crew.diego': { goatee: 'Kept a piece of the voyage, have you.', clean: 'Smooth as a landsman.', stubble: 'Nobody shaves well at sea. By the second week you know who a man is.', short: 'Every man I sailed with looked like that by the islands.', long: 'You look like the men who did not come back. Some of them did, and looked like that.' },
    'crew.gil': { goatee: 'A hidalgo shaves, Mateo. That chin will talk before you do.', stubble: 'You are growing into somebody. Careful which one.', full: 'With that on I would have to look twice. Remember it, if a ship ever comes asking.', long: 'Nobody could hang Don Álvaro with that on. They would not find the neck.', nick: 'You did that yourself? And you worry about me.' },
    'orig.willa-reed': { goatee: 'They said the gentlemen have bare faces. You forgot some.', clean: 'You took it off. A visitor again.', short: 'I counted your shirts. Now I count your chin. It says you mean to stay.', long: 'Long. Then your knife is busy with something better.', tuft: 'Who has that much time?' },
    'orig.ivo-reed': { clean: 'It comes back. Again, tomorrow.', long: 'Tie that before you hold a staff. Then again.' },
    'orig.toma-fen': { short: 'Clay gets into that. I am only telling you.', full: 'Clay gets into that. I did tell you.', boxed: 'You trimmed it like a pot foot. I mean it well.' },
    'orig.nessa-clay': { goatee: 'That one is not for them, is it?', clean: 'Who told you to take it off?', full: 'Who is it you do not want to look like?', boxed: 'Who is it for?', tuft: 'Who is it for?', point: 'Who is it for?' },
    'orig.lina-fen': { goatee: 'You stopped half way. Tired?', clean: 'So that is the chin. I have seen better.', dirty: 'Salt. Soup. Somebody’s blood. I could plant that.', nick: 'With your own hand? Water on it. If it goes hot, come. Do not be brave.', bad: 'Hot. Sit. I said do not be brave.' },
    'orig.amara-vale': { clean: 'A bare throat, and you bring it to my table.', full: 'It hides your mouth. I was reading that.' },
    'orig.soren-moss': { goatee: 'A boy’s beard. It knows where it wants to go, at least.', clean: 'A grandson’s face. It will be harder to be angry at.', full: 'Now the grandsons can stop calling you the boy from the ship.', point: 'Men wore that shape here before there were ships. Nobody told you, so I will let you keep it.' },
    'orig.dara-wren': { clean: 'I saw you at the water with the knife. You cut against the grain. I saw that too.', nick: 'I saw the red go down the stream before I saw you.' },
    'orig.oren-clay': { clean: 'Cold tonight. You will miss it.', full: 'Warm in the wind. Keep it.', long: 'Warm in the wind. Keep it.' },
    'orig.mira-vale': { clean: 'My father kept his razor until it was a thread. After that he looked like everyone.', tuft: 'I know the word for that in two tongues. Neither is polite.', full: 'Unshaven, and it says steward on your paper. I would not send them together.' },
    'orig.tobin-moss': { full: 'That is more than I ever grew, and I am up a ladder all… never mind. Good beard.', tuft: 'We had a goat with one of those. Good goat.' },
    'orig.asha-wren': { clean: 'Bald as an egg, and he smiles, and he smiles.', point: 'Oh, the goat has come down, the goat has come down.', long: 'You could string that. Sit still and I will find the note.' },
    'orig.kellan-fen': { short: 'Half a fingernail. Do not congratulate yourself.', full: 'One finger’s width. Four more and it is a beard.', long: 'Four fingers. Now it is a beard.' },
    'orig.bram-vale': { clean: 'My father’s people shave to look honest. It takes them all morning.', full: 'Careful. One more month and somebody will ask you for directions.' } };
  const SETTLER = { goatee: ['Is that how they wear it in Lerma, Don Álvaro?', 'I thought a gentleman shaved all of it.'], clean: ['That is more like a steward.', 'Shaved. Is it a feast day?'], stubble: ['A week from a razor, like the rest of us.'], short: ['Your beard is coming in, Don Álvaro.', 'Has the steward lost his razor?'], full: ['My grandfather wore one like that. He was not steward of anything.', 'Who died, Don Álvaro?'], long: ['I took you for a castaway.', 'He looks like a man back from the Moors.'],
    boxed: ['Very square. Is that how they wear it in Burgos?'], tuft: ['Is it finished, or did the knife break?', 'Is that how they wear it at court now?'], point: ['You could hang a lantern on that.'], crooked: ['It is lower on the left, Don Álvaro.'], dirty: ['You have some supper left, sir. There.'], nick: ['That will teach the knife its place.'] };
  const ISLAND = { goatee: ['You kept some of it. Good.'], clean: ['Where did you put it?'], short: ['It is growing in. So are you, maybe.'], full: ['Now you look like somebody’s uncle.'], long: ['Comb it. The wind has been living there.'], boxed: ['Did somebody do that to you?'], tuft: ['Did somebody do that to you?'], point: ['It looks like it wants something.'], dirty: ['The sea is still in your beard.'] };
  const KPH = [{ id: 'b16cut', k: 'Si kesiltha. Ela.', gloss: 'you cut-past-I.saw. water', en: 'You cut yourself, I saw it. Water.', use: 'To someone with a fresh cut', words: [{ f: 'Si', lemma: 'si', sfx: [] }, { f: 'kesiltha', lemma: 'kesa', sfx: ['il', 'tha'] }, { f: 'Ela', lemma: 'ela', sfx: [] }] },
    { id: 'b16salt', k: 'Sise. Ela kuthe.', gloss: 'salt. water take', en: 'Salt. Take water to it.', use: 'To someone with the sea dried on them', words: [{ f: 'Sise', lemma: 'sise', sfx: [] }, { f: 'Ela', lemma: 'ela', sfx: [] }, { f: 'kuthe', lemma: 'kuthe', sfx: [] }] }];
  try { if (typeof KEILAN72 !== 'undefined') for (const p of KPH) if (!KEILAN72.phrases.some(x => x.id === p.id)) KEILAN72.phrases.push(p); } catch (_) {}
  const LITTLE = ['orig.oren-clay', 'orig.ivo-reed', 'orig.toma-fen'];
  /* what there is to see, the plainest thing first */
  function sights() { const s = st(), v = mm(), sh = seen(), out = []; if (s.nick && s.nick.bad) out.push('bad'); else if (s.nick && now() - s.nick.day < .4) out.push('nick'); if (v > 8 && holds()) out.push('dirty'); if (s.crooked && v > 2) out.push('crooked'); else if (sh !== 'natural') out.push(sh); else if (v >= 1.2) out.push(stageOf(v)); else if (now() - s.cutAt < .8) out.push('clean'); return out; }
  const sight = () => sights()[0] || null;
  function sees(e) { try { if (!e || !e.v || e.dead || e.hidden || e.v.sleeping || e.v.captive || e.cop || e.brawl || e._dyT !== undefined || (e.v.age ?? 30) < 14) return false; const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz); if (d > 4.6 || d < .3 || Math.abs(P.y - e.y) > 2) return false;
    if ((-Math.sin(e.yaw || 0) * dx - Math.cos(e.yaw || 0) * dz) / d < .25 || (Math.sin(P.yaw) * dx + Math.cos(P.yaw) * dz) / d < .1) return false; /* he faces them, and they him */ return lawLOS(e.x, e.y + 1.45, e.z, P.x, P.y + 1.45, P.z); } catch (_) { return false; } }
  function lineFor(e, k) { const c = cid(e), L = c && LINES[c]; if (L) { if (c === 'crew.gil' && !s118Private(e)) return null; const t = L[k] || k === 'long' && L.full || k === 'crooked' && L.short || null; return t; } const G = e.v.native63 ? ISLAND : SETTLER, l = G[k]; return l ? l[Math.abs(id71(e)) % l.length] : null; }
  const keilan = (c, k) => LITTLE.includes(c) && (k === 'nick' || k === 'dirty' && st().hold.salt > .3);   /* the ones with few words say it in their own language */
  function react(e, k) {
    const s = st(), c = cid(e) || 'u' + id71(e), key = c + '|' + k; if (s.said[key] !== undefined) return false; const t = lineFor(e, k), kei = keilan(c, k); if (!t && !kei) return false;
    s.said[key] = dayCount; s.quiet = now() + .3; if (kei) islanderSay72(e, k === 'nick' ? 'b16cut' : 'b16salt'); else npcSay(e, t, 2600 + t.length * 34);
    const native = !!e.v.native63, why = s.reason && s.reason.k; let f = 0; if (native) f = k === 'short' || k === 'full' ? 1 : 0; else if (c !== 'crew.gil') { if (k === 'clean' && s.lost > 0) f = 1; else if (!why && (k === 'full' || k === 'long')) f = -1; }
    try { if (f) addFriend(e, f); remember68(e, 'beard-' + k, { clean: 'He was shaved, like a man of name.', full: 'The steward had let his beard go. I wondered about him.', long: 'The steward looked like a castaway.' }[k] || 'I had a word with the steward about his beard.', id71(P)); event71('beardSeen', { person: id71(e), what: k }); } catch (_) {}
    /* a doubt about the name goes round once for each length, and a razor takes it back */
    if (!native && c !== 'crew.gil' && !why) try { if (k === 'full' && s.lost < 1 || k === 'long' && s.lost < 2) { s.lost++; addStandings({ settlers: -1 }, 'A steward who does not shave', { public: false }); } else if (k === 'clean' && s.lost > 0) { addStandings({ settlers: s.lost }, 'Shaved, like a steward', { public: false }); s.lost = 0; } } catch (_) {}
    if (k === 'bad' && (c === 'crew.samuel' || c === 'orig.lina-fen')) tend(e); return true;
  }
  /* what a stranger would make of the name from his face: 1 a gentleman, 0 no matter, down to -2 */
  function name() { const s = st(), v = mm(), sh = shape(); if (s.reason) return 0; return sh === 'point' ? -1 : sh !== 'natural' ? 0 : v < 1.2 ? 1 : v < 18 ? 0 : v < 45 ? -1 : -2; }

  /* the friar wants a word for his record, and keeps it */
  HH.on('actionsFor:filter', a => { try { const e = tgtEnt, s = st(); if (founder() && e && cid(e) === 'crew.fray-tomas' && mm() >= 6 && seen() !== 'goatee' && !s.reason && nearStoryActor69(e) && s.said['friar-asked'] !== dayCount && !a.some(o => o.n === 'About the beard')) onPageTwo(a, { n: 'About the beard', ic: '', fn: () => friar(e) }); } catch (_) {} return a; }, { id: 'actionsFor@beard16-friar', owner: 'claude1', order: 1211 });
  function friar(e) { const s = st(); s.said['friar-asked'] = dayCount;
    return playStoryScene69({ id: 'beard16-friar', actor: e, title: 'Fray Tomás · one word', gesture: 'listen', line: '(The pen is already wet.) “A gentleman goes unshaven for three things. Which shall I write?”', choices: [
      { id: 'vow', text: '“A vow. It is between me and God.”', run: () => { s.reason = { k: 'vow', day: dayCount, mm: mm() }; remember68(e, 'beard-vow', 'Don Álvaro told me his beard is a vow.', id71(P)); storyResponse69(e, '(He writes it.) “Then I shall look for it to last.”'); } },
      { id: 'grief', text: '“Grief.”', run: () => { let dead = 0; try { dead = Object.keys(S118.dead || {}).length + ents.filter(x => x.v && x.dead).length; } catch (_) {} if (dead) { s.reason = { k: 'grief', day: dayCount, mm: mm() }; remember68(e, 'beard-grief', 'Don Álvaro goes unshaven for the dead.', id71(P)); addFriend(e, 1); storyResponse69(e, '(The pen stops.) “Yes. I buried them. I will write it plainly.”'); } else { remember68(e, 'beard-lie', 'Don Álvaro said grief. I have buried nobody here.', id71(P)); addFriend(e, -1); storyResponse69(e, '“I have buried nobody here yet, Don Álvaro.” (He writes something longer than one word.)'); } } },
      { id: 'knife', text: '“My knife is dull, Father.”', run: () => { addFriend(e, 1); remember68(e, 'beard-knife', 'Don Álvaro told me his knife was dull. I believed him.', id71(P)); storyResponse69(e, '(A small breath, nearly a laugh.) “That is not one of the three. It is the first I have believed.”'); } }] }); }
  /* a vow that lasts four days */
  function vowCheck(why, to) { if (!why || why.k !== 'vow' || to !== 'shaved' || dayCount - why.day >= 8) return; try { const e = villagers().find(x => !x.dead && cid(x) === 'crew.fray-tomas'); if (e) { addFriend(e, -2); remember68(e, 'beard-vow-broken', 'Don Álvaro’s vow lasted ' + (dayCount - why.day || 1) + ' days.', id71(P)); st().owes = 'vow'; } } catch (_) {} }

  /* ---------- a cut that goes bad ---------- */
  function tend(e) { const n = st().nick; if (!n || !n.bad) return; n.washed = true; n.tended = true; n.until = Math.min(n.until, now() + 1.2); try { remember68(e, 'jaw', 'I cleaned the cut on the steward’s jaw.', id71(P)); } catch (_) {} }
  function nickDay() {
    const s = st(), n = s.nick; if (!n) return; if (n.bad) { if (now() > n.until) { s.nick = null; toast('beard16bad', 'The swelling along your jaw has gone down.', 5000); } return; }
    if (now() - n.day > 3.5) { s.nick = null; return; } if (now() - n.rolled < 1) return; n.rolled += 1;
    if (Math.random() < nickTurns(n)) { n.bad = 1; n.until = now() + 3 + Math.random() * 3; toast('beard16bad', 'The cut by your jaw is hot, and it hurts to chew.' + (villagers().some(e => cid(e) === 'crew.samuel' && !e.dead) ? ' Samuel would know what to do.' : ''), 8000); try { event71('beardCutBad', { by: id71(P) }); } catch (_) {} }
  }

  /* ---------- once a second ---------- */
  let clock = 0, lastDay = -1;
  function second(dt) {
    /* while somebody else is played he looks after himself, and keeps the length he had */
    if (!founder()) { const s = st(); if (!s.away) { settle(s); s.away = true; } return; }
    const s = settle(st()), v = mm(); nickDay();
    /* wet, salt */
    try { const under = P.headWater || typeof SW119 !== 'undefined' && SW119.swim;   /* a swimmer's chin is in it, though his eyes are not */
      const sea = under && !(typeof st116RiverW === 'function' && st116RiverW(P.x, P.z)), rain = MORTAL16.weatherAt(P.x, P.z).rain, k = cl(v / 30, .15); if (under) { s.wet = 1; if (sea && v > 6) s.hold.salt = Math.min(1, s.hold.salt + dt * .08); else { s.hold.salt *= .94; s.hold.blood *= .96; s.hold.food *= .9; } } else if (rain > .15 && !(typeof sunFrac === 'function' && sunFrac(Math.floor(P.x), P.y + 1.2, Math.floor(P.z)) === 0)) s.wet = Math.min(1, s.wet + dt * .02 * rain); else s.wet = Math.max(0, s.wet - dt / (30 + 170 * k) * (1 + 2 * (MORTAL16.fireHeat(P.x, P.z) > 3)));
      /* wet it keeps the cold on him, dry it keeps a little off */
      if (typeof HUNGER16 !== 'undefined' && HUNGER16.PL && !isCreative()) { const c = HUNGER16.playerCold(); if (c > 0) HUNGER16.PL.kout = Math.max(0, HUNGER16.PL.kout + 100 / 780 * 1.6 * c * dt * chill()); } } catch (_) {}
    if (v < 6) s.hold.salt = s.hold.blood = s.hold.food = 0; if (s.nick && s.nick.bad && P.energy > 30) P.energy = Math.max(30, P.energy - dt * .05);
    if (!s.told && v >= (seen() === 'goatee' ? 14 : 6) && !inMenu) { s.told = true; toast('beard16guide', 'Your beard is coming in. Still water and a knife will see to it' + (gilState() !== 'enemy' && villagers().some(e => cid(e) === 'crew.gil' && !e.dead) ? ', or Gil. He has a razor.' : '.'), 8000); }
    if (s.owes === 'vow' && !inMenu) { const e = villagers().find(x => cid(x) === 'crew.fray-tomas'); if (e && sees(e)) { s.owes = null; s.quiet = now() + .3; npcSay(e, 'A short vow, Don Álvaro.', 4000); } }
    if (s.quiet === null) s.quiet = now() + .15;   /* nobody has a word for his chin in the first hours ashore */
    if (paused || inMenu || IN.on || bmOn || CINE69.scene || ALVARO_WEAR.active || P.riding || now() < s.quiet) return; if (Math.random() > .22) return;
    /* somebody with nothing to say about the first thing may have a word about the next */
    for (const k of sights()) { let best = null, bd = 99; for (const e of villagers()) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd && d < 4.6 && sees(e) && s.said[(cid(e) || 'u' + id71(e)) + '|' + k] === undefined && (lineFor(e, k) || keilan(cid(e), k))) { best = e; bd = d; } } if (best) { react(best, k); return; } }
  }
  /* how much more (wet) or less (dry) the cold takes from him, as a share of what shivering burns */
  const chill = () => { const k = cl((mm() - 6) / 40); return k * (.14 * st().wet - .07 * (1 - st().wet)); };
  HH.on('tick:after', dt => { try { dt = Math.min(+dt || .016, .25); if (!running) return; clock += dt; if (clock >= 1) { second(clock); clock = 0; } } catch (x) { fail(x); } }, { id: 'tick@beard16', owner: 'claude1', order: 1200 });
  /* the scenes and the idle run on the frame, menu or no menu */
  { let last = 0; const frame = t => { try { const dt = Math.min(.1, Math.max(0, (t - last) / 1000)); last = t; if (scene.on && !paused) sceneTick(dt); if (running && !CHARLAB.on) idleTick(dt); } catch (x) { fail(x); } requestAnimationFrame(frame); }; requestAnimationFrame(frame); }
  { const e0 = eat; eat = function (h) { const r = e0.apply(this, arguments); try { if (h && h.food && founder() && mm() > 14) { const s = st().hold; s.food = Math.min(1, s.food + .12 + .2 * cl(mm() / 60)); } } catch (_) {} return r; }; }
  HH.on('hygiene:bloodied', o => { try { if (o.who === hookId102(P) && mm() > 6) st().hold.blood = 1; } catch (_) {} }, { id: 'hygiene:bloodied@beard16', owner: 'claude1' });
  HH.on('hygiene:washed', o => { try { if (o.who !== hookId102(P)) return; const w = HYG107.WAYS[o.way]; if (w && (w.dirt || w.blood)) { const h = st().hold, d = 1 - (w.dirt || 0), b = 1 - (w.blood || 0); h.salt *= d; h.food *= d; h.blood *= b; if (w.dirt > .5 && st().nick) st().nick.washed = true; st().wet = Math.max(st().wet, .6); } } catch (_) {} }, { id: 'hygiene:washed@beard16', owner: 'claude1' });

  /* ---------- a new game, and saves ---------- */
  { const reset = lawReset; lawReset = function () { const r = reset.apply(this, arguments); CAMP70.beard16 = fresh(); close0(); return r; }; }
  function close0() { scene.on = false; scene.job = null; scene.phase = ''; api.view = false; document.body.classList.remove('beard16'); gilOff(); idle.t = -1; }
  HH.on('extSave:filter', d => { try { const s = st(); if (s.at !== null && !s.away) settle(s); const c = copy69(s); c.at = null; c.away = false; c.p = s.p ? s.p.slice() : null; d.beard16 = c; } catch (x) { fail(x); } return d; }, { id: 'extSave@beard16', owner: 'claude1', order: 1200 });
  HH.on('extLoad:filter', (r, d) => { try { close0(); const b = d && d.beard16, f = fresh(); if (b && isFinite(b.mm)) { Object.assign(f, b); f.hold = Object.assign({ salt: 0, blood: 0, food: 0 }, b.hold); f.gil = Object.assign({ n: 0, day: -1 }, b.gil); f.said = b.said || {}; f.mm = cl(+f.mm, 0, MAX); f.p = Array.isArray(b.p) && b.p.length === 3 && b.p.every(isFinite) ? b.p.map(v => cl(+v, 0, MAX)) : null; f.age = Math.max(0, +b.age || 0); if (!style(f.sh)) f.sh = null; } f.at = null; f.away = false; CAMP70.beard16 = f; } catch (x) { fail(x); } return r; }, { id: 'extLoad@beard16', owner: 'claude1', order: 240020 });

  { const css = document.createElement('style'); css.textContent = '.alvaroReflectWater{transition:opacity .5s}body.beard16 .alvaroReflectWater{opacity:.5}'; document.head.append(css); }   /* the water clears a little over his face */
  ALVARO_WEAR.extra.push(row);
  Object.assign(api, { STYLES, LENGTHS, SHAPES, LAND, mm, shape, parts, form, seen, settle, stage, stageOf, cheeks, state: st, set, wash, holds, knife, conditions, shake, odds, strokeOdds, crookedOdds, can, nick, nickTurns, name, sight, sights, sees, react, lineFor, chill, second, face, days,
    cutBy, gilState, gilCan, gilStart, scene, gil, idle, start, menu, begin, stroke, friar, rigs: { SELF, GILS, SIT, IDLE }, STROKE, SHOTS, LINES, TALK, seat, gilPage, gilOff, onPageTwo, scrape, water, put, loft, close, close0, isOf: cid });
  window.BEARD16 = api; return api;
})();
