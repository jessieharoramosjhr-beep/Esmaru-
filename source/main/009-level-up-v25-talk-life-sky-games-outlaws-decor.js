/* ===================== LEVEL UP (v25): talk, life, sky, games, outlaws, decor =====================
   1. Speech bubbles over people's heads with a subtitle line, instead of a pile of toasts.
   2. Real conversations: neighbours trade two to four lines about the weather, the season, the harvest,
      the law, your reputation, the lord's new laws, the cannibals at night, and each other.
   3. People react to you: a drawn blade, a raised hood, a bounty, your honor, sneaking, running into them.
   4. Idle life: folded arms, hands on hips, a scratch, a stretch, looking around, cold hands; arguments with gestures.
   5. The sky: drifting clouds and wheeling birds by day.
   6. Tavern games from Red Dead: Five Finger Fillet with your knife, and arm wrestling. Bet five coins.
   7. Wanted posters for outlaws on the notice board: track them down, bring them in dead or alive.
   8. New decor to build: street lanterns, flower boxes, market awnings, hay, barrels, signposts, benches, a statue.
   9. Engine: sound sleeps when the game is in the background. */
/* ---------- 1. speech bubbles ---------- */
const BUB={list:[],t:0,el:null,sub:null,subs:[],conv:[],react:{t:0}};
{const _ns=npcSay;npcSay=function(e,text,ms){try{if(say112Hold(e,text))return}catch(_){}/* v112 mantecas: speech priority, bubble path (G-7) */ /* v106 codex: the lesson's authored voice takes precedence over incidental combat chatter. */if(FIGHT106.on&&!FIGHT106.real&&!STORY106.voicing)return;if(!FIGHT105.say&&e&&e.v&&running&&brawlNear105(e))return;if(!e||!e.v||!running||IN.on||inMenu)return _ns(e,text,ms);const cx=bmOn?camEx:P.x,cz=bmOn?camEz:P.z;const d=Math.hypot(e.x-cx,e.z-cz);if(d>(bmOn?50:26))return _ns(e,text,ms);
  BUB.list=BUB.list.filter(b=>b.e!==e);BUB.list.push({e,text,until:performance.now()+Math.max(2200,(ms||2600)+text.length*30)});if(BUB.list.length>6)BUB.list.shift();if(!bmOn)bubSub(e.v.name,text,ms)}}
function bubSub(who,text,ms){BUB.subs.push({t:who+': '+text,until:performance.now()+Math.max(2400,(ms||2600)+text.length*25)});if(BUB.subs.length>2)BUB.subs.shift();BUB.subDirty=1}
function bubTick(){if(!BUB.el){BUB.el=document.createElement('div');BUB.el.id='bubbles';document.body.appendChild(BUB.el);BUB.sub=document.createElement('div');BUB.sub.id='subs';document.body.appendChild(BUB.sub)}
  if(!BUB.nodes66)BUB.nodes66=new Map();if(!BUB.subNodes66)BUB.subNodes66=new Map();
  const now=performance.now();BUB.list=BUB.list.filter(b=>b.until>now&&!b.e.dead);BUB.subs=BUB.subs.filter(s=>s.until>now);
  for(const[b,el]of BUB.nodes66)if(!BUB.list.includes(b)){el.remove();BUB.nodes66.delete(b)}
  /* v102 lead fix · issue 8 (DIALOGUE-AUDIT D8-1): the subtitle names the person whose bubble you can see.
     Work out who is on screen first, take the nearest on-screen speaker, and show exactly that line as the subtitle.
     Lines from people off screen are subtitled only while no bubble is visible. */
  let fb102=null,fd102=1e9;for(const b of BUB.list){const e=b.e,s=running&&!inMenu&&!IN.on&&!e.hidden?toScreen(e.x,e.y+(e.v&&e.v.age<13?1.6:2.25),e.z):null;b._s102=s?[s[0],s[1]]:null;if(s&&e.v&&!bmOn){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<fd102){fd102=d;fb102=b}}}
  /* v103 Sol · issue 8: only the nearest on-screen bubble is shown, and the subtitle uses that same speaker and line. Off-screen speech shows at most one subtitle. Display-name format is unchanged. */
  const shown102=BUB._one102||(BUB._one102=[]);shown102.length=0;
  if(fb102){const t=fb102.e.v.name+': '+fb102.text;const q=BUB.subs.find(x=>x.t===t)||fb102._sub102||(fb102._sub102={t,until:fb102.until});shown102.push(q)}
  else if(BUB.subs.length)shown102.push(BUB.subs[BUB.subs.length-1]);
  for(const b of BUB.list){let el=BUB.nodes66.get(b);if(!el){el=document.createElement('div');el.className='bub';el.textContent=b.text;BUB.el.appendChild(el);BUB.nodes66.set(b,el)}const e=b.e,s=b._s102,show=!!s&&b===fb102;el.hidden=!show;if(show){el.style.transform='translate('+(s[0]|0)+'px,'+(s[1]|0)+'px)';el.style.opacity=Math.min(1,(b.until-now)/400).toFixed(2)}}
  for(const[s,el]of BUB.subNodes66)if(!shown102.includes(s)){el.remove();BUB.subNodes66.delete(s)}
  BUB.sub.hidden=!running||inMenu||bmOn;for(const s of shown102)if(!BUB.subNodes66.has(s)){const el=document.createElement('div');el.textContent=s.t;BUB.sub.appendChild(el);BUB.subNodes66.set(s,el)}
  if(!BUB.marker66){BUB.marker66=document.createElement('div');BUB.marker66.className='omark';BUB.marker66.innerHTML='<small></small>';BUB.el.appendChild(BUB.marker66)}const marker=BUB.marker66,p=OUT.poster;marker.hidden=!running||inMenu||IN.on||bmOn||!p||!OUT.taken||!!OUT.result;
  if(!marker.hidden){const e=OUT.e&&!OUT.e.dead?OUT.e:null,tx=e?e.x:p.x,tz=e?e.z:p.z,ty=e?e.y+2.6:groundY(Math.floor(p.x),Math.floor(p.z))+3,screen=toScreen(tx,ty,tz),a=Math.atan2(tx-P.x,-(tz-P.z))+P.yaw,R=Math.min(innerWidth,innerHeight)*.42,x=screen?screen[0]:innerWidth/2+Math.sin(a)*R,y=screen?screen[1]:innerHeight/2-Math.cos(a)*R;marker.classList.toggle('off',!screen);marker.style.transform='translate('+(x|0)+'px,'+(y|0)+'px)';const text=Math.round(Math.hypot(tx-P.x,tz-P.z))+'m';if(marker.lastElementChild.textContent!==text)marker.lastElementChild.textContent=text}
}
/* ---------- 2. conversations ---------- */
const pk=a=>a[(Math.random()*a.length)|0];
function convTopics(a,b,argue){const T=[];const nm=b.v.name.split(' ')[0],me=a.v.name.split(' ')[0];const season=typeof treeSeason==='function'?treeSeason():1;const night=skyDay()<.3;
  if(argue)T.push([[a,pk(['You took my bucket again!','Your goat was in my cabbages!','You still owe me for that ale.'])],[b,pk(['I did no such thing!','Prove it, then!','Mind your own fence, '+me+'.'])],[a,pk(['Hmph! We will see.','Next time I fetch the reeve.','Unbelievable.'])]]);
  if(WX.r>.3)T.push([[a,pk(['This rain will never stop.','The road is all mud again.','My roof leaks like a sieve.'])],[b,pk(['Good for the fields, at least.','Keep your feet dry, '+me+'.','The river will be high tomorrow.'])]]);
  if(WX.s>.3)T.push([[a,'Snow again. My fingers are frozen.'],[b,pk(['Stay by the fire tonight.','The wolves will come down from the hills.'])]]);
  T.push([[a,pk([['The blossom is out on the apple trees.','Time to sow the barley.','Lambs everywhere this spring!'],['Hot enough to bake bread on the stones.','The hay is nearly in.','Long days, short tempers.'],['The harvest looks good this year.','Leaves are turning already.','Time to salt the pork for winter.'],['Cold enough to freeze the well.','I hate the dark mornings.','Pass the winter, see the spring.']][season])],[b,pk(['Aye, that it is.','God willing.','True enough.','So my mother always said.'])]]);
  if(night)T.push([[a,pk(['Bar your door tonight. The Pale walk in the dark.','I heard something out by the treeline.'])],[b,pk(['Keep a torch lit.','I sleep with a cleaver under my pillow.','Do not say such things!'])]]);
  const hn=standing('settlers');if(hn>45)T.push([[a,pk(['Our steward is a good soul.','The steward gave bread to the widow Agnes.','We are lucky in our steward.'])],[b,pk(['Better than the last one, by far.','Long may it last.'])]]);
  if(hn<-25)T.push([[a,pk(['I do not trust the steward. Not one bit.','Did you see what the steward did?','Keep your voice down. The steward is cruel.'])],[b,pk(['Hush! Not so loud.','I keep my head down and my coin hidden.','One day the Crown will hear of it.'])]]);
  if(town.bounty>0)T.push([[a,pk(['There is a price on someone\'s head again.','The watch is looking for someone.'])],[b,pk(['I saw the poster. Bad business.','Not my business. Not my neck.'])]]);
  const ev=(town.lawEvents||[]).slice(-1)[0];if(ev&&dayCount-ev.d<=1)T.push([[a,'Did you hear? '+ev.t],[b,pk(['Terrible times.','The watch had better sort it out.','I will lock my door tonight.'])]]);
  if(typeof OUT!=='undefined'&&OUT.poster&&!OUT.result)T.push([[a,'They say '+OUT.poster.nick+' is hiding out '+OUT.poster.dir+'.'],[b,pk(['I would not go out there alone.','There is a fine reward for that one.'])]]);
  const laws=[];for(const w of wards)for(const k in w.pol)if(k.startsWith('law_')&&w.pol[k])laws.push(k.slice(4));
  if(laws.includes('tolls')||laws.includes('fines'))T.push([[a,pk(['These new tolls will ruin us.','Another fine! For a loose pig!'])],[b,pk(['The steward fills his purse with our coin.','Grumble quietly, friend.'])]]);
  if(laws.includes('alms')||laws.includes('ale'))T.push([[a,pk(['Free ale on the saint\'s day!','The alms fed my neighbour\'s children.'])],[b,pk(['Bless the steward for that.','A kind law, that one.'])]]);
  const o=villagers().find(x=>x!==a&&x!==b&&!x.hidden&&Math.random()<.3);if(o){const on=o.v.name.split(' ')[0];T.push([[a,pk(['Have you seen '+on+' lately?',on+' was at the ale again last night.',on+' says the well water tastes odd.',on+' is sweet on someone, I hear.'])],[b,pk(['Leave '+on+' be.','Ha! Of course.','Is that so? Tell me more.','Do not spread tales.'])]])}
  if(a.v.job){const k=a.v.job.k;const W={smith:'The forge never rests.',farmer:'My back aches from the furrows.',woodcutter:'Felled six trees before noon.',tapster:'Thirsty folk tonight.',guard:'Quiet on the walls today.',constable:'Keep your nose clean, '+nm+'.',miner:'Found a fine seam of iron.',priest:'Come to Mass on Sunday, '+nm+'.',baker:'Fresh loaves at dawn.'}[k];if(W)T.push([[a,W],[b,pk(['Hard work, that.','You earn your bread.','Better you than me.'])]])}
  return T}
function convStart(a,b,argue){const T=convTopics(a,b,argue);const lines=argue?T[0]:pk(T);if(!lines)return;BUB.conv.push({lines,i:0,t:.3+Math.random()*.6,a,b})}
function convTick(dt){for(const c of BUB.conv){c.t-=dt;if(c.t>0)continue;const L=c.lines[c.i];if(!L){c.done=1;continue}const[e,s]=L;if(e.dead||e.hidden||brawlNear105(e)){c.done=1;continue}npcSay(e,s,2300);c.i++;c.t=1.9+s.length*.025}BUB.conv=BUB.conv.filter(c=>!c.done)}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:8328). */ const _nt=neighbourTick;neighbourTick=function(dt){const now=performance.now();const before=new Map();for(const e of villagers())before.set(e,e.v.chatT||0);const r=_nt(dt);
  for(const e of villagers()){const t0=before.get(e)||0;if(e.v.chatT>now&&e.v.chatT!==t0&&!e._convStarted){const b=villagers().find(o=>o.v.name===e.v.chatWith);if(b&&Math.hypot(e.x-P.x,e.z-P.z)<16){b._convStarted=1;e._convStarted=1;convStart(e,b,e.v.chatIcon==='');setTimeout(()=>{e._convStarted=0;b._convStarted=0},8000)}}}
  return r}}
/* ---------- 3. people react to you ---------- */

/* ---------- 4. idle life ---------- */
function uidOf(e){if(e._uid!==undefined)return e._uid;let h=0;for(const ch of(e.v&&e.v.name||'x'))h=(h*31+ch.charCodeAt(0))%9973;return e._uid=h}
{HH.on("cbPoseOf:filter",function(r,e){if(r)return r;if(e.type!=='villager'||!e.v||e.v.sleeping||e.working)return null;const now=performance.now();
  if(e.v.chatT>now)return e.v.chatIcon===''?{st:'argue'}:null;if(Math.hypot(e.vx||0,e.vz||0)>.25)return null;if(S.reduce)return null;
  const u=uidOf(e),T=now/1000+u*1.7,cyc=14+(u%5),ph=T%cyc;if(ph>3.2)return null;let v=(Math.floor(T/cyc)+u)%6;if(v===5&&(typeof treeSeason==='function'&&treeSeason()!==3&&skyDay()>.3))v=0;return{st:'idle',v,k:ph/3.2}},{id:"cbPoseOf@v101:8347",owner:"codex",order:8347,stage:"cbPoseOf#11",direct:1})}
/* ---------- 5. clouds and birds ---------- */
const SKY={cl:null,birds:null,t:0};
function skyInit(){SKY.cl=[];
  SKY.birds=[];for(let f=0;f<2;f++){const cx=Math.random()*SX,cz=Math.random()*SZ;for(let i=0;i<6;i++)SKY.birds.push({f,cx,cz,r:6+Math.random()*7,a:Math.random()*6.28,sp:.35+Math.random()*.2,y:SY-14+Math.random()*8,ph:Math.random()*6})}}
function skyDraw(sk,amb,fogCol,dt){return HH.routes1208.sky(sk,amb,fogCol,dt)}

{const _dt=drawTreesI;drawTreesI=function(far,sk,amb,fogNear,fogFar,fogCol){const r=_dt(far,sk,amb,fogNear,fogFar,fogCol);try{if(!SKY.cl)skyInit();const now=performance.now();const dt=Math.min(.1,(now-(SKY.t||now))/1000);SKY.t=now;if(S.clouds!==false)skyDraw(sk,amb,fogCol,dt)}catch(err){logErr&&logErr(err.message,'sky')}return r}}
/* ---------- 6. tavern games ---------- */
const MG2={on:false,kind:null,prev:[],raf:0};
function mg2Open(kind,opp){const bet=5;if(!isCreative()&&law.purse<bet){toast('purse','You need '+bet+' coins to play.',2000);return}closePanel();if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;
  let o=$('#mg2');if(!o){o=document.createElement('div');o.id='mg2';o.innerHTML='<div class="top"><b></b><span></span><button data-q="1">Quit</button></div><canvas></canvas><div class="card"></div>';document.body.appendChild(o);
    const cv=o.querySelector('canvas');cv.addEventListener('pointerdown',ev=>{ev.preventDefault();if(!MG2.run)return;const r=cv.getBoundingClientRect();mg2Input('tap',(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height)});
    o.querySelector('[data-q]').addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();mg2End(false,true)});
    addEventListener('keydown',ev=>{if(!MG2.on||ev.repeat)return;const m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,KeyA:0,KeyS:1,KeyD:2,KeyF:3};if(ev.code in m){mg2Input('gap',m[ev.code]);ev.preventDefault();ev.stopImmediatePropagation()}else if(ev.code==='Space'||ev.code==='Enter'){if(!MG2.run){const b=$('#mg2 .card button');if(b)b.click()}else mg2Input('push');ev.preventDefault();ev.stopImmediatePropagation()}else if(ev.code==='Escape'){mg2End(false,true)}},true)}
  o.classList.remove('hidden');MG2.on=true;MG2.run=false;MG2.kind=kind;MG2.opp=opp||pk(['Old Bertram','a red faced drover','Mad Hamo','the miller\'s boy','a sailor from Saltgate']);MG2.bet=bet;
  const fil=kind==='fillet';o.querySelector('.top b').textContent=fil?'Five Finger Fillet':'Arm Wrestling';o.querySelector('.top span').textContent='vs '+MG2.opp+' · bet '+bet;
  const card=o.querySelector('.card');card.classList.remove('hidden');
  card.innerHTML=fil?`<h2>Five Finger Fillet</h2><p>Red Dead's knife game. Your hand is flat on the table. Stab the knife into the gap that lights up before the light goes out. It gets faster. Two slips and you lose. Beat ${MG2.opp}'s score to win the pot.</p><p class="small">${PAD.on?bn(2)+' '+bn(3)+' '+bn(1)+' '+bn(0)+' are the four gaps, left to right':'Tap the lit gap, or keys 1 2 3 4'}.</p><button class="btn pri">Start</button>`
    :`<h2>Arm Wrestling</h2><p>Elbows on the table. Tap fast to push their arm down, and tap when the marker is in the gold band for a big shove. They push back in surges. Pin their hand to win.</p><p class="small">${PAD.on?bn(0)+' or '+bn(7):'Tap anywhere, or Space'}. Stronger arms (strength skill) help.</p><button class="btn pri">Start</button>`;
  card.querySelector('button').addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();card.classList.add('hidden');mg2Start()},{once:true});mg2Draw()}
function mg2Start(){MG2.run=true;MG2.t=0;MG2.last=performance.now();if(!isCreative())law.purse-=MG2.bet;
  if(MG2.kind==='fillet'){Object.assign(MG2,{score:0,slips:0,target:-1,win:.95,wt:0,dur:22,goal:11+((Math.random()*8)|0),knife:null,blood:[],flash:0});mg2Next()}
  else{const opp=villagers().find(v=>v.v.name===MG2.opp);const fit=opp&&opp.v.dna?opp.v.dna.fit:.4+Math.random()*.4;Object.assign(MG2,{pos:.5,str:.13+fit*.13,surge:0,mark:0,dur:30,shove:0})}
  cancelAnimationFrame(MG2.raf);MG2.raf=requestAnimationFrame(mg2Loop)}
function mg2Next(){let n;do n=(Math.random()*4)|0;while(n===MG2.target&&Math.random()<.7);MG2.target=n;MG2.wt=MG2.win=Math.max(.32,.95-MG2.score*.035)}
function mg2Input(kind,a,b){if(!MG2.run)return;if(MG2.kind==='fillet'){let g=-1;if(kind==='gap')g=a;else if(kind==='tap'){const xs=mg2Gaps();let bd=.08;xs.forEach((x,i)=>{if(Math.abs(a-x)<bd){bd=Math.abs(a-x);g=i}})}if(g<0)return;
    if(g===MG2.target&&MG2.wt>0){MG2.score++;MG2.knife={g,t:.18};SFX.thunk&&SFX.thunk();if(PAD.on)rumble(.15,.2,40);mg2Next()}else mg2Slip(g)}
  else{const inG=Math.abs(Math.sin(MG2.mark))>.82;MG2.pos+=(inG?.065:.03)*(1+(skill('strength')||0)*.05);MG2.shove=inG?.25:.1;if(inG&&PAD.on)rumble(.2,.3,50);SFX.grunt&&Math.random()<.3&&SFX.grunt(null)}}
function mg2Slip(g){MG2.slips++;MG2.flash=.4;MG2.knife={g:Math.max(0,g),t:.25,bad:1};MG2.blood.push(mg2Gaps()[Math.max(0,g)]+(Math.random()-.5)*.04);SFX.pain&&SFX.pain(null,.9,'arm');if(PAD.on)rumble(.8,.6,200);buzz&&buzz(60);if(!isCreative())P.hp=Math.max(5,P.hp-4);if(MG2.slips>=2)mg2End(false);else mg2Next()}
function mg2Gaps(){return[.32,.44,.56,.68]}
function mg2Loop(now){if(!MG2.on||!MG2.run)return;const dt=Math.min(.05,(now-MG2.last)/1000);MG2.last=now;MG2.t+=dt;mg2Pad();
  if(MG2.kind==='fillet'){MG2.wt-=dt;if(MG2.wt<=0)mg2Slip(-1);if(MG2.knife){MG2.knife.t-=dt;if(MG2.knife.t<=0)MG2.knife=null}MG2.flash=Math.max(0,MG2.flash-dt);if(MG2.run&&MG2.t>=MG2.dur)mg2End(MG2.score>MG2.goal)}
  else{MG2.mark+=dt*(3.2+MG2.t*.05);MG2.surge-=dt;if(MG2.surge<=0)MG2.surge=1.5+Math.random()*2.5;const push=MG2.str*(MG2.surge<.5?2.4:1);MG2.pos-=push*dt;MG2.shove=Math.max(0,MG2.shove-dt);if(MG2.pos>=1)mg2End(true);else if(MG2.pos<=0)mg2End(false);else if(MG2.t>=MG2.dur)mg2End(MG2.pos>.5)}
  if(MG2.on){mg2Draw();if(MG2.run)MG2.raf=requestAnimationFrame(mg2Loop)}}
function mg2Pad(){const g=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(x=>x&&x.connected);if(!g)return;const B=g.buttons.map(b=>b.pressed||b.value>.5);const pr=i=>B[i]&&!MG2.prev[i];
  if(MG2.kind==='fillet'){[[2,0],[3,1],[1,2],[0,3]].forEach(([b,gp])=>{if(pr(b))mg2Input('gap',gp)})}else if(pr(0)||pr(7))mg2Input('push');if(pr(9))mg2End(false,true);MG2.prev=B}
function mg2End(win,quit){if(!MG2.on)return;cancelAnimationFrame(MG2.raf);const was=MG2.run;MG2.run=false;const o=$('#mg2');const card=o.querySelector('.card');card.classList.remove('hidden');
  if(quit&&!was){o.classList.add('hidden');MG2.on=false;inMenu=false;paused=false;closePanel();return}
  let msg;if(win){if(!isCreative())law.purse+=MG2.bet*2;msg=`You won ${MG2.bet*2} coins. ${MG2.opp} buys the next round.`;addXP(MG2.kind==='fillet'?'martial':'strength',3);for(let i=0;i<3;i++)setTimeout(()=>SFX.shout(null,'hey hey',undefined,undefined,undefined,.6),i*220)}else msg=quit?'You walked away from the table. The bet is lost.':MG2.kind==='fillet'?'The knife bit your finger. '+MG2.opp+' takes the pot.':MG2.opp+' slams your hand down. They take the pot.';
  card.innerHTML=`<h2>${win?'You win!':'You lose'}</h2><p>${msg}${MG2.kind==='fillet'?' Your score: '+MG2.score+', theirs: '+MG2.goal+'.':''}</p><button class="btn pri" data-again="1">Play again (5)</button> <button class="btn" data-done="1">Leave the table</button>`;
  card.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.again){card.classList.add('hidden');if(!isCreative()&&law.purse<MG2.bet){toast('purse','Your purse is empty.',2000);return}mg2Start()}else{o.classList.add('hidden');MG2.on=false;closePanel()}}}
function mg2Draw(){const o=$('#mg2');const cv=o.querySelector('canvas');const r=cv.getBoundingClientRect();const d=Math.min(2,devicePixelRatio||1);const W=Math.max(10,Math.round(r.width*d)),H=Math.max(10,Math.round(r.height*d));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const c=cv.getContext('2d');
  /* the table */const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5b3b20');gr.addColorStop(1,'#3a2414');c.fillStyle=gr;c.fillRect(0,0,W,H);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;for(let i=1;i<7;i++){c.beginPath();c.moveTo(0,H*i/7+Math.sin(i)*6);c.lineTo(W,H*i/7-Math.cos(i)*6);c.stroke()}
  const f=Math.min(W,H);c.font=`800 ${Math.round(f*.05)}px system-ui,sans-serif`;c.textAlign='center';c.fillStyle='#fbeed2';
  if(MG2.kind==='fillet'){const xs=mg2Gaps();const hy=H*.62;/* hand */c.fillStyle='#e0b48c';c.beginPath();c.ellipse(W*.5,H*.84,W*.2,H*.16,0,0,6.283);c.fill();const fx=[.26,.38,.5,.62,.74];fx.forEach((x,i)=>{const len=i===0?.16:i===2?.3:.26;c.save();c.translate(W*x,H*.78);c.rotate((x-.5)*.5);c.fillStyle='#e8bf98';c.beginPath();c.roundRect(-f*.032,-H*len,f*.064,H*len,f*.03);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-f*.015,-H*len+4,f*.03,f*.02);c.restore()});
    for(const bx of MG2.blood||[]){c.fillStyle='rgba(150,10,10,.8)';c.beginPath();c.arc(W*bx,hy+H*.1,f*.018,0,6.283);c.fill()}
    xs.forEach((x,i)=>{const on=MG2.run&&i===MG2.target;c.beginPath();c.arc(W*x,hy,f*.04,0,6.283);c.fillStyle=on?`rgba(255,210,87,${(.35+.65*Math.max(0,MG2.wt/MG2.win)).toFixed(2)})`:'rgba(0,0,0,.25)';c.fill();if(on){c.lineWidth=4;c.strokeStyle='#ffd257';c.beginPath();c.arc(W*x,hy,f*.055,-Math.PI/2,-Math.PI/2+6.283*Math.max(0,MG2.wt/MG2.win));c.stroke()}
      c.fillStyle='#fbeed2';c.fillText(PAD.on?bn([2,3,1,0][i]):String(i+1),W*x,hy-f*.07)});
    if(MG2.knife){const x=W*xs[MG2.knife.g];c.save();c.translate(x,hy);c.fillStyle='#cfd6de';c.beginPath();c.moveTo(-f*.012,0);c.lineTo(f*.012,0);c.lineTo(f*.02,-H*.32);c.lineTo(-f*.02,-H*.32);c.fill();c.fillStyle='#5a3a1a';c.fillRect(-f*.03,-H*.48,f*.06,H*.16);c.restore()}
    if(MG2.flash>0){c.fillStyle=`rgba(200,20,10,${MG2.flash.toFixed(2)})`;c.fillRect(0,0,W,H)}
    c.fillStyle='#fbeed2';c.fillText(`Score ${MG2.score||0}  ·  to beat ${MG2.goal||'?'}  ·  slips ${MG2.slips||0}/2  ·  ${Math.max(0,Math.ceil((MG2.dur||22)-(MG2.t||0)))}s`,W/2,H*.1)}
  else{const p=MG2.pos??.5;const ang=(p-.5)*1.5;const cx=W*.5,cy=H*.72;/* two forearms locked at the hands */
    c.save();c.translate(cx,cy);c.rotate(ang);c.fillStyle='#d9a77c';c.fillRect(-f*.05,-H*.45,f*.1,H*.45);c.fillStyle='#b58059';c.fillRect(-f*.06,-H*.47,f*.12,f*.1);c.restore();
    c.fillStyle='#e0b48c';c.fillRect(cx-W*.3,cy-f*.04,W*.25,f*.08);c.fillStyle='#c49067';c.fillRect(cx+W*.05,cy-f*.04,W*.25,f*.08);
    const bx=W*.15,bw=W*.7,by=H*.12,bh=f*.04;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(bx,by,bw,bh);c.fillStyle='#4c8a3c';c.fillRect(bx,by,bw*p,bh);c.fillStyle='#fff';c.fillRect(bx+bw*.5-1,by-4,2,bh+8);
    const my=H*.22,mx=bx+bw*(.5+.5*Math.sin(MG2.mark||0));c.fillStyle='rgba(0,0,0,.4)';c.fillRect(bx,my,bw,bh*.6);c.fillStyle='#e9c46a';c.fillRect(bx,my,bw*.09,bh*.6);c.fillRect(bx+bw*.91,my,bw*.09,bh*.6);c.fillStyle='#fff';c.fillRect(mx-3,my-4,6,bh*.6+8);
    c.fillStyle='#fbeed2';c.fillText(MG2.run?(MG2.surge<.5?'They surge!':'Push!'):'Ready',W/2,H*.36);c.fillText(Math.max(0,Math.ceil((MG2.dur||30)-(MG2.t||0)))+'s',W/2,H*.08)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8412). */ const _pt=padTick;padTick=function(dt){if(MG2.on)return;return _pt(dt)}}
{const _os=openShop;openShop=function(p,said){const r=_os(p,said);try{if(!inMenu)return r;const k=shopKind(p);const bar=document.querySelector('#screen .shop [data-act]');if(!bar)return r;const row=bar.parentElement;
  let add='';if(k==='tavern')add+=`<button class="btn sm" data-mg="fillet">Five Finger Fillet (5)</button><button class="btn sm" data-mg="arm">Arm wrestle (5)</button>`;
  if(k==='law')add+=`<button class="btn sm" data-pst="1">Wanted posters</button>`;if(add)row.insertAdjacentHTML('beforeend',add);
  const h=scr.onclick;scr.onclick=ev=>{const b=ev.target.closest('[data-mg],[data-pst]');if(b){sfx.ui();if(b.dataset.mg)mg2Open(b.dataset.mg);else openPosters();return}return h&&h(ev)}}catch(err){logErr&&logErr(err.message,'shop')}return r}}
/* ---------- 7. outlaws: wanted posters, dead or alive ---------- */
const OUT={poster:null,taken:false,result:null,last:-9,e:null,claimed:0};
const OUT_N=['Wat','Hob','Rafe','Gib','Dunstan','Ivo','Matilda','Black Ned','Osric','Sim'],OUT_K=['the Weasel','Crooktooth','the Ditch Fox','Red Hand','the Miller\'s Bane','No Ears','the Wolf of the Heath','Grimsby'],OUT_C=['horse theft','robbing the salt road','burning a mill','poaching the king\'s deer','murder on the moor','highway robbery'];
function outNew(){if(!town.hall)return;let x=0,z=0,ok=false;for(let k=0;k<30&&!ok;k++){const a=Math.random()*6.283,r=42+Math.random()*28;x=town.hall.cx+Math.cos(a)*r;z=town.hall.cz+Math.sin(a)*r;if(x<8||z<8||x>SX-8||z>SZ-8)continue;const g=groundY(Math.floor(x),Math.floor(z));ok=g>SEA+1}if(!ok)return;
  const dx=x-town.hall.cx,dz=z-town.hall.cz;const dir=['east','south east','south','south west','west','north west','north','north east'][((Math.round(Math.atan2(dz,dx)/(Math.PI/4))%8)+8)%8];
  const n=pk(OUT_N),k=pk(OUT_K);OUT.poster={name:n,nick:n+' '+k,crime:pk(OUT_C),reward:30+((Math.random()*45)|0),x,z,dir:'to the '+dir+' of town'};OUT.taken=false;OUT.result=null;OUT.last=gtime();crier('A new wanted poster: '+OUT.poster.nick+', for '+OUT.poster.crime+'. Dead or alive.')}
