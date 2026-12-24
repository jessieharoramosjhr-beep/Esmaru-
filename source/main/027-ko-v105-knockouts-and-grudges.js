/* ===================== [KO v105] KNOCKOUTS AND GRUDGES END ===================== */

/* ===================== [FIGHT v106] FIGHTING: STORY FIGHT, LESSONS AND THE ORIGINALS' SET BEGIN · sol =====================
   Ivo Reed's test (fight id 'test'): a consented fight in the lane by Willa's door, after the latch and before supper.
   It starts from a talk choice, teaches lock-on, strike, kick, guard, step and strong one lesson at a time (Ivo holds back until
   each is learned), cannot kill anyone and is not a crime, and is remembered in Originals standing, the relationship
   score, the grudge record (as a consented test, never a bitter grudge) and the optional fight106 save key.
   Every Original fights with their own set, routed by faction: the staff (juego del palo: long reach, sweeps, parries),
   wrestling (lucha canaria: the clinch becomes a throw that takes you off your feet) and thrown stones. Settlers keep the
   v104/v105 fist set. Poses are placeholder keys (pose.orig) that fall back to an existing pose (pose.st) until Claude B
   animates them. Words are placeholders; Bea's talk:label filter replaces them. */
Object.assign(TALK_LABELS105,{
  'quest.fight.talk':'Hear Ivo out'/*BEA*/,'quest.fight.accept':'Stand and be tested'/*BEA*/,'quest.fight.refuse':'Not now'/*BEA*/,
  'reply.fight.talk':'The paper says this land is empty. Show me you can keep your feet when night comes to that door.'/*BEA*/,
  'reply.fight.refuse':'Then later. I will ask again before supper.'/*BEA*/,'reply.fight.ask':'Steward. The test is still waiting.'/*BEA*/,
  'chapter.fight':'Ivo’s test'/*BEA*/,'goal.fight':'stand Ivo’s test'/*BEA*/,'guide.ivo':'Ivo Reed · the lane'/*BEA*/,
  'objective.fight.need':'Ivo Reed waits in the lane by Willa’s door. Talk to him.'/*BEA*/,
  'objective.fight.ready':'Ivo still wants to test you. Talk to him when you are ready.'/*BEA*/,
  'objective.fight.on':'Stand Ivo’s test. Keep your feet.'/*BEA*/,
  'objective.fight.done':'The test is over. Supper is at 17:15.'/*BEA*/,
  'guide.fight.lockon':'{keys} to fix your eyes on Ivo.'/*BEA*/,
  'guide.fight.strike':'{keys} to strike. Hit him when his staff is not up.'/*BEA*/,'guide.fight.kick':'{keys} to kick. It shoves him back and wears his guard down.'/*GROK*/,
  'guide.fight.guard':'{keys} to guard when his staff comes down.'/*BEA*/,
  'guide.fight.dodge':'His sweep goes under a guard. {keys} to step out of it.'/*BEA*/,
  'guide.fight.heavy':'{keys} for a strong blow. It staggers, but he sees it coming.'/*BEA*/,
  'guide.fight.done':'That is the shape of it. Now keep your feet.'/*BEA*/,
  'fight.clinch':'He has you in a clinch. {keys} to break his grip'/*BEA*/,'fight.stuffed':'Your guard stops the clinch'/*BEA*/,
  'fight.thrown':'Thrown off your feet'/*BEA*/,'fight.swept':'Swept off your feet'/*BEA*/,'fight.parried':'His staff turns your blow aside'/*BEA*/,
  'fight.learned':'Good.'/*BEA*/
});
/* ---------- the Originals' fight set ----------
   wind: seconds of visible wind-up (never under the 0.3 s fairness floor) · dmg: base at tier 1 on Fair, times cbDmg104
   reach: metres · cost: the fighter's stamina · low: passes under a guard, so only a dodge beats it · grab: a clinch that
   becomes a throw unless broken · lie/rise: seconds on the ground, then getting up · pose: Claude B's key, fb: the pose shown now.
   The clinch, for the player, is about 3.7 s and holds them still throughout: reach .5 + hold 1.2 + throw .6 + lie .8 + rise .6.
   contact / tell: normalised k (0-1) of each move's animation. A blow resolves at its contact k, not at the end of the wind,
   so the hit, the combat:hit event and its sound land on the frame the animation connects. The default is 1.0 (the end).
   Claude B drops the real table in with Object.assign(ORIG106.contact,{...}) and Object.assign(ORIG106.tell,{...});
   tell is read for the feint: a feint swaps sides before the tell, so the side shown at the tell is the true one. */
const ORIG106={
  moves:{
    jab:    {wind:.40,dmg:5,reach:2.9,cost:7, item:'staff',pose:'orig.staffJab',    fb:'punch'},
    strike: {wind:.62,dmg:8,reach:2.9,cost:11,item:'staff',pose:'orig.staffStrike', fb:'punch',feint:.15},
    sweep:  {wind:1.1,dmg:6,reach:2.7,cost:14,item:'staff',pose:'orig.staffSweep',  fb:'kick',low:1,lie:.6,rise:.6},
    clinch: {wind:.50,dmg:9,reach:1.7,cost:12,item:'throw',pose:'orig.clinch',      fb:'clinch',grab:1,hold:1.2,throwT:.6,lie:.8,rise:.6},
    stone:  {wind:.70,dmg:5,reach:14, cost:8, item:'stone',pose:'orig.stone',       fb:'punch',range:1},
    riposte:{wind:.32,dmg:5,reach:2.9,cost:6, item:'staff',pose:'orig.staffRiposte',fb:'punch'}
  },
  pick:[['jab',.32],['strike',.34],['sweep',.18],['clinch',.16]],
  keep:[2.1,2.8],far:5,stoneCd:6,cd:[.75,1.35],rec:.42,parry:.3,regen:7,
  guardPose:'orig.staffGuard',parryPose:'orig.staffParry',throwPose:'orig.throw',evadePose:'orig.staffEvade',
  contactDefaults:{jab:1,strike:1,sweep:1,clinch:1,stone:1,riposte:1,throw:1},contact:{},tell:{},evade:.35,evadeCd:2.2,
  /* the test: Ivo is a scrapper (tier 2) once the lessons are done; hpMul tunes the free fight to 40-60 s on Fair */
  test:{tier:2,hpMul:1.4,dmgMul:.55,koT:6,yieldT:80,lessonScale:.35,lessonHp:.5,lessonFloor:40,guardWind:.95,sweepWind:1.25}
};
ORIG106.contact=Object.assign({},ORIG106.contactDefaults,ORIG106.contact);
/* v106 codex: the hit and its sound use the contact frame of the rendered pose. */
function contact106(k){const key=k==='throw'?ORIG106.throwPose:ORIG106.moves[k]?.pose,c=+(ORIG_POSES106.contact[key]??ORIG106.contact[k]);return c>0&&c<=1?c:1}
function tell106(k){const c=+(ORIG_POSES106.tell[ORIG106.moves[k]?.pose]??ORIG106.tell[k]);return c>0&&c<1?c:.5}
/* the short events: combat:down (off your feet a few seconds; combat:ko is a real knockout), combat:parry, combat:dodge */
function combatEv106(name,who,by,extra){try{fireCombatEvent(name,hookCombatPayload102(name,by||null,who,Object.assign({who:hookId102(who),by:by?hookId102(by):null},extra||{})))}catch(_){}}
function fightStyle106(e){if(!e||e.type!=='villager'||!e.v)return 'settlers';if(e._style106)return e._style106;try{return groupOf(e)==='originals'?'originals':'settlers'}catch(_){return 'settlers'}}
function origFighter106(e){return !!(e&&e.brawl&&!(e.brawl.ko>0)&&!e.dead&&!e._hhFight&&fightStyle106(e)==='originals')}
/* staff:false in the clinch and the throw: the staff is grounded or slung while both hands wrestle */
function origPose106(e,key,fb,k,side,extra){side=side<0?-1:1;e._hhCombatPose=Object.assign({st:fb,k:Math.max(0,Math.min(1,k)),side,dir:side>0?1:3,orig:key,staff:!e._staffless111&&!/^orig\.(clinch|throw)/.test(key)},extra||{});e._hhCombatPoseUntil=cbNow()+.5}
/* the settler brain still runs first (stagger, exhaustion, footwork, KO countdown); it is kept from ever starting a swing */
HH.on('cbAI:before',function(e){try{if(!origFighter106(e))return;const B=e._hh31Brawl;if(B){B.cd=Math.max(B.cd||0,1);if(B.phase==='wind'){B.phase='read';B.t=0;e.wind=0}}e.brawl.cd=Math.max(e.brawl.cd||0,1);if(e.brawl.st==='wind'){e.brawl.st='guard';e.brawl.wind=0;e.wind=0}}catch(_){}},{id:'origFreeze106',owner:'sol',order:106});
HH.on('cbAI:filter',function(r,e,dt){try{if(!origFighter106(e))return r;const b=e.brawl;if(b.st==='stagger'||b.st==='grappled'||cbExhausted105(e)||e.stunT>0||e.knT>0)return r;return origBrain106(e,dt)||r}catch(err){try{logErr(err&&err.message,'orig106')}catch(_){}return r}},{id:'origBrain106',owner:'sol',order:106});
function origPick106(e,d,L){const M=ORIG106.moves;if(L)return L.only&&d<=M[L.only].reach+.3?L.only:null;
  const O=e._orig106;if(d>ORIG106.far&&cbNow()>=(O.stoneT||0))return 'stone';
  const ok=ORIG106.pick.filter(([k])=>(!e._staffless111||k==='clinch')&&d<=M[k].reach+(k==='clinch'?1:.2));if(!ok.length)return null;
  let s=0;for(const[,w]of ok)s+=w;let r=Math.random()*s;for(const[k,w]of ok){r-=w;if(r<=0)return k}return ok[ok.length-1][0]}
/* footwork that never steps off a ledge or up a wall (the lane is on a slope above a drop) */
function steer106(e,tx,tz,sp,dt){const dx=tx-e.x,dz=tz-e.z,l=Math.hypot(dx,dz);if(l<.05){e.dirx=e.dirz=0;return true}
  const px=e.x+dx/l*.9,pz=e.z+dz/l*.9;
  /* Codex merge: staff footwork must read the same physical surface as wildlife and the player.
     Keep voxel checks indoors/on constructed floors; natural road heights can differ by several metres. */
  const surface=terrainSupport111(e.x,e.z,e.def?.w??.3),natural=surface!==null&&Math.abs(surface-e.y)<.65;
  const cur=Math.floor(e.y+.05)-1,g=natural?null:groundY(Math.floor(px),Math.floor(pz));
  const safe=natural?traversalStep111(e,e.y,px,pz,{distance:.9,up:1,drop:1.1}).ok:g>=cur-1&&g<=cur+1;
  if(!safe){e.dirx=e.dirz=0;e.wantSp=0;if(e._orig106)e._orig106.side=-e._orig106.side;return false}
  steer(e,tx,tz,sp,dt);return true}
function origBrain106(e,dt){const now=cbNow(),dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;
  const T=COMBAT_TUNING.tiers[cbTier104(e)],O=e._orig106||(e._orig106={ph:'read',t:0,cd:.9,mv:null,k:null,side:1,stam:T.stam,stamMax:T.stam});
  const L=lesson106(e);faceTo(e,dx,dz,9,dt);e.working=false;
  /* v106.1 codex: finish the throw, then let the player complete getting up. */
  if(body106Recovering(P)&&!(O.ph==='throw'&&O.hit)){if(O.grap&&CB.grap===O.grap)CB.grap=null;O.grap=null;O.ph='read';O.t=0;O.cd=Math.max(O.cd,.5);e.wind=e.brawl.wind=0;e.dirx=e.dirz=e.wantSp=0;origPose106(e,'orig.wait','guard',.5,O.side);return true}
  const spend=c=>{O.stam=Math.max(0,O.stam-c)};
  if(O.ph==='wind'){const mv=O.mv,w=Math.max(.3/contact106(O.k),L&&L.wind&&O.k===L.only?L.wind:mv.wind);O.t+=dt;e.wind=O.t;e.brawl.wind=O.t;
    if(O.swapK&&!O.swapped&&O.t>=w*O.swapK){O.swapped=true;O.t=w*COMBAT_TUNING.feintRestart}/* v111 claudeA: the staff pulls back and comes again */
    const shown=O.side;e.cad=shown>0?1:3;origPose106(e,mv.pose,mv.fb,O.t/w,shown,{att:O.k});if(mv.grab&&d>1.25&&!O.hit)steer106(e,P.x,P.z,3.4,dt);else e.dirx=e.dirz=0;/* the clinch closes the gap: the reach */
    if(!O.hit&&O.t>=w*contact106(O.k)){O.hit=true;e.wind=0;e.brawl.wind=0;const res=mv.range?(origStone106(e),'thrown'):d<=mv.reach+.25&&cbClear111(e)?origResolve106(e,mv,O,L):'whiff';O.res=res;if(L)lessonSaw106(e,O.k,res);
      O.cd=(L?L.cd:ORIG106.cd[0]+Math.random()*(ORIG106.cd[1]-ORIG106.cd[0]));if(O.ph!=='wind')return true}
    if(O.t>=w){O.ph='rec';O.t=0}
    return true}
  if(O.ph==='hold'){O.t+=dt;origPose106(e,O.mv.pose,'clinch',Math.min(1,O.t/O.mv.hold),O.side);e.dirx=e.dirz=0;
    if(CB.grap!==O.grap){O.ph='rec';O.t=0;O.grap=null;DOWN106.pin=null;if(L)lessonSaw106(e,'clinch','broke');return true}
    if(O.t>=O.mv.hold){CB.grap=null;O.grap=null;O.ph='throw';O.t=0;O.hit=false}
    return true}
  if(O.ph==='throw'){O.t+=dt;const tt=O.mv.throwT;origPose106(e,ORIG106.throwPose,'grab',Math.min(1,O.t/tt),O.side);e.dirx=e.dirz=0;
    if(!O.hit&&O.t>=tt*contact106('throw')){O.hit=true;const dmg=O.mv.dmg*cbDmg104(e)*(L?ORIG106.test.lessonScale:e._fight106?ORIG106.test.dmgMul:1);
      fireCombatHit102(e,P,{item:'throw',heavy:true,blocked:false,parried:false,damage:dmg,zone:'body',lethal:false,move:'throw'});const free=!e._fight106;cbPlayerHurt(e,dmg,'fists');if(!P.dead&&(free||FIGHT106.on))downPlayer106(O.mv.lie,O.mv.rise,'fight.thrown',e,'throw');else DOWN106.pin=null}/* a test that just ended leaves you lying where cbLose put you */
    if(O.t>=tt){O.ph='rec';O.t=0}
    return true}
  if(O.ph==='evade'){O.t+=dt;origPose106(e,ORIG106.evadePose,'dodge',Math.min(1,O.t/ORIG106.evade),O.side);steer106(e,e.x-dx/d*2+(-dz/d)*O.side,e.z-dz/d*2+(dx/d)*O.side,3.2,dt);if(O.t>=ORIG106.evade){O.ph='read';O.t=0}return true}
  if(O.ph==='rec'){O.t+=dt;origPose106(e,O.mv?O.mv.pose:ORIG106.guardPose,'stumble',1,O.side,{rec:Math.min(1,O.t/ORIG106.rec)});if(O.t>=ORIG106.rec){O.ph='read';O.t=0}return true}
  O.stam=Math.min(O.stamMax,O.stam+ORIG106.regen*dt);O.cd-=dt;
  /* a staff fighter steps back out of a winding blow now and then (not in the lessons) */
  if(!L&&CB.swing&&CB.lock===e&&CB.swing.t<CB.swing.wind*.8&&d<(CB.swing.reach||2)+.6&&now>=(O.evT||0)&&Math.random()<dt*1.2*cbTier104(e)/2){O.evT=now+ORIG106.evadeCd;O.ph='evade';O.t=0;O.side=Math.random()<.5?-1:1;combatEv106('dodge',e,P,{side:O.side});return true}
  /* footwork: hold staff range, back off from a crowding opponent, circle slowly */
  const lo=ORIG106.keep[0],hi=ORIG106.keep[1];
  if(d>hi+.2&&!(L&&L.still)){steer106(e,P.x,P.z,d>ORIG106.far?2.6:2.1,dt)}
  else if(d<lo-.5){steer106(e,e.x-dx/d*1.2,e.z-dz/d*1.2,1.6,dt)}
  else if(!(L&&L.still)){const sd=O.side,tx=e.x-dz/d*sd*1.4+dx/d*(d-(lo+hi)/2)*.5,tz=e.z+dx/d*sd*1.4+dz/d*(d-(lo+hi)/2)*.5;steer106(e,tx,tz,.7,dt)}
  else{e.dirx=e.dirz=0;e.wantSp=0}
  e.cg=O.side>0?1:3;/* the guard he shows is the guard he holds */origPose106(e,ORIG106.guardPose,'guard',.6,O.side);
  if(DOWN106.t>0||DOWN106.pin)O.cd=Math.max(O.cd,.5);/* no blows on someone who is down */
  if(O.cd<=0&&!(L&&!L.only)){const k=origPick106(e,d,L);const mv=k&&ORIG106.moves[k];
    if(mv&&O.stam>=mv.cost){spend(mv.cost);O.k=k;O.mv=mv;O.ph='wind';O.t=0;O.hit=false;O.side=Math.random()<.5?-1:1;O.swapK=!L&&mv.feint&&Math.random()<mv.feint*(1+cbTier104(e)*.3)?tell106(k)*.8:0;O.swapped=false;if(k==='stone')O.stoneT=now+ORIG106.stoneCd}
    else O.cd=.35}
  if(Math.random()<dt*.25)O.side=-O.side;
  return true}
