/* ===================== MAKING A LIVING: skills, jobs, minigames, errands, stolen goods ===================== */
/* Sims 4 skills (levels 0 to 10, a pop up when one rises), learned The Forest way by doing things.
   Skills decide which service jobs will hire you, your rank there and your pay. Your honor and renown matter too.
   Charisma and reputation change what services cost you. Stolen goods work like Kingdom Come: Deliverance. */
const SKILLS={strength:['Strength','','Chopping, mining, building and hard labour.'],charisma:['Charisma','','Talking, compliments, jokes and haggling. Lowers prices.'],
  hospitality:['Hospitality','','Pouring ale and serving at the tavern.'],trade:['Trade','','Selling and minding shops. Better sell prices.'],
  smithing:['Smithing','','Hammering iron at the forge and crafting tools.'],scholarship:['Scholarship','','Reading, copying and teaching.'],
  herbalism:['Herbalism','','Gathering herbs and healing.'],martial:['Martial','','Fighting, archery and keeping the watch.'],
  stealth:['Stealth','','Pickpocketing and pocketing goods unseen.'],gardening:['Gardening','','Planting, farming and orchards.']};
const SK={xp:{},lv:{}};function skReset(){for(const k in SKILLS){SK.xp[k]=0;SK.lv[k]=0}}skReset();
const skNeed=l=>40+l*35;
function skill(k){return SK.lv[k]||0}
function addXP(k,n){if(!SKILLS[k])return;if(SK.lv[k]>=10)return;SK.xp[k]=(SK.xp[k]||0)+n;let up=false;while(SK.lv[k]<10&&SK.xp[k]>=skNeed(SK.lv[k])){SK.xp[k]-=skNeed(SK.lv[k]);SK.lv[k]++;up=true}
  if(up){sfx.chime&&sfx.chime();toast('skill',SKILLS[k][0]+' rose to level '+SK.lv[k]+'! '+skPerk(k),4200);G['sk_'+k]=SK.lv[k]}}
function skPerk(k){const l=SK.lv[k];if(k==='charisma')return'Prices are '+Math.round(l*1.5)+'% kinder.';if(k==='strength')return'You chop and mine faster.';if(k==='stealth')return'Harder to catch, and stolen goods are harder to recognise.';if(k==='trade')return'Shops pay you more for goods.';
  const J=Object.entries(JOBS).filter(([,j])=>j.sk===k&&j.min===l).map(([r])=>JOBNAME[r]);return J.length?'New work open to you: '+J.join(', ')+'.':'Better pay for '+SKILLS[k][0].toLowerCase()+' work.'}
/* learning by doing (The Forest) */
{const _b=breakBlock;breakBlock=function(x,y,z){const b=get(x,y,z);const r=_b.apply(this,arguments);if(!bmOn&&!IN.on){if(b===LOG||b===BID.stone||b===BID.cobble||b===BID.coal_ore||b===BID.iron_ore)addXP('strength',3);else if(b===BID.bush||b===LEAVES)addXP('herbalism',2)}return r}}
{const _m=mineTime;mineTime=function(d){return _m(d)*(1-skill('strength')*.03)}}
{const _a=attack;attack=function(e){if(e&&e.type!=='villager')addXP('martial',2);return _a(e)}}
{const _c=craft;craft=function(r){const before=JSON.stringify(inv);_c(r);if(JSON.stringify(inv)!==before){const out=r&&(r.out||r.id||'');addXP(/axe|pick|sword|ingot|iron/.test(String(out))?'smithing':'strength',3)}}}
{const _bu=bpUse;bpUse=function(bp){const r=_bu(bp);addXP('strength',2);return r}}
{const _p=plantSaplingAtTarget;plantSaplingAtTarget=function(){const r=_p();addXP('gardening',4);return r}}
/* ---------- prices: honor, renown and Charisma (also used by the service rooms) ---------- */
function repMul(){return clamp(1-skill('charisma')*.015-(standing('settlers')/100)*.12-((town.reputation??50)-50)/100*.1,.7,1.35)}
function svcPrice(n){return isCreative()?0:Math.max(1,Math.round(n*repMul()))}
{const _pm=priceMul;priceMul=function(e,pid){return _pm(e,pid)*(1-skill('charisma')*.015)}}
/* ---------- jobs: skill, minimum level, minigame, base pay ---------- */
const JOBS={waterbearer:{sk:'strength',min:0,g:'catch',pay:5,thing:'water'},raker:{sk:'strength',min:0,g:'whack',pay:5,thing:'rubbish'},sexton:{sk:'strength',min:0,g:'dig',pay:6,verb:'Dig!'},
  groom:{sk:'strength',min:1,g:'catch',pay:6,thing:'hay'},warden:{sk:'strength',min:1,g:'whack',pay:6,thing:'sparks'},collector:{sk:'strength',min:0,g:'whack',pay:5,thing:'rubbish'},
  alewife:{sk:'hospitality',min:0,g:'pour',pay:5},tapster:{sk:'hospitality',min:1,g:'pour',pay:7},cook:{sk:'hospitality',min:2,g:'order',pay:8,set:'food'},
  merchant:{sk:'trade',min:0,g:'order',pay:6,set:'general'},shopkeeper:{sk:'trade',min:1,g:'order',pay:7,set:'general'},tailor:{sk:'trade',min:2,g:'order',pay:8,set:'cloth'},trader:{sk:'trade',min:3,g:'order',pay:10,set:'general'},clerk:{sk:'scholarship',min:3,g:'order',pay:10,set:'coins'},
  smith:{sk:'smithing',min:0,g:'timing',pay:7,verb:'Strike!'},tanner:{sk:'strength',min:1,g:'timing',pay:6,verb:'Scrape!'},miller:{sk:'strength',min:1,g:'catch',pay:6,thing:'grain'},
  scribe:{sk:'scholarship',min:2,g:'memory',pay:9,set:'letters'},teacher:{sk:'scholarship',min:4,g:'memory',pay:12,set:'letters'},archivist:{sk:'scholarship',min:3,g:'memory',pay:10,set:'letters'},
  hermit:{sk:'scholarship',min:1,g:'memory',pay:5,set:'notes'},priest:{sk:'scholarship',min:3,g:'memory',pay:9,set:'notes'},
  healer:{sk:'herbalism',min:3,g:'memory',pay:12,set:'herbs'},gardener:{sk:'gardening',min:0,g:'catch',pay:5,thing:'apples'},farm:{sk:'gardening',min:0,g:'catch',pay:4,thing:'grain'},
  guard:{sk:'martial',min:1,g:'timing',pay:8,verb:'Loose!'},constable:{sk:'martial',min:3,g:'timing',pay:11,verb:'Loose!'},wood:{sk:'strength',min:0,g:'timing',pay:5,verb:'Chop!'},stone:{sk:'strength',min:0,g:'timing',pay:5,verb:'Split!'}};
const RANKS=['Helper','Helper','Helper','Journeyman','Journeyman','Journeyman','Master','Master','Master','Grandmaster','Grandmaster'];
function rankOf(role){const j=JOBS[role];return j?RANKS[skill(j.sk)]:'Helper'}
function hireCheck(role,key){const j=JOBS[role];if(!j)return{ok:false,why:'There is no work here for you.'};
  if(town.bounty>0)return{ok:false,why:'Not with a price on your head. Clear your name with the constable first.'};
  if(standing('settlers')<=-25&&['merchant','shopkeeper','trader','clerk','constable'].includes(role))return{ok:false,why:'This post handles other people’s money or the law. Rebuild that trust first; manual work is still available.'};
  if(skill(j.sk)<j.min)return{ok:false,why:'You need '+SKILLS[j.sk][0]+' level '+j.min+' for this work. You have '+skill(j.sk)+'. '+trainTip(j.sk)};
  if(law.shifts[key]===dayCount)return{ok:false,why:'You already worked a shift here today. Come back tomorrow.'};
  const h=gameHour();if(h<6||h>=21)return{ok:false,why:'We are shut for the night.'};return{ok:true}}
function trainTip(k){return{strength:'Chop trees and break stone to build it up.',charisma:'Chat with folk and tell jokes.',hospitality:'Start as an alewife at a tavern keg.',trade:'Start at a market stall.',smithing:'Craft tools or start at the smithy.',scholarship:'Read the books at a scriptorium or library.',herbalism:'Gather berries and herbs in the woods.',martial:'Fight the Pale, or help a watch post.',stealth:'Well, practice. Quietly.',gardening:'Plant saplings and tend fields.'}[k]||''}
function shiftPay(role,frac){const j=JOBS[role];const lv=skill(j.sk);const rep=1+(standing('settlers')/100)*.2+((town.reputation??50)-50)/100*.2;return Math.max(1,Math.round(j.pay*(.35+frac*.9)*(1+lv*.12)*rep))}
/* ---------- the minigames (a Nintendo style overlay) ---------- */
const MG={on:false};
const GAME_INFO={dig:['Dig a grave','The spade rises and falls. Press A when it reaches the soil to dig. Soft soil is easy, clay is slower and stones need a sharp strike. Six feet in 25 seconds. Sometimes you turn up something old.'],lower:['Lower the coffin','The coffin sinks slowly on two ropes. Press left or right on the D-pad to keep it level. Gently does it.'],pour:['Pour the ale','Hold the button (or Space) to fill each mug. Let go when the ale reaches the gold band. Six mugs.'],catch:['Catch them','Move left and right with the D-pad to catch everything that falls.'],
  order:['Serve the customers','Each customer asks for one thing. Press the button that matches it on the shelf. Be quick but calm.'],timing:['Keep the rhythm','A marker slides across the bar. Press A when it is inside the gold zone. Eight tries.'],
  memory:['Remember the order','Watch the symbols light up, then press them back in the same order. Four rounds, each one longer.'],whack:['Clear them away','Press the matching button for each thing as it pops up before it fades.']};
const SETS={general:['bread','berries','wheat','planks','rope','torch','log','stick'],food:['bread','stew','cooked_meat','berries','ale','wheat'],cloth:['fiber','rope','fiber','rope'],coins:['bread','log','cobble','planks'],
  letters:['A','B','C','D'],notes:['','','',''],herbs:['','','','']};
const _imgs={};function itemImg(id){if(!_imgs[id]&&ITEMS[id]){const im=new Image();im.src=iconURL(id);_imgs[id]=im}return _imgs[id]}
function playMini(role,opts,done){const j=JOBS[role];const kind=(opts&&opts.g)||j.g;MG.on=true;MG.kind=kind;MG.role=role;MG.done=done;MG.opts=opts||{};MG.t=0;MG.score=0;MG.max=1;MG.run=false;MG.down=false;MG.kx=0;MG.mx=.5;MG.ease=1+skill(j.sk)*.06;
  if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;
  let o=$('#mg');if(!o){o=document.createElement('div');o.id='mg';o.innerHTML=`<div id="mgTop"><b id="mgTitle"></b><span id="mgInfo"></span><button id="mgQuit">Stop</button></div><canvas id="mgCv"></canvas><div id="mgCard"></div>`;document.body.appendChild(o);
    const cv=$('#mgCv');const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!MG.run)return;MG.down=true;const[x,y]=pos(e);MG.mx=x;MG.tap=[x,y]});cv.addEventListener('pointermove',e=>{if(!MG.run)return;const[x]=pos(e);if(e.buttons||e.pointerType==='touch')MG.mx=x});
    addEventListener('pointerup',()=>{if(MG.on&&MG.run){if(MG.down)MG.release=true;MG.down=false}});
    $('#mgQuit').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();mgFinish(true)});
    addEventListener('keydown',e=>{if(!MG.on||!MG.run)return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){MG.down=true;MG.tap=['key']}}else if(e.code==='ArrowLeft')MG.kx=-1;else if(e.code==='ArrowRight')MG.kx=1;else if(/^Digit[1-4]$/.test(e.code)){MG.tap=['num',+e.code.slice(5)-1]}},true);
    addEventListener('keyup',e=>{if(!MG.on)return;if(e.code==='Space'||e.code==='Enter'){if(MG.down)MG.release=true;MG.down=false}else if(e.code==='ArrowLeft'||e.code==='ArrowRight')MG.kx=0},true)}
  o.classList.remove('hidden');$('#mgTitle').textContent=(opts.title||'Work')+' · '+rankOf(role)+' '+JOBNAME[role];$('#mgInfo').textContent='';
  const[gt,gh]=GAME_INFO[kind];const card=$('#mgCard');card.classList.remove('hidden');
  card.innerHTML=`<h2>${gt}</h2><p>${gh}</p><p class="small">${SKILLS[j.sk][0]} level ${skill(j.sk)}${skill(j.sk)?': the game is a little easier for you.':''} A good shift pays about ${shiftPay(role,1)} coins.</p><button class="btn pri" id="mgGo">Start the shift</button>`;
  $('#mgGo').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();card.classList.add('hidden');mgStart()},{once:true});mgResize();mgDraw0()}
function mgResize(){const cv=$('#mgCv');const r=cv.getBoundingClientRect();const d=Math.min(2,devicePixelRatio||1);const w=Math.max(10,Math.round(r.width*d)),h=Math.max(10,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}MG.W=cv.width;MG.H=cv.height;MG.cx=cv.getContext('2d')}
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
function mgDraw0(){mgResize();const c=MG.cx;c.fillStyle='#2b2017';c.fillRect(0,0,MG.W,MG.H)}
function mgStart(){MG.run=true;MG.t=0;MG.score=0;MG.last=performance.now();const k=MG.kind,R=Math.random;
  if(k==='pour'){MG.n=0;MG.N=6;MG.fill=0;MG.band=.8+R()*.08;MG.max=6;MG.msg=''}
  if(k==='catch'){MG.dur=24;MG.items=[];MG.spawn=0;MG.got=0;MG.max=0;MG.bx=.5}
  if(k==='order'){MG.dur=26;MG.set=(SETS[JOBS[MG.role].set]||SETS.general).filter(id=>ITEMS[id]);if(MG.set.length<4)MG.set=SETS.general.filter(id=>ITEMS[id]);MG.shelf=MG.set.slice(0,4);MG.want=MG.shelf[(R()*4)|0];MG.max=0;MG.wrong=0;MG.flash=0}
  if(k==='timing'){MG.n=0;MG.N=8;MG.max=8;MG.p=0;MG.dir=1;MG.zone=.5;MG.zw=.16*MG.ease;MG.msg=''}
  if(k==='memory'){MG.round=0;MG.max=4;MG.seq=[];MG.phase='show';MG.si=0;MG.st=0;MG.inp=[];MG.sym=SETS[JOBS[MG.role].set]||SETS.letters;mgNextSeq()}
  if(k==='whack'){MG.dur=24;MG.holes=Array(9).fill(null);MG.spawn=0;MG.max=0}
  if(k==='dig'){MG.dur=25;MG.max=12;MG.layers=[];for(let i=0;i<12;i++){const x=R();MG.layers.push(i<3?'soil':x<.45?'soil':x<.8?'clay':'stone')}MG.li=0;MG.hits=0;MG.sp=0;MG.finds=[];MG.msg='';MG.flash=0}
  if(k==='lower'){MG.dur=16;MG.max=1;MG.tilt=0;MG.vt=0;MG.depth=0;MG.bad=0;MG.msg=''}
  requestAnimationFrame(mgFrame)}
function mgNextSeq(){MG.seq=[];for(let i=0;i<3+MG.round;i++)MG.seq.push((Math.random()*4)|0);MG.phase='show';MG.si=0;MG.st=-.6;MG.inp=[]}
function mgFrame(now){if(!MG.on||!MG.run)return;const dt=Math.min(.05,(now-MG.last)/1000);MG.last=now;MG.t+=dt;mgUpdate(dt);mgRender();MG.tap=null;MG.release=false;if(MG.run)requestAnimationFrame(mgFrame)}
function mgUpdate(dt){const k=MG.kind,R=Math.random;
  if(k==='dig'){MG.sp+=dt*(2.1+MG.li*.06)/Math.sqrt(MG.ease);MG.flash=Math.max(0,MG.flash-dt);const pos=(Math.sin(MG.sp*Math.PI)+1)/2;MG.pos=pos;
    if(MG.tap&&MG.li<12){const L=MG.layers[MG.li];const zone=(L==='soil'?.3:L==='clay'?.2:.12)*MG.ease;if(pos>1-zone){MG.hits++;const need=L==='soil'?1:L==='clay'?2:3;MG.msg=L==='stone'?'Crack!':'Good dig!';
        if(MG.hits>=need){MG.hits=0;MG.li++;MG.score=MG.li;if(R()<.12){const f=pick(['an old coin','a bent nail','a bone button','a lost ring']);MG.finds.push(f);MG.msg='You found '+f+'!'}if(MG.li>=12){MG.msg='Six feet. A proper grave.';mgFinish()}}}else{MG.msg=L==='stone'?'Clang! Strike the stone at the bottom.':'Too early.';MG.flash=.25}}
    $('#mgInfo').textContent=Math.max(0,Math.ceil(MG.dur-MG.t))+'s · '+(MG.li/2).toFixed(1)+' of 6 feet';if(MG.t>=MG.dur&&MG.run)mgFinish();return}
  if(k==='lower'){MG.vt+=(R()-.5)*dt*1.6/MG.ease;MG.vt*=.985;MG.tilt=clamp(MG.tilt+MG.vt*dt*3,-1,1);
    if(MG.tap&&MG.tap[0]!=='key'){const left=MG.tap[0]==='num'?MG.tap[1]===0:MG.tap[0]<.5;MG.vt+=left?-.55:.55;MG.tilt+=left?-.06:.06}if(MG.kx){MG.tilt+=MG.kx*dt*.9;MG.vt*=.9}
    const ok=Math.abs(MG.tilt)<.35;if(ok)MG.depth=Math.min(1,MG.depth+dt/(MG.dur-2));else{MG.bad+=dt;MG.msg='Careful! Level it out.'}if(ok&&MG.msg.startsWith('Careful'))MG.msg='';
    MG.score=clamp(MG.depth-MG.bad*.04,0,1);$('#mgInfo').textContent=Math.round(MG.depth*100)+'% lowered';if(MG.depth>=1){MG.msg='Laid to rest.';mgFinish()}else if(MG.t>=MG.dur)mgFinish();return}
  if(k==='pour'){if(MG.down){MG.fill+=dt*(.42/MG.ease)}const judge=()=>{const d=Math.abs(MG.fill-MG.band-.03);let s=0;if(MG.fill>1.0){MG.msg='Spilled!'}else if(d<.05*MG.ease){s=1;MG.msg='Perfect pour!'}else if(d<.12*MG.ease){s=.5;MG.msg='Close enough.'}else MG.msg=MG.fill<MG.band?'A bit short.':'Too much foam.';MG.score+=s;MG.n++;MG.fill=0;MG.band=.74+R()*.14;MG.wait=.6;if(MG.n>=MG.N)mgFinish()};
    if(MG.wait>0){MG.wait-=dt;MG.fill=0;MG.release=false;MG.down=false}else if(MG.release&&MG.fill>.05)judge();else if(MG.fill>1.08)judge();$('#mgInfo').textContent='Mug '+Math.min(MG.N,MG.n+1)+' of '+MG.N}
  if(k==='catch'){MG.bx=clamp(MG.kx?MG.bx+MG.kx*dt*.9:MG.bx+(MG.mx-MG.bx)*Math.min(1,dt*14),.06,.94);MG.spawn-=dt;if(MG.spawn<=0&&MG.t<MG.dur-1.5){MG.spawn=.75/MG.ease+R()*.5;MG.items.push({x:.08+R()*.84,y:-.05,v:(.28+R()*.18)/Math.sqrt(MG.ease)});MG.max++}
    for(const it of MG.items){it.y+=it.v*dt;if(!it.done&&it.y>.84&&it.y<.95&&Math.abs(it.x-MG.bx)<.1*MG.ease){it.done=1;MG.score++}}MG.items=MG.items.filter(it=>!it.done&&it.y<1.05);$('#mgInfo').textContent=Math.max(0,Math.ceil(MG.dur-MG.t))+'s · '+MG.score+' caught';if(MG.t>=MG.dur)mgFinish()}
  if(k==='order'){MG.flash=Math.max(0,MG.flash-dt);if(MG.tap){let i=-1;if(MG.tap[0]==='num')i=MG.tap[1];else if(MG.tap[0]!=='key'&&MG.tap[1]>.6)i=Math.floor(MG.tap[0]*4);if(i>=0&&i<4){MG.max++;if(MG.shelf[i]===MG.want){MG.score++;MG.flash=-.4;MG.shelf=MG.set.slice().sort(()=>R()-.5).slice(0,4);MG.want=MG.shelf[(R()*4)|0]}else{MG.wrong++;MG.flash=.4}}}
    $('#mgInfo').textContent=Math.max(0,Math.ceil(MG.dur-MG.t))+'s · '+MG.score+' served';if(MG.t>=MG.dur){MG.max=Math.max(MG.max,10);mgFinish()}}
  if(k==='timing'){if(MG.wait>0){MG.wait-=dt}else{MG.p+=MG.dir*dt*(.75+MG.n*.05)/MG.ease;if(MG.p>1){MG.p=1;MG.dir=-1}if(MG.p<0){MG.p=0;MG.dir=1}
      if(MG.tap){const d=Math.abs(MG.p-MG.zone);if(d<MG.zw/2){MG.score++;MG.msg='Great!'}else if(d<MG.zw){MG.score+=.5;MG.msg='Good.'}else MG.msg='Missed.';MG.n++;MG.wait=.55;MG.zone=.2+R()*.6;MG.zw=Math.max(.08,(.16-MG.n*.008)*MG.ease);if(MG.n>=MG.N)mgFinish()}}
    $('#mgInfo').textContent=(JOBS[MG.role].verb||'Now!')+' '+Math.min(MG.N,MG.n+1)+' of '+MG.N}
  if(k==='memory'){if(MG.phase==='show'){MG.st+=dt*MG.ease;if(MG.st>.75){MG.st=0;MG.si++;if(MG.si>=MG.seq.length){MG.phase='input';MG.si=-1}}}
    else if(MG.phase==='input'&&MG.tap){let i=-1;if(MG.tap[0]==='num')i=MG.tap[1];else if(MG.tap[0]!=='key'){const col=MG.tap[0]<.5?0:1,row=MG.tap[1]<.55?0:1;i=row*2+col}if(i>=0){MG.lit=i;MG.litT=.25;MG.inp.push(i);const ok=MG.seq[MG.inp.length-1]===i;
        if(!ok||MG.inp.length===MG.seq.length){if(ok)MG.score++;else MG.score+=(MG.inp.length-1)/MG.seq.length*.5;MG.msg=ok?'Just right!':'Not quite. Next one.';MG.round++;if(MG.round>=4)mgFinish();else{MG.phase='pause';MG.st=0}}}}
    else if(MG.phase==='pause'){MG.st+=dt;if(MG.st>.9)mgNextSeq()}if(MG.litT>0)MG.litT-=dt;$('#mgInfo').textContent='Round '+Math.min(4,MG.round+1)+' of 4'+(MG.phase==='show'?' · watch':MG.phase==='input'?' · your turn':'')}
  if(k==='whack'){MG.spawn-=dt;if(MG.spawn<=0&&MG.t<MG.dur-1){MG.spawn=(.85+R()*.5)/MG.ease;const free=MG.holes.map((h,i)=>h?-1:i).filter(i=>i>=0);if(free.length){MG.holes[free[(R()*free.length)|0]]={t:0,life:1.5*MG.ease};MG.max++}}
    for(let i=0;i<9;i++){const h=MG.holes[i];if(h){h.t+=dt;if(h.t>h.life)MG.holes[i]=null}}
    if(MG.tap&&MG.tap[0]!=='key'){let i=-1;if(MG.tap[0]==='num')i=MG.tap[1];else{const c=Math.floor(MG.tap[0]*3),r=Math.floor((MG.tap[1]-.1)/.3);if(r>=0&&r<3)i=r*3+c}if(i>=0&&MG.holes[i]){MG.holes[i]=null;MG.score++}}
    $('#mgInfo').textContent=Math.max(0,Math.ceil(MG.dur-MG.t))+'s · '+MG.score+' cleared';if(MG.t>=MG.dur)mgFinish()}}
