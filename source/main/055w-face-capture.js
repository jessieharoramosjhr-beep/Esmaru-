/* [FACE CAPTURE v1.12.19] owner claudeA.
   Faces from Jessie's own face, filmed on a phone and measured frame by frame.

   The head everyone wears (010: the MakeHuman head, CC0) ships 34 expression shapes; the face used 12 of them (eyelids,
   wide eyes, jaw, smile, frown, brows up/down/inner, purse, retract, sneer, squint). Four more go in here, so a captured
   face has somewhere to go:
     12 grin    mouth-upward-retraction: the corners pulled up and back, the broad cheeky part of a real smile
     13 press   mouth-compression: lips pressed together (suspicion, held anger, holding back tears)
     14 fear    mouth-depression-retraction with the neck drawn taut: the stretched mouth of fright
     15 scrunch nose-compression: the nose and brows bunched in anger or disgust
   The shape texture grows from 512 to 1024 rows to hold 16 shapes; the body shader gains uX3 and reads the taller texture
   (patched as mkProg compiles it, like 022 patches the trees). Without vertex textures nothing changes.
   The new shapes also follow the old controls, so every face (not only captured ones) gains them: a big smile pulls
   the corners back, a hard frown presses the lips, fright stretches the mouth, rage bunches the nose.
   Face fields a face may now carry (from faceOf): grin, press, fear, scrunch, plus squint and sneer (010 had them, only
   laughing and being hit used them).
   Captured faces (CAPF below): Jessie's friendly, happy, sad, suspicious, surprised, scared and mad, each a looping take.
   Where they show (capPick): anger and fighting -> mad; fear, fleeing, surrender, flinching -> scared; hurt -> sad; grief and
   mourning -> sad, stronger; a friend nearby, waving, nodding -> friendly, softer; laughing -> happy; scoffing and someone
   who dislikes you close by -> suspicious. Being hit, knocked out, asleep or dead keep the game's own faces, and a speaking
   mouth keeps its speech. e._bfCap = 'surprised' (and e._bfCapS = strength) lets a scene or the lab ask for any of them.
   Tuning against the head: the broad smile limits how far the jaw opens (the two together tore the lips), and the
   captured squint counts only beyond the squint 010 already gives every smile.
   BFACE.cap = false turns captured faces off; BFACE.dbg = { all: [16 weights] } shows raw shapes (charlab checks). */
