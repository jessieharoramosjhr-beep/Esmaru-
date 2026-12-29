// node tests/heir-roads.cjs [daughter|son|oldsave]...   ("stamp" runs all three): the roads to an heir (HEIRFACE16, 055zzz7j).
// Jessie, 25 Dec 2026: "Create a create a character for the heirs time ...". First every heir has to be somebody of their own.
// daughter: the Heir's Time after the Dark Path, answered on the virtual Xbox pad: she is played as herself, not as Mateo. Her own numbers,
//   her own words, and not one picture of his body; the same after saving and loading.
// son: the same after First Light (this road saves and loads the world before he takes over).
// oldsave: a world saved while the founder's marks were still on the heir (made here with the game's own ALVARO_KEEP, exactly as it
//   happened) loads, and she is herself again; loading twice gives the same person; the founder's own save is left alone.
// Without 055zzz7j every part fails. Pictures: qa/heir-roads. GAME=folder plays another build. Run one part at a time: about a minute each.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.resolve(process.env.OUT||path.join(__dirname,'../qa/heir-roads'));fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||560000)),T0=Date.now(),sec=()=>Math.round((Date.now()-T0)/1000)+'s';
let fails=0,skipped='';const ok=(v,what)=>{console.log((v?'PASS ':'FAIL ')+what);if(!v)fails++;return !!v};
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--mute-audio'];

async function open(browser,url='/index.html',view={width:480,height:300},stand=false){
  const ctx=await browser.newContext({viewport:view,deviceScaleFactor:stand?.5:1,serviceWorkers:'block'}); /* no picture is looked at where the stand-in answers: draw a quarter of it */ await pad.install(ctx);
  await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
    if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:0,reduce:true,volume:0}))});
  if(stand)await ctx.addInitScript(STAND);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
  const ev=async s=>{for(let i=0;;i++)try{return await page.evaluate(s=>__fix111.ev(s),s)}catch(e){if(i>40||!/destroyed|navigation|__fix111|reading 'ev'/.test(e.message))throw e;await page.waitForTimeout(500)}};
  const until=async(s,what,ms=90000)=>{const t=Date.now();for(;;){const v=await ev(`(()=>{try{return ${s}}catch(_){return false}})()`);if(v)return v;if(Date.now()-t>ms){console.log('  what stands there: '+await ev(WHERE).catch(e=>e.message));throw Error('waited in vain for '+what)};await page.waitForTimeout(400)}};
  await page.goto('http://127.0.0.1:'+server.address().port+url,{timeout:120000});
  await page.waitForFunction(()=>!document.getElementById('boot110')&&document.querySelector('#screen button')&&window.__fix111,null,{timeout:120000});
  // The founder and old-save tests need a world from before the editor was offered.
  // Use only a runtime switch so the same saved world can exercise the basin later.
  if(!stand)await ev('HEIRFACE16.live=false;0');
  return {ctx,page,errors,ev,until}}

/* The page itself is not tested here (tests/creator-pad.cjs, heirs-creator.cjs): a stand-in answers in its place after a second and a half, with
   one nose pulled wider. __mode: 'done', 'leave' (backed out), 'hold' (still open), 'throw' (broken), 'vanish' (gone without a word), 'never' (does not come).
   What it was asked is kept over a reload. __films: every film that began, whether the face was made by then and how often the page had been asked */
const STAND=`(()=>{const code=${JSON.stringify(String.raw`(()=>{if(window.__stood||typeof HEIRFACE16==='undefined')return 0;window.__stood=1;S.made16=true;window.__mode=sessionStorage.mode||'done';const list=()=>JSON.parse(sessionStorage.asked||'[]');window.__asked=list();window.__films=JSON.parse(sessionStorage.films||'[]');let film=false;
    setInterval(()=>{try{const on=!!(CINE84.on||CINE69.scene);if(on&&!film){__films.push({made:!!(FAM.dna&&FAM.dna.face16),asked:__asked.length,open:CAS.on,what:CINE84.on&&END111&&END111.cur&&END111.cur.ending||''});sessionStorage.films=JSON.stringify(__films)}film=on}catch(_){}},60);
    const page={fetch(){return Promise.resolve()},get on(){return CAS.on},close(){this.end&&this.end({done:false,why:'left'})},
      open(o){const mode=window.__mode;__asked.push({road:HEIRFACE16.opened[HEIRFACE16.opened.length-1],name:o.name,family:o.familyName,pages:o.pages,m:!!(o.parents&&o.parents.m),f:!!(o.parents&&o.parents.f),kin:o.kin,tone:o.tone,water:o.water,age:o.age,uid:o.dna.uid,recipe:o.recipe,lines:o.lines,film:!!CINE84.on,hold:!!HR3.hold,scr:!!document.querySelector('#screen .panel')});sessionStorage.asked=JSON.stringify(__asked);
        if(mode==='throw')throw new Error('a broken page');if(mode==='never')return new Promise(()=>{});
        const d=JSON.parse(JSON.stringify(o.dna));d.uid=-7;Object.assign(CAS,{on:true,holder:holderPlayer(),opts:{limited:true,creator16:true},draft:d,orig:o.dna,tab:'made16',cat:'everyday',rot:0,focus:'body',undo:[],walk:false,anim:0,t:0,drag:null,name:o.name});inMenu=true;paused=true;
        return new Promise(res=>{this.end=r=>{this.end=null;CAS.on=false;CAS.draft=null;CAS.opts={};if(!IN.on){inMenu=false;paused=false}res(r)};if(mode==='hold')return;
          setTimeout(()=>{if(!this.end)return;if(mode==='vanish'){this.end=null;CAS.on=false;CAS.opts={};return}if(mode==='leave')return this.end({done:false,why:'left'});const dn=JSON.parse(JSON.stringify(o.dna));dn.face16=o.recipe?JSON.parse(JSON.stringify(o.recipe)):dn.face16;if(dn.face16)dn.face16.sh=Object.assign({},dn.face16.sh,{'nose.w':33});this.end({done:true,dna:dn,name:o.name})},1500)})}};
    HEIRFACE16.use(page,null);return 1})()`)};const t=setInterval(()=>{try{if(window.__fix111&&__fix111.ev(code)===1)clearInterval(t)}catch(_){}},40)})()`;

// The Heir's Time, its questions answered on the pad. The title hides its button since there is one Story (055zz), so the questions are asked for by name.
async function heirsTime(g,answers){
  await g.ev('hr3StartPanel();0');
  for(const k of answers){await g.page.waitForSelector(`#hr3opts [data-k="${k}"]`,{timeout:15000});const t=await g.page.evaluate(k=>document.querySelector(`#hr3opts [data-k="${k}"]`).childNodes[0].textContent,k);
    assert.ok(await pad.choose(g.page,'^'+pad.escape(t.trim()),'#hr3start'),'answered '+t);await g.page.waitForTimeout(120)}}
