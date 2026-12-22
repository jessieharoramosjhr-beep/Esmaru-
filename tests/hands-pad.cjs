// Lisuna's hands (055zzzzh, HANDS16) on the virtual Xbox pad: wait for the named gesture, check that the scene shows no
// choices while her hands work, play it on the pad (side-to-side strokes, two turns and a pull, or a held A), check
// that its progress built stroke by stroke rather than jumping, and wait for the story to go on.
const assert=require('node:assert/strict');
module.exports=async(page,ev,name)=>{
  await page.waitForFunction(n=>__fix111.ev('HANDS16.kind')&&__fix111.ev('HANDS16.name')===n,name,{timeout:60000});
  const kind=await ev('HANDS16.kind');
  assert.equal(await page.locator('#lisunaNight nav button').count(),0,name+': no choices while her hands work');
  console.log('hands',name,kind,await ev('document.querySelector("#lisunaNight footer")?.textContent'));
  let mid=null;
  if(kind==='rub'){
    for(let i=0;i<8;i++){
      await page.evaluate(v=>__padAxis(2,v),i%2?-1:1);await page.waitForTimeout(170);
      if(i===2)mid=await ev('HANDS16.k');
    }
    await page.evaluate(()=>__padAxis(2,0));
  }else if(kind==='turn'){
    for(let i=0;i<22&&await ev('HANDS16.phase')==='wrap';i++){
      const a=i*Math.PI/4;await page.evaluate(([x,y])=>{__padAxis(0,x);__padAxis(1,y)},[Math.cos(a),Math.sin(a)]);
      await page.waitForTimeout(95);if(i===7)mid=await ev('HANDS16.k');
    }
    await page.evaluate(()=>{__padAxis(0,0);__padAxis(1,0)});
    assert.equal(await ev('HANDS16.phase'),'pull',name+': two turns of the stick make the two passes');
    await page.waitForTimeout(250);
    await page.evaluate(()=>__padAxis(1,1));await page.waitForTimeout(260);await page.evaluate(()=>__padAxis(1,0));
  }else{
    await page.evaluate(()=>__padDown(0,true));await page.waitForTimeout(500);mid=await ev('HANDS16.k');
    await page.waitForFunction(()=>!__fix111.ev('HANDS16.kind'),null,{timeout:30000});
    await page.evaluate(()=>__padDown(0,false));
  }
  await page.waitForFunction(n=>__fix111.ev('HANDS16.done').includes(n),name,{timeout:30000});
  console.log('hands done',name,'mid',mid,await ev('JSON.stringify(HANDS16.debug())'));
  assert.ok(mid>.05&&mid<.95,name+': progress builds with the gesture ('+mid+')');
  assert.equal(await ev('HANDS16.err'),null);
  await page.waitForSelector('#lisunaNight nav button',{timeout:30000});
};
