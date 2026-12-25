// Aulinai in her own scenes: node aulinai.cjs <game folder> <scene[,scene]> [name] [seed]   pictures: world/<name>-<scene>-<n>.png
//   reveal  the first sight of her among the trees, from the supper seat, then the close shot of her face (055zzzb reveal16)
//   ravine  the two of them in the ravine, bread and two knocks (055zzz6 friend): follows her there first, takes ~1 min
//   strand  she lies on the first strand in Lisuna's second day (055zzzc:783); on its own, not together with the others
// JS='<code>' is run in the game before the first picture. QUALITY=0|1|2 (default 2).
const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('playwright'),pad=require('/home/user/Esmaru-/tests/xbox-pad.cjs');
const [,,root,scenes='reveal',name='au',seed='905357006']=process.argv,ROOT=path.resolve(root),OUT='/tmp/claude-0/s/205418869059/scratchpad/world/',want=scenes.split(',');
const type={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':type[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const T0=Date.now(),say=(...a)=>console.log(Math.round((Date.now()-T0)/1000)+'s',...a);setTimeout(()=>{say('TIMEOUT');process.exit(2)},900000);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const br=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const ctx=await br.newContext({viewport:{width:1120,height:640},serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(v=>{window.__seed=v},+seed);
 await ctx.addInitScript(q=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:q,reduce:true}));const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint--;originalRender()}}')}},10)},+(process.env.QUALITY??2));
 const page=await ctx.newPage(),errs=global.ERRS=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push(m.text().slice(0,300))});
 const ev=s=>page.evaluate(s=>__fix111.ev(s),s),until=(s,t=120000)=>page.waitForFunction(q=>__fix111.ev(q),s,{timeout:t,polling:40});
 const shot=async n=>{await page.evaluate(()=>{window.__paint=4});await page.waitForFunction(()=>!window.__paint,null,{timeout:300000,polling:30});await page.screenshot({path:OUT+name+'-'+n+'.png',timeout:120000});say('picture',n)};
 const press=async words=>{await page.waitForFunction(w=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.textContent.includes(w)&&!b.closest('[hidden]')),words,{timeout:90000,polling:60});await page.evaluate(w=>[...document.querySelectorAll('#lisunaNight nav button')].find(b=>b.textContent.includes(w)).click(),words)};
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
 await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
 const tree=want.includes('treeline'),leg=tree?'treeline':'search',base={told:tree,bread:true,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard'};
 await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg,story:{...base,...(tree?{listen:'heard',sawCloth:true,foldKnock:true,fold:'told',knot16:true}:{}),prep16:{leg,tod:.45,focus:100}}})})`);
 await pad.choose(page,'^No','#screen');await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});say('in');
 await until(`!!HH.lisunaDays.live()?.L`);await page.waitForTimeout(1500);
 const said=()=>page.evaluate(()=>[document.querySelector('#lisunaNight')?.innerText.replace(/\s+/g,' ').slice(0,220),[...document.querySelectorAll('#lisunaNight nav button')].filter(b=>!b.closest('[hidden]')).map(b=>b.textContent.slice(0,40))]);
 const state=()=>ev('JSON.stringify({err:PEOPLE16.err,hair:PEOPLEHAIR16.err,last:PEOPLE16.last,own:PEOPLE16.sets.get("oswin-reed")?.state,strand:STRAND16.sets.get("oswin-reed")?.state})');
 if(tree){await page.waitForTimeout(4000);say(JSON.stringify(await said()));await ev('(()=>{const p=HH.lisunaDays.live().pal;P.yaw=Math.atan2(-(p.x-P.x),-(p.z-P.z))})()');say('wears',await ev('JSON.stringify({out:HH.lisunaDays.live().oswin.out,outfit:HH.lisunaDays.live().oswin.outfit,sex:HH.lisunaDays.live().oswin.sex})'));
 const back=(d,side)=>ev(`(()=>{const p=HH.lisunaDays.live().pal,a=p.yaw+${side};P.x=p.x-Math.sin(a)*${d};P.z=p.z-Math.cos(a)*${d};P.y=c117Gy(P.x,P.z)+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(p.x-P.x),-(p.z-P.z));P.pitch=-.12;return [p.x,p.z,P.x,P.z].map(v=>+v.toFixed(2)).join()})()`);
 
 say(await ev(`(()=>{window.__calls=[];window.__skip='';let on=0;const d0=drawHumanMesh;drawHumanMesh=function(dn){const mine=dn&&dn.castId==='pale.oswin-reed';if(mine){on++;}try{return d0.apply(this,arguments)}finally{if(mine)on--}};
  for(const f of ['drawElements','drawArrays']){const g0=gl[f].bind(gl);gl[f]=function(){if(on){const st=(new Error().stack||'').split('\\n').slice(2,5).map(l=>(l.match(/at ([^ ]+).*?:(\\d+):\\d+\\)?$/)||[]).slice(1,3).join('@')).join(' < ');const key=st+' #'+(f==='drawElements'?arguments[1]:arguments[2]);const r=window.__calls;let c=r.find(q=>q[0]===key);if(!c)r.push(c=[key,0]);c[1]++;if(window.__skip&&key===window.__skip)return}return g0.apply(null,arguments)}}
  return 1})()`));
 await shot('d0');const calls=JSON.parse(await ev('JSON.stringify(window.__calls)'));say(JSON.stringify(calls));
 for(let k=0;k<Math.min(14,calls.length);k++){await page.evaluate(q=>{window.__skip=q},calls[k][0]);await shot('d-'+k)}
 say('done');await br.close();server.close();process.exit(0);
 say(await ev(`(()=>{HH.on('drawHumanMesh:after',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf){if(dn&&dn.castId==='pale.oswin-reed'){const B=HU.bones;window.__hb=[0,13,14,2].map(j=>[4,5,6].map(i=>+B[j*16+i].toFixed(2)))}},{id:'claudeA/hb',owner:'claudeA',order:1});return 1})()`));
 await shot('tree-1');say(await page.evaluate(()=>JSON.stringify(window.__hb)));say(await back(2.6,.5));await page.waitForTimeout(1500);await shot('tree-2');say(await back(2.6,1.7));await page.waitForTimeout(1500);await shot('tree-3');say(await state())}
 else{for(let k=0;k<14;k++){const w=await said();if(w[1].some(b=>/Look over the wall/.test(b)))break;const b=w[1].find(b=>!/Study|call/i.test(b));say(JSON.stringify(w));if(b&&!/skip/i.test(b))await press(b.slice(0,14));else await ev('(()=>{const g=HH.lisunaDays.live().L.gate;P.x=g.x;P.z=g.z;P.y=c117Gy(g.x,g.z)+.05;P.vx=P.vy=P.vz=0})()');await page.waitForTimeout(1200)}
  await page.waitForTimeout(2500);await shot('fold-wall');say(await state());await press('Look over');const seen={};
  for(let k=0;k<60&&Object.keys(seen).length<5;k++){const w=(await said())[0]||'';const key=/shaking/.test(w)?'hands':/keep it dry/.test(w)?'oswin':/kept your place/.test(w)?'oren':/Easy/.test(w)?'easy':/bigger piece|wipes the rim/.test(w)?'last':'';if(key&&!seen[key]){seen[key]=1;await page.waitForTimeout(500);await shot('fold-'+key)}await page.waitForTimeout(350)}
  say(await state());await page.waitForTimeout(6000);await shot('fold-after');say(JSON.stringify(await said()))}
 say(errs.length?'ERRORS '+JSON.stringify([...new Set(errs)].slice(0,4)):'no errors');await br.close();server.close();process.exit(0)})().catch(e=>{say(String(e&&e.stack||e).slice(0,900));say("page",JSON.stringify([...new Set(global.ERRS||[])].slice(0,5)));process.exit(1)});
