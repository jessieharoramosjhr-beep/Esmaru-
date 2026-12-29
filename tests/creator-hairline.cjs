// node tests/creator-hairline.cjs [hair|nose|page]: the pointer and the three buttons of the creator, and the hairline that is dragged like a wig. Nothing but the virtual Xbox pad, the real drawing.
// Jessie, 28 Dec 2026: "something that you can drag, kinda like a wig"; "you would basically put your pointer onto that part of the hairline, and then you press, like, the button down,
// and then you use your joystick to push it up to where you wanna go, either up or down". And: the pointer picks the part and the buttons do the same everywhere: A drags, Y is size, X is shape.
// Checks that the edge of the hair really moves so many millimetres over the skull, that the hair stays as far off the skin as it was, that a temple goes alone when asked, that undo gives
// back the exact recipe, that X on the hair changes the head and not the hair, that a tap still opens the photos, and that a code carries it. Pictures: qa/creator/hairline-*.jpg.
process.env.REAL='1';const K=require('./creator/kit.cjs'),{ok,eq,XP}=K,{A,B,X,Y,DOWN,RB}=XP;
const want=process.argv.slice(2),on=n=>!want.length||want.includes(n);
K.main(async()=>{const T=await K.page({w:960,h:540,pad:1}),ev=(f,a)=>T.pg.evaluate(f,a);
  const spot=id=>ev(id=>{const o=[0,0,0];const M=MADEDRAW16,d=CREATOR16.now.dna,q=[0,0,0],e=M.head(d).eyes;M.hairAt(d,id,CREATOR16.view,o);M.toScreen(d,(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,(e[0][2]+e[1][2])/2,CREATOR16.view,q);return [o[0]-q[0],o[1]-q[1],CREATOR16.where().ppm]},id),line=()=>ev(()=>{const h=CREATOR16.now.recipe.hair;return [...(h.line||[0,0,0,0]),h.vol||0]}),rec=()=>ev(()=>JSON.stringify(CREATOR16.now.recipe));
  const settle=async()=>{await T.until(()=>{const r=MADEDRAW16.people.get(CREATOR16.now.dna.uid);return !CREATOR16.where().pull&&r&&r.of===CREATOR16.now.dna.face16},null,20000);await T.wait(500)};
  /* the camera has come to rest */
  const still=async()=>{let a=null;for(let i=0;i<60;i++){const b=await ev(()=>{const o=[0,0,0];MADEDRAW16.hairAt(CREATOR16.now.dna,'line',CREATOR16.view,o);return [o[0],o[1]]});if(a&&Math.hypot(a[0]-b[0],a[1]-b[1])<.6)return;a=b;await T.frames(5)}};
  /* the stick alone, until the ring is on that part */
  const now=()=>ev(()=>{const n=CREATOR16.now;return n.page==='face'&&!n.over?n.part:n.hpart});
  const toward=async(id)=>{for(let i=0;i<90;i++){const w=await ev(id=>{const n=CREATOR16.now,m=n.marks.find(m=>m.id===id&&m.ok),w=CREATOR16.where();return m?[m.x-w.ring[0],m.y-w.ring[1]]:[0,0]},id),l=Math.hypot(w[0],w[1]);if(await now()===id&&l<26)break;const k=Math.min(1,l/70)*.55+.3;await T.axis(0,w[0]/(l||1)*k);await T.axis(1,w[1]/(l||1)*k);await T.frames(2);await T.axis(0,0);await T.axis(1,0);await T.frames(1)}await T.wait(500);await T.frames(3);return now()};
  const drag=async(b,x,y,ms)=>{await ev(b=>__padDown(b,true),b);await T.frames(3);await T.axis(0,x);await T.axis(1,y);await T.wait(ms);await T.axis(0,0);await T.axis(1,0);await T.frames(2);await ev(b=>__padDown(b,false),b);await T.frames(3);await settle()};
  await T.open({uid:777021,water:false});await T.until(()=>{const w=CREATOR16.where();return w&&w.shown&&w.phase==='choose'},null,90000);await T.ready();
  await ev(()=>CREATOR16.change('a head of hair',r=>{r.hair=Object.assign({},r.hair,{style:'tied-back'});delete r.hair.line;delete r.hair.vol},{hair:true,skin:true}));await ev(()=>CREATOR16.go('face'));await ev(()=>CREATOR16.look({turn:0,near:'face'}));await settle();await still();
  ok(await ev(()=>new Promise(r=>{const a=STRAND16.draws;setTimeout(()=>r(STRAND16.draws>a),900)})),'the real hair is drawn, whatever their outfit has for the head');
  /* pointing */
  const r0=await rec();eq(await toward('mouth'),'mouth','the stick alone moves the pointer: it is on the mouth');eq(await toward('line'),'line','and up on the hairline');eq(await rec(),r0,'pointing changes nothing on the face');await T.shot('hairline-1-pointed');
  if(on('hair')){
  /* A held: the hairline goes with the stick */
  const s0=await spot('line');await drag(A,0,-1,520);const l1=await line(),s1=await spot('line'),up=(s0[1]-s1[1])/s1[2]*1000;ok(l1[0]>15&&l1[1]===0,'A held and pushed up: the hairline is '+l1[0]+' further back');ok(up>3&&up<26,'on the head that is '+up.toFixed(1)+' mm');await T.shot('hairline-2-back');
  const g=await ev(()=>MADEDRAW16.slidGap(CREATOR16.now.dna));ok(g.n>1000&&g.moved[1]<.05,'the hair is as far off the skin as before ('+g.moved[1]+' mm)');
  await T.press(X);await settle();eq(await rec(),r0,'X tapped: back to the exact recipe');
  await drag(A,0,1,600);const l2=await line(),s2=await spot('line');ok(l2[0]<-15&&s2[1]>s0[1]+2,'pulled down: lower, '+l2[0]);await T.shot('hairline-3-low');await T.press(X);await settle();
  await drag(A,.9,0,900);const l3=await line();ok(l3[3]>10&&Math.abs(l3[0])<12,'pushed sideways: a point in the middle, '+l3[3]);await T.press(X);await settle();
  /* a temple, both, then one alone */
  eq(await toward('temL'),'temL','the pointer finds the left temple');await drag(A,0,-1,500);const l4=await line();ok(l4[1]>15&&l4[1]===l4[2]&&l4[0]===0,'both temples back: '+l4.slice(1,3));await T.shot('hairline-4-temples');await T.press(X);await settle();
  await ev(()=>{if(!CREATOR16.where().one)document.querySelector('#cre16 [data-k=one]').click()});await T.wait(200);await T.press(B);await T.wait(200);await toward('temL');await drag(A,0,-1,500);const l5=await line();ok(l5[1]>15&&l5[2]===0,'"One side": the left temple alone, '+l5.slice(1,3));await T.press(X);await settle();await ev(()=>{if(CREATOR16.where().one)document.querySelector('#cre16 [data-k=one]').click()});await T.wait(200);await T.press(B);await T.wait(200);
  /* Y: how full; X: the head under it */
  await toward('line');await drag(Y,0,-1,600);const l6=await line();ok(l6[4]>15&&l6[0]===0,'Y held and up: the hair is fuller, '+l6[4]);await T.shot('hairline-5-full');await T.press(X);await settle();eq(await rec(),r0,'and back');
  await drag(X,.9,0,700);const q=JSON.parse(await rec()),hs=Object.entries(q.sh||{}).filter(([k,v])=>k.startsWith('head.')&&(Array.isArray(v)?v[0]:v));ok(hs.length&&!(q.hair.line),'X held on the hair: the head itself, '+JSON.stringify(hs));await T.shot('hairline-6-head');await T.press(X);await settle();
  }
  if(on('nose')){
  /* the same three on the nose */
  eq(await toward('nose'),'nose','on the nose');await drag(A,0,-1,500);const n1=JSON.parse(await rec()).sh||{};ok(n1['nose.up']>2,'A drags it up: nose.up '+n1['nose.up']);await drag(Y,0,-1,500);const n2=JSON.parse(await rec()).sh||{};ok(n2['nose.size']>2||n2['nose.size']<-2,'Y its size: '+n2['nose.size']);await drag(X,.9,0,500);const n3=JSON.parse(await rec()).sh||{};ok(n3['nose.w']>2,'X its shape: '+JSON.stringify(n3)+' '+await now()+' '+JSON.stringify(await ev(()=>[CREATOR16.where().turn,CREATOR16.where().words])));
  await T.press(A);await T.wait(200);eq((await T.where()).zone,'tray','A tapped: the photos, as before');await T.press(B);await T.wait(200);
  }
  if(on('page')){
  /* the Hair page has the same ring and the sliders */
  await toward('line');await T.press(A);await T.wait(900);eq((await T.where()).page,'hair','A tapped on the hairline: the hairstyles');await ev(()=>CREATOR16.look({turn:0,near:'face'}));await still();await T.press(B);await T.wait(300);eq((await T.where()).zone,'face','B: out of the photos, the hands are on the head');await toward('line');await drag(A,0,-1,520);const l7=await line();ok(l7[0]>15,'and there too it is dragged: '+l7[0]);await ev(()=>CREATOR16.look({turn:0,near:'face'}));await still();await T.shot('hairline-7-page');
  const c=await ev(()=>{const r=CREATOR16.now.recipe,c=MADE16.code(r),q=MADE16.read(c);return [r.hair.line,q&&q.hair.line,c.length]});ok(c[1]&&c[1].every((v,i)=>Math.abs(v-c[0][i])<=1),'a copied code carries it: '+JSON.stringify(c));
  }
  console.log('ms',JSON.stringify(await ev(()=>{const m=MADEDRAW16.ms;return {slideKit:m.slideKit,slide:m.slide,slideSkin:m.slideSkin,hair:m.hair}})));eq(await ev(()=>[CREATOR16.err||0,MADEDRAW16.err||0,PAGES16.err||0]),[0,0,0],'nothing went wrong underneath');
});
