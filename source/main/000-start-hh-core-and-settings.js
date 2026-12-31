
(()=>{'use strict';
/* 1.12.30 island test link: index.html?island=320x80 opens a throwaway world of that size (width 256/320/384 m, height 48/64/80 m)
   for judging frame rate on a phone. Settings and controller setup are read as usual; saves are hidden; nothing at all is written to
   the device. Reload the link for a fresh island; open the game without it to get your saves back. */
const ISLAND_TEST=(()=>{try{const m=/[?&]island=(\d+)x(\d+)/.exec(location.search);if(!m)return null;const ws=+m[1],wy=+m[2];
 if(![256,320,384].includes(ws)||![48,64,80].includes(wy))return null;
 const P=Storage.prototype,ls=window.localStorage,g=P.getItem,st=P.setItem,rm=P.removeItem,keep=/^(hh_settings|hh_controller71|hh_padguide|hh_hints34)$/,mem=new Map([['hh_ws',String(ws)],['hh_wy',String(wy)],['hh_new_ws',String(ws)],['hh_new_wy',String(wy)]]);
 P.getItem=function(k){if(this!==ls)return g.call(this,k);k=String(k);if(mem.has(k))return mem.get(k);return keep.test(k)?g.call(this,k):null};
 P.setItem=function(k,v){if(this!==ls)return st.call(this,k,v);mem.set(String(k),String(v))};
 P.removeItem=function(k){if(this!==ls)return rm.call(this,k);mem.set(String(k),null)};
 return{ws,wy}}catch(_){return null}})();
/* ===================== CORE UTILS ===================== */

/* HH v102 — Codex. Hosts are immutable segments between legacy capture barriers.
   Converted callbacks remain in their authors' original blocks. HH-TODO wrappers
   retain the exact captured segment, including argument arity and receiver rules. */
const HH=(()=>{
 const registry=Object.create(null), stages=Object.create(null), publicHosts=Object.create(null), ids=new Set();
 function invoke(fn,receiver,args,offset,lead,value,count,available=Infinity){
 switch(count){
 case 0: return lead===2?fn.call(receiver,value):lead?fn.call(receiver,value):fn.call(receiver);
 case 1: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined));
 case 2: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined));
 case 3: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined));
 case 4: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined));
 case 5: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined));
 case 6: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined));
 case 7: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined));
 case 8: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined));
 case 9: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined));
 case 10: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined));
 case 11: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined));
 case 12: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined));
 case 13: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined));
 case 14: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined));
 case 15: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined));
 case 16: return lead===2?fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined),(15<available?args[15+offset]:undefined),value):lead?fn.call(receiver,value,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined),(15<available?args[15+offset]:undefined)):fn.call(receiver,(0<available?args[0+offset]:undefined),(1<available?args[1+offset]:undefined),(2<available?args[2+offset]:undefined),(3<available?args[3+offset]:undefined),(4<available?args[4+offset]:undefined),(5<available?args[5+offset]:undefined),(6<available?args[6+offset]:undefined),(7<available?args[7+offset]:undefined),(8<available?args[8+offset]:undefined),(9<available?args[9+offset]:undefined),(10<available?args[10+offset]:undefined),(11<available?args[11+offset]:undefined),(12<available?args[12+offset]:undefined),(13<available?args[13+offset]:undefined),(14<available?args[14+offset]:undefined),(15<available?args[15+offset]:undefined));
 default: {const extra=lead?1:0,forwarded=new Array(count+extra);for(let i=0;i<count;i++)forwarded[i+(lead===true?1:0)]=i<available?args[i+offset]:undefined;if(lead===true)forwarded[0]=value;else if(lead===2)forwarded[count]=value;return fn.apply(receiver,forwarded)}
 }}

 function ordered(a,b){return a.order-b.order||a.serial-b.serial}
 let serial=0;
 function on(name,fn,options){
  const {id,owner,order=0,stage=null,direct=null}=options;
  if(typeof fn!=='function'||!id||ids.has(id))throw new Error('HH: invalid or duplicate hook '+id);
  if(!['claudeA','claudeB','sol','bea','codex','mantecas','claude1','claude2','lead'].includes(owner)||!Number.isFinite(order))throw new Error('HH: invalid owner/order');
  const entry={name,fn,id,owner,order,stage,direct,serial:serial++,limit:null,bound:Infinity};
  const target=stage?stages[stage]:publicHosts[name.slice(0,name.lastIndexOf(':'))];
  if(stage&&!target)throw new Error('HH: missing host '+stage);
  ids.add(id);(registry[name]||(registry[name]=[])).push(entry);registry[name].sort(ordered);
  if(target){
   const phase=name.slice(name.lastIndexOf(':')+1);
   if(!target[phase])throw new Error('HH: invalid phase '+phase);
   target[phase].push(entry);target[phase].sort(ordered);
   target.entries.push(entry);target.entries.sort((a,b)=>Math.abs(a.order)-Math.abs(b.order));
   let limit=null,bound=Infinity;target.direct=false;
   for(let i=target.entries.length-1;i>=0;i--){const e=target.entries[i];e.limit=limit;e.bound=bound;if(e.direct!==null){limit=e.direct;bound=Math.min(bound,e.direct);target.direct=true}}
   target.limit=limit;target.bound=bound;
  }
  return id;
 }
 function run(name){const list=registry[name];if(list)for(let i=0;i<list.length;i++)invoke(list[i].fn,undefined,arguments,1,false,undefined,arguments.length-1)}
 function gate(name){const list=registry[name];if(list)for(let i=0;i<list.length;i++)if(invoke(list[i].fn,undefined,arguments,1,false,undefined,arguments.length-1)===false)return false;return true}
 function filter(name,value){const list=registry[name];if(list)for(let i=0;i<list.length;i++)value=invoke(list[i].fn,undefined,arguments,2,true,value,arguments.length-2);return value}
 function list(name){const out=[];for(const key of Object.keys(registry))if(!name||key===name)for(const e of registry[key])out.push({name:key,id:e.id,owner:e.owner,order:e.order,stage:e.stage});return out}
 function host(name,base,id,publicHost=false){
  if(stages[id])throw new Error('HH: duplicate host '+id);
  const s={before:[],after:[],gate:[],filter:[],entries:[],limit:null,bound:Infinity,direct:false};stages[id]=s;
  if(publicHost){publicHosts[name]=s;for(const phase of ['before','after','gate','filter']){const entries=registry[name+':'+phase];if(entries)for(const e of entries)if(e.stage===null)s[phase].push(e)}}
  /* 28 Dec 2026: a body is built by five of these hosts, one inside the other. While HH.bodyJob is set (055zzzzzzzk) it is asked after each entry whether the rest may wait for the next picture; it throws then, and the
     next call goes on with the value and at the entry where this one stopped. No other host is touched. */
  const steps=name!=='buildHuman'?null:function(J,self,args){
   const argc=args.length,nf=s.filter.length,n=nf+s.after.length,had=J.at(id);let value,i=0;
   if(had){value=had.value;i=had.i}
   else{for(let k=0;k<s.gate.length;k++){const e=s.gate[k];if(invoke(e.fn,undefined,args,0,false,undefined,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))===false)return}
    for(let k=0;k<s.before.length;k++){const e=s.before[k];invoke(e.fn,undefined,args,0,false,undefined,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))}
    if(J.again)J.again(id);value=invoke(base,s.direct?undefined:self,args,0,false,undefined,(s.limit===null?argc:s.limit),Math.min(argc,s.bound));J.stop(id,0,value,'base')}
   for(;i<n;i++){const e=i<nf?s.filter[i]:s.after[i-nf],c=e.limit===null?argc:e.limit,b=Math.min(argc,e.bound);if(i<nf)value=invoke(e.fn,undefined,args,0,true,value,c,b);else invoke(e.fn,undefined,args,0,2,value,c,b);if(i+1<n)J.stop(id,i+1,value,e.id)}
   return value};
  return function(){
   if(steps&&HH.bodyJob)return steps(HH.bodyJob,this,arguments);
   if(!s.entries.length&&!s.before.length&&!s.after.length&&!s.filter.length&&!s.gate.length)return base.apply(this,arguments);
   const argc=arguments.length;
   for(let i=0;i<s.gate.length;i++){const e=s.gate[i];if(invoke(e.fn,undefined,arguments,0,false,undefined,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))===false)return}
   for(let i=0;i<s.before.length;i++){const e=s.before[i];invoke(e.fn,undefined,arguments,0,false,undefined,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))}
   let value=invoke(base,s.direct?undefined:this,arguments,0,false,undefined,(s.limit===null?argc:s.limit),Math.min(argc,s.bound));
   for(let i=0;i<s.filter.length;i++){const e=s.filter[i];value=invoke(e.fn,undefined,arguments,0,true,value,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))}
   for(let i=0;i<s.after.length;i++){const e=s.after[i];invoke(e.fn,undefined,arguments,0,2,value,(e.limit===null?argc:e.limit),Math.min(argc,e.bound))}
   return value;
  };
 }
 // Debug allocation/rendering happens only on explicit ?hooks, after startup.
 if(new URLSearchParams(location.search).has('hooks'))addEventListener('load',()=>{
  const panel=document.createElement('details');panel.id='hhHooks';panel.style.cssText='position:fixed;inset:8px 8px auto auto;max-width:70vw;max-height:70vh;overflow:auto;z-index:2147483647;background:#171b20;color:#eee;padding:10px;font:12px monospace';
  const title=document.createElement('summary');title.textContent='HH hooks ('+list().length+')';panel.appendChild(title);
  const pre=document.createElement('pre');pre.textContent=JSON.stringify(list(),null,2);panel.appendChild(pre);document.body.appendChild(panel);
 });
 return {on,run,gate,filter,list,host,bodyJob:null,bodyKeep:[]};   /* bodyKeep: [read, put back] for whatever a module holds between two of its entries while a body is built */
})();
/* Diagnostics are available only on explicit QA or character-lab pages. */
const QA102=(()=>{try{return /[?&](qa|charlab)\b/.test(location.search)}catch(_){return false}})();
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function hash3(x,y,z,s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1274126177)^Math.imul(s|0,2246822519);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vn2(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hash3(xi,yi,0,s),b=hash3(xi+1,yi,0,s),c=hash3(xi,yi+1,0,s),d=hash3(xi+1,yi+1,0,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function vn3(x,y,z,s){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
  const h=(a,b,c)=>hash3(xi+a,yi+b,zi+c,s);
  const x00=lerp(h(0,0,0),h(1,0,0),u),x10=lerp(h(0,1,0),h(1,1,0),u),x01=lerp(h(0,0,1),h(1,0,1),u),x11=lerp(h(0,1,1),h(1,1,1),u);
  return lerp(lerp(x00,x10,v),lerp(x01,x11,v),w)}
function fbm2(x,y,s,o){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*vn2(x*f,y*f,s+i*17);n+=a;a*=.5;f*=2}return t/n}
let seedRnd=1;function srnd(){seedRnd=(Math.imul(seedRnd,1664525)+1013904223)|0;return((seedRnd>>>0)/4294967296)}

/* ===================== [HOOK POINTS v102.1] BEGIN ===================== */
/* Official fire / query surfaces. No combat-number changes. Payloads use stable speaker / listener / witness ids, plus group, tier, and a facing direction for attacker events. */
const HOOK102={hosted:Object.create(null),startKey:null};
function hookId102(e){
  if(!e)return null;
  if(e==='player'||(typeof P!=='undefined'&&e===P)){
    try{if(typeof playerDNA==='function'){const u=playerDNA().uid;if(u!=null)return 'uid:'+u}}catch(_){}
    return 'player';
  }
  try{if(typeof uid68==='function'){const u=uid68(e);if(u!=null&&u!==''&&u!==0)return 'uid:'+u}}catch(_){}
  try{if(typeof id71==='function'){const u=id71(e);if(u)return 'uid:'+u}}catch(_){}
  if(e.id!=null&&e.id!=='')return 'id:'+e.id;
  if(e.v&&e.v.name)return 'n:'+e.v.name;
  return 'x:'+Math.round((e.x||0)*10)+','+Math.round((e.z||0)*10)+':'+(e.type||'?');
}
function hookWitnessIds102(x,z,exclude){
  const ids=[],skip=new Set((exclude||[]).map(hookId102));
  try{
    const W=typeof witnessesAt==='function'?witnessesAt(x,z):(typeof lawSeers==='function'?lawSeers(x,z,null):[]);
    for(const w of W||[]){const id=hookId102(w);if(id&&!skip.has(id))ids.push(id)}
  }catch(_){}
  return ids;
}
function hookVoice102(e){
  const id=hookId102(e);
  let group=null,tier=null;
  try{if(e&&typeof groupOf==='function')group=groupOf(e)}catch(_){}
  if((e==='player'||(typeof P!=='undefined'&&e===P))&&!group)group='settlers';
  try{if(group&&typeof standing==='function'&&typeof standingTier==='function')tier=standingTier(standing(group))}catch(_){}
  return {id,group,tier};
}
function hookCombatDir102(attacker,defender){
  const viewer=(typeof P!=='undefined'&&(attacker===P||defender===P))?P:(defender||attacker);
  const other=viewer===attacker?defender:attacker;
  if(!viewer||!other||viewer.x==null||other.x==null)return {angle:null,facing:null,side:null,behind:false};
  const dx=other.x-viewer.x,dz=other.z-viewer.z;
  const yaw=viewer.yaw||0;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const len=Math.hypot(dx,dz)||1;
  const fwd=(dx*fx+dz*fz)/len,rt=(dx*(-fz)+dz*fx)/len;
  const angle=Math.atan2(rt,fwd),a=Math.abs(angle);
  const facing=a<Math.PI/4?'front':a>3*Math.PI/4?'behind':(angle>0?'right':'left');
  return {angle,facing,side:(facing==='right'||facing==='left')?'side':facing,behind:facing==='behind'};
}
function hookCombatPayload102(name,attacker,defender,extra){
  const x=defender&&defender.x!=null?defender.x:(attacker&&attacker.x!=null?attacker.x:(typeof P!=='undefined'?P.x:0));
  const z=defender&&defender.z!=null?defender.z:(attacker&&attacker.z!=null?attacker.z:(typeof P!=='undefined'?P.z:0));
  const att=hookVoice102(attacker),def=hookVoice102(defender),dir=hookCombatDir102(attacker,defender);
  return Object.assign({kind:name,attacker:att.id,defender:def.id,speaker:att.id,listener:def.id,speakerGroup:att.group,speakerTier:att.tier,listenerGroup:def.group,listenerTier:def.tier,group:att.group,tier:att.tier,witnesses:hookWitnessIds102(x,z,[attacker,defender]),direction:dir,angle:dir.angle,facing:dir.facing,x,z},extra||{});
}
function fireColonyStanding(group,delta,why,ctx){
  try{
    const ev=Object.assign({group:group,delta:delta,why:why||'',speaker:hookId102(typeof P!=='undefined'?P:null),listener:null,witnesses:[],tier:null,direction:null},ctx||{});
    try{if(typeof standingTier==='function'&&typeof standing==='function')ev.tier=standingTier(standing(group))}catch(_){}
    if(typeof HH!=='undefined'&&HH.run)HH.run('colony:standing',group,delta,why,ev);
  }catch(_){}
}
function fireCombatEvent(name,payload){
  try{if(typeof HH!=='undefined'&&HH.run)HH.run('combat:'+name,payload)}catch(_){}
}
function fireCombatStartIfNew(attacker,defender,armed){
  if(!defender)return;
  const key=hookId102(attacker)+'>'+hookId102(defender);
  if(HOOK102.startKey===key)return;
  HOOK102.startKey=key;
  fireCombatEvent('start',hookCombatPayload102('start',attacker,defender,{armed:!!armed}));
}
function fireCombatHit102(attacker,victim,extra){
  fireCombatEvent('hit',hookCombatPayload102('hit',attacker,victim,extra||{}));
}
function fireCombatEnd102(attacker,defender,extra){
  const payload=hookCombatPayload102('end',attacker,defender,extra||{});
  HOOK102.startKey=null;
  fireCombatEvent('end',payload);
}
function socialAlliesDefault102(e){
  const out=[];
  if(!e)return out;
  try{
    const V=typeof villagers==='function'?villagers():[];
    const home=e.v&&e.v.home;
    const partner=(typeof FAM!=='undefined'&&FAM&&FAM.partner)||'';
    const kids=(typeof FAM!=='undefined'&&FAM&&FAM.kids)||[];
    for(const o of V){
      if(!o||o===e||o.dead||o.hidden||o.surr)continue;
      const age=o.v&&o.v.age!=null?o.v.age:30;
      if(age<14)continue;
      let why=null;
      if(home&&o.v&&o.v.home===home)why='household';
      try{if(typeof nrel==='function'&&Math.abs(nrel(o,e))>=25)why=why||'bond'}catch(_){}
      try{if(typeof friendOf==='function'&&friendOf(o)>=20&&(e===P||e==='player'))why=why||'friend'}catch(_){}
      if(o.v&&(o.v.name===partner||kids.includes(o.v.name)))why='family';
      if(why)out.push({e:o,id:hookId102(o),why});
    }
  }catch(_){}
  return out;
}
function socialAllies(e){
  let list=socialAlliesDefault102(e);
  try{if(typeof HH!=='undefined'&&HH.filter)list=HH.filter('social:allies',list,e)}catch(_){}
  return list;
}
function lawResponseDefault102(event){
  const lawIsOn=typeof lawOn==='function'&&!!lawOn();
  const mode=(typeof S!=='undefined'&&S&&S.law)||'full';
  return {event:event||null,mode,crownActs:!!lawIsOn,groupsReact:true,gentle:mode==='gentle',off:mode==='off'||!lawIsOn};
}
function lawResponse(event){
  let res=lawResponseDefault102(event);
  try{if(typeof HH!=='undefined'&&HH.filter)res=HH.filter('law:response',res,event)}catch(_){}
  return res;
}
/* ===================== [HOOK POINTS v102.1] END ===================== */

/* ===================== SETTINGS ===================== */
const DEF={volume:.6,captions:true,music:true,soundscape:true,paleVoices:true,storyAudio:true,weather:true,haptics:true,fps:false,padLayout:'rd',padHints:false,law:'full',padGuideAuto:false,viewmodel:true,sens:1,ui:1,lefty:false,autojump:true,gestures:false,reduce:true,bright:.5,soft:1,dist:1,quality:1,cycle:'normal',dayLen:45,alerts:true,touch:'auto',buildCost:'normal',buildPause:true,names:true};
const S=Object.assign({},DEF);
try{Object.assign(S,JSON.parse(localStorage.getItem('hh_settings')||'{}'))}catch(e){}
// Open days §2b. Day speed belongs to the slot. Legacy slots used global
// settings, with ten minutes implicit if the player never opened Settings.
function worldDayMinutes16(sv){
  if(!sv)return 45;
  let n=sv.dayMinutes16;
  if(n==null)try{
    const old=JSON.parse(localStorage.getItem('hh_settings')||'{}');
    n=old.legacyDay16??old.dayLen;
  }catch(_){}
  return n===5||n===10||n===20||n===45?n:10;
}
S.legacyDay16=worldDayMinutes16({});
function saveSettings(){try{localStorage.setItem('hh_settings',JSON.stringify(S))}catch(e){}}

/* ===================== WORLD CONSTANTS ===================== */
/* 29 Dec 2026: who has no world yet opens the page on the island a new game is made of, because it is the one behind the title (HH.titleShore16): nothing has to be loaded again when The Story is chosen. Everybody else keeps the size they had. */
const HH_NEW_WS=(()=>{try{const w=+localStorage.getItem('hh_new_ws');return [256,384].includes(w)?w:320}catch(_){return 320}})(),HH_NEW_WY=(()=>{try{const y=+localStorage.getItem('hh_new_wy');return [48,64].includes(y)?y:80}catch(_){return 80}})(),HH_FIRST16=(()=>{try{const L=localStorage;if(L.getItem('hh_ws')!==null||L.getItem('hh_wy')!==null)return false;for(let i=0;i<L.length;i++)if(/^hh_(save|meta$)/.test(L.key(i)||''))return false;L.setItem('hh_ws',String(HH_NEW_WS));L.setItem('hh_wy',String(HH_NEW_WY));return true}catch(_){return false}})(),HH_WS=(()=>{try{const w=+localStorage.getItem('hh_ws');return [128,320,384].includes(w)?w:256}catch(_){return 256}})(),HH_WY=(()=>{try{const y=+localStorage.getItem('hh_wy');return [64,80].includes(y)?y:48}catch(_){return 48}})()/* 1.13: a new game is made 320 m wide and 80 m tall (the island test link can ask for another size); saves keep theirs */,HSC=.85,PSC=.9;const SX=HH_WS,SZ=HH_WS,SY=HH_WY,SEA=17,CH=16,NCX=SX/CH,NCZ=SZ/CH;
const world=new Uint8Array(SX*SY*SZ);
const treeCanopies=[];
const treeSaplings=[];
const saplingCellSet=new Set();
const treeTrunkCells=new Set();
const terrainHeights=new Int16Array(SX*SZ);
const terrainOverrides=new Map();
const blight=new Uint8Array(SX*SY*SZ);
const topOpq=new Int16Array(SX*SZ),topAny=new Int16Array(SX*SZ);
const IDX=(x,y,z)=>(y*SZ+z)*SX+x;
const inB=(x,y,z)=>x>=0&&x<SX&&y>=0&&y<SY&&z>=0&&z<SZ;
const get=(x,y,z)=>(x>=0&&x<SX&&y>=0&&y<SY&&z>=0&&z<SZ)?world[(y*SZ+z)*SX+x]:0;

/* ===================== BLOCKS ===================== */
const T={};const TILE_NAMES=['grass_top','grass_side','dirt','stone','sand','water','log_side','log_top','leaves','planks','cobble','coal','iron','glass','lantern','bench_top','bench_side','fire_top','fire_side','bed_top','bed_side','crate','metal','brick','thatch','bush','window','cl_red','cl_orange','cl_yellow','cl_green','cl_blue','cl_purple','cl_pink','cl_white','cl_black','plaster','stone_brick','slate','shingle','path','cpath','farm0','farm1','farm2','farm3','beam','wfloor','tfloor','log_h','stake','moss_top'];
TILE_NAMES.forEach((n,i)=>T[n]=i);
const B=[];const BID={};
function defB(name,label,tiles,o){const id=B.length;const t=Array.isArray(tiles)?tiles:[tiles,tiles,tiles];
  B.push(Object.assign({id,name,label,t:t.map(x=>typeof x==='string'?T[x]:x),solid:true,trans:false,opq:true,ao:true,hard:1,tool:null,emit:0,drop:name,cut:false},o||{}));BID[name]=id;return id}
defB('air','Air',0,{solid:false,trans:true,opq:false,ao:false});
defB('grass','Grass',['grass_top','dirt','grass_side'],{hard:.7,tool:'shovel',drop:'dirt'});
defB('dirt','Dirt','dirt',{hard:.6});
defB('stone','Stone','stone',{hard:2.6,tool:'pick',drop:'cobble',need:1});
defB('sand','Sand','sand',{hard:.6});
defB('water','Water','water',{solid:false,trans:true,opq:false,ao:false,hard:99});
defB('log','Log',['log_top','log_top','log_side'],{hard:1.8,tool:'axe'});
defB('leaves','Leaves','leaves',{trans:true,opq:false,ao:false,hard:.25,cut:true,drop:null,leaf:true});
defB('planks','Planks','planks',{hard:1.4,tool:'axe'});
defB('cobble','Cobblestone','cobble',{hard:2.6,tool:'pick',need:1});
defB('coal_ore','Coal Ore','coal',{hard:3.2,tool:'pick',need:1,drop:'coal'});
defB('iron_ore','Iron Ore','iron',{hard:3.6,tool:'pick',need:2,drop:'iron_raw'});
defB('glass','Glass','glass',{trans:true,opq:false,ao:false,hard:.4,cut:true});
defB('lantern','Lantern','lantern',{hard:.3,emit:9,ao:false});
defB('workbench','Workbench',['bench_top','planks','bench_side'],{hard:1.5,tool:'axe',use:'bench'});
defB('campfire','Campfire',['fire_top','fire_side','fire_side'],{hard:.5,emit:8,ao:false,use:'fire'});
defB('bed','Bedroll',['bed_top','planks','bed_side'],{hard:.6,use:'bed'});
defB('crate','Supply Crate','crate',{hard:1,tool:'axe',use:'crate',drop:null});
defB('metal','Iron Plate','metal',{hard:3.5,tool:'pick',need:1});
defB('brick','Brick','brick',{hard:2.5,tool:'pick',need:1});
defB('thatch','Thatch','thatch',{hard:.5});
defB('bush','Berry Bush','bush',{solid:false,hard:.3,drop:'berries',trans:true,opq:false,ao:false,cut:true,bush:true});
['red','orange','yellow','green','blue','purple','pink','white','black'].forEach(c=>defB('cl_'+c,c[0].toUpperCase()+c.slice(1)+' Cloth','cl_'+c,{hard:.5}));
defB('window','Lattice Window','window',{trans:true,opq:false,ao:false,hard:2,tool:'pick',need:1,cut:true,drop:'glass'});
defB('plaster','Plaster Wall','plaster',{hard:1.2,tool:'pick'});
defB('stone_brick','Stone Brick','stone_brick',{hard:2.6,tool:'pick',need:1});
defB('slate','Slate Roof','slate',{hard:1.5,tool:'pick'});
defB('shingle','Clay Shingle','shingle',{hard:1.2,tool:'axe'});
defB('path','Dirt Path',['path','dirt','dirt'],{hard:.6,tool:'shovel',drop:'dirt',path:1});
defB('cpath','Cobble Path',['cpath','cobble','cobble'],{hard:1.4,tool:'pick',drop:'cobble',path:1});
defB('farm0','Tilled Soil',['farm0','dirt','dirt'],{hard:.6,drop:'dirt',farm:0,use:'farm'});
defB('farm1','Seedlings',['farm1','dirt','dirt'],{hard:.6,drop:null,farm:1});
defB('farm2','Growing Wheat',['farm2','dirt','dirt'],{hard:.6,drop:null,farm:2});
defB('farm3','Ripe Wheat',['farm3','dirt','dirt'],{hard:.6,drop:null,farm:3});
defB('beam','Timber Beam',['beam','beam','beam'],{hard:1.8,tool:'axe'});
defB('wfloor','Wood Floor','wfloor',{hard:1.2,tool:'axe'});
defB('tfloor','Tile Floor','tfloor',{hard:1.6,tool:'pick'});
defB('logx','Log',['log_top','log_top','log_h'],{hard:1.8,tool:'axe',drop:'log',axis:'x'});
defB('logz','Log',['log_top','log_top','log_h'],{hard:1.8,tool:'axe',drop:'log',axis:'z'});
defB('stake','Stake Wall',['log_top','log_top','stake'],{hard:1.6,tool:'axe'});
const NATURAL=new Set(['grass','dirt','stone','sand','water','log','leaves','coal_ore','iron_ore','bush','crate'].map(n=>BID[n]));
const farmCells=new Set();let worldVer=0;
const AIR=0,WATER=BID.water,GRASS=BID.grass,DIRT=BID.dirt,STONE=BID.stone,SAND=BID.sand,LOG=BID.log,LEAVES=BID.leaves;

/* ===================== TEXTURE ATLAS ===================== */
// Must be initialized before buildAtlas() samples seeded material variation.
let SEED=1337;
const ATILE=64;
const atlasCv=document.createElement('canvas');atlasCv.width=atlasCv.height=512;
const actx=atlasCv.getContext('2d',{willReadFrequently:true});
function tileData(name,fn){const i=T[name],ox=(i%8)*ATILE,oy=((i/8)|0)*ATILE;const id=actx.createImageData(ATILE,ATILE);
  for(let y=0;y<ATILE;y++)for(let x=0;x<ATILE;x++){const c=fn(x,y,hash3(x,y,i,7),hash3(x*3,y*5,i,11));const k=(y*ATILE+x)*4;id.data[k]=c[0];id.data[k+1]=c[1];id.data[k+2]=c[2];id.data[k+3]=c.length>3?c[3]:255}
  actx.putImageData(id,ox,oy)}
const jit=(c,r,k)=>[clamp(c[0]+(k-.5)*r,0,255),clamp(c[1]+(k-.5)*r,0,255),clamp(c[2]+(k-.5)*r,0,255)];
function stoneBase(x,y,r){const n=hash3(x>>1,y>>1,435,SEED),m=hash3(x*7,y*5,436,SEED);let c=n>.8?[151,149,142]:n<.17?[92,95,94]:[123,124,120];if(m>.975)c=c.map(v=>Math.min(255,v+20));else if(m<.025)c=c.map(v=>Math.max(0,v-19));return jit(c,22,r)}
function buildAtlas(){
  tileData('grass_top',(x,y,r,r2)=>{
    const broad=hash3(x>>2,y>>2,401,SEED),patch=hash3((x*3)>>2,(y*3)>>2,402,SEED);
    let base=broad>.72?[79,137,53]:broad<.22?[105,151,63]:[91,151,57];
    if(patch>.88)base=[112,143,66];else if(patch<.10)base=[73,125,48];
    const fleck=hash3(x*7+3,y*11+5,403,SEED);
    if(fleck>.94)base=[Math.min(255,base[0]+20),Math.min(255,base[1]+23),Math.min(255,base[2]+8)];
    else if(fleck<.055)base=[Math.max(0,base[0]-18),Math.max(0,base[1]-20),Math.max(0,base[2]-8)];
    return jit(base,18,r)});
  tileData('dirt',(x,y,r,r2)=>{
    const patch=hash3(x>>2,y>>2,411,SEED),grain=hash3(x*9+7,y*13+3,412,SEED);
    let base=patch>.72?[121,86,57]:patch<.18?[145,105,72]:[133,96,65];
    if(grain>.965)base=[87,67,49];else if(grain<.035)base=[168,126,84];
    return jit(base,17,r)});
  tileData('grass_side',(x,y,r,r2)=>{const edge=3+(hash3(x,0,3,5)*3|0);return y<edge?jit([92,158,62],34,r):jit([134,96,66],30,r)});
  tileData('stone',(x,y,r,r2)=>stoneBase(x,y,r));
  tileData('sand',(x,y,r)=>{const g=hash3(x*7+1,y*11+5,413,SEED);return jit(g>.93?[146,140,128]:g<.06?[40,38,36]:[72,68,63],14,r)}); /* v1.12: black basalt sand, as on the island's shores before 1973 */
  tileData('water',(x,y,r)=>[jit([54,112,200],18,r)[0],jit([54,112,200],18,r)[1],jit([54,112,200],18,r)[2],255]);
  tileData('log_side',(x,y,r)=>jit((x%4===1)?[84,62,38]:[104,80,50],22,r));
  tileData('log_top',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return jit(d>6.2?[96,72,44]:(Math.floor(d)%2?[170,138,84]:[148,116,68]),16,r)});
  tileData('leaves',(x,y,r,r2)=>r2<.2?[0,0,0,0]:jit(r>.5?[52,128,44]:[40,104,36],30,r));
  tileData('planks',(x,y,r,r2)=>{const board=Math.floor(y/8),seam=y%8===7||((x+board*7)%32===0);const longGrain=hash3((x>>1)+board*13,y>>2,421,SEED);const knot=Math.hypot((x%29)-14,(y%19)-9)<2.4;let base=board%3===0?[156,113,67]:board%3===1?[177,137,85]:[143,101,60];if(knot)base=[104,72,43];else if(longGrain>.84)base=base.map(v=>v-20);else if(longGrain<.12)base=base.map(v=>v+13);return jit(seam?[91,65,42]:base,seam?9:20,r)});
  tileData('cobble',(x,y,r,r2)=>{const cx=Math.floor((x+Math.floor(y/12)%2*6)/12),cy=Math.floor(y/12),edge=((x+Math.floor(y/12)%2*6)%12===0)||(y%12===0);const g=hash3(cx,cy,422,SEED);let base=g>.7?[148,143,130]:g<.25?[96,98,96]:[122,123,117];if(edge)base=[65,65,61];const grain=hash3(x*5,y*7,423,SEED);if(grain>.96)base=base.map(v=>Math.min(255,v+18));return jit(base,18,r)});
  tileData('coal',(x,y,r,r2)=>r2>.84?jit([30,30,34],18,r):stoneBase(x,y,r));
  tileData('iron',(x,y,r,r2)=>r2>.84?jit([218,170,140],24,r):stoneBase(x,y,r));
  tileData('glass',(x,y,r)=>{const e=x===0||y===0||x===15||y===15;return e?[200,230,240,230]:((x+y)%9===0&&x>2&&y>2&&x<6?[255,255,255,160]:[190,225,240,40])});
  tileData('lantern',(x,y,r)=>{const e=x<2||y<2||x>13||y>13||x===7||x===8;return e?jit([170,110,50],20,r):jit([255,232,150],16,r)});
  tileData('bench_top',(x,y,r)=>jit((x%8===0||y%8===0)?[110,78,44]:[190,150,92],16,r));
  tileData('bench_side',(x,y,r)=>{const tool=(x>3&&x<7&&y>3&&y<12)||(y>3&&y<6&&x>3&&x<12);return tool?jit([90,90,100],14,r):jit([176,138,84],18,r)});
  tileData('fire_top',(x,y,r,r2)=>{const c=Math.hypot(x-7.5,y-7.5);return c<3?jit([255,230,120],20,r):c<6?jit(r2>.5?[255,150,50]:[230,100,40],30,r):jit([60,40,30],20,r)});
  tileData('fire_side',(x,y,r,r2)=>y>10?jit([255,140,50],30,r):jit((y%5===0)?[70,50,30]:[104,76,44],24,r));
  tileData('bed_top',(x,y,r)=>y<5?jit([240,240,236],10,r):jit([196,70,66],20,r));
  tileData('bed_side',(x,y,r)=>y>11?jit([120,86,50],14,r):jit([196,70,66],20,r));
  tileData('crate',(x,y,r)=>{const e=x<2||y<2||x>13||y>13||Math.abs(x-y)<2||Math.abs(x+y-15)<2;return e?jit([120,88,52],16,r):jit([170,130,76],18,r)});
  tileData('metal',(x,y,r)=>{const seam=(x%8===0||y%8===0);const rv=(x%8===2&&y%8===2);return rv?[96,104,116]:seam?[132,140,152]:jit([176,184,194],12,r)});
  tileData('brick',(x,y,r)=>{const row=Math.floor(y/8),off=(row%2)*8;const mort=y%8===0||((x+off)%16===0);const stain=hash3((x>>2),(y>>2),424,SEED);let base=stain>.78?[151,67,52]:stain<.12?[177,91,68]:[163,78,58];if(hash3(x*3,y*5,425,SEED)>.965)base=base.map(v=>Math.max(0,v-24));return mort?jit([173,163,148],12,r):jit(base,21,r)});
  tileData('thatch',(x,y,r,r2)=>jit((x+y*2)%5===0?[166,128,54]:(r2>.7?[226,196,112]:[210,178,88]),28,r));
  tileData('bush',(x,y,r,r2)=>r2>.86?jit([210,50,60],20,r):jit(r>.5?[48,118,40]:[38,96,34],26,r));
  tileData('window',(x,y,r)=>{const win=x>3&&x<12&&y>3&&y<12;return win?[120,170,210,170]:((x%8===0||y%8===0)?[132,140,152,255]:[...jit([176,184,194],12,r),255])});
  tileData('window',(x,y,r)=>{const fr=x<2||y<2||x>13||y>13||x===7||x===8||y===7||y===8;return fr?jit([96,66,38],14,r):((x+y)%6===0?[210,226,232,255]:[150,196,220,255])});
  tileData('metal',(x,y,r)=>{const rv=(x%8===2&&y%8===2);return rv?[120,124,134]:(x%8===0||y%8===0)?[56,58,66]:jit([78,80,90],12,r)});
  tileData('plaster',(x,y,r,r2)=>{const wash=hash3(x>>2,y>>2,426,SEED),grain=hash3(x*7,y*9,427,SEED),crack=(x%31===0&&y%17<6)||(y%37===0&&x%19<5);let base=wash>.8?[216,201,174]:wash<.16?[201,187,163]:[228,216,193];if(crack)base=[160,148,128];else if(grain>.975)base=base.map(v=>Math.min(255,v+15));else if(grain<.025)base=base.map(v=>v-13);return jit(base,10,r)});
  tileData('stone_brick',(x,y,r)=>{const row=Math.floor(y/10),off=(row%2)*12;const mort=y%10===0||((x+off)%24===0);const n=hash3((x>>2)+row,y>>2,428,SEED);let base=n>.72?[157,153,143]:n<.2?[106,108,105]:[133,132,125];if(hash3(x*5,y*3,429,SEED)>.97)base=base.map(v=>Math.min(255,v+18));return mort?jit([76,75,69],8,r):jit(base,20,r)});
  tileData('slate',(x,y,r)=>{const row=Math.floor(y/8),off=(row%2)*8;const ed=y%8===7||((x+off)%16===0);const n=hash3(x>>1,y>>1,430,SEED);let base=n>.78?[108,119,135]:n<.2?[67,76,92]:[85,96,114];if(hash3(x*3,y*7,431,SEED)>.975)base=base.map(v=>v+12);return ed?jit([43,49,60],8,r):jit(base,17,r)});
  tileData('shingle',(x,y,r)=>{const row=Math.floor(y/8),off=(row%2)*8;const ed=y%8===7||((x+off)%16===0);const n=hash3((x>>1)+row,y>>1,432,SEED);let base=n>.75?[194,111,75]:n<.18?[143,68,48]:[174,84,56];if(hash3(x*5,y*9,433,SEED)>.97)base=base.map(v=>Math.max(0,v-28));return ed?jit([102,48,35],9,r):jit(base,20,r)});
  tileData('path',(x,y,r,r2)=>r2>.9?jit([176,160,130],20,r):jit([152,118,80],22,r));
  /* flat basalt laid dry in trodden earth, no two alike: it is the threshold of a Keilan house as well as a street, and nobody on this island laid cut bricks (claudeA, 26 Dec 2026). It runs on at the edges: cells wrap round. */
  {const N=3,W=ATILE/N,st=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)st.push([(i+.5+(hash3(i,j,41,7)-.5)*.72)*W,(j+.5+(hash3(i,j,43,7)-.5)*.72)*W,hash3(i,j,47,7),hash3(i,j,53,7)]);
  tileData('cpath',(x,y,r,r2)=>{let a=1e9,b=1e9,q=st[0];const wx=x+(hash3(x>>2,y>>2,61,7)-.5)*2.2,wy=y+(hash3(x>>2,y>>2,67,7)-.5)*2.2;
    for(const s of st)for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const d=Math.hypot(wx-s[0]-u*ATILE,wy-s[1]-v*ATILE);if(d<a){b=a;a=d;q=s}else if(d<b)b=d}
    const e=b-a,n=hash3(x>>1,y>>1,71,7),pit=hash3(x,y,73,7)>.965?-20:0;if(e<2.6)return jit(e<1.2?[40,34,28]:[52,45,37],14,r);
    const k=62+q[2]*18+(n-.5)*13+pit-(e<4.6?12:0),w=q[3]*8;return jit([k+w*.6,k,k-3-w*.6],9,r2)})}
  const furr=(x,y)=>y%4<2;
  tileData('farm0',(x,y,r)=>furr(x,y)?jit([92,62,40],16,r):jit([70,46,30],12,r));
  tileData('farm1',(x,y,r,r2)=>furr(x,y)?(r2>.55?jit([96,170,70],20,r):jit([92,62,40],16,r)):jit([70,46,30],12,r));
  tileData('farm2',(x,y,r,r2)=>furr(x,y)?jit([84,160,60],30,r):(r2>.4?jit([110,180,76],24,r):jit([70,46,30],12,r)));
  tileData('farm3',(x,y,r,r2)=>furr(x,y)?jit([222,186,70],26,r):jit(r2>.3?[196,160,56]:[96,76,38],20,r));
  tileData('beam',(x,y,r,r2)=>{const grain=x%5===1||x%7===0;return jit(grain?[52,35,22]:[82,57,34],grain?12:20,r)});
  tileData('wfloor',(x,y,r)=>{const seam=y%8===7||((x+(y>>3)*9)%32===0),g=hash3(x>>1,y>>2,434,SEED),knot=Math.hypot(x%37-18,y%23-11)<2.2;let c=knot?[118,81,48]:g>.83?[151,110,67]:g<.18?[202,165,111]:[180,140,91];return jit(seam?[91,65,42]:c,seam?8:17,r)});
  tileData('log_h',(x,y,r)=>jit((y%4===1)?[84,62,38]:[104,80,50],22,r));
  tileData('stake',(x,y,r)=>{const band=y>=20&&y<=28;if(band)return jit([196,170,110],20,r);return jit((x%10===0)?[70,50,32]:[96,70,44],20,r)});
  tileData('moss_top',(x,y,r)=>{const p=hash3(x>>2,y>>2,421,SEED);return jit(p>.7?[86,140,58]:[70,128,50],20,r)});
  tileData('tfloor',(x,y,r)=>{const m=x%8===0||y%8===0;const c=((x>>3)+(y>>3))%2;return m?jit([96,92,88],8,r):jit(c?[148,144,136]:[170,166,156],14,r)});
  const cl={red:[198,70,64],orange:[230,134,52],yellow:[232,204,70],green:[88,156,66],blue:[64,112,196],purple:[130,82,176],pink:[232,142,174],white:[236,236,232],black:[40,40,46]};
  for(const k in cl)tileData('cl_'+k,(x,y,r)=>jit((x+y)%4===0?cl[k].map(v=>v*.9):cl[k],16,r));
}
buildAtlas();
const tileUV=i=>{const tx=i%8,ty=(i/8)|0,e=.0018;return[tx/8+e,ty/8+e,(tx+1)/8-e,(ty+1)/8-e]};

