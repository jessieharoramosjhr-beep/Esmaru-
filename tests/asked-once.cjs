/* A question asked again and again inside one picture gets the answer it got the first time (055zzzzzzzb, the compass in 013), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
     1. trees by square: whether a trunk stands in the way is answered exactly as when every tree of the island was asked, also after one was cut, planted, grew or fell;
     2. what can be done here: while you stand before the same thing the lines on the screen use the list they have; another thing or person gets a new one in the same picture, and a pressed button always a fresh one;
     3. the objective card says the same words and is written only when they change;
     4. the compass: every letter, the mark and the distance stand where they stood when the strip was written anew in every picture;
     5. walking about, the list is used far more often than it is made (how often the browser lays the page out: tests/quiet-screen.cjs).
   Run: node tests/asked-once.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 600000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).catch(() => false))) b.click(); return true; }).catch(() => false); if (!open) break; await wait(700); } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  /* nothing is painted by the graphics card from here on: this is about the work before it */
  await page.evaluate(() => { const P = WebGLRenderingContext.prototype; for (const k of ['drawArrays', 'drawElements']) P[k] = function () {}; });
  const on = await J('({on:HH.once16.on,err:HH.once16.err,trees:treeCanopies.length,laid:HH.once16.laid})'); console.log('   ', JSON.stringify(on)); ok(on.on && !on.err && on.trees > 100, 'on, with ' + on.trees + ' trees');

  /* 1. every tree measured, then twelve thousand places asked both ways: near the trunks, far from them, high, low, small and wide bodies, and off the island */
  const trees = await J(`(()=>{let s=7;const R=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296,old=HH.once16.trunk0,L=treeCanopies;for(const t of L)try{plDressTree(t,spOf(t))}catch(_){}
    const ask=(n,where)=>{let d=0,hit=0;for(let i=0;i<n;i++){const t=L[R()*L.length|0],far=R()<.2,x=far?R()*(SX+20)-10:t.x+(R()-.5)*7,z=far?R()*(SZ+20)-10:t.z+(R()-.5)*7,y=t.y+R()*9-2.5,hw=[.2,.3,.45,.8,1.6,0][R()*6|0],a=old(x,y,z,hw),b=plTrunkHit(x,y,z,hw);if(a!==b)d++;if(a)hit++}return{where,d,hit,n}};
    const out=[ask(12000,'as it is')],o=HH.once16,k=o.laid,rad=L.map(t=>t._rad||0);const near=()=>{let i=0;for(let k=0;k<L.length;k++)if(L[k]._rad&&L[k]._phase!=='gone'&&L[k]._phase!=='fallen'&&(!i||L[k].y>SEA))i=k;return i};
    /* one taken away and another put down elsewhere, so the number is the same; one grown thick; one fallen */
    const i=near(),t=L[i],x0=t.x,z0=t.z,rest=()=>{for(let j=0;j<120;j++)plTrunkHit(5,5,5,.3)};L[i]=Object.assign({},t,{x:t.x+24>SX?t.x-24:t.x+24});rest();out.push(ask(3000,'one taken away, another planted'));const there=plTrunkHit(L[i].x,L[i].y+.5,L[i].z,.3),gone=old(x0,t.y+.5,z0,.3)===plTrunkHit(x0,t.y+.5,z0,.3);L[i]=t;
    const r0=t._rad;t._rad=3.4;rest();const wide=plTrunkHit(t.x+3.5,t.y+.5,t.z,.3);out.push(ask(3000,'one grown thick'));t._rad=r0;const p0=t._phase;t._phase='fallen';const fell=plTrunkHit(t.x,t.y+.5,t.z,.3);t._phase=p0;rest();
    const c0=o.asked,l0=o.looked;for(let j=0;j<4000;j++)plTrunkHit(R()*SX,20,R()*SZ,.3);return{out,there,gone,wide,fell,laid:o.laid-k,most:Math.max(...rad).toFixed(2),each:+((o.looked-l0)/(o.asked-c0)).toFixed(1)}})()`);
  console.log('    trees', JSON.stringify(trees)); ok(trees.out && trees.out.every(q => q.d === 0) && trees.out[0].hit > 500, 'a trunk in the way: the same answer as from asking every tree, ' + (trees.out && trees.out.reduce((a, q) => a + q.n, 0)) + ' times (' + (trees.out && trees.out[0].hit) + ' hits)');
  ok(trees.there && trees.gone && trees.wide && !trees.fell, 'one planted, one cut, one grown thick and one fallen are known at once'); ok(trees.each < 12, 'a body asks ' + trees.each + ' trees instead of ' + on.trees);

  /* 2. the list of what can be done, for the lines on the screen */
  const list = await J(`(()=>{const o=HH.once16,keep=[tgt,tgtEnt],e=ents.find(e=>e.v&&!e.dead&&e!==P)||null;try{tgtEnt=null;promptTick70();const a=o.lists;for(let i=0;i<4;i++)promptTick70();const same=o.lists-a;const k=o.kept;tgtEnt=e;promptTick70();const f1=actionsFor(),f2=actionsFor();return{same,kept:k,someone:!!e,fresh:f1!==f2,n:f1.length}}finally{[tgt,tgtEnt]=keep}})()`);
  console.log('    list', JSON.stringify(list)); ok(list.fresh, 'whoever acts gets a list made that very moment');
  const rows = await J(`(()=>{const o=HH.once16,keep=[tgt,tgtEnt],Q=props.filter(p=>p&&p.t&&!p.dead).slice(0,400),seen=[],make=p=>({x:p.x,y:p.y,z:p.z,b:0,prop:p});let n=0,bad=0,last=null;try{tgtEnt=null;for(const p of Q){tgt=make(p);promptTick70();const a=o.lists;promptTick70();if(o.lists!==a)bad++;const el=document.getElementById('pr70'),shown=el.textContent;o.on=false;PR70.key='';promptTick70();if(el.textContent!==shown)seen.push(shown.slice(0,60)+' | '+el.textContent.slice(0,60));o.on=true;PR70.key='';if(shown)n++}return{n,of:Q.length,bad,wrong:seen.length,seen:seen.slice(0,3)}}finally{[tgt,tgtEnt]=keep;o.on=true;PR70.key=''}})()`);
  console.log('    lines', JSON.stringify(rows)); ok(rows.of > 5 && rows.wrong === 0, 'before ' + rows.of + ' things, one after the other in the same picture, the lines say what they said before (' + rows.n + ' have something to say)'); ok(rows.bad === 0, 'and the second asking uses the list that is there');

  /* 3. the card: the same words with and without, and nothing is written when nothing changed */
  const card = await J(`(()=>{const o=HH.once16,el=document.getElementById('obj837');if(!el)return null;const real=Object.getOwnPropertyDescriptor(Node.prototype,'textContent').get,read=()=>[...el.children].map(q=>real.call(q)).join(' | ');objectiveTick837();const a=read(),w=o.wrote;for(let i=0;i<20;i++)objectiveTick837();const idle=o.wrote-w;o.on=false;objectiveTick837();const b=read();o.on=true;
    const q=el.querySelector('b');q.textContent='Another word';const now=real.call(q),said=q.textContent;q.textContent=a.split(' | ')[1];const w2=o.wrote;q.textContent=a.split(' | ')[1];return{a,b,idle,now,said,again:o.wrote-w2,shown:!el.classList.contains('hidden')}})()`);
  console.log('    card', JSON.stringify(card)); ok(card && card.a === card.b && card.a.length > 10, 'the card says the same words'); ok(card && card.idle === 0 && card.again === 0, 'twenty times asked, not once written anew'); ok(card && card.now === 'Another word' && card.said === card.now, 'whoever writes on it from outside is heard at once');

  /* 4. the compass, letter by letter, against the strip written the old way at the same moment */
  const comp = await J(`(()=>{const had=NAV69.target,yaw=P.yaw,out=[];let worst=0,n=0,miss=0;try{NAV69.target={x:P.x+40,y:P.y,z:P.z-55,title:'A place to walk to'};const E=guideEls837();
    for(let k=0;k<24;k++){P.yaw=k*.2731+.05;P1187Reset();guideTick837();if(E.c.classList.contains('hidden'))return{hidden:true};const s=E.c.querySelector('.strip'),box=s.getBoundingClientRect(),mid=q=>{const r=q.getBoundingClientRect();return(r.left+r.right)/2-box.left},now={};for(const b of s.children)if(getComputedStyle(b).visibility!=='hidden')now[b.textContent||'mark']=mid(b);const d=E.c.querySelector('.dist'),far=d.textContent,at=mid(d);
      /* as it was written: 013 before 1.14.30 */
      const head=(-P.yaw*180/Math.PI+360)%360,span=100,W=E.c.clientWidth||360,px=a=>(wrap837(a-head)/span*.5+.5)*W,q=guideTarget837();let h='';for(const [n,a] of CARD837){const r=wrap837(a-head);if(Math.abs(r)>span)continue;h+='<b style="left:'+px(a).toFixed(1)+'px" class="'+(n.length>1?'m':'')+'">'+n+'</b>'}
      const bear=(Math.atan2(q.x-P.x,-(q.z-P.z))*180/Math.PI+360)%360,rel=wrap837(bear-head),cl=Math.max(-span,Math.min(span,rel));h+='<i class="d'+(Math.abs(rel)>span?' edge':'')+'" style="left:'+px(head+cl).toFixed(1)+'px"></i>';const nodes=[...s.childNodes];s.innerHTML=h;const was={};for(const b of s.children)was[b.textContent||'mark']=mid(b);const edge=s.querySelector('i').className;s.textContent='';s.append(...nodes);
      const m=Math.hypot(q.x-P.x,q.z-P.z),txt=m<2.5?'here':Math.max(1,Math.round(m*3.281))+' ft';for(const c of new Set([...Object.keys(now),...Object.keys(was)])){n++;if(now[c]==null||was[c]==null){miss++;continue}worst=Math.max(worst,Math.abs(now[c]-was[c]))}worst=Math.max(worst,Math.abs(at-px(head+cl)));if(far!==txt||s.querySelector('i').className.trim()!==edge.trim())miss++}
    return{n,miss,worst:+worst.toFixed(2)}}finally{NAV69.target=had;P.yaw=yaw}})()`.replace('P1187Reset()', '(HH.play1187&&HH.play1187.state&&(HH.play1187.state.gK=null,HH.play1187.state.gT=-1e9))'));
  console.log('    compass', JSON.stringify(comp)); ok(comp && comp.n > 60 && comp.miss === 0 && comp.worst <= .15, 'every letter, the mark and the distance stand where they stood (' + (comp && comp.n) + ' looked at, at most ' + (comp && comp.worst) + ' points off)');

  /* 5. a stretch on foot, turning: the lines on the screen live on the list they have */
  await page.evaluate(() => window.__padAxis(1, -1)); for (let i = 0; i < 6; i++) { await page.evaluate(x => window.__padAxis(2, x), [.4, -.4][i % 2]); await wait(1000); } await page.evaluate(() => { window.__padAxis(1, 0); window.__padAxis(2, 0); });
  const end = await J('({on:HH.once16.on,err:HH.once16.err,laid:HH.once16.laid,kept:HH.once16.kept,lists:HH.once16.lists})'); console.log('   ', JSON.stringify(end)); ok(end.on && !end.err && end.kept > end.lists, 'the lines on the screen used the list they had ' + end.kept + ' times and had one made ' + end.lists + ' times');
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
