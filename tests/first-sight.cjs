// The end of the birthday supper: Aulinai stands in an opening of the woods, Lisuna goes after her, and she never runs back past the supper (HH.islandNight.meeting, 055zzzb).
// Found 28 Dec 2026 by tests/aulinai-ravine.cjs on island 36366325: her way went thirteen metres into the woods and straight back again, through Lisuna.
//   On every island, from the supper table: she stands 6 to 13 m off where Lisuna can see her, her way goes on from there and never comes back to the table, it is one unbroken
//   walk to the strand, and it keeps clear of drops of four blocks wherever the way from the houses does (Jessie, 28 Dec: "it keeps taking me to the cliffs").
//   The same place and way come out when it is worked out a little in every picture (HH.islandNight.meetingSteps, 055zzzb ahead16).
// No browser: whole islands in plain Node (tests/node-island.cjs), about a minute. node tests/first-sight.cjs   (SEEDS=1,2,3 for your own, MORE=20 X=5 for random ones)
const assert=require('node:assert/strict'),t0=Date.now(),game=require('./node-island.cjs')({realTime:true});
let x=+process.env.X||31;const rand=()=>{x=(Math.imul(x,1103515245)+12345)>>>0;return (x>>>1)%1e9};
const seeds=(process.env.SEEDS||'905357006,36366325,469730988,932394385,683153793,385149162,549959343,83948794').split(',').map(Number).concat(Array.from({length:+process.env.MORE||0},rand));
const look=`(()=>{const s=HH.shore18.state(),site=s.aulinai||s.land,F=HH.firstStrand,cell=i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02});
  const from=LISUNA_HOME.mother()||LISUNA_HOME.entity()||s.route.at(-1),points=F.way(from,site).map(cell),start=points[0],beach=points.at(-1);
  /* where the supper is laid: clearing() in 055zzzk */
  let best=Infinity,c=start;for(let j=-7;j<=8;j++)for(let i=-8;i<=8;i++){const x=(start.x|0)+i,z=(start.z|0)+j,y=groundY(x,z)+1;if(!standOK(x,y,z)||y<SEA+2||Math.abs(y-start.y)>3)continue;let k=Math.hypot(i,j)+Math.abs(y-start.y)*2;if(k>=best)continue;
    for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)if(!standOK(x+u,y,z+v)||Math.abs(c117Gy(x+u+.5,z+v+.5)-y)>.28)k+=20;if(k<best){best=k;c={x:x+.5,y,z:z+.5}}}
  const seat={x:c.x,y:c.y,z:c.z+1.04},t=performance.now(),m=HH.islandNight.meeting(seat,beach,points),ms=performance.now()-t,d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),all=[...m.first,...m.second];
  /* the same a little in every picture, as the supper asks for it (29 Dec 2026: 46 ms in the picture she appears in) */let n=0,long=0,same=false;for(const g=HH.islandNight.meetingSteps(seat,beach,points);;n++){const a=performance.now(),q=g.next();long=Math.max(long,performance.now()-a);if(q.done){same=JSON.stringify(q.value)===JSON.stringify(m);break}}
  let back=99,gap=0;for(const q of m.second)back=Math.min(back,d(q,seat));for(let i=1;i<all.length;i++)gap=Math.max(gap,d(all[i],all[i-1]));
  /* the farthest she ever comes back towards the table once she has left it */let far=0,turn=0;for(const q of m.second){const r=d(q,seat);far=Math.max(far,r);turn=Math.max(turn,Math.min(far,25)-r)}
  const e=F.edges(),by=w=>w.filter(q=>d(q,seat)>18&&d(q,m.spot)>18&&e[(q.x|0)+(q.z|0)*SX]>=2).length;
  return {how:m.how,same,pieces:n,longest:+long.toFixed(1),off:+d(m.spot,seat).toFixed(1),sees:lawLOS(seat.x,seat.y+1.25,seat.z,m.spot.x,m.spot.y+1.15,m.spot.z),back:+back.toFixed(1),turn:+turn.toFixed(1),gap:+gap.toFixed(2),end:+d(all.at(-1),beach).toFixed(1),steps:all.length,cliffs:by(all),cliffsFromHome:by(points),ms:Math.round(ms)}})()`;
const bad=[];
for(const seed of seeds){
  game.story(seed);const s=game.json(process.env.CODE||look);
  const ok=s.same&&s.pieces>32&&s.off>=5&&s.off<=14&&s.sees&&s.back>=4&&s.gap<1.6&&s.end<4&&s.cliffs<=s.cliffsFromHome+3;if(!ok)bad.push(seed);
  console.log(ok?'PASS':'FAIL',seed,JSON.stringify(s),((Date.now()-t0)/1000|0)+' s');
}
assert.deepEqual(bad,[],'islands where she runs back past the supper, or along a cliff');assert.deepEqual(game.errors.filter(Boolean),[]);
console.log('PASS first sight on',seeds.length,'islands');
