// node tests/air-arms.cjs: the jump layer (055x) only throws the arms up for a real jump or a real drop.
// Jessie, 22 Dec: Lisuna's arms "always are stuck in the T pose". Running over rough ground, a foot losing contact for a
// moment used to raise both arms above the shoulders (the leap pose). Checks the arms through jc124Air directly, and
// that the player's flight sample and the leg buffers are pooled (no allocation per frame).
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={Math,console,HH:{on(){}},QA102:false,window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../source/main/055x-jump-and-crouch.js'),'utf8')+'\n;this.jc124Air=jc124Air;this.AIR16=AIR16;',ctx);
const D={legLen:.82};
const run=()=>({la:.5,ra:-.2,lf:1.1,rf:1.2,lz:-.1,rz:.1,T1:[-.19,0,0],H1:[.12,0,0],P0:[.82,0,0,0],sw:.4,kl:-.6,kr:-.2,legs:null});
// A stumble at running speed (3.4 m/s), 0.1 s into the lost contact, nearly level (vy -0.5): the running arms stay.
let A=run();ctx.jc124Air(A,D,{vy:-.5,hv:3.4,ta:.1,leadL:true,hop:false},false);
assert.ok(Math.abs(A.la-.5)<1e-9&&Math.abs(A.lz+.1)<1e-9&&Math.abs(A.rz-.1)<1e-9,'a stumble keeps the running arms: '+JSON.stringify([A.la,A.lz,A.rz]));
assert.ok(A.legs&&A.legs.length===4,'the legs still take the air pose');
// The same stumble that turns into a real drop (0.6 s, falling at 4 m/s): arms out for balance, but never the leap's.
A=run();ctx.jc124Air(A,D,{vy:-4,hv:3.4,ta:.6,leadL:true,hop:false},false);
assert.ok(A.lz<-.25&&A.la<1.1,'a real drop spreads the arms for balance, below the shoulders: '+JSON.stringify([A.la,A.lz]));
// A jump the player made at running speed: Jessie's leap, arms thrown up and out.
A=run();ctx.jc124Air(A,D,{vy:.5,hv:4.6,ta:.2,leadL:true,hop:true},false);
assert.ok(A.la>1.5&&A.lz<-.5,'a real leap throws the arms up: '+JSON.stringify([A.la,A.lz]));
// The character lab passes no hop flag: it is a jump.
A=run();ctx.jc124Air(A,D,{vy:.5,hv:5,ta:.2,leadL:true},false);assert.ok(A.la>1.5);
// Pooled: the legs alternate between two buffers, and the flight sample is one object.
const a=run(),b=run();ctx.jc124Air(a,D,{vy:0,hv:1,ta:.2,hop:true},false);ctx.jc124Air(b,D,{vy:0,hv:1,ta:.2,hop:true},false);
assert.ok(a.legs!==b.legs&&ctx.AIR16.legs.includes(a.legs)&&ctx.AIR16.legs.includes(b.legs));
const src=fs.readFileSync(path.join(__dirname,'../source/main/055x-jump-and-crouch.js'),'utf8');
assert.ok(!src.includes('{ vy: P.vy || 0, hv: J.hv')&&src.includes('jc124Air(A, D, S16, !free)'),'the player passes the pooled sample, not a new object');
console.log('PASS a stumble keeps the running arms; a real drop spreads them; a real leap throws them up; pooled');
