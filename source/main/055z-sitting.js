/* ===================== SITTING v1.12.29 BEGIN · claudeA =====================
   Your body sits when you sit. Choosing Sit on a chair, stool or hay bale used to lower the first-person camera and
   nothing else: in third person you stood beside the chair. Now the body turns its back to the seat, looks down at it,
   and sits, timed from Jessie sitting down and getting up (IMG_2444, side on, the moments pulling trousers up left out):
   - before sitting they glance back and down at the seat (about 35 degrees);
   - sitting down takes about a second: the body leans forward about 30 degrees while the hips drop, then over another
     second it settles back; on a chair with a back it ends leaning back about 17 degrees, knees at a right angle;
   - seated, the body is almost perfectly still; only the head drifts up and down, between about 5 and 17 degrees, over
     several seconds;
   - getting up starts with the lean (forward to about 33 degrees) and only then do the hips rise. Jessie took 2.2 s;
     the game takes 1.3 s so the controls stay quick.
   With nothing to sit on (an act that sits you on the ground) the body sits on the ground with knees up.
   The body is drawn on the seat; where you stand does not change, so nothing about walls or collisions changes. */

const SIT129 = { on: false, k: 0, t0: 0, tEnd: 0, seat: null, yaw0: 0, x0: 0, z0: 0, lab: null };
const SIT129_SEATS = { chair: { top: .5, back: true }, stool: { top: .44, back: false }, hay: { top: .6, back: false } };

