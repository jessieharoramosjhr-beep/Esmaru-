/* One story begun after another in the same game, each on an island of its own, as somebody does who leaves one and starts anew. Without a browser, about a minute.
   What the last island had standing (walls, barrels, fires that stop a body: HH.solid16) must not be in the way of the next one: on 30 Dec 2026 it was, and the landing found no room for the beds.
     node tests/story-after-story.cjs [seed …]      BUNDLE=… for another build */
const bundle = process.env.BUNDLE || 'game/hollow-hearth.js', g = require('./node-island.cjs')({ bundle }), { ev } = g; let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const seeds = process.argv.slice(2).length ? process.argv.slice(2) : [829348951, 1658697902, 488046842, 905357006, 1317395793, 146744733, 976093684, 1805442635, 905357006];
/* somebody takes a step: that is when the shapes of this island are laid */
const step = () => ev(`(()=>{moveBody(P,0,0,0,.25,1.6);return HH.solid16.n})()`);
for (const s of seeds) { try { g.story(+s); const n = step(), e = ev('HH.solid16.err'); ok(!e, 'island ' + s + ': the story begins; ' + n + ' shapes stop a body' + (e ? ' ' + e : '')); } catch (e) { let n = '?'; try { n = step(); } catch (_) {} ok(false, 'island ' + s + ': ' + String(e.message).slice(0, 160) + ' (' + n + ' shapes)'); } }
/* and everybody at home can still get out: from inside each house to a place in front of it */
const out = ev(`(()=>CAMP70.homes.map(h=>{let c=null;for(let r=1;r<5&&!c;r++)for(let dx=-r;dx<=r&&!c;dx++)for(let dz=-r;dz<=r&&!c;dz++)for(const y of [h.y+1,h.y+2])if(!c&&standOK(Math.floor(h.x+h.W/2)+dx,y,Math.floor(h.z+h.D/2)+dz))c={x:Math.floor(h.x+h.W/2)+dx+.5,y:y+.02,z:Math.floor(h.z+h.D/2)+dz+.5};return !!(c&&campaignParcelSpot70(h.x+h.W+2,h.z+h.D+2,12,c))}))()`);
ok(out.length && out.every(v => v), 'from inside every whole house one can walk out (' + out.join(', ') + ')');
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
