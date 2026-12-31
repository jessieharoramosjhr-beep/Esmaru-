// node tests/sisters-look.cjs: Hesa and Tavi have faces, hair, bodies and hands of their own (PEOPLE16, 055zzz7b; hair 055zzz6zb).
// Jessie, 25 Dec 2026: "I want you to make new character models or new 3D models for the way that you made for Lizuna's people and for Lizuna as well. But just
// use them as like the basis to how they're gonna look." The art brief: "Hesa and Tavi look like sisters."
// Rows, each a sheet in qa/sisters-look (ROWS=1,4 draws only those):
//   1 Hesa's head from the front, three-quarter, side and back.  2 Tavi's.  3 close up: eyes, mouth, hairline, ear and nape of each.  4 whole, from four sides, and walking.
//   5 side by side, and with Soren Moss, their grandfather.  6 faces that move: talking, a smile, fear, a blink, eyes to the side.  7 by day, at dusk, at night.
//   8 near and far, switched off, on a phone, and what is let go of when they are gone.
//   9 lab.jpg: in the gowns they wear (WEAR16): standing, walking, carrying, kneeling, sitting on a seat and on the ground, wet, bloodied, close up, and beside Gil, Mateo and Soren.
//   10 seated: both fitted gowns at ground level, including Tavi’s slump.
// Checks: their files are there and load; the new model and their own hair are what is drawn, and nothing of the old face, hair, arms or legs under it; both are brown, Tavi
//   the darker (Jessie, 25 Dec: "Switch their models"), and near enough in colour to be sisters; their arms hang close to the body; far off and switched off the game's own person stands there; no page errors.
// GAME=<folder> plays another build, OUT=<folder> puts the sheets elsewhere, SIZE=2 draws them twice as large, SETTLE=2 caps warm-up frames on software renderers, MAX_MS: how long it may take.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.resolve(process.env.OUT||path.join(__dirname,'../qa/sisters-look'));fs.mkdirSync(OUT,{recursive:true});
let fails=0;const ok=(v,what)=>{console.log(v?'PASS':'FAIL',what);if(!v)fails++;return !!v},kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||900000));
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,F=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=c=>{const [r,g,b]=c.map(lin),x=F((.4124*r+.3576*g+.1805*b)/.95047),y=F(.2126*r+.7152*g+.0722*b),z=F((.0193*r+.1192*g+.9505*b)/1.08883),A=500*(x-y),B=200*(y-z);return {L:116*y-16,C:Math.hypot(A,B),h:(Math.atan2(B,A)*180/Math.PI+360)%360}},say=q=>'L'+q.L.toFixed(0)+' h'+q.h.toFixed(0)+' C'+q.C.toFixed(0);
const TWO=['hesa','tavi'],rows=process.env.ROWS?new Set(process.env.ROWS.split(',').map(Number)):null,row=n=>!rows||rows.has(n);
/* ---------- their files ---------- */
const files={};for(const who of TWO){const p=path.join(ROOT,'characters/people',who),h=path.join(ROOT,'characters/hair',who),all=[p+'.json',p+'.bin',p+'-skin.jpg',p+'-bend.jpg',p+'-body.jpg',h+'.json',h+'.bin'];
  if(ok(all.every(f=>fs.existsSync(f)&&fs.statSync(f).size>800),who+': model, pictures and hair are there, '+Math.round(all.reduce((s,f)=>s+(fs.existsSync(f)?fs.statSync(f).size:0),0)/1024)+' KB')){const J=files[who]=JSON.parse(fs.readFileSync(p+'.json','utf8'));J.bin=fs.readFileSync(p+'.bin')}}
{const top=J=>{const [a,l]=J.blocks.skin;let m=0;for(let i=a;i<a+l;i+=48)m=Math.max(m,J.bin.readFloatLE(i+4));return m},H=top(files.hesa),T=top(files.tavi);ok(H>T+.02&&H<1.80&&T>1.60,'Hesa is the taller: '+(H*100).toFixed(1)+' and '+(T*100).toFixed(1)+' cm to the crown')
  const q=(J,v)=>J.origins[v],face=J=>{const e=J.eyes[1];return e[0]*2};console.log('    between the eyes, cm:',(face(files.hesa)*100).toFixed(2),(face(files.tavi)*100).toFixed(2))}
