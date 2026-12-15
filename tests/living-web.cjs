/* The living web (055zzd), wave 1: the Canary year on the virtual Xbox controller.
   It fast-forwards each season (the field ticks a game hour at a time) and checks the weather against the almanac:
   winter Atlantic fronts with windward rain, a rain shadow, snow only high and the north-west swell; summer trades and
   the cloud sea's fog drip, drought and leaf drop; spring bloom; autumn fruit; a front's rain upstream sending a flood down
   a ravine; calima heat and dust; a save and load round trip. Then it walks on the stick in a front.
   Run: node tests/living-web.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'living-web'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`!!window.WEB16&&WEB16.state().built`), 'the living web is built (' + JSON.stringify(await J(`WEB16.state()`)) + ')');

  /* a helper in the page: jump to a season and run the field for some game hours, counting what the sky did */
  await G(`(window.__yr=function(se,hours,reg){const W=WEB16.W,F=WEB16.F,N=WEB16.N;dayCount=se*8+3+(Math.floor((dayCount-1)/32)+1)*32;const gh=(S.dayLen||10)*60/24;
    const cnt={trades:0,front:0,calima:0,still:0},rain=new Float32Array(N);let tMin=99,tMax=-99,snowLow=0,snowHigh=0,maxFlow=0,dust=0;
    if(reg)WEB16.setRegime(reg,true);
    for(let h=0;h<hours;h++){tod=((h%24)/24);if(reg&&W.reg!==reg&&h<4)WEB16.setRegime(reg,true);WEB16.tick(gh);cnt[W.reg]++;for(let i=0;i<N;i++){rain[i]+=F.rain[i];if(F.land[i]){const t=WEB16.tempAt(i);if(t<tMin)tMin=t;if(t>tMax)tMax=t;if(F.snow[i]>.05){if(F.alt[i]<.35)snowLow++;if(F.alt[i]>.6)snowHigh++}if(F.flow[i]>maxFlow)maxFlow=F.flow[i]}}}
    let land=0,g=0,b=0,f=0,l=0,w=0,dd=0;for(let i=0;i<N;i++)if(F.land[i]){land++;g+=F.green[i];b+=F.bloom[i];f+=F.fruit[i];l+=F.litter[i];w+=F.water[i];dd+=F.dust[i]}
    /* windward vs lee for the north-west front: cells whose slope faces NW and high vs the SE lee */
    let ww=0,wn=0,le=0,ln=0;for(let i=0;i<N;i++){if(!F.land[i])continue;const cx=i%WEB16.GX,cz=Math.floor(i/WEB16.GX),I=isl119(),ox=(cx*8+4-I.cx)/I.r,oz=(cz*8+4-I.cz)/I.r,side=(ox*-.7071+oz*-.7071);if(side>.3){ww+=rain[i];wn++}else if(side<-.3){le+=rain[i];ln++}}
    return{season:WEB16.NAMES[WEB16.season()],cnt,green:+(g/land).toFixed(3),bloom:+(b/land).toFixed(3),fruit:+(f/land).toFixed(3),litter:+(l/land).toFixed(3),water:+(w/land).toFixed(3),dust:+(dd/land).toFixed(3),
      tMin:+tMin.toFixed(1),tMax:+tMax.toFixed(1),snowLow,snowHigh,maxFlow:+maxFlow.toFixed(3),windward:wn?+(ww/wn).toFixed(2):0,lee:ln?+(le/ln).toFixed(2):0,swellNW:+W.swellNW.toFixed(2)}},1)`);

  /* winter: fronts, windward rain, rain shadow, snow only high, NW swell */
  /* fronts are weather, not a timetable: a dry year can pass a winter week without one (front weight x .45), so up to three
     winters are watched, each a new year with its own roll */
  let wi, frontH = 0, tries = 0;
  for (; tries < 3 && !frontH; tries++) { wi = await J(`__yr(3,24*8)`); frontH += (wi.cnt && wi.cnt.front) || 0; }
  console.log('    winter', JSON.stringify(wi));
  ok(wi.season === 'winter' && frontH > 0, 'winter brings Atlantic fronts (' + frontH + ' front hours, ' + tries + ' winter week(s) watched)');
  const wf = await J(`__yr(3,30,'front')`); console.log('    winter front', JSON.stringify(wf));
  ok(wf.windward > wf.lee * 1.3, 'a north-west front rains more on the windward north-west than in the lee (' + wf.windward + ' vs ' + wf.lee + ')');
  ok(wf.snowLow === 0, 'no snow on low ground (' + wf.snowLow + ' low cells, ' + wf.snowHigh + ' high)');
  const sw = await J(`(()=>{const I=isl119();return{nw:WEB16.swellAt(I.cx-I.r*.72,I.cz-I.r*.72),se:WEB16.swellAt(I.cx+I.r*.72,I.cz+I.r*.72)}})()`);
  ok(sw.nw > sw.se, 'winter swell is bigger on the north-west coast than the south-east (' + sw.nw.toFixed(2) + ' vs ' + sw.se.toFixed(2) + ', ' + await J(`WEB16.seaWord(${sw.nw})`) + ')');
  ok(wf.maxFlow > .05, 'rain on the high ground gathers into flood flow down the ravines (max ' + wf.maxFlow + ')');
  /* the flood comes down from upstream: a low ravine cell's flow rises while it is not raining there */
  const fl = await J(`(()=>{const F=WEB16.F,N=WEB16.N;let best=-1,bf=0;for(let i=0;i<N;i++)if(F.land[i]&&F.alt[i]<.3&&F.flow[i]>bf){bf=F.flow[i];best=i}return best<0?null:{i:best,flow:+bf.toFixed(3),rainHere:+F.rain[best].toFixed(3),alt:+F.alt[best].toFixed(2),ravine:+F.ravine[best].toFixed(2)}})()`);
  console.log('    flood cell', JSON.stringify(fl));
  ok(fl && fl.flow > fl.rainHere, 'low in the ravine the flood is bigger than the rain falling there: it comes from upstream (' + (fl && fl.flow) + ' vs ' + (fl && fl.rainHere) + ')');
  await G(`WEB16.debug('flow')`); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '1-winter-front-flow.png') });
  await G(`WEB16.debug('rain')`); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '2-winter-front-rain.png') });

  /* spring bloom, summer trades and drought, autumn fruit */
  const sp = await J(`__yr(0,24*8)`); console.log('    spring', JSON.stringify(sp));
  const su = await J(`__yr(1,24*8)`); console.log('    summer', JSON.stringify(su));
  const au = await J(`__yr(2,24*8)`); console.log('    autumn', JSON.stringify(au));
  ok(su.cnt.trades / (24 * 8) > .7 && su.cnt.front === 0, 'summer is the trade wind (' + su.cnt.trades + ' of ' + (24 * 8) + ' hours) with no fronts');
  ok(sp.bloom > su.bloom && sp.bloom > au.bloom, 'spring blooms most (' + sp.bloom + ' vs summer ' + su.bloom + ', autumn ' + au.bloom + ')');
  ok(su.water < sp.water && su.green < sp.green, 'summer dries the land and browns it (water ' + su.water + ' vs ' + sp.water + ', green ' + su.green + ' vs ' + sp.green + ')');
  ok(su.litter > sp.litter, 'summer drought drops leaves (litter ' + su.litter + ' vs ' + sp.litter + ')');
  ok(au.fruit > sp.fruit, 'autumn is the fruit season (' + au.fruit + ' vs spring ' + sp.fruit + ')');
  const fog = await J(`(()=>{WEB16.setRegime('trades',true);WEB16.W.spd=.6;WEB16.W.dirFrom=Math.PI*.25;const F=WEB16.F,N=WEB16.N;let ww=0,wn=0,le=0,ln=0;for(let i=0;i<N;i++){if(!F.land[i])continue;const s=WEB16.sideOf(i),d=WEB16.fogDripAt(i);if(s>.3){ww+=d;wn++}else if(s<-.3){le+=d;ln++}}return{windward:wn?+(ww/wn).toFixed(3):0,lee:ln?+(le/ln).toFixed(3):0}})()`);
  ok(fog.windward > fog.lee * 2, 'the trade-wind cloud sea drips fog on the windward slopes, not the lee (' + fog.windward + ' vs ' + fog.lee + ')');
  await G(`WEB16.debug('green')`); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '3-autumn-green.png') });

  /* calima: heat and dust */
  const before = await J(`(()=>{const I=isl119();return WEB16.at(I.cx,I.cz)})()`);
  const ca = await J(`__yr(1,40,'calima')`); console.log('    calima', JSON.stringify(ca));
  const after = await J(`(()=>{const I=isl119();return WEB16.at(I.cx,I.cz)})()`);
  ok(ca.dust > .05 && ca.tMax > su.tMax, 'calima brings dust and heat (dust ' + ca.dust + ', hottest ' + ca.tMax + ' vs ' + su.tMax + ' C)');

  /* years differ */
  const yrs = await J(`(()=>{const s=new Set();for(let k=0;k<40;k++){WEB16.W.yearN=-1;dayCount+=32;WEB16.tick(1);s.add(WEB16.W.year)}return[...s]})()`);
  ok(yrs.length >= 3, 'years differ (' + yrs.join(', ') + ')');

  /* save and load */
  const rt = await J(`(()=>{const a=WEB16.at(P.x,P.z),reg=WEB16.W.reg,yr=WEB16.W.year;const d=extSave();const has=!!d.web16;WEB16.F.water.fill(0);extLoad(d);const b=WEB16.at(P.x,P.z);return{has,reg,reg2:WEB16.W.reg,yr,yr2:WEB16.W.year,w:a.water,w2:b.water}})()`);
  ok(rt.has && rt.reg === rt.reg2 && rt.yr === rt.yr2 && Math.abs(rt.w - rt.w2) < .02, 'save and load keep the weather and the field (' + JSON.stringify(rt) + ')');

  /* play: a winter front, walking on the stick; the old rain visuals follow the weather where you stand */
  await G(`(dayCount=Math.floor((dayCount-1)/32)*32+27,wxRoll('storm'),WEB16.debug(null),1)`);
  await page.evaluate(() => window.__padAxis(1, -1)).catch(() => {});
  await page.waitForTimeout(9000);
  await page.evaluate(() => window.__padAxis(1, 0)).catch(() => {});
  const pl = await J(`({st:WEB16.state(),wx:{kind:WX.kind,r:+WX.r.toFixed(3),rT:+WX.rT.toFixed(2),sT:+WX.sT.toFixed(2),s:+WX.s.toFixed(2),fog:+WX.fog.toFixed(2)},wind:+windNow().toFixed(2)})`); console.log('    play', JSON.stringify(pl));
  ok(pl.st.reg === 'front' && (pl.wx.kind === 'rain' || pl.wx.kind === 'storm' || pl.wx.kind === 'snow') && pl.wx.rT + pl.wx.sT > .05 && pl.wx.r > 0, 'in a front the rain falls where you stand (' + pl.wx.kind + ')');
  ok(pl.st.msPerFrame < 1.5, 'the field costs little per frame (' + pl.st.msPerFrame + ' ms)');
  await page.screenshot({ path: path.join(OUT, '4-playing-in-a-front.png') });
  ok(!pl.st.err && !errors.length, 'no page errors ' + (pl.st.err || '') + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