function mgRender(){mgResize();const c=MG.cx,W=MG.W,H=MG.H,k=MG.kind;c.fillStyle='#2b2017';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';
  if(k==='dig'||k==='lower'){const f=Math.min(W,H);const txt=(s,x,y,sz,col)=>{c.fillStyle=col||'#fbf4e2';c.font='700 '+Math.round(sz*f)+'px system-ui,sans-serif';c.fillText(s,x,y)};const top=H*.24;
    c.fillStyle='#3a5a2e';c.fillRect(0,top-H*.03,W,H*.03);const colOf={soil:'#6b4a2b',clay:'#9a6a3e',stone:'#7d7a74'};
    if(k==='dig'){const lh=(H-top)/12.5;for(let i=0;i<12;i++){c.fillStyle=i<MG.li?'#1c140e':colOf[MG.layers[i]];c.fillRect(W*.3,top+i*lh,W*.4,lh-1);if(i>=MG.li&&MG.layers[i]==='stone'){c.fillStyle='#a9a59c';c.beginPath();c.arc(W*.4+((i*37)%30)/100*W,top+i*lh+lh/2,lh*.3,0,7);c.fill()}}
      for(let i=0;i<12;i++){c.fillStyle=colOf[MG.layers[i]];c.globalAlpha=.55;c.fillRect(0,top+i*lh,W*.3,lh-1);c.fillRect(W*.7,top+i*lh,W*.3,lh-1);c.globalAlpha=1}
      const sy=top+MG.li*lh-H*.22+MG.pos*H*.2;c.fillStyle='#8a5a2b';c.fillRect(W/2-f*.012,sy-H*.18,f*.024,H*.18);c.fillStyle='#b8b8b8';c.fillRect(W/2-f*.05,sy,f*.1,f*.08);
      const L=MG.layers[Math.min(11,MG.li)];const zone=(L==='soil'?.3:L==='clay'?.2:.12)*MG.ease;const bx=W*.86,bh=H*.5,by=H*.3;c.fillStyle='#1c140e';c.fillRect(bx,by,f*.04,bh);c.fillStyle='#f0c466';c.fillRect(bx,by+bh*(1-zone),f*.04,bh*zone);c.fillStyle='#fff';c.fillRect(bx-4,by+bh*MG.pos-3,f*.04+8,6);
      if(MG.flash>0){c.fillStyle='rgba(226,97,79,.18)';c.fillRect(0,0,W,H)}txt(MG.msg||'Press A when the spade hits the soil',W/2,H*.11,.05);if(MG.finds.length)txt('Found: '+MG.finds.join(', '),W/2,H*.18,.032,'#f0c466')}
    else{const gx=W/2,gw=W*.3,gy=top,gh=H*.66;c.fillStyle='#1c140e';c.fillRect(gx-gw/2,gy,gw,gh);c.fillStyle='#5b3d22';const cy=gy-H*.06+MG.depth*(gh-H*.08);c.save();c.translate(gx,cy);c.rotate(MG.tilt*.5);c.fillRect(-gw*.42,-f*.04,gw*.84,f*.08);c.fillStyle='#d9c08a';c.fillRect(-f*.01,-f*.035,f*.02,f*.07);c.fillRect(-f*.03,-f*.01,f*.06,f*.02);c.restore();
      c.strokeStyle='#d8c690';c.lineWidth=3;c.beginPath();c.moveTo(W*.12,top-H*.1);c.lineTo(gx-gw*.4,cy-Math.sin(MG.tilt*.5)*gw*.4);c.moveTo(W*.88,top-H*.1);c.lineTo(gx+gw*.4,cy+Math.sin(MG.tilt*.5)*gw*.4);c.stroke();
      c.fillStyle=Math.abs(MG.tilt)<.35?'#5fd26a':'#e2614f';c.fillRect(W/2-W*.2,H*.93,W*.4*(.5+MG.tilt/2),8);txt(MG.msg||'Keep it level',W/2,H*.11,.05);txt('Left rope',W*.15,H*.88,.035,'#f0c466');txt('Right rope',W*.85,H*.88,.035,'#f0c466')}
    return}const f=Math.min(W,H);
  const txt=(s,x,y,sz,col)=>{c.fillStyle=col||'#fbf4e2';c.font='700 '+Math.round(sz*f)+'px system-ui,sans-serif';c.fillText(s,x,y)};
  if(k==='pour'){const mw=f*.32,mh=f*.5,mx=W/2-mw/2,my=H*.22;c.fillStyle='#5b3d22';c.fillRect(mx-8,my,mw+16,mh+8);c.fillStyle='#1c140e';c.fillRect(mx,my,mw,mh);const lv=Math.min(1.05,MG.fill);c.fillStyle='#d9952b';c.fillRect(mx,my+mh*(1-Math.min(1,lv)),mw,mh*Math.min(1,lv));
    c.fillStyle='#fff3d6';c.fillRect(mx,my+mh*(1-Math.min(1,lv))-mh*.05,mw,mh*.05);const b=MG.band;c.strokeStyle='#f0c466';c.lineWidth=4;c.strokeRect(mx-14,my+mh*(1-b-.06),mw+28,mh*.09);
    c.fillStyle='#5b3d22';c.fillRect(mx+mw+8,my+mh*.2,mw*.25,mh*.5);txt(MG.msg||'Hold to pour',W/2,H*.12,.06);txt(MG.down?'Pouring...':'',W/2,H*.88,.05,'#f0c466')}
  if(k==='catch'){c.fillStyle='#4b6b3a';c.fillRect(0,H*.92,W,H*.08);const th=JOBS[MG.role].thing;const col={water:'#7ec8ff',apples:'#e24b3b',grain:'#e8c45a',hay:'#d8c070',rubbish:'#8a6b4a'}[th]||'#f0c466';
    for(const it of MG.items){c.fillStyle=col;c.beginPath();c.arc(it.x*W,it.y*H,f*.035,0,7);c.fill()}c.fillStyle='#8a5a2b';c.fillRect(MG.bx*W-f*.12*MG.ease,H*.86,f*.24*MG.ease,f*.07);c.fillStyle='#5b3d22';c.fillRect(MG.bx*W-f*.12*MG.ease,H*.86,f*.24*MG.ease,f*.015)}
  if(k==='order'){const w=MG.want;c.fillStyle='#fbf4e2';c.beginPath();c.roundRect(W/2-f*.22,H*.08,f*.44,f*.3,f*.04);c.fill();txt('I would like...',W/2,H*.08+f*.05,.035,'#3a2a14');const im=itemImg(w);if(im&&im.complete){c.imageSmoothingEnabled=false;c.drawImage(im,W/2-f*.06,H*.08+f*.08,f*.12,f*.12)}txt(ITEMS[w].label,W/2,H*.08+f*.25,.045,'#6b4a26');
    for(let i=0;i<4;i++){const x=(i+.5)*W/4,y=H*.78;c.fillStyle='#5b3d22';c.beginPath();c.roundRect(x-W*.1,y-H*.14,W*.2,H*.28,12);c.fill();const m=itemImg(MG.shelf[i]);if(m&&m.complete){c.imageSmoothingEnabled=false;c.drawImage(m,x-f*.06,y-f*.1,f*.12,f*.12)}txt(ITEMS[MG.shelf[i]].label,x,y+H*.04,.032);txt(String(i+1),x,y+H*.11,.03,'#f0c466')}
    if(MG.flash>0){c.fillStyle='rgba(226,97,79,.25)';c.fillRect(0,0,W,H)}else if(MG.flash<0){c.fillStyle='rgba(95,210,106,.18)';c.fillRect(0,0,W,H)}}
  if(k==='timing'){const bx=W*.1,bw=W*.8,by=H*.5,bh=f*.09;c.fillStyle='#1c140e';c.fillRect(bx,by,bw,bh);c.fillStyle='#f0c466';c.fillRect(bx+bw*(MG.zone-MG.zw/2),by,bw*MG.zw,bh);c.fillStyle='rgba(240,196,102,.35)';c.fillRect(bx+bw*(MG.zone-MG.zw),by,bw*MG.zw*2,bh);
    c.fillStyle='#fff';c.fillRect(bx+bw*MG.p-4,by-f*.04,8,bh+f*.08);txt(MG.msg||'Tap in the gold',W/2,H*.3,.06);txt(JOBS[MG.role].verb||'Now!',W/2,H*.78,.05,'#f0c466')}
  if(k==='memory'){const cols=['#e2614f','#5fb3e8','#8fd17a','#f0c466'];for(let i=0;i<4;i++){const x=(i%2)*W/2,y=H*.1+Math.floor(i/2)*H*.45;const lit=(MG.phase==='show'&&MG.st>0&&MG.st<.55&&MG.seq[MG.si]===i)||(MG.litT>0&&MG.lit===i);
      c.fillStyle=lit?cols[i]:'#3d2e21';c.beginPath();c.roundRect(x+W*.04,y,W*.42,H*.4,16);c.fill();c.strokeStyle=cols[i];c.lineWidth=4;c.stroke();c.fillStyle=lit?'#2b2017':cols[i];c.font='700 '+Math.round(f*.12)+'px system-ui';const s=document.createElement('span');s.innerHTML=MG.sym[i];c.fillText(s.textContent,x+W/4,y+H*.2)}
    if(MG.msg&&MG.phase==='pause')txt(MG.msg,W/2,H*.53,.05)}
  if(k==='whack'){const th=MG.opts.thing||JOBS[MG.role].thing;const col=th==='sparks'?'#ff8a3a':th==='cries'?'#f2b8c6':th==='weeds'?'#5fae4a':'#8a6b4a';for(let i=0;i<9;i++){const x=(i%3+.5)*W/3,y=H*.1+(Math.floor(i/3)+.5)*H*.3;c.fillStyle='#1c140e';c.beginPath();c.ellipse(x,y+f*.05,f*.11,f*.04,0,0,7);c.fill();const h=MG.holes[i];
      if(h){const a=1-h.t/h.life;c.globalAlpha=Math.max(.25,a);c.fillStyle=col;c.beginPath();c.arc(x,y,f*.08,0,7);c.fill();if(th==='sparks'){c.fillStyle='#ffd36a';c.beginPath();c.arc(x,y-f*.02,f*.04,0,7);c.fill()}c.globalAlpha=1}}}}
function mgFinish(quit){if(!MG.on)return;MG.run=false;const frac=quit?0:clamp(MG.score/Math.max(1,MG.max),0,1);const role=MG.role,j=JOBS[role];const pay0=quit?0:Math.round(shiftPay(role,frac)*(MG.opts.mul||1));let pay=0,extra='';if(quit)MG.finds=[];
  if(!quit&&MG.kind==='dig'&&MG.finds&&MG.finds.length){const fv=MG.finds.length*3;townPays(fv,'finds');extra+=' Your finds sold for '+fv+' coins.'}
  if(!quit&&MG.opts.burial&&frac>.5){const b=(town.burials||[]).shift();if(b){addStandings({settlers:1,originals:.5},'giving '+b+' a proper burial',{public:true});extra+=' '+b+' was laid to rest. The family thanks you.'}}
  if(!quit){pay=townPays(pay0+(MG.opts.burial?4:0),'wages');if(pay<pay0)extra=' The town chest was short, so you were paid '+pay+' of '+pay0+'.';extra+=shiftOutput(role,frac);law.earned=(law.earned||0)+pay;addXP(j.sk,8+Math.round(frac*14));if(frac>.6)addRenown(.4);law.shifts[MG.opts.key]=dayCount;law.jobsDone=(law.jobsDone||0)+1}
  const card=$('#mgCard');card.classList.remove('hidden');const grade=frac>.85?'Wonderful work!':frac>.6?'Good work.':frac>.3?'Not bad for a day.':'A slow shift, but you showed up.';
  card.innerHTML=quit?`<h2>Shift abandoned</h2><p>No pay today. That is fine, there is always tomorrow.</p><button class="btn pri" id="mgOk">Back</button>`:`<h2>${grade}</h2><p>You earned <b>${pay} coins</b>${MG.opts.mul>1?' (double pay for covering the empty post)':''}. Your purse now holds ${law.purse}.${extra}</p><p class="small">${SKILLS[j.sk][0]} practice: level ${skill(j.sk)} (${Math.round(SK.xp[j.sk]||0)} of ${skNeed(skill(j.sk))} to the next).</p><button class="btn pri" id="mgOk">Back to the room</button>`;
  $('#mgOk').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();$('#mg').classList.add('hidden');MG.on=false;inMenu=false;paused=false;const d=MG.done;if(d)d(frac,pay)},{once:true})}
/* ---------- stolen goods (Kingdom Come: Deliverance) ---------- */
function stolenN(id){const a=law.stolen[id];if(!a)return 0;let n=a.reduce((s,r)=>s+r.n,0);const have=inv[id]||0;while(n>have&&a.length){const r=a[0];const cut=Math.min(r.n,n-have);r.n-=cut;n-=cut;if(r.n<=0)a.shift()}
  for(let i=a.length-1;i>=0;i--)if(dayCount-a[i].d>=7){n-=a[i].n;a.splice(i,1)}if(!a.length)delete law.stolen[id];return Math.max(0,n)}
function markStolen(id,n,from,fromName){law.stolen[id]=law.stolen[id]||[];law.stolen[id].push({n,from:from||'',w:fromName||'someone',d:dayCount})}
function anyStolen(){let n=0;for(const id in law.stolen)n+=stolenN(id);return n}
const PLAIN=new Set(['bread','berries','wheat','stick','fiber','log','raw_meat','cooked_meat','ale','cobble']);
function itemValue(id){const base={log:1,planks:1,cobble:1,wheat:1,bread:2,berries:1,fiber:1,stick:1,rope:2,raw_meat:2,cooked_meat:3,iron_raw:3,iron_ingot:5,coal:2,thatch:1,sapling:1}[id];if(base)return base;
  for(const k of['general','tavern','apothecary','smith']){const g=shopGoods(k).find(q=>q.id===id);if(g)return Math.max(1,Math.round(g.price*.5))}return 1}
function recogChance(id,shopKey){const a=law.stolen[id]||[];const r=a[a.length-1];if(!r)return 0;if(r.from&&r.from===shopKey)return 1;const age=dayCount-r.d;let c=age<1?.6:age<3?.4:age<5?.22:.1;if(PLAIN.has(id))c*=.35;return clamp(c*(1-skill('stealth')*.05),0,1)}
function takeStolen(id,n){const a=law.stolen[id];if(!a)return;let k=n;while(k>0&&a.length){const r=a[a.length-1];const cut=Math.min(r.n,k);r.n-=cut;k-=cut;if(r.n<=0)a.pop()}if(!a.length)delete law.stolen[id]}
CRIME.fencing={h:-6,b:20,t:'selling stolen goods'};CRIME.pickpocket={h:-5,b:15,t:'pickpocketing'};
function sellStolenAt(p,e,id){if(!e){shopSay='';toast('fence','Nobody is at the counter to buy it.',2200);return false}const key='s'+(p.lot||p.id);const ch=recogChance(id,key);const pr=Math.max(1,Math.round(itemValue(id)*.9));
  if(Math.random()<ch){takeItem(id,1);takeStolen(id,1);stockAdd(id,1);const own=(law.stolen[id]||[]).length===0&&ch>=1;
    shopSay=ch>=1?'That came off MY shelf! Guards! Thief!':pick(['Wait... I know this. It was stolen from '+((law.stolen[id]||[{w:'a neighbour'}]).slice(-1)[0]||{w:'a neighbour'}).w+'! Guards!','Where did you get this? This is stolen! Constable!']);
    if(e){law.rel[e.v.name]=(law.rel[e.v.name]||0)-6;npcSay(e,shopSay,3500)}closePanel();crime('fencing',p.cx,p.cz,e||null);toast('fence','The merchant kept the goods and is calling the law.',3500);return false}
  takeItem(id,1);takeStolen(id,1);stockAdd(id,1);townPays(pr,'fenced');addXP('stealth',3);shopSay=pick(['Fine goods. I will take it.','Hm. Good enough.']);return true}
/* the fence: the miller asks no questions (as in KCD), or the tapster after dark if there is no mill */
function openFence(who){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;const L=Object.keys(law.stolen).filter(id=>stolenN(id)>0);
  const row=id=>{const v=Math.max(1,Math.round(itemValue(id)*.55));return`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id].label}</b> <span class="tag" style="color:#ff9b85">stolen ${stolenN(id)}</span><div class="need">The fence pays ${v} each, no questions. Or pay 2 coins to have the mark scrubbed off.</div></div><span><button data-f="${id}" data-v="${v}">Sell 1</button> <button data-c="${id}">Clean (2)</button></span></div>`};
  showScreen(`<div class="panel wide"><h2>${who} · quiet business</h2><p class="say">"I don't ask where things come from. You don't tell me. Fair?"</p>${L.length?L.map(row).join(''):'<p>You carry nothing that needs a quiet buyer.</p>'}<p class="small">Fences pay less than shops, but they never call the law. Cleaned goods can be sold or used freely.</p><button class="btn pri" data-a="close">Done</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();const d=b.dataset;if(d.a==='close'){closePanel();return}
    if(d.f){takeItem(d.f,1);takeStolen(d.f,1);townPays(+d.v*(standing('settlers')<=-60?1.2:1)|0,'fenced');addXP('stealth',2);openFence(who);return}
    if(d.c){if(!pay(2))return;takeStolen(d.c,1);addXP('stealth',1);openFence(who);return}}}
/* pickpocketing villagers in walk mode */
function pickpocket(e){const v=e.v;const fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw);const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;const behind=(dx*fx+dz*fz)/l<0;const night=skyDay()<.35;
  const ch=clamp(.3+(behind?.25:0)+(night?.1:0)+skill('stealth')*.05+(v.sleeping?.3:0),.05,.95);
  if(Math.random()<ch){const coins=2+((Math.random()*6)|0);townPays(coins,'pickpocketed');let extra='';if(Math.random()<.4){const id=pick(['bread','berries','rope','stick','ale'].filter(q=>ITEMS[q]));giveItem(id,1,true);markStolen(id,1,'p'+v.name,v.name);extra=' and some '+ITEMS[id].label}
    addXP('stealth',6);toast('pp','You lifted '+coins+' coins'+extra+' from '+v.name+'. Nobody noticed.',3000);return}
  addXP('stealth',2);law.rel[v.name]=(law.rel[v.name]||0)-8;npcSay(e,pick(['Hey! Get your hand out of my purse!','Thief! Thief!']),3000);crime('pickpocket',e.x,e.z,e)}
/* guards may stop and search you (KCD); arrest always means a search */
let srchT=8;
function confiscate(){let n=0;for(const id of Object.keys(law.stolen)){const k=stolenN(id);if(k>0){takeItem(id,k);stockAdd(id,k);n+=k}delete law.stolen[id]}return n}
function searchTick(dt){if(!running||inMenu||bmOn||IN.on||isCreative()||isCalm())return;srchT-=dt;if(srchT>0)return;srchT=6;if(law.searchDay===dayCount||!anyStolen())return;
  const g=lawmen().find(e=>!e.v.sleeping&&!e.hidden&&Math.hypot(e.x-P.x,e.z-P.z)<3.2);if(!g)return;const ch=.12+(town.bounty>0?.3:0)+(standing('settlers')<0?.1:0)-skill('stealth')*.01-skill('charisma')*.01;if(Math.random()>ch)return;law.searchDay=dayCount;openSearch(g)}
function openSearch(g){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const n=anyStolen();const bribe=svcPrice(12+n*2);const talk=clamp(.2+skill('charisma')*.07+standing('settlers')/200,.05,.85);
  showScreen(`<div class="panel"><h2>Stop right there</h2><p class="say">"${g.v.name}, ${JOBNAME[g.v.job.k]}: Routine search. Turn out your pockets."</p><p>You are carrying ${n} stolen item${n>1?'s':''}.</p>
    <button class="btn pri" data-a="comply">Turn out your pockets</button><button class="btn" data-a="talk">Talk your way out (${Math.round(talk*100)}%)</button><button class="btn" data-a="bribe">Slip a bribe (${bribe} coins)</button><button class="btn warn" data-a="run">Run</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();const a=b.dataset.a;
    if(a==='comply'){const k=confiscate();closePanel();town.bounty=(town.bounty||0)+5+k*2;addStandings({settlers:-1,crown:-2},'carrying stolen goods',{public:true});toast('search',g.v.name+' took '+k+' stolen item'+(k>1?'s':'')+' and fined you. Bounty '+Math.round(town.bounty)+'.',4000)}
    else if(a==='talk'){addXP('charisma',5);closePanel();if(Math.random()<talk){npcSay(g,'Fine, fine. On your way.',2500)}else{npcSay(g,'Nice try.',2000);const k=confiscate();town.bounty=(town.bounty||0)+10+k*2;law.wanted=30;addStandings({settlers:-1,crown:-3},'lying to the watch',{public:true})}}
    else if(a==='bribe'){if(!pay(bribe))return;closePanel();npcSay(g,'I saw nothing.',2200);addStandings({settlers:-1,crown:-1},'bribery',{public:true})}
    else{closePanel();crime('theft',P.x,P.z,null);law.wanted=60;addStandings({settlers:-1,crown:-2},'running from the watch',{public:true})}}}
{const _j=goToJail;goToJail=function(p){const k=confiscate();if(k)setTimeout(()=>toast('conf','The watch confiscated '+k+' stolen item'+(k>1?'s':'')+'.',3500),1800);return _j(p)}}
{const _pg=pocketGoods;pocketGoods=function(p){const before=Object.assign({},inv);_pg(p);for(const id in inv)if((inv[id]||0)>(before[id]||0))markStolen(id,inv[id]-(before[id]||0),'s'+(p.lot||p.id),(p.lot&&lotOf(p.lot)?lotOf(p.lot).name:p.t.label));addXP('stealth',4)}}
/* ---------- errands (simple paid favours) ---------- */
const ERRAND_ITEMS=['log','berries','fiber','stick','cobble','wheat','raw_meat'];
function errandFor(e){const v=e.v;if(law.errand&&law.errand.who===v.name)return law.errand;return null}
function offerErrand(e){const v=e.v;if(law.errand){npcSay(e,'You are already helping '+law.errand.who+'. Finish that first.',3000);return}if(law.errandDay===dayCount&&(law.errandN||0)>=3){npcSay(e,'Nothing today, thank you kindly.',2500);return}
  if(Math.random()<.25){npcSay(e,'Not today, but ask again tomorrow.',2500);return}const id=pick(ERRAND_ITEMS.filter(q=>ITEMS[q]));const n=2+((Math.random()*4)|0);const payN=Math.round((n*itemValue(id)*2+4)*(1+skill('charisma')*.05));
  law.errand={who:v.name,id,n,pay:payN,d:dayCount};npcSay(e,'Could you bring me '+n+' '+ITEMS[id].label+'? I will pay '+payN+' coins.',4500);toast('errand','Errand: bring '+n+' '+ITEMS[id].label+' to '+v.name+' for '+payN+' coins.',4500)}
function finishErrand(e){const r=law.errand;if(!r)return;const have=(inv[r.id]||0)-stolenN(r.id);if(have<r.n){npcSay(e,'You still need '+(r.n-have)+' more '+ITEMS[r.id].label+'.'+(stolenN(r.id)?' And I will not take stolen goods.':''),3000);return}
  takeItem(r.id,r.n);townPays(r.pay,'errands');addStanding(groupOf(e),2,'helping a neighbour',{witnesses:[e]});law.earned=(law.earned||0)+r.pay;law.errand=null;law.errandDay=dayCount;law.errandN=(law.errandDay===dayCount?(law.errandN||0):0)+1;law.rel[e.v.name]=(law.rel[e.v.name]||0)+3;addRenown(.3);addXP('charisma',4);
  npcSay(e,'Thank you! Here are your '+r.pay+' coins.',3000)}
/* ---------- the skills panel ---------- */
function skillsHTML(){return`<h3>Skills</h3><p class="small">Skills grow by doing. They decide which work will hire you, your rank and your pay. Charisma, standing and renown lower what services cost.</p>`+Object.keys(SKILLS).map(k=>{const l=skill(k),x=SK.xp[k]||0;return`<div class="nbar"><span>${SKILLS[k][0]}</span><i><u style="width:${l>=10?100:Math.round(x/skNeed(l)*100)}%;background:#f0c466"></u></i><b style="width:3.2rem;text-align:right">Lv ${l}</b></div>`}).join('')+
  `<h3>Living</h3><p>Purse ${law.purse} · earned ${law.earned||0} from work · ${law.jobsDone||0} shifts worked · ${'Settlers standing'} ${Math.round(standing('settlers'))} · renown ${Math.round(town.reputation??50)} · services cost ${Math.round(repMul()*100)}% of the list price.</p>${law.errand?`<p>Errand: bring ${law.errand.n} ${ITEMS[law.errand.id].label} to ${law.errand.who} for ${law.errand.pay} coins.</p>`:''}${anyStolen()?`<p style="color:#ff9b85">You carry ${anyStolen()} stolen item${anyStolen()>1?'s':''}. Merchants nearby may recognise them, and the watch may search you.</p>`:''}`}
function earnSave(){return{xp:SK.xp,lv:SK.lv,stolen:law.stolen,shifts:law.shifts,errand:law.errand,earned:law.earned||0,jobs:law.jobsDone||0,eday:law.errandDay||0,en:law.errandN||0}}
function earnLoad(d){skReset();law.stolen={};law.shifts={};law.errand=null;law.earned=0;law.jobsDone=0;if(!d)return;Object.assign(SK.xp,d.xp||{});Object.assign(SK.lv,d.lv||{});law.stolen=d.stolen||{};law.shifts=d.shifts||{};law.errand=d.errand||null;law.earned=d.earned||0;law.jobsDone=d.jobs||0;law.errandDay=d.eday||0;law.errandN=d.en||0}
earnLoad(null);

/* ===================== ONE ECONOMY, PROPERTY, HONOR, TOWN REPUTATION, VIOLENCE ===================== */
/* Money: the town chest (town.coin) is the whole town's economy. Wages, rent, sales, theft and purchases move coins
   between your purse and the town, so nothing appears from nowhere. A ledger records it for the Budget panel.
   Property (GTA and Red Dead safe houses): houses belong to the town, to the families who live in them, or to you.
   Honor (Red Dead 2): a bar with tiers, gains and losses, witnesses you can bribe, plead with or scare.
   Word of the town: how travellers speak of the place itself. It sets how many newcomers arrive and what kind of people they are. It is not standing with any one group, and it is not Renown. */
/* ---------- the ledger ---------- */
function ledger(k,n){let L=town.ledgerToday;if(!L||L.d!==dayCount){if(L)town.ledgerY=L;L=town.ledgerToday={d:dayCount}}L[k]=(L[k]||0)+n}
function townPays(n,why){n=Math.round(n);if(n<=0)return 0;if(isCreative()){law.purse+=n;return n}const paid=Math.max(0,Math.min(n,Math.floor(town.coin)));town.coin-=paid;law.purse+=paid;ledger(why||'paid',paid);return paid}
const LEDGER_NAMES={wages:'Wages paid to you',rent:'Rent paid to you',sales:'Goods you sold',fenced:'Stolen goods fenced',pickpocketed:'Coins you pickpocketed',stolen:'Coins you stole',burgled:'Coins from break ins',errands:'Errand pay',dice:'Dice winnings',gifts:'Gifts to you',stipend:'Your stipend',housesale:'Houses sold back',finds:'Things you dug up',alms:'Alms you were given',spent:'You spent in town',houses:'You bought houses',shifttrade:'Trade from your shifts'};
{const _b=budgetHTML;budgetHTML=function(){const L=town.ledgerY||{},T=town.ledgerToday||{};const rows=Object.keys(LEDGER_NAMES).filter(k=>L[k]||T[k]).map(k=>`<div class="row"><label>${LEDGER_NAMES[k]}</label><span>${Math.round(L[k]||0)} yesterday · ${Math.round(T[k]||0)} today</span></div>`).join('');
  return _b()+`<h3>You and the town economy</h3><p class="small">Your purse and the town chest are one economy. Wages and rent come out of the town chest, and what you spend goes back into it.</p><div class="stats"><div><b>${law.purse}</b><span>your purse</span></div><div><b>${myLots().length}</b><span>houses you own</span></div><div><b>${Math.round(trep())}</b><span>town reputation</span></div></div>${rows||'<p>No dealings yet.</p>'}`}}
/* what a shift produces for the town */
const BUSINESS=new Set(['tapster','alewife','merchant','shopkeeper','tailor','trader','cook','clerk','groom']);
const MAKES={wood:['log',6],stone:['cobble',5],gardener:['berries',4],farm:['wheat',5],miller:['bread',3],tanner:['rope',2],smith:['iron_ingot',1]};
function shiftOutput(role,frac){let s='';if(isCreative())return s;if(BUSINESS.has(role)){const t=Math.round((4+frac*10)*(.7+trep()/150));town.coin+=t;ledger('shifttrade',t);s+=' Your shift brought '+t+' coins of trade into the town chest.'}
  const m=MAKES[role];if(m&&ITEMS[m[0]]){const n=Math.max(1,Math.round(m[1]*frac));stockAdd(m[0],n);s+=' You added '+n+' '+ITEMS[m[0]].label+' to the stockpile.'}return s}