function openPosters(){if(!OUT.poster&&gtime()-OUT.last>.3)outNew();const P2=OUT.poster;inMenu=true;paused=true;setHud(false);if(document.pointerLockElement)document.exitPointerLock();
  const card=P2?`<div class="poster"><b>WANTED</b><small>dead or alive</small><div class="pf"></div><h3>${P2.nick}</h3><p>For ${P2.crime}.</p><p>Last seen ${P2.dir}.</p><big>${P2.reward} coins</big>${OUT.result==='alive'?'<p class="small">Brought in alive: a quarter more.</p>':''}</div>`:'<p>No posters today. Check back tomorrow.</p>';
  const btn=!P2?'':OUT.result?`<button class="btn pri" data-pa="claim">Claim the reward (${Math.round(P2.reward*(OUT.result==='alive'?1.25:1))} coins)</button>`:OUT.taken?`<p class="small">You took this poster. Follow the red marker. Knock them out to bring them in alive, or kill them.</p>`:`<button class="btn pri" data-pa="take">Take the poster</button>`;
  showScreen(`<div class="panel"><h2>Wanted posters</h2>${card}${btn}<button class="btn" data-pa="close">Close</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('[data-pa]');if(!b)return;sfx.ui();const a=b.dataset.pa;if(a==='close'){closePanel();return}
    if(a==='take'){OUT.taken=true;closePanel();toast('poster','You took the poster for '+P2.nick+'. They hide '+P2.dir+'. A red marker shows the way.',4500);return}
    if(a==='claim'){const n=Math.round(P2.reward*(OUT.result==='alive'?1.25:1));if(!isCreative())law.purse+=n;addStandings({settlers:OUT.result==='alive'?2:1,crown:OUT.result==='alive'?3:1},'bringing an outlaw to justice',{public:true});addRenown&&addRenown(2);crier(P2.nick+' was brought in '+(OUT.result==='alive'?'alive':'dead')+' by the steward.');toast('poster','The reeve pays you '+n+' coins.',3000);SFX.coins();OUT.poster=null;OUT.taken=false;OUT.result=null;OUT.last=gtime();OUT.claimed++;closePanel()}}}
{actionsFor=HH.host("actionsFor",actionsFor,"actionsFor#13");
HH.on("actionsFor:filter",function(o){try{if(tgt&&tgt.prop&&tgt.prop.tid==='noticeboard')o.push({n:'Wanted posters',ic:'',fn:openPosters})}catch(_){}return o},{id:"actionsFor@v101:8430",owner:"codex",order:8430,stage:"actionsFor#13",direct:0})}
function outSpawn(){const p=OUT.poster;const e=spawnCop(p.x,p.z,'sword',{});e.cop=null;e.outlaw={st:'idle',camp:{x:p.x,z:p.z},cd:1,koHp:70,ko:0,wp:null,sayT:0};e.v.name=p.nick;e.lawArm='sword';const dn=dnaOf(e);for(const k of Object.keys(dn.out))dn.out[k]=Object.assign({},dn.out[k],{top:'tunic',topC:1,cloak:true,head:'hood',headC:12,accC:1,apron:false});dn._v=(dn._v||0)+1;e.tint=[.25,.2,.16];e.hp=44;e.maxHp=44;OUT.e=e;return e}
function outDone(e,how){if(OUT.result)return;OUT.result=how;toast('poster',p0()+' is '+(how==='alive'?'out cold. They will be collected for the reeve.':'dead.')+' Claim the reward at the notice board or the constable desk.',4500);cbMsg(how==='alive'?'Captured alive':'Outlaw down','good');function p0(){return OUT.poster?OUT.poster.nick:'The outlaw'}}
function outlawAI(e,dt){const o=e.outlaw;if(e.stunT>0){e.stunT-=dt;e.dirx=e.dirz=0;return true}
  if(e.hp<=0&&e._dyT===undefined){e._dyT=.95;e._dyFwd=Math.random()<.5;e._dyFn=()=>{e._dyDone=1;e.corpse=45};e.lawArm=null;e.lawPose=null;outDone(e,'dead');return true}if(e._dyT!==undefined){e.dirx=e.dirz=0;return true}
  if(o.ko>0){o.ko-=dt;e.knT=Math.max(e.knT||0,.5);e.knD=1.7;e.dirx=e.dirz=0;e.lawPose=null;e.lawArm=null;if(o.ko<=0)e.dead=true;return true}
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;o.sayT-=dt;o.cd-=dt;e.wind=0;
  if(o.st==='idle'){if(!o.wp||Math.hypot(o.wp.x-e.x,o.wp.z-e.z)<1.2){const a=Math.random()*6.283;o.wp={x:o.camp.x+Math.cos(a)*5,z:o.camp.z+Math.sin(a)*5}}steer(e,o.wp.x,o.wp.z,1.4,dt);e.lawPose=null;
    if(d<16&&lawLOS(e.x,e.y+1.6,e.z,P.x,P.y+1.2,P.z)){o.st='fight';npcSay(e,pk(['You will never take me alive!','The reeve sent you? Ha!','Come on then, bounty dog!']),2600);SFX.draw(e.x,e.y+1.4,e.z)}return true}
  if(o.st==='flee'){steer(e,e.x-dx,e.z-dz,3.4,dt);e.lawPose=null;if(d>36){o.st='idle';e.x=o.camp.x;e.z=o.camp.z}return true}
  faceTo(e,dx,dz,10,dt);if(e.hp<(e.maxHp||44)*.3&&!o.fled&&Math.random()<.4){o.fled=1;o.st='flee';npcSay(e,'Enough! Mercy!',2200);return true}
  if(o.swingT>0){o.swingT-=dt;const k=1-o.swingT/1.0;e.lawPose={st:'swing',k};e.dirx=e.dirz=0;e.wind=k<.55?k:0;e.cad=o.dir;if(!o.hit&&k>=.55){o.hit=1;if(d<2.6&&(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d>.5){if(!cbDefend(e,12,'hit'))cbPlayerHurt(e,12,'sword')}}if(o.swingT<=0){o.cd=.9+Math.random()*1.2}return true}
  e.lawPose={st:'sword'};if(d>2.05)steer(e,P.x,P.z,d>4?3.4:2.3,dt);else if(d<1.3)steer(e,e.x-dx,e.z-dz,1.5,dt);else e.dirx=e.dirz=0;if(o.cd<=0&&d<2.4&&!e._disarm111){o.swingT=1.0;o.hit=0;o.dir=Math.random()<.6?0:Math.random()<.5?1:3}
  if(d>40){o.st='idle'}if(o.sayT<=0){o.sayT=6+Math.random()*4;if(Math.random()<.5)npcSay(e,pk(['Bleed, you dog!','I have killed better than you!','Is that all?']),2000)}return true}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8444). */ const _ai=cbAI;cbAI=function(e,dt){if(e.outlaw){if(e.corpse!==undefined){e.dirx=e.dirz=0;return true}return outlawAI(e,dt)}return _ai(e,dt)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8445). */ const _ke=killEnt;killEnt=function(e){if(e&&e.outlaw&&!e._dyDone){e.hp=0;e.bleed=null;return}return _ke(e)}}
{const _ho=cbHostile;cbHostile=function(e){if(e&&e.outlaw&&!e.dead&&e.outlaw.st==='fight'&&!(e.outlaw.ko>0))return true;return _ho(e)}}
{const _cr=cbResolve;cbResolve=function(sw){const e=cbTarget(sw.reach);const h0=e&&e.outlaw?e.hp:0,t0=e?e.hitT:0;const r=_cr(sw);if(e&&e.outlaw&&!e.dead&&(e.hp<h0||e.hitT!==t0)){const o=e.outlaw;if(o.st==='idle')o.st='fight';
  if(sw.cls.cls==='fists'&&!sw.w&&!o.ko){o.koHp-=(12+(skill('strength')||0)*1.5)*(sw.heavy?1.6:1);if(o.koHp<=0){o.ko=60;outDone(e,'alive')}}}return r}}
function outTick(dt){if(!running||!town.hall)return;if(!OUT.poster&&gtime()-OUT.last>1.5)outNew();const p=OUT.poster;if(!p||!OUT.taken||OUT.result)return;
  if((!OUT.e||OUT.e.dead)&&Math.hypot(P.x-p.x,P.z-p.z)<55)outSpawn()}

{const _ls=lawSave;lawSave=function(){const d=_ls();d.out={poster:OUT.poster,taken:OUT.taken,result:OUT.result,last:OUT.last,claimed:OUT.claimed};return d}}
{const _ll=lawLoad;lawLoad=function(d){_ll(d);const o=d&&d.out||{};OUT.poster=o.poster||null;OUT.taken=!!o.taken;OUT.result=o.result||null;OUT.last=o.last??-9;OUT.claimed=o.claimed||0;OUT.e=null}}
/* ---------- 8. decor to build ---------- */
defP('lamppost','Street Lantern','Decor',1,1,3,{cost:{stick:3,iron_ingot:1,coal:1},cmf:1,light:1,emit:12,desc:'An iron lantern on a post. Lights the street at night.'},[bx(0,0,0,.26,.18,.26,K.stoneD),bx(0,.18,0,.12,2.2,.12,K.iron),bx(.22,2.3,0,.5,.06,.06,K.iron),bx(.42,1.95,0,.24,.32,.24,K.iron),bx(.42,2.0,0,.17,.22,.17,K.flame,1),bx(.42,2.3,0,.3,.06,.3,K.dark)]);
defP('flowerbox','Flower Box','Decor',1,1,1,{cost:{planks:2,sapling:1},cmf:2,block:false,desc:'Bright flowers in a wooden box. Folk nearby are a little happier.'},[bx(0,0,0,.9,.32,.42,K.woodD),bx(0,.32,0,.82,.08,.36,K.dark),bx(-.28,.4,0,.2,.2,.2,K.pink),bx(0,.42,0,.2,.22,.2,K.gold),bx(.28,.4,0,.2,.2,.2,K.red),bx(-.14,.38,.1,.16,.14,.16,K.green),bx(.14,.38,-.1,.16,.14,.16,K.green)]);
defP('awning','Market Awning','Decor',2,1,3,{cost:{stick:4,fiber:6},cmf:2,block:false,desc:'A striped cloth awning on poles, for a market street.'},[bx(-.9,0,-.4,.08,2.3,.08,K.woodD),bx(.9,0,-.4,.08,2.3,.08,K.woodD),bx(-.9,0,.4,.08,2,.08,K.woodD),bx(.9,0,.4,.08,2,.08,K.woodD),bx(-.6,2.15,0,.6,.06,1.0,K.red),bx(0,2.17,0,.6,.06,1.0,K.white),bx(.6,2.15,0,.6,.06,1.0,K.red)]);
defP('haybale','Hay Bales','Decor',2,1,1,{cost:{wheat:6},cmf:1,desc:'A stack of hay. Smells of summer.'},[bx(-.45,0,0,.85,.5,.7,K.straw),bx(.45,0,0,.85,.5,.7,K.straw),bx(0,.5,0,.85,.5,.7,K.straw),bx(0,.74,-.36,.86,.04,.02,K.woodD),bx(-.45,.24,-.36,.86,.04,.02,K.woodD)]);
defP('barrels','Barrel Stack','Decor',2,1,2,{cost:{planks:4,iron_ingot:1},cmf:1,desc:'Ale and salted fish, by the look of it.'},[bx(-.45,0,0,.62,.8,.62,K.wood),bx(.45,0,0,.62,.8,.62,K.wood),bx(0,.8,0,.62,.8,.62,K.wood),bx(-.45,.2,0,.66,.06,.66,K.iron),bx(.45,.55,0,.66,.06,.66,K.iron),bx(0,1.2,0,.66,.06,.66,K.iron)]);
defP('signpost','Signpost','Decor',1,1,3,{cost:{planks:2,stick:2},cmf:1,block:false,desc:'Pointing the way to the market, the mill and the chapel.'},[bx(0,0,0,.12,2.4,.12,K.woodD),bx(.3,2.0,0,.7,.2,.05,K.wood),bx(-.25,1.65,0,.6,.18,.05,K.cream),bx(.2,1.3,0,.55,.18,.05,K.wood)]);
defP('bench2','Stone Bench','Decor',2,1,1,{cost:{cobble:6},cmf:3,desc:'A cool stone seat in the shade.'},[bx(-.7,0,0,.3,.4,.4,K.stoneD),bx(.7,0,0,.3,.4,.4,K.stoneD),bx(0,.4,0,1.9,.12,.5,K.stone)]);
defP('statue','Statue of the Steward','Decor',1,1,3,{cost:{cobble:14,iron_ingot:1},cmf:4,coin:40,desc:'You, in stone, looking as if you mean to stay. Raises land value and standing a little, and the townsfolk notice.'},[bx(0,0,0,1,.5,1,K.stoneD),bx(0,.5,0,.8,.12,.8,K.stone),bx(0,.62,0,.4,1.1,.3,K.stone),bx(-.27,1.2,0,.14,.5,.14,K.stone),bx(.27,1.2,0,.14,.5,.14,K.stone),bx(0,1.72,0,.3,.3,.3,K.stone),bx(0,2.02,0,.34,.08,.34,K.gold)]);
for(const id of['lamppost','flowerbox','awning','haybale','barrels','signpost','bench2','statue'])PROP_TYPES[id].parts=PROP_TYPES[id].parts.map(q=>q.slice());
/* ---------- 9. engine: sound sleeps in the background ---------- */
document.addEventListener('visibilitychange',()=>{try{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()}catch(_){}});
/* ---------- every frame ---------- */
{HH.on("vibeTick:filter",function(__hhResult,dt){try{if(!inMenu&&!paused){convTick(dt);reactTick(dt);outTick(dt)}bubTick()}catch(err){logErr&&logErr(err&&err.message,'v25')}},{id:"vibeTick@v101:8467",owner:"codex",order:8467,stage:"vibeTick#7",direct:1})}

/* ===================== v26: LIFE, CLOTH, FOOTWORK AND FURNISHING =====================
   1. Cloth and hair that move: skirts, aprons, cloaks, veils, tippets and long hair swing on a spring driven by how
      the person walks, turns and stops, plus a breeze (the vertex shader bends them, so it costs almost nothing).
   2. Fourteenth century wardrobe for Create a Sim: surcoat, kirtle, cotehardie with buttons and tippets; veil and
      wimple, chaperon, kettle helm, crown; pageboy, plaits, wavy, coronet braids, shaggy.
   3. Folk notice you: heads turn to look at you, bodies bank into turns and lean into a run (see poseBones).
   4. Footwork in fights (Red Dead and Kingdom Come): circling, a quick backstep when you wind up, follow up
      punches, taunts; outlaws circle too. Weapon swings leave a smear in first person.
   5. Furnishing like The Sims 4 on console: catalogue sections, Move and Copy (eyedropper), bumpers rotate,
      the D pad browses, a pop and a puff of dust when something lands.
   6. Mobile: villagers() is cached per frame, sway is skipped far away, bigger touch targets. */

/* ---------- 1. cloth and hair weights (stored in the fractional part of the bone index) ---------- */
function hflex(p,b){const H=HFX,D=H.D;let w=0;const k=H.k;
  if(k==='skirt'){if(b!==0)return 0;w=-p[1]/(D.legLen*.9)}
  else if(k==='cloak'){if(b!==1)return 0;w=(D.torso*.8-p[1])/(D.torso*.8+D.legLen*.62)}
  else if(k==='hair'){if(b!==2||p[2]<-.02)return 0;w=(D.headH*.45-p[1])/(D.headH*.45+D.neck+.2)*.75}
  else if(k==='plait'){if(b!==2)return 0;w=(D.headH*.3-p[1])/(D.headH*.3+D.neck+.3)*.8}
  else if(k==='tip'){if(b!==3&&b!==5)return 0;w=(-D.ua*.8-p[1])/.36*.85}
  return .42*Math.max(0,Math.min(1,w))}
const HBZ=[0,0,0];
function hBreeze(t,o){if(!isFinite(t))t=performance.now()/1000;const k=S.reduce?.35:1;HBZ[0]=Math.sin(t*1.13)*.011*k;HBZ[1]=0;HBZ[2]=Math.cos(t*.79)*.008*k;return HBZ}
const LIFE={f:0};
function windVec(t){const g=(typeof WX!=='undefined'&&WX&&(WX.storm||WX.rain))?2.2:1;return[(.012+Math.sin(t*.31)*.008)*g,(Math.cos(t*.23)*.009)*g]}
/* per person springs: hem and hair trail behind motion, fling outward on a turn, sway with each step */
function lifeOpts(e,o,d2){if(!o)return;const now=performance.now()/1000;const L=e._lf||(e._lf={t:now,y:e.yaw||0,tr:0,lk:0,sx:0,sz:0,vx:0,vz:0,sw:[0,0,0]});
  let dt=now-L.t;L.t=now;if(!(dt>0))dt=.016;dt=Math.min(.1,dt);
  const vx=e.vx||0,vz=e.vz||0,sp=Math.hypot(vx,vz);let dy=(e.yaw||0)-L.y;while(dy>Math.PI)dy-=6.2832;while(dy<-Math.PI)dy+=6.2832;L.y=e.yaw||0;
  L.tr+=(dy/dt-L.tr)*Math.min(1,dt*8);o.turn=L.tr;o.spd=sp;
  if(d2<(typeof PQ!=='undefined'?PQ.sway:420)){const W=windVec(now),ph=e.anim||0;const fx=-Math.sin(e.yaw||0),fz=-Math.cos(e.yaw||0);
    let tx=-vx*.055+W[0]+(-fz)*L.tr*.03,tz=-vz*.055+W[1]+fx*L.tr*.03;const fwd=.012+(sp>.25?.018:.008);tx+=fx*fwd;tz+=fz*fwd;if(sp>.3){tx+=-vz/sp*Math.sin(ph)*.034;tz+=vx/sp*Math.sin(ph)*.034}
    const K=58,C=7.5;L.vx+=(K*(tx-L.sx)-C*L.vx)*dt;L.vz+=(K*(tz-L.sz)-C*L.vz)*dt;L.sx+=L.vx*dt;L.sz+=L.vz*dt;
    const m=Math.hypot(L.sx,L.sz);if(m>.2){L.sx*=.2/m;L.sz*=.2/m}const red=S.reduce?.5:1;if(!isFinite(L.sx)||!isFinite(L.sz)){L.sx=L.sz=L.vx=L.vz=0}L.sw[0]=L.sx*red;L.sw[1]=0;L.sw[2]=L.sz*red;o.sw=L.sw}
  /* heads turn toward you when you come close, like folk in Red Dead glancing at a stranger */
  if(!o.fight&&!bmOn&&e.type==='villager'&&e.v&&!e.v.sleeping){const dx=P.x-e.x,dz=P.z-e.z,dd=Math.hypot(dx,dz);let want=0,diff=0;
    if(dd<6.5&&dd>.4){diff=Math.atan2(-dx,-dz)-(e.yaw||0);while(diff>Math.PI)diff-=6.2832;while(diff<-Math.PI)diff+=6.2832;if(Math.abs(diff)<1.9)want=1}
    L.lk+=(want-L.lk)*Math.min(1,dt*2.6);if(want)L.ld=diff;if(L.lk>.02)o.look=(o.look||0)+Math.max(-1.05,Math.min(1.05,L.ld||0))*L.lk*.85}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:8506). */ const _hd=humanDraw;humanDraw=function(e,mvf,fadeA,sunF,bl){const n=HU.q.length;const r=_hd(e,mvf,fadeA,sunF,bl);if(HU.q.length>n){const q=HU.q[HU.q.length-1];if(q&&q.e===e){const dx=e.x-camEx,dz=e.z-camEz;try{lifeOpts(e,q.o,dx*dx+dz*dz)}catch(_){}}}return r}}
{const _cd=cannibalDraw;cannibalDraw=function(e,mvf,fadeA,sunF,bl){const n=HU.q.length;const r=_cd(e,mvf,fadeA,sunF,bl);if(HU.q.length>n){const q=HU.q[HU.q.length-1];if(q&&q.e===e){const dx=e.x-camEx,dz=e.z-camEz;try{lifeOpts(e,q.o,dx*dx+dz*dz)}catch(_){}}}return r}}

/* ---------- 2. the fourteenth century wardrobe ---------- */
TOPS.push('surcoat','kirtle','cotehardie');Object.assign(TOP_NAMES,{surcoat:'Surcoat',kirtle:'Kirtle',cotehardie:'Cotehardie'});
HATS.push('veil','chaperon','kettle','crown');Object.assign(HAT_NAMES,{veil:'Veil and wimple',chaperon:'Chaperon',kettle:'Kettle helm',crown:'Crown'});
HAIRS.push('pageboy','plaits','wavy','coronet','shaggy');Object.assign(HAIR_STYLE_NAMES,{pageboy:'Pageboy',plaits:'Plaits',wavy:'Long waves',coronet:'Coronet braids',shaggy:'Shaggy'});
const XTOP=new Set(['surcoat','kirtle','cotehardie']),XHAT=new Set(['veil','chaperon','kettle','crown']),XHAIR=new Set(['pageboy','plaits','wavy','coronet','shaggy']);
function casExtras(M,D,dn,age,out){const T=D.torso,hk=D.headH/.235,top=DYES[out.topC]||DYES[0],acc=DYES[out.accC]||DYES[2],hat=DYES[out.headC]||DYES[14],hc=hairCol(dn,age??30);
  const metal=[.6,.61,.64],gold=[.9,.74,.3],linen=[.95,.94,.89],leather=[.3,.2,.12];const kid=(age??30)<13;
  const hatOn=['hood','coif','cap','straw','veil','kettle','chaperon'].includes(out.head);const coverTail=['veil','hood','coif'].includes(out.head);
  const shell=(k,mask,bump,col)=>hSph(M,2,d=>{let f=k;if(bump)f+=Math.max(0,Math.sin(d[0]*19+d[2]*11)*Math.sin(d[1]*17+d[2]*7))*bump;return headFn(d,D,dn,f)},d=>sc3(col||hc,.92+d[1]*.08),{ring:12,seg:18,mask,nfn:d=>d});
  const capMask=(front,side,back)=>d=>{if(d[2]<-.35)return d[1]>front;if(d[2]<.3)return d[1]>side;return d[1]>back};
  const chestZ=-(D.chD+D.bust+D.pec)-(D.bust+D.pec)*.7;
  /* tops */
  if(out.top==='surcoat'){const s=1.06;
    hTube(M,1,[{y:-.01,rx:D.waH*s+.008,rz:D.waD*s+.008},{y:T*.45,rx:(D.waH+D.shH*.88)/2*s,rz:D.chD*s+.008,cz:-D.bust*.4},{y:T*.66,rx:D.shH*.86*s,rz:(D.chD+D.bust+D.pec)*s,cz:-(D.bust+D.pec)*.7},{y:T*.88,rx:D.shH*.92,rz:D.chD*.9}],()=>acc,{seg:14});
    const cz=chestZ*1.06-.004;hEll(M,1,[0,T*.52,cz+.02],[.024,T*.25,.006],out.accC===14?[.7,.12,.1]:linen,{seg:6,ring:4});hEll(M,1,[0,T*.64,cz],[D.shH*.42,.022,.006],out.accC===14?[.7,.12,.1]:linen,{seg:6,ring:4});
    HFX={D,k:'skirt'};for(const[a0,a1]of[[Math.PI*1.1,Math.PI*1.9],[Math.PI*.1,Math.PI*.9]])hTube(M,0,[{y:.07,rx:D.waH+.02,rz:D.waD+.02},{y:0,rx:D.hipH+.025,rz:D.waD*1.1+.03},{y:-D.thigh*.95,rx:D.hipH+.09,rz:D.waD*1.15+.1}],(i)=>i>=2?sc3(acc,.86):acc,{seg:8,a0,a1});HFX=null;
    hTube(M,0,[{y:.045,rx:D.waH+.026,rz:D.waD+.026},{y:.075,rx:D.waH+.026,rz:D.waD+.026}],()=>leather,{seg:14})}
  if(out.top==='kirtle'&&!HMB.on){for(let k=0;k<7;k++){const y=T*(.22+k*.075),zf=-(D.chD+D.bust*(k>3?1:.5))-.004-(k>3?D.bust*.6:0);hEll(M,1,[(k%2?.012:-.012),y,zf],[.016,.005,.005],sc3(acc,.7),{seg:6,ring:3})}
    hTube(M,0,[{y:-.02,rx:D.hipH+.022,rz:D.waD*1.1+.03},{y:.005,rx:D.hipH+.02,rz:D.waD*1.1+.028}],()=>gold,{seg:14});
    HFX={D,k:'skirt'};for(let k=0;k<5;k++)hEll(M,0,[-.04,-.04-k*.06,-(D.waD*1.12+.04)],[.012,.026,.01],k===4?gold:sc3(gold,.8),{seg:6,ring:3});HFX=null;
    for(const bf of[4,6])for(let k=0;k<4;k++)hEll(M,bf,[0,-.03-k*D.fa*.2,-D.faR*.95],[.007,.007,.005],gold,{seg:5,ring:3})}
  if(out.top==='cotehardie'&&!HMB.on){for(let k=0;k<9;k++){const y=T*(.06+k*.1),zf=y>T*.4?chestZ*.98-.004:-(D.waD+(D.chD-D.waD)*(y/(T*.4)))-.006;hEll(M,1,[0,y,zf],[.009,.009,.007],metal,{seg:6,ring:3})}
    for(let k=0;k<12;k++){const a=k/12*Math.PI*2;hEll(M,0,[Math.cos(a)*(D.hipH+.02),-.035,Math.sin(a)*(D.waD*1.1+.03)],[.022,.016,.012],k%2?gold:sc3(leather,1.2),{seg:6,ring:3})}
    HFX={D,k:'tip'};for(const bu of[3,5])hTube(M,bu,[{y:-D.ua*.78,rx:D.uaR*1.08,rz:D.uaR*1.06},{y:-D.ua*.95,rx:.028,rz:.012,cz:D.uaR*.9},{y:-D.ua-.3,rx:.02,rz:.008,cz:D.uaR*1.2}],(i)=>i?linen:acc,{seg:6});HFX=null}
  /* headwear */
  if(out.head==='veil'){shell(1.1,d=>!(d[2]<-.3&&d[1]>-.62&&d[1]<.56&&Math.abs(d[0])<.6),0,linen);
    hTube(M,2,[{y:D.headH*.12,rx:.1*hk,rz:.108*hk},{y:-D.neck*.5,rx:D.neckR*1.5,rz:D.neckR*1.5},{y:-D.neck-.035,rx:D.shH*.66,rz:D.chD*.86}],()=>linen,{seg:12});
    shell(1.15,d=>d[1]>.28||(d[2]>.05&&d[1]>-.5),0,hat);
    HFX={D,k:'hair'};hTube(M,2,[{y:D.headH*.7,rx:.122*hk,rz:.12*hk,cz:.012},{y:D.headH*.25,rx:.13*hk,rz:.1*hk,cz:.04},{y:-D.neck-.06,rx:D.shH*.7,rz:.07,cz:.08},{y:-D.neck-.2,rx:D.shH*.72,rz:.05,cz:.11}],(i)=>i>=3?sc3(hat,.88):hat,{seg:12,a0:-.08,a1:Math.PI+.08});HFX=null}
  if(out.head==='chaperon'){shell(1.1,d=>d[1]>.32,0,hat);for(let k=0;k<14;k++){const a=k/14*Math.PI*2;const p=headFn([Math.cos(a)*.86,.42,Math.sin(a)*.86],D,dn,1.16);hEll(M,2,p,[.05,.04,.05],sc3(hat,k%2?.9:1),{seg:7,ring:4})}
    HFX={D,k:'plait'};hTube(M,2,[{y:D.headH*.82,rx:.05,rz:.04,cx:.11*hk,cz:.03},{y:D.headH*.4,rx:.06,rz:.035,cx:.15*hk,cz:.07},{y:-D.neck,rx:.05,rz:.03,cx:.17*hk,cz:.09},{y:-D.neck-.16,rx:.035,rz:.02,cx:.18*hk,cz:.1}],()=>sc3(hat,.86),{seg:8,capBot:true});HFX=null}
  if(out.head==='kettle'){shell(1.14,d=>d[1]>.12,0,metal);hEll(M,2,[0,D.headH*.64,0],[.21*hk,.013,.22*hk],sc3(metal,.85),{seg:16,ring:3});
    hTube(M,2,[{y:D.headH*.6,rx:.21*hk,rz:.22*hk},{y:D.headH*.66,rx:.212*hk,rz:.222*hk}],()=>sc3(metal,.7),{seg:16});for(let k=0;k<8;k++){const a=k/8*Math.PI*2;const p=headFn([Math.cos(a)*.9,.32,Math.sin(a)*.9],D,dn,1.16);hEll(M,2,p,[.008,.008,.008],sc3(metal,.6),{seg:5,ring:3})}}
  if(out.head==='crown'){hTube(M,2,[{y:D.headH*.72,rx:.114*hk,rz:.126*hk},{y:D.headH*.84,rx:.116*hk,rz:.128*hk}],()=>gold,{seg:16});
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2-Math.PI/2;hEll(M,2,[Math.cos(a)*.115*hk,D.headH*.9,Math.sin(a)*.127*hk],[.014,.045,.014],gold,{seg:6,ring:4});hEll(M,2,[Math.cos(a)*.115*hk,D.headH*.95,Math.sin(a)*.127*hk],[.012,.012,.012],k%2?[.75,.12,.15]:[.2,.35,.8],{seg:6,ring:3})}}
  /* hair */
  const hs=(typeof phase3Hair==='function')?'bald':dn.hair&&dn.hair.style;if(kid&&hs==='coronet'){}
  if(hs==='pageboy'){if(!hatOn)shell(1.075,capMask(.3,-.42,-.5));if(!coverTail)hTube(M,2,[{y:D.headH*.24,rx:.117*hk,rz:.124*hk},{y:D.headH*.17,rx:.113*hk,rz:.12*hk},{y:D.headH*.13,rx:.1*hk,rz:.108*hk}],()=>sc3(hc,.9),{seg:14,a0:-.3,a1:Math.PI+.3})}
  if(hs==='plaits'){if(!hatOn)shell(1.07,capMask(.38,-.2,-.5));if(!coverTail){HFX={D,k:'plait'};for(const sd of[-1,1])for(let k=0;k<8;k++){const y=D.headH*.3-k*.052,z=.03-k*.012;hEll(M,2,[sd*(.088*hk+k*.004),y,z],[.025-k*.0012,.03,.024-k*.001],sc3(hc,k%2?.88:1),{seg:7,ring:4})}
    for(const sd of[-1,1])hEll(M,2,[sd*(.088*hk+.032),D.headH*.3-8*.052,.03-8*.012],[.014,.014,.014],out.accC!=null?acc:[.6,.2,.2],{seg:6,ring:3});HFX=null}}
  if(hs==='wavy'){if(!hatOn)shell(1.08,capMask(.34,-.35,-.6),.035);if(!coverTail){HFX={D,k:'hair'};const R=(y,r)=>r*(1+Math.sin(y*38)*.07);
    hTube(M,2,[{y:D.headH*.55,rx:.104*hk,rz:.092*hk,cz:.035},{y:D.headH*.1,rx:R(.1,.112*hk),rz:.085*hk,cz:.05},{y:-D.neck-.05,rx:R(.2,.12*hk),rz:.065,cz:.075},{y:-D.neck-.18,rx:R(.3,.11*hk),rz:.05,cz:.09},{y:-D.neck-.3,rx:.085*hk,rz:.035,cz:.1}],(i)=>sc3(hc,i%2?.9:1),{seg:12,a0:-.15,a1:Math.PI+.15});HFX=null}}
  if(hs==='coronet'){if(!hatOn)shell(1.06,capMask(.36,-.2,-.45));if(!hatOn||out.head==='crown')for(let k=0;k<16;k++){const a=k/16*Math.PI*2;const p=headFn([Math.cos(a)*.8,.52,Math.sin(a)*.8],D,dn,1.09);hEll(M,2,p,[.024,.02,.024],sc3(hc,k%2?.86:1.02),{seg:6,ring:4})}}
  if(hs==='shaggy'){if(!hatOn)shell(1.09,capMask(.36,-.15,-.5),.07);if(!coverTail){HFX={D,k:'hair'};hTube(M,2,[{y:D.headH*.35,rx:.112*hk,rz:.1*hk,cz:.04},{y:-D.neck*.2,rx:.11*hk,rz:.075,cz:.06},{y:-D.neck*.75,rx:.1*hk,rz:.05,cz:.075}],(i)=>sc3(hc,i?.86:1),{seg:12,a0:-.05,a1:Math.PI+.05});HFX=null}}}
{buildHuman=HH.host("buildHuman",buildHuman,"buildHuman#14");
HH.on("buildHuman:filter",function(r,dn,age,ok){const out=(dn.out&&dn.out[ok])||(dn.out&&dn.out.everyday);if(!out)return r;const hs=dn.hair&&dn.hair.style;
  if(!(XTOP.has(out.top)||XHAT.has(out.head)||XHAIR.has(hs)))return r;const M=HB();try{casExtras(M,r.D,dn,age,out)}catch(err){console.warn('cas extras',err)}HFX=null;if(!M.v.length)return r;
  const v=new Float32Array(r.v.length+M.v.length);v.set(r.v);v.set(M.v,r.v.length);return{D:r.D,v,n:v.length/10}},{id:"buildHuman@v101:8553",owner:"lead",order:8553,stage:"buildHuman#14",direct:3})}
/* villagers dress from the new wardrobe now and then */
{const _rd=randomDNA;randomDNA=function(sex,o){const d=_rd(sex,o);try{const fem=sex==='f';const ev=d.out&&d.out.everyday;
  if(Math.random()<.32)d.hair.style=pick(fem?['plaits','wavy','coronet','plaits']:['pageboy','shaggy','pageboy']);
  if(ev){if(fem){if(Math.random()<.28)ev.top='kirtle';if(Math.random()<.18&&ev.head==='none')ev.head='veil'}else{const r=Math.random();if(r<.12)ev.top='surcoat';else if(r<.27)ev.top='cotehardie';if(Math.random()<.14&&ev.head==='none')ev.head='chaperon'}
    const cold=d.out.cold;if(cold&&!fem&&ev.head==='chaperon'&&Math.random()<.6)cold.head='chaperon';const fe=d.out.feast;if(fe&&ev.top==='cotehardie')fe.top='cotehardie'}}catch(_){}return d}}

/* ---------- 4. footwork in a fight ---------- */
const FOOT_TAUNT=['Come on, then!','Is that all you have got?','My old nan hits harder.','Hold still, you!','Too slow!','You fight like a goose.','Swing, if you dare.','On your feet!','I have seen children last longer.','Stop dancing and hit me.'];
function cbFoot(e,dt,d,dx,dz,lo,hi,dodge){const F=e._ft||(e._ft={sd:Math.random()<.5?1:-1,t:.8+Math.random()*1.4,bs:0,sw:null,tt:3+Math.random()*4});
  F.t-=dt;if(F.t<=0){F.t=.8+Math.random()*1.6;F.sd=Math.random()<.22?0:(Math.random()<.5?1:-1)}
  const s=CB.swing;if(s&&s!==F.sw&&s.t<s.wind*.85&&d<(s.reach||2)+.7&&cbFacingE(e)){F.sw=s;if(Math.random()<dodge){F.bs=.26;burstCol(e.x,e.y+.1,e.z,[.62,.56,.46],S.reduce?2:5,1.6);try{SFX.whoosh(false,false)}catch(_){}}}
  if(F.bs>0){F.bs-=dt;e.dirx=-dx/d;e.dirz=-dz/d;e.wantSp=4.4;e._faceP=true;return'back'}
  if(!F.sd||d<lo||d>hi)return null;const mid=(lo+hi)/2,rad=Math.max(-.7,Math.min(.7,(d-mid)*1.4));const ax=-dz/d*F.sd+dx/d*rad,az=dx/d*F.sd+dz/d*rad;const l=Math.hypot(ax,az)||1;
  e.dirx=ax/l;e.dirz=az/l;e.wantSp=1.2;e._faceP=true;return'strafe'}
function cbFacingE(e){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;return(fx*dx+fz*dz)/l>.55}
function cbTaunt(e,dt,d){const F=e._ft;if(!F)return;F.tt-=dt;if(F.tt>0)return;F.tt=6+Math.random()*7;if(CB.swing||d>4)return;if(Math.random()<.6){npcSay(e,pick(FOOT_TAUNT),1800);e._tauntU=cbNow()+1.3}}
{cbAI=HH.host("cbAI",cbAI,"cbAI#15");
HH.on("cbAI:filter",function(r,e,dt){if(!r||e.dead)return r;try{const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;const b=e.brawl;
    if(b&&!(b.ko>0)&&!(e.stunT>0)&&!e.flee){
      /* Red Dead brawlers throw two or three in a row: when a punch ends, sometimes the next comes straight away */
      if(b._pst==='wind'&&b.st==='guard'){if((b._cmb||0)<2&&Math.random()<(hasT(e,'hotheaded')?.5:.33)){b.cd=.16+Math.random()*.12;b._cmb=(b._cmb||0)+1}else b._cmb=0}b._pst=b.st;
      if(b.st==='guard'){cbFoot(e,dt,d,dx,dz,1.15,1.95,.16+(hasT(e,'brave')?.08:0));cbTaunt(e,dt,d)}}
    else if(e.outlaw&&e.outlaw.st==='fight'&&!(e.outlaw.swingT>0)&&!(e.outlaw.ko>0)&&e._dyT===undefined&&e.lawPose&&e.lawPose.st==='sword'&&!e.dirx&&!e.dirz)cbFoot(e,dt,d,dx,dz,1.3,2.1,.28)}catch(_){}return r},{id:"cbAI@v101:8572",owner:"lead",order:8572,stage:"cbAI#15",direct:2})}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8578). */ const _cp=cbPoseOf;cbPoseOf=function(e){if(e&&e._tauntU&&e.brawl&&e.brawl.st==='guard'&&cbNow()<e._tauntU)return{st:'argue',k:1};return _cp(e)}}
/* the weapon leaves a pale smear through the strike, so a swing reads at a glance on a small screen */
const VTR={h:[],sw:null};
function vmGhost(G,ox,oy,oz,sx,sy,sz,col,al,vb){const[a,b,c]=G.R;const lx=G.p[0]+a[0]*ox+b[0]*oy+c[0]*oz,ly=G.p[1]+a[1]*ox+b[1]*oy+c[1]*oz,lz=G.p[2]+a[2]*ox+b[2]*oy+c[2]*oz;
  const R=vb.r,U=vb.u,F=vb.f;const W=v=>[R[0]*v[0]+U[0]*v[1]+F[0]*v[2],R[1]*v[0]+U[1]*v[1]+F[1]*v[2],R[2]*v[0]+U[2]*v[1]+F[2]*v[2]];const A=W(a),B=W(b),C=W(c),T=W([lx,ly,lz]);
  VMM[0]=A[0]*sx;VMM[1]=A[1]*sx;VMM[2]=A[2]*sx;VMM[3]=0;VMM[4]=B[0]*sy;VMM[5]=B[1]*sy;VMM[6]=B[2]*sy;VMM[7]=0;VMM[8]=C[0]*sz;VMM[9]=C[1]*sz;VMM[10]=C[2]*sz;VMM[11]=0;VMM[12]=(vb.origin?vb.origin[0]:camEx)+T[0];VMM[13]=(vb.origin?vb.origin[1]:camEy)+T[1];VMM[14]=(vb.origin?vb.origin[2]:camEz)+T[2];VMM[15]=1;
  gl.uniformMatrix4fv(progE.u.uModel,false,VMM);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],al);gl.uniform1f(progE.u.uEmit,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
const VTR_SPEC={sword:[.46,.74,.05],axe:[.5,.16,.14],dagger:[.15,.2,.036],mace:[.5,.16,.13],pick:[.5,.1,.34]};
function vmTrail(vb){const s=CB.swing,w=cbWeapon();if(bmOn||IN.on||!running||S.viewmodel===false||S.reduce||(P.riding&&!CB.lock)||!s||!w||cbBow()||(LAW.hands>0||LAW.vm)){VTR.h.length=0;VTR.sw=null;return}
  const spec=VTR_SPEC[w.tool.type];if(!spec)return;if(VTR.sw!==s){VTR.sw=s;VTR.h.length=0}const pose=vmPose();VTR.h.push({p:pose.p.slice(),r:pose.r.slice()});if(VTR.h.length>7)VTR.h.shift();
  if(s.t<s.wind*.8||s.t>s.wind+.3||VTR.h.length<3)return;
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const n=VTR.h.length,fade=1-Math.max(0,(s.t-s.wind)/.3);
  for(let i=0;i<n-1;i++){const H=VTR.h[i];const G={p:H.p,R:vmEuler(H.r[0],H.r[1],H.r[2])};vmGhost(G,0,spec[0],0,spec[2]*1.5,spec[1],.012,s.heavy?[1,.9,.75]:[.96,.97,1],(i+1)/n*.3*fade,vb)}
  gl.depthMask(true);gl.uniform1f(progE.u.uEmit,0)}
{drawViewModel=HH.host("drawViewModel",drawViewModel,"drawViewModel#16");
HH.on("drawViewModel:filter",function(r,vb,sk,amb,fogNear,fogFar,fogCol){try{vmTrail(vb)}catch(_){}return r},{id:"drawViewModel@v101:8593",owner:"lead",order:8593,stage:"drawViewModel#16",direct:6})}

/* ---------- 5. furnishing like The Sims 4 on console ---------- */
const FU={cat:'all',mode:null,skip:false};
const FURN_CATS=[['all','All'],['seat','Beds and seats'],['store','Tables and storage'],['light','Fire and light'],['decor','Decor'],['yard','Yard and garden']];
function furnCat(p){const id=p.id||'';if(/bed|chair|stool|bench|cradle|throne|cot|seat|pew/.test(id))return'seat';if(/table|chest|shelf|barrel|keg|crate|cupboard|wardrobe|desk|ledger|basket|rack|loom/.test(id))return'store';
  if(/hearth|torch|lamp|candle|lantern|brazier|fire|oven|stove/.test(id))return'light';if(/plant|flower|hay|well|statue|sign|awning|fence|orchard|compost|bucket|rain|garden|bale|trough|bird|hive/.test(id))return'yard';return'decor'}
function furnItems(cat){return PROP_LIST.filter(p=>(p.cat==='Home'||p.cat==='Decor')&&p.id!=='door'&&(cat==='all'||furnCat(p)===cat))}
function furnOrdered(){const out=[];for(const[k]of FURN_CATS)if(k!=='all')out.push(...furnItems(k));return out}
function furnPick(p,quiet){bm.propSel=p.id;bm.propRot=bm.propRot&3;bm.ghost=bm.hover||bm.ghost||[Math.floor(bm.fx),Math.floor(bm.fz)];setInfo((p.desc||p.label)+(isCreative()?'':'. Needs '+costText(p.cost)));renderOpts();refreshConfirm();if(!quiet)try{sfx.ui()}catch(_){}}
function furnRows(row){const r0=row();for(const[k,n]of FURN_CATS){if(!furnItems(k).length)continue;r0.appendChild(chip(n,FU.cat===k,()=>{FU.cat=k;try{sfx.ui()}catch(_){}renderOpts()}))}
  const r1=row();r1.appendChild(chip(' Move',FU.mode==='move',()=>{FU.mode=FU.mode==='move'?null:'move';setInfo(FU.mode?'Move: tap any furniture to pick it up, then put it somewhere new. Moving is free.':'');renderOpts()},'fmode'));
  r1.appendChild(chip(' Copy',FU.mode==='copy',()=>{FU.mode=FU.mode==='copy'?null:'copy';setInfo(FU.mode?'Copy: tap any furniture to pick the same piece, turned the same way.':'');renderOpts()},'fmode'));
  r1.appendChild(chip('&#8635; Turn',false,()=>furnRot(1),'fmode'));
  const r4=row();for(const p of furnItems(FU.cat))r4.appendChild(chip(p.label,bm.propSel===p.id,()=>furnPick(p)))}
function furnAt(c){const p=propAtTap(c);if(!p||!p.t||p.bpid||!(p.t.cat==='Home'||p.t.cat==='Decor'))return null;return p}
function furnGrab(p,mode,pad){const t=p.t;if(mode==='copy'){bm.propSel=t.id;bm.propRot=p.rot&3;FU.mode=null;if(FU.cat!=='all'&&furnCat(t)!==FU.cat)FU.cat='all';bm.ghost=[p.x,p.z];renderOpts();refreshConfirm();toast('fu','Copied: '+t.label+'.',1500);try{sfx.ui()}catch(_){}if(pad)FU.skip=true;return}
  if(!isCreative()&&S.buildCost!=='free'){for(const k in t.cost)giveItem(k,t.cost[k],true);if(t.coin)town.coin+=t.coin}
  removeProp(p,false);HH.run('prop:pickup',{prop:p,actor:P,reason:'move'});bm.propSel=t.id; /* v105 codex: copies do not emit pickup. */bm.propRot=p.rot&3;bm.level=Math.max(1,p.y-1);bm.ghost=[p.x,p.z];FU.mode=null;if(FU.cat!=='all'&&furnCat(t)!==FU.cat)FU.cat='all';
  try{burstCol(p.cx,p.y+.2,p.cz,[.8,.72,.6],S.reduce?3:7,2);SFX.pop(p.cx,p.y+.5,p.cz)}catch(_){}ovDirty=true;renderOpts();refreshConfirm();toast('fu','Picked up the '+t.label.toLowerCase()+'. Put it down anywhere.',2200);if(pad)FU.skip=true}
function furnRot(dir){bm.propRot=(bm.propRot+dir+4)&3;refreshConfirm();try{sfx.ui()}catch(_){}}
function furnCycle(dir){const L=FU.cat==='all'?furnOrdered():furnOrdered();if(!L.length)return;let i=L.findIndex(p=>p.id===bm.propSel);i=i<0?(dir>0?0:L.length-1):(i+dir+L.length)%L.length;const p=L[i];
  if(FU.cat!=='all')FU.cat=furnCat(p);furnPick(p,true);try{sfx.ui()}catch(_){}const cn=(FURN_CATS.find(c=>c[0]===furnCat(p))||[0,''])[1];toast('fu',p.label+' ('+cn+')',1100)}
{const _bd=bmDown;bmDown=function(e){if(FU.mode&&bm.tool==='build'&&bm.sub==='furn'&&bm.pointers.size===0&&!(e.pointerType==='mouse'&&e.button>0)){const c=cellFor(e.clientX,e.clientY);const p=c&&furnAt(c);
    if(p){furnGrab(p,FU.mode,e.pointerId===77);return}if(c){toast('fu','Nothing there to '+(FU.mode==='move'?'move':'copy')+'. Aim at a piece of furniture.',1600);return}}return _bd(e)}}
function placeJuice(p){try{burstCol(p.cx,p.y+.15,p.cz,[.84,.76,.62],S.reduce?4:10,2.4);SFX.pop(p.cx,p.y+.5,p.cz);if(PAD.on)rumble(.15,.35,70);buzz(10)}catch(_){}}
{const _pg=placeGhost;placeGhost=function(){if(FU.skip){FU.skip=false;return}const n=props.length;const r=_pg.apply(this,arguments);if(props.length>n)placeJuice(props[props.length-1]);return r}}
{const _tb=tvBrush;tvBrush=function(){if(bm.tool==='build'&&bm.sub==='furn'){FU.mode=FU.mode==='move'?null:'move';renderOpts();toast('fu',FU.mode?'Move: '+bn(0)+' on any furniture to pick it up.':'Move off.',1800);return}return _tb()}}
{const _pt=padTV;padTV=function(B,pr,rl,lx,ly,rx,ry,dt,g){if(!(bm.tool==='build'&&bm.sub==='furn')||PAD.wheel!=null)return _pt(B,pr,rl,lx,ly,rx,ry,dt,g);const eat=[];
  if(pr(4)){furnRot(-1);eat.push(4)}if(pr(5)){furnRot(1);eat.push(5)}if(pr(12)){furnCycle(-1);eat.push(12)}if(pr(13)){furnCycle(1);eat.push(13)}
  if(pr(11)){FU.mode=FU.mode==='copy'?null:'copy';renderOpts();toast('fu',FU.mode?'Copy: '+bn(0)+' on any furniture to take the same piece.':'Copy off.',1800);eat.push(11)}
  return _pt(B,i=>eat.includes(i)?false:pr(i),rl,lx,ly,rx,ry,dt,g)}}
{const _og=openPadGuide;openPadGuide=function(first){const r=_og(first);try{if((PAD.pgt||'connect')==='town'){const b=document.querySelector('#padGuide .pgbody');if(b&&!b.querySelector('.furng'))b.insertAdjacentHTML('beforeend',`<div class="furng"><h3>Furnish (like The Sims 4 on PS4)</h3><div class="pgr"><b>${bn(4)} ${bn(5)}</b><span>Turn the piece you are holding.</span></div><div class="pgr"><b>${bn(12)} ${bn(13)}</b><span>Browse the catalogue, section by section.</span></div><div class="pgr"><b>${bn(3)}</b><span>Move: pick up furniture that is already down. Free.</span></div><div class="pgr"><b>${bn(11)}</b><span>Copy (eyedropper): take the same piece as one you aim at.</span></div><div class="pgr"><b>${bn(0)}</b><span>Put it down.</span></div></div>`)}}catch(_){}return r}}

/* ---------- 6. mobile: one villager list per frame ---------- */
{HH.on("vibeTick:before",function(){LIFE.f++;},{id:"vibeTick@v101:8628",owner:"lead",order:-8628,stage:"vibeTick#7",direct:null})}
/* v64: same-count load/legacy replacement must invalidate the per-frame list too. */
{const _v=villagers;const VC={f:-1,n:-1,a:null,first:null,last:null,ver:-1};villagers=function(){if(!running)return _v();const first=ents[0],last=ents[ents.length-1];if(VC.f!==LIFE.f||VC.n!==ents.length||VC.first!==first||VC.last!==last||VC.ver!==worldVer||!VC.a){VC.a=_v();VC.f=LIFE.f;VC.n=ents.length;VC.first=first;VC.last=last;VC.ver=worldVer}return VC.a.slice()}}

/* ---------- 7. the Pale Ones are always out there ----------
   From day one a pale figure stands in the treeline by day, staring; look at it too long or walk toward it and it
   bolts into the trees. At night creepers stalk you: they freeze while you look at them and close in when you
   don't, breathing behind you, snapping twigs, until one pounces. Torchlight keeps them at the edge. */
const PW={t:45,nt:6,cry:20,seen:0,told:0,breath:0};
function paleOK(){return running&&!bmOn&&!IN.on&&!inMenu&&hasEnemies()&&!P.dead}
function lookingAt(e,cos){const f=lookDir();const dx=e.x-P.x,dy=(e.y+1.4)-(P.y+1.6),dz=e.z-P.z,l=Math.hypot(dx,dy,dz)||1;return(f[0]*dx+f[1]*dy+f[2]*dz)/l>cos}
function paleSpot(r0,r1,wantSide){for(let k=0;k<14;k++){const f=lookDir();const base=Math.atan2(f[2],f[0]);const a=wantSide?base+(Math.random()<.5?1:-1)*(1.15+Math.random()*.9):Math.random()*6.283;const r=r0+Math.random()*(r1-r0);
    const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const y=surfaceY(x,z);if(!(y>SEA+1)||litAt(x,y,z)||!outOfView(x,z))continue;if(town.hall&&Math.hypot(x-town.hall.cx,z-town.hall.cz)<14)continue;return{x,y,z}}return null}
function paleSnd(kind,e){try{const q=fxPos(e.x,e.y+1.4,e.z);if(S.captions){const C={breath:'[ breathing, close behind you ]',whisper:'[ whispering in the dark ]',twig:'[ a twig snaps ]',shriek:'[ a shriek ]'};if(C[kind])toast('cap',C[kind],1800)}
  if(kind==='breath'){fxN({t:'bandpass',f:900+Math.random()*500,q:2.5,v:.05,d:.9,a:.35,g:q.g,p:q.p});fxN({t:'bandpass',f:1500,q:3,v:.03,d:.7,a:.25,dl:1,g:q.g,p:q.p})}
  else if(kind==='twig'){fxN({t:'highpass',f:2600,v:.12,d:.05,g:q.g,p:q.p});fxN({t:'bandpass',f:900,v:.07,d:.08,dl:.05,g:q.g,p:q.p})}
  else if(kind==='whisper'){for(let i=0;i<3;i++)fxN({t:'bandpass',f:2400+Math.random()*1600,q:4,v:.035,d:.22,a:.06,dl:i*.24,g:q.g,p:q.p})}
  else if(kind==='cry'){fxO({f:560+Math.random()*120,f2:290,type:'triangle',v:.035,d:1.8,a:.25,vib:6.5,vd:18,g:q.g,p:q.p});fxO({f:380,f2:200,type:'sine',v:.025,d:1.5,a:.3,dl:.35,vib:5,vd:10,g:q.g,p:q.p})}
  else if(kind==='sting'){fxO({f:62,f2:48,v:.16,d:1.4,a:.02});fxN({t:'bandpass',f:3200,f2:1400,q:6,v:.04,d:1.2,a:.1,g:q.g,p:q.p})}
  else if(kind==='shriek'){fxVoice({f0:420,fs:1.4,vow:'a',d:.55,v:.1,bend:1.35,end:.55,breath:.9,g:q.g,p:q.p});fxN({t:'highpass',f:2200,v:.08,d:.4,g:q.g,p:q.p})}
  else if(kind==='heart'){fxO({f:58,f2:40,v:.14,d:.12});fxO({f:52,f2:38,v:.11,d:.12,dl:.22})}}catch(_){}}
function watcherBrain(e,dist,dx,dz,dt){e.wT-=dt;e.fade=0;
  if(e.watch==='stand'){e.dirx=e.dirz=0;const seen=dist<60&&lookingAt(e,.965)&&lawLOS(P.x,P.y+1.6,P.z,e.x,e.y+1.5,e.z);
    if(seen){if(!e.wSeen){e.wSeen=1;PW.seen++;paleSnd('sting',e);if(PAD.on)rumble(.25,.1,260);if(!PW.told){PW.told=1;toast('pale','Something pale is watching you from the trees.',4200);if(S.captions)toast('cap','[ a twig snaps ]',2400)}}e.seenT=(e.seenT||0)+dt}
    if((e.seenT||0)>2.2||dist<13||e.hurt>0||e.wT<=0){e.watch='flee';e.fT=0;if(dist<30)paleSnd('twig',e)}return true}
  e.fT+=dt;steer(e,e.x-dx,e.z-dz,4.8,dt);if((dist>34&&outOfView(e.x,e.z))||e.fT>9)e.dead=true;return false}
function creeperBrain(e,dist,dx,dz,dt,playerLit,day){const C=e.cr||(e.cr={look:0,unseen:0,sl:0,snd:2+Math.random()*3});
  if(day>.32){steer(e,e.x-dx,e.z-dz,4,dt);if(dist>34||outOfView(e.x,e.z)&&dist>24)e.dead=true;return false}
  if(e.hurt>0||e.prov>0){e.creep=0;e.sm='attack';e.prov=20;return true}
  const seen=dist<45&&lookingAt(e,.94)&&lawLOS(P.x,P.y+1.6,P.z,e.x,e.y+1.5,e.z);
  C.snd-=dt;if(!seen&&dist<16&&C.snd<=0){C.snd=2.2+Math.random()*3.2;paleSnd(Math.random()<.55?'breath':Math.random()<.5?'whisper':'twig',e)}
  if(dist<8&&!seen){PW.breath-=dt;if(PW.breath<=0){PW.breath=.9;paleSnd('heart',e);if(PAD.on)rumble(.28,.05,120)}}
  if(C.sl>0){C.sl-=dt;const nx=-dz/(dist||1)*(e.orb||1),nz=dx/(dist||1)*(e.orb||1);steer(e,e.x+nx-dx*.4/dist,e.z+nz-dz*.4/dist,3.4,dt);return false}
  if(playerLit&&dist<15){if(dist<11)steer(e,e.x-dx,e.z-dz,1.8,dt);else e.dirx=e.dirz=0;return true}
  if(seen){C.look+=dt;C.unseen=0;e.dirx=e.dirz=0;if(C.look>1.6+Math.random()*1.5){C.look=0;C.sl=2.5+Math.random()*2;e.orb=Math.random()<.5?1:-1;paleSnd('twig',e)}return true}
  C.look=Math.max(0,C.look-dt);C.unseen+=dt;
  if(dist>3.4){steer(e,P.x,P.z,dist>14?2.6:1.9,dt);return false}
  if(C.unseen>.7){e.creep=0;e.sm='attack';e.prov=gentleNow()?0:25;if(gentleNow())e.scare=.65;paleSnd('shriek',e);if(PAD.on)rumble(.9,.6,320);try{CB.jolt=.4}catch(_){}}return true}
/* they slip around tree trunks and walls instead of jumping in place */
function paleAvoid(e,dt){if(!(e.dirx||e.dirz)){e._bk=0;return}if((e.hitX||e.hitZ)&&!(e._av>0)){e._bk=(e._bk||0)+dt;if(e._bk>.25){e._av=.55+Math.random()*.5;e._avS=Math.random()<.5?1:-1;e._bk=0}}
  if(e._av>0){e._av-=dt;const c=Math.cos(1.25*e._avS),sn=Math.sin(1.25*e._avS);const x=e.dirx*c-e.dirz*sn,z=e.dirx*sn+e.dirz*c;e.dirx=x;e.dirz=z}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:8669). */ const _hb=huskBrain;huskBrain=function(e,dist,dx,dz,dt,playerLit,day){let r;if(e.watch)r=watcherBrain(e,dist,dx,dz,dt);else if(e.creep)r=creeperBrain(e,dist,dx,dz,dt,playerLit,day);else r=_hb(e,dist,dx,dz,dt,playerLit,day);paleAvoid(e,dt);if(e.watch||e.creep)return r;
  /* the first gentle days: they stalk, lunge and scream, but break off before they hurt you */
  if(gentleNow()&&!e.raid){if(e.scare>0){e.scare-=dt;if(e.scare<=0){e.sm='retreat';e.smT=5;e.wind=0}}else if(e.sm==='attack'&&!(e.prov>0)){e.sm='retreat';e.smT=4;e.wind=0}}return r}}
function paleTick2(dt){/* Legacy public hook; the current director owns watchers and creepers. */}
{HH.on("vibeTick:before",function(dt){try{paleTick2(typeof dt==='number'&&dt<1?dt:.016)}catch(_){}},{id:"vibeTick@v101:8673",owner:"lead",order:-8673,stage:"vibeTick#7",direct:null})}
/* watchers and creepers stare at you: the head turns to follow even when the body is still */
{const _lo=lifeOpts;lifeOpts=function(e,o,d2){_lo(e,o,d2);if(e.type==='husk'&&(e.watch==='stand'||e.creep)&&o){let diff=Math.atan2(-(P.x-e.x),-(P.z-e.z))-(e.yaw||0);while(diff>Math.PI)diff-=6.2832;while(diff<-Math.PI)diff+=6.2832;o.look=Math.max(-1.2,Math.min(1.2,diff))}}}

/* ---------- v27: reactive villagers and predatory Pale Ones ----------
   Keep this as a wrapper layer: the existing schedules, combat resolver, save format and renderer remain authoritative. */
const HH_DANGER={tick:0,lastCall:0};
function hhPaleThreats(e,r){const out=[];for(const o of ents){if(o===e||o.dead||o.hidden||o.type!=='husk')continue;
  if(!(o.raid||o.watch||o.creep||o.sm==='attack'||o.state==='hunt'))continue;
  const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<r)out.push({e:o,d})}return out}
function hhIsGuard(e){const k=e&&e.v&&e.v.job&&e.v.job.k;return k==='guard'||k==='constable'}
function hhPanicWitness(e,threat){if(!e||!e.v||e.dead||e.hidden||e.v.sleeping||e.v.captive||e.flee||hhIsGuard(e))return;
  const now=performance.now()/1000;if((e._hhPanicCd||0)>now)return;
  const age=e.v.age??30,dist=threat.d;let chance=dist<5?.92:dist<9?.72:.42;
  if(age<14||age>=62)chance=Math.min(.99,chance+.2);
  if(hasT(e,'timid'))chance=Math.min(.99,chance+.16);
  if(hasT(e,'brave')||hasT(e,'hotheaded'))chance*=.62;
  if((e.v.mood??60)<25)chance=Math.min(.98,chance+.1);
  e._hhPanicCd=now+8+Math.random()*9;
  if(Math.random()<chance){const fleeFor=8+Math.random()*7;e._hhThreatFlee={t:fleeFor,src:threat.e};try{cbFlee(e,fleeFor,'fight')}catch(_){e.flee={t:fleeFor,why:'fight'}}
    e.v.act='Fleeing the Pale Ones';e.v.mood=Math.max(0,(e.v.mood??60)-2);
    if(typeof town==='object')town.fear=Math.min(100,(town.fear||0)+.15);
  }else{e._hhFreeze=.45+Math.random()*.8;e._hhFreezeAt=now;try{emote(e,'',2)}catch(_){}}
}
/* Villagers notice nearby cannibals before they are attacked. Some freeze; most run, guards hold their ground. */
{const _hhVA=villagerAI;villagerAI=function(e,dt){
  if(e&&e.type==='villager'&&e.v&&!e.v.captive&&!e.dead&&!e.hidden&&!e.v.sleeping&&!IN.on&&!bmOn){
    const threats=hhPaleThreats(e,15);if(threats.length){threats.sort((a,b)=>a.d-b.d);hhPanicWitness(e,threats[0]);
      /* Pause-safe simulation duration: a subsecond fright must not last hours during sleep or accelerated town simulation. */
      if(e._hhFreeze>0&&!hhIsGuard(e)){e._hhFreeze=Math.max(0,e._hhFreeze-dt);e.dirx=e.dirz=0;e.wantSp=0;const th=threats[0].e;faceTo(e,th.x-e.x,th.z-e.z,8,dt);return;}
    }
  }
  return _hhVA(e,dt)
}}
/* A grab becomes a village-wide event: nearby witnesses react, call out, and flee rather than carrying on with chores. */
{const _hhGrab=grab;grab=function(e,t){const r=_hhGrab(e,t);try{const witnesses=villagers().filter(v=>v!==t&&!v.dead&&!v.hidden&&!v.v.sleeping&&!v.v.captive&&Math.hypot(v.x-t.x,v.z-t.z)<14);
  let called=false;for(const v of witnesses){if(hhIsGuard(v)){v.v.foe=e;v.v.cur='fight';v.v.phase=0;v.v.timer=0;v.v.act='Responding to a snatching';continue}
    hhPanicWitness(v,{e,d:Math.hypot(v.x-t.x,v.z-t.z)});if(!called&&Math.random()<.58){called=true;try{npcSay(v,pick(['They have taken them!','To the lights! Get inside!','The Pale Ones! Help!','Someone fetch the watch!']),2500)}catch(_){}}
  }
  town.fear=Math.min(100,(town.fear||0)+Math.min(7,witnesses.length*.6));
}catch(_){}return r}}
/* Raiders learn from a failed approach: stalk outside the light, circle once, then commit. Snatchers use the existing carry/captive system. */
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8715). */ const _hhHB=huskBrain;huskBrain=function(e,dist,dx,dz,dt,playerLit,day){
  if(e&&e.type==='husk'&&e.raid&&!e.dead){
    if(e.snatch&&typeof snatchSteer==='function'){const handled=snatchSteer(e,dt);if(handled)return true}
    const now=performance.now()/1000;
    if(!e._hhRaidBrain)e._hhRaidBrain={phase:'stalk',t:1.2+Math.random()*2.8,side:Math.random()<.5?-1:1,last:now};
    const B=e._hhRaidBrain;B.t-=dt;
    if(!e.carry&&dist<22&&dist>4&&playerLit&&B.phase!=='rush'){
      B.phase='circle';const l=dist||1,nx=-dz/l,nz=dx/l;steer(e,e.x+nx*B.side*5-dx*.15,e.z+nz*B.side*5-dz*.15,(e.def.speed||2)*.7,dt);e._faceP=true;
      if(B.t<=0){B.phase='rush';B.t=.7+Math.random()*.7;e._hhFeintUntil=now+.65;}
      return true;
    }
    if(B.phase==='rush'&&B.t>0&&dist>2.1){steer(e,P.x,P.z,(e.def.speed||2)*1.22,dt);return true}
    if(B.phase==='rush'&&B.t<=0){B.phase='stalk';B.t=1.8+Math.random()*2.5;B.side=-B.side}
    /* A raider turns sharply and keeps its attention on the player; ordinary husks retain their original AI. */
  }
  return _hhHB(e,dist,dx,dz,dt,playerLit,day)
}}
/* More readable body language: twitching heads, predatory hunches, and visible claw strikes without new draw calls. */
{const _hhLife=lifeOpts;lifeOpts=function(e,o,d2){_hhLife(e,o,d2);if(!e||!o)return;
  if(e.type==='husk'){
    const t=performance.now()/1000,active=e.raid||e.watch||e.creep||e.sm==='attack';
    o.twitch=(e.cdna&&e.cdna.uid%13||7)+(active?3:0);
    if(active){const dx=P.x-e.x,dz=P.z-e.z;let diff=Math.atan2(-dx,-dz)-(e.yaw||0);while(diff>Math.PI)diff-=6.2832;while(diff<-Math.PI)diff+=6.2832;o.look=Math.max(-1.25,Math.min(1.25,diff));
      if(e.sm==='attack'||t<(e._hhFeintUntil||0)){o.fight={st:'punch',k:(t*2.4)%1,side:Math.sin(t*1.3)>0?1:-1,dir:3,straight:false};o.work=false}
      else{o.work=!!(e.wind>0);o.stalk=true}
    }
  }else if(e.type==='villager'&&e.v){
    if(e.flee){o.run=true;o.look=(o.look||0)*.4}
    if(e._hhFreeze>0&&performance.now()/1000-(e._hhFreezeAt||0)<e._hhFreeze){o.look=Math.sin(performance.now()/57)*.18;o.twitch=2}
  }
}}
/* Keep the game feeling alive without expensive per-frame scans: throttle the shared danger bookkeeping. */
{HH.on("vibeTick:before",function(dt){try{HH_DANGER.tick-=typeof dt==='number'?dt:.016;if(HH_DANGER.tick<=0){HH_DANGER.tick=.5;
  if(running&&!bmOn&&!IN.on&&!inMenu){const raiders=ents.filter(e=>!e.dead&&e.type==='husk'&&e.raid);if(raiders.length&&town.hall){for(const v of villagers()){if(v.dead||v.hidden||v.v.sleeping||v.v.captive||v.flee)continue;const d=Math.hypot(v.x-town.hall.cx,v.z-town.hall.cz);if(d>42)continue;const near=raiders.some(r=>Math.hypot(r.x-v.x,r.z-v.z)<11);if(near&&hhIsGuard(v)&&!v._hhAlarm){v._hhAlarm=1;v.v.act='Raising the alarm';try{npcSay(v,'The Pale Ones! To the gates!',2600);if(S.captions)toast('cap','[ a warning bell rings ]',1800)}catch(_){}}}}
  }} }catch(_){}},{id:"vibeTick@v101:8747",owner:"lead",order:-8747,stage:"vibeTick#7",direct:null})}
/* Panic navigation follows the actual predator, not the player. This is deliberately direct steering so it stays cheap on phones. */
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8751). */ const _hhCA=cbAI;cbAI=function(e,dt){const F=e&&e._hhThreatFlee;if(F&&e.type==='villager'&&!e.dead){F.t-=dt;const src=F.src&& !F.src.dead?F.src:null;
  if(F.t<=0||!src){e._hhThreatFlee=null;e.flee=null;e._hhPanicCd=performance.now()/1000+12;return false}
  const dx=e.x-src.x,dz=e.z-src.z,d=Math.hypot(dx,dz)||1;steer(e,e.x+dx/d*9,e.z+dz/d*9,3.2,dt);e.working=false;
  if(d<5&&Math.random()<dt*.35){try{emote(e,'',1.8)}catch(_){}}
  return true
}return _hhCA(e,dt)}}


const HH28={scan:0,rumour:0,fights:0};const hh28Alive=e=>!!(e&&!e.dead&&!e.hidden&&e.type==='villager'&&e.v&&!e.v.sleeping&&!e.v.captive);const hh28Adult=e=>{const a=e&&e.v?(e.v.age??30):0;return a>=14&&a<62};const hh28Pred=e=>!!(e&&!e.dead&&e.type==='husk'&&!e.watch&&!e.creep&&(e.raid||e.hostile||e.sm==='attack'||e.state==='hunt'));const hh28Guard=e=>!!(e&&e.v&&e.v.job&&['guard','constable'].includes(e.v.job.k));function hh28PairEligible(a,b){if(!hh28Alive(a)||!hh28Alive(b)||a===b||!hh28Adult(a)||!hh28Adult(b)||a.brawl||b.brawl||a._hhFight||b._hhFight||a.flee||b.flee||a._hhFightCd>cbNow()||b._hhFightCd>cbNow())return false;if(hh28Guard(a)||hh28Guard(b))return false;if(typeof FAM!=='undefined'&&(FAM.partner===a.v.name||FAM.partner===b.v.name||(FAM.kids&&FAM.kids.includes(a.v.name))||(FAM.kids&&FAM.kids.includes(b.v.name))))return false;return true}
function hh28BeginPair(a,b,reason){if(!hh28PairEligible(a,b))return false;const fight={a,b,t:0,reason:reason||'argument',done:false,side:Math.random()<.5?-1:1};a._hhFight=b._hhFight=fight;const init=e=>{e.brawl={hp:100,st:'guard',t:0,wind:0,cd:.25+Math.random()*.55,hit:0,ko:0};e._hhFightBrain={cd:.3+Math.random()*.5,side:Math.random()<.5?-1:1};e.v.cur='fight';e.v.act='In a fight';e.v.foe=e===a?b:a;e.working=false;e.v.mood=Math.max(0,(e.v.mood??60)-3);try{emote(e,'',2.5)}catch(_){}};init(a);init(b);try{npcSay(a,pick(['You have some nerve!','Say that to my face!','I have had enough of you!','You think you can take that?']),2400);npcSay(b,pick(['Then come on!','You started this!','Keep your hands off me!','I will not be pushed around!']),2400);bumpFeel&&bumpFeel(a,'anger',8,'a village quarrel',b.v.name);bumpFeel&&bumpFeel(b,'anger',8,'a village quarrel',a.v.name)}catch(_){}
HH28.fights++;return true}
function hh28EndPair(e,won){const f=e&&e._hhFight;if(!f)return;f.done=true;for(const q of[f.a,f.b]){if(!q)continue;q._hhFight=null;q._hhFightBrain=null;q._hhFightCd=cbNow()+45+Math.random()*55;if(q.brawl){q.brawl=null;q.koT=0}if(q.v){q.v.cur='idle';q.v.phase=0;q.v.timer=0;q.v.path=null;q.v.foe=null;q.v.act=q===won?'Catching their breath':'Walking away after a quarrel';q.v.mood=Math.max(0,(q.v.mood??60)-1)}q.flee=null}
const loser=e===f.a?f.b:f.a;try{if(won)npcSay(won,pick(['That is enough. Stay away from me.','I am done with this.','Do not start again.']),2200);if(loser)emote(loser,'',2)}catch(_){}}
function hh28PairAI(e,dt){const f=e._hhFight;if(!f)return false;const o=e===f.a?f.b:f.a;if(f.done||!hh28Alive(o)||!e.brawl||!o.brawl){hh28EndPair(e,o&&o.brawl&&o.brawl.hp>(e.brawl?e.brawl.hp:0)?o:null);return true}
const b=e.brawl,ob=o.brawl,dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz)||.01;f.t+=dt;e.working=false;e.v.act=f.ko?(e===f.winner?'Ending the fight':'Knocked down in a village fight'):'Fighting '+o.v.name;if(f.ko){if(e===f.loser){b.ko=Math.max(0,b.ko-dt);b.koP=Math.min(1,(b.koP||0)+dt*2.2);e.dirx=e.dirz=0;e.wind=0;if(b.ko<=0)hh28EndPair(f.winner)}
else{e.dirx=e.dirz=0;e.wantSp=0;faceTo(e,dx,dz,7,dt)}return true}
if(b.ko>0){b.ko-=dt;b.koP=Math.min(1,(b.koP||0)+dt*2.2);e.dirx=e.dirz=0;e.wind=0;if(b.ko<=0)hh28EndPair(o);return true}
if(ob.ko>0){steer(e,e.x-dx/d*2,e.z-dz/d*2,1.5,dt);faceTo(e,dx,dz,8,dt);return true}
faceTo(e,dx,dz,9,dt);const brain=e._hhFightBrain||(e._hhFightBrain={cd:.4,side:1});brain.cd-=dt;if(b.st==='stagger'){b.t-=dt;if(b.t<=0){b.st='guard';b.cd=.35+Math.random()*.45}return true}
if(b.st==='wind'){b.wind+=dt;e.wind=b.wind;e.cad=brain.side>0?1:3;if(b.wind>=.48&&!b._hhHit){b._hhHit=1;b.st='guard';b.wind=0;e.wind=0;b.rec=.28;b.cd=(hasT(e,'hotheaded')?.38:.65)+Math.random()*.55;brain.side*=-1;if(d<2.15){const dmg=5+Math.random()*5+(hasT(e,'strong')?2:0);ob.hp-=dmg;o.hurt=.35;o.hitKind='body';o.hitDur=.45;o.hitT=.45;const F=[(o.x-e.x)/d,(o.z-e.z)/d];try{cbReact(o,F,.5,'gut');if(Math.hypot(o.x-P.x,o.z-P.z)<20){CBS.punch();burstCol(o.x,o.y+1.1,o.z,[.55,.18,.12],1,1.2)}}catch(_){}o.vx+=F[0]*2;o.vz+=F[1]*2;if(ob.st==='wind'&&Math.random()<.42){ob.st='stagger';ob.t=.3;ob.wind=0}
if(ob.hp<=0){ob.hp=0;ob.st='ko';ob.ko=5.5;ob.koP=0;f.ko=true;f.winner=e;f.loser=o;b.st='guard';b.wind=0;e.wind=0;try{if(Math.hypot(e.x-P.x,e.z-P.z)<20)npcSay(e,pick(['That is enough. Stay down a moment.','Stay down. I am finished with you.','Enough. Catch your breath.']),1800);emote(o,'',3)}catch(_){}}}}return true}
b._hhHit=0;b.rec=Math.max(0,(b.rec||0)-dt);if(d>1.8){steer(e,o.x-dx/d*.35,o.z-dz/d*.35,2.05,dt);return true}
if(d<1.08)steer(e,e.x-dx/d,e.z-dz/d,1.2,dt);else{e.dirx=e.dirz=0;e.wantSp=0}
if(brain.cd<=0&&d<2.2){b.st='wind';b.wind=0;b._hhHit=0;e.cad=brain.side>0?1:3;e.cadS=Math.random()<.4;brain.cd=.8+Math.random()*.6;try{if(Math.random()<.22&&Math.hypot(e.x-P.x,e.z-P.z)<18)npcSay(e,pick(['Get off me!','Enough!','Stop it!']),1200)}catch(_){}}
if(f.t>24)hh28EndPair(e,b.hp>=ob.hp?e:o);return true}
function hh28ConflictScan(){if(!running||!town.hall||bmOn||IN.on||inMenu||gentleNow())return;const vs=villagers().filter(e=>hh28Alive(e)&&hh28Adult(e)&&!e.brawl&&!e._hhFight&&!e.flee&&!hasCivicDuty73(e)&&Math.hypot(e.x-town.hall.cx,e.z-town.hall.cz)<28);if(vs.length<2)return;for(let i=0;i<vs.length;i++){const a=vs[i],hot=hasT(a,'hotheaded')||hasT(a,'aggressive')||hasT(a,'greedy')||(a.v.mood??60)<18||a.v.grief===dayCount;if(!hot||Math.random()>.045)continue;let best=null,bd=4.2;for(let j=0;j<vs.length;j++){const b=vs[j];if(!hh28PairEligible(a,b))continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<bd&&((hasT(b,'hotheaded')||hasT(b,'aggressive')||(b.v.mood??60)<28)||Math.random()<.08)){best=b;bd=d}}
if(best&&hh28BeginPair(a,best,'temper'))break}}
function hh28PickVictim(e){if(!e||e.dead||!town.hall||(!e.raid&&!e.hostile&&e.sm!=='attack'&&e.state!=='hunt'))return null;if(Math.hypot(e.x-town.hall.cx,e.z-town.hall.cz)>46)return null;let best=null,bs=-1e9;for(const v of villagers()){if(!hh28Alive(v)||v.flee||v._hhThreatFlee)continue;const d=Math.hypot(v.x-e.x,v.z-e.z);if(d>19)continue;const lit=litAt(v.x,v.y,v.z);let score=20-d+(hh28Guard(v)?5:0)+(hasT(v,'brave')?3:0)+(hasT(v,'hotheaded')?2:0)-(lit?4:0)-(v.v.age<14?100:0);if(score>bs){bs=score;best=v}}
return best}
function hh28PredatorAI(e,dist,dx,dz,dt,playerLit,day){if(!hh28Pred(e)||e.snatch||e.carry)return false;if(gentleNow()&&!e.raid&&!(e.prov>0))return false;if(!e._hhVictim||!hh28Alive(e._hhVictim)||Math.hypot(e._hhVictim.x-e.x,e._hhVictim.z-e.z)>24)e._hhVictim=hh28PickVictim(e);const v=e._hhVictim;if(!v)return false;const vx=v.x-e.x,vz=v.z-e.z,d=Math.hypot(vx,vz)||.01;e._faceP=false;e.hostile=true;if(d>2.05){if(d<7&&litAt(v.x,v.y,v.z)){const side=e._hhSide||(Math.random()<.5?-1:1);e._hhSide=side;steer(e,e.x+(-vz/d)*side*3+vx/d*1.2,e.z+(vx/d)*side*3+vz/d*1.2,(e.def.speed||1.8)*.72,dt)}else steer(e,v.x,v.z,(e.def.speed||1.8)*(d<7?1.18:1.03),dt);e._hhWind=0;return true}
faceTo(e,vx,vz,10,dt);e._hhWind=(e._hhWind||0)+dt;e.wind=e._hhWind;e.cad=e._hhSide>0?1:3;if(e._hhWind>.62){e._hhWind=0;e.wind=0;if(d<2.55&&hh28Alive(v)){const dmg=hasT(v,'brave')?8:11;v.v.mood=Math.max(0,(v.v.mood??60)-3);v.hurt=.45;v.v.act='Fighting off a Pale One';v._hhHitFear=cbNow()+2;if(v.brawl){v.brawl.hp-=dmg;v.brawl.st='stagger';v.brawl.t=.45;if(v.brawl.hp<=0){v.brawl.hp=0;v.brawl.st='ko';v.brawl.ko=4;v.brawl.koP=0}}
else{if(!(v.v.cur==='fight'&&v.v.foe===e)){v._hhThreatFlee={t:5,src:e}}else if(v._hhGuardBrain){v._hhGuardBrain.cd=Math.min(v._hhGuardBrain.cd||.5,.22)}try{cbReact(v,[-vx/d,-vz/d],.95,'chest');emote(v,'',2.2)}catch(_){}}
if(typeof biteContact71==='function'&&med71())biteContact71(e,v);town.fear=Math.min(100,(town.fear||0)+.12);try{if(Math.hypot(v.x-P.x,v.z-P.z)<18)CBS.punch()}catch(_){}}}return true}
function hh28VillagerVsPredator(e,dt){const v=e.v,o=v&&v.foe;if(!o||o.dead||o.hp<=0||o._dyT!==undefined||!hh28Pred(o)){if(v){v.cur='idle';v.foe=null;v.phase=0}e._hhGuardBrain=null;return false}
if(!e._hhGuardBrain)e._hhGuardBrain={cd:.35+Math.random()*.45,wind:0,phase:'approach',side:Math.random()<.5?-1:1};const B=e._hhGuardBrain;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz)||.01;v.act=hh28Guard(e)?'Holding the line against a Pale One':'Fighting to protect the village';e.working=false;faceTo(e,dx,dz,10,dt);if(o._hhVictim!==e&&Math.hypot(o.x-P.x,o.z-P.z)>7)o._hhVictim=e;if(B.phase==='wind'){B.wind+=dt;e._hhFightPose={st:'punch',k:Math.min(.99,B.wind/.48),side:B.side,dir:B.side>0?1:3};if(B.wind>=.48){B.phase='recover';B.wind=0;B.cd=.6+Math.random()*.45;e._hhFightPose=null;if(d<2.5&&!o.dead){const dmg=hh28Guard(e)?7.5:5.5;o.hp=(o.hp??o.def.hp)-dmg;o.hurt=.38;o.hitKind='body';o.hitDur=.42;o.hitT=.42;o._hhFeintUntil=0;try{cbReact(o,[-dx/d,-dz/d],.7,'gut');CBS.punch();if(Math.hypot(o.x-P.x,o.z-P.z)<20)burstCol(o.x,o.y+1,o.z,[.58,.2,.14],1,1.2)}catch(_){}o.vx-=dx/d*2;o.vz-=dz/d*2;if(o.hp<=0){killEnt(o);town.raidsStopped=(town.raidsStopped||0)+1;town.fear=Math.max(0,(town.fear||0)-1.5);try{burstCol(o.x,o.y+1,o.z,[.55,.65,.48],7,2.4);npcSay(e,'Back to the trees!',1900)}catch(_){}e._hhGuardBrain=null;v.cur='idle';v.foe=null;return true}}}return true}
if(B.phase==='recover'){B.cd-=dt;if(B.cd<=0)B.phase='approach';return true}
if(d>1.9){B.phase='approach';steer(e,o.x-dx/d*.25,o.z-dz/d*.25,e.def.speed*(hh28Guard(e)?1.22:1.12),dt);return true}
e.dirx=e.dirz=0;e.wantSp=0;B.cd-=dt;if(B.cd<=0){B.phase='wind';B.wind=0;B.side=Math.random()<.5?-1:1;try{if(Math.random()<.14)npcSay(e,pick(['Not in our village!','Stand with me!','Get back!']),1600)}catch(_){}}return true}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8789). */ const _hh28CB=cbAI;cbAI=function(e,dt){if(e&&e._hhFight)return hh28PairAI(e,dt);if(e&&e._hhFightBrain&&e.brawl&&e.type==='villager'&&e._hhFightBrain.pair)return hh28PairAI(e,dt);return _hh28CB(e,dt)}}
{const _hh28VA=villagerAI;villagerAI=function(e,dt){if(e&&e.type==='villager'&&e.v&&!e.dead&&!e.hidden&&!e.v.sleeping&&!e.v.captive&&!IN.on&&!bmOn){if(e.v.cur==='fight'&&e.v.foe&&hh28Pred(e.v.foe)){if(hh28VillagerVsPredator(e,dt))return}
const threats=hhPaleThreats(e,12);if(threats.length&&hh28Adult(e)&&!e.flee&&!e.brawl&&!e._hhFight){threats.sort((a,b)=>a.d-b.d);const t=threats[0],family=!!(t.e.carry&&t.e.carry.v&&t.e.carry.v.home&&t.e.carry.v.home===e.v.home);const brave=hasT(e,'brave')||hasT(e,'hotheaded')||hasT(e,'aggressive');const p=hh28Guard(e)?.96:family?.68:brave?.42:.025;if((e._hhDefendCd||0)<cbNow()){const roll=Math.random()<p;e._hhDefendCd=cbNow()+(roll?7:5)+Math.random()*8;if(roll){e.v.foe=t.e;e.v.cur='fight';e.v.phase=0;e.v.timer=0;e.v.path=null;e.v.act='Standing up to the Pale Ones';if(hh28VillagerVsPredator(e,dt))return}}}}
return _hh28VA(e,dt)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8793). */ const _hh28HB=huskBrain;huskBrain=function(e,dist,dx,dz,dt,playerLit,day){if(hh28PredatorAI(e,dist,dx,dz,dt,playerLit,day))return true;return _hh28HB(e,dist,dx,dz,dt,playerLit,day)}}
{const _hh28Life=lifeOpts;lifeOpts=function(e,o,d2){_hh28Life(e,o,d2);if(!e||!o)return;const now=cbNow();if(e._hhFightPose)o.fight=e._hhFightPose;if(e.type==='husk'&&e._hhVictim&&!e._hhVictim.dead){const d=Math.hypot(e._hhVictim.x-e.x,e._hhVictim.z-e.z);let diff=Math.atan2(-(e._hhVictim.x-e.x),-(e._hhVictim.z-e.z))-(e.yaw||0);while(diff>Math.PI)diff-=6.2832;while(diff<-Math.PI)diff+=6.2832;o.look=Math.max(-1.3,Math.min(1.3,diff));o.twitch=(e.cdna&&e.cdna.uid%13||7)+4;if(e.wind>0||e._hhWind>0){o.fight={st:'punch',k:Math.min(.99,(e._hhWind||e.wind||0)/.62),side:e._hhSide||1,dir:e.cad??1};o.work=false}else if(d<7){o.stalk=true;o.work=false}}
if(e.type==='villager'&&e._hhGuardBrain){const b=e._hhGuardBrain;if(b.phase==='wind')o.fight={st:'punch',k:Math.min(.99,b.wind/.48),side:b.side,dir:b.side>0?1:3};else if(b.phase==='recover')o.fight={st:'punch',k:1.15,side:b.side,dir:b.side>0?1:3};}
if(e.type==='villager'&&e._hhFight){const b=e.brawl;if(b&&b.st==='guard'&&Math.hypot(e.vx||0,e.vz||0)<.4&&Math.sin(now*3+(e.rnd||0))>.9)o.look=(o.look||0)*.7}}}
{neighbourTick=HH.host("neighbourTick",neighbourTick,"neighbourTick#17");
HH.on("neighbourTick:before",function(dt){HH28.scan-=dt;if(HH28.scan<=0){HH28.scan=2.4+Math.random()*1.6;try{hh28ConflictScan()}catch(_){}}},{id:"neighbourTick@v101:8797",owner:"lead",order:-8797,stage:"neighbourTick#17",direct:1})}


const HH31={scan:0,active:0,evades:0,swings:0};const hh31Clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const hh31Trait=(e,t)=>{try{return hasT(e,t)}catch(_){return false}};const hh31Dist=(a,b)=>Math.hypot((a.x||0)-(b.x||0),(a.z||0)-(b.z||0));const hh31Pose=(e,st,k,side=1,dir=1,att,swapK)=>{e._hhCombatPose={st,k:hh31Clamp(k,0,1),side,dir,att,swapK};e._hhCombatPoseUntil=cbNow()+.5};function hh31PlayerBrawl(e,dt){const b=e&&e.brawl;if(!b||e.type!=='villager'||e._hhFight||e.dead||e.hidden||e.flee)return false;if(!(CB.lock===e||CB.engaged===e||CB.grap&&CB.grap.e===e))return false;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01,now=cbNow();let B=e._hh31Brawl;if(!B)e._hh31Brawl={phase:'read',cd:.25+Math.random()*.35,side:Math.random()<.5?-1:1,evade:0,chain:0,lastSwing:null,attackKind:'punch'};B=e._hh31Brawl;if(B.stam==null){const T=COMBAT_TUNING.tiers[cbTier104(e)];B.stam=B.stamMax=T.stam}/* v105 step 3 */
/* v105 sol: the old random-feint timer is gone; feints are decided at the wind-up */e.working=false;e.v.act=b.ko>0?'Down for the count':'Fighting you';faceTo(e,dx,dz,10,dt);if(d>13){cbEndBrawl(e,'I am done with this.');e._hh31Brawl=null;return false}
if(b.ko>0){b.koP=Math.min(1,(b.koP||0)+dt*2);e.dirx=e.dirz=0;e.wind=0;return false}
if(b.st==='stagger'||b.st==='grappled'){B.phase='stagger';B.cd=Math.max(B.cd,.3);return false}
if(B.exh>now){e.dirx=e.dirz=0;e.wind=0;b.wind=0;hh31Pose(e,'exhausted',1-(B.exh-now)/COMBAT_TUNING.exhaustT,B.side);return true}
if(B.exh&&B.exh<=now){B.exh=0;B.stam=B.stamMax*COMBAT_TUNING.exhaustRefill;B.phase='read';B.cd=.3}
if(B.phase==='read'||B.phase==='stagger')B.stam=Math.min(B.stamMax,B.stam+COMBAT_TUNING.staminaRegen*dt);
const spend105=c=>{B.stam-=c;if(B.stam<=0){B.stam=0;B.exh=now+COMBAT_TUNING.exhaustT;B.phase='exhausted';try{const t=sayString103('combat.exhausted',null,{});if(t&&typeof npcSay==='function')npcSay(e,t)}catch(_){}}};
const sw=CB.swing,playerCommitted=!!(sw&&CB.lock===e&&sw.t<sw.wind*.92&&d<(sw.reach||2)+.7);/* v105: dodging is decided once per swing: tier 3+ step out of slow (heavy) blows if they have the stamina; nobody dodges on dice */
if(playerCommitted&&B.evadeSw!==sw&&B.phase!=='wind'){B.evadeSw=sw;const T=COMBAT_TUNING.tiers[cbTier104(e)];if(T.dodge>0&&(sw.wind||0)>=.25&&B.stam>=COMBAT_TUNING.evadeCost&&B.evade<=now){spend105(COMBAT_TUNING.evadeCost);B.evade=now+.95;B.phase='evade';B.t=.26;B.side=Math.random()<.5?-1:1;HH31.evades++;/* v106 sol: combat:dodge for audio and animation */combatEv106('dodge',e,P,{side:B.side});}}
if(B.phase==='evade'){B.t-=dt;const sx=-dz/d*B.side-dx/d*.35,sz=dx/d*B.side-dz/d*.35,l=Math.hypot(sx,sz)||1;steer(e,e.x+sx/l*2.1,e.z+sz/l*2.1,2.8,dt);e._faceP=true;hh31Pose(e,'dodge',1-Math.max(0,B.t)/.26,B.side);if(B.t<=0){B.phase='read';B.cd=.2+Math.random()*.25}return true;}
if(B.phase==='wind'){const A105=COMBAT_TUNING.atk[B.attackKind==='kick'?'kick':(B.att||'strike')];const wd=A105.wind;B.t+=dt;b.wind=B.t;e.wind=B.t;
  if(B.swapK&&!B.swapped&&B.t>=wd*B.swapK){B.swapped=true;B.t=wd*COMBAT_TUNING.feintRestart;/* v111 claudeA: a feint is a wind-up that pulls back and starts again, read by its timing */try{const t=sayString103('combat.feint.taunt',null,{});if(t&&Math.random()<.35&&typeof npcSay==='function')npcSay(e,t)}catch(_){}}
  const shown105=B.side;e.cad=shown105>0?1:3;hh31Pose(e,B.attackKind,Math.min(.99,B.t/wd),shown105,e.cad,B.attackKind==='kick'?undefined:B.att,B.swapK||undefined);if(B.t>=wd){B.phase='recover';B.t=0;b.wind=0;e.wind=0;b.rec=B.att==='heavy'?.6:.38;b.cd=(hh31Trait(e,'hotheaded')?.3:.62)+Math.random()*.42;if(d<2.25){cbFistHit(e,A105.dmg+(hh31Trait(e,'strong')?2:0)+(hh31Trait(e,'hotheaded')?1:0));HH31.swings++;if(CB.jolt!==undefined)CB.jolt=Math.max(CB.jolt,.06)}}return true;}
if(B.phase==='recover'){B.t+=dt;hh31Pose(e,'stumble',Math.min(1,B.t/.36),B.side,e.cad||1);if(B.t>.36){B.phase='read';B.t=0}return true;}
B.cd-=dt;if(d>2.15){const side=B.side;steer(e,e.x-dx/d*.3-dz/d*side*.2,e.z-dz/d*.3+dx/d*side*.2,2.35,dt);B.phase='read';return true}
if(d<1.12){steer(e,e.x-dx/d*1.1,e.z-dz/d*1.1,1.45,dt);hh31Pose(e,'block',.4,B.side);return true}
e.dirx=e.dirz=0;e.wantSp=0;try{cbFoot(e,dt,d,dx,dz,1.15,2.1,0);cbTaunt(e,dt,d)}catch(_){}
if(B.cd<=0&&d<2.3){B.side=Math.random()<.5?-1:1;
  /* v105 step 3: pick jab / strike / heavy by tier; a feint is a real attack whose side swaps mid wind-up */
  const kick=Math.random()<.10;const att=kick?'strike':cbPickAtk105(e);const A=COMBAT_TUNING.atk[kick?'kick':att];
  if(B.stam<A.cost){B.cd=.35;hh31Pose(e,'block',.5,B.side);return true}
  spend105(A.cost);if(B.exh>now)return true;
  const T=COMBAT_TUNING.tiers[cbTier104(e)];B.swapK=(!kick&&att!=='jab'&&Math.random()<T.feint)?COMBAT_TUNING.feintSwapK:0;B.swapped=false;
  B.phase='wind';B.t=0;B.chain=0;B.att=att;B.attackKind=kick?'kick':'punch';e.cad=B.side>0?1:3;e.cadS=Math.random()<.4;}
return true;}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:8813). */ const _hh31CB=cbAI;cbAI=function(e,dt){if(hh31PlayerBrawl(e,dt))return true;const r=_hh31CB(e,dt);if(e&&e._hh31Brawl&&!e.brawl){e._hh31Brawl=null;e._hhCombatPose=null}return r}}
function hh31PaleFight(e,dist,dx,dz,dt,playerLit,day){if(!e||e.dead||e.hidden||e.type!=='husk'||e.snatch||e.carry)return false;if(e.watch||e.creep||(gentleNow()&&!e.raid&&!(e.prov>0)))return false;const threat=!!(e.raid||e.hostile||e.sm==='attack'||e.state==='hunt');if(!threat||dist>7.5||!(CB.lock===e||CB.engaged===e||dist<3.1))return false;const now=cbNow(),vx=P.x-e.x,vz=P.z-e.z,d=Math.hypot(vx,vz)||.01;let B=e._hh31Pale;if(!B)e._hh31Pale={phase:'approach',t:0,cd:.2+Math.random()*.5,side:Math.random()<.5?-1:1,feint:false,evade:0};B=e._hh31Pale;e.hostile=true;e._faceP=true;faceTo(e,vx,vz,9,dt);B.cd-=dt;if(B.phase==='evade'){B.t-=dt;const sx=-vz/d*B.side-vx/d*.15,sz=vx/d*B.side-vz/d*.15,l=Math.hypot(sx,sz)||1;steer(e,e.x+sx/l*2.3,e.z+sz/l*2.3,(e.def.speed||1.8)*1.1,dt);hh31Pose(e,'dodge',1-Math.max(0,B.t)/.3,B.side);e.wind=0;if(B.t<=0){B.phase='circle';B.cd=.3+Math.random()*.5;e._hhCombatPose=null}return true;}
if(B.phase==='wind'){B.t+=dt;e.wind=B.t;e.cad=B.side>0?1:3;hh31Pose(e,B.feint?'feint':'punch',Math.min(.99,B.t/(B.feint?.48:.62)),B.side,e.cad);if(B.t>=(B.feint?.48:.62)){if(B.feint){B.feint=false;B.phase='circle';B.t=0;B.cd=.35+Math.random()*.45;e.wind=0;e._hhCombatPose=null;return true}
B.phase='recover';B.t=0;B.cd=.85+Math.random()*.65;e.wind=0;e._hhCombatPose=null;if(d<2.45&&cbClear111(e)){damagePlayer(7.5+(e.raid?1.5:0),'Pale hit',e.x,e.z);CB.jolt=Math.max(CB.jolt||0,.12);if(PAD.on)rumble(.42,.35,110);try{cbKick((Math.random()<.5?-1:1)*.018,.018)}catch(_){}}}return true;}
if(B.phase==='recover'){B.t+=dt;hh31Pose(e,'stumble',Math.min(1,B.t/.55),B.side);if(B.t>.55){B.phase='circle';B.t=0;e._hhCombatPose=null}return true;}
if(CB.swing&&CB.lock===e&&CB.swing.t<CB.swing.wind*.9&&d<(CB.swing.reach||2)+.65&&B.evade<now&&Math.random()<.18){B.evade=now+1.1;B.phase='evade';B.t=.3;B.side=Math.random()<.5?-1:1;HH31.evades++;/* v106 sol: combat:dodge for audio and animation */combatEv106('dodge',e,P,{side:B.side});return true}
if(d>2.05){B.phase='approach';steer(e,P.x,P.z,(e.def.speed||1.8)*(d<4?1.05:1.14),dt);return true}
if(d<1.25){const side=B.side;steer(e,e.x-vx/d*1.1-vz/d*side*.25,e.z-vz/d*1.1+vx/d*side*.25,1.25,dt);B.phase='circle';return true}
const side=B.side,tx=e.x-vz/d*side*1.9+vx/d*.15,tz=e.z+vx/d*side*1.9+vz/d*.15;steer(e,tx,tz,(e.def.speed||1.8)*.72,dt);if(B.cd<=0){B.side=Math.random()<.5?-1:1;B.feint=Math.random()<.22;B.phase='wind';B.t=0;B.cd=.8+Math.random()*.7}
return true;}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8823). */ const _hh31HB=huskBrain;huskBrain=function(e,dist,dx,dz,dt,playerLit,day){if(hh31PaleFight(e,dist,dx,dz,dt,playerLit,day))return true;return _hh31HB(e,dist,dx,dz,dt,playerLit,day)}}
{const _hh31Life=lifeOpts;lifeOpts=function(e,o,d2){_hh31Life(e,o,d2);if(!e||!o)return;const now=cbNow();if(e._hhCombatPose&&now<(e._hhCombatPoseUntil||0))o.fight=e._hhCombatPose;else if(e._hhCombatPose){e._hhCombatPose=null}
if(e._hh31Pale&&e._hh31Pale.phase==='circle'&&d2<250){const B=e._hh31Pale;o.look=hh31Clamp((o.look||0)+Math.sin(now*2.4+(e.rnd||0))*.22,-1.2,1.2);if(B.t<.01&&Math.sin(now*3.7+(e.rnd||0))>.82)o.fight={st:'feint',k:.5,side:B.side};o.work=false;o.stalk=true}}}
{HH.on("neighbourTick:before",function(dt){HH31.scan-=dt;if(HH31.scan<=0){HH31.scan=1.25;try{for(const e of ents){if(!e||e.dead||e.hidden)continue;if(e._hhCombatPose&&cbNow()>(e._hhCombatPoseUntil||0))e._hhCombatPose=null;if(e._hh31Pale&&hh31Dist(e,P)>24)e._hh31Pale=null;if(e._hh31Brawl&&(!e.brawl||e.dead))e._hh31Brawl=null}}catch(_){}}},{id:"neighbourTick@v101:8826",owner:"lead",order:-8826,stage:"neighbourTick#17",direct:1})}


function snapPropGhost(){if(!(bmOn&&bm.tool==='svc'&&bm.ghost&&bm.propSel))return;const t=PROP_TYPES[bm.propSel];if(!propNeedsRoad(t,0))return;const[gx,gz]=bm.ghost;let best=null;const maxR=Math.min(12,Math.max(6,Math.ceil(Math.max(t.w||1,t.d||1)*1.5)));for(let r=0;r<=maxR;r++){for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const x=gx+dx,z=gz+dz;if(x<3||z<3||x>=SX-3||z>=SZ-3)continue;const cells=propCells(t,x,z,bm.propRot);if(cellsOnRoad(cells)||!cellsTouchRoad(cells))continue;if(propRoadMsg(t,x,z,bm.propRot))continue;const gr=typeof svcGrade==='function'?svcGrade(t,x,z,bm.propRot):null;const g=groundY(x,z);if(!gr&&typeof svcGrade==='function')continue;if(canPlaceProp(t,x,(gr?gr.h:g)+1,z,bm.propRot)!==null)continue;let roadEdges=0;for(const[a,b]of cells)for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1]])if(isRoadCell(a+ox,b+oz))roadEdges++;const heights=cells.map(([a,b])=>groundY(a,b));const rough=Math.max(...heights)-Math.min(...heights);const score=dx*dx+dz*dz+rough*rough*.8-Math.min(roadEdges,8)*.035;if(!best||score<best.score)best={x,z,score};}
if(best)break;}
if(best)bm.ghost=[best.x,best.z];}
{const _v32PlaceGhost=placeGhost;placeGhost=function(){if(bmOn&&bm.tool==='svc'&&bm.propSel){snapPropGhost();const r=ghostOK();if(!r.ok){toast('svcplace',r.msg||'Find a clear roadside location.',1800);return}}
return _v32PlaceGhost();}}


{/* HH-TODO: Original called 2 times or captured for deferred use (v101:8836). */ const _dhm=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){if(L&&typeof mCAS!=='undefined'&&L.vp===mCAS)return _dhm(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L);const o=opts||{};const s=o.scale||1;if(!o._hsc){o._hsc=1;o.scale=s*HSC}const r=_dhm(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L);o.scale=s;o._hsc=0;return r}}
for(const k of['villager','husk','wanderer','reeve'])if(MOBS[k]){MOBS[k].h=+(MOBS[k].h*HSC).toFixed(2);MOBS[k].w=+(MOBS[k].w*.93).toFixed(2)}
for(const id in PROP_TYPES){const t=PROP_TYPES[id];if(!t||!(t.cat==='Home'||t.cat==='Decor')||t._psc)continue;t._psc=1;for(const q of t.parts){q[0]*=PSC;q[1]*=PSC;q[2]*=PSC;q[3]*=PSC;q[4]*=PSC;q[5]*=PSC}}
function hhResize(ws,a){try{localStorage.setItem('hh_ws',String(ws));sessionStorage.setItem('hh_auto',JSON.stringify(a))}catch(_){return false}loadingScreen(ws>128?'Raising a bigger island…':'Opening your old island…',2);setTimeout(()=>location.reload(),60);return true}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8840). */ const _sg=startGame;startGame=function(newMode,cont){try{if(typeof HH_TV!=='undefined'){const sv0=cont?loadSave():null;HH_TV=cont&&sv0?(sv0.tv||1):3/* v116 claudeB: terrain version 3, the river valley */}}catch(_){}try{if(cont){const sv=loadSave();if(sv){const ws=sv.ws||128;if(ws!==SX&&hhResize(ws,{cont:true,mode:newMode,slot:curSlot}))return}}
else if(SX!==256&&hhResize(256,{cont:false,mode:newMode,slot:curSlot,name:typeof pendingName==='string'?pendingName:''}))return}catch(_){}
return _sg(newMode,cont)}}
setTimeout(()=>{let a=null;try{a=JSON.parse(sessionStorage.getItem('hh_auto')||'null');sessionStorage.removeItem('hh_auto')}catch(_){}
if(!a)return;try{if(a.slot!=null)curSlot=a.slot;if(a.name&&typeof pendingName!=='undefined')pendingName=a.name}catch(_){}startGame(a.mode,!!a.cont)},400);


const PADX={blocked:'',seen:'',raw:false,told:0};const _hhGP=navigator.getGamepads?navigator.getGamepads.bind(navigator):null;function padRemap(g){if(!g||g.mapping==='standard'||!/054c|dualsense|dualshock|wireless controller|playstation/i.test(g.id))return g;PADX.raw=true;const rb=g.buttons,ax=g.axes;const btn=i=>rb[i]?{pressed:rb[i].pressed,value:rb[i].value,touched:rb[i].touched}:{pressed:false,value:0,touched:false};const ana=(v,on)=>({pressed:on,value:on?1:0,touched:on});const trig=(bi,ai)=>{const b=rb[bi];let v=b?b.value:0;if(ax.length>ai){const a=(ax[ai]+1)/2;if(a>v&&ax[ai]!==0)v=a}return{pressed:v>.5||!!(b&&b.pressed),value:v,touched:v>.05}};const hx=ax.length>7?ax[6]:0,hy=ax.length>7?ax[7]:0;const B=[btn(0),btn(1),btn(3),btn(2),btn(4),btn(5),trig(6,2),trig(7,5),btn(8),btn(9),btn(11),btn(12),ana(0,hy<-.5),ana(0,hy>.5),ana(0,hx<-.5),ana(0,hx>.5),btn(10),btn(13)];return{id:g.id,index:g.index,connected:g.connected,timestamp:g.timestamp,mapping:'standard',buttons:B,axes:[ax[0]||0,ax[1]||0,ax[3]||0,ax[4]||0],vibrationActuator:g.vibrationActuator,hapticActuators:g.hapticActuators}}
function padListSafe(){if(!_hhGP)return[];try{const L=_hhGP();PADX.blocked='';return[...L].map(g=>g?(typeof hasControllerBindings71==='function'&&hasControllerBindings71(g)?g:padRemap(g)):g)}catch(err){PADX.blocked=(err&&err.name)||'blocked';return[]}}
try{Object.defineProperty(navigator,'getGamepads',{configurable:true,value:padListSafe})}catch(_){}
function padCheckText(){if(!_hhGP)return'No controller support in this browser.';if(PADX.blocked||!window.isSecureContext)return'Controller blocked here. Open in its own tab.';if(window.top!==window&&!PADX.seen)return'Open in its own tab, then press a button.';if(!PADX.seen)return'Pair a controller, then press a button.';return'Controller: '+PADX.seen+(PADX.raw?' (layout fixed for ChromeOS)':'')}
function padCheckTick(){const L=padListSafe();const g=L.find(x=>x&&x.connected);if(g)PADX.seen=/054c|dualsense/i.test(g.id)?'DualSense found':/xbox|xinput|045e/i.test(g.id)?'Xbox controller found':/dualshock|wireless controller/i.test(g.id)?'PlayStation controller found':'controller found';let el=document.getElementById('padCheck');const show=!running&&inMenu&&!CAS.on;if(!el&&show){el=document.createElement('div');el.id='padCheck';document.body.appendChild(el)}
if(el){el.style.display=show?'block':'none';if(show)el.textContent=padCheckText()}
if(PADX.blocked&&!PADX.told&&running){PADX.told=1;toast('pad','Chrome is blocking the controller in this window. Open the game in its own tab to use the DualSense.',6000)}}
setInterval(()=>{try{padCheckTick()}catch(_){}},700);const TOK={held:new Map(),cd:new Map()};function tokFoe(e){return e&&!e.dead&&!e.hidden&&((e.type==='husk'&&!e.watch&&!e.creep&&!e.snatch&&!e.carry&&(e.sm==='attack'||e._hh31Pale))||(e.outlaw&&e.outlaw.st==='fight'))}
function tokTick(){const now=cbNow();for(const[e,t]of TOK.held){if(!tokFoe(e)||t<now||Math.hypot(e.x-P.x,e.z-P.z)>9){TOK.held.delete(e);TOK.cd.set(e,now+1.4)}}}
function tokWait(e,dt,dist,dx,dz){if(!tokFoe(e)||dist>7)return false;const now=cbNow();if(TOK.held.has(e))return false;if(TOK.held.size<2&&(TOK.cd.get(e)||0)<now){TOK.held.set(e,now+4+Math.random()*2);return false}
const d=dist||1,side=e._tokS||(e._tokS=Math.random()<.5?1:-1);if(Math.random()<dt*.25)e._tokS=-side;const want=4.6,rad=Math.max(-.8,Math.min(.8,(d-want)*.6));e.dirx=-dz/d*side*.8+dx/d*rad;e.dirz=dx/d*side*.8+dz/d*rad;const l=Math.hypot(e.dirx,e.dirz)||1;e.dirx/=l;e.dirz/=l;e.wantSp=(e.def.speed||2)*.55;e._faceP=true;e.wind=0;if(e.outlaw)e.lawPose={st:'sword'};return true}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8858). */ const _hb=huskBrain;huskBrain=function(e,dist,dx,dz,dt,playerLit,day){if(tokWait(e,dt,dist,dx,dz))return true;return _hb(e,dist,dx,dz,dt,playerLit,day)}}
{const _oa=outlawAI;outlawAI=function(e,dt){const o=e.outlaw;if(o&&o.st==='fight'&&!(o.swingT>0)&&!(e.stunT>0)&&!(o.ko>0)&&e._dyT===undefined){const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(tokWait(e,dt,d,dx,dz))return true}return _oa(e,dt)}}
{const _ph=cbPlayerHurt;cbPlayerHurt=function(e,dmg,src){try{if(e&&(e.brawl||e.outlaw)){const now=cbNow();const W=e._wnd||(e._wnd={n:0,t:0});if(now-W.t>6)W.n=0;W.n++;W.t=now;if(W.n>=3&&!(e._windU>now)&&Math.random()<.75){W.n=0;e._windU=now+1.7;const generation=startGeneration105;/* v106 codex: a queued opening cannot outlive its fight or world. */setTimeout(()=>{try{if(generation===startGeneration105&&!e.dead&&(e.brawl||e.outlaw)&&e._windU>cbNow()&&Math.hypot(e.x-P.x,e.z-P.z)<9){cbMsg((e.v&&e.v.name?e.v.name:'They')+' is winded. Hit now','good');paleSnd('breath',e)}}catch(_){}},420)}}}catch(_){}return _ph(e,dmg,src)}}
function winded(e){return e&&e._windU>cbNow()}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8862). */ const _ai=cbAI;cbAI=function(e,dt){if(winded(e)&&(e.brawl||e.outlaw)&&!e.dead){e.dirx=e.dirz=0;e.wantSp=0;e.wind=0;if(e.brawl&&e.brawl.st==='wind'){e.brawl.st='guard';e.brawl.wind=0}if(e.outlaw)e.outlaw.swingT=0;return true}return _ai(e,dt)}}
{const _pf=cbProf;cbProf=function(e){const r=_pf(e);if(winded(e)&&r)return Object.assign({},r,{block:0});return r}}
const FOLK={sw:null,scan:0,greet:new Map()};function folkTick(dt){if(!running||bmOn||IN.on)return;const now=cbNow();const s=CB.swing;if(s&&s!==FOLK.sw){FOLK.sw=s;for(const v of villagers()){if(v.hidden||v.v.sleeping||v.brawl||v===CB.lock)continue;const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<3.2){v._flU=now+.75;if(Math.random()<.5)npcSay(v,pick(['Watch it!','Hey! Careful!','Mind that!','Are you mad?','Ease off!','You nearly had me!']),1600)}}}
FOLK.scan-=dt;if(FOLK.scan>0)return;FOLK.scan=.6;const V=villagers();for(const v of V){if(v.hidden||v.v.sleeping||v.brawl||v.flee||v._hhFight)continue;const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<6&&d>1.2&&(FOLK.greet.get(v)||0)<now){const f=(typeof friendOf==='function'?friendOf(v):0);const face=(-Math.sin(v.yaw)*(P.x-v.x)-Math.cos(v.yaw)*(P.z-v.z))/(d||1);if(face>.3&&f>8){FOLK.greet.set(v,now+90);v._waveU=now+1.6;const h=skyDay();npcSay(v,pick(f>40?['There you are!','Good to see you, friend.','Ho there!','I hoped I would see you.','Come, talk a moment.']:[h<.45?'Morning.':h<.7?'Good day.':'Evening.','Well met.','Fair weather to you.']),1800)}}
const mx=v.maxHp||(v.def&&v.def.hp)||20;if(v.hp!==undefined&&v.hp<mx*.5&&!v.dead){v._limp=1;v.hp=Math.min(mx,v.hp+.6*.05)}else v._limp=0}
for(let i=0;i<V.length;i++){const a=V[i];if(a.hidden||a.v.sleeping||a._waveU>now||Math.random()>.12)continue;for(let j=i+1;j<V.length;j++){const b=V[j];if(b.hidden||b.v.sleeping)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<3.2&&d>.8&&(FOLK.greet.get(a)||0)<now){a._waveU=now+1.3;b._waveU=now+1.5;FOLK.greet.set(a,now+40);break}}}}
{HH.on("vibeTick:before",function(dt){try{tokTick();folkTick(typeof dt==='number'&&dt<1?dt:.016)}catch(_){}},{id:"vibeTick@v101:8868",owner:"lead",order:-8868,stage:"vibeTick#7",direct:null})}
{const _va=villagerAI;villagerAI=function(e,dt){const r=_va(e,dt);if(e&&e._limp&&!e.flee&&e.wantSp>1.2)e.wantSp*=.6;return r}}
{const _lo=lifeOpts;lifeOpts=function(e,o,d2){_lo(e,o,d2);if(!e||!o)return;const now=cbNow();if(winded(e)){o.fight={st:'wounded',zone:'gut',side:1,guard:0};o.work=false;return}
if(e.blockT>0&&(e.brawl||e.outlaw)){o.fight={st:'block',k:1};return}
if(e.type!=='villager')return;if(e._flU>now&&!o.fight){o.fight={st:'cower',k:Math.min(1,(e._flU-now)/.4)};o.work=false;return}
if(e._waveU>now&&!o.fight&&!o.work){o.wave=true}
if(e._limp&&!o.fight&&(o.spd||0)>.3){o.fight={st:'wounded',zone:e.wound?e.wound.zone:'leg',side:e.wound?e.wound.side:1}}}}


if(S.grim===undefined)S.grim=true;{const _ss=skyState;skyState=function(){const k=_ss();if(S.grim===false)return k;const ov=IN.on?.0:.42;const g=(c,m,t)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return[lerp(c[0],l*m*.96,t),lerp(c[1],l*m*.99,t),lerp(c[2],l*m*1.06,t)]};if(!IN.on){k.top=g(k.top,.8,ov+.1);k.hor=g(k.hor,.9,ov);k.sc=g(k.sc,.94,ov*.8)}
k.lvl*=k.day>.5?.95:.72;return k}}
try{if(localStorage.getItem('hh_hints34')!=='1'){S.padHints=false;S.padGuideAuto=false;localStorage.setItem('hh_hints34','1');saveSettings()}}catch(_){}
drawZoneGrid=function(a){if(zgDirty)computeZoneGrid();const show=bmOn&&(bm.tool==='road'||bm.tool==='zone');for(const C of ZC.cells){if(C.dead)continue;if(C.w.some(i=>lotAt[i]>0))continue;const k=zcZoneOf(C);const col=k&&k!==2&&ZCOL[k]?ZCOL[k]:null;if(!col&&!show)continue;const q=C.q,cx=C.c[0],cz=C.c[1];const ins=(p,f)=>[p[0]+(cx-p[0])*f,p[1]+(cz-p[1])*f];zcQuad(a,q,col?[col[0]*.85,col[1]*.85,col[2]*.85,.55]:[.92,.9,.82,.09]);const e=col?[col[0]*.45,col[1]*.45,col[2]*.45,.85]:[.95,.93,.86,.38];for(let m=0;m<4;m++){const A=q[m],B2=q[(m+1)&3];zcQuad(a,[A,B2,ins(B2,.06),ins(A,.06)],e)}}
if(!net.segs.length&&show)for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!zgrid[i]||lotAt[i]||zone[i])continue;const g=groundY(x,z);if(g<SEA+1)continue;quad(a,x+.02,g+1.035,z+.02,[1,1,1,.16],.96)}};{const _sp=snapPropGhost;snapPropGhost=function(){if(!(bmOn&&bm.tool==='svc'&&bm.ghost&&bm.propSel))return _sp();const t=PROP_TYPES[bm.propSel];if(!t||!propNeedsRoad(t,0)||bm._rotLock)return _sp();const g0=bm.ghost.slice(),r0=bm.propRot;let best=null;for(let k=0;k<4;k++){const r=(r0+k)&3;bm.propRot=r;bm.ghost=g0.slice();_sp();const g=bm.ghost;const ok=!canPlaceProp(t,g[0],groundY(g[0],g[1])+1,g[1],r)&&!propRoadMsg(t,g[0],g[1],r);const d=Math.hypot(g[0]-g0[0],g[1]-g0[1])+(k?.6:0);if(ok&&(!best||d<best.d))best={d,g:g.slice(),r}}
if(best){bm.ghost=best.g;bm.propRot=best.r}else{bm.ghost=g0;bm.propRot=r0;_sp()}}}
document.addEventListener('keydown',e=>{if(e.code==='KeyR'&&bmOn&&bm.tool==='svc')bm._rotLock=true});{const _st=selectTool;selectTool=function(id){bm._rotLock=false;return _st(id)}}
const PCUR={hold:0,idle:0};{const _ub=updateBM;updateBM=function(dt){if(!PAD.on||!PAD.ownMove)return _ub(dt);const mx=inp.mx,mz=inp.mz,m=Math.hypot(mx,mz);if(m>.75)PCUR.hold=Math.min(1.6,PCUR.hold+dt);else PCUR.hold=Math.max(0,PCUR.hold-dt*3);if(m<.05)PCUR.idle+=dt;else PCUR.idle=0;const curve=m>0?Math.pow(m,1.6)/m:0,acc=1+PCUR.hold*.75;inp.mx=mx*curve*acc;inp.mz=mz*curve*acc;const r=_ub(dt);inp.mx=mx;inp.mz=mz;if(PCUR.idle>.12&&PCUR.idle<.6&&bm.tool==='road'){let bn2=null,bd=1.8;for(const n of net.nodes){const d=Math.hypot(n.x-bm.fx,n.z-bm.fz);if(d<bd){bd=d;bn2=n}}if(bn2){const k=Math.min(1,dt*10);bm.fx+=(bn2.x-bm.fx)*k;bm.fz+=(bn2.z-bm.fz)*k}}
return r}}
const LANT={ver:-1,list:[]};function lanternsBuild(){LANT.list.length=0;for(const s of net.segs){const T=RT[s.t];if(!T||T.hidden||!(T.curb||T.tier>=2))continue;const[a,c,b]=segEnds(s);const A=zcArc(a,c,b);const half=T.w/2+(T.verge||0)+.12;for(let d=3,k=0;d<A.L-2;d+=9,k++){const Q=A.at(d);const sd=k%2?1:-1;const x=Q.p[0]+sd*Q.nx*half,z=Q.p[1]+sd*Q.nz*half;const i=Math.floor(x)+Math.floor(z)*SX;if(i<0||i>=SX*SZ)continue;LANT.list.push({x,z,y:surfAt(x,z)})}}LANT.ver=net.ver}
{HH.on("drawProps:filter",function(r0){try{if(LANT.ver!==net.ver)lanternsBuild();if(LANT.list.length){const night=skyDay()<.42;const cx=bmOn?bm.fx:camEx,cz=bmOn?bm.fz:camEz,R=bmOn?Math.max(40,bm.dist*1.4):60;let on=false;const B=(x,y,z,sx,sy,sz,c,e)=>{setTRS(tA,x,y,z,0,sx,sy,sz);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],1);gl.uniform1f(progE.u.uEmit,e?1:0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)};for(const p of LANT.list){const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>R*R)continue;if(!frusSphere(p.x,p.y+1.2,p.z,1.4))continue;if(!on){restoreProgE();gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);on=true}
B(p.x,p.y+1.05,p.z,.09,2.1,.09,[.16,.13,.11]);B(p.x,p.y+2.12,p.z,.26,.05,.26,[.12,.1,.08]);B(p.x,p.y+1.86,p.z,.17,.24,.17,night?[1,.68,.3]:[.35,.3,.22],night)}}}catch(_){}return r0},{id:"drawProps@v101:8887",owner:"lead",order:8887,stage:"drawProps#12",direct:0})}
{const v=document.createElement('div');v.id='vign';document.body.appendChild(v);if(S.grim!==false)document.body.classList.add('grim')}


function roadExtras(V){try{const mud=tileRect('dirt'),grit=tileRect('path'),stone=tileRect('stone');const Lm=[1,0,.62],Lw=[1,0,.44],Lg=[1,0,.36],Lr=[1,0,.8];for(const s of net.segs){const T=RT[s.t];if(!T||T.hidden)continue;const S2=segSamples(s);const half=T.w/2,vg=T.verge||0;const P=(q,o,dy)=>[q.p[0]+q.nx*o,q.y+(dy||0),q.p[1]+q.nz*o];for(let k=0;k<S2.length-1;k++){const A=S2[k],B2=S2[k+1];for(const sd of[-1,1]){const e=sd*(half+vg);const a0=e,a1=e+sd*.45,a2=e+sd*.9;pushQuad(V,P(A,a0,.012),P(A,a1,.012),P(B2,a1,.012),P(B2,a0,.012),mud,Lw);pushQuad(V,P(A,a1,.01),P(A,a2,.004),P(B2,a2,.004),P(B2,a1,.01),mud,Lm)}
if(T.curb){for(const sd of[-1,1]){const o0=sd*(half-.18),o1=sd*(half-.4);pushQuad(V,P(A,o0,.008),P(A,o1,.008),P(B2,o1,.008),P(B2,o0,.008),stone,Lg)}}
else{const rw=T.w>=2?.13:.1,rp=T.w>=2?T.w*.26:0;if(T.w>=2)for(const sd of[-1,1]){const c=sd*rp;pushQuad(V,P(A,c-rw,.01),P(A,c+rw,.01),P(B2,c+rw,.01),P(B2,c-rw,.01),mud,Lr)}
else pushQuad(V,P(A,-rw,.01),P(A,rw,.01),P(B2,rw,.01),P(B2,-rw,.01),grit,Lr)}}}}catch(_){}}
{const P=HS_PAL;const set=(k,v)=>{P[k]=v};set('plaster',[[.72,.68,.6],[.66,.61,.51],[.6,.55,.46],[.7,.64,.53],[.56,.52,.47],[.64,.6,.55]]);set('planks',[[.36,.28,.2],[.32,.25,.18],[.42,.34,.25],[.3,.24,.19],[.38,.31,.23],[.34,.27,.2]]);set('stone_brick',[[.48,.47,.44],[.42,.41,.39]]);set('brick',[[.44,.27,.21],[.4,.25,.2]]);set('log',[.28,.2,.13]);set('beam',[.2,.15,.1]);set('stone',[.44,.42,.39]);set('plinth',[.34,.33,.31]);set('thatch',[[.42,.36,.26],[.38,.33,.24],[.46,.39,.28]]);set('shingle',[[.3,.24,.2],[.26,.23,.21],[.24,.25,.27],[.3,.27,.25],[.22,.22,.22]]);set('slate',[[.2,.22,.25],[.24,.24,.27],[.18,.2,.22]]);set('frame',[.22,.17,.12]);set('glass',[.16,.17,.18]);set('door',[[.25,.18,.12],[.2,.16,.12],[.28,.2,.15],[.22,.19,.15]]);set('shutter',[[.27,.24,.2],[.24,.24,.22],[.3,.22,.18],[.26,.25,.2],[.23,.21,.21]]);set('flower',[[.5,.3,.3],[.55,.5,.32],[.45,.38,.4],[.6,.58,.52],[.4,.36,.45]]);set('leaf',[.22,.3,.18]);set('awning',[[.4,.18,.16],[.22,.28,.34],[.25,.32,.22],[.45,.36,.2]]);set('cream',[.62,.58,.5]);set('wood',[.34,.26,.18]);set('raw',[.5,.41,.3])}
{progT.uT=gl.getUniformLocation(progT.p,'uT');progT.uCamF=gl.getUniformLocation(progT.p,'uCamF');const gr=gl.getUniformLocation(progT.p,'uGR');const r=tileRect('grass_top');gl.useProgram(progT.p);gl.uniform4f(gr,r[0],r[1],r[2]-r[0],r[3]-r[1])}


function vH(vx,vz){return naturalCornerY(vx,vz,(terrainHeights[Math.max(0,Math.min(SX-1,vx))+Math.max(0,Math.min(SZ-1,vz))*SX]||0)+1)}
function vShade(vx,vz){if(vx<2||vz<2||vx>SX-2||vz>SZ-2)return 1;const gx=(vH(vx+1,vz)-vH(vx-1,vz))*.5,gz=(vH(vx,vz+1)-vH(vx,vz-1))*.5;return Math.max(.55,Math.min(1.06,(1-gx*.42-gz*.3)/Math.hypot(gx,1,gz)))}
function vSun(vx,vz,fb){if(vx<1||vz<1||vx>=SX||vz>=SZ)return fb;let s=0;for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const x=vx+dx,z=vz+dz;const h=terrainHeights[x+z*SX];let v=sunFrac(x,h+1,z);if(v===0&&get(x,h+1,z))v=fb;s+=v}return s*.25}
const SHD={R:2,tex:null,buf:null,t:-99,key:'',loc:null,on:null};function sunDir(){const p=phaseOf(tod),a=p*6.2832;const x=Math.cos(a),y=Math.max(.08,Math.sin(a)),z=.3;const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]}
function shStamp(B,N,cx,cz,rx,rz,v){const R=SHD.R;const x0=Math.max(0,Math.floor((cx-rx)*R)),x1=Math.min(N-1,Math.ceil((cx+rx)*R)),z0=Math.max(0,Math.floor((cz-rz)*R)),z1=Math.min(N-1,Math.ceil((cz+rz)*R));for(let z=z0;z<=z1;z++){const dz=(z/R-cz)/rz;for(let x=x0;x<=x1;x++){const dx=(x/R-cx)/rx;const d=dx*dx+dz*dz;if(d>1)continue;const i=x+z*N;const a=v*(1-d*d*.6);if(a>B[i])B[i]=a}}}

function shCast(B,N,cx,cz,rx,rz,h0,h1,sd,v){const k=Math.hypot(sd[0],sd[2])/sd[1];const ox=-sd[0]/(Math.hypot(sd[0],sd[2])||1),oz=-sd[2]/(Math.hypot(sd[0],sd[2])||1);const L0=Math.min(h0*k,40),L1=Math.min(h1*k,48);const st=Math.max(.4,Math.min(rx,rz)*.7);for(let t=L0;t<=L1;t+=st)shStamp(B,N,cx+ox*t,cz+oz*t,rx,rz,v)}
function shBuild(){SHD.R=typeof PQ!=='undefined'?PQ.shR:2;const N=SX*SHD.R;if(!SHD.buf||SHD.buf.length!==N*N)SHD.buf=new Uint8Array(N*N);const B=SHD.buf;B.fill(0);const sd=sunDir();if(sd[1]<.1){SHD.night=1}else SHD.night=0;if(!SHD.night){const fx=bmOn?bm.fx:P.x,fz=bmOn?bm.fz:P.z,RR=bmOn?Math.max(70,bm.dist*1.8):80,near=(x,z)=>Math.abs(x-fx)<RR&&Math.abs(z-fz)<RR;for(const t of treeCanopies){if(t._fell||!near(t.x,t.z))continue;const h=treeTall(t);if(!h)continue;const r=t.pine?1.5:2.1;shCast(B,N,t.x,t.z,.28,.28,0,h-1,sd,140);shCast(B,N,t.x,t.z,r,r,h-1.5,h+1,sd,128)}
for(const l of lots){if(l.state!=='done'&&l.state!=='site')continue;const H=(BP_DEF[l.plan]&&hsStyle(l)?((hsStyle(l).F||1)*STOREY+1.5):4);const W=l.rot&1?l.D:l.W,D=l.rot&1?l.W:l.D;const cx=l.x+W/2,cz=l.z+D/2;if(!near(cx,cz))continue;shCast(B,N,cx,cz,W*.55,D*.55,0,H,sd,165)}
for(const p of props){const t=p.t;if(!t||t.hc<2||t.block===false||!near(p.cx,p.cz))continue;shCast(B,N,p.cx,p.cz,p.W*.5,p.D*.5,0,t.hc,sd,120)}
if(typeof shExtra831==='function')try{shExtra831(B,N,sd,near)}catch(e){console.warn('shadows831',e)}}
const T=new Uint8Array(B.length);for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const i=x+z*N;T[i]=(B[i]*4+B[i-1]+B[i+1]+B[i-N]+B[i+N])>>3}
if(!SHD.tex){SHD.tex=gl.createTexture()}gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,SHD.tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,N,N,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,T);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0)}
function shBind(){if(!SHD.loc){SHD.loc=gl.getUniformLocation(progT.p,'uShM');SHD.on=gl.getUniformLocation(progT.p,'uShOn');SHD.ws=gl.getUniformLocation(progT.p,'uShW');gl.uniform1i(SHD.loc,1)}
const want=S.shadows!==false&&!IN.on&&running&&(typeof PQ==='undefined'||PQ.sh);if(!want){gl.uniform1f(SHD.on,0);return}
const now=performance.now()/1000;const sd=sunDir();const key=Math.round(sd[0]*40)+':'+Math.round(sd[1]*40)+':'+Math.round((bmOn?bm.fx:P.x)/24)+':'+Math.round((bmOn?bm.fz:P.z)/24)+':'+lots.length+':'+props.length+':'+treeCanopies.length;if(!SHD.tex||(key!==SHD.key&&now-SHD.t>2.2)){SHD.key=key;SHD.t=now;try{shBuild()}catch(e){console.warn('shadows',e)}}
gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,SHD.tex);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(SHD.on,SHD.night?0:Math.min(1,(sd[1]-.08)*4)*(typeof lookLiving831==='function'&&lookLiving831()?.68:.46));gl.uniform1f(SHD.ws,1/SX)}
if(S.shadows===undefined)S.shadows=true;


const CART={list:[],ver:-1,adj:new Map(),seg:new Map(),t:0,creak:0};function cartKey(){const n=net.segs.length;return net.ver+':'+n+':'+(n?net.segs[n-1].id:0)}
function cartNet(){CART.adj.clear();CART.seg.clear();for(const s of net.segs){const T=RT[s.t];if(!T||T.hidden||T.w<2)continue;const S2=segSamples(s);const pts=[],cum=[0];for(let k=0;k<S2.length;k++){const q=S2[k];pts.push({x:q.p[0],y:q.y,z:q.p[1],nx:q.nx,nz:q.nz});if(k)cum.push(cum[k-1]+Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z))}
if(pts.length<2)continue;CART.seg.set(s.id,{s,pts,cum,L:cum[cum.length-1],w:T.w});for(const n of[s.a,s.b]){if(!CART.adj.has(n))CART.adj.set(n,[]);CART.adj.get(n).push(s.id)}}
CART.ver=cartKey();CART.list=CART.list.filter(c=>CART.seg.has(c.sid))}
function cartAt(G,d){const c=G.cum;let i=1;while(i<c.length-1&&c[i]<d)i++;const a=G.pts[i-1],b=G.pts[i];const t=Math.max(0,Math.min(1,(d-c[i-1])/((c[i]-c[i-1])||1)));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,nx:a.nx,nz:a.nz,dx:b.x-a.x,dz:b.z-a.z}}
function cartSpawn(){const ids=[...CART.seg.keys()];if(!ids.length)return;const sid=ids[(Math.random()*ids.length)|0];const G=CART.seg.get(sid);CART.list.push({sid,dir:Math.random()<.5?1:-1,d:Math.random()*G.L,sp:1.5+Math.random()*.9,ox:Math.random()<.4,col:Math.random(),ph:Math.random()*6,x:0,y:0,z:0,yaw:0})}
function cartTick(dt){if(!running)return;if(CART.ver!==cartKey())cartNet();if(!CART.seg.size){CART.list.length=0;return}
const pop=villagers().length;const built=lots.reduce((n,l)=>n+(l.state==='done'?1:0),0);const want=Math.min(typeof PQ!=='undefined'?PQ.carts:26,1+Math.floor(pop/2.5)+Math.floor(built/3));if(CART.list.length<want&&Math.random()<dt*.6)cartSpawn();if(CART.list.length>want+2)CART.list.pop();for(const c of CART.list){const G=CART.seg.get(c.sid);if(!G)continue;const ix=Math.floor(c.x),iz=Math.floor(c.z);const jam=(ix>=0&&iz>=0&&ix<SX&&iz<SZ)?Math.min(.6,(traffic[ix+iz*SX]||0)*.04):0;const v=c.sp*(1-jam)*(c.ox?.7:1);c.d+=v*dt*c.dir;c.ph+=v*dt*3.2;if(c.d<0||c.d>G.L){const node=c.d<0?G.s.a:G.s.b;const nx=(CART.adj.get(node)||[]).filter(id=>id!==c.sid);const next=nx.length?nx[(Math.random()*nx.length)|0]:c.sid;const H=CART.seg.get(next);if(!H){c.dir=-c.dir;c.d=Math.max(0,Math.min(G.L,c.d));continue}if(next===c.sid){c.dir=-c.dir;c.d=c.d<0?0:G.L}else{c.sid=next;c.dir=H.s.a===node?1:-1;c.d=c.dir>0?0:H.L}}
const H=CART.seg.get(c.sid);const p=cartAt(H,Math.max(0,Math.min(H.L,c.d)));const lane=Math.min(.9,H.w*.24)*c.dir;c.x=p.x+p.nx*lane;c.z=p.z+p.nz*lane;c.y=p.y;const fx=p.dx*c.dir,fz=p.dz*c.dir;if(fx||fz){const ty=Math.atan2(-fx,-fz);let dd=ty-c.yaw;while(dd>Math.PI)dd-=6.2832;while(dd<-Math.PI)dd+=6.2832;c.yaw+=dd*Math.min(1,dt*6)}}
CART.creak-=dt;if(CART.creak<=0&&!bmOn){CART.creak=3+Math.random()*4;let n=null,bd=12;for(const c of CART.list){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<bd){bd=d;n=c}}if(n)try{SFX.creak(n.x,n.y+.8,n.z)}catch(_){}}}
function cartDraw(c,night){const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);const W=(lx,ly,lz,sx,sy,sz,col,e)=>{setTRS(tA,c.x+cs*lx+sn*lz,c.y+ly,c.z-sn*lx+cs*lz,c.yaw,sx,sy,sz);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],1);gl.uniform1f(progE.u.uEmit,e?1:0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)};const hide=c.ox?[.36,.3,.24]:(c.col<.4?[.26,.18,.12]:c.col<.7?[.36,.3,.26]:[.18,.16,.15]);const wood=[.3,.22,.15],dark=[.14,.11,.08];const step=Math.sin(c.ph);W(0,.92,-1.15,.36,.42,1.0,hide);W(0,1.18,-1.78,.24,.3,.42,hide);W(0,1.0,-1.98,.18,.2,.24,hide);for(const[lx,lz,ph]of[[-.13,-.78,0],[.13,-.78,Math.PI],[-.13,-1.52,Math.PI],[.13,-1.52,0]]){const k=Math.sin(c.ph+ph)*.07;W(lx,.36+Math.max(0,k),lz+k,.1,.72,.1,dark)}
W(-.22,.85,-.5,.04,.04,1.1,wood);W(.22,.85,-.5,.04,.04,1.1,wood);W(0,.62+step*.01,.35,.95,.08,1.25,wood);W(-.47,.78,.35,.05,.28,1.25,wood);W(.47,.78,.35,.05,.28,1.25,wood);W(0,.78,.97,.95,.28,.05,wood);const load=c.col<.33?[.52,.44,.28]:c.col<.66?[.33,.25,.17]:[.42,.4,.36];W(-.18,.84,.48,.42,.36,.5,load);W(.2,.82,.2,.38,.3,.42,load);for(const sd of[-1,1]){W(sd*.53,.36,.35,.07,.62,.62,dark);W(sd*.55,.36,.35,.04,.18,.18,[.4,.36,.3])}
W(0,1.02,-.18,.28,.36,.26,[.28,.24,.2]);W(0,1.32,-.18,.17,.18,.17,[.58,.45,.36]);W(0,1.44,-.18,.24,.05,.24,[.22,.18,.13]);if(night){W(.42,1.25,-.25,.11,.15,.11,[1,.72,.32],1)}}
{HH.on("drawProps:filter",function(r){try{if(CART.list.length){const night=skyDay()<.42;const cx=bmOn?bm.fx:camEx,cz=bmOn?bm.fz:camEz,R=bmOn?Math.max(50,bm.dist*1.5):55;let on=false;for(const c of CART.list){const dx=c.x-cx,dz=c.z-cz;if(dx*dx+dz*dz>R*R)continue;if(!frusSphere(c.x,c.y+.8,c.z,2.5))continue;if(!on){restoreProgE();on=true}
const ix=Math.max(0,Math.min(SX-1,Math.floor(c.x))),iz=Math.max(0,Math.min(SZ-1,Math.floor(c.z)));gl.uniform1f(progE.u.uSunF,sunFrac(ix,Math.floor(c.y)+1,iz));gl.uniform1f(progE.u.uBL,blight[IDX(ix,Math.max(0,Math.min(SY-1,Math.floor(c.y)+1)),iz)]/10);cartDraw(c,night)}}}catch(_){}return r},{id:"drawProps@v101:8933",owner:"lead",order:8933,stage:"drawProps#12",direct:0})}
{HH.on("vibeTick:before",function(dt){try{cartTick(typeof dt==='number'&&dt<1?dt:.016)}catch(_){}},{id:"vibeTick@v101:8935",owner:"lead",order:-8935,stage:"vibeTick#7",direct:null})}
function covRing(a,cx,cz,r,col,fill){const N=Math.max(24,Math.round(r*3.2)),w=.32;for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832;const P=(rr,an)=>[cx+Math.cos(an)*rr,cz+Math.sin(an)*rr];zcQuad(a,[P(r-w,a0),P(r,a0),P(r,a1),P(r-w,a1)],col);if(fill){const m=[cx,cz];zcQuad(a,[m,P(r-w,a0),P(r-w,a1),m],fill)}}}
function drawCoverage(a){if(!bmOn||!bm.ghost||!bm.propSel)return;const t=PROP_TYPES[bm.propSel];if(!t||!t.svc)return;const g=bm.ghost;const[W,D]=propRotDims(t,bm.propRot||0);const gx=g[0]+W/2,gz=g[1]+D/2;for(const p of props){if(!p.t.svc||p.t.svc.t!==t.svc.t)continue;covRing(a,p.cx,p.cz,p.t.svc.r,[.85,.85,.75,.32],null)}
covRing(a,gx,gz,t.svc.r,[.62,.92,1,.75],[.55,.85,1,.09])}
{const bb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cubeV),gl.STATIC_DRAW);IB.meshes.box=()=>({buf:bb,n:cubeV.length/6});if(IB.sw)IB.sw.box=0}

/* ===================== PHASE 4 (v39): THE CONSOLE STYLE TOWN INTERFACE =====================
   Laid out like Cities: Skylines on PlayStation: one icon toolbar along the bottom with a label over the chosen tool,
   and a status bar under it with time and speed, coin and daily income, the town's name, population with a mood
   face, and the demand bars. With controller hints switched on (Settings), PlayStation glyphs sit on the bar. */
const TB_ICON={
  look:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l5 5"/>',
  road:'<path d="M8 21l3-18M16 21l-3-18"/><path d="M12 6v2M12 11v2M12 16v2"/>',
  zone:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  land:'<path d="M3 19l6-9 4 6 3-4 5 7z"/><circle cx="17" cy="6" r="2"/>',
  ward:'<path d="M6 21V4l10 3-10 4"/><path d="M6 4h0"/>',
  svc:'<path d="M5 10h14l-2-5H7z"/><path d="M7 10v9M17 10v9M5 19h14M10 13h4v6h-4z"/>',
  build:'<path d="M14 5l5 5-3 3-5-5z"/><path d="M12 9l-8 8 3 3 8-8"/>',
  view:'<path d="M12 4l9 5-9 5-9-5z"/><path d="M3 14l9 5 9-5"/>',
  budget:'<path d="M7 9c0-3 10-3 10 0l2 9c0 2-14 2-14 0z"/><path d="M9 6l3-2 3 2"/><circle cx="12" cy="14" r="1.6"/>',
  town:'<path d="M4 21V10l4-3v3l4-3 4 3V7l4 3v11z"/><path d="M10 21v-5h4v5"/>'};
function tbIcon(id){const p=TB_ICON[id];return p?`<svg viewBox="0 0 24 24" class="tbi" aria-hidden="true">${p}</svg>`:''}
{const _rt=renderTools;renderTools=function(){_rt();try{const t=$('#tvTools');const B=[...t.querySelectorAll('button.tool')];B.forEach((b,i)=>{const T=TOOLS[i];if(!T)return;const id=T[0];if(b.querySelector('.tbi'))return;
    b.innerHTML=tbIcon(id)+`<span class="tbl">${T[1]}</span>`;b.dataset.tool=id;b.setAttribute('aria-label',T[1])});
    let tip=document.getElementById('tbTip');if(!tip){tip=document.createElement('div');tip.id='tbTip';document.body.appendChild(tip)}
    const on=t.querySelector('button.tool.on');tip.textContent=on?on.getAttribute('aria-label'):'';tip.style.display=on&&bmOn?'block':'none';
    if(on){const r=on.getBoundingClientRect();tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(r.top-8)+'px'}
    let gl2=document.getElementById('tbPad');if(!gl2){gl2=document.createElement('div');gl2.id='tbPad';t.parentNode.insertBefore(gl2,t)}
    gl2.innerHTML=PAD.on&&S.padHints?`<span>${bn(14)} ${bn(15)} tools</span><span>${bn(4)} ${bn(5)} options</span><span>${bn(10)} pause</span><span>${bn(11)} help</span>`:'';gl2.style.display=gl2.innerHTML?'flex':'none'}catch(_){}}}
/* the status bar, refreshed twice a second */
function tbStatus(){if(!bmOn)return;let el=document.getElementById('tvStatus');if(!el){el=document.createElement('div');el.id='tvStatus';const bt=document.getElementById('tvBottom');if(!bt)return;bt.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;const k=b.dataset.st;if(k==='speed'){const sp=[...document.querySelectorAll('#tvSpeed button')];const want=bm.speed===0?'1':bm.speed===1?'3':'0';const x=sp.find(q=>q.dataset.sp===want);if(x)tapEl(x)}
      else if(k==='pop'){try{selectTool('town')}catch(_){}}else if(k==='coin'){try{selectTool('budget')}catch(_){}}})}
  const hr=(phaseOf(tod)*24+6)%24,h=Math.floor(hr),m=Math.floor((hr-h)*60);const time=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  const season=['Spring','Summer','Autumn','Winter'][Math.floor(((Math.max(1,dayCount)-1)%32)/8)];
  const coin=isCreative()?'&#8734;':Math.round(town.coin||0).toLocaleString();const inc=Math.round(town.lastInc||0);const pop=town.pop||0,cap=town.beds||0;const mood=Math.round(town.mood??60);
  const face=mood>=70?'':mood>=45?'':mood>=25?'':'';
  const spd=bm.speed===0?'':bm.speed===3?'&#9654;&#9654;&#9654;':'&#9654;';
  let dem='';try{dem=demandHTML()}catch(_){}
  /* v105 codex: avoid replacing unchanged status DOM and forcing layout every half-second. */
  const markup105=`<button class="stb sp${bm.speed===0?' paused':''}" data-st="speed"><b>${spd}</b><span>Day ${dayCount} &middot; ${time}<small>${season}</small></span></button>
    <button class="stb" data-st="coin"><b>&#9673;</b><span>${coin}<small class="${inc<0?'neg':'pos'}">${isCreative()?'free':(inc>=0?'+':'')+inc+' a day'}</small></span></button>
    <div class="stb nm"><span>${(town.name||'Esmaru: Those Who Come Home')}<small>${TOWN_LEVELS[(town.level||1)-1].n}</small></span></div>
    <button class="stb" data-st="pop"><b></b><span>${pop.toLocaleString()} / ${cap}<small>${face} mood ${mood}</small></span></button>
    <div class="stb dm">${dem}</div>`;if(el._markup105!==markup105){el.innerHTML=markup105;el._markup105=markup105}}
setInterval(()=>{try{if(bmOn){tbStatus();const t=$('#tvTools'),on=t&&t.querySelector('button.tool.on'),tip=document.getElementById('tbTip');if(tip&&on){const r=on.getBoundingClientRect();tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(r.top-8)+'px';tip.style.display='block'}}else{const tip=document.getElementById('tbTip');if(tip)tip.style.display='none'}}catch(_){}},500);


var HH_TV=2;const CRIME_HEAT={pts:[],ver:0};function crimeMark(x,z,w){if(!isFinite(x)||!isFinite(z))return;CRIME_HEAT.pts.push({x,z,w:w||1,d:dayCount});if(CRIME_HEAT.pts.length>240)CRIME_HEAT.pts.splice(0,CRIME_HEAT.pts.length-240);CRIME_HEAT.ver++;if(bm.view==='crime')ovDirty=true}

{const _cb=cbBrawl;cbBrawl=function(e,who){const r=_cb(e,who);try{if(e&&e.brawl)crimeMark(e.x,e.z,.8)}catch(_){}return r}}
{const _os=outSpawn;outSpawn=function(){const e=_os.apply(this,arguments);try{if(e)crimeMark(e.x,e.z,2.2)}catch(_){}return e}}
{const _gr=grab;grab=function(e,t){const r=_gr(e,t);try{if(t)crimeMark(t.x,t.z,1.6)}catch(_){}return r}}
function crimeAt(x,z){let h=0;const now=dayCount;for(const p of CRIME_HEAT.pts){const age=now-p.d;if(age>12)continue;const dx=p.x-x,dz=p.z-z;const d2=dx*dx+dz*dz;if(d2>400)continue;h+=p.w*(1-age/12)*(1-Math.sqrt(d2)/20)}
if(typeof covered==='function'&&covered('safety',x,z))h*=.45;return h}
function happyAt(x,z){const i=x+z*SX;const id=lotAt[i];if(!id)return-1;let s=0,n=0;for(const v of villagers()){if(v.v.home!==id)continue;s+=v.v.mood??60;n++}return n?s/n:-1}
{const _ro=renderOpts;renderOpts=function(){_ro();try{if(bm.tool!=='view')return;const row=document.querySelector('#tvOpts .orow');if(!row||row.querySelector('[data-v=happy]'))return;for(const[k,l]of[['happy','Happiness'],['crime','Crime']]){const b=chip(l,bm.view===k,()=>{bm.view=k;bm.sub=k;ovDirty=true;renderOpts()});b.dataset.v=k;const anchor=[...row.children].find(c=>/Water/.test(c.textContent));row.insertBefore(b,anchor||null)}}catch(_){}}}
{const _rt=renderTools;renderTools=function(){_rt();try{const on=document.querySelector('#tvTools button.tool.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'})}catch(_){}}}
{const _pt=padTV;padTV=function(B,pr,rl,lx,ly,rx,ry,dt,g){PAD.tv9=rl(9)&&bm.tool==='look'?performance.now():0;return _pt(B,pr,rl,lx,ly,rx,ry,dt,g)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:8993). */ const _op=openPause;openPause=function(){if(PAD.tv9&&performance.now()-PAD.tv9<60&&bmOn){PAD.tv9=0;selectTool('view');return}return _op.apply(this,arguments)}}
const RIV={seed:null,pts:[]};function riverPts(){if(RIV.seed===SEED)return RIV.pts;const P=[];const a=(hash3(7,SEED%1000,3,SEED)||.3)*6.283;const n=48;for(let i=0;i<=n;i++){const s=.16+.84*i/n;const r=s*SX*.52;const wob=Math.sin(s*11+SEED%7)*9+Math.sin(s*23)*3;P.push([SX/2+Math.cos(a)*r-Math.sin(a)*wob,SZ/2+Math.sin(a)*r+Math.cos(a)*wob,s])}
RIV.seed=SEED;RIV.pts=P;return P}
function riverDist(x,z){const P=riverPts();let bd=1e9,bs=0;for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[bx,bz]=P[i+1];const vx=bx-ax,vz=bz-az;const L=vx*vx+vz*vz||1;let t=((x-ax)*vx+(z-az)*vz)/L;t=t<0?0:t>1?1:t;const dx=ax+vx*t-x,dz=az+vz*t-z;const d=dx*dx+dz*dz;if(d<bd){bd=d;bs=P[i][2]}}return[Math.sqrt(bd),bs]}
function worldShape(x,z,h,d,isl){if(HH_TV<2||SX<=128)return h;let r=h;const cl=fbm2(x*.045+31,z*.045,SEED+71,2);if(isl>.08&&isl<.55&&cl>.58){const shelf=SEA+5+Math.round((cl-.58)*18);r=Math.max(r,shelf)}
const[rd,rs]=riverDist(x,z);if(HH_TV>=3){/* v116 claudeB (Jessie): a river you can live beside. Mostly a shallow river you can wade, wash in and draw water from; a few deep stretches that take people; a flat floodplain on both banks to build on; then the valley side easing up to the land. */const w=2.6+rs*2.4,top=Math.max(SEA+2,r),F=7,B=Math.min(18,4+Math.max(0,top-SEA-2)*1.15),deep=rs>.88||(rs>.48&&rs<.57)||Math.sin(rs*19+SEED%13)*.6+Math.sin(rs*7.3+1.7)*.4>.45;if(rd<w)r=Math.min(r,deep?SEA-2-Math.round(Math.min(3,(w-rd)*1.4)):SEA-1);else if(rd<w+1.2)r=r>=SEA-1?SEA:r;else if(rd<w+2.4)r=r>=SEA-1?SEA+1:r;else if(rd<w+2.4+F)r=r>=SEA-1?SEA+2:r;else if(rd<w+2.4+F+B){const u=(rd-w-2.4-F)/B,e2=u*u*(3-2*u);r=Math.min(r,Math.round(SEA+2+(top-SEA-2)*e2))}return r}const w=2.2+rs*1.6;if(rd<w)r=Math.min(r,SEA-1-Math.round((w-rd)*.5));else if(rd<w+3)r=Math.min(r,Math.max(SEA+1,SEA+1+Math.round((rd-w)*1.3)));return r}
function treeLOD(P){let tr=null;const cr=[];for(const q of P){if(q[0]==='trunk'&&!tr)tr=q;else if(q[0]!=='trunk')cr.push(q)}if(!cr.length)return P;let r=0,g=0,b=0,y0=1e9,y1=-1e9,rad=0;for(const q of cr){r+=q[7];g+=q[8];b+=q[9];y0=Math.min(y0,q[2]-q[5]*.5);y1=Math.max(y1,q[2]+q[5]*.5);rad=Math.max(rad,Math.hypot(q[1],q[3])+Math.max(q[4],q[6])*.5)}
const n=cr.length;const out=[];if(tr)out.push(tr);out.push(['crown',0,(y0+y1)/2,0,rad*1.9,(y1-y0)*1.05,rad*1.9,r/n,g/n,b/n,1]);return out}
{const _if=ibFlush;ibFlush=function(L){const q=IB.q.box;if(q&&q.n){try{const d=q.d,n=Math.min(q.n,420);const wasB=gl.isEnabled(gl.BLEND);gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(progE.u.uVP,false,L.vp||mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,L.sk.sc);gl.uniform1f(progE.u.uSkyLevel,L.sk.lvl);gl.uniform1f(progE.u.uAmb,L.amb);setFogU(progE,L.fogNear,L.fogFar,L.fogCol);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(let i=0;i<n;i++){const o=i*14;setTRS(tA,d[o],d[o+1],d[o+2],d[o+3],d[o+4],d[o+5],d[o+6]);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,d[o+8],d[o+9],d[o+10],d[o+11]);gl.uniform1f(progE.u.uEmit,d[o+7]);gl.uniform1f(progE.u.uSunF,d[o+12]);gl.uniform1f(progE.u.uBL,d[o+13]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
if(!wasB)gl.disable(gl.BLEND)}catch(_){}q.n=0}return _if(L)}}


var PQ={sh:true,shR:2,tree:2.2,carts:26,sway:420};function pqSet(){const q=S.quality??1,L=(typeof DR!=='undefined'?DR.level:0)||0;if(q===0){PQ.sh=L<2;PQ.shR=1;PQ.tree=1.4;PQ.carts=8;PQ.sway=150}
else if(q===1){PQ.sh=true;PQ.shR=L>=1?1:2;PQ.tree=[2.2,1.7,1.35][L];PQ.carts=[20,14,10][L];PQ.sway=[420,260,160][L]}
else{PQ.sh=true;PQ.shR=L>=2?1:2;PQ.tree=[2.6,2.1,1.6][L];PQ.carts=[26,20,14][L];PQ.sway=[600,420,260][L]}
if(typeof SHD!=='undefined')SHD.key=''}
{const _pa=perfApply;perfApply=function(){const r=_pa.apply(this,arguments);try{pqSet()}catch(_){}return r}}
pqSet();const AMB={on:false,t:0,src:{},near:{}};function ambNode(type,f,q){const s=AC.createBufferSource();s.buffer=noiseBuffer;s.loop=true;s.loopStart=Math.random();const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start(0,Math.random()*1.5);return{g,fl}}
function ambInit(){if(AMB.on||!AC||!noiseBuffer||!master)return;try{AMB.src.river=ambNode('bandpass',820,.7);AMB.src.surf=ambNode('lowpass',420);AMB.src.leaf=ambNode('highpass',2600);AMB.src.town=ambNode('bandpass',420,1.6);AMB.on=true}catch(_){}}
function ambSample(){const lx=bmOn?bm.fx:P.x,lz=bmOn?bm.fz:P.z;let water=0,tot=0;for(let dz=-15;dz<=15;dz+=3)for(let dx=-15;dx<=15;dx+=3){const x=Math.floor(lx+dx),z=Math.floor(lz+dz);if(x<0||z<0||x>=SX||z>=SZ)continue;tot++;if(groundY(x,z)<SEA)water++}
let trees=0;for(const t of treeCanopies){const dx=t.x-lx,dz=t.z-lz;if(dx*dx+dz*dz<144&&(typeof treeTall!=='function'||treeTall(t)))trees++}
let folk=0;for(const v of villagers()){if(v.hidden||v.v.sleeping)continue;const dx=v.x-lx,dz=v.z-lz;if(dx*dx+dz*dz<400)folk++}
let rd=99;try{if(typeof HH_TV!=='undefined'&&HH_TV>=2&&SX>128)rd=riverDist(lx,lz)[0]}catch(_){}
AMB.near={water:tot?water/tot:0,trees,folk,rd}}
function ambTick(dt){if(!AC||S.volume<=0)return;ambInit();if(!AMB.on)return;AMB.t-=dt;if(AMB.t>0)return;AMB.t=.4;const live=running&&!IN.on&&!inMenu;if(live)ambSample();const N=AMB.near,now=AC.currentTime,k=bmOn?.55:1,night=skyDay()<.3,wind=Math.min(1.6,windNow());const set=(n,v)=>{const s=AMB.src[n];if(s)s.g.gain.setTargetAtTime(live?v*k:0,now,.5)};set('river',Math.max(0,1-N.rd/16)*.07);const sw=N.water>0&&N.water<.95?Math.min(1,N.water*2.2):N.water>=.95?.35:0;const swell=.75+.25*Math.sin(now*.45);set('surf',sw*.05*swell);if(AMB.src.surf)AMB.src.surf.fl.frequency.setTargetAtTime(320+swell*260,now,.6);set('leaf',Math.min(1,N.trees/6)*.018*(.4+wind*.6));set('town',Math.min(1,N.folk/7)*.022*(night?.3:1));if(live&&night&&!bmOn&&N.trees<10&&(typeof seasonNow==='function'?seasonNow()!==3:true)&&Math.random()<.35){try{for(let i=0;i<3;i++)fxO({f:4200+Math.random()*400,v:.006,d:.035,dl:i*.07})}catch(_){}}}
{HH.on("vibeTick:before",function(dt){try{ambTick(typeof dt==='number'&&dt<1?dt:.016)}catch(_){}},{id:"vibeTick@v101:9018",owner:"sol",order:-9018,stage:"vibeTick#7",direct:null})}
{setInterval(()=>{try{const g=padGet&&padGet();if(g&&(g.buttons.some(b=>b.pressed)||g.axes.some(a=>Math.abs(a)>.35)))document.body.classList.remove('padtouch')}catch(_){}},250);addEventListener('touchstart',()=>{if(PAD.on)document.body.classList.add('padtouch')},{passive:true})}


var skipBushLump=false;const NATB=new Set([GRASS,SAND,STONE,DIRT]);const NC={up:1.5,dn:1.5};const SEAR={m:null};function natCol(x,z){if(x<0||z<0||x>=SX||z>=SZ)return false;const i=x+z*SX;if(roadT[i])return false;const h=terrainHeights[i];if(!(h>=0&&h<SY))return false;return NATB.has(world[IDX(x,h,z)])}
function nRamp(vx,vz){let m=0,gx=0,gz=0;const H=NRH;let k=0;for(let dz=-2;dz<=1;dz++){const z=vz+dz<0?0:vz+dz>=SZ?SZ-1:vz+dz;for(let dx=-2;dx<=1;dx++){const x=vx+dx<0?0:vx+dx>=SX?SX-1:vx+dx;const h=terrainHeights[x+z*SX];H[k++]=h;m+=h;gx+=h*(dx+.5);gz+=h*(dz+.5)}}
m/=16;gx/=20;gz/=20;let e=0;k=0;for(let dz=-2;dz<=1;dz++)for(let dx=-2;dx<=1;dx++){const r=H[k++]-m-gx*(dx+.5)-gz*(dz+.5);e+=r*r}
NRH.m=m;const rms=Math.sqrt(e/16);return rms<.4?1:rms>1.5?0:1-(rms-.4)/1.1}
const NRH=new Float32Array(16);function naturalCornerY(vx,vz,fb){if(vx<1||vz<1||vx>=SX-1||vz>=SZ-1)return fb;const i0=(vx-1)+(vz-1)*SX,i1=vx+(vz-1)*SX,i2=(vx-1)+vz*SX,i3=vx+vz*SX;const a=terrainHeights[i0],b=terrainHeights[i1],c=terrainHeights[i2],d=terrainHeights[i3];let fs=0,fn=0;if(roadT[i0]||lotAt[i0]>0){fs+=a;fn++}if(roadT[i1]||lotAt[i1]>0){fs+=b;fn++}if(roadT[i2]||lotAt[i2]>0){fs+=c;fn++}if(roadT[i3]||lotAt[i3]>0){fs+=d;fn++}
if(fn){const s=fs/fn+1;return s>fb+NC.up?fb+NC.up:s<fb-NC.dn?fb-NC.dn:s}
const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);const a4=(a+b+c+d)*.25;let s,C=NC.up;if(hi-lo<=1){s=a4+1}else{const rp=nRamp(vx,vz);s=a4+(NRH.m-a4)*rp+1;C=NC.up+3*rp}
return s>fb+C?fb+C:s<fb-C?fb-C:s}
function surfY(x,z){return terrainPoint111(x,z)}
function natSkip(x,y,z,nx,nz){if(!natCol(x,z)||!natCol(nx,nz))return false;return y<=terrainHeights[x+z*SX]&&y>terrainHeights[nx+nz*SX]}
const SOIL={key:'',gen:1,wd:null,fr:null};{const _g=generate;generate=function(){SOIL.gen++;return _g.apply(this,arguments)}}
function soilBuild(){const n=SX*SZ;const wet=new Uint8Array(n),sea=new Uint8Array(n),wd=new Uint8Array(n).fill(30),fd=new Uint8Array(n).fill(30);const q=new Int32Array(n);for(let i=0;i<n;i++){const x=i%SX,z=(i/SX)|0,h=terrainHeights[i];if(h+1<SY&&h>=0&&world[IDX(x,h+1,z)]===WATER)wet[i]=1}
let qh=0,qt=0;for(let i=0;i<n;i++){const x=i%SX,z=(i/SX)|0;if(wet[i]&&(x===0||z===0||x===SX-1||z===SZ-1)){sea[i]=1;q[qt++]=i}}
while(qh<qt){const i=q[qh++],x=i%SX,z=(i/SX)|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=SX||Z>=SZ)continue;const j=X+Z*SX;if(wet[j]&&!sea[j]){sea[j]=1;q[qt++]=j}}}
const riv=typeof riverDist==='function'&&typeof HH_TV!=='undefined'&&HH_TV>=2&&SX>128;const bfs=(D,seed)=>{qh=0;qt=0;for(let i=0;i<n;i++)if(seed(i)){D[i]=0;q[qt++]=i}while(qh<qt){const i=q[qh++],x=i%SX,z=(i/SX)|0,d=D[i]+1;if(d>=30)continue;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=SX||Z>=SZ)continue;const j=X+Z*SX;if(D[j]>d){D[j]=d;q[qt++]=j}}}};bfs(wd,i=>wet[i]===1);bfs(fd,i=>{if(!wet[i])return false;if(!sea[i])return true;if(!riv)return false;const x=i%SX,z=(i/SX)|0;return riverDist(x,z)[0]<4.5});const fr=new Float32Array(n);for(let i=0;i<n;i++){if(wet[i])continue;const h=terrainHeights[i];const a=Math.max(0,1-(fd[i]-1)/9),b=Math.max(0,Math.min(1,1-(h-SEA-2)/12));fr[i]=a*b}
SOIL.wd=wd;SOIL.fr=fr;SOIL.key=SOIL.gen}
function soilOK(){if(SOIL.key!==SOIL.gen||!SOIL.wd||SOIL.wd.length!==SX*SZ)soilBuild()}
function fertAt(x,z){soilOK();x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return SOIL.fr[x+z*SX]}
function stonyAt(x,z){const h=terrainHeights[Math.max(0,Math.min(SX-1,x|0))+Math.max(0,Math.min(SZ-1,z|0))*SX];return Math.max(0,Math.min(1,(h-SEA-10)/14))}
function fertMul(i){try{const[x,,z]=idxXYZ(i);return 1+.35*fertAt(x,z)-.25*stonyAt(x,z)}catch(_){return 1}}
function gEnc(vx,vz,sl,sk){soilOK();const x=Math.max(0,Math.min(SX-1,Math.floor(vx))),z=Math.max(0,Math.min(SZ-1,Math.floor(vz)));let wd=99,fr=0;for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=SX||Z>=SZ)continue;const j=X+Z*SX;wd=Math.min(wd,SOIL.wd[j]);fr=Math.max(fr,SOIL.fr[j])}
const wq=wd<=0?7:wd===1?6:wd===2?3:wd===3?1:0,fq=Math.round(fr*7);return Math.min(.99,Math.max(0,sl))+(sk?2:0)+4*(wq+8*fq)}
const SIDEF=FACES.filter(F=>F.n[1]===0);function natFaces(c,r){const V=r.V,I=r.I;const x0=c.cx*CH,z0=c.cz*CH;for(let z=z0;z<z0+CH;z++)for(let x=x0;x<x0+CH;x++){if(!natCol(x,z))continue;const hA=terrainHeights[x+z*SX],fbA=hA+1;const topA=world[IDX(x,hA,z)];for(const F of SIDEF){const nx=x+F.n[0],nz=z+F.n[2];if(nx<0||nz<0||nx>=SX||nz>=SZ)continue;const nat=natCol(nx,nz);const hB=terrainHeights[nx+nz*SX],fbB=hB+1;const top=[],bot=[];let any=false;for(let k=0;k<4;k++){const q=F.c[k];const vx=x+q[0],vz=z+q[2];const a=naturalCornerY(vx,vz,fbA);const b=nat?naturalCornerY(vx,vz,fbB):Math.min(a,fbA);const lo=Math.min(a,b);top.push(a);bot.push(lo);if(a-lo>.02)any=true}
if(!any)continue;let hgt=0;for(let k=0;k<4;k++)hgt=Math.max(hgt,top[k]-bot[k]);let mid=0;for(let k=0;k<4;k++)mid+=top[k]+bot[k];mid=Math.max(0,Math.min(SY-1,Math.floor(mid/8-.5)));const mb=world[IDX(x,mid,z)];const kind=mb===SAND||topA===SAND&&hgt<1.2?1:mb===STONE||mb===BID.coal_ore||mb===BID.iron_ore||nat&&hgt>2.6?2:3;const ay=Math.max(0,Math.min(SY-1,Math.floor(Math.min(fbB,fbA))));const sf=sunFrac(nx,ay,nz),bl=inB(nx,ay,nz)?blight[IDX(nx,ay,nz)]/10:0;const base=V.length/8;for(let k=0;k<4;k++){const q=F.c[k];const vx=x+q[0],vz=z+q[2];const y=q[1]?top[k]:bot[k];V.push(vx,y,vz,-1-kind,gEnc(vx,vz,1,1),q[1]?vSun(vx,vz,sf):sf*.8,bl,F.s*vShade(vx,vz)*(q[1]?1:.8))}
I.push(base,base+1,base+2,base,base+2,base+3)}}}
function bushLumps(c,r){const x0=c.cx*CH,z0=c.cz*CH;for(let z=z0;z<z0+CH;z++)for(let x=x0;x<x0+CH;x++){const h=terrainHeights[x+z*SX];if(!(h>=0&&h<SY-2))continue;const i=IDX(x,h+1,z);if(world[i]!==BID.bush||saplingCellSet.has(i)||(typeof rfBand==='function'&&rfBand(x,z)))continue;const s=surfY(x+.5,z+.5);const gy=s==null?h+1:s;const sc=.75+hash3(x,z,331,SEED)*.4,rot=hash3(x,z,333,SEED)*6.28,cs=Math.cos(rot),sn=Math.sin(rot);for(const[ox,oz,sx,sy]of[[0,0,.48,.36],[.18,.12,.3,.26],[-.16,-.1,.3,.24]]){const cx=x+.5+ox*cs-oz*sn,cz=z+.5+ox*sn+oz*cs;const base=r.EV.length/6;for(let k=0;k<crownV.length;k+=6){const px=crownV[k],py=crownV[k+1],pz=crownV[k+2];r.EV.push(cx+px*sx*sc,gy+sy*sc*(py+.75),cz+pz*sx*sc,crownV[k+3],crownV[k+4],crownV[k+5]);r.EI.push(base+k/6)}}}}
{const _mc=meshChunk;meshChunk=function(c){const r=_mc(c);try{natFaces(c,r)}catch(e){console.warn('natFaces',e)}try{bushLumps(c,r)}catch(e){console.warn('bush',e)}return r}}
function natTopFix(x,z){if(x<0||z<0||x>=SX||z>=SZ)return false;const i=x+z*SX;const h=terrainHeights[i];if(!(h>=1&&h<SY))return false;const b=world[IDX(x,h,z)];if(b&&b!==WATER)return false;for(let y=h-1;y>=Math.max(1,h-40);y--){const q=world[IDX(x,y,z)];if(!q||q===WATER)continue;if(NATB.has(q)){terrainHeights[i]=y;return true}return false}return false}
const NTF={q:new Set(),on:false};function ntfRun(){NTF.on=false;const Q=[...NTF.q];NTF.q.clear();for(const c of Q){const x=c%SX,z=(c/SX)|0;let n=0;while(n<40&&natTopFix(x,z))n++;if(n){const y=terrainHeights[c];markBox(x-2,y-1,z-2,x+2,y+1,z+2)}}}
{const _sb=setBlock;setBlock=function(x,y,z,b,rec){const r=_sb.apply(this,arguments);if(r&&(!b||b===WATER)){try{if(y===terrainHeights[x+z*SX]){NTF.q.add(x+z*SX);if(!NTF.on){NTF.on=true;setTimeout(ntfRun,0)}}}catch(_){}}return r}}
{const _ae=applyEdits;applyEdits=function(list){const r=_ae.apply(this,arguments);try{const cols=new Set();for(let k=0;k<list.length;k+=2){const b=list[k+1];if(!b||b===WATER){const[x,,z]=idxXYZ(list[k]);cols.add(x+z*SX)}}
for(const c of cols){const x=c%SX,z=(c/SX)|0;for(let n=0;n<40&&natTopFix(x,z);n++);}}catch(_){}return r}}
function natStep(ax,az,py){if(!natCol(ax,az))return false;const h=terrainHeights[ax+az*SX];return h===Math.floor(py+.01)}
const FVIS={y:null,t:0};function feetVis(){const now=performance.now(),dt=Math.min(.1,(now-FVIS.t)/1000);FVIS.t=now;const tgt=P.y;
if(FVIS.y==null||Math.abs(tgt-FVIS.y)>2.5||(!P.onGround&&P.vy<-3))FVIS.y=tgt;else FVIS.y+=(tgt-FVIS.y)*Math.min(1,dt*(P.onGround?11:24));return FVIS.y}
/* codex: body physics owns floor height; the old draw-only terrain offset is obsolete. */
function bmMaxD(){const q=S.quality??1;return[95,125,150][q]||125}
function lodDist(){const q=S.quality??1;const L=(typeof DR!=='undefined'&&DR.level)||0;return([58,78,100][q]||78)*(1-L*.15)}
const TOPF=FACES.find(F=>F.n[1]===1);function lodBuild(c){const st=4,x0=c.cx*CH,z0=c.cz*CH,n=CH/st;const V=[],I=[];const H=(vx,vz)=>{const cx=Math.max(0,Math.min(SX-1,vx)),cz=Math.max(0,Math.min(SZ-1,vz));return naturalCornerY(vx,vz,terrainHeights[cx+cz*SX]+1)-.06};const kindAt=(vx,vz)=>{const cx=Math.max(0,Math.min(SX-1,vx)),cz=Math.max(0,Math.min(SZ-1,vz));const h=terrainHeights[cx+cz*SX];const b=world[IDX(cx,Math.max(0,Math.min(SY-1,h)),cz)];return b===GRASS?0:b===SAND?1:b===STONE?2:3};const G=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)G.push(H(x0+i*st,z0+j*st));const g=(i,j)=>G[Math.max(0,Math.min(n,i))+Math.max(0,Math.min(n,j))*(n+1)];const vert=(i,j,dy,sk)=>{const vx=x0+i*st,vz=z0+j*st;const gx=(g(i+1,j)-g(i-1,j))/(2*st),gz=(g(i,j+1)-g(i,j-1))/(2*st);const sl=Math.min(1,Math.hypot(gx,gz)*.9);const sh=Math.max(.55,Math.min(1.06,(1-gx*.42-gz*.3)/Math.hypot(gx,1,gz)));V.push(vx,g(i,j)+dy,vz,-1-(sk?2:kindAt(vx,vz)),gEnc(vx,vz,sk?1:sl,sk?1:0),1,0,sh*(sk?.8:1))};for(let j=0;j<n;j++)for(let i=0;i<n;i++){const b=V.length/8;for(const q of TOPF.c)vert(i+q[0],j+q[2],0,0);I.push(b,b+1,b+2,b,b+2,b+3)}
for(const F of SIDEF){for(let s=0;s<n;s++){const b=V.length/8;for(const q of F.c){let i,j;if(F.n[0]){i=F.n[0]>0?n:0;j=s+q[2]}else{j=F.n[2]>0?n:0;i=s+q[0]}vert(i,j,q[1]?0:-3,1)}I.push(b,b+1,b+2,b,b+2,b+3)}}
c.lod=upload(c.lod,V,I);c.lodDirty=false}
{const _bc=buildChunkNow;buildChunkNow=function(c){const r=_bc.apply(this,arguments);c.lodDirty=true;return r}}
const LODQ={n:0,f:-1};function lodPick(c){if(window.__skipOp)return null;if(progT.u.uDbgP)gl.uniform1f(progT.u.uDbgP,window.__dbgP?1:0);if(!bmOn||!c.op)return c.op;const cx=c.cx*CH+CH/2,cz=c.cz*CH+CH/2;const dx=cx-camEx,dz=cz-camEz,dy=(SEA+4)-camEy;const D=lodDist();if(dx*dx+dz*dz+dy*dy<D*D)return c.op;if(!c.lod||c.lodDirty){const f=typeof frameN!=='undefined'?frameN:Math.floor(performance.now()/16);if(LODQ.f!==f){LODQ.f=f;LODQ.n=0}if(LODQ.n<6){LODQ.n++;try{lodBuild(c)}catch(e){c.lodDirty=false}}}
return c.lod&&!c.lodDirty?c.lod:c.op}
function seaRing(drawM){if(!SEAR.m){const y=SEA+.88,R=SX*7,uv=tileUV(T.water),u=(uv[0]+uv[2])/2,v=(uv[1]+uv[3])/2;const V=[],I=[];const Q=(x0,z0,x1,z1)=>{const b=V.length/8;for(const[x,z]of[[x0,z1],[x1,z1],[x1,z0],[x0,z0]])V.push(x,y,z,u,v,1,0,1);I.push(b,b+1,b+2,b,b+2,b+3)};Q(-R,-R,SX+R,0);Q(-R,SZ,SX+R,SZ+R);Q(-R,0,0,SZ);Q(SX,0,SX+R,SZ);SEAR.m=upload(null,V,I)}
if(!SEAR.m)return;gl.disable(gl.CULL_FACE);drawM(SEAR.m);gl.uniform1f(progT.u.uAlpha,P.headWater&&!bmOn?.5:.66);gl.enable(gl.CULL_FACE)}
const SEAF={m:null};function seaFloor(drawM){if(!SEAF.m){const y=SEA-4,R=SX*7;const V=[],I=[];const e=4*(7+8*0);const Q=(x0,z0,x1,z1)=>{const b=V.length/8;for(const[x,z]of[[x0,z1],[x1,z1],[x1,z0],[x0,z0]])V.push(x,y,z,-2,e,1,0,.7);I.push(b,b+1,b+2,b,b+2,b+3)};Q(-R,-R,SX+R,0);Q(-R,SZ,SX+R,SZ+R);Q(-R,0,0,SZ);Q(SX,0,SX+R,SZ);SEAF.m=upload(null,V,I)}
if(SEAF.m){gl.disable(gl.CULL_FACE);drawM(SEAF.m);gl.enable(gl.CULL_FACE)}}

/* ===================== PHASE 8 (v43): LIGHT AND LENS =====================
   Cities: Skylines gets its look from a pass over the finished picture: a colour grade, tilt shift, soft occlusion
   and bloom. Esmaru: Those Who Come Home now does the same. The world is drawn into an offscreen picture with its depth, then one
   full screen pass adds, in order:
   1. Edge smoothing (the offscreen picture has no built in antialiasing).
   2. Tilt shift in the town view: the top and bottom of the screen blur as you zoom out, so the town looks like a
      model (Settings: Tilt shift, off, light or strong).
   3. Soft contact shadows: corners, the foot of every wall and the ground under eaves darken (High detail only).
   4. Glow round fires, lanterns and lit windows at night.
   5. Distance haze in the colour of the sky, and a seasonal grade: green grey spring, dusty summer, rusty autumn,
      cold blue winter, a little bluer at night. A faint film grain on top.
   Performance keeps the direct picture with none of this. Balanced has everything but the contact shadows and turns
   the pass off when the governor is at its lowest. High detail has it all.
   6. Night windows by household: a window only glows when someone who lives there is home and awake. Rich homes
      burn candles and glow warm and steady, poor homes burn rushlights and glow dim, empty or sleeping homes stay
      dark, so a poor quarter is a dark quarter at night. Every flame flickers on its own. */

const POST={fb:null,ct:null,dt:null,w:0,h:0,ok:null,prog:null,n:.08,f:300,active:false,fail:0};
const DTX=gl.getExtension('WEBGL_depth_texture')||gl.getExtension('WEBKIT_WEBGL_depth_texture');
function postLvl(){if(S.post===false||!DTX||POST.ok===false)return 0;const q=S.quality??1,L=(typeof DR!=='undefined'&&DR.level)||0;if(q===0)return 0;if(q===1)return L>=2?0:1;return L>=2?1:2}
function postEnsure(){const w=cv.width,h=cv.height;if(POST.fb&&POST.w===w&&POST.h===h)return true;
  try{if(!POST.fb)POST.fb=gl.createFramebuffer();if(!POST.ct)POST.ct=gl.createTexture();if(!POST.dt)POST.dt=gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,POST.ct);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
    gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,POST.dt);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
    POST.raw(gl.FRAMEBUFFER,POST.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,POST.ct,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,POST.dt,0);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;POST.raw(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
    if(!ok){POST.ok=false;return false}POST.w=w;POST.h=h;POST.ok=true;return true}catch(e){console.warn('post',e);POST.ok=false;gl.activeTexture(gl.TEXTURE0);return false}}
/* anything that binds the screen while the world is being drawn gets the offscreen picture instead */
POST.raw=gl.bindFramebuffer.bind(gl);gl.bindFramebuffer=function(t,f){return POST.raw(t,f===null&&POST.active?POST.fb:f)};
{const _p=persp;persp=function(o,fy,asp,n,f){if(o===mProj){POST.n=n;POST.f=f}return _p(o,fy,asp,n,f)}}
function postProg(){if(POST.prog)return POST.prog;POST.prog=mkProg(`attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uC,uD;uniform vec2 uPx,uNF;uniform float uTilt,uAO,uBloom,uGrain,uTm,uFocus,uHaze,uDbgD,uBF;uniform vec3 uTint,uHazeC,uDof;uniform vec4 uLk;varying vec2 vU;
float LD(vec2 u){float z=texture2D(uD,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 u=vU;vec3 c=texture2D(uC,u).rgb;
vec3 a1=texture2D(uC,u+vec2(uPx.x,0.)).rgb,a2=texture2D(uC,u-vec2(uPx.x,0.)).rgb,a3=texture2D(uC,u+vec2(0.,uPx.y)).rgb,a4=texture2D(uC,u-vec2(0.,uPx.y)).rgb;
float l1=lum(a1),l2=lum(a2),l3=lum(a3),l4=lum(a4);float mx=max(max(l1,l2),max(l3,l4)),mn=min(min(l1,l2),min(l3,l4));float ct=max(mx,lum(c))-min(mn,lum(c));
if(ct>max(.045,mx*.1)){vec3 av=abs(l1-l2)>abs(l3-l4)?(a1+a2):(a3+a4);c=mix(c,(av+c*2.)*.25,.7);}
float d=LD(u);
if(uDof.z>0.){float k=uDof.z*smoothstep(.35,uDof.y,d-uDof.x);if(k>.03){vec3 s=c;float ws=1.;float r=k*7.;for(int i=0;i<8;i++){float an=float(i)*.785+.39;vec2 o=vec2(cos(an),sin(an))*uPx*r;vec2 p1=u+o,p2=u+o*.5;float w1=step(uDof.x+.3,LD(p1)),w2=step(uDof.x+.3,LD(p2));s+=texture2D(uC,p1).rgb*w1+texture2D(uC,p2).rgb*w2;ws+=w1+w2;}c=mix(c,s/ws,clamp(k*1.3,0.,1.));}}
if(uTilt>0.){float k=uTilt*smoothstep(.1,.46,abs(u.y-uFocus));if(k>.04){vec3 s=c;float r=k*7.;for(int i=0;i<8;i++){float an=float(i)*.785+.39;vec2 o=vec2(cos(an),sin(an))*uPx*r;s+=texture2D(uC,u+o).rgb+texture2D(uC,u+o*.45).rgb;}c=mix(c,s/17.,clamp(k*1.5,0.,1.));}}
if(uAO>0.&&d<uNF.y*.9){float oc=0.;float rad=clamp(42./d,1.5,16.);for(int i=0;i<6;i++){float an=float(i)*1.047+.52;float rr=i<3?1.:.55;vec2 o=vec2(cos(an),sin(an))*uPx*rad*rr;float df=d-LD(u+o);oc+=smoothstep(.04*d*.05+.03,.5,df)*(1.-smoothstep(1.4,3.8,df));}c*=1.-uAO*clamp(oc/6.,0.,1.)*.6*(1.-smoothstep(55.,120.,d));}
if(uBloom>0.){vec3 b=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*.785;vec2 o=vec2(cos(an),sin(an))*uPx*9.;vec3 s=texture2D(uC,u+o).rgb;vec3 s2=texture2D(uC,u+o*2.2).rgb;
  b+=s*max(0.,lum(s)-.5)*step(s.b*1.12,s.r)+s2*.6*max(0.,lum(s2)-.5)*step(s2.b*1.12,s2.r);}c+=b*(uBloom*.32);}
float hz=uHaze*(1.-exp(-max(0.,d-24.)*.0045));c=mix(c,uHazeC,clamp(hz,0.,.5));
c*=uTint;if(uBF>0.){float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(1.12,.97,.78),uBF*.62);c=(c-.5)*(1.+uBF*.1)+.5;}
float g=fract(sin(dot(floor(u/uPx)+fract(uTm)*vec2(37.,91.),vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*uGrain;
vec2 vq=(u-.5)*vec2(1.25,1.);float vg=smoothstep(.3,.98,length(vq));float pul=uLk.w*(.6+.4*sin(uTm*5.2));c*=1.-vg*(.14+.34*uLk.x+.12*uLk.y+.3*pul)*(1.-uLk.z);c=mix(c,vec3(lum(c)),vg*uLk.x*.45*(1.-uLk.z));
if(uDbgD>.5){c=vec3(fract(d/8.),fract(d/64.),d>uNF.y*.95?1.:0.);}gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);return POST.prog}
const SEASON_TINT=[[.97,1.,.96],[1.03,1.,.93],[1.05,.96,.88],[.91,.95,1.05]];
function postDraw(lvl){const pr=postProg();const w=cv.width,h=cv.height;gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
  gl.useProgram(pr.p);enableAttrs(pr.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.vertexAttribPointer(pr.a.aQ,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,POST.ct);gl.uniform1i(pr.u.uC,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,POST.dt);gl.uniform1i(pr.u.uD,5);
  gl.uniform2f(pr.u.uPx,1/w,1/h);gl.uniform2f(pr.u.uNF,POST.n,POST.f);
  const tv=bmOn&&!IN.on&&!CAS.on;const tl=S.tilt==='off'?0:S.tilt==='strong'?1:.6;gl.uniform1f(pr.u.uTilt,tv&&!((POST.dbg||0)&4)?tl*smooth(26,95,bm.dist):0);gl.uniform1f(pr.u.uFocus,.5);
  const dbg=POST.dbg||0;gl.uniform1f(pr.u.uAO,lvl>=2&&!CAS.on&&!(dbg&1)?1:0);
  const night=1-Math.max(0,Math.min(1,skyDay()*1.8));gl.uniform1f(pr.u.uBloom,CAS.on?0:(typeof LOOK831!=='undefined'&&!LOOK831.grim?.05:.25)+night*.9);
  const fc=(PF&&PF.L&&PF.L.fogCol)||[.5,.55,.6];gl.uniform3f(pr.u.uHazeC,fc[0],fc[1],fc[2]);gl.uniform1f(pr.u.uHaze,IN.on||CAS.on||(dbg&2)?0:tv?.32:.2);
  const se=SEASON_TINT[Math.floor(((Math.max(1,dayCount)-1)%32)/8)]||SEASON_TINT[0];const nb=night*.06;gl.uniform3f(pr.u.uTint,se[0]*(1-nb),se[1]*(1-nb*.4),se[2]*(1+nb*.5));if(pr.u.uBF)gl.uniform1f(pr.u.uBF,typeof FOC!=='undefined'?FOC.fx||0:0);
  gl.uniform1f(pr.u.uDbgD,(POST.dbg||0)&8?1:0);if(pr.u.uDof){const D=typeof dofState831==='function'?dofState831(lvl):null;gl.uniform3f(pr.u.uDof,D?D[0]:0,D?D[1]:1,D?D[2]:0)}if(pr.u.uLk){const L=typeof LOOK831!=='undefined'&&!CAS.on?LOOK831:null;gl.uniform4f(pr.u.uLk,L?L.n:0,L?L.k:0,L?L.grim:1,L?L.dread:0)}gl.uniform1f(pr.u.uGrain,S.reduce?0:.022);gl.uniform1f(pr.u.uTm,(performance.now()/1000)%97);
  gl.drawArrays(gl.TRIANGLES,0,6);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)}
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:9142). */ const _r=render;render=function(){const lvl=postLvl();if(!lvl||!postEnsure()){POST.active=false;return _r.apply(this,arguments)}
  POST.active=true;POST.raw(gl.FRAMEBUFFER,POST.fb);let r;try{r=_r.apply(this,arguments)}finally{POST.active=false;POST.raw(gl.FRAMEBUFFER,null)}
  try{postDraw(lvl)}catch(e){if(++POST.fail>3){POST.ok=false;console.warn('post off',e)}}return r}}

/* ---------- 6. night windows by household ---------- */
const HSL={tex:null,data:new Uint8Array(256*4),t:0};
function hsSlot(m,slot){const s=Math.min(255,slot);for(let i=9;i<m.length;i+=10)if(m[i]>.5)m[i]=1+s}
function hsLitUpdate(){const D=HSL.data;D.fill(0);D[0]=255;if(!HSL.occ)HSL.occ=new Uint8Array(256);HSL.occ.fill(0);const L=HS.slots||[];const V=villagers();const night=skyDay()<.45;
  for(let k=0;k<L.length&&k<255;k++){const l=L[k];let home=0,awake=0;const cx=l.x+l.W/2,cz=l.z+l.D/2,R=Math.max(l.W,l.D)*.75+1.5;
    for(const v of V){if(v.dead||v.v.home!==l.id&&!(v.v.job&&v.v.job.lot===l.id))continue;if(Math.abs(v.x-cx)>R||Math.abs(v.z-cz)>R){if(!v.hidden)continue}home++;if(!v.v.sleeping)awake++}
    const d=BP_DEF[l.plan]||{};const tier=d.tier||1;const work=l.key&&l.key!=='home';
    let lit=awake?(.42+.12*Math.min(5,tier)):home?.08:0;if(work&&!awake&&!home)lit=0;if(l.state!=='done')lit=0;if(POST.dbgLit)lit=POST.dbgLit;
    D[(k+1)*4]=Math.round(Math.min(1,lit)*255);HSL.occ[k+1]=home>0&&l.state==='done'?1:0}
  if(!HSL.tex){HSL.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,HSL.tex);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v)}
  else{gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,HSL.tex)}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.activeTexture(gl.TEXTURE0)}
