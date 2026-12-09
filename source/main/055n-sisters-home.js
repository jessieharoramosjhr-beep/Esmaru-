/* A Table of Their Own. Continues the sisters' story without changing their freedom or the land agreements. */
(function () {
  'use strict';
  const list = () => HH.two1125.find();
  const rec = e => society72()?.enslaved[e?.v?.dna?.uid];
  const key = e => rec(e)?.two1125;
  const find = id => list().find(e => key(e) === id);
  const free = e => !!(e?.v && !e.dead && rec(e)?.status === 'freed');
  const both = () => ['hesa', 'tavi'].every(id => free(find(id)));
  const Q = () => { HH.sistersStory.state(); return CAMP70.two1125.home127 ||= { plans: {}, following: {}, paid: {}, meal: false, done: 0, practice: 0, practiceDay: -1 }; };
  const kin = () => ['Soren Moss', 'Tobin Moss'].map(campaignPerson70).find(e => e?.v && !e.dead && !e.hidden);
  const near = (a, b, r = 7) => !!(a && b && !a.dead && !b.dead && !a.hidden && !b.hidden && !a.v?.sleeping && !b.v?.sleeping && Math.hypot(a.x-b.x,a.z-b.z)<r && Math.abs(a.y-b.y)<3);
  const note = text => campaignEvent70('sistersHome127', text);
  const later = () => ({id:'later',text:'“Another time.”',run:endStoryScene69});
  const scene = (e,id,line,choices) => playStoryScene69({id:'sisters-home-'+id,actor:e,title:e.v.name+' · A Table of Their Own',line,gesture:'listen',choices});
  const reply = (e,line) => scene(e,'reply',line,[{id:'end',text:'Leave the conversation',run:endStoryScene69}]);
  function plan(e) {
    if (!free(e) || !both()) return reply(e,'“Ask us about a future when neither of us can be sold.”');
    const q=Q(), id=key(e);
    return scene(e,'plan-'+id,id==='hesa'
      ? '“I can find our names in the book now. I want to find my wages there too. If I carry words for you, I choose the walk, and I come back before dark.”\n\n“Tavi wants a place where nobody asks her to speak. We need not want the same thing.”'
      : '“Grandfather asks for the old song every evening. I love him. Sometimes I want an evening without remembering.”\n\n“If the neighbours come, I want to sing something we made here. The old one can stay at our fire.”', [
      {id:'agree',text:id==='hesa'?'“Your work is yours to agree to. I will pay for each walk.”':'“Then the old song stays with your family.”',run:()=>{
        if(!both())return; if(!q.plans[id]){q.plans[id]=id==='hesa'?'wages':'family';addFriend(e,3);note(e.v.name+' set her own terms for life on the island.');}
        reply(e,id==='hesa'?'“Two coins for a day’s interpreting. I can say no tomorrow. Put that in your book.”':'“Good. Come to the fire when we ask. Not every silence needs filling.”');}},
      ...(id==='tavi'?[{id:'new',text:'“Would you like the neighbours to hear a new tune, when you choose?”',run:()=>{
        if(!both())return; if(friendOf(e)<12)return reply(e,'“I will decide when I know them better. For now, our own fire.”');
        if(!q.plans.tavi){q.plans.tavi='neighbours';addFriend(e,3);note('Tavi chose to make a new tune for her neighbours. Her childhood song stays within the family.');}
        reply(e,q.plans.tavi==='neighbours'?'“A new one. And I choose when it is ready.”':'“I chose the family fire. Let that choice stand.”');}}]:[]),later()
    ]);
  }
  function hire(e) {
    const q=Q(),id=key(e),s=HH.sistersStory.state();
    if(!free(e)||!both()||!CAMP70.two1125.ready||s.witness<3||id!=='hesa')return reply(e,'“First let us finish the book, and let our own words come back.”');
    if(friendOf(e)<6||e.v.sick>0||e.v.sleeping||(HH.bondageLife?.state(e).restUntil||0)>dayCount+tod||gameHour()<6||gameHour()>=19)return reply(e,'“Not for a walk today. Ask when I am rested, in daylight.”');
    if(q.following.hesa==='paid')return reply(e,'“We already agreed today’s walk. You do not pay twice.”');
    if(q.paid.hesa===dayCount)return reply(e,'“That was the walk we agreed. Tomorrow is another agreement.”');
    return scene(e,'hire','“Two coins. I carry what each person says, not what either wants to hear. We stop at dusk. If there is fighting, I find safety.”',[
      {id:'pay',text:'Agree and pay Hesa · 2 coins from your purse',run:()=>{
        if(!free(e)||!both()||q.paid.hesa===dayCount)return;
        if((law.purse||0)<2)return reply(e,'“You have not got two coins. Come back when you do.”');
        law.purse-=2;q.paid.hesa=dayCount;q.following.hesa='paid';e.v.path=null;e.v.gk=null;
        HH.bondageLife?.credit(e,2,'Agreed interpreting wages');note('Hesa accepted two coins for one daylight interpreting walk.');
        endStoryScene69();toast('sisters127','Hesa will walk with you and interpret nearby until dusk. Let her go through her interaction menu.',6000);
      }},later()]);
  }
  function invite(e) {
    const q=Q(),s=HH.sistersStory.state();
    if(!both()||!q.plans.hesa||!q.plans.tavi||!s.song||s.witness<3||!CAMP70.two1125.kinDone)return reply(e,'“Hear what each of us wants first. And finish the song and the book. Then we can ask you to supper.”');
    if(!kin())return reply(e,'“Our family is away. We will find a day when we can all sit together.”');
    if(gameHour()<6||gameHour()>=19)return reply(e,'“Tomorrow, in daylight. We are not walking through the dark for a bowl of bread.”');
    return scene(e,'invite','“Grandfather has set two bowls out for fourteen winters,” Hesa says. “We are here now. Let us bring the food ourselves.”\n\n“Four loaves,” Tavi says. “And an evening without a speech about who brought us home.”',[
      {id:'walk',text:'Accept their invitation and walk together to the Moss family.',run:()=>{
        if(!both()||!kin()||list().some(a=>a.v.sleeping||a.v.sick>0||friendOf(a)<6))return; for(const a of list()){q.following[key(a)]='hearth';a.v.path=null;a.v.gk=null;}
        endStoryScene69();followCampaign70(kin(),'Supper with the Moss family');toast('sisters127','The sisters walk with you while it is safe and light. Keep close; they stop if you go too far.',6000);
      }},later()]);
  }
  function supper(e) {
    const q=Q(),h=find('hesa'),t=find('tavi'),k=kin();
    if(q.done)return reply(e,'“The table is still here. So are the promises we made beside it.”');
    if(!both()||!q.plans.hesa||!q.plans.tavi||!HH.sistersStory.state().song||HH.sistersStory.state().witness<3||!CAMP70.two1125.kinDone)return reply(e,'“We still have things to decide before supper.”');
    if(!k||![h,t,k].every(a=>near(P,a,8))||!near(h,t))return reply(e,'“All of us, awake and together at our family’s side. Find the others first.”');
    if(!q.meal)return scene(e,'bread','Tavi counts the places. Hesa counts the loaves.\n\n“Four,” they say together, then look annoyed at each other.\n\nBring four loaves from your bag or the shared store. The food will be eaten here.',[
      {id:'bread',text:'Share four loaves of bread · bag and store',run:()=>{
        if(q.meal||!both()||![h,t,k].every(a=>near(P,a,8)))return;
        if(haveAny('bread')<4)return reply(e,'“Four loaves. Bring them when you can. We can wait.”');
        takeItem('bread',4);q.meal=true;note('Four actual loaves were brought to the Moss family supper.');supper(e);
      }},later()]);
    return scene(e,'table','Soren sets a bowl before Tavi, then waits.\n\n“What?” she asks.\n\n“How do you take it?”\n\nHesa laughs so suddenly she spills her water.\n\nLater, she opens her little book. “I will work with the company. For wages.” Tavi puts her hand over the page. “I may not. There must be room for that too.”',[
      {id:'terms',text:'“There is room for both. Each of you chooses.”',run:()=>{
        if(q.done||!both()||![h,t,k].every(a=>near(P,a,8)))return;
        q.done=dayCount||1;q.following={};for(const a of[h,t]){addFriend(a,4);a.v.path=null;a.v.gk=null;}
        note('At the Moss table, Hesa chose paid interpreting and Tavi chose '+(q.plans.tavi==='neighbours'?'a new tune to share with neighbours.':'to keep the old song within the family.'));
        reply(e,'Soren puts the book aside to make room for the bread.\n\n“Tomorrow,” he says. “You can write tomorrow.”\n\nFor once, Hesa lets him.');}},later()]);
  }
  function rehearse(e,step=0) {
    const q=Q();
    if(!q.done||!both()||key(e)!=='tavi')return reply(e,'“There is a table to settle before we make another tune.”');
    if(q.practiceDay===dayCount)return reply(e,'“Enough playing for today. Let us keep something for tomorrow.”');
    const lines=['Tavi taps Hesa’s low phrase on the table. “If you want to answer, first hear where she stops.”','Hesa leaves her hand above the table. There is a space where another note could go. Tavi watches you.','Tavi begins the high answer. Hesa is already listening for the place where they will meet.'];
    const good=['Listen through Hesa’s whole phrase.','Leave the space open.','Answer softly with Tavi.'];
    return scene(e,'rehearse-'+step,lines[step],[
      {id:'listen',text:good[step],run:()=>{
        if(!both()||q.practiceDay===dayCount)return;
        if(step<2)return rehearse(e,step+1);
        q.practiceDay=dayCount;q.practice++;P.fun=Math.min(100,(P.fun||0)+8);
        note('Tavi made a new phrase, with room for another person to answer.');
        reply(e,q.plans.tavi==='neighbours'?'“That one we can take outside,” Tavi says. “Not the old one. This one.”':'“That can stay here too,” Tavi says. “We do not have to give every good thing away.”');
      }},
      {id:'rush',text:'Play loudly over the other part.',run:()=>reply(e,'Tavi stops, then grins. “Were you planning to leave any for us? Try listening first.”')},later()
    ]);
  }
  const oldAI=villagerAI;
  function follow(e,dt) {
    const q=Q(),id=key(e),why=q.following[id];if(!why)return false;
    if(!free(e)||!both()||why==='paid'&&q.paid[id]!==dayCount||gameHour()>=20||gameHour()<6){delete q.following[id];e.v.path=null;e.v.gk=null;return false;}
    if((HH.bondageLife?.state(e).restUntil||0)>dayCount+tod)return false;
    if(paused||inMenu||IN.on||bmOn||P.dead||e.v.sleeping||e.v.sick>0||e.v.foe||e.flee||e.brawl||HEARTH63.alarm>0||COMBAT66.active)return false;
    const d=Math.hypot(P.x-e.x,P.z-e.z);if(d>36)return false;
    e.v.cur='sistersWalk127';e.v.act=why==='paid'?'Interpreting on an agreed walk':'Walking to the family supper';
    if(d<=3.5){faceTo(e,P.x-e.x,P.z-e.z,2,dt);return true;}
    const target='sisters127-'+Math.floor(P.x/3)+'-'+Math.floor(P.z/3);
    goTo(e,target,()=>({goal:nearGoal(Math.floor(P.x),Math.floor(P.z),Math.floor(P.y),3),gx:P.x,gy:P.y,gz:P.z}),dt);return true;
  }
  villagerAI=function(e,dt){if(key(e)&&follow(e,dt))return;return oldAI.apply(this,arguments);};
  HH.on('actionsFor:filter',a=>{
    const e=tgtEnt;if(!Array.isArray(a)||!key(e)||!nearStoryActor69(e))return a;
    const add=(n,fn)=>a.unshift({n,story:true,story105:true,fn});
    add('A Table of Their Own · ask what '+e.v.name+' wants',()=>plan(e));
    if(free(e)){
      if(key(e)==='hesa'&&HH.sistersStory.state().witness>=3)add('Agree to an interpreting walk with Hesa · 2 coins',()=>hire(e));
      if(!Q().done){add('Visit the Moss family together',()=>invite(e));add('Share supper with the Moss family',()=>supper(e));}
      else if(key(e)==='tavi')add('Make a new phrase with Tavi',()=>rehearse(e));
      if(Q().following[key(e)])add('Finish the walk with '+e.v.name,()=>{delete Q().following[key(e)];e.v.path=null;e.v.gk=null;reply(e,'“Then we stop here. I have things of my own to do.”');});
    }return a;
  },{id:'sisters127/home-actions',owner:'codex',order:1127});
  const music=HH.sistersStory.musicScene;
  HH.sistersStory.musicScene=function(){const id=CINE69.scene?.id||'';
    if(!id.startsWith('sisters-home-'))return music();
    if(!both())return 'sistersWithheld';
    if(id.includes('rehearse'))return 'sistersRoad';
    if(id.includes('table')||id.includes('bread')||Q().done)return 'sistersHearth';
    return key(CINE69.scene.actor)==='tavi'?'sistersTavi':'sistersHesa';
  };
  HH.sistersHome={state:Q,plan,hire,invite,supper,rehearse,follow,
    journalHTML:()=>{const q=Q();return '<h3>A Table of Their Own</h3><p>Hesa’s terms: '+(q.plans.hesa?'agreed':'ask her')+'. Tavi’s audience: '+(q.plans.tavi||'ask her')+'. Supper: '+(q.done?'shared':q.meal?'food delivered; sit together':'bring four loaves when the family is together')+'.</p><p>Finish Words Kept and The Other Half, hear each sister’s plans, then walk with both to Soren or Tobin. Share supper with all four awake and nearby. Paid walks end at dusk; fighting and illness interrupt them.</p>';}};
})();
