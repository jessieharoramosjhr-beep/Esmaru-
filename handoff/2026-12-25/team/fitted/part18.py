p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("/* of the arm only the top of the shoulder */ return M.G = yield* ground(B, [...on],","""/* of the arm only the top of the shoulder */
    /* hide is stiff: over the chest it goes in one round line, so the skin it is laid on is smoothed there first */
    const P = B.P.slice(), idx = [], at = new Map(), k = []; for (let i = 0; i < B.n; i++) { let w = 0; for (let e = 0; e < 6; e += 3) { const x = P[i * 3] - M.tips[e], y = P[i * 3 + 1] - M.tips[e + 1], z = P[i * 3 + 2] - M.tips[e + 2]; w = Math.max(w, 1 - sst(.022 * M.K, .060 * M.K, Math.hypot(x, y, z))); } if (w > .02 && !arm(i)) { at.set(i, idx.length); idx.push(i); k.push(w); } }
    const nb = idx.map(() => new Set()); for (let t = 0; t < T.length; t += 3) for (let q = 0; q < 3; q++) { const a = at.get(T[t + q]); if (a !== undefined) { nb[a].add(T[t + (q + 1) % 3]); nb[a].add(T[t + (q + 2) % 3]); } } if (late()) yield; const N = new Float32Array(idx.length * 3);
    for (let r = 0; r < 24; r++) { for (let i = 0; i < idx.length; i++) for (let c = 0; c < 3; c++) { let x = 0; for (const b of nb[i]) x += P[b * 3 + c]; N[i * 3 + c] = P[idx[i] * 3 + c] + (x / nb[i].size - P[idx[i] * 3 + c]) * .6 * k[i]; } for (let i = 0; i < idx.length; i++) for (let c = 0; c < 3; c++) P[idx[i] * 3 + c] = N[i * 3 + c]; if (late()) yield; }
    M.lift = 0; for (let e = 0; e < 6; e += 3) { let m = 0; for (let i = 0; i < idx.length; i++) { const o = idx[i] * 3; m = Math.max(m, P[o + 2] - B.P[o + 2]); } M.lift = Math.min(.007 * M.K, m); }
    return M.G = yield* ground(Object.assign({}, B, { P }), [...on],""")
rep("/ (.0009 * K * K)); q = Math.max(q, .0060 * K * w * r); }","/ (.0016 * K * K)); q = Math.max(q, (M.lift + .0006 * K) * w * r); }")
rep("[[y + r(.044), 1, .9, bare ? .0009 : .0060], [y - r(.046), -1, .6]]","bare ? [[y + r(.044), 1, .9], [y - r(.046), -1, .6]] : [[y - r(.046), -1, .6]]")
rep("v[o + 12] = q.mat; if ((i & 255) === 255 && late()) yield; }\n    cutOut(s);","v[o + 12] = q.mat; if (!q.free) v[o + 11] *= .52 + .48 * sst(M.yW + .040 * K, M.yW + .058 * K, v[o + 1]); if ((i & 255) === 255 && late()) yield; }\n    cutOut(s);")
open(p,'w').write(s)
