/* ===================== STARED AT v1.12.28 BEGIN · claudeA =====================
   What people do when you stare at them, measured from Jessie being stared at (IMG_2446): they notice and turn to look
   back in about half a second, hold your eye about two seconds, look away, look back, look away for less time, look back
   again, and after about ten seconds turn to face you and say something. Each look-away is shorter than the last (about
   one second, then half a second, then a flick). Head only while they walk; standing people turn their whole body at the
   end. Nothing else changes: no fights start from this, only a small drop in mood if you keep staring after being told. */

const STARE125 = { e: null, on: 0, off: 0, tau: -1, said: 0, gz: new Map(), last: new Map(), dbg: null };

/* Phases after they notice (seconds): look, away, look, away (shorter), look, then face you. */
const STARE125_PLAN = [[0, 'look'], [2.1, 'away'], [3.5, 'look'], [5.8, 'away'], [6.5, 'look'], [9.5, 'face']];

function stare125Phase(tau) {
  let ph = 'none';
  for (const [t, p] of STARE125_PLAN) if (tau >= t) ph = p;
  return ph;
}

function stare125Wrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

/* Villagers are drawn with dnaOf(e), which is not always e.v.dna (outfits, island people), so match on that. */
function stare125Uid(e) {
  try { const d = typeof dnaOf === 'function' ? dnaOf(e) : e.v.dna; return d && d.uid; } catch (_) { return e && e.v && e.v.dna && e.v.dna.uid; }
}

function stare125Busy(e) {
  return !e || e.hidden || e.dead || e.brawl || e.flee || e.crawl || (e.v && e.v.sleeping) || e.ko || e.hold63;
}

/* The villager in the middle of your view, if any: within 11 m, and within about a body's width of the centre. */
function stare125Target() {
  if (typeof villagers !== 'function' || typeof P === 'undefined') return null;
  if (Math.abs(P.pitch || 0) > .55) return null;
  let best = null, bs = 1e9;
  for (const e of villagers()) {
    if (stare125Busy(e)) continue;
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
    if (d < 1 || d > 11) continue;
    const off = Math.abs(stare125Wrap(Math.atan2(-dx, -dz) - (P.yaw || 0)));
    const th = Math.max(.07, Math.atan2(.42, d));
    if (off < th && off / th + d * .02 < bs) { bs = off / th + d * .02; best = e; }
  }
  return best;
}

function stare125Say(e, kind) {
  /* Once said, the same person won't say it again for a minute and a half. */
  const now = performance.now() / 1000;
  if (typeof npcSay !== 'function' || (kind === 1 && e._stare125T && now - e._stare125T < 90)) return;
  e._stare125T = now;
  const mood = (e.v && e.v.mood) ?? 60;
  const L = kind === 2 ? ['Stop staring at me.', 'Find something else to look at.', 'Enough. Look somewhere else.']
    : mood > 74 ? ['What is it?', 'Have I got something on my face?', 'Why are you looking at me like that?']
    : ['Can I help you?', 'What are you looking at?', 'Is something the matter?', 'Do I know you?', 'You\'re staring.'];
  try { npcSay(e, L[(Math.random() * L.length) | 0], 3000); } catch (_) {}
}

function stare125Tick(dt) {
  const S5 = STARE125;
  const off = (typeof inMenu !== 'undefined' && inMenu) || (typeof paused !== 'undefined' && paused) ||
    (typeof IN !== 'undefined' && IN.on) || (typeof bmOn !== 'undefined' && bmOn) ||
    (typeof CB !== 'undefined' && (CB.lock || CB.recent > 0)) ||
    (typeof CINE69 !== 'undefined' && CINE69.scene);
  const tgt = off ? null : stare125Target();
  if (tgt && tgt === S5.e) { S5.on += dt; S5.off = 0; }
  else if (tgt && (!S5.e || S5.off > 1.2)) { S5.e = tgt; S5.uid = stare125Uid(tgt); S5.on = dt; S5.off = 0; S5.tau = -1; S5.said = 0; }
  else S5.off += dt;
  const e = S5.e;
  if (!e) return;
  if (stare125Busy(e) || S5.off > 3.2 || Math.hypot(e.x - P.x, e.z - P.z) > 14) { S5.e = null; S5.uid = null; S5.tau = -1; return; }
  /* Noticing takes longer the further away you are, and longer if they are busy talking to someone. */
  const d = Math.hypot(e.x - P.x, e.z - P.z);
  const chatting = e.v && e.v.chatT > performance.now();
  const notice = (.5 + d * .07) * (chatting ? 2 : 1);
  if (S5.tau < 0) { if (S5.on >= notice) S5.tau = 0; else return; }
  /* While you keep staring the sequence runs on; once you look away it holds where it is, then lets go. */
  const uid = S5.uid || 1;
  if (S5.off < .35) S5.tau += dt * (1 - .08 * (uid % 3));
  const ph = stare125Phase(S5.tau);
  const sp = Math.hypot(e.vx || 0, e.vz || 0);
  if (ph === 'face' && S5.off < .35) {
    if (sp < .3 && typeof faceTo === 'function') faceTo(e, P.x - e.x, P.z - e.z, 3.2, dt);
    if (!S5.said && S5.tau > 10.2) { S5.said = 1; S5.saidAt = S5.tau; stare125Say(e, 1); }
    else if (S5.said === 1 && S5.tau > S5.saidAt + 9) {
      S5.said = 2; stare125Say(e, 2);
      if (e.v) e.v.mood = Math.max(0, (e.v.mood || 60) - 4);
    }
  }
}