/* ---------- town reputation ---------- */
function trep(){return town.trep??55}
function trepParts(){const V=villagers(),n=Math.max(1,V.length);const crimes=(town.lawEvents||[]).filter(e=>dayCount-e.d<=7).length;
  const safety=clamp(90-crimes*7-(town.fear||0)*.7-(town.unsolved||0)*6+(props.some(p=>p.t.svc&&p.t.svc.t==='safety')?8:0),0,100);
  const prosper=clamp(30+town.level*8+Math.min(20,town.coin/150)-(town.unemp||0)/n*40,0,100);
  const happy=clamp(town.mood||50,0,100);
  const health=clamp(85-V.filter(e=>e.v.sick>0).length/n*120-props.filter(p=>p.tid==='rubbish').length*3,0,100);
  const welcome=clamp(25+(town.connected?25:0)+['water','market','faith','social','health'].filter(t=>props.some(p=>p.t.svc&&p.t.svc.t===t)).length*10,0,100);
  const lord=clamp(50+standing('settlers')/2,0,100);return{Safety:safety,Prosperity:prosper,Happiness:happy,Health:health,Welcome:welcome,'Your name':lord}}
const TREP_W={Safety:.24,Prosperity:.2,Happiness:.18,Health:.12,Welcome:.14,'Your name':.12};
function trepWord(v){v=v??trep();return v>=80?'Well spoken of':v>=62?'Fairly spoken of':v>=45?'Little said':v>=28?'Ill spoken of':'Shunned'}
function trepDaily(){const P_=trepParts();let t=0;for(const k in P_)t+=P_[k]*TREP_W[k];const old=trep();town.trep=Math.round(old*.6+t*.4);town.trepParts=P_;
  if(trepWord(old)!==trepWord(town.trep)){toast('trep','Word of the town: '+trepWord(town.trep)+'. '+(town.trep>old?'Word of the town is spreading.':'Travellers speak ill of the town.'),5000);crier('Folk now call the town '+trepWord(town.trep).toLowerCase()+'.')}}
{const _im=immigMul;immigMul=function(){return _im()*clamp(1.6-trep()/100*1.25,.4,1.7)*(1+(town.fear||0)/120)}}
{const _tr=travellerRate;travellerRate=function(){return _tr()*clamp(trep()/55,.3,1.8)}}
/* what kind of people arrive */
const BGS={peasant:['Peasant','Farms and labours. Pays ordinary tithes.'],craftsman:['Craftsman','Skilled hands. Adds to the stockpile each day.'],merchant:['Merchant','Brings trade. Adds coin to the town chest each day.'],scholar:['Scholar','Arrives already lettered.'],
  noble:['Noble','Arrives learned and rich. Pays high tithes but expects a fine house.'],pilgrim:['Pilgrim','Quiet and devout.'],drifter:['Drifter','Restless. Might move on.'],beggar:['Beggar','Poor. Grateful for a coin.'],
  outlaw:['Outlaw','Trouble. Steals from the stockpile at night unless the watch is near.'],mercenary:['Sellsword','Good with a blade, quick to brawl.']};
function bgWeights(){const r=trep();return{peasant:30,craftsman:6+r*.25,merchant:Math.max(0,r-35)*.35,scholar:Math.max(0,r-45)*.3,noble:Math.max(0,r-65)*.35,pilgrim:6,drifter:Math.max(2,55-r)*.3,beggar:Math.max(1,50-r)*.3,outlaw:Math.max(0,45-r)*.45,mercenary:Math.max(1,50-r)*.2+((town.fear||0)>30?5:0)}}
function pickBg(){const W=bgWeights();let t=0;for(const k in W)t+=W[k];let x=Math.random()*t;for(const k in W){x-=W[k];if(x<=0)return k}return'peasant'}
function applyBg(e,bg){const v=e.v;v.bg=bg;if(bg==='scholar'){v.edu=Math.max(v.edu||0,2)}if(bg==='noble'){v.edu=3;v.hat=[.5,.2,.55];v.tint=[.42,.22,.5];e.tint=v.tint;e.hatc=v.hat}if(bg==='merchant'){v.edu=Math.max(v.edu||0,1);v.tint=[.6,.3,.2];e.tint=v.tint}
  if(bg==='outlaw'||bg==='mercenary'){v.tint=[.22,.2,.2];e.tint=v.tint}if(bg==='beggar'){v.tint=[.4,.36,.3];e.tint=v.tint}}
{const _sn=spawnNewcomer;spawnNewcomer=function(){const before=new Set(villagers());const r=_sn.apply(this,arguments);for(const e of villagers())if(!before.has(e)&&!e.v.bg){const bg=pickBg();applyBg(e,bg);if(bg!=='peasant')setTimeout(()=>toast('bg',e.v.name+' is '+(/^[AEIOU]/.test(BGS[bg][0])?'an ':'a ')+BGS[bg][0].toLowerCase()+'. '+BGS[bg][1],4000),600)}return r}}
{const _ll=lifeLabel;lifeLabel=function(e){const s=_ll(e);return e.v.bg&&e.v.bg!=='peasant'?s+' · '+BGS[e.v.bg][0]:s}}
function bgDaily(){const V=villagers();let inc=0,made=0;
  for(const e of V){const bg=e.v.bg;if(bg==='merchant'){inc+=2}else if(bg==='noble'){inc+=3}else if(bg==='craftsman'&&Math.random()<.7){stockAdd(Math.random()<.5?'log':'cobble',1);made++}}
  if(inc&&!isCreative()){town.coin+=inc}
  const out=V.filter(e=>e.v.bg==='outlaw');const watched=props.some(p=>p.t.svc&&p.t.svc.t==='safety'&&svcWorks(p));
  for(const o of out){if(watched&&Math.random()<.35){warnDeparture69(o,true);continue}
    if(Math.random()<.5){const keys=Object.keys(town.stock).filter(k=>town.stock[k]>2);if(keys.length){const k=pick(keys);const n=Math.min(town.stock[k],2+((Math.random()*4)|0));stockAdd(k,-n);town.lawEvents=town.lawEvents||[];town.lawEvents.push({d:dayCount,t:n+' '+(ITEMS[k]?ITEMS[k].label:k)+' went missing from the stockpile.'});crier('Thieves took '+n+' '+(ITEMS[k]?ITEMS[k].label:k)+' from the stockpile in the night.')}}}
  if(trep()<25||((town.fear||0)>45)){const leave=departureCandidate69(V);if(leave&&Math.random()<.35)warnDeparture69(leave)}}
/* ---------- fear and the serial killer talk ---------- */
function fearDaily(){town.fear=Math.max(0,(town.fear||0)-4)}
function fearMood(e){const f=town.fear||0;return f>8?[[-Math.min(12,Math.round(f/6)),(town.unsolved||0)>=2?'A killer stalks the town':'Frightened by a killing']]:[]}
/* ---------- property: who owns each house ---------- */
function isHome(l){const d=BP_DEF[l.plan];return l.state==='done'&&d&&d.beds>0&&d.cat!=='wild'&&d.cat!=='custom'&&d.cat!=='shop'}
function ensureOwner(l){if(l.owner)return;const d=BP_DEF[l.plan];if(l.player){l.owner='player';l.use='live';return}if(l.manual){l.owner='player';l.use='rent';l.rentLv='fair';return}
  const p=.42+.08*(d.lvl||0)-(d.dens?.2:0);l.owner=Math.random()<p?'npc':'town'}
function myLots(){return lots.filter(l=>l.owner==='player'&&l.state==='done')}
function housePrice(l){const d=BP_DEF[l.plan];const lv=landAt(l.x+(l.W>>1),l.z+(l.D>>1));return Math.round((25+(d.rent||1)*45+(d.beds||1)*12)*(.7+lv/110)*(.75+trep()/200))}
function rentOf(l){const d=BP_DEF[l.plan];const per=Math.max(1,Math.round((d.rent||1)*.8*(.8+trep()/250)));const mul=l.rentLv==='high'?1.5:l.rentLv==='kind'?.5:1;return Math.round(per*residentsOf(l).length*mul)}
function propertyDaily(){let rent=0,n=0;for(const l of lots){if(!isHome(l))continue;ensureOwner(l);
    if(l.owner==='npc'){const R=residentsOf(l);if(!l.oname&&R.length)l.oname=R[0].v.name;else if(l.oname&&!R.some(e=>e.v.name===l.oname)){if(R.length)l.oname=R[0].v.name;else{l.owner='town';l.oname='';crier('A house came up for sale.')}}}
    if(l.owner==='player'&&!l.player){const r=rentOf(l);if(r>0){rent+=r;n++}if(l.rentLv==='high'&&residentsOf(l).length)addStandings({settlers:-.4},'high rent',{public:true});if(l.rentLv==='kind'&&residentsOf(l).length)addStandings({settlers:.3},'kind rent',{public:true})}}
  if(rent>0){const got=townPays(rent,'rent');toast('rent','Rent day: '+got+' coins from '+n+' house'+(n>1?'s':'')+' you let out.',4000)}}
function rentMood(e){const b=propById(e.v.home);const l=b&&b.lot?lotOf(b.lot):null;if(!l||l.owner!=='player'||l.player)return[];return l.rentLv==='high'?[[-6,'The rent is too high']]:l.rentLv==='kind'?[[4,'A kind landlord']]:[]}
function propertyHTML(lot){if(!isHome(lot))return'';ensureOwner(lot);const pr=housePrice(lot);const R=residentsOf(lot);let h='<h3>Property</h3>';
  if(lot.owner==='player'){h+=lot.player?`<p class="note ok">Your safe house. Enter it to sleep and save, use your stash and wardrobe, or travel to your other houses. Hide here when the watch is after you.</p><button class="btn" data-prop="rent">Move out and rent it out</button>`:
      `<p>You own this house and let it out. ${R.length?R.length+' tenant'+(R.length>1?'s pay':' pays')+' you about '+rentOf(lot)+' coins a day.':'No tenants yet. A family will move in soon.'}</p><p>Rent: ${[['kind','Kind (half)'],['fair','Fair'],['high','High (more coin, less standing)']].map(([k,l])=>`<button class="btn sm${(lot.rentLv||'fair')===k?' pri':''}" data-prop="rl-${k}">${l}</button>`).join('')}</p><button class="btn" data-prop="live">${R.length?'Evict the tenants and live here':'Move in (make it a safe house)'}</button>`;
    h+=`<button class="btn" data-prop="sell">Sell to the town (${Math.round(pr*.7)} coins)</button>`}
  else if(lot.owner==='npc')h+=`<p>Owned by ${lot.oname||'the family who live here'}. Not for sale.</p>${lot.offerDay===dayCount?'<p class="small">They already turned down an offer today.</p>':`<button class="btn" data-prop="offer">Make an offer (${Math.round(pr*1.8)} coins)</button>`}`;
  else h+=`<p>Owned by the town${R.length?' and rented to '+R.map(e=>e.v.name).join(', '):', empty'}. For sale: <b>${pr} coins</b> from your purse (you have ${law.purse}).</p><button class="btn pri" data-prop="buy">Buy it${R.length?' (the tenants stay and pay you rent)':''}</button>`;
  return h}
function propertyAct(lot,a){const pr=housePrice(lot);const R=residentsOf(lot);
  if(a==='buy'||a==='offer'){const price=a==='offer'?Math.round(pr*1.8):pr;if(a==='offer'){lot.offerDay=dayCount;const o=R.find(e=>e.v.name===lot.oname)||R[0];const ch=clamp(.15+skill('charisma')*.04+(o?(attitude(o)-50)/200:0)+standing('settlers')/400,.05,.85);addXP('charisma',3);
      if(Math.random()>ch){toast('offer',(lot.oname||'The owner')+' says no. This is their family home.',3000);return}}
    if(!isCreative()){if(law.purse<price){toast('buy','You need '+price+' coins. You have '+law.purse+'.',2600);return}law.purse-=price;town.coin+=price;ledger('houses',price)}
    lot.owner='player';lot.oname='';lot.rentLv='fair';sfx.chime&&sfx.chime();crier('The steward bought the '+lot.name+'.');
    if(R.length){lot.use='rent';toast('buy','You bought the '+lot.name+'. The tenants stay and pay you rent each morning.',4000)}else{lot.use='live';makePlayerHome(lot);toast('buy','You bought the '+lot.name+'. It is your safe house now.',4000)}return}
  if(a==='live'){if(R.length){addStandings({settlers:-4,originals:-2},'evicting a family',{public:true});crier('The steward evicted '+R.map(e=>e.v.name).join(' and ')+'.')}lot.use='live';makePlayerHome(lot);return}
  if(a==='rent'){lot.use='rent';lot.rentLv=lot.rentLv||'fair';giveBackHome(lot);toast('rent','You moved out. A family will rent it soon.',3000);return}
  if(a.startsWith('rl-')){lot.rentLv=a.slice(3);return}
  if(a==='sell'){const got=Math.round(pr*.7);if(lot.player)giveBackHome(lot);lot.owner='town';lot.use='';townPays(got,'housesale');toast('sell','You sold the '+lot.name+' to the town for '+got+' coins.',3000)}}
/* ---------- the safe house interior ---------- */
LAY.home={W:9,D:7,wall:[.84,.78,.66],floor:[.58,.42,.28],furn:[['bed',1,1],['chest',3,0.6],['shelf',5,0.6],['hearth',7.6,0.8],['table',5.5,3.6],['chair',5,4.8],['rug',1.5,4],['noticeboard',7.5,4.6],['torch',3,4]],spots:[]};
function homeActs(sc){return[{x:1.5,z:3.3,label:'Sleep and save',fn:safeSleep},{x:3.5,z:1.9,label:'Open your stash',fn:openStash},{x:5.5,z:1.9,label:'Wardrobe',fn:openWardrobe},{x:7.9,z:4.3,label:'Travel to another house',fn:openTravel},{x:7.6,z:2.2,label:'Warm up by the fire',fn:()=>{P.energy=Math.min(100,(P.energy||0)+15);P.fun=Math.min(100,(P.fun||0)+5);say('',['You warm your hands by the fire.'])}}]}
function safeSleep(){return openSleep65('home')}
function openWardrobe(){const W=law.wardrobe||['tunic'];say('Wardrobe',['What will you wear?'],W.map(k=>({t:OUTFITS[k].n+(law.outfit===k?' (wearing)':''),fn:()=>{law.outfit=k;say('',['You change into your '+OUTFITS[k].n+'.'])}})).concat([{t:'Close',fn:null}]))}
function openTravel(){const H=lots.filter(l=>l.player&&l.state==='done'&&(!IN.sc||l!==IN.sc.lot));if(!H.length){say('Map',['You have no other safe houses yet. Buy more houses around town from their lot panel.']);return}
  say('Map',['Where to?'],H.slice(0,5).map(l=>({t:l.name+' '+dirTo(l.x,l.z),fn:()=>{const hd=homeDoor({lot:l.id,cx:l.x,cz:l.z,y:l.y+1})||{x:l.x+l.W/2,y:l.y+1,z:l.z+l.D+1};IN.back={x:hd.x+.5,y:hd.y+.02,z:hd.z+.5,yaw:IN.back?IN.back.yaw:0};exitInterior();toast('travel','You arrive at your house '+dirTo(l.x,l.z)+'.',2500)}})).concat([{t:'Stay here',fn:null}]))}
function openStash(){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;const S=law.stash;const mine=Object.keys(inv).filter(id=>inv[id]>0&&ITEMS[id]&&ITEMS[id].kind!=='tool');const there=Object.keys(S).filter(id=>S[id]>0);
  const sN=id=>(law.stashS[id]||[]).reduce((a,r)=>a+r.n,0);
  showScreen(`<div class="panel wide"><h2>Your stash</h2><p class="small">Things in your stash are safe from searches. Stolen marks still fade after a week, so this is a good place to let hot goods cool off. The stash is shared by all your safe houses.</p>
   <h3>In the stash</h3>${there.length?there.map(id=>`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id].label}</b> ${sN(id)?'<span class="tag" style="color:#ff9b85">'+sN(id)+' stolen</span>':''}<div class="need">${S[id]} stored</div></div><span><button data-out="${id}">Take all</button></span></div>`).join(''):'<p>Empty.</p>'}
   <h3>On you</h3>${mine.length?mine.map(id=>`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id].label}</b> ${stolenN(id)?'<span class="tag" style="color:#ff9b85">'+stolenN(id)+' stolen</span>':''}<div class="need">you carry ${inv[id]}</div></div><span><button data-in="${id}">Store all</button></span></div>`).join(''):'<p>Nothing to store.</p>'}
   ${anyStolen()?'<button class="btn" data-hot="1">Store everything stolen</button>':''}<button class="btn pri" data-a="close">Close</button></div>`);
  const store=id=>{const n=inv[id]||0;if(!n)return;const sn=stolenN(id);takeItem(id,n);S[id]=(S[id]||0)+n;if(sn){law.stashS[id]=(law.stashS[id]||[]).concat(law.stolen[id]||[]);delete law.stolen[id]}try{HH.run('home:store',{item:id})}catch(_){/* v110 sol: stash store cue */} };
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();const d=b.dataset;if(d.a==='close'){hideScreen();inMenu=false;return}
    if(d.in)store(d.in);if(d.hot)for(const id of Object.keys(law.stolen))store(id);
    if(d.out){const n=S[d.out];giveItem(d.out,n,true);delete S[d.out];const rec=(law.stashS[d.out]||[]).filter(r=>dayCount-r.d<7);if(rec.length)law.stolen[d.out]=(law.stolen[d.out]||[]).concat(rec);delete law.stashS[d.out]}
    openStash()}}
/* hiding: slip into your safe house while wanted and the search is called off (unless the watch saw you go in) */
{const _ei=enterInterior;enterInterior=function(T,fromTV){if(T&&T.lot&&T.lot.player&&(law.wanted>0||law.hue>0)){const seen=lawmen().some(e=>!e.hidden&&Math.hypot(e.x-P.x,e.z-P.z)<9);
    if(seen)toast('hide','A lawman saw you go in. Hiding will not work this time.',3000);else{law.wanted=0;law.hue=0;if(law.huers)law.huers.clear();toast('hide','You slip into your safe house. The search is called off. Your bounty still stands.',4200)}}return _ei(T,fromTV)}}
/* ---------- honor, Red Dead style ---------- */

const COLONY_MARK_COL={trusted:'#f0c466',friendly:'#c9d4a8',wary:'#cfc7b8',hostile:'#d98a6a',enemy:'#e2614f'};
let honT=0;function honorHUD(dt){honT-=dt;if(honT>0)return;honT=.4;let b=$('#honorbar');if(!b){b=document.createElement('button');b.id='honorbar';b.innerHTML='<div class="colonyMarks103"></div>';$('#hud').appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openHonor()});if(!document.getElementById('colonyMarks103css')){const st=document.createElement('style');st.id='colonyMarks103css';st.textContent='#honorbar{width:8.2rem;height:1.35rem;background:none;border:none;padding:0}#honorbar .colonyMarks103{display:flex;align-items:flex-end;gap:.22rem;height:100%;padding:0 .1rem}#honorbar .colonyMarks103 b{flex:1;height:.42rem;border-radius:.14rem;display:block;opacity:.95}#honorbar .colonyMarks103 i{width:.28rem;height:.7rem;border-radius:.1rem;background:#d8c690;flex:0 0 .28rem}';document.head.appendChild(st)}}
  const box=b.querySelector('.colonyMarks103');if(box){box.innerHTML=COLONY_GROUPS.map(g=>{const t=standingTier(standing(g));return '<b data-g="'+g+'" title="'+colonyGroupName103(g,true)+' · '+standingTierWord(standing(g))+'" style="background:'+COLONY_MARK_COL[t]+';transform:scaleY('+(0.45+(.55*((standing(g)+100)/200)))+')"></b>'}).join('')+'<i title="'+('Renown ')+Math.round(COLONY.renown||0)+'" style="opacity:'+(0.35+(COLONY.renown||0)/150)+'"></i>'}
  b.classList.toggle('hidden',isCreative())}
function openHonor(){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const rows=COLONY_GROUPS.map(g=>{const n=Math.round(standing(g)),t=standingTierWord(n),col=COLONY_MARK_COL[standingTier(n)];return '<div class="nbar"><span>'+colonyGroupName103(g,true)+' · '+t+' ('+n+')</span><i><u style="width:'+Math.round((n+100)/2)+'%;background:'+col+'"></u></i></div>'}).join('');
  const recent=(COLONY.log||[]).slice(-8).reverse().map(x=>'<div class="note '+(x.n>0?'ok':'')+'">Day '+x.d+': '+(x.n>0?'+':'')+x.n+' '+colonyGroupName103(x.g)+' — '+x.why+'</div>').join('')||'<p>'+'No standing changes have been noted yet.'+'</p>';
  const P_=town.trepParts||trepParts();
  const rn=Math.round(COLONY.renown||0);
  showScreen('<div class="panel"><h2>'+'Standing'+'</h2><p class="small">'+'How each group sees you.'+'</p>'+rows+
   '<h3>'+'Renown: '+colonyRenownWord103(rn)+' ('+rn+')</h3><p class="small">'+'How widely the colony is known. It is not the same as standing, and it is not a moral score.'+'</p>'+
   '<h3>'+'Recent standing'+'</h3>'+recent+
   '<h3>'+'Word of the town: '+trepWord()+' ('+Math.round(trep())+')</h3><p class="small">'+'How travellers speak of the town itself. This is not standing, and it is not Renown.'+'</p>'+
   Object.entries(P_).map(function(kv){const k=kv[0],v=kv[1];return '<div class="nbar"><span>'+k+'</span><i><u style="width:'+Math.round(v)+'%;background:'+(v>60?'#5fd26a':v>35?'#e4c94a':'#e2614f')+'"></u></i></div>'}).join('')+
   '<button class="btn pri" data-a="close">Close</button></div>');scr.onclick=e=>{if(e.target.closest('button'))closePanel()}}
/* high honor: small kindnesses come back */
function standingGift(e){if(standing('settlers')<60||Math.random()>.25||e.v.giftDay===dayCount)return;e.v.giftDay=dayCount;if(Math.random()<.5&&ITEMS.bread){giveItem('bread',1,true);npcSay(e,'For you, steward. Fresh this morning.',3000)}else{const g=townPays(2+((Math.random()*3)|0),'gifts');npcSay(e,'Take this. You have done right by us.',3000)}}
/* ---------- witnesses (Red Dead): bribe, plead or scare them before they reach the law ---------- */
function witnessActs(e){if(!e.v.report)return[];const v=e.v;const bribe=svcPrice(8+Math.round((CRIME[v.report.kind]||{b:10}).b/3));const plead=clamp(.15+skill('charisma')*.06+standing(groupOf(e))/250,.05,.85);const scare=clamp(.3+skill('martial')*.05+(standing(groupOf(e))<0?.2:0)-(standing(groupOf(e))>40?.15:0),.1,.9);
  return[{n:'Bribe ('+bribe+')',ic:'',fn:()=>{if(!pay(bribe))return;v.report=null;v.cur=null;addStandings({[groupOf(e)]:-1,settlers:-1,crown:-1},'bribing a witness',{witnesses:[e]});npcSay(e,'I saw nothing. Nothing at all.',2600)}},
    {n:'Plead ('+Math.round(plead*100)+'%)',ic:'',fn:()=>{addXP('charisma',4);if(Math.random()<plead){v.report=null;v.cur=null;npcSay(e,'Alright. Just this once.',2600)}else npcSay(e,'No! The constable will hear of this!',2600)}},
    {n:'Scare ('+Math.round(scare*100)+'%)',ic:'',fn:()=>{addStandings({[groupOf(e)]:-3,settlers:-2,crown:-1},'scaring a witness',{witnesses:[e]});addXP('martial',2);if(Math.random()<scare){v.report=null;v.cur=null;law.rel[v.name]=(law.rel[v.name]||0)-10;npcSay(e,'Fine! I will keep my mouth shut!',2600)}else{npcSay(e,'Help! Help!',2200);v.report.t=Math.max(1,(v.report.t||9)-3)}}}]}
/* ---------- violence: punching, fighting and killing ---------- */
CRIME.murder={h:-25,b:120,t:'murder'};CRIME.brawl={h:-3,b:8,t:'brawling'};
function weapon(){const h=held();return h&&h.kind==='tool'&&(h.tool.type==='sword'||h.tool.type==='axe')?h:null}
function punch(e){const v=e.v;addXP('strength',2);addXP('martial',3);v.mood=Math.max(0,(v.mood||50)-15);law.rel[v.name]=(law.rel[v.name]||0)-10;npcSay(e,pick(['Ow! What was that for?','Have you lost your mind?']),2600);crime('brawl',e.x,e.z,e)}
function strike(e){const v=e.v;const w=weapon();if(w)e._armedHarm112=true;if(!w){punch(e);return}if(e.hp===undefined)e.hp=e.def.hp||20;e.hp-=combatDamage105(w.tool.dmg*3,P,e,w.tool.type); /* v105 codex: armed villager damage shares the query. */e.hurt=.3;/* Esmaru 1.2: no XP for cutting a person */sfx.hit&&sfx.hit();
  const lawman=v.job&&(v.job.k==='guard'||v.job.k==='constable');
  if(e.hp>0){if(!v.struck){v.struck=1;npcSay(e,lawman?'You will hang for this!':pick(ASSAULT105),2600);crime('assault',e.x,e.z,e);if(lawman){law.wanted=60;damagePlayer(8,'hit',e.x,e.z)}}else if(lawman)damagePlayer(6,'hit',e.x,e.z);return}
  murder(e)}
function murder(e){const v=e.v;const x=e.x,z=e.z;const W=witnessesAt(x,z).filter(o=>o!==e);/* Esmaru 1.2: no XP for a killing */
  const[hx,hz]=homeOf(e);const b=propById(v.home);const lot=b&&b.lot?lotOf(b.lot):null;e.dead=true;if(lot){lot.grief=1;lot.mourn=dayCount}
  town.graves=town.graves||[];if(props.some(p=>p.t.svc&&p.t.svc.t==='deathcare'))town.graves.push({n:v.name,age:Math.floor(v.age||40),job:v.job?JOBNAME[v.job.k]:null,d:dayCount,taken:1});
  if(W.length){town.fear=Math.min(100,(town.fear||0)+12);addRenown(-6);crime('murder',x,z,null);crier(v.name+' was killed in the street. The killer was seen.');return}
  /* nobody saw: no honor lost, but the town finds the body and starts to talk */
  /* the body lies where it fell until someone finds it (see the death module) */
  /* Esmaru 1.2: no stealth XP for an unseen killing */}
