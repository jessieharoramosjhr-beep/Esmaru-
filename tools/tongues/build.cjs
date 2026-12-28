#!/usr/bin/env node
// Writes the dictionaries: docs/languages/<tongue>.md, its PDF for a phone, and docs/languages/README.md.
//   node tools/tongues/build.cjs          the pages
//   node tools/tongues/build.cjs --pdf    the pages and the PDFs (needs Playwright's Chromium)
'use strict';
const fs = require('fs'), path = require('path'), T = require('./lib.cjs');
const OUT = path.join(__dirname, '..', '..', 'docs', 'languages'); fs.mkdirSync(OUT, { recursive: true });
const FILE = { saro: 'saro', talo: 'talo', hiromb: 'hiromb', keilan: 'keilan', bigbaka: 'bigbaka', nasi: 'vaana-nasi', tolvaana: 'tolvaana' };
const PEOPLE = { saro: 'ndasaro', talo: 'talowe', hiromb: 'hirombe' };
const G = {}; { let k = ''; for (const l of fs.readFileSync(path.join(__dirname, 'grammar.md'), 'utf8').split('\n')) { const h = l.match(/^## (\w+)/); if (h) G[k = h[1]] = { who: '', rules: [] }; else if (l.startsWith('who: ')) G[k].who = l.slice(5); else if (l.startsWith('- ')) G[k].rules.push(l.slice(2)); } }
/* letters in order: marks and a leading hyphen don't count, so -dar stands under D and Àbòle under A */
const bare = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^[^a-z]+/, '');
const cmp = new Intl.Collator('en').compare, by = f => (a, b) => cmp(bare(f(a)), bare(f(b))) || cmp(f(a), f(b));
const plain = s => s.replace(/^(?:an?|the|to) /, '');
const initial = s => (bare(s)[0] || '#').toUpperCase();
const KIND = { phrase: 'Everyday', proverb: 'Sayings', song: 'Song', prayer: 'Prayer', insult: 'Insults', curse: 'Curses' };

function book(t) {
  const W = T.words(t).filter(w => w.word), out = { t, name: T.NAME[t], who: G[t].who, rules: G[t].rules, W: [...W].sort(by(w => w.word)), en: [], says: [], names: null };
  /* English first: one line for each separate meaning */
  const E = new Map(); for (const w of W) for (let g of w.gloss.split(/; |, (?=[a-z' ’-]+$)/)) { g = g.replace(/^to (?=[a-z]+$)/, '').trim(); if (!g || (w.word.startsWith('-') && t !== 'hiromb') || /-$/.test(w.word) || /^(?:high|low|sung|mid|grammar)\b|\btone\)|"/.test(g) || g.length > 60) continue; const k = g.toLowerCase(); if (!E.has(k)) E.set(k, { g, ws: [] }); const e = E.get(k); if (!e.ws.some(x => x.word === w.word)) e.ws.push(w); }
  out.en = [...E.values()].sort(by(e => plain(e.g)));
  const S = T.L.say[t]; if (S) for (const k in KIND) if (S[k]) out.says.push(k === 'song' || k === 'prayer' ? { h: KIND[k] + ': ' + S[k][0], ls: S[k][1].map(([a, b]) => [a, b]) } : { h: KIND[k], ls: S[k] });
  if (t === 'tolvaana') out.says.push({ h: 'Everyday', ls: T.CONTACT.creole.phrases.map(p => [p.k, p.en]) });
  for (const s of T.sentences) if (s.tongue === t) { let g = out.says.find(x => x.h === s.group); if (!g) out.says.push(g = { h: s.group, fresh: true, ls: [] }); g.ls.push([s.say, s.en, s.note]); }
  const N = PEOPLE[t] ? T.NAMES[PEOPLE[t]] : t === 'bigbaka' ? T.BIGN : null; if (N) out.names = { rule: N.rule, f: Object.entries(N.f), m: Object.entries(N.m) };
  out.fresh = W.filter(w => w.from === 'grown'); out.forms = T.forms[t] || []; return out;
}
const cell = s => String(s).replace(/\|/g, '/'), md = s => s.replace(/^NEW /, '**New.** ');
function markdown(b) {
  const L = ['# ' + b.name + ' dictionary', '', b.who, '', `**${b.W.length} words.** ` + (b.fresh.length ? `${b.fresh.length} of them, marked •, are new since the Language Brief and wait for Jessie’s yes. ` : '') + `[PDF for a phone](${FILE[b.t]}.pdf) · [All the languages](README.md)`, '', '## How it works', ''];
  for (const r of b.rules) L.push('- ' + md(r)); L.push('', `## ${b.name} to English`, ''); let i = '';
  for (const w of b.W) { const k = initial(w.word); if (k !== i) { L.push('', '### ' + (i = k), '', '| ' + b.name + ' | English | How it is made |', '|---|---|---|'); } L.push(`| ${w.from === 'grown' ? '• ' : ''}**${cell(w.word)}** | ${cell(w.gloss)} | ${cell(w.made)} |`); }
  if (b.forms.length) { L.push('', '## Words with their endings', '', 'Built from a word above and saved by the checker the first time a checked sentence used them.', '', '| ' + b.name + ' | Built from | First used in |', '|---|---|---|'); for (const f of b.forms) L.push(`| **${cell(f.word)}** | ${cell(f.gloss)} | ${cell(f.seen)} |`); }
  L.push('', `## English to ${b.name}`, ''); i = '';
  for (const e of b.en) { const k = initial(plain(e.g)); if (k !== i) { L.push('', '### ' + (i = k) + ' (English)', '', '| English | ' + b.name + ' |', '|---|---|'); } L.push(`| ${cell(e.g)} | ${e.ws.map(w => (w.from === 'grown' ? '• ' : '') + '**' + cell(w.word) + '**').join(', ')} |`); }
  L.push('', '## Things to say', ''); for (const g of b.says) { L.push('### ' + (g.fresh ? '• ' : '') + g.h, '', '| ' + b.name + ' | English |', '|---|---|'); for (const [a, e, n] of g.ls) L.push(`| **${cell(a)}** | ${cell(e)}${n ? ' *' + cell(n) + '*' : ''} |`); L.push(''); }
  if (b.names) { L.push('## Names', '', b.names.rule, '', '| Women | Meaning | Men | Meaning |', '|---|---|---|---|'); for (let j = 0; j < Math.max(b.names.f.length, b.names.m.length); j++) { const f = b.names.f[j] || ['', ''], m = b.names.m[j] || ['', '']; L.push(`| ${f[0]} | ${f[1]} | ${m[0]} | ${m[1]} |`); } L.push(''); }
  if (b.t === 'keilan') L.push('How the Originals’ names work is in [NAMES.md](../NAMES.md).', '');
  L.push('Written by `node tools/tongues/build.cjs`. Change `tools/tongues/grown.txt`, `sentences.txt` or `grammar.md`, not this page.', '');
  return L.join('\n').replace(/\n{3,}/g, '\n\n');
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const INK = { saro: '#7a3b1d', talo: '#2f5a3a', hiromb: '#1f5564', keilan: '#6b2f3c', bigbaka: '#5a4320', nasi: '#4b3a6b', tolvaana: '#55554a' };
function html(b) {
  const dot = w => w.from === 'grown' ? '<span class=n>•</span> ' : ''; let h = `<!doctype html><html lang=en><meta charset=utf-8><title>${b.name} dictionary</title><style>
@page{size:390pt 700pt;margin:34pt 26pt 40pt}:root{--k:${INK[b.t]}}*{box-sizing:border-box}body{margin:0;font:12.5pt/1.42 "Bitstream Charter","DejaVu Serif",serif;color:#1c1a17}
h1{font-size:40pt;line-height:1.05;margin:0 0 10pt;padding-top:150pt;color:var(--k);font-weight:700}.c{height:540pt}.c p{font-size:14pt;margin:0 0 12pt}
h2{font-size:22pt;color:var(--k);margin:0 0 10pt;page-break-before:always;break-after:avoid}h3{font-size:17pt;color:var(--k);margin:15pt 0 4pt;border-bottom:1pt solid var(--k);break-after:avoid}h3.g{border:0;font-size:14pt}
.e{margin:0;padding:3.2pt 0 3.2pt 12pt;text-indent:-12pt;break-inside:avoid;border-bottom:.4pt solid #e3ddd3}.e b{font-size:13.5pt}.m{color:#6b665e;font-size:10.5pt;font-style:italic}.n{color:var(--k);font-weight:700}
ul{margin:0;padding:0;list-style:none}li{font-size:12pt;margin:0 0 5.5pt;break-inside:avoid}.s{margin:0 0 8pt;break-inside:avoid}.s b{font-size:13.5pt}.s span{display:block}.s .m{display:block}table{border-collapse:collapse;width:100%}td{padding:3pt 4pt 3pt 0;border-bottom:.4pt solid #e3ddd3;vertical-align:top}tr{break-inside:avoid}</style>`;
  h += `<div class=c><h1>${b.name}</h1><p>${esc(b.who)}</p><p>${b.W.length} words, both ways, with sentences${b.names ? ' and names' : ''}.</p>${b.fresh.length ? `<p><span class=n>•</span> marks the ${b.fresh.length} words made since the Language Brief. They wait for your yes.</p>` : ''}<p class=m>Esmaru</p></div>`;
  h += '<h2>How it works</h2><ul>' + b.rules.map(r => '<li>' + (r.startsWith('NEW ') ? '<span class=n>•</span> ' : '') + rich(r.replace(/^NEW /, '')) + '</li>').join('') + '</ul>';
  let i = ''; h += `<h2>${b.name} to English</h2>`; for (const w of b.W) { const k = initial(w.word); if (k !== i) h += `<h3>${i = k}</h3>`; h += `<p class=e>${dot(w)}<b>${esc(w.word)}</b> &nbsp;${esc(w.gloss)}${w.made ? ` <span class=m>${esc(w.made)}</span>` : ''}</p>`; }
  if (b.forms.length) h += '<h2>Words with their endings</h2>' + b.forms.map(f => `<p class=e><b>${esc(f.word)}</b> &nbsp;${esc(f.gloss)} <span class=m>${esc(f.seen)}</span></p>`).join('');
  i = ''; h += `<h2>English to ${b.name}</h2>`; for (const e of b.en) { const k = initial(plain(e.g)); if (k !== i) h += `<h3>${i = k}</h3>`; h += `<p class=e>${esc(e.g)} &nbsp;${e.ws.map(w => dot(w) + '<b>' + esc(w.word) + '</b>').join(', ')}</p>`; }
  h += '<h2>Things to say</h2>'; for (const g of b.says) h += `<h3 class=g>${g.fresh ? '<span class=n>•</span> ' : ''}${esc(g.h)}</h3>` + g.ls.map(([a, e, n]) => `<div class=s><b>${esc(a)}</b><span>${esc(e)}</span>${n ? `<span class=m>${esc(n)}</span>` : ''}</div>`).join('');
  if (b.names) h += `<h2>Names</h2><p>${esc(b.names.rule)}</p>` + ['f', 'm'].map(s => `<h3 class=g>${s === 'f' ? 'Women' : 'Men'}</h3><table>` + b.names[s].map(([n, g]) => `<tr><td><b>${esc(n)}</b><td>${esc(g)}</tr>`).join('') + '</table>').join('');
  return h;
}
const books = Object.keys(T.NAME).map(book);
for (const b of books) fs.writeFileSync(path.join(OUT, FILE[b.t] + '.md'), markdown(b));
fs.writeFileSync(path.join(OUT, 'README.md'), ['# The languages of Esmaru', '', 'A dictionary for each language, both ways, with how it works, things to say and names. Jessie, 27 Dec 2026: “Create a dictionary for each language.”', '', '| Language | Who speaks it | Words | New, waiting for Jessie | |', '|---|---|---|---|---|',
  ...books.map(b => `| [${b.name}](${FILE[b.t]}.md) | ${b.who.split(/[.:] /)[0].replace(/\.$/, '')} | ${b.W.length} | ${b.fresh.length || ''} | [PDF](${FILE[b.t]}.pdf) |`), '',
  '## Growing them', '', 'Jessie, 27 Dec 2026: “As you write the scripts for the mainland people, make sure to like develop their languages as you do that.” So when a script gives a line to somebody from the mainland:', '',
  '1. Write it in their own language first, with the words in their dictionary. `node tools/tongues/check.cjs --word "friend"` finds a word in every language at once.', '2. When a word is missing, make it in all three mainland languages at once, in `tools/tongues/grown.txt`: out of words they already have, with that language’s own endings. Say how it was made.', '3. Put sentences other people could use in `tools/tongues/sentences.txt`.', '4. Check the words, the grammar and the sense: `node tools/tongues/check.cjs saro "Mi taa teeli ngiri. | I saw water."`, or `--script <name>` for a whole script. It says RIGHT, LOOK, WRONG or CAN’T TELL, and why. [How the checkers work](../LANGUAGE-CHECKERS.md).', '5. `node tools/tongues/build.cjs --pdf` writes the dictionaries again. Give the Language Brief its dated page.', '',
  'The three mainland languages are invented and must take no word from a real one. Every new word waits for Jessie’s yes; `node tools/tongues/check.cjs --approve saro <word>` takes its dot away.', '',
  '## Not here yet', '', '- **Abla** and **Meisvaana**, two later mixed languages, have a handful of lines in the game (`TONGUES118`, `source/main/034-story-v118.js`) and no word list.', '- **Shore talk**, the first trade jargon, is six phrases (`CONTACT72`, `source/main/011`).', '- **Yusuf’s Arabic and the Castilian of 1495** are real languages. They need sources, not invention.', ''].join('\n'));
/* the game's own book gets every word it lacks: the ones people already say (NEWW, TOPNEW13) and the new ones Jessie approved */
{ const G = {}; for (const t of ['saro', 'talo', 'hiromb', 'bigbaka', 'nasi']) { const W = T.words(t).filter(w => w.from === 'approved' || (w.from === 'game' && !T.inBook.has(t + w.word))); if (W.length) G[t] = W.map(w => [w.word, w.gloss]); }
  fs.writeFileSync(path.join(__dirname, '..', '..', 'source', 'main', '055zzzzzzv-words.js'), `/* ===================== [WORDS 16] BEGIN · owner claudeA · HH.words16 =====================
   Words for the book of tongues (Languages in the town; Faith & culture): what people already say but the book did not list, and the
   words made for the scripts since the Language Brief, once approved. Jessie, 27 Dec 2026: "You can make the call".
   Written by node tools/tongues/build.cjs from tools/tongues/grown.txt and approved.json. Change those, not this file.
   How the words were made, and what they were checked against: docs/LANGUAGE-CHECKERS.md. Nothing here runs per frame. */
HH.words16 = (() => {
  const W = ${JSON.stringify(G)};
  const api = { n: 0, err: null };
  try { for (const t in W) { const L = LANG11.extra[t] || (LANG11.extra[t] = []); for (const w of W[t]) if (!L.some(x => x[0] === w[0])) { L.push(w); api.n++; } } } catch (x) { api.err = x.message; }
  return api;
})();
/* ===================== [WORDS 16] END ===================== */
`); }
console.log(books.map(b => `${b.name} ${b.W.length} words, ${b.en.length} English entries, ${b.fresh.length} new`).join('\n'));
if (process.argv.includes('--pdf')) (async () => {
  const { chromium } = require('playwright'), B = await chromium.launch(), p = await B.newPage();
  for (const b of books) { await p.setContent(html(b)); await p.pdf({ path: path.join(OUT, FILE[b.t] + '.pdf'), preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:8pt serif;color:#888;width:100%;text-align:center">${b.name} · <span class=pageNumber></span></div>` }); }
  await B.close();
})();
