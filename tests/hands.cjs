// The hands everyone wears (docs/HANDS.md). PART=lab (default): the character lab. Lisuna wears Jessie's hands and Mateo the
// masculine ones, both joined at the wrist; the fingers fan out when a hand opens; talking hands keep changing shape, quiet
// ones keep living; every pose that names a hand shape or a clip names a real one. PART=pad: the game, first person, on the
// virtual Xbox controller: Mateo's hand on the sword and the axe, a swing with RT, a guard with LT, and the hand of a female heir.
// Pictures in qa/hands/.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(__dirname,'../game'),OUT=path.resolve(__dirname,'../qa/hands'),PART=process.env.PART||'lab';fs.mkdirSync(OUT,{recursive:true});
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.css':'text/css','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root))return r.writeHead(403).end();
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),h={'Content-Type':types[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes'};
    if(m){const a=+m[1],b=m[2]?+m[2]:d.length-1;r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${b}/${d.length}`});return r.end(d.subarray(a,b+1))}r.writeHead(200,h);r.end(d)})});
const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-audio-output'],exe=process.env.CHROME||'/opt/pw-browsers/chromium';

async function lab(q,sub,name,views){
  const b=await chromium.launch({executablePath:exe,args}),errs=[];
  try{
    const c=await b.newContext({viewport:{width:560,height:520},serviceWorkers:'block'});await c.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}))});
    const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
    await p.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab&${q}`);
    await p.waitForFunction(q=>window.__fix111&&(q.startsWith('alvaro')?window.CHARLAB?.alvaroReference&&window.ALVARO_MESH?.outfitReady:window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)),q,{timeout:90000});await p.waitForTimeout(1200);
    const ev=s=>p.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev(`JSON.stringify(${s})`)),set=(s,v)=>p.evaluate(([s,v,i])=>{CHARLAB.set({state:s,view:v,subject:i});CHARLAB.people[i].yaw=0},[s,v,sub]);
    const sample=async(state,secs)=>{   // every finger angle, several times a second, for a while
      await set(state,'upper');await p.waitForTimeout(700);const rows=[],t=Date.now();while(Date.now()-t<secs*1000){rows.push(await J(`[...BHANDS.st.values()].slice(-1).map(s=>[...s[0].a,...s[1].a])[0]||[]`));await p.waitForTimeout(110)}
      assert(rows.length>10&&rows.every(r=>r.length===40&&r.every(Number.isFinite)),name+': bad finger angles in '+state);
      return {n:rows.length,range:rows[0].map((_,i)=>Math.max(...rows.map(r=>r[i]))-Math.min(...rows.map(r=>r[i]))),mean:rows[0].map((_,i)=>rows.reduce((a,r)=>a+r[i],0)/rows.length)}};
    // The lab's camera aims where the last frame left the hand, so on a busy machine a quick gesture can outrun it: look again.
    // 80, not 95: the bench is lit dimly, and with Mateo's hand hanging lower his face and hands were 1.8 to 2.1 of a hundred by that measure, in the same light (28 Dec 2026). Its background stays under 75.
    for(const [i,[s,v]] of views.entries()){await set(s,v);await p.waitForTimeout(900);let lit=0;
      for(let k=0;k<8&&lit<=.02;k++){if(k)await p.waitForTimeout(400);const png=await p.screenshot({path:`${OUT}/${name}-${i+1}-${v}.png`});
        lit=await p.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>80&&d[i]>d[i+2]*1.25)n++;return n/(d.length/4)},png.toString('base64'))}
      assert(lit>.02,`${name} ${v}: no skin in the picture (${(lit*100).toFixed(1)}%)`)}
    const r=await (async()=>name==='mateo'?{hands:await J('ALVARO_MESH.hands'),err:await J('[ALVARO_MESH.handErr||null,HANDSKIN.err||null,BHANDS.err||null]')}:{hands:await J('LISUNA_BODY.hands||null'),err:await J('[LISUNA_BODY.handErr||null,HANDSKIN.err||null,BHANDS.err||null,HANDMOTION16.err]')})();
    assert(r.err.every(x=>x===null),name+' '+JSON.stringify(r.err));
    if(name!=='villager'){assert(r.hands.vertices>8000,name+' does not wear the sculpted hand');assert(r.hands.cut>500,name+' still has the old hands')}
    if(name==='lisuna'){
      const bad=await J(`(()=>{const out=[],sh=new Set(Object.keys(BHANDS.poses)),cl=new Set(Object.keys(PALE_CAPTURE_DATA.clips));for(const [k,e0] of Object.entries(HANDMOTION16.table))for(let e=e0;e;e=e.b){if(!C117_POSE[k])out.push('no pose '+k);if(!sh.has(e.l)||!sh.has(e.r))out.push(k+' shape '+e.l+'/'+e.r);if(e.clip&&!cl.has(e.clip))out.push(k+' clip '+e.clip)}return out})()`);
      assert.deepEqual(bad,[],'the hand table names things that do not exist');
      // Jessie's clips: the more open the hand, the wider the fan, index to the thumb side and little away from it.
      const fan=await J(`(()=>{const a=new Float32Array(20),out=[];for(const n of Object.keys(PALE_CAPTURE_DATA.clips))for(let s=0;s<2;s++)for(let t=0;t<6;t+=.1){BHANDS.take(n,s,t,a);const open=1.5-(a[4]+a[8]+a[12]+a[16])/4;if(open>1.2)out.push([a[7]-a[11],a[11]-a[15],a[15]-a[19]])}return out})()`);
      assert(fan.length>20,'no open hands in the clips');assert(fan.every(q=>q.every(d=>d>=-.001)),'fingers cross in the captured clips');
      const talk=await sample('talk',9),idle=await sample('idle-neutral',7),k=[4,8,12,16,24,28,32,36];
      const most=(r,f)=>f(...k.map(i=>r.range[i]));console.log('talk moves',most(talk,Math.max).toFixed(2),'idle moves',most(idle,Math.max).toFixed(2),talk.n,idle.n);
      assert(most(talk,Math.max)>.3,'talking hands hardly move');assert(most(idle,Math.max)>.015,'quiet hands are frozen');assert(most(idle,Math.max)<most(talk,Math.max),'quiet hands move more than talking ones');
    }
    const sexes=await J(`[BHANDS.sexOf({castId:'orig.lisuna'}),BHANDS.sexOf({castId:'pc.founder'})]`);assert.deepEqual(sexes,['f','m']);
    assert.deepEqual(errs,[],name+' page errors');console.log('ok',name,JSON.stringify(r.hands));
  }finally{await b.close()}
}

