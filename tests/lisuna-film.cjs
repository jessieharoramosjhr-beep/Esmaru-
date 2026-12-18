// Real MPEG playback and controller input without building a second island.
// CHROME=/usr/bin/chromium node tests/lisuna-film.cjs
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:800,height:450}});
    await pad.install(ctx);
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    // A blank page next to the real asset. No gameplay code except the modal.
    await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    await p.route('**/alvaro-opening.mp4',r=>r.fulfill({contentType:'video/mp4',path:'game/alvaro-opening.mp4'}));
    await p.goto('http://127.0.0.1/index.html');
    await p.addScriptTag({path:'source/main/055zzz4-lisuna.js'});
    await p.evaluate(()=>{
      window.PAD={prev:[]};window.padGet=()=>navigator.getGamepads()[0];
      window.resumes=0;
      window.HH={firstNight:{play(root,next){
        setTimeout(()=>next({post:'alone'}),5);
        return {moving:()=>false,frame(){}};
      }}};
      requestAnimationFrame(function frame(){lisunaOpening.poll?.();requestAnimationFrame(frame)});
    });
    for(const [i,[start,end]] of [[90,114],[0,24],[24,48],[48,72],[72,90]].entries()){
      await p.evaluate(i=>lisunaOpening(()=>resumes++,i===0,i||null),i);
      await p.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&!v.hidden&&!v.seeking&&v.readyState>=2},null,{timeout:12000});
      const [t,rate,audio]=await p.locator('video').evaluate(v=>[v.currentTime,v.playbackRate,!v.muted]);
      assert.ok(t>=start-.05&&t<start+1.5,'wrong first card at '+t);assert.equal(rate,.8);assert.ok(audio);
      if(i===0)await p.waitForTimeout(1800);
      if(i===0)await p.screenshot({path:'qa/lisuna/mateo-at-sea.png'});
      if(i===1)await pad.press(p,pad.B);
      else await p.locator('video').evaluate((v,e)=>{v.currentTime=e-.35},end);
      await p.waitForSelector('#secondKnock',{state:'detached',timeout:5000});
      assert.equal(await p.evaluate(()=>resumes),i+1);
    }
    await p.evaluate(()=>{lisunaOpening(()=>resumes++,false,2);document.querySelector('video').dispatchEvent(new Event('error'))});
    assert.equal(await p.evaluate(()=>resumes),6);
    assert.deepEqual(errors,[]);
    console.log('PASS five narrated memories, first and last frames, controller skip and codec fallback');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