/* ===================== LIGHT SOURCES ===================== */
const lights=new Map();
function opqLight(b){return b&&B[b].opq}
function bfsLight(L){const R=L.r;const q=[[L.x,L.y,L.z,R]];let h=0;
  const seen=new Map();seen.set(IDX(L.x,L.y,L.z),R);
  while(h<q.length){const[x,y,z,v]=q[h++];const i=IDX(x,y,z);if(blight[i]<v)blight[i]=v;if(v<=1)continue;
    for(let d=0;d<6;d++){const nx=x+(d===0)-(d===1),ny=y+(d===2)-(d===3),nz=z+(d===4)-(d===5);
      if(!inB(nx,ny,nz))continue;const ni=IDX(nx,ny,nz);const nb=world[ni];
      if(nb&&opqLight(nb))continue;if((seen.get(ni)||0)>=v-1)continue;seen.set(ni,v-1);q.push([nx,ny,nz,v-1])}}}
const dirtyChunks=new Set();
function markBox(x0,y0,z0,x1,y1,z1){for(let cx=Math.max(0,x0>>4);cx<=Math.min(NCX-1,x1>>4);cx++)for(let cz=Math.max(0,z0>>4);cz<=Math.min(NCZ-1,z1>>4);cz++)dirtyChunks.add(cx+cz*NCX)}
function relight(cx,cy,cz,R){const x0=Math.max(0,cx-R),x1=Math.min(SX-1,cx+R),y0=Math.max(0,cy-R),y1=Math.min(SY-1,cy+R),z0=Math.max(0,cz-R),z1=Math.min(SZ-1,cz+R);
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const b=IDX(x0,y,z);blight.fill(0,b,b+(x1-x0+1))}
  for(const L of lights.values()){if(Math.abs(L.x-cx)<=R+L.r&&Math.abs(L.y-cy)<=R+L.r&&Math.abs(L.z-cz)<=R+L.r)bfsLight(L)}
  markBox(x0,y0,z0,x1,y1,z1)}