/* one blow from an Original lands, is guarded or is dodged */
function origResolve106(e,mv,O,L){const dodging=!!(CB.dodge&&CB.dodge.t<.34),guarding=!!(CB.block&&CB.breakT<=0&&cbFacing(e)>.2);
  const dmg=mv.dmg*cbDmg104(e)*(L?ORIG106.test.lessonScale:e._fight106?ORIG106.test.dmgMul:1);const ev=(x)=>fireCombatHit102(e,P,Object.assign({item:mv.item,heavy:O.k==='strike'||O.k==='sweep',blocked:false,parried:false,damage:0,zone:mv.low?'legs':'head',lethal:false,move:O.k},x));
  if(mv.grab){if(dodging){cbMsg('Dodged','good');return 'dodged'}
    if(guarding){cbMsg(talkLabel105('fight.stuffed',{faction:'originals'}),'good');fireCombatEvent('grab',hookCombatPayload102('grab',e,P,{broke:true,stuffed:true,item:'throw'}));return 'blocked'}
    O.grap=CB.grap={e,type:'held',t:99,mash:0,need:4,orig106:1};CB.block=false;O.ph='hold';O.t=0;DOWN106.pin={x:P.x,z:P.z};cbMsg(talkLabel105('fight.clinch',{keys:keys106('clinch'),faction:'originals'}),'bad');CBS.grunt();
    fireCombatEvent('grab',hookCombatPayload102('grab',e,P,{broke:false,item:'throw'}));return 'grab'}
  if(mv.low){if(dodging){cbMsg('Dodged','good');ev({damage:0,dodged:true});return 'dodged'}
    ev({damage:dmg});const free=!e._fight106;cbPlayerHurt(e,dmg,'fists');if(!P.dead&&(free||FIGHT106.on))downPlayer106(mv.lie,mv.rise,'fight.swept',e,'staff');return guarding?'under':'hit'}
  if(dodging||guarding){cbDefend(e,dmg,'fists');ev({blocked:!dodging,dodged:dodging});return dodging?'dodged':'blocked'}
  ev({damage:dmg});cbPlayerHurt(e,dmg,'fists');return 'hit'}
/* thrown stones: a slow arc you can guard or dodge */
const STONE106=[];
function origStone106(e){const sx=e.x,sy=e.y+1.6,sz=e.z,dx=P.x-sx,dz=P.z-sz,d=Math.hypot(dx,dz)||1,spd=13,tf=d/spd;STONE106.push({x:sx,y:sy,z:sz,vx:dx/d*spd,vy:(P.y+1.3-sy)/tf+4.9*tf,vz:dz/d*spd,life:3,by:e});try{CBS.swish(false)}catch(_){}}
function stoneTick106(dt){for(const b of STONE106){b.life-=dt;b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(Math.hypot(b.x-P.x,b.z-P.z)<.5&&b.y>P.y&&b.y<P.y+1.9){b.life=0;const e=b.by,L=lesson106(e),dmg=ORIG106.moves.stone.dmg*cbDmg104(e)*(L?ORIG106.test.lessonScale:e._fight106?ORIG106.test.dmgMul:1);
      const ev=x=>fireCombatHit102(e,P,Object.assign({item:'stone',heavy:false,blocked:false,parried:false,damage:0,zone:'head',lethal:false,move:'stone'},x));
      if(CB.dodge&&CB.dodge.t<.34){cbMsg('Dodged','good');ev({dodged:true})}else if(CB.block&&CB.breakT<=0&&cbFacing(e)>.2){CBS.clang();cbMsg('Blocked the stone','good');ev({blocked:true})}else{ev({damage:dmg});if(e.brawl&&!e.dead)cbPlayerHurt(e,dmg,'fists');else _dpBase(dmg,'Thrown stone',e.x,e.z)}continue}
    if(b.y<0||solidAt(Math.floor(b.x),Math.floor(b.y),Math.floor(b.z)))b.life=0}
  for(let i=STONE106.length-1;i>=0;i--)if(STONE106[i].life<=0)STONE106.splice(i,1)}
HH.on('drawProps:before',function(){try{for(const b of STONE106)ibAdd('cube',b.x,b.y,b.z,0,.1,.09,.1,.5,.47,.42,1,0,1,0)}catch(_){}},{id:'stones106',owner:'sol',order:106});
/* off your feet: no swings or guard for a moment, the eye drops to the ground and comes back up */
const DOWN106={t:0,rise:0,eye:null,pin:null};
function downPlayer106(lie,rise,id,by,item){if(P.dead)return;const t=lie+rise;DOWN106.t=Math.max(DOWN106.t,t);DOWN106.rise=rise;DOWN106.pin=DOWN106.pin||{x:P.x,z:P.z};
  combatEv106('down',P,by,{item:item||null,t});const end=body106RecoveryEnd(P);if(end>cbNow()){DOWN106.t=Math.max(DOWN106.t,end-cbNow());DOWN106.rise=BODY106.up}if(DOWN106.eye==null)DOWN106.eye=P.eye;CB.breakT=Math.max(CB.breakT,t);CB.block=false;CB.swing=null;P.vx*=.2;P.vz*=.2;CB.jolt=Math.max(CB.jolt||0,.4);try{cbKick(0,.09)}catch(_){}cbMsg(talkLabel105(id,{faction:'originals'}),'bad');if(PAD.on)rumble(.7,.5,220)}
function downTick106(dt){/* The first-person eye and pin follow the body's recovery clock, including after a pause. */if(DOWN106.eye!=null&&P._b106){DOWN106.t=Math.max(0,body106RecoveryEnd(P)-cbNow())+dt;DOWN106.rise=BODY106.up}const pin=DOWN106.pin;if(pin){if(P.dead||!(DOWN106.t>0||CB.grap&&CB.grap.orig106))DOWN106.pin=null;else{P.x=pin.x;P.z=pin.z;P.vx=P.vz=0}}
  if(DOWN106.eye==null)return;DOWN106.t-=dt;const base=DOWN106.eye;if(DOWN106.t>DOWN106.rise){P.eye+=(base*.4-P.eye)*Math.min(1,dt*10);CB.block=false}else{P.eye+=(base-P.eye)*Math.min(1,dt*6);if(Math.abs(P.eye-base)<.01){P.eye=base;DOWN106.eye=null}}}
/* an Original turns a guarded blow aside with the staff and answers it (tier 2+) */
HH.on('combat:guard',function(p){try{const e=who105(p&&p.who);if(!origFighter106(e)||cbTier104(e)<2||lesson106(e)||e._staffless111)return;const O=e._orig106;if(!O||O.ph!=='read'||Math.random()>=ORIG106.parry)return;
  const mv=ORIG106.moves.riposte;O.k='riposte';O.mv=mv;O.ph='wind';O.t=0;O.hit=false;O.swapK=0;O.side=CB.swing&&CB.swing.side<0?1:-1;combatEv106('parry',e,P,{side:O.side,item:'staff'});CBS.perfect();cbMsg(talkLabel105('fight.parried',{faction:'originals'}),'bad');origPose106(e,ORIG106.parryPose,'parry',.5,O.side);
  fireCombatHit102(P,e,{item:CB.imp105?CB.imp105.label:'fist',heavy:!!(CB.swing&&CB.swing.heavy),blocked:true,parried:true,damage:0,lethal:false})}catch(_){}},{id:'origParry106',owner:'sol',order:106});
/* ---------- Ivo Reed's test ---------- */
const FIGHT106={on:false,e:null,li:-1,learned:false,t:0,real:false,rt:0,holster:null,tier:undefined,endAs:null,askT:0,heard:false,guideT:0};
const FIGHT106S={done:false,outcome:null,yielder:null,day:0,refused:0,heard:false};
const LESSONS106=['lockon','strike','kick','guard','dodge','heavy','done'];/* v111 claudeA: the kick lesson follows the strike */
function fight106Reset(){
  /* v106.1 codex: restore outgoing eye/equipment before discarding the test. */
  if(DOWN106.eye!=null){P.eye=DOWN106.eye;DOWN106.eye=null}
  const e=FIGHT106.e;if(FIGHT106.on){if(typeof FIGHT106.holster==='boolean')CB.holster=FIGHT106.holster;if(CB.lock===e){CB.lock=null;CB.soft=false}if(CB.engaged===e)CB.engaged=null;if(CB.grap&&CB.grap.e===e)CB.grap=null;CB.swing=null;CB.block=false}
  if(e){if(FIGHT106.tier===undefined)delete e._tier104;else e._tier104=FIGHT106.tier;e._fight106=null;e._orig106=null}
  Object.assign(FIGHT106S,{done:false,outcome:null,yielder:null,day:0,refused:0,heard:false});
  Object.assign(FIGHT106,{on:false,e:null,li:-1,learned:false,t:0,real:false,rt:0,holster:null,tier:undefined,endAs:null,askT:0,heard:false,guideT:0,rel0:null,st0:null});
  STONE106.length=0;Object.assign(DOWN106,{t:0,rise:0,eye:null,pin:null});LANE106.key=null;LANE106.spot=null;guide106(null)
}
function ivo106(){try{const e=campaignPerson70('Ivo Reed');if(e&&!e.dead)return e}catch(_){}try{return villagers().find(o=>o&&o.v&&o.v.name==='Ivo Reed'&&!o.dead)||null}catch(_){return null}}
function fightStage106(){try{if(!campaignOn70()||CAMP70.complete||!CAMP70.repair.done||FIGHT106S.done)return false;const q=CAMP70.supper;if(q&&q.status!=='planned')return false;return !!ivo106()}catch(_){return false}}
function fightOpen106(){try{return campaignOn70()&&!CAMP70.complete&&CAMP70.repair.done&&!FIGHT106S.done&&!FIGHT106.on&&!!ivo106()}catch(_){return false}}
function input106(){if(PAD.on)return 'pad';try{if(matchMedia('(pointer:coarse)').matches)return 'touch'}catch(_){}return 'mouse'}
/* the buttons a lesson names, for the input in use (touch and mouse use the on-screen fight buttons) */
function keys106(name){const i=input106();if(i==='pad'){const g=n=>bn(n);return({lockon:'Hold '+g(6),strike:'Press '+g(2),kick:'Press '+g(0),guard:'Hold '+g(7),dodge:'Press '+g(4),heavy:'Hold '+g(5)+' and press '+g(2),clinch:'Tap '+g(1)+' fast'})[name]||''}
  if(i==='touch')return({lockon:'Walk up close to Ivo',strike:'Tap PUNCH',kick:'Tap KICK',guard:'Hold BLOCK',dodge:'Swipe STEP',heavy:'Hold PUNCH',clinch:'Tap GRAB fast'})[name]||'';
  return({lockon:'Walk up close to Ivo',strike:'Left-click',kick:'Press R',guard:'Hold the right button',dodge:'Press Space',heavy:'Hold Shift and left-click',clinch:'Press G fast'})[name]||''}
function guide106(name){let g=document.getElementById('guide106');if(!name){if(g)g.style.opacity='0';return}
  if(!g){g=document.createElement('div');g.id='guide106';g.style.cssText='position:fixed;left:50%;bottom:12%;transform:translateX(-50%);max-width:min(80vw,600px);padding:9px 18px;border-radius:10px;background:rgba(24,17,11,.82);color:#f4e7cf;font:600 clamp(14px,2.2vw,18px)/1.35 Georgia,serif;text-align:center;box-shadow:0 3px 16px rgba(0,0,0,.5);border:1px solid rgba(232,190,120,.45);z-index:60;pointer-events:none;transition:opacity .25s;opacity:0';document.body.appendChild(g)}
  const t=talkLabel105('guide.fight.'+name,{keys:keys106(name),input:input106(),fight:'test',name:'Ivo Reed',faction:'originals'});if(g.textContent!==t)g.textContent=t;g.style.opacity=(inMenu||paused)?'0':'1'}
function lesson106(e){if(!FIGHT106.on||e!==FIGHT106.e||FIGHT106.real)return null;const n=LESSONS106[FIGHT106.li]||'lockon',T=ORIG106.test;
  if(FIGHT106.learned)return{name:n,still:1};
  if(n==='guard')return{name:n,only:'strike',wind:T.guardWind,cd:1.6};if(n==='dodge')return{name:n,only:'sweep',wind:T.sweepWind,cd:1.9};return{name:n,still:n!=='lockon'}}
function lessonShow106(){const n=LESSONS106[FIGHT106.li];FIGHT106.learned=false;FIGHT106.t=0;guide106(n);HH.run('tutorial:step',{fight:'test',name:n,learned:false})}
function lessonDone106(n){if(!FIGHT106.on||FIGHT106.real||FIGHT106.learned||LESSONS106[FIGHT106.li]!==n)return;FIGHT106.learned=true;FIGHT106.t=0;if(n==='lockon'){CB.lock=FIGHT106.e;CB.soft=false;CB.engaged=FIGHT106.e}/* from here LT guards: the fight holds the lock */if(n!=='done')cbMsg(talkLabel105('fight.learned',{lesson:n}),'good');HH.run('tutorial:step',{fight:'test',name:n,learned:true})}
function lessonSaw106(e,k,res){const L=lesson106(e);if(!L)return;if(L.name==='guard'&&k==='strike'&&res==='blocked')lessonDone106('guard');if(L.name==='dodge'&&k==='sweep'&&(res==='dodged'||res==='whiff'&&CB.dodgeCd>-.4))lessonDone106('dodge')}
/* v106 codex: a consented test starts in clear lane space, even when Ivo's approach path is blocked by a house. */
function stageTest106(e){
  const lane=laneSpot106();if(!lane)return false;
  const clear=q=>q&&!camSolid106(q.x,q.y+1,q.z,.35)&&!cameraBlocked104(q.x,q.y+1.4,q.z,.25);
  let pair=null;
  for(const [ox,oz]of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[3,2],[-3,2]]){
    const a=accessStand63(Math.floor(lane.x+ox),Math.floor(lane.z+oz),lane.y);if(!clear(a))continue;
    for(const [dx,dz]of [[0,2],[2,0],[-2,0],[0,-2],[2,2],[-2,2]]){
      const b=accessStand63(Math.floor(a.x+dx),Math.floor(a.z+dz),a.y);if(!clear(b)||Math.abs(a.y-b.y)>1||Math.hypot(a.x-b.x,a.z-b.z)<1.8)continue;
      if(!los105([a.x,a.y+1.4,a.z],[b.x,b.y+1.4,b.z]))continue;pair={a,b};break;
    }if(pair)break;
  }
  if(!pair)return false;
  const need=Math.hypot(e.x-lane.x,e.z-lane.z)>3||!clear(e)||!clear({x:P.x,y:P.y,z:P.z})||!los105([P.x,P.y+1.4,P.z],[e.x,e.y+1.4,e.z]);
  if(!need)return true;
  const {a,b}=pair,generation=startGeneration105;fade105(true,80);
  Object.assign(e,{x:a.x,y:a.y,z:a.z,vx:0,vy:0,vz:0});if(e.v)e.v.path=null;
  Object.assign(P,{x:b.x,y:b.y,z:b.z,vx:0,vy:0,vz:0,fall:0,onGround:true,yaw:Math.atan2(-(a.x-b.x),-(a.z-b.z)),pitch:0});
  e.yaw=Math.atan2(-(b.x-a.x),-(b.z-a.z));
  setTimeout(()=>{if(generation===startGeneration105)fade105(false,250)},160);return true;
}
function startTest106(){const e=ivo106();if(!e||FIGHT106.on||!fightOpen106())return false;
  stageTest106(e);
  Object.assign(FIGHT106,{on:true,e,li:0,learned:false,t:0,real:false,rt:0,endAs:null,holster:CB.holster,tier:e._tier104,rel0:law.rel[e.v.name]||0,st0:(()=>{try{return standing('originals')}catch(_){return null}})()});
  e._tier104=1;e._fight106=1;e.flee=null;e.watchFight=null;CB.holster=true;CB.swing=null;
  e.brawl=null;cbBrawl(e,'them');if(!e.brawl){FIGHT106.on=false;e._fight106=null;CB.holster=FIGHT106.holster;return false}
  e.brawl.who='them';FIGHT105.started[hookId102(e)]=1;e._orig106=null;CB.lock=null;CB.soft=false;
  HH.run('fight:start',{id:'test',with:hookId102(e)});lessonShow106();return true}
function endTest106(outcome,yielder){if(!FIGHT106.on)return;const e=FIGHT106.e;FIGHT106.on=false;guide106(null);STONE106.length=0;if(CB.grap&&CB.grap.orig106)CB.grap=null;DOWN106.pin=null;DOWN106.t=0;
  if(e){if(FIGHT106.tier===undefined)delete e._tier104;else e._tier104=FIGHT106.tier;e._fight106=null;e._orig106=null;if(e.v&&e.v.ko105)e.v.ko105.pending=0}
  /* v106 codex: a completed consented test releases the combat camera and HUD. */
  if(CB.engaged===e)CB.engaged=null;if(CB.lock===e){CB.lock=null;CB.soft=false}CB.swing=null;CB.block=false;CB.msgT=0;const message=document.getElementById('cbMsg');if(message)message.style.opacity='0';
  /* v106 codex: releasing the last held strike after the test must not start another fight. */
  releaseHeldInput();RDP.xw=null;PAD61.neutral=true;
  CB.holster=FIGHT106.holster;Object.assign(FIGHT106S,{done:true,outcome,yielder:yielder||null,day:dayCount});
  /* remembered: a consented test, never a bitter grudge */
  const rel={win:6,lose:2,stopped:0},ivoYield=outcome==='yield'&&yielder==='ivo',youYield=outcome==='yield'&&yielder==='player';
  /* the blows themselves cost nothing: the score returns to where it was before the test, plus the test's own change */
  try{if(e&&e.v){law.rel[e.v.name]=(FIGHT106.rel0!=null?FIGHT106.rel0:(law.rel[e.v.name]||0))+(ivoYield?4:youYield?-2:(rel[outcome]||0));const g=e.v.grudge105||{n:0};g.test=outcome;g.td=dayCount;g.by=g.by||'player';e.v.grudge105=g}}catch(_){}
  try{let n=outcome==='win'?3:ivoYield?2:youYield?-1:0;if(FIGHT106.st0!=null){const drift=standing('originals')-FIGHT106.st0;if(drift<0)n-=drift}if(n)addStanding('originals',n,'Ivo’s test in the lane',{witnessed:true})}catch(_){}
  HH.run('fight:end',{id:'test',outcome,yielder:outcome==='yield'?yielder:null});
  if(typeof STORY106==='undefined'&&e){try{npcSay(e,outcome==='win'?'You kept your feet.':outcome==='lose'?'Get up. Night will not help you up.':ivoYield?'Enough. I have seen what I needed.':'Another time.',3600)}catch(_){}}}
