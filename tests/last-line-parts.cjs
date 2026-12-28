/* The three ways the beach can go (tests/last-line.cjs runs one: PART=loud | mid | low). All of it on the pad: the stick to run, A to scream, A to turn a page, the stick and A to choose. */
const pad=require('./xbox-pad.cjs');
/* down the sand, on a light push; she sees her, runs, falls and kneels by herself */
async function down(X,pics){
  const{J,wait,shot,put,stick,until,ok}=X;
  await J('(HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),1)');   /* where she lies is worked out when somebody comes near; the test starts near */
  let b=null;for(let n=0;n<12&&!b;n++){for(const d of[15,14,13,12,17,20]){b=await put(d);if(b){ok(true,'she stands '+d+' m off with a clear line to her');break}}if(!b){if(!n)console.log('     no place yet: '+JSON.stringify(await J('(()=>{const L=HH.lastLine16,a=HH.lisunaDays.live()&&HH.lisunaDays.live().L.aulinai;return{spot:!!L.spot,on:L.on,err:L.err,site:a&&[a.x,a.z],me:[P.x,P.z]}})()')));await wait(700);await J('(HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),1)')}}if(!b){ok(false,'no way down to her');return false}
  let q=await until(q=>q.live,'seeing her',30000);ok(q.live&&/Aulinai\?/.test(q.said||''),'she sees somebody lying there: '+q.said);if(pics){for(let i=0;i<20;i++){const o=await J('(()=>{const s=HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),a=Math.atan2(P.x-s.x,P.z-s.z)-P.yaw;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))})()');if(o<.12)break;await wait(60)}await shot('1-she-sees-her')}   /* her head comes round first */
  const v0=await J('Math.hypot(P.vx,P.vz)');await stick(-.4);q=await until(q=>q.ph==='run'||q.ph==='no','running',40000);ok(q.hold||q.ph==='no','then she runs, and nothing else is asked of the player: '+q.said);
  let top=0,fell=false,pic=false;for(let i=0;i<400;i++){q=await X.st();top=Math.max(top,q.v);const dip=await J('HH.lastLine16.dip');if(dip>.3)fell=true;if(pics&&dip>.7&&!pic){pic=true;await shot('2-she-falls')}if(q.ph==='knees'||q.ph==='cry')break;await wait(90)}
  await stick(0);ok(top>4.6,'on a light push she runs flat out: '+top.toFixed(1)+' m a second');ok(fell,'she falls once on the way');q=await until(q=>q.ph==='cry','on her knees',30000);
  const near=await J('Math.hypot(P.x-HH.lastLine16.kneel.x,P.z-HH.lastLine16.kneel.z)');ok(q.ph==='cry'&&near<.25,'and is on her knees beside her, '+near.toFixed(2)+' m from the place');
  const back=await J("(()=>{const h=HH.lastLine16.body;return[h.pose,h.corpse16===true]})()");ok(back[0]==='lastLie16'&&back[1],'Aulinai lies on her back, and dead');if(pics)await shot('3-her-hands');return !q.err;
}
/* Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying." So the scene is beats (HH.lastLine16.beat), and a caption is speech or nothing.
   go on beat by beat until a choice holding `want` stands there, then choose it. pics: beat -> [file, seconds into it, the furthest a hand may be from what it holds] */
