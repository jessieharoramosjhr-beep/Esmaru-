p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
rep("{float li=smoothstep(.0,.10,c.b/max(c.r,.02)-uUnd16.w);if(li>0.){vec3 sk=texture2D(uMap,uUnd16.xy,4.).rgb;","{vec3 sk=texture2D(uMap,uUnd16.xy,4.).rgb;float li=smoothstep(.035,.10,c.b/max(c.r,.02)-sk.b/max(sk.r,.02));if(li>0.){")
rep("yb = M.yA - .038 * K","yb = M.yA - (fem ? .026 : .038) * K")
rep("function cutter(M) {","function cutter(M, fem) {"); rep("c = cutter(M), sd = w.seed","c = cutter(M, w.fem), sd = w.seed")
rep("age: look.age, beads:","age: look.age, fem: look.fem, beads:")
rep("M.yA + .036 * K + .006 * K * Math.cos","M.yA + .044 * K + .006 * K * Math.cos")
rep("mat.green = b([.30, .38, .20]); mat.pale = b([.38, .42, .24]); mat.wood = b([.50, .38, .24]);","mat.green = put('rush', [.27, .31, .18], .3, .6, [.40, .36, .22]); mat.pale = put('rush', [.40, .40, .26], .3, .6, [.45, .37, .24]); mat.wood = put('leather', [.46, .35, .22], .3, .5);")
rep("mat.blue = put('cord', [.19, .35, .48], 0, .2);","mat.blue = put('cord', [.16, .29, .40], .3, .4);")
open(p,'w').write(s)
