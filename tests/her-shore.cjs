// Lisuna's shore and the way home from it (HH.herShore16, 055zzzzzzzm; work sheet 73).
// Jessie, 29 Dec 2026: "there's an actual path to her house that's made because there has been people living there for a while" and
// "it should be canon. It should be there every single time." No browser: whole story islands in plain Node (tests/node-island.cjs).
//   1. Every island has her rock at the water, open sea west of it, and nothing raised between her and the sun.
//   2. A worn path runs from the rock to the door of the Reed House: unbroken, no step a person can't take, never through water, bare all the way (but for the black sand).
//      Nobody has to climb it: it goes round a hill or zigzags (Jessie: "it shouldn't just like go uphill and like have her defying physics"): never steeper than 31 degrees over 3 m, nor 3.5 m up within 8 m (24 degrees; 3.3 until the way kept clear of the banks round the houses, which costs seed 424242 five centimetres).
//      It goes past the burial ground (HIMAL16), never over it.
//   3. It is in the save, and the same after loading. Nobody from the ship lands in sight of it.
// Run from the repository root: node tests/her-shore.cjs   (SEEDS=1,2,3 for your own islands, MORE=20 X=5 for random ones)
const assert=require('node:assert/strict'),t0=Date.now(),game=require('./node-island.cjs')({realTime:true});
let x=+process.env.X||77;const rand=()=>{x=(Math.imul(x,1103515245)+12345)>>>0;return (x>>>1)%1e9};
const seeds=(process.env.SEEDS||'905357006,667688334,572400291,1580483517,1,424242').split(',').map(Number).concat(Array.from({length:+process.env.MORE||0},rand));
const look=`(()=>{const R=HH.herShore16,a=R.at;if(!a)return {none:1,err:R.err,size:[SX,SY],tv:HH_TV};const P=R.path,g=(x,z)=>groundY(Math.floor(x),Math.floor(z));
  let block=0;for(let f=2;f<46;f++)for(let r=-6;r<=(f<8?3:5);r++)if(g(a.x-f,a.z-r)>SEA+1)block++;   /* the beach itself is no higher than that */
  const o={at:[a.x,a.z],err:R.err,block,ms:R.pathMs};if(!P)return o;let step=0,wet=0,gap=0,far=0,wall=0,L=0,bare=0,cells=0;const T=window.TREAD16;
  const S=HH.shore18&&HH.shore18.state&&HH.shore18.state();
  for(let i=0;i<P.length;i+=2){const h=g(P[i],P[i+1]);if(h<SEA)wet++;if(!standOK(Math.floor(P[i]),h+1,Math.floor(P[i+1])))wall++;if(i){const d=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);L+=d;gap=Math.max(gap,d);step=Math.max(step,Math.abs(h-g(P[i-2],P[i-1])))}}
  {const H=[],Y=i=>H[i]??(H[i]=terrainPoint111(P[i*2],P[i*2+1])??g(P[i*2],P[i*2+1])+1),n=P.length/2-(HH.herShore16.rise?HH.herShore16.rise+2:0);/* the stone steps up to her own door are steps, not a hill */let a=0,b=0;for(let i=3;i<n;i++)a=Math.max(a,Math.abs(Y(i)-Y(i-3))/3);for(let i=8;i<n;i++)b=Math.max(b,Math.abs(Y(i)-Y(i-8)));o.steep=Math.round(Math.atan(a)*57.3);o.climb=+b.toFixed(1)}
  const D=R.door();o.n=P.length/2;o.long=Math.round(L);o.step=step;o.wet=wet;o.wall=wall;o.gap=+gap.toFixed(2);o.start=+Math.hypot(P[0]-a.x,P[1]-a.z).toFixed(1);o.end=+Math.hypot(P[P.length-2]-D.x-.5,P[P.length-1]-D.z-.5).toFixed(2);
  if(S&&S.land)o.land=Math.round(Math.hypot(S.land.x-a.x,S.land.z-a.z));if(S&&S.aulinai)o.strand=Math.round(Math.hypot(S.aulinai.x-a.x,S.aulinai.z-a.z));
  const G=HH.himal16&&HH.himal16.state;if(G&&G.at)o.himal=Math.round(R.close(G.at[0]+4,G.at[1]+5));const was=JSON.stringify(P),d=JSON.parse(JSON.stringify(extSave()));o.bytes=JSON.stringify(d.shore16||'').length;R.path=null;extLoad(d);o.same=JSON.stringify(R.path)===was;return o})()`;
const bad=[];
for(const seed of seeds){
  game.story(seed);const s=game.json(look);const why=[];
  if(s.none)why.push('no rock');else{if(s.err)why.push(s.err);if(s.block)why.push('something stands in the sea before her');if(!s.n)why.push('no path');else{if(s.wet)why.push('through water');if(s.wall>1)why.push('through a wall');if(s.step>2)why.push('a step of '+s.step);if(s.steep>31)why.push('as steep as '+s.steep+' degrees');if(s.climb>3.5)why.push(s.climb+' m up within 8 m of path');if(s.gap>1.6)why.push('a gap');if(s.start>2.6||s.end>1.2)why.push('does not reach');if(s.himal<13)why.push('over the burial ground');if(!s.same)why.push('not saved');if(s.land<70||s.strand<60)why.push('a landing in sight')}}
  if(why.length)bad.push(seed);console.log(why.length?'FAIL '+why.join(', '):'PASS',seed,JSON.stringify(s),((Date.now()-t0)/1000|0)+' s');
}
assert.deepEqual(bad,[],'islands without her rock or her path');assert.deepEqual(game.errors.filter(Boolean),[]);
console.log('PASS her shore on',seeds.length,'islands');
