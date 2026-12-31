/* ===================== [WHAT IS THIS 16] BEGIN · owner claudeA · HH.what16 =====================
   Jessie, 31 Dec 2026, for the makers: "Tap anything in the game to see what it is and which file it comes from, with a button that flags it on the tracker."

   look(x, y)   what stands at that point of the picture (0 to 1, across and down): its name, where it is, how big a step away, and who painted it: the function of the game that drew it and the file in source/ it is
                written in. The picture is drawn once more, and after each stroke that point is looked at: the last stroke that changed it is the one that is seen. What is only laid over the whole picture afterwards (light, colours) is left out
   flag(words)  puts it on the list "Seen in the game" in docs/unfinished-work.md, with a picture. In the open studio of an agent (tools/photo/shoot.cjs --open) at once; on the live game it opens a report on GitHub, ready to send,
                and tools/photo/flags.cjs brings it onto the sheet from there (only what the owner of the repository has sent)
   Files: the open studio knows every line (tools/live). The built game knows which stretch of it came from which file: game/studio/where.json, written by build.py. Only for the makers: not in the players' Photo mode. */
HH.what16 = (() => {
  'use strict';
  const S = HH.photo16, D = HH.photoDesk16, W = HH.photoWorld16, PL = HH.photoLight16, M = { err: null, now: null }; if (!MAKER || !S || !D || D.err || !D.page) return M;
  const { floor, round, hypot, max, min } = Math, bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 500); try { logErr(M.err, 'what16'); } catch (_) {} } }, f1 = v => +v.toFixed(1), f2 = v => +v.toFixed(2);

  /* ---------- from a line of the running game to a file ---------- */
  let MAP = null, going = null; M.map = () => MAP || window.__live16 ? Promise.resolve() : going || (going = fetch('studio/where.json').then(r => r.json()).then(m => { MAP = m; }).catch(() => { MAP = { main: [], studio: [] }; }));
  const find = (L, line, col) => { let a = 0, b = L.length - 1; if (b < 0) return null; while (a < b) { const c = (a + b + 1) >> 1; if (L[c][0] < line || L[c][0] === line && L[c][1] <= col) a = c; else b = c - 1; } return L[a][2]; };
  const frames = st => { if (window.__live16) return window.__live16.where(st); if (!MAP) return []; return String(st).split('\n').map(q => { const m = /^\s*(?:at (?:async |new )?)?([\w$.<>\[\] ]*?)(?:@| \(|)(?:[^\s()]*?)(hollow-hearth|studio)\.js[^:\s]*:(\d+):(\d+)/.exec(q); if (!m) return null; const file = find(m[2] === 'studio' ? MAP.studio : MAP.main, +m[3], +m[4]); return file ? { fn: m[1].trim().replace(/^(Object|Array|at)\.? ?/, ''), file } : null; }).filter(Boolean); };

  /* the file a function is written in: its own words are looked up in the running game's text. Read once, when the first plant is tapped */
  let TEXT = null; M.text = async () => { if (TEXT === null) { TEXT = ''; const u = [...document.scripts].map(s => s.src).find(s => /hollow-hearth\.js/.test(s)) || 'hollow-hearth.js'; try { TEXT = await (await fetch(u, { cache: 'force-cache' })).text(); } catch (_) {} } return TEXT; };
  M.fileOf = fn => { const t = String(fn), i = TEXT ? TEXT.indexOf(t) : -1; if (i < 0 || t.length < 24) return null; let line = 1, at = -1; for (let j = TEXT.indexOf('\n'); j >= 0 && j < i; j = TEXT.indexOf('\n', j + 1)) { line++; at = j; } if (window.__live16) { const q = window.__live16.of('main', line); return q && { file: q.file, line: q.line }; } const file = MAP && find(MAP.main, line, i - at); return file ? { file } : null; };
  /* plants, rocks, small things: every model has a piece of graphics memory of its own, and that names it */
  const AT = 8; M.modelOf = bufs => { const T = IB82.M; for (const b of bufs) if (b) for (const n in T) if (T[n].buf === b) return n; return null; };

  /* ---------- who painted that point ---------- */
  const X = () => gl.getExtension('ANGLE_instanced_arrays'), NAMES = ['drawArrays', 'drawElements'], INST = ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE'];
  M.painters = (x, y) => { const px = new Uint8Array(4), L = [], put = [], ext = X(); let last = '';
    const see = (n, few, args) => { const v = gl.getParameter(gl.VIEWPORT); if (v[2] < 64 || v[2] === v[3] && v[2] >= 512 && !gl.getParameter(gl.SCISSOR_TEST) && v[2] !== cv.width) return; /* a shadow or a mirror, not the picture */ gl.readPixels(floor(v[0] + v[2] * x), floor(v[1] + v[3] * (1 - y)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = px.join() + '|' + v.join(); if (c !== last) { last = c; const bufs = []; for (let i = 0; i < AT; i++) bufs.push(gl.getVertexAttrib(i, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)); L.push({ few, n: args, bufs, st: new Error().stack, c: [px[0], px[1], px[2]] }); } };
    const wrap = (o, n, few) => { const was = o[n], own = Object.prototype.hasOwnProperty.call(o, n); o[n] = function () { const r = was.apply(this, arguments); try { see(n, few(arguments), arguments[1] | 0); } catch (_) {} return r; }; put.push(() => { if (own) o[n] = was; else delete o[n]; }); };
    try { wrap(gl, 'drawArrays', a => a[2] <= 6); wrap(gl, 'drawElements', a => a[1] <= 6); if (ext) { wrap(ext, INST[0], a => a[2] <= 6 && a[3] < 2); wrap(ext, INST[1], a => a[1] <= 6 && a[4] < 2); } while (gl.getError()); render(); } catch (e) { bad('painters', e); } finally { put.forEach(f => f()); }
    return L; };
  /* functions that every stroke goes through say nothing about the thing; a short name (draw, f) in a file of its own does: then the file is the answer */
  const PLAIN = /^(see|wrap|render\w*|invoke|run|hosted|steps|frame|loop|once|apply|value|<anonymous>|)$/, HOUSE = /19-what|000-start|000-b-shader|studio\/0[1-9]/;
  const told = fr => { const L = fr.map(q => ({ fn: q.fn.replace(/^eval \[as (.*)\]$/, '$1'), file: q.file, line: q.line })).filter(q => !/19-what/.test(q.file)), best = L.find(q => !PLAIN.test(q.fn) && !HOUSE.test(q.file)) || L.find(q => !HOUSE.test(q.file)) || L[0]; return { best, all: L.slice(0, 6) }; };

  /* ---------- what it is ---------- */
  const KIND = { person: 'Person', animal: 'Animal', prop: 'Thing', tree: 'Tree', home: 'Building', thing: 'Thing of the studio', ground: 'Ground', block: 'Block', sky: 'Sky', plant: 'Plant, stone or small thing', world: 'Part of the island' };
  const ground = (w, n) => { let h = null; try { h = HH.rooted16 && HH.rooted16.at(w[0], w[2]); } catch (_) {} return h === h && h !== null && Math.abs(h - w[1]) < .12 && (!n || n[1] > .35); };
  M.look = (x, y) => { const o = { x: f2(x), y: f2(y) }; let u = null; try { u = PL.look(x, y, .006); } catch (e) { bad('under', e); } const m = u && u.mid, P0 = M.painters(x, y).filter(p => !p.few), p = P0[P0.length - 1], t = p ? told(frames(p.st)) : null;
    if (t && t.best) { o.by = t.best; o.all = t.all; } if (m) { o.w = m.w.map(f2); o.far = f1(hypot(m.w[0] - S.eye.x, m.w[1] - S.eye.y, m.w[2] - S.eye.z)); }
    const md = p && M.modelOf(p.bufs); if (md) { o.model = md; const f = M.fileOf(IB82.M[md].build); if (f) o.made = f; }
    if (!m) { o.k = 'sky'; o.n = 'Sky, sea far off, or nothing'; }
    else if (m.kind === 'person') { const q = m.it; o.k = 'person'; o.n = D.nameOf(q); const F = [], d = m.a && m.a.dna; try { const f = PEOPLEHAIR16.fileOf(d), g = d && PEOPLE16.fileOf && PEOPLE16.fileOf(d); if (f) F.push(f); if (g && g !== f) F.push(g); } catch (_) {} if (F.length) o.model = F.join(', '); if (m.worn) o.n += ', clothes'; }
    else if (m.kind === 'thing') { const q = m.it || {}; o.k = 'thing'; o.n = q.id || q.m || 'Thing'; if (q.m) o.model = q.m; }
    else if (o.by && o.by.fn === 'drawDeco') { o.k = 'plant'; o.n = 'Loose stone or small plant that belongs to the ground'; }
    else if (md) { const q = W.catalog().find(q => (q.k === 'plant' || q.k === 'thing') && (q.id === md || q.id === md.replace(/[LM]$/, ''))); o.k = 'plant'; o.n = q ? q.n : md; }
    else { const b = [0, .06].map(e => get(floor(m.w[0] - (m.n ? m.n[0] : 0) * e), floor(m.w[1] - (m.n ? m.n[1] : 1) * e - .01), floor(m.w[2] - (m.n ? m.n[2] : 0) * e))).find(Boolean), g = ground(m.w, m.n), q = g ? null : W.what(m.w, 1.2); if (q) { o.k = q.k; o.n = q.n; if (q.t) o.model = 'prop ' + q.t; } else if (g) { o.k = 'ground'; o.n = b && B[b] && B[b].label || 'Ground'; } else if (b && B[b]) { o.k = 'block'; o.n = B[b].label || B[b].name; } else { o.k = 'world'; o.n = (o.by && o.by.fn || 'Part of the island').replace(/^\w+\./, ''); } }
    o.kind = KIND[o.k] || o.k; return M.now = o; };
  const line = q => q.file + (q.line ? ':' + q.line : ''); M.words = o => [o.kind + ': ' + o.n, o.model && 'Model: ' + o.model, o.made && 'The model is built in ' + line(o.made), o.by && 'Drawn by: ' + (o.by.fn || '?') + ' in ' + o.by.file + (o.by.line ? ':' + o.by.line : ''), o.w && 'At: ' + o.w.join(', ') + ' (' + o.far + ' m from the camera)'].filter(Boolean).join('\n');

  /* ---------- flagged ---------- */
  const small = async o => { try { const c = document.createElement('canvas'), w = 960, h = round(w * cv.height / cv.width); c.width = w; c.height = h; render(); const g = c.getContext('2d'); g.drawImage(cv, 0, 0, w, h); g.strokeStyle = '#ffcf5a'; g.lineWidth = 3; g.beginPath(); g.arc(o.x * w, o.y * h, 22, 0, 7); g.stroke(); return await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); } catch (_) { return null; } };
  M.flag = async words => { const o = M.now; if (!o) return null; const pic = await small(o), e = { id: 'f' + Date.now().toString(36), when: new Date().toISOString().slice(0, 16).replace('T', ' '), what: o.kind + ': ' + o.n, words: String(words || '').replace(/\s+/g, ' ').trim().slice(0, 600), made: o.made ? line(o.made) : '', file: o.by ? o.by.file + (o.by.line ? ':' + o.by.line : '') + ' (' + (o.by.fn || '?') + ')' : '', model: o.model || '', at: o.w || null, island: typeof seed !== 'undefined' ? String(seed) : '', build: window.Esmaru1 && Esmaru1.build || '', shot: { place: S.shot.place, hour: S.shot.hour, cam: S.shot.cam } };
    if (window.__studio16) { if (pic) { const b = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(pic); }); e.pic = b; } const r = await fetch('/studio/flag', { method: 'POST', body: JSON.stringify(e) }); if (r.ok) { D.say('On the work sheet: ' + await r.text(), 4000); return e; } throw Error('the sheet could not be written'); }
    const body = (e.words || '(no words)') + '\n\n' + M.words(o) + '\n\n```json\n' + JSON.stringify(e) + '\n```\n', url = 'https://github.com/jessieharoramosjhr-beep/Esmaru-/issues/new?labels=flag&title=' + encodeURIComponent('Flag: ' + (e.words || e.what).slice(0, 80)) + '&body=' + encodeURIComponent(body.slice(0, 5000)); window.open(url, '_blank', 'noopener'); D.say('The report opened on GitHub. Tap "Create" there and it is on the list.', 5000); return e; };

  /* ---------- the page ---------- */
  let words = '', fresh = false; const ask = () => D.setMode({ name: 'what', hint: 'Tap anything', clear: true, keep: true, tap: async (x, y) => { D.say('Looking…'); await M.map(); await M.text(); await new Promise(r => setTimeout(r, 30)); const b = D.box ? D.box() : { w: innerWidth, h: innerHeight }; M.look(x / b.w, y / b.h); D.tab !== 'what' && D.go('what'); D.shut = false; fresh = true; D.redraw(); } }); M.ask = ask;
  D.page('what', 'What is this?', (b, ui) => { const o = M.now, el = ui.el; if (!o) { b.append(ui.row(ui.btn('Tap something', ask, 'go')), ui.note('Tap a person, a plant, a wall, the ground: here it says what it is and which file it comes from.')); return; }
    /* the answer first: on a phone the page is as high as four lines, and it is rolled there after a tap */ const h = ui.head(o.n, o.kind); b.append(h); if (fresh) { fresh = false; setTimeout(() => { try { h.scrollIntoView({ block: 'start' }); } catch (_) {} }, 60); } if (o.by) b.append(ui.line('Drawn by', el('small', '', o.by.fn || '?')), ui.line('File', el('small', '', o.by.file.replace('source/', '') + (o.by.line ? ':' + o.by.line : '')))); if (o.model) b.append(ui.line('Model', el('small', '', o.model))); if (o.made) b.append(ui.line('Built in', el('small', '', line(o.made).replace('source/', '')))); if (o.w) b.append(ui.line('Place', el('small', '', o.w.map(v => v.toFixed(1)).join(', ') + ' · ' + o.far + ' m away')));
    b.append(ui.text('What is wrong with it?', () => words, v => { words = v; }, { big: 3, hint: 'e.g. it floats above the ground' }), ui.row(ui.btn('Flag it on the tracker', async () => { const e = await M.flag(words); if (e) { words = ''; D.redraw(); } }, 'go'), ui.btn('Copy', async () => { await navigator.clipboard.writeText(M.words(o)); D.say('Copied.'); })), ui.row(ui.btn('Tap something else', ask))); });
  { const g = D.groups.find(g => g[0] === 'world'); if (g && !g[2].includes('what')) g[2].push('what'); }
  return M;
})();
/* ===================== [WHAT IS THIS 16] END ===================== */
