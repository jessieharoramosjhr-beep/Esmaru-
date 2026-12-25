const W = process.env.WT || require('node:path').resolve(__dirname, '../../..');
const G = require('./game.cjs')(W+'/game/hollow-hearth.js', { quiet: true, dir: W+'/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
for (const s of [3,5,1,2]) { G.ev(`CHARLAB.set({hud:false,state:"idle-neutral",view:"front",subject:${s}})`); for (let i=0;i<8;i++){G.clock.step(16.7);G.ev('CHARLAB.capture()')}
 const d = G.ev(`(()=>{const p=CHARLAB.people[${s}],D=window.__Dof.get(Number(p.dn.uid)),k=window.__keep.get(D);return {O:rig97Origins(D).map(x=>x&&[...x]),v:k.v,n:k.n,H:D.H,leg:D.legLen,torso:D.torso}})()`);
 const K=d.H/1.75, rows={}; for (let i=0;i<d.n;i++){const q=i*16,b=Math.floor(d.v[q+9]+.02); if(![2,13,14,15].includes(b))continue; const O=d.O[b],x=d.v[q]+O[0],y=d.v[q+1]+O[1],z=d.v[q+2]+O[2],k=Math.floor((d.H-y)/K/.03);const r=rows[k]||(rows[k]=[9,-9,0,0]); if(Math.abs(x)<.03){r[0]=Math.min(r[0],z);r[1]=Math.max(r[1],z);} r[2]=Math.max(r[2],Math.abs(x));r[3]++;}
 console.log('subject',s,'H',d.H.toFixed(3),'K',K.toFixed(3),'head',d.O[2].map(x=>x.toFixed(3)).join(' '),'neck',d.O[13].map(x=>x.toFixed(3)).join(' '),d.O[14].map(x=>x.toFixed(3)).join(' '),'jaw',d.O[15].map(x=>x.toFixed(3)).join(' '),'S',d.O[3].map(x=>x.toFixed(3)).join(' '));
 console.log(Object.keys(rows).map(Number).sort((a,b)=>a-b).filter(k=>k>-3&&k<14).map(k=>`${(k*.03).toFixed(2)}: z ${rows[k][0].toFixed(2)}..${rows[k][1].toFixed(2)} w ${rows[k][2].toFixed(2)}`).join(' | ')); }
