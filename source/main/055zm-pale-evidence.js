/* Blood/remains are persistent visible evidence. Bags do not wash the player.
   Civilian fear uses the existing facial rig, navigation, homes and memory systems. */
function paleMarkEvidence(reason,source){return PALE_EVIDENCE.mark(reason,source);}
const PALE_EVIDENCE=(()=>{
  const api={err:null},local={people:{}},cl=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
  const root=()=>!CHARLAB.on?(CAMP70.paleEvidence1||={people:{}}):local;
  function state(){const r=root();r.people||={};return r.people[id71(P)]||=( {level:0,seq:0,seen:{},lastBath:dayCount,streak:0,lastFullHour:now71(),noticeDay:-1} );}
  function mark(reason,source){const s=state();s.level=100;s.seq++;s.reason=reason;s.source=Number(source)||0;hyg107Bloody(P,35,reason);return s;}
  function stains(){const h=hyg107State(P),s=state();return{dirt:cl(Math.max(h.dirt,s.dirtStain||0))/100,blood:cl(Math.max(h.blood,s.bloodStain||0,s.level>0?25:0))/70};}
  function tint(col,cloth=false){const h=stains(),mud=h.dirt*(cloth?.45:.25),blood=Math.min(.72,h.blood*(cloth?.65:.5));return col.map((c,i)=>(c*(1-mud)+[.25,.19,.12][i]*mud)*(1-blood)+[.28,.025,.018][i]*blood);}
  function visible(){const s=state(),h=held();return s.level>0||hyg107State(P).blood>15||h?.id==='flesh1195'||!!(BODY63.carry&&!BODY63.carry.living63);}
  function washed(way){const W=HYG107.WAYS[way];if(!W)return false;const s=state();s.dirtStain=(s.dirtStain||0)*(1-W.dirt);s.bloodStain=(s.bloodStain||0)*(1-W.blood);if(W.dirt<1||W.blood<1)return false;s.level=0;s.reason=null;
    if(s.lastBath!==dayCount||s.streak===0){s.streak=s.streak&&s.lastBath===dayCount-1?s.streak+1:1;s.lastBath=dayCount;s.noticeDay=-1;}s.lastFullHour=now71();return true;}
  const wash=hyg107Wash;hyg107Wash=function(e,way){const r=wash.apply(this,arguments);if(r&&(e===P||!e))washed(way);return r;};
  HH.on('hygiene:bloodied',o=>{if(o.who!==hookId102(P))return;const s=state(),h=hyg107State(P);s.dirtStain=Math.max(s.dirtStain||0,h.dirt);s.bloodStain=Math.max(s.bloodStain||0,h.blood);if(!s.level){s.seq++;s.reason=o.why||'blood';}s.level=100;},{id:'hygiene:bloodied@paleEvidence',owner:'codex'});
  function canSee(e){if(!e?.v||e.dead||e.hidden||e.v.sleeping||e.carried63||e.hold63||e._dyT!==undefined)return false;
    const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);return d<12&&(d<2.5||(-Math.sin(e.yaw||0)*dx-Math.cos(e.yaw||0)*dz)/Math.max(.01,d)>-.1)&&lawLOS(e.x,e.y+1.4,e.z,P.x,P.y+1.1,P.z);}
  function witness(e){if(!visible()||!canSee(e)||e.cop||cbLawman(e)||e.brawl)return false;const s=state(),id=id71(e),last=s.seen[id];if(last!=null&&now71()-last<2)return false;s.seen[id]=now71();
    leaveService66(e);leaveHomeVisit68(e);e.v.paleFear1={until:now71()+2,recoil:.75,home:e.v.home,source:id71(P)};e.v.cur='paleFearHome';e.v.gk=null;e.v.path=null;e.working=false;
    remember68(e,'paleEvidence',FAM.me+' was covered in blood or human remains; I believed they had killed someone or helped the Pale.',id71(P));addFriend(e,-8);bumpFeel(e,'fear',30,'blood and human remains','you');
    event71('paleEvidenceSeen',{person:id,by:id71(P),witnesses:[id],blood:hyg107State(P).blood,gore:s.level>0});npcSay(e,(e.v.age??30)<14?'I want to go home!':'Blood—and the things on your hands! Lock the door!',3500);return true;
  }
  function fearCase(e,dt){const s=e.v?.paleFear1;if(!s)return false;if(e.dead||e.hp<=0||e.hold63||e.carried63||e.brawl||e._dyT!==undefined)return false;
    if(now71()>=s.until){delete e.v.paleFear1;e.v.cur=null;return false;}e.v.cur='paleFearHome';
    if(s.recoil>0){s.recoil-=dt;e.dirx=e.dirz=e.wantSp=0;faceTo(e,P.x-e.x,P.z-e.z,6,dt);e.v.act='Recoiling from blood and remains';return true;}
    const home=propById(s.home)||props.find(p=>p.tid==='chapel')||town.hall,door=home&&(homeDoor(home)||{x:home.cx,y:home.y,z:home.cz});
    if(!door){cbFlee(e,6,'rep');delete e.v.paleFear1;return false;}
    const result=goTo(e,'paleFearHome-'+s.home,()=>({goal:nearGoal(door.x+.5,door.z+.5,door.y,1),gx:door.x+.5,gy:door.y,gz:door.z+.5}),dt);e.v.act='Running home to bolt the door';e.wantSp=Math.max(e.wantSp||0,(e.def?.speed||1.5)*1.45);
    if(result==='fail'){cbFlee(e,8,'rep');delete e.v.paleFear1;return false;}
    if(result==='arrived'||Math.hypot(e.x-door.x-.5,e.z-door.z-.5)<1.35){e.dirx=e.dirz=e.wantSp=0;e.hidden=true;e.v.inside=true;e.v.inDoor=[e.x,e.z,e.y];e.v.inT=30;e.v.act='Hiding at home after seeing blood';}return true;
  }
  HH.on('civicWant:filter',(base,e)=>e.v?.paleFear1&&e.v.paleFear1.until>now71()&&!['fight','carePatient71'].includes(base)?'paleFearHome':base,{id:'civicWant@paleEvidence',owner:'codex',order:200001});
  const civic=civicCase;civicCase=function(e,dt,hr){return fearCase(e,dt)||civic.apply(this,arguments);};
  const human=humanDraw;humanDraw=function(e){const n=HU.q.length,cap=e._bfCap,strength=e._bfCapS,fear=e.v?.paleFear1,disgust=e.v?.paleDisgust1>now71();
    const useDisgust=disgust||fear?.recoil>0&&hyg107Smell(P)>45;
    if((fear||useDisgust)&&!(e.hitT>0)&&!(e.knT>0)&&e._dyT===undefined){e._bfCap=useDisgust?'disgust':'scared';e._bfCapS=useDisgust?.9:.95;}
    let r;try{r=human.apply(this,arguments);}finally{if(cap===undefined)delete e._bfCap;else e._bfCap=cap;if(strength===undefined)delete e._bfCapS;else e._bfCapS=strength;}
    if((fear||disgust)&&HU.q.length>n){const q=HU.q[HU.q.length-1];if(q.e===e){q.o.paleFearHome=fear;q.o.paleDisgust=disgust;}}return r;};
  HH.on('poseBones:pose',(A,D,dn,o)=>{const f=o?.paleFearHome;if(!f||f.recoil<=0)return;A.T1[0]=-.12;A.H1[0]=-.1;A.la=A.ra=.75;A.lf=A.rf=1.25;A.lz=.25;A.rz=-.25;},{id:'poseBones:pose@paleEvidence',owner:'codex',order:1220});
  let timer=0;
  function tick(dt){if(!running||paused||inMenu||bmOn||demo94IsSandbox())return;const s=state();s.dirtStain=Math.max(s.dirtStain||0,law.dirt||0);s.bloodStain=Math.max(s.bloodStain||0,P.blood107||0);law.dirt=Math.max(law.dirt||0,s.dirtStain);P.blood107=Math.max(P.blood107||0,s.bloodStain,s.level>0?25:0);
    const age=dayCount-s.lastBath;if(age>=4){law.dirt=Math.max(law.dirt||0,Math.min(100,80+(age-4)*5));if(s.noticeDay!==dayCount){s.noticeDay=dayCount;toast('bathDue','It has been '+age+' days since a full bath. The smell is becoming hard to hide.',5000);}}
    timer-=dt;if(timer>0)return;timer=.6;
    for(const e of villagers()){if(!canSee(e))continue;if(visible()){witness(e);continue;}
      if(hyg107Smell(P)>45&&Math.hypot(e.x-P.x,e.z-P.z)<5){e.v.paleDisgust1=now71()+.35;if(e.v.smellNoticeDay1!==dayCount){e.v.smellNoticeDay1=dayCount;npcSay(e,'The smell—please, wash before you come closer.',3200);addFriend(e,-1);}continue;}
      if(hyg107Smell(P)<20&&now71()-s.lastFullHour<4&&Math.hypot(e.x-P.x,e.z-P.z)<7&&e.v.bathNoticeDay1!==dayCount){e.v.bathNoticeDay1=dayCount;let own;try{own=tongueOf72(e)?.own;}catch(_){}
        const castilian=!e.v.native63&&(!own||own==='castilian');if(castilian&&s.streak>=2){addFriend(e,-1);npcSay(e,(e.v.age??30)<18?'Another bath? Again?':'A bath every day? The padre would call that vanity—and lust.',3500);}
        else if(!castilian){addFriend(e,1);npcSay(e,'Clean water suits you. Your shipmates could learn to wash.',3500);}
      }
    }
  }
  HH.on('tick:after',dt=>{try{tick(Math.min(+dt||.016,.25));}catch(e){api.err=String(e.stack||e);}},{id:'tick@paleEvidence',owner:'codex',order:200001});
  // Third-person clothing uses the existing surface-local mud/spatter shader;
  // the simple first-person fallback receives the same live stain amounts.
  // In the stage of the base body light (010), after it: run before it, its default put every stain back to
  // .45 outdoors and none indoors, so he was half dirty after a bath and no dirtier after a day's digging.
  function uniforms(pr,dn){if(dn?.uid!==playerDNA().uid)return;const h=stains();if(pr.u.uDirt)gl.uniform1f(pr.u.uDirt,h.dirt);if(pr.u.uBlood)gl.uniform1f(pr.u.uBlood,Math.min(1,h.blood));}
  HH.on('drawHumanMesh:before',(dn)=>{const pr=huProg();if(dn?.uid===playerDNA().uid){gl.useProgram(pr.p);uniforms(pr,dn);}},{id:'drawHumanMesh@playerStains',owner:'codex',stage:'drawHumanMesh#19',order:220002});
  const hand=vmHand105;vmHand105=function(G,side,skin,vb,pose){return hand.call(this,G,side,tint(skin),vb,pose);};
  const arm=vmArm;vmArm=function(h,side,el,skin,sleeve,cuff,vb){return arm.call(this,h,side,el,tint(skin),tint(sleeve,true),tint(cuff,true),vb);};
  HH.on('extSave:filter',d=>{d.paleEvidence1=copy69(CAMP70.paleEvidence1||{people:{}});return d;},{id:'extSave@paleEvidence',owner:'codex',order:210001});
  HH.on('extLoad:filter',(r,d)=>{CAMP70.paleEvidence1=d?.paleEvidence1||{people:{}};return r;},{id:'extLoad@paleEvidence',owner:'codex',order:210001});
  Object.assign(api,{state,mark,washed,visible,canSee,witness,fearCase,tick,stains,tint,uniforms});if(window.__HH_TEST||CHARLAB.on)window.__paleEvidence=api;return api;
})();
