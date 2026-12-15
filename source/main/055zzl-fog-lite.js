/* ===================== [FOG LITE 16] BEGIN · lead · THE CLOUD SEA, CHEAPER, SAME LOOK =====================
   055zzl-fog-lite.js, FOGLITE16 (window.FOGLITE16). Owner: lead.
   Why: Jessie: "Make sure to give fog the smart illusion update as well." The cloud sea (FOG119, 039) is drawn as 5/8/13
   horizontal slices through the cloud band, plus 0/3/5 mist slices, every one of them a 150-285 m blended quad. Each
   fragment reads the noise texture up to nine times. The cost is fill rate, and the frame allocated arrays (the slice list,
   colours, a sort with a closure) every frame.
   The illusions, all measured against the original in tests/fog-lite.cjs (cost per pass and a picture difference):
   1. Fewer slices, without the steps showing. A slice's height is pushed up and down per pixel by a smooth noise (up to
      +-0.3 of the slice spacing). The density is sampled at that height, so the flat layers become rolling ones and the
      "contour lines" of too few slices melt away. Beer-Lambert opacity already scales with the slice spacing, so the total
      thickness of the cloud stays the same.
   2. The billow lighting (three texture reads for the slope normal and the self-shadow) only where you can see it: within
      90 m at medium quality, 140 m at high. Past that the fog colour takes most of it anyway.
   3. Fewer slices when the cloud is thin (light cloud needs fewer layers), on phones (6 band and 2 mist at most), and
      when the dynamic resolution scaler (055zzc) is at its floor and the frame is still slow.
   4. No allocation: the slice list, the order and the colours live in typed arrays; the sort is an insertion sort.
   Research: slice-based volume rendering trades slice count for banding; jittering the sample position along the ray
   hides banding at the cost of a little noise (a standard technique in real-time volumetrics, e.g. Hillaire, "Physically
   based sky, atmosphere and cloud rendering in Frostbite", 2016; Schneider, "The real-time volumetric cloudscapes of
   Horizon Zero Dawn", SIGGRAPH 2015). Here the jitter is a smooth noise fixed to the world, so it reads as rolling cloud,
   not grain, and it does not flicker.
   Off with S.foglite16 = false (the original pass draws). FOGLITE16.state(). */