function lightNear(x,y,z){let near=false;for(const L of lights.values()){if(Math.abs(L.x-x)<=L.r+1&&Math.abs(L.y-y)<=L.r+1&&Math.abs(L.z-z)<=L.r+1){near=true;break}}return near}

/* ===================== COLUMN SKY DATA ===================== */
function recalcCol(x,z){let to=-1,ta=-1;for(let y=SY-1;y>=0;y--){const b=world[IDX(x,y,z)];if(!b||b===WATER)continue;if(ta<0)ta=y;if(B[b].opq&&!B[b].leaf){to=y;break}}
  topOpq[x+z*SX]=to;topAny[x+z*SX]=ta}
function sunFrac(x,y,z){if(x<0||x>=SX||z<0||z>=SZ)return 1;const i=x+z*SX;if(y>topAny[i])return 1;if(y>topOpq[i])return .62;return 0}

/* ===================== EDITS / PERSISTENCE ===================== */
const edits=new Map();
function setBlock(x,y,z,b,record){if(!inB(x,y,z))return false;const i=IDX(x,y,z);const old=world[i];if(old===b)return false;
  world[i]=b;treeTrunkCells.delete(i);if(record!==false)edits.set(i,b);worldVer++;
  recalcCol(x,z);
  const od=B[old],nd=B[b];if(od.farm!==undefined)farmCells.delete(i);if(nd.farm!==undefined)farmCells.add(i);
  markBox(x-1,y-1,z-1,x+1,y+1,z+1);
  const key=i;
  if(od.emit&&lights.has(key)){const L=lights.get(key);lights.delete(key);relight(L.x,L.y,L.z,L.r)}
  if(nd.emit){const L={x,y,z,r:nd.emit};lights.set(key,L);relight(x,y,z,L.r)}
  else if(lightNear(x,y,z)){relight(x,y,z,10)}
  return true}

/* ===================== WORLD GENERATION ===================== */
const spawn={x:SX/2,y:30,z:SZ/2};
function heightAt(x,z){const dx=(x-SX/2+.5)/(SX/2),dz=(z-SZ/2+.5)/(SZ/2);
  let d=Math.sqrt(dx*dx+dz*dz);d+=(fbm2(x*.035,z*.035,SEED+5,3)-.5)*.42;
  const isl=smooth(.98,.42,d);const n=fbm2(x*.03,z*.03,SEED,4),n2=fbm2(x*.08+40,z*.08,SEED+3,2);
  /* v33: the bigger island gets a mountain spine and a few inland lakes, kept away from the landing spot */
  const core=1-smooth(.18,.62,d);const mt=SX>128?Math.max(0,fbm2(x*.011+7,z*.011,SEED+51,3)-.5)*2*core:0;
  const ctr=Math.hypot(x-SX/2,z-SZ/2);const lk=SX>128&&ctr>26?Math.max(0,.34-fbm2(x*.021+3,z*.021,SEED+61,2))*core*46:0;
  return worldShape(x,z,Math.round(SEA-5+isl*(7+n*13+n2*4)+mt*mt*24-lk),d,isl)}