function hsLitBind(pr){const now=performance.now();if(!HSL.tex||now-HSL.t>1200){HSL.t=now;try{hsLitUpdate()}catch(e){}}
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,HSL.tex);gl.uniform1i(pr.u.uLit,6);gl.uniform1f(pr.u.uTm,(now/1000)%600);gl.activeTexture(gl.TEXTURE0)}
/* dense homes and dense market zone colours were so dark they read as holes in the ground under the grade */
Object.assign(ZCOL,{6:[.14,.6,.24,.6],7:[.22,.32,.86,.6]});
/* test hook: window.__skipDraw=['drawProps',...] leaves those passes out */
for(const n of['drawProps','drawDeco','drawRoadMesh','drawOverlays','drawHouses','ibFlush','drawBPOverlay','drawTreesI','drawAmbient','drawGhostsAndMoods','drawRigs','drawParts','drawGPProp','drawPlanGhost','drawWalkGhost']){try{const f=eval(n);if(typeof f!=='function')continue;eval(n+'=function(){if(window.__skipDraw&&window.__skipDraw.includes("'+n+'"))return n==="drawTreesI"?true:undefined;return f.apply(this,arguments)}')}catch(_){}}
{HH.on("drawAmbient:before",function(L){if(window.__capBox){window.__boxes=[];for(const k in IB.q){const q=IB.q[k];if(!q.n)continue;window.__boxes.push(k+':'+q.n);for(let i=0;i<Math.min(q.n,4);i++)window.__boxes.push(Array.from(q.d.slice(i*14,i*14+14)).map(v=>+v.toFixed(2)).join(','))}window.__capBox=false}},{id:"drawAmbient@v101:9164",owner:"lead",order:-9164,stage:"drawAmbient#8",direct:null})}


