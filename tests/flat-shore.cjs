// Aulinai always runs to a flat part of the shore, never to the cliffs (HH.firstStrand, 055zzza).
// Jessie, 28 Dec 2026: "in the mission where lisuna runs after aulinai, make sure that aulinai always runs to a more flat area of
// the shores it keeps taking me to the cliffs". No browser: whole islands in plain Node (tests/node-island.cjs).
//   1. On every island: a beach at the end of the run, open sea in front of it, and no drop or wall of four blocks beside the
//      last 58 steps, the stretch Lisuna runs.
//   2. A story saved before this, on a night when Aulinai hasn't run yet, gets the flat strand; one where she has keeps its own.
// About 45 s. Run from the repository root: node tests/flat-shore.cjs   (SEEDS=1,2,3 for your own islands, MORE=20 X=5 for random ones)
const assert=require('node:assert/strict'),t0=Date.now(),game=require('./node-island.cjs')({realTime:true});
let x=+process.env.X||77;const rand=()=>{x=(Math.imul(x,1103515245)+12345)>>>0;return (x>>>1)%1e9};
const seeds=(process.env.SEEDS||'905357006,36366325,469730988,932394385,683153793,385149162,794969097,83948794').split(',').map(Number).concat(Array.from({length:+process.env.MORE||0},rand));
const look=`(()=>{const s=HH.shore18.state(),a=s.aulinai;if(!a)return null;const F=HH.firstStrand,g=(x,z)=>Math.max(SEA,groundY(x,z));
  const run=F.way(LISUNA_HOME.mother()||LISUNA_HOME.entity()||s.route.at(-1),a)||[],last=run.slice(-58).map(i=>[i%SX,Math.floor(i/SX)%SZ]);
  let beside=0,drop=0,steps=0;last.forEach(([x,z],k)=>{let d=0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]])d=Math.max(d,Math.abs(g(x+u,z+v)-g(x,z)));if(d>=4)beside++;drop=Math.max(drop,d);if(k)steps=Math.max(steps,Math.abs(g(x,z)-g(...last[k-1])))});
  let low=0,n=0,hi=0;for(let dz=-8;dz<=8;dz++)for(let dx=-8;dx<=8;dx++)if(dx*dx+dz*dz<=64){const h=groundY(a.x+dx,a.z+dz);if(h<SEA)continue;n++;if(h<=SEA+4)low++;hi=Math.max(hi,h-SEA)}
  return {at:[a.x,a.z],up:a.y-SEA,run:run.length,beside,drop,steps,low:+(low/n).toFixed(2),hi,sea:!!a.sea,flat:a.flat,ms:F.last.ms}})()`;
const bad=[];let slow=0;
for(const seed of seeds){
  game.story(seed);const s=game.json(look);assert.ok(s,seed+': a strand');slow=Math.max(slow,s.ms);
  const ok=s.sea&&s.run>40&&s.beside<=2&&s.steps<=3&&s.low>=.45&&s.hi<=9&&s.up<=4;if(!ok)bad.push(seed);
  console.log(ok?'PASS':'FAIL',seed,JSON.stringify(s),((Date.now()-t0)/1000|0)+' s');
}
const old=`(()=>{const F=HH.firstStrand,s=HH.shore18.state(),wet=HH.shore18.oceanMap(),was={x:s.land.x|0,y:s.land.y|0,z:s.land.z|0,sea:[0,1],found:false,dna:{id:7}};
  const go=(lisuna,site)=>{const w={...s,lisuna,aulinai:{...was,...site}},r=F.again(w,wet);return [r,w.aulinai.flat||0,w.aulinai.dna?.id,w.aulinai.x===was.x&&w.aulinai.z===was.z]};
  return [go({pending:true}),go({pending:true,leg:'supperReply16'}),go({pending:true,leg:'crawl16'}),go({pending:false}),go({pending:true},{found:true}),go({pending:true},{flat:1})]})()`;
const [a,b,...rest]=game.json(old);
assert.deepEqual([a,b],[[true,1,7,false],[true,1,7,false]],'an old night gets the flat strand and the same Aulinai');
for(const r of rest)assert.ok(!r[0]&&r[3],'a strand she has already run to stays');
console.log('PASS old saves');
assert.deepEqual(bad,[],'islands where she still runs to the cliffs');assert.deepEqual(game.errors.filter(Boolean),[]);
console.log('PASS flat shore on',seeds.length,'islands, longest search',slow,'ms');
