// What the game itself makes of each of Jessie's people, one file each: size, bones, the clothes on their mesh, their colours.
// tools/people/person.py puts their own head and body on exactly these bones, so every pose and garment still fits.
//   node tools/people/dump.cjs <folder to write> [slug ...]      needs playwright; CHROME may name a browser
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../../game'), [OUT, ...ONLY] = process.argv.slice(2); if (!OUT) { console.log('where to?'); process.exit(1); } fs.mkdirSync(OUT, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + new URL(q.url, 'http://x').pathname); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const CAST = JSON.parse(fs.readFileSync(ROOT + '/story/cast.json')), PEOPLE = {};
(function walk(o) { if (o && typeof o === 'object') { if (/^(orig|crew)\./.test(String(o.id || '')) && (o.dna || o.hair)) PEOPLE[o.id] = o; Object.values(o).forEach(walk); } })(CAST.people);
// two of the first days are made by the scenes that need them, not by the cast list: Aulinai (055zzzb) and Oswin Reed as a Pale (055zzzc)
PEOPLE['orig.aulinai'] = { name: 'Aulinai', age: 19, extra: 'aulinai' }; PEOPLE['pale.oswin-reed'] = { name: 'Oswin Reed', age: 47, extra: 'oswin' };
// and Ralena at thirty-two, in her memory of the raid (055zzzl): the same person, so everything the game draws from her name is the same
PEOPLE['orig.ralena-young'] = { ...PEOPLE['orig.mira-vale'], age: 32, as: 'orig.mira-vale' };
// the four beside her in that memory (Jessie, 28 Dec 2026). They are not in the cast list: 055zzzl makes them from these ids, so their size and bones are the ones the scene gives them
for (const [slug, as, name, sex, age] of [['avela', 'memory.father', 'Avela', 'm', 27], ['ralena-sister', 'memory.sister', 'Her sister', 'f', 25], ['sisters-husband', 'memory.brother', 'Her sister\u2019s husband', 'm', 28], ['raider', 'memory.raider', 'The raider', 'm', 34]]) PEOPLE['orig.' + slug] = { name, sex, age, as, extra: 'memory' };
// the ship's company: the seven crew from the cast list in the clothes the game gives them, the two sisters as 055l and 055zzzm draw them, and Mateo (his own bones: characters/don-alvaro/model.json)
PEOPLE['orig.hesa'] = { name: 'Hesa', age: 24, sex: 'f', as: 'orig.two1125-hesa', extra: 'hesa' }; PEOPLE['orig.tavi'] = { name: 'Tavi', age: 21, sex: 'f', as: 'orig.two1125-tavi', extra: 'tavi' }; PEOPLE['orig.mateo'] = { name: 'Mateo', age: 23, sex: 'm', as: 'pc.founder', extra: 'mateo' };
// who comes on the second ship (docs/SECOND-SHIP.md, docs/research/NDAMBI-AND-YUSUF.md)
// name, age, sex, skin, height and legs (0 to 1 on the game's scale), fat, strength, frame: heights from measured people, docs/research/NDAMBI-AND-YUSUF.md. The ones with a letter are other faces of the same two peoples
const SHIP = { 'ndambi': ['Ndambi', 24, 'f', [.22, .14, .09], .36, .72, .10, .42, .10], 'ndasaro-b': ['Ndasaro B', 22, 'f', [.20, .14, .12], .02, .52, .24, .30, .22], 'ndasaro-c': ['Ndasaro C', 28, 'f', [.40, .26, .18], .50, .80, .05, .50, .34], 'ndasaro-d': ['Ndasaro D', 26, 'f', [.33, .21, .14], .20, .62, .16, .34, .16],
  'yusuf': ['Yusuf', 31, 'm', [.5, .35, .25], .06, .46, .04, .46, .70], 'granada-b': ['Granada B', 34, 'm', [.56, .4, .29], .16, .42, .12, .52, .95], 'granada-c': ['Granada C', 29, 'm', [.44, .31, .235], 0, .50, .14, .40, .62], 'granada-d': ['Granada D', 37, 'm', [.525, .39, .275], .22, .50, .05, .28, .48] };
