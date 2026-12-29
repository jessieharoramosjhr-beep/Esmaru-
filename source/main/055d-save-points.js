/* ===================== [SAVE POINTS v1.12.2] BEGIN ===================== */
/* Every time you save by hand, a save point is kept: the whole save, with a screenshot of that moment. The worlds
   screen and the pause menu list a world's save points; choosing one takes you back to that moment. Before going
   back, where you are now is kept as a save point too. There are 15 save points in total across all worlds; when
   they are used up, saving asks you to overwrite or delete one. They live in the large save store (store.js).
   The autosave (fix, 15 Dec): each world has ONE autosave, separate from the 15 hand-made save points and not counted
   among them. It overwrites itself: every few minutes of play, on Save & quit, and just before going back to an
   earlier moment (so going back can always be undone). Before this, Save & quit and every go-back each made a new save
   point, so playing normally filled all 15 with saves the player never chose. The autosave has its own picture, and
   the worlds screen shows a picture for every world, not only for worlds that already had save points. */
(function(){
 'use strict';
 const MAX=15,IDX_KEY='hh_points',AUTO_KEY='hh_autos',AUTO_EVERY=180000;
 const all=()=>{try{return JSON.parse(localStorage.getItem(IDX_KEY)||'{}')}catch(_){return{}}};
 const setAll=a=>{try{localStorage.setItem(IDX_KEY,JSON.stringify(a))}catch(_){}};
 const list=n=>(all()[n]||[]).slice().sort((a,b)=>b.id-a.id);
 const ptKey=(n,id)=>id==='auto'?slotKey(n)+'_auto':slotKey(n)+'_pt'+id,shotKey=(n,id)=>'hh_shot_'+n+'_'+id;
 /* the one autosave per world: its index entry, its data (slot + '_auto') and its picture (hh_shot_n_auto) */
 const autos=()=>{try{return JSON.parse(localStorage.getItem(AUTO_KEY)||'{}')}catch(_){return{}}};
 const autoOf=n=>{const a=autos()[n];return a&&localStorage.getItem(ptKey(n,'auto'))?{id:'auto',...a}:null;};
 function autoDrop(n){try{localStorage.removeItem(ptKey(n,'auto'));localStorage.removeItem(shotKey(n,'auto'));const a=autos();delete a[n];localStorage.setItem(AUTO_KEY,JSON.stringify(a));}catch(_){}}
 const esc=htmlText67;
 const clockText=()=>{const h=gameHour(),hh=Math.floor(h),mm=Math.floor((h-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');};
 /* the screenshot: draw one fresh frame and copy it while the drawing buffer still holds it */
 function shot(){try{if(typeof render==='function')render();const w=320,h=Math.max(1,Math.round(320*cv.height/Math.max(1,cv.width)));const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');g.drawImage(cv,0,0,w,h);
   /* a frame that came back empty (the drawing buffer already handed to the screen) is no picture: say so instead of
      keeping a black square, so the caller keeps the last good picture */
   const px=g.getImageData(0,0,w,h).data;let lit=0;for(let i=0;i<px.length;i+=64)if(px[i]+px[i+1]+px[i+2]>9)lit++;if(lit<3)return null;
   return c.toDataURL('image/jpeg',.72);}catch(_){return null;}}
 /* the same for the autosave that comes by itself in play: no picture is drawn for it. The next one that is drawn anyway is copied, looked at a few pictures later, when the graphics chip is through with it, and turned into
    a JPEG beside the game. Drawing one more and reading it back at once made the longest stop at the end of the birthday supper: 40 to 50 ms on top of the save (29 Dec 2026, docs/PERFORMANCE-MISTAKES.md) */
 let later=null;
 function shotLater(n){const a=autos()[n];if(a)later={n,t:a.t,c:null,wait:8,tries:3};}
 function shotStep(){const q=later;if(!q||L116.refl)return;   /* the reflection in the water is drawn with render() as well, before the picture itself: the canvas is still empty then */
  if(!running||curSlot!==q.n){later=null;return;}if(!q.c&&(paused||inMenu))return;   /* never under a menu: when it is closed again */
  if(!q.c){const w=320,h=Math.max(1,Math.round(320*cv.height/Math.max(1,cv.width))),c=document.createElement('canvas');c.width=w;c.height=h;q.g=c.getContext('2d');q.g.drawImage(cv,0,0,w,h);q.c=c;return;}
  if(--q.wait>0)return;later=null;const px=q.g.getImageData(0,0,q.c.width,q.c.height).data;let lit=0;for(let i=0;i<px.length;i+=64)if(px[i]+px[i+1]+px[i+2]>9)lit++;if(lit<3){if(--q.tries>0){q.c=null;q.wait=8;later=q;}return;}   /* came out empty: the next one */
  q.c.toBlob(b=>{if(!b)return;const r=new FileReader();r.onload=()=>{try{const a=autos(),m=a[q.n];if(!m||m.t!==q.t)return;   /* another autosave, or none, since */
   localStorage.setItem(shotKey(q.n,'auto'),r.result);m.shot=true;localStorage.setItem(AUTO_KEY,JSON.stringify(a));}catch(_){}};r.readAsDataURL(b);},'image/jpeg',.72);}
 HH.on('render:after',function(){if(later)try{shotStep()}catch(_){later=null}},{id:'savepoints/autosave-picture',owner:'claudeA',order:900010});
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
 function capture(kind,plain){if(!running||demo94IsSandbox())return null;const n=curSlot,data=localStorage.getItem(slotKey(n));if(!data)return null;const m=metaAll()[n]||{};
  return{n,data,img:plain?null:shot(),meta:{kind,title:chapterName(),day:dayCount,clock:clockText(),mode,name:m.name||'World '+n,pop:villagers().length}};}
 function capStored(n,kind){const data=localStorage.getItem(slotKey(n));if(!data)return null;const m=metaAll()[n]||{};return{n,data,img:null,meta:{kind,title:m.title||(m.mode?modeName(m.mode):''),day:m.day||1,clock:'',mode:m.mode,name:m.name||'World '+n,pop:m.pop||0}};}
 function remove(n,id){try{localStorage.removeItem(ptKey(n,id));localStorage.removeItem(shotKey(n,id));}catch(_){}const a=all();a[n]=(a[n]||[]).filter(p=>p.id!==id);if(!a[n].length)delete a[n];setAll(a);}
 function commit(c){const id=Date.now();try{localStorage.setItem(ptKey(c.n,id),c.data);if(c.img)localStorage.setItem(shotKey(c.n,id),c.img);}catch(_){return null;}
  const a=all(),L=a[c.n]||[];L.push({id,...c.meta,shot:!!c.img});a[c.n]=L;setAll(a);return id;}
 /* write the world's autosave over itself. c from capture('auto') or capStored; a missing picture keeps the old one only
    when it is of the same moment, otherwise the old picture goes (a wrong picture is worse than none) */
 function autoWrite(c,why){if(!c)return false;try{localStorage.setItem(ptKey(c.n,'auto'),c.data);if(c.img)localStorage.setItem(shotKey(c.n,'auto'),c.img);else localStorage.removeItem(shotKey(c.n,'auto'));}catch(_){return false;}
  const a=autos();a[c.n]={t:Date.now(),...c.meta,kind:'auto',why:why||'',shot:!!c.img};try{localStorage.setItem(AUTO_KEY,JSON.stringify(a));}catch(_){return false;}lastAuto=Date.now();return true;}
 let lastAuto=Date.now();
 function autoSave(why){try{if(!running||demo94IsSandbox())return false;const soon=why==='timer',c=capture('auto',soon),r=autoWrite(c,why);if(r&&soon)shotLater(c.n);return r;}catch(_){return false;}}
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
 {const old=saveGame;saveGame=function(msg){const r=old.apply(this,arguments);
   /* the quiet saves (every 25 s and at story beats) refresh the autosave every few minutes of play, with a picture
      taken while the world is on screen (not under a menu) */
   try{if(!msg&&r!==false&&running&&!paused&&!inMenu&&Date.now()-lastAuto>AUTO_EVERY&&!demo94IsSandbox())autoSave('timer');}catch(_){}
   try{if(msg&&running&&!demo94IsSandbox()){const c=capture('save');if(c){if(total()<MAX){if(commit(c))toast('points','Save point: '+c.meta.title+' ('+total()+' of '+MAX+').',2600);}else withRoom(c,'You saved the game.',afterSave);}}}catch(_){}return r;};}
 /* deleting a world deletes its save points */
 {const old=metaSet;metaSet=function(n,m){if(m===null){for(const p of all()[n]||[])remove(n,p.id);autoDrop(n);}
  /* the world's own save is named after its chapter too */
  else if(m&&typeof m==='object'&&!m.title&&running&&n===curSlot&&!demo94IsSandbox()){try{m.title=chapterName();}catch(_){}}return old.apply(this,arguments);};}
 /* a new world started in a slot clears the old world's save points */
 {const old=startGame;startGame=function(newMode,cont){try{if(newMode&&!cont){const n=curSlot;for(const p of all()[n]||[])remove(n,p.id);autoDrop(n);}}catch(_){}return old.apply(this,arguments);};}
 function goBack(n,id){const data=localStorage.getItem(ptKey(n,id));if(!data){toast('points','That save point could not be read.',4000);return;}const p=id==='auto'?(autoOf(n)||{}):(list(n).find(q=>q.id===id)||{});
  const go=()=>{try{localStorage.setItem(slotKey(n),data);localStorage.removeItem(slotKey(n)+'_checkpoint63');}catch(_){toast('points','Could not go back: storage refused the save.',4000);return;}
   try{metaSet(n,{day:p.day||1,mode:p.mode,pop:p.pop,title:p.title,t:Date.now()});}catch(_){}
   const done=()=>{curSlot=n;try{localStorage.setItem('hh_last',n)}catch(_){}closePanel();startGame(null,true);toast('points','Back to day '+(p.day||1)+(p.clock?', '+p.clock:'')+'.',4000);};
   const st=window.EsmaruStore;if(st)st.flush().then(done,done);else done();};
  /* where you are now goes into the world's autosave first (it overwrites the autosave, and takes none of the 15), so
     going back can be undone from the autosave. The data to go back to was read above, so going back to the autosave
     itself swaps the two moments. */
  let c=null;if(running&&curSlot===n){try{saveGame(false);c=capture('auto');}catch(_){}}else{const cur=localStorage.getItem(slotKey(n));if(cur&&cur!==data)c=capStored(n,'auto');}
  if(c)autoWrite(c,'before');go();}
 function when(t){try{return ago(t)}catch(_){return''}}
 const title=p=>p.title||(p.mode?modeName(p.mode):'Saved');
 const label=p=>p.kind==='auto'?(p.why==='before'?'autosave · kept before going back':p.why==='quit'?'autosave · saved on quitting':'autosave'):p.kind==='before'?'kept before going back':'saved';
 function panel(n,back){const A=autoOf(n),L=(A?[A]:[]).concat(list(n)),m=metaAll()[n]||{};
  const rows=L.map(p=>{const img=p.shot?localStorage.getItem(shotKey(n,p.id)):null;
   return '<div class="pt1122" style="display:flex;gap:.6rem;align-items:center;margin:.35rem 0">'+(img?'<img src="'+img+'" alt="" style="width:136px;height:auto;border-radius:6px;flex:none">':'<div style="width:136px;height:76px;border-radius:6px;background:rgba(0,0,0,.25);flex:none"></div>')+
    '<div style="flex:1"><b>'+esc(title(p))+'</b><br><small>'+esc(label(p).charAt(0).toUpperCase()+label(p).slice(1))+' · Day '+(p.day||1)+(p.clock?' · '+p.clock:'')+' · '+(p.pop||0)+' villagers · '+esc(when(p.id==='auto'?p.t:p.id))+'</small><br><button class="btn sm" data-back1122="'+p.id+'">Go back to this moment</button></div></div>';}).join('');
  showScreen('<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>'+esc(m.name||'World '+n)+' · save points</h2><button class="btn sm" data-x1122="1">Back</button></div>'+
   '<p class="small">Each save keeps the moment you saved, with a picture. The autosave is separate: one per world, it overwrites itself every few minutes, when you save and go to the title, and before you go back, and it does not count. '+total()+' of '+MAX+' save points used, across all worlds.</p>'+(rows||'<p>No save points yet. Save the game from the pause menu to make one.</p>')+'</div>',true);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x1122){back();return;}const id=b.dataset.back1122==='auto'?'auto':+b.dataset.back1122;if(!id)return;
   if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to go back';return;}goBack(n,id);};}
 /* the worlds screen: the latest picture on each world, and a save points button */
 {const old=openWorlds;openWorlds=function(){const r=old.apply(this,arguments);try{for(const row of scr.querySelectorAll('.wslot')){const b=row.querySelector('[data-play]');if(!b)continue;const n=+b.dataset.play,L=list(n);
     const mt=(metaAll()[n]||{}).title,sm=row.querySelector('small');if(mt&&sm&&!sm.dataset.t1122){sm.dataset.t1122='1';const md=modeName((metaAll()[n]||{}).mode);sm.textContent=sm.textContent.indexOf(md)===0?mt+sm.textContent.slice(md.length):mt+' · '+sm.textContent;}const A=autoOf(n);if((!L.length&&!A)||row.querySelector('.pts1122'))continue;
     /* the newest picture of this world: its autosave, its last hand save, or its newest save point */
     const latest=L.find(p=>p.shot),pics=[];if(A&&A.shot)pics.push([A.t,shotKey(n,'auto')]);const ml=localStorage.getItem('hh_shot_'+n+'_latest');if(ml)pics.push([(L[0]&&L[0].id)||0,'hh_shot_'+n+'_latest']);if(latest)pics.push([latest.id,shotKey(n,latest.id)]);
     pics.sort((a,b)=>b[0]-a[0]);let img=null;for(const q of pics){img=localStorage.getItem(q[1]);if(img)break;}if(img){const im=document.createElement('img');im.src=img;im.alt='';im.className='pts1122';im.style.cssText='width:96px;height:auto;border-radius:5px;margin-right:.5rem;flex:none';row.insertBefore(im,row.firstChild);}
     const pb=document.createElement('button');pb.className='btn sm pts1122';pb.textContent='Save points ('+L.length+(A?' + autosave':'')+')';pb.title=title(L[0]||A);pb.onclick=ev=>{ev.stopPropagation();panel(n,()=>openWorlds());};b.parentNode.appendChild(pb);}}catch(_){}return r;};}
 /* the pause menu */
 HH.on('openPause:after',function(){try{if(!running||demo94IsSandbox()||document.getElementById('pts1122p'))return;const p=scr.querySelector('.panel');if(!p)return;const b=document.createElement('button');b.id='pts1122p';b.className='btn';b.textContent='Save points: go back to an earlier moment';b.onclick=()=>panel(curSlot,()=>{try{openPause()}catch(_){closePanel()}});p.appendChild(b);}catch(_){}},{id:'points1122/pause',owner:'claudeA',order:1122});
 /* the pause hub (the menu Start and Escape open now) gets the same button; the old pause panel above is kept for where it still opens */
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments);try{const box=document.querySelector('#hh1202-hub .hh1202-buttons');
   if(running&&!demo94IsSandbox()&&box&&!document.getElementById('pts1122-hub')){const b=document.createElement('button');b.id='pts1122-hub';b.className='btn';const n=list(curSlot).length;b.textContent='Save points'+(n?' ('+n+')':'')+': go back to an earlier moment';
    b.onclick=()=>h.runWorld(()=>panel(curSlot,()=>{try{closePanel();h.openHub();}catch(_){closePanel();}}));box.appendChild(b);}}catch(_){}return r;};}
 HH.points1122={capture,commit,withRoom,list,all:allPoints,total,remove,goBack,panel,autoSave,autoOf,autoDrop,shot};
})();
/* ===================== [SAVE POINTS v1.12.2] END ===================== */
