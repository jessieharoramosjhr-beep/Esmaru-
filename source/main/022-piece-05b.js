/* ===================== [PIECE 05b] END ===================== */
/* ===================== [VISUALS v89] BEGIN · LIFE IN THE SMALL THINGS =====================
   Visuals agent (Claude), 7 November 2026. Additive wraps only; needs [VISUALS v84] and [VISUALS v86].
   1. Plants part around feet: grass, ferns and shrubs bend away from you and from the three nearest walkers.
   2. Footfall dust: people and animals kick up small puffs when they walk, bigger when they run.
   3. Ink hatching: the drawn look lays hand-hatched strokes into shadows (one direction in shade, cross-hatch in deep dark).
   4. Fire, levelled up: a breathing bed of coals under every fire and curling smoke above the flames.
   5. Moths: at night, small moths circle every lamp, torch and lit door within reach.
   6. Sun motes: dust that drifts and catches the light when you look toward a low sun.
   All of it respects Settings > Drawn motion (1, 2, 5, 6), Living fire (4), Drawn look (3) and Reduce motion. */
const VX89 = { pu: new Float32Array(8), lie: new Float32Array(4), puLoc: null, puProg: null, dust: [], dustT: new WeakMap(), lamps: [], lampT: 0, motes: [], smoke: [] };
const live89 = () => S.motion84 !== false; /* Reduce motion (on by default) means fewer particles and no camera shake, not a still world */
const few89 = () => S.reduce ? .55 : 1;
/* ---- 1. plants part around feet (patches the instanced shader before v84's gust patch sees it) ---- */
{ const old = mkProg; mkProg = function (vs, fs) {
  if (typeof vs === 'string' && vs.indexOf('float sw=(sin(uTime*1.15') >= 0 && vs.indexOf('uniform float uTime,uSway;') >= 0) {
    vs = vs.replace('uniform float uTime,uSway;', 'uniform float uTime,uSway;uniform vec2 uPu[4];');
    vs = vs.replace('float sw=(sin(uTime*1.15', 'if(uSway>0.&&iB.y<1.9){float ph=(aPos.y+1.)*.5;for(int k=0;k<4;k++){vec2 dp=wp.xz-uPu[k];float dd=length(dp);float r=.8+iB.x*.35;if(dd<r){float f=(r-dd)/r;wp.xz+=dp/(dd+.04)*f*.42*ph*iB.y;wp.y-=f*f*.22*ph*iB.y;}}}float sw=(sin(uTime*1.15');
  }
  return old.call(this, vs, fs); }; }
function pushers89() {
  const a = VX89.pu; for (let i = 0; i < 8; i++) a[i] = 1e5; const L = VX89.lie; L[0] = L[1] = L[2] = L[3] = 0; if (!live89() || IN.on || CAS.on) return a;
  let n = 0; if (!bmOn) { a[0] = P.x; a[1] = P.z; n = 1; }
  const near = []; const add = e => { if (!e || e.dead || e.hidden) return; const d = (e.x - camEx) ** 2 + (e.z - camEz) ** 2; if (d < 400) near.push([d, e]); };
  try { for (const e of villagers()) add(e); for (const e of ents) if (e.type !== 'villager') add(e); } catch (_) {}
  near.sort((p, q) => p[0] - q[0]); for (const [, e] of near) { if (n >= 4) break; a[n * 2] = e.x; a[n * 2 + 1] = e.z; L[n] = (e.carcass72 || e.down72) && e.hold111 !== 1 ? 1 : 0; n++; }   /* 30 Dec: a body presses the grass flat (055zzzzz5) */ return a;
}
function setPushers89() {
  const pr = IB.prog; if (!pr || !pr.p) return; if (VX89.puProg !== pr.p) { VX89.puProg = pr.p; VX89.puLoc = gl.getUniformLocation(pr.p, 'uPu[0]') || gl.getUniformLocation(pr.p, 'uPu'); }
  if (!VX89.puLoc) return; gl.useProgram(pr.p); gl.uniform2fv(VX89.puLoc, pushers89());
}
/* ---- 3. ink hatching in shadows (patches the v84 drawn-look shader) ---- */
/* v1.12.14 claudeA: none nearer than about a metre, which is the first-person hands: the hatching keys on how dark a pixel is,
   so it drew shadow strokes over deep skin in full sun */
{ const old = mkProg; mkProg = function (vs, fs) {
  if (typeof fs === 'string' && fs.indexOf('uniform sampler2D uF,uC,uD;') >= 0 && fs.indexOf('if(uInk>0.){float g=vn(u/uPx*.42)') >= 0) {
    fs = fs.replace('if(uInk>0.){float g=vn(u/uPx*.42)', 'if(uInk>0.&&z0<.99999){vec2 fc=gl_FragCoord.xy+vec2(uBoil*1.7,uBoil*.9);float L0=lum(c);float fd=(1.-smoothstep(18.,60.,d))*smoothstep(.85,1.05,d);float wob=vn(fc*.05+uBoil)*1.6;'
      + 'float br=step(.32,vn(fc*vec2(.035,.11)));float h1=(1.-smoothstep(.07,.17,abs(fract((fc.x+fc.y+wob)/9.)-.5)))*br;float h2=(1.-smoothstep(.07,.17,abs(fract((fc.x-fc.y+wob)/10.5)-.5)))*step(.3,vn(fc*vec2(.1,.03)+7.));'
      + 'float k1=smoothstep(.2,.09,L0)*fd,k2=smoothstep(.1,.035,L0)*fd;c*=1.-uInk*(.2*h1*k1+.15*h2*k2);}'
      + 'if(uInk>0.){float g=vn(u/uPx*.42)');
  }
  return old.call(this, vs, fs); }; }
/* ---- 2. footfall dust ---- */
function dust89(dt) {
  if (!live89() || IN.on || CAS.on) { VX89.dust.length = 0; return; }
  const now = performance.now() / 1000, list = [];
  try { for (const e of villagers()) list.push(e); for (const e of ents) if (e.type !== 'villager') list.push(e); } catch (_) {}
  for (const e of list) {
    if (e.dead || e.hidden || (e.x - camEx) ** 2 + (e.z - camEz) ** 2 > 26 * 26) continue;
    const st = VX89.dustT.get(e) || { x: e.x, z: e.z, t: now, n: 0 }; const sp = Math.hypot(e.x - st.x, e.z - st.z) / Math.max(.016, now - st.t);
    st.x = e.x; st.z = e.z; st.t = now; st.n -= dt;
    if (sp > .8 && sp < 14 && st.n <= 0 && VX89.dust.length < 140 * few89()) { const big = sp > 3.2; st.n = (big ? .16 : .32) / few89();
      const gy = groundY(Math.floor(e.x), Math.floor(e.z)) + 1, sy = surfY(e.x, e.z), y = sy !== null ? sy : gy; if (Math.abs(y - (e.y || y)) > 1.2) { VX89.dustT.set(e, st); continue; }
      VX89.dust.push({ x: e.x + (Math.random() - .5) * .3, y: y + .04, z: e.z + (Math.random() - .5) * .3, a: 0, foot: 1, life: big ? 1.2 : .85, s: big ? .26 : .16, vx: (Math.random() - .5) * .4, vz: (Math.random() - .5) * .4 }); }
    VX89.dustT.set(e, st);
  }
  const wind = windNow(), sk = skyState(), br = .55 + .4 * (sk.lvl || 1);
  HH.dust16?.begin();   /* drawn as soft clouds by 055zzzzzzl */
  for (let i = VX89.dust.length - 1; i >= 0; i--) { const d = VX89.dust[i]; d.a += dt; if (d.a > d.life) { VX89.dust.splice(i, 1); continue; }
    const k = d.a / d.life; d.x += (d.vx + wind * .5) * dt; d.z += d.vz * dt; d.y += .18 * dt; const s = d.s * (.6 + k * 1.6);
    HH.dust16?.add(d, k, s, br); }
}
/* ---- 4. coals and smoke on every fire ---- */
function fire89(dt) {} /* v119 claudeA: coals and smoke are part of [FIRE v119] */
/* ---- 5. moths at night lights ---- */
function moths89(dt) {
  if (!live89() || IN.on || CAS.on || skyDay() > .3) return; const now = performance.now() / 1000;
  VX89.lampT -= dt; if (VX89.lampT <= 0) { VX89.lampT = 1; const L = [];
    for (const p of props) { const t = p.t; if (!t || !(t.emit > 0) || !t.parts) continue; const d2 = (p.cx - camEx) ** 2 + (p.cz - camEz) ** 2; if (d2 > 24 * 24) continue;
      let q = null; for (const s of t.parts) if (s[7] && (!q || s[1] + s[4] / 2 > q[1] + q[4] / 2)) q = s; if (q) L.push({ x: p.cx + q[0], y: p.y + q[1] + q[4] * .5 + .15, z: p.cz + q[2], d2 }); }
    L.sort((a, b) => a.d2 - b.d2); VX89.lamps = L.slice(0, 8); }
  for (const L of VX89.lamps) for (let i = 0; i < 3; i++) {
    const ph = i * 2.1 + L.x * .7, sp = 1.6 + i * .5, r = .32 + .2 * Math.sin(now * .7 + ph), a = now * sp + ph;
    const x = L.x + Math.cos(a) * r + Math.sin(now * 7 + ph) * .04, y = L.y + Math.sin(now * 1.9 + ph) * .18, z = L.z + Math.sin(a) * r, flap = .35 + .65 * Math.abs(Math.sin(now * 38 + ph));
    ibAdd('ell81', x, y, z, -a, .016 * flap, .0022, .0085, .60, .52, .40, 1, .10, 0, 0); ibAdd('ell81', x, y - .0015, z, -a, .0035, .0035, .0085, .26, .21, .16, 1, 0, 0, 0); }   /* three centimetres across the wings, lit by the flame. They were nine and glowed white (claudeA, 26 Dec) */
}
/* ---- 6. sun motes ---- */
function motes89(dt) {
  if (!live89() || IN.on || CAS.on || bmOn || S.shafts84 === false || HH.rooms16?.inside) { VX89.motes.length = 0; return; }
  const sk = skyState(), a = phaseOf(tod) * 6.28318, sd = [Math.cos(a), Math.sin(a), .3], f = [-mVr[2], -mVr[6], -mVr[10]];
  const face = Math.max(0, (sd[0] * f[0] + sd[1] * f[1] + sd[2] * f[2]) / Math.hypot(sd[0], sd[1], sd[2])), want = sd[1] > 0 ? smooth(.35, .85, face) * (.35 + .65 * sk.warm) * (1 - WX.r) : 0;
  if (want < .03) { VX89.motes.length = 0; return; }
  while (VX89.motes.length < 46 * few89()) VX89.motes.push({ x: camEx + (Math.random() - .5) * 9, y: camEy + (Math.random() - .5) * 3.5, z: camEz + (Math.random() - .5) * 9, ph: Math.random() * 6.28 });
  const now = performance.now() / 1000, wind = windNow();
  for (const m of VX89.motes) { m.x += (wind * .15 + Math.sin(now * .4 + m.ph) * .08) * dt; m.y += Math.sin(now * .55 + m.ph * 2) * .05 * dt; m.z += Math.cos(now * .35 + m.ph) * .08 * dt;
    const dx = m.x - camEx, dy = m.y - camEy, dz = m.z - camEz; if (Math.abs(dx) > 5 || Math.abs(dz) > 5 || Math.abs(dy) > 2.2) { m.x = camEx + f[0] * 3 + (Math.random() - .5) * 8; m.y = camEy + (Math.random() - .5) * 3; m.z = camEz + f[2] * 3 + (Math.random() - .5) * 8; }
    const tw = .5 + .5 * Math.sin(now * 2.3 + m.ph * 5); ibAdd('ell81', m.x, m.y, m.z, m.ph, .0045, .0035, .005, 1, .93, .78, want * .75 * tw, 1, 0, 0); }
}
{  HH.on("drawAmbient:before",function(){ const now = performance.now() / 1000, dt = Math.min(.1, now - (VX89.lt || now)); VX89.lt = now;
  for (const f of [dust89, fire89, moths89, motes89]) { try { f(dt); } catch (e) { logErr?.(e && e.message, 'vx89'); } }
  },{id:"drawAmbient@v101:30477",owner:"lead",order:-30477,stage:"drawAmbient#8",direct:null}); }
{  render=HH.host("render",render,"render#56");
HH.on("render:before",function(){ try { setPushers89(); } catch (_) {} },{id:"render@v101:30480",owner:"lead",order:-30480,stage:"render#56",direct:null}); }
{ const st = document.createElement('style'); st.id = 'ui89'; st.textContent = `body.reduce #screen .panel>*{animation:ui89fade .3s ease-out both}@keyframes ui89fade{from{opacity:0}to{opacity:1}}body.reduce #toast>*{animation:ui89fade .35s ease-out both}`; document.head.appendChild(st); }
window.VX84.v89 = () => ({ dust: VX89.dust.length, smoke: VX89.smoke.length, lamps: VX89.lamps.length, motes: VX89.motes.length, pushers: !!VX89.puLoc });
/* ===================== [VISUALS v89] END ===================== */

/* ===================== [VISUALS v90] BEGIN · BIRDS THAT FLUSH AND THE ISLAND'S OWN PLANTS =====================
   Visuals agent (Claude), 7 November 2026. Additive; needs [VISUALS v84] and [VISUALS v89].
   1. Birds flush: walk or run close to a tree and a few small birds burst from the crown, flap hard, climb and
      scatter away. When a Pale One (husk, burster or wanderer) comes within 14 m of a tree near you, the whole
      crown empties at once: a warning you can see before you hear it. Fires 'hh:birds' {count, pale} for sound.
   2. Island flora from the art brief, scattered once per world on open natural ground 16 to 75 m from the vale:
      cardón (candelabra spurge, dry ground), tabaiba (round grey-green spurge shrub) and rush clumps (lower,
      wetter ground near the sea or ravine bottoms). Since v119 these are planned and drawn by [FLORA v119]. */
