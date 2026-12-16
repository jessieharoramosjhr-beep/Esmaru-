const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../game');
const shots = process.env.SHOTS || path.join(__dirname,'../qa/cap'); fs.mkdirSync(shots,{recursive:true});
const server = http.createServer((req,res) => {
  const file = path.resolve(ROOT, '.' + new URL(req.url,'http://localhost').pathname);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file,(err,data) => { if(err){res.writeHead(404);return res.end();}
    const type = {'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(file)];
    res.writeHead(200,{'Content-Type':type || 'application/octet-stream'});res.end(data); });
});
(async () => {
  let browser;
  try {
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const ctx=await browser.newContext({viewport:{width:480,height:440},serviceWorkers:'block'});
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}));});
    const page=await ctx.newPage(),errors=[]; page.on('pageerror',e=>errors.push(e.message));
    for(const outfit of ['on','nohat']){
      await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&alvaro=body&outfit='+outfit);
      await page.waitForFunction(()=>window.CHARLAB?.alvaroReference&&window.ALVARO_MESH?.outfitReady,null,{timeout:90000});
      for(const [i,yaw] of [0,1.57,3.14,-1.57,2.5].entries()){
        await page.evaluate(([i,yaw])=>{
          CHARLAB.view=i===4?'play':'head';CHARLAB.people[0].yaw=yaw;
        },[i,yaw]);
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(shots,outfit+i+'.png')});
      }
      assert.equal(await page.evaluate(()=>ALVARO_MESH.hatDraws>0),outfit==='on');
    }
    assert.deepEqual(errors,[]);console.log('PASS cap on/off');
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
