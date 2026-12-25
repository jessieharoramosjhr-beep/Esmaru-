// Plants up close (055zzzzz5b HH.plantFeel16, 055zzzzzx HH.spines16, the light of 055zzzzz5), played on the virtual Xbox pad on
// Lisuna's second day. Jessie, 25 Dec 2026: "the most realistic lighting, the best you can get, I'm talking lighting, shadow, physics",
// "Make sure the cacti actually looks like it would hurt".
//   fern    the stick walks her through a bracken: it is dragged along, swings back past its rest and settles
//   cactus  the stick walks her into a cardon: scratches, blood and milk on her arms, and the skin red afterwards
//   air     rain wets the leaves and they dry; dew is there at dawn and gone by noon
//   look    pictures of both by day, against the sun, wet, at night and by a fire. Look at them (qa/plant-feel)
// Run from the repository root: ISLAND_SEED=905357006 node tests/plant-feel.cjs   (PART=fern|cactus|air|look for one)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/plant-feel',PART=process.env.PART||'all',on=p=>PART==='all'||PART===p;
fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},600000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      // A locked pointer floods this test browser with made-up mouse moves. The pad plays, so nothing here needs the lock.
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,volume:1}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
      const id2=setInterval(()=>{if(window.__pad){clearInterval(id2);window.__rumbles=[];window.__pad.vibrationActuator={playEffect:(t,o)=>{window.__rumbles.push(o);return Promise.resolve()}}}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:120000});console.log('shot',name);
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'&&HH.hurt16.state.on`),null,{timeout:200000});
    const T=()=>J('HH.hurt16.trace()'),prep='HH.lisunaDays.live().story.prep16';
    const founder0=await J('window.__coast113.state()');
    console.log('ready',await ev('SEED'),JSON.stringify(await T()));

    // Stand her a few steps from a plant, on ground she can walk, facing it. From there the pad does the walking.
    const stand=(test,from,lane)=>J(`(()=>{
      const list=[...(F119.plan||[]),...(PL.rec||[])].filter(f=>{const k=f.kind||f.k;return ${test}});
      for(const f of list)for(let i=0;i<24;i++){
        const a=i*Math.PI/12,sx=f.x+Math.sin(a)*${from},sz=f.z+Math.cos(a)*${from};let ok=true,last=null;
        for(let d=0;d<=${from}+${lane||0};d+=.4){const x=sx-Math.sin(a)*d,z=sz-Math.cos(a)*d,y=c117Gy(x,z);
          if(!(y>SEA+.5)||last!==null&&Math.abs(y-last)>.55||waterAt(x,y+.1,z)||(Math.hypot(x-f.x,z-f.z)>.9&&coll(x,y+.05,z,P.hw,P.h))){ok=false;break}last=y}
        if(!ok)continue;
        P.x=sx;P.z=sz;P.y=c117Gy(sx,sz)+.05;P.vx=P.vy=P.vz=0;P.yaw=a;P.pitch=-.22;P.hp=100;
        return {kind:f.kind||f.k,s:f.s,x:+f.x.toFixed(1),z:+f.z.toFixed(1)};
      }
      return null})()`);
    const until=async(test,ms,what)=>{try{await page.waitForFunction(s=>__fix111.ev(s),test,{timeout:ms})}catch(_){throw Error('waited '+ms/1000+' s for: '+what+' · '+JSON.stringify(await T()))}};
    // Every clip that sounds, with the time in play it was asked for.
    await ev(`(()=>{window.__cries=[];const v=HH.lisunaVoice,c=v.cue;v.cue=function(k,u){const r=c.apply(this,arguments);if(r)__cries.push([k,+HH.hurt16.state.t.toFixed(2)]);return r};return 1})()`);
    const cries=()=>page.evaluate(()=>window.__cries.slice()),clear=()=>page.evaluate(()=>{window.__cries.length=0;window.__rumbles.length=0});

    const bad=[],ok=(c,s)=>{console.log((c?'PASS ':'FAIL ')+s);if(!c)bad.push(s)};
    ok(await ev('LW16.ready&&!LW16.err&&!LW16.miss.length&&!PLANTFEEL16.err&&!SPINES16.err'),'the plant light and the springs run '+JSON.stringify(await J('[LW16.err,LW16.miss,PLANTFEEL16.err,SPINES16.err,TLIGHT16.M.err]')));
    const fern=async(from,lane)=>{let f=await stand("k==='bracken'&&!/snag/.test(plFloraDress(f).mesh||'')",from,lane);if(f)return f;
      const c=await stand("k==='cardon'",9);if(!c)return null;await ev(`(()=>{const x=P.x,z=P.z;F119.plan.push({id:'test:fern',kind:'bracken',x,z,y:c117Gy(x,z),s:1,v:0,rot:.4,day:-60});return 1})()`);console.log('planted a bracken');return stand("f.id==='test:fern'",from,lane)};
    if(on('fern')){
      const f=await fern(2.4,2.2);ok(!!f,'a bracken she can walk through '+JSON.stringify(f));await shot('fern-before-she-walks-through'); /* the plants near the lens are looked up from the lens, so it has to be there */
      /* the sums run on drawn frames; here they are stepped with the game's own time, so a slow machine tells the same story */
      await ev(`(()=>{PLANTFEEL16.step(.05,1);window.__sw=[];const up=updatePlayer;updatePlayer=function(dt){const r=up.apply(this,arguments);PLANTFEEL16.step(Math.min(.1,dt||.016));for(let i=0;i<8;i++)if(Math.abs(PLANTFEEL16.U[i*4]-(${f&&f.x}))<.08&&Math.abs(PLANTFEEL16.U[i*4+1]-(${f&&f.z}))<.08){const dx=-Math.sin(__yaw0),dz=-Math.cos(__yaw0);__sw.push([+(PLANTFEEL16.U[i*4+2]*dx+PLANTFEEL16.U[i*4+3]*dz).toFixed(4),+Math.hypot(P.x-PLANTFEEL16.U[i*4],P.z-PLANTFEEL16.U[i*4+1]).toFixed(2),dt])}return r};window.__yaw0=P.yaw;return 1})()`);
      const at=()=>J('[+P.x.toFixed(2),+P.z.toFixed(2),__sw.length,[...PLANTFEEL16.U].slice(0,8).map(v=>+v.toFixed(2)),LW16.still]');console.log('from',JSON.stringify(await at()));
      await pad.axis(page,1,-.8);await until(`__sw.length>10&&__sw[__sw.length-1][1]>1.4&&__sw.some(q=>q[1]<.6)`,60000,'walking through it').catch(e=>console.log(e.message));await pad.axis(page,1,0);console.log('to',JSON.stringify(await at()));
      await until(`__sw.slice(-90).reduce((a,q)=>a+q[2],0)>0&&__sw.reduce((a,q)=>a+q[2],0)>9`,60000,'it settling').catch(e=>console.log(e.message));
      const q=await J('__sw'),top=Math.max(...q.map(v=>v[0])),k=q.findIndex(v=>v[0]===top),back=Math.min(...q.slice(k).map(v=>v[0])),end=Math.max(...q.slice(-20).map(v=>Math.abs(v[0])));
      ok(top>.05,'it is dragged along with her: '+(top*100).toFixed(0)+' cm');ok(back<-.008,'lets go and swings back past its rest: '+(back*100).toFixed(1)+' cm');ok(end<.02,'and settles: '+(end*100).toFixed(1)+' cm at the end');
    }
    /* the picture comes up out of black when a stop begins: let it */
    for(let i=0;i<8;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}
    /* the hour is held where the light is worked out: the story sets it every frame. 0 is 06:00, .25 noon, .9 03:36 */
    const hour=async t=>{await ev('window.__tod='+t);for(let i=0;i<6;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
    /* pictures of plants, without the words on the screen */
    if(on('air')||on('look'))await page.addStyleTag({content:'body>*:not(canvas):not(#game){visibility:hidden!important}#game>*:not(canvas){visibility:hidden!important}'});
    if(on('air')||on('look'))await ev(`(()=>{const s0=l116State;l116State=function(){if(window.__tod!=null)tod=window.__tod;return s0.apply(this,arguments)};setInterval(()=>{if(window.__tod!=null)tod=window.__tod;if(window.__r!=null){WX.r=__r;if(__r)WX.kind='rain'}P.hp=Math.max(P.hp,60)},4);return 1})()`);
    if(on('cactus')){
      const f=await stand("k==='cardon'",3.4);ok(!!f,'a cardon she can walk up to '+JSON.stringify(f));await page.waitForTimeout(800);const hp=await ev('P.hp');
      await pad.axis(page,1,-.6);await until(`SPINES16.hits>0`,60000,'the spines');await pad.axis(page,1,0);await shot('cactus-in-the-spines');
      const s=await J('SPINES16');ok(s.r+s.l>.3&&s.milk>.5,'her arms are scratched, with milk on them '+JSON.stringify(s));ok(await ev('P.hp')<hp,'it cost her health');ok((await page.evaluate(()=>window.__rumbles.length))>0,'the pad gives a pulse');
      ok(await ev(`(()=>{const c=C117.cast.find(q=>q.who==='Lisuna'&&q.dna);return SPINES16.her>0&&HH.blood16.sum(c.dna.uid)>200})()`),'there is blood down her own forearms '+await ev(`HH.blood16.sum(C117.cast.find(q=>q.who==='Lisuna'&&q.dna)?.dna.uid)`));
      await pad.axis(page,1,.6);await page.waitForTimeout(900);await pad.axis(page,1,0);await page.waitForTimeout(14000);await shot('cactus-the-skin-after');const e=await J('SPINES16');ok(e.red>.5,'and the skin under it has gone red '+e.red);
      await ev('dayCount+=3,1');await shot('cactus-three-days-later');const z=await J('SPINES16');ok(z.r+z.l<.15,'three days on it has healed '+(z.r+z.l).toFixed(2));await ev('dayCount-=3,1');
    }
    if(on('air')){
      await ev('window.__r=0');await hour(.3);const run=async s=>{for(let i=0;i<s;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
      await run(3);ok(await ev('PLANTFEEL16.dew')<.05,'no dew at noon');await ev('__r=1');for(let i=0;i<40&&await ev('PLANTFEEL16.wet')<.6;i++)await run(1);const w=await ev('PLANTFEEL16.wet');ok(w>=.6,'rain wets the leaves '+w.toFixed(2));
      await fern(1.5,0);await shot('fern-in-the-rain');await ev('__r=0');await run(6);const d=await ev('PLANTFEEL16.wet');ok(d<w,'and they begin to dry when it stops '+d.toFixed(3));
      await ev('PLANTFEEL16.wet=0');await hour(.03);await run(4);const n=await ev('PLANTFEEL16.dew');ok(n>.3,'dew at dawn '+n.toFixed(2)+' in a wind of '+(await ev('LW16.wind')).toFixed(2));await shot('fern-with-dew');
    }
    if(on('look')){
      await hour(.2);await fern(1.9,0);await shot('fern-one-pace');await fern(1.05,0);await shot('fern-close-enough-to-touch');
      const flat="k==='cardon'&&Math.max(...[0,1,2,3,4,5,6,7].map(i=>Math.abs(c117Gy(f.x+2*Math.cos(i*.785),f.z+2*Math.sin(i*.785))-f.y)))<.7";const C=await stand(flat,3.6)||await stand("k==='cardon'",3.6);console.log('the cardon',JSON.stringify(C));await shot('cactus-three-paces');await stand(flat,2.0)||await stand("k==='cardon'",2.0);await shot('cactus-one-pace');
      /* against the sun: from the side where the light comes through the leaves */
      await hour(.07);await fern(1.6,0);await ev(`(()=>{const T=L116.st.sunT,f=[...(F119.plan||[])].filter(f=>f.kind==='bracken').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0],l=Math.hypot(T[0],T[2]);if(!f)return 0;P.x=f.x-T[0]/l*1.5;P.z=f.z-T[2]/l*1.5;P.y=c117Gy(P.x,P.z)+.05;P.yaw=Math.atan2(-T[0],-T[2]);P.pitch=-.3;return 1})()`);await shot('fern-against-the-sun');
      await hour(.9);await fern(1.9,0);await shot('fern-night');await stand(flat,3.6)||await stand("k==='cardon'",3.6);await shot('cactus-night');
    }
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));console.log(bad.length?bad.length+' FAILED':'ALL PASS');failed=bad.length>0;
  }catch(e){console.log('FAIL',e.message);failed=true}finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
