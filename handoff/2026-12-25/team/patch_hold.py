import sys
f=sys.argv[1]+'/source/main/055zzz7b-people.js'; s=open(f,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep("""  function hold(chapter, root) {
    const go = chapter.frame, dark = document.createElement('div'), until = performance.now() + 9000;""","""  /* And the place itself. When a scene opens, the ground round it is still being put together, nearest piece first, a few thousandths of a
     second a picture: raw blocks showed in the house walls, and at supper a crate stood where Ralena sits. So the first pictures are drawn
     behind the dark, where the building may take its time, and it lifts once nothing within 44 metres is waiting (2.6 seconds at most, two
     pictures at least). Her family may already be talking: voices in the dark, then the table. */
  let painted = 0;
  const raw = () => { let n = 0; for (const i of dirtyChunks) { const c = chunks[i]; if (c && Math.hypot((c.cx + .5) * CH - camEx, (c.cz + .5) * CH - camEz) < 44) n++; } return n; };
  function hold(chapter, root) {
    const go = chapter.frame, dark = document.createElement('div'), until = performance.now() + 9000; let from = -1, late = 0;""")
rep("""if (!api.ready() && performance.now() < until) { api.held++; return; } chapter.frame = go; dark.style.opacity = 0; setTimeout(() => dark.remove(), 1000); return go.apply(this, arguments); }; return chapter;""",
"""const now = performance.now(); if (!api.ready() && now < until) { api.held++; return; } if (from < 0) { from = painted; late = now + 2600; }
      const n = painted - from; while (n && raw() && performance.now() - now < 24) if (!processDirty(1)) break;
      if (n >= 3 && !raw() || n >= 2 && now > late || now > late + 6000) { api.first = { pictures: n, raw: raw() }; chapter.frame = go; dark.style.opacity = 0; setTimeout(() => dark.remove(), 1000); }
      return go.apply(this, arguments); }; return chapter;""")
rep("""return c && c.frame && !api.ready() ? hold(c, root) : c;""","""return c && c.frame ? hold(c, root) : c;""")
rep("""const now = performance.now(); if (now - swept < 9000) return; swept = now;""","""painted++; const now = performance.now(); if (now - swept < 9000) return; swept = now;""")
open(f,'w',encoding='utf-8').write(s)
f=sys.argv[1]+'/tests/people-look.cjs'; s=open(f,encoding='utf-8').read()
rep("""// supper: Lisuna's birthday on the virtual Xbox pad. Everyone at the table is there from the first picture she sees; shots in qa/people-look.""",
"""// supper: Lisuna's birthday on the virtual Xbox pad. Everyone at the table is there from the first picture she sees, and so is the place:
//   the dark lifts only when no ground near her is still raw blocks (supper-0.jpg is the first thing she sees); shots in qa/people-look.""")
rep("""  for(const [t,name] of [[12,'supper-1']""","""  await page.waitForFunction(()=>!document.querySelector('#arriving16'),null,{timeout:60000});const first=await ev('PEOPLE16.first');console.log('  when the dark lifted:',JSON.stringify(first));
  ok(first&&first.pictures>=2&&first.raw===0,'the houses and the ground were finished before she could see them');await page.screenshot({path:path.join(OUT,'supper-0.jpg'),type:'jpeg',quality:88,timeout:120000});
  for(const [t,name] of [[12,'supper-1']""")
open(f,'w',encoding='utf-8').write(s); print('patched')