HH.on('combat:end',function(p){try{if(!FIGHT106.on||!FIGHT106.e)return;const id=hookId102(FIGHT106.e);if(p.defender!==id&&p.attacker!==id)return;const E=FIGHT106.endAs;
  if(E)endTest106(E.outcome,E.yielder);else if(p.outcome==='win')endTest106('win',null);else if(p.outcome==='loss')endTest106('lose',null);else if(p.outcome==='fled')endTest106('yield','player');else endTest106('stopped',null)}catch(_){}},{id:'fightEnd106',owner:'sol',order:-8000});
HH.on('combat:ko',function(p){try{if(!FIGHT106.on)return;const e=who105(p.listener);if(e!==FIGHT106.e)return;if(e.v.ko105)e.v.ko105.test='test';if(e.brawl)e.brawl.ko=Math.min(e.brawl.ko,ORIG106.test.koT);guide106(null)}catch(_){}},{id:'fightKo106',owner:'sol',order:107});
HH.on('combat:hit',function(p){try{if(!FIGHT106.on||FIGHT106.real||p.attacker!==hookId102(P)||p.defender!==hookId102(FIGHT106.e))return;const n=LESSONS106[FIGHT106.li];
  if(n==='strike'&&!p.heavy&&p.move!=='kick')lessonDone106('strike');/* a guarded strike still counts: the lesson is the button */if(n==='kick'&&p.move==='kick')lessonDone106('kick');if(n==='heavy'&&p.heavy&&p.move!=='kick')lessonDone106('heavy')}catch(_){}},{id:'fightHit106',owner:'sol',order:106});
HH.on('killEnt:gate',function(e){if(FIGHT106.on&&e===FIGHT106.e)return false},{id:'fightNoKill106',owner:'sol',order:106});
HH.on('tick:after',function(dt){try{dt=dt||.016;if(STONE106.length)stoneTick106(dt);downTick106(dt);if(!running)return;
  if(!FIGHT106.on){if(FIGHT106S.heard&&fightOpen106()&&!inMenu&&cbNow()>FIGHT106.askT){const e=ivo106();if(e&&Math.hypot(e.x-P.x,e.z-P.z)<10){FIGHT106.askT=cbNow()+60;try{npcSay(e,talkLabel105('reply.fight.ask',{n:FIGHT106S.refused}),3200)}catch(_){}}}return}
  const e=FIGHT106.e;if(!e||e.dead||!e.brawl){FIGHT106.endAs=FIGHT106.endAs||{outcome:'stopped'};endTest106(FIGHT106.endAs.outcome,FIGHT106.endAs.yielder);return}
  if(e.brawl.ko>0){guide106(null);return}
  const T=ORIG106.test;if(!FIGHT106.real){e.brawl.hp=Math.max(e.brawl.hp,e.brawl.hpMax*T.lessonHp);if(P.hp<T.lessonFloor)P.hp=T.lessonFloor;
    const n=LESSONS106[FIGHT106.li];FIGHT106.t+=dt;FIGHT106.guideT-=dt;if(FIGHT106.guideT<=0&&!FIGHT106.learned){FIGHT106.guideT=.5;guide106(n)}
    if(n==='lockon'&&!FIGHT106.learned&&CB.lock===e&&(!PAD.on||!CB.soft))lessonDone106('lockon');
    if(n==='done'&&!FIGHT106.learned&&FIGHT106.t>3)lessonDone106('done');
    if(FIGHT106.learned&&FIGHT106.t>1.2){if(n==='done'){FIGHT106.real=true;FIGHT106.rt=0;guide106(null);e._tier104=T.tier;e.brawl.hp=e.brawl.hpMax=Math.round(cbBrawlHp105(e)*T.hpMul);P.hp=Math.max(P.hp,80);P.stam=100;if(e._hh31Brawl)e._hh31Brawl.stam=e._hh31Brawl.stamMax}
      else{FIGHT106.li++;lessonShow106()}}
    if(inMenu)guide106(null)}
  else{if(P.hp<14&&!P.dead){P.hp=14;try{cbLose(e)}catch(_){}return}
    FIGHT106.rt+=dt;if(FIGHT106.rt>T.yieldT&&!(e.brawl.ko>0)){/* game seconds, not wall time */FIGHT106.endAs={outcome:'yield',yielder:'ivo'};cbEndBrawl(e,'')}}}catch(err){try{logErr(err&&err.message,'fight106')}catch(_){}}},{id:'fight106',owner:'sol',order:106});
/* the talk: Hear Ivo out, then Stand and be tested or Not now (he asks again); first on Ivo while the test is open */
HH.on('actionsFor:filter',function(a){try{if(!Array.isArray(a)||!fightOpen106())return a;const e=tgtEnt&&tgtEnt.v&&!tgtEnt.dead?tgtEnt:null;if(!e||e!==ivo106()||!nearStoryActor69(e))return a;
  const acc=act105('quest.fight.accept',{},()=>startTest106(),{story105:1}),ref=act105('quest.fight.refuse',{},refuseTest106,{story105:1});
  const q=FIGHT106S.heard?[acc,ref]:[act105('quest.fight.talk',{},()=>hearIvo106(e),{story105:1})];const seen=new Set(q.map(x=>x.id105));
  const out=[...q,...a.filter(x=>!seen.has(x.id105))];out.name=a.name;out.icon=a.icon;return out}catch(_){return a}},{id:'fightActs106',owner:'sol',order:106});
function hearIvo106(e){const generation=startGeneration105;FIGHT106S.heard=true;const line=talkLabel105('reply.fight.talk',{fight:'test',name:'Ivo Reed',faction:'originals'});
  /* his ask is a story card with the two answers on it; the pie is the fallback */
  if(typeof playStoryScene69==='function'){try{playStoryScene69({id:'fight106-ask',actor:e,title:e.v.name,line,choices:[
    {id:'accept',text:talkLabel105('quest.fight.accept'),run:()=>{endStoryScene69(true);startTest106()}},
    {id:'refuse',text:talkLabel105('quest.fight.refuse'),run:()=>{endStoryScene69(true);setTimeout(()=>{if(generation!==startGeneration105)return;try{refuseTest106()}catch(_){}},350)/* after the farewell line of the card */}}]});return true}catch(_){}}
  try{npcSay(e,line,5200)}catch(_){}
  const o=[act105('quest.fight.accept',{},()=>startTest106(),{story105:1}),act105('quest.fight.refuse',{},refuseTest106,{story105:1})];o.name=e.v.name;setTimeout(()=>{try{if(generation===startGeneration105&&running&&!FIGHT106.on)openPie(o)}catch(_){}},60);return true}
function refuseTest106(){FIGHT106S.refused++;FIGHT106S.heard=true;FIGHT106.askT=cbNow()+45;const e=ivo106();
  if(typeof beaFightRefuse106==='function'){try{beaFightRefuse106()}catch(_){}}else if(e){try{npcSay(e,talkLabel105('reply.fight.refuse'),3400)}catch(_){}}return true}
/* Ivo waits in the lane outside Willa's door (never across her threshold) while the test is the step */
const LANE106={key:null,spot:null};
function laneSpot106(){const h=campaignHome70(0);if(!h||!h.door)return null;const k=h.index+':'+h.door.x+','+h.door.z;if(LANE106.key===k&&LANE106.spot)return LANE106.spot;
  const s=VALE63.structures[h.structure??h.index];let ox=0,oz=1;if(s){ox=h.door.x-(s.x+s.W/2);oz=h.door.z-(s.z+s.D/2);const l=Math.hypot(ox,oz)||1;ox/=l;oz/=l}
  const fl=typeof floraPlan90==='function'?floraPlan90():[],clear=p=>!fl.some(f=>f.kind!=='rush'&&Math.hypot(f.x-p.x,f.z-p.z)<1.8*f.s+.6);/* not inside a cardón or tabaiba */
  let spot=null;for(const r of[4,4.5,3.5,5,3,5.5,6])for(const sd of[1.2,-1.2,0,2.4,-2.4]){if(spot)break;const x=h.door.x+ox*r-oz*sd,z=h.door.z+oz*r+ox*sd;const p=accessStand63(Math.floor(x),Math.floor(z),h.door.y);if(p&&clear(p))spot=p}
  LANE106.key=k;LANE106.spot=spot||{x:h.door.x+ox*4,y:h.door.y,z:h.door.z+oz*4};return LANE106.spot}
HH.on('civicWant:filter',function(b,e,want,hr){try{if(e&&!e.brawl&&!FIGHT106.on&&hr>=6&&hr<20&&fightStage106()&&e===ivo106())return 'test106'}catch(_){}return b},{id:'ivoWant106',owner:'sol',order:106});
HH.on('civicCase:filter',function(r,e,dt){try{if(!e||!e.v||e.v.cur!=='test106')return r;const s=laneSpot106();if(!s)return r;leaveService66(e);e.hidden=false;e.v.sleeping=false;e.v.act='Waiting in the lane';
  const far=Math.hypot(e.x-s.x,e.z-s.z);if(far>1.7){const st=goTo(e,'ivo106',()=>({goal:nearGoal(s.x,s.z,s.y,1),gx:s.x,gy:s.y,gz:s.z}),dt);if(st==='fail'&&Math.hypot(P.x-e.x,P.z-e.z)>30)safeStandTeleport103(e,Math.floor(s.x),Math.floor(s.y),Math.floor(s.z));return true}
  e.dirx=e.dirz=e.wantSp=0;const dx=P.x-e.x,dz=P.z-e.z;if(Math.hypot(dx,dz)<9)faceTo(e,dx,dz,4,dt);return true}catch(_){return r}},{id:'ivoLane106',owner:'sol',order:106});
HH.on('extSave:filter',function(d){try{if(d&&(FIGHT106S.done||FIGHT106S.heard||FIGHT106S.refused))d.fight106={done:FIGHT106S.done,outcome:FIGHT106S.outcome,yielder:FIGHT106S.yielder,day:FIGHT106S.day,refused:FIGHT106S.refused,heard:FIGHT106S.heard}}catch(_){}return d},{id:'fightSave106',owner:'sol',order:106});
HH.on('extLoad:filter',function(r,d){try{fight106Reset();const f=d&&d.fight106;if(f&&typeof f==='object')Object.assign(FIGHT106S,{done:!!f.done,outcome:f.outcome||null,yielder:f.yielder||null,day:+f.day||0,refused:+f.refused||0,heard:!!f.heard})}catch(_){}return r},{id:'fightLoad106',owner:'sol',order:106});
HH.on('startGame:before',function(){fight106Reset()},{id:'fightReset106',owner:'sol',order:106});
/* time:phase {phase, prev} when the day turns (dawn 5-7, day 7-18, dusk 18-20.5, night), for day ambience and music */
const PHASE106={p:null};
function dayPhase106(h){return h>=5&&h<7?'dawn':h>=7&&h<18?'day':h>=18&&h<20.5?'dusk':'night'}
HH.on('tick:after',function(){try{if(!running)return;const p=dayPhase106(gameHour());if(p!==PHASE106.p){const prev=PHASE106.p;PHASE106.p=p;HH.run('time:phase',{phase:p,prev})}}catch(_){}},{id:'timePhase106',owner:'sol',order:107});
HH.on('startGame:before',function(){PHASE106.p=null},{id:'timePhaseReset106',owner:'sol',order:107});
if(QA102)window.FIGHT106=FIGHT106;
/* ===================== [FIGHT v106] FIGHTING: STORY FIGHT, LESSONS AND THE ORIGINALS' SET END ===================== */

/* ===== [OPENING v106] BEGIN · owner-supplied art, skippable reels · codex ===== */
const OPENING_ART106=[{"tag":"ruts","src":"images/opening/01-ruts.jpg","dur":8},{"tag":"stained-gold","src":"images/opening/02-stained-gold.jpg","dur":8},{"tag":"charter-thumb","src":"images/opening/03-charter-thumb.jpg","dur":8},{"tag":"gil-share","src":"images/opening/04-gil-share.jpg","dur":8},{"tag":"sea-chest","src":"images/opening/05-sea-chest.jpg","dur":8},{"tag":"seven-hands","src":"images/opening/06-seven-hands.jpg","dur":8},{"tag":"green-shoulder","src":"images/opening/07-green-shoulder.jpg","dur":8},{"tag":"name-taken","src":"images/opening/08-name-taken.jpg","dur":8},{"tag":"to-shore","src":"images/opening/09-to-shore.jpg","dur":8},{"tag":"landfall","src":"images/opening/10-landfall.jpg","dur":8},{"tag":"willa-door","src":"images/opening/11-willa-door.jpg","dur":8},{"tag":"boat-away","src":"images/opening/12-boat-away.jpg","dur":8},{"tag":"title","src":"images/opening/13-title.jpg","dur":7}];
const OPENING_IMAGES106=new Map();
/* 1.10.1: the 13 opening pictures (~780 KB) download after the title screen is up, not during startup.
   A picture asked for earlier (the player starts First Light at once) starts the download straight away. */
function openingLoad106(){for(const shot of OPENING_ART106){const im=OPENING_IMAGES106.get(shot.tag);if(im&&!im.getAttribute('src'))im.src=shot.src}}
addEventListener('load',()=>setTimeout(openingLoad106,1500),{once:true});
for(const shot of OPENING_ART106){const im=new Image();im.decoding='async';OPENING_IMAGES106.set(shot.tag,im);
  PL86.plates[shot.tag]=(c,w,h,t,u)=>{
    c.fillStyle='#0d0a08';c.fillRect(0,0,w,h);if(!im.getAttribute('src'))openingLoad106();if(!im.complete||!im.naturalWidth)return;
    const z=S.reduce?1:1+.018*Math.sin(Math.min(1,u)*Math.PI/2),scale=Math.min(w/im.naturalWidth,h/im.naturalHeight)*z;
    const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale,dx=S.reduce?0:(u-.5)*Math.max(0,iw-w)*.2;
    c.drawImage(im,(w-iw)/2+dx,(h-ih)/2,iw,ih);
  };
}
function openingShots106(from,to){return OPENING_ART106.slice(from,to).map((row,i)=>plateShot86(row.tag,row.dur,{cut:i?'fade':'cut',caption:row.tag==='title'?'':caption105(row.tag),...(row.tag==='gil-share'?{caption2:caption105((playerDNA().sex||'')==='f'?'gil-share-f':'gil-share-m')}:{})}))}
const OPENING_BEATS106={'stained-gold':[['coin',.38]],'charter-thumb':[['seal',.5]],'sea-chest':[['lid',.5]],landfall:[['boot',.55]]};
let openingBeatKey106='',openingBeatsDone106=new Set();
HH.on('tick:before',function(){if(!CINE84.on)return;const shot=CINE84.shots[CINE84.i];if(!shot)return;
  const key=CINE84.name+':'+CINE84.i;if(key!==openingBeatKey106){openingBeatKey106=key;openingBeatsDone106.clear()}
  for(const [name,at]of OPENING_BEATS106[shot.tag]||[])if(!openingBeatsDone106.has(name)&&CINE84.st>=shot.dur*at){openingBeatsDone106.add(name);HH.run('cine:beat',{name,beat:name,tag:shot.tag})}
},{id:'codex-opening106-beats',owner:'codex',order:-106});
{const st=document.createElement('style');st.id='opening106';st.textContent=`


#cine84 .skip106{position:absolute;z-index:3;right:max(16px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));pointer-events:auto;min-height:44px;padding:10px 17px;border:1px solid #d7bd8a66;border-radius:6px;background:#17120dd9;color:#f4e8ce;font:600 14px/1.2 Georgia,serif;cursor:pointer}
#cine84 .skip106:hover,#cine84 .skip106:focus-visible{background:#3d2d1e;outline:2px solid #e4c588;outline-offset:2px}
#guide106{top:max(62px,14vh)!important;bottom:auto!important;max-width:min(74vw,600px)!important}
#cine84 .hint{display:none}#cine84 .cap{left:8vw;right:8vw;bottom:max(18px,env(safe-area-inset-bottom));padding:9px 12px;border-radius:5px;background:#100c09bd;font-size:clamp(14px,1.8vw,20px);text-shadow:0 1px 3px #000}
@media(max-height:480px){#cine84 .cap{left:7vw;right:7vw;bottom:12px;padding:7px 10px;font-size:14px}}
body:has(#guide106[style*="opacity: 1"]) #interact{visibility:hidden}
`;document.head.appendChild(st)}
/* ===== [OPENING v106] END ===== */

/* codex: restored executable access/pet modules that an earlier merge placed inside opening CSS. */
/* ===================== [ACCESS v107] DOOR LANES AND DOORWAY APPROACH BEGIN · claudeA ===================== */
/* Round houses have a one-cell doorway in a thick stone ring, and the turf berm left only a one-cell trench in front of it.
   Walking up a little off-centre, autojump lifted you onto the berm and the lintel stopped you: you had to wiggle (glitch) in.
   The lane in front of every door is now three cells wide, and walking at any door lines you up with it. To claudeB/sol: collision/interaction edit, outside my area. */
const ACCESS107={lanes:false,toastT:0};
function doorLane107(h){if(!h||!h.style81||h.removed)return 0;const g=h.y;let n=0;
  for(let v=N81;v<=N81+1;v++)for(const du of[-1,1]){const X=h.x+MID81+du,Z=h.z+v;if(!inB(X,g+1,Z))continue;
    for(let y=g+1;y<=g+2;y++){const b=get(X,y,Z);if((b===BID.grass||b===BID.dirt)&&!pcell.has(IDX(X,y,Z))){setBlock(X,y,Z,AIR);n++}}
    const f=get(X,g,Z);if(f===BID.grass||f===BID.dirt){setBlock(X,g,Z,BID.cpath);n++}
    h.blocks=h.blocks.filter(([x,y,z])=>!(x===X&&z===Z&&y>g))}
  return n}