for (const k in SHIP) PEOPLE['ship.' + k] = { name: SHIP[k][0], age: SHIP[k][1], sex: SHIP[k][2], extra: 'ship.' + k };
const DUMP=`(()=>{const [id,dna,age,name,extra]=window.__who;let d=castDNA112(id,extra==='oswin'||extra==='mateo'||(${JSON.stringify(SHIP)}[String(extra).slice(5)]||[])[2]==='m'?'m':dna&&dna.sex||'f');if(dna&&extra!=='memory')Object.assign(d,dna);if(d.build&&d.build.far)delete d.build; /* a build that is only for the figure the game draws (055zzz7v): their own model has it from cast/<slug>.py */
 if(extra==='aulinai')Object.assign(d,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19,fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.63,.56,.49]});
 if(extra==='oswin'){d=turnedDNA({dna:d,uid:d.uid,paint:[.62,.16,.1]});if(d.out&&d.out.everyday)d.out.everyday.cloak=false;Object.assign(d,{fat:.01,fit:.08,skinRGB:[.74,.72,.68]})}
 if(extra==='hesa'||extra==='tavi'){const e={v:{dna:d,name,sex:'f',age,native63:true}};d.castId=id;try{HH.looks1125.apply(e)}catch(_){}d.hair={...d.hair,style:extra==='hesa'?'bun':'wavy',col:0};
  Object.assign(d.out.everyday,{top:'kirtle',topC:extra==='hesa'?6:4,linenSleeves:true,sleeves:'long',bottom:'skirt',botC:extra==='hesa'?6:4,head:'none',belt:true,shoes:'boots',shoeC:2,apron:extra==='hesa',cloak:false})}
 if(extra==='memory'){d=castDNA112(id,dna.sex);if(id==='memory.raider'){const q=Math.random;try{Math.random=seeded112('memory.raider.dress');d.out=culEuroOut(d,['castilian'],false,id)}finally{Math.random=q}}else Object.assign(d,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:true,hhOriginalRole:'walker',hhOriginalAge:age,mix118:0,out:originalWearPlainOutfits()})}
const sh=${JSON.stringify(SHIP)}[String(extra).slice(5)];if(sh){Object.assign(d,{skinRGB:sh[3],height:sh[4],legs:sh[5],fat:sh[6],fit:sh[7],frame:sh[8],hair:{style:sh[2]==='f'?'plaits':'crop',col:0}});
  d.out.everyday={top:'none',topC:0,bottom:'none',botC:0,shoes:'none',shoeC:0,head:'none',cloak:false,apron:false,belt:false}}
 d.castId=id;d._v=(window.__wv=(window.__wv||1)+1);let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%9000;d.uid=91000+h;
 if(!extra&&id.startsWith('orig.'))Object.assign(d,{charlabOriginal:true,hhOriginalWear:true,hhOriginalRole:ORIG_WEAR_ROLES[name]||'walker',hhOriginalAge:age,out:originalWearPlainOutfits()});
 const res=HU.res;HU.res=1.35;let r;try{r=buildHuman(d,age,'everyday')}finally{HU.res=res}
 const O=rig97Origins(r.D),V=r.v,lm=mhLM(d,ageBucket(age));
 const BS=mhbShape(d,age),sB=r.D.mbS||.1,zcB=r.D.mbZ||0,fB=BS.foot,Bw=new Float32Array(MB.n*3);for(let i=0;i<MB.n;i++){Bw[i*3]=-BS.P[i*3]*sB;Bw[i*3+1]=(BS.P[i*3+1]-fB)*sB;Bw[i*3+2]=-(BS.P[i*3+2]-zcB)*sB}
 const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 const S=mhShape(d,age),F=mhFit(S.P,r.D,d);const Q=new Float32Array(MH.n*3);for(let i=0;i<MH.n;i++){const q=mhTo(F,S.P[i*3],S.P[i*3+1],S.P[i*3+2]);Q.set(q,i*3)}
 return JSON.stringify({id,name,age,n:r.n,stride:r.stride,D:r.D,O:Array.from(O).map(v=>v&&Array.from(v)),v:b64(new Float32Array(V)),Q:b64(Q),B:b64(Bw),BJ:BS.J,BF:[sB,zcB,fB],skin:skinCol(d),hair:hairCol(d,age),style:hairStyle105(d),lm:{eyeL:lm.eyeL,eyeR:lm.eyeR,r:lm.eyeR0,mouth:lm.mouth,brow:lm.brow,nose:lm.nose,chin:lm.chin,ala:lm.ala},dna:d,err:null})})()`;
const MESH=`(()=>{const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};mhInit();return JSON.stringify({n:MH.n,pos:b64(MH.pos),idx:b64(MH.idx),R:MH.R,lm:MH.lm,T:Object.keys(MH.T).length,names:Object.keys(MH.T),body:(mhbInit(),{n:MB.n,pos:b64(MB.pos),idx:b64(MB.idx),R:MB.R,hv:b64(MB.hv),gc:b64(MB.gc),lt:b64(MB.lt),bone:b64(MB.bone),J:MB.J,names:Object.keys(MB.T)})})})()`;
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const br = await chromium.launch(Object.assign({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }, process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chromium' })), ctx = await br.newContext({ viewport: { width: 320, height: 240 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, quality: 2 })); });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('page error', e.message)); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?charlab&lisuna');
  await page.waitForFunction(() => window.LISUNA_BODY && (LISUNA_BODY.lab || LISUNA_BODY.error), null, { timeout: 90000 }); await page.evaluate(() => cancelAnimationFrame(CHARLAB.raf));
  const run = js => page.evaluate(s => __fix111.ev(s), js);
  // the sculpted man and woman (055zzh) and Mateo's model come after the lab is open. Whoever was written before they had come got the bones of the body without them, 8 cm shorter in the leg (Gil and seven others, 24 and 25 Dec 2026)
  await page.waitForFunction(() => __fix111.ev('(SUPPLIED_BODY.ready||!!SUPPLIED_BODY.error)&&(typeof ALVARO_MESH==="undefined"||!!(ALVARO_MESH.ready||ALVARO_MESH.outfitReady||ALVARO_MESH.error))'), null, { timeout: 120000 }); { const e = await run('String(SUPPLIED_BODY.error||"")'); if (e) { console.log('the sculpted bodies did not load: ' + e); process.exit(1); } }
  if (!ONLY.length) fs.writeFileSync(path.join(OUT, 'mesh.json'), await run(MESH));
  for (const id of Object.keys(PEOPLE)) {
    const p = PEOPLE[id], slug = id.slice(5); if (id === 'orig.lisuna' || ONLY.length && !ONLY.includes(slug)) continue;
    try { await page.evaluate(w => { window.__who = w; }, [p.as || id, p.extra && p.extra !== 'memory' ? null : p.dna || p, p.age || p.ageNow || 30, p.name || id, p.extra || '']); const r = await run(DUMP); fs.writeFileSync(path.join(OUT, slug + '.json'), r); const j = JSON.parse(r); console.log(id, j.name, j.age, 'tall', j.D.H.toFixed(3), 'head', j.D.headH.toFixed(3), j.style, j.skin.map(v => +v.toFixed(2)).join()); }
    catch (e) { console.log(id, 'FAILED', e.message.slice(0, 300)); }
  }
  await br.close(); server.close();
})();
