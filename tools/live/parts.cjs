/* parts.cjs: takes the game's files apart so that a changed piece can be laid into the running game (docs/LIVE-CHANGES.md). Used by live.cjs; nothing of this is in the game.
   A file is a list of statements. A statement holds functions ("units", the outermost ones), and rooms: the inside of (() => {...})(), { ... }, try { ... } and if (...) { ... }, which hold statements again.
   dress() gives the same code with three things put in, all on the lines where they stood: every unit is noted under a number when it is made (__lvL, __lvF), every room gets a door (__lvD: code can be run inside it later), and the
   constants of a room can be set anew. compare() lays an old and a new version side by side and says what has to be done, in order: put this function in the place of that one, set this value, run this new line. */
'use strict';
const path = require('node:path');
const ac = (() => { for (const p of [__dirname, path.join(path.dirname(process.execPath), '../lib/node_modules'), '/opt/node-tools/node_modules', '/usr/lib/node_modules', '/usr/local/lib/node_modules']) try { return require(require.resolve('acorn', { paths: [p, path.join(p, 'eslint')] })); } catch (_) {} throw Error('the live studio needs acorn (npm i -g acorn, or eslint, which brings it)'); })();
const isFn = n => n && (n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression');
let next = 1; const num = () => next++;

/* the tree of one file */
function parts(text, o = {}) {
  const head = o.open ? '})()' : '', P = ac.parse(text + head, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, onToken: undefined });
  let body = P.body, room;
  if (o.open) { const out = body.find(n => n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression' && isFn(n.expression.callee) && n.end > text.length); body = out.expression.callee.body.body; }
  room = scope(text, body, null, 'file'); room.top = true; return room;
}
/* what a pattern declares */
function names(p, out = []) { if (!p) return out; if (p.type === 'Identifier') out.push(p.name); else if (p.type === 'ObjectPattern') for (const q of p.properties) names(q.value || q.argument, out); else if (p.type === 'ArrayPattern') for (const q of p.elements) names(q, out); else if (p.type === 'AssignmentPattern') names(p.left, out); else if (p.type === 'RestElement') names(p.argument, out); return out; }
function scope(text, stmts, fn, kind) {
  const R = { kind, door: 0, start: stmts.length ? stmts[0].start : 0, at: fn ? fn.start + 1 : 0, names: [], stmts: [] };
  for (const n of stmts) { if (n.directive) { R.at = n.end; continue; } const s = stmt(text, n); R.stmts.push(s); R.names.push(...s.names); }
  return R;
}
function stmt(text, n) {
  const s = { type: n.type, a: n.start, b: n.end, key: '', names: [], units: [], rooms: [], boxes: [], n }; const T = m => text.slice(m.start, m.end), flat = t => t.replace(/\s+/g, '');
  if (n.type === 'FunctionDeclaration') { s.key = 'f:' + n.id.name; s.names.push(n.id.name); s.units.push({ a: n.start, b: n.end, name: n.id.name, decl: true, id: 0, n }); return s; }
  if (n.type === 'ClassDeclaration') { s.key = 'c:' + n.id.name; return s; }
  if (n.type === 'VariableDeclaration') { for (const d of n.declarations) names(d.id, s.names); s.key = 'v:' + n.declarations.map(d => flat(T(d.id))).join(); }
  else if (n.type === 'ReturnStatement') s.key = 'return';
  else if (n.type === 'ExpressionStatement') { const e = n.expression;
    if (e.type === 'AssignmentExpression') s.key = 'a:' + flat(T(e.left)) + e.operator;
    else if (e.type === 'CallExpression') { if (isFn(e.callee)) s.key = 'iife'; else { const c = flat(T(e.callee)), at = c.lastIndexOf('HH.on') >= 0 && e.arguments[2] && e.arguments[2].type === 'ObjectExpression' ? e.arguments[2].properties.find(p => p.key && p.key.name === 'id') : null; if (at) { s.key = 'on:' + flat(T(at.value)); s.on = true; } else { s.key = 'x:' + c + '(' + (e.arguments[0] && !isFn(e.arguments[0]) ? flat(T(e.arguments[0])).slice(0, 80) : ''); } } }
    else s.key = 'e:' + e.type; }
  else s.key = 'o:' + n.type;
  /* its functions and rooms */
  const go = (m, parent, name) => { if (!m || typeof m.type !== 'string') return;
    if (m.type === 'CallExpression' && isFn(m.callee) && m.callee.body.type === 'BlockStatement' && !m.callee.async && !m.callee.generator) { for (const p of m.callee.params) go(p, m); for (const p of m.arguments) go(p, m); s.rooms.push(scope(text, m.callee.body.body, m.callee.body, 'module')); s.rooms[s.rooms.length - 1].of = m.callee.body; return; }
    if (isFn(m)) { const arg = parent && parent.type === 'CallExpression' && parent.callee !== m, does = arg && parent.callee.property && /^(forEach|map|filter|some|every|reduce|sort|find|findIndex|flatMap)$/.test(parent.callee.property.name); s.units.push({ a: m.start, b: m.end, name: name || '', id: 0, n: m, once: does || arg && (n.type === 'VariableDeclaration' || /^a:/.test(s.key)) || parent && parent.type === 'CallExpression' && parent.callee === m }); return; }
    if (m.type === 'Property' && (m.method || m.kind !== 'init')) { s.made = true; if (m.computed) go(m.key, m); return; }
    if (m.type === 'MethodDefinition' || m.type === 'ClassExpression') { s.made = true; return; }
    if (m.type === 'Property') { if (m.computed) go(m.key, m); go(m.value, m, !m.computed && (m.key.name || String(m.key.value))); return; }
    if (m.type === 'CallExpression' && m.callee.type === 'MemberExpression' && m.callee.object.name === 'HH' && m.callee.property.name === 'host' && m.arguments[1] && m.arguments[1].type === 'Identifier') s.boxes.push([m.arguments[1].start, m.arguments[1].end]);   /* it keeps the function it is given for itself */
    if (m.type === 'Identifier') return;
    if (m.type === 'MemberExpression') { go(m.object, m); if (m.computed) go(m.property, m); return; }
    if (m.type === 'VariableDeclarator') { go(m.init, m, m.id.type === 'Identifier' && m.id.name); return; }
    if (m.type === 'AssignmentExpression') { go(m.left, m); go(m.right, m, m.left.type === 'Identifier' ? m.left.name : ''); return; }
    for (const k in m) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = m[k]; if (Array.isArray(v)) for (const q of v) go(q, m); else if (v && typeof v.type === 'string') go(v, m); }
  };
  /* what runs round and round, or picks: its functions are made many times, so it is one piece */
  if (/^(For|While|DoWhile|Switch|Labeled)/.test(n.type)) { s.made = true; return s; }
  const block = b => { const r = scope(text, b.body, b, 'block'); r.of = b; s.rooms.push(r); };
  if (n.type === 'BlockStatement') block(n);
  else if (n.type === 'TryStatement') { block(n.block); if (n.handler) go(n.handler.body, n.handler); if (n.finalizer) go(n.finalizer, n); }
  else if (n.type === 'IfStatement') { go(n.test, n); for (const c of [n.consequent, n.alternate]) if (c) { if (c.type === 'BlockStatement') block(c); else go(c, n); } }
  else go(n, null);
  return s;
}

/* the names a stretch looks at while it runs, outside its functions: [name, called?] */
function uses(m, out = []) { if (!m || typeof m.type !== 'string' || isFn(m)) return out; if (m.type === 'Identifier') { out.push([m.name, false]); return out; }
  if (m.type === 'MemberExpression') { uses(m.object, out); if (m.computed) uses(m.property, out); return out; } if (m.type === 'Property') { if (m.method || m.kind !== 'init') return out; if (m.computed) uses(m.key, out); return uses(m.value, out); }
  if ((m.type === 'CallExpression' || m.type === 'NewExpression') && m.callee.type === 'Identifier') out.push([m.callee.name, true]);
  for (const k in m) { if (k === 'type') continue; const v = m[k]; if (Array.isArray(v)) v.forEach(q => uses(q, out)); else if (v && typeof v.type === 'string') uses(v, out); } return out; }

/* ---------- the same code, with its numbers and doors ---------- */
const lines = t => { let k = 0; for (let i = 0; i < t.length; i++) if (t.charCodeAt(i) === 10) k++; return k; };
function pieces(text, a, b, edits) { edits.sort((x, y) => x[0] - y[0] || x[2] - y[2]); let out = '', at = a; for (const [p, t, , cut] of edits) { if (p < at) continue; out += text.slice(at, p) + t; at = p + (cut || 0); } return out + text.slice(at, b); }
/* everything that is put into one statement */
function marks(text, s, E) {
  if (s.type === 'VariableDeclaration' && s.n.kind === 'const') E.push([s.a, 'let  ', 0, 5]);
  for (const u of s.units) { if (!u.id) u.id = num(); if (u.decl) continue; E.push([u.a, ` __lvL(${u.id},`, 1]); E.push([u.b, `,${JSON.stringify(u.name)})`, -1]); }
  for (const [a, b] of s.boxes) { E.push([a, ' __lvP(', 0]); E.push([b, ')', 0]); }
  if (s.type === 'ReturnStatement' && s.n.argument && s.n.argument.type === 'ObjectExpression') { if (!s.ret) s.ret = num(); E.push([s.n.argument.start, ` __lvR(${s.ret},`, 0]); E.push([s.n.argument.end, ')', 1]); }
  for (const r of s.rooms) inside(text, r, E);
}
function inside(text, r, E) {
  if (!r.door) r.door = num(); const F = []; for (const s of r.stmts) { for (const u of s.units) if (!u.id) u.id = num(); if (s.type === 'FunctionDeclaration') F.push(s.units[0]); }
  E.push([r.at, `;__lvD(${r.door},__s=>eval(__s));` + (F.length ? `__lvF([${F.map(u => u.id)}],[${F.map(u => u.name)}]);` : ''), 5]);
  for (const s of r.stmts) marks(text, s, E);
}
/* a whole file as it is given to the game. `top`: its first room is shared with the other files (the game is one function), so its door is made once, by the first */
function dress(text, tree, o = {}) {
  const E = []; if (o.door) { tree.door = o.door; const F = []; for (const s of tree.stmts) { for (const u of s.units) if (!u.id) u.id = num(); if (s.type === 'FunctionDeclaration') F.push(s.units[0]); }
    const put = (o.first ? `;__lvD(${o.door},__s=>eval(__s));` : '') + (F.length ? `;__lvF([${F.map(u => u.id)}],[${F.map(u => u.name)}]);` : ''); if (put) E.push([o.first ? tree.at : 0, put, 5]); for (const s of tree.stmts) marks(text, s, E); } else inside(text, tree, E);
  return pieces(text, 0, text.length, E);
}
/* one stretch of it: a unit or a statement */
function part(text, a, b, s) { const E = []; if (s) marks(text, s, E); return pieces(text, a, b, E.filter(e => e[0] >= a && e[0] <= b)); }

/* ---------- two versions side by side ---------- */
/* the words of a stretch, without spaces and comments, so that only what does something counts */
function words(text, a, b) { const out = []; try { for (const t of ac.tokenizer(text.slice(a, b), { ecmaVersion: 'latest' })) out.push(t.type.label === 'template' || t.type.label === 'string' || t.type.label === 'regexp' || t.type.label === 'num' ? text.slice(a + t.start, a + t.end) : t.value === undefined ? t.type.label : String(t.value)); } catch (_) { return text.slice(a, b).replace(/\s+/g, ' '); } return out.join(' '); }
/* a statement without its functions and rooms */
function bare(text, s) { const cut = [...s.units.map(u => [u.a, u.b]), ...s.rooms.filter(r => r.of).map(r => [r.of.start, r.of.end])].sort((x, y) => x[0] - y[0]); let out = '', at = s.a; for (const [a, b] of cut) { if (a < at) continue; out += text.slice(at, a) + '\u00a7'; at = b; } out += text.slice(at, s.b); return out; }
const same = (A, a, b, B, c, d) => A.slice(a, b) === B.slice(c, d) || words(A, a, b) === words(B, c, d);
const plain = t => { try { return words(t, 0, t.length).replace(/\u00a7/g, '@'); } catch (_) { return t.replace(/\s+/g, ' '); } };

/* does: [{ door, code, say }] in order; cannot: [why]. Numbers go over from the old tree to the new one, so the new one can be kept */
/* late: [[door, name]], names that came into the game after it was started: a room that was there before does not see them from where it stands, so they are handed in to it (31 Dec 2026: a new function of a module, used in a
   block of the same module, was "not defined") */
function compare(A, ta, B, tb, late) {
  const does = [], cannot = [], say = [];
  room(A, B, [], late || []); return { does, cannot, say };
  function room(a, b, way, over) {
    b.door = a.door; const first = does.length, decl = [...new Set(b.names.filter(n => !a.names.includes(n)))]; b.late = (a.late || []).concat(decl.map(n => [a.door, n])); const inner = over.concat(b.late), old = new Map(), count = {}; const K = s => { const k = s.key, i = count[k] = (count[k] || 0) + 1; return k + '#' + i; };
    for (const s of a.stmts) old.set(K(s), s); for (const k in count) delete count[k];
    const pairs = b.stmts.map(s => { const k = K(s), o = old.get(k); old.delete(k); return [s, o]; });
    /* a statement with no name of its own that only moved: found again by its words */
    const left = [...old.entries()]; for (const p of pairs) if (!p[1]) { const i = left.findIndex(([, o]) => o && o.type === p[0].type && o.names.join() === p[0].names.join() && same(ta, o.a, o.b, tb, p[0].a, p[0].b)); if (i >= 0) { p[1] = left[i][1]; old.delete(left[i][0]); left.splice(i, 1); } }
    /* const A = .., B = .. with one more name in the row is still the same line: what stands there already is not made a second time (a module's own object would be another one) */
    for (const p of pairs) if (!p[1] && p[0].type === 'VariableDeclaration') { const i = left.findIndex(([, o]) => o && o.type === 'VariableDeclaration' && o.names.some(n => p[0].names.includes(n))); if (i >= 0) { p[1] = left[i][1]; p.row = true; old.delete(left[i][0]); left.splice(i, 1); } }
    const fresh = [], steps = [], again = new Set(), where = s => `line ${1 + lines(tb.slice(0, s.a))}`;
    for (const [s, o] of pairs) {
      if (!o) { fresh.push(s); continue; }
      const eq = same(ta, o.a, o.b, tb, s.a, s.b); number(s, o); s.ret = o.ret; if (s.rooms.length === o.rooms.length) s.rooms.forEach((r, i) => copy(o.rooms[i], r));
      if (eq) continue;
      if (plain(bare(ta, o)) === plain(bare(tb, s)) && s.units.length === o.units.length && s.rooms.length === o.rooms.length && !s.made) {
        const other = s.units.filter((u, i) => !same(ta, o.units[i].a, o.units[i].b, tb, u.a, u.b)); if (other.some(u => u.once)) steps.push({ s, o, all: true }); else for (const u of other) steps.push({ s, unit: u, say: u.name || nameOf(s) });
        s.rooms.forEach((r, i) => room(o.rooms[i], r, way.concat(nameOf(s)), inner)); continue; }
      steps.push({ s, o, all: true });
    }
    /* what was worked out from a value that is changed is worked out again */
    const moved = new Set(), made = new Set(); for (const p of steps) { if (p.all) { p.only = differ(p.s, p.o); p.only.forEach(n => moved.add(n)); } else if (p.unit.name) made.add(p.unit.name); }
    const follows = (m, own) => uses(m).some(([n, call]) => !own.includes(n) && (moved.has(n) || call && made.has(n)));
    for (let go = moved.size + made.size > 0; go;) { go = false; for (const [s, o] of pairs) { if (!o || s.rooms.length || again.has(s)) continue;
      if (s.type === 'VariableDeclaration') { const p = steps.find(p => p.s === s && p.all), only = p ? p.only : [], also = s.n.declarations.filter(d => d.id.type === 'Identifier' && d.init && !isFn(d.init) && !only.includes(d.id.name) && follows(d.init, [d.id.name])).map(d => d.id.name); if (!also.length) continue; go = true; also.forEach(n => moved.add(n)); if (p) p.only.push(...also); else steps.push({ s, o, all: true, only: also }); }
      else if (/^a:.*[^+*\/|&?-]=$/.test(s.key) && !steps.some(p => p.s === s) && !isFn(s.n.expression.right) && follows(s.n.expression.right, [])) { again.add(s); go = true; steps.push({ s, o, all: true, only: [] }); } } }
    for (const p of steps) if (!p.say) p.say = p.only && p.only.length ? p.only.join(', ') : nameOf(p.s);
    steps.sort((x, y) => x.s.a - y.s.a);
    const gone = [...old.values()].filter(s => { const names = s.names.length && s.names.every(n => b.names.includes(n)); return !names; });
    if (!steps.length && !fresh.length && !gone.length) return;
    let code = '', what = []; const at = m => { const k = lines(tb.slice(0, m)) - lines(code); if (k > 0) code += '\n'.repeat(k); };
    if (decl.length) code += `let ${decl.join()};`;
    for (const s of fresh) if (s.type === 'FunctionDeclaration') { s.units[0].id = num(); const f = value(tb, s.units[0]); at(s.a); code += `${s.names[0]}=__lvL(${s.units[0].id},${f},${JSON.stringify(s.names[0])});`; what.push('new ' + s.names[0]); }
    const all = [...steps.map(p => ({ p, a: p.s.a })), ...fresh.filter(s => s.type !== 'FunctionDeclaration').map(s => ({ s, a: s.a }))].sort((x, y) => x.a - y.a);
    for (const q of all) { const s = q.p ? q.p.s : q.s, p = q.p;
      if (p && p.unit) { at(p.unit.a); code += `__lvN(${p.unit.id},${value(tb, p.unit)},${JSON.stringify(p.unit.name)});`; what.push(p.say); continue; }
      if (p) { const D = s.type === 'VariableDeclaration' ? s.n.declarations.filter(d => d.id.type !== 'Identifier' || p.only.includes(d.id.name)) : null, hit = m => !D || D.some(d => m >= d.start && m < d.end); 
        /* a table that is still a table: only the entries that read differently, or follow from something that does. What the module has written into it since, or hung on to it further down, stays */
        p.tables = new Map(); if (D) for (const d of D) { const w = p.o.n.declarations.find(q => q.id.type === 'Identifier' && q.id.name === d.id.name), x = entries(d.init), y = w && entries(w.init); if (!x || !y) continue; const put = [], kept = []; for (const [k, l] of x) { const m = y.get(k); if (m && m.length === l.length && l.every((e, i) => same(ta, m[i].start, m[i].end, tb, e.start, e.end) && !(isFn(e.value) ? false : follows(e.value, [])))) l.forEach((e, i) => kept.push([m[i], e])); else put.push(...l); }
          p.tables.set(d.id.name, { put, gone: [...y.keys()].filter(k => !x.has(k)) }); for (const [m, e] of kept) { const f = p.o.units.filter(u => u.a >= m.start && u.a < m.end), g = s.units.filter(u => u.a >= e.start && u.a < e.end); g.forEach((u, i) => { u.id = f[i] ? f[i].id : 0; u.stays = true; }); } }
        const inTable = m => D && D.some(d => p.tables.has(d.id.name) && m >= d.start && m < d.end);
        s.units.forEach(u => { if (hit(u.a) && !u.stays) u.id = 0; delete u.stays; }); s.rooms.forEach(r => { if (hit(r.start) && !inTable(r.start)) clear(r); }); }
      const w = run(s, p, a, way); if (w.why) { cannot.push(`${way.concat(nameOf(s)).join(' > ')} (${where(s)}): ${w.why}`); continue; } at(s.a); code += w.code; what.push((p ? '' : 'new ') + (p ? p.say : nameOf(s))); }
    for (const s of gone) { if (s.on) { code += `__lvH.gone(${ta.slice(...idOf(s))});`; what.push('hook taken away: ' + s.key.slice(3)); } else if (s.type === 'FunctionDeclaration' || s.type === 'VariableDeclaration') what.push('left over: ' + nameOf(s)); else say.push(`${way.concat(nameOf(s)).join(' > ')} is no longer in the file, but what it did stays until a new start`); }
    const need = over.filter(([d, n], i) => !a.names.includes(n) && !decl.includes(n) && over.findIndex(q => q[1] === n) === i && new RegExp('(^|[^\\w$.])' + n.replace(/\$/g, '\\$') + '(?![\\w$])').test(code)); if (need.length) code = need.map(([d, n]) => `let ${n}=__lvG(${d},"${n}");`).join('') + code;
    if (decl.length || need.length) code += `__lvD(${a.door},__s=>eval(__s));`;
    b.names = [...new Set(b.names.concat(a.names, need.map(q => q[1])))];
    if (code) does.splice(decl.length ? first : does.length, 0, { door: a.door, code, say: way.concat(what.join(', ')).join(' > ') });
  }
  /* functions keep their numbers: in a row of names each with its own name */
  function number(s, o) { if (s.type !== 'VariableDeclaration') { for (let i = 0; i < s.units.length && i < o.units.length; i++) s.units[i].id = o.units[i].id; return; } const own = (q, d) => q.units.filter(u => u.a >= d.start && u.a < d.end); for (const d of s.n.declarations) { const w = o.n.declarations.find(q => q.id.type === d.id.type && (d.id.type !== 'Identifier' || q.id.name === d.id.name)); if (!w) continue; const x = own(s, d), y = own(o, w); x.forEach((u, i) => { if (y[i]) u.id = y[i].id; }); } }
  /* which of the names of a line are given something else now */
  function differ(s, o) { if (s.type !== 'VariableDeclaration') return []; return s.n.declarations.flatMap(d => { if (d.id.type !== 'Identifier') return names(d.id); const w = o.n.declarations.find(q => q.id.name === d.id.name); return w && (!w.init && !d.init || w.init && d.init && same(ta, w.init.start, w.init.end, tb, d.init.start, d.init.end)) ? [] : [d.id.name]; }); }
  /* the entries of a table by name, or null where they cannot be told apart (a name that is worked out, another table poured in) */
  function entries(n) { if (!n || n.type !== 'ObjectExpression') return null; const m = new Map(); for (const q of n.properties) { if (q.type !== 'Property' || q.computed) return null; const k = String(q.key.name ?? q.key.value); if (!m.has(k)) m.set(k, []); m.get(k).push(q); } return m; }
  function idOf(s) { const o = s.n.expression.arguments[2].properties.find(p => p.key && p.key.name === 'id'); return [o.value.start, o.value.end]; }
  function run(s, p, a, way) { const n = s.n, t = m => part(tb, m.start, m.end, s);
    if (s.type === 'ClassDeclaration') return { why: 'a class' };
    if (p && s.rooms.length && s.type !== 'VariableDeclaration' && !/^a:/.test(s.key)) return { why: 'how it is called has changed' };
    if (p && s.rooms.length) return { why: 'how the module is made has changed' };
    if (s.type === 'VariableDeclaration') { let c = ''; for (const d of n.declarations) { if (d.id.type !== 'Identifier') { c += `(${t(d.id)}=${d.init ? t(d.init) : 'undefined'});`; continue; } const x = d.id.name; if (p && !p.only.includes(x)) continue;
        const q = p && p.tables && p.tables.get(x); if (q) { c += `${x}=__lvK(${x},()=>(${t(d.init)}),()=>({${q.put.map(t).join()}}),${JSON.stringify(q.gone)});`; continue; }
        c += `${x}=${p ? `__lvM(${x},${d.init ? t(d.init) : 'undefined'})` : d.init ? t(d.init) : 'undefined'};`; } return { code: c }; }
    if (s.type === 'ReturnStatement') return p && s.ret && p.o.ret ? { code: `__lvM(__lvR(${s.ret}),${t(n.argument)},1);` } : p ? { why: 'what the module gives back has changed' } : { why: 'a return' };
    if (/^a:/.test(s.key) && n.expression.operator === '=') { const l = tb.slice(n.expression.left.start, n.expression.left.end); return { code: p ? `${l}=__lvM(__lvT(()=>${l}),${t(n.expression.right)});` : part(tb, s.a, s.b, s) + ';' }; }
    if (!p) return { code: part(tb, s.a, s.b, s) + ';' };   /* a new line runs once, as it would on starting */
    if (s.on) return { code: `__lvH.gone(${ta.slice(...idOf(p.o))});` + part(tb, s.a, s.b, s) + ';' };
    if (/^x:(Object\.assign|[\w$.]+\.set|def\w*|[\w$]+Def)\(/.test(s.key)) return { code: part(tb, s.a, s.b, s) + ';' };
    return { why: 'a line that has already done its work' };
  }
}
/* lines that are run once more, with everything that follows from them: [[door, name]] */
function again(tree, text, list) { const does = []; const go = r => { const want = new Set(list.filter(l => l[0] === r.door).map(l => l[1])); if (want.size) { let code = ''; for (const s of r.stmts) { if (s.type !== 'VariableDeclaration') continue; for (const d of s.n.declarations) { if (d.id.type !== 'Identifier' || !d.init || isFn(d.init)) continue; const x = d.id.name; if (!want.has(x) && !uses(d.init).some(u => want.has(u[0]) && u[0] !== x)) continue; want.add(x); code += `${x}=${part(text, d.init.start, d.init.end, s)};`; } } if (!code) return; does.push({ door: r.door, code, say: [...want].join(', ') }); } r.stmts.forEach(s => s.rooms.forEach(go)); }; go(tree); return does.length ? does : null; }
const clear = r => { r.door = 0; r.stmts.forEach(s => { s.ret = 0; s.units.forEach(u => u.id = 0); s.rooms.forEach(clear); }); };
/* numbers go over to the unchanged */
function copy(a, b) { b.door = a.door; const m = new Map(), c = {}; const K = s => s.key + '#' + (c[s.key] = (c[s.key] || 0) + 1); a.stmts.forEach(s => m.set(K(s), s)); for (const k in c) delete c[k]; b.stmts.forEach(s => { const o = m.get(K(s)); if (!o) return; if (o.units.length === s.units.length) s.units.forEach((u, i) => u.id = o.units[i].id); s.ret = o.ret; if (o.rooms.length === s.rooms.length) s.rooms.forEach((r, i) => copy(o.rooms[i], r)); }); b.names = [...new Set(b.names.concat(a.names))]; }
const nameOf = s => s.key.replace(/^[a-z]+:/, '').replace(/=$/, '').slice(0, 60);
/* a function as a value: a declared one becomes an expression that keeps its name */
function value(text, u) { const t = text.slice(u.a, u.b); if (!u.decl) return t; const star = u.n.generator ? '*' : '', as = u.n.async ? 'async ' : ''; return `({${JSON.stringify(u.name)}:${as}function${star}${text.slice(u.n.params.length ? text.lastIndexOf('(', u.n.params[0].start) : text.indexOf('(', u.n.id.end), u.b)}})[${JSON.stringify(u.name)}]`; }

module.exports = { parts, dress, compare, again, num, lines };
