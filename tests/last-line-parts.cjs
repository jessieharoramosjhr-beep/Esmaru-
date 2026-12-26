/* The three ways the beach can go (tests/last-line.cjs runs one: PART=loud | mid | low). All of it on the pad: the stick to run, A to scream, A to turn a page, the stick and A to choose. */
const pad=require('./xbox-pad.cjs');
/* down the sand, on a light push; she sees her, runs, falls and kneels by herself */
async function down(X,pics){
  const{J,wait,shot,put,stick,until,ok}=X;
  let b=null;for(const d of[20,17,14,12]){b=await put(d);if(b){ok(true,'she stands '+d+' m off with a clear line to her');break}}if(!b){ok(false,'no way down to her');return false}
  let q=await until(q=>q.live,'seeing her',30000);ok(q.live&&/Aulinai\?/.test(q.said||''),'she sees somebody lying there: '+q.said);if(pics)await shot('1-she-sees-her');
  const v0=await J('Math.hypot(P.vx,P.vz)');await stick(-.4);q=await until(q=>q.ph==='run'||q.ph==='no','running',40000);ok(q.hold||q.ph==='no','then she runs, and nothing else is asked of the player: '+q.said);
  let top=0,fell=false,pic=false;for(let i=0;i<400;i++){q=await X.st();top=Math.max(top,q.v);const dip=await J('HH.lastLine16.dip');if(dip>.3)fell=true;if(pics&&dip>.7&&!pic){pic=true;await shot('2-she-falls')}if(q.ph==='knees'||q.ph==='cry')break;await wait(90)}
  await stick(0);ok(top>4.6,'on a light push she runs flat out: '+top.toFixed(1)+' m a second');ok(fell,'she falls once on the way');q=await until(q=>q.ph==='cry','on her knees',30000);
  const near=await J('Math.hypot(P.x-HH.lastLine16.kneel.x,P.z-HH.lastLine16.kneel.z)');ok(q.ph==='cry'&&near<.25,'and is on her knees beside her, '+near.toFixed(2)+' m from the place');
  const back=await J("(()=>{const h=HH.lastLine16.body;return[h.pose,h.corpse16===true]})()");ok(back[0]==='lastLie16'&&back[1],'Aulinai lies on her back, and dead');if(pics)await shot('3-her-hands');return !q.err;
}
/* a page: what it says and what can be chosen */
const page=X=>X.said(),texts=[];
/* turn pages until a choice holding `want` stands there, then choose it */
async function choose(X,want,pics={}){
  const{press,wait,ok}=X;let last='',n=0;const seen=[];
  for(let i=0;i<260;i++){const[who,p,nav]=await page(X);if(p&&p!==last){last=p;seen.push((who?who+': ':'')+p);for(const k in pics)if(p.includes(k)&&!pics[k].done){pics[k].done=1;await wait(500);await X.shot(pics[k].n)}}
    const k=nav.findIndex(t=>want.test(t));if(k>=0){if(pics.choice)await X.shot(pics.choice);for(let j=0;j<8;j++){const at=await X.page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].indexOf(document.activeElement));if(at===k)break;await press(pad[at<k?'DOWN':'UP']??(at<k?13:12));await wait(160)}
      const on=await X.page.evaluate(()=>document.activeElement?.textContent||'');ok(want.test(on),'the pad stands on “'+on+'”');await press(pad.A);await wait(400);return seen}
    if(!nav.length&&i%2===0)await press(pad.A);await wait(300)}
  ok(false,'never came to '+want+': '+JSON.stringify(await page(X)));return seen;
}
const saved=X=>X.J("(()=>{const s=(HH.islandNight.trace&&HH.islandNight.trace()?.story)||HH.lisunaDays.live()?.story||{},o={};for(const k of['strand','strandWith','strandHeard','strandBraid','strandKnock','strandSong','strandCloth'])o[k]=s[k]??null;return o})()");
async function lens(X,name){   /* both of them in the picture, and nothing between */
  const r=await X.J("(()=>{const k=HH.lastLine16.kneel,b=HH.lastLine16.spot,s=HH.lastLine16.shot,p=(x,y,z)=>{const m=mVP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[+((m[0]*x+m[4]*y+m[8]*z+m[12])/w).toFixed(2),+((m[1]*x+m[5]*y+m[9]*z+m[13])/w).toFixed(2),+w.toFixed(2)]};return{two:s.two,key:s.key,lisuna:p(k.x,k.y+.85,k.z),aulinai:p(b.x+b.ax*.62,b.y+.15,b.z+b.az*.62)}})()");
  const inn=q=>q[2]>.4&&Math.abs(q[0])<.92&&Math.abs(q[1])<.92;X.ok(inn(r.lisuna)&&inn(r.aulinai),name+': both faces are in the picture '+JSON.stringify(r));return r;
}
module.exports={
  async loud(X){
    const{J,press,wait,shot,until,st,ok}=X;if(!await down(X,true))return;
    const heard=[];let q,pic=false;for(let i=0;i<130;i++){q=await st();if(q.said!==heard[heard.length-1])heard.push(q.said);if(q.ph!=='cry')break;if(!pic&&/It’s Aulinai/.test(q.said||'')){pic=true;await shot('4-toward-the-houses')}await press(pad.A);await wait(30)}
    q=await st();ok(q.cried===6&&q.peak>=.8,'A as fast as it goes: every cry to the last. '+heard.join(' | ')+' (peak '+q.peak+', '+q.taps+' taps)');
    q=await until(q=>q.ph==='mother'||q.ph==='','her mother',90000);ok(q.ph==='mother','her mother comes running');if(q.ph==='mother'){await wait(1500);await shot('5-her-mother-comes')}
    await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:90000});await wait(900);await lens(X,'the first page');await shot('6-held');
    let seen=await choose(X,/Turn her other hand over/,{'closes her eyes':{n:'7-her-eyes'}});ok(seen.some(s=>/closes her eyes/.test(s))&&!seen.some(s=>/“You… didn’t.”/.test(s)),'her mother holds her and closes the eyes: '+seen.length+' pages');
    seen=await choose(X,/Tap twice|Stay with her|Cover her face/,{'That’s my hair':{n:'8-the-braid'},'I’ll bring the light':{n:'9-the-last-line'},'red wool':{n:'10-red-wool'}});if(!seen.some(s=>/I’ll bring the light/.test(s)))seen=seen.concat(await choose(X,/Cover her face/,{'I’ll bring the light':{n:'9-the-last-line'},'red wool':{n:'10-red-wool'}}));
    ok(seen.some(s=>/I’ll bring the light/.test(s))&&seen.some(s=>/Castilian cloth/.test(s)),'the braid, the song to its last line, the red wool');const s=await saved(X);ok(s.strandHeard==='ralena'&&s.strandSong===true&&s.strandCloth===true&&s.strandBraid===true&&!!s.strand,'the days keep it: '+JSON.stringify(s));ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));
  },
  async mid(X){
    const{press,wait,shot,until,st,ok}=X;if(!await down(X,false))return;let q;for(let i=0;i<60;i++){q=await st();if(q.ph!=='cry'||q.peak>=.56&&q.cried>=3)break;await press(pad.A);await wait(60)}
    q=await until(q=>q.ph==='boat'||q.ph==='still','the boat',60000);ok(q.ph==='boat'&&q.heard==='crew','she is loud, and then not: out on the water they hear it ('+q.peak+', '+q.cried+' cries)');await wait(1600);await shot('11-the-oars-stop');
    const far=await X.J("(()=>{const c=C117.cast.filter(c=>c.pose==='row'||c.pose==='sit');return c.map(c=>+Math.hypot(c.x-P.x,c.z-P.z).toFixed(0))})()");ok(far.length&&far.every(d=>d>55),'they are already far out: '+far.join(', ')+' m');
    await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});await wait(900);await lens(X,'the first page');await shot('12-over-her');let seen=await choose(X,/Turn her other hand over/,{'I close her eyes':{n:'13-she-closes-them'}});ok(/They heard me/.test(seen[0]||'')&&seen.some(s=>/You… didn’t/.test(s)),'nobody comes: '+seen[0]);
    const s=await saved(X);ok(s.strandHeard==='crew','the days keep who heard: '+s.strandHeard);ok(!(await st()).err,'nothing went wrong inside');
  },
  async low(X){
    const{press,wait,shot,until,st,ok}=X;if(!await down(X,false))return;for(let i=0;i<3;i++){await press(pad.A);await wait(700)}
    let q=await until(q=>q.ph==='still'||q.ph==='boat','the quiet',90000);ok(q.ph==='still'&&!q.heard,'three taps: nobody hears ('+q.peak+', '+q.cried+' cries)');await shot('14-only-the-sea');await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});await wait(900);await lens(X,'the first page');
    let seen=await choose(X,/Turn her other hand over/,{});ok(/Nobody comes/.test(seen[0]||''),'she is alone: '+seen[0]);seen=await choose(X,/Tap twice|Stay with her|Cover her face/,{'I’ll bring the light':{n:'15-alone-she-sings-it'}});if(!seen.some(s=>/I’ll bring the light/.test(s)))seen=seen.concat(await choose(X,/Sit with her/,{'I’ll bring the light':{n:'15-alone-she-sings-it'}}));
    ok(seen.some(s=>/I’ll bring the light/.test(s)),'and the song still gets its last line');const s=await saved(X);ok(!s.strandHeard&&s.strandSong===true,'the days keep it: '+JSON.stringify(s));ok(!(await st()).err,'nothing went wrong inside');
  }
};