function doorAssist107(dt){ACCESS107.toastT=Math.max(0,ACCESS107.toastT-dt);
  if(!running||inMenu||paused||bmOn||IN.on||P.dead||P.flying||SURV63.pending||CINE69.scene||DLG||(typeof riding==='function'&&riding())||body106Recovering(P))return;
  const[kx,kz]=kbMove();let ix=inp.mx+kx,iz=inp.mz+kz;const mag=Math.hypot(ix,iz);if(mag<.3)return;if(mag>1){ix/=mag;iz/=mag}
  const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),wx=-sy*iz+cy*ix,wz=-cy*iz-sy*ix;
  let p=null,bd=12.25;for(const q of props){if(q.tid!=='door')continue;const dx=P.x-q.x-.5,dz=P.z-q.z-.5,dd=dx*dx+dz*dz;if(dd<bd){bd=dd;p=q}}
  if(!p)return;const alongZ=(p.rot|0)%2===0,cx=p.x+.5,cz=p.z+.5,along=alongZ?P.z-cz:P.x-cx,lat=alongZ?P.x-cx:P.z-cz,wa=alongZ?wz:wx,wl=alongZ?wx:wz;
  if(Math.abs(along)>3.2||Math.abs(lat)>1.4||P.y<p.y-.6||P.y>p.y+1.6)return;
  if(-wa*Math.sign(along||1)<.35||Math.abs(wl)>Math.abs(wa)*1.3)return;/* only when heading through the doorway, not strolling past it */
  if(psolid[IDX(p.x,p.y,p.z)]){if(Math.abs(along)<1.4&&!ACCESS107.toastT){ACCESS107.toastT=4;toast('door107','The latchstring is pulled in and the bar is down.',2600)}return}
  if(p.open105===false&&Math.abs(along)<1.8)door105(p);/* never walk through a shut leaf */
  const k=Math.min(1,dt*9),nl=lat*(1-k),nx=alongZ?cx+nl:P.x,nz=alongZ?P.z:cz+nl;
  if(!coll(nx,P.y,nz,P.hw,P.h)){P.x=nx;P.z=nz;return}
  const back=Math.sign(along||1)*.12,bx=alongZ?nx:nx+back,bz=alongZ?nz+back:nz;if(!coll(bx,P.y,bz,P.hw,P.h)){P.x=bx;P.z=bz}}
HH.on('tick:after',function(dt){try{if(!ACCESS107.lanes&&running&&VALE63.made){ACCESS107.lanes=true;let n=0;for(const h of VALE63.structures)n+=doorLane107(h);if(n)worldVer++}
  doorAssist107(typeof dt==='number'&&dt<1?dt:.016)}catch(err){logErr?.(err&&err.message,'access107')}},{id:'claudeA-access107',owner:'claudeA',order:120});
HH.on('startGame:before',function(){ACCESS107.lanes=false;ACCESS107.toastT=0},{id:'claudeA-access107-reset',owner:'claudeA',order:120});
/* ===================== [ACCESS v107] DOOR LANES AND DOORWAY APPROACH END ===================== */

/* ===================== [LIFE v107] JESSIE'S STRAYS: TWO CATS AND TWO DOGS BEGIN · claudeA ===================== */
/* Jessie's own animals as village strays: Mantecas (old cream longhair, loafs and sprawls), Cheto (orange tabby, ringed tail),
   Sofia (shaggy grey dog, no tail) and Lolo (little blonde dog, big ears). Used to people but shy: they trail you, then move off when you walk up.
   The cats share a dish morning and evening, the dogs play tug with a rag, and all four sleep by the nearest fire at night. Drawn with the painted ellipsoid batch; not entities, so they are never targets, food or saved.
   Their own seeded random keeps same-seed boots identical. Only these four can be killed and butchered; each is back the next morning. To sol: no gameplay hooks; to claudeB: bodies are mine for now, take them over if you like. */
const STRAY107={list:[],seed:0,on:false};
const STRAY_KINDS107={
  cream:{name:'Mantecas',breed:'old cream longhair',lowTail:true,species:'cat',hp:2,meat:1,pet:'cat',speed:.3,base:[.9,.73,.52],light:[.97,.88,.72],dark:[.78,.58,.38],nose:[.78,.52,.5],iris:[.72,.6,.25],weights:[.2,.15,.45,.2],sleepy:true,long:true,sprawls:true},
  tabby:{name:'Cheto',breed:'orange tabby',prowl:true,species:'cat',hp:2,meat:1,pet:'cat',speed:.75,base:[.86,.5,.22],light:[.96,.74,.5],dark:[.6,.28,.09],nose:[.9,.56,.52],iris:[.78,.62,.18],weights:[.5,.15,.15,.2],stripes:true},
  grey:{name:'Sofia',breed:'shaggy grey dog',shuffle:true,species:'dog',hp:3,meat:2,pet:'dog',speed:.85,base:[.36,.36,.36],light:[.7,.7,.68],dark:[.14,.14,.15],nose:[.04,.04,.04],iris:[.05,.04,.04],weights:[.55,.25,.15,.05],shaggy:true,noTail:true},
  blonde:{name:'Lolo',breed:'little blonde dog',species:'dog',hp:2,meat:1,pet:'dog',speed:.95,base:[.88,.76,.58],light:[.97,.95,.9],dark:[.74,.6,.44],nose:[.12,.08,.07],iris:[.04,.03,.03],inner:[.86,.62,.52],weights:[.45,.15,.1,.3],perky:true}};
