/* ===================== [THE HEIR AFTER FIRST LIGHT v1.12.3] BEGIN ===================== */
/* The Heir's Time from the title menu began only on the Dark Path. Jessie (8 Dec): it could be the Dark Path, but it could also
   be a continuation of First Light. The start now asks first which story came before.
   - The Dark Path: the existing questions and start (Don Álvaro's child, eighteen years on).
   - First Light: a First Light world is started, its first chapters are set as lived (the landing, first contact, the first
     account, the place at the fire), the founder's years are set from the answers (the terms with the Keilan, the tongues of
     the town, a partner and a child), and the founder dies of the coast fever. Then the handover First Light already has runs:
     eighteen years, the ships, the burials, and you play as the child. What was chosen is kept in the saved peoples data
     (P118.hr3s), so it survives reloads. */
(function(){
 'use strict';
 const H=()=>{try{return P118.hr3s||(P118.hr3s={})}catch(_){return{}}};
 const light=()=>H().past==='light';
 const LIGHT_Q=[
  {id:'terms',title:'What became of the terms with the Keilan?',opts:[
   ['kept','The terms held','The Keilan kept their houses, their ground and their water. The town grew beside them, not over them.'],
   ['worn','The terms wore thin','Every ship wanted more ground, and the founder gave a little of theirs each year.']]},
  {id:'tongue',title:'What was spoken in the town?',opts:[
   ['both','Both tongues','Keilan at the well and the fire, Castilian in the book. Anyone who worked was paid.'],
   ['castilian','Castilian in the book and the market','Keilan children learned Castilian to be paid. Some stopped answering in Keilan.']]},
  {id:'heir',title:'Who is the heir?',opts:[
   ['df','The founder’s daughter, by a settler','Her other parent came on the second ship.'],
   ['sf','The founder’s son, by a settler','His other parent came on the second ship.'],
   ['dk','The founder’s daughter, of two hearths','Her other parent is Keilan, and chose the founder.'],
   ['sk','The founder’s son, of two hearths','His other parent is Keilan, and chose the founder.']]}];
 const PAST={title:'Which story came before?',opts:[
  ['light','First Light','The founder came ashore, learned to be understood and asked before building. Settlers and Keilan share Valle de la Ceniza.'],
  ['dark','The Dark Path','Don Álvaro de Lerma took the island, and the Castilians hold it.']]};
 function panelBox(){const box=document.createElement('div');box.id='hr3start';box.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.72);overflow:auto';return box;}
 function ask(box,head,Q,n,of,pickFn,back){box.innerHTML='<div class="panel" style="max-width:540px"><h2>The heir’s time</h2><p class="small">'+htmlText67(head)+(of?' '+n+' of '+of:'')+'</p><h3>'+htmlText67(Q.title)+'</h3><div id="hr3opts"></div><button class="btn" id="hr3back">Back</button></div>';
  const o=box.querySelector('#hr3opts');for(const [k,label,sub] of Q.opts){const b=document.createElement('button');b.className='btn pri';b.dataset.k=k;b.innerHTML=htmlText67(label)+'<small>'+htmlText67(sub)+'</small>';b.onclick=e=>{e.stopPropagation();pickFn(k);};o.appendChild(b);}
  box.querySelector('#hr3back').onclick=e=>{e.stopPropagation();back();};}
 const oldPanel=hr3StartPanel;
 hr3StartPanel=function(){const box=panelBox();document.body.appendChild(box);const self=this,args=arguments;
  const first=()=>ask(box,'Eighteen years on. The founder is dead of the coast fever, and their child is 18.',PAST,0,0,k=>{if(k==='dark'){box.remove();oldPanel.apply(self,args);return;}lightQ(0,{});},()=>box.remove());
  const lightQ=(i,ans)=>{const Q=LIGHT_Q[i];ask(box,'First Light, eighteen years on. The founder made terms with the Keilan and built Valle de la Ceniza beside them.',Q,i+1,LIGHT_Q.length,k=>{ans[Q.id]=k;if(i+1<LIGHT_Q.length){lightQ(i+1,ans);return;}
    box.remove();const A=Object.assign({},ans,{past:'light'});HR3.start=A;try{localStorage.setItem('hr3start',JSON.stringify(A));}catch(_){}startCampaign70('firstLight');},()=>{if(i>0)lightQ(i-1,ans);else first();});};
  first();};
 /* the menu button no longer says it is the Dark Path only */
 setInterval(()=>{try{const b=document.getElementById('newHeir1193');if(!b||b.dataset.light1123)return;b.dataset.light1123='1';const sm=b.querySelector('small');if(sm)sm.textContent='Eighteen years on, after First Light or the Dark Path';
   b.dataset.desc94='Begin as the founder’s child at 18. Choose the story that came before (First Light or the Dark Path), what became of the Keilan, and who you are.';}catch(_){}},1000);
 /* ---- the First Light start ---- */
 function founderSex(){try{return FAM.sex||(playerDNA().frame<.5?'f':'m');}catch(_){return'm';}}
 function surname(){const w=String(FAM.me||'').trim().split(/\s+/);return w.length>1?w.slice(1).join(' '):'';}
 const oldStaged=hr3StagedStart;
 /* the Dark Path heir (and A Life on the Island, which starts the same way) had the same trouble: eighteen years on, the
    shore landing still waited to be unloaded and the first contact still watched from the trees. Before its own start runs,
    the world is saved with those chapters lived and loaded once; its start then runs as before. hr3start stays in storage
    so the start is read again after the load. */
 hr3StagedStart=function(){const A=HR3.start;if(!A)return oldStaged.apply(this,arguments);
  if(A.past!=='light'){const h=H();if(h.preSettled)return oldStaged.apply(this,arguments);
   h.past=A.custom?'custom':'dark';h.preSettled=1;HR3.start=null;
   /* written again here: on the title screen the live menu world refuses every storage write, so the menu's copy was never kept */
   try{localStorage.setItem('hr3start',JSON.stringify(A));}catch(_){}
   try{if(CINE84.on)cine84Stop('heir1193');if(CINE69.scene)endStoryScene69(false);if(inMenu)closePanel();}catch(_){}
   /* the start is read again from storage once the world has loaded (HR3.started is cleared only then, so it cannot run twice) */
   setTimeout(()=>{try{saveGame(false);}catch(_){}let gone=false;const st=window.EsmaruStore,go=()=>{if(gone)return;gone=true;HR3.started=0;try{startGame(null,true);}catch(_){}};if(st)st.flush(1500).then(go,go);else go();},200);return true;}
  HR3.start=null;HR3.heirStart=A;try{localStorage.removeItem('hr3start');}catch(_){}
  try{if(CINE84.on)cine84Stop('heir1193');if(CINE69.scene)endStoryScene69(false);if(inMenu)closePanel();}catch(_){}
  try{const h=H();h.past='light';h.terms=A.terms;h.tongue=A.tongue;h.heir=A.heir;h.settle=1;h.fever=1;
   /* the founder's first chapters, lived */
   CAMP70.complete=true;CAMP70.repair&&(CAMP70.repair.done=true);
   P118.law=A.tongue==='castilian'?{tongue:'banned',faith:'free',pay:'low'}:{tongue:'allowed',faith:'free',pay:'low'};
   try{if(A.terms==='worn')addStanding('originals',-12,'the terms that wore thin in the founder’s years',{public:true});else addStanding('originals',8,'the terms the founder kept',{public:true});}catch(_){}
   /* a partner and a child */
   const two=A.heir==='dk'||A.heir==='sk',fs=founderSex(),ps=fs==='f'?'m':'f';let mate=null;
   if(two)mate=villagers().find(e=>e.v&&e.v.native63&&!e.dead&&e.v.sex===ps&&(e.v.age??30)>=18&&(e.v.age??30)<=40&&!e.v.spouse);
   if(!mate){mate=spawnMob('villager',P.x+1,P.y,P.z);initVillager(mate,ps==='f'?{name:'Teresa Lugo',age:26,sex:'f',mood:70}:{name:'Tomás Lugo',age:28,sex:'m',mood:70});}
   FAM.partner=mate.v.name;mate.v.spouse=FAM.me;mate.v.hr3wife=1;
   const before=myKids().length;birth();const k=myKids()[before]||myKids()[0];const sex=(A.heir==='df'||A.heir==='dk')?'f':'m';
   if(k){const used=new Set(villagers().map(e=>e.v&&e.v.name)),L=sex==='f'?['Catalina','Leonor','Beatriz','Inés','Juana','Elvira','Isabel','Mencía','Constanza','Aldonza']:['Diego','Rodrigo','Alonso','Gonzalo','Martín','Fernando','Pedro','Sancho','Lope','Íñigo'];
    const free=L.filter(n=>!used.has(n)),nm=free[Math.floor(Math.random()*free.length)]||L[0],sn=surname();k.v.name=sn?nm+' '+sn:nm;k.v.sex=sex;
    try{if(k.v.dna){const o=k.v.dna;if(o.sex!==sex&&typeof randomDNA==='function'){const n=randomDNA(sex);for(const key of ['skin','skinRGB','islandBorn115','eye','freckles'])if(o[key]!==undefined)n[key]=o[key];n.uid=o.uid;k.v.dna=n;}k.v.dna.sex=sex;k.v.dna._v=(o._v||0)+1;}}catch(_){}
    if(two){try{k.v.parents66=(k.v.parents66||[]).concat([{id:familyId66x(mate),name:mate.v.name}]);k.v.hr3TwoHearths=1;}catch(_){}}}
   hr3Hit('lightStart');
  }catch(err){try{live3Err('hr3Light',err);}catch(_){}}
  /* save with the early chapters marked as lived, and load that save, so every chapter reads it the way it reads any save */
  setTimeout(()=>{try{saveGame(false);}catch(_){}const st=window.EsmaruStore,go=()=>{try{startGame(null,true);}catch(_){}};if(st)st.flush(1500).then(go,go);else go();},200);
  return true;};
 /* the saved chapters of a First Light heir's world: met, unloaded, camped, contact made, the place at the fire settled, no building lessons */
 const oldExtSave=extSave;
 extSave=function(){const d=oldExtSave.apply(this,arguments);try{const h=H();if(d&&(light()||h.preSettled||h.gen1193)){
   d.shore18=Object.assign({},d.shore18,{met:true,metDay:d.shore18&&d.shore18.metDay||dayCount,unloaded:true,camp:true,guiding:false,nightsFrom:0});
   d.contact18=Object.assign({},d.contact18,{prepared:true,approached:true,water:true,following:0,phase:'none'});
   d.chapter19=Object.assign({},d.chapter19,{on:true,completed:true});
   if(d.buildGuide16)d.buildGuide16.guide=false;}}catch(_){}return d;};
 /* after the reload: the founder dies of the coast fever, and First Light's own handover offers the child */
 HH.on('tick:after',function(){try{const h=H();if(!h.settle||!running||inMenu||!light())return;if(CINE84.on||CINE69.scene)return;h.settle=0;HR3.fever=1;
   setTimeout(()=>{try{hideScreen();inMenu=false;paused=false;setHud(true);}catch(_){}try{damagePlayer(999,'fever');}catch(_){}
    let n=0;const click=()=>{try{const b=[...document.querySelectorAll('#screen button')].find(b=>/^Play as/.test(b.textContent));if(b){b.click();return;}}catch(_){}if(n++<40)setTimeout(click,500);};setTimeout(click,600);},600);
  }catch(_){}},{id:'heir1123/fever',owner:'claudeA',order:112301});
 HH.on('extLoad:after',function(){try{if(light()&&H().fever)HR3.fever=1;}catch(_){}},{id:'heir1123/load',owner:'claudeA',order:112302});
 /* the years between, in a First Light world */
 const oldStory=hr3Story;
 hr3Story=function(Y,me){let L=[];try{L=oldStory.apply(this,arguments)||[];}catch(_){}if(!light())return L;const h=H(),add=[];
  add.push(h.terms==='worn'?'The terms wore thin. Each ship asked for ground, and '+me+' gave a little every year. The Keilan remember which fields were theirs.':'The terms held. The Keilan kept their houses and their water, and the town grew beside them.');
  add.push(h.tongue==='castilian'?'Castilian is the tongue of the book and the market. The Keilan children learned it to be paid.':'Both tongues are spoken in Valle de la Ceniza: Keilan at the well and the fire, Castilian in the book.');
  return add.concat(L);};
 /* the heir's questions answer to a controller: the panel sits above the title screen, so the controller kept moving
    through the title buttons underneath it */
 HH.on('padRoot:filter',function(r){const b=document.getElementById('hr3start');return b&&b.isConnected&&b.querySelector('button')?b:r;},{id:'heir1123/pad',owner:'claudeA',stage:'padRoot#codex1185'});
 /* the heir menu notebook: a First Light heir's time is not the Dark Path */
 HH.heir1123={light,state:()=>Object.assign({},H())};
})();
/* ===================== [THE HEIR AFTER FIRST LIGHT v1.12.3] END ===================== */
