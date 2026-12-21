/* =====================================================================================================================
   055zzzx OPEN_BODY (HH.openBody16): Lisuna's body through the open days. What she does costs food, and food comes from the
   work. Open days §3.5 ("a tired, hungry body") and §3.4 ("she is small and hungry").
   What:
     - Her own energy budget in kcal, kept in her open-day save (prep16.body16, optional). It works like HUNGER16's ledger
       for the founder, in the same units, but stays apart from him: Lisuna's island never touches his save.
     - The cost is METs on the game clock: standing, walking, running, climbing, herding, gathering, grinding, fighting,
       resting and sleep. One MET is 1 kcal per kg per hour; she weighs 50 kg.
     - Meals come from the work and the family: gofio from Mother after the quern, limpets off the rock with Ivo, goat's
       milk from Oren after the round-up, bread on the third morning. Each is eaten once a day.
     - Stages: fed, hungry, empty, weak. A long fast takes her wind and her stamina, not her strength: her stamina fills more
       slowly and has a lower ceiling, and in the whistle fight she tires sooner. Her focus (Eagle Eye) drains while she is
       empty. A skipped Day 2 carries into the attempt on Day 3.
   Shown:
     - Gameplay: the stamina ceiling and refill, focus, the fight's stamina; work feeds her, so the family's jobs matter.
     - Animation: a slump layer on her rig (poseBones:pose) when empty or weak: shoulders forward, head down, arms heavy.
     - Dialogue: her thoughts at each stage (with where food is), and the family in Keilan: Ralena "Si thusantha, kivo",
       Ivo "Si molilne?", Oren "Roluu ithe. Si thusantha." (checked with tools/keilan/check.cjs). The third morning
       remembers a hungry day.
     - Sound: a stomach growl, low and short, on the shared audio graph.
   Why: docs/LISUNA-OPEN-HANDOFF.md "Next: MORTAL16 exertion and meals across the round-up, limpets, mill and the chase".
   Research: docs/plans/OPEN-DAYS-SOURCES.md, "Exertion and meals" (Compendium METs; fasting and endurance; limpets,
   gofio and goat's milk; the concheros); docs/BODY-SHAPE.md §4–5 for the energy model.
   Frame rules: a few multiplies each frame while an open day ticks; no allocation per frame; text only when a stage
   changes; the growl is a 1 s oscillator made only when it sounds.
   ===================================================================================================================== */
