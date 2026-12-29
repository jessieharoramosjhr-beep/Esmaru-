/* The three ways the beach can go (tests/last-line.cjs runs one: PART=loud | mid | low). All of it on the pad: the stick to run, A to scream, A to turn a page, the stick and A to choose. */
const pad=require('./xbox-pad.cjs');
/* down the sand, on a light push; she sees her, runs, falls and kneels by herself */
async function down(X,pics){
  const{J,wait,shot,put,stick,until,ok}=X;
  await J('(HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),1)');   /* where she lies is worked out when somebody comes near; the test starts near */
  /* she comes along the beach like anybody: some 45 m off first, where the game fetches the first recordings by itself, and only then into sight of her */
  await J('(()=>{const a=HH.lisunaDays.live().L.aulinai;let g=null;for(let r=45;r<64&&!g;r+=6)for(let k=0;k<24;k++){const x=a.x+Math.sin(k/24*6.283)*r,z=a.z+Math.cos(k/24*6.283)*r;if(c117Gy(x,z)>SEA+.6){g=[x,z];break}}if(g){P.x=g[0];P.z=g[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0}return g})()');
  {const t=Date.now();let r=false;while(!r&&Date.now()-t<15000){r=await J("HH.lastVoice16.ready('lisuna_last_02')&&HH.lastVoice16.ready('lisuna_last_03')");if(!r)await wait(150)}ok(r,'coming down the beach, the game has her first words ready ('+((Date.now()-t)/1000).toFixed(1)+' s)'+(r?'':' '+JSON.stringify(await J('({err:HH.lastVoice16.err,ac:typeof AC!=="undefined"&&AC&&AC.state,vol:S.volume})'))))}
  let b=null;for(let n=0;n<12&&!b;n++){for(const d of[15,14,13,12,17,20]){b=await put(d);if(b){ok(true,'she stands '+d+' m off with a clear line to her');break}}if(!b){if(!n)console.log('     no place yet: '+JSON.stringify(await J('(()=>{const L=HH.lastLine16,a=HH.lisunaDays.live()&&HH.lisunaDays.live().L.aulinai;return{spot:!!L.spot,on:L.on,err:L.err,site:a&&[a.x,a.z],me:[P.x,P.z]}})()')));await wait(700);await J('(HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),1)')}}
  /* on a rocky shore there is no long clear line to her anywhere. The game lets her be found from close by, and within four steps nothing hides her (finds, 055zzzzzze): so the test comes round the rock like a player */
  let short=false;if(!b)for(const d of [10,8,6.5,5,3.6]){b=await put(d,true);if(b){short=true;ok(true,'no long clear line to her on this shore: she comes round the rock, '+d+' m off');break}}
  if(!b){ok(false,'no way down to her');return false}
  if(short)await stick(-.5);let q=await until(q=>q.live,'seeing her',30000);if(short)await stick(0);ok(q.live&&(short?/Aulinai[?!]/:/Aulinai\?/).test(q.said||''),'she sees somebody lying there: '+q.said);if(pics){for(let i=0;i<20;i++){const o=await J('(()=>{const s=HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),a=Math.atan2(P.x-s.x,P.z-s.z)-P.yaw;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))})()');if(o<.12)break;await wait(60)}await shot('1-she-sees-her')}   /* her head comes round first */
  const v0=await J('Math.hypot(P.vx,P.vz)');await stick(-.4);q=await until(q=>q.ph==='run'||q.ph==='no','running',40000);ok(q.hold||q.ph==='no','then she runs, and nothing else is asked of the player: '+q.said);
  let top=0,fell=false,pic=false;for(let i=0;i<400;i++){q=await X.st();top=Math.max(top,q.v);const dip=await J('HH.lastLine16.dip');if(dip>.3)fell=true;if(pics&&dip>.7&&!pic){pic=true;await shot('2-she-falls')}if(q.ph==='knees'||q.ph==='cry')break;await wait(90)}
  await stick(0);if(short)console.log('     a short way: '+top.toFixed(1)+' m a second'+(fell?', and she falls':''));else{ok(top>4.6,'on a light push she runs flat out: '+top.toFixed(1)+' m a second');ok(fell,'she falls once on the way')}q=await until(q=>q.ph==='cry','on her knees',30000);
  const near=await J('Math.hypot(P.x-HH.lastLine16.kneel.x,P.z-HH.lastLine16.kneel.z)');ok(q.ph==='cry'&&near<.25,'and is on her knees beside her, '+near.toFixed(2)+' m from the place');
  const back=await J("(()=>{const h=HH.lastLine16.body;return[h.pose,h.corpse16===true]})()");ok(back[0]==='lastLie16'&&back[1],'Aulinai lies on her back, and dead');if(pics)await shot('3-her-hands');return !q.err;
}
/* Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying." So the scene is beats (HH.lastLine16.beat), and a caption is speech or nothing.
   go on beat by beat until a choice holding `want` stands there, then choose it. pics: beat -> [file, seconds into it, the furthest a hand may be from what it holds] */
