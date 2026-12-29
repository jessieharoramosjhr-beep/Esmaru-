// The islanders' looks (055k), played on the virtual Xbox pad on Lisuna's second day. Jessie, 24 Dec 2026: "Make sure none of these people
// look white. They're literally from the Canary Islands, or they're based off of people from there, so it wouldn't make sense that they
// would be white."
// Checks: every islander in the village has brown skin and dark hair (grey and white hair is age), and they differ from each other in how deep
// their skin is and in its undertone (Jessie, the same day: "There should be variations");
// the named cast have the skin their file gives them; a world saved while they were drawn lighter comes back brown, each in their own
// place between lightest and darkest; the settlers keep their own looks. Then five of them stand in a row by day, at dusk and by the
// village fire, and the colour of each face is read off the screen. Shots in qa/keilan-look: look at them.
// Run from the repository root: ISLAND_SEED=905357006 node tests/keilan-look.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/keilan-look';fs.mkdirSync(OUT,{recursive:true});
const own=Object.fromEntries(Object.values(JSON.parse(fs.readFileSync('game/story/cast.json','utf8')).people).filter(p=>p.dna&&p.dna.skinRGB).map(p=>[p.id,p.dna.skinRGB]));
const same=p=>p.skin.every((v,i)=>Math.abs(v-own[p.id][i])<.004);
// CIELAB (D65) of an sRGB colour, 0 to 1: lightness, hue in degrees (skin 40 pink to 75 yellow), strength
const lab=c=>{const l=c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  const [r,g,b]=l,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883),A=500*(x-y),B=200*(y-z);
  return {L:116*y-16,h:(Math.atan2(B,A)*180/Math.PI+360)%360,C:Math.hypot(A,B)}};
