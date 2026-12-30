// Halen Reed (docs/HALEN.md) on the island, before the story has a place for him, on the virtual Xbox pad on Lisuna's second day. Jessie, 29 Dec 2026: "he should look exactly like in the photos",
// "I really don't want him to look like white or Spanish", "He should [fit] his people, but he also shouldn't".
// A villager stands in as him: his own face, hair, body, hands and goatskin clothes are what is drawn, he stands on his own joints, his skin is brown by day, at dusk and by the fire, and between Ivo and Willa Reed
// one sees the family. Then she walks up to him on the left stick. No page errors. Pictures in qa/halen-look: look at them.
// Run from the repository root: node tests/halen-look.cjs      (ONLY=day takes the day's pictures alone)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.GAME||'game'),OUT='qa/halen-look';fs.mkdirSync(OUT,{recursive:true});
const lab=c=>{const l=c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;const [r,g,b]=l,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883),A=500*(x-y),B=200*(y-z);return {L:116*y-16,h:(Math.atan2(B,A)*180/Math.PI+360)%360,C:Math.hypot(A,B)}};
const say=q=>'L'+q.L.toFixed(0)+' h'+q.h.toFixed(0)+' C'+q.C.toFixed(0),T0=Date.now(),took=()=>((Date.now()-T0)/1000).toFixed(0)+' s';
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end()}const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.jpg':'image/jpeg','.png':'image/png'};res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||560000));
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:+(process.env.W||1280),height:+(process.env.H||720)},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{window.__HH_TEST=1;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:2,reduce:true,volume:1}));
      // paint only when asked; __row puts the people in place just before
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev(`const originalRender=render;render=function(){if(!window.__paint&&!window.__free)return;if(window.__paint)window.__paint--;window.__row&&window.__row();originalRender.apply(this,arguments);window.__read&&window.__read()};const od=drawHumanMesh;drawHumanMesh=function(d,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L){const w=window.__line;if(!w||!L||L.vp!==mVP)return od.apply(this,arguments);const i=w.p.findIndex(e=>e.v.dna===d);if(i<0)return;w.drawn[i]=1;const q=w.at[i],k=od.call(this,d,age,ok,eff,q[0],q[1],q[2],q[3],0,0,t,{scale:o&&o.scale},L);(w.head||(w.head=[]))[i]=Array.from(HU.bones.slice(32,48));return k}`)}},10)});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')')),ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what,'('+took()+')')};
    const paint=async(n=1)=>{await page.evaluate(n=>window.__paint=n,n);await page.waitForFunction(()=>!window.__paint,null,{timeout:120000})};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'`),null,{timeout:200000});console.log('on the island',took());
    // the stand-in: a man of the village who is not one of the named cast's Reeds
    await ev(`(()=>{const e=villagers().find(e=>e!==P&&e.v.name.startsWith('Bram')),d=castDNA112('orig.halen-reed','m');d.castId='orig.halen-reed';d.look1125='cast';d._v=(d._v||1)+1;d.uid=94321;d.hhOriginalWear=true;d.hhOriginalRole='walker';d.hhOriginalAge=27;d.out=originalWearPlainOutfits();
      Object.assign(d,${JSON.stringify({frame:.96,height:.26,fat:.33,fit:.79,shoulders:.73,chest:.65,hips:.42,legs:.5,hair:{style:'alvaro-wave',col:1},beard:'none',skinRGB:[137/255,95/255,63/255]})});e.v.dna=d;e.v.age=27;e.v.name='Halen Reed';e.v.native63=true;window.__halen=e;return 1})()`);
    await ev(`(()=>{const fire=props.find(p=>p.tid==='bonfire');window.__fire=[fire.cx,fire.cz];
      window.__row=()=>{const w=window.__line;if(!w)return;const Y=w.yaw,f=[-Math.sin(Y),-Math.cos(Y)],r=[Math.cos(Y),-Math.sin(Y)];P.x=w.x;P.z=w.z;P.y=c117Gy(P.x,P.z)+.03;P.vx=P.vy=P.vz=0;P.yaw=Y;P.pitch=w.pitch||0;HU.budget=999;
        w.at=w.p.map((e,i)=>{const o=(i-(w.p.length-1)/2)*w.gap,d=w.d-Math.abs(o)*.12,x=P.x+f[0]*d+r[0]*o,z=P.z+f[1]*d+r[1]*o;e.x=x;e.z=z;e.y=c117Gy(x,z);return [x,e.y,z,Y+Math.PI-o/w.d*.8+(w.turn||0)]});w.drawn=[]};
      window.__read=()=>{const w=window.__line;if(!w||window.__paint)return;const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,px=new Uint8Array(4),out=[];
        w.p.forEach((e,i)=>{if(!w.drawn[i]){out.push([e.v.name,null]);return}const Q=w.at[i],r=buildHuman(e.v.dna,e.v.age,'everyday'),hh=r.D.headH,c=[0,0,0];let n=0;
          /* on the head as it was drawn, wherever he looks and sways: at dusk, half turned away, the fixed place beside it was his hair (29 Dec) */const B=w.head[i],at=(a,u,v)=>{const l=[a*hh,u*hh,v*hh],x=B[0]*l[0]+B[4]*l[1]+B[8]*l[2]+B[12],y=B[1]*l[0]+B[5]*l[1]+B[9]*l[2]+B[13],z=B[2]*l[0]+B[6]*l[1]+B[10]*l[2]+B[14],m=mVP,q=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/q,(m[1]*x+m[5]*y+m[9]*z+m[13])/q]};
          const L=[];for(const [a,u] of [[-.2,.32],[.2,.32],[-.22,.36],[.22,.36],[0,.42],[-.1,.72],[.1,.72],[0,.68]])for(const [dx,dy] of [[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const p=at(a,u,-.42),X=Math.round((p[0]*.5+.5)*W)+dx,Yy=Math.round((p[1]*.5+.5)*H)+dy;if(X<0||Yy<0||X>=W||Yy>=H)continue;gl.readPixels(X,Yy,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);L.push([px[0],px[1],px[2]])}
          L.sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2]);for(const p of L.slice(L.length>>2,L.length-(L.length>>2))){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];n++}out.push([e.v.name,n?c.map(v=>v/n/255):null])});window.__faces=out};return 1})()`);
    const row=async(name,who,tod,o={})=>{
      await ev(`(()=>{const f=window.__fire,a=${o.a??2.2},d=${o.off??2.6},p=${JSON.stringify(who)}.map(n=>villagers().find(e=>e.v.name.startsWith(n))).filter(Boolean),pr=HH.lisunaDays.live().story.prep16;pr.tod=${tod};for(const e of p){PEOPLE16.get(e.v.dna.castId.slice(5))}
        window.__line={p,x:f[0]+Math.sin(a)*d,z:f[1]+Math.cos(a)*d,yaw:${o.away?'a+Math.PI':'a+'+(o.look??1.2)},d:${o.d??2.1},gap:${o.gap??.75},pitch:${o.pitch??-.02},turn:${o.turn??0}};window.__faces=null;return p.length})()`);
      // his files and clothes come over a few pictures
      for(let k=0;k<40;k++){await paint(1);if(await ev(`PEOPLE16.sets.get('halen-reed')?.state===1&&[...WEAR16.sets.values()].some(e=>e.slug==='halen-reed'&&e.state===1)&&!!PEOPLE16.sets.get('halen-reed').hands`))break;await page.waitForTimeout(150)}
      // whoever has not been near yet gets a body over some pictures (055zzzzzzzk)
      for(let k=0;k<(o.near?0:60);k++){await paint(1);const q=await page.evaluate(()=>window.__faces);if(q&&q.length&&q.every(p=>p[1]))break}
      await paint(o.settle||3);await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:90,timeout:120000});worn.push([name,await ev(`(()=>{const e=__halen,k=outfitKeyFor(e),q=WEAR16.setOf(e.v.dna,27,k,{});return q&&q.set})()`)]);const f=await page.evaluate(()=>window.__faces);console.log('shot',name,took(),f.map(([n,c])=>n+' '+(c?say(lab(c)):'not on the picture')).join(', '));return f.filter(q=>q[1]).map(q=>[q[0],lab(q[1]),tod])};
    const H=['Halen'],seen=[],worn=[];
    seen.push(...await row('1-day-whole',H,.3,{d:3.1,pitch:-.26,turn:.25}));
    const s=await J(`({last:PEOPLE16.last,hair:PEOPLEHAIR16.last,hands:!!PEOPLE16.get('halen-reed').hands,wear:[...WEAR16.sets.values()].filter(e=>e.slug==='halen-reed').map(e=>[e.key,e.state]),joints:bodyDims(__halen.v.dna,27).own16||null,err:[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,LEADSKIN16.err,HANDSKIN.err,WEAR16.err].filter(Boolean)})`);
    ok(s.last==='halen-reed'&&s.hair==='halen-reed'&&s.hands&&s.wear.some(w=>w[1]===1)&&s.joints==='halen-reed'&&!s.err.length,'his own face, hair, hands, clothes and joints are what is drawn '+JSON.stringify(s));
    seen.push(...await row('2-day-face',H,.3,{d:1.15}));
    // his own smile, after Jessie's sheet of three expressions (docs/concepts/halen/smile.jpg): the skin moves, the folds come with it, his eyes narrow and do not shut, and in a blink they do. What the game asks of a laughing face is what he is given, on the last step before the skin
    await ev(`(()=>{const r0=LEADSKIN16.read;LEADSKIN16.read=function(f,d){r0.apply(this,arguments);return window.__mood&&d===__halen.v.dna?Object.assign(f,window.__mood):f};const m0=LEADSKIN16.morph;window.__m=null;LEADSKIN16.morph=function(u,f,s){m0.apply(this,arguments);if(window.__mood&&PEOPLE16.last==='halen-reed'&&u.uFrown16){const p=gl.getParameter(gl.CURRENT_PROGRAM);window.__m={lid:gl.getUniform(p,u.uM0)[0]/s[0],smile:gl.getUniform(p,u.uM0)[2]/s[2],own:s[7]||0}}};return 1})()`);
    const mood=async(m,name)=>{await ev(`(()=>{window.__mood=${JSON.stringify(m)};window.__m=null;return 1})()`);await row(name,H,.3,{d:1.0,settle:2});return page.evaluate(()=>window.__m)};
    const full={lid:.4,jaw:0,smile:1,brow:.2,browIn:0,wide:0,pucker:0,talk:0},sm=await mood(full,'12-smile'),bl=await mood({...full,lid:1},'13-smile-blink');await mood({...full,jaw:.45},'14-laugh');await ev(`(()=>{window.__mood=null;return 1})()`);
    ok(sm&&bl&&sm.own>.2&&sm.smile>.7&&sm.lid<.15&&sm.lid+sm.own<.75,'he smiles his own smile, and his eyes stay open: '+JSON.stringify(sm));ok(bl.lid+bl.own>.98,'a blink during it shuts them: '+JSON.stringify(bl));
    await row('3-day-back',H,.3,{d:2.9,pitch:-.24,turn:3.14,settle:16});
    if(process.env.ONLY!=='day'){
      const fam=await row('4-day-reeds',['Ivo','Halen','Willa'],.3,{d:1.9});seen.push(...fam);ok(fam.length===3,'the three Reeds are on the picture');
      // the fire that burns now: the story puts it elsewhere after the start, and beside the old place he stood four metres before it with his back to it, blue
      const old=await J('window.__fire');
      seen.push(...await row('5-dusk',H,.585,{d:1.5}));await ev(`(()=>{const [x,z]=window.__fire,q=vx84FireSources().filter(s=>s.kind!=='torch').sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];window.__fire=[q.x,q.z];return 1})()`);seen.push(...await row('6-fire',H,.7,{off:1.9,d:2.3,look:.75,turn:.8,settle:12}));
      /* by day no lighter than 55: a photo's colours are skin with lamps on it (Jessie, 29 Dec 2026: "His skin color looks way too light") */const halen=seen.filter(q=>q[0].startsWith('Halen')),bad=halen.filter(([,q,tod])=>q.L>(tod>.65?45:tod<.5?55:60)||q.L<(tod<.5?28:6)||q.C<8||q.h<(tod<.5?44:25)||q.h>80);console.log('worn',JSON.stringify(worn));ok(worn.every(w=>w[1]==='halen-plain'),'he has his own tunic on in every picture, at bedtime too');/* one picture may fall into the shade of a tree (29 Dec: L34 beside a dead trunk, L40 on the same spot without it); the middle one of those by day may not */const mid=halen.filter(q=>q[2]<.5).map(q=>q[1].L).sort((a,b)=>a-b);ok(halen.length>=5&&!bad.length&&mid[mid.length>>1]>=36,'his skin is brown by day, at dusk and by the fire: '+halen.map(q=>say(q[1])).join(', '));
      // what he wears when he keeps watch by the caves at night (halen-night): only a scene asks for it, by name; by the fire and by day, then he has his tunic again
      await ev(`(()=>{__halen.v.dna.wear16='halen-night';return 1})()`);for(let k=0;k<60;k++){await paint(1);if(await ev(`[...WEAR16.sets.values()].some(e=>e.key.startsWith('halen-night')&&e.state===1)`))break;await page.waitForTimeout(150)}
      const n0=worn.length;await row('8-watch-fire',H,.7,{off:1.9,d:2.25,look:.75,turn:-.45,pitch:-.2,settle:14});await ev(`(()=>{window.__fire=${JSON.stringify(old)};return 1})()`);await row('9-watch-day',H,.3,{d:2.35,pitch:-.24,turn:-.3,settle:14});await row('10-watch-back',H,.3,{d:2.35,pitch:-.24,turn:3.5,settle:18});await row('11-watch-near',H,.3,{d:1.15,pitch:-.62,turn:-.3,settle:24,near:1/* his face is not on this one, there is nothing to wait for */});
      const hair=await J(`({draws:BODYHAIR16.draws,hairs:BODYHAIR16.hairs,built:BODYHAIR16.built,state:(BODYHAIR16.sets.get('halen-reed')||{}).state,err:BODYHAIR16.err})`);ok(hair.state===1&&hair.draws>0&&hair.built>3000&&!hair.err,'hair on his arms and legs is drawn '+JSON.stringify(hair));
      ok(worn.slice(n0).every(w=>w[1]==='halen-night')&&await ev(`!WEAR16.err`),'asked for by a scene, he has his night-watch clothes on');await ev(`(()=>{delete __halen.v.dna.wear16;return 1})()`);ok(await ev(`WEAR16.setOf(__halen.v.dna,27,'everyday',{}).set==='halen-plain'`),'and afterwards his tunic again');
      // up to him on the left stick
      await ev(`(()=>{const f=window.__fire=${JSON.stringify(old)},e=__halen;HH.lisunaDays.live().story.prep16.tod=.3;window.__line=null;window.__row=()=>{e.x=window.__hx[0];e.z=window.__hx[1];e.y=c117Gy(e.x,e.z)};P.x=f[0]+4;P.z=f[1]+3;P.y=c117Gy(P.x,P.z)+.03;const Y=2.2+1.2;P.yaw=Y;P.pitch=-.06;window.__hx=[P.x-Math.sin(Y)*6,P.z-Math.cos(Y)*6];window.__row();window.__free=1;return 1})()`);
      const far=()=>ev('Math.hypot(P.x-__halen.x,P.z-__halen.z)'),d0=await far();await pad.axis(page,1,-1);for(let k=0;k<120&&await far()>3.6;k++)await page.waitForTimeout(120);await pad.axis(page,1,0);const d1=await far();
      await page.screenshot({path:path.join(OUT,'7-walked-up.jpg'),type:'jpeg',quality:90,timeout:120000});ok(d1<d0-1&&d1>1.2,'she walks up to him on the left stick: from '+d0.toFixed(1)+' to '+d1.toFixed(1)+' m');
    }
    ok(!(await J(`[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,LEADSKIN16.err,WEAR16.err].filter(Boolean)`)).length&&!errors.length,'no errors');if(process.env.USED)fs.writeFileSync(process.env.USED,JSON.stringify({used:await J('SHADE16.used')}));          // for tools/perf/shader-book.cjs --check
    console.log('ALL PASS',took());
  }catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0);
})();