const RF={y:null,w:null,ver:'',inside:null,wver:''};const RFW=SX+1;{const _nc=naturalCornerY;window.__ncBase=_nc;naturalCornerY=function(vx,vz,fb){if(RF.w&&vx>=0&&vz>=0&&vx<=SX&&vz<=SZ){const i=vx+vz*RFW;const w=RF.w[i];if(w>0){const ry=RF.y[i];if(w>=.999)return ry;const b=_nc(vx,vz,fb);if(rfLotTouch(vx,vz))return b;return b+(ry-b)*w}}return _nc(vx,vz,fb)}}
function rfLotTouch(vx,vz){for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const x=vx+dx,z=vz+dz;if(x<0||z<0||x>=SX||z>=SZ)continue;if(lotAt[x+z*SX]>0)return true}return false}
function surfRaw(x,z){const nb=window.__ncBase;const X=Math.floor(x),Z=Math.floor(z);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)return SEA+1;const g=groundY(X,Z);const fx=x-X,fz=z-Z;const c00=nb(X,Z,g+1),c10=nb(X+1,Z,g+1),c01=nb(X,Z+1,g+1),c11=nb(X+1,Z+1,g+1);const top=g+1;const bil=(c00*(1-fx)+c10*fx)*(1-fz)+(c01*(1-fx)+c11*fx)*fz;return Math.max(bil,Math.min(top,bil+.6))}
function rfWet(p){const X=clamp(Math.floor(p[0]),0,SX-1),Z=clamp(Math.floor(p[1]),0,SZ-1);const g=groundY(X,Z);return g<SEA||world[IDX(X,Math.min(SY-1,g+1),Z)]===WATER}
function rfBuild(){const N=RFW*RFW;const ny=new Float32Array(N),nw=new Float32Array(N);const put=(vx,vz,y,w)=>{if(vx<0||vz<0||vx>SX||vz>SZ)return;const i=vx+vz*RFW;if(w>nw[i]+1e-4||(Math.abs(w-nw[i])<1e-4&&y<ny[i])){nw[i]=w;ny[i]=y}};const ends={};for(const s of net.segs){const T=RT[s.t];if(!T||T.wall)continue;const S=segSamples(s);const half=T.w/2+(T.verge||0),core=half+1.05,band=half+2.8;ends[s.a]=Math.max(ends[s.a]??-1,S[0].y);ends[s.b]=Math.max(ends[s.b]??-1,S[S.length-1].y);for(let k=0;k<S.length-1;k++){const A=S[k],B=S[k+1];if(rfWet(A.p)||rfWet(B.p)||HH.hills1206?.underground(s,A,B))continue;const ax=A.p[0],az=A.p[1],bx=B.p[0],bz=B.p[1];const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1;const x0=Math.floor(Math.min(ax,bx)-band),x1=Math.ceil(Math.max(ax,bx)+band),z0=Math.floor(Math.min(az,bz)-band),z1=Math.ceil(Math.max(az,bz)+band);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){let t=((x-ax)*vx+(z-az)*vz)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(ax+vx*t-x,az+vz*t-z);if(d>=band)continue;const y=A.y+(B.y-A.y)*t-.08;if(d<=core)put(x,z,y,1);else{const u=(d-core)/(band-core);put(x,z,y,Math.max(.001,1-u*u*(3-2*u)))}}}}
for(const n of net.nodes){let w=0,deg=0;for(const s of net.segs)if((s.a===n.id||s.b===n.id)&&!RT[s.t].wall){deg++;w=Math.max(w,RT[s.t].w)}if(!deg||rfWet([n.x,n.z])||HH.hills1206?.underNode(n))continue;const y=(ends[n.id]??surfRaw(n.x,n.z))+.02-.08;const r=(deg===1&&w>=2?w/2+.7:w/2+.35)+1.05;for(let z=Math.floor(n.z-r-1.5);z<=Math.ceil(n.z+r+1.5);z++)for(let x=Math.floor(n.x-r-1.5);x<=Math.ceil(n.x+r+1.5);x++){const d=Math.hypot(x-n.x,z-n.z);if(d<=r)put(x,z,y,1);else if(d<r+1.5){const u=(d-r)/1.5;put(x,z,y,Math.max(.001,1-u*u*(3-2*u)))}}}
const oy=RF.y,ow=RF.w,seen=new Set();for(let i=0;i<N;i++){const a=ow?ow[i]:0,b=nw[i];if(a===b&&(!b||Math.abs(oy[i]-ny[i])<.005))continue;const vx=i%RFW,vz=(i/RFW)|0;for(const[dx,dz]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const x=vx+dx,z=vz+dz;if(x<0||z<0||x>=SX||z>=SZ)continue;const k=(x>>4)+(z>>4)*NCX;if(!seen.has(k)){seen.add(k);dirtyChunks.add(k)}}}
RF.y=ny;RF.w=nw;try{wallInside()}catch(_){}}
function rfCell(x,z){if(!RF.w)return false;for(const[dx,dz]of[[0,0],[1,0],[0,1],[1,1]])if(RF.w[(x+dx)+(z+dz)*RFW]<=0)return false;return true}
function rfBand(x,z){if(!RF.w)return false;for(const[dx,dz]of[[0,0],[1,0],[0,1],[1,1]])if(RF.w[(x+dx)+(z+dz)*RFW]>.12)return true;return false}
const ROADB=new Set([BID.path,BID.cpath,GRASS,DIRT,SAND,STONE,BID.cobble]);{const _ncol=natCol;natCol=function(x,z){if(x<0||z<0||x>=SX||z>=SZ)return false;const i=x+z*SX;if(roadT[i]){const h=terrainHeights[i];return h>=0&&h<SY&&rfCell(x,z)&&ROADB.has(world[IDX(x,h,z)])}return _ncol(x,z)}}
function natTop(b,x,y,z){const i=x+z*SX;if(terrainHeights[i]!==y)return false;if(roadT[i])return rfCell(x,z)&&ROADB.has(b);return NATB.has(b)}
{const _brm=buildRoadMesh;buildRoadMesh=function(){const r=_brm.apply(this,arguments);try{rfBuild()}catch(e){console.warn('rf',e)}return r}}
RT[10]={id:10,n:'Palisade',w:1,blk:'log_side',cap:0,cost:2,tier:1,lv:0,noise:0,spd:1,hidden:true,wall:1,ht:2.5,d:'A wall of sharpened logs. Drawn like a road. A gate stands wherever it crosses a road. Houses will not grow on it.'};RT[11]={id:11,n:'Stone Wall',w:1,blk:'stone_brick',cap:0,cost:6,tier:3,lv:0,noise:0,spd:1,hidden:true,wall:2,ht:3.2,d:'A crenellated stone town wall with gatehouses over the roads. Crime inside a closed ring of wall falls by a third.'};function box6(V,c,hw,hd,y0,y1,yaw,uv,sh){const cs=Math.cos(yaw),sn=Math.sin(yaw);const P=(lx,y,lz)=>[c[0]+lx*cs-lz*sn,y,c[1]+lx*sn+lz*cs];const L=[1,0,sh||.9],Ls=[1,0,(sh||.9)*.8];const a=P(-hw,y0,-hd),b=P(hw,y0,-hd),cc=P(hw,y0,hd),d=P(-hw,y0,hd),e=P(-hw,y1,-hd),f=P(hw,y1,-hd),g=P(hw,y1,hd),h=P(-hw,y1,hd);pushQuad(V,e,f,g,h,uv,L);pushQuad(V,a,b,f,e,uv,Ls);pushQuad(V,b,cc,g,f,uv,Ls);pushQuad(V,cc,d,h,g,uv,Ls);pushQuad(V,d,a,e,h,uv,Ls)}
function gateNodes(){const G=new Map();for(const n of net.nodes){let wall=null,road=null;for(const s of net.segs){if(s.a!==n.id&&s.b!==n.id)continue;if(RT[s.t].wall)wall=wall||s;else if(!road||RT[s.t].w>RT[road.t].w)road=s}if(wall&&road)G.set(n.id,{n,wall,road})}return G}
function extrasP9(V){const planks=tileRect('planks'),log=tileRect('log_side'),lt=tileRect('log_top'),stone=tileRect('stone_brick'),cob=tileRect('cobble');const G=gateNodes();for(const s of net.segs){const T=RT[s.t];if(!T)continue;const S=segSamples(s);if(!T.wall){const half=T.w/2;let run=0;for(let k=0;k<S.length-1;k++){const A=S[k],B=S[k+1];const wet=rfWet(A.p)||rfWet(B.p)||HH.hills1206?.raised(s,A,B);if(!wet){run=0;continue}run++;const P=(q,o,dy)=>[q.p[0]+q.nx*o,q.y+(dy||0),q.p[1]+q.nz*o];pushQuad(V,P(A,-half-.25,.035),P(A,half+.25,.035),P(B,half+.25,.035),P(B,-half-.25,.035),planks,[1,0,.92]);for(const sd of[-1,1]){const o=sd*(half+.2);pushQuad(V,P(A,o,-.35),P(B,o,-.35),P(B,o,.03),P(A,o,.03),log,[1,0,.7]);pushQuad(V,P(A,o,.82),P(B,o,.82),P(B,o,.9),P(A,o,.9),log,[1,0,.85]);const yaw=Math.atan2(A.nz,A.nx);box6(V,[A.p[0]+A.nx*o,A.p[1]+A.nz*o],.07,.07,A.y,A.y+.9,yaw,log,.8);if(run%3===1){const bed=groundY(clamp(Math.floor(A.p[0]+A.nx*o),0,SX-1),clamp(Math.floor(A.p[1]+A.nz*o),0,SZ-1))+1;box6(V,[A.p[0]+A.nx*o,A.p[1]+A.nz*o],.2,.2,bed-.2,A.y-.3,yaw,log,.65)}}}
continue}
const gA=G.get(s.a),gB=G.get(s.b);const gap=g=>g?RT[g.road.t].w/2+.9:0;const ga=gap(gA),gb=gap(gB);const n0=nodeById(s.a),n1=nodeById(s.b);for(let k=0;k<S.length-1;k++){const A=S[k],B=S[k+1];if(rfWet(A.p))continue;const mid=[(A.p[0]+B.p[0])/2,(A.p[1]+B.p[1])/2];if(gA&&Math.hypot(mid[0]-n0.x,mid[1]-n0.z)<ga||gB&&Math.hypot(mid[0]-n1.x,mid[1]-n1.z)<gb)continue;const yaw=Math.atan2(B.p[1]-A.p[1],B.p[0]-A.p[0]);const len=Math.hypot(B.p[0]-A.p[0],B.p[1]-A.p[1]);const y0=Math.min(A.y,B.y)-.6;if(T.wall===1){const nP=Math.max(1,Math.round(len/.42));for(let j=0;j<nP;j++){const f=(j+.5)/nP;const c=[A.p[0]+(B.p[0]-A.p[0])*f,A.p[1]+(B.p[1]-A.p[1])*f];const hh=T.ht*(.9+.2*hash3(Math.floor(c[0]*7),Math.floor(c[1]*7),5,SEED));const y=A.y+(B.y-A.y)*f;box6(V,c,.17,.17,y0,y+hh,yaw+j,log,.85);const tip=[c[0],y+hh+.35,c[1]];const q=(dx,dz)=>[c[0]+dx,y+hh,c[1]+dz];pushQuad(V,q(-.17,-.17),q(.17,-.17),tip,tip,lt,[1,0,.8]);pushQuad(V,q(.17,.17),q(-.17,.17),tip,tip,lt,[1,0,.75]);pushQuad(V,q(.17,-.17),q(.17,.17),tip,tip,lt,[1,0,.7]);pushQuad(V,q(-.17,.17),q(-.17,-.17),tip,tip,lt,[1,0,.72])}}
else{const y=Math.max(A.y,B.y);box6(V,mid,len/2+.03,.42,y0,y+T.ht,yaw,stone,.85);box6(V,mid,len/2+.03,.5,y+T.ht-.05,y+T.ht+.12,yaw,cob,.9);if(k%2===0){const off=[-Math.sin(yaw),Math.cos(yaw)];for(const sd of[-1,1])box6(V,[mid[0]+off[0]*sd*.36,mid[1]+off[1]*sd*.36],.22,.1,y+T.ht+.1,y+T.ht+.6,yaw,stone,.88)}}}}
for(const{n,wall,road}of G.values()){const W=RT[wall.t],R=RT[road.t];const[a,c,b]=segEnds(road);const at=road.a===n.id;const d=bezD(a,c,b,at?0:1);const yaw=Math.atan2(d[1],d[0]);const px=-Math.sin(yaw),pz=Math.cos(yaw);const y=surfRaw(n.x,n.z);const off=R.w/2+.75;const mat=W.wall===2?stone:log,top=W.wall===2?cob:planks;const H=W.ht+(W.wall===2?1.6:1.1);for(const sd of[-1,1]){const c0=[n.x+px*sd*off,n.z+pz*sd*off];box6(V,c0,.6,.65,y-.6,y+H,yaw,mat,.85);box6(V,c0,.7,.75,y+H,y+H+.18,yaw,top,.9)}
box6(V,[n.x,n.z],.35,off+.1,y+W.ht*.92,y+W.ht*.92+.45,yaw,W.wall===2?stone:log,.8)}}
{const _rx=roadExtras;roadExtras=function(V){_rx(V);try{extrasP9(V)}catch(e){console.warn('p9 extras',e)}}}
function wallInside(){const key=net.ver+':'+net.segs.filter(s=>RT[s.t]&&RT[s.t].wall).length;if(RF.wver===key)return;RF.wver=key;const W=net.segs.filter(s=>RT[s.t]&&RT[s.t].wall);if(!W.length){RF.inside=null;return}
const m=new Uint8Array(SX*SZ);for(const s of W){const P=segPoly(s,Math.max(8,Math.ceil(curveLen(...segEnds(s))*2)));for(const[x,z]of P){const X=Math.floor(x),Z=Math.floor(z);if(X>=0&&Z>=0&&X<SX&&Z<SZ)m[X+Z*SX]=1}}
const ins=new Uint8Array(SX*SZ);for(let z=0;z<SZ;z+=2)for(let x=0;x<SX;x+=2){if(m[x+z*SX])continue;let hit=0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){for(let k=1;k<90;k++){const X=x+dx*k,Z=z+dz*k;if(X<0||Z<0||X>=SX||Z>=SZ)break;if(m[X+Z*SX]){hit++;break}}}
if(hit===4)for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(x+a<SX&&z+b<SZ)ins[x+a+(z+b)*SX]=1}RF.inside=ins}
{const _ca=crimeAt;crimeAt=function(x,z){const h=_ca(x,z);if(RF.inside){const X=clamp(Math.floor(x),0,SX-1),Z=clamp(Math.floor(z),0,SZ-1);if(RF.inside[X+Z*SX])return h*.66}return h}}
const SMK={p:[],t:0};function smokeTick(){const L=HS.slots;if(!L||!L.length||!IB.ext)return;const now=performance.now()/1000,dt=Math.min(.05,now-(SMK.t||now));SMK.t=now;const wind=windNow();const cold=typeof seasonNow==='function'&&seasonNow()===3?1.6:1;const cx=bmOn?bm.fx:camEx,cz=bmOn?bm.fz:camEz,R=bmOn?Math.max(40,bm.dist*1.4):45;for(let k=0;k<L.length&&k<255;k++){const l=L[k];if(l.state!=='done')continue;const occ=HSL.occ&&HSL.occ[k+1];if(!occ)continue;const hx=l.x+l.W/2,hz=l.z+l.D/2;if(Math.abs(hx-cx)>R||Math.abs(hz-cz)>R)continue;if(Math.random()<dt*2.6*cold){const st=hsStyle(l)||{};const top=l.y+1+(st.F||1)*STOREY+Math.min(l.W,l.D)*.55+.4;SMK.p.push({x:hx+(hash3(l.x,l.z,9,SEED)-.5)*l.W*.4,y:top,z:hz+(hash3(l.z,l.x,11,SEED)-.5)*l.D*.4,a:0,s:.35+Math.random()*.2})}}
if(SMK.p.length>260)SMK.p.splice(0,SMK.p.length-260);for(let i=SMK.p.length-1;i>=0;i--){const p=SMK.p[i];p.a+=dt;p.y+=dt*(.75+.2*p.a);p.x+=dt*(wind*.9+.15);p.z+=dt*wind*.3;p.s+=dt*.32;if(p.a>6){SMK.p.splice(i,1);continue}
const al=.5*(1-p.a/6)*Math.min(1,p.a*3);const g=.42+p.a*.03;ibAdd('cube',p.x,p.y,p.z,p.a*.6,p.s,p.s*.8,p.s,g,g,g*1.02,al,0,1,0)}}
{HH.on("drawAmbient:before",function(L){try{smokeTick()}catch(_){}},{id:"drawAmbient@v101:9197",owner:"lead",order:-9197,stage:"drawAmbient#8",direct:null})}
window.__roadDbg=()=>{let err=null;try{buildRoadMesh()}catch(e){err=String(e)+' '+(e.stack||'').slice(0,300)}return{wet:net.segs.map(s=>{const S=segSamples(s);return S.filter(q=>rfWet(q.p)).length+"/"+S.length+" y"+S[0].y.toFixed(1)}),n:roadMeshN,segs:net.segs.length,types:net.segs.map(s=>s.t),err,rf:RF.w?Array.from(RF.w).filter(v=>v>0).length:0}};zcQuad=function(a,P,col){const L=(u,v)=>{const x=(P[0][0]*(1-u)+P[1][0]*u)*(1-v)+(P[3][0]*(1-u)+P[2][0]*u)*v,z=(P[0][1]*(1-u)+P[1][1]*u)*(1-v)+(P[3][1]*(1-u)+P[2][1]*u)*v;return[x,surfAt(x,z)+.07,z]};const n=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])>.6&&Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1])>.6?3:1;const G=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)G.push(L(i/n,j/n));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const A=G[i+j*(n+1)],B2=G[i+1+j*(n+1)],C=G[i+1+(j+1)*(n+1)],D=G[i+(j+1)*(n+1)];for(const p of[A,B2,C,A,C,D])a.push(p[0],p[1],p[2],col[0],col[1],col[2],col[3])}};window.__rfAudit=()=>{const bad=[];let n=0;for(let z=1;z<SZ-1;z++)for(let x=1;x<SX-1;x++){const i=x+z*SX;if(!roadT[i]||(RT[roadT[i]&15]||{}).hidden)continue;n++;const h=terrainHeights[i];for(const[dx,dz]of[[0,0],[1,0],[0,1],[1,1]]){const vx=x+dx,vz=z+dz,j=vx+vz*RFW;const w=RF.w?RF.w[j]:0;const c=naturalCornerY(vx,vz,h+1);if(w<.999)bad.push([x,z,'w',+w.toFixed(2),+c.toFixed(2),h,world[IDX(x,h,z)]]);break}}return{n,bad:bad.length,ex:bad.slice(0,8)}};{const _hm=hsMesh;hsMesh=function(lot,stO,dO){const V=_hm.apply(this,arguments);try{const h1=hash3(lot.x,lot.z,41,SEED),h2=hash3(lot.z,lot.x,43,SEED);const br=.86+h1*.2,wr=1+(h2-.5)*.08,wb=1-(h2-.5)*.08;for(let i=6;i<V.length;i+=10){if(V[i+3]>.5)continue;V[i]*=br*wr;V[i+1]*=br;V[i+2]*=br*wb}}catch(_){}return V}}
const WALLG={key:'',cell:new Map()};function wallGrid(){const key=net.ver+':'+net.segs.length;if(WALLG.key===key)return WALLG.cell;WALLG.key=key;const M=new Map();const G=gateNodes();for(const s of net.segs){const T=RT[s.t];if(!T||!T.wall)continue;const S=segSamples(s);const n0=nodeById(s.a),n1=nodeById(s.b);const gA=G.get(s.a),gB=G.get(s.b);const gap=g=>g?RT[g.road.t].w/2+.9:0;for(let k=0;k<S.length-1;k++){const A=S[k].p,B=S[k+1].p;const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];if(gA&&Math.hypot(m[0]-n0.x,m[1]-n0.z)<gap(gA)||gB&&Math.hypot(m[0]-n1.x,m[1]-n1.z)<gap(gB))continue;const pc=[A[0],A[1],B[0],B[1],T.wall===2?.5:.25];for(let z=Math.floor(Math.min(A[1],B[1]))-1;z<=Math.floor(Math.max(A[1],B[1]))+1;z++)for(let x=Math.floor(Math.min(A[0],B[0]))-1;x<=Math.floor(Math.max(A[0],B[0]))+1;x++){const kk=x+z*SX;if(!M.has(kk))M.set(kk,[]);M.get(kk).push(pc)}}}
WALLG.cell=M;return M}
function segDist(px,pz,a){const vx=a[2]-a[0],vz=a[3]-a[1],L=vx*vx+vz*vz||1;let t=((px-a[0])*vx+(pz-a[1])*vz)/L;t=t<0?0:t>1?1:t;return Math.hypot(a[0]+vx*t-px,a[1]+vz*t-pz)}
function segCross(x0,z0,x1,z1,a){const d1x=x1-x0,d1z=z1-z0,d2x=a[2]-a[0],d2z=a[3]-a[1];const den=d1x*d2z-d1z*d2x;if(Math.abs(den)<1e-9)return false;const u=((a[0]-x0)*d2z-(a[1]-z0)*d2x)/den,v=((a[0]-x0)*d1z-(a[1]-z0)*d1x)/den;return u>=0&&u<=1&&v>=0&&v<=1}
function wallBlocks(x0,z0,x1,z1,r){if(!net.segs.some(s=>RT[s.t]&&RT[s.t].wall))return false;const M=wallGrid();const L=M.get(Math.floor(x1)+Math.floor(z1)*SX);if(!L)return false;for(const a of L){if(segCross(x0,z0,x1,z1,a))return true;const d1=segDist(x1,z1,a);if(d1<r+a[4]&&d1<segDist(x0,z0,a))return true}return false}
{const _mb=moveBody;moveBody=function(e,dx,dy,dz,hw,h){const x0=e.x,y0=e.y,z0=e.z;const r=_mb.apply(this,arguments);try{if(e.type!=='villager'&&(dx||dz)&&!(e===P&&(P.flying||isCreative()&&S.ghostWalls))&&wallBlocks(x0,z0,e.x,e.z,hw||.3)){e.x=x0;e.y=y0;e.z=z0;if(e.vx!==undefined){e.vx*=.2;e.vz*=.2}}}catch(_){}return r}}


