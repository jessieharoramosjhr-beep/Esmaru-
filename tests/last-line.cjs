/* Finding Aulinai dead on the black beach (055zzzzzze LAST16), played on the virtual Xbox pad in Lisuna's own free day.
   Jessie, 25 Dec 2026: "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down"; "I want the gameplay to have you tap, depending on how
   much you tap the bigger the reaction, if you're not loud enough ralena will not come, the crew will hear but they will already be far away".
     PART=loud  she walks down, sees her, runs on a light push, falls, kneels; A tapped fast: every cry to the last; her mother comes; the pages to the end; what the days keep
     PART=mid   tapped at an even pace: the crew hear it, their oars stop; nobody comes
     PART=speeds barely, steadily, flat out: the words come in order, and how fast you tap is how loud she says them
     PART=music the beach, the song, getting up, the first steps inland and the music switch
     PART=low   two or three taps: nobody hears; she is alone; the song still gets its last line
     PART=knot  on the way down: her own knot on a rock; running past it, and stopping
     PART=signs in her ordinary free time: the birds, her bare feet, the Eagle Eye; the scene begins only when she sees her
   node tests/last-line.cjs   Pictures: qa/last-line. Look at them. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT=path.resolve(process.env.OUT||'qa/last-line'),PART=process.env.PART||'loud';fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.m4a':'audio/mp4','.mp3':'audio/mpeg','.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',TYPE[path.extname(f)]||'application/octet-stream');r.end(b)})});
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const kill=setTimeout(()=>{console.log('FAIL out of time');process.exit(2)},(+process.env.LIMIT||900)*1000);
(async()=>{
  await new Promise(k=>server.listen(0,'127.0.0.1',k));
  const browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',...(process.env.CHROME_ARGS||'').split(' ').filter(Boolean)]});
  try{
    const ctx=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});await pad.install(ctx);
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10)});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('page error',e.message);errors.push(e.message)});
    const G=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await G('JSON.stringify('+s+')')??'null'),press=b=>pad.press(page,b,110),wait=ms=>page.waitForTimeout(ms);
    const paint=async()=>{await page.evaluate(()=>{window.__paint=true});await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})};
    const shot=async(n,k=2)=>{/* cloth and hair move once a drawn frame: k frames before the picture */for(let i=0;i<k;i++)await paint();await page.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:86,timeout:120000});console.log('     picture',n)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:200000});
    if(!await pad.choose(page,'The Story','#screen'))throw Error('no story button');await page.waitForSelector('#secondKnock');await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:+(process.env.TOD||.12)}};
    await G(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);await pad.choose(page,'^No','#screen');
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:200000});await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.stop==='spring'"),null,{timeout:200000});
    const free=async()=>{for(let i=0;i<90;i++){if(await page.isHidden('#lisunaNight')&&await G('!!HH.lisunaDays.live()'))return true;if(await page.isVisible('#lisunaNight'))await press(pad.A);await wait(500)}return false};
    ok(await free(),'a free day of hers, on her own feet');console.log('     island '+await G('SEED'));   /* every game has its own island: ISLAND_SEED=that number plays the same one again */
    const st=()=>J("(()=>{const L=HH.lastLine16,p=HH.islandNight.trace?.()?.story||{};return{ph:L.ph,t:+L.t.toFixed(2),d:+L.d.toFixed(2),live:L.live,hold:L.hold,force:+L.force.toFixed(3),peak:+L.peak.toFixed(3),taps:L.taps,cried:L.cried,take:L.take,lv:L.lv,cries:L.cries,heard:L.heard,vo:HH.lastVoice16.cur,left:+HH.lastVoice16.left().toFixed(2),log:HH.lastVoice16.log,verr:HH.lastVoice16.err,said:L.said,page:L.page,err:L.err,on:L.on,spot:L.spot&&[L.spot.x,L.spot.y,L.spot.z,L.spot.yaw],p:[P.x,P.y,P.z,P.yaw,P.pitch],v:Math.hypot(P.vx,P.vz)}})()");
    /* a place on the sand with a clear line to her, that far off, and facing her */
    const put=(d,near)=>J(`(()=>{const L=HH.lastLine16,b=L.spot;if(!b)return null;let best=null,c0=1e9;for(let k=0;k<48;k++){const a=k/48*Math.PI*2,x=b.x+Math.sin(a)*${d},z=b.z+Math.cos(a)*${d},y=c117Gy(x,z);if(y<SEA+.5||Math.abs(y-b.y)>3.5||!(${near?1:0}?${d}<4||standOK(Math.floor(x),Math.floor(y+.1),Math.floor(z)):HH.lastLine16.sees(x,y+1.5,z,b)))continue;let c=0,p=b.y,ok=1;for(let r=1;r<=${d};r+=.5){const h=c117Gy(b.x+Math.sin(a)*r,b.z+Math.cos(a)*r);if(h<SEA+.45||Math.abs(h-p)>${near?1.4:.8}){ok=0;break}c+=Math.abs(h-p);p=h}if(!ok)continue;if(c<c0){c0=c;best=[x,z,y]}}if(!best)return null;P.x=best[0];P.z=best[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(b.x-P.x),-(b.z-P.z));P.pitch=-.08;return best})()`);
    const stick=v=>page.evaluate(v=>__padAxis(1,v),v),until=async(f,what,ms=60000)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await st();if(f(q))return q;await wait(120)}console.log('waited for '+what,JSON.stringify(q));return q};
    const said=()=>page.evaluate(()=>[document.querySelector('#lisunaNight small')?.textContent,document.querySelector('#lisunaNight p')?.textContent,[...document.querySelectorAll('#lisunaNight nav button')].map(b=>b.textContent)]);
    const X={G,J,press,wait,paint,shot,page,pad,st,put,stick,until,said,ok,errors,free};
    if(process.env.LIVE){const D=process.env.LIVE;let n=0;console.log('LIVE');const AF=Object.getPrototypeOf(async function(){}).constructor;while(!fs.existsSync(D+'/stop')){const f=D+'/cmd-'+n+'.js';if(fs.existsSync(f)){let r;try{r=await new AF('X','with(X){'+'return await (async()=>{'+fs.readFileSync(f,'utf8')+'})()}')(X)}catch(e){r='ERR '+(e.stack||e)}fs.writeFileSync(D+'/out-'+n+'.txt',typeof r==='string'?r:JSON.stringify(r)??'');n++}else await wait(120)}}
    else await require('./last-line-parts.cjs')[PART](X);
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }catch(e){bad++;console.log('FAIL',e.stack)}
  finally{clearTimeout(kill);await browser.close();server.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)}
})();
