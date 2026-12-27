/* The walking camera of Lisuna's missions (055zzzzzz4, HH.shots16), played on the virtual Xbox controller. The player here steers by
   what the picture shows (tools/play/shots/lib.js): the marker, the strip at the top, what stands in the way. Checks that she stays
   in the picture, that no placed shot looks at the sky, that a shot lasts, that a walk has more than one kind, that nothing sends
   a broken number to the sound, and that her own eyes stay hers when they are chosen. Sheets: qa/walk-shots/.
   LEGS="dara:.55,lamp:.6" to choose; MAX seconds of each walk (60). */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), PORT = 7800 + process.pid % 150, OUT = path.join(ROOT, 'qa/walk-shots'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-shots-'));
const LEGS = (process.env.LEGS || 'dara:.55,longway:.55,lamp:.6,home:.7,ridge:.7,rescue:.9').split(',').map(x => x.split(':')), MAX = +process.env.MAX || 60;
const act = spawn(process.execPath, [path.join(ROOT, 'tools/play/shots/act.cjs')], { env: { ...process.env, ROOT, PORT, LEG: LEGS[0][0], TMPDIR: TMP }, stdio: ['ignore', 'pipe', 'inherit'] });
const post = code => new Promise((ok, no) => { const q = http.request({ port: PORT, method: 'POST' }, r => { let b = ''; r.on('data', d => b += d); r.on('end', () => /^THROW/m.test(b) ? no(new Error(b)) : ok(b)); }); q.on('error', no); q.end(code); });
let bad = 0; const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad++; };
const TRAP = `await page.evaluate(()=>{window.__trap=[];for(const k of['setTargetAtTime','setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime']){const f=AudioParam.prototype[k];AudioParam.prototype[k]=function(...a){if(a.some(x=>!Number.isFinite(+x))&&window.__trap.length<9)window.__trap.push(k+' '+a.join(',')+' '+new Error().stack.split('\\n').slice(2,6).join(' < '));return f.apply(this,a)}}})`;
const sheet = (name, shots) => post(`const p=await ctx.newPage();await p.setViewportSize({width:1600,height:${Math.ceil(shots.length / 4) * 243}});
  const I=${JSON.stringify(shots.map(s => [s.f, s.tag]))}.map(([f,t])=>'<div style="width:400px;height:243px;float:left"><img width=400 height=225 src="data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64')+'"><p style="margin:0 4px;font:12px/16px sans-serif">'+t+'</p></div>').join('');
  await p.setContent('<body style="margin:0;background:#000;color:#ddd">'+I);await p.screenshot({path:${JSON.stringify(path.join(OUT, name + '.jpg'))},type:'jpeg',quality:80});await p.close()`);
