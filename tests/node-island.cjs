// An island without a browser. The real bundle runs in plain Node, with stand-ins for the page, WebGL and sound, and raises a new
// Story through the game's own startGame in about four seconds, so a test can ask many islands instead of one. Every cell,
// block, tree and prop is the same as in the browser (checked against it on two seeds, 25 Dec 2026). Nothing is drawn.
//   const game=require('./node-island.cjs')();          // {size:320,tall:80,bundle:'game/hollow-hearth.js'}: a new game's own size
//   const start=game.story(905357006);                  // {night:true,...} once Lisuna's night has been called
//   game.ev('HH.shore18.state().land')                  // anything inside the game's closure
//   game.story(7,'code')                                // code runs on the finished island, just before the landing is chosen
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function(opt={}){
  const root=path.resolve(__dirname,'..'),dir=path.join(root,'game'),bundle=path.resolve(root,opt.bundle||'game/hollow-hearth.js');
  let now=1e6,queue=null,glId=1;const errors=[];
  // Anything the page has: callable, indexable, never undefined.
  const fixed={clientWidth:300,offsetWidth:300,width:300,clientHeight:200,offsetHeight:200,height:200,length:0,innerHTML:'',textContent:'',innerText:'',value:'',className:'',id:''};
  const lists=new Set(['querySelectorAll','getElementsByTagName','getElementsByClassName','getClientRects','map','filter','slice']);
  function any(){
    const own=Object.create(null);
    return new Proxy(function(){},{
      get(t,k){
        if(k in own)return own[k];if(k===Symbol.toPrimitive)return h=>h==='number'?0:'';if(k===Symbol.iterator)return function*(){};
        if(k==='then')return undefined;if(k==='prototype')return t.prototype;if(k in fixed)return fixed[k];if(lists.has(k))return ()=>[];
        if(k==='children'||k==='childNodes'||k==='options')return [];if(k==='toString'||k==='valueOf')return ()=>'';if(k==='forEach')return ()=>{};
        if(k==='contains'||k==='matches'||k==='hasAttribute')return ()=>false;if(k==='getAttribute')return ()=>null;
        if(k==='getContext')return kind=>kind==='2d'?flat():gl;
        if(k==='getBoundingClientRect')return ()=>({x:0,y:0,left:0,top:0,right:0,bottom:0,width:0,height:0});
        return own[k]=any();
      },
      set(t,k,v){own[k]=v;return true},has(){return true},deleteProperty(t,k){delete own[k];return true},construct(){return any()},apply(){return any()}
    });
  }
  const flat=()=>new Proxy({},{get(t,k){
    if(k in t)return t[k];
    if(k==='getImageData'||k==='createImageData')return (x,y,w,h)=>{const W=(h?w:x)|0,H=(h||y)|0;return {width:W,height:H,data:new Uint8ClampedArray(Math.max(4,W*H*4))}};
    if(k==='measureText')return ()=>({width:10});if(k==='canvas')return any();if(/^create/.test(String(k)))return ()=>({addColorStop(){},setTransform(){}});
    return ()=>{};
  }});
  // WebGL that accepts everything. A program's uniforms and attributes are read out of its shader text, as the driver would.
  const declared=(p,q)=>{const out=new Set(),src=(p.sh||[]).map(o=>o.src||'').join('\n').replace(/\/\*[\s\S]*?\*\//g,'');
    for(const m of src.matchAll(new RegExp('\\b'+q+'\\s+(?:lowp\\s+|mediump\\s+|highp\\s+)?\\w+\\s+([^;]+);','g')))for(const n of m[1].split(','))out.add(n.trim().replace(/\[(.*)\]/,'[0]'));return [...out].filter(Boolean)};
  const calls={getShaderParameter:()=>1,shaderSource:(o,s)=>{o.src=s},attachShader:(p,o)=>{(p.sh=p.sh||[]).push(o)},getActiveUniform:(p,i)=>({name:p.un[i],size:1,type:1}),getActiveAttrib:(p,i)=>({name:p.at[i],size:1,type:1}),
    getProgramParameter:(p,w)=>w===gl.ACTIVE_UNIFORMS?(p.un=declared(p,'uniform')).length:w===gl.ACTIVE_ATTRIBUTES?(p.at=declared(p,'attribute')).length:1,
    getParameter:p=>p===gl.VIEWPORT?new Int32Array([0,0,300,200]):p===gl.SCISSOR_BOX?new Int32Array(4):4096,getUniformLocation:(p,n)=>({n}),getAttribLocation:()=>0,isContextLost:()=>false,checkFramebufferStatus:()=>gl.FRAMEBUFFER_COMPLETE,
    getError:()=>0,getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',getContextAttributes:()=>({}),getSupportedExtensions:()=>[],getShaderPrecisionFormat:()=>({precision:23,rangeMin:127,rangeMax:127}),isEnabled:()=>false,getUniform:()=>0,
    getExtension:()=>({drawArraysInstancedANGLE(){},drawElementsInstancedANGLE(){},vertexAttribDivisorANGLE(){},TEXTURE_MAX_ANISOTROPY_EXT:1,MAX_TEXTURE_MAX_ANISOTROPY_EXT:2,HALF_FLOAT_OES:3,loseContext(){},createVertexArrayOES:()=>({}),bindVertexArrayOES(){},deleteVertexArrayOES(){}})};
  const gl=new Proxy({drawingBufferWidth:300,drawingBufferHeight:200},{get(t,k){
    if(k in t)return t[k];const s=String(k);if(/^[A-Z][A-Z0-9_]+$/.test(s))return t[k]=0x10000+glId++;
    return t[k]=calls[s]||(/^create/.test(s)?()=>({id:glId++}):s==='canvas'?any():()=>undefined);
  }});
  const kept=new Map(Object.entries({hh_settings:JSON.stringify({menuWorld94:false,quality:1}),hh_ws:String(opt.size||320),hh_wy:String(opt.tall||80),...(opt.storage||{})}));
  class Storage{getItem(k){return kept.get(String(k))??null}setItem(k,v){kept.set(String(k),String(v))}removeItem(k){kept.delete(String(k))}clear(){kept.clear()}key(i){return [...kept.keys()][i]??null}get length(){return kept.size}}
  const session=new Map(),ids=new Map(),byId=id=>ids.get(id)||ids.set(id,any()).get(id),page=any();
  Object.assign(page,{getElementById:byId,querySelector:byId,querySelectorAll:()=>[],createElement:any,createElementNS:any,createTextNode:any,addEventListener(){},removeEventListener(){},hidden:false,visibilityState:'visible',readyState:'complete',cookie:'',fullscreenElement:null,pointerLockElement:null,activeElement:null});
  const Thing=function(){},watch=function(){return {observe(){},disconnect(){},unobserve(){}}},quiet=()=>{},made=function(){return any()};
  const g={__HH_TEST:1,console:{log:quiet,warn:quiet,info:quiet,debug:quiet,table:quiet,trace:quiet,group:quiet,groupEnd:quiet,time:quiet,timeEnd:quiet,error:(...a)=>errors.push(a.map(String).join(' ').slice(0,300))},
    document:page,Storage,location:{search:'',hash:'',pathname:'/index.html',href:'http://x/index.html',protocol:'http:',host:'x',hostname:'x',origin:'http://x',reload(){}},
    navigator:{userAgent:'Node',platform:'Linux',language:'en',languages:['en'],maxTouchPoints:0,hardwareConcurrency:4,getGamepads:()=>[],vibrate(){},storage:any(),clipboard:any(),onLine:true},
    performance:{now:()=>opt.realTime?Number(process.hrtime.bigint())/1e6:now,mark(){},measure(){},timeOrigin:0,getEntriesByType:()=>[],getEntriesByName:()=>[]},
    // Only the timers set while a story is starting are ever run, in order; nothing else needs the clock.
    setTimeout:f=>{if(queue&&typeof f==='function')queue.push(f);return 0},clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},requestIdleCallback:()=>0,cancelIdleCallback(){},queueMicrotask,
    addEventListener(){},removeEventListener(){},dispatchEvent(){},matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}),innerWidth:960,innerHeight:540,outerWidth:960,outerHeight:540,devicePixelRatio:1,scrollTo(){},getComputedStyle:made,screen:{width:960,height:540,orientation:any()},
    fetch:()=>new Promise(quiet),Image:made,Audio:made,AudioContext:made,Worker:made,Blob:function(){},FileReader:made,Path2D:made,SpeechSynthesisUtterance:made,speechSynthesis:any(),indexedDB:{open:made},
    URL:Object.assign(function(u){return new URL(u,'http://x')},{createObjectURL:()=>'blob:x',revokeObjectURL(){}}),URLSearchParams,AbortController,TextEncoder,TextDecoder,atob,btoa,crypto:require('node:crypto').webcrypto,
    Event:Thing,CustomEvent:Thing,KeyboardEvent:Thing,MouseEvent:Thing,Element:function(){},HTMLElement:function(){},HTMLCanvasElement:function(){},HTMLMediaElement:function(){},Document:function(){},Node:function(){},WebGLRenderingContext:function(){},CanvasRenderingContext2D:function(){},
    MutationObserver:watch,ResizeObserver:watch,IntersectionObserver:watch};
  // files:/^characters\/lisuna\// gives the game those files (a body's mesh, its measurements); its pictures arrive at once, four dots wide. Every other file never comes, as before. For tests that need Lisuna's real body: tests/legs-and-ground.cjs
  if(opt.files){g.fetch=async u=>{const n=path.normalize(String(u).replace(/^\.?\//,'').split('?')[0]),p=path.join(dir,n);if(!opt.files.test(n))return new Promise(quiet);if(!p.startsWith(dir)||!fs.existsSync(p))return {ok:false,status:404};const b=fs.readFileSync(p);return {ok:true,status:200,json:async()=>JSON.parse(b),text:async()=>b.toString('utf8'),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
    g.Image=function(){const im={width:4,height:4,naturalWidth:4,naturalHeight:4,complete:true,decode:async()=>{}};Object.defineProperty(im,'src',{set(){setImmediate(()=>{if(im.onload)im.onload()})},get(){return ''}});im.addEventListener=(k,f)=>{if(k==='load')im.onload=f};return im}}
  g.localStorage=new Storage();g.sessionStorage={getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)};
  g.window=g.self=g.globalThis=g.top=g.parent=g;for(const k of ['Element','HTMLElement','Document','HTMLCanvasElement','HTMLMediaElement','Node'])Object.assign(g[k].prototype,{requestPointerLock(){},play:()=>Promise.resolve()});
  const world=vm.createContext(g,{name:'game'});
  for(const m of fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script src="\.\/([^"?]+)/g))if(m[1]!=='hollow-hearth.js')try{new vm.Script(fs.readFileSync(path.join(dir,m[1]),'utf8'),{filename:m[1]}).runInContext(world)}catch(e){errors.push(m[1]+': '+e.message)}
  // The built-ins are handed in as arguments: looked up on the stand-in window they are twenty times slower.
  const plain=['Math','Uint8Array','Float32Array','Int32Array','Uint16Array','Int16Array','Float64Array','Uint32Array','Int8Array','Uint8ClampedArray','Array','Object','Number','Map','Set','WeakMap','WeakSet','JSON','String','Symbol','Infinity','NaN','isNaN','parseInt','parseFloat','Date','Promise','Boolean','Error','isFinite'];
  new vm.Script('(function('+plain+'){'+fs.readFileSync(bundle,'utf8')+'\n}).call(window,'+plain+');',{filename:'hollow-hearth.js'}).runInContext(world);
  const ev=s=>g.__fix111.ev(s),json=s=>JSON.parse(ev('JSON.stringify('+s+')')??'null');
  // There is no disk to wait for and nothing to hear, and every story goes in the first slot (with six games saved the title
  // would stop to ask which to give up). Meshes are never looked at here, and her film and her night belong to the browser: note that the night was called, and where.
  ev(`if(window.EsmaruStore)EsmaruStore.isReady=()=>true;firstEmpty=()=>1;audioInit=()=>{};buildChunkNow=()=>{};lisunaOpening=function(done,island,memory){window.__night={island:!!island,memory};};1`);
  function story(seed,before=''){
    g.__seed=seed;g.__night=null;queue=[];
    g.__before16=before;
    ev(`HH.firstNight.stage({pending:true});campaignIntent70=true;CITY112.want='firstLight';
      if(__before16){const choose=HH.shore18.choose;HH.shore18.choose=function(){HH.shore18.choose=choose;__fix111.ev(__before16);return choose()}}1`);
    ev(`startGame('survival',false),1`);
    for(let n=0;queue.length&&n<2000&&!ev('running');n++){now+=16;queue.shift()()}
    queue=null;
    return {night:!!(g.__night&&g.__night.island),running:ev('running')};
  }
  return {ev,json,story,errors,window:g};
};
