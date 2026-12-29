/* =====================================================================================================================
   055zzzzu WATER_FOOD (HH.waterFood16): Lisuna gets thirsty and drinks at the spring, digs fern root, picks dates, and
   can steal the sailors' biscuit. What she brings home goes into the household's supper (055zzzy), told on the third
   morning.
   Why: Jessie approved it on 22 Dec ("Days 4"): "she gets thirsty and drinks at the spring. She can gather wild food or
   steal from the shore party, and day two's evening gets a meal." The supper was already built (055zzzy, from her
   hunting), so the wild food and the biscuit feed that supper; nothing here makes a second one.
   What:
     - Thirst in litres short, kept in her open-day save (prep16.body16.water, optional). It runs on the game clock and
       grows with how hard she works (the same METs as 055zzzx) and with the heat of the cell she stands in (WEB16).
       Hours she waits or sleeps cost water too. Stages: thirsty (0.5 L, 1% of her 50 kg), parched (1 L, 2%: endurance
       falls), dry (2 L, 4%: headache and a much lower ceiling).
     - Drinking: Y at the spring (L.spring). She kneels and scoops with her hands until she has had enough. Not while
       the Castilian water party is at the spring. Meals give water too: gofio with water, Oren's milk, supper,
       the morning bread. Ralena sees a parched child at the quern: "Ela ithe, kivo." (Drink water, child.)
     - Wild food from the field itself (036 floraPlan119 and the island's palms, no parallel plants):
         bracken: Y digs the root (about 4 s). Raw it is not food; she takes it home, where Mother roasts and pounds it;
         palms: Y picks dates from a young palm, or the fallen ones under a tall palm, in the date season only. She eats a
           handful there and keeps one for home.
       Each plant gives once a day.
     - Stealing: the water party's bundle (055zzzt) now holds a ship's biscuit. If she is very hungry she eats it on the
       way, and it is so dry it makes her thirstier. If not, she takes it home, and Mother has to decide what to do with
       Castilian bread in her house.
   Shown:
     - Gameplay: thirst lowers her stamina ceiling and refill; the spring, the family and the meals fix it; digging and
       drinking take time and leave her low on the ground; the supper changes with what she brings home.
     - Animation: kneeling to drink or dig in her first-person view (the lens goes down to the ground and comes back up),
       through 055zzzzr's lens hook; thirst makes her breath and sway heavier (055zzzzr's weight).
     - Dialogue: her thoughts at each stage, saying where water is; Ralena's Keilan; the supper lines on the third morning.
     - Sound: water scooped by hand (water-hand.mp3) and soil dug (step-mud.mp3), both already in the game.
   Research: docs/WATER-FOOD.md (EFSA water intake; thirst at 1–2% body mass; 2% hypohydration and endurance; Canary palm
   fruit May–June; bracken rhizome toxins and cooking; fern-root bread in hungry years; ship's biscuit as the sailors'
   staple). The amounts are game inferences, tagged there.
   Frame rules: a few multiplies per frame while an open day ticks; the food plants near the houses are collected once
   into a typed array; the cell temperature is read every 5 s; sounds are decoded once and played on one gain node; no
   allocation per frame.
   ===================================================================================================================== */
