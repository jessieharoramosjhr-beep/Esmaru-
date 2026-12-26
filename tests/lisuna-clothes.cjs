/* Lisuna's body and clothes, in the character lab (CLOTHES16, 055zzzzzzf; docs/LISUNA-BODY.md, docs/CLOTHING.md). Jessie, 25 Dec 2026: "Lisuna should have a triangle body shape,
   wider hips than her shoulders", "Make sure she still looks her age tho", "Thinner waist, a little bit more belly fat and breast", "find ways to cover up in certain positions tho".
   Checks: the shape, measured on the file the game loads; every top with every skirt; the skirt lying over her lap when she sits and kneels; nobody under eighteen in the new clothes;
   and if a file never arrives she wears the outfit she has always had. Pictures: qa/lisuna-clothes. Run from the repository root: node tests/lisuna-clothes.cjs  (two to three minutes) */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'../game'),OUT=path.join(__dirname,'../qa/lisuna-clothes');fs.mkdirSync(OUT,{recursive:true});let fails=0,block=null;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.resolve(ROOT,'.'+p);if(!f.startsWith(ROOT+path.sep)||block&&block.test(p)){r.writeHead(404);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},+(process.env.LIMIT||400)*1000);

/* ---- the shape, from lead.bin: how wide she is at each height, arms and trunk apart ---- */
{const L=JSON.parse(fs.readFileSync(path.join(ROOT,'characters/lisuna/lead.json'))),b=fs.readFileSync(path.join(ROOT,'characters/lisuna/lead.bin')),[at,len]=L.blocks.skin,n=len/48,ARM=new Set([3,4,5,6,18,19,20,21]);
 const wide=(y0,y1,arms)=>{let a=9,z=-9;for(let i=0;i<n;i++){const o=at+i*48,x=b.readFloatLE(o),y=b.readFloatLE(o+4);if(b[o+43]!==20||y<y0||y>y1)continue;let w=0;for(let k=0;k<4;k++)if(ARM.has(b[o+20+k]))w+=b[o+24+k];if(!arms&&w>90)continue;a=Math.min(a,x);z=Math.max(z,x)}return (z-a)*100};
 const sh=wide(1.15,1.34,true);let hip=0,waist=99;for(let y=.72;y<.95;y+=.005)hip=Math.max(hip,wide(y,y+.008,false));for(let y=1;y<1.08;y+=.005)waist=Math.min(waist,wide(y,y+.008,false));
 console.log('  shoulders',sh.toFixed(1),'hips',hip.toFixed(1),'waist',waist.toFixed(1),'cm across');ok(hip>sh+.8,'her hips are wider than her shoulders');ok(waist<22&&waist>19,'a thin waist, on somebody who eats');ok(hip<42,'and hips a real woman has');ok(n<65536,'every point can be counted in sixteen bits: '+n)}

