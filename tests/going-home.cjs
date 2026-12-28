/* Bringing Aulinai home (055zzzzzzz3, 055zzzzzzz4 GOING HOME 16), played on the virtual Xbox pad in Lisuna's own free day: the second half of The Last Line, F08 to F10.
     PART=home   her mother came to the beach: the lift, the carry on the stick, her weight sinking and held up again, the wall, somebody speaks, the stones set by hand, the song
     PART=alone  nobody came: "You don't weigh anything.", the way home to the quern, "Mom.", then both of them to Himal; nobody has a reason, and her mother kneels outside the wall
     PART=shore  buried on the black beach: a place above the tide line, dug by hand, "Here. Hold on.", her stones; too low, the sea takes the top ones and they can be put back
     PART=asha   Asha had her promise: she comes with the jar, and lets it go
     PART=sleeve the morning after: Gil's red sleeve sewn up with the wrong thread (055zzzzzzz5), and her hand to the strip in her belt
     PART=voice  that evening: her voice is gone, her hand at her throat, her mother up with a bowl of milk, and by morning it is back (055zzzzzzzg)
     PART=save   the game closed on the way, at the wall and at the stones, and opened again
   node tests/going-home.cjs   Pictures: qa/going-home. Look at them. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT=path.resolve(process.env.OUT||'qa/going-home'),PART=process.env.PART||'home';fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',TYPE[path.extname(f)]||(/m4a$/.test(f)?'audio/mp4':/mp3$/.test(f)?'audio/mpeg':'application/octet-stream'));r.setHeader('Accept-Ranges','bytes');const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(m){const a=+m[1],z=m[2]?Math.min(+m[2],b.length-1):b.length-1;r.writeHead(206,{'Content-Range':`bytes ${a}-${z}/${b.length}`,'Content-Length':z-a+1});return r.end(b.subarray(a,z+1))}r.end(b)})});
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
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:+(process.env.TOD||.12)},...JSON.parse(process.env.STORY||'{}'),...(require('./going-home-parts.cjs').STORY[PART]||{})};
    await G(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);await pad.choose(page,'^No','#screen');
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:200000});await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.stop==='spring'"),null,{timeout:200000});
    const free=async()=>{for(let i=0;i<90;i++){if(await page.isHidden('#lisunaNight')&&await G('!!HH.lisunaDays.live()'))return true;if(await page.isVisible('#lisunaNight'))await press(pad.A);await wait(500)}return false};
    ok(await free(),'a free day of hers, on her own feet');
    /* the scene opens behind the dark while everything round her is built (055zzzzzzz): no picture before it lifts */ for(let i=0;i<120&&await J("!!document.getElementById('arriving16')");i++)await wait(250);console.log('     island '+await G('SEED'));   /* every game has its own island: ISLAND_SEED=that number plays the same one again */
    const st=()=>J("(()=>{const G=HH.goingHome16,K=G.K,p=HH.islandNight.trace?.()?.story||{};return{live:G.live,beat:G.beat,page:G.page,key:G.key||'',said:G.said||'',cam:G.lens,ph:K.ph,left:K.left&&+K.left.toFixed(1),grip:+G.grip.toFixed(2),sag:+G.sag.toFixed(2),hoists:K.heavy,set:G.set16.length,arms:G.arms.length,song:G.M.name,songAt:G.M.p?+G.M.p.a.currentTime.toFixed(1):-1,songV:+G.M.v.toFixed(2),vo:HH.lastVoice16.cur,log:HH.lastVoice16.log.slice(-8),verr:HH.lastVoice16.err,err:G.err,p:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2),+P.yaw.toFixed(2)],v:+Math.hypot(P.vx,P.vz).toFixed(2),home:p.home16,grave:p.grave16}})()");
    /* a place on the sand with a clear line to her, that far off, and facing her */
    const put=d=>J(`(()=>{const L=HH.lastLine16,b=L.spot;if(!b)return null;let best=null,c0=1e9;for(let k=0;k<48;k++){const a=k/48*Math.PI*2,x=b.x+Math.sin(a)*${d},z=b.z+Math.cos(a)*${d},y=c117Gy(x,z);if(y<SEA+.5||Math.abs(y-b.y)>3.5||!HH.lastLine16.sees(x,y+1.5,z,b))continue;let c=0,p=b.y,ok=1;for(let r=1;r<=${d};r+=.5){const h=c117Gy(b.x+Math.sin(a)*r,b.z+Math.cos(a)*r);if(h<SEA+.45||Math.abs(h-p)>.8){ok=0;break}c+=Math.abs(h-p);p=h}if(!ok)continue;if(c<c0){c0=c;best=[x,z,y]}}if(!best)return null;P.x=best[0];P.z=best[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(b.x-P.x),-(b.z-P.z));P.pitch=-.08;return best})()`);
    const stick=v=>page.evaluate(v=>__padAxis(1,v),v),until=async(f,what,ms=60000)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await st();if(f(q))return q;await wait(120)}console.log('waited for '+what,JSON.stringify(q));return q};
    const said=()=>page.evaluate(()=>[document.querySelector('#lisunaNight small')?.textContent,document.querySelector('#lisunaNight p')?.textContent,[...document.querySelectorAll('#lisunaNight nav button')].map(b=>b.textContent)]);
    const X={G,J,press,wait,paint,shot,page,pad,st,put,stick,until,said,ok,errors,free};
    if(process.env.LIVE){X.kit=require('./going-home-parts.cjs').KIT(X);const D=process.env.LIVE;let n=0;console.log('LIVE');const AF=Object.getPrototypeOf(async function(){}).constructor;while(!fs.existsSync(D+'/stop')){const f=D+'/cmd-'+n+'.js';if(fs.existsSync(f)){let r;try{r=await new AF('X','with(X){'+'return await (async()=>{'+fs.readFileSync(f,'utf8')+'})()}')(X)}catch(e){r='ERR '+(e.stack||e)}fs.writeFileSync(D+'/out-'+n+'.txt',typeof r==='string'?r:JSON.stringify(r)??'');n++}else await wait(120)}}
    else await require('./going-home-parts.cjs')[PART](X);
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }catch(e){bad++;console.log('FAIL',e.stack)}
  finally{clearTimeout(kill);await browser.close();server.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)}
})();
