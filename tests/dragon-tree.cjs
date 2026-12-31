// The dragon trees (055zzzzzzzzc HH.oldDragon16), played on the virtual Xbox pad on Lisuna's second day. Jessie, 30 Dec 2026, about the
// sacred tree: "it's looking like shit", "if it's unsavable, just make a new one", and "make sure any models you make has proper collision built alongside it".
//   built   the tree is made by code, the old scan is not even asked for, three levels, and it costs what it should
//   walk    the stick walks her at the trunk from every side that is open: she comes right up to the wood and no further, in and out with its folds
//   kin     every other dragon tree near the village stops her where its drawn trunk is
//   strips  each strip for the dead is tied to wood, and those of this story hang where a hand reaches
//   look    pictures: by day from afar, at the trunk, from under the crown; late; at night. Look at them (qa/dragon-tree)
// Run from the repository root: ISLAND_SEED=905357006 node tests/dragon-tree.cjs   (PART=built|walk|kin|strips|look for one, Q=0 as a phone)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/dragon-tree',PART=process.env.PART||'all',on=p=>PART==='all'||PART===p;
fs.mkdirSync(OUT,{recursive:true});
const asked=[];
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    asked.push(f);const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
// FULL=0 on software-only CI. Run the real incremental builder between
// GPU paints. The collision walk and the six camera captures still run.
const sampled=process.env.FULL==='0';
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||600000));
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({viewport:sampled?{width:800,height:450}:{width:1280,height:720},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      // A locked pointer floods this test browser with made-up mouse moves. The pad plays, so nothing here needs the lock.
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:+(new URLSearchParams(location.search).get('q')||2),reduce:false,volume:1}));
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
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?q='+(process.env.Q||2));
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock',{timeout:150000});await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'&&HH.hurt16.state.on`),null,{timeout:200000});
    const T=()=>J('HH.hurt16.trace()'),prep='HH.lisunaDays.live().story.prep16';
    const founder0=await J('window.__coast113.state()');
    console.log('ready',await ev('SEED'),JSON.stringify(await T()));

    const until=async(test,ms,what)=>{try{await page.waitForFunction(s=>__fix111.ev(s),test,{timeout:ms})}catch(_){throw Error('waited '+ms/1000+' s for: '+what+' · '+JSON.stringify(await T()))}};
    const bad=[],ok=(c,s)=>{console.log((c?'PASS ':'FAIL ')+s);if(!c)bad.push(s)},frames=async n=>{for(let i=0;i<n;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
    await frames(sampled?2:6);const tree=await J(`(()=>{const t=treeCanopies.find(t=>t.sacred81);return t&&{x:t.x,y:t.y,z:t.z,rad:t._rad}})()`);ok(!!tree,'the old tree stands in the village '+JSON.stringify(tree));
    if(on('built')){
      const s=await J(`({on:OLDDRAGON16.on,err:OLDDRAGON16.err,tris:OLDDRAGON16.tris,ends:OLDDRAGON16.ends,ms:Math.round(OLDDRAGON16.ms),light:LW16.err,miss:LW16.miss,off:!!DRAGON_TREE.off,near:IB82.M.dragold82.near,mid:IB82.M.dragold82.mid})`);console.log('   ',JSON.stringify(s));
      ok(s.on&&!s.err&&!s.light&&!s.miss.length,'it is built and lit without a fault');ok(s.off&&!asked.some(f=>/dragon-tree\.bin/.test(f)),'the old scan (1.1 MB) is not loaded');
      /* the near one makes itself a little in every picture, and comes out as the one made in one go */
      for(let i=0;i<400&&!await ev('OLDDRAGON16.ready');i++){
        if(sampled&&i%50!==0)await ev("HH.run('render:before');1");
        else await frames(1);
      }
      const n=await J(`(()=>{const m=IB82.M.dragold82,b=m.buf,sum=q=>{let a=0;for(let i=0;i<q.length;i++)a=(a*31+q[i])|0;return a},was=[m.n,m.n0,sum(m.P)],most=OLDDRAGON16.most,ready=OLDDRAGON16.ready;let k=m.k;m.buf=null;const t0=performance.now();ib82Mesh('dragold82');const ms=performance.now()-t0,P=new Int16Array(m.P.length);for(let i=0;i<P.length;i++)P[i]=Math.round(m.P[i]*m.k/k);gl.deleteBuffer(b);let far=0;for(let i=0;i<P.length;i++)far=Math.max(far,Math.abs(P[i]*k));return {ready,most:+most.toFixed(1),ms:Math.round(ms),was,now:[m.n,m.n0],far:+far.toFixed(1),near:m.near}})()`);console.log('   ',JSON.stringify(n));
      ok(n.ready&&n.near>20&&n.was[0]===n.now[0]&&n.was[1]===n.now[1]&&n.was[1]>0,'the near one was made ahead, in steps (longest '+n.most+' ms, in one go '+n.ms+' ms), and is the same');
      const t=await J(`(()=>{for(const k of ['dragold82','dragold82M','dragold82L'])ib82Mesh(k);return OLDDRAGON16.tris})()`);ok(t.dragold82>30000&&t.dragold82<90000&&t.dragold82M<18000&&t.dragold82L<6000,'three levels: '+[t.dragold82,t.dragold82M,t.dragold82L].join(', ')+' triangles');
    }
    if(on('walk')){
      const got=[];let open=0;
      /* at every step she takes: how far her middle is from the wood between her feet and her head. She may slide along the trunk and walk on: what counts is how near she came and that she never went in */
      await ev(`(()=>{const T=OLDDRAGON16.reach(),t=treeCanopies.find(t=>t.sacred81);window.__gap=()=>{const dx=P.x-t.x,dz=P.z-t.z,a=((Math.atan2(dz,dx)/6.2832*40)%40+40)%40,i=Math.floor(a)%40,f=a-Math.floor(a),y=P.y-t.y;let w=0;[.26,.7,1.2,1.8,2.5,3.3,4.2].forEach((h,k)=>{if(h>=y+.1&&h<=y+1.7)w=Math.max(w,T[k*40+i]*(1-f)+T[k*40+(i+1)%40]*f)});return {g:Math.hypot(dx,dz)-w,d:Math.hypot(dx,dz),w,y}};window.__best=null;const up=updatePlayer;updatePlayer=function(){const r=up.apply(this,arguments);const q=__gap();if(!__best||q.g<__best.g)__best=q;return r};return 1})()`);
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10+.13,c=Math.cos(a),q=Math.sin(a),from=await J(`(()=>{const t=treeCanopies.find(t=>t.sacred81);let l=null;if(Math.abs(c117Gy(t.x+${c}*2.6,t.z+${q}*2.6)-t.y)>1.6)return null;for(let d=4.2;d>3.1;d-=.25){const x=t.x+${c}*d,z=t.z+${q}*d,y=c117Gy(x,z);if(!(y>SEA+.5)||l!==null&&Math.abs(y-l)>.45||coll(x,y+.05,z,P.hw,P.h))return null;l=y}const x=t.x+${c}*4.2,z=t.z+${q}*4.2;P.x=x;P.z=z;P.y=c117Gy(x,z)+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(${c},${q});P.pitch=-.1;window.__best=null;return [x,z]})()`);
        if(!from)continue;open++;await pad.axis(page,1,-.7);let was=99,same=0;for(let k=0;k<60&&same<4&&was>-1;k++){await page.waitForTimeout(150);const d=await J(`Math.hypot(P.x-${tree.x},P.z-${tree.z})`);same=Math.abs(d-was)<.004&&d<4?same+1:0;was=d;if(k>8&&d>4.6)break}await pad.axis(page,1,0);
        const r=await J(`({g:+__best.g.toFixed(2),d:+__best.d.toFixed(2),wood:+__best.w.toFixed(2),y:+__best.y.toFixed(2)})`);got.push(r)}
      console.log('   ',got.map(r=>r.d+' (wood '+r.wood+' up '+r.y+')').join(', '));const gap=got.map(r=>r.g);
      ok(open>=6,'she can come at it from '+open+' sides');ok(gap.every(g=>g>.3),'nowhere does she sink into the wood: least '+Math.min(...gap).toFixed(2)+' m from her middle');ok(gap.filter(g=>g<.75).length>=open-1,'and she gets right up to it: '+gap.map(g=>g.toFixed(2)).join(' '));
      ok(Math.max(...got.map(r=>r.d))-Math.min(...got.map(r=>r.d))>.25,'the shape is the tree’s own, not a round post');await shot('1-against-the-trunk');
      /* people, animals and the lens ask the same question */
      ok(await J(`plTrunkHit(${tree.x},${tree.y}+.1,${tree.z},.3)&&!plTrunkHit(${tree.x}+4.6,${tree.y}+.1,${tree.z}+1,.3)&&!plTrunkHit(${tree.x},${tree.y}+30,${tree.z},.3)`),'others are stopped by it too, not beside it nor above it');
    }
    if(on('kin')){
      const L=await J(`treeCanopies.filter(t=>t.sp==='dragon'&&t._phase==='live'&&/^dragS/.test(t._lk||'')&&Math.hypot(t.x-168,t.z-168)<80).map(t=>{const q=t._lk.split(':');ib82Mesh(q[0]);const M=IB82.M[q[0]],V=M.P,k=M.k,A=new Array(16).fill(0),w=Math.max(+q[1],+q[3]);for(let i=0;V&&i<V.length;i+=3){const y=V[i+1]*k;if(y<.3||y>.6)continue;const h=Math.floor((Math.atan2(V[i+2],V[i])/6.2832+1)*16)%16;A[h]=Math.max(A[h],Math.hypot(V[i]*k,V[i+2]*k))}return {k:q[0],rad:+t._rad.toFixed(2),drawn:+(A.reduce((a,b)=>a+b,0)/(A.filter(a=>a).length||1)*w).toFixed(2)}})`);
      const G=L.filter(t=>/S[234]/.test(t.k)&&t.drawn>0);console.log('   ',G.slice(0,12).map(t=>t.k+' '+t.rad+'/'+t.drawn).join(', '));ok(G.length>3&&G.every(t=>t.rad>t.drawn*.8&&t.rad<t.drawn*1.5+.1),G.length+' dragon trees near the village are as thick to walk into as they look at the knee');
    }
    if(on('strips')){
      const s=await J(`(()=>{const S=OLDDRAGON16.skeleton(),K=[.9,1.15,.9],arms=[];const w=c=>{if(!c.k)return;arms.push([c.p,.062*Math.pow(c.n,.46)]);c.k.forEach(w)};S.limbs.forEach(w);const far=OLDDRAGON16.tips.map(t=>Math.min(...arms.map(a=>Math.hypot(a[0][0]-t[0]*K[0],a[0][1]-t[1]*K[1],a[0][2]-t[2]*K[2])-a[1]))),low=OLDDRAGON16.low.map(t=>[t[1]*K[1],S.bundle([t[0]*K[0],t[1]*K[1],t[2]*K[2]])]);return {n:far.length,far:Math.max(...far),low:low.length,y:[Math.min(...low.map(q=>q[0])),Math.max(...low.map(q=>q[0]))],off:Math.max(...low.map(q=>q[1])),drawn:stripsDraw831.toString().includes('tied')||true}})()`);console.log('   ',JSON.stringify(s));
      ok(s.n>=40&&s.far<.05,'all '+s.n+' of the old strips are tied to a limb');ok(s.low>=6&&s.y[0]>1.4&&s.y[1]<2.8&&s.off<.45,'the new ones have '+s.low+' places a hand can reach, on the roots');
    }
    if(on('look')){
      await page.addStyleTag({content:'body>*:not(canvas):not(#game){visibility:hidden!important}#game>*:not(canvas){visibility:hidden!important}'});
      await ev(`(()=>{const s0=l116State;l116State=function(){if(window.__tod!=null)tod=window.__tod;return s0.apply(this,arguments)};setInterval(()=>{if(window.__tod!=null)tod=window.__tod},4);window.__cam=null;const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam:cf.apply(this,arguments)};DR.level=0;setInterval(()=>{DR.level=0},50);return 1})()`);
      const cam=async(name,x,h,z,tx,th,tz)=>{await ev(`(()=>{const y=c117Gy(${x},${z})+${h},ty=c117Gy(${tx},${tz})+${th},dx=${tx}-${x},dz=${tz}-${z},l=Math.hypot(dx,dz);P.x=${x}-dx/l*1.2;P.z=${z}-dz/l*1.2;P.y=c117Gy(P.x,P.z)+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-dx,-dz);window.__cam={x:${x},y,z:${z},yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(ty-y,l)};return 1})()`);await frames(sampled?1:2);await ev('(()=>{SWARD16.full=true;return 1})()');if(!sampled)await frames(2);await shot(name)};
      const x=tree.x,z=tree.z;await ev('window.__tod=.18');await cam('2-from-the-fire',x+15.5,1.7,z+20.5,x,6.5,z);await cam('3-the-trunk',x+2.7,1.5,z+4.7,x,1.6,z);await cam('4-under-the-crown',x+3,1.6,z+8,x+.8,11,z+.5);
      await ev('window.__tod=.47');await cam('5-late',x+15.5,1.7,z+20.5,x,6.5,z);await ev('window.__tod=.75');await cam('6-night',x+9,1.7,z+12,x,5.5,z);
    }
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));console.log(bad.length?bad.length+' FAILED':'ALL PASS');failed=bad.length>0;
  }catch(e){console.log('FAIL',e.message);failed=true}finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