(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[];
 const open=async()=>{const ctx=await browser.newContext({viewport:{width:600,height:800},serviceWorkers:'block'});await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});const page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna');await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)&&window.CLOTHES16&&(CLOTHES16.ready||CLOTHES16.err),null,{timeout:90000});
  await page.evaluate(()=>__fix111.ev(`(()=>{window.__opt=null;const od=drawHumanMesh;drawHumanMesh=function(...q){if(window.__opt)q[11]=Object.assign({},q[11]||{},window.__opt);return od.apply(this,q)};document.getElementById('hairset16')?.remove();CHARLAB.set({subject:0,hud:false,state:'idle-neutral',view:'full'});return 0})()`));return {ctx,page}};
 const look=async(page,yaw,pose,view='full')=>{await page.evaluate(([y,p,v])=>{CHARLAB.set({view:v});CHARLAB.people[0].yaw=y;window.__opt=p?{pose117:p,k117:3}:null},[yaw,pose,view]);return page.evaluate(()=>{let u;for(let i=0;i<5;i++)u=CHARLAB.capture();return u})};
 const sheet=async(page,urls,cols,name)=>{const d=await page.evaluate(async([U,c])=>{const im=[];for(const u of U){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,k=document.createElement('canvas');k.width=w*c;k.height=h*Math.ceil(im.length/c);const g=k.getContext('2d');im.forEach((i,n)=>g.drawImage(i,n%c*w,Math.floor(n/c)*h));return k.toDataURL('image/jpeg',.88)},[urls,cols]);fs.writeFileSync(path.join(OUT,name),Buffer.from(d.split(',')[1],'base64'))};
 try{
  let {ctx,page}=await open();const st=()=>page.evaluate(()=>({draws:CLOTHES16.draws,give:CLOTHES16.give,err:CLOTHES16.err||LISUNA_BODY.lastErr||null,st:{...CLOTHES16.st}}));
  let s=await st();ok(s.st.top==='palm'&&s.st.skirt==='short','she starts in the palm leaves');
  const six=[];for(const [t,k] of [['palm','short'],['hide','short'],['old','short'],['palm','old'],['hide','old'],['old','old']]){await page.evaluate(([t,k])=>CLOTHES16.wear(t,k),[t,k]);const a=(await st()).draws;six.push(await look(page,.35));const b=(await st()).draws;ok(t+k==='oldold'?b===a:b>a,t+' with '+k+(t+k==='oldold'?': her old outfit whole, drawn as it always was':''))}
  await sheet(page,six,3,'six-ways.jpg');
  await page.evaluate(()=>CLOTHES16.wear('palm','short'));const up=[await look(page,0)];s=await st();ok(s.give<.1,'standing, the skirt hangs as it was cut: '+s.give.toFixed(2));
  for(const [p,y] of [['talkSit',0],['kneel',0],['talkSit',-.9],['kneel',1.3],['grieve',0]]){up.push(await look(page,y,p));s=await st();ok(s.give>(p==='talkSit'?.9:.4),p+': the cloth slides out along her thighs ('+s.give.toFixed(2)+')')}
  await sheet(page,up,3,'sitting-and-kneeling.jpg');
  /* the lap itself, below the sash and above the hem, between her thighs: plaited palm there, never the dark of the wrap or her skin. And the same without the sliding, so this check is known to notice */
  const share=u=>page.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);const x0=Math.round(i.width*.40),x1=Math.round(i.width*.60),y0=Math.round(i.height*.70),y1=Math.round(i.height*.79),d=g.getImageData(x0,y0,x1-x0,y1-y0).data;let gold=0;for(let q=0;q<d.length;q+=4){const r=d[q],G=d[q+1],b=d[q+2];if(r>95&&G/r>.66&&b/r<.60)gold++}return gold/(d.length/4)},u);
  await page.evaluate(()=>{CLOTHES16.flat=true});const rode=await look(page,0,'talkSit');await page.evaluate(()=>{CLOTHES16.flat=false});const lies=await look(page,0,'talkSit');const A=await share(lies),B=await share(rode);
  ok(A>.45&&A>B*1.3,'sitting, the skirt lies over her lap: '+(A*100).toFixed(0)+'% of it, and '+(B*100).toFixed(0)+'% if the cloth could not slide');await sheet(page,[lies,rode],2,'with-and-without-the-slide.jpg');
  ok(await page.evaluate(()=>LISUNA_BODY.dress(null,null,null,null,17)===false&&LISUNA_BODY.dress(null,null,null,null,undefined)===false),'nobody under eighteen, or of no known age, is ever drawn in them');
  s=await st();ok(!s.err,'no errors '+(s.err||''));await ctx.close();
  block=/wear\.bin/;({ctx,page}=await open());const bare=await look(page,.35);fs.writeFileSync(path.join(OUT,'file-missing.jpg'),Buffer.from(bare.split(',')[1],'base64'));
  ok(await page.evaluate(()=>!CLOTHES16.ready&&CLOTHES16.draws===0&&!LISUNA_BODY.lastErr),'if the new clothes never arrive she wears the outfit she always had');await ctx.close();
  ok(!errors.length,'no page errors');
 }catch(e){fails++;console.log('FAIL',String(e.stack||e).slice(0,600))}
 await browser.close();server.close();clearTimeout(T);console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
