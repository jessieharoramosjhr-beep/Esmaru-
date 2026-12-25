import re
p='/home/user/Esmaru-/tools/hair/styles/temple-plaits.py'; s=open(p).read()
i=s.index("        m0, m1 = P.M.nl, P.far.nl; x_, N_, B_, W_ = braid(")
s=s[:i]+'''        m0, m1 = P.M.nl, P.far.nl; y, N_, B_, W_ = braid(P.M, H, x, W, ou, pitch=2.7, rows=96, tie=.012, tuft=.034, seed=21 + k); braid(P.far, H, x, W, ou, pitch=2.7, rows=30, tie=.012, tuft=.032, seed=21 + k)
        for j, f in enumerate(sets[k]):                                    # each shell sits in the plait, tied on with a turn of rush
            i = int(f * 90); n_ = unit(N_[i] + B_[i] * r.normal(0, .25)); tn = unit(y[i + 2] - y[i - 2]); shell(P, y[i] + n_ * (W_[i] * .30 + .0026 * K), unit(tn * r.choice([-1, 1]) + B_[i] * r.uniform(-.7, .7)), n_, r.uniform(.0098, .0128) * K, 31 + 7 * k + j)
            t = np.linspace(0, 1, 26)[:, None]; q = TAU * 2.1 * t; c = y[i] + tn * ((t - .5) * .0030 * K) + (N_[i] * np.cos(q) + B_[i] * np.sin(q)) * W_[i] * np.where(np.abs(np.cos(q)) > .7, .36, .50); tt = unit(np.gradient(c, axis=0)); n2 = unit(N_[i] * np.cos(q) + B_[i] * np.sin(q)); tube(P.M, c, (n2, np.cross(tt, n2)), .0009 * K, .0007 * K, 5, .05, 26, 4, layer=20, kind=CORD)
        P.loose.update({l: k + 1 for l in range(m0, P.M.nl)}); P.farloose.update({l: k + 1 for l in range(m1, P.far.nl)}); G.append(resample(np.concatenate([x, x[-1:] - [0, .03, 0]]), 6)[0]); rest += rests(P, x, nn, k + 1, .0062 * K, sh[1] + np.array([.035, .005, -.030, -.070]))
    # ---- which strands move what: four for the loose hair (front right, back right, back left, front left)
    mid = np.median(full[~front]); w = np.where(front, np.where(sg < 0, 3, 6), np.where(full >= mid, 4, 5))
    for j in range(3, 7):
        c = np.mean([resample(x[max(int(np.argmax(x[:, 1] < y0 + .02)), 0):], 6)[0] for x in X[w == j]], 0); G.append(c); fx = resample(c, 40)[0]; rest += rests(P, fx, H.lift(fx, 0.)[1], j, .012 * K, sh[1] + np.array([.045, .010, -.030, -.070] if j in (3, 6) else [.040, .0, -.050, -.100]))
    P.loose.update({l: int(w[k]) for l, k in own.items()}); P.farloose.update({l: int(w[k]) for l, k in fown.items()}); stray(P, list(Y), 80, out=(.003, .012), wander=.010)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + G; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0092, .0060, .0044], tip=[.0240, .0142, .0088], grey=0, a=[.56, .46, .33], b=[.30, .165, .085], cord=[.17, .118, .060]), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 126, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 126, .03], *rest], nb=[0, 0, 1, 1, 2, 2, 3, 4, 3, 5, 4, 6, 6, 5])
'''
s=s.replace("one = lambda *a: [np.concatenate(v) if False else v[0] for v in wound(H, X[k:k + 1], *a)]","one = lambda *a: [v[0] for v in wound(H, X[k:k + 1], *a)]")
open(p,'w').write(s)
