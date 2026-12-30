/* ===================== [PHOTO SKIN 16] BEGIN · owner claudeA · HH.photoSkin16 =====================
   Skin a hand's breadth from the lens. The bodies of the game carry the relief one sees from a metre off; closer than that a hand looks like wax. Here, for a picture of the studio and nothing else, the
   skin gets what is there in life: the net of fine lines that crosses all skin (about a millimetre from line to line on the back of the hand, and a coarser net over it), the folds over the finger joints,
   redder knuckles and tips, a little unevenness of colour, and in pale skin the veins shining through.
   A shot asks for it: skin: 1 (how much, 0 to 1.5). It sits on the body in its own rest shape, so it stays where it is when the hand moves. Taught together with the lamps (03-light). Test: tests/photo-mode.cjs. */
HH.photoSkin16 = (() => {
  'use strict'; const S = HH.photo16, M = { err: null }; if (!S) return M;
  const GL = `uniform vec4 uSkD;uniform vec4 uSkJ[10];
float skR(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float skV(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(float(x),float(y),float(z)),o=vec3(skR(i+g),skR(i+g+19.1),skR(i+g+41.7)),d=g+o-f;float r=dot(d,d);if(r<a){b=a;a=r;}else if(r<b)b=r;}return sqrt(b)-sqrt(a);}
float skF(vec3 r){float s=0.;vec3 q=vec3(abs(r.x),r.y,r.z);for(int i=0;i<10;i++){if(float(i)>=uSkD.y)break;vec4 j=uSkJ[i];vec3 d=q-j.xyz;float w=exp(-d.y*d.y/(j.w*j.w)-d.z*d.z*.022-d.x*d.x*.010);if(w<.01)continue;float y=d.y+.018*d.z*d.z*sign(d.y)+(lsN3(r*.42+float(i))-.5)*1.9;s+=w*(pow(.5+.5*cos(y*3.3),3.)*.75+pow(.5+.5*cos(y*1.45+.4),6.));}return s;}
float skH(vec3 r){vec3 q=r*vec3(1.,.74,1.)+(lsN3(r*.55)-.5)*1.2;return .62*smoothstep(0.,.30,skV(q*.95))+.80*smoothstep(0.,.20,skV(q*.33+9.))+.35*lsN3(r*2.6)-3.6*skF(r);}
`;
  M.teachF = fs => { const E = 'c=mix(c,vec3(.135,.044,.064),vInjury.x*uInjury*.65);'; if (fs.indexOf(E) < 0 || fs.indexOf('float lsFold(') < 0 || fs.indexOf('dFdx(vP)') < 0 || fs.indexOf('lsN3(') < 0) return fs; const at = fs.search(/void\s+main\s*\(\s*\)/); if (at < 0) return fs;
    return fs.slice(0, at) + GL + fs.slice(at).replace(E, () => E + `if(uSkD.x>.001&&uKind<1.5&&vD<2.5){vec3 r=vec3(vR16.x,vInjury.z,vR16.y)*1000.;float k=uSkD.x*(1.-cl)*(1.-smoothstep(1.1,2.4,vD))*(uKind<.5?.45:1.),h=skH(r),fo=uKind<.5?0.:clamp(skF(r),0.,1.);
 vec3 x_=dFdx(vP),y_=dFdy(vP),r1=cross(y_,n),r2=cross(n,x_);float dt=dot(x_,r1);if(abs(dt)>1e-14)n=normalize(abs(dt)*n+sign(dt)*((skH(r+dFdx(r))-h)*r1+(skH(r+dFdy(r))-h)*r2)*.00010*k);
 float li=dot(c,vec3(.3,.59,.11)),pal=smoothstep(.34,.62,li),b1=lsN3(r*.10+3.),b2=lsN3(r*.31+7.),b3=lsN3(r*1.1);c*=1.+k*((b1-.5)*vec3(.05,.12,.15)+(b2-.5)*vec3(.05,.10,.10)+(b3-.5)*.07);c*=1.-k*fo*vec3(.16,.26,.28);
 float ve=abs(lsN3(vec3(r.x*.045,r.y*.014,r.z*.060)+5.)-.5)+abs(lsN3(r*.05+20.)-.5)*.35;ve=1.-smoothstep(.0,.085,ve);if(uKind>.5)c=mix(c,c*vec3(.86,.94,1.02),ve*k*mix(.22,.62,pal));ro=clamp(ro+k*(.05*b2-.02),.2,1.);oc*=1.-.30*k*fo;}`); };
  const J = new Float32Array(40); let n = 0;
  /* where the finger joints are in a body at rest */
  function joints(a) { n = 0; if (!a || !a.D || typeof rig97Origins !== 'function') return; const O = rig97Origins(a.D), put = (b, w) => { const o = O[b]; if (!o || n >= 10) return; J[n * 4] = abs(o[0]) * 1000; J[n * 4 + 1] = o[1] * 1000; J[n * 4 + 2] = o[2] * 1000; J[n * 4 + 3] = w; n++; }; const abs = Math.abs; for (const f of [44, 47, 50, 53]) { put(f + 1, 4.2); put(f + 2, 2.9); } put(42, 4.4); put(43, 3.6); }
  let was = -1; S.staged && S.staged.push(() => set());
  function set() { const s = S.shot, k = S.on && s && s.skin ? +s.skin : 0; if (!k && was <= 0) return; was = k; if (k) joints(S.cast[0]); const p0 = gl.getParameter(gl.CURRENT_PROGRAM); for (const pr of L116.progs) { const l = pr.u && pr.u.uSkD; if (!l) continue; gl.useProgram(pr.p); gl.uniform4f(l, k, n, 0, 0); if (n && pr.u['uSkJ[0]']) gl.uniform4fv(pr.u['uSkJ[0]'], J); } gl.useProgram(p0); }
  M.set = set; M.want = () => !!(S.on && S.shot && S.shot.skin);
  return M;
})();
/* ===================== [PHOTO SKIN 16] END ===================== */
