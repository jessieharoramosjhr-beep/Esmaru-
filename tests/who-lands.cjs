/* A settlers' ship lands in the Story and its people stay who the ship's list said they are (WHOCAME17, 055zzz7z). Who is on the lists: tests/who-came.cjs.
   Started from the title on the virtual controller; the ship is called for by name. Then the world is saved and loaded as data and the same people are looked for again.
   node tests/who-lands.cjs */
process.env.START_ONLY='1';process.env.PAD=process.env.PAD||'1';process.argv[2]='The Story';
const TO=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},400000);
require('./wild-arrivals.cjs').then(async({page,browser,server,errors})=>{
  const J=async s=>JSON.parse(await page.evaluate(x=>window.__fix111.ev(x),'JSON.stringify('+s+')'));let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
  for(let i=0;i<60&&!await J('!!(running&&city112())').catch(()=>false);i++)await page.waitForTimeout(1000);ok(await J('!!(running&&city112())'),'the Story runs');
  const r=await J(`(()=>{const C=city112(),id='shipT'+Date.now()%1000;let k=0,m;for(k=0;k<40;k++){m=manifest112(id+k);if(m.some(q=>q.of17)&&m.some(q=>q.group==='prisoners')&&m.some(q=>q.group==='sexWorkers'))break}C.scheduleArrival({id:id+k,day:dayCount,manifest:m});const sh=C.ships().find(s=>s.id===id+k),okd=landShip112(sh),V=ents.filter(e=>e.v&&e.v.arrival112===id+k);
    return {okd,err:WHOCAME17.err,n:m.length,V:V.map((e,i)=>({i,g:m[i].group,name:e.v.name,age:e.v.age,sex:e.v.sex,kid:!!m[i].of17,par:(e.v.parents66||[]).map(p=>p.name),home:e.v.home||0,job:e.v.job&&e.v.job.k||'',past:e.v.dna.past17||null,stand:WHOCAME17.standing(e.v.dna),of:WHOCAME17.of(e,e.v.dna),top:e.v.dna.out&&e.v.dna.out.everyday&&e.v.dna.out.everyday.topC}))}})()`);
  ok(r.okd&&!r.err&&r.V.length===r.n,'the ship lands with everybody on it'+(r.err?' '+r.err:''));for(const v of r.V)console.log('    '+[v.name,v.age,v.g,v.of,v.past&&(v.past.deed||v.past.true||v.past.k)||'',v.par.length?'child of '+v.par.join(' and '):''].join(' · '));
  const free=r.V.filter(v=>v.g!=='enslaved');ok(free.every(v=>/\s/.test(v.name))&&new Set(free.map(v=>v.name)).size===free.length,'all with a first and a last name, none twice');
  for(const v of r.V.filter(v=>v.kid)){const p=r.V.filter(o=>v.par.includes(o.name)),f=p.find(o=>o.sex==='m')||p[0];ok(p.length&&v.name.split(' ').slice(1).join(' ')===f.name.split(' ').slice(1).join(' '),v.name+', '+v.age+', has the name of '+f.name);ok(v.home===f.home,'and lives where they do')}
  ok(r.V.filter(v=>v.g==='prisoners'||v.g==='sexWorkers').every(v=>v.of==='rough'),'prisoners and the women under a licence are in rough cloth');ok(r.V.some(v=>v.of==='plain'),'the others in country wool');ok(r.V.filter(v=>v.kid).every(v=>!v.job||/student|apprentice/.test(v.job)),'no child has a grown person\u2019s work');
  const again=await J(`(()=>{const d=JSON.parse(JSON.stringify(worldSnapshot63())),t=JSON.stringify(d);return ${JSON.stringify(r.V.map(v=>v.name))}.map(n=>t.includes(JSON.stringify(n))).every(Boolean)&&/"past17"/.test(t)})()`);ok(again,'and their names and pasts are in the save');
  const bad=(errors||[]).filter(e=>!/favicon|404/.test(String(e)));ok(!bad.length,'no page errors '+bad.slice(0,2).join(' | '));console.log(fails?fails+' FAILED':'ALL PASS');clearTimeout(TO);await browser.close();server.close();process.exit(fails?1:0);
}).catch(e=>{console.log('FAIL',String(e&&e.stack||e).slice(0,600));process.exit(1)});