function strayRand107(){let t=STRAY107.seed=(STRAY107.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
function strayStand107(x,z,y){
 const support=terrainSupport111(x,z,.13);
 if(support!==null){if(Math.abs(support-y)>1.1||waterAt(x,support+.2,z)||bodyBlocked111(x,support+.001,z,.13,.4,true))return null;return support+.001;}
 const fx=Math.floor(x),fz=Math.floor(z);for(const dy of[0,1,-1]){const yy=Math.floor(y+.01)+dy;if(standOK(fx,yy,fz)&&!waterAt(x,yy+.2,z))return yy+.001}return null}
function strayCentre107(){const h=town.hall;return h?{x:h.cx??h.x,z:h.cz??h.z}:{x:spawnPt.x,z:spawnPt.z}}
function straySpawn107(){STRAY107.list.length=0;STRAY107.seed=(Number(SEED)||1)*2654435761|0;STRAY107.bowl=null;{const c=strayCentre107();for(let r=2.5;r<9&&!STRAY107.bowl;r+=.75)for(let k=0;k<8;k++){const a=k*.785+.4,x=Math.floor(c.x+Math.cos(a)*r)+.5,z=Math.floor(c.z+Math.sin(a)*r)+.5,g=groundY(Math.floor(x),Math.floor(z));const y=g>0?strayStand107(x,z,g+1):null;if(y!=null&&!pcell.has(IDX(Math.floor(x),Math.floor(y),Math.floor(z)))){STRAY107.bowl={x,y,z};break}}}for(const kind of['cream','tabby','grey','blonde'])strayPlace107(kind)}
function strayPlace107(kind){const c=strayCentre107();{for(let tries=0;tries<60;tries++){const a=strayRand107()*6.2832,r=6+strayRand107()*10,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,fx=Math.floor(x),fz=Math.floor(z);if(fx<3||fz<3||fx>=SX-3||fz>=SZ-3)continue;const g=groundY(fx,fz);if(g<1)continue;const y=strayStand107(x,z,g+1);if(y==null)continue;
    STRAY107.list.push({kind,K:STRAY_KINDS107[kind],hp:STRAY_KINDS107[kind].hp,x,y,z,yaw:strayRand107()*6.2832,st:'idle',t:1+strayRand107()*3,ph:strayRand107()*6,sp:0,wag:0});break}}}
function strayNight107(){const h=gameHour();return h>=21||h<6}
function strayMeal107(){const h=gameHour();return h>=7&&h<8.5||h>=17.5&&h<19}
/* the fire they sleep by: the nearest lit outdoor fire to the village centre, else any lit fire, else the hall */
function strayFire107(){const c=strayCentre107();let best=null,bd=1e9;for(const p of props){if(!p.t||!(p.t.emit>0)||!['bonfire','hearth','campfire','firepit'].includes(p.tid))continue;if(p.tid!=='bonfire'&&!p.lightKey)continue;const out=sunFrac(Math.floor(p.cx),p.y+1,Math.floor(p.cz))>=1?0:40,d=Math.hypot(p.cx-c.x,p.cz-c.z)+out;if(d<bd){bd=d;best=p}}return best?{x:best.cx,z:best.cz,r:Math.max(best.W||1,best.D||1)/2+1.1}:{x:c.x,z:c.z,r:2.2}}
function strayGoto107(a,x,z,st,t){a.st=st;a.tx=x;a.tz=z;a.arrived=false;a.t=t;a.detour=0}
function strayPick107(a){a.arrived=false;a.restPose=null;a.eating=false;const i=STRAY107.list.indexOf(a),dP=Math.hypot(P.x-a.x,P.z-a.z);
  if(strayNight107()){const f=strayFire107(),ang=i*1.57+.6;strayGoto107(a,f.x+Math.cos(ang)*f.r,f.z+Math.sin(ang)*f.r,'sleep',60);a.restPose=a.K.sprawls?'sprawl':'loaf';return}
  if(a.K.species==='cat'&&strayMeal107()&&STRAY107.bowl){const b=STRAY107.bowl,side=a.kind==='cream'?-.22:.22;strayGoto107(a,b.x+side,b.z+.3,'eat',25+strayRand107()*15);return}
  if(dP>3.5&&dP<18&&!IN.on&&strayRand107()<(a.K.species==='dog'?.4:.28)){strayGoto107(a,P.x,P.z,'follow',8+strayRand107()*6);return}/* used to people: they trail you */
  const w=a.K.weights,r=strayRand107();a.st=r<w[0]?'walk':r<w[0]+w[1]?'idle':r<w[0]+w[1]+w[2]?'loaf':'sit';if(a.st==='loaf'&&a.K.sprawls&&strayRand107()<.5)a.st='sprawl';
  if(a.K.species==='dog'&&a.st==='walk'&&strayRand107()<.35){const o=STRAY107.list.find(q=>q!==a&&q.K.species==='dog'&&!q.dead&&!q.gone&&q.st!=='sleep'&&Math.hypot(q.x-a.x,q.z-a.z)<14);if(o){a.st='play';a.mate=o;a.t=6+strayRand107()*5;o.st='play';o.mate=a;o.t=a.t;o.arrived=false;o.restPose=null;return}}
  a.t=a.st==='loaf'||a.st==='sprawl'?(a.K.sleepy?14:8)+strayRand107()*14:a.st==='walk'?3+strayRand107()*5:2+strayRand107()*4;
  if(a.st==='walk'){const c=strayCentre107(),dx=c.x-a.x,dz=c.z-a.z;a.yaw=Math.hypot(dx,dz)>26?Math.atan2(-dx,-dz)+(strayRand107()-.5):a.yaw+(strayRand107()-.5)*2.4}}
/* Easter egg rule (Jessie, 17 Nov): only these strays can be killed and butchered, and each one is back the next morning. No crime, no standing. */
function strayHit107(){const s=CB.swing;if(!s||!s.hit||s.stray107)return;s.stray107=true;const reach=(s.reach||1.6)+.35,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
  for(const a of STRAY107.list){if(a.dead)continue;const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d>reach||Math.abs(a.y-P.y)>1.2||(dx*fx+dz*fz)/Math.max(d,.01)<.35)continue;
    a.hp-=s.heavy?2:1;try{sfx.hit&&sfx.hit()}catch(_){}
    if(a.hp<=0){a.dead=true;a.deadDay=dayCount;a.st='dead';a.sp=0;toast('stray107',a.K.name+' lies still. Use Interact beside them to butcher.',3200)}
    else{a.st='walk';a.t=3;a.sp=a.K.speed;a.flee=3;a.yaw=Math.atan2(-dx,-dz)}break}}
function strayFace107(a,x,z,k){const want=Math.atan2(-(x-a.x),-(z-a.z));a.yaw+=(((want-a.yaw+9.42478)%6.28318)-3.14159)*Math.min(1,k)}
function strayTick107(dt){if(!running||!STRAY107.list.length)return;strayHit107();
  for(let i=0;i<STRAY107.list.length;i++){const a=STRAY107.list[i];if((a.dead||a.gone)&&a.deadDay!==dayCount&&gameHour()>=6){STRAY107.list.splice(i,1);strayPlace107(a.kind);i--}}
  const night=strayNight107();
  for(const a of STRAY107.list){if(a.dead||a.gone)continue;a.t-=dt;if(a.flee>0)a.flee-=dt;
    const dP=Math.hypot(P.x-a.x,P.z-a.z),closing=a.lastDP!=null&&a.lastDP-dP>dt*.6;a.lastDP=dP;
    const resting=a.st==='loaf'||a.st==='sprawl'||a.st==='sleep'&&a.arrived;
    /* shy: when you walk up they get up and move off a few steps, then watch you; a sleeper only stirs if you come right up */
    if(!IN.on&&closing&&(resting?dP<1.1&&!a.stirred&&strayRand107()<.5:dP<2.3&&a.st!=='avoid')){a.stirred=resting;a.st='avoid';a.arrived=false;a.restPose=null;a.eating=false;a.t=1.4+strayRand107()*1.4;a.yaw=Math.atan2(-(a.x-P.x),-(a.z-P.z))+(strayRand107()-.5)*.8}
    if(dP>3)a.stirred=false;
    if(a.st==='avoid'&&a.t<=0){a.st=a.K.species==='dog'||strayRand107()<.5?'idle':'sit';a.t=2+strayRand107()*3;a.watch=true}
    if((night&&a.st!=='sleep'&&a.st!=='avoid')||(!night&&a.st==='sleep'))a.t=0;
    if(a.t<=0){a.watch=false;strayPick107(a)}
    /* walk to a target (dish, fire, you); arrive, then rest there */
    let want=0;
    if(a.tx!=null&&(a.st==='follow'||a.st==='eat'||a.st==='sleep')){if(a.st==='follow'){a.tx=P.x;a.tz=P.z}const d=Math.hypot(a.tx-a.x,a.tz-a.z),stop=a.st==='follow'?3:.25;
      if(!a.arrived&&d>stop){if(a.detour>0)a.detour-=dt;else strayFace107(a,a.tx,a.tz,dt*5);want=a.K.speed*(a.st==='follow'?1.1:1)}
      else{a.arrived=true;if(a.st==='eat'){a.eating=true;strayFace107(a,STRAY107.bowl.x,STRAY107.bowl.z,dt*4)}else if(a.st==='sleep'){const f=strayFire107();strayFace107(a,f.x,f.z,dt*2)}else strayFace107(a,P.x,P.z,dt*3)}}
    else if(a.st==='walk')want=a.K.speed*(a.flee>0?2.4:1);
    else if(a.st==='avoid')want=a.K.speed*1.35;
    if(a.st==='play'&&a.mate){const m=a.mate,d=Math.hypot(m.x-a.x,m.z-a.z);strayFace107(a,m.x,m.z,dt*6);a.hop=(a.hop||0)+dt*9;if(m.dead||m.gone||m.st!=='play')a.st='idle';a.closeP=d;want=d>.55?a.K.speed*1.3:0}
    if((a.st==='idle'||a.st==='sit')&&a.watch&&dP<12)strayFace107(a,P.x,P.z,dt*2);
    a.sp+=(want-a.sp)*Math.min(1,dt*4);
    const oldX111=a.x,oldZ111=a.z;
    if(a.sp>.02){const nx=a.x-Math.sin(a.yaw)*a.sp*dt,nz=a.z-Math.cos(a.yaw)*a.sp*dt,y=strayStand107(nx,nz,a.y);if(y!=null&&Math.abs(y-a.y)<=.003+Math.hypot(nx-a.x,nz-a.z)*WALK111.slope&&!bodyBlocked111(nx,y+.001,nz,.13,.4,terrainPoint111(nx,nz)!==null)){a.x=nx;a.z=nz;a.y=y}else{a.yaw+=1.6+strayRand107()*1.6;a.sp*=.3;a.detour=.8}}
    const moved111=Math.hypot(a.x-oldX111,a.z-oldZ111);a.gaitSpeed111=moved111/Math.max(dt,.001);a.ph+=moved111*(a.K.shuffle?16:11);
    if(a.K.species==='dog')a.wag+=dt*(dP<6||a.st==='play'?16:5);else a.wag+=dt*1.6}}
/* one ellipsoid per part: [x,y,z, rx,ry,rz, colour], body space with -z forward. Poses: stand/walk, loaf, sit, play (dogs bounce). */
function strayParts107(a){const keep=a.st;if(a.arrived&&a.restPose)a.st=a.restPose;try{return strayPose107(a)}finally{a.st=keep}}
function strayPose107(a){const K=a.K,o=[],dog=K.species==='dog',dead=!!a.dead,loaf=(a.st==='loaf'||dead)&&a.sp<.05,sit=a.st==='sit'&&a.sp<.05&&!dead,walk=Math.min(1,(a.gaitSpeed111??a.sp)/.4);
  const S=K.perky?.82:dog?1:1,sw=Math.sin(a.ph),cw=Math.cos(a.ph),hop=a.st==='play'?Math.max(0,Math.sin(a.hop||0))*.06:0;
  const legH=(K.shaggy?.11:K.perky?.15:.15)-(K.prowl&&a.st==='follow'?.035:0),L=dog?(K.perky?.16:.21):.2,bodyY=(loaf?.11:legH+.09)+hop,P2=(x,y,z,rx,ry,rz,c)=>o.push([x*S,y*S,z*S,rx*S,ry*S,rz*S,c]);
  const fl=K.long?1.35:K.shaggy?1.3:1;
  if(a.st==='sprawl'&&a.sp<.05&&!dead){/* asleep on its side, legs out, plume flat behind (Jessie's cream cat) */
    P2(0,.085,0,.1*fl,.075*fl,L+.06,K.base);P2(.05,.07,-.02,.09,.06,L*.8,K.light);P2(-.05,.1,.05,.07,.06,.13,K.dark);
    for(const[lz,ln]of[[-L*.6,.13],[-L*.45,.12],[L*.55,.13],[L*.7,.12]])P2(.13+ln*.5,.035,lz,ln*.6,.028,.032,K.light);
    P2(.02,.08,-L-.11,.085*1.15,.07,.085,K.base);P2(.04,.06,-L-.07,.1,.06,.06,K.light);for(const sx of[-1,1])P2(.02+sx*.03,.1,-L-.17,.014,.003,.005,K.dark);P2(-.03,.13,-L-.12,.03,.035,.012,K.base);P2(.06,.11,-L-.1,.03,.035,.012,K.base);
    for(let i=0;i<7;i++){const t=(i+1)/7;P2(.02+Math.sin(t*1.2)*.05,.045,L+t*.32,.055,.04,.06,i===6?K.light:K.base)}return o}
  /* legs */
  if(!loaf){const legs=[[-.055,-L*.72,1],[.055,-L*.72,-1],[-.06,L*.7,-1],[.06,L*.7,1]];for(const[lx,lz,sg]of legs){if(sit&&lz>0)continue;const st=sg*sw*.07*walk,lift=Math.max(0,sg*cw)*.03*walk+hop,lc=K.stripes?K.base:dog&&!K.perky?K.dark:K.base,lr=K.perky?.018:.028;
      P2(lx,legH*.55+lift,lz+st,lr,legH*.5,lr,lc);P2(lx,.016+lift,lz+st-.012,lr+.008,.018,lr+.02,K.light);if(K.stripes)P2(lx,legH*.6+lift,lz+st,lr+.002,.01,lr+.002,K.dark)}}
  else for(const sx of[-1,1])P2(sx*.045,.035,-L-.07,.03,.025,.06,K.light);
  /* body */
  let hx=0,hy,hz;
  if(sit){P2(0,.1,.06,.12*fl,.1*fl,.12*fl,K.base);P2(0,.25,-.02,.09*fl,.15,.1*fl,K.base);P2(0,.22,-.08,.075*fl,.11,.05,K.light);for(const sx of[-1,1])P2(sx*.04,.08,-.12,.024,.08,.026,K.base);hy=.43;hz=-.07}
  else{P2(0,bodyY,0,.1*fl,.095*fl,L+.03,K.base);P2(0,bodyY-.035*fl,-L*.25,.08*fl,.07*fl,L*.7,K.light);
    if(K.long){P2(-.06,bodyY+.02,.07,.07,.07,.12,K.dark);P2(.065,bodyY+.03,-.02,.07,.07,.11,K.base);P2(0,bodyY-.07,.02,.11,.05,.18,K.light)}
    if(K.shaggy){for(const sx of[-1,1])P2(sx*.09,bodyY-.08,0,.05,.08,L*.95,K.base);P2(0,bodyY+.05,0,.08,.05,L*.8,K.dark)}
    if(K.stripes)for(const z of[-.13,-.07,-.01,.05,.11,.17])P2(0,bodyY+.004,z,.104,.1,.014,K.dark);
    P2(0,bodyY+.03,-L-.02,.075*fl,.085*fl,.075*fl,K.light);/* chest */
    hy=bodyY+(dog?.12:.1)+(a.st==='idle'&&dog&&Math.sin(a.wag*.2)>.6?-.08:0);hz=-L-.09;if(loaf){hy=bodyY+.09;hz=-L-.04}if(a.eating){hy-=.11;hz-=.03}}
  /* head */
  const hc=K.perky?K.light:dog?K.light:K.base,hr=K.perky?.07:.075;
  P2(hx,hy,hz,hr*(K.long?1.18:1),hr*.95*(K.long?1.1:1),hr*1.05,hc);
  if(K.long)P2(0,hy-.05,hz+.02,.115,.075,.07,K.light);/* ruff */
  if(K.perky){P2(0,hy+.06,hz+.01,.05,.035,.05,K.light);P2(.03,hy+.075,hz+.02,.02,.03,.02,K.light);P2(-.025,hy+.08,hz,.018,.028,.018,K.light)}/* wispy crest */
  const snout=dog?(K.perky?.045:.06):.035;
  if(dog){P2(0,hy-.025,hz-.07,.04,.035,snout,K.shaggy?K.dark:K.light);if(K.shaggy){P2(0,hy+.035,hz-.045,.085,.03,.05,K.light);P2(0,hy-.06,hz-.07,.045,.04,.04,K.dark)}P2(0,hy-.012,hz-.07-snout,.016,.013,.012,K.nose)}
  else{for(const sx of[-1,1])P2(sx*.018,hy-.03,hz-.065,.022,.017,.02,K.light);P2(0,hy-.008,hz-.078,.011,.009,.007,K.nose)}
  /* eyes: iris and pupil, half-shut on the sleepy old cat, shut when dead */
  const ey=hy+.018,ez=hz-.064,lid=dead?.002:K.sleepy?.006:dog?.016:.013;
  for(const sx of[-1,1]){const ex=sx*(dog?.032:.03);if(dead){P2(ex,ey,ez,.016,.002,.005,K.dark);continue}P2(ex,ey,ez,.016,lid,.006,dog?K.iris:K.iris);if(!dog)P2(ex,ey,ez-.004,.005,lid*.9,.004,[.03,.03,.02]);else P2(ex+.004,ey+.005,ez-.005,.004,.004,.003,[.85,.85,.85])}
  if(K.stripes){P2(0,hy+.05,hz-.02,.012,.008,.045,K.dark);for(const sx of[-1,1])P2(sx*.022,hy+.045,hz-.03,.008,.006,.035,K.dark)}
  /* ears */
  if(dog&&K.shaggy){for(const sx of[-1,1])P2(sx*.075,hy-.01,hz+.02,.03,.075,.045,K.dark)}
  else{const big=K.perky?1.5:K.stripes?1.15:.9,ex=K.perky?.065:.045,ey2=hy+.065*big;for(const sx of[-1,1]){P2(sx*ex,ey2,hz+.015,.028*big,.03*big,.012,K.perky?K.dark:K.base);P2(sx*(ex+.006*big),ey2+.035*big,hz+.015,.014*big,.025*big,.01,K.perky?K.dark:K.base);P2(sx*ex,ey2+.005,hz+.006,.016*big,.022*big,.004,K.inner||K.nose)}}
  /* tail */
  const tailN=K.noTail?0:dog?(K.perky?4:3):8;
  for(let i=0;i<tailN;i++){const t=(i+1)/tailN;let x,y,z;
    if(loaf&&!dog){x=.11+Math.sin(t*2.4)*.05;y=.04;z=L*.8-t*L*1.7}
    else if(sit&&!dog){x=.08+t*.06;y=.03;z=.12-t*.28}
    else if(K.perky){const ang=t*2.6;x=Math.sin(a.wag)*.03*t;y=(sit?.06:bodyY+.04)+Math.sin(ang)*.06;z=(sit?.1:L+.02)+(1-Math.cos(ang))*.03-t*.02}
    else if(dog){x=Math.sin(a.wag+t*2)*.07*t;y=bodyY+.05+t*.08;z=L+.02+t*.07}
    else if(K.lowTail&&a.sp>.05){x=Math.sin(a.wag+t*2)*.03*t;y=bodyY-.01-t*.05;z=L+.02+t*.34}/* Mantecas trails his plume */
    else{x=Math.sin(a.wag+t*2)*.05*t;y=bodyY+.02+Math.sin(t*2.4)*.13+t*.05;z=L+.02+t*.3}
    const r=dog?(K.perky?.028:.045):K.long?.05:.024,c=K.stripes?(i%2||i===tailN-1?K.dark:K.base):(K.long&&i===tailN-1)?K.light:K.base;P2(x,y,z,r,r,r*1.35,c)}
  return o}
function strayDraw107(){if(!STRAY107.list.length||IN.on)return;const b=STRAY107.bowl;if(b){const dx=b.x-camEx,dz=b.z-camEz;if(dx*dx+dz*dz<3600){const sf=sunFrac(Math.floor(b.x),Math.floor(b.y+1),Math.floor(b.z));ibAdd('ell81',b.x,b.y+.04,b.z,0,.2,.045,.2,.62,.36,.24,1,0,sf,0);ibAdd('ell81',b.x,b.y+.075,b.z,0,.15,.012,.15,.42,.3,.18,1,0,sf,0)}}/* the cats' clay dish */const far2=90*90;for(const a of STRAY107.list){if(a.gone)continue;const dx=a.x-camEx,dz=a.z-camEz;if(dx*dx+dz*dz>far2||!frusSphere(a.x,a.y+.3,a.z,1))continue;
  const sunF=sunFrac(Math.floor(a.x),Math.floor(a.y+1),Math.floor(a.z)),bl=blight[IDX(clamp(Math.floor(a.x),0,SX-1),clamp(Math.floor(a.y+.5),0,SY-1),clamp(Math.floor(a.z),0,SZ-1))]/10,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
  ibAdd('ell81',a.x,a.y+.015,a.z,0,.2,.012,.32,0,0,0,.28,0,1,0);/* contact shadow */
  if(a.st==='play'&&a.kind==='grey'&&a.mate&&a.closeP<.8){const m=a.mate,t=performance.now()/1000,mx=(a.x+m.x)/2+Math.sin(t*14)*.03,mz=(a.z+m.z)/2;ibAdd('ell81',mx,a.y+.27,mz,a.yaw,.05,.03,.12,.82,.8,.74,1,0,sunF,bl);ibAdd('ell81',mx+.04,a.y+.25,mz,a.yaw,.03,.04,.03,.2,.2,.22,1,0,sunF,bl)}/* tug rag */
  for(const q of strayParts107(a))ibAdd('ell81',a.x+c*q[0]+s*q[2],a.y+q[1],a.z-s*q[0]+c*q[2],a.yaw,q[3],q[4],q[5],q[6][0],q[6][1],q[6][2],1,0,sunF,bl)}}
function strayNear107(r){let best=null,bd=r;for(const a of STRAY107.list){if(a.gone)continue;const d=Math.hypot(a.x-P.x,a.z-P.z);if(d<bd&&Math.abs(a.y-P.y)<1.2){bd=d;best=a}}return best}
HH.on('actionsFor:filter',function(o){try{if(!running||bmOn||IN.on||tgtEnt)return o;const a=strayNear107(1.7);if(!a)return o;
  if(a.dead)o.unshift({n:'Butcher '+a.K.name,ic:'',fn:()=>startAct({name:'Butchering '+a.K.name,icon:'',dur:3,end:()=>{if(!a.dead||a.gone)return;a.gone=true;if(!isCreative())giveItem('raw_meat',a.K.meat);toast('stray107','You butcher '+a.K.name+'. '+a.K.name+' will be back tomorrow.',3200)}})});
  else if(!o.some(q=>!q.ambient))/* 'Look for tracks' is on offer everywhere outside the town, so a stray could never be petted out there (24 Dec 2026) */o.unshift({n:'Pet '+a.K.name,ic:'',fn:()=>{a.st='idle';a.t=4;a.yaw=Math.atan2(-(P.x-a.x),-(P.z-a.z));P.fun=Math.min(100,(P.fun||0)+5);toast('stray107',a.K.name+(a.K.species==='dog'?' leans into your hand.':' tolerates it, then purrs.'),2400)}});
  }catch(_){}return o},{id:'claudeA-stray107-acts',owner:'claudeA',order:50});
HH.on('drawProps:gate',function(){try{if(IB.ext&&PF.L)strayDraw107()}catch(err){logErr?.(err&&err.message,'stray107')}},{id:'claudeA-stray107-draw',owner:'claudeA',stage:'drawProps#instances105',order:-1});
HH.on('tick:after',function(dt){try{if(!running)return;if(!STRAY107.on){STRAY107.on=true;straySpawn107()}if(!inMenu&&!paused)strayTick107(typeof dt==='number'&&dt<1?dt:.016)}catch(err){logErr?.(err&&err.message,'stray107')}},{id:'claudeA-stray107',owner:'claudeA',order:121});
HH.on('startGame:before',function(){STRAY107.on=false;STRAY107.list.length=0},{id:'claudeA-stray107-reset',owner:'claudeA',order:121});
/* ===================== [LIFE v107] JESSIE'S STRAYS: TWO CATS AND TWO DOGS END ===================== */

/* ===== [INTEGRATION v106] BEGIN · gameplay, story, bodies and audio seams · codex ===== */
/* The lesson and one speaker subtitle take precedence over the duplicated world bubbles and navigation cards. */
HH.on('fight:start',function(ev){if(ev?.id==='test'){document.body.classList.add('storyTest106');BUB.list=[];BUB.subs=[];BUB.subDirty=1}},{id:'codex-test106-ui-start',owner:'codex',order:110});
HH.on('fight:end',function(ev){if(ev?.id==='test')document.body.classList.remove('storyTest106')},{id:'codex-test106-ui-end',owner:'codex',order:110});
{const st=document.createElement('style');st.id='test106-ui';st.textContent=`
body.storyTest106 #obj837,body.storyTest106 #qg837,body.storyTest106 #bubbles,body.storyTest106 #toast{visibility:hidden!important}
body.storyTest106 #subs{bottom:max(20px,env(safe-area-inset-bottom))!important;left:50%;right:auto;max-width:74vw!important;transform:translateX(-50%)}
body.storyTest106 #caption{bottom:76px!important}
body.inside #cbMsg,body.scene69 #cbMsg,body.tv #cbMsg{visibility:hidden!important}
body.storyTest106:has(#guide106[style*="opacity: 1"]) #cbMsg{visibility:hidden!important}
`;document.head.appendChild(st)}
const NIGHT_EVENTS106={night:null,knocks:new Map(),timers:new Set()};
function ensureNight106(){if(!campaignOn70())return false;const hr=gameHour();if(hr<18&&hr>=6)return false;
  const id=nightId70();if(NIGHT_EVENTS106.night!==id){NIGHT_EVENTS106.night=id;NIGHT_EVENTS106.knocks.clear();HH.run('night:start',{night:id})}return true}
function campaignNightEvent106(kind,who,detail){
  if(!campaignOn70())return;
  if(kind==='tapping'&&ensureNight106()){
    const home=detail?.home??0,door=home===0?'willa':'house:'+home,n=(NIGHT_EVENTS106.knocks.get(home)||0)+1;NIGHT_EVENTS106.knocks.set(home,n);HH.run('night:knock',{door,n});
    const generation=startGeneration105,id=setTimeout(()=>{NIGHT_EVENTS106.timers.delete(id);if(generation===startGeneration105&&NIGHT_EVENTS106.night===nightId70())HH.run('night:voice',{door,asSela:home===0})},1600);NIGHT_EVENTS106.timers.add(id);
  }else if(kind==='breach'&&ensureNight106()){const home=detail?.home??0;HH.run('night:breach',{door:home===0?'willa':'house:'+home})}
  else if(kind==='morning'&&NIGHT_EVENTS106.night!=null){const rows=(CAMP70.night.history||[]).filter(r=>r.night===NIGHT_EVENTS106.night);HH.run('night:end',{outcome:rows.some(r=>r.kind==='breach')?'breached':'safe'});NIGHT_EVENTS106.night=null;}
}
HH.on('tick:after',function(){if(running&&!inMenu&&!paused&&campaignOn70())ensureNight106()},{id:'codex-night106-start',owner:'codex',order:105});
HH.on('startGame:before',function(){
  for(const id of NIGHT_EVENTS106.timers)clearTimeout(id);NIGHT_EVENTS106.timers.clear();NIGHT_EVENTS106.night=null;NIGHT_EVENTS106.knocks.clear();
  document.body.classList.remove('storyTest106');FOOT106.clear();Object.assign(BODY106.ivo,{e:null,uid:null,mode:null,t0:0,until:0});BODY106.kneelEnd=0;P._b106=null;
  FIGHT_CAM106.on=false;FIGHT_CAM106.pick=null;
},{id:'codex-integration106-reset',owner:'codex',order:-20001});
/* ===== [INTEGRATION v106] END ===== */

/* ===== [DARKPATH v107] BEGIN · codex =====
   First Light remains the default. A prepares a pre-action ticket, then crosses after its story condition. */
let DP107=null;
function dpReady107(){return !!(DP107&&running&&!demo94IsSandbox())}
function dpBuildRate107(bp){return dpReady107()?DP107.siteRate(bp.id):1}
function dpId107(e){return e===P?'player':String(uid68(e))}
function dpEffects107(e=P){return dpReady107()?window.HollowTreeLaw109.effects(hyg107State(e),e===P&&hyg107Exposed()):{price:1,trust:1,smell:1,sickness:1,dirty:false}}
function dpWorld107(data){const world=data?.world||('slot-'+curSlot+'-seed-'+SEED+'-'+Date.now());DP107=window.HollowDarkPath107.create(world,localStorage);if(data)DP107.load(data);}
HH.on('startGame:before',function(){DP107=null},{id:'dark107:reset',owner:'codex',order:-30000});
HH.on('finishStart:after',function(){if(!demo94IsSandbox()&&!DP107)dpWorld107()},{id:'dark107:ready',owner:'codex',order:30000,stage:'finishStart#menu94'});
HH.on('extSave:filter',function(d){if(d&&dpReady107()){DP107.setClean('player',100-hyg107Smell(P));/* v108 claudeA: B's stat */d.darkPath107=DP107.snapshot()}return d},{id:'dark107:save',owner:'codex',order:30000});
HH.on('extLoad:after',function(d){if(!demo94IsSandbox())dpWorld107(d?.darkPath107)},{id:'dark107:load',owner:'codex',order:30000});
/* v108 claudeA (merge): blood from hits and kills is Claude B's (hygiene107:hit/kill) and Claude A's street-killing hook; the engine's own blood hooks would count it twice */

/* v108 claudeA (merge): one set of washes. The ways are Claude B's (HYG107.WAYS), the prompts Claude A's ([HYGIENE v108]); basin water is the well's jug (water72) */
function dpWash107(method){if(!dpReady107())return false;const way={river:'water',sea:'water',basin:'basin',herbs:'steam',hostage:'hostage-kind'}[method];if(!way)return false;
 if(way==='water'&&!P.inWater)return false;if(way==='basin'){if(!(inv.water72>0))return false;takeItem('water72',1)}if(way==='steam'&&!dpLearned107())return false;return hyg107Wash(P,way)}
function dpLearned107(){return !!(HYG107.learned.steam||DP107?.understood('player','bathing'))}
function dpHygienePanel107(){if(!dpReady107())return;const h=hyg107State(P),c=Math.round(100-hyg107Smell(P));panel70('Cleanliness','<p>Cleanliness: '+c+'/100'+(h.blood>15?' · bloodied':'')+'. Blood, work and travel leave traces, and people and the island notice.</p><p><b>River or sea:</b> fully clean, cold, in the open. <b>The well:</b> partly, in view of the village. <b>A basin</b> at a hearth or bed: partly and privately, with a jug of water from the well (you carry '+(inv.water72||0)+'). '+(dpLearned107()?'<b>Island steam</b> at a lit hearth: fully clean.':'The Originals have a cleaner way; nobody has taught you yet.')+'</p>',[['dpClose107','Back',closePanel]]);}
HH.on('openPause:after',function(){if(!dpReady107()||$('#dpHygiene107'))return;const panel=scr.querySelector('.panel');if(panel){const b=document.createElement('button');b.id='dpHygiene107';b.className='btn';b.textContent='Cleanliness and washing';b.onclick=dpHygienePanel107;panel.appendChild(b)}},{id:'dark107:pause',owner:'codex',order:30000});
/* v108 claudeA (merge): water for the basin is the well's existing 'Fill a jug of water' (water72) */
function dpGuests107(){const rows=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith('hh_dark_guest_v1:'))continue;try{const r=JSON.parse(localStorage.getItem(key));if(r?.snapshot&&r.version===1)rows.push({key,...r})}catch(_){}}return rows;}
openWorlds=HH.host('openWorlds',openWorlds,'openWorlds#dark107');
HH.on('openWorlds:after',function(){const p=scr.querySelector('.panel');if(!p)return;for(const r of dpGuests107()){const b=document.createElement('button');b.className='btn';b.textContent=r.name+' · day '+r.day;b.onclick=()=>{const slot=firstEmpty();if(!slot){toast('guest107','Free a world slot to load this protected save.',4000);return}try{localStorage.setItem(slotKey(slot),JSON.stringify(r.snapshot));metaSet(slot,{name:r.name,mode:r.snapshot.mode,day:r.snapshot.dayCount,t:Date.now()});curSlot=slot;startGame(null,true)}catch(_){toast('guest107','Could not load the protected save. It has been kept.',4000)}};p.appendChild(b)}},{id:'dark107:guest-menu',owner:'codex',stage:'openWorlds#dark107'});
const darkAPI107={
 state:()=>DP107?.snapshot()||null,
 setIntent:value=>dpReady107()&&DP107.intent(value),
 prepareDoor:door=>dpReady107()?DP107.prepare(door,worldSnapshot63()):null, /* v1.12.5 claudeA: the engine deep-copies the snapshot itself; a second full copy here doubled the memory spike at a killing */
 cross:(ticket,evidence)=>{if(!dpReady107()||!campaignOn70())return{ok:false,reason:'not-campaign'};const result=DP107.cross(ticket,evidence,dayCount);if(result.ok)HH.run('darkPath:cross',result);return result},
 /* v112 claudeA: a new story begun directly on the Dark Path (TEAM-PLAN §2/§3) */
 begin:()=>{if(!dpReady107()||!campaignOn70())return{ok:false,reason:'not-campaign'};const result=DP107.begin(dayCount);if(result.ok)HH.run('darkPath:cross',result);return result},
 settlerAct:(kind,amount)=>dpReady107()&&DP107.settlerAct(kind,amount),
 saveHostage:record=>dpReady107()&&DP107.hostage(record),saveFamily:record=>dpReady107()&&DP107.family(record),
 learn:(who,word,n)=>dpReady107()&&DP107.learn(who,word,n),understood:(who,word)=>!!DP107?.understood(who,word),
 hygiene:e=>dpReady107()?{clean:100-hyg107Smell(e||P),...hyg107State(e||P)}:null,effects:dpEffects107,
 soil:(e,work)=>{if(!dpReady107())return null;const w=work||{},h=hyg107State(e||P),b=(w.blood||0)*(w.killing?2:1);/* v108 claudeA (merge): soil B's stat */hyg107Set(e||P,h.dirt+(w.work||0)+(w.travel||0)+(w.sweat||0)+(w.mud||0)+b,h.blood+b);return DP107.setClean(dpId107(e||P),100-hyg107Smell(e||P))},wash:dpWash107,
 capturePopulation:()=>{if(!dpReady107())return 0;return DP107.setPopulation([{id:'player',dna:playerDNA(),origin:'crew',dress:playerDNA().out},...villagers().filter(e=>!e.dead&&!e._dyT).map(e=>({id:uid68(e),dna:e.v.dna,origin:society72()?.enslaved?.[uid68(e)]?.origin||(e.v.native63?'originals':'settlers'),dress:e.v.dna?.out}))])},
 paleAppearance:r=>DP107?.paleAppearance(r),cityEvent:(kind,n)=>dpReady107()&&DP107.cityEvent(kind,n),
 takeHouse:house=>dpReady107()&&DP107.takeHouse(house),
 deathRoute:()=>DP107?.deathRoute(myKids().map(e=>({dead:e.dead,isChild:true,dna:e.v.dna})))||'ordinary',
 completeSuccession:plan=>dpReady107()&&DP107.commitSuccession(plan),
 returnToLatestSave:()=>{if(!dpReady107()||!P.dead&&!SURV63.pending||darkAPI107.deathRoute()!=='latest-manual-save'||!loadSave())return false;startGame(null,true);return true},
 successionPlan:e=>dpReady107()?DP107.succession(e&&{id:uid68(e),age:e.v.age,dead:e.dead,isChild:myKids().includes(e),dna:e.v.dna},{yearsPerDay}):{ok:false},
 markBuild:bp=>dpReady107()&&bps.includes(bp)&&DP107.markSite(bp.id),
 builder:worker=>dpReady107()?DP107.builder(worker):1
};
HH.darkPath107=darkAPI107;window.HG.darkPath107=darkAPI107;
HH.on('finishStart:after',function(){if(dpReady107()&&!DP107.snapshot().pool.length)darkAPI107.capturePopulation()},{id:'dark107:population',owner:'codex',order:30001,stage:'finishStart#menu94'});
HH.on('time:phase',function(e){if(e?.phase==='dawn'&&dpReady107())darkAPI107.capturePopulation()},{id:'dark107:population-day',owner:'codex'});
HH.on('extSave:filter',function(d){if(d&&dpReady107())d.hygiene109={v:1,player:hyg107State(P),steam:!!HYG107.learned.steam,npc:villagers().filter(e=>!e.dead).map(e=>[uid68(e),{...hyg107State(e),evicted:e.v.evicted108,angered:EVICT108.angered.has(e.v.name),grudge:e.v.grudge109,fine:e.v.fine109}]),dawn:HYG107.dawn};return d},{id:'hygiene109:save',owner:'codex',order:30001});
HH.on('extLoad:after',function(d){const h=d?.hygiene109;P.blood107=0;HYG107.exposedUntil=0;HYG107.inWaterLast=false;HYG107.uid.clear();EVICT108.angered.clear();EVICT108.t=0;HYG107.dawn=h?.dawn??-1;HYG107.learned.steam=!!h?.steam;if(h?.v===1){hyg107Set(P,h.player?.dirt??law.dirt,h.player?.blood||0);const m=new Map((h.npc||[]).map(r=>[String(r[0]),r[1]]));for(const e of villagers()){const p=m.get(String(uid68(e)));if(p){hyg107Set(e,p.dirt,p.blood);if(Number.isInteger(p.evicted)&&p.evicted>=0)e.v.evicted108=p.evicted;if(p.angered)EVICT108.angered.add(e.v.name);if(p.grudge)e.v.grudge109=p.grudge;if(p.fine)e.v.fine109=p.fine}}}},{id:'hygiene109:load',owner:'codex',order:30001});
HH.on('startGame:before',function(){P.blood107=0;HYG107.exposedUntil=0;HYG107.inWaterLast=false;HYG107.dawn=-1;HYG107.uid.clear();HYG107.learned.steam=false;EVICT108.angered.clear();EVICT108.t=0},{id:'hygiene109:reset',owner:'codex',order:-29999});
/* ===== [DARKPATH v107] END ===== */

