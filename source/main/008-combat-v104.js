/* ===================== [COMBAT v104] BEGIN · Claude #1 (combat) · COMBAT-SPEC §3, §4.1, §4.2, §4.6, §10 =====================
   Step 1 and 2 of COMBAT-SPEC §12. Every combat number lives in COMBAT_TUNING.
   - Each opponent has a tier (0 Frightened … 5 Champion) worked out from data the game already has. No save data.
   - Tier 2+ opponents you are locked on to move their guard to where you aim, after their reaction time. You beat them
     with timing: a quick strike, or a late change of direction. A slow heavy swing gives them time to re-guard.
   - A strike into a guard is blocked. No dice. Tier 3+ can parry a strike if their guard was in place 0.15 s early,
     and then strike back fast (still at least 0.3 s of wind-up, the fairness floor).
   - Difficulty (Gentle / Fair / Hard, default Fair) shifts reaction time and damage. Lock-on turns at 6, not 10.
   - ?arena (or ?qa): window.ARENA104.fight(tier) puts the nearest adult in front of you at that tier and counts every exchange. */
const COMBAT_TUNING={
  diff:{gentle:{react:.10,dmg:.8},fair:{react:0,dmg:1},hard:{react:-.04,dmg:1.15}},
  tiers:[
    {name:'Frightened',react:.55,feint:0,combo:1,parry:0,dodge:0,stam:40,dmg:.8},
    {name:'Brawler',react:.45,feint:0,combo:1,parry:0,dodge:0,stam:60,dmg:1},
    {name:'Scrapper',react:.38,feint:.10,combo:2,parry:0,dodge:0,stam:80,dmg:1.15},
    {name:'Fighter',react:.30,feint:.20,combo:3,parry:.5,dodge:1,stam:100,dmg:1.3},
    {name:'Veteran',react:.24,feint:.30,combo:3,parry:1,dodge:1,stam:120,dmg:1.5},
    {name:'Champion',react:.20,feint:.35,combo:4,parry:1,dodge:1,stam:140,dmg:1.7}],
  followFrom:2,   // v111: tiers at or above this raise their guard when they see your blow coming
  parryLead:.15,  // a parry needs the guard in place this long before the hit lands
  riposteWind:.3, // the opponent's answer after a parry: never faster than the fairness floor
  lockTurn:6,     // lock-on turn rate (v103: 10)
  minReact:.12,
  /* v105 step 3 (COMBAT-SPEC 4.3, 4.4): attack kinds. wind = seconds of visible wind-up, dmg = base damage at tier 1 on Fair,
     cost = the attacker's stamina. A feint shows one side, then swaps at swapK of the wind-up (never later than 0.25 s before impact). */
  atk:{jab:{wind:.35,dmg:4,cost:6},strike:{wind:.55,dmg:7,cost:10},heavy:{wind:.85,dmg:12,cost:18},kick:{wind:.56,dmg:6.6,cost:12}},
  pick:[[.45,.55,0],[.35,.55,.10],[.30,.50,.20],[.30,.45,.25],[.25,.45,.30],[.25,.40,.35]], // jab, strike, heavy weights by tier
  feintSwapK:.5,
  evadeCost:12, staminaRegen:7, exhaustT:1.2, exhaustRefill:.35,
  /* long fights (owner, v105): a brawl with an ordinary villager lasts about 40-60 s on Fair */
  brawlHp:[200,420,540,600,680,760], // v105: T2+ raised so T1-2 on Fair last 40-60 s (sol-tools ttk, guarding bot)
  punch:8,         // the player's bare-fist base damage before strength and spread (was a fixed 10)
  blockCost:8, parryCost:4,   // the defender's stamina when they block or parry you
  /* the player's defence (COMBAT-SPEC 4.4, 4.5) */
  blockChip:.25, perfectBase:.22, perfectPerLevel:.02, perfectMax:.30,
  /* v111 claudeA (TEAM-PLAN section 2): the guard is up or down. Seconds up / open by tier, before a 0.8-1.4 (up) or 0.7-1.3 (open) spread. */
  guard111:{up:[1.0,1.6,2.0,2.4,2.8,3.1],open:[1.1,.7,.6,.5,.42,.36],rec:[.45,.36,.3,.26,.22,.2],regen:6,orig:.6},/* orig: the staff keeps an Original covered longer (open and recovery windows times this) */
  kickMul:.75,     // a kick lands for less than a punch, but pushes, reaches further and always stops a wind-up
  kickGuard:40,    // guard a kick costs a raised guard (a punch costs 16; guard comes back at guard111.regen a second); a strong kick breaks it
  kickStam:2,      // and it costs the blocker this many times the normal block stamina
  feintRestart:.2, // a feint: the wind-up visibly restarts from this fraction (the tell resets; never under the 0.3 s floor)
  /* the disarm: second punch within gap seconds of the first, landing no earlier than the perfect-block window + slack before their
     blow connects; a miss leaves your guard open for miss seconds */
  disarm:{gap:.5,slack:.08,miss:.4}
};
try{if(typeof S!=='undefined'&&S&&!COMBAT_TUNING.diff[S.combatDiff])S.combatDiff='fair'}catch(_){}
function combatDiff104(){try{const k=S&&S.combatDiff;return COMBAT_TUNING.diff[k]?k:'fair'}catch(_){return'fair'}}
function cbTier104(e){if(!e)return 1;if(typeof e._tier104==='number')return e._tier104;let t=1;
  if(e.type==='husk')t=e.raid?3:2;else if(e.type==='wanderer')t=3;else if(e.type==='deer'||e.type==='rabbit')t=0;
  else if(e.type==='villager'&&e.v){const v=e.v,age=v.age||30,job=v.job&&v.job.k;
    if(age<14)t=0;else{if(job==='guard'||job==='constable'||job==='hunter')t=3;let hot=false;try{hot=hasT(e,'hotheaded')||hasT(e,'brave')}catch(_){}if(hot)t=Math.max(t,2);if(age>=62&&t<3)t=Math.max(0,t-1);
      if(e.gang)t=e.gang.role==='leader'?4:3;if(v.champion104)t=5}}
  return Math.max(0,Math.min(5,t))}
function cbT104(e){return COMBAT_TUNING.tiers[cbTier104(e)]}
function cbReact104(e){return Math.max(COMBAT_TUNING.minReact,cbT104(e).react+COMBAT_TUNING.diff[combatDiff104()].react)}
function cbDmg104(e){return cbT104(e).dmg*COMBAT_TUNING.diff[combatDiff104()].dmg*imp105NpcMul(e)}
function cbBrawlHp105(e){const h=COMBAT_TUNING.brawlHp[cbTier104(e)];return Math.round(h*(combatDiff104()==='gentle'?.8:combatDiff104()==='hard'?1.15:1))}
function cbPickAtk105(e){const w=COMBAT_TUNING.pick[cbTier104(e)]||COMBAT_TUNING.pick[1];const r=Math.random()*(w[0]+w[1]+w[2]);return r<w[0]?'jab':r<w[0]+w[1]?'strike':'heavy'}
function cbExhausted105(e){return !!(e&&e._hh31Brawl&&e._hh31Brawl.exh>cbNow())}
function cbPerfectWin105(){let lv=0;try{lv=skill('martial')||0}catch(_){}const T=COMBAT_TUNING;return Math.min(T.perfectMax,T.perfectBase+T.perfectPerLevel*lv)}
/* v111 claudeA · the guard is up or down, never a side (TEAM-PLAN section 2).
   It rises and falls on its own rhythm (careless fighters drop it longer), is always down while they wind up, recover,
   stagger or are exhausted, and tier 2+ fighters raise it when they see your blow coming, after their reaction time.
   A landed blow makes them raise it again after their reaction time, so a single opening is worth one or two blows. */
function cbGuardSpan111(t,up,e){const T=COMBAT_TUNING.guard111;return(up?T.up[t]*(.8+Math.random()*.6):T.open[t]*(.7+Math.random()*.6)*(e&&origFighter106(e)?T.orig:1))}
function cbGuardUp111(e){return !!(e&&e.gu&&!(e.stunT>0)&&!cbExhausted105(e)&&!(e.brawl&&(e.brawl.st==='stagger'||e.brawl.st==='grappled'))&&cbFacesP111(e))}
/* a guard only covers the front: a blow from behind or the flank lands */
function cbFacesP111(e){const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;return(-Math.sin(e.yaw||0)*dx-Math.cos(e.yaw||0)*dz)/l>.2}
function cbGuardTick111(e,dt){const now=cbNow(),t=cbTier104(e),G=e._g104||(e._g104={since:now});
  if(e.gu===undefined){e.gu=true;e.guT=cbGuardSpan111(t,true);G.since=now}
  /* their own blow leaves them open for a moment of its recovery (shorter for better fighters) */
  const O=e._orig106,rec=(e.rec>0)||!!(e.brawl&&e.brawl.rec>0)||!!(O&&(O.ph==='rec'||O.ph==='evade'||O.ph==='wind'&&O.hit));if(rec&&!e._rc111){e._rc111=1;e._ro111=now+COMBAT_TUNING.guard111.rec[t]*(origFighter106(e)?COMBAT_TUNING.guard111.orig:1)}else if(!rec)e._rc111=0;
  const busy=(e.stunT>0)||cbExhausted105(e)||(e.wind||0)>0||(rec&&now<(e._ro111||0))||!!(e.brawl&&(e.brawl.st==='stagger'||e.brawl.st==='grappled'||e.brawl.st==='wind'));
  if(busy){if(e.gu){e.gu=false;e.guT=.25}}
  else{e.guT-=dt;const s=CB.swing;
    if(!e.gu&&e._raise111&&now>=e._raise111){e._raise111=0;e.gu=true;e.guT=cbGuardSpan111(t,true);G.since=now}
    else if(!e.gu&&s&&!s.hit&&s.tgt111===e&&t>=COMBAT_TUNING.followFrom&&s.t>=cbReact104(e)){e.gu=true;e.guT=cbGuardSpan111(t,true);G.since=now}
    else if(e.guT<=0){e.gu=!e.gu;e.guT=cbGuardSpan111(t,e.gu,e);if(e.gu)G.since=now}}
  e.cg=e.gu?0:2}
function cbHitRaise111(e){if(!e||e.gu||cbTier104(e)<1)return;e._raise111=cbNow()+cbReact104(e)}
/* a strike into the guard: tier 3+ may parry if the guard was in place early enough (COMBAT-SPEC 4.2) */
function cbParryCheck104(e,sw){const T=cbT104(e);if(!(T.parry>0))return false;const G=e._g104;const held=G?cbNow()-G.since:9;
  if(held<COMBAT_TUNING.parryLead)return false;if(T.parry<1&&Math.random()>=T.parry)return false;
  CBS.perfect();cbMsg('Parried','bad');e.blockT=.35;/* v106 sol: parries are hits too, for sound and barks, and fire combat:parry */combatEv106('parry',e,P,{side:sw.side<0?1:-1,item:'fist'});try{fireCombatHit102(P,e,{zone:'guard',damage:0,item:'fist',heavy:!!sw.heavy,blocked:true,parried:true,lethal:false})}catch(_){}if(e._hh31Brawl)e._hh31Brawl.stam=(e._hh31Brawl.stam??60)-COMBAT_TUNING.parryCost;CB.combo.length=0;if(PAD.on)rumble(.35,.6,120);ARENA104.st.parry++;
  const B=e._hh31Brawl||e._hh31Pale;const W=COMBAT_TUNING.riposteWind;
  if(B){B.phase='wind';B.attackKind='punch';B.side=sw.side<0?1:-1;B.t=Math.max(0,(e._hh31Pale?.62:.42)-W)}
  else if(e.brawl){e.brawl.st='wind';e.brawl.wind=Math.max(0,.55-W)}
  return true}
const ARENA104={st:{sw:0,blk:0,parry:0,att:0,hit:0},reset(){this.st={sw:0,blk:0,parry:0,att:0,hit:0}},
  fight(t){const c=ents.filter(e=>e.type==='villager'&&!e.dead&&!e.hidden&&e.v&&(e.v.age||30)>=16&&!e.v.sleeping);if(!c.length)return null;
    c.sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));const e=c[0];const f=cbFwd();
    e.x=P.x+f[0]*2;e.z=P.z+f[1]*2;e.y=P.y;e.vx=e.vz=0;e._tier104=Math.max(0,Math.min(5,t|0));e.brawl=null;e.flee=null;cbBrawl(e,'them');CB.lock=e;CB.soft=false;this.reset();return e.v.name},
  tierOf(e){return cbTier104(e)}};
try{if(QA102||/[?&]arena\b/.test(location.search))window.ARENA104=ARENA104}catch(_){}
/* Combat difficulty in the pause menu: one button that cycles Gentle, Fair, Hard. Words: Bea, 9 Nov 2026. Full-width row to match the other pause buttons (lead, v104). */
HH.on('openPause:filter',function(r){try{if(!running||!inMenu)return r;const panel=scr&&scr.querySelector('.panel');if(!panel||panel.querySelector('#cbdiff104'))return r;
  const N={gentle:'Gentle',fair:'Fair',hard:'Hard'},D={gentle:'Opponents are slower to strike and hit softer.',fair:'Opponents fight as hard as they truly would.',hard:'Opponents read you sooner and strike harder.'};
  const b=document.createElement('button');b.id='cbdiff104';b.className='btn';b.style.minHeight='44px';const show=()=>{const k=combatDiff104();b.innerHTML='Fighting · '+N[k]+'<small>'+D[k]+'</small>'};show();
  b.onclick=ev=>{ev.stopPropagation();const o=['gentle','fair','hard'];S.combatDiff=o[(o.indexOf(combatDiff104())+1)%3];saveSettings();show()};panel.appendChild(b)}catch(_){}return r},{id:'combatDiff104',owner:'claude1',order:104});
/* ===================== [COMBAT v104] END ===================== */
/* ===================== DANGEROUS TIMES: the hunting knife, axe work and wounds (v23) =====================
   Everyone starts with a hunting knife. It follows Red Dead (Circle slashes like a punch, stealth kills from
   behind while crouched, a knife finisher out of a grapple, knife attacks count as armed and killing is murder)
   and GTA V on PS4 (Circle light attack, R2 heavy attack, Square dodges while locked on). The axe swings
   heavier with a real wind up over the shoulder, chops wood with a proper overhead loop, and its hits cut,
   stagger and knock people down. People and cannibals now react to where and how they are hit, bleed from
   cuts and stabs, limp when badly hurt, and fall when they die instead of vanishing. */
TDMG.dagger=[1,2,3,4];TNAME.dagger='Knife';defI('dagger','Hunting Knife','tool',{tool:{type:'dagger',tier:2,dmg:3}});
RECIPES.push({out:'dagger',n:1,need:{iron_ingot:1,stick:1},bench:1});
{const _ic=iconURL;iconURL=function(id){if(id!=='dagger')return _ic(id);if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');const px=(a,b,col,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w||1,h||1)};
  for(let i=0;i<4;i++)px(2+i,13-i,'#3a2a1a',2,2);px(5,9,'#8f939b',3,1);px(6,8,'#8f939b',1,3);for(let i=0;i<6;i++)px(7+i,8-i,'#cfd6dd',2,1);px(13,2,'#eef2f5',1,1);return iconCache[id]=c.toDataURL()}}
/* you start with one (new worlds and old saves alike) */
{/* HH-TODO: Changes arguments passed to original (v101:7443). */ const _sg=startGame;startGame=function(...a){const r=_sg(...a);setTimeout(()=>{try{if(running&&!G.dagger0){G.dagger0=1;giveItem('dagger',1,true);toast('dagger','You carry a hunting knife. Dangerous times. Draw it from the hotbar'+(PAD.on?' or hold '+bn(12)+' for the weapon wheel':'')+'.',4500)}}catch(_){}},1300);return r}}
/* ---------- slow motion for a heartbeat on heavy hits (hit stop) ---------- */
/* (the frame loop reads VB.hs) */
/* ---------- bleeding ---------- */
function bleedTick(dt){for(const e of ents){const b=e.bleed;if(!b||e.dead){continue}b.t-=dt;b.dr=(b.dr||0)-dt;if(e.hp===undefined)e.hp=e.def.hp||20;e.hp-=b.dps*dt;
  if(b.dr<=0){b.dr=.28;burstCol(e.x+(Math.random()-.5)*.2,e.y+.9+Math.random()*.5,e.z+(Math.random()-.5)*.2,[.5,.04,.03],1,.5)}
  if(b.t<=0)e.bleed=null;if(e.hp<=0&&e._dyT===undefined&&!e.dead){e.bleed=null;if(e.type==='villager')murder(e);else killEnt(e)}}}
/* ---------- dying: a fall before the body is left behind ---------- */
const _muBase=murder;
murder=function(e){if(!e||e.dead)return;if(e._dyT!==undefined||e._dyDone)return e._dyDone?_muBase(e):undefined;if(!running||bmOn||Math.hypot(e.x-P.x,e.z-P.z)>45)return _muBase(e);
  e._dyT=.95;e._dyFwd=e.hitKind==='stab'||e.hitKind==='body'||Math.random()<.35;e._dyFn=()=>{e._dyDone=1;_muBase(e)};e.brawl=null;e.flee=null;e.bleed=null;if(CB.lock===e)CB.lock=null;tn(170,.35,.03,'sawtooth',90)};
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:7454). */ const _ke=killEnt;killEnt=function(e){if(e.dead)return;if((e.type==='husk'||e.type==='wanderer')&&!e._dyDone&&running&&!bmOn){if(e._dyT===undefined){e._dyT=.95;e._dyFwd=Math.random()<.45;e.bleed=null;e._dyFn=()=>{e._dyDone=1;_ke(e)}}return}return _ke(e)}}
function dyingTick(dt){for(const e of ents){if(e._dyT===undefined||e.dead)continue;e._dyT-=dt;e.dirx=e.dirz=0;if(e._dyT<=0){const f=e._dyFn;e._dyFn=null;f&&f()}}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:7456). */ const _ai=cbAI;cbAI=function(e,dt){if(e._dyT!==undefined||e.tdV){e.dirx=e.dirz=0;e.wind=0;return true}if(e.knT>0){e.knT-=dt;e.dirx=e.dirz=0;e.wind=0;if(e.stunT>0)e.stunT-=dt;if(e.knT<=0&&e.knWake){const w=e.knWake;e.knWake=null;w()}return true}return _ai(e,dt)}}
/* ---------- stealth takedowns (Red Dead and GTA: crouch, get behind them, Circle) ---------- */
const TD={e:null,chk:0};
function tdUnaware(e){if(e.type==='villager')return!e.flee&&!e.brawl&&!e._dyT&&!(e.v.report);if(e.type==='husk'||e.type==='wanderer')return!(e.wind>0)&&!(e.stunT>0)&&e.sm!=='attack';return false}
function tdFind(){if(CB.td||CB.swing||CB.lock&&(cbHostile(CB.lock)||CB.lock.brawl))return null;if(PAD.on&&!CB.crouch)return null;let best=null,bd=1.8;
  for(const e of ents){if(e.dead||e.hidden||!(e.type==='villager'||e.type==='husk'||e.type==='wanderer'))continue;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(d>bd)continue;if(cbFacing(e)<.65)continue;
    const fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw);if((fx*dx+fz*dz)/d>-.35)continue;if(!tdUnaware(e))continue;if(e.type==='villager'&&(cbFamily(e)||(e.v.age||30)<14))continue;bd=d;best=e}return best}
function tdTry(){if(!TD.e||CB.td)return false;const e=TD.e;const w=cbWeapon();const knife=!!(w&&(w.tool.type==='dagger'||w.tool.type==='sword'));const fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw);
  P.x=e.x-fx*.6;P.z=e.z-fz*.6;P.vx=P.vz=0;P.yaw=e.yaw;CB.td={e,t:0,dur:knife?1.05:1.7,knife};e.tdV={k:0};TD.e=null;CBS.grunt();VB.hs=.05;cbMsg(knife?'Silent takedown':'Choke out','good');if(PAD.on)rumble(.3,.5,200);buzz(25);return true}
function tdTick(dt){const T=CB.td;if(T){T.t+=dt;P.vx=P.vz=0;const e=T.e;const k=T.t/T.dur;
    if(T.knife){if(!T.s1&&k>.42){T.s1=1;CBS.thunk();burstCol(e.x,e.y+1.2,e.z,[.5,.04,.03],3,1)}if(!T.s2&&k>.68){T.s2=1;CBS.thunk();burstCol(e.x,e.y+1.1,e.z,[.5,.04,.03],4,1.2);tn(140,.25,.03,'sawtooth',70)}e.tdV.k=k<.72?0:Math.min(1,(k-.72)/.28)}
    else{if(!T.s1){T.s1=1;tn(220,.6,.02,'sawtooth',150)}e.tdV.k=k<.82?0:Math.min(1,(k-.82)/.18)}
    if(k>=1){CB.td=null;e.tdV=null;addXP('stealth',3);addXP('martial',2);
      if(T.knife){if(e.type==='villager'){e._dyDone=1;e.hitKind='stab';murder(e)}else{e._dyDone=1;e.hp=0}}
      else{if(e.type==='villager'){const W=witnessesAt(e.x,e.z).filter(o=>o!==e);if(W.length)crime('assault',e.x,e.z,e);e.brawl={hp:0,st:'ko',t:0,wind:0,cd:9,hit:1,ko:0,koP:1};cbKO(e);e.brawl.ko=14}
        else{e.knT=10;e.knD=10;e.stunT=10;e.knWake=()=>{e.sm='attack';e.prov=40}}}}
    return}
  TD.chk-=dt;if(TD.chk<=0){TD.chk=.15;TD.e=tdFind()}
  let pm=$('#cbPrompt');if(!pm){pm=document.createElement('div');pm.id='cbPrompt';document.body.appendChild(pm)}const show=!!TD.e&&running&&!inMenu&&!bmOn&&!IN.on;
  if(show){const w=cbWeapon();const t=(PAD.on?bn(2)+' ':'')+((w&&(w.tool.type==='dagger'||w.tool.type==='sword'))?'Takedown':'Choke out');if(pm.textContent!==t.replace(/&#\d+;/g,''))pm.innerHTML=t}pm.classList.toggle('on',show)}
/* ---------- knife finisher out of a grapple (Red Dead) ---------- */
function cbFinisher(){const g=CB.grap;const w=cbWeapon();if(!g||g.type!=='hold'||!w||w.tool.type!=='dagger'||CB.swing)return false;const e=g.e;CB.grap=null;if(e.brawl){e.brawl.st='stagger';e.brawl.t=.6}cbStart('thrust');if(CB.swing){CB.swing.rip=true;CB.swing.fin=true;CB.swing.wind=.12}cbMsg('Knife finisher','master');VB.hs=.08;return true}
{HH.on("combatTick:filter",function(__hhResult,dt){if(!running||inMenu)return;bleedTick(dt);dyingTick(dt);tdTick(dt)},{id:"combatTick@v101:7478",owner:"claude2",order:7478,stage:"combatTick#9",direct:1})}

/* ---------- executions (Red Dead): finish a downed, reeling or grappled enemy with your weapon ---------- */
const EX={e:null};
function exFind(){if(CB.td||CB.ex||CB.swing)return null;const w=cbWeapon();if(!w)return null;let best=null,bd=2.5;
  for(const e of ents){if(e.dead||e.hidden||e._dyT!==undefined||e.tdV||!(e.type==='villager'||e.type==='husk'||e.type==='wanderer'))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>bd||cbFacing(e)<.45)continue;
    const down=e.knT>0||!!(e.brawl&&e.brawl.ko>0);const grabbed=!!(CB.grap&&CB.grap.e===e&&CB.grap.type==='hold');const hp=e.brawl?e.brawl.hp/100:(e.hp??(e.def.hp||10))/(e.def.hp||10);
    const reeling=(e.stunT>0||(e.brawl&&e.brawl.st==='stagger')||e.hitT>0&&e.hitKind==='heavy')&&hp<.45;if(down||grabbed||reeling){bd=d;best=e}}return best}
const EXK={dagger:{dur:1.45,hits:[.3,.56,.86],kinds:['head','stab','slash']},sword:{dur:1.3,hits:[.42],kinds:['stab']},axe:{dur:1.2,hits:[.55],kinds:['heavy']},mace:{dur:1.2,hits:[.55],kinds:['heavy']},pick:{dur:1.2,hits:[.55],kinds:['heavy']}};
function exTry(){const e=EX.e;if(!e||CB.ex)return false;const w=cbWeapon();if(!w)return false;const ty=w.tool.type;const K=EXK[ty]||EXK.sword;const down=e.knT>0||!!(e.brawl&&e.brawl.ko>0);
  const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;P.x=e.x-dx/d*(down?.95:.72);P.z=e.z-dz/d*(down?.95:.72);P.vx=P.vz=0;P.yaw=Math.atan2(dx,dz)+Math.PI;
  if(!down)e.yaw=Math.atan2(-(P.x-e.x),-(P.z-e.z));CB.grap=null;CB.lock=e;CB.ex={e,t:0,dur:K.dur,K,ty,down,n:0};e.exV={down};EX.e=null;if(e.knT>0)e.knT=Math.max(e.knT,K.dur+.5);if(e.brawl&&e.brawl.ko>0)e.brawl.ko=Math.max(e.brawl.ko,K.dur+.5);
  CBS.grunt();cbMsg('Execute','master');VB.slow=.7;if(PAD.on)rumble(.3,.4,160);buzz(20);return true}
function exTick(dt){const X=CB.ex;if(!X)return;X.t+=dt;const e=X.e;P.vx=P.vz=0;if(X.down)P.pitch+=(-.75-P.pitch)*Math.min(1,dt*6);const k=X.t/X.dur;
  while(X.n<X.K.hits.length&&k>=X.K.hits[X.n]){const kind=X.K.kinds[X.n];X.n++;e.hitKind=kind;e.hitDur=.42;e.hitT=.42;e.hitSide=X.n%2?1:-1;VB.hs=.1;cbKick((X.n%2?1:-1)*.03,.025);
    if(X.ty==='dagger'||X.ty==='sword'){CBS.thunk();CBS.slash()}else{CBS.blunt();CBS.thunk()}burstCol(e.x,e.y+(X.down?.3:1.35),e.z,[.5,.03,.02],6,1.6);if(PAD.on)rumble(.8,.5,180);buzz(30)}
  if(k>=1){CB.ex=null;VB.slow=0;e.exV=null;addStandings({settlers:-2,crown:-2,[groupOf(e)]:-4},'an execution',{public:true});addXP('martial',4);
    if(e.type==='villager'){e.hitKind='stab';e.brawl=null;murder(e)}else{e.hp=0;e.knT=0;e.stunT=0;killEnt(e)}}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:7496). */ const _ai2=cbAI;cbAI=function(e,dt){if(e.exV){e.dirx=e.dirz=0;e.wind=0;return true}return _ai2(e,dt)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:7497). */ const _cp=cbPoseOf;cbPoseOf=function(e){if(e.exV){if(e.hitT>0&&!e.exV.down)return{st:'hit',k:1-e.hitT/(e.hitDur||.42),side:e.hitSide||1,kind:e.hitKind};return e.exV.down?{st:'ko',k:1}:{st:'grabbed'}}return _cp(e)}}
/* the camera view of an execution: grab the collar, stab, stab, slit (knife); run them through (sword); one big chop (axe, mace) */
const EXV={dagger:[[0,[.16,-.22,.52],[-1.3,0,0]],[.24,[.12,-.12,.5],[-1.5,0,0]],[.3,[.03,-.04,.74],[-1.55,0,0]],[.42,[.14,-.18,.5],[-1.5,0,0]],[.56,[.04,-.2,.74],[-1.55,0,0]],[.7,[-.16,-.08,.66],[-1.35,1.0,0]],[.86,[.24,-.1,.66],[-1.35,-1.0,0]],[1,[.2,-.24,.6],[-.95,0,-.2]]],
  sword:[[0,[.25,-.2,.5],[-1.5,0,0]],[.3,[.22,-.2,.36],[-1.5,0,0]],[.42,[.06,-.16,.98],[-1.55,0,0]],[.8,[.06,-.16,.96],[-1.55,0,0]],[1,[.25,-.2,.5],[-1.5,0,0]]],
  heavy:[[0,[.25,-.2,.55],[-.5,0,.2]],[.45,[.26,.08,.42],[.8,0,.25]],[.55,[.05,-.4,.74],[-2.3,0,.1]],[.85,[.06,-.42,.74],[-2.3,0,.1]],[1,[.3,-.22,.55],[-.6,-.5,-.45]]]};
function exPose(){const X=CB.ex;const keys=EXV[X.ty]||(X.ty==='sword'?EXV.sword:EXV.heavy);const k=Math.min(1,X.t/X.dur);let i=0;while(i<keys.length-2&&k>keys[i+1][0])i++;const a=keys[i],b=keys[i+1];const q=ease(Math.min(1,Math.max(0,(k-a[0])/Math.max(.001,b[0]-a[0]))));
  let p=lerpA(a[1],b[1],q),r=lerpA(a[2],b[2],q);if(X.down){p=[p[0],p[1]-.08,p[2]];r=[r[0]-.25,r[1],r[2]]}return{p,r}}
{const _vp=vmPose;vmPose=function(){if(CB.ex)return exPose();return _vp()}}
{HH.on("combatTick:filter",function(__hhResult,dt){if(!running||inMenu){VB.slow=0;return}exTick(dt);if(!CB.ex&&!KC.on&&!FOC.on)VB.slow=0;EX.chk=(EX.chk||0)-dt;if(EX.chk<=0){EX.chk=.15;EX.e=exFind()}
  const pm=$('#cbPrompt');if(pm&&EX.e&&!CB.ex){const t=(PAD.on?bn(2)+' ':'')+'Execute';pm.innerHTML=t;pm.classList.add('on','ex')}else if(pm)pm.classList.remove('ex')},{id:"combatTick@v101:7505",owner:"claude2",order:7505,stage:"combatTick#9",direct:1})}

/* ---------- choking in a fist fight (Red Dead): grapple with Triangle, then hold Triangle ---------- */
function chokeStart(){const g=CB.grap;if(!g||g.type!=='hold'||cbWeapon()||CB.choke)return false;const e=g.e;if(!e||e.dead)return false;
  const hp=e.brawl?e.brawl.hp/100:(e.hp??(e.def.hp||10))/(e.def.hp||10);CB.choke={e,t:0,need:1.6+2.2*Math.max(.15,hp),g:0,br:0};g.t=99;if(e.brawl){e.brawl.st='grappled';e.brawl.t=99}else{e.stunT=99;e.wind=0}
  cbMsg('Choking. Keep holding','bad');CBS.grunt();return true}
function chokeEnd(ko){const C=CB.choke;if(!C)return;CB.choke=null;const e=C.e;CB.grap=null;if(!ko){if(e.brawl){e.brawl.st='stagger';e.brawl.t=.5}else e.stunT=.6;return}
  addXP('strength',2);addXP('martial',2);
  if(e.type==='villager'){const W=witnessesAt(e.x,e.z).filter(o=>o!==e);if(W.length)crime('assault',e.x,e.z,e);if(!e.brawl)e.brawl={hp:0,st:'ko',t:0,wind:0,cd:9,hit:1,ko:0,koP:0};e.brawl.hp=0;cbKO(e);e.brawl.ko=12;e.brawl.koP=.6}
  else{e.stunT=0;e.knT=9;e.knD=9;e.knWake=()=>{e.sm='attack';e.prov=40}}cbMsg('Choked out','good')}
function chokeTick(dt){const C=CB.choke;if(!C)return;const e=C.e;if(!CB.chokeHold||e.dead||e._dyT!==undefined){chokeEnd(false);return}C.t+=dt;P.vx=P.vz=0;if(!isCreative())P.stam=Math.max(0,P.stam-dt*7);
  const k=C.t/C.need;C.g-=dt;if(C.g<=0){C.g=.38+Math.random()*.25;noiseHit(.22,.05*(1-k*.6),700+Math.random()*500,'bandpass');if(Math.random()<.4)tn(160+Math.random()*60,.18,.02,'sawtooth',110)}if(PAD.on&&Math.random()<dt*6)rumble(.15,.35,70);
  /* they fight it: tired chokers lose their grip */C.br+=dt;if(C.br>.5){C.br=0;const str=hasT(e,'hotheaded')?.12:.06;if(P.stam<6||Math.random()<str*(1-k)){chokeEnd(false);cbMsg('They broke free','bad');cbPlayerHurt(e,3,e.type==='villager'?'fists':'hit');return}}
  if(C.t>=C.need)chokeEnd(true)}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:7520). */ const _cp2=cbPoseOf;cbPoseOf=function(e){if(CB.choke&&CB.choke.e===e)return{st:'choked',k:Math.min(1,CB.choke.t/CB.choke.need)};return _cp2(e)}}
{HH.on("combatTick:filter",function(__hhResult,dt){if(!running||inMenu)return;chokeTick(dt);if(CB.grap&&CB.grap.type==='hold'&&!CB.choke&&CB.grap.t>2)CB.grap.t=1.5},{id:"combatTick@v101:7521",owner:"claude2",order:7521,stage:"combatTick#9",direct:1})}

