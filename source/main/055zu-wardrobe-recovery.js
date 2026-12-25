/* Knockout clothing loot uses the existing wardrobe and law identity system. */
const BORROWED_WEAR=(()=>{
 const api={error:null},bare={top:'bare',topC:14,sleeves:'short',bottom:'loin',botC:14,shoes:'bare',shoeC:0,head:'none',headC:14,belt:false,apron:false,cloak:false,accC:0},cache=new Map();
 const state=()=>CAMP70.borrowedWear1||=( {next:1,pieces:{},stripped:{},recognized:{}} );
 const down=e=>!!(e?.v&&!e.dead&&!e.hidden&&!e.carried63&&(e.v.age??30)>=18&&(e.ko72||e.brawl?.ko>0||e.cop?.ko>0||b106KO(e)));
 function canTake(e){return running&&!IN.on&&!BODY63.carry&&!BODY63.phase&&down(e)&&Math.hypot(e.x-P.x,e.z-P.z)<2.8&&!state().stripped[dnaOf(e).uid];}
 function register(piece){OUTFITS[piece.id]={n:piece.name+"’s clothing",pr:6,price:0,lvl:1,armor:0,d:'Taken clothing. Familiar faces and witnesses can still recognize you.'};}
 function equip(id){if(!state().pieces[id]||RIVER_BATH.active||BODY63.phase)return false;register(state().pieces[id]);law.outfit=id;releaseHeldInput();return true;}
 function take(e){if(!canTake(e))return false;const R=state(),dn=dnaOf(e),ok=outfitKeyFor(e),out=copy69(ok==='work'?workOutfit(dn,e)||dn.out[ok]:dn.out[ok]||dn.out.everyday);if(!out||out.top==='bare'&&out.bottom==='loin')return false;
  const id='borrowed1-'+R.next++,piece={id,name:e.v.name,source:dn.uid,group:groupOf(e),out,day:dayCount};R.pieces[id]=piece;R.stripped[dn.uid]=id;register(piece);law.wardrobe||=['tunic'];if(!law.wardrobe.includes(id))law.wardrobe.push(id);
  const witnesses=lawSeers(e.x,e.z,e);for(const w of witnesses)R.recognized[dnaOf(w).uid]=true;crime('robbery',e.x,e.z,e);closePanel();closeDlg();releaseHeldInput();
  panel70('Clothing taken','<p>The clothing is now in your wardrobe. Its owner is left in underclothes.</p>',[['borrowedWearNow1','Put on '+piece.name+'’s clothing',()=>{equip(id);closePanel();}],['borrowedWearKeep1','Keep it in the bag',closePanel]]);return true;
 }
 function profile(d,ok,eff){if(d.uid===playerDNA().uid&&!CHARLAB.on){if(RIVER_BATH.active||law.outfit==='bathRiver1')return bare;const piece=state().pieces[law.outfit];if(piece)return piece.out;
   const base=eff||d.out[ok]||d.out.everyday;if(!base)return bare;const styles={tunic:{top:'tunic',topC:0},cloak:{top:'tunic',topC:5,cloak:true},gambeson:{top:'tunic',topC:0},doublet:{top:'cotehardie',topC:4},noble:{top:'surcoat',topC:10}};return {...base,...styles[law.outfit],bottom:base.bottom==='loin'?'trousers':base.bottom,shoes:base.shoes==='bare'?'shoes':base.shoes};}
  return state().stripped[d.uid]?bare:eff||d.out[ok]||d.out.everyday;
 }
 /* Only substitute a copy when the clothing really differs (the player's wardrobe, or someone whose clothes were taken).
    Everyone else keeps their own DNA object: other wrappers recognise people by identity (CHARLAB.people[i].dn===dn in the
    Pale capture and the bath preview), and a copy made them stop matching. */
 const draw=drawHumanMesh;drawHumanMesh=function(d,age,ok,eff){if(d?.out&&(state().stripped[d.uid]||d.uid===playerDNA().uid&&!CHARLAB.on)){const out=profile(d,ok,eff),key=d.uid+':'+d._v+':'+ok+':'+JSON.stringify(out);let clone=cache.get(key);if(!clone){clone={...d,borrowedBare1:!!state().stripped[d.uid],out:{...d.out,[ok]:out}};cache.set(key,clone);if(cache.size>128)cache.delete(cache.keys().next().value);}const args=[...arguments];args[0]=clone;args[3]=clone.out[ok];/* the kept copy, not a new object for each picture: 055zzz7l finds the clothes it has cut by it */return draw.apply(this,args);}return draw.apply(this,arguments);};
 const nativeWear=originalWearPerson;originalWearPerson=function(d){return !d?.borrowedBare1&&nativeWear.apply(this,arguments);};
 const dress=dressContext83;dressContext83=function(d){return d?.borrowedBare1?null:dress.apply(this,arguments);};
 const actions=actionsFor;actionsFor=function(){const a=actions.apply(this,arguments),e=tgtEnt;if(canTake(e))a.push({n:'Take '+e.v.name+'’s clothing',ic:'',fn:()=>take(e)});return a;};
 // An unconscious target must expose physical actions, rather than a greeting or quest.
 const interact=interact111;interact111=function(L,focus){const e=L?.v?L:tgtEnt;if(e&&(down(e)||e.carryConsent63>cbNow())&&!BODY63.carry&&!BODY63.phase){const keep=tgtEnt;tgtEnt=e;try{const all=actionsFor(),a=all.filter(x=>/^(Take .+’s clothing|Try to lift |Carry |Lift |Bind |Hogtie |Untie )/.test(x.n));if(a.length){a.name=e.v.name;a.physical63=true;openPie(a);return;}}finally{tgtEnt=keep;}}return interact.apply(this,arguments);};
 // Own this Y press before legacy social prompts consume it on desktop controllers.
 let previous=[];const pad=padTick;padTick=function(dt){const g=padGet(),B=g?.buttons?.map(b=>b.pressed||b.value>.5)||[],press=B[3]&&!previous[3];previous=B.slice();const e=tgtEnt;
  if(press&&running&&!inMenu&&!paused&&!IN.on&&!bmOn&&!gp.on&&!WB.tool&&!BODY63.carry&&!BODY63.phase&&e&&Math.hypot(e.x-P.x,e.z-P.z)<2.8&&(down(e)||e.carryConsent63>cbNow())){interact111(e,false);HH.handheld1202?.settle(B);PAD.prev=B.slice();return;}return pad.apply(this,arguments);};
 const known=lawKnown;lawKnown=function(){if(state().pieces[law.outfit]&&LAW.idKey!==outfitKey()&&!api.spotted)return false;return known.apply(this,arguments);};
 let scan=0;HH.on('tick:after',dt=>{if(!running||paused||inMenu)return;if((scan-=dt)>0)return;scan=.5;api.spotted=false;const R=state(),piece=R.pieces[law.outfit];if(!piece)return;for(const e of lawSeers(P.x,P.z,null)){const id=dnaOf(e).uid,d=Math.hypot(e.x-P.x,e.z-P.z);if(R.recognized[id]||d<3.5&&(friendOf(e)>=5||id===piece.source)){api.spotted=true;R.recognized[id]=true;break;}}},{id:'borrowed1:recognition',owner:'codex',order:240001});
 const arm=vmArm;vmArm=function(h,side,el,skin,sleeve,cuff,vb){const out=profile(playerDNA(),'everyday',null);if(out.top==='bare')sleeve=cuff=skin;else{sleeve=cp8Dye(DYES[out.topC]||DYES[0],skin);cuff=sleeve;}return arm.call(this,h,side,el,skin,sleeve,cuff,vb);};
 HH.on('extSave:filter',d=>{d.borrowedWear1=copy69(state());return d;},{id:'borrowed1:save',owner:'codex',order:240001});
 HH.on('extLoad:filter',(r,d)=>{CAMP70.borrowedWear1=d?.borrowedWear1||{next:1,pieces:{},stripped:{},recognized:{}};for(const p of Object.values(state().pieces))register(p);cache.clear();api.spotted=false;return r;},{id:'borrowed1:load',owner:'codex',order:240001});
 Object.assign(api,{state,canTake,take,equip,profile});window.BORROWED_WEAR=api;return api;
})();