const VX90 = { birds: [], flushT: 0, treeCool: new Map(), flora: null, floraKey: '', lastPale: 0 };
const PALE90 = new Set(['husk', 'burster', 'wanderer']);
/* ---------- 1. birds ---------- */
function flushTree90(t, n, pale) {
  const top = t.y + (t.h || 6) * .85; for (let i = 0; i < n && VX90.birds.length < 60; i++) {
    const a = Math.random() * 6.283, sp = (pale ? 6 : 4.5) + Math.random() * 2.5;
    VX90.birds.push({ x: t.x + (Math.random() - .5) * 2, y: top + (Math.random() - .5), z: t.z + (Math.random() - .5) * 2, vx: Math.cos(a) * sp, vy: 2.5 + Math.random() * 2, vz: Math.sin(a) * sp, a: 0, life: 4 + Math.random() * 2, ph: Math.random() * 6.28, s: 1.3 + Math.random() * .5, dark: pale || Math.random() < .5 }); }
  emit84('hh:birds', { count: n, pale: !!pale, x: t.x, z: t.z });
}
function birds90(dt) {
  if (S.motion84 === false || IN.on || CAS.on) { VX90.birds.length = 0; return; }
  const now = performance.now() / 1000; VX90.flushT -= dt;
  if (VX90.flushT <= 0 && typeof treeCanopies !== 'undefined') { VX90.flushT = .35;
    const sp = Math.hypot(P.vx || 0, P.vz || 0), pale = []; try { for (const e of ents) if (PALE90.has(e.type) && !e.dead && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 60 * 60) pale.push(e); } catch (_) {}
    for (const t of treeCanopies) { if (t.sacred81 || t.felled) continue; const d2 = (t.x - P.x) ** 2 + (t.z - P.z) ** 2; if (d2 > 50 * 50) continue;
      const cool = VX90.treeCool.get(t) || 0; if (now < cool) continue;
      let pl = false; for (const e of pale) if ((e.x - t.x) ** 2 + (e.z - t.z) ** 2 < 14 * 14) { pl = true; break; }
      if (pl) { flushTree90(t, 6 + Math.floor(Math.random() * 4), true); VX90.treeCool.set(t, now + 90); continue; }
      if (!bmOn && d2 < (sp > 3 ? 7.5 : 4.5) ** 2 && sp > .6 && Math.random() < (sp > 3 ? .5 : .18)) { flushTree90(t, 2 + Math.floor(Math.random() * 3), false); VX90.treeCool.set(t, now + 45 + Math.random() * 60); } } }
  const sk = skyState(), lv = .35 + .55 * (sk.lvl || 1), wind = windNow();
  for (let i = VX90.birds.length - 1; i >= 0; i--) { const b = VX90.birds[i]; b.a += dt; if (b.a > b.life) { VX90.birds.splice(i, 1); continue; }
    const k = b.a / b.life; b.vy += (k < .35 ? 1.2 : -.6) * dt; b.vx += (wind * .6 + Math.sin(now * 2 + b.ph) * 1.2) * dt; b.vz += Math.cos(now * 1.7 + b.ph) * 1.2 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const yaw = Math.atan2(b.vx, b.vz), fl = Math.sin(now * (k < .3 ? 30 : 18) + b.ph), s = b.s * (1 - Math.max(0, k - .85) * 6);
    if (s <= 0) continue; const c = b.dark ? .12 * lv : .34 * lv, cy = Math.cos(yaw), sy = Math.sin(yaw);
    ibAdd('ell81', b.x, b.y, b.z, yaw, .05 * s, .045 * s, .11 * s, c, c * .95, c * .9, 1, 0, .5, 0);
    for (const sd of [-1, 1]) { const wx = sd * .11 * s, wy = fl * .06 * s; ibAdd('ell81', b.x + wx * cy, b.y + wy, b.z - wx * sy, yaw + sd * fl * .5, .1 * s, .012 * s, .045 * s, c, c * .95, c * .9, 1, 0, .5, 0); } }
}
/* ---------- 2. island flora ---------- */
function rng90(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function floraPlan90() { return floraPlan119(); } /* v119 claudeA: the island's small plants are planned and drawn in [FLORA v119] */
function drawFlora90() {} /* v119: the plants queue inside the tree pass (scatterDraw82), see [FLORA v119] */
{  HH.on("drawAmbient:before",function(){ const now = performance.now() / 1000, dt = Math.min(.1, now - (VX90.lt || now)); VX90.lt = now;
  try { drawFlora90(); } catch (e) { logErr?.(e && e.message, 'flora90'); } try { birds90(dt); } catch (e) { logErr?.(e && e.message, 'birds90'); }
  },{id:"drawAmbient@v101:30553",owner:"lead",order:-30553,stage:"drawAmbient#8",direct:null}); }
{  startGame=HH.host("startGame",startGame,"startGame#57");
HH.on("startGame:before",function(){ VX90.flora = null; VX90.floraKey = ''; VX90.birds.length = 0; VX90.treeCool = new Map(); },{id:"startGame@v101:30556",owner:"lead",order:-30556,stage:"startGame#57",direct:null}); }
window.VX84.v90 = () => ({ birds: VX90.birds.length, flora: VX90.flora ? VX90.flora.length : 0, kinds: VX90.flora ? VX90.flora.reduce((o, f) => (o[f.kind] = (o[f.kind] || 0) + 1, o), {}) : null });
window.VX84.flush = (n, pale) => { const t = treeCanopies.filter(t => !t.sacred81).sort((a, b) => ((a.x - P.x) ** 2 + (a.z - P.z) ** 2) - ((b.x - P.x) ** 2 + (b.z - P.z) ** 2))[0]; if (t) flushTree90(t, n || 6, !!pale); return !!t; };
/* ===================== [VISUALS v90] END ===================== */
/* ===== [STORY v93] BEGIN · narrative continuity across Sol v92 / Claude v90 ===== */
/* Integration after the supplied blocks. Keep their source intact and retain a
   way to choose the household account without hiding later gameplay dialogue. */
// Harvest feeds mood, and mood feeds harvest. A recursive request must read the
// previous completed mood rather than calculate the same cycle until overflow.
{ const old = moodScore; let calculating = false, completed = 70;
  moodScore = function () {
    if (calculating) return completed;
    calculating = true;
    try {
      const next = old.apply(this, arguments);
      if (Number.isFinite(next)) completed = next;
      return completed;
    } finally { calculating = false; }
  };
  const reset = function () { calculating = false; completed = 70; };
  const previousStart = startGame, previousLoad = extLoad, previousReset = extReset;
  HH.on("startGame:before",function(){ reset(); },{id:"startGame@v101:30577",owner:"bea",order:-30577,stage:"startGame#57",direct:null});
  extLoad=HH.host("extLoad",extLoad,"extLoad#58");
HH.on("extLoad:before",function(){ reset(); },{id:"extLoad@v101:30578",owner:"bea",order:-30578,stage:"extLoad#58",direct:null});
  extReset = function () { reset(); return previousReset.apply(this, arguments); };
}

{ const old = piece03WillaReady;
  piece03WillaReady = function () {
    const f = story89P2();
    return !!(f.pantrySat || f.pantryChoice) && old.apply(this, arguments);
  };
}
{ const old = piece04AmaraReady;
  piece04AmaraReady = function () { return story89P2().amaraFollow && old.apply(this, arguments); };
}
{ const old = piece05bWillaReady;
  piece05bWillaReady = function () {
    const p3 = piece03Data().flags, p4 = piece04Data().flags;
    if (!p3.willaHungerTalk && !p3.willaHungerChoice) return false;
    if (p4.cureHeard && !p4.willaCureTalk) return false;
    return old.apply(this, arguments);
  };
}

{ const old = talkCampaign70;
  talkCampaign70 = function (e) {
    if (story89Ready() && story89Data().started && !story89Data().resolution && e && e.v && safeSceneActor69(e)) {
      const name = e.v.name, f = story89P2();
      const consult = name === 'Willa Reed' && (f.pantrySat || f.pantryChoice) ? story89Willa :
        name === 'Amara Vale' && f.amaraFollow ? story89Amara : name === 'Kellan Fen' ? story89Kellan : null;
      if (consult) return story89Scene('story89-conversation', name, 'A moment to talk',
        name === 'Willa Reed' ? 'Willa looks from you to the catch. “The door, or Mira’s page?”' :
          name === 'Amara Vale' ? 'Amara puts down the ladle. “About the table, or what Mira wants written?”' :
            'Kellan keeps a finger on his place in the tally. “The stores, or the household account?”', [
          { id: 's89-consult', text: 'Talk about Mira’s household account.', run: function () { consult(e); } },
          { id: 's89-current', text: 'Talk about what is happening in the vale.', run: function () { old.call(this, e); } },
          { id: 's89-talk-later', text: 'Leave it for now.', run: story89Leave }
        ], name === 'Amara Vale' ? 'extraPlace' : name === 'Kellan Fen' ? 'thirteen' : 'keeping');
    }
    return old.apply(this, arguments);
  };
}

// The spine chooses a potential informant at campaign creation. That secret
// selection is not itself an encountered scout, received letter or seen ship.
piece05ShipReady = function () {
  if (!story89Campaign()) return false;
  const p4 = piece04Data().flags, s = story85Data();
  if (p4.strangerSeen || p4.letterSeen || p4.scoutHint || p4.cureKnown || p4.strangerChoice || p4.letterChoice) return true;
  if ((s.notoriety || 0) >= 35 || (s.hunters && s.hunters.arrived)) return true;
  if (s.informant === 'landing-stranger' || s.informant === 'sealed-letter') return true;
  return story89Day() >= 4 && (p4.cureHeard || story89P1().firstNightDone);
};

{ const old = story85MaybeSamuel;
  story85MaybeSamuel = function () {
    // The calendar can make the subject ready. It cannot speak in Samuel's
    // voice from across the island or interrupt another conversation/reel.
    const samuel = story89Person('Samuel');
    if (!samuel || !safeSceneActor69(samuel) || inMenu || paused || CINE69.scene || CINE84.on) return;
    return old.apply(this, arguments);
  };
}

{ const old = piece04SamuelLine;
  piece04SamuelLine = function () {
    return old.apply(this, arguments).replace('A wet coat at the tree line is someone’s mother. The gift does not care. We have to.',
      'You have seen someone wait beyond a lit house. We do not know every person who comes to the tree line. Do not make a patient out of a guess.');
  };
}

// Sol's later meal scenes use this helper. Settle an actual one-portion hand-in,
// including the smoked fish that his v89 systems now put in the common store.
piece03SpendFood = function () {
  const meal = story89Meal('either');
  if (!meal) { STORY89.receipt = { failed: true }; return false; }
  if (meal.source === 'bag') takeItem(meal.id, 1);
  else stockAdd(meal.id, -1);
  STORY89.receipt = { failed: false, source: meal.source, id: meal.id };
  return true;
};
for (const spec of [
  ['toma', 'work'], ['ration', 'woods'], ['kellan', 'work'], ['willa', 'woods']
]) {
  const key = spec[0], paidChoice = spec[1];
  const old = key === 'toma' ? piece03ApplyToma : key === 'ration' ? piece03ApplyRation :
    key === 'kellan' ? piece03ApplyKellan : piece03ApplyWilla;
  const wrap = function (kind) {
    if (kind === paidChoice && !story89Meal('either')) {
      STORY89.receipt = { failed: true };
      toast('story93-food', 'No portion was given. There is nothing in your bag or the common pot to put in the bowl.', 5000);
      return false;
    }
    return old.apply(this, arguments);
  };
  if (key === 'toma') piece03ApplyToma = wrap;
  else if (key === 'ration') piece03ApplyRation = wrap;
  else if (key === 'kellan') piece03ApplyKellan = wrap;
  else piece03ApplyWilla = wrap;
}

function story93After(q, choice, journalBefore) {
  const id = choice.id, f3 = piece03Data().flags;
  const lines = {
    'p03-r-house': 'Toma turns the bowls toward the houses. “Then we start here.” Nothing in the woods has agreed to wait. The household-first ration decision is kept.',
    'p03-r-woods': f3.woodsFed ? 'One portion is set aside for the tree line. Toma leaves the bowl where it can be carried away. The store is poorer by that meal; tonight is still ahead.' : 'The bowl is still empty. There was no portion to give, and the woods have not been fed.',
    'p03-r-share': 'Toma draws the bowls together. “Then nobody is a special case until we have to ask again.” It is a ration decision, not a new supply of food.',
    'p03-r-hoard': 'Toma sets his father’s bowl behind him. “I heard whose names you meant.” The food is reserved under your decision. The people left outside it are still hungry.',
    'p03-k-listen': 'Kellan does not uncover the missing line. “Then come back before the bread is gone. There is no use keeping someone off a page if we forget to keep them fed.”',
    'p03-k-work': f3.thirteenthFedAgain ? 'Kellan takes the meal. “One more night, then.” He puts it aside without writing a name. A real portion has left the stores or your bag.' : 'Kellan waits. There was no meal to hand over. The thirteenth has not been fed by this promise.',
    'p03-k-cruel': 'Kellan closes the book. “No. I will not thank you for making a smaller number.” The empty hook is still there.',
    'p03-w-woods': f3.woodsFed ? 'The bowl is left beyond the houses. Willa stays on her side of the door. Neither of you calls that a cure.' : 'Willa looks at the empty bowl. “Bring it when there is something in it.” No food has been left at the line.',
    'p04-t-none': 'Samuel draws the cloth over his notes. “Then hold to it when it is someone you love who is ill.” He leaves the two marks covered. No one has been eaten.',
    'p04-t-fam': '“Their family will be at the table too,” Samuel says. He does not uncover the page. Your exception remains a promise he has heard, not permission from the people it would cost.',
    'p04-t-hunger': 'Samuel takes his hand off the pot. “That is how careful people come to call themselves practical.” The page stays covered. Hunger has not made a person into food here.',
    'p04-s-private': '“I heard you,” Samuel says. “I did not reserve anyone.” He closes his notes before you can look at the two marks again.',
    'p04-s-cargo': 'Samuel folds the cloth over the notes. “I left Toledo to tend people. You are asking me to price them.” He gives you no names.',
    'p04-a-keep': 'Amara holds the bowl until her hands are steady. “Then remember saying that.” She sets it back in its place.',
    'p04-a-recipe': 'Amara lifts the extra bowl off the table and holds it against her. She does not tell you whether her mother carries anything Samuel wants. You have not learned that from this question.',
    'p04-l-names': 'Lina keeps the cloth in her lap. “No.” She does not need to look at Samuel’s notes to refuse to give you names.',
    'p04-l-demand': 'Lina folds the cloth once more. “Slowing it is what I offered. You will not turn that into the other thing by asking harder.”',
    'p5b-a-no': 'No bargain is made. The path remains a path through hungry country. Refusing it has not promised a safe night.',
    'p5b-o-name': 'No name is offered. The older claim remains an account people tell, not a person whose identity you have learned.',
    'p5b-o-refuse': 'You leave the proposed lesson unspoken. Whatever the Pale already know, you have not paid to teach them more.',
    'p5b-am-keep': 'Amara draws her bowl away from the edge. “Then leave this out of what you owe them.” Her place at the table has supplied no name or person to the bargain.',
    'l89-m-leave': 'The closing marks remain on the rocks. The fish you left there have not become meals in the chest. The mailo is kept.',
    'l89-m-take': 'You took from the closed water. The catch goes into the common store; people on the shore will remember where it came from.',
    'l89-m-share': 'Part of the catch goes ashore and part remains at the rocks. You have made a compromise the households can still question.'
  };
  let line = lines[id];
  if (STORY89.receipt && STORY89.receipt.failed && ['p03-r-woods', 'p03-k-work', 'p03-w-woods'].indexOf(id) >= 0) {
    line = 'There was no portion to give. The bowl is empty. Earlier meals and promises remain what they were; this offer has fed nobody.';
  }
  if (!line) {
    // Other authored branches already write their exact result into the journal
    // and captions. Show those words as recollection, without inventing an NPC
    // response or promising a state the mechanic did not actually produce.
    const j = piece01Data().journal, last = j[j.length - 1];
    if (j.length > journalBefore && last && typeof last.body === 'string' && last.body.length < 1400) line = last.body;
    else line = q.line;
  }
  const cue = /amara/.test(q.id) ? 'extraPlace' : /kellan|samuel|table|cure/.test(q.id) ? 'thirteen' : /ship|letter|stranger/.test(q.id) ? 'seams' : 'keeping';
  const ok = playStoryScene69({ id: 'story93-after-' + id, actor: q.actor, title: 'What I have kept', line: line,
    choices: [{ id: 's93-return', text: 'Return to the island.', run: story89Leave }] });
  if (ok) story89Score(cue, q.id);
  return ok;
}

{ const old = playStoryScene69;
  playStoryScene69 = function (input) {
    if (!input || !/^(piece0[3-5](?:b)?-|links89-)/.test(input.id || '')) return old.apply(this, arguments);
    const q = Object.assign({}, input);
    q.choices = (q.choices || []).map(function (choice) {
      return Object.assign({}, choice, { run: function () {
        const node = document.getElementById('scene69'), journalBefore = piece01Data().journal.length;
        STORY89.receipt = null;
        if (choice.run) choice.run.apply(this, arguments);
        if (!CINE69.scene && node && document.getElementById('scene69') === node) story93After(q, choice, journalBefore);
      } });
    });
    const result = old.call(this, q);
    // The original spine's "ship" cue also serves hopeful arrivals. These are
    // Crown encounters; keep their marked-gold tension under the conversation.
    if (result && /^piece05-(ship|aboard|hide|plan|plan2|after|loot)$/.test(q.id)) story89Score('seams', q.id);
    return result;
  };
}

function story93Threads() {
  const p1 = story89P1(), p2 = story89P2(), p3 = piece03Data().flags, p4 = piece04Data().flags;
  const leads = [];
  function person(name, subject) {
    const e = story89Person(name);
    if (e && !e.dead && e.hp > 0) leads.push(['s93-thread-' + leads.length, subject + ' · ' + name,
      function () { followCampaign70(e, name + ' · ' + subject); }]);
  }
  if (p1.willaChoice && !(p2.pantrySat || p2.pantryChoice)) person('Willa Reed', 'Return to the door');
  if (CAMP70.supper.status === 'open' && !p1.supperSeen) person('Amara Vale', 'The first supper');
  if (p1.supperSeen && !p2.amaraFollow) person('Amara Vale', 'The extra place');
  if (p2.countSeen && !p3.tomaMet) person('Toma Fen', 'A returned bowl');
  if (p2.countSeen && !p3.kellanHunger) person('Kellan Fen', 'Bread for the next night');
  if (p3.homecomingSeen && !p3.willaHungerTalk && (p2.pantrySat || p2.pantryChoice)) person('Willa Reed', 'After the hungry night');
  if ((p3.hungerSeen || p3.symptomsSeen) && !p4.samuelChoice) person('Samuel', 'Samuel’s observations');
  if (p4.cureHeard && !p4.linaChoice) person('Lina Fen', 'Smoke and cloth');
  if (p4.cureHeard && p2.amaraFollow && !p4.amaraCureTalk) person('Amara Vale', 'Her answer to Samuel');
  if (story89Ready() && !story89Data().resolution) person('Mira Vale', 'The margin');
  if (piece05Data().flags.shipSeen) leads.push(['s93-thread-landing', 'Return to the landing',
    function () { followCampaign70(landing72(), 'The landing'); }]);
  const body = leads.length ? '<p>People to return to, and questions still open. Follow a marker to speak in person.</p>' :
    '<p>No new conversation is noted here. The houses, paths, and the work of the day are still there to return to.</p>';
  leads.push(['s93-threads-journal', 'Read what I have kept', piece01OpenJournal],
    ['s93-threads-back', 'Return to the chapter notebook', openCampaign70],
    ['s93-threads-close', 'Return to the island', closePanel]);
  return panel70('Valle de la Ceniza · Unfinished conversations', body, leads);
}

{ const old = openCampaign70;
  openCampaign70 = function () {
    const r = old.apply(this, arguments), box = document.querySelector('#screen .panel');
    if (box && story89Campaign() && !document.getElementById('story93-threads')) {
      const b = document.createElement('button'); b.id = 'story93-threads'; b.className = 'btn';
      b.textContent = 'Valle de la Ceniza · unfinished conversations'; b.onclick = story93Threads; box.appendChild(b);
    }
    return r;
  };
}

// These HUD cards were last refreshed by the paused simulation, so they could
// remain over a new conversation. The camera/reel styling itself stays intact.
{ const st = document.createElement('style'); st.id = 'story93-reading'; st.textContent = `
body.scene69 #obj837,body.scene69 #qg837,body.scene69 #compass837,body.scene69 #mark837,body.scene69 #chev837{display:none!important}
#scene69.lis78 .sub78{max-height:calc(86dvh - 218px);overflow-y:auto;overscroll-behavior:contain;pointer-events:auto;scrollbar-width:thin;touch-action:pan-y}
#scene69.lis78 .sceneLine69.long78{max-height:none!important;overflow:visible!important}
#scene69 .readHint93{font:11px/1.3 system-ui,sans-serif;color:#d9bc7e;margin:3px 0 6px}
@media(max-height:480px){#scene69.lis78 .sub78{bottom:calc(7vh + 146px);max-height:calc(86dvh - 218px)}}
`; document.head.appendChild(st); }

{ const old = playStoryScene69;
  playStoryScene69 = function () {
    const r = old.apply(this, arguments), box = document.querySelector('#scene69 .sub78');
    if (r && box) {
      box.tabIndex = 0;
      box.setAttribute('aria-label', 'Conversation. Use the right stick, wheel or touch to scroll.');
      requestAnimationFrame(function () {
        if (document.querySelector('#scene69 .sub78') !== box || box.scrollHeight <= box.clientHeight + 4 || box.querySelector('.readHint93')) return;
        const hint = document.createElement('div'); hint.className = 'readHint93';
        hint.textContent = 'Scroll to read more · right stick, wheel or touch'; box.prepend(hint);
      });
    }
    return r;
  };
}
{ const old = lisPad78;
  lisPad78 = function (dt) {
    const box = document.querySelector('#scene69 .sub78'), g = padGet(), y = g && g.axes ? (g.axes[3] || 0) : 0;
    if (box && Math.abs(y) > .2 && box.scrollHeight > box.clientHeight) box.scrollTop += y * Math.max(0, Math.min(.1, dt || 0)) * 320;
    return old.apply(this, arguments);
  };
}
/* ===== [STORY v93] END ===== */
/* ===== [STORY v105] BEGIN · words keyed by Sol's frozen ids (BEA-SOL-SYNC, 15 Nov) · bea ===== */
/* Data first. Labels and objectives reach Sol's talkLabel105() through HH.filter('talk:label'); barks answer Sol's
   combat:/law:/ko: events; Claude A reads CAPTIONS105. Nothing here is saved. Every name carries 'bea' or is unique to
   this block, so it merges over Sol's [LINKS v105] without collisions. */

/* ---------- C-6 · Willa's sister (Sela Reed). Decided 15 Nov 2026 by Jessie: option A. ----------
   Sela Reed is dead. The feral Pale Ones who ate her remains sometimes believe they are her.
   The starving girl Willa once let in, and the one who knocks at night, wear that belief.
   Willa half-knows. The lines stay short and do not say this bluntly. 'Cannibal' is settler slang only. */
const C6_105={
  pick:'A',
  relation0:'One of Willa’s dead',
  nightTail:'Willa’s door draws someone whatever you do. She already opened once, to a starving girl who knew Sela’s name. The knocking has not learned a new one.',
  /* Willa telling of the return, eerie in hindsight. */
  memory:'“She came back thin as a reed and ate like a child. I had already buried her scarf. I have not dug it up. She stood over the place and did not look down. Some days I think I should.”',
  /* the knocker at Willa’s door, in Sela’s voice, wrong in small ways */
  knock:['Willa. It is Sela. You moved the latch.','Sister. I am cold. Where did you put my scarf?','Let me in. I remember the bowls. I do not remember how many.','I kept to the stream. I ate. I am still hungry.','It is me. Why did you say the words over a scarf?'],
  /* settler rumours; hungry used two ways, never said plainly */
  rumour:['They say Willa’s sister came back hungry. I have heard that word used two ways at the landing.','Something knocks at Willa’s door and uses her sister’s name. I would not open.'],
  /* hand-animation item 17 · the dusk arrival Willa still calls a return */
  ret:{caption:'A thin figure on the path at dusk.',
    willaSees:'Sela?',
    selaFirst:'I kept to the stream. I ate. I came as I could.',
    willaDrops:'I buried your scarf. I said the words over it.',
    selaSecond:'Then dig it up. I am cold.',
    willaLast:'Come inside. The door holds now.',
    choices:{'sela.bread':'Give her your bread','sela.fire':'Bring her to the fire','sela.leave':'Leave them in the doorway'},
    after:'She eats slowly, the way the starving learn to. She does not look at the place under the floor. Nobody at the hearth says the word Pale.'}};
function c6Text105(k){if(k==='memoryA')return C6_105.memory||'';const v=C6_105[k];return v==null||typeof v==='object'?'':String(v)}
function c6Knock105(){const p=C6_105.knock;if(!p||!p.length)return null;C6_105.knockN=(C6_105.knockN||0)+1;return p[((typeof dayCount==='number'?dayCount:1)*5+C6_105.knockN)%p.length]}
function c6Rumour105(){const p=C6_105.rumour;if(!p||!p.length)return null;C6_105.rumourN=(C6_105.rumourN||0)+1;return p[C6_105.rumourN%p.length]}

/* ---------- every label and objective, by Sol's frozen ids ----------
   Tokens {n} {cost} {logs} {item} {who} are filled by talkLabel105 (or by beaLabel105 when Sol's block is absent).
   Labels that pass through entryText78 avoid ' · ' (it is cut there). ids under panel./chapter./objective./guide./cat.
   are Bea proposals until Sol freezes them. */
const BEA_LABELS105={
  'quest.gil.buy3':'Buy {n} logs · {cost} coins','quest.gil.buy1':'Buy 1 log · 3 coins',
  'quest.gil.talk':c=>c.panel&&c.canBuy?'Buy logs from Gil (3 coins each)':'Talk to Gil',
  'quest.willa.mend':c=>c.done?'Willa’s latch is mended':c.held?'The latch is being mended':'Mend the latch · {logs} logs',
  'quest.willa.talk':'Talk to Willa about the door','quest.supper.join':'Sit down to supper','quest.count.talk':'Ask Kellan about the count',
  'quest.story.talk':'Talk about First Light',
  'talk.talk':'Hear what is on their mind','talk.chat':'Pass the time','talk.more':'Something else','talk.back':'Back',
  'talk.compliment':'Say something kind','talk.joke':'Tell a joke','talk.news':'Ask what is new','talk.errand.ask':'Ask if they need a hand',
  'talk.errand.deliver':'Hand over {n} {item}','talk.coin':'Give them a coin','talk.pickpocket':'Pick their pocket','talk.punch':'Throw a punch','talk.attack':'Attack them',
  'door.toggle':'Open or shut the door','door.knock':'Knock','door.watch':c=>c.panel&&c.latch?'Mend the latch':'Light and watch','door.about':'Whose door is this?',
  'weapon.grab':'Grab the {item}','weapon.drop':'Drop the {item}','fight.stow':'Put away the {item} and fight',
  /* social categories (keys are SOC_CATS ids) */
  'cat.Friendly':'Kind words','cat.Funny':'Make them laugh','cat.Romance':'Closer','cat.Family':'Kin and home','cat.Mean':'Hard words',
  'cat.Mischief':'Trouble','cat.Work':'Work and trade','cat.Witness':'What you saw','cat.Story':'The matter at hand','cat.Other':'Something else',
  /* night panel buttons */
  'panel.gil.leave':'Leave it there','panel.repair.delegate':'Ask Diego to mend it · 3 shared logs','panel.wood.deposit':'Put 1 log in the shared stores',
  'panel.night.gil':'Find Gil · his landing timber is for sale','panel.night.toggle':c=>c.priority?'Stop stocking this light':'Keep this light stocked · 2 shared logs a night',
  'panel.night.watch':'Choose a neighbour for this watch','panel.night.find':'Walk to this household’s door','panel.night.back':'Back to the notebook',
  'panel.chapter.willa':'Find Willa and her door',
  /* chapter titles, one copy (notebook and HUD card) */
  'chapter.door':'Mend Willa’s latch before the first night','chapter.supper':'Join the first supper','chapter.count':'Compare the tally with who came',
  'chapter.investigation':'Find who took the extra portion','chapter.chronicle':'Read Fray’s account','chapter.morning':'See the households through to morning',
  'chapter.complete':'First Light · the first account is settled',
  /* objectives: each quotes the button it asks for */
  'objective.door.delegated':'Diego is carrying three shared logs to Willa’s door. Stay close, or get on with your day.',
  'objective.door.held':'Stay at Willa’s door while the latch is mended.',
  'objective.door.carrying':c=>'You carry {n} logs. Interact at Willa’s door and choose “'+beaAct105('quest.willa.mend',{logs:3})+'”.',
  'objective.door.need':c=>'Need 3 logs. Interact with Gil and choose “'+(typeof talkLabel105==='function'?beaAct105('quest.gil.buy3',{n:3,cost:9}):beaLabel105('quest.gil.talk',{panel:1,canBuy:1}))+'”. Or “'+beaAct105('panel.repair.delegate')+'” at Willa’s door.',
  'objective.supper.before':c=>'Supper at 17:15. Before dusk, interact at each door you will light and choose “'+beaAct105('panel.night.toggle',{})+'”.',
  'objective.supper.on':c=>'Supper is on. Interact with the table and choose “'+beaAct105('quest.supper.join')+'”.',
  'objective.count.open':'Eat with the neighbours. When the table clears, interact with the provision tally beside it.',
  'objective.count.claimed':'Interact with the provision tally by the supper table and compare it with who actually ate.',
  'objective.count.wait':'Kellan is still counting. Read the provision tally after supper.',
  'objective.investigation':'One extra portion is written down. Ask someone who was near the chest, look for a tied parcel, then speak to the person the evidence points to.',
  'objective.chronicle.ready':'Fray’s draft is on the provision chest. Interact with it, or talk to Fray.',
  'objective.chronicle.wait':'Fray is still writing his account of the supper.',
  'objective.morning':'Keep the lights you chose burning and get through the night. Morning comes at 06:00.',
  'objective.complete':'The first chapter is settled. The town, its people and your choices carry on.',
  /* stage-only keys (campaignStage70 values, per Sol's seam 3) resolve to the sub-step text above */
  'objective.door':()=>nextStep70('door'),
  'objective.supper':()=>nextStep70('supper'),
  'objective.count':()=>nextStep70('count'),
  'objective.investigation':()=>nextStep70('investigation'),
  'objective.chronicle':()=>nextStep70('chronicle'),
  'objective.morning':()=>nextStep70('morning'),
  'guide.door':c=>'Willa’s door · '+beaAct105('quest.willa.mend',{logs:3}),
  'guide.gil':c=>typeof talkLabel105==='function'?'Gil · '+beaAct105('quest.gil.buy3',{n:3,cost:9}):beaAct105('quest.gil.talk',{panel:1,canBuy:1}),
  'guide.diego':c=>'Willa’s door · '+beaAct105('panel.repair.delegate'),
  /* later ids from Sol's 15 Nov addendum; churchyard Use is yard.look */
  'quest.supper.wait':c=>'Wait at the table for supper · '+(c.time||'17:15'),
  'quest.bought':'Bought {n} logs from Gil.',
  'quest.mending':'You set to work on the latch. Stay by the door.',
  'quest.needlogs':'You need {logs} logs to mend the latch.',
  'reply.gil.sold':'There. Dry wood. Count them yourself.',
  'reply.mend':'Good. That latch has rattled since we landed.',
  'weapon.break':'The {item} splits in your hands',
  'yard.look':'Look over the yard'};
function beaFill105(s,c){return String(s).replace(/\{(n|cost|logs|item|who)\}/g,(m,k)=>c&&c[k]!=null?c[k]:m)}
function beaOwn105(id,c){let v=BEA_LABELS105[id];if(typeof v==='function')v=v(c||{});return v==null?null:String(v)}
HH.on('talk:label',function(label,id,ctx){const v=beaOwn105(id,ctx);return v==null?label:v},{id:'bea-talk-label105',owner:'bea'});
/* the label as shown: Sol's lookup when it is there (it runs the filter above), else this table */
function beaLabel105(id,ctx){if(typeof talkLabel105==='function'){const s=talkLabel105(id,ctx||{});if(s!=null)return s}const v=beaOwn105(id,ctx);return v==null?'':beaFill105(v,ctx)}
/* the words a player presses, without the note after ' · ' or in brackets (objectives quote this) */
function beaAct105(id,ctx){return beaLabel105(id,ctx).replace(/\s*·.*$/,'').replace(/\s*\(.*\)$/,'')}

/* ---------- player lines that must be earned (TALK76_TEXT.player keeps the acquaintance lines) ---------- */
const BEA_WARM105={
  greet:['Hello again. I hoped I would see you.','I am glad it is you I have found.','How are you keeping, really?','There you are. I was hoping I would pass you.'],
  compliment:['You have a way of making a hard day easier.','I am glad you are here.','People are easier around you. I have noticed.','You make this place feel less temporary.']};
function warmEarned105(e){try{const q=socialRecord76(e,false);return friendOf(e)>=20||(q&&q.meetings>=3&&friendOf(e)>=10)}catch(_){return false}}
function playerPool105(id,e){const base=TALK76_TEXT.player[id],warm=BEA_WARM105[id];return warm&&warmEarned105(e)?base.concat(warm):base}

/* ---------- Gil · the accomplice: wary until the latch is mended (Sol's gilTrust105), then friendly ---------- */
const BEA_GIL105={
  wary:{
    open:['Keep your voice down. We met on the boat, and not before.','You found me. Don’t look pleased about it.','Not here. People on this island count faces.','Say what you need. Quietly.','I know what you carry. So does anyone who looks at your purse too long.'],
    panel:['“Twelve logs. I carried them off the boat. Three coins each, same as anyone pays. We are two strangers doing business.”',
      '“Logs, three coins apiece. You pay like anyone else. On this island neither of us knows the other.”',
      '“Say the name on that charter loud enough and we both hang. Three coins a log.”',
      '“I take the coin. I don’t ask whose face is on it. Nobody else should either. Three a log.”'],
    greet:['Steward. Is that what we call you now?','Quietly. Willa has good ears.','Not so close. We are not friends here.','You again. Keep walking if anyone looks.'],
    chat:['A dead man’s name sits better on you than I thought it would. Don’t get comfortable in it.','The coin spends. It also talks. Spend it slowly.','I sold logs to a Crown clerk once. He asked where the wood came from. I said a forest.','If anyone asks, I hardly knew you in Castile. That part is even true.']},
  friendly:{
    open:['You kept your end. I can keep mine.','Sit, if you want. I have stopped watching the path for you.','There you are. Nobody has asked about the charter. Yet.'],
    panel:['“Three coins, same as anyone. You have kept your end. I can keep mine.”','“Logs for the steward. I still count them twice. Old habit.”'],
    greet:['Steward. It almost sounds honest now.','Good. You are still here.','You look like someone who slept. Lucky.'],
    chat:['I liked the debt least. I am starting to mind it less.','When the ship comes back, I will want to be standing beside you, not behind.','You did right by Willa’s door. I noticed. So did she.']}};
function gilTier105(){if(typeof gilTrust105==='function')return gilTrust105();try{return campaignOn70()?(CAMP70.repair&&CAMP70.repair.done?'friendly':'wary'):null}catch(_){return null}}
function gilLine105(kind){const t=gilTier105();if(!t)return null;const p=(BEA_GIL105[t]||BEA_GIL105.wary)[kind];if(!p||!p.length)return null;BEA_GIL105.n=(BEA_GIL105.n||0)+1;return p[((typeof dayCount==='number'?dayCount:1)*7+BEA_GIL105.n)%p.length]}
/* per-person lines that replace the generic pools when present (Gil, and Willa’s C-6 tellings) */
const BEA_WILLA105={
  open:['The door holds. I have made sure of that.','If you hear knocking after dark, do not be quick to name who it is.'],
  greet:['Keep your voice down after dark. The path carries it.','You are welcome. The latch is new. Use it.'],
  chat:['She came back thin as a reed and ate like a child. I had already buried her scarf. I have not dug it up.',
    'I told the neighbours it was Sela. I still tell them that.',
    'The girl I let in slept by the hearth and did not dream. Sela used to talk in her sleep.',
    'She stood over the place I buried the scarf and did not look down. Some days I think I should.']};
function willaLine105(kind){const p=BEA_WILLA105[kind];if(!p||!p.length)return null;BEA_WILLA105.n=(BEA_WILLA105.n||0)+1;return p[((typeof dayCount==='number'?dayCount:1)*7+BEA_WILLA105.n)%p.length]}
function personLine105(e,kind){if(e&&e.v&&e.v.name==='Gil')return gilLine105(kind);if(e&&e.v&&e.v.name==='Willa Reed')return willaLine105(kind);return null}

/* ---------- barks by context · {target} is the other person's first name; every line is gender-neutral ---------- */
const BEA_BARKS105={
  fight:{
    fighter:['Come on, then.','You want this? Fine.','Stay down and it ends.','I will not ask twice.','Is that all of it?','Keep your hands up, or lose them.','Enough. Enough!','You started this.'],
    bystander:['Fight! Over here!','Give them room!','Someone fetch the watch before it goes too far.','Not by the well, not by the well!','{target}, keep your guard up!','Stop it, both of you!','Go on, finish it!','Mind the children!','I have coin on {target}.','That one fights like a mule kicks.','Hit them!','Fight! Fight!','Knock their teeth out!','Go on!','Get up, you fool!','My coin is on the big one!','Put them down!','Ha! Did you see that?','Do not just stand there!','That one is finished if they stay down.'],
    hit:['Ah! That landed.','Oof!','Keep your feet!','Again!','That will mark.','Ow. Ow.'],
    peak:['They are both spent!','Somebody end it!','One more like that and it is over.','Look at them. Neither will stop.'],
    surrender:['They are done! Let them be!','They yielded. Leave it there.','Hands open. It is over.','Mercy is cheaper than a grave.']},
  aftermath:{
    koCrowd:['Down. They are down.','Is {target} breathing?','Somebody get water.','Step back, give them air.','That was enough. That was more than enough.'],
    friend:['Who did this to {target}?','{target}! Can you hear me?','I saw who it was. The watch will hear it too.','We look after our own here.'],
    wake:['Where… who hit me?','My head. Somebody will answer for this.','I am up. I am up. Do not touch me.','How long was I down?'],
    grudge:['I remember your face.','You and I are not finished.','I will not forget this. Neither will my house.','Walk carefully past my door.','Next time I will not be the one on the ground.'],
    win:['Go home. It is over.','Somebody help them up.','Well. That is settled, then.'],
    loss:['Stay down, steward.','Not so proud now.','Next time, think first.']},
  minor:{witness:['Help! Ruffian!','I will have the watch on you!','Help! Watch! Watch!','Leave off, you lout!']},
  assault:{
    victim:['Help! I am struck!','Get away from me!','Watch! Watch! I am hurt!','Stop! Why would you…'],
    witness:['Help! Watch!','They struck {target}!','Leave {target} alone!','Somebody help! A ruffian!','I saw that. The watch will know.']},
  /* the only pool with 'Murder!' in it: Sol fires law:death only for a death */
  death:{witness:['Murder! Murder! Fetch the watch!','God help us, they have killed someone!','Murderer! Somebody stop them!','{target} is dead! Murder!','No. No, not {target}. Murder!'],
    /* combat:kill: the shock, never “Murder!” — that word stays on law:death */
    kill:['They’re gone.','God. They’re still.','No. Leave them. They’re gone.','{target} is not getting up.']}};
const BEA_BARK105={next:0};
function beaEnt105(id){if(!id)return null;if(typeof id==='object')return id;try{if(id==='player'||id===hookId102(P))return P}catch(_){}for(const e of ents){try{if(e.v&&hookId102(e)===id)return e}catch(_){}}return null}
function beaFirst105(e){return e&&e.v&&e.v.name?String(e.v.name).split(' ')[0]:'them'}
function beaBarkLine105(path,target){const [a,b]=path.split('.');const pool=BEA_BARKS105[a]&&BEA_BARKS105[a][b];if(!pool||!pool.length)return null;
  const named=target&&target.v,p=named?pool:pool.filter(s=>s.indexOf('{target}')<0);const list=p.length?p:pool;
  return list[(Math.random()*list.length)|0].replace(/\{target\}/g,named?beaFirst105(target):'them')}
function beaBark105(e,path,target,ms,force){if(!e||!e.v||e.dead||e.hidden)return false;/* v106 codex: leave the knock and its voice audible. */const live=window.HearthSoundtrack?.live;if(live&&AC&&AC.currentTime<live.duckUntil)return false;const now=performance.now();if(!force&&now<BEA_BARK105.next)return false;
  const s=beaBarkLine105(path,target);if(!s)return false;BEA_BARK105.next=now+2200;npcSay(e,s,ms||2400);return true}
function beaWitness105(ev,exclude){for(const id of (ev&&ev.witnesses)||[]){const w=beaEnt105(id);if(w&&w!==P&&w.v&&!w.dead&&!w.hidden&&!(exclude||[]).includes(w)&&Math.hypot(w.x-P.x,w.z-P.z)<16)return w}return null}
/* combat:start/hit/ko/surrender/end/kill exist since v102.1; peak, law:minor/assault/death, ko:wake and weapon:* are Sol's v105 events. */
HH.on('combat:start',function(ev){const def=beaEnt105(ev&&ev.defender),att=beaEnt105(ev&&ev.attacker);
  if((ev&&(ev.speakerTier>=4||ev.listenerTier>=4||ev.defenderTier>=4))){const t=beaString105('combat.champion.intro');if(t)toast('bea-champ105',t,2600)}
  if(def&&def!==P&&Math.random()<.6)beaBark105(def,'fight.fighter',att);else{const w=beaWitness105(ev,[def,att]);if(w)beaBark105(w,'fight.bystander',def&&def!==P?def:att)}},{id:'bea-bark105-start',owner:'bea'});
HH.on('combat:hit',function(ev){if(!ev||ev.lethal||Math.random()>.18)return;const def=beaEnt105(ev.defender);if(def&&def!==P)beaBark105(def,'fight.hit',null,1400)},{id:'bea-bark105-hit',owner:'bea'});
HH.on('combat:peak',function(ev){const def=beaEnt105(ev&&ev.defender),w=beaWitness105(ev,[def]);if(w)beaBark105(w,'fight.peak',def)},{id:'bea-bark105-peak',owner:'bea'});
HH.on('combat:ko',function(ev){const v=beaEnt105(ev&&(ev.listener||ev.defender)),w=beaWitness105(ev,[v]);if(!w)return;
  const friend=v&&v.v&&w.v&&(w.v.home&&w.v.home===v.v.home);beaBark105(w,friend?'aftermath.friend':'aftermath.koCrowd',v,2600,true)},{id:'bea-bark105-ko',owner:'bea'});
HH.on('combat:surrender',function(ev){const def=beaEnt105(ev&&ev.defender);
  if(def&&def!==P){const t=beaString105('combat.surrender.plea');if(t){try{fightSay105(def,t,2600)}catch(_){npcSay(def,t,2600)}}}
  const w=beaWitness105(ev,[def]);if(w)beaBark105(w,'fight.surrender',def)},{id:'bea-bark105-surrender',owner:'bea'});
HH.on('combat:end',function(ev){const def=beaEnt105(ev&&ev.defender);
  if(def&&def!==P&&!def.dead&&ev&&(ev.outcome==='win'||ev.outcome==='loss')){const ko=(def.brawl&&def.brawl.st==='ko')||def.ko72;if(!ko){const t=beaString105(ev.outcome==='loss'?'combat.win':'combat.loss');if(t){try{fightSay105(def,t,2400)}catch(_){npcSay(def,t,2400)}}}}
  if(!def||def===P||def.dead||(ev&&ev.outcome==='fled'))return;const w=beaWitness105(ev,[def]);if(w)beaBark105(w,ev.outcome==='loss'?'aftermath.loss':'aftermath.win',def)},{id:'bea-bark105-end',owner:'bea'});
HH.on('combat:kill',function(ev){const v=beaEnt105(ev&&(ev.listener||ev.defender)),w=beaWitness105(ev,[v]);
  if(w)beaBark105(w,'death.kill',v);else{const s=beaBarkLine105('death.kill',v);if(s)toast('bea-kill105',s,2200)}},{id:'bea-bark105-kill',owner:'bea'});
HH.on('ko:wake',function(ev){const v=beaEnt105(ev&&ev.victim);if(!v)return;
  if(ev&&ev.saw&&ev.grudge)beaBark105(v,'aftermath.grudge',P,3000,true);
  else if(ev&&ev.saw&&!ev.grudge){const t=beaString105('combat.respect');if(t){try{fightSay105(v,t,2600)}catch(_){npcSay(v,t,2600)}}}
  else beaBark105(v,'aftermath.wake',P,3000,true)},{id:'bea-bark105-wake',owner:'bea'});
/* law events: Sol picks the shouter (speaker); the victim is {target} */
HH.on('law:minor',function(ev){beaBark105(beaEnt105(ev&&ev.speaker),'minor.witness',beaEnt105(ev&&ev.victim))},{id:'bea-bark105-minor',owner:'bea'});
HH.on('law:assault',function(ev){beaBark105(beaEnt105(ev&&ev.speaker),'assault.witness',beaEnt105(ev&&ev.victim))},{id:'bea-bark105-assault',owner:'bea'});
HH.on('law:death',function(ev){beaBark105(beaEnt105(ev&&ev.speaker),'death.witness',beaEnt105(ev&&ev.victim),2800,true)},{id:'bea-bark105-death',owner:'bea'});
HH.on('weapon:break',function(ev){const who=beaEnt105(ev&&ev.who),s=beaLabel105('weapon.break',{item:(ev&&ev.item)||'thing'});
  if(who&&who!==P){try{fightSay105(who,s,1600)}catch(_){npcSay(who,s,1600)}}else{try{cbMsg(s,'bad')}catch(_){toast('weapon105',s,2000)}}},{id:'bea-bark105-wbreak',owner:'bea'});
/* churchyard "Use" only toasts the yard's description; verb-first label, no Enter (stays outdoors) */
HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||bmOn)return a;const p=tgt&&tgt.prop;if(p&&p.tid==='graveyard'){for(const x of a){if(x&&(x.n==='Use'||x.id105==='yard.look')){x.id105='yard.look';x.n=beaLabel105('yard.look')}}} }catch(_){}return a},{id:'bea-yard-use105',owner:'bea',order:210});

