// Shared by the performance and offline probes (docs/PERFORMANCE.md): serves game/, opens it as a device, counts what each frame asks of the GPU.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const REPO=path.resolve(__dirname,'../..'),{chromium}=require('playwright'),pad=require(REPO+'/tests/xbox-pad.cjs');
const MIME={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
exports.pad=pad;
exports.serve=(root,port=0,seen=null)=>new Promise(ok=>{const s=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');const f=path.resolve(root,'.'+decodeURIComponent(u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname));
  if(seen)seen.push(u.pathname+u.search);
  if(!f.startsWith(path.resolve(root)+path.sep)){res.writeHead(403);return res.end()}
  fs.stat(f,(e,st)=>{if(e||!st.isFile()){res.writeHead(404);return res.end()}
    const h={'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'max-age=600','Last-Modified':st.mtime.toUTCString()};const r=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
    if(r){const a=+r[1],b=r[2]?+r[2]:st.size-1;res.writeHead(206,{...h,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Content-Length':b-a+1,'Accept-Ranges':'bytes'});return fs.createReadStream(f,{start:a,end:b}).pipe(res)}
    res.writeHead(200,{...h,'Content-Length':st.size});fs.createReadStream(f).pipe(res)})});s.listen(port,'127.0.0.1',()=>ok(s))});
exports.profile=D=>D==='iphone'?{viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'}
  :D==='chromebook'?{viewport:{width:1366,height:768},deviceScaleFactor:1,userAgent:'Mozilla/5.0 (X11; CrOS x86_64 15917.71.0) AppleWebKit/537.36 Chrome/129.0.0.0 Safari/537.36'}:{viewport:{width:1040,height:620}};
exports.ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
// ---- GPU meter: per frame draws, triangles, uploads, and calls that make the CPU wait for the GPU, with callers
exports.meter=()=>{
  const M=window.__gm={on:false,frames:[],cur:null,sync:{},prog:{},up:{},tex:new Map(),buf:new Map(),rb:0,texBytes:0,bufBytes:0,made:0,by:new Map()};
  const fresh=()=>({draws:0,tris:0,inst:0,texUp:0,bufUp:0,sync:0,prog:0,links:0,pass:{},t:0});M.cur=fresh();
  const who=()=>{const s=(new Error().stack||'').split('\n').slice(3,9).map(l=>l.replace(/^\s*at /,'').replace(/\(?https?:[^)]*\/([^/?]+)\?*[^:)]*:(\d+):(\d+)\)?/,'$1:$2:$3')).join(' < ');return s};
  const BPP={0x8058:4,0x1908:4,0x1907:3,0x881A:8,0x8814:16,0x8229:1,0x822B:2,0x8CAC:4,0x81A6:3,0x88F0:4,0x8C43:4,0x1909:1,0x1906:1,0x81A5:2,0x8D62:2};
  const get0=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(k,o){const g=get0.apply(this,arguments);if(!g||g.__m||!/webgl/.test(k))return g;g.__m=1;M.gl=g;
    let fbo=null,bound={},unit=0,ab=null,eb=null,cp=null,last={};
    const wrap=(n,f)=>{const o=g[n];if(!o)return;g[n]=function(){const r=f?f.call(this,o,arguments):undefined;return r===undefined&&!f.ret?o.apply(g,arguments):r}};
    const pass=()=>{const v=last.vp||'';const k=(fbo?'fbo'+(fbo.__i||(fbo.__i=++M.made)):'screen')+' '+v;return M.cur.pass[k]||(M.cur.pass[k]={draws:0,tris:0})};
    const draw=(n,c,i)=>{const C=M.cur;C.draws++;const t=n/3*(i||1);C.tris+=t;if(i)C.inst++;const p=pass();p.draws++;p.tris+=t;if(M.on&&cp){const q=M.prog[cp.__i]||(M.prog[cp.__i]={draws:0,tris:0});q.draws++;q.tris+=t}};
    wrap('viewport',(o,a)=>{last.vp=a[2]+'x'+a[3]});
    wrap('bindFramebuffer',(o,a)=>{fbo=a[1]});
    wrap('activeTexture',(o,a)=>{unit=a[0]});
    wrap('bindTexture',(o,a)=>{bound[unit+'|'+a[0]]=a[1]});
    wrap('bindBuffer',(o,a)=>{if(a[0]===34962)ab=a[1];else if(a[0]===34963)eb=a[1];else last['b'+a[0]]=a[1]});
    wrap('useProgram',(o,a)=>{cp=a[0];if(cp&&!cp.__i)cp.__i=++M.made;M.cur.prog++});
    wrap('linkProgram',(o,a)=>{M.cur.links++});
    wrap('drawArrays',(o,a)=>draw(a[2]));wrap('drawElements',(o,a)=>draw(a[1]));wrap('drawArraysInstanced',(o,a)=>draw(a[2],0,a[3]));wrap('drawElementsInstanced',(o,a)=>draw(a[1],0,a[4]));
    const up=(kind,b)=>{if(!M.on||b<65536)return;const w=kind+' '+who();const q=M.up[w]||(M.up[w]={n:0,b:0});q.n++;q.b+=b};
    const by=(o,k,b)=>{if(b>=(window.__gmMin||65536)&&!M.by.has(o))M.by.set(o,k+' '+who())};const setT=(t,lvl,b)=>{if(!t)return;by(t,'tex',b);let m=M.tex.get(t);if(!m){m={};M.tex.set(t,m)}M.texBytes+=b-(m[lvl]||0);m[lvl]=b;};
    const tb=a=>{let w,h,f=a[2];if(typeof a[3]==='number'&&a.length>=9){w=a[3];h=a[4]}else{const s=a[a.length-1];if(!s)return 0;w=s.width||s.videoWidth;h=s.height||s.videoHeight}return w*h*(BPP[f]||4)};
    wrap('texImage2D',(o,a)=>{const b=tb(a);M.cur.texUp+=b;const k=(a[0]>=34069&&a[0]<=34074)?34067:a[0];setT(bound[unit+'|'+k],a[0]+'.'+a[1],b);up('texImage2D '+(typeof a[3]==='number'?a[3]+'x'+a[4]:''),b)});
    wrap('texSubImage2D',(o,a)=>{const b=typeof a[4]==='number'&&typeof a[5]==='number'&&a.length>=9?a[4]*a[5]*4:0;M.cur.texUp+=b;up('texSubImage2D',b)});
    wrap('texStorage2D',(o,a)=>{let w=a[3],h=a[4],b=0;for(let i=0;i<a[1];i++){b+=w*h*(BPP[a[2]]||4);w=Math.max(1,w>>1);h=Math.max(1,h>>1)}setT(bound[unit+'|'+a[0]],'s',b)});
    wrap('texImage3D',(o,a)=>{const b=a[3]*a[4]*a[5]*(BPP[a[2]]||4);setT(bound[unit+'|'+a[0]],'3.'+a[1],b)});
    wrap('texStorage3D',(o,a)=>{let w=a[3],h=a[4],b=0;for(let i=0;i<a[1];i++){b+=w*h*a[5]*(BPP[a[2]]||4);w=Math.max(1,w>>1);h=Math.max(1,h>>1)}setT(bound[unit+'|'+a[0]],'s3',b)});
    wrap('generateMipmap',(o,a)=>{const t=bound[unit+'|'+a[0]],m=t&&M.tex.get(t);if(m&&!m.mip){let b=0;for(const k in m)b+=m[k];m.mip=b/3;M.texBytes+=b/3}});
    wrap('deleteTexture',(o,a)=>{const m=M.tex.get(a[0]);if(m){for(const k in m)M.texBytes-=m[k];M.tex.delete(a[0])}});
    wrap('bufferData',(o,a)=>{const b=typeof a[1]==='number'?a[1]:a[1]?(a.length>3?(a[4]||a[1].length-a[3])*(a[1].BYTES_PER_ELEMENT||1):a[1].byteLength):0;M.cur.bufUp+=b;const t=a[0]===34962?ab:a[0]===34963?eb:last['b'+a[0]];if(t){by(t,'buf',b);M.bufBytes+=b-(M.buf.get(t)||0);M.buf.set(t,b)}up('bufferData',b)});
    wrap('bufferSubData',(o,a)=>{const b=a[2]?a[2].byteLength:0;M.cur.bufUp+=b;up('bufferSubData',b)});
    wrap('deleteBuffer',(o,a)=>{const b=M.buf.get(a[0]);if(b!==undefined){M.bufBytes-=b;M.buf.delete(a[0])}});
    for(const n of ['getError','getUniform','getParameter','getProgramParameter','getShaderParameter','getUniformLocation','getAttribLocation','readPixels','checkFramebufferStatus','finish','getShaderInfoLog','getProgramInfoLog','isEnabled','getFramebufferAttachmentParameter','getTexParameter','getBufferSubData','clientWaitSync','getVertexAttrib','getActiveUniform'])
      wrap(n,(o,a)=>{M.cur.sync++;if(M.on){const w=n+(typeof a[0]==='number'?'('+a[0]+')':'')+' '+who();M.sync[w]=(M.sync[w]||0)+1}});
    return g};
  const raf=window.requestAnimationFrame.bind(window);let depth=0;
  window.requestAnimationFrame=cb=>raf(ts=>{const a=performance.now();try{cb(ts)}finally{if(M.on){const d=performance.now()-a;M.cur.t+=d;if(M.cur.draws||d>4){M.cur.ts=ts;M.frames.push(M.cur);M.cur=fresh()}}else M.cur=fresh()}});
};
exports.report=()=>{const M=window.__gm,F=M.frames,q=(k,p)=>{const b=F.map(f=>f[k]).sort((x,y)=>x-y);return +(b[Math.min(b.length-1,Math.floor(p*b.length))]||0).toFixed(1)};
  const S=o=>Object.entries(o).sort((a,b)=>(b[1].b||b[1])-(a[1].b||a[1])).slice(0,14).map(([k,v])=>[k,v.n?v.n+'x '+(v.b/1048576).toFixed(2)+'MB':v]);
  const f=F[F.length-1]||{};return{frames:F.length,ms:[q('t',.5),q('t',.9),q('t',1)],draws:[q('draws',.5),q('draws',1)],tris:[q('tris',.5),q('tris',1)],inst:q('inst',.5),prog:q('prog',.5),links:F.reduce((a,b)=>a+b.links,0),sync:[q('sync',.5),q('sync',1)],texUpKB:[+(q('texUp',.5)/1024).toFixed(0),+(q('texUp',1)/1024).toFixed(0)],bufUpKB:[+(q('bufUp',.5)/1024).toFixed(0),+(q('bufUp',1)/1024).toFixed(0)],texMB:+(M.texBytes/1048576).toFixed(0),texN:M.tex.size,bufMB:+(M.bufBytes/1048576).toFixed(0),pass:f.pass,syncBy:S(M.sync),upBy:S(M.up)}};
/* who holds the graphics memory: totals by the code that made each thing */
exports.memory=()=>{const M=window.__gm,o={};const add=(m,size)=>{for(const [k,v] of m){const b=size(v),w=(M.by.get(k)||'small ones').split(' < ').filter(l=>!/getContext|^wrap|<anonymous>/.test(l)).slice(0,4).join(' < ');const e=o[w]||(o[w]={n:0,b:0});e.n++;e.b+=b}};add(M.tex,v=>Object.values(v).reduce((a,b)=>a+b,0));add(M.buf,v=>v);return Object.entries(o).sort((a,b)=>b[1].b-a[1].b).slice(0,40).map(([k,v])=>v.n+'x '+(v.b/1048576).toFixed(1)+'MB '+k)};
exports.reset=()=>{const M=window.__gm;M.frames=[];M.sync={};M.up={};M.prog={}};
exports.toTitle=async(page,ios)=>{
  if(ios){await page.waitForFunction(()=>!document.querySelector('#boot110')||document.querySelector('#boot110.tap16'),null,{timeout:200000});if(await page.locator('#boot110.tap16').count())await page.tap('#boot110')}
  await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:200000})};
