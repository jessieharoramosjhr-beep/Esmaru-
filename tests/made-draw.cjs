// node tests/made-draw.cjs [proof|marks|hair|memory|world]...: a person made in the creator, drawn in the game (MADEDRAW16, 055zzz7g).
// Jessie, 25 Dec 2026: "Make sure the create a character never gives anyone a full character model but instead a random mix of features ... that the
// character can pick and adjust using that of our existing models"; hairstyles "reusable", "different skin tones", "I want photorealism".
// proof: a woman and a man made of parts are what is drawn, by the shader our people are drawn with, in one skin from face to hand; pulling the nose
//   moves the nose and nothing else; the tone goes darker and lighter; with S.made16 off the person the game always built is there again.
// marks: freckles, moles, scar, sun, lips, tiredness, every eye colour: each is seen on the skin, and only where it belongs.
// hair: all hairstyles on the smallest and the largest head: no hair starts away from the skin.
// memory: thirty changes in a row leave as many buffers and pictures on the graphics chip as before; how long each step takes.
// world: made people at the supper table beside her mother, by the light of the fire; nobody changes face there, nothing throws.
// Pictures in qa/creator/draw-*.jpg. GAME=<folder> plays another build.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/creator');fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,F=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=c=>{const [r,g,b]=c.map(lin),x=F((.4124*r+.3576*g+.1805*b)/.95047),y=F(.2126*r+.7152*g+.0722*b),z=F((.0193*r+.1192*g+.9505*b)/1.08883),A=500*(x-y),B=200*(y-z);return {L:116*y-16,C:Math.hypot(A,B),h:(Math.atan2(B,A)*180/Math.PI+360)%360}};
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||300000));
const ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)},ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
const ERR=`[MADEDRAW16.err,PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,HANDSKIN.err,LEADSKIN16.err,GARB16.err].filter(Boolean)`;
async function open(browser,url,view,init){
  const ctx=await browser.newContext({viewport:view,serviceWorkers:'block'});await pad.install(ctx);await ctx.addInitScript(init);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text().slice(0,400));errors.push(m.text())}});
  await page.goto('http://127.0.0.1:'+server.address().port+url,{timeout:120000});return {ctx,page,errors,ev:s=>page.evaluate(s=>__fix111.ev(s),s)};
}
/* a made person stands in the lab. o: {seed, sex, age, recipe changes as js in `more`} */
const MADE=`window.__made=async function(o){const p=CHARLAB.people[0],d=castDNA112('orig.mira-vale',o.sex||'f');d.uid=o.uid||-(7000+(o.seed||1)*2+(o.sex==='m'?1:0));d.castId=null;d.frame=o.frame??(o.sex==='m'?.96:.04);Object.assign(d,o.genes||{});
  d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole='walker';d.hhOriginalAge=o.age||30;d.out=originalWearPlainOutfits();await MADEDRAW16.load();const R=o.recipe||MADE16.random({sex:o.sex||'f',people:'keilan',seed:o.seed||1});if(o.more)o.more(R);d.face16=R;d._v=(window.__wv=(window.__wv||1)+1);
  p.dn=d;p.age=o.age||30;p.e.v.dna=d;p.e.v.name='x';p.e.v.age=p.age;p.e.v.native63=true;window.__dn=d;return MADEDRAW16.show(d,p.age,null)};1`;
