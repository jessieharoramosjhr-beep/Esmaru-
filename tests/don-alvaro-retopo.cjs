/* Unit test of the isolated fitting pass; not an in-game renderer test. */
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const P=[],N=[],gc=[],hv=[],idx=[];
function tube(group, cx, lo, hi, rx, rz, seam=false) {
  const start=P.length/3, rows=24, ring=16;
  for(let j=0;j<rows;j++) for(let k=0;k<ring;k++) {
    const a=k*2*Math.PI/ring;
    P.push(cx+rx*Math.cos(a),lo+(hi-lo)*j/(rows-1),rz*Math.sin(a));
    N.push(Math.cos(a),0,Math.sin(a));gc.push(group);hv.push(seam&&j===rows-1?k:-1);
  }
  for(let j=0;j<rows-1;j++) for(let k=0;k<ring;k++) {
    const a=start+j*ring+k,b=start+j*ring+(k+1)%ring,c=a+ring,d=b+ring;
    idx.push(a,c,b,b,c,d);
  }
}
tube(0,0,0,4,1,.65,true);tube(4,1.4,.1,4,.2,.2);tube(4,-1.4,.1,4,.2,.2);
const S={P:new Float32Array(P),N:new Float32Array(N),J:{hpL:[.4,0,0],shL:[1.4,4,0],elL:[1.4,2,0],wrL:[1.4,.1,0],shR:[-1.4,4,0],elR:[-1.4,2,0],wrR:[-1.4,.1,0]}};
const dn={uid:23,frame:1,skinRGB:[.66,.50,.36],hair:{style:'short',col:0}};
const FAM={castId112:'pc.founder',dna:dn},HH={};
const context={HH,FAM,MB:{n:gc.length,gc,hv,idx,R:{b0:[0,idx.length]}},mhbShape:()=>S};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../source/main/055zs-don-alvaro-retopo.js'),'utf8'),context);
const fitted=context.mhbShape(dn,23);assert.notEqual(fitted,S);assert.equal(fitted.P.length,S.P.length);assert.equal(fitted.J,S.J);assert.equal(context.mhbShape(dn,23),fitted);
assert(fitted.P.every(Number.isFinite));assert(fitted.N.every(Number.isFinite));assert(fitted.P.some((v,i)=>v!==S.P[i]));
for(let i=0;i<hv.length;i++) if(hv[i]>=0) for(let j=0;j<3;j++){assert.equal(fitted.P[i*3+j],S.P[i*3+j]);assert.equal(fitted.N[i*3+j],S.N[i*3+j]);}
for(let i=1;i<P.length;i+=3) assert.equal(fitted.P[i],S.P[i]);
assert.equal(context.mhbShape({uid:24,frame:1},23),S);assert.equal(context.mhbShape(dn,17),S);assert.equal(context.mhbShape({...dn,casMade:true},23),S);FAM.castId112=null;assert.equal(context.mhbShape(dn,23),S);assert.equal(HH.donAlvaroMeshy.status().error,null);
assert.deepEqual(dn.skinRGB,[.66,.50,.36]);assert.equal(dn.hair.col,0);
console.log('PASS isolated founder fit: finite output, cache, seam, rig joints, DNA and non-founder fallback');