function generate(seed){
  SEED=seed|0;world.fill(0);treeCanopies.length=0;treeSaplings.length=0;saplingCellSet.clear();treeTrunkCells.clear();blight.fill(0);lights.clear();edits.clear();terrainOverrides.clear();
  const H=new Int16Array(SX*SZ),rawH=new Int16Array(SX*SZ);
  // Build a continuous, gently rolling height field first, then fill voxels beneath it.
  // Two restrained smoothing passes remove isolated one-cell spikes while retaining broad hills.
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++)rawH[x+z*SX]=clamp(heightAt(x,z),3,SY-12);
  let src=rawH;
  for(let pass=0;pass<2;pass++){
    const dst=new Int16Array(SX*SZ);
    for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){
      const i=x+z*SX,c=src[i];let sum=c*4,weight=4;
      for(const [dx,dz,w] of [[-1,0,2],[1,0,2],[0,-1,2],[0,1,2],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]]){
        const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=SX||nz>=SZ)continue;sum+=src[nx+nz*SX]*w;weight+=w;
      }
      const avg=sum/weight;dst[i]=clamp(Math.round(c*.58+avg*.42),3,SY-12);
    }
    src=dst;
  }
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){
    const h=H[x+z*SX]=src[x+z*SX];terrainHeights[x+z*SX]=h;
    for(let y=0;y<=h;y++){let b=STONE;
      if(y===h){b=h<=SEA+1?SAND:GRASS;if(h<=SEA-3&&hash3(x,z,0,SEED)<.5)b=DIRT}
      else if(y>h-4){b=h<=SEA+1?SAND:DIRT}
      else if(y>=2){ // caves and ores stay safely below the sealed surface
        const a=vn3(x*.055,y*.075,z*.055,SEED+21),c=vn3(x*.055+9,y*.075,z*.055,SEED+22);
        if(Math.abs(a-.5)<.055&&Math.abs(c-.5)<.055&&y<h-3){b=AIR}
        else if(vn3(x*.22,y*.22,z*.22,SEED+31)>.80)b=BID.coal_ore;
        else if(y<SEA&&vn3(x*.2,y*.2,z*.2,SEED+41)>.84)b=BID.iron_ore}
      world[IDX(x,y,z)]=b}
    for(let y=h+1;y<=SEA;y++)world[IDX(x,y,z)]=WATER}
  // Deliberate surface sinkholes have been removed: caves remain underground, sealed by terrain.
  // trees & bushes
  const occ=new Uint8Array(SX*SZ);
  for(let z=4;z<SZ-4;z++)for(let x=4;x<SX-4;x++){
    const h=H[x+z*SX];const top=world[IDX(x,h,z)];if(top!==GRASS)continue;
    const fo=fbm2(x*.045+99,z*.045,SEED+8,3);
    const p=.006+.26*Math.max(0,fo-.34);
    if(hash3(x,z,5,SEED)<p){
      let ok=true;{const R=fo>.6?1:2;for(let dz=-R;dz<=R&&ok;dz++)for(let dx=-R;dx<=R;dx++)if(occ[(x+dx)+(z+dz)*SX]){ok=false;break}}
      if(!ok)continue;occ[x+z*SX]=1;
      const pine=fo>.56;const th=pine?6+((hash3(x,z,6,SEED)*4)|0):4+((hash3(x,z,6,SEED)*3)|0);
      if(h+th+3>=SY)continue;
      treeCanopies.push({x:x+.5,y:h,z:z+.5,h:th,pine,seed:hash3(x,z,7,SEED)});
      for(let y=1;y<=th;y++){world[IDX(x,h+y,z)]=LOG;treeTrunkCells.add(IDX(x,h+y,z));}
      if(pine){for(let y=3;y<=th+1;y++){const k=th+1-y;const r=k===0?0:(k%2===1?1:2);for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)+Math.abs(dz)>r+(r>1?1:0))continue;const i=IDX(x+dx,h+y,z+dz);if(!world[i])world[i]=LEAVES}}}
      else{for(let y=th-2;y<=th+1;y++){const r=y>=th?1:2;for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&hash3(x+dx,y,z+dz,SEED)<.6)continue;const i=IDX(x+dx,h+y,z+dz);if(!world[i])world[i]=LEAVES}}}
    }else if(h>SEA+1&&hash3(x,z,9,SEED)<.0035+.006*Math.max(0,fo-.5)){world[IDX(x,h+1,z)]=BID.bush}
  }
  // spawn search: flat grassy area near the middle
  let best=null,bs=1e9;
  for(let r=0;r<44&&!best;r+=2)for(let a=0;a<16;a++){const x=(SX/2+Math.cos(a*Math.PI/8)*r)|0,z=(SZ/2+Math.sin(a*Math.PI/8)*r)|0;
    if(x<12||z<12||x>SX-12||z>SZ-12)continue;let mn=99,mx=-99;for(let dz=-5;dz<=5;dz+=2)for(let dx=-7;dx<=7;dx+=2){const h=H[(x+dx)+(z+dz)*SX];mn=Math.min(mn,h);mx=Math.max(mx,h)}
    const h0=H[x+z*SX];if(mn>SEA+3&&mx-mn<=3&&h0<SEA+12){const sc=mx-mn+r*.05;if(sc<bs){bs=sc;best=[x,z,h0]}}}
  if(!best)best=[SX/2|0,SZ/2|0,H[(SX/2|0)+(SZ/2|0)*SX]];
  farmCells.clear();buildRuins(best[0],best[1],best[2],H);scatterRuins(H);
  // Flattening the starting clearing can replace tree trunks with ground or masonry.
  // Retired trunk markers must not hide those replacement blocks from the terrain mesh.
  for(const i of treeTrunkCells)if(world[i]!==LOG)treeTrunkCells.delete(i);
  // pass: column data + lights
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++)recalcCol(x,z);
}
function buildRuins(cx,cz,gy,H){
  const X0=cx-13,X1=cx+17,Z0=cz-9,Z1=cz+19,RING=5;
  for(let z=Z0-RING;z<=Z1+RING;z++)for(let x=X0-RING;x<=X1+RING;x++){
    if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
    const dx=Math.max(X0-x,0,x-X1),dz=Math.max(Z0-z,0,z-Z1),dd=Math.max(dx,dz);const h0=H[x+z*SX];let hn=gy;
    if(dd>0)hn=Math.round(lerp(gy,h0,smooth(0,RING+1,dd)));
    for(let y=hn+1;y<=Math.min(SY-1,Math.max(h0,hn)+14);y++)world[IDX(x,y,z)]=AIR;
    for(let y=0;y<=hn;y++){const i=IDX(x,y,z);if(y===hn)world[i]=GRASS;else if(y>h0||!world[i]||world[i]===WATER)world[i]=DIRT}
    H[x+z*SX]=hn;terrainHeights[x+z*SX]=hn}
  // a fresh clearing. The supply crate that lay here as a block is gone (30 Dec 2026): its supplies are in the ship's cask, 055zzzzzzzzf
  spawn.x=cx+.5;spawn.z=cz+8.5;spawn.y=gy+1.01;spawn.crateX=cx;spawn.crateZ=cz;spawn.gy=gy;spawn.cx=cx;spawn.cz=cz;spawn.hallX=cx+5;spawn.hallZ=cz+10}
function scatterRuins(H){
  let made=0;for(let k=0;k<40&&made<5;k++){const x=(10+hash3(k,31,1,SEED)*(SX-26))|0,z=(10+hash3(k,32,1,SEED)*(SZ-26))|0;
    if(Math.hypot(x-spawn.cx,z-spawn.cz)<34)continue;const h=H[x+z*SX];if(h<SEA+3||world[IDX(x,h,z)]!==GRASS)continue;
    let ok=true;for(let dz=0;dz<5&&ok;dz++)for(let dx=0;dx<5;dx++){const hh=H[(x+dx)+(z+dz)*SX];if(Math.abs(hh-h)>1||world[IDX(x+dx,hh+1,z+dz)]){ok=false;break}}
    if(!ok)continue;made++;
    for(let dx=0;dx<5;dx++)for(let dz=0;dz<5;dz++){if(dx!==0&&dz!==0)continue;const hh=1+((hash3(x+dx,z+dz,7,SEED)*3)|0);for(let y=1;y<=hh;y++)world[IDX(x+dx,h+y,z+dz)]=hash3(x+dx,y,z+dz,SEED)<.25?BID.cobble:BID.stone_brick}
    world[IDX(x+2,h+1,z+2)]=BID.cobble;world[IDX(x+3,h+1,z+2)]=BID.bush}}
function applyEdits(list){for(let k=0;k<list.length;k+=2){const i=list[k],b=list[k+1];world[i]=b;treeTrunkCells.delete(i);edits.set(i,b)}
  lights.clear();blight.fill(0);
  for(let i=0;i<world.length;i++){const b=world[i];if(b&&B[b].emit){const y=(i/(SX*SZ))|0,r=i-y*SX*SZ,z=(r/SX)|0,x=r-z*SX;lights.set(i,{x,y,z,r:B[b].emit})}}
  for(const L of lights.values())bfsLight(L);
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++)recalcCol(x,z);rescanSpecial()}
function rescanSpecial(){farmCells.clear();for(let i=0;i<world.length;i++){const b=world[i];if(b&&B[b].farm!==undefined)farmCells.add(i)}}
function initLightsFromWorld(){lights.clear();blight.fill(0);for(let i=0;i<world.length;i++){const b=world[i];if(b&&B[b].emit){const y=(i/(SX*SZ))|0,r=i-y*SX*SZ,z=(r/SX)|0,x=r-z*SX;lights.set(i,{x,y,z,r:B[b].emit})}}for(const L of lights.values())bfsLight(L)}

/* ===================== MESHER ===================== */
const FACES=[
 {n:[1,0,0],c:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],s:.78,k:2},
 {n:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],s:.78,k:2},
 {n:[0,1,0],c:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],s:1,k:0},
 {n:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],s:.55,k:1},
 {n:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],s:.88,k:2},
 {n:[0,0,-1],c:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],s:.88,k:2}];
FACES.forEach(f=>{const ax=f.n[0]?0:f.n[1]?1:2;const o=[0,1,2].filter(a=>a!==ax);f.a1=o[0];f.a2=o[1]});
const UVC=[[0,1],[1,1],[1,0],[0,0]];
/* does this corner of the water touch land? The foam runs from the corners on the shore and fades out to sea. It used to be
   painted block by block, so the shallows were pale squares with hard edges (fix, 23 Dec) */
function shoreAt16(cx,y,cz){for(let x=cx-1;x<=cx;x++)for(let z=cz-1;z<=cz;z++){const a=get(x,y,z),b=get(x,y+1,z);if((a&&a!==WATER)||(b&&b!==WATER))return true}return false}
const AOF=[.5,.68,.84,1];
const aoOpq=(x,y,z)=>{if(!inB(x,y,z))return 0;const b=world[IDX(x,y,z)];return b&&B[b].ao?1:0};
function aoAt(x,y,z,F,c){
  const s1=c[F.a1]?1:-1,s2=c[F.a2]?1:-1;const bx=x+F.n[0],by=y+F.n[1],bz=z+F.n[2];
  let x1=bx,y1=by,z1=bz,x2=bx,y2=by,z2=bz;
  if(F.a1===0)x1+=s1;else if(F.a1===1)y1+=s1;else z1+=s1;
  if(F.a2===0)x2+=s2;else if(F.a2===1)y2+=s2;else z2+=s2;
  const o1=aoOpq(x1,y1,z1),o2=aoOpq(x2,y2,z2);if(o1&&o2)return 0;
  const oc=aoOpq(x1+x2-bx,y1+y2-by,z1+z2-bz);return 3-(o1+o2+oc)}
const harvestedStones=new Set();
const chunks=[];for(let i=0;i<NCX*NCZ;i++)chunks.push({cx:i%NCX,cz:(i/NCX)|0,op:null,wt:null,vg:null,rocks:[null,null,null],flowers:[null,null,null],built:false});
// Blend neighboring natural-ground heights into shared corner vertices. The voxel grid
// still drives collisions and construction, while the rendered surface gets gentler slopes.


function meshChunk(c){
  const x0=c.cx*CH,z0=c.cz*CH;const V=[],I=[],WV=[],WI=[],EV=[],EI=[],RV=[[],[],[]],RI=[[],[],[]],FV=[[],[],[]],FI=[[],[],[]];let nv=0,wn=0,en=0;
  // Small faceted stones soften the transition between grassy ground, beaches, and exposed rock.
  // They are decorative world-space meshes: no collision, no harvesting, and deterministic per seed.
  const addRock=(cx,cy,cz,rx,ry,rz,kind,rot)=>{const crownV=fieldV[(rot*97|0)%3],v=RV[kind],ix=RI[kind],cs=Math.cos(rot),sn=Math.sin(rot),base=v.length/6;
    for(let i=0;i<crownV.length;i+=6){const px=crownV[i],py=crownV[i+1],pz=crownV[i+2],nx=crownV[i+3],ny=crownV[i+4],nz=crownV[i+5];
      const rnx=nx*cs-nz*sn,rnz=nx*sn+nz*cs,nl=Math.hypot(rnx,ny,rnz)||1;v.push(cx+(px*rx*cs-pz*rz*sn),cy+py*ry,cz+(px*rx*sn+pz*rz*cs),rnx/nl,ny/nl,rnz/nl);ix.push(base+(i/6));}};
  for(let y=0;y<SY;y++)for(let z=z0;z<z0+CH;z++)for(let x=x0;x<x0+CH;x++){
    const b=world[IDX(x,y,z)];if(!b||b===LEAVES||(b===BID.bush&&!skipBushLump)||(b===LOG&&treeTrunkCells.has(IDX(x,y,z)))||saplingCellSet.has(IDX(x,y,z))||(skinCells&&skinCells.has(IDX(x,y,z))))continue;const d=B[b];
    if((b===GRASS||b===SAND||b===STONE)&&terrainHeights[x+z*SX]===y&&!roadT[x+z*SX]&&!rfBand(x,z)){
      const rockRoll=hash3(x,z,211,SEED),threshold=b===GRASS?.985:b===SAND?.982:.972;
      if(rockRoll>threshold&&!harvestedStones.has(x+z*SX)&&!(HH.herShore16&&HH.herShore16.swept(x+.5,z+.5,b))){const rx=.13+hash3(x,z,213,SEED)*.15,ry=.09+hash3(x,z,215,SEED)*.105,rz=.13+hash3(x,z,217,SEED)*.16;
        const px=x+.2+hash3(x,z,219,SEED)*.6,pz=z+.2+hash3(x,z,221,SEED)*.6;
        /* claude1 31 Dec 2026: on the ground where it lies, not at the mean height of its square metre (on a slope it hung up to half a metre in the air), and as deep in the slope as its low side needs */
        const n00=naturalCornerY(x,z,y+1),n10=naturalCornerY(x+1,z,y+1),n01=naturalCornerY(x,z+1,y+1),n11=naturalCornerY(x+1,z+1,y+1),fu=px-x,fv=pz-z,up=fu+fv<=1,gu=up?n10-n00:n11-n01,gv=up?n01-n00:n11-n10;
        const ground=(up?n00+gu*fu+gv*fv:n11-gu*(1-fu)-gv*(1-fv))+.015-Math.min(ry*1.1,Math.hypot(gu,gv)*Math.max(rx,rz)*.7);
        const kind=Math.min(2,(hash3(x,z,223,SEED)*3)|0);addRock(px,ground+ry*.58,pz,rx,ry,rz,kind,hash3(x,z,225,SEED)*Math.PI);}}
    /* 1.13.1: the old flat grass triangles and flat flowers are gone; grass is the ground shader, the swaying tufts and the wildflowers (031, 055zc) */
    if(b===WATER){
      for(let f=0;f<6;f++){const F=FACES[f];const nx=x+F.n[0],ny=y+F.n[1],nz=z+F.n[2];if(ny<0)continue;const nb=get(nx,ny,nz);
        if(nb===WATER)continue;if(nb&&!B[nb].trans)continue;if(nx<0||nz<0||nx>=SX||nz>=SZ)continue;
        const above=get(x,y+1,z)===WATER;const top=above?1:.88,open=F.n[1]===1&&!above;
        const sf=sunFrac(nx,ny,nz),bl=inB(nx,ny,nz)?blight[IDX(nx,ny,nz)]/10:0;
        const uv=tileUV(T.water);
        for(let k=0;k<4;k++){const q=F.c[k];const py=q[1]?top:0;
          WV.push(x+q[0],y+py,z+q[2],UVC[k][0]?uv[2]:uv[0],UVC[k][1]?uv[3]:uv[1],sf,bl,F.s+(open&&shoreAt16(x+q[0],y,z+q[2])?2:0))}
        WI.push(wn,wn+1,wn+2,wn,wn+2,wn+3);wn+=4}
      continue}
    for(let f=0;f<6;f++){const F=FACES[f];const nx=x+F.n[0],ny=y+F.n[1],nz=z+F.n[2];if(ny<0)continue;
      const nb=get(nx,ny,nz);if(nb&&!(skinCells&&skinCells.has(IDX(nx,ny,nz)))){const nd=B[nb];if(!(nd.trans&&nb!==b)&&!treeTrunkCells.has(IDX(nx,ny,nz))&&!saplingCellSet.has(IDX(nx,ny,nz)))continue}
      if(F.n[1]===0&&(nx<0||nz<0||nx>=SX||nz>=SZ))continue;if((!nb||nb===WATER)&&F.n[1]===0&&natSkip(x,y,z,nx,nz))continue;
      if(!nb&&F.n[1]===0&&(b===GRASS||b===SAND||b===STONE||b===DIRT)&&!roadT[x+z*SX]&&nx>=0&&nz>=0&&nx<SX&&nz<SZ&&!roadT[nx+nz*SX]){const h=terrainHeights[x+z*SX],h2=terrainHeights[nx+nz*SX];if(y<=h&&y>h2&&h-h2<=2)continue}
      const tk=!!nb&&treeTrunkCells.has(IDX(nx,ny,nz));const em=d.emit>0;const sf=em?1:tk?Math.max(sunFrac(nx+1,ny,nz),sunFrac(nx-1,ny,nz),sunFrac(nx,ny,nz+1),sunFrac(nx,ny,nz-1)):sunFrac(nx,ny,nz);const bl=em?1:(inB(nx,ny,nz)?blight[IDX(nx,ny,nz)]/10:0);
      let ti=d.t[F.k];if(d.axis){const fa=F.n[0]?0:(F.n[2]?2:1);const ax=d.axis==='x'?0:2;ti=fa===ax?d.t[0]:(d.axis==='z'&&fa===1?T.log_side:T.log_h)}else if(b===GRASS&&F.k===0&&vn2(x*.07,z*.07,SEED+55)>.6)ti=T.moss_top;
      const uv=tileUV(ti);const ao=[1,1,1,1];
      if(d.ao&&!tk){for(let k=0;k<4;k++)ao[k]=aoAt(x,y,z,F,F.c[k])}
      let nslp=0;const natT=F.n[1]===1&&natTop(b,x,y,z);let nsh=1;if(natT){const h00=naturalCornerY(x,z,y+1),h10=naturalCornerY(x+1,z,y+1),h01=naturalCornerY(x,z+1,y+1),h11=naturalCornerY(x+1,z+1,y+1);const gx=(h10+h11-h00-h01)*.5,gz=(h01+h11-h00-h10)*.5;nsh=Math.max(.55,Math.min(1.06,(1-gx*.42-gz*.3)/Math.hypot(gx,1,gz)));nslp=Math.min(1,Math.hypot(gx,gz)*.9)}
      for(let k=0;k<4;k++){const q=F.c[k];let py=y+q[1];if(F.n[1]===1&&q[1]===1&&roadT[x+z*SX]&&terrainHeights[x+z*SX]===y)py-=.14;if(q[1]===1&&(natTop(b,x,y,z)||(b===GRASS||b===SAND||b===STONE||b===DIRT)&&terrainHeights[x+z*SX]===y))py=naturalCornerY(x+q[0],z+q[2],py);V.push(x+q[0],py,z+q[2],natT?-1-(b===GRASS?0:b===SAND?1:b===DIRT||b===BID.path?3:2):UVC[k][0]?uv[2]:uv[0],natT?gEnc(x+q[0],z+q[2],nslp,0):UVC[k][1]?uv[3]:uv[1],natT?vSun(x+q[0],z+q[2],sf):sf,natT?vBl(x+q[0],z+q[2],bl):bl,em?1:natT?F.s*vShade(x+q[0],z+q[2])*(d.ao?.9+.1*AOF[ao[k]]:1):F.s*AOF[d.ao?ao[k]:3])}
      if(!natT&&ao[0]+ao[2]<ao[1]+ao[3])I.push(nv+1,nv+2,nv+3,nv+1,nv+3,nv);else I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);
      nv+=4}
  }
  return{V,I,WV,WI,EV,EI,RV,RI,FV,FI}}

