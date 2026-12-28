/* tests/creator/stand-in.js: a drawer for CREATOR16 (055zzz7h) that needs nothing but MADE16 (055zzz7f): the head as it is worked out, in plain
   clay, lit from where the page says. With it the screen, the ring and the sliders can be built and tested while the photoreal drawer (MADEDRAW16,
   055zzz7g) is still being made, and a test of the controls stays quick. It knows the same names as MADEDRAW16 (docs/HEIR-CREATOR.md).
   How to use, in a page with window.__HH_TEST: __fix111.ev(<this file>); it hands itself to CREATOR16.use(). STANDIN16.off() takes it back. */
(() => {
  const m = MADE16, st = window.STANDIN16 = { ms: {}, pose: null, shows: [], lives: 0, slow: 0, can: { fr: 1, su: 1, mo: 1, tired: 1, lip: 1, tip: 1, grey: 1 } };
  let pr = null, vbP = null, vbN = null, ib = null, ni = 0, head = null, cur = null, bone = new Float32Array(3), yaw = 0; const TONE = [.26, .12, .058], O = new Float32Array(3);
  const place = (dn, age) => { const b = bodyDims(dn, age); O[0] = 0; O[1] = b.legLen + .075 * b.H / 1.75 + b.torso + b.neck; O[2] = 0; return 1; };
  function make() {
    if (pr) return; pr = mkProg('attribute vec3 aP;attribute vec3 aN;uniform mat4 uV;uniform vec4 uO;varying vec3 vN;varying vec3 vP;void main(){float c=cos(uO.w),s=sin(uO.w);vec3 p=vec3(c*aP.x+s*aP.z,aP.y,-s*aP.x+c*aP.z)+uO.xyz;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vP=p;gl_Position=uV*vec4(p,1.);}',
      'precision highp float;varying vec3 vN;varying vec3 vP;uniform vec3 uK,uT,uE;uniform vec2 uA;void main(){vec3 n=normalize(vN),e=normalize(uE-vP);float d=max(dot(n,uK),0.),w=max((dot(n,uK)+.35)/1.35,0.),h=pow(max(dot(n,normalize(uK+e)),0.),26.);vec3 c=uT*(uA.x*(.55+.45*n.y)*.8+uA.y*mix(w,d,.6)*1.5)+vec3(.05)*h*uA.y;gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}');
    const keep = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), t = m._.tri, k = m._.kind, l = []; for (let i = 0; i < t.length; i += 3) if (!(k && (k[t[i]] === 3 || k[t[i + 1]] === 3))) l.push(t[i], t[i + 1], t[i + 2]); ni = l.length; ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(l), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, keep); vbP = gl.createBuffer(); vbN = gl.createBuffer();
  }
  function send() { const keep = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ARRAY_BUFFER, vbP); gl.bufferData(gl.ARRAY_BUFFER, head.P, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, vbN); gl.bufferData(gl.ARRAY_BUFFER, head.N, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, keep); }
  Object.assign(st, {
    name: dn => 'made:' + dn.uid, wants: () => false, ready: () => !!cur, head: () => head, free() { cur = null; }, rename() {}, load: () => Promise.resolve(),
    show(dn, age, what) { st.shows.push(Object.keys(what).filter(k => what[k])); const go = () => { const t = performance.now(); make(); if (!head) head = m.newHead(); m.build(dn.face16, age, head); place(dn, age); send(); cur = dn; try { m.tone(dn.face16.skin.m, dn.face16.skin.b, TONE); } catch (_) {} st.ms.show = performance.now() - t; return true; }; return st.slow ? new Promise(r => setTimeout(() => r(go()), st.slow)) : Promise.resolve(go()); },
    live(dn, g) { if (g) { st.lives++; send(); } }, tone(dn, a, b) { m.tone(a, b, TONE); },
    toScreen(dn, x, y, z, v, out) { const c = Math.cos(yaw), s = Math.sin(yaw), X = c * x + s * z + O[0], Y = y + O[1], Z = -s * x + c * z + O[2], q = v.vp, w = q[3] * X + q[7] * Y + q[11] * Z + q[15]; out[0] = v.x + ((q[0] * X + q[4] * Y + q[8] * Z + q[12]) / w * .5 + .5) * v.w; out[1] = v.y + (.5 - (q[1] * X + q[5] * Y + q[9] * Z + q[13]) / w * .5) * v.h; out[2] = w; return out; }
  });
  const d0 = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, a, anim, mv, t, o, L) {
    if (!cur || dn !== cur || !CREATOR16.on || !L || !L.lab) return d0.apply(this, arguments); yaw = a; gl.useProgram(pr.p); enableAttrs(pr.a.aP, pr.a.aN); gl.bindBuffer(gl.ARRAY_BUFFER, vbP); gl.vertexAttribPointer(pr.a.aP, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, vbN); gl.vertexAttribPointer(pr.a.aN, 3, gl.BYTE, true, 4, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.uniformMatrix4fv(pr.u.uV, false, L.vp); gl.uniform4f(pr.u.uO, O[0], O[1], O[2], a); gl.uniform3f(pr.u.uK, L.lab.key[0], L.lab.key[1], L.lab.key[2]); gl.uniform3f(pr.u.uT, TONE[0] * L.sc[0], TONE[1] * L.sc[1], TONE[2] * L.sc[2]); gl.uniform3f(pr.u.uE, camEx, camEy, camEz); gl.uniform2f(pr.u.uA, L.amb, L.sunF); gl.disable(gl.CULL_FACE); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
  };
  st.off = () => { drawHumanMesh = d0; CREATOR16.use(null, null); }; CREATOR16.use(null, st); return 'stand-in';
})();
