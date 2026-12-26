// How long Lisuna's hair is, and what it is cut for (055zzz7f, HAIRLEN16), played on the virtual Xbox pad.
//   views    night menu, blade at the nape and a held cut on a portrait phone.
//   yes      a settler dies: nothing. A neighbour dies: nothing, until she knows. Then somebody is at her door with a blade:
//            yes, how far, the cut on the stick and the trigger, where it goes. It is shorter, and they say so.
//   no       "He's still mine.", "He wasn't my family.", nothing at all, the blade handed back, not yet; and changing her mind before the burying.
//   who      who asks: a partner, somebody of her people when only a settler is left in the house; her own mother; a real sale; somebody turned Pale that nobody saw.
//   grave    where the hair goes when the lost one lies under stones at Himal, a day after and weeks after.
//   days     it grows with the days and stops at 165; every style keeps the length; no loss, no blade.
//   saves    going back to a save made before the cut takes the cut back. Old saves load, whatever she was wearing, and count from the day they load.
//   twice    two later days with a loss between them, then the night on the rocks: closed and opened, nothing she did is undone.
//   unfound  the third morning, Aulinai not found: no question, and not a word anywhere about blades or hair.
//   found    she was found: her mother asks. No.
//   strand   her mother asks. Yes, and where the hair goes; nothing of it for Mateo till that morning comes round for him. sat, leaves: the same for the other ways she left her.
//   others   a relative who knows wears it short, once; Hesa's family; what Mateo says.
// Run from the repository root: CHROMIUM_PATH=/opt/pw-browsers/chromium PART=yes node tests/hair-length.cjs
// HAIR_SAVE=/some/file.json keeps the save made on her first morning, so the other parts don't have to land again.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/hair-length',KEEP=process.env.HAIR_SAVE||'';fs.mkdirSync(OUT,{recursive:true});
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)});
});
const T0=Date.now(),mark=(...n)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...n);
const PARTS=(process.env.PART||'yes,no,who,grave,days,saves,twice,unfound,found,strand,sat,leaves,others').split(','),kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},+(process.env.LIMIT||540000)*PARTS.length);
const AULINAI=['unfound','found','strand','sat','leaves'];let kept=null;
async function run(part){
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];let page;
  try{
    if(!kept&&KEEP&&fs.existsSync(KEEP))kept=JSON.parse(fs.readFileSync(KEEP,'utf8'));
    // The server's port changes, so the save goes back in by hand.
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(k=>{
      window.__HH_TEST=1;window.__seed=905357006;
      if(k&&!sessionStorage.getItem('put16')){sessionStorage.setItem('put16','1');for(const n in k)localStorage.setItem(n,k[n])}
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    },AULINAI.includes(part)?null:kept);
    page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.stack||e.message));
    const G=c=>page.evaluate(s=>__fix111.ev(s),c),url='http://127.0.0.1:'+server.address().port+'/index.html?qa',wait=ms=>page.waitForTimeout(ms);
    const until=(c,ms=30000)=>page.waitForFunction(s=>window.__fix111&&__fix111.ev(s),c,{timeout:ms});
    const paint=async()=>{await page.evaluate(()=>{window.__paint=true});await page.waitForFunction(()=>!window.__paint,null,{timeout:170000})};   // the first one sends the whole island to a software card
    // Twice: the first picture sends for the hair, the next ones wear it.
    const shot=async(n,hair=true)=>{await paint();if(hair)await page.waitForFunction(()=>__fix111.ev('[...STRAND16.sets.values()].filter(e=>e.name.startsWith("lisuna")).every(e=>e.state!==0)'),null,{timeout:12000}).catch(async()=>mark('hair did not come for',n,JSON.stringify(await G('[...STRAND16.sets.values()].map(e=>[e.name,e.f,e.state])'))));
      for(let i=0;i<2;i++){await paint();await wait(80)}await page.screenshot({path:`${OUT}/${n}.png`,timeout:120000})};
    const text=()=>page.evaluate(()=>{const a=document.querySelector('#lisunaNight article');return a&&a.offsetParent?a.innerText:''});
    const buttons=()=>page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].filter(b=>b.offsetParent).map(b=>b.textContent));
    const see=(re,ms=20000)=>page.waitForFunction(s=>{const a=document.querySelector('#lisunaNight article');return !!(a&&a.offsetParent)&&new RegExp(s).test(a.innerText)},re,{timeout:ms}).catch(async()=>{throw new Error('never saw '+re+' in: '+await text())});
    // Choose with the pad: down to the row, then A.
    const pick=async re=>{const all=await buttons(),i=all.findIndex(b=>new RegExp(re).test(b));assert(i>=0,'no choice '+re+' in '+JSON.stringify(all));
      for(let k=0;k<12;k++){const at=await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].findIndex(b=>b===document.activeElement||b.classList.contains('on')||b.getAttribute('aria-current')==='true'));if(at===i||at<0)break;await pad.press(page,at<i?pad.DOWN:pad.UP);await wait(90)}
      const before=await text();await pad.press(page,pad.A);for(let k=0;k<30&&await text()===before;k++)await wait(80);await wait(120)};
    const clear=`try{endStoryScene69(false)}catch(_){}CINE84.on=false;closePanel();paused=inMenu=false;sleepThreat65=()=>null;AMBX.cd=1e9;P.hp=100;P.hunger=P.thirst=85;P.energy=30;S.dayLen=8;`;
    const load=async()=>{await page.goto(url,{timeout:120000});await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000})};
    const ff=async()=>{for(let i=0;i<300;i++)if(await G(`(()=>{const t=performance.now();while(SLEEP65.phase==='running'&&performance.now()-t<250){const e=SLEEP65.elapsed;sleepStep65(.1);if(SLEEP65.elapsed===e)break}return SLEEP65.phase!=='running'||HH.whoWakes16.asking})()`))break;else await wait(30)};
    const sleep=async(button=pad.B)=>{await G(`(()=>{${clear}tod=sleepTod65((22+18)%24/24);openSleep65('bed',{wakes16:true});SLEEP65.hours=8;return startSleep65()})()`);await until('HH.whoWakes16.asking');await wait(700);await pad.press(page,button);await wait(300);await ff()};
    const awake=()=>until('running&&HH.whoWakes16.awake&&HH.islandNight.active',180000);
    const settle=async()=>{await G('sleepThreat65=()=>null;P.hunger=P.thirst=90;AMBX.cd=1e9');await wait(1200)};
    const resume=async()=>{await pad.choose(page,'Continue','#screen');await wait(900);if(await page.evaluate(()=>/Your worlds/.test(document.querySelector('#screen')?.innerText||'')))await pad.choose(page,'^Play','#screen')};
    const done=async()=>{const err=await G('HH.hairLen16.err');assert.equal(err,null,err);assert.equal(await G('HAIRSET16.err'),null);assert.equal(await G('STRAND16.err'),null);assert.deepEqual(errors,[]);mark('PASS',part);return true};
    // Her first morning inside Mateo's story, day 8.
    await load();
    if(AULINAI.includes(part)){await aulinai({part,page,G,H:c=>G('HH.hairLen16.'+c),wait,until,text,buttons,see,pick,shot,load});return await done()}
    if(!kept){
      await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.asMateo(page);await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^Yes','#screen');
      await until('running&&!!LISUNA_HOME.entity()',180000);await wait(1500);await G(`(()=>{${clear}})()`);await until('P.onGround!==false&&!P.inWater');
      await G('dayCount=7');await sleep();await awake();await settle();await G('saveGame(false)');
      kept=await page.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});if(KEEP)fs.writeFileSync(KEEP,JSON.stringify(kept));mark(part,'landed, and she wakes');
    }else{await resume();await awake();await settle();mark(part,'she wakes, day '+await G('dayCount'))}
    await G('S.camera63="third"');
    const H=c=>G('HH.hairLen16.'+c),R=()=>H('record()'),cm=()=>H('cm()'),hour=h=>G(`(()=>{const f=((${h}-6)/24%1+1)%1,p=CAMP70&&HH.hairLen16.prep();p.tod=f<.5?f*1.2:.6+(f-.5)*.8})()`);
    const to=async q=>{await G(`(()=>{P.x=${q.x};P.z=${q.z};P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0})()`);await wait(300)};
    const door=async(a=1.2)=>{const s=await H('state()');await to({x:s.at.x+a,z:s.at.z+.3});await G(`(()=>{P.yaw=Math.atan2(-(${s.at.x}-P.x),-(${s.at.z}-P.z));P.pitch=0})()`);return s};
    const card=async()=>{for(let i=0;i<8&&!await text();i++){await pad.press(page,pad.DOWN);for(let k=0;k<12&&!await text();k++)await wait(150)}await see('A moment to myself')},walking=()=>page.waitForFunction(()=>!document.querySelector('#lisunaNight article')?.offsetParent,null,{timeout:20000});
    const hint=async(re,ms=15000)=>{for(let t=0;t<ms;t+=250){const s=await page.evaluate(()=>document.querySelector('#obj837')?.innerText||'')+'\n'+await H('line()');if(new RegExp(re).test(s))return true;await wait(250)}return false};
    const die=async(n,o='')=>{const r=await die0(n,o);assert.equal(r,true,n+': '+r);return r},die0=(n,o)=>G(`(()=>{const e=villagers().find(v=>v.v.name===${JSON.stringify(n)});if(!e)return 'nobody called '+${JSON.stringify(n)};const q=HH.hairLen16.state()?.home||P;let b=null;for(let r=46;r<74&&!b;r+=3)for(let i=0;i<24&&!b;i++){const x=Math.floor(q.x+Math.sin(i*.262)*r),z=Math.floor(q.z+Math.cos(i*.262)*r);if(x<6||z<6||x>SX-6||z>SZ-6)continue;const y=groundY(x,z)+1;if(y>SEA+2&&Math.abs(y-q.y)<7&&standOK(x,y,z)&&Math.abs(groundY(x+1,z)+1-y)<1&&Math.abs(groundY(x,z+1)+1-y)<1&&Math.hypot(x-P.x,z-P.z)>42)b={x,y,z}}if(!b)return 'nowhere to die';e.x=b.x+.5;e.z=b.z+.5;e.y=b.y+.02;${o};villagerDies(e);return e.dead||'still standing'})()`);
    // She knows; and so, unless `alone`, does everybody in that person's family.
    const learn=(n,alone=false)=>G(`(()=>{const l=HH.hairLen16.record().losses.find(l=>l.full===${JSON.stringify(n)});if(!l)return 'no loss';const r=!!HH.know112.learn('orig.lisuna',l.k,'dead','saw',{});if(!${alone})for(const k of l.kin)HH.know112.learn(k,l.k,'dead','saw',{});return r})()`);
    const saw=()=>G('HAIRLEN16.saw()');
    // The cut, on the pad. where: how the stick is held first, and for how long.
    const cut=async(where=null)=>{await until('HAIRLEN16.saw&&HAIRLEN16.saw().live');await wait(700);if(where){await pad.axis(page,1,where[0]);await wait(where[1]);await pad.axis(page,1,0)}
      const s=await saw();await page.evaluate(()=>__padDown(7,true));return s};
    // She's beside the hand, once the body has been drawn.
    const kneels=async()=>{for(let i=0;i<20&&!await H('record().cuts.at(-1).r!=null||HH.hairLen16.record().cuts.at(-1).where!=="body"');i++)await paint();return (await H('record().cuts.at(-1).r'))!=null};
    const letGo=()=>page.evaluate(()=>__padDown(7,false));

    // Up to the question at the door, on an evening when somebody is owed one.
    const ask=async()=>{await hour(17.7);let st;for(let i=0;i<40;i++){await wait(500);st=await H('state()');if(st.asker)break}assert(st.asker,'nobody came: '+JSON.stringify(st));await door();for(let i=0;i<40&&!await hint('Y / E',250);i++);await pad.press(page,pad.Y);await see('Will you');return st};
    // Y held: the cut, without the sawing.
    const skip=async()=>{await until('HAIRLEN16.saw&&HAIRLEN16.saw().live');await wait(700);await page.evaluate(()=>__padDown(3,true));await until('!HAIRLEN16.saw().live',20000);await page.evaluate(()=>__padDown(3,false));await wait(300)};
    const flat=t=>t.replace(/\n+/g,' | '),near=async(n,ms=40000)=>{const f=n.split(' ')[0]+' · “';for(let t=0;t<ms;t+=350){await G(`(()=>{const e=villagers().find(v=>v.v.name==='${n}');if(!e)return;e.hidden=false;e.x=P.x+1.9;e.z=P.z;e.y=P.y;e.v.sleeping=false;P.yaw=-Math.PI/2;P.pitch=0})()`);
      const l=await page.evaluate(f=>{const q=(window.__lines||[]).find(l=>!l.used&&l.t.startsWith(f));if(q)q.used=true;return q&&q.t},f);if(l)return l;await wait(350)}return ''};
    await page.evaluate(()=>{window.__lines=[];setInterval(()=>{try{const t=__fix111.ev('HH.hairLen16.line&&HH.hairLen16.line()||""');const L=window.__lines;if(t&&t!==(L[L.length-1]||{}).t)L.push({t})}catch(_){}},200)});

    if(part==='views'){
      // Exercise both camera setups through the choices, including backing out before a stroke.
      await hour(22);await card();await pick('^My hair');await shot('night-menu');
      assert((await H('seeing()')).on);await pick('^Leave it\\.');if(await text())await pick('Keep walking');await walking();
      await hour(12);await die('Nessa Clay');await wait(500);await learn('Nessa Clay');await ask();
      await pick('^“Yes');await see('How far');await pick('All of it');await pick('by myself');
      await until('HAIRLEN16.saw().live');await wait(1100);await shot('neck-alone');
      assert.equal((await saw()).s,0);await pad.press(page,pad.B);await see('How far');
      await page.setViewportSize({width:390,height:844});await pick('shoulders');await pick('Hold the end');
      await until('HAIRLEN16.saw().live');await wait(900);await shot('portrait-pair');
      await page.evaluate(()=>__padDown(7,true));await until('HAIRLEN16.saw().n>=11');await letGo();
      await shot('portrait-last-strokes');assert.match(await text(),/It never is/);
      assert.equal(await G('HANK16.err'),null);await skip();return await done();
    }
    if(part==='yes'){
      assert.equal(+(await cm()).toFixed(2),61.22,'fifty-eight centimetres on the first day, and seven days of growing');
      // Nobody is lost: no blade.
      await card();await pick('^My hair');let t=await text();assert(/middle of my back/.test(t),t);assert(/for the heat/.test(t),'no word on why there is no blade');assert(!(await buttons()).some(b=>/blade/.test(b)),'a blade with nobody lost');await shot('01-my-hair-no-loss');
      // The picture is hers: close, her face above the words and clear of the rows; the right stick goes round her; and it ends with the page.
      const lens=()=>H('seeing()'),face=()=>page.evaluate(()=>{const q=__fix111.ev('(()=>{const e=HANK16.eye,M=mVP,f=y=>{const w=M[3]*e.x+M[7]*y+M[11]*e.z+M[15];return [(M[0]*e.x+M[4]*y+M[8]*e.z+M[12])/w*.5+.5,.5-(M[1]*e.x+M[5]*y+M[9]*e.z+M[13])/w*.5]};return {top:f(e.y),chin:f(e.y-.19)}})()');const r=s=>{const b=document.querySelector('#lisunaNight '+s).getBoundingClientRect();return {l:b.left/innerWidth,t:b.top/innerHeight}};return {...q,words:r('h2'),rows:r('nav button')}});
      const l0=await lens(),f0=await face();mark('the lens',JSON.stringify(l0));mark('her face',JSON.stringify(f0));assert(l0.on&&l0.far<1.5,'the picture of her hair is still taken from far off');assert(f0.top[1]>.01&&f0.top[1]<.2,'the top of her head: '+f0.top[1]);assert(f0.chin[1]<f0.words.t,'her face is under the words');assert(f0.chin[1]-f0.top[1]>.15,'she is small in it');assert(f0.top[0]>.25&&f0.top[0]<f0.rows.l,'she is not in the middle of it: '+f0.top[0]);
      await pad.axis(page,2,1);for(let i=0;i<12&&(await lens()).turn-l0.turn<=.2;i++)await paint();/* this test only draws when asked, and the lens moves as it is drawn */await pad.axis(page,2,0);const l1=await lens();assert(l1.turn-l0.turn>.2,'the right stick does not turn it: '+l1.turn);
      await pick('^One braid\\.');await wait(500);for(let i=0,was=9;i<40;i++){await paint();const a=(await lens()).side;if(Math.abs(a-was)<.004)break;was=a}await shot('01b-my-hair-one-braid');const l2=await lens(),f2=await face();assert(Math.abs(l2.side)>1.6,'a braid down her back, seen from the front: '+l2.side);assert(f2.top[1]>.01&&f2.top[1]<.2&&f2.chin[1]<f2.words.t,'her face, from behind: '+JSON.stringify(f2));await pick('^Leave it down');
      await pick('^Leave it\\.');assert.equal((await H('seeing()')).on,false,'the lens stays after the page');mark('menu: no blade');if(await text())await pick('Keep walking');await walking();
      // A settler dies in front of her.
      const settler=await G(`(()=>{const e=villagers().find(e=>!e.dead&&!e.v.native63);if(!e)return null;e.x=P.x+3;e.z=P.z;villagerDies(e);return e.v.name})()`);await wait(1500);assert(settler);await until(`!villagers().some(e=>e.v.name===${JSON.stringify(settler)}&&!e.dead)`,20000);assert.equal((await R()).losses.length,0,'a settler opened a question: '+settler);mark('a settler dies: nothing ('+settler+')');
      // A neighbour dies out of sight. She doesn't know.
      assert.equal(await die('Nessa Clay'),true);await wait(500);let r=await R();assert.equal(r.losses.length,1);assert.equal(r.losses[0].know,0);assert.equal(await H('owed()'),null,'she was offered a blade for someone she doesn’t know is dead');
      await card();await pick('^My hair');assert(!/Nessa/.test(await text()),'the menu gave it away');await pick('^Leave it\\.');if(await text())await pick('Keep walking');await walking();mark('a neighbour dies, she doesn’t know: nothing');
      assert.equal(await learn('Nessa Clay',true),true);r=await R();assert.equal(r.losses[0].know,8);mark('she knows; kin',JSON.stringify(r.losses[0].kin));
      assert.equal(await H('due(18)'),null,'somebody asks her who can’t know yet');await learn('Nessa Clay');assert.equal((await H('due(18)'))?.n,'Nessa');mark('her family hears of it too: one of them will come');
      // The same evening somebody is outside the door.
      await hour(17.7);await wait(700);await door(9);await wait(900);assert(await hint('outside our door'),'nobody waited for her: '+await H('line()'));mark(await H('line()'));await door(2.4);await wait(400);await shot('02-at-the-door',false);await door();
      assert(await hint('Y / E'),'no prompt at the door');await pad.press(page,pad.Y);await see('Will you');await shot('03-the-question');t=await text();mark(flat(t).slice(0,260));
      assert.deepEqual(await buttons(),['“Yes.”','“No.”','“Not yet.”']);await pick('^“Yes');await see('How far');assert.deepEqual(await buttons(),['To my shoulders.','To my jaw.','All of it.','Give it back.']);
      await pick('shoulders');await see('I’ll hold it');await pick('Hold the end');
      // The stick finds the place; the trigger cuts, and only while it is held.
      await until('HAIRLEN16.saw().live');await wait(700);const s0=(await saw()).s;await pad.axis(page,1,-1);await wait(500);await pad.axis(page,1,0);await wait(200);const s1=(await saw()).s;assert(s1<s0,'the stick does nothing: '+s0+' '+s1);await pad.axis(page,1,1);await wait(400);await pad.axis(page,1,0);await wait(200);const s2=await saw();assert(s2.s>s1);await shot('04-where');mark('the stick',s0,s1,s2.s,s2.cm+' cm',s2.words);
      await page.evaluate(()=>__padDown(7,true));await until('HAIRLEN16.saw().n>=6',30000);await letGo();await wait(200);const held=(await saw()).n;await shot('05-the-cut');{const d=await G('HANK16.draws');await paint();const h=await G('({shown:HANK16.shown,draws:HANK16.draws,err:HANK16.err})');h.draws-=d;assert.equal(h.err,null,h.err);assert(h.shown===1&&h.draws>0&&h.draws<=3,'the handful: '+JSON.stringify(h));mark('the handful',JSON.stringify(h))}t=await text();assert(/sharp enough/.test(t),t);assert.equal((await saw()).n,held,'it cuts by itself');
      await pad.axis(page,1,-1);await wait(400);await pad.axis(page,1,0);assert.equal((await saw()).s,s2.s,'the place moves after the first stroke');
      await page.evaluate(()=>__padDown(7,true));await see('neck’s cold|more of it',40000);await letGo();const now=await cm();mark('cut to',now);assert.equal(now,s2.cm);assert(now<45);await shot('06-in-her-lap');assert.equal(await G('HANK16.shown'),1,'nothing in her lap');
      await pick('…');await see('stays together');const w=await buttons();mark(JSON.stringify(w));await pick('Leave it with|burying|grave');t=await text();mark(flat(t));assert(await kneels(),'she never got to the hand');await shot('07-where-it-goes');await pick('^Go back|…');await walking();
      r=await R();assert.equal(r.losses[0].st,'cut');assert.equal(r.cuts.length,1);assert(r.cuts[0].where);assert.equal(await H('owed()'),null);assert.deepEqual(r.op.willa,[2,1,1]);
      await card();await pick('^My hair');t=await text();assert(!(await buttons()).some(b=>/blade/.test(b)),'one loss, two cuts');assert(!/heat|shelf/.test(t),'the day she cut it, the page still talks about the weather: '+t);mark('after:',flat(t).slice(0,200));await shot('08-my-hair-after');await pick('^Leave it\\.');if(await text())await pick('Keep walking');await walking();
      // They see it.
      // Willa asked her, and held the end: it is no news to her. Kellan wasn't there. Ivo and Toma lived with Nessa.
      const say=(await R()).losses[0].asker;assert.equal(say,'orig.willa-reed');
      for(const [n,re] of [['Kellan Fen',/The middle of your back/],['Willa Reed',/even\. I looked/]]){const line=await near(n);mark(n,'·',line);assert(re.test(line),n+': '+line);if(n[0]==='W')await shot('09-they-notice');await wait(10000)}
      {const kin=await G(`(()=>{const e=villagers().find(v=>v.v.name==='Toma Fen');return HH.hairLen16.remark(e,'orig.toma-fen')})()`);assert(/neck|hair/.test(kin.t)&&/hand/.test(kin.t),'one of the family takes it for news: '+kin.t);mark('Toma, who lived with her:',kin.t);
      const nessa=await G(`(()=>{const l=HH.hairLen16.record().losses[0],e=villagers().find(v=>v.v.name==='Soren Moss');return HH.hairLen16.remark(e,'orig.soren-moss').t})()`);mark('Soren:',nessa);assert(!/’(ll|t|s|ve)\b/.test(nessa.replace(/“|”/g,'')),'Soren shortens his words: '+nessa)}
      // The evening after, a place at the fire.
      await hour(20.5);await door();await card();await pick('Go home and sleep');await see('space',20000);await shot('10-a-place-at-the-fire');mark(flat(await text()).slice(0,160));await pick('^Sit down');await walking();
      // The next day, an hour of work next to one of the family.
      await H('edit(r=>{for(const l of r.losses){l.day--;l.know--;l.told--}for(const c of r.cuts)c.day--;for(const k in r.seen)r.seen[k]--})');await hour(11);await wait(500);const warm=(await R()).op.willa.slice();
      for(let i=0;i<20&&!await hint('Work next to Willa',250);i++)await G(`(()=>{const q=HH.hairLen16.state().at,e=villagers().find(v=>v.v.name==='Willa Reed');P.x=q.x+1.2;P.z=q.z;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;e.x=q.x;e.z=q.z;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.02;e.hidden=false;e.v.sleeping=false})()`);
      assert(await hint('Work next to Willa'),'nothing to do next to her');await pad.press(page,pad.Y);await see('heavy end');await shot('11-work');mark(flat(await text()));await pick('^Stay an hour');await walking();r=await R();assert(r.op.willa[0]>warm[0]&&r.op.willa[1]>warm[1],'the work mended nothing');assert.equal(await hint('Work next to Willa',600),false,'twice in one day');mark('an hour of work: warmth and trust',warm.slice(0,2),'to',r.op.willa.slice(0,2));
      let said=await near('Amara Vale',30000);assert(/Not by the food/.test(said),'Amara: '+said);await H('edit(r=>{r.cuts[0].day--;for(const k in r.seen)r.seen[k]--})');said=await near('Amara Vale',40000);assert(/never cut mine/.test(said),'nothing more on another day: '+said);mark('Amara, another day:',said);
    }
    if(part==='no'){
      // "She's still mine.", to Willa, who kept a place for somebody herself.
      await die('Nessa Clay');await learn('Nessa Clay');const long=await cm();await ask();await pick('^“No');mark(flat(await text()));assert.deepEqual(await buttons(),['“She’s still mine.”','“She wasn’t my family.”','Say nothing.']);await shot('20-no');
      await pick('still mine');mark('mine:',flat(await text()));assert(/Then don’t/.test(await text()));await pick('…');await walking();let r=await R();assert.equal(r.losses[0].st,'kept');assert.equal(r.losses[0].ans,'mine');assert.deepEqual(r.op.willa,[1,1,0]);assert(await cm()>=long,'she said no and it was cut');
      mark('a cousin:',await near('Kellan Fen'));await wait(8000);
      // One question a day.
      await die('Lina Fen');await learn('Lina Fen');assert.equal(await H('due(18)'),null,'two questions in one evening');
      // The next evening: "She wasn't my family."
      const next=()=>H('edit(r=>{r.asked=0;r.sat=0;for(const l of r.losses){l.day--;l.know--;if(l.told)l.told--;if(l.again)l.again--}})');await next();
      const st=await ask(),who1=st.asker.replace('orig.','').split('-')[0],was=(await R()).op[who1]?.[0]||0;mark('asks for Lina:',st.asker);await pick('^“No');await pick('wasn’t my family');mark('not family:',flat(await text()));await pick('…');await walking();r=await R();const lina=r.losses.find(l=>l.n==='Lina');assert.equal(lina.ans,'notfamily');const cool=r.op[who1];assert(cool[0]<=was-3,'it cost nothing: '+was+' '+cool);
      const line=await near('Willa Reed',12000);mark('Willa ·',line);
      await hour(20.5);await door();await card();await pick('Go home and sleep');await see('space',20000);const gap=await text();mark(flat(gap));assert(/standing up/.test(gap));await shot('21-no-place-at-the-fire');await pick('Go home');await walking();
      // Not yet, and then nothing at all.
      await next();await die('Bram Vale');await learn('Bram Vale');await next();await G('HAIRSET16.wear("two-braids")');const s3=await ask();mark('asks for Bram:',s3.asker,flat(await text()).slice(0,200));
      // The blade can be handed back after a yes: that is "not yet", and her hair is as it was.
      await pick('^“Yes');await see('How far');assert.equal(await G('HAIRSET16.worn()'),'slick-braid');await pick('^Give it back');mark('handed back:',flat(await text()));assert(/Before the burying|once more/.test(await text()),await text());assert.equal(await G('HAIRSET16.worn()'),'two-braids','it wasn’t put back the way she wore it');await pick('…');await walking();assert.equal((await R()).losses.find(l=>l.n==='Bram').st,'later');assert.equal((await R()).cuts.length,0);assert.equal(await H('due(18)'),null);await G('HAIRSET16.wear(null)');
      for(let i=0;i<3;i++)await next();await ask();mark('again:',flat(await text()));assert.deepEqual(await buttons(),['“Yes.”','“No.”','Say nothing.']);await pick('Say nothing');mark('silent:',flat(await text()));await pick('…');await walking();
      // She can still change her mind while the ground is open.
      await hour(12);await card();await pick('^My hair');const b=(await buttons()).find(b=>/for the blade/.test(b));assert(b,'she cannot change her mind: '+JSON.stringify(await H('owed()')));await pick('for the blade');await see('Unwrap');mark('changing her mind:',flat(await text()));await pick('^Unwrap');await see('How far');const st0=(await R()).losses.map(l=>l.st).join();await pick('^Give it back');await walking();assert.equal((await R()).losses.map(l=>l.st).join(),st0,'she asked for it herself and gave it back, and that was taken for an answer');await card();await pick('^My hair');await pick('for the blade');await pick('^Unwrap');await see('How far');await pick('All of it');await pick('by myself');await shot('22-by-herself');await skip();await see('a little at a time');await pick('…');await shot('23-all-of-it');await pick('…');await see('stays together');mark(JSON.stringify(await buttons()));assert.equal(await cm(),1.5);
      if((await buttons()).some(b=>/^Leave it with/.test(b))){await pick('^Leave it with');mark(flat(await text()));await kneels();await shot('24-leave-it-with-her')}
    }
    if(part==='who'){
      // Kin is read from the island's own book. Asha's partner is Dara.
      const loss=n=>H('record()').then(r=>r.losses.find(l=>l.full===n)),asks=async n=>{const l=await loss(n);return G(`(()=>{const e=HH.hairLen16.askerOf(HH.hairLen16.lossOf(${JSON.stringify(l.k)}));return e&&e.v.name})()`)};
      await die('Asha Wren');await learn('Asha Wren');assert.equal(await asks('Asha Wren'),'Dara Wren');mark('Asha dies: Dara asks');
      let st=await ask();assert.equal(st.asker,'orig.dara-wren');mark(flat(await text()));await pick('^“Not yet');await pick('…');await walking();
      // Somebody whose house holds only a settler now: one of the old ones comes, not the settler.
      const mix=await G(`(()=>{const h=HH.hairLen16.state().home,mk=(n,dx,sex,native)=>{const e=spawnMob('villager',h.x+dx,groundY(Math.floor(h.x+dx),Math.floor(h.z+6))+1.02,h.z+6);initVillager(e);e.v.name=n;e.v.age=30;e.v.sex=sex;e.v.native63=native;return e};const a=mk('Kael Dune',4,'m',true),b=mk('Marta Ruiz',6,'f',false);a.v.home=b.v.home;a.v.spouse=b.v.name;b.v.spouse=a.v.name;return HH.hairLen16.kinOf(a)})()`);assert.deepEqual(mix,[],'a settler is counted among his people: '+mix);
      await die('Kael Dune');assert((await loss('Kael Dune')).kin.length===0);assert(['Willa Reed','Kellan Fen','Soren Moss'].includes(await asks('Kael Dune')),await asks('Kael Dune'));mark('only a settler left in the house:',await asks('Kael Dune'),'asks');
      // Her mother. Nobody says her name to her, and "she wasn't my family" isn't one of the answers.
      await die('Mira Vale');await learn('Mira Vale');await H('edit(r=>{r.asked=0;for(const l of r.losses)if(l.n!=="Ralena")l.know=0;else l.near=0})');st=await ask();let t=await text();mark('her mother dies:',st.asker,flat(t));assert(!/Ralena|Mira/.test(t),t);assert(/your mother|her\b/.test(t),t);await shot('25-for-her-mother');
      await pick('^“No');assert.deepEqual(await buttons(),['“She’s still mine.”','Say nothing.']);await pick('still mine');await pick('…');await walking();await H('edit(r=>{r.sat=0;for(const l of r.losses)if(l.told)l.told--})');await hour(20.5);await door();await card();t=await text();assert(!/Mother/.test(t),'her mother is dead and still minds the lamp: '+t);assert(/left the door for myself/.test(t),t);await pick('Go home and sleep');await see('space',20000);t=await text();mark(flat(t));assert(/Mother’s bowl/.test(t),t);await pick('^Sit down');await walking();
      // Sold, through the slaver's own hands. Nobody of hers sees it: she only knows that he is gone. Seen: she can know where.
      const sell=(n,seen)=>G(`(()=>{const e=villagers().find(v=>v.v.name===${JSON.stringify(n)});if(!e)return 'nobody';society72().slaver.here=true;const nd=nearDock72;nearDock72=()=>true;for(const o of villagers())if(o!==e)o.x+=300;const w=villagers().find(v=>v.v.name==='Kellan Fen');if(${seen}){w.x=P.x+2;w.z=P.z+1;w.y=P.y;w.hidden=false;w.v.sleeping=false}try{return sellTo72(e,'walked')}finally{nearDock72=nd;for(const o of villagers())if(o!==e&&!(${seen}&&o===w))o.x-=300}})()`);
      assert.equal(await sell('Lina Fen',false),true);let l=await loss('Lina Fen');assert(l,'a sale is not a loss');assert.deepEqual([l.f,l.real,l.know],['missing','sold',0]);assert.equal(await sell('Oren Clay',true),true);l=await loss('Oren Clay');assert.equal(l.f,'sold');mark('Lina is sold and nobody saw: missing. Oren, and Kellan saw it: sold');
      // Turned, out of anybody's sight: missing, until she sees him for herself.
      const turn=await G(`(()=>{const e=villagers().find(v=>v.v.name==='Bram Vale');e.x=P.x+120;e.z=P.z+90;for(const o of villagers())if(o!==e&&Math.hypot(o.x-e.x,o.z-e.z)<12)o.x-=40;const q=record71(e);q.identity=identity71(e);q.course={stage:'symptoms',elapsed:96,lastAt:now71()};const r=turnPerson71(e,q);window.__bram=e;return [r,e.type]})()`);mark('Bram turns:',JSON.stringify(turn));l=await loss('Bram Vale');assert(l,'nothing recorded');assert.deepEqual([l.f,l.real],['missing','pale']);
      await G('dayCount++;HH.hairLen16.news()');l=await loss('Bram Vale');assert(l.know);assert.equal(l.st,'open','he is taken for come home');assert.equal(l.f,'missing','she knows more than anyone saw');
      await G(`(()=>{const e=window.__bram;if(!ents.includes(e))ents.push(e);const q=HH.hairLen16.state().at;P.x=q.x;P.z=q.z;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;for(let i=0;i<24;i++){const x=P.x+Math.sin(i*.262)*7,z=P.z+Math.cos(i*.262)*7,y=groundY(Math.floor(x),Math.floor(z))+1;if(lawLOS(P.x,P.y+1.5,P.z,x,y+1.4,z)){e.x=x;e.z=z;e.y=y+.02;break}}})()`);await wait(1600);l=await loss('Bram Vale');assert.equal(l.f,'pale','she looks at him and still calls him missing');mark('she sees him: Pale. Ivo, if she keeps it for him:',await G(`(()=>{HH.hairLen16.edit(r=>{const l=r.losses.find(l=>l.full==='Bram Vale');Object.assign(l,{st:'kept',ans:'mine',told:dayCount+1})});return (HH.hairLen16.remark(villagers().find(v=>v.v.name==='Ivo Reed'),'orig.ivo-reed')||{}).t})()`));
      // Twenty-odd losses on, somebody she has answered for isn't asked about again.
      await H(`edit(r=>{for(let i=0;i<30;i++)r.losses.push({k:'n:Old '+i,n:'Old',full:'Old '+i,s:'m',f:'died',day:1,kin:[],know:1,st:'cut',near:3})})`);await die('Toma Fen');assert((await R()).losses.length<=24);assert.equal(await G(`HH.hairLen16.record().past.includes('n:Old 0')`),true);mark('the list stays at 24, and remembers who is done with');
    }
    if(part==='grave'){
      // Laid at Himal by their own. The hair goes under the stones there, not into the ground outside her door.
      await die('Nessa Clay');await learn('Nessa Clay');const put=await G(`(()=>{const e={v:{name:'Nessa Clay'}};for(const p of props.filter(p=>p.tid==='body'&&p.victim==='Nessa Clay'))removeProp(p,false);remember63({n:'Nessa Clay',d:dayCount,buried:true,native:true,place:'Himal, above the sea'});CEM63.dirty=true;syncCemetery63();const m=CEM63.markers.find(m=>m.g&&m.g.n==='Nessa Clay');return [HIMAL16.at,m&&{x:m.x,y:m.y,z:m.z,k:m.kind16}]})()`);mark('Himal',JSON.stringify(put));
      const cutTo=async()=>{await pick('^“Yes');await pick('jaw');await pick('by myself');await skip();await pick('…');await see('stays together')};
      const door0=await G('HH.hairLen16.state().home');await ask();await cutTo();const w=await buttons();mark(JSON.stringify(w));await pick('Take it up to the stones');const t=await text();mark(flat(t));assert(/between two of them|under with them/.test(t),t);
      if(put[1]){const d=await G(`Math.hypot(P.x-${put[1].x},P.z-${put[1].z})`);assert(d<3.2,'she is '+d.toFixed(1)+' m from the grave');await shot('26-at-himal');mark('she stands',d.toFixed(1),'m from the mound, and',(await G(`Math.hypot(P.x-${door0.x},P.z-${door0.z})`)).toFixed(0),'m from her door')}
      await pick('^Go back|…');await walking();const r=await R();assert.equal(r.cuts[0].where,'grave');assert.equal(r.cuts[0].x,undefined);
    }
    if(part==='twice'){
      // The days are skipped here and nobody eats, so half the valley starves, and Lisuna with it, now and then: then nobody asks who wakes. Only Nessa and Lina die in this part.
      await G("(()=>{const d=villagerDies;villagerDies=function(e){return /^(Nessa|Lina) /.test(e?.v?.name||'')?d.apply(this,arguments):undefined};return 1})()");
      // Her day: Nessa dies, and she cuts it.
      await die('Nessa Clay');await learn('Nessa Clay');await ask();await pick('^“Yes');await pick('jaw');await pick('by myself');await skip();await pick('…');await pick('burying|Leave it with');await pick('Go back|…');await walking();assert.equal(await cm(),22);
      const bed=async key=>{await hour(22.6);await door();await card();await pick('Go home and sleep');await wait(500);for(let i=0;i<6&&!await G('HH.whoWakes16.asking');i++){const b=await buttons();if(!b.length){await wait(900);continue}await pad.press(page,pad.A);await wait(700);if(!await text()&&!await G('HH.whoWakes16.asking')&&await G('HH.whoWakes16.awake')){await door();await card();await pick('Go home and sleep')}}await until('HH.whoWakes16.asking',60000);await wait(600);await pad.press(page,key);await wait(300);await ff()};
      await bed(pad.X);await until(`SLEEP65.phase===''&&!HH.whoWakes16.awake`,60000);await wait(1800);let r=await R();assert.equal(r.cuts.length,1);mark('Mateo, day',await G('dayCount'),'her hair',(await cm()).toFixed(1));
      // His day: Lina dies.
      await G(`(()=>{const e=villagers().find(v=>v.v.name==='Lina Fen');villagerDies(e)})()`);await wait(500);r=await R();assert.deepEqual(r.losses.map(l=>l.n),['Nessa','Lina']);
      // Her second day: both are still true.
      await sleep(pad.B);await awake();await settle();r=await R();mark('her second day, day',await G('dayCount'),'·',r.losses.map(l=>l.n+' '+l.st).join(),'·',(await cm()).toFixed(1)+' cm');assert.equal(r.cuts.length,1,'the cut is undone');assert.deepEqual(r.losses.map(l=>l.n),['Nessa','Lina'],'a death between her two days is forgotten');assert(Math.abs(await cm()-22-.46*2)<.02);
      await bed(pad.X);await until(`SLEEP65.phase===''&&!HH.whoWakes16.awake`,60000);await wait(1800);
      // The night on the rocks (055zzzzq). It is saved in the middle, closed, and opened again.
      await H('set(17)');await G('HH.twoSteps16.due=()=>true');await sleep(pad.B);await until('HH.whoWakes16.awake&&HH.islandNight.active',180000);await wait(2500);const leg=await G('CAMP70.wakes16.live.leg');assert.notEqual(leg,'later16');const sv=await G('extSave().hairlen16');mark('the night on the rocks:',leg,'· saved',sv.cm,'·',sv.losses.map(l=>l.n).join());assert.equal(sv.cm,17,'a save on the rocks holds an older length');assert.equal(sv.cuts.length,1);
      await G('saveGame(false)');await load();await resume();await until('HH.whoWakes16.awake&&HH.islandNight.active',180000);await wait(1500);r=await R();assert.equal(r.cm,17);assert.equal(r.cuts.length,1);assert.equal(r.losses.length>=2,true);mark('closed on the rocks and opened again: the same');
    }
    if(part==='days'){
      const stood=await G('({x:P.x,y:P.y,z:P.z})');
      // It grows, and stops. (Counted, never ticked: a month on is the same sum as a day on.)
      const at=n=>G(`(()=>{const d=dayCount;dayCount=d+${n};const v=HH.hairLen16.cm();dayCount=d;return +v.toFixed(2)})()`);
      assert.equal(await H('RATE'),await G('HAIRGROW16.RATE'),'her hair and Mateo’s grow by two different rules');assert.equal(await at(0),61.22);assert.equal(await at(10),65.82);assert.equal(await at(32),75.94);assert.equal(await at(2000),165);mark('sixty-odd centimetres today, 75.9 in a year, 165 at most');
      const rows=async()=>{await card();await pick('^My hair');const b=await buttons(),t=await text();return {b,t}},back=async()=>{await pick('^Leave it\\.');if(await text())await pick('Keep walking');await walking()};
      for(const [v,has,not] of [[1.5,[],['Tie it back','braid','Wind','plaits','Comb']],[8,[],['Tie it back','braid']],[22,['Tie it back','plaits'],['One braid','Wind','Comb']],[35,['Tie it back','One braid','Two braids','Pin','Wind','plaits'],['Comb']],[100,['Comb','One braid'],[]]]){
        await H(`set(${v})`);await wait(200);const {b,t}=await rows();for(const h of has)assert(b.some(q=>q.includes(h)),v+' cm: no '+h+' in '+b);for(const h of not)assert(!b.some(q=>q.includes(h)),v+' cm: offered '+h);mark(v+' cm:',flat(t).slice(0,150));if(v<100)await shot('30-'+String(v).replace('.','_')+'-cm');await back()}
      // The A that closes a page isn't a jump. She used to hop up her own wall.
      const now=await G('({x:P.x,y:P.y,z:P.z})');mark('after five pages she stands',Math.hypot(now.x-stood.x,now.z-stood.z).toFixed(2),'m from where she stood');assert(Math.hypot(now.x-stood.x,now.z-stood.z)<.6&&Math.abs(now.y-stood.y)<.6,'closing a page moved her: '+JSON.stringify([stood,now]));
      // Every style is drawn at the length she has.
      await H('set(35)');for(const [say,file] of [['Tie it back','tied-back'],['Small plaits','temple-plaits'],['One braid','slick-braid'],['Two braids','two-braids'],['Pin the braid','pinned-braid'],['Wind it up','wound-knot'],['Leave it down',null]]){
        await rows();await pick('^'+say);await wait(300);assert.equal(await G('HAIRSET16.worn()'),file);await shot('31-35cm-'+(file||'own'));await back();const f=await H(`of(${JSON.stringify(file)})`);assert(file==='tied-back'||file==='wound-knot'?f===1:f<1,file+' is drawn whole at 35 cm');assert.equal(await cm(),35);mark(file||'her own','drawn at',f)}
      // What is too long for her falls out of the braid by itself.
      await H('set(60)');await G('HAIRSET16.wear("wound-knot")');await H('set(10)');assert.equal(await G('HAIRSET16.worn()'),null,'a knot out of ten centimetres of hair');
      // And A pressed again, while she walks, is still a jump.
      const y0=await G('P.y');let up=0;await page.evaluate(()=>__padDown(0,true));for(let k=0;k<14;k++){await wait(60);up=Math.max(up,await G('P.y')-y0)}await page.evaluate(()=>__padDown(0,false));mark('A while she walks: up',up.toFixed(2),'m');assert(up>.15,'she can’t jump any more');
      assert.equal((await R()).losses.length,0);assert.equal(await H('owed()'),null);
    }
    if(part==='saves'){
      // The game is closed with the hair still in her lap: back to the last checkpoint, and no cut.
      const toCut=async()=>{await die('Nessa Clay');await learn('Nessa Clay');await ask();await pick('^“Yes');await pick('jaw');await pick('by myself');await skip();assert.equal(await cm(),22)};
      await toCut();assert.equal(+(await H('base()')).cm,58,'what was true before today was not kept');const sv=await G(`(()=>{const d=extSave();return d.hairlen16?.cm})()`);assert.equal(sv,58,'a save in the middle of her day holds the cut');mark('cut to 22; what is true outside her day is still',sv);
      await load();await resume();await awake();await settle();assert.equal(+(await cm()).toFixed(1),61.2,'the cut came back with the checkpoint');assert.equal((await R()).cuts.length,0);mark('closed in the middle of it, opened again:',await cm()+' cm, no cut, losses',(await R()).losses.map(l=>l.n+' '+l.st).join()||'none');
      // Once she has put it somewhere and gone back, the day goes on from there.
      if(!(await R()).losses.length)await toCut();else{await ask();await pick('^“Yes');await pick('jaw');await pick('by myself');await skip()}
      await pick('…');await pick('burying|Leave it with');await pick('Go back|…');await walking();await wait(1200);await load();await resume();await awake();await settle();const r2=await R();assert.equal(await cm(),22);assert.equal(r2.cuts.length,1);assert.equal(r2.losses[0].st,'cut');assert.equal(await G("villagers().some(e=>e.v.name==='Nessa Clay'&&!e.dead)"),false,'she cut it for somebody who is alive again');mark('finished, closed, opened: 22 cm, cut for',r2.cuts[0].n,'and Nessa is still dead');
      // Old saves: no field, and whatever she was wearing. (settle() is what finishStart calls once the clock has been read.)
      for(const [style,want] of [[null,58],['cropped',1],['close-curls',6],['short-curls',12],['slick-braid',58]]){
        const got=await G(`(()=>{const d=extSave();delete d.hairlen16;if(${JSON.stringify(style)})d.hairset16={lisuna:${JSON.stringify(style)}};else delete d.hairset16;extLoad(JSON.parse(JSON.stringify(d)));return [HH.hairLen16.cm(),HAIRSET16.worn(),0,dayCount,HH.hairLen16.err]})()`);await H('settle()');got[2]=(await R()).day;assert.equal(await cm(),want);mark('an old save with',style||'her own hair',JSON.stringify(got));
        assert.equal(got[0],want);assert.equal(got[1],style);assert.equal(got[2],got[3]);assert.equal(got[4],null)}
      // And a round trip.
      const rt=await G(`(()=>{HH.hairLen16.set(31);const d=extSave();HH.hairLen16.set(9);extLoad(JSON.parse(JSON.stringify(d)));return HH.hairLen16.cm()})()`);mark('saved at 31, loaded at',rt);assert.equal(rt,31);
      // A whole old save, from the title: nothing in it about her hair. It counts from the day it is opened, not from the first day of the world.
      // It is taken out of what is on the disk at the title, before the game reads it: closing the page saves her day once more.
      await G('saveGame(false);1');await load();
      // (The world behind the title writes nothing unless it is told it isn't one. A plain "hair16" is Mateo's hair and stays.)
      await G('window.__box16=demo94IsSandbox;demo94IsSandbox=()=>false;1');
      const raw=await page.evaluate(()=>{let n=0,left=0;const drop=(o,up)=>{if(o&&typeof o==='object')for(const k in o)if(/^hair(len|set)16$/.test(k)||k==='hair16'&&up==='story'){delete o[k];n++}else drop(o[k],k)};
        for(const k of Object.keys(localStorage)){const t=localStorage.getItem(k);if(!t.includes('"hairlen16":'))continue;const o=JSON.parse(t);drop(o,'');localStorage.setItem(k,JSON.stringify(o));if(localStorage.getItem(k).includes('"hairlen16":'))left++}return n+' taken out, '+left+' left'});
      await G('demo94IsSandbox=__box16;1');mark('fields in the save:',raw);assert(/^[1-9]\d* taken out, 0 left$/.test(raw),raw);await resume();await awake();await settle();const o=await R();mark('an old save from the title: day',await G('dayCount'),'·',JSON.stringify([o.cm,o.day]),'·',await cm()+' cm');assert.equal(o.day,await G('dayCount'),'the hair of an old save counts from day '+o.day);assert.equal(await cm(),58);assert.equal(await H('err'),null);
    }
    if(part==='others'){
      // She cuts it, the day ends, and Mateo wakes.
      const before=await G(`JSON.stringify(villagers().filter(e=>e.v.native63).map(e=>[e.v.name,dnaOf(e).hair?.style]))`);
const crowd=await G(`(()=>{const h=HH.hairLen16.state().home,mk=(n,dx,sex)=>{const e=spawnMob('villager',h.x+dx,groundY(Math.floor(h.x+dx),Math.floor(h.z+6))+1.02,h.z+6);initVillager(e);e.v.name=n;e.v.age=30;e.v.sex=sex;e.v.native63=true;if(e.v.dna){e.v.dna.sex=sex;e.v.dna.hair={...e.v.dna.hair,style:'short'}}return e};
        const a=mk('Kael Dune',4,'m'),b=mk('Ona Dune',6,'f');a.v.spouse=b.v.name;b.v.spouse=a.v.name;HH.looks1125.apply?.(a);HH.looks1125.apply?.(b);HH.looks1125.sweep?.();return [a.v.name,b.v.name,dnaOf(b).hair.style,dnaOf(a).hair.style]})()`);assert(['long','braid','pony'].includes(crowd[2])&&['long','braid','pony'].includes(crowd[3]),'one of the crowd with short hair for no reason: '+crowd);
      mark('two of the crowd, one house:',JSON.stringify(crowd));mark('the ones with names:',before.slice(0,420));
      const id=await G(`know112Id(villagers().find(e=>e.v.name===${JSON.stringify(crowd[1])}))`);
      await die(crowd[0]);await learn(crowd[0]);let r=await R();assert(r.losses[0].kin.includes(id),'the one who shares the house is not kin: '+JSON.stringify(r.losses[0].kin));assert(r.losses[0].near===3);
      const st=await ask();mark('asked by',st.asker,flat(await text()).slice(0,220));assert.equal(st.asker,id,'the closest was not the one who asked');await pick('^“Yes');await pick('shoulders');await pick('by myself');await skip();await pick('…');await pick('burying|Leave it with');await pick('Go back|…');await walking();
      const style=()=>G(`dnaOf(villagers().find(e=>e.v.name===${JSON.stringify(crowd[1])})).hair.style`);assert.equal(await style(),'crop','a relative who knows still wears it long');assert.equal((await H('others()'))[id].was,crowd[2]);mark(crowd[1],'wears it short; it was',crowd[2]);
      await hour(20.6);await door();await card();await pick('Go home and sleep');await see('space',20000);await pick('^Sit down');await walking();await door();await card();await pick('Go home and sleep');await until('HH.whoWakes16.asking',60000);await wait(600);await pad.press(page,pad.X);await wait(300);await ff();await until(`SLEEP65.phase===''&&!HH.whoWakes16.awake`,60000);await wait(1500);
      assert.equal(await G('dayCount'),9);assert.equal(+(await cm()).toFixed(1),35.5,'the cut didn’t last the night: '+await cm());{const o=(await H('others()'))[id];assert.equal(o.day,8,'cut twice');assert.equal(o.was,crowd[2]);assert.equal(await style(),'crop')}mark('Mateo, day 9. Her hair is',(await cm()).toFixed(1));await paint();mark('his morning, drawn');
      // He meets her.
      await G(`(()=>{sleepThreat65=()=>null;const w=toast,n=npcSay;window.__said=[];toast=function(id,t){if(id==='hair16')window.__said.push(t);return w.apply(this,arguments)};npcSay=function(e,t){if(e===LISUNA_HOME.entity())window.__said.push('Lisuna: '+t);return n.apply(this,arguments)};})()`);
      const spot=await G(`(()=>{const h=homeOf(LISUNA_HOME.entity()),c=HH.birthday16.clearing({x:h[0],y:groundY(Math.floor(h[0]),Math.floor(h[1]))+1,z:h[1]}),open=(x,y,z)=>!cameraBlocked63(x,y,z);tod=.42;
        for(let r=0;r<14;r++)for(let i=0;i<16;i++){const x=Math.floor(c.x+Math.sin(i*.393)*r),z=Math.floor(c.z+Math.cos(i*.393)*r),y=groundY(x,z)+1;if(y<=SEA+1||Math.abs(y-c.y)>1.1||!standOK(x,y,z)||!standOK(x,groundY(x,z+2)+1,z+2)||Math.abs(groundY(x,z+2)+1-y)>1||sunFrac(x,y+.5,z)<.6||!lawLOS(x+.5,y+1.52,z+.5,x+.5,groundY(x,z+2)+2.52,z+2.5))continue;let n=0;for(let k=0;k<8;k++)if(open(x+.5+Math.sin(k*.785)*1.7,y+1.3,z+.5+Math.cos(k*.785)*1.7)&&open(x+.5+Math.sin(k*.785),y+.6,z+2.5+Math.cos(k*.785)))n++;if(n<8)continue;P.x=x+.5;P.z=z+.5;P.y=y+.02;P.yaw=Math.PI;return [x,y,z]}})()`);assert(spot,'nowhere to meet');
      const meet=async n=>{for(let i=0;i<n&&!(await page.evaluate(()=>window.__said.filter(t=>/hair|died/.test(t)).length>1));i++){await G(`(()=>{if(inMenu||paused){try{endStoryScene69(false)}catch(_){}closePanel();paused=inMenu=false}for(const o of villagers())if(/Mira Vale|Bram Vale/.test(o.v.name)&&Math.hypot(o.x-P.x,o.z-P.z)<16){o.x+=40}const e=LISUNA_HOME.entity();e.hidden=false;e.v.sleeping=false;e.x=P.x-Math.sin(P.yaw)*2;e.z=P.z-Math.cos(P.yaw)*2;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.02;P.hp=100;P.pitch=0})()`);await wait(500)}return (await page.evaluate(()=>window.__said)).filter(t=>/hair|died/.test(t))};
      // Until the landing is over she isn't drawn at home (055zzz8), and he can't be talking to somebody who isn't there.
      if(await G('LISUNA_HOME.hidden()')){const k=await G('(()=>{const L=letters72();window.__was={...L.known};for(const w of KEILAN72.lexicon)L.known[w.w.toLowerCase()]=1;return 1})()');assert(k);assert.deepEqual(await meet(12),[],'he talks to somebody who isn’t there');await G('letters72().known=window.__was');mark('the landing isn’t over, she isn’t there: nothing said')}
      await G('(()=>{HH.lisuna.state=()=>({gone:true})})()');assert.equal(await G('LISUNA_HOME.hidden()'),false);
      const understood=await G('HH.contact18.canUnderstand(LISUNA_HOME.entity())');if(!understood){assert.deepEqual(await meet(20),[],'he says it before they have the words');mark('no words between them yet: nothing said')}
      await G(`(()=>{const L=letters72();for(const w of KEILAN72.lexicon)L.known[w.w.toLowerCase()]=1;window.__said=[]})()`);const said=await meet(90);mark(JSON.stringify(said));if(said.length<2)mark('why not:',JSON.stringify(await G(`(()=>{const e=LISUNA_HOME.entity();return [HH.contact18.canUnderstand(e),keilanSkill72(),MIN72.cur&&MIN72.cur.textContent,MIN72.q.map(q=>q.key+': '+q.text),inMenu,IN.on,bmOn,Math.hypot(e.x-P.x,e.z-P.z),e.y-P.y,lawLOS(P.x,P.y+1.5,P.z,e.x,e.y+1.5,e.z),e.hidden,e.v.sleeping,window.__said]})()`)));assert.deepEqual(said,['You: “You cut your hair. It suits you.”','Lisuna: Somebody died.']);await page.evaluate(()=>{window.__hold=setInterval(()=>__fix111.ev('(()=>{const e=LISUNA_HOME.entity();e.x=P.x;e.z=P.z+2;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.02;e.yaw=0;P.yaw=Math.PI;P.pitch=-.1})()'),40)});await wait(400);await shot('40-mateo-notices');await page.evaluate(()=>clearInterval(window.__hold));
      // Weeks on, it has grown back; one change at a time.
      const grew=await G(`(()=>{const d=dayCount,o=[];for(const n of [13,27,49]){dayCount=d+n;const e=villagers().find(e=>e.v.name===${JSON.stringify(crowd[1])});e.x=P.x+200;for(let i=0;i<4;i++)HH.hairLen16.tidy();o.push(dnaOf(e).hair.style)}dayCount=d;return o})()`);mark('13, 27 and 49 days on:',JSON.stringify(grew));assert.deepEqual(grew.slice(0,2),['short','bob']);assert.equal(grew[2],crowd[2]);
      // Somebody who is only missing counts too, and she knows by the next morning. If they come home, nobody asks.
      await G(`(()=>{const e=villagers().find(e=>e.v.name==='Lina Fen');lossRecord72('Lina Fen','missing');window.__lina=e;ents.splice(ents.indexOf(e),1)})()`);r=await R();assert.equal(r.losses.find(l=>l.k==='orig.lina-fen')?.f,'missing');assert.equal(r.losses.find(l=>l.k==='orig.lina-fen').know,0);await G('dayCount++;HH.hairLen16.news()');r=await R();assert(r.losses.find(l=>l.k==='orig.lina-fen').know,'a missing neighbour, and the whole village keeps it from her');await G('ents.push(window.__lina);dayCount++;HH.hairLen16.news()');r=await R();assert.equal(r.losses.find(l=>l.k==='orig.lina-fen').st,'closed');mark('missing: she knows by the next day; come home: nobody asks');
    }
    return await done();
  }catch(e){console.error('FAIL',part,e);if(errors.length)console.error('PAGE',errors.slice(0,4));try{console.error('STATE',await page.evaluate(()=>__fix111.ev('JSON.stringify([HH.hairLen16.err,HH.hairLen16.record(),HH.hairLen16.state(),document.querySelector("#lisunaNight")?.innerText])')))}catch(_){}try{await page.screenshot({path:`${OUT}/fail-${part}.png`})}catch(_){}return false}
  finally{await browser.close()}
}
// The third morning of her first act.
async function aulinai({part,page,G,H,wait,until,text,buttons,see,pick,shot,load}){
  const flat=t=>t.replace(/\n+/g,' | '),seen=[];
  // To bed, home to their own door, Y, and through whatever the morning has.
  const morning=async seen=>{let slept=false;for(let i=0;i<50;i++){const t=await text();if(t)seen.push(t);if(/The third morning/.test(t))return;const b=await buttons();
    if(!t){if(!slept)await pad.press(page,pad.DOWN);else{await G('(()=>{const m=HH.islandNight.marker;if(m){P.x=m.x;P.z=m.z;P.y=groundY(Math.floor(m.x),Math.floor(m.z))+1.02}})()');await wait(500);await pad.press(page,pad.Y)}await wait(900)}
    else if(b.some(x=>/^Sleep/.test(x))){await pick('^Sleep');slept=true}else if(b.some(x=>/^Keep walking/.test(x))){slept=true;await pick('^Keep walking')}else if(b.length){await pad.press(page,pad.A);await wait(900)}else await wait(900)}};
  const strand=part==='unfound'?null:part==='sat'?'sat':'cape';{
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',asha:'safe',track:'walked',prep16:{leg:'night16',tod:.70},...(strand?{strand,strandBraid:true,strandWith:strand==='sat'?undefined:part==='leaves'?'leaves':'cape'}:{})};
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.press(page,pad.A);await page.waitForSelector('#screen [data-own16]');
    await page.evaluate(()=>{sessionStorage.setItem('put16','1')});await G(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'night16',story})})`);await pad.choose(page,'^No','#screen');
    await until("HH.islandNight.trace()?.stop==='night16'",180000);await wait(1500);await G('sleepThreat65=()=>null');mark(strand?'found':'not found','· the second night');
    await morning(seen);
    let t=await text();assert(/The third morning/.test(t),'never got to the third morning: '+seen.slice(-3).join(' // '));mark(flat(t).slice(-260));
    if(strand)assert(/move her name/.test(t));else assert(/doesn’t ask about Aulinai/.test(t));
    await pick('Step outside');await wait(1200);t=await text();if(part==='strand'||part==='sat'||part==='leaves')return await yes();
    if(!strand){
      assert(!/blade|Aulinai|hair/i.test(t),'something was said: '+t);assert.equal((await H('record()')).losses.length,0);assert.equal(await H('owed()'),null);
      await until("HH.islandNight.trace()?.stop==='hunt16'",60000);await wait(1200);await pad.press(page,pad.DOWN);await see('My hair');await pick('^My hair');t=await text();mark('her hair, that morning:',flat(t).slice(0,240));assert(!/blade|Aulinai|died|missing|Pale/i.test(t.replace('where the blade went','')),'a hint in the menu: '+t);assert(!(await buttons()).some(b=>/blade/.test(b)));await shot('50-not-found');
      for(const x of seen)assert(!/cut (it|your hair|my hair)|for the blade/i.test(x),'a hint: '+x.slice(0,300));return;
    }
    assert(/Mother comes out after me/.test(t),t);mark(flat(t));await shot('51-her-mother-asks');await pick('I know now');t=await text();mark(flat(t));assert.deepEqual(await buttons(),['“Yes.”','“No.”','“Not yet.”']);await shot('52-will-you');
    await pick('^“No');mark(flat(await text()),JSON.stringify(await buttons()));assert(!(await buttons()).some(b=>/family/.test(b)));await pick('still mine');mark(flat(await text()));const keep=await H('record()');assert.equal(keep.losses[0].ans,'mine');
    await pick('…');await until("HH.islandNight.trace()?.stop==='hunt16'",60000);mark('and the day goes on');
  }
  async function yes(){
  await see('Mother comes out after me');await pick('I know now');await pick('^“Yes');await see('How far');await pick('shoulders');await pick('Hold the end');await until('HAIRLEN16.saw().live');if(part==='strand')await shot('53-mother-holds-it');await wait(500);await page.evaluate(()=>__padDown(3,true));await until('!HAIRLEN16.saw().live',20000);await page.evaluate(()=>__padDown(3,false));await wait(400);await pick('…');await see('stays together');mark(JSON.stringify(await buttons()));await pick('first strand');mark(flat(await text()));assert(/edge of the (cape|leaves)|beside her/.test(await text()),await text());await shot(part==='strand'?'54-the-first-strand':part==='sat'?'55-where-she-sat':'56-under-the-leaves');await pick('Go back');await until("HH.islandNight.trace()?.stop==='hunt16'",60000);const r=await H('record()');assert.equal(r.losses[0].st,'cut');assert.equal(r.cuts[0].where,'strand');const cut=await H('cm()');mark('her hair is',cut);
  assert(await G('HH.hairLen16.prep().tod')>.11,'the walk to the strand and back took no time');
  // Mateo comes ashore two days before that morning. None of it has happened yet for him; when the day comes round, it has.
  const at=n=>G(`(()=>{const I=HH.islandNight,f=HH.shore18.state().firstArrival,d=dayCount;HH.islandNight=Object.create(I,{active:{value:false}});dayCount=f+${n};try{return +HH.hairLen16.cm().toFixed(1)}finally{dayCount=d;HH.islandNight=I}})()`);
  const seen2=[await at(0),await at(1),await at(2),await at(4)];mark('for Mateo, on the day of the landing and 1, 2 and 4 days after it:',JSON.stringify(seen2));assert.deepEqual(seen2.slice(0,2),[58,58],'he sees it cut before she has cut it');assert.equal(seen2[2],cut);assert(seen2[3]>cut);
  assert.equal(r.cuts[0].day,(await G('HH.shore18.state().firstArrival'))+2);
  }
}
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let ok=true;
  for(const p of PARTS)ok=await run(p)&&ok;
  clearTimeout(kill);server.close();console.log(ok?'PASS hair length':'FAIL hair length');process.exit(ok?0:1);
})();
