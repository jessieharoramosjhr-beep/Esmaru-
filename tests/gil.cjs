// Gil, the ship's carpenter, as his own man (Jessie, 25 Dec 2026: "Can you finish just his model that way that part of the mission doesn't look weird?",
// "Make Gil skinny from not eating but still stocky with a beer belly from over drinking"), on the virtual Xbox pad.
//   - His files: the body is thin in arm and leg, wide in the shoulder, and the belly stands out past the chest.
//   - Lisuna crawls from the boat, is called, moves, and he has her: his own body, hair and fitted clothes are drawn, not the old ones.
//   - He is pictured by lantern, by day and at dusk, near and whole, and with his hand on her.
//   - What he costs to draw, no page errors, nothing in the game's own problem log. Pictures and a contact sheet in qa/gil.
// Run from the repository root: node tests/gil.cjs      (ISLAND_SEED replays an island; ONLY=files runs the first part alone; QUICK=1 leaves out half the pictures)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const OUT=process.env.OUT||'qa/gil';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c};

/* ---------- 1. the man himself, from his files ---------- */
{ const d='game/characters/people/',J=JSON.parse(fs.readFileSync(d+'gil.json','utf8')),b=fs.readFileSync(d+'gil.bin'),[at,len]=J.blocks.skin,O=J.origins,n=len/48;
  const slab=(y0,y1,f)=>{const L=[];for(let i=0;i<n;i++){const q=at+i*48,x=b.readFloatLE(q),y=b.readFloatLE(q+4),z=b.readFloatLE(q+8);if(y>y0&&y<y1&&f(x,y,z))L.push([x,y,z])}return L},span=(L,c)=>Math.max(...L.map(p=>p[c]))-Math.min(...L.map(p=>p[c]));
  const hip=O[7][1],sh=O[3][1],trunk=x=>Math.abs(x)<.11,front=(y0,y1)=>-Math.min(...slab(y0,y1,trunk).map(p=>p[2])),belly=front(hip+.10,hip+.24),chest=front(sh-.12,sh-.04),lap=front(hip-.02,hip+.03);
  const el=O[4],k=O[8],ring=(o,dy,r)=>slab(o[1]+dy-.012,o[1]+dy+.012,(x,y,z)=>Math.hypot(x-o[0],z-o[2])<r),arm=span(ring(el,.10,.12).filter(p=>Math.abs(p[0]-el[0])<.05),2),calf=span(ring(k,-.13,.12),2),wide=2*Math.max(...slab(sh-.02,sh+.03,()=>true).map(p=>Math.abs(p[0])));
  console.log('    belly',(belly*100).toFixed(1),'chest',(chest*100).toFixed(1),'lap',(lap*100).toFixed(1),'cm in front of the spine; upper arm',(arm*100).toFixed(1),'calf',(calf*100).toFixed(1),'cm deep; shoulders',(wide*100).toFixed(1));
  ok(belly>chest+.03&&belly>lap+.05,'the belly stands out past the chest and hangs over the lap');ok(arm<.10&&calf<.125,'the arms and legs under it are thin');ok(wide>.42,'and the frame is still wide');
  const S=JSON.parse(fs.readFileSync('game/characters/wear/sets.json','utf8'));ok(S['gil-day']&&S['gil-day'].on.includes('gil'),'clothes cut for him are there');
}
if(process.env.ONLY==='files')process.exit(fails?1:0);

