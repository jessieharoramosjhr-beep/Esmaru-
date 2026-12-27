/* Her things on pegs in the Reed House, and changing (055zzzzzzg CLOSET16), played on the virtual Xbox pad in her own free day.
   Jessie, 25 Dec 2026: "have her start out in the second one until she learns how to change in gameplay"; "Lisuna should be able to change in her
   house, too, she should be able to change her hairstyles, clothing, swap the tops and skirts"; "And then she could put the goatskin cape on top if she's cold".
     PART=lesson  the morning after the supper: she starts in the palm leaves; Ralena shows her the pegs; the D-pad changes top, skirt, hair and
                  shoulders one at a time; what she wears is gone from its peg; the save has it, and an old save keeps her old outfit
     PART=cold    the same cold rain with and without the hide and the cape: the body of FIRE16 loses less in them, more when they are wet
     PART=knows   a player who already knows opens the pegs with Y before anybody has shown them; the short cuts are not offered without a loss
     PART=marks   blood stays with each garment, on her and on its peg; washing takes out most of what is fresh
     PART=asked   whoever sees it asks; the truth, "It's goat" or nothing, and what they remember of it
     PART=found   hung up stained, her mother finds it
     PART=given   the cape is gone and she shivers: Oren gives her his; and once more, she gives it back
     PART=sewn    two hides pegged out by the door, sewn with her mother, a stitch for every A
     PART=takenback  she takes it back off Aulinai's face
   node tests/closet.cjs   (PART=lesson by default). Pictures: qa/closet. Look at them. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT=path.resolve(process.env.OUT||'qa/closet'),PART=process.env.PART||'lesson';fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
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
    await ctx.addInitScript(QUALITY16=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:QUALITY16,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10)},+(process.env.QUALITY??1));   /* QUALITY=0: the phone's settings */
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('page error',e.message);errors.push(e.message)});
    const G=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await G('JSON.stringify('+s+')')??'null'),press=b=>pad.press(page,b,110),wait=ms=>page.waitForTimeout(ms);
    const paint=async()=>{await page.evaluate(()=>{window.__paint=true});await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})};
    const shot=async n=>{for(let i=0;i<4;i++)await paint();   /* the first picture after a jump shows a world still being put together */ await page.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:86,timeout:120000});console.log('     picture',n)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:200000});
    if(!await pad.choose(page,'The Story','#screen'))throw Error('no story button');await page.waitForSelector('#secondKnock');await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:+(process.env.TOD||.12)}};
    await G(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);await pad.choose(page,'^No','#screen');
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:200000});await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.stop==='spring'"),null,{timeout:200000});
    const free=async()=>{for(let i=0;i<90;i++){if(await page.isHidden('#lisunaNight')&&await G('!!HH.lisunaDays.live()'))return true;if(await page.isVisible('#lisunaNight'))await press(pad.A);await wait(500)}return false};
    ok(await free(),'a free day of hers, on her own feet');
    const at=()=>J('(()=>{const q=CLOSET16.place();return{ok:q.ok,x:q.x,y:q.y,z:q.z,sx:q.sx,sz:q.sz,a:q.a,err:CLOSET16.err,drawn:CLOSET16.drawn,st:CLOTHES16.st,hair:HAIRSET16.worn(),s:CLOSET16.s}})()');
    /* she is set down at the door's side of the pegs, and the last steps are played */
    const go=async(d=0,e=0)=>{await G(`(()=>{const q=CLOSET16.place(),s=Math.sin(q.a),c=Math.cos(q.a);P.x=q.sx-s*${d}+c*${e};P.z=q.sz-c*${d}-s*${e};P.y=q.y+.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(q.x-P.x),-(q.z-P.z));P.pitch=-.12;return 1})()`)};
    const hint=()=>page.evaluate(()=>[...document.querySelectorAll('#obj837,#hint16,#footer16')].map(e=>e.textContent).join(' ')),row=()=>J('CLOSET16.open&&{row:CLOSET16.open.row,phase:CLOSET16.open.phase,rows:CLOSET16.open.rows()}'),said=()=>page.evaluate(()=>[document.querySelector('#lisunaNight small')?.textContent,document.querySelector('#lisunaNight p')?.textContent]);
    /* an answer in the corner: down until the words wanted are the lit ones, then A */
    const pick=async re=>{const at=()=>page.evaluate(()=>{const n=document.querySelector('#lisunaNight nav');if(!n||n.hidden)return null;const b=[...n.querySelectorAll('button')].filter(b=>b.getClientRects().length);return{t:b.map(b=>b.textContent.trim()),i:b.findIndex(b=>b.getAttribute('aria-current')==='true')}});
      for(let k=0;k<12;k++){const q=await at();if(!q||!q.t.some(t=>re.test(t))){await paint();await wait(300);continue}if(q.i>=0&&re.test(q.t[q.i])){await press(pad.A);return true}await press(pad.DOWN)}console.log('     on offer',JSON.stringify(await at()));return false};
    const X={G,J,pick,press,wait,paint,shot,page,pad,at,go,hint,row,said,ok,errors,free};
    if(process.env.LIVE){const D=process.env.LIVE;let n=0;console.log('LIVE');const AF=Object.getPrototypeOf(async function(){}).constructor;while(!fs.existsSync(D+'/stop')){const f=D+'/cmd-'+n+'.js';if(fs.existsSync(f)){let r;try{r=await new AF("X","require",'with(X){'+'return await (async()=>{'+fs.readFileSync(f,'utf8')+'})()}')(X,require)}catch(e){r='ERR '+(e.stack||e)}fs.writeFileSync(D+'/out-'+n+'.txt',typeof r==='string'?r:JSON.stringify(r)??'');n++}else await wait(120)}}
    else await require('./closet-parts.cjs')[PART](X);
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }catch(e){bad++;console.log('FAIL',e.stack)}
  finally{clearTimeout(kill);await browser.close();server.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)}
})();
