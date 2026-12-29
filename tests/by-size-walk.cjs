// Walk away from the lens, one quarter metre at a time. Save a strip for visual review.
const { chromium } = require('playwright');
const L = require('../tools/perf/lib.cjs');
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const server = await L.serve(path.resolve(process.env.GAME || path.join(__dirname, '../game')));
  const browser = await chromium.launch({args:L.ARGS});
  try {
    const page = await browser.newPage({viewport:{width:640,height:390},serviceWorkers:'block'});
    await page.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna&bysize=1',{timeout:120000});
    await page.waitForFunction(()=>window.LISUNA_BODY?.lab,null,{timeout:120000});
    const result = await page.evaluate(async()=>{
      cancelAnimationFrame(CHARLAB.raf);
      const F = s=>__fix111.ev(s), real=performance.now.bind(performance);
      let now=real();
      performance.now=()=>now;
      CHARLAB.set({subject:0,state:'walk',view:'full',hud:false});
      CHARLAB.people[0].yaw=Math.PI;
      // Move the subject along the studio floor. Keep her centred in the full-body view.
      F(`(()=>{const draw=drawHumanMesh;drawHumanMesh=function(){
        arguments[6]=camEz+window.__distance;
        return draw.apply(this,arguments);
      }})()`);
      window.__distance=8;
      for(let i=0;i<20;i++){
        now+=33; CHARLAB.capture();
        await new Promise(r=>setTimeout(r,30));
      }
      const sheet=document.createElement('canvas'), w=116,h=202;
      sheet.width=9*w;sheet.height=h;
      const ctx=sheet.getContext('2d'),cv=F('cv');
      const changes=[];
      for(let j=0;j<=16;j++){
        window.__distance=8+j/4;
        for(let k=0;k<4;k++){now+=40;CHARLAB.capture()}
        const img=new Image(); img.src=CHARLAB.capture(); await img.decode();
        const crop=w*cv.height/390;
        if(j%2===0){
          ctx.drawImage(img,(cv.width-crop)/2,cv.height*.32,crop,h*cv.height/390,w*j/2,0,w,h);
          ctx.fillStyle='white';ctx.fillText(window.__distance+' m',w*j/2+5,15);
        }
        changes.push(F('HH.bySize16.point(mVP,window.__distance)'));
      }
      return {image:sheet.toDataURL('image/jpeg',.94),changes,err:F('[CHARLAB.err,CLOTH16.err,ISW117.stat.err]')};
    });
    const folder=path.resolve(__dirname,'../qa/by-size');
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,'walk.jpg'),Buffer.from(result.image.split(',')[1],'base64'));
    assert(!result.err.some(Boolean),JSON.stringify(result.err));
    assert(result.changes.every((p,i,a)=>p>0&&(!i||p>a[i-1])));
    assert.deepEqual(errors,[]);
    console.log('PASS 8–12 metre walk, 17 distances, no errors. Inspect qa/by-size/walk.jpg');
  } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
