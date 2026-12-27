/* ===================== [DUST 16] BEGIN · owner claudeA · HH.dust16 =====================
   The dust a foot, a body set down or a shovel throws up. It used to be drawn as a flattened ball, which on a phone or a hard blow showed as a grey dish growing beside people's feet
   (a person knocked back moves fast, so it threw up the biggest one). Now each puff is a soft, thin cloud that hugs the ground, spreads, leans with the wind and is gone in a second.
   And only where there is dust to throw: dry sand, black sand, tilled or bare earth. Grass, rock and wet ground give none. [G] how much each ground gives; the kinds of ground are the island's own (038).
   022 still decides when a foot throws some and moves the puffs; this only draws them. Performance: one instanced draw, one typed array, nothing allocated per frame. */
HH.dust16 = (() => {
  const MAX = 160, D = new Float32Array(MAX * 8), R = { n: 0, err: null, dry: 1 }; let prog = null, quad = null, buf = null, room = false;
  /* how dusty the ground is just here: 0 grass and rock .. 1 dry sand */
  function dusty(x, z) { try { const wet = Math.min(1, (WX.r || 0) * 2.2); if (wet > .8) return 0; const h = groundY(Math.floor(x), Math.floor(z)); if (h != null && h + 1 < SEA + 1.1) return 0; return Math.max(0, fp119Soft(x, z) - .1) * (1 - wet); } catch (_) { return 0; } }
  function begin() { R.n = 0; }
  function add(d, k, s, br) {
    if (R.n >= MAX) return; if (d.q === undefined) { d.q = d.foot ? dusty(d.x, d.z) : .7; const g = g119At(d.x, d.z); d.dark = g ? Math.min(1, g.black * 1.2) : 0; d.seed = (d.x * 7.13 + d.z * 3.71) % 9; }
    if (d.q < .06) return; const o = R.n++ * 8, up = Math.min(1, k * 9), f = (1 - k) * (1 - k) * up * d.q; D[o] = d.x; D[o + 1] = d.y - .05; D[o + 2] = d.z; D[o + 3] = s * 1.5; D[o + 4] = .34 * f; D[o + 5] = br; D[o + 6] = d.dark; D[o + 7] = d.seed + k * .5;
  }
  function make() {
    prog = mkProg(`attribute vec2 aQ;attribute vec4 iP,iA;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vQ;varying vec4 vA;
void main(){vec3 V=uCam-iP.xyz;vec3 R=normalize(vec3(V.z,0.,-V.x)+vec3(.0001,0.,0.));vec3 w=iP.xyz+R*aQ.x*iP.w*1.35+vec3(0.,aQ.y*iP.w*.95,0.);vQ=aQ;vA=iA;gl_Position=uVP*vec4(w,1.);}`,
      `precision mediump float;varying vec2 vQ;varying vec4 vA;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=vec2(vQ.x,vQ.y*1.25-.42);float n=vn(vQ*2.3+vA.w)*.62+vn(vQ*5.1+vA.w*2.)*.38;float m=smoothstep(1.,.05,length(p)+(n-.5)*.75)*smoothstep(0.,.32,vQ.y);float a=m*(.45+.8*n)*vA.x;
vec3 c=mix(vec3(.66,.58,.46),vec3(.27,.25,.24),vA.z)*vA.y*(.86+.2*n);gl_FragColor=vec4(c*a,a);}`);
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1]), gl.STATIC_DRAW); buf = gl.createBuffer();
  }
  function draw() {
    const n = VX89.dust.length ? R.n : 0; if (!n || IN.on || bmOn || !IB.ext) return; if (!prog) make(); if (!prog || !prog.p) return; const ext = IB.ext, A = prog.a;
    gl.useProgram(prog.p); enableAttrs(A.aQ, A.iP, A.iA); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(A.aQ, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); if (!room) { gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW); room = true; } gl.bufferSubData(gl.ARRAY_BUFFER, 0, D);
    gl.vertexAttribPointer(A.iP, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 32, 16); ext.vertexAttribDivisorANGLE(A.iP, 1); ext.vertexAttribDivisorANGLE(A.iA, 1);
    gl.uniformMatrix4fv(prog.u.uVP, false, mVP); gl.uniform3f(prog.u.uCam, camEx, camEy, camEz); const b = gl.isEnabled(gl.BLEND), c = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); ext.vertexAttribDivisorANGLE(A.iP, 0); ext.vertexAttribDivisorANGLE(A.iA, 0);
    gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (c) gl.enable(gl.CULL_FACE); if (!b) gl.disable(gl.BLEND);
  }
  HH.on('drawAmbient:after', () => { try { draw(); } catch (e) { R.err = String(e && e.message || e).slice(0, 200); } finally { try { restoreProgE(); } catch (_) {} } }, { id: 'dust16@draw', owner: 'claudeA', order: 610 });
  /* splinters, crumbs of soil and sparks were cubes the size of a fist (14 cm). Now: chips of 1.5 to 4.5 cm, no two alike, and sparks of a few millimetres that burn out in a blink. */
  function shrink(from) { for (let i = from; i < parts.length; i++) { const p = parts[i], c = p.c, hot = c && c[0] > .95 && c[1] > .5 && c[2] < .7; if (hot) { p.s = .006 + Math.random() * .008; p.life *= .45; p.vx *= 1.6; p.vz *= 1.6; } else p.s = .015 + Math.random() * Math.random() * .03; } }
  { const was = burst; burst = function () { const n = parts.length, r = was.apply(this, arguments); shrink(n); return r; }; }
  { const was = burstCol; burstCol = function () { const n = parts.length, r = was.apply(this, arguments); shrink(n); return r; }; }
  return Object.assign(R, { begin, add, dusty });
})();
/* ===================== [DUST 16] END ===================== */
