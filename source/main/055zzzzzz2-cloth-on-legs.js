/* ===================== [CLOTH ON LEGS v1.0] legcloth16 · skirts, wraps and tunics rest on the legs under them =====================
   Jessie, 23 Dec 2026: "really level up the walking and the running". With whole strides (055zzzzzz1) a leg came straight
   through the front of a long dress, and short wraps already had holes where the thigh went through them.

   What it does, all in the people's vertex shader, so it costs no work per person per frame on the processor:
   - Cloth that hangs from the hips is held off both legs: at its own height each point asks how far the thigh, shin and heel
     reach there and lies on them, front cloth on the front of the leg and back cloth on the back.
   - Below a knee that pushes the front out the cloth hangs straight down again, and behind a raised heel the same, so a skirt
     falls from the leg instead of swinging out as a board. Between the hip and what holds it out it is pulled tight. It turns
     about the waist as it goes, so it lifts and does not stretch.
   - The same rule carries it over the lap when someone sits, kneels or crouches. The old hold (each side of the skirt turning
     with its thigh, 023) stays for people lying down and for riders.
   - The radius of each person's own legs is read once from their mesh when it is built. Long skirts get enough rows to bend.

   Not to be mixed up with CLOTH16 (055zzz7c), which draws what the Keilan wear; this is for the ordinary people's skirts and tunics.
   Research and limits: docs/MOVEMENT.md, "Cloth on the legs". Falls back to the old cloth if the shader cannot be patched. */