exports.toSupper=async page=>{await pad.choose(page,'The Story','#screen');
  /* the first time: the film and the question. With her night already saved it goes straight on with it. */
  await page.waitForFunction(()=>document.querySelector('#secondKnock video:not([hidden])')||document.querySelector('#lisunaNight')||/Preparing your world/.test(document.querySelector('#screen')?.innerText||''),null,{timeout:60000});
  if(await page.evaluate(()=>!!document.querySelector('#secondKnock')&&!document.querySelector('#lisunaNight'))){await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^No','#screen')}
  await page.waitForSelector('#lisunaNight',{state:'attached',timeout:200000});await page.waitForSelector('#table16',{timeout:300000})};
exports.top=(pr,n=30)=>{const self=new Map(),tot=new Map(),node=new Map(pr.nodes.map(n=>[n.id,n]));let total=0;const parent=new Map();for(const n of pr.nodes)for(const c of n.children||[])parent.set(c,n.id);
  const key=f=>(f.functionName||'(anon)')+' @'+(f.lineNumber+1)+':'+f.columnNumber+(f.url&&!/hollow-hearth/.test(f.url)?' '+f.url.split('/').pop().split('?')[0]:'');
  for(let i=0;i<pr.samples.length;i++){const n=node.get(pr.samples[i]),dt=(pr.timeDeltas[i]||0)/1000,f=n.callFrame;if(f.functionName==='(idle)'||f.functionName==='(program)')continue;total+=dt;self.set(key(f),(self.get(key(f))||0)+dt);const seen=new Set();let id=n.id;while(id!==undefined){const k=key(node.get(id).callFrame);if(!seen.has(k)){seen.add(k);tot.set(k,(tot.get(k)||0)+dt)}id=parent.get(id)}}
  const s=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>v.toFixed(0)+'ms '+(100*v/total).toFixed(1)+'% '+k);return{total,self:s(self),inc:s(tot)}};
