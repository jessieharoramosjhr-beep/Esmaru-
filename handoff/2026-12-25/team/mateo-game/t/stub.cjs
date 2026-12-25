// the module without a picture: lists, hidden skin, his changing body, on a pretend graphics chip
const fs=require('fs'),vm=require('vm');const S='/tmp/claude-0/s/205418869059/scratchpad',P='/home/user/Esmaru-/game/';
let id=1,live=new Map(),bound={};const gl=new Proxy({ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,createBuffer:()=>{const b={id:id++};live.set(b,0);return b},deleteBuffer:b=>live.delete(b),bindBuffer:(t,b)=>{bound[t]=b},bufferData:(t,d)=>live.set(bound[t],d.byteLength),getParameter:()=>null,getExtension:()=>null},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?k:()=>({}))});
class Image{set src(u){this.width=this.height=8;setTimeout(()=>this.onload())}}
const M=JSON.parse(fs.readFileSync(P+'characters/don-alvaro/model.json'));
const ctx={gl,Image,console,performance,setTimeout,Math,Map,Set,WeakMap,Float32Array,Uint8Array,Uint16Array,Int8Array,Proxy,Error,String,Number,Object,Promise,Infinity,
 S:{},HU:{res:1},camEx:0,camEy:0,camEz:0,window:{},requestAnimationFrame:f=>setTimeout(f),fetch:async u=>{const f=P+u.split('?')[0];if(!fs.existsSync(f))return{ok:false,status:404};const b=fs.readFileSync(f);return{ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}},
 LEADSKIN16:{skin(){},face:()=>({}),read:()=>({})},HANDSKIN:{draw(){},fingers(D,O){for(let i=26;i<56;i++)O[i]=[0,1,0]}},STRAND16:{set:n=>({name:n,state:1,wait:Promise.resolve()}),on:()=>true,pictured:()=>true},ALVARO_MESH:{ready:true,loading:Promise.resolve(),meta:M},
 bodyDims:()=>({H:1.72}),rig97Origins:()=>[],meshFor:()=>({}),drawHumanMesh:()=>{},HH:{on(){}},mkProg:()=>({})};
ctx.window=ctx;vm.createContext(ctx);
const src=fs.readFileSync(S+'/crew/mateo-game/src/055zzz7l-mateo.js','utf8').replace('api.is = is;','api.t={dressed,list,under,follow,undress};api.is = is;');
vm.runInContext(src+';globalThis.M16=MATEO16;',ctx);
(async()=>{const e=await ctx.M16.wait;console.log('state',e.state,ctx.M16.err,'points',e.n,'head',e.J.head,'of',e.J.n);const T=ctx.M16.t;
 const cnt={};for(const p of e.part)cnt[p]=(cnt[p]||0)+1;console.log('parts',cnt);
 for(const w of [0,1,3,7,5,15,23,64]){const h=w?T.under(e,w):null,d=T.dressed(e,w,h,0);const t0=performance.now();const L=[0,1,2,3,4].map(m=>{const l=T.list(e,d,m);return l.head+'/'+l.n});console.log('wear',w,h?[...h].reduce((a,v)=>{a[v===255?2:v?1:0]++;return a},[0,0,0]):'',L.join(' '),(performance.now()-t0).toFixed(1)+'ms')}
 // a gut and thin arms
 const NT=8,NA=16;const K=new Float32Array(9*NT*NA).fill(1);for(let i=0;i<NT*NA;i++)K[i]=1.25;for(let i=NT*NA;i<3*NT*NA;i++)K[i]=.8;
 ctx.ALVARO_BODY=undefined;vm.runInContext(`var ALVARO_BODY={sig:'a',K:null,SEG:[{a:[0,13]},{a:[3,4]},{a:[4,19]},{a:[5,6]},{a:[6,21]},{a:[7,8]},{a:[8,22]},{a:[9,10]},{a:[10,24]}],kAt:(K,s,t,a)=>K[s*128+3]}`,ctx);ctx.ALVARO_BODY.K=K;
 const a0=new Float32Array(e.rest),n0=new Int8Array(e.rest);T.follow(e);const a=new Float32Array(e.skin),n1=new Int8Array(e.skin);let mx=0,turn=0,bad=0;for(let i=0;i<e.n;i++){mx=Math.max(mx,Math.hypot(a[i*12]-a0[i*12],a[i*12+1]-a0[i*12+1],a[i*12+2]-a0[i*12+2]));const c=(n0[i*48+12]*n1[i*48+12]+n0[i*48+13]*n1[i*48+13]+n0[i*48+14]*n1[i*48+14])/16129;turn=Math.max(turn,1-c);if(!(c>.5))bad++}
 console.log('grown',ctx.M16.grown,'moved at most',mx.toFixed(4),'normals turned at most',turn.toFixed(3),'bad',bad,'ms',ctx.M16.ms);
 // waist and arm girth
 const g=(A,p,y0,y1)=>{let r=0,n=0,cx=0,cz=0,m=0;for(let i=0;i<e.n;i++)if(e.part[i]===p&&e.y[i]>y0&&e.y[i]<y1&&A[i*12]<0){cx+=A[i*12];cz+=A[i*12+2];m++}cx/=m;cz/=m;for(let i=0;i<e.n;i++)if(e.part[i]===p&&e.y[i]>y0&&e.y[i]<y1&&A[i*12]<0){r+=Math.hypot(A[i*12]-cx,A[i*12+2]-cz);n++}return (r/n).toFixed(4)};
 console.log('waist',g(a0,0,1.05,1.2),g(a,0,1.05,1.2),'upper arm',g(a0,1,1.22,1.36),g(a,1,1.22,1.36));
 console.log('buffers alive',live.size)})();