HH.legcloth16 = (() => {
  'use strict';
  const { abs, max, min, floor, hypot, ceil } = Math;
  const API = { ver: '1.0', on: true, patched: 0, err: null };
  const A0 = 'mat4 M1=boneAt(aB);', A1 = 'float fx=aB-floor(aB+.02);wp.xyz+=uSw*fx*2.4;wp.y+=length(uSw)*fx*.5;', A2 = 'void main(){float w=aJ.y;';
  const HEAD = tex => `uniform vec4 uLegR,uLegH;
vec3 jointAt(float id){${tex ? 'return texture2D(uBoneTex,vec2(.875,(floor(id+.5)+.5)/max(uBoneN,1.))).xyz;' : 'return uB[int(id+.5)][3].xyz;'}}
float legCos(vec3 H,vec3 K){vec3 d=H-K;return d.y/max(length(d),.001);}
/* how far along f the leg stands out past this point of the cloth, at the cloth's own height */
float legOut(vec3 q,vec3 L,float r,vec2 f){vec2 d=L.xz-q.xz;float e=abs(d.x*f.y-d.y*f.x);return dot(d,f)+(e<r?sqrt(r*r-e*e):(r-e)*1.25);}
/* the same for a foot, which is wider across than the gap between two columns of the cloth: flat for w each side of its middle */
float footOut(vec3 q,vec3 L,float r,vec2 f,float w){vec2 d=L.xz-q.xz;float e=max(0.,abs(d.x*f.y-d.y*f.x)-w);return dot(d,f)+(e<r?sqrt(r*r-e*e):(r-e)*1.25);}
/* cloth of length h from the waist, pulled tight to a point E out and D down, and hanging straight from there: how far out, how far down */
vec2 hold16(float h,float E,float D){if(E<=0.)return vec2(0.,h);float L=max(length(vec2(E,D)),.04);return h<L?vec2(E,D)*(h/L):vec2(E-(h-L)*.16,D+(h-L)*.985);}
vec2 legHold(vec2 best,vec3 q,float wy,vec3 H,vec3 K,vec3 A,vec2 f,float sc,float gap,vec2 fw){
  vec4 R=uLegR*sc+gap;float c=clamp(legCos(H,K),0.,1.),h=max(wy-q.y,.02*sc),u=clamp((H.y-q.y)/max(H.y-K.y,.02),0.,1.),v=clamp((K.y-q.y)/max(K.y-A.y,.02),0.,1.);
  /* the leg at the cloth's own height */
  float t=q.y>K.y?legOut(q,mix(H,K,u),u<.5?mix(uLegH.w*sc+gap,R.x,u*2.):mix(R.x,R.y,u*2.-1.),f):legOut(q,mix(K,A,v),mix(mix(R.y,R.z,min(v*3.,1.)),R.w,max(0.,v*1.5-.5)),f);
  t*=smoothstep(.1,.45,c);if(t>0.){float k=inversesqrt(1.+t*t/(h*h));if(t*k>best.x)best=vec2(t,h)*k;}
  /* pulled over the knee, and over the heel behind */
  vec2 g=hold16(h,legOut(q,K,R.y,f),wy-K.y-(R.y+.02*sc)*(1.-c));if(g.x>best.x)best=g;
  g=hold16(h,legOut(q,A,R.w+.045*sc*(1.-clamp(legCos(K,A),0.,1.)),f),wy-A.y);if(g.x>best.x)best=g;
  /* the foot (28 Dec): the heel stands 5.5 cm behind the ankle and the toes 12 cm before it, square to the shin, flat across (footOut), so a heel kicked up in a run lifts the back
     of a long hem and a foot swung forward the front, instead of coming through it */
  vec3 s=normalize(A-K),F3=vec3(fw.x,0.,fw.y),ft=F3*(-s.y)+vec3(0.,dot(s,F3),0.);
  vec3 P3=A-ft*(.055*sc)+s*(.04*sc);g=hold16(h,footOut(q,P3,.04*sc+gap,f,.04*sc),wy-P3.y);if(g.x>best.x)best=g;
  P3=A+ft*(.12*sc)+s*(.05*sc);g=hold16(h,footOut(q,P3,.042*sc+gap,f,.04*sc),wy-P3.y);if(g.x>best.x)best=g;
  return best;}
`;
  const BEFORE = A0 + 'float cl16=aB-floor(aB+.02),hang16=0.;if(bn<.5&&cl16>.012&&uLegR.x>0.)hang16=smoothstep(.55,.8,normalize(M1[1].xyz).y);';   /* only while the hips are upright: lying down keeps the old hold */
  const AFTER = A1 + 'if(hang16>0.){float sc=length(M1[0].xyz),fs=aPos.z<uLegH.z?-1.:1.,wy=M1[3].y+.09*sc;vec2 f=normalize(M1[2].xz)*fs,o=vec2(aPos.x/uLegH.x,(aPos.z-uLegH.z)/uLegH.y);' +
    'float gap=(.008+clamp(length(o)-1.,0.,.5)*.05)*sc;vec2 h16=vec2(0.,max(wy-wp.y,0.));' +
    'vec2 fw16=-normalize(M1[2].xz);h16=legHold(h16,wp.xyz,wy,jointAt(7.),jointAt(8.),jointAt(22.),f,sc,gap,fw16);h16=legHold(h16,wp.xyz,wy,jointAt(9.),jointAt(10.),jointAt(24.),f,sc,gap,fw16);' +
    'float k=hang16*smoothstep(-.03,.03,-aPos.y);if(h16.x>0.){wp.xz+=f*h16.x*k;wp.y+=(wy-h16.y-wp.y)*k;push16=h16.x*k/max(sc,.001);}}';

  function patch(vs) {
    if (typeof vs !== 'string' || vs.indexOf(A0) < 0 || vs.indexOf(A1) < 0 || vs.indexOf(A2) < 0 || vs.indexOf('uLegR') >= 0) return null;
    return vs.replace(A2, () => HEAD(vs.indexOf('uBoneTex') >= 0) + A2 + 'float push16=0.;').replace(A0, () => BEFORE)
      .replace('if(w>.001){wp=mix(wp,', () => 'w*=1.-hang16*step(bn,.5);if(w>.001){wp=mix(wp,').replace(A1, () => AFTER)
      /* cloth lying on a leg faces a little more the way it is pushed */
      .replace('vN=normalize(n1);', () => 'if(push16>.001)n1=normalize(n1)+vec3(normalize(M1[2].xz)*(aPos.z<uLegH.z?-1.:1.),0.).xzy*min(push16*1.6,.5);vN=normalize(n1);');
  }
  { const old = mkProg; mkProg = function (vs, fs) {
      const v = patch(vs); if (!v) return old.apply(this, arguments);
      try { const pr = old.call(this, v, fs); API.patched++; return pr; } catch (err) { API.err = String(err && err.message || err).slice(0, 400); console.warn('legcloth16', API.err); return old.apply(this, arguments); } }; }

  /* long pieces of hanging cloth get a row about every 8 cm, so they can bend over a knee */
  { const old = hQuad, P = [0, 0, 0, 0], N = [0, 0, 0, 0], C = [0, 0, 0, 0], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    hQuad = function (M, b, p, n, c) {
      if (b !== 0 || !HFX || HFX.k !== 'skirt') return old.apply(this, arguments);
      const span = max(abs(p[0][1] - p[1][1]), abs(p[3][1] - p[2][1])), rows = min(16, ceil(span / (.085 / min(1.2, max(.6, HU.res || 1)))));
      if (rows < 2) return old.apply(this, arguments);
      for (let i = 0; i < rows; i++) { const a = i / rows, z = (i + 1) / rows;
        P[0] = mix(p[0], p[1], a); P[1] = mix(p[0], p[1], z); P[2] = mix(p[3], p[2], z); P[3] = mix(p[3], p[2], a);
        N[0] = mix(n[0], n[1], a); N[1] = mix(n[0], n[1], z); N[2] = mix(n[3], n[2], z); N[3] = mix(n[3], n[2], a);
        C[0] = mix(c[0], c[1], a); C[1] = mix(c[0], c[1], z); C[2] = mix(c[3], c[2], z); C[3] = mix(c[3], c[2], a); old.call(this, M, b, P, N, C); } }; }

  /* the drawn legs of this person: thigh, knee, calf, ankle (metres, from the bone outward) */
  HH.on('buildHuman:filter', function (r) {
    try { const D = r && r.D, V = r && r.v; if (!D || !V || r.stride !== 16) return r;
      const l1 = D.thigh, l2 = D.shin, R = [0, 0, 0, 0, 0];
      for (let o = 0, e = r.n * 16; o < e; o += 16) { const b = floor(V[o + 9] + .02); if (b < 7 || b > 10) continue;
        const up = b === 7 || b === 9, u = -V[o + 1] / (up ? l1 : l2), z = abs(V[o + 2]), k = up ? (u > .35 && u < .65 ? 0 : u > .88 ? 1 : u > .05 && u < .3 && V[o + 2] < 0 ? 4 : -1) : (u < .1 ? 1 : u > .2 && u < .5 ? 2 : u > .75 && u < .95 ? 3 : -1);
        if (k >= 0 && z > R[k] && z < .2) R[k] = z; }
      const K = D.H / 1.75, d = [.088, .066, .068, .05, .1]; for (let i = 0; i < 5; i++) R[i] = min(.17 * K, max(R[i], d[i] * K * .8)); D.legR16 = R;
    } catch (err) { API.err = String(err); }
    return r;
  }, { id: 'buildHuman@legcloth16', owner: 'claude1', order: 33000, stage: 'buildHuman#59', direct: null });

  let D16 = null, ride = 0;
  { const old = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) { D16 = D; ride = o && o.ride ? 1 : 0; return old.apply(this, arguments); }; }
  { const old = rig97Upload; rig97Upload = function (pr) {
      const r = old.apply(this, arguments);
      try { const u = pr && pr.u; if (!u || !u.uLegR) return r; const D = D16, on = API.on && D && D.thigh && !ride ? 1 : 0; if (pr.cl16 === D && pr.cl16on === on) return r; pr.cl16 = D; pr.cl16on = on;
        if (!on) { gl.uniform4f(u.uLegR, 0, 0, 0, 0); return r; }
        const K = D.H / 1.75, R = D.legR16; if (R) gl.uniform4f(u.uLegR, R[0], R[1], R[2], R[3]); else gl.uniform4f(u.uLegR, .088 * K, .066 * K, .068 * K, .05 * K);
        gl.uniform4f(u.uLegH, max(.05, D.hipH || .19 * K), max(.05, (D.waM16 || D.waD || .13 * K) * 1.1), D.waZ16 || 0, R ? R[4] : .1 * K); } catch (err) { API.err = String(err); }
      return r; }; }
  /* The waist from the front and from the back. Jessie's sheet of 25 Dec showed an old man whose tunic "sits out like a shelf"
     behind. The girths taken on the made body (011) keep the point furthest from the middle of the body, front or back, and every
     tube round the waist used it on both sides, so a man with a belly got a back as deep as his belly and his tunic stood out
     behind him by a hand's breadth. A belly is in front: here the front and the back are measured apart once per person, the front
     stays where it is, and the back of the lower torso, the pelvis, belts, sashes and skirts comes in to the real back. */
  API.waist = true; const WAIST = new Map(); let inBuild = 0, curD = null;
  { const old = bodyDims; bodyDims = function (d, age) {
      const D = old.apply(this, arguments);
      try { if (D && d && d.uid && D.mbS && D.waD > 0) { const key = d.uid + ':' + d._v + ':' + ageBucket(age); let w = WAIST.get(key);
          if (!w) { w = { m: 1, z: 0 }; const S = mhbShape(d, age);
            if (S && S.J && S.P && MB && MB.gc) { const J = S.J, P = S.P, g = MB.gc, zc = (J.shL[2] + J.hpL[2]) / 2, hy = J.hpL[1]; let f = 0, b = 0;
              for (let i = 0; i < MB.n; i++) { const k = g[i]; if (k !== 0 && k !== 1 && k !== 7) continue; const y = P[i * 3 + 1]; if (y < hy - .3 || y > hy + .8) continue; const z = P[i * 3 + 2] - zc; if (z > f) f = z; if (-z > b) b = -z; }
              if (f > b * 1.04 && b > 0) w = { m: (f + b) / (2 * f), z: (b - f) / (2 * f), f, b }; }
            WAIST.set(key, w); if (WAIST.size > 400) WAIST.delete(WAIST.keys().next().value); }
          if (w.z) { D.waM16 = D.waD * w.m; D.waZ16 = D.waD * w.z; } }
        if (inBuild && !curD) curD = D; } catch (err) { API.err = String(err); }
      return D; }; }
  { const old = buildHuman; buildHuman = function () { inBuild++; const was = curD; curD = null; try { return old.apply(this, arguments); } finally { inBuild--; curD = was; } }; }
  /* each ring that goes round the waist: the same front, a back that comes in. Rings well above the waist (the chest) are left alone */
  { const old = hTube, NR = [];
    hTube = function (M, b, rings, colFn, o) {
      const D = HFX && HFX.D || curD;
      if (!API.waist || !D || !D.waZ16 || (b !== 0 && b !== 1) || !rings || !rings.length) return old.apply(this, arguments);
      const dz = D.waZ16, dr = D.waD - D.waM16, top = (D.torso || .5) * .5; NR.length = 0;
      for (let i = 0; i < rings.length; i++) { const r = rings[i]; let w = b === 0 ? 1 : max(0, 1 - max(0, r.y) / top); w *= min(1, max(0, (r.rz / D.waD - .45) / .45));
        NR.push(w > .001 ? Object.assign({}, r, { rz: max(r.rz * .5, r.rz - dr * w), cz: (r.cz || 0) + dz * w }) : r); }
      return old.call(this, M, b, NR.slice(), colFn, o); }; }
  try { if (QA102) window.LEGCLOTH16 = API; } catch (_) {}
  return API;
})();
/* ===================== [CLOTH ON LEGS v1.0] END ===================== */