/* unused canon fight ids (STRING_IDS103 / sayString103): Bea's wording, spoken when a caller exists (join shout already does) */
const BEA_STRINGS105={
  'combat.feint.taunt':['You watched the wrong hand.','Look again.','That was never the blow.'],
  'combat.exhausted':['I cannot keep this up.','Give me a moment. I have nothing left.','My arms are done.'],
  'combat.surrender.plea':['Enough. I yield.','Hold. I am done. Spare me.','I will not fight on.'],
  'combat.join.shout':['I am with you!','They will not have you alone!','Stand with me!'],
  'combat.win':['It is over. Stay down.','That is enough of that.','Go on. Get up when you can.'],
  'combat.loss':['I am beaten.','You have me. Leave it there.','I cannot rise. Leave me be.'],
  'combat.rematch':['Again, then.','We are not finished.','Once more. On your feet.'],
  'combat.respect':['You fight cleanly.','I will remember that.','Well fought. I will say so.'],
  'combat.champion.intro':['This one will not stand aside.','A fighter comes out to stand for the rest.','They step forward to meet you.']};
function beaString105(id){const p=BEA_STRINGS105[id];if(!p||!p.length)return null;return p[((typeof dayCount==='number'?dayCount:0)+id.length)%p.length]}
try{if(typeof STRING_IDS103!=='undefined')Object.assign(STRING_IDS103,BEA_STRINGS105)}catch(_){}