/* ===================== WHERE AND HOW HARD: physical hit reactions =====================
   Built on how good games handle hits (and on Rockstar's Euphoria in Red Dead 2): the reaction starts the same
   frame the blow lands and eases back slowly; it follows the direction the blow travelled, worked out in the
   victim's own frame (pushed back, pushed sideways, hit from behind); and it depends on where it landed (head,
   chest, gut, arm, leg, back). Each body part sits on a damped spring, so a jab snaps the head and lets it wobble
   back, a hook turns the head away from the fist, an uppercut lifts the chin, a body shot folds them over, a cut
   arm swings back and gets clutched, a low cut buckles that knee. The victim is pushed along the blow and their
   feet shuffle to catch their balance. Wounded people keep a hand on the wound and limp on a hurt leg, blood
   sprays the way the blow went, and the dead fall the way they were hit. */
const RXK=['tp','ty','tr','hp','hy','hr','al','ar','az','kl','kr','dn'];
function rxOf(e){if(!e.rx){e.rx={_on:0};e.rxv={};for(const k of RXK){e.rx[k]=0;e.rxv[k]=0}}return e.rx}
function rxKick(e,I){const r=rxOf(e),v=e.rxv;for(const k in I)v[k]+=I[k]*15;r._on=2.6}
function rxTick(dt){for(const e of ents){const r=e.rx;if(!r||r._on<=0||e.dead)continue;r._on-=dt;const v=e.rxv;const h=Math.min(dt,.05);
  for(const k of RXK){const head=k[0]==='h',leg=k==='kl'||k==='kr'||k==='dn';const st=head?64:leg?38:50,c=head?6.2:leg?8.5:7.4;v[k]+=(-st*r[k]-c*v[k])*h;r[k]=Math.max(-1.3,Math.min(1.3,r[k]+v[k]*h))}
  if(r._on<=0)for(const k of RXK){r[k]=0;v[k]=0}}}
/* which part of the body a swing lands on */
function cbZone(sw,e){const cl=sw.cls.cls,d=sw.dir;const pf=[-Math.sin(P.yaw),-Math.cos(P.yaw)],pr=[Math.cos(P.yaw),-Math.sin(P.yaw)];
  const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;const toE=[dx/l,dz/l];let lat=0,zone='chest',K=.8,chin=false;
  if(cl==='fists'){if(sw.straight){zone='head';K=sw.side<0?.55:.72}else if(d===0){zone='head';chin=true;K=.95}else if(d===2){zone='gut';K=.82}else{zone='head';K=.85;lat=d===1?-1:1}if(sw.heavy){K=1.25;lat=lat||-1}}
  else{const heavyW=cl==='heavy';K=cl==='dagger'?.6:cl==='sword'?.9:1.25;if(sw.kind==='thrust'){zone=P.pitch>.18?'chest':'gut';K*=.85}else if(d===0){zone=Math.random()<.65?'head':'chest';K*=1.1}else if(d===2){zone='leg'}else{zone=Math.random()<.55?'chest':'arm';lat=d===1?-1:1}if(heavyW&&sw.w&&sw.w.tool.type==='mace')K*=1.05}
  if(P.pitch<-.42&&zone!=='leg'&&!(e.knT>0))zone=zone==='head'?'chest':'gut';
  let F=[toE[0]*.6+pr[0]*lat*.8,toE[1]*.6+pr[1]*lat*.8];const fl=Math.hypot(F[0],F[1])||1;F=[F[0]/fl,F[1]/fl];return{zone,F,K,chin}}
function cbReact(e,F,K,zone,o){if(!e||e.dead)return;const yaw=e.yaw||0;const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const b=-(F[0]*fx+F[1]*fz),s=F[0]*rx+F[1]*rz;if(b<-.45&&zone!=='leg')zone='back';const side=-(Math.sign(s)||1);e.impactSide=side;
  K*=.82+Math.random()*.36;const I={};const add=(k,x)=>{I[k]=(I[k]||0)+x};
  switch(zone){
    case'head':add('hp',.5*b*K+(o&&o.chin?.55*K:0));add('hy',-.48*s*K);add('hr',-.36*s*K);add('tp',.2*b*K);add('tr',-.12*s*K);add('al',.2*b*K);add('ar',.2*b*K);add('az',.12*K);break;
    case'chest':add('tp',.44*b*K);add('tr',-.22*s*K);add('ty',-.26*s*K);add('hp',.28*b*K);add('al',.26*K);add('ar',.26*K);add('az',.16*K);add('dn',.02*K);break;
    case'gut':add('tp',-.58*K);add('hp',-.32*K);add('al',.36*K);add('ar',.36*K);add('kl',.24*K);add('kr',.24*K);add('dn',.07*K);break;
    case'arm':add('ty',-.46*side*K);add('tr',.12*side*K);if(side>0)add('ar',-.75*K);else add('al',-.75*K);add('hy',-.2*side*K);break;
    case'leg':if(side>0)add('kr',.8*K);else add('kl',.8*K);add('tp',-.22*K);add('tr',.26*side*K);add('dn',.11*K);break;
    case'back':add('tp',-.38*K);add('hp',.38*K);add('al',-.32*K);add('ar',-.32*K);add('dn',.03*K);break}
  rxKick(e,I);const kb=(zone==='head'?2.2:zone==='leg'?1.4:3)*K*(e.type==='villager'&&!e.brawl?.8:1);e.vx=(e.vx||0)+F[0]*kb;e.vz=(e.vz||0)+F[1]*kb;
  e.lastF=F;e.lastZone=zone;e.lastS=s;e.lastB=b;if(K>1.15&&zone==='leg'&&!(e.knT>0)&&Math.random()<.45){e.knT=1.3;e.knD=1.3;e.stunT=1.3;/* v106 sol: a short knockdown, not a KO */combatEv106('down',e,P,{item:o&&o.item||null,t:1.3})}}
function cbBlood(e,F,zone,n){const y=e.y+(zone==='head'?1.62:zone==='leg'?.55:zone==='gut'?1.0:1.32);for(let i=0;i<n;i++)parts.push({x:e.x,y,z:e.z,vx:F[0]*(2+Math.random()*2.5)+(Math.random()-.5),vy:.6+Math.random()*1.6,vz:F[1]*(2+Math.random()*2.5)+(Math.random()-.5),life:.4+Math.random()*.4,c:[.48+Math.random()*.1,.03,.02],s:.05+Math.random()*.05})}
function cbWound(e,zone){e.wound={zone:zone==='back'?'chest':zone,side:e.impactSide||1,until:cbNow()+150}}
/* arrows: the zone is wherever it struck */
{const _ah=cbArrowHit;cbArrowHit=function(e,a){const h=e.def.h||1.8,rel=(a.y-e.y)/h;const zone=rel>.82?'head':rel>.6?'chest':rel>.45?'gut':'leg';const sp=Math.hypot(a.vx,a.vz)||1;const F=[a.vx/sp,a.vz/sp];
  _ah(e,a);if(!e.dead){cbReact(e,F,.75,zone);cbBlood(e,F,zone,4);cbWound(e,zone);e.hitKind=zone==='gut'?'stab':'slash';e.hitDur=.5;e.hitT=.5}}}
/* executions: every blow pushes the body the right way */
{const _ex=exTick;exTick=function(dt){const X=CB.ex;const n0=X?X.n:0;_ex(dt);if(X&&X.n>n0&&!X.e.dead){const e=X.e;const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;const kind=X.K.kinds[X.n-1];
    const F=kind==='slash'?[-Math.cos(P.yaw),Math.sin(P.yaw)]:[dx/l,dz/l];const zone=X.down?'chest':kind==='head'?'head':kind==='stab'?'gut':kind==='slash'?'head':'head';cbReact(e,F,X.down?.5:1.1,zone);cbBlood(e,F,zone,8);e.vx*=.2;e.vz*=.2}}}
/* the dead fall the way the last blow pushed them */
{const _mu2=murder;murder=function(e){const r=_mu2(e);if(e&&e._dyT!==undefined&&e.lastB!==undefined){e._dyFwd=e.lastB<-.3||e.lastZone==='gut'||e.hitKind==='stab'||e.hitKind==='body';e._dyRoll=(e.lastS||0)*.55}return r}}
{killEnt=HH.host("killEnt",killEnt,"killEnt#10");
HH.on("killEnt:filter",function(r,e){if(e&&e._dyT!==undefined&&e.lastB!==undefined&&!e._dyRollSet){e._dyRollSet=1;e._dyFwd=e.lastB<-.3||e.lastZone==='gut';e._dyRoll=(e.lastS||0)*.55}return r},{id:"killEnt@v101:7567",owner:"claude2",order:7567,stage:"killEnt#10",direct:1})}
{cbPoseOf=HH.host("cbPoseOf",cbPoseOf,"cbPoseOf#11");
HH.on("cbPoseOf:filter",function(r,e){if(r&&r.st==='die'&&e._dyRoll)r.roll=e._dyRoll;return r},{id:"cbPoseOf@v101:7568",owner:"claude2",order:7568,stage:"cbPoseOf#11",direct:1})}
/* a leg wound makes people limp: slower when they run */
{const _st=steer;steer=function(e,tx,tz,speed,dt){if(e.wound&&e.wound.zone==='leg'&&cbNow()<e.wound.until)speed*=.6;return _st(e,tx,tz,speed,dt)}}
{HH.on("combatTick:filter",function(__hhResult,dt){rxTick(dt)},{id:"combatTick@v101:7571",owner:"claude2",order:7571,stage:"combatTick#9",direct:1})}
function cbReactOf(e){const r=e.rx;return r&&r._on>0?r:null}


const FX={imp:0,drum:{next:0,step:0,g:null,drone:null,dg:null},chokeT:0,lastCap:0};function fxOK(){return!!(AC&&master&&noiseBuffer&&S.volume>0)}
function fxPos(x,y,z){if(x===undefined||x===null)return{g:1,p:0,d:0};const dx=x-camEx,dz=z-camEz,dy=(y??camEy)-camEy;const d=Math.hypot(dx,dy,dz);const yaw=bmOn&&typeof BC!=='undefined'?BC.yaw:P.yaw;const rx=Math.cos(yaw),rz=-Math.sin(yaw);const p=d>.6?clamp((dx*rx+dz*rz)/d,-1,1)*.8:0;return{g:1/(1+Math.pow(d/8,1.4)),p,d}}
function fxOut(g,pan){if(SND.pan&&pan){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(master)}else g.connect(master)}
function fxN(o){if(!fxOK())return;const t=AC.currentTime+(o.dl||0),d=o.d||.1,s=AC.createBufferSource();s.buffer=noiseBuffer;const f=AC.createBiquadFilter();f.type=o.t||'lowpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.f2),t+d);if(o.q)f.Q.value=o.q;const g=AC.createGain();const v=Math.max(.0002,(o.v||.1)*(o.g??1));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);fxOut(g,o.p);s.start(t,Math.random()*1.5,d+.06)}
function fxO(o){if(!fxOK())return;const t=AC.currentTime+(o.dl||0),d=o.d||.1,s=AC.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+d);if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=o.vd||o.f*.02;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d+.06)}
const g=AC.createGain();const v=Math.max(.0002,(o.v||.08)*(o.g??1));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);fxOut(g,o.p);s.start(t);s.stop(t+d+.06)}
const VOW={a:[780,1180,2450],o:[520,880,2400],u:[360,760,2300],e:[460,1850,2550],i:[300,2250,2950],uh:[620,1150,2400]};function fxVoice(o){if(!fxOK())return;const t=AC.currentTime+(o.dl||0),d=o.d||.25;const src=AC.createOscillator();src.type='sawtooth';const f0=o.f0||120;src.frequency.setValueAtTime(f0*(o.st||1),t);src.frequency.linearRampToValueAtTime(f0*(o.bend||1.1),t+d*.22);src.frequency.exponentialRampToValueAtTime(Math.max(40,f0*(o.end||.72)),t+d);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib||(5+Math.random()*3);lg.gain.value=f0*(o.jit||.03);l.connect(lg);lg.connect(src.frequency);const g=AC.createGain();const V=Math.max(.0002,(o.v||.06)*(o.g??1));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(V,t+(o.a||.018));g.gain.setValueAtTime(V*.85,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d);const F=VOW[o.vow||'a'],fs=o.fs||1;for(let i=0;i<3;i++){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=F[i]*fs;bp.Q.value=[5,7,9][i];const bg=AC.createGain();bg.gain.value=[2.4,1.3,.6][i];src.connect(bp);bp.connect(bg);bg.connect(g)}
fxOut(g,o.p);src.start(t);src.stop(t+d+.06);l.start(t);l.stop(t+d+.06);if(o.breath)fxN({t:'bandpass',f:F[1]*fs,q:1.1,v:V*o.breath,d:d*.9,a:.012,p:o.p,dl:o.dl,g:o.g})}
function fxWho(e){if(!e)return fxPlayerVoice();if(e.type==='husk'||e.type==='wanderer')return{f0:95,fs:.92,rough:1};const v=e.v||{};const sx=typeof sexOf==='function'&&v.name?sexOf(e):'m';const age=v.age??30;let h=0;for(const ch of(v.name||'x'))h=(h*31+ch.charCodeAt(0))%997;const w=.9+(h%20)/100;if(age<13)return{f0:285*w,fs:1.32};if(sx==='f')return{f0:(age>60?185:212)*w,fs:1.16};return{f0:(age>60?100:118)*w,fs:1}}
function fxPlayerVoice(){const d=typeof playerDNA==='function'?playerDNA():null;const fem=d&&d.frame<=.5;return fem?{f0:205,fs:1.15}:{f0:112,fs:1}}
const SFX={whoosh(heavy,blade,pan){const d=heavy?.26:.15;fxN({t:'bandpass',f:blade?3200:1900,f2:blade?900:420,q:1.4,v:heavy?.16:.11,d,a:d*.45,p:pan||0});if(heavy)fxN({t:'lowpass',f:500,f2:160,v:.08,d:d+.05,a:.08,p:pan||0})},impact(kind,cls,x,y,z){const q=fxPos(x,y,z),g=q.g,p=q.p;FX.imp=performance.now();if(cls==='fists'){if(kind==='head'||kind==='upper'){fxN({t:'highpass',f:2400,v:.2,d:.035,g,p});fxO({f:240,f2:120,type:'triangle',v:.16,d:.07,g,p});fxO({f:95,f2:55,v:.2,d:.09,g,p});fxN({t:'lowpass',f:700,v:.12,d:.06,g,p})}
else{fxO({f:78,f2:46,v:.28,d:.16,g,p});fxN({t:'lowpass',f:420,v:.2,d:.11,g,p});fxN({t:'bandpass',f:1300,q:.8,v:.05,d:.05,g,p})}}
else if(kind==='stab'){fxN({t:'bandpass',f:1400,f2:420,q:3.5,v:.18,d:.16,g,p});fxO({f:110,f2:60,v:.18,d:.12,g,p});fxN({t:'lowpass',f:300,v:.12,d:.14,g,p,dl:.04})}
else if(cls==='blunt'||cls==='heavy'&&kind!=='slash'){fxN({t:'lowpass',f:1400,v:.22,d:.07,g,p});fxN({t:'highpass',f:1800,v:.1,d:.02,g,p,dl:.012});fxN({t:'highpass',f:1500,v:.08,d:.02,g,p,dl:.03});fxO({f:62,f2:38,v:.3,d:.2,g,p})}
else{fxN({t:'bandpass',f:2300,f2:600,q:2,v:.2,d:.13,g,p});fxN({t:'lowpass',f:520,v:.14,d:.1,g,p,dl:.02});fxO({f:95,f2:55,v:.16,d:.1,g,p})}},clang(x,y,z){const q=fxPos(x,y,z);for(const[r,v,d]of[[1,.09,.5],[2.76,.05,.35],[5.4,.03,.22],[8.9,.015,.15]])fxO({f:520*r,type:'sine',v,d,g:q.g,p:q.p});fxN({t:'highpass',f:4500,v:.12,d:.05,g:q.g,p:q.p})},parry(){for(const[r,v]of[[1,.07],[2.4,.05],[4.1,.03]])fxO({f:1180*r,v,d:.6});fxN({t:'highpass',f:6000,v:.1,d:.06})},armBlock(){fxN({t:'lowpass',f:900,v:.18,d:.06});fxO({f:150,f2:90,v:.14,d:.07})},grunt(e,x,y,z){const w=fxWho(e),q=fxPos(x,y,z);fxVoice({f0:w.f0*1.05,fs:w.fs,vow:'uh',d:.13+Math.random()*.05,v:.05,bend:1.05,end:.82,breath:.6,g:q.g*(e?1:.7),p:q.p})},pain(e,sev,zone,x,y,z){const w=fxWho(e),q=fxPos(x,y,z);sev=clamp(sev||.5,0,1);if(zone==='gut'||zone==='stab')fxVoice({f0:w.f0*.92,fs:w.fs,vow:'u',d:.18+.1*sev,v:.06+.03*sev,bend:1.02,end:.7,breath:1.4,g:q.g,p:q.p});else if(sev>.75)fxVoice({f0:w.f0*1.25,fs:w.fs,vow:'a',d:.42+.2*Math.random(),v:.08,bend:1.18,end:.62,breath:.5,jit:.05,g:q.g,p:q.p});else fxVoice({f0:w.f0*1.1,fs:w.fs,vow:Math.random()<.5?'uh':'a',d:.16+.12*sev,v:.06+.03*sev,bend:1.12,end:.75,breath:.7,g:q.g,p:q.p})},ko(e,x,y,z){const w=fxWho(e),q=fxPos(x,y,z);fxVoice({f0:w.f0*.95,fs:w.fs,vow:'o',d:.5,v:.05,bend:.98,end:.55,breath:.9,g:q.g,p:q.p})},death(e,x,y,z){const w=fxWho(e),q=fxPos(x,y,z);fxVoice({f0:w.f0*1.15,fs:w.fs,vow:'a',d:.7,v:.07,bend:1.05,end:.45,breath:.8,jit:.06,g:q.g,p:q.p})},gasp(e,k,x,y,z){const w=fxWho(e),q=fxPos(x,y,z);fxN({t:'bandpass',f:1700-500*k,q:2.2,v:.06*(1-k*.4),d:.22,a:.06,g:q.g,p:q.p});fxVoice({f0:w.f0*(1.4-k*.3),fs:w.fs*1.05,vow:'i',d:.12,v:.025,bend:1.2,end:.9,breath:1.5,g:q.g,p:q.p});if(Math.random()<.4)fxO({f:70,f2:50,type:'triangle',v:.05,d:.15,g:q.g,p:q.p,dl:.12})},fall(x,y,z,big){const q=fxPos(x,y,z);fxO({f:60,f2:34,v:.3*(big?1.2:1),d:.28,g:q.g,p:q.p});fxN({t:'lowpass',f:600,v:.2,d:.18,g:q.g,p:q.p});fxN({t:'bandpass',f:2400,q:.7,v:.05,d:.4,a:.05,g:q.g,p:q.p,dl:.05})},shout(e,line,x,y,z,urg){const w=fxWho(e),q=fxPos(x,y,z);const n=clamp(Math.round((line||'').split(/\s+/).length/2),1,4);const vows=['a','o','e','uh','i'];urg=urg??1;for(let i=0;i<n;i++){const vw=vows[(i*3+(line||'').length)%vows.length];fxN({t:'highpass',f:2600,v:.025*urg,d:.03,g:q.g,p:q.p,dl:i*.2});fxVoice({f0:w.f0*(1.3+.15*urg)*(i===n-1?.92:1.04),fs:w.fs,vow:vw,d:.17,v:.055+.02*urg,bend:1.12,end:i===n-1?.7:.95,breath:.35,dl:i*.2+.02,g:q.g,p:q.p})}},bell(x,y,z,n){const q=fxPos(x,y,z),g=Math.max(.25,q.g);for(let k=0;k<(n||5);k++)for(const[r,v,d]of[[1,.07,2.4],[2,.04,1.8],[2.4,.035,1.5],[3,.02,1.1],[4.2,.015,.8]])fxO({f:392*r,v,d,g,p:q.p,dl:k*.95,a:.003})},horn(x,y,z){const q=fxPos(x,y,z),g=Math.max(.3,q.g);fxO({f:196,f2:220,type:'sawtooth',v:.04,d:1.1,a:.12,g,p:q.p,vib:5,vd:3});fxO({f:294,f2:330,type:'sawtooth',v:.025,d:1.1,a:.15,g,p:q.p,vib:5,vd:4});fxO({f:196,f2:185,type:'sawtooth',v:.04,d:.9,a:.1,g,p:q.p,dl:1.25,vib:5,vd:3})},draw(x,y,z){const q=fxPos(x,y,z);fxN({t:'highpass',f:2600,f2:7000,v:.09,d:.32,a:.12,g:q.g,p:q.p});fxO({f:2900,v:.025,d:.5,g:q.g,p:q.p,dl:.28});fxO({f:4700,v:.012,d:.4,g:q.g,p:q.p,dl:.28})},xbow(x,y,z){const q=fxPos(x,y,z);fxO({f:130,f2:70,type:'triangle',v:.2,d:.14,g:q.g,p:q.p});fxN({t:'bandpass',f:1600,q:1.5,v:.12,d:.06,g:q.g,p:q.p});fxN({t:'highpass',f:3000,v:.05,d:.04,g:q.g,p:q.p})},boltBy(){fxN({t:'bandpass',f:3800,f2:1300,q:2,v:.12,d:.18,a:.06})},thunk(x,y,z){const q=fxPos(x,y,z);fxN({t:'lowpass',f:900,v:.18,d:.06,g:q.g,p:q.p});fxO({f:170,f2:90,type:'triangle',v:.12,d:.08,g:q.g,p:q.p})},chains(){for(let i=0;i<9;i++){const dl=i*.045+Math.random()*.03;fxN({t:'highpass',f:3500+Math.random()*2500,v:.06,d:.05,dl});fxO({f:900+Math.random()*1400,v:.02,d:.12,dl})}fxO({f:420,f2:300,type:'triangle',v:.12,d:.25,dl:.45});fxN({t:'lowpass',f:800,v:.12,d:.12,dl:.45})},coins(){for(let i=0;i<7;i++){const dl=i*.06+Math.random()*.04,f=2400+Math.random()*2200;fxO({f,v:.035,d:.16,dl});fxO({f:f*2.7,v:.012,d:.1,dl});fxN({t:'highpass',f:6000,v:.02,d:.02,dl})}},door(){fxO({f:85,f2:60,type:'triangle',v:.22,d:.35});fxN({t:'lowpass',f:500,v:.16,d:.2});fxO({f:560,f2:520,v:.04,d:.8,dl:.05})},chop(x,y,z,hard){const q=fxPos(x,y,z);fxO({f:340,f2:170,type:'triangle',v:.2,d:.05,g:q.g,p:q.p});fxN({t:'bandpass',f:1150,q:2,v:.18,d:.07,g:q.g,p:q.p});fxO({f:120,f2:80,v:.16*(hard||1),d:.09,g:q.g,p:q.p});fxN({t:'highpass',f:2800,v:.05,d:.12,a:.02,g:q.g,p:q.p,dl:.03})},rustle(x,y,z,v){const q=fxPos(x,y,z);fxN({t:'highpass',f:2600,v:(v||.06),d:.5,a:.08,g:q.g,p:q.p});fxN({t:'bandpass',f:5200,q:.6,v:(v||.06)*.6,d:.35,a:.05,g:q.g,p:q.p,dl:.08})},creak(x,y,z){const q=fxPos(x,y,z),g=Math.max(.3,q.g);fxO({f:72,f2:118,type:'sawtooth',v:.06,d:1.3,a:.25,g,p:q.p,vib:11,vd:6});fxN({t:'bandpass',f:520,q:5,v:.05,d:1.2,a:.3,g,p:q.p});for(let i=0;i<4;i++)fxN({t:'highpass',f:1800,v:.08,d:.03,g,p:q.p,dl:.25+i*.27+Math.random()*.1})},crash(x,y,z,big){const q=fxPos(x,y,z),g=Math.max(.35,q.g);fxN({t:'lowpass',f:900,f2:180,v:.35*(big?1.2:1),d:1.5,a:.01,g,p:q.p});fxO({f:48,f2:30,v:.35,d:1,g,p:q.p});fxN({t:'highpass',f:3000,v:.12,d:1.3,a:.04,g,p:q.p});for(let i=0;i<5;i++)fxN({t:'highpass',f:1600,v:.12,d:.04,g,p:q.p,dl:.03+i*.11+Math.random()*.08})},dig(){fxN({t:'lowpass',f:900,f2:300,v:.12,d:.22,a:.04});fxN({t:'lowpass',f:800,f2:280,v:.1,d:.2,a:.04,dl:.26})},pat(){fxO({f:140,f2:90,v:.14,d:.08});fxN({t:'lowpass',f:500,v:.1,d:.06});fxO({f:130,f2:85,v:.12,d:.08,dl:.16});fxN({t:'lowpass',f:500,v:.08,d:.06,dl:.16})},pop(x,y,z){const q=fxPos(x,y,z);fxO({f:480,f2:720,v:.06,d:.07,g:q.g,p:q.p});fxN({t:'highpass',f:3000,v:.03,d:.15,a:.02,g:q.g,p:q.p})}};{const w=()=>!!(typeof cbWeapon==='function'&&cbWeapon());CBS.swish=heavy=>{SFX.whoosh(heavy,w());if(heavy&&Math.random()<.8)SFX.grunt(null)};CBS.punch=()=>{if(performance.now()-FX.imp<60)return;SFX.impact('body','fists')};CBS.slash=()=>{if(performance.now()-FX.imp<60)return;SFX.impact('slash','blade')};CBS.blunt=()=>{if(performance.now()-FX.imp<60)return;SFX.impact('body','blunt')};CBS.clang=()=>SFX.clang();CBS.perfect=()=>SFX.parry();CBS.grunt=()=>SFX.grunt(null);const _ko=CBS.ko;CBS.ko=()=>{_ko();};const _ms=CBS.master;CBS.master=()=>{_ms();SFX.impact('heavy','heavy')}}
{const _h=sfx.hurt;sfx.hurt=function(){if(!fxOK())return _h();SFX.impact('body','fists');SFX.pain(null,.5,'chest');caption('[thud] You were hit')}}
{const _cr=cbReact;cbReact=function(e,F,K,zone,o){const r=_cr(e,F,K,zone,o);try{if(e&&!e.dead){const w=typeof cbWeapon==='function'?cbWeapon():null;const t=w&&w.tool.type;const cls=!w?'fists':t==='mace'||t==='pick'?'blunt':t==='axe'?'heavy':'blade';const k=e.hitKind||(zone==='head'?'head':'body');SFX.impact(k,cls,e.x,e.y+1.4,e.z);const sev=clamp((K||1)/2.2,0,1);if(Math.random()<.85)SFX.pain(e,sev+(cls!=='fists'?.25:0),zone==='gut'&&cls==='fists'?'gut':k==='stab'?'stab':zone,e.x,e.y+1.6,e.z)}}catch(_){}return r}}
function fxTick(dt){if(!fxOK()||!running||inMenu)return;const now=performance.now();for(const e of ents){if(e.dead||e.hidden)continue;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>900)continue;const down=(e.knT>0)||(e.brawl&&e.brawl.ko>0)||(e._dyT!==undefined)||(e.cop&&e.cop.ko>0);if(down&&!e._fxD){e._fxD=1;e._fxAt=now+(e._dyT!==undefined?Math.max(0,e._dyT-.28)*1000:420);if(e._dyT!==undefined)SFX.death(e,e.x,e.y+1.5,e.z);else if(e.brawl&&e.brawl.ko>0||e.cop&&e.cop.ko>0)SFX.ko(e,e.x,e.y+1.5,e.z)}
if(down&&e._fxAt&&now>=e._fxAt){e._fxAt=0;SFX.fall(e.x,e.y+.2,e.z,true)}
if(!down&&e._fxD){e._fxD=0;e._fxAt=0}
const winding=(e.brawl&&e.brawl.st==='wind')||((e.type==='husk'||e.type==='wanderer')&&(e.wind||0)>.05)||(e.cop&&e.cop.swingT>0);if(winding&&!e._fxW){e._fxW=1;if(Math.random()<.75)SFX.grunt(e,e.x,e.y+1.6,e.z)}else if(!winding&&e._fxW){e._fxW=0;SFX.whoosh(e.cop||(e.brawl&&e.brawl.heavy),!!e.cop,fxPos(e.x,e.y,e.z).p)}}
if(CB.choke){FX.chokeT-=dt;if(FX.chokeT<=0){FX.chokeT=.5+Math.random()*.35;const e=CB.choke.e;SFX.gasp(e,Math.min(1,CB.choke.t/CB.choke.need),e.x,e.y+1.6,e.z)}}else FX.chokeT=0;fxMusic(dt)}
function fxMusic(dt){const D=FX.drum;const st=typeof LAW!=='undefined'?LAW.st:'none';const want=S.music===false?0:st==='wanted'?1:st==='search'||st==='invest'?.55:0;if(!D.drone&&want>0){try{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=55;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=240;const g=AC.createGain();g.gain.value=0;o.connect(f);f.connect(g);g.connect(master);o.start();D.drone=o;D.dg=g}catch(_){}}
if(D.dg)D.dg.gain.setTargetAtTime(want*.022,AC.currentTime,.8);if(want<=0){D.next=0;return}
const t=AC.currentTime;if(!D.next||D.next<t)D.next=t+.05;const step=60/(want>=1?112:84)/4;while(D.next<t+.2){const i=D.step%16,dl=D.next-t;const P1=[1,0,0,1,0,0,1,0,1,0,0,1,0,1,0,0],P2=[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0];if(P1[i])fxO({f:i===0?92:78,f2:46,v:.13*want,d:.28,dl});if(P2[i])fxN({t:'bandpass',f:260,q:1.4,v:.12*want,d:.12,dl});if(want>=1&&i%2===1)fxN({t:'highpass',f:6000,v:.018,d:.03,dl});D.step++;D.next+=step}}
{const _mn=muNote;muNote=function(deg,when,vol,pan){const st=typeof LAW!=='undefined'?LAW.st:'none';return _mn(deg,when,vol*(st==='wanted'?.2:st!=='none'?.5:1),pan)}}

