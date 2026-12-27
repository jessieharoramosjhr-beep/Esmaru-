// node tests/heirs-creator.cjs: the heirs' creator, the whole way, on the virtual Xbox pad.
// Jessie, 25 Dec 2026: "Create a create a character for the heirs time that allows for the player to reuse the hair styles, and facial features of all models in the game, interchangeably."
// An heir takes over after First Light. The water shows a mix with the parents in it. A nose is picked from a photo, pulled wider, the skin
// made deeper, another hairstyle tried, and "This is me" keeps it. The heir is drawn with that face. Saved and loaded, it is the same face.
// Pictures: qa/creator/play-*.jpg. GAME=<folder> plays another build. S.made16 is set true so the page opens while HEIRFACE16.live is still false.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs'),R=require('./heir-roads.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/creator');fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||560000)),T0=Date.now(),sec=()=>Math.round((Date.now()-T0)/1000)+'s';
let fails=0;const ok=(v,what)=>{console.log((v?'PASS ':'FAIL ')+what);if(!v)fails++;return !!v};
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--mute-audio'];
const {A,B,X,RB,MENU,UP,DOWN,LEFT,RIGHT}=pad;

async function open(browser){
  const ctx=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});await pad.install(ctx);
  await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
    localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:true,volume:0}))});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
  const ev=async s=>{for(let i=0;;i++)try{return await page.evaluate(s=>__fix111.ev(s),s)}catch(e){if(i>40||!/destroyed|navigation|__fix111|reading 'ev'/.test(e.message))throw e;await page.waitForTimeout(500)}};
  const until=async(s,what,ms=90000)=>{const t=Date.now();for(;;){const v=await ev(`(()=>{try{return ${s}}catch(_){return false}})()`);if(v)return v;if(Date.now()-t>ms)throw Error('waited in vain for '+what+' '+await ev(`JSON.stringify({run:running,menu:inMenu,film:!!CINE84.on,cas:!!CAS.on,cre:!!(window.CREATOR16&&CREATOR16.now),due:P118.face16due||null,live:HEIRFACE16.live,made:S.made16})`).catch(e=>e.message));await page.waitForTimeout(400)}};
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{timeout:120000});
  await page.waitForFunction(()=>!document.getElementById('boot110')&&document.querySelector('#screen button')&&window.__fix111,null,{timeout:120000});
  await ev('S.made16=true;0');
  return {ctx,page,errors,ev,until}}

const shot=async(g,name)=>{await g.page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:90000});console.log('  qa/creator/'+name+'.jpg')};
const rec=g=>g.ev('CREATOR16.now&&JSON.parse(JSON.stringify(CREATOR16.now.recipe))');
const where=g=>g.ev('CREATOR16.where()');
async function toChoose(g){for(let i=0;i<50;i++){const w=await where(g);if(w&&w.phase==='choose')return;await pad.press(g.page,A);await g.page.waitForTimeout(250)}throw Error('the water never settled')}
async function focusWord(g,re){for(let i=0;i<8;i++){const t=await g.page.evaluate(()=>(document.activeElement&&document.activeElement.textContent||'').trim());if(new RegExp(re).test(t))return t;await pad.press(g.page,DOWN)}throw Error('could not reach '+re)}