function bodyFound(p){if(p.found)return;p.found=true;const where=dirTo(p.cx,p.cz);
  if(p.murdered&&p.unseen){town.unsolved=(town.unsolved||0)+1;town.fear=Math.min(100,(town.fear||0)+22);crier(p.victim+' was found dead '+where+'. Nobody saw who did it.');toast('body',p.victim+' was found dead '+where+'. Nobody saw who did it.',4500);
    if(p.lastPlayer)town.suspect=(town.suspect||[]).concat([{n:p.victim,d:dayCount}]);
    if(town.unsolved>=2){const nick=town.killerName||(town.killerName=pick(['the Esmaru: Those Who Come Home Butcher','the Night Wolf','the Quiet Hand','the Hearthside Killer']));crier('Folk whisper of a killer they call '+nick+'. Doors are barred at night.');toast('serial','The town is talking about a serial killer they call '+nick+'. People are afraid.',5000)}}
  else crier('The body of '+p.victim+' lies '+where+', waiting for the churchyard to fetch it.')}
/* break ins: other people's houses */
function breakIn(p){const l=p.lot?lotOf(p.lot):null;if(!l)return;const R=residentsOf(l);const home=R.filter(e=>e.hidden||e.v.sleeping);const awake=home.filter(e=>!e.v.sleeping);
  const ch=clamp(.55+skill('stealth')*.04-(awake.length?.3:0)-(home.length-awake.length)*.08,.05,.95);
  if(Math.random()<ch){const c=townPays(3+((Math.random()*12)|0),'burgled');let extra='';if(Math.random()<.5){const id=pick(['bread','rope','ale','cooked_meat','iron_ingot'].filter(q=>ITEMS[q]));giveItem(id,1,true);markStolen(id,1,'h'+l.id,l.oname||l.name);extra=' and some '+ITEMS[id].label}
    addXP('stealth',8);toast('burgle','You slip inside and take '+c+' coins'+extra+'.',3000);if(witnessesAt(p.cx,p.cz).length)crime('theft',p.cx,p.cz,null);else{l.burgled=dayCount;setTimeout(()=>crier('Someone broke into the '+l.name+'.'),9000)}}
  else{addXP('stealth',3);const w=awake[0]||home[0];if(w){wake(w);npcSay(w,'Burglar! Thief!',2600);crime('theft',p.cx,p.cz,w)}else{toast('burgle','The lock will not give. Someone might have heard.',2500);crime('theft',p.cx,p.cz,null)}}}
/* give a coin to someone who is struggling */
function giveCoin(e){if(!pay(1))return;const v=e.v;v.mood=Math.min(100,(v.mood||50)+5);if(v.coinDay!==dayCount){v.coinDay=dayCount;addStanding(groupOf(e),1,'helping '+v.name,{witnesses:[e]})}npcSay(e,pick(['Bless you.','Thank you, truly.']),2400)}
/* ---------- daily and save ---------- */
let ecoDay=0,ecoT=0;function econTick(dt){if(!running||!town.hall)return;honorHUD(dt);ecoT-=dt;if(ecoT>0)return;ecoT=2;
  if(ecoDay!==dayCount){const first=!ecoDay;ecoDay=dayCount;if(!first){trepDaily();propertyDaily();bgDaily();fearDaily()}else{for(const l of lots)if(isHome(l))ensureOwner(l);if(town.trep===undefined)town.trep=55}}}
function econSave(){return{trep:town.trep??55,parts:town.trepParts||null,fear:town.fear||0,unsolved:town.unsolved||0,killer:town.killerName||'',hlog:town.honorLog||[],ly:town.ledgerY||null,lt:town.ledgerToday||null,stash:law.stash,stashS:law.stashS}}
function econLoad(d){d=d||{};town.trep=d.trep??55;town.trepParts=d.parts||null;town.fear=d.fear||0;town.unsolved=d.unsolved||0;town.killerName=d.killer||'';town.honorLog=d.hlog||[];town.ledgerY=d.ly||null;town.ledgerToday=d.lt||null;law.stash=d.stash||{};law.stashS=d.stashS||{};law.greet={}}
econLoad(null);

/* ===================== SAVE SLOTS: up to six separate worlds ===================== */
const SLOTS=6;
const slotKey=n=>n===1?'hh_save':'hh_save_'+n;
let curSlot=(()=>{try{return Math.min(SLOTS,Math.max(1,+localStorage.getItem('hh_last')||1))}catch(e){return 1}})();
let pendingName='';
function metaAll(){try{return JSON.parse(localStorage.getItem('hh_meta')||'{}')}catch(e){return{}}}
function metaSet(n,m){try{const a=metaAll();if(m)a[n]=Object.assign(a[n]||{},m);else delete a[n];localStorage.setItem('hh_meta',JSON.stringify(a))}catch(e){}}
function slotUsed(n){try{return !!localStorage.getItem(slotKey(n))}catch(e){return false}}
function slotInfo(n){const m=metaAll()[n]||{};if(!slotUsed(n))return null;if(!m.mode){try{const d=JSON.parse(localStorage.getItem(slotKey(n)));m.mode=d.mode;m.day=d.dayCount;m.pop=(d.town&&d.town.V||[]).length;m.name=m.name||'World '+n;metaSet(n,m)}catch(e){}}return Object.assign({name:'World '+n},m)}
function firstEmpty(){for(let n=1;n<=SLOTS;n++)if(!slotUsed(n))return n;return 0}
function writeSave(json){localStorage.setItem(slotKey(curSlot),json);const m=metaAll()[curSlot]||{};metaSet(curSlot,{name:m.name||pendingName||'World '+curSlot,mode,day:dayCount,pop:villagers().length,lvl:TOWN_LEVELS[(town.level||1)-1].n,t:Date.now(),kb:Math.round(json.length/1024)});try{localStorage.setItem('hh_last',curSlot)}catch(e){}return true}
function readSave(){try{const s=localStorage.getItem(slotKey(curSlot));return s?JSON.parse(s):null}catch(e){return null}}
function modeName(m){return m==='creative'?'Creative':m==='calm'?'Calm survival':'Survival'}
function ago(t){if(!t)return'';const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'}
function openWorlds(msg,wantMode){/* v105 codex: slot actions must use real storage. */ demo94Teardown("worlds");inMenu=true;paused=true;setHud(false);const rows=[];
  for(let n=1;n<=SLOTS;n++){const i=slotInfo(n);
    rows.push(i?`<div class="wslot${n===curSlot?' cur':''}"><div><b>${i.name}</b><small>${modeName(i.mode)} · day ${i.day||1} · ${i.pop||0} villagers${i.lvl?' · '+i.lvl:''}${i.t?' · '+ago(i.t):''}</small></div><span><button class="btn sm pri" data-play="${n}">Play</button><button class="btn sm" data-ren="${n}">Rename</button><button class="btn sm warn" data-del="${n}">Delete</button></span></div>`
      :`<div class="wslot empty"><div><b>Empty slot ${n}</b><small>Start a new world here</small></div><span><button class="btn sm" data-new="${n}">New world</button></span></div>`)}
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Your worlds</h2><button class="btn sm" data-a="back">Back</button></div>${msg?`<p class="note">${msg}</p>`:''}<p class="small">Each world is a separate island with its own town, money, skills and houses. Everything is saved on this device.</p>${rows.join('')}</div>`,true);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;audioInit&&audioInit();sfx.ui&&sfx.ui();const d=b.dataset;
    if(d.a==='back'){titleScreen();return}
    if(d.play){curSlot=+d.play;try{localStorage.setItem('hh_last',curSlot)}catch(_){}startGame(null,true);return}
    if(d.ren){const n=+d.ren;const i=slotInfo(n);showScreen(`<div class="panel"><h2>Rename world</h2><input id="wname" class="winput" maxlength="28" value="${(i&&i.name||'').replace(/"/g,'')}"><button class="btn pri" data-ok="1">Save name</button><button class="btn" data-x="1">Cancel</button></div>`,true);
      scr.onclick=ev=>{const c=ev.target.closest('button');if(!c)return;if(c.dataset.ok)metaSet(n,{name:($('#wname').value||'').trim()||'World '+n});openWorlds()};return}
    if(d.del){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to delete';return}const n=+d.del;try{localStorage.removeItem(slotKey(n))}catch(_){}metaSet(n,null);openWorlds('World deleted.');return}
    if(d.new){newWorldIn(+d.new,wantMode);return}}}
function newWorldIn(n,wantMode){showScreen(`<div class="panel"><h2>New world</h2><label class="small">Name</label><input id="wname" class="winput" maxlength="28" value="${['Esmaru: Those Who Come Home','Mossy Ford','Ashby Isle','Wren Hollow','Saltmere','Thornwick'][n-1]||'World '+n}">
   <button class="btn${wantMode==='creative'?' pri':''}" data-m="creative">Creative</button><button class="btn${wantMode==='calm'?' pri':''}" data-m="calm">Calm survival</button><button class="btn${!wantMode||wantMode==='survival'?' pri':''}" data-m="survival">Survival</button><button class="btn sm" data-x="1">Back</button></div>`,true);
  scr.onclick=ev=>{const c=ev.target.closest('button');if(!c)return;if(c.dataset.x){openWorlds();return}const m=c.dataset.m;if(!m)return;
    if(slotUsed(n)){try{localStorage.removeItem(slotKey(n))}catch(_){}}curSlot=n;pendingName=($('#wname').value||'').trim()||'World '+n;metaSet(n,{name:pendingName,mode:m,t:Date.now(),day:1,pop:0});try{localStorage.setItem('hh_last',n)}catch(_){}startGame(m,false,true)}}
/* a new game always goes into an empty slot (or asks) so other worlds are never overwritten */
{ startGame=HH.host('startGame',startGame,'startGame#slots105');
HH.on('startGame:gate',function(newMode,cont,chosen){
  if(!cont&&newMode&&!chosen){const e=firstEmpty();if(!e){openWorlds('Every world slot is full. Delete one, or pick a slot to start over in.',newMode);return false}
    curSlot=e;pendingName='World '+e;metaSet(e,{name:pendingName,mode:newMode,t:Date.now(),day:1,pop:0})}
},{id:'startGame@v105:slots',owner:'codex',stage:'startGame#slots105',direct:3});
}

{const _ts=titleScreen;titleScreen=function(){_ts();const panel=scr.querySelector('.panel');if(!panel)return;const any=[...Array(SLOTS).keys()].some(i=>slotUsed(i+1));
  const cont=panel.querySelector('[data-a=continue]');const last=slotInfo(curSlot);
  if(cont){if(last)cont.innerHTML='Continue: '+last.name+'<small>'+modeName(last.mode)+' · day '+(last.day||1)+' · '+(last.pop||0)+' villagers</small>';else cont.remove()}
  else if(any&&last){const b=document.createElement('button');b.className='btn pri';b.dataset.a='continue';b.innerHTML='Continue: '+last.name+'<small>'+modeName(last.mode)+'</small>';panel.querySelector('.sub').after(b)}
  if(any){const w=document.createElement('button');w.className='btn';w.dataset.a='worlds';w.innerHTML='Your worlds<small>Switch islands, start a new one in another slot, rename or delete</small>';const c2=panel.querySelector('[data-a=continue]');(c2||panel.querySelector('.sub')).after(w)}
  const old=scr.onclick;scr.onclick=e=>{const a=e.target.closest('[data-a]');if(a&&a.dataset.a==='worlds'){audioInit&&audioInit();sfx.ui&&sfx.ui();openWorlds();return}if(a&&a.dataset.a==='continue'&&!slotUsed(curSlot)){openWorlds();return}old&&old(e)}}}

/* ===================== FAMILY AND LEGACY (The Sims 4) ===================== */
/* Befriend someone, flirt, court and propose. With a partner and a safe house you can start a family.
   Your children grow up in town with everyone else. You can switch to play as one of your own children,
   and only your children: your old character stays in town as a villager, and the purse, houses and stash pass down. */
const FAM={me:'',age:26,gen:1,partner:'',court:'',rom:{},kids:[],expect:0};
function famReset(){Object.assign(FAM,{me:pick(NAMES),age:26,gen:1,partner:'',court:'',rom:{},kids:[],expect:0})}famReset();
function isKid(e){return e&&e.v&&e.v.kin==='child'&&e.v.parent===FAM.me}
function myKids(){return villagers().filter(isKid)}
function partnerEnt(){return FAM.partner?villagers().find(e=>e.v.name===FAM.partner):null}
function adultOK(e){return(e.v.age??30)>=18}
function famActs(e){const v=e.v,o=[];if(isKid(e)){o.push({n:'Play as '+v.name,ic:'',fn:()=>confirmSwitch(e)},{n:'Hug',ic:'',fn:()=>{P.social=Math.min(100,(P.social||0)+10);v.mood=Math.min(100,(v.mood||50)+4);npcSay(e,pick(['I love you!','Again!','Can we play later?']),2500)}});
    if((v.age??0)<14)o.push({n:'Help with letters',ic:'',fn:()=>{v.schoolT=(v.schoolT||0)+12;addXP('scholarship',2);npcSay(e,'A, B, C... I did it!',2500)}});return o}
  if(FAM.age<18||!adultOK(e)||e.v.kin)return o;const r=FAM.rom[v.name]||0;
  if(FAM.partner===v.name){o.push({n:FAM.expect?'Expecting a baby':'Start a family',ic:'',fn:()=>startFamily(e)});return o}
  if(FAM.partner)return o;
  o.push({n:'Flirt ('+Math.round(r)+')',ic:'',fn:()=>flirt(e)});
  if(r>=40&&FAM.court!==v.name)o.push({n:'Ask to court',ic:'',fn:()=>court(e)});
  if(FAM.court===v.name&&r>=70)o.push({n:'Propose',ic:'',fn:()=>propose(e)});return o}
function flirt(e){const v=e.v;const rel=law.rel[v.name]||0;const ch=clamp(.3+skill('charisma')*.05+(attitude(e)-50)/150+rel/40+(standing(groupOf(e))>40?.1:0)-(v.mood<35?.2:0),.05,.92);addXP('charisma',3);
  if(Math.random()<ch){FAM.rom[v.name]=Math.min(100,(FAM.rom[v.name]||0)+12);P.social=Math.min(100,(P.social||0)+8);P.fun=Math.min(100,(P.fun||0)+5);npcSay(e,pick(['Oh! Well, aren\'t you charming.','You are sweet. Ask me again tomorrow.','*laughs* Stop it, you.']),3000)}
  else{FAM.rom[v.name]=Math.max(0,(FAM.rom[v.name]||0)-5);npcSay(e,rel<3?'I hardly know you.':pick(['Er... that was awkward.','Not today.']),2600)}}
function court(e){const v=e.v;if(Math.random()<clamp(.45+skill('charisma')*.04+(attitude(e)-50)/200,.1,.9)){FAM.court=v.name;FAM.rom[v.name]=Math.min(100,(FAM.rom[v.name]||0)+8);npcSay(e,'Yes. I would like that very much.',3000);crier(FAM.me+' is courting '+v.name+'.')}else{FAM.rom[v.name]=Math.max(0,(FAM.rom[v.name]||0)-8);npcSay(e,'I am not ready for that.',2600)}}
function propose(e){const v=e.v;if(attitude(e)<30||standing(groupOf(e))<-30){npcSay(e,'With your name? My family would never allow it.',3200);return}if(Math.random()<clamp(.55+skill('charisma')*.04+standing(groupOf(e))/300,.15,.95)){FAM.partner=v.name;FAM.court='';v.spouse=true;addStanding(groupOf(e),2,'a wedding',{public:true});P.fun=100;P.social=100;sfx.chime&&sfx.chime();
    toast('wed','You and '+v.name+' are married! With a safe house you can start a family together.',5000);crier(FAM.me+' and '+v.name+' were married today. Neighbours are sharing the news.')}else{FAM.rom[v.name]=Math.max(0,(FAM.rom[v.name]||0)-15);npcSay(e,'It is too soon. Give it time.',3000)}}
function startFamily(e){if(typeof st116FamilyGate==='function'&&!st116FamilyGate(e))return;/* v116 claudeB: a forced wife answers for herself */if(FAM.expect){toast('fam','A baby is on the way. It will arrive in a day or two.',2600);return}if(!lots.some(l=>l.player&&l.state==='done')){npcSay(e,'Where would a baby sleep? We need a house of our own first.',3200);return}
  if(myKids().length>=6){npcSay(e,'Six is plenty, love.',2600);return}FAM.expect=dayCount+2;npcSay(e,'A little one... yes. Let\'s do it.',3000);toast('fam','You are expecting a baby! It will arrive in about two days.',4000)}
function famDaily(){FAM.age+=typeof yearsPerDay!=='undefined'?yearsPerDay:.125;if(FAM.partner&&!partnerEnt()&&!(typeof livingAwayPartner69==='function'&&livingAwayPartner69())){toast('fam',FAM.partner+' has passed away. You are a widow now.',4000);FAM.partner=''}
  for(const k in FAM.rom)FAM.rom[k]=Math.max(0,FAM.rom[k]-1);if(FAM.expect&&dayCount>=FAM.expect){FAM.expect=0;birth()}}
function birth(){const home=lots.find(l=>l.player&&l.state==='done');const pe=partnerEnt();const hd=home?homeDoor({lot:home.id,cx:home.x,cz:home.z,y:home.y+1}):null;const x=hd?hd.x+.5:P.x+1,z=hd?hd.z+.5:P.z,y=hd?hd.y+.02:P.y;
  let nm=pick(NAMES.filter(n=>!villagers().some(e=>e.v.name===n)&&n!==FAM.me))||pick(NAMES);const baseName=nm;for(let suffix=2;villagers().some(e=>e.v.name===nm)||nm===FAM.me;suffix++)nm=baseName+' '+suffix;const e=spawnMob('villager',x,y,z);const pt=pe?pe.v.tint:[.4,.35,.3],mt=playerTint();
  initVillager(e,{name:nm,age:0,edu:0,kin:'child',parent:FAM.me,tint:[(pt[0]+mt[0])/2,(pt[1]+mt[1])/2,(pt[2]+mt[2])/2]});if(pe)e.v.home=pe.v.home;FAM.kids.push(nm);
  sfx.chime&&sfx.chime();crier('A baby named '+nm+' was born to '+FAM.me+(pe?' and '+pe.v.name:'')+'.');toast('baby','Your baby '+nm+' is born! Children grow up with the seasons. When they are older you can play as them.',5500);namePanel(e);return e}
function namePanel(e){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  showScreen(`<div class="panel"><h2>A new baby</h2><p>What will you name your child?</p><input id="kname" class="winput" maxlength="16" value="${e.v.name}"><button class="btn pri" data-ok="1">That is the name</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const n=($('#kname').value||'').trim().replace(/[<>"]/g,'')||e.v.name;const i=FAM.kids.indexOf(e.v.name);if(i>=0)FAM.kids[i]=n;e.v.name=n;closePanel()}}
/* switching to a child, Sims legacy style */
function confirmSwitch(e){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const a=Math.floor(e.v.age??0);
  showScreen(`<div class="panel"><h2>Play as ${e.v.name}?</h2><p>${e.v.name} is ${a} years old${a<14?', a child: no paid work, no romance and no buying houses until they grow up':a<18?', a youth: helper jobs only, no romance or houses until 18':''}.</p><p>${FAM.me} will stay in town as a villager. Your purse, houses, stash and the town all pass to ${e.v.name}. Skills do not pass down: children start with a little of what their parent knew. Your standing with the Settlers follows the family name, halved.</p><button class="btn pri" data-ok="1">Play as ${e.v.name}</button><button class="btn" data-x="1">Not yet</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;closePanel();if(b.dataset.ok)switchTo(e)}}
function switchTo(e){const old={name:FAM.me,age:FAM.age,sk:{lv:Object.assign({},SK.lv),xp:Object.assign({},SK.xp)}};
  const n=spawnMob('villager',P.x,P.y,P.z);initVillager(n,{name:old.name,age:old.age,edu:2,tint:playerTint(),wasLord:true,sk:old.sk,kin:'parent'});if(FAM.partner){const pe=partnerEnt();if(pe){n.v.home=pe.v.home;pe.v.spouse=false}}
  const v=e.v;P.x=e.x;P.z=e.z;P.y=e.y+.05;P.vx=P.vz=P.vy=0;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);
  if(v.sk){Object.assign(SK.lv,v.sk.lv);Object.assign(SK.xp,v.sk.xp)}else{for(const k in SK.lv){SK.lv[k]=Math.floor((old.sk.lv[k]||0)/4);SK.xp[k]=0}}
  Object.assign(FAM,{me:v.name,age:v.age??10,gen:FAM.gen+1,partner:'',court:'',rom:{},kids:[],expect:0});try{COLONY.standing.settlers=Math.round(standing('settlers')/2);town.honor=COLONY.standing.settlers}catch(_){town.honor=Math.round(standing('settlers')/2)}
  for(const k of villagers())if(k.v.kin==='child'&&k.v.parent===old.name)k.v.kin='sibling';
  kidEyes();assignHomes();assignJobs();sfx.chime&&sfx.chime();crier(v.name+' takes up the family name. '+old.name+' steps back to a quieter life.');
  toast('legacy','You are now '+v.name+', age '+Math.floor(FAM.age)+'. Generation '+FAM.gen+'. Everything your family owns is yours.',5500)}
function kidEyes(){if(P.riding)return;const a=FAM.age;P.eye=a>=14?1.62:1.0+Math.max(0,a)/14*.6}
/* kids can't work, court or buy houses */
{const _h=hireCheck;hireCheck=function(role,key){if(FAM.age<14)return{ok:false,why:'You are too young to work here. Come back when you are fourteen.'};const r=_h(role,key);if(r.ok&&FAM.age<18&&skill(JOBS[role].sk)>=3&&JOBS[role].min>=3)return{ok:false,why:'That is a grown up post. Helper work only until you are eighteen.'};return r}}
{const _pa=propertyAct;propertyAct=function(lot,a){if(FAM.age<18&&(a==='buy'||a==='offer')){toast('young','You are too young to buy a house.',2500);return}return _pa(lot,a)}}
function famHTML(){const K=myKids();const top=Object.entries(FAM.rom).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return`<h3>Family</h3><p><b>${FAM.me}</b>, age ${Math.floor(FAM.age)} · generation ${FAM.gen}${FAM.partner?' · married to <b>'+FAM.partner+'</b>':FAM.court?' · courting '+FAM.court:''}${FAM.expect?' · a baby is on the way':''}</p>
   ${top.length&&!FAM.partner?'<p class="small">Romance: '+top.map(([n,v])=>n+' '+Math.round(v)).join(', ')+'. Flirt to raise it, court at 40, propose at 70.</p>':''}
   ${K.length?K.map(e=>`<div class="recipe"><div><b>${e.v.name}</b><div class="need">${lifeLabel(e)}</div></div><span><button data-kid="${e.v.name}">Play as</button></span></div>`).join(''):'<p class="small">No children yet. Marry someone and own a safe house, then pick Start a family from their menu.</p>'}`}
function famSave(){return Object.assign({},FAM)}
function famLoad(d){famReset();if(d)Object.assign(FAM,d);kidEyes()}
let famDay=0;function famTick(){if(!running||!town.hall)return;if(famDay!==dayCount){const f=!famDay;famDay=dayCount;if(!f)famDaily()}}

/* ===================== TALKING TO PEOPLE: Red Dead lock-on + Sims 4 socials ===================== */
/* Red Dead: look at someone nearby and a bar appears with Greet and Antagonize (Defuse after you antagonize),
   plus Interact. Sims 4: Interact opens social categories (Friendly, Funny, Romance, Mean, Mischief, Family, Work).
   Every villager has two traits. Outcomes depend on traits, their mood, your relationship, your Charisma and standing.
   Friendship and romance are separate bars, and romance feeds the marriage and family system. */
const TRAITS={cheerful:['Cheerful','Laughs easily. Loves jokes.'],grumpy:['Grumpy','Hard to please.'],romantic:['Romantic','Loves flirting and sweet talk.'],shy:['Shy','Needs time to warm up.'],gossip:['Gossip','Always has a rumour.'],
  hotheaded:['Hot-headed','Throws punches when insulted.'],pious:['Pious','Hates cruelty, values a fair name.'],greedy:['Greedy','Gifts of coin win them over.'],kind:['Kind','Forgives easily.'],timid:['Timid','Flees from trouble.']};
