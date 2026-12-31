/* ===================== [STORY v118] END ===================== */

/* ===================== [KNOCKOUT v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026 (Jessie: "add a weapon that can knock people out to make binding easier ... or knock them out by hand
   ... the sticks they use should work for that too").
   Why it was hard: a punch only knocks someone out inside a brawl, and anyone who will not brawl (timid, old, frightened, most of
   the island) just runs, so your fists did nothing to them. Weapons kill.
   Now:
   - Fists, kicks, the new WOODEN CLUB and the islanders' FIGHTING STAFF (palo) never kill a person. In a brawl they work as before
     (the club and staff hit harder, the staff reaches further). Against someone who will not fight back, every landed blow drains
     their senses (daze118); at zero they are knocked out (ko72 'blow'), ready to hogtie. A blow from behind counts double.
   - A strong blow (RB / heavy) with a staff, or with an islander staff taken from someone (improvised), sweeps them down and pins
     them for 3.5 s (pin118): the hogtie prompt comes up without a knockout.
   - Club: 1 log + 1 stick. Staff: 3 sticks. No bench. Both are blunt, wooden, and count as a drawn weapon to the law.
   Kept: swords, axes, daggers, maces still kill. Children are never targets (ko72 refuses anyone under 18). */
WC.club = { cls: 'fists', club118: 1, mul: 1.5, wind: .24, rec: .42, reach: 2.3, stam: 9, dt: 'blunt' };
WC.staff = { cls: 'fists', staff118: 1, mul: 1.25, wind: .2, rec: .36, reach: 2.9, stam: 8, dt: 'blunt' };
defI('club118', 'Wooden Club', 'tool', { tool: { type: 'club', tier: 1, dmg: 2 }, desc: 'Knocks people out instead of killing them.' });
defI('staff118', 'Fighting Staff', 'tool', { tool: { type: 'staff', tier: 1, dmg: 2 }, desc: 'The islanders’ palo. Long reach; a strong blow pins them down.' });
RECIPES.push({ out: 'club118', n: 1, need: { log: 1, stick: 1 } }, { out: 'staff118', n: 1, need: { stick: 3 } });
const KO118 = { pre: null, stat: { dazeHits: 0, kos: 0, pins: 0 } };
weapon = HH.host('weapon', weapon, 'weapon#ko118');
HH.on('weapon:filter', function (r) { if (r || CB.holster) return r; const h = held(); return h && h.kind === 'tool' && h.tool && (h.tool.type === 'club' || h.tool.type === 'staff') ? h : r; }, { id: 'weapon@ko118', owner: 'claudeB', stage: 'weapon#ko118' });
HH.on('iconURL:filter', function (r, id) { if (id !== 'club118' && id !== 'staff118') return r; if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), px = (a, b, col, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
  if (id === 'club118') { for (let i = 0; i < 8; i++) px(2 + i, 13 - i, '#6b4a28', 2, 1); px(8, 2, '#7d5530', 5, 6); px(9, 1, '#7d5530', 3, 1); px(10, 4, '#4f351c', 1, 1); px(12, 6, '#4f351c', 1, 1); }
  else { for (let i = 0; i < 14; i++) px(1 + i, 14 - i, '#8a6236', 1, 1); px(4, 10, '#d8c39a', 2, 2); px(10, 4, '#d8c39a', 2, 2); }
  return iconCache[id] = c.toDataURL(); }, { id: 'iconURL@ko118', owner: 'claudeB', stage: 'iconURL#rope118' });
/* the first person view: a knotted club, or a long staff held across the hand with two fibre bindings */
HH.on('drawViewModel:after', function (vb) { try { if (thirdPerson63() && CAMERA63.dist >= .55) return; /* seen from outside it is on the body (055zzzzzzzzg), not before the eye: a beam as tall as a house stood in the picture */ const w = cbWeapon(); if (!w || (w.tool.type !== 'club' && w.tool.type !== 'staff')) return; const pose = vmPose(), G = { p: pose.p, R: vmEuler(pose.r[0], pose.r[1], pose.r[2]) };
  const wood = [.42, .29, .15], dark = [.3, .2, .1], bind = [.78, .68, .48];
  if (w.tool.type === 'club') { vmBox(G, 0, .1, 0, .038, .36, .038, wood, vb); vmBox(G, 0, .38, 0, .07, .22, .07, wood, vb); vmBox(G, 0, .5, 0, .085, .1, .085, dark, vb); vmBox(G, .045, .42, 0, .03, .04, .03, dark, vb); vmBox(G, -.04, .33, .02, .025, .035, .03, dark, vb); vmBox(G, 0, -.02, 0, .045, .05, .045, bind, vb); }
  else { vmBox(G, 0, .25, 0, .03, 1.5, .03, wood, vb); vmBox(G, 0, -.05, 0, .038, .05, .038, bind, vb); vmBox(G, 0, .62, 0, .036, .05, .036, bind, vb); vmBox(G, 0, .99, 0, .034, .03, .034, dark, vb); }
} catch (_) {} }, { id: 'drawViewModel@ko118', owner: 'claudeB', order: 118 });
/* a blow that lands: before it we note who is in reach, after it we see what it did */
cbResolve = HH.host('cbResolve', cbResolve, 'cbResolve#ko118');
function ko118Blunt(sw) { if (!sw || !sw.cls) return false; if (sw.cls.cls === 'fists') return true; return !!(sw.cls.club118 || sw.cls.staff118); }
function ko118Staff(sw) { return !!(sw && (sw.cls && sw.cls.staff118 || (CB.imp105 && /staff|palo/i.test(CB.imp105.label || '')))); }
HH.on('cbResolve:before', function (sw) { KO118.pre = null; try { if (!ko118Blunt(sw)) return; const e = cbTarget(sw.reach); if (!e || e.type !== 'villager' || e.dead || !bind118Adult(e)) return;
  KO118.pre = { e, hurt: e.hurt || 0, miss: CB._miss || 0, blk: CB._blk || 0, brawl: !!e.brawl, aware: (() => { try { const dx = P.x - e.x, dz = P.z - e.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(e.yaw || 0) * dx - Math.cos(e.yaw || 0) * dz) / l > -.2; } catch (_) { return true; } })() }; } catch (_) {} },
  { id: 'cbResolve@ko118-before', owner: 'claudeB', stage: 'cbResolve#ko118' });
HH.on('cbResolve:after', function (sw) { const q = KO118.pre; KO118.pre = null; try {
  if (!q || !q.e) return; const e = q.e; if (e.dead || e._dyT !== undefined || asleep72(e)) return; if ((CB._miss || 0) !== q.miss || (CB._blk || 0) !== q.blk) return;
  /* the staff's strong blow takes the legs: down and pinned, in a brawl or not */
  if (sw.heavy && ko118Staff(sw)) { e.knT = Math.max(e.knT || 0, 2.4); e.knD = 2.4; e.stunT = Math.max(e.stunT || 0, 2.4); e.wind = 0; e.pin118 = cbNow() + 3.5; if (e.brawl && e.brawl.st !== 'ko') { e.brawl.st = 'stagger'; e.brawl.t = 2.4; } KO118.stat.pins++; cbMsg('Swept down. Hogtie them now.', 'good'); try { CBS.blunt(); } catch (_) {} return; }
  if (e.brawl) return; /* the brawl counted it; its own knockout follows */
  /* someone who will not fight back: the blow drains their senses */
  const str = skill('strength') || 0, mul = sw.cls.mul || 1, back = !q.aware ? 2 : 1, dmg = (9 + str * 1.6 + Math.random() * 4) * mul * (sw.heavy ? 1.5 : 1) * back * (sw.kick ? .9 : 1) * (typeof imp105Mul === 'function' && !sw.kick ? imp105Mul() : 1);
  e.daze118 = (e.daze118 ?? 100) - dmg; e.dazeT118 = cbNow(); e.hurt = .3; KO118.stat.dazeHits++;
  const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz) || 1; e.vx = (e.vx || 0) + dx / l * 2.2; e.vz = (e.vz || 0) + dz / l * 2.2; try { burstCol(e.x, e.y + 1.5, e.z, [.75, .15, .1], 2, 2); } catch (_) {}
  if (e.daze118 <= 0) { e.daze118 = 100; e.flee = null; if (ko72(e, q.aware ? 'beaten' : 'blow')) { KO118.stat.kos++; try { CBS.ko(); } catch (_) {} cbMsg(e.v.name + ' is knocked out', 'good'); try { addXP('martial', 2); } catch (_) {} } }
  else if (e.daze118 < 35) { e.knT = Math.max(e.knT || 0, .9); e.stunT = Math.max(e.stunT || 0, .9); cbMsg(st114First(e) + ' staggers.', ''); }
} catch (err) { KO118.err = String(err && err.message || err); } }, { id: 'cbResolve@ko118-after', owner: 'claudeB', stage: 'cbResolve#ko118' });
/* senses come back after a quiet while */
HH.on('updateEnt:after', function (e, dt) { if (e && e.daze118 !== undefined && e.daze118 < 100 && cbNow() - (e.dazeT118 || 0) > 6) e.daze118 = Math.min(100, e.daze118 + dt * 5); }, { id: 'updateEnt@ko118', owner: 'claudeB', order: 118 });
HH.ko118 = { stat: () => Object.assign({ err: KO118.err || null }, KO118.stat) };
/* ===================== [KNOCKOUT v118] END ===================== */

/* ===================== [DISPLAY v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026 (Jessie: "allow for a setting to allow for player adjust the screen to how they see fit ... for touch
   screen devices I want you to be able to move and zoom with your finger to get an exact layout for any device").
   Settings and Pause have "Adjust screen". Three pages:
   1. PICTURE: the whole game (picture and interface together) shrinks and moves so nothing is cut off by rounded corners, notches or
      a TV's overscan. Touch: drag to move, pinch to zoom. Pad: left stick or D-pad moves, LB and RB zoom. Keyboard: arrows, + and -.
   2. CONTROLS (touch): every on-screen control group can be dragged to a new spot and pinched bigger or smaller, one at a time.
   3. LOOK: interface size and brightness (the existing S.ui and S.bright) and a new overall picture brightness (S.disp118.gam).
   Stored in S.disp118 {s, x, y, gam, lay:{id:{x,y,s}}} with the other settings. "Reset" puts each page back.
   How: the picture page sets a transform on <body> (fixed elements then live inside the calibrated rectangle); the editor itself is
   attached to <html> so it always sees the true screen edges. Controls use the CSS translate and scale properties, which stack on top
   of whatever transform the game already puts on those elements. */
const DISP118 = { el: null, page: 'picture', sel: null, pts: new Map(), g0: null, raf: 0, padPrev: [],
  ids: ['joy', 'bSprint', 'bJump', 'bMine', 'bPlace', 'bDown', 'hotbar', 'topbtns', 'stats', 'goals', 'cbTouch', 'lasso118', 'bind118', 'clock', 'mood'],
  names: { joy: 'Move stick', bSprint: 'Sprint', bJump: 'Jump', bMine: 'Use / hit', bPlace: 'Place / aim', bDown: 'Crouch', hotbar: 'Hotbar', topbtns: 'Top buttons', stats: 'Health bars', goals: 'Goals', cbTouch: 'Fight buttons', lasso118: 'Lasso buttons', bind118: 'Hogtie prompt', clock: 'Clock', mood: 'Mood' } };
function disp118S() { const d = S.disp118 || (S.disp118 = {}); if (!(d.s > 0)) d.s = 1; d.x = d.x || 0; d.y = d.y || 0; if (!(d.gam > 0)) d.gam = 1; d.lay = d.lay || {}; return d; }
function disp118Apply() { try { const d = disp118S(), b = document.body; if (!b) return;
  const on = Math.abs(d.s - 1) > .001 || d.x || d.y; b.style.transformOrigin = '50% 50%'; b.style.transform = on ? `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px) scale(${d.s.toFixed(4)})` : '';
  if (on) { b.style.height = '100vh'; b.style.overflow = 'hidden'; } document.documentElement.style.background = '#000';
  const gl0 = document.getElementById('gl'); if (gl0) gl0.style.filter = Math.abs(d.gam - 1) > .01 ? `brightness(${d.gam.toFixed(2)})` : '';
  for (const id of DISP118.ids) { const el = document.getElementById(id); if (!el) continue; const L = d.lay[id]; el.style.translate = L && (L.x || L.y) ? `${L.x.toFixed(1)}px ${L.y.toFixed(1)}px` : ''; el.style.scale = L && L.s && Math.abs(L.s - 1) > .001 ? String(L.s.toFixed(3)) : ''; }
  /* the safe-area numbers the v118 prompts use */
  const r = document.documentElement.style; r.setProperty('--safeB118', '0px'); r.setProperty('--safeR118', '0px');
} catch (_) {} }
function disp118Save() { saveSettings(); disp118Apply(); }
/* ---------- the editor ---------- */
function disp118Open() {
  if (DISP118.el) return; disp118S(); const el = document.createElement('div'); el.id = 'disp118'; DISP118.el = el; DISP118.page = 'picture'; DISP118.sel = null;
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;touch-action:none;font:15px/1.3 Georgia,serif;color:#f1e4c4;user-select:none;-webkit-user-select:none';
  el.innerHTML = `<div id="d118frame" style="position:absolute;pointer-events:none;border:2px dashed rgba(241,228,196,.9);box-shadow:0 0 0 9999px rgba(0,0,0,.35)"></div>
   <div id="d118marks" style="position:absolute;inset:0;pointer-events:none"></div>
   <div id="d118bar" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,520px);background:rgba(24,19,14,.94);border:1px solid rgba(232,214,170,.5);border-radius:14px;padding:12px 14px;pointer-events:auto">
    <div style="display:flex;gap:6px;margin-bottom:8px">${['picture', 'controls', 'look'].map(p => `<button data-p="${p}" style="flex:1;padding:8px 4px;border-radius:9px;border:1px solid rgba(232,214,170,.45);background:transparent;color:inherit;font:inherit">${{ picture: 'Picture', controls: 'Controls', look: 'Look' }[p]}</button>`).join('')}</div>
    <div id="d118help" style="font-size:14px;opacity:.92;min-height:3.6em"></div><div id="d118look"></div>
    <div style="display:flex;gap:8px;margin-top:10px"><button data-a="reset" style="flex:1;padding:9px;border-radius:10px;border:1px solid rgba(232,214,170,.45);background:transparent;color:inherit;font:inherit">Reset this page</button><button data-a="done" style="flex:1;padding:9px;border-radius:10px;border:0;background:#c9a45c;color:#1c140c;font:600 15px Georgia,serif">Done</button></div></div>`;
  document.documentElement.appendChild(el); try { if (typeof scr !== 'undefined' && scr) scr.style.visibility = 'hidden'; } catch (_) {} try { document.getElementById('hud') && (document.getElementById('hud').style.visibility = 'visible'); } catch (_) {}
  document.body.classList.add('edit118'); try { DISP118.hudWas = true; setHud(true); } catch (_) {} /* the controls are hidden while paused; show them so they can be moved */
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); if (b.dataset.p) { DISP118.page = b.dataset.p; DISP118.sel = null; disp118Draw(); } else if (b.dataset.a === 'done') disp118Close(); else if (b.dataset.a === 'reset') disp118Reset(); });
  el.addEventListener('input', ev => { const t = ev.target; if (!t.dataset || !t.dataset.k) return; const v = +t.value; if (t.dataset.k === 'gam') disp118S().gam = v; else { S[t.dataset.k] = v; try { applySettings(); } catch (_) {} } disp118Save(); disp118Draw(); });
  el.addEventListener('pointerdown', disp118Down, true); el.addEventListener('pointermove', disp118Move, true); el.addEventListener('pointerup', disp118Up, true); el.addEventListener('pointercancel', disp118Up, true);
  el.addEventListener('wheel', ev => { if (DISP118.page !== 'picture') return; ev.preventDefault(); const d = disp118S(); d.s = Math.max(.7, Math.min(1.1, d.s * (ev.deltaY > 0 ? .99 : 1.01))); disp118Save(); disp118Draw(); }, { passive: false });
  addEventListener('keydown', disp118Key, true); DISP118.padPrev = []; const loop = () => { if (!DISP118.el) return; disp118Pad(); disp118Draw(true); DISP118.raf = requestAnimationFrame(loop); }; DISP118.raf = requestAnimationFrame(loop); disp118Draw();
}
function disp118Close() { const el = DISP118.el; if (!el) return; cancelAnimationFrame(DISP118.raf); el.remove(); DISP118.el = null; removeEventListener('keydown', disp118Key, true); document.body.classList.remove('edit118');
  try { if (typeof scr !== 'undefined' && scr) scr.style.visibility = ''; } catch (_) {} try { if (inMenu) setHud(false); } catch (_) {} disp118Save(); }
function disp118Reset() { const d = disp118S(); if (DISP118.page === 'picture') { d.s = 1; d.x = 0; d.y = 0; } else if (DISP118.page === 'controls') { if (DISP118.sel) delete d.lay[DISP118.sel]; else d.lay = {}; } else { d.gam = 1; S.bright = .5; S.ui = 1; try { applySettings(); } catch (_) {} } disp118Save(); disp118Draw(); }
function disp118Rect(id) { const el = document.getElementById(id); if (!el) return null; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return null; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; }
function disp118Draw(quiet) {
  const el = DISP118.el; if (!el) return; const d = disp118S(), W = innerWidth, H = innerHeight, pg = DISP118.page;
  for (const b of el.querySelectorAll('[data-p]')) { const on = b.dataset.p === pg; b.style.background = on ? 'rgba(201,164,92,.85)' : 'transparent'; b.style.color = on ? '#1c140c' : 'inherit'; }
  const fr = el.querySelector('#d118frame'), bar = el.querySelector('#d118bar');
  const w = W * d.s, h = H * d.s, l = (W - w) / 2 + d.x, t = (H - h) / 2 + d.y;
  fr.style.display = pg === 'picture' ? 'block' : 'none'; Object.assign(fr.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
  bar.style.top = pg === 'controls' ? '18%' : '50%';
  const coarse = matchMedia('(pointer:coarse)').matches, help = el.querySelector('#d118help');
  const txt = pg === 'picture' ? (coarse ? 'Drag with one finger to move the picture, pinch to make it smaller or bigger, until the dashed line sits just inside the edges of your screen.' : 'Arrow keys or the left stick move the picture; + and - (or LB and RB, or the mouse wheel) change its size, until the dashed line sits just inside your screen.') + ` Size ${Math.round(d.s * 100)}%.`
    : pg === 'controls' ? (coarse ? (DISP118.sel ? `<b>${DISP118.names[DISP118.sel] || DISP118.sel}</b>: drag to move it, pinch to resize it. Tap empty space to pick another. Reset clears just this one.` : 'Tap a control to pick it, then drag to move it and pinch to resize it. Every control can go anywhere.') : 'On a touch screen you can move and resize each on-screen control here. With a pad or keyboard there is nothing to move.')
    : 'Interface size and brightness.';
  if (!quiet || help._t !== txt) { help.innerHTML = txt; help._t = txt; }
  const look = el.querySelector('#d118look'); if (pg === 'look') { if (!look.firstChild) look.innerHTML = [['ui', 'Interface size', .8, 1.5, .05, S.ui], ['bright', 'Brightness in dark places', 0, 1, .05, S.bright], ['gam', 'Overall picture brightness', .7, 1.4, .02, d.gam]].map(r => `<label style="display:block;margin:8px 0 2px">${r[1]}</label><input type="range" data-k="${r[0]}" min="${r[2]}" max="${r[3]}" step="${r[4]}" value="${r[5]}" style="width:100%">`).join(''); } else look.innerHTML = '';
  const mk = el.querySelector('#d118marks'); let html = '';
  if (pg === 'picture') { const c = 22; for (const [x, y, bx, by] of [[l, t, 1, 1], [l + w, t, -1, 1], [l, t + h, 1, -1], [l + w, t + h, -1, -1]]) html += `<div style="position:absolute;left:${x - (bx < 0 ? c : 0)}px;top:${y - (by < 0 ? c : 0)}px;width:${c}px;height:${c}px;border-${by > 0 ? 'top' : 'bottom'}:4px solid #f1e4c4;border-${bx > 0 ? 'left' : 'right'}:4px solid #f1e4c4"></div>`; }
  else if (pg === 'controls') for (const id of DISP118.ids) { const r = disp118Rect(id); if (!r) continue; const s = DISP118.sel === id; html += `<div style="position:absolute;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:2px ${s ? 'solid #c9a45c' : 'dashed rgba(241,228,196,.7)'};border-radius:10px;background:${s ? 'rgba(201,164,92,.18)' : 'transparent'}"><span style="position:absolute;left:4px;top:-18px;font-size:12px;white-space:nowrap;text-shadow:0 1px 2px #000">${DISP118.names[id] || id}</span></div>`; }
  if (!quiet || mk._h !== html) { mk.innerHTML = html; mk._h = html; }
}
/* touch and mouse: one pointer drags, two pinch */
function disp118Down(ev) { if (ev.target.closest('#d118bar')) return; ev.preventDefault(); DISP118.pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (DISP118.page === 'controls' && DISP118.pts.size === 1) { let hit = null; for (const id of DISP118.ids) { const r = disp118Rect(id); if (r && ev.clientX >= r.left - 8 && ev.clientX <= r.right + 8 && ev.clientY >= r.top - 8 && ev.clientY <= r.bottom + 8) hit = id; } if (hit) DISP118.sel = hit; else if (!DISP118.sel) DISP118.sel = null; }
  DISP118.g0 = disp118Gesture(); disp118Draw(); }
function disp118Gesture() { const P2 = [...DISP118.pts.values()], d = disp118S(); if (!P2.length) return null; const cx = P2.reduce((a, p) => a + p.x, 0) / P2.length, cy = P2.reduce((a, p) => a + p.y, 0) / P2.length;
  const span = P2.length > 1 ? Math.hypot(P2[0].x - P2[1].x, P2[0].y - P2[1].y) : 0; const L = DISP118.sel ? (d.lay[DISP118.sel] || { x: 0, y: 0, s: 1 }) : null;
  return { cx, cy, span, n: P2.length, s: d.s, x: d.x, y: d.y, L: L ? { x: L.x || 0, y: L.y || 0, s: L.s || 1 } : null }; }
function disp118Move(ev) { if (!DISP118.pts.has(ev.pointerId)) return; ev.preventDefault(); DISP118.pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); const g0 = DISP118.g0, g = disp118Gesture(); if (!g0 || !g || g.n !== g0.n) { DISP118.g0 = g; return; }
  const d = disp118S(), k = g0.span > 20 && g.span > 20 ? g.span / g0.span : 1, dx = g.cx - g0.cx, dy = g.cy - g0.cy;
  if (DISP118.page === 'picture') { d.s = Math.max(.7, Math.min(1.1, g0.s * k)); d.x = g0.x + dx; d.y = g0.y + dy; }
  else if (DISP118.page === 'controls' && DISP118.sel && g0.L) { const L = d.lay[DISP118.sel] || (d.lay[DISP118.sel] = { x: 0, y: 0, s: 1 }); L.x = g0.L.x + dx / d.s; L.y = g0.L.y + dy / d.s; L.s = Math.max(.6, Math.min(2.2, g0.L.s * k)); }
  disp118Apply(); disp118Draw(true); }
function disp118Up(ev) { DISP118.pts.delete(ev.pointerId); DISP118.g0 = disp118Gesture(); saveSettings(); }
function disp118Key(ev) { if (!DISP118.el) return; const d = disp118S(), st = ev.shiftKey ? 8 : 2; let used = true;
  if (ev.key === 'Escape' || ev.key === 'Enter') disp118Close(); else if (DISP118.page !== 'picture') used = false;
  else if (ev.key === 'ArrowLeft') d.x -= st; else if (ev.key === 'ArrowRight') d.x += st; else if (ev.key === 'ArrowUp') d.y -= st; else if (ev.key === 'ArrowDown') d.y += st;
  else if (ev.key === '+' || ev.key === '=') d.s = Math.min(1.1, d.s + .005); else if (ev.key === '-' || ev.key === '_') d.s = Math.max(.7, d.s - .005); else used = false;
  if (used) { ev.preventDefault(); ev.stopImmediatePropagation(); disp118Save(); disp118Draw(); } }
function disp118Pad() { const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null; if (!gp) return; const B = gp.buttons.map(b => b.pressed || b.value > .5), pv = DISP118.padPrev, pr = i => B[i] && !pv[i]; DISP118.padPrev = B; const d = disp118S(); let ch = false;
  if (pr(1) || pr(0)) { disp118Close(); return; } if (pr(4) || pr(5)) { const i = ['picture', 'controls', 'look'].indexOf(DISP118.page); DISP118.page = ['picture', 'controls', 'look'][(i + (pr(5) ? 1 : 2)) % 3]; }
  if (DISP118.page === 'picture') { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.abs(ax) > .2) { d.x += ax * 3; ch = true; } if (Math.abs(ay) > .2) { d.y += ay * 3; ch = true; } if (B[14]) { d.x -= 2; ch = true; } if (B[15]) { d.x += 2; ch = true; } if (B[12]) { d.y -= 2; ch = true; } if (B[13]) { d.y += 2; ch = true; }
    if (B[6]) { d.s = Math.max(.7, d.s - .002); ch = true; } if (B[7]) { d.s = Math.min(1.1, d.s + .002); ch = true; } }
  if (ch) disp118Save(); }
/* the doors in: a row in Settings and a button in Pause */
HH.on('settingsScreen:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#disp118Btn')) return; const hs = [...p.querySelectorAll('h3')].find(h => /Controls/.test(h.textContent));
  const row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<label>Adjust screen<small>Fit the picture to your screen, move and resize the touch controls, brightness</small></label><button class="btn sm" id="disp118Btn" type="button">Adjust</button>';
  (hs || p.querySelector('h3') || p).insertAdjacentElement(hs ? 'beforebegin' : 'afterend', row); row.querySelector('button').addEventListener('click', ev => { ev.stopPropagation(); disp118Open(); });
  /* A03: island cloth and hair (the [ISLANDWEAR v117] switches) as one choice, under World and performance */
  const wp = [...p.querySelectorAll('h3')].find(h => /World and performance/.test(h.textContent)), cur = S.cloth117 === false ? 'still' : (S.hair117 === false || S.side117 === false) ? 'light' : 'full';
  const r2 = document.createElement('div'); r2.className = 'row'; r2.innerHTML = '<label>Cloth and hair<small>Island dress and hair moving with the body and the wind. Light skips hair and the arm-on-top memory; Still hangs the cloth</small></label><select id="cloth118"><option value="full">Full</option><option value="light">Light</option><option value="still">Still</option></select>';
  const r3 = document.createElement('div'); r3.className = 'row'; r3.innerHTML = '<label>Wind<small>Air moves cloth, hair and smoke; storms more</small></label><select id="wind118"><option value="on">On</option><option value="off">Off</option></select>';
  (wp || p).insertAdjacentElement(wp ? 'afterend' : 'beforeend', r3); (wp || p).insertAdjacentElement(wp ? 'afterend' : 'beforeend', r2);
  const sc = r2.querySelector('select'), sw = r3.querySelector('select'); sc.value = cur; sw.value = S.wind117 === false ? 'off' : 'on';
  sc.addEventListener('change', ev => { ev.stopPropagation(); const v = sc.value; S.cloth117 = v !== 'still'; S.hair117 = v === 'full'; S.side117 = v === 'full'; saveSettings(); });
  sw.addEventListener('change', ev => { ev.stopPropagation(); S.wind117 = sw.value === 'on'; saveSettings(); }); } catch (_) {} }, { id: 'settingsScreen@display118', owner: 'claudeB', order: 118, stage: 'settingsScreen#menu94' });
HH.on('openPause:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#disp118Pause')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'disp118Pause'; b.type = 'button'; b.innerHTML = 'Adjust screen<small>Fit the picture and the controls to this screen</small>';
  const r = p.querySelector('[data-a="resume"]'); (r || p).insertAdjacentElement(r ? 'afterend' : 'beforeend', b); b.addEventListener('click', ev => { ev.stopPropagation(); disp118Open(); }); } catch (_) {} }, { id: 'openPause@display118', owner: 'claudeB', order: 118 });
addEventListener('resize', () => disp118Apply()); disp118Apply(); setInterval(() => { if (S.disp118 && Object.keys(S.disp118.lay || {}).length) disp118Apply(); }, 1500); /* controls made later (fight, lasso, prompts) pick up their place */
HH.display118 = { open: disp118Open, close: disp118Close, apply: disp118Apply, state: () => JSON.parse(JSON.stringify(disp118S())) };
/* ===================== [DISPLAY v118] END ===================== */

/* ===================== [BABY v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026 (Claude A's request through Jessie: "carry babies under 1 in a parent's arms or put them in a cradle;
   right now they stand like toddlers").
   A baby under 1 year never stands or walks:
   - CARRIED: when its mother (e.v.parent; for the player's own children, the player's partner) is awake, free and within 25 m, the baby
     lies across her forearms at chest height, head in the crook of her left elbow, and she holds it there with both arms while she
     walks and works. Now and then it waves an arm or kicks; she rocks it a little when standing still.
   - CRADLE: otherwise it lies in a small wooden cradle at home (beside the house door, or where it was left), rocking slowly.
   The baby's own brain is paused (updateEnt gate); its position comes from the arms or the cradle each frame. Talking to it,
   Claude A's family actions, and carrying by the player (living carry) still work: a baby the player lifts is the player's to hold. */
const BABY118 = { cradles: new Map(), m: new Float32Array(16), stat: { carried: 0, cradled: 0 } };
function baby118Is(e) { return !!(e && e.v && !e.dead && e._dyT === undefined && Number.isFinite(e.v.age) && e.v.age < 1 && e.type === 'villager'); }
/* the birth record first (parents66 carries ids; a player's child names the mother who bore it, not whoever the partner is today) */
function baby118Parents(e) { try { const ps = (Array.isArray(e.v.parents66) ? e.v.parents66 : []).map(p => Number(p.id) === id71(P) ? 'player' : villagers().find(q => q !== e && id71(q) === Number(p.id)) || villagers().find(q => q !== e && q.v.name === p.name) || null).filter(Boolean);
  const sex = x => x === 'player' ? (typeof FAM !== 'undefined' ? FAM.sex : null) : x.v.sex; const mom = ps.find(x => sex(x) === 'f') || null, dad = ps.find(x => x !== mom) || null; return { mom, dad, known: ps.length > 0 }; } catch (_) { return { mom: null, dad: null, known: false }; } }
function baby118Mother(e) { try { const R = baby118Parents(e); if (R.known) return R.mom === 'player' ? null : R.mom; const pn = e.v.parent; let m = null;
  if (pn && typeof FAM !== 'undefined' && pn === FAM.me) m = typeof partnerEnt === 'function' ? partnerEnt() : null; else if (pn) m = villagers().find(o => o.v.name === pn && !o.dead) || null;
  return m && !m.dead ? m : null; } catch (_) { return null; } }
function baby118Free(m) { return !!(m && !baby118Is(m) && !m.dead && !m.hidden && !m.hold63 && !m.carried63 && !asleep72(m) && !m.v.sleeping && (m.v.age ?? 30) >= 14 && !(m.brawl) && !m.flee); }
/* where the cradle stands: by the household door if there is one, else where the baby was first put down */
function baby118Cradle(e) { const k = e.v.name; let c = BABY118.cradles.get(k); if (c) return c;
  let x = e.x, z = e.z; try { const h = typeof homeOf === 'function' ? homeOf(e) : null; if (h && Number.isFinite(h[0])) { x = h[0] + .9; z = h[1] + .4; } } catch (_) {}
  const y = groundY(Math.floor(x), Math.floor(z)) + 1; c = { x, y, z, yaw: Math.random() * 6.28 }; BABY118.cradles.set(k, c); return c; }
/* who holds the baby: the player if they picked it up; else the mother; else the father; else someone of the household (14 or older)
   close by; else the cradle. A holder must be awake, free (not tied, carried, fighting or fleeing) and within reach. */
function baby118Father(e, mom) { try { const R = baby118Parents(e); if (R.known) return R.dad && R.dad !== 'player' && !R.dad.dead ? R.dad : null;
  if (e.v.parent && typeof FAM !== 'undefined' && e.v.parent === FAM.me) return null; /* the player's own: the player picks them up */
  const C = typeof city112 === 'function' ? city112() : null, rec = C && mom && C.person(pid112(mom)); if (rec && rec.spouse) { const o = byPid112(rec.spouse); if (o && o !== P && !o.dead) return o; } return null; } catch (_) { return null; } }
function baby118Holder(e) { const mom = baby118Mother(e); if (mom && baby118Free(mom) && Math.hypot(mom.x - e.x, mom.z - e.z) < 25) return mom;
  const dad = baby118Father(e, mom); if (dad && baby118Free(dad) && Math.hypot(dad.x - e.x, dad.z - e.z) < 25) return dad;
  const home = e.v.home; if (home != null) { let best = null, bd = 15; for (const o of villagers()) { if (o === e || o.v.home !== home || (o.v.age ?? 30) < 14 || o.holdBaby118 && o.holdBaby118 !== e || !baby118Free(o)) continue; const d = Math.hypot(o.x - e.x, o.z - e.z); if (d < bd) { bd = d; best = o; } } if (best) return best; }
  return null; }
function baby118Drop(e) { if (e.mom118 && e.mom118.holdBaby118 === e) e.mom118.holdBaby118 = null; e.mom118 = null; }
function baby118Place(e, dt) {
  e.vx = e.vz = e.vy = 0; e.wantSp = 0; e.dirx = e.dirz = 0; e.t = (e.t || 0) + dt; e.anim = (e.anim || 0) + dt;
  if (BABY118.player === e) { /* in the player's arms: low in front of the eyes in first person, at the chest in third */ baby118Drop(e);
    const y = P.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y), third = typeof thirdPerson63 === 'function' && thirdPerson63();
    e.x = P.x + fx * (third ? .28 : .42) + rx * .05; e.z = P.z + fz * (third ? .28 : .42) + rz * .05; e.y = P.y + (third ? 1.0 : 1.05); e.yaw = y + Math.PI / 2 + Math.PI; e.baby118 = 'carried'; BABY118.stat.carried++; return; }
  const m = baby118Holder(e);
  if (m) { if (e.mom118 && e.mom118 !== m) baby118Drop(e); /* a person faces +z at yaw 0 (measured from the hand bones), so forward is (sin, cos) and their left is (-cos, sin) */
    const y = m.yaw || 0, fx = Math.sin(y), fz = Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y), sc = (m.v.age ?? 30) < 18 ? .88 : 1;
    e.x = m.x + fx * .26 * sc + rx * .1 * sc; e.z = m.z + fz * .26 * sc + rz * .1 * sc; e.y = m.y + .98 * sc; e.yaw = y + Math.PI / 2; e.baby118 = 'carried'; e.mom118 = m; m.holdBaby118 = e; BABY118.stat.carried++; }
  else { const c = baby118Cradle(e); e.x = c.x; e.y = c.y + .2; e.z = c.z; e.yaw = c.yaw; e.baby118 = 'cradle'; baby118Drop(e); BABY118.stat.cradled++; } }
/* the player picks a baby up and puts it down (talk menu on the baby, and "Put down" from any menu while holding) */
function baby118Pick(e) { if (!baby118Is(e) || BABY118.player || BODY63.carry || CARRY63.task) return; BABY118.player = e; baby118Drop(e); try { npcSay(e, pick(['(coos)', '(grabs at your collar)', '(settles against you)']), 1800); } catch (_) {} toast('baby118', 'You hold ' + st114First(e) + '. Put them down from any talk menu, or in the cradle.', 3200); }
function baby118Put(where) { const e = BABY118.player; if (!e) return; BABY118.player = null; if (where === 'cradle') { const c = baby118Cradle(e); toast('baby118', st114First(e) + ' is back in the cradle.', 2400); }
  else { const c = BABY118.cradles.get(e.v.name), y = P.yaw; if (c) { c.x = P.x - Math.sin(y) * .9; c.z = P.z - Math.cos(y) * .9; c.y = groundY(Math.floor(c.x), Math.floor(c.z)) + 1; } } }
HH.on('actionsFor:filter', function (a) { try { if (!a) return a; const e = tgtEnt; if (BABY118.player && !a.some(x => /^Put .* down/.test(x.n || ''))) { const n = st114First(BABY118.player); a.unshift({ n: 'Put ' + n + ' down in the cradle', ic: '', fn: () => baby118Put('cradle') }); }
  else if (e && baby118Is(e) && !BABY118.player && !a.some(x => /^Pick up/.test(x.n || ''))) a.unshift({ n: 'Pick up ' + st114First(e), ic: '', fn: () => baby118Pick(e) }); } catch (_) {} return a; }, { id: 'actionsFor@baby118', owner: 'claudeB', order: 121 });
HH.on('combatTick:before', function () { try { const e = BABY118.player; if (e && (e.dead || CB.lock || CB.swing || P.dead || BODY63.carry)) { BABY118.player = null; } } catch (_) {} }, { id: 'combatTick@baby118-hold', owner: 'claudeB', order: 118 });
/* placed every frame from the combat tick (a baby far from the player is not updated by the entity loop, but its mother may be) */
HH.on('combatTick:before', function (dt) { try { if (!running || bmOn || !(dt > 0)) return; for (const e of villagers()) if (baby118Is(e) && !e.carried63 && !(CARRY63.task && CARRY63.task.e === e)) baby118Place(e, Math.min(dt, .1)); } catch (err) { BABY118.err = String(err && err.message || err); } }, { id: 'combatTick@baby118', owner: 'claudeB', order: 119 });
/* and its own brain stays paused when the entity loop does reach it */
HH.on('updateEnt:gate', function (e) { return !(baby118Is(e) && !e.carried63 && !(CARRY63.task && CARRY63.task.e === e)); }, { id: 'updateEnt@baby118', owner: 'claudeB', order: -117 });
/* flags for the pose: the baby (carried or in the cradle) and the mother holding it */
HH.on('humanDraw:after', function (e) { try { const q = HU.q.length ? HU.q[HU.q.length - 1] : null; if (!q || q.e !== e) return;
  if (baby118Is(e) && e.baby118) { q.o.baby118 = e.baby118; q.o.babyT118 = (e.t || 0) + (dnaOf(e).uid % 7); }
  else if (e.holdBaby118 && e.holdBaby118.mom118 === e && !e.holdBaby118.dead) { q.o.holdBaby118 = 1; q.o.babyStill118 = Math.hypot(e.vx || 0, e.vz || 0) < .3; } } catch (_) {} }, { id: 'humanDraw@baby118', owner: 'claudeB', order: 119 });
/* the goatskin wrap: drawn on the baby's bones right after it is drawn. A furred bundle from the feet to the chest, the hide's
   edge folded over at the top, a crossed wrap and a tie of fibre cord; cream hide with brown patches, the colours of the island goats */
function baby118Swaddle(dn, age, ok, eff, L) { const D = meshFor(dn, age, ok, eff).D, ft = rope118Bone(8, D.shin - .02), fr = rope118Bone(10, D.shin - .02), ch = rope118Bone(1, -.03), hp = rope118Bone(0, 0);
  const f = [(ft[0] + fr[0]) / 2, (ft[1] + fr[1]) / 2, (ft[2] + fr[2]) / 2], ax = [ch[0] - f[0], ch[1] - f[1], ch[2] - f[2]], len = Math.hypot(...ax) || 1, n = ax.map(v => v / len), R = Math.max(.07, D.shX * .95);
  const hide = [.86, .8, .68], patch = [.5, .38, .26], cord = [.62, .5, .3]; rope118Begin(L);
  const P = k => [f[0] + ax[0] * k, f[1] + ax[1] * k, f[2] + ax[2] * k];
  rope118Seg(P(-.04), P(.33), R * .9, 1, hide); rope118Seg(P(.3), P(.7), R, 1, hide); rope118Seg(P(.66), P(1.02), R * 1.02, 1, hide);
  rope118Seg(P(.42), P(.58), R * 1.03, 1, patch); rope118Seg(P(.12), P(.2), R * .93, 1, patch);
  rope118Ring(P(1.0), n, R * 1.05, R * .22, 12, 0, hide); /* the folded edge at the chest */ rope118Ring(P(.24), n, R * .95, .012, 10, .5, cord); rope118Ring(P(.82), n, R * 1.04, .012, 10, 1.1, cord);
  rope118Seg(P(-.05), P(-.02), R * .6, 1, patch); restoreProgE(); }
HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) { try { if (opts && opts.baby118 && L && L.vp) baby118Swaddle(dn, age, ok, eff, L); } catch (err) { BABY118.err = String(err && err.message || err); } }, { id: 'drawHumanMesh@baby118', owner: 'claudeB', order: 800001 });
HH.on('poseBones:pose', function (A, D, dn, o) { try { if (!o) return; const red = S.reduce ? .5 : 1;
  if (o.baby118) { const t = o.babyT118 || 0, wave = Math.sin(t * 2.3) * Math.max(0, Math.sin(t * .7)) * red, kick = Math.sin(t * 3.1) * Math.max(0, Math.sin(t * .9 + 1)) * red;
    /* on its back: the body pitched back, knees up, fists by the face */
    A.P0[0] = .06; A.P0[1] = -1.45; A.P0[2] = 0; A.P0[3] = o.baby118 === 'cradle' ? Math.sin(t * 1.1) * .06 * red : 0;
    A.T1[0] = .2; A.T1[1] = 0; A.T1[2] = 0; A.H1[0] = .35; A.H1[1] = .3 * Math.sin(t * .5) * red; A.H1[2] = 0;
    /* swaddled in a goatskin: arms folded on the chest, legs together and straight inside the wrap; only the bundle wriggles */
    A.la = -.35 + .08 * wave; A.ra = -.35 - .08 * wave; A.lf = A.rf = -2.2; A.lz = .25; A.rz = -.25; A.T1[2] = .06 * kick;
    A.legs = [.05, -.05, .05, -.05]; A.kL = A.kR = 0;
    if (o.face) { o.face.lid = o.baby118 === 'cradle' ? .7 : .1; } else o.face = { lid: o.baby118 === 'cradle' ? .7 : .1 }; return; }
  if (o.holdBaby118) { const t = performance.now() / 1000, rock = o.babyStill118 ? Math.sin(t * 1.6) * .06 * red : 0;
    /* a cradle hold: both upper arms forward and in, elbows bent so the forearms lie flat across the chest, the left a little higher
       where the head rests; the head tips down toward the baby */
    A.la = -.25; A.ra = -.25; A.lf = -1.3; A.rf = -1.2; A.lz = -.18; A.rz = .18; o._ly = .95; o._ry = -.95; A.H1[0] += .35; A.T1[1] += rock; A.T1[0] -= .04; } } catch (_) {} },
  { id: 'poseBones@baby118', owner: 'claudeB', order: 1181 });
/* the cradles: a little box on two rockers, drawn where an uncarried baby lies */
function baby118Box(L, x, y, z, yaw, w, h, d, ox, oy, oz, col, rk) { const m = BABY118.m, cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(rk), sr = Math.sin(rk);
  /* R = Ry(yaw) * Rz(rock): the cradle rocks about its own long axis; the unit cube (centred, side 1) is scaled to w, h, d */
  const X = [cy * cr, sr, -sy * cr], Y = [-cy * sr, cr, sy * sr], Z = [sy, 0, cy];
  m.set([X[0] * w, X[1] * w, X[2] * w, 0, Y[0] * h, Y[1] * h, Y[2] * h, 0, Z[0] * d, Z[1] * d, Z[2] * d, 0, x + X[0] * ox + Y[0] * oy + Z[0] * oz, y + X[1] * ox + Y[1] * oy, z + X[2] * ox + Y[2] * oy + Z[2] * oz, 1]);
  gl.uniform4f(progE.u.uColor, col[0], col[1], col[2], 1); gl.uniformMatrix4fv(progE.u.uModel, false, m); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6); }
HH.on('drawAmbient:after', function (L0) { try { if (!running || bmOn) return; let any = false;
  for (const e of villagers()) { if (!baby118Is(e) || e.baby118 !== 'cradle') continue; const c = BABY118.cradles.get(e.v.name); if (!c || Math.hypot(c.x - camEx, c.z - camEz) > 30) continue;
    if (!any) { any = true; restoreProgE(); gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, L0.sk.sc); gl.uniform1f(progE.u.uSkyLevel, L0.sk.lvl); gl.uniform1f(progE.u.uAmb, L0.amb); gl.uniform1f(progE.u.uSunF, 1); gl.uniform1f(progE.u.uBL, 0); gl.uniform1f(progE.u.uEmit, 0); setFogU(progE, L0.fogNear, L0.fogFar, L0.fogCol); }
    const rk = Math.sin(cbNow() * 1.1 + (c.yaw * 3)) * .06 * (S.reduce ? .5 : 1), wd = [.44, .29, .15], dk = [.32, .2, .1], cl = [.82, .76, .62];
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .42, .05, .78, 0, .1, 0, wd, rk); /* floor */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .04, .22, .78, -.21, .22, 0, wd, rk); baby118Box(L0, c.x, c.y, c.z, c.yaw, .04, .22, .78, .21, .22, 0, wd, rk); /* sides */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .42, .3, .04, 0, .25, .39, dk, rk); baby118Box(L0, c.x, c.y, c.z, c.yaw, .42, .18, .04, 0, .2, -.39, dk, rk); /* head board (the head lies toward +z) and foot board */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .5, .06, .06, 0, .04, -.3, dk, rk * 2); baby118Box(L0, c.x, c.y, c.z, c.yaw, .5, .06, .06, 0, .04, .3, dk, rk * 2); /* rockers */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .36, .03, .66, 0, .14, 0, [.36, .25, .14], rk); /* straw mattress */ baby118Box(L0, c.x, c.y, c.z, c.yaw, .37, .025, .36, 0, .3, -.18, cl, rk); /* blanket over the legs */ }
  if (any) restoreProgE(); } catch (err) { BABY118.err = String(err && err.message || err); } }, { id: 'drawAmbient@baby118', owner: 'claudeB', order: 119 });
HH.baby118 = { stat: () => Object.assign({ err: BABY118.err || null }, BABY118.stat), cradles: () => [...BABY118.cradles.entries()] };
/* ===================== [BABY v118] END ===================== */

/* ===================== [FAMILY v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026 (Jessie: "make sure the game guides you a lot as to how to have kids").
   The family path already existed (romance talk, Court at 40, Propose at 70, a finished home, "Start a family", a baby two days
   later), but nothing in the game told you so outside a long manual. Now:
   - a FAMILY GUIDE in Pause: the six steps with ticks, where you are, exactly what to press next, the numbers (romance 23 of 40),
     and "Show me", which puts the quest marker on the person or the place;
   - a short nudge each time you reach a new step (once per step), saying what to do now;
   - for a wife made by force (v116), the step is her trust: the bond she needs, what raises it, and that cruelty can lock it.
   Works on every path. Claude A's "Share a meal" and weddings slot into steps 1 to 3. */
const FAM118 = { last: '', seen: {}, t: 0 };
function fam118Cands() { try { return villagers().filter(e => !e.dead && !e.hidden && (e.v.age ?? 30) >= 18 && !e.v.spouse && !e.hold63 && canRomance(e)).map(e => ({ e, r: FAM.rom[e.v.name] || 0 })).sort((a, b) => b.r - a.r); } catch (_) { return []; } }
function fam118Home() { try { if (lots.some(l => l.player && l.state === 'done')) return { done: true }; const h = typeof st115MyHouse === 'function' ? st115MyHouse() : null; if (h) return { done: true, dark: true }; const l = lots.find(q => q.player); return { done: false, lot: l || null }; } catch (_) { return { done: false }; } }
function fam118First(name) { return String(name || '').split(' ')[0]; }
/* where you are on the path, and what to do next */
function fam118Step() {
  const kids = (typeof myKids === 'function' ? myKids() : []).length, partner = FAM.partner ? partnerEnt() : null;
  if ((FAM.age || 0) < 18) return { n: 0, title: 'Grow up first', text: 'Family comes when you are a grown adult (18).' };
  if (kids >= 6) return { n: 7, title: 'A full house', text: 'Six children is the most a household can have. Care for the ones you have: feed, hug and play with them from their menus.' };
  if (FAM.expect) { const d = Math.max(0, FAM.expect - dayCount); return { n: 6, title: 'A baby is on the way', text: 'The baby arrives in about ' + (d <= 0 ? 'a day' : d + ' day' + (d > 1 ? 's' : '')) + '. You will name them when they come. Babies sleep in a cradle by your door, or ride in their mother’s arms.', who: partner }; }
  if (partner) {
    if (partner.v.forced116) { const H = typeof st116Hold === 'function' ? st116Hold(partner) : null, b = Math.round(H ? H.bond || 0 : 0);
      if (H && (H.lock || !(H.free && b >= 70))) return { n: 5, title: H.lock ? fam118First(partner.v.name) + ' will never trust you' : 'Earn ' + fam118First(partner.v.name) + '’s trust', text: H.lock ? 'After what was done to her she will not bear your children. Nothing will change that.' : 'She was made to marry you. She will not have children until she trusts you: bond ' + b + ' of 70, and free of the rope. Sit with her every day, feed her, keep her safe; never strike her. Cruelty can lock her trust for good.', who: partner, prog: [b, 70] }; }
    const home = fam118Home();
    if (!home.done) return { n: 4, title: 'A home of your own', text: 'A baby needs a home. Build and finish a house of your own (Town, then a house plot; or Build). When it is finished, come back to ' + fam118First(partner.v.name) + '.', where: home.lot ? { x: home.lot.x, z: home.lot.z, y: home.lot.y } : null };
    return { n: 5, title: 'Start a family with ' + fam118First(partner.v.name), text: 'Talk to ' + fam118First(partner.v.name) + ', open Family and choose “Start a family”. A baby comes about two days later.' + (kids ? ' You have ' + kids + ' child' + (kids > 1 ? 'ren' : '') + '; up to six.' : ''), who: partner };
  }
  if (FAM.court) { const e = villagers().find(o => o.v.name === FAM.court && !o.dead), r = Math.round(FAM.rom[FAM.court] || 0);
    if (r < 70) return { n: 3, title: 'Win ' + fam118First(FAM.court) + ' over', text: 'You are courting ' + fam118First(FAM.court) + '. Romance ' + r + ' of 70. Talk to them every day (Romance), share a meal with them, bring gifts. At 70, propose.', who: e, prog: [r, 70] };
    return { n: 3, title: 'Propose to ' + fam118First(FAM.court), text: 'Romance is ' + r + '. Talk to ' + fam118First(FAM.court) + ', open Romance and choose “Propose”. If they say yes, there is a wedding.', who: e, prog: [r, 70] }; }
  const C = fam118Cands(), top = C[0];
  if (top && top.r >= 40) return { n: 2, title: 'Court ' + fam118First(top.e.v.name), text: fam118First(top.e.v.name) + ' is fond of you (romance ' + Math.round(top.r) + '). Talk to them, open Romance and choose “Court”. They may say not yet; try again another day.', who: top.e, prog: [top.r, 40] };
  return { n: 1, title: 'Find someone', text: 'Talk to an unmarried adult you like. Choose Romance in the talk menu, share a meal with them, give gifts, and come back each day. At romance 40 you can court them.' + (top ? ' Closest so far: ' + fam118First(top.e.v.name) + ' (' + Math.round(top.r) + ' of 40).' : ''), who: top ? top.e : null, prog: top ? [top.r, 40] : null };
}
const FAM118_STEPS = ['Find someone', 'Court them', 'Win them over and propose', 'A home of your own', 'Start a family', 'The baby comes'];
function fam118Mark(s) { const e = s.who; if (e && !e.dead) NAV69.target = { x: e.x, y: e.y, z: e.z, title: s.title, person: uid68(e), chosen71: true, fam118: 1 };
  else if (s.where) NAV69.target = { x: s.where.x, y: s.where.y, z: s.where.z, title: s.title, person: 0, chosen71: true, fam118: 1 }; }
function fam118Open() { const s = fam118Step(), n = s.n;
  const list = FAM118_STEPS.map((t, i) => { const k = i + 1, st = k < n ? '✓' : k === n ? '→' : '·'; return '<li style="margin:.25em 0;' + (k === n ? 'font-weight:600' : k < n ? 'opacity:.7' : 'opacity:.55') + '">' + st + ' ' + t + '</li>'; }).join('');
  const prog = s.prog ? '<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.12);margin:.5em 0"><div style="height:8px;border-radius:5px;width:' + Math.min(100, Math.round(100 * s.prog[0] / s.prog[1])) + '%;background:#c9a45c"></div></div>' : '';
  const kids = (typeof myKids === 'function' ? myKids() : []).length;
  panel70('Family guide', '<ol style="list-style:none;padding:0;margin:0 0 .8em">' + list + '</ol><h3 style="margin:.2em 0">' + htmlText67(s.title) + '</h3><p>' + htmlText67(s.text) + '</p>' + prog +
    (kids ? '<p class="small">Babies under one ride in their mother’s arms, or sleep in the cradle by your door. Open a child’s menu to hug, feed, play and tuck them in; they grow as the days pass.</p>' : '') +
    '<p class="small">Anyone can be courted: settlers and island people alike. Children of an island mother grow up island side; of a settler mother, settler side.</p>',
    [['fam118show', s.who || s.where ? 'Show me' : 'Close', () => { closePanel(); if (s.who || s.where) fam118Mark(s); }], ['fam118close', 'Close', closePanel]]); }
HH.on('openPause:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#fam118Btn')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'fam118Btn'; b.type = 'button';
  const s = fam118Step(); b.innerHTML = 'Family guide<small>' + htmlText67(s.title) + '</small>'; const r = p.querySelector('#disp118Pause') || p.querySelector('[data-a="resume"]');
  (r || p).insertAdjacentElement(r ? 'afterend' : 'beforeend', b); b.addEventListener('click', ev => { ev.stopPropagation(); fam118Open(); }); } catch (_) {} }, { id: 'openPause@family118', owner: 'claudeB', order: 119 });
/* a nudge each time you reach a new step, once; and the marker follows a moving person */
HH.on('combatTick:before', function (dt) { try { if (!running || inMenu || bmOn || !(dt > 0)) return; FAM118.t -= dt; if (FAM118.t > 0) return; FAM118.t = 1.5;
  const T = NAV69.target; if (T && T.fam118 && T.person) { const e = typeof actor69 === 'function' ? actor69(T.person) : null; if (e) { T.x = e.x; T.y = e.y; T.z = e.z; } }
  const s = fam118Step(); if (s.n < 2 && !Object.keys(FAM.rom || {}).length) return; /* quiet until you have shown any interest */
  const key = s.n + '|' + s.title; if (key === FAM118.last) return; FAM118.last = key; if (FAM118.seen[key]) return; FAM118.seen[key] = 1;
  toast('fam118', 'Family · ' + s.title + '. ' + s.text.split('. ').slice(0, 2).join('. ') + (/[.!?]$/.test(s.text.split('. ').slice(0, 2).join('. ')) ? '' : '.') + ' (Pause → Family guide)', 7000); } catch (_) {} }, { id: 'combatTick@family118', owner: 'claudeB', order: 120 });
/* the guide also sits in a partner's or a sweetheart's talk menu */
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt; if (!a || !e || !e.v || (e.v.name !== FAM.partner && e.v.name !== FAM.court && !(FAM.rom && FAM.rom[e.v.name] >= 20))) return a; if (!a.some(x => x.n === 'Family guide')) a.push({ n: 'Family guide', ic: '', fn: () => fam118Open() }); } catch (_) {} return a; }, { id: 'actionsFor@family118', owner: 'claudeB', order: 120 });
HH.family118 = { step: () => { const s = fam118Step(); return { n: s.n, title: s.title, text: s.text, who: s.who ? s.who.v.name : null, prog: s.prog || null }; }, open: fam118Open };
/* ===================== [FAMILY v118] END ===================== */

/* ===================== [IDENTITY v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026. Jessie: research mestizaje in Puerto Rico, Haiti and the DR and build a similar system. You are culturally
   Keilan (indigenous), Kastila (European) or Keistila (her word: Keilan + Kastila). It can shift over a life. Laws: Keistila stand below
   settlers (unless they marry up) and above the Originals and the enslaved, and a law can change it. They speak a Spanish that comes out of
   Keilan, by side (Jessie: "both, by side"): raised island side, Tolvaana (Bea's mixed speech, like Kreyòl in Haiti); raised Castilian side,
   island Castilian: plain Castilian full of Keilan words for island things, the way Puerto Rican and Dominican Spanish kept hamaca, huracán,
   bohío, casabe. By the time you play the heir the Crown is in power (Jessie: "Crown rules, laws stay"): Castilian is the language of record,
   casta is the law again if the founder ended it, and every other law the founder passed stands until the heir changes it.
   Cultural identity, not race:
     Keilan   raised in an island hearth           (lean <= -35)
     Kastila  raised Castilian                     (lean >= 35)
     Keistila (keis.TI.la) of both hearths         (between). Islanders also say tavikeila, "of two hearths" (tavi two, keila hearth).
              The friar's book writes the colonial word, mestizo. What the Crown writes and what people call themselves are not the same.
   Start (the mother decides, Jessie's rule): island mother and settler father -25 (Keistila, island side); settler mother and island father
   +45 (Kastila, raised Castilian); two island parents -80; two settlers +80; nobody known: Originals -85, everyone else +85.
   Drift, once a day: toward the household, the spouse and the dress (taught island dress pulls island side). Children move fast, adults
   slowly. Under the Crown (the heir's time) Castilian pulls a little on everyone who is not an Original.
   The book (city-law-engine 'keistila', rank -1 labourer; settlers are commoners 0; Originals and the enslaved have no colonial rank):
   born of both hearths → keistila; an Original living the Castilian way and married to a settler → keistila; a Keistila Castilian in every
   way (lean 60+, 16+, a wholly Kastila household) can pass and be written a settler. Marrying a free settler raises them one (engine rule).
   Everything is kept on the person's dna (saved with the town), so it survives a reload. */
const IDN118 = { day: -1, t: 0, heir: false, stat: { people: 0, keilan: 0, kastila: 0, keistila: 0, passed: 0, written: 0, isle: 0, tolvaana: 0 } };
const IDN118_NAME = { keilan: 'Keilan', kastila: 'Kastila', keistila: 'Keistila' };
/* island Castilian: Keilan words kept for island things and for family, said inside Castilian (shown here in English like all Castilian) */
const ISLE118_WORDS = [[/\bhammocks?\b|\bbeds?\b/i, 'huvel', 'bed'], [/\bflatbread\b/i, 'lameki', 'island flatbread'], [/\bgrandmother\b|\bgrandfather\b|\bgrandma\b|\bgrandpa\b/i, 'nunu', 'grandparent'],
  [/\bgoats?\b/i, 'keremi', 'cliff goat'], [/\bwild pigs?\b|\bhill pigs?\b/i, 'solotin', 'hill pig'], [/\bthe woods\b|\bthe forest\b/i, 'the olvun', 'the woods'], [/\bbowl\b/i, 'kumo', 'bowl'],
  [/\bcooking pot\b|\bpot\b/i, 'kuleno', 'fire pot'], [/\bthe Pale\b/, 'the nuvetan', 'the Pale'], [/\bhousehold\b/i, 'tamosen', 'household'], [/\bguest\b/i, 'veste', 'guest'], [/\bpath\b/i, 'tolmi', 'path'],
  [/\bthe bloom\b/i, 'the Ruvei', 'the bloom'], [/\bmother\b|\bmama\b|\bmom\b/i, 'inu', 'mother']];
const ISLE118_LINES = ['Nunu says the Ruvei comes early this year. I hung the samel at the veesa.', 'Too hot for a bed tonight. I will sleep in the huvel.', 'Bring the kumo, the lameki is still warm.',
  'The keremi got into the ulun again. Help me chase them out?', 'Inu keeps a kaisola in the window for anyone out late.', 'The friar writes me mestizo. My nunu calls me tavikeila. I answer to both.',
  'Do not take the tolmi through the olvun after dark. The nuvetan walk it.', 'Mass in the morning, then the solotin hunt. That is a good Sunday.'];
function idn118Band(l) { return l <= -35 ? 'keilan' : l >= 35 ? 'kastila' : 'keistila'; }
function idn118IsOrig(e) { try { return !!(e && e.v && (e.v.native63 || originalWearPerson(dnaOf(e)))); } catch (_) { return false; } }
function idn118Gen() { try { const C = CITY112.eng; return C ? (C.succession().generation || 1) : 1; } catch (_) { return 1; } }
function idn118Parents(e) { if (typeof baby118Parents === 'function') { const R = baby118Parents(e); if (R.known) return R; }
  const mom = typeof baby118Mother === 'function' ? baby118Mother(e) : null; return { mom, dad: typeof baby118Father === 'function' ? baby118Father(e, mom) : null }; }
function idn118Lean(x) { if (x === 'player' || x === P) { let pl = null; try { pl = playerDNA().idn118 || P.idn118; } catch (_) {} return pl ? pl.lean : 70; } return x && x.v && x.v.idn118 ? x.v.idn118.lean : 0; }
function idn118Of(e) { if (!e || !e.v) return null; if (e.v.idn118) { try { const d0 = dnaOf(e); if (d0 && !d0.idn118) d0.idn118 = e.v.idn118; } catch (_) {} return e.v.idn118; } const dn = dnaOf(e); if (dn && dn.idn118) return e.v.idn118 = dn.idn118;
  let lean, born = null; const { mom, dad } = (e.v.parent || e.v.parents66) ? idn118Parents(e) : { mom: null, dad: null };
  if (mom) { const side = x => x === 'player' ? idn118Lean('player') < 0 : idn118IsOrig(x) || (x.v.idn118 && x.v.idn118.lean < 0); const mo = side(mom), da = dad ? side(dad) : null;
    if (mo && da === false) { lean = -25; born = 'keistila'; } else if (!mo && da) { lean = 45; born = 'keistila'; } else if (mo) lean = -80; else lean = 80; }
  else lean = idn118IsOrig(e) ? -85 : 85;
  const I = { lean, born: born || idn118Band(lean), crown: null, day: typeof dayCount === 'number' ? dayCount : 0 }; if (dn) dn.idn118 = I; return e.v.idn118 = I; }
/* speech by side, set once while the child is small (Tolvaana island side, island Castilian Castilian side) */
function idn118Tongue(e) { const I = idn118Of(e); if (!I || e.v.p118 || I.born !== 'keistila' || I.tongue != null) return; const T = typeof tongues72 === 'function' ? tongues72() : null, age = e.v.age ?? 30;
  if (!T) return; if (age >= 6) { const t0 = tongueOf72(e) || {}; I.tongue = t0.first === 'tolvaana' ? 'tolvaana' : t0.isle118 ? 'isle' : ''; return; } /* old enough to have a tongue already: keep it */ const t = tongueOf72(e) || {};
  if (I.lean < 0 && typeof mix118On === 'function' && !mix118On()) { storeTongue72(e, Object.assign(t, { first: 'keilan', keilan: 100, castilian: Math.max(t.castilian || 0, 40), shore: Math.max(t.shore || 0, 30) })); I.tongue = ''; return; } /* v118.3 claudeA: the founder's time has no creole yet; the heir's first day turns these children to Tolvaana */
  if (I.lean < 0) storeTongue72(e, Object.assign(t, { first: 'tolvaana', shore: 100, keilan: Math.max(t.keilan || 0, 60), castilian: Math.max(t.castilian || 0, 50) }));
  else storeTongue72(e, Object.assign(t, { first: 'castilian', castilian: 100, keilan: Math.max(t.keilan || 0, 30), shore: Math.max(t.shore || 0, 40), isle118: 1 }));
  I.tongue = I.lean < 0 ? 'tolvaana' : 'isle'; }
function idn118Isle(e) { try { const t = e && e.v && (e.v.tongue72 || (typeof tongueOf72 === 'function' && tongues72() ? tongueOf72(e) : null)); return !!(t && t.isle118) || !!(e && e.v && e.v.idn118 && e.v.idn118.tongue === 'isle'); } catch (_) { return false; } }
function idn118Spouse(e) { try { const C = typeof city112 === 'function' ? city112() : null, rec = C && C.person(pid112(e)); if (rec && rec.spouse) return rec.spouse === pid112(P) ? 'player' : byPid112(rec.spouse);
  return typeof FAM !== 'undefined' && FAM.partner && e.v.name === FAM.partner ? 'player' : null; } catch (_) { return null; } }
/* once a day: drift toward the household, the spouse and the dress; under the Crown, a little toward Castilian */
function idn118Daily() {
  const all = villagers().filter(e => e.v && !e.dead); const byHome = new Map(); for (const e of all) { idn118Of(e); const h = e.v.home; if (h == null) continue; if (!byHome.has(h)) byHome.set(h, []); byHome.get(h).push(e); }
  const st = IDN118.stat, heir = idn118Gen() >= 2; st.people = st.keilan = st.kastila = st.keistila = st.isle = st.tolvaana = 0;
  for (const e of all) { const I = e.v.idn118, age = e.v.age ?? 30, orig = idn118IsOrig(e); if (e.v.p118) continue; /* the mainland peoples: Claude A's [PEOPLES v118] keeps their identity */
    const hh = e.v.home != null ? byHome.get(e.v.home) || [] : []; let n = 0, sum = 0; for (const o of hh) if (o !== e) { sum += o.v.idn118.lean; n++; }
    let target = n ? sum / n : I.lean;
    const sp = idn118Spouse(e); if (sp) target = target * .6 + idn118Lean(sp) * .4;
    try { if (!orig && typeof dressContext83 === 'function' && dressContext83(dnaOf(e))) target -= 15; } catch (_) {}
    if (heir && !orig) target += 8; /* the Crown's town: Castilian is how you get on */
    if (orig && I.lean < -60) target = Math.min(target, -60); /* an Original raised on the island keeps the island in them */
    const rate = age < 16 ? .05 : .008; I.lean = Math.max(-100, Math.min(100, I.lean + (target - I.lean) * rate));
    st.people++; st[idn118Band(I.lean)]++; if (I.tongue === 'isle') st.isle++; else if (I.tongue === 'tolvaana') st.tolvaana++; idn118Crown(e, hh, sp); }
}
/* the friar's book: who the Crown writes down as what */
function idn118Crown(e, hh, sp) { if (e.v && e.v.p118) return; const C = typeof city112 === 'function' ? city112() : null; if (!C || typeof pid112 !== 'function') return; const id = pid112(e); if (!id) return;
  const I = e.v.idn118, rec = C.person(id); if (!rec) return; const g = rec.group, age = e.v.age ?? 30;
  let want = null, why = '';
  if (I.born === 'keistila' && (g === 'settlers' || g === 'other' || g === 'originals') && !I.passed) { want = 'keistila'; why = 'born of both hearths'; }
  else if (g === 'originals' && I.lean >= 0 && sp && idn118Lean(sp) >= 35) { want = 'keistila'; why = 'written mestizo: lives the Castilian way, married to a settler'; }
  else if (g === 'keistila' && !I.exposed118 && I.lean >= 60 && age >= 16 && hh.length > 1 && hh.filter(o => o !== e).every(o => idn118Band(o.v.idn118.lean) === 'kastila')) { want = 'settlers'; why = 'passed: lives, speaks and dresses Castilian'; }
  if (!want || want === g) return; const r = C.setGroup(id, want, 'idn118:' + id + ':' + want, dayCount, why);
  if (r && r.ok && !r.unchanged) { if (want === 'settlers') { I.passed = dayCount; IDN118.stat.passed++; } else IDN118.stat.written++; I.crown = want;
    if (Math.hypot(e.x - P.x, e.z - P.z) < 40 && age >= 12) toast('idn118', 'Fray Tomás writes ' + e.v.name + ' into the book as ' + (want === 'settlers' ? 'a Castilian' : 'mestizo') + '.', 4200); } }
/* dress follows the band (the [ISLANDWEAR] mixed dress) */
function idn118Dress(e) { if (e.v && e.v.p118) return; const dn = dnaOf(e); if (!dn) return; const I = idn118Of(e), band = idn118Band(I.lean), orig = idn118IsOrig(e) && I.born !== 'keistila';
  const mix = (typeof mix118On !== 'function' || mix118On()) && (band === 'keistila' || (band === 'keilan' && !orig && !dn.islandBorn115)) ? 1 : 0; /* v118.3 claudeA: the mixed dress is a culture of the heir's time */ if ((dn.mix118 | 0) !== mix) { dn.mix118 = mix; dn._v = (dn._v || 0) + 1; }
  if (band === 'kastila' && dn.islandBorn115 && !orig) { dn.islandBorn115 = false; dn._v = (dn._v || 0) + 1; } }
/* the heir's time: the Crown is in power */
function idn118HeirEra(ev) { try { const C = city112(); if (!C || IDN118.heirDay === dayCount) return; IDN118.heirDay = dayCount; const L = C.laws(), restored = (L.casta || 'kept') === 'abolished';
  if (restored) C.setCasta(true, 'casta118:crown:' + (ev && ev.generation || idn118Gen()), dayCount);
  const T = typeof tongues72 === 'function' ? tongues72() : null, off = T && typeof officialTongue72 === 'function' ? officialTongue72() : 'castilian'; if (T) T.record118 = 'castilian';
  const lines = ['The Crown holds the island now. A governor’s seal is on every paper.', 'The friar’s book and every Crown paper are kept in Castilian' + (off !== 'castilian' ? '. The town still speaks ' + TONGUE_LABEL72[off] + ' in public; the Crown does not listen to it.' : '.'),
    restored ? 'Casta is the law again: people of both hearths are written below the settlers. Nobody already raised is lowered.' : 'Casta is the law: people of both hearths are written below the settlers, and marrying a free settler raises them.', 'Every other law you inherited stands until you change it.'];
  setTimeout(() => { try { if (running) panel70('The Crown is in power', lines.map(x => '<p>' + htmlText67(x) + '</p>').join(''), [['idn118Ok', 'Go on', () => closePanel()]]); } catch (_) {} }, 2600);
  campaignEvent70 && campaignEvent70('crown118', 'The Crown holds the island. Castilian is the language of record.', 0); } catch (err) { IDN118.err = String(err && err.message || err); } }
HH.on('city:succession', function (ev) { if (ev && ev.phase === 'complete') idn118HeirEra(ev); }, { id: 'city:succession@identity118', owner: 'claudeB', order: 122 });
HH.on('combatTick:before', function (dt) { try { if (!running || !(dt > 0)) return; IDN118.t -= dt; if (IDN118.t > 0) return; IDN118.t = 2.5; IDN118.heir = idn118Gen() >= 2;
  for (const e of villagers()) if (e.v && !e.dead) { idn118Of(e); idn118Tongue(e); idn118Dress(e); }
  if (dayCount !== IDN118.day) { const first = IDN118.day < 0; IDN118.day = dayCount; if (!first) idn118Daily(); else for (const e of villagers()) if (e.v && !e.dead) idn118Crown(e, [], null); }
  /* island Castilian is heard now and then near you */
  const now = now71(); if (!(IDN118.barkAt > now)) { IDN118.barkAt = now + 40 + Math.random() * 50; const near = villagers().filter(e => !e.dead && e.v && (e.v.age ?? 30) >= 5 && !e.v.captive && !e.v.sleeping && idn118Isle(e) && Math.hypot(e.x - P.x, e.z - P.z) < 12);
    if (near.length) { const e = near[(Math.random() * near.length) | 0]; npcSay(e, ISLE118_LINES[(Math.random() * ISLE118_LINES.length) | 0], 5200); } }
} catch (err) { IDN118.err = String(err && err.message || err); } }, { id: 'combatTick@identity118', owner: 'claudeB', order: 122 });
/* island Castilian speakers say the island words inside their Castilian (English shown first time each word is heard) */
const ISLE118_SEEN = new Set();
function isle118Say(text) { let n = 0; for (const [re, w, gl] of ISLE118_WORDS) { if (n >= 2) break; if (re.test(text)) { text = text.replace(re, ISLE118_SEEN.has(w) ? w : w + ' (' + gl + ')'); ISLE118_SEEN.add(w); n++; } }
  for (const [w, gl] of [['samel', 'herb smoke'], ['veesa', 'door'], ['ulun', 'field'], ['kaisola', 'night light for those coming home'], ['tavikeila', 'of two hearths'], ['olvun', 'the woods'], ['nuvetan', 'the Pale'], ['huvel', 'bed'], ['kumo', 'bowl'], ['lameki', 'island flatbread'], ['keremi', 'cliff goats'], ['nunu', 'grandparent'], ['inu', 'mother'], ['tolmi', 'path'], ['solotin', 'hill pig'], ['Ruvei', 'the bloom']])
    if (!ISLE118_SEEN.has(w) && new RegExp('\\b' + w + '\\b(?! \\()').test(text)) { text = text.replace(new RegExp('\\b' + w + '\\b(?! \\()'), w + ' (' + gl + ')'); ISLE118_SEEN.add(w); }
  return text; }
npcSay = HH.host('npcSay', npcSay, 'npcSay#identity118');
HH.on('npcSay:gate', function (e, text, ms) { try { if (IDN118.inSay || typeof text !== 'string' || text[0] === '\u0001' || !idn118Isle(e)) return true; IDN118.inSay = 1; try { npcSay(e, isle118Say(text), ms); } finally { IDN118.inSay = 0; } return false; } catch (_) { IDN118.inSay = 0; return true; } }, { id: 'npcSay@identity118', owner: 'claudeB', stage: 'npcSay#identity118' });
/* new people are registered in the ledger by their birth */
groupOf112 = HH.host('groupOf112', groupOf112, 'groupOf112#identity118');
HH.on('groupOf112:filter', function (g, e) { try { if (!e || e === P || !e.v) return g; const I = idn118Of(e); if (I && I.born === 'keistila' && !I.passed && (g === 'settlers' || g === 'other' || g === 'originals')) return 'keistila'; } catch (_) {} return g; }, { id: 'groupOf112@identity118', owner: 'claudeB', stage: 'groupOf112#identity118' });
/* who is this? in any talk menu */
function idn118Card(e) { const I = idn118Of(e), band = idn118Band(I.lean), C = typeof city112 === 'function' ? city112() : null, rec = C && typeof pid112 === 'function' ? C.person(pid112(e)) : null;
  const side = I.lean < -10 ? 'island side' : I.lean > 10 ? 'Castilian side' : 'between the two'; const g = rec ? rec.group : (idn118IsOrig(e) ? 'originals' : null);
  const book = g === 'meiskeila' ? 'The friar’s book writes them pardo.' : g === 'ladino' ? 'The friar’s book writes them ladino.' : g === 'originals' ? 'The friar’s book does not count them: an Original.' : g === 'keistila' ? 'The friar’s book writes them mestizo.' : g === 'enslaved' ? 'The book writes them as property.' : 'The friar’s book writes them Castilian' + (I.passed ? ' (they passed).' : '.');
  const rank = rec && rec.rank != null ? ' Colonial rank: ' + rankName112(rec.rank) + '.' : g === 'originals' || g === 'enslaved' ? ' No colonial rank.' : '';
  const t = I.tongue === 'tolvaana' ? ' Speaks Tolvaana first.' : I.tongue === 'isle' ? ' Speaks island Castilian, full of Keilan words.' : '';
  const P118 = e.v.p118 && typeof e.v.p118 === 'object' ? e.v.p118 : null, PN = { ndasaro: 'Ndasaro, of the Saro river', talowe: 'Tálowe, of the forest towns', hirombe: 'Hirombe, of the rice islands', bigbaka: 'Bigbaka, the ship people', nasi: 'of a Keilan hearth and the mainland' + (P118 && P118.tongue2 && TONGUES118[P118.tongue2] ? ' (' + TONGUES118[P118.tongue2].name + ')' : '') /* v1.1 claudeA: switchers are not Vaana Nasi */, ladino: 'ladino', 'keistila-main': 'Meiskeila, of three hearths', meiskeila: 'Meiskeila, of three hearths (Keilan, Castilian and mainland). They speak Meisvaana' };
  const what = P118 ? (PN[P118.people] || 'of the mainland') + '.' : band === 'keistila' ? 'Keistila, of both hearths' + (I.born === 'keistila' ? ', raised ' + side : '') + '. Islanders say tavikeila.' : band === 'keilan' ? 'Keilan: of the island hearths.' : 'Kastila: Castilian in their ways.';
  const z = e.v.zeal118, zt = z == null ? '' : z >= 70 ? ' Holds hard to the Crown’s law' + (e.v.overseer118 ? ': the overseer.' : e.v.job && e.v.job.k === 'guard' ? ': on the watch.' : '.') : z >= 55 ? ' Stands with the watch.' : z < 20 ? ' Keeps their distance from the watch.' : '';
  toast('idn118', st114First(e) + ' · ' + what + t + ' ' + book + rank + zt, 7500); }
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt; if (!a || !e || !e.v || e.dead || (e.v.age ?? 30) < 1 || e.type !== 'villager') return a; if (!a.some(x => /^Who is/.test(x.n || ''))) a.push({ n: 'Who is ' + st114First(e) + '?', ic: '', fn: () => idn118Card(e) }); } catch (_) {} return a; }, { id: 'actionsFor@identity118', owner: 'claudeB', order: 122 });
/* the town's languages panel: island Castilian and the Crown's record */
tonguesPanel72 = HH.host('tonguesPanel72', tonguesPanel72, 'tonguesPanel72#identity118');
HH.on('tonguesPanel72:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#isle118')) return; const isle = villagers().filter(e => !e.dead && idn118Isle(e)).length, heir = idn118Gen() >= 2;
  const d = document.createElement('div'); d.id = 'isle118'; d.innerHTML = (isle ? '<p>' + htmlText67(isle + (isle === 1 ? ' person speaks' : ' people speak') + ' island Castilian: plain Castilian that keeps Keilan words for island things and family, huvel, lameki, nunu, inu.') + '</p>' : '') + (heir ? '<p>' + htmlText67('The Crown keeps every record in Castilian.') + '</p>' : '');
  const back = p.querySelector('.small'); (back || p).insertAdjacentElement(back ? 'beforebegin' : 'beforeend', d); } catch (_) {} }, { id: 'tonguesPanel72@identity118', owner: 'claudeB', stage: 'tonguesPanel72#identity118' });
/* the casta law, in the People and laws panel */
openSettlement112 = HH.host('openSettlement112', openSettlement112, 'openSettlement112#identity118');
HH.on('openSettlement112:after', function () { try { const C = city112(); if (!C) return; const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#casta118')) return; const L = C.laws(), kept = (L.casta || 'kept') !== 'abolished';
  const n = villagers().filter(e => { const r = C.person(pid112(e)); return r && r.group === 'keistila' && !e.dead; }).length;
  const note = document.createElement('div'); note.className = 'note'; note.id = 'casta118'; note.innerHTML = '<b>Law · casta ' + (kept ? 'kept' : 'abolished') + '</b><p>' + htmlText67(kept ? 'The Crown writes people of both hearths (Keistila, mestizo in the book) a rank below settlers and above the Originals. Marrying a free settler raises them. ' + n + ' written Keistila now.' : 'People of both hearths stand as commoners beside the settlers. ' + n + ' written Keistila.') + '</p>';
  const notes = p.querySelectorAll('.note'); const after = [...notes].find(x => /slavery/i.test(x.textContent)) || notes[notes.length - 1]; if (after) after.insertAdjacentElement('afterend', note); else p.appendChild(note);
  const btn = document.createElement('button'); btn.className = 'btn'; btn.id = 'casta118Btn'; btn.type = 'button'; btn.textContent = kept ? 'Abolish casta' : 'Keep casta again'; note.appendChild(btn);
  btn.addEventListener('click', ev => { ev.stopPropagation(); const back = CITY112.panelBack;
    panel70(kept ? 'Abolish casta?' : 'Keep casta again?', '<p>' + htmlText67(kept ? 'Everyone of both hearths is raised to commoner at once, and children born to both start there. The book still says who their parents were.' : 'New Keistila start below the settlers again. Nobody already raised is lowered.') + '</p>',
      [['casta118Yes', kept ? 'Abolish it' : 'Keep it', () => { const r = C.setCasta(!kept, 'casta118:' + (kept ? 'abolish' : 'keep') + ':' + dayCount + ':' + (L.revision || 0), dayCount); if (r && r.raised && r.raised.length) toast('law112', r.raised.length + ' people of both hearths now stand as commoners.', 4200); openSettlement112(back); }], ['casta118No', 'Back', () => openSettlement112(back)]]); });
} catch (err) { IDN118.err = String(err && err.message || err); } }, { id: 'openSettlement112@identity118', owner: 'claudeB', stage: 'openSettlement112#identity118' });
/* Keilan lexicon: Keistila and tavikeila */
try { if (typeof KEILAN72 !== 'undefined' && !KEILAN72.lexicon.some(w => w.w === 'tavikeila')) { KEILAN72.lexicon.push({ w: 'tavikeila', gloss: 'of two hearths: someone raised by an island hearth and a Castilian one', short: 'of two hearths', pos: 'noun', tier: 3, say: 'ta.vi.KEI.la' }); try { if (typeof LEX72 !== 'undefined' && LEX72.set) LEX72.set('tavikeila', KEILAN72.lexicon[KEILAN72.lexicon.length - 1]); } catch (_) {} } } catch (_) {}

/* ---------- Meiskeila (Jessie, 26 Nov): a child of a Keistila and a ladino (or any mainland) parent is Meiskeila, "of three hearths"
   (Keilan meis three + keila hearth; islanders already say tavikeila, two hearths). Their own culture: a three-way creole, Meisvaana
   (proposed name, "three-speech": Tolvaana's island grammar carrying Bigbaka and Abla words for gods, kin, food and grief), dress of
   all three hearths in one, and the Crown's book writes them pardo, at rank -1.5 (day labourer): below Keistila, above ladino.
   Claude A's 'keistila-main' children are the same people and are renamed here; children of later-generation ladino or Meiskeila
   parents are caught too. ---------- */
const MEIS118 = { t: 0, made: 0 };
function meis118Side(x) { if (!x || x === 'player') return { kei: false, main: false }; try { const R = x.v && (x.v.p118 || (dnaOf(x) && dnaOf(x).p118)), I = x.v && x.v.idn118, C = typeof city112 === 'function' ? city112() : null, g = C && typeof pid112 === 'function' ? (C.person(pid112(x)) || {}).group : null;
  const pp = R && R.people, mainP = ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'ladino'].includes(pp) || g === 'ladino', meis = pp === 'meiskeila' || pp === 'keistila-main' || g === 'meiskeila';
  return { kei: meis || (I && I.born === 'keistila') || g === 'keistila', main: meis || mainP }; } catch (_) { return { kei: false, main: false }; } }
function meis118Check(e) { if (!e || !e.v || e.dead || (e.v.age ?? 30) >= 1.2 || (typeof mix118On === 'function' && !mix118On())) return false; /* v118.3 claudeA: Meiskeila are of the heir's time */ const R = e.v.p118; if (R && R.people === 'meiskeila') return false;
  let ps = []; try { const B = typeof baby118Parents === 'function' ? baby118Parents(e) : null; if (B && B.known) ps = [B.mom, B.dad].filter(Boolean); } catch (_) {}
  const S = ps.map(meis118Side), is = (R && R.people === 'keistila-main') || (S.some(a => a.kei) && S.some(a => a.main) && !(S.length === 2 && S.every(a => a.kei && !a.main)));
  if (!is) return false; const mainPar = ps.find((p, i) => S[i].main && p !== 'player'), origin = (mainPar && mainPar.v.p118 && (mainPar.v.p118.origin || mainPar.v.p118.people)) || (R && R.origin) || 'ndasaro';
  const obj = Object.assign(R || {}, { people: 'meiskeila', origin: ['ndasaro', 'talowe', 'hirombe'].includes(origin) ? origin : 'ndasaro', tongue2: 'meisvaana', born: R && R.born != null ? R.born : dayCount });
  e.v.p118 = obj; try { dnaOf(e).p118 = obj; } catch (_) {} const I = { lean: 0, born: 'meiskeila', crown: 'meiskeila', day: dayCount }; e.v.idn118 = I; try { dnaOf(e).idn118 = I; } catch (_) {}
  try { const C = city112(); if (C && C.person(pid112(e))) C.setGroup(pid112(e), 'meiskeila', 'meis118:' + pid112(e), dayCount, 'born of three hearths'); } catch (_) {} MEIS118.made++; return true; }
HH.on('combatTick:before', function (dt) { try { MEIS118.t -= dt || 0; if (MEIS118.t > 0) return; MEIS118.t = 2; if (!MEIS118.tongue) MEIS118.tongue = (meis118Tongue(), 1); for (const e of villagers()) meis118Check(e); } catch (err) { IDN118.err = String(err && err.message || err); } }, { id: 'combatTick@meiskeila118', owner: 'claudeB', order: 121 });
groupOf112 = HH.host('groupOf112', groupOf112, 'groupOf112#meiskeila118');
HH.on('groupOf112:filter', function (g, e) { try { if (e && e !== P && e.v && e.v.p118 && e.v.p118.people === 'meiskeila') return 'meiskeila'; } catch (_) {} return g; }, { id: 'groupOf112@meiskeila118', owner: 'claudeB', stage: 'groupOf112#meiskeila118' });
/* half steps on the rank ladder */
const RANKS118_HALF = { '-2.5': 'bound servant', '-1.5': 'day labourer', '-0.5': 'free labourer', '0.5': 'smallholder', '1.5': 'yeoman', '2.5': 'master', '3.5': 'hidalgo', '4.5': 'lord' };
rankName112 = HH.host('rankName112', rankName112, 'rankName112#meiskeila118');
HH.on('rankName112:filter', function (name, r) { try { if (r != null && Math.round(r) !== r && RANKS118_HALF[String(r)]) return RANKS118_HALF[String(r)]; } catch (_) {} return name; }, { id: 'rankName112@meiskeila118', owner: 'claudeB', stage: 'rankName112#meiskeila118' });
/* Meisvaana, for Claude A's speech lines (TONGUES118 shape) */
function meis118Tongue() { try { if (typeof TONGUES118 !== 'undefined' && !TONGUES118.meisvaana) TONGUES118.meisvaana = { name: 'Meisvaana', note: 'the three-way creole of the Meiskeila: Tolvaana’s island grammar carrying Bigbaka and Abla words for gods, kin, food and grief (proposed by Claude B; Keilan canon is Claude A and Bea’s to confirm)',
  greet: ['Ndoli ne? Ndoli, tha.', 'Peace? Peace, I saw it.'], free: ['Mi ta orro, tha.', 'I am free, I saw it.'], home: ['Kasa mi aki. Meis keila, un kasa.', 'My home is here. Three hearths, one house.'],
  lines: [['Inu mi ta ladino, tata mi ta tavikeila. Mi ta meiskeila.', 'My mother is ladino, my father of two hearths. I am of three hearths.'], ['Nasi il vene ku gbaka. Kasa nasi aki.', 'We came by ship. Our house is here.'], ['Ma Osaro eta mira nasi, tha.', 'The sea mother is watching us. I saw it.'], ['Santu de papel, Fàyi de kasa.', 'A paper saint, and Fàyi at home.'], ['Amave eta. Trae lameki, nunu.', 'I am hungry. Bring flatbread, grandmother.'], ['Kura il dise pardo. Nunu dise meiskeila.', 'The priest says pardo. Grandmother says meiskeila.']] }; } catch (_) {} } /* registered on the first tick: Claude A's TONGUES118 is declared later in the file */
try { if (typeof KEILAN72 !== 'undefined' && !KEILAN72.lexicon.some(w => w.w === 'meiskeila')) KEILAN72.lexicon.push({ w: 'meiskeila', gloss: 'of three hearths: someone of an island hearth, a Castilian one and a mainland one', short: 'of three hearths', pos: 'noun', tier: 3, say: 'meis.KEI.la' }); } catch (_) {}
HH.identity118 = { of: e => { const I = idn118Of(e); return I ? Object.assign({ band: idn118Band(I.lean) }, I) : null; }, band: idn118Band, daily: idn118Daily, heirEra: idn118HeirEra, isle: idn118Isle, say: isle118Say, stat: () => Object.assign({ err: IDN118.err || null, heir: idn118Gen() >= 2 }, IDN118.stat) };
/* ===================== [IDENTITY v118] END ===================== */

/* ===================== [FAMBOOK v118] BEGIN ===================== */
/* owner claudeB, 25 Nov 2026. Jessie: each family has a family book noting all its ancestors, and it can be forged for higher standing.
   Her answers: forge both ways (pay a scribe or bribe Fray Tomás, or write it yourself if you write Castilian); found out = a fine and a fall
   below where you started, and sometimes the Crown is harsh to make an example (jail or exile); the Crown also sells a legal pardon, like the
   real gracias al sacar (1795), expensive, only once the Crown is in power (the heir's time); the Crown reads back to the GRANDPARENTS (as the
   real limpieza de sangre proofs did); a forgery can hide Keilan ancestors, claim a noble line, erase an enslaved ancestor, or lift an
   Original to Keistila; other families forge too; the book is a real book in each house; Fray Tomás is bribable and uneasy about it.
   Two optional side quests: "A Page for <child>" (a mother asks you to get her Keistila son written Castilian) and, once you play the heir,
   "Two Hearths" (stay islander with your mother's hearth, or work your way into Castilian society on the island).
   The book (CAMP70.fambook118, saved with the campaign): one line per person ever seen, with mother and father, what they truly were and
   what the book SAYS they were. A forgery changes what an ancestor's line says, so it lifts (and endangers) every living descendant at once.
   The Crown reads a person by their parents and grandparents: any Original or Keistila among them writes you Keistila (mestizo); a parent or
   grandparent written enslaved writes you one rank lower (born of the enslaved). Everything here goes through city-law-engine setGroup and
   adjustRank, so ranks, marriages and the casta law all keep working. */
const FB118 = { t: 0, day: -1, ui: null, near: null, stat: { lines: 0, forged: 0, caught: 0, harsh: 0, graces: 0, npcForged: 0 } };
const FB118_GROUP = { originals: 'an Original of the island hearths', keistila: 'mestizo (of both hearths)', settlers: 'Castilian', crew: 'Castilian', enslaved: 'enslaved', ladino: 'ladino (of the mainland, Castilian-speaking)', meiskeila: 'pardo (Meiskeila, of three hearths)', mainland: 'of the mainland', other: 'not written' };
const FB118_LOW = ['originals', 'keistila', 'ladino', 'mainland', 'meiskeila'];
const FB118_NOBLE = ['Don Rodrigo de Valdecañas, hidalgo, of old Christian blood', 'Don Pedro Ortiz de Zárate, hidalgo of Álava', 'Doña Leonor de Guzmán, of an old Christian house of Sevilla', 'Don Martín de Arriaga, knight of Santiago'];
function fb118S() { if (typeof campaignOn70 !== 'function' || !campaignOn70()) return null; return CAMP70.fambook118 ||= { people: {}, ids: {}, forge: {}, seq: 0, q: {}, grace: {} }; }
function fb118Pid(x) { if (!x) return null; if (x === 'player' || x === P) return pid112(P); return pid112(x); }
function fb118Ent(pid) { try { return pid === pid112(P) ? P : byPid112(pid); } catch (_) { return null; } }
function fb118Name(x) { return x === P ? (typeof FAM !== 'undefined' && FAM.me) || 'You' : x && x.v ? x.v.name : '?'; }
function fb118Coin() { return Math.floor(law.purse || 0); }
function fb118Write() { try { const L = letters72(); return L ? Math.round(L.write?.latin || 0) : 0; } catch (_) { return 0; } }
function fb118Heir() { try { return (CITY112.eng.succession().generation || 1) >= 2; } catch (_) { return false; } }
function fb118Friar() { return villagers().find(o => o.v && o.v.name === 'Fray Tomás' && !o.dead) || null; }
function fb118Truth(e) { try { if (e && e !== P && e.v && e.v.p118) { const C = city112(), r = C && C.person(pid112(e)), g = r && r.group; if (typeof enslaved72 === 'function' && enslaved72(e)) return 'enslaved'; return g === 'ladino' || g === 'keistila' || g === 'meiskeila' ? g : (['keistila-main', 'meiskeila'].includes(e.v.p118.people) ? 'meiskeila' : 'mainland'); } if (e === P) { const I = playerDNA().idn118; return I && I.born === 'keistila' ? 'keistila' : I && I.lean <= -35 && I.born !== 'kastila' ? 'originals' : 'settlers'; }
  const I = typeof idn118Of === 'function' ? idn118Of(e) : null; if (typeof enslaved72 === 'function' && enslaved72(e)) return 'enslaved'; if (I && I.born === 'keistila') return 'keistila'; if (idn118IsOrig(e)) return 'originals'; return 'settlers'; } catch (_) { return 'settlers'; } }
/* every few seconds: write everyone into the book (once written, a line keeps its parents) */
function fb118Scan() { const B = fb118S(); if (!B) return; const all = villagers().filter(e => e.v && !e.dead);
  for (const e of [P, ...all]) { const pid = fb118Pid(e); if (!pid) continue; let L = B.people[pid];
    if (!L) { L = B.people[pid] = { n: fb118Name(e), s: e === P ? (FAM.sex || '') : e.v.sex || '', m: null, f: null, g: null, sl: 0, born: dayCount, d: null };
      if (e !== P) { const R = typeof baby118Parents === 'function' ? baby118Parents(e) : { known: false }; if (R.known) { L.m = R.mom ? fb118Pid(R.mom) : null; L.f = R.dad ? fb118Pid(R.dad) : null; } } FB118.stat.lines++; }
    L.n = fb118Name(e); const tg = fb118Truth(e); if (tg === 'enslaved') { L.sl = 1; L.g = idn118IsOrig(e) ? 'originals' : (L.g && L.g !== 'enslaved' ? L.g : 'settlers'); } else L.g = tg; }
  for (const [pid, L] of Object.entries(B.people)) if (L.d == null && pid !== pid112(P) && !all.some(e => fb118Pid(e) === pid)) L.d = dayCount; }
/* what the book says about one line (forgeries and grace included) */
function fb118Says(pid) { const B = fb118S(), L = B && B.people[pid]; if (!L) return null; const F = L.wf ? B.forge[L.wf] : null, live = F && !F.found;
  return { g: live && L.wg ? L.wg : L.grace && L.gg ? L.gg : L.g, sl: live && L.wsl === 0 ? 0 : L.grace && L.gsl === 0 ? 0 : L.sl, forged: !!(live && (L.wg || L.wsl === 0)), grace: !!L.grace }; }
function fb118Anc(pid, depth) { const B = fb118S(), out = []; const walk = (id, d, rel) => { const L = B.people[id]; if (!L || d > depth) return; for (const [k, r] of [['m', 'mother'], ['f', 'father']]) if (L[k] && B.people[L[k]]) { out.push({ pid: L[k], d, rel: d === 1 ? r : (d === 2 ? 'grand' : 'great-'.repeat(d - 2) + 'grand') + r }); walk(L[k], d + 1); } }; walk(pid, 1); return out; }
/* the Crown's reading: parents and grandparents */
function fb118Reading(pid) { const B = fb118S(), L = B && B.people[pid]; if (!L) return null; const me = fb118Says(pid), anc = fb118Anc(pid, 2);
  let g = me.g === 'originals' ? (L.lift && !(B.forge[L.lift] || {}).found ? 'keistila' : 'originals') : me.g === 'enslaved' ? 'enslaved' : 'settlers';
  if (g === 'settlers' && me.g === 'keistila' && !anc.length) g = 'keistila'; /* no parents written: the book's own word stands */
  if (g === 'settlers' && (me.g === 'ladino' || me.g === 'mainland' || me.g === 'meiskeila')) g = me.g === 'meiskeila' ? 'meiskeila' : 'ladino';
  if (g === 'settlers' || g === 'ladino') { const low = anc.map(a => (fb118Says(a.pid) || {}).g), mn = low.some(x => x === 'ladino' || x === 'mainland' || x === 'meiskeila') || g === 'ladino', kl = low.some(x => x === 'originals' || x === 'keistila' || x === 'meiskeila');
    g = mn && kl ? 'meiskeila' : mn ? 'ladino' : kl ? 'keistila' : g; } /* both a Keilan-side and a mainland-side line: Meiskeila, written pardo */
  const stain = anc.some(a => { const s = fb118Says(a.pid); return s && s.sl; }) ? 1 : 0; const noble = L.noble && (L.noble === 'grace' || !(B.forge[L.nobleF] || {}).found) ? 1 : 0; return { g, stain, noble }; }
/* write the reading into the Crown's ledger (only where the book decides: never touches Originals unless lifted, or the enslaved) */
function fb118Apply(pid, why, evid) { const C = city112(), B = fb118S(); if (!C || !B) return; const L = B.people[pid], rec = C.person(pid); if (!L || !rec) return; const R = fb118Reading(pid);
  if (rec.group === 'enslaved' || (rec.group === 'originals' && R.g !== 'keistila')) return; const want = rec.group === 'crew' && R.g === 'settlers' ? 'crew' : R.g;
  if (want !== rec.group && (want === 'settlers' || want === 'keistila' || want === 'ladino' || want === 'meiskeila')) { try { C.setGroup(pid, want, evid + ':g', dayCount, why); } catch (_) {} }
  const mark = (L.stainOn ? 1 : 0), wantStain = R.stain; if (mark !== wantStain) { C.adjustRank(pid, wantStain ? -1 : 1, evid + ':s', dayCount, wantStain ? 'born of the enslaved' : 'written free born'); L.stainOn = wantStain; }
  const nob = L.nobleOn ? 1 : 0; if (nob !== R.noble) { C.adjustRank(pid, R.noble ? 1 : -1, evid + ':n', dayCount, R.noble ? 'of a noble line' : 'the noble line struck out'); L.nobleOn = R.noble; }
  const e = fb118Ent(pid), I = e === P ? playerDNA().idn118 : e && e.v && e.v.idn118; if (I) { if (want === 'settlers' && I.born === 'keistila') I.passed = I.passed || dayCount; if (want === 'keistila') I.passed = 0; } }
function fb118Desc(pid) { const B = fb118S(), out = []; for (const [id, L] of Object.entries(B.people)) if (L.d == null && id !== pid && fb118Anc(id, 2).some(a => a.pid === pid)) out.push(id); return out; }
/* ---------- forging ---------- */
const FB118_KIND = { hide: 'Hide the Keilan ancestors', noble: 'Claim a noble line', free: 'Erase an enslaved ancestor', lift: 'Write an Original as Keistila' };
function fb118Can(pid, kind) { const B = fb118S(), L = B.people[pid]; if (!L) return false; const anc = fb118Anc(pid, 2), says = a => fb118Says(a.pid) || {};
  if (kind === 'hide') return L.g !== 'originals' && anc.some(a => FB118_LOW.includes(says(a).g));
  if (kind === 'noble') return fb118Reading(pid).g === 'settlers' && !L.noble; if (kind === 'free') return anc.some(a => says(a).sl);
  if (kind === 'lift') return L.g === 'originals' && !L.lift && !L.grace; return false; }
function fb118Price(kind, how) { const base = { hide: 90, noble: 140, free: 80, lift: 70 }[kind]; const f = fb118Friar();
  if (how === 'friar') { const r = f ? friendOf(f) : 0; return Math.round(base * Math.max(.7, 1.6 - r / 100)); } if (how === 'scribe') return Math.round(base * .6); if (how === 'grace') return { hide: 400, noble: 600, free: 350, lift: 300 }[kind]; return 0; }
function fb118Quality(how) { return how === 'friar' ? 88 : how === 'scribe' ? 60 : how === 'self' ? Math.round(25 + fb118Write() * .65) : 100; }
function fb118Forge(pid, kind, how, opt = {}) { const B = fb118S(), L = B.people[pid]; if (!B || !L || !fb118Can(pid, kind)) return { ok: false, why: 'nothing to change' };
  const cost = opt.free ? 0 : fb118Price(kind, how); if (how === 'self' && fb118Write() < 30) return { ok: false, why: 'You cannot write Castilian well enough yet (' + fb118Write() + '/30).' };
  if (how === 'friar') { const f = fb118Friar(); if (!f) return { ok: false, why: 'Fray Tomás is not here to keep the book.' }; if (!opt.npc && friendOf(f) < -15) return { ok: false, why: 'Fray Tomás will not even let you near the book.' }; }
  if (how === 'grace' && !fb118Heir()) return { ok: false, why: 'The Crown sells its grace only once it holds the island.' };
  if (cost && !opt.npc && !pay(cost)) return { ok: false, why: 'Not enough coin (' + cost + ').' };
  const before = (city112().person(pid) || {}).rank, anc = fb118Anc(pid, 2), id = 'f' + (++B.seq);
  if (how === 'grace') { if (kind === 'hide') for (const a of anc) { const A = B.people[a.pid]; if (FB118_LOW.includes(fb118Says(a.pid).g)) { A.grace = 1; A.gg = 'settlers'; } }
    if (kind === 'free') for (const a of anc) { const A = B.people[a.pid]; if (A.sl) { A.grace = 1; A.gsl = 0; } } if (kind === 'noble') L.noble = 'grace'; if (kind === 'lift') { L.grace = 1; L.lift = 'grace'; }
    B.grace[id] = { pid, kind, day: dayCount, cost }; FB118.stat.graces++; }
  else { const F = B.forge[id] = { id, pid, kind, how, q: fb118Quality(how), day: dayCount, cost, by: opt.npc ? 'npc' : 'player', before, found: 0, lines: [] };
    if (kind === 'hide') for (const a of anc) { const A = B.people[a.pid]; if (FB118_LOW.includes(fb118Says(a.pid).g)) { A.wg = 'settlers'; A.wf = id; F.lines.push(a.pid); } }
    if (kind === 'free') for (const a of anc) { const A = B.people[a.pid]; if (A.sl) { A.wsl = 0; A.wf = id; F.lines.push(a.pid); } }
    if (kind === 'noble') { L.noble = 'forged'; L.nobleF = id; L.nobleName = FB118_NOBLE[(B.seq + pid.length) % FB118_NOBLE.length]; }
    if (kind === 'lift') L.lift = id; FB118.stat[opt.npc ? 'npcForged' : 'forged']++;
    if (how === 'friar' && !opt.npc) { const f = fb118Friar(); if (f) { addFriend(f, -3); F.friarUneasy = 1; } } }
  const touched = new Set([pid]); if (kind === 'hide' || kind === 'free') for (const a of anc) for (const d of fb118Desc(a.pid)) touched.add(d);
  for (const t of touched) fb118Apply(t, how === 'grace' ? 'by the Crown’s grace' : 'the family book', 'fb118:' + id + ':' + t);
  try { HH.run('family:book', { kind, how, who: pid, id, day: dayCount, npc: !!opt.npc }); } catch (_) {}
  return { ok: true, id, cost, q: how === 'grace' ? 100 : B.forge[id].q, touched: [...touched] }; }
/* daily: forgeries can come to light; other families forge too */
function fb118Daily() { const B = fb118S(); if (!B) return; const heir = fb118Heir();
  for (const F of Object.values(B.forge)) { if (F.found) continue; const knows = F.lines.filter(id => { const e = fb118Ent(id); return e && e !== P && !e.dead && (e.v.age ?? 30) >= 14; }).length;
    let p = .012 * (100 - F.q) / 40 * (heir ? 1.8 : 1) * (1 + knows * .7); if (F.how === 'friar' && F.friarUneasy && fb118Friar() && friendOf(fb118Friar()) < 0) p += .01; if (Math.random() < Math.min(.25, p)) fb118Found(F); }
  if (Math.random() < .5) for (const e of villagers()) { if (e.dead || !e.v || (e.v.age ?? 30) < 18 || e === P) continue; const pid = fb118Pid(e), rec = city112() && city112().person(pid), I = e.v.idn118;
    if (!rec || rec.group !== 'keistila' || !I || I.lean < 30 || Math.random() > .015) continue; const kind = fb118Can(pid, 'hide') ? 'hide' : fb118Can(pid, 'free') ? 'free' : null; if (!kind) continue;
    const r = fb118Forge(pid, kind, Math.random() < .7 ? 'friar' : 'scribe', { npc: 1 }); if (r.ok) break; } }
function fb118Found(F, by) { const B = fb118S(), C = city112(); if (!B || !C || F.found) return; F.found = dayCount; FB118.stat.caught++; const L = B.people[F.pid], who = L ? L.n : 'someone', anc = F.lines.slice();
  const touched = new Set([F.pid]); for (const a of anc) for (const d of fb118Desc(a)) touched.add(d); for (const t of touched) { fb118Apply(t, 'a forged family book found out', 'fb118:found:' + F.id + ':' + t); const e = fb118Ent(t), I = e === P ? playerDNA().idn118 : e && e.v && e.v.idn118; if (I) I.exposed118 = dayCount; }
  for (const t of touched) { const rec = C.person(t); if (!rec || rec.rank == null) continue; const floor = (F.before ?? rec.rank) - 1; if (rec.rank > floor && t === F.pid) C.adjustRank(t, floor - rec.rank, 'fb118:fall:' + F.id + ':' + t, dayCount, 'a forged family book: written below where they began'); }
  const mine = F.by === 'player' || touched.has(pid112(P)), fine = Math.round((F.cost || 60) * 1.5), harsh = Math.random() < (fb118Heir() ? .4 : .25);
  let text = 'The friar’s book is corrected: ' + who + '’s family book was forged' + (by === 'player' ? ' (you reported it).' : '.');
  if (mine) { const paid = Math.min(fine, fb118Coin()); law.purse -= paid; town.coin += paid; text += ' You are fined ' + paid + ' coins.'; try { addStandings({ settlers: -4, crown: -6 }, 'a forged family book', { public: true }); } catch (_) {} }
  else try { addStandings({ crown: by === 'player' ? 3 : 0 }, 'reporting a forged book', { public: false }); } catch (_) {}
  if (harsh) { FB118.stat.harsh++; const e = fb118Ent(F.pid);
    if (mine) { text += ' The Crown makes an example: two nights in the stocks.'; setTimeout(() => fb118Jail(), 2200); }
    else if (e && e !== P && !e.dead) { if (Math.random() < .5 && typeof warnDeparture69 === 'function' && warnDeparture69(e, true)) text += ' The Crown makes an example: ' + e.v.name + ' is ordered off the island.'; else { e.v.stocks118 = dayCount + 2; text += ' The Crown makes an example: ' + e.v.name + ' is put in the stocks for two days.'; } } }
  try { crier(text); } catch (_) {} toast('fb118', text, 7000); try { campaignEvent70('fambook118', text, 0); } catch (_) {}
  try { HH.run('family:bookFound', { id: F.id, who: F.pid, mine, harsh, day: dayCount }); } catch (_) {}
  if (F.quest) { const Q = B.q[F.quest]; if (Q) Q.found = dayCount; } }
function fb118Jail() { try { const f = $('#fade'); f.style.transition = 'opacity 1.2s'; f.style.opacity = 1; inMenu = true; setTimeout(() => { tod = .01; dayCount += 2; try { computeLandValue(); } catch (_) {}
  const desk = props.find(q => q.tid === 'constable') || props.find(q => q.tid === 'watch'); const tx = desk ? desk.cx + 2 : (town.hall ? town.hall.cx + 3 : P.x), tz = desk ? desk.cz + 2 : (town.hall ? town.hall.cz + 3 : P.z);
  P.x = tx; P.z = tz; P.y = groundY(Math.floor(tx), Math.floor(tz)) + 1.05; P.vx = P.vy = P.vz = 0; P.hunger = Math.max(20, P.hunger - 30); P.thirst = Math.max(20, P.thirst - 30); f.style.opacity = 0; inMenu = false;
  toast('fb118', 'Two nights in the stocks. People walked past and looked.', 5000); }, 1600); } catch (_) {} }
/* the stocks for a townsperson: they stand at the watch until the day comes */
HH.on('updateEnt:gate', function (e) { try { if (!e || !e.v || !(e.v.stocks118 > dayCount)) return true; const desk = props.find(q => q.tid === 'constable') || props.find(q => q.tid === 'watch') || town.hall;
  if (desk) { e.x = (desk.cx || P.x) + 1.4; e.z = (desk.cz || P.z) + 1.4; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; } e.vx = e.vz = 0; e.v.cur = 'stocks'; return false; } catch (_) { return true; } }, { id: 'updateEnt@fambook118', owner: 'claudeB', order: 118 });
/* ---------- the book, on the page ---------- */
function fb118Line(pid, rel, showTrue, own) { const B = fb118S(), L = B.people[pid]; if (!L) return ''; const s = Object.assign({}, fb118Says(pid)); if (own && own.g !== s.g) { s.g = own.g; s.forged = s.forged || L.g !== own.g; } let t = '<b>' + htmlText67(L.n) + '</b>' + (rel ? ' · ' + rel : '') + (L.d != null ? ' · dead' : '') + ': ' + FB118_GROUP[s.g] + (s.sl ? ', enslaved' : '');
  if (s.grace) t += ' <i>(by the Crown’s grace)</i>'; if (showTrue && s.forged) t += ' <i>(the ink is newer here: truly ' + FB118_GROUP[L.g] + (L.sl ? ', enslaved' : '') + ')</i>';
  if (L.noble) t += '<br><span class="small">descends, the book says, from ' + htmlText67(L.noble === 'grace' ? 'an old Christian line confirmed by the Crown' : L.nobleName) + '</span>'; return '<div class="note">' + t + '</div>'; }
function fb118Page(pid, back) { const B = fb118S(); if (!B) return; fb118Scan(); const L = B.people[pid]; if (!L) return; const mineFam = fb118Mine(pid), sharp = fb118Write() >= 50, anc = fb118Anc(pid, 6), R = fb118Reading(pid), rec = city112().person(pid) || {};
  let h = '<p>' + htmlText67('The Crown reads the parents and grandparents. ') + '<b>' + htmlText67(L.n + ' is written ' + FB118_GROUP[R.g] + (R.stain ? ', born of the enslaved' : '') + (R.noble ? ', of a noble line' : '') + '.') + '</b>' + (rec.rank != null ? ' ' + htmlText67('Colonial rank: ' + rankName112(rec.rank) + '.') : '') + '</p>';
  h += fb118Line(pid, '', mineFam || sharp, R); let gen = 0; for (const a of anc) { if (a.d !== gen) { gen = a.d; h += '<p class="small">' + ['', 'Parents', 'Grandparents (the Crown reads to here)', 'Great-grandparents', 'Older'][Math.min(4, gen)] + '</p>'; } h += fb118Line(a.pid, a.rel, mineFam || sharp); }
  if (!anc.length) h += '<p class="small">' + htmlText67(L.g === 'originals' ? 'The friar wrote no parents: the island hearths keep their own count, in marks.' : 'Parents not written here: they came from Castile.') + '</p>';
  const btns = []; if (mineFam) for (const k of Object.keys(FB118_KIND)) if (fb118Can(pid, k)) btns.push(['fb118k' + k, FB118_KIND[k] + '…', () => fb118Ways(pid, k, back)]);
  if (!mineFam && sharp) { const F = Object.values(B.forge).find(F => !F.found && (F.pid === pid || F.lines.some(x => anc.some(a => a.pid === x)))); if (F) btns.push(['fb118rep', 'Report the forgery to the friar', () => { fb118Found(F, 'player'); const owner = fb118Ent(F.pid); if (owner && owner !== P) addFriend(owner, -25); closePanel(); }]); }
  btns.push(['fb118back', 'Back', () => back ? back() : closePanel()]); panel70('Family book · ' + L.n, h, btns); }
function fb118Mine(pid) { if (pid === pid112(P)) return true; const e = fb118Ent(pid); if (!e || e === P) return false; try { return isKid(e) || e.v.name === FAM.partner || (household72(e) && household72(e) === fb118MyHouse()); } catch (_) { return false; } }
function fb118MyHouse() { try { const k = myKids()[0] || partnerEnt(); return k ? household72(k) : null; } catch (_) { return null; } }
function fb118Ways(pid, kind, back) { const f = fb118Friar(), w = fb118Write(), heir = fb118Heir(), opts = [];
  if (f) opts.push(['fb118w1', 'Bribe Fray Tomás · ' + fb118Price(kind, 'friar') + ' coin', 'friar']); opts.push(['fb118w2', 'Pay a ship’s scribe · ' + fb118Price(kind, 'scribe') + ' coin', 'scribe']);
  opts.push(['fb118w3', 'Write it yourself' + (w < 30 ? ' (needs Castilian writing 30, you have ' + w + ')' : ' · your hand ' + w), 'self']); if (heir) opts.push(['fb118w4', 'Petition the Crown’s grace · ' + fb118Price(kind, 'grace') + ' coin, no risk', 'grace']);
  const L = fb118S().people[pid]; panel70(FB118_KIND[kind] + ' · ' + L.n, '<p>' + htmlText67(kind === 'hide' ? 'Every Original or Keistila parent and grandparent is written Castilian. Everyone who descends from them is lifted with it, and falls with it if it is found.' : kind === 'noble' ? 'An old Christian, hidalgo ancestor is written in. One rank higher.' : kind === 'free' ? 'The word enslaved is scraped off the page. Written free born: one rank higher.' : 'The Original is written Keistila: a colonial rank, below the settlers.') + '</p><p class="small">' + htmlText67('A friar’s hand is hard to doubt. A scribe’s is cheaper and easier to catch. Your own hand is as good as your writing. The Crown checks harder once it holds the island, and anyone alive who remembers the truth is a danger.') + '</p>',
    [...opts.map(([id, t, how]) => [id, t, () => { const r = fb118Forge(pid, kind, how); if (!r.ok) { toast('fb118', r.why, 4000); return; } toast('fb118', how === 'grace' ? 'The Crown’s seal is pressed into the page.' : how === 'friar' ? 'Fray Tomás writes slowly, and does not look at you.' : how === 'scribe' ? 'The scribe blots the page and pockets the coin.' : 'You copy the friar’s hand as well as you can.', 4500); fb118Page(pid, back); }]), ['fb118wb', 'Back', () => fb118Page(pid, back)]]); }
function fb118House(key, back) { const mem = villagers().filter(e => !e.dead && e.v && household72(e) === key); const mine = key && key === fb118MyHouse(); if (mine && !mem.includes(P)) mem.unshift(P); if (!mem.length) return;
  const marks = mem.some(e => e !== P && e.v && e.v.native63);
  panel70(marks ? 'The count of this house' : 'The family book', '<p>' + htmlText67(marks ? 'A goat hide, kept by the bed. A red mark for every person of this house, and for every one before them.' : 'A book bound in goat hide, kept by the bed. Every name in this house, and every name before them.') + '</p>', [...mem.slice(0, 7).map((e, i) => ['fb118h' + i, (e === P ? 'Your own page' : e.v.name + '’s page'), () => fb118Page(fb118Pid(e), () => fb118House(key, back))]), ['fb118hb', 'Close', () => back ? back() : closePanel()]]); }
/* ---------- the book in each house: drawn by the bed; read it with the button or Y ---------- */
function fb118Spot(b) { const S = fb118S(); S.spots ||= {}; const k = String(b.id); if (S.spots[k]) return S.spots[k];
  const cands = [[b.x - 1, b.z], [b.x + (b.W || 1), b.z], [b.x, b.z - 1], [b.x, b.z + (b.D || 1)]]; let at = cands[0]; for (const c of cands) { try { if (!get(c[0], b.y, c[1]) && !get(c[0], b.y + 1, c[1])) { at = c; break; } } catch (_) {} }
  return S.spots[k] = { x: at[0] + .5, y: b.y, z: at[1] + .5, yaw: (b.rot || 0) * Math.PI / 2 }; }
function fb118Books() { const out = [], seen = new Set(); for (const e of villagers()) { if (e.dead || !e.v) continue; const k = household72(e), b = propById(e.v.home); if (!k || !b || seen.has(k)) continue; seen.add(k); out.push({ key: k, at: fb118Spot(b) }); } return out; }
HH.on('drawAmbient:after', function (L0) { try { if (!running || bmOn || typeof baby118Box !== 'function' || !fb118S()) return; let any = false; const t = cbNow();
  for (const B of fb118Books()) { const c = B.at; if (Math.hypot(c.x - camEx, c.z - camEz) > 22) continue; if (HH.rooms16?.count?.(c)) continue; /* a Keilan house keeps its count in red marks on a hide, not in a book (055zzzzzzh) */
    if (!any) { any = true; restoreProgE(); gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, L0.sk.sc); gl.uniform1f(progE.u.uSkyLevel, L0.sk.lvl); gl.uniform1f(progE.u.uAmb, L0.amb); gl.uniform1f(progE.u.uSunF, 1); gl.uniform1f(progE.u.uBL, 0); gl.uniform1f(progE.u.uEmit, 0); setFogU(progE, L0.fogNear, L0.fogFar, L0.fogCol); }
    const wd = [.42, .27, .14], dk = [.28, .17, .09], hide = [.55, .4, .24], pg = [.9, .86, .74], near = FB118.near === B.key, lift = near ? .03 + Math.sin(t * 2) * .01 : 0;
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .36, .5, .3, 0, .25, 0, wd, 0); baby118Box(L0, c.x, c.y, c.z, c.yaw, .4, .04, .34, 0, .52, 0, dk, 0); /* a small chest by the bed */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .24, .05, .3, 0, .565 + lift, 0, hide, 0); baby118Box(L0, c.x, c.y, c.z, c.yaw, .22, .035, .27, .005, .565 + lift, 0, pg, 0); /* the book: goat hide boards, cream pages */
    baby118Box(L0, c.x, c.y, c.z, c.yaw, .025, .056, .3, -.12, .566 + lift, 0, dk, 0); /* spine */ baby118Box(L0, c.x, c.y, c.z, c.yaw, .02, .005, .16, .06, .6 + lift, .04, [.62, .12, .1], 0); /* a red ribbon marker */ }
  if (any) restoreProgE(); } catch (err) { FB118.err = String(err && err.message || err); } }, { id: 'drawAmbient@fambook118', owner: 'claudeB', order: 118 });
function fb118Btn(show) { let el = FB118.el; if (!el) { el = FB118.el = document.createElement('button'); el.id = 'fambook118'; el.type = 'button'; el.className = 'btn';
  el.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:30;width:auto;max-width:80vw;white-space:nowrap;padding:10px 18px;font-size:15px;display:none'; el.textContent = 'Read the family book'; el.title = 'Keyboard: Y';
  el.addEventListener('click', ev => { ev.stopPropagation(); fb118OpenNear(); }); document.body.appendChild(el); } el.style.display = show ? 'block' : 'none'; }
function fb118OpenNear() { if (!FB118.near || inMenu) return; fb118Btn(false); inMenu = true; paused = true; setHud(false); if (document.pointerLockElement) document.exitPointerLock(); fb118House(FB118.near); }
addEventListener('keydown', ev => { try { if (ev.code === 'KeyY' && running && !inMenu && FB118.near && !ev.repeat) { ev.preventDefault(); fb118OpenNear(); } } catch (_) {} });
HH.on('combatTick:before', function (dt) { try { if (!running || !(dt > 0) || !fb118S()) { fb118Btn(false); return; } FB118.t -= dt;
  let near = null; if (!inMenu && !P.dead) for (const B of fb118Books()) { const c = B.at; if (Math.hypot(c.x - P.x, c.z - P.z) < 1.5 && Math.abs(c.y - P.y) < 2) { near = B.key; break; } } FB118.near = near; fb118Btn(!!near);
  if (FB118.t > 0) return; FB118.t = 2.5; fb118Scan(); if (dayCount !== FB118.day) { const first = FB118.day < 0; FB118.day = dayCount; if (!first) fb118Daily(); }
  fbq118Tick(); } catch (err) { FB118.err = String(err && err.message || err); } }, { id: 'combatTick@fambook118', owner: 'claudeB', order: 123 });
/* your own family book from the pause menu */
HH.on('openPause:after', function () { try { if (!fb118S()) return; const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#fb118Pause')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'fb118Pause'; b.type = 'button'; b.textContent = 'Family book';
  b.addEventListener('click', ev => { ev.stopPropagation(); const back = () => openPause(); const key = fb118MyHouse(); if (key) fb118House(key, back); else fb118Page(pid112(P), back); }); const after = p.querySelector('#fam118Btn'); if (after) after.insertAdjacentElement('afterend', b); else p.appendChild(b); } catch (_) {} }, { id: 'openPause@fambook118', owner: 'claudeB', order: 118 });
/* read someone's family book while talking to them (only your own household's can be changed) */
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt; if (!a || !fb118S() || !e || !e.v || e.dead || e.type !== 'villager' || (e.v.age ?? 30) < 1) return a; a.push({ n: 'Ask to see the family book', ic: '', fn: () => fb118Page(fb118Pid(e)) }); } catch (_) {} return a; }, { id: 'actionsFor@fambook118', owner: 'claudeB', order: 118 });
/* a mestizo heir under casta cannot choose the town's language without the settlers behind them */
canDeclare72 = HH.host('canDeclare72', canDeclare72, 'canDeclare72#fambook118');
HH.on('canDeclare72:filter', function (why) { try { if (why || !fb118Heir()) return why; const C = city112(), rec = C && C.person(pid112(P)); if (rec && rec.group === 'keistila' && (C.laws().casta || 'kept') !== 'abolished' && standing('settlers') < 20) return 'The Crown’s men will not take a law from a mestizo steward unless the settlers stand behind you (settlers ' + standing('settlers') + '/20).'; } catch (_) {} return why; }, { id: 'canDeclare72@fambook118', owner: 'claudeB', stage: 'canDeclare72#fambook118' });
/* a person chosen as heir carries their book: when they become the player, their identity and Crown line come with them */
groupOf112 = HH.host('groupOf112', groupOf112, 'groupOf112#fambook118');
HH.on('groupOf112:filter', function (g, e) { try { if (e !== P || !fb118Heir()) return g; const I = playerDNA().idn118; if (I && I.born === 'keistila' && !I.passed) return 'keistila'; } catch (_) {} return g; }, { id: 'groupOf112@fambook118', owner: 'claudeB', stage: 'groupOf112#fambook118' });
/* ===================== side quests ===================== */
/* run with the same story scenes as the cast quests (playStoryScene69). Both are optional: a nudge once, a talk entry, and they wait. */
function fbq118Q(id) { const B = fb118S(); return B ? (B.q[id] ||= { stage: 'offer', day: dayCount }) : null; }
function fbq118Scene(e, id, title, line, choices) { return playStoryScene69({ id: 'fbq118-' + id + '-' + dayCount, actor: e, title, gesture: 'listen', line, choices: [...choices.filter(Boolean).map((c, i) => ({ id: 'c' + i, text: c[0], run: c[1] })), { id: 'later', text: 'Not now.', run: endStoryScene69 }] }); }
function fbq118Say(e, line) { return storyResponse69(e, line); }
function fbq118Journal(id, title, body) { try { if (typeof piece01JournalAdd === 'function') piece01JournalAdd(id, title, body); } catch (_) {} }
function fbq118Way(pid, kind, after) { const f = fb118Friar(), heir = fb118Heir(), w = fb118Write(); const go = how => () => { const r = fb118Forge(pid, kind, how); if (!r.ok) { toast('fb118', r.why, 4500); return; } after(how, r); };
  return [f && ['Pay Fray Tomás to write it · ' + fb118Price(kind, 'friar') + ' coin', go('friar')], ['Find a ship’s scribe · ' + fb118Price(kind, 'scribe') + ' coin', go('scribe')], w >= 30 && ['Write it in yourself · your hand ' + w, go('self')], heir && ['Petition the Crown’s grace · ' + fb118Price(kind, 'grace') + ' coin', go('grace')]]; }
/* quest 1: A Page for the child. A mother whose Keistila child is 12 to 17 asks for help. */
function fbq118Mother() { const C = city112(); if (!C) return null; for (const k of villagers()) { if (k.dead || !k.v || k === P) continue; const a = k.v.age ?? 30; if (a < 12 || a >= 18 || isKid(k)) continue; const rec = C.person(fb118Pid(k)); if (!rec || rec.group !== 'keistila') continue;
  const m = typeof baby118Mother === 'function' ? baby118Mother(k) : null; if (m && !m.dead && m !== P && (m.v.age ?? 30) >= 18 && friendOf(m) > -20) return { m, k }; } return null; }
function fbq118Page(e) { const Q = fbq118Q('page'), k = Q.kid ? villagers().find(o => o.v && o.v.name === Q.kid && !o.dead) : null, kpid = k && fb118Pid(k), f = fb118Friar();
  const kidN = Q.kid || 'my child', title = 'A Page for ' + kidN, she = k && k.v.sex === 'f', him = she ? 'her' : 'him';
  if (Q.stage === 'offer' || Q.stage === 'ask') return fbq118Scene(e, 'page-ask', title, st114Q(kidN + ' is ' + Math.floor(k ? k.v.age : 14) + '. The smith will take ' + him + ' at the forge if the book writes ' + him + ' Castilian. The friar says the book writes ' + him + ' mestizo, because of me. Will you help ' + him + '?'), [
    ['Why does the page matter so much?', () => fbq118Say(e, st114Q('A mestizo can carry the iron. A Castilian can own the forge. It is the same child.'))],
    ['I’ll talk to Fray Tomás.', () => { Q.stage = 'friar'; addFriend(e, 3); fbq118Journal('fbq118-page', title, e.v.name + ' wants ' + kidN + ' written Castilian so he can take an apprenticeship. Fray Tomás keeps the book.'); fbq118Say(e, st114Q('Fray Tomás walks the churchyard at dusk. Go gently. He was kind to us once.')); }],
    kpid && fb118Write() >= 30 && ['I can write it in myself.', () => { Q.stage = 'friar'; Q.self = 1; fbq118Friar(e, true); }],
    ['The book should tell the truth.', () => { Q.stage = 'done'; Q.out = 'refused'; addFriend(e, -6); fbq118Say(e, st114Q('The truth is that he is mine. The book only tells the half that hurts him.')); }]]);
  if (Q.stage === 'back') { const done = Q.out === 'forged' || Q.out === 'grace'; Q.stage = 'done'; addFriend(e, done ? 10 : 2); if (k && done) { k.v.apprentice118 = 'smith'; addFriend(k, 6); }
    return fbq118Say(e, st114Q(done ? (Q.out === 'grace' ? 'The Crown’s own seal. Nobody can take that from him.' : (she ? 'She' : 'He') + ' starts at the forge tomorrow. If they ever find it, it was me who asked. Not ' + him + '.') : 'Then ' + (she ? 'she' : 'he') + ' carries the iron. ' + (she ? 'She' : 'He') + ' will carry it well.')); }
  return fbq118Say(e, st114Q('Have you seen the friar?')); }
function fbq118Friar(e, selfOnly) { const Q = fbq118Q('page'), k = Q.kid ? villagers().find(o => o.v && o.v.name === Q.kid && !o.dead) : null, kpid = k && fb118Pid(k), f = fb118Friar(); if (!kpid) return;
  const after = (how) => { Q.stage = 'back'; Q.out = how === 'grace' ? 'grace' : 'forged'; const F = Object.values(fb118S().forge).find(F => F.pid === kpid && !F.found); if (F) F.quest = 'page'; fbq118Journal('fbq118-page2', 'A Page for ' + Q.kid, 'It is done. Tell his mother.'); fbq118Say(f || e, st114Q(how === 'friar' ? 'God reads every book. I hope He reads slowly.' : how === 'grace' ? 'Grace, bought. It is still grace, I suppose.' : 'You did not hear me say I knew.')); };
  if (selfOnly) { const r = fb118Forge(kpid, 'hide', 'self'); if (!r.ok) { toast('fb118', r.why, 4500); return; } after('self'); return; }
  return fbq118Scene(f, 'page-friar', 'A Page for ' + Q.kid, st114Q('You want me to write a lie in a book that God reads. For a child I baptised. ' + (friendOf(f) >= 30 ? 'I would do it for you for less than I should.' : 'It will cost you, and it will cost me more.')), [
    ...fbq118Way(kpid, 'hide', after), ['You are right. Forget it.', () => { Q.stage = 'back'; Q.out = 'refused'; addFriend(f, 4); fbq118Say(f, st114Q('Tell his mother I am sorry. I am. It does not change the page.')); }]]); }
/* quest 2: Two Hearths. The heir, written mestizo, chooses: stay with the island hearth, or join Castilian society. */
function fbq118Elder() { return villagers().filter(o => !o.dead && o.v && idn118IsOrig(o) && (o.v.age ?? 30) >= 40 && friendOf(o) > -30).sort((a, b) => (ELDERS72.has(b.v.name) ? 1 : 0) - (ELDERS72.has(a.v.name) ? 1 : 0))[0] || null; }
function fbq118Notable() { const C = city112(); return villagers().filter(o => !o.dead && o.v && (o.v.age ?? 30) >= 20 && o !== P && ['settlers', 'crew'].includes((C.person(fb118Pid(o)) || {}).group)).sort((a, b) => ((C.person(fb118Pid(b)) || {}).rank || 0) - ((C.person(fb118Pid(a)) || {}).rank || 0))[0] || fb118Friar(); }
const FBQ118_NAMES = [['Kaisola', 'the night light kept for those coming home'], ['Aulin', 'lamp'], ['Taaren', 'sun'], ['Lisu', 'rain'], ['Olme', 'moon']];
function fbq118Dress(island) { try { const dn = playerDNA(); dn.islandBorn115 = !!island; dn.mix118 = 0; dn._v = (dn._v || 0) + 1; const I = dn.idn118 ||= { lean: 0, born: 'keistila', crown: 'keistila', day: dayCount }; I.lean = island ? -60 : 60; P.idn118 = I; } catch (_) {} }
function fbq118Hearth(e) { const Q = fbq118Q('hearths'), pid = pid112(P);
  if (Q.stage === 'offer' || Q.stage === 'open') return fbq118Scene(e, 'hearth', 'Two Hearths', st114Q('Your mother’s hearth still has a place at the fire. The friar’s book will call you mestizo whatever you do. We would call you by a hearth name. Will you keep the hearth?'), [
    ['What does keeping it mean?', () => fbq118Say(e, st114Q('You eat with us. You speak with us. You stand with us when the Crown’s men come. Bring a meal to the hearth and say it in front of everyone.'))],
    ['I’ll keep the hearth.', () => { Q.stage = 'meal'; Q.side = 'island'; Q.elder = e.v.name; fbq118Journal('fbq118-hearth', 'Two Hearths', 'Bring a meal (bread, fish or cooked meat) to ' + e.v.name + ' and keep your mother’s hearth.'); fbq118Say(e, st114Q('Then bring the meal. Bread, fish, meat. It is the giving, not the food.')); }],
    ['I’ll make my own way among the Castilians.', () => { Q.stage = 'book'; Q.side = 'castilian'; addFriend(e, -4); fbq118Journal('fbq118-hearth', 'Two Hearths', 'Get your family book written Castilian, then present yourself to the settlers.'); fbq118Say(e, st114Q('The door does not close. Remember that, when theirs does.')); }]]);
  if (Q.stage === 'meal' && Q.side === 'island') { const food = ['bread', 'cooked_meat', 'stew', 'fish'].find(k => (inv[k] || 0) > 0);
    return fbq118Scene(e, 'hearth-meal', 'Two Hearths', st114Q(food ? 'You brought it. Sit. Everyone is watching, so eat slowly.' : 'Bring the meal first. Bread, fish, meat.'), [food && ['Give the meal to the hearth', () => { takeItem(food, 1); const [nm, gl] = FBQ118_NAMES[(pid || '').length % FBQ118_NAMES.length]; Q.stage = 'done'; Q.out = 'islander'; Q.name = nm;
      fbq118Dress(true); addFriend(e, 12); for (const o of villagers()) if (!o.dead && idn118IsOrig(o)) addFriend(o, 3); try { addStandings({ originals: 8, crown: -6, settlers: -3 }, 'keeping your mother’s hearth', { public: true }); } catch (_) {}
      fbq118Journal('fbq118-hearth2', 'Two Hearths · kept', 'You kept your mother’s hearth. They call you ' + nm + ' (' + gl + '). The friar’s book still says mestizo.'); try { HH.run('story:heirSide', { side: 'island', day: dayCount }); } catch (_) {}
      fbq118Say(e, st114Q('Then you are ' + nm + '. ' + gl.charAt(0).toUpperCase() + gl.slice(1) + '. The Crown will not learn it from us.')); }]]); }
  return fbq118Say(e, st114Q(Q.out === 'islander' ? 'Sit, ' + (Q.name || '') + '.' : 'The door does not close.')); }
function fbq118Society(e) { const Q = fbq118Q('hearths'), pid = pid112(P), C = city112(), rec = C.person(pid) || {};
  if (Q.stage === 'offer' || Q.stage === 'open' || Q.stage === 'book') { const clean = fb118Reading(pid)?.g !== 'keistila';
    if (!clean) return fbq118Scene(e, 'society', 'Two Hearths', st114Q('The confraternity seats Castilians. Your book says mestizo. Bring me a book that says otherwise, and I will not ask how.'), [
      ...fbq118Way(pid, 'hide', (how) => { Q.stage = 'present'; Q.side = 'castilian'; fbq118Journal('fbq118-hearth', 'Two Hearths', 'Your book now says Castilian. Present yourself to ' + e.v.name + '.'); toast('fb118', 'Your book says Castilian now. Go back to ' + e.v.name + '.', 5000); }), ['Marry a free settler instead (raises your rank)', () => fbq118Say(e, st114Q('A good marriage opens doors a book cannot. Find someone the book already loves.'))]]);
    Q.stage = 'present'; }
  if (Q.stage === 'present') return fbq118Scene(e, 'society2', 'Two Hearths', st114Q('Castilian, it says. Then come to Mass in good cloth, sit where the settlers sit, and do not speak Keilan in the square.'), [['Present yourself to the settlers', () => { Q.stage = 'done'; Q.out = 'castilian'; Q.side = 'castilian'; fbq118Dress(false);
    addFriend(e, 10); const el = fbq118Elder(); if (el) addFriend(el, -6); try { addStandings({ settlers: 8, crown: 6, originals: -6 }, 'joining Castilian society', { public: true }); } catch (_) {}
    fbq118Journal('fbq118-hearth2', 'Two Hearths · Castilian', 'You took a seat among the settlers. Your book says Castilian. Your mother’s hearth still keeps a place, if you ever go back.'); try { HH.run('story:heirSide', { side: 'castilian', day: dayCount }); } catch (_) {}
    fbq118Say(e, st114Q('Welcome. You will find we are very polite, and we never forget anything.')); }]]);
  return fbq118Say(e, st114Q('Good day to you.')); }
function fbq118Open() { const Q = fbq118Q('hearths'); if (!Q || !fb118Heir()) return false; const I = playerDNA().idn118, rec = city112() && city112().person(pid112(P)); return !!((I && I.born === 'keistila') || (rec && rec.group === 'keistila')); }
function fbq118Tick() { const B = fb118S(); if (!B || isCreative()) return;
  const P1 = fbq118Q('page'); if (P1.stage === 'offer' && !P1.nudged) { const r = fbq118Mother(); if (r) { P1.nudged = dayCount; P1.mother = r.m.v.name; P1.kid = r.k.v.name; P1.stage = 'ask'; toast('fbq118', 'Side quest · ' + r.m.v.name + ' wants to ask you something about ' + r.k.v.name + '’s family book.', 6500); fbq118Journal('fbq118-page0', 'A Page for ' + r.k.v.name, r.m.v.name + ' wants a word about ' + r.k.v.name + '’s family book. (Optional)'); } }
  if (fbq118Open()) { const Q = fbq118Q('hearths'); if (Q.stage === 'offer') { Q.stage = 'open'; const el = fbq118Elder(), nb = fbq118Notable(); toast('fbq118', 'Side quest · Two Hearths: ' + (el ? el.v.name : 'an island elder') + ' and ' + (nb ? nb.v.name : 'the settlers') + ' both want a word. Stay with the island hearth, or join Castilian society. (Optional)', 8000);
    fbq118Journal('fbq118-hearth0', 'Two Hearths', 'The book writes you mestizo. ' + (el ? el.v.name : 'An island elder') + ' offers your mother’s hearth; ' + (nb ? nb.v.name : 'the settlers') + ' can seat you among the Castilians. You can also do neither.'); Q.elder = el && el.v.name; Q.notable = nb && nb.v.name; } } }
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt, B = fb118S(); if (!a || !B || !e || !e.v || e.dead || bmOn) return a; const P1 = B.q.page, Q = B.q.hearths;
  if (P1 && P1.mother === e.v.name && ['ask', 'back'].includes(P1.stage)) a.unshift({ n: P1.stage === 'back' ? 'Tell ' + st114First(e) + ' about the page' : 'Side quest · A Page for ' + P1.kid, ic: '', fn: () => fbq118Page(e) });
  if (P1 && P1.stage === 'friar' && e.v.name === 'Fray Tomás') a.unshift({ n: 'Ask about ' + P1.kid + '’s page', ic: '', fn: () => fbq118Friar(e) });
  if (Q && fbq118Open() && Q.stage !== 'done') { if (idn118IsOrig(e) && (e.v.age ?? 30) >= 40 && Q.side !== 'castilian') a.unshift({ n: 'Side quest · Two Hearths: your mother’s hearth', ic: '', fn: () => fbq118Hearth(e) });
    const C = city112(), g = (C.person(fb118Pid(e)) || {}).group; if (((g === 'settlers' || g === 'crew') && (e.v.age ?? 30) >= 20 || e.v.name === 'Fray Tomás') && Q.side !== 'island') a.unshift({ n: 'Side quest · Two Hearths: Castilian society', ic: '', fn: () => fbq118Society(e) }); }
} catch (_) {} return a; }, { id: 'actionsFor@fambook118-quests', owner: 'claudeB', order: 117 });
HH.fambook118 = { S: fb118S, scan: fb118Scan, says: fb118Says, reading: fb118Reading, anc: fb118Anc, forge: fb118Forge, found: fb118Found, daily: fb118Daily, apply: fb118Apply, page: fb118Page, house: fb118House, books: fb118Books, quest: fbq118Q, mother: fbq118Mother,
  stat: () => Object.assign({ err: FB118.err || null, heir: fb118Heir() }, FB118.stat) };
/* ===================== [FAMBOOK v118] END ===================== */

/* ===================== [PEOPLES v118] BEGIN · claudeA (story) · THE MAINLAND PEOPLES, THEIR TONGUES, THE LAWS FOR THE ENSLAVED, BIGBAKA, VAANA NASI, THE FOREST VILLAGE AND THE FREE QUARTERS ===================== */
/* Jessie, 25 Nov 2026: three invented peoples for the slaver's boat (replacing its four real origins), polytheist, coiled hair, built on the real
   1440s-60s Atlantic trade; three laws for the enslaved (ban their tongues, force conversion, low or no pay); cultural blending in the quarters into a
   new Afro-island people (Bigbaka) separate from Keilan and settler culture, with a Castilian-centred speech (Abla) when their tongues are banned;
   Keilan more likely to marry and have children with mainland people, and, when the law does not make them criminals, buying people off the boat
   and from the steward to free them; mixed children and creoles; an Afro-Keilan creole (Vaana Nasi: Keilan + the three mainland tongues + Castilian
   filler words) that is everywhere by the heir's time; forced conversion of Original hostages; a house-for-lives deal that sends a hostage's
   household (and every freed person) to build a village deep in the forest; a separate free quarters; mainland round houses with smoke and fire.
   Design brief: Hollow-Hearth-v118-mainland-peoples-brief.pdf. All through HH hooks and hosts; no function wrappers. Save key d.peoples118.
   Keilan words used here are all in KEILAN72 already (Vaana Nasi, Olvunsa = olvun + -sa "in the woods"); nothing new is coined in Keilan. */
const PEOPLES118 = {
  ndasaro: { name: 'Ndasaro', adj: 'Ndasaro', lang: 'Saro', label: 'de nación jandora', land: 'the kingdom of Jandor on the Saro river', short: 'a savanna river kingdom',
    life: 'Millet, cotton and cattle on the Saro floodplain. Lords fight on horseback; smiths, leatherworkers and praise-singers are born to their craft.',
    taken: ['Jandor\'s lords sold me for a horse at the river mouth. Ten of us, for one horse.', 'My uncle\'s debt. The lord\'s men came at the end of the harvest.', 'We lost the war. The losers are sold.'],
    gods: 'Ndaa the sky-father holds the rain. Saroma the river mother keeps the drowned. Kemba owns the animals of the bush. The ancestors are fed millet-water at the door.',
    dead: 'The river has seen them.', hair: [['plaits', .4], ['coils', .25], ['afro', .15], ['crop', .1], ['twists', .1]], skin: [.12, .26], hairCol: [0, 0, 1],
    greet: ['Ndoli baa?', 'Are you at peace?'], reply: 'Ndoli dé.', thanks: 'Mbari', yes: 'Waa', no: 'Ndee', myname: ['Toro ka mi {n}.', 'My name is {n}.'],
    home: ['Mi bula taaru ndumo.', 'I want to go home.'], free: ['Mi lambi.', 'I am free.'],
    words: { mother: 'nyaasa', father: 'daamo', child: 'kemi', house: 'ndumo', water: 'ngiri', sea: 'mbaalo', fire: 'faayi', food: 'nyiri', ship: 'ndaawu', free: 'lambi', song: 'woyi', drum: 'gunda', spirit: 'mbiro', sorrow: 'ndiiru', peace: 'ndoli', thanks: 'mbari' },
    imposed: { f: ['Catalina', 'Isabel', 'Leonor', 'María', 'Juana'], m: ['Juan', 'Pedro', 'Antón', 'Francisco', 'Diego'] } },
  talowe: { name: 'Tálowe', adj: 'Tálowe', lang: 'Tálo', label: 'de nación asunde', land: 'the walled forest towns of Asunde, behind the lagoons', short: 'forest market towns',
    life: 'Yams and oil palm, cowrie money and a four-day market week. Guilds of weavers and bronze-casters; a sacred king and a council of titled elders in every town.',
    taken: ['Our town lost to Ìdèle-town. They sold us down the lagoon by canoe.', 'I was a weaver\'s apprentice. They took the whole workshop.', 'The coast traders paid in brass rings. I counted what I cost.'],
    gods: 'Lùnde the thunder punishes oath-breakers. Osàme the sea mother keeps all who cross water. Ekóro is iron and roads. Fàyi at the crossroads carries every prayer. The Returned dance for the dead.',
    dead: 'Osàme has seen them.', hair: [['twists', .4], ['coils', .2], ['afro', .2], ['plaits', .1], ['crop', .1]], skin: [.1, .24], hairCol: [0, 0, 1],
    greet: ['Àlóbe?', 'You came through the day?'], reply: 'Àlóbe gbà.', thanks: 'Kpéyo', yes: 'Óò', no: 'Kpó', myname: ['Tèle ń {n}.', 'My name is {n}.'],
    home: ['Ń ùlo lò Àsu.', 'I want to go home.'], free: ['Ń wòsi.', 'I am free.'],
    words: { mother: 'máyo', father: 'bàdo', child: 'kíti', house: 'lòkpe', water: 'ìmi', sea: 'Osàme', fire: 'fúla', food: 'sùgbe', ship: 'gbàka', free: 'wòsi', song: 'lúwa', drum: 'kùlo', spirit: 'àlòsi', sorrow: 'kpàdu', peace: 'àlóbe', thanks: 'kpéyo' },
    imposed: { f: ['Beatriz', 'Inés', 'Marina', 'Elvira', 'Teresa'], m: ['Alonso', 'Gonzalo', 'Fernando', 'Lope', 'Miguel'] } },
  hirombe: { name: 'Hirombe', adj: 'Hirombe', lang: 'Hiromb', label: 'de nación pelu', land: 'the mangrove rice islands of Pelu, where the rivers meet the sea', short: 'mangrove rice islands',
    life: 'Rice in walled tidal fields, salt and oysters. No kings: elders\' councils, age-sets, and masked spirits who keep the law. Women own the rice seed.',
    taken: ['Raiders came out of the creek while we were transplanting.', 'A ship\'s boat landed at the fishing camp at dawn. They took everyone who could walk.', 'Men from inland. They knew which paths we use.'],
    gods: 'Ambaru the tide gives the fields and takes them back. Hilu the rice mother lives in the seed. Each village keeps its spirit in a grove. The grandparents live in carved posts by the door.',
    dead: 'The tide has seen them.', hair: [['coils', .35], ['crop', .3], ['afro', .2], ['plaits', .1], ['twists', .05]], skin: [.08, .22], hairCol: [0, 0, 0],
    greet: ['Malon do?', 'Is the water calm?'], reply: 'Malon.', thanks: 'Ihelem', yes: 'Ëh', no: 'Tum', myname: ['Kahin ni {n}.', 'My name is {n}.'],
    home: ['Ni lak bun kalëm.', 'I want to go home.'], free: ['Ni fal.', 'I am free.'],
    words: { mother: 'aninka', father: 'adël', child: 'ayon', house: 'kalëm', water: 'malo', sea: 'mabal', fire: 'kawer', food: 'mapel', ship: 'kambor', free: 'fal', song: 'kasol', drum: 'kabum', spirit: 'kandes', sorrow: 'kalum', peace: 'malon', thanks: 'ihelem' },
    imposed: { f: ['Juana', 'Ana', 'Lucía', 'Mencía', 'Catalina'], m: ['Bartolomé', 'Martín', 'Andrés', 'Cristóbal', 'Sebastián'] } }
};
/* own names, in each people's own tongue, with what they mean; and how a family name is made (Jessie: "names unique to those cultures, in their languages") */
const NAMES118 = {
  ndasaro: { rule: 'Given name, then "ka" and the father\'s name: Tenjo ka Lamba, "Tenjo of Lamba". Praise-singers add the clan.',
    clans: ['Saroba', 'Kembaye', 'Joruma', 'Ndaabi'],
    f: { Sakuna: 'born when the rains came', Ndambi: 'peace has come', Joraya: 'millet in the granary', Saali: 'daughter of the river', Faayima: 'of the fire', Nyaali: 'little mother', Ngirisa: 'clear water', Woyima: 'she who sings', Ndolaya: 'peaceful one', Kemiyo: 'many children', Mbaariya: 'gift of thanks', Saroma: 'given to the river mother' },
    m: { Tenjo: 'iron', Kembaru: 'of the bush lord', Sumbadi: 'horseman', Ndaawo: 'he came by water', Lamba: 'unbound', Mbiraku: 'spirit-touched', Gundaye: 'the drum\'s son', Jorobe: 'millet-rich', Faayindo: 'keeper of fire', Ndiiro: 'born in sorrow', Daamoke: 'like his father', Woyibo: 'praise-song' } },
  talowe: { rule: 'Given name, then the name of the town and the guild: Ekóta Àsu-Kùlo, "Ekóta of the drummers\' town". Tones are part of the name.',
    clans: ['Àsu-Kùlo', 'Ìdèle-Fúla', 'Lòkpe-Sùgbe', 'Àsunde-Ekóro'],
    f: { 'Fùlami': 'fire in the house', 'Kpéjo': 'first daughter', 'Lòsále': 'she goes and returns', 'Màyosi': 'mother has come', 'Ìdèwa': 'born on market day', 'Kàlòpe': 'pot of the compound', 'Osàmeyi': 'the sea mother\'s', 'Lúwade': 'song arrives', 'Ìmisò': 'water of the shrine', 'Dòfeli': 'the second', 'Àbòlesi': 'the Returned sent her', 'Kpáyo': 'thanks given' },
    m: { 'Ekóta': 'iron child', 'Gbàdolu': 'the canoe holds', 'Tàlewo': 'third son', 'Kpàmidè': 'he eats well', 'Fàyòsi': 'Fàyi has spoken', 'Dòlake': 'the twin', 'Lùndesi': 'thunder sent him', 'Gbàkalo': 'goes by ship', 'Kùlode': 'the drum comes', 'Sùgbeyo': 'yam harvest', 'Wòsike': 'free-born', 'Àlòsiyi': 'the spirit\'s own' } },
  hirombe: { rule: 'Given name, then "bi-" and the mother\'s name, because the rice seed passes through her: Hilen bi-Apel, "Hilen of Apel\'s line".',
    clans: [],
    f: { Hilen: 'rice mother\'s child', 'Nësa': 'low tide', Apel: 'of Pelu', Malin: 'still water', Sibon: 'the second', Kawra: 'hearth-fire', 'Mapelë': 'rice in the field', Ambarin: 'given by the tide', Kasoli: 'song', Imonë: 'oyster', 'Fëyani': 'fifth child', Masanë: 'salt' },
    m: { Ambar: 'the tide', 'Kadël': 'son of the father', Taleh: 'third', Rakom: 'he came', 'Fëyan': 'fifth', 'Bunël': 'the walker', Kahoran: 'of the ancestor post', Kabum: 'drum', Kandesi: 'the grove\'s', Kadekën: 'of the field', Malok: 'water-born', Kambori: 'boat' } }
};
const NAMES118_BIGBAKA = { rule: 'Shipmates take a name from another nation\'s tongue, or join two: a Bigbaka name says "we came together".',
  f: { Osaroma: 'the sea mother\'s (Ma Osaro)', Gbakaya: 'shipmate', Lambimay: 'free mother', Ndolimal: 'peace and calm water', Kasolwoyi: 'song and song' },
  m: { Gbakadi: 'of the ship', Fayitenjo: 'Fàyi\'s iron', Ambarkemi: 'tide-child', Lambikor: 'free of iron', Kabundo: 'drum-keeper' } };
function p118NameFor(k, sex, seed, parentName) {
  const N = k === 'bigbaka' ? NAMES118_BIGBAKA : NAMES118[k]; if (!N) return null; const L = Object.keys(N[sex === 'f' ? 'f' : 'm']); const pn = parentName ? String(parentName).split(' ')[0] : null; let gi = p118H(seed) % L.length; if (L[gi] === pn) gi = (gi + 1) % L.length; /* never the parent's own name */ const given = L[gi];
  let fam = ''; if (k === 'ndasaro') fam = parentName ? ' ka ' + String(parentName).split(' ')[0] : ' ka ' + Object.keys(N.m)[p118H(seed + 'f') % 12];
  else if (k === 'talowe') fam = ' ' + N.clans[p118H(seed + 'c') % N.clans.length]; else if (k === 'hirombe') fam = ' bi-' + (parentName ? String(parentName).split(' ')[0] : Object.keys(N.f)[p118H(seed + 'm') % 12]);
  return { given, full: given + fam, meaning: N[sex === 'f' ? 'f' : 'm'][given] };
}
function p118Meaning(k, given) { const N = k === 'bigbaka' ? NAMES118_BIGBAKA : NAMES118[k]; return N ? (N.f[given] || N.m[given] || null) : null; }
/* what grows on the island (brief §4) */
const TONGUES118 = {
  bigbaka: { name: 'Bigbaka', note: 'a creole of all three mainland tongues, made in the quarters', greet: ['Ndoli? Malon.', 'Peace? Calm.'], free: ['Mi ja lambi.', 'I am freed.'], home: ['Mi lak bun osame-sayd, ndumo ka mi.', 'I want to go across the sea, to my home.'],
    lines: [['Bigbaka ja pe ndaawu kpé. Bu gbaka.', 'We came on one ship. We are shipmates.'], ['Ma Osaro teeli bu.', 'The sea mother sees us.'], ['Amu ta trabu bu, bu ta kasol.', 'The master works us; we sing.'], ['Fàyi gbesi, tum pa nadie.', 'Fàyi knows, and tells nobody.']] },
  abla: { name: 'Abla', note: 'a Castilian-centred speech carrying words of all three peoples (Crown: habla de ladinos)', greet: ['¿Bo ta bien? Ta ndoli.', 'You well? At peace.'], free: ['Yo ta orro.', 'I am freed.'], home: ['Yo kere bolbé pa kasa, otro lao de Osame.', 'I want to go back home, the other side of the sea.'],
    lines: [['Yo ja mirá el amo. Yo no dise ná.', 'I saw the master. I said nothing.'], ['Ta trabaja mucho, pero ta kanta.', 'We work hard, but we sing.'], ['Santa María de la mar, ella sabe, Ma Osaro sabe.', 'Holy Mary of the sea, she knows; the sea mother knows.'], ['Nombre de papel, nombre de mamá. Dos nombre.', 'A paper name and a mother\'s name. Two names.']] },
  nasi: { name: 'Vaana Nasi', note: 'the Afro-Keilan creole: Keilan with all three mainland tongues and Castilian filler words',
    greet: ['Keilasa si, pues. Ndoli?', 'Welcome to the hearth, then. Peace?'], free: ['Ne lambi, ya.', 'I am free, now.'], home: ['Tamo aa tesa, bueno. Keila nasi.', 'Home is here, well. Our hearth.'],
    lines: [['Ne il theke vena, tha. Osame il aiko.', 'I saw the sea, I saw it. The sea mother came.'], ['Si aiko keila, si lambi, ya.', 'You come to the hearth, you are free, now.'], ['Kivo nasi molo mapel le mavi, nomás.', 'Our children eat rice and bread, that\'s all.'], ['Inu kasol humeisa, entonces ne huva.', 'Mother sings tonight, then I sleep.'], ['Ena, ena. Kabum on aiko teku, pues.', 'Yes, yes. The drum is coming now, then.']] }
};
const P118 = { v: 1, law: { tongue: 'allowed', faith: 'free', pay: 'none' }, blend: { pd: 0, stage: 0, day: -1 }, forest: null, quarters: null, deal: null, offers: {}, asked: {}, log: [], err: [], day: -1, t: 0, smoke: [], keilanBuy: {}, gardens: [], stores: {}, music: [], ground: null, feast: null , faith: null, calidad: null, mixOpen: null};
function p118Fresh() { return { v: 1, law: { tongue: 'allowed', faith: 'free', pay: 'none' }, blend: { pd: 0, stage: 0, day: -1 }, forest: null, quarters: null, deal: null, offers: {}, asked: {}, log: [], err: [], day: -1, t: 0, smoke: [], keilanBuy: {}, gardens: [], stores: {}, music: [], ground: null, feast: null , faith: null, calidad: null, mixOpen: null}; }
function p118Err(err, w) { try { P118.err.push((w || '') + ': ' + String(err && err.message || err)); P118.err = P118.err.slice(-12); } catch (_) {} }
function p118On() { try { return running && !bmOn && campaignOn70(); } catch (_) { return false; } }
/* v118.3: the mixed peoples and their creoles take a generation. Under the founder (First Light, the Dark Path) everyone is meeting for
   the first time: no Bigbaka, no Abla, Vaana Nasi, Tolvaana or Meisvaana, no mixed dress, and the forest village stays a few Keilan
   houses. All of it opens in the heir's time (the founder's child or a new person). */
/* asked for every person in every picture, and the city hands over a full copy of its line of heirs each time: the answer holds a tenth of a second (28 Dec 2026) */
let mix118At = -1e9, mix118Was = false;
function mix118On() { const n = performance.now(); if (n - mix118At < 100) return mix118Was; mix118At = n; try { return mix118Was = idn118Gen() >= 2; } catch (_) { return mix118Was = false; } }
function p118H(s) { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
function p118Pick(arr, seed) { return arr[p118H(seed) % arr.length]; }
function p118Wpick(list, seed) { let tot = 0; for (const [, w] of list) tot += w; let r = (p118H(seed) % 10000) / 10000 * tot; for (const [k, w] of list) { r -= w; if (r <= 0) return k; } return list[0][0]; }
function p118Log(t) { P118.log.push({ day: dayCount, t }); P118.log = P118.log.slice(-40); try { socLog72('peoples', t); } catch (_) {} }
function p118First(e) { try { return st114First(e); } catch (_) { return String(e && e.v && e.v.name || '').split(' ')[0]; } }
function p118Of(e) { return e && e.v ? (e.v.p118 || (dnaOf(e) && dnaOf(e).p118 && (e.v.p118 = dnaOf(e).p118)) || null) : null; }
function p118Set(e, o) { if (!e || !e.v) return null; const R = Object.assign(e.v.p118 || {}, o); e.v.p118 = R; try { const dn = dnaOf(e); if (dn) dn.p118 = R; } catch (_) {} return R; }
function p118Rec(e) { try { const S = society72(); return S && e && e.v && e.v.dna ? S.enslaved[e.v.dna.uid] || null : null; } catch (_) { return null; } }
function p118Held(e) { try { return !!enslaved72(e); } catch (_) { return false; } }
function p118Freed(e) { const r = p118Rec(e); return !!(r && (r.status === 'freed' || r.redeemed) && !p118Held(e)); }
function p118Mainland(e) { const R = p118Of(e); return !!(R && (PEOPLES118[R.people] || R.people === 'bigbaka')); }
/* the law does not make the Keilan criminals: First Light always; on the Dark Path only if the steward's rule for the Originals is not 'criminal' */
function p118KeilanLawful() { try { if (typeof treeActive109 === 'function' && treeActive109()) return darkRule109().originals !== 'criminal'; } catch (_) {} return true; }
function p118Toast(t, ms) { try { st114Toast(t, ms || 4200); } catch (_) { try { toast('p118', t, ms || 4200); } catch (__) {} } }

/* ---------- 1. the boat carries the three peoples; Ndeye becomes Ndasaro; own names for the new tongues ---------- */
function p118Origins() {
  try { if (typeof ORIGINS72 === 'undefined' || ORIGINS72.p118) return; ORIGINS72.length = 0;
    for (const [k, Pp] of Object.entries(PEOPLES118)) for (let i = 0; i < 2; i++) { const t = Pp.skin[0] + (Pp.skin[1] - Pp.skin[0]) * (i ? .7 : .3); ORIGINS72.push({ origin: Pp.land, language: Pp.lang, skin: [t * 1.25, t * .82, t * .58].map(v => Math.round(v * 1000) / 1000), names: Pp.imposed.m.slice(0, 2).flatMap((m, j) => [m, Pp.imposed.f[j]]), people118: k }); }
    ORIGINS72.p118 = true; } catch (err) { p118Err(err, 'origins'); }
  try { if (typeof ST115_OWN !== 'undefined') for (const [k, Pp] of Object.entries(PEOPLES118)) ST115_OWN[Pp.lang] = { f: Object.keys(NAMES118[k].f).slice(0, 8), m: Object.keys(NAMES118[k].m).slice(0, 8) }; } catch (_) {}
  try { if (typeof ST115_NAMED !== 'undefined') { const n = ST115_NAMED.find(x => x.key === 'ndeye'); if (n && n.language !== 'Saro') { n.own = 'Ndambi'; n.origin = PEOPLES118.ndasaro.land; n.language = 'Saro'; n.people118 = 'ndasaro'; n.lines = ['Catalina, the bill says. My mother named me on the Saro, and you are the first here to ask what she said.', 'She said Ndambi.']; } } } catch (_) {}
}
p118Origins();
function p118PeopleOfLang(l) { for (const [k, Pp] of Object.entries(PEOPLES118)) if (Pp.lang === l || Pp.land === l) return k; return null; }

/* ---------- 2. coiled hair: a fuller 'afro' style beside the existing coils, twists and plaits ---------- */
try { if (typeof HAIRS !== 'undefined' && !HAIRS.includes('afro')) { HAIRS.push('afro'); HAIR_STYLE_NAMES.afro = 'Full coils'; } if (typeof HL_STYLE !== 'undefined' && !HL_STYLE.afro) HL_STYLE.afro = { fr: 8.02, cap: .042, lump: 2 }; } catch (_) {}

/* ---------- 3. who each mainland person is: set once, from the bill of sale ---------- */
function p118Setup(e) {
  if (!e || !e.v || p118Of(e)) return; const r = p118Rec(e); if (!r || r.taken116) return; const k = r.people118 || p118PeopleOfLang(r.language); if (!k) return;
  const Pp = PEOPLES118[k], sex = sexOf(e) === 'f' ? 'f' : 'm', uid = e.v.dna.uid;
  const nm = r.own115 || r.own118 ? null : p118NameFor(k, sex, uid + 'own'); const own = r.own115 || r.own118 || nm.given; r.own118 = own; r.people118 = k; const ownFull = nm ? nm.full : own;
  const dn = e.v.dna; dn.hair = Object.assign(dn.hair || {}, { style: p118Wpick(Pp.hair, uid + 'hair'), col: p118Pick(Pp.hairCol, uid + 'hc') }); dn._v = (dn._v || 0) + 1;
  const R = p118Set(e, { people: k, origin: k, own, ownFull, imposed: r.imposed || e.v.name, faith: 'own', together: 0, arrived: dayCount, tongue: Pp.lang });
  /* flags Claude B's dress reads (v118): the landing day, and a rank for the few born to one */
  e.v.landed118 = e.v.landed118 ?? (r.bought ?? dayCount); const rk = p118H(uid + 'rank') % 12; e.v.rank118 = e.v.rank118 || (k === 'ndasaro' ? (rk === 0 ? 'lord' : rk < 3 ? 'praise' : null) : k === 'talowe' ? (rk === 0 ? 'titled' : rk === 1 ? 'priest' : null) : null) || undefined;
  try { p118Seeds(e); } catch (_) {}
  if (P118.law.faith === 'forced') p118Baptize(e, true, 'law');
  try { e.v.idn118 = Object.assign(e.v.idn118 || {}, { lean: 10, born: 'mainland118', mainland118: k }); if (dn) dn.idn118 = e.v.idn118; } catch (_) {}
  return R;
}
function p118SetupAll() { try { const S = society72(); if (!S) return; for (const e of villagers()) { if (!e.v || e.dead || p118Of(e)) continue; if (S.enslaved[e.v.dna && e.v.dna.uid]) p118Setup(e); } } catch (err) { p118Err(err, 'setup'); } }

/* ---------- 4. speech: openers in their own tongue (or Abla when banned and overheard), and a 'where are you from' card ---------- */
function p118Private(e) { try { return !villagers().some(o => o !== e && !o.dead && !p118Mainland(o) && !o.v.native63 && Math.hypot(o.x - e.x, o.z - e.z) < 7.5); } catch (_) { return true; } }

function p118Line(e) {
  const R = p118Of(e); if (!R) return null; const Pp = PEOPLES118[R.people] || PEOPLES118[R.origin], fr = (() => { try { return friendOf(e); } catch (_) { return 0; } })();
  const T = R.tongue2 && TONGUES118[R.tongue2]; if (!Pp && !T) return null;
  const banned = !!Pp && P118.law.tongue === 'banned' && p118Held(e) && !p118Private(e);
  const gloss = (s, g) => fr >= 10 ? '“' + s + '” (' + g + ')' : '(Says something in ' + (T ? T.name : Pp.lang) + '.) “' + s + '”';
  if (banned) { const A = TONGUES118.abla; return R.tongue2 === 'abla' && mix118On() ? gloss(A.greet[0], A.greet[1]) : '(Looks at who is listening, then says it in the master\'s Castilian.) “Good day. I work.”'; }
  const rec = p118Rec(e);
  if (rec && rec.ownName && !R.toldName) { R.toldName = dayCount; return T ? '“' + R.own + '. Not ' + R.imposed + '. ' + R.own + '.”' : gloss(Pp.myname[0].replace('{n}', R.own), Pp.myname[1].replace('{n}', R.own)); }
  if (p118Freed(e) && !R.saidFree) { R.saidFree = dayCount; const F = T ? T.free : Pp.free; return gloss(F[0], F[1]); }
  if (T) { const L = T.lines[(dayCount + p118H(e.v.name)) % T.lines.length]; return gloss(L[0], L[1]); }
  if (p118Held(e) && (dayCount + p118H(e.v.name)) % 3 === 0) return gloss(Pp.home[0], Pp.home[1]);
  return gloss(Pp.greet[0], Pp.greet[1]);
}
function p118Card(e) {
  const R = p118Of(e); if (!R) return; const Pp = PEOPLES118[R.origin] || PEOPLES118[R.people], rec = p118Rec(e), T = R.tongue2 && TONGUES118[R.tongue2];
  const fr = (() => { try { return friendOf(e); } catch (_) { return 0; } })(), told = fr >= 10 || p118Freed(e);
  const crown = (() => { try { const C = city112(), p = C && C.person(pid112(e)); if (p) return p.group + (p.rank != null ? ' · rank ' + p.rank : ' · no colonial rank'); } catch (_) {} try { return groupOf112(e); } catch (_) { return p118Held(e) ? 'enslaved' : 'unknown'; } })();
  const knows = R.own && (rec && rec.ownName || p118Freed(e) || !rec), mean = R.own && p118Meaning(R.people === 'bigbaka' ? 'bigbaka' : (R.origin || R.people), R.own);
  const body = '<p><b>' + htmlText67(knows ? (R.ownFull || R.own) + (mean ? ' (“' + mean + '”)' : '') + (R.imposed ? ' · the bill of sale says ' + R.imposed : '') : e.v.name) + '</b></p>' + (knows && NAMES118[R.origin] ? '<p class="small">' + htmlText67(NAMES118[R.origin].rule) + '</p>' : '') +
    (Pp ? '<div class="note"><b>' + htmlText67(Pp.name + ', from ' + Pp.land) + '</b><p>' + htmlText67(Pp.life) + '</p></div>' : '') +
    (told && Pp ? '<div class="note"><b>How they were taken</b><p>' + htmlText67('“' + p118Pick(Pp.taken, e.v.dna.uid + 'tk') + '”') + '</p></div>' : '<p class="small">They tell you more as they come to trust you.</p>');
  /* page two: gods, speech and the Crown's book, so the first page is not a wall of text */
  const Cu = CULTURE118[R.origin || R.people], seedL = (() => { try { return p118SeedLine(e); } catch (_) { return ''; } })();
  const body2 = (seedL ? '<div class="note"><b>What they carried</b><p>' + htmlText67(seedL) + '</p></div>' : '') + (told && Cu && Cu.customs ? '<div class="note"><b>Their ways</b><p>' + htmlText67(Cu.customs.join(' ')) + '</p></div>' + (Cu.music ? '<div class="note"><b>Their music</b><p>' + htmlText67(Cu.music.name + ': ' + Cu.music.instruments + '. Played ' + Cu.music.when + '.') + '</p></div>' : '') : '') + (told && Pp ? '<div class="note"><b>Their gods</b><p>' + htmlText67(Pp.gods) + (R.faith !== 'own' ? ' ' + (R.faith === 'baptized-forced' ? 'They were baptized by force; the gods are kept in secret now, behind the saints.' : 'Baptized.') : '') + '</p></div>' : '') +
    '<div class="note"><b>Speech</b><p>' + htmlText67((T ? T.name + ' (' + T.note + ')' : (Pp ? Pp.lang : '')) + (R.tongue2 && Pp ? '. Born to ' + Pp.lang + '.' : '.')) + '</p></div>' +
    (R.people === 'bigbaka' || R.bigbaka ? '<div class="note"><b>Bigbaka</b><p>Shipmates made one people in the quarters, separate from Keilan and settler ways: the sea mother Ma Osaro, Fàyi at the crossroads, one carved post for all the dead.</p></div>' : '') +
    '<p class="small">The Crown writes: ' + htmlText67(crown) + (Pp ? ' · the bill of sale says ' + htmlText67(Pp.label) : '') + '</p>';
  panel70(p118First(e) + ' · where they are from', body, [['p118CardMore', 'Their ways, gods and speech', () => panel70(p118First(e) + ' · ways, gods and speech', body2, [['p118CardPrev', 'Back', () => p118Card(e)]])], ['p118CardBack', 'Done', closePanel]]);
}

/* a small mark per people for the boat's list, so the three read apart at a glance */
const P118_CHIP = { ndasaro: ['#2f4579', 'Ndasaro'], talowe: ['#8e3b26', 'Tálowe'], hirombe: ['#6f6a2a', 'Hirombe'] };
function p118Chip(o) { const k = o && (o.people118 || p118PeopleOfLang(o.language)), c = P118_CHIP[k]; return c ? '<span class="p118chip" style="display:inline-block;margin-right:.45em;padding:0 .45em;border-radius:.6em;font-size:.78em;line-height:1.5;color:#f3ead8;background:' + c[0] + '">' + c[1] + '</span>' : ''; }
/* ---------- 5. the three laws for the enslaved (Valle de la Ceniza · people and laws) ---------- */
const P118_BTN = { tongue: { allowed: 'Allow their own tongues', banned: 'Ban their tongues: Castilian only' }, faith: { free: 'Leave their gods alone', forced: 'Force baptism' }, pay: { none: 'Stop paying them', low: 'Pay one coin a day' } };
const P118_LAWS = {
  tongue: { name: 'Their own tongues', v: { allowed: 'Allowed', banned: 'Banned: Castilian only' }, why: { allowed: 'They speak to each other as they like. In the quarters a creole of all three grows (Bigbaka).', banned: 'They speak their tongues only in whispers, and the drums go with them: a Tálowe drum speaks Tálo. What grows instead is Abla: Castilian on the outside, all three peoples inside it. Rings keep time with hands and feet; the drums go to the woods.' } },
  faith: { name: 'Their gods', v: { free: 'Left alone', forced: 'Forced baptism' }, why: { free: 'Fray Tomás may preach; nobody is forced.', forced: 'Everyone held is baptized and given a saint\'s name. The gods do not go; they hide behind the saints.' } },
  pay: { name: 'Pay', v: { none: 'No pay', low: 'Low pay: one coin a day' }, why: { none: 'Nothing. More of them run.', low: 'One coin a day from your purse. Savings can buy freedom: when someone has saved their price, they ask you for their paper (carta de alhorría).' } }
};
function p118LawsPanel(back) {
  const L = P118.law, held = villagers().filter(e => p118Held(e)), opt = (k, v) => ['p118law-' + k + '-' + v, P118_BTN[k][v], () => { p118SetLaw(k, v); p118LawsPanel(back); }];
  const rows = Object.entries(P118_LAWS).map(([k, D]) => '<div class="dl108"><b>' + htmlText67(D.name) + '</b><span>' + htmlText67(D.v[L[k]]) + '</span><p>' + htmlText67(D.why[L[k]]) + '</p></div>').join('');
  const B = P118.blend, stage = ['Each nation keeps to itself.', 'They have started to talk across their tongues.', 'A people has formed: Bigbaka, the shipmates.', 'Children are born speaking it.'][B.stage] || '';
  const body = '<p>' + held.length + ' people held. ' + htmlText67(stage) + '</p>' + rows + p118PeoplesNote();
  const btn = []; for (const k of Object.keys(P118_LAWS)) for (const v of Object.keys(P118_LAWS[k].v)) if (L[k] !== v) btn.push(opt(k, v));
  panel70('Laws for the enslaved', body, [...btn, ['p118lawBack', 'Back', back || closePanel]]); const b = $('#p118lawBack'); if (b) b.dataset.a = 'back';
}
function p118PeoplesNote() {
  const V = villagers().filter(e => !e.dead && p118Of(e)), c = {}; for (const e of V) { const R = p118Of(e); const k = R.bigbaka ? 'bigbaka' : R.people; c[k] = (c[k] || 0) + 1; }
  const parts = Object.entries(c).map(([k, n]) => n + ' ' + (PEOPLES118[k] ? PEOPLES118[k].name : k === 'bigbaka' ? 'Bigbaka' : k === 'nasi' ? 'of Keilan and mainland hearths' : k === 'ladino' ? 'ladino' : k));
  const F = P118.forest, Q = P118.quarters;
  return '<p class="small">' + htmlText67(parts.join(' · ') || 'No mainland people on the island yet.') + (F ? ' · Forest village (' + F.name + '): ' + F.people.length + ' people, ' + F.houses.length + ' houses' + (P118.deal && P118.deal.broken ? ', the deal broken' : '') + '.' : '') + (Q ? ' · Free quarters: ' + Q.houses.length + ' houses.' : '') + '</p>';
}
function p118SetLaw(k, v) {
  const was = P118.law[k]; if (was === v) return; P118.law[k] = v; p118Log('Law for the enslaved: ' + P118_LAWS[k].name.toLowerCase() + ' → ' + P118_LAWS[k].v[v].toLowerCase() + '.');
  try { crier('New law for the enslaved: ' + P118_LAWS[k].name.toLowerCase() + ', ' + P118_LAWS[k].v[v].toLowerCase() + '.'); } catch (_) {}
  const held = villagers().filter(e => p118Held(e));
  if (k === 'faith' && v === 'forced') { for (const e of held) p118Baptize(e, true, 'law'); try { addStandings({ originals: -2, crown: 1 }, 'forced baptism of the enslaved', { public: true }); } catch (_) {} }
  if (k === 'tongue' && v === 'banned') for (const e of held) try { addFriend(e, -3); remember68(e, 'p118-ban', 'Forbidden to speak my own tongue.', playerDNA().uid); } catch (_) {}
  if (k === 'pay' && v === 'low') for (const e of held) try { addFriend(e, 2); } catch (_) {}
  try { HH.run('peoples:law', { law: k, to: v, from: was, day: dayCount }); } catch (_) {}
}
HH.on('openSettlement112:after', function () {
  try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#p118laws')) return; const box = p.querySelector('.btns, #actions70') || p;
    const n = document.createElement('div'); n.className = 'note'; n.id = 'p118lawsNote'; const L = P118.law; n.innerHTML = '<b>Laws for the enslaved</b><p>' + htmlText67(P118_LAWS.tongue.v[L.tongue] + ' · ' + P118_LAWS.faith.v[L.faith] + ' · ' + P118_LAWS.pay.v[L.pay]) + '</p>';
    const back = p.querySelector('#settle112Back'); const b = document.createElement('button'); b.id = 'p118laws'; b.className = 'btn'; b.textContent = 'Laws for the enslaved'; b.onclick = () => p118LawsPanel(() => openSettlement112(CITY112.panelBack));
    const firstNote = p.querySelectorAll('.note'); if (firstNote.length) firstNote[firstNote.length - 1].insertAdjacentElement('afterend', n);
    if (back && back.parentNode) back.parentNode.insertBefore(b, back); else box.appendChild(b); } catch (err) { p118Err(err, 'settle panel'); }
}, { id: 'openSettlement112@peoples118', owner: 'claudeA', stage: 'openSettlement112#identity118' });

/* baptism: by the law, or forced on a hostage. A saint's name goes in the friar's book; the gods go into hiding */
const P118_SAINTS = { f: ['María', 'Ana', 'Catalina', 'Isabel', 'Magdalena', 'Lucía'], m: ['Pedro', 'Pablo', 'Juan', 'Andrés', 'Bartolomé', 'Tomás'] };
function p118Baptize(e, forced, how) {
  const R = p118Of(e) || p118Set(e, { people: e.v.native63 ? 'keilan' : 'other', faith: 'own' }); if (R.faith && R.faith.indexOf('baptized') === 0) return false;
  R.faith = forced ? 'baptized-forced' : 'baptized'; R.baptized = dayCount; R.saint = R.saint || p118Pick(P118_SAINTS[sexOf(e) === 'f' ? 'f' : 'm'], e.v.dna.uid + 'saint'); p118Set(e, R);
  try { e.v.mood = Math.max(0, (e.v.mood ?? 40) - (forced ? 8 : 0)); remember68(e, 'p118-bapt', forced ? 'Held down while the friar poured the water. He wrote a saint\'s name for me.' : 'Baptized.', playerDNA().uid); } catch (_) {}
  try { HH.run('story:forcedConversion', { who: s118Cid(e) || ('uid:' + uid68(e)), forced: !!forced, how: how || 'law', day: dayCount }); } catch (_) {}
  return true;
}

/* ---------- 6. Original hostages: forced conversion, and the house-for-lives deal (Dark Path) ---------- */
/* held people cannot take part in story scenes (nearStoryActor69 refuses anyone on a rope), so their choices are panels */
function p118Talk(e, id, title, line, choices) {
  const esc = t => htmlText67(String(t || '')), run = c => { let r = null; try { r = c.fn(e); } catch (err) { p118Err(err, id + ':' + c.id); } try { HH.run('story:choice', { scene: 'p118:' + id, actor: s118Cid(e) || ('uid:' + uid68(e)), choice: c.id, day: dayCount }); } catch (_) {}
    r = r || {}; if (r.again) { const rest = choices.filter(x => x !== c || !c.once); return p118Talk(e, id, title, r.line, rest); } panel70(title, '<p>' + esc(r.line || '') + '</p>', [['p118talkOk', 'Leave', closePanel]]); };
  panel70(title, '<p>' + esc(line) + '</p>', choices.map(c => ['p118c-' + id + '-' + c.id, c.text.replace(/^“|”$/g, ''), () => run(c)]));
}
function p118Hostage(e) { try { return !!(e && e.v && e.v.native63 && st115Held(e)); } catch (_) { return false; } }
function p118Convert(e) {
  const first = p118First(e), friar = villagers().find(o => o.v && o.v.name === 'Fray Tomás' && !o.dead), R = p118Of(e);
  if (!friar) { p118Toast('There is no priest to do it.'); return; }
  if (R && R.faith && R.faith.indexOf('baptized') === 0) { p118Toast(first + ' was baptized already. The name is in the friar\'s book.'); return; }
  try { p118Talk(e, 'p118-convert', e.v.name + ' · the friar\'s water', s118L(first + ' watches the bowl in the friar\'s hands.', 'My mother\'s hearth kept me. Your water will not reach it.'), [
    { id: 'force', text: s118Q('Hold ' + (st116Female(e) ? 'her' : 'him') + ' while the friar pours.'), fn: () => { p118Baptize(e, true, 'hostage'); const R2 = p118Of(e);
        try { addFriend(e, -10); addStandings({ originals: -3, crown: 1 }, 'forced baptism of an Original', { public: true }); for (const o of villagers()) if (o.v.native63 && o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 40) { addFriend(o, -3); const c = s118Cid(o); if (c) st114Grieve(c, 'p118-bapt-' + uid68(e), 4); } } catch (_) {}
        try { HH.run('captive:convert', { who: st116Key(e), forced: true, day: dayCount }); } catch (_) {}
        return { line: s118L('Fray Tomás says the words fast and writes ' + R2.saint + ' in his book. ' + first + ' does not answer to it.', '') + ' ' + s118Q('Write what you like. My grandmother will still know me.') }; } },
    { id: 'talk', text: s118Q('Let the friar talk to ' + (st116Female(e) ? 'her' : 'him') + '. Only talk.'), fn: () => { try { addFriend(e, 1); } catch (_) {} return { line: s118L('Fray Tomás talks for a long time. ' + first + ' listens to none of it.', 'He means it. That is the worst of him.') }; } },
    { id: 'no', text: s118Q('Leave ' + (st116Female(e) ? 'her' : 'him') + ' be.'), fn: () => ({ line: s118L('', 'Then take the bowl away.') }) }]); } catch (err) { p118Err(err, 'convert'); }
}
function p118HouseOf(e) { try { const b = propById(e.v.home); if (!b) return -1; return (VALE63.structures || []).findIndex(q => q && !q.removed && b.x >= q.x && b.x < q.x + q.W && b.z >= q.z && b.z < q.z + q.D); } catch (_) { return -1; } }
function p118DealScene(e) {
  const first = p118First(e), hi = p118HouseOf(e), h = hi >= 0 ? VALE63.structures[hi] : null;
  if (!h) { p118Toast(first + ' has no house to bargain with.'); return; }
  const fam = structureResidents70(h).filter(o => o.v.native63 && o !== e);
  try { p118Talk(e, 'p118-deal', e.v.name + ' · a bargain', s118L(first + ' keeps very still.', 'You want ' + h.name + '. Say what you give for it.'), [
    { id: 'deal', text: s118Q('Your house for your lives. Go deep into the woods and build there. Nobody follows you.'), fn: () => { p118Deal(e, hi);
        return { line: s118L(first + ' looks at the rope, then at you, for a long time.', 'We go. The freed go with us, all of them; you will not keep them here to be sold again. If you follow us, the bargain is over, and the island will remember who broke it.') }; } },
    { id: 'ask', again: true, once: true, text: s118Q('What will you need?'), fn: () => ({ line: s118L('', 'Nothing from you. The woods feed whoever knows them. ' + (fam.length ? 'Let ' + fam.map(p118First).slice(0, 3).join(', ') + ' carry what they can.' : 'Let me carry what I can.')), again: true }) },
    { id: 'no', text: s118Q('Not today.'), fn: () => ({ line: s118L('', 'Then I am still here, and so are you.') }) }]); } catch (err) { p118Err(err, 'deal scene'); }
}
function p118Deal(e, hi) {
  const h = VALE63.structures[hi], d = CAMP70.dark; const fam = structureResidents70(h).filter(o => o.v.native63);
  /* release the hostage the way Claude B's own "Let go" does (state of [CAPTIVE]/st116 is theirs; H.deal118 marks why) */
  try { const H = st116Hold(e); if (H) { H.held = false; H.left = dayCount; H.deal118 = dayCount; } e.hold63 = null; } catch (_) {}
  let took = false; try { if (d && !d.list.house) took = darkTakeHouse108(hi); } catch (_) {}
  if (!took) { for (const o of fam) o.v.evicted108 = hi; }
  P118.deal = { day: dayCount, house: hi, houseName: h.name, hostage: s118Cid(e) || e.v.name, broken: null, family: fam.map(o => o.v.name) };
  try { s118Promise('p118-deal', { owner: s118Cid(e) || e.v.name, kind: 'deal118', day: dayCount, text: 'Your house for your lives. Nobody follows you into the woods.', keepLine: 'You kept to the bargain.', brokeLine: 'You followed us into the woods. The bargain is over.', weight: 15, grieve: 10 }); } catch (_) {}
  const freed = villagers().filter(o => !o.dead && p118Freed(o));
  const kids = villagers().filter(o => !o.dead && (o.v.age ?? 30) < 16 && (o.v.parents66 || []).some(p => [...fam, ...freed].some(x => familyId66x(x) === p.id)));
  const go = [...new Set([...fam, e, ...freed, ...kids])];
  p118ForestFound(go); p118Log(h.name + ' was handed over. ' + go.length + ' people walked into the woods to build a village, every freed person with them.');
  try { crier(go.length + ' people left for the deep woods with what they could carry.'); } catch (_) {}
  try { addStandings({ originals: -4 }, 'took a house in exchange for lives', { public: true }); } catch (_) {}
  try { HH.run('peoples:deal', { house: hi, people: go.map(o => o.v.name), day: dayCount }); } catch (_) {}
}
function familyId66x(e) { try { return typeof familyId66 === 'function' ? familyId66(e) : uid68(e); } catch (_) { return uid68(e); } }

/* ---------- 7. building: mainland round houses (Ndasaro), island round houses, granaries, reed fences, the village fire ---------- */
/* fell a tree the way the axe does (breakBlock): take the trunk and crown blocks, leave the stump, relight the ground under it */
function p118Fell(t) {
  if (!t || t.felled) return; t.felled = true; t.p118 = 1; const x = Math.floor(t.x), z = Math.floor(t.z);
  try { for (let yy = t.y + 2; yy <= Math.min(SY - 1, t.y + (t.h || 6) + 5); yy++) for (let zz = Math.max(0, z - 3); zz <= Math.min(SZ - 1, z + 3); zz++) for (let xx = Math.max(0, x - 3); xx <= Math.min(SX - 1, x + 3); xx++) { const q = get(xx, yy, zz); if (q === LOG || q === LEAVES) { setBlock(xx, yy, zz, AIR); treeTrunkCells.delete(IDX(xx, yy, zz)); } }
    if (get(x, t.y + 1, z) === LOG) treeTrunkCells.add(IDX(x, t.y + 1, z));
    for (let xx = x - 3; xx <= x + 3; xx++) for (let zz = z - 3; zz <= z + 3; zz++) if (xx >= 0 && zz >= 0 && xx < SX && zz < SZ) recalcCol(xx, zz);
    markBox(x - 4, t.y, z - 4, x + 4, t.y + (t.h || 6) + 5, z + 4); relight(x, t.y + 2, z, 6); } catch (err) { p118Err(err, 'fell'); }
}
function p118Clear(cx, cz, rad) {
  for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - cx, t.z - cz) < rad + 1.5) p118Fell(t);
  for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++) { if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2 || Math.hypot(x + .5 - cx, z + .5 - cz) > rad + 1.2) continue;
    for (let y = SEA; y < SY; y++) { const b = world[IDX(x, y, z)]; if (b && NATURAL.has(b) && b !== STONE && b !== SAND && b !== DIRT && b !== GRASS && b !== WATER) setBlock(x, y, z, AIR); } }
}
function p118Pad(cx, cz, rad, g) {
  /* a level yard, then a slope back to the natural ground over a few metres, so nothing stands on a cliff.
     Columns are set with the land tool's terrainSetColumn, so the terrain map and the smoothed surface follow (no cube steps). */
  const W2 = rad + 4.5, ch = [], V = [P118.forest, P118.quarters].filter(Boolean), keep = [];
  for (const v of V) for (const q of v.houses || []) keep.push([q.x + .5, q.z + .5, q.style === 'round118' ? 7.8 : 5.5]);
  if (V.some(v => v.fire)) for (const v of V) if (v.fire) keep.push([v.fire.x + .5, v.fire.z + .5, 3.5]);
  for (let x = Math.floor(cx - W2); x <= Math.ceil(cx + W2); x++) for (let z = Math.floor(cz - W2); z <= Math.ceil(cz + W2); z++) { if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2) continue; const d = Math.hypot(x + .5 - cx, z + .5 - cz); if (d > W2) continue;
    if (keep.some(([kx, kz, kr]) => (kx !== cx + .5 || kz !== cz + .5) && Math.hypot(x + .5 - kx, z + .5 - kz) < kr)) continue; /* leave a neighbour's yard alone */
    const nat = groundY(x, z); let tgt = g; if (d > rad) { const t = Math.min(1, (d - rad) / 4.5), sm = t * t * (3 - 2 * t); tgt = Math.round(g * (1 - sm) + nat * sm); }
    if (d <= rad) for (let y = g + 1; y <= g + 12 && y < SY; y++) { const c = IDX(x, y, z), b = world[c]; if (b && !pcell.has(c) && b !== WATER && (NATURAL.has(b) || b === LEAVES || b === LOG || b === BID.bush)) setBlock(x, y, z, AIR); }
    let built = false; for (let y = nat + 1; y <= Math.max(nat, tgt) + 3 && y < SY; y++) { const b = world[IDX(x, y, z)]; if (b && b !== WATER && b !== LEAVES && b !== LOG && b !== BID.bush && !NATURAL.has(b)) { built = true; break; } }
    if (built) continue; const mat = (typeof terrainTopMaterial === 'function' && terrainTopMaterial(x, z, nat)) || GRASS;
    if (tgt !== nat) { let ok = false; try { if (typeof terrainSetColumn === 'function') { terrainEdit.currentBlockBefore = null; ok = terrainSetColumn(x, z, tgt, nat, mat === STONE && d <= rad ? GRASS : mat); } } catch (_) {}
      if (!ok) { if (tgt < nat) for (let y = nat; y > tgt; y--) setBlock(x, y, z, AIR); else for (let y = nat + 1; y <= tgt; y++) setBlock(x, y, z, DIRT); setBlock(x, tgt, z, GRASS); try { terrainHeights[x + z * SX] = tgt; recalcCol(x, z); } catch (_) {} }
      ch.push([x, z, nat, tgt]); }
    else if (d <= rad && world[IDX(x, g, z)] === DIRT) setBlock(x, g, z, GRASS); }
  try { for (const [x, z, a, b] of ch) markBox(x - 1, Math.min(a, b) - 1, z - 1, x + 1, Math.max(a, b) + 2, z + 1); if (ch.length) relight(Math.round(cx), g, Math.round(cz), Math.min(12, Math.ceil(W2) + 2)); } catch (_) {}
  try { WALK111.patches.clear(); WALK111.world = null; } catch (_) {}
  return ch.length;
}
function p118Round(cx, cz, g, name, opts) {
  opts = opts || {}; const h = { x: cx - 7, z: cz - 7, W: 15, D: 15, y: g, name, style: 'round118', blocks: [], cx, cz, beds: [], made: dayCount };
  const put = (x, y, z, b) => { if (!inB(x, y, z)) return; setBlock(x, y, z, b); h.blocks.push([x, y, z, b]); };
  p118Clear(cx, cz, 7.5); p118Pad(cx, cz, 7.2, g);
  const C = (x, z) => Math.hypot(x + .5 - (cx + .5), z + .5 - (cz + .5));
  for (let x = cx - 8; x <= cx + 8; x++) for (let z = cz - 8; z <= cz + 8; z++) { const d = C(x, z), dx = x - cx, dz = z - cz;
    if (d < 2.45) put(x, g, z, BID.cpath); /* packed earth floor */
    const wall = d >= 2.45 && d <= 3.45, door = wall && Math.abs(dx) < .6 && dz > 0;
    if (wall) { put(x, g, z, BID.cpath); for (let y = g + 1; y <= g + 3; y++) { if (door && y <= g + 2) continue; put(x, y, z, y === g + 1 ? BID.stone : BID.dirt); /* basalt course, daubed island earth above */ } }
    /* tall conical thatch: an eave past the wall, then shrinking rings to a point */
    for (let k = 0; k <= 7; k++) { const r = 4.5 - k * .66, y = g + 4 + k; if (r < .4) { if (dx === 0 && dz === 0) put(x, y, z, BID.thatch); continue; } if (d <= r && (d >= r - 1.3 || k === 0 && d >= 2.2)) put(x, y, z, BID.thatch); }
    if (d >= 6.0 && d <= 6.75 && !(Math.abs(dx) < 1.2 && dz > 0)) put(x, g + 1, z, BID.thatch); /* woven reed fence round the compound, a gap for the gate */ }
  if (!opts.noGranary) { const gx = cx + 4, gz = cz - 4; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { put(gx + a, g + 1, gz + b, BID.log); put(gx + a, g + 2, gz + b, BID.log); put(gx + a, g + 3, gz + b, BID.planks); put(gx + a, g + 4, gz + b, BID.dirt); }
    for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) put(gx + a, g + 5, gz + b, BID.thatch); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(gx + a, g + 6, gz + b, BID.thatch); h.granary = [gx + 1, g + 7, gz + 1]; }
  const add = (id, x, z, rot) => { try { const t = PROP_TYPES[id]; if (t && canPlaceProp(t, x, g + 1, z, rot || 0) === null) return addProp(id, x, g + 1, z, rot || 0, {}); } catch (_) {} return null; };
  add('door', cx, cz + 3, 0); const hp = add('hearth', cx, cz); const b1 = add('bed', cx - 1, cz - 1), b2 = add('bed', cx + 1, cz - 1, 0), b3 = add('bed', cx - 1, cz + 1, 1); add('jars81', cx + 1, cz + 1);
  h.beds = [b1, b2, b3].filter(Boolean).map(p => p.id); h.hearth = hp ? hp.id : null; h.apex = [cx + .5, g + 4 + 7.6, cz + .5];
  try { worldVer++; ovDirty = true; town.anaVer = -1; } catch (_) {}
  return h;
}
function p118Island(cx, cz, g, name) {
  const h = { x: cx - 4, z: cz - 4, W: 9, D: 9, y: g, name, blocks: [], removed: false, style: 'isl118', cx, cz };
  p118Clear(cx, cz, 6.5); p118Pad(cx, cz, 6.2, g);
  try { (typeof rebuildHouse82 === 'function' ? rebuildHouse82 : rebuildHouse81)(h, 0); } catch (err) { p118Err(err, 'island house'); }
  h.beds = props.filter(p => p.tid === 'bed' && p.x >= h.x && p.x < h.x + h.W && p.z >= h.z && p.z < h.z + h.D && Math.abs(p.y - (g + 1)) < 2).map(p => p.id);
  h.apex = [cx + .5, g + 6.4, cz + .5]; h.style = 'isl118'; return h;
}
/* the village fire is the game's own supper-fire prop (light, warmth, flames); older saves had a campfire block there */
function p118FireProp(F) {
  if (!F || (F.prop && props.some(p => p.id === F.prop))) return; try { const c = IDX(F.x, F.y + 1, F.z); if (world[c] === BID.campfire) setBlock(F.x, F.y + 1, F.z, AIR);
    const t = PROP_TYPES.fire70; if (t && canPlaceProp(t, F.x, F.y + 1, F.z, 0) === null) { const p = addProp('fire70', F.x, F.y + 1, F.z, 0, {}); if (p) F.prop = p.id; } } catch (err) { p118Err(err, 'fire prop'); }
}
function p118Fire(cx, cz, g) {
  p118Clear(cx, cz, 4); p118Pad(cx, cz, 4.2, g);
  const F = { x: cx, z: cz, y: g, seats: 4 }; p118FireProp(F); return F; /* the log seats, stones and pot are drawn (p118YardMesh), not blocks */ /* the log seats, stones and pot are drawn (p118YardMesh), not blocks */
}
/* where things go: the forest deep and far from the town; the free quarters apart from both town and forest */
function p118Ground(x, z) { const g = groundY(Math.floor(x), Math.floor(z)); return g; }
function p118Flat(x, z, r) { const g0 = p118Ground(x, z); let bad = 0, n = 0; for (let a = 0; a < 8; a++) for (const rr of [r * .5, r]) { const g = p118Ground(x + Math.cos(a * .785) * rr, z + Math.sin(a * .785) * rr); n++; bad += Math.min(5, Math.abs(g - g0)); if (g <= SEA + 1) bad += 6; } return bad / n; }
function p118Site(kind) {
  const hall = town.hall ? [town.hall.cx, town.hall.cz] : [SX / 2, SZ / 2]; let best = null;
  const avoid = []; try { for (const h of CAMP70.homes || []) if (h.door) avoid.push([h.door.x, h.door.z, 26]); for (const l of lots) avoid.push([l.x + l.W / 2, l.z + l.D / 2, 24]); } catch (_) {}
  if (P118.forest) avoid.push([P118.forest.x, P118.forest.z, 60]); if (P118.quarters) avoid.push([P118.quarters.x, P118.quarters.z, 60]);
  for (let x = 24; x < SX - 24; x += 6) for (let z = 24; z < SZ - 24; z += 6) {
    const g = p118Ground(x, z); if (g <= SEA + 2) continue; if (avoid.some(([ax, az, r]) => Math.hypot(ax - x, az - z) < r)) continue; if (tcKeepOut112(x, z, 50)) continue; /* not by a time cave */
    const dh = Math.hypot(x - hall[0], z - hall[1]), flat = p118Flat(x, z, 16); if (flat > 1.6) continue;
    let trees = 0; for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - x, t.z - z) < 22) trees++;
    const sc = kind === 'forest' ? dh * .6 + trees * 2.2 - flat * 18 : -Math.abs(dh - 58) * 1.2 - trees * .5 - flat * 20;
    if (kind === 'forest' && dh < 70) continue; if (kind === 'quarters' && (dh < 38 || dh > 90)) continue;
    if (!best || sc > best.sc) best = { x, z, g, sc, dh, trees }; }
  return best;
}
function p118Slots(V, n) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .35, r = 15.5; out.push([Math.round(V.x + Math.cos(a) * r), Math.round(V.z + Math.sin(a) * r)]); } return out; }
function p118ForestFound(go) {
  if (!P118.forest) { const s = p118Site('forest') || p118Site('quarters'); if (!s) { p118Err('no site', 'forest'); return; }
    P118.forest = { x: s.x, z: s.z, y: s.g, name: 'Olvunsa', founded: dayCount, people: [], houses: [], next: dayCount + 1, fire: null, built: 0 }; P118.forest.fire = p118Fire(s.x, s.z, s.g); }
  const F = P118.forest; if (!mix118On()) go = go.filter(o => o && o.v && o.v.native63); /* only the Keilan go now; the freed join them a generation on */ for (const o of go) { const id = uid68(o); if (!F.people.includes(id)) F.people.push(id); p118Set(o, { forest: dayCount }); o.v.forest118 = dayCount; try { remember68(o, 'p118-forest', mix118On() ? 'We walked into the deep woods to build again, the freed with us.' : 'We walked into the deep woods to build again.', 0); } catch (_) {} }
  /* the first shelter goes up the same day */ p118BuildNext(F, true);
}
function p118QuartersFound() {
  if (P118.quarters) return; const s = p118Site('quarters'); if (!s) return;
  P118.quarters = { x: s.x, z: s.z, y: s.g, name: 'the free quarters', founded: dayCount, people: [], houses: [], next: dayCount, fire: p118Fire(s.x, s.z, s.g), built: 0 };
  p118Log('Freed people began the free quarters, apart from the town and the woods.'); try { crier('The freed are building their own quarters outside the town.'); } catch (_) {}
}
/* the houses are made of what the island gives: they cut poles and wattle from the woods round the village and dig daub from a pit */
function p118Gather(V, island) {
  const want = island ? { islpine: 1, laurel: 1 } : { laurel: 1, heath: 1, islpine: 1 }, cut = []; V.mat = V.mat || {};
  const sp = t => { try { return spOf(t); } catch (_) { return t.sp; } };
  const near = treeCanopies.filter(t => !t.felled && Math.hypot(t.x - V.x, t.z - V.z) > 13 && Math.hypot(t.x - V.x, t.z - V.z) < 42).sort((a, b) => Math.hypot(a.x - V.x, a.z - V.z) - Math.hypot(b.x - V.x, b.z - V.z));
  for (const k in want) { let t = near.find(t => !t.felled && sp(t) === k); if (!t) t = near.find(t => !t.felled && sp(t) !== 'dragon' && sp(t) !== 'dragonold'); if (!t) continue; p118Fell(t); const n = (TSP[sp(t)] || {}).n || 'tree'; cut.push(n); V.mat[n] = (V.mat[n] || 0) + 1; }
  if (!island && !V.pit) { try { let best = null; for (let i = 0; i < 10; i++) { const a = (i + p118Hc(V.x, V.z, 3)) / 10 * 6.283, x = Math.round(V.x + Math.sin(a) * 26), z = Math.round(V.z + Math.cos(a) * 26), gy = groundY(x, z);
        if (gy <= SEA + 1) continue; let slots = []; try { slots = p118Slots(V, 6); } catch (_) {} if ([...V.houses.map(h => [h.x, h.z]), ...slots].some(([hx, hz]) => Math.hypot(hx - x - 1.5, hz - z - 1) < 10)) continue; const trees = treeCanopies.filter(t => !t.felled && Math.hypot(t.x - x - 1.5, t.z - z - 1) < 4).length, sc = trees * 10 + Math.abs(gy - V.y); if (!best || sc < best.sc) best = { x, z, sc }; }
      if (!best) throw new Error('no ground for a pit'); const px = best.x, pz = best.z, dug = [];
      for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - px - 1.5, t.z - pz - 1) < 4) p118Fell(t); /* cleared for the pit, the wood goes to the houses */
      for (let x = px; x < px + 3; x++) for (let z = pz; z < pz + 2; z++) { const gy = groundY(x, z); if (gy <= SEA + 1) continue; const top = get(x, gy, z); if (top !== GRASS && top !== DIRT) continue;
        /* dug with the land tool so the smoothed ground dips instead of leaving a hole; bare earth on top, so no grass grows in it */
        let ok = false; try { terrainEdit.currentBlockBefore = null; ok = terrainSetColumn(x, z, gy - 1, gy, DIRT); } catch (_) {} if (!ok) continue; setBlock(x, gy - 1, z, DIRT); try { recalcCol(x, z); markBox(x - 1, gy - 3, z - 1, x + 1, gy + 2, z + 1); } catch (_) {} dug.push([x, gy, z]); }
      if (dug.length) for (let x = px - 1; x <= px + 3; x++) for (let z = pz - 1; z <= pz + 2; z++) { if (dug.some(q => q[0] === x && q[2] === z)) continue; const gy = groundY(x, z); if (get(x, gy, z) === GRASS) { setBlock(x, gy, z, DIRT); try { recalcCol(x, z); } catch (_) {} } } /* the ground round the pit is trodden bare */
      if (dug.length) { try { markBox(px - 2, 0, pz - 2, px + 4, SY - 1, pz + 3); } catch (_) {} V.pit = { x: px, z: pz, dug, y: Math.min(...dug.map(q => q[1])) - 1 }; cut.push('a daub pit dug'); try { worldVer++; ovDirty = true; WALK111.patches.clear(); } catch (_) {} } } catch (err) { p118Err(err, 'daub pit'); } }
  if (!island) V.mat.earth = (V.mat.earth || 0) + 1;
  return cut.length ? (cut.filter(c => c.indexOf('pit') < 0).length ? 'cut ' + cut.filter(c => c.indexOf('pit') < 0).join(', ') : '') + (V.pit && cut.some(c => c.indexOf('pit') >= 0) ? (cut.length > 1 ? '; ' : '') + 'daub dug from a pit' : '') : '';
}
function p118BuildNext(V, now) {
  if (V && V.fire) p118FireProp(V.fire);
  let need = Math.min(6, Math.max(V === P118.forest ? 4 : 1, Math.ceil(V.people.length / 3))); if (V === P118.forest && !mix118On()) need = Math.min(need, 2); /* a few Keilan houses under the founder; the village is finished in the heir's time */ if (V.houses.length >= need) return false; if (!now && dayCount < V.next) return false;
  const slots = p118Slots(V, 6), i = V.houses.length, [x, z] = slots[i]; const g = Math.max(SEA + 2, Math.round((p118Ground(x, z) + V.y) / 2));
  const forest = V === P118.forest, island = forest && (i % 2 === 0 || !mix118On());
  const h = island ? p118Island(x, z, g, 'House ' + (i + 1) + ' at ' + V.name) : p118Round(x, z, g, (forest ? 'Round house ' : 'Free round house ') + (i + 1), { noGranary: i % 2 === 1 });
  V.houses.push({ x, z, y: g, style: h.style, beds: h.beds, apex: h.apex, granary: h.granary || null, day: dayCount, name: h.name, id: (P118.hid = (P118.hid || 0) + 1),
    blocks: h.blocks.map(b => b.slice(0, 4)), hx: h.x, hz: h.z, W: h.W, D: h.D }); P118.skinVer = (P118.skinVer || 0) + 1; V.next = dayCount + 1; V.built++;
  const got = p118Gather(V, island);
  p118Log((forest ? V.name : 'The free quarters') + ': ' + (island ? 'an island round house with a turf berm' : 'a mainland round house under island thatch') + ' is up' + (got ? ' (' + got + ')' : '') + '.');
  p118Home(V); return true;
}
function p118Home(V) {
  const beds = V.houses.flatMap(h => h.beds || []); if (!beds.length) return; let i = 0;
  for (const id of V.people) { const e = villagers().find(o => uid68(o) === id); if (!e || e.dead) continue; const b = beds[i % beds.length]; i++; if (e.v.home !== b) { e.v.home = b; e.v.gk = null; e.v.path = null; } }
}

/* ---------- 7b. the skins: drawn like the Originals' houses (blocks keep collision, rooms and light; what you see is drawn) ----------
   Island houses go through the island house skin (islMesh82). Mainland round houses keep the mainland shape but are made of what the island gives:
   a dry-stone base course of the island's basalt, laurel poles with tree-heath wattle daubed in the island's grey-brown earth (flaking in places
   to show the weave), island-pine door posts and lintel, a fibre mat, three skirts of island grass and heather thatch bound with fibre rope,
   an earthen pot on the peak, a granary on pine stilts with basalt rat-stones, a woven heath fence on laurel stakes.
   Joined to the house buffer through valeSkins63 (hosted here). */
const P118_MUD = [[.43, .35, .27], [.47, .38, .29], [.39, .32, .25], [.5, .41, .31], [.45, .36, .27]]; /* daub: the island's grey-brown volcanic earth, no red laterite here */
const P118_STRAW = [[.64, .57, .38], [.58, .52, .34], [.7, .63, .43], [.47, .41, .28], [.62, .54, .35]]; /* island grass with bands of heather, greyer than mainland millet straw */
const P118_PINE = [.4, .25, .17], P118_LAUREL = [.34, .31, .26], P118_HEATH = [.42, .3, .2], P118_FIBRE = [.55, .5, .36];
function p118Hc(a, b, c) { return ((Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453) % 1 + 1) % 1; }
function p118Cone(s, cx, cz, y0, r0, y1, r1, seg, rings, colf, nTilt) {
  for (let j = 0; j < rings; j++) { const ya = y0 + (y1 - y0) * j / rings, yb = y0 + (y1 - y0) * (j + 1) / rings, ra = r0 + (r1 - r0) * j / rings, rb = r0 + (r1 - r0) * (j + 1) / rings;
    for (let k = 0; k < seg; k++) { const a0 = k / seg * 6.2832, a1 = (k + 1) / seg * 6.2832, am = (a0 + a1) / 2, ny = nTilt == null ? (r0 - r1) / Math.max(.01, y1 - y0) : nTilt, nl = Math.hypot(1, ny), n = [Math.sin(am) / nl, ny / nl, Math.cos(am) / nl];
      const c = colf(k, j, am, ya), P = (a, y, r) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
      for (const q of [P(a0, ya, ra), P(a1, ya, ra), P(a1, yb, rb), P(a0, ya, ra), P(a1, yb, rb), P(a0, yb, rb)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], c); } }
}
function p118RoundMesh(h) {
  const V = [], s = hsInto82(V), cx = h.x + .5, cz = h.z + .5, g = h.y, sd = (h.x * 7 + h.z * 13) % 97, R = 3.62, inDoor = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .23;
  const rr = y => R + .06 * Math.sin(Math.max(0, Math.min(1, (y - g - 1) / 2.9)) * Math.PI);
  /* the wall, in courses of hand-laid mud, a little uneven */
  const SEG = 60; for (let k = 0; k < SEG; k++) { const a0 = k / SEG * 6.2832, a1 = (k + 1) / SEG * 6.2832, am = (a0 + a1) / 2; if (inDoor(am)) continue; const n = [Math.sin(am), 0, Math.cos(am)];
    for (let j = 0; j < 6; j++) { const ya = g + 1.62 + j * .38, yb = ya + .38, w = .5 + .3 * Math.sin(am * 3 + j * .7 + sd) + .2 * Math.sin(am * 7.3 - j * 1.9 + sd * .3), t = .95 + p118Hc(k, j, 3) * .07, c = P118_MUD[0].map((v, q) => (v * (1 - w) + P118_MUD[3][q] * w) * t); /* smooth daub blotches, not a checkerboard */
      const P = (a, y) => [cx + Math.sin(a) * rr(y), y, cz + Math.cos(a) * rr(y)]; for (const q of [P(a0, ya), P(a1, ya), P(a1, yb), P(a0, ya), P(a1, yb), P(a0, yb)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], c); } }
  /* the plinth bench round the foot of the wall, darker and smoothed by hands */
  /* a dry-stone base course of the island's basalt, two rows, laid without mortar like the Originals' walls */
  for (let row = 0; row < 2; row++) { const n = 30 - row * 3; for (let i = 0; i < n; i++) { const a = (i + row * .5 + p118Hc(i, row, sd) * .3) / n * 6.2832; if (inDoor(a)) continue;
    const ry = .2 + p118Hc(i, row + 4, sd) * .06; lump82(s, { x: cx + Math.sin(a) * (R + .04), y: g + 1.02 + row * .34 + ry * .8, z: cz + Math.cos(a) * (R + .04), rx: .42 + p118Hc(i, 7, sd) * .14, ry, rz: .26, yaw: -a + Math.PI / 2, seg: 8, ring: 4, rough: .24, sq: .6, seed: sd + i * 5 + row, col: stoneCol82(BASALT82[(i + row) % BASALT82.length], sd + i + row, .25) }); } }
  /* laurel poles stand in the wall, their tops showing under the eave */
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 6.2832; if (inDoor(a)) continue; lump82(s, { x: cx + Math.sin(a) * (R + .05), y: g + 3.55, z: cz + Math.cos(a) * (R + .05), rx: .07, ry: .32, rz: .07, seg: 6, ring: 3, rough: .2, seed: sd + 60 + i, col: () => P118_LAUREL }); }
  /* where the daub has flaked, the tree-heath wattle shows through */
  for (let i = 0; i < 7; i++) { const a = (i + p118Hc(i, 1, sd)) / 7 * 6.2832; if (inDoor(a) || inDoor(a + .2) || inDoor(a - .2)) continue; const y0 = g + 2.0 + p118Hc(i, 2, sd) * 1.2;
    lump82(s, { x: cx + Math.sin(a) * (R + .04), y: y0 + .2, z: cz + Math.cos(a) * (R + .04), rx: .36, ry: .26, rz: .03, yaw: -a + Math.PI / 2, seg: 8, ring: 3, rough: .3, seed: sd + i, col: () => P118_MUD[i % 5].map(v => v * .7) });
    for (let w = 0; w < 4; w++) { const yy = y0 + .05 + w * .1, sw = (w % 2 ? .04 : -.04); lump82(s, { x: cx + Math.sin(a + sw * .3) * (R + .07), y: yy, z: cz + Math.cos(a + sw * .3) * (R + .07), rx: .3, ry: .022, rz: .022, yaw: -a + Math.PI / 2, seg: 5, ring: 3, rough: .3, seed: sd + i * 7 + w, col: () => P118_HEATH.map(v => v * (.9 + w * .05)) }); } }
  /* the doorway: two posts, a lintel, a rolled reed mat, a threshold stone, stepping stones to the gate */
  for (const sg of [-1, 1]) { const a = sg * .25; lump82(s, { x: cx + Math.sin(a) * (R + .05), y: g + 2.05, z: cz + Math.cos(a) * (R + .05), rx: .1, ry: 1.05, rz: .1, seg: 7, ring: 5, rough: .15, seed: sd + sg, col: () => P118_PINE }); }
  lump82(s, { x: cx, y: g + 3.12, z: cz + R + .06, rx: .62, ry: .09, rz: .11, seg: 8, ring: 3, rough: .12, seed: sd + 7, col: () => P118_PINE.map(v => v * .85) });
  lump82(s, { x: cx, y: g + 2.96, z: cz + R + .14, rx: .5, ry: .11, rz: .11, seg: 10, ring: 4, rough: .1, seed: sd + 8, col: () => P118_FIBRE });
  lump82(s, { x: cx, y: g + 1.04, z: cz + R + .3, rx: .55, ry: .06, rz: .3, seg: 8, ring: 3, rough: .15, seed: sd + 9, col: stoneCol82(BASALT82[2], sd + 9, .2) });
  for (let j = 0; j < 3; j++) lump82(s, { x: cx + (p118Hc(j, 4, sd) - .5) * .3, y: g + 1.03, z: cz + R + 1.1 + j * .78, rx: .3, ry: .05, rz: .24, yaw: p118Hc(j, 5, 1) * 3, seg: 7, ring: 3, rough: .2, seed: sd + 20 + j, col: stoneCol82(BASALT82[(j + 1) % BASALT82.length], sd + 20 + j, .3) });
  /* the thatch: three overlapping skirts, each bound with a darker ring, each with a hanging fringe */
  const E = g + 3.75, A = g + 11.3, RE = 5.05, rad = y => RE * Math.max(0, 1 - (y - E) / (A - E));
  const straw = (k, j, am, y) => { const st = p118Hc(k, 0, sd), hb = Math.max(0, Math.sin(am * 2 + y * .9 + sd) * .6 + Math.sin(am * 5 - y * .4) * .4) * .55, t = .9 + st * .14 - (y - E) * .012 + p118Hc(k, j, 9) * .04;
    return P118_STRAW[2].map((v, q) => (v * (1 - st * .5) + P118_STRAW[1][q] * st * .5) * (1 - hb) + P118_STRAW[3][q] * hb).map(v => v * t); }; /* straw streaks running down the roof, soft bands of darker heather */
  for (let i = 0; i < 3; i++) { const ya = E - .12 + i * 2.35, yb = Math.min(A, ya + 3.3), off = .22 - i * .04;
    p118Cone(s, cx, cz, ya, rad(ya) + off, yb, rad(yb) + off * .4, 56, 6, straw);
    const ym = ya + 1.2; p118Cone(s, cx, cz, ym, rad(ym) + off + .05, ym + .12, rad(ym + .12) + off + .05, 56, 1, () => P118_FIBRE.map(v => v * .62));
    const nF = 200 - i * 40; for (let f = 0; f < nF; f++) { const a = (f + p118Hc(f, i, sd)) / nF * 6.2832, r0 = rad(ya) + off, len = .16 + p118Hc(f, i, 2) * .22;
      blade82(s, { p: [cx + Math.sin(a) * r0, ya + .02, cz + Math.cos(a) * r0], d: [Math.sin(a) * .35, -1, Math.cos(a) * .35], len, w: .045, droop: .18, seg: 2, c0: [.5, .45, .3], c1: [.72, .65, .45] }); } }
  /* the peak: a tied knot of grass and an upturned pot of the island's dark earth */
  p118Cone(s, cx, cz, A - .5, .38, A + .35, .05, 14, 2, () => [.46, .41, .27]);
  lump82(s, { x: cx, y: A + .32, z: cz, rx: .26, ry: .2, rz: .26, seg: 10, ring: 5, rough: .08, seed: sd + 30, col: () => [.36, .28, .22] });
  /* the granary on stilts */
  if (h.granary) { const gx = h.granary[0] - .5 + .5, gz = h.granary[2] - .5 + .5, G = g;
    for (const [a, b] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) lump82(s, { x: gx + a, y: G + 2.05, z: gz + b, rx: .08, ry: 1.05, rz: .08, seg: 6, ring: 4, rough: .2, seed: sd + a * 9 + b, col: () => P118_PINE });
    for (const [a, b] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) lump82(s, { x: gx + a, y: G + 2.92, z: gz + b, rx: .24, ry: .06, rz: .24, seg: 8, ring: 3, rough: .2, seed: sd + a * 5 + b * 3, col: stoneCol82(BASALT82[1], sd + a * 5 + b, .2) }); /* flat basalt rat-stones */
    lump82(s, { x: gx, y: G + 3.08, z: gz, rx: 1.12, ry: .08, rz: 1.12, seg: 12, ring: 3, rough: .1, seed: sd + 40, col: () => P118_PINE.map(v => v * .9) });
    cyl81(V, gx, gz, .98, G + 3.12, G + 4.7, 24, P118_MUD[1]); p118Cone(s, gx, gz, G + 4.55, 1.5, G + 6.5, .05, 28, 4, straw);
    for (let f = 0; f < 36; f++) { const a = f / 36 * 6.2832; blade82(s, { p: [gx + Math.sin(a) * 1.5, G + 4.56, gz + Math.cos(a) * 1.5], d: [Math.sin(a) * .3, -1, Math.cos(a) * .3], len: .26, w: .07, droop: .15, seg: 2, c0: [.5, .45, .3], c1: [.7, .63, .43] }); }
    lump82(s, { x: gx, y: G + 6.45, z: gz, rx: .14, ry: .12, rz: .14, seg: 8, ring: 4, seed: sd + 41, col: () => [.36, .28, .22] }); }
  /* the woven tree-heath fence on laurel stakes, with a gate gap toward the lane */
  const FR = 6.4, FH = 1.3; for (let k = 0; k < 72; k++) { const a0 = k / 72 * 6.2832, a1 = (k + 1) / 72 * 6.2832, am = (a0 + a1) / 2; if (Math.abs(Math.atan2(Math.sin(am), Math.cos(am))) < .19) continue;
    const n = [Math.sin(am), 0, Math.cos(am)]; for (let st = 0; st < 3; st++) { const b0 = a0 + (a1 - a0) * st / 3, b1 = a0 + (a1 - a0) * (st + 1) / 3, c = (k * 3 + st) % 2 ? [.44, .38, .25] : [.36, .32, .2], hh = FH * (.94 + p118Hc(k, st, sd) * .12);
      const P = (a, y) => [cx + Math.sin(a) * FR, y, cz + Math.cos(a) * FR]; for (const q of [P(b0, g + 1), P(b1, g + 1), P(b1, g + 1 + hh), P(b0, g + 1), P(b1, g + 1 + hh), P(b0, g + 1 + hh)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], c); }
    if (k % 6 === 0) lump82(s, { x: cx + Math.sin(a0) * FR, y: g + 1.75, z: cz + Math.cos(a0) * FR, rx: .05, ry: .78, rz: .05, seg: 5, ring: 3, rough: .2, seed: sd + k, col: () => P118_LAUREL });
    if (k % 2 === 0) for (const yy of [g + 1.35, g + 2.05]) { const P = (a, y) => [cx + Math.sin(a) * (FR + .02), y, cz + Math.cos(a) * (FR + .02)]; for (const q of [P(a0, yy), P(a1, yy), P(a1, yy + .05), P(a0, yy), P(a1, yy + .05), P(a0, yy + .05)]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], [.3, .22, .12]); } }
  /* the swept yard and a mortar and pestle by the door */
  p118Cone(s, cx, cz, g + 1.025, FR - .2, g + 1.025, R + .2, 48, 1, (k) => [.44, .37, .29].map(v => v * (.92 + p118Hc(k, 6, sd) * .12)), 999);
  lump82(s, { x: cx + 1.6, y: g + 1.35, z: cz + R + 1.2, rx: .22, ry: .35, rz: .22, seg: 9, ring: 4, rough: .08, seed: sd + 50, col: () => P118_LAUREL.map(v => v * 1.1) });
  lump82(s, { x: cx + 1.6, y: g + 2.05, z: cz + R + 1.2, rx: .04, ry: .55, rz: .04, seg: 5, ring: 3, seed: sd + 51, col: () => [.42, .3, .18] });
  return V;
}
/* the village yard, drawn: split-log seats round the fire with bark and end grain, a ring of basalt, three hearth stones and a pot;
   beside the daub pit a heap of dug earth, a wooden spade stuck in it and a trough of wet daub */
function p118YardMesh(V) {
  const out = [], s = hsInto82(out), sd = (V.x * 11 + V.z * 5) % 89, F = V.fire;
  if (F) { const cx = F.x + .5, cz = F.z + .5, g = F.y + 1; try { if (!p118Live()) p118Instruments(s, V, F, sd, out); } catch (err) { p118Err(err, 'instruments'); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; lump82(s, { x: cx + Math.sin(a) * .95, y: g + .08, z: cz + Math.cos(a) * .95, rx: .2, ry: .13, rz: .17, yaw: -a, seg: 7, ring: 3, rough: .3, seed: sd + i, col: stoneCol82(BASALT82[i % BASALT82.length], sd + i, .3) }); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.2832 + .4; lump82(s, { x: cx + 1.55 + Math.sin(a) * .22, y: g + .1, z: cz + .2 + Math.cos(a) * .22, rx: .12, ry: .1, rz: .12, seg: 6, ring: 3, rough: .2, seed: sd + 30 + i, col: stoneCol82(BASALT82[1], sd + 30 + i, .2) }); }
    lump82(s, { x: cx + 1.55, y: g + .36, z: cz + .2, rx: .22, ry: .18, rz: .22, seg: 12, ring: 6, rough: .05, seed: sd + 40, col: () => [.36, .27, .2] }); /* the pot, island earth fired dark, kept warm beside the fire */
    cyl81(out, cx + 1.55, cz + .2, .14, g + .5, g + .55, 12, [.28, .21, .16]);
    for (let i = 0; i < (F.seats || 4); i++) { const a = i / (F.seats || 4) * 6.2832 + Math.PI / 4, r = 2.35, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, yaw = -a + Math.PI / 2;
      /* a split log: bark round the sides, the pale split face on top to sit on */
      lump82(s, { x, y: g + .16, z, rx: .85, ry: .16, rz: .17, yaw, seg: 10, ring: 5, rough: .08, seed: sd + 50 + i, col: () => P118_PINE.map(v => v * (.85 + p118Hc(i, 3, sd) * .2)) });
      lump82(s, { x, y: g + .31, z, rx: .8, ry: .02, rz: .12, yaw, seg: 10, ring: 3, rough: .04, seed: sd + 60 + i, col: () => [.64, .52, .37] }); }
  }
  const Pt = V.pit; if (Pt && Pt.dug && Pt.dug.length) { const px = Pt.x + 1.5, pz = Pt.z + 1, y = (Pt.y ?? groundY(Pt.x, Pt.z)) + 1;
    lump82(s, { x: px, y: y + .02, z: pz, rx: 1.35, ry: .04, rz: .85, seg: 12, ring: 3, rough: .3, seed: sd + 80, col: () => [.3, .24, .19] }); /* wet earth in the bottom */
    const hx = px + 2.3, hz = pz + .3, hy = groundY(Math.floor(hx), Math.floor(hz)) + 1; for (let i = 0; i < 4; i++) lump82(s, { x: hx + (p118Hc(i, 1, sd) - .5) * .8, y: hy + .15 + i * .05, z: hz + (p118Hc(i, 2, sd) - .5) * .8, rx: .6 - i * .1, ry: .35 - i * .05, rz: .5 - i * .08, seg: 9, ring: 5, rough: .35, seed: sd + 90 + i, col: () => P118_MUD[i % 5].map(v => v * 1.02) }); /* the spoil heap */
    lump82(s, { x: hx + .15, y: hy + .95, z: hz, rx: .03, ry: .55, rz: .03, seg: 6, ring: 3, rough: .1, seed: sd + 100, col: () => P118_PINE }); /* spade handle */
    lump82(s, { x: hx + .15, y: hy + .35, z: hz, rx: .13, ry: .2, rz: .025, seg: 6, ring: 3, rough: .1, seed: sd + 101, col: () => P118_PINE.map(v => v * 1.2) }); /* its wooden blade, sunk in the heap */
    const tx = px - .6, tz = pz + 1.9, ty = groundY(Math.floor(tx), Math.floor(tz)) + 1; lump82(s, { x: tx, y: ty + .1, z: tz, rx: .62, ry: .14, rz: .24, seg: 10, ring: 4, rough: .08, seed: sd + 110, col: () => P118_PINE.map(v => v * .8) }); /* a hollowed-log trough */
    lump82(s, { x: tx, y: ty + .21, z: tz, rx: .52, ry: .03, rz: .16, seg: 10, ring: 3, rough: .2, seed: sd + 111, col: () => P118_MUD[2].map(v => v * .8) }); /* wet daub in it */ }
  return out;
}
/* swept yards: the island's wild ground cover (SC82) is taken out of the yards, round the fire and out of the daub pit */
function p118Sweep() {
  try { if (typeof SC82 === 'undefined' || !SC82.items || !SC82.items.length) return; const zones = [];
    for (const V of [P118.forest, P118.quarters]) { if (!V) continue; for (const q of V.houses || []) zones.push([q.x + .5, q.z + .5, q.style === 'round118' ? 6.9 : 5.2]); if (V.fire) zones.push([V.fire.x + .5, V.fire.z + .5, 3.4]); if (V.pit) zones.push([V.pit.x + 1.5, V.pit.z + 1, 3.6]); }
    for (const g of (P118.gardens || [])) zones.push([g.x, g.z, g.crop.startsWith('tree:') ? 1.2 : 2.4]); /* and out of the garden beds */
    for (const sh of ((P118.faith && P118.faith.shrines) || [])) zones.push([sh.x, sh.z, 1.7]); /* and round the shrines */
    const key = SC82.key + '|' + zones.map(z => z.join(',')).join(';'); if (P118._sweep === key) return; P118._sweep = key; if (!zones.length) return;
    const out = it => zones.some(([x, z, r]) => Math.hypot(it.x - x, it.z - z) < r); SC82.items = SC82.items.filter(it => !out(it)); for (const g of SC82.grid.values()) g.items = g.items.filter(it => !out(it));
  } catch (err) { p118Err(err, 'sweep'); }
}
/* the grass-edge fringe (EDGE116) grows wherever grass meets bare earth: keep it out of the pit and the garden beds */
HH.on('scatterDraw82:before', function () {
  try { if (typeof EDGE116 === 'undefined' || !EDGE116.cells || !EDGE116.cells.size) return; const zs = []; for (const V of [P118.forest, P118.quarters, P118.ground]) if (V && V.pit) zs.push([V.pit.x + 1.5, V.pit.z + 1, 3.2]);
    for (const g of (P118.gardens || [])) if (!g.crop.startsWith('tree:')) zs.push([g.x, g.z, 2.3]); if (!zs.length) return; const key = EDGE116.ver + ':' + EDGE116.n + ':' + zs.length; if (P118._edge === key) return; P118._edge = key;
    for (const c of EDGE116.cells.values()) c.it = c.it.filter(([, x, , z]) => !zs.some(([zx, zz, r]) => Math.hypot(x - zx, z - zz) < r)); } catch (err) { p118Err(err, 'edges'); }
}, { id: 'scatterDraw82@peoples118-edges', owner: 'claudeA', stage: 'scatterDraw82#edges116', order: 1 });
function p118Skins() {
  p118Sweep(); const out = []; const H = [...(P118.forest ? P118.forest.houses : []), ...(P118.quarters ? P118.quarters.houses : [])];
  for (const q of H) { if (!q.blocks || !q.blocks.length) continue; let hash = 2166136261; const cells = [];
    for (const [x, y, z, b] of q.blocks) { const v = get(x, y, z); hash = Math.imul(hash ^ v, 16777619); if (v === b && y > q.y && v !== BID.cpath) cells.push(IDX(x, y, z)); }
    if (q.style === 'round118') { const sig = 'r118:' + q.id + ':' + (hash >>> 0); if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, p118RoundMesh({ x: q.x, z: q.z, y: q.y, granary: q.granary })); } catch (err) { p118Err(err, 'round mesh'); continue; } }
      out.push({ sig, lot: { id: 118000 + q.id, x: q.hx ?? q.x - 7, z: q.hz ?? q.z - 7, W: q.W || 15, D: q.D || 15, rot: 0, y: q.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); }
    else { const h = { x: q.hx, z: q.hz, W: q.W, D: q.D, y: q.y, blocks: q.blocks, style81: 'isl', style82: 'round', broken81: 0, removed: false, name: q.name }; let hc = []; try { hc = islHideCells81(h); } catch (_) { hc = cells; }
      const sig = 'i118:' + q.id + ':' + (hash >>> 0); out.push({ sig, lot: { id: 118500 + q.id, x: h.x, z: h.z, W: h.W, D: h.D, rot: 0, y: h.y, state: 'done', isl81: h, islSig81: sig }, st: null, d: null, cells: hc }); } }
  for (const V of [P118.forest, P118.quarters]) { if (!V || (!V.fire && !V.pit)) continue; const cells = [];
    if (V.fire) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const c = IDX(V.fire.x + a, V.fire.y + 1, V.fire.z + b), v = world[c]; if (v === BID.logx || v === BID.logz) cells.push(c); } /* older saves still have log blocks there */
    const ins = [...new Set((V.people || []).map(id => { const o = villagers().find(q => uid68(q) === id); return o && (p118Of(o) || {}).origin; }).filter(Boolean))].sort().join('.'); const sig = 'y118:' + V.x + ':' + V.z + ':' + (V.pit ? V.pit.x + '.' + V.pit.z : '-') + ':' + (V.fire ? V.fire.seats || 4 : 0) + ':' + ins; if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, p118YardMesh(V)); } catch (err) { p118Err(err, 'yard mesh'); continue; } }
    const xs = [V.fire && V.fire.x, V.pit && V.pit.x, V.pit && V.pit.x + 5].filter(v => v != null), zs = [V.fire && V.fire.z, V.pit && V.pit.z, V.pit && V.pit.z + 4].filter(v => v != null), x0 = Math.min(...xs) - 4, z0 = Math.min(...zs) - 4;
    out.push({ sig, lot: { id: 118900 + (V === P118.forest ? 1 : 2), x: x0, z: z0, W: Math.max(...xs) - x0 + 5, D: Math.max(...zs) - z0 + 5, rot: 0, y: V.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); }
  return out;
}
try { valeSkins63 = HH.host('valeSkins63', valeSkins63, 'valeSkins63#peoples118'); } catch (err) { p118Err(err, 'host valeSkins63'); }
HH.on('valeSkins63:filter', function (r) { try { if (!running) return r; const mine = p118Skins(); if (!mine.length) return r; return mine.concat(r || []); } catch (err) { p118Err(err, 'skins'); return r; } }, { id: 'valeSkins63@peoples118', owner: 'claudeA', stage: 'valeSkins63#peoples118' });
/* where the doorway is, for the night glow: the round house door faces south at the wall; an island house uses its door prop */
function p118DoorOf(h) {
  if (h.door !== undefined) return h.door;
  if (h.style === 'round118') return (h.door = [h.x + .5, h.y + 1, h.z + .5 + 3.68, 0]);
  try { const d = props.find(p => p.tid === 'door' && p.x >= h.hx && p.x < h.hx + h.W && p.z >= h.hz && p.z < h.hz + h.D && Math.abs(p.y - (h.y + 1)) < 2);
    if (d) return (h.door = [d.x + .5, d.y, d.z + .5, (d.rot || 0) * Math.PI / 2]); } catch (_) {}
  return (h.door = null);
}
/* ---------- 8. smoke through the thatch, glow at the door at night (drawn with the town's own smoke cubes) ---------- */
HH.on('drawAmbient:before', function () {
  try { if (!running || bmOn || S.reduce || typeof ibAdd !== 'function') return; const now = performance.now() / 1000, dt = Math.min(.05, now - (P118._st || now)); P118._st = now;
    const H = [...(P118.forest ? P118.forest.houses : []), ...(P118.quarters ? P118.quarters.houses : [])]; const wind = (() => { try { return windNow(); } catch (_) { return .3; } })();
    const night = (() => { try { const h = gameHour(); return h < 6 || h > 19; } catch (_) { return false; } })();
    for (const h of H) { if (!h.apex || Math.hypot(h.apex[0] - camEx, h.apex[2] - camEz) > 70) continue;
      if (Math.random() < dt * 5.5) P118.smoke.push({ x: h.apex[0] + (Math.random() - .5) * .5, y: h.apex[1] - .3, z: h.apex[2] + (Math.random() - .5) * .5, a: 0, s: .32 + Math.random() * .22, r: Math.random() * 6.28 });
      if (h.style === 'round118' && Math.random() < dt * 1.1) { const a = Math.random() * 6.283; P118.smoke.push({ x: h.apex[0] + Math.cos(a) * 1.6, y: h.apex[1] - 2.6, z: h.apex[2] + Math.sin(a) * 1.6, a: .3, s: .22 }); } /* seeping out through the thatch */
      /* near by, the hearth itself shines out of the door (031), and these two would be a burning slab on the yard and a burning frame: they are for the houses too far off to be lit */
      const far = typeof L116 !== 'undefined' && L116.active ? Math.max(0, Math.min(1, (Math.hypot(h.apex[0] - camEx, h.apex[2] - camEz) - 20) / 16)) : 1;
      if (night && far > .01 && p118DoorOf(h)) { const f = far * (.7 + .3 * Math.sin(now * 9 + h.x) * Math.sin(now * 5.3 + h.z)), [dx, dy, dz, dr] = h.door;
        ibAdd('cube', dx, dy + .95, dz, dr, .62, 1.0, .05, 1, .58, .22, .85 * f, 3.2, 1, 0); /* the lit doorway */
        ibAdd('cube', dx + Math.sin(dr) * .9, dy + .03, dz + Math.cos(dr) * .9, dr, .7, .02, 1.0, 1, .62, .3, .35 * f, 2.2, 1, 0); /* light spilling on the swept yard */ } }
    for (let i = P118.smoke.length - 1; i >= 0; i--) { const p = P118.smoke[i]; p.a += dt; p.y += dt * (.7 + .2 * p.a); p.x += dt * (wind * .9 + .12); p.z += dt * wind * .3; p.s += dt * .42; if (p.a > 6) { P118.smoke.splice(i, 1); continue; }
      const al = .5 * (1 - p.a / 6) * Math.min(1, p.a * 2.5), g = .5 + p.a * .045, rr = (p.r || 0) + p.a * .5; /* two crossed puffs read rounder than one cube */
      ibAdd('cube', p.x, p.y, p.z, rr, p.s, p.s * .75, p.s, g, g, g * 1.03, al, 0, 1, 0); ibAdd('cube', p.x, p.y + p.s * .2, p.z, rr + .785, p.s * .8, p.s * .9, p.s * .8, g * 1.04, g * 1.04, g * 1.06, al * .7, 0, 1, 0); }
    if (P118.smoke.length > 320) P118.smoke.splice(0, P118.smoke.length - 320);
  } catch (err) { p118Err(err, 'smoke'); }
}, { id: 'drawAmbient@peoples118', owner: 'claudeA', order: 118 });

/* ---------- 9. daily: pay, self-purchase, blending, Keilan freeing, courtship, the deal, the villages ---------- */
function p118Daily() {
  const S = society72(); if (!S) return; P118.day = dayCount; p118SetupAll();
  const held = villagers().filter(e => !e.dead && p118Held(e) && p118Of(e)), adults = held.filter(e => (e.v.age ?? 30) >= 14);
  /* pay */
  if (P118.law.pay === 'low') for (const e of adults) { const R = p118Of(e); if ((law.purse || 0) >= 1) { law.purse -= 1; R.savings = (R.savings || 0) + 1; } else { R.owed = (R.owed || 0) + 1; e.v.mood = Math.max(0, (e.v.mood ?? 40) - 2); } }
  else for (const e of adults) e.v.mood = Math.max(0, (e.v.mood ?? 40) - 1);
  if (P118.law.tongue === 'banned') for (const e of adults) e.v.mood = Math.max(0, (e.v.mood ?? 40) - 1);
  for (const e of adults) { const R = p118Of(e), r = p118Rec(e), price = Math.max(20, r && r.price || 30); if ((R.savings || 0) >= price && !R.askedFree && !R.refused) { R.askedFree = dayCount; p118Log(p118First(e) + ' has saved ' + R.savings + ' coins, their price, and asks for their paper.'); } }
  /* blending in the quarters: person-days among people of different nations living together */
  const origins = new Set(held.map(e => p118Of(e).origin)); const mixed = origins.size >= 2 && held.length >= 2;
  if (mixed && mix118On()) { P118.blend.pd += held.length; for (const e of held) { const R = p118Of(e); R.together = (R.together || 0) + 1; } }
  const pd = P118.blend.pd, st0 = P118.blend.stage;
  if (st0 < 1 && pd >= 12) { P118.blend.stage = 1; p118Log('In the quarters they have started to talk across their tongues.'); }
  if (st0 < 2 && pd >= 40) { P118.blend.stage = 2; P118.blend.formed = dayCount; p118Log('A people has formed in the quarters: Bigbaka, "ship people", separate from Keilan and settler ways.'); try { crier('The enslaved keep a festival of their own now, with drums on the fourth day.'); } catch (_) {} }
  if (P118.blend.stage >= 2) for (const e of [...held, ...villagers().filter(o => !o.dead && p118Freed(o))]) { const R = p118Of(e); if (!R || (R.together || 0) < 8) continue; R.bigbaka = R.bigbaka || dayCount; if (P118.law.tongue === 'banned') { R.tongue2 = 'abla'; R.abla = R.abla || dayCount; } else R.tongue2 = 'bigbaka'; /* Abla stays known for the street; among themselves, once allowed, Bigbaka */ if (R.faith === 'baptized-forced') R.syncretic = 1; }
  /* Keilan households buy people off the boat to free them, if the law lets them */
  if (p118KeilanLawful() && S.slaver && S.slaver.here === dayCount) p118KeilanBuy(S);
  /* Keilan and mainland people: more likely to court, marry and have children */
  p118Courtship();
  /* the deal: is anyone breaking it? the villages grow */
  if (P118.forest) { p118BuildNext(P118.forest); p118Home(P118.forest); p118DealCheck(); }
  /* what they carried: gardens, healers, customs and the evening's music */
  try { p118Gardens(); p118Healers(); p118Customs(); p118MusicPlan(); } catch (err) { p118Err(err, 'culture'); }
  const freeTown = villagers().filter(o => !o.dead && p118Freed(o) && !(p118Of(o) || {}).forest && !o.v.native63 && !(p118Rec(o) || {}).household);
  if (freeTown.length >= 1) { p118QuartersFound(); const Q = P118.quarters; if (Q) { for (const o of freeTown) { const id = uid68(o); if (!Q.people.includes(id)) Q.people.push(id); } p118BuildNext(Q); p118Home(Q); } }
  p118Crown(); p118HeirTongue();
}
/* buying off the boat: a hearth with food to spare pays in goods, frees the person, and takes them in */
function p118KeilanBuy(S) {
  if (P118.keilanBuy[dayCount]) return; P118.keilanBuy[dayCount] = 1; const offers = S.offers.filter(o => o.status === 'offered'); if (!offers.length) return;
  const homes = new Map(); for (const e of villagers()) { if (!e.v.native63 || e.dead || p118Held(e) || st115HeldSafe(e)) continue; const k = household72(e); if (!k) continue; if (!homes.has(k)) homes.set(k, []); homes.get(k).push(e); }
  let bought = 0; for (const [key, mem] of homes) { if (bought >= 2 || !offers.length) break; const pantry = (S.pantry || {})[key] || 0; if (pantry < 4 && (dayCount + p118H(key)) % 2) continue;
    const o = offers.shift(); S.pantry && (S.pantry[key] = Math.max(0, pantry - 4)); const e = p118Spawn(o, mem[0]); if (!e) continue; bought++;
    const r = S.enslaved[e.v.dna.uid]; r.household = key; r.takenIn = p118First(mem[0]) + '’s hearth';
    try { freeCore72(e, true); } catch (_) { r.status = 'freed'; r.redeemed = true; }
    p118Log(p118First(mem[0]) + '’s hearth paid for ' + o.imposed + ' in dried fish and cloth, and set them free on the shore. They live at that hearth now.');
    try { crier(p118First(mem[0]) + '’s hearth bought ' + o.imposed + ' off the boat and freed them.'); } catch (_) {} }
}
function st115HeldSafe(e) { try { return st115Held(e); } catch (_) { return false; } }
function p118Spawn(o, host) {
  try { const L = landing72(), e = spawnMob('villager', L.x, L.y, L.z); initVillager(e, { name: o.imposed, sex: o.sex, age: o.age, mood: 30 }); e.v.dna = randomDNA(o.sex); e.v.dna.skinRGB = o.skin.slice(); o.status = 'bought'; o.uid = e.v.dna.uid;
    const S = society72(); S.enslaved[o.uid] = { imposed: o.imposed, origin: o.origin, language: o.language, price: o.price, bought: dayCount, owner: 'keilan', status: 'held', ownName: dayCount, intent: 'free', people118: o.people118 || p118PeopleOfLang(o.language) };
    storeTongue72(e, { first: 'other', otherName: o.language, keilan: 10, castilian: 5, shore: 0 }); try { record71(e); } catch (_) {}
    if (host && host.v) { e.v.home = host.v.home; e.x = host.x + 1; e.z = host.z + 1; e.y = host.y; }
    p118Setup(e); try { assignJobs(); } catch (_) {} return e; } catch (err) { p118Err(err, 'spawn'); return null; }
}
/* a Keilan neighbour offers to buy someone the steward holds, to free them */
function p118OfferFor(k) { const O = P118.offers[uid68(k)]; return O && O.day >= dayCount - 2 && !O.done ? O : null; }
function p118MakeOffers() {
  if (!p118KeilanLawful()) return; const held = villagers().filter(e => !e.dead && p118Held(e) && (p118Rec(e) || {}).owner === 'player'); if (!held.length) return;
  for (const t of held) { if (Object.values(P118.offers).some(O => O.target === uid68(t) && !O.done)) continue;
    const k = villagers().find(o => o.v.native63 && !o.dead && !st115HeldSafe(o) && (o.v.court66 === familyId66x(t) || o.v.partner66 === familyId66x(t) || nrel(o, t) >= 10 || household72(o) === household72(t)));
    if (!k) continue; const r = p118Rec(t), price = Math.round(Math.max(20, r.price || 30) * .8);
    P118.offers[uid68(k)] = { day: dayCount, target: uid68(t), price, done: false }; p118Log(p118First(k) + ' wants to buy ' + p118First(t) + ' from you, to free them.'); break; }
}
function p118OfferScene(k, O) {
  const t = villagers().find(o => uid68(o) === O.target); if (!t || !p118Held(t)) { O.done = true; return; } const ft = p118First(t);
  return s118Show(k, 'p118-offer-' + O.target, k.v.name + ' · an offer', s118L(p118First(k) + ' has a cloth bundle under one arm.', 'Sell ' + ft + ' to my hearth. ' + O.price + ' coins\' worth, in amber and cloth. Not to keep. To let go.'), [
    { id: 'yes', text: s118Q('Take the bundle. ' + ft + ' is free.'), fn: () => { O.done = true; law.purse = (law.purse || 0) + O.price; const r = p118Rec(t); r.household = household72(k); r.takenIn = p118First(k) + '’s hearth'; t.v.home = k.v.home;
        try { freeCore72(t, false); } catch (_) {} try { addFriend(k, 6); addFriend(t, 8); } catch (_) {} p118Log(p118First(k) + '’s hearth bought ' + ft + ' from you and freed them.');
        return { line: s118L(ft + ' does not look at you, only at ' + p118First(k) + '.', 'Come. There is a place at the fire.') }; } },
    { id: 'more', again: true, once: true, text: s118Q('Why ' + ft + '?'), fn: () => ({ line: s118L('', t.v.court66 === familyId66x(k) || t.v.partner66 === familyId66x(k) ? 'Because I want to marry a free person, not ask your leave each night.' : 'Because nobody should be sold twice. Once is already too many.'), again: true }) },
    { id: 'no', text: s118Q('No. ' + ft + ' stays.'), fn: () => { O.done = true; try { addFriend(k, -5); const c = s118Cid(k); if (c) st114Grieve(c, 'p118-offer-' + O.target, 3); } catch (_) {} return { line: s118L('', 'Then I will ask again, and again. You will get tired before I do.') }; } }]);
}
/* self-purchase: the carta de alhorría */
function p118FreedomScene(e) {
  const R = p118Of(e), first = p118First(e), r = p118Rec(e), price = Math.max(20, r && r.price || 30);
  return s118Show(e, 'p118-carta-' + uid68(e), e.v.name + ' · the price', s118L(first + (props.some(p => (p.tid === 'table' || p.tid === 'supper70') && Math.hypot(p.cx - e.x, p.cz - e.z) < 4) ? ' counts the coins out onto the table, one by one.' : ' counts the coins into your hand, one by one.'), price + '. What you paid for me. I want my paper.'), [
    { id: 'yes', text: s118Q('Take the coins. Write the paper.'), fn: () => { R.savings = Math.max(0, (R.savings || 0) - price); law.purse = (law.purse || 0) + price; try { freeCore72(e, false); } catch (_) {} R.carta = dayCount;
        try { piece01JournalAdd('p118-carta-' + uid68(e), 'A paper of freedom', 'Carta de alhorría for ' + (R.own || e.v.name) + ', who paid ' + price + ' coins for themselves on day ' + dayCount + '.'); } catch (_) {}
        p118Log(first + ' bought their own freedom for ' + price + ' coins.'); return { line: s118L(first + ' folds the paper small and puts it inside their shirt.', 'I will keep this closer than anything you ever gave me.') }; } },
    { id: 'why', again: true, once: true, text: s118Q('Where will you go?'), fn: () => ({ line: s118L('', P118.quarters ? 'To the free quarters. They have a fire there. I can hear the drums from your field.' : 'Somewhere I can hear my own name said out loud.'), again: true }) },
    { id: 'no', text: s118Q('No. Keep saving.'), fn: () => { R.refused = dayCount; try { addFriend(e, -8); e.v.mood = Math.max(0, (e.v.mood ?? 40) - 12); } catch (_) {} return { line: s118L(first + ' sweeps the coins back into one hand.', 'Then I am done saving.') }; } }]);
}
/* courtship: Keilan and mainland people meet at the same fires, so more of them court and marry, and their hearths have children */
function p118Courtship() {
  const V = villagers().filter(e => !e.dead && e.v && (e.v.age ?? 30) >= 18 && !e.v.partner66 && !e.v.court66 && !e.v.spouse && e.v.name !== FAM.partner && e.v.name !== FAM.court);
  const keilan = V.filter(e => e.v.native63 && !st115HeldSafe(e)), main = V.filter(e => p118Mainland(e));
  for (const a of keilan) for (const b of main) { if (familyRelatedSafe(a, b)) continue; const near = household72(a) === household72(b) || Math.hypot(a.x - b.x, a.z - b.z) < 30 || (P118.forest && P118.forest.people.includes(uid68(a)) && P118.forest.people.includes(uid68(b)));
    if (!near) continue; addNrel(a, b, household72(a) === household72(b) ? 3 : 2);
    if (nrel(a, b) >= 14 && !a.v.court66 && !b.v.court66 && (p118H(a.v.name + b.v.name + dayCount) % 100) < 32) { a.v.court66 = familyId66x(b); b.v.court66 = familyId66x(a); a.v.courtDay66 = b.v.courtDay66 = dayCount;
      try { familyEvent66('family', a.v.name + ' and ' + b.v.name + ' have begun courting.'); } catch (_) {} if (p118Held(b)) p118MakeOffers(); } }
  /* their hearths: one more chance a day at a child */
  for (const f of villagers()) { if (f.dead || sexOf(f) !== 'f' || !f.v.partner66) continue; const m = villagers().find(o => familyId66x(o) === f.v.partner66); if (!m) continue;
    const mix = (f.v.native63 && p118Mainland(m)) || (m.v.native63 && p118Mainland(f)); if (!mix || f.v.home !== m.v.home) continue; const h = propById(f.v.home); if (!h) continue;
    try { npcPregnancy66(f, familyParent66(m), 'family', Math.min(.12, (typeof birthChance === 'function' ? birthChance(h) : .05) * 1.2)); } catch (_) {} }
}
function familyRelatedSafe(a, b) { try { return familyRelated66(a, b); } catch (_) { return false; } }
/* the deal holds until the steward follows them: hurts or kills a villager, takes one hostage, or builds near the village */
function p118DealCheck() {
  const D = P118.deal, F = P118.forest; if (!D || D.broken || !F) return;
  let why = null; for (const id of F.people) { const e = villagers().find(o => uid68(o) === id); if (e && st115HeldSafe(e)) why = 'took one of them hostage again'; }
  try { for (const l of lots) if (Math.hypot(l.x + l.W / 2 - F.x, l.z + l.D / 2 - F.z) < 40 && (l.made118 || 0) < D.day) { if (l.state !== 'done' || (l.made || dayCount) >= D.day) why = why || 'built on their clearing'; } } catch (_) {}
  if (why) p118BreakDeal(why);
}
function p118BreakDeal(why) {
  const D = P118.deal; if (!D || D.broken) return; D.broken = dayCount; D.why = why;
  try { s118Break('p118-deal'); } catch (_) {}
  for (const o of villagers()) if (o.v.native63 && !o.dead) { try { /* regard and grievance come from the promise (s118Break, weight 15, grieve 10); here only the memory */ remember68(o, 'p118-deal-broken', 'The steward ' + why + ' after giving their word.', playerDNA().uid); } catch (_) {} }
  p118Log('The bargain is broken: the steward ' + why + '. The forest village stops trading and hides anyone who runs.'); try { crier('The woods are closed to the town now.'); } catch (_) {}
  try { HH.run('peoples:dealBroken', { why, day: dayCount }); } catch (_) {}
}
HH.on('deathAftermath:after', function (e, o) { try { if (!P118.deal || P118.deal.broken || !P118.forest || !e || !e.v) return; if (P118.forest.people.includes(uid68(e)) && o && (o.killer === P || o.by === 'player' || o.cause === 'player')) p118BreakDeal('killed one of them'); } catch (_) {} }, { id: 'claudeA-p118-death', owner: 'claudeA', order: 118 });
/* runaways go to the woods once the bargain is broken (Claude B's flight removes them from the town; they turn up at the village) */
const P118_SEEN = new Map();
function p118Runaways() {
  if (!P118.forest || !P118.deal || !P118.deal.broken) return; const S = society72(); if (!S) return;
  for (const [uid, r] of Object.entries(S.enslaved)) { if (r.status !== 'fled' || r.forest118) continue; const e = P118_SEEN.get(Number(uid)) || P118_SEEN.get(uid); if (!e || ents.includes(e)) continue;
    r.forest118 = dayCount; const F = P118.forest; e.x = F.x + 2; e.z = F.z + 2; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1.02; e.dead = false; e.hold63 = null; ents.push(e); F.people.push(uid68(e)); p118Set(e, { forest: dayCount }); e.v.forest118 = dayCount;
    p118Log(r.imposed + ' ran to the forest village. They hide them there.'); }
}

/* ---------- 10. children: who they are and what they speak ---------- */
function p118Babies() {
  for (const e of villagers()) { if (e.dead || !e.v || (e.v.age ?? 30) >= 1.2 || p118Of(e) || !(e.v.parents66 && e.v.parents66.length)) continue;
    const ps = e.v.parents66.map(p => villagers().find(o => familyId66x(o) === p.id) || (p.id === playerDNA().uid ? 'player' : null)).filter(Boolean);
    const main = ps.filter(p => p !== 'player' && p118Mainland(p)), kei = ps.filter(p => p !== 'player' && p.v.native63), cast = ps.filter(p => p === 'player' || (!p.v.native63 && !p118Mainland(p))), keistila = ps.filter(p => p !== 'player' && p.v.idn118 && p.v.idn118.born === 'keistila');
    if (!main.length) continue; const k = (p118Of(main[0]) || {}).origin || (p118Of(main[0]) || {}).people;
    let people, tongue2, lean;
    const mx = mix118On(); let later = null;
    if (kei.length && !cast.length && !keistila.length) { people = 'nasi'; tongue2 = mx ? 'nasi' : k; lean = -80; if (!mx) later = 'nasi'; }
    else if ((kei.length || keistila.length) && (cast.length || keistila.length)) { people = 'keistila-main'; tongue2 = null; lean = -25; }
    else if (cast.length) { people = 'ladino'; tongue2 = mx ? 'abla' : null; lean = 30; if (!mx) later = 'abla'; }
    else { people = mx ? 'bigbaka' : k; tongue2 = mx ? (P118.law.tongue === 'banned' ? 'abla' : 'bigbaka') : k; lean = 10; if (!mx) later = 'bigbaka'; }
    const hair = p118Wpick((PEOPLES118[k] || PEOPLES118.ndasaro).hair, e.v.dna.uid + 'kid'); if (p118H(e.v.dna.uid + 'hk') % 10 < 7) { e.v.dna.hair = Object.assign(e.v.dna.hair || {}, { style: hair, col: 0 }); e.v.dna._v = (e.v.dna._v || 0) + 1; }
    /* skin from both parents (the DNA mixer reads the old skin scale, not the colour a mainland parent was given), and a Keilan-line child is island-born for dress */
    try { const cols = ps.map(p => { const d = p === 'player' ? playerDNA() : p.v.dna; return d && (d.skinRGB || (typeof skinCol === 'function' ? skinCol(d) : null)); }).filter(Boolean);
      if (cols.length) { const j = (p118H(e.v.dna.uid + 'sk') % 100) / 100 * .08 - .04; e.v.dna.skinRGB = [0, 1, 2].map(i => +Math.min(1, cols.reduce((a, c) => a + c[i], 0) / cols.length * (1 + j)).toFixed(3)); e.v.dna._v = (e.v.dna._v || 0) + 1; }
      if (people === 'nasi') e.v.dna.islandBorn115 = true; } catch (_) {}
    const playerKid = ps.includes('player') || (typeof FAM !== 'undefined' && FAM.kids && FAM.kids.includes(e.v.name)); let named = null;
    if (!playerKid && people !== 'ladino' && people !== 'keistila-main') { const mom = ps.find(p => p !== 'player' && sexOf(p) === 'f'), dad = ps.find(p => p !== 'player' && sexOf(p) !== 'f'); const nk = people === 'bigbaka' ? 'bigbaka' : k;
      const par = nk === 'hirombe' ? (mom && (p118Of(mom) || {}).own || mom && p118First(mom)) : (dad && (p118Of(dad) || {}).own || dad && p118First(dad));
      named = p118NameFor(nk, sexOf(e) === 'f' ? 'f' : 'm', e.v.dna.uid + 'kidname', par); if (named) { const old = e.v.name; e.v.name = named.full; try { familyEvent66('family', old + ' is called ' + named.full + (named.meaning ? ', “' + named.meaning + '”' : '') + ' in ' + (nk === 'bigbaka' ? 'Bigbaka' : PEOPLES118[nk].lang) + '.'); } catch (_) {} } }
    p118Set(e, { people, origin: k, born: dayCount, tongue2, later, faith: 'own', parents: ps.map(p => p === 'player' ? 'you' : p.v.name), own: named ? named.given : null, ownFull: named ? named.full : null });
    try { if (people === 'keistila-main') { const t = tongueOf72(e) || {}; t.main118 = k; storeTongue72(e, t); } else { e.v.idn118 = Object.assign(e.v.idn118 || {}, { lean, born: people === 'nasi' ? 'keilan' : 'mainland118', tongue: tongue2 }); const dn = dnaOf(e); if (dn) dn.idn118 = e.v.idn118; storeTongue72(e, Object.assign(tongueOf72(e) || {}, { first: 'other', otherName: TONGUES118[tongue2] ? TONGUES118[tongue2].name : 'Abla', keilan: people === 'nasi' ? 60 : 0, castilian: people === 'ladino' ? 80 : 20, shore: 0 })); } } catch (_) {}
    p118Log(e.v.name + ' was born to ' + ps.map(p => p === 'player' ? 'you' : p.v.name).join(' and ') + (people === 'nasi' ? ': a child of a Keilan hearth and the mainland, who will grow up speaking Vaana Nasi.' : people === 'ladino' ? ': the friar\'s book writes ladino.' : people === 'bigbaka' ? ': born Bigbaka.' : '.')); }
}
/* the heir's time: Vaana Nasi is everywhere the forest, the mixed hearths and the young Keilan are */
function p118HeirTongue() {
  let gen = 1; try { gen = CITY112.eng ? (CITY112.eng.succession().generation || 1) : 1; } catch (_) {} if (gen < 2) return;
  for (const e of villagers()) { if (e.dead || !e.v) continue; const R = p118Of(e); const young = (e.v.age ?? 30) < 30;
    if ((R && (R.forest || R.people === 'nasi')) || (e.v.native63 && young && (P118.forest || villagers().some(o => p118Mainland(o) && household72(o) === household72(e))))) { const R2 = p118Set(e, { tongue2: 'nasi', heirTongue: R && R.heirTongue || dayCount, people: R ? R.people : 'keilan' }); if (!R2.heirSaid) { R2.heirSaid = 1; } } }
}
/* the Crown's book: free mainland people and their Castilian-side children are ladino (one rank below Keistila) */
function p118Crown() {
  const C = city112(); if (!C || typeof C.setGroup !== 'function') return;
  for (const e of villagers()) { if (e.dead) continue; const R = p118Of(e); if (!R) continue; const id = pid112(e); if (!id) continue; const rec = C.person(id); if (!rec) continue;
    const want = p118Held(e) ? null : R.people === 'nasi' ? 'originals' : (PEOPLES118[R.people] || R.people === 'bigbaka' || R.people === 'ladino') ? 'ladino' : null;
    if (want && rec.group !== want) try { C.setGroup(id, want, 'p118:' + id + ':' + want, dayCount, want === 'ladino' ? 'written ladino: a free person of the boats' : 'raised in a Keilan hearth'); } catch (_) {} }
}
HH.on('groupOf112:filter', function (g, e) { try { if (!e || e === P || !e.v) return g; const R = p118Of(e); if (!R) return g; if (p118Held(e)) return g; if (R.people === 'nasi') return 'originals'; if (PEOPLES118[R.people] || R.people === 'bigbaka' || R.people === 'ladino') return 'ladino'; } catch (_) {} return g; }, { id: 'groupOf112@peoples118', owner: 'claudeA', order: 130, stage: 'groupOf112#identity118' });

/* ---------- 11. what they say aloud: barks in Bigbaka, Abla or Vaana Nasi ---------- */
HH.on('npcSay:gate', function (e, text, ms) {
  try { if (P118.inSay || typeof text !== 'string' || text[0] === '\u0001' || !e || !e.v) return true; const R = p118Of(e); if (!R) return true; const t2 = R.tongue2; const T = t2 && TONGUES118[t2];
    if (!T && !(PEOPLES118[R.people] && p118Held(e))) return true; if ((p118H(text + dayCount) % 3) !== 0) return true;
    const L = T ? T.lines[p118H(text) % T.lines.length] : null, Pp = PEOPLES118[R.people];
    const out = L ? L[0] + ' (' + L[1] + ')' : (P118.law.tongue === 'banned' && !p118Private(e) ? text : Pp.greet[0] + ' (' + Pp.greet[1] + ')');
    P118.inSay = 1; try { npcSay(e, '\u0001' + out, ms); } finally { P118.inSay = 0; } return false; } catch (_) { P118.inSay = 0; return true; }
}, { id: 'npcSay@peoples118', owner: 'claudeA', order: 130, stage: 'npcSay#identity118' });

/* ---------- 12. talk entries and openers ---------- */
HH.on('actionsFor:filter', function (a) {
  try { const e = tgtEnt; if (!Array.isArray(a) || !e || !e.v || e.dead || !p118On()) return a; const R = p118Of(e);
    if (R && (PEOPLES118[R.people] || PEOPLES118[R.origin])) a.push({ n: 'Ask ' + p118First(e) + ' where they are from', ic: '', fn: () => { try { if (CINE69.scene) endStoryScene69(false); } catch (_) {} setTimeout(() => p118Card(e), 60); } });
    if (R && R.askedFree && !R.refused && p118Held(e)) a.unshift({ n: 'Hear ' + p118First(e) + '’s request', ic: '', story105: 1, fn: () => p118FreedomScene(e) });
    const O = p118OfferFor(e); if (O) a.unshift({ n: 'Hear ' + p118First(e) + '’s offer', ic: '', story105: 1, fn: () => p118OfferScene(e, O) });
    if (p118Hostage(e)) { a.push({ n: 'Have Fray Tomás baptize ' + p118First(e), ic: '', fn: () => p118Convert(e) }); if (st115DarkSafe() && !P118.deal) a.push({ n: 'Offer ' + p118First(e) + ' a bargain: your house for your lives', ic: '', fn: () => p118DealScene(e) }); }
    if (P118.forest && P118.forest.people.includes(uid68(e)) && P118.deal && !P118.deal.broken && Math.hypot(e.x - P118.forest.x, e.z - P118.forest.z) < 40) a.push({ n: 'Trade with ' + p118First(e) + ' for the forest', ic: '', fn: () => p118Trade(e) });
  } catch (err) { p118Err(err, 'acts'); } return a;
}, { id: 'actionsFor@peoples118', owner: 'claudeA', order: 120 });
function st115DarkSafe() { try { return st115Dark(); } catch (_) { return false; } }
function p118Trade(e) {
  const grown = Object.entries(P118.stores || {}).filter(([id, n]) => ITEMS[id] && n >= 2).map(([id]) => [id, 2, p118Market() ? 2 : 3]);
  const offers = [...grown, ['fish', 3, 4], ['bread', 4, 3], ['wool', 2, 5]].filter(([id]) => ITEMS[id]).slice(0, 7); const first = p118First(e);
  panel70('Trade with the forest', '<p>' + htmlText67(first + ' has brought what the woods give, and wants coin, iron and salt in return. While the bargain holds, the forest trades.') + '</p>', [...offers.map(([id, n, c]) => ['p118tr-' + id, n + ' ' + ITEMS[id].label + ' for ' + c + ' coins', () => { if ((law.purse || 0) < c) { p118Toast('You cannot pay that.'); return; } law.purse -= c; giveItem(id, n, true); if (P118.stores && P118.stores[id]) P118.stores[id] = Math.max(0, P118.stores[id] - n); try { addFriend(e, 1); } catch (_) {} p118Trade(e); }]), ['p118trBack', 'Back', closePanel]]);
}
HH.on('tick:after', function () {
  try { if (!p118On()) return; const now = performance.now(); if (now - (P118._ot || 0) < 300) return; P118._ot = now;
    for (const e of villagers()) { if (p118Held(e) || p118Of(e)) P118_SEEN.set(e.v.dna.uid, e); }
    const e = tgtEnt; if (e && e.v && !e.dead && p118Of(e) && e.v._say == null && Math.hypot(e.x - P.x, e.z - P.z) < 4.5 && !(e.v._p118 && e.v._p118 === dayCount + ':' + Math.floor(gameHour()))) {
      const R = p118Of(e); if (R.askedFree && !R.refused && p118Held(e)) e.v._say = '(Has a small bag of coins in one fist.) “I have saved my price.”'; else { const l = p118Line(e); if (l) e.v._say = l; } e.v._p118 = dayCount + ':' + Math.floor(gameHour()); }
    if (P118.day !== dayCount && gameHour() >= 5) { P118.day = dayCount; p118Daily(); p118MakeOffers(); }
    if (now - (P118._bt || 0) > 2000) { P118._bt = now; p118SetupAll(); p118Babies(); p118Runaways(); p118Sweep(); }
  } catch (err) { p118Err(err, 'tick'); }
}, { id: 'claudeA-p118-tick', owner: 'claudeA', order: 120 });
HH.on('extSave:filter', function (d) { try { d.peoples118 = JSON.parse(JSON.stringify(P118, (k, v) => k === 'smoke' || k[0] === '_' ? undefined : v)); } catch (_) {} return d; }, { id: 'claudeA-p118-save', owner: 'claudeA', order: 118 });
HH.on('extLoad:after', function (d) { try { const s = d && d.peoples118; const f = p118Fresh(); for (const k of Object.keys(f)) P118[k] = s && s[k] != null ? s[k] : f[k]; P118.smoke = []; p118Origins(); } catch (_) {} }, { id: 'claudeA-p118-load', owner: 'claudeA', order: 118 });
HH.on('startGame:before', function () { try { const f = p118Fresh(); for (const k of Object.keys(f)) P118[k] = f[k]; } catch (_) {} }, { id: 'claudeA-p118-reset', owner: 'claudeA', order: 118 });
/* ---------- 13. what they carried (v118.2): seeds, healing knowledge, customs and music ----------
   Grounded in the history (sources in the v118.2 brief): captives' unmilled grain was seed, and African crops crossed on the
   ships as provisions and planting stock (Carney and Rosomoff, In the Shadow of Slavery); maroon oral history tells of women
   hiding rice in their braids (a legend, told as one); kola sweetened bad water on the ships; melegueta was the pepper the
   Portuguese came for (the Malagueta coast, 1460s). Healers carried their plant knowledge (curandeiros, later hunted by the
   Inquisition). Naming on the seventh or eighth day, the kola welcome, the four-day market week, masked dancers for the dead,
   Rosary brotherhoods (Lisbon 1460) with their crowned kings and queens, talking drums that speak tonal languages, slit-log
   drums at the wrestling, gourd lutes after rice work, and drum bans by masters afraid of what drums could say.
   The peoples are invented; the plants are real, and each people names them in its own tongue. */
const CROPS118 = {
  millet: { label: 'pearl millet', sp: 'Pennisetum glaucum', food: 'millet118', days: 14, mesh: 'stalk', col: [.62, .52, .3], h: 2.0 },
  sorghum: { label: 'sorghum', sp: 'Sorghum bicolor', food: 'millet118', days: 15, mesh: 'stalk', col: [.55, .24, .14], h: 2.3 },
  cowpea: { label: 'cowpeas', sp: 'Vigna unguiculata', food: 'cowpea118', days: 10, mesh: 'vine', col: [.84, .8, .66], h: .5 },
  okra: { label: 'okra', sp: 'Abelmoschus esculentus', food: 'okra118', days: 11, mesh: 'okra', col: [.44, .62, .26], h: 1.3 },
  roselle: { label: 'roselle', sp: 'Hibiscus sabdariffa', food: 'roselle118', days: 13, mesh: 'roselle', col: [.66, .1, .14], h: 1.4 },
  yam: { label: 'yams', sp: 'Dioscorea rotundata', food: 'yam118', days: 16, mesh: 'yam', col: [.36, .5, .22], h: 1.8 },
  melon: { label: 'seed melons', sp: 'Citrullus lanatus (seed melon)', food: 'cowpea118', days: 12, mesh: 'gourd', col: [.66, .74, .42], h: .4 },
  melegueta: { label: 'grains of paradise', sp: 'Aframomum melegueta', food: 'atase118', days: 16, mesh: 'ginger', col: [.58, .14, .2], h: 1.1 },
  rice: { label: 'red rice', sp: 'Oryza glaberrima', food: 'rice118', days: 15, mesh: 'rice', col: [.56, .3, .18], h: 1.0 },
  sesame: { label: 'sesame', sp: 'Sesamum indicum', food: 'kasem118', days: 12, mesh: 'sesame', col: [.86, .84, .74], h: 1.3 },
  gourd: { label: 'calabash gourds', sp: 'Lagenaria siceraria', food: null, days: 14, mesh: 'gourd', col: [.78, .74, .46], h: .4 }
};
const CULTURE118 = {
  ndasaro: {
    seeds: ['millet', 'sorghum', 'cowpea', 'okra', 'roselle', 'gourd'], own: { millet: 'nyooro', sorghum: 'kaambu', cowpea: 'ndebbe', okra: 'mbelu', roselle: 'fooya', gourd: 'ndaari' },
    healer: 'mbirodaa', healerGloss: 'the one the spirits taught leaves',
    remedies: [['nguuli118', 'nguuli', 'kinkeliba leaves (Combretum micranthum), boiled for fever and the tiredness after it'], ['mbuuru118', 'mbuuru', 'dried baobab leaf, pounded into the porridge of the weak and the newly delivered'], ['roselle118', 'fooya', 'roselle calyces steeped cold: a red drink for heat and thirst']],
    tree: ['baobab', 'a baobab seed pressed into the ground by the door: a tree for great-grandchildren'],
    naming: 7, namingText: n => 'On the seventh day the praise-singer said ' + n + '’s name aloud for the first time, and the mother’s people shaved the baby’s head.',
    customs: ['Millet-water for the ancestors at the door before anyone eats.', 'Praise-singers are born to it: they keep every family’s line and sing it at namings, weddings and funerals.', 'After the harvest the young men wrestle, and the drums and the praise-singers pick the champion.'],
    music: { name: 'praise-singing', instruments: 'a five-string lute (daalo), a gourd xylophone (tokolo) and the hourglass drum (gunda)', when: 'namings, harvests and when someone great is remembered' },
    calls: [['Woyi ka Jandor!', 'The song of Jandor!'], ['Ndoli! Ndoli dé!', 'Peace! Peace indeed!'], ['Daamo ka mi, Ndaa teeli!', 'My father, the sky sees him!']]
  },
  talowe: {
    seeds: ['yam', 'melon', 'melegueta', 'cowpea', 'okra'], own: { yam: 'lùsa', melon: 'òkpéle', melegueta: 'àtàsé', cowpea: 'bùle', okra: 'kòsi' },
    healer: 'kpàsèle', healerGloss: 'leaf-and-word keeper',
    remedies: [['kpayi118', 'kpàyi', 'bitter leaf (Vernonia amygdalina), squeezed and drunk for fever and a sick belly'], ['atase118', 'àtàsé', 'grains of paradise (melegueta), chewed for a cold stomach, and spat on the drum before a prayer'], ['isolo118', 'ìsòlo', 'kola nut: against hunger and tiredness, it sweetened the foul water on the ship; broken for every guest']],
    tree: ['kola', 'a kola seedling from a nut carried across: it will fruit when today’s children are old'],
    naming: 8, namingText: n => 'On the eighth day the drums spoke ' + n + '’s name before any mouth did, and the grandmother tasted kola, salt and honey for the baby.',
    customs: ['A guest is given kola. The first piece goes to Fàyi at the crossroads.', 'The week has four days and the fourth is market day.', 'When someone dies, the Returned come out in cloth from head to foot and dance for the dead.', 'Oaths are sworn on Lùnde the thunder.'],
    music: { name: 'drumming: talking drums and drum circles', instruments: 'the mother drum (máyo-kùlo), two talking drums squeezed under the arm (kùlo), an iron bell (kéle) and beaded gourd rattles (pàsi)', when: 'every market day after dark, at namings, at funerals when the Returned dance, at the new yam' },
    calls: [['Kùlo, tèle ń!', 'Drum, say my name!'], ['Àlóbe! Àlóbe gbà!', 'You came through the day! We came through!'], ['Osàme, kpéyo!', 'Sea mother, thank you!'], ['Fúla ń lúwa!', 'The fire is singing!']]
  },
  hirombe: {
    seeds: ['rice', 'sesame', 'okra', 'gourd'], own: { rice: 'ëlum', sesame: 'kasëm', okra: 'bëlak', gourd: 'kumbu' },
    healer: 'akandes', healerGloss: 'the one who walks with the grove spirit',
    remedies: [['atamba118', 'atamba', 'tamarind pulp in water, for fever and a slow belly'], ['kasem118', 'kasëm', 'sesame oil worked into cuts, cracked feet and rope burns']],
    tree: ['tamarind', 'a tamarind seed set in the shade: the grove spirit needs a tree'],
    naming: 7, namingText: n => 'On the seventh day the grandmother carried ' + n + ' down to the water and told the tide the baby’s name.',
    customs: ['Women own the rice seed. Some carried it across in their braids, they say.', 'They work the fields in a line, singing: one calls, all answer.', 'Elders, age-sets and masked spirits keep the law; there are no kings.', 'After the harvest there is wrestling round the slit-log drum, and gourd lutes and palm wine at dusk.'],
    music: { name: 'work songs, the slit-log drum and the gourd lute', instruments: 'the slit-log drum (kabum), a three-string gourd lute (butam), iron hoe-blades struck in time and seed rattles', when: 'in the fields every morning, at the wrestling after harvest, at dusk after work' },
    calls: [['Ëlum! Ëlum!', 'Rice! Rice!'], ['Hilu, malon do?', 'Rice mother, is the water calm?'], ['Ëh! Malon!', 'Yes! Calm!']]
  },
  bigbaka: {
    calls: [['Bu gbaka! Bu gbaka!', 'We are shipmates!'], ['Ma Osaro teeli bu!', 'The sea mother sees us!'], ['Ta kanta, ta kanta!', 'We sing, we sing!']],
    music: { name: 'the ring of shipmates', instruments: 'whatever the quarters has: a drum if allowed, otherwise hands, feet, a hoe-blade and an upturned basket', when: 'the seventh day, and the brotherhood’s feast' }
  }
};
const CULTURE118_ITEMS = {
  millet118: ['Millet porridge', { food: { hunger: 16, thirst: 2 } }, '#cdb27a'], okra118: ['Okra soup', { food: { hunger: 18, thirst: 4 } }, '#6f8f3a'], yam118: ['Pounded yam', { food: { hunger: 24 } }, '#efe6cf'],
  rice118: ['Red rice', { food: { hunger: 20 } }, '#9a4a30'], cowpea118: ['Cowpea cakes', { food: { hunger: 18 } }, '#c48a44'], roselle118: ['Roselle drink', { food: { thirst: 12, hp: 4 } }, '#a8152a'],
  kasem118: ['Sesame oil', { food: { hp: 14 } }, '#d9c27a'], nguuli118: ['Kinkeliba tea', { food: { thirst: 8, hp: 12 } }, '#7a6a3a'], mbuuru118: ['Baobab leaf meal', { food: { hunger: 8, hp: 6 } }, '#6a7a44'],
  kpayi118: ['Bitter-leaf draught', { food: { thirst: 4, hp: 16 } }, '#3f6a2e'], atase118: ['Grains of paradise', { food: { hunger: 1, hp: 5 } }, '#8a2a24'], isolo118: ['Kola nut', { food: { hunger: 2, hp: 4 } }, '#b0573a'],
  atamba118: ['Tamarind water', { food: { thirst: 10, hp: 8 } }, '#7a4a28']
};
const CULTURE118_CURES = new Set(['nguuli118', 'kpayi118', 'atamba118']);
try { for (const [id, [label, o]] of Object.entries(CULTURE118_ITEMS)) if (!ITEMS[id]) defI(id, label, 'food', Object.assign({ p118: 1 }, o)); } catch (err) { p118Err(err, 'items'); }
HH.on('iconURL:filter', function (r, id) {
  try { const it = CULTURE118_ITEMS[id]; if (!it) return r; if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    const leafy = /tea|leaf|draught|meal/i.test(it[0]), drink = /drink|water|oil|tea|draught/i.test(it[0]);
    if (drink) { x.fillStyle = '#6b4a2a'; x.fillRect(4, 5, 8, 9); x.fillStyle = it[2]; x.fillRect(5, 6, 6, 3); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(4, 13, 8, 1); }
    else { x.fillStyle = '#7a5a34'; x.fillRect(2, 10, 12, 4); x.fillStyle = it[2]; x.fillRect(3, 7, 10, 4); x.fillRect(5, 5, 6, 2); }
    if (leafy) { x.fillStyle = '#4f7a34'; x.fillRect(10, 2, 3, 2); x.fillRect(9, 3, 2, 2); }
    return iconCache[id] = c.toDataURL(); } catch (_) { return r; }
}, { id: 'iconURL@peoples118', owner: 'claudeA', stage: 'iconURL#rope118' });

/* who carried what: each mainland person brings a seed or two; Hirombe women carry rice (in their braids, they say) */
function p118Seeds(e) {
  const R = p118Of(e); if (R && R.born != null) return null; /* born on the island: nothing carried */ if (!R || R.seeds) return R && R.seeds; const C = CULTURE118[R.origin || R.people]; if (!C || !C.seeds) return null; const u = e.v.dna.uid;
  const s = [C.seeds[p118H(u + 'sd1') % C.seeds.length]]; if (p118H(u + 'sd2') % 3) { const b = C.seeds[p118H(u + 'sd3') % C.seeds.length]; if (!s.includes(b)) s.push(b); }
  if ((R.origin || R.people) === 'hirombe' && sexOf(e) === 'f') { if (!s.includes('rice')) s.unshift('rice'); R.braids = 1; }
  R.seeds = s; return s;
}
function p118SeedLine(e) {
  const R = p118Of(e); if (!R) return ''; const s = p118Seeds(e); const C = CULTURE118[R.origin || R.people]; if (!s || !C) return '';
  return 'Carried across: ' + s.map(k => (C.own[k] ? C.own[k] + ' (' + CROPS118[k].label + ')' : CROPS118[k].label)).join(', ') + (R.braids ? ', the rice hidden in her braids' : '') + '.';
}
/* the communities that keep gardens: the forest village, the free quarters, and the provision ground of those still held */
function p118Communities() {
  const out = []; const F = P118.forest, Q = P118.quarters; const all = villagers().filter(e => !e.dead && p118Of(e));
  const of = V => all.filter(e => V.people && V.people.includes(uid68(e)));
  if (F) out.push({ key: 'forest', V: F, people: of(F), fire: F.fire, x: F.x, z: F.z, y: F.y });
  if (Q) out.push({ key: 'quarters', V: Q, people: of(Q).concat(all.filter(e => p118Freed(e) && !(p118Of(e) || {}).forest && !Q.people.includes(uid68(e)))), fire: Q.fire, x: Q.x, z: Q.z, y: Q.y });
  const held = all.filter(e => p118Held(e)); if (held.length) { const G = p118ProvGround(); if (G) out.push({ key: 'ground', V: G, people: held, fire: Q ? Q.fire : null, x: G.x, z: G.z, y: G.y }); }
  return out;
}
function p118ProvGround() {
  if (P118.ground) return P118.ground; const Q = P118.quarters; let s = Q ? { x: Q.x + 14, z: Q.z - 10, g: Q.y } : p118Site('quarters'); if (!s) return null;
  P118.ground = { x: s.x, z: s.z, y: s.g ?? groundY(s.x, s.z), founded: dayCount }; p118Log('The steward let those held dig a provision ground at the edge of town, to feed themselves.'); return P118.ground;
}
/* gardens: one bed per crop the community carried, up to six; they grow over days and are harvested and planted again */
function p118GardenAnchor(C) {
  const V = C.V; if (V.garden) return V.garden; let best = null;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = C.key === 'forest' ? 27 : C.key === 'quarters' ? 13 : 0, x = Math.round(C.x + Math.cos(a) * r), z = Math.round(C.z + Math.sin(a) * r);
    const near = [...(V.houses || []).map(h => [h.x, h.z, 9]), V.pit ? [V.pit.x + 1, V.pit.z + 1, 6] : null, C.fire ? [C.fire.x, C.fire.z, 6] : null].filter(Boolean);
    if (near.some(([hx, hz, rr]) => Math.hypot(hx - x, hz - z) < rr + 5)) continue; const g = groundY(x, z); if (g <= SEA + 1) continue;
    let fl = 0; for (const [dx, dz] of [[-5, -3], [5, -3], [-5, 3], [5, 3]]) fl += Math.abs(groundY(x + dx, z + dz) - g); let tr = 0; for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - x, t.z - z) < 7) tr++;
    const sc = fl * 3 + tr * 2; if (!best || sc < best.sc) best = { x, z, a, sc }; if (r === 0) break; }
  if (!best) best = { x: C.x + 8, z: C.z, a: 0 }; V.garden = { x: best.x, z: best.z, a: best.a }; for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - best.x, t.z - best.z) < 7) p118Fell(t); return V.garden;
}
function p118Gardens() {
  P118.gardens = P118.gardens || []; P118.stores = P118.stores || {};
  for (const C of p118Communities()) { if (!C.people.length) continue; const crops = []; for (const e of C.people) for (const k of (p118Seeds(e) || [])) if (!crops.includes(k)) crops.push(k);
    if (!crops.length) continue; const A = p118GardenAnchor(C), ca = Math.cos(A.a + Math.PI / 2), sa = Math.sin(A.a + Math.PI / 2);
    const have = () => P118.gardens.filter(g => g.where === C.key && !g.crop.startsWith('tree:')).length;
    crops.forEach((k) => { if (P118.gardens.some(g => g.where === C.key && g.crop === k) || have() >= 6) return; const i = have(); const col = i % 3 - 1, row = Math.floor(i / 3);
      const bx = A.x + ca * col * 4.2 + Math.cos(A.a) * row * 3.4, bz = A.z + sa * col * 4.2 + Math.sin(A.a) * row * 3.4;
      P118.gardens.push({ where: C.key, crop: k, x: +bx.toFixed(2), z: +bz.toFixed(2), yaw: A.a, planted: dayCount, by: C.people.find(e => (p118Seeds(e) || []).includes(k))?.v.name || null, harvests: 0 }); });
    /* the tree for the grandchildren */
    for (const e of C.people) { const Cu = CULTURE118[(p118Of(e) || {}).origin]; if (!Cu || !Cu.tree || P118.gardens.some(g => g.where === C.key && g.crop === 'tree:' + Cu.tree[0])) continue; if ((e.v.age ?? 30) < 30) continue;
      P118.gardens.push({ where: C.key, crop: 'tree:' + Cu.tree[0], x: +(A.x + Math.cos(A.a) * -4.5).toFixed(2), z: +(A.z + Math.sin(A.a) * -4.5).toFixed(2), yaw: 0, planted: dayCount, by: e.v.name }); p118Log(e.v.name + ' planted ' + Cu.tree[1] + '.'); } }
  /* growing and harvest */
  for (const g of P118.gardens) { if (g.crop.startsWith('tree:')) continue; const c = CROPS118[g.crop]; if (!c) continue; const age = dayCount - g.planted;
    if (age >= c.days) { g.harvests = (g.harvests || 0) + 1; g.planted = dayCount; if (c.food) P118.stores[c.food] = (P118.stores[c.food] || 0) + 3 + p118H(g.crop + dayCount) % 3;
      const C = p118Communities().find(q => q.key === g.where); if (C) for (const e of C.people) e.v.mood = Math.min(100, (e.v.mood ?? 40) + 2);
      if (g.harvests === 1) p118Log('The first ' + c.label + ' from what was carried across came in at ' + (g.where === 'forest' ? (P118.forest || {}).name || 'the forest village' : g.where === 'quarters' ? 'the free quarters' : 'the provision ground') + '.');
      if (C && C.people.some(e => (p118Of(e) || {}).origin === 'ndasaro')) p118MusicAdd(C, 'praise', 'ndasaro', 18, 21, 'harvest'); } }
}
function p118Stage(g) { const c = CROPS118[g.crop]; if (!c) return 3; return Math.min(3, Math.floor((dayCount - g.planted) / Math.max(1, c.days / 4))); }

/* ---------- drawn gardens: tilled beds and the plants, by crop and by how far they have grown ---------- */
function p118Plant(s, k, x, z, st, sd) {
  const c = CROPS118[k] || {}, g = groundY(Math.floor(x), Math.floor(z)) + 1, H = (c.h || 1) * [.18, .45, .85, 1][st], G0 = [.28, .46, .2], G1 = [.42, .62, .28], h = (a, b) => p118Hc(a, b, sd);
  const leaf = (px, py, pz, a, len, w, droop, c0, c1) => blade82(s, { p: [px, py, pz], d: nrm82([Math.cos(a) * .8, .55, Math.sin(a) * .8]), len, w, droop, seg: 3, c0: c0 || G0, c1: c1 || G1 });
  if (c.mesh === 'stalk') { const n = 3; for (let i = 0; i < n; i++) { const ox = (h(i, 1) - .5) * .35, oz = (h(i, 2) - .5) * .35;
      lump82(s, { x: x + ox, y: g + H * .5, z: z + oz, rx: .025, ry: H * .5, rz: .025, seg: 5, ring: 4, rough: .1, seed: sd + i, col: () => st >= 3 ? [.6, .55, .34] : G1 });
      for (let j = 0; j < 4; j++) leaf(x + ox, g + H * (.25 + j * .17), z + oz, h(i, j + 3) * 6.28, .35 + H * .12, .05, .5, G0, st >= 3 ? [.66, .6, .38] : G1);
      if (st >= 2) lump82(s, { x: x + ox, y: g + H + .12, z: z + oz, rx: k === 'sorghum' ? .07 : .035, ry: k === 'sorghum' ? .12 : .17, rz: k === 'sorghum' ? .07 : .035, seg: 6, ring: 4, rough: .3, seed: sd + 9 + i, col: () => st >= 3 ? c.col : [.52, .6, .32] }); } return; }
  if (c.mesh === 'vine' || c.mesh === 'gourd') { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + h(i, 1), r = .25 + st * .2; leaf(x + Math.cos(a) * r * .5, g + .05, z + Math.sin(a) * r * .5, a, .25 + st * .12, c.mesh === 'gourd' ? .16 : .08, .9); }
    if (st >= 2) for (let i = 0; i < (c.mesh === 'gourd' ? 2 : 4); i++) { const a = h(i, 5) * 6.28, r = .35 + h(i, 6) * .3;
      if (c.mesh === 'gourd') lump82(s, { x: x + Math.cos(a) * r, y: g + .14, z: z + Math.sin(a) * r, rx: .14, ry: .14 + (k === 'gourd' ? .06 : 0), rz: .14, seg: 9, ring: 6, rough: .05, seed: sd + 20 + i, col: () => st >= 3 ? c.col : [.48, .62, .3] });
      else lump82(s, { x: x + Math.cos(a) * r, y: g + .06, z: z + Math.sin(a) * r, rx: .17, ry: .015, rz: .015, yaw: a, seg: 5, ring: 3, rough: .05, seed: sd + 20 + i, col: () => st >= 3 ? [.74, .68, .48] : [.42, .58, .26] }); } return; }
  if (c.mesh === 'okra' || c.mesh === 'roselle' || c.mesh === 'sesame') { const stem = c.mesh === 'roselle' ? [.5, .14, .14] : G1; lump82(s, { x, y: g + H * .5, z, rx: .03, ry: H * .5, rz: .03, seg: 5, ring: 4, rough: .1, seed: sd, col: () => stem });
    for (let j = 0; j < (c.mesh === 'sesame' ? 7 : 5); j++) leaf(x, g + H * (.2 + j * .14), z, h(j, 3) * 6.28, c.mesh === 'okra' ? .32 : .2, c.mesh === 'okra' ? .16 : .06, .55);
    if (st >= 2) for (let j = 0; j < 4; j++) { const a = h(j, 7) * 6.28, yy = g + H * (.45 + j * .12), px = x + Math.cos(a) * .1, pz = z + Math.sin(a) * .1;
      if (c.mesh === 'okra') lump82(s, { x: px, y: yy + .05, z: pz, rx: .025, ry: .09, rz: .025, seg: 5, ring: 3, rough: .05, seed: sd + 30 + j, col: () => [.46, .64, .28] });
      else if (c.mesh === 'roselle') lump82(s, { x: px, y: yy, z: pz, rx: .045, ry: .055, rz: .045, seg: 6, ring: 4, rough: .1, seed: sd + 30 + j, col: () => c.col });
      else lump82(s, { x: px, y: yy, z: pz, rx: .02, ry: .05, rz: .02, seg: 5, ring: 3, rough: .05, seed: sd + 30 + j, col: () => st >= 3 ? [.6, .5, .3] : G1 }); }
    if (st === 2 && c.mesh === 'okra') lump82(s, { x, y: g + H + .04, z, rx: .06, ry: .03, rz: .06, seg: 6, ring: 3, rough: .1, seed: sd + 40, col: () => [.92, .86, .42] }); return; }
  if (c.mesh === 'yam') { lump82(s, { x, y: g + .14, z, rx: .4, ry: .22, rz: .4, seg: 9, ring: 5, rough: .3, seed: sd, col: () => P118_MUD[1].map(v => v * .85) });
    if (st >= 1) { lump82(s, { x: x + .05, y: g + .2 + H * .5, z, rx: .02, ry: H * .5 + .1, rz: .02, seg: 5, ring: 3, rough: .1, seed: sd + 1, col: () => P118_PINE });
      for (let j = 0; j < 3 + st * 2; j++) { const yy = g + .3 + j * (H / (3 + st * 2)); blade82(s, { p: [x + .05, yy, z], d: nrm82([Math.cos(j * 2.4), .2, Math.sin(j * 2.4)]), len: .16, w: .12, droop: .3, seg: 2, c0: G0, c1: G1 }); } } return; }
  if (c.mesh === 'rice') { for (let i = 0; i < 6; i++) { const ox = (i % 3 - 1) * .32, oz = (Math.floor(i / 3) - .5) * .4; for (let j = 0; j < 5; j++) blade82(s, { p: [x + ox, g + .05, z + oz], d: nrm82([Math.cos(j * 1.3 + i) * .25, 1, Math.sin(j * 1.3 + i) * .25]), len: H * (.7 + h(i, j) * .3), w: .025, droop: st >= 3 ? .5 : .2, seg: 3, c0: G0, c1: st >= 3 ? [.7, .58, .3] : G1 });
      if (st >= 3) lump82(s, { x: x + ox + .08, y: g + H * .8, z: z + oz, rx: .04, ry: .1, rz: .03, seg: 5, ring: 3, rough: .2, seed: sd + 50 + i, col: () => c.col }); } return; }
  if (c.mesh === 'ginger') { for (let i = 0; i < 5; i++) { const ox = (h(i, 1) - .5) * .5, oz = (h(i, 2) - .5) * .5; lump82(s, { x: x + ox, y: g + H * .5, z: z + oz, rx: .02, ry: H * .5, rz: .02, seg: 5, ring: 3, rough: .1, seed: sd + i, col: () => G1 });
      for (let j = 0; j < 4; j++) leaf(x + ox, g + H * (.4 + j * .15), z + oz, h(i, j + 4) * 6.28, .3, .08, .4); }
    if (st >= 3) lump82(s, { x, y: g + .08, z, rx: .06, ry: .08, rz: .06, seg: 6, ring: 3, rough: .2, seed: sd + 60, col: () => c.col }); return; }
}
function p118Tree(s, kind, x, z, age, sd) {
  const g = groundY(Math.floor(x), Math.floor(z)) + 1, H = Math.min(1.6, .35 + age * .04), trunk = kind === 'baobab' ? [.5, .44, .38] : kind === 'kola' ? [.36, .28, .2] : [.4, .3, .22];
  lump82(s, { x, y: g + H * .5, z, rx: kind === 'baobab' ? .07 : .035, ry: H * .5, rz: kind === 'baobab' ? .07 : .035, seg: 6, ring: 4, rough: .15, seed: sd, col: () => trunk });
  for (let j = 0; j < 6; j++) blade82(s, { p: [x, g + H * (.6 + j * .07), z], d: nrm82([Math.cos(j * 1.05), .5, Math.sin(j * 1.05)]), len: kind === 'tamarind' ? .3 : .22, w: kind === 'kola' ? .1 : .06, droop: .4, seg: 2, c0: [.24, .42, .18], c1: [.36, .56, .24] });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; lump82(s, { x: x + Math.cos(a) * .3, y: g + .05, z: z + Math.sin(a) * .3, rx: .07, ry: .05, rz: .07, seg: 5, ring: 3, rough: .3, seed: sd + 9 + i, col: stoneCol82(BASALT82[i % BASALT82.length], sd + i, .2) }); } /* a ring of stones round it */
}
function p118GardenMesh(where) {
  const out = [], s = hsInto82(out), L = (P118.gardens || []).filter(g => g.where === where);
  for (const g of L) { const sd = Math.round(g.x * 13 + g.z * 7) % 997;
    if (g.crop.startsWith('tree:')) { p118Tree(s, g.crop.slice(5), g.x, g.z, dayCount - g.planted, sd); continue; }
    const c = CROPS118[g.crop], st = p118Stage(g), ca = Math.cos(g.yaw + Math.PI / 2), sa = Math.sin(g.yaw + Math.PI / 2), ux = Math.cos(g.yaw), uz = Math.sin(g.yaw);
    /* the bed: three tilled ridges (rice: a wet bed with a low bank round it) */
    for (let r = -1; r <= 1; r++) for (let t = -1; t <= 1; t++) { const px = g.x + ca * t * 1.05 + ux * r * .75, pz = g.z + sa * t * 1.05 + uz * r * .75, gy = groundY(Math.floor(px), Math.floor(pz)) + 1;
      if (c && c.mesh === 'rice') lump82(s, { x: px, y: gy + .015, z: pz, rx: .6, ry: .02, rz: .45, seg: 8, ring: 3, rough: .1, seed: sd + r * 5 + t, col: () => [.24, .3, .32] });
      else lump82(s, { x: px, y: gy + .05, z: pz, rx: .6, ry: .1, rz: .26, yaw: -g.yaw, seg: 8, ring: 4, rough: .35, seed: sd + r * 5 + t, col: () => P118_MUD[(r + t + 4) % 5].map(v => v * .78) }); }
    if (c && c.mesh === 'rice') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, px = g.x + Math.cos(a) * 1.75, pz = g.z + Math.sin(a) * 1.25; lump82(s, { x: px, y: groundY(Math.floor(px), Math.floor(pz)) + 1.08, z: pz, rx: .32, ry: .1, rz: .14, yaw: -a, seg: 6, ring: 3, rough: .3, seed: sd + 70 + i, col: () => P118_MUD[2].map(v => v * .8) }); }
    if (st >= 0) for (let r = -1; r <= 1; r++) for (let t = -1; t <= 1; t++) if (c && (c.mesh !== 'yam' || (r + t) % 2 === 0)) p118Plant(s, g.crop, g.x + ca * t * 1.05 + ux * r * .75, g.z + sa * t * 1.05 + uz * r * .75, st, sd + (r + 2) * 10 + t); }
  return out;
}
function p118GardenSlots() {
  const out = [], L = P118.gardens || []; for (const where of ['forest', 'quarters', 'ground']) { const G = L.filter(g => g.where === where); if (!G.length) continue;
    const sig = 'g118:' + where + ':' + G.map(g => g.crop + (g.crop.startsWith('tree:') ? Math.min(30, dayCount - g.planted) : p118Stage(g))).join(',') + ':' + G.length;
    if (!ISLMESH81.has(sig)) { try { for (const k of [...ISLMESH81.keys()]) if (k.startsWith('g118:' + where + ':')) ISLMESH81.delete(k); ISLMESH81.set(sig, p118GardenMesh(where)); } catch (err) { p118Err(err, 'garden mesh'); continue; } }
    const xs = G.map(g => g.x), zs = G.map(g => g.z), x0 = Math.floor(Math.min(...xs)) - 3, z0 = Math.floor(Math.min(...zs)) - 3, y = groundY(Math.floor(xs[0]), Math.floor(zs[0]));
    out.push({ sig, lot: { id: 118950 + ['forest', 'quarters', 'ground'].indexOf(where), x: x0, z: z0, W: Math.ceil(Math.max(...xs)) - x0 + 4, D: Math.ceil(Math.max(...zs)) - z0 + 4, rot: 0, y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: [] }); }
  return out;
}
HH.on('valeSkins63:filter', function (r) { try { if (!running || !P118.gardens || !P118.gardens.length) return r; const g = p118GardenSlots(); return g.length ? g.concat(r || []) : r; } catch (err) { p118Err(err, 'garden skins'); return r; } }, { id: 'valeSkins63@peoples118-gardens', owner: 'claudeA', stage: 'valeSkins63#peoples118', order: 130 });

/* ---------- healers: the eldest of each people keeps the plant knowledge ---------- */
function p118Healers() {
  for (const C of p118Communities()) { const by = {}; for (const e of C.people) { const k = (p118Of(e) || {}).origin; if (!CULTURE118[k] || !CULTURE118[k].remedies || (e.v.age ?? 30) < 26) continue; if (!by[k] || (e.v.age ?? 30) > (by[k].v.age ?? 30)) by[k] = e; }
    for (const e of C.people) { const R = p118Of(e); if (R) R.healer = Object.values(by).includes(e) ? (R.healer || dayCount) : 0; }
    /* treating the sick of their own community, quietly: a forced faith does not stop it */
    const H = Object.values(by); if (!H.length) continue; let n = 0; for (const o of C.people) if (o.v.sick > 0) { o.v.sick = Math.max(0, o.v.sick - 1); n++; }
    for (const o of villagers()) if (!o.dead && o.v.sick > 0 && o.v.native63 && P118.forest && C.key === 'forest' && P118.forest.people.includes(uid68(o))) { o.v.sick = Math.max(0, o.v.sick - 1); n++; }
    if (n && !P118._healLog) { P118._healLog = dayCount; p118Log(p118First(H[0]) + ', who knows the leaves, treated the sick at ' + (C.key === 'forest' ? 'the forest village' : C.key === 'quarters' ? 'the free quarters' : 'the provision ground') + '.'); } }
}
function p118HealerPanel(e) {
  const R = p118Of(e), C = CULTURE118[R.origin]; if (!C) return; const Pp = PEOPLES118[R.origin];
  const body = '<p>' + htmlText67(p118First(e) + ' is ' + C.healer + ' to the ' + Pp.name + ': ' + C.healerGloss + '.') + '</p>' +
    C.remedies.map(([id, own, use]) => '<div class="note"><b>' + htmlText67(own + ' · ' + ITEMS[id].label) + '</b><p>' + htmlText67(use) + '</p></div>').join('') +
    '<p class="small">' + htmlText67((p118SeedLine(e) || '') + ' ' + C.customs.slice(0, 2).join(' ')) + '</p>';
  panel70(p118First(e) + ' · the leaves', body, [['p118healGive', 'Ask for a remedy', () => p118Remedy(e)], ['p118healBack', 'Done', closePanel]]);
}
function p118Remedy(e) {
  const R = p118Of(e), C = CULTURE118[R.origin]; if (!C) return; const fr = (() => { try { return friendOf(e); } catch (_) { return 0; } })();
  if (R.gaveDay === dayCount) { p118Toast(p118First(e) + ': “I gave you one today. The leaves need time.”'); return; }
  if (fr < 4 && !p118Freed(e) && !R.forest) { p118Toast(p118First(e) + ' looks at you a long time. “These are for my people.”'); return; }
  const id = C.remedies[p118H(e.v.name + dayCount) % C.remedies.length][0]; R.gaveDay = dayCount; giveItem(id, 1, true); try { addFriend(e, 1); } catch (_) {} p118Toast(p118First(e) + ' gives you ' + ITEMS[id].label.toLowerCase() + '.'); closePanel();
}
/* a cure, given to someone sick, works faster than waiting */
HH.on('actionsFor:filter', function (a) {
  try { const e = tgtEnt; if (!Array.isArray(a) || !e || !e.v || e.dead || !p118On()) return a; const R = p118Of(e);
    if (R && R.healer && CULTURE118[R.origin]) a.push({ n: 'Ask ' + p118First(e) + ' about the leaves', ic: '', fn: () => { try { if (CINE69.scene) endStoryScene69(false); } catch (_) {} setTimeout(() => p118HealerPanel(e), 60); } });
    if (e.v.sick > 0) { const cure = Object.keys(CULTURE118_ITEMS).find(id => CULTURE118_CURES.has(id) && (inv[id] || 0) > 0); if (cure) a.push({ n: 'Give ' + p118First(e) + ' the ' + ITEMS[cure].label.toLowerCase(), ic: '', fn: () => { takeItem(cure, 1); e.v.sick = 0; try { addFriend(e, 2); } catch (_) {} p118Toast(p118First(e) + ' drinks it. By evening the fever has broken.'); } }); }
  } catch (err) { p118Err(err, 'heal acts'); } return a;
}, { id: 'actionsFor@peoples118-heal', owner: 'claudeA', order: 121 });

/* ---------- customs: naming days, the kola welcome, the four-day market, the Returned, the brotherhood's feast ---------- */
function p118Customs() {
  /* naming on the seventh or eighth day */
  for (const e of villagers()) { if (e.dead) continue; const R = p118Of(e); if (!R || R.born == null || R.namedDay118) continue; const k = R.origin || 'ndasaro', C = CULTURE118[k] || CULTURE118.ndasaro;
    if (dayCount - R.born >= C.naming) { R.namedDay118 = dayCount; p118Log(C.namingText(e.v.name)); try { familyEvent66('family', C.namingText(e.v.name)); } catch (_) {}
      const Cm = p118Communities().find(q => q.people.includes(e)) || { key: 'home', x: e.x, z: e.z, y: e.y, people: [], V: {} }; p118MusicAdd(Cm, k === 'talowe' ? 'drums' : k === 'hirombe' ? 'work' : 'praise', k, 18, 22, 'naming'); } }
  /* the Rosary brotherhood's feast: a crowned king and queen of the quarters, drums allowed for the day */
  if (P118.blend.stage >= 2 && P118.law.faith === 'forced' && dayCount % 28 === 7) { const B = villagers().filter(o => !o.dead && (p118Of(o) || {}).bigbaka && (o.v.age ?? 30) >= 20);
    const king = B.find(o => sexOf(o) !== 'f'), queen = B.find(o => sexOf(o) === 'f'); if (king && queen && P118._feast !== dayCount) { P118._feast = dayCount; P118.feastDay = dayCount; P118.feast = { day: dayCount, king: king.v.name, queen: queen.v.name };
      p118Log('The brotherhood of Our Lady of the Rosary held its feast. ' + king.v.name + ' and ' + queen.v.name + ' were crowned king and queen of the quarters for the day, and the drums were allowed.'); try { crier('The black brotherhood of the Rosary crowned a king and queen today.'); } catch (_) {}
      const Cm = p118Communities().find(q => q.key !== 'forest' && q.people.length) || p118Communities()[0]; if (Cm) p118MusicAdd(Cm, 'ring', 'bigbaka', 16, 22, 'feast', true); } }
}
function p118Market() { return P118.forest && P118.forest.people && villagers().some(e => P118.forest.people.includes(uid68(e)) && (p118Of(e) || {}).origin === 'talowe') && (dayCount + (P118.mkOff ?? (P118.mkOff = p118H('mk' + (P118.forest.founded || 0)) % 4))) % 4 === 0; }
HH.on('deathAftermath:after', function (e) {
  try { if (!e || !e.v) return; const R = p118Of(e); if (!R) return; const k = R.origin; const C = p118Communities().find(q => q.people.includes(e)) || null;
    const line = k === 'talowe' ? 'The Returned came out for ' + e.v.name + ', in cloth from head to foot, and danced so the dead would know the way.' : k === 'hirombe' ? 'They carved a post for ' + e.v.name + ' and set it by the door with the grandparents. “The tide has seen them.”' : k === 'ndasaro' ? 'The praise-singer sang ' + e.v.name + '’s whole line, back to Jandor. “The river has seen them.”' : 'The shipmates kept the night for ' + e.v.name + ' and poured water at the one post for all the dead.';
    p118Log(line); if (C) p118MusicAdd(C, k === 'talowe' ? 'drums' : 'ring', k || 'bigbaka', Math.floor(gameHour()) + 1, Math.floor(gameHour()) + 4, 'funeral');
  } catch (err) { p118Err(err, 'funeral'); }
}, { id: 'claudeA-p118-funeral', owner: 'claudeA', order: 119 });

/* ---------- music: drum circles, rings, praise-songs and work songs (sound comes from the music agent through peoples:music) ---------- */
function p118MusicAdd(C, kind, people, from, to, why, allowed) {
  P118.music = P118.music || []; if (P118.music.some(m => m.day === dayCount && m.where === C.key && m.kind === kind && m.why === why)) return;
  const banned = !allowed && P118.law.tongue === 'banned' && C.key !== 'forest' && (kind === 'drums' || kind === 'praise' || kind === 'ring');
  let at = C, secret = false, k2 = kind; if (banned) { if (kind === 'drums' && P118.forest && P118.deal && !P118.deal.broken) { at = p118Communities().find(q => q.key === 'forest') || C; secret = true; } else k2 = kind === 'drums' ? 'clap' : kind === 'ring' ? 'clap' : 'hum'; }
  const ctr = at.fire ? { x: at.fire.x + .5, z: at.fire.z + .5, y: at.fire.y + 1 } : { x: at.x + .5, z: at.z + .5, y: (at.y ?? groundY(at.x, at.z)) + 1 };
  P118.music.push({ id: 'm' + dayCount + ':' + C.key + ':' + kind + ':' + (why || ''), day: dayCount, where: at.key, from: Math.max(0, from), to: Math.min(24, to), kind: k2, asked: kind, people, why: why || 'custom', secret, banned, x: +ctr.x.toFixed(2), y: +ctr.y.toFixed(2), z: +ctr.z.toFixed(2) });
  P118.music = P118.music.filter(m => dayCount - m.day < 3).slice(-24);
}
function p118MusicPlan() {
  for (const C of p118Communities()) { if (!C.people.length) continue; const ks = new Set(C.people.map(e => (p118Of(e) || {}).origin)); const big = C.people.some(e => (p118Of(e) || {}).bigbaka);
    if (ks.has('talowe') && (C.key === 'forest' ? p118Market() : (dayCount + 1) % 4 === 0)) p118MusicAdd(C, 'drums', 'talowe', 19, 23, 'market');
    if (big && dayCount % 7 === 0) p118MusicAdd(C, 'ring', 'bigbaka', 17, 21, 'seventh day');
    if (ks.has('hirombe') && P118.gardens && P118.gardens.some(g => g.where === C.key && g.crop === 'rice')) p118MusicAdd(C, 'work', 'hirombe', 8, 11, 'fields');
    if (ks.has('ndasaro') && dayCount % 6 === 3) p118MusicAdd(C, 'praise', 'ndasaro', 19, 21, 'evening'); }
  if (p118Market()) { try { crier('Market day at ' + P118.forest.name + ': the Tálowe drum tonight.'); } catch (_) {} }
}
const P118_MUS = { act: new Map(), by: new Map(), say: 0, place: null };
const P118_MUS_RANK = { drums: 5, ring: 4, praise: 3, clap: 3, hum: 2, work: 1 };
/* what plays now at each place (one thing per place: the drums outrank the ring, the ring a praise-song, any of them the fields) */
function p118MusicNowAll() { const h = gameHour(), per = new Map(); for (const m of (P118.music || [])) { if (m.day !== dayCount || h < m.from || h >= m.to) continue; const c = per.get(m.where); if (!c || (P118_MUS_RANK[m.kind] || 0) > (P118_MUS_RANK[c.kind] || 0)) per.set(m.where, m); } return per; }
function p118MusicStart(m) {
  const C = p118Communities().find(q => q.key === m.where) || { people: [] }; const busy = new Set(P118_MUS.by.keys());
  const ppl = C.people.filter(e => !e.dead && !e.v.sleeping && !busy.has(e) && (e.v.age ?? 30) >= 6 && Math.hypot(e.x - m.x, e.z - m.z) < 90).slice(0, 14);
  const A = { m, t0: performance.now() / 1000, roles: new Map() }; P118_MUS.act.set(m.id, A);
  if (p118Live()) { A.live = 1; A.n = 1; p118Log(p118MusicLine(m)); try { HH.run('peoples:music', p118MusicInfo('start', A)); } catch (_) {} return; }
  const players = m.kind === 'drums' ? ppl.filter(e => (p118Of(e) || {}).origin === 'talowe').slice(0, 3) : m.kind === 'praise' ? ppl.filter(e => (p118Of(e) || {}).origin === 'ndasaro').slice(0, 2) : [];
  players.forEach((e, i) => A.roles.set(e, { role: i === 0 ? 'lead' : 'player', i })); let d = 0; for (const e of ppl) if (!A.roles.has(e)) A.roles.set(e, { role: m.kind === 'work' ? 'worker' : 'dancer', i: d++ });
  A.n = Math.max(1, d); for (const [e, r] of A.roles) { P118_MUS.by.set(e, Object.assign(r, { A })); e.v.path = null; e.v.goal = null; e.v.act = m.kind === 'work' ? 'Singing in the fields' : m.kind === 'drums' ? 'At the drums' : 'In the ring'; }
  p118Log(p118MusicLine(m));
  try { HH.run('peoples:music', p118MusicInfo('start', A)); } catch (_) {}
}
function p118MusicLine(m) { return (m.kind === 'drums' ? 'The Tálowe drums are speaking' + (m.secret ? ', deep in the woods where the law cannot hear,' : '') : m.kind === 'clap' ? 'With the drums banned, the ring keeps time with hands and feet' : m.kind === 'praise' ? 'The praise-singer is singing the lines of Jandor' : m.kind === 'work' ? 'The rice line is singing: one calls, all answer' : m.kind === 'hum' ? 'They hum the songs they are not allowed to sing' : 'The shipmates have made their ring') + ' (' + m.why + ').'; }
/* ---------- v118.3: Claude B's [DRUMS v118] is the live sound, the drummers, the dancers and the drums you see. This block keeps the
   reasons (market night, the seventh-day ring, praise evenings, the rice line, namings, funerals, the brotherhood's feast) and hands them
   to it: dr118Want asks p118DrumAsk first. The events for the music agent (peoples:music, peoples:musicTick) carry on, with the
   drummers and dancers read from drums118. ---------- */
function p118Live() { try { return !!(HH.drums118 && HH.drums118.circ); } catch (_) { return false; } }
const P118_CAMP = { forest: 'forest', quarters: 'quarters', held: 'ground' }, P118_CAMPOF = { forest: 'forest', quarters: 'quarters', ground: 'held' };
function p118DrumAsk(c, Q, banned, feast) {
  try { if (!p118On() || !c) return undefined; const m = p118MusicNowAll().get(P118_CAMP[c.id]); if (!m) return undefined;
    let w = m.why === 'funeral' ? 'grief' : ['naming', 'feast', 'seventh day', 'harvest'].includes(m.why) && m.kind !== 'work' ? 'celebrate' : m.kind === 'drums' ? 'talowe' : m.kind === 'praise' ? 'ndasaro' : m.kind === 'work' ? 'hirombe' : m.kind === 'ring' ? 'celebrate' : m.kind === 'clap' ? 'secret' : null;
    if (w === 'grief' || w === 'hirombe') return w; /* mourning, and singing in the rice, go on whatever the law says */
    if (c.held && !feast) return undefined; /* the held drum only on feast days or in secret: Claude B's rule decides */
    if (banned) return Q && Q.secretNight && Q.secretNight[c.id + ':' + dayCount] ? 'secret' : null; return w;
  } catch (_) { return undefined; } }
/* the Tálo names for what the drums say (invented Tálo, same sounds as the rest: kùlo drum, fúla fire, àlóbe we came through) */
const P118_TALO_DRUMS = { call: 'Kùlo-pè', talowe: 'Wèlé Àsu', ndasaro: 'Wèlé Sàro', hirombe: 'Wèlé Pèlu', celebrate: 'Àlóbe', grief: 'Sùn-kùlo', warning: 'Gbàgbà', welcome: 'Kpéyo-wà', work: 'Kò-lúwa', secret: 'Kùlo-sìnsì' };
function p118LiveCirc(A) { try { const c = p118Live() && HH.drums118.circ[P118_CAMPOF[A.m.where]]; return c && c.st ? c : null; } catch (_) { return null; } }
function p118MusicEnd(id) { const A = P118_MUS.act.get(id); if (!A) return; for (const e of A.roles.keys()) { e.v.act = null; if (P118_MUS.by.get(e) && P118_MUS.by.get(e).A === A) P118_MUS.by.delete(e); } P118_MUS.act.delete(id); try { HH.run('peoples:music', p118MusicInfo('end', A)); } catch (_) {} }
/* for the music agent: one event (A), or the one nearest the player, with everything playing listed */
function p118MusicInfo(phase, A) {
  const all = [...P118_MUS.act.values()]; if (!A) A = all.sort((a, b) => Math.hypot(P.x - a.m.x, P.z - a.m.z) - Math.hypot(P.x - b.m.x, P.z - b.m.z))[0];
  if (!A) return { phase: phase || 'none', active: false, all: [] }; const m = A.m, R = [...A.roles.entries()], LC = p118LiveCirc(A);
  const players = LC ? (LC.drummers || []).filter(d => d.e).map(d => d.e.v.name) : R.filter(([, r]) => r.role === 'lead' || r.role === 'player').map(([e]) => e.v.name), dancers = LC ? (LC.dancers || []).length : R.filter(([, r]) => r.role === 'dancer').length;
  return { phase: phase || 'playing', active: phase !== 'end', id: m.id, kind: m.kind, asked: m.asked, people: m.people, why: m.why, secret: m.secret, banned: m.banned, where: m.where, x: m.x, y: m.y, z: m.z, dist: Math.hypot(P.x - m.x, P.z - m.z),
    live: LC ? { by: 'drums118', camp: LC.id, what: LC.st.what, song: LC.st.song } : null,
    players, dancers, intensity: Math.min(1, (players.length + dancers) / 10), t: performance.now() / 1000 - A.t0,
    all: all.map(a => ({ id: a.m.id, kind: a.m.kind, people: a.m.people, where: a.m.where, dist: Math.hypot(P.x - a.m.x, P.z - a.m.z) })) };
}
/* the circle itself: musicians at the drums facing the fire, dancers moving round it counter-clockwise; work songs stay at the beds */
try { villagerAI = HH.host('villagerAI', villagerAI, 'villagerAI#peoples118'); } catch (err) { p118Err(err, 'host villagerAI'); }
HH.on('villagerAI:gate', function (e, dt) {
  try { if (p118Live()) return true; const r = P118_MUS.by.get(e); if (!r || e.dead || e.v.captive || e.hold63) return true; if (r.role === 'worker') return true; const m = r.A.m;
    const t = performance.now() / 1000 - r.A.t0, n = r.A.n || 1;
    let tx, tz, sp, face = null;
    if (r.role === 'dancer') { const a = r.i / n * 6.2832 + t * (m.kind === 'clap' ? .22 : .32), rad = 3.6 + (r.i % 2) * .5; tx = m.x + Math.cos(a) * rad; tz = m.z + Math.sin(a) * rad; sp = 1.15; }
    else { const a = 1.1 + r.i * .55; tx = m.x + Math.cos(a) * 2.9; tz = m.z + Math.sin(a) * 2.9; sp = 1.4; face = [m.x - e.x, m.z - e.z]; }
    const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
    if (d > .35) { e.dirx = dx / d; e.dirz = dz / d; e.wantSp = Math.min(sp + (d > 3 ? 1.6 : 0), 3); faceTo(e, dx, dz, 6, dt); }
    else { e.dirx = e.dirz = 0; e.wantSp = 0; if (face) faceTo(e, face[0], face[1], 6, dt); else faceTo(e, -(tz - m.z), tx - m.x, 6, dt); }
    return false; } catch (_) { return true; }
}, { id: 'villagerAI@peoples118', owner: 'claudeA', stage: 'villagerAI#peoples118' });
HH.on('tick:after', function () {
  try { if (!p118On()) return; const now = performance.now() / 1000; if (now - (P118_MUS._t || 0) < .5) return; P118_MUS._t = now;
    if (p118Live() && !P118_MUS.talo) { P118_MUS.talo = 1; try { for (const k in P118_TALO_DRUMS) if (!HH.drums118.talo[k]) HH.drums118.talo[k] = P118_TALO_DRUMS[k]; } catch (_) {} }
    const now2 = p118MusicNowAll(); for (const [id, A] of [...P118_MUS.act]) { const w = now2.get(A.m.where); if (!w || w.id !== id) p118MusicEnd(id); } for (const m of now2.values()) if (!P118_MUS.act.has(m.id)) p118MusicStart(m);
    if (!P118_MUS.act.size) { p118Place(); return; }
    /* calls and answers in their own tongue, when you are near enough to hear */
    const near = [...P118_MUS.act.values()].map(A => ({ A, d: Math.hypot(P.x - A.m.x, P.z - A.m.z) })).sort((a, b) => a.d - b.d)[0], on = near.A.m;
    if (near.d < 34 && now - P118_MUS.say > 5 + Math.random() * 4) { P118_MUS.say = now; const C = CULTURE118[on.people] || CULTURE118.bigbaka; const L = C.calls[p118H(on.id + Math.floor(now)) % C.calls.length];
      const LC = p118LiveCirc(near.A); const ppl = (LC ? [...(LC.drummers || []).map(d => d.e), ...(LC.dancers || [])] : [...near.A.roles.keys()]).filter(e => e && !e.dead); const who = ppl[Math.floor(Math.random() * ppl.length)]; if (who) { P118.inSay = 1; try { npcSay(who, '\u0001' + L[0] + ' (' + L[1] + ')', 2600); } finally { P118.inSay = 0; } } }
    if (!on.toasted && near.d < 40 && !p118Live()) { on.toasted = 1; p118Toast(on.kind === 'drums' ? 'The drums are talking. The mother drum leads; the small drums answer in Tálo.' : on.kind === 'clap' ? 'No drums: hands, feet and a hoe-blade keep the time.' : on.kind === 'praise' ? 'A praise-singer and a gourd xylophone.' : on.kind === 'work' ? 'One voice calls across the rice; the whole line answers.' : 'The ring is turning.'); }
    try { HH.run('peoples:musicTick', p118MusicInfo('playing')); } catch (_) {}
    p118Place();
  } catch (err) { p118Err(err, 'music'); }
}, { id: 'claudeA-p118-music', owner: 'claudeA', order: 121 });
/* where you are, for the music agent's place themes: the forest village, the free quarters, the provision ground */
function p118Place() {
  const C = p118Communities().map(q => ({ key: q.key, d: Math.hypot(P.x - q.x, P.z - q.z) })).sort((a, b) => a.d - b.d)[0]; const place = C && C.d < (C.key === 'forest' ? 30 : 20) ? C.key : null;
  if (place !== P118_MUS.place) { const was = P118_MUS.place; P118_MUS.place = place; try { HH.run('peoples:place', { place, was, day: dayCount, hour: gameHour(), market: place === 'forest' && p118Market(), dealBroken: !!(P118.deal && P118.deal.broken) }); } catch (_) {}
    if (place === 'forest' && P118.deal && !P118.deal.broken && P118._kola !== dayCount) { const T = villagers().find(e => !e.dead && P118.forest.people.includes(uid68(e)) && (p118Of(e) || {}).origin === 'talowe' && Math.hypot(e.x - P.x, e.z - P.z) < 30);
      if (T) { P118._kola = dayCount; p118Toast(p118First(T) + ' breaks a kola nut for you. The first piece goes to Fàyi at the crossroads.'); try { addFriend(T, 1); } catch (_) {} } } }
}
/* the instruments live by the fire whether or not anyone is playing */
function p118Instruments(s, V, F, sd, out) {
  const ks = new Set((V.people || []).map(id => { const e = villagers().find(o => uid68(o) === id); return e && (p118Of(e) || {}).origin; }));
  const cx = F.x + .5, cz = F.z + .5, g = F.y + 1;
  if (ks.has('talowe')) { const a = 1.1, x = cx + Math.cos(a) * 3.3, z = cz + Math.sin(a) * 3.3; /* the mother drum: tall, carved, a skin pegged on top */
    cyl81(out, x, z, .27, g, g + .22, 16, [.24, .15, .1]); cyl81(out, x, z, .19, g + .22, g + .34, 16, [.3, .19, .12]); cyl81(out, x, z, .23, g + .34, g + 1.05, 16, [.36, .23, .14]); /* carved foot, waist, body */
    for (let i = 0; i < 4; i++) lump82(s, { x, y: g + .5 + i * .14, z, rx: .235, ry: .012, rz: .235, seg: 14, ring: 3, rough: .02, seed: sd + 205 + i, col: () => [.5, .16, .1] }); /* painted bands */
    lump82(s, { x, y: g + 1.08, z, rx: .25, ry: .03, rz: .25, seg: 12, ring: 3, rough: .02, seed: sd + 201, col: () => [.84, .76, .58] });
    for (let i = 0; i < 8; i++) { const b = i / 8 * 6.28; lump82(s, { x: x + Math.cos(b) * .26, y: g + .9, z: z + Math.sin(b) * .26, rx: .025, ry: .07, rz: .025, seg: 5, ring: 3, rough: .05, seed: sd + 210 + i, col: () => [.5, .36, .22] }); }
    for (let j = 0; j < 2; j++) { const b = a + .6 + j * .35, hx = cx + Math.cos(b) * 3.1, hz = cz + Math.sin(b) * 3.1; /* talking drums: hourglass, laced */
      lump82(s, { x: hx, y: g + .14, z: hz, rx: .2, ry: .11, rz: .11, yaw: -b, seg: 9, ring: 5, rough: .03, seed: sd + 220 + j, col: () => [.45, .3, .18] }); lump82(s, { x: hx, y: g + .14, z: hz, rx: .08, ry: .07, rz: .07, yaw: -b, seg: 8, ring: 4, rough: .02, seed: sd + 230 + j, col: () => [.36, .24, .14] }); }
    lump82(s, { x: cx + Math.cos(a - .5) * 3.2, y: g + .08, z: cz + Math.sin(a - .5) * 3.2, rx: .06, ry: .14, rz: .05, seg: 6, ring: 4, rough: .05, seed: sd + 240, col: () => [.3, .3, .32] }); /* the iron bell */
    for (let j = 0; j < 2; j++) lump82(s, { x: cx + Math.cos(a - .8 - j * .2) * 3.1, y: g + .12, z: cz + Math.sin(a - .8 - j * .2) * 3.1, rx: .11, ry: .12, rz: .11, seg: 8, ring: 5, rough: .1, seed: sd + 250 + j, col: () => [.7, .6, .34] }); /* beaded gourd rattles */ }
  if (ks.has('ndasaro')) { const a = 2.6, x = cx + Math.cos(a) * 3.3, z = cz + Math.sin(a) * 3.3, ux = -Math.sin(a), uz = Math.cos(a); /* the gourd xylophone on its frame */
    for (const s2 of [-1, 1]) lump82(s, { x: x + ux * s2 * .5, y: g + .2, z: z + uz * s2 * .5, rx: .03, ry: .2, rz: .03, seg: 5, ring: 3, rough: .05, seed: sd + 300, col: () => P118_PINE });
    for (let i = 0; i < 9; i++) { const o = (i - 4) * .11; lump82(s, { x: x + ux * o, y: g + .42, z: z + uz * o, rx: .045, ry: .018, rz: .16, yaw: -a, seg: 5, ring: 3, rough: .03, seed: sd + 310 + i, col: () => [.62, .44, .26] }); lump82(s, { x: x + ux * o, y: g + .25, z: z + uz * o, rx: .05, ry: .06, rz: .05, seg: 6, ring: 4, rough: .05, seed: sd + 320 + i, col: () => [.74, .64, .38] }); }
    lump82(s, { x: x + .4, y: g + .5, z: z - .2, rx: .02, ry: .5, rz: .02, seg: 5, ring: 3, rough: .05, seed: sd + 330, col: () => P118_PINE }); lump82(s, { x: x + .4, y: g + .14, z: z - .2, rx: .14, ry: .1, rz: .12, seg: 8, ring: 5, rough: .05, seed: sd + 331, col: () => [.72, .62, .4] }); /* the lute leaning */ }
  if (ks.has('hirombe')) { const a = 4.3, x = cx + Math.cos(a) * 3.4, z = cz + Math.sin(a) * 3.4; /* the slit-log drum */
    lump82(s, { x, y: g + .22, z, rx: .7, ry: .22, rz: .24, yaw: -a + Math.PI / 2, seg: 10, ring: 5, rough: .06, seed: sd + 400, col: () => [.38, .27, .18] }); lump82(s, { x, y: g + .43, z, rx: .55, ry: .015, rz: .03, yaw: -a + Math.PI / 2, seg: 8, ring: 3, rough: .02, seed: sd + 401, col: () => [.12, .09, .07] }); }
}

/* ---------- 14. a new person after the founder (v118.2): Keilan, of the boats, Afro-Keilan or a settler ---------- */
const P118_HEIR = { settler: 'a settler of Castile', keilan: 'Keilan, of the Originals', main: 'of the boats, African descent, free', nasi: 'Afro-Keilan, raised in Vaana Nasi' };
function p118HeirOrigin(o) {
  try { if (!o || o === 'settler') { P118.heirOrigin = 'settler'; return 'settlers'; } const dn = FAM.dna, sex = dn.sex || (dn.frame < .5 ? 'f' : 'm'), u = String(dn.uid || Date.now());
    const kei = villagers().filter(e => e.v.native63 && e.v.dna && e.v.dna.skinRGB); const kSkin = kei.length ? kei[p118H(u + 'ks') % kei.length].v.dna.skinRGB.slice() : [.47, .32, .22];
    const k = ['ndasaro', 'talowe', 'hirombe'][p118H(u + 'pp') % 3], Pp = PEOPLES118[k], t = Pp.skin[0] + (Pp.skin[1] - Pp.skin[0]) * ((p118H(u + 'tt') % 100) / 100), mSkin = [t * 1.25, t * .82, t * .58];
    const isl = typeof ST115_ISLAND_NAMES !== 'undefined' ? ST115_ISLAND_NAMES : ['Vela', 'Orin', 'Tali', 'Ren']; const islN = sd => isl[p118H(u + sd) % isl.length];
    const lines = [...new Set(kei.map(e => String(e.v.name).split(' ').slice(1).join(' ')).filter(Boolean))]; const line = lines.length ? lines[p118H(u + 'ln') % lines.length] : 'Vale';
    if (o === 'keilan') { dn.skinRGB = kSkin; dn.idn118 = { lean: -100, born: 'keilan', heir: 1 }; FAM.me = islN('kg') + ' ' + line; P118.heirOrigin = 'keilan'; return 'originals'; }
    if (o === 'main') { dn.skinRGB = mSkin; dn.hair = Object.assign(dn.hair || {}, { style: p118Wpick(Pp.hair, u + 'h'), col: 0 }); const nm = p118NameFor(k, sex === 'f' ? 'f' : 'm', u + 'nm', p118NameFor(k, k === 'hirombe' ? 'f' : 'm', u + 'pa').given);
      FAM.me = nm.full; dn.idn118 = { lean: 10, born: 'mainland118', mainland118: k, heir: 1, people: k, own: nm.given, meaning: nm.meaning }; P118.heirOrigin = 'main:' + k; P118.heirName = nm; return 'ladino'; }
    if (o === 'nasi') { dn.skinRGB = kSkin.map((v, i) => +(v * .5 + mSkin[i] * .5).toFixed(3)); dn.hair = Object.assign(dn.hair || {}, { style: p118Wpick(Pp.hair, u + 'h'), col: 0 });
      const parent = islN('kp'), nm = p118NameFor(k, sex === 'f' ? 'f' : 'm', u + 'nm', parent); /* the Keilan parent's name, by the mainland parent's rule */ FAM.me = nm.full; dn.idn118 = { lean: -80, born: 'keilan', tongue: 'nasi', heir: 1, people: 'nasi', mainland118: k, own: nm.given, meaning: nm.meaning }; P118.heirOrigin = 'nasi:' + k; P118.heirName = nm; return 'originals'; }
  } catch (err) { p118Err(err, 'heir origin'); } return 'settlers';
}

HH.peoples118 = { drumAsk: p118DrumAsk, taloDrums: P118_TALO_DRUMS, state: () => P118, peoples: PEOPLES118, tongues: TONGUES118, setLaw: p118SetLaw, laws: p118LawsPanel, daily: p118Daily, setup: p118SetupAll, babies: p118Babies, card: p118Card, line: p118Line,
  deal: p118DealScene, dealNow: (e, hi) => p118Deal(e, hi == null ? p118HouseOf(e) : hi), convert: p118Convert, baptize: p118Baptize, forestFound: p118ForestFound, quarters: () => { p118QuartersFound(); return P118.quarters; }, build: V => p118BuildNext(V || P118.forest || P118.quarters, true),
  round: p118Round, island: p118Island, site: p118Site, keilanBuy: () => { const S = society72(); P118.keilanBuy = {}; return p118KeilanBuy(S); }, offers: p118MakeOffers, offerScene: p118OfferScene, freedom: p118FreedomScene, breakDeal: p118BreakDeal, heir: p118HeirTongue, crown: p118Crown, spawn: p118Spawn,
  culture: CULTURE118, crops: CROPS118, seeds: p118Seeds, gardens: p118Gardens, healers: p118Healers, customs: p118Customs, healer: p118HealerPanel, musicPlan: p118MusicPlan, musicAdd: p118MusicAdd, communities: p118Communities,
  /* for the music agent: what is playing now, and where the player is */ music: () => p118MusicInfo(), place: () => P118_MUS.place || null, musicAll: () => [...P118_MUS.act.values()].map(A => p118MusicInfo('playing', A)), heirOrigin: p118HeirOrigin };
/* ---------- 15. gods and faiths (v118.3): every people's gods in the world, and a new god for each mixed people ----------
   Names invented, patterns real: Candelaria kept by Guanches as Chaxiraxi (1392-1496), Guadalupe over Tonantzin at Tepeyac, Yemayá
   behind the Virgin of Regla, the Black brotherhoods of Seville (1393) and Lisbon (1460). Each group gets a shrine you can walk up to;
   the five mixed peoples find theirs in a moment of their own; under forced baptism the mainland gods wear saints. */
const FAITH118 = {
  keilan: { label: 'the Keilan', name: 'Hearth-stone of Inu Keila', line: 'A basalt stone by the door: a smoke bowl for Halu, a night lamp for anyone still out, and the fed stones.',
    gods: [['Halu, the whole sky', 'Never carved, drawn or named indoors. The smoke rites carry words up to Halu.'], ['Inu Keila, Mother Hearth', 'The first fire. Every hearth fire is a piece of hers; a hearth let go out is a death in the family.'], ['Kaisola, the night light', 'Less a god than a duty: the light kept for those coming home. The dead follow it too.'], ['The carried dead', 'Their knowledge lives on in whoever carries it: grave keepers, and Pale who have eaten.']],
    say: 'We do not ask Halu for things. We keep the fire, and we keep the light lit for whoever is still out.' },
  kastila: { label: 'the settlers', name: 'Wayside cross', line: 'Stone steps, a wooden cross and the Virgin in a niche, where the settlers cross themselves on the way to the fields.',
    gods: [['God, Christ and the Virgin', 'Mass on Sundays when Fray Tomás can say it; Our Lady above all.'], ['Santiago', 'For the men of the wall.'], ['San Telmo', 'For Diego and the boats.'], ['All Souls', 'Candles for the dead in November.']],
    say: 'Our Lady keeps us. Fray Tomás says the rest, and the rest is Latin.' },
  ndasaro: { label: 'the Ndasaro', name: 'The Mbeeli post', line: 'A forked post at the threshold: a calabash of millet-water for those at the door, a water jar for Saroma, horns for Kemba.',
    gods: [['Ndaa, the sky-father', 'Holds the rain and is never pictured. When it rains they say "Ndaa is speaking".'], ['Saroma, the river mother', 'Floods, fish, the drowned, and the second self of every child.'], ['Kemba, lord of the bush', 'Animals, hunters and smiths.'], ['The Mbeeli, those at the door', 'The ancestors, who carry prayers up to Ndaa.']],
    mask: [['Ndaa', 'God the Father'], ['Saroma', 'Santa Ana, the grandmother'], ['Kemba', 'San Antonio Abad, the hermit among animals'], ['The Mbeeli', 'All Saints and All Souls']],
    say: 'Ndaa is too great to bother. We give the water to those at the door, and they carry it up.' },
  talowe: { label: 'the Tálowe', name: 'Fàyi at the crossroads', line: 'A clay head with cowrie eyes, fed first; Lùnde\'s double axe on its staff; iron on a flat stone for Ekóro; white cloth for Osàme.',
    gods: [['Ìsàlú, owner of the sky', 'Made the world and stepped back. Nobody keeps him a shrine.'], ['Lùnde, thunder', 'Strikes oath-breakers. The double axe is his.'], ['Osàme, the sea mother', 'Keeps everyone who crosses water, and the dead of every crossing.'], ['Ekóro, iron and roads', 'Smiths, hunters, soldiers, the path cut through the forest.'], ['Fàyi, the crossroads', 'Carries every prayer, so he eats first. He opens the way and shuts it.'], ['The Returned', 'The masked dead, who come back to dance at funerals.']],
    mask: [['Lùnde', 'Santa Bárbara, saint of lightning'], ['Osàme', 'Our Lady of the Sea'], ['Ekóro', 'Santiago, the armed rider'], ['Fàyi', 'San Pedro with his keys'], ['The Returned', 'the hooded penitents of the procession']],
    say: 'Fàyi eats first, or nothing reaches anyone.' },
  hirombe: { label: 'the Hirombe', name: 'The grandparents\' post', line: 'A carved post with a grandparent seated on top, a sheaf of red rice tied on for Hilu, and shell strings. Women keep it.',
    gods: [['Ambaru, the tide', 'Gives the fields and takes them back. The dykes open and close with prayer.'], ['Hilu, the rice mother', 'Lives in the seed. Women carry her in their braids.'], ['The bilemi, the grove spirits', 'Each village\'s spirit lives in a grove only initiates enter.'], ['The grandparents in the posts', 'The dead live in carved posts by the door.']],
    mask: [['Ambaru', 'God of the Flood, from the friar\'s Noah story'], ['Hilu', 'Our Lady of August, the harvest Virgin'], ['The grove spirits', 'nobody: they hide in the woods']],
    say: 'The tide gives, the tide takes. Hilu stays in the seed.' },
  bigbaka: { label: 'the Bigbaka', isNew: 1, name: 'Ma Osaro\'s post', line: 'One carved post for all three peoples, hung with a blue cloth and a cowrie, a bowl of grain-water at its foot.',
    gods: [['Ma Osaro, the sea that carried us', 'Saroma\'s river, Osàme\'s sea and Ambaru\'s tide in one. The water that took them will carry their dead home.'], ['Fàyi', 'Still the door every prayer goes through, for all three peoples.']],
    mask: [['Ma Osaro', 'Our Lady of the Sea, in the Virgin\'s blue']],
    find: 'The three peoples poured water at one post together for the first time, the eldest pouring for all three. "Ma Osaro teeli bu": the sea mother sees us.',
    say: 'Ma Osaro teeli bu. The sea mother sees us.' },
  ladino: { label: 'the ladino', isNew: 1, name: 'Our Lady of the Shore', line: 'A dark wooden Virgin with a shell in her hand, in a little roofed niche, two candles before her.',
    gods: [['Our Lady of the Shore (Ma Orilla)', 'Washed up after a storm; the friar blessed her as Mary. Everyone in the quarters knows she is Ma Osaro come ashore in Castilian clothes.']],
    find: 'After a storm a dark wooden Virgin was found on the beach with a shell in her hand. The brotherhood carried her up and Fray Tomás blessed her as Mary. In Abla they call her Ma Orilla.',
    say: 'Yo ta resa Ma Orilla. I pray to the Lady of the Shore, and she knows who she is.' },
  nasi: { label: 'Vaana Nasi', isNew: 1, name: 'Ma Kaisola, the light on the water', line: 'A lamp burning in a great shell on a basalt stone, set where the dead of both peoples can see it.',
    gods: [['Ma Kaisola, the light on the water', 'Keilan dead come home by the night light; mainland dead walk home across the sea. Vaana Nasi children have both kinds of dead, so the light goes to the shore.']],
    find: 'A Vaana Nasi hearth set its night lamp in a shell at the edge of the water, so the dead of both its peoples could find the way. The forest village calls her Ma Kaisola.',
    say: 'Ma Kaisola il tha. The light was on the water; I saw it.' },
  keistila: { label: 'the Keistila', isNew: 1, name: 'Our Lady of the Ash', line: 'A small Virgin in a basalt hearth-niche, a candle always lit, the ash she was found in kept beneath her.',
    gods: [['Our Lady of the Ash (Inu Keila)', 'Found unburned in the ashes of a Keistila hearth. The island side says Mother Hearth kept her; the friar wrote it up as a miracle.']],
    find: 'A Keistila hearth burned, and in the ashes the family found the little carved Virgin from the settler side of the house, unburned. The island side said Mother Hearth kept her. Fray Tomás wrote it up as a miracle: Our Lady of the Ash.',
    say: 'Inu Keila kept her in the fire. The friar says Our Lady of the Ash. It is the same mother.' },
  meiskeila: { label: 'the Meiskeila', isNew: 1, name: 'Meis Inu, Mother of Three Hearths', line: 'A brown Virgin in blue under an island hide cape and a mainland head-wrap, a rosary of kola and seed beads, three small fires at her feet.',
    gods: [['Meis Inu, Mother of Three Hearths', 'She came to a Meiskeila child where three fires burned the same night and asked for a house "where all three can come in". The friar calls her Our Lady of the Three Fires.']],
    find: '', say: 'Meis Inu va mira nasi. The mother of three hearths will look after us.' } };
const FAITH118_DAYS = { bigbaka: 'Ma Osaro\'s day: water poured at the post at dawn, the drums at dusk.', ladino: 'Our Lady of the Shore\'s day: the brotherhood carries her down to the water and back.', nasi: 'Ma Kaisola\'s night: every hearth sets its lamp at the water.', keistila: 'Our Lady of the Ash\'s day: candles carried through the town, then set in every hearth.', meiskeila: 'Meis Inu\'s day: three fires lit at her feet, one from each hearth.' };

/* which faith a person keeps: by their people first, then by how they were raised */
function f118Group(e) {
  try { if (!e || !e.v || e.dead) return null; const R = p118Of(e);
    if (R) { const p = R.people; if (p === 'meiskeila' || p === 'keistila-main') return 'meiskeila'; if (p === 'nasi') return 'nasi'; if (p === 'ladino') return 'ladino'; if (R.bigbaka || p === 'bigbaka') return 'bigbaka'; if (['ndasaro', 'talowe', 'hirombe'].includes(R.origin)) return R.origin; } /* an Original in the forest village carries a forest flag only: fall through */
    if (idn118IsOrig(e)) return 'keilan'; const I = idn118Of(e);
    if (I && typeof I.lean === 'number') { if (I.born === 'keistila') return 'keistila'; const b = idn118Band(I.lean); return b === 'keilan' ? 'keilan' : b === 'keistila' ? 'keistila' : 'kastila'; }
    return 'kastila'; } catch (_) { return null; } }
/* none of this exists in the founder's time: the founder is only now meeting the Originals. It begins with the heir (the founder's
   child or a new person), a generation on, when the peoples have lived side by side long enough for gods and the Crown's words to form */
/* the heir's first day: what took a generation to grow is there now */
function mix118Open() {
  if (!mix118On() || P118.mixOpen != null) return; P118.mixOpen = dayCount; let n = 0;
  for (const e of villagers()) { if (!e.v || e.dead) continue; const R = e.v.p118;
    if (R && R.later) { if (R.later === 'nasi' || R.later === 'bigbaka') R.people = R.later; R.tongue2 = R.later === 'bigbaka' && P118.law.tongue === 'banned' ? 'abla' : R.later; R.later = null; n++; }
    const I = e.v.idn118; if (I && I.born === 'keistila' && I.lean < 0 && (e.v.age ?? 30) < 18 && I.tongue !== 'tolvaana') { try { const t = tongueOf72(e) || {}; storeTongue72(e, Object.assign(t, { first: 'tolvaana', shore: 100, keilan: Math.max(t.keilan || 0, 60) })); I.tongue = 'tolvaana'; n++; } catch (_) {} } }
  if (P118.forest) { P118.forest.next = dayCount; const free = villagers().filter(o => !o.dead && p118Freed(o) && !(p118Of(o) || {}).forest && !o.v.native63 && !(p118Rec(o) || {}).household); for (const o of free.slice(0, Math.ceil(free.length / 2))) { const id = uid68(o); if (!P118.forest.people.includes(id)) P118.forest.people.push(id); p118Set(o, { forest: dayCount }); } }
  p118Log('A generation on, the island is not the one the founder landed on: shipmates have become one people, children speak creoles their parents never learned, and the forest village has grown into a mixed village.'); try { HH.run('peoples:generation', { day: dayCount, changed: n }); } catch (_) {} }
function f118On() { try { return p118On() && idn118Gen() >= 2; } catch (_) { return false; } }
function f118S() { return (P118.faith ||= { found: {}, shrines: [], seen: {}, day: -1, tries: {} }); }
function f118Home(e) { try { const b = propById(e.v.home); return b ? { x: b.x + .5, z: b.z + .5, y: b.y } : null; } catch (_) { return null; } }
function f118Mid(L) { let sx = 0, sz = 0, n = 0; const ys = []; for (const e of L) { const h = f118Home(e) || { x: e.x, z: e.z, y: null }; sx += h.x; sz += h.z; n++; if (h.y != null) ys.push(h.y); } if (!n) return null; ys.sort((a, b) => a - b); return { x: sx / n, z: sz / n, y: ys.length ? ys[ys.length >> 1] : null }; }
function f118Camp(k) { const V = P118[k]; if (!V) return null; return V.fire ? { x: V.fire.x + .5, z: V.fire.z + .5, y: V.fire.y } : { x: V.x, z: V.z, y: V.y }; }
/* open, level ground with nothing built on it; y0 keeps it off roofs */
function f118Free(x, z, y0) {
  const gy = groundY(x, z); if (gy <= SEA + 1) return null; if (y0 != null && Math.abs(gy - y0) > 2) return null;
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const g = groundY(x + dx, z + dz); if (g !== gy) return null; if (get(x + dx, g + 1, z + dz) !== AIR || get(x + dx, g + 2, z + dz) !== AIR) return null; } /* level ground only: a shrine never stands on a slope */
  try { if (props.some(p => Math.abs(p.x - x) < 2.5 && Math.abs(p.z - z) < 2.5)) return null; } catch (_) {}
  return gy; }
function f118Avoid() { const A = []; for (const V of [P118.forest, P118.quarters, P118.ground]) { if (!V) continue; for (const h of V.houses || []) A.push([h.x, h.z, h.style === 'round118' ? 7.5 : 6.5]); if (V.fire) A.push([V.fire.x, V.fire.z, 3.6]); if (V.pit) A.push([V.pit.x + 1.5, V.pit.z + 1, 4]); }
  for (const g of P118.gardens || []) A.push([g.x, g.z, 3]); for (const s of f118S().shrines) A.push([s.x, s.z, 3.2]); return A; }
function f118Spot(w) { const A = f118Avoid();
  if (w.sea) for (let r = 6; r <= 46; r += 2) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + r * .3, x = Math.round(w.x + Math.cos(a) * r), z = Math.round(w.z + Math.sin(a) * r); if (A.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar)) continue; const gy = f118Free(x, z, null); if (gy != null && gy <= SEA + 4) return { x, z, y: gy }; }
  for (let r = w.r0; r <= w.r1; r += 1.5) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + r * .37, x = Math.round(w.x + Math.cos(a) * r), z = Math.round(w.z + Math.sin(a) * r); if (A.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar)) continue; const gy = f118Free(x, z, w.y); if (gy != null) return { x, z, y: gy }; }
  return null; }
/* who is here, and where each faith's shrine belongs */
function f118Wants() {
  const by = {}; for (const e of villagers()) { const g = f118Group(e); if (g) (by[g] ||= []).push(e); } const W = [];
  if (by.keilan) { const hs = []; for (const e of by.keilan) { const h = f118Home(e); if (!h) continue; const c = hs.find(q => Math.hypot(q.x - h.x, q.z - h.z) < 11); if (c) { c.n++; continue; } hs.push(Object.assign(h, { n: 1, id: e.v.home })); } /* one hearth-stone per house, not per bed */
    for (const h of hs) { const F = f118S(); if (F.shrines.some(s => s.g === 'keilan' && Math.hypot(s.x - h.x, s.z - h.z) < 14)) continue; W.push({ key: 'keilan:' + Math.round(h.x) + ',' + Math.round(h.z), g: 'keilan', x: h.x, z: h.z, y: h.y, r0: 4, r1: 11 }); } }
  for (const g of ['ndasaro', 'talowe', 'hirombe', 'bigbaka']) { const L = by[g]; if (!L) continue; const pl = new Map();
    for (const e of L) { const u = uid68(e), k = P118.forest && (P118.forest.people || []).includes(u) ? 'forest' : P118.quarters && (P118.quarters.people || []).includes(u) ? 'quarters' : 'held'; if (!pl.has(k)) pl.set(k, []); pl.get(k).push(e); }
    for (const [k, M] of pl) { const c = k === 'held' ? f118Mid(M) : f118Camp(k); if (c) W.push({ key: g + ':' + k, g, x: c.x, z: c.z, y: c.y, r0: 4.5, r1: 15, sea: g === 'bigbaka' }); } }
  for (const g of ['ladino', 'keistila', 'kastila', 'meiskeila']) { const L = by[g]; if (!L) continue; const c = g === 'ladino' && P118.quarters ? f118Camp('quarters') : f118Mid(L); if (c) W.push({ key: g, g, x: c.x, z: c.z, y: c.y, r0: g === 'kastila' ? 6 : 4.5, r1: 20, sea: g === 'meiskeila' }); }
  if (by.nasi) { const c = P118.forest ? f118Camp('forest') : f118Mid(by.nasi); if (c) W.push({ key: 'nasi', g: 'nasi', x: c.x, z: c.z, y: c.y, r0: 6, r1: 18 }); }
  return { W, by }; }
function f118Find(g, by) {
  const F = f118S(); if (F.found[g] != null) return; F.found[g] = dayCount; const D = FAITH118[g]; let t = D.find;
  if (g === 'meiskeila') { const kids = (by.meiskeila || []).slice().sort((a, b) => (a.v.age ?? 9) - (b.v.age ?? 9)); const c = kids[0]; t = 'Meis Inu came to ' + (c ? c.v.name : 'a Meiskeila child') + ', gathering driftwood where three fires had burned the same night: a Keilan hearth, a camp fire and the chapel candle. She asked, in Meisvaana, for a house "where all three can come in". Fray Tomás wanted a sign, and dragon-tree resin ran red in the child\'s hands. The friar calls her Our Lady of the Three Fires; the people call her Meis Inu.'; F.meisChild = c ? c.v.name : null; }
  F.findText = F.findText || {}; F.findText[g] = t; p118Log(t); try { crier(D.name + ': ' + (g === 'meiskeila' ? 'a child saw the Mother of Three Hearths.' : 'a new devotion on the island.')); } catch (_) {}
  p118Toast(D.name + '. ' + t, 9000); try { HH.run('peoples:god', { group: g, name: D.name, day: dayCount, text: t }); } catch (_) {} }
function f118Plan() {
  const F = f118S(); const { W, by } = f118Wants(); let added = 0;
  for (const w of W) { if (F.shrines.some(s => s.key === w.key)) continue; if (FAITH118[w.g].isNew && F.found[w.g] == null) { if (F.foundDay === dayCount) continue; F.foundDay = dayCount; f118Find(w.g, by); } /* one new god found a day */
    if (F.tries[w.key] === dayCount) continue; /* no room today: try again tomorrow */
    const s = f118Spot(w); if (!s) { F.tries[w.key] = dayCount; continue; }
    for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - s.x - .5, t.z - s.z - .5) < 2.2) { try { p118Fell(t); } catch (_) {} }
    F.shrines.push({ key: w.key, g: w.g, x: s.x + .5, z: s.z + .5, y: s.y, yaw: +Math.atan2(w.x - s.x - .5, w.z - s.z - .5).toFixed(3), day: dayCount }); added++; }
  if (added) { try { worldVer++; } catch (_) {} } return added; }
/* ---------- drawn shrines ---------- */
const F118_COL = { wood: [.36, .25, .17], dark: [.22, .15, .1], clay: [.5, .3, .2], late: [.58, .3, .18], white: [.9, .88, .82], cowrie: [.93, .9, .8], flame: [1, .74, .3], blue: [.2, .3, .62], indigo: [.17, .18, .4], hide: [.56, .43, .3], gold: [.78, .62, .28], rice: [.72, .55, .26], iron: [.24, .24, .25], bone: [.84, .8, .68], ash: [.5, .5, .48] };
function f118Fig(s, x, g, z, k, o, sd, yw) { /* a carved figure, k = height in metres, facing yw */
  const fx = Math.sin(yw || 0), fz = Math.cos(yw || 0), rx0 = fz, rz0 = -fx, c = () => o.robe, m = () => o.mantle || o.robe, sk = () => o.skin;
  lump82(s, { x, y: g + k * .34, z, rx: k * .15, ry: k * .34, rz: k * .13, seg: 12, ring: 8, rough: .03, seed: sd, col: c }); /* the robe, one long fall of cloth */
  lump82(s, { x, y: g + k * .07, z, rx: k * .19, ry: k * .075, rz: k * .17, seg: 12, ring: 4, rough: .05, seed: sd + 1, col: c }); /* its hem spread on the plinth */
  if (o.mantle) lump82(s, { x: x - fx * k * .05, y: g + k * .46, z: z - fz * k * .05, rx: k * .16, ry: k * .34, rz: k * .12, seg: 10, ring: 5, rough: .04, seed: sd + 7, col: m });
  if (o.cape) lump82(s, { x: x - fx * k * .05, y: g + k * .66, z: z - fz * k * .05, rx: k * .17, ry: k * .12, rz: k * .12, seg: 9, ring: 4, rough: .2, seed: sd + 8, col: () => o.cape });
  lump82(s, { x, y: g + k * .7, z, rx: k * .09, ry: k * .08, rz: k * .07, seg: 8, ring: 4, rough: .04, seed: sd + 9, col: c });
  lump82(s, { x, y: g + k * .84, z, rx: k * .06, ry: k * .075, rz: k * .06, seg: 9, ring: 6, rough: .02, seed: sd + 10, col: sk });
  if (o.veil) lump82(s, { x: x - fx * k * .015, y: g + k * .875, z: z - fz * k * .015, rx: k * .07, ry: k * .07, rz: k * .07, seg: 9, ring: 5, rough: .03, seed: sd + 11, col: () => o.veil });
  if (o.wrap) lump82(s, { x, y: g + k * .92, z, rx: k * .068, ry: k * .05, rz: k * .066, seg: 9, ring: 4, rough: .1, seed: sd + 12, col: () => o.wrap });
  lump82(s, { x: x + fx * k * .13, y: g + k * .58, z: z + fz * k * .13, rx: k * .05, ry: k * .04, rz: k * .05, seg: 6, ring: 3, rough: .05, seed: sd + 13, col: sk }); /* hands held together at the front */
  lump82(s, { x: x + fx * k * .055, y: g + k * .835, z: z + fz * k * .055, rx: k * .012, ry: k * .018, rz: k * .012, seg: 5, ring: 3, rough: 0, seed: sd + 14, col: sk }); /* the nose: which way she looks */
  if (o.beads) for (let i = 0; i < 9; i++) { const a = i / 9 * 3.14; lump82(s, { x: x + fx * k * .14 + rx0 * Math.cos(a) * k * .06, y: g + k * (.56 - Math.sin(a) * .1), z: z + fz * k * .14 + rz0 * Math.cos(a) * k * .06, rx: k * .012, ry: k * .012, rz: k * .012, seg: 4, ring: 3, rough: 0, seed: sd + 20 + i, col: () => o.beads }); }
  if (o.shell) lump82(s, { x: x + fx * k * .15 + rx0 * k * .06, y: g + k * .55, z: z + fz * k * .15 + rz0 * k * .06, rx: k * .045, ry: k * .015, rz: k * .04, seg: 7, ring: 3, rough: .1, seed: sd + 30, col: () => [.93, .78, .7] }); }
function f118Flame(s, x, y, z, sd, big) { lump82(s, { x, y: y + (big ? .07 : .04), z, rx: big ? .05 : .025, ry: big ? .09 : .05, rz: big ? .05 : .025, seg: 6, ring: 4, rough: .2, seed: sd, col: () => F118_COL.flame }); }
function f118Mesh(sh) {
  const out = [], s = hsInto82(out), x = sh.x, z = sh.z, g = sh.y + 1, yw = sh.yaw || 0, /* faces the people who keep it */ sd = Math.round(x * 7 + z * 13) % 991;
  const P = (dx, dz) => [x + dz * Math.sin(yw) + dx * Math.cos(yw), z + dz * Math.cos(yw) - dx * Math.sin(yw)];
  const L = (dx, dz, dy, o) => { const [px, pz] = P(dx, dz); lump82(s, Object.assign({ x: px, y: g + dy, z: pz, seg: 8, ring: 4, rough: .1, seed: sd + (o.k || 0) }, o)); };
  const Cy = (dx, dz, r, y0, y1, col) => { const [px, pz] = P(dx, dz); cyl81(out, px, pz, r, g + y0, g + y1, 10, col); };
  const stone = (dx, dz, dy, rx, ry, rz, k) => L(dx, dz, dy, { rx, ry, rz, rough: .3, k, col: stoneCol82(BASALT82[k % BASALT82.length], sd + k, .3) });
  const mask = P118.law && P118.law.faith === 'forced' && FAITH118[sh.g] && FAITH118[sh.g].mask;
  switch (sh.g) {
    case 'keilan': stone(0, 0, .2, .42, .2, .3, 1); L(0, 0, .45, { rx: .17, ry: .07, rz: .17, k: 2, col: () => F118_COL.dark }); L(0, 0, .5, { rx: .11, ry: .02, rz: .11, k: 3, col: () => [.8, .35, .12] }); /* smoke bowl, embers */
      Cy(.55, -.1, .03, 0, .9, F118_COL.wood); L(.55, -.1, .95, { rx: .07, ry: .045, rz: .07, k: 4, col: () => F118_COL.clay }); f118Flame(s, ...P(.55, -.1).slice(0, 1), g + .99, P(.55, -.1)[1], sd + 5); /* Kaisola, the night lamp */
      for (let i = 0; i < 5; i++) stone(-.5 + (i % 2) * .12, .25 - i * .1, .06 + Math.floor(i / 2) * .08, .09, .06, .08, 6 + i); /* the fed stones */ break;
    case 'kastila': stone(0, 0, .1, .6, .1, .6, 1); stone(0, 0, .26, .42, .08, .42, 2); Cy(0, 0, .06, .3, 2.0, F118_COL.wood);
      { const [ax, az] = P(0, 0); lump82(s, { x: ax, y: g + 1.62, z: az, rx: .42, ry: .05, rz: .05, yaw: -yw, seg: 6, ring: 3, rough: .05, seed: sd + 3, col: () => F118_COL.wood }); }
      L(0, .14, .75, { rx: .14, ry: .2, rz: .08, k: 4, col: () => [.62, .58, .52] }); f118Fig(s, ...[P(0, .2)[0]], g + .6, P(0, .2)[1], .3, { robe: [.85, .82, .75], mantle: F118_COL.blue, skin: [.86, .74, .62] }, sd + 40, yw);
      for (let i = 0; i < 4; i++) L(-.3 + i * .2, .45, .33, { rx: .05, ry: .05, rz: .05, k: 50 + i, col: () => [.85, .3 + i * .1, .3] }); /* flowers at the step */ break;
    case 'ndasaro': Cy(0, 0, .08, 0, 1.0, F118_COL.dark); for (const sx of [-1, 1]) { const [fx, fz] = P(sx * .14, 0); lump82(s, { x: fx, y: g + 1.18, z: fz, rx: .035, ry: .22, rz: .035, seg: 6, ring: 3, rough: .1, seed: sd + 3 + sx, col: () => F118_COL.dark }); }
      L(0, .02, 1.14, { rx: .14, ry: .09, rz: .14, k: 6, col: () => [.66, .45, .2] }); /* the calabash of millet-water in the fork */
      for (const sx of [-1, 1]) blade82(s, { p: (([hx, hz]) => [hx, g + 1.36, hz])(P(sx * .17, 0)), d: nrm82([sx * .6, .7, 0]), len: .3, w: .04, droop: -.4, seg: 4, c0: F118_COL.bone, c1: [.95, .92, .85] }); /* Kemba's horns */
      L(.5, .15, .2, { rx: .2, ry: .22, rz: .2, k: 9, col: () => F118_COL.clay }); L(.5, .15, .45, { rx: .08, ry: .05, rz: .08, k: 10, col: () => F118_COL.clay }); /* Saroma's water jar */
      L(-.4, .3, .03, { rx: .25, ry: .02, rz: .2, k: 11, col: () => [.56, .5, .36] }); /* the threshold, swept and wetted */ break;
    case 'talowe': L(0, .2, .2, { rx: .2, ry: .24, rz: .2, k: 1, rough: .25, col: () => F118_COL.late }); L(0, .2, .44, { rx: .12, ry: .1, rz: .12, k: 2, col: () => F118_COL.late }); /* Fàyi, laterite */
      for (const sx of [-1, 1]) L(sx * .05, .31, .46, { rx: .025, ry: .014, rz: .012, k: 3 + sx, col: () => F118_COL.cowrie }); /* cowrie eyes */
      blade82(s, { p: [P(0, .15)[0], g + .54, P(0, .15)[1]], d: nrm82([0, 1, -.2]), len: .3, w: .05, droop: .2, seg: 3, c0: [.8, .15, .12], c1: [.95, .9, .85] }); /* the feather */
      Cy(-.6, -.1, .025, 0, 1.4, F118_COL.wood); for (const sx of [-1, 1]) { const [hx, hz] = P(-.6 + sx * .11, -.1); lump82(s, { x: hx, y: g + 1.38, z: hz, rx: .1, ry: .07, rz: .02, yaw: -yw, seg: 6, ring: 3, rough: .05, seed: sd + 20 + sx, col: () => [.6, .5, .32] }); } /* Lùnde's double axe */
      stone(.6, 0, .08, .26, .07, .2, 30); for (let i = 0; i < 3; i++) L(.5 + i * .1, 0, .18, { rx: .025, ry: .02, rz: .12, k: 31 + i, col: () => F118_COL.iron }); /* Ekóro's iron */
      Cy(.2, -.55, .02, 0, 1.2, F118_COL.wood); blade82(s, { p: [P(.2, -.55)[0], g + 1.18, P(.2, -.55)[1]], d: nrm82([.3, -.3, .2]), len: .5, w: .22, droop: .9, seg: 4, c0: F118_COL.white, c1: [.97, .97, .95] }); /* white cloth for Osàme */ break;
    case 'hirombe': Cy(0, 0, .1, 0, 1.25, F118_COL.dark); for (let i = 0; i < 4; i++) L(0, 0, .3 + i * .22, { rx: .115, ry: .025, rz: .115, k: i, col: () => [.3, .2, .13] }); /* carved rings */
      f118Fig(s, x, g + 1.25, z, .42, { robe: F118_COL.dark, skin: [.26, .17, .11] }, sd + 40, yw); /* the grandparent, seated on top */
      for (let i = 0; i < 6; i++) blade82(s, { p: [P(.12, .05)[0], g + .95, P(.12, .05)[1]], d: nrm82([.15 + i * .03, -1, .05 * i]), len: .45, w: .03, droop: .1, seg: 3, c0: F118_COL.rice, c1: [.82, .66, .32] }); /* red rice for Hilu */
      for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) L(-.12 + j * .24, .1, .9 - i * .08, { rx: .02, ry: .02, rz: .02, k: 60 + j * 6 + i, col: () => F118_COL.cowrie }); /* shell strings */ break;
    case 'bigbaka': Cy(0, 0, .11, 0, 1.3, F118_COL.dark); L(0, .09, 1.15, { rx: .09, ry: .1, rz: .05, k: 1, col: () => [.3, .2, .14] }); for (const sx of [-1, 1]) L(sx * .035, .14, 1.18, { rx: .015, ry: .01, rz: .01, k: 2 + sx, col: () => F118_COL.cowrie });
      for (let i = 0; i < 3; i++) blade82(s, { p: [P(0, 0)[0], g + 1.32, P(0, 0)[1]], d: nrm82([Math.cos(i * 2.1) * .5, -.4, Math.sin(i * 2.1) * .5]), len: .75, w: .26, droop: .9, seg: 4, c0: F118_COL.blue, c1: [.28, .4, .72] }); /* the blue cloth */
      L(0, .45, .07, { rx: .18, ry: .07, rz: .18, k: 9, col: () => F118_COL.clay }); L(0, .45, .12, { rx: .13, ry: .01, rz: .13, k: 10, col: () => [.78, .74, .6] }); /* grain-water */
      L(-.55, .2, .14, { rx: .14, ry: .16, rz: .14, k: 12, rough: .25, col: () => F118_COL.late }); for (const sx of [-1, 1]) L(-.55 + sx * .04, .32, .2, { rx: .02, ry: .012, rz: .01, k: 13 + sx, col: () => F118_COL.cowrie }); /* Fàyi beside her */ break;
    case 'ladino': for (const [dx, dz] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) Cy(dx, dz, .04, 0, 1.4, F118_COL.wood); L(0, 0, 1.47, { rx: .62, ry: .08, rz: .5, k: 1, col: () => [.62, .32, .22] }); L(0, 0, 1.56, { rx: .45, ry: .06, rz: .36, k: 2, col: () => [.58, .3, .2] }); /* tiled roof */
      L(0, -.05, .55, { rx: .38, ry: .05, rz: .26, k: 3, col: () => F118_COL.wood }); f118Fig(s, P(0, -.05)[0], g + .6, P(0, -.05)[1], .62, { robe: [.4, .16, .14], mantle: F118_COL.blue, skin: [.27, .17, .11], veil: [.85, .82, .74], shell: 1 }, sd + 40, yw);
      for (const sx of [-1, 1]) { Cy(sx * .25, .12, .022, .6, .78, F118_COL.white); const [cx, cz] = P(sx * .25, .12); f118Flame(s, cx, g + .78, cz, sd + 50 + sx); } break;
    case 'nasi': stone(0, 0, .18, .38, .2, .32, 1); for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; L(Math.sin(a) * .16, Math.cos(a) * .16 - .05, .44, { rx: .05, ry: .025, rz: .17, yaw: -yw + a, k: 10 + i, col: () => [.92, .82, .72] }); } /* the great shell */
      L(0, 0, .44, { rx: .12, ry: .03, rz: .1, k: 20, col: () => [.3, .22, .15] }); { const [fx, fz] = P(0, 0); f118Flame(s, fx, g + .45, fz, sd + 21, 1); }
      L(.3, .2, .38, { rx: .03, ry: .015, rz: .02, k: 22, col: () => F118_COL.cowrie }); break;
    case 'keistila': stone(0, -.1, .45, .4, .45, .1, 1); stone(-.32, .05, .4, .08, .4, .2, 2); stone(.32, .05, .4, .08, .4, .2, 3); stone(0, .05, .88, .44, .07, .26, 4); stone(0, .05, .05, .4, .05, .26, 5); /* the hearth-niche */
      L(0, .05, .14, { rx: .22, ry: .05, rz: .14, k: 6, col: () => F118_COL.ash }); f118Fig(s, P(0, .02)[0], g + .14, P(0, .02)[1], .5, { robe: [.84, .8, .72], mantle: [.48, .54, .64], skin: [.7, .58, .46], veil: [.86, .84, .78] }, sd + 40, yw);
      { Cy(.16, .2, .02, .14, .3, F118_COL.white); const [cx, cz] = P(.16, .2); f118Flame(s, cx, g + .3, cz, sd + 50); } break;
    case 'meiskeila': stone(0, 0, .14, .5, .14, .5, 1); stone(0, 0, .36, .36, .1, .36, 2);
      f118Fig(s, x, g + .45, z, 1.45, { robe: [.86, .82, .74], mantle: F118_COL.blue, cape: F118_COL.hide, skin: [.43, .29, .19], wrap: [.62, .26, .14], beads: [.5, .22, .12] }, sd + 40, yw);
      for (let i = -1; i <= 1; i++) { L(i * .38, .72, .07, { rx: .12, ry: .06, rz: .12, k: 60 + i, col: () => F118_COL.clay }); const [fx, fz] = P(i * .38, .72); f118Flame(s, fx, g + .12, fz, sd + 70 + i, 1); } /* three fires: hearth, camp, candle */ break; }
  if (mask && ['ndasaro', 'talowe', 'hirombe', 'bigbaka'].includes(sh.g)) { Cy(.28, .3, .018, 0, .55, F118_COL.wood); const [mx, mz] = P(.28, .3); lump82(s, { x: mx, y: g + .45, z: mz, rx: .12, ry: .018, rz: .018, yaw: -yw, seg: 5, ring: 3, rough: .05, seed: sd + 90, col: () => F118_COL.wood }); } /* a little cross tied on for the friar's eyes */
  return out; }
let F118_V = 4;
function f118Slots() {
  const F = f118S(), out = [], forced = P118.law && P118.law.faith === 'forced' ? 1 : 0;
  F.shrines.forEach((sh, i) => { const sig = 'f118:' + F118_V + ':' + sh.key + ':' + sh.x + ':' + sh.z + ':' + forced; /* the version keeps the drawn mesh in step with the code */ if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, f118Mesh(sh)); } catch (err) { p118Err(err, 'shrine mesh'); return; } }
    out.push({ sig, lot: { id: 118700 + i, x: Math.floor(sh.x) - 3, z: Math.floor(sh.z) - 3, W: 6, D: 6, rot: 0, y: sh.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells: [] }); });
  return out; }
HH.on('valeSkins63:filter', function (r) { try { if (!running || !P118.faith || !P118.faith.shrines.length || !f118On()) return r; const f = f118Slots(); return f.length ? f.concat(r || []) : r; } catch (err) { p118Err(err, 'shrine skins'); return r; } }, { id: 'valeSkins63@peoples118-faith', owner: 'claudeA', stage: 'valeSkins63#peoples118', order: 131 });
/* ---------- who do you pray to? ---------- */
function f118Panel(e) {
  const g = f118Group(e), D = FAITH118[g]; if (!D) return; const F = f118S(), forced = P118.law && P118.law.faith === 'forced' && D.mask && p118Held(e);
  let body = '<p><i>' + htmlText67('"' + D.say + '"') + '</i></p>' + D.gods.map(([n, t]) => '<div class="note"><b>' + htmlText67(n) + '</b><p>' + htmlText67(t) + '</p></div>').join('');
  if (D.mask && P118.law && P118.law.faith === 'forced') body += '<div class="note"><b>In front of the friar</b><p>' + htmlText67(D.mask.map(([a, b]) => a + ' wears ' + b).join('; ') + '.') + '</p></div>';
  if (D.isNew && F.findText && F.findText[g]) body += '<div class="note"><b>How she was found</b><p>' + htmlText67(F.findText[g]) + '</p></div>';
  const sh = F.shrines.find(s => s.g === g); body += '<p class="small">' + htmlText67(sh ? D.name + ': ' + D.line : 'They have no shrine on the island yet.') + '</p>';
  panel70(p118First(e) + ' · who ' + (forced ? 'they really pray to' : 'they pray to'), body, [['f118show', sh ? 'Show me the shrine' : 'Done', () => { closePanel(); if (sh) { try { setMarker && setMarker(sh.x, sh.z, D.name); } catch (_) {} p118Toast(D.name + ' is ' + Math.round(Math.hypot(sh.x - P.x, sh.z - P.z)) + ' paces away.'); } }], ['f118back', 'Done', closePanel]]); }
HH.on('actionsFor:filter', function (a) {
  try { const e = tgtEnt; if (!Array.isArray(a) || !e || !e.v || e.dead || !f118On() || (e.v.age ?? 30) < 6) return a; const g = f118Group(e); if (!FAITH118[g]) return a;
    a.push({ n: 'Who do you pray to?', ic: '', fn: () => { try { if (CINE69.scene) endStoryScene69(false); } catch (_) {} setTimeout(() => f118Panel(e), 60); } }); } catch (err) { p118Err(err, 'faith acts'); } return a;
}, { id: 'actionsFor@peoples118-faith', owner: 'claudeA', order: 122 });
/* walk up to a shrine: what it is; leave an offering the way its people do */
function f118Offer(sh) { const D = FAITH118[sh.g], F = f118S(); if (F.offered && F.offered[sh.key] === dayCount) { p118Toast('You already left something here today.'); return; }
  (F.offered ||= {})[sh.key] = dayCount; const ppl = villagers().filter(o => f118Group(o) === sh.g && Math.hypot(o.x - sh.x, o.z - sh.z) < 40);
  for (const o of ppl.slice(0, 6)) { try { addFriend(o, 1); } catch (_) {} } const w = ppl.find(o => !o.dead); if (w) { P118.inSay = 1; try { npcSay(w, '\u0001' + D.say, 3200); } finally { P118.inSay = 0; } }
  if (['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'keilan', 'nasi'].includes(sh.g)) { try { addStandings({ crown: -1 }, 'offerings at a heathen shrine', { public: false }); } catch (_) {} }
  p118Toast('You leave an offering at ' + D.name + '.' + (ppl.length ? ' ' + D.label[0].toUpperCase() + D.label.slice(1) + ' nearby see it.' : '')); closePanel(); }
HH.on('tick:after', function () {
  try { if (mix118On() && P118.mixOpen == null) mix118Open(); if (!f118On()) return; const now = performance.now() / 1000, F = f118S();
    if (now - (F._t || 0) > 6) { F._t = now; f118Plan(); }
    if (F.day !== dayCount) { F.day = dayCount; for (const g in F.found) { const d0 = F.found[g]; if (dayCount > d0 && (dayCount - d0) % 28 === 0) { p118Log(FAITH118_DAYS[g] || ''); try { crier(FAITH118_DAYS[g]); } catch (_) {}
          try { const Q = HH.drums118 && HH.drums118.S(); if (Q && ['bigbaka', 'ladino', 'nasi', 'meiskeila'].includes(g)) for (const k of ['forest', 'quarters', 'held']) Q.joy[k] = dayCount; } catch (_) {} } } }
    const near = !P.flying && F.shrines.find(s => Math.hypot(s.x - P.x, s.z - P.z) < 2.6); if (near && F._near !== near.key) { F._near = near.key; const D = FAITH118[near.g];
      const first1193 = !F.seen[near.key]; if (first1193) { F.seen[near.key] = dayCount; p118Toast(D.name + '. ' + D.line, 6500); }
      try { if (first1193 && !document.querySelector('#screen .panel') && Math.hypot(P.vx || 0, P.vz || 0) < 1.5) panel70(D.name, '<p>' + htmlText67(D.line) + '</p><p class="small">' + htmlText67('Kept by ' + D.label + '. ' + D.gods.map(q => q[0]).join(', ') + '.') + '</p>', [['f118offer', 'Leave an offering', () => f118Offer(near)], ['f118leave', 'Leave it be', closePanel]]); } catch (_) {} }
    if (!near) F._near = null;
  } catch (err) { p118Err(err, 'faith'); }
}, { id: 'claudeA-p118-faith', owner: 'claudeA', order: 123 });

/* ---------- 16. lines, race and calidad (v118.3) ----------
   Everyone carries a line from the day the game starts: how much of them is Castilian, island (Keilan) and mainland, worked out from
   their parents and passed to their children, so mixed people exist because their parents did. Race acts from the start as the
   settlers' raw prejudice. In the heir's time the Crown puts a word on it. The words are Castilian and invented for the game, built the
   way the period's scribes built theirs (colour and farm words, as the real records wrote loro, membrillo cocho, color quebrado):
   they are the categories people were put in, never what the Originals or the enslaved call themselves. Standing is then calidad:
   race weighed with culture and class, as in colonial Spanish America. 1449, a generation before the 1495 landing, is the year of Toledo's
   Sentencia-Estatuto, the first statute to bar people by their blood. */
const CAL118 = {
  cepa: { step: 6, word: 'cepa limpia', en: 'clean stock: Castilian on every side, of Old Christians' },
  injerto: { step: 5, word: 'injerto', en: 'a graft: Castilian stock on an island root (Keilan and Castilian lines)' },
  quebrado: { step: 4, word: 'quebrado', en: 'broken colour: island, Castilian and mainland lines at once' },
  membrillo: { step: 3, word: 'membrillo', en: 'quince-coloured: Castilian and mainland lines' },
  tostado: { step: 2.5, word: 'tostado', en: 'toasted: what the book writes a free tizón who lives as a Castilian' },
  cenizo: { step: 2, word: 'cenizo', en: 'ash-coloured: the scribes\' word for the Originals of Valle de la Ceniza' },
  brasa: { step: 1.5, word: 'brasa', en: 'a live coal, ash and ember together: Keilan and mainland lines' },
  tizon: { step: 1, word: 'tizón', en: 'a burnt brand: the scribes\' word for the mainland peoples, free or held' } };
const C118_JOB = { priest: .9, scribe: .8, merchant: .8, master: .75, teacher: .7, constable: .7, warden: .7, trader: .65, smith: .6, miller: .6, shopkeeper: .6, healer: .55, tailor: .5, tanner: .45, stone: .45, guard: .45, tapster: .4, nursemaid: .3, wood: .3, student: .3 };
const C118_OFFICE = ['constable', 'warden', 'guard', 'scribe', 'teacher', 'priest', 'master'];
function c118Heir() { try { return idn118Gen() >= 3; } catch (_) { return false; } } /* the third generation on: harsher still */
/* ---- the line: Castilian (k), island (i), mainland (m), from the parents ---- */
function l118Seed(e) {
  if (e === 'player' || e === P) { const o = P118.heirOrigin || ''; if (o === 'keilan') return { k: 0, i: 1, m: 0 }; if (o.startsWith('nasi')) return { k: 0, i: .5, m: .5 }; if (o.startsWith('main')) return { k: 0, i: 0, m: 1 }; return { k: 1, i: 0, m: 0 }; }
  const R = p118Of(e); if (R && (R.people || ['ndasaro', 'talowe', 'hirombe'].includes(R.origin))) { const p = R.people; if (p === 'nasi') return { k: 0, i: .5, m: .5 }; if (p === 'meiskeila' || p === 'keistila-main') return { k: .25, i: .25, m: .5 }; return { k: 0, i: 0, m: 1 }; }
  if (idn118IsOrig(e)) return { k: 0, i: 1, m: 0 }; const I = idn118Of(e); if (I && I.born === 'keistila') return { k: .5, i: .5, m: 0 }; if (I && I.lean <= -35) return { k: 0, i: 1, m: 0 }; return { k: 1, i: 0, m: 0 }; }
function l118Of(x, depth) {
  if (x === 'player' || x === P) { let d = null; try { d = playerDNA(); } catch (_) {} if (d && d.line118 && !P118.heirOrigin) return d.line118; const L = d && d.line118 && P118.heirOrigin === 'settler' ? d.line118 : l118Seed('player'); if (d) d.line118 = L; return L; }
  if (!x || !x.v) return { k: 1, i: 0, m: 0 }; const d = x.v.dna || (x.v.dna = {}); if (d.line118) return d.line118; let L = null;
  if ((depth || 0) < 6) { try { const { mom, dad } = idn118Parents(x); if (mom && dad) { const a = l118Of(mom, (depth || 0) + 1), b = l118Of(dad, (depth || 0) + 1); L = { k: (a.k + b.k) / 2, i: (a.i + b.i) / 2, m: (a.m + b.m) / 2 }; } } catch (_) {} }
  if (!L) L = l118Seed(x); d.line118 = { k: +L.k.toFixed(3), i: +L.i.toFixed(3), m: +L.m.toFixed(3) }; return d.line118; }
function l118Race(L) { const has = v => (v || 0) >= .12, K = has(L.k), I = has(L.i), M = has(L.m);
  return K && I && M ? 'quebrado' : K && M ? 'membrillo' : K && I ? 'injerto' : I && M ? 'brasa' : M ? 'tizon' : I ? 'cenizo' : 'cepa'; }
function c118Race(e) { return l118Race(l118Of(e === P ? 'player' : e)); }

/* every mix shows in the child: skin from both parents (the DNA mixer reads the old skin scale, so a parent given a colour of their own was being lost) */
function l118Babies() {
  for (const e of villagers()) { if (!e.v || e.dead || (e.v.age ?? 30) >= 1.2) continue; const dn = e.v.dna; if (!dn || dn.skinRGB || dn.blend118) continue; dn.blend118 = 1;
    let mom = null, dad = null; try { ({ mom, dad } = idn118Parents(e)); } catch (_) {} if (!mom || !dad) continue;
    const col = p => { const d = p === 'player' ? playerDNA() : p.v && p.v.dna; return d ? (d.skinRGB ? { c: d.skinRGB, own: 1 } : (typeof skinCol === 'function' ? { c: skinCol(d), own: 0 } : null)) : null; };
    const a = col(mom), b = col(dad); if (!a || !b || (!a.own && !b.own)) continue; const j = (p118H(dn.uid + 'sk2') % 100) / 100 * .08 - .04;
    dn.skinRGB = [0, 1, 2].map(i => +Math.min(1, (a.c[i] + b.c[i]) / 2 * (1 + j)).toFixed(3)); dn._v = (dn._v || 0) + 1;
    try { const coiled = ['afro', 'coils', 'twists', 'plaits']; const hs = [mom, dad].map(p => ((p === 'player' ? playerDNA() : p.v.dna) || {}).hair).filter(Boolean); const c = hs.find(h => coiled.includes(h.style)); if (c && hs.length === 2 && p118H(dn.uid + 'hc') % 10 < 6) { dn.hair = Object.assign(dn.hair || {}, { style: c.style, col: 0 }); } } catch (_) {} } }
/* ---- culture and class ---- */
function c118Culture(e) {
  if (e === 'player' || e === P) { try { return Math.max(0, Math.min(1, (idn118Lean('player') + 100) / 200)); } catch (_) { return .9; } }
  const R0 = p118Of(e), R = R0 && (R0.people || ['ndasaro', 'talowe', 'hirombe'].includes(R0.origin)) ? R0 : null; let c;
  if (R) { const p = R.people; c = p === 'ladino' ? .62 : (p === 'meiskeila' || p === 'keistila-main') ? .48 : p === 'nasi' ? .1 : R.bigbaka ? .2 : .05; if (P118.law && P118.law.faith === 'forced' && p118Held(e)) c += .1; const I = e.v.idn118; if (I && typeof I.lean === 'number' && p !== 'nasi') c = c * .6 + (I.lean + 100) / 200 * .4; }
  else if (idn118IsOrig(e)) { const I = e.v.idn118; c = I && typeof I.lean === 'number' ? Math.max(0, (I.lean + 100) / 200) * .85 : .05; }
  else { const I = idn118Of(e); c = I && typeof I.lean === 'number' ? (I.lean + 100) / 200 : .9; }
  return Math.max(0, Math.min(1, c)); }
function c118Class(e) {
  if (e === 'player' || e === P) { let r = 0; try { const rec = city112().person(pid112(P)); r = rec && rec.rank != null ? rec.rank : 1; } catch (_) {} return Math.max(0, Math.min(1, .35 + r * .12 + Math.min(.3, (P.gold || 0) / 600))); }
  if (p118Held(e)) return 0; let c = .2; const j = e.v.job && e.v.job.k; if (j) c = Math.max(c, C118_JOB[j] ?? Math.min(.5, .2 + ((JOBS[j] || {}).pay || 4) / 30));
  if (e.v.home != null) c += .1; if (e.v.post118 || e.v.overseer118) c += .1; try { const rec = city112().person(pid112(e)); if (rec && rec.rank != null) c += Math.max(-.1, Math.min(.2, rec.rank * .07)); } catch (_) {}
  return Math.max(0, Math.min(1, c)); }
/* the word in the book: money and a Castilian life can lighten it one step (from the third generation, only with more of both) */
function c118Written(race, cu, cl) { const need = c118Heir() ? .78 : .65; if (cu < .7 || cl < need) return race;
  return { injerto: 'cepa', quebrado: 'injerto', membrillo: 'quebrado', tizon: 'tostado', cenizo: 'injerto', brasa: 'membrillo' }[race] || race; }
function c118Of(e) { const race = c118Race(e), cu = c118Culture(e), cl = c118Class(e), w = c118Written(race, cu, cl), score = Math.round(CAL118[w].step / 6 * 50 + cu * 25 + cl * 25);
  return { race, written: w, culture: cu, cls: cl, score, line: l118Of(e === P ? 'player' : e), held: e !== 'player' && e !== P && p118Held(e) }; }
function c118Step(e) { const pl = e === P || e === 'player'; const k = pl ? (f118On() ? c118Of('player').written : c118Race('player')) : (f118On() && e.v.written118) || c118Race(e); return CAL118[k].step; }
/* who holds it against others: in the founder's time only settlers who live as Castilians; in the heir's time also the Castilian-raised mixed */
function c118Enforcer(e) { if (!e || !e.v || e.dead || (e.v.age ?? 30) < 14 || p118Held(e) || idn118IsOrig(e)) return false; const r = c118Race(e), cu = c118Culture(e);
  if (r === 'cepa') return cu >= .5; if (!f118On()) return false; if (['injerto', 'membrillo', 'quebrado'].includes(r) || (p118Of(e) || {}).people === 'ladino') return cu >= .6 || (e.v.zeal118 || 0) >= 55; return false; }
function c118Scoffer(e) { if (!e || !e.v || e.dead) return false; const R = p118Of(e) || {}; return idn118IsOrig(e) || p118Held(e) || ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'nasi'].includes(R.people) || !!R.bigbaka; }
function c118Gap(by, to) { try { return c118Step(by) - c118Step(to); } catch (_) { return 0; } }
const C118_SAY = {
  raw: ['Keep your island hands off the well.', 'Boat people at the front? Back of the line.', 'My mother warned me about islanders.', 'Look at the colour of you. Stand over there.', 'Not at my table.'],
  enforce: ['Keep to your side of the lane. A {race} does not walk before a Christian.', 'The book says {race}. The book is the Crown.', 'Brocade on a {race}? The watch will hear of it.', 'Blood tells. Ask Toledo.', 'A {race} at the front of the Mass? Back, behind the settlers.', 'The law may change. Blood does not.'],
  mixed: ['I wear the Castilian cut and I go to Mass. Do not call me by my mother\'s hearth.', 'I am written {mine}. You are written {race}. That is the whole difference, and it is enough.', 'My grandmother was an islander. I am not.'],
  keilan: ['{race}. The friar has a word for the colour of my skin and none for my name.', 'Halu has no colour words for anyone.', 'You measure people like cloth.', 'You came on a boat and tell us where to stand on our own island.'],
  main: ['Your book cannot spell my name, but it can spell my skin.', 'In Asunde we were weavers and kings. Here the book writes {race} and nothing else.', 'Ma Osaro does not read your book.', 'Your people bought us. Now you complain that we stand near you.'],
  nasi: ['My mother is Keilan and my father Tálowe. Which of them should stand over there?', '{race}, they write: ash and ember. My mother was Keilan and my father Tálowe. I have names for both of them, and that word is neither.'] };
function c118Line(k, e, t) { let L = C118_SAY[k]; if (!f118On()) { const L2 = L.filter(s => !s.includes('{race}') && !s.includes('{mine}')); if (L2.length) L = L2; } /* no Crown words before the heir's time */ const s = L[p118H((e.v.name || '') + dayCount + k + (t ? t.v ? t.v.name : 'p' : '')) % L.length];
  const tw = t ? (t === P ? (f118On() ? c118Of('player').written : c118Race('player')) : (t.v.written118 || c118Race(t))) : 'cenizo', ew = e.v.written118 || c118Race(e);
  return s.replace('{race}', CAL118[k === 'keilan' || k === 'main' || k === 'nasi' ? ew : tw].word).replace('{race}', CAL118[tw].word).replace('{mine}', CAL118[ew].word); }
function c118Opinion(e) { const R = p118Of(e) || {}, C = e.v.written118 || c118Of(e).written, w = CAL118[C].word, W = w[0].toUpperCase() + w.slice(1);
  if (c118Enforcer(e)) return C === 'cepa' ? 'Cepa limpia, of Old Christians. My grandfather could have sworn to it in Toledo, and I will swear to it here.' : W + ', the book says. I live as a Castilian, and the book will catch up with me.';
  if (idn118IsOrig(e)) return 'The friar writes ' + w + '. That is a Castilian word for a Castilian list. We are Keilan, and we have names you have not earned.';
  if (R.people === 'nasi') return C118_SAY.nasi[1].replace('{race}', W); if (p118Held(e) || ['ndasaro', 'talowe', 'hirombe'].includes(R.origin)) return W + '. That is what they put me under. In my own country I had a town, a guild and a name. Write those down.';
  if (C === 'injerto') return 'They write me injerto, like a cutting on a vine. My mother calls me tavikeila. Only one of those is mine.'; return W + '. It is what the friar writes. It is not what I am.'; }
function c118Panel(e) {
  const o = c118Of(e), C = CAL118[o.written], rec = (() => { try { return city112().person(pid112(e)); } catch (_) { return null; } })(); const bar = v => '<span style="display:inline-block;width:' + Math.round(v * 100) + 'px;height:6px;background:#c9a24a;border-radius:3px"></span>';
  const L = o.line, part = (v, n) => v >= .05 ? Math.round(v * 100) + '% ' + n : null, lineTxt = [part(L.k, 'Castilian'), part(L.i, 'island'), part(L.m, 'mainland')].filter(Boolean).join(', ');
  const body = '<p><i>' + htmlText67('"' + c118Opinion(e) + '"') + '</i></p>' +
    '<div class="note"><b>' + htmlText67('The Crown writes: ' + C.word) + '</b><p>' + htmlText67(C.en + '. A Castilian category in the friar\'s book, not who anyone is.' + (o.written !== o.race ? ' By line the book would say ' + CAL118[o.race].word + '; money and a Castilian life have lightened the word.' : '')) + '</p></div>' +
    '<div class="note"><b>Calidad ' + o.score + ' / 100</b><p>' + htmlText67('Race ') + bar(CAL118[o.race].step / 6) + '<br>' + htmlText67('Culture (speech, dress, the Mass) ') + bar(o.culture) + '<br>' + htmlText67('Class (free, work, house, rank, money) ') + bar(o.cls) + '</p></div>' +
    '<p class="small">' + htmlText67('Line: ' + lineTxt + '. ' + (rec && rec.rank != null ? 'Rank in the Crown\'s book: ' + rec.rank + '. ' : 'Outside the Crown\'s ranks. ') + (o.held ? 'Held people have no class the Crown counts.' : '')) + '</p>';
  panel70(p118First(e) + ' · what the Crown writes', body, [['c118back', 'Done', closePanel]]); }
HH.on('actionsFor:filter', function (a) {
  try { const e = tgtEnt; if (!Array.isArray(a) || !e || !e.v || e.dead || !f118On() || (e.v.age ?? 30) < 8) return a; a.push({ n: 'What does the Crown write you?', ic: '', fn: () => { try { if (CINE69.scene) endStoryScene69(false); } catch (_) {} setTimeout(() => c118Panel(e), 60); } }); } catch (err) { p118Err(err, 'calidad acts'); } return a;
}, { id: 'actionsFor@peoples118-calidad', owner: 'claudeA', order: 123 });
/* ---- daily: lines for everyone (always); in the heir's time the Crown's word, calidad and the rank ---- */
function c118Daily() {
  try { l118Babies(); } catch (err) { p118Err(err, 'blend babies'); } for (const e of villagers()) { try { l118Of(e); } catch (_) {} } try { l118Of('player'); } catch (_) {}
  const Q = (P118.calidad ||= { log: {}, petDay: -9, fineDay: -9 }); if (!f118On()) return; let C = null; try { C = city112(); } catch (_) {} const heir = c118Heir();
  for (const e of villagers()) { if (!e.v || e.dead) continue; let o; try { o = c118Of(e); } catch (_) { continue; } const was = e.v.written118; e.v.race118 = o.race; e.v.written118 = o.written; e.v.cal118s = o.score;
    if (was && CAL118[was] && was !== o.written && !Q.log[e.v.name + o.written]) { Q.log[e.v.name + o.written] = dayCount; p118Log(CAL118[o.written].step > CAL118[was].step ? 'The friar\'s book now writes ' + e.v.name + ' ' + CAL118[o.written].word + ', not ' + CAL118[was].word + '. Money and a Castilian life will do that.' : e.v.name + ' is written ' + CAL118[o.written].word + ' again.'); }
    if (!C) continue; const pid = pid112(e), rec = C.person(pid); if (!rec || rec.rank == null) continue; const L = (e.v.cal118 ||= { lc: 0, nat: 0, mn: 0, ln: 0 });
    const want = { lc: o.race !== 'cepa' && o.culture >= .7 ? 1 : 0, nat: o.race === 'cepa' && o.culture <= .3 ? 1 : 0, mn: o.cls >= .6 ? 1 : 0, ln: ['settlers', 'crew', 'soldiers', 'soldierFamily'].includes(rec.group) && o.written !== 'cepa' ? 1 : 0 };
    const val = { lc: .5, nat: -.5, mn: .5, ln: -.5 }, why = { lc: 'lives as a Castilian', nat: 'lives like the islanders', mn: 'a person of means and good work', ln: 'the book notes a line that is not cepa limpia' };
    for (const k in want) if (want[k] !== (L[k] || 0)) { try { C.adjustRank(pid, (want[k] ? 1 : -1) * val[k], 'cal118:' + pid + ':' + k + ':' + want[k] + ':' + dayCount, dayCount, (want[k] ? '' : 'no longer: ') + why[k]); L[k] = want[k]; } catch (_) {} } }
  const enf = villagers().filter(c118Enforcer);
  if (enf.length && dayCount - Q.fineDay >= 7) { const t = villagers().find(e => !e.dead && !p118Held(e) && (e.v.age ?? 30) >= 14 && ['injerto', 'quebrado', 'membrillo', 'tostado'].includes(e.v.written118) && ((idn118Of(e) || {}).lean ?? 0) < 35 && Q.fined !== e.v.name);
    const higher = t ? enf.filter(o => CAL118[o.v.written118 || 'cepa'].step > CAL118[t.v.written118].step) : []; /* only someone written higher polices a person's dress */
    if (t && higher.length) { Q.fineDay = dayCount; Q.fined = t.v.name; const by = higher[p118H(t.v.name + dayCount) % higher.length]; t.v.mood = Math.max(0, (t.v.mood ?? 50) - 10);
      const casta = (() => { try { return (C && C.laws && C.laws().casta) || 'kept'; } catch (_) { return 'kept'; } })(); const her = (() => { try { return sexOf(t) === 'f'; } catch (_) { return true; } })();
      p118Log(by.v.name + ' had the watch fine ' + t.v.name + ' for wearing brocade above ' + (her ? 'her' : 'his') + ' calidad (written ' + CAL118[t.v.written118].word + ').' + (casta === 'abolished' ? ' The casta law is gone; they fined ' + (her ? 'her' : 'him') + ' anyway.' : ''));
      try { crier('The watch fined ' + t.v.name + ' for brocade.'); } catch (_) {} Q.openFine = { who: t.v.name, by: by.v.name, day: dayCount, her }; } }
  if (enf.length >= 2 && dayCount - Q.petDay >= (heir ? 5 : 7)) { const t = villagers().find(e => !e.dead && e.v.job && C118_OFFICE.includes(e.v.job.k) && CAL118[e.v.written118 || 'cepa'].step < 5.5);
    if (t) { Q.petDay = dayCount; Q.openPet = { who: t.v.name, job: t.v.job.k, by: enf.slice(0, 3).map(o => o.v.name), day: dayCount }; } }
}
function c118Notices() {
  const Q = P118.calidad; if (!Q || !f118On() || document.querySelector('#screen .panel')) return;
  if (Q.openPet) { const O = Q.openPet, t = villagers().find(e => e.v.name === O.who); if (!t || !t.v.job) { Q.openPet = null; return; } const w = CAL118[t.v.written118 || 'cenizo'].word;
    panel70('The settlers\' petition', '<p>' + htmlText67(O.by.join(', ') + ' ask you to take ' + O.who + ' off the ' + O.job + '. "A ' + w + ' cannot hold the Crown\'s office. In Toledo they would not let a converso keep a clerk\'s stool."') + '</p>', [
      ['c118grant', 'Take ' + p118First(t) + ' off', () => { try { if (t.v.visit66 && t.v.visit66.kind === 'work') leaveService66(t); } catch (_) {} t.v.job = null; t.v.cur = null; t.v.path = null; try { addFriend(t, -15); } catch (_) {} for (const n of O.by) { const z = villagers().find(o => o.v.name === n); if (z) addFriend(z, 6); } try { addStandings({ settlers: 3, crown: 2, originals: -2 }, 'removing someone from office for their calidad', { public: true }); } catch (_) {} p118Log(O.who + ' was put out of the ' + O.job + ' for being written ' + w + '.'); Q.openPet = null; closePanel(); }],
      ['c118refuse', 'Refuse', () => { for (const n of O.by) { const z = villagers().find(o => o.v.name === n); if (z) addFriend(z, -6); } try { addFriend(t, 5); addStandings({ settlers: -3, crown: -1 }, 'keeping someone in office whatever the book writes', { public: true }); } catch (_) {} p118Log('You kept ' + O.who + ' in the ' + O.job + '. The settlers talk about it for days.'); Q.openPet = null; closePanel(); }],
      ['c118later', 'Not now', closePanel]]); return; }
  if (Q.openFine && dayCount - Q.openFine.day <= 1) { const O = Q.openFine; panel70('A fine for brocade', '<p>' + htmlText67(O.by + ' had the watch fine ' + O.who + ' for wearing brocade above ' + (O.her === false ? 'his' : 'her') + ' calidad. ' + (O.her === false ? 'He has to pay 10 coin or give up the vest.' : 'She has to pay 10 coin or give up the bodice.')) + '</p>', [
      ['c118pay', 'Pay it for ' + (O.her === false ? 'him' : 'her') + ' (10)', () => { if ((P.gold || 0) < 10) { p118Toast('You do not have 10 coin.'); return; } P.gold -= 10; const t = villagers().find(e => e.v.name === O.who); if (t) { addFriend(t, 6); t.v.mood = Math.min(100, (t.v.mood ?? 50) + 8); } const b = villagers().find(e => e.v.name === O.by); if (b) addFriend(b, -4); Q.openFine = null; closePanel(); }],
      ['c118let', 'Let it stand', () => { Q.openFine = null; closePanel(); }]]); if (Q.openFine) Q.openFine.day = -99; }
}
/* in the lanes: raw prejudice under the founder, the Crown's words in the heir's time; the Originals and the enslaved answer */
HH.on('tick:after', function () {
  try { if (!p118On()) return; const Q = (P118.calidad ||= { log: {}, petDay: -9, fineDay: -9 }); if (Q.day !== dayCount) { Q.day = dayCount; c118Daily(); }
    const now = performance.now() / 1000; if (now - (Q._n || 0) > 3) { Q._n = now; c118Notices(); }
    if (now - (Q._b || 0) < (c118Heir() ? 22 : f118On() ? 30 : 45)) return; Q._b = now; const near = villagers().filter(e => !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 20);
    for (const e of near) { if (!c118Enforcer(e)) continue; const t = [P, ...near].find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 7 && c118Gap(e, o) >= 1.5);
      if (!t || (e.v.chatT || 0) > performance.now()) continue; const k = !f118On() ? 'raw' : c118Race(e) === 'cepa' ? 'enforce' : 'mixed'; const lines = [[e, c118Line(k, e, t)]];
      if (t !== P && c118Scoffer(t) && Math.random() < .7) { const R = p118Of(t) || {}; lines.push([t, c118Line(idn118IsOrig(t) ? 'keilan' : R.people === 'nasi' ? 'nasi' : 'main', t, e)]); }
      try { BUB.conv = BUB.conv.filter(c => c.a !== e && c.b !== e && c.a !== t && c.b !== t); } catch (_) {} e.v.chatT = performance.now() + 9000; if (t !== P) t.v.chatT = e.v.chatT; /* their own caption slot, so the town's chatter does not talk over it */
      lines.forEach(([who, txt], i) => setTimeout(() => { try { if (who.dead) return; P118.laneUntil = performance.now() + 3100; P118.inSay = 1; npcSay(who, txt, 3200); } catch (_) {} finally { P118.inSay = 0; } }, 200 + i * 3200));
      Q.lastLane = lines.map(l => (l[0] === P ? 'you' : l[0].v.name) + ': ' + l[1]); break; }
  } catch (err) { p118Err(err, 'calidad'); }
}, { id: 'claudeA-p118-calidad', owner: 'claudeA', order: 124 });
/* while a lane line is up, the town's small talk waits, so the line can be read */
{ const old = npcSay; npcSay = function (e, text, ms) { try { if (!P118.inSay && P118.laneUntil && performance.now() < P118.laneUntil) return; } catch (_) {} return old.apply(this, arguments); }; }
/* ---- where race acts on you ---- */
function c118Against(e) { if (!e || !e.v || !p118On() || !c118Enforcer(e)) return 0; const g = c118Gap(e, P); return g >= 1.5 ? g : 0; }
/* how people treat you: prejudiced sellers ask more, and warm to you more slowly */
{ const old = priceMul; priceMul = function (e, pid) { let m = old.apply(this, arguments); try { const g = c118Against(e); if (g) m *= 1 + Math.min(.3, g * .05) * (f118On() ? 1 : .5); } catch (_) {} return m; }; }
{ const old = addFriend; addFriend = function (e, n) { try { if (n > 0) { const g = c118Against(e); if (g) n = Math.max(0, Math.round(n * (f118On() ? .5 : .7))); } } catch (_) {} return old.call(this, e, n); }; }
/* courtship: a prejudiced settler may turn you down for your line */
{ const old = court; court = function (e) { try { const g = c118Against(e); if (g && Math.random() < (f118On() ? .55 : .35)) { FAM.rom[e.v.name] = Math.max(0, (FAM.rom[e.v.name] || 0) - 4); P118.inSay = 1; try { npcSay(e, f118On() ? 'My family would never allow it. You are written ' + CAL118[c118Of('player').written].word + '.' : 'My family would never allow it. Not with one of you.', 3200); } finally { P118.inSay = 0; } return; } } catch (_) {} return old.apply(this, arguments); }; }
/* the law: in the heir's time the watch sets a higher price on a lower calidad */
{ const old = crime; crime = function (kind) { const b0 = (typeof town !== 'undefined' && town.bounty) || 0; const r = old.apply(this, arguments); try { if (f118On() && c118Step(P) <= 4 && town.bounty > b0) { const add = Math.round((town.bounty - b0) * (c118Step(P) <= 2 ? .5 : .25)); if (add > 0) { town.bounty += add; toast('c118law', 'The watch sets a higher price on a ' + CAL118[c118Of('player').written].word + ': +' + add + '.', 3600); } } } catch (_) {} return r; }; }
/* a wedding across the line: the settlers talk, from the first generation */
HH.on('story:wedding', function (ev) { try { if (!p118On()) return; const a = ev && (ev.e || villagers().find(o => o.v && o.v.name === ev.who)); if (!a) return; const g = Math.abs(c118Step(P) - c118Step(a)); if (g >= 2) { try { addStandings({ settlers: f118On() ? -3 : -2 }, 'a wedding across the line', { public: true }); } catch (_) {} p118Log(f118On() ? 'The settlers talk about the wedding: a ' + CAL118[c118Of('player').written].word + ' and a ' + CAL118[a.v.written118 || c118Race(a)].word + '.' : 'The settlers talk about the wedding across the line.'); } } catch (_) {} }, { id: 'story:wedding@peoples118-calidad', owner: 'claudeA', order: 124 });
Object.assign(HH.peoples118, { faith: { data: FAITH118, state: () => P118.faith, group: f118Group, plan: f118Plan, panel: f118Panel, slots: f118Slots, offer: f118Offer }, calidad: { data: CAL118, of: c118Of, race: c118Race, line: l118Of, daily: c118Daily, panel: c118Panel, enforcer: c118Enforcer, scoffer: c118Scoffer, opinion: c118Opinion, against: c118Against } });