/* ===================== GL SETUP ===================== */
const cv=$('#gl');
/* Codex 1.3.1: avoid a multisampled render target on memory-limited iOS devices. */
const iosGpu131=/iPhone|iPad|iPod/i.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
/* 1.14.11: a phone's graphics memory is small. The supplied character models (Álvaro, Cheto, Mantecas, Sofia, Lolo) carry
   2048-pixel maps, about 22 MB of graphics memory each once uploaded; on an iPhone they are drawn at most 1024 pixels
   (a quarter of that). Pass the loaded image; the result goes straight to texImage2D. */
function texFit1411(im,max=1024){try{if(!iosGpu131||!(im.width>max||im.height>max))return im;const c=document.createElement('canvas');c.width=Math.min(max,im.width);c.height=Math.min(max,im.height);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;}catch(_){return im;}}
const glOptions131={antialias:!iosGpu131,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false};
let gl=cv.getContext('webgl',glOptions131)||cv.getContext('experimental-webgl',glOptions131);
if(!gl){$('#wglfail').style.display='grid';throw new Error('no webgl')}
GLMEM16.install(gl);SHADE16.start(gl);   /* 000-a: the page remembers the graphics state, so asking for it never waits for the chip */
const u32=gl.getExtension('OES_element_index_uint');
function mkProg(vs,fs){const warm16=SHADE16.take(vs,fs);if(warm16)return warm16;const t16=performance.now();const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
  const na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);const at={};for(let i=0;i<na;i++){const a=gl.getActiveAttrib(p,i);at[a.name]=gl.getAttribLocation(p,a.name)}
  SHADE16.note(vs,fs,performance.now()-t16);return{p,u,a:at}}
const FOGF=`
uniform vec3 uFogCol;uniform float uFogNear,uFogFar,uSat,uShd;uniform vec4 uLk;
vec3 post(vec3 c,float dist){c*=1.-uShd;float g=dot(c,vec3(.3,.59,.11));float n=uLk.x,k=uLk.y;if(uLk.z>.5){c=mix(vec3(g),c,uSat*.72);c*=vec3(.965,.975,1.015);float L=dot(c,vec3(.3,.59,.11));c+=vec3(-.02,-.005,.024)*(1.-smoothstep(0.,.42,L))+vec3(.026,.015,-.012)*smoothstep(.45,1.,L);c=clamp(c,0.,1.);c*=1.05;}else{float d=1.-n;float leaf=smoothstep(.02,.25,c.g-max(c.r,c.b));
 c=mix(c,vec3(g)*vec3(.86,1.04,.94),leaf*.33);
 c+=vec3(.016,.026,.036)*(1.-smoothstep(.01,.32,g))*(.72+.28*n);
 float orn=smoothstep(.12,.42,c.r-c.b)*step(c.b,c.g)*step(c.g,c.r);float sh0=1.-smoothstep(.03,.5,g);c=mix(vec3(g),c,uSat*(.96-.29*k*d-.34*n*sh0)*(1.-.26*orn*d)+.12*n*(1.-sh0));c*=mix(vec3(1.03,1.,.95),vec3(1.035,.985,.82),k*d);float sh=1.-smoothstep(.03,.5,g);vec3 moon=mix(vec3(.83,.94,1.18),vec3(.77,.96,1.04),k*.85);c*=mix(vec3(1.),mix(vec3(1.),moon,.3+.7*sh),n);c+=vec3(.012,.02,.045)*n*sh*(1.-k*.65);c*=1.-n*(.16*k+.2*uLk.w);c=clamp(c,0.,1.);c*=mix(1.1,1.06,n);/* by moonlight the eye hardly sees colour: people, cloth and the hand go as grey as the stones beside them, not blue */c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(.86,.97,1.22),.8*n*step(.01,dist)*smoothstep(.01,.1,c.b-max(c.r,c.g)));}c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=mix(c,c*c*(3.-2.*c),.2)*.95;float f=clamp((dist-uFogNear)/(uFogFar-uFogNear),0.,1.);vec3 fc=uLk.z>.5?mix(vec3(dot(uFogCol,vec3(.3,.59,.11))),uFogCol,.5)*.86:uFogCol;return mix(c,fc,f*f*(3.-2.*f));}`;
const progT=mkProg(`attribute vec3 aPos;attribute vec2 aUV;attribute vec3 aL;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vUV;varying vec3 vL;varying float vD;varying highp vec3 vP;varying vec4 vG;
void main(){vG=vec4(0.);if(aUV.x<-.5){float e=floor(aUV.y/4.);float r=aUV.y-e*4.;float sk=step(1.5,r);float fq=floor(e/8.);vG=vec4(clamp(r-2.*sk,0.,1.),(e-fq*8.)/7.,fq/7.,sk);}vUV=aUV;vL=aL;vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform sampler2D uTex;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uAlpha,uCut;uniform vec4 uClip;varying vec2 vUV;varying vec3 vL;varying float vD;varying highp vec3 vP;varying vec4 vG;${FOGF}
uniform float uT;uniform vec4 uGR;uniform vec3 uCamF;uniform float uDbgP;uniform float uLush;uniform sampler2D uShM;uniform float uShOn,uShW;
/* worn earth paths (055zzv WORN16, Jessie's photo 16 Dec: a bare earth track, fine sandy earth down the middle and
   coarse gravel crumbling out at its edges; no ruts, no lines). A top-down wear map: r = how near a path's middle (the
   union of every path, so crossings merge like trodden ground) */
uniform sampler2D uPathM;uniform float uPathOn;uniform highp float uPathW;
float ph16(highp vec2 q){q=mod(q,289.);return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float pn16(highp vec2 x){highp vec2 i=floor(x);vec2 f=fract(x);f=f*f*(3.-2.*f);return mix(mix(ph16(i),ph16(i+vec2(1.,0.)),f.x),mix(ph16(i+vec2(0.,1.)),ph16(i+vec2(1.,1.)),f.x),f.y);}
float pb16(highp vec2 w,float k,float dens,float sz){highp vec2 g=w*k;vec2 cl=floor(g),f=fract(g)-.5;float on=step(1.-dens,ph16(cl+7.));vec2 o=(vec2(ph16(cl+3.),ph16(cl+5.))-.5)*.5;return on*(1.-smoothstep(sz*.6,sz,length(f-o)))*(.55+.45*ph16(cl+1.));}
float wornGate16=1.;vec3 worn16(vec3 c,float wet){vec4 m=texture2D(uPathM,vP.xz*uPathW);if(uPathOn>4.5)return vec3(vL.z*.6);if(uPathOn>3.5)return vec3(vL.x*.6);if(uPathOn>2.5)return vec3(1.,0.,1.);if(uPathOn>1.5)return vec3(m.r,m.a*.5,0.);if(m.r<.004)return c;highp vec2 w=vP.xz;
float e1=pn16(w*.7),e2=pn16(w*2.6+7.1),e3=pn16(w*9.3+3.3);float d=(1.-m.r)*1.6;float edge=d+(e1-.5)*.4+(e2-.5)*.28+(e3-.5)*.1;
float cov=1.-smoothstep(.86,1.1,edge);
vec3 soil=mix(vec3(.44,.315,.208),vec3(.295,.223,.18),e1);
float grit=pn16(w*41.);soil*=.8+.24*e3+.15*grit;
soil=mix(soil,vec3(.115,.108,.105),smoothstep(.64,.86,e2)*(.25+wet*.33));
soil+=vec3(.09,.077,.055)*smoothstep(.76,.96,grit)*(1.-wet);soil=mix(soil,vec3(.55,.45,.32),smoothstep(.55,.9,e2)*.25*(1.-wet));
float band=smoothstep(.72,.95,edge)*(1.-smoothstep(1.02,1.2,edge));soil=mix(soil,vec3(.4,.32,.22)*(.9+.2*e2),band*.22);
float pb=max(pb16(w,5.,.04+.16*band,.3),pb16(w,11.,.03+.14*band,.26)*.7);vec3 stone=mix(vec3(.4,.37,.33),vec3(.42,.3,.22),ph16(floor(w*5.)+9.));
soil=mix(soil,stone*(.85+.3*e3),pb*.6);
float loose=pb16(w,6.5,.22,.3)*smoothstep(.9,1.1,edge)*(1.-smoothstep(1.2,1.5,edge));
float pud=wet*smoothstep(.66,.84,1.-e1)*(1.-band);soil=mix(soil,soil*.62,wet*.5);soil=mix(soil,vec3(.13,.11,.09),pud*.6);
c=mix(c,c*vec3(1.04,.97,.88),(1.-smoothstep(1.,1.3,edge))*.18);c=mix(c,stone*.85,loose*.35);return mix(c,soil,cov);}
vec3 ground(vec3 p,vec2 u){float k=-u.x-1.;float sl=vG.x,wet=vG.y,fert=vG.z,sk=vG.w;float hh=p.y-float(${SEA});if(sk>.5){p=vec3(p.x+p.z*.6,p.y,p.y*1.4+p.z*.4);}
float n1=sin(p.x*.093+sin(p.z*.061)*2.3)*sin(p.z*.087+sin(p.x*.049)*1.9);float n2=sin(p.x*.31+p.z*.17+sin(p.z*.23)*1.4)*sin(p.z*.29-p.x*.13);float n3=sin(p.x*1.7+sin(p.z*1.3))*sin(p.z*1.9+sin(p.x*1.1));float n4=sin(p.x*.021+p.z*.017)*sin(p.z*.024-p.x*.011);
vec3 g=mix(vec3(.22,.27,.13),vec3(.31,.34,.17),.5+.5*n1);g=mix(g,vec3(.33,.31,.18),smoothstep(.2,.9,n4*.5+.5)*.5);g=mix(g,vec3(.27,.24,.15),smoothstep(.45,.85,n2*.5+.5)*.4);
vec3 dirt=vec3(.29,.24,.18),rock=vec3(.25,.255,.25),sand=vec3(.17,.16,.145),scree=vec3(.31,.3,.28),mud=vec3(.15,.12,.09),loam=vec3(.19,.24,.1);
g=mix(g,mix(loam,vec3(.24,.19,.12),smoothstep(.35,.85,n2*.5+.5)*.5),fert*.8);float st=smoothstep(9.,24.,hh+n4*4.)*(1.-.65*uLush);g=mix(g,mix(vec3(.3,.31,.24),scree,.35+.3*n2),st*.65);g=mix(g,g*vec3(1.02,1.24,.8)+vec3(.0,.022,0.),uLush*.85);
vec3 c=k<.5?g:k<1.5?mix(sand,dirt,.15+.15*n2):k<2.5?mix(mix(rock,rock*.8,.5+.5*n2),vec3(.42,.35,.26),smoothstep(.55,.95,n3*.5+.5)*smoothstep(-.2,.6,n2)*.55):mix(mix(dirt,vec3(.23,.19,.14),.5+.5*n2),loam*.9,fert*.5);
if(k<.5||k>2.5){float oc=uLush*smoothstep(.62,.9,n3*.5+.5)*smoothstep(.3,.55,sl);c=mix(c,mix(dirt,scree,st),smoothstep(.3+.32*uLush,.65+.22*uLush,sl+n2*.1));c=mix(c,mix(scree,rock,.5+.5*n3),max(smoothstep(.55+.27*uLush,.8+.15*uLush,sl),oc));c=mix(c,rock,smoothstep(.8+.1*uLush,.98+.02*uLush,sl));}if(k>1.5&&k<2.5)c=mix(c,g*.95,uLush*(1.-smoothstep(.25,.62,sl))*(.5+.4*smoothstep(.3,.7,n2*.5+.5)));
if(sk>.5){c*=.86+.14*smoothstep(.15,.85,fract(p.y*1.1+n2*.35));c=mix(c,c*vec3(.82,.84,.8),.5+.5*n3);}
if(uPathOn>.5&&sk<.5&&wornGate16>.5)c=worn16(c,wet);float wt=wet*(1.-.6*smoothstep(.6,1.,sl));c=mix(c,(k>.5&&k<1.5)?c*.6:mix(mud,c*.5,.3),wt*.85);
vec2 tq=p.xz*.37;vec2 tf=fract(tq);float tw=smoothstep(.0,.25,min(min(tf.x,1.-tf.x),min(tf.y,1.-tf.y)));float tx=mix(dot(texture2D(uTex,uGR.xy+fract(tq+.5)*uGR.zw).rgb,vec3(.333)),dot(texture2D(uTex,uGR.xy+tf*uGR.zw).rgb,vec3(.333)),tw);tx=mix(tx,.55,.35);c*=(.93+.07*n3)*(.84+.32*tx)*1.25;return c;}
uniform vec4 uDT,uGS;uniform highp vec4 uCanoeHull;uniform float uCanoeDry;
void main(){vec4 t=vUV.x<-.5?vec4(ground(vP,vUV),1.):texture2D(uTex,vUV);if(t.a<uCut)discard;if(vUV.x>-.5&&uDT.z>0.){vec2 da=(vUV-uDT.xy)/uDT.zw,gb=(vUV-uGS.xy)/uGS.zw;bool inD=da.x>=0.&&da.y>=0.&&da.x<=1.&&da.y<=1.,inG=gb.x>=0.&&gb.y>=0.&&gb.x<=1.&&gb.y<=1.;if(inD||inG){float r=sin(vP.x*2.7+vP.z*1.9)*sin(vP.z*3.1-vP.x*1.3+vP.y*2.);vec3 e=ground(vP,vec2(-4.,0.))*(.86+.08*r);e*=.92+.08*smoothstep(0.,1.,fract(vP.y)*.6+.4);if(inG){float lip=.2+.07*r+.05*sin(vP.x*9.+vP.z*7.);vec3 gr=ground(vP,vec2(-1.,0.));e=mix(gr*.9,e,smoothstep(lip-.04,lip+.05,fract(1.-vP.y+.0001)));}t.rgb=e;}}
if(uCut<.01&&vUV.x>-.5){if(uCanoeDry>.5){vec2 d=vP.xz-uCanoeHull.xy;vec2 q=vec2(d.x*uCanoeHull.z-d.y*uCanoeHull.w,d.x*uCanoeHull.w+d.y*uCanoeHull.z);float u=(3.7-q.y)/7.4;float width=max(.0,.68*pow(max(.0,sin(clamp(u,0.,1.)*3.141593)),.48)-.055);if(abs(q.y)<3.68&&abs(q.x)<width)discard;}float w=sin(vP.x*1.3+uT*1.1+sin(vP.z*.9+uT*.7))*sin(vP.z*1.1-uT*.9+sin(vP.x*.7+uT*.4));
// Break up parallel ripple bands. Filter small slopes before they alias
// in distant reflections, retaining the long swell and tide geometry.
float rippleFade=1.-smoothstep(8.,42.,vD);
float w2=sin(vP.x*3.1-uT*1.7+vP.z*2.3+1.4*w)*.5*rippleFade;
float crossSlope=sin(vP.z*5.2-vP.x*3.7+uT*2.45+w)*.032*rippleFade;
t.rgb=mix(t.rgb*vec3(.38,.63,.66),vec3(.39,.59,.61),.13+.085*w+.04*w2);
vec3 Vv=normalize(uCamF-vP);float frn=pow(1.-max(Vv.y,0.),2.5);t.rgb=mix(t.rgb,uSkyCol*(.55+.35*uSkyLevel)+vec3(.04),frn*.55);vec3 nw=normalize(vec3(w*.09+w2*.05-crossSlope,1.,w2*.09-w*.04+crossSlope));
vec3 Hh=normalize(Vv+normalize(vec3(.4,.8,-.45)));t.rgb+=vec3(1.,.95,.85)*pow(max(dot(nw,Hh),0.),110.)*.55*uSkyLevel;
float foam=clamp((vL.z-1.)*.5,0.,1.);foam*=foam*(3.-2.*foam);float fp=.5+.5*sin(vP.x*2.3+vP.z*1.9+uT*2.2)*sin(vP.z*2.7-uT*1.6);t.rgb=mix(t.rgb,vec3(.8,.85,.81),foam*(.19+.38*fp));}if(vP.y>uClip.w&&distance(vP.xz,uClip.xy)<uClip.z)discard;
float shv=uShOn>0.?texture2D(uShM,vP.xz*uShW).r*uShOn:0.;vec3 sky=uSkyCol*(vL.x*uSkyLevel)*(1.-shv);vec3 amb=vec3(.80,.88,1.)*uAmb*(1.-shv*.35);vec3 bl=vec3(1.,.74,.44)*(vL.y*vL.y*1.25);
vec3 lit=(max(sky,amb)+bl)*(uCut<.01&&vUV.x>-.5?min(vL.z,1.):vL.z>1.5?vL.z-2.:vL.z);vec3 c=post(t.rgb*lit,vD);gl_FragColor=vec4(c,t.a*uAlpha);if(uDbgP>.5)gl_FragColor=vec4(fract(vP.x/256.),fract(vP.z/256.),vP.y/64.,1.);}`);
const progE=mkProg(`attribute vec3 aPos;attribute vec3 aNor;uniform mat4 uVP,uModel;uniform vec3 uCam;uniform vec4 uSun;varying float vS,vD,vK;
void main(){vec4 wp=uModel*vec4(aPos,1.);gl_Position=uVP*wp;vec3 n=normalize((uModel*vec4(aNor,0.)).xyz);float sk=max(dot(n,uSun.xyz),0.);vK=sk*clamp(uSun.w,0.,1.);vS=mix(clamp(.72+.28*n.y+.06*n.x,.45,1.),clamp(.56+.16*n.y+.42*sk,.4,1.12),clamp(uSun.w,0.,1.));vD=length(wp.xyz-uCam);}`,
`precision mediump float;uniform vec4 uColor;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uSunF,uBL,uEmit;varying float vS,vD,vK;${FOGF}
void main(){vec3 lit=mix(vec3(.96,.98,1.03),vec3(1.05,1.,.9),vK)*(max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL)*vS;vec3 c=uEmit>.5?uColor.rgb:uColor.rgb*lit;gl_FragColor=vec4(post(c,vD),uColor.a);}`);
const progS=mkProg(`attribute vec2 aQ;uniform vec3 uF,uR,uU;uniform float uTan,uAsp;varying vec3 vDir;
void main(){vDir=uF+aQ.x*uR*uTan*uAsp+aQ.y*uU*uTan;gl_Position=vec4(aQ,1.,1.);}`,
`precision mediump float;uniform vec3 uTop,uHor;varying vec3 vDir;
void main(){float y=normalize(vDir).y;float k=smoothstep(-.02,.55,y);gl_FragColor=vec4(mix(uHor,uTop,k),1.);}`);
const progP=mkProg(`attribute vec3 aDir;uniform mat4 uVP;uniform float uSize;void main(){vec4 p=uVP*vec4(aDir,1.);gl_Position=p.xyww;gl_PointSize=uSize;}`,
`precision mediump float;uniform vec4 uCol;void main(){gl_FragColor=uCol;}`);

