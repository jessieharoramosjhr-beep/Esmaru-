// The story lens keeps out of plants as they are drawn now (055zzzzg, LENSPLANT16). A fake young palm mesh.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// a young palm as plant life draws it: a stem 0.15 m wide to 2 m, fronds from 1.1 to 3.2 m reaching 3 m out (mesh units)
const V=[];const put=(x,y,z)=>V.push(x,y,z,0,1,0,.2,.4,.2);
for(let y=0;y<=2;y+=.5)for(let a=0;a<6;a++)put(Math.cos(a)*.15,y,Math.sin(a)*.15);
for(let a=0;a<8;a++)for(let t=0;t<=1;t+=.25)put(Math.cos(a)*3*t,2-.9*t+1.2*t*(1-t),Math.sin(a)*3*t);
put(0,3.2,0);
let built=0;
const palm={kind:'palm',x:100,y:20,z:100,s:.94};
const ctx={Math,
  lisunaLensRoom:(x,y,z)=>8,                       // the old check: it saw only the stem of a grown palm
  lisunaPlants:()=>[palm],
  plFloraDress:f=>({mesh:'palmS2',sx:1,sy:1,sz:1}),
  IB82:{M:{palmS2:{}}},ib82Mesh:n=>{built++;const P=[];for(let i=0;i<V.length;i+=9)P.push(...V.slice(i,i+3).map(v=>Math.round(v*5000)));return{P:Int16Array.from(P),k:1/5000}},
  treeCanopies:[{x:120,y:19,z:120,_lk:'palmS2:1:1:1'},{x:140,y:19,z:140,_lk:'fall11:3:2:2'},{x:160,y:19,z:160,_lk:'gone'}]};
vm.runInNewContext(fs.readFileSync('source/main/055zzzzg-lens-drawn-plants.js','utf8')+';this.LENSPLANT16=LENSPLANT16;',ctx);
const room=(x,y,z)=>ctx.lisunaLensRoom(x,y,z);

assert.ok(room(102.78,21.96,100)<0,'a lens 2.78 m from a young palm at 1.96 m up is inside its fronds');
assert.ok(room(103.2,22.5,100)<0,'and still inside at 3.2 m when it is level with the frond tips (sway margin)');
assert.ok(room(104.5,21.96,100)>0,'4.5 m off it is clear');
assert.ok(room(100.5,20.5,100)<0,'by the stem, under the fronds, the stem counts');
assert.ok(room(100.9,20.5,100)>0,'the stem is thin: 0.9 m off it at knee height is clear');
assert.equal(room(102,24.5,100),8,'above the palm the old answer stands');
assert.ok(room(122.5,21.96,120)<0,'a plant-life tree drawn from the same mesh counts too (tr._lk)');
assert.equal(room(141,20.5,140),8,'a fallen trunk is left to the terrain test');
assert.equal(room(161,20.5,160),8,'a gone tree is skipped');
const n=built;room(102,21,100);room(103,21,100);
assert.equal(built,n,'the mesh is measured once');
ctx.LENSPLANT16.on=false;assert.equal(room(102.78,21.96,100),8,'switch off restores the old check');
console.log('PASS story lens keeps out of young plants as drawn: fronds at head height, thin stem, tree too, measured once');