const TRAIT_CLASH={cheerful:'grumpy',grumpy:'cheerful',hotheaded:'timid',timid:'hotheaded',shy:'gossip',gossip:'shy',kind:'greedy',greedy:'kind'};
function traitsOf(e){const v=e.v;if(!v.traits){const k=Object.keys(TRAITS);const a=pick(k);let b=pick(k);let g=0;while((b===a||TRAIT_CLASH[a]===b)&&g++<20)b=pick(k);v.traits=[a,b]}return v.traits}
const hasT=(e,t)=>traitsOf(e).includes(t);
function friendOf(e){return law.rel[e.v.name]||0}
function addFriend(e,n){/* v109 codex: cleanliness changes positive trust gains with Originals and traders. */if(n>0&&(e.v.native63||['merchant','trader'].includes(e.v.job?.k)))n*=dpEffects107(P).trust;law.rel[e.v.name]=clamp((law.rel[e.v.name]||0)+n,-60,60)}
function relLevel(e){const f=friendOf(e);return f<=-30?'Enemy':f<=-8?'Disliked':f<3?'Stranger':f<10?'Acquaintance':f<25?'Friend':f<45?'Good friend':'Best friend'}
function romLevel(e){if(FAM.partner===e.v.name)return'Spouse';const r=FAM.rom[e.v.name]||0;return r>=70?'Sweetheart':r>=40?'Courting':r>=15?'Crush':''}
function moodFace(e){const a=attitude(e)+friendOf(e);return a>=70?'':a>=45?'':a>=25?'':''}
/* ---------- the socials ---------- */
function canRomance(e){return FAM.age>=18&&(e.v.age??30)>=18&&!e.v.kin&&!(FAM.partner&&FAM.partner!==e.v.name)}
function chance(e,base,o){o=o||{};let c=base+skill('charisma')*.035+(attitude(e)-50)/220+friendOf(e)/120+((e.v.mood||50)-50)/250;for(const[t,v]of Object.entries(o))if(hasT(e,t))c+=v;return clamp(c,.05,.95)}
const SOC={
  greet:{cat:'Friendly',n:'Greet',ic:'',run:e=>{if(law.greet[e.v.name]!==dayCount){law.greet[e.v.name]=dayCount;addStanding(groupOf(e),.4,'a greeting',{witnesses:[e]});addFriend(e,1.2)}standingGift(e);P.social=Math.min(100,(P.social||0)+4);return{ok:1,say:hasT(e,'grumpy')?pick(['Hmph. Morning.','What.']):hasT(e,'shy')?'Oh... hello.':greetLine(e)}}},
  chat:{cat:'Friendly',n:'Chat',ic:'',dur:3,run:e=>{const ok=Math.random()<chance(e,.7,{shy:-.15,gossip:.1});addFriend(e,ok?2:-.5);P.social=Math.min(100,(P.social||0)+(ok?10:3));addXP('charisma',2);return{ok,say:ok?(hasT(e,'gossip')?pick(rumours()||['Did you hear? Nothing. Nothing at all.']):pick(['Lovely weather for the fields.','My back aches, but the bread is good.','Have you seen the new houses going up?'])):pick(['I am busy, sorry.','Mm. Right.'])}}},
  day:{cat:'Friendly',n:'Ask about their day',ic:'',run:e=>{addFriend(e,1);const R=(e.v.reasons||[]).slice().sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));const r=R[0];return{ok:1,say:r?(r[0]>0?'Good, thanks. '+r[1]+'.':'Not great. '+r[1]+'.'):'Same as always.'}}},
  compliment:{cat:'Friendly',n:'Compliment',ic:'',run:e=>{const ok=Math.random()<chance(e,.65,{grumpy:-.25,kind:.1,romantic:.05});addFriend(e,ok?2.5:-1);e.v.mood=Math.min(100,(e.v.mood||50)+(ok?3:0));addXP('charisma',2);return{ok,say:ok?pick(['Oh! Thank you kindly.','You are too kind.']):pick(['Is that meant to be flattery?','Hm.'])}}},
  gift:{cat:'Friendly',n:'Give a gift',ic:'',run:e=>{const f=foodInBag();if(hasT(e,'greedy')||!f){if(!pay(hasT(e,'greedy')?3:2))return{ok:0,say:''};addFriend(e,hasT(e,'greedy')?6:3);return{ok:1,say:hasT(e,'greedy')?'Coin! Now we are friends.':'That is generous of you.'}}takeItem(f.id,1);addFriend(e,4);e.v.mood=Math.min(100,(e.v.mood||50)+4);return{ok:1,say:'For me? '+f.label+'! Thank you.'}}},
  hug:{cat:'Friendly',n:'Hug',ic:'',req:e=>friendOf(e)>=10||isKid(e),run:e=>{const ok=Math.random()<chance(e,.7,{shy:-.25,kind:.1});addFriend(e,ok?2:-2);P.social=Math.min(100,(P.social||0)+8);return{ok,say:ok?'*hugs you back*':'Er, let\'s not.'}}},
  bestie:{cat:'Friendly',n:'Ask to be best friends',ic:'',req:e=>friendOf(e)>=40&&!e.v.best,run:e=>{const ok=Math.random()<chance(e,.6);if(ok){e.v.best=1;addFriend(e,8);addStanding(groupOf(e),1,'a true friendship',{witnesses:[e]});crier(FAM.me+' and '+e.v.name+' are best friends.')}return{ok,say:ok?'Best friends. Always.':'Let\'s give it time.'}}},
  joke:{cat:'Funny',n:'Tell a joke',ic:'',run:e=>{const ok=Math.random()<chance(e,.55,{cheerful:.25,grumpy:-.3,pious:-.05});addFriend(e,ok?2:-.5);P.fun=Math.min(100,(P.fun||0)+(ok?10:3));addXP('charisma',ok?3:1);return{ok,say:ok?pick(['Ha! That one is going round the tavern tonight.','Hah! Oh, that is terrible. I love it.']):'...I don\'t get it.'}}},
  story:{cat:'Funny',n:'Tell a tall tale',ic:'',run:e=>{const ok=Math.random()<chance(e,.5,{cheerful:.15,gossip:.2});addFriend(e,ok?2:0);P.fun=Math.min(100,(P.fun||0)+8);return{ok,say:ok?'A bear the size of a mill? You liar! Tell me more.':'I have heard that one before.'}}},
  impression:{cat:'Funny',n:'Do an impression',ic:'',run:e=>{const ok=Math.random()<chance(e,.5,{cheerful:.2,grumpy:-.2});addFriend(e,ok?1.5:-1);P.fun=Math.min(100,(P.fun||0)+10);return{ok,say:ok?'*laughing* That is exactly how the constable talks!':'Please stop.'}}},
  flirt:{cat:'Romance',n:'Flirt',ic:'',req:canRomance,run:e=>{const ok=Math.random()<chance(e,.35+friendOf(e)/60,{romantic:.2,shy:-.1,grumpy:-.15});FAM.rom[e.v.name]=clamp((FAM.rom[e.v.name]||0)+(ok?12:-5),0,100);addXP('charisma',3);P.social=Math.min(100,(P.social||0)+6);return{ok,say:ok?pick(['Oh! Well, aren\'t you charming.','You are sweet. Ask me again tomorrow.','*laughs* Stop it, you.']):pick(['Er... that was awkward.','Not today.'])}}},
  sweet:{cat:'Romance',n:'Sweet talk',ic:'',req:e=>canRomance(e)&&(FAM.rom[e.v.name]||0)>=15,run:e=>{const ok=Math.random()<chance(e,.5,{romantic:.2});FAM.rom[e.v.name]=clamp((FAM.rom[e.v.name]||0)+(ok?10:-4),0,100);return{ok,say:ok?'You do know how to talk.':'Too much, too soon.'}}},
  hands:{cat:'Romance',n:'Hold hands',ic:'',req:e=>canRomance(e)&&(FAM.rom[e.v.name]||0)>=30,run:e=>{const ok=Math.random()<chance(e,.6,{romantic:.15,shy:-.15});FAM.rom[e.v.name]=clamp((FAM.rom[e.v.name]||0)+(ok?8:-4),0,100);P.social=Math.min(100,(P.social||0)+10);return{ok,say:ok?'*squeezes your hand*':'Not here, people are watching.'}}},
  kiss:{cat:'Romance',n:'Kiss',ic:'',req:e=>canRomance(e)&&(FAM.rom[e.v.name]||0)>=50,run:e=>{const ok=Math.random()<chance(e,.55,{romantic:.2,shy:-.2,pious:-.05});FAM.rom[e.v.name]=clamp((FAM.rom[e.v.name]||0)+(ok?10:-8),0,100);P.fun=Math.min(100,(P.fun||0)+10);return{ok,say:ok?'*blushes*':'Slow down!'}}},
  court:{cat:'Romance',n:'Ask to court',ic:'',req:e=>canRomance(e)&&!FAM.partner&&(FAM.rom[e.v.name]||0)>=40&&FAM.court!==e.v.name,run:e=>{court(e);return{ok:FAM.court===e.v.name,say:''}}},
  propose:{cat:'Romance',n:'Propose',ic:'',req:e=>canRomance(e)&&FAM.court===e.v.name&&(FAM.rom[e.v.name]||0)>=70,run:e=>{/* v112 claudeA: say what the marriage does to colonial rank before it is committed (TEAM-PLAN §7) */const pv=typeof marriagePreview112==='function'?marriagePreview112(e):null;if(pv&&pv.delta&&!e.v.rankAsked112){e.v.rankAsked112=dayCount;closeSocial&&closeSocial();panel70('Marry '+e.v.name+'?','<p>Your colonial rank would '+(pv.delta>0?'rise':'fall')+' from '+rankName112(pv.from)+' to '+rankName112(pv.to)+': '+htmlText67(pv.why.join('; '))+'.</p><p class="small">Rank is the Crown’s ledger. It is separate from what the people here think of you.</p>',[['marry112Yes','Ask them',()=>{closePanel();propose(e)}],['marry112No','Not now',closePanel]]);const b=$('#marry112No');if(b)b.dataset.a='back';return{ok:0,say:''}}propose(e);return{ok:FAM.partner===e.v.name,say:''}}},
  family:{cat:'Romance',n:'Start a family',ic:'',req:e=>FAM.partner===e.v.name,run:e=>{startFamily(e);return{ok:1,say:''}}},
  insult:{cat:'Mean',n:'Insult',ic:'',run:e=>antagonize(e,'insult')},
  mock:{cat:'Mean',n:'Mock them',ic:'',run:e=>antagonize(e,'mock')},
  shove:{cat:'Mean',n:'Shove',ic:'',run:e=>{punch(e);return{ok:1,say:''}}},
  attack:{cat:'Mean',n:'Attack',ic:'',req:e=>!!weapon()&&mode!=='calm',run:e=>{strike(e);return{ok:1,say:''}}},
  pick:{cat:'Mischief',n:'Pickpocket',ic:'',req:()=>!isCreative(),run:e=>{pickpocket(e);return{ok:1,say:''}}},
  rob:{cat:'Mischief',n:'Rob them',ic:'',req:()=>!!weapon()&&!isCreative()&&mode!=='calm',run:e=>robPerson(e)},
  errand:{cat:'Work',n:'Any errands?',ic:'',req:e=>!errandFor(e)&&FAM.age>=10,run:e=>{offerErrand(e);return{ok:1,say:''}}},
  deliver:{cat:'Work',n:'Deliver',ic:'',req:e=>!!errandFor(e),run:e=>{finishErrand(e);return{ok:1,say:''}}},
  coin:{cat:'Friendly',n:'Give a coin',ic:'',req:e=>(e.v.mood||50)<50||e.v.bg==='beggar',run:e=>{giveCoin(e);addFriend(e,2);return{ok:1,say:''}}}};
const SOC_CATS=[['Friendly',''],['Funny',''],['Romance',''],['Family',''],['Mean',''],['Mischief',''],['Work',''],['Witness','']];
function antagonize(e,how){const v=e.v;e.v.antag=performance.now();addFriend(e,-4);addStanding(groupOf(e),-.6,'antagonize',{witnesses:[e]});P.fun=Math.min(100,(P.fun||0)+4);
  if(hasT(e,'hotheaded')||(friendOf(e)<-20&&Math.random()<.5)){npcSay(e,pick(['Say that again!','You want a fight? You have one!']),2600);damagePlayer(6,'hit',e.x,e.z);addXP('martial',2);return{ok:0,say:''}}
  if(hasT(e,'timid')){v.scared=dayCount;return{ok:0,say:pick(['L-leave me alone!','Please, I don\'t want trouble.'])}}
  if(hasT(e,'kind')&&Math.random()<.5)return{ok:1,say:'I will pray for you, friend.'};
  return{ok:0,say:how==='mock'?pick(['Laugh it up.','Very funny.']):pick(['How dare you!','Watch your mouth.','You will regret that.'])}}
function defuse(e){const ok=Math.random()<chance(e,.55,{kind:.25,hotheaded:-.2});e.v.antag=0;if(ok){addFriend(e,2);addStanding(groupOf(e),.3,'defuse',{witnesses:[e]})}npcSay(e,ok?pick(['Alright. No harm done.','Fine. Forget it.']):'I am still angry.',2600)}
function robPerson(e){const v=e.v;const ok=Math.random()<clamp(.45+skill('martial')*.05+(standing(groupOf(e))<0?.15:0)-(hasT(e,'hotheaded')?.3:0),.1,.9);
  if(!ok){npcSay(e,'Not a chance!',2200);damagePlayer(5,'hit',e.x,e.z);crime('robbery',e.x,e.z,e);return{ok:0,say:''}}
  const c=townPays(5+((Math.random()*15)|0),'stolen');addFriend(e,-15);v.mood=Math.max(0,(v.mood||50)-20);addXP('martial',4);npcSay(e,'Take it! Just take it and go!',2600);toast('rob','They hand over '+c+' coins.',2500);crime('robbery',e.x,e.z,e);return{ok:1,say:''}}
function runSocial(e,id,quiet){const s=SOC[id];if(!s)return'';faceTo(e,P.x-e.x,P.z-e.z,20,1);const r=s.run(e)||{};if(r.say&&!quiet)npcSay(e,r.say,3000);if(s.dur&&!quiet)startAct({name:s.n+' with '+e.v.name,icon:s.ic,dur:s.dur,fill:{social:2}});return r.say||''}
/* the Sims pie: first the categories, then the socials inside one */
function socialMenu(e){const v=e.v;const o=[];o.name=v.name+' · '+relLevel(e)+(romLevel(e)?' · '+romLevel(e):'');o.icon=moodFace(e);
  const groups={};for(const[id,s]of Object.entries(SOC)){if(s.req&&!s.req(e))continue;(groups[s.cat]=groups[s.cat]||[]).push(id)}
  const fam=famActs(e).filter(a=>!/^Flirt|^Ask to court|^Propose|^Start a family|^Expecting/.test(a.n));const wit=witnessActs(e);
  for(const[c,ic]of SOC_CATS){if(c==='Family'){if(fam.length)o.push({n:'Family',ic,fn:()=>{const sub=fam.slice();sub.name=v.name;sub.icon=ic;openPie(sub)}});continue}
    if(c==='Witness'){if(wit.length)o.push({n:'Witness!',ic,fn:()=>{const sub=wit.slice();sub.name=v.name+' saw you';sub.icon=ic;openPie(sub)}});continue}
    const L=groups[c];if(!L||!L.length)continue;if(c==='Romance'&&!canRomance(e))continue;
    o.push({n:c,ic,fn:()=>{const sub=L.map(id=>({n:SOC[id].n,ic:SOC[id].ic,fn:()=>runSocial(e,id)}));sub.name=v.name;sub.icon=ic;openPie(sub)}})}
  o.push({n:'Talk',ic:'',fn:()=>openTalk(e)});return o}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:4977). */ const _af=actionsFor;actionsFor=function(){const e=tgtEnt;if(e&&e.type==='villager'&&!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<5)return socialMenu(e);return _af()}}
/* the Red Dead lock-on bar */
let socE=null,socT=0;
function socTick(dt){socT-=dt;if(socT>0)return;socT=.15;const e=tgtEnt;
 socE=running&&!bmOn&&!IN.on&&!inMenu&&!gp.on&&!WB.tool&&e?.type==='villager'&&!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<4.5?e:null;
}
function socPress(k){const e=socE;if(!e)return;sfx.ui&&sfx.ui();if(k==='greet')runSocial(e,'greet');else if(k==='defuse')defuse(e);else if(k==='antag'){const r=antagonize(e,'insult');if(r.say)npcSay(e,r.say,2600)}else if(k==='more'){openPie(socialMenu(e))}socT=0}


/* names the interior dialogue and the export list use */
function openSocial(e){closeDlg&&closeDlg();openPie(socialMenu(e))}
function closeSocial(){const pm=$('#pie');if(pm)pm.classList.add('hidden')}
const QUICK=['greet','antag','more'];

/* ===================== CHILDCARE AND BIG MEDIEVAL FAMILIES ===================== */
/* Medieval childcare: older siblings, grandparents at home, a dame or nursemaid, and the Dame's Nursery.
   Every child under ten has a Care meter. Good care keeps children happy and learning, and lets parents work
   without worry. More childcare in town means families have more children. Large families are normal here. */
defP('nursery',"Dame's Nursery",'Service',2,2,2,{coin:40,upkeep:2,lvl:2,svc:{t:'childcare',r:28},job:{k:'nursemaid',n:2},desc:'A dame and her nursemaids mind the little ones by day, so parents can work. More childcare means bigger families.'},[
 bx(0,0,0,1.9,1.1,1.9,K.cream),bx(0,1.1,0,2.1,.12,2.1,K.woodD),bx(0,1.22,0,1.7,.45,1.7,K.straw),bx(-.5,0,.98,.5,.8,.04,K.wood),bx(.45,.3,1,.5,.35,.06,K.pink||[.9,.6,.7]),bx(0,1.7,0,.2,.25,.2,K.red)]);
PROP_TYPES.nursery.parts=PROP_TYPES.nursery.parts.map(q=>q.slice());
Object.assign(JOBNAME,{nursemaid:'nursemaid'});Object.assign(JOBACT,{nursemaid:'Minding the little ones'});
JOBS.nursemaid={sk:'hospitality',min:0,g:'whack',pay:5,thing:'cries'};
PROP_KIND.nursery='nursery';LVL_NAMES.nursery=["Dame's Nursery",'Nursery House','Foundling Hospital'];
LAY.nursery={W:10,D:8,wall:[.9,.82,.74],floor:[.66,.52,.36],furn:[['bed',0.8,1],['bed',2.2,1],['bed',7,1,0,2],['bed',8.4,1,0,3],['rug',3.8,3.4],['hay',1,5.6],['barrel',8.6,5.6],['hearth',5,0.7],['stool',3,6],['stool',6.5,6],['shelf',4,0.6]],spots:[[5.4,2.4],[3,4.2],[7,4.2]],act:'play',
  kidSeats:[[4,4],[5,4.6],[6,4],[4.6,5.4],[2.4,3.2],[7.4,3.2],[3.4,5.6],[6.4,5.6],[5,3.2]]};
ACT_LABEL.play='Play with the children';
{const _r=rebuildSvcCache;rebuildSvcCache=function(){_r();svcCache.childcare=services('childcare')}}
/* ---------- the Care meter ---------- */
const careAge=e=>(e.v.age??30)<10;
function householdOf(e){const b=propById(e.v.home);if(!b)return[];return villagers().filter(o=>o.v.home===b.id)}
function careMood(e){const v=e.v,R=[];if(careAge(e)){const c=v.care??60;if(c<30)R.push([-10,'Nobody is minding them']);else if(c>70)R.push([5,'Well looked after'])}
  else if((v.age??30)>=18){const kids=householdOf(e).filter(o=>(o.v.age??30)<6);if(kids.length){const[hx,hz]=homeOf(e);if(covered('childcare',hx,hz))R.push([3,'The dame minds the children']);else if(kids.some(k=>(k.v.care??60)<30))R.push([-5,'Worried about the little ones'])}}return R}
function careDaily(){const V=villagers();const neglected=[];
  for(const e of V){if(!careAge(e))continue;const v=e.v;let c=(v.care??60)*.45;const H=householdOf(e);const[hx,hz]=homeOf(e);
    if(covered('childcare',hx,hz)){c+=45;if((v.age??0)>=3)v.schoolT=(v.schoolT||0)+8}
    if(H.some(o=>o!==e&&(o.v.age??30)>=18&&(!o.v.job||(o.v.age??30)>=55)))c+=35;
    if(H.some(o=>{const a=o.v.age??30;return o!==e&&a>=10&&a<16}))c+=15;
    if(isKid(e)){if(FAM.nanny){const fee=nannyFee();if(isCreative()||law.purse>=fee){if(!isCreative()){law.purse-=fee;town.coin+=fee;ledger('spent',fee)}c+=60}else{FAM.nanny=false;toast('nanny','You could not pay the nursemaid, so she left.',3500)}}
      if(partnerEnt()&&!partnerEnt().v.job)c+=30;c+=v.careToday||0}
    v.careToday=0;v.care=clamp(Math.round(c),0,100);if(isKid(e)&&v.care<25)neglected.push(e)}
  if(neglected.length){FAM.neglect=(FAM.neglect||0)+1;addStandings({settlers:-1},'neglecting your children',{public:true});toast('neglect',neglected.map(e=>e.v.name).join(' and ')+' '+(neglected.length>1?'are':'is')+' not being looked after. Spend time with them, hire a nursemaid or build a Dame\'s Nursery.',5000);
    if(FAM.neglect>=3){for(const e of neglected)e.v.care=55;FAM.neglect=0;addStandings({settlers:-4},'the parish stepping in',{public:true});crier('The parish women have taken in '+FAM.me+'\'s children for a while. Tongues are wagging.')}}else FAM.neglect=0}
function nannyFee(){return svcPrice(3+2*myKids().filter(careAge).length)}
function careUp(e,n,line){e.v.care=clamp((e.v.care??60)+n,0,100);e.v.careToday=(e.v.careToday||0)+n*.5;P.social=Math.min(100,(P.social||0)+5);addStanding('settlers',.2,'care',{witnesses:[e]});if(line)npcSay(e,line,2500)}
/* player childcare actions, added to your children's menu */
{famActs=HH.host("famActs",famActs,"famActs#2");
HH.on("famActs:filter",function(o,e){if(!isKid(e)||!careAge(e))return o;const v=e.v;
  o.push({n:'Feed ('+Math.round(v.care??60)+')',ic:'',fn:()=>{const f=foodInBag();if(!f){toast('feed','You need some food in your bag.',2200);return}takeItem(f.id,1);careUp(e,25,'Yum! Thank you!')}},
    {n:'Play',ic:'',fn:()=>{careUp(e,20,pick(['Again! Again!','You are it!','Chase me!']));P.fun=Math.min(100,(P.fun||0)+12);startAct({name:'Playing with '+v.name,icon:'',dur:4,fill:{fun:3}})}},
    {n:skyDay()<.4?'Tuck in':'Wash up',ic:skyDay()<.4?'':'',fn:()=>careUp(e,15,skyDay()<.4?'Night night.':'Brr, cold water!')});return o},{id:"famActs@v101:5029",owner:"sol",order:5029,stage:"famActs#2",direct:1})}
/* the family panel learns about care and nursemaids */
{const _fh=famHTML;famHTML=function(){const K=myKids().filter(careAge);let h=_fh();if(!K.length)return h;const home=lots.find(l=>l.player&&l.state==='done');const cov=home&&covered('childcare',home.x+(home.W>>1),home.z+(home.D>>1));
  h+=`<h3>Childcare</h3>${K.map(e=>`<div class="nbar"><span>${e.v.name}</span><i><u style="width:${Math.round(e.v.care??60)}%;background:${(e.v.care??60)>60?'#5fd26a':(e.v.care??60)>30?'#e4c94a':'#e2614f'}"></u></i></div>`).join('')}
   <p class="small">Care fades each day. It comes from you (feed, play, tuck in, hug, letters), a spouse at home, a hired nursemaid, older brothers and sisters, and a Dame's Nursery near your house${cov?' (yours is covered)':' (none near your house yet)'}.</p>
   <button class="btn sm${FAM.nanny?' pri':''}" data-nanny="1">${FAM.nanny?'Nursemaid hired · dismiss':'Hire a nursemaid ('+nannyFee()+' coins a day)'}</button>`;return h}}
addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('[data-nanny]');if(!b)return;ev.preventDefault();ev.stopPropagation();chooseCare68()},true);
/* ---------- big families: births ---------- */
function birthChance(b){const[x,z]=[b.cx,b.cz];let c=.045;if(covered('childcare',x,z))c+=.045;if(covered('health',x,z))c+=.015;if((town.mood||50)>65)c+=.01;if((town.fear||0)>40)c*=.5;const n=villagers().length;if(n>140)c*=.3;if(n>200)c=0;return c}
/* children squeeze in: kids under 13 never count against a house's beds, so families can grow to a dozen */
{const _ah=assignHomes;assignHomes=function(){const keep=[];for(const e of villagers()){if((e.v.age??30)<13&&e.v.home)keep.push([e,e.v.home])}_ah();
  for(const[e,h]of keep){if(e.v.home)continue;if(villagers().some(o=>o!==e&&o.v.home===h&&(o.v.age??30)>=13)){e.v.home=h;town.free=Math.max(0,(town.free||0))}}}}
/* the nursery interior is full of little ones in the daytime */
{sceneOf=HH.host("sceneOf",sceneOf,"sceneOf#3");
HH.on("sceneOf:filter",function(sc,T){if(sc.kind!=='nursery'||sc.night)return sc;const p=sc.p;const seats=LAY.nursery.kidSeats;let i=sc.npcs.filter(n=>!n.staff).length;
  for(const e of villagers()){if(i>=seats.length)break;if((e.v.age??30)>=7||sc.npcs.some(n=>n.e===e))continue;const[hx,hz]=homeOf(e);if(!p||Math.hypot(hx-p.cx,hz-p.cz)>(p.t.svc.r||28))continue;const s=seats[i++];sc.npcs.push({e,name:e.v.name,role:'visitor',staff:false,x:s[0],z:s[1],yaw:Math.PI,kid:true,a:Math.random()*6})}return sc},{id:"sceneOf@v101:5045",owner:"sol",order:5045,stage:"sceneOf#3",direct:1})}
let careDay=0;function careTick(){if(!running||!town.hall)return;if(careDay!==dayCount){const f=!careDay;careDay=dayCount;if(!f)careDaily()}}
{const _ss=selfServe;selfServe=function(){if(IN.sc&&IN.sc.L.act==='play'){P.fun=Math.min(100,(P.fun||0)+12);P.social=Math.min(100,(P.social||0)+8);addXP('hospitality',2);say('',['You play peekaboo with the little ones. They shriek with laughter.']);return}return _ss()}}

/* ===================== HARD TIMES: debt, eviction and beggars ===================== */
/* Each household that rents (from the town or from you) weighs what comes in against what goes out.
   High rent, high tithes, no work, or a town chest too empty to pay wages all push a family into debt.
   After a few bad days they are turned out and become beggars who roam the streets asking for alms.
   They recover if they find work, the chest can pay wages and a home is free, faster with an Almshouse.
   Beggars who stay on the streets too long leave town, taking their tithes and their work with them. */
defP('almshouse','Almshouse','Service',3,2,2,{coin:45,upkeep:3,lvl:2,svc:{t:'alms',r:34},job:{k:'almoner',n:1},desc:'Bread, a bed of straw and a kind word for the poor. Beggars nearby recover and find homes far faster.'},[
 bx(0,0,0,2.9,1.2,1.9,K.stone),bx(0,1.2,0,3.1,.12,2.1,K.woodD),bx(0,1.32,0,2.6,.5,1.6,K.straw),bx(0,0,.98,.6,1,.04,K.woodD),bx(-.9,.5,1,.4,.3,.05,K.cream),bx(1,1.85,0,.12,.5,.12,K.wood),bx(1,2.25,0,.4,.1,.1,K.wood)]);