const FOUL={F:null,day:-99,ver:''};function foulBuild(){const P=(typeof riverPts==='function'&&typeof HH_TV!=='undefined'&&HH_TV>=2&&SX>128)?riverPts():null;FOUL.day=dayCount;if(!P){FOUL.F=null;return}
const B=bodies();const F=new Float32Array(P.length);let acc=0;for(let i=0;i<P.length;i++){const[x,z]=P[i];let loc=0;for(let dz=-8;dz<=8;dz+=4)for(let dx=-8;dx<=8;dx+=4)loc+=polAt(polG,x+dx,z+dz);loc/=25;for(const b of B)if(Math.hypot(b.cx-x,b.cz-z)<10)loc+=1.5;acc=acc*.9+loc*.8;F[i]=acc}
FOUL.F=F}
function foulAt(x,z){if(FOUL.day!==dayCount||!FOUL.F&&FOUL.day<0)foulBuild();let f=polAt(polG,x,z)*.6;for(const b of bodies())if(b.found!==false&&Math.hypot(b.cx-x,b.cz-z)<9)f+=1.2;if(FOUL.F){try{const[d,s]=riverDist(x,z);if(d<9){const i=clamp(Math.round((s-.16)/.84*(FOUL.F.length-1)),0,FOUL.F.length-1);f+=FOUL.F[i]*(1-d/9)}}catch(_){}}
return f}
{const _sp=sickPol;sickPol=function(x,z){let r=_sp(x,z);try{const f=foulAt(x,z);if(f>1.5)r*=1+Math.min(2.2,(f-1.5)*.4);if(plg().on)r*=3.4}catch(_){}return r}}
function plg(){if(!town.plg)town.plg={on:false,end:0,dead:0,last:-99,start:0};return town.plg}
function plagueDaily(){const Q=plg();if(isCreative()&&!window.__p10test||!town.hall)return;const V=villagers();if(Q.on){let died=0;for(const e of V){if(!(e.v.sick>0)||e.dead)continue;const[hx,hz]=homeOf(e);let p=covered('health',hx,hz)?.02:.075;if(polOn('plague'))p*=.5;const a=e.v.age??30;if(a<8||a>58)p*=1.6;if(Math.random()<p){e.v.deathCause69='fever';villagerDies(e);died++}}
const sickHomes=V.filter(e=>e.v.sick>0).map(homeOf);for(const e of V){if(e.v.sick>0||e.dead)continue;const[hx,hz]=homeOf(e);if(!sickHomes.some(h=>Math.hypot(h[0]-hx,h[1]-hz)<11))continue;let p=.13*(1+Math.min(1.5,foulAt(hx,hz)*.15));if(covered('health',hx,hz))p*=.6;if(polOn('plague'))p*=.6;if(Math.random()<p)e.v.sick=2+Math.random()*3}
Q.dead+=died;town.fear=Math.min(100,(town.fear||0)+3+died*2);if(died)crier(died===1?'The plague took another soul in the night.':'The plague took '+died+' in the night. The carts cannot keep up.');if(dayCount>=Q.end){Q.on=false;Q.last=dayCount;crier('The plague has passed. It took '+Q.dead+' souls.');toast('plg','The plague has passed. '+Q.dead+' dead.',5000)}return}
if(V.length<6||dayCount<10||dayCount-Q.last<14)return;const sick=V.filter(e=>e.v.sick>0).length;let fo=0;for(const e of V){const[hx,hz]=homeOf(e);fo+=foulAt(hx,hz)}fo/=V.length;const ub=bodies().length;let ch=(sick/V.length>.15?.22:0)+(fo>3?.14:fo>2?.06:0)+(ub>=2?.1:0)+((town.fear||0)>70?.04:0);if(polOn('plague'))ch*=.4;if(Math.random()<ch){Q.on=true;Q.start=dayCount;Q.end=dayCount+6+Math.floor(Math.random()*5);Q.dead=0;const pool=V.filter(e=>!(e.v.sick>0));for(let k=0;k<Math.min(3,pool.length);k++)pool[(Math.random()*pool.length)|0].v.sick=3+Math.random()*2;crier('Plague. The sweating sickness has come to '+(town.name||'the town')+'.');toast('plg','Plague has broken out. Healers near every home will save lives.',6000);try{SFX.bell&&SFX.bell()}catch(_){}}}
function lotResidents(lot){return villagers().filter(e=>{const b=propById(e.v.home);return b&&b.lot===lot.id})}
function curMiss(lot){const d=BP_DEF[lot.plan];if(!d)return[];const miss=[];const lv=landAt(lot.x+(lot.W>>1),lot.z+(lot.D>>1));if(d.lvNeed&&lv<d.lvNeed-10)miss.push('land value fell');for(const s of d.needs||[])if(!coverAt(s,lot))miss.push({water:'no clean water',market:'no market',safety:'no watch',health:'no healer',refuse:'no refuse collection',faith:'no shrine',fire:'no fire cover',learn:'no school'}[s]||'no '+s);const R=lotResidents(lot);if(R.length){const m=R.reduce((a,e)=>a+e.v.mood,0)/R.length;if(m<35)miss.push('wretched residents')}return miss}
function startDowngrade(lot,why){const od=BP_DEF[lot.plan];if(!od||!od.lin||!(od.lvl>0))return false;const nd=BP_DEF[planId(od.lin,od.lvl-1)];if(!nd)return false;const rot=bpRotOfLot(lot);const cells=lotCells(lot);let x0=1e9,z0=1e9;for(const[x,z]of cells){x0=Math.min(x0,x);z0=Math.min(z0,z)}
for(const p of props.filter(p=>p.lot===lot.id&&p.tid!=='household'))removeProp(p,false);lot.props=[];const list=upgradeList(od.id,nd.id,rot,x0,z0,lot.y+1);const bp=makeBP(nd.id,rot,x0,z0,lot.y+1,{auto:true,lot:lot.id,upg:true,up:od.id});bp.list=list;bp.done=list.map(q=>(q[3]===AIR?0:(get(q[0],q[1],q[2])===q[3]?1:0)));lot.bpid=bp.id;lot.state='site';lot.upg=true;lot.plan=nd.id;lot.name=nd.label;lot.neg=0;bps.push(bp);bpVer++;bpMarkerFor(bp);ovDirty=true;town.anaVer=-1;worldVer++;crier('The '+od.label+' has fallen into disrepair ('+why+'). It is being patched up as a '+nd.label+'.');toast('down',od.label+' fell into disrepair: '+why+'.',4000);return true}
function declineDaily(){if(isCreative()&&!window.__p10test)return;let did=false,dirty=false;for(const l of lots){if(l.state!=='done'||!l.lin||l.player)continue;const d=BP_DEF[l.plan];if(!d)continue;const miss=curMiss(l);if((d.lvl||0)>0){if(miss.length)l.neg=(l.neg||0)+1;else l.neg=Math.max(0,(l.neg||0)-1);if(l.neg>=4&&!did&&!lots.some(q=>q.upg&&q.state==='site')){did=startDowngrade(l,miss[0])}}
else if(l.key==='home'||!l.key){const R=lotResidents(l);const m=R.length?R.reduce((a,e)=>a+e.v.mood,0)/R.length:100;if(R.length&&m<28)l.neg=(l.neg||0)+1;else l.neg=Math.max(0,(l.neg||0)-1);const was=!!l.derelict;if(l.neg>=5)l.derelict=true;if(l.derelict&&m>45)l.derelict=false;if(was!==!!l.derelict){dirty=true;if(l.derelict)crier('The '+(l.name||'hovel')+' has gone derelict. Rats and damp have the run of it.')}}}
if(dirty){HS.sig='';try{hsSync(true)}catch(_){}}}
{const _hm=hsMesh;hsMesh=function(lot){const V=_hm.apply(this,arguments);if(lot&&lot.derelict){for(let i=6;i<V.length;i+=10){V[i]*=.6;V[i+1]*=.58;V[i+2]*=.55;V[i+3]=0}}return V}}
CITY_POL.push({k:'brew',n:'Ban on Brewing',lvl:2,up:0,d:'No ale brewed or sold. Brawls halve, but the taverns give no cheer and people grumble.'},{k:'gallows',n:'Public Gallows',lvl:3,up:2,d:'A gallows on the green. Crime falls by 40 percent and outlaws keep away, but fear rises and nobody sleeps easy.'});const night=()=>skyDay()<.3;{const _os=outSpawn;outSpawn=function(){if(polOn('gallows')&&Math.random()<.4)return null;if(polOn('curfew')&&night()&&Math.random()<.33)return null;return _os.apply(this,arguments)}}
{const _cb=cbBrawl;cbBrawl=function(e,who){if(who!=='player'){if(polOn('brew')&&Math.random()<.5)return;if(polOn('curfew')&&night()&&Math.random()<.35)return;if(polOn('gallows')&&Math.random()<.3)return}return _cb.apply(this,arguments)}}
{const _cm=crimeMark;crimeMark=function(x,z,w){let k=1;if(polOn('gallows'))k*=.6;if(polOn('curfew'))k*=.8;return _cm(x,z,(w||1)*k)}}
{const _em=extraMood;extraMood=function(e,bed,add){_em(e,bed,add);try{const[hx,hz]=homeOf(e);const f=foulAt(hx,hz);if(f>3)add(-Math.min(9,Math.round(f*1.3)),'Their water stinks of the midden');else if(f>1.8)add(-3,'The well water tastes foul');if(plg().on)add(e.v.sick>0?-12:-7,e.v.sick>0?'Sweating with the plague':'Plague is in the town');if(polOn('brew')&&covered('social',hx,hz))add(-5,'The tavern has no ale');if(polOn('gallows'))add(-4,'The gallows on the green');const b=propById(e.v.home);const lot=b&&b.lot?lotOf(b.lot):null;if(lot&&lot.derelict)add(-10,'Their home is rotting and full of rats')}catch(_){}}}
{const _de=dailyExtra;dailyExtra=function(){const r=_de.apply(this,arguments);try{foulBuild();plagueDaily();declineDaily();if(polOn('gallows'))town.fear=Math.min(100,(town.fear||0)+1.5)}catch(e){console.warn('p10',e)}return r}}
{const _ax=advisorExtra;advisorExtra=function(){const N=_ax();try{if(plg().on)N.unshift('Plague! Herbalists near every home save lives. Bury the dead quickly and keep middens away from wells.');const V=villagers();let bad=0;for(const e of V){const[hx,hz]=homeOf(e);if(foulAt(hx,hz)>3)bad++}if(bad>=2)N.push(bad+' households drink foul water. Move middens and tanneries away from homes and downstream on the river.');const neg=lots.filter(l=>(l.neg||0)>=2&&l.state==='done').length;if(neg)N.push(neg+(neg===1?' house is':' houses are')+' being neglected. Check the Building level view: missing services make houses fall back.')}catch(_){}return N}}
{const _ro=renderOpts;renderOpts=function(){_ro();try{if(bm.tool!=='view')return;const row=document.querySelector('#tvOpts .orow');if(!row||row.querySelector('[data-v=foul]'))return;for(const[k,l]of[['foul','Foul water'],['level','Building level']]){const b=chip(l,bm.view===k,()=>{bm.view=k;bm.sub=k;ovDirty=true;renderOpts()});b.dataset.v=k;const anchor=[...row.children].find(c=>/Water/.test(c.textContent));row.insertBefore(b,anchor||null)}}catch(_){}}}
function levelCol(x,z){const id=lotAt[x+z*SX];const L=id?lotOf(id):null;if(!L||L.state!=='done')return null;if(L.derelict)return[.12,.1,.08,.65];const d=BP_DEF[L.plan];if(!d||!d.lin||!LINS[d.lin])return[.5,.5,.5,.35];const n=LINS[d.lin].levels.length;const f=n>1?(d.lvl||0)/(n-1):0;if((L.neg||0)>=2)return[.85,.3,.2,.6];return[.9-f*.65,.55+f*.1,.25+f*.65,.55]}
const P10={pend:null};{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9234). */ const _s=extSave;extSave=function(){const o=_s.apply(this,arguments)||{};try{o.p10={plg:town.plg||null,lots:lots.filter(l=>l.neg||l.derelict).map(l=>[l.id,l.neg||0,l.derelict?1:0])}}catch(_){}return o}}
{extLoad=HH.host("extLoad",extLoad,"extLoad#18");
HH.on("extLoad:filter",function(r,d){try{P10.pend=d&&d.p10||null;p10Apply()}catch(_){}return r},{id:"extLoad@v101:9235",owner:"lead",order:9235,stage:"extLoad#18",direct:null})}
function p10Apply(){const d=P10.pend;if(!d||!lots.length)return;if(d.plg)town.plg=d.plg;for(const[id,n,dr]of d.lots||[]){const l=lotOf(id);if(l){l.neg=n;l.derelict=!!dr}}P10.pend=null;HS.sig=''}
{HH.on("vibeTick:before",function(dt){if(P10.pend)try{p10Apply()}catch(_){}},{id:"vibeTick@v101:9237",owner:"lead",order:-9237,stage:"vibeTick#7",direct:null})}
function ovQuad(a,x,z,c){const y00=surfAt(x+.02,z+.02)+.1,y10=surfAt(x+1.98,z+.02)+.1,y11=surfAt(x+1.98,z+1.98)+.1,y01=surfAt(x+.02,z+1.98)+.1;const x1=x+2,z1=z+2;a.push(x,y00,z,c[0],c[1],c[2],c[3],x1,y10,z,c[0],c[1],c[2],c[3],x1,y11,z1,c[0],c[1],c[2],c[3],x,y00,z,c[0],c[1],c[2],c[3],x1,y11,z1,c[0],c[1],c[2],c[3],x,y01,z1,c[0],c[1],c[2],c[3])}
{const _dl=drawLandTool;drawLandTool=function(a){_dl(a);try{if(!(bmOn&&bm.tool==='view'&&bm.view==='level'))return;for(const l of lots){if(l.state!=='done')continue;const c=levelCol(l.x,l.z);if(!c)continue;const st=hsStyle(l)||{};const W=l.rot&1?l.D:l.W,D=l.rot&1?l.W:l.D;const y=l.y+1+(st.F||1)*STOREY+Math.min(W,D)*.6+.6;const x0=l.x-.2,z0=l.z-.2,x1=l.x+W+.2,z1=l.z+D+.2;const cc=[c[0],c[1],c[2],.62];a.push(x0,y,z0,...cc,x1,y,z0,...cc,x1,y,z1,...cc,x0,y,z0,...cc,x1,y,z1,...cc,x0,y,z1,...cc)}}catch(_){}}}
function orphanTrunks(){const cols=new Set();for(const t of treeCanopies)cols.add(Math.floor(t.x)+Math.floor(t.z)*SX);let n=0;for(const i of[...treeTrunkCells]){const[x,y,z]=idxXYZ(i);if(cols.has(x+z*SX))continue;if(world[i]===LOG){setBlock(x,y,z,AIR);n++}else treeTrunkCells.delete(i)}return n}
{const _de=dailyExtra;dailyExtra=function(){const r=_de.apply(this,arguments);try{orphanTrunks()}catch(_){}return r}}
setTimeout(function oc(){if(!running){setTimeout(oc,3000);return}try{orphanTrunks()}catch(_){}},6000);