HH.waterFood16=(()=>{
  const KG=50;
  // litres lost per game hour per MET [G]: resting turnover about 1.3 L/day from 2.0 L/day total water at moderate
  // activity (EFSA), with 20–30% of that from food; running near 0.4 L/h for a 50 kg girl.
  const PER_MET=.042,SLEEP=.035,REST=.055;
  const STAGES=[[2,'dry',.65,.6,1.5],[1,'parched',.85,.85,1.2],[.5,'thirsty',1,1,1],[-Infinity,'',1,1,1]];
  const MEAL_WATER={mill:.35,milk:.45,limpets:.05,bread:.35,supper16:.6};
  const THINK={
    thirsty:'My mouth is dry. The spring is below the houses.',
    parched:'My tongue sticks to my teeth. I need water before I run anywhere.',
    dry:'My head is pounding behind my eyes. I need water. Now.'
  };
  const DIG=4,DRINK_MIN=1.4,SCOOP=.9,PLANT_R=1.9,PALM_R=2.6;
  const M={drinks:0,scoops:0,dug:0,dates:0,biscuit:'',supper:'',sound:'',err:''};
  let cur=null,live=null;
  function water(p){const b=HH.openBody16?.body(p);if(!b)return 0;b.water??=.35;return b.water}   // she went out before breakfast
  function add(p,l){const b=HH.openBody16?.body(p);if(b)b.water=Math.max(0,Math.min(3.5,(b.water??.35)+l))}
  function stageOf(p){const w=water(p);for(const s of STAGES)if(w>s[0])return s;return STAGES[3]}
  function food(p){const f=p.food16??={fern:0,dates:0,biscuit:0,dug:[],day:p.day16||0};f.dug??=[];return f}
  // ---------- sounds ----------
  const BUF={},LOADING={};let out=null;
  function load(k){
    if(BUF[k]||LOADING[k])return;LOADING[k]=1;
    try{audioInit()}catch(_){}
    if(typeof AC==='undefined'||!AC||typeof fetch!=='function'){LOADING[k]=0;return}
    fetch('audio/sfx/'+k+'.mp3').then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer()})
      .then(b=>AC.decodeAudioData(b)).then(b=>{BUF[k]=b;M.sound='ok'}).catch(e=>{M.sound=String(e.message||e);setTimeout(()=>LOADING[k]=0,10000)});
  }
  function play(k,gain){
    if(document.hidden||typeof S!=='undefined'&&(!S.volume||S.sfx===false))return;
    if(!BUF[k]){load(k);return}
    if(typeof AC==='undefined'||!AC||typeof master==='undefined'||!master)return;
    try{
      if(!out){out=AC.createGain();out.connect(master)}
      out.gain.value=gain;
      const src=AC.createBufferSource();src.buffer=BUF[k];src.playbackRate.value=.92+Math.random()*.16;src.connect(out);
      src.onended=()=>src.disconnect();src.start(0);
    }catch(e){M.sound=String(e.message||e)}
  }
  // ---------- the lens: kneeling in her own view ----------
  const LENS={k:0,want:0};
  function lens(L){
    if(LENS.k<.001)return;
    const e=LENS.k*LENS.k*(3-2*LENS.k);
    // She leans forward over it as she goes down, so the view clears her own body and basket.
    // Only as far forward as there is open air: the lens never goes into the well housing or a wall.
    const s=Math.sin(L.yaw),c=Math.cos(L.yaw);let f=.3*e;
    if(typeof coll==='function'&&coll(L.x-s*f,L.y-.34*e-.1,L.z-c*f,.12,.2))f=0;
    L.x-=s*f;L.z-=c*f;L.y-=.34*e;L.pitch-=.42*e;
  }
  // ---------- one open day ----------
  let bodyRef=null;
  function start(ctx,p,L,id,body,party){
    cur=p;bodyRef=body;const f=food(p);
    // A new day: every plant gives again.
    const day=id==='hunt16'?3:id==='later16'?'later'+Math.floor((p.hours||0)/24):2;
    if(f.day!==day){f.day=day;f.dug.length=0}
    const home=L.start||P;
    // The water itself: the end of the shore route at the well (055zzzc meets a few steps back from it, on clear path).
    const well=HH.shore18?.state?.()?.route?.at?.(-1)||L.spring;let face=0;
    // The food plants within 260 m of the houses, once: kind (1 bracken, 2 young palm, 3 tall palm), x, z.
    const plants=[];
    try{
      for(const q of (typeof floraPlan90==='function'?floraPlan90()||[]:[])){
        if(q.kind!=='bracken'&&q.kind!=='palm')continue;
        if(Math.hypot(q.x-home.x,q.z-home.z)>260)continue;
        plants.push(q.kind==='bracken'?1:2,q.x,q.z);
      }
      for(const t of (typeof treeCanopies!=='undefined'?treeCanopies:[])){
        if(t.felled||t._fell||t.sp!=='palm119')continue;
        if(Math.hypot(t.x-home.x,t.z-home.z)>260)continue;
        plants.push(3,t.x,t.z);
      }
    }catch(e){M.err=String(e.message||e)}
    const PL=new Float32Array(plants);
    let near=-1,scan=0,temp=20,tempT=0,act='',actT=0,actLen=0,scoopT=0,prevStam=-1,shown=stageOf(p)[1],thought='',thoughtT=0;
    const ripe=()=>{const s=typeof WEB16!=='undefined'&&WEB16.season?WEB16.season():1;return s===0||s===1};
    function think(t){thought=t;thoughtT=5;body?.think?.(t)}
    // A prompt wins over her own last thought (055zzzx shows thoughts over the hint for 5 s).
    function ask(leg,t){leg.hint=t;if(thoughtT>0){thoughtT=0;body?.think?.('')}}
    function idOf(i){return Math.round(PL[i+1]*2)+':'+Math.round(PL[i+2]*2)}
    function find(){
      near=-1;let bd=1e9;
      const fx=-Math.sin(P.yaw||0),fz=-Math.cos(P.yaw||0);
      for(let i=0;i<PL.length;i+=3){
        const dx=PL[i+1]-P.x,dz=PL[i+2]-P.z,r=PL[i]===3?PALM_R:PLANT_R,d2=dx*dx+dz*dz;
        if(d2>r*r||d2>=bd)continue;
        const d=Math.sqrt(d2)||.01;if(d>.8&&(dx*fx+dz*fz)/d<.2)continue;
        bd=d2;near=i;
      }
    }
    // Is anyone from the ship at the spring?
    function watched(){
      if(!party?.active?.())return false;
      for(const a of [party.lead,party.rear])if(a&&Number.isFinite(a.x)&&Math.hypot(a.x-L.spring.x,a.z-L.spring.z)<24)return true;
      return false;
    }
    // Every frame of the open day, after 055zzzx's tick: thirst, the stamina it costs, and her thought when it changes.
    function drain(dt,busy){
      if(document.hidden||dt<=0)return;
      const min=dt*24/(S.dayLen||45),sp=Math.hypot(P.vx||0,P.vz||0),B=HH.openBody16,MET=B?.MET||{};
      let met=sp<.3?MET.rest||1.3:P.sprint&&sp>4.8?MET.run||9.8:MET.walk||3.5;
      if(busy==='fight')met=MET.fight||10.3;else if(busy==='herd')met=Math.max(met,MET.herd||4.8);
      if((tempT-=dt)<=0){tempT=5;try{const c=typeof WEB16!=='undefined'&&WEB16.at?WEB16.at(P.x,P.z):null;if(c&&Number.isFinite(c.t))temp=c.t}catch(_){}}
      const heat=1+Math.max(0,temp-20)*.05;
      if(P.inWater)met=Math.min(met,3);   // in the sea she sweats less [G]
      add(p,PER_MET*met*heat*min/60);
      const s=stageOf(p);
      if(prevStam>=0&&P.stam>prevStam)P.stam=prevStam+(P.stam-prevStam)*s[3];
      if(P.stam>100*s[2])P.stam=100*s[2];
      prevStam=P.stam;
      if(s[1]&&s[1]!==shown){
        const worse=STAGES.findIndex(q=>q[1]===s[1])<STAGES.findIndex(q=>q[1]===shown);
        shown=s[1];if(worse)think(THINK[s[1]]);
      }else if(!s[1])shown='';
      if(thoughtT>0)thoughtT-=dt;
    }
    // The prompts and the work. Returns true when it used the press.
    function tick(dt,leg,use,meeting){
      if(actT>0){
        actT-=dt;LENS.want=1;P.vx=P.vz=0;
        if(act==='drink'){let d=face-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=d*Math.min(1,dt*5)}
        if(act==='drink'&&(scoopT-=dt)<=0){scoopT=SCOOP;play('water-hand',.55);M.scoops++;add(p,-.32)}
        if(act==='dig'&&(scoopT-=dt)<=0){scoopT=1.1;play('step-mud',.6)}
        leg.hint=act==='drink'?'Drinking from my hands':'Digging out the root';
        if(actT<=0)done();
        LENS.k+=(1-LENS.k)*Math.min(1,dt*6);
        return true;
      }
      LENS.k+=(0-LENS.k)*Math.min(1,dt*5);
      if((scan-=dt)<=0){scan=.25;find()}
      const w=water(p);
      // The spring.
      const at=(q,r)=>q&&Math.hypot(P.x-q.x,P.z-q.z)<r&&Math.abs(P.y-q.y)<2.2;
      if(!meeting&&(at(L.spring,2.4)||at(well,3))){
        if(watched()){if(!/Wait here/.test(leg.hint||''))leg.hint='Not with them at the spring.';return false}   // at the meeting place the way to wait stays readable (28 Dec: it was covered, and nobody could tell how to go on)
        if(w>.08){
          ask(leg,'Y / E · Drink at the spring');
          if(use){act='drink';actLen=actT=Math.min(5.5,DRINK_MIN+w*1.6);scoopT=.35;face=well&&Math.hypot(well.x-P.x,well.z-P.z)>.4?c117Yaw(well.x-P.x,well.z-P.z):P.yaw;return true}
        }
        return false;
      }
      if(near<0)return false;
      const kind=PL[near],key=idOf(near),done1=f.dug.includes(key);
      if(kind===1){
        if(done1){leg.hint='I’ve dug this one already.';return false}
        if(f.fern>=3){leg.hint='I can’t carry more root.';return false}
        ask(leg,'Y / E · Dig the bracken root');
        if(use){act='dig';actLen=actT=DIG;scoopT=.3;return true}
        return false;
      }
      if(!ripe()){leg.hint='The dates are green and hard. Not this season.';return false}
      if(done1){leg.hint='Nothing left in reach.';return false}
      ask(leg,kind===3?'Y / E · Gather the fallen dates':'Y / E · Pick dates');
      if(use){
        f.dug.push(key);f.dates++;M.dates++;
        const B=HH.openBody16;if(B)B.body(p).fuel+=70;   // a handful eaten there [G]
        add(p,-.03);play('step-grass',.35);
        think(kind===3?'Sticky and gritty with sand. I eat a handful and wrap the rest for Tobin.':'Small and sweet, mostly stone. I eat a handful and keep the rest for home.');
        return true;
      }
      return false;
    }
    function done(){
      if(act==='drink'){
        M.drinks++;const b=HH.openBody16?.body(p);if(b)b.water=Math.min(b.water,.05);
        think(stageOf(p)[1]?'':'Cold enough to hurt my teeth. I drink until my stomach is tight.');
      }else if(act==='dig'){
        const key=idOf(near>=0?near:0);f.dug.push(key);f.fern++;M.dug++;
        HH.openBody16?.spend?.(p,HH.openBody16.MET.gather,DIG*24/(S.dayLen||45));
        think(f.fern===1?'Black and bitter, as long as my arm. Raw it would make me sick. Mother can roast it.':'Another root for the fire.');
      }
      act='';actT=0;LENS.want=0;
    }
    function after(leg){if(thoughtT>0&&thought&&!actT)leg.hint=thought}
    return live={tick,drain,after,get busy(){return actT>0},get stage(){return stageOf(p)[1]},
      trace:()=>({water:+water(p).toFixed(3),stage:stageOf(p)[1],temp,near:near>=0?[PL[near],+Math.hypot(PL[near+1]-P.x,PL[near+2]-P.z).toFixed(1)]:null,
        plants:PL.length/3,act,actT:+actT.toFixed(2),lens:+LENS.k.toFixed(3),food:{fern:f.fern,dates:f.dates,biscuit:f.biscuit,dug:f.dug.length},ripe:ripe(),...M})};
  }
  // ---------- the biscuit from the water party's bundle (055zzzt) ----------
  function stole(p,body=bodyRef){
    const f=food(p),st=HH.openBody16?.stage(p)||'';f.stole=1;
    if(st==='empty'||st==='weak'){
      const B=HH.openBody16;if(B){B.MEALS.biscuit16=330;B.meal(p,'biscuit16')}
      add(p,.2);M.biscuit='eaten';
      body?.think?.('I eat it behind the rocks. It’s hard as wood and so dry it sticks in my throat. Their bread. I need water.');
    }else{
      f.biscuit=1;M.biscuit='kept';
      body?.think?.('Their bread is hard as a roof tile. I wrap it in my sleeve for Mother.');
    }
  }
  // ---------- meals give water, and waiting costs it ----------
  function wrap(){
    const B=HH.openBody16;if(!B||B.__water16)return;B.__water16=1;
    const meal=B.meal,pass=B.pass,offer=B.offer;
    B.meal=function(p,key){const k=meal.apply(this,arguments);if(k&&MEAL_WATER[key])add(p,-MEAL_WATER[key]);return k};
    B.pass=function(p,hours,rest){add(p,(rest?SLEEP:REST)*hours);return pass.apply(this,arguments)};
    B.offer=function(who,p){
      let t=offer.apply(this,arguments);
      if(who==='ralena'&&p&&water(p)>1){
        t=(t?t+'\n\n':'')+'Ela ithe, kivo.\nShe stops the stone and holds the water jar out to me before anything else. “Drink, child.”';
        add(p,-water(p)+.05);
      }
      return t;
    };
  }
  // ---------- the supper (055zzzy), told on the third morning ----------
  function supper(p,text){
    if(!p||!p.food16)return text;
    const f=p.food16;if(f.told!=null)return f.told;
    let s=text;
    const B=HH.openBody16,poor=/^Supper was gofio and water/.test(text);
    if(f.fern){
      if(poor)s=s.replace(/^Supper was gofio and water and nothing in it\.[^\n]*\n\n/,'Mother roasted the fern root in the embers and pounded it into the last of the barley. It was black and bitter. Nobody left any.\n\n');
      else s+='Mother roasted the fern root in the embers. She’s keeping the bread for the morning.\n\n';
      if(B){B.MEALS.fern16=110*f.fern;B.meal(p,'fern16')}
    }
    if(f.dates)s+='Tobin ate the dates one at a time and lined the stones up along the step.\n\n';
    if(f.biscuit){
      s+='Mother turned the Castilian biscuit over in her hands for a long time. She smelled it. Then she broke it into the pot with the water, and she didn’t say a word until the pot was empty. “Don’t bring their bread into this house again.”\n\n';
      if(B){B.MEALS.biscuit16h=200;B.meal(p,'biscuit16h')}
    }
    M.supper=s===text?'':'changed';
    f.told=s;
    return s;
  }
  function hook(){
    wrap();
    const H=HH.openHunt16;
    if(H&&!H.__water16){H.__water16=1;const old=H.supper;H.supper=function(p){return supper(p,old.apply(this,arguments)||'')}}
  }
  function trace(){return live?live.trace():{...M}}
  // 055zzzzr: how much heavier her breath and sway are for thirst.
  function weight(){return cur&&live?stageOf(cur)[4]:1}
  return {start,stole,hook,lens,supper,trace,water,weight,stage:p=>stageOf(p)[1],STAGES};
})();
HH.waterFood16.hook();