/* ===================== THE LAW (v24): Red Dead Redemption 2's witnesses, wanted level and bounties =====================
   How it runs, step by step, the way Red Dead 2 does it:
   1. A crime only counts if someone sees it (they need a clear line of sight; at night or crouched they see less).
   2. A witness shouts, points at you, then runs to the watch (the constable desk, a watch post, or the hearthstone).
      An eye floats over their head: white if they did not see your face (hood up), red if they know you.
      Catch them in time: L2 to focus, then Square to bribe, Triangle to intimidate, or Circle to fight them.
      Knock them out and they keep quiet. Kill them and anyone else who sees it reports a murder.
   3. If they reach the watch: CRIME REPORTED. The bell rings, the horn sounds and the reeve's men come out of the
      watch house with swords and crossbows (any constables and guards in town join them). They search the scene.
   4. If they find you: WANTED. For small crimes they order your hands up. Holster your weapon (L1) and press
      L2 + Triangle to surrender: you are taken to the stocks for the night and the bounty is cleared.
      Run, draw on them or hit them and it becomes WANTED DEAD OR ALIVE: they attack on sight.
   5. Break line of sight and the meter drains (fast outside the red circle). Empty it and you got away,
      but the bounty stands. Lawmen who know your face will try again later, and after half a day unpaid,
      thief-takers (medieval bounty hunters) come looking for you in the wilds.
   6. Pay the bounty at the constable desk, or serve the night in the stocks. Six crimes in one hour puts
      the town on lockdown: shops shut and the watch is out in force. */
CRIME.brandish={h:-1,b:5,t:'brandishing a weapon'};CRIME.lawassault={h:-8,b:35,t:'assaulting the watch'};CRIME.lawmurder={h:-30,b:200,t:'killing a watchman'};CRIME.resist={h:-4,b:25,t:'resisting arrest'};
const LSEV={brandish:0,brawl:1,theft:1,pickpocket:1,fencing:1,assault:1,robbery:2,resist:2,lawassault:3,murder:3,lawmurder:4};
MOBS.reeve={w:.3,h:1.8,hp:34,speed:2.6,label:"Reeve's man"};MODELS.reeve=MODELS.villager;
const LAW={st:'none',crime:null,zone:null,meter:0,seenT:0,last:null,hostile:false,doa:false,hunt:false,mask:false,idKey:null,offs:[],lock:0,recogCd:0,hands:0,handsT:0,cuff:null,ctx:null,eat:{},vm:null,
  unpaid:null,huntDay:-1,investT:0,brandT:0,bolts:[],scanT:0,ctxT:0,hudT:0,reT:0,resisted:false,skip:0,killedCop:null,wheelItems:false};
const lawOn=()=>!isCreative()&&S.law!=='off';
const lawArmed=()=>lawOn()&&!isCalm()&&S.law!=='gentle';
const LAWL={
  scream:{/* v105 bea: gender-neutral */murder:['Murder! Murder! Fetch the watch!','God help us, they have killed someone!','Murderer! Somebody stop them!'],theft:['Thief! Stop, thief!','Stop that thief!','Thief! I saw you!'],minor:['Help! Ruffian!','I will have the watch on you!','Help! Watch! Watch!']},
  run:['Watch! Watch!','Constable!','Help! The watch!'],tell:['There! That one did it!','I saw it all, I swear it!','Quick, before they get away!'],
  copSaw:['Halt! I saw that!','Stop, in the name of the Crown!','You there! Stay where you are!'],copTold:['Show me where.','Right. Stay here.','Sound the horn!'],
  search:['Where did they go?','Spread out!','Check behind the houses.','They cannot have gone far.'],spot:['There! That is the one!','Over here! I have them!','Halt in the name of the Crown!'],
  arrest:['Hands where I can see them!','Do not move!','You are under arrest!','On your knees! Hands up!'],drop:['Put that blade away!','Drop it! Now!','Sheathe that weapon!'],
  resist:['Resisting, are we? Then we do this the hard way!','Cut them down!','Take them, dead or alive!'],kill:['No quarter!','Cut them down!','For the Crown!'],
  hit:['Argh!','You will hang for that!','Get them!'],lost:['Lost them.','Gone. Keep looking.','They slipped away.'],accept:['Smart choice.','That is it. Easy now.','Wise. Hands behind your back.'],
  recog:['You! There is a price on your head!','I know that face. You are wanted!','Halt! You have a bounty to answer for!'],breakup:/* v105 bea: gender-neutral */['That is enough! Break it up!','Stop this brawling!','Hands off, both of you!'],
  brandish:['Put that away!','Lower your weapon. Now.','You will not wave that blade in my town.'],hunter:['There is a price on your head, friend.','Come quietly. The reward is the same.','The reeve pays well for you.'],
  scared:['I saw nothing! I swear it!','Please! I will not say a word!','Alright! Alright! I saw nothing!'],brave:['You do not frighten me!','The watch will hear of this!','Threaten me, will you?'],
  bribeYes:['Coin talks. I saw nothing.','What crime? I saw no crime.','...Fine. This never happened.'],bribeNo:['Keep your filthy coin!','You cannot buy me!','Bribery too? The watch will love this.'],
  yield:['Stop! I will not tell anyone! I swear it!','Enough! I saw nothing!','Mercy! I will keep quiet!'],
  pThreat:['Keep your mouth shut.','Not a word. Understand?','You saw nothing.'],pBribe:['Here. You saw nothing.','Take this and forget my face.'],surrender:['Alright! I give up.','Easy. I surrender.']};
function lawSay(e,list,urg){if(!list||!list.length)return;const t=list[(Math.random()*list.length)|0];if(e){fightSay105(e,t,2600);SFX.shout(e,t,e.x,e.y+1.6,e.z,urg??1)}else{toast('npcsay','You: "'+t+'"',2200);SFX.shout(null,t,undefined,undefined,undefined,urg??.7)}}
function lawEvent(t){town.lawEvents=town.lawEvents||[];town.lawEvents.push({d:dayCount,t});if(town.lawEvents.length>30)town.lawEvents.shift()}
const isCop=e=>!!(e&&!e.dead&&!e.outlaw&&((e.type==='reeve')||e.cop||(e.type==='villager'&&cbLawman(e))));
const lawCops=()=>ents.filter(e=>!e.dead&&e.cop&&e.cop.st!=='dead');
const lawReporters=()=>ents.filter(e=>e.type==='villager'&&!e.dead&&e.v.report&&!e.v.report.done);
function lawLead(){let b=null,bd=1e9;for(const e of lawCops()){if(e.cop.ko>0)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;b=e}}return b}
function outfitKey(){return(law.outfit||'tunic')+(LAW.mask?':hood':'')}
function lawKnown(){return!LAW.mask||LAW.idKey===outfitKey()}
/* ---------- sight ---------- */
function lawLOS(x0,y0,z0,x1,y1,z1){const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);const n=Math.ceil(L/.6);for(let i=1;i<n;i++){const t=i/n;const b=get(Math.floor(x0+dx*t),Math.floor(y0+dy*t),Math.floor(z0+dz*t));if(b&&b!==WATER&&b!==LEAVES&&B[b]&&B[b].solid&&!B[b].bush&&B[b].opq!==false)return false}return true}
function lawSeers(x,z,victim){const out=[];const night=skyDay()<.3;for(const e of ents){if(e.dead||e.hidden||e===victim)continue;if(e.type!=='villager'&&e.type!=='reeve')continue;if(e.outlaw)continue;if(e.v&&e.v.sleeping)continue;if(e.brawl&&e.brawl.ko>0||e.knT>0||e._dyT!==undefined||e.cop&&e.cop.ko>0)continue;
    const cop=isCop(e);const R=(cop?22:14)*(night?(wardLaw('curfew',x,z)?.8:.55):1)*(CB.crouch?.65:1);const d=Math.hypot(e.x-x,e.z-z);if(d>R)continue;if(d>2.5&&!lawLOS(e.x,e.y+1.6,e.z,P.x,P.y+1.2,P.z))continue;out.push(e)}
  out.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));return out}
/* ---------- where the watch lives ---------- */
function lawPost(from){let best=null,bd=1e9;for(const p of props){if(p.tid!=='constable'&&p.tid!=='watch')continue;const d=Math.hypot(p.cx-from.x,p.cz-from.z);if(d<bd){bd=d;best=p}}
  if(best)return{x:best.cx,z:best.cz,y:best.y||groundY(Math.floor(best.cx),Math.floor(best.cz))+1,id:best.id};
  if(town.hall)return{x:town.hall.cx+2,z:town.hall.cz+2,y:town.hall.y+1,id:'hall'};
  if(net.gate){const n=net.nodes.find(q=>q.id===net.gate.node);if(n)return{x:n.x,z:n.z,y:groundY(Math.floor(n.x),Math.floor(n.z))+1,id:'gate'}}
  return{x:clamp(from.x+30,4,SX-5),z:from.z,y:from.y,id:'far'}}
function lawOpenSpot(x,z){for(const r of[1.6,2.6,3.6,5,7,9])for(let k=0;k<8;k++){const a=k/8*6.283+r;const X=Math.floor(x+Math.cos(a)*r),Z=Math.floor(z+Math.sin(a)*r);if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const g=groundY(X,Z);if(g<SEA)continue;if(get(X,g+1,Z)||get(X,g+2,Z))continue;return[X+.5,Z+.5,g+1.05]}return[x,z,groundY(Math.floor(x),Math.floor(z))+1.05]}
/* ---------- crimes: who saw, who runs ---------- */
function crime(kind,x,z,victim){try{const c=CRIME[kind];crimeMark(x,z,c&&c.h?Math.min(3,Math.abs(c.h)/6+.6):1)}catch(_){}if(LAW.skip>0)return;
  if(kind==='murder'&&LAW.killedCop){kind='lawmurder';LAW.killedCop=null}
  try{if(victim&&victim.v&&kind!=='robbery')bumpFeel(victim,'anger',40,kind==='murder'?'attack':'theft')}catch(_){}
  const c=CRIME[kind]||{h:-3,b:10,t:kind};const now=gtime();LAW.offs.push(now);LAW.offs=LAW.offs.filter(t=>now-t<1/24);
  const W=lawSeers(x,z,victim);if(victim&&victim.type==='villager'&&!victim.dead&&victim._dyT===undefined&&!victim.brawl&&!victim.v.sleeping&&!(victim.knT>0))W.unshift(victim);
  for(const w of W){try{if(w.v)bumpFeel(w,'fear',/murder|assault|kill/.test(kind)?45:12,'saw')}catch(_){}}
  lawEvent105(kind,x,z,victim,W);
  if(!W.length){toast('crime','Nobody saw that.',2200);return}
  const trustedLook=standing(groupOf(W[0]))>=60||standing('settlers')>=60;
  if(trustedLook&&(kind==='theft'||kind==='pickpocket')&&Math.random()<.3&&!isCop(W[0])){toast('crime',W[0].v.name+' saw, but decided you must have had a good reason.',3000);return}
  crimeStanding103(kind,W,victim,x,z);
  try{if(typeof lawResponse==='function')lawResponse({kind,x,z,victim:typeof hookId102==='function'?hookId102(victim):null,witnesses:(W||[]).map(w=>typeof hookId102==='function'?hookId102(w):null),lawOn:typeof lawOn==='function'&&lawOn()})}catch(_){}
  if(!lawOn()){toast('crime',"The Crown's watch does not act, but people still saw that.",2800);return}
  if(LAW.offs.length>=6&&now>LAW.lock){LAW.lock=now+.25;crier(town.name+' is on lockdown. Shops are shut and the watch walks every street.');toast('lock','LOCKDOWN: too much trouble in one hour. Shops are shut and the watch is out in force for six hours.',5200)}
  const cop=W.find(isCop);const sev=LSEV[kind]??1;
  if(wardLaw('peace',x,z)&&sev<=1&&!cop){for(const w of W)if(w!==victim&&w.type==='villager'&&Math.random()<.6)cbFlee(w,6,'fight');toast('crime','The colony\'s peace holds in this ward: nobody runs to the watch over '+c.t+'.',3200);return}
  if(cop){lawSay(cop,LAWL.copSaw);lawKnownCrime(kind,x,z,cop);return}
  let rep=0;const max=W.length>=3&&sev>=2?2:1;const nohue=wardLaw('nohue',x,z);
  for(const w of W){if(w.type!=='villager'||w.v.report)continue;const age=w.v.age??30;
    if(rep<max&&age>=14){if(sev<=1&&w===victim&&(hasT(w,'hotheaded')||hasT(w,'brave'))&&age<60&&Math.random()<.55){cbBrawl(w,'them');continue}if(nohue&&Math.random()<.6){cbFlee(w,6,'fight');continue}lawWitness(w,kind,x,z);rep++}
    else if(w!==victim){if(Math.random()<.7)cbFlee(w,7+Math.random()*4,'fight');if(Math.random()<.35)setTimeout(()=>{if(!lawVoiced105(kind))lawSay(w,LAWL.scream[screamPool105(kind)],.8)},300+Math.random()*500)}}
  if(!rep)toast('crime','Someone saw that, but nobody is running to the watch.',2400)}
function lawWitness(w,kind,x,z){const v=w.v;const post=lawPost(w);const known=lawKnown();
  v.report={kind,known,t:0,x,z,tries:0,d0:Math.max(6,Math.hypot(post.x-w.x,post.z-w.z)),px:post.x,pz:post.z,py:post.y,post:post.id,bribed:0,prog:0};v.cur='report';v.phase=0;v.gk=null;v.path=null;w.flee=null;w.brawl=null;
  if(!lawVoiced105(kind))lawSay(w,LAWL.scream[screamPool105(kind)]);
  if(LAW.st==='none')LAW.st='witness';LAW.crime={kind,x,z,known};
  toast('witness',w.v.name+' saw you'+(known?'':' but not your face')+' and is running to the watch. Stop them in time: '+(PAD.on?'hold '+bn(6)+', then '+bn(2)+' bribe, '+bn(3)+' intimidate or '+bn(1)+' fight.':'bribe them, scare them, or fight them.'),5200)}
/* a watchman saw it with their own eyes: no running needed */
function lawBMul(x,z){return(wardLaw('peace',x,z)?.5:1)*(wardLaw('jury',x,z)?.75:1)}
function lawKnownCrime(kind,x,z,cop){const c=CRIME[kind]||{b:10,t:kind};town.bounty=(town.bounty||0)+Math.round(c.b*lawBMul(x,z));LAW.idKey=outfitKey();if(LAW.unpaid==null)LAW.unpaid=gtime();
  lawEvent('The watch saw '+c.t+'. Bounty now '+Math.round(town.bounty)+'.');crier('Wanted, for '+c.t+'. A reward of '+Math.round(town.bounty)+' coins.');LAW.crime={kind,x,z,known:true};
  if(!lawArmed()){toast('bounty','A watchman saw that. Bounty: '+Math.round(town.bounty)+' coins. Pay it at the constable desk.',4000);return}
  const sev=LSEV[kind]??1;if(kind==='lawmurder'||kind==='lawassault')LAW.doa=true;if(cop&&!cop.cop&&cop.type==='villager')copEnlist(cop,'sword');
  lawWanted(sev>=3||LAW.doa);lawDispatch(sev,lawPost(cop||{x,z,y:P.y}),{x,z})}
/* the witness reached the watch */
function lawReported(w,cop){const r=w.v.report;w.v.report=null;w.v.cur=null;w.lawPose=null;const c=CRIME[r.kind]||{b:10,t:r.kind};
  if(cop)lawSay(cop,LAWL.copTold);else lawSay(w,LAWL.tell);const post=lawPost(w);SFX.bell(post.x,post.y+3,post.z,5);
  if(r.known){town.bounty=(town.bounty||0)+Math.round(c.b*lawBMul(r.x,r.z));lawEvent(w.v.name+' reported '+c.t+'. Bounty now '+Math.round(town.bounty)+'.');crier('Wanted, for '+c.t+'. A reward of '+Math.round(town.bounty)+' coins.');if(LAW.unpaid==null)LAW.unpaid=gtime();LAW.idKey=outfitKey()}
  else lawEvent(w.v.name+' reported '+c.t+' by someone in a hood.');
  addRenown(-c.b/8);LAW.crime={kind:r.kind,x:r.x,z:r.z,known:r.known};
  if(!lawArmed()){toast('bounty','Crime reported.'+(r.known?' Bounty: '+Math.round(town.bounty)+' coins. Pay it at the constable desk.':' They did not see your face.'),4200);if(LAW.st==='witness'&&!lawReporters().length)LAW.st='none';return}
  if(LAW.st!=='wanted'){LAW.st='invest';LAW.investT=0;LAW.zone={x:r.x,z:r.z,r:26};LAW.meter=1}
  cbMsg('Crime reported','bad');toast('bounty','CRIME REPORTED. '+(r.known?'You were recognised. Bounty: '+Math.round(town.bounty)+' coins.':'Unknown suspect. The watch is coming to look.'),4200);
  lawDispatch(LSEV[r.kind]??1,post,{x:r.x,z:r.z})}
/* ---------- the watch turns out ---------- */
const COP_NAMES=['Hal','Odo','Wat','Giles','Ralf','Hugh','Simkin','Piers','Roger','Walter','Alan','Geoffrey','Maud','Joan','Osbert','Hamo'];
function copEnlist(e,role){e.cop={st:'dispatch',role:role||'sword',goal:{x:P.x,z:P.z},t:0,cd:1,koHp:60,sayT:1+Math.random()*2,seeT:0,sees:false,home:{x:e.x,z:e.z}};e.lawArm=e.cop.role;SFX.draw(e.x,e.y+1.4,e.z)}
function spawnCop(x,z,role,o){const[sx,sz,sy]=lawOpenSpot(x,z);const e=spawnMob('reeve',sx,sy,sz);const hunter=!!(o&&o.hunter);const nm=COP_NAMES[(Math.random()*COP_NAMES.length)|0];
  e.v={name:(hunter?'Thief-taker ':role==='xbow'?'Bowman ':'Watchman ')+nm,age:24+((Math.random()*26)|0),sex:/Maud|Joan/.test(nm)?'f':'m',job:{k:'constable'},chatT:0};
  const dn=dnaOf(e);const kit=hunter?{top:'tunic',topC:1,cloak:true,head:'hood',headC:1,accC:1,apron:false}:{top:'tunic',topC:11,cloak:true,accC:4,head:'cap',headC:11,apron:false};for(const k of Object.keys(dn.out))dn.out[k]=Object.assign({},dn.out[k],kit);dn._v=(dn._v||0)+1;
  e.tint=hunter?[.2,.18,.16]:[.22,.27,.45];e.hatc=e.tint;e.hp=e.def.hp*(role==='xbow'?.85:1)*(hunter?1.15:1);
  e.cop={st:'dispatch',role,goal:o&&o.goal||{x:P.x,z:P.z},t:0,cd:1+Math.random(),koHp:60,hunter,sayT:1+Math.random()*2,seeT:0,sees:false,home:{x:sx,z:sz},spawned:1};e.lawArm=role;e.cg=(Math.random()*4)|0;e.cst=100;
  SFX.draw(sx,sy+1.4,sz);return e}
function lawDispatch(sev,post,at){const cur=lawCops();const want=Math.min(LAW.doa?7:5,[1,2,2,3,4][clamp(sev|0,0,4)]+(gtime()<LAW.lock?2:0));let need=want-cur.length;if(need<=0)return;
  for(const e of lawmen()){if(need<=0)break;if(e.cop||e.v.sleeping||e.hidden||e.dead||e.brawl||Math.hypot(e.x-at.x,e.z-at.z)>70)continue;copEnlist(e,'sword');e.cop.goal={x:at.x,z:at.z};need--}
  let k=0;while(need>0&&k<6){spawnCop(post.x,post.z,k%3===2?'xbow':'sword',{goal:{x:at.x+(Math.random()-.5)*6,z:at.z+(Math.random()-.5)*6}});need--;k++}
  if(k)SFX.horn(post.x,post.y+2,post.z)}
function lawWanted(hostile){LAW.st='wanted';LAW.meter=1;LAW.seenT=0;LAW.hostile=!!(hostile||LAW.doa);LAW.last={x:P.x,z:P.z};LAW.zone={x:P.x,z:P.z,r:30};LAW.reT=0;
  cbMsg(LAW.hostile?'WANTED DEAD OR ALIVE':'WANTED','bad');if(PAD.on)rumble(.4,.6,180);for(const o of lawCops()){if(o.cop.st==='cuff')continue;o.cop.st=LAW.hostile?'attack':'arrest';o.cop.t=0}}
function lawEscalate(why){if(LAW.hostile&&why==='resist')return;const lead=lawLead();if(why==='resist'&&!LAW.resisted){LAW.resisted=true;town.bounty=(town.bounty||0)+CRIME.resist.b;addStandings({settlers:CRIME.resist.h,crown:CRIME.resist.h},CRIME.resist.t,{public:true});lawEvent('Resisted arrest. Bounty now '+Math.round(town.bounty)+'.')}
  if(lead)lawSay(lead,LAWL.resist);LAW.doa=true;lawWanted(true);lawDispatch(3,lawPost(lead||P),{x:P.x,z:P.z})}
