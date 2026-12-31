/* What somebody tapped and flagged in the studio ("What is this?", source/studio/19-what.js), on the work sheet. Jessie, 31 Dec 2026: "with a button that flags it on the tracker".
     node tools/photo/flags.cjs            brings the flags sent from the live game (issues with the label "flag", from the owner of the repository only) onto docs/unfinished-work.md, under "Seen in the game"
     node tools/photo/flags.cjs --list     what is open
     node tools/photo/flags.cjs --done F3 "what was done"     takes one off the list and into the completion log
   The open studio (tools/photo/shoot.cjs --open) writes its flags there by itself, with a picture in qa/flags/. Commit the sheet and the picture. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '../..'), SHEET = process.env.FLAG_SHEET || path.join(ROOT, 'docs/unfinished-work.md'), PICS = process.env.FLAG_PICS || path.join(ROOT, 'qa/flags'), REPO = 'jessieharoramosjhr-beep/Esmaru-', HEAD = '## Seen in the game', NEXT = '## Gameplay fixes';
const cell = (t, n) => String(t == null ? '' : t).replace(/[\r\n|]+/g, ' ').replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 400);
const INTRO = `${HEAD}

Tapped and flagged in the studio (World, "What is this?"; [how](STUDIO-GUIDE.md)). Take one: put your name in its last column. Finished: \`node tools/photo/flags.cjs --done F3 "what was done"\`. Flags sent from the live game come in with \`node tools/photo/flags.cjs\`.

| ID | Seen (UTC) | What | What is wrong | Where it is made | Where it stands | Picture | Who |
|---|---|---|---|---|---|---|---|
`;
function open() { let s = fs.readFileSync(SHEET, 'utf8'); if (!s.includes(HEAD + '\n')) { const i = s.indexOf(NEXT); if (i < 0) throw Error('the sheet has no "' + NEXT + '"'); s = s.slice(0, i) + INTRO + '\n' + s.slice(i); } return s; }
const part = s => { const a = s.indexOf(HEAD + '\n'), b = s.indexOf('\n## ', a + 5); return [a, b < 0 ? s.length : b]; }, rows = s => { const [a, b] = part(s); return s.slice(a, b).split('\n').filter(l => /^\| F\d+ \|/.test(l)); };
const nextNo = s => 1 + Math.max(0, ...[...s.matchAll(/\| F(\d+) \|/g)].map(m => +m[1]));
/* e: what the studio sends */
function add(e, o = {}) { let s = open(); if (e.id && s.includes('(' + e.id + ')')) return null; const no = 'F' + nextNo(s); let pic = ''; if (typeof e.pic === 'string' && e.pic.startsWith('data:image/jpeg;base64,')) { fs.mkdirSync(PICS, { recursive: true }); const f = path.join(PICS, no + '.jpg'); fs.writeFileSync(f, Buffer.from(e.pic.split(',')[1], 'base64')); pic = `[picture](${path.relative(path.dirname(SHEET), f).split(path.sep).join('/')})`; }
  if (o.link) pic = `[issue](${o.link})`; const at = Array.isArray(e.at) ? e.at.map(v => (+v).toFixed(1)).join(', ') + (e.island ? ' (island ' + cell(e.island, 12) + ')' : '') : '', row = `| ${no} | ${cell(e.when, 16)} | ${cell(e.what, 90)} (${cell(e.id, 14)}) | ${cell(e.words) || '(no words)'} | ${e.made ? 'built in ' + cell(e.made, 120) + '; ' : ''}${e.file ? 'drawn by ' + cell(e.file, 140) : ''}${e.model ? '; model ' + cell(e.model, 80) : ''} | ${at} | ${pic} | |`;
  const [a, b] = part(s), sec = s.slice(a, b).replace(/\s+$/, ''); s = s.slice(0, a) + sec + '\n' + row + '\n' + s.slice(b); fs.writeFileSync(SHEET, s); return { no, row }; }
function done(no, words) { let s = open(); const r = rows(s).find(l => l.startsWith(`| ${no} |`)); if (!r) throw Error('no ' + no); s = s.replace(r + '\n', ''); const L = '## Completion log', i = s.indexOf(L), j = s.indexOf('|---|---|---|\n', i); if (i < 0 || j < 0) throw Error('no completion log'); const k = j + '|---|---|---|\n'.length, c = r.split(' | '); s = s.slice(0, k) + `| ${no} | ${new Date().toISOString().slice(0, 16).replace('T', ' ')} | ${cell(c[2])}: ${cell(c[3])}. **Done:** ${cell(words)} |\n` + s.slice(k); fs.writeFileSync(SHEET, s); }
/* only what the owner wrote: anybody can open an issue on a public repository, and nobody else puts things on our sheet */
function pull() { const L = JSON.parse(execFileSync('gh', ['api', `repos/${REPO}/issues?labels=flag&state=open&per_page=100`], { encoding: 'utf8' })), out = []; for (const q of L) { if (q.pull_request || q.author_association !== 'OWNER') { if (!q.pull_request) out.push('left out, not from the owner: issue ' + q.number); continue; } const m = /```json\s*([^]*?)```/.exec(q.body || ''); let e = null; try { e = m && JSON.parse(m[1]); } catch (_) {} e = e || { what: q.title.replace(/^Flag: /, ''), when: q.created_at.slice(0, 16).replace('T', ' ') }; e.id = 'issue ' + q.number; const head = (q.body || '').split('\n')[0]; if (!m || head && head !== '(no words)' && head !== e.words) e.words = head; delete e.pic; const r = add(e, { link: q.html_url }); if (r) out.push(r.no + ': ' + cell(e.words || e.what)); } return out; }
module.exports = { add, pull, done, rows: () => rows(open()) };
if (require.main === module) { const [a, b, c] = process.argv.slice(2); if (a === '--list') console.log(module.exports.rows().join('\n') || 'nothing is open'); else if (a === '--done') { done(b, c || ''); console.log(b + ' is in the completion log'); } else console.log(pull().join('\n') || 'nothing new'); }
