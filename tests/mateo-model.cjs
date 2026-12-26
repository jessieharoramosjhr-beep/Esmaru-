// node tests/mateo-model.cjs [lab|game]...: Mateo has a body, head, skin and hair of his own (MATEO16, 055zzz7l), and all that worked on the old one works on it.
// Jessie, 25 Dec 2026: "I want you to make new character models ... for the way that you made for Lizuna's people and for Lizuna as well ... Like, don't
// actually use the model as a base".
// lab: close, turned, whole and walking; every old garment of his wardrobe over the new body; arms only, legs only, through his own eyes and climbing; dirt,
//   blood and wet skin; fat, gaunt and strong; lying dead; the light list, far away, switched off and with his files missing the model he had before; and what a
//   draw costs in memory. One sheet: qa/mateo/lab.jpg.
// game: First Light on the virtual Xbox pad: he walks, looks at himself in the water, takes his cap off, bathes, wears each outfit he owns, looks down at his own
//   legs, sees his hands, grows fat over nights of feasting, and is himself after saving and loading. One sheet: qa/mateo/game.jpg.
// GAME=<folder> plays another build. MAX_MS: how long it may take. ROWS=1,4 draws only those rows of the lab sheet.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.resolve(process.env.OUT||path.join(__dirname,'../qa/mateo'));fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e||gone&&gone.test(q.url)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let gone=null,fails=0;const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||1500000));
const ok=(v,what)=>{console.log(v?'PASS':'FAIL',what);if(!v)fails++},ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info','--js-flags=--expose-gc'];
const ERR=`[MATEO16.err,PEOPLE16.err,STRAND16.err,HANDSKIN.err,LEADSKIN16.err,typeof WEAR16==='undefined'?null:WEAR16.err].filter(Boolean)`;
async function open(browser,url,view,init){
  const ctx=await browser.newContext({viewport:view,serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(init);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
  await page.goto('http://127.0.0.1:'+server.address().port+url,{timeout:300000});return {ctx,page,errors,ev:s=>page.evaluate(s=>__fix111.ev(s),s)};
}
async function sheet(page,frames,cols,file){
  const u=await page.evaluate(async([f,cols])=>{const im=[];for(const [u] of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');g.font='bold 17px sans-serif';im.forEach((i,k)=>{const x=k%cols*w,y=Math.floor(k/cols)*h;g.drawImage(i,x,y,w,h);g.fillStyle='#000a';g.fillRect(x,y,g.measureText(f[k][1]).width+12,24);g.fillStyle='#fff';g.fillText(f[k][1],x+6,y+18)});return c.toDataURL('image/jpeg',.9).split(',')[1]},[frames,cols]);
  fs.writeFileSync(path.join(OUT,file),Buffer.from(u,'base64'));console.log('  '+path.join(OUT,file),frames.length,'pictures');
}
/* his trunk's skin as the shader puts it in the pose he is in now, and his hands against it: centimetres from the joints at wrist, knuckles and last finger joints to the skin under them (minus: inside) */
const ONHIM=String.raw`window.__onHim=()=>{const e=MATEO16.entry,B=HU.bones,keep=B.slice(),O=e.O,X=e.Ox,f=new Float32Array(e.skin),u=new Uint8Array(e.skin),s8=new Int8Array(e.skin),I=new Uint16Array(e.skinI);B.set(CHARLAB.people[0].B);BODYJOINT16.write(e);
 const P=[],N=[],own=[];for(let i=0;i<e.n;i++){if(e.part[i]!==0)continue;const p=i*48+20,q=[0,0,0],n=[0,0,0];let s=0;for(let k=0;k<4;k++){const w=u[p+4+k];if(!w)continue;s+=w;const j=u[p+k],o=j*16,g=j<26?O:j<36?X:null,h=(j<26?j:j-26)*3,x=f[i*12]-(g?g[h]:0),y=f[i*12+1]-(g?g[h+1]:0),z=f[i*12+2]-(g?g[h+2]:0),a=s8[i*48+12],b=s8[i*48+13],c=s8[i*48+14];for(let r=0;r<3;r++){q[r]+=w*(B[o+r]*x+B[o+4+r]*y+B[o+8+r]*z+B[o+12+r]);n[r]+=w*(B[o+r]*a+B[o+4+r]*b+B[o+8+r]*c)}}const l=Math.hypot(...n)||1;P.push(q.map(v=>v/s));N.push(n.map(v=>v/l));own.push(i)}
 BODYJOINT16.back();const b=CHARLAB.people[0].B;B.set(keep);
 const near=p=>{let d=1e9,m=0;for(let i=0;i<P.length;i++){const q=P[i],v=(q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2;if(v<d){d=v;m=i}}const q=P[m],n=N[m];return [(p[0]-q[0])*n[0]+(p[1]-q[1])*n[1]+(p[2]-q[2])*n[2],Math.sqrt(d),own[m]]};
 const at=j=>[b[j*16+12],b[j*16+13],b[j*16+14]],R=v=>Math.round(v*1000)/10,r=[];
 for(const s of [0,1]){const base=s?41:26,w=s?21:19,one=[];for(const j of [w,base+3,base+6,base+12,base+5,base+8,base+14,base+2]){one.push(R(near(at(j))[0]))}const u=s?5:3,d=[0,1,2].map(k=>b[(u+1)*16+12+k]-b[u*16+12+k]);r.push({wrist:one[0],knuckles:one.slice(1,4),tips:one.slice(4,7),arm:Math.round(Math.acos(-d[1]/Math.hypot(...d))*57.3)})}return r};0`;
// For tests that call capture() themselves, stop the lab loop once Lisuna is set.
// Loading textures and joints still uses animation frames independent of that loop.
const manualLab = async page => {
  await page.waitForFunction(()=>window.LISUNA_BODY?.lab||window.LISUNA_BODY?.error,null,{timeout:240000});
  await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
  const status=await page.evaluate(async()=>{
    await MATEO16.wait;
    return {loaded:!!MATEO16.entry?.O56, error:MATEO16.err, outfit:ALVARO_MESH.outfitError};
  });
  if(!status.loaded||status.error||status.outfit) throw Error(JSON.stringify(status));
};
const LAB=()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))};
/* one person in the lab: him. window.__o goes into what the pose is asked for; __eye puts the camera where his own eyes are */
const ME=`(()=>{const p=CHARLAB.people[0],d=castDNA112('pc.founder','m');d.castId='pc.founder';d._v=(d._v||1)+1;d.uid=99117;d.out={everyday:{top:'bare',bottom:'none',shoes:'bare'}};p.dn=d;p.age=23;Object.assign(p.e.v,{dna:d,name:'Mateo',age:23,native63:false,castId112:'pc.founder',sex:'m'});p.e.type='villager';HYG107.uid.set(d.uid,p.e);
  window.__o={};window.__hat=null;window.__eye=null;ALVARO_MESH.wearFor=()=>window.__hat===null?null:{hat:!!window.__hat};
  const d0=drawHumanMesh,V=new Float32Array(16),VP=new Float32Array(16),PR=new Float32Array(16);drawHumanMesh=function(...a){if(a[0]&&a[0].uid===99117){if(a[12]&&a[12].vp!==mCAS)Object.assign(a[11]=a[11]||{},window.__o);
    if(window.__eye&&a[12]){const e=window.__eye,L=a[12]=Object.assign({},a[12]);persp(PR,1.25,gl.drawingBufferWidth/gl.drawingBufferHeight,.03,60);const x=a[4]+(e.x||0),y=a[5]+e.y,z=a[6]+(e.z||0);viewM(V,x,y,z,a[7],e.pitch);mmul(VP,PR,V);L.vp=VP}}
    return d0.apply(this,a)};return d.uid})()`;
async function inLab(browser){
  const W=420,H=560,{ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:W,height:H},LAB);
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)&&window.ALVARO_MESH&&(ALVARO_MESH.outfitReady||ALVARO_MESH.error)&&window.MATEO16&&MATEO16.entry&&MATEO16.entry.O56||window.MATEO16&&MATEO16.err,null,{timeout:400000});
  await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));await ev(ME);
  const frames=[],only=process.env.ROWS?new Set(process.env.ROWS.split(',').map(Number)):null,row=n=>!only||only.has(n);
  const N=()=>ev('({draws:MATEO16.draws,far:MATEO16.far,arms:MATEO16.armDraws,legs:MATEO16.legDraws,eyes:MATEO16.eyeDraws,old:MATEO16.oldDraws,wear:MATEO16.wearDraws,last:MATEO16.last,hair:MATEO16.hair,made:MATEO16.made})');
  const pic=async(name,js,o={})=>{if(js)await ev(js+';0');const u=await page.evaluate(async([s,v,y,n])=>{CHARLAB.set({state:s,view:v,subject:0,hud:false});CHARLAB.people[0].yaw=y;for(let i=0;i<n;i++){CHARLAB.capture();await new Promise(r=>setTimeout(r,40))}return CHARLAB.capture()},[o.state||'idle-neutral',o.view||'full',o.yaw??.3,o.n||4]);frames.push([u,name]);return u};
  const bare=`window.__o={};window.__eye=null;window.__hat=null;CHARLAB.people[0].dn.wear16=false;CHARLAB.people[0].dn.out={everyday:{top:'bare',bottom:'none',shoes:'bare'}}`,n0=await N();
  ok((await ev('MATEO16.entry&&MATEO16.entry.state'))===1,'his files are loaded '+JSON.stringify(await ev(ERR)));
  try{
  if(row(1)){await pic('his own head',bare,{view:'head',yaw:0});await pic('turned',null,{view:'head',yaw:.8});await pic('from the side',null,{view:'head',yaw:1.57});await pic('front',null,{yaw:0});await pic('back',null,{yaw:3.14});await pic('walking',null,{state:'walk',yaw:.9});
    const s=await N();ok(s.draws>n0.draws&&s.old===n0.old&&s.hair==='mateo','the new model is what is drawn: '+JSON.stringify(s))}
  /* his usual clothes are asked for by name: with everything off and no name given he has his linen on (tests/mateo-linen.cjs) */
  if(row(2)){for(const [w,yaw] of [[0,0],[1,0]]){await pic(w?'own clothes, cap':'own clothes, no cap',`${bare};CHARLAB.people[0].dn.wear16='mateo-day';window.__hat=${!!w}`,{view:'head',yaw});await pic('whole',null,{yaw:.3});await pic('back',null,{yaw:3.14})}const s=await N();ok(/-cap$/.test(s.hair),'hair for under the cap: '+s.hair+', clothes: '+s.last)}
  // Jessie, 25 Dec 2026: "Why does he look so big whenever he has clothes on?" The wardrobe's clothes are taken in to him (TAILOR16): how far round they are, in cm, before and after, and he himself
  if(row(3)){await ev(`window.__cut=[];if(!TAILOR16.fit0){TAILOR16.fit0=TAILOR16.fit;TAILOR16.fit=function(V,b){const O=b.O,at=[O[13][1]-.09,O[11][1]+.02],g=U=>at.map(y=>+(TAILOR16.girth(U,O,y)*100).toFixed(1)),me=at.map(y=>{const q=[];for(let i=0;i<b.n;i++)if(b.part[i]===0&&Math.abs(b.f[i*12+1]-y)<.012){const v=new Float32Array(16);v[0]=b.f[i*12]-O[0][0];v[1]=b.f[i*12+1]-O[0][1];v[2]=b.f[i*12+2]-O[0][2];q.push(...v)}return +(TAILOR16.girth(new Float32Array(q),O,y)*100).toFixed(1)}),W=V.slice();for(let i=0;i<W.length;i+=16)for(let k=0;k<3;k++)W[i+k]+=W[i+3+k]*.018;const was=g(W),r=TAILOR16.fit0.apply(this,arguments);window.__cut.push({me,was,now:g(V),ms:TAILOR16.ms});return r}};0`)}
  if(row(3))for(const [n,out] of Object.entries({tunic:{top:'tunic',topC:0,bottom:'trousers',shoes:'shoes'},'tunic and cloak':{top:'tunic',topC:5,cloak:true,bottom:'trousers',shoes:'shoes'},'short sleeves':{top:'tunic',topC:3,sleeves:'short',bottom:'trousers',shoes:'boots'},doublet:{top:'cotehardie',topC:4,bottom:'hose',shoes:'boots'},surcoat:{top:'surcoat',topC:10,bottom:'hose',shoes:'boots'},shirtless:{top:'bare',bottom:'trousers',shoes:'bare'}})){await pic(n,`${bare};CHARLAB.people[0].dn.out={everyday:${JSON.stringify(out)}};CHARLAB.people[0].dn._v++`,{yaw:.35})}
  if(row(3)){const q=(await ev('JSON.stringify(window.__cut)'));const l=JSON.parse(q).filter(v=>v.now[1]>0);console.log('  chest, waist in cm: him, the clothes before, the clothes now '+q);ok(l.length>=5&&l.every(v=>v.now[0]<v.me[0]+16&&v.now[1]<v.me[1]+16&&v.now[1]>=v.me[1]&&v.now[1]<v.was[1]-8),'his clothes follow his chest and his waist: '+l.length+' outfits, the waist now '+l.map(v=>v.now[1])+' cm where it was '+l.map(v=>v.was[1]))}
  if(row(4)){const a=await N();await pic('arms only',`${bare};window.__o={armsOnly63:true}`);await pic('legs only',`window.__o={legsOnly1411:true}`);await pic('no head for his eyes',`window.__o={eyes16:true}`);
    // looking down at himself (055zy): his body stands .2 m behind his eyes, and more the steeper he looks
    for(const [n,q,b] of [['looking down',-.95,.2],['down his own body',-1.2,.2525],['at his feet',-1.5,.34]])await pic(n,`window.__o={eyes16:true};window.__eye={y:1.62,z:-${b},pitch:${q}}`);
    const b=await N();ok(b.arms>a.arms&&b.legs>a.legs&&b.eyes>a.eyes,'arms alone, legs alone and all but his head are drawn each from its own list ('+[b.arms-a.arms,b.legs-a.legs,b.eyes-a.eyes]+')');
    const l=await ev(`(()=>{const all=[...MATEO16.entry.dress.values()];/* each thing he has on has lists of its own: the longest of each view */return [0,1,2,3,4].map(k=>Math.max(0,...all.map(d=>d.lists[k]?d.lists[k].n/3:0)))})()`);ok(l[2]>1000&&l[2]<l[0]*.4&&l[3]>1000&&l[3]<l[0]*.5&&l[4]<l[0]&&l[1]<l[0]*.5,'triangles whole '+l[0]+', light '+l[1]+', arms '+l[2]+', legs '+l[3]+', without his head '+l[4])}
  if(row(5)){const E='CHARLAB.people[0].e';await pic('dirt',`${bare};${E}.v.dirt107=100;${E}.v.blood107=0`);await pic('blood',`${E}.v.dirt107=0;${E}.v.blood107=90`,{n:18});await pic('wet',`${E}.v.dirt107=${E}.v.blood107=0;window.__riverBath.motion=0;window.__o={riverBath:true}`,{n:18});await pic('wet, close',null,{view:'head',yaw:.5});
    await pic('his hands',`window.__o={}`,{n:18,yaw:0,view:'hands'});await pic('dead',`window.__o={corpse63:true,fight:{st:'die',k:1}}`,{yaw:1.2});await ev('window.__o={};0')}
  // Jessie: "I feel like their arms are always just, like, sticking up, and that looks weird". Washing in the river (055zn) his elbows hang by his ribs, wherever his hands are
  /* Jessie, 26 Dec 2026, with a picture of him washing: "This isn't natural". His elbows stood out and his palms hung 3 to 8 cm off him. How far the wrist, the knuckles and the fingertips stand off his own skin,
     both as they stand in this very pose, and how far his upper arms are from hanging straight down */
  if(row(9)){await ev(ONHIM);const all=[],most=[0,0];for(const [u,v,n,look] of [[.2,.15,'high on the left',1],[.45,.45,'chest',1],[.85,.85,'belly',1],[.05,.5,'left side'],[.95,.05,'under the collar bone'],[.3,.95,'over the waistband'],[.7,.6,'ribs']])for(const [yaw,from] of look?[[0,'front'],[1.2,'side']]:[[0,'']]){
      const pose=`${bare};CHARLAB.people[0].dn.wear16='mateo-linen';{const B=window.__riverBath;B.motion=0;B.phase=.4;B.handMix=B.onLeft=null;B.target=[${u},${v}];B.contact=[${u},${v}];B.lowerMix=${v>.55?1:0}};window.__o={riverBath:true}`;
      if(look)await pic(`washing, ${n}, ${from}`,pose,{yaw,n:18});else{await ev(pose);await ev('CHARLAB.people[0].yaw=0;for(let i=0;i<4;i++)CHARLAB.capture();0')}
      if(!yaw){const r=JSON.parse(await ev('JSON.stringify(__onHim())'));all.push([n,r]);for(const h of r){most[0]=Math.max(most[0],h.arm)}}}
    console.log('  washing, left and right hand, cm off his skin: '+all.map(([n,r])=>n+' '+r.map(h=>`wrist ${h.wrist}, knuckles ${h.knuckles.join('/')}, tips ${h.tips.join('/')}, arm ${h.arm} deg`).join(' and ')).join('; '),await ev('RIVER_BATH.err'));const H=all.flatMap(q=>q[1]);
    ok(H.every(h=>h.wrist>1.2&&h.wrist<3.4),'washing: each wrist lies on him');ok(H.every(h=>h.knuckles.every(x=>x>.6&&x<3.2)&&h.tips.every(x=>x>.2&&x<3.2)),'and the hand with it, to the fingertips, none in him');
    ok(H.every(h=>h.arm<46),'his upper arms hang, degrees from straight down: most '+most[0]+', mean '+Math.round(H.reduce((s,h)=>s+h.arm,0)/H.length));
    /* and while he washes, from one side to the other and down and up: nothing jumps, and the hands stay on him all the way */
    const go=JSON.parse(await ev(`JSON.stringify((()=>{const A=__riverBath;A.target=[.2,.2];A.contact=[.2,.2];A.handMix=A.onLeft=null;A.isLow=false;A.lowerMix=A.phase=A.motion=0;const dt=1/30,was={},pt=[[.2,.2],[.8,.25],[.8,.9],[.2,.9],[.3,.3]];let fast=0,off=0,n=0,sum=0,moved=0;const clean=A.clean;
      for(let i=0;i<150;i++){const T=pt[Math.floor(i/30)],d=[T[0]-A.target[0],T[1]-A.target[1]],l=Math.max(1,Math.hypot(...d)*8);A.active=true;A.clean=true;A.scrubStep(dt,true,d[0]*8/l,d[1]*8/l);A.active=false;if(i%2)continue;CHARLAB.capture();const B=CHARLAB.people[0].B;for(const w of [19,21,4,6]){const p=[0,1,2].map(k=>B[w*16+12+k]);if(was[w])fast=Math.max(fast,Math.hypot(...p.map((x,k)=>x-was[w][k]))*15);was[w]=p}if(i%6===0&&A.handMix%1===0&&A.lowerMix%1===0)for(const h of __onHim()){off=Math.max(off,h.wrist,...h.knuckles);sum+=h.wrist;n++}}
      A.clean=clean;return {fast,off,mean:sum/n}})())`));ok(go.fast<1.8&&go.off<4.5,'washing over all of him: no hand or elbow faster than '+go.fast.toFixed(2)+' m/s, none further off him than '+go.off.toFixed(1)+' cm but when it changes places');await ev('window.__o={};0')}
  if(row(6)){const body=async(n,js,o)=>{await ev(`(()=>{const q=FAM.dna;window.__was=window.__was||{fat:q&&q.fat,fit:q&&q.fit,id:q&&q.castId};FAM.dna=FAM.dna||CHARLAB.people[0].dn;const d=FAM.dna;d.castId='pc.founder';d.fat??=.35;d.fit??=.4;if(!d.alvBase16)ALVARO_BODY.build(true);${js};ALVARO_BODY.build(true);return 1})()`);await pic(n,bare,o)};
    const waist=()=>ev(`(()=>{const e=MATEO16.entry,f=new Float32Array(e.skin),g=e.J.origins;let a=0,A=0,b=0,B=0;for(let i=0;i<e.n;i++){const y=e.y[i],x=f[i*12],z=f[i*12+2];if(e.part[i]===0&&y>g[0][1]+.02&&y<g[0][1]+.16){a+=Math.hypot(x,z);A++}if(e.part[i]===1&&x<0){b+=Math.hypot(x-g[3][0],z-g[3][2]);B++}}return [a/A,b/B]})()`);
    await pic('as he was made',bare,{yaw:.9});const w0=await waist();await body('fat','d.fat=.95',{yaw:.9});const w1=await waist();await pic('fat, front',null,{yaw:0});await body('gaunt','d.fat=.02;d.fit=.12;d.starve1=1',{yaw:.9});const w2=await waist();await pic('gaunt, front',null,{yaw:0});await body('strong','d.fat=.3;d.fit=1;d.starve1=0',{yaw:0});
    console.log('  waist, upper arm',JSON.stringify([w0,w1,w2]),'ms',await ev('MATEO16.ms'),'base',await ev('JSON.stringify([ALVARO_BODY.err,FAM.dna.alvBase16,ALVARO_BODY.stats])'));ok(w1[0]>w0[0]*1.05&&w2[1]<w0[1]*.985,'his waist grows with fat and his arms thin with hunger, on the new body');
    await ev(`(()=>{const d=FAM.dna,b=d.alvBase16;if(b){d.fat=b.fat;d.fit=b.fit;d.starve1=0;ALVARO_BODY.build(true)}return 1})()`)}
  /* the doublet under the coat must not come through it below a lifted arm (found on 25 Dec 2026, close up): how much of the coat's side is red */
  if(row(8)){await ev(`${bare};CHARLAB.people[0].dn.wear16='mateo-day';window.__hat=true;window.__arm=null;HH.on('poseBones:pose',(A,D,dn)=>{if(!dn||dn.uid!==99117||!window.__arm)return;[A.la,A.ra,A.lf,A.rf]=window.__arm},{id:'pose@mateotest-arm',owner:'claude1',order:1e6})`);
    for(const [n,p,yaw] of [['a lifted arm',[2.4,2.2,.5,.5],2.6],['reaching',[1.55,1.5,.1,.2],2.2]]){const u=await pic(n,`window.__arm=${JSON.stringify(p)}`,{view:'upper',yaw,n:12}),red=await page.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas'),x0=.36*i.width|0,y0=.46*i.height|0,w=.30*i.width|0,h=.15*i.height|0;c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(i,-x0,-y0);const d=g.getImageData(0,0,w,h).data;let r=0;for(let k=0;k<d.length;k+=4)if(d[k]>24&&d[k]>d[k+1]*1.7)r++;return r/(w*h)},u);
      ok(red<.004,`${n}: no red through the side of the green coat (${(red*100).toFixed(2)} % of it)`)}await ev('window.__arm=null;0')}
  if(row(7)){const a=await N();await pic('light list',`${bare};window.__r0=MATEO16.range`);await pic('out of range: the old one',`MATEO16.range=()=>.2`);const b=await N();ok(b.old>a.old,'farther than his range he is drawn as before');await ev('MATEO16.range=window.__r0;0');
    await pic('switched off: the old one','S.people16=false');const c=await N();ok(c.old>b.old&&c.draws===b.draws,'S.people16 === false: the old model');await ev('S.people16=true;0');
    // what one draw costs: buffers made, and memory, against the same draw of the old model
    const cost=await ev(`(()=>{const p=CHARLAB.people[0],L={vp:mVP,sc:[1,1,1],lvl:1,amb:.5,sunF:1,bl:0,fogNear:60,fogFar:200,fogCol:[.6,.7,.8],a:1},run=n=>{for(let i=0;i<n;i++)drawHumanMesh(p.dn,23,'everyday',null,camEx,camEy-1.5,camEz-2,0,0,0,i*.01,{},L)};
      let made=0;const cb=gl.createBuffer;gl.createBuffer=function(){made++;return cb.call(gl)};const mem=()=>{if(window.gc)gc();return performance.memory.usedJSHeapSize};run(8);made=0;let m=mem();run(60);const n1=(performance.memory.usedJSHeapSize-m)/60,b1=made;const kept1=mem()-m;S.people16=false;run(8);m=mem();run(60);const n0=(performance.memory.usedJSHeapSize-m)/60;S.people16=true;gl.createBuffer=cb;return {perDraw:Math.round(n1),before:Math.round(n0),kept:kept1,buffers:b1,gc:!!window.gc}})()`);
    console.log('  one draw',JSON.stringify(cost));ok(cost.buffers===0,'nothing is made anew on the graphics chip while he is drawn')}
  }finally{if(frames.length)await sheet(page,frames,6,only?'lab-'+[...only].join('-')+'.jpg':'lab.jpg')}
  const e=await ev(ERR);ok(!e.length,'lab: no module says it failed '+JSON.stringify(e));ok(!errors.length,'lab: no page errors');await ctx.close();
}
/* without his files the game goes on with the model he had */
async function missing(browser){
  gone=/people[/]mateo[.]/;const {ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:300,height:400},LAB);
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error)&&window.ALVARO_MESH&&(ALVARO_MESH.outfitReady||ALVARO_MESH.error)&&window.MATEO16&&MATEO16.err,null,{timeout:400000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));await ev(ME);
  const d0=await ev('ALVARO_MESH.draws');await page.evaluate(()=>{CHARLAB.set({state:'idle-neutral',view:'full',subject:0,hud:false});CHARLAB.capture();CHARLAB.capture()});ok(await ev('ALVARO_MESH.draws')>d0&&await ev('MATEO16.draws')===0,'with his files missing the old model stands there ('+await ev('MATEO16.err')+')');gone=null;ok(!errors.length,'missing files: no page errors');await ctx.close();
}
module.exports={manualLab,ONHIM,open,sheet,ERR,ok,server,LAB,ME,ARGS,done(){clearTimeout(kill);console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)}};
async function inGame(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html',{width:960,height:540},()=>{window.__HH_TEST=1;window.__seed=777;Element.prototype.requestPointerLock=function(){return Promise.resolve()};
    for(const [k,v] of Object.entries({hh_clean_launch_1205:'2',hh_ws:'256',hh_new_ws:'256',hh_wy:'48',hh_new_wy:'48'}))localStorage.setItem(k,v);localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,padGuideAuto:false,quality:1,dist:0,reduce:true,cine84:false}))});
  const button=(b,ms)=>pad.press(page,b,ms||95),frames=n=>page.evaluate(n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)}),n),pics=[];let er=[];
  const shot=async(name,n=3)=>{await frames(n);const b=await page.screenshot({type:'jpeg',quality:88,timeout:240000}).catch(e=>console.log('  (no picture: '+e.message.split('\n')[0]+')'));if(b)pics.push(['data:image/jpeg;base64,'+b.toString('base64'),name])};
  const N=()=>ev('({draws:MATEO16.draws,far:MATEO16.far,arms:MATEO16.armDraws,legs:MATEO16.legDraws,eyes:MATEO16.eyeDraws,old:MATEO16.oldDraws,wear:MATEO16.wearDraws,last:MATEO16.last,hair:MATEO16.hair,grown:MATEO16.grown})'),free=()=>ev('closePanel();paused=inMenu=false;0');
  await page.waitForFunction(()=>window.__fix111&&!document.querySelector('#boot110')&&/The Story/.test(document.body.innerText),null,{timeout:400000});ok(await pad.choose(page,'The Story','#screen'),'The Story, chosen on the pad');await page.waitForSelector('#secondKnock',{state:'attached',timeout:60000});await pad.asMateo(page);await page.waitForSelector('#screen [data-own16]',{state:'attached',timeout:60000});ok(await pad.choose(page,'^No','#screen'),'his answer about the sisters');
  await page.waitForFunction(()=>window.__fix111&&__fix111.ev('running'),null,{timeout:400000});for(let i=0;i<4;i++)await button(pad.B);await ev('closePanel();paused=inMenu=false;S.cine84=false;timeFrozen=true;0');
  await page.waitForFunction(()=>__fix111.ev(`(MATEO16.err||MATEO16.entry&&MATEO16.entry.O56)&&(ALVARO_MESH.outfitReady||ALVARO_MESH.outfitError)&&law.outfit==='alvaroMedieval1'`),null,{timeout:400000});
  try{
  ok(await ev(`playerDNA().castId==='pc.founder'&&ALVARO_WEAR.state().hat===true`),'he steps off the ship in his doublet, coat and cap');
  await ev(`try{if(HH.canoe18&&HH.canoe18.occupied())HH.canoe18.leave()}catch(_){};S.camera63='third';0`);await free();
  const a=await N();await frames(8);const b=await N();ok(b.draws>a.draws&&b.old===a.old,'third person draws the new model: '+JSON.stringify(b));await shot('third person');
  await pad.axis(page,1,-.8);await frames(14);await shot('walking',1);await pad.axis(page,1,0);
  // at the water: the bank is a fixture, the rest is the pad
  const bank=await ev(`(()=>{let at=null,best=Infinity;for(let x=3;x<SX-3;x++)for(let z=3;z<SZ-3;z++){const dd=(x-P.x)**2+(z-P.z)**2;if(dd>=best||dd<144)continue;const y=groundY(x,z)+1;if(y<=0||waterAt(x+.5,y+.2,z+.5)||waterAt(x+.5,y-.5,z+.5))continue;if(ALVARO_WEAR.waterSpot({x:x+.5,y,z:z+.5,yaw:0})){best=dd;at=[x+.5,y,z+.5];}}if(!at)return null;P.x=at[0];P.y=at[1];P.z=at[2];P.vx=P.vz=0;return at})()`);
  ok(bank,'a bank to stand on '+JSON.stringify(bank));await frames(6);await free();await button(pad.Y);const seen=await pad.choose(page,'Look at your reflection');await frames(6);ok(seen&&await ev('ALVARO_WEAR.active'),'Y, "Look at your reflection"');
  const c=await N();await shot('reflection',6);const d=await N();ok(d.draws>c.draws&&d.old===c.old,'the new model looks back at him out of the water');
  await button(pad.X);await shot('reflection, cap off',5);const e=await N();ok(await ev('ALVARO_WEAR.state().hat===false')&&e.hair==='mateo','X takes the cap off, and his hair is his own again ('+e.hair+')');
  const list=await ev('ALVARO_WEAR.choices()');for(const id of list){for(let i=0;i<list.length+2&&await ev('ALVARO_WEAR.wearing?ALVARO_WEAR.wearing():law.outfit')!==id;i++){await button(pad.DOWN);await button(pad.A)}const n1=await N();await shot(id,5);const n2=await N();ok(n2.draws>n1.draws&&n2.old===n1.old,'wears '+id+' on the new body: '+n2.last)}
  await ev(`law.outfit='alvaroMedieval1';RIVER_BATH.state().undressed=false;0`);await button(pad.X);await button(pad.B);await free();ok(!(await ev('ALVARO_WEAR.active')),'B: away from the water');
  // his own eyes: his hands, a kick, his body when he looks down
  await ev(`S.camera63='first';P.pitch=0;0`);await frames(4);await shot('first person');const k0=await N();
  // a kick in his own clothes: his leg on his own bones, though somebody else was posed just before (the kick itself, X, is played in body-controls.cjs)
  const kick=await ev(`(()=>{const s=CB.swing;CB.swing={...(s||{}),kick:true,kind:'jab',t:.2,dur:.6};HU.bones.fill(999);try{HH.feet1411.fp.err=null;const d=playerDNA(),o=Object.assign(playerPose63(),{legsOnly1411:true,fpLegs1411:true});drawHumanMesh(d,FAM.age,'everyday',null,P.x,P.y,P.z,P.yaw,0,0,1,o,{vp:mVP,sc:[1,1,1],lvl:1,amb:.5,sunF:1,bl:0,fogNear:60,fogFar:200,fogCol:[.6,.7,.8],a:1});return [HU.bones[12]-P.x,HU.bones[14]-P.z,HH.feet1411.fp.err]}finally{CB.swing=s}})()`),k1=await N();
  ok(Math.hypot(kick[0],kick[1])<1.2&&k1.legs>k0.legs,'a kick before his own eyes: his leg, where he stands '+JSON.stringify(kick));const f=await N();await ev(`RIVER_BATH.state().undressed=true;law.outfit='bathRiver1';P.pitch=-1.1;0`);await frames(6);await shot('looking down, barefoot');const g=await N();ok(g.eyes>f.eyes&&g.legs===f.legs,'looking down barefoot he sees his own body, not two legs without a top ('+(g.eyes-f.eyes)+' draws)');
  await ev(`RIVER_BATH.state().undressed=false;law.outfit='alvaroMedieval1';P.pitch=0;0`);
  // arms: carrying somebody in both arms uses the arms of his own body
  const h=await N();await ev(`(()=>{const d=castDNA112('crew.gil','m');BODY63.carry={victim:'Gil',bodyDNA63:d,bodyAge63:30};return 1})()`);await frames(6);await shot('carrying, own arms');const i=await N();ok(i.arms>h.arms,'carrying a man in first person he sees his own new arms ('+(i.arms-h.arms)+' draws)');await ev('BODY63.carry=null;0');
  // nights of feasting
  await ev(`S.camera63='third';P.pitch=0;0`);const g0=await ev('[MATEO16.grown,ALVARO_BODY.built]');for(let n=0;n<14;n++)await ev(`(()=>{FAM.dna.day16={kcal:12000,train:0,days:1};HUNGER16.night('sleep',8);return 1})()`);await page.waitForTimeout(2600);await frames(8);const g1=await ev('[MATEO16.grown,ALVARO_BODY.built,ALVARO_BODY.stats,FAM.dna.fat]');await shot('after a fortnight of feasts');ok(g1[0]>g0[0],'the nights change his new body as they changed the old '+JSON.stringify([g0,g1]));
  // saved and loaded: the module writes nothing into a save, so a save from before it is no different
  ok(!(await ev(`Object.keys(CAMP70).concat(Object.keys(FAM.dna)).some(k=>/mateo16/i.test(k))`)),'the model leaves nothing of its own in what is saved');
  await button(pad.MENU);ok(await pad.choose(page,'^Save game'),'Menu, "Save game"');await page.waitForFunction(()=>__fix111.ev('HH.points1122.list(curSlot).length>0&&!HH.manualSavePending()'),null,{timeout:300000});
  er=await ev(ERR);await page.reload({timeout:400000});await page.waitForFunction(()=>window.__fix111&&/Continue/.test(document.body.innerText),null,{timeout:400000});await pad.choose(page,'^Continue');await page.waitForFunction(()=>__fix111.ev('running&&MATEO16.entry&&!!MATEO16.entry.O56'),null,{timeout:400000});await ev(`S.camera63='third';0`);await free();await frames(10);
  const z=await N();ok(z.draws>0&&await ev('MATEO16.grown>0'),'loaded again he is the new model, as fat as he was ('+JSON.stringify(z)+')');await shot('after loading');
  }finally{if(pics.length)await sheet(page,pics,4,'game.jpg')}
  const e2=await ev(ERR);ok(!er.length&&!e2.length,'game: no module says it failed '+JSON.stringify([er,e2]));ok(!errors.length,'game: no page errors '+errors.slice(0,3).join(' | '));await ctx.close();
}
if(require.main===module)(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const want=process.argv.slice(2),all=!want.length;
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chromium'}),args:ARGS});
  try{if(all||want.includes('lab'))await inLab(browser);if(all||want.includes('missing')||want.includes('lab')&&!process.env.ROWS)await missing(browser);if(all||want.includes('game'))await inGame(browser)}finally{await browser.close();server.close();clearTimeout(kill)}
  console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',String(e&&e.stack||e).slice(0,1500));process.exit(1)});