function lawEnd(why){const was=LAW.st;LAW.st='none';LAW.hostile=false;LAW.hunt=false;LAW.zone=null;LAW.resisted=false;LAW.recogCd=90;for(const o of lawCops())if(o.cop.st!=='cuff')o.cop.st='return';
  if(why==='lost'){cbMsg('You lost them','good');toast('bounty','You lost the watch.'+(town.bounty>0?' Your bounty of '+Math.round(town.bounty)+' coins still stands.':''),4200)}
  else if(why==='gave')toast('bounty','The watch gave up looking.',3000)}
function lawClear(all){for(const e of ents){if(e.cop){if(e.type==='reeve')e.dead=true;else{e.cop=null;e.lawArm=null;e.lawPose=null}}if(e.v&&e.v.report&&all){e.v.report=null;e.v.cur=null}}
  LAW.st='none';LAW.hostile=false;LAW.hunt=false;LAW.zone=null;LAW.cuff=null;LAW.hands=0;LAW.bolts.length=0;LAW.resisted=false;LAW.ctx=null;LAW.vm=null;if(all){LAW.doa=false;LAW.unpaid=null;LAW.idKey=null;LAW.lock=0;LAW.offs=[]}}
/* ---------- the witness on the run ---------- */
function witnessBrain(e,dt){const v=e.v,r=v.report;if(bmOn){e.dirx=e.dirz=0;return true}r.t+=dt;
  if(r.hold>0){r.hold-=dt;e.dirx=e.dirz=0;faceTo(e,P.x-e.x,P.z-e.z,9,dt);if(r.hold<=0&&r.after){const f=r.after;r.after=null;f()}return true}
  if(r.t<.85){e.lawPose={st:'point'};faceTo(e,P.x-e.x,P.z-e.z,10,dt);e.dirx=e.dirz=0;return true}
  const dp=Math.hypot(r.px-e.x,r.pz-e.z);r.prog=clamp(1-dp/r.d0,0,1);
  let cop=null;for(const o of ents){if(o!==e&&isCop(o)&&!(o.v&&o.v.sleeping)&&!(o.cop&&o.cop.ko>0)&&Math.hypot(o.x-e.x,o.z-e.z)<4.5){cop=o;break}}
  if(dp<3||cop||r.t>(r.post==='far'?14:50)){r.tell=(r.tell||0)+dt;r.prog=1;e.dirx=e.dirz=0;e.lawPose={st:'point'};const tx=cop?cop.x:r.x,tz=cop?cop.z:r.z;faceTo(e,tx-e.x,tz-e.z,8,dt);if(r.tell>1.4)lawReported(e,cop);return true}
  e.lawPose=null;v.act='Running to tell the watch';
  if(r.post==='far')steer(e,r.px,r.pz,e.def.speed*1.5*(r.boost||1),dt);else goTo(e,'report',()=>({goal:nearGoal(r.px,r.pz,r.py,2.5),gx:Math.floor(r.px),gy:r.py,gz:Math.floor(r.pz)}),dt*1.6*(r.boost||1));
  if(Math.random()<dt*.12)lawSay(e,LAWL.run,.6);return true}
lawBrain=function(e,dt){const v=e.v;if(e.cop)return copAI(e,dt);if(v.report&&!v.report.done)return witnessBrain(e,dt);
  if(town.bounty>=40&&!cbLawman(e)&&!v.sleeping&&!bmOn){const d=Math.hypot(P.x-e.x,P.z-e.z);if(d<6){v.act='Keeping away from you';steer(e,e.x-(P.x-e.x)*2,e.z-(P.z-e.z)*2,e.def.speed*1.2,dt);return true}}
  return false};
function lawAfterStop(){if(!lawReporters().length&&LAW.st==='witness'){LAW.st='none';toast('witness','The witness will keep quiet.',2400)}}
function lawBribeCost(e){const r=e.v.report;const c=CRIME[r.kind]||{b:10};return svcPrice(6+Math.round(c.b/3))}
function lawBribe(e){const r=e&&e.v&&e.v.report;if(!r||r.hold>0||r.done)return;const n=lawBribeCost(e);if(!isCreative()&&law.purse<n){toast('purse','You need '+n+' coins to bribe '+e.v.name+'. You have '+law.purse+'.',2400);return}
  LAW.vm={k:'coin',t:0,d:1.15};SFX.coins();r.hold=1.25;e.lawPose={st:'take'};lawSay(null,LAWL.pBribe,.5);
  const ch=clamp(.62+(hasT(e,'greedy')?.3:0)-(hasT(e,'pious')?.25:0)-(hasT(e,'kind')?.08:0)+friendOf(e)/150-(r.bribed?.4:0)-((LSEV[r.kind]??1)>=3?.15:0),.08,.97);
  r.after=()=>{if(Math.random()<ch){pay(n);r.done=1;e.v.report=null;e.v.cur=null;e.lawPose={st:'take'};e.lawPoseT=.8;addStandings({[groupOf(e)]:-1,settlers:-1,crown:-1},'bribing a witness',{witnesses:[e]});lawSay(e,LAWL.bribeYes,.4);cbMsg('Bribed','good');lawAfterStop()}
    else{r.bribed=1;e.lawPose=null;lawSay(e,LAWL.bribeNo);r.boost=1.2}}}
function lawIntimidate(e){const r=e&&e.v&&e.v.report;if(!r||r.hold>0||r.done)return;if(r.tries>=2){cbMsg(e.v.name+' will not listen to threats now','bad');return}
  LAW.vm={k:'threat',t:0,d:.75};lawSay(null,LAWL.pThreat,.9);r.tries++;const armed=!!(cbWeapon()||cbBow());
  const ch=clamp(.42+(armed?.25:0)+(standing('settlers')<0?.1:0)+(skill('martial')||0)*.03+(hasT(e,'timid')?.25:0)-(hasT(e,'brave')?.3:0)-(hasT(e,'hotheaded')?.15:0)+(e.v.beaten===dayCount?.3:0)-(r.tries-1)*.2,.06,.94);
  r.hold=.85;e.lawPose={st:'cower'};
  r.after=()=>{if(Math.random()<ch){r.done=1;e.v.report=null;e.v.cur=null;e.v.scared=dayCount;addStandings({[groupOf(e)]:-2,settlers:-1,crown:-1},'threatening a witness',{witnesses:[e]});lawSay(e,LAWL.scared,.9);e.lawPose={st:'cower'};e.lawPoseT=1.5;e.stunT=1.5;cbFlee(e,10,'fight');cbMsg('Scared into silence','good');lawAfterStop()}
    else{lawSay(e,LAWL.brave);e.lawPose=null;r.boost=1.3;if(PAD.on)rumble(.1,.3,60)}}}
/* the warning shot: aim your bow and press up on the D pad (Red Dead's warning shot) */
function lawWarningShot(){if(!cbBow()||!CB.aim)return false;if(!isCreative()){if(!(inv.arrow>0))return false;takeItem('arrow',1)}CB.aim=null;CB.arrows.push({x:camEx,y:camEy+.1,z:camEz,vx:-Math.sin(P.yaw)*4,vy:24,vz:-Math.cos(P.yaw)*4,life:4,stuck:false,dmg:0});CBS.twang();
  for(const e of lawReporters()){if(Math.hypot(e.x-P.x,e.z-P.z)>18)continue;const r=e.v.report;if(Math.random()<.55+(hasT(e,'timid')?.25:0)-(hasT(e,'brave')?.3:0)){r.done=1;e.v.report=null;e.v.cur=null;e.v.scared=dayCount;lawSay(e,LAWL.scared);e.stunT=1.2;e.lawPose={st:'cower'};e.lawPoseT=1.2;cbFlee(e,10,'fight')}else r.boost=1.35}
  for(const e of villagers())if(!e.v.report&&Math.hypot(e.x-P.x,e.z-P.z)<16&&Math.random()<.7)cbFlee(e,8,'fight');addStandings({settlers:-1,crown:-1},'a warning shot',{public:true});lawAfterStop();return true}
/* ---------- surrender and arrest ---------- */
function lawSurrender(){if(LAW.hands>0||LAW.cuff)return;const hunterNear=lawCops().some(o=>o.cop.hunter&&Math.hypot(o.x-P.x,o.z-P.z)<14);
  if(LAW.hostile&&!hunterNear){cbMsg('Too late to surrender. They want you dead','bad');return}
  if((cbWeapon()||cbBow())&&!CB.holster){if(PAD.on){toast('surr','Holster your weapon first: tap '+bn(12)+', then '+bn(6)+' + '+bn(3)+'.',2600);return}CB.holster=true;toast('hol','You put your weapon away.',1200)}
  LAW.hands=.001;LAW.handsT=0;CB.lock=null;CB.block=false;CB.aim=null;lawSay(null,LAWL.surrender,.6);const lead=lawLead();if(lead){lead.cop.st='cuff';lawSay(lead,LAWL.accept)}}
function lawHandsDown(){LAW.hands=0;LAW.handsT=0;for(const o of lawCops())if(o.cop.st==='cuff')o.cop.st='arrest';toast('surr','You lowered your hands.',1500)}
function lawArrest(cop){if(LAW.cuff)return;LAW.cuff={t:0,e:cop};SFX.chains();cbMsg('Arrested','bad')}
{const _gj=goToJail;goToJail=function(p){SFX.door();const r=_gj(p);setTimeout(()=>{lawClear(true);LAW.recogCd=60},1800);return r}}
{const _cb=clearBounty;clearBounty=function(msg){_cb(msg);LAW.doa=false;LAW.unpaid=null;LAW.idKey=null;if(LAW.st!=='none'&&!LAW.cuff)lawClear(false)}}
{const _bo=blackOut;blackOut=function(){const chased=LAW.st==='wanted'||LAW.st==='search'||lawCops().some(o=>o.cop.st==='attack');_bo();if(chased){const lost=Math.round(law.purse*.1);law.purse-=lost;LAW.recogCd=120;lawClear(false);setTimeout(()=>toast('bo','The watch cut you down. You came to at camp, '+lost+' coins lighter.'+(town.bounty>0?' Your bounty of '+Math.round(town.bounty)+' coins still stands.':''),6000),1200)}}}
/* ---------- a watchman's mind ---------- */
function copAI(e,dt){const c=e.cop;if(!c)return false;c.t+=dt;
  if(c.st==='dead'){e.dirx=e.dirz=0;return true}
  if(e.type==='reeve'&&e.hp<=0&&e._dyT===undefined){copKilled(e);return true}
  if(c.ko>0){c.ko-=dt;e.knT=Math.max(e.knT||0,.4);e.knD=1.7;e.dirx=e.dirz=0;e.lawPose=null;e.wind=0;if(c.ko<=0){e.knT=0;c.st=LAW.st==='none'?'return':LAW.hostile?'attack':'search'}return true}
  const armP=e.lawArm==='xbow'?{st:'aim'}:{st:'sword'};
  if(bmOn||(LAW.cuff&&LAW.cuff.e!==e)){e.dirx=e.dirz=0;if(!bmOn)faceTo(e,P.x-e.x,P.z-e.z,6,dt);e.lawPose=armP;return true}
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;
  c.seeT-=dt;if(c.seeT<=0){c.seeT=.25;const R=(LAW.st==='wanted'?34:22)*(skyDay()<.3?.6:1)*(CB.crouch&&LAW.st!=='wanted'?.7:1);const dot=(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d;c.sees=running&&!IN.on&&d<R&&(d<7||dot>-.15)&&lawLOS(e.x,e.y+1.6,e.z,P.x,P.y+1.2,P.z)}
  if(c.sees)lawSpot(e,d);c.sayT-=dt;c.cd-=dt;
  const face=(r)=>faceTo(e,dx,dz,r||8,dt);
  /* getting unstuck when a wall is in the way */
  c.stT=(c.stT||0)+dt;if(c.stT>1.1){c.stT=0;const mv=Math.hypot(e.x-(c.lx??e.x),e.z-(c.lz??e.z));c.lx=e.x;c.lz=e.z;if(mv<.25&&(e.dirx||e.dirz))c.side=(Math.random()<.5?-1:1)*.9}
  const go=(tx,tz,sp)=>{let X=tx,Z=tz;if(c.side){const ux=tx-e.x,uz=tz-e.z,l=Math.hypot(ux,uz)||1;X=e.x+(ux/l)*.4-(uz/l)*c.side*2;Z=e.z+(uz/l)*.4+(ux/l)*c.side*2;c.side*=Math.pow(.2,dt);if(Math.abs(c.side)<.1)c.side=0}steer(e,X,Z,sp,dt)};
  e.wind=0;
  /* sanctuary: they will not lay hands on you on holy ground */
  if(LAW.sanct&&(c.st==='attack'||c.st==='arrest'||c.st==='cuff')&&d<12){face(8);e.lawPose=armP;if(d<10)steer(e,e.x-dx,e.z-dz,2,dt);else e.dirx=e.dirz=0;if(c.sayT<=0){c.sayT=6;lawSay(e,['They have claimed sanctuary!','Come out of there!','We can wait.'],.7)}return true}
  switch(c.st){
    case'dispatch':{const g=c.goal||{x:P.x,z:P.z};const dg=Math.hypot(g.x-e.x,g.z-e.z);e.lawPose=armP;if(dg>2.5){if(e.type==='villager'&&dg>8)goTo(e,'cop',()=>({goal:nearGoal(g.x,g.z,groundY(Math.floor(g.x),Math.floor(g.z))+1,2.5),gx:Math.floor(g.x),gy:groundY(Math.floor(g.x),Math.floor(g.z))+1,gz:Math.floor(g.z)}),dt*1.5);else go(g.x,g.z,3.7)}else{c.st=LAW.st==='wanted'?(LAW.hostile?'attack':'arrest'):'search';c.wp=null}
      if(c.sayT<=0&&dg>10){c.sayT=6+Math.random()*4;if(Math.random()<.4)lawSay(e,['Make way! The watch!','Out of the way!'],.8)}break}
    case'search':{if(LAW.st==='none'){c.st='return';break}const ctr=LAW.last||LAW.zone||{x:P.x,z:P.z};if(!c.wp||c.wpT<=0||Math.hypot(c.wp.x-e.x,c.wp.z-e.z)<1.5){const a=Math.random()*6.283,r=3+Math.random()*9;c.wp={x:ctr.x+Math.cos(a)*r,z:ctr.z+Math.sin(a)*r};c.wpT=4+Math.random()*3}c.wpT-=dt;
      go(c.wp.x,c.wp.z,2.1);e.lawPose=armP;if(c.sayT<=0){c.sayT=7+Math.random()*5;lawSay(e,LAWL.search,.7)}break}
    case'arrest':{if(LAW.hostile){c.st='attack';break}if(LAW.st==='search'){c.st='search';break}if(LAW.st==='none'&&!c.hunter){c.st='return';break}face(9);const lead=lawLead()===e;
      if(d>8)go(P.x,P.z,3.6);else if(d>3.6)go(P.x,P.z,2.4);else if(d<2.6)steer(e,e.x-dx,e.z-dz,1.6,dt);else{e.dirx=e.dirz=0}
      e.lawPose=e.lawArm==='xbow'?{st:'aim'}:(lead?{st:'halt'}:armP);
      if(lead){if(c.sayT<=0){c.sayT=3.4;lawSay(e,c.hunter?LAWL.hunter:(cbWeapon()||cbBow())&&!CB.holster?LAWL.drop:LAWL.arrest)}
        if((cbWeapon()||cbBow())&&!CB.holster&&d<10){c.drawnT=(c.drawnT||0)+dt;if(c.drawnT>5){lawEscalate('resist');break}}else c.drawnT=Math.max(0,(c.drawnT||0)-dt*.5);
        if(d>10&&P.sprint&&LAW.hands<=0){c.runT=(c.runT||0)+dt;if(c.runT>1.3){lawEscalate('resist');break}}else c.runT=Math.max(0,(c.runT||0)-dt);
        if(c.t>32&&LAW.hands<=0)lawEscalate('resist')}break}
    case'cuff':{face(9);e.lawPose={st:'talk'};if(d>1.4)go(P.x,P.z,2.4);else{e.dirx=e.dirz=0;lawArrest(e)}if(LAW.hands<=0&&!LAW.cuff)c.st='arrest';break}
    case'attack':{if(LAW.st==='search'||LAW.st==='none'&&!c.hunter){c.st=LAW.st==='none'?'return':'search';break}face(10);
      if(e.lawArm==='xbow'){if(c.rel>0){c.rel-=dt;e.lawPose={st:'reload'};e.dirx=e.dirz=0;break}
        if(d<6)steer(e,e.x-dx,e.z-dz,2.4,dt);else if(d>16||!c.sees)go(P.x,P.z,3.2);else{e.dirx=e.dirz=0}
        if(c.sees&&d<26){c.aimT=(c.aimT||0)+dt;e.lawPose={st:'aim'};if(c.aimT>1.25&&c.cd<=0){c.aimT=0;c.cd=.5;c.rel=1.6;copShoot(e)}}else{c.aimT=0;e.lawPose={st:'aim'}}
        if(c.sayT<=0){c.sayT=6+Math.random()*4;lawSay(e,LAWL.kill,.9)}break}
      if(c.swingT>0){c.swingT-=dt;const k=1-c.swingT/c.swingD;e.lawPose={st:'swing',k};e.dirx=e.dirz=0;e.wind=k<.55?k*c.swingD:0;e.cad=c.dir;
        if(!c.hitDone&&k>=.55){c.hitDone=1;if(d<2.6&&(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d>.5){const dmg=c.hunter?12:13;if(!cbDefend(e,dmg,'hit'))cbPlayerHurt(e,dmg,'sword')}}
        if(c.swingT<=0){c.cd=1.0+Math.random()*1.3;e.lawPose=armP}break}
      e.lawPose=armP;if(d>2.05)go(P.x,P.z,d>4?3.5:2.3);else if(d<1.3)steer(e,e.x-dx,e.z-dz,1.5,dt);else{e.dirx=e.dirz=0}
      if(c.cd<=0&&d<2.4&&!e._disarm111&&!(CB.grap&&CB.grap.e===e)){c.swingD=1.05;c.swingT=c.swingD;c.hitDone=0;c.dir=Math.random()<.6?0:Math.random()<.5?1:3}
      if(c.sayT<=0){c.sayT=5+Math.random()*4;lawSay(e,LAWL.kill,.9)}break}
    case'warn':{face(8);e.lawPose={st:'halt'};if(d>4.2)go(P.x,P.z,3);else e.dirx=e.dirz=0;if(c.sayT<=0){c.sayT=4;lawSay(e,c.why==='brandish'?LAWL.brandish:LAWL.breakup)}if(c.t>8)c.st='return';break}
    case'return':{e.lawPose=null;const h=c.home||lawPost(e);go(h.x,h.z,2.1);if(Math.hypot(h.x-e.x,h.z-e.z)<2||d>48){if(e.type==='reeve')e.dead=true;else{e.cop=null;e.lawArm=null}}break}}
  if(e.type==='reeve'&&d>90)e.dead=true;return true}
/* a watchman sees you */
function lawSpot(e,d){if(!lawArmed()||LAW.sanct)return;LAW.seenT=0;LAW.last={x:P.x,z:P.z};const c=e.cop;
  if(LAW.st==='wanted'){LAW.meter=1;if(c.st==='search'||c.st==='dispatch')c.st=LAW.hostile?'attack':'arrest';return}
  if(LAW.st==='search'){LAW.st='wanted';LAW.meter=1;LAW.zone={x:P.x,z:P.z,r:30};lawSay(e,LAWL.spot);cbMsg('Spotted','bad');for(const o of lawCops())if(o.cop.st==='search'||o.cop.st==='dispatch')o.cop.st=LAW.hostile?'attack':'arrest';return}
  if(LAW.st==='invest'){const inZone=LAW.zone&&Math.hypot(P.x-LAW.zone.x,P.z-LAW.zone.z)<LAW.zone.r;
    if(LAW.crime&&LAW.crime.known){if(inZone||d<14){lawSay(e,LAWL.spot);lawWanted((LSEV[LAW.crime.kind]??1)>=3)}return}
    if(!inZone||wardLaw('blind',LAW.crime.x,LAW.crime.z))return;const sus=d<9||(cbWeapon()&&!CB.holster)||P.sprint||(LAW.mask&&d<14);c.susT=(c.susT||0)+(sus?.25:0);
    if(c.susT>2.2){const k=LAW.crime&&LAW.crime.kind||'assault';const cr=CRIME[k]||{b:10,t:k};LAW.crime.known=true;town.bounty=(town.bounty||0)+Math.round(cr.b*lawBMul(LAW.crime.x,LAW.crime.z));LAW.idKey=outfitKey();if(LAW.unpaid==null)LAW.unpaid=gtime();lawEvent('You were identified for '+cr.t+'. Bounty now '+Math.round(town.bounty)+'.');
      cbMsg('Identified','bad');toast('bounty','IDENTIFIED. The watch knows it was you. Bounty: '+Math.round(town.bounty)+' coins.',3800);lawSay(e,LAWL.spot);lawWanted((LSEV[k]??1)>=3)}return}
  if(c.hunter&&LAW.st==='none'){LAW.st='wanted';LAW.hunt=true;LAW.meter=1;LAW.zone={x:P.x,z:P.z,r:30};LAW.hostile=false;lawSay(e,LAWL.hunter);for(const o of lawCops())if(o.cop.hunter)o.cop.st=LAW.doa?'attack':'arrest';LAW.hostile=LAW.doa}}
/* hits on the watch */
function copHurt(e,fists){if(!e.cop){copEnlist(e,'sword')}const was=LAW.doa;
  if(!e.cop.hunter){if(!LAW.doa){LAW.doa=true;town.bounty=(town.bounty||0)+CRIME.lawassault.b;addStandings({settlers:CRIME.lawassault.h,crown:CRIME.lawassault.h},CRIME.lawassault.t,{public:true});LAW.idKey=outfitKey();if(LAW.unpaid==null)LAW.unpaid=gtime();lawEvent('You attacked the watch. Wanted dead or alive. Bounty now '+Math.round(town.bounty)+'.')}
    if(!was||!LAW.hostile||LAW.st!=='wanted'){lawWanted(true);lawDispatch(3,lawPost(e),{x:P.x,z:P.z})}}
  else if(LAW.st!=='wanted'){LAW.st='wanted';LAW.hunt=true;LAW.meter=1;LAW.zone={x:P.x,z:P.z,r:30}}
  if(e.cop.hunter){LAW.hostile=true;for(const o of lawCops())if(o.cop.hunter)o.cop.st='attack'}
  if(fists&&e.type==='reeve'){e.cop.koHp-=(12+(skill('strength')||0)*1.5)*(CB.swing&&CB.swing.heavy?1.6:1);if(e.cop.koHp<=0){e.cop.ko=12;e.cop.koHp=60;e.knT=1.7;cbMsg(e.v.name+' is knocked out','good')}}
  if(Math.random()<.45)lawSay(e,LAWL.hit,.7)}
function copKilled(e){const c=e.cop;c.st='dead';e.lawArm=null;e.lawPose=null;e.bleed=null;e._dyT=.95;e._dyFwd=Math.random()<.45;e._dyFn=()=>{e._dyDone=1;e.corpse=25};
  if(c.hunter){town.bounty=(town.bounty||0)+10;lawEvent('Killed a thief-taker. Bounty now '+Math.round(town.bounty)+'.');return}
  LAW.doa=true;crime('lawmurder',e.x,e.z,null);if(LAW.st!=='wanted'&&LAW.st!=='search'){/* nobody saw: it still brings more of them */}lawDispatch(3,lawPost(e),{x:e.x,z:e.z})}
{const _cr=cbResolve;cbResolve=function(sw){const e=cbTarget(sw.reach);const hp0=e&&e.type==='reeve'?e.hp:null;const t0=e?e.hitT:0;const r=_cr(sw);if(e&&e.type==='reeve'&&e.cop&&!e.dead&&(e.hp<hp0||(e.hitT>0&&e.hitT!==t0))){copHurt(e,sw.cls.cls==='fists'&&!sw.w);if(e.hp<=0&&e._dyT===undefined)copKilled(e)}return r}}
{const _ah=cbArrowHit;cbArrowHit=function(e,a){if(e&&e.type==='reeve'&&e.cop){const h=e.hp;_ah(e,a);if(e.hp<h)copHurt(e,false);if(e.hp<=0&&e._dyT===undefined)copKilled(e);return}return _ah(e,a)}}
{const _pf=cbProf;cbProf=function(e){if(e&&e.type==='reeve')return{wind:.6,block:e.cop&&e.cop.hunter?.35:.5,armor:1};return _pf(e)}}
{const _fo=cbFoe;cbFoe=function(e){return _fo(e)||!!(e&&e.type==='reeve'&&!e.dead&&!e.hidden&&e._dyT===undefined)}}
{const _ho=cbHostile;cbHostile=function(e){if(e&&e.cop&&!e.dead&&e.cop.st==='attack'&&!(e.cop.ko>0))return true;return _ho(e)}}
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:7833). */ const _ai=cbAI;cbAI=function(e,dt){if(e.type==='reeve'){if(e.corpse!==undefined){e.dirx=e.dirz=0;return true}if(_ai(e,dt))return true;copAI(e,dt);return true}return _ai(e,dt)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:7834). */ const _ke=killEnt;killEnt=function(e){if(e&&e.type==='reeve'&&e.cop&&e.cop.st!=='dead'&&!e.dead){copKilled(e);return}return _ke(e)}}
{const _at=attack;attack=function(e){if(e&&e.type==='reeve'){cbStart(cbWeapon()?'slash':'punch');return}return _at(e)}}
/* the old chase code (a lawman walks up and a menu pops) stays quiet now; this module runs the law */
{const _lt=lawTick;lawTick=function(dt){const b=town.bounty;law.wanted=0;law.hue=0;town.bounty=0;try{_lt(dt)}finally{town.bounty=b;law.wanted=LAW.st==='wanted'||LAW.st==='search'?60:0;law.hue=0}}}
/* fist fights: whoever throws the first punch commits the assault (Red Dead) */
{const _bw=cbBrawl;cbBrawl=function(e,who){const r=_bw(e,who);if(e&&e.brawl&&!e.brawl.who)e.brawl.who=who;return r}}
{const _pu=punch;punch=function(e){if(isCop(e)&&e.type==='villager'){copHurt(e,true);LAW.skip++;try{return _pu(e)}finally{LAW.skip--}}
  if(e.v&&e.v.report){e.v.beaten=dayCount;if(Math.random()<.35){e.v.report=null;e.v.cur=null;e.v.scared=dayCount;lawSay(e,LAWL.yield);if(e.brawl)cbEndBrawl(e);e.stunT=1.4;e.lawPose={st:'cower'};e.lawPoseT=1.4;cbMsg('Beaten into silence','good');lawAfterStop()}}
  if(e.brawl&&e.brawl.who==='them'){LAW.skip++;try{return _pu(e)}finally{LAW.skip--}}return _pu(e)}}
{const _st=strike;strike=function(e){if(isCop(e)&&e.type==='villager'){copHurt(e,false);LAW.skip++;try{return _st(e)}finally{LAW.skip--}}return _st(e)}}
{const _mu=murder;murder=function(e){if(isCop(e))LAW.killedCop=e;const r=_mu(e);LAW.killedCop=null;return r}}
{const _ko=cbKO;cbKO=function(e){const r=_ko(e);if(e.v&&e.v.report){e.v.report=null;e.v.cur=null;e.v.beaten=dayCount;cbMsg('Beaten into silence','good');lawAfterStop()}return r}}
/* ---------- crossbow bolts ---------- */
function copShoot(e){const d=Math.hypot(P.x-e.x,P.z-e.z);const lead=d/34;const tx=P.x+(P.vx||0)*lead,tz=P.z+(P.vz||0)*lead,ty=P.y+1.25;const sx=e.x-Math.sin(e.yaw)*.4,sy=e.y+1.5,sz=e.z-Math.cos(e.yaw)*.4;
  const spread=.02+d*.0035+(Math.hypot(P.vx||0,P.vz||0)>3?.05:0)+(CB.crouch?.01:0);let dx=tx-sx,dy=ty-sy,dz=tz-sz;const L=Math.hypot(dx,dy,dz)||1;dx=dx/L+(Math.random()-.5)*spread*2;dy=dy/L+(Math.random()-.5)*spread+d*.004;dz=dz/L+(Math.random()-.5)*spread*2;
  LAW.bolts.push({x:sx,y:sy,z:sz,vx:dx*36,vy:dy*36,vz:dz*36,life:2.5,by:e,near:false,stuck:false});SFX.xbow(sx,sy,sz)}
