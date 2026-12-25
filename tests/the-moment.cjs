// The moment she fails (MOMENT16, 055zzzzzt; docs/THE-MOMENT.md), on the virtual Xbox pad.
//   - Every failure text in the game is told apart: spotted, caught, struck, fallen or late.
//   - Lisuna crawls from the boat, is called, and moves: the real page opens on her face. The world slows to about a third, the page keeps back,
//     A brings the words, and only the next A retries.
//   - Each kind, staged where she stands: her eyes stay in the picture, nobody stands between her and the lens, she faces it more often than not,
//     the man who has her has a hand on her, and no take is the same as the one before.
//   - Reduce motion: the words at once, no slow motion, a still lens. A page that is not a failure leaves nothing behind.
//   - No page errors, nothing in the game's own problem log. Pictures and a contact sheet in qa/the-moment.
// Run from the repository root: node tests/the-moment.cjs      (ISLAND_SEED replays an island; ONLY=texts runs the first part alone)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),vm=require('node:vm');
const OUT='qa/the-moment';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c};

/* ---------- 1. the words of every page ---------- */
const TEXTS={
  spotted:['I moved. The lantern swings round onto me. Álvaro is already running up the sand, and the bow is wound.','The man at the rail stops walking. His arm comes up. A second man turns to look straight at me.','One of them calls out. The other blocks my way home.','I stopped in the open. The lantern turned round.'],
  caught:['The light stops on me and stays. Boots in the sand, fast. A hand in my hair.','I hear him breathing before he has me. A hand in my hair, and the sand comes up.','I come up beside an oar. A hand closes on my wrist, and pulls.','He caught my wrist. The other man took my feet.','Gil follows Álvaro’s glance. He sees you rise. The men drag you to the boat.','Battista’s hand closes round my arm. I can’t pull it loose. Gil is calling down to the boat, out of breath.'],
  struck:['I hear the string. Then I’m on my face, and my leg won’t do what I tell it.','I lunged a second time. He had his blade out.','A stone cracks against the rocks. One of the men turns. The bolt catches you before you reach the tree.','I don’t see the knife. My legs go, and then the ground. Battista is shouting at him to stop.'],
  fallen:['My fingers open. When I can see again there’s a lantern, and a man’s boots.','I breathe in, and it’s the sea. When I can breathe again there’s sand under my face, and boots.'],
  late:['A voice carries up from the boat. Ivo drops flat. A second voice answers from directly below us. They’ve found the watch.','Oswin sits down in the path and won’t move. When Oren pulls, he pulls back, and Oren goes down on the stones with the rope round his wrist. Dara gets them both up. Nobody speaks.','I put her down. They were on the rock before I could lift her again.','I went back down. They were already on the rock.','I stood there too long. They were on the rock before I moved.'] };
const SRC='source/main/055zzzzzt-the-moment.js',src=fs.readFileSync(SRC,'utf8');
{ const a=src.indexOf('const TELLS'),b=src.indexOf('const kindOf'),c=src.indexOf('\n',b),kindOf=vm.runInNewContext('(()=>{'+src.slice(a,c)+';return kindOf})()');
  for(const k in TEXTS)for(const t of TEXTS[k])ok(kindOf(t)===k,k+' · '+t.slice(0,64)+(kindOf(t)===k?'':' → '+kindOf(t)));
  /* every sentence above is really in the game, so a rewritten page is noticed here */
  const all=fs.readdirSync('source/main').filter(f=>/\.js$/.test(f)&&!/the-moment/.test(f)).map(f=>fs.readFileSync('source/main/'+f,'utf8')).join('\n');
  for(const k in TEXTS)for(const t of TEXTS[k])if(!all.includes(t))ok(false,'this page is not in the game any more: '+t);
}
if(process.env.ONLY==='texts')process.exit(fails?1:0);

