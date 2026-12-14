/* ===================== RIG 97.0 END ===================== */

/* ===================== MANNERISMS 98.0 BEGIN =====================
   Group body language for Valle de la Ceniza originals (e.v.native63 / original
   roots) versus settlers (charter-folk and later newcomers), plus
   deterministic personal quirks. Grounded in the island's fiction:
   hearth watchfulness, Keilan reserve, and the landing's louder
   Castilian manners — not in any real-world ethnicity. DNA and the
   save format are unchanged. */
const MANNER98 = { ver: '98.0', at: { x: 0, y: 0, z: 0 }, st: new Map() };

function manner98Ent(dn) {
  try {
    const uid = dn && dn.uid;
    if (uid == null) return null;
    if (typeof CHARLAB !== 'undefined' && CHARLAB.on && CHARLAB.people) {
      for (const p of CHARLAB.people) if (p.dn && p.dn.uid === uid) return p.e;
    }
    if (typeof villagers === 'function') {
      const vs = villagers();
      for (const e of vs) if (e && e.v && e.v.dna && e.v.dna.uid === uid) return e;
    }
  } catch (_) {}
  return null;
}

function manner98IsOriginal(e, o, dn) {
  if (o && o.native63 != null) return !!o.native63;
  if (e && e.v) {
    if (e.v.native63) return true;
    try {
      if (typeof originalRoots68 === 'function') {
        const r = originalRoots68(e);
        if (r && r.length) return true;
      }
    } catch (_) {}
  }
  return false;
}

function manner98Cold() {
  try {
    if (typeof WX !== 'undefined' && WX && (WX.kind === 'snow' || WX.kind === 'storm' || (WX.s || 0) > .35)) return true;
    const season = Math.floor(((Math.max(1, typeof dayCount === 'number' ? dayCount : 1) - 1) % 32) / 8);
    return season === 3;
  } catch (_) { return false; }
}

function manner98Night() {
  try {
    const d = typeof skyDay === 'function' ? skyDay() : .6;
    return d < .22;
  } catch (_) { return false; }
}

function manner98NearOpposite(e, native) {
  let best = 0;
  const consider = (ox, oz, on) => {
    if (on === native) return;
    const d = Math.hypot(ox - e.x, oz - e.z);
    if (d < 3.1) best = Math.max(best, 1 - d / 3.1);
  };
  try {
    if (e && typeof villagers === 'function') {
      for (const o of villagers()) {
        if (!o || o === e || o.dead) continue;
        consider(o.x, o.z, !!o.v.native63);
      }
    }
    if (typeof CHARLAB !== 'undefined' && CHARLAB.on && CHARLAB.people) {
      for (const p of CHARLAB.people) {
        if (!p.e || p.e === e) continue;
        consider(p.x, p.z, !!p.e.v.native63);
      }
    }
  } catch (_) {}
  return best;
}

function manner98Profile(dn, o) {
  const e = manner98Ent(dn);
  const native = manner98IsOriginal(e, o, dn);
  const uid = +((dn && dn.uid) || 7);
  let traits = [];
  try { if (e && typeof traitsOf === 'function') traits = traitsOf(e) || []; } catch (_) {}
  if (e && e.v && e.v.traits) traits = e.v.traits;
  const bg = (e && e.v && e.v.bg) || '';
  const job = (e && e.v && e.v.job && (e.v.job.k || e.v.job)) || '';
  const age = (e && e.v && e.v.age) || 30;
  const walk = (dn && dn.walk) || 'normal';
  const hair = (dn && dn.hair && (dn.hair.style || dn.hair)) || 'short';
  const longHair = /long|braid|pony|bun|curly/.test(String(hair));
  const beard = !!(dn && dn.beard && dn.beard !== 'none');
  const island = native
    ? ['cuffCheck', 'hearthWarm', 'treeScan', 'softNod', 'hipLean', 'templeScratch']
    : ['handsOnHips', 'thumbsBelt', 'collarFix', 'tapFoot', 'pouchCheck', 'neckCrack'];
  if (longHair) island.push('hairTuck');
  if (beard) island.push('chinStroke');
  if (/smith|craft|carp|weave|potter|fish|farm|mill/i.test(String(job)) || bg === 'craftsman') island.push('fiddleTool');
  if (traits.indexOf('grumpy') >= 0 || traits.indexOf('shy') >= 0) island.push('armsCrossed');
  if (traits.indexOf('greedy') >= 0 || bg === 'merchant') island.push('pouchCheck');
  if (traits.indexOf('cheerful') >= 0 || traits.indexOf('gossip') >= 0) island.push('tapFoot');
  if (traits.indexOf('pious') >= 0) island.push('softNod');
  if (native) island.push('cuffCheck');
  else island.push('rubHands');
  const q0 = island[Math.abs(uid * 17) % island.length];
  let q1 = island[Math.abs(uid * 31 + 5) % island.length];
  if (q1 === q0) q1 = island[(island.indexOf(q0) + 1) % island.length];
  return {
    native: native, traits: traits, bg: bg, job: String(job), age: age, walk: walk,
    quirks: [q0, q1], longHair: longHair, beard: beard, uid: uid, e: e
  };
}

function manner98State(uid) {
  let st = MANNER98.st.get(uid);
  if (!st) {
    st = { next: 0, quirk: null, t0: 0, dur: 1.6, cool: {}, n: 0 };
    MANNER98.st.set(uid, st);
    if (MANNER98.st.size > 420) MANNER98.st.delete(MANNER98.st.keys().next().value);
  }
  return st;
}

function manner98PickQuirk(prof, o, now, st, cold, night, near) {
  const idle = !o.talk && !o.work && !o.fight && !o.carry63;
  const pool = [];
  const add = (q, w) => { if (q) pool.push([q, w]); };
  add(prof.quirks[0], 1.2);
  add(prof.quirks[1], 1);
  if (cold) {
    add(prof.native ? 'hearthWarm' : 'rubHands', 1.6);
    add(prof.native ? 'armsCrossed' : 'collarFix', 1.1);
  }
  if (night && prof.native) add('treeScan', 1.8);
  if (o.talk) add(prof.native ? 'softNod' : 'tapFoot', .4);
  if (near > .4 && prof.native) add('treeScan', .8);
  if (prof.longHair) add('hairTuck', .7);
  if (prof.beard) add('chinStroke', .7);
  if (!idle) return null;
  let tot = 0;
  const ready = [];
  for (const [q, w] of pool) {
    if ((st.cool[q] || 0) > now) continue;
    ready.push([q, w]);
    tot += w;
  }
  if (!ready.length || tot <= 0) return null;
  let r = Math.abs(Math.sin(now * 1.7 + prof.uid * .13 + st.n)) * tot;
  for (const [q, w] of ready) { r -= w; if (r <= 0) return q; }
  return ready[0][0];
}

function manner98Env(t0, now, dur) {
  const u = (now - t0) / Math.max(.2, dur);
  if (u <= 0 || u >= 1) return 0;
  return Math.sin(Math.PI * Math.min(1, u));
}

function manner98ApplyQuirk(extra, q, env, prof, o) {
  const e = env;
  if (q === 'hairTuck') {
    extra.ar += 1.45 * e; extra.rf += .85 * e; extra.hy += .18 * e; extra.hp += .06 * e;
  } else if (q === 'rubHands') {
    extra.al += .32 * e; extra.ar += .36 * e; extra.lf += .7 * e; extra.rf += .75 * e;
    extra.az += .2 * e;
  } else if (q === 'neckCrack') {
    extra.hr += Math.sin(e * Math.PI) * .32; extra.hp -= .06 * e;
  } else if (q === 'tapFoot') {
    extra.kr += Math.max(0, Math.sin(performance.now() / 1000 * 11)) * .12 * e;
  } else if (q === 'chinStroke') {
    extra.ar += 1.25 * e; extra.rf += .95 * e; extra.hp += .12 * e;
  } else if (q === 'armsCrossed') {
    extra.al += .38 * e; extra.ar += .38 * e; extra.lf += 1.05 * e; extra.rf += 1.05 * e;
    extra.az += .42 * e;
  } else if (q === 'handsOnHips') {
    extra.al += .16 * e; extra.ar += .16 * e; extra.lf += .95 * e; extra.rf += .95 * e;
    extra.az += .55 * e;
  } else if (q === 'thumbsBelt') {
    extra.al += .12 * e; extra.ar += .14 * e; extra.lf += .85 * e; extra.rf += .82 * e;
    extra.az += .4 * e;
  /* v105 claudeB: every gesture with raised forearms brings the hands together (or to the body), so nobody holds
     their forearms out in the air (the "T-rex" idle). */
  } else if (q === 'fiddleTool') {
    extra.al += .14 * e; extra.lf += .52 * e; extra.ar += .12 * e; extra.rf += .58 * e; extra.az += .3 * e;
  } else if (q === 'cuffCheck') {
    extra.ar += .42 * e; extra.rf += .92 * e; extra.al += .2 * e; extra.lf += .5 * e; extra.az += .32 * e;
  } else if (q === 'hearthWarm') {
    extra.al += .12 * e; extra.ar += .12 * e; extra.lf += .55 * e; extra.rf += .55 * e; extra.az += .34 * e;
    extra.tp += .05 * e; extra.hp += .08 * e;
  } else if (q === 'collarFix') {
    extra.ar += 1.35 * e; extra.rf += .8 * e; extra.hp += .1 * e;
  } else if (q === 'treeScan') {
    extra.hy += (prof.uid % 2 ? -1 : 1) * .42 * e; extra.hp -= .04 * e; extra.ty += .02 * e;
  } else if (q === 'pouchCheck') {
    extra.al += .18 * e; extra.lf += .75 * e; extra.az += .2 * e;
  } else if (q === 'templeScratch') {
    extra.ar += 1.55 * e; extra.rf += .95 * e; extra.hy += .12 * e; extra.hp += .14 * e;
  } else if (q === 'softNod') {
    extra.hp += Math.sin(e * Math.PI * 2) * .11;
  } else if (q === 'hipLean') {
    extra.tr += (prof.uid % 2 ? -1 : 1) * .045 * e; extra.hr -= extra.tr * .35;
  }
}

