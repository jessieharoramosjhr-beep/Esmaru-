/* A manual save is a durable world snapshot plus its frame, through either menu.
   Automatic story/checkpoint writes remain quiet and do not consume save points. */
(()=>{
 const old=saveGame;let pending=null;
 const css=document.createElement('style');css.textContent='html body.hhclean #topbtns #bPause,html body #topbtns #bPause{display:none!important;pointer-events:none!important}';document.head.append(css);const corner=document.getElementById('bPause');if(corner){corner.setAttribute('aria-hidden','true');corner.tabIndex=-1;}
 async function manual(){if(pending)return pending;if(!running||demo94IsSandbox()||SURV63.pending||SURV63.restoring){toast('save','A save cannot be made during this transition.',3500);return{ok:false};}
  pending=(async()=>{const slot=curSlot;try{toast('save','Saving this moment…',15000);if(old(false)===false)throw Error('The world snapshot could not be written');const c=HH.points1122.capture('save');if(!c||c.n!==slot)throw Error('No world snapshot was captured');
   /* the picture: when the frame came back empty, wait for the next drawn frame and take it again; a save is never
      refused for want of a picture (it was, and the save then failed) */
   if(!c.img){await new Promise(r=>requestAnimationFrame(()=>r()));c.img=HH.points1122.shot();}
   if(c.img)localStorage.setItem('hh_shot_'+slot+'_latest',c.img);let point=null;
   if(HH.points1122.total()<15){point=HH.points1122.commit(c);if(!point||!HH.points1122.list(slot).some(p=>p.id===point))throw Error('The saved moment index could not be stored');}
   else {inMenu=paused=true;await new Promise(resolve=>HH.points1122.withRoom(c,'The current game is saved. Choose where to keep this moment.',kept=>{if(kept)point=HH.points1122.list(slot).find(p=>localStorage.getItem(slotKey(slot)+'_pt'+p.id)===c.data)?.id||null;closePanel();resolve();}));}
   const keys=[slotKey(slot),'hh_shot_'+slot+'_latest'];if(point)keys.push(slotKey(slot)+'_pt'+point,'hh_shot_'+slot+'_'+point);
   if(window.EsmaruStore?.flushStrict)await EsmaruStore.flushStrict(keys);else if(window.EsmaruStore)await EsmaruStore.flush();
   toast('save','Game saved · day '+c.meta.day+' at '+c.meta.clock+(c.img?'. Picture and world state kept.':'. World state kept (no picture this time).'),4500);return{ok:true,slot,point,hasThumbnail:!!c.img};
  }catch(e){toast('save','Could not save this moment: '+(e.message||e)+'. Keep the game open and try again.',6500);return{ok:false,error:String(e.message||e)};}finally{pending=null;}})();return pending;
 }
 /* Save & quit: the world and its one autosave (with a picture), not a new save point. It used to make a save point
    every time, which filled the 15 with saves nobody chose (fix, 15 Dec). */
 async function quit(){if(!running||demo94IsSandbox())return{ok:true};if(SURV63.pending||SURV63.restoring){toast('save','A save cannot be made during this transition.',3500);return{ok:false};}
  try{const slot=curSlot;if(old(false)===false)throw Error('The world snapshot could not be written');HH.points1122.autoSave('quit');
   const keys=[slotKey(slot),slotKey(slot)+'_auto','hh_shot_'+slot+'_auto'];if(window.EsmaruStore?.flushStrict)await EsmaruStore.flushStrict(keys);else if(window.EsmaruStore)await EsmaruStore.flush();return{ok:true,slot};}
  catch(e){toast('save','Could not save before quitting: '+(e.message||e)+'.',6500);return{ok:false,error:String(e.message||e)};}}
 saveGame=function(msg){return msg?manual():old.apply(this,arguments);};HH.manualSave=manual;HH.quitSave=quit;HH.manualSavePending=()=>!!pending;
})();
/* The thumbnail refers to this state, including live actor health, facing and pose.
   Existing town/family/medical/blueprint records remain authoritative for identity. */
(()=>{let moment=null;const fields=['x','y','z','yaw','pitch','hp','anim','vx','vy','vz','onGround','inWater','headWater','hidden','working','state','stT','dirx','dirz','wantSp'],playerFields=[...fields,'energy','social','fun','hyg','blood107','eye','eyeS','bob','fall','flying'];
 const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>['string','boolean','number'].includes(typeof o[k])&&(typeof o[k]!=='number'||Number.isFinite(o[k]))).map(k=>[k,o[k]]));
 HH.on('extSave:filter',d=>{d.savedMoment1={player:pick(P,playerFields),actors:villagers().filter(e=>!e.dead).map(e=>({uid:dnaOf(e).uid,name:e.v.name,pose:pick(e,fields),activity:pick(e.v,['cur','act','sleeping','inside','inT'])}))};return d;},{id:'savedMoment:save',owner:'codex',order:230001});
 HH.on('extLoad:after',d=>{moment=d?.savedMoment1||null;},{id:'savedMoment:load',owner:'codex',order:230001});
 const finish=finishStart;finishStart=function(){const r=finish.apply(this,arguments);if(moment){if(moment.player)Object.assign(P,moment.player);for(const a of moment.actors||[]){const e=villagers().find(e=>dnaOf(e).uid===a.uid||e.v.name===a.name);if(e){Object.assign(e,a.pose);Object.assign(e.v,a.activity);}}moment=null;}return r;};
 HH.on('extReset:after',()=>moment=null,{id:'savedMoment:reset',owner:'codex',order:230001});
})();
