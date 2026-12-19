// Rebuild the base of an old round house above a falling hillside. The
// terrain metadata alone can still claim the old plateau height.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('source/main/012-v82-the-look-pass-owner-2-november.js','utf8');
const SX=32,SZ=32,IDX=(x,y,z)=>x+z*SX+y*SX*SZ;
const world=new Uint8Array(SX*SZ*35),get=(x,y,z)=>world[IDX(x,y,z)];
const ctx={SX,SZ,IDX,get,AIR:0,WATER:4,STONE:1,DIRT:2,GRASS:3,BID:{cpath:5},MID81:4,
  NATB:new Set([1,2,3]),pcell:new Set(),GRD:{h:new Map()},roadT:new Uint8Array(SX*SZ),
  terrainHeights:new Uint8Array(SX*SZ),setBlock:(x,y,z,b)=>world[IDX(x,y,z)]=b,markBox(){}};
vm.runInNewContext(src.slice(src.indexOf('function seatVale16'),src.indexOf("HH.on('extLoad:after'",src.indexOf('function seatVale16'))),ctx);
const house={x:12,z:12,y:21,style82:'round'};
for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){
  const top=21-Math.max(0,z-14);ctx.terrainHeights[x+z*SX]=top;
  for(let y=0;y<=top;y++)ctx.setBlock(x,y,z,1);
}
ctx.setBlock(16,21,19,5);ctx.terrainHeights[16+19*SX]=21;
ctx.setBlock(16,25,19,8);
assert.equal(ctx.seatVale16({...house,removed:true}),0);
assert.ok(ctx.seatVale16(house)>0);
assert.equal(ctx.seatVale16(house),0);
assert.equal(get(16,25,19),8);
assert.equal(get(16,21,19),5);
for(let z=16;z<=24;z++)for(let y=10;y<=21;y++)assert.ok(get(16,y,z),'gap at '+[y,z]);
assert.equal(ctx.terrainHeights[16+25*SX],20);
assert.equal(ctx.terrainHeights[16+26*SX],19);
assert.equal(get(16,21,28),0);
console.log('PASS hillside base, preserved path and roof, step heights, removed home and repeat load');