const BFACE = { on: true, cap: true, err: null, patched: false, xt: null, dbg: null };
{
  const NEW = [
    [['expr/mouth-upward-retraction', 1]],
    [['expr/mouth-compression', 1]],
    [['expr/mouth-depression-retraction', 1], ['expr/neck-platysma', .5]],
    [['expr/nose-compression', 1]]
  ];
  try { if (typeof MHX !== 'undefined' && MHX.length === 12) MHX.push(...NEW); } catch (e) { BFACE.err = 'mhx ' + e; }

  /* the shape texture, 16 shapes of 40 rows (5000 head vertices / 128 per row) */
  mhXTex = function () {
    if (HMH.xt !== undefined) return HMH.xt; HMH.xt = null;
    try {
      if (!HU.vtf || !mhInit()) return null;
      const n = MH.n, U = MHX.map(list => { const A = new Float32Array(n * 3); for (const [nm, f] of list) { const t = MH.T[nm]; if (!t) continue;
        for (let j = 0; j < t.i.length; j++) { const o = t.i[j] * 3; A[o] += t.o[j * 3] * t.s * f; A[o + 1] += t.o[j * 3 + 1] * t.s * f; A[o + 2] += t.o[j * 3 + 2] * t.s * f; } } return A; });
      let mx = 1e-6; for (const A of U) for (const v of A) mx = Math.max(mx, Math.abs(v));
      const W = 128, H = BFACE.patched ? 1024 : 512, D = new Uint8Array(W * H * 4).fill(128);
      U.forEach((A, u) => { if ((u + 1) * 40 > H) return; for (let i = 0; i < n; i++) { const r = Math.floor(i / W), c = i - r * W, o = ((u * 40 + r) * W + c) * 4;
        for (let k = 0; k < 3; k++) D[o + k] = Math.max(0, Math.min(255, Math.round(A[i * 3 + k] / mx * 127.5 + 127.5))); D[o + 3] = 255; } });
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
      for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      gl.activeTexture(gl.TEXTURE0); HMH.xt = tx; HMH.xs = mx; BFACE.xt = H;
    } catch (err) { console.warn('bface tex', err); BFACE.err = 'tex ' + err; HMH.xt = null; }
    return HMH.xt;
  };

  /* the body shader: one more uniform, the taller texture, four more shapes summed in */
  const oldMk = mkProg;
  mkProg = function (vs, fs) {
    if (BFACE.on && typeof vs === 'string' && vs.indexOf('uniform vec4 uX0,uX1,uX2,uXS;') >= 0 && vs.indexOf('(u*40.+r+.5)/512.') >= 0 && vs.indexOf('p+=vec3(-d.x*uXS.y') >= 0) {
      const v2 = vs.replace('uniform vec4 uX0,uX1,uX2,uXS;', 'uniform vec4 uX0,uX1,uX2,uX3,uXS;').replace('(u*40.+r+.5)/512.', '(u*40.+r+.5)/1024.')
        .replace('p+=vec3(-d.x*uXS.y', 'if(uX3.x>.001)d+=uX3.x*xmT(12.,id);if(uX3.y>.001)d+=uX3.y*xmT(13.,id);if(uX3.z>.001)d+=uX3.z*xmT(14.,id);if(uX3.w>.001)d+=uX3.w*xmT(15.,id);p+=vec3(-d.x*uXS.y');
      try { const pr = oldMk.call(this, v2, fs); BFACE.patched = true; try { HMH.xt = undefined; } catch (_) {} return pr; }
      catch (e) { BFACE.err = 'shader ' + e; BFACE.on = false; }
    }
    return oldMk.call(this, vs, fs);
  };
  try { if (HU.prog) { HU.prog = null; } } catch (_) {}

  /* drive the four new shapes every time a face is set */
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const z4 = [0, 0, 0, 0];
  function x3(dn) {
    const S2 = typeof FST !== 'undefined' ? FST.get(dn.uid) : null; if (!S2) return z4;
    const c = S2.c, t = S2.tO || {}, now = performance.now() / 1000, X = S2.x3 || (S2.x3 = { g: 0, p: 0, f: 0, s: 0, last: now });
    const dt = Math.min(.1, Math.max(0, now - X.last)); X.last = now; const k = Math.min(1, dt * 8), jaw = S2.jawO || 0;
    const sm = c.smile || 0, bi = c.browIn || 0, wide = c.wide || 0, brow = c.brow || 0;
    const g = t.grin ?? Math.max(0, sm - .25) * 1.1;
    let p = t.press ?? (Math.max(0, -bi - .4) * .5 + (sm < -.3 ? .3 : 0)); p *= 1 - Math.min(1, jaw * 3);
    const f = t.fear ?? (wide > .4 && brow > .3 ? .5 * wide : 0);
    const s = t.scrunch ?? Math.max(0, -bi - .6) * .6;
    X.g += (g - X.g) * k; X.p += (p - X.p) * k; X.f += (f - X.f) * k; X.s += (s - X.s) * k;
    return [cl(X.g, 0, 1), cl(X.p, 0, 1), cl(X.f, 0, 1), cl(X.s, 0, 1)];
  }
  const oldFu = faceUniforms;
  faceUniforms = function (pr, dn, age, opts) {
    const r = oldFu.apply(this, arguments);
    try {
      if (pr && pr.u && pr.u.uX3 && dn) {
        const D = BFACE.dbg && BFACE.dbg.all;
        if (D) { gl.uniform4f(pr.u.uX0, D[0], D[1], D[2], D[3]); gl.uniform4f(pr.u.uX1, D[4], D[5], D[6], D[7]); gl.uniform4f(pr.u.uX2, D[8], D[9], D[10], D[11]); gl.uniform4f(pr.u.uX3, D[12], D[13], D[14], D[15]); }
        else { const v = x3(dn); gl.uniform4f(pr.u.uX3, v[0], v[1], v[2], v[3]); }
      }
    } catch (e) { BFACE.err = 'uni ' + e; }
    return r;
  };
}

/* Jessie's captured faces (v1.12.19). Each is a short loop of the face controls measured from a phone video of Jessie
   holding the expression (blank face first, as the baseline), about 5 frames a second, played back and forth so a face
   keeps the small real movements of the take instead of freezing. Columns:
   brow, browIn, wide, jaw, smile, squint, grin, press, fear, scrunch.
   scared and mad: IMG_2397 (3.8-6.6 s, 8.6-11.9 s). friendly, happy, sad, suspicious, surprised: IMG_2399
   (6.4-12.6, 14.6-17.6, 22.6-28.8, 31.6-36.8, 40.2-42.4 s). Blinks were taken out: the game blinks on its own. */