function boltTick(dt){for(const b of LAW.bolts){b.life-=dt;if(b.stuck)continue;const n=3;for(let i=0;i<n;i++){b.vy-=9.8*dt/n;b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;b.z+=b.vz*dt/n;const dp=Math.hypot(b.x-P.x,b.z-P.z);if(!b.near&&dp<2.4){b.near=true;SFX.boltBy()}
    if(dp<.42&&b.y>P.y&&b.y<P.y+1.85){b.life=0;if(CB.dodge&&CB.dodge.t<.34){cbMsg('Dodged','good');break}if(CB.block&&CB.breakT<=0&&cbWeapon()&&cbFacing(b.by)>.3){SFX.clang();cbMsg('Bolt deflected','good');break}damagePlayer(b.y>P.y+1.5?24:16,'Crossbow bolt',b.x-b.vx*.05,b.z-b.vz*.05);cbKick((Math.random()<.5?-1:1)*.05,.05);if(PAD.on)rumble(.6,.4,140);break}
    if(solidAt(Math.floor(b.x),Math.floor(b.y),Math.floor(b.z))){b.stuck=true;b.life=6;SFX.thunk(b.x,b.y,b.z);break}}}LAW.bolts=LAW.bolts.filter(b=>b.life>0)}
{drawProps=HH.host("drawProps",drawProps,"drawProps#12");
HH.on("drawProps:before",function(){try{for(const b of LAW.bolts){const yaw=Math.atan2(b.vx,b.vz);ibAdd('cube',b.x,b.y,b.z,yaw,.03,.03,.5,.42,.3,.18,1,0,1,0);ibAdd('cube',b.x+Math.sin(yaw)*.24,b.y,b.z+Math.cos(yaw)*.24,yaw,.05,.05,.06,.55,.56,.6,1,0,1,0)}}catch(_){}},{id:"drawProps@v101:7853",owner:"sol",order:-7853,stage:"drawProps#12",direct:0})}
/* ---------- weapons in their hands (drawn from the hand bone each frame, aimed by what they are doing) ---------- */
const LWM=new Float32Array(16);
const LW_PARTS={sword:[[0,0,0,.045,.045,.16,[.32,.2,.11]],[0,0,.1,.24,.035,.035,[.34,.34,.37]],[0,0,.5,.055,.014,.78,[.82,.84,.88]],[0,0,.9,.03,.012,.06,[.86,.88,.92]],[0,0,-.1,.055,.055,.055,[.42,.38,.3]]],
  xbow:[[0,-.02,.17,.06,.07,.62,[.38,.24,.12]],[0,.03,.45,.66,.04,.045,[.3,.2,.1]],[0,.03,.37,.62,.01,.01,[.88,.84,.72]],[0,.06,.3,.014,.014,.34,[.55,.45,.3]],[0,-.08,.04,.025,.07,.03,[.3,.3,.32]]]};
function lawDrawWeapon(e,D,q,F){const W=HM.w[6];const hy=-(D.fa+.035);const H=[W[4]*hy+W[12],W[5]*hy+W[13],W[6]*hy+W[14]];let f=[-W[4],-W[5],-W[6]];{const l=Math.hypot(f[0],f[1],f[2])||1;f=[f[0]/l,f[1]/l,f[2]/l]}
  const st=e.lawPose&&e.lawPose.st;const tp=[P.x-H[0],P.y+1.2-H[1],P.z-H[2]];const tl=Math.hypot(tp[0],tp[1],tp[2])||1;let Z;
  if(e.lawArm==='xbow')Z=st==='reload'?[f[0]*.3,-1,f[2]*.3]:st==='aim'?[tp[0]/tl,tp[1]/tl,tp[2]/tl]:[f[0]*.4,.9,f[2]*.4];
  else if(st==='swing')Z=[f[0],f[1]+.3,f[2]];else if(st==='sword'||st==='halt')Z=[tp[0]/tl*.85,tp[1]/tl*.85+.32,tp[2]/tl*.85];else Z=[f[0]*.5,f[1]*.5+.85,f[2]*.5];
  {const l=Math.hypot(Z[0],Z[1],Z[2])||1;Z=[Z[0]/l,Z[1]/l,Z[2]/l]}let X=[Z[2],0,-Z[0]];{const l=Math.hypot(X[0],X[2]);X=l<.05?[1,0,0]:[X[0]/l,0,X[2]/l]}const Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]];
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,F.sk.sc);gl.uniform1f(progE.u.uSkyLevel,F.sk.lvl);gl.uniform1f(progE.u.uAmb,F.amb);gl.uniform1f(progE.u.uSunF,q.sunF??1);gl.uniform1f(progE.u.uBL,q.bl||0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,F.fogNear,F.fogFar,F.fogCol);
  for(const p of LW_PARTS[e.lawArm]||[]){const[px,py,pz,sx,sy,sz,col]=p;LWM[0]=X[0]*sx;LWM[1]=X[1]*sx;LWM[2]=X[2]*sx;LWM[3]=0;LWM[4]=Y[0]*sy;LWM[5]=Y[1]*sy;LWM[6]=Y[2]*sy;LWM[7]=0;LWM[8]=Z[0]*sz;LWM[9]=Z[1]*sz;LWM[10]=Z[2]*sz;LWM[11]=0;
    LWM[12]=H[0]+X[0]*px+Y[0]*py+Z[0]*pz;LWM[13]=H[1]+X[1]*px+Y[1]*py+Z[1]*pz;LWM[14]=H[2]+X[2]*px+Y[2]*py+Z[2]*pz;LWM[15]=1;gl.uniformMatrix4fv(progE.u.uModel,false,LWM);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],q.fadeA??1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
{const _fh=flushHumans;flushHumans=function(){const F=HU.frame;if(!F||!HU.q.length||!HU.q.some(q=>q.e&&q.e.lawArm))return _fh();const base=HU.res;
  for(const q of HU.q){const e=q.e;HU.res=q.res||base;drawHumanMesh(q.dn,q.age,q.ok,q.eff,e.x,e.y,e.z,e.yaw,e.anim,q.mvf,q.t,q.o,{vp:mVP,sc:F.sk.sc,lvl:F.sk.lvl,amb:F.amb,sunF:q.sunF,bl:q.bl,fogNear:F.fogNear,fogFar:F.fogFar,fogCol:F.fogCol,a:q.fadeA});
    if(e.lawArm&&!e.dead){try{lawDrawWeapon(e,meshFor(q.dn,q.age,q.ok,q.eff).D,q,F)}catch(_){}}}HU.res=base;HU.q.length=0;restoreProgE()}}
/* poses for the law: pointing witnesses, cowering, taking a coin, a watchman's raised palm, sword guard, overhead cut, crossbow aim and reload */
{HH.on("cbPoseOf:filter",function(r,e){if(r)return r;return e.lawPose||null},{id:"cbPoseOf@v101:7871",owner:"sol",order:7871,stage:"cbPoseOf#11",direct:1})}
/* ---------- the first person side: hands up, the coin purse, the threat ---------- */
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:7873). */ const _dv=drawViewModel;drawViewModel=function(vb,sk,amb,fogNear,fogFar,fogCol){if(!(LAW.hands>0||LAW.vm)||bmOn||IN.on||!running)return _dv(vb,sk,amb,fogNear,fogFar,fogCol);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,.9);gl.uniform1f(progE.u.uBL,0);setFogU(progE,200,400,fogCol);
  const skin=skinCol(playerDNA()),sleeve=[.42,.32,.22],cuff=[.3,.22,.15];const t=cbNow();
  if(LAW.hands>0){const k=ease(Math.min(1,LAW.hands));const sh=S.reduce?0:Math.sin(t*1.7)*.008;for(const side of[-1,1]){const p=[side*(.3+.02*k),-.36+.5*k+sh,.5-.04*k];const G={p,R:vmEuler(-.15*k,0,-side*.15)};vmBox(G,0,0,0,.1,.11,.03,skin,vb);for(let f=0;f<4;f++)vmBox(G,(f-1.5)*.024,.085,0,.019,.06,.022,skin,vb);vmBox(G,-side*.06,.0,0,.025,.05,.022,skin,vb);vmArm(p,side,[side*.06,-.24,-.04],skin,sleeve,cuff,vb)}return}
  const V=LAW.vm,k=Math.min(1,V.t/V.d),out=k<.35?ease(k/.35):k<.7?1:1-ease((k-.7)/.3);
  if(V.k==='coin'){const p=[.16-.06*out,-.3+.14*out,.55+.15*out];const G={p,R:vmEuler(-.3,0,.2)};vmBox(G,0,0,0,.085,.078,.09,skin,vb);vmBox(G,0,-.08,.02,.1,.09,.09,[.42,.27,.13],vb);vmBox(G,0,-.03,.02,.11,.025,.1,[.3,.18,.08],vb);vmBox(G,.03,-.13,.06,.03,.03,.008,[.95,.78,.25],vb,null,1);vmArm(p,1,null,skin,sleeve,cuff,vb)}
  else{const p=[.17-.1*out,-.2+.1*out,.53+.28*out];const G={p,R:vmEuler(-.1,-.05,.12)};vmBox(G,0,0,0,.085,.078,.09,skin,vb);vmBox(G,-.03,-.03,.026,.036,.03,.052,skin,vb);vmArm(p,1,null,skin,sleeve,cuff,vb);const p2=[-.15,-.17,.6];const G2={p:p2,R:vmEuler(-.1,.12,-.1)};vmBox(G2,0,0,0,.085,.078,.09,skin,vb);vmArm(p2,-1,null,skin,sleeve,cuff,vb)}}}
/* ---------- what you can do right now, shown Red Dead style ---------- */
function lawCtxCalc(){if(!running||inMenu||bmOn||IN.on||LAW.hands>0||LAW.cuff)return null;const cands=[];const L=CB.lock&&!CB.soft?CB.lock:null;if(L)cands.push(L);if(tgtEnt)cands.push(tgtEnt);
  const[fx,fz]=cbFwd();for(const e of ents){if(e.dead||e.hidden)continue;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>5.5||d<.01)continue;if((fx*dx+fz*dz)/d<.5)continue;if(e.v&&e.v.report||e.cop)cands.push(e)}
  for(const e of cands){if(!e||e.dead)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);const r=e.v&&e.v.report;
    if(r&&!r.done&&d<5.5&&!(e.brawl)&&!(e.knT>0)){return{k:'wit',e,acts:[{b:2,key:'G',n:'Bribe ('+lawBribeCost(e)+')',fn:()=>lawBribe(e)},{b:3,key:'F',n:r.tries>=2?'Intimidate (no)':'Intimidate',fn:()=>lawIntimidate(e)},{b:1,key:'X',n:'Antagonize',pass:1}]}}}
  if(LAW.st==='wanted'&&(!LAW.hostile||lawCops().some(o=>o.cop.hunter&&!LAW.doa))){let near=null,nd=10;for(const o of lawCops()){if(o.cop.ko>0||o.cop.st==='attack')continue;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<nd){nd=d;near=o}}
    if(near){const armed=(cbWeapon()||cbBow())&&!CB.holster;return{k:'surr',e:near,l2:1,acts:[{b:3,key:'F',n:armed&&PAD.on?'Holster first ('+bn(12)+')':'Surrender',fn:lawSurrender}]}}}
  for(const o of lawCops()){if(o.cop.st==='warn'&&Math.hypot(o.x-P.x,o.z-P.z)<8)return{k:'warn',e:o,acts:[{b:2,key:'G',n:'Defuse',fn:()=>{lawSay(null,['Sorry. I will go.','No trouble here.'],.4);o.cop.st='return';if(o.cop.why==='brandish'){CB.holster=true}}}]}}
  return null}
function lawPress(i){const C=LAW.ctx;if(!C)return false;for(const a of C.acts){if(a.pass||a.b!==i)continue;a.fn();return true}return false}
{const _pw=padWalkRD;padWalkRD=function(B,pr,rl,lx,ly,rx,ry,dt){if(LAW.hands>0||LAW.cuff){inp.mx=inp.mz=0;if(LAW.hands>0&&LAW.handsT>.7&&Math.hypot(lx,ly)>.7)lawHandsDown();return}
  for(const k in LAW.eat)if(LAW.eat[k]&&!B[k])LAW.eat[k]=0;const C=LAW.ctx;
  if(C&&!CB.wheel)for(const a of C.acts){if(a.pass||a.b===2&&cbWeapon())continue;if(pr(a.b)&&(!C.l2||B[6]||CB.lock===C.e)){LAW.eat[a.b]=1;a.fn()}}
  if(CB.aim&&pr(12)&&lawWarningShot())LAW.eat[12]=1;
  if(CB.wheel&&pr(5)){LAW.eat[5]=1;LAW.wheelItems=!LAW.wheelItems;lawWheel()}
  if(LAW.wheelItems&&CB.wheel&&rl(12)){LAW.eat[12]=1;const pick=CB.wheel.pick;CB.wheel=null;wheelShow(false);LAW.wheelItems=false;if(pick===0)lawHood(!LAW.mask);return}
  if(!CB.wheel)LAW.wheelItems=false;
  let any=false;for(const k in LAW.eat)if(LAW.eat[k])any=true;if(!any)return _pw(B,pr,rl,lx,ly,rx,ry,dt);
  const B2=Array.from(B);for(const k in LAW.eat)if(LAW.eat[k])B2[k]=false;return _pw(B2,i=>LAW.eat[i]?false:pr(i),i=>LAW.eat[i]?false:rl(i),lx,ly,rx,ry,dt)}}
/* the items wheel (L1 held, then R1, like Red Dead's): pull your hood up to hide your face */
function lawWheel(){const w=$('#cbWheel');if(!w||!CB.wheel)return;if(!LAW.wheelItems){wheelShow(true);return}
  w.innerHTML=`<div class="ws on" data-i="0" style="left:50%;top:calc(50% - 112px)"><b>${LAW.mask?'Hood down':'Hood up'}</b><small>hide your face</small></div><div class="wc">Items<small>${bn(5)} weapons · let go of ${bn(12)}</small></div>`;CB.wheel.pick=0}
function lawHood(on){LAW.mask=!!on;document.body.classList.toggle('hooded',LAW.mask);toast('hood',LAW.mask?'Hood up. Townsfolk who see a crime will not know your face (the watch still might).':'Hood down.',2600);SFX.rustle(undefined,undefined,undefined,.05)}
addEventListener('keydown',ev=>{if(inMenu||ev.repeat||!running)return;const C=LAW.ctx;let done=false;
  if(ev.code==='KeyJ'){lawHood(!LAW.mask);done=true}else if(C){for(const a of C.acts){if(a.pass)continue;if(a.key===(ev.code==='KeyG'?'G':ev.code==='KeyF'||ev.code==='KeyH'?'F':'')){a.fn();done=true;break}}}
  if(done){ev.preventDefault();ev.stopImmediatePropagation()}},true);
{const _kb=kbMove;kbMove=function(){if(LAW.hands>0||LAW.cuff)return[0,0];return _kb()}}
{const _up=updatePlayer;updatePlayer=function(dt){if(LAW.hands>0||LAW.cuff){const[kx,kz]=(()=>{let x=0,z=0;if(keys.KeyW||keys.ArrowUp)z+=1;if(keys.KeyS||keys.ArrowDown)z-=1;if(keys.KeyD||keys.ArrowRight)x+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;return[x,z]})();
    if(LAW.hands>0&&!PAD.on&&LAW.handsT>.7&&Math.hypot(inp.mx+kx,inp.mz+kz)>.7)lawHandsDown();inp.mx=inp.mz=0;P.sprint=false}return _up(dt)}}

{const _rh=rdHints;rdHints=function(){if(LAW.hands>0)return[['','Hands up. Move to give up the surrender']];const C=LAW.ctx;if(C){const h=C.acts.map(a=>[a.b,a.n]);if(C.l2)h.push([6,'Hold to focus']);return h}return _rh()}}
{const _os=openShop;openShop=function(p,again){if(!again&&gtime()<LAW.lock&&typeof shopKind==='function'&&shopKind(p)!=='law'){toast('lock','Shut. The town is on lockdown after all the trouble.',2600);return}return _os(p,again)}}
{const _et=enterTV;enterTV=function(){if(lawArmed()&&(LAW.st==='wanted'||LAW.st==='search')){toast('tv','Not while the watch is after you.',2200);return}return _et.apply(this,arguments)}}
{const _ls=lawSave;lawSave=function(){const d=_ls();d.rd={doa:LAW.doa,idKey:LAW.idKey,unpaid:LAW.unpaid,lock:LAW.lock,mask:LAW.mask};return d}}
{const _ll=lawLoad;lawLoad=function(d){_ll(d);lawClear(true);const r=d&&d.rd||{};LAW.doa=!!r.doa;LAW.idKey=r.idKey||null;LAW.unpaid=r.unpaid??null;LAW.lock=r.lock||0;LAW.mask=!!r.mask;document.body.classList.toggle('hooded',LAW.mask)}}
{const _lr=lawReset;lawReset=function(){const r=_lr();lawClear(true);LAW.mask=false;document.body.classList.remove('hooded');return r}}
/* ---------- every frame ---------- */
function lawFrame(dt){if(!running||inMenu||paused)return;
  for(const e of ents){if(e.lawPoseT>0){e.lawPoseT-=dt;if(e.lawPoseT<=0){e.lawPoseT=0;e.lawPose=null}}if(e.corpse!==undefined&&e._dyT<=0){e.corpse-=dt;if(e.corpse<=0)e.dead=true}}
  if(LAW.vm){LAW.vm.t+=dt;if(LAW.vm.t>LAW.vm.d)LAW.vm=null}
  if(LAW.hands>0){LAW.hands=Math.min(1,LAW.hands+dt*2.6);LAW.handsT+=dt;P.vx*=.5;P.vz*=.5;const lead=lawLead();if(lead){const a=Math.atan2(-(lead.x-P.x),-(lead.z-P.z));let d=a-P.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;P.yaw+=d*Math.min(1,dt*2.5)}else if(LAW.handsT>6){LAW.cuff={t:0,e:null};SFX.chains()}}
  if(LAW.cuff){LAW.cuff.t+=dt;if(LAW.cuff.t>1.1&&!LAW.cuff.jail){LAW.cuff.jail=1;goToJail(null)}}
  boltTick(dt);if(bmOn)return;
  /* stages */
  if(LAW.st==='witness'&&!lawReporters().length)LAW.st='none';
  if(LAW.st==='invest'){LAW.investT+=dt;if(LAW.investT>(LAW.crime&&wardLaw('blind',LAW.crime.x,LAW.crime.z)?20:55))lawEnd('gave')}
  if(LAW.sanct&&(LAW.st==='wanted'||LAW.st==='search')){if(LAW.st==='wanted'){LAW.st='search';cbMsg('Sanctuary','good');toast('sanct','You claimed sanctuary. The watch cannot touch you on holy ground; wait here and they give up.',3800)}LAW.seenT=6;LAW.meter-=dt/5;if(LAW.meter<=0)lawEnd('lost')}
  if(LAW.st==='wanted'){LAW.seenT+=dt;if(LAW.seenT>5){LAW.st='search';const l=LAW.last||{x:P.x,z:P.z};LAW.zone={x:l.x,z:l.z,r:30};for(const o of lawCops())if(o.cop.st!=='cuff'&&o.cop.st!=='dead')o.cop.st='search';const ld=lawLead();if(ld)lawSay(ld,LAWL.lost,.6)}}
  if(LAW.st==='search'){LAW.seenT+=dt;const out=!LAW.zone||Math.hypot(P.x-LAW.zone.x,P.z-LAW.zone.z)>LAW.zone.r;LAW.meter-=dt/(out?9:30);if(LAW.meter<=0)lawEnd('lost')}
  if((LAW.st==='wanted'||LAW.st==='search')&&!LAW.hunt&&!lawCops().some(o=>!(o.cop.ko>0))){LAW.reT+=dt;if(LAW.reT>9){LAW.reT=0;lawDispatch(2,lawPost(P),{x:P.x,z:P.z})}}else LAW.reT=0;
  LAW.recogCd=Math.max(0,LAW.recogCd-dt);
  /* slower scans: recognition, brawls, brandishing, thief-takers */
  LAW.scanT-=dt;if(LAW.scanT<=0){LAW.scanT=.5;try{lawScan(.5)}catch(err){logErr&&logErr(err.message,'law')}}
  LAW.ctxT-=dt;if(LAW.ctxT<=0){LAW.ctxT=.1;LAW.ctx=lawCtxCalc()}
  LAW.hudT-=dt;if(LAW.hudT<=0){LAW.hudT=.1;lawHud()}}
function lawScan(dt){LAW.sanct=lawSanctuary();if(!lawArmed()||IN.on)return;const sees=e=>Math.hypot(e.x-P.x,e.z-P.z)<14&&lawLOS(e.x,e.y+1.6,e.z,P.x,P.y+1.2,P.z);
  if((LAW.st==='none'||LAW.st==='witness')&&town.bounty>0&&LAW.recogCd<=0&&!wardLaw('blind',P.x,P.z)&&!LAW.sanct){for(const e of lawmen()){if(e.cop||e.v.sleeping||e.hidden||e.dead||e.brawl)continue;if(!sees(e))continue;LAW.recogCd=60;copEnlist(e,'sword');lawSay(e,LAWL.recog);lawWanted(LAW.doa);lawDispatch(1,lawPost(e),{x:P.x,z:P.z});break}}
  /* a lawman breaks up a fist fight someone else started */
  for(const v of villagers()){if(!v.brawl||v.brawl.ko>0||v.brawl.who!=='them')continue;const cop=lawmen().find(o=>!o.cop&&!o.v.sleeping&&!o.dead&&!o.brawl&&Math.hypot(o.x-v.x,o.z-v.z)<22);if(cop){copEnlist(cop,'sword');cop.cop.st='warn';cop.cop.why='brawl';setTimeout(()=>{if(v.brawl&&!v.brawl.ko)cbEndBrawl(v,'Alright, alright. I am done.')},2200)}}
  /* waving a blade at people in front of the watch */
  const w=cbWeapon();if(w&&!CB.holster&&CB.lock&&CB.lock.type==='villager'&&!CB.lock.brawl&&!cbHostile(CB.lock)){const cop=lawmen().find(o=>!o.v.sleeping&&!o.dead&&sees(o))||lawCops().find(o=>sees(o));
    if(cop){LAW.brandT+=dt;if(LAW.brandT>1.5&&!cop.cop){copEnlist(cop,'sword');cop.cop.st='warn';cop.cop.why='brandish'}}}else LAW.brandT=Math.max(0,LAW.brandT-dt);/* v112 claudeA (TEAM-PLAN §6): a drawn blade earns a warning, never a crime or a fight; the watch acts when someone is hurt */
  /* thief-takers: half a day with an unpaid bounty and you are out in the wilds */
  if(LAW.st==='none'&&town.bounty>=25&&LAW.unpaid!=null&&gtime()-LAW.unpaid>.5&&LAW.huntDay!==dayCount&&town.hall&&Math.hypot(P.x-town.hall.cx,P.z-town.hall.cz)>40&&Math.random()<.025){LAW.huntDay=dayCount;
    const a=P.yaw+Math.PI+(Math.random()-.5)*1.2;for(let i=0;i<2;i++){const x=P.x-Math.sin(a)*(28+i*3),z=P.z-Math.cos(a)*(28+i*3);const e=spawnCop(x,z,i?'xbow':'sword',{hunter:true,goal:{x:P.x,z:P.z}});e.cop.st='dispatch'}
    toast('hunt','Thief-takers are after your bounty. Fight them, run, or surrender to them.',4200)}
  if(LAW.hunt&&LAW.st==='none')LAW.hunt=false}
/* ---------- the HUD: wanted panel, radar, eyes over witnesses, the prompt bar ---------- */
function lawHud(){let h=$('#lawHud');if(!h){h=document.createElement('div');h.id='lawHud';h.innerHTML='<canvas width="96" height="96"></canvas><div class="lt"><b></b><span></span><i class="lm"><u></u></i><small></small></div>';document.body.appendChild(h)}
  const reps=lawReporters();const show=running&&!inMenu&&!bmOn&&!IN.on&&(LAW.st!=='none'||reps.length>0);h.classList.toggle('on',show);document.body.classList.toggle('lawOn',show);
  lawMarks(show?reps:[]);lawActBar();if(!show)return;
  let title='',sub='',hint='',m=LAW.meter,cls='';const known=LAW.crime?LAW.crime.known:true;const b=Math.round(town.bounty||0);
  if(LAW.st==='witness'||LAW.st==='none'){const best=reps.reduce((a,e)=>Math.max(a,e.v.report.prog||0),0);title='WITNESS';sub=reps.length>1?reps.length+' running to the watch':reps[0].v.name+' is running to the watch';m=1-best;cls=reps.some(e=>e.v.report.known)?'red':'white';hint='Stop them before they get there'}
  else if(LAW.st==='invest'){title=known?'CRIME REPORTED':'INVESTIGATING';sub=known?'Bounty '+b:'Unknown suspect';cls='grey';hint='Leave the red circle';m=1-Math.min(1,LAW.investT/55)}
  else if(LAW.st==='wanted'){title=LAW.hunt&&!LAW.hostile?'THIEF-TAKERS':LAW.hostile?'WANTED DEAD OR ALIVE':'WANTED';sub='Bounty '+b;cls='red';hint=LAW.hostile&&!LAW.hunt?'Run or fight':PAD.on?'Holster ('+bn(4)+'), hold '+bn(6)+', press '+bn(3)+' to surrender':'Put your weapon away and surrender, or run'}
  else if(LAW.st==='search'){title='SEARCHING';sub='Bounty '+b;cls='grey';hint='Stay out of sight';}
  if(gtime()<LAW.lock)sub+=' · LOCKDOWN';
  h.className='on '+cls;h.querySelector('b').textContent=title;h.querySelector('span').textContent=sub;h.querySelector('small').textContent=hint;h.querySelector('.lm u').style.width=Math.round(clamp(m,0,1)*100)+'%';lawRadar(h.querySelector('canvas'),reps)}
function lawRadar(cv,reps){const x=cv.getContext('2d');const R=48,S2=48/42;x.clearRect(0,0,96,96);x.save();x.beginPath();x.arc(48,48,46,0,6.283);x.fillStyle='rgba(20,14,8,.72)';x.fill();x.lineWidth=2;x.strokeStyle='rgba(255,236,200,.55)';x.stroke();x.clip();
  const c=Math.cos(P.yaw),s=Math.sin(P.yaw);const to=(wx,wz)=>{const dx=wx-P.x,dz=wz-P.z;const rx=dx*c-dz*s,rz=dx*s+dz*c;return[48+rx*S2,48+rz*S2]};
  if(LAW.zone&&(LAW.st==='invest'||LAW.st==='search'||LAW.st==='wanted')){const[zx,zy]=to(LAW.zone.x,LAW.zone.z);x.beginPath();x.arc(zx,zy,LAW.zone.r*S2,0,6.283);x.fillStyle=LAW.st==='wanted'?'rgba(200,30,20,.38)':'rgba(200,40,30,.24)';x.fill();x.strokeStyle='rgba(255,90,70,.7)';x.lineWidth=1.5;x.stroke()}
  const post=lawPost(P);{const[px,py]=to(post.x,post.z);x.fillStyle='#d9c27a';x.fillRect(px-3,py-3,6,6)}
  for(const e of lawCops()){const[ex,ey]=to(e.x,e.z);x.beginPath();x.arc(ex,ey,3.2,0,6.283);x.fillStyle=e.cop.ko>0?'#777':e.cop.hunter?'#e08a2a':'#ff3b30';x.fill()}
  for(const e of reps){const[ex,ey]=to(e.x,e.z);x.fillStyle=e.v.report.known?'#ff4a3a':'#fff';x.beginPath();x.ellipse(ex,ey,5,3,0,0,6.283);x.fill();x.fillStyle='#000';x.beginPath();x.arc(ex,ey,1.6,0,6.283);x.fill()}
  x.restore();x.fillStyle='#fff';x.beginPath();x.moveTo(48,41);x.lineTo(53,53);x.lineTo(48,50);x.lineTo(43,53);x.closePath();x.fill()}