// geometry
// Beveled low-poly box geometry: keeps the game's proportions but softens the hard toy-block silhouette.
const cubeV=(()=>{const a=[],steps=3,half=.5,bevel=.105,inner=half-bevel;
  const faces=[
    {axis:0,sign:1,u:2,v:1},{axis:0,sign:-1,u:1,v:2},
    {axis:1,sign:1,u:0,v:2},{axis:1,sign:-1,u:2,v:0},
    {axis:2,sign:1,u:0,v:1},{axis:2,sign:-1,u:1,v:0}
  ];
  const rounded=(p)=>{const q=p.map(v=>clamp(v,-inner,inner)),d=p.map((v,i)=>v-q[i]),l=Math.hypot(...d)||1;return [q[0]+d[0]/l*bevel,q[1]+d[1]/l*bevel,q[2]+d[2]/l*bevel,d[0]/l,d[1]/l,d[2]/l]};
  for(const f of faces){for(let j=0;j<steps;j++)for(let i=0;i<steps;i++){
    const quad=[];for(const [u,v] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const p=[0,0,0];p[f.axis]=f.sign*half;p[f.u]=(u/steps-.5)*2*half;p[f.v]=(v/steps-.5)*2*half;quad.push(rounded(p))}
    for(const k of (f.axis<2?[0,2,1,0,3,2]:[0,1,2,0,2,3])){const q=quad[k];let nx=q[3],ny=q[4],nz=q[5];if(Math.hypot(nx,ny,nz)<.1){nx=f.axis===0?f.sign:0;ny=f.axis===1?f.sign:0;nz=f.axis===2?f.sign:0}a.push(q[0],q[1],q[2],nx,ny,nz)}
  }}return new Float32Array(a)})();
const cubeBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.bufferData(gl.ARRAY_BUFFER,cubeV,gl.STATIC_DRAW);
// Batched architectural trim for finished homes: window frames and a stone plinth.
// Geometry is baked in world space and rebuilt only when the world changes.
const houseTrimWoodBuf=gl.createBuffer(),houseTrimStoneBuf=gl.createBuffer();
let houseTrimVersion=-1,houseTrimWoodCount=0,houseTrimStoneCount=0;
function buildHouseTrim(){
  const wood=[],stone=[];
  const box=(out,cx,cy,cz,sx,sy,sz)=>{for(let i=0;i<cubeV.length;i+=6){out.push(cx+cubeV[i]*sx,cy+cubeV[i+1]*sy,cz+cubeV[i+2]*sz,cubeV[i+3],cubeV[i+4],cubeV[i+5])}};
  if(typeof lots!=='undefined')for(const lot of lots){
    if(lot.state!=='done'||lot.key!=='home'||houseSkinned(lot)||(lot.plan==='isl_round'||specialHouse1205(lot))/* v113 claudeA: round houses wear islMesh81, not a gable */)continue;
    const W=lot.W,D=lot.D,rot=lot.rot%2,fw=rot?D:W,fd=rot?W:D,cx=lot.x+fw*.5,cz=lot.z+fd*.5,y=lot.y;
    // Low stone plinth visually anchors plaster walls to the ground.
    box(stone,cx,y+.18,lot.z+.02,fw+.06,.34,.13);box(stone,cx,y+.18,lot.z+fd-.02,fw+.06,.34,.13);
    box(stone,lot.x+.02,y+.18,cz,.13,.34,fd+.06);box(stone,lot.x+fw-.02,y+.18,cz,.13,.34,fd+.06);
    // Frames follow the exact window locations used by finishHome(), including rotated lots.
    const wins=lot.level===1?[[0,2],[W-1,2],[2,0]]:lot.level===2?[[0,2],[0,4],[W-1,2],[W-1,4],[3,0]]:[[0,2],[0,4],[W-1,2],[W-1,4],[2,0],[6,0],[3,D-1],[5,D-1]];
    for(const [u,v] of wins){
      const [x,z]=lw(lot,u,v),cy=y+2.5;
      if(u===0||u===W-1){const px=x+(u===0?-.035:1.035),zc=z+.5;box(wood,px,cy,zc-.36,.095,.96,.095);box(wood,px,cy,zc+.36,.095,.96,.095);box(wood,px,y+2.06,zc,.095,.09,.82);box(wood,px,y+2.94,zc,.095,.09,.82)}
      else {const pz=z+(v===0?-.035:1.035),xc=x+.5;box(wood,xc-.36,cy,pz,.095,.96,.095);box(wood,xc+.36,cy,pz,.095,.96,.095);box(wood,xc,y+2.06,pz,.82,.09,.095);box(wood,xc,y+2.94,pz,.82,.09,.095)}
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,houseTrimWoodBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(wood),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,houseTrimStoneBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(stone),gl.STATIC_DRAW);
  houseTrimWoodCount=wood.length/6;houseTrimStoneCount=stone.length/6;houseTrimVersion=worldVer;
}

// Low-poly sphere used for rounded tree crowns, replacing cubic leaf silhouettes.
const crownV=(()=>{const a=[],rings=6,segs=9;const p=(r,t)=>[Math.sin(r)*Math.cos(t),Math.cos(r),Math.sin(r)*Math.sin(t)];for(let y=0;y<rings;y++){const r0=Math.PI*y/rings,r1=Math.PI*(y+1)/rings;for(let x=0;x<segs;x++){const t0=2*Math.PI*x/segs,t1=2*Math.PI*(x+1)/segs;const q=[p(r0,t0),p(r1,t0),p(r1,t1),p(r0,t0),p(r1,t1),p(r0,t1)];for(const v of q)a.push(v[0],v[1],v[2],v[0],v[1],v[2]);}}return new Float32Array(a)})();
/* 31 Dec 2026: the loose stones baked into the ground were this same smooth ball, like potatoes. Three broken pieces of basalt with exactly as many corners (055zzzzzzzs counts them): flat faces where it split, the edges a little worn */
const fieldV=[0,1,2].map(v=>{const h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7+v*74.7)*43758.5453;return q-Math.floor(q)},N=[],D=[],pw=v===2?9:16;for(let k=0;k<11;k++){const y=h(k,1)*2-1,a=h(k,2)*6.2832,r=Math.sqrt(1-y*y);N.push([r*Math.cos(a),y,r*Math.sin(a)]);D.push(.56+h(k,3)*.4)}
  const at=(x,y,z)=>{let q=1;for(let i=0;i<11;i++){const t=(x*N[i][0]+y*N[i][1]+z*N[i][2])/D[i];if(t>0)q+=Math.pow(t,pw)}return Math.pow(q,-1/pw)*1.16*(1+.05*Math.sin(x*7+v)*Math.sin(z*6+y*5))},V=new Float32Array(crownV);
  for(let i=0;i<V.length;i+=6){const m=at(V[i],V[i+1],V[i+2]);V[i]*=m;V[i+1]*=m;V[i+2]*=m}
  for(let i=0;i<V.length;i+=18){const u=[V[i+6]-V[i],V[i+7]-V[i+1],V[i+8]-V[i+2]],w=[V[i+12]-V[i],V[i+13]-V[i+1],V[i+14]-V[i+2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(n[0],n[1],n[2]);if(l<1e-7)continue;const s=n[0]*V[i]+n[1]*V[i+1]+n[2]*V[i+2]<0?-1:1;for(let k=0;k<18;k+=6)for(let j=0;j<3;j++)V[i+k+3+j]=V[i+k+3+j]*.35+n[j]/l*s*.65}
  return V});
const crownBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,crownBuf);gl.bufferData(gl.ARRAY_BUFFER,crownV,gl.STATIC_DRAW);
// A low-poly gable roof overlay gives automatically grown homes a continuous roof silhouette.
// The underlying roof blocks remain in the world for room validation, edits, and collision logic.
const gableRoofV=(()=>{const a=[];const tri=(p,q,r)=>{const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(const v of[p,q,r])a.push(v[0],v[1],v[2],nx,ny,nz)};
  const L=[-.5,0,-.5],R=[.5,0,-.5],P=[0,1,-.5],l=[-.5,0,.5],r=[.5,0,.5],p=[0,1,.5];
  tri(L,P,p);tri(L,p,l);tri(P,R,r);tri(P,r,p);tri(L,R,P);tri(l,p,r);return new Float32Array(a)})();
const gableRoofBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gableRoofBuf);gl.bufferData(gl.ARRAY_BUFFER,gableRoofV,gl.STATIC_DRAW);
// Tapered, subtly faceted tree trunks keep natural trees from reading as stacked cubes.
const trunkV=(()=>{const a=[],n=9;for(let i=0;i<n;i++){const t0=i*Math.PI*2/n,t1=(i+1)*Math.PI*2/n;const x0=Math.cos(t0),z0=Math.sin(t0),x1=Math.cos(t1),z1=Math.sin(t1);const verts=[[x0*.19,0,z0*.19],[x1*.19,0,z1*.19],[x1*.125,1,z1*.125],[x0*.19,0,z0*.19],[x1*.125,1,z1*.125],[x0*.125,1,z0*.125]];for(const v of verts){const nx=v[0],nz=v[2],l=Math.hypot(nx,nz)||1;a.push(v[0],v[1],v[2],nx/l,.18,nz/l)}}return new Float32Array(a)})();
const trunkBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,trunkBuf);gl.bufferData(gl.ARRAY_BUFFER,trunkV,gl.STATIC_DRAW);
const wireBuf=gl.createBuffer();{const c=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]];const e=[0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7];const a=[];e.forEach(i=>a.push(c[i][0]-.5,c[i][1]-.5,c[i][2]-.5,0,1,0));gl.bindBuffer(gl.ARRAY_BUFFER,wireBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
const quadBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);
const starBuf=gl.createBuffer();{const a=[];srndSeed(77);for(let i=0;i<170;i++){const y=.08+srnd()*.92,th=srnd()*Math.PI*2,r=Math.sqrt(1-y*y);a.push(Math.cos(th)*r*100,y*100,Math.sin(th)*r*100)}gl.bindBuffer(gl.ARRAY_BUFFER,starBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
function srndSeed(s){seedRnd=s|0}
const pointBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pointBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(3),gl.DYNAMIC_DRAW);
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasCv);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const maxPt=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]||32;

function upload(old,V,I){if(!I.length){if(old){gl.deleteBuffer(old.vb);gl.deleteBuffer(old.ib)}return null}
  const m=old||{vb:gl.createBuffer(),ib:gl.createBuffer(),n:0};
  gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);GLMEM16.points(gl,V,8,'f3 u2 u3',gl.STATIC_DRAW);/* place, picture, light */
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);m.idx32=!!u32&&V.length/8>65000;
  if(V.length/8>65000&&!u32){I=I.filter((_,i)=>false)}
  GLMEM16.order(gl,I,m.idx32,gl.STATIC_DRAW);m.n=I.length;return m}
function uploadEntity(old,V,I){if(!I.length){if(old){gl.deleteBuffer(old.vb);gl.deleteBuffer(old.ib)}return null}const m=old||{vb:gl.createBuffer(),ib:gl.createBuffer(),n:0};gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);GLMEM16.points(gl,V,6,'f3 n3',gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);m.idx32=!!u32&&V.length/6>65000;GLMEM16.order(gl,I,m.idx32,gl.STATIC_DRAW);m.n=I.length;return m}
function buildChunkNow(c){const r=meshChunk(c);c.op=upload(c.op,r.V,r.I);c.wt=upload(c.wt,r.WV,r.WI);c.vg=uploadEntity(c.vg,r.EV,r.EI);for(let k=0;k<3;k++){c.rocks[k]=uploadEntity(c.rocks[k],r.RV[k],r.RI[k]);c.flowers[k]=uploadEntity(c.flowers[k],r.FV[k],r.FI[k])}c.built=true}
function processDirty(budget){let n=0;for(const i of dirtyChunks){buildChunkNow(chunks[i]);dirtyChunks.delete(i);if(++n>=budget)break}return n}

/* ===================== MATH ===================== */
function persp(o,fy,asp,n,f){const t=1/Math.tan(fy/2);o.fill(0);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f)}
function mmul(o,a,b){for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]}
function viewM(o,ex,ey,ez,yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const fx=-sy*cp,fy=sp,fz=-cy*cp,rx=cy,ry=0,rz=-sy;
  const ux=ry*fz-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy-ry*fx;
  o[0]=rx;o[1]=ux;o[2]=-fx;o[3]=0;o[4]=ry;o[5]=uy;o[6]=-fy;o[7]=0;o[8]=rz;o[9]=uz;o[10]=-fz;o[11]=0;
  o[12]=-(rx*ex+ry*ey+rz*ez);o[13]=-(ux*ex+uy*ey+uz*ez);o[14]=fx*ex+fy*ey+fz*ez;o[15]=1;
  return{f:[fx,fy,fz],r:[rx,ry,rz],u:[ux,uy,uz]}}
function ident(o){o.fill(0);o[0]=o[5]=o[10]=o[15]=1;return o}
function setTRS(o,tx,ty,tz,ry,sx,sy,sz){const c=Math.cos(ry),s=Math.sin(ry);
  o[0]=c*sx;o[1]=0;o[2]=-s*sx;o[3]=0;o[4]=0;o[5]=sy;o[6]=0;o[7]=0;o[8]=s*sz;o[9]=0;o[10]=c*sz;o[11]=0;o[12]=tx;o[13]=ty;o[14]=tz;o[15]=1}
function rotXm(o,a){ident(o);const c=Math.cos(a),s=Math.sin(a);o[5]=c;o[6]=s;o[9]=-s;o[10]=c}
function transM(o,x,y,z){ident(o);o[12]=x;o[13]=y;o[14]=z}

const mProj=new Float32Array(16),mView=new Float32Array(16),mVP=new Float32Array(16),mVr=new Float32Array(16),mVPs=new Float32Array(16);
const tA=new Float32Array(16),tB=new Float32Array(16),tC=new Float32Array(16),tD=new Float32Array(16);