/* C-6: when the night knocker at Willa’s door speaks, replace the stock line with her sister’s voice, slightly wrong. */
HH.on('tick:after',function(){try{if(typeof campaignOn70!=='function'||!campaignOn70()||!CAMP70||!CAMP70.kin)return;const k=CAMP70.kin[0];if(!k||!k.threat)return;const e=(typeof foes69==='function'?foes69():[]).find(o=>o&&o.director69&&o.director69.id===k.threat);if(!e||!e.kinSaid70||e._beaKnock105)return;e._beaKnock105=1;const line=c6Knock105();if(line&&typeof caption==='function'){const h=typeof campaignHome70==='function'?campaignHome70(0):null;caption('A wet voice at '+(h&&h.name||'the door')+': “'+line+'”')}}catch(_){}},{id:'bea-c6-knock105',owner:'bea',order:21050});
/* settler Town news may carry a rumour about Willa’s door; Originals do not use the landing slang */
HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||bmOn)return a;const e=tgtEnt&&tgtEnt.v&&!tgtEnt.dead?tgtEnt:null;if(!e||e.v.native63)return a;for(const x of a){if(!x||x._c6news105)continue;if(!(x.id105==='talk.news'||x.n==='Ask what is new'||x.n==='Town news'))continue;x._c6news105=1;const orig=x.fn;x.fn=function(){const r=c6Rumour105();const R=(typeof rumours==='function'&&rumours())||[];if(r)R.unshift(r);const line=R.length?R[((typeof dayCount==='number'?dayCount:1)+R.length)%R.length]:'Nothing much to tell.';npcSay(e,line,5000);};}}catch(_){}return a},{id:'bea-c6-rumour105',owner:'bea',order:211});

