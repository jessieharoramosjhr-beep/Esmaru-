const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../source/main/054k-sea-caves-v1-12.js'),'utf8');
const env={SEA:10};
vm.runInNewContext(src.slice(src.indexOf('const scRows112'),src.indexOf('/* drawn after the island'))+';this.rows=scRows112',env);
const cave={mx:20,mz:30,dx:1,dz:0,gul:{k0:0,s:1}};
function foam(t,a){
 env.scRow112(cave,{th:t,L:8,front:8,A:.5},.2,a,0);
 const r=env.rows;
 assert.ok(r.every(Number.isFinite));assert.ok(Math.abs(r[8]-r[2]-.94)<.001);
 return r[3];
}
assert.ok(foam(0,8)>foam(0,5.65));
assert.ok(foam(1,5.65)>foam(1,8));
assert.ok(foam(6,5.65)<.03);
console.log('PASS return crest travels out, then drains, both banks aligned');
