/* The ways tests/going-home.cjs goes (PART=home | alone | shore | asha | sleeve | voice | save). The stick walks her, A does what stands in the corner of the picture, and the pages turn on A.
   A scene is beats (HH.goingHome16.beat). On this machine a frame is slow, so between two pictures the scene is stepped forward by hand: every beat still runs, with everything it sets off. */
const pad=require('./xbox-pad.cjs'),SPEECH=/^“[^“”]+”$/;
const KIT=X=>{
  const{J,G,press,wait,shot,put,stick,st,ok}=X,seen=[],beats=[];
  const step=(s,b)=>J(`HH.goingHome16.step(${s}${b?`,${JSON.stringify(b)}`:''})`);
  const until=async(f,what,ms=60000)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await st();if(f(q))return q;await wait(80)}ok(false,'waited for '+what+' '+JSON.stringify(q));return q};
  /* on her knees beside her, the voice given: what the beach was is tests/last-line.cjs */
  const kneel=async(mum,extra)=>{
    await J('(HH.lastLine16.lies(HH.lisunaDays.live().L.aulinai),1)');const b=await put(6)||await put(9)||await put(12);await wait(400);
    await G(`(()=>{const L=HH.lastLine16,t=L.tick,b=L.spot;L.kneelAt(P.x,P.z);L.heard=${mum?"'ralena'":"''"};L.tick=function(){L.tick=t;return 'last16'};return 1})()`);
    for(let i=0;i<80&&!await J('!!HH.lastLine16.args');i++)await wait(100);await wait(300);
    await G(`(()=>{Object.assign(HH.lastLine16.args.ctx.story,${JSON.stringify({strandCloth:true,strandBraid:true,strandSong:true,strandSide:1,...extra})});HH.lastVoice16.warm('home');HH.goingHome16.hold=true;return 1})()`);return b};   /* hold: a scene moves only when it is stepped. Walking, digging and the stones are played as they are */
  const go=how=>G(`(HH.goingHome16.start({...HH.lastLine16.args,mum:HH.lastLine16.heard==='ralena'},'${how}'),1)`);
  /* what hangs from a shoulder hangs down. On one island a cape stood straight up over a woman's head: the block under her was higher than the ground that is drawn (28 Dec 2026) */
  const hangs=async w=>{const r=await J(`(()=>{const I=HH.islandWear117.ISW117,o=[];let n=0;for(const c of C117.cast){if(c.off||!c.dna)continue;const id=Number(c.dna.uid),s=I.st.get(id+':act')||I.st.get(id);if(!s||!s.init)continue;for(const p of s.pieces){if(p.kind!=='cape'&&p.kind!=='shawl')continue;let b=-1e9,y=0;for(let i=0;i<p.N;i++)b=Math.max(b,p.p[i*3+1]);for(let i=0;i<p.C;i++)y+=p.p[p.pinIdx[i]*3+1]/p.C;n++;if(b-y>.2)o.push(c.who+' '+p.kind+' '+(b-y).toFixed(2)+' m up')}}return [n,o.join(', ')]})()`);ok(!r[1],w+': capes and shawls hang down ('+r[0]+') '+r[1])};
  /* somebody has to be holding her: both of Lisuna's palms are where they lift, and her mother's under the head (they were 8 cm short, and she hung in the air: 28 Dec 2026) */
  const holds=async w=>{/* five pictures and the middle one: her arms shake, and a hand that follows them is a picture behind, which on this machine is a third of a second */const R=[];for(let i=0;i<5;i++){if(i)await X.paint();R.push(await J("(()=>{const E=HH.reach16.each(),f=n=>E.find(e=>e[0]===c117Dna(n).dna.uid),l=f('Lisuna'),a=HH.goingHome16.ACT.find(a=>a.who==='Mira Vale'&&a.hand>.95),m=a&&f('Mira Vale'),h=a&&(a.hs??1);return[l&&l[1][0]>.95&&l[1][1]>.95?Math.max(l[2][0],l[2][1]):9,a?m&&m[1][h]>.95?m[2][h]:9:-1]})()"))}const mid=k=>R.map(q=>q[k]).sort((a,b)=>a-b)[2],r=[mid(0),mid(1)],top=Math.max(...R.flat());ok(r[0]<.05&&r[1]<.06&&top<.1,w+': her hands are on her, '+(r[0]*100).toFixed(1)+' cm off'+(r[1]>=0?', and her mother’s '+(r[1]*100).toFixed(1):'')+', at most '+(top*100).toFixed(1)+' in five pictures');const d=await J('Math.min(...HH.goingHome16.ACT.filter(a=>!a.off).map(a=>Math.hypot(a.x-camEx,a.z-camEz)),9)');ok(d>.55,w+': the lens stands in nobody, nearest '+d.toFixed(2)+' m')};
  const miss=()=>J("(()=>{const u=c117Dna('Lisuna').dna.uid,e=HH.reach16.each().find(e=>e[0]===u);return e&&e[1][1]>.95?e[2][1]:9})()");
  /* at the last stone: her hand is on it, and nobody has turned to go yet */
  const last=async(all)=>{const r=await J("(()=>{const u=c117Dna('Lisuna').dna.uid,e=HH.reach16.each().find(e=>e[0]===u),A=HH.goingHome16.ACT.filter(a=>!a.off);return[e&&e[1][1]>.95?e[2][1]:9,A.length,A.filter(a=>a.path).length]})()");ok(r[0]<.05,'her hand is on the stone: '+(r[0]*100).toFixed(1)+' cm off');if(all)ok(r[2]===0,'and nobody goes before it is down ('+r[1]+' there)')};
  /* one scene: L = [beat, seconds into it, picture] */
  const scene=async(live,L)=>{
    let q=await until(q=>q.live===live&&!!q.beat,'the scene '+live,90000);const got=[];
    for(const[b,sec,pic,want,then]of L){for(let i=0;i<40&&(await st()).beat!==b;i++)await step(1,b);q=await st();got.push(q.beat);if(q.page){seen.push(q.page);if(!SPEECH.test(q.page))ok(false,'a caption nobody says: '+q.page)}if(want&&!want.test(q.page||''))ok(false,b+': says '+q.page);
      if(pic){await step(sec);if(then){/* a body comes round to a new pose over some drawn frames, and hardly any were drawn on the way here */let was=9;const o=[];for(let i=0;i<24;i++){await X.paint();const m=await miss();o.push(m.toFixed(3));if(i>3&&Math.abs(m-was)<.002)break;was=m}if(+o[0]!==+o[o.length-1])console.log('     her hand, frame by frame: '+o.join(' '))}await shot(pic,3);q=await st();if(q.beat!==b)ok(false,pic+' is a picture of '+q.beat);if(then)await then()}}
    ok(JSON.stringify(got)===JSON.stringify(L.map(l=>l[0])),live+': '+got.join(', '));
    for(let i=0;i<30&&(await st()).live===live&&!(await X.said())[2].length;i++)await step(1);beats.push(...got);return st()};
  /* along the way on the stick, looking where it goes. n: what is left when to stop */
  const walk=async(stop,ms,each)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await st();if(q.live!=='carry'||stop(q))break;await G('(()=>{const n=HH.islandNight.trace()?.near,p=n&&n[Math.min(2,n.length-1)];if(p)P.yaw=Math.atan2(-(p.x-P.x),-(p.z-P.z));P.pitch=-.34;return 1})()');await stick(-1);if(each)await each(q);await wait(110)}await stick(0);return q};
  const face=(x,z,r,ms)=>(async()=>{const t=Date.now();let d=9;while(Date.now()-t<ms){d=await J(`(()=>{const dx=${x}-P.x,dz=${z}-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=-.55;return Math.hypot(dx,dz)})()`);if(d<r)break;await stick(-1);await wait(90)}await stick(0);return d})();
  /* the stones: walk to one, A; as many as she can hold; back to her, A. pics: how many are set -> file */
  const stones=async(ms,pics={})=>{const t=Date.now();let mine=0,s=await st();
    while(Date.now()-t<ms){s=await st();if(s.live!=='stones')break;for(const k in pics)if(s.set>=k){await shot(pics[k],2);delete pics[k]}
      const n=await J('(()=>{let b=null,m=99;for(const p of HH.goingHome16.PILE)if(p.on&&!p.by){const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<m){m=d;b=[p.x,p.z]}}return b})()');
      if(s.arms<3&&n){await face(n[0],n[1],1.05,7000);await wait(120);const k=await st();if(/Pick/.test(k.key)){await press(pad.A);await wait(1300);if(pics.arms&&(await st()).arms>1){await shot(pics.arms,2);delete pics.arms}continue}if(!k.arms){await wait(500);continue}}
      if(s.arms){const W=await J('[HH.goingHome16.W.x,HH.goingHome16.W.z]');await face(W[0],W[1],1.5,8000);await wait(120);const k=await st();if(/Lay/.test(k.key)){mine+=k.arms;await press(pad.A);await wait(2400)}else await wait(400)}else await wait(400)}
    return{mine,q:await st()}};
  const story=()=>J("(()=>{const s=(HH.islandNight.trace&&HH.islandNight.trace()?.story)||HH.lisunaDays.live()?.story||{},o={};for(const k of['strand','strandMoved','home16','grave16'])o[k]=s[k]??null;return o})()");
  /* the one choice at the end, on the pad, and her day goes on */
  const up=async()=>{for(let i=0;i<40&&!(await X.said())[2].length;i++){await step(1).catch(()=>0);await wait(150)}const n=(await X.said())[2];ok(n.length===1&&n[0]==='Get up.','one thing left to do: '+n.join(' | '));for(let i=0;i<4&&(await X.said())[2].length;i++){await wait(500);await press(pad.A);await wait(500)}
    ok(await X.free(),'and the day is hers again');const s=await story();ok(!s.home16&&!!s.grave16,'the save keeps where she lies and nothing of the way: '+JSON.stringify(s.grave16));return s};
  const clean=async()=>{const q=await st();ok(!q.err&&!q.verr,'nothing went wrong inside '+(q.err||q.verr||''))};
  return{step,until,kneel,go,scene,hangs,holds,last,walk,face,stones,story,up,clean,seen,beats};
};
const TOLD={knocked:true,fold:'kept'};
module.exports={STORY:{home:{...TOLD},alone:{fold:'kept',warning:'silent'},shore:{},asha:{},save:{}},
  /* her mother came down the beach. The choice, the lift, the way, the wall, the stones */
  async home(X){
    const{J,G,press,wait,shot,ok,st,said}=X,k=KIT(X);await k.kneel(true);
    /* from the beach scene itself: its last choice, on the pad */
    let found=false;for(let i=0;i<160&&!found;i++){const nav=(await said())[2];const at=nav.findIndex(t=>/Take her home/.test(t));if(at>=0){const sand=await J('!!HH.goingHome16.sands(HH.lastLine16.spot)');ok(nav.some(t=>/Bury her here/.test(t))===sand,(sand?'she can be taken home or buried here: ':'only rock here, and burying her is not offered: ')+nav.join(' | '));for(let j=0;j<8;j++){const c=await X.page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].findIndex(b=>b.getAttribute('aria-current')==='true'));if(c===at)break;await press(c<at?13:12);await wait(160)}await wait(450);await press(pad.A);found=true;break}if(nav.length){await wait(450);await press(pad.A);await wait(200)}else await J('(HH.lastLine16.acted.step(4),1)');await wait(60)}
    ok(found,'came to the choice');await J('(HH.lastLine16.acted.hold=true,1)');for(let i=0;i<60&&!/lift|heave|up/.test(await J('HH.lastLine16.beat||""'));i++)await J('(HH.lastLine16.acted.step(.4),1)');await J('(HH.lastLine16.acted.step(1.6),1)');await shot('home-1-the-lift');await J('(HH.lastLine16.acted.hold=false,1)');for(let i=0;i<40&&(await st()).live!=='carry';i++){await J('(HH.lastLine16.acted.step(1),1)');await wait(80)}
    let q=await k.until(q=>q.live==='carry','carrying her',60000);ok(q.live==='carry','she carries her');
    /* Two Taps: not on the sand; once, when she is inland; it fades before anybody speaks at the wall */ const cue=()=>J("(()=>{const c=window.__cue57,G=HH.goingHome16;return{n:window.__plays57||0,t:c?+c.a.currentTime.toFixed(1):-1,v:c?+c.v.toFixed(3):0,want:c?c.t:0,loop:c?c.a.loop:null,err:HH.openAir16.err||NIGHT16.err||null,old:G.M.name,armed:!!G.taps}})()");await J("(()=>{const play=NIGHT16.sting;window.__plays57=0;NIGHT16.sting=function(n,o){const c=play(n,o);if(n==='two-taps'){window.__plays57++;window.__cue57=c}return c};return 1})()");let u=await cue();ok(u.n===0&&u.armed&&!u.old,'on the sand there is no music: '+JSON.stringify(u));
    /* her weight: she sinks in her arms, A holds her up again; left alone, Lisuna goes down */
    const p0=q.p;q=await k.walk(q=>q.key==='Hold her up',40000);await X.stick(0);ok(q.key==='Hold her up'&&q.sag>.3,'she grows heavy: '+q.sag);await shot('home-2-heavy');await press(pad.A);await wait(700);q=await st();ok(q.hoists===1&&q.grip>.9,'A holds her up again');ok(Math.hypot(q.p[0]-p0[0],q.p[2]-p0[2])>3,'the stick walks her: '+Math.hypot(q.p[0]-p0[0],q.p[2]-p0[2]).toFixed(1)+' m');
    await G('(HH.goingHome16.skip=1,1)');q=await k.until(q=>q.left!==undefined&&q.left<60&&q.live==='carry','most of the way later',60000);await wait(1500);let pic=0,near=0;q=await k.walk(q=>q.live!=='carry',150000,async q=>{if(q.key==='Hold her up')await press(pad.A);if(!near){const c=await cue();if(c.t>1&&c.v>.05){near=1;u=c}}if(near===1&&q.said){near=2;await wait(900);const c=await cue();if(c.n)ok(c.want<.4,'it steps back under her words: '+c.want)}if(!pic&&/always ran ahead/.test(q.said)){pic=1;await shot('home-3-the-heavy-end')}});ok(pic===1,'“You always ran ahead. I always got the heavy end.”');ok(near>0&&u.n===1&&!u.loop&&!u.err,'inland, Two Taps plays: '+JSON.stringify(u));await wait(2500);u=await cue();ok(u.n===1&&u.v<.02&&!u.armed,'and it is quiet again at the wall: '+JSON.stringify(u));
    q=await k.scene('wall',[['the wall',2.4,'home-4-the-wall',null,()=>k.hangs('at the wall')],['one of the Pale',1.8,'home-5-one-of-the-pale',/one of the Pale/],['our own',1],['her name',1.8,'home-6-her-name',/Her name is Aulinai/,()=>k.holds('her name')],['do not come back',1.6,'home-7-they-dont-come-back',/don’t come back/],['her arms',1.6,'home-8-her-arms',null,()=>k.holds('her arms')],['nobody moves',2.5,'home-9-nobody-moves'],['somebody',1.5],['speaks',1.6,'home-10-somebody-does',/carry the stones|mine too|ours first/],['one after the other',4.6,'home-11-one-after-the-other',null,()=>k.hangs('with the stones')]]);
    q=await k.scene('lay',[['kneels',1],['lays her down',2.6,'home-12-down'],['her face',2.8,'home-13-her-face'],['gets up',1]]);
    const r=await k.stones(200000,{4:'home-14-the-stones',11:'home-15-most-of-them',arms:'home-16-three-at-the-most'});ok(r.q.live==='after'&&r.q.set>=9,'she and the others set '+r.q.set+' stones, '+r.mine+' of them hers');ok(r.mine>0&&r.mine<r.q.set,'the others carried too');
    u=await cue();ok(u.n===1&&!u.old&&await J('SCORE16.silentUntil>performance.now()'),'at the stones there is only the sea and the wind');await k.scene('after',[['the last stone',3.6,'home-17-the-last-stone',null,()=>k.last(true)],['they go',5,'home-18-they-go'],['the sea',4,'home-19-the-sea']]);
    const s=await k.up();ok(s.strand==='home'&&s.grave16.on==='himal'&&!!s.grave16.who,'she lies at Himal, inside, because '+s.grave16.who+' spoke');await wait(1500);ok((await cue()).n===1,'and it does not come a second time');await k.clean()},
  /* nobody came, and nobody has a reason: she walks home with her, finds her mother at the quern, and the two of them bury her outside the wall */
  async alone(X){
    const{G,J,press,wait,shot,ok,st}=X,k=KIT(X);await k.kneel(false,{fold:'',account:''});await k.go('home');
    let q=await k.until(q=>q.live==='carry'&&q.left>0,'carrying her',60000);await G('(HH.goingHome16.skip=1,1)');await wait(3500);q=await k.until(q=>q.live==='carry'&&q.left>0&&q.left<60,'nearly home',60000);await wait(1200);
    /* left to sink, Lisuna goes down on a knee, and has to get up */
    let t=Date.now();while(Date.now()-t<60000&&(await st()).ph!=='down')await k.walk(q=>q.ph==='down',9000);q=await k.until(q=>q.key==='Get up','down on a knee',30000);await shot('alone-1-down');await press(pad.A);await wait(2200);ok((await st()).ph!=='down','and gets up again');
    q=await k.walk(q=>q.live!=='carry',150000,async q=>{if(q.key==='Hold her up')await press(pad.A)});
    await k.scene('mother',[['grinds',2.2,'alone-2-the-quern'],['mom',1.4,'alone-3-mom',/^“Mom.”$/],['the stone stops',1.6,'alone-4-the-stone-stops'],['she comes',3.4,'alone-5-she-comes'],['a hand under her head',2,'alone-6-a-hand-under-her-head',null,()=>k.holds('a hand under her head')]]);
    q=await k.until(q=>q.live==='carry'&&q.left>0,'the two of them',60000);if(q.left>50){await G('(HH.goingHome16.skip=1,1)');await wait(3500)}let pic=0;q=await k.walk(q=>q.live!=='carry',150000,async q=>{if(q.key==='Hold her up')await press(pad.A);if(!pic&&q.left<18){pic=1;await shot('alone-7-the-two-of-them')}});
    await k.scene('wall',[['the wall',1],['one of the Pale',1],['our own',1],['her name',1],['do not come back',1],['her arms',1],['nobody moves',5.5,'alone-8-nobody-moves'],['her mother goes past them',3.8,'alone-9-past-them'],['speaks',1.6,'alone-10-here-then',/Here, then/],['here',1.4,'alone-11-here']]);
    await k.scene('lay',[['kneels',1],['lays her down',2.6,'alone-12-outside-the-wall'],['her face',1],['gets up',1]]);
    const r=await k.stones(240000,{10:'alone-13-the-two-of-them'});ok(r.q.live==='after'&&r.q.set>=9,'Lisuna and her mother set '+r.q.set+' stones, '+r.mine+' of them hers');
    await k.scene('after',[['the last stone',1],['they go',5,'alone-14-nobody-to-go'],['the sea',4,'alone-15-the-sea']]);
    const s=await k.up();ok(s.strand==='home'&&s.grave16.on==='himal'&&!s.grave16.who,'she lies outside the wall, and nobody spoke');await k.clean()},
  /* on the beach, alone: find the place, dig with your hands, stones; and what one tide does when it is too low */
  async shore(X){
    const{G,J,press,wait,shot,stick,ok,st,said}=X,k=KIT(X);await k.kneel(false);
    /* a ledge under a cliff has no sand to dig in: there it is not one of the ways, or she would look for a place for ever (island 83948794) */
    if(!await J('!!HH.goingHome16.sands(HH.lastLine16.spot)')){let nav=[];for(let i=0;i<160&&!nav.some(t=>/Take her home/.test(t));i++){nav=(await said())[2];if(nav.some(t=>/Take her home/.test(t)))break;if(nav.length){await wait(450);await press(pad.A);await wait(200)}else await J('(HH.lastLine16.acted.step(4),1)');await wait(60)}await shot('shore-0-only-rock');ok(nav.length===3&&!nav.some(t=>/Bury/.test(t)),'only rock here, and burying her is not offered: '+nav.join(' | '));return}
    await k.go('shore');
    let q=await k.until(q=>q.live==='dig','looking for a place',60000);
    /* she looks toward the nearest sand as she sets off; when it is some way along the shore she walks there */
    const far=await J("(()=>{const a=HH.goingHome16.sands(HH.lastLine16.spot),d=Math.hypot(a.x-P.x,a.z-P.z),w=Math.atan2(-(a.x-P.x),-(a.z-P.z))-P.yaw;return[a.x,a.z,d,Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))]})()");if(far[2]>2.2){ok(far[3]<.5,'she sets off looking toward the sand, '+far[2].toFixed(1)+' m off');const d=await k.face(far[0],far[1],1.2,30000);console.log('     walked to '+d.toFixed(1)+' m from it')}
    for(let i=0;i<70;i++){q=await st();if(q.key==='Here')break;await G('(P.yaw+=.5,P.pitch=-.6,1)');if(i%4===3){await stick(-.8);await wait(600);await stick(0)}await wait(180)}
    ok(q.key==='Here','a place on the black sand');await shot('shore-1-here');await press(pad.A);await wait(300);
    for(let i=0;i<70;i++){await press(pad.A);await wait(60);const d=await J('[HH.goingHome16.dug,HH.goingHome16.live]');if(i===7)await shot('shore-2-by-hand',1);if(i===15)await shot('shore-3-deeper',1);if(d[1]==='lay')break}
    const n=await J("(HH.lastLine16.args.ctx.story.home16||{}).dug");ok(n>17,'dug by hand: '+n+' times, because the sand runs back in');
    await k.scene('lay',[['kneels',1],['lays her down',2.6,'shore-4-here-hold-on',/Here. Hold on/],['her face',2.8,'shore-5-her-face'],['gets up',1]]);
    const r=await k.stones(300000,{4:'shore-6-the-stones',13:'shore-7-covered'});ok(r.q.live==='after'&&r.mine===r.q.set,'every stone is hers: '+r.mine);
    await k.scene('after',[['the last stone',1],['they go',5,'shore-8-nobody'],['the sea',4,'shore-9-the-sea']]);
    const s=await k.up(),v=s.grave16;ok(s.strand==='shore'&&v.on==='shore','she lies where Lisuna dug: '+JSON.stringify(v));
    /* and Two Taps: nothing at the grave; once, when she walks away from it, inland */
    await J("(()=>{const play=NIGHT16.sting;window.__plays57=0;NIGHT16.sting=function(n,o){const c=play(n,o);if(n==='two-taps'){window.__plays57++;window.__cue57=c}return c};return 1})()");await wait(1500);ok(await J('__plays57')===0,'at the grave there is no music');
    const in1=await J(`(()=>{const h=HH.lisunaDays.live().L.start,b=HH.lisunaDays.live().story.grave16;for(let r=24;r<=68;r+=2)for(let i=0;i<18;i++){const a=Math.atan2(h.x-b.x,h.z-b.z)+(i%2?1:-1)*i*.09,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=c117Gy(x,z);if(y<SEA+3||!standOK(x|0,(y+.1)|0,z|0)||get(x|0,terrainHeights[(x|0)+(z|0)*SX],z|0)===SAND)continue;P.x=x;P.z=z;P.y=y;P.yaw=Math.atan2(x-h.x,z-h.z);P.pitch=0;return r}return 0})()`);
    await stick(-.5);await wait(900);await stick(0);for(let i=0;i<60&&!await J('!!window.__cue57&&__cue57.a.currentTime>.3');i++)await wait(200);const u=await J('[__plays57,window.__cue57?+__cue57.a.currentTime.toFixed(1):-1,window.__cue57?__cue57.t:0,HH.openAir16.err||NIGHT16.err||null]');ok(in1>0&&u[0]===1&&u[1]>=.3&&u[2]>.5,'on her way inland Two Taps plays, once: '+JSON.stringify([in1,...u]));
    /* another day, and it was too low */
    const live="HH.lisunaDays.live().story.grave16";await G(`(()=>{const v=${live};v.low=1;v.id='yesterday';P.x=v.x+1.2;P.z=v.z+1.2;P.y=c117Gy(P.x,P.z)+.05;P.vx=P.vz=0;P.yaw=Math.atan2(-(v.x-P.x),-(v.z-P.z));P.pitch=-.5;return 1})()`);await wait(1200);
    const w=await J(live);ok(w.low===2&&w.set.length===9,'a tide has been over it: '+w.set.length+' stones left');await shot('shore-10-after-the-tide');
    await press(3);q=await k.until(q=>q.live==='stones','putting them back',20000);const r2=await k.stones(150000);ok(r2.q.live==='after'&&r2.q.set>=13,'she puts them back: '+r2.q.set);
    await k.scene('after',[['the last stone',1],['they go',1],['the sea',4,'shore-11-put-back']]);await k.up();await k.clean()},
  /* Asha had her promise */
  async asha(X){
    const{J,G,wait,shot,ok,st,press,stick}=X,k=KIT(X);await k.kneel(false,{talk16:{asks:{aulinai:'yes'}}});
    /* at the stones: the last one of a grave on the beach, and Asha comes with the water */
    await k.go('shore');let h;await k.until(q=>q.live==='dig','looking for a place',60000);for(let i=0;i<70;i++){h=await st();if(h.key==='Here')break;await G('(P.yaw+=.5,P.pitch=-.6,1)');if(i%4===3){await stick(-.8);await wait(600);await stick(0)}await wait(180)}ok(h.key==='Here','a place on the black sand');await press(pad.A);await wait(300);
    await G(`(()=>{const G=HH.goingHome16,s=HH.lastLine16.args.ctx.story,W=G.W;s.home16={mum:0,s:1,at:'stones',beach:1,on:'shore',x:W.x,z:W.z,yaw:W.yaw,set:[0,1,2,1,1,0,2,2,2,2,1,0,2,2]};G.resume(HH.lastLine16.args);return 1})()`);
    const r=await k.stones(60000);ok(r.q.live==='after','the last stone');await k.scene('after',[['the last stone',1],['they go',1],['the sea',1]]);
    const L=[['she comes',3.4,'asha-1-she-comes'],['you sang it',1.8,'asha-2-you-sang-it',/^“You sang it to her.”$/],['all of it',1.6,'asha-3-all-of-it',/^“All of it.”$/],['the jar',4.4,'asha-4-the-jar'],['who it is for',2.4,'asha-5-who-its-for',/She isn’t coming home/],['they stay',4.2,'asha-6-they-stay']];
    await k.scene('asha',L);await k.up();
    /* and if she was only covered, that evening beside her */
    const k2=KIT(X);await k2.kneel(false);const e=await G("(()=>{const x=HH.lastLine16.args,s=x.ctx.story;s.home16=undefined;s.grave16=undefined;s.strand='cape';s.strandWith='leaves';s.strandSide=1;s.strandSong=true;s.talk16.asks.aulinai='yes';return HH.goingHome16.evening({...x,mum:0})})()");ok(e===true,'Asha finds her on the beach that evening too');
    await k2.scene('asha',L.map(l=>[l[0],l[1],l[2].replace('asha-','beach-'),l[3]]));for(let i=0;i<4&&(await X.said())[2].length;i++){await wait(500);await X.press(pad.A);await wait(500)}ok(await X.free(),'and the day goes on');await k.clean()},
  /* the morning after: the men are at the spring, and one of them has a red sleeve sewn up with the wrong thread */
  async sleeve(X){
    const{J,G,wait,shot,ok}=X;
    const go=(age,d)=>J(`(()=>{const l=HH.lisunaDays.live(),s=l.story,w=s.prep16.water,L=l.L,road=HH.shore18.state().route;let e=road.length-1;while(e>0&&Math.hypot(road[e].x-L.spring.x,road[e].z-L.spring.z)>.8)e--;const k=Object.keys(w||{}).pop();if(!k)return null;w[k].age=${age};w[k].grace=60;const m=road[e-4],n=road[e-2],vx=n.x-m.x,vz=n.z-m.z,q=Math.hypot(vx,vz)||1;for(const[a,b]of[[-vz/q,vx/q],[vz/q,-vx/q],[vx/q,vz/q]]){const x=m.x+a*${d},z=m.z+b*${d},y=groundY(Math.floor(x),Math.floor(z))+1.02;if(Math.abs(y-m.y)<1.6){P.x=x;P.z=z;P.y=y;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(m.x-x),-(m.z-z));P.pitch=-.12;return[m.x,m.z]}}return null})()`);
    const by=(side,r,up)=>J(`(()=>{const c=C117.cast.find(c=>c.who==='Gil');if(!c)return null;const a=c.yaw+${side},x=c.x-Math.sin(a)*${r},z=c.z-Math.cos(a)*${r};P.x=x;P.z=z;P.y=groundY(Math.floor(x),Math.floor(z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(c.x-x),-(c.z-z));P.pitch=${up};return Array.isArray(c.held)&&c.held.some(h=>h.m==='redSleeve16')&&h117(c)})()`);
    await G("(window.h117=c=>C117.cast.filter(a=>a!==c&&Array.isArray(a.held)&&a.held.some(h=>h.m==='redSleeve16')).length===0,HH.lisunaDays.live().story.strandCloth=false,1)");
    ok(await go(26,2.6),'the men rest at the spring in the morning');await wait(1200);await shot('sleeve-1-at-the-spring',2);
    ok(await by(1.3,1.15,-.75)===true,'Gil wears it, and nobody else');await wait(700);await shot('sleeve-2-the-wrong-thread',3);
    await by(.7,3.2,-.2);await wait(900);await shot('sleeve-3-from-a-little-way',2);ok(await J('HH.redSleeve16.seen')===0,'without the strip in her belt it is only a sleeve');
    await G('(HH.lisunaDays.live().story.strandCloth=true,1)');for(let i=0;i<8&&await J('HH.redSleeve16.k')<.9;i++){await go(26,2.6);await by(.7,3.2,-.6);await wait(400);await shot('sleeve-4-her-hand',1)}
    const r=await J("(()=>{const u=c117Dna('Lisuna').dna.uid,e=HH.reach16.each().find(e=>e[0]===u);return[HH.redSleeve16.seen,HH.redSleeve16.k,e?e[2][0]:9]})()");ok(r[0]===1&&r[1]>.8,'with it, her hand goes to her belt, once: '+r[1].toFixed(2));ok(r[2]<.06,'and gets there: '+(r[2]*100).toFixed(1)+' cm off')},
  /* that evening: her voice is gone. A shout comes out as air, her hand goes to her throat, her mother is still up, and by the next morning it is back (055zzzzzzzg) */
  async voice(X){
    const{J,G,press,wait,shot,ok,st,said,page}=X,k=KIT(X),N='HH.noVoice16',L='HH.lisunaDays.live()';
    /* a day clock on this island at that hour */
    const at=h=>J(`(()=>{const p=${L}.story.prep16;let b=0,d=99;for(let i=0;i<600;i++){const e=Math.abs(phaseOf(i/600)*24-${h});if(e<d){d=e;b=i/600}}p.tod=b;return phaseOf(p.tod)*24})()`);
    ok(await J(N+'.gone()')===false,'an old save: she has her voice');
    await at(9);await G(`(${L}.story.hoarse16={h:0,d:1},1)`);ok(await J(N+'.gone()')===true,'after the beach she has not');
    /* what comes out */
    await G("(HH.lisunaVoice.stop(),HH.lisunaVoice.cue('hurt_stab',true),1)");await wait(900);ok((await J(N+'.log')).some(l=>/^hurt_stab > gasp/.test(l)),'a cry of pain is only a breath');await shot('voice-1-only-air',1);
    await G("(HH.lisunaVoice.stop(),HH.lisunaVoice.cue('combat_angry',true),1)");await wait(700);ok((await J(N+'.log')).some(l=>/^combat_angry > air/.test(l)),'and so is a shout');
    let m=0,seen=0;const off=[],arm=[];await G('(P.pitch=-.08,1)');for(let i=0;i<40;i++){await G(`(${N}.sore=performance.now()*.001,1)`);await X.paint();const h=await J(`(()=>{const u=c117Dna('Lisuna').dna.uid,e=HH.reach16.each().find(e=>e[0]===u);return[${N}.hand,e?[e[1][1],e[2][1]]:null,(()=>{const w=HH.reach16.of(c117Dna('Lisuna').dna);if(!w)return null;const c=Math.cos(P.yaw),n=Math.sin(P.yaw),x=(w[108]+w[348])/2-w[44],z=(w[110]+w[350])/2-w[46];return[c*x-n*z,-n*x-c*z]})()]})()`);if(h[0]>m)m=h[0];if(!seen&&h[0]>.35&&h[0]<.6){seen=1;await shot('voice-2-her-hand',0)}/* how far off, picture by picture, while it lies there */if(h[0]>.995&&h[1]&&h[1][0]>.99)off.push(h[1][1]),arm.push(h[2]);if(off.length>6)break;await wait(60)}off.sort((a,b)=>a-b);ok(m>.9,'her hand goes to her throat: '+m.toFixed(2));
    ok(arm.length>4&&arm.every(a=>a&&a[1]>.05),'her forearm lies in front of her, not in her chest, cm: '+arm.map(a=>a&&(a[1]*100).toFixed(0)).join(' '));
    ok(off.length>4&&off[off.length>>1]<.03&&off[off.length-1]<.06,'and lies there, cm off in '+off.length+' pictures: '+off.map(v=>(v*100).toFixed(1)).join(' '));
    /* who hears it */
    const lines=await J(`[${N}.lines('escort',${L}.story).map(l=>l.text),${N}.lines('treeline',${L}.story).map(l=>l.text),${N}.lines('escort',{...${L}.story,strand:'home'}).map(l=>l.text)]`);ok(lines[0].length===2&&lines[1].length===1&&/I’ll talk/.test(lines[2][0]),'Asha and Dara hear it');ok(!lines.flat().some(l=>/Aulinai|dead|died/.test(l)),'and nobody is told who it was for');
    /* Jessie's seven recordings of it: fetched, decoded, and each one really sounding for as long as its words last */
    const eve=['asha_last_05','asha_last_06','lisuna_last_37','asha_last_07','asha_last_08','asha_last_09','dara_last_02'];await J("(HH.lastVoice16.free(),HH.lastVoice16.warm('eve'),1)");let rd=[];for(let i=0;i<100&&rd.length<7;i++){rd=await J(`${JSON.stringify(eve)}.filter(k=>HH.lastVoice16.ready(k))`);await wait(150)}ok(rd.length===7,'seven recordings ready: '+rd.length);
    const len=[];for(const id of eve){len.push(await J(`(()=>{const v=HH.lastVoice16.play('${id}');return HH.lastVoice16.cur==='${id}'?+v.toFixed(2):0})()`));await wait(250)}ok(len.every(v=>v>.8)&&await J('HH.lastVoice16.err')===null,'and each one plays, seconds: '+len.join(' '));await J('(HH.lastVoice16.hush(.1),1)');
    /* home that evening */
    const home=async again=>{await G('(HH.goingHome16.hold=true,1)');let h=0;/* the day goes by in steps: a long jump would be a night's sleep */for(const t of again?[19]:[9,12,15,17,19]){h=await at(t);await J(N+'.k()')}ok(Math.abs(h-19)<.3&&await J(N+'.gone()')===true,'seven in the evening, and it is still gone');await G(`(()=>{const s=${L}.L.start;P.x=s.x;P.z=s.z;P.y=c117Gy(s.x,s.z)+.05;P.vx=P.vy=P.vz=0;return 1})()`);for(let i=0;i<200&&await J('HH.goingHome16.live')!=='milk';i++)await wait(100);ok(await J('HH.goingHome16.live')==='milk','her mother is still up')};
    const beat=async(b,sec,pic,want)=>{for(let i=0;i<40&&(await st()).beat!==b;i++)await k.step(1,b);let q=await st();ok(q.beat===b,'beat: '+b+(q.beat===b?'':' and not '+q.beat));if(want&&!want.test(q.page||''))ok(false,b+' says '+q.page);await k.step(sec);if(pic){for(let i=0;i<8;i++)await X.paint();await shot(pic,2)}return st()};
    const hands=async w=>{const r=await J(`(()=>{const E=HH.reach16.each(),f=n=>E.find(e=>e[0]===c117Dna(n).dna.uid),o=[];for(const n of['Lisuna','Mira Vale']){const e=f(n);if(e)for(const s of[0,1])if(e[1][s]>.9)o.push(+(e[2][s]*100).toFixed(1))}return o})()`);ok(r.length&&Math.max(...r)<6,w+': hands where they belong, cm off: '+r.join(' '))};
    const choose=async t=>{let n=[];for(let i=0;i<40&&!n.length;i++){n=(await said())[2];if(!n.length){await k.step(1);await wait(80)}}ok(n.some(x=>t.test(x)),'she can: '+n.join(' | '));const to=n.findIndex(x=>t.test(x));for(let j=0;j<5;j++){const c=await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].findIndex(b=>b.getAttribute('aria-current')==='true'));if(c===to)break;await press(c<to?13:12);await wait(160)}await wait(450);await press(pad.A);await wait(400)};
    /* the bowl. The first swallow with the button really held on the pad, and let go; the other two stepped, because a picture takes two seconds here */
    const drink=async pic=>{const lift=()=>J('HH.goingHome16.N.lift.b'),hold=on=>page.evaluate(([b,on])=>__padDown(b,on),[pad.A,on]);for(let i=0;i<60&&await J(N+'.beat')!=='drink';i++){await k.step(1);await wait(60)}ok((await st()).key==='Drink','the one thing in the corner: '+(await st()).key);
      if(pic){await G('(HH.goingHome16.hold=false,1)');await hold(true);for(let i=0;i<300&&await J(N+'.n')<1;i++)await wait(60);await hold(false);ok(await J(N+'.n')===1,'held on the pad: she swallows');for(let i=0;i<200&&await lift()>.25;i++)await wait(60);ok(await J(N+'.n')===1&&await lift()<=.25,'let go, and she lowers the bowl');await G('(HH.goingHome16.hold=true,1)');
        for(let i=0;i<40&&await lift()<.86;i++)await J(N+'.step(.1,true)');for(let i=0;i<4;i++)await X.paint();ok(await lift()>.8,'at her mouth: '+(await lift()).toFixed(2));const e=await J("(()=>{const w=HH.reach16.of(c117Dna('Lisuna').dna);return[w[4*16+13]-w[3*16+13],w[6*16+13]-w[5*16+13]]})()");ok(e[0]<-.1&&e[1]<-.1,'her elbows hang down: '+e.map(v=>v.toFixed(2)).join(' '));await hands('drinking');await shot(pic,1)}
      const n=await J(N+'.step(14,true)');ok(n===3,'three swallows: '+n)};
    await home();await beat('she is still up',2.2,'voice-3-still-up');await k.step(3);await shot('voice-4-down-in-front-of-her',3);await choose(/^Tell her/);
    await beat('mom',1.2,'voice-5-mom',/^“Mom…”$/);await beat('nothing comes',1.6,'voice-6-nothing-comes');await beat('the sand on her knees',2.6,'voice-7-the-sand');await beat('the bowl',3.6,'voice-8-the-bowl');await hands('the bowl');
    await drink('voice-9-drinks');await beat('empty',2);await beat('her hand',2.4,'voice-10-her-hand');await hands('her hand');await k.step(3);await shot('voice-11-closer',3);
    await choose(/^(Get up|Lie down)/);ok(await X.free(),'and the evening is hers again');let s=await J(`${L}.story.hoarse16`);ok(s.milk===1&&s.told===1,'it is kept: '+JSON.stringify(s));ok(await J(`${N}.home(${L}.story,'spring',${L}.L)`)===false,'and it is only once');ok(await J(N+'.gone()')===true,'the milk does not bring it back');
    /* she knew already */
    await G(`(()=>{const s=${L}.story;delete s.hoarse16.milk;s.strandHeard='ralena';return 1})()`);await home(true);await beat('she is still up',1);await beat('she knows',2,'voice-12-she-knows');await beat('the bowl',3);await drink();await beat('empty',1);await beat('her hand',1);await choose(/^(Get up|Lie down)/);ok(await X.free(),'and goes on');
    /* the next morning */
    await at(8);const g=await J(`[${N}.gone(),${L}.story.hoarse16.h]`);ok(g[0]===false,'the next morning it is back, '+g[1].toFixed(1)+' hours of rest later');const n=await J(N+'.log.length');await G("(HH.lisunaVoice.stop(),HH.lisunaVoice.cue('hurt_stab',true),1)");await wait(300);ok(await J(N+'.log.length')===n,'and she can shout');
    ok(!await J(N+'.err'),'nothing went wrong in her voice '+(await J(N+'.err')||''));await G('(HH.goingHome16.hold=false,1)');await k.clean()},
  /* the game closed at every stage, and opened again: the save alone brings her back there */
  async save(X){
    const{J,G,wait,shot,ok,st}=X,k=KIT(X);await k.kneel(true);
    const at=async(name,h,live,pic)=>{await G(`(()=>{const G=HH.goingHome16,s=HH.lastLine16.args.ctx.story;G.clear();s.home16=JSON.parse('${JSON.stringify(h)}');if(!G.owns(s))return 0;G.resume(HH.lastLine16.args);return 1})()`);const q=await k.until(q=>q.live===live&&!q.err,name,40000);await wait(900);if(pic)await shot(pic,3);ok(q.live===live&&!(await st()).err,'opened again '+name+': '+live);return q};
    await at('on the way home, nobody told',{at:'mother',mum:0,s:-1,set:[]},'carry','save-1-on-the-way');
    await at('on the way to Himal',{at:'himal',mum:1,s:-1,set:[]},'carry','save-2-with-her-mother');
    await at('at the wall',{at:'wall',mum:1,s:-1,set:[]},'wall','save-3-at-the-wall');
    const h=await J("(()=>{const h=HH.goingHome16.himal();return[h.c.x,h.c.z,h.sea]})()");
    const q=await at('at the stones',{at:'stones',on:'himal',mum:1,who:'Oren Clay',s:-1,x:+h[0].toFixed(2),z:+h[1].toFixed(2),yaw:+h[2].toFixed(3),set:[0,1,2,1]},'stones','save-4-at-the-stones');ok(q.set>=4,'and the stones already set are there: '+q.set);
    await at('digging',{at:'shore',on:'shore',mum:0,s:1,set:[]},'dig','save-5-on-the-beach');await k.clean()},
};