PROP_TYPES.almshouse.parts=PROP_TYPES.almshouse.parts.map(q=>q.slice());Object.assign(JOBNAME,{almoner:'almoner'});Object.assign(JOBACT,{almoner:'Handing out bread to the poor'});
JOBS.almoner={sk:'charisma',min:0,g:'order',pay:5,set:'food'};PROP_KIND.almshouse='almshouse';LAY.almshouse={W:10,D:8,wall:[.7,.68,.62],floor:[.55,.5,.44],furn:[['table',1.5,3],['stool',1.5,4.2],['stool',3,4.2],['table',6,3],['stool',6,4.2],['stool',7.5,4.2],['bed',0.7,6],['bed',8.4,6,0,2],['hearth',5,0.7],['barrel',1,0.8],['shelf',8,0.6]],spots:[[5,2.2]],act:'alms',kidSeats:[[2.2,3.6],[3.4,3.6],[6.6,3.6],[7.6,3.6],[1.6,5.2],[8.2,5.2]]};ACT_LABEL.alms='Help hand out bread';LVL_NAMES.almshouse=['Almshouse','Hospice','Great Almonry'];
{const _r=rebuildSvcCache;rebuildSvcCache=function(){_r();svcCache.alms=services('alms')}}
/* ---------- household money ---------- */
function hardship(l){const R=residentsOf(l);if(!R.length)return{h:0,why:[]};const why=[];let h=0;const adults=R.filter(e=>(e.v.age??30)>=14);const earners=adults.filter(e=>e.v.job&&e.v.job.k!=='student'&&e.v.job.k!=='apprentice').length;
  const renting=l.owner!=='npc';
  if(!earners){h+=2;why.push('nobody in the family has work')}else if(earners>=2){h-=1}
  if(renting&&l.owner==='player'&&l.rentLv==='high'){h+=2;why.push('your rent is too high')}else if(renting&&l.owner==='player'&&l.rentLv==='kind')h-=1;
  if(town.tax===2){h+=1;why.push('the tithes are high')}else if(town.tax===0)h-=.5;
  if(town.coin<30){h+=1.5;why.push('the town chest is empty, so wages go unpaid')}else if(town.coin<100){h+=1;why.push('the town chest is low and wages are late')}
  if(!renting){h-=1}const kids=R.filter(e=>(e.v.age??30)<14).length;if(kids>=5&&earners<2){h+=.5;why.push('many mouths to feed')}
  if(R.some(e=>e.v.bg==='merchant'||e.v.bg==='noble'))h-=2;return{h,why}}
function hardDaily(){const V=villagers();let turned=0;
  for(const l of lots){if(!isHome(l)||l.player)continue;const{h,why}=hardship(l);if(h>1){l.debt=(l.debt||0)+Math.min(1,(h-1)/2)*(.5+Math.random());if(l.debt>=2&&!l.warned){l.warned=1;l.whyDebt=why.slice(0,2);crier('The family in the '+l.name+' '+dirTo(l.x,l.z)+' are falling behind: '+why[0]+'.')}}else{l.debt=Math.max(0,(l.debt||0)-1);if(!l.debt)l.warned=0}
    if((l.debt||0)>=6){const R=residentsOf(l);if(!R.length){l.debt=0;continue}turned++;l.debt=0;l.warned=0;l.vacantUntil=dayCount+2;
      for(const e of R){if(e.v.inside||e.v.sleeping)wake(e);e.v.beggar=dayCount;e.v.home=null;if(e.v.bg!=='noble')e.v.bg='beggar'}
      const who=R[0].v.name;crier(who+'\'s family could not pay and were turned out of the '+l.name+'. They are begging in the streets now.');toast('evict',who+'\'s family could not pay ('+(l.whyDebt||why)[0]+') and were turned out. They are begging in the streets.',5500);
      if(l.owner==='player')addStandings({settlers:-3,originals:-1},'a family thrown out of your house',{public:true});if(l.owner==='npc'){l.owner='town';l.oname=''}}}
  /* beggars: recover, or give up and leave */
  const alms=props.some(p=>p.t.svc&&p.t.svc.t==='alms'&&svcWorks(p));
  for(const e of V){const v=e.v;if(!v.beggar)continue;const days=dayCount-v.beggar;const[hx,hz]=[e.x,e.z];const near=covered('alms',hx,hz)||alms;
    const canHome=town.coin>=60&&town.tax<2&&(town.free||0)>0;let ch=(v.job?.25:.08)+(near?.3:0)+(v.alms||0)*.04;if(!canHome)ch*=.25;
    if(Math.random()<ch){v.beggar=0;v.alms=0;if(v.bg==='beggar')v.bg='peasant';crier(v.name+' found work and a roof again.'+(near?' The almshouse helped.':''));continue}
    if(days>=(near?14:8)&&Math.random()<.25){crier(v.name+' gave up on the town and left to beg elsewhere.');toast('leave',v.name+' left town after too long on the streets.',3500);e.dead=true;continue}
    if(Math.random()<.12&&!near){const keys=Object.keys(town.stock).filter(k=>/bread|berries|wheat|cooked_meat/.test(k)&&town.stock[k]>0);if(keys.length){stockAdd(keys[0],-1);town.lawEvents=town.lawEvents||[];town.lawEvents.push({d:dayCount,t:'A hungry beggar took food from the stockpile.'})}}}
  if(turned)town.anaVer=-1}
/* beggars never get a house until they recover, and an emptied house stays empty for two days */
{const _ah=assignHomes;assignHomes=function(){_ah();for(const e of villagers()){if(e.v.beggar){e.v.home=null;continue}const b=propById(e.v.home);const l=b&&b.lot?lotOf(b.lot):null;if(l&&l.vacantUntil>dayCount)e.v.home=null}}}
/* they roam the market and the hall by day, asking for alms */
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:5087). */ const _cc=civicCase;civicCase=function(e,dt,hr){const v=e.v;if(v.beggar&&hr>=7&&hr<20&&town.hall){const m=nearestSvc('market',e.x,e.z,80)||town.hall;if(!v.bspot||Math.random()<.002)v.bspot=[m.cx+(Math.random()-.5)*14,m.cz+(Math.random()-.5)*14];wander(e,dt,v.bspot[0],v.bspot[1],5,'Begging for alms');return true}return _cc(e,dt,hr)}}
function beggarMood(e){const v=e.v,R=[];if(v.beggar)R.push([-18,'Turned out on the street']);else{const b=propById(v.home);const l=b&&b.lot?lotOf(b.lot):null;if(l&&(l.debt||0)>=2)R.push([-6,'Struggling to pay: '+((l.whyDebt||['money is tight'])[0])])}return R}
/* alms: giving to a beggar helps them get back on their feet */
{const _gc=giveCoin;giveCoin=function(e){const before=law.purse;_gc(e);if(law.purse<before&&e.v.beggar){e.v.alms=(e.v.alms||0)+1}}}
let begT=0;function begTick(dt){if(!running||bmOn||IN.on||inMenu)return;begT-=dt;if(begT>0)return;begT=9;const b=villagers().find(e=>e.v.beggar&&!e.hidden&&Math.hypot(e.x-P.x,e.z-P.z)<4);if(b&&b.v.bkDay!==dayCount){b.v.bkDay=dayCount;npcSay(b,pick(['Spare a coin, kind soul?','Bread for my children, please.','We lost our home. Anything helps.']),3500)}}
let hardDay=0;function hardTick(dt){begTick(dt);if(!running||!town.hall)return;if(hardDay!==dayCount){const f=!hardDay;hardDay=dayCount;if(!f)hardDaily()}}
/* the lot panel shows money trouble; town reputation counts beggars */
{const _ph=propertyHTML;propertyHTML=function(lot){let h=_ph(lot);if((lot.debt||0)>=1&&!lot.player)h=`<p class="note" style="color:#ffb09f">Behind on payments (${Math.round(lot.debt)} of 6). ${(lot.whyDebt||[]).join(', ')}. ${lot.owner==='player'?'Lower your rent to help them.':'Lower the tithes or fill the town chest.'}</p>`+h;return h}}
{const _tp=trepParts;trepParts=function(){const P_=_tp();const n=villagers().filter(e=>e.v.beggar).length;P_.Prosperity=clamp(P_.Prosperity-n*4,0,100);P_.Safety=clamp(P_.Safety-n*1.5,0,100);return P_}}
{const _adv=advisorExtra;advisorExtra=function(){const n=villagers().filter(e=>e.v.beggar).length;const d=lots.filter(l=>(l.debt||0)>=2).length;const a=_adv();if(n)a.unshift(n+' beggar'+(n>1?'s roam':' roams')+' the streets. Lower tithes or rents, keep the town chest above 100 so wages get paid, or build an Almshouse.');if(d)a.unshift(d+' famil'+(d>1?'ies are':'y is')+' falling behind on rent.');return a}}

{HH.on("sceneOf:filter",function(sc,T){if(sc.kind!=='almshouse'||sc.night)return sc;const seats=LAY.almshouse.kidSeats;let i=0;
  for(const e of villagers()){if(i>=seats.length)break;if(!e.v.beggar||sc.npcs.some(n=>n.e===e))continue;const s=seats[i++];sc.npcs.push({e,name:e.v.name,role:'visitor',staff:false,x:s[0],z:s[1],yaw:Math.PI,kid:(e.v.age??30)<13,a:Math.random()*6})}return sc},{id:"sceneOf@v101:5098",owner:"sol",order:5098,stage:"sceneOf#3",direct:1})}
{const _ss=selfServe;selfServe=function(){if(IN.sc&&IN.sc.L.act==='alms'){if(!payFor('bread',1)&&!isCreative()){say('',['You have no bread to give. Bring some, or buy a loaf at the store.']);return}addStandings({settlers:1},'feeding the poor',{public:true});for(const n of IN.sc.npcs)if(n.e&&n.e.v.beggar)n.e.v.alms=(n.e.v.alms||0)+1;say('',['You hand out bread. Grateful faces all round.'])} else return _ss()}}

/* ===================== YOUR OWN HARD TIMES: rent, dues, debt, the bailiff and begging ===================== */
/* You can rent a house from the town instead of buying it. Every morning your dues are taken from your purse:
   rent on houses you rent, and the hearth tax on houses you own. What you cannot pay becomes debt, and the
   moneylender adds a tenth each day. After three unpaid mornings the bailiff comes: first he turns you out of a
   rented house, then he seizes and sells a house you own. With no houses left and debt still owing, you are ruined
   and become a beggar. Work, theft or worse will get you back on your feet. */
const POV={debt:0,late:0,beggar:0,dues:0,begged:{}};
function leaseRate(l){return Math.max(2,Math.round(housePrice(l)/30))}
function hearthTax(l){const d=BP_DEF[l.plan]||{};return Math.max(1,Math.round((1+(d.lvl||0))*[.5,1,1.5][town.tax??1]*(l.player?1:.6)))}
function myDues(){let n=0;const L=[];for(const l of lots){if(l.state!=='done')continue;if(l.lease&&l.player){const r=leaseRate(l);n+=r;L.push(l.name+' rent '+r)}else if(l.owner==='player'&&isHome(l)){const t=hearthTax(l);n+=t;L.push(l.name+' hearth tax '+t)}}return{n,L}}
function hasHome(){return lots.some(l=>l.player&&l.state==='done')}
function povDaily(){if(isCreative())return;const{n}=myDues();POV.dues=n;const owe=POV.debt+n;
  if(owe<=0){POV.late=0;povRecover();return}
  const paid=Math.min(law.purse,owe);law.purse-=paid;town.coin+=paid;ledger('dues',paid);POV.debt=owe-paid;
  if(POV.debt<=0){POV.debt=0;POV.late=0;if(n)toast('dues','You paid '+paid+' coins in rent and hearth tax.',2800);povRecover();return}
  POV.late++;POV.debt=Math.ceil(POV.debt*1.1);
  if(POV.late===1)toast('debt','You could not pay your dues. You owe '+POV.debt+' coins, and the moneylender adds a tenth each day.',5000);
  else if(POV.late===2){toast('debt','Last warning: the bailiff comes tomorrow for the '+POV.debt+' coins you owe.',5500);crier('The bailiff has been asking after '+FAM.me+'.')}
  else bailiff()}
function bailiff(){const leased=lots.find(l=>l.lease&&l.player);if(leased){giveBackHome(leased);leased.lease=false;leased.owner='town';POV.late=1;toast('bailiff','The bailiff turned you out of the '+leased.name+' for unpaid rent. You still owe '+POV.debt+'.',5500);crier('The bailiff turned '+FAM.me+' out of the '+leased.name+'.');addStandings({settlers:-2},'being evicted',{public:true});return}
  const own=lots.filter(l=>l.owner==='player'&&isHome(l)).sort((a,b)=>housePrice(a)-housePrice(b))[0];
  if(own){const v=Math.round(housePrice(own)*.7);if(own.player)giveBackHome(own);own.owner='town';own.use='';const left=v-POV.debt;POV.debt=Math.max(0,-left);if(left>0)townPays(left,'housesale');POV.late=POV.debt?1:0;
    toast('bailiff','The bailiff seized and sold the '+own.name+' for '+v+' coins'+(POV.debt?'. You still owe '+POV.debt+'.':'. Your debts are cleared'+(left>0?' and '+left+' coins came back to you.':'.')),6000);crier('The bailiff seized the '+own.name+' from '+FAM.me+'.');addStandings({settlers:-2},'losing a house to debt',{public:true});return}
  ruin()}
function ruin(){if(POV.beggar)return;POV.beggar=dayCount;POV.debt=0;POV.late=0;FAM.nanny=false;addStandings({settlers:-5},'falling into ruin',{public:true});sfx.hurt&&0;
  toast('ruin','You have lost everything. You are a beggar now. Folk look at you differently, only the humblest work will take you, and the debt is written off. Work, beg, steal... or worse. It is up to you.',8000);crier(FAM.me+' has fallen into ruin and begs in the streets.')}
function povRecover(){if(POV.beggar&&hasHome()&&POV.debt<=0&&law.purse>=20){POV.beggar=0;addStandings({settlers:2},'getting back on your feet',{public:true});toast('recover','You have a roof and coin in your purse again. You are no longer a beggar.',5000);crier(FAM.me+' is back on their feet.')}}
/* being a beggar changes how the world treats you */
{const _at=attitude;attitude=function(e){return _at(e)-(POV.beggar?20:0)-(POV.debt>30?6:0)}}
{const _h=hireCheck;hireCheck=function(role,key){const r=_h(role,key);if(r.ok&&POV.beggar&&JOBS[role]&&JOBS[role].min>0)return{ok:false,why:'I will not have a beggar behind my counter. Do the humble work first: water, rubbish, digging, the market.'};return r}}
{const _pr=propose;propose=function(e){if(POV.beggar){npcSay(e,'Marry a beggar? Get a roof over your head first.',3200);return}return _pr(e)}}
/* begging: a Work social while you are a beggar */
SOC.beg={cat:'Work',n:'Beg for alms',ic:'',req:e=>!!POV.beggar,run:e=>{const v=e.v;if(POV.begged[v.name]===dayCount)return{ok:0,say:'I gave you something already today.'};POV.begged[v.name]=dayCount;
  const ch=clamp(.3+(hasT(e,'kind')?.3:0)+(hasT(e,'pious')?.2:0)-(hasT(e,'greedy')?.3:0)+skill('charisma')*.03+friendOf(e)/80,.05,.9);addXP('charisma',1);
  if(Math.random()<ch){const c=townPays(1+((Math.random()*4)|0),'alms');return{ok:1,say:pick(['Here. God keep you.','Take this, poor soul.','It is not much, but it is yours.'])+' (+'+c+')'}}return{ok:0,say:pick(['Away with you.','I have nothing to spare.','Get a job.'])}}};
/* renting a house from the town */
{const _ph=propertyHTML;propertyHTML=function(lot){if(!isHome(lot))return _ph(lot);ensureOwner(lot);
  if(lot.lease&&lot.player)return`<h3>Property</h3><p>You rent this house from the town for <b>${leaseRate(lot)} coins a day</b>. It works as a safe house.${POV.debt?' You owe '+POV.debt+'.':''}</p><button class="btn" data-prop="unlease">Stop renting it</button>`;
  let h=_ph(lot);if(lot.owner==='town'&&!residentsOf(lot).length)h+=`<button class="btn" data-prop="lease">Rent it as your home (${leaseRate(lot)} coins a day)</button>`;return h}}
{const _pa=propertyAct;propertyAct=function(lot,a){if(a==='lease'){if(FAM.age<14){toast('young','You are too young to rent a house.',2500);return}if(!isCreative()&&law.purse<leaseRate(lot)){toast('lease','You need at least one day of rent ('+leaseRate(lot)+' coins).',2600);return}
    makePlayerHome(lot);lot.owner='town';lot.use='lease';lot.lease=true;toast('lease','You rent the '+lot.name+' for '+leaseRate(lot)+' coins a day, paid each morning.',4000);povRecover();return}
  if(a==='unlease'){giveBackHome(lot);lot.lease=false;lot.owner='town';toast('lease','You gave the '+lot.name+' back to the town.',2600);return}return _pa(lot,a)}}
/* the needs panel shows your dues and debt, with a button to pay */
{const _sk=skillsHTML;skillsHTML=function(){const d=myDues();return _sk()+`<h3>Dues and debt</h3><p>${d.n?'Each morning you pay '+d.n+' coins: '+d.L.join(', ')+'.':'You pay no dues right now.'}${POV.debt?' <b style="color:#ff9b85">You owe '+POV.debt+' coins.</b> Missed mornings: '+POV.late+' of 3.':''}${POV.beggar?' <b style="color:#ff9b85">You are a beggar.</b> Get a roof (buy or rent a house), clear your debt and hold 20 coins to recover.':''}</p>${POV.debt?'<button class="btn sm" data-paydebt="1">Pay what I can now</button>':''}`}}
addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('[data-paydebt]');if(!b)return;ev.preventDefault();ev.stopPropagation();const p=Math.min(law.purse,POV.debt);law.purse-=p;town.coin+=p;ledger('dues',p);POV.debt-=p;if(!POV.debt)POV.late=0;toast('debt',POV.debt?'You paid '+p+'. You still owe '+POV.debt+'.':'Your debts are paid.',3000);b.remove()},true);
{const _hh=honorHUD;honorHUD=function(dt){_hh(dt);try{const bar=$('#honorbar');if(!bar)return;let s=bar.querySelector('[data-povmark104]');const need=POV.beggar?'Beggar':((POV.debt>0&&POV.late>=2)?'In debt':'');if(!need){if(s)s.remove();return}if(!s){s=document.createElement('span');s.setAttribute('data-povmark104','1');s.style.cssText='display:block;font:600 11px/1.2 Georgia,serif;letter-spacing:.04em;margin-top:.12rem;text-align:left;pointer-events:none';bar.appendChild(s)}s.textContent=need;s.style.color=POV.beggar?'#ff9b85':'#ffb09f'}catch(_){}}}
let povDay=0;function povTick(){if(!running||!town.hall)return;if(povDay!==dayCount){const f=!povDay;povDay=dayCount;if(!f)povDaily()}}
function povSave(){return Object.assign({},POV)}
function povLoad(d){Object.assign(POV,{debt:0,late:0,beggar:0,dues:0,begged:{}},d||{})}


defP('body','Body','Hidden',1,2,1,{block:false,desc:'Someone lies here, waiting for burial.'},[bx(0,0,0,.6,.22,1.7,[.32,.26,.22]),bx(0,.1,-.7,.28,.25,.28,[.75,.6,.5]),bx(0,.24,.2,.5,.08,.9,[.25,.22,.2])]);PROP_TYPES.body.parts=PROP_TYPES.body.parts.map(q=>q.slice());const isChild=e=>(e.v.age??30)<14;function noKids(e){if(e?.v&&(e.v.age??30)<18){toast('kid','You cannot hurt a child.',2200);return true}/* Esmaru 1.2: children can never be hurt by the player, armed or not (Jessie) */if(e?._armedHarm112)return false;/* v109 codex: the Dark Path protects all under-18s, including legacy melee paths. */if(isChild(e)||treeActive109()&&(!Number.isFinite(e.v.age)||e.v.age<18)){toast('kid','You cannot hurt a child.',2200);return true}return false}
{const _p=punch;punch=function(e){if(noKids(e))return;if(e.hp===undefined)e.hp=e.def.hp||20;e.hp-=4+skill('strength')*.5;e.hurt=.3;e.v.lastPlayer=dayCount;if(e.hp<=0){murder(e);return}if(!e.v.struck){e.v.struck=1;_p(e);return}npcSay(e,pick(['Stop! Please!','Help me!']),2000);sfx.hit&&sfx.hit()}}
{const _s=strike;strike=function(e){if(cbWeapon())e._armedHarm112=true;if(noKids(e))return;e.v.lastPlayer=dayCount;return _s(e)}}
{const _a=attack;attack=function(e){if(e&&e.type==='villager'&&!e.dead&&weapon()&&mode!=='calm'){strike(e);return}return _a(e)}}
{const _m=murder;murder=function(e){if(noKids(e))return;const v=e.v;const x=e.x,z=e.z,y=e.y;const H=householdOf(e).filter(o=>o!==e);const seen=witnessesAt(x,z).filter(o=>o!==e).length>0;_m(e);deathAftermath(e,{x,y,z,murdered:true,seen,H})}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:5158). */ const _vd=villagerDies;villagerDies=function(e){const H=householdOf(e).filter(o=>o!==e);const r=_vd(e);deathAftermath(e,{x:e.x,y:e.y,z:e.z,murdered:false,H});return r}}
function deathAftermath(e,o){const v=e.v;town.deadNames=(town.deadNames||[]).concat([v.name]).slice(-200);const dc=props.some(p=>p.t.svc&&p.t.svc.t==='deathcare');if(o.murdered||!dc){const g=Math.floor(groundY(Math.floor(o.x),Math.floor(o.z)));try{const b=addProp('body',Math.floor(o.x),g+1,Math.floor(o.z),(Math.random()*4)|0,{victim:v.name,bornDay:dayCount,dayDied:dayCount,murdered:!!o.murdered,unseen:o.murdered&&!o.seen,byPlayer:!!o.murdered,lastPlayer:v.lastPlayer===dayCount,found:!o.murdered||o.seen});}catch(_){}}
if(o.murdered){for(const k of o.H){k.v.grief=dayCount;if(o.seen){law.rel[k.v.name]=(law.rel[k.v.name]||0)-40}}
if(o.seen)for(const f of villagers())if((law.rel[f.v.name]||0)>0&&Math.random()<.5)law.rel[f.v.name]-=15}
if(FAM.partner===v.name){FAM.partner='';toast('widow','Your spouse '+v.name+' is dead.',4000)}
const adults=o.H.filter(k=>!isChild(k));for(const k of o.H)if(isChild(k)&&!adults.length){k.v.orphan=dayCount;crier(k.v.name+' has been left an orphan.')}}
const bodies=()=>props.filter(q=>q.tid==='body');let bodyT=0;function bodyTick(dt){bodyT-=dt;if(bodyT>0)return;bodyT=3;const B=bodies();if(!B.length)return;for(const p of B){if(!p.found&&villagers().some(e=>!e.hidden&&Math.hypot(e.x-p.cx,e.z-p.cz)<6))bodyFound(p)}
const yards=props.filter(q=>q.t.svc&&q.t.svc.t==='deathcare'&&svcWorks(q)&&staffOf(q).length);if(!yards.length)return;town.hearseT=(town.hearseT||0)-3;if(town.hearseT>0)return;town.hearseT=40;const p=B.filter(q=>q.found).sort((a,b)=>(a.dayDied||0)-(b.dayDied||0))[0];if(!p)return;const y=yards.sort((a,b)=>Math.hypot(a.cx-p.cx,a.cz-p.cz)-Math.hypot(b.cx-p.cx,b.cz-p.cz))[0];const a=nearestNode(y.cx,y.cz,14),bn=nearestNode(p.cx,p.cz,14);if(a&&bn&&a!==bn)spawnRig('cart',a,bn,{cargo:'goods',hearse:true,coat:[.12,.1,.1]});collectBody(p,'the sexton')}
function collectBody(p,who){removeProp(p,false);if(!(town.burials||[]).includes(p.victim))town.burials=(town.burials||[]).concat([p.victim]).slice(-8);if(who)crier(who.charAt(0).toUpperCase()+who.slice(1)+' carried '+p.victim+' to the churchyard.')}
function bodyDaily(){for(const p of bodies()){const age=dayCount-(p.dayDied||dayCount);if(age<2)continue;town.fear=Math.min(100,(town.fear||0)+2);for(const e of villagers())if(Math.hypot(e.x-p.cx,e.z-p.cz)<15&&Math.random()<.12&&!(e.v.sick>0)){e.v.sick=3}}}
function bodyMood(e){const[hx,hz]=homeOf(e);return bodies().some(p=>p.found&&Math.hypot(hx-p.cx,hz-p.cz)<12)?[[-8,'A body lies unburied nearby']]:[]}
function dcWorker(){return law.dcDay===dayCount||(law.dcShifts||0)>=1}
function nearBody(){let best=null,bd=2.6;for(const p of bodies()){const d=Math.hypot(p.cx-P.x,p.cz-P.z);if(d<bd){bd=d;best=p}}return best}
function bodyActs(p){const o=[];o.name='The body of '+p.victim;o.icon='';if(dcWorker())o.push({n:'Wrap and carry to the churchyard',ic:'',fn:()=>startAct({name:'Wrapping the body of '+p.victim,icon:'',dur:5,end:()=>playerCollect(p)})});else o.push({n:'Collect it (needs death care work)',ic:'',fn:()=>toast('dc','Work a shift at the churchyard first. Then the sexton lets you fetch the dead.',3500)});if(!p.found)o.push({n:'Report it to the watch',ic:'',fn:()=>{bodyFound(p);addStandings({settlers:1,crown:1},'reporting a death',{public:true})}});o.push({n:'Search the body',ic:'',fn:()=>{if(p.searched){toast('dc','Already searched.',1500);return}p.searched=1;const c=townPays(2+((Math.random()*8)|0),'stolen');toast('loot','You find '+c+' coins on the body.',2500);crime('theft',p.cx,p.cz,null)}});return o}
function playerCollect(p){const covered_=p.byPlayer&&!p.found;const handled=p.byPlayer&&p.found;removeProp(p,false);if(!(town.burials||[]).includes(p.victim))town.burials=(town.burials||[]).concat([p.victim]).slice(-8);townPays(6,'wages');addXP('strength',4);if(covered_){town.fear=Math.min(100,(town.fear||0)+4);crier(p.victim+' has gone missing. Some say they ran off to the mainland.');toast('cover','Nobody ever saw the body. As far as the town knows, '+p.victim+' simply went missing.',5500);return}
if(handled&&Math.random()<.7){town.suspect=(town.suspect||[]).filter(s=>s.n!==p.victim);toast('cover','You prepared the body yourself. Nothing on it points to you any more.',4500)}
else toast('dc','You carried '+p.victim+' to the churchyard. The sexton pays you 6 coins.',3000)}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:5175). */ const _af=actionsFor;actionsFor=function(){const b=(!tgtEnt||tgtEnt.dead)?nearBody():null;if(b&&!bmOn&&!IN.on)return bodyActs(b);return _af()}}
{const _mf=mgFinish;mgFinish=function(quit){if(!quit&&MG.on&&MG.role==='sexton'){law.dcDay=dayCount;law.dcShifts=(law.dcShifts||0)+1}return _mf(quit)}}
function orphanDaily(){for(const e of villagers()){const v=e.v;if(!v.orphan)continue;if(!isChild(e)){v.orphan=0;continue}
if(Math.random()<.3){const fam=lots.filter(l=>isHome(l)&&!l.player&&residentsOf(l).some(r=>(r.v.age??30)>=18)&&(l.debt||0)<2);if(fam.length){const l=pick(fam);const a=props.find(p=>p.tid==='household'&&p.lot===l.id);if(a){v.home=a.id;v.orphan=0;crier(v.name+' was taken in by the family in the '+l.name+'.');continue}}}
v.care=Math.max(v.care??40,covered('alms',e.x,e.z)||covered('childcare',e.x,e.z)?55:20)}}
function orphanMood(e){return e.v.orphan?[[-12,'Orphaned']]:e.v.grief&&dayCount-e.v.grief<=4?[[-12,'Grieving a death in the family']]:[]}
SOC.adopt={cat:'Family',n:'Adopt this child',ic:'',req:e=>!!e.v.orphan&&hasHome()&&FAM.age>=18&&!POV.beggar,run:e=>{const v=e.v;v.orphan=0;v.kin='child';v.parent=FAM.me;FAM.kids.push(v.name);v.care=70;const pe=partnerEnt();if(pe)v.home=pe.v.home;addStandings({settlers:4,originals:2},'adopting an orphan',{public:true});crier(FAM.me+' has adopted '+v.name+'.');return{ok:1,say:'You mean... I can live with you? Thank you!'}}};function suspicionDaily(){const S=town.suspect||[];if(!S.length)return;const keep=[];for(const s of S){if(dayCount-s.d>6)continue;const lawN=lawmen().length;if(Math.random()<.18+lawN*.05){town.bounty=(town.bounty||0)+90;law.wanted=lawN?45:0;addStandings({settlers:-12,crown:-8,originals:-6},'being named for the death of '+s.n,{public:true});addRenown(-6);town.unsolved=Math.max(0,(town.unsolved||0)-1);crier('The watch names '+FAM.me+' as the killer of '+s.n+'. A reward of '+Math.round(town.bounty)+' coins is posted.');toast('suspect','Someone remembered seeing you with '+s.n+' that day. The watch names you as the killer. Bounty: '+Math.round(town.bounty)+'.',6000)}else keep.push(s)}town.suspect=keep}
{const _iv=initVillager;initVillager=function(e,saved){_iv(e,saved);if(saved&&saved.name)return;const used=new Set(villagers().filter(o=>o!==e).map(o=>o.v.name).concat(town.deadNames||[]));if(!used.has(e.v.name))return;const free=NAMES.filter(n=>!used.has(n));if(free.length){e.v.name=pick(free);return}const PL=['of Ashby','of the Ford','Miller','Fletcher','of Wren Hollow','Thatcher','Cooper','of Saltmere','Smith','Weaver'];for(let k=0;k<30;k++){const n=pick(NAMES)+' '+pick(PL);if(!used.has(n)){e.v.name=n;return}}}}
let deadDay=0;function deathTick(dt){if(!running||!town.hall)return;bodyTick(dt||.016);if(deadDay!==dayCount){const f=!deadDay;deadDay=dayCount;if(!f){orphanDaily();suspicionDaily();bodyDaily()}}}
function deathSave(){return{dead:town.deadNames||[],sus:town.suspect||[],dcs:law.dcShifts||0,bodies:bodies().map(p=>[p.x,p.y,p.z,p.rot,p.victim,p.dayDied,p.murdered,p.unseen,p.byPlayer,p.lastPlayer,p.found])}}
function deathLoad(d){d=d||{};town.deadNames=d.dead||[];town.suspect=d.sus||[];law.dcShifts=d.dcs||0;for(const p of props.filter(q=>q.tid==='body'))removeProp(p,false);for(const b of d.bodies||[]){try{addProp('body',b[0],b[1],b[2],b[3],{victim:b[4],dayDied:b[5],murdered:b[6],unseen:b[7],byPlayer:b[8],lastPlayer:b[9],found:b[10]})}catch(_){}}}

