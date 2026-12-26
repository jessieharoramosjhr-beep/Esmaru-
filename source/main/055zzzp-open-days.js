/* Lisuna between missions. docs/plans/LISUNA-OPEN-DAYS.md §§1–2c.
   Keep her hours on the live island, isolated from the founder's earlier date.
   Use the sleep clock's asymmetric daylight curve. Only a story beat advances
   the chapter. A missed hour always comes back. */
HH.openDays16=(()=>{
  function prepare(story,id,resume){
    const p=story.prep16??={};
    p.flags??={};p.family??={};p.items??=[];p.intel??={};
    if(p.leg!==id||!Number.isFinite(p.tod)){
      p.leg=id;p.pos=null;p.route='';
      p.tod=id==='later16'?.035:id==='hunt16'?.075:id==='night16'?.642:resume?.45:.10;
    }
    return p;
  }
  function start(ctx,id,resume,L,dest,dry,reachable){
    const p=prepare(ctx.story,id,resume),hunt=id==='hunt16',night=id==='night16',kept=id==='spring';
    // later16: a day of hers inside Mateo's story (055zzzzo). No appointment. She goes to bed when the player says so.
    const later=id==='later16',late=()=>p.tod>=.6;
    const hour=kept?18+10/60:id==='dusk'?5+35/60:7.5;
    const label=later?'The day is mine':kept?'Meet Asha at the spring':id==='dusk'?'Meet Dara at the fold':night?'Breakfast with Mother':'Follow the Castilian';
    const when=sleepTimeText65(hour-6);
    const pos=p.pos??={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
    let prevY=true,prevPlans=true,age=0,stamp=-1,line='',goal='',lastHint='',hint='',placed=false;
    const time=()=>phaseOf(p.tod)*24;
    const mother16=()=>{try{const m=campaignPerson70('Mira Vale');return !!m&&!m.dead&&ents.includes(m)}catch(_){return true}};
    function until(h){return (h+18-time()+24)%24}
    function ready(){if(later)return false;return hunt||until(hour)<.0001||until(hour)>22.5}
    function save(){
      pos.x=P.x;pos.y=P.y;pos.z=P.z;pos.yaw=P.yaw;age=0;
      ctx.checkpoint(id);
    }
    function wait(h,rest=false){
      const n=until(h)||(rest?24:0);
      if(n<.001&&!rest)return;
      const after=(time()+n)%24;
      p.tod=Math.round(sleepTod65(after/24)*1e9)/1e9;
      p.hours=(p.hours||0)+n;
      HH.openBody16?.pass(p,n,rest);
      if(rest){p.flags.rested=true;p.focus=Math.min(100,(p.focus??100)+13*n)}
    }
    function menu(back){
      const choices=[['Keep walking',back]];
      if(later){
        if(late())choices.push(['Go home and sleep',()=>{
          // Her kills come back first (055zzzzn), then the night runs.
          const bed=()=>{ctx.story.wakes16='sleep';ctx.finish()};
          if(after?.evening(back)||hair?.evening(back))return;   // supper first, if Tavi has something to say at it (055zzzzt); then whoever has a question about her hair (055zzz7f)
          if(!HH.killMemory16?.night(ctx,p,bed))bed();
        }]);
        else choices.push(['Wait until evening',()=>{wait(18.25);back()}]);
      }
      if(!hunt&&!later&&!ready())choices.push(['Wait until '+when,()=>{wait(hour);back()}]);
      if(!hunt&&!night&&!later&&!ctx.story.wood?.terminalReason&&!sisters())choices.push(['Wait until 15:00',()=>{wait(15);back()}]);
      if(!later&&(!ready()||hunt))choices.push(['Sleep until morning',()=>{wait(night?7.5:6,true);if(!HH.killMemory16?.night(ctx,p,back))back()}]);   // what she killed comes back first (055zzzzn)
      if(watch&&!p.flags.skipWatch)choices.push(p.route==='watch'?['Leave the watch',()=>{p.route='';back()}]:['Watch the ship from the cliff',()=>{p.route='watch';back()}]);
      if(!hunt&&!night&&!p.flags.ground&&p.tod<.6)choices.push(['Grind grain with Mother',()=>{p.route='mill';back()}]);
      party?.menu(choices,back);
      pool?.menu(choices,back);
      goats?.menu(choices,back);
      quarry?.menu(choices,back);
      after?.menu(choices,back);
      hair?.menu(choices,back);
      ctx.scene('A moment to myself',sleepTimeText65(time()),hunt?
        'I have walked this path a hundred times. Today I count the places a man could hide.':
        later?(late()?(mother16()?'The lamps are lit. Mother will have left the door for me.':'The lamps are lit. I left the door for myself.'):'Nobody needs me until dark. That used to be the best part of a day.'):
        night&&valley?.away()?'A lamp moves behind the potter’s door. I can hear someone outside calling for Amara.':
        night?'I can find our door in the dark. It’s the third one with a stone on the roof. Mother put it there for me.':
        kept?'Asha will come for water at dusk. I can still get there before her.':'Dara wants the lamp at the fold just before first light. I know the way in the dark.','guard',choices);
    }
    function sisters(){return !hunt&&!night&&!later&&p.tod>=.45&&p.tod<.525}
    const pool=HH.tidePools16?.setup(ctx,p,L,id,reachable);
    const goats=HH.roundUp16?.setup(ctx,p,L,id,reachable,dry);
    const party=later?null:HH.waterParty16?.start(ctx,id,p,L,save);
    const whistle=HH.whistle16?.start(ctx,id,p,L,party,save);
    const valley=later?null:HH.valley16?.start(ctx,p,L,id,dry,reachable);
    const body=HH.openBody16?.start(p);
    const water=HH.waterFood16?.start(ctx,p,L,id,body,party);   // thirst, the spring, fern root, dates (055zzzzu)
    const quarry=HH.openHunt16?.start(ctx,p,L,id,dry,reachable,save);
    const eye=HH.stalkEye16?.start(p);
    const watch=later?null:HH.shipWatch16?.start(ctx,p,save,dry,reachable);
    const village=HH.village16?.start(ctx,p,L,id);   // who is where on her free time, the querns, Dara's post (055zzzzp)
    const after=HH.stepsAfter16?.start(ctx,p,L,id,dry,reachable);   // the days after Two Steps Out (055zzzzt)
    const closet=HH.closet16?.start(ctx,p,L,id);   // her things on their pegs in the house (055zzzzzzg)
    const hair=HH.hairLen16?.start(ctx,p,L,id,resume,dry,reachable);   // who asks about her hair, and what comes of it (055zzz7f)
    const early='Y / E · Wait here until '+when;
    let chose=true;   // the A that picked "Keep walking" is still down: it isn't a jump, or she hops up her own wall
    function tick(dt,leg,b,held,busy){
      if(document.hidden)return;
      if(chose&&!b[0]){chose=false;leg.noJump=false}
      HH.autosave16?.legSave(save);   // hidden, frozen or closed: her day saves through this (055zzzze)
      const y=!!b[3]||held.has('KeyE'),plans=!!b[13]||held.has('KeyP');
      let use=y&&!prevY;const plan=plans&&!prevPlans;prevY=y;prevPlans=plans;
      if(!placed){placed=true;if(resume&&Number.isFinite(pos.yaw))P.yaw=pos.yaw}
      leg.target=null;
      if(busy){watch?.stop();return}
      p.tod=(p.tod+dt/(60*S.dayLen))%1;leg.tod=p.tod;
      if(later&&p.tod>.955){ctx.story.wakes16='sleep';return 'late'}   // five in the morning: she drops where she is
      HH.killMemory16?.tick(dt);   // her kills are recorded as they happen (055zzzzn)
      HH.village16?.tick(dt,p);HH.firstBody16?.step();   // the village keeps its own day around her (055zzzzp)
      body?.tick(dt,leg,whistle?.fighting()?'fight':goats?.herd?'herd':quarry?.carrying?'carry':'');
      water?.drain(dt,whistle?.fighting()?'fight':goats?.herd?'herd':'');
      const minute=Math.floor(time()*60);
      const open=ready(),near=Math.hypot(P.x-dest.x,P.z-dest.z)<2.65&&Math.abs(P.y-dest.y)<2.2;
      leg.noPin=!open;
      if(minute!==stamp){
        stamp=minute;line=sleepTimeText65(minute/60);
        goal=line+'   ·   '+label+(hunt||open||later?'':'   '+when);
      }
      leg.goal=goal;
      const info=later?(near?(late()?'Y / E · Go home and sleep':'Y / E · Home'):late()?'Go home to sleep':'The day is yours'):near?(open?'Y / E · Begin':early):
        open?'Y at the marker to begin':'Explore until the meeting time';
      if(info!==lastHint){lastHint=info;hint=info+'     ↓ / P · Plans'}
      leg.hint=hint;
      const call=whistle?.tick(dt,leg,b,held);
      if(call)return call;
      eye?.tick(dt,leg,b,held,!!whistle?.busy());
      if(whistle?.busy())return;
      if(quarry?.tick(dt,leg,b,held,use,y,false))use=false;
      const said=quarry?.carrying?undefined:after?.tick(dt,leg,b,held,use)??hair?.tick(dt,leg,b,held,use);
      if(said){save();return said}
      if(said==='')use=false;
      const result=watch?.tick(dt,leg,b,held);
      if(result)return result;
      if(said===''){if(plan){save();return 'plans'}if((age+=dt)>=45)save();return}   // one prompt at a time: this one
      const tracking=p.route==='water';
      if(tracking||!near&&!p.route){
        const task=party?.tick(dt,leg,use);
        if(task==='tracking')return;
        if(task)return task;
        if(tracking&&p.route==='water'){
          if(plan){save();return 'plans'}
          if((age+=dt)>=45)save();
          return;
        }
      }else party?.advance(dt);
      // Drinking and gathering (055zzzzu), after the water party (its bundle comes first) and never over an open meeting.
      if(water?.tick(dt,leg,use,near&&open)){use=false;if(water.busy)return}
      if(!quarry?.carrying&&!quarry?.speaking){const c=closet?.tick(dt,leg,use);if(c){save();return c}if(use&&HH.closet16?.near())use=false}
      if(!hunt&&!night&&p.tod<.6&&!p.flags.ground&&L.start&&!HH.closet16?.near()&&!HH.closet16?.leading?.()){
        const home=Math.hypot(P.x-L.start.x,P.z-L.start.z)<2.7&&Math.abs(P.y-L.start.y)<2;
        if(p.route==='mill'){
          leg.noPin=false;leg.target=L.start;leg.goal='Grind grain with Mother';leg.hint='Return to the house     ↓ / P · Plans';
        }
        if(home&&!quarry?.carrying&&!quarry?.speaking){
          leg.hint='Y / E · Help Mother turn the millstone';
          if(use){save();return 'mill'}
        }
      }
      if(hunt&&p.intel.words?.includes('al alba')&&!p.intel.translated&&!near&&
        Math.hypot(P.x-L.start.x,P.z-L.start.z)<2.7&&Math.abs(P.y-L.start.y)<2){
        leg.hint='Y / E · Ask Mother about “al alba”';
        if(use){save();return 'translate'}
      }
      const herded=goats?.tick(dt,leg,use);
      if(herded){save();return herded}
      if(goats?.herd){if(plan){save();return 'plans'}if((age+=dt)>=45)save();return}
      const gather=pool?.tick(leg,use);
      if(gather){save();return gather}
      const found=valley?.tick(leg,use);
      if(found){save();return found}
      if(plan||near&&use){save();return plan||later?'plans':open?'begin':'wait'}
      if((age+=dt)>=45)save();
    }
    return {p,tick,menu,save,sisters,watch,village,valley,party,pool,goats,whistle,body,water,quarry,eye,after,closet,hair,wait:()=>wait(hour),ready};
  }
  return {start,prepare};
})();