function manner98Prep(D, dn, anim, mvf, t, o) {
  o = Object.assign({}, o || {});
  const now = (typeof t === 'number' ? t : performance.now() / 1000);
  const prof = manner98Profile(dn, o);
  const red = (typeof S !== 'undefined' && S.reduce) ? .28 : 1;
  o.manner98 = prof;
  const m = Math.min(1, mvf || 0);
  const extra = { tp: 0, ty: 0, tr: 0, hp: 0, hy: 0, hr: 0, al: 0, ar: 0, az: 0, dn: 0, kl: 0, kr: 0, lf: 0, rf: 0 };
  const cold = manner98Cold();
  const night = manner98Night();
  const near = prof.e ? manner98NearOpposite(prof.e, prof.native) : ((typeof CHARLAB !== 'undefined' && CHARLAB.on && CHARLAB.subject === 'pair') ? .7 : 0);
  const ph = anim || 0;

  /* v104 Claude #2 · merge tie-in: Sol's colonial standing shows in the body. attitude(e) already blends group standing,
     renown and your history with this person. When you come close, people who distrust you close up (hands tighten, arms
     draw in, the body angles away, the chin drops); people who trust you open toward you. Nothing happens far away,
     in a conversation, at work or in a fight. */
  try {
    if (prof.e && prof.e.v && !o.player63 && !o.fight && !o.work && !o.talk && !o.carry63 && typeof attitude === 'function' && typeof P !== 'undefined' && MANNER98.at) {
      const d = Math.hypot((MANNER98.at.x || 0) - P.x, (MANNER98.at.z || 0) - P.z);
      if (d < 7) {
        const near = Math.min(1, (7 - d) / 3.5), a = attitude(prof.e);
        const wary = Math.max(0, Math.min(1, (38 - a) / 28)) * near, warm = Math.max(0, Math.min(1, (a - 66) / 24)) * near;
        if (wary > .02) {
          const sd = (prof.uid % 2 ? -1 : 1);
          extra.ty += sd * .16 * wary * red; extra.hy -= sd * .10 * wary * red; extra.hp += .05 * wary * red;
          extra.az -= .06 * wary * red; extra.al += .05 * wary * (1 - m) * red; extra.ar += .05 * wary * (1 - m) * red;
          if (wary > .45 && !o.hand104) o.hand104 = 'tense';
        } else if (warm > .02) {
          extra.tp -= .02 * warm * (1 - m) * red; extra.hp -= .03 * warm * red; extra.az += .03 * warm * (1 - m) * red;
        }
        o.standing104 = wary > .02 ? -wary : warm;
        MANNER98.s104 = o.standing104;
      }
    }
  } catch (_) {}

  if (prof.native) {
    o.gSt = (o.gSt || 1) * (m > .04 ? .92 : 1);
    extra.tp += .03 * (1 - m) * red;
    extra.hp += .02 * red;
    extra.az -= .05 * (1 - m) * red;
    extra.al += .02 * (1 - m) * red;
    extra.ar += .02 * (1 - m) * red;
    extra.kl += .03 * (1 - m) * red;
    extra.kr += .03 * (1 - m) * red;
    o.talkScale98 = .58;
    o.handRest98 = 'soft';
    if (near > .15) {
      extra.hy += (prof.uid % 2 ? -1 : 1) * .16 * near * red;
      extra.hr += .06 * near * red;
      extra.al += .05 * near * red;
      extra.ar += .05 * near * red;
      extra.az -= .04 * near * red;
    }
    if (night) extra.hy += Math.sin(now * .55 + prof.uid) * .08 * red;
    if (o.listen) { extra.hp += .02 * red; extra.al += .03 * red; extra.ar += .03 * red; }
  } else {
    o.gSt = (o.gSt || 1) * (m > .04 ? 1.02 : 1);
    extra.tp += .015 * (1 - m) * red;
    extra.az += .04 * (1 - m) * red;
    extra.al += .02 * (1 - m) * red;
    extra.ar += .02 * (1 - m) * red;
    extra.kr += .025 * (1 - m) * red;
    o.talkScale98 = 1.28;
    o.handRest98 = 'open';
    if (near > .15) {
      extra.tp -= .04 * near * red;
      extra.al -= .05 * near * red;
      extra.ar -= .05 * near * red;
      extra.az += .05 * near * red;
    }
  }

  if (o.talk) {
    const sc = (o.talkScale98 || 1) * red;
    const move = Math.min(1, m);
    /* Any clear locomotion damps the big talk pose (v94 used `if(o.talk&&!m)`).
       What remains is a small forearm tick kept near the ribs. */
    const walkish = Math.min(1, Math.max(0, (move - .08) / .32));
    const armTalk = 1 - walkish * .90;
    const elbowTalk = 1 - walkish * .70;
    const beat = Math.pow(Math.max(0, Math.sin(now * (prof.native ? 2.4 : 4.1) + prof.uid)), 3);
    extra.ar += (prof.native ? .16 : .38) * beat * sc * armTalk;
    extra.rf += (prof.native ? .22 : .48) * beat * sc * elbowTalk;
    extra.az += (prof.native ? .04 : .12) * beat * sc * armTalk;
    extra.al += (prof.native ? .08 : .18) * Math.pow(Math.max(0, Math.sin(now * 2.05 + 1.2)), 3) * sc * armTalk;
    extra.hy += (prof.native ? .02 : .05) * Math.sin(now * 1.6) * sc;
  }

  const mood = (o.face && (o.face.life834 || o.face._mood95)) || '';
  if (mood === 'grief' || mood === 'hurt') {
    extra.tp += (prof.native ? .04 : .02) * red;
    extra.hp += .05 * red;
    extra.al += .06 * red; extra.ar += .06 * red;
  } else if (mood === 'anger') {
    extra.tp -= (prof.native ? .02 : .05) * red;
    if (!prof.native) { extra.az += .08 * red; extra.lf -= .08 * red; extra.rf -= .08 * red; }
    else { extra.al += .05 * red; extra.ar += .05 * red; }
  }

  if (cold && !o.fight) {
    extra.al += (prof.native ? -.08 : -.04) * red;
    extra.ar += (prof.native ? -.08 : -.04) * red;
    extra.lf += .06 * red; extra.rf += .06 * red;
  }

  const st = manner98State(prof.uid);
  if (o.forceQuirk) {
    if (!st.quirk || now > st.t0 + st.dur) {
      
      const prefer = prof.native ? ['cuffCheck', 'hearthWarm', 'treeScan', 'softNod', 'armsCrossed', 'hipLean'] : ['handsOnHips', 'thumbsBelt', 'collarFix', 'tapFoot', 'rubHands', 'neckCrack'];
      st.quirk = prefer[st.n % prefer.length];
      st.t0 = now; st.dur = 2.45; st.n++;
    }
  } else if (red > .4 && m < .2 && !o.fight && !o.work) {
    if (now > st.next) {
      const pick = manner98PickQuirk(prof, o, now, st, cold, night, near);
      if (pick) {
        st.quirk = pick; st.t0 = now; st.dur = 1.3 + (Math.abs(Math.sin(now + prof.uid)) * 1.4);
        st.cool[pick] = now + 7 + (prof.uid % 5) * 1.4 + Math.abs(Math.sin(now * .3)) * 8;
        st.n++;
      }
      st.next = now + (pick ? st.dur + 2.5 : 1.8 + (prof.uid % 4));
    }
  }
  if (st.quirk && now - st.t0 < st.dur) {
    const env = manner98Env(st.t0, now, st.dur) * red;
    if (env > .02) manner98ApplyQuirk(extra, st.quirk, env, prof, o);
    o.activeQuirk98 = st.quirk;
  } else if (now - st.t0 > st.dur) {
    st.quirk = null;
  }

  if (m > .12) {
    const u = Math.min(1, (m - .12) / .30);
    const damp = 1 - u * .88;
    extra.al *= damp; extra.ar *= damp; extra.az *= damp;
    extra.lf *= (.5 + .5 * damp); extra.rf *= (.5 + .5 * damp);
    if (m > .22 && st.quirk) st.quirk = null;
  }

  if (typeof nat95MergeReact === 'function') nat95MergeReact(o, extra);
  return o;
}

function manner98Gaze(f, prof, o) {
  if (!f || f.dead || f.lid >= 1) return f;
  const now = performance.now() / 1000;
  const near = prof.e ? manner98NearOpposite(prof.e, prof.native) : 0;
  if (prof.native) {
    const scan = Math.sin(now * .33 + prof.uid * .2);
    if (scan > .28 || near > .25 || o.listen) {
      f.lx = (f.lx || 0) + (scan > 0 ? .42 : -.38) * (near > .25 ? 1 : .75);
      f.ly = (f.ly || 0) - .08;
    }
    if (!o.talk && scan < -.45) { f.lx = (f.lx || 0) * .28; }
  } else {
    if (o.talk || o.listen || (o.face && o.face.listen834)) f.lx = (f.lx || 0) * .22;
    else f.lx = (f.lx || 0) * .55;
  }
  return f;
}

