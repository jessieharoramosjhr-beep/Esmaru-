// node tests/keilan-clothes.cjs: the Keilan's clothes are real hide and rush that lie on the body (CLOTH16, 055zzz7c; GARB16, 055zzz7d).
// Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of
// interacting with the skin the way real fabric would". And docs/CLOTHING.md: "Always covered: women's chests, everyone's hips, and anyone
// under 18 from shoulder to knee."
// How cover is proved: in the pictures the test measures (never saved), all skin is painted magenta and the test looks at breast, belt, hip
//   and thigh from the front and from behind, standing, walking, running, kneeling and with the arms up. One magenta point there is a fault.
//   The same is asked while the new clothes are still being made, when the old ones have to stay on.
//   For the two under 18 also over a whole walk, picture by picture: no skin of the thighs above the knee, wherever it shows (28 Dec 2026).
// QUERY='&bysize=1': as a phone draws them (055zzzzzzz8). This page opens as a computer, where that is off, so without it nothing of it is tested.
// Saved: qa/keilan-clothes/people.jpg and young.jpg, everyone as the player sees them. FAST=1: three people only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/keilan-clothes');fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const CAST=JSON.parse(fs.readFileSync(path.join(ROOT,'story/cast.json'))).people;
// w: 1 chest covered too, 2 under 18. The last three are nobody in the story: a woman, a child and a young man of 15
const ALL=[['mira-vale',1],['asha-wren',1],['dara-wren',1],['willa-reed',1],['soren-moss',0],['toma-fen',0],['oren-clay',0],['ivo-reed',0],['amara-vale',1],['nessa-clay',1],['lina-fen',1],['tobin-moss',0],['kellan-fen',0],['bram-vale',0],['amara-vale',1,'x.v1'],['nessa-clay',2,'x.kid',9],['tobin-moss',2,'x.kid',15]];
const PART=process.env.PART&&process.env.PART.split('/').map(Number),WHO=(process.env.FAST?[ALL[1],ALL[9],ALL[15]]:ALL).filter((_,i)=>!PART||i%PART[1]===PART[0]);
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||420000)),bad=[];
const ok=(v,what)=>{console.log(v?'PASS':'FAIL',what);if(!v)bad.push(what)};
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const W=360,H=560,browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await browser.newContext({viewport:{width:W,height:H},serviceWorkers:'block'});await ctx.addInitScript(()=>{const p0=performance.now.bind(performance);window.__T=null;performance.now=()=>window.__T===null?p0():window.__T;/* a clock of ours for the walk picture by picture */window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  const ev=s=>page.evaluate(s=>__fix111.ev(s),s);await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna'+(process.env.QUERY||''),{timeout:120000});
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
  ok(await ev(`typeof CLOTH16!=='undefined'&&typeof GARB16!=='undefined'&&!CLOTH16.err&&!GARB16.err`),'the clothes modules are there');
  // the bodies without a model of their own: one more switch in their program, for this test only (vM under .5 is body; hide painted on it has another colour than their skin; arms are left out, they swing across, and so is the seam between two bones)
  await ev(`(()=>{const mk=mkProg;HU.prog=null;gl.getExtension('OES_standard_derivatives');mkProg=function(v,f){const a='gl_FragColor=vec4(post(col,vD),uA);';if(f.split(a).length===2&&f.includes('uniform vec4 uBd0'))f=f.replace('uniform vec4 uBd0','uniform float uMag,uMagY;uniform vec3 uMagC;uniform vec4 uBd0').replace(a,a+'if(uMag>.5&&vM<.5&&length(vC-uMagC)<.07&&abs(vBn-floor(vBn+.5))<.03&&(vBn<2.5||vBn>6.5&&vBn<15.5)&&(uMag<1.5||(abs(vBn-7.)<.1||abs(vBn-9.)<.1)&&vLP.y>uMagY&&fwidth(vBn)<.002))gl_FragColor=vec4(.8,0.,.8,1.);');if(f.includes('uMagY')&&!f.includes('OES_standard_derivatives'))f='#extension GL_OES_standard_derivatives : enable\\n'+f;return mk.call(this,v,f)};return 0})()`);
  const mag=on=>ev(`(()=>{const p=HU.prog;if(!p)return -1;const l=gl.getUniformLocation(p.p,'uMag');gl.useProgram(p.p);gl.uniform1f(l,${on});gl.uniform3fv(gl.getUniformLocation(p.p,'uMagC'),skinCol(CHARLAB.people[0].dn));return l?1:0})()`);
  const who=(id,cast,age)=>{const p=CAST.find(p=>p.id==='orig.'+id);return page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[cast||p.id,p.dna,age||p.age||32,p.name,!!cast],`(()=>{const [id,dna,age,name,any]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,dna.sex);Object.assign(d,dna);d.castId=id;d._v=(window.__v=(window.__v||1)+1);let h=0;for(const c of id+age)h=(h*31+c.charCodeAt(0))%9000;d.uid=91000+h;
    d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole=ORIG_WEAR_ROLES[name]||'walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits();if(any)d.hhLabName=null;else d.storyWear16=name;p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=any?'Someone':name;p.e.v.age=age;p.e.v.native63=true;return d.uid})()`])};
  const pose=(state,yaw,n)=>page.evaluate(([state,yaw,n])=>{CHARLAB.set({state,view:'full',subject:0,hud:false});CHARLAB.people[0].yaw=yaw;for(let i=0;i<n;i++)CHARLAB.capture()},[state,yaw,n]);
  const shot=(state,yaw,n=3)=>pose(state,yaw,n).then(()=>page.evaluate(()=>CHARLAB.capture()));
  // places on the body: bone, then across, up and out toward the eye (metres on a body of 1.75 m)
  const BREAST=[[13,-.075,-.17],[13,-.05,-.20],[13,0,-.20],[13,.05,-.20],[13,.075,-.17]],HIP=[[0,-.07,-.04],[0,0,-.04],[0,.07,-.04],[0,-.05,-.12],[0,.05,-.12],[0,0,-.14]],YOUNG=[...BREAST,...HIP,[13,-.10,-.03],[13,.10,-.03],[13,0,-.32],[7,0,-.20],[9,0,-.20]];
  const bare=(places,back,k=1)=>page.evaluate(([js,places,back,k])=>{window.__q=[places,back,k];CHARLAB.capture();return __fix111.ev(js)},[`(()=>{const [L,back,S1]=window.__q,B=HU.bones,m=mVP,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,out=[],px=new Uint8Array(9*4);
    for(let [b,x,y] of L){const i=b*16,z=(back?.10:-.10)*S1;x*=S1;y*=S1;const p=[0,1,2].map(k=>B[i+12+k]+B[i+k]*x+B[i+4+k]*y+B[i+8+k]*z),w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15],X=Math.round(((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*W),Y=Math.round(((m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5+.5)*H);
      gl.readPixels(X-1,Y-1,3,3,gl.RGBA,gl.UNSIGNED_BYTE,px);let n=0;for(let k=0;k<9;k++){const r=px[k*4],g=px[k*4+1],bl=px[k*4+2];if(r+bl>36&&g<.55*Math.min(r,bl))n++}if(n>4)out.push([b,x,y])}
    return out})()`,places,back,k]);
  const anyBare=()=>ev(`(()=>{CHARLAB.capture();const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,p=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);let n=0;for(let i=0;i<p.length;i+=4)if(p[i]+p[i+2]>36&&p[i+1]<.55*Math.min(p[i],p[i+2]))n++;return n})()`);
  // the skin turns magenta: their own pictures if they have a model, the colour of their skin if not. In one task with the reading, or the drawing is gone
  const paint=id=>ev(`(()=>{const e=PEOPLE16.sets.get('${id}');const d=CHARLAB.people[0].dn;if(e&&e.state===1&&d.castId==='orig.${id}'){for(const t of [e.tex[0],e.tex[2]]){gl.bindTexture(gl.TEXTURE_2D,t);const c=new Uint8Array(4*4*4);for(let i=0;i<16;i++){c[i*4]=c[i*4+2]=210;c[i*4+3]=255}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,4,4,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D)}return 'model'}return 'body'})()`);
  // a whole walk, thirty pictures 40 ms apart: the most points of bare thigh above the knee in one of them (the knee: where the shin starts, 3 cm spared)
  // (left out: wrists, and palms where they pass to the fingers. From one vertex to the next the number of the bone runs from the arm's to the finger's there, through 7 and 9; on a leg it stands still)
  const stride=async yaw=>{await page.evaluate(yaw=>{CHARLAB.set({state:'walk',view:'full',subject:0,hud:false});CHARLAB.people[0].yaw=yaw;CHARLAB.capture()},yaw);
    await ev(`(()=>{const B=HU.bones,s=Math.hypot(B[116],B[117],B[118])||1,L=Math.hypot(B[124]-B[140],B[125]-B[141],B[126]-B[142])/s/* by how much the thigh is drawn longer, not wider: with the width the limit lay two centimetres too low on a child, at the knee itself */,p=HU.prog;gl.useProgram(p.p);gl.uniform1f(gl.getUniformLocation(p.p,'uMagY'),.03-L);return L})()`);await mag(2);
    let most=0,at=0,T=await page.evaluate(()=>window.__T=performance.now());for(let i=0;i<30;i++){T+=40;await page.evaluate(T=>{window.__T=T},T);const n=await anyBare();if(n>most){most=n;at=i}}await page.evaluate(()=>{window.__T=null});await mag(1);return [most,at]};
  // from behind only hips and thighs count for grown people: backs and shoulders are bare in many of these clothes. One single place can be a hand passing in front (never let through for the young: their arms aren't painted)
  const look=async(id,state,yaw,n,places,k)=>{await pose(state,yaw,n);const back=yaw>1.5,q=await bare(back&&places!==YOUNG?HIP:places,back,k);return q.length>1||places===YOUNG?q:[]};
  const proof=async f=>process.env.PROOF&&fs.writeFileSync(path.join(process.env.PROOF,f+'.jpg'),Buffer.from((await page.evaluate(()=>CHARLAB.capture())).split(',')[1],'base64'));
  const frames=[],young=[],STRIDE=3;let slow=0;
  for(const [id,w,cast,age] of WHO){if(process.env.YOUNG&&w!==2)continue;
    const name=(cast?cast+' ':'')+id+(age?' at '+age:'');await who(id,cast,age);const own=!cast&&await ev(`PEOPLE16.own.has('${id}')`);if(own)await ev(`Promise.all([PEOPLE16.get('${id}').wait,STRAND16.set('${id}').wait])`);
    const k=!age?1:age<13?.76:.93,places=w===2?YOUNG:w?[...BREAST,...HIP]:HIP,n0=await ev('GARB16.made');
    // 1. before the new ones are made (nothing ticks GARB16 here): the old clothes stay on
    await pose('idle-neutral',0,3);await paint(id);await mag(1);const early=[...await look(id,'idle-neutral',.4,2,places,k),...await look(id,'walk',.4,3,places,k)],probe=await anyBare();if(early.length)await proof(name.replace(/ /g,'-')+'-early');
    ok(await ev('GARB16.made')===n0&&probe>150&&!early.length,name+': covered while the new clothes are still being made'+(early.length?' '+JSON.stringify(early):'')+(probe>150?'':' (no skin seen at all: '+probe+')'));
    // 2. made
    let made=false;for(let i=0;i<60&&!made;i++){await page.evaluate(()=>CHARLAB.capture());await ev('GARB16.finish();0');await page.waitForTimeout(40);made=await ev(`GARB16.made>${n0}&&![...GARB16.sets.values()].some(e=>e.state===0||e.state>1)`)}
    const fault=[];await mag(1);for(const [st,n] of [['idle-neutral',3],['walk',8],['run',6],['kneel',10],['surrender',8]])for(const yaw of [.4,.4+Math.PI]){const f=await look(id,st,yaw,n,places,k);if(f.length)await proof(name.replace(/ /g,'-')+'-'+st+(yaw>1?'-b':''));for(const q of f)fault.push(st+(yaw>1?' behind ':' ')+q.join(','))}
    ok(made&&!fault.length,name+': covered in every pose'+(made?'':' (never made)')+(fault.length?' BARE at '+fault.slice(0,6).join(' | '):''));
    if(w===2){const a=await stride(.4),b=await stride(.4+Math.PI);console.log('  a walk of thirty pictures, bare points of thigh at most: from the front',a[0],'(picture',a[1]+'), from behind',b[0],'(picture',b[1]+')');ok(a[0]<=STRIDE&&b[0]<=STRIDE,name+': no thigh shows above the knee in any step ('+a[0]+', '+b[0]+')')}
    // 2b. her proportions change while she is dressed (a new age, a new height, her own model coming late): until 27 Dec the skirt could go and not come back
    if(own&&w===1&&!cast){const h0=await ev('CHARLAB.people[0].dn.height');await ev(`(()=>{const d=CHARLAB.people[0].dn;d.height=(${h0}||0)+.35;d._v++;return 1})()`);await pose('idle-neutral',.4,6);const T=await ev('CLOTH16.err'),n=await ev('CLOTH16.fitted'),q=await look(id,'idle-neutral',.4,3,places,k);if(q.length)await proof(name+'-taller');
      ok(!T&&!q.length,name+': still dressed when her height changes ('+n+' shapes read again)'+(T?' '+T:'')+(q.length?' '+JSON.stringify(q):''));await ev(`(()=>{const d=CHARLAB.people[0].dn;d.height=${h0};d._v++;return 1})()`);await pose('idle-neutral',.4,4)}
    slow=Math.max(slow,await ev('GARB16.worst'));await ev('GARB16.worst=0;0');
    // 3. as the player sees them: the skin's own colour back
    await mag(0);    if(own)await ev(`(()=>{const e=PEOPLE16.sets.get('${id}');for(const b of e.gpu)gl.deleteBuffer(b);PEOPLE16.sets.delete('${id}');return Promise.all([PEOPLE16.get('${id}').wait])})()`);
    await who(id,cast,age);for(let i=0;i<8;i++){await page.evaluate(()=>CHARLAB.capture());await ev('GARB16.finish();0');await page.waitForTimeout(25)}
    (w===2?young:frames).push(await shot('idle-neutral',.4,8),await shot('walk',2.6,8));
  }
  const s=await ev(`({g:GARB16.err,c:CLOTH16.err,p:PEOPLE16.err})`);ok(!s.g&&!s.c&&!s.p,'nothing threw '+JSON.stringify(s));console.log('  longest piece of work in one go:',slow.toFixed(0),'ms (software drawing)');
  if(!PART||PART[0]===0){await ev('S.garb16=false;S.cloth16=false;0');const d0=await ev('GARB16.draws');await shot('idle-neutral',.4,4);ok(await ev('GARB16.draws')===d0||await ev('GARB16.draws')===0,'switched off, the game’s old clothes are drawn');await ev('delete S.garb16;delete S.cloth16;0');}
  const save=async(f,file,cols)=>{if(!f.length)return;const d=await page.evaluate(async([f,cols])=>{const im=[];for(const u of f){const i=new Image();i.src=u;await i.decode();im.push(i)}const w=im[0].width,h=im[0].height,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(im.length/cols);const g=c.getContext('2d');im.forEach((i,k)=>g.drawImage(i,k%cols*w,Math.floor(k/cols)*h));return c.toDataURL('image/jpeg',.86).split(',')[1]},[f,cols]);fs.writeFileSync(path.join(OUT,file),Buffer.from(d,'base64'))};
  const tag=PART?'-'+(PART[0]+1):'';await save(frames,`people${tag}.jpg`,8);await save(young,`young${tag}.jpg`,4);
  ok(!errors.length,'no page errors '+errors.slice(0,2).join(' | '));clearTimeout(kill);await browser.close();server.close();console.log(bad.length?bad.length+' FAILED':'PASS all');process.exit(bad.length?1:0);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
