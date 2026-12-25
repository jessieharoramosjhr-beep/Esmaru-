p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
s=s.replace("const tape = (o, line, clip) => o.tape.push((x, y, z, w) => Math.min(.009 * K - Math.abs(line(x, y, z, w)), clip ? clip(x, y, z, w) : 9));",
"const tape = (o, line) => o.tape.push((x, y, z, w) => { const f = line(x, y, z, w), e = .002; return .012 * K - Math.abs(f) / Math.max(.35, Math.hypot(line(x + e, y, z, w) - f, line(x, y + e, z, w) - f) / e); });")
s=s.replace("yb = M.yA - .030 * K, H = M.yE - yb","yb = M.yA - .038 * K, H = M.yE - yb")
s=s.replace("f += uneven * K * ((noise(x * 11 + seed, y * 11, z * 11) - .5) * .010 + (noise(x * 34 + seed, y * 34, z * 34) - .5) * .007 + (noise(x * 90, y * 90, z * 90 + seed) - .5) * .0035); }",
"f += uneven * K * ((noise(x * 11 + seed, y * 11, z * 11) - .5) * .010 + (noise(x * 31 + seed, y * 31, z * 31) - .5) * .006); }")
s=s.replace("""    s.t = out;
  }
  /* the rim:""","""    s.t = out;
    /* a knife runs on: take the corners out of the cut line */
    const E = s.cut, v = s.v, at = new Map(), L = []; for (let q = 0; q < E.length; q++) { let k = at.get(E[q]); if (k === undefined) { at.set(E[q], k = L.length); L.push([E[q], 0, 0, 0, 0]); } const b = E[q ^ 1] * ST, l = L[k]; l[1] += v[b]; l[2] += v[b + 1]; l[3] += v[b + 2]; l[4]++; }
    for (let r = 0; r < 3; r++) { if (r) { for (const l of L) l[1] = l[2] = l[3] = 0; for (let q = 0; q < E.length; q++) { const l = L[at.get(E[q])], b = E[q ^ 1] * ST; l[1] += v[b]; l[2] += v[b + 1]; l[3] += v[b + 2]; } }
      for (const l of L) if (l[4] === 2) { const o = l[0] * ST, x = l[1] / 2 - v[o], y = l[2] / 2 - v[o + 1], z = l[3] / 2 - v[o + 2], d = x * v[o + 3] + y * v[o + 4] + z * v[o + 5]; l[5] = v[o] + (x - d * v[o + 3]) * .5; l[6] = v[o + 1] + (y - d * v[o + 4]) * .5; l[7] = v[o + 2] + (z - d * v[o + 5]) * .5; } for (const l of L) if (l[4] === 2) { const o = l[0] * ST; v[o] = l[5]; v[o + 1] = l[6]; v[o + 2] = l[7]; } }
  }
  /* the rim:""")
open(p,'w').write(s)