/* ===================== [DARK v108] THE DARK PATH: DOOR 1, THE CROSSING, THE NEW NOTEBOOK, TAKING A HOUSE BEGIN · claudeA ===================== */
/* Jessie's Dark Path (design of 18 Nov 2026, docs/PLAN-darkpath.md). Slice one, Claude A's part: the first door, the crossing scene,
   First Light's notebook burning into the new list, and taking a house. Door 1 is a witnessed killing of an Original before supper:
   the crossing happens when a witness reaches the hearths and raises them. Silence every witness and you are still a guest.
   The branch itself is Codex's engine ([DARKPATH v107], HH.darkPath107): a ticket is prepared before the violence (the first blow at an
   Original before supper), and cross() writes the locked guest save before anything changes. CAMP70.dark (optional) keeps this block's
   scene and notebook state. */
const DARK108 = { pend: null, reporters: [], cine: false, burnT: 0, lastAct: 0 };
const DARK_LIST108 = [
  ['house', 'Take a house', 'Pick any home. The dead family’s things stay inside.'],
  ['hostages', 'Keep hostages', 'Take named Originals alive and keep them in your house.'],
  ['hearths', 'Break the hearths', 'Put out every hearth fire, loot the stores, cut or burn the kesmun groves.'],
  ['castilian', 'Make it Castilian', 'Raise the first settler buildings.'],
  ['hold', 'Hold the vale', 'Survive the nights until the ship arrives.'],
  ['heir', 'Have an heir', 'Your child is how the story continues past you.'],
];
const DARK_LATER108 = { /* v115 claudeB: hostages are built */ hearths: 'slice three', castilian: 'slice four', heir: 'slice four' }; /* built in later slices (plan) */
function dark108() { return campaignOn70() ? CAMP70.dark || null : null; }
function dark108On() { const d = dark108(); return !!(d && d.crossed); }
function darkHouse108(i) { return VALE63.structures[i] || null; }
function darkDoor108(h) { const d = props.find(p => p.tid === 'door' && p.x >= h.x - 1 && p.x <= h.x + h.W && p.z >= h.z - 1 && p.z <= h.z + h.D + 1); return d ? { x: d.x + .5, y: d.y, z: d.z + 1.4 } : { x: h.x + (h.W >> 1) + .5, y: h.y + 1, z: h.z + h.D + .8 }; }
function darkFamily108(h) { return structureResidents70(h).filter(e => e.v && e.v.native63).map(e => e.v.name); }
function darkEmit108(name, ev) { try { HH.run('dark:' + name, ev || {}); } catch (err) { logErr?.(err && err.message, 'dark108:' + name); } }

/* ---- v112 claudeA: route changes from killings are decided by [CITY-LAW v112] (TEAM-PLAN §3: a credible witness commits, a secret killing only unlocks).
   The old door-1 rule (an Original, before supper, crossing when a witness reached the hearths) and its witness watcher are retired. ---- */
/* Codex's pre-action ticket: taken on the first blow or assault against an adult Original before supper, so the guest save is the world before it */
function darkPrepare108() { try { if (DARK108.ticket || !HH.darkPath107) return; DARK108.ticket = HH.darkPath107.prepareDoor(4) || null; DARK108.ticketDay = dayCount; } catch (err) { logErr?.(err && err.message, 'dark108:prepare'); } }
function darkThreat108(id) { try { if (!campaignOn70() || dark108On()) return; const e = who105(id); if (e && e !== P && e.v && e.type === 'villager' && (e.v.age ?? 30) >= 14 && groupOf(e) !== 'pale') { DARK108.ticket = null; darkPrepare108(); } } catch (_) {} } /* v112 claudeA: any adult person, any time on First Light */
HH.on('combat:start', function (ev) { if (ev && ev.attacker === hookId102(P)) darkThreat108(ev.defender); }, { id: 'claudeA/dark108:prepare-fight', owner: 'claudeA', order: 107 });
/* v112 claudeA: the ticket is kept past combat:end (a killing's aftermath can arrive after the fight closes) and replaced at the next fight start */
HH.on('law:assault', function (ev) { if (ev && ev.offender === hookId102(P)) darkThreat108(ev.victim); }, { id: 'claudeA/dark108:prepare-assault', owner: 'claudeA', order: 107 });
/* ---- the crossing ---- */
function darkCross108(door, victim, by, evidence) {
  /* the engine writes the locked guest save first; if the device has no room, the story does not cross */
  const API = HH.darkPath107; if (API) { if (!DARK108.ticket) darkPrepare108(); const r = API.cross(DARK108.ticket, evidence || { witnessed: true, human: true }); DARK108.ticket = null;
    if (!r || !r.ok) { toast('dark108', r && r.reason === 'storage' ? 'There is no room on this device for the guest save, so the story did not turn. Free a world slot.' : 'The hearths are raised, but the story did not turn (' + ((r && r.reason) || 'no engine') + ').', 5200); logErr?.('cross ' + JSON.stringify(r), 'dark108'); return; } }
  const d = CAMP70.dark = Object.assign(CAMP70.dark || { v: 1 }, { crossed: true, door, victim, by, day: dayCount, hour: gameHour(), list: { house: null, hostages: [], hearths: 0, castilian: 0, hold: 0, heir: false }, burned: false });
  if (CAMP70.supper && CAMP70.supper.status === 'planned') CAMP70.supper.status = 'darkpath'; /* no supper on the Dark Path; door 2 turns it into the Red Supper */
  campaignEvent70('darkPath', 'You crossed over: ' + victim + ' was killed and the hearths were raised.', 0, { door });
  try { addStandings({ originals: -40 }, 'the hearths were raised against you', { public: true }); } catch (_) {}
  darkEmit108('cross', { door, victim, by, day: d.day, hour: d.hour });
  DARK108.cine = true; DARK108.waitT = 0;
}
function darkWho108(name) { return name ? villagers().find(e => e.v && e.v.name === name && !e.dead && !e.hidden) : null; }
/* a lens position round T that sees it clearly: no wall, no dome or bush, nobody (you included, if me) in the way */
function aim108(T, dist, h, yaw0, who, me) {
  for (const k of [1, .8, .62]) for (const o of [0, .45, -.45, .9, -.9, 1.5, -1.5, 2.3, -2.3, Math.PI]) {
    const a = yaw0 + o, c = [T[0] + Math.sin(a) * dist * k, T[1] + h, T[2] + Math.cos(a) * dist * k];
    if (!cameraBlocked104(c[0], c[1], c[2], .75) && !camSolid106(c[0], c[1], c[2], .6) && !roofed105(c) && los105(c, T) && !blocker106(c, T, who, me)) return c;
  }
  return null;
}
function push108(c, T, k) { return [c[0] + (T[0] - c[0]) * k, c[1] + (T[1] - c[1]) * k * .5, c[2] + (T[2] - c[2]) * k]; }
function darkCrossShots108() {
  const d = CAMP70.dark, by = darkWho108(d.by) || villagers().filter(e => e.v.native63 && !e.dead && !e.hidden).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
  const homes = (CAMP70.homes || []).filter(h => !h.ruined), shots = [];
  if (by) {
    const T = [by.x, by.y + 1.5, by.z], yb = by.yaw || 0, c = aim108(T, 2.3, -.2, yb, by, .65) || aim108(T, 3.4, .1, yb, by, .65) || aim108(T, 4.2, .4, yb, by, false);
    if (c) shots.push(CAM84.dolly(c, push108(c, T, .3), T, 4.4,
      { fov: 34, dof: .8, tag: 'dark-raise', cut: 'fade', caption: by.v.name.split(' ')[0].toUpperCase() + ': ' + darkLine108('raise'), stage: () => { try { by.vx = by.vz = 0; faceTo(by, c[0] - by.x, c[2] - by.z, 20, 1); } catch (_) {} } })); /* they shout it at the lens: at the village, at you */
  }
  if (homes.length) {
    let cx = 0, cz = 0, cy = 0; for (const h of homes) { cx += h.door.x; cz += h.door.z; cy += h.door.y; } cx /= homes.length; cz /= homes.length; cy /= homes.length;
    const a = Math.atan2(P.x - cx, P.z - cz);
    shots.push(Object.assign(CAM84.crane([cx, cy + 1, cz], 22, a, 7, 11, 4.4, { fov: 46, tag: 'dark-hearths', cut: 'fade', caption: 'Smoke goes up from every hearth at once. It is not for the dead.' }), {
      stage: () => { if (!DARK108.flared) { DARK108.flared = true; for (const h of homes) { try { setHomeLight70(h, true); } catch (_) {} } }
        const now = performance.now() / 1000; if (now - (DARK108.smT || 0) < .06 || S.reduce) return; DARK108.smT = now; /* thick columns through the island hearth smoke ([v83.2] SMK831) */
        for (const h of VALE63.structures) { if (!h || h.removed || !structureResidents70(h).some(e => e.v.native63)) continue; const x = h.x + h.W / 2, z = h.z + h.D / 2;
          SMK831.p.push({ x: x + (Math.random() - .5) * .7, y: h.y + 5.05, z: z + (Math.random() - .5) * .7, a: 0, s: 1.25 + Math.random() * .7 }); } } }));
  }
  const T = [P.x, feetVis() + 1.45, P.z], c = aim108(T, 3, -.35, P.yaw + Math.PI, null, false); /* you face (-sin yaw, -cos yaw): the lens starts in front of you */
  if (c) DARK108.faceLens = Math.atan2(-(c[0] - T[0]), -(c[2] - T[2])); /* if only a side or back angle was clear, you turn to it (set once the reel starts) */
  if (c) shots.push(CAM84.dolly(c, push108(c, T, .3), T, 4.6,
    { fov: 36, dof: .7, tag: 'dark-you', cut: 'fade', caption: 'There is no guest’s place for you now. There is no way back but the saves.' }));
  return shots;
}
function darkCineTick108(dt) {
  if (!DARK108.cine || !dark108On()) return;
  DARK108.waitT = (DARK108.waitT || 0) + dt;
  if (cine84Ok()) {
    DARK108.cine = false; DARK108.flared = false;
    DARK108.faceLens = null; const ok = cine84Play('dark108-cross', darkCrossShots108(), { title: 'The Dark Path', subtitle: 'Valle de la Ceniza', titleAt: 9.2, titleDur: 3.6, onEnd: () => darkBurn108() });
    if (ok && DARK108.faceLens != null && CINE84.saved) CINE84.saved.yaw = DARK108.faceLens;
    if (!ok) darkBurn108();
  } else if (DARK108.waitT > 20) { DARK108.cine = false; darkBurn108(); } /* a fight that will not end: skip the film, never the notebook */
}