const page=X=>X.said(),SPEECH=/^“[^“”]+”$/;
async function choose(X,want,pics={}){
  const{J,press,wait,ok}=X,seen=[],beats=[];let idle=0;
  for(let i=0;i<900;i++){const beat=await J('HH.lastLine16.beat||""'),[who,p,nav]=await page(X);if(beat&&beat!==beats[beats.length-1])beats.push(beat);if(p&&p!==seen[seen.length-1])seen.push(p);
    if(beat&&pics[beat]&&!pics[beat].done){const[name,sec,far]=pics[beat];pics[beat].done=1;await J('(HH.lastLine16.acted.hold=true,1)');await J(`HH.lastLine16.acted.step(${sec})`);await X.paint();await X.paint();for(let i=0,b='';far&&i<14;i++){const n=await J(`(()=>{const c=C117.cast.find(c=>c.who==='Mira Vale'),m=c&&HH.reach16.of(c.dna);return m?m[24].toFixed(2)+m[26].toFixed(2):''})()`);if(n===b&&i>1)break;b=n;await X.paint()}   /* somebody who came running turns round over a third of a second of drawn frames, and hardly any were drawn before this one */await J('HH.lastLine16.acted.step(.35)');   /* the lens and the hands follow what was drawn last */ await X.shot(name);const m=await J('+HH.reach16.miss.toFixed(3)');if(far&&m>=far)console.log('     off by '+m+': '+JSON.stringify(await J("(()=>{const A=HH.lastLine16.acted,G={},H={};for(const n in A.G)G[n]=+A.G[n].b.toFixed(2);for(const n in A.H){const h=A.H[n];H[n]=[h.at,+h.k.toFixed(2),+h.u.toFixed(2),...Array.from(h.p,v=>+v.toFixed(2))]}return{beat:HH.lastLine16.beat,G,H,cast:C117.cast.map(c=>[c.who,+c.x.toFixed(2),+c.y.toFixed(2),+c.z.toFixed(2),c.pose])}})()")));if(far)ok(m<far,beat+': the hands are on what they hold, '+(m*100).toFixed(1)+' cm at most');await J('(HH.lastLine16.acted.hold=false,1)')}
    if(i%30===29)console.log('     still going: '+JSON.stringify([i,beat,who,p,nav,await J('HH.lastLine16.acted.hold')]));
    const k=nav.findIndex(t=>want.test(t));if(k>=0){for(let j=0;j<8;j++){const at=await X.page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].findIndex(b=>b.getAttribute('aria-current')==='true'));if(at===k)break;await press(pad[at<k?'DOWN':'UP']??(at<k?13:12));await wait(160)}
      const on=await X.page.evaluate(()=>document.querySelector('#lisunaNight nav button[aria-current=true]')?.textContent||'');ok(want.test(on),'the pad stands on “'+on+'”');for(let n=0;n<3;n++){await press(pad.A);let gone=false;for(let j=0;j<12&&!gone;j++){await wait(150);gone=!(await page(X))[2].some(t=>want.test(t))}if(gone)break}   /* a press within .4 s of the scene before it is meant not to count, and frames are slow here */
      const bad=seen.filter(l=>!SPEECH.test(l));ok(!bad.length,'every caption is something somebody says: '+(bad[0]||seen.join(' ')||'none in '+beats.length+' beats'));return{seen,beats}}
    if(!nav.length&&!pics[beat]?.wait)await press(pad.A);await wait(180)}
  ok(false,'never came to '+want+': '+JSON.stringify(await page(X)));return{seen,beats};
}
const saved=X=>X.J("(()=>{const s=(HH.islandNight.trace&&HH.islandNight.trace()?.story)||HH.lisunaDays.live()?.story||{},o={};for(const k of['strand','strandWith','strandHeard','strandBraid','strandKnock','strandSong','strandCloth'])o[k]=s[k]??null;return o})()");
async function lens(X,name){   /* both of them in the picture, and nothing between */
  const r=await X.J("(()=>{const k=HH.lastLine16.kneel,b=HH.lastLine16.spot,s=HH.lastLine16.shot,p=(x,y,z)=>{const m=mVP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[+((m[0]*x+m[4]*y+m[8]*z+m[12])/w).toFixed(2),+((m[1]*x+m[5]*y+m[9]*z+m[13])/w).toFixed(2),+w.toFixed(2)]};return{two:s.two,key:s.key,lisuna:p(k.x,k.y+.85,k.z),aulinai:p(b.x+b.ax*.62,b.y+.15,b.z+b.az*.62)}})()");
  const inn=q=>q[2]>.4&&Math.abs(q[0])<.92&&Math.abs(q[1])<.92;X.ok(inn(r.lisuna)&&inn(r.aulinai),name+': both faces are in the picture '+JSON.stringify(r));return r;
}
const has=(r,...b)=>b.every(x=>r.beats.includes(x)),line=(r,re)=>r.seen.some(l=>re.test(l));
/* she walks off, turns round, and Aulinai is where she left her, covered as she covered her */
async function stays(X,pic,over){
  for(let i=0;i<4;i++){await X.paint();await X.wait(200)}
  const q=await X.J("(()=>{const b=HH.lastLine16.spot,c=C117.cast.filter(c=>c.who==='Aulinai');return{n:c.length,d:c[0]?+Math.hypot(c[0].x-P.x,c[0].z-P.z).toFixed(1):-1,lid:c[0]&&c[0].face&&c[0].face.lid,over:HH.lastLine16.covered,err:HH.lastLine16.err}})()");
  X.ok(q.n===1&&q.lid===1&&(q.over||'')===over&&!q.err,'Aulinai is still there, her eyes shut'+(over?', her face covered with '+over:'')+': '+JSON.stringify(q));
  await X.J("(()=>{const b=HH.lastLine16.spot;let best=null,m=-9;for(let i=0;i<16;i++){const a=i*.3927,x=b.x+Math.sin(a)*2.9,z=b.z+Math.cos(a)*2.9,y=c117Gy(x,z);if(!standOK(Math.floor(x),Math.floor(y+.1),Math.floor(z)))continue;const v=(lawLOS(x,y+1.6,z,b.x,b.y+.4,b.z)?1:0)-Math.abs(y-b.y);if(v>m){m=v;best=[x,y,z]}}if(!best)return 0;P.x=best[0];P.y=best[1]+.02;P.z=best[2];P.vx=P.vz=0;P.yaw=Math.atan2(-(b.x+b.ax*.3-P.x),-(b.z+b.az*.3-P.z));P.pitch=-.46;return 1})()");
  await X.wait(300);for(let i=0;i<4;i++){await X.paint();await X.wait(200)}await X.shot(pic);
}
/* tapped at an even speed in the game's own time (this machine draws few frames): taps a second, or 'held'. Every recording it asks for, in order */
const TAP=(rate)=>`(()=>{const L=HH.lastLine16;clearInterval(window.__tap16);window.__takes16=window.__takes16||[];const r=${JSON.stringify(rate)};window.__tap16=setInterval(()=>{if(L.ph!=='cry'){__padDown(0,0);clearInterval(window.__tap16);return}__padDown(0,r==='held'?1:(L.t*r%1)<.2*r?1:0)},5);return 1})()`;
module.exports={
  /* Jessie, 28 Dec 2026: "the amount of times that you tap is supposed to affect how loud you are" */
  async speeds(X){
    const{J,wait,shot,until,st,ok,page}=X;if(!await down(X,false))return;
    const takes=[];let last='';const listen=async(rate,n,ms)=>{await page.evaluate(s=>__fix111.ev(s),TAP(rate));const got=[],t=Date.now();let q;while(Date.now()-t<ms&&got.length<n){q=await st();if(q.cries!==last&&q.take){last=q.cries;got.push([q.take,q.lv,q.said])}if(q.ph!=='cry')break;await wait(40)}takes.push(...got);console.log('     '+rate+': '+JSON.stringify(got)+' force '+q.force);return got};
    let g=await listen(.9,3,60000);ok(g.length===3&&g.every(q=>q[1]===0)&&g[2][2]==='Mom! Mom!','barely tapping, she says the words in order and every one is a whisper: '+g.map(q=>q[0]).join(', '));await shot('41-a-whisper');
    g=await listen(1.7,3,60000);ok(g.length===3&&g.slice(1).every(q=>q[1]===1&&/b$/.test(q[0])),'tapping slowly, she has a voice: '+g.map(q=>q[0]).join(', '));
    g=await listen(2.3,4,60000);ok(g.length===4&&g.slice(1).every(q=>q[1]===2&&/c$/.test(q[0])),'tapping steadily, the next ones are shouted: '+g.map(q=>q[0]).join(', '));
    g=await listen('held',8,90000);const q=await until(q=>q.ph!=='cry','the last cry',60000);ok(g.length&&g.every(q=>q[1]===3),'flat out, she screams: '+g.map(q=>q[0]).join(', '));
    ok(/lisuna_last_10b$/.test((await st()).take),'and the last cry is the one she built up to: '+(await st()).take);ok(new Set(takes.map(q=>q[0])).size>=takes.length-1,'nothing comes out the same: '+new Set(takes.map(q=>q[0])).size+' recordings for '+takes.length+' cries');ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));
  },
  async loud(X){
    const{J,press,wait,shot,until,st,ok}=X;if(!await down(X,true))return;
    const heard=[],takes=[];let q,pic=false;for(let i=0;i<130;i++){q=await st();if(q.take&&q.take!==takes[takes.length-1])takes.push(q.take);if(q.said!==heard[heard.length-1])heard.push(q.said);if(q.ph!=='cry')break;if(!pic&&/It’s Aulinai/.test(q.said||'')){pic=true;await shot('4-toward-the-houses')}await press(pad.A);await wait(30)}
    q=await st();ok(takes.length>=5&&takes.every(t=>/d$|_10$/.test(t)),'every one of them screamed: '+takes.join(', '));ok(q.cried===6&&q.peak>=.8,'A as fast as it goes: every cry to the last. '+heard.join(' | ')+' (peak '+q.peak+', '+q.taps+' taps)');
    q=await until(q=>q.ph==='mother'||q.ph==='','her mother',90000);ok(q.ph==='mother','her mother comes running');if(q.ph==='mother'){await wait(1500);await shot('5-her-mother-comes')}
    await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:90000});
    let r=await choose(X,/Turn her other hand over/,{stops:['6-held',2.4,.12],lids:['7-her-eyes',2.6,.09],prints:['7b-the-way-they-went',2],cord:['8-the-cord',2.6]});ok(has(r,'arms','fights','stops','cold','lids','prints','cord')&&!line(r,/You… didn’t/),'her mother holds her until she stops, and closes the eyes: '+r.beats.join(', '));
    r=await choose(X,/Tap twice/,{kept:['9-the-braid',2.4,.12]});ok(has(r,'turns it','hair','kept','lays it down')&&line(r,/That’s my hair/)&&line(r,/You kept it/),'the braid on her arm, held up, and laid down again');
    r=await choose(X,/Cover her face/,{'two taps':['10-two-taps',.4,.1],'last line':['11-the-last-line',4],opens:['12-the-hand-opens',3.2],'to the light':['13-red-wool',2.4]});ok(await J('HH.lastLine16.acted.taps')===2,'two taps on the stone');ok(has(r,'waits','nothing','everybody stops','last line')&&line(r,/I’ll bring the light/),'nothing answers; the song to its last line, after the silence where everybody stops');ok(has(r,'opens','to the light','belt')&&line(r,/Castilian cloth/),'the shut hand, and the red wool in it');
    r=await choose(X,/Get up/,{covers:['14-she-covers-her',3],'she waits':['15-a-stone-on-every-corner',2.5]});ok(has(r,'covers','stones','not going','she waits'),'she covers her and puts the stones on: '+r.seen.join(' '));
    const s=await saved(X);ok(s.strandHeard==='ralena'&&s.strandSong===true&&s.strandKnock===true&&s.strandCloth===true&&s.strandBraid===true&&s.strand==='cape'&&!!s.strandWith,'the days keep it: '+JSON.stringify(s));ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));
    ok(await X.free(),'she gets up, and her day goes on');await stays(X,'16-afterwards',s.strandWith);ok(await J('HH.reach16.err')===null&&await J('HH.lastThings16.err')===null,'and her hands are her own again');
  },
  async mid(X){
    const{press,wait,shot,until,st,ok}=X;if(!await down(X,false))return;let q;for(let i=0;i<60;i++){q=await st();if(q.ph!=='cry'||q.peak>=.56&&q.cried>=3)break;await press(pad.A);await wait(60)}
    q=await until(q=>q.ph==='boat'||q.ph==='still','the boat',60000);ok(q.ph==='boat'&&q.heard==='crew','she is loud, and then not: out on the water they hear it ('+q.peak+', '+q.cried+' cries)');await wait(1600);await shot('21-the-oars-stop');
    const far=await X.J("(()=>{const c=C117.cast.filter(c=>c.pose==='row'||c.pose==='sit');return c.map(c=>+Math.hypot(c.x-P.x,c.z-P.z).toFixed(0))})()");ok(far.length&&far.every(d=>d>55),'they are already far out: '+far.join(', ')+' m');
    await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});
    let r=await choose(X,/Turn her other hand over/,{nobody:['22-nobody',2.4],'open again':['23-they-open-again',1.6],longer:['24-she-holds-them-shut',3,.1]});ok(has(r,'nobody','open again','longer')&&!has(r,'arms')&&line(r,/You… didn’t/),'nobody comes; she has to close them herself, twice: '+r.beats.join(', '));
    const s=await saved(X);ok(s.strandHeard==='crew','the days keep who heard: '+s.strandHeard);ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));
  },
  async low(X){
    const{press,wait,shot,until,st,ok}=X;if(!await down(X,false))return;for(let i=0;i<3;i++){await press(pad.A);await wait(700)}
    let q=await until(q=>q.ph==='still'||q.ph==='boat','the quiet',90000);ok(q.ph==='still'&&!q.heard,'three taps: nobody hears ('+q.peak+', '+q.cried+' cries)');ok(q.lv<2,'and she never shouts');await shot('31-only-the-sea');await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});
    let r=await choose(X,/Turn her other hand over/);ok(has(r,'nobody','shut'),'she is alone: '+r.beats.join(', '));r=await choose(X,/Stay with her/);r=await choose(X,/Sit with her/,{'last line':['32-alone-she-sings-it',4]});ok(line(r,/I’ll bring the light/)&&!has(r,'two taps'),'and the song still gets its last line');
    const t0=await X.J('HH.lastLine16.acted.NOW().tod');for(let i=0;i<60&&await X.J('HH.lastLine16.beat')!=='the light moves';i++)await wait(150);await X.J('(HH.lastLine16.acted.hold=true,1)');for(let i=0;i<16;i++)await X.paint();await X.J('(HH.lastLine16.acted.hold=false,1)');   /* the light goes by drawn frames, a tenth of a second each at most, and this machine draws few: sixteen of them here */r=await choose(X,/Get up/,{'here now':['33-she-sits-with-her',3]});const t1=await X.J('HH.lastLine16.acted.NOW().tod');ok(t1>t0+.02,'the light moves while she sits: '+t0.toFixed(2)+' to '+t1.toFixed(2));ok(await X.J('HH.lastLine16.whole')===true,'her voice is whole afterwards');ok(line(r,/There was a boat/),'what she says to her: '+r.seen.join(' '));
    const s=await saved(X);ok(!s.strandHeard&&s.strandSong===true&&s.strand==='sat','the days keep it: '+JSON.stringify(s));ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));ok(await X.free(),'she gets up, and her day goes on');await stays(X,'34-she-lies-there-still','');
  }
};
