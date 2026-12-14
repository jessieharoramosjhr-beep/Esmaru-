/* ===================== [SAVE STORE v1.12.2] BEGIN ===================== */
/* The game side of store.js (the IndexedDB save store): a world never starts before saves have loaded, the worlds
   screen shows how much space is used and offers a backup file and a restore, and a failed save is reported. */
(function(){
 'use strict';
 const S=()=>window.EsmaruStore||null;
 /* 1.14.11: the title's live menu world is a creative world started through startGame. While saves were still loading
    (an iPhone after a reload takes a while), its start waited here like any other and ran later without the menu-world
    flag, so it became a real Creative game: it replaced the "reopen your island" continue after graphics were lost, put
    the player in a fresh sandbox instead of First Light, and could autosave over that world's slot. Now the menu world
    waits for the saves before it starts at all, a waiting start keeps what it was, and only the newest real start runs. */
 let want=0;
 {const old=startGame;startGame=function(){const st=S();if(st&&!st.isReady()){const a=arguments,self=this,demo=typeof DEMO94!=='undefined'&&DEMO94.starting;
   if(!demo){const my=++want;try{loadingScreen('Opening your saved worlds…',8)}catch(_){}st.ready.then(()=>{if(my===want)startGame.apply(self,a);});}
   else st.ready.then(()=>{if(want||DEMO94.realStart||!DEMO94.on||running)return;DEMO94.starting=true;try{startGame.apply(self,a);}finally{DEMO94.starting=false;}});
   return;}return old.apply(this,arguments);};}
 try{const ds=demo94Start;demo94Start=function(){const st=S();if(st&&!st.isReady()){st.ready.then(()=>demo94Start());return;}return ds.apply(this,arguments);};}catch(_){}
 const mb=n=>n>=1e9?(n/1e9).toFixed(1)+' GB':n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
 function download(){const st=S();if(!st)return;const data=st.backup(),blob=new Blob([JSON.stringify(data)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='esmaru-worlds-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  toast('store1122','Backup saved: '+Object.keys(data.items).length+' items. Keep the file somewhere safe.',4500);}
 function pickRestore(){const st=S();if(!st)return;const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;f.text().then(t=>{const n=st.restore(JSON.parse(t));return st.flush().then(()=>{try{curSlot=Math.min(SLOTS,Math.max(1,+localStorage.getItem('hh_last')||1))}catch(_){}openWorlds('Restored '+n+' saved items from the backup file.');});}).catch(e=>toast('store1122','That file could not be restored: '+(e&&e.message||e),5000));};inp.click();}
 function addBox(){try{const p=scr.querySelector('.panel');if(!p||p.querySelector('#store1122'))return;const st=S();if(!st)return;
   const box=document.createElement('div');box.id='store1122';box.className='note';box.style.cssText='margin-top:.6rem';
   box.innerHTML='<p class="small" id="store1122t">Checking storage…</p>';
   const b1=document.createElement('button');b1.className='btn sm';b1.textContent='Back up all worlds to a file';b1.onclick=download;
   const b2=document.createElement('button');b2.className='btn sm';b2.textContent='Restore from a backup file';b2.onclick=pickRestore;box.appendChild(b1);box.appendChild(b2);p.appendChild(box);
   st.estimate().then(e=>{const t=box.querySelector('#store1122t');if(!t)return;if(!e||!e.quota){t.textContent=st.usingIndexedDB()?'Worlds are saved in this browser’s large storage.':'Worlds are saved in this browser’s small storage (about 5 MB).';return;}
    t.textContent='Saved on this device: '+mb(e.usage)+' used of '+mb(e.quota)+' available. '+(e.persisted?'The browser will keep it.':'If the device runs very low on space the browser may clear it; installing Esmaru to your home screen, or a backup file, keeps worlds safe.');});
  }catch(_){}}
 {const old=openWorlds;openWorlds=function(){const r=old.apply(this,arguments);addBox();return r;};}
 addEventListener('esmaru-store-error',e=>{try{if(e.detail&&e.detail.key!=='open')toast('save','A save could not be written to this device’s storage. Free some space or make a backup file.',5000);}catch(_){}});
 HH.store1122={download,restore:pickRestore};
})();
/* ===================== [SAVE STORE v1.12.2] END ===================== */
