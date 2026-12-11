/* ===================== [THE HEIR'S TIME, PLAYED ON A PHONE v1.12.11] BEGIN ===================== */
/* Jessie (9 Dec), two iPhone 13 recordings of The Heir's Time:
   "In the heirs time the sand is still gold, also multiple bugs beginning from when the game opens" and
   "if it's heir time why the hell are they starting at the shore like they just landed?".
   Played again by controller on an iPhone-sized screen. What this file fixes:
   - First Light heir: the start was a fresh First Light island seen from the canoe landing: the founder fell ill on the beach in
     front of you, a baby-naming box opened, "Checkpoint saved · At the canoe landing", then the heir stood at the canoe. Now one
     card ("Eighteen years on") covers the setting-up, the eighteen years build the family a house in Valle de la Ceniza (a casa terrera,
     the one-storey island house), and the heir starts at its door with their mother.
   - The founder's first chapters (the cure, the Crown's hunting party, the night bargains) waited on the day count, so the
     eighteen-year jump fired them all at once in the heir's first minutes. They belong to the founder's years and no longer
     run in the heir's time.
   - Gil sold the founder's name the moment the heir arrived (his deadline fell due in the jump). As on the Dark Path, he was
     paid in the founder's years.
   - An heir raised with both tongues heard Keilan as "[you do not understand the sentence]". Now they know it from childhood
     (fully with both tongues or a Keilan parent, the everyday words with Castilian only).
   - The buried kept talking (Kellan Fen, listed as buried, still spoke). The dead are silent.
   - The crew's day-one lines ("Palos to here in eleven days", "Off Sanlúcar the water is brown") have eighteen-years-on lines.
   - The canoe landing panel still said the ship had just left and there was no settlement.
   - "The Crown is in power" now says what became of the founder's terms and the tongues of Valle de la Ceniza.
   - "Low health" showed when you took over the heir (the founder's fever, still queued).
   - "Under twenty-five" (the curador for an heir under twenty-five) asked your own person in A Life on the Island, who is not
     the heir.
   - On a phone held sideways, a story panel taller than the screen lost its title and first lines off the top and its corner
     ornament floated mid-panel. On short landscape screens the text and the choices now sit side by side.
   - The title menu ran under the status bar on an iPhone and its top (Continue) could not be seen.
   - Two buttons looked chosen at once (a stale highlight left on an earlier button). */