/* ---------- Keilan glosses · one rule: the English shows the first time a phrase is heard, never after ---------- */
const BEA_GLOSS105=new Set();
function keilanGloss105(key,k,en){if(BEA_GLOSS105.has(key))return k;BEA_GLOSS105.add(key);return en?k+' ('+en+')':k}

/* ---------- captions keyed by shot tag (Claude A reads these; the two live shots already use them) ---------- */
const CAPTIONS105={
  'seven-ashore':'Seven came ashore with you. Every one of them knows what you carry.',
  'hand-off':'Willa Reed is waiting at her door. Interact to talk.',
  /* hand-animated moments, docs/PLAN-v106.md table, rows 1-18; the same ids are music tags in soundtrack/hearth-score.js */
  'ruts':'Castile, 1495. The wagons roll toward the port.',
  'stained-gold':'Royal gold. The stain does not wash out of the seams.',
  'charter-thumb':'A dead man’s charter. The ink on his name is still wet.',
  'gil-share':'GIL — “You take the name, you take the debt.”',
  'sea-chest':'The lid comes down on the gold. The ship creaks around it.',
  'landfall':'The boat grinds onto the shingle. Nobody on the beach is surprised.',
  'willa-counts':'She is counting what you brought.',
  'boat-away':'They promised to return in a year.',
  'latch-home':'Three logs, a hammer, and the latch drops home. Willa tries it twice.',
  'supper-bowls':'Bowls go hand to hand. One place stays empty.',
  'dark-door':'A hand on the outside of a dark door.',
  'treeline-kin':'Someone stands at the treeline. They only move when you look away.',
  'ko-fall':'They go down knees first. The crowd steps back.',
  'ko-wake':'They wake with dirt in their mouth and your face in their memory.',
  'surrender':'Hands open. Head down. What happens now is yours.',
  'letter-seal':'The seal cracks. The name under it is one you know.',
  'chronicle-quill':'Fray writes the day down, one careful line at a time.',
  'sela-return':C6_105.ret.caption,
  'title-crane':'Esmaru: Those Who Come Home. The ship does not wait.'};
function caption105(tag){return CAPTIONS105[tag]||''}
/* ===== [STORY v105] END ===== */
/* ===== [STORY v106] BEGIN · story fight, night words, caption overlays · bea ===== */
/* Words for Sol's frozen v106 ids (SOL-BEA-MANTECAS-v106.md, 16 Nov). Nothing here is saved.
   Labels reach talkLabel105 through HH.filter('talk:label'). Fight and night lines answer
   fight:start / fight:end, tutorial:step, and night:*. Captions in CAPTIONS106 overlay CAPTIONS105
   so Claude A's reels can call caption105(tag) and get the v106 wording. */

/* v106 codex: delayed lines belong to one world and one test, so a restart or an early ending cannot replay them. */
const BEA_TIMERS106=new Set();
function beaLater106(fn,ms,group='fight'){const task={id:null,group};task.id=setTimeout(()=>{BEA_TIMERS106.delete(task);fn()},ms);BEA_TIMERS106.add(task);return task.id}
function beaCancel106(group){for(const task of BEA_TIMERS106)if(!group||task.group===group){clearTimeout(task.id);BEA_TIMERS106.delete(task)}}

/* ---------- Ivo Reed · the consented test (fight id 'test') ---------- */
const STORY106={
  ivo:'Ivo Reed',
  fight:'test',
  open:['The charter in your coat names this land empty. We are still here.','Willa’s latch holds. Paper does not keep a door.','Night will come to it. I want to know if you can keep your feet.','Use your hands. Keep your feet.'],
  press:['Find me before supper. I will not take a steward on faith.','The paper still lies. Come back when you will stand.'],
  win:['You can keep your feet. That will have to do.','The paper still lies. You do not. Come to supper.'],
  lose:['Night will not help you up. Learn it now.','I will not speak of this at the table. Be at the door tonight anyway.'],
  ivoYield:['Enough. I have seen what I needed.'],
  youYield:['Then stay behind the latch tonight. I will not.'],
  stopped:['Another time, in the lane. Not across her threshold.'],
  after:{}
};
/* guide.fight.* and guard.*: Original wording for Ivo and any Original; settler sword/guard wording is left to [STORY v105] when ctx says settler (or when this is not an Originals fight).
   Control names come from Sol's {keys} (talkLabel105 fills it from keys106(name) after this filter).
   Do not write Hold/Press/Tap in front of {keys}: keys106 already includes the verb.
   v111 (Claude A) pad: lockon Hold LT, strike Press X, kick Press A, guard Hold RT, dodge (step) Press LB, heavy Hold RB and press X.
   Mouse: Left-click, Press R, Hold the right button, Press Space, Shift + left-click. Touch: Tap PUNCH, Tap KICK, Hold BLOCK, Swipe STEP, Hold PUNCH.
   Lockon off the pad is the full phrase "Walk up close to Ivo". */
const BEA_GUIDE_ORIG106={
  'guide.fight.lockon':c=>{const i=c&&c.input;return(i==='mouse'||i==='touch')?'{keys}.':'{keys} to lock on to Ivo.'},
  'guide.fight.strike':'{keys} to step in and strike.',
  'guide.fight.guard':'{keys} to keep your guard up. Watch his hands.',
  'guide.fight.kick':'{keys} to drive him back with your foot.',
  'guide.fight.dodge':'{keys} to step aside.',
  'guide.fight.heavy':'Walk back into reach, then {keys} to put your weight into it.',
  'guide.fight.done':'You can keep your feet now. Finish the test.'
};
const BEA_GUIDE_SETTLER106={
  'guide.fight.lockon':c=>{const i=c&&c.input;return(i==='mouse'||i==='touch')?'{keys}.':'{keys} to lock on.'},
  'guide.fight.strike':'{keys} to strike.',
  'guide.fight.guard':'{keys} to guard. Watch their hands.',
  'guide.fight.kick':'{keys} to kick. It shoves them back.',
  'guide.fight.dodge':'{keys} to dodge.',
  'guide.fight.heavy':'{keys} for a heavy blow.',
  'guide.fight.done':'You have the shape of it. Finish the fight.'
};
const BEA_GUARD_ORIG106={/* v111 claudeA (cross-area, Grok to reword): no guard sides any more */
  'guard.up':'Blocked · the staff is up','guard.kicked':'Your kick jars the staff'
};
function beaCtxOriginal106(c){if(STORY106.live)return true;c=c||{};
  const n=c.name||c.who||c.fighter||c.opponent||'';
  if(n===STORY106.ivo||c.fight===STORY106.fight||c.id===STORY106.fight||c.original||c.native63)return true;
  const g=String(c.faction||c.group||c.side||'').toLowerCase();
  if(g==='originals'||g==='original'||g==='pale')return true;
  if(g==='settlers'||g==='settler'||g==='crown')return false;
  if(c.settler)return false;
  try{if(n&&typeof groupOf==='function'){const e=villagers().find(o=>o&&o.v&&o.v.name===n);if(e)return groupOf(e)==='originals'}}catch(_){}
  return null}
function beaGuideKeys106(id,c){const table=beaCtxOriginal106(c)===false?BEA_GUIDE_SETTLER106:BEA_GUIDE_ORIG106;let v=table[id];if(typeof v==='function')v=v(c||{});return v}
const BEA_LABELS106={
  'reply.fight.talk':STORY106.open[0]+' '+STORY106.open[2],
  'quest.fight.talk':'Hear Ivo out',
  'quest.fight.accept':'Stand and be tested',
  'quest.fight.refuse':'Not here. Not now.',
  'chapter.fight':'Stand Ivo’s test before supper',
  'objective.fight.need':'Ivo Reed is in the lane by Willa’s door. Talk to him and choose “Hear Ivo out”.',
  'objective.fight.ready':'Talk to Ivo and choose “Stand and be tested”.',
  'objective.fight.done':'The test is over. Supper is at 17:15.',
  'guide.fight.lockon':c=>beaGuideKeys106('guide.fight.lockon',c),
  'guide.fight.strike':c=>beaGuideKeys106('guide.fight.strike',c),
  'guide.fight.guard':c=>beaGuideKeys106('guide.fight.guard',c),
  'guide.fight.kick':c=>beaGuideKeys106('guide.fight.kick',c),
  'guide.fight.dodge':c=>beaGuideKeys106('guide.fight.dodge',c),
  'guide.fight.heavy':c=>beaGuideKeys106('guide.fight.heavy',c),
  'guide.fight.done':c=>beaGuideKeys106('guide.fight.done',c),
  'guard.up':c=>{const o=beaCtxOriginal106(c);return o===true?BEA_GUARD_ORIG106['guard.up']:null},
  'guard.kicked':c=>{const o=beaCtxOriginal106(c);return o===true?BEA_GUARD_ORIG106['guard.kicked']:null}
};
function beaOwn106(id,c){let v=BEA_LABELS106[id];if(typeof v==='function')v=v(c||{});return v==null?null:String(v)}
HH.on('talk:label',function(label,id,ctx){const v=beaOwn106(id,ctx);return v==null?label:v},{id:'bea-talk-label106',owner:'bea',order:106});

function beaIvo106(){try{return (typeof campaignPerson70==='function'?campaignPerson70(STORY106.ivo):null)||villagers().find(e=>e&&e.v&&e.v.name===STORY106.ivo&&!e.dead)}catch(_){return null}}
function beaIvoSay106(s,ms){const e=beaIvo106();if(!e||!s)return;
  STORY106.voicing=true;try{if(typeof fightSay105==='function')fightSay105(e,s,ms||3200);else npcSay(e,s,ms||3200)}catch(_){try{npcSay(e,s,ms||3200)}catch(__){}}finally{STORY106.voicing=false}
  /* v106 codex: npcSay already supplies the speaker subtitle; duplicating it in caption repeats the same line. */
}
function beaIvoOpen106(){if(STORY106.opened)return;STORY106.opened=1;if(!beaIvo106())return;STORY106.open.forEach((s,i)=>beaLater106(()=>beaIvoSay106(s,2800),i*2200))}

HH.on('fight:start',function(ev){try{if(!ev||ev.id!==STORY106.fight)return;STORY106.live=1;beaOrigPools106(true);beaIvoOpen106()}catch(_){}},{id:'bea-fight-start106',owner:'bea',order:106});
function beaFightRefuse106(){const p=STORY106.press;if(!p||!p.length)return;beaIvoSay106(p[((typeof dayCount==='number'?dayCount:1)+p.length)%p.length],3200)}

HH.on('fight:end',function(ev){try{if(!ev||ev.id!==STORY106.fight)return;const o=ev.outcome||'';STORY106.live=0;beaCancel106('fight');beaOrigPools106(false);if(STORY106.after[o])return;STORY106.after[o]=1;
  const youYield=o==='yield'&&(ev.yielder==='player'||ev.who==='player'||ev.defender==='player');
  const lines=o==='win'?STORY106.win:o==='lose'?STORY106.lose:youYield?STORY106.youYield:o==='yield'?STORY106.ivoYield:o==='stopped'?STORY106.stopped:null;
  /* v106 codex: the test's after-line follows the generic combat:end barks in the enclosing event. */
  if(lines&&lines[0])beaLater106(()=>beaIvoSay106(lines[0],3600),0);
  if(lines&&lines[1])beaLater106(()=>beaIvoSay106(lines[1],3600),2800);
}catch(_){}},{id:'bea-fight-end106',owner:'bea',order:106});
/* lesson prompts are labels; this only keeps the last step so a late 'done' can land a quiet line */
HH.on('tutorial:step',function(ev){try{if(!ev||ev.fight!==STORY106.fight)return;STORY106.step=ev.name;if(ev.name==='done'&&ev.learned)beaIvoSay106('You can keep your feet now.',2000)}catch(_){}},{id:'bea-fight-step106',owner:'bea',order:106});

/* ---------- Originals barks (Jessie, 16 Nov 00:28 MST): no sword or fencing words.
   Settler fights keep the [STORY v105] pools. During an Originals fight the v105 bark
   hooks read these pools instead, then the old pools are put back. */
const BEA_BARKS106={
  fight:{
    fighter:['Come on, then.','Keep your feet.','Come in, then.','I will not ask twice.','Is that all of it?','Enough. Enough!','You started this.'],
    bystander:['Give them room.','Watch their feet.','They still have their feet.','Not in the door, not in the door.','Easy. It is a test.','Mind the children!','Stop it, both of you!','That one fights like a mule kicks.','Do not just stand there!'],
    hit:['Ah! That landed.','Oof!','Keep your feet!','Again!','That will mark.','Ow. Ow.'],
    peak:['They are both spent!','Neither will go down.','Somebody end it!','Look at them. Neither will stop.'],
    surrender:['They are done! Let them be.','They yielded. Leave it there.','Hands open. It is over.']},
  aftermath:{
    koCrowd:['Down. They are down.','Is {target} breathing?','Somebody get water.','Step back, give them air.','That was enough. That was more than enough.'],
    friend:['Who did this to {target}?','{target}! Can you hear me?','We look after our own here.'],
    wake:['Where… who put me down?','My head. Somebody will answer for this.','I am up. I am up. Do not touch me.','How long was I down?'],
    grudge:['I remember your face.','You and I are not finished.','I will not forget this. Neither will my house.','Walk carefully past my door.','Next time I will not be the one on the ground.'],
    win:['Go home. It is over.','Somebody help them up.','Well. That is settled, then.'],
    loss:['Stay down, steward.','Not so proud now.','Next time, think first.']}
};
function beaIsOriginal106(e){if(!e||e===P||!e.v)return false;if(e.v.native63||e.v.name===STORY106.ivo)return true;
  try{if(typeof groupOf==='function'&&groupOf(e)==='originals')return true}catch(_){}
  try{if(typeof ORIGINAL_AGES103!=='undefined'&&ORIGINAL_AGES103[e.v.name]!=null)return true}catch(_){}
  return false}
