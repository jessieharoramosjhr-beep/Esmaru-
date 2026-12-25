p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("v[o] = HIT[1] + dx * q; v[o + 1] = HIT[2] + dy * q; v[o + 2] = HIT[3] + dz * q; gap[i] = q;","{ let x = HIT[1] + dx * q - v[o], y = HIT[2] + dy * q - v[o + 1], z = HIT[3] + dz * q - v[o + 2]; if (!pass) { const nx = v[o + 3], ny = v[o + 4], nz = v[o + 5], m = (x * nx + y * ny + z * nz) * .75; x = x * .25 + nx * m; y = y * .25 + ny * m; z = z * .25 + nz * m; } v[o] += x; v[o + 1] += y; v[o + 2] += z; } gap[i] = q;")
open(p,'w').write(s)
