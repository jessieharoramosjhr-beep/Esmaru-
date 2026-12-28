// How Lisuna runs (HH.effort16, 055zzzzzzz7): the ground, the hill, the wind and her breath are in it.
// Jessie, 28 Dec 2026: "there's no resistance from the ground, wind, hills, she just runs fast as hell"; "if it's low she can't run as fast,
// starts panting, she'll run almost at a walking pace". No browser: the game's own movement on a real island in plain Node
// (tests/node-island.cjs), 60 steps a second. How it looks and sounds is in tests/her-run-played.cjs. Research: docs/RUNNING.md.
// About 25 s. Run from the repository root: node tests/her-run.cjs   (SEED=, SHOW=1 prints every run)
const t0 = Date.now(), game = require('./node-island.cjs')({ realTime: true }); game.story(+process.env.SEED || 36366325);
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
/* --- the rules alone --- */
const R = f => game.json(`(()=>{const R=HH.effort16.rules;return ${f}})()`);
const hill = R('[-.45,-.2,-.1,0,.1,.2,.3,.45].map(R.hillCost)'); ok(Math.abs(hill[3] - 1) < 1e-9 && hill[4] > 1.6 && hill[4] < 1.75 && hill[5] > 2.4 && hill[5] < 2.6, 'a hill costs what Minetti measured: 1 in 10 is ' + hill[4].toFixed(2) + ' of the flat, 1 in 5 ' + hill[5].toFixed(2));
ok(Math.min(...hill) === hill[1], 'and the cheapest way is down a slope of 1 in 5');
const top = R('Array.from({length:101},(_,i)=>R.topFor(i/100))'); ok(top.every((v, i) => !i || v >= top[i - 1] - 1e-9) && Math.max(...top.map((v, i) => i ? v - top[i - 1] : 0)) < .35, 'her speed falls with her breath, without a step in it');
/* --- places on this island --- */
game.ev(`playerDNA().castId='orig.lisuna';window.__g={black:0,sand:0,lee:0,gold:0,picon:0,lava:0,rock:0,grass:0,pebble:0,wet:.5,rope:0,field:0};window.__w=0;g119At=()=>window.__g;windNow=()=>window.__w;WX.r=0;
  window.__go=(L,o)=>{P.x=L.x;P.z=L.z;P.y=(terrainPoint111(L.x,L.z)||30)+.02;P.vx=P.vy=P.vz=0;P.yaw=L.yaw;P.flying=false;P.stam=o.stam??100;P.sprint=false;inp.mx=0;inp.mz=0;/* she stands until the last run's hill and wind are out of her */for(let i=0;i<90;i++)updatePlayer(1/60);P.stam=o.stam??100;inp.mz=o.mz??1;P.hunger=P.thirst=100;const out=[];let H=L,turns=0;
    for(let i=0;i<(o.t||10)*60;i++){P.sprint=!!o.sprint;const x=P.x,z=P.z;updatePlayer(1/60);const E=HH.effort16;
      /* round and round on a small island: at the end she is set back at the start with the speed she had */
      if(o.loop&&Math.hypot(P.x-H.x,P.z-H.z)>H.L-3){turns++;P.x=L.x;P.z=L.z;P.y=(terrainPoint111(L.x,L.z)||30)+.02}
      if(i%6===5)out.push([(i+1)/60,Math.hypot(P.vx,P.vz),P.stam,E.cost,E.grade,E.flow,E.pant(),E.cap])}
    P.vx=P.vz=0;inp.mz=0;P.sprint=false;return out};
  window.__lanes=()=>{const out={},h=(x,z)=>terrainPoint111(x,z);for(let x=20;x<SX-20;x+=3)for(let z=20;z<SZ-20;z+=3)for(let a=0;a<8;a++){const dx=Math.sin(a*Math.PI/4),dz=-Math.cos(a*Math.PI/4),h0=h(x,z);if(h0==null||h0<SEA+1.6)continue;let hi=h0,prev=h0,L=0,last=h0,dev=0;const pts=[h0];
    for(let r=1;r<=46;r++){const X=x+dx*r,Z=z+dz*r,q=h(X,Z);if(q==null||q<SEA+1.6||Math.abs(q-prev)>.8||coll(X,q+.35,Z,.3,1.4)||treeCanopies.some(t=>Math.hypot(t.x-X,t.z-Z)<1))break;prev=last=q;pts.push(q);L=r}
    if(L<9)continue;const g=(last-h0)/L;for(let i=0;i<pts.length;i++)dev=Math.max(dev,Math.abs(pts[i]-h0-g*i));
    const put=(k,s)=>{if(out[k]&&s<=out[k].s)return;const M={x,z,yaw:Math.atan2(-dx,-dz),L};HH.effort16.cfg.use=false;__go(M,{t:Math.min(3,L/8),sprint:1});const far=Math.hypot(P.x-x,P.z-z);HH.effort16.cfg.use=true;if(far<L*.6)return;out[k]={s,...M,g}};
    if(L>=30&&Math.abs(g)<.02)put('flat',L-dev*20);if(L>=14&&g>.13&&g<.24)put('up',L-dev*10);if(L>=14&&g<-.13&&g>-.24)put('down',L-dev*10)}return out}`);
