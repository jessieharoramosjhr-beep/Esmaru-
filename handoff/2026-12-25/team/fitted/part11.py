p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
rep("    /* beads and small things were built as part of the body","""    /* the linen painted on the supplied bodies is not Keilan (they had none): under their own clothes it is a band of hide in the garment's colour */
    if (LS.skin) { const skin0 = LS.skin; LS.skin = function () { if (LS.skin.p) return LS.skin.p; const mk = mkProg; mkProg = function (v, f) { const q = ' c=mix(c,vec3(.135,.044,.064)'; return mk.call(this, v, f.split(q).length === 2 ? f.replace(q, ' if(uKind>.5&&uKind<1.5&&uUnd16.a>.01)c=mix(c,uUnd16.rgb*(.45+.65*c.g),smoothstep(.52,.62,c.b/max(c.r,.02))*uUnd16.a);' + q).replace('uniform vec4 uGrain;', 'uniform vec4 uGrain,uUnd16;') : f); }; try { return LS.skin.p = skin0.apply(this, arguments); } finally { mkProg = mk; } }; }
    const under = e => { const pr = LS.skin && LS.skin.p, u = pr && pr.u.uUnd16; if (!u) return; gl.useProgram(pr.p); if (e) { const L = e.look.L, c = isw117Col(L.top && L.top !== 'bare' ? L.topC : L.skirt && L.skirt.c0, 'dark'); gl.uniform4f(u, c[0] * .8, c[1] * .8, c[2] * .8, 1); } else gl.uniform4f(u, 0, 0, 0, 0); };
    /* beads and small things were built as part of the body""")
rep("hide = m ? 2 : 1;","hide = m ? 2 : 1; if (m) under(e);")
rep("      const e = mine; mine = null; if (!e || !dn) return; L = L || {}; let R","      const e = mine; mine = null; if (!e || !dn) return; if (e.model) under(null); L = L || {}; let R")
rep("const f = PEOPLEHAIR16.fileOf(dn); if (!(f && PEOPLE16.own.has(f))) take(r, dn, age);","""const l = lookOf(dn, age).L, v = r.v, c = isw117Col(l.top && l.top !== 'bare' ? l.topC : l.skirt && l.skirt.c0, 'dark'); if (HMB.built && HMB.mats) for (const [a, b, m] of HMB.mats) if (m === 15) for (let i = a; i < b; i++) { const o = i * 16; if (v[o + 6] > .5 && v[o + 8] > v[o + 6] * .7) { const g = .8 * v[o + 7]; v[o + 6] = c[0] * g; v[o + 7] = c[1] * g; v[o + 8] = c[2] * g; } }
      const f = PEOPLEHAIR16.fileOf(dn); if (!(f && PEOPLE16.own.has(f))) take(r, dn, age);""")
rep("M.yA + .024 * K + .006 * K * Math.cos","M.yA + .036 * K + .006 * K * Math.cos")
open(p,'w').write(s)