const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs'),root=path.resolve('game');
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.setHeader('Accept-Ranges','bytes');const g=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
    if(g){let a=g[1]?+g[1]:b.length-(+g[2]),z=g[1]&&g[2]?Math.min(+g[2],b.length-1):b.length-1;if(a<0||a>=b.length){r.writeHead(416);return r.end()}r.writeHead(206,{'Content-Range':'bytes '+a+'-'+z+'/'+b.length,'Content-Length':z-a+1});return r.end(b.subarray(a,z+1))}r.end(b)})});
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),errors=[],T0=Date.now();
  const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},420000);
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
    ok(await J('MOMENT16.on&&!MOMENT16.err&&!MOMENT16.live'),'the island is up and nothing plays yet '+JSON.stringify(await J('MOMENT16.err')));
    await ev('S.autoPerf=false;perfApply&&perfApply();1');


    /* ---------- 2. she crawls, is called, moves, and he has her ---------- */
    await until('HH.landingCrawl16.trace().offered',45000);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',60000);await page.waitForTimeout(500);
    await ev('{const m=HH.islandNight.marker;if(m)P.yaw=c117Yaw(m.x-P.x,m.z-P.z)}HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');await until('HH.landingCrawl16.trace().phase==="held"',60000);
    await page.evaluate(()=>window.__padAxis(1,-1));await until('HH.landingCrawl16.trace().phase==="caught"',60000);await page.evaluate(()=>window.__padAxis(1,0));await page.waitForSelector('#lisunaNight nav button',{timeout:10000});
    ok(true,'called and moved on the stick: they have her');
    /* his clothes and body come from files: wait for them as the scene does */
    const him=()=>J(`({skin:PEOPLE16.sets.get('gil')?.state??null,hair:PEOPLEHAIR16.err??null,wear:[...WEAR16.sets].filter(e=>/gil/.test(e[0])).map(e=>[e[0],e[1].state])[0]??null,err:[PEOPLE16.err??null,WEAR16.err??null],tris:WEAR16.lastTris|0,ms:+(WEAR16.lastMs||0).toFixed(2)})`);

    /* ---------- 3. pictures: he alone, then with his hand on her ---------- */
    await ev(`(()=>{const H=HH.moment16,eye={x:0,y:0,z:0};
      window.__him16=o=>{MOMENT16.force=null;H.island.setStage(h=>{const y=c117Gy(P.x,P.z);c117Cast('Gil',P.x,y,P.z,P.yaw,o.pose||'watch',{hat:!!o.hat,look:o.look||0});if(o.lamp){const l=P.yaw+(o.lamp||0);c117Light(P.x-Math.sin(l)*.55,y+1.25,P.z-Math.cos(l)*.55,3.8,[1,.62,.30],1.1,true)}const a=P.yaw+(o.a||0),x=P.x-Math.sin(a)*o.d,z=P.z-Math.cos(a)*o.d;
        eye.x=P.x;eye.y=y+(o.at??1.5);eye.z=P.z;h.camera(x,Math.max(y+(o.up??1.55),c117Gy(x,z)+.3),z,eye,o.fov);return {tod:o.tod,grade:o.tod>.25&&o.tod<.75?'day':'night',amb:o.tod>.25&&o.tod<.75?undefined:.6}},o.tod,true);H.wrap.classList.remove('on')};
      window.__stage16=o=>{H.island.setStage(()=>{c117Cast('Lisuna',P.x,c117Gy(P.x,P.z),P.z,P.yaw,o.pose||'watch',{});const d=2.4,x=P.x-Math.sin(P.yaw)*d,z=P.z-Math.cos(P.yaw)*d;c117Cast('Gil',x,c117Gy(x,z),z,c117Yaw(P.x-x,P.z-z),'watch',{hat:true});return {tod:o.tod,grade:o.tod>.25&&o.tod<.75?'day':'night',amb:.6}},o.tod,true)};
      window.__fail16=k=>{const W=H.wrap;W.querySelector('h2').textContent='Mission failed';W.querySelector('p').textContent='test '+k;MOMENT16.force=k;H.island.scene('Mission failed','Lisuna',0,'fear')};return 1})()`);
    await ev(`(()=>{const m=HH.islandNight.marker;if(m){let b=null;for(let r=0;r<14&&!b;r++)for(let i=0;i<16;i++){const x=m.x+Math.cos(i*.393)*r,z=m.z+Math.sin(i*.393)*r;if(c117Gy(x,z)>SEA+1.2&&lisunaLensRoom(x,c117Gy(x,z)+1,z)>.6){b=[x,z];break}}if(b){P.x=b[0];P.z=b[1];P.y=c117Gy(P.x,P.z)}}return 1})()`);
    const css=await page.addStyleTag({content:'#lisunaNight,#lisunaNight *{visibility:hidden!important}'});
    const ONLYHAND=process.env.ONLY==='hand',HIM=ONLYHAND?[]:[['1-by-lantern',{d:.85,a:.45,at:1.56,pose:'lantern16',tod:.93,lamp:.35,hat:1}],['2-by-lantern-whole',{d:2.1,a:.6,at:1,up:1.2,pose:'lantern16',tod:.93,lamp:.35,hat:1}],['3-by-day',{d:.72,a:.45,at:1.6,up:1.62,tod:.42}],['4-by-day-whole',{d:2.1,a:.6,at:.95,up:1.3,tod:.38}],['5-from-the-side',{d:2.1,a:1.57,at:.95,up:1.2,tod:.38}],['6-from-behind',{d:2.1,a:3.6,at:.95,up:1.3,tod:.38}],['7-at-dusk',{d:1.15,a:-.5,at:1.42,tod:.765}],['8-the-belly-and-the-belt',{d:.85,a:.7,at:1.1,up:1.2,tod:.38}]].filter((q,i)=>!process.env.QUICK||[0,2,4,7].includes(i));
    let first=true,bare=0,waits=0;for(const [name,o] of HIM){await ev('__him16('+JSON.stringify(o)+');1');if(first){first=false;for(let i=0;i<60;i++){await paint(1);const h=await him();if(!(h.wear&&h.wear[1]===1)){waits++;if(await J('PEOPLE16.last')==='gil')bare++}if(h.skin===1&&h.wear&&h.wear[1]===1)break;await page.waitForTimeout(300)}}await shot(name,4)}
    if(ONLYHAND)await paint(20);const h1=await him(),cap=await J(`(()=>{const a=c117Cast('Gil',P.x,P.y,P.z,0,'watch',{hat:true});C117.cast.pop();return{old:!!a.hat,set:!!WEAR16.index['gil-day'].cap}})()`);ok(cap.set&&!cap.old,'his own cap is on, and the old hat is not drawn over it');console.log('    ',JSON.stringify(h1));ok(h1.skin===1&&!h1.err[0]&&!h1.hair,'his own body, face and hair are drawn');ok(h1.wear&&h1.wear[1]===1&&!h1.err[1],'and the clothes cut for him, not the old ones');ok(h1.tris<60000,'his clothes cost '+h1.tris+' triangles, '+h1.ms+' ms to hand over');
    if(!ONLYHAND){ok(!bare,'never in his new body without his clothes while the files came ('+waits+' pictures drawn before they were here)');
      /* a phone, near and past its range, and new clothes switched off: his new body only with his new clothes, else the old man whole */
      const seen=async()=>{const n=await J('PEOPLE16.draws');await paint(2);return await J('PEOPLE16.draws')>n},near={d:2.1,a:.6,at:.95,up:1.3,tod:.38};
      await ev('__him16('+JSON.stringify(near)+');S.quality=0;1');await paint(3);const a=await seen();await shot('12-on-a-phone');await ev('__him16('+JSON.stringify({...near,d:12})+');1');await paint(2);const b=await seen();
      await ev('S.quality=1;__him16('+JSON.stringify(near)+');S.wear16=false;1');await paint(2);const c=await seen();await ev('delete S.wear16;1');let d=false;for(let i=0;i<60&&!d;i++){d=await seen();if(!d)await page.waitForTimeout(250)}   /* switched off, his clothes are let go of after a few seconds: they come from their files again */
      
      ok(a&&!b&&!c&&d,'new body and new clothes come and go together: phone '+a+', phone 12 m off '+b+', clothes off '+c+', back on '+d)}
    await css.evaluate(e=>e.remove());
    const CAUGHT=[['9-hand-on-her-by-day',{pose:'watch',tod:.42},[.5,2],0],['10-hand-in-her-hair',{pose:'watch',tod:.42},[.5,2],1],['11-hand-on-her-at-night',{pose:'kneel',tod:.93},[.4,1.1,2.1],0]].slice(process.env.QUICK&&!ONLYHAND?2:0);let mark=await J('MOMENT16.played');const gaps=[];
    for(const [name,o,ts,hair] of CAUGHT){await ev(`MOMENT16.freeze=${ts[0]};__stage16(${JSON.stringify(o)});__fail16('caught');1`);await until('MOMENT16.played>'+mark,5000);mark=await J('MOMENT16.played');if(o.pose==='watch')await ev('MOMENT16.live.hair='+!!hair+';1');
      for(let i=0;i<ts.length;i++){await ev('MOMENT16.freeze='+ts[i]+';1');await paint(i?3:6);const g=await J('HH.moment16.MAN.gap');gaps.push(name+' '+(g*100).toFixed(0));await shot(name+'abc'[i])}}
    await ev('MOMENT16.freeze=null;1');console.log('     hand to her, cm: '+gaps.join(', '));ok(gaps.every(g=>+g.split(' ').pop()<16),'his hand is on her in every one');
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