function manner98Conv() {
  let dist = 2.4;
  try {
    const at = MANNER98.at;
    dist = Math.hypot((at.x || 0) - camEx, ((at.y || 0) + 1.5) - camEy, (at.z || 0) - camEz);
  } catch (_) {}
  return .00038 + .00235 / Math.max(.55, dist);
}

{ const old = poseBones;
  poseBones = function (base, D, dn, anim, mvf, t, o) {
    o = o || {};
    try { o = manner98Prep(D, dn, anim, mvf, t, o); } catch (err) { logErr?.(err && err.message, 'manner98'); }
    return old.call(this, base, D, dn, anim, mvf, t, o);
  };
}

{ 
  drawHumanMesh=HH.host("drawHumanMesh",drawHumanMesh,"drawHumanMesh#60");
HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){
    try { MANNER98.at = { x: x, y: y, z: z }; } catch (_) {}
    },{id:"drawHumanMesh@v101:32677",owner:"lead",order:-32677,stage:"drawHumanMesh#60",direct:null});
}

{ const old = faceUniforms;
  faceUniforms = function (pr, dn, age, opts) {
    const r = old.apply(this, arguments);
    try {
      if (pr && pr.u && pr.u.uConv) gl.uniform1f(pr.u.uConv, manner98Conv());
    } catch (_) {}
    return r;
  };
}

{ const old = faceOf;
  faceOf = function (e, o) {
    const f = old.apply(this, arguments);
    try {
      if (f && e) {
        const dn = (typeof dnaOf === 'function') ? dnaOf(e) : (e.v && e.v.dna);
        const prof = manner98Profile(dn || { uid: 1 }, o || {});
        manner98Gaze(f, prof, o || {});
      }
    } catch (_) {}
    return f;
  };
}

try { window.MANNER98 = MANNER98; window.manner98Profile = manner98Profile; } catch (_) {}
try {
  (QA102 ? window : {}).HHQA = { /* v105 codex: one shared QA helper replaces parallel diagnostic globals. */
    setReduce: function (v) { try { S.reduce = !!v; } catch (_) {} return !!(typeof S !== 'undefined' && S.reduce); },
    getReduce: function () { try { return !!S.reduce; } catch (_) { return null; } },
    arms: function () { return window._ARMS || null; },
    bones: function () {
      function p(M) { return [+M[12].toFixed(4), +M[13].toFixed(4), +M[14].toFixed(4)]; }
      return {
        hip: p(HM.w[0]), chest: p(HM.w[1]),
        shL: p(HM.w[3]), shR: p(HM.w[5]),
        elL: p(HM.w[4]), elR: p(HM.w[6]),
        hdL: p(HM.w[19]), hdR: p(HM.w[21])
      };
    }
  };
} catch (_) {}
/* ===================== MANNERISMS 98.0 END ===================== */


/* ===================== GAIT / ARMS / CLOTH 99.0 BEGIN =====================
   Decouples arm swing from stride boosts, keeps hands slightly in front
   of the hips, and adds organic pelvis/chest/knee curves. Cloth verts
   already carry a second bone + origin delta; the body shader now blends. */
/* v104 Claude #2 · cadence (ANIMATION-LOCK 4, D2): steps per second = ground speed / leg reach, so feet do not slide.
   One home for the numbers; the game, the lab and combat all read them from here. */
const GAIT104 = {
  RUN_START: 2.75, RUN_FULL: 5.25,   /* ANIMATION-LOCK 6, same numbers as v101, one home */
  reachH: .46,                       /* leg reach per full step, share of body height (LOCK 5) */
  refH: 1.85,                        /* lab reference adult */
  stepFloor: .30,                    /* shortest step, share of full reach, when barely moving */
  stepFull: 1.70,                    /* m/s where steps reach full length */
  runK: 2.6,                         /* run cadence, rad of cycle per metre (LOCK: 4.2 steps/s at 5.1 m/s) */
  armRestShift: -.04, armAmp: .26, armBack: -.20,   /* v1.12.24: arm swings a little further forward than back (Jessie's side-view walk) */
  /* v1.12.24 claudeA · walk measured from Jessie's videos (IMG_2416, 2417 front/back, IMG_2423 side): the swing knee bends
     45-60 degrees (the old walk stopped at 29), the stance knee gives about 15 degrees as the heel lands, the elbow bends
     more as the arm comes forward (25 degrees on average, up to 50), the hips tilt about 3.5 degrees each way and the
     shoulders follow them at about three quarters. */
  kneeLift: .95, kneeLiftRun: .60, kneeStance: .06, kneeLoad: .17, elbowFwd: 1.0,
  pelvisRoll: .058, pelvisYaw: .07, chestRoll: .014
};
function gait104StepShare(spd) {
  /* Real people shorten their step and slow their cadence together when they stroll. */
  return Math.max(GAIT104.stepFloor, Math.min(1, Math.sqrt(Math.max(0, spd || 0) / GAIT104.stepFull)));
}
function gait104Reach(H, st, gSt) {
  return GAIT104.reachH * (H || GAIT104.refH) * Math.min(1.06, st || 1) * Math.min(1, gSt || 1);
}
/* Radians of walk cycle per metre of ground (pi per step). reach defaults to the reference adult. */
function gait104StrideK(spd, reach) {
  const s = Math.max(0, spd || 0), R = reach || gait104Reach(GAIT104.refH, 1, 1);
  const walk = Math.PI / Math.max(.12, R * gait104StepShare(s));
  const x = Math.max(0, Math.min(1, (s - GAIT104.RUN_START) / (GAIT104.RUN_FULL - GAIT104.RUN_START)));
  const sm = x * x * (3 - 2 * x);
  return walk * (1 - sm) + GAIT104.runK * sm;
}
/* Leg swing scale for a speed: matches the step length gait104StrideK assumes. m is the caller's 0..1 move factor. */
function gait104LegScale(spd, m) {
  if (spd == null) return m;
  const lin = Math.max(.05, Math.min(1, spd / 1.5));
  return gait104StepShare(spd) * Math.max(0, Math.min(1, m / lin));
}
/* Shared walk-phase helper (for combat and anyone timing to footfalls). ph is the walk cycle in radians as passed to
   poseBones; left foot is planted while cos(ph) < 0, right while cos(ph) > 0. */
function gait104WalkPhase(ph, mvf, spd) {
  const m = Math.min(1, mvf || 0), s = Math.sin(ph || 0), c = Math.cos(ph || 0);
  const run = gait99RunAmt(spd || 0, m);
  return {
    ph: ph || 0, m: m, run: run,
    plantL: m < .12 ? 1 : Math.max(0, -c), plantR: m < .12 ? 1 : Math.max(0, c), /* v106 claudeB: stance follows cos, see rig97Write */
    leadL: s > 0,                                  /* left leg swinging forward */
    cyc: (((ph || 0) / (Math.PI * 2)) % 1 + 1) % 1, /* 0..1 through a full two-step cycle */
    stepsPerSec: (spd || 0) * gait104StrideK(spd || 0) / Math.PI
  };
}
/* Per-person phase from real ground motion, so every body (child, elder, original, settler, any walk style) plants. */
const GAIT104_T = new Map();
function gait104Track(dn, x, z, t, anim, mvf, opts) {
  if (!dn || dn.uid == null || (opts && (opts.fight || opts.corpse63 || opts.seat || opts.ride))) return null;
  let T = GAIT104_T.get(dn.uid);
  if (!T) { T = { x: x, z: z, t: t, ph: anim || 0, spd: 0, R: 0, a: anim || 0 }; GAIT104_T.set(dn.uid, T); if (GAIT104_T.size > 600) GAIT104_T.clear(); }
  const dt = t - T.t;
  if (dt > 1e-4) {
    const d = Math.hypot(x - T.x, z - T.z);
    if (dt > .25 || d > 3) { T.spd = 0; T.ph = anim || T.ph; }
    else {
      const v = d / dt;
      T.spd += (v - T.spd) * Math.min(1, dt * 9);
      if (!T.R) {
        let H = GAIT104.refH;
        try { H = bodyDims(dn, (opts && opts.age104) || 30).H || H; } catch (_) {}
        const W = (typeof WALKS !== 'undefined' && (WALKS[dn.walk] || WALKS.normal)) || [1];
        let native = !!(opts && opts.native63);
        try { if (!native && typeof manner98Profile === 'function') native = !!manner98Profile(dn, opts || {}).native; } catch (_) {}
        T.R = gait104Reach(H, W[0], native ? .92 * 1.02 : 1);
      }
      T.ph += T.spd * dt * gait104StrideK(T.spd, T.R);
    }
    T.x = x; T.z = z; T.t = t;
  }
  return T;
}
try { if (QA102) window.HHGAIT104 = { K: GAIT104, strideK: gait104StrideK, reach: gait104Reach, legScale: gait104LegScale, walkPhase: gait104WalkPhase, stepShare: gait104StepShare }; } catch (_) {}
function gait99Phase(ph, t, dn, o) {
  const uid = +((dn && dn.uid) || 7);
  const wob = .034 * Math.sin(ph * 2.21 + uid * .37) + .012 * Math.sin((t || 0) * 1.63 + uid * .2);
  return (ph || 0) + wob;
}
function gait99Bob(ph, bounce, m, red) {
  const s = Math.sin(ph);
  /* Small two-beat bob — a stroll, not a bound. */
  return s * s * .008 * Math.min(1.15, bounce || 1) * m * (red || 1);
}
function gait99Pelvis(ph, m, sway, o) {
  const s = Math.sin(ph), c = Math.cos(ph);
  const sw = sway || 0;
  let yaw = -s * (GAIT104.pelvisYaw + sw * .10) * m;
  /* v1.12.24: the hip over the planted foot stays up and the swinging side dips, most just after the heel lands
     (the old sign dropped the planted side). Left heel lands at ph = pi/2; the dip peaks about a tenth of a stride later. */
  let roll = -Math.sin(ph - .63) * (GAIT104.pelvisRoll + sw * .06) * m;
  try {
    const st = (typeof nat95State === 'function') ? nat95State((o && o.manner98 && o.manner98.uid) || 0) : null;
    if (st && typeof st.bodyYaw === 'number' && typeof st.headYaw === 'number') {
      let d = st.headYaw - st.bodyYaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      roll += d * .18 * m;
    }
  } catch (_) {}
  if (o && o.turn) roll += Math.max(-.22, Math.min(.22, o.turn * .14));
  return { yaw: yaw, roll: roll };
}
function gait99Chest(ph, m, sway, P0, o) {
  const pel = (P0 && P0[2]) || 0;
  return -pel * .85 - Math.sin(ph) * .01 * m;
}
function gait99ChestRoll(ph, m, o) {
  let r = Math.sin(ph - .63) * GAIT104.chestRoll * m;  /* v1.12.24: gives back a quarter of the hip tilt, so the shoulders follow at three quarters */
  if (o && o.turn) r += Math.max(-.18, Math.min(.18, o.turn * .12));
  return r;
}
function gait99RunAmt(spd, m) {
  /* Village full-walk is 2.4 m/s — keep a dead zone so that stays a walk.
     Smoothstep into a run above ~2.75 m/s (player jog / sprint). */
  const s = spd || 0;
  const x = Math.max(0, Math.min(1, (s - GAIT104.RUN_START) / (GAIT104.RUN_FULL - GAIT104.RUN_START)));
  const sm = x * x * (3 - 2 * x);
  return sm * (m || 0);
}
function gait99StrideK(spd) {
  /* v104: reference-adult cadence; drawn people are re-phased per body in gait104Track. */
  return gait104StrideK(spd);
}
/* Jessie, IMG_2423, side pass at ~10.33–11.67 s, checked against the
   return pass and IMG_2416/2417. Hand keys at 1/20 stride intervals,
   starting with same-side heel contact. Mirror the unobscured step.
   Knee angles are estimates in radians. The hand trails the leg reversal
   slightly. Keep the rig's reach-based clock and personal arm range. */
