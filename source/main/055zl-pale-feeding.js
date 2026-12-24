/* Visible feeding extends the existing medical ledger, trust, cognition and family systems.
   Capture supplies movement; resistance timing and bounded secondary physics are authored.
   Research and reproduction: docs/PALE-FEEDING.md. No inference runs in gameplay. */
const PALE_FEEDING = (() => {
  defI('cookedflesh1195','Cooked human flesh','food',{food:{hunger:18,thirst:0,hp:0},stack:20,desc:'A cooked portion from a person. Its origin is unchanged.'});
  ITEMS.flesh1195.cook='cookedflesh1195';
  const active=new Map(),reserved=new Map(),poses=new Map(),pools=[],drops=[];
  const api={on:true,err:null,active,reserved,pools,drops,completed:0,cancelled:0};
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const dist=(a,b)=>Math.hypot(a.x-(b.cx??b.x),a.z-(b.cz??b.z));
  const oldMeal=eatCorpse71,oldLiving=feedLiving71,oldBond=bondFed72,oldCut=phCut,oldFlesh=phFeedFlesh;
  const sourceId=b=>Number(b?.bodySource63||b?.bodyDNA63?.uid);
  function fleshQueue(kind='flesh1195'){const d=med71();if(!d)return null;const q=d[kind==='cookedflesh1195'?'cookedFleshSources1':'fleshSources1']||=([]),n=cl(inv[kind]|0,0,200);while(q.length>n)q.shift();while(q.length<n)q.push(null);return q;}
  function eligible(e,b){const d=med71(),A=d?.people[id71(e)],B=d?.people[sourceId(b)];
    return !!(api.on&&e&&!e.dead&&!e.raid&&!(e.fuse>0)&&e.hp>0&&A?.alive&&A.role==='pale'&&(identity71(e).age??0)>=18&&B&&!B.alive&&(B.identity.age??0)>=18&&b?.tid==='body'&&!b.living63&&(b.bodyAge63??0)>=18&&props.includes(b)&&!d.consumed?.[B.id]&&!b.lift63&&!reserved.has(b));}
  function stop(s,why){if(!s||active.get(s.e)!==s)return false;active.delete(s.e);if(s.gutsMesh)gl.deleteBuffer(s.gutsMesh.b);if(s.body)reserved.delete(s.body);s.e.dirx=s.e.dirz=s.e.wantSp=0;s.reason=why;api.cancelled++;
    if(!s.missing&&s.victim&&!s.victim.dead)s.victim.v.captive=s.priorCaptive||0;
    if(s.missing&&s.victim&&!s.victim.dead){s.victim.v.captive=0;s.victim.v.cur=null;s.missing.status='rescued';s.missing.returned=now71();PALE.captives=PALE.captives.filter(c=>c.source71!==s.missing.id);event71('rescued',{person:s.missing.id,witnesses:visibleWitnesses71(s.victim)});assignJobs();assignHomes();}
    return true;}
  function begin(e,b,offered=false){if(active.has(e)||!eligible(e,b)||Math.abs((b.y??e.y)-e.y)>1.1||dist(e,b)>12||active.size>=3)return false;
    const s={e,body:b,offered,phase:dist(e,b)>1.15?'approach':'feeding',t:0,total:0,duration:b.palePrepared1?10:15,clip:b.palePrepared1?'feastFront':'feastTear',hp:e.hp,chain:null,credit:false};
    active.set(e,s);reserved.set(b,s);if(offered)paleMarkEvidence('offering human remains',sourceId(b));return s;}
  function beginLiving(e,v,m){if(active.has(e)||active.size>=3||!paleOf72(e)||!v?.v||v.v.age<18||e.hp<=0)return false;
    const s={e,victim:v,missing:m,offered:false,phase:dist(e,v)>1.15?'approach':'feeding',t:0,total:0,duration:13,clip:'feastTear',hp:e.hp,chain:null};active.set(e,s);return s;}
  function credit(s){if(!s.offered||s.credit)return;s.credit=true;const before=bondOf72(s.e)?.bond||0;oldBond(s.e,s.victim?'living':'body');const b=bondOf72(s.e);if(b)b.bond=Math.min(100,before+75);
    if(s.victim)addStandings({pale:8,originals:-8,settlers:-8,crown:-6},'you fed a living person to the Pale',{witnesses:[s.e]});
    if(s.e.ph1195&&PH1195.res[s.e.ph1195.key]){PH1195.res[s.e.ph1195.key].fed+=s.victim?2:1;PH1195.regard+=s.victim?12:8;}
  }
  function finish(s){let ev=false;
    if(s.portion){if(!(inv[s.foodId]>0)){stop(s,'No food remains in the bag');return false;}const q=fleshQueue(s.foodId),source=q?.[0],B=med71()?.people[source];s.portionSource=source||0;ev=oldFlesh(s.e,s.foodId);if(ev){if(q)q.shift();const A=med71()?.people[id71(s.e)];if(A){A.hunger=0;A.fedAt=now71();}if(B){const event=event71('flesh',{from:B.id,to:id71(s.e),alive:false,portion:true,witnesses:visibleWitnesses71(s.e)});memoryMeal71(s.e,{v:B.identity},event);applyExposure71(B.id,id71(s.e),'flesh',event,1.2);}s.credit=true;}}
    else if(s.victim){ev=oldLiving(s.e,s.victim);if(ev&&s.missing){s.missing.status='deceased';s.missing.outcome=copy69(ev);PALE.captives=PALE.captives.filter(c=>c.source71!==s.missing.id);}}
    else {reserved.delete(s.body);if(eligible(s.e,s.body)&&dist(s.e,s.body)<=2.8){
      // The ledger consumes the meal once; the physical remains can still be recovered and buried.
      const remove=removeProp;removeProp=function(b){if(b===s.body){b.paleSpent1=true;b.paleOpened1=1;return;}return remove.apply(this,arguments);};
      try{ev=oldMeal(s.e,s.body);}finally{removeProp=remove;}
    }}
    if(!ev){stop(s,'The meal is no longer available');return false;}
    if(!s.portion)credit(s);
    active.delete(s.e);
    if(s.offered) CAVE_WATCH.meal(s.e);
    if(s.gutsMesh)gl.deleteBuffer(s.gutsMesh.b);if(s.body)reserved.delete(s.body);s.e.dirx=s.e.dirz=s.e.wantSp=0;api.completed++;
    event71('visibleFeeding',{person:id71(s.e),victim:s.portion?s.portionSource:s.victim?id71(s.victim):sourceId(s.body),offered:!!s.offered,witnesses:visibleWitnesses71(s.e)});return ev;
  }
  function safe(s){const e=s.e;if(e.dead||e.hp<=0||e.hp<s.hp||e.hitT>0||e.stunT>0||e.knT>0||e.raid||e.fuse>0||e.carry||e.carried63||e.hold63||e._dyT!==undefined)return false;
    if(s.body&&!s.portion&&(Math.abs((s.body.y??e.y)-e.y)>1.1||!props.includes(s.body)||s.body.lift63||med71()?.consumed?.[sourceId(s.body)]))return false;
    if(s.portion&&(P.dead||e.hidden||dist(P,e)>5||Math.abs(P.y-e.y)>2||!(inv[s.foodId]>0)))return false;
    if(s.victim&&(s.victim.dead||s.victim.hp<=0||s.victim.v.captive!==1))return false;
    return s.total<45;
  }
  function pool(at,amount=.08){let p=pools.find(q=>Math.hypot(q.at[0]-at[0],q.at[2]-at[2])<.6);if(!p){p={at:at.slice(),amount:0,age:0};pools.push(p);if(pools.length>20)pools.shift();}p.amount=Math.min(.8,p.amount+amount);return p;}
  // Fixed-step constrained chain: gravity, drag, capped length and floor contact; visual approximation.
  function rope(chain,a,b,dt,floor,loose=false){const n=13;if(!chain){chain=Array.from({length:n},(_,i)=>{const p=mix(a,b,i/(n-1));p[1]-=.15*Math.sin(Math.PI*i/(n-1));return {p,old:p.slice()};});}
    const h=1/90,steps=Math.max(1,Math.ceil(Math.min(.05,Math.max(0,dt))/h)),step=Math.min(.05,Math.max(0,dt))/steps;
    const seg=.85/(n-1);
    for(let k=0;k<steps;k++){for(let i=loose?0:1;i<n-1;i++){const q=chain[i],p=q.p.slice();q.p=q.p.map((v,j)=>v+(v-q.old[j])*.90+(j===1?-9.81*step*step:0));q.old=p;q.p[1]=Math.max(floor+.018,q.p[1]);}
      for(let it=0;it<7;it++){if(!loose)chain[0].p=a.slice();chain[n-1].p=b.slice();for(let i=0;i<n-1;i++){const A=chain[i].p,B=chain[i+1].p,d=B.map((v,j)=>v-A[j]),l=Math.hypot(...d)||1,f=(l-seg)/l;
        for(let j=0;j<3;j++){if(i>0||loose)A[j]+=d[j]*f*(i===n-2?1:.5);if(i+1<n-1)B[j]-=d[j]*f*(i===0&&!loose?1:.5);}A[1]=Math.max(floor+.018,A[1]);B[1]=Math.max(floor+.018,B[1]);}}
    }if(!loose)chain[0].p=a.slice();chain[n-1].p=b.slice();return chain;
  }
  // The contact plateau and slower loaded pull communicate resistance; this is art direction, not a force model.
  function timeWarp(t,d,reference=false){if(reference)return t;const u=((t%d)+d)%d/d;let v;
    if(u<.24)v=u*.9;else if(u<.35)v=.216+(u-.24)*.32;else if(u<.69)v=.2512+(u-.35)*1.32;else v=.7+(u-.69)*(.3/.31);return cl(v)*d;}
  function toolSample(source,t){const c=PALE_FEED_DATA.hands[source],f=cl(t,0,c.duration)*c.fps,i=Math.min(c.frames.length-1,Math.floor(f));return mix(c.frames[i],c.frames[Math.min(i+1,c.frames.length-1)],f-i);}
  function effectsStep(dt){for(const p of pools)p.age+=dt;while(pools.length&&pools[0].age>180)pools.shift();
    for(let i=drops.length-1;i>=0;i--){const p=drops[i];p.life-=dt;p.v[1]-=9.81*dt;p.p=p.p.map((v,j)=>v+p.v[j]*dt);if(p.life<=0||p.p[1]<=p.floor){pool([p.p[0],p.floor,p.p[2]],.008);drops.splice(i,1);}}
  }
  function step(dt){if(!api.on||!(dt>0))return;
    for(const s of active.values()){s.total+=dt;if(!safe(s)){stop(s,'interrupted');continue;}const target=s.body||s.victim;
      if(s.phase==='approach'){if(dist(s.e,target)<=1.15){s.phase='feeding';s.t=0;}continue;}
      s.t+=dt;if(!s.pooled&&!s.portion){pool([target.cx??target.x,(target.y??s.e.y)+.18,target.cz??target.z],.14);s.pooled=true;}if(s.body)s.body.paleOpened1=Math.max(s.body.paleOpened1||0,cl(s.t/3));
      if(s.t>=s.duration)finish(s);
    }
    effectsStep(dt);
  }
  function control(e,d,dx,dz,dt,lit,day){const s=active.get(e);if(!s)return false;
    if(!safe(s)||lit&&d<8||e.prov>0&&d<3){stop(s,'threatened');return false;}const b=s.body||s.victim,tx=b.cx??b.x,tz=b.cz??b.z;
    if(s.phase==='approach'){const y=b.y??(groundY(Math.floor(tx),Math.floor(tz))+1);if(waterAt(tx,y+.2,tz)||Math.abs(y-e.y)>1.1||!lawLOS(e.x,e.y+1,e.z,tx,y+.3,tz)){stop(s,'blocked');return false;}steer(e,tx,tz,Math.min(e.def.speed||1.8,1.25),dt);}
    else {
      e.dirx=e.dirz=e.wantSp=0;
      // Lift the eyes towards the giver as the last mouthful goes down.
      const look=s.portion?cl((s.t-3.8)/1.2):0;
      faceTo(e,tx-e.x+(P.x-tx)*look,tz-e.z+(P.z-tz)*look,3,dt);
    }return true;
  }
  const brain=huskBrain;huskBrain=function(e,d,dx,dz,dt,lit,day){return control(e,d,dx,dz,dt,lit,day)||brain.apply(this,arguments);};
  const paleState=paleState63;paleState63=function(e,m){const s=active.get(e);return s?.phase==='feeding'?{phase:'feeding',t:s.t,clip:s.clip,performed:true}:paleState.apply(this,arguments);};
  // Preserve existing offscreen outcomes. Nearby missing-person scenes get a visible, interruptible interval.
  const missing=resolveMissing71;resolveMissing71=function(m){if(m?.status==='missing'&&campaignOn70()){
    const e=entity71(m.kin);if(active.has(e))return false;
    if(paleOf72(e)&&m.feedAfter<=now71()&&(m.v.age??0)>=18&&dist(e,{x:m.location.x,z:m.location.z})<6&&near71(P,e,20)&&med71()?.people[m.id]?.alive&&active.size<3){
      const at=campaignStandNear70(e.x+.7,e.z+.3);if(!at)return false;const v=spawnMob('villager',at.x+.5,at.y+.02,at.z+.5);initVillager(v,copy69(m.v));v.v.captive=1;v.v.cur='captive';v.hidden=false;
      if(beginLiving(e,v,m))return false;const i=ents.indexOf(v);if(i>=0)ents.splice(i,1);
    }}return missing.apply(this,arguments);};
  // Offered meals commit existing trust/memory/consumption exactly once, when the animation completes.
  offerBody72=function(e){const d=BODY63.carry;if(!d||!paleOf72(e)||dist(P,e)>3.2||FAM.age<18||active.has(e))return false;
    if(d.living63){const v=carryEntity63(),at=personDropSpot63();if(!v||!at||(v.v.age??0)<18||!v.hold63&&!v.v.captive)return false;const s=beginLiving(e,v,null);if(!s)return false;s.offered=true;s.priorCaptive=v.v.captive;releaseLiving63(v,at,false);v.v.captive=1;BODY63.carry=null;BODY63.phase='';return true;}
    const x=Math.floor(e.x+Math.sin(e.yaw||0)*.8),z=Math.floor(e.z+Math.cos(e.yaw||0)*.8),y=groundY(x,z)+1;
    if(waterAt(x,y+.2,z)||Math.abs(y-e.y)>1.2)return false;const b=addProp('body',x,y,z,0,d);if(!b)return false;
    const s=begin(e,b,true);if(!s){removeProp(b,false);return false;}BODY63.carry=null;return true;};
  offerLiving72=function(e,v){if(FAM.age<18||!paleOf72(e)||!v?.v||(v.v.age??0)<18||v.dead||v.hp<=0||dist(e,v)>2.8||entity71(id71(v))!==v||!(v.hold63||v.v.captive||v.carried63||CB.grap?.e===v&&CB.grap.type==='hold'))return false;
    const prior=v.v.captive,s=beginLiving(e,v,null);if(!s)return false;s.offered=true;s.priorCaptive=prior;v.v.captive=1;return true;};
  phFeedFlesh=function(e,foodId='flesh1195'){if(!['flesh1195','cookedflesh1195'].includes(foodId))return false;fleshQueue(foodId);const reservedCount=[...active.values()].filter(s=>s.portion&&s.foodId===foodId).length;if(FAM.age<18||!paleOf72(e)||dist(P,e)>4||active.has(e)||active.size>=3||(inv[foodId]|0)<=reservedCount)return false;
    const s={e,portion:true,foodId,offered:true,body:{cx:e.x-Math.sin(e.yaw||0)*.4,cz:e.z-Math.cos(e.yaw||0)*.4,y:e.y},phase:'feeding',clip:'feastFront',t:0,total:0,duration:5,hp:e.hp};active.set(e,s);return true;};
  const bd=bodyData63;bodyData63=function(b){return Object.assign(bd.apply(this,arguments),{palePrepared1:!!b.palePrepared1,paleSpent1:!!b.paleSpent1,paleOpened1:b.paleOpened1||0,cut1195:b.cut1195||0});};
  HH.on('extSave:filter',d=>{for(const q of d.bodies63||[]){const b=props.find(b=>b.tid==='body'&&sourceId(b)===q.source&&b.x===q.x&&b.z===q.z);if(b){q.palePrepared1=!!b.palePrepared1;q.paleSpent1=!!b.paleSpent1;q.paleOpened1=cl(b.paleOpened1||0);q.cut1195=cl(b.cut1195||0,0,3);}}return d;},{id:'extSave@paleFeeding',owner:'codex',order:19001});
  HH.on('extLoad:filter',(r,d)=>{for(const q of d?.bodies63||[]){const b=props.find(b=>b.tid==='body'&&sourceId(b)===q.source&&b.x===q.x&&b.z===q.z);if(b){b.palePrepared1=q.palePrepared1===true;b.paleSpent1=q.paleSpent1===true;b.paleOpened1=Number.isFinite(q.paleOpened1)?cl(q.paleOpened1):0;b.cut1195=Number.isFinite(q.cut1195)?cl(q.cut1195|0,0,3):0;}}return r;},{id:'extLoad@paleFeeding',owner:'codex',order:19001});
  function prepare(b,portion=false){if(FAM.age<18||!b||!props.includes(b)||reserved.has(b)||dist(P,b)>2.8||P.riding||P.inWater||ACT.cur)return false;
    const B=med71()?.people[sourceId(b)],w=cbWeapon();if(!B||B.alive||(B.identity.age??0)<18||(b.bodyAge63??0)<18||med71()?.consumed?.[B.id]||b.paleSpent1||(portion?(b.cut1195||0)>=3:b.palePrepared1))return false;
    if(w?.tool?.type!=='dagger'){toast('palePrepare','Equip a knife first.',2800);return false;}
    const start=portion?0:cl(b.paleOpened1||0),dur=Math.max(1,(1-start)*6.4);
    startAct({name:portion?'Cutting a portion for the Pale':'Preparing remains for the Pale',dur,sit:true,palePrepare:b,
      tick:()=>{if(!props.includes(b)||dist(P,b)>2.8||reserved.has(b)||CB.swing||CB.grap||P.hp<=0){stopAct(false);return;}b.paleOpened1=Math.max(start,cl(start+(ACT.cur?.t||0)/6.4));if(!ACT.cur.paleSmeared&&ACT.cur.t>.7){ACT.cur.paleSmeared=true;paleMarkEvidence('cutting human remains',sourceId(b));}},
      end:()=>{if(props.includes(b)){if(portion){const q=fleshQueue(),before=inv.flesh1195||0,remove=removeProp;removeProp=function(p){if(p===b){p.paleSpent1=true;return;}return remove.apply(this,arguments);};try{oldCut(b);}finally{removeProp=remove;}if(q)for(let i=0;i<Math.max(0,(inv.flesh1195||0)-before);i++)q.push(sourceId(b));}b.palePrepared1=true;b.paleOpened1=1;pool([b.cx,b.y+.01,b.cz],.12);toast('palePrepare',portion?'The cut portions are in your bag.':'The remains are ready. A nearby Pale may accept them.',3500);}}});return true;
  }
  phCut=function(b){return prepare(b,true);};
  function cookPortion(){if(ACT.cur||!nearFire78()||!fireLit78()||!(inv.flesh1195>0))return false;
    startAct({name:'Cooking a cut portion',dur:6,paleCook:true,tick:()=>{if(!nearFire78(4.5)||!fireLit78()||!(inv.flesh1195>0))stopAct(false);},end:()=>{if(!nearFire78(4.5)||!fireLit78()||!(inv.flesh1195>0))return;const raw=fleshQueue(),cooked=fleshQueue('cookedflesh1195'),source=raw?.[0]||null;takeItem('flesh1195',1);giveItem('cookedflesh1195',1);if(raw)raw.shift();if(cooked)cooked.push(source);paleMarkEvidence('handling human remains',source);G.cooked=(G.cooked||0)+1;}});return true;}
  const useBlock0=useBlock;useBlock=function(d,t){if(d?.use==='fire'&&held()?.id==='flesh1195'&&inv.flesh1195>0){const raw=fleshQueue(),cooked=fleshQueue('cookedflesh1195'),source=raw?.[0]||null,n=inv.flesh1195,out=inv.cookedflesh1195||0,r=useBlock0.apply(this,arguments);if((inv.cookedflesh1195||0)>out){if((inv.flesh1195||0)<n&&raw)raw.shift();if(cooked)cooked.push(source);paleMarkEvidence('handling human remains',source);}return r;}return useBlock0.apply(this,arguments);};
  const eat0=eat;eat=function(h){if(!h||!['flesh1195','cookedflesh1195'].includes(h.id))return eat0.apply(this,arguments);const q=fleshQueue(h.id),source=q?.[0],before=inv[h.id]||0,r=eat0.apply(this,arguments);if((inv[h.id]||0)<before){if(q)q.shift();const B=med71()?.people[source];if(B){const ev=event71('flesh',{from:B.id,to:id71(P),alive:false,portion:true,cooked:h.id==='cookedflesh1195',witnesses:visibleWitnesses71(P)});applyExposure71(B.id,id71(P),'flesh',ev,1.2);if(carriesMeal72())memoryMeal71(P,{v:B.identity},ev);}}return r;};
  function status(e){const b=bondOf72(e);if(!b)return false;const mind=mind72(id71(e));
    return panel70(b.name,CAVE_WATCH.progress(e)+'<p>Trust: '+Math.round(b.bond)+'/100. '+(spares72(e)?'They recognize you as someone who brings food.':'Their hunger still makes approaching dangerous.')+'</p><p>'+htmlText67(mindWord72(mind))+' · '+mind+' remembered lives and fragments. Each distinct person consumed changes what they can recall.</p><p class="small">Shared time builds the bond. The existing adult relationship and family choices open as trust deepens; food alone does not create a child.</p>',[['paleStatusClose','Leave',closePanel]]);
  }
  HH.on('actionsFor:filter',a=>{if(!campaignOn70()||bmOn||IN.on||FAM.age<18)return a;const b=nearBody(),e=tgtEnt;
    if(b&&dist(P,b)<2.8&&!reserved.has(b)&&!med71()?.consumed?.[sourceId(b)]&&!b.paleSpent1){const r=med71()?.people[sourceId(b)];if(r&&!r.alive&&(r.identity.age??0)>=18&&(b.bodyAge63??0)>=18){
      if(!b.palePrepared1)a.push({n:cbWeapon()?.tool?.type==='dagger'?'Prepare the remains for a Pale':'Prepare remains · equip a knife',ic:'',fn:()=>prepare(b)});
      const pale=ents.find(q=>paleOf72(q)&&dist(q,b)<6&&!active.has(q));if(pale)a.push({n:'Offer the remains to '+paleName72(pale),ic:'',fn:()=>begin(pale,b,true)});
    }}if(paleOf72(e)&&dist(P,e)<3.2){a.push({n:'Read '+paleName72(e)+'’s reaction',ic:'',fn:()=>status(e)});if(inv.flesh1195>0&&!a.some(x=>x.n==='Feed them cut flesh'))a.push({n:'Feed them cut flesh',ic:'',fn:()=>phFeedFlesh(e)});if(inv.cookedflesh1195>0)a.push({n:'Feed them cooked flesh',ic:'',fn:()=>phFeedFlesh(e,'cookedflesh1195')});}if(inv.flesh1195>0&&nearFire78()&&fireLit78())a.push({n:'Cook a cut portion',ic:'',fn:cookPortion});return a.filter(x=>!x.ph1195cut||!b?.paleSpent1&&(b?.cut1195||0)<3);
  },{id:'actionsFor@paleFeeding',owner:'codex',order:190001});
  let scan=0,generation=startGeneration105;
  HH.on('tick:filter',(r,dt)=>{try{if(generation!==startGeneration105){for(const s of active.values())if(s.gutsMesh)gl.deleteBuffer(s.gutsMesh.b);active.clear();reserved.clear();poses.clear();pools.length=drops.length=0;generation=startGeneration105;}
    if(campaignOn70()&&running&&!paused&&!inMenu&&!bmOn){step(Math.min(dt,.1));scan-=dt;if(scan<=0){scan=4+Math.random()*5;
      const bodies=props.filter(b=>b.tid==='body'&&!reserved.has(b));for(const e of ents){if(active.size>=3)break;if(!paleOf72(e)||active.has(e)||e.prov>0||e.carry||e.hitT>0||Math.hypot(e.x-P.x,e.z-P.z)>55)continue;
        const q=med71()?.people[id71(e)];if(q&&q.fedAt+8<now71()&&Math.random()<.6){const b=bodies.find(b=>dist(e,b)<9&&eligible(e,b));if(b)begin(e,b,false);}}
    }}}catch(e){api.err=String(e.stack||e);}return r;
  },{id:'tick@paleFeeding',owner:'codex',order:19001});
  HH.on('poseBones:pose',(A,D,dn,o)=>{const C=o?.paleCapture,cut=ACT.cur?.palePrepare&&dn.uid===playerDNA().uid;if(!C?.clip&&!cut)return;
    const name=cut?'prepareBody':C.clip;if(!PALE_FEED_DATA.clips[name]){poses.delete(dn.uid);return;}let q=C?.q;
    if(cut)q=PALE_CAPTURE.sample(name,cl(ACT.cur.t/ACT.cur.dur)*PALE_FEED_DATA.clips[name].duration);
    else if(!PALE_CAPTURE.lab?.reference&&PALE_FEED_DATA.clips[name].loop)q=PALE_CAPTURE.sample(name,timeWarp((o.pale?.act?.t??(PALE_CAPTURE.lab?.time??performance.now()/1000-(PALE_CAPTURE.lab?.t0||0))),PALE_FEED_DATA.clips[name].duration),true);
    if(!q)return;for(const k of ['la','ra','lf','rf','lz','rz'])A[k]=q[k];A.T1[0]=q.lean;A.T1[1]=q.turn*.3;A.T1[2]=q.roll;A.H1[0]=q.headPitch;A.H1[1]=q.headYaw;A.H1[2]=q.headRoll;
    A.legs=[q.thighL,q.shinL,q.thighR,q.shinR];const reach=(a,b)=>.49*Math.cos(a)+.51*Math.cos(a+b);A.P0[0]=D.legLen*Math.max(.28,reach(q.thighL,q.shinL),reach(q.thighR,q.shinR));o.splay=Math.max(.1,q.splay);o.paleCapturePlant=[0,0];o.paleFeedingGround=true;
    poses.set(dn.uid,{o,dn,D,clip:name,stamp:performance.now()/1000});
  },{id:'poseBones:pose@paleFeeding',owner:'codex',order:1212});
  const vm=vmPose;vmPose=function(){const a=ACT.cur;if(!a?.palePrepare)return vm.apply(this,arguments);const c=PALE_FEED_DATA.hands['2531'],k=cl(a.t/a.dur),q=toolSample(k<.5?'2531':'2532',timeWarp(a.t,c.duration)%c.duration);
    return {p:[.16+(q[0]-.5)*.13,-.24-(q[1]-.5)*.16,.49+Math.sin(k*Math.PI)*.07],r:[-1.35,0,cl(q[2],-.45,.45)*.35]};};
  const handDraw=vmHand105,armDraw=vmArm;
  vmHand105=function(G,side,skin,vb,pose){if(ACT.cur?.palePrepare&&side<0){G={p:[-.13,-.29,.64],R:vmEuler(-.95,.05,-.12)};pose='open';}return handDraw.call(this,G,side,skin,vb,pose);};
  vmArm=function(h,side,el,skin,sleeve,cuff,vb){if(ACT.cur?.palePrepare&&side<0)h=[-.13,-.29,.64];return armDraw.call(this,h,side,el,skin,sleeve,cuff,vb);};
  let mesh=null;const I=()=>mT(0,0,0),point=(B,p)=>[B[0]*p[0]+B[4]*p[1]+B[8]*p[2]+B[12],B[1]*p[0]+B[5]*p[1]+B[9]*p[2]+B[13],B[2]*p[0]+B[6]*p[1]+B[10]*p[2]+B[14]];
  function gutsVertices(chain){const rings=[],N=8,nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    let last=[1,0,0];for(let i=0;i<chain.length;i++){const p=chain[i].p,a=chain[Math.max(0,i-1)].p,b=chain[Math.min(chain.length-1,i+1)].p,t=nrm(b.map((v,j)=>v-a[j]));let dot=last.reduce((s,v,j)=>s+v*t[j],0),x=nrm(last.map((v,j)=>v-t[j]*dot));if(Math.hypot(...x)<.1)x=nrm(cross(t,[0,0,1]));last=x;const z=nrm(cross(t,x)),ring=[];
      for(let j=0;j<N;j++){const c=Math.cos(j/N*Math.PI*2),s=Math.sin(j/N*Math.PI*2),normal=x.map((v,k)=>v*c+z[k]*s);ring.push([...p.map((v,k)=>v+normal[k]*.019),...normal,1,1,1,i*.07,j/N,0]);}rings.push(ring);}
    const V=[];for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++)for(const [r,k]of[[i,j],[i+1,j],[i+1,(j+1)%N],[i,j],[i+1,(j+1)%N],[i,(j+1)%N]])V.push(...rings[r][k]);return V;
  }
  function ball(p,r,col){if(!mesh)mesh=part111(V=>ell111(V,[0,0,0],[1,1,1],7,5,solid111([1,1,1],0),0));fd111(mM(mT(...p),mS(r[0],r[1],r[2])),mesh,col);}
  /* where a lying body is open: on the belly as the body really lies, not a set height above the ground (24 Dec) */
  const BP=[0,0,0];function belly(b){const q=window.HH&&HH.blood16&&HH.blood16.bones.get(Number(b.bodyDNA63&&b.bodyDNA63.uid||b.bodySource63));if(q&&q.lie){const B=q.B;for(let i=0;i<3;i++)BP[i]=B[12+i]*.62+B[28+i]*.38;BP[1]+=.085;}else{BP[0]=b.cx;BP[1]=b.y+.2;BP[2]=b.cz;}return BP;}
  /* dark, wet and close together; it settles as the hours pass */
  const HEAP=[[-.045,.004,-.03,.052,.02,.034],[.038,.006,-.012,.044,.024,.04],[-.008,.012,.034,.058,.02,.03],[.052,-.002,.04,.034,.016,.028],[-.058,-.004,.028,.03,.014,.026]];
  function heap(at,n,k,old){for(let i=0;i<n;i++){const h=HEAP[i],c=[[.115,.022,.022],[.15,.040,.034],[.095,.018,.020],[.17,.058,.044],[.12,.028,.026]][i];ball([at[0]+h[0],at[1]+h[1]*k,at[2]+h[2]],[h[3]*k,h[4]*k,h[5]*k],[c[0]*(1-.45*old),c[1]*(1-.1*old),c[2]*(1-.2*old)]);}}
  function render(s,anchor,hand,dt){if(!furBegin111(s.e))return;if(s.victim&&window.BLEED16&&BLEED16.on)return; /* someone alive is bitten, not opened: that is blood's work (055zzzzzh) */const floor=s.body?s.body.y+.018:surfaceY(anchor[0],anchor[2])+.018;
    if(s.portion){ball(hand,[.04,.024,.035],[.4,.12,.15]);return;}
    const outlet=s.body?belly(s.body).slice():[anchor[0],floor+.37,anchor[2]],t=s.t||0,open=s.body?cl(s.body.paleOpened1||.2):1,old=s.body?cl(dayCount-(s.body.dayDied??dayCount)):0;if(!(window.BLEED16&&BLEED16.on))ball([anchor[0],floor,anchor[2]],[.32,.003,.23],[.18,.012,.02]);heap(outlet,Math.ceil(open*5),.6+.4*open,old);
    const duration=PALE_FEED_DATA.clips[s.clip||PALE_CAPTURE.lab?.clip||'feastFront']?.duration||11,cycle=Math.floor(t/duration);
    if(s.cycle!==cycle){s.cycle=cycle;s.chain=null;s.detached=false;}if(Math.hypot(...hand.map((v,i)=>v-outlet[i]))>.82||(t%duration)/duration>.69)s.detached=true;
    s.chain=rope(s.chain,outlet,hand,dt,floor,s.detached);ball(hand,[.022,.012,.020],[.13,.024,.024]);const verts=gutsVertices(s.chain);
    if(!s.gutsMesh)s.gutsMesh=buf111(verts);else{gl.bindBuffer(gl.ARRAY_BUFFER,s.gutsMesh.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);s.gutsMesh.n=verts.length/12;}fd111(I(),s.gutsMesh,[.20-.08*old,.066,.056]);
    const fresh=s.body?cl(1-Math.max(0,dayCount-(s.body.dayDied??dayCount))*.5):1;
    if(!S.reduce&&drops.length<70&&Math.random()<dt*6*fresh)drops.push({p:hand.slice(),v:[(Math.random()-.5)*.16,-.10,(Math.random()-.5)*.16],floor,life:1.5});
  }
  const draw=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L){const r=draw.apply(this,arguments);try{
    const p=poses.get(dn.uid);if(!p||performance.now()/1000-p.stamp>.08)return r;
    const B=HU.bones,hand=point(B.slice(19*16,20*16),[0,-.055,0]),forced=PALE_CAPTURE.lab&&CHARLAB.people.some(q=>q.dn===dn);
    const e=forced?{x,y,z,hp:100}:ents.find(e=>id71(e)===Number(dn.uid)),s=forced?(api.labScene||={e,body:{cx:x,cz:z-.55,y},t:0}):active.get(e);
    if(forced){const saved=B.slice(),dummy=api.labDNA||(api.labDNA=Object.assign({},dn,{uid:99149,_v:(dn._v||0)+99149,cann:0}));
      draw(dummy,36,'everyday',null,x,y,z-.65,Math.PI/2,0,0,t,{corpse63:true,fight:{st:'die',k:1,fwd:false},face:{dead:1,lid:1}},L);B.set(saved);}
    if(p.clip==='prepareBody'){if(forced&&furBegin111(e)){const H=B.slice(21*16,22*16);ball(point(H,[0,-.05,0]),[.014,.035,.014],[.14,.09,.06]);ball(point(H,[0,-.16,0]),[.014,.09,.004],[.65,.67,.68]);}return r;}
    if(s){const now=performance.now()/1000,dt=forced&&PALE_CAPTURE.lab.time!=null?0:cl(now-(s.drawAt||now),0,.05);s.drawAt=now;s.t=forced?(PALE_CAPTURE.lab.time??now-PALE_CAPTURE.lab.t0):s.t;const a=s.body?[s.body.cx,s.body.y,s.body.cz]:[s.victim.x,s.victim.y,s.victim.z];if(forced)effectsStep(dt);render(s,a,hand,dt);if(forced)for(const d of drops)ball(d.p,[.008,.013,.008],[.33,.015,.025]);}
  }catch(e){api.err=String(e.stack||e);}finally{restoreProgE();}return r;};
  const drawProps0=drawProps;drawProps=function(){const r=drawProps0.apply(this,arguments);try{
    for(const b of props)if(b.tid==='body'&&b.paleOpened1>0&&dist(P,b)<30&&!reserved.has(b)&&furBegin111({x:b.cx,y:b.y,z:b.cz})){const at=belly(b),old=cl(dayCount-(b.dayDied??dayCount));heap(at,b.paleSpent1?2:Math.ceil(cl(b.paleOpened1)*5),.55+.35*cl(b.paleOpened1),old);}
    if(!(window.BLEED16&&BLEED16.on))for(const p of pools)if(Math.hypot(p.at[0]-camEx,p.at[2]-camEz)<35){const k=cl(p.age/2),dry=cl(p.age/180);ibAdd('ell81',p.at[0],surfaceY(p.at[0],p.at[2])+.008,p.at[2],0,p.amount*(.7+.3*k),.003,p.amount*.7,.24-dry*.11,.014,.024,1,0,.8,0);}
    if(drops.length&&furBegin111({x:P.x,y:P.y,z:P.z}))for(const d of drops)ball(d.p,[.008,.013,.008],[.33,.015,.025]);
  }catch(e){api.err=String(e.stack||e);}finally{restoreProgE();}return r;};
  Object.assign(api,{eligible,begin,beginLiving,stop,finish,step,prepare,status,rope,timeWarp,toolSample,gutsVertices,control,cookPortion,fleshQueue});
  if(window.__HH_TEST||CHARLAB.on)window.__paleFeeding=api;return api;
})();
