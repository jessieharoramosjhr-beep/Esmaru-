// node tests/crew-look.cjs [slug ...]: the ship's company with a model of their own (055zzz7b, hair 055zzz6zb, clothes 055zzz7k), each of them in the character room.
// Jessie, 25 Dec 2026: "Start making models for the Castilian crew"; 28 Dec 2026: "Yes do the crew as you work on the eagle eye".
//   - Their own face, hair, body, hands and the clothes sewn for them are what is drawn; their own height, not everybody's.
//   - New body and new clothes come together or not at all: with new clothes switched off, or past the range, the old person whole.
//   - Pictures standing from every side, near, walking, seated and kneeling, for the eye to judge: skin coming out through the cloth is not measured here.
//   - What they cost to draw, no page errors. One sheet of pictures each in qa/crew-look/<slug>.jpg
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/crew-look');fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const CAST=JSON.parse(fs.readFileSync(path.join(ROOT,'story/cast.json'))),all=[];(function walk(o){if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object'){if(typeof o.id==='string'&&o.id.startsWith('crew.')&&o.dna)all.push(o);Object.values(o).forEach(walk)}})(CAST);
const HEIGHT={'arkaitz':1.80,'samuel':1.69,'battista':1.70,'ines':1.63,'diego':1.66,'fray-tomas':1.64};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c},kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},600000);
(async()=>{
  await new Promise(d=>server.listen(0,'127.0.0.1',d));const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const W=480,H=640,ctx=await browser.newContext({viewport:{width:W,height:H},serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna',{timeout:120000});
    await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
    const shoot=(state,view,yaw,n=2)=>page.evaluate(([state,view,yaw,n])=>{CHARLAB.set({state,view,subject:0,hud:false});CHARLAB.people[0].yaw=yaw;let u;for(let i=0;i<n;i++){const a=window.__fix111.ev('[WEAR16.tris|0,WEAR16.ms||0]');u=CHARLAB.capture();const w=window.__fix111.ev('[WEAR16.tris|0,WEAR16.ms||0]');window.__tris=w[0]-a[0];window.__ms=w[1]-a[1]}return u},[state,view,yaw,n]);
    const WHO=process.argv.slice(2).length?process.argv.slice(2):(await ev('[...PEOPLE16.broad]'));
    for(const slug of WHO){
      const p=all.find(p=>p.id==='crew.'+slug);if(!ok(!!p,slug+' is in the story\'s own list'))continue;
      await page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[p.id,p.dna,p.age||32,p.name],`(()=>{const [id,dna,age,name]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,dna.sex);Object.assign(d,dna);d.castId=id;d._v=(d._v||1)+1;let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%9000;d.uid=91000+h;p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=name;p.e.v.age=age;p.e.v.native63=false;return id})()`]);
      {const d=ROOT+'/characters/people/'+slug,J=JSON.parse(fs.readFileSync(d+'.json','utf8')),b=fs.readFileSync(d+'.bin'),[at,len]=J.blocks.skin;let top=-9,low=9;for(let i=at;i<at+len;i+=48){const y=b.readFloatLE(i+4);if(y>top)top=y;if(y<low)low=y}const tall=top-low;console.log('    '+slug+' '+tall.toFixed(3)+' m from sole to crown');if(HEIGHT[slug])ok(Math.abs(tall-HEIGHT[slug])<.02,slug+' is '+HEIGHT[slug]+' m tall')}
      const dress=()=>ev(`JSON.stringify([...WEAR16.sets].filter(e=>e[0].endsWith('@${slug}')).map(e=>[e[0],e[1].state]))`).then(JSON.parse);let bare=0,here=false;
      await ev(`Promise.all([PEOPLE16.get('${slug}').wait,STRAND16.set('${slug}').wait])`);
      for(let i=0;i<80&&!here;i++){const n0=await ev('PEOPLE16.draws');await shoot('idle-neutral','full',.3,1);const q=await dress();here=q.some(e=>e[1]===1);if(!here&&await ev('PEOPLE16.draws')>n0)bare++;if(!here)await page.waitForTimeout(150)}
      ok(here,slug+': the clothes sewn for them are here '+JSON.stringify(await dress()));ok(!bare,slug+': never in the new body without them while the files came');
      const n0=await ev('PEOPLE16.draws'),pics=[];for(const [s,v,y] of [['idle-neutral','head',0],['idle-neutral','head',.7],['idle-neutral','upper',.35],['idle-neutral','full',.3],['idle-neutral','full',1.57],['idle-neutral','full',3.14],['walk','full',.6],['idle-neutral','hands',.2],['idle-neutral','feet',.4],['sit','full',.5],['kneel','full',.6],['kneel','full',2.6],['run','full',.9],['run','full',2.2]])pics.push(await shoot(s,v,y,6));
      const q=JSON.parse(await ev(`JSON.stringify({n:PEOPLE16.draws,last:PEOPLE16.last,hair:PEOPLEHAIR16.last,hands:!!PEOPLE16.get('${slug}').hands,tris:window.__tris|0,ms:+(window.__ms||0).toFixed(2),err:[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,HANDSKIN.err,WEAR16.err].filter(Boolean)})`));
      ok(q.n>n0&&q.last===slug&&q.hair===slug&&q.hands&&!q.err.length,slug+': their own face, hair, body and hands '+(q.err.join(' ')||''));ok(q.tris>0&&q.tris<70000,slug+': the clothes cost '+q.tris+' triangles, '+q.ms+' ms to hand over');
      await ev('S.wear16=false;0');const n1=await ev('PEOPLE16.draws');pics.push(await shoot('idle-neutral','full',.3,2));ok(await ev('PEOPLE16.draws')===n1,slug+': new clothes switched off, the old person whole');await ev('delete S.wear16;0');
      const sheet=await page.evaluate(async([f,cols])=>{const im=[];for(const u of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');im.forEach((i,k)=>g.drawImage(i,k%cols*w,Math.floor(k/cols)*h));return c.toDataURL('image/jpeg',.88).split(',')[1]},[pics,5]);
      fs.writeFileSync(path.join(OUT,slug+'.jpg'),Buffer.from(sheet,'base64'));
    }
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }finally{await browser.close().catch(()=>{});server.close()}
  clearTimeout(kill);console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
