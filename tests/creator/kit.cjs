// tests/creator/kit.cjs: what creator-pad.cjs and creator-touch.cjs share: the game at its title, the heirs' creator (CREATOR16) opened over it, and the
// hands. The drawer is the plain stand-in (tests/creator/stand-in.js) unless REAL=1, so a test of the controls does not wait for skin and hair.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const XP=require('../xbox-pad.cjs');
const HERE=path.join(__dirname,'..','..'),ROOT=path.resolve(process.env.GAME||path.join(HERE,'game')),OUT=process.env.OUT||path.join(HERE,'qa/creator');fs.mkdirSync(OUT,{recursive:true});
const REAL=!!process.env.REAL,SIM=!!process.env.SIM,TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||230000));kill.unref&&0;
const ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)},eq=(a,b,what)=>{assert.deepEqual(a,b,what);console.log('PASS',what)};
let br=null,server=null;const errors=[];
async function start(){if(SIM)return;server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+new URL(q.url,'http://x').pathname);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));br=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})}
/* a page with the creator open. o: {w,h,dpr,touch,pad,query,open:{...}} */
async function page(o){if(SIM)return sim(o);const ctx=o.ctx||await br.newContext({viewport:{width:o.w,height:o.h},deviceScaleFactor:o.dpr||1,hasTouch:!!o.touch,isMobile:!!o.touch,serviceWorkers:'block'});
  if(!o.ctx){await ctx.addInitScript(()=>{window.__HH_TEST=1;if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1,volume:0}))});if(o.pad)await XP.install(ctx)}
  const pg=await ctx.newPage();pg.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});pg.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&/creator16|creator page|made/i.test(m.text())){console.log(m.type(),m.text().slice(0,500));errors.push(m.text().slice(0,200))}});
  await pg.goto('http://127.0.0.1:'+server.address().port+'/index.html'+(o.query||''),{timeout:120000});await pg.waitForFunction(()=>!document.getElementById('boot110')&&document.querySelector('#screen button')&&window.__fix111&&window.CREATOR16&&document.readyState==='complete'&&__fix111.ev("typeof MADE16!=='undefined'&&typeof gl!=='undefined'"),null,{timeout:300000});
  return hands({ctx,pg})}
function sim(o){const b=process.env.SRC||path.join(HERE,'source/main'),q=n=>process.env.MINE&&fs.existsSync(path.join(process.env.MINE,n))?path.join(process.env.MINE,n):path.join(b,n),r=require('./sim.cjs')(Object.assign({store:o.ctx&&o.ctx.store},o),ROOT,{base:path.join(HERE,'source/main'),made:q('055zzz7f-made-person.js'),creator:q('055zzz7h-creator.js'),pages:process.env.PAGES?q('055zzz7i-creator-pages.js'):null});r.errs.push=e=>{errors.push(String(e));return Array.prototype.push.call(r.errs,e)};return hands(r)}
function hands(T){const {pg}=T,ev=T.ev=js=>pg.evaluate(js=>__fix111.ev(js),js);
  T.frames=n=>pg.evaluate(n=>new Promise(r=>{const f=()=>--n<=0?r():requestAnimationFrame(f);requestAnimationFrame(f)}),n||2);
  T.wait=ms=>pg.waitForTimeout(ms);T.where=()=>pg.evaluate(()=>CREATOR16.where());T.rec=()=>pg.evaluate(()=>JSON.parse(JSON.stringify(CREATOR16.now.recipe)));
  T.until=(f,a,ms)=>pg.waitForFunction(f,a,{timeout:ms||30000,polling:80});
  T.shot=async n=>{if(SIM&&!process.env.SIMGL)return;const f=path.join(OUT,n+'.jpg');await pg.screenshot({path:f,type:'jpeg',quality:88});console.log('picture',f);return f};
  T.press=async(b,ms)=>{if(SIM){await pg.evaluate(b=>{__padDown(b,true)},b);await Promise.all([pg.waitForTimeout(ms||60),T.frames(2)]);await pg.evaluate(b=>{__padDown(b,false)},b)}else await XP.press(pg,b,ms||60);await T.frames(2)};T.axis=async(i,v)=>{await XP.axis(pg,i,v)};
  T.standin=async()=>{if(!REAL)await ev(fs.readFileSync(path.join(__dirname,'stand-in.js'),'utf8'))};
  T.open=async q=>{await ev(`(()=>{const d=castDNA112('pc.founder','f');const c=JSON.parse(JSON.stringify(d));c.castId=undefined;c.sex='f';c.frame=.12;c.uid=${(q&&q.uid)||777001};c.hair=3;window.__out=null;CREATOR16.open(Object.assign({dna:c,age:18,lines:['The basin holds still long enough to show a face.','Eighteen years, and nobody has looked at it as long as you do now.'],wait:60000},${JSON.stringify(q||{})})).then(r=>{window.__out=r});return 1})()`)};
  T.ready=async()=>{await T.until(()=>{const w=CREATOR16.where();return w&&w.shown&&w.phase!=='water'&&w.phase!=='cut'||window.__out},null,90000).catch(async e=>{console.log('NOT READY',await pg.evaluate(()=>JSON.stringify([CREATOR16.where(),CREATOR16.err,CREATOR16.ms])));await T.shot('not-ready');throw e});const o=await pg.evaluate(()=>window.__out);if(o)throw new Error('closed: '+JSON.stringify(o).slice(0,200)+' '+await pg.evaluate(()=>CREATOR16.err))};
  /* where points of the face are now, in millimetres from where they were: {nose: 1.2, ears: 0} */
  T.mark=()=>ev(`window.__P0=Float32Array.from((window.STANDIN16||MADEDRAW16).head(CREATOR16.now.dna).P);1`);
  T.moved=()=>ev(`(()=>{const P=(window.STANDIN16||MADEDRAW16).head(CREATOR16.now.dna).P,Q=window.__P0,m=MADE16._.masks,n=MADE16.nh,o={},id=['brows','eyes','nose','mouth','jaw','chin','cheeks','ears','forehead'];id.forEach((k,p)=>{let s=0,c=0,x=0,z=0;for(let i=0;i<n;i++)if(m[p*n+i]>150){const d=Math.hypot(P[i*3]-Q[i*3],P[i*3+1]-Q[i*3+1],P[i*3+2]-Q[i*3+2]);s+=d;c++}o[k]=Math.round(s/Math.max(1,c)*1e5)/100});return o})()`);
  T.size=k=>ev(`(()=>{const P=(window.STANDIN16||MADEDRAW16).head(CREATOR16.now.dna).P,m=MADE16._.masks,n=MADE16.nh,p=['brows','eyes','nose','mouth','jaw','chin','cheeks','ears','forehead'].indexOf('${k}');let a=[9,9,9],b=[-9,-9,-9];for(let i=0;i<n;i++)if(m[p*n+i]>150)for(let c=0;c<3;c++){a[c]=Math.min(a[c],P[i*3+c]);b[c]=Math.max(b[c],P[i*3+c])}return {w:(b[0]-a[0])*1000,h:(b[1]-a[1])*1000,front:-a[2]*1000}})()`);
  return T}
const end=async code=>{clearTimeout(kill);try{if(br)await br.close();if(server)server.close()}catch(_){}process.exit(code)};
const main=f=>(async()=>{await start();await f();ok(!errors.length,'no errors on the page');console.log('ALL PASS');await end(0)})().catch(async e=>{console.error('FAIL',String(e&&e.stack||e).slice(0,1600));await end(1)});
module.exports={SIM,start,page,ok,eq,XP,errors,OUT,REAL,end,main};
