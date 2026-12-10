/* ===================== [WILLA'S WOOD v1.12.15] BEGIN ===================== */
/* owner claudeA. First Light, the latch on Willa's door.
   The island households own the trees: cutting on a hearth's land is a wrong they answer (LAND80: "That is our
   tree!"), and the unasked-ground scene says it plainly ("Those are our trees coming down"). Yet the latch step
   sent the player to buy the crew's timber or fell a tree, and nothing said where the wood for an Original's own
   door should come from. Now it comes through her household: Willa keeps seasoned windfall under the eaves, as
   island households kept dead wood rather than felling living trees for small work, and gives what the latch needs.
   - "Ask Willa for wood for the latch" is the first button on Willa and at her door while the step needs logs;
     if she is not close, the button walks you to her.
   - Every conversation with Willa starts with the request while the step needs wood (Y talks, and without an
     interpreter Y on Willa opens the Keilan greeting). Her "Let me see what the latch needs" asks for the wood
     instead of opening the night panel. Without shared words it works by gesture: the bar, the wood, the door.
   - She gives the logs the latch still needs (up to three). If they went into something else, she gives once
     more, then sends you to Gil. "Where may I gather wood myself?" teaches the customs: the forest past the old
     stones is nobody's; on a hearth's land ask its keeper; nobody cuts the kesmun.
   - The door's night-panel button no longer also reads "Mend the latch" (it opened the lights panel, so with too
     few logs the button that said Mend never mended). It reads "Light and watch".
   - The objective and the guide marker point at Willa until she has given the wood, then at the door.
   - The door's mend counts the shared store too (the housing chapter's repair always did), so the canoe's logs
     work wherever they were put.
   - Gil's "Buy 3 logs" is on the first page of his conversation again.
   - "A place at the fire" shows its repair step as the next real move (ask Willa, mend at the door, stay while it
     is mended) and its repair panel offers the wood or the mend; the marker follows the same order.
   - At night, with Willa asleep or indoors, asking at her door says so instead of walking you into her house.
   - Y on Gil opens the settlement chapter's talk (codex19's shortcut); the quest step is its first choice now.
   - Willa sees what went into her door: her windfall (she remembers it kindly), the company's ship timber from
     Gil or the store (a remark: it did not grow here; Gil's logs came off the boat, so selling them breaks no
     household rule), or wood cut on a hearth's land without leave (she knows it, and it costs her regard).
   - One press, one choice: a scene opened by Y no longer takes that same press as its top answer (Y on Gil had
     gone straight through "Let us deal with the work" to the landing plan). */