// what the heir is like the moment before taking over, as LIN119 drew them from the parents. The road loads the page once or twice, so it is put in again
const WATCH=`if(!window.__watch16){window.__watch16=1;const o=switchTo;switchTo=function(e){try{LIN119.scan();LIN119.processEnt(e);window.__kid=JSON.parse(JSON.stringify({name:e.v.name,sex:e.v.sex||null,dna:e.v.dna}));window.__kid.founder=FAM.dna.castId||null}catch(x){window.__kid={err:x.message}}return o.apply(this,arguments)}}0`;
const WHERE=`JSON.stringify({run:running,menu:inMenu,film:!!CINE84.on,scene:!!CINE69.scene,me:FAM.me,gen:FAM.gen,dead:!!P.dead,hr3:P118.hr3s||null,buttons:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim().slice(0,24)).slice(0,6)})`;
async function becomeHeir(g){const t=Date.now();let last='',since=Date.now();for(;;){try{await g.ev(WATCH);if(await g.ev('!!window.__kid&&(FAM.gen||1)>1'))break;const w=await g.ev(WHERE);if(w!==last){last=w;since=Date.now()}else if(Date.now()-since>9000){console.log('  waiting '+sec()+' '+w);since=Date.now();
      /* something stands open that waits for the player: read it and go on, as a player would */
      const b=await g.page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&/^(Skip|Go on|Continue|Close|Later|Carry on|OK|Begin|No\. I paid)/i.test(b.textContent.trim()));return b?b.textContent.trim():''});if(b){console.log('  pressing "'+b.slice(0,30)+'"');await pad.choose(g.page,'^'+pad.escape(b.slice(0,24))).catch(()=>0)}}}catch(_){}
    if(Date.now()-t>Number(process.env.WAIT_HEIR||300000)){await g.page.screenshot({path:path.join(OUT,'no-heir.png'),timeout:60000}).catch(()=>{});throw Error('no heir came: '+last)}await g.page.waitForTimeout(400)}
  await g.page.waitForTimeout(4500); // ALVARO_KEEP looks for the founder once a second: give it four looks
  return g.ev('window.__kid')}
const WHO=`({me:FAM.me,gen:FAM.gen,age:FAM.age,cast:FAM.castId112||null,trueName:FAM.trueName112||null,mark:FAM.dna.castId||null,his:!!bodyDims(playerDNA(),FAM.age).alvaroMesh,frame:FAM.dna.frame,dnaSex:FAM.dna.sex||null,famSex:FAM.sex||null,
  greeted:cv5Me().sex,hands:typeof BHANDS!=='undefined'&&BHANDS.sexOf?BHANDS.sexOf(FAM.dna):null,ferret:PALE_VOICE&&PALE_VOICE.refused||null,uid:FAM.dna.uid,dna:JSON.parse(JSON.stringify(FAM.dna)),
  err:typeof HEIRFACE16==='undefined'?'no HEIRFACE16':HEIRFACE16.err})`;
