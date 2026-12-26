/* The parts of tests/closet.cjs: what is played, and what has to come of it. */
const DOWN=13,UP=12,LEFT=14,RIGHT=15;
const settle=async X=>{for(let i=0;i<80;i++){if(await X.G('CLOSET16.open.busy')===false){(X.heard=X.heard||[]).push((await X.said())[1]||'');return}await X.wait(120)}throw Error('the picture never came back')};
/* Jessie, 26 Dec: the caption is only what they are saying */
const speech=X=>{const bad=(X.heard||[]).filter(l=>l&&!/^“[^“”]*”$/.test(l));X.ok(X.heard?.some(l=>l)&&!bad.length,'every line on the screen is said by somebody: '+(bad[0]||X.heard.length+' looks'))};
/* the picture is only drawn when asked for: a few of them, so that the eye has turned and the cloth has settled */
const calm=async(X,n=2)=>{for(let i=0;i<n;i++){await X.paint();await X.wait(60)}};
const to=async(X,r)=>{for(let i=0;i<8;i++){const q=await X.row();if(q.row===r)return;await X.press(q.row<r?DOWN:UP);await X.wait(60)}};
module.exports={
  async lesson(X){
    const{G,J,press,wait,shot,at,go,row,said,ok,page,pad}=X;let s=await at();
    ok(s.ok&&!s.err,'the Reed House has a wall for her things '+JSON.stringify([s.x,s.z].map(v=>+v.toFixed(1))));
    ok(s.st.top==='palm'&&s.st.skirt==='short'&&!s.st.cape,'she starts in the palm leaves, and nobody has shown her anything yet');
    await go(1.9);await calm(X,1);await go(1.9);await calm(X);await shot('1-the-pegs');s=await at();ok(s.drawn>=3,'what she is not wearing hangs there: '+s.drawn+' things');
    await go(0);await page.waitForFunction(()=>__fix111.ev('!!CLOSET16.open&&CLOSET16.open.phase<9'),null,{timeout:40000});let w=await said();ok(/Ralena/.test(w[0])&&/leaves/.test(w[1]),'Ralena speaks first: '+w[1]);
    await page.waitForFunction(()=>{const v=[...document.querySelectorAll('#lisunaNight article>div')].find(d=>/rgb\(0, 0, 0\)|#000/.test(d.style.background));return !v||+getComputedStyle(v).opacity<.05},null,{timeout:60000}).catch(()=>{});await calm(X);await shot('2-ralena-looks');for(let i=0;i<40&&(await row()).phase<9;i++){await press(pad.A);await wait(500)}
    let q=await row();ok(q.phase===9&&q.rows.length===5,'then it is hers: '+q.rows.join(', '));await shot('3-hers-to-choose');
    await to(X,0);await press(RIGHT);await settle(X);s=await at();ok(s.st.top==='hide','right on the D-pad: the goat hide');await wait(500);await shot('4-the-hide');
    await press(RIGHT);await settle(X);s=await at();ok(s.st.top==='old','again: the dress she and Aulinai made, its top');await to(X,1);await press(LEFT);await settle(X);s=await at();ok(s.st.skirt==='old','and its skirt');await wait(1400);await shot('5-the-old-dress');
    await to(X,2);await press(RIGHT);await settle(X);s=await at();ok(s.hair==='tied-back','her hair tied back');const many=await J('CLOSET16.mayHair({}).map(h=>h[0])');ok(!many.includes('cropped')&&!many.includes('two-braids')&&!many.includes('pinned-braid'),'what she has not been taught is not offered: '+many.join(', '));
    await to(X,3);await press(RIGHT);await settle(X);s=await at();ok(s.st.cape===1,'her father’s cape');await wait(1500);await shot('6-the-cape');
    await X.J('(()=>{__padAxis(2,1);return 1})()').catch(()=>{});await page.evaluate(()=>__padAxis(2,1));await wait(1500);await page.evaluate(()=>__padAxis(2,0));await shot('7-turned-round');
    await to(X,4);await press(pad.A);await wait(400);w=await said();ok(/Ralena/.test(w[0]),'Ralena has something to say about it: '+w[1]);X.heard.push(w[1]);speech(X);await shot('8-ralena-last');await press(pad.A);
    await page.waitForFunction(()=>__fix111.ev('!!HH.lisunaDays.live()')&&document.querySelector('#lisunaNight')?.hidden!==false,null,{timeout:60000}).catch(()=>{});await wait(900);
    s=await at();ok(s.s.taught===1,'she has been taught');await go(1.9);await calm(X,1);await go(1.9);await calm(X);await shot('9-the-pegs-after');const n=(await at()).drawn;ok(n>=3,'and the pegs hold what she took off: '+n+' things');
    const sv=await J('(()=>{const d=extSave();return{a:d.clothes16,b:d.closet16,h:d.hair16||null}})()');ok(sv.a&&sv.a.top==='old'&&sv.a.skirt==='old'&&sv.a.cape===1&&sv.b.taught===1,'the save has it: '+JSON.stringify(sv));
    const old=await J('(()=>{const d=extSave(),keep=JSON.stringify(d);delete d.clothes16;delete d.closet16;HH.run("extLoad:after",d);const r={...CLOTHES16.st,t:CLOSET16.s.taught};HH.run("extLoad:after",JSON.parse(keep));return r})()');ok(old.top==='old'&&old.skirt==='old'&&!old.cape&&!old.t,'a save from before this keeps her old outfit: '+JSON.stringify(old));
    ok(!(await at()).err&&await J('CLOTHES16.err')===null,'nothing went wrong inside');
  },
  async knows(X){
    const{G,J,press,wait,shot,at,go,row,ok,page,pad}=X;await G('CLOSET16.s.taught=0;HH.lisunaDays.live&&1');for(const[d,e]of[[1.6,1.1],[1.6,-1.1],[.9,1.8],[.9,-1.8]]){await go(d,e);await wait(500);if(await J('CLOSET16.near(3.1)&&!CLOSET16.near()'))break}   /* a step short of the pegs, beside the hearth */
    await page.waitForFunction(()=>/Change my clothes/.test([...document.querySelectorAll('#obj837,#hint16,#footer16')].map(e=>e.textContent).join(' ')),null,{timeout:40000}).catch(async()=>console.log('     '+JSON.stringify([await X.hint(),await J('[P.x,P.y,P.z,CLOSET16.spot.sx,CLOSET16.spot.y,CLOSET16.spot.sz,CLOSET16.near(3.1),CLOSET16.leading?.(),CLOSET16.s,CLOSET16.C.ready]')])));ok(/Change my clothes/.test(await X.hint()),'a step short of the pegs the choice is already there');ok(!await J('!!CLOSET16.open'),'and nothing opens by itself');await press(pad.Y);
    await page.waitForFunction(()=>__fix111.ev('!!CLOSET16.open'),null,{timeout:40000});await wait(600);const q=await row();ok(q.phase===9,'Y opens her things at once, with none of the lesson: '+q.rows.join(', '));const w=await X.said();ok(!w[1]||/^“[^“”]*”$/.test(w[1]),'the words under the picture are words somebody says: '+w[1]);await wait(2600);await shot('k1-alone');{const m=await J(`(()=>{const c=document.querySelector('canvas');return[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>innerWidth*.9&&r.height>innerHeight*.9&&+c.opacity>.05&&c.visibility!=='hidden'&&c.display!=='none'&&c.backgroundColor!=='rgba(0, 0, 0, 0)'}).map(e=>[e.id||e.className||e.tagName,getComputedStyle(e).opacity,getComputedStyle(e).backgroundColor])})()`);console.log('     over the picture: '+JSON.stringify(m)+' eye '+JSON.stringify(await J('[camEx,camEy,camEz,P.x,P.y,P.z]')))}
    await to(X,1);await press(RIGHT);await settle(X);ok((await at()).st.skirt==='old','and she changes');await press(pad.B);await page.waitForFunction(()=>__fix111.ev('!!HH.lisunaDays.live()'),null,{timeout:60000});ok(true,'B closes it');
    const h=await J('[CLOSET16.mayHair({}).some(h=>h[0]==="cropped"),CLOSET16.mayHair({strand:"sat"}).some(h=>h[0]==="cropped")]');ok(!h[0]&&h[1],'cutting it off is only there after a loss');
  },
  /* the room itself: tests/rooms.cjs */
  async rooms(X){
    const{G,J,wait,paint,shot,ok,page,pad}=X;
    const put=(x,z,yaw,pitch,h=2)=>G(`(()=>{const h=VALE63.structures.filter(h=>h&&h.style82)[${h}],cx=h.x+MID81+.5,cz=h.z+MID81+.5;P.x=cx+(${x});P.z=cz+(${z});P.y=h.y+1.02;P.vx=P.vy=P.vz=0;P.yaw=${yaw}*Math.PI/180;P.pitch=${pitch};return 1})()`);
    const door=(open,h=2)=>G(`(()=>{const h=VALE63.structures.filter(h=>h&&h.style82)[${h}];for(const p of props)if(p.tid==='door'&&islStructure81(p)===h){p.open105=${open};p.sw119=${open?1:0}}return 1})()`);
    const hour=t=>G(`(()=>{const l=HH.lisunaDays.live();if(l&&l.story&&l.story.prep16)l.story.prep16.tod=${t};tod=${t};return 1})()`);
    const mean=async(a,b,c,d)=>{const s=(await page.screenshot({type:'jpeg',quality:80,timeout:120000})).toString('base64');return page.evaluate(async([s,a,b,c,d])=>{const i=new Image();i.src='data:image/jpeg;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);const x=a*i.width|0,y=b*i.height|0,w=(c-a)*i.width|0,h=(d-b)*i.height|0,q=g.getImageData(x,y,w,h).data;let r=0,e=0,l=0;for(let n=0;n<q.length;n+=4){r+=q[n];e+=q[n+1];l+=q[n+2]}const N=q.length/4;return{l:(r+e+l)/3/N,warm:r/Math.max(1,l)}},[s,a,b,c,d])};
    await door(true);await put(.4,-2.6,180,-.12);await wait(300);await paint();await wait(300);await shot('1-to-the-door');
    let s=await J('(()=>{const h=CLOSET16.place().h,m=HH.rooms16.M.get(h);return{err:HH.rooms16.err,ok:m&&m.ok,n:m&&m.n,shell:m&&m.shell,took:m&&m.took,ms:HH.rooms16.ms,takes:HH.rooms16.takes(h),lit:m&&m.lit}})()');
    ok(!s.err&&s.ok&&s.takes,'the room is the new one: '+JSON.stringify(s));ok(s.shell<s.n*.5,'its shell is less than half of it, for whoever is far off');
    const grows=await J('(()=>{const h=CLOSET16.place().h,cx=h.x+MID81+.5,cz=h.z+MID81+.5;let n=0,k=0;for(let x=-3;x<=3;x++)for(let z=-3;z<=4;z++){if(Math.hypot(x,z)>4.2)continue;k++;if(HH.rooted16.foot("tuft820",cx+x,h.y+1,cz+z,1)!==false)n++}return[n,k]})()');ok(grows[0]===0,'no plant takes root on its floor: '+grows.join(' of '));
    const own=await J('(()=>{const h=CLOSET16.place().h,p=props.find(p=>p.tid==="door"&&islStructure81(p)===h);return{own:p._own16,parts:p.t.parts.length}})()');ok(own.own===1&&!own.parts,'the door is the wooden one, and the old one is not drawn with it');
    const day=await mean(.35,.62,.75,.95);await door(false);await paint();const shut=await mean(.35,.62,.75,.95);await shot('2-door-shut');ok(shut.l<day.l*.75,'shut the door and the floor goes dark: '+day.l.toFixed(0)+' to '+shut.l.toFixed(0));
    await put(.6,2.5,10,-.16);await door(true);await paint();await shot('3-across-the-hearth');await put(-.3,-1.1,40,-.42);await paint();await shot('4-wall-floor-and-bed');await put(-.6,6.6,0,-.05);await paint();await shot('5-in-from-outside');
    const kept=await J('tod');await door(false);await hour(.72);await put(.6,2.5,10,-.16);await paint();await hour(.72);await paint();const fire=await mean(.25,.45,.75,.9);await shot('6-night-by-the-fire');
    await G('(()=>{const h=CLOSET16.place().h;window.__h=props.find(p=>p.tid==="hearth"&&islStructure81(p)===h);window.__t=__h.t;__h.t=Object.assign({},__h.t,{emit:0});return 1})()');await wait(900);await hour(.72);await paint();await paint();const out=await mean(.25,.45,.75,.9);await shot('7-the-fire-out');await G('(()=>{__h.t=__t;return 1})()');
    ok(fire.l>out.l*1.8&&fire.warm>1.3,'at night the hearth is the light, and it is warm: '+fire.l.toFixed(0)+' lit, '+out.l.toFixed(0)+' out, red over blue '+fire.warm.toFixed(2));
    await hour(kept);await door(true);for(const[n,h]of[[8,1],[9,3]]){await put(.4,-2.6,180,-.1,h);await wait(300);await paint();await paint();await shot(n+'-another-house')}
    const pats=await J('VALE63.structures.filter(h=>h&&h.style82&&HH.rooms16.takes(h)).map(h=>(h.x*7+h.z*13)%97%3)');ok(new Set(pats).size>1,'the homes are not all painted alike: '+pats.join(', '));
    /* out through the door, on the stick */
    await G('CLOSET16.s.taught=1');await wait(700);   /* else her mother calls her to the pegs from there */
    await put(-.05,2.1,180,-.05);await door(false);await wait(200);const z0=await J('P.z');await page.evaluate(()=>__padAxis(1,-1));let z1=z0;for(let i=0;i<60&&z1<z0+3.2;i++){await wait(200);z1=await J('P.z')}await page.evaluate(()=>__padAxis(1,0));ok(z1>z0+3,'she walks out through it on the stick, and the door gives way: '+(z1-z0).toFixed(1)+' m');for(let i=0;i<40&&await J('(()=>{const h=CLOSET16.place().h,p=props.find(p=>p.tid==="door"&&islStructure81(p)===h);return p.sw119>.02})()');i++)await wait(200);ok(await J('(()=>{const h=CLOSET16.place().h,p=props.find(p=>p.tid==="door"&&islStructure81(p)===h);return p.open105===false&&p.sw119<.03})()'),'and it falls to behind her, as she found it');
    const drawn=async(x,z)=>{await put(x,z,0,-.05);await wait(300);await paint();return J('HH.rooms16.M.get(CLOSET16.place().h).drew')};const near=await drawn(0,7),far=await drawn(0,17);ok(far<near&&near>0,'from far off less of it is drawn: '+near+' points near, '+far+' far');
    ok(await J('HH.rooms16.err')===null,'nothing went wrong inside');
  },
  async cold(X){
    const{G,J,ok}=X;await X.go(0);
    const run=(top,skirt,cape,wet)=>J(`(()=>{const s=CLOTHES16.st;s.top='${top}';s.skirt='${skirt}';s.cape=${cape};const b=CLOSET16.felt();return b&&{warm:b.warm*(1-b.soak*${wet}),wind:b.wind,hot:b.hot}})()`);
    const a=await run('palm','short',0,0),b=await run('hide','short',0,0),c=await run('hide','old',1,0),d=await run('hide','old',1,1),e=await run('palm','short',0,1),f=await run('old','old',0,0);
    ok(a&&a.warm<b.warm&&b.warm<c.warm,'palm, hide, cape: warmer each time '+[a,b,c].map(v=>v&&v.warm.toFixed(1)));ok(d.warm<c.warm*.6&&e.warm<a.warm,'wet, they keep less of it '+[c,d,a,e].map(v=>v.warm.toFixed(1)));ok(c.wind<.6&&a.wind===1,'the cape stops the wind');ok(Math.abs(f.warm-8)<.01,'her old outfit is as warm as it always was: '+f.warm);
    /* and the body itself: the same forty seconds of the same cold wind, in each */
    const core=(top,skirt,cape,wet)=>J(`(()=>{const w=MORTAL16.weatherAt,B=FIRE16.PB,s=CLOTHES16.st,was=[s.top,s.skirt,s.cape,mode,P.hp,P.x,P.y,P.z],h=CLOSET16.place().h;MORTAL16.weatherAt=()=>({t:5,wind:.7,rain:0,sun:0});mode='survival';
      P.x=h.x+MID81+.5;P.z=h.z+MID81+10.5;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;s.top='${top}';s.skirt='${skirt}';s.cape=${cape};B.core=37;B.warmT=0;let c;
      try{for(let i=0;i<40;i++){B.wet=${wet};FIRE16.playerBody(1.02)}c=B.core}finally{MORTAL16.weatherAt=w;s.top=was[0];s.skirt=was[1];s.cape=was[2];mode=was[3];P.hp=was[4];P.x=was[5];P.y=was[6];P.z=was[7];B.core=37;B.wet=0}return c})()`);
    const n=[];for(const q of[['palm','short',0,0],['hide','short',0,0],['hide','old',1,0],['hide','old',1,1],['palm','short',0,1]])n.push(await core(...q));console.log('     her warmth after forty seconds: palm, hide, hide and cape, the same wet, palm wet:',n.map(v=>v.toFixed(2)).join('  '));
    ok(n[0]<37&&n[1]>n[0]&&n[2]>n[1],'the cold takes her slower in the hide, and slowest under the cape');ok(n[3]<n[2]&&n[4]<n[0],'and faster in all of it once it is wet');
  }
};