/* What the head does for the person being stared at: angle relative to their body, and how hard the stare is. */
function stare125Look(dn, x, z, yaw) {
  const S5 = STARE125, e = S5.e;
  if (!e || S5.tau < 0 || !e.v || (S5.uid ?? (S5.uid = stare125Uid(e))) !== dn.uid) return null;
  let ph = stare125Phase(S5.tau);
  /* After you look away they keep an eye on you for a moment, then go back to what they were doing. */
  if (S5.off > 1.6) ph = S5.off > 2.6 ? 'none' : 'look';
  if (ph === 'none') return null;
  const a = stare125Wrap(Math.atan2(-(P.x - x), -(P.z - z)) - yaw);
  const toYou = Math.max(-1.25, Math.min(1.25, a));
  const away = -Math.sign(a || 1) * .5;
  const k = Math.min(1, .3 + S5.tau * .07);
  return { want: ph === 'away' ? away : toYou, down: ph === 'away' ? .12 : 0, k, ph };
}

{ const old = faceOf;
  faceOf = function (e, o) {
    const f = old.apply(this, arguments);
    try {
      const S5 = STARE125;
      if (f && e && e === S5.e && S5.tau >= 0 && !f.dead && !(o && o.fight)) {
        const k = Math.min(1, .3 + S5.tau * .07) * (S5.off > 2.6 ? 0 : 1);
        if (((e.v && e.v.mood) ?? 60) > 74) { f.brow = Math.max(f.brow || 0, .25 * k); f.smile = Math.max(f.smile || 0, .12 * k); }
        else { f.browIn = Math.max(f.browIn || 0, .55 * k); f.smile = Math.min(f.smile ?? 0, .04); f.lid = Math.max(f.lid || 0, .1 * k); }
      }
    } catch (_) {}
    return f;
  };
}

HH.on('vibeTick:before', function (dt) {
  try { stare125Tick(typeof dt === 'number' && dt > 0 && dt < .25 ? dt : .016); } catch (err) { logErr?.(err && err.message, 'stare125'); }
}, { id: 'vibeTick:before@stare125', owner: 'claudeA', order: 1196 });

HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts) {
  try {
    if (!opts || opts.fight || !dn || dn.uid == null) return;
    const S5 = STARE125, L = stare125Look(dn, x, z, yaw);
    const now = performance.now() / 1000, dtt = Math.min(.1, Math.max(0, now - (S5.last.get(dn.uid) || now)));
    S5.last.set(dn.uid, now);
    let g = S5.gz.get(dn.uid);
    if (!L && g === undefined) return;
    if (g === undefined) g = opts.gaze || 0;
    /* Heads turn in about half a second (Jessie: 0.4 to 0.5 s for 50 to 60 degrees). */
    const want = L ? L.want : (opts.gaze || 0);
    g += (want - g) * Math.min(1, dtt * 8);
    if (!L && Math.abs(g - (opts.gaze || 0)) < .02) { S5.gz.delete(dn.uid); S5.last.delete(dn.uid); return; }
    S5.gz.set(dn.uid, g);
    opts.gaze = g;
    if (L) opts.stare125 = L;
  } catch (_) {}
}, { id: 'drawHumanMesh:before@stare125', owner: 'claudeA', order: -9000 });

HH.on('poseBones:pose', function (A, D, dn, o) {
  try {
    const L = o && o.stare125;
    if (!L || o.fight) return;
    A.H1[0] -= L.down;
    if (L.ph === 'look' || L.ph === 'face') A.H1[0] += .03 * L.k;
  } catch (_) {}
}, { id: 'poseBones:pose@stare125', owner: 'claudeA', order: 1197 });

try { if (QA102) window.STARE125 = STARE125; } catch (_) {}
/* ===================== STARED AT v1.12.28 END ===================== */
