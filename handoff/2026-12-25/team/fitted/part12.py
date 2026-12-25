p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
a=s.index("    /* the linen painted on the supplied"); b=s.index("    /* beads and small things were built as part of the body")
s=s[:a]+r'''    /* the linen painted on the supplied bodies is not Keilan (they had none): while they wear their own clothes it takes the colour of the skin
       beside it, read from their own picture at one place below the throat (uUnd16: where, and on or off) */
    if (LS.skin) { const skin0 = LS.skin; LS.skin = function () { if (LS.skin.p) return LS.skin.p; const mk = mkProg; mkProg = function (v, f) { const q = ' c=mix(c,vec3(.135,.044,.064)'; return mk.call(this, v, f.split(q).length === 2 ? f.replace(q, ' if(uKind>.5&&uKind<1.5&&uUnd16.z>.5){float li=smoothstep(.0,.10,c.b/max(c.r,.02)-uUnd16.w);if(li>0.){vec3 sk=texture2D(uMap,uUnd16.xy,4.).rgb;c=mix(c,sk*(.90+.10*clamp(c.g*1.3,0.,1.)),li);cl*=1.-li;n=normalize(mix(n,ng,li));}}' + q).replace('uniform vec4 uGrain;', 'uniform vec4 uGrain,uUnd16;') : f); }; try { return LS.skin.p = skin0.apply(this, arguments); } finally { mkProg = mk; } }; }
    const under = e => { const pr = LS.skin && LS.skin.p, u = pr && pr.u.uUnd16; if (!u) return; gl.useProgram(pr.p); if (e && e.spot) gl.uniform4f(u, e.spot[0], e.spot[1], 1, .56); else gl.uniform4f(u, 0, 0, 0, 0); };
    /* and on the bodies without a model: skin above the waist, hide round the hips */
    function unlinen(r, dn, l) {
      const v = r.v, sk = skinCol(dn), q = sk[2] / sk[0] * 1.16 + .03, h = isw117Col(l.skirt && l.skirt.c0, 'dark'), O = rig97Origins(r.D); if (!HMB.built || !HMB.mats) return;
      for (const [a, b, m] of HMB.mats) { if (m !== 0 && m !== 15) continue; if (m === 15 && a > HMB.r[0] + (HMB.surf ? 1e9 : 0)) continue; for (let i = a; i < b; i++) { const o = i * 16; if (v[o + 7] < .5 || v[o + 8] < v[o + 6] * q || v[o + 8] < v[o + 6] * .62) continue; const bn = Math.floor(v[o + 9] + .02), y = v[o + 1] + (O[bn] || O[0])[1]; if (y > O[1][1] + .10 * r.D.H / 1.75) { v[o + 6] = sk[0]; v[o + 7] = sk[1]; v[o + 8] = sk[2]; v[o + 12] = 0; } else { v[o + 6] = h[0] * .7; v[o + 7] = h[1] * .7; v[o + 8] = h[2] * .7; } } }
    }
'''+s[b:]
a=s.index("const l = lookOf(dn, age).L, v = r.v, c = isw117Col("); b=s.index("      const f = PEOPLEHAIR16.fileOf(dn); if (!(f",a)
s=s[:a]+"unlinen(r, dn, lookOf(dn, age).L);\n"+s[b:]
rep("    const O = new Float32Array(78); J.origins.forEach((q, i) => { if (i < 26) O.set(q, i * 3); }); return { P: P.subarray(0, m * 3),","""    const O = new Float32Array(78); J.origins.forEach((q, i) => { if (i < 26) O.set(q, i * 3); });
    let spot = null, best = 1e9; const U16 = new Uint16Array(ab, o, l / 2), ty = O[40] - .035, tx = .03; for (let i = J.head; i < J.n; i++) { const v = I[i], dx = Math.abs(F[v * 12]) - tx, dy = F[v * 12 + 1] - ty, dz = F[v * 12 + 2] < O[41] ? 0 : .2, d = dx * dx + dy * dy + dz; if (d < best) { best = d; spot = [U16[v * 24 + 8] / 65535, U16[v * 24 + 9] / 65535]; } }
    return { spot, P: P.subarray(0, m * 3),""")
rep("e.body = modelBody(J, ab); e.state = 2;","e.body = modelBody(J, ab); e.spot = e.body.spot; e.state = 2;")
open(p,'w').write(s)
