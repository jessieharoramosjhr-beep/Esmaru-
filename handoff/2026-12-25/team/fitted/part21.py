p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("      normals(s); if (late()) yield;\n    }\n    normals(s);\n  }","""      normals(s); if (late()) yield;
    }
    normals(s); if (late()) yield;
    /* no crumples: a point that turns away from all its neighbours goes to their middle */
    for (let r = 0; r < 6; r++) { let any = 0; for (let i = 0; i < n; i++) { const m = d[i + 1] - d[i], o = i * ST; if (!m) continue; let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; for (let q = d[i]; q < d[i + 1]; q++) { const e = l[q] * ST; x += v[e]; y += v[e + 1]; z += v[e + 2]; a += v[e + 3]; b += v[e + 4]; c += v[e + 5]; } const g = (a * v[o + 3] + b * v[o + 4] + c * v[o + 5]) / (Math.hypot(a, b, c) || 1), w = Math.hypot(a, b, c) / m; T[i * 3] = 9; if (g > .86 && w > .80) continue; any = 1; T[i * 3] = x / m; T[i * 3 + 1] = y / m; T[i * 3 + 2] = z / m; } if (!any) break; for (let i = 0; i < n; i++) if (T[i * 3] < 8) { const o = i * ST; for (let c = 0; c < 3; c++) v[o + c] = mix(v[o + c], T[i * 3 + c], .8); } normals(s); if (late()) yield; }
  }""")
open(p,'w').write(s)