/* ===================== ITEMS & RECIPES ===================== */
const ITEMS={};
function defI(id,label,kind,o){ITEMS[id]=Object.assign({id,label,kind},o||{})}
for(const d of B){if(!d.id||d.name==='water'||d.name==='crate'||d.name==='window'||d.name==='logx'||d.name==='logz'||/^farm[123]$/.test(d.name))continue;defI(d.name,d.label,'block',{block:d.id})}
defI('window','Hull Window','block',{block:BID.window});
defI('stick','Stick','mat');defI('rope','Rope','mat');defI('fiber','Plant Fiber','mat');defI('sapling','Tree Sapling','mat');defI('coal','Coal','mat');
defI('iron_raw','Raw Iron','mat');defI('iron_ingot','Iron Ingot','mat');
defI('wheat','Wheat','food',{food:{hunger:9,thirst:0,hp:0}});defI('bread','Bread','food',{food:{hunger:30,thirst:0,hp:3}});
defI('berries','Berries','food',{food:{hunger:10,thirst:4,hp:0}});
defI('raw_meat','Raw Meat','food',{food:{hunger:14,thirst:0,hp:0},cook:'cooked_meat'});
defI('cooked_meat','Cooked Meat','food',{food:{hunger:38,thirst:0,hp:6}});
const TIER=['','Wooden','Stone','Iron'],TDMG={sword:[1,4,5,7],axe:[1,3,4,5],pick:[1,2,3,4]},TNAME={sword:'Sword',axe:'Axe',pick:'Pickaxe'};
for(const ty of['axe','pick','sword'])for(let t=1;t<=3;t++)defI(ty+'_'+t,TIER[t]+' '+TNAME[ty],'tool',{tool:{type:ty,tier:t,dmg:TDMG[ty][t]}});
ITEMS.sand.cook='glass';ITEMS.iron_raw.cook='iron_ingot';
const RECIPES=[
 {out:'planks',n:4,need:{log:1}},
 {out:'rope',n:1,need:{fiber:3}},
 {out:'stake',n:2,need:{log:1}},
 {out:'stick',n:4,need:{planks:2}},
 {out:'sapling',n:2,need:{stick:1,fiber:2}},
 {out:'workbench',n:1,need:{planks:4}},
 {out:'campfire',n:1,need:{log:2,stick:3}},
 {out:'lantern',n:2,need:{coal:1,stick:1}},
 {out:'thatch',n:2,need:{fiber:4}},{out:'thatch',n:2,need:{wheat:2}},
 {out:'cl_white',n:1,need:{fiber:3}},
 {out:'bed',n:1,need:{planks:3,fiber:3},bench:1},
 {out:'axe_1',n:1,need:{planks:3,stick:2},bench:1},{out:'pick_1',n:1,need:{planks:3,stick:2},bench:1},{out:'sword_1',n:1,need:{planks:2,stick:1},bench:1},
 {out:'axe_2',n:1,need:{cobble:3,stick:2},bench:1},{out:'pick_2',n:1,need:{cobble:3,stick:2},bench:1},{out:'sword_2',n:1,need:{cobble:2,stick:1},bench:1},
 {out:'axe_3',n:1,need:{iron_ingot:3,stick:2},bench:1},{out:'pick_3',n:1,need:{iron_ingot:3,stick:2},bench:1},{out:'sword_3',n:1,need:{iron_ingot:2,stick:1},bench:1},
 {out:'brick',n:2,need:{cobble:2,dirt:1},bench:1},
 {out:'glass',n:2,need:{sand:2},bench:1},
 {out:'bread',n:1,need:{wheat:3}},
 {out:'beam',n:2,need:{log:1}},{out:'wfloor',n:4,need:{planks:2}},{out:'tfloor',n:2,need:{cobble:1}},
 {out:'plaster',n:4,need:{sand:1,dirt:1},bench:1},{out:'stone_brick',n:2,need:{cobble:2},bench:1},
 {out:'shingle',n:3,need:{planks:2,dirt:1},bench:1},{out:'slate',n:3,need:{cobble:2,coal:1},bench:1},
 {out:'path',n:4,need:{dirt:2}},{out:'cpath',n:2,need:{cobble:1}},
 {out:'window',n:2,need:{glass:1,stick:2},bench:1}
];
// icons
const iconCache={};
function iconURL(id){if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const it=ITEMS[id];const px=(a,b,col,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w||1,h||1)};
  if(!it){return''}
  if(it.kind==='block'){const d=B[it.block];const ti=d.t[2];const tp=d.t[0];const ox=(ti%8)*ATILE,oy=((ti/8)|0)*ATILE;x.drawImage(atlasCv,ox,oy,ATILE,ATILE,1,3,14,12);
    const tx=(tp%8)*ATILE,ty=((tp/8)|0)*ATILE;x.drawImage(atlasCv,tx,ty,ATILE,ATILE,1,1,14,5);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(1,6,14,1);x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1;x.strokeRect(1.5,1.5,13,13)}
  else if(it.kind==='tool'){const hd=it.tool.tier===1?'#b58a4c':it.tool.tier===2?'#8f939b':'#d8e8f4',hn='#6b4a28';const ty=it.tool.type;
    if(ty==='sword'){for(let i=0;i<9;i++){px(5+i,10-i,hd,2,2)}px(3,11,hn,3,2);px(4,10,'#4d3419',4,1);px(2,13,hn,2,2);px(6,8,'#4d3419',1,4)}
    else{for(let i=0;i<10;i++)px(2+i,13-i,hn,2,1);if(ty==='axe'){px(8,2,hd,5,5);px(11,4,hd,3,4);px(7,3,hd,2,3)}else{px(4,3,hd,9,2);px(3,4,hd,2,3);px(12,4,hd,2,3);px(5,2,hd,6,1)}}}
  else{const m=it.id;
    if(m==='stick'){for(let i=0;i<11;i++)px(2+i,13-i,'#8a6236',2,1)}
    else if(m==='fiber'){for(let i=0;i<5;i++){px(3+i*2,4+(i%2)*3,'#d2c46a',1,8)}px(2,12,'#a89a48',12,1)}
    else if(m==='coal'){px(4,5,'#1c1c22',8,7);px(3,7,'#2a2a30',10,4);px(6,6,'#55555e',2,2)}
    else if(m==='iron_raw'){px(3,5,'#7c7c84',10,8);px(4,4,'#7c7c84',8,1);px(6,7,'#d8a88c',2,2);px(9,9,'#d8a88c',2,2)}
    else if(m==='iron_ingot'){px(2,7,'#c8ccd4',12,5);px(3,6,'#e8ecf4',10,1);px(2,12,'#7f838c',12,1)}
    else if(m==='berries'){for(const[a,b]of[[4,7],[8,5],[8,9]]){px(a,b,'#d02f4a',4,4);px(a+1,b,'#f06a7e',1,1)}px(7,3,'#3c8a3a',2,2)}
    else if(m==='raw_meat'||m==='cooked_meat'){const c=m==='raw_meat'?'#d4606c':'#9a5a2c';px(3,5,c,10,7);px(4,4,c,8,1);px(5,12,c,6,1);px(11,3,'#efe8d8',3,3);px(12,6,'#efe8d8',1,3);px(5,7,m==='raw_meat'?'#f08a94':'#c47f46',3,2)}}
  return iconCache[id]=c.toDataURL()}
function iconImg(id){const i=document.createElement('img');i.className='ico';i.src=iconURL(id);i.draggable=false;return i}

/* ===================== GAME STATE ===================== */
let bmOn=false;let mode='survival';let running=false,paused=true,inMenu=true;
let tod=.08,dayCount=1,timeFrozen=false,gameClock=0;
const P={x:SX/2,y:30,z:SZ/2,vx:0,vy:0,vz:0,yaw:0,pitch:0,onGround:false,flying:false,inWater:false,headWater:false,hp:100,hunger:100,thirst:100,stam:100,sprint:false,hw:.27,h:1.78*HSC,eye:1.62*HSC,hurtT:0,stepD:0,bob:0,fall:0,hitX:false,hitZ:false};
const inv={};let hotbar=[null,null,null,null,null,null,null,null];let sel=0;
// Physical resource drops: resources remain in the world until the player gathers them.
const worldDrops=[];let nextDropId=1;
function spawnDrop(id,n,x,y,z,opts={}){for(let i=0;i<n;i++){worldDrops.push({uid:nextDropId++,id,x:x+(Math.random()-.5)*.7,y:y+i*.04,z:z+(Math.random()-.5)*.7,vx:(Math.random()-.5)*1.8,vy:1.5+Math.random()*1.4,vz:(Math.random()-.5)*1.8,rot:Math.random()*Math.PI*2,spin:(Math.random()-.5)*3,bounces:0,settled:false,life:0,kind:opts.kind||id});}}
// Natural terrain is triangular. Block floors end one metre above the
// block index. Add half the rendered thickness to place the centre.
function dropFloor1145(d) {
  const y = terrainPoint111(d.x,d.z);
  const floor = y ?? (groundY(Math.floor(d.x),Math.floor(d.z)) + 1);
  return floor + (d.id === 'log' ? .08 : .09);
}
function updateWorldDrops(dt) {
  for(let i=worldDrops.length-1;i>=0;i--){
    const d=worldDrops[i];
    d.life+=dt;
    if(d.life>900){worldDrops.splice(i,1);continue}
    if(d.settled){
      const floor=dropFloor1145(d);
      if(d.y<=floor+.02){d.y=floor;continue}
      // A support was removed. Let the piece fall again.
      d.settled=false;d.bounces=0;d.vy=0;
    }
    // Only moving pieces need short contact steps during fast-forward.
    const count=Math.max(1,Math.ceil(dt*60)), step=dt/count;
    for(let j=0;j<count&&!d.settled;j++){
      d.x=clamp(d.x+d.vx*step,.5,SX-.5);
      d.z=clamp(d.z+d.vz*step,.5,SZ-.5);
      d.y+=fallStep1145(d,step,42);
      d.rot+=(d.spin||0)*step;
      const floor=dropFloor1145(d);
      if(d.y>floor)continue;
      d.y=floor;
      if(d.vy>0)continue;
      if(d.vy<-.7&&d.bounces<2){
        d.vy*=-.24;d.bounces++;d.vx*=.58;d.vz*=.58;d.spin=(d.spin||0)*.55;
      }else{
        d.vy=0;
        const drag=Math.pow(.48,step*60);
        d.vx*=drag;d.vz*=drag;
        if(Math.hypot(d.vx,d.vz)<.16||d.bounces>=2){
          d.vx=d.vz=d.spin=0;d.settled=true;
        }
      }
    }
  }
}
function collectNearbyDrop(){let bi=-1,bd=2.15;for(let i=0;i<worldDrops.length;i++){const d=worldDrops[i],dist=Math.hypot(d.x-P.x,d.z-P.z, (d.y-(P.y+.6))*.6);if(dist<bd){bd=dist;bi=i}}if(bi<0)return false;const d=worldDrops.splice(bi,1)[0];giveItem(d.id,1);sfx.place();toast('resourcepickup','Collected '+ITEMS[d.id].label+'.',1100);return true}
const G={log:0,planks:0,bench:0,axe:0,fire:0,eat:0,bed:0,sleep:0,placed:0,cooked:0,crate:0,road:0,zone:0,built:0,svc:0,post:0,furn:0,lot:0,vill:0,tv:0,tvSeen:0,hamlet:0,village:0,mood:0,level:1};
const tribe={agg:.1};
let spawnPt={x:SX/2,y:30,z:SZ/2};
const isCreative=()=>mode==='creative';
const hasEnemies=()=>mode==='survival';
function giveItem(id,n,quiet){if(!ITEMS[id])return;inv[id]=(inv[id]||0)+n;if(!hotbar.includes(id)){const e=hotbar.indexOf(null);if(e>=0)hotbar[e]=id}
  if(!quiet)toast('pick_'+id,'+'+n+' '+ITEMS[id].label);if(id==='log')G.log+=n;refreshHotbar();onInvChange()}
function takeItem(id,n){const a=Math.min(n,inv[id]||0);if(a){inv[id]-=a;if(inv[id]<=0)delete inv[id]}const r=n-a;if(r>0)stockAdd(id,-r);refreshHotbar();onInvChange()}
const have=id=>isCreative()?999:(inv[id]||0)+(town.stock[id]||0);

function held(){const id=hotbar[sel];if(!id)return null;if(!isCreative()&&!inv[id])return null;return ITEMS[id]}


/* ===================== TERRAIN SCULPTING ===================== */
const terrainEdit={on:false,tool:'shift',radius:3,strength:2,dir:1,sample:false,targetHeight:null,slopeStart:null,lastStroke:0,undo:[],badTargetAt:0,currentBlockBefore:null};
function terrainPanelSync(){
  $('#terrainPanel').classList.toggle('hidden',!terrainEdit.on);
  $('#terrainDir').textContent=terrainEdit.dir>0?'Raise ▲':'Lower ▼';
  $('#terrainRadius').value=terrainEdit.radius;$('#terrainRadiusVal').textContent=terrainEdit.radius;
  $('#terrainStrength').value=terrainEdit.strength;$('#terrainStrengthVal').textContent=terrainEdit.strength;
  $('#terrainSample').textContent=terrainEdit.targetHeight===null?'Sample height':'Target: '+terrainEdit.targetHeight;
  const sculptHint=terrainEdit.tool==='slope'?(terrainEdit.slopeStart?'Aim at the second end of the slope and press USE.':'Aim at the first end of the slope and press USE.'):
    terrainEdit.tool==='level'?(terrainEdit.targetHeight===null?'Sample a height first, then aim at ground and press USE.':'Aim at natural ground; USE applies one pass toward height '+terrainEdit.targetHeight+'.'):
    'Aim at natural ground. Hold INTERACT to sculpt; a tap interacts with the world. Brush avoids buildings and roads.';
  $('#terrainHint').textContent=sculptHint+(isCreative()?' Creative mode: free earthworks.':' Noble City public works consume town coins, cobble, and logs; undo does not refund materials.');
  document.querySelectorAll('[data-terrain-tool]').forEach(b=>b.classList.toggle('on',b.dataset.terrainTool===terrainEdit.tool));
}
function terrainMode(on){if(on&&!isCreative()&&town.level<5){toast('landlocked','Large-scale earthworks require a Noble City: reach 40 villagers and keep your settlement supplied.',3500);return}
  const wasOn=terrainEdit.on;terrainEdit.on=!!on;terrainEdit.lastStroke=0;if(on&&document.pointerLockElement)document.exitPointerLock();terrainPanelSync();$('#bTerrain').classList.toggle('on',terrainEdit.on);if(on||wasOn)toast('landmode',terrainEdit.on?(isCreative()?'Creative landscaping enabled.':'Noble City public works enabled. Each completed stroke costs coin and stockpiled materials.'):'Landscape sculpting closed.',2500)}
function terrainWorkCost(columns){if(isCreative())return{coin:0,cobble:0,log:0};const factor=terrainEdit.tool==='slope'?1.35:terrainEdit.tool==='level'?1.25:terrainEdit.tool==='soften' ? 0.85 : 1.15;return{coin:Math.ceil((12+columns*1.8*terrainEdit.strength)*factor),cobble:Math.max(1,Math.ceil(columns/8)),log:Math.max(1,Math.ceil(columns/18))}}
function terrainCostText(c){return c.coin+' coins, '+c.cobble+' cobble, '+c.log+' logs'}
function syncTerrainButton(){const b=$('#bTerrain');if(!b)return;b.classList.toggle('hidden',!running);b.textContent=isCreative()?'Land':town.level>=5?'Land · City':'Land ';b.title=isCreative()?'Free creative terrain tools':town.level>=5?'Noble City earthworks; costs coins and stockpile resources':'Unlocks at Noble City (40 villagers)'}
function terrainTopMaterial(x,z,g){const b=get(x,g,z);return b===SAND?SAND:b===STONE?STONE:b===DIRT?DIRT:b===GRASS?GRASS:0}
function terrainCanEditColumn(x,z,g){if(x<2||z<2||x>=SX-2||z>=SZ-2||g<2||g>=SY-5)return false;const top=terrainTopMaterial(x,z,g);if(!top)return false;
  for(let y=g+1;y<SY;y++){const b=get(x,y,z);if(!b||b===WATER||b===LEAVES||b===LOG||b===BID.bush)continue;return false}return true}