function beaFightOriginals106(ev){if(STORY106.live)return true;const a=typeof beaEnt105==='function'?beaEnt105(ev&&ev.attacker):null,d=typeof beaEnt105==='function'?beaEnt105(ev&&ev.defender||ev&&ev.listener||ev&&ev.victim):null;return beaIsOriginal106(a)||beaIsOriginal106(d)}
function beaOrigPools106(on){try{if(typeof BEA_BARKS105!=='object'||!BEA_BARKS105)return;
  if(on){if(STORY106._barks)return;const keep={};for(const k of['fight','aftermath']){keep[k]={};for(const p of Object.keys(BEA_BARKS106[k])){keep[k][p]=BEA_BARKS105[k][p];if(BEA_BARKS106[k][p])BEA_BARKS105[k][p]=BEA_BARKS106[k][p]}}STORY106._barks=keep;}
  else if(STORY106._barks){for(const k of Object.keys(STORY106._barks))for(const p of Object.keys(STORY106._barks[k]))BEA_BARKS105[k][p]=STORY106._barks[k][p];STORY106._barks=null;}
}catch(_){}}
function beaOrigPoolsFor106(ev){const want=beaFightOriginals106(ev);if(want)beaOrigPools106(true);else if(!STORY106.live)beaOrigPools106(false)}
HH.on('combat:start',function(ev){try{beaOrigPoolsFor106(ev)}catch(_){}},{id:'bea-orig-barks-on106',owner:'bea',order:-20});
HH.on('combat:end',function(ev){try{if(!STORY106.live)beaLater106(()=>beaOrigPools106(false),0,'barks')}catch(_){}},{id:'bea-orig-barks-off106',owner:'bea',order:200});
HH.on('ko:wake',function(ev){try{beaOrigPoolsFor106(ev)}catch(_){}},{id:'bea-orig-barks-wake106',owner:'bea',order:-20});

/* ---------- first night words, on Sol's night:* events ---------- */
const BEA_NIGHT106={
  knock:['Three knocks at Willa’s door.','A knock, then another, not in any hurry.','Someone tests the latch from the outside.'],
  voiceOther:['A wet voice at the door, and no name in it.'],
  open:['The door opens on a starving face that knows her name. Willa does not take her hand off the latch.'],
  wait:['You wait. The knocking learns no new name. Toward dawn it stops.'],
  fight:['You meet whatever is at the door. It fights like a person who has forgotten they can die.'],
  morning:{safe:'The first night passed. The doors we barred held. Something still knows Willa’s name.',
    breached:'A door gave in the night. In the morning the house was too quiet.',
    taken:'Someone is missing from the morning count. Nobody says the word Pale at the well.'},
  fray:{safe:'“The first night passed, and the doors we chose held. A voice at Willa Reed’s latch used a dead woman’s name. I have written the name. I have not written that it was her.”',
    breached:'“A door gave before morning. I have not written whose hand opened it from the outside.”',
    taken:'“The morning count is short by one. I will not write the landing’s word for what took them.”'}
};
function beaCap106(s,ms){if(!s)return;try{if(typeof caption==='function')caption(s)}catch(_){}try{if(typeof toast==='function')toast('bea-night106',s,ms||4200)}catch(_){}}
function beaMarkKnocker106(door){try{if(door&&door!=='willa')return;const k=CAMP70&&CAMP70.kin&&CAMP70.kin[0];if(!k||!k.threat)return;const e=(typeof foes69==='function'?foes69():[]).find(o=>o&&o.director69&&o.director69.id===k.threat);if(e)e._beaKnock105=1}catch(_){}}
HH.on('night:knock',function(ev){try{if(!ev)return;if(ev.door==='willa'&&ev.n===1){const p=BEA_NIGHT106.knock;beaCap106(p[((typeof dayCount==='number'?dayCount:1)+p.length)%p.length],3200)}}catch(_){}},{id:'bea-night-knock106',owner:'bea',order:106});
HH.on('night:voice',function(ev){try{if(!ev)return;beaMarkKnocker106(ev.door);if(ev.asSela){const line=(typeof c6Knock105==='function'?c6Knock105():null);if(line){const h=typeof campaignHome70==='function'?campaignHome70(0):null;beaCap106('A wet voice at '+(h&&h.name||'the door')+': “'+line+'”',5000)}}
  else beaCap106(BEA_NIGHT106.voiceOther[0],4000)}catch(_){}},{id:'bea-night-voice106',owner:'bea',order:106});
HH.on('night:choice',function(ev){try{if(!ev)return;const s=BEA_NIGHT106[ev.choice];if(s)beaCap106(s[0],5200)}catch(_){}},{id:'bea-night-choice106',owner:'bea',order:106});
HH.on('night:end',function(ev){try{const o=(ev&&ev.outcome)||'safe';const town=BEA_NIGHT106.morning[o]||BEA_NIGHT106.morning.safe;const fray=BEA_NIGHT106.fray[o]||BEA_NIGHT106.fray.safe;
  beaCap106(town,5200);beaLater106(()=>{try{beaCap106('FRAY TOMÁS: '+fray,7000)}catch(_){}},3000,'night')}catch(_){}},{id:'bea-night-end106',owner:'bea',order:106});

/* ---------- captions: overlay so caption105() serves v106 wording ----------
   Opening lines are brought in line with PLAN-v106 rows 1–8 and 18 (the new action beats).
   Shot tag 'sela-return' stays; the music tag for that shot is now knockerVisit. */
const CAPTIONS106={
  'ruts':'Castile, 1495. The wagons roll toward the port.',
  'stained-gold':'A hand turns the coin. The stain does not wash out.',
  'charter-thumb':'A thumb on the seal. The ink on his name is still wet.',
  'gil-share':'GIL — “You take the name, you take the debt. That was always the bit I liked least.”',
  'gil-share-f':'GIL — “You’ll need a hand to sign it. Names like this don’t fit every mouth.”',
  'gil-share-m':'GIL — “Walk like you were born with it. They draw faces from memory worse than they think.”',
  'sea-chest':'The lid comes down on the gold. The ship creaks around it.',
  'seven-hands':'Seven others sail with you.',
  'green-shoulder':'Valle de la Ceniza lies ahead. The charter still says no one lives here.',
  'name-taken':'You will walk under a dead man’s name.',
  'to-shore':'You come as steward, not as lord of this place.',
  'vale-lived':'People already live here.',
  'willa-door':'She is counting what you brought.',
  'willa-counts':'She is counting what you brought.',
  'boat-away':'They promised to return in a year.',
  'seven-ashore':'Seven came ashore with you. Every one of them knows what you carry.',
  'hand-off':'Willa Reed is waiting at her door. Interact to talk.',
  'landfall':'The boat grinds onto the shingle. Nobody on the beach is surprised.',
  'table-down':'Bowls go hand to hand. One place stays empty.',
  'extra-bowl':'One place is not for you.',
  'wet-coat':'She used to sit here.',
  'steam':'KELLAN FEN: “The count and the room should agree. They do not. Not tonight either.”',
  'supper-bowls':'Bowls go hand to hand. One place stays empty.',
  'latch-home':'Three logs, a hammer, and the latch drops home. Willa tries it twice.',
  'dark-door':'A hand on the outside of a dark door.',
  'treeline-kin':'Someone stands at the treeline. They only move when you look away.',
  'sela-return':'A thin figure on the path at dusk.',
  /* fight moments: no sword or fencing words; these cover Originals and settlers alike */
  'ko-fall':'They go down knees first. The crowd steps back.',
  'ko-wake':'They wake with dirt in their mouth and your face in their memory.',
  'surrender':'Hands open. Head down. What happens now is yours.'
};
try{if(typeof CAPTIONS105==='object'&&CAPTIONS105)Object.assign(CAPTIONS105,CAPTIONS106)}catch(_){}
/* v106 codex: transient dialogue and swapped bark pools are rebuilt for every new or loaded world. */
HH.on('startGame:before',function(){beaCancel106();beaOrigPools106(false);STORY106.live=0;STORY106.opened=0;STORY106.step=null;STORY106.after={}},{id:'bea-story106-reset',owner:'codex',order:-20000});
/* ===== [STORY v106] END ===== */
/* ===== [STORY v110] BEGIN · side quests, activities, discoveries, home, barks · bea ===== */
/* Grounded words for Sol's v110 activity/quest/journal ids and Mantecas's final sfx.* captions.
   All labels reach talkLabel105() through HH.filter('talk:label', ..., {owner:'bea', order:110}).
   {keys} comes from Sol's actKeys110 (already verb-inclusive); never hard-code pad/mouse buttons.
   Sela Reed is dead (C-6 option A): never a speaker or picker.
   Recast (Sol, 23 Nov): lost animal — Oren Clay (herder); boundary — Tobin Moss (The Reed House)
   vs Toma Fen (The Potter's House), Willa excluded; pack — Soren Moss; stone toss — Toma Fen;
   archery — Dara Wren. */

const BEA_BARKS110={
  last:{},
  state:{boundaryOutcome:'',lostOutcome:'',packOutcome:'',lastPlace:0,boundA:'',boundB:'',lostOwner:''},
  lostOwnerOpen:[
    'It slipped the ring before first light. Look toward the trees.',
    'I can keep the gate, but I cannot beat the woods and count the others at once.',
    'Check the mud along the ring; the hooves left marks.',
    'If you find it tangled in the scrub, take it easy. Do not rush it.',
    'Ask at the pen if you lose the trail. I will be watching the ones that stayed.'
  ],
  lostOwnerDone:[
    'It is settling back inside the ring now. That was good work.',
    'You brought it back in one piece. I owe you a quiet favour.',
    'The pen feels right again with it back inside the ring.',
    'I thought the scrub or worse had it. Thank you.'
  ],
  lostOwnerFail:[
    'Well. Better to hear it plainly than wait by an empty gate.',
    'We will make do without it. Thank you for looking all the same.',
    'A hard loss for the yard, though I know you tried.',
    'Nothing to mend there now. Best see to what is still standing.'
  ],
  lostNeighbour:[
    'Did you see hoof-prints leading off past the lane?',
    'A stray goat does not last long once dusk settles under the pines.',
    'They have been looking down the path all morning for that beast.',
    'Keep your voice low if you come up on it in the brush.',
    'Good on you for looking. Nobody here can spare a yard animal.'
  ],
  boundOpen:[
    'The posts did not walk across the grass on their own.',
    'Ask both houses before you touch a stake. People remember who listened.',
    'That line has been argued over since the rain softened the turf.',
    'A crooked post makes for long winter grudges.'
  ],
  boundOpenMossFen:[
    'The posts between The Reed House and The Potter’s House did not walk on their own.',
    'Ask both houses before you touch a stake. People remember who listened.',
    'That line between The Reed House and the kiln yard has been argued since the rain softened the turf.',
    'A crooked post makes for long winter grudges. A true joint would have held.'
  ],
  boundA:{
    compromise:[
      'A shared line is better than watching the yard from the window.',
      'Fair enough. Both doors can live with where the posts sit now.',
      'You heard us both out. That counts for more than a straight trench.',
      'I can live with the mark where it is, now we have both spoken.'
    ],
    labour:[
      'Solid work on those posts. It will hold through the wet weather.',
      'You put your own back into it instead of taking sides. Thank you.',
      'That fence sits truer than it has in a year.',
      'Good timber work. Neither of us can fault the line now.'
    ],
    sideA:[
      'You saw what was plain. The mark stays where it belongs.',
      'At last someone looked at the ground instead of listening to excuses.',
      'I will remember you stood by this house when it mattered.',
      'The line is settled on our side, and rightly so.'
    ],
    sideB:[
      'You gave away ground that was never in question.',
      'Do not expect a warm welcome at this door after that judgement.',
      'You called it their way without half a glance at how the post sits.',
      'We will keep our own counsel here from now on.'
    ]
  },
  boundAMoss:{
    compromise:[
      'A shared line is better than watching the yard from The Reed House window.',
      'Fair enough. Both doors can live with where the posts sit now.',
      'You heard us both out. That counts for more than a straight trench.',
      'I can live with the mark where it is, now the joint sits true enough.'
    ],
    labour:[
      'Solid work on those posts. A true joint will hold through the wet.',
      'You put your own back into it instead of taking sides. Thank you.',
      'That fence sits truer than it has in a year.',
      'Good timber work. Neither of us can fault the line now.'
    ],
    sideA:[
      'You saw what was plain from the ground. The mark stays where it belongs.',
      'At last someone looked at the joint instead of listening to excuses.',
      'I will remember you stood by The Reed House when it mattered.',
      'The line is settled on our side, and rightly so.'
    ],
    sideB:[
      'You gave away ground that was never in question.',
      'Do not expect a warm welcome at this door after that judgement.',
      'You called it their way without half a glance at how the post sits.',
      'We will keep our own counsel here from now on.'
    ]
  },
  boundB:{
    compromise:[
      'Not every inch I asked for, not every inch they claimed. That is fair.',
      'We can pass each other in the lane again without staring at the dirt.',
      'A steady way to settle it. Neither house got pushed out.',
      'I will keep my side clear if they keep theirs.'
    ],
    labour:[
      'You mended the posts yourself. Few would bother.',
      'Hard to stay sore over a fence you drove true with your own hands.',
      'That saved us a long winter of sour looks.',
      'Thank you for the labour. The yard looks cleaner for it.'
    ],
    sideA:[
      'You sided with them and left our yard short.',
      'Remember this the next time you ask a favour at this door.',
      'That line was pushed over, and you signed your name to it.',
      'We know where we stand with you now.'
    ],
    sideB:[
      'You saw it straight. The line belongs where you set it.',
      'Thank you for backing us. That post had crept for months.',
      'A fair eye. Our house will not forget it.',
      'They will leave our marker alone now.'
    ]
  },
  boundBFen:{
    compromise:[
      'Not every inch I asked for, not every inch they claimed. That is fair.',
      'We can pass each other in the lane again without staring at the dirt.',
      'A steady way to settle it. The kiln yard stays clear, and so does theirs.',
      'I will keep my side clear if they keep theirs.'
    ],
    labour:[
      'You mended the posts yourself. I trust work I have seen tested.',
      'Hard to stay sore over a fence you drove true with your own hands.',
      'That saved us a long winter of sour looks at The Potter’s House.',
      'Thank you for the labour. The clay yard is clear again.'
    ],
    sideA:[
      'You sided with them and left the kiln yard short.',
      'Remember this the next time you ask a favour at this door.',
      'That line was pushed over, and you signed your name to it.',
      'We know where we stand with you now.'
    ],
    sideB:[
      'You saw it straight. The line belongs where you set it.',
      'Thank you for backing us. That post had crept toward the kiln for months.',
      'A fair eye. The Potter’s House will not forget it.',
      'They will leave our marker alone now.'
    ]
  },
  boundNeighbour:{
    open:[
      'Two neighbours squabbling over two paces of turf, with woods like ours behind them.',
      'If they keep shouting over that fence, half the vale will take a side.',
      'Somebody ought to look at the posts before words turn sour.',
      'Neither house wants to yield an inch in front of the other.'
    ],
    fair:[
      'They stopped arguing over the fence, then. Quietest the lane has been all week.',
      'Good way to mend a boundary: listen first, then set the wood.',
      'Word travels fast when a steward settles things without making enemies.',
      'Both doors were open this morning. That is your doing.'
    ],
    sided:[
      'One house is pleased about the fence; the other barely nods in the lane.',
      'Picking a winner over a yard line always leaves one cold hearth behind.',
      'They stopped shouting, at least, though only one side looks content.',
      'Careful walking past the losing yard for a day or two.'
    ]
  },
  packOwner:[
    'I thought that pack was lost under the pines for good.',
    'Everything inside is still dry. You have my thanks, steward.',
    'A man needs his own cord and tally when he walks these trails.',
    'Good of you to bring it back instead of leaving it to the damp.'
  ],
  packWitness:[
    'I saw you open that pack and pocket what was inside.',
    'Someone left their gear under the trees, and you helped yourself.',
    'Do not pretend it was ownerless. Half the vale knows that stitching.',
    'People remember who keeps what another neighbour dropped in the woods.'
  ],
  tossRival:{
    win:[
      'Flat stone, clean wrist. You took that round.',
      'A clean skip at the end there. Hard to beat.',
      'You have an eye for the flat water today.',
      'Well thrown. Next time I will pick a better slate.'
    ],
    lose:[
      'Too steep off the fingers. Watch the water before you loose.',
      'You drowned it on the second hop. Try a flatter stone.',
      'Mine ran farther today. Up for another five throws?',
      'A heavier wrist skips once and sinks. Lighter next time.'
    ],
    tie:[
      'Even across five stones. That asks for a rematch.',
      'Neither of us had the better skip today.',
      'Dead level. Find five more flat ones and go again.',
      'We matched skip for skip. Fair enough.'
    ],
    best:[
      'Best mark I have seen down by this bank.',
      'Look at that run across the water — you beat your own record.',
      'That last stone seemed to forget to sink.',
      'Keep that throw in your wrist; you will not top it easily.'
    ],
    invite:[
      'Water is flat enough to count skips, if you want a match.',
      'Five stones apiece, whenever you want to test your wrist.',
      'Come down to the bank when you are ready for a proper toss.',
      'Let us see if your stones run straighter than mine.'
    ]
  },
  archeryRival:{
    win:[
      'You found the gold. I saw it the same as you did.',
      'Your count is the better one. I will not tidy that.',
      'A true round. Well shot.',
      'You earned the mark. The tally stands.'
    ],
    lose:[
      'The wind told the truth on your middle arrows.',
      'Close on the red, just shy of the gold.',
      'Mine sat nearer the gold this time. Another twelve will say more.',
      'I will keep this count. Come back when you want a true rematch.'
    ],
    tie:[
      'The same tally. Evenly matched, and I will leave it so.',
      'Nothing between us on the board. That is a true count.',
      'Twelve arrows apiece, and neither of us ahead.'
    ],
    best:[
      'Your best tally yet. That will stand until someone beats it fairly.',
      'A true personal best. I would rather see it written as it fell.'
    ],
    invite:[
      'Twelve arrows, if you want a true count, not an easy one.',
      'The Fair board is free, if your eye is ready.',
      'Say how you shoot, and leave room for the wind.',
      'Come and take twelve arrows. I will count them as they land.'
    ]
  },
  discNotes:[
    'A path remembered makes the woods a little less wide.',
    'Someone camped here in dry weather and never came back for their bundle.',
    'The old stone sits quiet in your hand. Keep it somewhere safe.'
  ]
};