HH.openBody16=(()=>{
  const KG=50;                 // [G] 1.60 m (docs/LISUNA.md), lean.
  const MET={rest:1.3,sleep:.95,walk:3.5,run:9.8,herd:4.8,gather:4,grind:3.7,fight:10.3,swim:6};
  const CLIMB=.59;             // kcal per metre climbed: 50 kg × 9.81 m/s² at about 20% muscle efficiency [G from physics].
  const MEALS={mill:450,limpets:125,milk:275,bread:400}; // kcal [G portions × S energy density].
  // fuel above: stage name, stamina ceiling, stamina refill, focus lost per game hour, slump.
  const STAGES=[[150,'',1,1,0,0],[-500,'hungry',1,.9,0,0],[-1100,'empty',.8,.75,2,.5],[-Infinity,'weak',.65,.6,4,1]];
  const WHERE={mill:'Mother has barley to grind at the house.',limpets:'There are limpets on the rocks below the ridge.',milk:'Oren would give me milk for help with the goats.'};
  const THINK={
    hungry:'My stomach is talking. I haven’t eaten since the supper.',
    hungry2:'I’m hungry again.',
    empty:'The ground tilts when I stand up too fast. I need to eat something.',
    weak:'My legs shake on the slope. I can’t run like this for long.'
  };
  let cur=null,on=false;
  function body(p){
    // Old saves and a fresh Day 2: the supper was her last meal, and she followed the prints out before breakfast.
    const b=p.body16??={fuel:400,ate:{},day:2,said:'',spent:0};
    b.ate??={};
    return b;
  }
  function stageOf(p){const f=body(p).fuel;for(const s of STAGES)if(f>s[0])return s;return STAGES[3]}
  const gameMin=dt=>dt*24/(S.dayLen||45);
  function spend(p,met,min){const b=body(p),k=met*KG*min/60;b.fuel-=k;b.spent+=k;return k}
  function meal(p,key){
    const b=body(p);if(b.ate[key])return 0;
    const k=MEALS[key]||0;b.ate[key]=1;b.fuel=Math.min(900,b.fuel+k);b.said='';
    return k;
  }
  // Hours that pass without play (Plans: wait or sleep).
  function pass(p,hours,rest){spend(p,rest?MET.sleep:MET.rest,hours*60)}
  function growl(weak){
    try{
      if(typeof AC==='undefined'||!AC||!AC.createOscillator||S.sfx===false)return;
      const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime;
      o.type='sawtooth';f.type='lowpass';f.frequency.value=200;
      o.frequency.setValueAtTime(74,t);o.frequency.linearRampToValueAtTime(46,t+.95);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(weak?.11:.075,t+.22);g.gain.linearRampToValueAtTime(0,t+1.1);
      o.connect(f);f.connect(g);g.connect(typeof master!=='undefined'&&master||AC.destination);o.start(t);o.stop(t+1.2);
    }catch(_){}
  }
  // One open day. busy: what the day is doing right now ('herd', 'fight' or '').
  function start(p){
    cur=p;on=true;const b=body(p);
    let lastY=null,prev=-1,line='',lineT=0,rumble=40,shown=b.said;
    function think(text){line=text;lineT=5}
    function tick(dt,leg,busy){
      if(document.hidden||dt<=0)return;
      on=true;
      const min=gameMin(dt),sp=Math.hypot(P.vx||0,P.vz||0);
      let met=sp<.3?MET.rest:P.sprint&&sp>4.8?MET.run:MET.walk;
      if(P.inWater)met=Math.max(met,MET.swim);
      if(MET[busy]&&busy!=='fight')met=Math.max(met,MET[busy]);
      if(busy==='fight')met=MET.fight;
      spend(p,met,min);
      if(lastY!==null){const dy=P.y-lastY;if(dy>0&&dy<1.5){b.fuel-=dy*CLIMB;b.spent+=dy*CLIMB}}
      lastY=P.y;
      const s=stageOf(p);
      // Fasting costs endurance, not strength: the ceiling and the refill fall, the blow does not.
      if(prev>=0&&P.stam>prev)P.stam=prev+(P.stam-prev)*s[3];
      if(P.stam>100*s[2])P.stam=100*s[2];
      prev=P.stam;
      if(s[4]&&p.focus!=null)p.focus=Math.max(0,p.focus-s[4]*min/60);
      if(s[1]&&s[1]!==shown){
        const worse=STAGES.findIndex(q=>q[1]===s[1])>STAGES.findIndex(q=>q[1]===shown);
        shown=b.said=s[1];
        if(worse){
          let t=s[1]==='hungry'&&Object.keys(b.ate).length?THINK.hungry2:THINK[s[1]];
          if(s[1]!=='hungry')for(const k in WHERE)if(!b.ate[k]&&!(k==='mill'&&p.flags?.ground)&&!(k==='limpets'&&p.flags?.pickedShells)&&!(k==='milk'&&p.flags?.herded)){t+=' '+WHERE[k];break}
          think(t);growl(s[1]==='weak');rumble=50;
        }
      }else if(!s[1])shown=b.said='';
      if(s[1]&&(rumble-=dt)<=0){rumble=s[1]==='hungry'?95:60;growl(s[1]==='weak')}
      if(lineT>0)lineT-=dt;
    }
    // After the other open-day work has written its hint, a thought holds the line for a few seconds.
    function after(leg){if(lineT>0&&line)leg.hint=line}
    return {tick,after,think,get stage(){return stageOf(p)[1]}};
  }
  // What the family says and does when they see her. Returns the scene text, or ''; eating happens here.
  function offer(who,p,ok=true){
    if(!p)return '';
    const hungry=!!stageOf(p)[1];
    if(who==='ralena')return hungry?'Si thusantha, kivo.\nYou’re hungry, child. I can see it. “Turn it with me. Then you eat.”':'';
    if(who==='ivo')return hungry?'\n\nSi molilne?\nDid you eat? He is already prising the biggest one off the rock with his thumbnail.':'';
    if(who==='oren'){
      if(!ok)return '';
      meal(p,'milk');
      return hungry?'\n\nRoluu ithe. Si thusantha.\nHe milks the brown nanny into a gourd and holds it out until I have drunk all of it. “Drink the milk. You’re hungry, I can see it.”':
        '\n\nHe milks the brown nanny into a gourd. We pass it back and forth until it’s empty.';
    }
    if(who==='breakfast'){
      // The night between: about eight hours asleep, then the bread.
      if(body(p).ate.bread)return '';
      pass(p,8,true);
      const low=body(p).fuel<-500;
      meal(p,'bread');
      if(low){body(p).fuel+=MEALS.bread*.5;return 'I eat my piece before she has sat down. She pushes hers across the stone to me without a word.\n\n'}
      return '';
    }
    return '';
  }
  // The whistle fight: her stamina ceiling and how fast it comes back.
  function fight(p){const s=p?stageOf(p):STAGES[0];return {top:100*s[2],rate:s[3]}}
  // The slump, on her own rig only, only while her island act runs.
  HH.on('poseBones:pose',function(A,D,dn,o){
    if(!on||!cur||!dn||dn.castId!=='orig.lisuna'||o&&(o.fight||o.corpse63||o.carry63))return;
    if(!document.body.classList.contains('lisuna16')){on=false;return}
    const w=stageOf(cur)[5];if(!w)return;
    A.T1[0]-=.07*w;A.H1[0]-=.11*w;A.la*=1-.2*w;A.ra*=1-.2*w;A.lz+=.035*w;A.rz-=.035*w;
  },{id:'claudeA/openBody16:pose',owner:'claudeA',order:9150});
  return {start,offer,meal,pass,fight,body,stage:p=>stageOf(p)[1],spend,MET,MEALS,STAGES};
})();
