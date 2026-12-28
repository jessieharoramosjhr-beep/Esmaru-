/* The ground is made once, behind the loading screen (055zzzzzzze), and the quiet save every half minute does not stop the picture (055zzzzzzzf), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
     1. the world was tidied before the first piece of ground was made, and no piece is sent back for it in play;
     2. every one of the 400 pieces is, number for number, what it would be if it were made now, or it is on the list "to be safe" and is right once that list has been gone through; in no column is the light out of date;
     3. the rounds "to be safe" wait their turn: no more than two pieces a second, the nearest first, none in the same picture as another, and no more once sixteen in a row came out as they were; a scene behind the dark still gets them all at once;
     4. a save is the same, letter for letter, made the old way and the new, also a long one with the table of looks; what is read back is the island as it was, and a damaged one is still refused;
     5. saved and started again: tidied again, every piece right again.
   Run: node tests/start-and-save.cjs   Picture: qa/start-and-save/ */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), os = require('os'), path = require('path'), QA = path.join(__dirname, '../qa/start-and-save'); fs.mkdirSync(QA, { recursive: true });
const PRE = process.env.PRE_INIT = path.join(os.tmpdir(), 'esmaru-ground-' + process.pid + '.js');
/* every piece of ground is summed up as it is made: when, and whether it came out as it was */
const SEED = Number(process.env.SEED || 905357006);   /* always the same island, so that two runs can be compared */
fs.writeFileSync(PRE, `(() => { window.__seed = ${SEED}; window.__GA = { log: [], sum: {} }; const iv = setInterval(() => { if (!window.__fix111) return; clearInterval(iv); __fix111.ev(\`(() => { const G = window.__GA, fb = new Float32Array(1), ib = new Int32Array(fb.buffer),
  h = A => { if (!A) return 0; let s = 0x811c9dc5 ^ A.length; for (let i = 0; i < A.length; i++) { fb[0] = A[i]; s = Math.imul(s ^ ib[0], 0x01000193); } return s >>> 0; };
  G.hash = r => [h(r.V), h(r.I), h(r.WV), h(r.WI), h(r.EV), h(r.EI), r.RV.map(h), r.RI.map(h), r.FV.map(h), r.FI.map(h)].join(' ');
  const m0 = meshChunk; meshChunk = function (c) { const r = m0.apply(this, arguments); if (G.quiet) return r; const i = c.cx + c.cz * NCX, n = G.hash(r); G.log.push([performance.now(), i, !!running, G.sum[i] === n, HH.ground16.now === i, !!(HH.warmIsland16 && HH.warmIsland16.holding)]); G.sum[i] = n; return r; }; return 1; })()\`); }, 4); })();`);
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 840000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  await page.evaluate(() => { const P = WebGLRenderingContext.prototype; for (const k of ['drawArrays', 'drawElements']) P[k] = function () {}; });   /* nothing is painted from here on: this is about what is made */
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).catch(() => false))) b.click(); return true; }).catch(() => false); if (!open) break; await wait(700); } };
  const settle = async () => { for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 1) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(2500); } await clear(); };
  const walk = async n => { await page.evaluate(() => window.__padAxis(1, -1)); for (let i = 0; i < n; i++) { await page.evaluate(x => window.__padAxis(2, x), [.4, -.4, 0][i % 3]); await wait(1000); } await page.evaluate(() => { window.__padAxis(1, 0); window.__padAxis(2, 0); }); };
  const pieces = async name => {
    await page.waitForFunction(() => window.__fix111.ev('dirtyChunks.size===0'), null, { timeout: 120000, polling: 100 }).catch(() => {});
    const r = await J(`(()=>{const G=window.__GA,L=G.log;let n=0,play=0,same=0,under=0,safe=0,safeSame=0,most=0,at=[];for(const [t,i,run,eq,list,held] of L){if(!run){n++;continue}if(held){under++;continue}/* behind the loading picture of the island (055zzzzzzzi) */if(list){safe++;if(eq)safeSame++}else{play++;if(eq)same++}at.push(t)}for(let a=0,b=0;b<at.length;b++){while(at[b]-at[a]>1000)a++;most=Math.max(most,b-a+1)}
      const left=dirtyChunks.size;let differ=0,late=0,which=[],compared=0;const wait=HH.ground16.later;G.quiet=true;try{for(const c of chunks){const i=c.cx+c.cz*NCX;if(dirtyChunks.has(i))continue;compared++;if(G.sum[i]!==G.hash(meshChunk(c))){if(wait.has(i))late++;else differ++;which.push(i+(wait.has(i)?' waits':''))}}}finally{G.quiet=false}
      const a=topOpq.slice(),b=topAny.slice();let stale=0;for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){recalcCol(x,z);const i=x+z*SX;if(a[i]!==topOpq[i]||b[i]!==topAny[i])stale++}G.log=[];
      const g=HH.ground16;return{behind:n,under,play,same,safe,safeSame,let:g.let,most,left,compared,differ,late,which:which.slice(0,12),stale,tidied:g.tidied,ms:g.ms,fed:g.fed,spared:g.spared,later:g.later.size,on:g.on,err:g.err}})()`);
    console.log('    ' + name, JSON.stringify(r)); return r; };

  /* whatever waits "to be safe" is made at once: then nothing at all may differ */
  const after = async name => { await G('HH.settle16();1'); const r = await pieces(name); ok(r.compared === 400 && r.differ === 0 && r.late === 0, 'and once the list "to be safe" has been gone through, all ' + r.compared + ' are right'); };

  await settle(); await walk(24); console.log('    island ' + await J('SEED'));
  const one = await pieces('first start'); ok(one.under < 60, 'behind the loading picture of the island ' + one.under + ' pieces more (every one of the 121 round her until 28 Dec, for nothing)');
  ok(one.on && !one.err && one.tidied === 1 && one.behind === 400, 'the world was tidied before the first of the ' + one.behind + ' pieces was made (' + one.ms + ' ms, behind the loading screen)');
  ok(one.play < 200 && one.same < 45, 'in the first minute of play ' + one.play + ' pieces were made again because something changed, of them ' + one.same + ' for nothing'); ok(one.safe < 45 && (one.safe === one.safeSame ? one.safe <= 18 : true), 'and ' + one.safe + ' "to be safe", of which ' + one.safeSame + ' came out as they were; ' + one.let + ' more were let go');
  ok(one.compared === 400 && one.differ === 0 && one.stale === 0, 'all ' + one.compared + ' pieces are what they would be if they were made now, but for ' + one.late + ' on the list "to be safe"; no column\'s light is out of date (' + one.stale + ')');
  await after('first start, gone through');
  /* 2b. a road laid just past a piece's edge, and only its own piece sent back: the light on the next piece reaches that far */
  const edge = await J(`(()=>{const g=HH.ground16,n0=g.rim;let best=null,far=1e9;for(let cz=3;cz<NCZ-3;cz++)for(let cx=3;cx<NCX-3;cx++)for(let k=3;k<13;k++){const x=cx*CH+k,z=cz*CH+1,i=x+z*SX,h=terrainHeights[i];if(h<SEA+2||roadT[i]||!natTop(world[IDX(x,h,z)],x,h,z)||terrainHeights[i-SX]===h)continue;const d=Math.hypot(x-P.x,z-P.z);if(d<6||d>far)continue;const a=vShade(x,z-1);roadT[i]=1;const b=vShade(x,z-1);roadT[i]=0;if(Math.abs(a-b)<.01)continue;far=d;best=[x,h,z,+a.toFixed(3),+b.toFixed(3)]}if(!best)return null;roadT[best[0]+best[2]*SX]=1;const own=(best[0]>>4)+(best[2]>>4)*NCX;dirtyChunks.add(own);return{at:best,n0,own,above:dirtyChunks.has(own-NCX)}})()`);
  await wait(3000); const dug = await pieces('a road past an edge'), asked = await J('HH.ground16.rim'); ok(edge && !edge.above && asked > edge.n0 && dug.differ === 0 && dug.late === 0, 'a road just past the edge of a piece: ' + JSON.stringify(edge) + ', the light on the next piece is right too (' + (asked - edge.n0) + ' asked for it)'); await J(`(()=>{const x=${edge && edge.at[0]},z=${edge && edge.at[2]};roadT[x+z*SX]=0;dirtyChunks.add((x>>4)+(z>>4)*NCX);return 1})()`); await wait(2000);

  /* 3. the rounds to be safe */
  const net = await J(`(()=>{const g=HH.ground16,L=g.later;while(L.size)g.flush();for(const i of [...dirtyChunks])dirtyChunks.delete(i);for(let i=0;i<40;i++)L.add(i);g.calm=-1e6;window.__GA.log=[];return{later:L.size,now:dirtyChunks.size,f:g.fed}})()`); await wait(4000);
  const fed = await J(`(()=>{const g=HH.ground16,L=window.__GA.log.filter(e=>e[1]<40).map(e=>e[0]);let least=1e9;for(let i=1;i<L.length;i++)least=Math.min(least,L[i]-L[i-1]);return{fed:g.fed-${net.f},made:L.length,least:Math.round(least),left:g.later.size}})()`);
  await G('HH.ground16.calm=0;1'); await page.waitForFunction(() => window.__fix111.ev('HH.ground16.later.size===0'), null, { timeout: 60000, polling: 100 }).catch(() => {}); const enough = await J(`(()=>{const g=HH.ground16,r={calm:g.calm,fed:g.fed-${net.f},let:g.let,left:g.later.size};for(let i=0;i<40;i++)g.later.add(i);return r})()`); console.log('    enough', JSON.stringify(enough));
  ok(enough.calm === 16 && enough.left === 0 && enough.fed < 34 && enough.let > 0, 'after sixteen in a row that came out as they were the rest are let go (' + enough.fed + ' made in all)');
  const all = await J(`(()=>{const g=HH.ground16,n=g.later.size,r=HH.settle16();return{had:n,r,later:g.later.size,now:dirtyChunks.size}})()`); console.log('    to be safe', JSON.stringify(net), JSON.stringify(fed), JSON.stringify(all));
  ok(net.later === 40 && net.now === 0 && fed.fed >= 1 && fed.fed <= 9 && fed.least > 400 && fed.left > 20, 'forty pieces "to be safe": ' + fed.fed + ' in four seconds, never two within ' + fed.least + ' ms'); ok(all.r === true && all.later === 0 && all.now >= all.had, 'and all of them at once when a scene opens behind the dark');

  /* 4. the save */
  const save = await J(`(()=>{const Q=HH.quickSave16,key=slotKey(curSlot),now0=Date.now,pn=performance.now.bind(performance),t=now0();const once=(on,th)=>{Q.on=on;const h=SAVE112.threshold;if(th)SAVE112.threshold=th;try{const a=pn();saveGame();return{s:localStorage.getItem(key),ms:pn()-a}}finally{SAVE112.threshold=h;Q.on=true}};Date.now=()=>t;
    try{once(false);once(true);const a=once(false),b=once(true),e0=Q.early,k0=Q.known,c=once(false,5000),d=once(true,5000);let i=0;while(i<a.s.length&&a.s[i]===b.s[i])i++;const back=readSave(),flat=back.edits,m=new Map();for(let j=0;j<flat.length;j+=2)m.set(flat[j],flat[j+1]);let wrong=0;for(const [k,v] of edits)if(m.get(k)!==v)wrong++;
      let refused='';{const s=JSON.parse(b.s);s.edits66.hash^=1;try{unpackWorld66(s);refused='no'}catch(err){refused=err.message}}
      return{same:a.s===b.s,at:a.s===b.s?-1:[i,a.s.slice(i-40,i+40),b.s.slice(i-40,i+40)],long:a.s.length,table:c.s===d.s,has:!!JSON.parse(d.s).dna112,old:+a.ms.toFixed(1),neu:+b.ms.toFixed(1),edits:edits.size,read:m.size,wrong,refused,packed:Q.packed,early:Q.early,known:Q.known,err:Q.err}}finally{Date.now=now0}})()`);
  console.log('    save', JSON.stringify(save)); ok(save.same === true && save.long > 1000, 'the save is the same, letter for letter (' + save.long + ' letters, ' + save.edits + ' changed blocks): ' + save.old + ' ms before, ' + save.neu + ' ms now'); ok(save.table === true && save.has === true, 'and so is a long one with the table of looks');
  ok(save.read === save.edits && save.wrong === 0 && save.refused === 'Damaged voxel save', 'read back, every block is what it was; a damaged save is refused'); ok(save.early > 0 && save.known > 0 && !save.err, 'packed before it became text ' + save.early + ' times');

  /* 5. saved and started again */
  await G('saveGame()'); await G('window.__GA.log=[];1'); await G('startGame(mode,true)'); await wait(2500); await page.waitForFunction(() => window.__fix111.ev('running===true'), null, { timeout: 180000, polling: 500 }).catch(() => {}); await settle(); await walk(16);
  const two = await pieces('started again'); ok(two.tidied === 2 && two.behind === 400 && !two.err && two.play < 200 && two.same < 45 && two.safe < 45, 'started again from the save: tidied first again, ' + two.play + ' pieces made again in play, ' + two.same + ' of them for nothing, and ' + two.safe + ' "to be safe"'); ok(two.compared === 400 && two.differ === 0 && two.stale === 0, 'and every piece is right, but for ' + two.late + ' on the list'); await after('started again, gone through');
  await page.screenshot({ path: path.join(QA, 'screen.jpg'), type: 'jpeg', quality: 80 }).catch(() => {});
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2))); try { fs.unlinkSync(PRE); } catch (_) {}
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