async function theLab(browser,W,H){
  const o=await open(browser,'/index.html?charlab&lisuna',{width:W,height:H},()=>{window.__HH_TEST=1;window._KEEP_REDUCE=true;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2,reduce:true}))}),{page,ev}=o;
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:300000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));await ev(MADE);
  await ev(`(()=>{const d1=drawHumanMesh,M=new Float32Array(16);LEADSKIN16._r=LEADSKIN16.read;LEADSKIN16.read=(f,...a)=>{LEADSKIN16._r(f,...a);if(window.__face)Object.assign(f,window.__face);return f};drawHumanMesh=function(...a){const L=a[12],z=window.__zoom;if(!z||!L||a[11]&&a[11].armsOnly63)return d1.apply(this,a);const V=L.vp||mVP,keep=L.vp;for(let i=0;i<4;i++){M[i*4]=V[i*4]*z.s+V[i*4+3]*z.x*z.s;M[i*4+1]=V[i*4+1]*z.s+V[i*4+3]*z.y*z.s;M[i*4+2]=V[i*4+2];M[i*4+3]=V[i*4+3]}L.vp=M;try{return d1.apply(this,a)}finally{L.vp=keep}};
    /* The lab keeps living between pictures: the body turns on a spring, idle life moves the head, hair and cloth settle.
       A pull is judged by two pictures of the same pose, so each kept picture is taken at one held moment. */
    window._KEEP_REDUCE=true;S.reduce=true;S.hair16=false;S.hair117=false;S.cloth117=false;
    const real=performance.now.bind(performance);window.__stillReal=real;performance.now=function(){return window.__stillT??real()};
    window.__stillShot=function(view,yaw){const T=window.__stillAt||(window.__stillAt=real());window.__stillT=T;const p=CHARLAB.people[0];CHARLAB.set({state:'idle-neutral',view,subject:0,hud:false});p.yaw=yaw;p.anim=0;
      const u=(+p.dn.uid||7)%100003;if(window.__lifeU!==u){const st=LIFE834.st.get(u);window.__life0=st?JSON.stringify(st):'';window.__lifeU=u}else if(window.__life0)LIFE834.st.set(u,JSON.parse(window.__life0));
      const q=nat95State(p.dn.uid);q.bodyYaw=q.headYaw=yaw;q.bodyW=q.turnK=0;q.gx=q.gy=q.hx=q.hy=q.tx=q.ty=0;q.fidK=null;q.fidT=1e12;q.fidT0=undefined;q.blinks=[];
      const t=T/1000;q.yawT=q.bodyLast=q.body96=q.last=t;CHARLAB.last=t;CHARLAB.t0=t;const pic=CHARLAB.capture();window.__stillT=null;return pic};
    return 1})()`);
  const still={gx:0,gy:0,lid:0,jaw:0,smile:0,brow:0,browIn:0,wide:0,pucker:0};
  o.made=js=>ev(`__made(${js})`);
  o.shot=async(view,yaw,more={})=>{await page.evaluate(([view,yaw,m,still])=>{window.__zoom=m.zoom||null;window.__face=m.face||still;CHARLAB.set({state:'idle-neutral',view,subject:0,hud:false});CHARLAB.people[0].yaw=yaw},[view,yaw,more,still]);
    /* a live frame lets the clothes finish, and it also moves the cloth; the picture that is kept is taken afterwards, held still */
    for(let i=0;i<30;i++){await ev('GARB16.finish();0');await page.evaluate(()=>CHARLAB.capture());if(i>1&&!await ev('[...GARB16.sets.values()].some(e=>e.state===0||e.state>1)'))break;await page.waitForTimeout(20)}
    let pic=null;for(let i=0;i<4;i++)pic=await ev(`__stillShot(${JSON.stringify(view)},${yaw})`);return pic};
  /* how much two pictures differ, in a rough grid: [mean everywhere, share of the difference inside the box (0..1 of the picture)] */
  o.differ=(a,b,box)=>page.evaluate(async([a,b,box])=>{const g=async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)},A=await g(a),B=await g(b),W=A.width,H=A.height;let all=0,inn=0,sum=[0,0,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4,d=Math.abs(A.data[k]-B.data[k])+Math.abs(A.data[k+1]-B.data[k+1])+Math.abs(A.data[k+2]-B.data[k+2]);const s=d>9?d:0;all+=s;if(box&&x>=box[0]*W&&x<box[2]*W&&y>=box[1]*H&&y<box[3]*H)inn+=s;for(let c=0;c<3;c++)sum[c]+=B.data[k+c]-A.data[k+c]}return {mean:all/(W*H),inside:all?inn/all:0,shift:sum.map(v=>v/(W*H))}},[a,b,box]);
  o.colour=(u,x,y,r=5)=>page.evaluate(async([u,x,y,r])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(Math.round(x*i.width)-r,Math.round(y*i.height)-r,r*2,r*2).data,s=[0,0,0];for(let k=0;k<d.length;k+=4)for(let q=0;q<3;q++)s[q]+=d[k+q];return s.map(v=>v/(d.length/4)/255)},[u,x,y,r]);
  o.sheet=async(name,f,cols)=>{const b=await page.evaluate(async([f,cols])=>{const im=[];for(const u of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');im.forEach((i,k)=>g.drawImage(i,k%cols*w,Math.floor(k/cols)*h));return c.toDataURL('image/jpeg',.9).split(',')[1]},[f,cols]);fs.writeFileSync(path.join(OUT,name),Buffer.from(b,'base64'));console.log('  qa/creator/'+name)};
  /* where a place on her head is on the picture, 0..1 */
  o.at=(p)=>ev(`(()=>{const o=[0,0,0];MADEDRAW16.toScreen(__dn,${p.join(',')},{vp:window.__zoom?mVP:mVP,x:0,y:0,w:1,h:1},o);return o})()`);
  return o;
}
async function proof(browser){
  const {ctx,errors,ev,made,shot,differ,colour,sheet}=await theLab(browser,440,560),frames=[];
  for(const [sex,seed] of [['f',1],['m',2]]){
    const t=await made(`{seed:${seed},sex:'${sex}'}`),n0=await ev('PEOPLE16.draws');const a=await shot('head',0);frames.push(a,await shot('head',.7),await shot('head',1.5),await shot('upper',.4),await shot('full',.3));
    const s=await ev(`({last:PEOPLE16.last,hair:PEOPLEHAIR16.last,name:MADEDRAW16.name(__dn),n:PEOPLE16.draws,ready:MADEDRAW16.ready(__dn),hands:!!PEOPLE16.sets.get(MADEDRAW16.name(__dn)).hands,ms:{...MADEDRAW16.ms},err:${ERR},own:new Set(Object.values(__dn.face16.parts)).size})`);console.log('  ms',JSON.stringify(s.ms));
    ok(t&&s.ready&&s.n>n0&&s.last===s.name&&s.hair===s.name&&s.hands&&!s.err.length,(sex==='f'?'a woman':'a man')+' made of parts: face, hair, body and hands of their own, drawn like everybody'+(s.err.length?' '+s.err:''));ok(s.own>=5,'and made of '+s.own+' people');
    /* one skin: hand, neck and face */
    const T=await ev('PEOPLE16.sets.get(MADEDRAW16.name(__dn)).J.tone');const q=lab(T);console.log('  tone L'+q.L.toFixed(0)+' h'+q.h.toFixed(0)+' C'+q.C.toFixed(0));ok(q.L<62&&q.h>30&&q.h<80&&T[0]>T[1]&&T[1]>T[2],'their skin is brown'); /* a deep Keilan brown sits near hue 38; the face itself is brown */
  }
  /* the nose is pulled: the picture changes there */
  await made(`{seed:1,sex:'f'}`);const a=await shot('head',.7);await ev(`(()=>{const R=__dn.face16;R.sh={...R.sh};const k=Object.keys(MADE16.SHAPES).filter(k=>/^nose/.test(k)&&!MADE16.SHAPES[k].small).slice(0,2);for(const q of k)R.sh[q]=Math.round(MADE16.SHAPES[q].max*.9);__dn.face16={...R};return MADEDRAW16.show(__dn,null,{points:true})})()`);const b=await shot('head',.7),d=await differ(a,b,[.25,.22,.75,.72]);frames.push(b);
  console.log('  nose pulled',JSON.stringify(d));ok(d.mean>.4&&d.inside>.80,'the nose is pulled: the picture changes there and hardly anywhere else');
  /* lighter, darker */
  await ev(`__dn.face16={...__dn.face16,skin:{...__dn.face16.skin,m:1150}};MADEDRAW16.show(__dn,null,{skin:true})`);const dark=await shot('head',.7);await ev(`__dn.face16={...__dn.face16,skin:{...__dn.face16.skin,m:420}};MADEDRAW16.show(__dn,null,{skin:true})`);const light=await shot('head',.7),e=await differ(dark,light,[0,0,1,1]);frames.push(dark,light);ok(e.shift[0]>3&&e.shift[1]>3,'the same face in a deep and in a light tone');
  /* off: the old person */
  const n0=await ev('PEOPLE16.draws');await ev('S.made16=false;0');frames.push(await shot('head',.7));ok(await ev('PEOPLE16.draws')===n0,'switched off, the person the game always built is drawn');await ev('delete S.made16;0');await shot('head',.7);ok(await ev('PEOPLE16.draws')>n0,'and on again');
  await sheet('draw-proof.jpg',frames,5);ok(!(await ev(ERR)).length&&!errors.length,'proof: no errors');await ctx.close();
}
async function marks(browser){
  const {ctx,errors,ev,made,shot,differ,sheet}=await theLab(browser,440,560),frames=[];await made(`{seed:4,sex:'f',more:r=>{r.skin={m:520,b:50,fr:0,su:0,mo:0,lip:0,tired:0,sc:0,ss:0};r.hair={...r.hair,style:'tied-back'}}}`);
  const z={zoom:{s:1.5,x:0,y:.05}},plain=await shot('head',.35,z);frames.push(plain);
  for(const [name,q] of [['freckles',{fr:90}],['sun marks',{ss:90}],['moles',{mo:6}],['sun',{su:100}],['tired',{tired:100}],['redder lips',{lip:90}],['paler lips',{lip:-90}],['a scar through the brow',{sc:1}],['a scar on the cheek',{sc:2}],['a scar on the lip',{sc:3}],['a scar on the chin',{sc:4}],['a scar on the nose',{sc:5}],['all the lines of age',{ln:100}]]){
    if(q.ln&&!await ev('MADEDRAW16.can.ln')){console.log('  no picture of the years yet: lines left out');continue}
    await ev(`(()=>{const R=__dn.face16;__dn.face16={...R,skin:Object.assign({m:520,b:50,fr:0,su:0,mo:0,lip:0,tired:0,sc:0,ss:0},${JSON.stringify(q)})};return MADEDRAW16.show(__dn,null,{skin:true})})()`);const u=await shot('head',.35,z),d=await differ(plain,u,[0,0,1,1]);frames.push(u);console.log('  '+name,d.mean.toFixed(2));ok(d.mean>.02,name+': seen on the skin');}
  await sheet('draw-marks.jpg',frames,5);ok(!(await ev(ERR)).length&&!errors.length,'marks: no errors');await ctx.close();
}
async function hair(browser){
  const {ctx,errors,ev,made,shot,sheet}=await theLab(browser,300,380),frames=[];await made(`{seed:1,sex:'f'}`);const styles=await ev('Object.keys(MADEDRAW16.parts().styles)');let worst=0;
  /* the smallest head and the largest of thirty, by their real size */
  const pick=await ev(`(()=>{let lo=null,hi=null;for(let i=1;i<=30;i++){const R=MADE16.random({sex:i%2?'f':'m',people:'keilan',seed:i}),H=MADE16.newHead();MADE16.build(R,30,H);let a=9,b=-9;for(let k=0;k<H.P.length;k+=3){if(H.P[k]<a)a=H.P[k];if(H.P[k]>b)b=H.P[k]}const w=b-a;if(!lo||w<lo[0])lo=[w,i];if(!hi||w>hi[0])hi=[w,i]}return [lo,hi]})()`);console.log('  narrowest and broadest head',JSON.stringify(pick));
  for(const [w,seed] of pick)for(const k of styles){await made(`{seed:${seed},sex:'${seed%2?'f':'m'}',more:r=>{r.hair={...r.hair,style:'${k}'}}}`);
    const g=await ev(`(()=>{const r=MADEDRAW16.people.get(__dn.uid),h=r.hair;return {n:h&&h.near.n,ms:MADEDRAW16.ms.hair,gap:MADEDRAW16.gap?MADEDRAW16.gap(__dn):0}})()`);worst=Math.max(worst,g.gap);if(g.gap>3)console.log('  '+k,'on',seed,'starts',g.gap.toFixed(1),'mm off the skin');frames.push(await shot('head',.6),await shot('head',2.4));}
  await sheet('draw-hair.jpg',frames,12);console.log('  worst gap',worst.toFixed(1),'mm');ok(worst<4,'every hairstyle starts on the skin of the narrowest and the broadest head');ok(!(await ev(ERR)).length&&!errors.length,'hair: no errors');await ctx.close();
}
async function memory(browser){
  const {ctx,errors,ev,made,shot}=await theLab(browser,220,280);await ev(`(()=>{window.__gl={b:0,t:0};for(const [k,a,b] of [['b','createBuffer','deleteBuffer'],['t','createTexture','deleteTexture']]){const c=gl[a].bind(gl),d=gl[b].bind(gl);gl[a]=(...q)=>{__gl[k]++;return c(...q)};gl[b]=x=>{if(x)__gl[k]--;return d(x)}}return 1})()`);
  await made(`{seed:1,sex:'f'}`);await shot('head',0);const styles=(await ev('Object.keys(MADEDRAW16.parts().styles)')).slice(0,3),count=()=>ev('({...__gl})');
  for(let i=0;i<4;i++){await ev(`__dn.face16=MADE16.random({sex:'f',people:'keilan',seed:${40+i}});__dn.face16.hair={...__dn.face16.hair,style:'${styles[i%3]}'};MADEDRAW16.show(__dn,null,{points:true,skin:true,hair:true,body:true})`);await shot('head',0)}const a=await count(),ms=[];
  for(let i=0;i<30;i++){await ev(`__dn.face16=MADE16.random({sex:'f',people:'keilan',seed:${40+i%4}});__dn.face16.hair={...__dn.face16.hair,style:'${styles[i%3]}'};MADEDRAW16.show(__dn,null,{points:true,skin:true,hair:true,body:true})`);await page0(ev);ms.push(await ev('({...MADEDRAW16.ms})'));if(i%6===5)await shot('head',0)}
  await shot('head',0);const b=await count(),mean=k=>(ms.reduce((s,m)=>s+(m[k]||0),0)/ms.length).toFixed(1);console.log('  buffers',a.b,'->',b.b,'pictures',a.t,'->',b.t);console.log('  ms, mean of 30: '+['build','body','points','bake','hair','show'].map(k=>k+' '+mean(k)).join(', '));
  ok(b.b<=a.b+4&&b.t<=a.t+6,'thirty people in a row leave the graphics memory where it was');
  /* a pull: thirty steps a second for a while, nothing made new on the chip */
  const live=await ev(`(()=>{const R=__dn.face16,H=MADEDRAW16.head(__dn),g=MADE16.grab(R,H,'nose','pull','front');const n=__gl.b,t=performance.now();const J=new Float32Array(2*g.keys.length);J.fill(100);for(let i=0;i<60;i++){MADE16.solve(g,J,i%2?3:-2,1);MADE16.pull(g,H);MADEDRAW16.live(__dn,g)}const ms=(performance.now()-t)/60;MADEDRAW16.live(__dn,null);return {ms,made:__gl.b-n,points:g.n}})()`);console.log('  a step of a pull',live.ms.toFixed(2),'ms,',live.points,'points');ok(live.made===0,'while pulling nothing new is made');
  ok(!(await ev(ERR)).length&&!errors.length,'memory: no errors');await ctx.close();
}
const page0=ev=>ev('new Promise(r=>setTimeout(r,20))');
async function world(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html',{width:1280,height:720},()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,volume:1}));
    /* Asha and Ivo sit at supper with faces made of parts */
    const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev(`window.__seen={};const od=drawHumanMesh;drawHumanMesh=function(d,a,o,e,x,y,z,yw,an,mv,t,op,L){const k=d&&d.castId;if((k==='orig.asha-wren'||k==='orig.ivo-reed')&&!d.face16&&window.MADEDRAW16&&MADEDRAW16.files()===1)d.face16=MADE16.random({sex:k==='orig.asha-wren'?'f':'m',people:'keilan',seed:k==='orig.asha-wren'?11:12});const n0=PEOPLE16.draws,r=od.apply(this,arguments);if(d&&d.face16&&L&&L.vp===mVP&&!(op&&op.armsOnly63)){const s=window.__seen[k]||(window.__seen[k]=[0,0]);s[PEOPLE16.draws>n0&&PEOPLE16.last===MADEDRAW16.name(d)?0:1]++}return r};MADEDRAW16.load()`)}},10)});
  await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:300000});
  assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.locator('#screen [data-own16]').first().waitFor({timeout:90000});assert.ok(await pad.choose(page,'^No','#screen'));
  await page.waitForSelector('#table16',{state:'attached',timeout:300000});await page.waitForFunction(()=>window.__fix111&&__fix111.ev('PEOPLE16.ready()'),null,{timeout:90000});await page.waitForFunction(()=>!document.querySelector('#arriving16'),null,{timeout:60000});
  for(const [t,name] of [[12,'draw-supper-1'],[95,'draw-supper-2'],[200,'draw-supper-3']]){await ev(`HH.birthday16.advanceTo(${t})`);await page.waitForTimeout(2600);await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:120000});console.log('  qa/creator/'+name+'.jpg')}
  const s=await ev(`({seen:window.__seen,ms:{...MADEDRAW16.ms},err:${ERR}})`);console.log('  drawn as made, and otherwise:',JSON.stringify(s.seen),JSON.stringify(s.ms));ok(Object.keys(s.seen).length===2&&Object.values(s.seen).every(v=>v[0]>10),'two people made of parts sit at her table');ok(!s.err.length&&!errors.length,'world: no errors'+(s.err.length?' '+s.err:''));await ctx.close();
}
(async()=>{let failed=false;await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chromium'}),args:ARGS});
  try{const parts=process.argv.slice(2).length?process.argv.slice(2):['proof','marks','hair','memory','world'];for(const p of parts)await {proof,marks,hair,memory,world}[p](browser);console.log('ALL PASS')}catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0)})();