function lawMarks(reps){let el=$('#lawMarks');if(!el){el=document.createElement('div');el.id='lawMarks';document.body.appendChild(el)}let h='';
  for(const e of reps){const r=e.v.report;const s=toScreen(e.x,e.y+2.35,e.z);const col=r.known?'#ff4a3a':'#fff';const p=Math.round((r.prog||0)*100);
    if(s){h+=`<span class="eye" style="transform:translate(${s[0]|0}px,${s[1]|0}px)"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.25)" stroke-width="3"/><circle cx="20" cy="20" r="17" fill="none" stroke="${col}" stroke-width="3.2" stroke-dasharray="${(p*1.068).toFixed(1)} 200" transform="rotate(-90 20 20)"/><path d="M8 20 Q20 9 32 20 Q20 31 8 20Z" fill="${col}"/><circle cx="20" cy="20" r="4.2" fill="#111"/></svg></span>`}
    else{const dx=e.x-P.x,dz=e.z-P.z;const a=Math.atan2(dx,-dz)+P.yaw;const R=Math.min(innerWidth,innerHeight)*.4;const X=innerWidth/2+Math.sin(a)*R,Y=innerHeight/2-Math.cos(a)*R;h+=`<span class="eye off" style="transform:translate(${X|0}px,${Y|0}px) rotate(${a.toFixed(2)}rad)"><svg viewBox="0 0 40 40"><path d="M20 4 L30 18 L10 18Z" fill="${col}"/><path d="M10 26 Q20 18 30 26 Q20 34 10 26Z" fill="${col}"/></svg></span>`}}
  if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function lawActBar(){let el=$('#lawAct');if(!el){el=document.createElement('div');el.id='lawAct';document.body.appendChild(el);el.addEventListener('pointerdown',ev=>{const b=ev.target.closest('button');if(!b)return;ev.preventDefault();ev.stopPropagation();audioInit&&audioInit();const i=+b.dataset.b;if(b.dataset.pass){if(LAW.ctx&&LAW.ctx.e){socE=LAW.ctx.e;cbAntag(LAW.ctx.e)}}else lawPress(i)})}
  const C=LAW.ctx;const show=!!C&&!(PAD.on&&S.padHints!==false&&document.body.classList.contains('pad'));let h='';
  if(C){h=`<div class="who">${C.e&&C.e.v?C.e.v.name:''}${C.k==='wit'?' · witness':C.k==='surr'?' · the watch':''}</div>`+C.acts.map(a=>`<button data-b="${a.b}"${a.pass?' data-pass="1"':''}><i>${PAD.on?(C.l2&&a.b===3?bn(6)+'+':'')+bn(a.b):a.key}</i>${a.n}</button>`).join('')}
  el.classList.toggle('on',show);if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
{HH.on("vibeTick:filter",function(__hhResult,dt){try{lawFrame(dt)}catch(err){logErr&&logErr(err&&err.message,'law')}try{fxTick(dt)}catch(err){logErr&&logErr(err&&err.message,'fx')}},{id:"vibeTick@v101:7975",owner:"sol",order:7975,stage:"vibeTick#7",direct:1})}
/* ---------- the guide ---------- */
{const _gf=rdGuideFight;rdGuideFight=function(row){return _gf(row)+`<h3>The law (Red Dead)</h3>
  <p class="small">A crime only counts if someone sees it. The witness points, shouts and runs for the watch. A white eye over them means they did not see your face (hood up), a red eye means they know you. The ring around the eye fills as they get closer to the watch.</p>
  ${row(6,'Hold to focus on the witness, then:')}${row(2,'Bribe them. Greedy people take it, pious ones refuse.')}${row(3,'Intimidate them. Better odds with a weapon drawn or if they are timid. Two tries.')}${row(1,'Antagonize, twice to fight. Knock them out and they keep quiet. With a weapon drawn it kills, and anyone else watching reports a murder.')}
  ${row(12,'While drawing your bow: a warning shot into the air. Scares witnesses and crowds.')}
  <p class="small">If the witness gets there: CRIME REPORTED, the watch bell rings and the reeve's men come out with swords and crossbows. Inside the red circle they search for you.</p>
  ${row(12,'Tap to holster. You must holster before you can surrender.')}${row(6,'Hold on a watchman, then '+bn(3)+': surrender. A night in the stocks clears the bounty.')}
  ${row(12,'Hold, then '+bn(5)+' for the items wheel: pull your hood up before a crime so townsfolk cannot name you.')}
  <p class="small">Run, draw on them or strike them and you are WANTED DEAD OR ALIVE: they attack on sight and you can no longer surrender. Break line of sight and the meter drains, faster outside the red circle. An unpaid bounty brings thief-takers after half a day. Pay it at the constable desk. Keyboard: G bribe, F intimidate or surrender, J hood.</p>`}}

/* ===================== TREES (v24): Cities: Skylines style tree tool, eight kinds of tree, saplings, felling =====================
   Researched from Cities: Skylines 1: trees are picked from a list in the Landscaping panel and cost a flat price each,
   placed one at a time or painted with a brush that has a size and a strength (how dense), removed with the bulldozer or
   by holding Square under the brush on PS4 (D pad left and right change the brush size there). Trees soak up noise
   (thick clusters near the source work best) and lift land value. Since patch 1.14 you can pick any tree and click a
   tree lined road to swap its street trees for free. All of that is here.
   Walking: felling a tree gives logs and often a sapling of the same kind (like Minecraft). Hold the sapling and use
   it on open ground to plant it; it grows over three days. Trees sway in the wind (willows and birches the most),
   shiver when the axe bites, creak, topple away from you and crash, and change with the seasons. */
const TSP={
  oak:{n:'Oak',cost:3,h:[4,6],bark:[.36,.25,.14],tw:1.3,sap:.45,pal:[[.27,.47,.18],[.18,.37,.12],[.56,.33,.1],[.4,.27,.14]]},
  birch:{n:'Birch',cost:2,h:[5,7],bark:[.86,.84,.78],tw:.72,sap:.5,soft:1,pal:[[.43,.62,.25],[.34,.53,.18],[.88,.72,.2],[.5,.42,.3]]},
  beech:{n:'Beech',cost:3,h:[5,7],bark:[.53,.53,.49],tw:1.05,sap:.4,pal:[[.32,.52,.2],[.2,.38,.13],[.68,.33,.1],[.5,.31,.16]]},
  pine:{n:'Scots Pine',cost:2,h:[6,9],bark:[.56,.34,.2],tw:.95,sap:.45,ev:1,pine:1,pal:[[.16,.32,.15],[.13,.29,.13],[.13,.27,.13],[.15,.27,.17]]},
  spruce:{n:'Spruce',cost:2,h:[6,9],bark:[.32,.22,.15],tw:.85,sap:.45,ev:1,pine:1,pal:[[.11,.28,.13],[.1,.25,.12],[.1,.24,.12],[.12,.24,.15]]},
  willow:{n:'Willow',cost:4,h:[4,5],bark:[.4,.33,.24],tw:1.35,sap:.35,soft:1,pal:[[.52,.64,.26],[.42,.56,.2],[.76,.68,.25],[.46,.42,.3]]},
  apple:{n:'Apple',cost:5,h:[3,4],bark:[.38,.27,.17],tw:.9,sap:.3,fruit:1,pal:[[.32,.5,.2],[.25,.45,.16],[.62,.47,.16],[.4,.3,.2]]},
  poplar:{n:'Poplar',cost:2,h:[6,8],bark:[.62,.6,.54],tw:.75,sap:.4,pal:[[.31,.49,.19],[.24,.42,.15],[.84,.67,.16],[.45,.4,.3]]}};
const TSP_KEYS=Object.keys(TSP);
const treeSeason=()=>Math.floor(((Math.max(1,dayCount)-1)%32)/8);
function spOf(tr){if(tr.sp&&TSP[tr.sp])return tr.sp;const s=tr.seed||0;if(tr.pine)return tr.sp=s<.55?'spruce':'pine';
  const x=Math.floor(tr.x),z=Math.floor(tr.z);let wet=false;for(let dz=-4;dz<=4&&!wet;dz+=2)for(let dx=-4;dx<=4;dx+=2){const X=x+dx,Z=z+dz;if(X>=0&&Z>=0&&X<SX&&Z<SZ&&world[IDX(X,SEA,Z)]===WATER){wet=true;break}}
  if(wet&&s<.7)return tr.sp='willow';return tr.sp=s<.36?'oak':s<.58?'birch':s<.76?'beech':s<.92?'poplar':'apple'}
function spForSpot(x,z){const g=groundY(x,z);const t={x:x+.5,z:z+.5,seed:Math.random(),pine:g>SEA+14&&Math.random()<.7};return spOf(t)}
/* ---------- extra meshes: a cone for spruce tiers and a set of bare branches ---------- */
function mkCone(){const a=[],n=10;for(let i=0;i<n;i++){const t0=i/n*6.2832,t1=(i+1)/n*6.2832;const nm=t=>{const l=Math.hypot(1,.55);return[Math.cos(t)/l,.55/l,Math.sin(t)/l]};const p0=[Math.cos(t0),0,Math.sin(t0)],p1=[Math.cos(t1),0,Math.sin(t1)],ap=[0,1,0];const n0=nm(t0),n1=nm(t1),na=nm((t0+t1)/2);
  a.push(...p0,...n0,...p1,...n1,...ap,...na);a.push(0,0,0,0,-1,0,...p1,0,-1,0,...p0,0,-1,0)}return new Float32Array(a)}
function mkBranches(){const a=[];const seg=(b,e,r0,r1)=>{const d=[e[0]-b[0],e[1]-b[1],e[2]-b[2]];const L=Math.hypot(...d);const u=[d[0]/L,d[1]/L,d[2]/L];let s=Math.abs(u[1])<.9?[0,1,0]:[1,0,0];let x=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];const xl=Math.hypot(...x);x=x.map(v=>v/xl);const y=[u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]];
    for(let k=0;k<4;k++){const a0=k/4*6.2832,a1=(k+1)/4*6.2832;const c=(a,r,o)=>[o[0]+(x[0]*Math.cos(a)+y[0]*Math.sin(a))*r,o[1]+(x[1]*Math.cos(a)+y[1]*Math.sin(a))*r,o[2]+(x[2]*Math.cos(a)+y[2]*Math.sin(a))*r];const nn=a=>[x[0]*Math.cos(a)+y[0]*Math.sin(a),x[1]*Math.cos(a)+y[1]*Math.sin(a),x[2]*Math.cos(a)+y[2]*Math.sin(a)];
      const A=c(a0,r0,b),Bq=c(a1,r0,b),Cq=c(a1,r1,e),D=c(a0,r1,e),n0=nn(a0),n1=nn(a1);a.push(...A,...n0,...Bq,...n1,...Cq,...n1,...A,...n0,...Cq,...n1,...D,...n0)}};
  seg([0,0,0],[0,1.05,0],.07,.02);for(let k=0;k<5;k++){const t=k/5*6.2832+.3;const y0=.08+k*.1;const e=[Math.cos(t)*.78,y0+.62,Math.sin(t)*.78];seg([0,y0,0],e,.055,.014);seg(e,[e[0]*1.25,e[1]+.28,e[2]*1.25],.014,.006)}return new Float32Array(a)}
const TB={cone:null,coneN:0,br:null,brN:0};
function treeBufs(){if(TB.cone)return;const c=mkCone(),b=mkBranches();TB.cone=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,TB.cone);gl.bufferData(gl.ARRAY_BUFFER,c,gl.STATIC_DRAW);TB.coneN=c.length/6;TB.br=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,TB.br);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);TB.brN=b.length/6}
IB.meshes.cone=()=>{treeBufs();return{buf:TB.cone,n:TB.coneN}};IB.meshes.branch=()=>{treeBufs();return{buf:TB.br,n:TB.brN}};IB.meshes.leafW=()=>({buf:crownBuf,n:crownV.length/6});
IB.sw={crown:1,leafW:1.9,cone:.55,branch:.25,trunk:0,cube:0};
const meshBuf=k=>k==='trunk'?{buf:trunkBuf,n:trunkV.length/6}:k==='crown'||k==='leafW'?{buf:crownBuf,n:crownV.length/6}:k==='cone'?(treeBufs(),{buf:TB.cone,n:TB.coneN}):(treeBufs(),{buf:TB.br,n:TB.brN});
/* ---------- each kind of tree, part by part: [mesh, x, y, z, sx, sy, sz, r, g, b, leafy] ---------- */
function treeModel(sp,h,seed,season){const T=TSP[sp]||TSP.oak;const s=.91+seed*.19;const out=[];const yaw=seed*6.283,cy=Math.cos(yaw),sy=Math.sin(yaw);const bare=season===3&&!T.ev;const pal=T.pal[season];const tint=.92+((seed*7.13)%1)*.16;
  const add=(m,x,y,z,sx,sY,sz,col,leaf)=>{const X=(x*cy-z*sy)*s,Z=(x*sy+z*cy)*s;out.push([m,X,y,Z,sx*s,sY,sz*s,col[0],col[1],col[2],leaf?1:0])};const sh=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];const L=(m,q,j,c)=>add(m,q[0],h+q[1]*s,q[2],q[3],q[4]*s,q[5],sh(c||pal,tint*(1-j*.05)),1);
  const trunk=(k)=>add('trunk',0,0,0,T.tw,h*(k||1),T.tw,T.bark);
  switch(sp){
    case'oak':trunk();add('branch',0,h-2.1,0,1.75,2.2*s,1.75,sh(T.bark,.9));if(!bare)[[0,-.5,0,1.9,1.55,1.9],[1.05,-1.05,.3,1.35,1.2,1.35],[-.95,-1.2,-.35,1.4,1.2,1.35],[.2,-.1,.85,1.3,1.1,1.25],[-.3,-.9,1.0,1.15,1.0,1.1]].forEach((q,j)=>{if(season===2&&j===4)return;L('crown',q,j)});break;
    case'birch':trunk();add('branch',0,h-1.6,0,1.05,1.9*s,1.05,sh(T.bark,.8));if(!bare)[[0,-.1,0,.95,1.35,.95],[.55,-.9,.2,.82,1.05,.82],[-.5,-1.2,-.25,.82,1.0,.82],[.1,-1.7,.55,.72,.9,.72]].forEach((q,j)=>L('leafW',q,j));break;
    case'beech':trunk();add('branch',0,h-1.9,0,1.55,2*s,1.55,sh(T.bark,.85));if(!bare)[[0,-.6,0,2.0,1.45,2.0],[0,.05,0,1.45,1.0,1.45],[.9,-1.2,.2,1.3,1.0,1.2],[-.85,-1.25,-.2,1.3,1.0,1.25]].forEach((q,j)=>L('crown',q,j));else[[0,-.7,.2,.95,.55,.9],[.5,-1.2,-.4,.7,.45,.7]].forEach((q,j)=>L('crown',q,j,[.52,.33,.17]));break;
    case'pine':trunk();add('branch',0,h-2.3,0,1.25,1.9*s,1.25,sh(T.bark,.8));[[0,-.1,0,1.55,.7,1.55],[.95,-.75,.3,1.05,.55,1.0],[-.85,-.95,-.4,1.0,.55,1.05],[.2,-1.5,-.8,.85,.45,.8]].forEach((q,j)=>{L('crown',q,j);if(season===3)add('crown',q[0],h+q[1]*s+q[4]*s*.45,q[2],q[3]*.82,q[4]*s*.4,q[5]*.82,[.9,.92,.96],1)});break;
    case'spruce':{trunk(.9);const n=4;for(let i=0;i<n;i++){const y0=1.1+i*(h-.4)/4.7,r=1.75*(1-i*.19),ht=h*.42*(1-i*.08);add('cone',0,y0,0,r,ht*s,r,sh(pal,tint*(.92+i*.03)),1);if(season===3)add('cone',0,y0+ht*s*.5,0,r*.78,ht*s*.48,r*.78,[.9,.92,.96],1)}add('cone',0,h-.15,0,.48,1.45*s,.48,sh(pal,tint),1);break}
    case'willow':{trunk();add('branch',0,h-1.7,0,1.7,1.7*s,1.7,sh(T.bark,.85));const c=bare?[.5,.45,.3]:pal;const k=bare?.5:1;if(!bare)L('leafW',[0,-.3,0,2.1,1.1,2.1],0);for(let i=0;i<7;i++){if(bare&&i%2)continue;const a=i/7*6.283+seed*3;add('leafW',Math.cos(a)*1.55,h-1.35*s,Math.sin(a)*1.55,.62*k,1.5*s*k,.62*k,sh(c,tint*(.95+(i%3)*.03)),1);if(!bare)add('leafW',Math.cos(a+.45)*.85,h-1.0*s,Math.sin(a+.45)*.85,.7,1.3*s,.7,sh(c,tint*.92),1)}break}
    case'apple':{trunk();add('branch',0,h-1.5,0,1.35,1.6*s,1.35,sh(T.bark,.85));if(!bare){const blos=season===0;[[0,-.7,0,1.55,1.2,1.55],[.7,-1.1,.3,1.0,.85,1.0],[-.6,-1.2,-.3,1.0,.85,1.0]].forEach((q,j)=>L('crown',q,j,blos&&j>0?[.95,.85,.88]:blos?[.93,.8,.84]:null));
      if(season>=1)for(let k=0;k<9;k++){const a=k*2.39+seed*6,el=.15+.55*((k*.37+seed)%1);add('crown',Math.cos(a)*1.42*Math.cos(el),h-.75*s+Math.sin(el)*1.05*s,Math.sin(a)*1.42*Math.cos(el),.12,.12*s,.12,season===2?[.82,.13,.07]:[.52,.62,.18],1)}}break}
    case'poplar':trunk();add('branch',0,h*.45,0,.75,h*.55,.75,sh(T.bark,.85));if(!bare){add('crown',0,h*.6,0,.88,h*.47,.88,sh(pal,tint),1);add('crown',0,h*.97,0,.62,1.15*s,.62,sh(pal,tint*.96),1);add('crown',.15,h*.38,.1,.72,h*.24,.72,sh(pal,tint*.9),1)}break;
    default:trunk();L('crown',[0,-.6,0,1.6,1.4,1.6],0)}
  return out}
/* ---------- drawing all trees: instanced, with growth, shake and street trees ---------- */
const TT={fall:[],shake:new Map(),sqT:null,clr:0,lastChop:-1,chopT:0,plantA:null,stT:0,netV:-1,growT:0,tipT:0};
function treeInst(P,x,y,z,yaw,g,shk,now){const ox=shk?Math.sin(now*38)*.12*shk:0,oz=shk?Math.cos(now*31)*.1*shk:0;for(const q of P)ibAdd(q[0],x+q[1]*g+(q[10]?ox:0),y+q[2]*g,z+q[3]*g+(q[10]?oz:0),yaw,q[4]*g,q[5]*g,q[6]*g,q[7],q[8],q[9],1,0,1,0)}
drawTreesI=function(far,sk,amb,fogNear,fogFar,fogCol){if(!IB.ext)return false;const fr=bmOn?Math.max(far,Math.min(110,bm.dist*1.6+40)):far;const NF2=(fr+8)*(fr+8),F2=(fr*(typeof PQ!=='undefined'?PQ.tree:2.2)+8)*(fr*(typeof PQ!=='undefined'?PQ.tree:2.2)+8);const season=treeSeason();const now=performance.now()/1000;
  for(const tr of treeCanopies){const dx=tr.x-camEx,dz=tr.z-camEz;if(dx*dx+dz*dz>F2)continue;const tall=treeTall(tr);const sp=typeof spOf==='function'?spOf(tr):tr.sp;let dress='';try{if(typeof plDressTree==='function')dress=plDressTree(tr,sp)||''}catch(_){}const vh=tr._vh||tr.h;if(!frusSphere(tr.x,tr.y+vh*.42,tr.z,vh*.55+2.6))continue;if(!tall&&tr._phase!=='fallen'&&tr._phase!=='snag')continue;if(dress==='gone')continue;
    if(tall&&tall<tr.h&&tr._phase!=='fallen'&&tr._phase!=='snag'){const T=TSP[sp];if(!T)continue;ibAdd('trunk',tr.x,tr.y,tr.z,0,T.tw*1.05,tall,T.tw*1.05,T.bark[0]*.9,T.bark[1]*.9,T.bark[2]*.9,1,0,1,0);continue}
    const key=season+':'+sp+':'+(tr._lk||tr.h);if(!tr._mc||tr._mc.k!==key)tr._mc={k:key,P:treeModel(sp,tr.h,tr.seed||0,season)};
    let g=1;if(tr.born){const k=(now-tr.born)/.75;if(k>=1)tr.born=0;else g=k<0?.05:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2)}
    const shk=tr.shake>0?tr.shake:0;if(dx*dx+dz*dz>NF2&&typeof treeLOD==='function'){if(!tr._lod||tr._lod.k!==key)tr._lod={k:key,P:treeLOD(tr._mc.P)};treeInst(tr._lod.P,tr.x,tr.y,tr.z,0,Math.max(.05,g),0,now)}else treeInst(tr._mc.P,tr.x,tr.y,tr.z,0,Math.max(.05,g),shk,now)}
  const S2=(far+6)*(far+6);for(const sap of treeSaplings){const x=Math.floor(sap.x),z=Math.floor(sap.z),gy=groundY(x,z),dx=sap.x-camEx,dz=sap.z-camEz;if(gy<0||dx*dx+dz*dz>S2)continue;if(!frusSphere(sap.x,gy+.6,sap.z,1))continue;
    const sp=sap.sp||(sap.sp=sap.pine?'spruce':spForSpot(x,z));const age=gtime()-(sap.plantedT??sap.plantedDay??dayCount);const g=.14+.42*clamp(age/3,0,1);const key='s'+season+sp;if(!sap._mc||sap._mc.k!==key)sap._mc={k:key,P:treeModel(sp,4,sap.seed||.5,season)};treeInst(sap._mc.P,sap.x,gy+.9,sap.z,0,g,0,now)}
  streetTreesDraw(F2,season,now);
  ibFlush({sk,amb,fogNear,fogFar,fogCol,noCull:true});treeFallDraw(sk,amb,fogNear,fogFar,fogCol);return true};
/* ---------- felling: the tree topples away from you, crashes and leaves logs where it lands ---------- */
const TFM=new Float32Array(16);
function treeFallStart(tr,tall,logs){const sp=spOf(tr);const dir=Math.atan2(tr.x-P.x,tr.z-P.z)+(Math.random()-.5)*.35;const season=treeSeason();
  TT.fall.push({x:tr.x,y:tr.y,z:tr.z,h:tall,seed:tr.seed||0,sp,dir,th:.02,w:.12,t:0,ph:'fall',bounce:0,fade:1,P:treeModel(sp,tall,tr.seed||0,season),logs,leaf:TSP[sp].pal[season]});SFX.creak(tr.x,tr.y+2,tr.z);if(PAD.on)rumble(.2,.25,200)}
function treeFallTick(dt){for(const f of TT.fall){f.t+=dt;
    if(f.ph==='fall'){f.w+=(.55+3.3*Math.sin(f.th))*dt*(4.5/Math.max(3,f.h));f.th+=f.w*dt;const lim=Math.PI/2-.06;if(f.th>=lim){f.th=lim;if(f.bounce===0){f.bounce=1;f.w=-f.w*.18;const tx=f.x+Math.sin(f.dir)*f.h*.8,tz=f.z+Math.cos(f.dir)*f.h*.8,ty=f.y+1.4;SFX.crash(tx,ty,tz,f.h>6);burstCol(tx,ty,tz,f.leaf,S.reduce?6:16,4);burstCol(f.x+Math.sin(f.dir)*f.h*.45,f.y+1.2,f.z+Math.cos(f.dir)*f.h*.45,[.55,.45,.32],S.reduce?4:10,3);
        const d=Math.hypot(P.x-tx,P.z-tz);if(d<14){cbKick((Math.random()<.5?-1:1)*.02,.045*(1-d/14));if(PAD.on)rumble(.6,.5,260);buzz&&buzz(40)}}else{f.ph='lie';f.t=0;f.w=0}}}
    else if(f.ph==='lie'){if(f.t>1.1){f.ph='sink';f.t=0;/* the logs roll out along the trunk */const n=f.logs.length;f.logs.forEach((d,i)=>{const k=(i+1)/(n+1)*f.h*.85;d.x=f.x+Math.sin(f.dir)*k+(Math.random()-.5)*.6;d.z=f.z+Math.cos(f.dir)*k+(Math.random()-.5)*.6;d.y=f.y+1.6;d.vx=(Math.random()-.5)*1.5;d.vz=(Math.random()-.5)*1.5;d.vy=2+Math.random();worldDrops.push(d)});f.logs=[];SFX.rustle(f.x,f.y+1,f.z,.07)}}
    else if(f.ph==='sink'){f.fade=Math.max(0,1-f.t/.6)}}
  TT.fall=TT.fall.filter(f=>!(f.ph==='sink'&&f.fade<=0))}
function treeFallDraw(sk,amb,fogNear,fogFar,fogCol){if(!TT.fall.length)return;gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
  for(const f of TT.fall){const cd=Math.cos(f.dir),sd=Math.sin(f.dir),ct=Math.cos(f.th),st=Math.sin(f.th);/* R = Ry(dir) Rx(th) Ry(-dir): tips the tree toward (sin dir, cos dir) */
    const Rm=v=>{const x1=v[0]*cd-v[2]*sd,z1=v[0]*sd+v[2]*cd;const y2=v[1]*ct-z1*st,z2=v[1]*st+z1*ct;return[x1*cd+z2*sd,y2,-x1*sd+z2*cd]};const sink=(1-f.fade)*.8;const px=f.x,py=f.y+1-sink,pz=f.z;
    for(const q of f.P){const M=meshBuf(q[0]);gl.bindBuffer(gl.ARRAY_BUFFER,M.buf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
      const c=Rm([q[1],q[2]-1,q[3]]),ax=Rm([q[4],0,0]),ay=Rm([0,q[5],0]),az=Rm([0,0,q[6]]);TFM[0]=ax[0];TFM[1]=ax[1];TFM[2]=ax[2];TFM[3]=0;TFM[4]=ay[0];TFM[5]=ay[1];TFM[6]=ay[2];TFM[7]=0;TFM[8]=az[0];TFM[9]=az[1];TFM[10]=az[2];TFM[11]=0;
      if(q[0]==='trunk'){/* trunk mesh starts at its base, so its origin is the pivot */TFM[12]=px+c[0];TFM[13]=py+c[1];TFM[14]=pz+c[2]}else{TFM[12]=px+c[0];TFM[13]=py+c[1];TFM[14]=pz+c[2]}TFM[15]=1;
      gl.uniformMatrix4fv(progE.u.uModel,false,TFM);gl.uniform4f(progE.u.uColor,q[7],q[8],q[9],f.fade);gl.drawArrays(gl.TRIANGLES,0,M.n)}}
  gl.enable(gl.CULL_FACE);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12)}
