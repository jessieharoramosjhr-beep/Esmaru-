// Run the real edge draw loop. Only hide decor in the speaker's sightline.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('source/main/031-narrative-v116.js','utf8');
const drawn = [];
const items = [
  ['eye', 1, 2.05, 0, 1], ['lens', 0, 1.7, .12, 1],
  ['foot', 1, 0, 0, 1], ['side', 1, 2.05, 1, 1],
  ['behind', 3, 2.05, 0, 1], ['above', 1, 3, 0, 1]
];
const ctx = {S:{quality:1}, bmOn:false, IN:{}, L116:{edges:true}, worldVer:1,
  EDGE116:{ver:1,cells:[{x:1,y:1,z:1,it:items}]}, CINE69:{scene:null},
  camEx:0,camEy:1.7,camEz:0,performance,frusSphere:()=>true,hash81:()=>0,
  ib82Add:name=>drawn.push(name)};
vm.runInNewContext(source.slice(source.indexOf('function edgeInShot116('), source.indexOf('/* ---------- 11. the mirror')),ctx);
const all = items.map(item=>item[0]);
function check(expected){
  drawn.length=0; ctx.l116EdgeDraw(); assert.deepEqual(drawn,expected);
}
check(all);
ctx.CINE69.scene={actor:{x:2,y:1,z:0},landingEye:1.7};
check(all.slice(2));
ctx.CINE69.scene.actor.z=-4;
check(all.filter(n=>n!=='lens'));
ctx.CINE69.scene=null;
check(all);
console.log('PASS rising bank, moving speaker, peripheral cover and restoration');
