// node tests/people-look.cjs [lab|near|supper]...: her people have faces, hair, bodies and hands of their own (PEOPLE16, 055zzz7b; hair 055zzz6zb).
// Jessie, 24 Dec 2026: "the characters in the mission should look just as good as the main character. Everybody should be a main
// character in their own way." and "Make sure none of these people look white."
// lab: each of them close, turned and whole, in qa/people-look/lab.jpg. Their own model is what is drawn, nothing throws, their skin is
//   brown on face, arm and hand, and no two are the same; far off, dead for days, or with the models switched off, the person the game
//   always built is drawn instead, so nobody is ever missing.
// near: everyone with a model of their own stands in one long row. Those nearest her are fetched, never more than the room allows (fourteen,
//   seven on a phone), the farthest make way as she walks down the row, and nothing is asked for twice.
// supper: Lisuna's birthday on the virtual Xbox pad. Everyone at the table is there from the first picture she sees, and so is the place:
//   the dark lifts only when no ground near her is still raw blocks (supper-0.jpg is the first thing she sees); shots in qa/people-look.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/people-look');fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,F=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=c=>{const [r,g,b]=c.map(lin),x=F((.4124*r+.3576*g+.1805*b)/.95047),y=F(.2126*r+.7152*g+.0722*b),z=F((.0193*r+.1192*g+.9505*b)/1.08883),A=500*(x-y),B=200*(y-z);return {L:116*y-16,C:Math.hypot(A,B),h:(Math.atan2(B,A)*180/Math.PI+360)%360}};
const say=q=>'L'+q.L.toFixed(0)+' h'+q.h.toFixed(0)+' C'+q.C.toFixed(0);
const CAST=JSON.parse(fs.readFileSync(path.join(ROOT,'story/cast.json'))).people,WHO=['mira-vale','asha-wren','oren-clay','dara-wren','ivo-reed','willa-reed','soren-moss','toma-fen','oswin-reed'];
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||400000));
const ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)},ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
const ERR=`[typeof PEOPLE16==='undefined'?'no PEOPLE16':PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,HANDSKIN.err,LEADSKIN16.err].filter(Boolean)`;
async function open(browser,url,view,init){
  const ctx=await browser.newContext({viewport:view,serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(init);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
  await page.goto('http://127.0.0.1:'+server.address().port+url,{timeout:120000});return {ctx,page,errors,ev:s=>page.evaluate(s=>__fix111.ev(s),s)};
}
async function inLab(browser){
  const W=480,H=600,{ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:W,height:H},()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});
  // the picture is drawn on request: a frame, then its pixels
  await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
  // their clothes are cut to the body a little at a time while the game runs (GARB16, 055zzz7d); here the picture waits for them
  const set=async(state,view,yaw)=>{await page.evaluate(([state,view,yaw])=>{CHARLAB.set({state,view,subject:0,hud:false});CHARLAB.people[0].yaw=yaw;CHARLAB.capture()},[state,view,yaw]);
    for(let i=0;i<40;i++){await ev('GARB16.finish();0');await page.evaluate(()=>CHARLAB.capture());if(await ev('![...GARB16.sets.values()].some(e=>e.state===0||e.state>1)')&&i>1)break;await page.waitForTimeout(25)}
    return page.evaluate(()=>CHARLAB.capture())};
  // the Pale are in no cast list with a body of their own: made here as their scenes make them (055zzzc)
  const PALE={'oswin-reed':`(()=>{const p=CHARLAB.people[0],d0=castDNA112('pale.oswin-reed','m'),d=turnedDNA({dna:d0,uid:d0.uid,paint:[.62,.16,.1]});if(d.out&&d.out.everyday)d.out.everyday.cloak=false;Object.assign(d,{fat:.01,fit:.08,skinRGB:[.74,.72,.68],uid:94675});d._v=501;p.dn=d;p.age=47;p.e.v.dna=d;p.e.v.age=47;p.e.v.name='Oswin Reed';return d.castId})()`};
  const who=id=>{if(PALE[id])return page.evaluate(js=>__fix111.ev(js),PALE[id]);const p=CAST.find(p=>p.id==='orig.'+id);return page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[p.id,p.dna,p.age||32,p.name],`(()=>{const [id,dna,age,name]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,dna.sex);Object.assign(d,dna);d.castId=id;d._v=(d._v||1)+1;let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%9000;d.uid=91000+h;
    d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole=ORIG_WEAR_ROLES[name]||'walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits();p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=name;p.e.v.age=age;p.e.v.native63=true;return id})()`])};
  // where a bone is on the picture, and the skin's colour just there
  const read=(bone,up,side)=>ev(`(()=>{const B=HU.bones,i=${bone}*16,p=[B[i+12]+B[i+4]*${up}+B[i]*${side},B[i+13]+B[i+5]*${up}+B[i+1]*${side},B[i+14]+B[i+6]*${up}+B[i+2]*${side}],m=mVP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15],W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,x=((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*W,y=((m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5+.5)*H;return [x/W,1-y/H]})()`);
  const frames=[],tones=[];
  for(const id of WHO){
    await who(id);await ev(`Promise.all([PEOPLE16.get('${id}').wait,STRAND16.set('${id}').wait])`);await page.waitForTimeout(400);
    const n0=await ev('PEOPLE16.draws');frames.push(await set('idle-neutral','head',0),await set('idle-neutral','head',.6),await set('idle-neutral','full',.3));
    const s=await ev(`({last:PEOPLE16.last,n:PEOPLE16.draws,hair:PEOPLEHAIR16.last,hands:!!PEOPLE16.get('${id}').hands,err:${ERR}})`);
    ok(s.n>n0&&s.last===id&&s.hair===id&&s.hands&&!s.err.length,id+': their own face, hair, body and hands'+(s.err.length?' '+s.err:''));
    tones.push([id,await ev(`(()=>{const e=PEOPLE16.get('${id}');return {sk:e.J.hands.sk,tones:e.J.tones}})()`)]);
  }
  // nobody is missing when their model is not used
  await ev(`PEOPLE16.range0=PEOPLE16.range;PEOPLE16.range=()=>.5;0`);const far0=await ev('PEOPLE16.draws'),farPic=await set('idle-neutral','full',.3);ok(await ev('PEOPLE16.draws')===far0,'out of range, the game’s own person is drawn');await ev('PEOPLE16.range=PEOPLE16.range0;0');
  await ev('S.people16=false;0');const off0=await ev('PEOPLE16.draws');frames.push(farPic,await set('idle-neutral','full',.3));ok(await ev('PEOPLE16.draws')===off0,'switched off, the same');await ev('delete S.people16;0');
  const sheet=await page.evaluate(async([f,cols])=>{const im=[];for(const u of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');im.forEach((i,k)=>g.drawImage(i,k%cols*w,Math.floor(k/cols)*h));return c.toDataURL('image/jpeg',.88).split(',')[1]},[frames,6]);
  fs.writeFileSync(path.join(OUT,'lab.jpg'),Buffer.from(sheet,'base64'));
  const q=tones.map(([id,t])=>[id,lab(t.sk)]);console.log('  hands',q.map(([id,c])=>id+' '+say(c)).join(', '));
  const brown=q.filter(([id])=>!PALE[id]);ok(brown.every(([,c])=>c.L<56&&c.h>48&&c.h<80),'every one of the living brown');ok(q.filter(([id])=>PALE[id]).every(([,c])=>c.L>56&&c.C<14),'and the Pale are pale: lighter than any of them, and hardly any colour');ok(new Set(brown.map(([,c])=>Math.round(c.L/1.5))).size>=3,'and not all the same brown');
  ok(!errors.length,'lab: no page errors');await ctx.close();
}
async function whoIsNear(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:200,height:150},()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
  const N=await ev(`(()=>{const L=[...PEOPLE16.own].filter(n=>n!=='ralena-young');while(L.length<17)L.push(L[L.length-5]);window.__row=L.map((n,i)=>({type:'villager',x:camEx+3+i*2.5,y:0,z:camEz,v:{dna:{uid:70000+i,castId:'orig.'+n}}}));window.__ask=0;const f0=window.fetch;window.fetch=function(u){if(/people.*[.]bin/.test(u))window.__ask++;return f0.apply(this,arguments)};ents.push(...window.__row);return new Set(L).size})()`);
  const walk=async()=>{for(let i=0;i<60;i++){const w=await ev(`(()=>{PEOPLE16.near();return [...PEOPLE16.sets.values()].some(e=>e.state===2)})()`);if(!w&&i>1)break;await page.waitForTimeout(120)}return ev(`[...PEOPLE16.sets.values()].filter(e=>e.state===1).map(e=>e.name)`)};
  const at=x=>ev(`(()=>{const d=${x}-(window.__at||0);window.__at=${x};for(const e of window.__row)e.x-=d;return 0})()`),row=await ev('window.__row.map(e=>e.v.dna.castId.slice(5))');
  await ev('S.quality=0;0');const few=await walk(),want=[...new Set(row.slice(0,9))].slice(0,7);console.log('  phone, start of the row:',few.join(' '));
  ok(few.length<=7&&want.every(n=>few.includes(n)),'on a phone the seven nearest are fetched, and no more');
  await at(40);const end=await walk();console.log('  phone, end of the row:',end.join(' '));ok(end.length<=7&&end.includes(row[16]),'she walks on: the far ones make way for whoever is near now');
  await ev('S.quality=2;0');const all=await walk();ok(all.length===Math.min(N,14),'a stronger machine keeps up to fourteen');const asked=await ev('window.__ask');await walk();ok(await ev('window.__ask')===asked,'and asks for nobody twice');
  ok(!(await ev(ERR)).length&&!errors.length,'near: no errors');await ctx.close();
}
async function atSupper(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html',{width:1280,height:720},()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
    localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,volume:1}));
    // who is drawn, with their own model or without it, once the supper can be seen
    const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev(`window.__seen={};const od=drawHumanMesh;drawHumanMesh=function(d,a,o,e,x,y,z,yw,an,mv,t,op,L){const n0=PEOPLE16.draws,r=od.apply(this,arguments),k=d&&d.castId;
      if(k&&PEOPLE16.own.has(k.slice(5))&&document.querySelector('#table16')&&(!document.querySelector('#arriving16')||+getComputedStyle(document.querySelector('#arriving16')).opacity<1)&&!(op&&op.armsOnly63)&&L&&L.vp===mVP){const s=window.__seen[k.slice(5)]||(window.__seen[k.slice(5)]=[0,0]);s[PEOPLE16.draws>n0?0:1]++}return r}`)}},10)});
  await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
  assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');assert.ok(await pad.choose(page,'^No','#screen'));
  await page.waitForSelector('#table16',{state:'attached',timeout:150000});/* the first picture of the supper holds the page for 90 to 130 seconds where the processor draws (26 Dec: her family is there after 2 seconds, the rest is the software renderer making its programs) */await page.waitForFunction(()=>window.__fix111&&__fix111.ev('PEOPLE16.ready()'),null,{timeout:300000});
  await page.waitForFunction(()=>!document.querySelector('#arriving16'),null,{timeout:60000});const first=await ev('PEOPLE16.first');console.log('  when the dark lifted:',JSON.stringify(first));
  ok(first&&first.pictures>=1&&first.raw===0,'the houses and the ground were finished before she could see them');await page.screenshot({path:path.join(OUT,'supper-0.jpg'),type:'jpeg',quality:88,timeout:120000});
  for(const [t,name] of [[12,'supper-1'],[95,'supper-2'],[200,'supper-3']]){await ev(`HH.birthday16.advanceTo(${t})`);await page.waitForTimeout(2600);await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:120000})}
  const s=await ev(`({seen:window.__seen,held:PEOPLE16.held||0,err:${ERR}})`);console.log('  drawn with their own model, and without:',JSON.stringify(s.seen),'dark for',s.held,'frames');
  ok(['mira-vale','asha-wren','dara-wren','ivo-reed'].every(k=>s.seen[k]&&s.seen[k][0]>0),'her mother, Asha, Dara and Ivo sit at the table with faces of their own');
  ok(Object.values(s.seen).every(v=>v[1]===0),'nobody changed face in front of her');ok(!s.err.length,'nothing went wrong in the drawing'+(s.err.length?': '+s.err:''));
  ok(!errors.length,'supper: no page errors');await ctx.close();
}
(async()=>{let failed=false;await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chromium'}),args:ARGS});
  try{const parts=process.argv.slice(2).length?process.argv.slice(2):['lab','near','supper'];for(const p of parts)await {lab:inLab,near:whoIsNear,supper:atSupper}[p](browser);console.log('ALL PASS')}catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0)})();
