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

// An old save can have a shallow intact lid and daylight under it. A check of
// just y and y-1 would have passed this case before the foundation repair.
for(let y=13;y<20;y++)ctx.setBlock(16,y,20,0);
ctx.setBlock(16,20,20,2);ctx.setBlock(16,21,20,3);
assert.ok(ctx.seatVale16(house)>0);
for(let y=13;y<=21;y++)assert.notEqual(get(16,y,20),0);

// Probe the actual triangles along the edge, not just collision cells. The
// open 1-radian sector is where the door and baskets stand.
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
vm.runInNewContext(slice('const mix82 =','function sink82(')+slice('function lump82(','function tube82(')
  +slice('const BASALT82 =','const IB82 =')
  +slice('function valeBank16(','function islMesh82('),ctx);
ctx.inB=(x,y,z)=>x>=0&&z>=0&&x<SX&&z<SZ&&y>0&&y<35;
vm.runInNewContext(slice('function valeSteps16(','/* The blocks under'),ctx);
ctx.hash81=(a,b,c)=>((Math.imul(a*73856093^b*19349663^c*83492791,2654435761)>>>0)%10000)/10000;
const cx=16.5,cz=16.5,g=house.y,edge=6.98;
const grid=Array.from({length:49},(_,k)=>{
  const a=.5+k/48*(6.2832-1);
  return [[cx+Math.sin(a)*edge,g+1.02,cz+Math.cos(a)*edge]];
});
const verts=[];
ctx.terrainPoint111=(x,z)=>Math.min(22,25.35-z*.45+x*.11);
ctx.valeBank16({v(x,y,z,nx,ny,nz,c){
  assert.ok([x,y,z,nx,ny,nz,...c].every(Number.isFinite));
  verts.push([x,y,z]);
}},house,grid,3);
assert.ok(verts.length%3===0&&verts.length<16000);
for(let ray=0;ray<360;ray++){
  const a=(ray+.5)*Math.PI/180,dx=Math.sin(a),dz=Math.cos(a);
  const floor=ctx.terrainPoint111(cx+dx*7.3,cz+dz*7.3);
  for(let h=floor;h<g+.96;h+=.24){
    let hit=false;
    for(let i=0;i<verts.length&&!hit;i+=3){
      // Intersect in the radial plane. A barycentric hit on this section
      // must be outside the supporting wall and in front of the room.
      const A=verts[i],B=verts[i+1],C=verts[i+2];
      const cross=p=>(p[0]-cx)*dz-(p[2]-cz)*dx;
      const u=cross(A),v=cross(B),w=cross(C);
      if(u*v>0&&u*w>0)continue;
      const det=(B[1]-C[1])*(u-w)+(w-v)*(A[1]-C[1]);
      if(Math.abs(det)<1e-8)continue;
      const j=(-(B[1]-C[1])*w+(w-v)*(h-C[1]))/det;
      const k=(-(C[1]-A[1])*w+(u-w)*(h-C[1]))/det;
      if(j<0||k<0||j+k>1)continue;
      const r=p=>(p[0]-cx)*dx+(p[2]-cz)*dz;
      hit=r(A)*j+r(B)*k+r(C)*(1-j-k)>6.8;
    }
    assert.ok(hit,'daylight below bank at '+[ray,h]);
  }
}
console.log('PASS old hollow terrace and downhill ray tests around the entire visible rim');

// Recover the stair mask and verify one worn top at actual foot height for
// every cell, including the outer edge of the landing. Old paths stay solid.
const steps=[];
for(let d=8;d<=10;d++)for(let x=15;x<=17;x++){
  const y=g+8-d,z=16+d;
  ctx.setBlock(x,y,z,5);
  steps.push([x,y,z]);
}
function mask(h){
  const selected=[];
  ctx.valeSteps16(h,(x,y,z)=>selected.push([x,y,z]));
  return selected;
}
assert.deepEqual(mask(house),steps);
assert.deepEqual(mask({...house,removed:true}),[]);
const stone=[];
ctx.valeBank16({v(x,y,z,nx,ny,nz){stone.push([x,y,z,ny])}},house,grid,3);
const added=stone.slice(verts.length);
assert.ok(added.length<4900);
console.log('vertices in downhill fixture',{base:verts.length,stairs:added.length});
for(const [x,y,z] of steps){
  assert.ok(added.some(([a,b,c,n])=>a>=x&&a<x+1&&c>=z&&c<z+1&&n>.99&&Math.abs(b-y-1)<.03));
  assert.equal(get(x,y,z),5);
  assert.equal(get(x,y+1,z),0);
}
ctx.pcell.add(IDX(...steps[0]));ctx.setBlock(...steps[1],8);
assert.deepEqual(mask(house),steps.slice(2));
// The shell has a two-cell high door. A missing low stone must leave the
// lintel and remaining courses in place. Check both faces of the opening.
const wall=[];
ctx.valeWall16({v(x,y,z,nx,ny,nz){wall.push([x,y,z,nx,nz])}},cx,g,cz,4.75,
  (a,y)=>!(Math.cos(a)<-.98&&y<g+2));
assert.equal(wall.length,(64*3-8-4)*6);
for(const [x,y,z,nx,nz] of wall){
  assert.ok((x-cx)*nx+(z-cz)*nz>4.6);
  if(nz>.99||nz<-.99)assert.ok(y>=g+(nz>0?2.98:1.98));
}
console.log('PASS terrain-backed treads, stair mask and damage, lintel, doorway and wall courses');