function beaPick110(key,pool){
  if(!Array.isArray(pool)||!pool.length)return '';
  if(pool.length===1)return pool[0];
  const prev=BEA_BARKS110.last[key];
  let idx=((typeof dayCount==='number'?dayCount:1)*3+Object.keys(BEA_BARKS110.last).length)%pool.length;
  if(idx===prev)idx=(idx+1)%pool.length;
  BEA_BARKS110.last[key]=idx;
  return pool[idx];
}

function beaPackClue110(c){
  const name=(c&&c.name)||'';
  if(!name)return 'Follow the sign along the path';
  if(name==='Soren Moss')return 'Beside a snapped pine bough, a bell-rope knot and weathered tally marks name {name}.';
  if(name==='Ivo Reed')return 'Under a flat stone sits a length of dark brown door-cord and route tallies marked for {name}.';
  if(name==='Bram Vale')return 'A worn horse-strap clasp and road tally tucked in the moss belong to {name}.';
  return 'A stitched cord and scratched wooden tally further up the trail name {name}.';
}

function beaRememberFolk110(ctx){
  if(!ctx)return;
  if(ctx.nameA)BEA_BARKS110.state.boundA=ctx.nameA;
  if(ctx.nameB)BEA_BARKS110.state.boundB=ctx.nameB;
  if(ctx.name)BEA_BARKS110.state.lostOwner=ctx.name;
}
function beaBoundPair110(){
  const st=BEA_BARKS110.state;
  let a=st.boundA||'',b=st.boundB||'';
  if(!a||!b){
    try{
      const q=ACT110&&ACT110.quests&&ACT110.quests.boundary;
      if(q&&typeof act110ByUid==='function'&&typeof act110Name==='function'){
        a=a||act110Name(act110ByUid(q.a),'');
        b=b||act110Name(act110ByUid(q.b),'');
        if(a)st.boundA=a;if(b)st.boundB=b;
      }
    }catch(_){}
  }
  return {a,b};
}
function beaIsMossFen110(pair){
  pair=pair||beaBoundPair110();
  const n=new Set([pair.a,pair.b]);
  return n.has('Tobin Moss')&&n.has('Toma Fen');
}
function beaHearBound110(speaker){
  if(speaker==='Tobin Moss')return '“From the roof of The Reed House you can see it plain: that post has leaned a half-pace onto our yard. A joint that is not true only gets worse in the wet. Look at it yourself before you judge.”';
  if(speaker==='Toma Fen')return '“The line has crept toward the kiln yard at The Potter’s House. Frost heaves the sod, and somebody helped it along. If a line will not hold, I would rather know now.”';
  return '';
}
function beaBoundSide110(name){
  const o=BEA_BARKS110.state.boundaryOutcome||'';
  if(o==='compromise'||o==='labour')return 'fair';
  const pair=beaBoundPair110();
  if(o==='sideA')return name===pair.a?'pleased':name===pair.b?'sore':(o?'sided':'open');
  if(o==='sideB')return name===pair.b?'pleased':name===pair.a?'sore':(o?'sided':'open');
  if(pair.a||pair.b){
    try{
      const q=ACT110&&ACT110.quests&&ACT110.quests.boundary;
      if(q&&!q.outcome&&(name===pair.a||name===pair.b))return 'open';
    }catch(_){}
  }
  return o?'sided':'open';
}
function beaTossAsk110(c){
  const name=(c&&c.name)||'';
  if(name==='Toma Fen'){
    const side=beaBoundSide110('Toma Fen');
    if(side==='fair')return '“The posts are sitting quiet now. Water is flat enough to count skips, if you want a match.”';
    if(side==='sore')return '“I can be sharp about a fence and still throw a stone. Five skips, if you want them.”';
    if(side==='pleased')return '“The line is settled. Come, the water is better company than a yard post.”';
    if(side==='open'&&(BEA_BARKS110.state.boundA||BEA_BARKS110.state.boundB))return '“Leave the posts a while. Water is flat enough to count skips, if you want a match.”';
  }
  return '“Water is flat enough to count skips. Care to put five stones across it?”';
}
function beaTossInvite110(){
  const name='Toma Fen';
  /* Stone-toss rival is Toma; he can be prickly about the fence and still friendly at the water. */
  if(BEA_BARKS110.state.boundA===name||BEA_BARKS110.state.boundB===name||beaBoundPair110().a===name||beaBoundPair110().b===name){
    const side=beaBoundSide110(name);
    if(side==='fair')return beaPick110('tossInviteFair',[
      'The posts are sitting quiet. Water is flat enough to count skips, if you want a match.',
      'Fence is settled. Come down to the bank when you want a proper toss.',
      'I can leave a yard line alone and still read the water.'
    ]);
    if(side==='sore')return beaPick110('tossInviteSore',[
      'I can be sharp about a fence and still throw a stone. Five skips, if you want them.',
      'The water does not care where the posts sit. Come if you still want a match.',
      'Leave the yard line at the houses. The bank is friendlier today.'
    ]);
    if(side==='pleased')return beaPick110('tossInvitePleased',[
      'The line is settled. Come, the water is better company than a yard post.',
      'Five stones apiece — a cleaner argument than a fence.',
      'I will not re-argue the posts. I will argue the skips, if you like.'
    ]);
    if(side==='open')return beaPick110('tossInviteOpen',[
      'Leave the posts a while. Water is flat enough to count skips.',
      'The fence can wait. Five stones apiece, if you want them.',
      'Come down to the bank. The water is a fairer judge than a leaning post.'
    ]);
  }
  return beaPick110('tossRival',BEA_BARKS110.tossRival.invite);
}