// Check the mobile files against their source pictures, including each dress.
const characters=path.join(ROOT,'characters'),json=f=>JSON.parse(fs.readFileSync(path.join(characters,f)));
const wear=json('wear/sets.json'),pressed=json('pressed.json').pictures;
for(const who of TWO){
  const set=who+'-day',gown=json('wear/'+set+'.json'),entry=wear[set];
  ok(gown.who===who&&gown.skirt===1&&entry.on.includes(who)&&entry.v===gown.pics&&
     ['work','feast','sleep','cold'].every(n=>entry.for.includes(n))&&
     Object.values(gown.blocks).every(([off,size])=>off+size<=fs.statSync(path.join(characters,'wear/'+set+'.bin')).size),who+' wears her own complete gown across activities');
  for(const key of ['people/'+who+'-skin','people/'+who+'-body','people/'+who+'-bend','wear/'+set+'-fold']){
    const [digest,block,bytes]=pressed[key],base=path.join(characters,key);
    const raw=require('node:zlib').inflateSync(fs.readFileSync(base+'.astz'));
    ok(require('node:crypto').createHash('sha1').update(fs.readFileSync(base+'.jpg')).digest('hex').slice(0,16)===digest&&
       raw.toString('ascii',0,4)==='HHA1'&&raw.readUInt32LE(8)===block&&raw.length===bytes,key+' mobile texture matches its picture');
  }
}
if(process.env.ONLY==='files')process.exit(fails?1:0);

const {chromium}=require('playwright');
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const ERR=`[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,HANDSKIN.err,LEADSKIN16.err,typeof GARB16==='undefined'?null:GARB16.err,typeof WEAR16==='undefined'?null:WEAR16.err].filter(Boolean)`;
/* the two of them and the old carver stand in the lab as the wood dresses them (055zzzm). window.__eyes: what the face does; __zoom: a part of the picture, larger; __light: another light */
const WHO=`(()=>{const put=(i,id,name,age,sex,out,style)=>{const p=CHARLAB.people[i],d=castDNA112(id,sex),spec=CAST_SPEC112[id];d.castId=id;d.uid=91500+i;d._v=(d._v||1)+1;p.dn=d;p.age=age;Object.assign(p.e.v,{dna:d,name,age,sex,castId112:id,native63:!style});p.e.type='villager';
    if(style){d.out={everyday:out};d.hair={...d.hair,style,col:0};HH.looks1125.apply({v:{dna:d,name,sex,age,native63:true}});if(window.__bare)d.wear16=false}else{d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole=ORIG_WEAR_ROLES[name]||'walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits()}return d};
  const gown=(wool,apron)=>({top:'kirtle',topC:wool,linenSleeves:true,sleeves:'long',bottom:'skirt',botC:wool,head:'none',belt:true,shoes:'boots',shoeC:2,apron,accC:apron?11:2,cloak:false});
  put(0,'orig.two1125-hesa','Hesa',24,'f',gown(6,true),'wavy');put(1,'orig.two1125-tavi','Tavi',21,'f',gown(4,false),'bun');put(2,'orig.soren-moss','Soren Moss',(CAST_SPEC112['orig.soren-moss']||{}).age||88,'m');
  const man=(i,id,name,age)=>{const p=CHARLAB.people[i],d=castDNA112(id,'m');d.castId=id;d.uid=91500+i;d._v=(d._v||1)+1;p.dn=d;p.age=age;Object.assign(p.e.v,{dna:d,name,age,sex:'m',castId112:id});p.e.type='villager'};man(3,'crew.gil','Gil',36);man(4,'pc.founder','Mateo',23);
  const u0=bodyLightU;bodyLightU=function(pr){const r=u0.apply(this,arguments);for(const k in window.__set||{})if(pr&&pr.u&&pr.u[k])gl.uniform1f(pr.u[k],window.__set[k]);return r};
  const r0=LEADSKIN16.read;LEADSKIN16.read=function(f){r0.apply(this,arguments);if(window.__eyes)Object.assign(f,window.__eyes);return f};
  const d0=drawHumanMesh,M=new Float32Array(16);drawHumanMesh=function(...a){const L=a[12],z=window.__zoom,q=window.__light;if(window.__pose&&a[11]){a[11].pose117=window.__pose;a[11].k117=window.__k??1}if(!L||a[11]&&a[11].armsOnly63)return d0.apply(this,a);if(q)for(const k of ['amb','lvl','sunF','bl','sc'])if(q[k]!==undefined)L[k]=q[k];if(q&&q.key&&L.lab){const l=Math.hypot(...q.key);L.lab.key=q.key.map(v=>v/l)}
    if(!z)return d0.apply(this,a);const V=L.vp||mVP,keep=L.vp;for(let i=0;i<4;i++){M[i*4]=V[i*4]*z[0]+V[i*4+3]*z[1]*z[0];M[i*4+1]=V[i*4+1]*z[0]+V[i*4+3]*z[2]*z[0];M[i*4+2]=V[i*4+2];M[i*4+3]=V[i*4+3]}L.vp=M;try{return d0.apply(this,a)}finally{L.vp=keep}};
  /* how far their arms stand off to the side: the line from shoulder to wrist against straight down, seen from the front of the body, for the last forty pictures (now and then a hand goes to a face or a belt) */
  window.__arms={};HH.on('drawHumanMesh:after',(dn)=>{const B=HU.bones,k=dn&&dn.castId;if(!k)return;const at=j=>[B[j*16+12],B[j*16+13],B[j*16+14]],one=(s,w)=>{const a=at(s),b=at(w),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(B[0],B[1],B[2]);return Math.atan2((d[0]*B[0]+d[1]*B[1]+d[2]*B[2])/n*(s===3?-1:1),-d[1])*180/Math.PI},q=window.__arms[k]||(window.__arms[k]=[]);q.push([one(3,19),one(5,21)]);if(q.length>40)q.shift()},{id:'sisters-look/arms',owner:'claudeB',order:900100});return CHARLAB.people.slice(0,3).map(p=>PEOPLEHAIR16.fileOf(p.dn))})()`;