(function(){
 'use strict';
 const H=()=>{try{return P118.hr3s||(P118.hr3s={})}catch(_){return{}}};
 const light=()=>H().past==='light';
 const heirTime=()=>{try{if(typeof hr3Heir==='function'&&hr3Heir())return true;}catch(_){}return light()&&!!H().fever;};
 const err=(w,e)=>{try{live3Err('heir11211/'+w,e);}catch(_){}};
 const parentWord=()=>H().fsex==='f'?'mother':'father';

 /* ---------- one card over the setting-up ---------- */
 const COVER={el:null,t0:0,timer:0};
 function coverShow(){try{if(COVER.el&&COVER.el.isConnected)return;const d=document.createElement('div');d.id='heir11211cover';
   d.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0d0a07;color:#efe5d2;text-align:center;pointer-events:none;font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;padding:24px';
   d.innerHTML='<div style="font-size:clamp(24px,4.6vw,40px);letter-spacing:.02em">Eighteen years on</div><div style="font-size:clamp(13px,1.8vw,17px);opacity:.8;max-width:34em">Valle de la Ceniza, after First Light. The vale goes on in the years between.</div><div id="heir11211dots" style="margin-top:8px;font-size:22px;letter-spacing:.4em;opacity:.7">·</div>';
   document.body.appendChild(d);COVER.el=d;COVER.t0=performance.now();let n=0;
   clearInterval(COVER.timer);COVER.timer=setInterval(()=>{try{n++;const dots=document.getElementById('heir11211dots');if(dots)dots.textContent='···'.slice(0,1+n%3);
     const age=performance.now()-COVER.t0;
     /* the years panel is open: the heir is home, show it */
     if(document.getElementById('hr3YearsOk'))return coverHide();
     /* the start went back to the title, or something else waits for the player: never leave the card up */
     const m=document.getElementById('m94');if(age>20000&&!running&&m&&m.offsetParent!==null)return coverHide();
     if(age>120000)return coverHide();}catch(_){}},300);}catch(e){err('cover',e);}}
 function coverHide(){try{clearInterval(COVER.timer);if(COVER.el)COVER.el.remove();COVER.el=null;}catch(_){}}
 HH.heir11211={cover:()=>!!(COVER.el&&COVER.el.isConnected),state:()=>Object.assign({},H())};

 { const old=startCampaign70;startCampaign70=function(){try{if(HR3.start&&HR3.start.past==='light')coverShow();}catch(_){}return old.apply(this,arguments);}; }

 /* ---------- the staged start: no naming box, Gil paid, the founder's sex kept for the story ---------- */
 let quietBirth=false;
 { const old=namePanel;namePanel=function(e){if(quietBirth)return;return old.apply(this,arguments);}; }
 { const old=hr3StagedStart;hr3StagedStart=function(){const A=HR3.start;
   try{if(A&&A.past==='light'){coverShow();const h=H();try{h.fsex=FAM.sex||(playerDNA().frame<.5?'f':'m');}catch(_){h.fsex='m';}}}catch(_){}
   quietBirth=true;let r;try{r=old.apply(this,arguments);}finally{quietBirth=false;}
   try{if(A&&A.past==='light'&&FAM.partner)H().mate=FAM.partner;}catch(_){}
   try{if(A&&A.past==='light'&&typeof ST114!=='undefined'){if(ST114.gil&&!ST114.gil.sold&&!ST114.gil.settled){ST114.gil.settled='coin';ST114.gil.warned=true;}if(ST114.q)ST114.q['q.gil.share']={stage:'done',at:dayCount,path:['paid-in-the-founder-years'],outcome:'coin'};}}catch(e){err('gil',e);}
   return r;}; }
 /* after the reload the founder's fever runs again: keep the card up until the heir is home */
 HH.on('extLoad:after',function(){try{if(light()&&H().settle)coverShow();}catch(_){}},{id:'heir11211/load',owner:'claudeA',order:112311});

 /* ---------- the family house in Valle de la Ceniza ---------- */
 function valeCentre(){
  try{const w=props.find(p=>p.tid==='well');if(w)return{x:w.cx,z:w.cz};}catch(_){}
  try{const h=campaignHome70(0);if(h&&h.door)return{x:h.door.x,z:h.door.z};}catch(_){}
  try{if(town.hall)return{x:town.hall.cx,z:town.hall.cz};}catch(_){}return null;}
 function footprints(){const out=[];
  try{for(const h of CAMP70.homes||[])if(h&&!h.ruined)out.push([h.x,h.z,h.W||6,h.D||6]);}catch(_){}
  try{for(const h of (VALE63&&VALE63.structures)||[])if(h&&!h.removed)out.push([h.x,h.z,h.W||6,h.D||6]);}catch(_){}
  return out;}
 function crowds(x0,z0,w,d,F,pad){for(const [x,z,W,D] of F)if(x0<x+W+pad&&x0+w+pad>x&&z0<z+D+pad&&z0+d+pad>z)return true;return false;}
 function makeFamilyHouse(){
  if(lots.some(l=>l.player))return null;const type=BP_DEF.rustic2?'rustic2':BP_DEF.croft1?'croft1':null;if(!type)return null;
  const c=valeCentre();if(!c)return null;const d=BP_DEF[type],F=footprints();
  for(let r=12;r<=66;r+=3){let best=null;
   for(let k=0;k<24;k++){const a=k/24*6.2832+r*.37,x=Math.round(c.x+Math.cos(a)*r),z=Math.round(c.z+Math.sin(a)*r);if(x<10||z<10||x>SX-11||z>SZ-11)continue;
    for(let rot=0;rot<4;rot++){const s=bpSite(type,rot,x,z);if(!s.ok)continue;const [w,dd]=bpDims(d,rot);if(crowds(s.x0,s.z0,w,dd,F,4))continue;
     const [dx,dz]=bpWorld({type,rot,x0:s.x0,z0:s.z0},d.W>>1,d.D);const g=groundY(dx,dz);if(g<SEA+1||Math.abs(g+1-s.base)>2)continue;
     const score=Math.hypot(dx-c.x,dz-c.z);if(!best||score<best.score)best={rot,s,score};}}
   if(best){const {rot,s}=best;bpFlatten(type,rot,s.x0,s.z0,s.base);const bp=makeBP(type,rot,s.x0,s.z0,s.base,{auto:false});const lot=lotForBP(bp);bp.lot=lot.id;bps.push(bp);bpVer++;
    H().house=lot.id;return {bp,lot};}}
  return null;}
 function homeDoorOf(lot){try{return homeDoor({lot:lot.id,cx:lot.x,cz:lot.z,y:lot.y+1});}catch(_){return null;}}
 /* the heir knows Keilan from childhood */
 function childhoodKeilan(){const L=letters72();if(!L||!KEILAN72||!KEILAN72.lexicon)return;const h=H(),full=h.tongue!=='castilian'||h.heir==='dk'||h.heir==='sk';
  for(const w of KEILAN72.lexicon){const k=String(w.w||'').toLowerCase();if(!k||L.known[k])continue;if(full||(w.tier??3)<=2)L.known[k]='childhood';}}
 function settleHeir(){
  const lot=lots.find(l=>l.player&&l.state==='done')||null;let spot=null;
  if(lot){const hd=homeDoorOf(lot);if(hd)spot={x:hd.x+.5,y:hd.y,z:hd.z+.5,face:valeCentre()||{x:lot.x+lot.W/2,z:lot.z+lot.D/2}};try{FAM.home65=lot.id;}catch(_){}}
  if(!spot){const c=valeCentre();if(c){const s=HH.life1205&&HH.life1205.spot(c.x+3,c.z+3,2);if(s)spot={x:s[0],y:s[1],z:s[2],face:c};}}
  if(spot){Object.assign(P,{x:spot.x,y:spot.y+.02,z:spot.z,vx:0,vy:0,vz:0,onGround:true,flying:false,inWater:false,headWater:false});
   try{P.yaw=Math.atan2(-(spot.face.x-spot.x),-(spot.face.z-spot.z));P.pitch=-.12;}catch(_){}
   spawnPt={x:spot.x,y:spot.y,z:spot.z};
   const mum=villagers().find(e=>e.v&&!e.dead&&(e.v.hr3wife||(H().mate&&e.v.name===H().mate)));if(mum){Object.assign(mum,{x:spot.x+1.2,y:spot.y+.02,z:spot.z+.6,vx:0,vz:0,hidden:false});mum.v.path=null;mum.v.gk=null;mum.v.sleeping=false;
    const bed=lot&&props.find(p=>p.lot===lot.id&&p.tid==='bed');if(bed)mum.v.home=bed.id;}}
  try{childhoodKeilan();}catch(e){err('keilan',e);}
  P.hp=100;try{warned.h=0;}catch(_){}
  try{for(const t of [...document.querySelectorAll('#toast .toast')])if(/^Low health/.test(t.textContent))t.remove();}catch(_){}
  try{assignHomes();}catch(_){}
 }
 let calmUntil=0;
 { const old=hr3Heir1;hr3Heir1=function(k,me){const lightHeir=light()&&!!H().fever;
   if(lightHeir){try{makeFamilyHouse();}catch(e){err('house',e);}}
   const r=old.apply(this,arguments);
   if(lightHeir){try{settleHeir();}catch(e){err('settle',e);}}
   try{H().buried=((HR3.years&&HR3.years.buried)||[]).slice(0,40);}catch(_){}
  /* the eighteen years move the day count on but not the town's "next hiring crisis" day, so one fired on the heir's first
     morning ("the sexton will not dig while fever is about"). The years start the town's clock again. */
  try{town.crisis=null;town.nextCrisis=dayCount+6+((Math.random()*6)|0);}catch(_){}
   /* the founder's fever left a "Low health" warning on the heir: the heir wakes well */
   if(lightHeir){calmUntil=performance.now()+8000;for(const t of [60,500,1500,4000])setTimeout(()=>{try{if(!P.dead&&P.hp<60)P.hp=100;warned.h=0;for(const el of [...document.querySelectorAll('#toast .toast')])if(/^Low health/.test(el.textContent))el.remove();}catch(_){}},t);}
   return r;}; }

 /* ---------- the founder's chapters stay in the founder's years ---------- */
 const gate=f=>function(){if(heirTime())return false;return f.apply(this,arguments);};
 try{piece02CountReady=gate(piece02CountReady);piece02WillaReady=gate(piece02WillaReady);}catch(e){err('gate2',e);}
 try{piece03HungerReady=gate(piece03HungerReady);piece03WillaReady=gate(piece03WillaReady);}catch(e){err('gate3',e);}
 try{piece04CureReady=gate(piece04CureReady);piece04AmaraReady=gate(piece04AmaraReady);piece04LinaReady=gate(piece04LinaReady);piece04WillaReady=gate(piece04WillaReady);piece04LetterReady=gate(piece04LetterReady);}catch(e){err('gate4',e);}
 try{piece05ShipReady=gate(piece05ShipReady);piece05AmaraReady=gate(piece05AmaraReady);piece05WillaReady=gate(piece05WillaReady);}catch(e){err('gate5',e);}
 try{piece05bAskReady=gate(piece05bAskReady);piece05bWillaReady=gate(piece05bWillaReady);piece05bAmaraReady=gate(piece05bAmaraReady);piece05bLinaReady=gate(piece05bLinaReady);piece05bSamuelReady=gate(piece05bSamuelReady);}catch(e){err('gate5b',e);}
 try{story85MaybeSamuel=gate(story85MaybeSamuel);story85MaybeHunters=gate(story85MaybeHunters);piece05bNightTick=gate(piece05bNightTick);}catch(e){err('gate85',e);}
 /* the chapter notebook's morning prompt belongs to the founder's first chapter */
 /* the heir's own birth happens behind the cover under the birth table's name ("Your baby Merrick is born!") and is renamed a
   moment later (Lope). The toast outlived the cover; the crier kept the old name. */
{ const old=crier;crier=function(text){if(quietBirth&&/^A baby named /.test(String(text||'')))return;return old.apply(this,arguments);}; }
/* "The new households will take that kindly: you freed Pedro": a Keilan hearth bought someone off the slaver's boat and freed
   them, and freeCore72 credited the player, in every mode and on the heir's first morning too. The hearth did it; say so. */
{ let hearth=0;const oldBuy=p118KeilanBuy;p118KeilanBuy=function(){hearth++;try{return oldBuy.apply(this,arguments);}finally{hearth--;}};
  const oldS=addStandings;addStandings=function(map,why){if(hearth&&/^you freed /.test(String(why||'')))return;return oldS.apply(this,arguments);};
  const oldC=crier;crier=function(text){const r=oldC.apply(this,arguments);try{if(hearth&&/hearth bought .+ off the boat and freed them/.test(String(text||'')))toast('hearth72',String(text),5000);}catch(_){}return r;}; }
{ const old=toast;toast=function(key){if(key==='morning70'&&heirTime())return;if(key==='baby'&&quietBirth)return;if(key==='wh'&&performance.now()<calmUntil)return;return old.apply(this,arguments);}; }

 /* ---------- the dead are silent ---------- */
 { const old=npcSay;npcSay=function(a){if(a&&a.dead)return;try{if(a&&a.v&&(a.v.age??70)>=50&&heirTime()&&(H().buried||[]).includes(a.v.name))return;}catch(_){}return old.apply(this,arguments);}; }

 /* the buried stay buried: a buried elder came back into the vale and spoke (Kellan Fen, listed as buried, argued about ale) */
 setInterval(()=>{try{if(!running||!heirTime())return;const B=new Set(H().buried||[]);if(!B.size)return;
   for(const e of villagers()){if(e.dead||!e.v||!B.has(e.v.name)||(e.v.age??0)<50)continue;e.dead=true;e.hidden=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);H().rez=(H().rez||0)+1;}}catch(_){}},2000);

 /* ---------- the crew, eighteen years on ---------- */
 const HEIR_CREW={
  'Fray Tomás':['Eighteen years of Masses on this island. I baptised you, and I buried your {p}.','I have heard confession in two tongues for years now. The bishop does not need to know which.'],
  'Arkaitz':['I built the first walls in this vale crooked. They are still standing. The straight ones fell.','Agur. I still say it. Half the vale says it back now and does not know it is Basque.'],
  'Battista':['Eighteen years and the ship still comes back. Now I pray it brings nails.','Madonna santa, the heat. Eighteen summers and it still surprises me.'],
  'Samuel':['I set your arm when you were six. You bit me. You will not remember.','I read the Latin; the islanders read the plants. After eighteen years I read a little of both.'],
  'Inés':['On Saint John’s night they jump our fires and we sit at theirs. It took us long enough.','Friday. Fish again. Diego is still pleased about it.'],
  'Diego':['I taught you to bait a hook. You were better at eating the bait.','Fish on a Friday is easy on an island. After eighteen years everything else is only a little hard.'],
  'Gil':['Eighteen years and I am still selling logs. You are the only thing here that changed.','I sold your {p} logs the first winter. Mind you pay as well.']};
 { const old=tk3Bark;tk3Bark=function(e){let n=null,saved;try{if(heirTime()){n=tk3Who(e).name;if(HEIR_CREW[n]&&TG3_CAS[n]){saved=TG3_CAS[n];TG3_CAS[n]=HEIR_CREW[n].map(t=>t.replace('{p}',parentWord()));}else n=null;}}catch(_){n=null;}
   try{return old.apply(this,arguments);}finally{if(n)TG3_CAS[n]=saved;}}; }

 /* ---------- the old landing ---------- */
 { const old=cmxRender;cmxRender=function(title){const r=old.apply(this,arguments);try{if(heirTime()&&/canoe/i.test(String(title)))oldLanding();}catch(e){err('landing',e);}return r;}; }
 function oldLanding(){const box=document.getElementById('screen');if(!box)return;
  for(const p of [...box.querySelectorAll('p')]){const t=p.textContent||'';
   if(/^The ship has already left/.test(t))p.textContent='The canoe your '+parentWord()+' came ashore in is still tied below the bank, patched more than once. The landing beds rotted long ago, and the path inland is a road now, worn by eighteen years of feet.';
   else if(/^(Cargo:|You have met the inland households|Establish your camp first)/.test(t))p.remove();
   else if(/The crossing ship has already gone\./.test(t))p.textContent=t.replace(/\s*The crossing ship has already gone\./,' It has outlasted the ship that brought it.');}
  for(const b of [...box.querySelectorAll('button')])if(/windbreak|Unload the canoe|worn path to fresh water/i.test(b.textContent||''))b.remove();
  for(const h of [...box.querySelectorAll('h2,h3,b.cmxt')])if(/^\s*At the canoe landing\s*$/.test(h.textContent||''))h.textContent='The old landing';}

 /* ---------- the Crown, after First Light ---------- */
 { const old=panel70;panel70=function(title,body){try{if(title==='The Crown is in power'&&light()){const h=H(),L=[
     'The Crown holds the island now. A governor’s seal is on every paper.',
     h.terms==='worn'?'The founder’s terms with the Keilan are copied into the governor’s book, with the fields given away each year crossed out.':'The founder’s terms with the Keilan are copied into the governor’s book. The Crown keeps them while they cost it nothing.',
     h.tongue==='castilian'?'Every Crown paper is kept in Castilian, as the book and the market already were.':'Every Crown paper is kept in Castilian. At the well and the fire Valle de la Ceniza still speaks Keilan; the governor does not listen to it.',
     'Casta is the Crown’s law: people of both hearths are written below the settlers, and marrying a free settler raises them. The terms do not forbid it, and the governor reads only the terms.',
     'Every other law you inherited stands until you change it.'];
    arguments[1]=L.map(x=>'<p>'+htmlText67(x)+'</p>').join('');}}catch(e){err('crown',e);}return old.apply(this,arguments);}; }

 /* ---------- A Life on the Island: you are not the heir ---------- */
 { const old=cv5CuradorScene;cv5CuradorScene=function(){try{if(typeof cu3Custom==='function'&&cu3Custom())return;}catch(_){}return old.apply(this,arguments);}; }

 /* ---------- one highlight at a time ---------- */
 { const old=padFocus;padFocus=function(el){const r=old.apply(this,arguments);try{for(const n of [...document.querySelectorAll('.padfocus')])if(n!==el)n.classList.remove('padfocus');
     const a=document.activeElement;if(el&&a&&a!==el&&a.tagName==='BUTTON')a.blur();}catch(_){}return r;}; }

 /* ---------- story panels on a phone held sideways: text and choices side by side ---------- */
 const SHORT=()=>innerWidth>innerHeight&&innerHeight<=520;
 function split(panel){try{if(!panel||!panel.classList.contains('chapter70'))return;const acts=panel.querySelector(':scope > #actions70');if(!acts)return;
   let txt=panel.querySelector(':scope > .c70text');if(!txt){txt=document.createElement('div');txt.className='c70text';panel.insertBefore(txt,panel.firstChild);}
   for(const n of [...panel.childNodes])if(n!==txt&&n!==acts)txt.appendChild(n);
   panel.classList.add('c70split');txt.scrollTop=0;}catch(e){err('split',e);}}
 const seen=new WeakSet();
 const mo=new MutationObserver(()=>{try{if(!SHORT())return;for(const p of document.querySelectorAll('#screen .chapter70')){if(!seen.has(p)||[...p.children].some(n=>n.id!=='actions70'&&!n.classList.contains('c70text'))){seen.add(p);split(p);}}}catch(_){}});
 try{const s=document.getElementById('screen');if(s)mo.observe(s,{childList:true,subtree:true});}catch(_){}
 const st=document.createElement('style');st.id='heir11211css';st.textContent=`
@media (orientation:landscape) and (max-height:520px){
html body .chapter70.c70split{display:grid!important;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);column-gap:18px;align-items:center;width:min(96vw,1040px)!important;max-width:min(96vw,1040px)!important;overflow:hidden!important;
 max-height:calc(100dvh - max(10px,env(safe-area-inset-top)) - max(10px,env(safe-area-inset-bottom)))!important}
html body .chapter70.c70split>.c70text{grid-column:1;overflow-y:auto;overscroll-behavior:contain;min-height:0;padding:4px 6px 4px 4px;max-height:calc(100dvh - max(10px,env(safe-area-inset-top)) - max(10px,env(safe-area-inset-bottom)) - 34px)}
html body .chapter70.c70split>#actions70{grid-column:2;overflow-y:auto;overscroll-behavior:contain;min-height:0;padding:6px 4px;scroll-padding:10px;max-height:calc(100dvh - max(10px,env(safe-area-inset-top)) - max(10px,env(safe-area-inset-bottom)) - 34px)}
html body .chapter70.c70split>.c70text>h2:first-child{margin-top:4px}
}
@media (max-height:430px),(max-width:900px){
html body #m94 .col>*{flex-shrink:0}
html body #m94 .col{max-height:calc(100vh - 12px);max-height:calc(100dvh - max(8px,env(safe-area-inset-bottom)) - max(8px,env(safe-area-inset-top)) - 4px)}
}
/* v1.12.12: Codex's "Enable controller" button (055p, installed app with no controller found) sat bottom-centre and covered the
   bottom of the title's menu column on a phone (Jessie's iPhone 13 recording). On the title it moves to the empty bottom-left,
   under the title and just above the "Pair a controller" line (#padCheck); in the game it stays where 055p puts it. */
html body.menu94 #controllerWake127{left:max(10px,env(safe-area-inset-left))!important;right:auto!important;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 30px)!important;transform:none!important;width:max-content!important;max-width:calc(48vw - 24px)!important;white-space:normal}`;
 document.head.appendChild(st);
})();
/* v1.12.12: a crew hired in the first days at the landing never came. Until the islanders are met, the landing company is
   sent to keep the camp before anything else is asked of them (052), so hiring them changed nothing: you paid for a crew
   that sat at the windbreak while the site waited. Someone you hired for a site that is still open goes to it (day and
   night, as every hired crew does); the rest of the company keeps the camp. */
(() => { if (typeof civicWant !== 'function' || typeof villagerAI !== 'function') return;
  const hired = a => { try { if (!a || !a.v || a.dead || typeof BB113 === 'undefined' || !BB113.who || !BB113.who.size) return false; const id = BB113.who.get(bbUid113(a));
      return id != null && bps.some(q => q.id === id) && bbCanWork113(a) && !bbStoryBusy113(a); } catch (_) { return false; } };
  const oldWant = civicWant; civicWant = function (a, w, hr) { const r = oldWant.apply(this, arguments); return r === 'shore18' && hired(a) ? 'bb113' : r; };
  /* the camp keeps its people by not asking them again while they are at it: step a hired one off it first */
  const oldAI = villagerAI; villagerAI = function (a) { try { if (a && a.v && a.v.cur === 'shore18' && hired(a)) { const v = a.v; v.cur = 'bb113'; v.phase = 0; v.timer = 0; v.gk = null; v.path = null; } } catch (_) {} return oldAI.apply(this, arguments); }; })();
/* ===================== [THE HEIR'S TIME, PLAYED ON A PHONE v1.12.11] END ===================== */