/* ---- First Light's notebook burns; the new list writes itself in (no pause: the hearths are coming) ---- */
function darkBurn108() {
  const d = CAMP70.dark; if (!d || d.burned) return; d.burned = true;
  let el = $('#burn108'); if (!el) { el = document.createElement('div'); el.id = 'burn108'; document.body.appendChild(el); }
  const old = ['Mend Willa’s latch before the first night', 'Stand Ivo’s test', 'Join supper', 'Read the count', 'Answer Fray'];
  el.innerHTML = '<div class="pg old"><small>First Light · Valle de la Ceniza</small>' + old.map(t => '<p>' + htmlText67(t || '') + '</p>').join('') + '<i class="fire"></i></div>' +
    '<div class="pg new"><small>The Dark Path · Valle de la Ceniza</small>' + DARK_LIST108.map(([, t], i) => '<p style="animation-delay:' + (4.2 + i * .45).toFixed(2) + 's">' + htmlText67(t) + '</p>').join('') + '</div>';
  el.className = 'on'; clearTimeout(DARK108.burnTo); DARK108.burnTo = setTimeout(() => { el.className = ''; }, 11500);
  try { SFX.bell && SFX.bell(P.x, P.y + 3, P.z, 3); } catch (_) {}
  darkEmit108('notebook', { list: DARK_LIST108.map(r => r[0]) });
}

/* ---- the new notebook ---- */
function darkState108(id) {
  const L = CAMP70.dark.list || {};
  if (id === 'house') return L.house ? 'done' : 'now';
  if (id === 'hostages') { const n = Object.values((typeof ST114 !== 'undefined' && ST114.host) || {}).filter(h => h.held).length; return n ? n + ' held' : 'now'; } /* v115 claudeB */
  if (id === 'hold') return L.hold ? L.hold + (L.hold === 1 ? ' night held' : ' nights held') : 'each night';
  return DARK_LATER108[id] ? 'later' : 'open';
}
function darkNext108() {
  /* v115 claudeB: the Dark Path's first goal is the Originals */ const g115 = typeof st115DarkGoal === 'function' ? st115DarkGoal() : null; if (g115) return g115;
  const d = CAMP70.dark, L = d.list || {};
  if (!L.house) return { title: 'Take a house', step: 'Pick any home in Valle de la Ceniza. Walk up to its door and choose “Take this house”.' };
  const h = darkHouse108(L.house.s);
  return { title: 'Hold the vale', step: 'The hearths are raised against you. Keep ' + (h ? h.name.replace(/^The /, 'the ') : 'your house') + ' through the night; sleep there to save.' };
}
function openDark108() {
  const d = CAMP70.dark, n = darkNext108(), L = d.list || {}, h = L.house ? darkHouse108(L.house.s) : null;
  const rows = DARK_LIST108.map(([id, t, why]) => { const s = darkState108(id);
    return '<div class="dl108 ' + (s === 'done' ? 'done' : s === 'later' ? 'later' : '') + '"><b>' + htmlText67(t) + '</b><span>' + htmlText67(s === 'done' ? 'done' : s === 'later' ? 'not in this build' : s === 'now' ? 'now' : s) + '</span><p>' + htmlText67(why) + '</p></div>'; }).join('');
  panel70('The Dark Path · Valle de la Ceniza',
    /* [MERGE v112 · sol] direct Dark Path starts have no victim: no "null is dead" line (A-1) */
    (d.victim ? '<div class="ash108"><s>First Light</s> · burned on day ' + d.day + '</div>' +
    '<p>' + htmlText67(d.victim + ' is dead and ' + (d.by ? d.by.split(' ')[0] + ' raised the hearths' : 'the hearths were raised') + '. There is no turning back inside the story; only your saves remember the guest you were.') + '</p>'
    : '<div class="ash108">The Dark Path · from the landing</div><p>' + htmlText67('You came ashore already on the Dark Path. There is no turning back inside the story.') + '</p>') +
    '<div class="note"><b>' + htmlText67(n.title) + '</b><p>' + htmlText67(n.step) + '</p></div>' + rows +
    (h ? '<p class="small">Your house: ' + htmlText67(h.name) + '. ' + htmlText67(darkThings108(L.house)) + '</p>' : ''),
    [['darkHouse108', L.house ? 'Go to your house' : 'Find a house to take', () => { const t = L.house ? darkHouse108(L.house.s) : darkNearestHouse108(); if (t) followCampaign70(darkDoor108(t), t.name); else closePanel(); }],
     ['darkWords108', 'Their words · what you understand', () => openWords108(openDark108)],
     ['darkRule109', 'How Castile treats them' + ((d.tree || []).length ? ' · ' + d.tree.length + ' on the tree' : ''), () => openRule109(openDark108)],
     ['darkClose108', 'Return to the island', closePanel]]);
}
HH.on('openCampaign70:gate', function () { if (dark108On()) { openDark108(); return false; } }, { id: 'claudeA/dark108:notebook', owner: 'claudeA', order: 108, stage: 'openCampaign70#menu94' });
/* the objective card, the goal chip and the gold marker follow the new list (called from objectiveTick837, renderGoals and stepTarget837) */
function darkObjective108(el) {
  if (!dark108On()) return false; const n = darkNext108(), key = 'dark|' + n.title + '|' + n.step;
  if (el.dataset.k !== key) { el.dataset.k = key; el.querySelector('small').textContent = 'The Dark Path · Valle de la Ceniza'; el.querySelector('b').textContent = n.title; el.querySelector('p').textContent = n.step; }
  el.classList.add('dark108'); return true;
}
function darkChip108() { return 'The Dark Path · ' + darkNext108().title.toLowerCase(); }
function darkTarget108() {
  if (!dark108On()) return undefined; const L = CAMP70.dark.list || {}, h = L.house ? darkHouse108(L.house.s) : darkNearestHouse108();
  if (!h) return null; const p = darkDoor108(h); return { x: p.x, y: p.y, z: p.z, title: L.house ? 'Your house · ' + h.name : 'A house to take · ' + h.name, person: 0 };
}
function darkNearestHouse108() { let b = null, bd = 1e9; for (const h of VALE63.structures) { if (!h || h.removed) continue; const p = darkDoor108(h), dd = Math.hypot(p.x - P.x, p.z - P.z); if (dd < bd) { bd = dd; b = h; } } return b; }

/* ---- taking a house ---- */
function darkHouseAt108() {
  if (!dark108On() || bmOn || IN.on) return null; let b = null, bd = 3.6;
  for (let i = 0; i < VALE63.structures.length; i++) { const h = VALE63.structures[i]; if (!h || h.removed) continue; const p = darkDoor108(h), dd = Math.hypot(p.x - P.x, p.z - P.z); if (dd < bd && Math.abs(P.y - p.y) < 2.5) { bd = dd; b = i; } }
  return b;
}
function darkThings108(H) {
  const fam = (H && H.family) || []; if (!fam.length) return 'Nobody has slept here for a long time. The hearth stone is cold.';
  const who = fam.map(n => n.split(' ')[0]), names = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
  return names + (who.length > 1 ? ' slept here' : ' slept here') + '. Their bowls, blankets and sleeping skins are still inside, and every Original knows whose they were.';
}
HH.on('actionsFor:filter', function (a) {
  try { const i = darkHouseAt108(); if (i == null) return a; const L = CAMP70.dark.list || {}; const h = darkHouse108(i);
    if (L.house && L.house.s === i) { a.unshift({ n: 'Your house · ' + h.name, ic: '', fn: () => openDark108() }); }
    else if (!L.house) { a.unshift({ n: 'Take this house · ' + h.name, ic: '', fn: () => darkAskHouse108(i) }); if (!a.name) a.name = h.name; }
    for (let k = a.length - 1; k >= 0; k--) if (a[k] && /^(Mend the latch|Light and watch|Buy 3 logs|Ask Diego)/.test(a[k].n || '')) a.splice(k, 1); /* First Light's steps burned with its notebook (To sol/bea: labels from talk:label) */
  } catch (err) { logErr?.(err && err.message, 'dark108:acts'); }
  return a;
}, { id: 'claudeA/dark108:take', owner: 'claudeA', order: 108 });
function darkAskHouse108(i) {
  const h = darkHouse108(i), fam = darkFamily108(h);
  panel70('Take ' + h.name.replace(/^The /, 'the ') + '?', '<p>' + htmlText67(darkThings108({ family: fam })) + '</p><p>Whoever lives here will not sleep here again. You can take only one house.</p>',
    [['darkTake108', 'Take it', () => { closePanel(); darkTakeHouse108(i); }], ['darkLeave108', 'Not this one', closePanel]]);
}
function darkTakeHouse108(i) {
  const d = CAMP70.dark, h = darkHouse108(i); if (!d || !h || (d.list.house)) return false;
  const people = structureResidents70(h), fam = people.filter(e => e.v.native63).map(e => e.v.name);
  d.list.house = { s: i, name: h.name, family: fam, day: dayCount };
  for (const e of people) { if (!e.v.native63) continue; e.v.evicted108 = i; } /* To claudeB/sol: evicted residents keep their beds in data; send them out (and to the defenders) */
  campaignEvent70('darkHouse', 'You took ' + h.name + '.', 0, { structure: i });
  try { HH.darkPath107 && HH.darkPath107.takeHouse({ structure: i, name: h.name, family: fam, day: dayCount }); } catch (_) {}
  darkEmit108('house', { structure: i, name: h.name, family: fam, residents: people.map(e => hookId102(e)) });
  const door = darkDoor108(h), cx = h.x + h.W / 2, cz = h.z + h.D / 2, y = h.y + 1;
  const shots = [CAM84.dolly([door.x, y + 1.5, door.z + 1.6], [door.x, y + 1.45, door.z - .4], [cx, y + .8, cz], 4.4, { fov: 44, tag: 'dark-house-in', cut: 'fade', caption: darkThings108(d.list.house) }),
    (() => { const hp = props.find(p => p.tid === 'hearth' && p.x >= h.x && p.x < h.x + h.W && p.z >= h.z && p.z < h.z + h.D), H = hp ? [hp.x + .5, hp.y + .35, hp.z + .5] : [cx, y + .4, cz];
      /* the cold hearth from the doorway side, low, as the one who now owns it would see it */
      return CAM84.dolly([H[0] + .9, H[1] + 1.2, H[2] + 2.6], [H[0] + .6, H[1] + .95, H[2] + 1.9], H, 4.4, { fov: 42, dof: .6, tag: 'dark-house-hearth', cut: 'fade', caption: 'The hearth is cold. This is your house now.' }); })()];
  if (!cine84Play('dark108-house', shots, { force: true })) toast('dark108', 'You took ' + h.name + '. ' + darkThings108(d.list.house), 6000);
  return true;
}
HH.on('night:end', function () { const d = dark108(); if (d && d.crossed && !P.dead) d.list.hold = (d.list.hold || 0) + 1; }, { id: 'claudeA/dark108:hold', owner: 'claudeA', order: 108 });

/* ---- their words: the Originals' Dark Path vocabulary and lines, subtitled only as far as you understand them ---- */
/* New words follow KEILAN72's sound rules (open syllables or final n/l/s, no clusters, penultimate stress). Claude A keeps this list. */
const WORDS108 = [
  { w: 'sunel', gloss: 'a stink, a bad smell', short: 'stink', pos: 'noun', tier: 1, say: 'SU.nel' },
  { w: 'sunu', gloss: 'to stink', short: 'stink', pos: 'verb', tier: 1, say: 'SU.nu' },
  { w: 'sauli', gloss: 'to wash, to bathe', short: 'wash', pos: 'verb', tier: 1, say: 'SAU.li' },
  { w: 'saulin', gloss: 'clean, washed', short: 'clean', pos: 'adj', tier: 1, say: 'SAU.lin' },
  { w: 'samelsau', gloss: 'a smoke bath of burned herbs (the Originals’ way of getting clean)', short: 'smoke bath', pos: 'noun', tier: 3, say: 'sa.MEL.sau' },
  { w: 'vosatan', gloss: 'blood-one: a killer of people at the hearth', short: 'killer', pos: 'noun', tier: 1, say: 'vo.SA.tan' },
  { w: 'maveste', gloss: 'not-guest: one who broke guesthood', short: 'guest-breaker', pos: 'noun', tier: 2, say: 'ma.VES.te' },
  { w: 'kuthetan', gloss: 'a taker: one who takes what belongs to a hearth', short: 'taker', pos: 'noun', tier: 2, say: 'ku.THE.tan' },
  { w: 'sulotan', gloss: 'a liar', short: 'liar', pos: 'noun', tier: 2, say: 'su.LO.tan' },
  { w: 'aanvetan', gloss: 'a breaker of the Keeping', short: 'Keeping-breaker', pos: 'noun', tier: 3, say: 'aan.VE.tan' },
  { w: 'sunkehel', gloss: 'rotten-skin: an insult for Castilians', short: 'rotten-skin', pos: 'noun', tier: 2, say: 'sun.KE.hel' },
  { w: 'veelsun', gloss: 'a stinking rag: an insult for Castilian clothes', short: 'stinking rag', pos: 'noun', tier: 2, say: 'VEEL.sun' },
  { w: 'tamovasta', gloss: 'one kept in a house against their will: a hostage', short: 'hostage', pos: 'noun', tier: 2, say: 'ta.mo.VAS.ta' },
  { w: 'tamensu', gloss: 'a house whose people are gone (taken or dead)', short: 'emptied house', pos: 'noun', tier: 2, say: 'ta.MEN.su' },
];
const LINES108 = [
  /* smell: from the first day, on both paths */
  { id: 'd108smellCrew', k: 'Kastila sunutha.', gloss: 'Castilians stink-I.saw', en: 'The Castilians stink. I can smell it myself.', use: 'An Original about the crew, any day', words: [['Kastila', 'Kastila'], ['sunutha', 'sunu', 'tha']] },
  { id: 'd108smellAsk', k: 'Hen sunune?', gloss: 'what stink-?', en: 'What is that smell?', use: 'One Original to another, near the crew', words: [['Hen', 'hen'], ['sunune', 'sunu', 'ne']] },
  { id: 'd108smellAnswer', k: 'Kastila. Vena ma saulin.', gloss: 'Castilians. sea not clean', en: 'The Castilians. Even the sea could not wash them.', use: 'The answer', words: [['Kastila', 'Kastila'], ['Vena', 'vena'], ['ma', 'ma'], ['saulin', 'saulin']] },
  { id: 'd108smellYou', k: 'Si sunutha. Elasa sauli!', gloss: 'you stink-I.saw. water-at wash!', en: 'You stink. Go and wash in the water!', use: 'To a dirty player', words: [['Si', 'si'], ['sunutha', 'sunu', 'tha'], ['Elasa', 'ela', 'sa'], ['sauli', 'sauli']] },
  { id: 'd108smellRag', k: 'Veelsun le kehel, tavi sunutha.', gloss: 'stinking.rag and skin, two stink-I.saw', en: 'The rag and the skin under it, both stink.', use: 'About a filthy player', words: [['Veelsun', 'veelsun'], ['le', 'le'], ['kehel', 'kehel'], ['tavi', 'tavi'], ['sunutha', 'sunu', 'tha']] },
  { id: 'd108blood', k: 'Vosa si kehelsa!', gloss: 'blood you skin-at!', en: 'There is blood on your skin!', use: 'To a bloodied player', words: [['Vosa', 'vosa'], ['si', 'si'], ['kehelsa', 'kehel', 'sa']] },
  { id: 'd108clean', k: 'Si saulin. Aano.', gloss: 'you clean. true', en: 'You are clean. Truly.', use: 'After the player washes', words: [['Si', 'si'], ['saulin', 'saulin'], ['Aano', 'aano']] },
  /* the crossing and the Dark Path */
  { id: 'd108raise', k: 'Keilaki! Vosatan tesa!', gloss: 'hearth-toward! killer here!', en: 'To the hearths! The killer is here!', use: 'The witness who raises the hearths', words: [['Keilaki', 'keila', 'ki'], ['Vosatan', 'vosatan'], ['tesa', 'tesa']] },
  { id: 'd108dead', k: '{name} hentiltha.', gloss: '{name} die-past-I.saw', en: '{name} is dead. I saw it.', use: 'Of the dead', words: [['hentiltha', 'henta', 'il', 'tha']] },
  { id: 'd108noGuest', k: 'Si ma veste. Si maveste.', gloss: 'you not guest. you guest-breaker', en: 'You are no guest. You broke it.', use: 'To the player after the crossing', words: [['Si', 'si'], ['ma', 'ma'], ['veste', 'veste'], ['Si', 'si'], ['maveste', 'maveste']] },
  { id: 'd108island', k: 'Esmaru si molonruu.', gloss: 'island you eat-future-carried', en: 'The island will eat you. So it has always been.', use: 'A curse after the crossing', words: [['Esmaru', 'Esmaru'], ['si', 'si'], ['molonruu', 'molo', 'on', 'ruu']] },
  { id: 'd108ours', k: 'Ma tole tesa. Te thaal nera.', gloss: 'not walk here. this land we-not-you', en: 'Do not walk here. This land is ours, not yours.', use: 'Warning off the player', words: [['Ma', 'ma'], ['tole', 'tole'], ['tesa', 'tesa'], ['Te', 'te'], ['thaal', 'thaal'], ['nera', 'nera']] },
  { id: 'd108liar', k: 'Sulotan, kuthetan!', gloss: 'liar, taker!', en: 'Liar! Taker!', use: 'An insult', words: [['Sulotan', 'sulotan'], ['kuthetan', 'kuthetan']] },
  { id: 'd108rot', k: 'Sunkehel!', gloss: 'rotten-skin!', en: 'Rotten-skin!', use: 'An insult for any Castilian', words: [['Sunkehel', 'sunkehel']] },
  { id: 'd108rat', k: 'Murisa!', gloss: 'barrow.rat!', en: 'Rat!', use: 'An insult', words: [['Murisa', 'murisa']] },
  { id: 'd108keeping', k: 'Aanvetan. Aunsi si ma orilonruu.', gloss: 'Keeping-breaker. warmth.of.the.dead you not remember-future-carried', en: 'Keeping-breaker. The dead will not remember you.', use: 'The worst thing they say', words: [['Aanvetan', 'aanvetan'], ['Aunsi', 'aunsi'], ['si', 'si'], ['ma', 'ma'], ['orilonruu', 'orili', 'on', 'ruu']] },
  { id: 'd108house', k: 'Tamensu. Aunsi ma kosa.', gloss: 'emptied.house. warmth.of.the.dead not there', en: 'An emptied house. Their dead will not keep you warm.', use: 'About the house you took', words: [['Tamensu', 'tamensu'], ['Aunsi', 'aunsi'], ['ma', 'ma'], ['kosa', 'kosa']] },
].map(p => ({ id: p.id, k: p.k, gloss: p.gloss, en: p.en, use: p.use, words: p.words.map(([f, lemma, ...sfx]) => ({ f, lemma, sfx })) }));
for (const w of WORDS108) if (!LEX72.has(w.w.toLowerCase())) { KEILAN72.lexicon.push(w); LEX72.set(w.w.toLowerCase(), w); }
for (const p of LINES108) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push(p);
const DARK_SAYS108 = { raise: 'd108raise', insult: ['d108liar', 'd108rot', 'd108rat', 'd108noGuest', 'd108island', 'd108ours', 'd108keeping'] };
/* the subtitle: every word you know is glossed in place, the rest stays a gap; when you know them all you get the whole sentence */
function sub108(p, name) {
  const L = letters72(); if (!L) return p.en.replace(/\{name\}/g, name || '');
  let all = true, any = false; const out = [];
  for (const w of p.words) { const k = String(w.lemma || '').toLowerCase(), e = LEX72.get(k); if (e && L.known[k]) { out.push(e.short); any = true; } else { all = false; if (out[out.length - 1] !== '…') out.push('…'); } }
  if (all) return p.en.replace(/\{name\}/g, name || '');
  return any ? out.join(' ') : '';
}
function darkLine108(key, name) { const p = phrase72(DARK_SAYS108[key] || key); if (!p) return ''; const k = p.k.replace(/\{name\}/g, name || ''), s = sub108(p, name); return '“' + k + '”' + (s ? ' (' + s + ')' : ''); }
function say108(e, id, name, ms) { const p = phrase72(id); if (!p || !e || !e.v || !canHear72(e)) return false; hearPhrase72(p); const k = p.k.replace(/\{name\}/g, name || ''), s = sub108(p, name); npcSay(e, k + (s ? ' (' + s + ')' : ''), ms || 3000 + k.length * 45); return true; }
function openWords108(back) {
  const L = letters72() || { known: {} }, known = KEILAN72.lexicon.filter(w => L.known[w.w.toLowerCase()]);
  const row = w => '<tr><td><b>' + htmlText67(w.w) + '</b></td><td class="small">' + htmlText67(w.say || '') + '</td><td>' + (L.known[w.w.toLowerCase()] ? htmlText67(w.gloss) : '<span class="small">not yet understood</span>') + '</td></tr>';
  const lines = LINES108.map(p => '<p><i>' + htmlText67(p.k.replace(/\{name\}/g, '…')) + '</i><br><span class="small">' + htmlText67(sub108(p, '…') || 'You do not understand any of it yet.') + '</span></p>').join('');
  panel70('Their words', '<p>The Originals curse and talk in Keilan. You learn it by ear, word by word; each word you know is subtitled from then on. You know ' + known.length + ' of ' + KEILAN72.lexicon.length + ' words.</p>' +
    '<div class="note"><b>Words of the Dark Path</b><table class="w108">' + WORDS108.map(row).join('') + '</table></div><div class="note"><b>What they say to you, as far as you understand it</b>' + lines + '</div>',
    [['wordsBack108', 'Back', back || closePanel]]);
}

