// Task 75. Compare both paths byte for byte before timing the mission.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname,'../source/main',name),'utf8');
const plants = read('055zzzzz5-leaf-light.js'), rock = read('055zzzzzl-crags.js');
const plantCode = plants.slice(plants.indexOf('function leaf16Sort('),plants.indexOf('if (leaf16Progs()) { plants16()'));
const blurCode = rock.slice(rock.indexOf('  function blur('),rock.indexOf('  function rock(c, r)'));
const make = old => Function('oldMesh75',plantCode+blurCode+'\nreturn {sort:leaf16Sort,blur}')(old);
const old = make(true), next = make(false);
let seed = 74;
const random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const bytes = a => Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for (const count of [0,1,2,17,233,4317]) {
  const v = Array.from({length:count*27},()=>random()*2-1);
  for(let i=0;i<count;i++) v[27*i+8] = [0,1,2,3,.9995,2.9995,1.9995,3.9995][i%8];
  const a = {V:v.slice()}, b = {V:v.slice()}, x={}, y={};
  old.sort(x,a); next.sort(y,b);
  assert.equal(x.n0,y.n0);
  assert.deepEqual(bytes(new Float32Array(a.V)),bytes(b.V));
}
for (const n of [3,5,6,13,44,72]) for(const st of [1,3,44]) {
  const a=Float32Array.from({length:n*st*11},random), x=new Float32Array(a.length), y=x.slice();
  old.blur(a,x,n,st,a.length); next.blur(a,y,n,st,a.length);
  assert.deepEqual(bytes(x),bytes(y));
}
console.log('PASS 6 plant partitions including threshold values, 18 blur grids including edges');
if(process.env.BENCH) {
  const v = Array.from({length:27*12000},()=>random()*4);
  const a=Float32Array.from({length:44*44*72},random), b=new Float32Array(a.length);
  const measure=fn=>{
    const samples=[];
    for(let i=0;i<35;i++){
      const start=performance.now();fn();
      if(i>=5)samples.push(performance.now()-start);
    }
    return samples.sort((x,y)=>x-y)[15].toFixed(3);
  };
  for(const [name,impl] of Object.entries({old,next})) {
    const s={V:v.slice()}, m={};
    const sort=measure(()=>{s.V=v;impl.sort(m,s);if(!(s.V instanceof Float32Array))new Float32Array(s.V)});
    console.log(name,'ms median plant partition',sort,'x blur',measure(()=>impl.blur(a,b,44,1,a.length)));
  }
}
