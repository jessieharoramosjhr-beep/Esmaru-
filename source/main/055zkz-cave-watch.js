/* The cave watch. Fictional Pale households on the dry shelf of a sea cave.
   docs/SEA-CAVES.md, docs/PALE-FEEDING.md. Reuse the hollows' resident ledger,
   medical identities, clock and the completed offering. No terrain edits. */
const CAVE_WATCH = (() => {
  const keys = ['watchInlet','watchDeep'];
  let cave=null, scan=0;
  function relation(e) {
    if (!e?.v) return '';
    if (FAM.partner && FAM.partner===e.v.name) return 'spouse';
    if (isKid(e) || e.v.parents66?.some(p=>Number(p.id)===id71(P))) return 'child';
    return friendOf(e)>=30 ? 'close friend' : '';
  }
  const turn=turnPerson71;
  turnPerson71=function(e,q) {
    const tie=e!==P && q?.alive && q.role!=='pale' && relation(e);
    const result=turn.apply(this,arguments);
    if(result && e!==P && q.role==='pale') q.watchTie={by:id71(P),tie:tie||''};
    return result;
  };
  function eligible(q) {
    return !!(q?.alive && q.role==='pale' && q.humanIdentity && q.watchTie?.tie && q.watchTie.by===id71(P));
  }
  function current(q) {
    if(!eligible(q) || !q.watchMeals)return false;
    const gap=now71()-q.watchMeals.at;
    return gap>=0 && gap<=48;
  }
  function meal(e) {
    const q=med71()?.people[id71(e)];
    if(!q?.humanIdentity || !q.alive || q.role!=='pale')return;
    // An older save has no snapshot. Only use a relationship still evidenced in the save.
    if(!q.watchTie) {
      const tie=relation(e);
      if(tie)q.watchTie={by:id71(P),tie};
    }
    if(!eligible(q))return;
    const prev=current(q)?q.watchMeals:null;
    const days=prev?Math.min(3,prev.days+Number(prev.day!==dayCount)):1;
    q.watchMeals={day:dayCount,at:now71(),days};
    if(prev?.days===days)return;
    const name=q.humanIdentity.name;
    const text=days===1?name+' still turns at the sound of your step.':
      days===2?'This time '+name+' waits for you to sit down.':
      name+' leaves a place beside them. The cave watch will let you rest.';
    phLog(text); toast('watchMeal',text,4500);
    event71('watchMeal',{person:q.id,by:id71(P),days,witnesses:visibleWitnesses71(e)});
  }
  function keeper() {
    const people=med71()?.people;
    if(!people)return null;
    for(const k in people) {
      const q=people[k];
      if(q.watchMeals?.days>=3 && current(q))return q;
    }
    return null;
  }
  function progress(e) {
    const q=med71()?.people[id71(e)];
    if(!eligible(q))return '';
    const count=current(q)?q.watchMeals.days:0;
    return '<p>Your '+q.watchTie.tie+' · '+count+'/3 days fed. Bring food on separate days, within two days of the last meal. '+
      (count===3?'The cave watch keeps a place for you.':'Another meal today keeps them fed but counts only once.')+'</p>';
  }
  function atShelf() {
    if(!cave || cave.closed || IN.on || bmOn || P.dead || TC112.vis || Math.abs(P.y-cave.g-1)>1.3)return false;
    const r=tcRel112(cave,P.x,P.z);
    return r.t>=2 && r.t<=cave.len+1 && Math.abs(r.s)<2;
  }
  function host() {
    for(const key of keys) {
      const e=phLive(key);
      if(e && e.hp>0 && !e.hostile && !e.prov && !e.hidden && Math.hypot(e.x-P.x,e.y-P.y,e.z-P.z)<5)return e;
    }
    return null;
  }
  function canRest(){return phOn() && atShelf() && !realFight837() && host() && (phTrulyPale() || keeper());}
  function rest() {
    closePanel();
    if(!canRest() || ACT.cur)return;
    const q=keeper();
    caption(q?q.humanIdentity.name+' used to sleep facing the door. You take that side tonight.':'One of them shifts to let you sit. The other keeps watch.');
    startAct({name:'Resting with the cave watch',sit:true,dur:12,fill:{energy:1},
      tick(){if(!atShelf()||!host()||realFight837()||(!phTrulyPale()&&!current(q)))stopAct(false);},
      end(){phLog(phName()+' rested beside the Pale while the tide turned.');}});
  }
  function visit(){
    if(!atShelf()||!host())return;
    const q=keeper(), allowed=canRest();
    panel70('The cave watch','<p>The one by the water ties a knot, tests it, pulls it loose. There is no cord. Deeper in, a hand rises halfway in greeting.</p><p>'+
      (allowed?(q?'They know the step of the one who feeds '+htmlText67(q.humanIdentity.name)+'.':'They make room beside the wall.'):
      'They leave no room. Only the Pale and those who keep feeding a turned spouse, child or close friend sleep here. Three separate days, no more than two days apart.')+'</p>',
      allowed?[['watchRest','Take the watch',rest],['watchLeave','Leave',closePanel]]:[['watchLeave','Leave',closePanel]]);
  }
  HH.on('actionsFor:filter',a=>{
    if(Array.isArray(a)&&phOn()&&atShelf()&&host())a.push({n:'Sit with the cave watch',ic:'',fn:visit});
    return a;
  },{id:'watch/sit',owner:'lead',order:199551});
  function place(c,i) {
    const side=c.gul?.s>0?-1:1;
    for(let k=c.len-2-i*2;k>=2;k--) {
      const [x,z]=tcCell112(c.x,c.z,c.d,k,side);
      const y=c.g+1;
      if(!standOK(x,y,z)||waterAt(x+.5,y+.1,z+.5)||accessColl63(x+.5,y+.02,z+.5))continue;
      const other=phLive(keys[1-i]);
      if(other&&Math.hypot(other.x-x-.5,other.z-z-.5)<1.5)continue;
      const e=phSpawn({id:'seaWatch'},keys[i],i,{x:x+.5,y,z:z+.5});
      if(e){e.watchCave=true;e.turnedName='Cave watcher';}
      return;
    }
  }
  function update() {
    if(!phOn())return;
    if(!cave || cave.closed || !TC112.caves.includes(cave))cave=TC112.caves.find(c=>c.sea&&!c.closed&&c.len>=6);
    if(!cave)return;
    const d=Math.hypot(P.x-cave.mx,P.z-cave.mz);
    if(d>62&&!PHX.spawned.has(keys[0])&&!PHX.spawned.has(keys[1]))return;
    for(let i=0;i<2;i++) {
      const k=keys[i],e=phLive(k);
      if(!e) {
        if(d<44&&!PHX.spawned.get(k)?.dead&&PH1195.res[k]?.alive!==false)place(cave,i);
      } else if(d>62&&!e.carry&&!e.carried63&&!e.hold63&&CB.lock!==e&&!PALE_FEEDING.active.has(e)) {
        const j=ents.indexOf(e); if(j>=0)ents.splice(j,1);
        PHX.spawned.delete(k);
      } else e.welcomesWatch=phTrulyPale()||!!keeper();
    }
  }
  HH.on('tick:filter',(r,dt)=>{
    scan-=dt||0;
    if(scan<=0){scan=.75;update();}
    return r;
  },{id:'watch/populate',owner:'lead',order:199552});
  const brain=huskBrain;
  huskBrain=function(e,d,dx,dz,dt,lit,day) {
    if(!e.watchCave || e.prov>0 || e.hurt>0 || e.carry || e.raid || e._dyT!==undefined)
      return brain.apply(this,arguments);
    const home=e.home1195;
    e.watch='hollow1195';e.fade=0;e.hostile=false;e.dirx=e.dirz=e.wantSp=0;
    if(Math.hypot(e.x-home.x,e.z-home.z)>.7)steer(e,home.x,home.z,e.def.speed*.36,dt);
    else if(d<6 && Math.abs(P.y-e.y)<1.5)faceTo(e,P.x-e.x,P.z-e.z,e.welcomesWatch?1.1:3,dt);
    else if(cave)faceTo(e,cave.mx-e.x,cave.mz-e.z,.8,dt);
    return true;
  };
  HH.on('poseBones:pose',(A,D,dn,o)=>{
    if(!cave||!dn||S.reduce||o?.corpse63)return;
    const clip=o?.paleCapture?.clip;
    if(clip && clip!=='watch' && clip!=='grin')return;
    const a=PH1195.res.watchInlet,b=PH1195.res.watchDeep;
    if(dn.uid!==a?.uid && dn.uid!==b?.uid)return;
    const e=PHX.spawned.get(dn.uid===a?.uid?keys[0]:keys[1]);
    if(!e||e.dead||e.wantSp||e.hostile||e._dyT!==undefined||PALE_FEEDING.active.has(e))return;
    const phase=performance.now()*.001+(dn.uid%9), listen=Math.max(0,Math.sin(phase*.68));
    A.H1[1]+=.28*listen*listen;A.H1[2]+=.095*listen;
    A.T1[0]-=(e.welcomesWatch?.08:.19)+.018*Math.sin(phase*2.1);
    // Two unfinished habits from before the turning. Follow the capture's breathing.
    if(dn.uid===a?.uid) {
      const coil=phase*2.2, tie=listen*listen;
      A.la+=.59*tie; A.ra+=.55*tie;
      A.lf+=(.61+.11*Math.cos(coil))*tie;
      A.rf+=(.63+.13*Math.sin(coil))*tie;
      A.lz+=.18*tie; A.rz-=.19*tie;
    } else {
      A.lf+=.22*listen;
      A.ra+=.37*listen; A.rf+=.54*listen;
    }
  },{id:'watch/listen',owner:'lead',order:99234});
  return {meal,progress,keeper,update,atShelf,canRest,visit,site:()=>cave};
})();
