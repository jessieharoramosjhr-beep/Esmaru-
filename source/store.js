/* Esmaru save store (1.12.2).
   Browsers give a page about 5 MB of localStorage, shared by every world, checkpoint and setting. Worlds are big, so a
   few of them could fill it and saving would fail. This store keeps the big items (world saves, their checkpoints,
   protected guest saves, and anything over 200 KB) in IndexedDB instead, which browsers size in hundreds of MB or
   more, compressed with gzip where the browser supports it. It also asks the browser to keep this storage
   (navigator.storage.persist), so it is not cleared to free space.

   The game itself keeps calling localStorage. This file patches localStorage's getItem/setItem/removeItem: a big
   item is kept in memory and in IndexedDB, and localStorage keeps only a tiny marker under the same key, so code that
   checks whether a slot is used, or lists keys, still works. Everything is loaded from IndexedDB into memory as soon
   as the page opens, before anyone can press Continue (EsmaruStore.ready). If IndexedDB is unavailable, nothing is
   moved and localStorage works exactly as before. Existing big items are moved over the first time this runs, and
   only removed from localStorage once IndexedDB has them. */
(function(){
 'use strict';
 const MARK='\u0001esmaru-idb';const DB='esmaru-store',OS='kv',BIG=200000;
 const ls=window.localStorage;if(!ls||!window.indexedDB)return;
 const P=Storage.prototype,rawGet=P.getItem,rawSet=P.setItem,rawRemove=P.removeItem;
 const cache=new Map();let db=null,ok=true,ready=false,persistAsked=false,resolveReady;
 const readyP=new Promise(r=>{resolveReady=r;});
 const isBig=(k,v)=>/^hh_save/.test(k)||/^hh_shot_/.test(k)||/^hh_dark_guest_v1:/.test(k)||(typeof v==='string'&&v.length>BIG);
 const gz=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
 async function pack(s){if(!gz||s.length<4096)return{s};const b=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return{z:b};}
 async function unpack(r){if(!r)return null;if(typeof r.s==='string')return r.s;if(r.z)return await new Response(new Blob([r.z]).stream().pipeThrough(new DecompressionStream('gzip'))).text();return null;}
 function req(r){return new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
 function tx(mode){return db.transaction(OS,mode).objectStore(OS);}
 function txDone(t){return new Promise((res,rej)=>{t.oncomplete=()=>res();t.onabort=t.onerror=()=>rej(t.error||new Error('store transaction failed'));});}
 function fail(k,err){try{console.warn('Esmaru store:',k,err);}catch(_){}try{window.dispatchEvent(new CustomEvent('esmaru-store-error',{detail:{key:k,message:String(err&&err.message||err)}}));}catch(_){}}
 async function put(k,v){const rec=await pack(v);const t=db.transaction(OS,'readwrite');t.objectStore(OS).put({k,...rec,t:Date.now(),n:v.length});await txDone(t);writeErrors.delete(k);}
 async function del(k){const t=db.transaction(OS,'readwrite');t.objectStore(OS).delete(k);await txDone(t);}
 /* One writer per key, and only the newest value waits: the game autosaves often, and queueing every save would pile
    up copies of the world in memory faster than they can be compressed and written. An older save never lands
    after a newer one. (v === null means delete.) */
 const pend=new Map(),running=new Map(),writeErrors=new Map();
 function write(k,v){pend.set(k,v);if(running.has(k))return running.get(k);
  const p=(async()=>{try{while(pend.has(k)){const x=pend.get(k);pend.delete(k);try{if(x===null)await del(k);else{await put(k,x);if(cache.get(k)===x)try{if(rawGet.call(ls,k)!==MARK)rawSet.call(ls,k,MARK)}catch(_){}persist();}}
     catch(err){fail(k,err);if(x!==null&&cache.get(k)===x){try{rawSet.call(ls,k,x);cache.delete(k);writeErrors.delete(k);}catch(e2){writeErrors.set(k,e2);fail(k,e2);}}}}}finally{running.delete(k);}})();
  running.set(k,p);return p;}
 function persist(){if(persistAsked)return;persistAsked=true;try{navigator.storage&&navigator.storage.persisted&&navigator.storage.persisted().then(y=>{if(!y&&navigator.storage.persist)return navigator.storage.persist();}).catch(()=>{});}catch(_){}}
 function storeBig(k,v){cache.set(k,v);try{if(rawGet.call(ls,k)!==MARK)rawSet.call(ls,k,MARK);}catch(_){}
  if(!db){return;} /* not open yet: open() writes everything cached once it is */
  write(k,v);}
 P.getItem=function(k){if(this!==ls)return rawGet.apply(this,arguments);if(!ok){const v=rawGet.call(this,k);return v===MARK?null:v;}k=String(k);if(cache.has(k))return cache.get(k);const v=rawGet.call(this,k);return v===MARK?null:v;};
 P.setItem=function(k,v){if(this!==ls||!ok)return rawSet.apply(this,arguments);k=String(k);v=String(v);
  if(isBig(k,v)){storeBig(k,v);return;}
  if(cache.has(k)){cache.delete(k);if(db)write(k,null);}
  return rawSet.call(this,k,v);};
 P.removeItem=function(k){if(this!==ls||!ok)return rawRemove.apply(this,arguments);k=String(k);if(cache.has(k)){cache.delete(k);if(db)write(k,null);}return rawRemove.call(this,k);};
 async function open(){
  db=await new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(OS))r.result.createObjectStore(OS,{keyPath:'k'});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'));});
  const all=await req(tx('readonly').getAll());
  for(const r of all){if(cache.has(r.k))continue;try{const v=await unpack(r);if(v!=null)cache.set(r.k,v);}catch(e){fail(r.k,e);}}
  /* markers whose data never reached IndexedDB (a crash mid-write) are left alone: getItem returns null for them */
  ready=true;resolveReady(true);
  /* move existing big items out of localStorage, then free their space */
  const keys=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k!=null)keys.push(k);}
  for(const k of keys){const v=rawGet.call(ls,k);if(v==null||v===MARK||!isBig(k,v)||cache.has(k))continue;cache.set(k,v);
   write(k,v);}
  /* anything saved while the database was opening */
  for(const [k,v]of cache){if(rawGet.call(ls,k)===MARK&&!all.some(r=>r.k===k))write(k,v);}
 }
 open().catch(err=>{ /* no IndexedDB here (private window, blocked): stay on localStorage */
  fail('open',err);ok=false;for(const [k,v]of cache){try{rawSet.call(ls,k,v);}catch(e){fail(k,e);}}cache.clear();ready=true;resolveReady(false);});
 async function estimate(){try{const e=await navigator.storage.estimate();const persisted=navigator.storage.persisted?await navigator.storage.persisted():false;return{usage:e.usage||0,quota:e.quota||0,persisted};}catch(_){return null;}}
 /* backups: every Esmaru item, big or small, as one JSON file */
 function backup(){const items={};for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k==null||!/^(hh|hr3|esmaru)/i.test(k))continue;const v=P.getItem.call(ls,k);if(v!=null)items[k]=v;}return{format:'esmaru-backup',version:1,made:new Date().toISOString(),items};}
 function restore(data){if(!data||data.format!=='esmaru-backup'||typeof data.items!=='object')throw new Error('This is not an Esmaru backup file.');let n=0;for(const [k,v]of Object.entries(data.items)){if(typeof v!=='string')continue;P.setItem.call(ls,k,v);n++;}return n;}
 window.EsmaruStore={ready:readyP,isReady:()=>ready,usingIndexedDB:()=>ok&&!!db,/* wait for the writes in flight, but never forever: with saves arriving all the time the queue may never be empty. Reads come
   from memory, so a reload in the same page does not need the wait; it only helps before the page closes. */
 flush:(ms=3000)=>Promise.race([(async()=>{while(running.size)await Promise.all([...running.values()]);})(),new Promise(r=>setTimeout(r,ms))]),flushStrict:async(keys,ms=15000)=>{await readyP;let timer;try{await Promise.race([(async()=>{while(keys.some(k=>running.has(k)))await Promise.all(keys.map(k=>running.get(k)).filter(Boolean));})(),new Promise((_,reject)=>timer=setTimeout(()=>reject(new Error('Save storage timed out')),ms))]);for(const k of keys)if(writeErrors.has(k))throw writeErrors.get(k);return true;}finally{clearTimeout(timer);}},estimate,backup,restore,persist};
})();
