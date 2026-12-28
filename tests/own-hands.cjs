// Hands that belong to somebody (055vb OWNHANDS16; docs/HANDS.md), in the character lab:
//   - Gil wears his own axe hands, painted once and never again while he stands there; they go when he goes, pictures and all;
//   - Diego's left hand has three fingers and his right has five, in every shape a hand can take; Ines's burn is on the right hand alone;
//   - a list can be given to anybody (dna.handsAs16, or dna.hands16 out of a save), and one more thing can be put on hands that are there;
//   - a hand at rest is the person's own; Mateo's and Lisuna's hands are not touched by any of it;
//   - what a pair costs in memory, on a computer and on a phone.
// In play, on the pad, the same hands are met in tests/gil.cjs. Pictures in qa/own-hands/. Run from anywhere: node tests/own-hands.cjs   (CHROME=path of a browser, OUT=folder)
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../game'),OUT=process.env.OUT||path.resolve(__dirname,'../qa/own-hands');fs.mkdirSync(OUT,{recursive:true});
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.css':'text/css'};let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const errs=[],b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},600000);
  try{
    const c=await b.newContext({viewport:{width:560,height:560},serviceWorkers:'block'});await c.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}))});
    const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push(m.text().slice(0,300))});
    await p.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab&lisuna`,{timeout:300000});await p.waitForFunction(()=>window.__fix111&&window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)&&window.MATEO16&&(MATEO16.entry||MATEO16.err),null,{timeout:300000});
    const ev=s=>p.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev(`JSON.stringify(${s})`));await p.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
    const draw=(n,w=200)=>p.evaluate(async([n,w])=>{const cv=document.getElementById('gl');cv.width=cv.height=w;let u;for(let i=0;i<n;i++){u=CHARLAB.capture();await new Promise(r=>setTimeout(r,15))}return u.split(',')[1]},[n,w]);
    const shot=async(name,state,view)=>{await p.evaluate(([s,v])=>{CHARLAB.set({state:s,view:v,subject:0,hud:false});CHARLAB.people[0].yaw=0},[state,view]);await draw(8);fs.writeFileSync(`${OUT}/${name}.png`,Buffer.from(await draw(1,620),'base64'))};
    const his=`PEOPLE16.sets.get('gil').hands`,wear=async as=>{await ev(`(()=>{const p=CHARLAB.people[0],d=castDNA112('crew.gil','m');d.castId='crew.gil';d.sex='m';d.uid=91234;d.wear16=false;d.wearSlug16='none';d.out={everyday:{top:'bare',bottom:'trousers',shoes:'bare',head:'none'}};${as};p.dn=d;p.age=36;Object.assign(p.e.v,{dna:d,name:'Gil',age:36,sex:'m',native63:false});return 1})()`);
      await p.evaluate(()=>{CHARLAB.set({state:'idle-neutral',view:'hand',subject:0,hud:false})});for(let i=0;i<60;i++){await draw(2);if(await ev(`(()=>{const e=PEOPLE16.sets.get('gil');return !!(e&&e.state===1&&e.hands&&e.hands.own&&e.hands.own.done&&e.hands.own.step===6)})()`))return true}return false};
    // how much of a hand's picture is clearly paler, or darker, than the skin: left half, right half
    const sheet=()=>J(`(()=>{const o=${his}.own,fb=gl.createFramebuffer(),old=gl.getParameter(gl.FRAMEBUFFER_BINDING),w=o.small?512:1024,h=w/2,q=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.pic[0],0);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.bindFramebuffer(gl.FRAMEBUFFER,old);gl.deleteFramebuffer(fb);
      const r={pale:[0,0],dark:[0,0]};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,s=x<w/2?0:1,l=q[i+1]/255*3.2-2;if(l>.28&&q[i+2]/255*3.2-2>.35)r.pale[s]++;if(l<-.55&&q[i]/255*3.2-2<-.5)r.dark[s]++}return r})()`);

    /* 1. Gil */
    ok(await wear(''),'Gil has hands of his own, painted while he stood there');const n0=await ev('OWNHANDS16.painted');await draw(40);
    ok(await ev('OWNHANDS16.painted')===n0,'forty pictures later they have not been painted again');
    const cost=await J(`({k:Math.round(${his}.own.size/1024),ms:Math.round(${his}.own.ms),small:${his}.own.small})`);console.log('    a pair takes',JSON.stringify(cost));ok(cost.k<=8300,'a pair takes no more than 8 MB on a computer');
    await shot('gil-back','idle-neutral','handB');await shot('gil-palm','idle-neutral','handP');
    /* 2. what each one's hands are, from the shape itself */
    const reach=await J(`['none','diego'].map(w=>[0,1].map(s=>{const T0=BHANDS.tape('m',0),S=w==='none'?null:OWNHANDS16.of({handsAs16:w}),T=S?OWNHANDS16.tape(S,T0,'m',0,s):T0,r=[0,0,0,0,0];for(let i=0;i<T0.n;i++){const f=T0.b[i]<2?-1:(T0.b[i]-2)/3|0;if(f>=0)r[f]=Math.max(r[f],-T.P[i*3+1])}return r.map(v=>Math.round(v*1000))}))`);console.log('    how far each finger reaches from the wrist, mm: common',reach[0][0].join(' '),'; Diego left',reach[1][0].join(' '),'right',reach[1][1].join(' '));
    ok(reach[1][0][4]<100&&reach[1][0][3]<145&&reach[1][0][1]>160&&reach[1][0][2]>170,'on Diego\'s left hand the little finger ends at the knuckle, the ring finger at its middle joint, and the others are whole');
    ok(reach[1][1].every((v,i)=>v>reach[0][1][i]*.93),'his right hand has all five');
    const bad=await J(`(()=>{const S=OWNHANDS16.of({handsAs16:'diego'}),out=[];for(const l of [0,1,2]){const T=OWNHANDS16.tape(S,BHANDS.tape('m',l),'m',l,0);for(let i=0;i<T.n*3;i++)if(!Number.isFinite(T.P[i])||!Number.isFinite(T.N[i])){out.push(l);break}for(let i=0;i<T.n;i++)if(T.P[i*3+1]>-.2&&(T.b[i]>13||T.b2[i]>13&&T.w[i]>.02))out.push(l+':'+i+' b'+T.b[i]+' b2 '+T.b2[i]+' w'+(+T.w[i]).toFixed(3)+' y'+T.P[i*3+1].toFixed(3))}return [out.length].concat(out.slice(0,6))})()`);ok(bad[0]===0,'every point of it is sound, near and far, and none follows a finger that is gone '+bad.join());
    /* 3. somebody else's hands on him: the switch */
    ok(await wear(`d.handsAs16='diego'`),'Diego\'s hands on Gil\'s arms');await shot('diego-left','idle-neutral','handL');await shot('diego-point','point','hand');const rest=await J(`BHANDS.st.get(91234)?.map(s=>+((s.a[4]+s.a[8])/2).toFixed(2))`);
    ok(await ev(`OWNHANDS16.live`)===1,'the hands he had before are gone');
    ok(await wear(`d.handsAs16='ines'`),'Ines\'s hands on Gil\'s arms');let q=await sheet();console.log('    paler than the skin, points of the picture: left',q.pale[0],'right',q.pale[1]);ok(q.pale[1]>1500&&q.pale[0]<q.pale[1]*.2,'the burn is on the right hand and not on the left');await shot('ines-right','idle-neutral','hand');
    ok(await wear(`d.handsAs16='samuel'`),'Samuel\'s hands on Gil\'s arms');const rest2=await J(`(()=>1)()`)&&await (async()=>{await p.evaluate(()=>CHARLAB.set({state:'idle-neutral',view:'hand',subject:0}));await p.waitForTimeout(700);await draw(12);return J(`BHANDS.st.get(91234)?.map(s=>+((s.a[4]+s.a[8])/2).toFixed(2))`)})();
    await wear(`d.handsAs16='diego'`);await p.waitForTimeout(700);await draw(12);const rest1=await J(`BHANDS.st.get(91234)?.map(s=>+((s.a[4]+s.a[8])/2).toFixed(2))`);console.log('    how far the fingers are bent at rest: Diego',rest1,'Samuel',rest2);ok(rest1&&rest2&&rest1.every((v,i)=>v>rest2[i]+.05),'at rest Diego\'s hands stay half closed and Samuel\'s lie open');
    /* 4. a list out of a save, and one more thing on it */
    ok(await wear(`d.hands16=JSON.parse(JSON.stringify({thick:1.05,marks:[['ink','left',['thumb',2.4,0],7]]}))`),'a list of one\'s own, as a save would hold it');q=await sheet();ok(q.dark[0]>30&&q.dark[1]<q.dark[0]*.3,'its ink is on the left thumb alone ('+q.dark+')');
    const n1=await ev('OWNHANDS16.painted');await ev(`OWNHANDS16.add(${his},['ink','right',['back',.5,.6],12])`);await draw(12);q=await sheet();ok(await ev('OWNHANDS16.painted')===n1+1&&q.dark[1]>200,'one more stain, on the right, painted once ('+q.dark+')');
    /* 5. the two leads */
    const leads=await J(`({m:OWNHANDS16.of({castId:'pc.founder'}),l:OWNHANDS16.of({castId:'orig.lisuna'}),mo:!!(MATEO16.entry&&MATEO16.entry.hands&&MATEO16.entry.hands.own),f:[bodyDims({castId:'pc.founder',uid:7,frame:.6,fat:.4,fit:.5}).finger16??null,bodyDims({castId:'orig.lisuna',uid:8,frame:.2,fat:.4,fit:.5}).finger16??null]})`);ok(leads.m===null&&leads.l===null&&!leads.mo&&leads.f.every(v=>v===null),'Mateo and Lisuna have the hands they had');
    /* 6. he goes, and they go; and on a phone */
    const tex=await J(`(()=>{const e=PEOPLE16.sets.get('gil'),t=e.hands.own.pic.slice();PEOPLE16.free(e);return {was:t.length,left:t.filter(x=>gl.isTexture(x)).length,live:OWNHANDS16.live}})()`);ok(tex.was===2&&tex.left===0&&tex.live===0,'when he goes, his hands\' pictures go with him '+JSON.stringify(tex));
    await ev('window.__q=S.quality;S.quality=0;1');ok(await wear(''),'on the setting of a phone he has them too');const k=await J(`({k:Math.round(${his}.own.size/1024),small:${his}.own.small})`);ok(k.small&&k.k<=2100,'there a pair takes no more than 2 MB: '+k.k+' kB; seven people '+(k.k*7/1024).toFixed(1)+' MB');await ev('S.quality=window.__q;1');
    const e=await J('[OWNHANDS16.err,HANDSKIN.err,BHANDS.err||null,PEOPLE16.err]');ok(e.every(x=>x==null),'nothing in the problem log '+JSON.stringify(e));ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
  }catch(e){ok(false,String(e&&e.stack||e).slice(0,600))}finally{clearTimeout(T);await b.close();server.close()}
  console.log(fails?fails+' FAILED':'PASS own-hands');process.exit(fails?1:0)})();