const STILL={gx:0,gy:0,lid:0,jaw:0,smile:0,brow:0,browIn:0,wide:0,pucker:0};
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const Z=Number(process.env.SIZE||1),W=Math.round(460*Z),H=Math.round(600*Z),T0=Date.now();
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chromium'}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:W,height:H},serviceWorkers:'block'});await ctx.addInitScript(b=>{window.__HH_TEST=1;window.__bare=b;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))},!!process.env.OLDCLOTHES);
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna',{timeout:300000});await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:400000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),who=await ev(WHO);await ev('lifeIdlePool=()=>({});0');   // nobody scratches her head or wipes her brow in the middle of a sheet
    ok(who.join()==='hesa,tavi,soren-moss','the game knows them by their own names: '+who.join(' '));
    await ev("Promise.all(['hesa','tavi','soren-moss'].map(n=>Promise.all([PEOPLE16.get(n).wait,STRAND16.set(n).wait])))");
    /* one picture. o: state, view, yaw, zoom [how much, x, y], eyes (what the face does), light, n (pictures before the one that is kept, so hair settles) */
    const snap=(who,o)=>page.evaluate(async([who,o])=>{window.__zoom=o.zoom||null;window.__eyes=o.eyes;window.__light=o.light||null;window.__pose=o.pose||null;window.__k=o.k;window.__set=o.set||{};CHARLAB.set({state:o.state||'idle-neutral',view:o.view||'head',subject:who,hud:false});for(const p of CHARLAB.people){p.yaw=o.yaw||0;const q=__fix111.ev('nat95State('+p.dn.uid+')');q.bodyYaw=q.headYaw=p.yaw;q.bodyW=q.turnK=0}for(let i=0;i<(o.n||9);i++){CHARLAB.capture();await new Promise(r=>setTimeout(r,45))}return CHARLAB.capture()},[who,{eyes:STILL,...o,n:Math.min(o.n||9,Math.max(1,Number(process.env.SETTLE)||Infinity))}]);
    const dressed=async()=>{for(let i=0;i<60;i++){await page.evaluate(()=>CHARLAB.capture());if(!await ev("typeof GARB16!=='undefined'&&(GARB16.finish&&GARB16.finish(),[...GARB16.sets.values()].some(e=>e.state===0||e.state>1))||typeof WEAR16!=='undefined'&&[...WEAR16.sets.values()].some(e=>e.state===2)")&&i>2)return;await page.waitForTimeout(60)}};
    const sheet=async(n,name,frames,cols)=>{const u=await page.evaluate(async([f,cols])=>{const im=[];for(const [u] of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');g.font='15px sans-serif';im.forEach((i,k)=>{const x=k%cols*w,y=Math.floor(k/cols)*h;g.drawImage(i,x,y,w,h);if(f[k][1]){g.fillStyle='#0009';g.fillRect(x,y+h-22,g.measureText(f[k][1]).width+12,22);g.fillStyle='#fff';g.fillText(f[k][1],x+6,y+h-6)}});return c.toDataURL('image/jpeg',.92).split(',')[1]},[frames,cols]);fs.writeFileSync(path.join(OUT,n+'-'+name+'.jpg'),Buffer.from(u,'base64'));console.log('    '+path.join(OUT,n+'-'+name+'.jpg'),Math.round((Date.now()-T0)/1000)+' s')};
    const HEAD=[['front',0],['three-quarter',.75],['side',1.57],['back',3.14]];
    for(const i of [0,1]){await snap(i,{view:'full'});await dressed()}

    /* ---------- what is drawn: their own model and hair, and nothing of the old person under it ---------- */
    for(const i of [0,1]){const n0=await ev('({m:PEOPLE16.draws,h:PEOPLEHAIR16.draws})');await snap(i,{view:'full'});
      const s=await ev(`(()=>{let bare=-1;const L=HU.prog.u.uBare16,f=gl.uniform1f;gl.uniform1f=function(l,v){if(l===L&&bare<0)bare=v;return f.apply(gl,arguments)};try{CHARLAB.capture()}finally{gl.uniform1f=f}return {m:PEOPLE16.draws,h:PEOPLEHAIR16.draws,model:PEOPLE16.last,hair:PEOPLEHAIR16.last,hands:!!PEOPLE16.get('${TWO[i]}').hands,bare,err:${ERR}}})()`);
      ok(s.m>n0.m&&s.h>n0.h&&s.model===TWO[i]&&s.hair===TWO[i]&&s.hands,TWO[i]+': her own face, body, hands and hair are drawn '+JSON.stringify(s.err));ok(s.bare===2,TWO[i]+': the old skin, face and hair are left out of the picture')}
    const tone=await ev("['hesa','tavi','soren-moss'].map(n=>PEOPLE16.get(n).J.hands.sk)"),q=tone.map(lab);console.log('    hands: Hesa',say(q[0]),' Tavi',say(q[1]),' Soren',say(q[2]));
    ok(q.slice(0,2).every(c=>c.L<50&&c.h>46&&c.h<80),'both are brown');ok(q[1].L<q[0].L-1.5&&q[0].L-q[1].L<14&&Math.abs(q[0].h-q[1].h)<10,'Tavi the deeper, and close enough to be sisters');

    if(row(1)||row(2))for(const i of [0,1])if(row(i+1)){const f=[];for(const [n,y] of HEAD)f.push([await snap(i,{yaw:y,zoom:[1.12,0,.06]}),n]);await sheet(i+1,TWO[i]+'-head',f,4)}
    if(row(3)){const f=[];for(const i of [0,1])for(const [n,o] of [['eyes',{zoom:[2.9,0,-.05]}],['one eye',{yaw:.35,zoom:[5.2,-.02,-.06]}],['mouth and chin',{yaw:.2,zoom:[3.2,0,.42]}],['hairline',{yaw:.3,zoom:[2.6,0,-.42]}],['temple and ear',{yaw:1.35,zoom:[2.6,.05,-.02]}],['nape',{yaw:2.7,zoom:[2.2,0,.30]}]])f.push([await snap(i,o),TWO[i]+', '+n]);await sheet(3,'close',f,6)}
    if(row(4)){const f=[];for(const i of [0,1]){for(const [n,y] of HEAD)f.push([await snap(i,{view:'full',yaw:y}),n]);f.push([await snap(i,{view:'upper',yaw:.4}),'nearer']);f.push([await snap(i,{view:'full',yaw:.9,state:'walk',n:16}),'walking'])}await sheet(4,'whole',f,6)}
    if(row(5)){const f=[];await page.setViewportSize({width:Math.round(920*Z),height:H});for(const [s,o,n] of [['pair',{view:'head'},'sisters'],['pair',{view:'head',yaw:.7},''],['pair',{view:'full'},''],['all',{view:'head'},'with their grandfather'],['all',{view:'head',yaw:-.6},''],['all',{view:'full'},'']])f.push([await snap(s,{n:9,...o}),n]);await sheet(5,'together',f,3);await page.setViewportSize({width:W,height:H})}
    if(row(6)){const f=[];for(const i of [0,1])for(const [n,o] of [['at rest',{}],['speaking',{state:'talk',eyes:{gx:0,gy:0,jaw:.34,smile:.05}}],['a smile',{eyes:{smile:.55,lid:.10}}],['afraid',{eyes:{wide:.6,brow:.55,browIn:.5,jaw:.10}}],['a blink',{eyes:{lid:1}}],['eyes to the side',{eyes:{gx:.8,gy:-.1}}]])f.push([await snap(i,{...o,eyes:{...STILL,...(o.eyes||{})},zoom:[1.5,0,-.04]}),TWO[i]+', '+n]);await sheet(6,'faces',f,6)}
    if(row(7)){const f=[];for(const i of [0,1])for(const [n,l] of [['noon',{key:[.25,.95,-.35],amb:.62,sunF:1.05,sc:[1,.98,.94]}],['low sun',{key:[.85,.32,-.45],amb:.42,sunF:1,sc:[1,.80,.56]}],['overcast',{amb:.85,sunF:.22,sc:[.92,.96,1]}],['night, a fire',{key:[.5,.1,-.8],amb:.12,lvl:.25,sunF:.55,sc:[1,.56,.26]}]])f.push([await snap(i,{yaw:.45,zoom:[1.12,0,.06],light:l}),TWO[i]+', '+n]);await sheet(7,'light',f,4)}
    // The current standing rig can fold or clasp hands independently of
    // lifeIdlePool. Measure the neutral stance, then leave the lab poses free.
    { await snap('pair',{view:'full',n:1});
      ok(await ev("CHARLAB.people.slice(0,2).every(p=>HH.stand16.set(p.dn.uid,'hang',.1))"),'both sisters can stand with arms at rest');
      await page.waitForTimeout(160);
      await ev('window.__arms={};0');await snap('pair',{view:'full',n:26});const a=await ev('window.__arms'),room=await ev("['hesa','tavi'].map(n=>PEOPLE16.get(n).room)"),mid=(q,k)=>{const v=q.map(p=>p[k]).sort((a,b)=>a-b);return v[v.length>>1]},h=[0,1].map(k=>mid(a['orig.two1125-hesa'],k)),t=[0,1].map(k=>mid(a['orig.two1125-tavi'],k));
      console.log('    arms off the plumb line to the side, degrees: Hesa',h.map(v=>v.toFixed(1)).join(' '),' Tavi',t.map(v=>v.toFixed(1)).join(' '),' (measured room',room.map(v=>(v*57.3).toFixed(1)).join(' ')+')');ok([...h,...t].every(v=>v<13&&v>-3),'standing, their arms hang by their sides');
      await ev('CHARLAB.people.slice(0,2).forEach(p=>HH.stand16.forget(p.dn.uid));0') }

    if(row(8)){const f=[],D=()=>ev('PEOPLE16.draws');f.push([await snap(0,{view:'full',yaw:.3}),'near']);await ev('window.__r=PEOPLE16.range;PEOPLE16.range=()=>.5;0');let d=await D();f.push([await snap(0,{view:'full',yaw:.3}),'out of range: the game’s own']);f.push([await snap(1,{view:'full',yaw:.3}),'']);ok(await D()===d,'out of range the person the game always built is drawn');await ev('PEOPLE16.range=window.__r;0');
      await ev('S.people16=false;0');d=await D();await snap(1,{view:'full'});ok(await D()===d,'switched off, the same');await ev('delete S.people16;0');
      const g=await ev(`(async()=>{const e=PEOPLE16.get('hesa'),t=e.tex.length;S.quality=0;const m=PEOPLE16.range();PEOPLE16.free(e);const was=[e.state,e.tex.length,e.gpu.length,STRAND16.sets.get('hesa')?.state??0];const n=PEOPLE16.get('hesa');await n.wait;const r=[n.state,n.tex.length];S.quality=2;return {range:m,had:t,freed:was,again:r}})()`);console.log('    ',JSON.stringify(g));
      ok(g.range<=10&&g.freed[0]===0&&!g.freed[1]&&!g.freed[2]&&g.again[0]===1&&g.again[1]===g.had,'on a phone: drawn within 10 m, let go of whole when they are far, and fetched again');await snap(0,{view:'full',yaw:.3});await ev("STRAND16.set('hesa').wait");d=await D();f.push([await snap(0,{view:'full',yaw:.3,n:8}),'fetched again']);ok(await D()>d,'and drawn again');await sheet(8,'near-and-far',f,4)}
    if(row(9)){const f=[],wide=[],DRY={uBathWet:0,uBlood:0,uDirt:0},GOWN=`(()=>{const p=WEAR16.program();if(!p||!p.u.uHg)return null;const h=gl.getUniform(p.p,p.u.uHg),hip=gl.getUniform(p.p,p.u["uLg[0]"]);return h[3]===1?hip[1]-h[2]:null})()`;
      for(const i of [0,1,3,4]){await snap(i,{view:'full'});await dressed()}ok(await ev("['hesa-day@hesa','tavi-day@tavi'].every(k=>{const e=WEAR16.sets.get(k);return e&&e.state===1})"),'their gowns are on them (WEAR16)');
      for(const i of [0,1]){for(const [n,y] of HEAD)f.push([await snap(i,{view:'full',yaw:y,zoom:[1.02,0,0]}),TWO[i]+', '+n]);f.push([await snap(i,{view:'full',yaw:.9,state:'walk',n:16,zoom:[1.12,0,.02]}),'walking']);f.push([await snap(i,{view:'full',yaw:.25,zoom:[3.1,0,-.22]}),'lacing, girdle'])}
      let lap=[];for(const [i,pose,yaw,n,z,k] of [[0,'carry',.6,'carrying',[1.2,0,.05]],[0,'kneel',.6,'kneeling',[1.4,0,.35]],[1,'talkSit',.7,'on a seat',[1.4,0,.35]],[0,'bowls16',.8,'on the ground',[1.7,0,.62]],[1,'slump16',.5,'on the ground',[1.7,0,.62]],[1,'back16',1.2,'carried',[1.25,0,.15],.35]]){f.push([await snap(i,{view:'full',pose,k:k??1,yaw,zoom:z,n:12}),TWO[i]+', '+n]);lap.push(await ev(GOWN))}
      ok(lap.every(Number.isFinite)&&lap[3]<lap[0]-.2&&lap[4]<lap[0]-.2,'skirt shader active and hips lower towards the ground in seated poses: '+lap.map(v=>v?.toFixed(2)).join(' '));
      for(const [i,n,o] of [[0,'wet',{yaw:.5,set:{...DRY,uBathWet:.95},n:26}],[1,'wet',{yaw:-.5,set:{...DRY,uBathWet:.95},n:26}],[0,'bloodied',{yaw:.5,set:{...DRY,uBlood:.5},n:26}],[1,'bloodied',{yaw:-.5,set:{...DRY,uBlood:.5},n:26}],[0,'sleeve and hand',{yaw:.6,set:DRY,n:26,zoom:[5,-.2,.06]}],[1,'hem',{yaw:.6,set:DRY,n:26,zoom:[4.2,0,.84]}]])f.push([await snap(i,{view:'full',zoom:[1.5,0,.08],...o}),TWO[i]+', '+n]);
      await page.setViewportSize({width:Math.round(920*Z),height:H});for(const [s,o,n] of [['pair',{yaw:.25},'the two of them'],['cast',{},'Gil, Tavi, Mateo'],['all',{},'with Soren Moss']])wide.push([await snap(s,{view:'full',n:20,set:DRY,...o}),n,2]);await page.setViewportSize({width:W,height:H});
      const u=await page.evaluate(async([f,w,h])=>{const c=document.createElement('canvas'),g=c.getContext('2d');let x=0,y=0;c.width=w*6;c.height=h*5;g.font='15px sans-serif';for(const [u,n,s] of f){const i=new Image();i.src=u;await i.decode();const W=w*(s||1);g.drawImage(i,x,y,W,h);if(n){g.fillStyle='#0009';g.fillRect(x,y+h-22,g.measureText(n).width+12,22);g.fillStyle='#fff';g.fillText(n,x+6,y+h-6)}x+=W;if(x>=c.width){x=0;y+=h}}return c.toDataURL('image/jpeg',.9).split(',')[1]},[[...f,...wide],W,H]);
      fs.writeFileSync(path.join(OUT,'lab.jpg'),Buffer.from(u,'base64'));console.log('    '+path.join(OUT,'lab.jpg'),Math.round((Date.now()-T0)/1000)+' s')}
    if(row(10)){
      const f=[];
      for(const i of [0,1])for(const yaw of [.14,.88]){
        f.push([await snap(i,{view:'full',pose:'slump16',yaw,zoom:[1.44,0,.47]}),TWO[i]+', on the ground']);
      }
      await sheet(10,'seated',f,4);
    }
    const e=await ev(ERR);ok(!e.length,'no module says it failed '+JSON.stringify(e));ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
  }catch(x){fails++;console.log('FAIL',x&&x.stack||x)}finally{await browser.close().catch(()=>{});server.close()}
  clearTimeout(kill);console.log(fails?fails+' FAILED':'ALL PASS',Math.round((Date.now()-T0)/1000)+' s');process.exit(fails?1:0)
})();
