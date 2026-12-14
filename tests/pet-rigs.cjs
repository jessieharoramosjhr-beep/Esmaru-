/* Asset integrity only; gameplay input is covered by the Xbox integration test. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
for(const name of ['cheto','sofia','lolo']){
 const root=path.join(__dirname,'../game/characters',name),meta=JSON.parse(fs.readFileSync(path.join(root,'model.json'),'utf8')),bytes=fs.readFileSync(path.join(root,'mesh.bin'));assert.equal(bytes.length,meta.vertices*64);assert.ok(meta.triangles<=30000);assert.equal(meta.origins.length,37);assert.equal(meta.parents.length,37);
 for(let i=0;i<37;i++){assert.ok(meta.parents[i]<i);assert.ok(meta.origins[i].every(Number.isFinite));}
 for(let p=0;p<bytes.length;p+=64){const row=Array.from({length:16},(_,i)=>bytes.readFloatLE(p+i*4));assert.ok(row.every(Number.isFinite));assert.ok(row.slice(8,12).every(j=>Number.isInteger(j)&&j>=0&&j<37));assert.ok(row.slice(12,16).every(w=>w>=0));assert.ok(Math.abs(row.slice(12,16).reduce((a,b)=>a+b)-1)<.00001);}
 const glb=fs.readFileSync(path.join(__dirname,'../source/characters',name,name[0].toUpperCase()+name.slice(1)+'_Rigged.glb')),json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());assert.equal(json.skins[0].joints.length,37);console.log('PASS',name,meta.triangles,'triangles, finite normalized skin weights, reusable 37-joint GLB');
}