async function game(){
  /* the way every test gets to the island as Mateo (tests/wild-arrivals.cjs): the opening's own buttons change */
  process.env.START_ONLY='1';process.env.PAD='1';process.argv[2]='First Light';const {page:p,browser:b,errors:errs}=await require('./wild-arrivals.cjs');
  try{
    p.setDefaultTimeout(200000);const G=s=>p.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await G(`JSON.stringify(${s})`));
    for(let i=0;i<25;i++){if(i>2&&await G('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene').catch(()=>false)===true)break;await p.evaluate(async()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&/^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim()));if(b)b.click();else await window.__padPress(0,120)}).catch(()=>{});await p.waitForTimeout(2500)}
    await G(`(()=>{try{endStoryScene69(false)}catch(_){}CINE84.on=false;closePanel();paused=inMenu=false;tod=.22;P.hp=100;P.pitch=-.05;S.viewmodel=true;CB.holster=false;for(const i of ['sword_3','axe_3'])inv[i]=1;hotbar[0]='sword_3';hotbar[1]='axe_3';hotbar[2]=null;sel=0;return 1})()`);
    const shot=n=>p.screenshot({path:`${OUT}/${n}.png`,timeout:120000}),see=async()=>{/* a hand drawn since we asked, however slow the frames */const was=+(await G('HAND1214.qa?HAND1214.qa.t:0'))||0;await p.waitForFunction(was=>__fix111.ev('HAND1214.qa?HAND1214.qa.t:0')>was,was,{timeout:120000})};
    const grips={};
    for(const [i,n] of [[0,'sword'],[1,'axe']]){
      await G('sel='+i);await p.waitForTimeout(1500);await see();const q=await J('HAND1214.contact()');grips[n]=q;assert.equal(q.ty,n);
      assert(q.fingers.every(g=>g<4&&g>-6),n+': the fingers are not on the handle '+q.fingers);await shot('pad-'+n)}
    // A swing and a guard, on the pad.
    await G('sel=0');await p.waitForTimeout(500);let swung=false;await p.evaluate(()=>__padDown(7,true));for(let i=0;i<250&&!swung;i++){swung=await G('!!CB.swing');await p.waitForTimeout(60)}await p.evaluate(()=>__padDown(7,false));assert(swung,'RT did not swing');await p.waitForTimeout(900);
    await G('sel=2;CB.recent=60');await p.waitForTimeout(900);await p.evaluate(()=>__padDown(6,true));await p.waitForTimeout(900);await shot('pad-guard');await p.evaluate(()=>__padDown(6,false));
    // The same hands on a female heir are Jessie's.
    const heir=await J(`(()=>{const d=FAM.dna,s=FAM.sex,a=BHANDS.sexOf(playerDNA());FAM.sex='f';const id=d.castId;d.castId='';const f=BHANDS.sexOf(playerDNA());FAM.sex='m';const m=BHANDS.sexOf(playerDNA());FAM.sex=s;d.castId=id;return [a,f,m]})()`);assert.deepEqual(heir,['m','f','m']);
    const e=await J('[HAND1214.err,HAND1214.failed,BHANDS.err||null,HANDSKIN.err||null,HANDMOTION16.err]');assert.deepEqual(e,[null,false,null,null,null]);
    assert.deepEqual(errs,[]);console.log('ok pad',JSON.stringify({sword:grips.sword.fingers,axe:grips.axe.fingers,ms:+(await G('HAND1214.ms')).toFixed(2)}));
  }finally{await b.close()}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let bad=0;
  try{
    if(PART==='pad')await game();
    else await Promise.all([lab('lisuna',0,'lisuna',[['talk','hand'],['idle-neutral','handB'],['talk','upper']]),lab('alvaro=body&outfit=on',0,'mateo',[['talk','hand'],['idle-neutral','handB'],['talk','upper']]),lab('lisuna',1,'villager',[['talk','hand'],['idle-neutral','handB']])]);
    console.log('PASS hands '+PART);
  }catch(e){bad=1;console.log('FAIL',e)}finally{server.close()}process.exit(bad)})();