(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({channel:'chromium',args:ARGS});
  try{
    const g=await open(browser);console.log('  title',sec());
    await R.heirsTime(g,['light','kept','both','sk']);
    const kid=await R.becomeHeir(g);console.log('  '+kid.name+' takes over',sec());
    ok(!kid.err&&kid.founder==='pc.founder','the founder left, and '+kid.name+' is the heir');
    await g.until(`document.getElementById('hr3YearsOk')&&inMenu`,'the years told',60000);
    ok(await pad.choose(g.page,'^Go on','#screen'),'Go on, on the pad');
    await g.until('window.CREATOR16&&CREATOR16.now&&CREATOR16.now.shown','the creator',90000);
    await shot(g,'play-water');
    await toChoose(g);await g.page.waitForTimeout(400);
    const three=await g.page.evaluate(()=>[...document.querySelectorAll('#cre16 .three button')].map(b=>b.textContent.trim()));
    assert.deepEqual(three,['This is me','Stir the water','Change something']);ok(true,'three choices at the water');
    const first=await rec(g),from=first&&first.from?Object.values(first.from):[];
    ok(first&&from.filter(v=>v==='m').length===2&&from.filter(v=>v==='f').length===2,'the first face has two features of the mother and two of the father '+JSON.stringify(first&&first.from));
    const n={};for(const p in first.parts)n[first.parts[p]]=(n[first.parts[p]]||0)+1;ok(Math.max(...Object.values(n))<=3,'nobody gives more than a few parts');
    ok(!/lisuna|lina|ralena|oswin|kellan|amara|mateo/i.test(JSON.stringify(first)),'the recipe names nobody');
    await shot(g,'play-choose');
    await focusWord(g,'Change');await pad.press(g.page,A);await g.until(`CREATOR16.where().phase==='edit'`,'the face page',8000);await g.page.waitForTimeout(800);
    ok((await where(g)).part==='nose','it begins at the nose');
    await pad.press(g.page,A);await g.page.waitForTimeout(400);ok((await where(g)).zone==='tray','A opens the photos of the nose');
    const tiles=await g.page.evaluate(()=>[...document.querySelectorAll('#cre16 .tile')].map(b=>(b.getAttribute('aria-label')||b.textContent||'').trim()));
    console.log('  photos: '+tiles.join(' | ').slice(0,360));
    ok(tiles.length>=8,'a row of photos, never a whole face ('+tiles.length+')');
    ok(!tiles.some(t=>/lisuna|lina|ralena|oswin|asha|dara|mateo|gil/i.test(t)),'no photo carries a name');
    const nose0=(await rec(g)).parts.nose;await pad.press(g.page,RIGHT);await pad.press(g.page,RIGHT);await g.page.waitForTimeout(500);await pad.press(g.page,A);await g.page.waitForTimeout(400);
    const nose1=(await rec(g)).parts.nose;ok(nose1&&nose1!==nose0,'a nose from a photo: '+nose0+' to '+nose1);await shot(g,'play-nose');
    await pad.press(g.page,B);await g.ev('CREATOR16.look({turn:0});0');await g.page.waitForTimeout(500);
    await g.page.evaluate(()=>__padAxis(0,.9));await g.page.waitForTimeout(900);await g.page.evaluate(()=>__padAxis(0,0));await g.until('!CREATOR16.where().pull','the pull to settle',8000);await g.page.waitForTimeout(250);
    const pulled=await rec(g);ok(pulled.sh&&pulled.sh['nose.w']>2,'the ring pulled the nose wider: '+(pulled.sh&&pulled.sh['nose.w']));await shot(g,'play-pulled');
    await pad.press(g.page,RB);await g.page.waitForTimeout(700);ok((await where(g)).page==='skin','RB: the skin');
    const m0=(await rec(g)).skin.m;await pad.press(g.page,RIGHT);await pad.press(g.page,RIGHT);await g.page.waitForTimeout(900);
    ok((await rec(g)).skin.m>m0||m0>=1300,'the skin is deeper: '+m0+' to '+(await rec(g)).skin.m);await shot(g,'play-skin');
    await pad.press(g.page,RB);await g.page.waitForTimeout(700);ok((await where(g)).page==='hair','RB: the hair');
    const h0=(await rec(g)).hair.style;await pad.press(g.page,RIGHT);await g.page.waitForTimeout(1600);
    const h1=(await rec(g)).hair.style;ok(h1&&h1!==h0,'another hairstyle: '+h0+' to '+h1);await shot(g,'play-hair');
    const kept=await rec(g);
    await pad.press(g.page,MENU);await g.page.waitForTimeout(800);ok((await where(g)).phase==='last','Menu: the last page');await shot(g,'play-you');
    for(let i=0;i<8;i++){const t=await g.page.evaluate(()=>(document.activeElement&&document.activeElement.textContent||'').trim());if(/This is me/.test(t))break;await pad.press(g.page,UP)}
    await pad.press(g.page,A);await g.until('!!(P118.face16&&P118.face16.done)&&!CAS.on','the made face kept',20000);await g.page.waitForTimeout(800);
    const q=await g.ev(`({me:FAM.me,gen:FAM.gen,uid:FAM.dna.uid,recipe:FAM.dna.face16,cast:FAM.dna.castId||null,sex:[FAM.dna.sex,FAM.sex],done:P118.face16,err:HEIRFACE16.err})`);
    ok(q.recipe&&JSON.stringify(q.recipe.parts)===JSON.stringify(kept.parts)&&q.recipe.sh['nose.w']===kept.sh['nose.w'],'"This is me": the face that was made is the one played '+JSON.stringify({me:q.me,nose:q.recipe&&q.recipe.parts.nose,hair:q.recipe&&q.recipe.hair&&q.recipe.hair.style}));
    ok(!q.cast&&q.sex[0]==='m'&&q.sex[1]==='m'&&q.gen>1,'still the same son, not the founder');
    ok(!q.err,'nothing went wrong '+(q.err||''));
    await R.crown(g);await g.ev(`S.camera63='third';0`);await g.page.waitForTimeout(2500);await shot(g,'play-world');
    const drawn=await g.ev(`({ready:!!(FAM.dna.face16&&MADEDRAW16.ready(FAM.dna)),name:MADEDRAW16.name(FAM.dna),last:PEOPLE16.last,err:[MADEDRAW16.err,PEOPLE16.err,PEOPLEHAIR16.err].filter(Boolean)})`);
    console.log('  drawn',JSON.stringify(drawn));
    ok(drawn.ready&&drawn.name&&!drawn.err.length,'the heir renderer has the chosen face in the world');
    await R.save(g);const keptFace=JSON.stringify(q.recipe);
    await R.again(g);await g.page.waitForTimeout(2500);
    const q2=await g.ev(`({recipe:FAM.dna.face16,done:P118.face16,due:P118.face16due||null,cast:FAM.dna.castId||null,me:FAM.me})`);
    ok(JSON.stringify(q2.recipe)===keptFace&&q2.done&&q2.done.done===1&&!q2.due&&!q2.cast,'saved and loaded: the same face, and the page is not asked for again');
    await shot(g,'play-loaded');
    ok(!g.errors.length,'no page errors'+(g.errors.length?': '+g.errors.slice(0,3).join(' | '):''));
    await g.ctx.close();
    console.log(fails?'FAIL':'ALL PASS',sec());
  }catch(e){fails++;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(fails?1:0);
})();