const say=q=>'L'+q.L.toFixed(0)+' h'+q.h.toFixed(0)+' C'+q.C.toFixed(0);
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
    const ctx=await browser.newContext({viewport:{width:1280,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,volume:1}));
      // Paint only when asked. __row puts the people in place just before the paint; __read takes their faces' colours off the picture.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev(`const originalRender=render;render=function(){if(!window.__paint)return;window.__paint--;window.__row&&window.__row();originalRender.apply(this,arguments);window.__read&&window.__read()};window.__bare=[];const od=drawHumanMesh;drawHumanMesh=function(d,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L){if(d&&!d.look1125){const e=villagers().find(e=>e.v.dna===d);if(e)window.__bare.push(e.v.name)}const w=window.__line;if(!w||!L||L.vp!==mVP)return od.apply(this,arguments);const i=w.p.findIndex(e=>e.v.dna===d);if(i<0)return;w.drawn[i]=1;const q=w.at[i];return od.call(this,d,age,ok,eff,q[0],q[1],q[2],q[3],0,0,t,{scale:o&&o.scale},L)}`)}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const paint=async(n=1)=>{await page.evaluate(n=>window.__paint=n,n);await page.waitForFunction(()=>!window.__paint,null,{timeout:120000})};
    const ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'`),null,{timeout:200000});

    // Everyone in the village. Looks are given when someone is first asked for, and to the rest a few a second, in Lisuna's days too.
    const isle=`villagers().filter(e=>e!==P&&(e.v.native63||['keilan','canarian'].includes(HH.looks1125.groupOf(e))))`;
    for(let i=0;i<14&&!await ev(`villagers().every(e=>e.v.dna&&e.v.dna.look1125)`);i++){await paint();await page.waitForTimeout(1050)}
    ok(await ev(`villagers().every(e=>e.v.dna&&e.v.dna.look1125)`),'everyone in the village has their looks');
    ok(!await ev('window.__bare.length'),'nobody was drawn before they had them');
    const people=`${isle}.map(e=>({n:e.v.name,id:e.v.dna.castId||'',look:e.v.dna.look1125,skin:e.v.dna.skinRGB,hair:e.v.dna.hair&&e.v.dna.hair.col,eye:e.v.dna.eye}))`;
    const brown=(l,when)=>{for(const p of l){const q=lab(p.skin);console.log(' ',p.n.padEnd(12),say(q),'hair',p.hair,'eyes',p.eye,p.look)}
      const pale=l.filter(p=>lab(p.skin).L>52.5),pink=l.filter(p=>{const h=lab(p.skin).h;return h<48||h>90}),fair=l.filter(p=>![0,1,2,9,10].includes(p.hair));
      ok(!pale.length&&!pink.length,when+': '+l.length+' islanders, every one of them brown (lightest L'+Math.max(...l.map(p=>lab(p.skin).L)).toFixed(0)+', darkest L'+Math.min(...l.map(p=>lab(p.skin).L)).toFixed(0)+')');
      ok(!fair.length,when+': dark hair, or grey and white with age'+(fair.length?' – not '+fair.map(p=>p.n).join(', '):''))};
    const first=await J(people);brown(first,'a new story');
    const file=first.filter(p=>own[p.id]);
    ok(file.length>=10&&file.every(same),file.length+' of the named cast have exactly the skin their file gives them');
    const spread=(l,k)=>{const v=l.map(p=>lab(p.skin)[k]),m=v.reduce((a,b)=>a+b)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)};
    const L=first.map(p=>lab(p.skin).L);ok(Math.max(...L)-Math.min(...L)>15&&spread(first,'L')>5,'and they differ from each other: '+(Math.max(...L)-Math.min(...L)).toFixed(0)+' steps between the lightest and the darkest');
    const two=first.filter(p=>/two1125/.test(p.id)).map(p=>lab(p.skin));ok(two.length===2&&Math.abs(two[0].L-two[1].L)<6&&Math.abs(two[0].h-two[1].h)<8,'Hesa and Tavi look like sisters: '+two.map(say).join(' and '));
    // In every story, not only in this one: sixty pairs of them (one in ten islanders is lighter, but never one sister alone).
    const pairs=await J(`(()=>{const two=villagers().filter(e=>/two1125/.test(e.v.dna&&e.v.dna.castId||''));return Array.from({length:120},(_,i)=>{const o=two[i%2],e={...o,v:{...o.v,dna:Object.assign(randomDNA('f',{}),{castId:o.v.dna.castId})}};HH.looks1125.apply(e);return e.v.dna.skinRGB||[0,0,0]})})()`);
    const pl=pairs.map(lab);let far=0;for(let i=0;i<pl.length;i+=2)far=Math.max(far,Math.abs(pl[i].L-pl[i+1].L));ok(pairs.length===120&&far<6,'and in sixty more stories (at most '+far.toFixed(1)+' steps apart)');
    const crew=await J(`villagers().filter(e=>e.v.castId112&&/^crew/.test(e.v.castId112)).map(e=>[e.v.name,e.v.dna.look1125])`);
    ok(crew.length>=4&&crew.every(c=>c[1]!=='keilan16'&&c[1]!=='cast'),'the settlers keep their own looks ('+crew.length+' of them)');

    // Many more of them than live here: the same table, two hundred times.
    const many=await J(`Array.from({length:200},(_,i)=>{const s=i%2?'f':'m',e={type:'villager',v:{name:'Test '+i,sex:s,native63:true,dna:randomDNA(s,{})}};HH.looks1125.apply(e);const d=e.v.dna;return {n:e.v.name,skin:d.skinRGB,hair:d.hair.col,eye:d.eye}})`);
    const ml=many.map(p=>lab(p.skin));
    ok(ml.every(q=>q.L<52.5&&q.h>48&&q.h<78)&&many.every(p=>[0,1,2,9,10].includes(p.hair)),'two hundred more: L'+Math.min(...ml.map(q=>q.L)).toFixed(0)+' to L'+Math.max(...ml.map(q=>q.L)).toFixed(0)+', none pale, none blond');
    ok(spread(many,'L')>4.5&&spread(many,'h')>3,'no two families alike: depth varies by '+spread(many,'L').toFixed(1)+' and undertone by '+spread(many,'h').toFixed(1)+' degrees (hue '+Math.min(...ml.map(q=>q.h)).toFixed(0)+' to '+Math.max(...ml.map(q=>q.h)).toFixed(0)+')');
    const light=many.filter(p=>[1,2,5].includes(p.eye)).length/2;ok(light>8&&light<45,'eyes mostly dark brown, '+light.toFixed(0)+'% hazel, amber or green');

    // A world saved while they were drawn lighter.
    const old=await J(`(()=>{const l=${isle},k=[];l.forEach((e,i)=>{const t=i/(l.length-1),d=e.v.dna;d.skinRGB=[.86-.32*t,.70-.33*t,.56-.31*t];d.look1125='keilan';if(![9,10].includes(d.hair.col))d.hair={...d.hair,col:i%3?4:7};e.v.dna=JSON.parse(JSON.stringify(d));k.push(e.v.name)});HH.run('extLoad:after',{});return k})()`);
    await page.waitForFunction(()=>window.__fix111.ev(`villagers().filter(e=>e!==P&&(e.v.native63||['keilan','canarian'].includes(HH.looks1125.groupOf(e)))).every(e=>e.v.dna.look1125!=='keilan')`),null,{timeout:60000});
    const back=await J(people);brown(back,'an older save, loaded again');
    ok(back.filter(p=>own[p.id]).every(same),'and the named cast are themselves again');

    // Five in a row by the village fire, looking at her. Their faces are read where the picture was drawn.
    await ev(`(()=>{
      const fire=props.find(p=>p.tid==='bonfire');window.__fire=[fire.cx,fire.cz];
      window.__row=()=>{const w=window.__line;if(!w)return;const Y=w.yaw,f=[-Math.sin(Y),-Math.cos(Y)],r=[Math.cos(Y),-Math.sin(Y)];
        P.x=w.x;P.z=w.z;P.y=c117Gy(P.x,P.z)+.03;P.vx=P.vy=P.vz=0;P.yaw=Y;P.pitch=w.pitch||0;
        HU.budget=999;w.at=w.p.map((e,i)=>{const o=(i-(w.p.length-1)/2)*w.gap,d=w.d-Math.abs(o)*.12,x=P.x+f[0]*d+r[0]*o,z=P.z+f[1]*d+r[1]*o;e.x=x;e.z=z;e.y=c117Gy(x,z);e.hidden=false;/* they may have gone indoors meanwhile (Toma and Nessa, 29 Dec) */return [x,e.y,z,Y+Math.PI-o/w.d*.8]});w.drawn=[]};
      window.__read=()=>{const w=window.__line;if(!w||window.__paint)return;const g=gl,W=g.drawingBufferWidth,H=g.drawingBufferHeight,px=new Uint8Array(4),out=[];
        w.p.forEach((e,i)=>{if(!w.drawn[i]){out.push([e.v.name,null]);return}const Q=w.at[i],r=buildHuman(e.v.dna,e.v.age,'everyday'),s=.85*(e.v.scale||1),O=rig97Origins(r.D),hy=O[2][1],hh=r.D.headH;
          let n=0;const c=[0,0,0],at=(a,u,v)=>{const l=[a*hh,hy+u*hh,v*hh].map(q=>q*s),cs=Math.cos(Q[3]),sn=Math.sin(Q[3]),x=Q[0]+l[0]*cs+l[2]*sn,z=Q[2]-l[0]*sn+l[2]*cs,y=Q[1]+l[1],m=mVP;
              const q=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/q,(m[1]*x+m[5]*y+m[9]*z+m[13])/q]};
          /* cheeks, forehead and the bridge of the nose: a spread of single pixels, the middle half of them by brightness */
          const L=[];for(const [a,u] of [[-.2,.32],[.2,.32],[-.22,.36],[.22,.36],[0,.42],[-.1,.72],[.1,.72],[0,.68]])for(const [dx,dy] of [[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const p=at(a,u,-.42),X=Math.round((p[0]*.5+.5)*W)+dx,Yy=Math.round((p[1]*.5+.5)*H)+dy;if(X<0||Yy<0||X>=W||Yy>=H)continue;g.readPixels(X,Yy,1,1,g.RGBA,g.UNSIGNED_BYTE,px);L.push([px[0],px[1],px[2]])}
          L.sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2]);for(const p of L.slice(L.length>>2,L.length-(L.length>>2))){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];n++}
          const a=at(0,.45,-.42);out.push([e.v.name,n?c.map(v=>v/n/255):null,[(a[0]*.5+.5),(.5-a[1]*.5)]])});
        window.__faces=out}})()`);
    const row=async(name,who,tod,o={})=>{
      await ev(`(()=>{const f=window.__fire,a=${o.a??2.2},d=${o.off??2.6},p=${JSON.stringify(who)}.map(n=>villagers().find(e=>e.v.name.startsWith(n))).filter(Boolean),pr=HH.lisunaDays.live().story.prep16;pr.tod=${tod};
        window.__line={p,x:f[0]+Math.sin(a)*d,z:f[1]+Math.cos(a)*d,yaw:${o.away?'a+Math.PI':'a+'+(o.look??1.2)},d:${o.d??2.1},gap:${o.gap??.62},pitch:${o.pitch??-.02}};window.__faces=null;return p.length})()`);
      // whoever has not been near yet gets a body over some pictures (055zzzzzzzk)
      for(let k=0;k<60;k++){await paint(1);const q=await page.evaluate(()=>window.__faces);if(q&&q.length&&q.every(p=>p[1]))break}
      await paint(3);await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:120000});
      const f=await page.evaluate(()=>window.__faces);console.log('shot',name);for(const [n,c] of f)console.log('  ',n.padEnd(12),c?say(lab(c)):'not on the picture');return f.filter(q=>q[1]).map(q=>[...q.slice(0,3),tod])};
    const A=['Mira','Asha','Oren','Dara','Ivo'],B=['Amara','Toma','Nessa','Tobin','Bram'],D=['Willa','Lina','Kellan','Hesa','Tavi'],faces=[];
    for(const [n,l] of [['1-day',A],['2-day',B],['3-day',D]])faces.push(...await row(n,l,.3));
    faces.push(...await row('4-dusk',A,.585),...await row('5-dusk',D,.585));
    // the fire that burns now (the story puts it elsewhere after the start: until 29 Dec everybody stood four metres before it, in the dark, with their backs to it), and she beside it, not between it and them, where her own shadow falls on them
    await ev(`(()=>{const [x,z]=window.__fire,q=vx84FireSources().filter(s=>s.kind!=='torch').sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];window.__fire=[q.x,q.z];return 1})()`);
    faces.push(...await row('6-fire',A,.7,{off:1.5,look:1.57,d:2.2}),...await row('7-fire',B,.7,{off:1.5,look:1.57,d:2.2}));
    // white is light and without colour. By day the hue has to be brown too; dusk is red and moonlight blue on everyone
    const seen=faces.map(([n,c,,tod])=>[n,lab(c),tod]),bad=seen.filter(([,q,tod])=>q.L>(tod>.65?45:62)||tod<=.65&&q.L>40&&q.C<14||tod<.5&&(q.h<40||q.h>90));
    ok(seen.length>=22&&!bad.length,'no face looks white in daylight, at dusk or by the fire ('+seen.length+' read'+(bad.length?'; not '+bad.map(b=>b[0]+' '+say(b[1])).join(', '):'')+')');
    ok(!errors.length,'no page errors');console.log('ALL PASS');
  }catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0);
})();
