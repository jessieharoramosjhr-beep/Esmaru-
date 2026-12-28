/* TRUE LIGHT (055zzzzzy, docs/LIGHT.md): the light of the whole game, played on the virtual controller.
     PART=shade  far shadows and open sky against a straight count over the island's own heights; far trees stay solid; the cost
     PART=fire   night: a fire behind you lights the grass ahead, and your own shadow lies in that light
     PART=sun    looking into a low sun the lens closes; the stick walks her through the light
     PART=fog    night: the fire falls off, the glow round it in fog; night is not blue
     PART=eye    the lens opens in the shade and closes in the sun and toward it, without a jump, while you walk on the left stick
     PART=skin   people with a model of their own stand in the real light: at every single draw the light's table is in its own slot (26 Dec: skin read its own relief as the shade of the hills and came out orange)
     PART=reach  at the shore the sun's close shadows keep their reach, picture after picture (28 Dec: they shrank to nothing on computers); a fire whose clock steps back, or a lamp without a number, never turns what it lights black
     PART=look   pictures: dawn, noon, evening and night on land, and the sea
   node tests/true-light.cjs   (PART=shade by default; each two to five minutes on a machine with no graphics card). Pictures in qa/true-light. */
const path = require('path'), fs = require('fs'), PART = process.env.PART || 'shade', OUT = path.join(__dirname, '../qa/true-light'); fs.mkdirSync(OUT, { recursive: true });
process.env.START_ONLY = '1'; process.env.PAD = '1'; if (!process.argv[2]) process.argv[2] = 'First Light';
const T0 = Date.now(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 560000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, s);
  const frames = async (n = 2) => { const a = await G('__n16'); for (let k = 0; k < 400 && (await G('__n16')) < a + n; k++) await page.waitForTimeout(100); };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 90000 }).then(() => console.log('     picture ' + n), () => console.log('     (no picture ' + n + ')'));
  // the hour is held where the test wants it, the weather clear, and the pixels of the last frame are kept for reading
  await G(`(()=>{window.__n16=0;window.__tod=null;const s0=l116State;l116State=function(){if(window.__tod!=null)tod=window.__tod;return s0.apply(this,arguments)};
    const f0=TLIGHT16.frame;TLIGHT16.frame=function(){const r=f0.apply(this,arguments);window.__n16++;(window.__ex16=window.__ex16||[]).push(TLIGHT16.M.ex);if(window.__fires16!=null)TLIGHT16.M.fires=window.__fires16;return r};
    setInterval(()=>{if(window.__tod!=null)tod=window.__tod},5); /* the sky and the fog read the hour outside l116State */
    WX.fog=0;WX.r=0;WX.s=0;if(typeof FOG119!=='undefined')FOG119.on=false;S.dist=1;return 1})()`);
  await page.evaluate(async () => { for (let k = 0; k < 3; k++) for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); } }).catch(() => {});
  await frames(3);
  const st = await G('({err:TLIGHT16.M.err,fail:L116.fail||null,active:L116.active,sweeps:TLIGHT16.M.sweeps,gl:gl.getError(),unlit:L116.progs.length})');
  ok(st.active && !st.err && !st.fail && st.gl === 0, 'the light runs, every shader is linked: ' + JSON.stringify(st));
  /* the shade over the island and the near shadows each have a picture slot nothing else uses. For a day (25 Dec) the island's shade shared slot 1 with the skin's own relief: every person read
     the shade out of their own skin and stood in shadow in full sun, and nothing failed */
  const slots = await G(`(()=>{const o={n:0,with:0,bad:[],unit:TLIGHT16.SLOT};for(const pr of L116.progs){const p=pr.p,l=[],k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);o.n++;for(let i=0;i<k;i++){const u=gl.getActiveUniform(p,i);if(u.type!==gl.SAMPLER_2D&&u.type!==gl.SAMPLER_CUBE)continue;l.push([u.name,gl.getUniform(p,gl.getUniformLocation(p,u.name))])}
    for(const w of ['uL116X','uL116Sh']){const m=l.find(q=>q[0]===w);if(!m)continue;if(w==='uL116X')o.with++;for(const q of l)if(q[0]!==w&&q[1]===m[1])o.bad.push(w+' and '+q[0]+' on slot '+m[1])}}o.bad=[...new Set(o.bad)];return o})()`);
  ok(slots.with > 3 && !slots.bad.length, 'the island shade and the near shadows share their slots with nothing: ' + JSON.stringify(slots));
  // a camera anywhere: a picture taken as the game draws it
  const stand = (x, z, yaw, pitch = 0) => G(`(()=>{P.x=${x};P.z=${z};P.y=terrainHeights[Math.floor(P.x)+Math.floor(P.z)*SX]+1.02;P.vx=P.vy=P.vz=0;P.yaw=${yaw};P.pitch=${pitch};P.crouch=false;return [P.x,P.y,P.z]})()`);
  const lum = async (x0, y0, x1, y1) => { const b = (await page.screenshot({ type: 'png', timeout: 90000 })).toString('base64'); return page.evaluate(async ([b, x0, y0, x1, y1]) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'), W = c.width = i.width, H = c.height = i.height, g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(x0 * W | 0, y0 * H | 0, Math.max(1, (x1 - x0) * W | 0), Math.max(1, (y1 - y0) * H | 0)).data; let r = 0, G = 0, B = 0, n = d.length / 4; for (let k = 0; k < d.length; k += 4) { r += d[k]; G += d[k + 1]; B += d[k + 2]; } return { r: +(r / n).toFixed(1), g: +(G / n).toFixed(1), b: +(B / n).toFixed(1), l: +((r * .3 + G * .59 + B * .11) / n).toFixed(1) }; }, [b, x0, y0, x1, y1]); };

  if (PART === 'shade') {
    for (const [tod, name] of [[.05, 'an hour after sunrise'], [.55, 'an hour before sunset']]) {
      await G(`window.__tod=${tod};1`); const a = await G('TLIGHT16.M.sweeps'); for (let k = 0; k < 60; k++) { if ((await G('TLIGHT16.M.sweeps')) > a) break; await frames(4); } await frames(2);
      // the truth, step by step toward the sun over the bare ground, for 1500 places on land
      const r = await G(`(()=>{const D=L116.st.D,F=TLIGHT16.M.FAR,m=Math.hypot(D[0],D[2]),dx=D[0]/m,dz=D[2]/m,up=Math.max(.045,D[1]/m);let same=0,n=0,dark=0,q=1;const rnd=()=>{q=(q*16807)%2147483647;return q/2147483647},hh=(x,z)=>{const h=terrainHeights[x+z*SX];return h>SEA?h+1:SEA+.88};
        while(n<1500){const x=8+Math.floor(rnd()*(SX-16)),z=8+Math.floor(rnd()*(SZ-16)),h=terrainHeights[x+z*SX];if(h<=SEA)continue;const y=h+1.9;let sh=0;for(let t=1.5;t<140;t+=.7){const X=Math.floor(x+.5+dx*t),Z=Math.floor(z+.5+dz*t);if(X<0||Z<0||X>=SX||Z>=SZ)break;if(hh(X,Z)>y+up*t){sh=1;break}}
          n++;dark+=sh;const f=F[(x+z*SX)*4]/255*SY>y?1:0;if(f===sh)same++}return {n,dark,same}})()`);
      ok(r.same / r.n > .93 && r.dark > 20, name + ': the far shade agrees with a straight count at ' + (100 * r.same / r.n).toFixed(1) + '% of ' + r.n + ' places (' + r.dark + ' in shade)');
    }
    const o = await G(`(()=>{const F=TLIGHT16.M.FAR;let lo=0,nl=0,hi=0,nh=0;for(let z=12;z<SZ-12;z+=2)for(let x=12;x<SX-12;x+=2){const h=terrainHeights[x+z*SX];if(h<=SEA)continue;let m=0;for(const [a,b] of [[5,0],[-5,0],[0,5],[0,-5]])m+=terrainHeights[x+a+(z+b)*SX];m=m/4-h;const v=F[(x+z*SX)*4+2]/255;if(m>3){lo+=v;nl++}else if(m<-1.5){hi+=v;nh++}}return [lo/nl,nl,hi/nh,nh]})()`);
    ok(o[0] < o[2] - .08, 'less open sky in a hollow or under a bank (' + o[0].toFixed(2) + ' at ' + o[1] + ' places) than on a crest (' + o[2].toFixed(2) + ' at ' + o[3] + ')');
    const f = await G(`(()=>{const p=L116.progs.find(p=>p.u.uLeaf16);return p?[gl.getUniform(p.p,p.u.uFogFar),gl.getUniform(p.p,p.u.uFogNear),PQ.tree*FARS[S.dist]]:null})()`);
    ok(f && f[0] >= Math.min(120, f[2] * .7), 'far trees fade where they stop being drawn, not before: solid to ' + (f && f[1].toFixed(0)) + ' m, gone at ' + (f && f[0].toFixed(0)) + ' m, drawn to ' + (f && f[2].toFixed(0)));
    const ms = await G('TLIGHT16.M.ms'); ok(ms < 6, 'its share of a frame: ' + ms.toFixed(2) + ' ms here, with three programs fighting for the processor');
  }

  // open ground, flat for some metres round
  const flat = await G(`(()=>{let b=null,bs=1e9;for(let z=20;z<SZ-20;z+=2)for(let x=20;x<SX-20;x+=2){const h=terrainHeights[x+z*SX];if(h<=SEA+2)continue;let s=0;for(let a=-7;a<=7;a+=2)for(let c=-7;c<=7;c+=2)s+=Math.abs(terrainHeights[x+a+(z+c)*SX]-h);for(const t of treeCanopies)if(Math.hypot(t.x-x,t.z-z)<9)s+=30;for(const p of props)if(Math.hypot(p.cx-x,p.cz-z)<8)s+=9;for(const e of ents)if(Math.hypot(e.x-x,e.z-z)<8)s+=4;s+=Math.hypot(x-P.x,z-P.z)*.06;if(s<bs){bs=s;b=[x+.5,z+.5]}}return b})()`);

  if (PART === 'fire') {
    await G(`window.__tod=.78;window.__L16=null;HH.on('light116:lights',l=>window.__L16?[...l.filter(q=>Math.hypot(q.x-P.x,q.z-P.z)>14),window.__L16]:l,{id:'test-true-light',owner:'claudeA'});1`);
    await stand(flat[0], flat[1], 0, -.5); await G(`(()=>{const g=P.y;window.__L16={x:P.x,y:g+.8,z:P.z+2.1,r:13,c:[1,.55,.24],i:1.8,ph:1};return 1})()`); await frames(12);
    const t = await G('({np:L116.np,fires:TLIGHT16.M.fires,pl:[...L116.pl.slice(0,4)],err:TLIGHT16.M.err})'); ok(t.fires > 0 && !t.err, 'the fire has a shadow table: ' + JSON.stringify(t));
    // the fire is behind her, so her own shadow lies ahead of her, in the middle of the picture
    const mid = await lum(.44, .55, .56, .72); await shot('1-her-own-shadow');
    console.log('     round the fire: ' + JSON.stringify(await G('(()=>{const r=TLIGHT16.row(0);return {n:r.n,on:r.on.slice(0,24),a:r.a,depth:C117.depth,P:[P.x,P.y,P.z]}})()'))); if (process.env.WHY) for (const [n, c] of [['why-shadow', 'null'], ['why-none', '0']]) { await G('window.__fires16=' + c + ';1'); await frames(3); await shot(n); }
    await G('window.__fires16=0;1'); await frames(3); const mid0 = await lum(.44, .55, .56, .72); await G('window.__fires16=null;1');
    // the same patch with no fire at all: what is left is the fire's own share, so the night's light and the colour of the grass do not count
    await G('window.__k16=window.__L16;window.__L16=null;1'); await frames(4); const dark = await lum(.44, .55, .56, .72); await G('window.__L16=window.__k16;1'); await frames(4);
    ok(mid0.r > 1.2 * dark.r, 'the fire behind her lights the grass five metres on: red ' + dark.r + ' without it, ' + mid0.r + ' with it');
    ok(mid.l - dark.l < .45 * (mid0.l - dark.l), 'her own shadow lies ahead of her: she takes ' + Math.round(100 * (mid0.l - mid.l) / Math.max(.1, mid0.l - dark.l)) + '% of what the fire gives there (' + mid.l + ' in it, ' + mid0.l + ' if a fire shone through people, ' + dark.l + ' with no fire)');
  }
  if (PART === 'fog') {
    await G(`window.__tod=.78;window.__L16=null;HH.on('light116:lights',l=>window.__L16?[...l.filter(q=>Math.hypot(q.x-P.x,q.z-P.z)>14),window.__L16]:l,{id:'test-true-light',owner:'claudeA'});1`);
    await stand(flat[0], flat[1], 0, -.5); await G(`(()=>{const g=P.y;window.__L16={x:P.x,y:g+.8,z:P.z+2.1,r:13,c:[1,.55,.24],i:1.8,ph:1};return 1})()`);
    // it falls away: turn to it, and read the ground near it and far from it
    await stand(flat[0] + 5, flat[1] + 2, 1.5708, -.32); await frames(4); await shot('2-the-fire');
    const near = await G(`(()=>{const o=[];return 1})()`); await G('WX.fog=.0;1');
    /* the air just above the flame, before the dark wall behind it; the lit ground itself goes dimmer in fog, as it should */ const c0 = await lum(.44, .22, .56, .36); await G('WX.fog=.7;1'); await frames(8); const c1 = await lum(.44, .22, .56, .36), far = await lum(.02, .3, .2, .45); await shot('3-the-fire-in-fog'); ok(c1.r - c1.b > 0 && c1.r > c0.r * 1.08, 'in fog the air round it glows: red ' + c0.r + ' to ' + c1.r); ok(far.r < c1.r * .5, 'and away from any fire the fog stays dark: red ' + far.r); await G('WX.fog=0;window.__L16=null;1');
    // moonlight takes colour away; it does not paint the ground blue
    await stand(flat[0], flat[1], 2.4, -.25); await G('L116.lightT=0;1'); await frames(8); const n = await lum(.1, .55, .9, .95); await shot('4-night'); ok((n.b - n.r) / Math.max(4, n.l) < .55, 'the ground by night is grey more than blue: ' + JSON.stringify(n));
  }

  if (PART === 'eye') {
    await page.setViewportSize({ width: 640, height: 360 });   /* the lens needs forty frames to settle, twice */
    await G('window.__tod=.3;1'); await stand(flat[0], flat[1], 0, -.1); await frames(10);
    for (let k = 0; k < 30; k++) { const a = await G('TLIGHT16.M.ex'); await frames(3); if (Math.abs((await G('TLIGHT16.M.ex')) - a) < .002) break; } const sun = await G('TLIGHT16.M.ex');
    /* a place under a tree where you can really stand: the crowd, a wall or the trunk can push you out into the sun again, and then the next tree is tried */
    const under = await G(`(()=>{const F=TLIGHT16.M.FAR,l=[];for(const t of treeCanopies){if(t.felled)continue;const x=Math.floor(t.x+1.6),z=Math.floor(t.z-.6),i=x+z*SX;if(F[i*4+1]/255*SY<terrainHeights[i]+4||!standOK(x,terrainHeights[i]+1,z))continue;l.push([t.x+1.6,t.z-.6,Math.hypot(t.x-P.x,t.z-P.z)])}l.sort((a,b)=>a[2]-b[2]);return l.slice(0,12)})()`);
    const dark = () => G('(()=>{const i=Math.floor(camEx)+Math.floor(camEz)*SX;return TLIGHT16.M.FAR[i*4+1]/255*SY-camEy})()'); let there = -9; for (const p of under) { await stand(p[0], p[1], 0, -.1); await G('window.__ex16=[];1'); await frames(4); there = await dark(); if (there > 1.5) break; }
    ok(there > 1.5, 'there is a tree to stand under: its shade reaches ' + there.toFixed(1) + ' m over her eyes'); for (let k = 0; k < 30; k++) { const a = await G('TLIGHT16.M.ex'); await frames(3); if (Math.abs((await G('TLIGHT16.M.ex')) - a) < .002) break; }
    const shade = await G('TLIGHT16.M.ex'), jump = await G('(()=>{let m=0;for(let i=1;i<__ex16.length;i++)m=Math.max(m,Math.abs(__ex16[i]-__ex16[i-1]));return m})()');
    ok(shade > sun + .06, 'the lens opens under the trees: ' + sun.toFixed(2) + ' in the sun, ' + shade.toFixed(2) + ' in the shade'); ok(jump < .05, 'and never jumps: ' + jump.toFixed(3) + ' at most from one frame to the next'); await page.setViewportSize({ width: 1280, height: 720 }); await frames(2); await shot('5-under-the-trees');
  }
  if (PART === 'sun') {
    // toward a low sun it closes
    const s0 = await G('TLIGHT16.M.sweeps'); await G('window.__tod=.055;1'); for (let k = 0; k < 60 && await G('TLIGHT16.M.sweeps') <= s0; k++) await frames(3); const T = await G('L116.st.sunT');
    /* an open, fairly level place that the low sun really reaches: behind a hill the lens is right to stay open */
    const lit = await G(`(()=>{const F=TLIGHT16.M.FAR;let b=null,bs=1e9;for(let z=20;z<SZ-20;z+=2)for(let x=20;x<SX-20;x+=2){const h=terrainHeights[x+z*SX];if(h<=SEA+1)continue;let s=0,no=0;for(let a=-4;a<=4;a+=2)for(let c=-4;c<=4;c+=2){const i=x+a+(z+c)*SX;s+=Math.abs(terrainHeights[i]-h);if(F[i*4+1]/255*SY>h+1)no++}if(no)continue;for(const t of treeCanopies)if(Math.hypot(t.x-x,t.z-z)<6)s+=30;for(const p of props)if(Math.hypot(p.cx-x,p.cz-z)<6)s+=20;s+=Math.hypot(x-P.x,z-P.z)*.03;if(s<bs){bs=s;b=[x+.5,z+.5]}}return b})()`); ok(!!lit, 'there is a place the low sun reaches ' + lit); if (lit) { flat[0] = lit[0]; flat[1] = lit[1]; }
    await stand(flat[0], flat[1], Math.atan2(T[0], T[2]), .08); await frames(12); for (let k = 0; k < 12; k++) await frames(2); const away = await G('TLIGHT16.M.ex');
    await stand(flat[0], flat[1], Math.atan2(-T[0], -T[2]), .08); for (let k = 0; k < 14; k++) await frames(2); const into = await G('TLIGHT16.M.ex'); await shot('6-into-the-sun'); ok(into < away - .05, 'looking into the low sun it closes: ' + away.toFixed(2) + ' with the sun behind, ' + into.toFixed(2) + ' into it');
    // walk on the left stick: the light goes with her
    await stand(flat[0], flat[1], Math.atan2(T[0], T[2]), 0); await frames(2); const a = await G('[P.x,P.z]'); await page.evaluate(() => { window.__padAxis ? window.__padAxis(1, -1) : (window.__pad16 && (window.__pad16.axes[1] = -1)); }); for (let k = 0; k < 40; k++) { await page.waitForTimeout(500); const q = await G('[P.x,P.z]'); if (Math.hypot(q[0] - a[0], q[1] - a[1]) > 1) break; } await page.evaluate(() => { window.__padAxis ? window.__padAxis(1, 0) : (window.__pad16 && (window.__pad16.axes[1] = 0)); }); const b = await G('[P.x,P.z]');
    ok(Math.hypot(b[0] - a[0], b[1] - a[1]) > .5, 'she walks on the left stick: ' + Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(1) + ' m'); ok(!(await G('TLIGHT16.M.err')), 'and the light has no error');
  }

  if (PART === 'skin') {
    await page.setViewportSize({ width: 640, height: 360 });
    await G('window.__tod=.3;1'); await stand(flat[0], flat[1], 0, -.05); await frames(3);
    /* four of her people with a model of their own, brought to stand before her in the open at noon */
    const who = await G(`(()=>{const l=ents.filter(e=>e.type==='villager'&&e.v&&e.v.dna&&PEOPLE16.own.has(String(e.v.dna.castId||'').slice(5))).slice(0,4);window.__row=l;window.__keep=setInterval(()=>{l.forEach((e,i)=>{const x=${flat[0]}+(i-1.5)*1.1,z=${flat[1]}-3.2;e.x=x;e.z=z;e.y=terrainHeights[Math.floor(x)+Math.floor(z)*SX]+1})},20);return l.map(e=>e.v.dna.castId.slice(5))})()`);
    ok(who.length > 1, 'they stand before her: ' + who.join(', ')); for (let k = 0; k < 60 && !(await G(`(()=>{PEOPLE16.near();return __row.every(e=>{const s=PEOPLE16.sets.get(e.v.dna.castId.slice(5));return s&&s.state===1})})()`)); k++) await page.waitForTimeout(500);
    const n0 = await G('PEOPLE16.draws'); await frames(3); ok((await G('PEOPLE16.draws')) > n0, 'their own models are what is drawn');
    /* every draw of three frames: does the program that is about to draw find the light's table where it looks for it? Followed from the game's own calls, so nothing is asked of the graphics driver */
    await G(`(()=>{const seen=window.__slot={n:0,bad:{},progs:new Map()},B={},f={};let p=null,act=0,inSend=null;
      for(const k of ['useProgram','activeTexture','bindTexture','uniform1i','drawElements','drawArrays'])f[k]=gl[k];window.__gl16=f;
      gl.useProgram=function(q){p=q;return f.useProgram.apply(gl,arguments)};gl.activeTexture=function(a){act=a-gl.TEXTURE0;return f.activeTexture.apply(gl,arguments)};
      gl.bindTexture=function(k,x){if(k===gl.TEXTURE_2D)B[act]=x;return f.bindTexture.apply(gl,arguments)};
      const s0=TLIGHT16.send;f.send=s0;TLIGHT16.send=function(u){if(p){let c=seen.progs.get(p);if(!c){const src=gl.getAttachedShaders(p).map(s=>gl.getShaderSource(s)).join('');seen.progs.set(p,c={n:0,loc:null,slot:0,name:(src.match(/lsLight|uLeaf16|uBark16|uPathM/)||['other'])[0]+':'+(src.match(/uniform sampler2D ([a-zA-Z0-9]+)/)||[0,'?'])[1]})}c.loc=u.uL116X}return s0.apply(this,arguments)};
      gl.uniform1i=function(l,v){const c=p&&seen.progs.get(p);if(c&&l&&c.loc===l)c.slot=v;return f.uniform1i.apply(gl,arguments)};
      const look=()=>{const c=p&&seen.progs.get(p);if(!c||B[c.slot]===undefined)return;seen.n++;c.n++;if(B[c.slot]!==TLIGHT16.M.tex)seen.bad[c.name]=(seen.bad[c.name]||0)+1};
      gl.drawElements=function(){look();return f.drawElements.apply(gl,arguments)};gl.drawArrays=function(){look();return f.drawArrays.apply(gl,arguments)};return 1})()`);
    await frames(4); await G("(()=>{for(const k in __gl16)if(k!=='send')gl[k]=__gl16[k];TLIGHT16.send=__gl16.send;return 1})()");
    const r = await G('({n:__slot.n,bad:__slot.bad,skin:[...__slot.progs.values()].filter(c=>c.n&&/^lsLight/.test(c.name)).reduce((s,c)=>s+c.n,0),kinds:[...__slot.progs.values()].filter(c=>c.n).map(c=>c.name+' + "' '" + '+c.n)})'); console.log('     ' + r.kinds.join(', '));
    ok(r.skin > 0 && r.n > r.skin, 'draws looked at in the light: ' + r.n + ', of people\'s skin, hair and clothes ' + r.skin); ok(!Object.keys(r.bad).length, 'and every one of them finds the shade of the hills in its own slot ' + JSON.stringify(r.bad));
    await page.setViewportSize({ width: 1280, height: 720 }); await frames(3); await shot('skin-noon'); await G('clearInterval(__keep);1'); const p = await G('[TLIGHT16.M.err,gl.getError()]'); ok(!p[0] && p[1] === 0, 'no error in the light');
  }

  if (PART === 'reach') {
    /* near water its mirror picture is drawn from inside the picture (031). The fog's wrapper (039) shortened the reach of the sun's close shadows in both and put back only one of the two */
    await G('FOG119.on=true;S.reflect116=true;S.quality=1;window.__tod=.16;1');
    const v = await G(`(()=>{let b=null,bs=1e9;for(let z=24;z<SZ-24;z+=2)for(let x=24;x<SX-24;x+=2){const h=terrainHeights[x+z*SX];if(h<=SEA+.5||h>SEA+4)continue;let s=0,wet=0;for(let a=-5;a<=5;a+=2)for(let c=-5;c<=5;c+=2)s+=Math.abs(terrainHeights[x+a+(z+c)*SX]-h);for(let k=8;k<26;k+=3)for(let q=0;q<8;q++){const X=Math.floor(x+Math.cos(q*.785)*k),Z=Math.floor(z+Math.sin(q*.785)*k);if(X>0&&Z>0&&X<SX&&Z<SZ&&terrainHeights[X+Z*SX]<SEA)wet++}if(wet<10)continue;let tree=9;for(const t of treeCanopies)tree=Math.min(tree,Math.hypot(t.x-x,t.z-z)*.4);for(const p of props)if(Math.hypot(p.cx-x,p.cz-z)<6)s+=9;s+=tree;if(s<bs){bs=s;b=[x+.5,z+.5]}}return b})()`);
    ok(v, 'a level place at the shore: ' + JSON.stringify(v)); const R0 = await G('L116.R');
    const D = await G('L116.st.D'), yaw = Math.atan2(D[2], -D[0]);   /* the sun from the side: shadows lie across the picture */
    await G(`(()=>{const l=ents.filter(e=>e.type==='villager'&&e.v&&(e.v.age??30)>15).slice(0,3);window.__keep=setInterval(()=>{l.forEach((e,i)=>{const s=(i-1)*1.7,d=4.4,x=${v[0]}-Math.sin(${yaw})*d+Math.cos(${yaw})*s,z=${v[1]}-Math.cos(${yaw})*d-Math.sin(${yaw})*s;e.x=x;e.z=z;e.y=terrainHeights[Math.floor(x)+Math.floor(z)*SX]+1})},20);return l.length})()`);
    await stand(v[0], v[1], yaw, -.16); await frames(14); await G('window.__rf16=0;{const r0=l116Reflect;l116Reflect=function(){const t=L116.rfLast,r=r0.apply(this,arguments);if(L116.rfLast!==t)window.__rf16++;return r}}1');
    const n0 = await G('__n16'), t0 = Date.now(); while (Date.now() - t0 < 150000 && await G('__rf16') < 24) await page.waitForTimeout(400);
    const e = await G('({R:L116.R,rf:__rf16,ok:L116.rfOk,casters:L116.stat.casters,shR0:FOG119.shR0,n:__n16})');
    ok(e.rf >= 24 && e.ok, 'the water mirrored the world in ' + e.rf + ' of ' + (e.n - n0) + ' pictures'); ok(e.R >= R0 * .99, 'the sun\'s close shadows still reach ' + e.R.toFixed(2) + ' m of ' + R0 + ', ' + e.casters + ' things that throw one'); await shot('reach-shore');
    /* fires */
    await G(`window.__tod=.8;window.__bad16=0;HH.on('light116:lights',l=>window.__bad16?[{x:P.x,y:P.y+1,z:P.z-1,r:9,c:[1,NaN,NaN],i:1,ph:0},{x:NaN,y:P.y,z:P.z,r:9,c:[1,.5,.2],i:1,ph:0},...l]:l,{id:'test-true-light-none',owner:'claudeA'});FIRE119.test('fire',3);1`); await frames(10);
    const whole = '[L116.np,FX119.sims.size,[...FX119.sims.values()].every(s=>Number.isFinite(s.heat)&&Number.isFinite(s.cx)),[...L116.pl,...L116.pc,...L116.ph].every(Number.isFinite)]';
    const f0 = await G(whole); ok(f0[0] > 0 && f0[1] > 0 && f0[2] && f0[3], 'a fire burns and gives light: ' + JSON.stringify(f0));
    await G('(()=>{const pn=performance.now,t=pn.call(performance);performance.now=()=>t-300;try{tickFire119()}finally{performance.now=pn}return 1})()'); await frames(4); const f1 = await G(whole); ok(f1[0] > 0 && f1[2] && f1[3], 'the clock once back by .3 s: every flame and lamp still has its numbers ' + JSON.stringify(f1));
    await G('window.__bad16=1;1'); await frames(4); const f2 = await G(whole); ok(f2[0] > 0 && f2[3], 'two lamps without a number are left out, the others shine: ' + JSON.stringify(f2)); await shot('reach-fire'); await G('window.__bad16=0;clearInterval(__keep);1');
    const p = await G('[TLIGHT16.M.err,gl.getError(),L116.fail||null]'); ok(!p[0] && p[1] === 0 && !p[2], 'no error in the light');
  }

  if (PART === 'look') {
    const v = await G(`(()=>{let b=null,bs=-1;for(let z=24;z<SZ-24;z+=4)for(let x=24;x<SX-24;x+=4){const h=terrainHeights[x+z*SX];if(h<=SEA+1||h>SEA+9)continue;for(let a=0;a<8;a++){const c=Math.cos(a*.785),s=Math.sin(a*.785);let wet=0,far=0,hi=0;for(let k=6;k<70;k+=4){const X=Math.floor(x+c*k),Z=Math.floor(z+s*k);if(X<0||Z<0||X>=SX||Z>=SZ){far++;continue}const q=terrainHeights[X+Z*SX];if(q<SEA)wet++;else if(k>20&&q>h+4)hi++}const q=Math.min(wet,6)+Math.min(hi,5);if(wet>2&&q>bs){bs=q;b=[x+.5,z+.5,c,s]}}}return b})()`);
    for (const [tod, n] of [[.04, 'dawn'], [.3, 'noon'], [.56, 'evening'], [.8, 'night']].filter(h => !process.env.HOURS || process.env.HOURS.split(',').includes(h[1]))) { await G(`window.__tod=${tod};1`); await stand(v[0], v[1], Math.atan2(-v[2], -v[3]), -.06); await frames(16); await shot('look-sea-' + n); await stand(flat[0], flat[1], Math.atan2(v[2], v[3]), -.02); await frames(14); await shot('look-land-' + n); }
    const p = await G('[TLIGHT16.M.err,gl.getError()]'); ok(!p[0] && p[1] === 0, 'pictures taken with no error in the light');
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3)); console.log(bad ? bad + ' FAILED' : 'ALL PASS', ((Date.now() - T0) / 1000).toFixed(0) + ' s');
  await browser.close(); server.close(); process.exit(bad ? 1 : 0);
}).catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
