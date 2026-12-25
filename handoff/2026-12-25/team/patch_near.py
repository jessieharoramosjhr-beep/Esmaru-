# who is near: seventeen people share the graphics chip (055zzz7b), and hair goes when its person goes (055zzz6za)
import sys
W=sys.argv[1]
f=W+'/source/main/055zzz6za-strand-hair.js'; s=open(f,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
rep("""  function modelOf(e, origins) {""","""  /* give a head of hair back (PEOPLE16, when its person makes way for someone nearer) */
  function drop(name) { const e = sets.get(name); if (!e || e.state !== 1) return; for (const k of ['near', 'far']) if (e[k]) { gl.deleteBuffer(e[k].vb); gl.deleteBuffer(e[k].ib); } e.state = 0; e.near = e.far = e.model = null; sets.delete(name); }
  function modelOf(e, origins) {""")
rep("""Object.assign(api, { set, draw,""","""Object.assign(api, { set, drop, draw,""")
open(f,'w',encoding='utf-8').write(s)
f=W+'/source/main/055zzz7b-people.js'; s=open(f,encoding='utf-8').read()
rep("""   Frame rules: drawn within 22 m (10 m on phones); past 1.7 m a lighter list of triangles over the same points; loaded once,
   freed when nobody has seen them for two minutes; a draw allocates nothing.""","""   Frame rules: drawn within 22 m (10 m on phones); past 1.7 m a lighter list of triangles over the same points; loaded before they
   are near enough to be drawn, fourteen at a time at most (seven on phones), the farthest making way; a draw allocates nothing.""")
rep("""e = { name, state: 0, J: null, used: 0,""","""e = { name, state: 0, J: null, used: 0, d: 1e9, drawn: -1e9, at: 1e9,""")
rep("""    e.gpu.length = e.tex.length = 0; e.hands = null; e.face = null; e.state = 0;
  }""","""    e.gpu.length = e.tex.length = 0; e.hands = null; e.face = null; e.state = 0; e.keep = false; if (typeof STRAND16 !== 'undefined' && STRAND16.drop) STRAND16.drop(e.name);
  }""")
rep("""  /* ---------- her first days: everyone is there from the first frame ----------""","""  /* ---------- who is near ----------
     Each of them is 4 MB of model and 8 to 16 MB of pictures on the graphics chip, so they are not all kept. Three times a second, and at once
     after a cut, everyone within 46 metres (26 on a phone) who has a model of their own is looked for, in view or not, and the nearest one
     still missing is sent for: they are there before they are near enough to be drawn with it. When the room is full the farthest makes
     way, never someone nearer than the newcomer, and never her family while they sit at supper. */
  const room = () => low() ? 7 : 14, reach = () => low() ? 26 : 46; let looked = 0, eyeX = 1e9, eyeZ = 0, want = null, wantD = 0, busy = 0, kept = 0, table = false;
  const wear = n => { if (typeof STRAND16 !== 'undefined' && STRAND16.on()) STRAND16.set(n); };
  function space(d) { let n = 0, out = null; for (const e of api.sets.values()) if (e.state > 0) { n++; if (e.state === 1 && !e.keep && (!out || e.d > out.d)) out = e; } if (n < room()) return true; if (!out || out.d < d + 5) return false; free(out); return n <= room(); }
  function weigh(dn, x, z, dead) {
    const d = dn ? Math.hypot(x - camEx, z - camEz) : 1e9; if (d > reach()) return; const f = PEOPLEHAIR16.fileOf(dn); if (!f || !OWN.has(f)) return; const e = api.sets.get(f);
    if (e && e.state) { if (d < e.d) e.d = d; if (e.state === 1) e.used = performance.now(); } else if (!dead && d < wantD) { want = f; wantD = d; }
  }
  function release() { kept = 0; for (const e of api.sets.values()) e.keep = false; }
  api.near = function () {
    const now = performance.now(); want = null; wantD = 1e9; busy = 0; for (const e of api.sets.values()) { e.d = now - e.drawn < 700 ? e.at : 1e9; if (e.state === 2) busy++; }   /* whoever was drawn a moment ago counts, listed below or not */
    if (typeof ents !== 'undefined') for (const e of ents) if (e && e.type === 'villager' && e.v) weigh(e.v.dna, e.x, e.z, e.dead);
    if (typeof C117 !== 'undefined' && C117.cast) for (const a of C117.cast) weigh(a.dna, a.x, a.z);
    if (want && !busy && !coming && space(wantD)) { get(want); wear(want); }
    if (kept) { const t = !!document.getElementById('table16'); if (table && !t || !t && now - kept > 60000) release(); table = t; }
  };

  /* ---------- her first days: everyone is there from the first frame ----------""")
rep("""e.keep = true; if (typeof STRAND16 !== 'undefined' && STRAND16.on()) STRAND16.set(n); await e.wait;""","""e.keep = true; kept = performance.now(); wear(n); await e.wait;""")
rep("""function () { for (const e of api.sets.values()) e.keep = false; return next.apply(this, arguments); }""","""function () { release(); return next.apply(this, arguments); }""")
rep("""painted++; const now = performance.now(); if (now - swept < 9000) return; swept = now;
    for (const e of api.sets.values()) if (e.state === 1 && !e.keep && now - e.used > 120000) free(e);""","""painted++; const now = performance.now(), cut = Math.abs(camEx - eyeX) + Math.abs(camEz - eyeZ) > 14; eyeX = camEx; eyeZ = camEz;
    if ((cut || now - looked > 340) && wanted()) { looked = now; try { api.near(); } catch (x) { api.err = String(x && x.message || x); } }
    if (now - swept < 9000) return; swept = now; for (const e of api.sets.values()) if (e.state === 1 && !e.keep && now - e.used > 300000) free(e);""")
rep("""    const e = get(name); e.used = performance.now(); if (e.state !== 1 || dist > api.range()) return null;""","""    let e = api.sets.get(name); if (!e || !e.state) { if (!space(dist)) return null; e = get(name); } e.used = e.drawn = performance.now(); e.at = dist; if (dist < e.d) e.d = dist; if (e.state !== 1 || dist > api.range()) return null;""")
open(f,'w',encoding='utf-8').write(s); print('patched')
f=W+'/tests/people-look.cjs'; s=open(f,encoding='utf-8').read()
rep("// node tests/people-look.cjs [lab|supper]...:","// node tests/people-look.cjs [lab|near|supper]...:")
rep("// supper: Lisuna's birthday","// near: everyone with a model of their own stands in one long row. Those nearest her are fetched, never more than the room allows (fourteen,\n//   seven on a phone), the farthest make way as she walks down the row, and nothing is asked for twice.\n// supper: Lisuna's birthday")
rep("async function atSupper(browser){","""async function whoIsNear(browser){
  const {ctx,page,errors,ev}=await open(browser,'/index.html?charlab&lisuna',{width:200,height:150},()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
  await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
  const N=await ev(`(()=>{const L=[...PEOPLE16.own].filter(n=>n!=='ralena-young');while(L.length<17)L.push(L[L.length-5]);window.__row=L.map((n,i)=>({type:'villager',x:camEx+3+i*2.5,y:0,z:camEz,v:{dna:{uid:70000+i,castId:'orig.'+n}}}));window.__ask=0;const f0=window.fetch;window.fetch=function(u){if(/people.*[.]bin/.test(u))window.__ask++;return f0.apply(this,arguments)};ents.push(...window.__row);return new Set(L).size})()`);
  const walk=async()=>{for(let i=0;i<60;i++){const w=await ev(`(()=>{PEOPLE16.near();return [...PEOPLE16.sets.values()].some(e=>e.state===2)})()`);if(!w&&i>1)break;await page.waitForTimeout(120)}return ev(`[...PEOPLE16.sets.values()].filter(e=>e.state===1).map(e=>e.name)`)};
  const at=x=>ev(`(()=>{const d=${x}-(window.__at||0);window.__at=${x};for(const e of window.__row)e.x-=d;return 0})()`),row=await ev('window.__row.map(e=>e.v.dna.castId.slice(5))');
  await ev('S.quality=0;0');const few=await walk(),want=[...new Set(row.slice(0,9))].slice(0,7);console.log('  phone, start of the row:',few.join(' '));
  ok(few.length<=7&&want.every(n=>few.includes(n)),'on a phone the seven nearest are fetched, and no more');
  await at(40);const end=await walk();console.log('  phone, end of the row:',end.join(' '));ok(end.length<=7&&end.includes(row[16]),'she walks on: the far ones make way for whoever is near now');
  await ev('S.quality=2;0');const all=await walk();ok(all.length===Math.min(N,14),'a stronger machine keeps up to fourteen');const asked=await ev('window.__ask');await walk();ok(await ev('window.__ask')===asked,'and asks for nobody twice');
  ok(!(await ev(ERR)).length&&!errors.length,'near: no errors');await ctx.close();
}
async function atSupper(browser){""")
rep("process.argv.slice(2):['lab','supper']","process.argv.slice(2):['lab','near','supper']"); rep("{lab:inLab,supper:atSupper}","{lab:inLab,near:whoIsNear,supper:atSupper}")
open(f,'w',encoding='utf-8').write(s); print('test added')
