p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("if (v[o + 7] < .5 || v[o + 8] < v[o + 6] * q ) continue; const bn = Math.floor(v[o + 9] + .02), y = v[o + 1] + (O[bn] || O[0])[1]; if (y > O[1][1] + .10 * r.D.H / 1.75) {","const bn = Math.floor(v[o + 9] + .02), y = v[o + 1] + (O[bn] || O[0])[1], up = y > O[1][1] + .10 * r.D.H / 1.75; if (!(up && m === 15 && y < O[13][1]) && (v[o + 7] < .5 || v[o + 8] < v[o + 6] * q)) continue; if (up) {")
# creases where it is bent together
rep("varying vec3 vN,vP;varying float vD;varying vec4 vE,vA,vB,vK;\n#define","varying vec4 vN;varying vec3 vP;varying float vD;varying vec4 vE,vA,vB,vK;\n#define")
rep("vN=normalize(R*aN.xyz);vP=p.xyz;","vec3 nw=normalize(R*aN.xyz),tl=A[1].xyz-B[1].xyz;float up=uO[int(aJ.x+.5)].y>uO[int(aJ.y+.5)].y?1.:-1.,arm=max(step(2.5,aJ.x)*step(aJ.x,6.5)+step(17.5,aJ.x),step(2.5,aJ.y)*step(aJ.y,6.5)+step(17.5,aJ.y));/* bent together (not apart) between two joints: short folds */vN=vec4(nw,smoothstep(.06,.62,mix(dot(tl,nw)*up,length(tl)*.7,min(arm,1.)))*min(1.,aW.x*aW.y*4.4));vP=p.xyz;")
rep("varying vec3 vN,vP;varying float vD;varying vec4 vE,vA,vB,vK;${FOGF}","varying vec4 vN;varying vec3 vP;varying float vD;varying vec4 vE,vA,vB,vK;${FOGF}")
rep("g=normalize(vN);","g=normalize(vN.xyz);")
rep("a*=uAlpha;if(a<.42)discard;","a*=uAlpha;if(a<.42)discard;float cr=vN.w*(1.-step(3.5,kind))*step(8.,abs(vE.z)*400.);if(cr>.02){float q=vE.y*230.+sin(vE.x*31.)*1.5+sin(vE.x*83.+vE.y*40.)*.7,w=sin(q);b.y+=cos(q)*cr*.55;b.x+=cos(q)*cr*.14*sin(vE.x*31.);oc*=1.-cr*.42*(.5-.5*w);}")
open(p,'w').write(s)