const BEA_LABELS110={
  /* ---- 1. Missing animal ---- */
  'quest.lostAnimal.talk':'Ask about the missing goat',
  'quest.lostAnimal.offer':c=>(c&&c.name==='Oren Clay')?'“It slipped the ring before first light. I can count the others at the pen, but I cannot beat the woods and keep the gate. Will you bring it back?”':'“My yard goat slipped out before dawn. Last anyone saw of it, it was heading into the trees. Will you help bring it back?”',
  'quest.lostAnimal.accept':'I will look for it.',
  'quest.lostAnimal.refuse':'Not just now.',
  'quest.lostAnimal.lastSeen':c=>(c&&c.name==='Oren Clay')?'The hoof-marks start at {name}’s pen and turn toward the woods.':'The hoof-marks start beside {name}’s yard and turn toward the woods.',
  'quest.lostAnimal.trail':'Scuff marks and broken twigs lead deeper under the trees.',
  'quest.lostAnimal.found':'The goat is tangled in the brush — frightened, not hurt.',
  'quest.lostAnimal.calm':'Approach the goat quietly',
  'quest.lostAnimal.needFood':'You have no food to coax it, so move slowly and give it time to settle.',
  'quest.lostAnimal.lead':c=>(c&&c.name==='Oren Clay')?'It is calm enough to follow now. Walk it steadily back to {name}’s pen.':'It is calm enough to follow now. Walk it steadily back to {name}’s yard.',
  'quest.lostAnimal.home':c=>(c&&c.name==='Oren Clay')?'You lead the goat back through the gate of {name}’s pen. It shakes itself and stays inside the ring.':(c&&c.name)?'You lead the goat back into {name}’s yard. It shakes itself and stays by the wall.':'Bring the goat back to its owner',
  'quest.lostAnimal.reward':c=>(c&&c.name==='Oren Clay')?'{name} presses two loaves of bread into your hands. “The ring is quieter with it back. I will not forget who walked the woods for it.”':'{name} presses two loaves of bread into your hands. “I will not forget who walked the woods for it.”',
  'quest.lostAnimal.failed':c=>(c&&c.name)?'The goat is lost for good. You tell {name} plainly what happened.':'Tell them what happened to the goat',
  'quest.lostAnimal.impossible':'{name} is gone. There is nobody left at that pen to take the animal back.',
  'quest.lostAnimal.bark.owner':()=>beaPick110('lostOwner',BEA_BARKS110.state.lostOutcome==='returned'?BEA_BARKS110.lostOwnerDone:BEA_BARKS110.state.lostOutcome==='failed'?BEA_BARKS110.lostOwnerFail:BEA_BARKS110.lostOwnerOpen),
  'quest.lostAnimal.bark.neighbour':()=>beaPick110('lostNeighbour',BEA_BARKS110.lostNeighbour),
  'journal.lostAnimal.offer':c=>(c&&c.name==='Oren Clay')?'{name} asked you to look for a goat that slipped his pen and headed into the woods.':'{name} asked you to look for a missing yard goat toward the woods.',
  'journal.lostAnimal.trail':c=>(c&&c.name==='Oren Clay')?'You picked up the goat’s trail leading off from {name}’s pen.':'You picked up the goat’s trail leading off from {name}’s yard.',
  'journal.lostAnimal.found':'You found {name}’s goat caught in the woodland brush.',
  'journal.lostAnimal.returned':c=>(c&&c.name==='Oren Clay')?'You calmed {name}’s goat and led it safely back to its pen.':'You calmed {name}’s goat and led it safely back to its yard.',
  'journal.lostAnimal.failed':'The missing goat could not be brought back.',
  'journal.lostAnimal.impossible':'The goat’s owner is gone; no one remained to receive it.',

  /* ---- 2. Disputed boundary (three-choice talk with distinct outcomes) ---- */
  'quest.boundary.talk':c=>(c&&c.nameB)?'Hear {nameB}’s side':'Ask about the yard boundary',
  'quest.boundary.offer':c=>{beaRememberFolk110(c);return beaIsMossFen110({a:(c&&c.nameA)||'',b:(c&&c.nameB)||''})?'{nameA} and {nameB} are at odds over the posts between The Reed House and The Potter’s House. Neither will give way without a witness. Will you hear them both out?':'{nameA} and {nameB} are at odds over the posts between their yards. Neither will give way without a witness. Will you hear them both out?'},
  'quest.boundary.goHear':'Hear {nameA} first, then {nameB}, then look at the boundary posts.',
  'quest.boundary.hearA':c=>{beaRememberFolk110(c);return beaHearBound110((c&&c.nameA)||'')||'“That post stood along the ditch before the ship ever came. Now the grass is worn half a pace onto my side. Look at it yourself before you judge.”'},
  'quest.boundary.hearB':c=>{beaRememberFolk110(c);return beaHearBound110((c&&c.nameB)||'')||'“Frost heaves the sod every winter, and somebody helped it along. The line creeps toward my wall a little more each season.”'},
  'quest.boundary.inspect':c=>beaIsMossFen110({a:(c&&c.nameA)||'',b:(c&&c.nameB)||''})?'Look closely at the worn posts between The Reed House and The Potter’s House.':(c&&c.nameA)?'Look closely at the worn boundary posts between {nameA} and {nameB}.':'Inspect the boundary posts',
  'quest.boundary.choice.understand':'Hear both houses out and mark a fair line you can all live with.',
  'quest.boundary.choice.practical':'Offer wood and your own hands to reset the posts true.',
  'quest.boundary.choice.pressure':'Put your weight behind one neighbour and settle the line.',
  'quest.boundary.reply.understand':'You trace the old turf line with both of them watching until neither feels pushed off their ground.',
  'quest.boundary.reply.practical':'You take up mallet and timber and drive the leaning posts straight without asking coin or ground from either.',
  'quest.boundary.reply.pressure':'Both houses go quiet and wait to see which yard you mean to favour.',
  'quest.boundary.pickA':'Back {nameA}’s reading of the line.',
  'quest.boundary.pickB':'Back {nameB}’s reading of the line.',
  'quest.boundary.reply.compromise':c=>beaIsMossFen110({a:(c&&c.nameA)||'',b:(c&&c.nameB)||''})?'A shared mark stands between The Reed House and The Potter’s House. {nameA} and {nameB} both keep their ground and remember you listened.':'A shared mark stands between the yards. {nameA} and {nameB} both keep their ground and remember you listened.',
  'quest.boundary.reply.labour':c=>beaIsMossFen110({a:(c&&c.nameA)||'',b:(c&&c.nameB)||''})?'You mend the fence posts yourself. The Reed House and The Potter’s House owe each other nothing, and both remember the labour.':'You mend the fence posts yourself. Neither house owes the other, and both remember the labour.',
  'quest.boundary.reply.sideA':'The marker stays set in {nameA}’s favour. {nameA} nods in thanks; {nameB} shuts their door without a word.',
  'quest.boundary.reply.sideB':'The marker stays set in {nameB}’s favour. {nameB} nods in thanks; {nameA} turns back to their hearth.',
  'quest.boundary.reply.impossible':'One of the households is gone. There is no boundary dispute left to settle between them.',
  'quest.boundary.bark.a':()=>{const o=BEA_BARKS110.state.boundaryOutcome;const pair=beaBoundPair110();const pool=(pair.a==='Tobin Moss'&&BEA_BARKS110.boundAMoss[o])?BEA_BARKS110.boundAMoss[o]:(BEA_BARKS110.boundA[o]||(beaIsMossFen110(pair)?BEA_BARKS110.boundOpenMossFen:BEA_BARKS110.boundOpen));return beaPick110('boundA.'+(pair.a||'')+'.'+(o||'open'),pool)},
  'quest.boundary.bark.b':()=>{const o=BEA_BARKS110.state.boundaryOutcome;const pair=beaBoundPair110();const pool=(pair.b==='Toma Fen'&&BEA_BARKS110.boundBFen[o])?BEA_BARKS110.boundBFen[o]:(BEA_BARKS110.boundB[o]||(beaIsMossFen110(pair)?BEA_BARKS110.boundOpenMossFen:BEA_BARKS110.boundOpen));return beaPick110('boundB.'+(pair.b||'')+'.'+(o||'open'),pool)},
  'quest.boundary.bark.neighbour':()=>{const o=BEA_BARKS110.state.boundaryOutcome;const k=(o==='compromise'||o==='labour')?'fair':(o==='sideA'||o==='sideB')?'sided':'open';const pool=(k==='open'&&beaIsMossFen110())?BEA_BARKS110.boundOpenMossFen:BEA_BARKS110.boundNeighbour[k];return beaPick110('boundN.'+k+(beaIsMossFen110()?'MF':''),pool)},
  'journal.boundary.offer':'{nameA} and {nameB} asked you to look into the disputed posts between their yards.',
  'journal.boundary.inspect':'You examined the leaning posts between {nameA} and {nameB}.',
  'journal.boundary.compromise':'You heard both {nameA} and {nameB} out and settled on a shared boundary.',
  'journal.boundary.labour':'You mended the boundary posts between {nameA} and {nameB} with your own labour.',
  'journal.boundary.sideA':'You backed {nameA} over {nameB} in the yard boundary dispute.',
  'journal.boundary.sideB':'You backed {nameB} over {nameA} in the yard boundary dispute.',
  'journal.boundary.impossible':'One household was gone before the boundary dispute could be settled.',

  /* ---- 3. Abandoned pack ---- */
  'quest.pack.find':c=>(c&&c.name)?'A stitched hide pack rests beneath the pines, lashed tight and still dry inside.':'Examine the abandoned pack',
  'quest.pack.inspect':'Inside are neatly rolled cord, dry rations, and trail tallies — the gear of someone who knows these woods well.',
  'quest.pack.clue':c=>beaPackClue110(c),
  'quest.pack.choice.return':c=>(c&&c.name)?'Take the pack back to {name}.':'Return the abandoned pack',
  'quest.pack.choice.keep':'Keep what is inside the pack for yourself.',
  'quest.pack.choice.investigate':'Search further up the path for who left it.',
  'quest.pack.reply.return':'You hand the pack back to {name}. “Everything is still lashed tight. Take this share for bringing it out of the damp.”',
  'quest.pack.reply.keep':'You pocket the supplies and leave the empty hide in the brush. Nobody is in sight among the trees.',
  'quest.pack.reply.keepWitness':'You take the supplies for yourself — and catch a neighbour watching from between the trunks.',
  'quest.pack.reply.investigate':'Fresh boot-prints and a snapped twig run further up the ridge. Follow them to be sure whose pack this is.',
  'quest.pack.reply.impossible':'{name} is gone from the vale. There is nobody left to return the pack to; what remains is yours if you choose to take it.',
  'quest.pack.bark.owner':()=>beaPick110('packOwner',BEA_BARKS110.packOwner),
  'quest.pack.bark.witness':()=>beaPick110('packWitness',BEA_BARKS110.packWitness),
  'journal.pack.find':'You found an abandoned pack tucked beneath the pines.',
  'journal.pack.clue':'A sign along the trail pointed to {name} as the pack’s owner.',
  'journal.pack.returned':'You returned the abandoned pack to {name}.',
  'journal.pack.kept':'You kept the contents of the abandoned pack unseen.',
  'journal.pack.keptWitnessed':'You kept the abandoned pack’s contents, and a witness saw you.',
  'journal.pack.impossible':'The pack’s owner is gone; returning it is no longer possible.',

  /* ---- 4. Stone toss & Archery ---- */
  'act.stoneToss.use':'Skip stones',
  'act.stoneToss.practice':'Practice alone at the bank',
  'act.stoneToss.challenge':c=>(c&&c.name)?'Challenge {name} to skip stones':'Challenge them to skip stones',
  'act.stoneToss.throw':'{keys} to send a flat stone across the water.',
  'act.stoneToss.land':c=>(c&&Number(c.n)===1)?'One clean skip · {score} points.':'{n} skips across the water · {score} points.',
  'act.stoneToss.win':'You take the match from {name} · {score} against {n}.',
  'act.stoneToss.lose':'{name} takes the bank · {n} against your {score}.',
  'act.stoneToss.tie':'Even with {name} · {score} apiece.',
  'act.stoneToss.best':'A new personal best: {best} points.',
  'act.stoneToss.rivalAsk':c=>beaTossAsk110(c),
  'act.stoneToss.rivalReply':'“Five stones apiece. Let us see who reads the water.”',
  'act.stoneToss.bark.rival':()=>beaTossInvite110(),
  'journal.stoneToss.best':'Your best mark skipping stones at the water is {best}.',

  'act.archery.use':'Hearth Fair · Archery',
  'act.archery.practice':'Shoot a solo round',
  'act.archery.challenge':c=>(c&&c.name)?'Challenge {name} at the Fair':'Challenge them at the Hearth Fair',
  'act.archery.draw':'{keys} the bowstring.',
  'act.archery.release':'{keys} the arrow.',
  'act.archery.hit':'{ring} · {n} points.',
  'act.archery.miss':'Wide of the target.',
  'act.archery.win':'You out-shot {name} · {score} against {n}.',
  'act.archery.lose':'{name} holds the Fair board · {n} against your {score}.',
  'act.archery.tie':'Even with {name} · {score} apiece.',
  'act.archery.best':'A new personal best at the Fair: {best}.',
  'act.archery.rivalAsk':c=>(c&&c.name==='Dara Wren')?'Dara tests the string with a careful thumb. “Twelve arrows. Let us see whose eye is true, not whose talk is easy.”':'“Twelve arrows at the Fair, if you want a true count.”',
  'act.archery.rivalReply':'“Twelve arrows. Count them as they land.”',
  'act.archery.bark.rival':()=>beaPick110('archInvite',BEA_BARKS110.archeryRival.invite),

  /* ---- 5. Discoveries ---- */
  'disc.shortcut.find':'A narrow cut packed hard through the pines',
  'disc.shortcut.inspect':'The brush is parted cleanly here — an old pathfinder’s cut linking the lane to the woods edge without climbing the ridge.',
  'disc.shortcut.payoff':'Remember this cut for a quicker walk',
  'journal.disc.shortcut':'You found a worn shortcut along the edge of the woods.',
  'disc.camp.find':'A cold fire-ring beneath a fallen wool cloak',
  'disc.camp.inspect':'Whoever camped here banked the ash carefully and stowed a small bundle of dry berries and cordage before moving on.',
  'disc.camp.payoff':'Take the modest bundle left behind',
  'journal.disc.camp':'You found an old camp in the trees and gathered the spare supplies left there.',
  'disc.story.find':'A quiet ring of smooth, carved stones',
  'disc.story.inspect':'Older hands shaped these to stand at a hearth — the island’s Keeping, long before any ship arrived. One small carved stone sits loose by the moss.',
  'disc.story.payoff':'Carry the small carved stone home for your shelf',
  'journal.disc.story':'You found a ring of carved kept stones in the woods and brought a small one home.',

  /* ---- 6. Home storage, display & notebook ---- */
  'home.store.use':'Store supplies in this house',
  'home.display.use':'Look at the shelf of finds',
  'home.display.place':c=>(c&&c.item)?'You set {item} on the shelf where the hearth light reaches it.':'Place a find on the shelf',
  'home.display.look':'Finds on your shelf: {item}.',
  'home.display.empty':'The shelf is bare. Small things brought back from the woods can rest here.',
  'journal.home.display':'You placed {item} on the shelf at home.',
  'act110.notes':'Activity notes',

  /* ---- 7. Subtitles for Mantecas's final sfx.* caption list (GROK-v110.md) ---- */
  'sfx.match.win':'A short, bright tune — a win',
  'sfx.match.lose':'A falling tune — a loss',
  'sfx.match.tie':'Two matching notes — a tie',
  'sfx.match.best':'A rising flourish — a new best',
  'sfx.disc.shortcut':'An open, rising tune — a way through',
  'sfx.disc.camp':'Warm strings and wood — something left behind',
  'sfx.disc.story':'A low drone and a bell — the old stones',
  'sfx.quest.step':'A soft note — the next step',
  'sfx.quest.impossible':'A single low bell',
  'sfx.animal.call':'A goat bleats nearby',
  'sfx.animal.frightened':'A frightened goat cries out',
  'sfx.animal.calm':'The goat settles',
  'sfx.lostAnimal.returned':'A goat bell by the home pen',
  'sfx.lostAnimal.failed':'A low, falling tune',
  'sfx.boundary.post':'A loose post creaks',
  'sfx.boundary.compromise':'Two tunes meet on one note',
  'sfx.boundary.labour':'Hammering, then a settled chord',
  'sfx.boundary.side':'One tune resolves; one note hangs on',
  'sfx.pack.find':'Something heavy shifts in the brush',
  'sfx.pack.returned':'A pack handed over; a warm tune',
  'sfx.pack.kept':'A pack shouldered; a quiet falling tune',
  'sfx.pack.witness':'A low drone — someone saw'
};

function beaOwn110(id,c){
  let v=BEA_LABELS110[id];
  if(typeof v==='function')v=v(c||{});
  return v==null?null:String(v);
}

HH.on('talk:label',function(label,id,ctx){
  try{beaRememberFolk110(ctx)}catch(_){}
  const v=beaOwn110(id,ctx);
  return v==null?label:v;
},{id:'bea-talk-label110',owner:'bea',order:110});

/* Ambient reactions on Sol's v110 activity hooks (quiet, non-repeating, never over menus or fights). */
function beaNearby110(radius,exclude){
  try{
    if(typeof villagers!=='function'||typeof P==='undefined')return null;
    const ex=new Set(exclude||[]);
    let best=null,bd=radius||14;
    for(const e of villagers()){
      if(!e||!e.v||e.dead||e.hidden||e.v.captive||e.v.sleeping||e.v.name==='Sela Reed'||ex.has(e))continue;
      if((e.v.age??30)<18)continue;
      const d=Math.hypot(e.x-P.x,e.z-P.z);
      if(d<bd){bd=d;best=e}
    }
    return best;
  }catch(_){return null}
}
function beaSaySoon110(e,line,ms){
  if(!e||!line)return;
  const g=typeof startGeneration105==='number'?startGeneration105:0;
  setTimeout(()=>{
    try{
      if(typeof startGeneration105==='number'&&startGeneration105!==g)return;
      if(!running||inMenu||bmOn||IN.on||e.dead||e.hidden)return;
      if(typeof FIGHT106!=='undefined'&&FIGHT106.on)return;
      if(typeof npcSay==='function')npcSay(e,line,ms||3400);
    }catch(_){}
  },700);
}

HH.on('quest:end',function(ev){
  try{
    if(!ev||!ev.id)return;
    if(ev.id==='quest.boundary'){
      BEA_BARKS110.state.boundaryOutcome=ev.outcome||'';
      try{beaBoundPair110()}catch(_){}
      const w=beaNearby110(16);
      if(w){
        const k=(ev.outcome==='compromise'||ev.outcome==='labour')?'fair':'sided';
        beaSaySoon110(w,beaPick110('boundN.'+k,BEA_BARKS110.boundNeighbour[k]),3600);
      }
    }else if(ev.id==='quest.lostAnimal'){
      BEA_BARKS110.state.lostOutcome=ev.outcome||'';
      const w=beaNearby110(16);
      if(w&&ev.outcome==='returned')beaSaySoon110(w,beaPick110('lostNeighbour',BEA_BARKS110.lostNeighbour),3400);
    }else if(ev.id==='quest.pack'){
      BEA_BARKS110.state.packOutcome=ev.outcome||'';
      if(ev.outcome==='keptWitnessed'){
        const w=beaNearby110(18);
        if(w)beaSaySoon110(w,beaPick110('packWitness',BEA_BARKS110.packWitness),3800);
      }
    }
  }catch(_){}
},{id:'bea-quest-end110',owner:'bea',order:110});

HH.on('match:end',function(ev){
  try{
    if(!ev||!ev.rival)return;
    const idNum=String(ev.rival).startsWith('uid:')?Number(String(ev.rival).slice(4)):0;
    const rival=(idNum&&typeof actor69==='function'?actor69(idNum):null)||beaNearby110(14);
    if(!rival||!rival.v)return;
    const r=ev.result||'';
    if(ev.kind==='toss'){
      const p=BEA_BARKS110.tossRival[r]||BEA_BARKS110.tossRival.invite;
      beaSaySoon110(rival,beaPick110('toss.'+r,p),3400);
    }else if(ev.kind==='archery'){
      const key=r==='win'?'win':r==='lose'?'lose':r==='tie'?'tie':'best';
      const p=BEA_BARKS110.archeryRival[key]||BEA_BARKS110.archeryRival.win;
      beaSaySoon110(rival,beaPick110('arch.'+key,p),3600);
    }
  }catch(_){}
},{id:'bea-match-end110',owner:'bea',order:110});

HH.on('place:enter',function(ev){
  try{
    if(!ev||!ev.id||!running||inMenu||bmOn)return;
    const now=Date.now();
    if(now-BEA_BARKS110.state.lastPlace<18000)return;
    if(ev.id==='site.lostAnimal.trail'||ev.id==='site.boundary'){
      const w=beaNearby110(12);
      if(!w)return;
      BEA_BARKS110.state.lastPlace=now;
      const line=ev.id==='site.lostAnimal.trail'
        ?beaPick110('lostNeighbour',BEA_BARKS110.lostNeighbour)
        :beaPick110('boundOpen',beaIsMossFen110()?BEA_BARKS110.boundOpenMossFen:BEA_BARKS110.boundOpen);
      beaSaySoon110(w,line,3200);
    }
  }catch(_){}
},{id:'bea-place-enter110',owner:'bea',order:110});

HH.on('startGame:before',function(){
  BEA_BARKS110.last={};
  BEA_BARKS110.state={boundaryOutcome:'',lostOutcome:'',packOutcome:'',lastPlace:0,boundA:'',boundB:'',lostOwner:''};
},{id:'bea-story110-reset',owner:'bea',order:110});
/* ===== [STORY v110] END · bea ===== */


