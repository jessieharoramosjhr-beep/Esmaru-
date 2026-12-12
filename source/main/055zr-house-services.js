/* A service is a use of a completed house. Existing service props remain compatible
   with old saves; new assignments use an invisible, nonblocking service anchor. */
(()=>{
 const outdoor=new Set(['well','graveyard','midden','compost','orchard','cloister','tourney','watch','bucket','raincol']);
 const indoors=t=>!!t&&['Service','Campus'].includes(t.cat)&&!outdoor.has(t.id)&&!!PROP_KIND[t.id]&&!LAY[PROP_KIND[t.id]]?.yard;
 const service=l=>props.find(p=>p.lot===l?.id&&p.houseService1);
 const eligible=l=>l?.state==='done'&&!!BP_DEF[l.plan]?.beds&&!l.lease&&l.use!=='community'&&(!l.owner||['town','player'].includes(l.owner))&&(l.player||l.owner==='player'||!residentsOf(l).length);
 const candidates=()=>lots.filter(eligible).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
 function assign(l,id,confirmed=false){const t=PROP_TYPES[id];if(!eligible(l)||!indoors(t)){toast('houseService','Choose a completed house you own, or a vacant town house. Shared and privately owned homes keep their existing titles.',5000);return false;}
  if(!isCreative()&&town.level<(t.lvl||1)&&S.freeBuild62===false){toast('houseService','This service is not unlocked yet.',3500);return false;}
  const old=service(l);if(old?.tid===id)return true;
  const residents=residentsOf(l);if(!confirmed&&(l.player||residents.length)){cmxRender('Convert this home?',()=>'<p>Making this house a '+t.label+' removes its residential beds. '+(l.player?'You and your household will need another home. ': '')+(residents.length?residents.map(e=>htmlText67(e.v.name)).join(', ')+' will need other beds.':'')+'</p>'+cx('Convert house and relocate residents',()=>assign(l,id,true))+cx('Keep this home',()=>menu(l)),()=>menu(l));return false;}
  if(!isCreative()&&(town.coin<(t.coin||0)||!canSpend(t.cost||{}))){toast('houseService','Fitting this house needs '+(t.coin||0)+' town coins'+(Object.keys(t.cost||{}).length?' and '+costText(t.cost):'')+'.',4000);return false;}
  if(!isCreative()){town.coin-=t.coin||0;spend(t.cost||{});}
  l.use='service:'+id;if(l.player)giveBackHome(l);for(const e of residents){if(e.v.sleeping||e.v.inside)wake(e);e.v.home=null;e.v.path=null;e.v.gk=null;}
  if(old)removeProp(old,false);
  const [x,z]=lw(l,Math.floor(l.W/2),Math.max(1,Math.floor(l.D/2)));
  const p=addProp(id,x,l.y+1,z,Math.round(l.rot)&3,{lot:l.id,houseService1:1,bornDay:dayCount});l.props=l.props.filter(pid=>propById(pid));l.props.push(p.id);
  l.use='service:'+id;town.anaVer=-1;worldVer++;assignHomes();assignJobs();rebuildSvcCache();saveGame(false);closePanel();toast('houseService',t.label+' assigned to '+l.name+'. Staff, opening hours and upkeep apply.',5000);return true;
 }
 function restore(l){const p=service(l);if(p)removeProp(p,false);l.props=l.props.filter(id=>propById(id));l.use='rent';town.anaVer=-1;worldVer++;assignHomes();assignJobs();rebuildSvcCache();saveGame(false);openLotPanel(l,true);}
 function picker(id){const t=PROP_TYPES[id];if(!t)return;cmxRender('Assign '+t.label,()=>'<p>Build a house first, then fit the service inside it. The house keeps its shape. This costs '+(t.coin||0)+' town coins'+(Object.keys(t.cost||{}).length?' plus '+costText(t.cost):'')+'. Converting an occupied home asks before relocating its residents.</p>'+candidates().map(l=>cx(l.name+' · '+Math.round(Math.hypot(l.x-P.x,l.z-P.z))+' m'+(service(l)?' · replace '+service(l).t.label:''),()=>assign(l,id))).join('')+(!candidates().length?'<p>No eligible houses. Finish a house or buy one through its property panel.</p>':'')+cx('Build a house',()=>bbOpen113('house')),()=>bbOpen113('svc'));}
 function menu(l){cmxRender('House use · '+l.name,()=>'<p>Assign a service to this house. Existing jobs, visitors, service coverage and running costs apply.</p>'+PROP_LIST.filter(indoors).map(t=>cx(t.label+' · '+(t.coin||0)+' town coins',()=>assign(l,t.id))).join('')+(service(l)?cx('Return to housing',()=>restore(l)):''),()=>openLotPanel(l,true));}
 const sections=bbSections113;bbSections113=function(tab){return sections.apply(this,arguments).map(section=>({...section,items:section.items.map(it=>indoors(it.t)?{key:'assign:'+it.t.id,tool:{k:'house-service',n:it.t.label,d:'Build a house first, then assign '+it.t.label+' inside. Uses its existing staff, visitors, upkeep and gameplay.'},serviceType:it.t.id}:it)}));};
 const cost=bbCostOf113;bbCostOf113=function(it){return it?.serviceType?{...PROP_TYPES[it.serviceType].cost,coin:PROP_TYPES[it.serviceType].coin||0}:cost.apply(this,arguments);};
 const go=bbGo113;bbGo113=function(it){if(it?.serviceType)return picker(it.serviceType);if(indoors(it?.t))return picker(it.t.id);return go.apply(this,arguments);};
 const ghost=placeGhost;placeGhost=function(){if(indoors(PROP_TYPES[bm.propSel])&&(bm.tool==='svc'||bm.tool==='build'&&bm.sub==='furn')){const id=bm.propSel;exitTV();return picker(id);}return ghost.apply(this,arguments);};
 const place=gpPlace;gpPlace=function(){if(gp.on&&gp.kind==='prop'&&indoors(PROP_TYPES[gp.key])){const id=gp.key;gpEnd();return picker(id);}return place.apply(this,arguments);};
 const panel=openLotPanel;openLotPanel=function(l,fp){const r=panel.apply(this,arguments);if(l?.state==='done'&&(eligible(l)||service(l))){const b=document.createElement('button');b.className='btn pri';b.textContent=service(l)?'Change service · '+service(l).t.label:'Assign a service to this house';b.onclick=()=>menu(l);scr.querySelector('.panel')?.append(b);}return r;};
 const target=enterTarget;enterTarget=function(p){const l=p?.lot&&lotOf(p.lot),s=l&&service(l);return s?{p:s}:target.apply(this,arguments);};
 const enter=enterInterior;enterInterior=function(T,fromTV){const s=T?.lot&&service(T.lot);return enter.call(this,s?{p:s}:T,fromTV);};
 HH.on('actionsFor:filter',a=>{if(!Array.isArray(a)||IN.on||bmOn)return a;const l=lots.find(l=>l.state==='done'&&Math.hypot(l.x+l.W/2-P.x,l.z+l.D/2-P.z)<Math.max(l.W,l.D)/2+2.2&&(eligible(l)||service(l)));if(l){if(service(l))a.push({n:'Enter '+service(l).t.label,fn:()=>{closePanel();enterInterior({lot:l});}});a.push({n:'Assign service · '+l.name,fn:()=>menu(l)});}return a;},{id:'houseServices:actions',owner:'codex',order:230100});
 const propHTML=propertyHTML;propertyHTML=function(l){if(service(l))return '<h3>House use</h3><p>'+service(l).t.label+' · this house provides a service rather than residential beds. Change its use to return it to housing.</p>';return propHTML.apply(this,arguments);};
 const grow=lotNeeds;lotNeeds=function(l){return service(l)?null:grow.apply(this,arguments);};
 const playerHome=makePlayerHome;makePlayerHome=function(l){if(service(l)){toast('houseService','Return this service to housing before moving in.',3500);return;}return playerHome.apply(this,arguments);};
 HH.houseServices={assign,restore,menu,picker,service,eligible,indoors,candidates};
})();
