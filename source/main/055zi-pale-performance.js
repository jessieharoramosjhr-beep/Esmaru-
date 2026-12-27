/* The Pale, performed by Jessie: IMG_2510/2511/2512, December 12.
   Offline markerless tracking; runtime only interpolates small, baked joint/face tracks.
   The AI still owns travel, facing, attack timing, hits, carrying, reactions and death.
   No camera or tracker runs in the game. See docs/PALE-PERFORMANCE.md. */
const PALE_CAPTURE = (() => {
  const data = PALE_CAPTURE_DATA, keys = data.keys, states = new WeakMap();
  const reactions=new WeakMap();
  const labClip = new URLSearchParams(location.search).get('pale');
  const lab = typeof CHARLAB !== 'undefined' && CHARLAB.on && data.clips[labClip]
    ? { clip: labClip, t0: performance.now() / 1000, time: null } : null;
  const api = { on: true, lab, err: null, applied: 0, clips: Object.keys(data.clips) };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  /* 27 Dec 2026: the takes are tracked fifteen times a second and were joined by straight lines, so every joint changed speed fifteen times a second, with the
     tracker's own shake on top. Each clip is cleaned once, on first use, with a five-point quadratic (Savitzky-Golay): it takes out the shake and keeps the height
     and the moment of a strike. Between two poses the path is a curve that keeps its speed and never swings past either of them. Length and timing are unchanged. */
  const NK = keys.length, baked = new WeakMap(), SEAM = .45;
  function bake(c) {
    const F = c.frames, n = F.length, X = new Float32Array(n * NK), lo = new Float32Array(NK).fill(1e9), hi = new Float32Array(NK).fill(-1e9);
    for (let k = 0; k < NK; k++) for (let f = 0; f < n; f++) { const v = F[f][k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    for (let k = 0; k < NK; k++) for (let f = 0; f < n; f++) { let v = F[f][k];
      if (/^eyeClose/.test(keys[k])) ; /* a blink is one or two poses long */ else if (f > 1 && f < n - 2) v = (17 * v + 12 * (F[f - 1][k] + F[f + 1][k]) - 3 * (F[f - 2][k] + F[f + 2][k])) / 35; else if (f > 0 && f < n - 1) v = .5 * v + .25 * (F[f - 1][k] + F[f + 1][k]);
      X[f * NK + k] = clamp(v, lo[k], hi[k]); }
    const b = { X, n, lo, hi }; baked.set(c, b); return b;
  }
  /* the slope at a pose: the mean of both sides, none at a turning point, never steep enough to overshoot */
  const slope = (a, b) => a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b));
  function curve(b, p, k) {
    const X = b.X, n = b.n, i = clamp(Math.floor(p), 0, n - 1), j = Math.min(n - 1, i + 1), u = p - i, a = X[i * NK + k], z = X[j * NK + k], d = z - a; if (i === j || u <= 0) return a;
    const m0 = i > 0 ? slope(a - X[(i - 1) * NK + k], d) : d, m1 = j < n - 1 ? slope(d, X[(j + 1) * NK + k] - z) : d, v = 1 - u;
    return a * v * v * (1 + 2 * u) + z * u * u * (3 - 2 * u) + m0 * u * v * v - m1 * u * u * v;
  }
  function at(name, time, loop, out) {
    const c = data.clips[name]; if (!c) return null; const b = baked.get(c) || bake(c); out = out || new Array(NK);
    const duration = c.duration, t = loop ? ((time % duration) + duration) % duration : clamp(time, 0, duration), p = Math.min(t * c.fps, b.n - 1), left = duration - t;
    let w = loop && left < SEAM ? 1 - left / SEAM : 0; w = w * w * (3 - 2 * w);
    /* the end of a loop leans into the beginning already moving the way the beginning moves (its first moments turned about the first pose): no jolt at the seam */
    for (let k = 0; k < NK; k++) { let v = curve(b, p, k); if (w > 0) v += (clamp(2 * b.X[k] - curve(b, left * c.fps, k), b.lo[k], b.hi[k]) - v) * w; out[k] = v; }
    return out;
  }
  function unpack(frame) { const q = {}; keys.forEach((key, i) => { q[key] = frame[i]; }); return q; }
  function choose(pale, uid, now) {
    const a = pale && pale.act; if (!a) return null;
    if (['reaction', 'carry', 'snatch'].includes(a.phase) || pale.crying69) return null;
    if (a.phase === 'watch16') return {name:'watch',t:a.t,loop:true,body:true};
    if (a.phase === 'feeding') return {name:a.clip || 'feastFront',t:a.t || 0,loop:true,body:true};
    if (a.phase === 'wave') return { name: 'beckon', t: a.t || 0, loop: false, body: true };
    if (a.phase === 'backstep') return { name: 'backstep', t: a.t || 0, loop: true, body: true };
    if (['wind', 'strike', 'recover'].includes(a.phase)) {
      const name = a.attack === 'rakeRight' ? 'rakeRight' : 'rakeLeft', c = data.clips[name];
      const k = clamp(a.k || 0, 0, 1);
      // The recorded strike crosses contact at the game's existing .12 s hit, not at a new damage time.
      const t = a.phase === 'wind' ? .75 * k : a.phase === 'strike' ? .75 + .5 * k : 1.25 + (c.duration - 1.25) * k;
      return { name, t, loop: false, body: a.attack === 'rakeLeft' || a.attack === 'rakeRight' };
    }
    if (a.phase === 'evade' || a.phase === 'retreat') return null;
    if (a.phase === 'stalk' || a.phase === 'rush') return { name: 'stalk', t: now + uid * .37, loop: true, body: true };
    const slot = Math.floor((now + uid * 3) / 18) % 3, t = (now + uid * .37) % 18;
    if (!S.reduce && slot === 2 && t < data.clips.surge.duration) return { name: 'surge', t, loop: false, body: true };
    return { name: slot === 1 ? 'grin' : 'watch', t: now + uid * .37, loop: true, body: true };
  }
  function prepare(dn, o, now, forced) {
    if (!api.on || !dn || !o || o.viewmodel63 || o.armsOnly63 || o.corpse63 || o.face?.dead || o.face?.lid >= 1) return null;
    // A directed reaction owns the body until ragdoll takeover. Keep the
    // latest recorded posture for the short handoff, never an idle loop.
    const X=!forced && o.pale && CB.ex;
    if(X?.ol119 && X.e && X.e===o.walkActor11410){
      const prior=states.get(dn);
      if(prior && prior.body && now-prior.time<.3 && X.t<.2)reactions.set(X,unpack(prior.last));
      o.paleReaction11410=X;o.paleEntry11410=reactions.get(X);
      states.delete(dn);return null;
    }
    const select = forced ? { name: lab.clip, t: lab.time == null ? now - lab.t0 : lab.time, loop: data.clips[lab.clip].loop, body: true }
      : choose(o.pale, Number(dn.uid) || 0, now);
    if (!select) { states.delete(dn); return null; }
    let raw = at(select.name, select.t, select.loop), state = states.get(dn);
    if (!state) { state = { name: select.name, since: now, entered: now, last: raw }; states.set(dn, state); }
    if (state.name !== select.name) { state.from = state.last; state.since = now; state.name = select.name; }
    if (state.from && now - state.since < .24 && !forced) {
      const t=clamp((now-state.since)/.24,0,1);
      raw=mix(state.from,raw,t*t*(3-2*t));
    }
    else state.from = null;
    state.last = raw;state.body=select.body;state.time=now;
    const weight = forced ? 1 : clamp((now - state.entered) / .24, 0, 1);
    const q = unpack(raw);
    // The filmed anatomy stays natural; exaggerate timing and small asymmetries for the performance.
    if (!S.reduce) { q.headRoll = clamp(q.headRoll*1.25,-.65,.65); q.roll *= 1.1; }
    q.grin = clamp(q.grin*1.12,0,1);
    o.paleCapture = { q, body: select.body, clip: select.name, forced, weight };
    const face = Object.assign({}, o.face);
    // Keys are named so future face channels cannot accidentally be read as fingers.
    for (const key of ['brow','browIn','smile','jaw','grin','squint','press','browUpL','browUpR','browDnL','browDnR',
      'eyeCloseL','eyeCloseR','squintL','squintR','cheekUp','part','lipUp','snarlL','snarlR','flare','wide']) face[key] = (face[key] || 0) * (1-weight) + q[key] * weight;
    if (face.grin > .3) face.jaw = Math.min(face.jaw, Math.max(.2, .62 - face.grin * .35));
    o.face = face;
    if (o.pale?.act?.performed) { face.lx=0; face.ly=0; }
    o.paleCaptureWeight = weight;
    o.paleCaptureHands = [Array.from({ length: 20 }, (_, i) => q['left' + i]), Array.from({ length: 20 }, (_, i) => q['right' + i])];
    if (typeof PALE_FACE_CAPTURE !== 'undefined') PALE_FACE_CAPTURE.apply(dn,o,now,forced);
    return o.paleCapture;
  }
  const labDNA = new WeakMap();
  const draw = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    if (!api.on || !opts || (!opts.pale && !lab)) return draw.apply(this, arguments);
    try {
      const forced = !!(lab && CHARLAB.people.some(p => p.dn === dn || (dn.uid != null && p.dn.uid === dn.uid)));
      if (forced && lab.clip !== 'prepareBody') {
        let pale = labDNA.get(dn);
        if (!pale) { pale = Object.assign({}, dn, { cann: 1, skinRGB: [.77,.755,.71], eye: EYE_COLS.length - 1, beard: 'none', blush: 0, _v: (Number(dn._v) || 0) + 91000 }); labDNA.set(dn, pale); }
        dn = pale;
      }
      const o = Object.assign({}, opts);
      if (prepare(dn, o, performance.now() / 1000, forced)) api.applied++;
      return draw.call(this, dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L);
    } catch (e) { api.err = String(e && e.stack || e); return draw.apply(this, arguments); }
  };
  HH.on('poseBones:pose', (A, D, dn, o) => {
    const C = o && o.paleCapture; if (!C || !C.body || o.ol119) return;
    const q = C.q, red = S.reduce ? .45 : 1, w = C.weight;
    // Replace old glitch angles, including their shoulder twists, rather than adding a second skeleton pose.
    const blend = (a,b) => a+(b-a)*w;
    for (const key of ['la','ra','lf','rf','lz','rz']) A[key] = blend(A[key],q[key]);
    A.T1[0] = blend(A.T1[0],q.lean * red); A.T1[1] = blend(A.T1[1],q.turn * red); A.T1[2] = blend(A.T1[2],q.roll * red);
    A.H1[0] = blend(A.H1[0],q.headPitch * red); A.H1[2] = blend(A.H1[2],q.headRoll * red);
    A.H1[1] = blend(A.H1[1],q.headYaw * red + (C.forced ? 0 : clamp(o.pale?.look || 0, -.8, .8) * .65));
    A.P0[3] = blend(A.P0[3],q.hipRoll * red);
    o._ly = blend(o._ly || 0,q.ly); o._ry = blend(o._ry || 0,q.ry);
    o.paleCaptureWrists = [blend(.12,q.wristL),blend(.12,q.wristR)];
    // Keep the live gait and terrain planting while moving. Still poses use measured knee softening.
    if ((A.m || 0) >= .12 && C.clip === 'stalk') {
      A.legs = null; // Discard the old Pale 'slide' and backwards-knee quirks; let the live gait write these legs.
      // A previous explicit pose can leave both knees undefined.
      // Restore Jessie's walk keys instead of the rig's sine fallback.
      if(!Number.isFinite(A.kl)||!Number.isFinite(A.kr)){
        const knees=gait99Knees(A.ph||0,A.m,A.st,gait99RunAmt(o.spd,A.m),o);
        A.kl=knees.kl; A.kr=knees.kr;
      }
      A.P0[0] = D.legLen;
    }
    if ((A.m || 0) < .12 || C.clip === 'backstep' || C.forced && C.clip !== 'stalk') {
      const oldLegs = A.legs || [A.sw || 0,A.kl || 0,-(A.sw || 0),A.kr || 0];
      A.legs = mix(oldLegs,[q.thighL,q.shinL,q.thighR,q.shinR],w);
      const h = (a,b) => .49 * Math.cos(a) + .51 * Math.cos(a+b);
      A.P0[0] = blend(A.P0[0],D.legLen * Math.max(.55, Math.max(h(q.thighL,q.shinL),h(q.thighR,q.shinR))));
      o.splay = blend(o.splay || 0,q.splay);
      if (C.clip === 'backstep') {
        const reachL=h(q.thighL,q.shinL),reachR=h(q.thighR,q.shinR),longer=Math.max(reachL,reachR);
        o.paleCapturePlant=[clamp(1-(longer-reachL)/.04,0,1),clamp(1-(longer-reachR)/.04,0,1)];
      }
    }
  }, { id: 'poseBones:pose@pale-capture', owner: 'codex', order: 1210 });
  api.sample = (name, time, loop = false) => { const a = at(name, time, loop); return a && unpack(a); };
  api.prepare = prepare;
  if (lab) {
    CHARLAB.subject = '0';
    CHARLAB.lowPose=!!data.clips[lab.clip].feedingTake;
    lab.reference=false;
    if (data.clips[lab.clip].faceTake) CHARLAB.view='head';
    const boot = () => {
      if (!document.body) return;
      const panel = document.createElement('div'); panel.id = 'pale-performance-controls';
      panel.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:99999;background:#211d19ed;color:#f6eee1;padding:12px;border:1px solid #b39b7a;border-radius:8px;font:14px system-ui;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:90vw';
      const label = document.createElement('strong'); label.textContent = 'The Pale · Jessie’s performance'; panel.append(label);
      const build = document.querySelector('script[src*="hollow-hearth.js"]')?.src.match(/hh_build=esmaru-([\d.]+)-/);
      if (build) { const version=document.createElement('small');version.textContent='v'+build[1];label.append(' ',version); }
      const select = document.createElement('select'); select.setAttribute('aria-label','Performance');
      select.style.cssText = 'background:#3b332a;color:#fff;border:1px solid #b39b7a;padding:5px';
      const names = { watch:'Watch and tilt', stalk:'Approach', backstep:'Walk backwards', grin:'Growing grin', rakeLeft:'Left rake', rakeRight:'Right rake', surge:'Bow and surge', beckon:'Wave', faceCloseup:'Face · complete take',faceRecognition:'Face · recognition',faceSmile:'Face · smile',faceFade:'Face · smile fades',feastFront:'Feeding · reach and eat',feastTear:'Feeding · brace and pull',prepareBody:'Preparation · tool study' };
      for (const key of api.clips) { const op = document.createElement('option'); op.value = key; op.textContent = names[key]; select.append(op); }
      select.value = lab.clip;
      const play = document.createElement('button'); play.textContent = 'Pause';
      play.style.cssText = 'background:#e6d6bd;color:#211d19;border:0;padding:6px 12px;border-radius:3px';
      const view = document.createElement('select'); view.setAttribute('aria-label','Camera view'); view.style.cssText = select.style.cssText;
      for (const [value,text] of [['full','Full body'],['head','Face'],['hands','Hands'],['side','Side']]) {
        const option = document.createElement('option'); option.value = value; option.textContent = text; view.append(option);
      }
      view.onchange = () => { CHARLAB.view = view.value; };
      view.value=CHARLAB.view;
      const slider = document.createElement('input'); slider.type = 'range'; slider.min = 0; slider.step = .01; slider.setAttribute('aria-label','Performance time');
      function reset() { slider.max = data.clips[lab.clip].duration; slider.value = 0; lab.t0 = performance.now()/1000; lab.time = null; play.textContent = 'Pause'; }
      select.onchange = () => { lab.clip = select.value; CHARLAB.lowPose=!!data.clips[lab.clip].feedingTake;if(data.clips[lab.clip].faceTake){CHARLAB.view='head';view.value='head';} reset(); };
      slider.oninput = () => { lab.time = Number(slider.value); play.textContent = 'Play'; };
      play.onclick = () => { if (lab.time == null) { lab.time = Number(slider.value); play.textContent = 'Play'; } else { lab.t0 = performance.now()/1000-lab.time; lab.time = null; play.textContent = 'Pause'; } };
      const reference=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.setAttribute('aria-label','Reference timing');
      check.onchange=()=>{lab.reference=check.checked;};reference.append(check,document.createTextNode('Reference timing'));
      panel.append(select,view,play,slider,reference); document.body.append(panel); reset();
      setInterval(() => { select.value = lab.clip; view.value=CHARLAB.view;CHARLAB.lowPose=!!data.clips[lab.clip].feedingTake;if (lab.time == null) { const c = data.clips[lab.clip], t = performance.now()/1000-lab.t0; slider.value = c.loop ? t % c.duration : Math.min(t,c.duration); } },100);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
  }
  if (typeof window !== 'undefined' && (window.__HH_TEST || lab)) window.__paleCapture = api;
  return api;
})();
