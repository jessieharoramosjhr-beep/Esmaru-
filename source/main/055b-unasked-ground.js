/* ===================== [UNASKED GROUND v1.12.2] BEGIN ===================== */
/* First Light, when the player builds or takes water instead of following the story.
   The island households live here first. Marking out a building before anyone has spoken with them, or before any
   agreement about where homes may stand, is noticed: someone from the households comes to the site, and what the
   player does then changes their standing, who will work for the company, and what the households say later.
   Drawing water from their well before speaking to anyone is noticed too (at once if someone sees it, or the next
   morning). Originals cannot be hired as builders before the company has met them. */
(function(){
 'use strict';
 const fresh=()=>({v:1,seen:[],sites:{},pause:{},refuse:false,amends:false,water:null,waterDay:0,waterBy:''});
 let G=fresh(),init=true,scan=0;
 const fl=()=>{try{return running&&!isCreative()&&!!HH.shore18&&HH.shore18.active()&&(FAM.gen||1)<2&&!(P118.hr3s&&P118.hr3s.past)}catch(_){return false}};
 const early=()=>{try{return HH.shore18.early()}catch(_){return false}};
 const housingIdle=()=>{try{return HH.housing17.model().state().stage==='idle'}catch(_){return true}};
 const approached=()=>{try{return !!HH.contact18.state().approached}catch(_){return false}};
 const understand=a=>{try{return HH.contact18.canUnderstand(a)}catch(_){return true}};
 const adult=e=>!!(e&&e.v&&!e.dead&&!e.hidden&&!e.v.sleeping&&!e.v.captive&&!e.hold63&&!e.carried63&&!e.ko72&&!e.brawl&&!e.flee&&!e._dyT&&(e.v.age??30)>=16);
 const native=e=>adult(e)&&!!e.v.native63;
 const centre=bp=>{const f=planFoot(bp);return{x:f.x0+f.w/2,z:f.z0+f.h/2};};
 const label=bp=>BP_DEF[bp.type]?.label||'building';
 const built=bp=>bp.done.reduce((n,x)=>n+(x?1:0),0);
 const now=()=>dayCount+tod;
 const busy=()=>inMenu||paused||CINE84.on||CINE69.scene||ACT.cur||P.dead||SURV63.pending||IN.on;
 function villageWell(w){return !!w&&(CAMP70.homes||[]).some(h=>Math.hypot(h.x+(h.W||0)/2-w.cx,h.z+(h.D||0)/2-w.cz)<48);}
 function interpreter(){return villagers().filter(a=>['Mira Vale','Bram Vale'].includes(a.v.name)&&adult(a)).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0]||null;}

 /* ---------- 1. a building marked out before anyone asked ---------- */
 function note(bp){const strong=early(),c=centre(bp);G.sites[bp.id]={day:dayCount,at:now(),strong,x:c.x,z:c.z,label:label(bp),noticed:false,choice:null};
  campaignEvent70('ground16',strong?'Before anyone had spoken with the island households, the company marked out a '+label(bp)+' on ground nobody had given them.':'The company marked out a '+label(bp)+' before the households had agreed where its homes could stand.');
  toast('ground16',strong?'Nobody here has told you whose ground this is. The island households will notice.':'The households have not agreed where your homes may stand. They will notice.',6000);}
 function watchSites(){
  if(init){G.seen=bps.map(b=>b.id);init=false;return;}
  for(const bp of bps){if(G.seen.includes(bp.id))continue;G.seen.push(bp.id);if(fl()&&(early()||housingIdle()))note(bp);}
  if(G.seen.length>400)G.seen=G.seen.filter(id=>bps.some(b=>b.id===id));
  for(const id of Object.keys(G.sites)){if(!bps.some(b=>String(b.id)===id)){delete G.sites[id];delete G.pause[id];}}
  /* a paused site resumes once the company has asked: met them (for a site laid before contact), or opened housing talks */
  for(const id of Object.keys(G.pause)){const s=G.sites[id];if(!s){delete G.pause[id];continue;}if(s.strong?!early():!housingIdle()){delete G.pause[id];toast('ground16','You have spoken with the households. Work can resume at the '+s.label+'.',5000);campaignEvent70('ground16','After speaking with the households, the company went back to work on the '+s.label+'.');}}
 }
 function confrontation(){if(!fl()||busy())return;
  for(const id of Object.keys(G.sites)){const s=G.sites[id];if(s.noticed)continue;const bp=bps.find(b=>String(b.id)===id);if(!bp)continue;
   if(!(built(bp)>0||now()-s.at>1/24))continue;if(Math.hypot(P.x-s.x,P.z-s.z)>26)continue;
   if(!(s.strong?early():housingIdle())){s.noticed=true;continue;}
   const crew=new Set((BB113.sites[bp.id]?.who)||[]);
   const a=villagers().filter(e=>native(e)&&!crew.has(bbUid113(e))&&!bbStoryBusy113(e)).sort((p,q)=>Math.hypot(p.x-s.x,p.z-s.z)-Math.hypot(q.x-s.x,q.z-s.z))[0];if(!a)return;
   if(Math.hypot(a.x-P.x,a.z-P.z)>4){const d=Math.hypot(a.x-P.x,a.z-P.z)||1,sp=HH.life1205.spot(P.x+(a.x-P.x)/d*2.6,P.z+(a.z-P.z)/d*2.6,3);if(!sp)return;a.x=sp[0];a.y=sp[1];a.z=sp[2];a.vx=a.vz=0;a.v.path=null;a.v.gk=null;}
   s.noticed=true;scene(a,bp,s);return;}
 }
 function stopWork(a,bp,s){G.pause[bp.id]=true;s.choice='stopped';addStanding('originals',3,'stopping work to ask about the ground',{witnesses:[a]});
  campaignEvent70('ground16','The company stopped work on the '+s.label+' when '+a.v.name+' came to the site, and went to ask about the ground.');endStoryScene69();
  if(s.strong&&understand(a)){setTimeout(()=>{try{HH.shore18.acceptContact(a)}catch(_){}},150);return;}
  if(s.strong){const t=interpreter();if(t)followCampaign70(t,'Find someone who speaks Castilian, to ask about the ground');toast('ground16','Work on the '+s.label+' stops until you have spoken with the households. An interpreter will help.',6000);return;}
  setTimeout(()=>{try{HH.housing17.start(a)}catch(_){}},150);}
 function payBread(a,bp,s){if(haveAny('bread')<6){toast('ground16','You need 6 bread in your bag or the stores.',3500);return;}takeItem('bread',6);s.choice='paid';
  addStanding('originals',-1,'paying for ground nobody offered',{witnesses:[a]});campaignEvent70('ground16','The company paid '+a.v.name+' six loaves for the trees and ground at the '+s.label+', without asking whether the ground was theirs to sell.');endStoryScene69();
  toast('ground16',a.v.name+' takes the bread, but does not look pleased. The building goes on.',5000);}
 function keepBuilding(a,bp,s){s.choice='defied';G.refuse=true;G.amends=false;addStanding('originals',s.strong?-8:-4,'building on their ground without asking',{public:true});
  campaignEvent70('ground16','The company kept building the '+s.label+' after '+a.v.name+' came to object. The households will not forget it.');endStoryScene69();
  let left=0;for(const sid of Object.keys(BB113.sites)){const c=BB113.sites[sid];if(c.k!=='originals')continue;delete BB113.sites[sid];left++;const q=bps.find(b=>String(b.id)===sid);if(q){q.auto=false;const l=q.lot?lotOf(q.lot):null;if(l){l.auto=false;l.manual=true;}}}
  if(left)bbWho113();
  toast('ground16','The households will not work for you now.'+(left?' The Originals on your building sites put down their tools and walk away.':'')+' Make amends with them to change that.',7000);}
 function scene(a,bp,s){faceTo(a,P.x-a.x,P.z-a.z,20,1);try{emote(a,'',4)}catch(_){}
  const knows=understand(a),stumps=BB113.sites[bp.id]?' the stumps where the crew cut trees, ':' ';
  const line=knows?(s.strong?'Those are our trees coming down, and that is our ground under your walls. Nobody here gave it to you, because nobody here has even spoken with you. Before another post goes in, come and speak with the households.':'You came to us, then started building before we agreed where a house could stand. This ground is worked; it has paths and owners. Stop, and talk with us first.')
   :'They speak in Keilan, low and hard. You understand none of the words.\n\nThey point at the marked-out ground,'+stumps+'and the new walls, then back along the path toward the valley. They do not need a translator to make it plain.';
  const choices=[{id:'stop',text:s.strong&&!knows?'Lower your tools and gesture: you will come and ask.':'Stop the work and go with them to the households.',run:()=>stopWork(a,bp,s)}];
  if(haveAny('bread')>=6)choices.push({id:'bread',text:'Offer six loaves from the stores for the trees.',run:()=>payBread(a,bp,s)});
  choices.push({id:'keep',text:'Keep building.',run:()=>keepBuilding(a,bp,s)});
  playStoryScene69({id:'contact18-ground16',actor:a,title:a.v.name+(knows?' · whose ground':' · speaking Keilan'),line,choices});}
 /* paused sites: the crew does not work and a shift will not start */
 {const old=bbWork113;bbWork113=function(e){const sid=BB113.who.get(bbUid113(e));if(sid!=null&&G.pause[sid])return false;return old.apply(this,arguments);};}
 {const old=startAct;startAct=function(a){try{const w=HH.build16&&HH.build16.state.work;if(a&&a.build16&&w&&G.pause[w.bp]){HH.build16.state.work=null;toast('ground16','You agreed to stop work here until you have spoken with the households.',4500);return false;}}catch(_){}return old.apply(this,arguments);};}
 /* who will build for you */
 {const old=bbCrewOpts113;bbCrewOpts113=function(){const r=old.apply(this,arguments);try{if(fl())for(const o of r){if(o.k!=='originals')continue;
   if(early()){o.ok=false;o.why='You have not met the island households yet. They do not know you, and you cannot ask them in Keilan.';}
   else if(G.refuse&&!G.amends){o.ok=false;o.why='The households will not work for a company that built on their ground without asking. Make amends first.';}}}catch(_){}return r;};}

 /* ---------- 2. water from the households' well, before speaking to anyone ---------- */
 function tookWater(w){if(G.water||!fl()||approached()||!villageWell(w))return;
  const eyes=villagers().filter(e=>native(e)&&Math.hypot(e.x-w.cx,e.z-w.cz)<24).sort((p,q)=>Math.hypot(p.x-w.cx,p.z-w.cz)-Math.hypot(q.x-w.cx,q.z-w.cz));
  if(eyes.length){const a=eyes[0];G.water='seen';G.waterBy=a.v.name;faceTo(a,P.x-a.x,P.z-a.z,20,1);try{emote(a,'',4)}catch(_){}
   addStanding('originals',-4,'taking water from their well without asking',{witnesses:[a]});
   campaignEvent70('water16','The company drew water from the households’ well before speaking to anyone, and '+a.v.name+' saw it.');
   toast('ground16',a.v.name+' sees you at the household well. They call out in Keilan and point at the bucket, then at themselves. Nobody asked them.',6500);}
  else{G.water='unseen';G.waterDay=dayCount;}}
 function waterFound(){if(G.water!=='unseen'||dayCount<=G.waterDay||!fl())return;if(approached()){G.water='forgiven';return;}
  G.water='found';addStanding('originals',-2,'water taken from their well in the night',{public:true});
  campaignEvent70('water16','The households found their well rope wet and boot prints from the shore: someone had taken water without asking.');
  toast('ground16','The households found their well rope wet and boot prints from the shore. They know someone took water without asking.',6500);}
 HH.on('actionsFor:filter',list=>{try{if(!Array.isArray(list)||!fl())return list;const w=tgt&&tgt.prop;
   if(w&&w.tid==='well'&&!G.water&&!approached()&&villageWell(w))for(const it of list){if(!it||typeof it.fn!=='function'||it.ground16)continue;const f=it.fn;it.ground16=true;it.fn=function(){const r=f.apply(this,arguments);try{tookWater(w)}catch(_){}return r;};}
   const a=tgtEnt;if(G.refuse&&!G.amends&&native(a)&&understand(a)&&Math.hypot(a.x-P.x,a.z-P.z)<5)list.unshift({n:'Make amends for building without asking',story105:true,fn:()=>amends(a)});
  }catch(_){}return list;},{id:'ground16/actions',owner:'claudeA',order:999000});
 function amends(a){if(haveAny('bread')<10){toast('ground16','Bring 10 bread for the households, in your bag or the stores.',4000);return;}takeItem('bread',10);G.amends=true;G.refuse=false;
  addStanding('originals',5,'making amends for building without asking',{witnesses:[a]});campaignEvent70('ground16','The company made amends to '+a.v.name+'’s people for building without asking: ten loaves, and an apology in front of the household.');
  toast('ground16',a.v.name+' accepts the bread and the apology. The households will consider working for you again.',5500);}

 /* ---------- 3. what the households say when you do meet them ---------- */
 {const old=playStoryScene69;playStoryScene69=function(q){try{if(q&&fl()&&['shore18-contact','contact18-understood','contact18-untranslated'].includes(q.id)){const said=[];const knows=q.id!=='contact18-untranslated';
    if(G.water==='seen'||G.water==='found')said.push(knows?'You drank from our well before you said a word to anyone. Water is not refused to the thirsty here, but it is asked for.':'They mime a bucket rising from the well, tap their own chest and shake their head: they know you took water without asking.');
    const defied=Object.values(G.sites).some(s=>s.choice==='defied'),walls=Object.values(G.sites).some(s=>!s.choice);
    if(defied&&!G.amends)said.push(knows?'And you kept building after we asked you to stop. That will be remembered.':'Their eyes go to your building site and stay there.');
    else if(walls)said.push(knows?'And there are walls going up on ground nobody gave you.':'They glance toward the ground you have marked out.');
    if(said.length)q={...q,line:knows?said.join(' ')+'\n\n'+q.line:q.line+'\n\n'+said.join(' ')};}}catch(_){}return old.call(this,q);};}

 HH.on('tick:after',dt=>{if(!running)return;scan-=dt;if(scan>0)return;scan=1;try{watchSites();waterFound();confrontation();}catch(e){try{logErr(e.message,'ground16')}catch(_){}}},{id:'ground16/tick',owner:'claudeA',order:181000});
 HH.on('extSave:filter',d=>{d.ground16=JSON.parse(JSON.stringify(G));return d;},{id:'ground16/save',owner:'claudeA',order:181000});
 HH.on('extLoad:after',d=>{G={...fresh(),...(d&&d.ground16)};init=!(d&&d.ground16);scan=0;},{id:'ground16/load',owner:'claudeA',order:181000});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);G=fresh();init=true;return r;};
 HH.ground16={state:()=>JSON.parse(JSON.stringify(G)),tookWater,amends,paused:id=>!!G.pause[id]};
})();
/* ===================== [UNASKED GROUND v1.12.2] END ===================== */
