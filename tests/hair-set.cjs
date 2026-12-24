// Every hairstyle on Lisuna, by the buttons of the character lab: each comes, is drawn, moves if it is long, and the one before is given back; the save keeps it;
// an unknown style leaves her own hair. node hair-set.cjs [game folder] [picture folder]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'../game')),OUT=path.resolve(process.argv[3]||path.join(__dirname,'../qa/hair-set'));fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+new URL(q.url,'http://x').pathname);if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{let browser;try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await browser.newContext({viewport:{width:760,height:760},serviceWorkers:'block'});await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}))});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/charlab.html?lisuna');await page.waitForFunction(()=>window.HAIRSET16&&HAIRSET16.lab,null,{timeout:120000});
  const ready=()=>page.evaluate(()=>[...STRAND16.sets.values()].filter(e=>e.state===1&&e.name.startsWith('lisuna')).map(e=>e.name));
  const frames=async n=>{const f=await page.evaluate(()=>CHARLAB.frames);await page.waitForFunction(k=>CHARLAB.frames>=k,f+n,{timeout:120000})};
  await page.waitForFunction(()=>STRAND16.last&&STRAND16.last.name==='lisuna',null,{timeout:60000});assert.deepEqual(await ready(),['lisuna'],'her own hair by default');
  const styles=await page.evaluate(()=>Object.entries(HAIRSET16.styles).map(([k,s])=>[k,s.name,s.says]));assert.equal(styles.length,10);
  await page.evaluate(()=>CHARLAB.set({view:'head'}));
  for(const [k,name,says] of styles){assert.ok(says.length>30);await page.click(`#hairset16 button:text-is("${name}")`);await page.waitForFunction(k=>STRAND16.last&&STRAND16.last.name==='lisuna-'+k,k,{timeout:60000});await frames(2);
    assert.deepEqual(await ready(),['lisuna-'+k],'one head of hair at a time');const m=await page.evaluate(()=>({lisuna:LISUNA_BODY.lastErr||null,sim:STRAND16.sims}));assert.equal(m.lisuna,null);console.log('PASS',k,m.sim)}
  // the save
  const ev=js=>page.evaluate(js=>window.__fix111.ev(js),js);
  await ev("HAIRSET16.wear('tied-back')");const save=JSON.parse(await ev('JSON.stringify(extSave().hairset16||null)'));assert.deepEqual(save,{lisuna:'tied-back'});
  const load=o=>ev(`(()=>{const d=extSave();delete d.hairset16;Object.assign(d,${JSON.stringify(o)});extLoad(d);return HAIRSET16.worn()})()`);
  assert.equal(await load({}),null,'an old save: her own hair');assert.equal(await load({hairset16:{lisuna:'wound-knot'}}),'wound-knot');assert.equal(await load({hairset16:{lisuna:'no-such-style'}}),null);assert.equal(await load({hairset16:'x'}),null);
  await page.waitForFunction(()=>STRAND16.last.name==='lisuna',null,{timeout:60000});await frames(2);assert.deepEqual(await ready(),['lisuna'],'back to her own, the rest freed');console.log('PASS save');
  // changed again before it came; a file that is not there
  await ev("HAIRSET16.wear('pinned-braid');HAIRSET16.wear('cropped');HAIRSET16.wear('loose-long')");await page.waitForFunction(()=>STRAND16.last.name==='lisuna-loose-long',null,{timeout:60000});await page.waitForTimeout(1500);assert.deepEqual(await ready(),['lisuna-loose-long']);
  await ev("HAIRSET16.styles['not-there']={name:'x',says:'x'};HAIRSET16.wear('not-there')");await page.waitForFunction(()=>STRAND16.last.name==='lisuna',null,{timeout:60000});assert.equal(await ev('HAIRSET16.worn()'),null);console.log('PASS missing file');
  // running, in a wind, and wet
  await ev("window.__hw=0;{const d0=drawHumanMesh;drawHumanMesh=function(...a){if(a[11]&&window.__hw)a[11].hairWet16=window.__hw;return d0.apply(this,a)}}");
  const shot=async(n,yaw,state,view)=>{await page.evaluate(([y,s,v])=>{CHARLAB.set({state:s,view:v,hud:false});CHARLAB.people[0].yaw=y},[yaw,state,view]);await frames(14);await page.screenshot({path:path.join(OUT,n+'.png')})};
  for(const k of ['slick-braid','two-braids','temple-plaits']){await ev(`window.__hw=0;HAIRSET16.lab.show('${k}')`);await page.waitForFunction(k=>STRAND16.last.name==='lisuna-'+k,k,{timeout:60000});await shot(k+'-run',2.4,'run','upper');const s=await page.evaluate(()=>LISUNA_BODY.hair&&LISUNA_BODY.hair.live&&LISUNA_BODY.hair.maxDisp);assert.ok(s>.002&&s<.4,k+' moves as she runs: '+s);await ev('window.__hw=1');await shot(k+'-wet',.7,'idle-neutral','upper');console.log('PASS',k,'moves',s)}
  assert.deepEqual(errors,[]);console.log('all passed');
}catch(e){console.error('FAIL',e&&e.stack||e);process.exitCode=1}finally{await browser?.close();server.close()}})();
