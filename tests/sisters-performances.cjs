/* Shipping music: assets, phone decode bounds, routing, cancellation,
   missing-recording fallback and the real listening controls. */
'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../game'),manifest=JSON.parse(fs.readFileSync(path.join(root,'audio/music/sisters/manifest.json')));
for(const [id,t]of Object.entries(manifest.tracks)){
 const bytes=fs.readFileSync(path.join(root,t.file));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),t.sha256);assert.equal(bytes.length,t.bytes);
 assert(t.seconds>100&&t.seconds<140);assert(t.master.truePeakDBTP< -1);assert(t.master.integratedLUFS<=-19&&t.master.integratedLUFS>=-23);assert.equal(t.bars,48);
}
const scripts=['score','cultures','shared','production','instruments','clarity','soft-instruments','hand-drums','roots','ground','foundations','creator','raw-instruments'];
const server=http.createServer((req,res)=>{
 if(req.url==='/test'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html>'+scripts.map(f=>'<script src="/soundtrack/hearth-'+f+'.js"></script>').join('')+'<script src="/soundtrack/recorded-manifest.js"></script><script src="/soundtrack/hearth-recorded.js"></script><script src="/soundtrack/hearth-sisters-voices.js"></script><script src="/soundtrack/hearth-sisters.js"></script><script src="/soundtrack/hearth-sisters-performances.js"></script>');}
 const u=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+u.pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 fs.readFile(file,(e,b)=>{if(e){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.m4a':'audio/mp4','.json':'application/json'})[path.extname(file)]||'text/plain');
  res.setHeader('Accept-Ranges','bytes');const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  if(range){const start=+range[1],end=Math.min(b.length-1,range[2]?+range[2]:b.length-1);res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+b.length,'Content-Length':end-start+1});return res.end(b.subarray(start,end+1));}
  res.setHeader('Content-Length',b.length);res.end(b);});
});
(async()=>{
 await new Promise(r=>server.listen(0,r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/test');
  const reports=await page.evaluate(async()=>{
   window.ctx=new AudioContext();await ctx.resume();window.state={phone:true,world:'music-test',body:1,running:true,music:true};HearthRecordedMusic.setContext(()=>state);
   window.engine=HearthScore.create(ctx,ctx.destination);window.current=null;
   window.tick=()=>engine.update({scene:current,enabled:!!current,level:.5,duck:.5,immediate:true});window.timer=setInterval(tick,40);
   const until=async f=>{const deadline=performance.now()+15000;while(!f()){if(performance.now()>deadline)throw Error('Music timeout '+JSON.stringify(engine.status));await new Promise(r=>setTimeout(r,40));}};
   const reports=[];
   for(const id of Object.keys(HearthSistersPerformances.tracks)){
    current=id;tick();await until(()=>engine.status.recorded?.track==='two-voices-'+id);
    const r=engine.status.recorded;reports.push({...r,id});
    if(r.decodedBytes>15000000)throw Error('Phone retains too much decoded audio');
   }
   state.hidden=true;tick();await until(()=>!engine.status.recorded.playing);if(engine.status.enabled)throw Error('Hidden score still enabled');
   state.hidden=false;state.music=false;tick();await until(()=>!engine.status.recorded.playing);
   state.music=true;current='sistersHome';tick();await until(()=>engine.status.recorded.track==='two-voices-sistersHome');
   current='sistersTavi';tick();current=null;tick();await new Promise(r=>setTimeout(r,500));if(engine.status.recorded.playing||engine.status.recorded.pending)throw Error('Late playback after cancellation');
   clearInterval(timer);engine.dispose();await ctx.close();return reports;
  });
  assert.equal(reports.length,7);assert(reports.every(r=>r.playing&&r.decodedBytes>9000000&&r.decodedBytes<15000000&&!r.error));
  console.log('PASS seven shipping masters decode and play one at a time at phone resolution; mute, hidden and late-load cancellation');
  await page.reload();await page.route('**/audio/music/sisters/*.m4a',r=>r.fulfill({status:404,body:''}));
  await page.evaluate(async()=>{window.ctx=new AudioContext();await ctx.resume();HearthRecordedMusic.setContext(()=>({music:true,running:true}));window.engine=HearthScore.create(ctx,ctx.destination);window.timer=setInterval(()=>engine.update({scene:'sistersHome',enabled:true,level:.5,immediate:true}),40);});
  await page.waitForFunction(()=>engine.status.recorded?.error&&engine.status.enabled);assert.match(await page.evaluate(()=>engine.status.recorded.error),/404/);
  await page.evaluate(async()=>{clearInterval(timer);engine.dispose();await ctx.close();});await page.unroute('**/audio/music/sisters/*.m4a');
  console.log('PASS missing audio falls back to the expressive live score');
  await page.goto(base+'/soundtrack/listen.html?collection=sisters');assert.equal(await page.locator('[data-scene]').count(),7);assert.equal(await page.locator('a[download]').count(),7);
  await page.locator('#play-all').click();await page.waitForFunction(()=>!audio.paused&&audio.duration>100);assert.equal(await page.evaluate(()=>scene),'sistersHesa');
  await page.waitForFunction(()=>audio.seekable.length&&audio.seekable.end(0)>30);await page.evaluate(()=>{audio.currentTime=30;});await page.waitForFunction(()=>!audio.seeking&&audio.currentTime>=29);
  await page.evaluate(()=>audio.dispatchEvent(new Event('ended')));await page.waitForFunction(()=>scene==='sistersTavi'&&!audio.paused);
  await page.locator('[data-scene="sistersHome"]').click();await page.waitForFunction(()=>scene==='sistersHome'&&!audio.paused);assert.equal(await page.evaluate(()=>album),false);
  await page.locator('#volume').fill('24');assert.equal(await page.evaluate(()=>audio.volume),.24);
  await page.locator('#stop').click();assert(await page.evaluate(()=>audio.paused&&scene===null));
  await page.locator('#culture').selectOption('keilan');assert((await page.locator('[data-scene]').count())>0);
  await page.locator('[data-scene]').first().click();await page.waitForFunction(()=>engine?.status.enabled);await page.locator('#stop').click();
  await page.setViewportSize({width:390,height:844});await page.locator('#culture').selectOption('sisters');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.SHOTS,'sisters-listener-phone.png'),fullPage:true});}
  assert.deepEqual(errors,[]);console.log('PASS album sequence, seeking, individual selection, downloads, volume, Stop, other collections and phone layout');
  fs.writeFileSync(path.join(__dirname,'../validation/sisters-performances.json'),JSON.stringify({revision:manifest.revision,reports,checks:['file hashes','loudness bounds','all phone decodes','single track memory','mute','hidden','cancellation','missing-file fallback','album controls','seeking','phone layout']},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
