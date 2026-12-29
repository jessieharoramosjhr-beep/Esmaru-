// node tests/raid-look.cjs [slug ...]: the four beside Ralena in her memory of the raid (055zzzl), each of them in the character room.
// Jessie, 28 Dec 2026: "make a model using the tools from character customization for Avela, and ralenas sister and husband [...] using default clothing (keilan)", "Also make the raider using the same tools",
// "Just use the hair that's in the character creation", "Her sister should have the hairstyle that [Ralena] has now as an elder".
//   - Their own face, hair, body and hands are what is drawn, by the ids the scene makes them from; the three Keilan in the clothes every Keilan wears, the raider in Arkaitz's set in colours of his own.
//   - The raider's new body and his clothes come together or not at all. The people of the scene who are not among the four stay who they were.
//   - Pictures from every side for the eye to judge, no page errors. One sheet each in qa/raid-look/<slug>.jpg
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/raid-look');fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const FOUR={avela:['memory.father','m',27],'ralena-sister':['memory.sister','f',25],'sisters-husband':['memory.brother','m',28],raider:['memory.raider','m',34]};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c},kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},600000);
(async()=>{
  await new Promise(d=>server.listen(0,'127.0.0.1',d));const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const W=480,H=640,ctx=await browser.newContext({viewport:{width:W,height:H},serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna',{timeout:120000});
    await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
    const shoot=(state,view,yaw,n=2)=>page.evaluate(([state,view,yaw,n])=>{CHARLAB.set({state,view,subject:0,hud:false});CHARLAB.people[0].yaw=yaw;let u;for(let i=0;i<n;i++){const a=window.__fix111.ev('[WEAR16.tris|0,WEAR16.ms||0]');u=CHARLAB.capture();const w=window.__fix111.ev('[WEAR16.tris|0,WEAR16.ms||0]');window.__tris=w[0]-a[0];window.__ms=w[1]-a[1]}return u},[state,view,yaw,n]);
    const WHO=process.argv.slice(2).length?process.argv.slice(2):Object.keys(FOUR);
    for(const slug of WHO){
      const [id,sex,age]=FOUR[slug];
      ok(await page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[id,sex,age,slug],`(()=>{const [id,sex,age,slug]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,sex);if(slug==='raider'){const q=Math.random;try{Math.random=seeded112('memory.raider.dress');d.out=culEuroOut(d,['castilian'],false,id)}finally{Math.random=q}}else Object.assign(d,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:true,hhOriginalRole:'walker',hhOriginalAge:age,mix118:0,out:originalWearPlainOutfits()});d._v=(d._v||1)+1;d.uid=92000+age;p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=slug;p.e.v.age=age;p.e.v.native63=false;return PEOPLEHAIR16.fileOf(d,age)===slug&&PEOPLE16.own.has(slug)&&!PEOPLEHAIR16.fileOf(castDNA112('memory.pale0','f'),23)})()`]),slug+': known by the id the scene makes them from');
      const dress=()=>ev(`JSON.stringify([...WEAR16.sets].filter(e=>e[0].endsWith('@${slug}')).map(e=>[e[0],e[1].state]))`).then(JSON.parse);let bare=0,here=false;
      await ev(`Promise.all([PEOPLE16.get('${slug}').wait,STRAND16.set('${slug}').wait])`);
      for(let i=0;i<(slug==='raider'?80:0)&&!here;i++){const n0=await ev('PEOPLE16.draws');await shoot('idle-neutral','full',.3,1);const q=await dress();here=q.some(e=>e[1]===1);if(!here&&await ev('PEOPLE16.draws')>n0)bare++;if(!here)await page.waitForTimeout(150)}
      if(slug==='raider'){ok(here,slug+': the clothes fitted to him are here '+JSON.stringify(await dress()));ok(!bare,slug+': never in the new body without them while the files came')}else{/* the Keilan clothes are cut to the body in small steps: photographed before they were done, these three stood in the old ones, which cross the new skin (28 Dec 2026) */let done=false;for(let i=0;i<100&&!done;i++){await shoot('idle-neutral','full',.3,1);await ev('GARB16.finish();0');await page.waitForTimeout(40);done=await ev(`GARB16.made>0&&![...GARB16.sets.values()].some(e=>e.state===0||e.state>1)`)}ok(done&&!await ev('GARB16.err'),slug+': the Keilan clothes are cut to this body before the pictures are taken '+await ev('GARB16.err||""'));ok(await ev(`(()=>{const p=CHARLAB.people[0],L=isw117LookOf(p.dn,p.age);return !!L&&('${sex}'==='m'||L.L.light16==='shawl')})()`),slug+': '+(sex==='f'?'her shawl alone, no undershirt':'dressed as a Keilan'))}
      const n0=await ev('PEOPLE16.draws'),pics=[];for(const [s,v,y] of [['idle-neutral','head',0],['idle-neutral','head',.7],['idle-neutral','upper',.35],['idle-neutral','full',.3],['idle-neutral','full',1.57],['idle-neutral','full',3.14],['walk','full',.6],['idle-neutral','hands',.2],['idle-neutral','feet',.4],['sit','full',.5],['kneel','full',.6],['kneel','full',2.6],['run','full',.9],['run','full',2.2]])pics.push(await shoot(s,v,y,6));
      const q=JSON.parse(await ev(`JSON.stringify({n:PEOPLE16.draws,last:PEOPLE16.last,hair:PEOPLEHAIR16.last,hands:!!PEOPLE16.get('${slug}').hands,tris:window.__tris|0,ms:+(window.__ms||0).toFixed(2),err:[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,HANDSKIN.err,WEAR16.err].filter(Boolean)})`));
      ok(q.n>n0&&q.last===slug&&q.hair===slug&&q.hands&&!q.err.length,slug+': their own face, hair, body and hands '+(q.err.join(' ')||''));if(slug==='raider')ok(q.tris>0&&q.tris<70000,slug+': the clothes cost '+q.tris+' triangles, '+q.ms+' ms to hand over');
      const sheet=await page.evaluate(async([f,cols])=>{const im=[];for(const u of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');im.forEach((i,k)=>g.drawImage(i,k%cols*w,Math.floor(k/cols)*h));return c.toDataURL('image/jpeg',.88).split(',')[1]},[pics,5]);
      fs.writeFileSync(path.join(OUT,slug+'.jpg'),Buffer.from(sheet,'base64'));
    }
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }finally{await browser.close().catch(()=>{});server.close()}
  clearTimeout(kill);console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
