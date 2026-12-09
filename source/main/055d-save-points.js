/* ===================== [SAVE POINTS v1.12.2] BEGIN ===================== */
/* Every time you save by hand, a save point is kept: the whole save, with a screenshot of that moment. The worlds
   screen and the pause menu list a world's save points; choosing one takes you back to that moment. Before going
   back, where you are now is kept as a save point too. There are 15 save points in total across all worlds; when
   they are used up, saving asks you to overwrite or delete one. They live in the large save store (store.js). */
(function(){
 'use strict';
 const MAX=15,IDX_KEY='hh_points';
 const all=()=>{try{return JSON.parse(localStorage.getItem(IDX_KEY)||'{}')}catch(_){return{}}};
 const setAll=a=>{try{localStorage.setItem(IDX_KEY,JSON.stringify(a))}catch(_){}};
 const list=n=>(all()[n]||[]).slice().sort((a,b)=>b.id-a.id);
 const ptKey=(n,id)=>slotKey(n)+'_pt'+id,shotKey=(n,id)=>'hh_shot_'+n+'_'+id;
 const esc=htmlText67;
 const clockText=()=>{const h=gameHour(),hh=Math.floor(h),mm=Math.floor((h-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');};
 /* the screenshot: draw one fresh frame and copy it while the drawing buffer still holds it */
 function shot(){try{if(typeof render==='function')render();const w=320,h=Math.max(1,Math.round(320*cv.height/Math.max(1,cv.width)));const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');g.drawImage(cv,0,0,w,h);const px=g.getImageData(w>>1,h>>1,1,1).data;if(px[0]+px[1]+px[2]===0){const p2=g.getImageData(w>>2,h>>2,1,1).data;if(p2[0]+p2[1]+p2[2]===0)return null;}
   return c.toDataURL('image/jpeg',.72);}catch(_){return null;}}
 /* 15 save points in total, across every world. When all 15 are used, saving asks you to overwrite one with this
    moment, or delete one to make room (or not keep a save point this time). Nothing is ever deleted by itself. */
 /* a save point is named after the story chapter you are in, or the mode when there is no story */
 const cap=t=>{t=String(t||'').trim();if(!t)return'';if(t===t.toUpperCase())t=t.charAt(0)+t.slice(1).toLowerCase();return t;};
 function chapterName(){const md=modeName(mode);
  try{if(cu3Custom())return'A Life on the Island';}catch(_){}
  try{if(hr3Heir()||(dayCount<=1&&HR3&&((HR3.start&&!HR3.start.custom)||HR3.heirStart)))return'The Heir’s Time';}catch(_){}
  try{if(typeof dark108On==='function'&&dark108On()){const n=darkNext108();return'The Dark Path'+(n&&n.title?' · '+n.title:'');}}catch(_){}
  try{if(typeof campaignOn70==='function'&&campaignOn70()){
   const el=document.getElementById('obj837');
   if(el&&!el.classList.contains('hidden')){const sm=(el.querySelector('small')||{}).textContent||'',b=((el.querySelector('b')||{}).textContent||'').trim();
    const head=cap(sm.replace(/^\s*(first light|the dark path)\s*·\s*/i,''));
    if(head&&!/^ash vale$/i.test(head))return'First Light · '+head;if(b)return'First Light · '+b;}
   if(CAMP70.complete)return'First Light · the first account is settled';
   const t=beaLabel105('chapter.'+campaignStage70());return'First Light'+(t&&!/^chapter\./.test(t)?' · '+t:'');}}catch(_){}
  return md;}
 const total=()=>Object.values(all()).reduce((n,L)=>n+(L?L.length:0),0);
 function capture(kind){if(!running||demo94IsSandbox())return null;const n=curSlot,data=localStorage.getItem(slotKey(n));if(!data)return null;const m=metaAll()[n]||{};
  return{n,data,img:shot(),meta:{kind,title:chapterName(),day:dayCount,clock:clockText(),mode,name:m.name||'World '+n,pop:villagers().length}};}
 function capStored(n,kind){const data=localStorage.getItem(slotKey(n));if(!data)return null;const m=metaAll()[n]||{};return{n,data,img:null,meta:{kind,title:m.title||(m.mode?modeName(m.mode):''),day:m.day||1,clock:'',mode:m.mode,name:m.name||'World '+n,pop:m.pop||0}};}
 function remove(n,id){try{localStorage.removeItem(ptKey(n,id));localStorage.removeItem(shotKey(n,id));}catch(_){}const a=all();a[n]=(a[n]||[]).filter(p=>p.id!==id);if(!a[n].length)delete a[n];setAll(a);}
 function commit(c){const id=Date.now();try{localStorage.setItem(ptKey(c.n,id),c.data);if(c.img)localStorage.setItem(shotKey(c.n,id),c.img);}catch(_){return null;}
  const a=all(),L=a[c.n]||[];L.push({id,...c.meta,shot:!!c.img});a[c.n]=L;setAll(a);return id;}
 function allPoints(){const out=[];const a=all();for(const n of Object.keys(a))for(const p of a[n]||[])out.push({n:+n,...p});return out.sort((p,q)=>q.id-p.id);}
 function thumb(n,p,w){const img=p.shot?localStorage.getItem(shotKey(n,p.id)):null;return img?'<img src="'+img+'" alt="" style="width:'+w+'px;height:auto;border-radius:6px;flex:none">':'<div style="width:'+w+'px;height:'+Math.round(w*.56)+'px;border-radius:6px;background:rgba(0,0,0,.25);flex:none"></div>';}
 /* make room: done(true) once the new point is kept, done(false) if the player chose not to keep one */
 function withRoom(c,why,done){if(!c){done(false);return;}if(total()<MAX){done(!!commit(c));return;}
  const rows=allPoints().map(p=>'<div class="pt1122" style="display:flex;gap:.6rem;align-items:center;margin:.35rem 0">'+thumb(p.n,p,112)+'<div style="flex:1"><b>'+esc(title(p))+'</b><br><small>'+esc(p.name||'World '+p.n)+' · '+esc(label(p))+' · Day '+(p.day||1)+(p.clock?' · '+p.clock:'')+' · '+esc(when(p.id))+'</small><br>'+
    '<button class="btn sm pri" data-over1122="'+p.n+':'+p.id+'">Overwrite with this moment</button> <button class="btn sm" data-del1122="'+p.n+':'+p.id+'">Delete</button></div></div>').join('');
  showScreen('<div class="panel wide"><h2>All '+MAX+' save points are used</h2><p>'+esc(why)+' Overwrite one with this moment, or delete one to make room.</p>'+
   '<div style="display:flex;gap:.6rem;align-items:center;margin:.4rem 0">'+(c.img?'<img src="'+c.img+'" alt="" style="width:112px;border-radius:6px">':'')+'<small><b>'+esc(c.meta.title||'')+'</b><br>This moment: day '+c.meta.day+(c.meta.clock?' · '+c.meta.clock:'')+'</small></div>'+rows+
   '<button class="btn" data-skip1122="1">Don’t keep a save point this time</button></div>',true);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.skip1122){done(false);return;}
   const key=d.over1122||d.del1122;if(!key)return;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=d.over1122?'Tap again to overwrite':'Tap again to delete';return;}
   const [n,id]=key.split(':').map(Number);remove(n,id);done(!!commit(c));};}
 function afterSave(kept){try{closePanel();}catch(_){}if(kept)toast('points','Save point kept ('+total()+' of '+MAX+').',2600);}
 {const old=saveGame;saveGame=function(msg){const r=old.apply(this,arguments);try{if(msg&&running&&!demo94IsSandbox()){const c=capture('save');if(c){if(total()<MAX){if(commit(c))toast('points','Save point: '+c.meta.title+' ('+total()+' of '+MAX+').',2600);}else withRoom(c,'You saved the game.',afterSave);}}}catch(_){}return r;};}
 /* deleting a world deletes its save points */
 {const old=metaSet;metaSet=function(n,m){if(m===null){for(const p of all()[n]||[])remove(n,p.id);}
  /* the world's own save is named after its chapter too */
  else if(m&&typeof m==='object'&&!m.title&&running&&n===curSlot&&!demo94IsSandbox()){try{m.title=chapterName();}catch(_){}}return old.apply(this,arguments);};}
 /* a new world started in a slot clears the old world's save points */
 {const old=startGame;startGame=function(newMode,cont){try{if(newMode&&!cont){const n=curSlot;for(const p of all()[n]||[])remove(n,p.id);}}catch(_){}return old.apply(this,arguments);};}
 function goBack(n,id){const data=localStorage.getItem(ptKey(n,id));if(!data){toast('points','That save point could not be read.',4000);return;}const p=list(n).find(q=>q.id===id)||{};
  const go=()=>{try{localStorage.setItem(slotKey(n),data);localStorage.removeItem(slotKey(n)+'_checkpoint63');}catch(_){toast('points','Could not go back: storage refused the save.',4000);return;}
   try{metaSet(n,{day:p.day||1,mode:p.mode,pop:p.pop,title:p.title,t:Date.now()});}catch(_){}
   const done=()=>{curSlot=n;try{localStorage.setItem('hh_last',n)}catch(_){}closePanel();startGame(null,true);toast('points','Back to day '+(p.day||1)+(p.clock?', '+p.clock:'')+'.',4000);};
   const st=window.EsmaruStore;if(st)st.flush().then(done,done);else done();};
  /* keep where you are now as a save point first (it needs a free place among the 15, like any save) */
  let c=null;if(running&&curSlot===n){try{saveGame(false);c=capture('before');}catch(_){}}else{const cur=localStorage.getItem(slotKey(n));if(cur&&cur!==data)c=capStored(n,'before');}
  if(!c){go();return;}withRoom(c,'Before going back, the game keeps where you are now as a save point.',()=>go());}
 function when(t){try{return ago(t)}catch(_){return''}}
 const title=p=>p.title||(p.mode?modeName(p.mode):'Saved');
 const label=p=>p.kind==='before'?'kept before going back':'saved';
 function panel(n,back){const L=list(n),m=metaAll()[n]||{};
  const rows=L.map(p=>{const img=p.shot?localStorage.getItem(shotKey(n,p.id)):null;
   return '<div class="pt1122" style="display:flex;gap:.6rem;align-items:center;margin:.35rem 0">'+(img?'<img src="'+img+'" alt="" style="width:136px;height:auto;border-radius:6px;flex:none">':'<div style="width:136px;height:76px;border-radius:6px;background:rgba(0,0,0,.25);flex:none"></div>')+
    '<div style="flex:1"><b>'+esc(title(p))+'</b><br><small>'+esc(label(p).charAt(0).toUpperCase()+label(p).slice(1))+' · Day '+(p.day||1)+(p.clock?' · '+p.clock:'')+' · '+(p.pop||0)+' villagers · '+esc(when(p.id))+'</small><br><button class="btn sm" data-back1122="'+p.id+'">Go back to this moment</button></div></div>';}).join('');
  showScreen('<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>'+esc(m.name||'World '+n)+' · save points</h2><button class="btn sm" data-x1122="1">Back</button></div>'+
   '<p class="small">Each save keeps the moment you saved, with a picture. Going back keeps where you are now as a save point too. '+total()+' of '+MAX+' save points used, across all worlds.</p>'+(rows||'<p>No save points yet. Save the game from the pause menu to make one.</p>')+'</div>',true);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x1122){back();return;}const id=+b.dataset.back1122;if(!id)return;
   if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to go back';return;}goBack(n,id);};}
 /* the worlds screen: the latest picture on each world, and a save points button */
 {const old=openWorlds;openWorlds=function(){const r=old.apply(this,arguments);try{for(const row of scr.querySelectorAll('.wslot')){const b=row.querySelector('[data-play]');if(!b)continue;const n=+b.dataset.play,L=list(n);
     const mt=(metaAll()[n]||{}).title,sm=row.querySelector('small');if(mt&&sm&&!sm.dataset.t1122){sm.dataset.t1122='1';const md=modeName((metaAll()[n]||{}).mode);sm.textContent=sm.textContent.indexOf(md)===0?mt+sm.textContent.slice(md.length):mt+' · '+sm.textContent;}if(!L.length||row.querySelector('.pts1122'))continue;
     const latest=L.find(p=>p.shot),img=latest&&localStorage.getItem(shotKey(n,latest.id));if(img){const im=document.createElement('img');im.src=img;im.alt='';im.className='pts1122';im.style.cssText='width:96px;height:auto;border-radius:5px;margin-right:.5rem;flex:none';row.insertBefore(im,row.firstChild);}
     const pb=document.createElement('button');pb.className='btn sm pts1122';pb.textContent='Save points ('+L.length+')';pb.title=title(L[0]);pb.onclick=ev=>{ev.stopPropagation();panel(n,()=>openWorlds());};b.parentNode.appendChild(pb);}}catch(_){}return r;};}
 /* the pause menu */
 HH.on('openPause:after',function(){try{if(!running||demo94IsSandbox()||document.getElementById('pts1122p'))return;const p=scr.querySelector('.panel');if(!p)return;const b=document.createElement('button');b.id='pts1122p';b.className='btn';b.textContent='Save points: go back to an earlier moment';b.onclick=()=>panel(curSlot,()=>{try{openPause()}catch(_){closePanel()}});p.appendChild(b);}catch(_){}},{id:'points1122/pause',owner:'claudeA',order:1122});
 /* the pause hub (the menu Start and Escape open now) gets the same button; the old pause panel above is kept for where it still opens */
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments);try{const box=document.querySelector('#hh1202-hub .hh1202-buttons');
   if(running&&!demo94IsSandbox()&&box&&!document.getElementById('pts1122-hub')){const b=document.createElement('button');b.id='pts1122-hub';b.className='btn';const n=list(curSlot).length;b.textContent='Save points'+(n?' ('+n+')':'')+': go back to an earlier moment';
    b.onclick=()=>h.runWorld(()=>panel(curSlot,()=>{try{closePanel();h.openHub();}catch(_){closePanel();}}));box.appendChild(b);}}catch(_){}return r;};}
 HH.points1122={capture,commit,withRoom,list,all:allPoints,total,remove,goBack,panel};
})();
/* ===================== [SAVE POINTS v1.12.2] END ===================== */
