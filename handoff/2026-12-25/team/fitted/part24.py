p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("for (const p of whole) for (const L of joined(","for (const p of whole.slice(0, 1)) for (const L of joined(")
rep("smoothstep(.16,.26,-kb)","smoothstep(.06,.15,-kb)")
rep("back.w.set(W, i * NB); }","back.w.set(W, i * NB); }\n      { const G = yield* skinG(M), P = back.p; for (let e = 0; e < 2; e++) { for (let i = 0; i < 25; i++) { const o = i * 3; if (near(G, P[o], P[o + 1], P[o + 2], back.m[o], back.m[o + 1], back.m[o + 2], .05)) for (let c = 0; c < 3; c++) { P[o + c] = HIT[1 + c] + HIT[4 + c] * r(.0016); back.m[o + c] = HIT[4 + c]; } } for (let k = 0; k < (e ? 1 : 4); k++) for (const A of [P, back.m]) for (let c = 0; c < 3; c++) { let was = A[c]; for (let i = 1; i < 24; i++) { const o = i * 3 + c, x = A[o]; A[o] = x * .5 + (was + A[o + 3]) * .25; was = x; } } } }")
rep("for (let e = 0; e < 2; e++) for (let c = 0; c < 3; c++) { let was = L.m[c]; for (let i = 1; i + 1 < L.n; i++) { const o = i * 3 + c, x = L.m[o]; L.m[o] = x * .5 + (was + L.m[o + 3]) * .25; was = x; } }","for (let e = 0; e < 4; e++) for (const A of e < 2 ? [L.m, P] : [L.m]) for (let c = 0; c < 3; c++) { let was = A[c]; for (let i = 1; i + 1 < L.n; i++) { const o = i * 3 + c, x = A[o]; A[o] = x * .5 + (was + A[o + 3]) * .25; was = x; } }")
open(p,'w').write(s)
s=open('sets.py').read()
s=s.replace("if __name__","""R['h']=[P('nessa-clay',None,shot(.3,K(5,0,-.42),40),shot(3.0,K(4,0,-.3),3)),P('mira-vale',None,shot(1.2,K(1.8,0,.25),40,'kneel'),shot(-.9,K(6,.0,.02),3)),
 P('nessa-clay',kid(9),shot(.5,K(2.6,0,.15),40),shot(1.4,K(2.6,0,.15),14,'surrender')),P('toma-fen',None,shot(.4,K(2.7,0,-.24),40),shot(3.6,K(2.7,0,-.24),12,'run')),
 P('oren-clay',None,shot(.4,K(2.7,0,-.24),40),shot(1.0,K(5,0,.97),3)),P('ivo-reed',None,shot(.4,K(2.7,0,-.24),40),shot(2.6,K(2.7,0,-.24),12,'surrender'))]
if __name__""",1); open('sets.py','w').write(s)
