// Two Steps Out (055zzzzq, HH.twoSteps16) and the days after it (055zzzzt, HH.stepsAfter16), played on the virtual Xbox pad.
// PART=night   Mateo sleeps, the game asks, B: the bar, the walk home by the shore, Hesa's foot. Four tries on the stone.
//              Tavi won't go: hit her, carry her out while Hesa sings, tell Soren the truth.
// PART=left    From the choice: walk away from both of them, and lie about it. Then nine days: the bodies stay on the ledge,
//              go through their stages, are eaten, and live through a reload; Soren's bowls; telling him; the family's low water.
// PART=tavi    Tavi at home: what she says after a truth, what she keeps after a lie, supper, the tune after forty days.
// PART=again   From the choice: stand there too long and they come; go back; walk away and turn round; plead with Tavi; hit her;
//              she wakes on Lisuna's back; put her down, pick her up again; stay silent at home.
// Default: all four, one browser each. Scripted beats run faster than they play (fast); the carry doesn't, because walking doesn't. Screenshots: qa/two-steps-out/.
// Run from the repository root: CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/two-steps-out.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/two-steps-out';fs.mkdirSync(OUT,{recursive:true});
const PARTS=(process.env.PART||'night,left,again,tavi').split(',');
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)});
});
const T0=Date.now(),mark=(...n)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...n);
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},1800000);
async function run(part){
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];let dump=null;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    // The picture is taken by the game itself and shown as a still while the page is photographed: the software browser
    // runs out of memory photographing the live canvas.
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;window.__seed=905357006;
      const raf=requestAnimationFrame.bind(window),q=[];window.requestAnimationFrame=f=>window.__hold?(q.push(f),0):raf(f);window.__go=()=>{window.__hold=0;for(const f of q.splice(0))raf(f)};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(L116.refl)return originalRender();if(window.__paint){window.__paint--;originalRender();if(!window.__paint){window.__cv=gl.canvas;window.__png=gl.canvas.toDataURL("image/jpeg",.92)}}}')}},10);
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.stack||e.message));
    const G=c=>page.evaluate(s=>__fix111.ev(s),c),J=async c=>JSON.parse(await G(`JSON.stringify(${c})`)),wait=ms=>page.waitForTimeout(ms),url='http://127.0.0.1:'+server.address().port+'/index.html?qa';
    dump=()=>G(`JSON.stringify({sleep:SLEEP65.phase,e:SLEEP65.elapsed,tot:SLEEP65.total,wakes:HH.whoWakes16.stats(),live:CAMP70.wakes16&&CAMP70.wakes16.live&&CAMP70.wakes16.live.leg,island:HH.islandNight.active,night:HH.twoSteps16.stats(),after:HH.stepsAfter16.STATS,day:dayCount,paused,inMenu,card:(document.querySelector('#lisunaNight')||{}).innerText,goal:document.getElementById('obj837')?.innerText,tod,steps:CAMP70.twoSteps16&&{...CAMP70.twoSteps16,bodies:0,night:0},trees:HH.stepsAfter16.state()?.trees,P:[P.x,P.y,P.z].map(v=>+v.toFixed(1)),soren:(q=>q&&[q.v?.x,q.v?.z,q.x,q.z,q.dead])(HH.two1125.person('Soren Moss'))})`);
    const until=(c,ms=30000)=>page.waitForFunction(s=>window.__fix111&&__fix111.ev(s),c,{timeout:ms});
    let rate=1;const fast=n=>G(`HH.twoSteps16.fast(${rate=n})`);
    const shot=async n=>{
      await G('HH.twoSteps16.fast(1e-6)');   // the night waits for the photograph: standing still in the open gets her seen
      await page.evaluate(()=>{window.__png=null;window.__paint=2});await page.waitForFunction(()=>window.__png,null,{timeout:170000});
      await page.evaluate(()=>new Promise(ok=>{window.__hold=1;const c=window.__cv,r=c.getBoundingClientRect(),i=new Image();i.id='__im';i.style.cssText=`position:absolute;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:${+getComputedStyle(c).zIndex||0}`;i.onload=()=>{c.after(i);c.style.visibility='hidden';ok()};i.src=window.__png}));
      await page.screenshot({path:`${OUT}/${n}.png`,timeout:120000});
      await page.evaluate(()=>{document.getElementById('__im').remove();window.__cv.style.visibility='';window.__png=null;window.__go()});
      await fast(rate);
    };
    const clear=`try{endStoryScene69(false)}catch(_){}CINE84.on=false;closePanel();paused=inMenu=false;sleepThreat65=()=>null;P.hp=100;P.hunger=P.thirst=85;P.energy=30;S.dayLen=8;`;
    const text=()=>page.evaluate(()=>{const a=document.querySelector('#lisunaNight');return a&&!a.hidden?a.querySelector('article').innerText:''});
    const pick=async re=>{   // a choice on the card, with the pad
      await page.waitForFunction(s=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>new RegExp(s).test(b.textContent)),re,{timeout:20000});
      const t=await text();let on=false;await wait(350);
      for(let i=0;i<8&&!on;i++){on=await page.evaluate(s=>new RegExp(s).test(document.querySelector('#lisunaNight nav button[aria-current=true]')?.textContent||''),re);if(!on)await pad.press(page,pad.DOWN)}
      assert(on,'the pad could not reach '+re+' in: '+t);await pad.press(page,pad.A);await wait(500);return t};
    const down=(b,on)=>page.evaluate(([i,o])=>__padDown(i,o),[b,on]);
    const S=()=>J('HH.twoSteps16.state()'),T=()=>J('CAMP70.twoSteps16&&{...CAMP70.twoSteps16,bodies:CAMP70.twoSteps16.bodies.map(b=>({key:b.key,st:b.st,add:b.add,eaten:b.eaten}))}');
    const title=async first=>{
      await page.goto(url,{timeout:120000});
      await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110'),null,{timeout:180000});
      if(first){
        await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.press(page,pad.B);
        await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^Yes','#screen');
      }else await pad.choose(page,'Continue','#screen');
    };
    // Walk along the night's own route with both sticks, the way a player would, until the state says so.
    const walk=async(stop,ms=90000,speed=1,to)=>{
      const t=Date.now();let s;
      for(;Date.now()-t<ms;){s=await S();if(!s||stop(s))break;const aim=to?to(s):s.aim;
        const turn=await G(`(()=>{const d=c117Yaw(${aim[0]}-P.x,${aim[1]}-P.z)-P.yaw;return Math.atan2(Math.sin(d),Math.cos(d))})()`),a=Math.abs(turn);
        await pad.axis(page,2,a<.05?0:-Math.sign(turn)*Math.min(1,.16+a*1.5));await pad.axis(page,1,a>1.15?0:-speed*(a>.6?.6:1));await wait(90)}
      await pad.axis(page,1,0);await pad.axis(page,2,0);return s};
    const see=async(f,ms=40000)=>{const t=Date.now();let s;for(;Date.now()-t<ms;){s=await S();if(!s||f(s))return s;await wait(150)}throw new Error('waited for '+f+' at '+JSON.stringify(s).slice(0,300))};
    await title(true);await until('running&&HH.two1125.find().length===2',180000);await wait(1200);await G(`(()=>{${clear}})()`);
    // Lisuna's day n days after the night, at hour h.
    const after=(R,n=0)=>G(`(()=>{${clear}HH.twoSteps16.locate();dayCount=12;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:6};HH.stepsAfter16.settle({steps16:Object.assign(HH.twoSteps16.fresh(),${JSON.stringify(R)})});dayCount+=${n};HH.stepsAfter16.daily();return HH.stepsAfter16.STATS.err})()`);
    const todOf=h=>{const f=(((h-6)/24)%1+1)%1;return f<.5?f*1.2:.6+(f-.5)*.8};
    const hour=h=>G(`HH.stepsAfter16.prep().tod=${todOf(h)}`);
    const wake=async h=>{await G('HH.whoWakes16.stage();HH.whoWakes16.enter()');await until('HH.islandNight.active&&!!HH.stepsAfter16.prep()');await wait(700);await hour(h);await wait(400)};
    const at=(q,dx,dz)=>G(`(()=>{const x=${q.x+dx},z=${q.z+dz};P.x=x;P.z=z;P.y=c117Gy(x,z)+.03;P.vy=0;P.yaw=c117Yaw(${q.x}-x,${q.z}-z)})()`);
    const use=async()=>{await pad.press(page,pad.Y);await wait(700)};
    const pass=n=>G(`(()=>{dayCount+=${n};for(let i=0;i<4;i++)ROT16.pass(1.1);HH.stepsAfter16.daily();return JSON.stringify(props.filter(p=>p.own16).map(p=>[p.own16,ROT16.stageOf(p),!!p.eaten72,p.mission16]))})()`).then(JSON.parse);

    if(part==='night'){
      // The question has been open since day 9: three nights later her night is due. The cliffs are looked for while Mateo plays.
      await G('dayCount=9;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:9}');assert.equal(await G('HH.twoSteps16.due()'),false,'due on the first night');
      await until('!!CAMP70.goatCliffs16',90000);mark('cliffs',JSON.stringify(await J('CAMP70.goatCliffs16')));await G('dayCount=12');assert.equal(await G('HH.twoSteps16.due()'),true,'not due: '+await G('HH.twoSteps16.stats().err'));
      const bed=await G(`(()=>{tod=sleepTod65(((22+18)%24)/24);openSleep65('bed',{wakes16:true});SLEEP65.hours=8;return startSleep65()||'refused'})()`);assert.equal(bed,true);
      await until('HH.whoWakes16.asking');await wait(900);await pad.press(page,pad.B);
      for(let i=0;i<300;i++)if(await G(`(()=>{const t=performance.now();while(SLEEP65.phase==='running'&&performance.now()-t<250){const e=SLEEP65.elapsed;sleepStep65(.1);if(SLEEP65.elapsed===e)break}return SLEEP65.phase!=='running'})()`))break;
      await until('!!HH.twoSteps16.state()',60000);let s=await S();assert.equal(s.beat,'bar16','she did not wake on the night that was due');
      await wait(1200);await shot('01-the-bar');
      await down(2,true);await see(s=>s.part!=='',20000);await down(2,false);await see(s=>s.part==='walk');mark('the bar is off');
      await fast(2);
      s=await walk(s=>s.part==='best',150000,.86);assert.equal(s?.part,'best','the walk did not get to the shore '+JSON.stringify(s)?.slice(0,200));
      await shot('02-the-shore');await wait(1300);await pad.press(page,pad.X);mark('asked how far');
      s=await walk(s=>s.beat==='stone16',150000,.86);assert.equal(s.beat,'stone16');mark('her foot is caught');
      await see(s=>s.prompt||s.age>10,40000);await walk(s=>Math.hypot(s.P[0]-s.S[0],s.P[2]-s.S[1])<2,20000,.6,s=>s.S);await wait(500);await shot('03-her-foot');
      // Everything there is to try, one after another: hold X until it gives, or doesn't.
      const S0=await S();for(let k=1;k<=5;k++){
        const ok=await see(s=>s.beat!=='stone16'||s.used.length>=k||s.prompt,40000);if(ok.beat!=='stone16')break;
        await down(2,true);await see(s=>s.beat!=='stone16'||s.used.length>=k,45000);await down(2,false);
        if(k===3)await shot('04-the-pole')}
      s=await see(s=>s.beat==='choice16',90000);assert(s.used.length>=3,'only tried '+s.used);assert(s.sea>S0.sea,'the water did not rise');mark('tried',s.used.join(),'sea',s.sea.toFixed(2));
      await see(s=>s.open,90000);await wait(700);await shot('05-tavi-wont-go');
      await walk(s=>Math.hypot(s.P[0]-s.tavi[0],s.P[2]-s.tavi[2])<1.6,15000,.5,s=>[s.tavi[0],s.tavi[2]]);
      await down(3,true);await see(s=>s.beat==='carry16',40000);await down(3,false);await fast(1);mark('hit her');await wait(900);await shot('06-carrying-her');
      s=await walk(s=>!s,240000,.85);mark('home');
      await page.waitForFunction(()=>/Where is the other one/.test(document.querySelector('#lisunaNight')?.innerText||''),null,{timeout:60000});await shot('07-two-bowls');
      await pick('^Tell him what');await pick('^Wait');await pick('^Go in');
      await until('!HH.whoWakes16.awake',60000);
      const t=await T();mark(JSON.stringify({said:t.said,tried:t.tried,used:s?.used,name:t.name,far:t.far,falls:t.falls}));
      assert.equal(t.carried,true);assert.equal(t.said,'truth');assert.equal(t.tried,true);assert.equal(t.far,true);assert(t.known&&t.fetch===t.day+1);
      assert.deepEqual(t.bodies.map(b=>[b.key,b.st]),[['hesa','lies']]);
      assert.equal(await G(`villagers().filter(e=>e.v.name==='Tavi'&&!e.dead).length`),1,'Tavi is not home');
      assert.equal(await G(`villagers().filter(e=>/Hesa|Juana/.test(e.v.name)&&!e.dead).length`),0,'Hesa is alive');
      assert.equal(await G('running&&!paused&&!inMenu'),true);
    }
    if(part==='left'){
      // From the choice, with one try behind her: she walks away.
      await G(`(()=>{${clear}dayCount=12;CAMP70.twoSteps16=null;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:6};HH.whoWakes16.stage();const L=CAMP70.wakes16.live;L.leg='choice16';L.story.steps16=Object.assign(HH.twoSteps16.fresh(),{used:['pull'],open:1});HH.whoWakes16.enter()})()`);
      await until('!!HH.twoSteps16.state()',60000);await wait(1500);await fast(2);
      let s=await walk(s=>s.beat==='left16',60000,.9);assert.equal(s?.beat,'left16','walking away did not leave them');mark('left them');
      await walk(s=>!s,240000,.9);
      await page.waitForFunction(()=>/Two bowls/.test(document.querySelector('#lisunaNight')?.innerText||''),null,{timeout:60000});await shot('08-two-bowls-alone');
      await pick('^Lie to him');await pick('^Wait');await pick('^Go in');await until('!HH.whoWakes16.awake',60000);
      let t=await T();assert.equal(t.believes,true);assert.deepEqual(t.bodies.map(b=>b.st),['lies','lies']);mark('lied; both on the ledge');
      // Nobody picks them up. Mateo's days go by.
      const seen=[];for(let d=1;d<=3;d++)seen.push(await pass(1));mark(JSON.stringify(seen));
      const order=['fresh','bloat','active','advanced','remains','leather'];
      assert(seen[2].length===2,'a body went away by itself');assert(order.indexOf(seen[2][0][1])>order.indexOf(seen[0][0][1]),'they did not decay');
      assert(seen[2].some(b=>b[2]),'nothing had eaten from them by the third day');
      const p0=await J('props.filter(p=>p.own16).map(p=>[p.own16,+p.cx.toFixed(1),+p.cz.toFixed(1),Math.round(p.add16)])');
      // Closed and opened again.
      await G('saveGame(false)');await wait(900);await title(false);await until('running&&!!CAMP70.twoSteps16',180000);await wait(1500);await G(`(()=>{${clear}HH.stepsAfter16.daily()})()`);
      const p1=await J('props.filter(p=>p.own16).map(p=>[p.own16,+p.cx.toFixed(1),+p.cz.toFixed(1),Math.round(p.add16)])');assert.deepEqual(p1.map(q=>q.slice(0,3)),p0.map(q=>q.slice(0,3)),'the bodies moved over a reload');assert(p1.every((q,i)=>q[3]>=p0[i][3]&&q[3]-p0[i][3]<=2),'their decay changed over a reload '+JSON.stringify([p0,p1]));   // the clock runs on a little while it loads
      assert(await G(`props.filter(p=>p.own16).every(p=>p.mission16)`),'the rule was lost in the save');mark('reloaded: still there');
      const ledge=await J('CAMP70.goatCliffs16.stone'),L={x:ledge[0],z:ledge[2]};
      await wake(12);await at(L,-4.2,-2.2);await wait(1500);await shot('09-the-third-day');
      await at(L,-1.9,-1.3);await wait(500);await use();assert(/I sit down|I sit until/.test(await text()),'could not sit by them');await pick('^Go back up');
      // Soren, at the last trees, with two bowls.
      await hour(18.2);const tr=(await J('HH.stepsAfter16.state()')).trees;await at(tr,.9,1.2);await wait(700);await use();
      const q=await pick('left them on the rocks');assert(/Hesa counts the steps/.test(q));assert(/How many days/.test(await text()));
      await pick('^“Four');assert(/eating the barley/.test(await text()));await shot('10-how-many-days');await pick('know');
      t=await T();assert.equal(t.how,'late');assert.equal(t.fetch,(await G('dayCount'))+1);mark('told him on day',t.lateDays);
      // The next low water: five of them, and Lisuna.
      await G('dayCount++');await G('HH.stepsAfter16.daily(8)');await G('HH.stepsAfter16.prep().after16={}');
      const low=await G('HH.stepsAfter16.lowWater(dayCount)');
      await G(`(()=>{const T=CAMP70.twoSteps16;T.fetch=dayCount})()`);await page.evaluate(()=>0);
      t=await T();assert.equal(t.bodies.length,2);mark('low water at',low);assert(low>=7.5&&low<=17.5);
    }
    if(part==='again'){
      await G(`(()=>{${clear}dayCount=12;CAMP70.twoSteps16=null;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:6};HH.whoWakes16.stage();const L=CAMP70.wakes16.live;L.leg='choice16';L.story.steps16=Object.assign(HH.twoSteps16.fresh(),{used:['pull','pack'],open:1});HH.whoWakes16.enter()})()`);
      await until('!!HH.twoSteps16.state()',60000);await wait(1200);await fast(6);
      await page.waitForFunction(()=>/Mission failed/.test(document.querySelector('#lisunaNight')?.innerText||''),null,{timeout:60000});mark('stood there too long:',(await text()).replace(/\n+/g,' ').slice(0,120));
      assert.equal(await G('!!CAMP70.twoSteps16'),false,'a failed night was kept');
      await pick('^Go back');await until('!!HH.twoSteps16.state()',60000);let s=await S();assert.equal(s.beat,'choice16','going back did not return to the choice');await wait(1200);
      const near=()=>walk(s=>Math.hypot(s.P[0]-s.tavi[0],s.P[2]-s.tavi[2])<1.6,20000,.5,s=>[s.tavi[0],s.tavi[2]]);
      s=await walk(s=>s.beat==='left16',60000,.9);assert.equal(s.beat,'left16');
      // Turn round, and go back down to them.
      for(let i=0;i<400;i++){s=await S();if(!s||s.beat!=='left16')break;
        const t=await G(`(()=>{const d=c117Yaw(${s.S[0]}-P.x,${s.S[1]}-P.z)-P.yaw;return Math.atan2(Math.sin(d),Math.cos(d))})()`);
        await pad.axis(page,2,Math.abs(t)<.05?0:-Math.sign(t)*Math.min(1,.16+Math.abs(t)*1.5));await pad.axis(page,1,Math.abs(t)>1.15?0:-.8);await wait(90)}
      await pad.axis(page,1,0);await pad.axis(page,2,0);assert.equal(s?.beat,'choice16','she could not turn back');assert.equal(s.R.turnedBack,true);mark('turned back');
      await near();await see(s=>s.prompt&&!s.line&&!s.queue,30000);await pad.press(page,pad.X);await see(s=>s.R.pleas>=1,8000);mark('pleaded');
      await near();await down(3,true);await see(s=>s.beat==='carry16',40000);await down(3,false);await fast(1);
      s=await walk(s=>!s||s.waking===2&&s.prompt,120000,.8);assert.equal(s?.waking,2,'she never woke on the way');mark('she wakes on her back');
      await pad.press(page,pad.Y);await see(s=>s.ground,8000);await wait(600);await pad.press(page,pad.X);await see(s=>!s.ground,8000);mark('put down, picked up');
      await walk(s=>!s,240000,.8);
      await page.waitForFunction(()=>/Where is the other one/.test(document.querySelector('#lisunaNight')?.innerText||''),null,{timeout:60000});
      await pick('^Say nothing');assert(/She told her to hit me/.test(await text()),'Tavi did not answer for her');await pick('^Wait');await pick('^Go in');await until('!HH.whoWakes16.awake',60000);
      const t=await T();mark(JSON.stringify({said:t.said,pleas:t.pleas,putDown:t.putDown,turnedBack:t.turnedBack,known:t.known}));
      assert.equal(t.putDown,1);assert.equal(t.turnedBack,true);assert(t.pleas>=1);assert(t.known,'the family was not told');
    }
    if(part==='tavi'){
      // Carried home, tried, told the truth: she saw Lisuna's hands. She says it once.
      await after({carriedTavi:true,said:'truth',used:['dig','pole'],handsTorn:3,poleLeft:true},1);await wake(9.5);
      const st=await J('HH.stepsAfter16.state()'),q=st.seat;assert(q,'Tavi has nowhere to sit');
      const by=()=>at(q,1.7*Math.cos(q.a)-1.2*Math.sin(q.a),-1.7*Math.sin(q.a)-1.2*Math.cos(q.a));
      await by();await wait(700);await use();assert(/I saw your hands/.test(await text()));await shot('11-i-saw-your-hands');await pick('^Leave her be');
      // The same day, at low water, she goes down with them.
      await hour(st.low);const S0=st.S;await at(S0,-4.2,-2.6);await page.waitForFunction(()=>/end of the rope/.test(document.querySelector('#lisunaNight')?.innerText||''),null,{timeout:20000});
      await shot('12-low-water');await pick('^Pull');await shot('13-her-cloak');await pick('…');
      assert(/It took five of us/.test(await text()),'Ivo said nothing');await pick('^Go home');
      let t=await T();assert.equal(t.buried,'family');assert.equal(t.bodies[0].st,'family');assert.equal(await G('props.some(p=>p.own16)'),false,'her body is still on the ledge');mark('fetched at',st.low);
      await G('dayCount=CAMP70.twoSteps16.day+3');await hour(10);await by();await wait(700);await use();assert(/I wasn’t deaf/.test(await text()));await pick('^Leave her be');
      await G('dayCount=CAMP70.twoSteps16.day+41');await by();await wait(1500);await use();assert(/She doesn’t stop/.test(await text()),'she never forgives her: '+await text());await shot('14-the-tune');await pick('^Leave her be');
    }
    assert.equal(await G('HH.stepsAfter16.STATS.err'),'');assert.deepEqual(errors,[]);mark('PASS',part);return true;
  }catch(e){console.error('FAIL',part,e);if(errors.length)console.error('PAGE',errors.slice(0,4));try{console.error('STATE',await dump())}catch(_){}return false}
  finally{await browser.close()}
}
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let ok=true;
  for(const p of PARTS)ok=await run(p)&&ok;
  clearTimeout(kill);server.close();console.log(ok?'PASS two steps out':'FAIL two steps out');process.exit(ok?0:1);
})();