/* chopping a trunk base fells the tree: wrap the old instant felling with the fall, saplings and apples */
{const _bb=breakBlock;breakBlock=function(x,y,z){const b=get(x,y,z);let tr=null,tall=0;if(b===LOG&&!bmOn){tr=treeCanopies.find(t=>Math.floor(t.x)===x&&Math.floor(t.z)===z&&y>=t.y+1&&y<=t.y+t.h&&treeTrunkCells.has(IDX(x,y,z)));if(tr){tall=treeTrunkHeight(tr);if(tall<=1)tr=null;else y=tr.y+1}}
  const n0=worldDrops.length;const r=_bb(x,y,z);
  if(tr&&get(x,tr.y+2,z)!==LOG){const logs=worldDrops.splice(n0);treeFallStart(tr,tall,logs);const sp=spOf(tr);const T=TSP[sp];
    if(!isCreative()){const ss=Math.random();if(ss<(T.sap||.4))spawnDrop('sap_'+sp,ss<.12?2:1,x+.5,tr.y+1.2,z+.5);if(Math.random()<.6)spawnDrop('stick',1+((Math.random()*2)|0),x+.5,tr.y+1.2,z+.5);if(T.fruit&&treeSeason()>=1)spawnDrop('apple',2+((Math.random()*3)|0),x+.5,tr.y+1.2,z+.5)}
    toast('stump','Timber! The '+T.n.toLowerCase()+' comes down. Logs land where it falls'+(isCreative()?'':', and keep an eye out for a sapling')+'. Chop the stump to stop it regrowing.',3200)}
  return r}}
/* leaves drop saplings of their own tree */
{const _df=dropFor;dropFor=function(b){const r=_df(b);if(r&&r.out&&b===BID.leaves&&tgt){let best=null,bd=4;for(const t of treeCanopies){const d=Math.hypot(t.x-tgt.x-.5,t.z-tgt.z-.5);if(d<bd){bd=d;best=t}}if(best)r.out=r.out.map(([id,n])=>id==='sapling'?['sap_'+spOf(best),n]:[id,n])}return r}}
/* every chop lands with a thock, chips fly and the crown shivers (timed with the axe in your hands) */
function treeChopTick(dt){const down=(inp.mine||inp.keyMine||actionMineBurst>0)&&tgt&&!tgt.none&&tgt.b===LOG&&!bmOn&&running&&!inMenu&&!CB.lock;if(!down){TT.lastChop=-1;return}
  const tr=treeCanopies.find(t=>Math.floor(t.x)===tgt.x&&Math.floor(t.z)===tgt.z);const w=typeof cbWeapon==='function'?cbWeapon():null;const axe=w&&(w.tool.type==='axe'||w.tool.type==='pick'||w.tool.type==='mace');
  let hit=false;if(axe){const c=(cbNow()*1.9)%1;if(TT.lastChop>=0&&TT.lastChop<.72&&c>=.72)hit=true;TT.lastChop=c}else{TT.chopT-=dt;if(TT.chopT<=0){TT.chopT=.5;hit=true}}
  if(!hit)return;const hx=tgt.x+.5,hy=tgt.y+.5,hz=tgt.z+.5;SFX.chop(hx,hy,hz,axe?1.2:.7);burstCol(hx-Math.sin(P.yaw)*-.3,hy,hz-Math.cos(P.yaw)*-.3,[.66,.5,.3],S.reduce?2:5,2.6);if(PAD.on)rumble(.18,.28,60);
  if(tr){tr.shake=1;TT.shake.set(tr,1);if(Math.random()<.55){const sp=spOf(tr);SFX.rustle(tr.x,tr.y+tr.h,tr.z,.04);burstCol(tr.x,tr.y+tr.h-.5,tr.z,TSP[sp].pal[treeSeason()],S.reduce?2:5,1.4)}}}
/* ---------- saplings: one item per kind, planted in walk mode ---------- */
for(const k of TSP_KEYS)defI('sap_'+k,TSP[k].n+' Sapling','mat');defI('apple','Apple','food',{food:{hunger:9,thirst:5,hp:1}});
{const _ic=iconURL;iconURL=function(id){if(!(id||'').startsWith('sap_')&&id!=='apple')return _ic(id);if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');const px=(a,b,col,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w||1,h||1)};
  if(id==='apple'){px(5,5,'#b8261c',7,7);px(4,6,'#b8261c',1,5);px(12,6,'#a01f17',1,5);px(6,4,'#cc3a2a',5,1);px(7,6,'#e6735f',2,2);px(8,2,'#5a3a1a',1,3);px(9,2,'#4f8a2a',3,1)}
  else{const k=id.slice(4),T=TSP[k]||TSP.oak;const col=T.pal[1].map(v=>Math.round(v*255));const cs=`rgb(${col})`,cd=`rgb(${col.map(v=>v*.75|0)})`;const bk=`rgb(${T.bark.map(v=>Math.round(v*255))})`;
    px(5,13,'#6b4a2a',6,2);px(4,14,'#5a3d22',8,1);px(7,8,bk,2,5);if(T.pine){for(let i=0;i<5;i++)px(8-i,3+i,cs,2*i+1,1);px(7,2,cs,2,1);px(4,8,cd,8,1)}else if(k==='poplar'){px(6,1,cs,4,8);px(7,0,cs,2,1);px(6,6,cd,4,2)}else if(k==='willow'){px(3,2,cs,10,4);px(3,6,cd,2,5);px(6,6,cd,1,4);px(9,6,cd,1,4);px(11,6,cd,2,5)}else{px(4,2,cs,8,6);px(3,3,cs,10,4);px(5,1,cs,6,1);px(4,6,cd,8,2);if(k==='apple'){px(5,3,'#c22',1,1);px(9,4,'#c22',1,1);px(7,6,'#c22',1,1)}if(k==='birch')px(7,8,'#fff',2,5)}}
  return iconCache[id]=c.toDataURL()}}
function plantSpot(){if(!tgt||tgt.none)return{ok:false,msg:'Aim at open ground to plant.'};let x=Math.floor(tgt.x),z=Math.floor(tgt.z),g=-1;if(tgt.ny===1)g=tgt.y;else{x=Math.floor(tgt.x+(tgt.nx||0));z=Math.floor(tgt.z+(tgt.nz||0));g=groundY(x,z)}
  if(x<2||z<2||x>=SX-2||z>=SZ-2)return{ok:false,msg:'Not enough room here.'};if(g<0)g=groundY(x,z);if(g<0||g>=SY-12)return{ok:false,msg:'Saplings need open ground with room to grow.'};
  const soil=get(x,g,z),above=get(x,g+1,z);const i=x+z*SX;if(Math.hypot(x+.5-P.x,z+.5-P.z)>5.5)return{ok:false,msg:'Too far away.'};
  if(![GRASS,DIRT,SAND].includes(soil)||above!==0)return{ok:false,msg:'Plant on open grass, dirt or sand.'};if(roadG[i]||(typeof roadFoot!=='undefined'&&roadFoot[i]))return{ok:false,msg:'Not on a road.'};if(lotAt[i]>0)return{ok:false,msg:'Not on a building plot.'};
  if(treeSaplings.some(s=>Math.abs(Math.floor(s.x)-x)<2&&Math.abs(Math.floor(s.z)-z)<2))return{ok:false,msg:'Too close to another sapling.'};if(treeCanopies.some(t=>treeHasCrown(t)&&Math.abs(t.x-.5-x)<1.6&&Math.abs(t.z-.5-z)<1.6))return{ok:false,msg:'Too close to a tree.'};return{ok:true,x,z,g}}
plantSaplingAtTarget=function(id){id=id||(held()&&held().id)||'sapling';const r=plantSpot();if(!r.ok){toast('saplingground',r.msg,1800);return false}const{x,z,g}=r;
  const sp=id.startsWith('sap_')?id.slice(4):spForSpot(x,z);setBlock(x,g+1,z,BID.bush);saplingCellSet.add(IDX(x,g+1,z));const seed=Math.random();
  treeSaplings.push({x:x+.5,z:z+.5,plantedDay:dayCount,plantedT:gtime(),pine:!!TSP[sp].pine,seed,sp});if(!isCreative())takeItem(inv[id]>0?id:'sapling',1);
  TT.plantA={t:0,x:x+.5,y:g+1,z:z+.5,sp};SFX.dig();setTimeout(()=>SFX.pat(),420);burstCol(x+.5,g+1.1,z+.5,[.42,.3,.18],S.reduce?3:8,1.8);
  toast('saplingplanted',TSP[sp].n+' sapling planted. It grows into a tree over three days. Trees soak up noise and lift land value.',3000);G.tree=1;return true};
growPlantedTree=function(sap){const x=Math.floor(sap.x),z=Math.floor(sap.z),g=groundY(x,z);if(g<1||g+12>=SY)return false;const at=IDX(x,g+1,z);if(get(x,g+1,z)!==BID.bush)return false;
  saplingCellSet.delete(at);setBlock(x,g+1,z,AIR);const sp=sap.sp||spForSpot(x,z);const T=TSP[sp];const seed=Number.isFinite(sap.seed)?sap.seed:hash3(x,z,7,SEED);const th=T.h[0]+Math.floor(seed*(T.h[1]-T.h[0]+1));
  const tr={x:x+.5,y:g,z:z+.5,h:th,pine:!!T.pine,seed,planted:true,sp,born:performance.now()/1000};treeCanopies.push(tr);writeTreeBlocks(tr);SFX.rustle(tr.x,tr.y+2,tr.z,.05);return true};
function saplingGrowTick(){let ch=false;for(let i=treeSaplings.length-1;i>=0;i--){const s=treeSaplings[i];const age=gtime()-(s.plantedT??s.plantedDay??dayCount);if(age<3)continue;if(growPlantedTree(s)){treeSaplings.splice(i,1);ch=true;if(Math.hypot(s.x-P.x,s.z-P.z)<30)toast('grown','A '+TSP[s.sp||'oak'].n.toLowerCase()+' sapling grew into a young tree.',2200)}}if(ch){ovDirty=true;computeLandValue()}}
/* planted trees survive a reload (they used to come back as bare log columns) */
function treePlantedSave(){return treeCanopies.filter(t=>t.planted).map(t=>({x:t.x,y:t.y,z:t.z,h:t.h,sp:spOf(t),seed:t.seed,pine:!!t.pine}))}
function treePlantedLoad(sv){if(!sv||!Array.isArray(sv.ptrees))return;for(const t of sv.ptrees){if(!Number.isFinite(t.x)||!Number.isFinite(t.z))continue;if(treeCanopies.some(o=>o.x===t.x&&o.z===t.z))continue;const tr={x:t.x,y:t.y,z:t.z,h:t.h,sp:t.sp,seed:t.seed||0,pine:!!t.pine,planted:true};treeCanopies.push(tr);
  const X=Math.floor(t.x),Z=Math.floor(t.z);for(let y=1;y<=t.h;y++)if(get(X,t.y+y,Z)===LOG)treeTrunkCells.add(IDX(X,t.y+y,Z))}}
/* the planting hand: a sapling pushed into the ground */
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:8110). */ const _dv=drawViewModel;drawViewModel=function(vb,sk,amb,fogNear,fogFar,fogCol){const A=TT.plantA;if(!A||bmOn||IN.on||!running)return _dv(vb,sk,amb,fogNear,fogFar,fogCol);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,.95);gl.uniform1f(progE.u.uBL,0);setFogU(progE,200,400,fogCol);
  const k=Math.min(1,A.t/.9),dn=k<.45?ease(k/.45):k<.7?1:1-ease((k-.7)/.3);const skin=skinCol(playerDNA());const p=[.08,-.2-.3*dn,.5+.12*dn];const G={p,R:vmEuler(-.5-.6*dn,0,.1)};
  if(k<.6){const T=TSP[A.sp]||TSP.oak;const c=T.pal[treeSeason()===3&&!T.ev?1:treeSeason()];vmBox(G,0,.11,.02,.022,.2,.022,T.bark,vb);vmBox(G,0,.24,.02,.12,.12,.12,c,vb);vmBox(G,.04,.2,.05,.08,.08,.08,c,vb);vmBox(G,0,-.06,.02,.08,.06,.08,[.4,.28,.16],vb)}
  vmBox(G,0,0,0,.085,.078,.09,skin,vb);vmArm(p,1,null,skin,[.42,.32,.22],[.3,.22,.15],vb)}}
/* ---------- the town view tree tool (Cities: Skylines Landscaping, Trees) ---------- */
LSC.sp=LSC.sp||'oak';LSC.size=LSC.size||4;LSC.dens=LSC.dens||2;
const TREE_SIZES=[[0,'Single'],[2,'Small'],[4,'Medium'],[6,'Large'],[9,'Huge']],TREE_DENS=[[1,'Sparse',3.2],[2,'Normal',2.4],[3,'Dense',1.7]];
function treeSpotAt(x,z,space){if(x<3||z<3||x>=SX-3||z>=SZ-3)return-1;const i=x+z*SX;if(roadG[i]||roadT[i]||lotAt[i]||(typeof roadFoot!=='undefined'&&roadFoot[i]))return-1;if(zone[i]&&zone[i]!==5&&zone[i]!==2)return-1;const g=groundY(x,z);if(g<SEA+1)return-1;const top=world[IDX(x,g,z)];if(top!==GRASS&&top!==DIRT)return-1;
  for(let y=g+1;y<=g+8;y++){const b=world[IDX(x,y,z)];if(b&&!B[b].bush)return-1}if(pcell.has(IDX(x,g+1,z)))return-1;for(const t of treeCanopies)if(treeTrunkHeight(t)>0&&Math.abs(t.x-.5-x)<space&&Math.abs(t.z-.5-z)<space)return-1;if(saplingCellSet.has(IDX(x,g+1,z)))return-1;return g}
function treePick(){if(LSC.sp!=='mix')return LSC.sp;const r=Math.random();return r<.3?'oak':r<.5?'beech':r<.68?'birch':r<.84?'spruce':'pine'}
function treePlace(x,z,sp,space){const g=treeSpotAt(x,z,space);if(g<0)return false;const T=TSP[sp];if(!isCreative()){if(town.coin<T.cost){toast('coin',T.n+' trees cost '+T.cost+' coins each. The treasury has '+Math.round(town.coin)+'.',2200);return false}town.coin-=T.cost}
  if(world[IDX(x,g,z)]===DIRT)setBlock(x,g,z,GRASS);const seed=Math.random();const th=T.h[0]+Math.floor(seed*(T.h[1]-T.h[0]+1));const tr={x:x+.5,y:g,z:z+.5,h:th,pine:!!T.pine,seed,planted:true,sp,born:performance.now()/1000+Math.random()*.15};
  treeCanopies.push(tr);writeTreeBlocks(tr);town.trees=town.trees||[];town.trees.push([x,z]);TT.placed=(TT.placed||0)+1;return true}
function treeStroke(c){if(!c)return;if(LSC.tool!=='clear'&&treeSwapAt(c))return;
  if(LSC.tool==='clear'){treeClearAt(c);return}
  if(LSC.tool==='one'||LSC.size===0){if(treePlace(c[0],c[1],treePick(),1.4)){SFX.pop(c[0]+.5,groundY(c[0],c[1])+1,c[1]+.5);ovDirty=true;computeLandValue()}return}
  const r=LSC.size,D=TREE_DENS.find(d=>d[0]===LSC.dens)||TREE_DENS[1];const tries=[2,4,7][LSC.dens-1]||4;let n=0;
  for(let k=0;k<tries;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r;const x=Math.round(c[0]+Math.cos(a)*d),z=Math.round(c[1]+Math.sin(a)*d);if(treePlace(x,z,treePick(),D[2]))n++}
  if(n){SFX.pop(c[0]+.5,groundY(c[0],c[1])+1,c[1]+.5);if(Math.random()<.5)SFX.rustle(c[0]+.5,groundY(c[0],c[1])+2,c[1]+.5,.03);ovDirty=true;TT.lvT=.5}}
function treeClearAt(c){const keep=terrainEdit.radius;terrainEdit.radius=Math.max(1,(LSC.size||2)-.5);const n=clearTrees(c);terrainEdit.radius=keep;
  const r=Math.max(1,LSC.size||2);for(let i=treeSaplings.length-1;i>=0;i--){const s=treeSaplings[i];if(Math.hypot(s.x-c[0]-.5,s.z-c[1]-.5)>r)continue;const x=Math.floor(s.x),z=Math.floor(s.z),g=groundY(x,z);if(get(x,g+1,z)===BID.bush){setBlock(x,g+1,z,AIR);saplingCellSet.delete(IDX(x,g+1,z))}treeSaplings.splice(i,1)}
  if(n){ovDirty=true;computeLandValue()}return n}
{const _ls=landStroke;landStroke=function(c){if(LSC.tab==='trees'){treeStroke(c);return}return _ls(c)}}
{const _lt=landTick;landTick=function(dt){if(LSC.tab==='trees'&&bmOn&&bm.tool==='land'&&bm.op&&bm.op.land&&LSC.last&&(LSC.tool==='one'||LSC.size===0))return;return _lt(dt)}}
{const _dl=drawLandTool;drawLandTool=function(a){if(!(bmOn&&bm.tool==='land'&&LSC.tab==='trees'))return _dl(a);const c=LSC.last||bm.hover;if(!c)return;const y=surfAt(c[0]+.5,c[1]+.5)+.25;
  const s=treeSegAt(c);if(s&&LSC.tool!=='clear'){const[A,C,Bp]=segEnds(s);const T=RT[s.t];const col=(TSP[LSC.sp]||TSP.oak).pal[1];ribbonQ(a,A,C,Bp,T.w+2*(T.verge||0)+.4,[col[0]+.3,col[1]+.4,col[2]+.2,.5],.22);return}
  const r=LSC.tool==='one'||LSC.size===0?.6:LSC.size+.5;const col=LSC.tool==='clear'?[1,.5,.4,.6]:[.45,.95,.45,.6];ringQ(a,c[0]+.5,y,c[1]+.5,r,col,.12);discQ(a,c[0]+.5,y,c[1]+.5,.18,col)}}
{const _ro=renderLandOpts;renderLandOpts=function(row){if(LSC.tab!=='trees')return _ro(row);const r=row();
  for(const[k,l]of[['terrain','Terrain'],['trees','Trees'],['water','Water']])r.appendChild(chip(l,LSC.tab===k,()=>{LSC.tab=k;LSC.tool=LAND_TOOLS[k][0][0];terrainEdit.slopeStart=null;landHint();renderOpts()}));
  for(const[k,l]of[['one','Single'],['forest','Brush'],['clear','Remove']])r.appendChild(chip(`<i class="licon ${k==='one'?'li-tree':k==='forest'?'li-forest':'li-axe'}"></i>`+l,LSC.tool===k,()=>{LSC.tool=k;if(k==='forest'&&!LSC.size)LSC.size=4;landHint();renderOpts()}));
  const r2=row();for(const k of[...TSP_KEYS,'mix']){const T=TSP[k];r2.appendChild(chip(k==='mix'?' Mixed forest':`<img class="tico" src="${iconURL('sap_'+k)}">${T.n} <small>${T.cost}c</small>`,LSC.sp===k,()=>{LSC.sp=k;landHint();renderOpts()}))}
  if(LSC.tool!=='one'){const r3=row();for(const[n,l]of TREE_SIZES.slice(1))r3.appendChild(chip(l,LSC.size===n,()=>{LSC.size=n;landHint();renderOpts()}));if(LSC.tool==='forest')for(const[n,l]of TREE_DENS)r3.appendChild(chip(l,LSC.dens===n,()=>{LSC.dens=n;landHint();renderOpts()}))}}}
{const _lh=landHint;landHint=function(){if(LSC.tab!=='trees')return _lh();const T=TSP[LSC.sp]||null;const cost=T?(isCreative()?'free':T.cost+' coins a tree'):'2 to 3 coins a tree';const nm=T?T.n:'Mixed forest';
  const H={one:'Single: press A to plant one '+nm+' ('+cost+'). ',forest:'Brush: drag to paint '+nm+' ('+cost+'), '+((TREE_SIZES.find(s=>s[0]===LSC.size)||[0,'Medium'])[1]).toLowerCase()+' brush, '+((TREE_DENS.find(d=>d[0]===LSC.dens)||[0,'Normal'])[1]).toLowerCase()+'. ',clear:'Remove: drag over trees to fell them. The logs go to the stockpile. '};
  setInfo((H[LSC.tool]||'')+(LSC.tool!=='clear'?'Press A on a tree lined road to swap its street trees, free. ':'')+'Trees soak up noise and raise land value.'+(PAD.on?' '+bn(14)+bn(15)+' brush size, '+bn(12)+bn(13)+' strength, '+bn(4)+bn(5)+' tree type, hold '+bn(2)+' to remove.':''),true)}}
function treeSize(d){const L=TREE_SIZES.map(s=>s[0]);let i=L.indexOf(LSC.tool==='one'?0:LSC.size);i=clamp(i+d,0,L.length-1);if(L[i]===0){LSC.tool='one'}else{if(LSC.tool!=='clear')LSC.tool='forest';LSC.size=L[i]}toast('br','Brush: '+TREE_SIZES[i][1],900);landHint();renderOpts()}
function treeDens(d){LSC.dens=clamp(LSC.dens+d,1,3);toast('br','Strength: '+TREE_DENS[LSC.dens-1][1],900);landHint();renderOpts()}
/* PS4 Skylines: D pad left and right for brush size, hold Square to clear trees under the brush, L1 and R1 for the tree type */
{const _pt=padTV;padTV=function(B,pr,rl,lx,ly,rx,ry,dt,g){if(!(bm.tool==='land'&&LSC.tab==='trees')||PAD.wheel!=null)return _pt(B,pr,rl,lx,ly,rx,ry,dt,g);const eat=new Set();
  if(pr(14)||pr(15)){treeSize(pr(15)?1:-1)}if(pr(12)||pr(13)){treeDens(pr(12)?1:-1)}if(pr(4)||pr(5)){cycleChips(pr(5)?1:-1,1)}for(const i of[4,5,12,13,14,15])eat.add(i);
  if(pr(2))TT.sqT=0;if(TT.sqT!=null){eat.add(2);if(B[2]){TT.sqT+=dt;if(TT.sqT>.25){TT.clr-=dt;if(TT.clr<=0){TT.clr=.15;const c=bm.hover;if(c)treeClearAt(c)}}}else{if(TT.sqT<=.25)dozeEnter(bm.tool);TT.sqT=null}}
  const B2=Array.from(B);for(const i of eat)B2[i]=false;return _pt(B2,i=>eat.has(i)?false:pr(i),i=>eat.has(i)?false:rl(i),lx,ly,rx,ry,dt,g)}}
/* ---------- trees soak up noise (thick clusters work best) ---------- */
{const _cp=computePollution;computePollution=function(){_cp();let k=0;for(const tr of treeCanopies){if(tr.planted||!treeHasCrown(tr))continue;if(town.hall&&Math.hypot(tr.x-town.hall.cx,tr.z-town.hall.cz)>90)continue;if(++k>700)break;polSink(polN,tr.x,tr.z,6,.035)}
  for(const s of net.segs){const L=streetTreesOf(s);for(let i=0;i<L.length;i+=2)polSink(polN,L[i].x,L[i].z,5,.05)}for(const a of[polA,polG,polN])for(let i=0;i<a.length;i++)a[i]=Math.max(0,a[i])}}
/* ===================== TREE LINED ROADS ===================== */
RT[7]={id:7,n:'Lane with Trees',w:2,blk:'path',cap:6,cost:2,tier:1,lv:4,noise:.1,spd:1.06,verge:.9,trees:1,d:'A dirt lane with a grass verge and trees on both sides. Quieter, and lifts land value. Swap the trees in the tree tool.'};
RT[8]={id:8,n:'Cobble Street with Trees',w:2,blk:'cobble',curb:1,cap:10,cost:4,tier:2,lv:6,noise:.3,spd:1.16,verge:.9,trees:1,d:'Cobbles, curbs and a row of street trees on each side. Less noise than a plain street.'};
RT[9]={id:9,n:'Avenue with Trees',w:3,blk:'cobble',mid:'stone_brick',curb:1,cap:16,cost:6,tier:3,lv:8,noise:.5,spd:1.2,verge:.9,trees:1,d:'Three lanes lined with trees. Handles market traffic and raises land value around it.'};
const ST_DEF={5:'beech',7:'oak',8:'birch',9:'poplar'};
function streetTreesOf(s){const T=RT[s.t];if(!T||!(T.trees||T.median&&s.st))return[];const st=s.st||ST_DEF[s.t]||'oak';if(s._stc&&s._stc.v===net.ver&&s._stc.sp===st)return s._stc.L;
  const[a,c,b]=segEnds(s);const Ln=curveLen(a,c,b);const L=[];const offs=T.trees?[-(T.w/2+T.verge*.55),T.w/2+T.verge*.55]:[0];const step=4.6;
  for(let d=2.6;d<=Ln-2.6;d+=step){const t=d/Ln;const p=bez(a,c,b,t),q=bezD(a,c,b,t);const dl=Math.hypot(q[0],q[1])||1;const nx=-q[1]/dl,nz=q[0]/dl;for(const o of offs){const x=p[0]+nx*o,z=p[1]+nz*o;L.push({x,z,y:surfAt(x,z)-1,seed:((Math.sin(x*12.9898+z*78.233)*43758.5453)%1+1)%1})}}
  s._stc={v:net.ver,sp:st,L};return L}
function streetTreesDraw(F2,season,now){for(const s of net.segs){const L=streetTreesOf(s);if(!L.length)continue;const sp=s.st||ST_DEF[s.t]||'oak';const h=TSP[sp].pine?6:sp==='poplar'?6:4;
    for(const t of L){const dx=t.x-camEx,dz=t.z-camEz;if(dx*dx+dz*dz>F2)continue;if(!frusSphere(t.x,t.y+3,t.z,4))continue;const key=season+sp;if(!t._mc||t._mc.k!==key)t._mc={k:key,P:treeModel(sp,h,t.seed,season)};treeInst(t._mc.P,t.x,t.y,t.z,0,.78,0,now)}}}
function treeSegAt(c){const p=cellC(c);let bs=null,bd=1e9;for(const s of net.segs){const T=RT[s.t];if(!T||!(T.trees||T.median))continue;const r=closestOnSeg(s,p);if(r.d<T.w/2+(T.verge||0)+.9&&r.d<bd){bd=r.d;bs=s}}return bs}
function treeSwapAt(c){const s=treeSegAt(c);if(!s)return false;const sp=LSC.sp==='mix'?(s.st||ST_DEF[s.t]):LSC.sp;const T=RT[s.t];
  if(T.median&&!s.st){/* an older boulevard: its median trees were real trees; fell them first */for(let k=treeCanopies.length-1;k>=0;k--){const tr=treeCanopies[k];const i=Math.floor(tr.x)+Math.floor(tr.z)*SX;if(roadT[i]&&(roadT[i]>>4)===2&&closestOnSeg(s,[tr.x,tr.z]).d<1.5)grdFellTree(k)}}
  if(s.st===sp&&s.st){toast('swap','These are already '+TSP[sp].n.toLowerCase()+' trees.',1400);return true}s.st=sp;s._stc=null;net.ver++;roadMeshVer=-1;SFX.pop(cellC(c)[0],groundY(c[0],c[1])+2,cellC(c)[1]);SFX.rustle(cellC(c)[0],groundY(c[0],c[1])+2,cellC(c)[1],.05);
  toast('swap','Street trees on this road are now '+TSP[sp].n+'. Swapping is free, like Skylines.',2200);ovDirty=true;return true}
{const _ar=addRoad;addRoad=function(A,C,Bp,type){const sid=net.sid;const r=_ar(A,C,Bp,type);const T=RT[type];if(T&&(T.trees||T.median))for(const s of net.segs)if(s.id>=sid&&!s.st)s.st=ST_DEF[type]||'oak';return r}}
{const _ss=splitSeg;splitSeg=function(s,t){const n=_ss(s,t);const s2=net.segs[net.segs.length-1];if(s2&&s.st&&!s2.st)s2.st=s.st;return n}}
/* ---------- roads and buildings never overlap: the road's full width, verge included, is its footprint ---------- */
const roadFoot=new Uint8Array(SX*SZ);
function segFootCells(a,c,b,T,cb){const half=T.w/2+(T.verge||0)-.01;const L=curveLen(a,c,b);const n=Math.max(2,Math.ceil(L*4));for(let k=0;k<=n;k++){const t=k/n,p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;
  const n2=Math.max(2,Math.ceil(2*half/.25));for(let j=0;j<=n2;j++){const o=-half+2*half*j/n2;const X=Math.floor(p[0]+nx*o),Z=Math.floor(p[1]+nz*o);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;cb(X,Z,Math.abs(o)>T.w/2)}}}