(function(){
 'use strict';
 const fresh=()=>({v:1,given:0,day:0,logs:0,willaLeft:0,gilLeft:0,mend:null});let W=fresh();
 const willa=()=>{try{return campaignPerson70('Willa Reed')}catch(_){return null}};
 const home=()=>{try{return campaignHome70(0)}catch(_){return null}};
 const logsHave=()=>(inv.log||0)+((typeof town!=='undefined'&&town.stock&&town.stock.log)||0);
 /* the latch step is open: the door stage, nothing held or done, the home standing */
 function open(){try{if(!campaignOn70()||CAMP70.complete||campaignStage70()!=='door')return false;if(HH.shore18&&HH.shore18.early&&HH.shore18.early())return false;
   const r=CAMP70.repair,h=home();return !!h&&!h.ruined&&!r.done&&!r.held}catch(_){return false}}
 /* and it still needs wood: fewer than three logs between the bag and the shared store (the housing chapter's
    repair already counts both; the door's own mend counted only the bag) */
 const need=()=>open()&&logsHave()<3;
 const canGive=()=>W.given<2;
 const present=e=>{try{return !!(e&&e.v&&!e.dead&&!e.v.captive&&nearStoryActor69(e)&&safeSceneActor69(e))}catch(_){return false}};
 function give(e,n){if(n<=0)return;giveItem('log',n,true);W.given++;W.day=dayCount;W.logs+=n;W.willaLeft+=n;
  try{gesture68(e,'handover68')}catch(_){}
  try{campaignEvent70('wood1215',e.v.name+' gave '+n+' log'+(n>1?'s':'')+' of seasoned windfall from under her eaves for the latch on her own door.',uid68(e))}catch(_){}
  try{remember68(e,'wood1215','I gave the newcomer windfall from under our eaves to mend our own door.',playerDNA().uid)}catch(_){}
  try{addFriend(e,1)}catch(_){}
  try{saveGame(false)}catch(_){}
  toast('wood1215',e.v.name+' gives you '+n+' log'+(n>1?'s':'')+' of seasoned windfall. Mend the latch at her door.',5500);}
 function customs(e){return storyResponse69(e,'“Past the old stones the forest is nobody’s. Take what lies on the ground there, and watch the treeline. On a hearth’s land, ask its keeper first. The trees that stand close together are kesmun. Nobody cuts them.”');}
 const understood=e=>{try{return !HH.contact18||!HH.contact18.canUnderstand||HH.contact18.canUnderstand(e)}catch(_){return true}};
 function ask(e){e=e||willa();if(!need())return false;
  if(!e||e.dead||e.v.captive){toast('wood1215','Willa cannot give you wood now. Gil keeps the company’s timber at the landing.',4500);return false;}
  if(!present(e)){const h=home(),atDoor=h&&nearDoor70(h);
   if(atDoor&&(e.v.sleeping||e.hidden)){toast('wood1215',(e.v.sleeping?'Willa is asleep. ':'Willa is indoors. ')+'Ask her for the wood when she is up and about, or buy timber from Gil at the landing.',5000);return false;}
   followCampaign70(e,'Willa Reed · ask for wood for the latch');return false;}
  const short=Math.max(0,3-(inv.log||0)),talk=understood(e),first=!W.given;
  if(!canGive())return playStoryScene69({id:'contact18-wood1215-none',actor:e,title:e.v.name+' · wood for the door',gesture:'listen',
   line:talk?'“There is nothing left under the eaves. You have had our windfall twice. Gil keeps your company’s timber at the landing.”'
    :'Willa shows you the bare place under the eaves where the windfall was stacked, then points down the path toward the landing, where Gil keeps the company’s timber.',
   choices:[...(talk?[{id:'own',text:'“Where may I gather wood myself?”',run:()=>customs(e)}]:[]),{id:'end',text:'Leave the conversation',run:endStoryScene69}]});
  /* without shared words this still works by gesture: the bar, the wood, the door. It is a small, practical
     exchange, not an agreement about land, so nothing here needs an interpreter. The scene ids start with
     contact18- because the shore module turns any other scene with an Original you cannot understand into the
     Keilan greeting (052 line 714). */
  const line=talk?(first?'“The door is ours, and so is the wood. Nobody here fells a living tree to mend a bar. There is seasoned windfall under the eaves, from the winter storm. Take what the latch needs. Bring the shavings back to my fire.”'
     :'“I gave you wood for this door already.” (She looks at the stack under the eaves, then at you.) “Take what it needs. This time it goes into the door.”')
    :(first?'You point at the broken bar, then at your empty hands. Willa answers in Keilan, short and practical, and pulls seasoned lengths of windfall from the stack under the eaves. She taps the bar, then the wood, then shakes her head toward the living trees: this goes into the door, and nobody cuts a tree for it.'
     :'Willa looks at your empty hands and says something sharp in Keilan. She pulls more windfall from under the eaves, taps the bar twice and holds your eye: into the door, this time.');
  return playStoryScene69({id:'contact18-wood1215',actor:e,title:e.v.name+(talk?' · wood for the door':' · speaking Keilan'),gesture:first?'resolve':'listen',line,
   choices:[{id:'take',text:talk?(first?'“Thank you. I will mend it before dark.”':'“It went to the camp. I am sorry. It goes into the door this time.”'):'Take the wood, and nod toward the door.',run:()=>{endStoryScene69();give(e,short);}},
    ...(talk?[{id:'own',text:'“Where may I gather wood myself?”',run:()=>customs(e)}]:[]),
    {id:'later',text:talk?'“Not yet.”':'Step back and leave the wood where it is.',run:endStoryScene69}]});}
 const askText=e=>understood(e)?'“The latch needs wood. What may I use?”':'Point at the broken latch, then at your empty hands.';

 /* mend with the shared store topping up the bag, as the housing chapter's repair does */
 function mendTop(){const bag=inv.log||0,miss=Math.max(0,3-bag);if(logsHave()<3){toast('wood1215','Three logs are needed. Ask Willa for wood for the latch.',3500);return false;}
  if(miss){stockAdd('log',-miss);giveItem('log',miss,true);}W.fromStore=miss;const r=mendLatch105();W.fromStore=0;if(!r&&miss&&!CAMP70.repair.held){takeItem('log',miss);stockAdd('log',miss);}return r;}
 /* the first button on Willa and at her door */
 HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||bmOn||IN.on||!campaignOn70())return a;
   /* the bare "Mend the latch" is the night panel's button (lights and watch); the real mend reads "Mend the latch · 3 logs" */
   for(const x of a)if(x&&x.n==='Mend the latch')x.n='Light and watch';
   if(!open())return a;
   const w=willa(),e=tgtEnt&&tgtEnt.v&&!tgtEnt.dead?tgtEnt:null,p=!e&&tgt&&tgt.prop?tgt.prop:null,h=home();
   const atDoor=!!(h&&((p&&p.tid==='door'&&campaignHomeProp70(h,p))||(!e&&nearDoor70(h)&&Math.hypot(P.x-h.door.x,P.z-h.door.z)<2.6)));
   let first=null;
   if(atDoor&&nearDoor70(h)&&(inv.log||0)<3&&logsHave()>=3&&!a.some(x=>x&&x.id105==='quest.willa.mend'))first={n:talkLabel105('quest.willa.mend',{logs:3}),ic:'',story105:true,id105:'quest.willa.mend',fn:mendTop};
   else if(need()&&canGive()&&((e&&e===w)||atDoor))first={n:'Ask Willa for wood for the latch',ic:'',story105:true,id105:'wood1215.ask',fn:()=>ask(w)};
   if(!first)return a;const out=[first,...a];out.name=a.name;out.icon=a.icon;return out}catch(_){return a}},{id:'wood1215/ask',owner:'claudeA',order:190000});

 /* the talk card: the quest step is picked first, then the resistance module puts "Talk about our streets and
    supplies" into the second slot, which had pushed "Buy 3 logs" off Gil's first page. The step goes back to the
    first slot. */
 {const old=rootEntries78;rootEntries78=function(all,e){const r=old.apply(this,arguments);try{if(!campaignOn70())return r;
    const steps=new Set([talkLabel105('quest.willa.mend',{logs:3}),talkLabel105('quest.supper.join',{}),talkLabel105('quest.supper.wait',{}),'Ask Willa for wood for the latch']);
    const q=all.find(x=>x&&x.story105&&(steps.has(x.n)||/^Buy \d+ logs? · /.test(x.n)));
    if(q&&r.picked[0]!==q){const picked=[q,...r.picked.filter(x=>x!==q)];const drop=picked.length>3?picked.pop():null;r.picked=picked;r.rest=all.filter(x=>!picked.includes(x));}}catch(_){}return r;};}

 /* Y runs the first button. The settlement chapter puts its talk first on every crew member and household
    (codex19, order 190000), which pushed the quest step down: Y on Gil opened the landing plan instead of
    "Buy 3 logs". The step the objective names goes back to the front. */
 const STEP=/^quest\.(gil\.buy3|willa\.mend|supper\.join|supper\.wait)$/;
 HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||!campaignOn70())return a;const q=a.filter(x=>x&&(x.id105==='wood1215.ask'||STEP.test(x.id105||'')));if(!q.length||a.indexOf(q[0])===0&&q.every((x,i)=>a[i]===x))return a;
   const out=[...q,...a.filter(x=>!q.includes(x))];out.name=a.name;out.icon=a.icon;return out}catch(_){return a}},{id:'wood1215/step-first',owner:'claudeA',order:190001});

 /* any conversation with Willa while the latch needs wood starts with the wood: Y talks, and without an interpreter
    Y on Willa opens the Keilan greeting (contact18), so the request has to live inside her scenes, not only in the
    action list. Her own story scene's "Let me see what the latch needs" asks for the wood instead of opening the
    night panel. */
 {const old=playStoryScene69;playStoryScene69=function(q){try{const e=q&&q.actor,w=willa();if(e&&w&&e===w&&!/wood1215/.test(q.id||'')&&need()&&canGive()&&Array.isArray(q.choices)){
    let ch=q.choices.map(c=>c.id==='door70'?{...c,text:askText(e),run:()=>ask(e)}:c);
    if(!ch.some(c=>c.id==='door70'))ch=[{id:'wood1215',text:askText(e),run:()=>ask(e)},...ch];
    return old.call(this,{...q,choices:ch});}}catch(_){}return old.apply(this,arguments);};}

 /* Y on anyone with a settlement-chapter line (Gil, the crew, the households) opens the chapter's own talk
    (codex19's controller shortcut), not the talk card, so the quest step was missing there: Y on Gil, sent to buy
    logs, gave "Let us deal with the work" and the landing plan. The step the objective names goes first. */
 {const old=playStoryScene69;playStoryScene69=function(q){try{if(q&&q.id==='chapter19-talk'&&q.actor&&q.actor===tgtEnt&&campaignOn70()&&Array.isArray(q.choices)&&typeof questActs105==='function'){
    const steps=questActs105().filter(x=>x&&x.fn&&!q.choices.some(c=>c.id==='step-'+x.id105));
    if(steps.length)return old.call(this,{...q,choices:[...steps.map(x=>({id:'step-'+x.id105,text:x.n,run:()=>{endStoryScene69();x.fn();}})),...q.choices]});}}catch(_){}return old.apply(this,arguments);};}
 /* one press, one choice: a scene opened by a button press (Y on a person opens their talk at once) read that
    same press as picking its top answer, because the scene's controller kept the buttons from before it opened.
    The talk card already starts from the live buttons (openConv78); every scene now does. */
 {const old=playStoryScene69;playStoryScene69=function(){const r=old.apply(this,arguments);try{if(r!==false&&typeof CONV78!=='undefined'&&typeof padGet==='function'){const g=padGet();if(g&&g.buttons)CONV78.prev=Array.from(g.buttons,b=>!!(b&&(b.pressed||b.value>.5)));}}catch(_){}return r;};}

 /* where the three logs in her door came from. The households' rule is about their trees: Gil's stack is the
    ship's timber ("I carried them off the boat"), so it is not theirs, and Gil may sell it. Willa still sees what
    went into her own door: her windfall, the company's foreign timber, or wood cut on a hearth's land without
    leave (LAND80 keeps that debt), and the last she answers. */
 const landDebt=()=>{try{const L=land80();return L?Object.values(L.debt||{}).reduce((a,b)=>a+(b||0),0):0}catch(_){return 0}};
 {const old=buyCrewWood70;buyCrewWood70=function(){const r=old.apply(this,arguments);if(r)W.gilLeft++;return r;};}
 {const old=repairFirstDoor70;repairFirstDoor70=function(source,worker){const bag0=inv.log||0,st0=(town.stock&&town.stock.log)||0,r=old.apply(this,arguments);
   try{if(r&&CAMP70.repair.held){const fromBag=Math.max(0,bag0-(inv.log||0)),fromStoreBag=Math.min(fromBag,W.fromStore||0),store=Math.max(0,st0-((town.stock&&town.stock.log)||0))+fromStoreBag;let rem=fromBag-fromStoreBag;
     const willa=Math.min(rem,W.willaLeft);W.willaLeft-=willa;rem-=willa;const gil=Math.min(rem,W.gilLeft);W.gilLeft-=gil;rem-=gil;
     const felt=rem>0&&landDebt()>0?rem:0;W.mend={willa,gil,store,felt,other:rem-felt,day:dayCount};}}catch(_){}return r;};}
 {const old=finishDoor70;finishDoor70=function(){const r=old.apply(this,arguments);try{if(r&&W.mend&&!W.mend.seen){const m=W.mend,e=willa();m.seen=true;if(!e||e.dead)return r;
    const near=e&&!e.v.sleeping&&!e.hidden&&Math.hypot(e.x-P.x,e.z-P.z)<14,say=t=>{if(near)try{npcSay(e,t,4200)}catch(_){}};const me=(()=>{try{return playerDNA().uid}catch(_){return 0}})();
    if(m.felt){say(understood(e)?'These came from our land. You mended my door with our own trees.':'(Willa runs a thumb over the fresh cut and looks toward the stumps.)');
     try{addFriend(e,-3)}catch(_){}try{remember68(e,'wood1215-felt','The newcomer mended our door with trees cut from our land without asking.',me)}catch(_){}
     try{campaignEvent70('wood1215','Willa saw that the wood in her mended latch was cut on the households’ land without leave.',uid68(e))}catch(_){}
     toast('wood1215','Willa knows that wood. It was cut on a hearth’s land without leave.',5500);}
    else if(m.gil||m.store){say(understood(e)?'That wood did not grow here. Your ship’s timber, in my door.':'(Willa taps the squared foreign timber in her door, and says nothing.)');
     try{remember68(e,'wood1215-ship','The newcomer mended our door with their ship’s timber, not ours. They did not ask what we use.',me)}catch(_){}
     try{campaignEvent70('wood1215','Willa’s latch was mended with the company’s own timber from the ship, not the household’s windfall.',uid68(e))}catch(_){}}
    else if(m.willa>=3){try{remember68(e,'wood1215-ours','Our door is mended with our own windfall, the way we would have done it.',me)}catch(_){}try{addFriend(e,1)}catch(_){}}
    try{saveGame(false)}catch(_){}}}catch(_){}return r;};}

 /* the objective and the marker: Willa until she has given the wood, then the door */
 {const old=nextStep70;nextStep70=function(s){try{const st=s===undefined?campaignStage70():s;if(st==='door'&&open()){
    if(need()&&canGive())return'The households keep the island’s wood. Ask Willa for wood for the latch, then mend it at her door.';
    if((inv.log||0)<3&&logsHave()>=3)return'The shared store holds three logs. Interact at Willa’s door and choose “'+talkLabel105('quest.willa.mend',{logs:3})+'”.';}}catch(_){}return old.apply(this,arguments);};}
 const target=()=>{try{if(!open())return null;if(need()&&canGive()){const w=willa();if(w&&!w.dead&&!w.v.captive)return{x:w.x,y:w.y,z:w.z,title:'Willa · ask for wood for the latch',person:uid68(w)};return null;}
   if(logsHave()>=3){const d=home().door;return{x:d.x,y:d.y,z:d.z,title:'Willa’s door · '+talkLabel105('quest.willa.mend',{logs:3}),person:0};}}catch(_){}return null;};
 const chapterRepair=()=>{try{const q=HH.housing17.model().state();return q.stage==='repair'&&q.ownerName==='Willa Reed'&&HH.chapter19.stage()==='repair'}catch(_){return false}};
 /* while "A place at the fire" shows its own step on the card (the cargo, the camp, water, words), the marker
    stays with that card; it follows the latch on the chapter's repair step, or when the chapter is not running */
 const chapterCard=()=>{try{const c=HH.chapter19;return !!c&&c.stage()!=='idle'&&!c.isComplete()}catch(_){return false}};
 {const old=stepTarget837;stepTarget837=function(){try{if(!(typeof darkTarget108==='function'&&darkTarget108()!==undefined)&&(!chapterCard()||chapterRepair())){const t=target();if(t)return t;}}catch(_){}return old.apply(this,arguments);};}

 /* "A place at the fire" (codex19) owns the card on screen and has its own repair step for the same door. Its
    text said "Repair the real door" while its "Work on the door bar" refused with "Bring three logs" and nothing
    said where logs could come from without cutting the households' trees. The card names the next real move,
    and the repair panel offers the wood or the mend. */
 {const old=objectiveTick837;objectiveTick837=function(){const r=old.apply(this,arguments);try{const el=document.getElementById('obj837');if(!el||el.classList.contains('hidden')||!chapterRepair()||!campaignOn70())return r;
    const R=CAMP70.repair;let t=null;
    if(R.held&&!R.done)t='Stay at Willa’s door while the latch is mended.';
    else if(need()&&canGive())t='Willa keeps windfall under her eaves. Ask her for wood for the latch, then mend it at her door.';
    else if(open()&&logsHave()>=3)t='You have the logs. At Willa’s door choose “'+talkLabel105('quest.willa.mend',{logs:3})+'”.';
    const pp=el.querySelector('p');if(t&&pp&&pp.textContent!==t)pp.textContent=t;}catch(_){}return r;};}
 {const old=cmxRender;cmxRender=function(title,build,back){try{if(title==='Repair the existing home'&&campaignOn70()&&open()){const b0=build;build=function(){let extra='';
    if(need()&&canGive())extra='<p>Willa keeps seasoned windfall under her eaves. Nobody fells a living tree to mend a bar.</p>'+cx('Ask Willa for wood for the latch',()=>{closePanel();ask(willa());});
    else if(logsHave()>=3)extra=cx(talkLabel105('quest.willa.mend',{logs:3})+' · at her door',()=>{const h=home();if(!nearDoor70(h)){closePanel();followCampaign70(h.door,'Willa’s door · mend the latch');return;}closePanel();mendTop();});
    return extra+b0.apply(this,arguments);};}}catch(_){}return old.call(this,title,build,back);};}

 HH.on('extSave:filter',d=>{if(d)d.wood1215={...W};return d;},{id:'wood1215/save',owner:'claudeA'});
 HH.on('extLoad:after',d=>{W={...fresh(),...(d&&d.wood1215||{})};},{id:'wood1215/load',owner:'claudeA'});
 {const old=extReset;extReset=function(){const r=old.apply(this,arguments);W=fresh();return r;};}
 HH.wood1215={state:()=>({...W,need:need()}),ask};
})();
/* ===================== [WILLA'S WOOD v1.12.15] END ===================== */
