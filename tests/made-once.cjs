/* Nobody's body is made twice at the birthday supper, in Ralena's memory of the raid or when Aulinai comes, as an iPhone 13 on the virtual Xbox controller. Work sheet 75, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "I can't even play the first supper without it like glitching out". Found on 29 Dec by playing the whole of it (tools/perf/play.cjs): Lisuna's old body was made and thrown away
   again all through the meal, 53 times in 50 seconds, and two fifths of everything the processor did went into that; in the memory the same three of the Pale were made every three seconds, too fine for how
   small they stood and never drawn; and Aulinai's was made in one go in the picture she steps out of the trees in.
     1. at the table: the same body (whose, how old it is, which clothes, how fine) is never made a second time, and none is made and lost;
     2. in the memory: none of its people is made, they were all ready behind the dark. One or two neighbours who still waited when the supper was skipped may come, in steps (back at the table the scene's clock stands still while Ralena breathes: that is not the memory any more);
        And whoever has a model of their own there is drawn with it from the first picture on: until 29 Dec their old body stood in for one to three pictures (the raider, who rows away farther than his is drawn, is not counted);
     3. from the memory to the run after Aulinai: no body is made in one go, hers is there before she is, and where she stands was worked out beforehand;
     4. no page errors.
   The table first (TABLE seconds, 25), then the supper is skipped to the memory (hold Y) and played on to the run. About four minutes.
   Run: node tests/made-once.cjs      GAME=/other/game to see an older build fail */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync } = require('node:child_process'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-once-')), TABLE = +(process.env.TABLE || 25);
const probe = () => { const iv = setInterval(() => { if (!(window.__fix111 && window.HH && HH.bodySteps16 && HH.unseen16 && HH.birthday16)) return; clearInterval(iv);
  __fix111.ev(`(()=>{const R=window.__R16={made:[],lost:0,parts:[]},T=()=>performance.now();let where='before';
    const part=()=>{const B=HH.birthday16.trace?.();if(HH.islandNight.active&&document.body.classList.contains('pursuit16'))return 'run';if(!window.__q?.on)return 'dark';if(!B)return 'dark';return B.inside?'memory':B.ralena||B.time>223.9?'after':'table'};
    const b0=buildHuman;buildHuman=function(dn,age,ok){const a=T(),r=b0.apply(this,arguments),ms=T()-a,c=C117.cast.find(q=>q.dna&&q.dna.uid===dn.uid),e=ents.find(e=>e&&e.v&&e.v.dna&&e.v.dna.uid===dn.uid);
      R.made.push([part(),[dn.uid,dn._v,ok,HU.res].join(':'),(c&&c.who)||(e&&e.v.name)||dn.storyWear16||'?',ms>1.5?+ms.toFixed(0):0,c?1:0]);return r};
    R.old={};const tk=PEOPLE16.take;PEOPLE16.take=function(dn,name,dist){const e=tk.apply(this,arguments);if(e===null&&dist<10&&PEOPLE16.own.has(name)&&part()==='memory')R.old[name]=(R.old[name]||0)+1;else if(e&&part()==='memory')R.worn=(R.worn||0)+1;return e};
    setInterval(()=>{R.lost=HH.bodySteps16.lost;const p=part();if(p!==where){where=p;R.parts.push(p)}window.__say=JSON.stringify(R)},200)})()`); }, 200); };
fs.writeFileSync(path.join(dir, 'probe.js'), '(' + probe + ')()');
const run = env => { const r = spawnSync(process.execPath, [path.join(__dirname, '../tools/perf/play.cjs')], { env: { ...process.env, INIT: path.join(dir, 'probe.js'), FROM: 'supper', DEVICE: 'iphone', OUT: dir, ...env }, encoding: 'utf8', timeout: 420000, maxBuffer: 1e8 });
  const say = /SAYS (\{.*\})/.exec(r.stdout), rep = JSON.parse(fs.readFileSync(path.join(dir, 'iphone-supper.json'), 'utf8')); if (!say) { console.log(r.stdout.slice(-1500), r.stderr.slice(-500)); throw Error('nothing was said'); }
  return { R: JSON.parse(say[1]), errs: rep.errs, line: /AFTER THE DARK.*/.exec(r.stdout)[0], long: rep.rows.slice(0, 2).map(q => q.at + ' s ' + q.ms + ' ms: ' + q.top.filter(n => !/^(run|follow)@/.test(n)).slice(0, 4).join(' < ')) }; };
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const twice = L => { const n = new Map(); for (const [, k, who] of L) n.set(k, [(n.get(k)?.[0] || 0) + 1, who]); return [...n].filter(([, v]) => v[0] > 1).map(([k, v]) => v[1] + ' x' + v[0] + ' ' + k); };
const a = run({ SECS: String(TABLE), MEMORY: '' }), t = a.R.made.filter(m => m[0] === 'table'); console.log('     ', a.line);
ok(!twice(t).length && !a.R.lost, 'at the table (' + TABLE + ' s) ' + t.length + ' bodies were made, none of them twice ' + JSON.stringify(twice(t).slice(0, 4)) + ', none lost (' + a.R.lost + ')');
const b = run({ SECS: '128', MEMORY: '1' }), of = p => b.R.made.filter(m => m[0] === p); console.log('     ', b.line, JSON.stringify(b.R.parts), b.long);
ok((b.R.parts || []).includes('memory') && (b.R.parts || []).includes('run'), 'it was played through the memory to the run after Aulinai: ' + JSON.stringify(b.R.parts));
const mem = of('memory'), its = mem.filter(m => m[4] || m[3]); ok(!its.length && mem.length <= 2, 'in the memory of the raid none of its people was made (' + its.length + '), neighbours who still waited, in steps: ' + JSON.stringify(mem.slice(0, 5)));
ok(b.R.worn > 500 && !Object.keys(b.R.old).length, 'in the memory everybody near is in the body of their own from the first picture: ' + b.R.worn + ' times drawn, the old one stood in for ' + JSON.stringify(b.R.old));
const whole = of('after').concat(of('run')).filter(m => m[3]); ok(!whole.length, 'from there to the run no body was made in one go: ' + JSON.stringify(whole));
ok(of('after').some(m => /Aulinai/.test(m[2])) && !of('run').some(m => /Aulinai/.test(m[2])), 'Aulinai was ready before she came');
ok(!b.R.lost && !twice(b.R.made.filter(m => m[0] !== 'dark')).length, 'none made twice, none lost ' + JSON.stringify(twice(b.R.made.filter(m => m[0] !== 'dark')).slice(0, 4)));
ok(!a.errs.length && !b.errs.length, 'no page errors ' + JSON.stringify(a.errs.concat(b.errs).slice(0, 3)));
fs.rmSync(dir, { recursive: true, force: true }); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