/* ===================== ROAD TOOL, CITIES: SKYLINES STYLE ===================== */
/* What the Cities: Skylines road tool shows while you draw:
   a blue see-through ribbon the full width of the road with rounded ends and a dashed centre line,
   a small circle at the cursor inside a large snapping circle, green angle arcs with the angle in degrees
   where the new road meets existing ones, the length in units along the road, the construction cost by the cursor,
   dashed construction lines for curves, and dashed blue guidelines that extend dead ends straight on and square
   off from them so roads line up. Long roads are split into segments with nodes, like the Max Segment Length. */
const ROAD_SEG_MAX=16;
const RG={guide:null,labels:[]};
/* guidelines: straight on from dead ends and from the start node, and square to them */
function roadGuides(){const G=[];const dirsAt=n=>nodeDirs(n);
  for(const n of net.nodes){const D=dirsAt(n);if(D.length!==1)continue;const d=D[0];const l=Math.hypot(d[0],d[1])||1;const ux=-d[0]/l,uz=-d[1]/l;G.push({o:[n.x,n.z],u:[ux,uz]},{o:[n.x,n.z],u:[-uz,ux]},{o:[n.x,n.z],u:[uz,-ux]})}
  if(RD.a){const sn=snapPoint(RD.a);if(sn.node){for(const d of dirsAt(sn.node)){const l=Math.hypot(d[0],d[1])||1;const ux=d[0]/l,uz=d[1]/l;G.push({o:[sn.node.x,sn.node.z],u:[-ux,-uz]},{o:[sn.node.x,sn.node.z],u:[-uz,ux]},{o:[sn.node.x,sn.node.z],u:[uz,-ux]})}}}
  return G}
function guideSnap(p){let best=null,bd=1.3;for(const g of roadGuides()){const vx=p[0]-g.o[0],vz=p[1]-g.o[1];const t=vx*g.u[0]+vz*g.u[1];if(t<2||t>60)continue;const q=[g.o[0]+g.u[0]*t,g.o[1]+g.u[1]*t];const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best={p:q,g,t}}}return best}
/* the end point now also snaps to guidelines and to whole units of length */
{const _ep=endPoint;endPoint=function(){RG.guide=null;if(!RD.a||!RD.cur)return null;const sn=snapPoint(cellC(RD.cur));if(sn.node||sn.seg)return sn.p;
  let e=_ep();if(!e)return e;if(RD.snap!==false){const gs=guideSnap(e);if(gs){RG.guide=gs;e=gs.p}else if(!RD.ctrl){const dx=e[0]-RD.a[0],dz=e[1]-RD.a[1],L=Math.hypot(dx,dz);if(L>1){const R=Math.round(L);e=[RD.a[0]+dx/L*R,RD.a[1]+dz/L*R]}}}return e}}
/* green angle arcs where the new road meets roads already there */
function angleArcs(a,at,dNew,col){const sn=snapPoint(at);let dirs=[];if(sn.node)dirs=nodeDirs(sn.node);else if(sn.seg){const[x,y,z]=segEnds(sn.seg);const d=bezD(x,y,z,sn.t);dirs=[d,[-d[0],-d[1]]]}if(!dirs.length)return[];const out=[];const y0=surfAt(at[0],at[1])+.28;
  const an=Math.atan2(dNew[1],dNew[0]);for(const d of dirs){const ad=Math.atan2(d[1],d[0]);let diff=an-ad;while(diff>Math.PI)diff-=6.2832;while(diff<-Math.PI)diff+=6.2832;const deg=Math.abs(diff)*180/Math.PI;const ok=deg>=30;const c=ok?[.45,.95,.4,.85]:[1,.4,.35,.9];const R=2.2;const N=Math.max(4,Math.ceil(Math.abs(diff)*8));
    for(let k=0;k<N;k++){const t0=ad+diff*k/N,t1=ad+diff*(k+1)/N;const w=.13;const p=(t,r)=>[at[0]+Math.cos(t)*r,y0,at[1]+Math.sin(t)*r];const A=p(t0,R-w),B=p(t0,R+w),C=p(t1,R+w),D=p(t1,R-w);a.push(...A,...c,...B,...c,...C,...c,...A,...c,...C,...c,...D,...c)}
    const mid=ad+diff/2;out.push({x:at[0]+Math.cos(mid)*(R+.9),y:y0,z:at[1]+Math.sin(mid)*(R+.9),t:deg.toFixed(1)+'°',ok})}return out}
function dashLine(a,p,q,y,col,w){const L=Math.hypot(q[0]-p[0],q[1]-p[1]);const n=Math.max(1,Math.floor(L/1.2));const ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,nx=-uz*w,nz=ux*w;
  for(let k=0;k<n;k+=1){if(k%2)continue;const s0=k*1.2,s1=Math.min(L,s0+.8);const A=[p[0]+ux*s0,p[1]+uz*s0],B=[p[0]+ux*s1,p[1]+uz*s1];a.push(A[0]+nx,y,A[1]+nz,...col,B[0]+nx,y,B[1]+nz,...col,B[0]-nx,y,B[1]-nz,...col,A[0]+nx,y,A[1]+nz,...col,B[0]-nx,y,B[1]-nz,...col,A[0]-nx,y,A[1]-nz,...col)}}
{const _dr=drawRoadTool;drawRoadTool=function(a){RG.labels=[];if(!(bmOn&&bm.tool==='road'))return;if(RD.pend||(bm.op&&bm.op.doz)||bm.sub==='upgrade'){_dr(a);return}
  const blue=[.35,.72,1,.75],soft=[.3,.62,1,.32];const cur=RD.cur||bm.hover;const T=RT[RD.type];
  const e=endPoint();
  if(RD.a&&e){const ck=roadCheck(RD.a,RD.ctrl,e,RD.type);const bad=ck.rule||ck.lots||ck.water>1||(!isCreative()&&town.coin<ck.cost);const fill=bad?[1,.4,.35,.42]:[.3,.65,1,.42];
    ribbonQ(a,RD.a,RD.ctrl,e,T.w,fill,.14);const yA=surfAt(RD.a[0],RD.a[1])+.15,yE=surfAt(e[0],e[1])+.15;discQ(a,RD.a[0],yA,RD.a[1],T.w/2,fill);discQ(a,e[0],yE,e[1],T.w/2,fill);
    const L=curveLen(RD.a,RD.ctrl,e);const n=Math.max(2,Math.ceil(L*1.5));for(let k=0;k<n;k+=2){const p=bez(RD.a,RD.ctrl,e,k/n),q=bez(RD.a,RD.ctrl,e,Math.min(1,(k+1)/n));const y=surfAt(p[0],p[1])+.22;const d=[q[0]-p[0],q[1]-p[1]];const dl=Math.hypot(...d)||1;const nx=-d[1]/dl*.08,nz=d[0]/dl*.08;
      a.push(p[0]+nx,y,p[1]+nz,...blue,q[0]+nx,y,q[1]+nz,...blue,q[0]-nx,y,q[1]-nz,...blue,p[0]+nx,y,p[1]+nz,...blue,q[0]-nx,y,q[1]-nz,...blue,p[0]-nx,y,p[1]-nz,...blue)}
    if(RD.ctrl){const y=surfAt(RD.ctrl[0],RD.ctrl[1])+.25;dashLine(a,RD.a,RD.ctrl,y,[.7,.85,1,.7],.05);dashLine(a,RD.ctrl,e,y,[.7,.85,1,.7],.05);ringQ(a,RD.ctrl[0],y,RD.ctrl[1],.6,[.85,.92,1,.8],.12)}
    /* where the road will get nodes: crossings and the segment splits */
    const hits=segIntersections(RD.a,RD.ctrl,e,new Set());for(const h of hits){const y=surfAt(h.pt[0],h.pt[1])+.26;ringQ(a,h.pt[0],y,h.pt[1],T.w/2+.3,[1,1,1,.55],.1)}
    const pieces=Math.ceil(L/ROAD_SEG_MAX);for(let k=1;k<pieces;k++){const q=bez(RD.a,RD.ctrl,e,k/pieces);ringQ(a,q[0],surfAt(q[0],q[1])+.26,q[1],.55,[.85,.95,1,.6],.09)}
    /* angles at both ends */
    const dS=bezD(RD.a,RD.ctrl,e,0),dE=bezD(RD.a,RD.ctrl,e,1);RG.labels.push(...angleArcs(a,RD.a,dS),...angleArcs(a,e,[-dE[0],-dE[1]]));
    const mid=bez(RD.a,RD.ctrl,e,.5);RG.labels.push({x:mid[0],y:surfAt(mid[0],mid[1])+.6,z:mid[1],t:Math.round(L)+'u',k:'len'});
    RG.labels.push({x:e[0],y:yE+.4,z:e[1],t:(ck.rule||(bad&&ck.lots?'Obstructed by a building':bad&&ck.water>1?'Cannot cross water':bad?'Not enough coins':'Construction cost: '+(isCreative()?0:ck.cost))),k:bad?'bad':'cost'})}
  /* guideline and its band */
  if(RG.guide){const g=RG.guide.g;const y=surfAt(g.o[0],g.o[1])+.2;const far=[g.o[0]+g.u[0]*Math.max(RG.guide.t+12,30),g.o[1]+g.u[1]*Math.max(RG.guide.t+12,30)];dashLine(a,g.o,far,y,[.4,.75,1,.85],.07);
    const w=T.w/2,nx=-g.u[1]*w,nz=g.u[0]*w;const A=g.o,B=far;const c=[.3,.6,1,.16];a.push(A[0]+nx,y-.02,A[1]+nz,...c,B[0]+nx,y-.02,B[1]+nz,...c,B[0]-nx,y-.02,B[1]-nz,...c,A[0]+nx,y-.02,A[1]+nz,...c,B[0]-nx,y-.02,B[1]-nz,...c,A[0]-nx,y-.02,A[1]-nz,...c)}
  /* the cursor: a small node circle inside a big snapping circle */
  const at=e||(cur?snapPoint(cellC(cur)).p:null);if(at){const y=surfAt(at[0],at[1])+.2;discQ(a,at[0],y,at[1],Math.max(.5,T.w/2*.7),[.3,.65,1,.55]);ringQ(a,at[0],y,at[1],Math.max(.5,T.w/2*.7),blue,.08);discQ(a,at[0],y-.01,at[1],T.w+3,soft);ringQ(a,at[0],y,at[1],T.w+3,[.35,.72,1,.6],.08)}
  if(RD.a){const y=surfAt(RD.a[0],RD.a[1])+.2;ringQ(a,RD.a[0],y,RD.a[1],T.w/2+.2,blue,.1)}}}
/* the floating labels: angles, length in units and construction cost */
let rlEl=null;function roadLabels(){if(!rlEl){rlEl=document.createElement('div');rlEl.id='roadLabels';$('#tv').appendChild(rlEl)}
  if(!(bmOn&&bm.tool==='road')||!RG.labels.length){if(rlEl.innerHTML)rlEl.innerHTML='';return}
  let h='';for(const l of RG.labels){const s=toScreen(l.x,l.y,l.z);if(!s)continue;h+=`<div class="rl ${l.k||''}${l.ok===false?' bad':''}" style="left:${s[0]|0}px;top:${s[1]|0}px">${l.t}</div>`}rlEl.innerHTML=h}
/* long roads are split into segments with nodes (Max Segment Length) */
{const _ar=addRoad;addRoad=function(A,C,Bp,type){const before=new Set(net.segs.map(s=>s.id));const r=_ar(A,C,Bp,type);
  const Q=net.segs.filter(s=>!before.has(s.id));let guard=0;while(Q.length&&guard++<200){const s=Q.pop();const[a,c,b]=segEnds(s);const L=curveLen(a,c,b);if(L<=ROAD_SEG_MAX)continue;splitSeg(s,.5);Q.push(s,net.segs[net.segs.length-1])}
  if(Q.length===0)net.ver++;return r}}

/* ===================== GROUND WORKS: the land shapes itself around roads and buildings ===================== */
/* Like Cities: Skylines, a road is laid on graded ground: the blocks under it are cut or filled to a smooth
   profile, the shoulders are blended back into the hillside, and trees standing on the road are felled.
   Buildings work the same way: the ground under them becomes a level pad and the land around it slopes
   gently up or down to meet it, so you never need perfectly flat land and nothing sits in a hole or on a cliff. */
const GRD={h:new Map(),all:0};
const GRD_OK=new Set([GRASS,DIRT,SAND,STONE]);
/* a column the works may reshape: natural ground with nothing built on it */
function grdEditable(x,z){if(x<2||z<2||x>=SX-2||z>=SZ-2)return false;{const g0=groundY(x,z);if(g0>=0&&g0+1<SY&&world[IDX(x,g0+1,z)]===WATER)return false}const i=x+z*SX;if(lotAt[i]>0)return false;const g=groundY(x,z);if(g<1)return false;
  const top=world[IDX(x,g,z)];if(!GRD_OK.has(top))return false;
  for(let y=g+1;y<Math.min(SY,g+12);y++){const b=world[IDX(x,y,z)];if(!b)continue;if(b===WATER||b===LEAVES||b===BID.bush)continue;return false}
  for(let y=g+1;y<=g+3;y++)if(pcell.has(IDX(x,y,z)))return false;return true}
/* set one column so its top block is at height h, filling with earth or cutting it away */
function grdSetCol(x,z,h,keepTop){const i=x+z*SX;const g=groundY(x,z);if(g<0)return false;h=clamp(Math.round(h),2,SY-6);
  const was=world[IDX(x,g,z)];const top=keepTop?(was===SAND?SAND:was===STONE&&h<=g?STONE:GRASS):GRASS;let ch=false;
  if(h>g){if(was===GRASS){setBlock(x,g,z,DIRT);ch=true}for(let y=g+1;y<=h;y++){if(setBlock(x,y,z,y===h?top:DIRT))ch=true}}
  else if(h<g){for(let y=g;y>h;y--){if(setBlock(x,y,z,y<=SEA?WATER:AIR))ch=true}if(setBlock(x,h,z,top))ch=true}
  else if(world[IDX(x,g,z)]!==top&&world[IDX(x,g,z)]===DIRT){setBlock(x,g,z,top);ch=true}
  for(let y=h+1;y<Math.min(SY,h+4);y++){const b=world[IDX(x,y,z)];if(b===WATER&&y>SEA)setBlock(x,y,z,AIR);else if(b===BID.bush&&!saplingCellSet.has(IDX(x,y,z)))setBlock(x,y,z,AIR)}
  terrainHeights[i]=h;GRD.h.set(i,h);return ch}
/* fell a whole tree: trunk, crown blocks and its entry in the forest list */
function grdFellTree(k){const tr=treeCanopies[k];const tx=Math.floor(tr.x),tz=Math.floor(tr.z);
  for(let y=Math.max(1,tr.y+1);y<=Math.min(SY-1,tr.y+tr.h+4);y++)for(let z=tz-2;z<=tz+2;z++)for(let x=tx-2;x<=tx+2;x++){if(!inB(x,y,z))continue;const b=get(x,y,z);
    if(b===LOG&&x===tx&&z===tz)setBlock(x,y,z,AIR);else if(b===LEAVES&&!treeCanopies.some((o,j)=>j!==k&&Math.abs(Math.floor(o.x)-x)<=2&&Math.abs(Math.floor(o.z)-z)<=2))setBlock(x,y,z,AIR)}
  treeCanopies.splice(k,1);if(town.trees){const j=town.trees.findIndex(t=>t[0]===tx&&t[1]===tz);if(j>=0)town.trees.splice(j,1)}}
const isLane=i=>roadT[i]&&(roadT[i]>>4)!==2;
function nearLane(x,z,r){for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=SX||Z>=SZ)continue;if(isLane(X+Z*SX))return true}return false}
/* nothing grows out of a road: fell trees on or right beside the lanes, pull up saplings, clear bushes */
function clearRoadTrees(){let n=0;for(let k=treeCanopies.length-1;k>=0;k--){const tr=treeCanopies[k];const x=Math.floor(tr.x),z=Math.floor(tr.z);if(x<0||z<0||x>=SX||z>=SZ)continue;const i=x+z*SX;
    if(roadT[i]&&(roadT[i]>>4)===2)continue;// the trees planted down a boulevard median stay
    if(nearLane(x,z,1)){grdFellTree(k);n++}}
  for(let k=treeSaplings.length-1;k>=0;k--){const s=treeSaplings[k];const x=Math.floor(s.x),z=Math.floor(s.z);if(x<0||z<0||x>=SX||z>=SZ||!isLane(x+z*SX))continue;const g=groundY(x,z);if(g>=0&&get(x,g+1,z)===BID.bush){setBlock(x,g+1,z,AIR);saplingCellSet.delete(IDX(x,g+1,z))}treeSaplings.splice(k,1);n++}
  for(let i=0;i<roadT.length;i++){if(!isLane(i))continue;const x=i%SX,z=(i/SX)|0;const g=groundY(x,z);if(g<0)continue;for(let y=g+1;y<=g+3;y++){const b=world[IDX(x,y,z)];if(b===BID.bush||b===LEAVES)setBlock(x,y,z,AIR)}}
  return n}
/* the road profile: follow the land, but smoothly, and meet every junction at one shared height */
function grdNodeH(n){const r=2;const hs=[];for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const X=Math.floor(n.x+dx),Z=Math.floor(n.z+dz);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;const g=groundY(X,Z);if(g>=0)hs.push(Math.max(SEA+1,g))}
  if(!hs.length)return SEA+1;hs.sort((a,b)=>a-b);return hs[hs.length>>1]}
function gradeSegs(list){if(!list||!list.length)return 0;const NH={};const want=new Map();const put=(i,h,w)=>{const o=want.get(i)||{s:0,w:0};o.s+=h*w;o.w+=w;want.set(i,o)};
  const nH=id=>{if(NH[id]===undefined){const n=nodeById(id);NH[id]=n?grdNodeH(n):SEA+1}return NH[id]};
  for(const s of list){const T=RT[s.t];if(!T)continue;const[a,c,b]=segEnds(s);const L=curveLen(a,c,b);const n=Math.max(2,Math.ceil(L*2));const half=T.w/2;const S=[];
    for(let k=0;k<=n;k++){const t=k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;let sum=0,cnt=0;
      for(let o=-half;o<=half+.01;o+=.5){const X=Math.floor(p[0]+nx*o),Z=Math.floor(p[1]+nz*o);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;const g=groundY(X,Z);if(g<0)continue;sum+=Math.max(SEA+1,g);cnt++}
      S.push({p,nx,nz,raw:cnt?sum/cnt:SEA+1,s:L*t})}
    const ha=nH(s.a),hb=nH(s.b);
    for(let k=0;k<S.length;k++){let sm=0,w=0;for(let j=-6;j<=6;j++){const q=S[k+j];if(!q)continue;sm+=q.raw;w++}let h=sm/w;
      const wa=clamp(S[k].s/4,0,1),wb=clamp((L-S[k].s)/4,0,1);h=ha+(h-ha)*wa;h=hb+(h-hb)*wb;S[k].h=Math.max(SEA+1,h)}
    for(const q of S){for(let o=-half-.6;o<=half+.61;o+=.5){const X=Math.floor(q.p[0]+q.nx*o),Z=Math.floor(q.p[1]+q.nz*o);if(X<2||Z<2||X>=SX-2||Z>=SZ-2)continue;const i=X+Z*SX;put(i,q.h,roadT[i]?3:1)}}}
  /* junction pads take the shared node height */
  const nodes=new Set();for(const s of list){nodes.add(s.a);nodes.add(s.b)}
  for(const id of nodes){const n=nodeById(id);if(!n)continue;let w=0;for(const s of net.segs)if(s.a===id||s.b===id)w=Math.max(w,RT[s.t].w);const r=w/2+1;
    for(let dz=-Math.ceil(r);dz<=Math.ceil(r);dz++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){const X=Math.floor(n.x+dx),Z=Math.floor(n.z+dz);if(X<2||Z<2||X>=SX-2||Z>=SZ-2)continue;if(Math.hypot(X+.5-n.x,Z+.5-n.z)>r)continue;put(X+Z*SX,nH(id),8)}}
  let changed=0;const roadH=new Map();
  for(const[i,o]of want){const x=i%SX,z=(i/SX)|0;const h=Math.round(o.s/o.w);if(roadG[i]&&!roadT[i])continue;if(!grdEditable(x,z))continue;roadH.set(i,h);if(grdSetCol(x,z,h,false))changed++}
  /* shoulders: blend the land beside the road back into the hillside over two blocks */
  const done=new Set(want.keys());
  for(const[i,h]of roadH){const x=i%SX,z=(i/SX)|0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Z=z+dz;if(X<2||Z<2||X>=SX-2||Z>=SZ-2)continue;const j=X+Z*SX;if(done.has(j)||roadG[j])continue;
      const d=Math.max(Math.abs(dx),Math.abs(dz));const g=groundY(X,Z);if(g<0||Math.abs(g-h)<=d)continue;if(!grdEditable(X,Z))continue;const t=h+Math.sign(g-h)*d;done.add(j);if(grdSetCol(X,Z,t,true))changed++}}
  grdSettle();if(changed){roadMeshVer=-1;for(const c of chunks)dirtyChunks.add(c.cx+c.cz*NCX)}return changed}
/* if the ground rose under someone, lift them out of it */
function grdSettle(){const lift=o=>{const x=Math.floor(o.x),z=Math.floor(o.z);if(x<0||z<0||x>=SX||z>=SZ)return;const b=world[IDX(x,Math.floor(o.y),z)];if(b&&B[b].solid){const g=groundY(x,z);if(g>=0)o.y=g+1.02}};
  lift(P);for(const e of ents)if(!e.dead)lift(e)}
/* buildings: a level pad under the footprint, and the land around it eased toward the pad */
function shapeAround(cells,h,R){R=R||3;const F=new Set(cells.map(([x,z])=>x+z*SX));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  let n=0;for(let z=z0-R;z<=z1+R;z++)for(let x=x0-R;x<=x1+R;x++){if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;const i=x+z*SX;if(F.has(i)||roadG[i])continue;
    let d=99;for(const[cx,cz]of cells){const q=Math.max(Math.abs(cx-x),Math.abs(cz-z));if(q<d)d=q}if(d<1||d>R)continue;const g=groundY(x,z);if(g<SEA+1)continue;
    const t=Math.round(h+(g-h)*(d/(R+1)));if(Math.abs(t-g)<1)continue;if(!grdEditable(x,z))continue;if(grdSetCol(x,z,t,true))n++}
  if(n){grdSettle();for(const c of chunks)dirtyChunks.add(c.cx+c.cz*NCX)}return n}