(async () => {
  await new Promise((ok, no) => { act.stdout.on('data', d => { const s = String(d); process.stdout.write(s); if (/READY/.test(s)) ok(); if (/FAILED/.test(s)) no(new Error(s)); }); act.on('exit', c => no(new Error('the runner ended ' + c))); });
  fs.mkdirSync(OUT, { recursive: true }); await post(TRAP); await post(fs.readFileSync(path.join(ROOT, 'tools/play/shots/lib.js'), 'utf8'));
  const kinds = new Set();
  for (const [leg, k] of LEGS) {
    const at = await post(`return await store.to('${leg}')`); check(/^at /.test(at), leg + ': on the walk'); if (!/^at /.test(at)) continue;
    const said = await post(`return await store.film({name:'${leg}',k:${k},every:3,max:${MAX}})`); if (/^ERR/.test(said)) { check(false, leg + ' ' + said); continue; }
    const D = JSON.parse(fs.readFileSync(path.join(TMP, 'esmaru-shots', leg, 'data.json'))), rows = D.rows.filter(r => r.see), whole = rows.filter(r => r.k[0] !== '~' && !r.k.startsWith('Eyes')), pct = (a, b) => Math.round(100 * a / Math.max(1, b));
    whole.forEach(r => kinds.add(r.k)); await sheet(leg, D.shots);
    const seen = pct(whole.filter(r => r.see.inp).length, whole.length), low = pct(whole.filter(r => r.see.hy < -.2).length, whole.length), placed = whole.filter(r => /Held|Far|Through/.test(r.k)), up = Math.max(0, ...placed.map(r => r.cp * 57.3)), wall = pct(whole.filter(r => r.see.solid).length, whole.length);
    const flash = D.cuts.filter((c, i) => i && c.why !== 'start' && D.cuts[i - 1].why !== 'start' && c.lasted < .5);
    console.log(`     ${leg}: ${D.sum.T} s, shots ${D.sum.shotShare}, ${D.cuts.length} changes, ${[...new Set(whole.map(r => r.k))].join(' ')}`);
    check(pct(rows.length, D.rows.length) >= 40, `${leg}: a shot on the screen for much of it (${D.sum.shotShare})`);
    check(seen >= 93, `${leg}: her head is in the picture (${seen}%)`); check(low <= 6, `${leg}: her head doesn't sink into the lower half (${low}%)`);
    check(up <= 27, `${leg}: a placed shot doesn't look at the sky (${up.toFixed(0)} degrees)`); check(wall <= 2, `${leg}: the lens stands in nothing solid (${wall}%)`);
    check(!flash.length, `${leg}: no shot is a flash (${flash.map(c => c.from + ' ' + c.lasted).join(', ') || 'none'})`);
  }
  if (!process.env.LEGS) check(kinds.size >= 3, 'different shots along the walks: ' + [...kinds].join(', '));
  // The stick is not touched through a cut: she has to walk on the way she was walking.
  const turn = JSON.parse((await post(`const o=[];for(const leg of ['longway','dara']){await store.to(leg);
    await page.evaluate(()=>{const Q=window.__pl;window.__hold();window.__blind(true);window.__lite=1;Q.k=.55;Q.on=true;Q.set=false;Q.ring.length=0;Q.tr=[];Q.stuck=Q.tries=Q.dodgeT=0;window.__a=null});
    /* a second at a time: the walk waits for a real timer now and then, and in one long call she never sets off */
    let r=null;for(let s=0;s<100&&!r;s++)r=await page.evaluate(s=>{const ev=window.__fix111.ev,Q=window.__pl,at=()=>ev('({n:HH.shots16.M.nCuts,k:HH.shots16.trace().kind,x:P.vx,z:P.vz})');let a=window.__a||at();
      for(let i=0;i<60;i++){window.__step(1,60,'window.__pl.tick()');const b=at();if(b.n!==a.n&&s>2&&a.k!=='Eyes'&&b.k!=='Eyes'&&Math.hypot(a.x,a.z)>.5){Q.on=false;window.__step(30,60);const c=at(),w=Math.atan2(c.x,c.z)-Math.atan2(a.x,a.z);
        return {cut:a.k+' to '+b.k,deg:Math.abs(Math.atan2(Math.sin(w),Math.cos(w))*57.3),v:Math.hypot(c.x,c.z)}}a=b}window.__a=a;return null},s);
    o.push(r)
    ;await page.evaluate(()=>{for(const i of [0,1,2])window.__padAxis(i,0)})}return JSON.stringify(o)`)).split('\n')[0]);
  for (const t of turn) if (t) check(t.deg < 30 && t.v > .3, `the stick held still through ${t.cut}: she turns ${t.deg.toFixed(0)} degrees`); else console.log('     no cut to hold the stick through on this one');
  if (!process.env.LEGS) check(turn.some(Boolean), 'a cut was met with the stick held');
  await post(`await G("S.shots16='off'");await store.to('dara');await page.evaluate(()=>{window.__hold();window.__step(240,60)})`);
  const own = JSON.parse(await post(`return JSON.stringify(await J('({live:HH.shots16.live,moon:HH.shots16.moon(.3)})'))`).then(s => s.split('\n')[0])); check(!own.live && !own.moon, 'her own eyes, when they are chosen, stay hers');
  const end = await post(`return JSON.stringify([errors,await page.evaluate(()=>window.__trap)])`), [errs, trap] = JSON.parse(end.split('\n')[0]);
  check(!errs.length, 'no page errors ' + errs.join(' | ')); check(!trap.length, 'no broken number reaches the sound ' + trap.join(' | '));
})().catch(e => { console.log('FAIL ' + (e.stack || e)); bad++; }).finally(() => { act.removeAllListeners('exit'); act.kill('SIGTERM'); setTimeout(() => { act.kill('SIGKILL'); fs.rmSync(TMP, { recursive: true, force: true }); console.log(bad ? bad + ' FAILED' : 'walk-shots: all passed'); process.exit(bad ? 1 : 0); }, 2500); });