const FOGLITE16 = (() => {
  const ST = { on: true, slices: 0, band: 0, mist: 0, ms: 0, gpuMs: 0, measure: false, err: null, lod: 0 };
  if (typeof fog9Draw !== 'function' || typeof fog9Prog !== 'function') return { ST, state: () => ST };
  const orig = fog9Draw;
  const SL = new Float32Array(32 * 3), ORD = new Int32Array(32), KEY = new Float32Array(32), SUN = new Float32Array(3), AMB = new Float32Array(3);
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  let prog = null;
  /* the lite program: the FOG119 shader with three edits, read from the original as it is built */
  function liteProg() {
    if (prog) return prog;
    const saved = FOG119.prog, sb = FOG119.buf, mk = mkProg; let vs = null, fs = null;
    try { FOG119.prog = null; mkProg = function (a, b) { vs = a; fs = b; return { p: null, u: {}, a: {} }; }; fog9Prog(); } finally { mkProg = mk; FOG119.prog = saved; if (sb && FOG119.buf !== sb) { gl.deleteBuffer(FOG119.buf); FOG119.buf = sb; } }
    if (!fs) throw new Error('no fog source');
    const edits = [
      ['uniform float uMode,uStep,uQ,uFogN,uFogF,uR,uBm;', 'uniform float uMode,uStep,uQ,uFogN,uFogF,uR,uBm,uJit,uLod;'],
      ['vec2 p=vW.xz;vec4 H=f9H(p);float g=uF9C.z+H.r*uF9C.w;float d=vW.y-g;', 'vec2 p=vW.xz;float yJ=vW.y+(texture2D(uF9N,p*.043+vec2(.31,.17)).a-.5)*uStep*uJit;vec4 H=f9H(p);float g=uF9C.z+H.r*uF9C.w;float d=yJ-g;'],
      ['bot=uF9B.x+sh*.45,y=vW.y;', 'bot=uF9B.x+sh*.45,y=yJ;'],
      ['float nl=.75;if(uQ>.5){', 'float nl=.75;if(uQ>.5&&dist<uLod){'],
    ];
    for (const [a, b] of edits) { if (fs.indexOf(a) < 0) throw new Error('fog source changed: ' + a.slice(0, 40)); fs = fs.replace(a, b); }
    /* the far branch: keep the look close to the near one (a soft fixed slope light instead of the computed one) */
    fs = fs.replace('}else lk=.6+.4*hgt;', '}else if(uQ>.5){lk=1.-clamp((1.-hgt)*.4,0.,.75);}else lk=.6+.4*hgt;'); /* far: the slope light at its average (nl .75) */
    prog = mkProg(vs, fs); return prog;
  }
  function count(Q) {
    const F = FOG119; let band = Q.band, mist = Q.mist;
    band = Math.max(4, Math.round(band * Math.min(1, .5 + F.dens * .45)) - (band >= 13 ? 3 : band >= 8 ? 2 : 0));
    if (ios || S.phone1202 === true) { band = Math.min(band, 6); mist = Math.min(mist, 2); }
    try { const s = SMOOTH16.state(); if (s.scale <= s.min + .01 && s.fpsEma < 42) { band = Math.max(4, band - 2); mist = Math.max(0, mist - 1); } } catch (_) {}
    return [band, mist];
  }
  let CNT = [0, 0];
  function lite() {
    const F = FOG119; if (!F.on || F.noSlices || !F.hm || IN.on || (typeof CAS !== 'undefined' && CAS.on) || P.headWater || F.dens < .02) { ST.slices = 0; return; }
    const pr = liteProg(), u = pr.u, Q = fog9Q(), q = Math.max(0, Math.min(2, S.quality ?? 1)), sk = skyState(), sd = sunDir();
    gl.useProgram(pr.p); enableAttrs(pr.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0); fog9Uniforms(pr);
    const day = Math.max(0, Math.min(1, (sd[1] - .02) * 5)), moon = (1 - day) * .16, sm = (day * 1.05 + moon) * (.75 + .25 * sk.lvl);
    for (let i = 0; i < 3; i++) { SUN[i] = sk.sc[i] * sm; AMB[i] = (sk.hor[i] * .55 + sk.top[i] * .25 + .2 * sk.lvl) * (.35 + .65 * sk.lvl); }
    const far = bmOn ? 300 : (FARS[S.dist] || 66), R = bmOn ? 300 : Math.min(285, Math.max(150, far * 3.6)), lod = q >= 2 ? 140 : 90;
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uSunC, SUN); gl.uniform3fv(u.uAmbC, AMB); gl.uniform3fv(u.uFogC, sk.hor);
    gl.uniform1f(u.uFogN, far * .42 * (1 - .24 * Math.min(1, F.dens))); gl.uniform1f(u.uFogF, far); gl.uniform1f(u.uQ, q); gl.uniform1f(u.uR, R); gl.uniform1f(u.uBm, bmOn ? 1 : 0);
    gl.uniform1f(u.uLod, lod); ST.lod = lod;
    CNT = count(Q); const band = CNT[0], mist = CNT[1]; let n = 0; const b0 = F.y0 - 1.6, b1 = F.y1 + .4;
    for (let i = 0; i < band; i++) { SL[n * 3] = b0 + (b1 - b0) * (i + .5) / band; SL[n * 3 + 1] = 0; SL[n * 3 + 2] = (b1 - b0) / band; n++; }
    if (mist && F.mist + F.dens > .05) { const m0 = SEA + .35, m1 = b0 - .1; for (let i = 0; i < mist; i++) { SL[n * 3] = m0 + (m1 - m0) * (i + .5) / mist; SL[n * 3 + 1] = 1; SL[n * 3 + 2] = (m1 - m0) / mist; n++; } }
    /* back to front: farthest from the eye's height first (insertion sort, no closure) */
    for (let i = 0; i < n; i++) { const k = Math.abs(SL[i * 3] - camEy); let j = i - 1; while (j >= 0 && KEY[j] < k) { KEY[j + 1] = KEY[j]; ORD[j + 1] = ORD[j]; j--; } KEY[j + 1] = k; ORD[j + 1] = i; }
    const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.DEPTH_TEST);
    for (let k = 0; k < n; k++) { const i = ORD[k]; gl.uniform1f(u.uSY, SL[i * 3]); gl.uniform1f(u.uMode, SL[i * 3 + 1]); gl.uniform1f(u.uStep, SL[i * 3 + 2]); gl.uniform1f(u.uJit, SL[i * 3 + 1] > .5 ? .5 : .6); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    gl.depthMask(true); if (wasC) gl.enable(gl.CULL_FACE); if (!wasB) gl.disable(gl.BLEND);
    ST.slices = n; ST.band = band; ST.mist = mist; F.st.slices = n;
  }
  fog9Draw = function () {
    const t0 = performance.now(); if (ST.measure) gl.finish(); const m0 = performance.now();
    ST.on = S.foglite16 !== false;
    if (!ST.on) orig.apply(this, arguments);
    else { try { lite(); } catch (e) { if (!ST.err) ST.err = String(e && e.message || e).slice(0, 200); prog = null; S.foglite16 = false; orig.apply(this, arguments); } }
    if (ST.measure) { gl.finish(); ST.gpuMs = ST.gpuMs * .8 + (performance.now() - m0) * .2; }
    const ms = performance.now() - t0; ST.ms = ST.ms * .9 + ms * .1; FOG119.st.ms = ms;
  };
  return { ST, state: () => Object.assign({}, ST, { gpuMs: +ST.gpuMs.toFixed(3), ms: +ST.ms.toFixed(3) }), reset() { ST.gpuMs = 0; ST.ms = 0; } };
})();
window.FOGLITE16 = FOGLITE16;
/* ===================== [FOG LITE 16] END ===================== */