function padCells(cells,h){let n=0;for(const[x,z]of cells){if(!grdEditable(x,z))continue;if(grdSetCol(x,z,h,true))n++}grdSettle();return n}
/* town lots: the builders level a pad, then the surrounding land is shaped to it */
{const _fl=flattenLot;flattenLot=function(lot){_fl(lot);for(const[x,z]of lotCells(lot)){const i=x+z*SX;terrainHeights[i]=lot.y;GRD.h.set(i,lot.y)}shapeAround(lotCells(lot),lot.y,3)}}
/* player blueprints: the same */
{const _bf=bpFlatten;bpFlatten=function(type,rot,x0,z0,base){_bf(type,rot,x0,z0,base);const d=BP_DEF[type];const[Wr,Dr]=bpDims(d,rot);const cells=[];for(let z=z0;z<z0+Dr;z++)for(let x=x0;x<x0+Wr;x++){cells.push([x,z]);const i=x+z*SX;terrainHeights[i]=base-1;GRD.h.set(i,base-1)}shapeAround(cells,base-1,3)}}
/* services in the city builder: uneven ground is fine, the works level it when you place the building */
function svcGrade(t,gx,gz,rot){const cells=propCells(t,gx,gz,rot);const hs=[];for(const[x,z]of cells){if(x<3||z<3||x>=SX-3||z>=SZ-3)return null;const i=x+z*SX;if(lotAt[i]||roadG[i])return null;const g=groundY(x,z);if(g<SEA+1)return null;
    for(let k=1;k<=(t.hc||2)+1;k++)if(pcell.has(IDX(x,g+k,z)))return null;if(!grdEditable(x,z)){const b=world[IDX(x,g+1,z)];if(b&&!B[b].bush&&b!==LEAVES)return null}hs.push(g)}
  hs.sort((a,b)=>a-b);if(hs[hs.length-1]-hs[0]>6)return null;return{cells,h:hs[hs.length>>1]}}
{const _go=ghostOK;ghostOK=function(){const r=_go();if(r.ok||bm.tool!=='svc')return r;const g=bm.ghost,t=bm.propSel&&PROP_TYPES[bm.propSel];if(!g||!t)return r;
  if(!/solid ground|in the way/.test(r.msg||''))return r;const gr=svcGrade(t,g[0],g[1],bm.propRot);if(!gr)return r;
  const rm=propRoadMsg(t,g[0],g[1],bm.propRot);if(rm)return{ok:false,msg:rm,y:gr.h+1};
  if(!isCreative()&&S.freeBuild62===false&&town.level<t.lvl)return{ok:false,msg:'Unlocks at '+TOWN_LEVELS[t.lvl-1].n,y:gr.h+1};
  if(!isCreative()&&t.coin&&town.coin<t.coin)return{ok:false,msg:'Needs '+t.coin+' coins',y:gr.h+1};
  if(!canSpend(t.cost))return{ok:false,msg:'Needs '+missingText(t.cost),y:gr.h+1};return{ok:true,y:gr.h+1,grade:gr}}}
{const _pg=placeGhost;placeGhost=function(){if(bm.tool==='svc'&&bm.propSel){const r=ghostOK();if(r.ok&&r.grade){for(const[x,z]of r.grade.cells){const g=groundY(x,z);for(let y=g+1;y<=g+3;y++){const b=world[IDX(x,y,z)];if(b===BID.bush||b===LEAVES)setBlock(x,y,z,AIR)}}
      padCells(r.grade.cells,r.grade.h);shapeAround(r.grade.cells,r.grade.h,3);toast('grade','The workers levelled the ground for it.',1800)}}return _pg()}}
/* roads: grade the new pieces when they are laid or widened */
{const _pr=placeRoad;placeRoad=function(a,c,b,type){const before=new Set(net.segs.map(s=>s.id));const ok=_pr(a,c,b,type);if(ok){const nw=net.segs.filter(s=>!before.has(s.id));const ids=new Set();for(const s of nw){ids.add(s.a);ids.add(s.b)}
    const touch=net.segs.filter(s=>!before.has(s.id)||ids.has(s.a)||ids.has(s.b));clearRoadTrees();gradeSegs(touch)}return ok}}
{const _up=upgradeSegAt;upgradeSegAt=function(c){const t0=new Map(net.segs.map(s=>[s.id,s.t]));_up(c);const ch=net.segs.filter(s=>t0.get(s.id)!==s.t);if(ch.length){clearRoadTrees();gradeSegs(ch)}}}
/* after every change to the network, and once for roads in older saves */
{const _rn=rasterNet;rasterNet=function(){_rn();if(running)clearRoadTrees()}}
{const _dm=drawRoadMesh;drawRoadMesh=function(){if(!GRD.all&&net.segs.length&&running&&town.hall){if(netRasterVer!==net.ver){rasterNet();markRoadChunks()}GRD.all=1;clearRoadTrees();gradeSegs(net.segs.slice())}_dm()}}
function groundSave(){const a=[];for(const[i,h]of GRD.h)a.push(i,h);return{h:a,all:GRD.all}}
function groundLoad(d){GRD.h.clear();GRD.all=0;if(!d)return;GRD.all=d.all||0;const a=d.h||[];for(let k=0;k+1<a.length;k+=2){const i=a[k],h=a[k+1];if(i>=0&&i<terrainHeights.length&&Number.isFinite(h)){terrainHeights[i]=h;GRD.h.set(i,h)}}
  if(GRD.h.size){for(const c of chunks)dirtyChunks.add(c.cx+c.cz*NCX)}}

/* ===================== ZONE CELLS, CITIES: SKYLINES STYLE ===================== */
/* In Cities: Skylines every road grows its own strip of zoning cells on both sides: square cells that run
   along the road and bend with it, four cells deep. Cells stop short of junctions, vanish where they would
   overlap another road or another road's cells (the nearer road wins), and a row behind a gap is dropped.
   Here each cell is 2 by 2 blocks and the strip is 8 blocks deep. You paint whole cells. Underneath, every
   cell is written into the block grid so the growth code, land value and lots keep working. */
const ZC={cells:[],own:new Int32Array(SX*SZ).fill(-1),ver:-1};
const ZC_SIZE=2,ZC_DEPTH=4;
function zcArc(a,c,b){const N=40;const P=[a],S=[0];let L=0;for(let k=1;k<=N;k++){const q=bez(a,c,b,k/N);L+=Math.hypot(q[0]-P[k-1][0],q[1]-P[k-1][1]);P.push(q);S.push(L)}
  return{L,at(s){s=clamp(s,0,L);let k=1;while(k<N&&S[k]<s)k++;const f=(s-S[k-1])/((S[k]-S[k-1])||1);const t=(k-1+f)/N;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;return{p,nx:-d[1]/dl,nz:d[0]/dl}}}}
function zcInQuad(q,x,z){let sg=0;for(let k=0;k<4;k++){const A=q[k],B2=q[(k+1)&3];const c=(B2[0]-A[0])*(z-A[1])-(B2[1]-A[1])*(x-A[0]);if(Math.abs(c)<1e-9)continue;const s=c>0?1:-1;if(!sg)sg=s;else if(s!==sg)return false}return true}
function zcPtOK(x,z){const X=Math.floor(x),Z=Math.floor(z);if(X<3||Z<3||X>=SX-3||Z>=SZ-3)return false;const i=X+Z*SX;if(roadG[i])return false;const g=groundY(X,Z);if(g<SEA+1)return false;if(world[IDX(X,g+1,Z)]===WATER)return false;return true}
function zcBuild(){const cells=[];const own=ZC.own;own.fill(-1);zgrid.fill(0);
  const deg={},wid={};for(const s of net.segs){for(const id of[s.a,s.b]){deg[id]=(deg[id]||0)+1;wid[id]=Math.max(wid[id]||0,RT[s.t].w)}}
  const box=new Map();for(const s of net.segs){const P=segPoly(s,12);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}box.set(s.id,[x0,x1,z0,z1])}
  for(const s of net.segs){const T=RT[s.t];if(!T||T.hidden)continue;const[a,c,b]=segEnds(s);const A=zcArc(a,c,b);const half=T.w/2+(T.verge?T.verge+.55:0);
    const sA=(deg[s.a]||0)>=2?wid[s.a]/2+.5:(wid[s.a]>=2?wid[s.a]/2+1.1:.3),sB=(deg[s.b]||0)>=2?wid[s.b]/2+.5:(wid[s.b]>=2?wid[s.b]/2+1.1:.3);const use=A.L-sA-sB;const ncol=Math.floor(use/ZC_SIZE);if(ncol<1)continue;const off=sA+(use-ncol*ZC_SIZE)/2;
    const others=net.segs.filter(o=>{if(o===s)return false;const bx=box.get(o.id),me=box.get(s.id);return bx[0]<me[1]+12&&bx[1]>me[0]-12&&bx[2]<me[3]+12&&bx[3]>me[2]-12});
    for(const side of[1,-1])for(let j=0;j<ncol;j++){const P0=A.at(off+j*ZC_SIZE),P1=A.at(off+(j+1)*ZC_SIZE);
      for(let r=0;r<ZC_DEPTH;r++){const o0=half+.25+r*ZC_SIZE,o1=o0+ZC_SIZE;const pt=(Q,o)=>[Q.p[0]+side*Q.nx*o,Q.p[1]+side*Q.nz*o];
        const q=[pt(P0,o0),pt(P1,o0),pt(P1,o1),pt(P0,o1)];const sh=.85;const qc=[pt(P0,o0-sh),pt(P1,o0-sh),pt(P1,o1-sh),pt(P0,o1-sh)];const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cz=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
        /* the cell must sit on open land, not on a road or water, and must not be squashed on a tight bend */
        const area=Math.abs((q[2][0]-q[0][0])*(q[3][1]-q[1][1])-(q[3][0]-q[1][0])*(q[2][1]-q[0][1]))/2;if(area<ZC_SIZE*ZC_SIZE*.45)break;
        let ok=zcPtOK(cx,cz);if(ok){const hs=q.map(p=>surfAt(p[0],p[1]));if(Math.max(...hs)-Math.min(...hs)>3.4)ok=false}for(let k=0;k<4&&ok;k++){const px=q[k][0]+(cx-q[k][0])*.3,pz=q[k][1]+(cz-q[k][1])*.3;if(!zcPtOK(px,pz))ok=false}
        /* the nearest road owns the land */
        if(ok){const mine=(o0+o1)/2-half;for(const o of others){const rr=closestOnSeg(o,[cx,cz]);if(rr.d-RT[o.t].w/2<mine-.05){ok=false;break}}}
        if(!ok)break;// a gap: nothing grows behind it
        cells.push({q,qc,c:[cx,cz],seg:s.id,side,j,r,w:[],area})}}}
  /* write the cells into the block grid: each block belongs to the cell its centre falls in */
  for(let k=0;k<cells.length;k++){const C=cells[k];const xs=C.qc.map(p=>p[0]),zs=C.qc.map(p=>p[1]);
    for(let Z=Math.floor(Math.min(...zs));Z<=Math.floor(Math.max(...zs));Z++)for(let X=Math.floor(Math.min(...xs));X<=Math.floor(Math.max(...xs));X++){if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const i=X+Z*SX;if(own[i]>=0||roadG[i])continue;if(!zcInQuad(C.qc,X+.5,Z+.5))continue;own[i]=k;C.w.push(i)}
    if(C.w.length<Math.max(2,Math.round(C.area*.55))){for(const i of C.w)own[i]=-1;C.w.length=0;C.dead=1}else for(const i of C.w)zgrid[i]=1}
  /* old saves with painted paths and no road network keep the old square grid */
  if(!net.segs.length){const D=8;for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!roadG[i]||roadG[i]===3)continue;for(let dz=-D;dz<=D;dz++)for(let dx=-D;dx<=D;dx++){const X=x+dx,Z=z+dz;if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const j=X+Z*SX;if(!roadG[j])zgrid[j]=1}}}
  ZC.cells=cells;zgDirty=false;
  /* zoning left behind with no cell under it goes, like when you bulldoze a road in Skylines */
  if(net.segs.length&&netRasterVer===net.ver&&ZC.ver!==net.ver){ZC.ver=net.ver;dropOrphanZones()}}
computeZoneGrid=zcBuild;
/* painting snaps to whole cells: touch any part of a cell and the whole cell takes the zone */
{const _pz=paintZone;paintZone=function(cells,kind){if(kind===2||S.freeBuild62!==false)return _pz(cells,kind);if(zgDirty)computeZoneGrid();const out=[],seen=new Set();
  for(const[x,z]of cells){const i=x+z*SX;if(i<0||i>=ZC.own.length)continue;const k=ZC.own[i];if(k>=0&&ZC.cells[k]){for(const j of ZC.cells[k].w)if(!seen.has(j)){seen.add(j);out.push([j%SX,(j/SX)|0])}}else if(!seen.has(i)){seen.add(i);out.push([x,z])}}
  return _pz(out,kind)}}
function zcZoneOf(C){const n={};let best=0,bk=0;for(const i of C.w){const k=zone[i];if(!k)continue;n[k]=(n[k]||0)+1;if(n[k]>best){best=n[k];bk=k}}return best*2>=C.w.length?bk:0}
/* drawing: the white Skylines grid while you zone or build roads, coloured cells once zoned */
function zcQuad(a,P,col){const y=P.map(p=>surfAt(p[0],p[1])+.07);a.push(P[0][0],y[0],P[0][1],...col,P[1][0],y[1],P[1][1],...col,P[2][0],y[2],P[2][1],...col,P[0][0],y[0],P[0][1],...col,P[2][0],y[2],P[2][1],...col,P[3][0],y[3],P[3][1],...col)}
drawZoneGrid=function(a){if(zgDirty)computeZoneGrid();const show=bmOn&&(bm.tool==='road'||bm.tool==='zone');
  for(const C of ZC.cells){if(C.dead)continue;if(C.w.some(i=>lotAt[i]>0))continue;const k=zcZoneOf(C);const col=k&&k!==2&&ZCOL[k]?ZCOL[k]:null;if(!col&&!show)continue;
    const q=C.q,cx=C.c[0],cz=C.c[1];const ins=(p,f)=>[p[0]+(cx-p[0])*f,p[1]+(cz-p[1])*f];
    zcQuad(a,q.map(p=>ins(p,.06)),col?[col[0],col[1],col[2],.62]:[1,1,1,.07]);
    const e=col?[col[0]*.6,col[1]*.6,col[2]*.6,.9]:[1,1,1,.42];for(let m=0;m<4;m++){const A=q[m],B2=q[(m+1)&3];zcQuad(a,[ins(A,.04),ins(B2,.04),ins(B2,.13),ins(A,.13)],e)}}
  if(!net.segs.length&&show)for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!zgrid[i]||lotAt[i]||zone[i])continue;const g=groundY(x,z);if(g<SEA+1)continue;quad(a,x+.07,g+1.035,z+.07,[1,1,1,.2],.86)}}


const FEEL_K=['anger','hurt','fear','warm'];const gtime=()=>dayCount+(tod||0);function feelRate(e,k){const base={anger:28,hurt:16,fear:22,warm:14}[k];let m=1;if(k==='anger'){if(hasT(e,'kind'))m=1.7;if(hasT(e,'grumpy')||hasT(e,'hotheaded'))m*=.6}if(k==='hurt'&&hasT(e,'shy'))m=.7;if(k==='fear'&&hasT(e,'timid'))m=.6;return base*m}
function feel(e){const v=e.v;if(!v.feel||typeof v.feel!=='object')v.feel={anger:0,hurt:0,fear:0,warm:0,t:gtime(),why:'',who:'',rep:{}};const f=v.feel;const now=gtime();const dt=Math.max(0,now-(f.t||now));if(dt>0){for(const k of FEEL_K)f[k]=Math.max(0,(f[k]||0)-feelRate(e,k)*dt);f.t=now;if(f.anger+f.hurt+f.fear<5)f.why=''}f.rep=f.rep||{};return f}
function bumpFeel(e,k,n,why,who){if(!e||!e.v)return;const f=feel(e);f[k]=clamp((f[k]||0)+n,0,100);if(why&&n>0&&k!=='warm'){f.why=why;f.who=who||'';f.whyT=gtime()}}
const sore=e=>{const f=feel(e);return f.anger+f.hurt*.6};const MEMORY_LINES={insult:{any:['After what you said to me earlier? No.','You insulted me today. Do not pretend you didn\'t.','Funny how nice you are now, after that mouth of yours.'],Romance:['You insulted me and now you want to flirt? Unbelievable.','Sweet words from the same mouth that cursed me? No.'],greet:['Don\'t you "good day" me after that.']},mock:{any:['Oh, now you want to be nice? You were laughing at me a moment ago.','Laugh at me some more, why don\'t you.'],Romance:['You mocked me in front of everyone. Flirt with someone else.']},shove:{any:['You shoved me in the street. Keep your hands to yourself.','Touch me again and I call the constable.'],Romance:['You put your hands on me. Not like that. Never like that.']},attack:{any:['You attacked me! Get away from me!','Stay back! I still have the bruises!']},rob:{any:['You robbed me! I am not talking to a thief.','Give me back my coin first.']},theft:{any:['You had your hand in my purse. Do not speak to me.']},heard:{any:['I heard what you did to {who}. I want nothing to do with you.','{who} told me all about you.'],Romance:['After how you treated {who}? Not a chance.']},cheat:{any:['I saw you with {who}. Don\'t touch me.','Go and talk to {who}, since you like them so much.'],Romance:['Flirt with me after I saw you with {who}? No.']},saw:{any:['I saw what you did. Stay away from me.','I know what you are.']},pester:{any:['Enough! Leave me be.','I said no. Stop.']}};function memoryLine(e,cat,id){const f=feel(e);const L=MEMORY_LINES[f.why]||MEMORY_LINES.pester;const arr=(id==='greet'&&L.greet)||L[cat]||L.any;return pick(arr).replace(/\{who\}/g,f.who||'my friend')}
function spreadWord(e,k,n,why){const v=e.v;for(const o of villagers()){if(o===e||o.dead)continue;const ov=o.v;const fam=(v.home&&ov.home===v.home)||(ov.parent&&ov.parent===v.name)||(v.parent&&v.parent===ov.name);const close=fam||(ov.best&&v.best)||(Math.hypot(o.x-e.x,o.z-e.z)<8&&hasT(o,'gossip'));if(close)bumpFeel(o,k,n*(fam?.5:.3),'heard',v.name)}}
{const _an=antagonize;antagonize=function(e,how){bumpFeel(e,'anger',how==='mock'?38:46,how==='mock'?'mock':'insult');bumpFeel(e,'hurt',hasT(e,'shy')||hasT(e,'timid')?26:14);if(hasT(e,'timid'))bumpFeel(e,'fear',15);spreadWord(e,'anger',20,'heard');return _an(e,how)}}
{const _pu=punch;punch=function(e){if(e&&e.v){bumpFeel(e,'anger',48,'shove');bumpFeel(e,'fear',hasT(e,'timid')?40:18);bumpFeel(e,'hurt',10);spreadWord(e,'anger',26,'heard')}return _pu(e)}}
{const _st=strike;strike=function(e){if(e&&e.v){bumpFeel(e,'anger',70,'attack');bumpFeel(e,'fear',55);spreadWord(e,'fear',30,'heard')}return _st(e)}}
{const _rp=robPerson;robPerson=function(e){bumpFeel(e,'anger',55,'rob');bumpFeel(e,'fear',45);spreadWord(e,'anger',24,'heard');return _rp(e)}}
{const _df=defuse;defuse=function(e){_df(e);if(feel(e).anger>0)bumpFeel(e,'anger',-18)}}
const WARM_SOC={greet:2,chat:4,compliment:8,gift:14,hug:8,joke:5,story:4,impression:4,day:4,bestie:10,flirt:6,sweet:6,hands:6,kiss:8,coin:10};let curSoc='';const SOC_GATED=new Set(['Friendly','Funny','Romance']);{const _rs=runSocial;runSocial=function(e,id,quiet){const s=SOC[id];if(!s||!e||!e.v)return _rs(e,id,quiet);curSoc=id;const f=feel(e);const now=gtime();const rp=f.rep[id];if(rp&&now-rp.t<.06)rp.n++;else f.rep[id]={n:1,t:now};f.rep[id].t=now;const S=sore(e);if(SOC_GATED.has(s.cat)&&id!=='apologize'&&id!=='coin'){const scared=f.fear>=55&&!hasT(e,'hotheaded');const rom=s.cat==='Romance';const refuse=scared||S>=(rom?28:55)||(S>=(rom?8:22)&&Math.random()<(S-(rom?6:18))/(rom?24:55));if(refuse){faceTo(e,P.x-e.x,P.z-e.z,20,1);if(scared){e.v.scared=dayCount;if(!quiet)npcSay(e,pick(['Stay away from me!','D-don\'t come any closer!','Help! Someone!']),2600);curSoc='';return''}
const line=memoryLine(e,s.cat,id);if(!quiet)npcSay(e,line,3200);if(s.cat==='Romance')FAM.rom[e.v.name]=Math.max(0,(FAM.rom[e.v.name]||0)-6);addFriend(e,-1);if(f.rep[id].n>2)bumpFeel(e,'anger',4,f.why||'pester');if(hasT(e,'hotheaded')&&f.anger>70&&Math.random()<.35){npcSay(e,'That is it!',1800);damagePlayer(5,'hit',e.x,e.z)}
curSoc='';return line}}
if(s.cat==='Romance'&&['flirt','sweet','hands','kiss'].includes(id)){for(const nm of[FAM.partner,FAM.court]){if(!nm||nm===e.v.name)continue;const pe=villagers().find(o=>o.v.name===nm);if(!pe||pe.dead||pe.v.sleeping)continue;if(playerSeen68(pe,e)){bumpFeel(pe,'hurt',45,'cheat',e.v.name);bumpFeel(pe,'anger',35,'cheat',e.v.name);FAM.rom[nm]=Math.max(0,(FAM.rom[nm]||0)-20);addFriend(pe,-6);npcSay(pe,pick(['Excuse me?! I am standing RIGHT here!','I saw that. We will talk at home.','Is that how it is?']),3200);if(nm===FAM.court&&feel(pe).hurt>80){FAM.court='';toast('fam',nm+' has ended the courtship after seeing you flirt with '+e.v.name+'.',4000)}}}}
const orun=s.run;let res=null;s.run=e2=>(res=orun(e2));let r;try{r=_rs(e,id,quiet)}finally{s.run=orun}curSoc='';const w=WARM_SOC[id];if(w&&f.rep[id].n<=2){if(res&&res.ok){bumpFeel(e,'warm',w);if(f.anger>0)bumpFeel(e,'anger',-w*.4);if(f.hurt>0)bumpFeel(e,'hurt',-w*.3)}}
return r}}
{const _ch=chance;chance=function(e,base,o){let c=_ch(e,base,o);if(!e||!e.v)return c;const f=feel(e);c-=f.anger/100*.55+f.hurt/100*.3+f.fear/100*.25;c+=f.warm/100*.18;const rp=curSoc&&f.rep[curSoc];if(rp&&rp.n>2)c-=.14*(rp.n-2);return clamp(c,.03,.95)}}
SOC.apologize={cat:'Friendly',n:'Apologize',ic:'',req:e=>{const f=feel(e);return f.anger>=8||f.hurt>=8},run:e=>{const f=feel(e);const ch=clamp(.5+(hasT(e,'kind')?.25:0)+(hasT(e,'pious')?.1:0)-(hasT(e,'hotheaded')?.12:0)-(hasT(e,'grumpy')?.1:0)-f.anger/220+skill('charisma')*.03+(f.rep.apologize&&f.rep.apologize.n>1?-.25:0),.08,.92);addXP('charisma',2);if(Math.random()<ch){bumpFeel(e,'anger',-40);bumpFeel(e,'hurt',-30);addFriend(e,2);addStanding(groupOf(e),.3,'an apology',{witnesses:[e]});return{ok:1,say:pick(['Fine. I accept your apology. Do not do it again.','Alright. Thank you for saying it.','I forgive you. This once.'])}}
bumpFeel(e,'anger',-6);return{ok:0,say:pick(['Sorry does not cut it.','Words are cheap.','Give me some time.'])}}};{const gate=(e,cat)=>{const f=feel(e);const S=sore(e);if(f.fear>=55){npcSay(e,'Stay away from me!',2400);return true}if(S>=28||(S>=8&&Math.random()<(S-6)/24)){npcSay(e,memoryLine(e,cat,''),3200);FAM.rom[e.v.name]=Math.max(0,(FAM.rom[e.v.name]||0)-6);return true}return false};const _fl=flirt;flirt=function(e){if(gate(e,'Romance'))return;return _fl(e)};const _co=court;court=function(e){if(gate(e,'Romance'))return;return _co(e)};const _po=propose;propose=function(e){if(sore(e)>=15){npcSay(e,'Propose? Now? After everything this week? No.',3200);return}return _po(e)};const _sf=startFamily;startFamily=function(e){if(sore(e)>=30){npcSay(e,'Not while I am this upset with you.',3000);return}return _sf(e)}}
function feelLabel(e){const f=feel(e);const L=[];if(f.fear>=40)L.push('Scared of you');if(f.anger>=40)L.push('Angry at you');else if(f.anger>=15)L.push('Annoyed');if(f.hurt>=30)L.push('Hurt');if(!L.length&&f.warm>=40)L.push('Fond of you');return L.join(', ')}
{const _mf=moodFace;moodFace=function(e){const f=feel(e);if(f.fear>=50)return'';if(f.anger>=45)return'';if(f.hurt>=40)return'';if(f.warm>=55&&f.anger<10)return'';return _mf(e)}}

let feelT=0;function feelTick(dt){if(!running||bmOn||inMenu)return;feelT-=dt;if(feelT>0)return;feelT=2.5;for(const e of villagers()){if(e.dead||e.v.sleeping||e.hidden)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>4.5)continue;const f=feel(e);if(e.v.feelSaid&&gtime()-e.v.feelSaid<.08)continue;let line='';if(f.fear>=55){line=pick(['*backs away from you*','Please... just walk past.','Don\'t hurt me.']);e.v.scared=dayCount}
else if(f.anger>=55)line=pick(['*glares at you*','Hmph.','Watch yourself.','Keep walking.']);else if(f.hurt>=45)line=pick(['*looks away*','...']);else if(f.warm>=60&&f.anger<10&&Math.random()<.5)line=pick(['There you are!','Good to see you, '+FAM.me+'!','*waves happily*']);if(line){npcSay(e,line,2200);e.v.feelSaid=gtime();break}}}