/* ---- the Originals say what they think: insults after the crossing, smell from the first day (both paths) ---- */
function darkVoices108(dt) {
  DARK108.lastAct -= dt; if (DARK108.lastAct > 0 || CINE84.on || IN.on || bmOn || !running || inMenu) return;
  const near = villagers().filter(e => e.v.native63 && !e.dead && !e.hidden && !e.v.sleeping && (e.v.age ?? 30) >= 14 && Math.hypot(e.x - P.x, e.z - P.z) < 9 && Math.abs(e.y - P.y) < 3).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
  if (!near.length) { DARK108.lastAct = 2; return; }
  const e = near[0], sm = smell108();
  if (dark108On()) { const ids = DARK_SAYS108.insult; if (say108(e, ids[(Math.random() * ids.length) | 0])) DARK108.lastAct = 9 + Math.random() * 8; else DARK108.lastAct = 2; return; }
  if (blood108() > 15 && Math.hypot(e.x - P.x, e.z - P.z) < 6) { if (say108(e, 'd108blood')) { DARK108.lastAct = 40; return; } }
  if (sm >= 45 && Math.hypot(e.x - P.x, e.z - P.z) < 5 && Math.random() < .5) { if (say108(e, sm >= 70 ? 'd108smellRag' : 'd108smellYou')) { DARK108.lastAct = 55 + Math.random() * 30; darkEmit108Hyg('comment', { speaker: hookId102(e), about: 'player', smell: sm }); return; } }
  /* the running gap: two Originals near the crew ask what that smell is */
  const crew = villagers().find(o => !o.v.native63 && !o.dead && !o.hidden && Math.hypot(o.x - e.x, o.z - e.z) < 7 && hyg107Smell(o) >= 40); /* the crew never bathe ([HYGIENE v107]) */
  const other = near.find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 4);
  if (crew && other && Math.random() < .35) { if (say108(e, 'd108smellAsk')) { setTimeout(() => { try { say108(other, 'd108smellAnswer'); } catch (_) {} }, 2600); DARK108.lastAct = 90 + Math.random() * 60; darkEmit108Hyg('comment', { speaker: hookId102(e), about: hookId102(crew) }); return; } }
  DARK108.lastAct = 6;
}
/* ===================== [DARK v108] THE DARK PATH: DOOR 1, THE CROSSING, THE NEW NOTEBOOK, TAKING A HOUSE END ===================== */

/* ===================== [HYGIENE v108] PROMPTS AND THE CLEAN READOUT BEGIN · claudeA ===================== */
/* Dark Path build order step 1 (both paths), Claude A's part, on Claude B's stat ([HYGIENE v107]: hyg107State/Smell/Wash/Bloody, HYGIENE107.WAYS).
   Here: a readout that appears only when you are not clean; the words on every wash prompt and what each one says after; the Originals'
   remarks on your smell and the crew's (from the first day, in Keilan, partly subtitled). To codex: the stat's saving and effects are yours. */
const HYG108 = { t: 0, key: '' };
function smell108() { return hyg107Smell(P); }
function blood108() { return hyg107State(P).blood; }
function darkEmit108Hyg(name, ev) { try { HH.run('hygiene:' + name, ev || {}); } catch (_) {} }
/* the prompt lines for each way (Claude B's placeholders replaced; v108 claudeA, words in his WAYS table) */
Object.assign(HYG107.WAYS.water, { line: 'The cold takes the dirt and the blood with it. Anyone on the bank could have watched.' });
Object.assign(HYG107.WAYS.well, { line: 'A bucket over the head, in view of the whole village. Cleaner, not clean.' });
Object.assign(HYG107.WAYS.basin, { line: 'Quick and private. The worst of it is off; the river would do better.' });
Object.assign(HYG107.WAYS.steam, { line: 'Steam and bitter herbs, the island way. You have never been this clean, and they can tell.' });
/* murder() raises no combat:kill, so a killing in the street would leave you clean: it soaks the killer like any kill (To claudeB) */
/* claudeA/hyg108:murder folded into [HYGIENE v107] (hygiene107:murder), deduped against combat:kill · claudeB */
function hygWord108() { const s = smell108(); return s < 20 ? '' : s < 45 ? 'Grubby' : s < 70 ? 'Dirty' : 'Filthy'; }
function hygHud108(dt) {
  HYG108.t -= dt; if (HYG108.t > 0) return; HYG108.t = .5;
  let el = $('#hyg108'); if (!el) { el = document.createElement('div'); el.id = 'hyg108'; document.body.appendChild(el); }
  const w = hygWord108(), b = blood108() > 15, on = running && !inMenu && !isCreative() && (w || b) && !document.body.classList.contains('cine84');
  const key = on ? w + '|' + b : '';
  if (key !== HYG108.key) { HYG108.key = key; el.innerHTML = on ? '<i></i>' + (b ? '<b>Bloodied</b>' : '') + (w ? '<span>' + w + '</span>' : '') + '<small>' + (b ? 'Wash in the river or sea to get it off' : 'People notice. Wash in water or at a basin') + '</small>' : ''; el.className = on ? 'on' + (b ? ' blood' : '') : ''; }
  if (on) { const o = $('#obj837'), r = o && !o.classList.contains('hidden') ? o.getBoundingClientRect() : null; el.style.top = (r ? Math.round(r.bottom + 6) : 12) + 'px'; }
}
function washPlace108() { return P.y <= SEA + 2.2 ? 'sea' : 'river'; }
function wash108(way, how) {
  const before = smell108(), night = skyDay() < .3; hyg107Wash(P, way);
  const seen = way !== 'basin' && villagers().some(e => !e.dead && !e.hidden && !e.v.sleeping && Math.hypot(e.x - P.x, e.z - P.z) < 25);
  let t = HYG107.WAYS[way].line || 'Clean.';
  if (way === 'water') t = (how === 'sea' ? 'The sea is cold. ' : 'The river is cold. ') + (night ? 'In the dark, anything on the bank can hear you splashing.' : seen ? 'Anyone on the bank can see you.' : 'Nobody is watching, this time.');
  toast('wash108', t, 3600);
  const e = villagers().find(o => o.v.native63 && !o.dead && !o.hidden && Math.hypot(o.x - P.x, o.z - P.z) < 7);
  if (e && !dark108On() && before >= 45 && smell108() < 20) setTimeout(() => { try { say108(e, 'd108clean'); } catch (_) {} }, 1200);
}
HH.on('actionsFor:filter', function (a) {
  try {
    if (!a || isCreative()) return a; const well = !!(tgt && tgt.prop && tgt.prop.tid === 'well');
    for (let i = 0; i < a.length; i++) { const o = a[i]; if (!o || o.n !== 'Wash') continue;
      if (!well) { const how = washPlace108(); a[i] = { n: 'Wash in the ' + how + ' · free, cold, in the open', ic: o.ic, fn: () => startAct({ name: 'Washing in the ' + how, icon: '', dur: 5, fill: { hyg: 35 }, end: () => wash108('water', how) }) }; }
      else a[i] = { n: 'Wash at the well · partly, in view of the village', ic: o.ic, fn: () => startAct({ name: 'Washing at the well', icon: '', dur: 3, fill: { hyg: 20 }, end: () => wash108('well') }) };
    }
    const p = tgt && tgt.prop;
    if (p && (p.tid === 'hearth' || p.tid === 'bed') && smell108() >= 20) {
      const jug = (inv.water72 || 0) > 0;
      a.push({ n: jug ? 'Wash at the basin · private, uses a jug of water' : 'Wash at the basin · fill a jug at the well first', ic: '', fn: () => { if (!(inv.water72 > 0)) { toast('wash108', 'The basin is dry. Fill a jug of water at the well and carry it here.', 3600); return; } takeItem('water72', 1); startAct({ name: 'Washing at the basin', icon: '', dur: 3, fill: { hyg: 20 }, end: () => wash108('basin') }); } });
    }
    for (const o of a) if (o && o.n === 'Steam with herbs') o.n = 'Steam with herbs · the island way, fully clean';
  } catch (err) { logErr?.(err && err.message, 'hyg108'); }
  return a;
}, { id: 'claudeA/hyg108:wash', owner: 'claudeA', order: 109 });

{ const st = document.createElement('style'); st.id = 'dark108css'; st.textContent = `
#hyg108{position:fixed;z-index:6;left:max(12px,env(safe-area-inset-left));display:none;align-items:center;gap:8px;max-width:min(300px,40vw);box-sizing:border-box;padding:6px 11px 6px 9px;border-radius:9px;
  background:linear-gradient(180deg,#1b1410e8,#100b08e8);border:1px solid #8a6a3f;box-shadow:0 4px 14px #0008;color:#efe2c4;font:600 12px/1.2 system-ui,sans-serif;flex-wrap:wrap;pointer-events:none}
#hyg108.on{display:flex}#hyg108 i{width:9px;height:9px;border-radius:50%;background:#9b7a45;box-shadow:0 0 0 2px #9b7a4533}#hyg108.blood i{background:#b8382a;box-shadow:0 0 0 2px #b8382a44}
#hyg108 b{color:#ffb4a4;letter-spacing:.06em;text-transform:uppercase;font-size:11px}#hyg108 span{letter-spacing:.06em;text-transform:uppercase;font-size:11px;color:#e8c46a}
#hyg108 small{flex-basis:100%;font:italic 400 12px/1.25 Georgia,serif;color:#d8c9a8}
@media (max-height:480px){#hyg108 small{display:none}}
#obj837.dark108{border-color:#a2402c;background:linear-gradient(180deg,#22100cf0,#140807f0)}#obj837.dark108 small{color:#e07a5a}
#burn108{position:fixed;z-index:55;left:50%;top:50%;width:min(420px,70vw);height:min(330px,78vh);transform:translate(-50%,-50%);pointer-events:none;display:none;font:400 16px/1.35 Georgia,serif}
body:has(#screen:not(.hidden)) #burn108{display:none!important}#burn108.on{display:block;animation:burnIn108 .6s ease-out both, burnOut108 .9s 10.4s ease-in both}
#burn108 .pg{position:absolute;inset:0;box-sizing:border-box;padding:18px 22px;border-radius:10px;border:1.5px solid #c9a24f;background:linear-gradient(180deg,#241a12,#16100b);box-shadow:0 18px 50px #000c;color:#f1e3c2;overflow:hidden}
#burn108 .pg small{display:block;font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d9b45a;margin-bottom:10px}
#burn108 .pg p{margin:6px 0;font-size:clamp(13px,1.8vw,17px)}
#burn108 .old{-webkit-mask-image:linear-gradient(0deg,transparent 0,transparent var(--b),#000 calc(var(--b) + 12%));mask-image:linear-gradient(0deg,transparent 0,transparent var(--b),#000 calc(var(--b) + 12%));animation:burnUp108 3.4s .8s ease-in both}
#burn108 .old .fire{position:absolute;left:-10%;right:-10%;height:34px;bottom:calc(var(--b) - 6px);background:radial-gradient(ellipse at 50% 60%,#ffd27ae0,#ff7a2ac0 35%,#7a1d0880 60%,transparent 72%);filter:blur(2px);animation:burnUp108 3.4s .8s ease-in both}
#burn108 .new{border-color:#a2402c;background:linear-gradient(180deg,#22100c,#140807);opacity:0;animation:fadeIn108 .8s 3.9s ease-out both}
#burn108 .new small{color:#e07a5a}#burn108 .new p{opacity:0;animation:writeIn108 .7s ease-out both;border-bottom:1px solid #a2402c44;padding-bottom:4px}
@property --b{syntax:'<percentage>';inherits:true;initial-value:-12%}
@keyframes burnUp108{from{--b:-12%}to{--b:104%}}@keyframes fadeIn108{to{opacity:1}}@keyframes writeIn108{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
@keyframes burnIn108{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}@keyframes burnOut108{to{opacity:0;transform:translate(-50%,-54%)}}
@media (max-height:480px){body #cine84 .ttl{top:calc(6vh + 5vh);bottom:auto}#burn108 .pg{padding:10px 14px}#burn108 .pg p{margin:3px 0;font-size:13px}}
.chapter70 .ash108{font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a08a6a;margin:-2px 0 8px}.chapter70 .ash108 s{color:#c06048}
.chapter70 .dl108{border-left:3px solid #a2402c;padding:4px 10px;margin:6px 0}.chapter70 .dl108 b{font-weight:600}.chapter70 .dl108 span{float:right;font:600 11px/1.6 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#e07a5a}
.chapter70 .dl108 p{margin:2px 0 0;font-size:14px;opacity:.85}.chapter70 .dl108.done{border-color:#6f8f4a}.chapter70 .dl108.done span{color:#a9c77c}.chapter70 .dl108.later{opacity:.55}.chapter70 .dl108.later span{color:#a08a6a}
.chapter70 table.w108{width:100%;border-collapse:collapse;font-size:14px}.chapter70 table.w108 td{padding:3px 6px;border-bottom:1px solid #ffffff14;vertical-align:top}`;
  if (!document.getElementById('dark108css')) document.head.appendChild(st); }
HH.on('tick:after', function (dt) {
  try { const s = typeof dt === 'number' && dt < 1 ? dt : .016; hygHud108(s); if (inMenu || CINE84.on) { const b = $('#burn108'); if (b && b.className) b.className = ''; } if (!campaignOn70() || inMenu || paused) return; darkCineTick108(s); darkVoices108(s); }
  catch (err) { logErr?.(err && err.message, 'dark108'); }
}, { id: 'claudeA/dark108:tick', owner: 'claudeA', order: 108 });
HH.on('startGame:before', function () { delete CAMP70.dark; /* initialiseCampaign70 assigns over CAMP70 without removing keys: a new story must not inherit the last one's Dark Path (a loaded save restores its own) */ Object.assign(DARK108, { pend: null, reporters: [], cine: false, flared: false, lastAct: 0, ticket: null }); HYG108.key = ''; const b = $('#burn108'); if (b) b.className = ''; }, { id: 'claudeA/dark108:reset', owner: 'claudeA', order: 108 });
try { if (QA102) window.HHDARK108 = { DARK108, HYG108, cross: darkCross108, take: darkTakeHouse108, open: openDark108, words: openWords108, sub: sub108, smell: smell108 }; } catch (_) {}