function terrainWrite(x,y,z,b){if(!inB(x,y,z))return;const i=IDX(x,y,z),old=world[i];if(old===b)return;if(terrainEdit.currentBlockBefore&&!terrainEdit.currentBlockBefore.has(i))terrainEdit.currentBlockBefore.set(i,{b:old,hadEdit:edits.has(i),editVal:edits.get(i),trunk:treeTrunkCells.has(i)});world[i]=b;edits.set(i,b);treeTrunkCells.delete(i);if(B[old]&&B[old].farm!==undefined)farmCells.delete(i);worldVer++;}
function terrainSetColumn(x,z,newH,oldH,oldMat){
  newH=clamp(Math.round(newH),2,SY-6);if(newH===oldH)return false;
  // Clear vegetation in this column; nearby crowns are removed as whole trees before the brush is applied.
  for(let y=oldH+1;y<SY;y++){const b=get(x,y,z);if(b===LEAVES||b===LOG||b===BID.bush||b===WATER)terrainWrite(x,y,z,AIR)}
  if(newH>oldH){for(let y=oldH+1;y<=newH;y++){let b=y===newH?(oldMat===SAND?SAND:oldMat===STONE?STONE:GRASS):(y>=newH-3?DIRT:STONE);terrainWrite(x,y,z,b)}}
  else{for(let y=newH+1;y<=oldH;y++)terrainWrite(x,y,z,AIR);terrainWrite(x,newH,z,oldMat===SAND?SAND:oldMat===STONE?STONE:GRASS);for(let y=Math.max(0,newH-3);y<newH;y++)if(get(x,y,z)===STONE||get(x,y,z)===AIR)terrainWrite(x,y,z,DIRT)}
  // Refill a shallow water column where the land remains below sea level.
  if(newH<SEA){for(let y=newH+1;y<=SEA;y++)if(!get(x,y,z)||get(x,y,z)===WATER)terrainWrite(x,y,z,WATER)}else{for(let y=newH+1;y<=Math.min(SEA,SY-1);y++)if(get(x,y,z)===WATER)terrainWrite(x,y,z,AIR)}
  terrainHeights[x+z*SX]=newH;terrainOverrides.set(x+z*SX,newH);recalcCol(x,z);return true
}
function terrainStroke(){
  if(!terrainEdit.on||(!isCreative()&&town.level<5)||!tgt||tgt.none||!Number.isFinite(tgt.x)||!Number.isFinite(tgt.z))return false;
  const cx=tgt.x,cz=tgt.z,g0=groundY(cx,cz);if(g0<0||tgt.y<g0-1||tgt.y>g0+1){const now=performance.now();if(now-terrainEdit.badTargetAt>2200){toast('landtarget','Aim directly at natural ground, not a wall or tree.',1800);terrainEdit.badTargetAt=now}return false}
  if(terrainEdit.sample){terrainEdit.targetHeight=g0;terrainEdit.sample=false;terrainPanelSync();toast('landsample','Sampled terrain height '+g0+'.',1600);return true}
  if(terrainEdit.tool==='level'&&terrainEdit.targetHeight===null){terrainEdit.targetHeight=g0;terrainPanelSync();toast('landsample','Target height set to '+g0+'. Aim at another area to level it.',2000);return true}
  if(terrainEdit.tool==='slope'){
    if(!terrainEdit.slopeStart){terrainEdit.slopeStart={x:cx,z:cz,h:g0};terrainPanelSync();toast('slopestart','Slope start set. Aim at the other end and press USE.',2200);return true}
  }
  const r=terrainEdit.radius,str=terrainEdit.strength,changes=[],treeRemove=[];
  if(terrainEdit.tool==='slope'&&terrainEdit.slopeStart){const a=terrainEdit.slopeStart,dx=cx-a.x,dz=cz-a.z,len2=dx*dx+dz*dz;if(len2<4){toast('slope','Choose a farther second point for the slope.',1600);return false}
    for(let z=Math.max(2,Math.floor(Math.min(a.z,cz)-r));z<=Math.min(SZ-3,Math.ceil(Math.max(a.z,cz)+r));z++)for(let x=Math.max(2,Math.floor(Math.min(a.x,cx)-r));x<=Math.min(SX-3,Math.ceil(Math.max(a.x,cx)+r));x++){const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/len2,0,1),px=a.x+dx*t,pz=a.z+dz*t,dist=Math.hypot(x-px,z-pz);if(dist>r)continue;const fall=1-dist/(r+0.01),g=groundY(x,z),mat=terrainTopMaterial(x,z,g);if(!terrainCanEditColumn(x,z,g)||!mat)continue;const h=Math.round(lerp(g,lerp(a.h,g0,t),Math.max(.15,fall*str*.25)));if(h!==g)changes.push([x,z,g,h,mat])}
    terrainEdit.slopeStart=null;
  }else{
    for(let z=Math.max(2,cz-r);z<=Math.min(SZ-3,cz+r);z++)for(let x=Math.max(2,cx-r);x<=Math.min(SX-3,cx+r);x++){const d=Math.hypot(x-cx,z-cz);if(d>r)continue;const fall=1-d/(r+.01),g=groundY(x,z),mat=terrainTopMaterial(x,z,g);if(!terrainCanEditColumn(x,z,g)||!mat)continue;let h=g;
      if(terrainEdit.tool==='shift'){const amount=str*(.5+.5*Math.cos(Math.PI*Math.min(1,d/(r+.01))));if(amount<.48)continue;h=g+terrainEdit.dir*Math.max(1,Math.round(amount))}
      else if(terrainEdit.tool==='level'){const target=terrainEdit.targetHeight===null?g0:terrainEdit.targetHeight;h=Math.round(lerp(g,target,clamp(str*.22*fall,.12,1)))}
      else if(terrainEdit.tool==='soften'){let sum=0,n=0;for(let oz=-1;oz<=1;oz++)for(let ox=-1;ox<=1;ox++){const ng=groundY(x+ox,z+oz);if(ng>=0){sum+=ng;n++}}if(n)h=Math.round(lerp(g,sum/n,clamp(str*.22*fall,.12,.9)))}
      if(h!==g)changes.push([x,z,g,h,mat])}
  }
  if(!changes.length){terrainPanelSync();return false}
  const workCost=terrainWorkCost(changes.length);
  if(!isCreative()&&(town.coin<workCost.coin||(town.stock.cobble||0)<workCost.cobble||(town.stock.log||0)<workCost.log)){
    const missing=[];if(town.coin<workCost.coin)missing.push((workCost.coin-town.coin)+' more coins');if((town.stock.cobble||0)<workCost.cobble)missing.push((workCost.cobble-(town.stock.cobble||0))+' more cobble');if((town.stock.log||0)<workCost.log)missing.push((workCost.log-(town.stock.log||0))+' more logs');
    toast('landcost','Public works need '+terrainCostText(workCost)+'. Short: '+missing.join(', ')+'.',3600);return false
  }
  terrainEdit.currentBlockBefore=new Map();
  const before=[];for(const[x,z,g,h,mat]of changes){const idx=x+z*SX;before.push([idx,g,terrainOverrides.has(idx),terrainOverrides.get(idx)])}
  // Remove complete nearby trees only once a real terrain change is known, avoiding floating crowns.
  for(const tr of treeCanopies){if(Math.hypot(tr.x-cx,tr.z-cz)<=r+2)treeRemove.push(tr)}
  if(treeRemove.length){const set=new Set(treeRemove);for(const tr of treeRemove){const tx=Math.floor(tr.x),tz=Math.floor(tr.z);for(let y=Math.max(1,tr.y-1);y<=Math.min(SY-1,tr.y+tr.h+4);y++)for(let z=Math.max(0,tz-3);z<=Math.min(SZ-1,tz+3);z++)for(let x=Math.max(0,tx-3);x<=Math.min(SX-1,tx+3);x++){const b=get(x,y,z);if(b===LOG||b===LEAVES){terrainWrite(x,y,z,AIR);treeTrunkCells.delete(IDX(x,y,z))}}}for(let i=treeCanopies.length-1;i>=0;i--)if(set.has(treeCanopies[i]))treeCanopies.splice(i,1)}
  let changed=0;for(const[x,z,g,h,mat]of changes)if(terrainSetColumn(x,z,h,g,mat))changed++;
  if(changed){if(!isCreative()){town.coin-=workCost.coin;stockAdd('cobble',-workCost.cobble);stockAdd('log',-workCost.log);updateTownChip()}const blocks=Array.from(terrainEdit.currentBlockBefore,([idx,v])=>[idx,v.b,v.hadEdit?1:0,v.editVal===undefined?0:v.editVal,v.trunk?1:0]);terrainEdit.undo.push({heights:before,blocks,trees:treeRemove.map(tr=>({...tr}))});if(terrainEdit.undo.length>8)terrainEdit.undo.shift();for(const[x,z,g,h]of changes)markBox(x-1,Math.min(g,h)-1,z-1,x+1,Math.max(g,h)+2,z+1);relight(cx,g0,cz,Math.min(12,r+3));if(P.y<groundY(Math.floor(P.x),Math.floor(P.z))+1.1){P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.1;P.vy=0}toast('landdone',isCreative()?'Reshaped '+changed+' terrain columns.':'Public works reshaped '+changed+' columns. Cost: '+terrainCostText(workCost)+'.',2800)}
  terrainEdit.currentBlockBefore=null;terrainPanelSync();return changed>0
}
function undoTerrain(){const batch=terrainEdit.undo.pop();if(!batch){toast('landundo','No terrain change to undo yet.',1500);return}
  for(const[idx,h,hadOverride,oldOverride]of batch.heights){terrainHeights[idx]=h;if(hadOverride)terrainOverrides.set(idx,oldOverride);else terrainOverrides.delete(idx)}
  const cols=new Set();for(const[idx,b,hadEdit,editVal,trunk]of batch.blocks){world[idx]=b;if(hadEdit)edits.set(idx,editVal);else edits.delete(idx);if(trunk)treeTrunkCells.add(idx);else treeTrunkCells.delete(idx);const y=(idx/(SX*SZ))|0,r=idx-y*SX*SZ,z=(r/SX)|0,x=r-z*SX;cols.add(x+z*SX);markBox(x-1,y-1,z-1,x+1,y+1,z+1)}
  for(const col of cols)recalcCol(col%SX,(col/SX)|0);for(const tr of batch.trees)if(!treeCanopies.some(t=>t.x===tr.x&&t.z===tr.z))treeCanopies.push(tr);worldVer++;rescanSpecial();for(const c of chunks)dirtyChunks.add(c.cx+c.cz*NCX);toast('landundo','Undid the last terrain stroke.',1600)}

/* ===================== INPUT ===================== */
const inp={mx:0,mz:0,jump:false,mine:false,use:false,down:false,useEdge:false,kx:0,kz:0,keyJump:false,keyDown:false,keyMine:false,keyUse:false};
let actionMineBurst=0;
let lastJump=0;
function pressJump(){const t=performance.now();if(isCreative()&&t-lastJump<320){P.flying=!P.flying;updateFlyUI()}lastJump=t;inp.jump=true}
function updateFlyUI(){$('#bDown').classList.toggle('hidden',!P.flying)}
// joystick
{const joy=$('#joy'),knob=$('#knob');let jid=null,cx=0,cy=0,R=60;
  const setK=(dx,dy)=>{knob.style.transform=`translate(${dx}px,${dy}px)`};
  const mv=e=>{let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy);if(l>R){dx=dx/l*R;dy=dy/l*R}setK(dx,dy);let mx=dx/R,mz=-dy/R;const m=Math.hypot(mx,mz);if(m<.14){mx=0;mz=0}else{const k=(m-.14)/(1-.14)/m;mx*=k;mz*=k}inp.mx=mx;inp.mz=mz};
  joy.addEventListener('pointerdown',e=>{if(jid!==null)return;jid=e.pointerId;joy.setPointerCapture(jid);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;R=r.width/2-8;mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});
  const up=e=>{if(e.pointerId!==jid)return;jid=null;inp.mx=inp.mz=0;setK(0,0)};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up);
}
function bindBtn(id,down,up){const b=$(id);let pid=null;b.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;b.setPointerCapture(pid);b.classList.add('on');down();e.preventDefault();audioInit()});
  const u=e=>{if(e.pointerId!==pid)return;pid=null;b.classList.remove('on');up&&up()};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)}
bindBtn('#bJump',()=>pressJump(),()=>{inp.jump=false});
bindBtn('#bDown',()=>{inp.down=true},()=>{inp.down=false});
// One contextual action is shared by INTERACT and USE: tap to interact, collect,
// talk, or make one attack; hold to continuously harvest/chop/attack with the equipped tool.
function bindContextActionButton(id){const b=$(id);let pid=null,timer=0,heldLong=false,ended=false;
  const end=e=>{if(pid===null||ended||(e&&e.pointerId!==undefined&&e.pointerId!==pid))return;ended=true;clearTimeout(timer);if(heldLong)inp.mine=false;else{inp.useEdge=true;}
    pid=null;b.classList.remove('on');b.textContent=id==='#bMine'?'INTERACT':'USE';};
  b.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;ended=false;heldLong=false;b.setPointerCapture(pid);b.classList.add('on');
    timer=setTimeout(()=>{if(pid===e.pointerId){heldLong=true;inp.mine=true;b.textContent='WORKING';}},220);e.preventDefault();audioInit();});
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);
}
bindContextActionButton('#bMine');bindContextActionButton('#bPlace');
{const b=$('#bSprint');b.addEventListener('pointerdown',e=>{P.sprint=!P.sprint;b.classList.toggle('on',P.sprint);e.preventDefault();audioInit()})}
// look zone
{const lk=$('#look');let lid=null,lx=0,ly=0,t0=0,moved=0,holdTimer=0,mining=false;
  lk.addEventListener('pointerdown',e=>{audioInit();if(bmOn){bmDown(e);return}if(e.pointerType==='mouse'){if(!document.pointerLockElement&&lk.requestPointerLock){try{lk.requestPointerLock()}catch(_){}}
      if(e.button===0)inp.keyMine=true;else if(e.button===2){inp.keyUse=true;inp.useEdge=true}e.preventDefault();return}
    if(lid!==null)return;lid=e.pointerId;lk.setPointerCapture(lid);lx=e.clientX;ly=e.clientY;t0=performance.now();moved=0;mining=false;
    if(S.gestures){holdTimer=setTimeout(()=>{if(moved<10){mining=true;inp.mine=true}},300)}e.preventDefault()});
  lk.addEventListener('pointermove',e=>{if(bmOn){bmMove(e);return}if(e.pointerType==='mouse'){if(document.pointerLockElement===lk)look(e.movementX,e.movementY,.0022);return}
    if(e.pointerId!==lid)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(!mining||moved>=10)look(dx,dy,.0048)});
  const up=e=>{if(bmOn){bmUp(e);return}if(e.pointerType==='mouse'){if(e.button===0)inp.keyMine=false;else if(e.button===2)inp.keyUse=false;return}
    if(e.pointerId!==lid)return;lid=null;clearTimeout(holdTimer);if(mining){inp.mine=false;mining=false}else if(S.gestures&&moved<10&&performance.now()-t0<260){inp.useEdge=true}};
  lk.addEventListener('pointerup',up);lk.addEventListener('pointercancel',up);lk.addEventListener('contextmenu',e=>e.preventDefault());
  lk.addEventListener('wheel',e=>{if(bmOn&&running&&!paused){bmWheel(e);return}if(!running||paused)return;cbSetSel((sel+(e.deltaY>0?1:7))%8)},{passive:true});
}
function look(dx,dy,k){if(paused)return;const s=S.sens*k;P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s,-1.52,1.52)}
const keys={};
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=true;if(!running||inMenu)return;
  if(e.code==='Space'){pressJump();e.preventDefault()}
  else if(e.code==='ShiftLeft'||e.code==='ShiftRight')P.sprint=true;
  else if(e.code==='KeyE'){if(!bmOn)openBag()}
  else if(e.code==='KeyB'){toggleTV()}
  else if(e.code==='KeyT'){if(bmOn)selectTool('land')}
  else if(e.code==='KeyZ'&&bmOn){undo()}
  else if(e.code==='KeyR'&&bmOn){bm.propRot=(bm.propRot+1)&3;refreshConfirm()}
  else if(e.code==='Escape'||e.code==='KeyP'){openPause()}
  else if(e.code==='KeyF'&&isCreative()){P.flying=!P.flying;updateFlyUI()}
  else if(e.code.startsWith('Digit')){const n=+e.code.slice(5);if(n>=1&&n<=8)cbSetSel(n-1)}
  else if(e.code==='KeyQ'){if(!bmOn){inp.keyUse=true;inp.useEdge=true}}});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')inp.jump=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')P.sprint=false;if(e.code==='KeyQ')inp.keyUse=false});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&running&&!paused&&!inMenu&&!bmOn&&!IN.on&&!IN.entering65&&!(typeof RIVER_BATH!=='undefined'&&RIVER_BATH.active)&&!(typeof CINE84!=='undefined'&&CINE84.on)&&matchMedia('(pointer:fine)').matches)openPause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!inMenu)openPause()});
function kbMove(){let x=0,z=0;if(keys.KeyW||keys.ArrowUp)z+=1;if(keys.KeyS||keys.ArrowDown)z-=1;if(keys.KeyD||keys.ArrowRight)x+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;return[x,z]}