const WALK124_KNEE = [.09,.18,.25,.22,.16,.11,.08,.07,.09,.14,
                       .23,.38,.59,.81,.94,.87,.68,.44,.23,.11];
const WALK124_ARM = [-.93,-1,-.94,-.80,-.59,-.30,.02,.34,.61,.83,
                      .96,1,.95,.82,.61,.32,.01,-.31,-.59,-.80];
function walk124Key(keys, ph) {
  const cycle = ph / (2 * Math.PI) - .25;
  const x = (cycle - Math.floor(cycle)) * keys.length;
  const i = Math.floor(x), t = x - i, n = keys.length;
  const a = keys[(i+n-1)%n], b = keys[i%n], c = keys[(i+1)%n], d = keys[(i+2)%n];
  return b + .5*t*((c-a) + t*((2*a-5*b+4*c-d) + t*(3*(b-c)+d-a)));
}
function walk124Weight(o, m) {
  // lifeAct returns an envelope even on a completely ordinary walk.
  const a=o?.act, busy=a && (a.raw || a.u && a.uw>0 || a.g && a.gw>0);
  if (!m || !o || o.work || o.wave || busy || o.service66 || o.air124 || o.paleCapturePlant ||
      o.shoulder119 || o.lasso118 || o.bound63 || o.hold116 || o.ol119 || wk119Skip(o)) return 0;
  return 1 - gait99RunAmt(o.spd, 1);
}
function gait99Knees(ph, m, st, run, o) {
  const sl = Math.max(0, Math.sin(ph + 1.4));
  const sr = Math.max(0, Math.sin(ph + 1.4 + Math.PI));
  const stK = Math.min(1.05, st || 1);
  const r = run || 0;
  /* v1.12.24: the swing knee folds the way a real one does (about 50 degrees walking, 85 running), and the stance knee
     gives a little as the heel takes the weight, then straightens under the body. Left heel lands at ph = pi/2. */
  const K = GAIT104, c = Math.cos(ph), s2 = -Math.sin(2 * ph);
  const loadL = c < 0 ? Math.max(0, s2) : 0, loadR = c > 0 ? Math.max(0, s2) : 0;
  const stance = K.kneeStance + .05 * r, load = K.kneeLoad * (1 - .4 * r);
  const lift = K.kneeLift + K.kneeLiftRun * r;
  const w = walk124Weight(o, m);
  let left = stance + load * loadL + lift * sl, right = stance + load * loadR + lift * sr;
  if (w) {
    left += w * (walk124Key(WALK124_KNEE, ph) - left);
    right += w * (walk124Key(WALK124_KNEE, ph + Math.PI) - right);
  }
  return {
    kl: -left * m * stK,
    kr: -right * m * stK
  };
}
function gait99Arms(ph, m, st, walkArm, o, dn) {
  const native = !!(o && (o.native63 || (o.manner98 && o.manner98.native)));
  const armK = .85 + .15 * Math.min(1.15, walkArm || 1);
  const group = native ? .88 : 1.0;
  /* v104 Claude #2 · D3 (ANIMATION-LOCK 7): standing rest stays forward; walking, the arm swings through the hip line
     (about -8 to +18 degrees measured) instead of riding in front like a tray. */
  const rest = .12 + GAIT104.armRestShift * m;
  const amp = GAIT104.armAmp * armK * group * m;
  const s = Math.sin(ph);
  let la = rest - s * amp;
  let ra = rest + s * amp;
  const w = walk124Weight(o, m);
  if (w) {
    la += w * amp * (walk124Key(WALK124_ARM, ph) + s);
    ra += w * amp * (walk124Key(WALK124_ARM, ph + Math.PI) - s);
  }
  let lf = .32 + .06 * m + Math.max(0, la - rest) * GAIT104.elbowFwd;
  let rf = .32 + .06 * m + Math.max(0, ra - rest) * GAIT104.elbowFwd;
  if (la < GAIT104.armBack) la = GAIT104.armBack;
  if (ra < GAIT104.armBack) ra = GAIT104.armBack;
  return { la: la, ra: ra, lf: lf, rf: rf };
}
function gait99HemSw(anim, mvf, yaw) {
  const m = Math.min(1, mvf || 0);
  const s = Math.sin(anim || 0);
  const fx = -Math.sin(yaw || 0), fz = -Math.cos(yaw || 0);
  /* World-space forward (character facing) plus a step pendulum. */
  const fwd = .010 + .016 * m;
  const side = s * .014 * m;
  return [fx * fwd + (-fz) * side, 0, fz * fwd + fx * side];
}
/* v105 lead · loose and flowing cloth (owner: skirts sway, cloaks swing). A small spring per person sits on top of the step
   pendulum: when someone speeds up, stops or turns, the hanging cloth lags behind and settles over about half a second,
   instead of moving rigidly with the body. Applies to every vert with a sway weight (skirts, tunic and robe hems, cloaks,
   long hair). One tiny object per person, no allocations per frame. */
const CLOTH105 = new Map();
const CLOTH105_K = { amp: 1.25, lag: .045, stiff: 38, damp: 7.5, max: .085 };
function cloth105Sway(dn, x, z, anim, mvf, yaw) {
  const base = gait99HemSw(anim, mvf, yaw);
  const id = dn && dn.uid != null ? dn.uid : null; if (id == null) return base;
  const now = performance.now() / 1000; let S = CLOTH105.get(id);
  if (!S) { S = { x, z, vx: 0, vz: 0, px: 0, pz: 0, ox: 0, oz: 0, t: now, r: [0, 0, 0] }; CLOTH105.set(id, S); }
  const dt = Math.min(.05, Math.max(0, now - S.t)); S.t = now;
  if (dt <= 0) { S.r[0] = S.ox; S.r[2] = S.oz; return S.r; }
  const vx = (x - S.x) / dt, vz = (z - S.z) / dt; S.x = x; S.z = z;
  const jump = Math.hypot(vx, vz) > 12; const ax = jump ? 0 : (vx - S.vx) / dt, az = jump ? 0 : (vz - S.vz) / dt; S.vx = jump ? 0 : vx; S.vz = jump ? 0 : vz;
  const K = CLOTH105_K;
  const tx = base[0] * K.amp - ax * K.lag * .1, tz = base[2] * K.amp - az * K.lag * .1;
  S.px += ((tx - S.ox) * K.stiff - S.px * K.damp) * dt; S.pz += ((tz - S.oz) * K.stiff - S.pz * K.damp) * dt;
  S.ox += S.px * dt; S.oz += S.pz * dt;
  const l = Math.hypot(S.ox, S.oz); if (l > K.max) { S.ox *= K.max / l; S.oz *= K.max / l; }
  if (CLOTH105.size > 400) CLOTH105.clear();
  S.r[0] = S.ox; S.r[1] = 0; S.r[2] = S.oz; return S.r;
}
{ /* HH-TODO: Changes arguments or receiver passed to original (v101:32825). */ const old = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    opts = opts || {};
    try {
      /* v104 Claude #2 · cadence: walk phase from this body's own ground speed and leg reach (no foot slide). */
      if ((mvf || 0) > .02 && !opts.armsOnly63 && !opts.viewmodel63) {
        const T = gait104Track(dn, x, z, performance.now() / 1000, anim, mvf, Object.assign({ age104: age }, opts));
        if (T) {
          const actor = opts.walkActor11410;
          if (actor && !opts.player63 && !actor._force) {
            if(T.R) npcReach11410.set(actor,T.R);
            // Multiple render passes must read the same simulation phase.
            T.ph=anim; T.spd=opts.spd;
          }
          anim = T.ph; opts = Object.assign({}, opts, { spd104: T.spd });
        }
      } else if (dn && dn.uid != null && GAIT104_T.has(dn.uid)) {
        const T = GAIT104_T.get(dn.uid); T.x = x; T.z = z; T.t = performance.now() / 1000; T.spd = 0;
      }
    } catch (_) {}
    try {
      if (!opts.sw) {
        const hem = cloth105Sway(dn, x, z, anim, mvf, yaw);
        const br = (typeof hBreeze === 'function') ? hBreeze(t, opts) : [0, 0, 0];
        opts = Object.assign({}, opts, { sw: [hem[0] + (br[0] || 0), hem[1] + (br[1] || 0), hem[2] + (br[2] || 0)] });
      } else {
        const hem = cloth105Sway(dn, x, z, anim, mvf, yaw);
        opts = Object.assign({}, opts, { sw: [opts.sw[0] + hem[0], opts.sw[1], opts.sw[2] + hem[2]] });
      }
    } catch (_) {}
    return old.call(this, dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L);
  };
}
/* v105 merge tie-in (Claude #2): combat state the player's body used to ignore now shows (COMBAT-SPEC 8).
   A heavy attack loads the shoulder and hip, a riposte snaps out like a jab, and a broken guard knocks the hands loose.
   Third-person body only. Reads CB, changes nothing in combat. */
