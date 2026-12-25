p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep(", clay: L.cuff, clasp: L.strapClasp };",", clay: L.cuff };")
rep("      if (w.door && q === 0) {","""      /* Aulinai's ochre cord, tied with two knots that are bigger than her wrist is thin (055zzz6: "Her wrists are thinner than the knots") */
      if (w.wrist && q === 0) { const s = sheet(500), a0 = NL * .16, line = t => y + r(.056) - r(.006) * Math.cos((t - .16) * TAU); ribbon(s, onChart(C, 33, (t, k) => { k[0] = line(t); k[1] = t * NL; }, t => r(.0010 + .0030 * (.5 + .5 * Math.cos((t - .16) * TAU)))), { round: true, hw: r(.0028), mat: mat.ochre, closed: true, wave: .25 });
        for (const e of [0, .10]) { const g = a0 + e * NL, L = onChart(C, 2, (t, k) => { k[0] = line(g / NL) - .002 * t; k[1] = g; }, r(.0062)), N = [L.m[0], L.m[1], L.m[2]], X = [N[2], 0, -N[0]]; bead(s, L.p[0], L.p[1], L.p[2], [X[0] * .9, .42, X[2] * .9], N, r(.0088), r(.0074), .85, mat.ochre, L.w, 0); bead(s, L.p[0] + N[0] * r(.002), L.p[1], L.p[2] + N[2] * r(.002), [-X[0] * .6, .8, -X[2] * .6], N, r(.0080), r(.0058), .8, mat.ochre, L.w, 0); ribbon(s, onChart(C, 7, (t, k) => { k[0] = line(g / NL) - r(.004) - r(.030 + .012 * e * 10) * t; k[1] = g + NL * .03 * t * (e ? 1 : -1); }, t => r(.0050 - .0030 * t)), { round: true, hw: r(.0022), mat: mat.ochre, taper: 1 }); } s.fine = .5; add(s); }
      if (w.door && q === 0) {""")
open(p,'w').write(s)
s=open('sets.py').read()
s=s.replace("if __name__","""def K(s,x,y): return {'s':s,'x':x,'y':y}
R['g']=[P('willa-reed',None,shot(.5,K(6,0,-.52),40),shot(1.5,K(6,0,-.38),3),shot(.3,K(6,0,-.05),3),shot(.9,K(5,0,-.25),12,'surrender')),
 P('nessa-clay',None,shot(.3,K(5,0,-.42),40),shot(2.8,K(5,0,-.36),3),shot(1.4,K(5,0,-.36),3),shot(1.2,K(4,0,-.05),12,'kneel')),
 P('mira-vale',AUL,shot(.3,K(6,0,-.5),40),shot(2.6,K(4,0,-.3),3),shot(1.9,K(6,.0,.05),3),shot(-1.2,K(6,.0,.05),3))]
if __name__""",1); open('sets.py','w').write(s)