{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9245). */ const _cp=cbPoseOf;cbPoseOf=function(e){if(e.crawl&&e._dyT===undefined&&!e.dead)return{st:'crawl',k:1,side:e.crawl.side||1};const r=_cp(e);if(r&&r.st==='die'){r.hs=!!e._dyHead}return r}}
function deathShove(e){if(!e||e._dyShv)return;e._dyShv=1;const F=e.lastF||[0,0];const k=e._dyHead?.4:e.hitKind==='heavy'?2.4:1.4;e.vx=(e.vx||0)+F[0]*k;e.vz=(e.vz||0)+F[1]*k;bloodPool(e.x+F[0]*(e._dyFwd?-.2:.9),e.z+F[1]*(e._dyFwd?-.2:.9),.55+Math.random()*.35,.11,e.y)}
{const _m=murder;murder=function(e){const was=e&&e._dyT;const r=_m.apply(this,arguments);try{if(e&&was===undefined&&e._dyT!==undefined)deathShove(e)}catch(_){}return r}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9248). */ const _k=killEnt;killEnt=function(e){const was=e&&e._dyT;const r=_k.apply(this,arguments);try{if(e&&was===undefined&&e._dyT!==undefined)deathShove(e)}catch(_){}return r}}
{HH.on("vibeTick:before",function(dt){try{for(const e of ents){if(e.corpse!==undefined&&!e._cExt){e._cExt=1;e.corpse+=180}}}catch(_){}},{id:"vibeTick@v101:9249",owner:"lead",order:-9249,stage:"vibeTick#7",direct:null})}
const BLD={pools:[],stain:new Map()};function bloodPool(x,z,R,g,y0){if(!isFinite(x)||!isFinite(z))return;if(BLD.pools.length>110)BLD.pools.shift();const s=typeof surfY==='function'?surfY(x,z):null;const gy=s!=null?s:groundY(Math.floor(x),Math.floor(z))+1;if(y0!==undefined&&Math.abs(gy-y0)>3)return;BLD.pools.push({x,z,y:gy+.012,r:Math.min(R,.06),R,g:g||.3,yaw:Math.random()*3.14,day:dayCount,k:[Math.random()*.5,Math.random()*.5]})}
function stainOf(e){try{return dnaOf(e).uid}catch(_){return null}}
function addStain(e,zone){const u=stainOf(e);if(u==null)return;const side=e.impactSide||1;const b=zone==='head'?2:zone==='arm'?(side>0?5:3):zone==='leg'?(side>0?9:7):1;let L=BLD.stain.get(u);if(!L){L=[];BLD.stain.set(u,L)}let s=L.find(q=>q.b===b);if(!s){s={b,a:0,day:dayCount};L.unshift(s);if(L.length>2)L.pop()}s.a=Math.min(.9,s.a+.32);s.day=dayCount}
{const _w=cbWound;cbWound=function(e,zone){const r=_w.apply(this,arguments);try{addStain(e,zone)}catch(_){}return r}}
{const _b=cbBlood;cbBlood=function(e,F,zone,n){const r=_b.apply(this,arguments);try{if(n>=3)bloodPool(e.x+F[0]*(.5+Math.random()*.6),e.z+F[1]*(.5+Math.random()*.6),.1+Math.random()*.12,.4,e.y)}catch(_){}return r}}
{const _bt=bleedTick;bleedTick=function(dt){try{for(const e of ents){if(!e.bleed||e.dead)continue;e._trail=(e._trail||0)-dt;if(e._trail<=0){e._trail=.55+Math.random()*.4;bloodPool(e.x+(Math.random()-.5)*.3,e.z+(Math.random()-.5)*.3,.05+Math.random()*.06,.5,e.y)}}}catch(_){}return _bt.apply(this,arguments)}}
function bloodDraw(dt){const cx=bmOn?bm.fx:camEx,cz=bmOn?bm.fz:camEz,R=bmOn?60:40;let n=0;for(let i=BLD.pools.length-1;i>=0;i--){const p=BLD.pools[i];const age=dayCount-p.day;if(age>3){BLD.pools.splice(i,1);continue}if(p.r<p.R)p.r=Math.min(p.R,p.r+dt*p.g);if(Math.abs(p.x-cx)>R||Math.abs(p.z-cz)>R||++n>70)continue;const dry=Math.min(1,age/3),c=[.26-.08*dry,.02,.018],a=.9-.4*dry;ibAdd('cube',p.x,p.y,p.z,p.yaw,p.r,.006,p.r*.78,c[0],c[1],c[2],a,0,1,0);if(p.R>.2){ibAdd('cube',p.x+p.k[0]*p.r*.6,p.y+.002,p.z+p.k[1]*p.r*.6,p.yaw+.8,p.r*.7,.006,p.r*.55,c[0]*.85,c[1],c[2],a,0,1,0)}}}
{HH.on("drawAmbient:before",function(L){try{const now=performance.now()/1000;const dt=Math.min(.05,now-(BLD.t||now));BLD.t=now;bloodDraw(dt)}catch(_){}},{id:"drawAmbient@v101:9257",owner:"lead",order:-9257,stage:"drawAmbient#8",direct:null})}
{drawHumanMesh=HH.host("drawHumanMesh",drawHumanMesh,"drawHumanMesh#19");
HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{const pr=huProg();if(pr.u.uBd0){gl.useProgram(pr.p);let s0=[-9,0],s1=[-9,0];if(L&&L.vp!==mCAS&&dn&&dn.uid!=null){const S2=BLD.stain.get(dn.uid);if(S2){const live=S2.filter(q=>dayCount-q.day<2);if(live[0])s0=[live[0].b,live[0].a];if(live[1])s1=[live[1].b,live[1].a]}}
gl.uniform4f(pr.u.uBd0,s0[0],s0[1],0,0);gl.uniform4f(pr.u.uBd1,s1[0],s1[1],0,0)}}catch(_){}},{id:"drawHumanMesh@v101:9258",owner:"lead",order:-9258,stage:"drawHumanMesh#19",direct:null})}
const CRAWL_LINES=['Please... I have children...','Mercy... mercy...','Don\'t... I yield...','Leave me be... I\'m done...','Mother of God...','I yield... I yield...','Enough... I am done fighting.','Do not... I have no fight left.'];{/* HH-TODO: Early return before original call (gate or replacement result) (v101:9260). */ const _ai=cbAI;cbAI=function(e,dt){if(e.outlaw&&!e.crawl&&!e._crawlDone&&e.hp<=0&&e._dyT===undefined&&!e.dead&&!e._dyHead&&e.hitKind!=='heavy'&&Math.random()<.35){e._crawlDone=1;e.hp=1;e.crawl={t:0,life:14+Math.random()*10,side:Math.random()<.5?-1:1,said:false};e.brawl=null;e.wind=0;e.bleed={t:99,dps:0};if(CB.lock===e)CB.lock=null;try{cbMsg('He is down and crawling. Finish him or let him bleed','combo')}catch(_){}}
if(e.crawl&&!e.dead&&e._dyT===undefined){const c=e.crawl;c.t+=dt;if(e.hp<=0||c.t>c.life){e.crawl=null;e.hp=0;killEnt(e);return true}
const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;e.dirx=dx/l;e.dirz=dz/l;e.wantSp=.32;e.wind=0;const ty=Math.atan2(-e.dirx,-e.dirz);let d=ty-(e.yaw||0);while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;e.yaw=(e.yaw||0)+d*Math.min(1,dt*2);if(!c.said&&l<9){c.said=true;try{npcSay(e,CRAWL_LINES[(Math.random()*CRAWL_LINES.length)|0],3500)}catch(_){}}return true}
return _ai(e,dt)}}
const KC={on:false,e:null,t0:0,ang:0,side:1,n:0,r:0};function killCam(e){if(S.camera63!=='third'||S.killcam===false||KC.on||bmOn||IN.on||!e)return;KC.on=true;KC.e=e;KC.t0=performance.now();KC.side=Math.random()<.5?-1:1;KC.ang=Math.atan2(P.x-e.x,P.z-e.z)+KC.side*1.15;VB.slow=.2;document.body.classList.add('killcam');try{CBS.thunk&&CBS.thunk()}catch(_){}if(PAD.on)try{rumble(.6,.3,160)}catch(_){}}
function kcEnd(){KC.on=false;KC.e=null;VB.slow=0;document.body.classList.remove('killcam')}
{const _ah=cbArrowHit;cbArrowHit=function(e,a){const h=(e.def&&e.def.h)||1.8;const head=(a.y-e.y)/h>.8;const was=e._dyT===undefined&&!e.dead;if(head)e._dyHead=1;const r=_ah.apply(this,arguments);try{const died=was&&(e._dyT!==undefined||e.dead||(e.hp!==undefined&&e.hp<=0)||(e.brawl&&e.brawl.hp<=0));if(!died&&head)e._dyHead=0;if(died&&head&&e.type!=='animal'&&(e.type==='villager'||e.outlaw||e.cop||e.type==='husk'||e.type==='wanderer'||e.type==='reeve'))killCam(e)}catch(_){}return r}}
const SWC={yaw:0,pitch:0,lunged:null};function swingCam(){const s=CB.swing;if(!s||bmOn){SWC.yaw*=.8;SWC.pitch*=.8;return}const side=s.side||1,heavy=!!s.heavy,amp=heavy?1.6:1;if(s.t<s.wind){const k=s.t/Math.max(.01,s.wind);SWC.yaw=side*.035*amp*k;SWC.pitch=.012*amp*k}else{const k=Math.min(1,(s.t-s.wind)/Math.max(.05,s.dur-s.wind));const snap=Math.sin(Math.min(1,k*1.6)*Math.PI/2);SWC.yaw=side*.035*amp*(1-snap*2)*(1-k*.6);SWC.pitch=(.012-.03*snap)*amp*(1-k);if(heavy&&SWC.lunged!==s&&P.onGround&&!P.riding){SWC.lunged=s;const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)];P.vx=(P.vx||0)+f[0]*3.2;P.vz=(P.vz||0)+f[1]*3.2}}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9268). */ const _r=render;render=function(){KC.r++;let sv=null;try{swingCam();if(KC.on){const el=(performance.now()-KC.t0)/1000;const e=KC.e;if(S.camera63!=='third'||el>1.75||!e||!running||bmOn){kcEnd()}else{sv={x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,fl:P.flying,vm:S.viewmodel};const ang=KC.ang+el*.32*KC.side,dist=2.6-el*.3;const tx=e.x,ty=e.y+(e._dyT!==undefined?.7:1.25),tz=e.z;const cx=tx+Math.sin(ang)*dist,cz=tz+Math.cos(ang)*dist,cy=e.y+1.35;KC.n=(KC.n||0)+1;document.body.classList.add('killcam');P.x=cx;P.z=cz;P.y=cy-P.eye;P.flying=true;S.viewmodel=false;P.yaw=Math.atan2(-(tx-cx),-(tz-cz));P.pitch=Math.atan2(ty-cy,Math.hypot(tx-cx,tz-cz));if(typeof FVIS!=='undefined')FVIS.y=P.y}}
else if(!bmOn&&(SWC.yaw||SWC.pitch)){sv={yaw:P.yaw,pitch:P.pitch,onlyAng:1};P.yaw+=SWC.yaw;P.pitch+=SWC.pitch}}catch(err){console.warn('kc',err&&err.message)}
try{return _r.apply(this,arguments)}finally{if(sv){if(sv.onlyAng){P.yaw=sv.yaw;P.pitch=sv.pitch}else{P.x=sv.x;P.y=sv.y;P.z=sv.z;P.yaw=sv.yaw;P.pitch=sv.pitch;P.flying=sv.fl;S.viewmodel=sv.vm;if(typeof FVIS!=='undefined')FVIS.y=null}}}}}
{const b=document.createElement('div');b.id='kcBars';b.innerHTML='<i></i><i></i>';document.body.appendChild(b)}
function propDirty(p){if(!p)return;const t=p.t||PROP_TYPES[p.tid];const W=t?(p.rot&1?t.d:t.w):2,D=t?(p.rot&1?t.w:t.d):2;const x0=Math.floor(p.x)-2,z0=Math.floor(p.z)-2,x1=Math.floor(p.x)+W+2,z1=Math.floor(p.z)+D+2;for(let z=z0>>4;z<=z1>>4;z++)for(let x=x0>>4;x<=x1>>4;x++){if(x<0||z<0||x>=NCX||z>=NCZ)continue;dirtyChunks.add(x+z*NCX)}}
{const _ap=addProp;addProp=function(){const p=_ap.apply(this,arguments);try{propDirty(p)}catch(_){}return p}}
{const _rp=removeProp;removeProp=function(p){try{propDirty(p)}catch(_){}return _rp.apply(this,arguments)}}
setTimeout(function rb(){if(!running){setTimeout(rb,2500);return}try{const cx=(town.hall?town.hall.cx:P.x)>>4,cz=(town.hall?town.hall.cz:P.z)>>4;for(let z=cz-3;z<=cz+3;z++)for(let x=cx-3;x<=cx+3;x++)if(x>=0&&z>=0&&x<NCX&&z<NCZ)dirtyChunks.add(x+z*NCX);const hx=town.hall?town.hall.cx:P.x,hz=town.hall?town.hall.cz:P.z;for(const p of props)if(Math.abs(p.cx-hx)<80&&Math.abs(p.cz-hz)<80)propDirty(p)}catch(_){}},4000);