const SAME=['frame','height','headW','headL','jaw','chin','browThick','browY','noseW','noseLen','lipFull','mouthW','eyeSize','eyeGap','cheek','shoulders','hips','legs'];
const near=(a,b)=>SAME.filter(k=>Math.abs((a[k]??.5)-(b[k]??.5))>1e-6),rgb=(a,b)=>Array.isArray(a)===Array.isArray(b)&&(!a||a.every((v,i)=>Math.abs(v-b[i])<.002));
// The years panel flushes HR3.queue after the creator closes. Read the Crown notice
// on the pad as a player would. Any other blocking menu must still fail the test.
async function crown(g){
  if(!await g.ev("!!document.getElementById('idn118Ok')"))return;
  assert.ok(await pad.choose(g.page,'^Go on','#screen'),'continue after the Crown notice');
  await g.until("!document.getElementById('idn118Ok')",'the Crown notice to close',15000);
}
async function drawn(g){ // third person, some pictures of the heir in the world: is it his body that is drawn?
  return g.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<20&&(inMenu||CINE84.on);i++){for(const b of [...document.querySelectorAll('#hr3madeOk,#hr3YearsOk,#idn118Ok')])b.click();if(CINE84.on)cine84Stop('test');await w(300)}
    S.camera63='third';const a=ALVARO_MESH.draws,p=CAMERA63.draws;for(let i=0;i<60&&CAMERA63.draws-p<8;i++){if(CINE84.on)cine84Stop('test');S.camera63='third';S.viewmodel=true;if(i%6===5){P.yaw+=.9;P.pitch=-.35}/* A wall behind them pushes the camera into their head. Turn, then wait for a frame even on a slow renderer. */
      if('__treePaint' in window)window.__treePaint=true;
      await Promise.all([w(250),new Promise(r=>requestAnimationFrame(r))])}return {his:ALVARO_MESH.draws-a,pictures:CAMERA63.draws-p,why:CAMERA63.draws-p<8?{third:thirdPerson63(),dist:CAMERA63.dist,indoors:!!IN.on,look:!!CAS.on,menu:inMenu,paused,run:running}:0}})()`)}
async function portrait(g,name){ // from the front, dressed, in the look panel the game has today
  await g.ev(`(()=>{for(const b of [...document.querySelectorAll('#hr3madeOk,#hr3YearsOk,#idn118Ok')])b.click();if(typeof CINE84!=='undefined'&&CINE84.on)cine84Stop('test');openCAS(holderPlayer(),{limited:true});CAS.focus='body';return 0})()`).catch(()=>{});
  await g.page.setViewportSize({width:900,height:600});await g.page.waitForTimeout(3500);await g.page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:90000}).catch(e=>console.log('  no picture: '+e.message.split('\n')[0]));
  await g.ev('casClose(false);0').catch(()=>{});await g.page.setViewportSize({width:480,height:300})}
async function save(g){await g.ev(`(async()=>{for(const b of [...document.querySelectorAll('#hr3madeOk,#hr3YearsOk,#idn118Ok')])b.click();const k=P.onGround;P.onGround=true;saveGame(false);P.onGround=k;if(window.EsmaruStore)await EsmaruStore.flush(4000);return 1})()`)}
async function again(g){await g.page.reload({timeout:120000});await g.page.waitForFunction(()=>!document.getElementById('boot110')&&document.querySelector('#screen button')&&window.__fix111,null,{timeout:120000});
  await g.ev('startGame(null,true);0');await g.until('running&&FAM.dna&&villagers().length>0','the saved world',240000);await g.page.waitForTimeout(2500);return g.ev(WHO)}
/* lost: an heir whose save already held his numbers. How broad or slight she was built (frame) is the one number the game never wrote down at birth (SKIP in 043), so it
   cannot come back: it is drawn again from her own number. Then it has to be a woman's or a man's, and 'loaded a second time' below checks that it stays the same */
function herself(q,kid,what,sex,lost){
  ok(q.gen>1&&!q.cast&&!q.trueName&&!q.mark,what+': the founder’s marks stay with the founder '+JSON.stringify({me:q.me,gen:q.gen,cast:q.cast,trueName:q.trueName,mark:q.mark}));
  const off=near(q.dna,kid.dna).filter(k=>!(lost&&k==='frame'));if(lost)ok(sex==='f'?q.dna.frame<.3:q.dna.frame>.7,what+': built like a '+(sex==='f'?'woman':'man')+' again, drawn from their own number ('+q.dna.frame.toFixed(2)+'; at birth '+kid.dna.frame.toFixed(2)+')');ok(!off.length&&rgb(q.dna.skinRGB,kid.dna.skinRGB)&&q.uid===kid.dna.uid,what+': the face, body and skin are the ones they were born with'+(off.length?' ('+off.join(' ')+' changed)':''));
  ok(!q.his,what+': not his body');ok(q.dnaSex===sex&&q.famSex===sex&&q.greeted===sex&&(q.hands===null||q.hands===sex)&&(q.frame<.5)===(sex==='f'),what+': '+(sex==='f'?'a woman':'a man')+' in every word '+JSON.stringify([q.dnaSex,q.famSex,q.greeted,q.hands,+q.frame.toFixed(2)]));
  ok(!q.err,what+': nothing went wrong '+(q.err||''))}

async function heirPart(browser,name,answers,sex){
  const g=await open(browser);console.log('  title',sec());await heirsTime(g,answers);const kid=await becomeHeir(g);console.log('  '+kid.name+' takes over',sec());
  ok(!kid.err&&kid.founder==='pc.founder','the one who died was the founder himself');let q=await g.ev(WHO);
  herself(q,kid,name,sex);const d=await drawn(g);ok(d.his===0&&d.pictures>=8,name+': '+d.pictures+' pictures of the heir in the world and '+d.his+' of them his body'+(d.why?' '+JSON.stringify(d.why):''));
  await portrait(g,name);await save(g);q=await again(g);console.log('  loaded again',sec());herself(q,kid,name+', saved and loaded',sex);
  await keepWorld(g,name,kid);
  ok(!g.errors.length,name+': no page errors');await g.ctx.close()}
/* a world with an heir in it takes two minutes to make: the parts daughter and son leave theirs for the parts that begin with one (outside the repo) */
const WORLDS=process.env.WORLDS||path.join(require('node:os').tmpdir(),'heir-roads');
async function keepWorld(g,name,kid){fs.mkdirSync(WORLDS,{recursive:true});const d=await g.page.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^hh_/.test(k)&&k!=='hh_settings')o[k]=localStorage.getItem(k)}return o});fs.writeFileSync(path.join(WORLDS,name+'.json'),JSON.stringify(d));if(kid)fs.writeFileSync(path.join(WORLDS,name+'-born.json'),JSON.stringify(kid));console.log('  world kept: '+name+', '+Math.round(JSON.stringify(d).length/1024)+' KB')}
async function world(browser,name,mode='done',stand=true){const f=path.join(WORLDS,name+'.json');if(!fs.existsSync(f)){console.log('  no world '+name+' yet: making it');await heirPart(browser,name,...KINDS[name])}
  const g=await open(browser,'/index.html',undefined,stand);await g.page.evaluate(async([d,m])=>{sessionStorage.mode=m;window.__mode=m;for(const k in d)localStorage.setItem(k,d[k]);await EsmaruStore.flush(8000)},[JSON.parse(fs.readFileSync(f,'utf8')),mode]);
  /* the browser of someone who played this world before: it opens at the world's own size, as again() does, without a resize in the middle */
  await g.page.reload({timeout:120000});await g.page.waitForFunction(()=>!document.getElementById('boot110')&&document.querySelector('#screen button')&&window.__fix111,null,{timeout:120000});await g.ev('startGame(null,true);0');
  await g.until('running&&FAM.dna&&villagers().length>0'+(stand?'&&window.__stood':''),'the saved world',240000);await g.page.waitForTimeout(1500);console.log('  the world of '+name,sec());return g}

async function oldSave(browser){
  let g,kid;/* the part daughter leaves her world: then it need not be played again */if(fs.existsSync(path.join(WORLDS,'daughter.json'))){g=await world(browser,'daughter','done',false);kid=await g.ev(`({name:FAM.me,sex:FAM.sex,dna:JSON.parse(JSON.stringify(FAM.dna))})`)}else{g=await open(browser);await heirsTime(g,['dark','deal','open','df']);kid=await becomeHeir(g);console.log('  '+kid.name+' takes over',sec())}
  // what every heir's save looked like until now: the marks left on, ALVARO_KEEP finding "the founder" unmarked, 055zs writing his numbers over hers
  const spoilt=await g.ev(`(()=>{const s=CAST_SPEC112['pc.founder'];FAM.castId112='pc.founder';FAM.trueName112=s.trueName;delete FAM.sex;const k=ALVARO_KEEP.keep('as it was');playerDNA();return {k,mark:FAM.dna.castId,frame:FAM.dna.frame,hair:FAM.dna.hair.style}})()`);
  ok(spoilt.mark==='pc.founder'&&spoilt.frame>.9&&near((await g.ev(WHO)).dna,kid.dna).length>12,'an old save: the daughter carries his mark and his numbers '+JSON.stringify(spoilt));await portrait(g,'oldsave-before');await save(g);
  let q=await again(g);console.log('  mended',sec());herself(q,kid,'old save',  'f',true);ok(q.dna.hair&&q.dna.hair.style!=='alvaro-wave'&&q.dna.hair.col===kid.dna.hair.col,'old save: her own hair colour, and not his cut ('+JSON.stringify(q.dna.hair)+')');await portrait(g,'oldsave-after');
  const first=JSON.stringify([q.dna.hair,q.dna.fat,q.dna.fit,q.dna.headW,q.dna.frame]);q=await again(g);ok(JSON.stringify([q.dna.hair,q.dna.fat,q.dna.fit,q.dna.headW,q.dna.frame])===first,'loaded a second time without saving: the same person');
  ok(!g.errors.length,'old save: no page errors')}

/* a save the unfixed game really wrote: OLDWORLDS=folder with the daughter.json and daughter-born.json that the part daughter left there when it was played on a build without 055zzz7j */
async function trueOld(browser){const D=process.env.OLDWORLDS;if(!D||!fs.existsSync(path.join(D,'daughter-born.json'))){console.log('SKIP trueold: no world of the unfixed game here');skipped+=' trueold';return}
  const store=JSON.parse(fs.readFileSync(path.join(D,'daughter.json'),'utf8')),kid=JSON.parse(fs.readFileSync(path.join(D,'daughter-born.json'),'utf8')),raw=JSON.stringify(store);
  const g=await open(browser);await g.page.evaluate(async d=>{for(const k in d)localStorage.setItem(k,d[k]);await EsmaruStore.flush(8000)},store);console.log('  a world the old game wrote, '+Math.round(raw.length/1024)+' KB',sec());
  await g.ev('startGame(null,true);0');await g.until('running&&FAM.dna&&villagers().length>0','the saved world',240000);await g.page.waitForTimeout(4500);const q=await g.ev(WHO),n=await g.ev('HEIRFACE16.mended');ok(n>=1,'the old save was mended when it loaded ('+n+')');herself(q,kid,'a true old save','f',true);
  const d=await drawn(g);ok(d.his===0&&d.pictures>=8,'a true old save: '+d.pictures+' pictures in the world, '+d.his+' of them his body');await portrait(g,'trueold');ok(!g.errors.length,'a true old save: no page errors')}

// ---------- the real page (CREATOR16) in a page of paper (jsdom, npm i jsdom; not part of the repo): what I hand over and what comes back ----------
async function page(){let has=true;try{require('jsdom')}catch(_){has=false}if(!has){console.log('SKIP page: no jsdom here');skipped='page';return}
  process.env.SIM='1';const K=require('./creator/kit.cjs'),X=K.XP,C=await kit(),{M,H}=C.K,rnd=C.LIN119.rng('page people');
  const person=(uid,sex,more)=>{const d={uid,sex,frame:sex==='f'?.1:.9,skinRGB:[.5-rnd()*.1,0,0],eye:1,hair:{style:'long',col:1},_v:3};d.skinRGB[1]=d.skinRGB[0]*.72;d.skinRGB[2]=d.skinRGB[0]*.52;for(const k of C.FACE_KEYS)d[k]=.5+(rnd()-.5)*.7;return Object.assign(d,more)};
  const kid=person(9700,'f',{parents:[9701,9702],lin119:1}),mother=person(9701,'f',{castId:'orig.asha-wren'}),father=person(9702,'m');C.FAM.dna=kid;C.FAM.me='Isabel de Lerma';C.P118.par16={uid:9700,m:H.looks(mother,'Teresa Lugo'),f:H.looks(father,'Father')};
  let saves=0;C.holderPlayer=()=>({self:true,get:()=>C.FAM.dna,set:d=>{C.FAM.dna=d},age:()=>C.FAM.age,name:()=>C.FAM.me,setName:n=>{C.FAM.me=n}});C.saveGame=()=>{saves++};C.checkpoint63=()=>{};C.setHud=()=>{};C.skinCol=d=>d.skinRGB;
  const T=await K.page({w:1280,h:720,pad:1});await T.standin();const pages16=[process.env.MINE,process.env.SRC,path.join(__dirname,'../source/main')].filter(Boolean).map(q=>path.join(q,'055zzz7i-creator-pages.js')).find(q=>fs.existsSync(q));if(pages16)await T.ev(fs.readFileSync(pages16,'utf8')+';1');let got=null;
  H.use({open:o=>{got=o;C.CAS.on=true;T.window.__o=o;const r=T.window.eval('CREATOR16.open(window.__o)');return Promise.resolve(r).finally(()=>{C.CAS.on=false})},close:()=>{}},null);
  const press=async(b,n=1)=>{while(n--)await T.press(b)},words=()=>T.pg.evaluate(()=>(document.activeElement&&document.activeElement.textContent||'').trim()),tabs=()=>T.pg.evaluate(()=>[...document.querySelectorAll('#cre16 .pages button')].map(b=>b.textContent.trim()));
  /* the road, an adult: every page, the three choices, her mother's nose by hand, done */
  const first=JSON.parse(JSON.stringify(H.start(kid,C.P118.par16))),done=H.open('A');for(let i=0;i<80&&!got;i++)await new Promise(r=>setTimeout(r,25));
  ok(got&&got.sexFixed&&got.age===18&&got.parents.m.parts&&!got.pages&&got.lines.join('')==='','the page is asked with both parents, no spoken lines');
  for(let i=0;i<60;i++){const w=await T.where();if(w&&w.phase==='choose')break;await press(X.A);await T.wait(250)}await T.ready();ok(JSON.stringify((await T.rec()).parts)===JSON.stringify(first.parts),'the water shows the mix that was dealt');
  for(let i=0;i<4&&!/Change/.test(await words());i++)await press(X.DOWN);await press(X.A);await T.until(()=>CREATOR16.where().phase==='edit',null,8000);await T.wait(900);await press(X.A);await T.wait(200);
  const tiles=await T.pg.evaluate(()=>[...document.querySelectorAll('#cre16 .tile')].map(b=>(b.getAttribute('aria-label')||b.textContent).trim()));console.log('  photos of the nose: '+tiles.join(' | ').slice(0,420));ok(tiles.some(t=>/your mother/i.test(t))&&tiles.some(t=>/your father/i.test(t)),'the photos say "your mother’s" and "your father’s"');
  for(const [who,slot] of [['father','f'],['mother','m']]){/* where the photos lie is only roughly known here: straight onto the one meant */const at=await T.pg.evaluate(who=>{const e=[...document.querySelectorAll('#cre16 .tile')].find(b=>new RegExp('^your '+who,'i').test(b.getAttribute('aria-label')||b.textContent));e.focus();return document.activeElement===e?e.getAttribute('aria-label'):'nothing'},who);await T.wait(300);await press(X.A);await T.wait(300);console.log('  A on: '+at+', then zone '+(await T.where()).zone);
    const r=await T.rec(),want=JSON.parse(JSON.stringify(H.give(r,'nose',slot,C.P118.par16)));ok(r.from&&r.from.nose===slot&&r.parts.nose===want.parts.nose&&(slot==='m'?r.parts.nose==='g01':JSON.stringify(r.par.f)===JSON.stringify(want.par.f)&&Object.keys(r.par.f).length>3),'the '+who+'’s nose by her own hand: '+r.parts.nose+(slot==='f'?', '+Object.keys(r.par.f).length+' shapes of his':''))}
  await press(X.B);await press(X.MENU);await T.wait(700);ok((await T.where()).phase==='last','Menu: the last page');const kept=await T.rec();
  const ends=async()=>{let r=null;return{put:p=>p.then(v=>{r=v}),wait:async()=>{for(let i=0;i<200&&!r;i++){await T.wait(50);await new Promise(q=>setTimeout(q,5))}return r}}};let e=await ends();e.put(done);await press(X.A);let r=await e.wait();
  const d=C.FAM.dna;ok(r&&r.done&&JSON.stringify(d.face16.parts)===JSON.stringify(kept.parts),'"This is me": the face is hers '+JSON.stringify(r));ok(d.uid===9700&&d.sex==='f'&&d.lin119===1&&JSON.stringify(d.parents)==='[9701,9702]'&&!d.castId&&d.look1125==='own'&&d._v>3&&C.FAM.sex==='f','blood, number and sex as they were');
  ok(C.P118.face16.done===1&&!C.P118.face16due&&saves>=1&&!C.inMenu&&C.FAM.me==='Isabel de Lerma','kept in the save, nothing still due, the game goes on');
  /* at the basin before the first sleep: the same face again, left alone. After it: hair and beard only */
  got=null;const before=JSON.stringify(d.face16);let p=H.open('again');for(let i=0;i<80&&!got;i++)await new Promise(q=>setTimeout(q,25));ok(got&&!got.pages&&JSON.stringify(got.recipe)===before,'again at the basin: her own face, whole');e=await ends();e.put(p);await T.wait(800);T.window.eval('CREATOR16.close(false)');r=await e.wait();ok(r&&!r.done&&JSON.stringify(C.FAM.dna.face16)===before&&C.P118.face16.done===1&&!C.P118.face16due,'backed out: nothing changed '+JSON.stringify(r));
  C.P118.face16.slept=1;got=null;p=H.open('mirror');for(let i=0;i<80&&!got;i++)await new Promise(q=>setTimeout(q,25));ok(got&&JSON.stringify(got.pages)==='["hair"]','after the first sleep: hair and beard only');for(let i=0;i<40;i++){const w=await T.where();if(w&&w.shown&&(w.phase==='edit'||w.phase==='choose'))break;await T.wait(250)}
  const w=await T.where(),names=await tabs();console.log('  the mirror: page '+w.page+', '+w.phase+', tabs '+names.join(' | '));ok(w.phase==='edit'&&w.page==='hair'&&names.length<=1,'it opens on the hair and has no other page');
  e=await ends();e.put(p);await press(X.MENU);await T.wait(900);for(let i=0;i<3&&T.window.eval('!!CREATOR16.now');i++){await press(X.A);await T.wait(700)}r=await e.wait();ok(r&&r.done&&JSON.stringify(C.FAM.dna.face16.parts)===JSON.stringify(d.face16.parts),'and closes with the same face '+JSON.stringify(r));
  // A younger heir can inherit a face without being offered the adult editor.
  const teen=person(9710,'m'),holder={get:()=>teen,age:()=>15,name:()=>'Lope de Lerma'};
  got=null;r=await H.open('again',holder);
  ok(r.why==='too young'&&!got&&!teen.face16,'at fifteen the editor stays closed');
  holder.age=()=>17;p=H.open('again',holder);
  for(let i=0;i<80&&!got;i++)await new Promise(q=>setTimeout(q,25));
  ok(got&&got.pages.includes('face')&&!got.pages.includes('body'),'at seventeen the face can be changed without an adult body page');
  e=await ends();e.put(p);await T.wait(800);T.window.eval('CREATOR16.close(false)');r=await e.wait();
  ok(r&&!r.done&&!teen.face16&&C.FAM.dna.uid===kid.uid,'leaving the page preserves both identities');
  ok(!H.err&&!K.errors.length,'nothing went wrong '+(H.err||'')+K.errors.join(' ').slice(0,200))}

// ---------- without a browser: the first face, "your mother's", and whose features are whose ----------
async function kit(){ // the face maker (055zzz7f) and this module in one small world of their own
  const vm=require('node:vm'),SRC=process.env.SRC||path.join(__dirname,'../source/main'),src=f=>fs.readFileSync(path.join(process.env.MY&&fs.existsSync(path.join(process.env.MY,f))?process.env.MY:SRC,f),'utf8'),old=src('010-combat-phase-2-v48-horses-and-riders-red-dead-st.js'),lin=src('043-live-v119-3.js');
  const map=/const MHMAP=(\[\[.*?\]\]);/.exec(old)[1],rng=/(?:function rng|const rng ?=)[^\n]*/.exec(lin);assert.ok(rng,'the seeded numbers of LIN119');
  const C=vm.createContext({console,atob,TextDecoder,performance,setTimeout,clearTimeout,setInterval,clearInterval});
  vm.runInContext(fs.readFileSync(path.join(ROOT,'mh-data.js'),'utf8')+`
    var MHMAP=${map},FACE_KEYS=[...new Set(MHMAP.map(q=>q[0]))],window=globalThis,document={getElementById(){return null},querySelector(){return null}},S={made16:true},SEED=905357006,dayCount=5,running=true,inMenu=false,paused=false;
    var HH={on(){},run(){}},FAM={me:'Isabel de Lerma',gen:2,age:18,dna:{uid:77,sex:'f'}},P118={},CAS={},CBT={},CINE84={},CINE69={},IN={},P={},TOWN=[];
    function hashS(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
    var LIN119={rng(s){let a=hashS(String(s));return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},mix(){},dnaByUid(){return null}};
    var CAST_SPEC112={},ALVARO={apply:d=>d},villagers=()=>TOWN,playerDNA=()=>FAM.dna,holderPlayer=()=>({}),isCreative=()=>false,l118Of=()=>null,startGeneration105=0,originalWearName=d=>d.wear||'',skinCol=d=>d.skinRGB||[.5,.35,.24];
    var casClose=()=>{},openCAS=()=>{},panel70=()=>{},completeHandover112=()=>{},homeActs=()=>[],finishSleep65=()=>{},SLEEP65={},city112=()=>null,byPid112=()=>null,uid68=e=>'uid:'+e.v.dna.uid;
  `+src('055zzz7f-made-person.js')+'\n'+src('055zzz7j-heirs-face.js')+'\nthis.K={M:MADE16,H:HEIRFACE16};',C);
  await C.K.M.load(async f=>{const b=fs.readFileSync(path.join(ROOT,'characters/parts',f.split('?')[0]));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)});return C}
async function mix(){
  const C=await kit(),{M,H}=C.K,keys=C.FACE_KEYS,rnd=C.LIN119.rng('people'),person=(uid,sex,more)=>{const d={uid,sex,frame:sex==='f'?.1:.9,skinRGB:[.62-rnd()*.3,0,0],eye:rnd()*6|0,hair:{style:'long',col:rnd()*3|0}};d.skinRGB[1]=d.skinRGB[0]*.72;d.skinRGB[2]=d.skinRGB[0]*.52;for(const k of keys)d[k]=.5+(rnd()-.5)*.7;return Object.assign(d,more)};
  const ids=M.GIVERS.map(g=>g.id),kitpy=path.join(__dirname,'../tools/creator/kit.py');
  if(fs.existsSync(kitpy)){const G=[...fs.readFileSync(kitpy,'utf8').matchAll(/\('(g\d\d)', '([a-z-]+)', '[fm]'\)/g)],bad=G.filter(q=>H.whose[H.num(q[2])]!==q[1]);ok(G.length>=11&&!bad.length,'whose features are whose: '+G.length+' people, as in tools/creator/kit.py'+(bad.length?' (not: '+bad.map(q=>q[1]+' '+H.num(q[2])).join(', ')+')':''))}
  const makes=[['two parents drawn by the old sliders',i=>[person(1000+i,'f'),person(2000+i,'m')]],['a mother of our own people with a model',i=>[person(1000+i,'f',{castId:'orig.asha-wren'}),person(2000+i,'m')]],['a made mother',i=>{const d=person(1000+i,'f');d.face16=M.random({sex:'f',people:'keilan',seed:500+i});return[d,person(2000+i,'m')]}],['only a father',i=>[null,person(2000+i,'m')]]];
  const N=Number(process.env.N||40);let deep=0,all=[];
  for(const [name,make] of makes){let near=9,from=new Set(),wrong=0,size=0,two=0,brow=0;const t=Date.now();
    for(let i=0;i<N;i++){const sex=i%2?'m':'f',[mo,fa]=make(i),d=person(3000+i,sex),par={uid:d.uid};if(mo)par.m=H.looks(mo,'Mother');if(fa)par.f=H.looks(fa,'Father');const r=H.start(d,par);if(!r){wrong++;continue}
      const c=H.carried({face16:r}),m=c.filter(q=>q.from==='m').length,f=c.filter(q=>q.from==='f').length;from.add(m+'+'+f);near=Math.min(near,M.near(r));size=Math.max(size,JSON.stringify(r).length);const n={};for(const p in r.parts)n[r.parts[p]]=(n[r.parts[p]]||0)+1;if(Object.entries(n).some(([k,v])=>k!=='m'&&k!=='f'&&v>2))two++;if(r.parts.eyes===r.parts.brows)brow++;
      if(JSON.stringify(H.start(d,par))!==JSON.stringify(r))wrong++;const s=M.mend(r);if(!r.skin||!(r.skin.m>=100&&r.skin.m<=1300)||!Array.isArray(r.hair.root)||r.beard)wrong++;void s;all.push(r)}
    const want=name==='only a father'?'0+2':'2+2',off=[wrong&&wrong+' wrong or not the same twice',two&&two+' with more than two of one person',brow&&brow+' with eyes and brows of one'].filter(Boolean).join(', ');ok(from.size===1&&from.has(want)&&!off,name+(off?' ('+off+')':'')+': '+N+' heirs, features from mother + father: '+[...from].join(', ')+', never more than two of one person, the same again when asked twice, longest '+size+' letters, '+Math.round((Date.now()-t)/N/2)+' ms each');
    ok(near>=1.995,name+': nobody nearer than '+near.toFixed(2)+' mm to anybody whole')}
  // "your mother's", feature after feature: that gives her
  const mo=person(9001,'f',{castId:'orig.asha-wren'}),par={uid:9003,m:H.looks(mo,'Mother'),f:H.looks(person(9002,'m'),'Father')};let r=H.start(person(9003,'f'),par);const a=M.near(r);for(const p of ['forehead','cheeks','jaw','ears','chin','brows','eyes','nose','mouth'])r=H.give(r,p,'m',par);
  ok(Object.values(r.parts).every(v=>v==='g01')&&Object.values(r.from).every(v=>v==='m'),'every part "your mother’s": they are her own, by number');r=M.pick(r,'head','g01');console.log('  from '+a.toFixed(2)+' mm to '+M.near(r).toFixed(2)+' mm of somebody of ours when every part and the head are hers');
  let o=H.start(person(9004,'m'),{uid:9004,m:par.f});o=H.give(o,'nose','m',{m:par.f});ok(o.parts.nose==='m'&&o.from.nose==='m'&&o.par&&o.par.m&&Object.keys(o.par.m).some(k=>k.startsWith('nose')),'a parent without a model gives the nose of the old sliders '+JSON.stringify(o.par&&o.par.m).slice(0,90));void deep;
  // the next generation: the heir's own children, drawn by LIN119 and by the face maker together
  {const A=person(9100,'f'),B=person(9101,'m');A.face16=H.start(A,{uid:9100});let near=9,bad=0;const seen=new Set();for(let i=0;i<20;i++){const c=person(9200+i,i%2?'m':'f');C.LIN119.mix(c,A,B,{});const f=c.face16;if(!f){bad++;continue}near=Math.min(near,M.near(f));const n=Object.values(f.from||{});if(n.filter(v=>v==='m').length!==2||n.filter(v=>v==='f').length!==2)bad++;seen.add(JSON.stringify(f.parts))}
    ok(!bad&&seen.size===20&&near>=1.995,'twenty children of a made mother: two features from each parent, no two alike, nobody nearer than '+near.toFixed(2)+' mm to anybody whole');
    const c=person(9300,'f');C.LIN119.mix(c,person(9301,'f'),B,{});ok(!c.face16,'children of parents without a made face stay as they are')}
  // what people would say, only when it is true
  {const F=C.FAM,P=C.P118;F.dna=person(9400,'f');P.par16={uid:9400,m:H.looks(person(9401,'f'),'Teresa Lugo'),f:Object.assign(H.looks(person(9402,'m'),'the founder'),{castId:'pc.founder'})};F.dna.face16=H.start(F.dna,P.par16);P.face16={uid:9400,day:5,done:1};const say=(name,part,slot,uid,more)=>{const d=F.dna.face16;d.from=part?{[part]:slot}:{};const L=H.answer({v:Object.assign({name,dna:{uid:uid||1}},more)});return L&&L.id};
    const got=[say('Teresa Lugo','mouth','m',9401),say('Teresa Lugo','','m',9401),say('Gil','jaw','f'),say('Gil','','f'),say('Gil','nose','f'),say('Diego','mouth','m')];ok(JSON.stringify(got)==='["mouth","nothing-m","jaw","nothing-f",null,null]','lines answer the face, each from the right mouth and only when it is true '+JSON.stringify(got));
    P.par16.m.held=1;ok(say('Teresa Lugo','mouth','m',9401)==='held'&&say('Teresa Lugo','jaw','f',9401)===null,'a mother who was held says her own line, or nothing')
    F.dna.face16.hair.style='cropped';ok(say('Willa','','m',5,{native63:1})==='mourning','cropped hair is seen by the Keilan')}
  ok(!H.err&&!M.err,'nothing went wrong '+(H.err||'')+(M.err||''))}

// ---------- the roads (the page answered by the stand-in) ----------
const asked=g=>g.page.evaluate(()=>window.__asked||[]),films=g=>g.page.evaluate(()=>window.__films||[]);
const FACE=`(()=>{const d=FAM.dna,q=P118.face16||null;return {me:FAM.me,gen:FAM.gen,age:FAM.age,uid:d.uid,recipe:d.face16||null,cast:d.castId||null,sex:[d.sex,FAM.sex],line:d.line118||null,parents:d.parents||null,q,due:P118.face16due||null,par:P118.par16?{uid:P118.par16.uid,m:P118.par16.m&&P118.par16.m.name,f:P118.par16.f&&P118.par16.f.name,fc:P118.par16.f&&P118.par16.f.castId}:null,casMade:d.casMade,look:d.look1125,menu:inMenu,open:CAS.on,err:HEIRFACE16.err,hold:HR3.hold,carried:HEIRFACE16.carried(d)}})()`;
async function goOn(g,id){ // the panel that tells the years, closed on the pad
  await g.until(`document.getElementById('${id}')&&inMenu`,'the panel that tells the years',60000);const before=(await asked(g)).length;ok(before===0,'nothing opens before the years are told');await pad.choose(g.page,'^Go on','#screen').then(v=>v||g.ev(`document.getElementById('${id}').click();0`))}
function madeWell(q,a,what,sex){
  ok(a.length===1&&!a[0].film&&!a[0].scr,what+': the page is asked for once, before the film, with no panel over it '+JSON.stringify({road:a.map(x=>x.road),name:a[0]&&a[0].name,family:a[0]&&a[0].family,kin:a[0]&&a[0].kin,tone:a[0]&&a[0].tone}));
  if(!a[0])return;ok(a[0].m&&a[0].f&&a[0].lines.join('')==='',what+': it knows both parents, and says no line nobody has read');
  const r=a[0].recipe,c=r&&r.from?Object.values(r.from):[];ok(c.filter(v=>v==='m').length===2&&c.filter(v=>v==='f').length===2,what+': the first face has two features of the mother and two of the father '+JSON.stringify(r&&r.from));
  ok(q.recipe&&q.recipe.sh['nose.w']===33&&q.uid===a[0].uid&&q.q&&q.q.done===1&&!q.due&&q.casMade===1&&q.look==='own'&&!q.cast&&q.sex[0]===sex&&q.sex[1]===sex,what+': what was made is what is played, still the same person '+JSON.stringify({me:q.me,q:q.q,sex:q.sex,carried:q.carried}));
  ok(!q.menu&&!q.open&&!q.err,what+': the game goes on afterwards '+(q.err||''))}
async function road(browser,name,answers,sex,panel){
  const g=await open(browser,'/index.html',undefined,true);console.log('  title',sec());await heirsTime(g,answers);const kid=await becomeHeir(g);console.log('  '+kid.name+' takes over',sec());
  await goOn(g,panel);await g.until('!!(P118.face16&&P118.face16.done)','the made face',60000);await g.page.waitForTimeout(900);await crown(g);const q=await g.ev(FACE),a=await asked(g);madeWell(q,a,name,sex);
  ok(q.par&&q.par.uid===q.uid&&q.par.fc==='pc.founder',name+': the parents’ looks are kept with the save '+JSON.stringify(q.par));
  const t=Date.now();let f=[];while(Date.now()-t<45000){f=(await films(g)).filter(x=>x.asked>0);if(f.length)break;await g.page.waitForTimeout(700)}
  console.log('  films '+JSON.stringify(await films(g)));ok(!f.length||f.every(x=>x.made&&!x.open),name+': '+(f.length?'the film that follows shows the made face':'no film came in 45 s, so none showed the wrong face'));
  await save(g);const w=await again(g);await g.page.waitForTimeout(3500);const q2=await g.ev(FACE);ok(JSON.stringify(q2.recipe)===JSON.stringify(q.recipe)&&(await asked(g)).length===1&&!q2.due,name+', saved and loaded: the same face, and the page is not asked for again');void w;
  ok(!g.errors.length,name+': no page errors');await g.ctx.close()}
const LABELS=`homeActs({kind:'home',lot:lots[0]||{}}).map(a=>a.label).filter(l=>/basin|Mirror/i.test(l))`,ACT=re=>`(()=>{const a=homeActs({kind:'home',lot:lots[0]||{}}).find(a=>${re}.test(a.label));if(!a)return 0;a.fn();return 1})()`;
async function home(browser){ // an heir of an old save, at home: the basin, the first sleep, the mirror, everything that can go wrong
  const g=await world(browser,'daughter');let q=await g.ev(FACE);ok(!q.recipe&&!q.due&&(await asked(g)).length===0,'an heir from an old save: nothing opens by itself, she looks as she did');
  let l=await g.ev(LABELS);ok(l.length===2&&/look at your face again/.test(l.join())&&/Mirror: change your look/.test(l.join()),'at home the basin offers the face once '+JSON.stringify(l));
  const wrong=async(mode,why,ms)=>{await g.ev(`window.__mode='${mode}';0`);const t=Date.now(),r=await g.ev(`HEIRFACE16.open('again').then(r=>({r,menu:inMenu,cas:CAS.on,made:!!FAM.dna.face16,due:P118.face16due||null,q:P118.face16||null}))`);ok(!r.r.done&&new RegExp(why).test(r.r.why)&&!r.menu&&!r.cas&&!r.made&&!r.due&&Date.now()-t<ms,'"'+mode+'": the story goes on without it after '+Math.round((Date.now()-t)/1000)+' s ('+r.r.why+')')};
  await wrong('throw','error',12000);await wrong('vanish','closed',20000);await wrong('leave','left',12000);await wrong('never','did not come',40000);
  ok(await g.ev('HEIRFACE16.api_err=HEIRFACE16.err,HEIRFACE16.err=null,HEIRFACE16.again()'),'and the basin still offers it');
  // the page killed half way: a save made while it is open, then the browser is closed
  await g.ev(`window.__mode=sessionStorage.mode='hold';HEIRFACE16.open('A');0`);await g.until('CAS.on','the page');const n=(await asked(g)).length;await g.ev(`(async()=>{const k=P.onGround;P.onGround=true;saveGame(false);P.onGround=k;await EsmaruStore.flush(4000);sessionStorage.mode='done';return 1})()`);
  await again(g);await g.until('!!(P118.face16&&P118.face16.done)','the page coming back',60000);let a=await asked(g);q=await g.ev(FACE);ok(a.length===n+1&&a[n].road==='A'&&q.recipe&&!q.due,'killed half way: it comes back after loading, by itself, once');
  l=await g.ev(LABELS);ok(/look at your face again/.test(l.join())&&/Mirror: change your clothes/.test(l.join()),'the same day the whole face may still be changed '+JSON.stringify(l));
  const was=JSON.stringify(q.recipe);await g.ev(ACT('/basin/'));await g.until(`window.__asked.length===${n+2}&&!CAS.on&&!inMenu`,'the basin');a=await asked(g);ok(a[n+1].road==='again'&&JSON.stringify(a[n+1].recipe)===was&&a[n+1].pages===null,'the basin opens every page on the face she has');
  // the first sleep, then hair and beard only
  await g.ev(`(()=>{SLEEP65.phase='running';SLEEP65.kind='home';SLEEP65.start=sleepClock65()-7;SLEEP65.context={};finishSleep65('');return 0})()`);await g.page.waitForTimeout(400);l=await g.ev(LABELS);q=await g.ev(FACE);ok(q.q.slept===1&&!await g.ev('HEIRFACE16.again()')&&/hair and beard/.test(l.join()),'after the first sleep: hair and beard '+JSON.stringify(l));
  await g.ev(ACT('/basin/'));await g.until(`window.__asked.length===${n+3}&&!CAS.on&&!inMenu`,'the mirror');a=await asked(g);ok(a[n+2].road==='mirror'&&JSON.stringify(a[n+2].pages)==='["hair"]'&&a[n+2].water===false,'and only the hair page opens');
  await save(g);await again(g);await g.page.waitForTimeout(2500);ok(!await g.ev('HEIRFACE16.again()')&&(await g.ev(FACE)).q.slept===1,'saved and loaded: still hair and beard only');
  // the old page at the mirror keeps the clothes
  await g.ev(ACT('/^Mirror/'));await g.page.waitForTimeout(1200);const tabs=await g.ev(`({on:CAS.on,own:!!CAS.opts.creator16,tab:CBT.tab,tabs:cbTabs().map(t=>t[0])})`);ok(tabs.on&&!tabs.own&&tabs.tab==='outfit'&&!tabs.tabs.includes('hair')&&tabs.tabs.includes('outfit'),'the mirror: clothes and walk on the old page, no hair rows that would do nothing '+JSON.stringify(tabs));await g.ev('casClose(true);0');q=await g.ev(FACE);ok(!!q.recipe,'and the face is still there after it');
  const e=await g.ev('HEIRFACE16.err');ok(!e,'nothing went wrong '+(e||''));ok(!g.errors.length,'home: no page errors');await g.ctx.close()}
async function others(browser){ // Play as, a birthday, the ending with kin and with a new person, the founder never
  let g=await world(browser,'son');await g.ev(`HEIRFACE16.again();0`);
  const child=(name,age,sex)=>`(()=>{const e=spawnMob('villager',P.x+1,P.y,P.z);initVillager(e,{name:'${name}',age:${age},edu:1,parent:FAM.me,kin:'child'});e.v.sex='${sex}';const mo=villagers().find(q=>q!==e&&sexOf(q)!==(FAM.sex||'m')&&(q.v.age??0)>20);e.v.parents66=[{id:uid68(mo),name:mo.v.name}];e.v.dna=inheritDNA(FAM.dna,mo.v.dna,'${sex}');e.v.dna.parents=[FAM.dna.uid,mo.v.dna.uid];return uid68(e)})()`;
  const by=id=>`villagers().find(e=>uid68(e)==='${id}'||String(uid68(e))==='${id}')`;
  let id=await g.ev(child('Lope de Lerma',21,'m')),n=(await asked(g)).length;await g.ev(`switchTo(${by(id)});0`);await g.until(`window.__asked.length===${n+1}&&!!(P118.face16&&P118.face16.done&&P118.face16.uid===FAM.dna.uid)&&!CAS.on`,'"Play as" a grown son',60000);let q=await g.ev(FACE),a=await asked(g);
  ok(a[n].road==='I'&&q.recipe&&a[n].m&&a[n].f&&/Lope/.test(q.me),'"Play as" a grown child: the page comes once '+JSON.stringify({road:a[n].road,kin:a[n].kin,me:q.me}));
  id=await g.ev(child('Inés de Lerma',9,'f'));n=(await asked(g)).length;await g.ev(`switchTo(${by(id)});0`);await g.page.waitForTimeout(5000);q=await g.ev(FACE);ok((await asked(g)).length===n&&!q.recipe&&q.due&&q.due.wait===1,'"Play as" a child of nine: nothing yet '+JSON.stringify(q.due));
  await save(g);await again(g);await g.page.waitForTimeout(2000);q=await g.ev(FACE);ok((await asked(g)).length===n&&q.due&&q.due.wait===1&&q.par&&q.par.uid===q.uid,'saved and loaded: still waiting, the parents not forgotten');
  await g.ev('FAM.age=18;dayCount++;0');await g.until(`window.__asked.length===${n+1}&&!!FAM.dna.face16&&!CAS.on`,'the 18th birthday',60000);a=await asked(g);ok(a[n].road==='I'&&a[n].m&&a[n].f&&a[n].age===18,'and on her 18th birthday the page comes');
  // the ending: a relative of the house, then a new person
  id=await g.ev(child('Pedro de Lerma',25,'m'));n=(await asked(g)).length;await g.ev(`(()=>{const C=city112();census112(true);const p=pid112(${by(id)}),sn=C.snapshot(),gen=(sn.succession&&sn.succession.generation)||1;sn.succession={generation:gen,stage:'choosing',candidates:[p]};C.load(sn);openSuccession112();return 0})()`);
  await g.until(`!!document.querySelector('#screen [id^="succ112-"]')`,'the panel after the ending');await pad.choose(g.page,'^Pedro','#screen').then(v=>v||g.ev(`document.querySelector('#screen [id^="succ112-"]').click();0`));await g.until(`window.__asked.length===${n+1}&&!!FAM.dna.face16&&!CAS.on`,'kin after the ending',60000);a=await asked(g);q=await g.ev(FACE);ok(a[n].road==='D'&&/Pedro/.test(q.me)&&a[n].f&&q.sex[0]==='m','the ending, a relative takes over: the page comes '+JSON.stringify({road:a[n].road,me:q.me,sex:q.sex}));
  // These are alternative endings. Reuse the original save so the first ending's
  // succession film cannot replace the second ending's choice of a new person.
  ok(!g.errors.length,'kin: no page errors');
  await g.ctx.close();
  g=await world(browser,'son');
  n=(await asked(g)).length;await g.ev(`(()=>{const C=city112(),sn=C.snapshot();sn.succession={generation:(sn.succession&&sn.succession.generation)||1,stage:'choosing',candidates:[]};C.load(sn);openSuccession112();return 0})()`);await g.until(`!!document.getElementById('succ112NewK')`,'the panel for a new person');await g.ev(`document.getElementById('succ112NewK').click();0`);await g.until(`window.__asked.length===${n+1}&&!!FAM.dna.face16&&!CAS.on`,'a new person',60000);a=await asked(g);q=await g.ev(FACE);
  ok(a[n].road==='new'&&a[n].kin==='keilan'&&!a[n].m&&!a[n].f&&a[n].tone[0]>=600&&!q.recipe.from,'the ending, a new Keilan person: the page in place of the old one, no parents, only the browns '+JSON.stringify({road:a[n].road,kin:a[n].kin,tone:a[n].tone,skin:q.recipe.skin.m}));
  // somebody of the cast and the founder never
  const f=await g.ev(`(async()=>{const n=window.__asked.length,mine=FAM.dna,out=[];FAM.dna=castDNA112('pc.founder','m',null);out.push(await HEIRFACE16.open('A'));openCAS(holderPlayer(),{});out.push({old:CAS.on&&!CAS.opts.creator16});casClose(false);FAM.dna=castDNA112('orig.willa-reed','f',null);out.push(await HEIRFACE16.open('A'));FAM.dna=mine;delete P118.face16due;return {out,more:window.__asked.length-n}})()`);
  ok(f.more===0&&f.out[0].why==='the founder'&&f.out[1].old&&/cast/.test(f.out[2].why),'the founder and people of the cast keep their own faces '+JSON.stringify(f.out));
  await g.ev('S.made16=false;0');n=(await asked(g)).length;await g.ev(`openCAS(holderPlayer(),{});0`);ok(await g.ev('CAS.on&&!CAS.opts.creator16')&&(await asked(g)).length===n,'switched off: the old page, as before');await g.ev('casClose(false);S.made16=true;0');
  const e=await g.ev('HEIRFACE16.err');ok(!e,'nothing went wrong '+(e||''));ok(!g.errors.length,'others: no page errors');await g.ctx.close()}
async function life(browser){ // A Life on the Island: the heir of Lerma is played by the game, the page is for the player's own person
  const g=await open(browser,'/index.html',undefined,true);console.log('  title',sec());await g.ev(`cu3Begin({role:'keilan_olv',anc:'keilan',sex:'f',age:22,name:'Arminda',tongues:['keilan'],faith:'own',family:'single',spouse:'same'});0`);
  await g.until(`P118.cu3&&P118.cu3.me&&FAM.me===P118.cu3.me`,'the person of the player’s own',260000);console.log('  Arminda',sec());ok((await asked(g)).length===0,'the heir of Lerma, who is not the player, is asked nothing');
  for(let i=0;i<60;i++){if((await asked(g)).length)break;await g.ev(`(()=>{const b=document.getElementById('cu3own')||[...document.querySelectorAll('#screen button,.chapter70 button')].find(b=>/^(Go on|Continue|Close|Begin)/.test(b.textContent.trim()));if(b)b.click();if(CINE84.on)cine84Stop('test');return 0})()`);await g.page.waitForTimeout(1500)}
  await g.until(`!!FAM.dna.face16&&!CAS.on`,'her face',40000);const a=await asked(g),q=await g.ev(FACE);ok(a.length===1&&a[0].road==='H'&&a[0].kin==='keilan'&&a[0].tone[0]>=600&&!a[0].m&&q.me==='Arminda'&&!q.err,'A Life on the Island: the new page, once '+JSON.stringify({road:a.map(x=>x.road),kin:a[0].kin,tone:a[0].tone,me:q.me,err:q.err}));ok(!g.errors.length,'life: no page errors');await g.ctx.close()}

const KINDS={daughter:[['dark','deal','open','df'],'f'],son:[['light','kept','both','sk'],'m']};
const PARTS={daughter:b=>heirPart(b,'daughter',...KINDS.daughter),son:b=>heirPart(b,'son',...KINDS.son),
  roadA:b=>road(b,'after First Light',KINDS.son[0],'m','hr3YearsOk'),roadB:b=>road(b,'after the Dark Path',['dark','stayed','closed','dk'],'f','hr3madeOk'),home,others,life,oldsave:oldSave,trueold:trueOld,mix,page};
const SETS={stamp:['daughter','son','oldsave'],roads:['roadA','roadB','others','life'],saves:['home']},PLAIN=new Set(['mix','page']);
module.exports={open,crown,heirsTime,becomeHeir,save,again,portrait,ok,WHO,server};
if(require.main===module)(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const need=want=>want.some(p=>!PLAIN.has(p)),want=(process.argv.slice(2).length?process.argv.slice(2):['stamp']).flatMap(a=>SETS[a]||[a]),browser=need(want)?await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chromium'}),args:ARGS}):null;
  try{for(const p of want){console.log('== '+p,sec());await PARTS[p](browser)}console.log(fails?'FAIL':skipped?'ALL PASS, but skipped: '+skipped:'ALL PASS',sec())}catch(e){fails++;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);if(browser)await browser.close().catch(()=>{});server.close();process.exit(fails?1:0)})();
