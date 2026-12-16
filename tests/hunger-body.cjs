/* Hunger and the body (055zzj, HUNGER16) and how it is tied into the rest of the island, on the virtual Xbox controller.
   - The player: no food takes you through thin, wasting, starving and dying, and the body ends far thinner than the base
     model; overeating while idle makes you fat; work builds muscle; an empty hunger bar no longer drains health.
   - MORTAL16: a starving villager loses heat faster on a cold night than a fed one; shivering costs fat.
   - SICK16: a starving villager is more likely to fall ill and more likely to die of it; the flux wastes the fed.
   - WEB16: someone who knows the land finds wild food in a hungry time; someone who doesn't, wastes.
   - Famine teaches food know-how; a death by hunger leaves a lean body that dries (ROT16) and witnesses who learn.
   - On the pad: A beside a starving villager, "Give ... food"; they fill out a little and remember it.
   Screenshots go to qa/hunger-body. Run: node tests/hunger-body.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'hunger-body'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|Not now|OK|Begin)/i.test(b.textContent.trim())); if (b) { b.click(); return true; } return false; }).catch(() => false); if (!open) break; await page.waitForTimeout(500); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof HUNGER16==='object'&&typeof BODYCOMP16==='object'&&typeof MORTAL16==='object'&&typeof SICK16==='object'&&typeof ROT16==='object'&&!!WEB16.F.built`), 'hunger, the body, the cold, sickness, the dead and the land are all loaded');
  ok(!errors.some(e => /invalid owner/.test(e)), 'every hook registered (no invalid owner)');

  /* ---------- the player ---------- */
  /* the shape is measured on a copy of the player's DNA (the founder, Don Alvaro, is drawn with his own fixed mesh) */
  await G(`(window.__h16shape=function(d){const c=JSON.parse(JSON.stringify(d));c.castId='h16.test';c.uid='h16'+(c._v||1)+'_'+Math.round((c.starve1||0)*100)+'_'+Math.round(c.fat*100);c._v=(c._v||1)+1;BODYCOMP16.fresh(c);const a=P.age||30;return{belly:BODYCOMP16.girth(c,a,'belly'),thigh:BODYCOMP16.size(c,a,'thighs'),arm:BODYCOMP16.size(c,a,'arms')}},1)`);
  const base = await J(`(()=>{const d=playerDNA();delete d.bm16;delete d.starve1;d.fat=.35;d.fit=.4;d.baseFit=.4;HUNGER16.bm(d);return Object.assign({fat:d.fat,fit:d.fit,r:HUNGER16.ratio(d)},__h16shape(d))})()`);
  console.log('    base', JSON.stringify(base));
  /* no food: a deficit a game day at a time, as an empty stomach gives */
  const fast = await J(`(()=>{const d=playerDNA(),seen=[];for(let k=0;k<40;k++){HUNGER16.change(d,-77*343*.9,0,1);HUNGER16.sync(d);const s=HUNGER16.stageOf(d);if(seen[seen.length-1]!==s)seen.push(s);if(s==='dying')break}
    return Object.assign({stages:seen,r:+HUNGER16.ratio(d).toFixed(3),st:d.starve1||0,fat:d.fat,fit:d.fit,cap:HUNGER16.cap()},__h16shape(d))})()`);
  console.log('    fast', JSON.stringify(fast));
  ok(['thin', 'wasting', 'starving', 'dying'].every(s => fast.stages.includes(s)), 'no food: thin > wasting > starving > dying (' + fast.stages.join(' > ') + ')');
  /* a man ends at Jessie's starved sculpt (055zzh, Dec 16): about .73 of the fed thigh and .83 of the arm */
  ok(fast.thigh < base.thigh * .85 && fast.arm < base.arm * .9 && fast.belly < base.belly, 'the starved body is far thinner than the base model (thigh ' + (fast.thigh / base.thigh).toFixed(2) + ', arm ' + (fast.arm / base.arm).toFixed(2) + ', belly ' + (fast.belly / base.belly).toFixed(2) + ')');
  ok(fast.cap[0] < .5 && fast.cap[2] < .8, 'the dying can barely run or walk (stamina ' + fast.cap[0] + ', speed ' + fast.cap[2] + ')');
  await G(`(P.stam=100,P.hp=100,1)`); await page.waitForTimeout(800);
  const capped = await J(`({stam:P.stam,hp:P.hp})`); ok(capped.stam <= 31 && capped.hp <= 46, 'stamina and health are held down while dying (' + JSON.stringify(capped) + ')');
  await G(`(()=>{try{P.yaw+=Math.PI;cam&&(cam.dist=3.2)}catch(_){}return 1})()`); await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, '1-the-player-starving.png') });
  /* overeating at rest: fat up, muscle not */
  const feast = await J(`(()=>{const d=playerDNA();delete d.bm16;delete d.starve1;d.fat=.35;d.fit=.4;delete d.famine1;HUNGER16.bm(d);const f0=d.fat,m0=d.fit;for(let k=0;k<12;k++){HUNGER16.change(d,77*343*.5,0,1);HUNGER16.sync(d)}return{f0,m0,fat:d.fat,fit:d.fit}})()`);
  ok(feast.fat > feast.f0 + .08 && Math.abs(feast.fit - feast.m0) < .05, 'eating far more than you need, idle, makes you fat (fat ' + feast.f0 + ' > ' + feast.fat + ', muscle ' + feast.fit + ')');
  const work = await J(`(()=>{const d=playerDNA();delete d.bm16;d.fat=.35;d.fit=.4;HUNGER16.bm(d);for(let k=0;k<12;k++){HUNGER16.change(d,-77*343*.05,.08,1);HUNGER16.sync(d)}return{fat:d.fat,fit:d.fit}})()`);
  ok(work.fit > .45 && work.fat < .35, 'climbing, running and fighting on a little less food: more muscle, less fat (' + JSON.stringify(work) + ')');
  /* every night: the day's surplus waits in the ledger and the body takes it in its sleep */
  await G(`(()=>{const d=playerDNA();delete d.bm16;delete d.starve1;delete d.day16;d.fat=.35;d.fit=.4;HUNGER16.bm(d);window.__w0=HUNGER16.bm(d).fm;P.hunger=100;HUNGER16.PL.kin+=77*343*.8;HUNGER16.PL.kout=0;HUNGER16.PL.acc=5;return 1})()`);
  await page.waitForTimeout(1500);
  const nightly = await J(`(()=>{const d=playerDNA(),w0=window.__w0;
    const day=d.day16?Object.assign({},d.day16):null,mid=HUNGER16.bm(d).fm;if(d.day16)d.day16.days=Math.max(d.day16.days,1);/* a whole day goes by before a night in play */const o=HUNGER16.night('sleep',8);
    /* a night without sleep while losing: more of the loss is muscle */
    const lean=sl=>{delete d.bm16;d.fat=.35;d.fit=.4;HUNGER16.bm(d);d.day16={kcal:-77*343*.6,train:0,days:1};const m0=HUNGER16.bm(d).ffm;HUNGER16.night(sl?'sleep':'dawn',sl);return +(m0-HUNGER16.bm(d).ffm).toFixed(3)};
    const slept=lean(8),awake=lean(0);delete d.bm16;d.fat=.35;d.fit=.4;HUNGER16.bm(d);return{day,w0,mid,after:o&&HUNGER16.bm(d)&&o.dFat,slept,awake,fat:o&&o.fat}})()`);
  console.log('    nightly', JSON.stringify(nightly));
  ok(nightly.day && nightly.day.kcal > 0 && Math.abs(nightly.mid - nightly.w0) < 1e-6, 'a feast waits in the day\'s ledger; the body has not changed by evening (ledger ' + (nightly.day && nightly.day.kcal) + ' kcal)');
  ok(nightly.after > .5, 'in the night the body takes it: fat up ' + nightly.after + ' kg');
  ok(nightly.awake > nightly.slept * 1.3, 'a night without sleep while losing costs more muscle (' + nightly.awake + ' vs ' + nightly.slept + ' kg lean)');
  /* the old rule: an empty bar drained health in about a minute; now the body pays */
  await G(`(()=>{const d=playerDNA();delete d.bm16;d.fat=.35;d.fit=.4;HUNGER16.bm(d);P.hunger=0;P.thirst=100;P.hp=100;return 1})()`); await page.waitForTimeout(6000);
  const bar = await J(`({hp:P.hp,fm:HUNGER16.bm(playerDNA()).fm})`);
  ok(bar.hp >= 99, 'an empty hunger bar no longer drains health (hp ' + bar.hp + ')');
  await G(`(P.hunger=80,(()=>{const d=playerDNA();delete d.bm16;delete d.starve1;d.fat=.35;d.fit=.4;d._v=(d._v||1)+1;HUNGER16.bm(d)})(),1)`);

  /* Alvaro's voice: an empty stomach, then wasting with nothing to eat */
  const vo = await J(`(()=>{const out={founder:FAM.castId112};if(typeof PALE_VOICE==='undefined')return out;PALE_VOICE.load();PALE_VOICE.reset();const d=playerDNA();delete d.bm16;delete d.starve1;d.fat=.35;d.fit=.4;HUNGER16.bm(d);
    P.hunger=5;HUNGER16.voice(HUNGER16.stageOf(d));out.a=PALE_VOICE.last&&PALE_VOICE.last.key;PALE_VOICE.reset();
    const keep=Object.assign({},inv);for(const k in inv)if(ITEMS[k]&&ITEMS[k].food)delete inv[k];HUNGER16.voice('starving');out.b=PALE_VOICE.last&&PALE_VOICE.last.key;PALE_VOICE.reset();
    inv.bread=1;HUNGER16.voice('starving');out.c=PALE_VOICE.last&&PALE_VOICE.last.key;Object.keys(inv).forEach(k=>delete inv[k]);Object.assign(inv,keep);PALE_VOICE.reset();P.hunger=80;return out})()`);
  /* his lines decode one at a time behind the others (055zjv); at software-rendering speed that takes a while */
  let vb = {}; for (let i = 0; i < 48; i++) { await page.waitForTimeout(2500);
    vb = await J(`typeof PALE_VOICE==='undefined'?{}:{hungry:!!PALE_VOICE.buffers.hungry16,bread:!!PALE_VOICE.buffers.breadless16,err:PALE_VOICE.err||null,loaded:!!PALE_VOICE.loaded}`);
    if ((vb.hungry && vb.bread) || vb.loaded || !vo.founder) break; }
  console.log('    voice', JSON.stringify(vo), JSON.stringify(vb));
  if (vo.founder === 'pc.founder') {
    ok(vo.a === 'hungry16' && vo.b === 'breadless16' && vo.c === 'hungry16', 'Alvaro curses an empty stomach, and wasting with nothing to eat says “Ni un maldito pedazo de pan” (' + [vo.a, vo.b, vo.c].join(', ') + ')');
    ok(vb.hungry && vb.bread, 'both hunger lines load and decode ' + JSON.stringify(vb));
  } else console.log('    (the player is not Alvaro here; his voice is not checked)');
  /* overeating: food on a full stomach, then a meal well past full */
  const over = await J(`(()=>{const out={};PALE_VOICE.reset();P.hunger=100;P.thirst=100;P.hp=100;inv.bread=(inv.bread||0)+2;eat({id:'bread',food:ITEMS.bread.food});out.a=PALE_VOICE.last&&PALE_VOICE.last.key;out.stuffA=HUNGER16.stuffed();
    PALE_VOICE.reset();HUNGER16.PL.stuffed=0;P.hunger=88;P.thirst=60;eat({id:'stew',food:{hunger:45,thirst:6,hp:6}});out.b=PALE_VOICE.last&&PALE_VOICE.last.key;out.stuffB=HUNGER16.stuffed();return out})()`);
  await page.waitForTimeout(600); const st2 = await J(`({stam:P.stam,stuffed:HUNGER16.stuffed()})`);
  console.log('    overeating', JSON.stringify(over), JSON.stringify(st2));
  if (vo.founder === 'pc.founder') ok(over.a === 'noRoom16' && over.b === 'burst16', 'overfed, Alvaro groans “No me cabe un bocado más” and then “voy a reventar” (' + over.a + ', ' + over.b + ')');
  ok(over.stuffB > 30 && st2.stam <= 70, 'a stuffed belly takes your wind for a while (stuffed ' + Math.round(over.stuffB) + ' s, stamina ' + Math.round(st2.stam) + ')');
  await G(`(HUNGER16.PL.stuffed=0,P.hunger=80,P.stam=100,1)`);

  /* ---------- villagers: pick two adults, make them the same ---------- */
  const two = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.dna&&(e.v.age??30)>=18&&(e.v.age??30)<55&&!e.v.captive).slice(0,6).map(e=>e.v.name)`);
  console.log('    people', JSON.stringify(two));
  ok(two.length >= 4, 'there are people to test (' + two.length + ')');
  const prep = `(n,st)=>{const e=ents.find(e=>e.v&&e.v.name===n);const d=e.v.dna;delete d.bm16;delete d.starve1;delete d.famine1;d.fat=.35;d.fit=.4;d.baseFit=.4;HUNGER16.bm(d);e.v.s16=null;e.v.sick=0;e.v.m16=null;e.v.kh16=null;e.v.starve16='';e.v.fed=true;e.v.unfed72=0;e.v.shiver16=0;
    if(st){for(let k=0;k<40&&HUNGER16.stageOf(d)!==st;k++){HUNGER16.change(d,-77*343*.3,0,1);HUNGER16.sync(d)}e.v.starve16=HUNGER16.stageOf(d)}return e}`;
  await G(`(window.__h16prep=${prep},window.__h16who=[],1)`);
  const who = names => `(__h16who=${JSON.stringify(names)}.map(n=>ents.find(e=>e.v&&e.v.name===n)).filter(Boolean),1)`;

  /* MORTAL16: the same cold night, one fed and one starving */
  const cold = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[0])},'');S.mortal16=false;a.v.native63=false;const K=MORTAL16.kh(a);for(const k in K)K[k]=.2;
    /* the five highest bare spots, away from any fire; the first where an ordinary body actually gets cold that night */
    const F=WEB16.F,cand=[];for(let i=0;i<WEB16.N;i++)if(F.land[i]){const x=(i%WEB16.GX)*8+4,z=Math.floor(i/WEB16.GX)*8+4;if(MORTAL16.fireHeat(x,z)>0)continue;cand.push([F.alt[i],x,z])}cand.sort((p,q)=>q[0]-p[0]);
    const day0=dayCount;dayCount=Math.floor((dayCount-1)/32)*32+27;WEB16.setRegime('front',true);tod=.02;let x=0,z=0;
    /* the same person, the same night, twice: fed, then starving */
    const night=st=>{a.v.m16=null;a.v.starve16=st;const log=[];for(let h=0;h<10;h++){WEB16.W.front=.85;a.x=x;a.z=z;a.y=groundY(Math.floor(x),Math.floor(z))+1;a.v.inside=false;a.v.sleeping=false;a.hidden=false;MORTAL16.step(a,.25);log.push(+a.v.m16.core.toFixed(2))}return log};
    let f=null;for(const c of cand.slice(0,5)){x=c[1];z=c[2];f=night('');if(f[f.length-1]<36.5)break}
    const s=night('starving');a.v.m16=null;a.v.starve16='';S.mortal16=true;dayCount=day0;return{fed:f[f.length-1],starving:s[s.length-1],sa:'starving',fl:f.slice(0,5),sl:s.slice(0,5)}})()`);
  console.log('    cold', JSON.stringify(cold));
  ok(cold.starving < cold.fed - .3, 'a starving body loses heat faster than a fed one on the same night (core ' + cold.starving + ' vs ' + cold.fed + ')');
  const stock0 = await J(`town.stock.bread||0`); await G(`(town.stock.bread=9999,1)`);
  await G(who([two[0]]));
  const shiv = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[0])},'');const fm0=HUNGER16.bm(a.v.dna).fm;a.v.shiver16=8;HUNGER16.daily(__h16who);const b=__h16prep(${JSON.stringify(two[1])},'');const fm1=HUNGER16.bm(b.v.dna).fm;HUNGER16.daily([b]);
    return{shivered:+(fm0-HUNGER16.bm(a.v.dna).fm).toFixed(2),warm:+(fm1-HUNGER16.bm(b.v.dna).fm).toFixed(2)}})()`);
  ok(shiv.shivered > .3 && shiv.warm < .05, 'a night of shivering costs fat even when fed (lost ' + shiv.shivered + ' kg; a warm, fed one lost ' + shiv.warm + ')');

  /* SICK16: hunger opens the door; sickness wastes the fed */
  const sick = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[0])},''),b=__h16prep(${JSON.stringify(two[1])},'starving');a.v.captive=b.v.captive=0;a.v.imm16=null;b.v.imm16=null;a.v.native63=b.v.native63=false;
    return{campFed:SICK16.risk(a,'camp'),campStarving:SICK16.risk(b,'camp'),fatFed:SICK16.fatality(a,'flux'),fatStarving:SICK16.fatality(b,'flux')}})()`);
  console.log('    sick', JSON.stringify(sick));
  ok(sick.campStarving > sick.campFed * 1.5 && sick.fatStarving > sick.fatFed * 1.5, 'a starving person falls ill more and dies of it more (camp fever ' + (sick.campStarving / sick.campFed).toFixed(1) + 'x, flux deaths ' + (sick.fatStarving / sick.fatFed).toFixed(1) + 'x)');
  await G(who([two[2]]));
  const flux = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[2])},'');const r0=HUNGER16.ratio(a.v.dna);for(let k=0;k<4;k++){a.v.s16={k:'flux',day:dayCount,len:6,sev:.7};a.v.fed=true;HUNGER16.daily(__h16who)}a.v.s16=null;return{r0:+r0.toFixed(3),r:+HUNGER16.ratio(a.v.dna).toFixed(3),st:a.v.starve16}})()`);
  ok(flux.r < flux.r0 - .04, 'four days of the flux waste a fed body (' + flux.r0 + ' > ' + flux.r + ', ' + (flux.st || 'not thin') + ')');

  await G(`(town.stock.bread=${stock0},1)`);
  /* WEB16 + know-how: a hungry time on the same ground, one who knows the land and one who doesn't */
  await G(who([two[2], two[3]]));
  const wild = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[2])},''),b=__h16prep(${JSON.stringify(two[3])},'');b.v.home=a.v.home;b.x=a.x;b.z=a.z;MORTAL16.kh(a).food=.95;MORTAL16.kh(b).food=.05;try{tongueOf72(b).foodways72=0}catch(_){}
    const F=WEB16.F;let hx=a.x,hz=a.z;try{const p=propById(a.v.home);if(p){hx=p.cx;hz=p.cz}}catch(_){}const i=WEB16.ci(hx,hz);const f0=F.fruit[i],g0=F.green[i];F.fruit[i]=.8;F.green[i]=.8;
    for(let k=0;k<4;k++){a.v.fed=b.v.fed=false;a.v.unfed72=b.v.unfed72=k+1;HUNGER16.daily(__h16who)}F.fruit[i]=f0;F.green[i]=g0;
    return{know:+HUNGER16.ratio(a.v.dna).toFixed(3),dont:+HUNGER16.ratio(b.v.dna).toFixed(3),kA:HUNGER16.foodKnow(a),kB:HUNGER16.foodKnow(b),wA:+HUNGER16.wildAt(hx,hz).toFixed(2),wildK:+HUNGER16.wildAt(hx,hz).toFixed(2),forage:a.v.forage16===dayCount}})()`);
  console.log('    wild', JSON.stringify(wild));
  ok(wild.know > wild.dont + .05 && wild.forage, 'with no bread, the one who knows the land finds wild food and wastes less (' + wild.know + ' vs ' + wild.dont + ')');
  const locust = await J(`(()=>{const a=ents.find(e=>e.v&&e.v.name===${JSON.stringify(two[2])});const w0=HUNGER16.wildAt(a.x,a.z);WEB16.W.locust=1;const w1=HUNGER16.wildAt(a.x,a.z);WEB16.W.locust=0;return{w0,w1}})()`);
  ok(locust.w1 < locust.w0 * .5 || locust.w0 === 0, 'a locust calima strips the wild food (' + JSON.stringify(locust) + ')');

  /* famine teaches: down below 85%, back above 95% */
  await G(`(town.stock.bread=9999,1)`); await G(who([two[3]]));
  const teach = await J(`(()=>{const a=__h16prep(${JSON.stringify(two[3])},'starving');MORTAL16.kh(a).food=.6;const k0=MORTAL16.kh(a).food;for(let k=0;k<30&&!(a.v.dna.famine1>0);k++){a.v.fed=true;a.v.unfed72=0;HUNGER16.daily(__h16who)}return{fam:a.v.dna.famine1||0,k0:+k0.toFixed(2),k1:+MORTAL16.kh(a).food.toFixed(2),dead:!!a.dead}})()`);
  await G(`(town.stock.bread=${stock0},1)`);
  ok(teach.fam >= 1 && teach.k1 > teach.k0, 'whoever lives through a famine carries its scar and knows food better (' + JSON.stringify(teach) + ')');

  /* death by hunger: a cause, a lean body that dries, witnesses who learn */
  const death = await J(`(()=>{const n0=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.dna&&(e.v.age??30)>=18&&!${JSON.stringify(two)}.slice(0,4).includes(e.v.name)&&e.v.name!==${JSON.stringify(two[5] || two[1])});const a=__h16prep(n0.v.name,'dying');const w=ents.find(e=>e!==a&&e.type==='villager'&&!e.dead&&e.v);const wk=w?MORTAL16.kh(w).food:0;if(w){w.x=a.x+2;w.z=a.z}
    HUNGER16.starveDeath(a,'starved to death');const p=props.find(p=>p.tid==='body'&&p.victim===a.v.name);
    return{dead:!!a.dead,cause:a.v.deathCause69,body:!!p,dry:p?+(p.dry16||0).toFixed(2):0,starve:p&&p.bodyDNA63?+(p.bodyDNA63.starve1||0).toFixed(2):0,learned:w?+(MORTAL16.kh(w).food-wk).toFixed(2):0}})()`);
  console.log('    death', JSON.stringify(death));
  ok(death.dead && death.cause === 'hunger' && death.body, 'a death by hunger is named and the body stays (' + death.cause + ')');
  ok(death.starve > .5 && death.dry > .3, 'the body lies starved and dries rather than bloats (starve ' + death.starve + ', dry ' + death.dry + ')');
  ok(death.learned > 0, 'the one who saw it learns about food (+' + death.learned + ')');

  /* on the pad: feed a starving villager beside you */
  const fed = two[5] || two[1];
  await G(`(()=>{const e=__h16prep(${JSON.stringify(fed)},'starving');e.v.native63=false;e.x=P.x+Math.sin(P.yaw)*-1.3;e.z=P.z+Math.cos(P.yaw)*-1.3;e.y=P.y;e.v.cur='idle';inv.bread=(inv.bread||0)+1;inv.berries=(inv.berries||0)+2;return 1})()`);
  await page.waitForTimeout(700);
  const acts = await J(`actionsFor().map(a=>a.n)`); console.log('    actions', JSON.stringify(acts.slice(0, 6)));
  ok(acts.some(a => /^Give .* food/.test(a)), 'the player is offered to give them food');
  const r0 = await J(`HUNGER16.ratio(ents.find(e=>e.v&&e.v.name===${JSON.stringify(fed)}).v.dna)`);
  /* Y opens the action menu (A beside someone is the fight prompt) */
  await page.evaluate(() => window.__padPress(3, 120)).catch(() => {}); await page.waitForTimeout(1200);
  const menu = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],.btn')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim()).slice(0, 14));
  console.log('    menu', JSON.stringify(menu)); await page.screenshot({ path: path.join(OUT, '2a-the-action-menu.png') });
  const chose = await page.evaluate(async () => !!(await window.__padChoose('Give .*food'))).catch(() => false); await page.waitForTimeout(800);
  const viaPad = await J(`HUNGER16.stats.fed||0`); console.log('    pad: menu choice ' + chose + ', fed ' + viaPad);
  ok(viaPad > 0, 'on the controller: Y, then "Give ... food" feeds them');
  if (!viaPad) { await clear(); await J(`(()=>{const a=actionsFor().find(a=>/^Give/.test(a.n));if(a){a.fn();return 1}return 0})()`); }
  await clear();
  /* a starving Keilan before you share words: Y plays the gesture exchange, and food can be held out there */
  const kn = await J(`(()=>{const k=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.native63&&e.v.dna&&(e.v.age??30)>=16&&!e.v.captive&&!(e.v.sick>0));if(!k)return null;const n=k.v.name;__h16prep(n,'starving');k.v.native63=true;k.x=P.x+Math.sin(P.yaw)*-1.3;k.z=P.z+Math.cos(P.yaw)*-1.3;k.y=P.y;k.v.cur='idle';inv.bread=(inv.bread||0)+1;return n})()`);
  if (kn) { const f0 = await J(`HUNGER16.stats.fed||0`); await page.waitForTimeout(700);
    await page.evaluate(() => window.__padPress(3, 120)).catch(() => {}); await page.waitForTimeout(1500);
    const kmenu = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],.btn')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim()).slice(0, 8));
    console.log('    keilan menu', JSON.stringify(kmenu));
    if (kmenu.some(t => /Hold out food/.test(t))) { await page.evaluate(async () => !!(await window.__padChoose('Hold out food'))).catch(() => false); await page.waitForTimeout(900);
      ok((await J(`HUNGER16.stats.fed||0`)) > f0, 'a starving Keilan before contact: Y, then "Hold out food." feeds them'); }
    else { console.log('    (no gesture exchange here: contact already made or the landing is over)'); await page.evaluate(() => window.__padPress(1, 120)).catch(() => {}); await page.waitForTimeout(900); } /* B closes the action menu Y opened */
    await page.screenshot({ path: path.join(OUT, '2b-holding-out-food.png') }); await clear(); }
  await page.screenshot({ path: path.join(OUT, '2-feeding-a-starving-villager.png') });
  /* the meal goes into the body at night, like everyone's: their day is run for them alone */
  /* the same day twice, once without the meal: in a short town one meal slows the loss rather than reversing it */
  const after = await J(`(()=>{const e=ents.find(e=>e.v&&e.v.name===${JSON.stringify(fed)});const given=e.v.fed16||0,d=e.v.dna,K=['bm16','_s16','fat','fit','starve1','famine1'],V=['starve16','fed','unfed72'];
    const snap=()=>({d:JSON.stringify(K.map(k=>d[k])),v:JSON.stringify(V.map(k=>e.v[k]))}),back=s=>{JSON.parse(s.d).forEach((x,i)=>{if(x===null||x===undefined)delete d[K[i]];else d[K[i]]=x});JSON.parse(s.v).forEach((x,i)=>{if(x===null||x===undefined)delete e.v[V[i]];else e.v[V[i]]=x})};
    const s0=snap(),rnd=Math.random;Math.random=()=>.99;let rNo=null;try{e.v.fed16=0;HUNGER16.daily([e]);rNo=HUNGER16.ratio(d);back(s0);e.v.fed16=given;if(!e.dead)HUNGER16.daily([e])}finally{Math.random=rnd}
    return{r:HUNGER16.ratio(d),rNo,fed:HUNGER16.stats.fed||0,dead:!!e.dead,given:Math.round(given)}})()`);
  console.log('    fed at night', JSON.stringify(after));
  ok(after.fed > 0 && (after.dead || after.r > after.rNo), 'the food goes into them: the same day without it leaves them thinner (' + (+after.rNo).toFixed(3) + ' < ' + (+after.r).toFixed(3) + ')');

  /* draw a starved villager in view for the eye */
  await G(`(tod=.45,1)`);
  await G(`(()=>{const e=__h16prep(${JSON.stringify(two[2])},'dying');e.v.dna._v=(e.v.dna._v||1)+1;e.x=P.x-Math.sin(P.yaw)*2.6;e.z=P.z-Math.cos(P.yaw)*2.6;e.y=P.y;e.v.cur='idle';return 1})()`);
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '3-a-dying-villager.png') });
  ok(!(await J(`HUNGER16.err||null`)) && !errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