const lanes = game.json('window.__lanes()'); ok(lanes.flat && lanes.up && lanes.down, 'level ground, a way up and a way down: ' + ['flat', 'up', 'down'].map(k => lanes[k] && (lanes[k].g * 100).toFixed(0) + '% for ' + lanes[k].L + ' m').join(', '));
const run = (k, o, set) => { if (set) game.ev(set); const r = game.json(`window.__go(${JSON.stringify(lanes[k])},${JSON.stringify(o)})`); if (process.env.SHOW) console.log('     ' + k, JSON.stringify(o), r.filter((q, i) => i % 5 === 4).map(q => q[0].toFixed(1) + ':' + q[1].toFixed(1) + '/' + q[2].toFixed(0)).join(' ')); return r; };
const max = r => Math.max(...r.map(q => q[1])), mean = (r, a = 0, b = 1e9, i = 1) => { const l = r.filter(q => q[0] >= a && q[0] <= b); return l.reduce((s, q) => s + q[i], 0) / l.length; }, f = x => x.toFixed(1), leap = r => Math.max(...r.map((q, i) => i ? Math.abs(q[1] - r[i - 1][1]) : 0));
/* --- fresh, on firm level ground in still air: as fast as before, but it is built up --- */
const flat = run('flat', { sprint: 1, t: 70, loop: 1 }); ok(max(flat) > 8.5 && max(flat) < 9.3, 'fresh, on firm level ground, she is as fast as she was: ' + f(max(flat)) + ' m/s');
const t8 = flat.find(q => q[1] > 8)[0]; ok(t8 > 1 && t8 < 2.8, 'she builds it up in ' + f(t8) + ' s'); ok(flat[2][1] > 2.2, 'but the first steps come at once: ' + f(flat[2][1]) + ' m/s after .3 s');
const spentAt = (flat.find(q => q[2] < 2) || [99])[0]; ok(spentAt > 25 && spentAt < 55, 'running as hard as she can she is spent after ' + f(spentAt) + ' s');
const end = mean(flat, 62, 70); ok(end > 1.7 && end < 2.6, 'and then it is hardly more than a walk: ' + f(end) + ' m/s'); ok(leap(flat.filter(q => q[0] > 2.5)) < .5, 'her speed glides down, it never drops from one moment to the next (' + leap(flat.filter(q => q[0] > 2.5)).toFixed(2) + ' m/s in a tenth of a second)');
ok(flat.at(-1)[6] > .95 && flat[4][6] < .3, 'she pants by then, and didn\'t at the start');
/* --- her own way: a pace she can hold --- */
const jog = run('flat', { mz: 1, t: 40, loop: 1 }); ok(mean(jog, 5, 40) > 4.1 && jog.at(-1)[2] > 97, 'an even run of ' + f(mean(jog, 5, 40)) + ' m/s costs her nothing, however long'); ok(jog.at(-1)[5] > .95 && jog[4][5] < .3, 'and after some seconds she has her rhythm');
const back = run('flat', { mz: 1, t: 16, stam: 0, loop: 1 }); ok(back[2][1] < 3 && back.at(-1)[1] > 3.8, 'spent, she gets her breath and her speed back as she jogs: ' + f(back[2][1]) + ', then ' + f(back.at(-1)[1]) + ' m/s');
const rest = run('flat', { mz: 0, t: 16, stam: 0 }), full = (rest.find(q => q[2] > 95) || [99])[0]; ok(full > 7 && full < 16, 'standing still she is fresh again after ' + f(full) + ' s');
/* --- resistance --- */
const F = mean(run('flat', { sprint: 1, t: 4 }), 2.5, 4), up = run('up', { sprint: 1, t: 3.2 }), U = mean(up, 1.2, 2.4), old = (game.ev('HH.effort16.cfg.use=false'), mean(run('up', { sprint: 1, t: 2.4 }), 1.2, 2)); game.ev('HH.effort16.cfg.use=true');
ok(U < .68 * F, 'uphill ' + f(U) + ' m/s against ' + f(F) + ' on the level (before, uphill: ' + f(old) + ')'); ok(up.at(-1)[2] < run('flat', { sprint: 1, t: 3.2 }).at(-1)[2] - 6, 'and it takes more of her breath');
const Ut = mean(run('up', { sprint: 1, t: 4, stam: 12 }), 1.2, 3); ok(Ut < .55 * U && Ut >= 1.3, 'uphill and tired she all but walks: ' + f(Ut) + ' m/s');
const D = run('down', { sprint: 1, t: 2.6, stam: 50 }); const took = r => 50 - r.at(-1)[2];
/* this way down has pitches of 1 in 2, and holding back on those costs as much as the flat (Minetti's curve turns up again past 1 in 5): flat out she gains nothing there, at a jog she does */
const Dj = run('down', { mz: 1, t: 2.6, stam: 50 }), Fj = run('flat', { mz: 1, t: 2.6, stam: 50 }); ok(took(Dj) < took(Fj) - 1, 'at a jog the way down gives her more breath back than the flat (' + f(-took(Dj)) + ' against ' + f(-took(Fj)) + ')'); ok(took(D) < 4, 'and flat out down it she loses little (' + f(took(D)) + ')'); ok(max(D) < 9.8, 'and she never runs away with herself: ' + f(max(D)) + ' m/s');
const sand = run('flat', { sprint: 1, t: 8, loop: 1 }, 'window.__g.black=1'), Sd = mean(sand, 2.5, 4); game.ev('window.__g.black=0'); ok(Sd < .86 * F && Sd > .6 * F, 'in loose black sand ' + f(Sd) + ' m/s'); ok(sand.at(-1)[2] < flat[79][2] - 12, 'and it tires her sooner');
const firm = mean(run('flat', { sprint: 1, t: 4 }, `window.__g.black=1;window.__sea=1;HH.effort16.sea=P.y-.5`), 2.5, 4); game.ev('window.__g.black=0;delete HH.effort16.sea'); ok(firm > Sd + .5 && firm < F, 'the sand the sea has packed carries her better: ' + f(firm) + ' m/s');
const mud = mean(run('flat', { sprint: 1, t: 4 }, 'WX.r=1'), 2.5, 4); game.ev('WX.r=0'); ok(mud < F - .5, 'earth soaked with rain: ' + f(mud) + ' m/s');
const face = (w, a) => `window.__w=${w};{const y=${lanes.flat.yaw}+${a},x=-Math.sin(y),z=-Math.cos(y);WEB16.W.dirFrom=Math.atan2(x,-z)}`, W = (w, a) => mean(run('flat', { sprint: 1, t: 4 }, face(w, a)), 2.5, 4);
const trades = W(.55, 0), storm = W(1.2, 0), behind = W(.55, Math.PI); game.ev('window.__w=0'); ok(F > trades + .3 && trades > storm + .6 && behind > F, 'into the trades ' + f(trades) + ', into a storm ' + f(storm) + ', with the wind behind her ' + f(behind) + ' m/s');
/* --- the stick is never heavy, and nobody else is changed --- */
const slow = run('flat', { mz: .5, t: 3 }); ok(Math.abs(slow.at(-1)[1] - 1.1) < .1, 'a gentle stick walks as it did: ' + f(slow.at(-1)[1]) + ' m/s'); const half = run('flat', { mz: .85, sprint: 1, t: 4 }).at(-1)[1]; ok(half > 3.6 && half < 6.4, 'between a jog and a sprint the stick chooses: ' + f(half) + ' m/s at .85');
const stop = game.json(`(()=>{__go(${JSON.stringify(lanes.flat)},{sprint:1,t:3});P.x=${lanes.flat.x};P.z=${lanes.flat.z};P.vx=-Math.sin(P.yaw)*8;P.vz=-Math.cos(P.yaw)*8;inp.mz=0;P.sprint=false;let n=0;while(Math.hypot(P.vx,P.vz)>.6&&n<200){updatePlayer(1/60);n++}return n/60})()`); ok(stop < .9, 'let go, she stops in ' + stop.toFixed(2) + ' s');
game.ev(`playerDNA().castId='pc.founder'`); game.ev('performance'); const T = Date.now(); while (Date.now() - T < 300); ok(game.json('HH.effort16.on()') === false && max(run('flat', { sprint: 1, t: 2 })) > 8.6, 'whoever else is played runs as before');
ok(game.json('HH.effort16.err') === null, 'no errors inside it ' + game.json('HH.effort16.err')); console.log(bad ? bad + ' FAILED' : 'her-run: all passed', ((Date.now() - t0) / 1000 | 0) + ' s'); process.exit(bad ? 1 : 0);
