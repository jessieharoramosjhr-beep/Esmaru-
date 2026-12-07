/* ===================== [PLANT LIFE] wind, seed spread, grazing =====================
   Species wind in the existing instanced plant shader, and a daily dispersal pass.
   Rules live in plant-life.js (PlantLifeRules) so they can be tested without WebGL.
   Native species are not replaced. Introduced plants only appear as offspring of plants already in the world.
   Saves: optional field plantLife11. Missing on old saves, which load unchanged. */
const PLR = typeof PlantLifeRules !== 'undefined' ? PlantLifeRules : null;
const PL = { ecoDay: 0, seq: 1, rec: [], hold: [], ready: false, loaded: false, btn: null, near: null, shader: false, loc: null, note: '', grid: null };
const PL_TREE = { islpine: 'islpine', laurel: 'laurel', heath: 'heath', dragon: 'dragon', dragonold: 'dragon', palm119: 'palm', sabina119: 'sabina' };
const PL_PLANT = { cardon: 'cardon', tabaiba: 'tabaiba', rush: 'rush', bracken: 'bracken', palm: 'palm', sabina: 'sabina', pine: 'islpine', laurel: 'laurel', heath: 'heath', dragon: 'dragon', tajinaste: 'tajinaste', fig: 'fig', olive: 'olive', vine: 'vine' };
const PL_CROP = { wheat: 'darnel', olive: 'olive', vine: 'vine', fig: 'fig' };
const PL_MESH = { islpine: ['pine82', 10], laurel: ['drag82laur', 7], heath: ['drag82heath', 4.4], dragon: ['drag82', 5.2], palm: ['drag82palm', 10.5], sabina: ['drag82sab', 3.6], cardon: ['card119', 2], tabaiba: ['tab119', .9], rush: ['rush119', 1.3], bracken: ['brack119', 1.1], tajinaste: ['taj9', 2.8], fig: ['fig9', 2.6], olive: ['olive119', 3], vine: ['vine119', 1.5], darnel: ['wheatc119', 1.2] };
function plWindKey(name) {
  const n = String(name || '').replace(/[LM]$/, '');
  if (/^dragold/.test(n) || /pdate/.test(n)) return 'dragonold';
  if (/^pine82/.test(n)) return 'islpine';
  if (/drag82palm/.test(n)) return 'palm';
  if (/drag82sab/.test(n)) return 'sabina';
  if (/drag82laur/.test(n)) return 'laurel';
  if (/drag82heath/.test(n)) return 'heath';
  if (/^drag82/.test(n)) return 'dragon';
  if (/^card119/.test(n)) return 'cardon';
  if (/^tab119/.test(n)) return 'tabaiba';
  if (/^rush/.test(n)) return 'rush';
  if (/^brack|^fern820/.test(n)) return 'bracken';
  if (/^orch/.test(n)) return 'orchil';
  if (/^olive/.test(n)) return 'olive';
  if (/^vine/.test(n)) return 'vine';
  if (/^wheat|^darnel/.test(n)) return 'cereal';
  if (/^cane/.test(n)) return 'cane';
  if (/^cabb/.test(n)) return 'cabbage';
  if (/^onion/.test(n)) return 'onion';
  if (/^fig/.test(n)) return 'fig';
  if (/^taj9/.test(n)) return 'tajinaste';
  if (/^alm/.test(n)) return 'almond';
  if (/^shrub82/.test(n)) return 'shrub';
  if (/^broom/.test(n)) return 'broom';
  if (/^tuft82|^flw82|^edge/.test(n)) return 'grass';
  if (/^eu3/.test(n)) return 'broadleaf';
  return null;
}
/* Birch and willow already use the whippy leaf mesh, spruce the stiff cone, broadleaf crowns one shared mesh. */
try { if (typeof IB !== 'undefined' && IB.sw) { IB.sw.leafW = 2.4; IB.sw.cone = .34; IB.sw.branch = .16; IB.sw.crown = .92; } } catch (_) {}
function plHex(h) { const n = parseInt(String(h || '#888').slice(1), 16) || 0x888888; const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, m = Math.max(r, g, b, .2); return [r / m, g / m, b / m]; }
{ const old = mkProg; mkProg = function (vs, fs) {
  if (PLR && typeof vs === 'string' && vs.indexOf('uTime,uSway,uShW') >= 0 && vs.indexOf('uTime*1.1') >= 0 && vs.indexOf('uWn9') < 0) {
    if (vs.indexOf('precision') < 0) vs = 'precision mediump float;' + vs;
    vs = vs.replace('uniform float uTime,uSway,uShW;', 'uniform float uTime,uSway,uShW,uAmp9,uHn9;uniform vec4 uWn9,uLf9,uFx9;uniform vec3 uPal9;');
    vs = vs.replace('varying vec2 vShU;', 'varying vec2 vShU;varying float vLf;');
    vs = vs.replace('void main(){float c=cos(iA.w)', 'void main(){vLf=0.;float c=cos(iA.w)');
    const gust = vs.indexOf('float g1=sin(dot(iA.xz,vec2(.19,.12))-uTime*1.6)') >= 0;
    const from = gust
      ? 'float h=max(q.y,0.);float g1=sin(dot(iA.xz,vec2(.19,.12))-uTime*1.6);float gu=smoothstep(-.1,1.,g1)*(.65+.35*sin(uTime*.31+iA.x*.04));float sw=(sin(uTime*1.1+iA.x*.37+iA.z*.23)*.65+.3*sin(uTime*2.3+iA.z*.5)+gu*1.25)*h*h*uSway;wp.x+=sw*.6;wp.z+=sw*.4;'
      : 'float h=max(q.y,0.);float sw=(sin(uTime*1.1+iA.x*.37+iA.z*.23)+.35*sin(uTime*2.3+iA.z*.5))*h*h*uSway;wp.x+=sw*.6;wp.z+=sw*.4;';
    /* Shared gust, then trunk, branch, twig and leaf, each with its own stiffness and phase.
       uWn9 = freq, gust, flutter, trunk exp. uLf9 = phase, recoil, leaf scale, dry-season cut.
       uFx9.w is graphics quality (0 phone, 1 default, 2 high). */
    const to = 'float h=max(q.y,0.);float fq=max(uWn9.x,.12);float ph0=uLf9.x;float g1=sin(dot(iA.xz,vec2(.19,.12))-uTime*1.35*fq+ph0);float gu=smoothstep(-.2,1.,g1)*(.5+.5*sin(uTime*.29*fq+iA.x*.05+ph0));float frac=clamp(h/max(uHn9*max(iB.y,.05),.05),0.,1.35);float stiff=clamp(uWn9.w,.45,4.6);float qv=clamp(uFx9.w,0.,2.);float grn=smoothstep(.012,.1,aCol.g-max(aCol.r*.92,aCol.b));float trunk=pow(max(frac,.001),stiff)*sin(uTime*.68*fq+ph0+iA.x*.11);float branch=pow(max(frac,.001),max(stiff*.62,.95))*sin(uTime*1.22*fq+ph0+aPos.x*1.6+aPos.z*.9+1.2);float twig=pow(max(frac,.001),max(stiff*.42,.75))*sin(uTime*2.05*fq+aPos.x*3.4+aPos.z*2.6+ph0);float fl=sin(uTime*(5.1+fq*2.2)+aPos.x*13.+aPos.z*9.+iA.z+ph0)*grn;float fl2=qv>.5?sin(uTime*(8.8+fq*2.6)+aPos.y*16.+aPos.x*5.5)*grn:0.;float flex=(trunk*.5+branch*.9+twig*(.28+.22*qv))*(.5+gu*uWn9.y);flex*=mix(1.,.6+.75*smoothstep(-.15,.85,gu),clamp(uLf9.y,0.,1.));float leaf=(fl+.5*fl2)*uWn9.z*uLf9.z*(.35+gu*1.35)*mix(1.,.3,clamp(uLf9.w,0.,1.));vec2 wd=normalize(vec2(-.72,.68));vec2 side=vec2(wd.y,-wd.x);float amp=uAmp9*max(iB.y,.12);float tor=uLf9.y*sin(uTime*.85*fq+aPos.x*2.+ph0)*frac*frac;wp.xz+=wd*(flex*amp+leaf)+side*(tor*amp*.35+leaf*.22);wp.y-=abs(flex)*amp*uLf9.y*.2*frac;vec3 sdir=length(uSun.xyz)>.1?normalize(uSun.xyz):normalize(vec3(.45,.75,.35));vLf=grn*pow(max(dot(normalize(uCam-wp),sdir),0.),1.15);';
    if (vs.indexOf(from) >= 0) { vs = vs.replace(from, to); PL.shader = true; }
    if (typeof fs === 'string' && fs.indexOf('gl_FragColor=vec4(post(vC*lit,vD),1.);') >= 0 && fs.indexOf('uFx9') < 0 && fs.indexOf('uShK') >= 0) {
      fs = fs.replace('varying vec2 vShU;', 'varying vec2 vShU;varying float vLf;uniform vec4 uFx9;uniform vec3 uPal9;');
      fs = fs.replace('vec3 lit=(max(uSkyCol*uSkyLevel*vSun*(1.-shv),vec3(.80,.88,1.)*uAmb*(1.-shv*.35))+vec3(1.,.74,.44)*vBl)*vS;gl_FragColor=vec4(post(vC*lit,vD),1.);',
        'vec3 lit=(max(uSkyCol*uSkyLevel*vSun*(1.-shv),vec3(.80,.88,1.)*uAmb*(1.-shv*.35))+vec3(1.,.74,.44)*vBl)*vS;float leaf=clamp(vLf,0.,1.);vec3 col=vC*lit;col+=vec3(.22,.5,.16)*leaf*uFx9.x;col+=vec3(.7,.78,.5)*smoothstep(.45,.92,1.-vS)*leaf*uFx9.y;col=mix(col,col*uPal9,.14*uFx9.z);gl_FragColor=vec4(post(col,vD),1.);');
    }
  }
  return old.call(this, vs, fs);
}; }
{ const old = ib82Mesh; ib82Mesh = function (name) {
  const m = old.apply(this, arguments);
  try {
    if (!PLR || !PL.shader || !F119.inFlush || !IB82.prog || !IB82.prog.p) return m;
    const p = IB82.prog.p;
    if (!PL.loc || PL.loc.p !== p) PL.loc = { p, amp: gl.getUniformLocation(p, 'uAmp9'), hn: gl.getUniformLocation(p, 'uHn9'), wn: gl.getUniformLocation(p, 'uWn9'), lf: gl.getUniformLocation(p, 'uLf9'), fx: gl.getUniformLocation(p, 'uFx9'), pal: gl.getUniformLocation(p, 'uPal9') };
    const L = PL.loc; if (!L.amp) return m;
    const key = plWindKey(name);
    const W = (key && PLR.WIND[key]) || { freq: 1, gust: 1.1, flutter: m.sway ? .02 : 0, exp: 2, amp: m.sway || 0, recoil: .15, phase: 0, leaf: .6, trans: .2, sheen: .1, pal: '#688050' };
    const wind = F119.wind || (typeof windNow === 'function' ? windNow() : .4);
    const q = (S.quality | 0);
    const qScale = q <= 0 ? .72 : 1;
    let dry = 0; try { if (W.dry && treeSeason() === 1) dry = 1; } catch (_) {}
    const amp = (S.motion84 === false) ? 0 : W.amp * wind * qScale;
    const flutter = (S.motion84 === false) ? 0 : W.flutter * (q <= 0 ? .45 : 1) * (dry ? .35 : 1);
    gl.uniform1f(L.amp, amp);
    gl.uniform1f(L.hn, m.H || 1);
    gl.uniform4f(L.wn, W.freq, W.gust, flutter, W.exp);
    if (L.lf) gl.uniform4f(L.lf, W.phase || 0, W.recoil || 0, W.leaf == null ? 1 : W.leaf, dry);
    const pal = plHex(W.pal);
    if (L.pal) gl.uniform3f(L.pal, pal[0], pal[1], pal[2]);
    if (L.fx) gl.uniform4f(L.fx, (W.trans || 0) * (q <= 0 ? .3 : 1), (W.sheen || 0) * (q <= 0 ? .35 : 1), q <= 0 ? .08 : .2, q);
  } catch (err) { PL.note = String(err && err.message || err); }
  return m;
}; }
PL.motes = [];
function plFall(dtIn) {
  const now = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const dt = dtIn || Math.min(.05, Math.max(.012, now - (PL.fallT || now)));
  PL.fallT = now;
  if (!PL.motes) PL.motes = [];
  const q = (typeof S !== 'undefined' ? S.quality : 1) | 0;
  if (q < 1 || (typeof S !== 'undefined' && S.motion84 === false) || typeof P === 'undefined') { PL.motes.length = 0; return; }
  const wind = typeof windNow === 'function' ? windNow() : .4;
  const cap = q >= 2 ? 40 : 18;
  if (wind > .55 && PL.motes.length < cap && typeof treeCanopies !== 'undefined') {
    let host = null, bd = 26 * 26;
    for (const t of treeCanopies) {
      if (!t || t._fell) continue;
      const sp = t.isl119 || t.sp;
      if (sp !== 'islpine' && sp !== 'palm119' && sp !== 'heath') continue;
      const d = (t.x - P.x) ** 2 + (t.z - P.z) ** 2;
      if (d < bd) { bd = d; host = t; }
    }
    if (host && Math.random() < dt * (q >= 2 ? 10 : 5) * wind) {
      const pine = (host.isl119 || host.sp) === 'islpine';
      PL.motes.push({ x: host.x + (Math.random() - .5) * 3, y: host.y + (host.h || 6) * (.6 + Math.random() * .35), z: host.z + (Math.random() - .5) * 3, vy: -.4 - Math.random() * .8, a: Math.random() * 6, pine, life: 2.4 + Math.random() });
    }
  }
  for (let i = PL.motes.length - 1; i >= 0; i--) {
    const m = PL.motes[i];
    m.life -= dt; m.vy -= 1.6 * dt; m.y += m.vy * dt; m.x += wind * dt * .8; m.a += dt * 2;
    let gy = 0; try { gy = surfY(m.x, m.z); } catch (_) { gy = 0; }
    if (m.life <= 0 || (gy && m.y < gy + .05)) PL.motes.splice(i, 1);
  }
}
function plDrawFall() {
  if (!PL.motes || !PL.motes.length || typeof ibAdd !== 'function') return;
  for (const m of PL.motes) {
    const c = m.pine ? [.55, .42, .22] : [.72, .58, .28];
    try { ibAdd('cube', m.x, m.y, m.z, m.a, .018, .07, .01, c[0], c[1], c[2], 1, 0, 1, 0); } catch (_) {}
  }
}
function plSeason() { try { return treeSeason(); } catch (_) { return 0; } }
function plParents() {
  const out = [];
  if (typeof treeCanopies !== 'undefined') for (const t of treeCanopies) {
    if (!t || t._fell || t.felled) continue;
    let sp = t.isl119 || t.sp; try { if (!sp && typeof spOf === 'function') sp = spOf(t); } catch (_) {}
    const k = PL_TREE[sp]; if (!k) continue;
    out.push({ k, x: t.x, z: t.z });
  }
  let plan = []; try { plan = window.FLORA119 && window.FLORA119.plan ? window.FLORA119.plan() : (typeof floraPlan119 === 'function' ? floraPlan119() : []); } catch (_) {}
  for (const f of plan || []) { const k = PL_PLANT[f.kind]; if (k) out.push({ k, x: f.x, z: f.z }); }
  let crops = []; try { crops = (window.FLORA119 && window.FLORA119.crops && window.FLORA119.crops()) || []; } catch (_) {}
  for (const f of crops || []) { const k = PL_CROP[f.kind]; if (k) out.push({ k, x: f.x, z: f.z, field: f.kind === 'wheat' }); }
  const day = PL.ecoDay;
  for (const r of PL.rec) {
    const st = PLR.stage(r.k, day - r.day, plSeason());
    if (st.reproductive) out.push({ k: r.k, x: r.x, z: r.z });
  }
  return out;
}
function plCount(k) { let n = 0; for (const r of PL.rec) if (r.k === k) n++; return n; }
function plGrazers() {
  const out = [];
  let colony = []; try { if (typeof colonyAnchors119 === 'function') colony = colonyAnchors119() || []; } catch (_) {}
  const pen = (typeof V82 !== 'undefined' && V82.pen) ? V82.pen : null;
  if (typeof ents === 'undefined') return out;
  for (const e of ents) {
    if (!e || e.dead || e.hidden) continue;
    if (e.type === 'goat72') {
      const penned = !!(e.penHome82 && !e.herd81 && pen);
      out.push({ x: e.x, z: e.z, w: 1, kind: 'goat', penned, pen: penned ? pen : null });
    } else if (e.type === 'pig9' || e.type === 'boar72') out.push({ x: e.x, z: e.z, w: .45, kind: 'pig' });
    else if (e.type === 'rabbit' || e.type === 'hare72') {
      let near = false; for (const a of colony) if ((a[0] - e.x) ** 2 + (a[1] - e.z) ** 2 < 48 * 48) { near = true; break; }
      if (near) out.push({ x: e.x, z: e.z, w: .35, kind: 'rabbit' });
    }
  }
  return out;
}
function plPressure(x, z, grazers, radiusScale) {
  let p = 0;
  for (const g of grazers) {
    if (g.penned && g.pen && (x - g.pen.x) ** 2 + (z - g.pen.z) ** 2 > (g.pen.r + 1.2) ** 2) continue;
    const d = Math.hypot(x - g.x, z - g.z);
    const R = (g.kind === 'goat' ? 14 : g.kind === 'rabbit' ? 10 : 8) * (radiusScale || 1);
    if (d < R) p += g.w * (1 - d / R);
  }
  return p;
}
function plHeld(x, z) {
  for (const h of PL.hold) if (PL.ecoDay <= h.until && Math.hypot(h.x - x, h.z - z) < h.r) return true;
  return false;
}
function plSite(x, z) {
  const ix = x | 0, iz = z | 0;
  const bad = { water: true, blocked: true, alt: 0, wet: .5, ravine: false, coast: false, cliff: false, slope: 0, canopy: 0, disturbed: false, fieldEdge: false };
  if (typeof SX === 'undefined' || ix < 3 || iz < 3 || ix >= SX - 3 || iz >= SZ - 3) return bad;
  let g = -1; try { g = groundY(ix, iz); } catch (_) { return bad; }
  const water = !(g > SEA);
  let blocked = water;
  const i = ix + iz * SX;
  try { if (typeof roadG !== 'undefined' && roadG[i]) blocked = true; } catch (_) {}
  try { if (typeof roadFoot !== 'undefined' && roadFoot[i]) blocked = true; } catch (_) {}
  try { if (typeof lotAt !== 'undefined' && lotAt[i] > 0) blocked = true; } catch (_) {}
  if (plHeld(x, z)) blocked = true;
  try { if (typeof cityPlant1205 === 'function' && !cityPlant1205({ x, z, y: g + 1, s: .8, kind: 'tuft' })) blocked = true; } catch (_) {}
  let Z = { alt: 0, wet: .5, ravine: false, coast: false, cliff: false };
  try { Z = zone119(x, z) || Z; } catch (_) {}
  let slope = 0; try { slope = slope119(x, z) || 0; } catch (_) {}
  const canopy = plCanopy(x, z);
  let disturbed = false, fieldEdge = false;
  try {
    for (let dz = -4; dz <= 4 && !disturbed; dz++) for (let dx = -4; dx <= 4; dx++) {
      const j = (ix + dx) + (iz + dz) * SX;
      if ((typeof roadG !== 'undefined' && roadG[j]) || (typeof roadFoot !== 'undefined' && roadFoot[j])) disturbed = true;
    }
  } catch (_) {}
  try { const A = typeof colonyAnchors119 === 'function' ? colonyAnchors119() : []; if (A && A.some(a => (a[0] - x) ** 2 + (a[1] - z) ** 2 < 26 * 26)) disturbed = true; } catch (_) {}
  try {
    const crops = (window.FLORA119 && window.FLORA119.crops && window.FLORA119.crops()) || [];
    for (const f of crops) {
      const d2 = (f.x - x) ** 2 + (f.z - z) ** 2;
      if (f.kind === 'wheat' && d2 < 14 * 14 && d2 > 1.1) { fieldEdge = true; disturbed = true; }
      if (d2 < 1.2) blocked = true;
    }
  } catch (_) {}
  return { water, blocked, alt: Z.alt || 0, wet: Z.wet == null ? .5 : Z.wet, ravine: !!Z.ravine, coast: !!Z.coast, cliff: !!Z.cliff, slope, canopy, disturbed, fieldEdge };
}
function plTooClose(x, z, k) {
  const sp = PLR.SPECIES[k].spacing;
  const s2 = sp * sp;
  for (const r of PL.rec) if ((r.x - x) ** 2 + (r.z - z) ** 2 < s2) return true;
  if (typeof treeCanopies !== 'undefined' && sp > 3) for (const t of treeCanopies) if (t && !t._fell && (t.x - x) ** 2 + (t.z - z) ** 2 < (sp * .85) ** 2) return true;
  return false;
}
function plGrid() {
  if (PL.grid) return PL.grid;
  const g = PL.grid = new Map();
  if (typeof treeCanopies === 'undefined') return g;
  for (const t of treeCanopies) {
    if (!t || t._fell) continue;
    const k = ((t.x / 8) | 0) + ',' + ((t.z / 8) | 0);
    let a = g.get(k); if (!a) g.set(k, a = []); a.push(t.x, t.z);
  }
  return g;
}
function plCanopy(x, z) {
  const g = plGrid(); let n5 = 0, n12 = 0;
  const cx = (x / 8) | 0, cz = (z / 8) | 0;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const a = g.get((cx + dx) + ',' + (cz + dz)); if (!a) continue;
    for (let i = 0; i < a.length; i += 2) {
      const d2 = (a[i] - x) ** 2 + (a[i + 1] - z) ** 2;
      if (d2 < 16) n5++; else if (d2 < 100) n12++;
    }
  }
  return n5 ? 2 : n12 ? 1 : 0;
}
function plStep(day) {
  if (!PLR) return;
  PL.grid = null;
  const season = plSeason(), rng = () => { PL.seq = (PL.seq * 1664525 + 1013904223) >>> 0; return PL.seq / 4294967296; };
  const grazers = plGrazers();
  /* goats and rabbits take seedlings that are already up */
  let ate = 0;
  for (let i = PL.rec.length - 1; i >= 0 && ate < 3; i--) {
    const r = PL.rec[i];
    const st = PLR.stage(r.k, day - r.day, season);
    if (st.name === 'gone') { PL.rec.splice(i, 1); continue; }
    const close = plPressure(r.x, r.z, grazers, .45);
    if (rng() < PLR.browseP(r.k, st.name, close)) {
      PL.rec.splice(i, 1); ate++;
      try { if (typeof P !== 'undefined' && Math.hypot(r.x - P.x, r.z - P.z) < 16) toast('plgoat', 'The goats have eaten a ' + PLR.SPECIES[r.k].name.toLowerCase() + ' seedling. Fence them, or the young trees will not last.', 3200); } catch (_) {}
    }
  }
  if (PL.rec.length >= PLR.MAX_TOTAL) return;
  const parents = plParents(); if (!parents.length) return;
  for (let n = 0; n < 5; n++) {
    if (PL.rec.length >= PLR.MAX_TOTAL) break;
    const parent = parents[(rng() * parents.length) | 0];
    const child = parent.k;
    const S = PLR.SPECIES[child]; if (!S) continue;
    if (plCount(child) >= S.cap) continue;
    if (!PLR.seasonOk(child, season, rng)) continue;
    const dist = PLR.castDist(child, rng), ang = rng() * 6.283185;
    const x = parent.x + Math.cos(ang) * dist, z = parent.z + Math.sin(ang) * dist;
    const site = plSite(x, z);
    if (!PLR.habitat(child, site)) continue;
    const fit = PLR.beltFit ? PLR.beltFit(child, site) : 1;
    if (rng() > PLR.establishP(child, plPressure(x, z, grazers, 1)) * fit) continue;
    if (plTooClose(x, z, child)) continue;
    let y = null; try { y = surfY(x, z); } catch (_) {}
    if (y == null) continue;
    PL.rec.push({ id: 'pl' + (PL.seq & 1048575).toString(36), k: child, x, z, day, seed: rng() });
  }
  if (PL.hold.length > 400) PL.hold.splice(0, PL.hold.length - 400);
}
function plCatch() {
  if (!running || !PLR) return;
  if (!PL.ready) { PL.ready = true; if (!PL.loaded) PL.ecoDay = dayCount; }
  let n = 0;
  while (PL.ecoDay < dayCount && n < 2) { PL.ecoDay++; plStep(PL.ecoDay); n++; }
}
function plHold(x, z, r, days) {
  PL.hold.push({ x, z, r, until: PL.ecoDay + days });
  for (let i = PL.rec.length - 1; i >= 0; i--) if (Math.hypot(PL.rec[i].x - x, PL.rec[i].z - z) < r) PL.rec.splice(i, 1);
}
function plDraw() {
  if (!PLR || !PL.rec.length || IN.on || CAS.on || typeof ibAdd !== 'function') return;
  const season = plSeason(), R = bmOn ? 90 : (S.dist === 0 ? 46 : S.dist === 1 ? 58 : 70), R2 = R * R;
  for (const r of PL.rec) {
    const dx = r.x - camEx, dz = r.z - camEz; if (dx * dx + dz * dz > R2) continue;
    const st = PLR.stage(r.k, PL.ecoDay - r.day, season); if (st.scale < .05) continue;
    const M = PL_MESH[r.k]; if (!M) continue;
    let y = r.y; if (r._gy !== worldVer) { try { y = surfY(r.x, r.z); } catch (_) { y = null; } r.y = y; r._gy = worldVer; }
    if (y == null) continue;
    const sc = st.scale * (.92 + (r.seed % .16));
    const mesh = M[0] + ((r.seed * 3) | 0);
    const tint = r.k === 'darnel' ? [.72, .86, .4] : [1, 1, 1];
    try { ibAdd(mesh, r.x, y - .02, r.z, r.seed * 6.28, sc, sc, sc, tint[0], tint[1], tint[2], 1, 0, 1, 0); } catch (_) {}
  }
}
function plNearest() {
  if (!running || inMenu || paused || bmOn || !PL.rec.length || typeof P === 'undefined') return null;
  const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0);
  let best = null, bd = 7;
  for (const r of PL.rec) {
    const dx = r.x - P.x, dz = r.z - P.z, d2 = dx * dx + dz * dz; if (d2 > 3.2) continue;
    const d = Math.sqrt(d2) || .01; if (d > .7 && (dx * fx + dz * fz) / d < .25) continue;
    if (d2 < bd) { bd = d2; best = r; }
  }
  return best;
}
function plClear(r) {
  r = r || PL.near; if (!r) return false;
  const i = PL.rec.indexOf(r); if (i < 0) return false;
  PL.rec.splice(i, 1);
  plHold(r.x, r.z, 3.2, 8 * PLR.YEAR);
  const name = PLR.SPECIES[r.k] ? PLR.SPECIES[r.k].name : 'plant';
  try { toast('plclear', 'You clear the ' + name.toLowerCase() + '. Nothing of that kind will take this patch for eight years.', 3600); sfx.place && sfx.place(); } catch (_) {}
  PL.near = null; plButton(); return true;
}
function plButton() {
  let b = PL.btn; if (!b) {
    b = PL.btn = document.createElement('button'); b.id = 'pl11'; b.hidden = true;
    b.onclick = e => { e.preventDefault(); plClear(); };
    document.body.appendChild(b);
    const st = document.createElement('style'); st.textContent = '#pl11{position:fixed;z-index:8;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 198px);min-height:44px;padding:8px 16px;border:1px solid #c4b48a;border-radius:12px;background:#241c14cc;color:#f3ead4;font:700 14px system-ui}body.tv #pl11,body.inside #pl11{display:none!important}';
    document.head.appendChild(st);
  }
  const r = PL.near, g = window.FLORA119 && window.FLORA119.near && window.FLORA119.near();
  if (r && !g) { const t = 'Clear ' + (PLR.SPECIES[r.k] ? PLR.SPECIES[r.k].name.toLowerCase() : 'plant'); if (b.textContent !== t) b.textContent = t; b.hidden = false; }
  else b.hidden = true;
}
try { const old = doUse; doUse = function () { if (!bmOn && !IN.on && PL.near && !(window.FLORA119 && window.FLORA119.near && window.FLORA119.near()) && plClear()) return; return old.apply(this, arguments); }; } catch (_) {}
try { const old = treeFallStart; treeFallStart = function (tr) { try { if (tr) plHold(tr.x, tr.z, 5.5, 4 * (PLR ? PLR.YEAR : 32)); } catch (_) {} return old.apply(this, arguments); }; } catch (_) {}
try { const old = plantSaplingAtTarget; plantSaplingAtTarget = function () { const r = old.apply(this, arguments); try { if (r && typeof tgt !== 'undefined' && tgt && !tgt.none) { const x = tgt.x + .5, z = tgt.z + .5; PL.hold = PL.hold.filter(h => Math.hypot(h.x - x, h.z - z) > 2.2); for (let i = PL.rec.length - 1; i >= 0; i--) if (Math.hypot(PL.rec[i].x - x, PL.rec[i].z - z) < 1.6) PL.rec.splice(i, 1); } } catch (_) {} return r; }; } catch (_) {}
try { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); try { plDraw(); plDrawFall(); } catch (e) { PL.note = String(e && e.message || e); } return r; }; } catch (_) {}
HH.on('tick:after', function (dt) { try { plCatch(); plFall(typeof dt === 'number' ? dt : 0); PL.near = plNearest(); plButton(); } catch (e) { PL.note = String(errNote(e)); } }, { id: 'plantlife-tick', owner: 'lead', order: 211000 });
function errNote(e) { return String(e && e.message || e); }
HH.on('extSave:filter', function (d) { try { if (PLR && d) d.plantLife11 = PLR.pack(PL); } catch (_) {} return d; }, { id: 'plantlife-save', owner: 'lead', order: 211000 });
HH.on('extLoad:filter', function (r, d) { try { const q = PLR && d && PLR.unpack(d.plantLife11); if (q) { PL.ecoDay = q.ecoDay; PL.seq = q.seq || 1; PL.rec = q.rec; PL.hold = q.hold; PL.loaded = true; } } catch (_) {} return r; }, { id: 'plantlife-load', owner: 'lead', order: 211000 });
try { const old = extReset; extReset = function () { const r = old.apply(this, arguments); PL.ecoDay = 0; PL.seq = 1; PL.rec = []; PL.hold = []; PL.ready = false; PL.loaded = false; return r; }; } catch (_) {}
HH.on('startGame:before', function () { PL.ecoDay = 0; PL.seq = 1; PL.rec = []; PL.hold = []; PL.ready = false; PL.loaded = false; }, { id: 'plantlife-reset', owner: 'lead', order: 211000 });
window.PLANTLIFE = {
  rules: PLR, state: () => ({ ecoDay: PL.ecoDay, plants: PL.rec.length, holds: PL.hold.length, shader: PL.shader, note: PL.note }),
  counts() { const k = {}; for (const r of PL.rec) k[r.k] = (k[r.k] || 0) + 1; return k; },
  grow(days) { const n = Math.max(0, Math.min(4000, days | 0)); for (let i = 0; i < n; i++) { PL.ecoDay++; plStep(PL.ecoDay); } PL.ready = true; return PL.rec.length; },
  list: () => PL.rec.map(r => ({ k: r.k, x: r.x, z: r.z, day: r.day })),
  clear: () => plClear(),
  hold: plHold
};
/* ===================== [PLANT LIFE] END ===================== */

})();
