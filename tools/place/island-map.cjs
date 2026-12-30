// The island as the game itself paints it (045 map8Terrain), with its places, for the map of who works where (docs/place-map/README.md).
// Run from the repository root when the shape of the island has changed: ISLAND_SEED=905357006 node tools/place/island-map.cjs
// It writes docs/place-map/island.png (three points a metre) and island.json (the places). tools/place/claims.py lays the claims over it.
const path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright'),pad=require('../../tests/xbox-pad.cjs'),lib=require('../perf/lib.cjs');
const OUT='docs/place-map',seed=Number(process.env.ISLAND_SEED||905357006);
(async()=>{
  const server=await lib.serve(path.resolve('game')),browser=await chromium.launch({args:lib.ARGS}),kill=setTimeout(()=>process.exit(2),200000);let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:640,height:360},serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(v=>{window.__seed=v},seed);
    await ctx.addInitScript(()=>{window.__HH_TEST=1;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:0,reduce:false,volume:0}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender.apply(this,arguments)}};if(window.__seed)dailySeed=()=>window.__seed;1')}},20)});
    const page=await ctx.newPage(),ev=s=>page.evaluate(s=>__fix111.ev(s),s);page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);await pad.choose(page,'^No','#screen');
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'`),null,{timeout:200000});
    const r=await page.evaluate(()=>JSON.parse(__fix111.ev(`(()=>{const P=[],add=(n,x,z,k)=>{if(isFinite(x)&&isFinite(z))P.push({n,x:+(+x).toFixed(1),z:+(+z).toFixed(1),k})},go=f=>{try{f()}catch(e){P.push({err:String(e.message)})}};
      go(()=>{for(const h of VALE63.structures||[])if(h&&h.style81&&!h.removed)add(h.name||'house',h.x+4.5,h.z+4.5,'house')});go(()=>{const t=treeCanopies.find(t=>t.sacred81);add('The sacred dragon tree',t.x,t.z,'tree')});
      go(()=>{for(const t of map8Towns())add(t.name,t.x,t.z,'town:'+t.key)});go(()=>{const c=HH.himal16.pos(0,0);add('Himal',c[0],c[1],'himal')});go(()=>{const R=HH.herShore16.at;add('Her rock and its shore',R.x,R.z,'shore');if(HH.herShore16.path){const q=HH.herShore16.path,p=[];for(let i=0;i<q.length;i+=8)p.push([+q[i].toFixed(1),+q[i+1].toFixed(1)]);P.push({n:'From her rock to her house',k:'path',pts:p})}});
      go(()=>{for(const m of (CAVES16.mouths||[]).slice(0,12))add('Cave mouth',m.x,m.z,'cave')});go(()=>{for(const h of VALE63.structures||[])if(h&&!(h.style81&&!h.removed))add('('+(h.name||h.kind||'structure')+')',h.x,h.z,'old')});
      go(()=>{const d=HH.landing16&&HH.landing16.last;if(d&&d.at)add('The landing',d.at.x,d.at.z,'landing')});go(()=>{for(const k of ['spring','tube','river'])if(CAVES16[k]&&CAVES16[k].x)add(k,CAVES16[k].x,CAVES16[k].z,'cave')});
      go(()=>{const L=[];for(const p of props)if(['well','campfire','boat','canoe','chest','altar'].includes(p.tid)&&L.length<20)L.push(p.tid+' '+(p.x|0)+','+(p.z|0));P.push({n:'props',k:'list',L})});go(()=>{for(const h of homeLights831()||[])add('a home with a hearth',h.h.x??h.h.cx,h.h.z??h.h.cz,'home')});
      return JSON.stringify({seed:SEED,sx:SX,sz:SZ,places:P,shore:Object.keys(HH.herShore16||{}).join(),caves:Object.keys(typeof CAVES16==='undefined'?{}:CAVES16).join(),png:(map8Terrain(),MAP8.terr.toDataURL('image/png'))})})()`)));
    fs.writeFileSync(OUT+'/island.png',Buffer.from(r.png.split(',')[1],'base64'));delete r.png;console.log(JSON.stringify(r).slice(0,3500));fs.writeFileSync(OUT+'/island.json',JSON.stringify(r,null,1));
  }catch(e){console.log('FAIL',e.message);failed=true}finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