function sit129S(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

/* The nearest chair, stool or hay bale within reach. */
function sit129FindSeat() {
  if (typeof props === 'undefined' || !Array.isArray(props) || typeof P === 'undefined') return null;
  let best = null, bd = 2.2;
  for (const p of props) {
    const kind = SIT129_SEATS[p && p.tid];
    if (!kind) continue;
    const cx = p.rx116 ?? p.cx, cz = p.rz116 ?? p.cz, d = Math.hypot(cx - P.x, cz - P.z);
    if (d < bd && Math.abs((p.y || 0) - (P.y || 0)) < 1.2) {
      bd = d;
      const yaw = p.ryaw116 ?? p.visualYaw1 ?? (p.rot || 0) * Math.PI / 2;
      /* sit a little back from the seat's centre, toward the backrest */
      const turn = yaw + (kind.face || 0);   /* a stone seat looks the way its front does (055zzzzzzzzt3) */
      best = { kind: p.tid, top: (kind.at ? kind.at(p) : (p.y || 0) + kind.top) - (P.y || 0), back: kind.back, yaw: p.tid === 'chair' || kind.face ? turn : P.yaw,
        x: cx + Math.sin(turn) * (kind.back ? .06 : 0), z: cz + Math.cos(turn) * (kind.back ? .06 : 0) };
    }
  }
  return best;
}

function sit129Tick() {
  const now = performance.now() / 1000;
  const a = typeof ACT !== 'undefined' ? ACT.cur : null;
  const want = !!(a && a.sit) && !(typeof P !== 'undefined' && (P.riding || P.swim || P.flying));
  if (want && !SIT129.on) {
    SIT129.on = true; SIT129.t0 = now; SIT129.seat = sit129FindSeat();
    SIT129.yaw0 = P.yaw; SIT129.x0 = P.x; SIT129.z0 = P.z;
  } else if (!want && SIT129.on) { SIT129.on = false; SIT129.tEnd = now; }
}

/* Where the sit is: phase 'down' (turn, look, sit, settle), 'seated', 'up' (stand), or null. */
function sit129State(now) {
  if (SIT129.lab) return SIT129.lab;
  if (SIT129.on) {
    const q = now - SIT129.t0;
    return { ph: q < 2.8 ? 'down' : 'seated', q, seat: SIT129.seat };
  }
  if (SIT129.tEnd && now - SIT129.tEnd < 1.3 && SIT129.seat !== undefined) return { ph: 'up', q: now - SIT129.tEnd, seat: SIT129.seat };
  return null;
}

/* The seated pose and its blends, all from IMG_2444. */
function sit129Pose(A, D, st, t) {
  const seat = st.seat, K = (D.H || 1.75) / 1.75, legLen = D.legLen || .85;
  const ground = !seat;
  const hipSeat = ground ? .16 * K : seat.top + .06 * K;
  const leanBack = seat && seat.back ? .3 : 0;                 /* +pitch is backward */
  const legsSeat = ground ? [1.25, -2.0, 1.2, -1.95] : [1.5, -1.5, 1.44, -1.42];
  let k = 1, lean = 0, look = 0, rise = 1;
  if (st.ph === 'down') {
    const q = st.q;
    look = sit129S(q / .3) * (1 - sit129S((q - .9) / .5));    /* glance back and down at the seat */
    const d = sit129S((q - .55) / 1.0);                        /* hips go down over about a second */
    k = d; rise = 1 - d;
    lean = -.54 * Math.sin(Math.PI * Math.min(1, Math.max(0, (q - .55) / 1.6)));   /* forward 30 degrees mid-sit */
    lean += leanBack * sit129S((q - 1.45) / 1.2);              /* then settle back */
  } else if (st.ph === 'seated') {
    lean = leanBack;
  } else if (st.ph === 'up') {
    const q = st.q;
    const L = sit129S(q / .75);                                /* lean first */
    const H = sit129S((q - .45) / .75);                        /* then the hips rise */
    k = 1 - H; rise = H;
    lean = leanBack * (1 - L) - .58 * L * (1 - sit129S((q - .8) / .5));
  }
  if (k <= .001 && st.ph !== 'down') return;
  const stand = [0, 0, 0, 0];
  A.legs = legsSeat.map((v, i) => stand[i] + (v - stand[i]) * k);
  A.kL = A.kR = 0;
  A.P0[0] = legLen + (hipSeat - legLen) * k;
  A.P0[1] = 0; A.P0[3] *= (1 - k);
  A.T1[0] = lean + (A.T1[0] || 0) * (1 - k) * .3;
  A.T1[2] *= (1 - k);
  /* the head: looks down at the seat while turning, then drifts slowly once seated (5 to 17 degrees) */
  A.H1[0] += -.35 * look + (st.ph === 'seated' ? .1 * Math.sin(t * .7) + .04 * Math.sin(t * 1.7 + 1) - .03 : 0) - lean * .5 * k;
  /* hands come to rest on the thighs, or round the knees on the ground */
  const hk = sit129S(k * 1.4 - .2);
  const tgt = ground ? { la: .85, lf: 1.25, ra: .85, rf: 1.25, lz: -.12, rz: .12 } : { la: .42 - leanBack * .6, lf: .9, ra: .42 - leanBack * .6, rf: .9, lz: -.06, rz: .06 };
  for (const n of ['la', 'lf', 'ra', 'rf', 'lz', 'rz']) A[n] = (A[n] || 0) + (tgt[n] - (A[n] || 0)) * hk;
  A.m = 0; A.sw = 0;
  void rise;
}

HH.on('vibeTick:before', function () {
  try { sit129Tick(); } catch (err) { logErr?.(err && err.message, 'sit129'); }
}, { id: 'vibeTick:before@sit129', owner: 'claudeA', order: 1198 });

HH.on('poseBones:pose', function (A, D, dn, o) {
  try {
    if (!o || o.viewmodel63 || o.armsOnly63 || o.fight || o.ride) return;
    let st = null;
    if (o.player63) st = sit129State(performance.now() / 1000);
    else if (SIT129.lab && typeof CHARLAB !== 'undefined' && CHARLAB.on) st = SIT129.lab;
    if (!st) return;
    sit129Pose(A, D, st, performance.now() / 1000);
    o.sit129 = true;
  } catch (err) { logErr?.(err && err.message, 'sit129pose'); }
}, { id: 'poseBones:pose@sit129', owner: 'claudeA', order: 1199 });

/* In third person the body is drawn on the seat, its back to the chair's backrest. */
{ const old = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    try {
      if (opts && opts.player63 && !opts.viewmodel63 && !opts.armsOnly63) {
        const st = sit129State(performance.now() / 1000), s = st && st.seat;
        if (s) {
          const k = st.ph === 'up' ? 1 - sit129S((st.q - .45) / .75) : st.ph === 'down' ? sit129S(st.q / .55) : 1;
          x += (s.x - x) * k; z += (s.z - z) * k;
          let dy = s.yaw - yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
          yaw += dy * k;
        }
      }
    } catch (_) {}
    return old.call(this, dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L);
  };
}

try { if (QA102) window.SIT129 = SIT129; } catch (_) {}
/* ===================== SITTING v1.12.29 END ===================== */