HH.on('poseBones:prep', function (o) {
  try {
    if (o && o.player63 && !o.armsOnly63 && !o.viewmodel63 && typeof CB !== 'undefined') {
      if (o.fight && o.fight.st === 'punch' && !o.fight.att && CB.swing) {
        const att = CB.swing.heavy ? 'heavy' : CB.swing.rip ? 'jab' : null;
        if (att) o = Object.assign({}, o, { fight: Object.assign({}, o.fight, { att: att }) });
      }
      if (CB.breakT > 0 && !o.hand104) o = Object.assign({}, o, { hand104: 'half' });
    }
  } catch (_) {}
  return o;
}, { id: 'poseBones@v105:player-tell', owner: 'claude2', order: 105 });
try { window.GAIT99 = { ver: '99.0' }; } catch (_) {}
/* ===================== GAIT / ARMS / CLOTH 99.0 END ===================== */



try {
  /* v105 codex: QA movement uses hooks; no runtime replacement of game functions. */
  Object.assign((QA102 ? window : {}).HHQA || {}, {
    ver: '105',
    reduceOn: function () { try { S.reduce = true; applySettings(); } catch (_) {} try { return !!S.reduce; } catch (_) { return null; } },
    ungate: function () { holdPad104(); return {pad:!!PAD.on,paused,running,inMenu}; },
    ready: function () { try { return !!(running && !inMenu); } catch (_) { return false; } },
    demo: function () { try { return !!(typeof DEMO94 !== 'undefined' && DEMO94 && DEMO94.live); } catch (_) { return false; } },
    list: function () {
      const vs = [];
      try {
        const raw = (typeof villagers === 'function') ? villagers() : [];
        for (const e of raw) {
          if (!e || !e.v || e.dead) continue;
          vs.push({ e: e, name: e.v.name, x: e.x, z: e.z, y: e.y, native: !!e.v.native63, spd: Math.hypot(e.vx || 0, e.vz || 0), yaw: e.yaw || 0 });
        }
      } catch (_) {}
      return vs;
    },
    info: function () {
      const vs = this.list().map(v => ({ name: v.name, x: +v.x.toFixed(2), z: +v.z.toFixed(2), y: +v.y.toFixed(2), native: v.native, spd: +v.spd.toFixed(2) }));
      let vale = null;
      try { const c = valeCentre82(); if (c) vale = { x: c.x, z: c.z }; } catch (_) {}
      let player = null;
      try { player = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, reduce: !!(typeof S !== 'undefined' && S.reduce) }; } catch (_) {}
      return { n: vs.length, vs: vs.slice(0, 24), vale: vale, player: player };
    },
    pick: function (preferMoving) {
      const vs = this.list();
      if (!vs.length) return -1;
      if (preferMoving) {
        let best = -1, bestScore = -1;
        for (let i = 0; i < vs.length; i++) {
          const s = vs[i].spd;
          if (s < 0.35) continue;
          /* Prefer a clear walk, not the fastest possible mover. */
          const score = (s >= 0.7 && s <= 2.35) ? (2.2 - Math.abs(s - 1.5)) : s * 0.25;
          if (score > bestScore) { bestScore = score; best = i; }
        }
        if (best >= 0) return best;
      }
      return 0;
    },
    place: function (i, dist, side, height) {
      const vs = this.list();
      if (!vs.length) return this.info();
      const n = vs[Math.max(0, Math.min(vs.length - 1, i || 0))];
      const ang = (n.yaw || 0) + (side ? Math.PI * 0.5 : Math.PI);
      const d = dist == null ? 3.3 : dist;
      const x = n.x + Math.sin(ang) * d;
      const z = n.z + Math.cos(ang) * d;
      try {
        P.x = x; P.z = z;
        P.y = n.y + (height == null ? 0.12 : height);
        P.yaw = Math.atan2(-(n.x - P.x), -(n.z - P.z));
        P.vx = P.vz = 0;
        P.flying = true;
        try { if (typeof updateFlyUI === 'function') updateFlyUI(); } catch (_) {}
      } catch (_) {}
      return this.info();
    },
    goNear: function (i) { return this.place(i, 4.4, false, 0.12); },
    goHands: function (i) { return this.place(i, 2.55, false, -0.05); },
    goSide: function (i) { return this.place(i, 4.2, true, 0.08); },
    follow: function (i, dist, side) { return this.place(i, dist == null ? 4.2 : dist, !!side, 0.08); },
    goInside: function () {
      try {
        let best = null, bd = 1e9;
        if (typeof props !== 'undefined') {
          for (const p of props) {
            const T = (typeof enterTarget === 'function') ? enterTarget(p) : null;
            if (!T) continue;
            const d = Math.hypot((p.cx || p.x) - P.x, (p.cz || p.z) - P.z);
            if (d < bd) { bd = d; best = { T: T, p: p }; }
          }
        }
        if (typeof lots !== 'undefined') {
          for (const l of lots) {
            if (l.state !== 'done' || !(LOT_KIND[l.lin] || l.player)) continue;
            const d = Math.hypot(l.x + l.W / 2 - P.x, l.z + l.D / 2 - P.z);
            if (d < bd) { bd = d; best = { T: { lot: l }, p: null }; }
          }
        }
        if (!best) return { ok: false, reason: 'none' };
        if (best.p) {
          P.x = best.p.cx || best.p.x; P.z = best.p.cz || best.p.z;
          P.flying = true;
        }
        enterInterior(best.T);
        return { ok: true, d: bd };
      } catch (e) { return { ok: false, err: String(e) }; }
    },
    indoor: function () { try { return !!(typeof IN !== 'undefined' && IN.on); } catch (_) { return false; } },
    walkThem: function (i, spd) {
      try {
        const vs = this.list();
        if (!vs.length) return;
        const n = vs[Math.max(0, Math.min(vs.length - 1, i || 0))];
        const yaw = n.e.yaw || 0;
        n.e._hhWalk = { dx: Math.sin(yaw) || 0, dz: Math.cos(yaw) || 1, spd: spd == null ? 1.2 : spd };
      } catch (_) {}
    },
    stopWalkThem: function () {
      try { for (const v of this.list()) v.e._hhWalk = null; } catch (_) {}
    },
    goPos: function (x, z, y, lx, lz) {
      try {
        P.x = x; P.z = z; P.y = y;
        P.yaw = Math.atan2(-(lx - P.x), -(lz - P.z));
        P.vx = P.vz = 0; P.flying = true;
        try { if (typeof updateFlyUI === 'function') updateFlyUI(); } catch (_) {}
      } catch (_) {}
    },
    look: function (yaw) { try { P.yaw = yaw; } catch (_) {} },
    setWalk: function (fwd, sprint) {
      try {
        inp.kz = fwd ? 1 : 0; inp.mz = fwd ? 1 : 0;
        P.sprint = !!sprint;
      } catch (_) {}
    },
    turn: function (d) { try { P.yaw += d; } catch (_) {} }
  });
} catch (_) {}

/* ===================== CHARLAB 96 (debug harness) BEGIN =====================
   Inert unless the URL contains ?charlab (or charlab.html is used). Does not change DNA, saves, or normal play.
   CHARLAB.set({ state, view, subject, k, spd }) from the console or a driver; CHARLAB.states / views / subjects list the choices.
   Subjects 0-2 are the original trio; 3 Gil (bald in DNA), 4 an Original man, 5 a settler woman in a long dress, 6 an Original
   elder; groups 'all', 'pair', 'cast' (Gil, Willa, an Original), 'dress' and 'everyone'. Light is a fixed three-point setup. */
