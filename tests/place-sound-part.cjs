/* The part of tests/place-sound.cjs, run by tests/closet.cjs. */
const fs=require('node:fs'),path=require('node:path');
module.exports=async function place(X){
  const{G,J,wait,paint,ok,page}=X,OUT=path.resolve(process.env.OUT||'qa/place-sound');
  await G(`(()=>{S.music=false;const h=CLOSET16.place().h,cx=h.x+MID81+.5,cz=h.z+MID81+.5,d=props.find(p=>p.tid==='door'&&islStructure81(p)===h);CLOSET16.s.taught=1;
    window.PS={h,d,put(x,z){P.x=cx+x;P.z=cz+z;P.y=(z>5?groundY(Math.floor(P.x),Math.floor(P.z)):h.y)+1.02;P.vx=P.vy=P.vz=0},door(o){d.open105=o;d.sw119=o?1:0}};
    /* a steady note put into the game the way every sound is, and how loud it comes out of the speakers */
    PS.note=(hz,mark)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=hz;g.gain.value=.05;if(mark)g[mark]=true;o.connect(g);g.connect(master);o.start();return{stop(){o.stop();o.disconnect();g.disconnect()}}};
    PS.an=AC.createAnalyser();PS.an.fftSize=16384;PS.an.smoothingTimeConstant=0;master.connect(PS.an);PS.buf=new Float32Array(16384);
    PS.loud=hz=>{PS.an.getFloatTimeDomainData(PS.buf);let a=0,b=0,w=0;const n=PS.buf.length;for(let i=0;i<n;i++){const q=.5-.5*Math.cos(6.28318*i/n),p=6.283185307*hz*i/AC.sampleRate;a+=PS.buf[i]*q*Math.cos(p);b+=PS.buf[i]*q*Math.sin(p);w+=q}return 20*Math.log10(2*Math.hypot(a,b)/w/.05+1e-9)};return 1})()`);
  const st=()=>J('(({kind,inside,enclosed,cells,rt,wet,out,hz,ms,err,near})=>({kind,inside,enclosed,cells,rt,wet,out,hz,ms,err,near}))(HH.placeSound16)'),at=async(x,z,door,ms=1500)=>{await G(`(PS.put(${x},${z}),PS.door(${door}),1)`);await wait(ms);return st()};
  await G('PS.low=PS.note(300,"outside16"),PS.high=PS.note(5000,"outside16"),1');const heard=async()=>[await J('PS.loud(300)'),await J('PS.loud(5000)')];
  /* the open */
  const open=await at(0,12,true),o=await heard();ok(open.kind==='open'&&open.wet===0&&open.out===1,'out of doors there is no room: '+JSON.stringify(open));await wait(2600);ok(await J('HH.placeSound16.graph().live')===false,'and no reverb is running');
  /* the doorway, the back of the room, and the door shut */
  await at(0,4,true);const d=await heard(),room=await at(0,-1.6,true),b=await heard(),bed=await at(0,-2.4,true);const shutS=await at(0,-1.6,false),s=await heard();
  ok(room.kind==='room'&&room.cells>20&&room.cells<60&&room.rt>.25&&room.rt<.8&&room.wet>.1,'in the house there is a small, short room: '+JSON.stringify(room));
  ok(bed.kind==='room'&&bed.near<9&&Math.abs(bed.out-room.out)<.1,'up on the bed the door is still there: '+JSON.stringify([bed.near,bed.out,room.out]));
  const f=a=>a.map(v=>v.toFixed(1)).join(' / ');console.log('     a sound from outside, low / high, dB: open',f(o),' doorway',f(d),' back, door open',f(b),' back, door shut',f(s));
  ok(o[0]>d[0]&&d[0]>b[0]+4&&b[0]>s[0]+3,'the farther in, the less of the island; the door shuts more of it out');ok(o[0]-s[0]<26,'but it never goes silent');ok(b[1]-b[0]<d[1]-d[0]+1&&s[1]-s[0]<b[1]-b[0]-8,'and what comes through a shut door is dull');
  /* who is in here and who is not */
  ok(await J('(()=>{const h=PS.h,A=HH.placeSound16,x=h.x+4.5,z=h.z+4.5;return[A.cut(x+1,h.y+2,z),A.cut(x+7,h.y+2,z),A.cut(x,h.y+2,z+8)]})()').then(r=>r.join()==='false,true,true'),'somebody by the hearth is in the room, somebody behind the wall is not');
  const e=await J("(()=>{const e=HearthSoundtrack.engines.island;e.play('goat',{gain:1,distance:9,outside:HH.placeSound16.cut(PS.h.x+14,PS.h.y+2,PS.h.z)},{cooldown:0,entityCue:true});return{p:e.status.place,h:e.status.history.at(-1)}})()");ok(e.h&&e.h.outside===true&&e.p.outGain<.3&&!e.p.cave,'a goat out there comes in by the same door: '+JSON.stringify(e.p));
  /* music does not go into the room; her own steps do */
  const sent=()=>J('[HH.placeSound16.sent,HH.placeSound16.dried,HH.placeSound16.past]');const n0=await sent();await G('PS.note(700,"dry16").stop(),PS.note(700).stop(),1');const n1=await sent();ok(n1[0]===n0[0]+1&&n1[1]===n0[1]+1,'music goes past it, a sound in the room goes into it');
  await G('PS.low.stop(),PS.high.stop(),1');
  /* out on the stick, through a shut door */
  await at(-.05,1.7,false);await G('PS.d.open105=false,P.yaw=Math.PI,P.pitch=-.05,1');
  await G(`(()=>{const n=AC.createScriptProcessor(4096,1,1);PS.rec=[];PS.mark=[];PS.rate=AC.sampleRate;n.onaudioprocess=e=>{PS.rec.push(e.inputBuffer.getChannelData(0).slice());PS.mark.push([P.z-PS.h.z-4.5,HH.placeSound16.out,HH.placeSound16.wet])};master.connect(n);n.connect(AC.destination);PS.node=n;return 1})()`);
  const say=process.env.CLIP?await page.evaluate(async()=>{const b=await(await fetch('audio/voice/lisuna/lisuna_mock_tooslow_01.mp3')).arrayBuffer().catch(()=>null);if(!b)return 0;window.__say=await __fix111.ev('AC').decodeAudioData(b).catch(()=>null);return __say?1:0}):0,speak=()=>say&&G('(()=>{const s=AC.createBufferSource();s.buffer=window.__say;s.connect(master);s.start();return 1})()');
  await speak();await wait(process.env.CLIP?3500:900);const z0=await J('P.z');await page.evaluate(()=>__padAxis(1,-1));let z=z0;for(let i=0;i<90&&z<z0+9;i++){await wait(150);z=await J('P.z')}await page.evaluate(()=>__padAxis(1,0));await speak();await wait(process.env.CLIP?4500:1500);
  const end=await st(),m=await J('PS.mark');ok(z>z0+4&&end.kind==='open'&&end.out===1&&end.wet===0,'she walks out on the stick and the island comes back whole: '+(z-z0).toFixed(1)+' m');
  let jump=0;for(let i=1;i<m.length;i++)jump=Math.max(jump,Math.abs(m[i][1]-m[i-1][1]));ok(Math.min(...m.map(q=>q[1]))<.3&&jump<.75,'it opens as she comes to the door, not at one blow: biggest step '+jump.toFixed(2));
  const r=await page.evaluate(()=>{const S=__fix111.ev('PS');S.node.disconnect();const n=S.rec.length,k=document.createElement('canvas');k.width=1200;k.height=460;const g=k.getContext('2d');g.fillStyle='#14191b';g.fillRect(0,0,1200,460);const x=i=>50+i*1120/n,db=b=>{let e=0;for(const v of b)e+=v*v;return 10*Math.log10(e/b.length+1e-9)};
    g.fillStyle='#6fa3ad';S.rec.forEach((b,i)=>{const h=Math.max(1,(db(b)+75)*4.6);g.fillRect(x(i),330-h,Math.max(1,1120/n-1),h)});const line=(j,c,s)=>{g.strokeStyle=c;g.lineWidth=3;g.beginPath();S.mark.forEach((m,i)=>{const y=430-Math.min(1,m[j]*s)*80;i?g.lineTo(x(i),y):g.moveTo(x(i),y)});g.stroke()};line(1,'#e5bc79',1);line(2,'#d0674a',3);
    g.font='17px sans-serif';g.fillStyle='#fff';g.fillText('What comes out of the speakers as she walks from the hearth out through the door',50,28);g.fillStyle='#e5bc79';g.fillText('how much of the outside comes in',50,452);g.fillStyle='#d0674a';g.fillText('how much room there is',360,452);const all=new Int16Array(n*4096);S.rec.forEach((b,i)=>b.forEach((v,q)=>{all[i*4096+q]=Math.max(-1,Math.min(1,v))*32767}));let s='';const u=new Uint8Array(all.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return{png:k.toDataURL().split(',')[1],pcm:btoa(s),rate:S.rate}});
  fs.writeFileSync(path.join(OUT,'walk-out.png'),Buffer.from(r.png,'base64'));if(process.env.CLIP){const p=Buffer.from(r.pcm,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+p.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(r.rate,24);h.writeUInt32LE(r.rate*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(p.length,40);fs.writeFileSync(process.env.CLIP,Buffer.concat([h,p]))}
  // The same weather that moves the trees and the air at her hem must both reach the live mixer.
  const wind=await J(`(()=>{
    const e=HearthSoundtrack.engines.island, current=e.status.amb;
    const live=[current.wind,current.windTrees].find(a=>a?.target>0);
    const sample=q=>{
      e.update({enabled:true,nature:true,worldGain:1,daylight:1,hour:12,night106:0,inside:false,
        site:null,zone:'wild',shore:true,forest:false,hush:0,rain:0,underwater:false,overhead:false,
        cave:false,windStrength:.18,localSpeed:0,...q});
      const a=e.status.amb;
      return {open:a.wind?.target||0,trees:a.windTrees?.target||0,door:a.windDoor?.target||0,
        count:Object.values(a).filter(v=>v.target>0).length};
    };
    return {live,calm:sample({}),trees:sample({windStrength:.85,forest:true}),cloth:sample({localSpeed:4}),
      cave:sample({inside:true,cave:true,rain:1}),submerged:sample({underwater:true}),off:sample({nature:false})};
  })()`);
  ok(wind.live?.playing&&wind.live.state==='ready','wind decoded and playing outside after the walk');
  ok(wind.cloth.open>wind.calm.open+.24&&wind.trees.trees>wind.calm.open+.3&&!wind.trees.open&&wind.cloth.count<=4,
    'dry gusts rise above calm on shore and in trees within the bed budget '+JSON.stringify(wind));
  ok(!wind.cave.door&&!wind.cave.open&&!wind.cave.trees&&!wind.submerged.count&&!wind.off.count,'no outdoor wind or door draught in a cave, underwater or with nature muted');
  /* houses the player builds, set up in the air over her clearing: seven by seven, three high */
  const built=(b,roof)=>J(`(()=>{const h=PS.h,x0=h.x+20>SX-12?h.x-20:h.x+20,z0=h.z,y=h.y+24,B0=BID['${b}'],A=HH.placeSound16,put=[];for(let x=0;x<9;x++)for(let z=0;z<9;z++){const w=!x||!z||x===8||z===8;put.push([x0+x,y,z0+z]);if(${roof})put.push([x0+x,y+4,z0+z]);if(w)for(let k=1;k<4;k++)if(!(x===4&&z===8&&k<3))put.push([x0+x,y+k,z0+z])}for(const q of put)world[IDX(...q)]=B0;A.scan(x0+4.5,y+2.5,z0+3.5);const r={kind:A.kind,cells:A.cells,rt:+A.rt.toFixed(2),enclosed:+A.enclosed.toFixed(2)};for(const q of put)world[IDX(...q)]=0;return r})()`);
  const wood=await built('planks',true),stone=await built('stone_brick',true),yard=await built('stone_brick',false);ok(wood.kind==='room'&&wood.cells>=49&&wood.cells<52&&stone.rt>wood.rt*1.1,'a plank house is a room, a stone one rings longer: '+JSON.stringify([wood,stone]));ok(yard.kind==='open','four walls without a roof are still the open');
  const under=await J('(()=>{const A=HH.placeSound16;let n=0,bad=0;for(const t of treeCanopies){if(n>=40)break;const x=t.x+1.2,z=t.z;if(Math.hypot(x-PS.h.x,z-PS.h.z)<14)continue;n++;A.scan(x,groundY(Math.floor(x),Math.floor(z))+2.5,z);if(A.kind==="room")bad++}return[n,bad]})()');ok(under[0]>5&&under[1]===0,'under the trees there is no room: '+under[0]+' trees');
  const cost=await st();ok(!cost.err&&room.ms<.5,'one look in a room takes '+room.ms.toFixed(3)+' ms; no errors'+(cost.err||''));
};