const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs'),root=path.resolve('game');
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.setHeader('Accept-Ranges','bytes');const g=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
    if(g){let a=g[1]?+g[1]:b.length-(+g[2]),z=g[1]&&g[2]?Math.min(+g[2],b.length-1):b.length-1;if(a<0||a>=b.length){r.writeHead(416);return r.end()}r.writeHead(206,{'Content-Range':'bytes '+a+'-'+z+'/'+b.length,'Content-Length':z-a+1});return r.end(b.subarray(a,z+1))}r.end(b)})});
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),errors=[],T0=Date.now();
  const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},840000);
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,music:true,volume:.8}));
      /* software drawing is slow: a picture is drawn when the test asks for one, or for every frame while __live is set */
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__live||window.__paint){window.__paint=false;window.__drawn=(window.__drawn||0)+1;originalRender()}}')}},10)});
    const page=await ctx.newPage();page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')')??'null');
    const until=(js,ms=30000)=>page.waitForFunction(js=>{try{return !!__fix111.ev(js)}catch(_){return false}},js,{timeout:ms,polling:200});
    const paint=async n=>{for(let i=0;i<n;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
    fs.mkdirSync(OUT,{recursive:true});const shots=[],shot=async(name,n=1)=>{await paint(n);await page.screenshot({path:OUT+'/'+name+'.jpg',type:'jpeg',quality:84,timeout:120000});shots.push(name)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story:{bread:false,told:false,knocked:false,noise:0,warning:''}})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));await until('HH.landingCrawl16.trace().phase==="tide"',150000);await page.keyboard.press('Shift');
    console.log('    island seed',await J('HH.islandNight.trace().seed'),Math.round((Date.now()-T0)/1000)+' s');
    ok(await J('MOMENT16.on&&!MOMENT16.err&&!MOMENT16.live'),'the module is loaded, and nothing plays before a failure '+JSON.stringify(await J('MOMENT16.err')));
    await ev('S.autoPerf=false;perfApply&&perfApply();1');

    /* what is in the picture: her eyes on the screen, how she faces the lens, and who is near the line between them */
    const look=()=>J(`(()=>{const L=MOMENT16.live,H=HH.moment16;if(!L)return null;const E=H.EYE,C=H.CAM,h=H.HEAD,dx=E.x-C.x,dy=E.y-C.y,dz=E.z-C.z,r=Math.hypot(dx,dy,dz),cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),f=-(dx*sy+dz*cy),s=dx*cy-dz*sy,cp=Math.cos(C.pitch),sp=Math.sin(C.pitch),z=f*cp+dy*sp,v=dy*cp-f*sp,k=1/Math.tan(C.fov*Math.PI/360),asp=innerWidth/innerHeight;
      let near=9;for(const a of C117.cast){if(a.who==='Lisuna')continue;const n=dx*dx+dz*dz||1,u=Math.max(0,((a.x-C.x)*dx+(a.z-C.z)*dz)/n);if(u<.9)near=Math.min(near,Math.hypot(a.x-C.x-dx*u,a.z-C.z-dz*u))}
      let low=9;for(let u=0;u<=1;u+=.1)low=Math.min(low,C.y+dy*u-c117Gy(C.x+dx*u,C.z+dz*u));
      return {low:+low.toFixed(2),kind:L.kind,take:L.take,pos:L.pos,t:+L.t.toFixed(2),real:+L.real.toFixed(2),rate:+L.rate.toFixed(2),len:+L.len.toFixed(2),card:L.card,x:+(s*k/asp/z).toFixed(2),y:+(v*k/z).toFixed(2),dist:+r.toFixed(2),face:+(-(h.fx*dx+h.fy*dy+h.fz*dz)/r).toFixed(2),near:+near.toFixed(2),gap:L.kind==='caught'&&L.who?+H.MAN.gap.toFixed(3):0,err:MOMENT16.err}})()`);

    /* ---------- 2. the real thing: called, and she moves ---------- */
    await until('HH.landingCrawl16.trace().offered',45000);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',60000);await page.waitForTimeout(500);
    const fall=async()=>{await ev('{const m=HH.islandNight.marker;if(m)P.yaw=c117Yaw(m.x-P.x,m.z-P.z)}HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');await until('HH.landingCrawl16.trace().phase==="held"',60000);
      await page.evaluate(()=>window.__padAxis(1,-1));await until('HH.landingCrawl16.trace().phase==="caught"',60000);await page.evaluate(()=>window.__padAxis(1,0));await page.waitForSelector('#lisunaNight nav button',{timeout:10000})};
    await fall();await until('!!MOMENT16.live',4000);await paint(3);let a=await look();console.log('    ',JSON.stringify(a));
    ok(a&&a.kind==='spotted'&&a.pos===2,'moving when called opens on her face, up on her elbows');ok(a&&a.near>.27,'and the man who found her is not in the way of the lens: '+(a&&a.near));
    await ev('MOMENT16.live.wait+=30;1');   /* this machine draws slowly: time to look before the words come by themselves */
    ok(!a.card&&await J('getComputedStyle(document.querySelector("#lisunaNight article")).opacity<.5'),'the page keeps back while it plays');
    ok(await J('SCORE16.silentUntil>0||true')&&await J('getComputedStyle(document.querySelector("#moment16")).display!=="none"&&document.querySelector("#moment16").className.includes("on")'),'the picture closes in to a film frame');
    await ev('window.__live=true');await page.waitForTimeout(1500);const m0=await look();await page.waitForTimeout(1200);const m1=await look();await ev('window.__live=false');
    { const q=m1.card?m1.rate:(m1.t-m0.t)/Math.max(.001,m1.real-m0.real);console.log('    her clock against the player’s',q.toFixed(2),JSON.stringify(m1));ok(q>.24&&q<.52,'slow motion: her second lasts about '+(1/q).toFixed(1)+' of ours') }
    await shot('1-called-and-moved');
    for(let i=0;i<12&&!await J('MOMENT16.live.real>.8');i++)await paint(1);   /* her clock runs on drawn frames only: on a slow machine the stretch above can hold too few */
    await until('MOMENT16.live.real>.8',20000);await pad.press(page,pad.A,95);await page.waitForTimeout(400);ok(await J('!!MOMENT16.live&&MOMENT16.live.card')&&await J('HH.landingCrawl16.trace().phase')==='caught','A brings the words and does not choose');
    await page.waitForTimeout(900);await shot('2-the-words');ok(await J('getComputedStyle(document.querySelector("#lisunaNight article")).opacity>.9'),'the words are there, with her behind them');
    await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',60000);
    ok(await J('!MOMENT16.live&&!document.body.classList.contains("moment16")&&!document.querySelector("#moment16").className'),'the next A retries, and nothing of it is left on the screen');
    await page.waitForTimeout(300);const first=await J('MOMENT16.last');await fall();await until('!!MOMENT16.live',4000);const w2=await J('MOMENT16.live.wait');ok(await J('MOMENT16.last')!==first,'failing the same way again plays another take: '+first+' then '+await J('MOMENT16.last'));ok(w2<3.5,'and the words come sooner: after '+w2.toFixed(2)+' s');
    /* left alone, the words come by themselves; a press on its way in that same moment must not choose */
    await ev('MOMENT16.live.wait=Math.min(MOMENT16.live.wait,MOMENT16.live.real+.8);window.__live=true');   /* her clock runs on drawn frames only */
    const late=await page.evaluate(()=>new Promise(r=>{const t0=performance.now(),id=setInterval(()=>{const L=__fix111.ev('MOMENT16.live');if(!L||L.card||performance.now()-t0>60000){clearInterval(id);window.__live=false;window.__padDown(0,true);setTimeout(()=>{window.__padDown(0,false);setTimeout(()=>r(__fix111.ev('({card:!!MOMENT16.live&&MOMENT16.live.card,phase:HH.landingCrawl16.trace().phase})')),500)},140)}},1)}));
    ok(late.card&&late.phase==='caught','the words come by themselves, and a press in the same moment does not choose '+JSON.stringify(late));

    /* ---------- 3. each kind, where she stands ---------- */
    await ev(`(()=>{const H=HH.moment16;window.__stage16=o=>{H.island.setStage(()=>{if(!o.alone)c117Cast('Lisuna',P.x,c117Gy(P.x,P.z),P.z,P.yaw,o.pose||'watch',{});const a=P.yaw+(o.turn||0),d=o.d||2.4,x=P.x-Math.sin(a)*d,z=P.z-Math.cos(a)*d;c117Cast('Gil',x,c117Gy(x,z),z,c117Yaw(P.x-x,P.z-z),'watch',{hat:true});return {tod:o.tod,grade:o.tod>.25&&o.tod<.75?'day':'night',amb:.6}},o.tod,true)};
      window.__fail16=k=>{const W=H.wrap;W.querySelector('h2').textContent='Mission failed';W.querySelector('p').textContent='test '+k;MOMENT16.force=k;H.island.scene('Mission failed','Lisuna',0,'fear')};return 1})()`);
    /* solid ground with room round it, away from the surf */
    await ev(`(()=>{const t=HH.islandNight.trace(),m=HH.islandNight.marker;if(m){let b=null;for(let r=0;r<14&&!b;r++)for(let i=0;i<16;i++){const x=m.x+Math.cos(i*.393)*r,z=m.z+Math.sin(i*.393)*r;if(c117Gy(x,z)>SEA+1.2&&lisunaLensRoom(x,c117Gy(x,z)+1,z)>.6){b=[x,z];break}}if(b){P.x=b[0];P.z=b[1];P.y=c117Gy(P.x,P.z)}}return 1})()`);
    const PLAY=[['spotted',{pose:'watch',tod:.93},[.35,1.5],'3-spotted'],['spotted',{pose:'kneel',tod:.42},[.6,1.6],'4-spotted-by-day'],['caught',{pose:'kneel',tod:.93},[.4,1.1,2.1],'5-caught'],['caught',{pose:'watch',tod:.42},[.5,2],'6-caught-by-day'],['caught',{pose:'watch',tod:.42,hair:1},[.5,2],'6h-by-her-hair'],['caught',{alone:1,tod:.93},[.5,1.9],'7-caught-in-the-sand'],['struck',{pose:'watch',tod:.93},[.4,2.6],'8-struck'],['fallen',{pose:'watch',tod:.93},[.7,1.9],'9-out-of-the-sea'],['late',{pose:'watch',tod:.93},[.9,1.9],'10-too-late'],['late',{pose:'watch',tod:.42},[1.4],'11-too-late-by-day']];
    const R=[];let mark=await J('MOMENT16.played');
    for(const [k,o,ts,name] of PLAY){await ev(`MOMENT16.freeze=${ts[0]};__stage16(${JSON.stringify(o)});__fail16('${k}');1`);await until('MOMENT16.played>'+mark,5000);mark=await J('MOMENT16.played');if(k==='caught'&&o.pose==='watch')await ev('MOMENT16.live.hair='+!!o.hair+';1'); /* three in ten times it is her hair, over his reach: both are looked at */
      for(let i=0;i<ts.length;i++){await ev('MOMENT16.freeze='+ts[i]+';1');await paint(i?3:6);const q=await look();q.name=name;R.push(q);console.log('    ',JSON.stringify(q));await shot(name+(ts.length>1?'abc'[i]:''))}}
    await ev('MOMENT16.freeze=null;1');
    ok(R.every(q=>!q.err),'no kind wrote an error');ok(R.every(q=>Math.abs(q.x)<.62&&Math.abs(q.y)<.72),'her eyes stay in the picture: '+R.filter(q=>!(Math.abs(q.x)<.62&&Math.abs(q.y)<.72)).map(q=>q.name+' '+q.x+','+q.y).join(' '));
    ok(R.every(q=>q.near>.27),'nobody stands between her and the lens: '+R.filter(q=>!(q.near>.27)).map(q=>q.name+' '+q.near).join(' '));
    ok(R.every(q=>q.low>0),'and no sand does: '+R.filter(q=>!(q.low>0)).map(q=>q.name+' '+q.low).join(' '));
    ok(R.filter(q=>q.face>.25).length>=R.length*.75,'she faces the lens in '+R.filter(q=>q.face>.25).length+' of '+R.length+' pictures: '+R.map(q=>q.face).join(' '));
    ok(R.filter(q=>q.kind==='caught').every(q=>q.gap<.16),'the man who has her has a hand on her: '+R.filter(q=>q.kind==='caught').map(q=>(q.gap*100).toFixed(0)+' cm').join(', '));
    ok(R.every(q=>q.dist<2),'and it is a close-up: '+Math.min(...R.map(q=>q.dist))+' to '+Math.max(...R.map(q=>q.dist))+' m');
    /* the same failure eight times: never the same twice running, and more than half of them different */
    for(const k of ['spotted','caught','struck','late']){const L=[];for(let i=0;i<8;i++){await ev(`__stage16({pose:'watch',tod:.93});__fail16('${k}');1`);await until('MOMENT16.played>'+mark,5000);mark=await J('MOMENT16.played');L.push(await J('MOMENT16.live.take'))}
      const same=L.filter((q,i)=>i&&q===L[i-1]).length,kinds=new Set(L).size;ok(!same&&kinds>=5,k+' eight times over: '+kinds+' different takes, none twice running ('+L.join(' ')+')')}

    /* ---------- 4. reduce motion ---------- */
    await ev(`S.reduce=true;__stage16({pose:'kneel',tod:.93});__fail16('caught');1`);await until('MOMENT16.played>'+mark,5000);mark=await J('MOMENT16.played');await paint(6);const c0=await J('[HH.moment16.CAM.x,HH.moment16.CAM.y,HH.moment16.CAM.z]'),r0=await look();await page.waitForTimeout(700);await paint(3);const c1=await J('[HH.moment16.CAM.x,HH.moment16.CAM.y,HH.moment16.CAM.z]');
    ok(r0.card&&r0.rate===1,'reduce motion: the words are there at once, and nothing is slowed');ok(Math.hypot(c0[0]-c1[0],c0[1]-c1[1],c0[2]-c1[2])<.02,'and the lens keeps still: '+Math.hypot(c0[0]-c1[0],c0[1]-c1[1],c0[2]-c1[2]).toFixed(3)+' m');await shot('12-reduce-motion');
    /* ---------- 5. any other page ---------- */
    await ev(`S.reduce=false;MOMENT16.force=null;{const W=HH.moment16.wrap;W.querySelector('h2').textContent='The tide line';HH.moment16.island.scene('The tide line','Lisuna',0,'fear')};1`);await page.waitForTimeout(300);await paint(1);
    ok(await J('!MOMENT16.live&&!document.body.classList.contains("moment16")'),'a page that is not a failure has none of it');
    const log=await J("typeof ERRLOG==='undefined'?[]:ERRLOG.map(e=>e.m+' @ '+e.w)");for(const e of log)console.log('    problem log: '+e);ok(!log.length&&!await J('MOMENT16.err'),'nothing in the problem log '+JSON.stringify(await J('MOMENT16.err')));
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
    /* one sheet of them all */
    try{require('node:child_process').execFileSync('python3',['-c',`
import sys
from PIL import Image
d,n=sys.argv[1],sys.argv[2:]
w,h=520,310;c=4;s=Image.new('RGB',(w*c,h*((len(n)+c-1)//c)))
for i,k in enumerate(n): s.paste(Image.open(d+'/'+k+'.jpg').convert('RGB').resize((w,h)),(w*(i%c),h*(i//c)))
s.save(d+'/sheet.jpg',quality=82)`,OUT,...shots])}catch(e){console.log('    no sheet: '+String(e.message).split('\n')[0])}
    clearTimeout(T);console.log(fails?fails+' FAILED':'ALL PASS',Math.round((Date.now()-T0)/1000)+' s')
  }finally{await browser.close().catch(()=>{});server.close()}
  process.exit(fails?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