const page=X=>X.said(),SPEECH=/^“[^“”]+”$/;
/* Her mother's hand on the eyes, whatever she kneels on ("Fix ralenas hand", 28 Dec 2026). The beach is a different one on every island and on some the sand under her was 24 cm lower than under Aulinai.
   The ground under her knees, and only there, is said to be lower or higher than Aulinai by so much; she settles again; her palm has to be on the lids every time, and her shoulder above the face */
async function uneven(X){
  const own=await X.J("(()=>{const A=HH.lastLine16.acted,q=A.mumAt(1,1);window.__ground16=terrainPoint111;window.__at16=[q.x,q.z];window.__g16=['mlean','mup','mclose'].map(n=>[n,A.G[n].to]);return HH.lastLine16.spot.y-c117Gy(q.x,q.z)})()");console.log('     the ground under her is '+(own*100).toFixed(0)+' cm lower than under Aulinai');
  for(const low of[-.3,-.15,0,.12,.24,.34,.45]){
    await X.J(`(()=>{const G=__ground16,x0=__at16[0],z0=__at16[1],y=HH.lastLine16.spot.y-(${low});terrainPoint111=function(x,z){return Math.hypot(x-x0,z-z0)<.12?y:G.apply(this,arguments)};HH.lastLine16.acted.bend();for(const n of['mlean','mup','mclose']){const q=HH.lastLine16.acted.G[n];q.a=q.b=q.to}return 1})()`).catch(e=>console.log(e.message));
    for(let i=0;i<3;i++)await X.paint();const r=await X.J("(()=>{const c=C117.cast.find(c=>c.who==='Mira Vale'),A=HH.lastLine16.acted,m=HH.reach16.of(c.dna),a=HH.reach16.of(HH.lastLine16.body.dna),s=A.H.ml.s,e=HH.reach16.each().find(q=>q[0]===+c.dna.uid);return{miss:e[2][s],lap:e[2][1-s],over:+(m[(s?5:3)*16+13]-a[45]).toFixed(2),y:+(HH.lastLine16.spot.y-c.y).toFixed(2),lean:+A.g('mlean').toFixed(2),up:+A.g('mup').toFixed(2),beat:HH.lastLine16.beat}})()");
    X.ok(Math.abs(r.y-low)<.02&&r.miss<.03&&r.lap<.05&&r.over>.15,'kneeling '+(low*100).toFixed(0)+' cm lower, her palm is on the eyes: '+JSON.stringify(r));if(process.env.UNEVEN)await X.shot('uneven'+(low*100).toFixed(0));
  }
  await X.J("(()=>{terrainPoint111=__ground16;for(const[n,v]of __g16){const q=HH.lastLine16.acted.G[n];q.to=q.a=q.b=v}return 1})()");await X.paint();
}
async function choose(X,want,pics={}){
  const{J,press,wait,ok}=X,seen=[],beats=[];let idle=0;
  for(let i=0;i<900;i++){const beat=await J('HH.lastLine16.beat||""'),[who,p,nav]=await page(X);if(beat&&beat!==beats[beats.length-1])beats.push(beat);if(p&&p!==seen[seen.length-1])seen.push(p);
    if(beat&&pics[beat]&&!pics[beat].done){const[name,sec,far]=pics[beat];pics[beat].done=1;await J('(HH.lastLine16.acted.hold=true,1)');await J(`HH.lastLine16.acted.step(${sec})`);await X.paint();await X.paint();for(let i=0,b='';far&&i<14;i++){const n=await J(`(()=>{const c=C117.cast.find(c=>c.who==='Mira Vale'),m=c&&HH.reach16.of(c.dna);return m?m[24].toFixed(2)+m[26].toFixed(2):''})()`);if(n===b&&i>1)break;b=n;await X.paint()}   /* somebody who came running turns round over a third of a second of drawn frames, and hardly any were drawn before this one */await J('HH.lastLine16.acted.step(.35)');   /* the lens and the hands follow what was drawn last */ await X.shot(name);const m=await J('+HH.reach16.miss.toFixed(3)');if(far&&m>=far)console.log('     off by '+m+': '+JSON.stringify(await J("(()=>{const A=HH.lastLine16.acted,G={},H={};for(const n in A.G)G[n]=+A.G[n].b.toFixed(2);for(const n in A.H){const h=A.H[n];H[n]=[h.at,+h.k.toFixed(2),+h.u.toFixed(2),...Array.from(h.p,v=>+v.toFixed(2))]}return{beat:HH.lastLine16.beat,G,H,cast:C117.cast.map(c=>[c.who,+c.x.toFixed(2),+c.y.toFixed(2),+c.z.toFixed(2),c.pose])}})()")));if(far)ok(m<far,beat+': the hands are on what they hold, '+(m*100).toFixed(1)+' cm at most');if(beat==='lids')await uneven(X);await J('(HH.lastLine16.acted.hold=false,1)')}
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
  async music(X){
    const {J,ok,wait,press,until,shot,stick}=X;
    await J(`(()=>{const play=NIGHT16.sting;window.__plays57=0;NIGHT16.sting=function(name,o){
      const c=play(name,o);if(name==='two-taps'){window.__plays57++;window.__cue57=c}return c
    };return true})()`);
    if(!await down(X,false))return;
    for(let i=0;i<3;i++){await press(pad.A);await wait(700)}
    await until(q=>q.ph==='still','quiet',90000);
    await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});
    await choose(X,/Turn her other hand over/);
    await choose(X,/Tap twice/);
    const song=await choose(X,/Cover her face/);
    ok(has(song,'two taps','last line')&&await J('__plays57===0'),'the taps and the harvest song stand alone');
    await choose(X,/Get up/);
    ok(await X.free(),'the player gets up');
    await wait(2300);
    ok(await J('__plays57===0 && SCORE16.silentUntil>performance.now()'),'no cue while she stands on the beach');
    await shot('01-on-the-beach');
    // Start just inland on this island, walk with the stick and observe the real pooled stream.
    const move=()=>J(`(()=>{const h=HH.lisunaDays.live().L.start,b=HH.lastLine16.spot;
      for(let r=24;r<=68;r+=2)for(let i=0;i<18;i++){
        const a=Math.atan2(h.x-b.x,h.z-b.z)+(i%2?1:-1)*i*.09,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=c117Gy(x,z);
        if(y<SEA+3||!standOK(x|0,(y+.1)|0,z|0)||get(x|0,terrainHeights[(x|0)+(z|0)*SX],z|0)===SAND)continue;
        P.x=x;P.z=z;P.y=y;P.yaw=Math.atan2(x-h.x,z-h.z);P.pitch=0;return r
      }return 0})()`);
    ok(await move()>0,'there is dry land in the direction of home');
    await stick(-.5);await wait(900);await stick(0);
    for(let i=0;i<50&&!await J('!!window.__cue57 && __cue57.a.currentTime>.3');i++)await wait(200);
    const state=()=>J(`(()=>{const c=window.__cue57;return {plays:__plays57,shore:HH.openAir16.near,gain:c?.v,loop:c?.a.loop,t:c?.a.currentTime,err:c?.a.error?.code||HH.openAir16.err||NIGHT16.err}})()`);
    const q=await state();
    ok(q.plays===1&&q.t>.3&&q.gain>0&&!q.loop&&!q.err,'one audible, non-looping cue inland '+JSON.stringify(q));
    await shot('02-away');
    if(!q.plays)return;
    await J('(S.music=false,1)');await wait(3000);
    ok((await state()).gain<.004,'turning music off silences the cue');
    await J('(S.music=true,1)');await wait(800);
    ok((await state()).gain<.004&&(await state()).plays===1,'turning music back on does not replay it');
  },
  /* one of her own knots on a rock above the beach (055zzzzzzz): a player who stops there hears "My knot."; a player who runs past it does not */
  async knot(X){
    const{J,press,wait,shot,stick,ok}=X,K=()=>J("(()=>{const K=HH.herKnot16,v=HH.lastVoice16;return{ok:K.ok,x:K.x,y:K.y,z:K.z,ph:K.ph,t:+K.t.toFixed(2),d:K.d||99,held:!!K.held,said:HH.lastLine16.said||'',err:K.err,verr:v.err,log:v.log,cur:v.cur,hold:HH.lastLine16.hold,took:!!HH.signs16.q?.story.strandKnot,off:Math.hypot(HH.lastLine16.spot.x-K.x,HH.lastLine16.spot.z-K.z)}})()");
    await J('(()=>{const a=HH.lisunaDays.live().L.aulinai;HH.lastLine16.lies(a);return 1})()');const near=async d=>J(`(()=>{const L=HH.lastLine16,K=HH.herKnot16,q={site:HH.lisunaDays.live().L.aulinai,home:HH.lisunaDays.live().L.start,story:{}};if(!K.place(q))return null;let best=null,c0=1e9;for(let k=0;k<32;k++){const a=k/32*6.2832,x=K.x+Math.sin(a)*${d},z=K.z+Math.cos(a)*${d};let p=K.y,c=0,ok=1;for(let r=.8;r<=${d};r+=.4){const h=c117Gy(K.x+Math.sin(a)*r,K.z+Math.cos(a)*r);if(h<SEA+.5||Math.abs(h-p)>.5||cameraBlocked63(K.x+Math.sin(a)*r,h+1,K.z+Math.cos(a)*r)||r>1.2&&lisunaLensRoom(K.x+Math.sin(a)*r,h+1.4,K.z+Math.cos(a)*r)<.3){ok=0;break}c+=Math.abs(h-p);p=h}if(!ok)continue;c+=(L.sees(x,p+1.5,z,L.spot)?20:0);if(c<c0){c0=c;best=[x,z]}}if(!best)return null;P.x=best[0];P.z=best[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(K.x-P.x),-(K.z-P.z));P.pitch=-.12;return best})()`);
    let q=null;for(const d of[6,5,4,3.4])if(q=await near(d))break;ok(!!q,'there is a rock she can walk up to');if(!q)return;await wait(900);/* the day turns her once, when it begins: stand there again after it */ for(const d of[6,5,4,3.4])if(q=await near(d))break;await wait(150);let k=await K();ok(k.ok&&k.off>=23.9&&k.off<45,'it lies '+k.off.toFixed(0)+' m from where Aulinai is, up toward the houses');{const t=Date.now();let r=false;while(!r&&Date.now()-t<15000){r=await J("HH.lastVoice16.ready('lisuna_last_01')");if(!r)await wait(150)}ok(r,'the recording is fetched before she gets there '+(await K()).verr)}await shot('61-a-rock-above-the-beach',3);
    /* past it at a run: nothing happens */ await J("(()=>{const K=HH.herKnot16;window.__k=[P.x,P.z,P.yaw];const s=1.5,dx=K.x-P.x,dz=K.z-P.z,l=Math.hypot(dx,dz);P.x=K.x-dx/l*2.2-dz/l*s;P.z=K.z-dz/l*2.2+dx/l*s;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=-Math.sin(P.yaw)*5;P.vz=-Math.cos(P.yaw)*5;return 1})()");await stick(-1);let ran=0;for(let i=0;i<12;i++){k=await K();if(k.ph)ran++;await wait(60)}await stick(0);ok(!ran&&!k.took,'running past it, nothing stops her');
    await J("(()=>{const K=HH.herKnot16;P.x=__k[0];P.z=__k[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vz=0;P.yaw=__k[2];P.pitch=-.3;return 1})()");await stick(-.75);for(let i=0;i<240;i++){k=await K();if(k.ph)break;await wait(50)}await stick(0);ok(k.ph==='down','walking up to it, she stops ('+k.d.toFixed(2)+' m)');
    for(let i=0;i<200&&!(k.ph==='down'&&k.t>1.05||k.ph==='holds');i++){await wait(40);k=await K()}await shot('62-her-hand-on-it',1);for(let i=0;i<300&&!/My knot/.test(k.said);i++){await wait(60);k=await K()}ok(/My knot/.test(k.said)&&k.held,'she holds it, and says it: '+k.said);ok(k.cur==='lisuna_last_01'||k.log.includes('lisuna_last_01'),"in Jessie's recording: "+k.log.join(', '));await wait(900);await shot('63-my-knot',2);
    for(let i=0;i<400&&k.ph;i++){await wait(80);k=await K()}ok(!k.ph&&!k.hold&&k.took,'it goes into her belt and her day goes on');const y=await J("(()=>{const K=HH.herKnot16;return Math.abs(Math.atan2(Math.sin(P.yaw-K.down),Math.cos(P.yaw-K.down)))})()");ok(y<.6,'and she is looking down to where the beach is ('+y.toFixed(2)+')');await shot('64-it-is-gone',2);const v=await J('[P.x,P.z]');await stick(-.6);await wait(1500);await stick(0);const w=await J('[P.x,P.z]');ok(Math.hypot(w[0]-v[0],w[1]-v[1])>.15,'the stick is hers again');k=await K();ok(!k.err&&!k.verr,'nothing went wrong inside '+(k.err||k.verr||''));
  },
  /* Jessie, 28 Dec 2026: "the amount of times that you tap is supposed to affect how loud you are" */
  async speeds(X){
    const{J,wait,shot,until,st,ok,page}=X;if(!await down(X,false))return;
    const takes=[];let last='';const listen=async(rate,n,ms)=>{await page.evaluate(s=>__fix111.ev(s),TAP(rate));const got=[],t=Date.now();let q;while(Date.now()-t<ms&&got.length<n){q=await st();if(q.cries!==last&&q.take){last=q.cries;got.push([q.take,q.lv,q.said])}if(q.ph!=='cry')break;await wait(40)}takes.push(...got);console.log('     '+rate+': '+JSON.stringify(got)+' force '+q.force);return got};
    ok(/_0[234]/.test((await st()).log.join()),'and she has been heard on the way: '+(await st()).log.join(', '));let g=await listen(.9,3,120000);ok(g.length===3&&g.every(q=>q[1]===0)&&g[2][2]==='Mom! Mom!','barely tapping, she says the words in order and every one is a whisper: '+g.map(q=>q[0]).join(', '));await shot('41-a-whisper');
    g=await listen(1.7,3,120000);ok(g.length===3&&g.slice(1).every(q=>q[1]===1&&/b$/.test(q[0])),'tapping slowly, she has a voice: '+g.map(q=>q[0]).join(', '));
    g=await listen(2.3,4,120000);ok(g.length===4&&g.slice(1).every(q=>q[1]===2&&/c$/.test(q[0])),'tapping steadily, the next ones are shouted: '+g.map(q=>q[0]).join(', '));
    g=await listen('held',8,150000);const q=await until(q=>q.ph!=='cry','the last cry',60000);ok(g.length&&g.every(q=>q[1]===3),'flat out, she screams: '+g.map(q=>q[0]).join(', '));
    ok(/lisuna_last_10b$/.test((await st()).take),'and the last cry is the one she built up to: '+(await st()).take);ok(new Set(takes.map(q=>q[0])).size>=takes.length-1,'nothing comes out the same: '+new Set(takes.map(q=>q[0])).size+' recordings for '+takes.length+' cries');{const q=await st(),R=await J('Object.keys(HH.lastVoice16.TAKES)'),want=takes.map(q=>q[0]).filter(t=>R.includes(t));ok(want.length>4&&want.every(t=>q.log.includes(t)),'her own recordings were played, every one there is: '+q.log.join(', '));ok(!q.err&&!q.verr,'nothing went wrong inside '+(q.err||q.verr||''))}
  },
  async loud(X){
    const{J,press,wait,shot,until,st,ok}=X;if(!await down(X,true))return;
    const heard=[],takes=[];let q,pic=false;/* her own recordings: five lines screamed take about 28 seconds */const t0=Date.now();while(Date.now()-t0<75000){q=await st();if(q.take&&q.take!==takes[takes.length-1])takes.push(q.take);if(q.said!==heard[heard.length-1])heard.push(q.said);if(q.ph!=='cry')break;if(!pic&&/It’s Aulinai/.test(q.said||'')){pic=true;await shot('4-toward-the-houses')}await press(pad.A);await wait(30)}
    q=await st();ok(takes.length>=5&&takes.every(t=>/d$|_10$/.test(t)),'every one of them screamed: '+takes.join(', '));ok(q.cried===6&&q.peak>=.8,'A as fast as it goes: every cry to the last. '+heard.join(' | ')+' (peak '+q.peak+', '+q.taps+' taps, '+((Date.now()-t0)/1000).toFixed(0)+' s)');
    /* Jessie, 28 Dec 2026: "the yelling is supposed to get the moms attention if she's already there it should stay the same" */
    const b4=await st();for(let i=0;i<5&&(await st()).ph==='last';i++){await press(pad.A);await wait(30)}const af=await st();ok(b4.ph==='last'&&af.cries===b4.cries&&af.taps===b4.taps&&/_1[01]$/.test(af.take),'she has been heard: tapping on changes nothing ('+b4.ph+' to '+af.ph+', '+af.take+')');
    q=await until(q=>q.ph==='mother'||q.ph==='','her mother',90000);ok(q.ph==='mother'&&q.take==='lisuna_last_12','her mother comes running, and what Lisuna says now has one recording: '+q.take);if(q.ph==='mother'){await wait(1500);await shot('5-her-mother-comes')}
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
  /* what leads there, in her ordinary free time (055zzzzzzz2): the birds, her bare feet going down, the Eagle Eye (L3 + R3); and THE LAST LINE begins only when she sees her */
  async signs(X){
    const{J,press,wait,shot,stick,until,st,ok,page,paint}=X,G=()=>J("(()=>{const G=HH.signs16,E=HH.stalkEye16,L=HH.lastLine16,t=E.trace();return{stage:G.stage,n:G.n,len:G.len,ms:+G.ms.toFixed(1),shown:G.shown,birds:G.birds,err:G.err,terr:HH.lastThings16.err,bare:HH.lastThings16.bare,on:E.open,focus:t&&t.on,live:L.live,ph:L.ph,d:L.spot?Math.hypot(P.x-L.spot.x,P.z-L.spot.z):-1,trail:!!(G.q&&G.q.story.strandTrail),knot:HH.herKnot16.ph,slots:(t?.slots||[]).map(s=>s.join())}})()");
    const eye=async()=>{await page.evaluate(()=>{__padDown(10,1);__padDown(11,1)});await wait(160);await page.evaluate(()=>{__padDown(10,0);__padDown(11,0)});await wait(120)};
    /* stand on her line, step i, and look along it */ const at=(i,p=-.22)=>J(`(()=>{const G=HH.signs16,a=${i}*5,b=Math.min(G.n-1,${i}+9)*5,R=G.PR;P.x=R[a];P.z=R[a+2];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(R[b]-P.x),-(R[b+2]-P.z));P.pitch=${p};return[P.x,P.z]})()`);
    let g=await G();for(let i=0;i<150&&g.stage!=='laid';i++){await wait(100);g=await G()}ok(g.stage==='laid'&&g.n>60,'her way down is found: '+g.n+' steps over '+Math.round(g.len)+' m, '+g.ms+' ms at the longest slice');
    const w=await J("(()=>{const G=HH.signs16,R=G.PR,B=HH.lastLine16.spot,D=i=>Math.hypot(R[i*5]-B.x,R[i*5+2]-B.z);let back=0,step=0,wet=0;for(let i=1;i<G.n;i++){const dx=R[i*5]-R[i*5-5],dz=R[i*5+2]-R[i*5-3];if(Math.sin(R[i*5+3])*dx+Math.cos(R[i*5+3])*dz<0)back++;step=Math.max(step,Math.hypot(dx,dz));if(R[i*5+1]<SEA+.3)wet++}return{first:D(0),last:D(G.n-1),back,step,wet}})()");
    ok(w.first>40&&w.last<4,'it begins '+w.first.toFixed(0)+' m from her and ends beside her ('+w.last.toFixed(1)+' m)');ok(!w.back&&w.step<1.1&&!w.wet,'every foot points down to the beach, none comes back, none in the water');
    await wait(900);await at(2);await wait(200);await shot('71-ordinary-ground',2);g=await G();ok(!g.shown&&!g.live,'without the Eye nothing is marked, and nothing has started');ok(g.birds===5,'five gulls are going round over the shore');
    /* the Eye, on the line */ await eye();await paint();g=await G();ok(g.on,'L3 and R3 open the Eye');await wait(300);await shot('72-her-feet-in-the-eye',2);g=await G();ok(g.shown>10,'her bare feet show, going down: '+g.shown);let th='';for(let i=0;i<40&&!g.trail;i++){await wait(150);await paint();g=await G()}for(let i=0;i<20&&!/feet/.test(th);i++){th=await page.evaluate(()=>[...document.querySelectorAll('body *')].map(e=>e.children.length?'':e.textContent).find(t=>/Aulinai.s feet/.test(t))||'');await wait(100)}ok(g.trail&&/feet/.test(th),'she knows whose they are: '+th);
    /* the birds, from up the slope */ const hi=await J("(()=>{const G=HH.signs16,R=G.PR,B=HH.lastLine16.spot;let best=-1,s=-1e9;for(let i=0;i<G.n*.6;i+=3){const x=R[i*5],z=R[i*5+2],y=R[i*5+1];let clear=0;for(let k=0;k<5;k++)if(lawLOS(x,y+1.6,z,G.BD[k*5],G.BD[k*5+1],G.BD[k*5+2]))clear++;const c=clear*4+y*.3;if(c>s){s=c;best=i}}return best})()");
    await at(hi);await J('(()=>{const G=HH.signs16,a=G.BD;P.yaw=Math.atan2(-(a[0]-P.x),-(a[2]-P.z));P.pitch=.08;return 1})()');await wait(200);await shot('73-birds-from-the-slope',2);if(!(await G()).on)await eye();await shot('74-birds-in-the-eye',2);
    /* and down she goes, on the stick, along her feet; the cord on the rock may stop her on the way, as it should */ await J('(HH.stalkEye16.shut(),1)');let i0=Math.max(4,Math.floor(g.n*.35));await at(i0);let early=0,seen=0,knot=0,t0=Date.now();await stick(-1);
    while(Date.now()-t0<70000){const q=await J(`(()=>{const G=HH.signs16,R=G.PR,L=HH.lastLine16;let b=0,m=1e9;for(let i=0;i<G.n;i++){const d=Math.hypot(R[i*5]-P.x,R[i*5+2]-P.z);if(d<m){m=d;b=i}}const j=Math.min(G.n-1,b+5)*5;if(!L.live&&!L.hold){const w=Math.atan2(-(R[j]-P.x),-(R[j+2]-P.z));P.yaw+=Math.atan2(Math.sin(w-P.yaw),Math.cos(w-P.yaw))*.5}return{b,m,live:L.live,ph:L.ph,d:Math.hypot(P.x-L.spot.x,P.z-L.spot.z),knot:HH.herKnot16.ph}})()`);if(q.knot)knot++;if(q.live){seen=q.d;break}if(q.d>25&&q.ph)early++;await wait(70)}
    await stick(0);g=await G();ok(seen>0&&seen<=24.5&&!early,'following them she sees her, from '+seen.toFixed(1)+' m, and only then it begins ('+((Date.now()-t0)/1000).toFixed(0)+' s'+(knot?', stopped at the cord':'')+')');await wait(200);await shot('75-she-sees-her',2);
    await stick(-.5);const kn=await until(q=>q.ph==='cry'||!q.live,'her knees',20000);await stick(0);ok(kn.ph==='cry','and the run takes her there and down on her knees, from this side too');
    /* from farther off than she can make out a face: the Eye shows somebody lying there, and it still has not begun */ await J('(HH.lastLine16.reset(),HH.stalkEye16.shut(),1)');
    const far=await J("(()=>{const L=HH.lastLine16,b=L.spot;let best=null,c0=1e9;for(let r=25;r<30;r+=1)for(let k=0;k<64;k++){const a=k/64*6.2832,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=c117Gy(x,z);if(y<SEA+.5||!L.sees(x,y+1.55,z,b))continue;if(typeof lisunaTrunkBetween==='function'&&lisunaTrunkBetween(x,z,b.x,b.z))continue;const c=r;if(c<c0){c0=c;best=[x,z]}}if(!best)return null;P.x=best[0];P.z=best[1];P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(b.x-P.x),-(b.z-P.z));P.pitch=-.06;return c0})()");
    if(far){await wait(250);await J("((G=>{G.q.story;return 1})(HH.signs16))");await eye();await wait(400);await shot('76-somebody-lying-there',3);g=await G();ok(g.on&&!g.live,'at '+far+' m the Eye is open and nothing has begun');ok(g.slots.some(s=>/^Aulinai,white/.test(s)),'and she is outlined, white like her own people: '+g.slots.join(' ; '))}else console.log('     (no open line to her from 25 to 30 m on this island)');
    const to=await J("(()=>{const L=HH.lastLine16,b=L.spot;P.x=b.x+(P.x-b.x)*.8;P.z=b.z+(P.z-b.z)*.8;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;return Math.hypot(P.x-b.x,P.z-b.z)})()");await wait(900);g=await G();if(far&&g.live)ok(!g.on,'when she sees her for herself ('+to.toFixed(0)+' m) the Eye shuts');ok(!g.err&&!g.terr,'nothing went wrong inside '+(g.err||g.terr||''));
  },
  async low(X){
    const{press,wait,shot,until,st,ok}=X;if(!await down(X,false))return;for(let i=0;i<3;i++){await press(pad.A);await wait(700)}
    let q=await until(q=>q.ph==='still'||q.ph==='boat','the quiet',90000);ok(q.ph==='still'&&!q.heard,'three taps: nobody hears ('+q.peak+', '+q.cried+' cries)');ok(q.lv<2,'and she never shouts');await shot('31-only-the-sea');await X.page.waitForSelector('#lisunaNight:not([hidden])',{timeout:120000});
    let r=await choose(X,/Turn her other hand over/);ok(has(r,'nobody','shut'),'she is alone: '+r.beats.join(', '));r=await choose(X,/Stay with her/);r=await choose(X,/Sit with her/,{'last line':['32-alone-she-sings-it',4]});ok(line(r,/I’ll bring the light/)&&!has(r,'two taps'),'and the song still gets its last line');
    const t0=await X.J('HH.lastLine16.acted.NOW().tod');for(let i=0;i<60&&await X.J('HH.lastLine16.beat')!=='the light moves';i++)await wait(150);await X.J('(HH.lastLine16.acted.hold=true,1)');for(let i=0;i<16;i++)await X.paint();await X.J('(HH.lastLine16.acted.hold=false,1)');   /* the light goes by drawn frames, a tenth of a second each at most, and this machine draws few: sixteen of them here */r=await choose(X,/Get up/,{'here now':['33-she-sits-with-her',3]});const t1=await X.J('HH.lastLine16.acted.NOW().tod');ok(t1>t0+.02,'the light moves while she sits: '+t0.toFixed(2)+' to '+t1.toFixed(2));ok(await X.J('HH.lastLine16.whole===undefined&&!Object.keys(HH.lastVoice16.TAKES).some(k=>/w$/.test(k))'),'what she says afterwards has one version, whoever came');ok(line(r,/There was a boat/),'what she says to her: '+r.seen.join(' '));
    const s=await saved(X);ok(!s.strandHeard&&s.strandSong===true&&s.strand==='sat','the days keep it: '+JSON.stringify(s));ok(!(await st()).err,'nothing went wrong inside '+((await st()).err||''));ok(await X.free(),'she gets up, and her day goes on');await stays(X,'34-she-lies-there-still','');
  }
};