function roadFootCompute(){roadFoot.fill(0);for(let i=0;i<roadG.length;i++)if(roadG[i])roadFoot[i]=1;
  for(const s of net.segs){const T=RT[s.t];if(!T)continue;const[a,c,b]=segEnds(s);segFootCells(a,c,b,T,(X,Z,verge)=>{const i=X+Z*SX;roadFoot[i]=1;if(verge&&!roadG[i]&&!lotAt[i]){roadG[i]=1;if(!roadT[i])roadT[i]=s.t|(3<<4)}})}
  for(const n of net.nodes){let w=0,deg=0,vg=0;for(const s of net.segs)if(s.a===n.id||s.b===n.id){deg++;const T=RT[s.t];if(T&&T.w>w){w=T.w;vg=T.verge||0}}if(!deg)continue;const r=(deg===1&&w>=2?w/2+.7:w/2+.15)+vg-.07;const R=Math.ceil(r)+1;
    for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const X=Math.floor(n.x)+dx,Z=Math.floor(n.z)+dz;if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;const qx=clamp(n.x,X,X+1),qz=clamp(n.z,Z,Z+1);if(Math.hypot(qx-n.x,qz-n.z)<r)roadFoot[X+Z*SX]=1}}}
{const _rn=rasterNet;rasterNet=function(){const r=_rn();roadFootCompute();let n=0;for(let i=0;i<zone.length;i++)if(roadFoot[i]&&zone[i]&&!lotAt[i]){zone[i]=0;n++}zgDirty=true;if(n)ovDirty=true;return r}}
{const _zg=computeZoneGrid;computeZoneGrid=function(){const r=_zg();for(let i=0;i<zgrid.length;i++)if(roadFoot[i])zgrid[i]=0;return r}}
{const _pz=paintZone;paintZone=function(cells,kind){return _pz(kind===0?cells:cells.filter(([x,z])=>!roadFoot[x+z*SX]),kind)}}
{const _co=cellsOnRoad;cellsOnRoad=function(cells){return _co(cells)||cells.some(([x,z])=>roadFoot[x+z*SX])}}
{const _fl=findLot;findLot=function(kind,W,D,lt){for(let k=0;k<5;k++){const l=_fl(kind,W,D,lt);if(!l)return null;if(!lotCells(l).some(([x,z])=>roadFoot[x+z*SX]))return l}return null}}
/* Skylines rule: a road drawn through zoned houses knocks them down; service buildings and your own plans block it ("space already occupied") */
function roadHits(a,c,b,type){const T=RT[type];const ids=new Set(),cells=new Set();segFootCells(a,c,b,T,(X,Z)=>{const i=X+Z*SX;cells.add(i);if(lotAt[i]>0)ids.add(lotAt[i])});
  const grow=[],block=[];for(const id of ids){const l=lots.find(q=>q.id===id);if(!l)continue;if(l.auto&&l.state==='done'||l.auto&&l.state==='site')grow.push(l);else block.push(l)}
  let svc=null;for(const i of cells){const x=i%SX,z=(i/SX)|0;const g=groundY(x,z);for(let y=g+1;y<=g+2;y++){const p=pcell.get(IDX(x,y,z));if(p&&!p.lot&&p.t.block!==false&&p.t.cat!=='Hidden'&&!p.t.wild&&p.t.cat!=='Wild'){svc=p;break}}if(svc)break}
  return{grow,block,svc}}
function roadDemolish(l){let x0=1e9,x1=-1,z0=1e9,z1=-1;for(const[x,z]of lotCells(l)){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}demolishLot(l);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const f=world[IDX(x,l.y,z)];if(f===BID.wfloor||f===BID.tfloor||f===BID.cpath)setBlock(x,l.y,z,GRASS)}}
{const _pr=placeRoad;placeRoad=function(a,c,b,type){const h=roadHits(a,c,b,type);if(h.block.length||h.svc){const nm=h.svc?h.svc.t.label:(BP_DEF[h.block[0].plan]||{}).label||'a building';toast('road','Space already occupied: '+nm+' is in the way.',2800);return false}
  if(h.grow.length){for(const l of h.grow)roadDemolish(l);sfx.brk(BID.planks);toast('road','The road knocked down '+h.grow.length+' zoned building'+(h.grow.length>1?'s':'')+' in its way, like Skylines.',3000)}return _pr(a,c,b,type)}}
{const _ug=upgradeSegAt;upgradeSegAt=function(c){const p=cellC(c);let bs=null,bd=2.2;for(const s of net.segs){if(s.royal)continue;const r=closestOnSeg(s,p);if(r.d<bd){bd=r.d;bs=s}}
  if(bs&&bs.t!==RD.type){const[a,cc,b]=segEnds(bs);const h=roadHits(a,cc,b,RD.type);if(h.block.length||h.svc){const nm=h.svc?h.svc.t.label:(BP_DEF[h.block[0].plan]||{}).label||'a building';toast('upg','Space already occupied: '+nm+' is in the way of the wider road.',2800);return}for(const l of h.grow)roadDemolish(l)}
  const t0=bs?bs.t:null;const r=_ug(c);if(bs&&bs.t!==t0){const T=RT[bs.t];if(T.trees||T.median){if(!bs.st)bs.st=ST_DEF[bs.t]||'oak'}else delete bs.st;bs._stc=null}return r}}
{const _ri=roadInfo;roadInfo=function(){const _si=setInfo;let txt=null;setInfo=(t,k)=>{txt=[t,k]};try{_ri()}finally{setInfo=_si}if(!txt)return;let add='';
  try{const e=endPoint();if(RD.a&&e&&bm.sub==='road'){const h=roadHits(RD.a,RD.ctrl,e,RD.type);if(h.block.length||h.svc)add=' · space already occupied';else if(h.grow.length)add=' · knocks down '+h.grow.length+' building'+(h.grow.length>1?'s':'')}}catch(_){}setInfo(txt[0]+add,txt[1])}}
{const _dr=drawRoadTool;drawRoadTool=function(a){_dr(a);try{if(!(bmOn&&bm.tool==='road')||!RD.a||bm.sub!=='road')return;const e=endPoint();if(!e)return;const key=RD.a.join()+'|'+(RD.ctrl||[]).join()+'|'+e.join()+'|'+RD.type;if(TT.hk!==key){TT.hk=key;TT.hv=roadHits(RD.a,RD.ctrl,e,RD.type)}const h=TT.hv;
  for(const l of h.grow)for(const[x,z]of lotCells(l))quad(a,x,l.y+1.08,z,[1,.35,.25,.42]);for(const l of h.block)for(const[x,z]of lotCells(l))quad(a,x,l.y+1.08,z,[1,.75,.2,.5])}catch(_){}}}
/* ---------- per frame ---------- */
function treeFrame(dt){if(!running)return;for(const tr of TT.shake.keys()){tr.shake-=dt*2.2;if(tr.shake<=0){tr.shake=0;TT.shake.delete(tr)}}treeFallTick(dt);if(TT.plantA){TT.plantA.t+=dt;if(TT.plantA.t>.9)TT.plantA=null}
  if(!inMenu&&!paused)treeChopTick(dt);TT.growT-=dt;if(TT.growT<=0){TT.growT=2;try{saplingGrowTick()}catch(_){}}
  if(TT.lvT>0){TT.lvT-=dt;if(TT.lvT<=0)computeLandValue()}
  /* a plant prompt while you hold a sapling */
  TT.tipT-=dt;if(TT.tipT<=0){TT.tipT=.2;let el=$('#plantTip');const h=held();const on=running&&!inMenu&&!bmOn&&!IN.on&&h&&(h.id==='sapling'||h.id.startsWith('sap_'));if(!el){el=document.createElement('div');el.id='plantTip';document.body.appendChild(el)}
    if(on){const r=plantSpot();const nm=h.id==='sapling'?'sapling':TSP[h.id.slice(4)].n.toLowerCase()+' sapling';el.innerHTML=r.ok?`<b>${PAD.on?bn(7):'USE'}</b> Plant ${nm}`:`<span>${r.msg}</span>`;el.className='on'+(r.ok?'':' bad')}else el.className=''}}
{HH.on("vibeTick:filter",function(__hhResult,dt){try{treeFrame(dt)}catch(err){logErr&&logErr(err&&err.message,'trees')}},{id:"vibeTick@v101:8210",owner:"codex",order:8210,stage:"vibeTick#7",direct:1})}
/* the town view part of the controller guide gets the tree tool */
{const _og=openPadGuide;openPadGuide=function(first){const r=_og(first);try{if((PAD.pgt||'connect')==='town'){const b=document.querySelector('#padGuide .pgbody');if(b&&!b.querySelector('.treeg'))b.insertAdjacentHTML('beforeend',`<div class="treeg"><h3>Trees (Landscaping, like Skylines on PS4)</h3><div class="pgr"><b>${bn(14)} ${bn(15)}</b><span>Brush size: Single, Small, Medium, Large, Huge.</span></div><div class="pgr"><b>${bn(12)} ${bn(13)}</b><span>Brush strength: sparse, normal or dense.</span></div><div class="pgr"><b>${bn(4)} ${bn(5)}</b><span>Tree type: oak, birch, beech, Scots pine, spruce, willow, apple, poplar, or a mixed forest.</span></div><div class="pgr"><b>${bn(0)}</b><span>Hold to paint trees. On a tree lined road it swaps the street trees for free.</span></div><div class="pgr"><b>${bn(2)}</b><span>Hold to clear the trees under the brush. Tap for the bulldozer.</span></div></div>`)}}catch(_){}return r}}

/* ===================== WARD LAWS (v24): you are the lord of the manor =====================
   Like district policies in Cities: Skylines, but these are the laws of each ward, and you make them.
   Coin laws fill the treasury and laws that bend the watch help you slip away from Red Dead style justice,
   but both cost honor (your reputation) every day. Good laws cost coin and raise honor and mood.
   They work through the same law system: witnesses, the watch, bounties, sanctuary. */
const WARD_LAW=[
  {k:'tolls',n:'Gate and Bridge Tolls',tag:'coin',d:'Carts and travellers pay to pass. Coin every day from the roads in this ward. Folk grumble, and your standing slips.'},
  {k:'fines',n:'Heavy Fines',tag:'coin',d:'The watch fines every petty offence: about a coin a day for every two people living here. Mood and standing drop.'},
  {k:'offices',n:'Sale of Offices',tag:'coin',d:'The posts of reeve, ale taster and hayward go to the highest bidder. 12 coins a day, and your standing sinks.'},
  {k:'pardons',n:'Sale of Pardons',tag:'coin dodge',d:'The chapel sells pardons and you take a cut: 8 coins a day, and your own bounty drops by 10 coins each day. Standing falls fast.'},
  {k:'peace',n:"The Colony's Peace",tag:'dodge',d:'Your word holds here. Small crimes you commit in this ward bring no hue and cry, and bounties for worse are halved. Standing falls every day.'},
  {k:'blind',n:'A Blind Eye',tag:'dodge',d:'The watch here is paid to look away: they do not recognise your face, and investigations in this ward give up fast. Costs 4 coins a day, and standing.'},
  {k:'nohue',n:'No Hue and Cry',tag:'dodge',d:'Folk here are not bound to raise the alarm. Most witnesses keep their heads down instead of running to the watch. Standing drops.'},
  {k:'sanct',n:'Right of Sanctuary',tag:'dodge',d:'Any chapel, altar or shrine in this ward is holy ground: the watch cannot lay hands on you within 8 blocks of it, and the hunt dies down while you wait there.'},
  {k:'alms',n:'Alms for the Poor',tag:'rep',d:'Bread and coin for the poor every day. Costs 4 coins a day. Mood and standing rise.'},
  {k:'weights',n:'Fair Weights and Measures',tag:'rep',d:'Honest scales in every stall. Costs 2 coins a day in lost profit. Mood and standing rise.'},
  {k:'ale',n:'Free Ale on Holy Days',tag:'rep',d:'A barrel on every saint\'s day. Costs 3 coins a day. Mood up, and a little standing.'},
  {k:'jury',n:'Trial by Jury',tag:'rep',d:'Twelve neighbours judge each case. Bounties for crimes in this ward are a quarter lower. Costs 2 coins a day; standing rises.'},
  {k:'curfew',n:'Curfew Bell',tag:'rep',d:'The bell rings at dusk and folk keep indoors. Witnesses here see further at night, so your own night work gets riskier. Mood dips a little, standing rises.'}];
const LAW_FX={tolls:{c:w=>2+Math.round(w.road*.05),m:-3,h:-.3},fines:{c:w=>Math.round(w.pop*.5),m:-4,h:-.25},offices:{c:()=>12,m:-1,h:-.4},pardons:{c:()=>8,m:0,h:-.5},
  peace:{c:()=>0,m:0,h:-.6},blind:{c:()=>-4,m:0,h:-.3},nohue:{c:()=>0,m:0,h:-.35},sanct:{c:()=>0,m:1,h:-.1},
  alms:{c:()=>-4,m:3,h:.4},weights:{c:()=>-2,m:2,h:.3},ale:{c:()=>-3,m:5,h:.12},jury:{c:()=>-2,m:1,h:.25},curfew:{c:()=>-1,m:-1,h:.15}};
const TAGN={coin:'Coin',dodge:'Bends the law',rep:'Good name'};
function wardLaw(k,x,z){return wardPolAt('law_'+k,x,z)}
function lawSanctuary(){if(typeof lawOn==='function'&&!lawOn())return false;const id=wardIdAt(P.x,P.z);if(!id)return false;const w=wardById(id);if(!w||!w.pol.law_sanct)return false;
  for(const p of props){if(!(p.t.svc&&p.t.svc.t==='faith'))continue;if(wardIdAt(p.cx,p.cz)!==id)continue;if(Math.hypot(p.cx-P.x,p.cz-P.z)<8)return true}return false}
/* the numbers for one ward */
function wardStats(){const S2={};for(const w of wards)S2[w.id]={pop:0,road:0,res:[]};for(let i=0;i<dist.length;i++){const id=dist[i];if(id&&S2[id]&&roadG[i])S2[id].road++}
  for(const e of villagers()){const[hx,hz]=homeOf(e);const id=wardIdAt(hx,hz);if(id&&S2[id]){S2[id].pop++;S2[id].res.push(e)}}return S2}
function wardLawDaily(){if(!wards.length)return;const ST=wardStats();let coin=0,hon=0;const moods=[];let pardon=false;
  for(const w of wards){const s=ST[w.id];if(!s)continue;let m=0;for(const L of WARD_LAW){if(!w.pol['law_'+L.k])continue;const f=LAW_FX[L.k];coin+=f.c(s);hon+=f.h;m+=f.m;if(L.k==='pardons')pardon=true}
    if(m){for(const e of s.res)e.v.mood=clamp((e.v.mood||50)+m,0,100);moods.push(w.name+' '+(m>0?'+':'')+m)}}
  if(!coin&&!hon&&!moods.length)return;if(!isCreative())town.coin+=coin;if(hon)addStandings({settlers:hon},'ward law',{public:true});if(pardon&&town.bounty>0){town.bounty=Math.max(0,town.bounty-10);if(town.bounty<=0&&typeof clearBounty==='function')clearBounty('Your pardons have bought off the whole bounty.')}
  toast('wlaw','Colony rules today: '+(coin>=0?'+':'')+coin+' coins · standing '+(hon>=0?'+':'')+hon.toFixed(1)+(moods.length?' · mood '+moods.join(', '):''),4200)}
{const _de=dailyExtra;dailyExtra=function(){const r=_de.apply(this,arguments);try{wardLawDaily()}catch(err){logErr&&logErr(err.message,'wardlaw')}return r}}
/* the ward panel gets a laws section */
function wardLawHTML(w){const ST=wardStats()[w.id]||{pop:0,road:0};let h=`<h3>Colony rules</h3><p class="small">You are steward of the colony, and each ward lives under the rules you set. Rules that fill the treasury or bend the watch for you cost standing every day. Good rules cost coin and raise it. Standing is your name with the people here: if it falls, people fear you and run.</p>`;
  for(const L of WARD_LAW){const f=LAW_FX[L.k];const c=f.c(ST);const on=!!w.pol['law_'+L.k];const eff=[c?(c>0?'+':'')+c+' coins a day':'',f.h?'standing '+(f.h>0?'+':'')+f.h+' a day':'',f.m?'mood '+(f.m>0?'+':'')+f.m+' here':''].filter(Boolean).join(' · ');
    h+=`<div class="row"><label>${L.n} ${L.tag.split(' ').map(t=>`<span class="ltag ${t}">${TAGN[t]}</span>`).join('')}<small>${L.d}${eff?' ('+eff+')':''}</small></label><button class="tog${on?' on':''}" data-wlaw="${w.id}:${L.k}"></button></div>`}
  return h}
{const _wh=wardsHTML;wardsHTML=function(){const h=_wh();if(!wardOpen)return h;const w=wardById(wardOpen);if(!w)return h;const mark='<h3>Services for this ward</h3>';return h.includes(mark)?h.replace(mark,wardLawHTML(w)+mark):h+wardLawHTML(w)}}
{const _xc=extraClick;extraClick=function(b,tab){const d=b.dataset;if(d.wlaw){const[id,k]=d.wlaw.split(':');const w=wardById(+id),L=WARD_LAW.find(x=>x.k===k);if(!w||!L)return true;const key='law_'+k;w.pol[key]=!w.pol[key];
    if(w.pol[key]){crier('A new colony rule: '+L.n+' now holds in '+w.name+'.');toast('wlaw',L.n+' is now a colony rule in '+w.name+'.',2400);if(L.tag.includes('dodge')||L.tag.includes('coin'))lawEvent&&lawEvent('A new colony rule in '+w.name+': '+L.n+'.')}else toast('wlaw',L.n+' repealed in '+w.name+'.',2000);
    town.anaVer=-1;townDirty();openTown('wards');return true}return _xc(b,tab)}}


function zcSAT(A,B){for(const Q of[A,B])for(let k=0;k<4;k++){const p=Q[k],q=Q[(k+1)&3];const nx=q[1]-p[1],nz=p[0]-q[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=v[0]*nx+v[1]*nz;if(d<a0)a0=d;if(d>a1)a1=d}for(const v of B){const d=v[0]*nx+v[1]*nz;if(d<b0)b0=d;if(d>b1)b1=d}if(a1<=b0+1e-6||b1<=a0+1e-6)return false}return true}
function zcShr(q,f){const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cz=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;return q.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f])}
function zcBuild2(){const own=ZC.own;own.fill(-1);zgrid.fill(0);const cand=[];const deg={},wid={};for(const s of net.segs){for(const id of[s.a,s.b]){deg[id]=(deg[id]||0)+1;wid[id]=Math.max(wid[id]||0,RT[s.t].w+2*(RT[s.t].verge||0))}}
const box=new Map();for(const s of net.segs){const P=segPoly(s,12);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}box.set(s.id,[x0,x1,z0,z1])}
for(const s of net.segs){const T=RT[s.t];if(!T||T.hidden)continue;const[a,c,b]=segEnds(s);const A=zcArc(a,c,b);const half=T.w/2+(T.verge?T.verge+.55:0);const sA=(deg[s.a]||0)>=2?wid[s.a]/2-.15:0,sB=(deg[s.b]||0)>=2?wid[s.b]/2-.15:0;const use=A.L-sA-sB;const ncol=Math.floor(use/ZC_SIZE);if(ncol<1)continue;const off=sA+(use-ncol*ZC_SIZE)/2;const me=box.get(s.id);const others=net.segs.filter(o=>{if(o===s)return false;const bx=box.get(o.id);return bx[0]<me[1]+12&&bx[1]>me[0]-12&&bx[2]<me[3]+12&&bx[3]>me[2]-12});for(const side of[1,-1])for(let j=0;j<ncol;j++){const P0=A.at(off+j*ZC_SIZE),P1=A.at(off+(j+1)*ZC_SIZE);for(let r=0;r<ZC_DEPTH;r++){const o0=half+.04+r*ZC_SIZE,o1=o0+ZC_SIZE;const pt=(Q,o)=>[Q.p[0]+side*Q.nx*o,Q.p[1]+side*Q.nz*o];const q=[pt(P0,o0),pt(P1,o0),pt(P1,o1),pt(P0,o1)];const sh=.85;const qc=[pt(P0,o0-sh),pt(P1,o0-sh),pt(P1,o1-sh),pt(P0,o1-sh)];const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cz=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;const area=Math.abs((q[2][0]-q[0][0])*(q[3][1]-q[1][1])-(q[3][0]-q[1][0])*(q[2][1]-q[0][1]))/2;let ok=area>=ZC_SIZE*ZC_SIZE*.45;if(ok)ok=zcPtOK(cx,cz);if(ok){const hs=q.map(p=>surfAt(p[0],p[1]));if(Math.max(...hs)-Math.min(...hs)>3.4)ok=false}for(let k=0;k<4&&ok;k++){const px=q[k][0]+(cx-q[k][0])*.3,pz=q[k][1]+(cz-q[k][1])*.3;if(!zcPtOK(px,pz))ok=false}
if(ok){const mine=(o0+o1)/2-half;for(const o of others){const To=RT[o.t];const hw=To.w/2+(To.verge||0);for(const p of[[cx,cz],...q.map(v=>[v[0]+(cx-v[0])*.12,v[1]+(cz-v[1])*.12])]){if(closestOnSeg(o,p).d<hw+.05){ok=false;break}}if(!ok)break;const rr=closestOnSeg(o,[cx,cz]);if(rr.d-hw<mine-.05){ok=false;break}}}
cand.push({q,qc,c:[cx,cz],seg:s.id,side,j,r,w:[],area,L:A.L,ok})}}}
cand.sort((a,b)=>a.r-b.r||b.L-a.L||a.seg-b.seg||a.j-b.j);const cells=[];const grid=new Map();const rowOK=new Set();const K=(x,z)=>(Math.floor(x/6)+1000)*4096+(Math.floor(z/6)+1000);for(const C of cand){if(!C.ok)continue;if(C.r>0&&!rowOK.has(C.seg+':'+C.side+':'+C.j+':'+(C.r-1)))continue;const s1=zcShr(C.q,.985),s2=zcShr(C.qc,.985);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of C.q.concat(C.qc)){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
let hit=false;const keys=[];for(let gx=Math.floor(x0/6);gx<=Math.floor(x1/6)&&!hit;gx++)for(let gz=Math.floor(z0/6);gz<=Math.floor(z1/6);gz++){const k=(gx+1000)*4096+(gz+1000);keys.push(k);const L=grid.get(k);if(!L)continue;for(const D of L){if(zcSAT(s1,D.s1)||zcSAT(s2,D.s2)){hit=true;break}}if(hit)break}
if(hit)continue;C.s1=s1;C.s2=s2;cells.push(C);for(const k of keys){let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(C)}rowOK.add(C.seg+':'+C.side+':'+C.j+':'+C.r)}
for(let k=0;k<cells.length;k++){const C=cells[k];const xs=C.qc.map(p=>p[0]),zs=C.qc.map(p=>p[1]);for(let Z=Math.floor(Math.min(...zs));Z<=Math.floor(Math.max(...zs));Z++)for(let X=Math.floor(Math.min(...xs));X<=Math.floor(Math.max(...xs));X++){if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const i=X+Z*SX;if(own[i]>=0||roadG[i]||roadFoot[i])continue;if(!zcInQuad(C.qc,X+.5,Z+.5))continue;own[i]=k;C.w.push(i)}
if(C.w.length<Math.max(2,Math.round(C.area*.55))){for(const i of C.w)own[i]=-1;C.w.length=0;C.dead=1}else for(const i of C.w)zgrid[i]=1}
if(!net.segs.length){const D=8;for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!roadG[i]||roadG[i]===3)continue;for(let dz=-D;dz<=D;dz++)for(let dx=-D;dx<=D;dx++){const X=x+dx,Z=z+dz;if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const j=X+Z*SX;if(!roadG[j]&&!roadFoot[j])zgrid[j]=1}}}
ZC.cells=cells;zgDirty=false;let n=0;for(let i=0;i<zone.length;i++){const k=zone[i];if(k&&k!==2&&k!==5&&!lotAt[i]&&net.segs.length&&own[i]<0){zone[i]=0;n++}}if(n)ovDirty=true;if(net.segs.length&&netRasterVer===net.ver&&ZC.ver!==net.ver){ZC.ver=net.ver;dropOrphanZones()}}
computeZoneGrid=zcBuild2;zgDirty=true;const LOT_F=[[0,1],[1,0],[0,-1],[-1,0]];function findLotAny(kind,W,D,landTier){const cand=[];for(let i=0;i<zone.length;i++)if(zone[i]===kind&&!lotAt[i]&&(!landTier||kind!==1||homeLevelForLand(landAt(i%SX,(i/SX)|0))===landTier))cand.push(i);if(!cand.length)return null;for(let a=0;a<120;a++){const zi=cand[(Math.random()*cand.length)|0];const sx=zi%SX,sz=(zi/SX)|0;const rots=[0,1,2,3].sort(()=>Math.random()-.5);for(const rot of rots){const[fx,fz]=LOT_F[rot];let x=sx,z=sz;for(let k=0;k<D+2;k++){const nx=x+fx,nz=z+fz;if(nx<3||nz<3||nx>=SX-3||nz>=SZ-3)break;if(zone[nx+nz*SX]!==kind||lotAt[nx+nz*SX])break;x=nx;z=nz}
let r=0;for(let k=1;k<=3;k++){const X=x+fx*k,Z=z+fz*k;if(X<1||Z<1||X>=SX-1||Z>=SZ-1)break;const i=X+Z*SX;if(roadG[i]){r=k;break}if(lotAt[i]||zone[i]&&zone[i]!==kind)break}if(!r)continue;for(const s of[0,-1,1,-2,2,-3,3]){if(Math.abs(s)>W)continue;let x0,z0;if(rot===0){x0=x-(W>>1)+s;z0=z-(D-1)}else if(rot===2){x0=x-(W>>1)+s;z0=z}else if(rot===1){x0=x-(D-1);z0=z-(W>>1)+s}else{x0=x;z0=z-(W>>1)+s}
const lot={id:0,kind,x:x0,z:z0,W,D,rot,y:0,props:[]};const cells=lotCells(lot);let ok=true,mn=99,mx=-99;const hs=[];for(const[cx,cz]of cells){if(cx<3||cz<3||cx>=SX-3||cz>=SZ-3){ok=false;break}const ci=cx+cz*SX;if(zone[ci]!==kind||lotAt[ci]||roadG[ci]||roadFoot[ci]||!buildableCell(cx,cz)){ok=false;break}const g=groundY(cx,cz);mn=Math.min(mn,g);mx=Math.max(mx,g);hs.push(g)}
if(!ok||mx-mn>5)continue;{const xs=cells.map(c=>c[0]),zs=cells.map(c=>c[1]);const X0=Math.min(...xs)-1,X1=Math.max(...xs)+1,Z0=Math.min(...zs)-1,Z1=Math.max(...zs)+1;for(let zz=Z0;zz<=Z1&&ok;zz++)for(let xx=X0;xx<=X1;xx++)if(xx>=0&&zz>=0&&xx<SX&&zz<SZ&&lotAt[xx+zz*SX]){ok=false;break}}if(!ok)continue;const fc=lotCells(lot).filter(([cx,cz])=>!lotCells(lot).some(([ox,oz])=>ox===cx+fx&&oz===cz+fz));let near=false;for(const[cx,cz]of fc){for(let k=1;k<=3;k++){const i=cx+fx*k+(cz+fz*k)*SX;if(roadG[i]){near=true;break}}if(near)break}if(!near)continue;hs.sort((p,q)=>p-q);lot.y=hs[hs.length>>1];{const rg=groundY(x+fx*r,z+fz*r);if(rg>=0)lot.y=clamp(lot.y,rg-1,rg+1)}lot.road=[fx*r,fz*r,rot,r];return lot}}}
return null}
{const _fl2=findLot;findLot=function(kind,W,D,lt){const a=_fl2(kind,W,D,lt);if(a)return a;try{return findLotAny(kind,W,D,lt)}catch(err){logErr&&logErr(err.message,'lot');return null}}}

