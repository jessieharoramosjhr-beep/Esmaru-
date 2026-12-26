/* Lisuna's birthday supper on the ground (055zzzk with SUPPERMAT16, 055zzzzzw), on the virtual Xbox controller. Jessie, 25 Dec 2026: "take the table out and make them eat on
   the ground sitting cross cross" and "create animations for the open your hand part". Everything is read from the bones that are drawn and from what the pad does:
     PART=sit    everybody sits cross-legged with nothing under or through them; Dara holds out her hand
     PART=hands  "Which one?": two fists come up; LT opens the left one, palm up, with a cake end in it; the other stays shut
     PART=light  the same moment: the lamp makes a pool of light, the bowls throw shadows; pictures from above and of the clothes
     PART=ends   the other hand opens on Asha's line; Y eats one in front of everybody
     PART=dish   then Ivo throws up his hands, and what is left goes down on her dish
     PART=eat    the right stick finds the dish; Y takes the slice, bites it twice and it is gone; the others eat and drink
     PART=rise   Ivo gets up by a hand and one knee: no jump, no sliding foot, no knee in the ground; PART=rise2: Dara and Asha, over their feet
     PART=gone   Asha walks clear of the fire, and two are left
     PART=phone  the same moment by touch, upright and lying: only words, on the screen, and a tap on "Left hand" opens it
   Pictures in qa/supper-ground. Run from the repository root: PART=hands node tests/supper-ground.cjs (each part two to five minutes on a machine with no graphics card; two or three can run at once). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,devices}=require('playwright'),pad=require('./xbox-pad.cjs');
const PART=process.env.PART||'hands',ROOT=path.join(__dirname,'../game'),OUT=path.join(__dirname,'../qa/supper-ground');fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},+(process.env.LIMIT||540)*1000);let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),errors=[];
  try{
    const phone=PART==='phone',ctx=await browser.newContext(phone?{...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'}:{viewport:{width:1280,height:720},serviceWorkers:'block'});if(!phone)await pad.install(ctx);
    await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,volume:0}));
      // the supper's clock can be held for a slow picture, and starts held; the bones of everyone who sits there and what is drawn are kept to be read
      window.__hold=1;const id=setInterval(()=>{if(!window.__fix111)return;clearInterval(id);__fix111.ev(`{const start=HH.birthday16.start;HH.birthday16.start=function(...a){const m=start(...a),st=m.step;m.step=(...q)=>{if(window.__hold)return;st(...q);if(window.__when&&window.__when()){window.__when=null;window.__hold=1}};return m};
        const r0=render;render=function(){if(window.__blind)return;return r0.apply(this,arguments)};window.__B={};window.__drawn=new Set();const d0=drawHumanMesh;drawHumanMesh=function(d,age,ok,eff,x,y,z,yaw){const r=d0.apply(this,arguments),o=arguments[11];if(o&&o.pose117&&/^supper/.test(o.pose117)){let k=window.__B[d.castId];if(!k)k=window.__B[d.castId]={b:new Float32Array(896)};k.b.set(HU.bones.subarray(0,896));k.x=x;k.y=y;k.z=z;k.yaw=yaw;k.k=o.k117;k.n=(k.n||0)+1}return r};
        // a second pair of eyes for pictures of the whole ring: [from x,y,z, at x,y,z], counted from the middle of the mat
        const f0=cinematicFrame69;cinematicFrame69=function(){const c=window.__cam,o=window.__org;if(!c||!o)return f0.apply(this,arguments);const x=o[0]+c[0],y=o[1]+c[1],z=o[2]+c[2],tx=o[0]+c[3],ty=o[1]+c[4],tz=o[2]+c[5];return {x,y,z,yaw:c117Yaw(tx-x,tz-z),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z))}};
        const k0=c117Cast;c117Cast=function(who,x,y,z,yaw,pose,o){if(who==='Lisuna'&&pose&&/supper/.test(pose)){window.__org=[x,y,z-1.04];if(window.__cam&&o)o.eyes16=false}return k0.call(this,who,x,y,z,yaw,pose,o)};
        const c0=c117Draw;c117Draw=function(){for(const q of C117.q)window.__drawn.add(q.m);return c0.apply(this,arguments)}}`)},10)});
    const page=await ctx.newPage(),ev=s=>page.evaluate(s=>__fix111.ev(s),s);page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{timeout:120000});
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    if(phone){await page.locator('#newCampaign70').tap();await page.locator('#secondKnock button:visible').last().tap();await page.waitForSelector('#secondKnock',{state:'detached',timeout:20000});await page.waitForTimeout(400);await page.waitForSelector('#screen [data-own16]');await page.locator('#screen button',{hasText:/^No/}).first().tap()}
    else{assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');assert.ok(await pad.choose(page,'^No','#screen'))}
    await page.waitForSelector('#table16',{state:'attached',timeout:150000});await page.waitForFunction(()=>!document.querySelector('#arriving16'),null,{timeout:120000});
    const t=()=>ev('(()=>{const q=HH.birthday16.trace();return {time:q.time,focus:q.focus,taken:q.taken,pan:q.pan,pitch:q.pitch,base:q.base,hands:q.hands,who:q.who,cue:q.cue}})()'),hold=v=>page.evaluate(v=>{window.__hold=v},v);
    // the clock is let go for a jump (the scene steps itself there) and then held or not as it was
    const jump=t=>page.evaluate(t=>{const h=window.__hold;window.__hold=0;__fix111.ev('HH.birthday16.advanceTo('+t+')');window.__hold=h},t);
    const till=async(js,ms=60000)=>{for(const T1=Date.now();Date.now()-T1<ms;){if(await ev(js))return true;await page.waitForTimeout(50)}return false},B='HH.birthday16.trace()';
    // the supper goes on a quarter of a second at a time until something is so, and then stands still: a browser that draws one picture a second would run past it
    const blind=v=>page.evaluate(v=>{window.__blind=v},v);   /* no picture is drawn while the test only waits: drawing every step took minutes without a graphics card */
    const on=async(js,max=14)=>{await hold(1);await blind(1);try{let x=(await t()).time;for(let k=0;k<max*4;k++){if(await ev(js))return true;x+=.25;await jump(x);await page.waitForTimeout(30)}return ev(js)}finally{await blind(0)}};
    // a button is held until what it does has happened, since a slow machine can draw no picture during a short press
    const press=async(b,js)=>{await page.evaluate(b=>window.__padDown(b,true),b);const r=await till(js,30000);await page.evaluate(b=>window.__padDown(b,false),b);await page.waitForTimeout(150);return r};
    // the same, and the clock stands still from the moment it has: what follows takes seconds here and a slow browser would run past it
    const pressStill=(b,js)=>page.evaluate(([b,js])=>new Promise(r=>{const T=performance.now();window.__padDown(b,true);window.__when=__fix111.ev('()=>('+js+')');window.__hold=0;const q=()=>{const ok=__fix111.ev(js);if(ok||performance.now()-T>30000){window.__hold=1;window.__when=null;window.__padDown(b,false);r(!!ok)}else requestAnimationFrame(q)};requestAnimationFrame(q)}),[b,js]);
    const frames=async(n=2)=>{const a=await ev('__B["orig.lisuna"]?.n||0');await till('(__B["orig.lisuna"]?.n||0)>='+(a+n),40000)};
    const shot=async n=>{await frames(1);await page.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:86,timeout:120000});console.log('     picture',n)};
    const from=async(n,cam)=>{await page.evaluate(c=>{window.__cam=c},cam);await frames(2);await shot(n);await page.evaluate(()=>{window.__cam=null});await frames(1)};
    /* a joint in the person's own frame: right, up from the ground, behind */
    const body=async who=>page.evaluate(who=>{const k=window.__B['orig.'+who];if(!k)return null;const c=Math.cos(k.yaw),s=Math.sin(k.yaw),at=i=>{const x=k.b[i*16+12]-k.x,y=k.b[i*16+13]-k.y,z=k.b[i*16+14]-k.z;return [x*c-z*s,y,x*s+z*c].map(v=>+v.toFixed(3))};
      const up=(i,sg)=>+(sg*k.b[i*16+1]/Math.hypot(k.b[i*16],k.b[i*16+1],k.b[i*16+2])).toFixed(2);
      return {k:k.k,hip:[at(7),at(9)],knee:[at(8),at(10)],ankle:[at(22),at(24)],wrist:[at(19),at(21)],head:at(2),palmUp:[up(19,1),up(21,-1)]}},who);
    const words=()=>page.evaluate(()=>{const w=innerWidth,h=innerHeight,out=[],box=[];for(const e of document.querySelectorAll('#table16 output,#table16>button,#table16>b,#table16 #choose16 button')){const c=getComputedStyle(e);if(!e.getClientRects().length||c.visibility==='hidden'||!e.textContent.trim())continue;const b={left:1e9,top:1e9,right:-1e9,bottom:-1e9},tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;n=tw.nextNode();){if(!n.data.trim())continue;const g=document.createRange();g.selectNodeContents(n);for(const r of g.getClientRects()){b.left=Math.min(b.left,r.left);b.top=Math.min(b.top,r.top);b.right=Math.max(b.right,r.right);b.bottom=Math.max(b.bottom,r.bottom)}}
      out.push({k:e.closest('#choose16')?'choose':e.tagName.toLowerCase(),t:e.textContent.trim().slice(0,48),x0:+(b.left/w).toFixed(3),x1:+(b.right/w).toFixed(3),y0:+(b.top/h).toFixed(3),y1:+(b.bottom/h).toFixed(3)});if(!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)||parseFloat(c.borderTopWidth)||c.boxShadow!=='none')box.push(e.textContent.trim().slice(0,30))}return {out,box}});
    const over=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.004&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>.004;
    const good=(q,m)=>{console.log('    ',JSON.stringify(q.out));ok(!q.box.length&&q.out.every(r=>r.x0>-.002&&r.x1<1.002&&r.y0>-.002&&r.y1<1.002)&&!q.out.some((a,i)=>q.out.slice(i+1).some(b=>over(a,b))),m+': only words, all on the screen, none over another')};
    /* how bright the mat is on the screen: where the lamp reaches it, behind the clay at the same distance, close to the flame, and at the edge. Places clear of any dish, by what was baked */
    const light=async()=>{const pts=await ev(`(()=>{const b=SUPPERMAT16.baked,out={near:[],lit:[],shade:[],edge:[]},W=innerWidth,H=innerHeight,m=mVP;for(let j=0;j<b.n;j+=2)for(let i=0;i<b.n;i+=2){const k=(j*b.n+i)*4,x=b.x+((i+.5)/b.n*2-1)*b.ex,z=b.z+((j+.5)/b.n*2-1)*b.ex,d=Math.hypot(x-b.lamp[0],z-b.lamp[2]),r=Math.hypot(x-b.x,z-b.z),y=b.lamp[1];if(r>.72||b.px[k+1]<225&&d>.24)continue;
        const c=[0,1,3].map(q=>m[q]*x+m[4+q]*y+m[8+q]*z+m[12+q]),sx=(c[0]/c[2]*.5+.5)*W,sy=(.5-c[1]/c[2]*.5)*H;if(c[2]<.1||sx<8||sy<60||sx>W-260||sy>H-120)continue;const t=d>.12&&d<.24&&b.px[k]>240&&b.px[k+1]>130?'near':d>.32&&d<.46?(b.px[k]>245?'lit':b.px[k]<12?'shade':0):r>.64?'edge':0;if(t)out[t].push([sx,sy,d])}return out})()`);
      /* the light is measured on the picture alone: a subtitle lies right across the mat */
      await page.evaluate(()=>{const s=document.createElement('style');s.id='nowords16';s.textContent='body>*:not(canvas):not(#game){visibility:hidden!important}#game>*:not(canvas){visibility:hidden!important}';document.head.append(s)});await frames(1);
      const shot64=(await page.screenshot({type:'png',timeout:120000})).toString('base64');await page.evaluate(()=>document.getElementById('nowords16').remove());return page.evaluate(async([src,pts])=>{const im=new Image();im.src='data:image/png;base64,'+src;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const k=im.width/innerWidth,o={};
        const of={},mid=v=>{v=[...v].sort((a,b)=>a-b);return v.length?v[v.length>>1]:-1};for(const n in pts){of[n]=pts[n].map(([x,y,d])=>{const p=g.getImageData(Math.round(x*k),Math.round(y*k),1,1).data;return [p[0]*.3+p[1]*.59+p[2]*.11,d]});o[n]=Math.round(mid(of[n].map(v=>v[0])));o[n+'N']=of[n].length}
        /* a lamp fades with distance, so a shaded spot is held against lit ones as far from the flame as it is (1.5 cm more or less) */
        const w=[];for(const [v,d] of of.shade||[]){const q=mid((of.lit||[]).filter(l=>Math.abs(l[1]-d)<.015).map(l=>l[0]));if(q>0)w.push(v/q)}o.dark=w.length?+mid(w).toFixed(2):-1;o.darkN=w.length;return o},[shot64,pts])};
    await frames(2);

    if(PART==='sit'){
      await shot('1-round-the-mat');
      for(const w of ['mira-vale','asha-wren','ivo-reed','dara-wren','lisuna']){const b=await body(w);if(!b){ok(false,w+' is there');continue}
        const low=Math.max(b.hip[0][1],b.hip[1][1]),wide=b.knee[1][0]-b.knee[0][0],crossed=b.ankle[0][0]-b.ankle[1][0]>-.06&&Math.abs(b.ankle[0][0])<.12&&Math.abs(b.ankle[1][0])<.12,floor=Math.min(...b.ankle.map(a=>a[1]),...b.knee.map(a=>a[1]));
        ok(low<.2&&wide>b.hip[1][0]-b.hip[0][0]+.24&&crossed&&floor>-.01&&b.knee.every(k=>k[1]<.34&&k[2]<-.05),w+' sits cross-legged on the ground: hips '+low.toFixed(2)+' m up, knees '+wide.toFixed(2)+' m apart, ankles '+b.ankle.map(a=>a[0]).join(' and ')+' from the middle')}
      const drawn=await ev('[...__drawn]');ok(!drawn.some(m=>/table16|stool|place16|cake16|bowl16/.test(m))&&['spread16','cup16','slice16'].every(m=>drawn.includes(m)),'no table and no stools; the mat, bowls and slices are: '+drawn.join(' '));
      ok(await ev('(()=>{const w=IB82.swept;if(!w||!w.on)return false;let n=0;for(const k in IB82.q){const q=IB82.q[k];for(let i=0;i<q.n;i++)if(Math.hypot(q.d[i*12]-w.x,q.d[i*12+2]-w.z)<1.3)n++}return n===0})()'),'nothing grows up through the mat');
      {const s=await body('lisuna');ok(s.wrist.every(w=>w[1]<.34&&w[2]>-.36),'her hands are in her lap at first: '+JSON.stringify(s.wrist))}
      await jump(18.6);ok(await on(B+'.cue>=5'),'Dara asks for her hand');
      {const at=(await t()).time;await jump(at+2.2);await frames(3);const d=await body('dara-wren');ok(d.wrist[1][1]>.45&&d.wrist[1][2]<-.34&&d.palmUp[1]>.6,'Dara holds out her open palm: '+JSON.stringify([d.wrist[1],d.palmUp[1]]))}
    }
    if(['hands','light','ends','dish'].includes(PART)){
      await jump(18.6);ok(await on(B+'.hands.choosing'),'"Which one?" is hers to answer');await frames(2);
      // the jump steps the scene without a controller, so let one real step put the controller's words up
      await page.evaluate(()=>new Promise(r=>{const T=performance.now(),q=()=>{if(document.querySelector('#choose16').textContent.includes('LT')||performance.now()-T>20000){window.__hold=1;r()}else requestAnimationFrame(q)};window.__when=()=>document.querySelector('#choose16').textContent.includes('LT');window.__hold=0;q()}));await frames(1); /* and stands still the moment they are up: after three seconds of silence a hand opens by itself */
      if(PART==='hands'){
      {const s=await body('lisuna');ok(s.wrist.every(w=>w[1]>.48&&w[2]<-.3)&&s.palmUp.every(u=>u<-.5),'two fists held out, backs up: '+JSON.stringify([s.wrist,s.palmUp]))}
      {const q=await words();good(q,'which one');ok(q.out.filter(o=>o.k==='choose').map(o=>o.t).join()==='LT · Left hand,RT · Right hand'&&q.out.filter(o=>o.k==='choose').every(o=>o.x1>.9&&o.y0>.6),'the two hands are named bottom right')}
      await shot('2-which-one')}
      // light: near the flame the mat is much brighter than at its edge, and a bowl's shadow is darker than the mat beside it at the same distance
      if(PART==='light'){console.log('     round the lights:',await ev('JSON.stringify([TLIGHT16.row(0),TLIGHT16.row(1),[P.x,P.y,P.z],SUPPERMAT16.sit,L116.np,Array.from(L116.pl.slice(0,12))])'));{const L=await light();console.log('    ',JSON.stringify(L));ok(L.near>L.edge*1.8,'the lamp makes a pool of light: '+L.near+' by the flame, '+L.edge+' at the edge');const over=await ev('window.__cam=[.02,2.3,.9,0,0,-.02];0').then(()=>frames(3)).then(light);await ev('window.__cam=null;0');console.log('     from above',JSON.stringify(over));ok(over.darkN>20&&over.dark<.85,'the bowls throw a shadow: behind one it is '+Math.round(over.dark*100)+'% as light as on the open mat as far from the flame')}
      await from('3b-from-above',[.02,2.3,.9,0,0,-.02]);await from('3c-clothes',[.05,.78,.12,.62,.2,-.62]);await from('3d-lisuna',[-.55,1.15,-.75,0,.42,1.05]);await from('3e-lisuna-side',[-1.5,.95,.35,0,.38,1.1])}
      else{ok(await pressStill(6,B+'.hands.opened[0]===__fix111.ev("'+B+'.hands.opened[0]")'),'LT opens the left hand');
      {const q=await t();ok(q.hands.opened[0]>0&&!(q.hands.opened[1]>0),'only the left one: '+JSON.stringify(q.hands.opened))}
      if(PART!=='dish'){await jump(Math.max((await t()).time,((await t()).hands.opened[0]||0)+.75));await frames(3);{const s=await body('lisuna');ok(s.palmUp[0]>.6&&s.palmUp[1]<-.4,'its palm is up and the other still shut: '+JSON.stringify(s.palmUp));ok(await ev('__drawn.has("end16")'),'a cake end lies in it')}}
      if(PART==='hands')await shot('3-the-left-hand');else{ok(await on(B+'.hands.opened[1]>0'),'the other opens on "both ends!"');await on(B+'.hands.palms');await jump((await t()).time+.8);await frames(3);
      if(PART==='ends'){
      {const s=await body('lisuna'),a=await body('asha-wren');ok(s.palmUp.every(u=>u>.6),'both palms up: '+JSON.stringify(s.palmUp));ok(a.wrist[1][1]>.4&&Math.hypot(a.wrist[1][0]-a.head[0],a.wrist[1][1]-a.head[1],a.wrist[1][2]-a.head[2])<.24,'Asha’s hand is at her mouth: '+JSON.stringify([a.wrist[1],a.head]))}
      {const q=await words();good(q,'both ends');ok(q.out.some(o=>o.k==='button'&&/^Y .* Eat one/.test(o.t)),'Y eats one')}
      await shot('4-both-ends')}
      ok(await pressStill(3,B+'.taken===1'),'she eats one in front of Ivo');{const q=await t();await jump(q.time-q.hands.since+1.7)}await frames(3);
      if(PART==='ends'){{const s=await body('lisuna');ok(Math.hypot(s.wrist[1][0]-s.head[0],s.wrist[1][1]-s.head[1],s.wrist[1][2]-s.head[2])<.26,'the hand is at her mouth: '+JSON.stringify([s.wrist[1],s.head]))}await shot('5-she-eats-one')}else{
      await on(B+'.cue>=9',20);await jump((await t()).time+1);await frames(3);{const v=await body('ivo-reed');ok(v.wrist.every(w=>w[1]>.42)&&v.palmUp.every(u=>u>.4),'Ivo throws up his hands: '+JSON.stringify([v.wrist,v.palmUp]))}await shot('6-where-she-gets-it');
      ok(await on(B+'.hands.down',20),'what is left goes down on her dish');await frames(2);await shot('6b-on-her-dish');{const q=await t();ok(q.hands.ends[1]===2&&q.hands.ends[0]===0,'one end eaten, one on the dish: '+JSON.stringify(q.hands.ends))}}}}
    }
    if(PART==='eat'){
      await jump(62);await hold(0);await frames(2);
      // the right stick, down to her dish
      await page.evaluate(()=>window.__padAxis?window.__padAxis(3,.8):window.__pad.axes[3]=.8);const found=await till(B+'.focus===4',40000);await page.evaluate(()=>window.__padAxis?window.__padAxis(3,0):window.__pad.axes[3]=0);ok(found,'the right stick finds the dish in front of her');
      await hold(1);await shot('7-her-dish');const b0=await t();ok(await pressStill(3,B+'.taken==='+(b0.taken+1)),'Y takes the slice');let near=9,lean=0,low=9;
{await hold(1);const q=await t(),at=q.time-q.hands.since;for(let k=.35;k<4.4;k+=.35){await jump(at+k);await frames(2);const s=await body('lisuna');near=Math.min(near,Math.hypot(s.wrist[1][0]-s.head[0],s.wrist[1][1]-s.head[1],s.wrist[1][2]-s.head[2]));if(s.wrist[1][2]<lean)lean=s.wrist[1][2],low=s.wrist[1][1]}await hold(0)}
      ok(near<.27&&lean<-.24&&low<.26,'her hand goes to the dish (wrist '+(-lean)+' m ahead, '+low+' m up) and to her mouth ('+near.toFixed(2)+' from her head)');ok(await ev(B+'.hands.slice===2'),'two bites and it is gone');
      await jump(112);{const q=await t();ok(q.hands.meals.filter(n=>n>0).length>=3,'the others eat and drink meanwhile: '+q.hands.meals)}
    }
    if(PART==='rise'||PART==='rise2'){
      if(PART==='rise'){
      // Ivo gets up at 119, by a hand and one knee, in 3.4 s. Hips, hands, knee and the foot he pushes from, in the ground's own metres
      await hold(1);await jump(118.9);const run=[];for(let k=0,pic=0;k<17;k++){await jump(119.02+k*.215);await frames(1);const q=await page.evaluate(()=>{const k=__B['orig.ivo-reed'];if(!k)return null;const p=i=>[k.b[i*16+12],k.b[i*16+13]-k.y,k.b[i*16+14]];return {k:k.k,hip:k.b[13]-k.y,kneeL:p(8),kneeR:p(10),footL:p(22),footR:p(24),handL:p(19),handR:p(21)}});run.push(q);const t=[.55,1.5,2.4];if(pic<3&&-q.k*3.4>t[pic]){await from('8-ivo-gets-up-'+(++pic),[1.5,.85,2.3,.92,.52,0])}}
      const up=run.filter((q,i)=>!i||q.k!==run[i-1].k),far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),at=(a,b)=>up.filter(q=>-q.k>=a&&-q.k<=b);console.log('     hips '+up.map(q=>q.hip.toFixed(2)).join(' '));
      ok(up[0].hip<.25&&up.at(-1).hip>.7&&up.every((q,i)=>!i||q.hip>=up[i-1].hip-.03&&q.hip-up[i-1].hip<.2),'Ivo comes up off the ground without a jump, from '+up[0].hip.toFixed(2)+' to '+up.at(-1).hip.toFixed(2)+' m');
      ok(Math.min(...at(.05,.3).map(q=>q.handR[1]))<.14,'he puts a hand on the ground: '+Math.min(...at(.05,.3).map(q=>q.handR[1])).toFixed(2)+' m up');
      ok(at(.3,.55).every(q=>q.kneeR[1]>-.02&&q.kneeR[1]<.17&&q.kneeL[1]>.3),'then he is on one knee, the other up');
      {const g=Math.min(...at(.45,.65).map(q=>Math.max(far(q.handL,q.kneeL),far(q.handR,q.kneeL))));ok(g<.24,'both hands on that knee: '+g.toFixed(2)+' m from it')}
      {const f=at(.32,.98).map(q=>q.footL),m=Math.max(...f.map(a=>Math.hypot(a[0]-f[0][0],a[2]-f[0][2])));ok(m<.05,'the foot he pushes from does not slide: '+(m*100).toFixed(1)+' cm')}
      ok(up.every(q=>Math.min(q.footL[1],q.footR[1])>-.01&&Math.min(q.footL[1],q.footR[1])<.16),'and he is never off the ground');
      }else
      // Dara at 145 and Asha at 186 go straight up over their crossed feet: hips before head, nobody in the air
      for(const [who,at,cam] of [['dara-wren',145,[2.15,.8,.55,.72,.5,-.72]],['asha-wren',186,[-2,.8,1.5,-.98,.5,0]]]){await hold(1);await jump(at-.1);const q=[];for(let k=0,pic=0;k<9;k++){await jump(at+.1+k*.3);await frames(1);q.push(await page.evaluate(w=>{const k=__B['orig.'+w];return [k.k,k.b[13]-k.y,k.b[2*16+13]-k.y,Math.min(k.b[22*16+13],k.b[24*16+13])-k.y,Math.min(k.b[8*16+13],k.b[10*16+13])-k.y]},who));if(!pic&&-q.at(-1)[0]>.42){pic=1;await from('8-'+who.split('-')[0]+'-gets-up',cam)}}
        console.log('     '+who+' hips '+q.map(v=>v[1].toFixed(2)).join(' ')+' · head '+q.map(v=>v[2].toFixed(2)).join(' '));ok(q[0][1]<.3&&q.at(-1)[1]>.7&&q.every((v,i)=>!i||v[1]>=q[i-1][1]-.04)&&Math.min(...q.map(v=>v[2]))<q[0][2]&&q.every(v=>v[3]>-.02&&v[3]<.16&&v[4]>-.02),who+' tips forward, then up: hips first, head last, feet on the ground')}
    }
    if(PART==='gone'){
      // Asha goes at 186, on the fire's side: never through the fire
      await hold(1);let close=9;const F=await ev('(()=>{const w=IB82.swept;return [w.x-1.57,w.z-.99]})()');await jump(186.2);for(let k=0;k<12;k++){await jump(186.6+k*.6);await frames(1);const q=await ev('(()=>{const a=C117.cast.find(c=>c.who==="Asha Wren");return a?[a.x,a.z]:null})()');if(q)close=Math.min(close,Math.hypot(q[0]-F[0],q[1]-F[1]))}
      ok(close>.55&&close<9,'Asha walks clear of the fire: '+close.toFixed(2)+' m');await hold(1);await shot('9-two-left');
    }
    if(PART==='phone'){
      await jump(18.6);ok(await on(B+'.hands.choosing'),'"Which one?" on a phone');await frames(2);
      const size=page.viewportSize();for(const [w,h,n] of [[size.width,size.height,'upright'],[844,390,'lying']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(1200);const q=await words();good(q,'which one, '+n);ok(q.out.filter(o=>o.k==='choose').map(o=>o.t).join()==='Left hand,Right hand','the hands are named without a button ('+n+')');await shot('phone-'+n)}
      await page.locator('#choose16 button').first().tap({timeout:20000}).catch(()=>{});await hold(0);ok(await till(B+'.hands.opened[0]>0',9000)&&!(await ev(B+'.hands.opened[1]>0')),'a tap on "Left hand" opens it');
    }
    ok(!await ev('SUPPERMAT16.err')&&!await ev('HH.birthday16.eyes.state.err'),'no error inside: '+await ev('[SUPPERMAT16.err,HH.birthday16.eyes.state.err].join()'));
  }catch(e){fails++;console.log('FAIL',e.stack||e)}
  ok(!errors.length,'no page errors '+errors.slice(0,2).join(' | '));console.log(fails?fails+' FAILED':'ALL PASS');clearTimeout(T);await browser.close().catch(()=>{});server.close();process.exit(fails?1:0)})();
