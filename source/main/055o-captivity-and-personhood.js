/* Personal histories, privacy and accounts. Historical limits: docs/research/captivity-and-survival.md.
   No submission score, compulsory disclosure, or automatic freedom by baptism/savings. */
(function () {
  'use strict';
  const record=e=>society72()?.enslaved[e?.v?.dna?.uid]||null;
  const eligible=e=>!!(e?.v&&!e.dead&&(record(e)||e.v.cmx?.cls==='enslaved'||e.v.personal127));
  const held=e=>{const r=record(e);return r?r.status==='held':e?.v?.cmx?.cls==='enslaved';};
  function state(e){const r=record(e);return r?(r.personal127||={coins:0,food:0,work:0,paid:0,restUntil:0,copies:0,memory:0}):(e.v.personal127||={coins:0,food:0,work:0,paid:0,restUntil:0,copies:0,memory:0});}
  const clock=()=>dayCount+tod;
  const say=(e,id,line,choices)=>playStoryScene69({id:'captivity127-'+id,actor:e,title:e.v.name+' · what is theirs',line,gesture:'listen',choices});
  const leave=()=>({id:'end',text:'Leave the conversation',run:endStoryScene69});
  const reply=(e,line)=>say(e,'reply',line,[leave()]);
  function credit(e,n,why){if(!eligible(e)||!Number.isFinite(n)||n<=0)return false;state(e).coins+=n;socLog72('personal127',e.v.name+': '+n+' coins entered in their personal account ('+why+').');return true;}
  function memory(e) {
    const r=record(e),q=state(e),sister=r?.two1125;
    const line=sister==='hesa'
      ? '“In the kitchen I knew which step creaked. I knew whether a cup had been put down gently. I could tell Tavi when to be quiet before anyone spoke.”\n\n(She looks towards the path.)\n\n“Here I keep doing it. Counting what might happen. Do not come behind me when you want an answer.”'
      :sister==='tavi'
      ? '“When someone asked what I wanted, Hesa answered. She knew what would get us through the day. I let her.”\n\n“Yesterday she answered Grandfather before I could. I shouted at her. She thought I was angry about the barley.”\n\n“I know why she did it. I still want to answer.”'
      :(e.v.age||30)>=25
      ? '“There was work I knew before this. People knew when to ask for my hands. Here they look at the hands first and ask the price.”\n\n“They have written where I came from. That is not the same as knowing it. You do not get the rest of my life because you read the bill.”'
      : '“You know the name they used when they counted me. There are things I have not told you. I may keep them.”';
    return say(e,'memory',line,[{id:'space',text:'“Tell me only what you choose. I will give you room.”',run:()=>{
      if(!q.memory){q.memory=dayCount||1;remember68(e,'space127','The steward listened without demanding the rest of my story.',playerDNA().uid);}
      reply(e,sister==='tavi'?'“Ask me first, then. Even when Hesa is beside me.”':'“Stand where I can see you. That is enough for now.”');}},leave()]);
  }
  function ordinary(e) {
    const r=record(e),id=r?.two1125,q=state(e);
    const line=id==='hesa'
      ? (held(e)?'“Tavi thinks I listen at doors because I am afraid. I listen because I used to know when the kitchen could be ours for a moment.”\n\n“We had jokes. You never heard those. They were not for the people with the keys.”':'Hesa leaves the bread beside her instead of eating it.\n\n“I know there is more in the store. I can count it. I still want this where I can see it.”\n\n“Do not make me finish it to prove I believe you.”')
      :id==='tavi'
      ? (held(e)?'“Hesa says be quiet before she knows whether I was going to speak. Sometimes I want to shout just so the choice was mine.”\n\n(She keeps her voice low.)\n\n“Sometimes we laugh after you have gone. You would not understand what was funny.”':'“Grandfather touched my hair and I moved away. He looked hurt. I could not think how to say it was not him.”\n\n“Ask first. Even when you mean to be kind. And do not ask Hesa for me.”')
      : '“People keep asking for the worst thing. They do not ask what I used to make, or who could make me laugh.”\n\n“You can leave a person something that is not an account of being sold.”';
    return say(e,'ordinary',line,[
      {id:'respect',text:'“You choose. I will ask first.”',run:()=>{q.boundary=true;reply(e,'“Then remember it when there is nobody here to hear you say it.”');}},
      {id:'privacy',text:'“Would you like some time to yourself?”',run:()=>{
        q.restUntil=Math.max(q.restUntil,clock()+3/24);e.v.cur=null;e.v.path=null;e.v.gk=null;e.working=false;
        if(id&&HH.sistersHome)delete HH.sistersHome.state().following[id];
        reply(e,'“Yes. You need not wait at the door.”');}},leave()
    ]);
  }
  function contrast(e) {
    const r=record(e);if(!r?.two1125)return memory(e);
    const other=villagers().find(a=>a!==e&&!a.dead&&record(a)&&!record(a).two1125&&/Senegambia|Ndasaro|Tálowe|Hirombe|ndasaro|talowe|hirombe/i.test(record(a).origin||'')&&Math.hypot(a.x-e.x,a.z-e.z)<9);
    if(!other)return reply(e,'“We do not know everyone’s road here. Ask each person, if they want to tell you. We cannot carry a story just because its owner was sold too.”');
    return say(e,'different-roads',r.two1125==='hesa'
      ? '(Hesa watches '+other.v.name+' listen to the people passing.)\n\n“I learned the kitchen before I learned how to be grown. When you ask what I did before, I tell you about looking after Tavi.”\n\n“'+other.v.name+' had a life before the people who sold them. A language we do not speak. Do not ask us to explain it for them.”'
      : '“I was seven. Some mornings I cannot tell whether I remember our mother or Hesa telling me about her.”\n\n(She looks towards '+other.v.name+'.)\n\n“We came across water too. It was not the same crossing. We do not know what they had to leave.”',[
      {id:'listen',text:'“Then each person speaks for their own life.”',run:()=>reply(e,'“Or keeps it,” '+e.v.name+' says. “You must leave room for that too.”')},leave()]);
  }
  function account(e) {
    const q=state(e),r=record(e),isHeld=held(e),owed=Math.max(0,Math.floor(q.work/2)-q.paid);
    return say(e,'account',(isHeld?'The bill still treats this person as property. Money set aside with permission does not make that permission secure or make their labour free.':'Their personal account remains theirs after freedom.')+
      '\n\nCoins kept: '+q.coins+'. Bread kept: '+q.food+'. Observed work: '+q.work.toFixed(1)+' hours.'+
      (owed?'\nPayment you may set aside for this recorded work: '+owed+' coins.':'')+
      (q.copies?'\nFray Tomás has witnessed two copies of their unconditional freedom.':''),[
      {id:'food',text:'Let them keep two loaves · bag or shared store',run:()=>{
        if(q.food>=2)return reply(e,'“I still have what you left. Ask before you bring more.”');
        if(haveAny('bread')<2)return reply(e,'There are not two loaves in the bag and store.');
        takeItem('bread',2);q.food+=2;reply(e,'“I keep this for later. Do not take it out because you have already counted it as mine.”');}},
      {id:'coins',text:owed?'Set aside accrued earnings · '+owed+' coins':'Set aside two coins they may keep',run:()=>{
        const n=owed||2;if((law.purse||0)<n)return reply(e,'There are not enough coins in your purse.');
        law.purse-=n;credit(e,n,owed?'Observed work, voluntarily paid':'Money allowed to keep');if(owed)q.paid+=owed;
        reply(e,isHeld?'“The money is there. So is your bill of sale. Do not ask me to confuse them.”':'“Write that the money is mine. Leave my name on the line.”');}},
      {id:'rest',text:'Allow the next three hours for rest and privacy',run:()=>{
        if(q.restUntil>clock())return reply(e,'They already have this time to themselves.');
        q.restUntil=clock()+3/24;e.v.cur=null;e.v.path=null;e.v.gk=null;e.working=false;
        remember68(e,'privacy127-'+dayCount,'Had time that was not assigned to another person’s work.',playerDNA().uid);
        reply(e,'“Do not send someone to fetch me before then.”');}},
      ...(!isHeld&&!q.copies?[{id:'copy',text:'Have Fray Tomás witness two copies of their freedom',run:()=>{
        const f=campaignPerson70('Fray Tomás');if(!f||f.dead||f.v.sleeping||f.hidden||Math.hypot(f.x-P.x,f.z-P.z)>6)return reply(e,'Find Fray Tomás and stand with him and this person. Both must be awake and nearby.');
        if(held(e)||q.copies)return;q.copies=dayCount||1;
        socLog72('freedom127','Fray Tomás witnessed duplicate letters for '+e.v.name+', with no service debt attached.');
        reply(e,'One copy stays with them. Fray keeps another.\n\n“Not after another harvest,” he says. “Not after a debt. Free from the date written.”');}}]:[]),leave()
    ]);
  }
  const oldFree=freeCore72;
  freeCore72=function(e){const ok=oldFree.apply(this,arguments);if(ok){if(e.v.cmx?.cls==='enslaved')e.v.cmx.cls='freed';if(e.v.p118)e.v.p118.held=false;const c=CITY112.eng,id=pid112(e);if(c?.person(id))c.setLegal(id,'free','personhood127-free-'+id+'-'+dayCount,dayCount,'letter of freedom');state(e).restUntil=Math.max(state(e).restUntil,clock()+3/24);}return ok;};
  HH.on('civicWant:filter',(want,e)=>{
    if(!eligible(e))return want;const q=state(e);
    if(q.restUntil>clock()&&!['fight','healer','care71','carePatient71','sleep'].includes(want))return e.v.home!=null?'home':'idle';
    if(held(e)&&((e.v.sick||0)>0||(e.hp??100)<25)&&['work','isl81'].includes(want))return e.v.home!=null?'home':'idle';
    return want;
  },{id:'personhood127/rest',owner:'codex',order:200127});
  let last=null;
  HH.on('tick:after',()=>{
    if(!running||paused||inMenu||isCreative())return;const now=clock();
    if(last==null){last=now;return;}const hours=(now-last)*24;last=now;if(hours<=0||hours>1)return;
    for(const e of villagers())if(eligible(e)&&!e.v.sleeping&&e.working&&state(e).restUntil<=now)state(e).work+=hours;
  },{id:'personhood127/work-record',owner:'codex',order:200127});
  HH.on('extReset:after',()=>{last=null;},{id:'personhood127/reset',owner:'codex'});
  HH.on('extLoad:after',d=>{last=null;for(const [uid,q]of d?.personalAccounts127||[]){const e=villagers().find(a=>String(a.v?.dna?.uid)===String(uid));if(e)e.v.personal127=q;}},{id:'personhood127/load',owner:'codex'});
  HH.on('extSave:filter',d=>{d.personalAccounts127=villagers().filter(e=>e.v.personal127).map(e=>[e.v.dna.uid,e.v.personal127]);return d;},{id:'personhood127/save',owner:'codex'});
  HH.on('actionsFor:filter',a=>{const e=tgtEnt;if(!Array.isArray(a)||!eligible(e)||!nearStoryActor69(e))return a;
    a.push({n:'Ask what they choose to remember',story:true,story105:true,fn:()=>memory(e)});
    a.push({n:'Ask about ordinary things and personal space',story:true,story105:true,fn:()=>ordinary(e)});
    a.push({n:'Personal food, earnings and freedom records',story:true,story105:true,fn:()=>account(e)});
    if(record(e)?.two1125)a.push({n:'Ask about the different roads into captivity',story:true,story105:true,fn:()=>contrast(e)});return a;
  },{id:'personhood127/actions',owner:'codex',order:1128});
  HH.bondageLife={state,held,eligible,credit,memory,ordinary,contrast,account};
})();
