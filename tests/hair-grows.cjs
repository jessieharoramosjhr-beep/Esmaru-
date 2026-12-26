// node tests/hair-grows.cjs [lab|game]...: Mateo's hair grows with the days (HAIRGROW16, 055zzz7o), and he can have it cut, tie it back and look after it (055zzz7p).
// Jessie, 25 Dec 2026: "that way there's a hair growth system in the game"; "The hair is too curly in that one ... tone it down make it wavy".
// lab: every length from the front, the side and behind, bare and under the cap; each is its own head of hair, throws its own shade on the skin under it, and the shorn head has a skin
//   of its own that is given back when it has grown. One sheet: qa/hair-grows/lengths.jpg, caps.jpg, and days.jpg: the lengths between them.
// MAX_MS: how long it may take.
process.env.OUT=process.env.OUT||require('node:path').join(__dirname,'../qa/hair-grows');
const {open,sheet,ERR,ok,server,LAB,ME,ARGS,done}=require('./mateo-model.cjs'),{chromium}=require('playwright');
const HAIR=`[HAIRGROW16.err].concat(${ERR}).filter(Boolean)`;
const CM=[['shorn',.5],['cropped',2.5],['short waves',6],['as he lands',15],['collar',21],['shoulders',36],['tied back',36,true]];
async function lab(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:420,height:520},LAB);
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)&&window.ALVARO_MESH&&(ALVARO_MESH.outfitReady||ALVARO_MESH.error)&&window.MATEO16&&MATEO16.entry&&MATEO16.entry.O56||window.MATEO16&&MATEO16.err,null,{timeout:400000});
  await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));await ev(ME);await ev(`window.__hat=null;CHARLAB.people[0].dn.wear16=false;0`);
  const frames=[],caps=[],days=[],pic=async(list,name,yaw,n=2)=>{await ev(`{const p=CHARLAB.people[0],t=nat95State(p.dn.uid);p.yaw=${yaw};t.bodyYaw=t.headYaw=${yaw};t.bodyW=0}0`);/* turned at once: he takes his time turning, and a back view showed his face */const u=await page.evaluate(async([y,n])=>{CHARLAB.set({state:'idle-neutral',view:'head',subject:0,hud:false});CHARLAB.people[0].yaw=y;for(let i=0;i<n;i++)CHARLAB.capture();return CHARLAB.capture()},[yaw,n]);list.push([u,name])};
  // the length is there when its files are, and the head under it has its shade
  const wear=async(cm,tied)=>{await ev(`HAIRGROW16.force={cm:${cm},tied:${!!tied}};0`);for(let i=0;i<200;i++){await page.evaluate(()=>CHARLAB.capture());if(await ev(`(()=>{const h=HAIRGROW16,p=h.pick('mateo',!!window.__hat);return !!h.err||h.ready('mateo',!!window.__hat).name===p.file&&!h.HEAD.busy&&h.HEAD.is===(h.tied()?'tied':h.stage())})()`))return;await page.waitForTimeout(40)}throw Error(cm+' cm never came')};
  const shade=()=>ev(`(()=>{const e=MATEO16.entry,u=new Uint8Array(e.skin),top=e.J.origins[2]?.[1]??1.5;let s=0,n=0;for(let i=0;i<e.n;i++)if(e.top[i]){s+=u[i*48+42];n++}return [+(s/n).toFixed(1),n]})()`),tex=()=>ev(`(()=>{const e=MATEO16.entry;window.__t0=window.__t0||e.tex[0];return [e.tex[0]===window.__t0,!!HAIRGROW16.HEAD.bare]})()`);
  await wear(15);await tex();const seen=new Map(),dark={},t0=Date.now();
  try{
    for(const [name,cm,tied] of CM){await wear(cm,tied);for(const [w,y] of [['',0],[', turned',.8],[', side',1.57],[', behind',3.14]])await pic(frames,name+w,y,y?1:6);seen.set(name,await ev('MATEO16.hair'));dark[name]=(await shade())[0];const t=await tex();if(name==='shorn')ok(!t[0]&&t[1],'the shorn head has a skin of its own');if(name==='cropped')ok(t[0]&&!t[1],'grown out, he has his own scalp again')}
    ok(new Set(seen.values()).size===CM.length,'seven heads of hair: '+[...seen.values()].join(', '));ok(dark.shorn>dark.cropped&&dark.cropped>dark['as he lands']&&dark['as he lands']>dark.shoulders,'the longer it is, the less light on his head: '+JSON.stringify(dark));
    await ev(`delete CHARLAB.people[0].dn.wear16;window.__hat=true;0`);for(const [name,cm,tied] of CM){await wear(cm,tied);for(const [w,y] of [['',.5],[', behind',2.6]])await pic(caps,name+w,y,4)}
    // inside one length it grows too: the same file, drawn longer
    await ev(`CHARLAB.people[0].dn.wear16=false;window.__hat=null;0`);const L=[];for(const cm of [9.2,12,15]){await wear(cm);L.push(await ev(`(()=>{const p=HAIRGROW16.pick('mateo',false);return [p.file,+p.f.toFixed(3)]})()`))}ok(L[0][1]<L[1][1]&&L[1][1]<L[2][1]&&L[0][0]===L[2][0],'between two lengths it is drawn as long as it is: '+JSON.stringify(L));
    for(const cm of [1.3,2,3,5.1,6,7,9.2,12,15,18.5,21,24,27.5,31,36]){await wear(cm);await pic(days,cm+' cm',.6,3)}
  }finally{if(frames.length)await sheet(page,frames,8,'lengths.jpg');if(days.length)await sheet(page,days,5,'days.jpg');if(caps.length)await sheet(page,caps,7,'caps.jpg')}
  const e=await ev(HAIR);ok(!e.length,'lab: no module says it failed '+JSON.stringify(e));ok(!errors.length,'lab: no page errors '+errors.slice(0,2).join(' | '));console.log('  '+((Date.now()-t0)/1000).toFixed(0)+' s');await ctx.close();
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const want=process.argv.slice(2),all=!want.length,browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chromium'}),args:ARGS});
  try{if(all||want.includes('lab'))await lab(browser)}finally{await browser.close();server.close()}
  done();
})().catch(e=>{console.log('FAIL',String(e&&e.stack||e).slice(0,1500));process.exit(1)});
