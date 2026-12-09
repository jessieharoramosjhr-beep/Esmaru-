/* Installed-app lifecycle regression. Simulates WebKit's visible/unfocused state; physical iPhone testing remains required. */
'use strict';
const assert=require('assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../game');
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+(new URL(req.url,'http://x').pathname==='/'?'/index.html':new URL(req.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end();}res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(d);});});
(async()=>{await new Promise(r=>server.listen(0,r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:0,padGuideAuto:false}));localStorage.setItem('hh_ws','256');
  Object.defineProperty(navigator,'standalone',{configurable:true,value:true});document.hasFocus=()=>false;
  window.testButtons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));
  window.testPad={id:'Xbox Wireless Controller',index:2,mapping:'standard',connected:true,timestamp:0,axes:[0,0,0,0],buttons:testButtons};
  window.exposePad=false;navigator.getGamepads=()=>exposePad?[null,null,testPad,null]:[null,null,null,null];
 });
 await page.goto('http://localhost:'+server.address().port+'/?qa',{timeout:120000});
 await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110'),null,{timeout:120000});
 const G=s=>page.evaluate(code=>__fix111.ev(code),s);
 await G('PAD61.suspended=true;PAD61.neutral=true');
 await page.evaluate(()=>{window.exposePad=true;});
 await page.locator('#controllerWake127').waitFor({state:'visible'});
 await page.locator('#controllerWake127').tap();
 assert.equal(await G('PAD61.suspended'),false);assert.equal(await G('padGet().index'),2);assert.equal(await G('PAD.on'),true);
 await G('padTick(.016)');assert.equal(await G('PAD61.neutral'),false);
 // A real controller button selects a focused DOM control after activation, without a gamepadconnected event.
 await G(`panel70('Controller test','<p>Resume and select.</p>',[['resume-pad-test','Controller test',()=>window.controllerSelected=(window.controllerSelected||0)+1]]);padFocus(document.getElementById('resume-pad-test'))`);
 await page.evaluate(()=>{testButtons[0].pressed=true;testButtons[0].value=1;});await G('padTick(.016)');
 assert.equal(await page.evaluate(()=>window.controllerSelected||0),1);
 await page.evaluate(()=>{testButtons[0].pressed=false;testButtons[0].value=0;});await G('padTick(.016)');
 await G('inp.mx=1;inp.mine=true;dispatchEvent(new Event("blur"))');assert.equal(await G('PAD61.suspended'),true);
 await page.evaluate(()=>{dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
 assert.equal(await G('PAD61.suspended'),false);assert.equal(await G('inp.mx'),0);assert.equal(await G('inp.mine'),false);
 // A held button after resume must be released before it can select anything again.
 await page.evaluate(()=>{testButtons[0].pressed=true;testButtons[0].value=1;dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});await G('padTick(.016)');
 assert.equal(await page.evaluate(()=>window.controllerSelected||0),1);
 await page.evaluate(()=>{testButtons[0].pressed=false;testButtons[0].value=0;});await G('padTick(.016)');
 await page.evaluate(()=>{testButtons[0].pressed=true;testButtons[0].value=1;});await G('padTick(.016)');assert.equal(await page.evaluate(()=>window.controllerSelected||0),2);
 await page.evaluate(()=>{testButtons[0].pressed=false;testButtons[0].value=0;window.exposePad=false;});await G('padTick(.016)');
 await page.evaluate(()=>{window.exposePad=true;dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});await G('padTick(.016)');assert.equal(await G('padGet().index'),2);
 fs.writeFileSync(path.resolve(__dirname,'../validation/controller-resume.json'),JSON.stringify({browser:'Chromium, simulated installed-app lifecycle',physicalIPhoneTest:false,checks:['trusted activation','sparse controller slot','no connection event','visible but unfocused','BFCache foreground','held-button neutral release','reconnect']},null,2)+'\n');
 assert.deepEqual(errors,[]);console.log('PASS installed-app activation, sparse pad slot, no connection event, stale focus, BFCache resume, neutral release and reconnect');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