const CHARLAB_ON = (function () {
  try {
    const q = String(location.search || '') + '#' + String(location.hash || '');
    if (/(?:\?|&|#)charlab(?:[&=#]|$)/i.test(q)) return true;
    const path = (location.pathname || '').split('/').pop() || '';
    return path.toLowerCase() === 'charlab.html';
  } catch (_) { return false; }
})();

const CHARLAB = {
  on: CHARLAB_ON,
  ready: false,
  frames: 0,
  hud: true,
  state: 'idle-neutral',
  view: 'full',
  subject: 'all',
  people: [],
  t0: 0,
  phase: 'idle',
  haltT: 0,
  last: 0,
  raf: 0,
  err: null,
  line: 'Oh, hello. I hoped I would find you by the hearth. Come in, sit, there is bread.'
};

if (CHARLAB_ON) {
  (function bootCharlab96() {
    const MOOD = {
      'idle-neutral': { tag: 'ordinary', mood: 58, face: { smile: .06 } },
      'idle-happy': { tag: 'friend', mood: 86, face: { smile: .62, brow: .16, lid: .12 } },
      'idle-sad': { tag: 'hurt', mood: 24, face: { smile: -.4, browIn: .55, lid: .18 } },
      'idle-angry': { tag: 'anger', mood: 30, face: { smile: -.45, browIn: -.85, lid: .1 } },
      'idle-afraid': { tag: 'fear', mood: 28, face: { wide: .7, brow: .55, browIn: .45, jaw: .12 } },
      'idle-grief': { tag: 'grief', mood: 18, face: { smile: -.52, browIn: .9, lid: .32 } }
    };

    const POSE105 = { parry: 1, dodge: 1, surrender: 1, kofall: 1, ko: 1, getup: 1, kneel: 1 };
    function seedRand(a) {
      return function () {
        let t = a += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function withSeed(seed, fn) {
      const real = Math.random;
      Math.random = seedRand(seed);
      try { return fn(); } finally { Math.random = real; }
    }

    function makePerson(i, sex, age, seed, x, extra) {
      extra = extra || {};
      const dn = withSeed(seed, () => randomDNA(sex));
      dn.uid = 98010 + i;
      dn._v = (dn._v || 1);
      if (extra.walk) dn.walk = extra.walk;
      if (extra.skin) { dn.skinRGB = extra.skin.slice(); dn._v++; }
      if (extra.hair) dn.hair = extra.hair;
      if (extra.beard) dn.beard = extra.beard;
      if (extra.frame != null) dn.frame = extra.frame;
      const ev = Object.assign({}, (dn.out && dn.out.everyday) || {}, {
        top: extra.top || (sex === 'm' ? 'tunic' : 'shirt'), sleeves: 'long', bottom: extra.bottom || 'trousers',
        shoes: 'boots', head: 'none', belt: true, cloak: false, apron: false
      });
      if (extra.botC != null) ev.botC = extra.botC;
      dn.out = Object.assign({}, dn.out || {}, { everyday: ev });
      if (extra.name === 'Ivo Reed') dn.charlabIvo = true;
      if (extra.original) { /* v105 claudeB: lab-only flag, so an Original is dressed as in play without the campaign cast */
        dn.charlabOriginal = true; dn.hhOriginalWear = true; dn.hhOriginalRole = extra.original; dn.hhOriginalAge = age; dn.hhOriginalMarried = !!extra.married;
        dn.out = originalWearPlainOutfits();
      }
      const e = {
        type: 'villager',
        x, y: 0, z: 0, yaw: 0,
        v: {
          name: extra.name || ('Person ' + i), mood: 58, age, dna: dn, sleeping: false,
          native63: !!extra.native, traits: extra.traits || null, bg: extra.bg || '',
          job: extra.job ? { k: extra.job } : null
        },
        anim: i * .7
      };
      return { i, dn, age, e, x, y: 0, z: 0, yaw: 0, anim: e.anim, mvf: 0, spd: 0 };
    }

    function ensurePeople() {
      if (CHARLAB.people.length) return;
      /* 0-2 are the v96 trio (kept so shots compare across builds); 3-5 are the talk cast: Gil (bald in DNA),
         an Original man in island dress, and a settler woman in a long dress. */
      CHARLAB.people = [
        makePerson(0, 'm', 36, 98001, -0.88, { name: 'Ames Cald', native: false, traits: ['cheerful', 'kind'], walk: 'confident', bg: 'craftsman', job: 'carpenter', hair: { style: 'short', col: 2 }, beard: 'stubble', frame: .92 }),
        makePerson(1, 'f', 52, 98002, 0.88, { name: 'Willa Reed', native: true, original: 'keeper', married: true, traits: ['kind', 'pious'], walk: 'graceful', skin: [.38, .23, .14], top: 'chemise', hair: { style: 'long', col: 3 }, beard: 'none', frame: .14 }),
        makePerson(2, 'm', 61, 98003, 0, { name: 'Bram Vale', native: true, traits: ['grumpy', 'kind'], walk: 'slow', skin: [.32, .19, .12], top: 'tunic', bottom: 'hose', botC: 1, hair: { style: 'crop', col: 1 }, beard: 'full', frame: .9 }),
        makePerson(3, 'm', 36, 98004, -0.88, { name: 'Gil', native: false, traits: ['cautious'], walk: 'normal', skin: [.62, .44, .32], top: 'tunic', hair: { style: 'bald', col: 1 }, beard: 'short', frame: .9 }),
        makePerson(4, 'm', 40, 98005, 0.88, { name: 'Tamo Fen', native: true, original: 'walker', traits: ['proud'], walk: 'normal', skin: [.42, .27, .17], hair: { style: 'long', col: 0 }, beard: 'short', frame: .88 }),
        makePerson(5, 'f', 31, 98006, 0, { name: 'Inés', native: false, traits: ['kind'], walk: 'graceful', skin: [.74, .55, .42], top: 'dress', hair: { style: 'braid', col: 1 }, beard: 'none', frame: .12 }),
        makePerson(6, 'f', 64, 98007, 0, { name: 'Lina Fen', native: true, original: 'keeper', married: true, traits: ['pious'], walk: 'slow', skin: [.36, .22, .14], hair: { style: 'bun', col: 9 }, beard: 'none', frame: .14 }),
        makePerson(7, 'm', 32, 98008, 0, { name: 'Ivo Reed', native: true, original: 'walker', traits: ['proud'], walk: 'normal', skin: [.4, .25, .15], hair: { style: 'long', col: 0 }, beard: 'short', frame: .9 }), /* v106 claudeB: the story test */
      ];
    }

    function subjects() {
      const P = CHARLAB.people, G = { all: [0, 1, 2], pair: [0, 1], cast: [3, 1, 4], dress: [5, 1, 6], everyone: [0, 1, 2, 3, 4, 5, 6] }[CHARLAB.subject];
      if (G) { const W = G.map(i => P[i]); W.forEach((p, k) => { p.x = ((W.length - 1) / 2 - k) * .88; }); return W; }
      const i = Math.max(0, Math.min(CHARLAB.people.length - 1, CHARLAB.subject | 0));
      return [CHARLAB.people[i]];
    }

    function applyMood(face, spec) {
      if (!face || !spec) return face;
      face.life834 = spec.tag;
      face._mood95 = spec.mood;
      const extra = spec.face || {};
      for (const k in extra) {
        if (k === 'browIn' || k === 'smile') {
          face[k] = extra[k] < 0 ? Math.min(face[k] ?? 0, extra[k]) : Math.max(face[k] ?? 0, extra[k]);
        } else face[k] = Math.max(face[k] || 0, extra[k]);
      }
      return face;
    }

    function poseFor(p, dt) {
      const st = CHARLAB.state, now = performance.now() / 1000;
      p.e.x = p.x; p.e.y = p.y; p.e.z = p.z; p.e.yaw = p.yaw; p.e.anim = p.anim;
      p.e.v.mood = (MOOD[st] && MOOD[st].mood) || 58;
      let mvf = 0, spd = 0, talk = false, listen = false;
      if (st === 'walk') { spd = CHARLAB.spd || 1.3; mvf = Math.min(1, spd / 1.5); }
      else if (st === 'run') { spd = 5.1; mvf = 1; }
      else if (st === 'stop') {
        if (CHARLAB.phase !== 'halt') { spd = 3.4; mvf = 1; if (now - CHARLAB.t0 > .55) { CHARLAB.phase = 'halt'; CHARLAB.haltT = now; } }
        else { const k = Math.min(1, (now - CHARLAB.haltT) / .75); spd = 3.4 * (1 - k); mvf = 1 - k; }
      } else if (st === 'talk') { talk = true; }
      else if (st === 'listen') { listen = true; }
      else if (st === 'turn') { p.yaw = Math.sin((now - CHARLAB.t0) * .85) * 1.05; p.e.yaw = p.yaw; }
      if (mvf > .02) {
        p.anim += spd * dt * gait99StrideK(spd); /* v104: same cadence as the game (drawn bodies re-phase per reach) */
        p.z -= spd * dt;
        if (p.z < -6) p.z += 12;
      } else {
        p.anim += dt * .15;
      }
      p.mvf = mvf; p.spd = spd;
      p.e.anim = p.anim; p.e.z = p.z;
      const opts = { talk, spd, player63: false, native63: !!(p.e && p.e.v && p.e.v.native63), listen: listen };
      if (st === 'point') { opts.point = true; }
      /* v104 · combat pose checks (COMBAT-SPEC 8). k loops 0 -> 1.4 every 1.4 s; CHARLAB.k pins it. */
      const FIGHT104 = { guard: {}, jab: { att: 'jab' }, strike: { att: 'strike' }, heavy: { att: 'heavy' }, feint: { att: 'strike', swapK: .4 } };
      if (FIGHT104[st] || st === 'exhausted') {
        const kk = CHARLAB.k != null ? CHARLAB.k : ((now - CHARLAB.t0) % 1.4);
        opts.fight = st === 'exhausted' ? { st: 'exhausted', k: 0 } : st === 'guard' ? { st: 'guard', k: 0 }
          : Object.assign({ st: 'punch', k: kk, side: CHARLAB.side104 || -1, dir: CHARLAB.dir104 == null ? 1 : CHARLAB.dir104 }, FIGHT104[st]);
      }
      /* v105 claudeB · whole-move poses: k loops 0 -> 1 over 2 s and holds 0.5 s at the end; CHARLAB.k pins it. */
      if (POSE105[st]) {
        const kk = CHARLAB.k != null ? CHARLAB.k : Math.min(1, ((now - CHARLAB.t0) % 2.5) / 2);
        opts.fight = { st, k: kk, side: CHARLAB.side104 || -1 };
      }
      /* v106 claudeB · guard sides, the two fall directions, held things and the Originals' set. k loops like POSE105. */
      { const kk = CHARLAB.k != null ? CHARLAB.k : Math.min(1, ((now - CHARLAB.t0) % 2.5) / 2), sd = CHARLAB.side104 || 1;
        if (/^guard-[0-3]$/.test(st)) opts.fight = { st: 'guard', gs: +st.slice(6), jolt: CHARLAB.k != null ? CHARLAB.k : 0 };
        else if (st === 'kofall-back') opts.fight = { st: 'getup', k: 1 - kk * kk * (3 - 2 * kk), side: sd };
        else if (st === 'getup-front') opts.fight = { st: 'getup', k: kk, side: sd, front: true };
        else if (st === 'kofall') opts.fight.side = sd;
        else if (/^(hold|swing)-/.test(st)) { const ob = b106Obj(st.slice(st.indexOf('-') + 1)); opts.obj106 = ob; opts.hand104 = 'grip'; opts.fight = st[0] === 'h' ? { st: 'guard', obj: ob } : { st: 'swing', k: kk * 1.15, side: 1, dir: 0, obj: ob }; }
        else if (/^sol:/.test(st)) { const key = st.slice(4); opts.fight = { st: 'guard', orig: key, k: kk, side: sd, staff: !/clinch|throw|stone/.test(key) }; } /* as Sol sends it */
        else if (/^orig\./.test(st) || st === 'thrown') { opts.fight = { st, k: kk, side: sd }; if (ORIG_POSES106.obj[st]) opts.hand104 = 'grip'; } }
      if (st === 'quirk') { opts.forceQuirk = true; }
      if (listen) { /* marked on face below */ }
      let face;
      try { face = faceOf(p.e, opts) || {}; } catch (_) { face = {}; }
      const spec = MOOD[st];
      if (spec) applyMood(face, spec);
      if (listen) { face.listen834 = true; delete face.talk; delete face.speak835; }
      if (talk) { opts.talk = true; }
      opts.face = face;
      return opts;
    }

    function studioFloor(vp, cam) {
      if (!progE || !progE.p || !cubeBuf) return;
      gl.useProgram(progE.p);
      enableAttrs(progE.a.aPos, progE.a.aNor);
      gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
      gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(progE.u.uVP, false, vp);
      gl.uniform3f(progE.u.uCam, cam[0], cam[1], cam[2]);
      gl.uniform3fv(progE.u.uSkyCol, [1, .96, .9]);
      gl.uniform1f(progE.u.uSkyLevel, .75);
      gl.uniform1f(progE.u.uAmb, .45);
      gl.uniform1f(progE.u.uSunF, 1);
      gl.uniform1f(progE.u.uBL, 0);
      gl.uniform1f(progE.u.uEmit, 0);
      if (typeof setFogU === 'function') setFogU(progE, 80, 140, [.16, .15, .14]);
      const who = subjects();
      const z0 = who.reduce((s, p) => s + p.z, 0) / who.length;
      for (let ix = -5; ix <= 5; ix++) for (let iz = -8; iz <= 8; iz++) {
        const x = ix * .55, z = z0 + iz * .55;
        const dark = ((ix + iz) & 1);
        setTRS(tA, x, -.025, z, 0, .52, .04, .52);
        gl.uniformMatrix4fv(progE.u.uModel, false, tA);
        gl.uniform4f(progE.u.uColor, dark ? .27 : .36, dark ? .25 : .33, dark ? .23 : .3, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 36);
      }
    }

    /* v105 claudeB: frame from where the drawn bones really are (last frame), not from body proportions,
       so head, hands and feet stay centred whatever the pose, age or height. */
    function bonePt(p, b, lx, ly, lz) {
      const B = p.B; if (!B) return null; const o = b * 16;
      return [B[o] * lx + B[o + 4] * ly + B[o + 8] * lz + B[o + 12], B[o + 1] * lx + B[o + 5] * ly + B[o + 9] * lz + B[o + 13], B[o + 2] * lx + B[o + 6] * ly + B[o + 10] * lz + B[o + 14]];
    }
    function lookFrom(E, T) {
      const dx = T[0] - E[0], dy = T[1] - E[1], dz = T[2] - E[2], l = Math.hypot(dx, dy, dz) || 1;
      return { yaw: Math.atan2(-dx / l, -dz / l), pitch: Math.asin(dy / l) };
    }
    function cameraFor(who) {
      const n = who.length, view = CHARLAB.view;
      const solo = n === 1, drawX = p => (solo ? 0 : (CHARLAB.view === 'side' ? 0 : p.x));
      const D = bodyDims(who[0].dn, who[0].age);
      const avg = f => { let a = [0, 0, 0], c = 0; for (const p of who) { const v = f(p); if (v) { a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; c++; } } return c ? a.map(v => v / c) : null; };
      const cz = who.reduce((s, p) => s + p.z, 0) / n, cx = solo ? 0 : who.reduce((s, p) => s + drawX(p), 0) / n;
      const headC = avg(p => bonePt(p, 2, 0, D.headH * .46, 0)) || [cx, D.H * .9, cz];
      const handC = avg(p => { const a = bonePt(p, 19, 0, -.05, 0), b = bonePt(p, 21, 0, -.05, 0); return a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] : null; }) || [cx, D.legLen, cz];
      const footC = avg(p => { const a = bonePt(p, 22, 0, 0, 0), b = bonePt(p, 24, 0, 0, 0); return a && b ? [(a[0] + b[0]) / 2, .08, (a[2] + b[2]) / 2] : null; }) || [cx, .08, cz];
      let T, E, fovy;
      const spread = solo ? 0 : Math.max(...who.map(drawX)) - Math.min(...who.map(drawX));
      if (view === 'head') { fovy = 30; T = headC; E = [T[0], T[1] + .01, T[2] - (solo ? .78 : .8 + spread * .95)]; }
      else if (view === 'talk') { /* the talk close-up: head and shoulders, a little off-axis, eye level */
        fovy = 34; T = [headC[0], headC[1] - .06, headC[2]]; const d = solo ? .84 : 1.2 + spread * 1.6; E = [T[0] + d * .34, T[1] + .03, T[2] - d * .94]; }
      else if (view === 'hands') { fovy = 40; T = handC; E = [T[0], T[1] + .12, T[2] - (solo ? .95 : .9 + spread * .8)]; }
      else if (view === 'hand' || view === 'handL') { /* v1.12.18 claudeA: one hand filling the frame, for the third-person hand work */
        fovy = 26; const b = view === 'hand' ? 21 : 19, hc = avg(p => bonePt(p, b, 0, -.06, 0)) || handC, sd = view === 'hand' ? -1 : 1; T = hc; E = [T[0] + sd * .22, T[1] + .1, T[2] - .38]; }
      else if (view === 'handP' || view === 'handT' || view === 'handB') { /* v1.12.18 claudeA: the right hand from its palm, thumb side or back, in the hand's own frame */
        fovy = 24; T = avg(p => bonePt(p, 21, 0, -.06, 0)) || handC; const lo = view === 'handP' ? [-.36, -.06, 0] : view === 'handT' ? [0, -.06, -.36] : [.36, -.06, 0]; E = avg(p => bonePt(p, 21, lo[0], lo[1], lo[2])) || [T[0], T[1], T[2] - .4]; }
      else if (view === 'feet') { fovy = 36; T = footC; E = solo ? [T[0] - 1.0, .38, T[2] - .35] : [T[0], .42, T[2] - (1.2 + spread * 1.3)]; }
      else if (view === 'upper') { fovy = 32; T = [headC[0], headC[1] - D.headH * .9 - D.torso * .35, headC[2]]; E = [T[0], T[1] + .05, T[2] - (solo ? 1.55 : 1.4 + spread * 1.0)]; }
      else if (view === 'play') { fovy = 36; T = [cx, D.H * .58, cz]; const d = solo ? 4.35 : 5.1; E = [T[0] + Math.sin(.55) * d, T[1] + .9, T[2] - Math.cos(.55) * d]; }
      else if (view === 'side') { fovy = 34; T = [cx, Math.min(D.H * .55, Math.max(.4, headC[1])), cz]; /* v106 claudeB: lying bodies stay in frame */ E = [cx - (solo ? 2.85 : 3.55), T[1], cz]; }
      else { fovy = 32; T = [cx, D.H * .52, cz]; E = [cx, T[1] + .3, cz - (solo ? 2.85 : 2.3 + spread * 1.05)]; }
      if(CHARLAB.lowPose&&(view==='full'||view==='side')){fovy=44;T=[cx,Math.max(.3,Math.min(.8,headC[1]*.5)),cz-.15];E=view==='side'?[cx-2.7,T[1]+.45,cz-.15]:[cx,T[1]+.7,cz-2.65];}
      if(CHARLAB.alvaroReference&&view==='full'){fovy=34;T=[cx,D.H*.5,cz];E=[cx,T[1]+.05,cz-3.4];}
      const lk = lookFrom(E, T);
      return { cx, cz, fovy, yaw: lk.yaw, pitch: lk.pitch, camEx: E[0], camEy: E[1], camEz: E[2] };
    }

    function renderCharlab() {
      if (!gl || !cv) return;
      hideGameUi();
      const now = performance.now() / 1000;
      const dt = Math.min(.05, Math.max(0, now - (CHARLAB.last || now)));
      CHARLAB.last = now;
      ensurePeople();
      try { if (S && !window._KEEP_REDUCE) S.reduce = false; } catch (_) {}
      const who = subjects();
      const cam = cameraFor(who);
      const W = cv.width, H = cv.height;
      gl.viewport(0, 0, W, H);
      gl.clearColor(.17, .16, .155, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      /* v105 claudeB: the creator's studio backdrop, a mid-tone so dark skin and dark cloth both read */
      try { const sp = cbStudioProg(); gl.useProgram(sp.p); enableAttrs(sp.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(sp.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); } catch (_) {}
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      persp(mProj, cam.fovy * Math.PI / 180, W / Math.max(1, H), .04, 60);
      viewM(mView, cam.camEx, cam.camEy, cam.camEz, cam.yaw, cam.pitch);
      mmul(mVP, mProj, mView);
      camEx = cam.camEx; camEy = cam.camEy; camEz = cam.camEz;
      try { P.x = cam.camEx; P.y = cam.camEy - 1.5; P.z = cam.camEz; } catch (_) {}
      try { if(!CHARLAB.alvaroReference)studioFloor(mVP, [cam.camEx, cam.camEy, cam.camEz]); } catch (_) {}
      /* v105 claudeB: three-point light. Key high from camera left (warm), fill from the sky and ambient, rim from behind right. */
      const lab = { key: [.5, .68, -.54], rim: [-.62, .38, .69, CHARLAB.rim == null ? .85 : CHARLAB.rim] };
      { const l = Math.hypot(...lab.key); lab.key = lab.key.map(v => v / l); }
      const L = { vp: mVP, lab, sc: [1, .97, .93], lvl: 1.08, amb: .58, sunF: 1, bl: .06, fogNear: 200, fogFar: 400, fogCol: [.17, .16, .155], a: 1 };
      HU.frame = { sk: { sc: L.sc, lvl: L.lvl }, amb: L.amb, fogNear: L.fogNear, fogFar: L.fogFar, fogCol: L.fogCol };
      const prevRes = HU.res; HU.res = Math.max(1.35, HU.res || 1);
      const nSolo = who.length === 1;
      const sidePair = !nSolo && CHARLAB.view === 'side';
      for (const p of who) {
        const opts = poseFor(p, dt);
        const dx = nSolo || sidePair ? 0 : p.x;
        const dz = sidePair ? p.z + p.x * .7 : p.z;
        drawHumanMesh(p.dn, p.age, 'everyday', null, dx, p.y, dz, p.yaw, p.anim, p.mvf, now, opts, L);
        try { p.B = (p.B && p.B.length === HU.bones.length) ? (p.B.set(HU.bones), p.B) : Float32Array.from(HU.bones); } catch (_) {}
      }
      HU.res = prevRes;
      try { restoreProgE(); } catch (_) {}
      CHARLAB.frames++;
      CHARLAB.ready = true;
      if (CHARLAB.hud) {
        let el = document.getElementById('charlabHud');
        if (!el) {
          el = document.createElement('div'); el.id = 'charlabHud';
          el.style.cssText = 'position:fixed;left:10px;top:10px;z-index:80;color:#efe6d8;font:700 13px/1.4 system-ui;background:rgba(18,14,12,.62);padding:8px 10px;border-radius:8px;pointer-events:none';
          document.body.appendChild(el);
        }
        el.textContent = 'CHARLAB  ' + CHARLAB.state + ' · ' + CHARLAB.view + ' · ' + CHARLAB.subject;
      } else {
        const el = document.getElementById('charlabHud'); if (el) el.style.display = 'none';
      }
    }

    function hideGameUi() {
      try { setHud(false); } catch (_) {}
      document.body.classList.add('charlab96');
      if (!document.getElementById('charlabHide96')) {
        const st = document.createElement('style');
        st.id = 'charlabHide96';
        st.textContent = `body.charlab96 #scr,body.charlab96 #hud,body.charlab96 #touch,body.charlab96 #toast,
          body.charlab96 #clock,body.charlab96 #mood,body.charlab96 #alert,
          body.charlab96 #goals,body.charlab96 #topbtns,body.charlab96 #stats,body.charlab96 #hotbar,
          body.charlab96 #caption,body.charlab96 #cross,body.charlab96 #padHints,body.charlab96 #gate72,
          body.charlab96 #quiet,body.charlab96 #fade,body.charlab96 #look,body.charlab96 .panel,
          body.charlab96 #tut,body.charlab96 #padCheck,body.charlab96 #padHints{display:none!important;visibility:hidden!important}
          body.charlab96{background:#2a2623}`;
        document.head.appendChild(st);
      }
      for (const id of ['scr', 'gate72', 'hud', 'touch', 'toast', 'quiet', 'fade', 'tut', 'padHints', 'padCheck']) {
        const el = document.getElementById(id);
        if (el) { el.style.display = 'none'; el.hidden = true; }
      }
    }

    CHARLAB.set = function (o) {
      o = o || {};
      if (o.state) CHARLAB.state = o.state;
      if (o.view) CHARLAB.view = o.view;
      if (o.subject !== undefined) CHARLAB.subject = o.subject;
      if (o.hud !== undefined) CHARLAB.hud = !!o.hud;
      if (o.line) CHARLAB.line = o.line;
      if (o.spd !== undefined) CHARLAB.spd = +o.spd || 0;  /* v104: walk speed for the walk state (default 1.3 m/s, D2) */
      if (o.k !== undefined) CHARLAB.k = o.k;  /* v104: pin combat pose progress (null = loop) */
      CHARLAB.t0 = performance.now() / 1000;
      CHARLAB.phase = CHARLAB.state === 'stop' ? 'walk' : 'idle';
      ensurePeople();
      for (const p of CHARLAB.people) {
        p.z = 0; p.e.z = 0;
        p.e.v.mood = (MOOD[CHARLAB.state] && MOOD[CHARLAB.state].mood) || 58;
      }
      if (CHARLAB.state === 'talk') {
        const line = CHARLAB.line;
        for (const p of subjects()) {
          try { npcSay(p.e, line, 8000); } catch (_) {}
          try { if (typeof speakNow835 === 'function') speakNow835(p.e, line); } catch (_) {}
        }
      }
      return CHARLAB.get();
    };
    CHARLAB.capture=function(){renderCharlab();gl.finish();return cv.toDataURL('image/png');};
    CHARLAB.get = function () {
      return { on: true, ready: CHARLAB.ready, frames: CHARLAB.frames, state: CHARLAB.state, view: CHARLAB.view, subject: CHARLAB.subject, err: CHARLAB.err };
    };
    CHARLAB.states = Object.keys(MOOD).concat(['walk', 'run', 'stop', 'talk', 'listen', 'point', 'turn', 'quirk', 'guard', 'jab', 'strike', 'heavy', 'feint', 'exhausted'], Object.keys(POSE105),
      ['guard-0', 'guard-1', 'guard-2', 'guard-3', 'kofall-back', 'getup-front', 'hold-stool', 'hold-jar', 'hold-log', 'hold-barrel', 'swing-stool', 'swing-log'], ['orig.stance', 'orig.staffStrike', 'orig.staffSweep', 'orig.staffParry', 'orig.staffHeavy', 'orig.clinch', 'orig.throw', 'orig.breakFree', 'orig.stonePick', 'orig.stone', 'orig.wait', 'orig.yield', 'orig.block', 'thrown']); /* v106 claudeB (ORIG_POSES106 is defined later in the file) */
    CHARLAB.views = ['head', 'talk', 'upper', 'full', 'side', 'hands', 'hand', 'handL', 'handP', 'handT', 'handB', 'feet', 'play'];
    CHARLAB.subjects = ['all', 'pair', 'cast', 'dress', 'everyone', 0, 1, 2, 3, 4, 5, 6, 7];

    { const old = demo94Start; demo94Start = function () { if (CHARLAB_ON) return; return old.apply(this, arguments); }; }
    { const old = titleScreen; titleScreen = function () { const r = old.apply(this, arguments); if (CHARLAB_ON) { try { hideGameUi(); } catch (_) {} } return r; }; }
    if (typeof finishStart === 'function') { const old = finishStart; finishStart = function () { if (CHARLAB_ON) return; return old.apply(this, arguments); }; }
    if (typeof gate72Tick === 'function') { const old = gate72Tick; gate72Tick = function () { if (CHARLAB_ON) return; return old.apply(this, arguments); }; }

    function loop() {
      CHARLAB.raf = requestAnimationFrame(loop);
      try { renderCharlab(); } catch (err) {
        CHARLAB.err = String(err && err.message || err);
        console.warn('charlab', err);
      }
    }

    function start() {
      hideGameUi();
      try { if (S && !window._KEEP_REDUCE) S.reduce = false; } catch (_) {}
      ensurePeople();
      CHARLAB.last = performance.now() / 1000;
      CHARLAB.t0 = CHARLAB.last;
      if (!CHARLAB.raf) loop();
    }

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
    setTimeout(start, 200);
  })();
}

try { window.CHARLAB = CHARLAB; } catch (_) {}