const CAPF = {
    scared: { fps: 6, f: [[0.03,0.53,0.27,0.1,-0.53,0,0,0.15,0,0],[-0.04,0.61,0.32,0.1,-0.58,0,0,0.15,0,0],[-0.1,0.5,0.35,0.11,-0.58,0,0,0.15,0,0],[-0.18,0.69,0.47,0.15,-0.49,0,0,0,0,0],[-0.23,0.8,0.47,0.24,-0.44,0,0,0,0.28,0],[-0.31,0.94,0.48,0.25,-0.4,0,0,0,0.29,0],[-0.35,1,0.5,0.25,-0.38,0,0,0,0.3,0],[-0.35,1,0.5,0.27,-0.35,0,0,0,0.3,0],[-0.41,1,0.51,0.28,-0.3,0,0,0,0.3,0],[-0.42,1,0.54,0.27,-0.29,0,0,0,0.33,0],[-0.44,1,0.59,0.27,-0.36,0,0,0,0.35,0],[-0.51,1,0.68,0.22,-0.41,0,0,0,0.41,0],[-0.51,1,0.68,0.2,-0.49,0,0,0,0.41,0],[-0.51,1,0.66,0.2,-0.51,0,0,0.15,0.4,0],[-0.52,1,0.63,0.21,-0.53,0,0,0.15,0.38,0],[-0.5,1,0.61,0.22,-0.52,0,0,0.15,0.36,0],[-0.52,1,0.59,0.19,-0.51,0,0,0.15,0,0]] },
    mad: { fps: 6, f: [[-0.8,0.19,0,0.16,-0.53,0.12,0,0.15,0,0],[-0.68,0.25,0,0.19,-0.54,0.16,0,0.15,0,0],[-0.67,0.27,0,0.2,-0.56,0.17,0,0.15,0,0],[-0.67,0.27,0,0.24,-0.57,0.16,0,0,0,0],[-0.68,0.21,0,0.25,-0.57,0.16,0,0,0,0],[-0.76,0.03,0,0.25,-0.59,0.15,0,0,0,0],[-0.85,0.05,0,0.26,-0.59,0.14,0,0,0,0],[-0.88,0.03,0,0.28,-0.58,0.13,0,0,0,0],[-1,-0.07,0,0.28,-0.59,0.04,0,0,0,0],[-1,-0.31,0,0.17,-0.78,0,0,0.15,0,0],[-0.9,-0.55,0,0.16,-0.78,0,0,0.15,0,0],[-0.9,-0.66,0,0.16,-0.76,0,0,0.15,0,0.05],[-0.96,-0.77,0.02,0.16,-0.75,0,0,0.15,0,0.13],[-0.96,-0.82,0.04,0.16,-0.76,0,0,0.15,0,0.18],[-0.88,-0.78,0.08,0.16,-0.78,0,0,0.15,0,0.14],[-0.84,-0.81,0.1,0.16,-0.84,0,0,0.19,0,0.16],[-0.83,-0.94,0.13,0.16,-0.86,0,0,0.28,0,0.27],[-0.81,-1,0.14,0.15,-0.88,0,0,0.31,0,0.32],[-0.83,-1,0.13,0.15,-0.89,0,0,0.3,0,0.32],[-0.79,-0.94,0.01,0.22,-0.94,0,0,0.25,0.01,0.27]] },
    friendly: { fps: 5, f: [[-0.17,0.31,0.38,0,0.45,0,0,0,0,0],[-0.18,0.23,0.33,0,0.59,0,0.03,0,0,0],[-0.23,0.17,0.26,0,0.73,0,0.18,0,0,0],[-0.24,0.12,0.15,0,0.78,0,0.25,0,0,0],[-0.12,0.22,0,0,0.78,0.78,0.25,0,0,0],[-0.25,0.23,0,0,0.76,0.78,0.25,0,0,0],[-0.19,0.14,0,0,0.85,0.51,0.52,0,0,0],[-0.02,0.11,0,0,0.85,0.35,0.59,0,0,0],[0.01,0.09,0,0,0.83,0.28,0.55,0,0,0],[-0.09,0.1,0,0,0.79,0.22,0.45,0,0,0],[-0.16,0.16,0,0,0.69,0.17,0.4,0,0,0],[-0.1,0.19,0,0,0.65,0.15,0.36,0,0,0],[-0.04,0.14,0,0,0.67,0.14,0.36,0,0,0],[-0.08,0.03,0,0,0.79,0.14,0.36,0,0,0],[-0.25,0.17,0,0,0.87,0.72,0.4,0,0,0],[-0.25,0.17,0,0,0.91,0.72,0.5,0,0,0],[0.03,0.09,0,0,1,0.64,0.82,0,0,0],[0.04,0.1,0,0,1,0.51,0.87,0,0,0],[0.16,0.05,0,0,1,0.42,0.91,0,0,0],[0.11,0.06,0,0,1,0.39,0.91,0,0,0],[0.06,0.05,0,0,0.89,0.35,0.77,0,0,0],[-0.15,0.07,0,0,0.78,0.29,0.58,0,0,0],[-0.16,0.18,0,0,0.63,0.29,0.41,0,0,0],[0.09,0.29,0,0,0.57,0.49,0.18,0,0,0],[0.11,0.19,0,0,0.63,0.28,0.24,0,0,0],[-0,0.18,0,0,0.63,0.22,0.25,0,0,0],[-0.16,0.26,0,0,0.63,0.2,0.25,0,0,0],[-0.23,0.25,0,0,0.64,0.17,0.25,0,0,0],[-0.25,0.25,0,0,0.64,0.17,0.24,0,0,0],[-0.15,0.35,0,0,0.6,0.26,0.21,0,0,0]] },
    happy: { fps: 5, f: [[-0.25,-0.01,0,0.74,1,1,0.71,0,0,0],[-0.25,-0.05,0,0.75,1,1,0.95,0,0,0],[-0.25,-0.1,0,0.74,1,1,1,0,0,0],[-0.24,-0.2,0,0.75,1,1,1,0,0,0],[0.35,-0.2,0,0.76,1,1,1,0,0,0],[0.29,-0.2,0,0.77,1,1,1,0,0,0],[0.27,-0.2,0,0.82,1,1,1,0,0,0],[0.41,-0.2,0,0.85,1,1,1,0,0,0],[0.03,-0.2,0,0.89,1,0.94,1,0,0,0],[1,-0.2,0,0.89,1,0.64,1,0,0,0],[1,-0.2,0,0.89,1,0.64,1,0,0,0],[1,-0.2,0,0.89,1,0.65,1,0,0,0],[0.18,-0.2,0,0.85,1,1,1,0,0,0],[-0.25,-0.08,0,0.8,1,1,1,0,0,0],[-0.25,-0.12,0,0.72,1,1,0.83,0,0,0],[-0.25,-0.06,0,0.53,1,0.88,0.35,0,0,0]] },
    sad: { fps: 5, f: [[-0.29,-0.25,0.34,0,-0.36,0,0,0.02,0,0],[-0.38,-0.32,0.25,0.04,-0.42,0,0,0.02,0,0],[-0.41,-0.38,0.15,0.19,-0.45,0,0,0.14,0,0],[-0.5,-0.24,0.04,0.19,-0.5,0,0,0.14,0,0],[-0.55,0.22,0,0.14,-0.54,0,0,0.15,0,0],[-0.52,-0.1,0,0.14,-0.61,0,0,0.15,0,0],[-0.52,-0.19,0,0.15,-0.63,0,0,0.15,0,0],[-0.53,-0.2,0,0.17,-0.61,0,0,0.15,0,0],[-0.55,0.19,0.05,0.17,-0.6,0,0,0.15,0,0],[-0.56,0.21,0.31,0.15,-0.61,0,0,0.15,0,0],[-0.57,0.2,0.45,0.15,-0.63,0,0,0.15,0,0],[-0.58,0.24,0.55,0.18,-0.67,0,0,0.15,0,0],[-0.58,0.23,0.55,0.21,-0.67,0,0,0.15,0.33,0],[-0.56,0.12,0.46,0.19,-0.67,0,0,0.15,0,0],[-0.56,0.13,0.26,0.18,-0.65,0,0,0.15,0,0],[-0.33,0.54,0,0.23,-0.6,0.34,0,0,0,0],[-0.26,0.49,0,0.21,-0.56,0.17,0,0.15,0,0],[-0.41,0.41,0,0.2,-0.56,0.04,0,0.15,0,0],[-0.49,0.37,0,0.19,-0.62,0,0,0.15,0,0],[-0.56,0.33,0,0.2,-0.66,0,0,0.15,0,0],[-0.58,0.21,0.08,0.21,-0.68,0,0,0.15,0.05,0],[-0.58,0.2,0.11,0.21,-0.72,0,0,0.15,0.06,0],[-0.59,0.21,0.12,0.21,-0.73,0,0,0.15,0.07,0],[-0.61,0.33,0.18,0.2,-0.73,0,0,0.15,0,0],[-0.64,0.48,0.18,0.19,-0.73,0,0,0.15,0,0],[-0.69,0.38,0.15,0.19,-0.71,0,0,0.15,0,0],[-0.69,0.34,0.15,0.17,-0.68,0,0,0.15,0,0],[-0.68,0.32,0.16,0.15,-0.71,0,0,0.15,0,0],[-0.65,0.35,0.16,0.15,-0.69,0,0,0.15,0,0],[-0.66,0.4,0.16,0.16,-0.64,0,0,0.15,0,0],[-0.24,0.42,0,0.22,-0.64,0.25,0,0.15,0,0]] },
    suspicious: { fps: 5, f: [[-0.58,-1,0.34,0,-0.71,0,0,0.55,0,0.32],[-0.58,-1,0.37,0,-0.85,0,0,0.51,0,0.32],[-0.59,-1,0.39,0,-0.85,0,0,0.48,0,0.32],[-0.56,-1,0.39,0,-0.81,0,0,0.38,0,0.32],[-0.52,-1,0.32,0,-0.8,0,0,0.32,0,0.32],[-0.49,-1,0.28,0.08,-0.83,0,0,0.19,0,0.32],[-0.53,-1,0.28,0.08,-0.87,0,0,0.15,0,0.32],[-0.57,-1,0.3,0.07,-0.88,0,0,0.15,0,0.32],[-0.58,-1,0.3,0.07,-0.89,0,0,0.15,0,0.32],[-0.59,-1,0.29,0.07,-0.9,0,0,0.15,0,0.32],[-0.62,-1,0.26,0.09,-0.92,0,0,0.15,0,0.32],[-0.62,-1,0.25,0.1,-0.92,0,0,0.15,0,0.32],[-0.58,-1,0.24,0.1,-0.92,0,0,0.15,0,0.32],[-0.57,-1,0.23,0.11,-0.92,0,0,0.15,0,0.32],[-0.48,-1,0.22,0.11,-0.92,0,0,0.15,0,0.32],[-0.44,-1,0.22,0.13,-0.99,0,0,0.15,0,0.32],[-0.44,-1,0.16,0.13,-1,0,0,0.15,0,0.32],[-0.4,-1,0.16,0.09,-1,0,0,0.15,0,0.32],[-0.43,-1,0.16,0.07,-1,0,0,0.15,0,0.32],[-0.43,-1,0.19,0.07,-1,0,0,0.15,0,0.32],[-0.5,-1,0.21,0.12,-1,0,0,0.15,0,0.32],[-0.64,-1,0.21,0.13,-1,0,0,0.15,0,0.32],[-0.67,-1,0.22,0.15,-1,0,0,0.15,0,0.32],[-0.68,-0.95,0.24,0.15,-0.98,0,0,0.15,0,0.28],[-0.64,-0.86,0.24,0.16,-0.93,0,0,0.15,0,0.21],[-0.64,-0.89,0.23,0.15,-0.85,0,0,0.15,0,0.24],[-0.69,-0.98,0.23,0.14,-0.84,0,0,0.15,0,0.3]] },
    surprised: { fps: 5, f: [[1,1,0,0.29,-0.08,0.12,0,0,0,0],[1,1,0,0.13,0.04,0,0,0.36,0,0],[0.97,1,0.5,0.13,0.05,0,0,0.27,0,0],[0.68,1,0.68,0.18,0.04,0,0,0.19,0,0],[0.62,1,0.78,0.18,0.03,0,0,0.13,0,0],[0.5,1,0.8,0.2,0.01,0,0,0.1,0,0],[0.28,1,0.86,0.21,0,0,0,0.08,0,0],[0.18,1,0.86,0.15,-0.06,0,0,0,0,0],[0.18,1,0.85,0.1,-0.06,0,0,0,0,0],[0.18,1,0.85,0.09,-0.06,0,0,0,0,0],[0.16,1,0.84,0.08,-0.06,0,0,0,0,0]] }
};
const CAPK = ['brow', 'browIn', 'wide', 'jaw', 'smile', 'squint', 'grin', 'press', 'fear', 'scrunch'];
function capSample(key, uid, now) {
  const C = CAPF[key]; if (!C) return null; const n = C.f.length; if (n < 2) return null;
  const per = (n - 1) / C.fps, ph = (now + ((uid || 0) * 2.371) % 50) % (2 * per), x = (ph < per ? ph : 2 * per - ph) * C.fps;
  const i = Math.min(n - 2, Math.floor(x)), u = x - i, a = C.f[i], b = C.f[i + 1], out = {};
  for (let j = 0; j < CAPK.length; j++) out[CAPK[j]] = a[j] + (b[j] - a[j]) * u;
  return out;
}
/* which captured face a moment calls for, and how strongly; null keeps the game's own face */
function capPick(e, o, f) {
  if (!BFACE.cap || !e || !f || f.dead || f.lid >= 1) return null;
  if (e._bfCap) return [e._bfCap, e._bfCapS || 1];                       /* scenes and the character lab */
  const L = e._life || {}, F = o && o.fight, fs = F && F.st;
  if (fs === 'hit' || fs === 'stagger' || fs === 'wounded' || fs === 'crawl' || fs === 'choked' || fs === 'grabbed' || e.hitT > 0 || e.crawl || fs === 'die' || fs === 'ko') return null;
  if (e.knT > 0 || (e.v && e.v.sleeping)) return null;
  if (e.flee || e.surr || L.u === 'flinch' || (e.lawPose && (e.lawPose.st === 'cower' || e.lawPose.st === 'handsup'))) return ['scared', 1];
  if (fs || e.brawl || (e.outlaw && e.outlaw.st === 'fight') || (e.lawPose && (e.lawPose.st === 'sword' || e.lawPose.st === 'aim' || e.lawPose.st === 'halt'))) return ['mad', 1];
  if (L.u === 'laugh') return ['happy', 1];
  if (L.u === 'mourn' || L.u === 'facepalm' || L.g === 'grief') return ['sad', 1.35];
  if (L.u === 'scoff') return ['suspicious', .85];
  if (L.u === 'wave' || L.u === 'tip' || L.u === 'nod') return ['friendly', .8];
  const tag = f.life834;
  if (tag === 'anger') return ['mad', .8];
  if (tag === 'fear') return ['scared', .85];
  if (tag === 'hurt') return ['sad', .8];
  if (tag === 'grief') return ['sad', 1.3];
  if (tag === 'friend') return ['friendly', .55];
  if ((f.browIn || 0) <= -.5 && !(f.smile > 0)) return ['suspicious', .6];   /* someone who dislikes you, close by */
  return null;
}
{ const old = faceOf;
  faceOf = function (e, o) {
    const f = old.apply(this, arguments);
    try {
      const pk = capPick(e, o, f); if (!pk) return f;
      const s = capSample(pk[0], e.v && e.v.dna ? e.v.dna.uid : (e.id || 0), performance.now() / 1000); if (!s) return f;
      const k = pk[1], speaking = f.talk || f.speak835;
      for (const key of CAPK) { if (key === 'jaw' && speaking) continue; const v = s[key] * k; f[key] = key === 'brow' || key === 'browIn' || key === 'smile' ? Math.max(-1, Math.min(1, v)) : Math.max(0, Math.min(1, v)); }
      /* the head's broad smile and open jaw tear the lips apart together: a grinning mouth opens less */
      if ((f.grin || 0) > .3) f.jaw = Math.min(f.jaw || 0, Math.max(.2, .62 - f.grin * .35));
      /* 010 already squints any smile past .45: count only the captured squint beyond that */
      f.squint = Math.max(0, (f.squint || 0) - Math.max(0, (f.smile || 0) - .45) * .9) * .8;
      if (pk[0] === 'suspicious' && L_scoff(e)) f.sneer = .5;
      f.lid = Math.min(f.lid || 0, .15); f.cap119 = pk[0];
    } catch (err) { BFACE.err = 'cap ' + err; }
    return f;
  };
}
function L_scoff(e) { return !!(e._life && e._life.u === 'scoff'); }
