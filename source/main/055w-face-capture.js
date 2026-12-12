/* [FACE CAPTURE v1.12.19, retakes v1.12.20, more muscles v1.12.21, disgust and skeptical v1.12.22, sulk wink puff seethe snarl v1.12.23] owner claudeA.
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
   Captured faces (CAPF below): Jessie's friendly, happy, sad, suspicious, skeptical, surprised, scared, mad, furious,
   disgust, sulk, wink, puff, seethe and a snarl on each side, each a looping take (the wink plays once).
   Where they show (capPick): anger -> mad (the cold take); fighting -> furious (the fierce one); fear, fleeing, surrender, flinching -> scared; hurt -> sad; grief and
   mourning -> sad, stronger; a friend nearby, waving, nodding -> friendly, softer; laughing -> happy; scoffing -> disgust
   (contempt, v1.12.22); feeling sick -> a faint disgust; someone who dislikes you close by -> suspicious or skeptical
   (half of people each); v1.12.23: a friend greeting you winks once (one in three); winded -> puffed cheeks, a sigh
   -> a softer puff; a hurt child sulks; someone angry while you talk seethes (lips pressed, nostrils flaring); a punch
   or swing bares the teeth in a one-sided snarl (each fighter their own side). Being hit, knocked out, asleep or dead keep the game's own faces, and a speaking
   mouth keeps its speech. e._bfCap = 'surprised' (and e._bfCapS = strength) lets a scene or the lab ask for any of them.
   Tuning against the head: the broad smile limits how far the jaw opens (the two together tore the lips), and the
   captured squint counts only beyond the squint 010 already gives every smile.
   v1.12.21, more muscles: 24 more shapes (slots 16-39, listed by NEW below), so the face has most of its real muscles:
   each brow up or down on its own, the outer brows, each eye shut or narrowed on its own (winks, one-eyed squints), heavy
   drooping lids, cheeks lifted into the eyes, puffed and sucked in, dimples, the fold from nose to mouth, the upper lip
   curled, the lower lip pulled down, the chin pushed up, lips parted, pouted and rolled out, flared nostrils and a
   one-sided snarl. The texture grows to 2048 rows and the shader to uX9; a phone that can't take that many gets 24 or
   16 (BFACE.n says how many). Expression lines (wrinkleFs) join the skin shader: forehead, frown, crow's feet, nose.
   Captured faces now also carry each brow on its own, the outer brows, the curled lip, parted and rolled lips, the
   cheek lift, the chin, the lower lip and each eye on its own (CAPK); the rest follow the controls.
   BFACE.cap = false turns captured faces off; BFACE.dbg = { all: [40 weights] } shows raw shapes (charlab checks). */
const BFACE = { on: true, cap: true, err: null, patched: false, xt: null, dbg: null };
{
  const NEW = [
    [['expr/mouth-upward-retraction', 1]],
    [['expr/mouth-compression', 1]],
    [['expr/mouth-depression-retraction', 1], ['expr/neck-platysma', .5]],
    [['expr/nose-compression', 1]],
    /* v1.12.21: more muscles, so a face can be lopsided, open its brows at the ends, curl its lip, pout and flare */
    [['expr/eyebrows-left-up', 1]],                                                      // 16 browUpL   one brow raised
    [['expr/eyebrows-right-up', 1]],                                                     // 17 browUpR
    [['expr/eyebrows-left-extern-up', 1], ['expr/eyebrows-right-extern-up', 1]],         // 18 outer     outer brows lifted
    [['expr/mouth-elevation', 1]],                                                       // 19 lipUp     upper lip curled up
    [['mouth/mouth-lowerlip-middle-up', 1.2], ['chin/chin-prominent-incr', .35], ['expr/mouth-eversion', .6], ['expr/mouth-depression', .5]], // 20 pout (the head's own 'protusion' funnels the lips open, an 'oo': a sulk keeps them shut, the chin pushing the lower lip up and out)
    [['expr/nose-left-dilatation', 1], ['expr/nose-right-dilatation', 1]],               // 21 flare     nostrils flared
    [['expr/mouth-parling', 1]],                                                         // 22 part      lips parted
    [['expr/mouth-eversion', 1]],                                                        // 23 lipsOut   lips rolled out
    /* eyes, cheeks, mouth and chin muscle by muscle */
    [['expr/eye-left-closure', 1]],                                                      // 24 eyeCloseL one eye shut (a wink)
    [['expr/eye-right-closure', 1]],                                                     // 25 eyeCloseR
    [['expr/eye-left-slit', 1]],                                                         // 26 squintL   one eye narrowed
    [['expr/eye-right-slit', 1]],                                                        // 27 squintR
    [['cheek/l-cheek-trans-up', 1.7], ['cheek/r-cheek-trans-up', 1.7], ['eyes/l-eye-bag-height-incr', .8], ['eyes/r-eye-bag-height-incr', .8]], // 28 cheekUp cheeks lifted into the eyes
    [['cheek/l-cheek-volume-incr', 1], ['cheek/r-cheek-volume-incr', 1]],                // 29 puff      cheeks blown out
    [['cheek/l-cheek-volume-decr', 1], ['cheek/r-cheek-volume-decr', 1], ['mouth/mouth-dimples-in', 1]], // 30 suck cheeks sucked in
    [['mouth/mouth-dimples-in', 3.5]],                                                   // 31 dimple
    [['mouth/mouth-laugh-lines-out', 3]],                                                // 32 crease    the fold from nose to mouth deepens
    [['mouth/mouth-lowerlip-middle-down', 2], ['mouth/mouth-lowerlip-ext-down', 1]],     // 33 lipDown   lower lip pulled down
    [['mouth/mouth-lowerlip-middle-up', 1.2], ['chin/chin-prominent-incr', .35]],        // 34 chinUp    the chin muscle pushes the lip up
    [['eyes/l-eye-eyefold-down', 1.6], ['eyes/r-eye-eyefold-down', 1.6]],                // 35 droop     heavy, drooping upper lids
    [['expr/nose-left-elevation', 1.2]],                                                 // 36 snarlL    one-sided snarl
    [['expr/nose-right-elevation', 1.2]],                                                // 37 snarlR
    [['expr/eyebrows-left-down', 1]],                                                    // 38 browDnL   one brow lowered
    [['expr/eyebrows-right-down', 1]],                                                   // 39 browDnR
    // IMG_2523: masked targets retain left/right mouth and cheek differences.
    [['expr/mouth-corner-puller', .7, 1], ['expr/mouth-upward-retraction', .4, 1]],
    [['expr/mouth-corner-puller', .7, -1], ['expr/mouth-upward-retraction', .4, -1]],
    [['expr/mouth-depression', 1, 1]], [['expr/mouth-depression', 1, -1]],
    [['cheek/l-cheek-trans-up', 1.7], ['eyes/l-eye-bag-height-incr', .5]],
    [['cheek/r-cheek-trans-up', 1.7], ['eyes/r-eye-bag-height-incr', .5]],
    [['cheek/l-cheek-volume-incr', 1]], [['cheek/r-cheek-volume-incr', 1]],
    [['cheek/l-cheek-volume-decr', 1]], [['cheek/r-cheek-volume-decr', 1]],
    [['expr/mouth-compression', 1, 1]], [['expr/mouth-compression', 1, -1]],
    [['mouth/mouth-lowerlip-middle-down', 1.5, 1], ['mouth/mouth-lowerlip-ext-down', .7, 1]],
    [['mouth/mouth-lowerlip-middle-down', 1.5, -1], ['mouth/mouth-lowerlip-ext-down', .7, -1]],
    [['expr/mouth-elevation', 1, 1]], [['expr/mouth-elevation', 1, -1]]
  ];
  try { if (typeof MHX !== 'undefined' && MHX.length === 12) MHX.push(...NEW); } catch (e) { BFACE.err = 'mhx ' + e; }
  BFACE.n = 12;                                                    /* shapes the shader reads: 12 until the patch lands */
  const texH = n => n > 40 ? 4096 : n > 24 ? 2048 : n > 12 ? 1024 : 512;

  /* the shape texture: 40 rows a shape (5000 head vertices / 128 per row) */
  mhXTex = function () {
    if (HMH.xt !== undefined) return HMH.xt; HMH.xt = null;
    try {
      if (!HU.vtf || !mhInit()) return null;
      const n = MH.n, U = MHX.map(list => { const A = new Float32Array(n * 3); for (const [nm, f, side] of list) { const t = MH.T[nm]; if (!t) continue;
        for (let j = 0; j < t.i.length; j++) { const o = t.i[j] * 3;
          // Native +x is the character's left. Blend across the centre to avoid a seam.
          const mask = side ? Math.max(0,Math.min(1,.5+side*MH.pos[o]/.12)) : 1;
          A[o] += t.o[j * 3] * t.s * f * mask; A[o + 1] += t.o[j * 3 + 1] * t.s * f * mask; A[o + 2] += t.o[j * 3 + 2] * t.s * f * mask; } } return A; });
      let mx = 1e-6; for (const A of U) for (const v of A) mx = Math.max(mx, Math.abs(v));
      // Byte 128 means exactly zero; numeric samplers must retain full precision on mobile.
      const W = 128, H = texH(BFACE.n), D = new Uint8Array(W * H * 4).fill(128);
      U.forEach((A, u) => { if (u >= BFACE.n || (u + 1) * 40 > H) return; for (let i = 0; i < n; i++) { const r = Math.floor(i / W), c = i - r * W, o = ((u * 40 + r) * W + c) * 4;
        for (let k = 0; k < 3; k++) D[o + k] = Math.max(1, Math.min(255, Math.round(A[i * 3 + k] / mx * 127 + 128))); D[o + 3] = 255; } });
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
      for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      gl.activeTexture(gl.TEXTURE0); HMH.xt = tx; HMH.xs = mx; BFACE.xt = H;
    } catch (err) { console.warn('bface tex', err); BFACE.err = 'tex ' + err; HMH.xt = null; }
    return HMH.xt;
  };

  /* the body shader: more weight uniforms, the taller texture, the new shapes summed in. A phone short of vertex
     uniforms or texture size takes fewer: all 40, else 24, else 16, else the 12 it had. */
  /* expression lines on the skin (the skin shader, 010, already draws age lines): lines across the forehead when the
     brows lift, two furrows between the brows in a frown, crow's feet at the eye corners in a real smile, and lines
     across the top of the nose when it scrunches. Drawn on the skin at rest, so they stay put as the face moves;
     faint on the young, deeper with age. uWr = forehead, frown, crow's feet, nose. */
  const WR_U = 'uniform vec4 uSk,uSk2,uEyeF,uMouF,uBrwF,uNL,uHL;', WR_AT = 'if(abs(vBn-2.)<.5&&skin>.5&&abs(m-5.)>.5&&abs(m-11.)>.5){vec2 q=vec2(abs(vLP.x),vLP.y);vec2 qs=vLP.xy;';
  function wrinkleFs(fs) {
    if (typeof fs !== 'string' || fs.indexOf(WR_U) < 0 || fs.indexOf(WR_AT) < 0) return null;
    const blk = 'if(abs(vBn-2.)<.5&&skin>.5&&abs(m-5.)>.5&&abs(m-11.)>.5&&dot(uWr,uWr)>.0004){vec2 wq=vec2(abs(vLP.x),vLP.y);float wf=step(vLP.z,.012);float by=uBrwF.y;' +
      'float fh=smoothstep(by+.007,by+.015,wq.y)*(1.-smoothstep(by+.038,by+.054,wq.y))*(1.-smoothstep(uEyeF.x+.006,uEyeF.x+.03,wq.x));' +
      'float fl=smoothstep(.4,1.,sin((wq.y-by)*560.+sin(wq.x*70.)*1.3));' +
      'float fw=exp(-(((wq.x-.0058)/.0011)*((wq.x-.0058)/.0011)))*smoothstep(by-.009,by-.002,wq.y)*(1.-smoothstep(by+.01,by+.019,wq.y));' +
      'vec2 dc=wq-vec2(uEyeF.x+.0165*uEyeF.w,uEyeF.y+.001);float rc=length(dc);' +
      'float cf=step(.002,dc.x)*smoothstep(.003,.007,rc)*(1.-smoothstep(.013,.019,rc))*smoothstep(.45,1.,sin(atan(dc.y,dc.x)*10.));' +
      'float nb=exp(-(((wq.x-.0055)/.0035)*((wq.x-.0055)/.0035)))*smoothstep(uEyeF.y-.012,uEyeF.y-.006,wq.y)*(1.-smoothstep(uEyeF.y-.001,uEyeF.y+.004,wq.y))*smoothstep(.5,1.,sin(wq.y*900.-wq.x*300.));' +
      'cc*=1.-wf*(.16*uWr.x*fh*fl+.26*uWr.y*fw+.2*uWr.z*cf+.16*uWr.w*nb);}';
    return fs.replace(WR_U, WR_U + 'uniform vec4 uWr;').replace(WR_AT, blk + WR_AT);
  }
  const oldMk = mkProg;
  mkProg = function (vs, fs) {
    if (BFACE.on && typeof vs === 'string' && vs.indexOf('uniform vec4 uX0,uX1,uX2,uXS;') >= 0 && vs.indexOf('(u*40.+r+.5)/512.') >= 0 && vs.indexOf('p+=vec3(-d.x*uXS.y') >= 0) {
      let maxT = 4096; try { maxT = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048; } catch (_) {}
      for (const n of [56, 40, 24, 16]) {
        if (texH(n) > maxT || n > MHX.length) continue;
        const us = []; for (let g = 3; g < n / 4; g++) us.push('uX' + g);
        let add = ''; us.forEach((u, gi) => ['x', 'y', 'z', 'w'].forEach((c, i) => { add += 'if(' + u + '.' + c + '>.001)d+=' + u + '.' + c + '*xmT(' + (12 + gi * 4 + i) + '.,id);'; }));
        const v2 = vs.replace('uniform vec4 uX0,uX1,uX2,uXS;', 'uniform vec4 uX0,uX1,uX2,' + us.join(',') + ',uXS;').replace('(u*40.+r+.5)/512.', '(u*40.+r+.5)/' + texH(n) + '.')
          .replace('p+=vec3(-d.x*uXS.y', add + 'p+=vec3(-d.x*uXS.y');
        const f2 = wrinkleFs(fs);
        for (const f of f2 ? [f2, fs] : [fs]) {
          try { const pr = oldMk.call(this, v2, f); BFACE.patched = true; BFACE.n = n; BFACE.wr = f === f2; try { HMH.xt = undefined; } catch (_) {} return pr; }
          catch (e) { BFACE.err = 'shader' + n + (f === f2 ? 'w ' : ' ') + e; }
        }
      }
      BFACE.on = false;
    }
    return oldMk.call(this, vs, fs);
  };
  try { if (HU.prog) { HU.prog = null; } } catch (_) {}

  /* drive the new shapes every time a face is set. A face may carry any of these fields (a captured face does);
     otherwise each follows the old controls, so every face gains them: a real smile lifts the cheeks, dimples and
     deepens the folds by the nose; a hard frown presses the lips and pushes the chin up; fright stretches the mouth
     and drops the lower lip; rage bunches the nose, flares it and curls the lip; sorrow pouts. No face is perfectly
     even: each person lifts one brow, narrows one eye and curls one side of the lip a little more than the other. */
  const FIELDS = ['grin', 'press', 'fear', 'scrunch', 'browUpL', 'browUpR', 'outer', 'lipUp', 'pout', 'flare', 'part', 'lipsOut',
    'eyeCloseL', 'eyeCloseR', 'squintL', 'squintR', 'cheekUp', 'puff', 'suck', 'dimple', 'crease', 'lipDown', 'chinUp', 'droop', 'snarlL', 'snarlR', 'browDnL', 'browDnR',
    'smileL','smileR','frownL','frownR','cheekL','cheekR','puffL','puffR','suckL','suckR','pressL','pressR','lipDownL','lipDownR','lipUpL','lipUpR'];
  BFACE.fields = FIELDS;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const z0 = new Array(FIELDS.length).fill(0), G = new Array(FIELDS.length).fill(0);
  function x3(dn) {
    const S2 = typeof FST !== 'undefined' ? FST.get(dn.uid) : null; if (!S2) return z0;
    const c = S2.c, t = S2.tO || {}, now = performance.now() / 1000, X = S2.x3 || (S2.x3 = { v: new Array(FIELDS.length).fill(0), last: now });
    const dt = Math.min(.1, Math.max(0, now - X.last)); X.last = now; const k = Math.min(1, dt * 8), jaw = S2.jawO || 0;
    const sm = c.smile || 0, bi = c.browIn || 0, wide = c.wide || 0, brow = c.brow || 0, sn = t.sneer || 0, sq = t.squint || 0;
    const h = ((dn.uid || 0) * .6180339 + .13) % 1, a = (h - .5) * .5, side = a >= 0 ? 1 : 0;   /* which side this face favours */
    const susp = t.cap119 === 'suspicious' || (bi < -.5 && sm <= 0 && brow > -.5);
    G[0] = Math.max(0, sm - .25) * 1.1;
    G[1] = (Math.max(0, -bi - .4) * .5 + (sm < -.3 ? .3 : 0)) * (1 - Math.min(1, jaw * 3));
    G[2] = wide > .4 && brow > .3 ? .5 * wide : 0;
    G[3] = Math.max(0, -bi - .6) * .6;
    G[4] = Math.max(0, brow) * Math.max(0, a) * 1.6; G[5] = Math.max(0, brow) * Math.max(0, -a) * 1.6;
    G[6] = Math.max(0, brow - .3) * .6;
    G[7] = sn * .4 + Math.max(0, -bi - .75) * .5;
    G[8] = sm < -.5 && bi > .1 ? (-sm - .5) * .8 : 0;
    G[9] = Math.max(0, -bi - .5) * .6 + G[2] * .3;
    G[10] = wide > .4 && jaw < .1 ? .35 * wide : 0;
    G[11] = G[8] * .5;
    G[12] = 0; G[13] = 0;
    G[14] = sq * Math.max(0, a) * .8; G[15] = sq * Math.max(0, -a) * .8;
    G[16] = Math.max(0, sm - .3) * 1.1;
    G[17] = 0; G[18] = 0;
    G[19] = Math.max(0, sm - .2) * .8;
    G[20] = Math.max(0, sm - .15) * .8 + sn * .5;
    G[21] = G[2] * .6 + (bi > .1 ? Math.max(0, -sm - .6) * .4 : 0);
    G[22] = Math.max(0, -sm - .45) * (bi > .05 ? .9 : .35) + G[1] * .3;
    G[23] = t.life834 === 'ill' ? .7 : t.life834 === 'grief' || t.cap119 === 'sad' ? .4 : (t.lid || 0) > .3 && (t.lid || 0) < .9 ? .5 : 0;  /* tired, ill, grieving */
    G[24] = sn * (side ? .5 : .15); G[25] = sn * (side ? .15 : .5);
    G[26] = susp ? (side ? .45 : 0) : 0; G[27] = susp ? (side ? 0 : .45) : 0;
    for(let i=28;i<FIELDS.length;i++) G[i]=0; // Existing faces retain their original bilateral shapes.
    const V = X.v; for (let i = 0; i < FIELDS.length; i++) { const g = t[FIELDS[i]]; V[i] += ((g ?? G[i]) - V[i]) * k; }
    return V;
  }
  const oldFu = faceUniforms;
  faceUniforms = function (pr, dn, age, opts) {
    const r = oldFu.apply(this, arguments);
    try {
      if (pr && pr.u && pr.u.uX3 && dn) {
        const D = BFACE.dbg && BFACE.dbg.all, ng = BFACE.n / 4;
        if (D) { for (let i = 0; i < ng; i++) { const u = pr.u['uX' + i]; if (u) gl.uniform4f(u, D[i * 4] || 0, D[i * 4 + 1] || 0, D[i * 4 + 2] || 0, D[i * 4 + 3] || 0); } }
        else { const v = x3(dn);
          if (pr.u.uWr) { const S2 = FST.get(dn.uid), c = S2 ? S2.c : {}, t = S2 ? S2.tO || {} : {}, sm = c.smile || 0, bi = c.browIn || 0, br = c.brow || 0;
            const ag = typeof age === 'number' ? .35 + .65 * cl((age - 14) / 40, 0, 1) : .7;
            gl.uniform4f(pr.u.uWr, cl((Math.max(0, br) + Math.max(0, bi) * .6 + v[6] * .4) * ag * 1.2 * (1 - cl(sm - .4, 0, .6)), 0, 1), cl((Math.max(0, -bi) + Math.max(0, -br) * .35 + v[3]) * ag * 1.1, 0, 1),
              cl((Math.max(0, sm - .35) * 1.4 + (t.squint || 0) * .4 + v[16] * .5) * ag, 0, 1), cl((v[3] * 1.2 + (t.sneer || 0) * .6 + Math.max(v[24], v[25]) * .5) * ag * 1.2, 0, 1)); }
          for (let g = 3; g < ng; g++) { const u = pr.u['uX' + g], o = (g - 3) * 4; if (u) gl.uniform4f(u, cl(v[o], 0, 1), cl(v[o + 1], 0, 1), cl(v[o + 2], 0, 1), cl(v[o + 3], 0, 1)); } }
      }
    } catch (e) { BFACE.err = 'uni ' + e; }
    return r;
  };
}

/* Jessie's captured faces (v1.12.19). Each is a short loop of the face controls measured from a phone video of Jessie
   holding the expression (blank face first, as the baseline), about 5 frames a second, played back and forth so a face
   keeps the small real movements of the take instead of freezing. Columns:
   brow, browIn, wide, jaw, smile, squint, grin, press, fear, scrunch, then (v1.12.21) browUpL, browUpR, browDnL, browDnR,
   outer, lipUp, part, lipsOut, cheekUp, chinUp, lipDown, eyeCloseL, eyeCloseR, squintL, squintR, flare. L and R are the
   character's own sides: Jessie's right brow drives the character's right brow, as if facing them.
   disgust and skeptical (v1.12.22): IMG_2405, 1.5-4.2 s (nose wrinkled, upper lip curled, nostrils flared, brows down)
   and 7.5-10.5 + 12.2-13.3 s (brows knit, eyes narrowed, then the left brow drops lower than the right); in a squint the
   outer brow ends drop further than the inner, so that take's knit is read from how far the brows pull together.
   v1.12.23, IMG_2413: sulk 1.2-7.5 s (brows down, lips pushed out), wink 10.8-12.0 s (Jessie's right eye, every frame
   kept, played once), puff 13.8-16.8 s, seethe 17.3-21.3 s (the flared nostrils, read at the base of the nostril wings,
   98/327, which catch a flare best). IMG_2415: snarlR 0.75-1.55 s and snarlL 2.2-3.05 s, every frame kept; the lip lifts
   so high it parts the lips, which is read as the lip and not as a dropped jaw. Columns added: flare, pout, puff, sneer,
   snarlL, snarlR.
   scared and mad: IMG_2397 (3.8-6.6 s, 8.6-11.9 s; mad is the cold, held anger). friendly, happy, sad, suspicious:
   IMG_2399 (6.4-12.6, 14.6-17.6, 22.6-28.8, 31.6-36.8 s). furious: IMG_2401 (5.6-9.6 s, v1.12.20, Jessie's fiercer
   retake of mad, kept alongside it: brows down twice as far, eyes glaring).
   surprised (v1.12.20): IMG_2401 15.2-19.4 s (jaw dropped, eyes wide, brows level) with the raised brows of IMG_2399
   40.2-42.4 s, one surprise from two takes. IMG_2401 was filmed in the dark and brightened before measuring, each take
   against the blank face just before it. An open jaw lowers the lip centre the corners are measured from: a quarter
   of the jaw opening is taken back off the corners. Blinks were taken out: the game blinks on its own. */
const CAPF = {
    scared: { fps: 6, f: [[0.03,0.53,0.27,0,-0.55,0,0,0.15,0,0,0,0.06,0,0,0.11,0,0.08,0.24,0,0.39,0.12,0,0,0.04,0,0,0,0,0,0,0],[-0.04,0.61,0.32,0,-0.59,0,0,0.15,0,0,0,0,0.02,0,0,0,0.09,0.2,0,0.39,0.09,0,0,0,0,0,0,0,0,0,0],[-0.1,0.5,0.35,0,-0.59,0,0,0.15,0,0,0,0,0.02,0,0,0,0.09,0.25,0,0.39,0.18,0,0,0,0,0,0,0,0,0,0],[-0.18,0.69,0.47,0,-0.53,0,0,0.15,0,0,0,0,0.1,0,0,0,0.18,0.25,0,0.4,0.18,0,0,0.05,0,0,0,0,0,0,0],[-0.23,0.8,0.47,0.08,-0.53,0,0,0,0.28,0,0,0,0.11,0,0,0,0.45,0.06,0,0.36,0.13,0,0,0.04,0,0,0,0,0,0,0],[-0.31,0.94,0.48,0.1,-0.5,0,0,0,0.29,0,0,0,0.16,0,0,0,0.49,0.06,0,0.35,0.13,0,0,0.02,0,0,0,0,0,0,0],[-0.35,1,0.5,0.11,-0.48,0,0,0,0.3,0,0,0,0.1,0,0,0,0.49,0,0,0.36,0.09,0,0,0.01,0,0,0,0,0,0,0],[-0.35,1,0.5,0.15,-0.47,0,0,0,0.3,0,0,0,0.08,0,0,0,0.58,0,0,0.36,0,0,0,0.02,0,0,0,0,0,0,0],[-0.41,1,0.51,0.17,-0.43,0,0,0,0.3,0,0,0,0.21,0,0,0,0.63,0,0,0.36,0,0,0,0.02,0,0,0,0,0,0,0],[-0.42,1,0.54,0.15,-0.42,0,0,0,0.33,0,0,0,0.22,0,0,0,0.59,0,0,0.36,0.05,0,0,0.06,0,0,0,0,0,0,0],[-0.44,1,0.59,0.15,-0.48,0,0,0,0.35,0,0,0,0.17,0,0,0,0.59,0,0,0.36,0.05,0,0,0.01,0,0,0,0,0,0,0],[-0.51,1,0.68,0,-0.49,0,0,0,0.41,0,0,0,0.22,0,0,0,0.37,0,0,0.37,0,0,0,0.07,0,0,0,0,0,0,0],[-0.51,1,0.68,0,-0.56,0,0,0.15,0.41,0,0,0,0.2,0,0,0,0.33,0,0,0.37,0,0,0,0.08,0,0,0,0,0,0,0],[-0.51,1,0.66,0,-0.58,0,0,0.15,0.4,0,0,0,0.21,0,0,0,0.33,0,0,0.37,0,0,0,0.12,0,0,0,0,0,0,0],[-0.52,1,0.63,0,-0.6,0,0,0.15,0.38,0,0,0,0.22,0,0,0,0.37,0,0,0.4,0.04,0,0,0.14,0,0,0,0,0,0,0],[-0.5,1,0.61,0,-0.6,0,0,0.15,0.36,0,0,0,0.22,0,0,0,0.39,0.06,0,0.4,0.11,0,0,0.12,0,0,0,0,0,0,0],[-0.52,1,0.59,0,-0.57,0,0,0.15,0,0,0,0,0.25,0,0,0,0.3,0.09,0,0.34,0.09,0,0,0,0,0,0,0,0,0,0]] },
    mad: { fps: 6, f: [[-0.8,0.19,0,0,-0.57,0.12,0,0.15,0,0,0,0,0.28,0,0,0,0.21,0.44,0,0,0.29,0,0,0,0,0,0,0,0,0,0],[-0.68,0.25,0,0,-0.6,0.16,0,0.15,0,0,0,0,0.27,0,0,0,0.3,0.44,0,0,0.29,0,0,0.06,0,0,0,0,0,0,0],[-0.67,0.27,0,0,-0.62,0.17,0,0.15,0,0,0,0,0.31,0,0,0,0.31,0.35,0,0,0.24,0,0,0.1,0,0,0,0,0,0,0],[-0.67,0.27,0,0.08,-0.66,0.16,0,0,0,0,0,0,0.33,0,0,0,0.45,0.2,0,0,0.12,0,0,0.09,0,0,0,0,0,0,0],[-0.68,0.21,0,0.11,-0.67,0.16,0,0,0,0,0,0,0.36,0,0,0,0.49,0.18,0,0,0.12,0,0,0.09,0,0,0,0,0,0,0],[-0.76,0.03,0,0.12,-0.7,0.15,0,0,0,0,0,0,0.36,0,0,0,0.52,0.18,0,0.05,0.13,0,0,0.11,0,0,0,0,0,0,0],[-0.85,0.05,0,0.13,-0.7,0.14,0,0,0,0,0,0,0.35,0,0,0,0.53,0.29,0,0.09,0.24,0,0,0.12,0,0,0,0,0,0,0],[-0.88,0.03,0,0.17,-0.71,0.13,0,0,0,0,0,0,0.35,0,0,0,0.63,0.34,0,0.12,0.31,0,0,0.24,0,0,0,0,0,0,0],[-1,-0.07,0,0.17,-0.72,0.04,0,0,0,0,0,0,0.43,0,0,0,0.63,0.3,0,0.12,0.29,0,0,0.2,0,0,0,0,0,0,0],[-1,-0.31,0,0,-0.83,0,0,0.15,0,0,0,0,0.37,0,0,0,0.24,0.15,0,0,0,0,0,0.1,0,0,0,0,0,0,0],[-0.9,-0.55,0,0,-0.82,0,0,0.15,0,0,0,0,0.26,0,0,0,0.2,0,0,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.9,-0.66,0,0,-0.8,0,0,0.15,0,0.05,0,0,0.19,0,0,0,0.2,0,0,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.96,-0.77,0.02,0,-0.79,0,0,0.15,0,0.13,0,0,0.03,0,0,0.03,0.19,0,0,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.96,-0.82,0.04,0,-0.8,0,0,0.15,0,0.18,0,0,0.03,0,0,0.03,0.2,0,0,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.88,-0.78,0.08,0,-0.82,0,0,0.15,0,0.14,0,0,0.02,0,0,0.08,0.2,0,0,0.09,0,0,0,0,0,0.76,0,0,0,0,0],[-0.84,-0.81,0.1,0,-0.88,0,0,0.19,0,0.16,0,0,0.03,0,0,0.06,0.2,0,0,0.16,0,0,0,0,0,0.67,0,0,0,0,0],[-0.83,-0.94,0.13,0,-0.9,0,0,0.28,0,0.27,0,0,0.07,0,0,0.02,0.2,0,0,0.16,0,0,0,0.04,0,0.49,0,0,0,0,0],[-0.81,-1,0.14,0,-0.92,0,0,0.31,0,0.32,0,0,0.19,0,0,0.02,0.17,0,0,0.16,0,0,0,0.01,0,0.12,0,0,0,0,0],[-0.83,-1,0.13,0,-0.93,0,0,0.3,0,0.32,0,0,0.2,0,0,0,0.17,0,0,0.14,0,0,0,0.04,0,0.11,0,0,0,0,0],[-0.79,-0.94,0.01,0,-1,0,0,0.25,0.01,0.27,0,0,0.12,0,0,0,0.37,0,0.01,0.07,0,0,0,0,0,0.31,0,0,0,0,0]] },
    furious: { fps: 5, f: [[-1,-0.96,0.17,0,-0.54,0,0,0.15,0,0.29,0,0,0,0,0,0,0.04,0,0.01,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.25,0,-0.55,0,0,0.15,0,0.32,0,0,0,0,0,0,0.05,0,0.03,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.28,0,-0.58,0,0,0.18,0,0.32,0,0,0,0,0,0,0.05,0,0.03,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.3,0,-0.58,0,0,0.3,0,0.32,0,0,0.03,0,0,0,0.04,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-0.97,0.31,0,-0.38,0,0,0,0,0.3,0,0,0.05,0,0,0,0.01,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-0.79,0.32,0,-0.38,0,0,0,0,0.15,0,0,0.06,0,0,0,0.03,0.04,0.05,0,0.05,0,0,0,0,0,0,0,0,0,0],[-1,-0.83,0.33,0,-0.38,0,0,0,0,0.19,0,0,0.12,0,0,0,0.03,0.6,0.06,0,0.51,0,0,0,0,0,0,0,0,0,0],[-1,-0.78,0.33,0,-0.38,0,0,0,0,0.14,0,0,0.21,0,0,0,0,0.6,0.06,0,0.51,0,0,0,0,0,0,0,0,0,0],[-1,-0.81,0.35,0,-0.45,0,0,0,0,0.16,0,0,0.21,0,0,0,0,0.24,0.07,0,0.05,0,0,0,0,0,0,0,0,0,0],[-1,-0.84,0.4,0,-0.44,0,0,0,0,0.19,0,0,0.18,0,0,0,0,0.24,0.07,0,0.05,0,0,0,0,0,0,0,0,0,0],[-1,-0.87,0.4,0,-0.44,0,0,0,0,0.22,0,0,0.18,0,0,0,0,0.38,0.07,0,0.19,0,0,0,0,0,0,0,0,0,0],[-1,-0.85,0.4,0,-0.31,0,0,0,0,0.2,0,0,0.19,0,0,0,0,0.26,0.08,0,0.03,0,0,0,0,0,0,0,0,0,0],[-1,-0.82,0.4,0,-0.15,0,0,0,0,0.18,0,0,0.21,0,0,0,0,0.16,0.09,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-0.82,0.4,0,-0.04,0,0,0,0,0.17,0,0,0.19,0,0,0,0,0.22,0.08,0,0.11,0,0,0,0,0,0,0,0,0,0],[-1,-0.89,0.4,0,-0.04,0,0,0,0,0.23,0,0,0.18,0,0,0,0,0.74,0.06,0.08,0.68,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.07,0,0,0,0,0.32,0,0,0.08,0,0,0,0.07,0.74,0.06,0.23,0.68,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.14,0,0,0,0,0.32,0,0,0.07,0,0,0,0.07,0.51,0.06,0.2,0.46,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.19,0,0,0,0,0.32,0,0,0.11,0,0,0,0.03,0.46,0.06,0.02,0.31,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.25,0,0,0,0,0.32,0,0,0.13,0,0,0,0,0.35,0.06,0,0.2,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.25,0,0,0,0,0.32,0,0,0.12,0,0,0,0,0,0.07,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-1,0.4,0,-0.25,0,0,0,0,0.32,0,0,0.12,0,0,0,0,0.1,0.07,0,0,0,0,0,0,0,0,0,0,0,0]] },
    friendly: { fps: 5, f: [[-0.17,0.31,0.38,0,0.45,0,0,0,0,0,0,0,0,0,0,0,0,0,0.07,0,0,0,0,0,0,0,0,0,0,0,0],[-0.18,0.23,0.33,0,0.59,0,0.03,0,0,0,0,0,0,0,0,0,0,0,0.1,0,0,0,0,0,0,0,0,0,0,0,0],[-0.23,0.17,0.26,0,0.73,0,0.18,0,0,0,0,0,0,0,0,0,0,0,0.16,0,0,0,0,0,0,0,0,0,0,0,0],[-0.24,0.12,0.15,0,0.78,0,0.25,0,0,0,0,0,0,0,0,0,0,0,0.19,0,0,0,0,0,0,0,0,0,0,0,0],[-0.12,0.22,0,0,0.78,0.78,0.25,0,0,0,0,0,0,0,0,0,0,0,0.55,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,0.23,0,0,0.76,0.78,0.25,0,0,0,0,0,0,0,0,0,0,0,0.67,0,0,0,0,0,0.01,0,0,0,0,0,0],[-0.19,0.14,0,0,0.85,0.51,0.52,0,0,0,0,0,0,0,0,0,0,0,0.52,0,0,0,0,0,0.07,0,0,0,0,0,0],[-0.02,0.11,0,0,0.85,0.35,0.59,0,0,0,0,0,0,0,0,0,0,0,0.43,0,0,0,0,0,0,0,0,0,0,0,0],[0.01,0.09,0,0,0.83,0.28,0.55,0,0,0,0,0,0,0,0,0,0,0,0.37,0,0,0,0,0,0,0,0,0,0,0,0],[-0.09,0.1,0,0,0.79,0.22,0.45,0,0,0,0,0,0,0,0,0,0,0,0.33,0,0,0,0,0,0,0,0,0,0,0,0],[-0.16,0.16,0,0,0.69,0.17,0.4,0,0,0,0,0,0,0,0,0,0,0,0.3,0,0,0,0,0,0,0,0,0,0,0,0],[-0.1,0.19,0,0,0.65,0.15,0.36,0,0,0,0,0,0,0,0,0,0,0,0.28,0,0,0,0,0,0,0,0,0,0,0,0],[-0.04,0.14,0,0,0.67,0.14,0.36,0,0,0,0,0,0,0,0,0,0,0,0.27,0,0,0,0,0,0,0,0,0,0,0,0],[-0.08,0.03,0,0,0.79,0.14,0.36,0,0,0,0,0,0,0,0,0,0,0,0.29,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,0.17,0,0,0.87,0.72,0.4,0,0,0,0,0,0,0,0,0,0,0,0.72,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,0.17,0,0,0.91,0.72,0.5,0,0,0,0,0,0.02,0,0,0,0,0,0.72,0,0,0,0,0,0,0,0,0,0,0,0],[0.03,0.09,0,0,1,0.64,0.82,0,0,0,0,0,0,0,0,0,0,0,0.58,0,0,0,0,0,0,0,0,0,0,0,0],[0.04,0.1,0,0,1,0.51,0.87,0,0,0,0,0,0,0,0,0,0,0,0.54,0,0,0,0,0,0.21,0,0,0,0,0,0],[0.16,0.05,0,0,1,0.42,0.91,0,0,0,0,0,0,0,0,0,0,0,0.5,0,0,0,0,0,0.38,0,0,0,0,0,0],[0.11,0.06,0,0,1,0.39,0.91,0,0,0,0,0,0,0,0,0,0,0,0.49,0,0,0,0,0,0.32,0,0,0,0,0,0],[0.06,0.05,0,0,0.89,0.35,0.77,0,0,0,0,0,0,0,0,0,0,0,0.45,0,0,0,0,0,0.41,0,0,0,0,0,0],[-0.15,0.07,0,0,0.78,0.29,0.58,0,0,0,0,0,0,0,0,0,0,0,0.41,0,0,0,0,0,0.38,0,0,0,0,0,0],[-0.16,0.18,0,0,0.63,0.29,0.41,0,0,0,0,0,0,0,0,0,0,0,0.39,0,0,0,0,0,0.37,0,0,0,0,0,0],[0.09,0.29,0,0,0.57,0.49,0.18,0,0,0,0,0,0,0,0,0,0,0,0.35,0,0,0,0,0,0.26,0,0,0,0,0,0],[0.11,0.19,0,0,0.63,0.28,0.24,0,0,0,0,0,0,0,0,0,0,0,0.26,0,0,0,0,0,0,0,0,0,0,0,0],[-0,0.18,0,0,0.63,0.22,0.25,0,0,0,0,0,0,0,0,0,0,0,0.25,0,0,0,0,0,0,0,0,0,0,0,0],[-0.16,0.26,0,0,0.63,0.2,0.25,0,0,0,0,0,0,0,0,0,0,0,0.25,0,0,0,0,0,0,0,0,0,0,0,0],[-0.23,0.25,0,0,0.64,0.17,0.25,0,0,0,0,0,0,0,0,0,0,0,0.25,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,0.25,0,0,0.64,0.17,0.24,0,0,0,0,0,0,0,0,0,0,0,0.25,0,0,0,0,0,0,0,0,0,0,0,0],[-0.15,0.35,0,0,0.6,0.26,0.21,0,0,0,0,0,0,0,0,0,0,0,0.28,0,0,0,0,0,0,0,0,0,0,0,0]] },
    happy: { fps: 5, f: [[-0.25,-0.01,0,0.71,1,1,0.71,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0.24,0,0,0,0,0,0,0],[-0.25,-0.05,0,0.71,1,1,0.95,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0.21,0,0,0,0,0,0,0],[-0.25,-0.1,0,0.71,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[-0.24,-0.2,0,0.72,1,1,1,0,0,0,0,0,0,0.15,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0.35,-0.2,0,0.73,1,1,1,0,0,0,0.41,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0.29,-0.2,0,0.74,1,1,1,0,0,0,0.38,0,0,0,0,0,0,0,0.98,0,0,0,0,0,0,0,0,0,0,0,0],[0.27,-0.2,0,0.79,1,1,1,0,0,0,0.26,0,0,0,0,0,0,0,0.97,0,0,0,0,0,0,0,0,0,0,0,0],[0.41,-0.2,0,0.82,1,1,1,0,0,0,0.26,0,0,0,0,0,0,0,0.88,0,0,0,0,0.03,0,0,0,0,0,0,0],[0.03,-0.2,0,0.86,1,0.94,1,0,0,0,0,0.11,0,0,0,0,0,0,0.64,0,0,0,0,0,0.6,0,0,0,0,0,0],[1,-0.2,0,0.87,0.98,0.64,1,0,0,0,0,0.39,0,0,0,0,0,0,0.14,0,0,0,0,0,0,0,0,0,0,0,0],[1,-0.2,0,0.86,0.98,0.64,1,0,0,0,0,0.36,0,0,0,0,0,0,0.14,0,0,0,0,0,0,0,0,0,0,0,0],[1,-0.2,0,0.86,0.97,0.65,1,0,0,0,0,0.29,0,0,0,0,0,0,0.17,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,-0.2,0,0.83,1,1,1,0,0,0,0,0.3,0,0,0,0,0,0,0.77,0,0,0,0,0.13,0,0,0,0,0,0,0],[-0.25,-0.08,0,0.77,1,1,1,0,0,0,0,0,0,0.09,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,-0.12,0,0.68,1,1,0.83,0,0,0,0,0,0,0.49,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[-0.25,-0.08,0,0.48,0.76,0.88,0.35,0,0,0,0,0,0,0.33,0,0,0.35,0,1,0,0,0,0,0,0.24,0,0,0,0,0,0]] },
    sad: { fps: 5, f: [[-0.29,-0.25,0.34,0,-0.36,0,0,0.02,0,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.38,-0.32,0.25,0,-0.43,0,0,0.02,0,0,0,0,0,0,0,0,0.01,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.41,-0.38,0.15,0,-0.52,0,0,0.29,0,0,0,0,0,0,0,0,0.3,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.5,-0.24,0.04,0,-0.56,0,0,0.29,0,0,0,0,0.05,0,0,0,0.3,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.55,0.22,0,0,-0.57,0,0,0.15,0,0,0,0,0,0,0,0,0.16,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0],[-0.52,-0.1,0,0,-0.64,0,0,0.15,0,0,0,0,0,0,0,0,0.16,0,0,0.06,0,0,0,0,0,0,0,0,0,0,0],[-0.52,-0.19,0,0,-0.66,0,0,0.15,0,0,0,0,0.01,0,0,0,0.18,0,0,0.06,0,0,0,0,0,0,0,0,0,0,0],[-0.53,-0.2,0,0,-0.66,0,0,0.15,0,0,0,0,0.03,0,0,0,0.22,0,0,0.04,0,0,0,0,0,0.06,0,0,0,0,0],[-0.55,0.19,0.05,0,-0.65,0,0,0.15,0,0,0,0,0.04,0,0,0,0.22,0,0,0.04,0,0,0,0,0,0.05,0,0,0,0,0],[-0.56,0.21,0.31,0,-0.65,0,0,0.15,0,0,0,0,0.07,0,0,0,0.19,0,0,0.07,0,0,0,0,0,0.05,0,0,0,0,0],[-0.57,0.2,0.45,0,-0.67,0,0,0.15,0,0,0,0,0,0,0,0,0.19,0,0,0.13,0,0,0,0,0,0,0,0,0,0,0],[-0.58,0.24,0.55,0,-0.72,0,0,0.15,0,0,0,0,0.04,0,0,0,0.27,0,0,0.13,0,0,0,0,0,0,0,0,0,0,0],[-0.58,0.23,0.55,0,-0.74,0,0,0.15,0.33,0,0,0,0.06,0,0,0,0.34,0.01,0,0.24,0.09,0,0,0,0,0.3,0,0,0,0,0],[-0.56,0.12,0.46,0,-0.73,0,0,0.15,0,0,0,0,0.11,0,0,0,0.3,0.17,0,0.24,0.23,0,0,0,0,0.32,0,0,0,0,0],[-0.56,0.13,0.26,0,-0.7,0,0,0.15,0,0,0,0,0.13,0,0,0,0.25,0.07,0,0.24,0.15,0,0,0,0,0.33,0,0,0,0,0],[-0.33,0.54,0,0.05,-0.69,0.34,0,0,0,0,0,0,0.04,0,0,0,0.42,0,0.1,0.17,0,0,0,0,0.04,0,0,0,0,0,0],[-0.26,0.49,0,0,-0.63,0.17,0,0.15,0,0,0,0,0.07,0,0,0,0.37,0.09,0,0,0.06,0,0,0,0,0.31,0,0,0,0,0],[-0.41,0.41,0,0,-0.63,0.04,0,0.15,0,0,0,0,0.06,0,0,0,0.33,0.09,0,0.03,0.06,0,0,0,0,0.32,0,0,0,0,0],[-0.49,0.37,0,0,-0.68,0,0,0.15,0,0,0,0,0.11,0,0,0,0.3,0.04,0,0.07,0.04,0,0,0,0,0.29,0,0,0,0,0],[-0.56,0.33,0,0,-0.73,0,0,0.15,0,0,0,0,0.09,0,0,0,0.32,0.04,0,0.11,0.04,0,0,0,0,0.23,0,0,0,0,0],[-0.58,0.21,0.08,0,-0.75,0,0,0.15,0.05,0,0,0,0.16,0,0,0,0.35,0.09,0,0.15,0.09,0,0,0,0,0.2,0,0,0,0,0],[-0.58,0.2,0.11,0,-0.8,0,0,0.15,0.06,0,0,0,0.06,0,0,0,0.37,0.09,0,0.2,0.09,0,0,0,0,0.17,0,0,0,0,0],[-0.59,0.21,0.12,0,-0.8,0,0,0.15,0.07,0,0,0,0.01,0,0,0,0.35,0.01,0,0.24,0.03,0,0,0,0,0.14,0,0,0,0,0],[-0.61,0.33,0.18,0,-0.79,0,0,0.15,0,0,0,0,0,0,0,0,0.31,0,0,0.31,0.03,0,0,0,0,0.21,0,0,0,0,0],[-0.64,0.48,0.18,0,-0.79,0,0,0.15,0,0,0,0,0,0,0,0,0.3,0.23,0,0.36,0.29,0,0,0,0,0.21,0,0,0,0,0],[-0.69,0.38,0.15,0,-0.77,0,0,0.15,0,0,0,0,0,0,0,0,0.3,0.35,0,0.2,0.39,0,0,0,0,0.07,0,0,0,0,0],[-0.69,0.34,0.15,0,-0.73,0,0,0.15,0,0,0,0,0,0,0,0,0.23,0.38,0,0.19,0.39,0,0,0,0,0,0,0,0,0,0],[-0.68,0.32,0.16,0,-0.75,0,0,0.15,0,0,0,0,0,0,0,0,0.19,0.42,0,0.2,0.4,0,0,0,0,0,0,0,0,0,0],[-0.65,0.35,0.16,0,-0.73,0,0,0.15,0,0,0,0,0,0,0,0,0.18,0.42,0,0.23,0.4,0,0,0,0,0,0,0,0,0,0],[-0.66,0.4,0.16,0,-0.68,0,0,0.15,0,0,0,0,0,0,0,0,0.22,0.26,0,0.23,0.3,0,0,0,0,0,0,0,0,0,0],[-0.24,0.42,0,0,-0.72,0.25,0,0.15,0,0,0,0,0,0,0,0,0.4,0,0,0.14,0,0,0,0,0,0,0,0,0,0,0]] },
    suspicious: { fps: 5, f: [[-0.58,-1,0.34,0,-0.71,0,0,0.55,0,0.32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.58,-1,0.37,0,-0.85,0,0,0.51,0,0.32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.59,-1,0.39,0,-0.85,0,0,0.48,0,0.32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.56,-1,0.39,0,-0.81,0,0,0.38,0,0.32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.52,-1,0.32,0,-0.8,0,0,0.32,0,0.32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.49,-1,0.28,0,-0.84,0,0,0.19,0,0.32,0,0,0,0,0,0,0.05,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.53,-1,0.28,0,-0.88,0,0,0.15,0,0.32,0,0,0,0,0,0,0.05,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.57,-1,0.3,0,-0.89,0,0,0.15,0,0.32,0,0,0,0.02,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.58,-1,0.3,0,-0.9,0,0,0.15,0,0.32,0,0,0,0,0,0,0.04,0,0,0,0.01,0,0,0,0,0,0,0,0,0,0],[-0.59,-1,0.29,0,-0.91,0,0,0.15,0,0.32,0,0,0,0,0,0,0.04,0,0,0,0.02,0,0,0,0,0,0,0,0,0,0],[-0.62,-1,0.26,0,-0.93,0,0,0.15,0,0.32,0,0,0,0,0,0,0.06,0,0,0,0.02,0,0,0,0,0,0,0,0,0,0],[-0.62,-1,0.25,0,-0.94,0,0,0.15,0,0.32,0,0,0,0,0,0,0.08,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0],[-0.58,-1,0.24,0,-0.94,0,0,0.15,0,0.32,0,0,0,0,0,0,0.09,0.05,0,0,0.09,0,0,0,0,0,0,0,0,0,0],[-0.57,-1,0.23,0,-0.94,0,0,0.15,0,0.32,0,0,0,0,0,0,0.09,0.15,0,0,0.16,0,0,0,0,0,0,0,0,0,0],[-0.48,-1,0.22,0,-0.94,0,0,0.15,0,0.32,0,0,0,0,0,0,0.09,0.18,0,0,0.17,0,0,0,0,0,0,0,0,0,0],[-0.44,-1,0.22,0,-1,0,0,0.15,0,0.32,0,0,0,0.08,0,0,0.14,0.29,0,0,0.3,0,0,0,0,0,0,0,0,0,0],[-0.44,-1,0.16,0,-1,0,0,0.15,0,0.32,0,0,0,0.12,0,0,0.14,0.3,0,0,0.34,0,0,0,0,0,0,0,0,0,0],[-0.4,-1,0.16,0,-1,0,0,0.15,0,0.32,0,0,0,0.15,0,0,0.06,0.32,0,0,0.35,0,0,0,0,0,0,0,0,0,0],[-0.43,-1,0.16,0,-1,0,0,0.15,0,0.32,0,0,0,0.14,0,0,0.04,0.35,0,0,0.37,0,0,0,0,0,0,0,0,0,0],[-0.43,-1,0.19,0,-1,0,0,0.15,0,0.32,0,0,0,0.2,0,0,0.04,0.51,0,0,0.47,0,0,0,0,0,0,0,0,0,0],[-0.5,-1,0.21,0,-1,0,0,0.15,0,0.32,0,0,0,0.18,0,0.02,0.11,0.51,0,0,0.52,0,0,0,0,0,0,0,0,0,0],[-0.64,-1,0.21,0,-1,0,0,0.15,0,0.32,0,0,0,0.09,0,0.02,0.14,0.53,0,0,0.52,0,0,0,0,0,0,0,0,0,0],[-0.67,-1,0.22,0,-1,0,0,0.15,0,0.32,0,0,0,0,0,0.02,0.19,0.53,0,0,0.52,0,0,0,0,0,0,0,0,0,0],[-0.68,-0.95,0.24,0,-1,0,0,0.15,0,0.28,0,0,0,0,0,0,0.19,0.5,0,0,0.48,0,0,0,0,0,0,0,0,0,0],[-0.64,-0.86,0.24,0,-0.97,0,0,0.15,0,0.21,0,0,0,0,0,0,0.21,0.42,0,0,0.44,0,0,0,0,0,0,0,0,0,0],[-0.64,-0.89,0.23,0,-0.88,0,0,0.15,0,0.24,0,0,0,0,0,0,0.17,0.47,0,0,0.41,0,0,0,0,0,0,0,0,0,0],[-0.69,-0.98,0.23,0,-0.87,0,0,0.15,0,0.3,0,0,0.02,0,0,0,0.16,0.41,0,0,0.37,0,0,0,0,0,0,0,0,0,0]] },
    surprised: { fps: 5, f: [[1,1,0.78,0.41,0.11,0,0,0,0,0,0,0,0,0,0,0,0.65,0,0,0,0.34,0,0,0,0,0,0,0,0,0,0],[1,1,0.86,0.61,0.05,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.97,1,0.86,0.67,-0.06,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.68,1,0.81,0.67,-0.09,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.62,1,0.67,0.65,-0.06,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.5,1,0.63,0.62,-0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.28,1,0.59,0.62,-0.09,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.5,0.62,-0.12,0,0,0,0.3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.45,0.58,-0.15,0,0,0,0.27,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.41,0.55,-0.17,0,0,0,0.24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.16,1,0.41,0.55,-0.17,0,0,0,0.24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0.41,0.64,-0.26,0,0,0,0.24,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0.41,0.66,-0.27,0,0,0,0.25,0,0,0,0.08,0,0,0,0,0,0,0,0.05,0,0,0,0,0,0,0,0,0,0],[0.97,1,0.41,0.61,-0.26,0,0,0,0.25,0,0,0,0.14,0,0,0,0,0,0,0,0.1,0,0,0,0,0,0,0,0,0,0],[0.68,1,0.42,0.59,-0.28,0,0,0,0.25,0,0,0,0.14,0,0,0,0,0,0,0,0.03,0,0,0,0,0,0,0,0,0,0],[0.62,1,0.41,0.57,-0.03,0,0,0,0,0,0,0,0.15,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.5,1,0.42,0.57,-0.03,0,0,0,0,0,0,0,0.05,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.28,1,0.4,0.54,-0.07,0,0,0,0,0,0,0,0.05,0,0,0,0.05,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.3,0.58,-0.24,0,0,0,0.18,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.18,0.61,-0.23,0,0,0,0.11,0,0,0,0.02,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.18,1,0.15,0.57,-0.15,0,0,0,0.09,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0.16,1,0.15,0,-0.16,0,0,0,0,0,0,0,0.16,0,0,0,0,0.03,0,0,0.02,0,0,0,0,0,0,0,0,0,0]] },
    disgust: { fps: 5, f: [[-0.09,-0.47,0,0,-0.2,0.29,0,0,0,0.43,0,0,0,0,0,0.73,0.1,0.3,0.12,0,0.13,0,0,0,0,0.57,0,0,0,0,0],[-0.17,-0.42,0,0,-0.14,0.3,0,0,0,0.56,0,0,0,0,0,0.9,0.11,0.37,0.16,0,0.17,0,0,0,0,0.9,0,0,0,0,0],[-0.19,-0.49,0,0,-0.1,0.3,0,0,0,0.6,0,0,0,0.13,0,0.95,0.14,0.37,0.17,0,0.17,0,0,0,0,0.9,0,0,0,0,0],[-0.26,-0.51,0,0,-0.1,0.27,0,0,0,0.61,0,0,0,0.22,0,0.97,0.17,0.21,0.19,0,0.08,0,0,0,0,0.9,0,0,0,0,0],[-0.24,-0.61,0,0,-0.09,0.27,0,0,0,0.59,0,0,0,0.25,0,0.94,0.17,0.17,0.2,0,0.05,0,0,0,0,0.9,0,0,0,0,0],[-0.23,-0.61,0,0,-0.1,0.26,0,0,0,0.57,0,0,0,0.14,0,0.91,0.17,0.09,0.2,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.21,-0.58,0,0,-0.1,0.26,0,0,0,0.5,0,0,0,0.08,0,0.82,0.17,0,0.19,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.19,-0.58,0,0,-0.09,0.25,0,0,0,0.4,0,0,0,0.07,0,0.7,0.16,0,0.17,0,0,0,0,0,0,0.9,0,0,0,0,0],[-0.13,-0.57,0,0,-0.09,0.24,0,0.01,0,0.28,0,0,0,0.09,0,0.55,0.15,0,0.15,0,0,0,0,0,0,0.77,0,0,0,0,0],[-0.09,-0.49,0,0,-0.09,0.24,0,0.01,0,0.24,0,0,0,0.07,0,0.5,0.11,0,0.14,0,0,0,0,0,0,0.59,0,0,0,0,0],[-0.07,-0.41,0,0,-0.04,0.23,0,0.01,0,0,0,0,0,0.05,0,0.47,0.1,0,0.13,0,0,0,0,0,0,0.51,0,0,0,0,0],[-0.04,-0.41,0,0,-0.04,0.21,0,0.01,0,0,0,0,0,0.01,0,0.47,0.09,0,0.12,0,0,0,0,0,0,0.49,0,0,0,0,0],[-0.03,-0.41,0,0,-0.05,0.19,0,0.02,0,0,0,0,0,0,0,0.48,0.08,0,0.11,0,0,0,0,0,0,0.49,0,0,0,0,0],[-0.04,-0.45,0,0,-0.07,0.19,0,0.02,0,0,0,0,0,0,0,0.48,0.08,0,0.1,0,0,0,0,0,0,0.54,0,0,0,0,0]] },
    skeptical: { fps: 5, f: [[-0.54,-0.91,0,0,0.03,0.18,0,0.11,0,0.24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.21,0.13,0,0,0,0,0],[-0.5,-0.98,0,0,0.01,0.33,0,0.1,0,0.3,0,0,0,0,0,0,0.01,0,0,0,0,0,0,0,0.41,0.15,0,0,0,0,0],[-0.5,-0.88,0,0,-0.01,0.33,0,0.11,0,0.22,0,0,0,0,0,0,0.01,0,0,0,0,0,0,0,0.41,0.18,0,0,0,0,0],[-0.43,-0.73,0,0,-0.05,0.31,0,0.1,0,0.1,0,0,0,0,0,0,0.02,0,0,0,0,0,0,0,0.34,0.17,0,0,0,0,0],[-0.47,-0.68,0,0,-0.07,0.24,0,0.13,0,0.07,0,0,0,0,0,0,0.03,0,0,0,0,0,0,0,0.28,0.26,0,0,0,0,0],[-0.51,-0.6,0,0,-0.09,0.22,0,0.2,0,0,0,0,0,0,0,0,0.07,0,0,0,0,0,0,0,0.25,0.33,0,0,0,0,0],[-0.53,-0.57,0,0,-0.09,0.2,0,0.22,0,0,0,0,0,0,0,0,0.1,0,0,0,0,0,0,0,0.23,0.37,0,0,0,0,0],[-0.5,-0.54,0,0,-0.08,0.18,0,0.22,0,0,0,0,0,0,0,0,0.11,0,0,0,0,0,0,0,0.2,0.55,0,0,0,0,0],[-0.47,-0.56,0,0,-0.07,0.18,0,0.21,0,0,0,0,0,0,0,0,0.1,0,0,0,0,0,0,0,0.17,0.55,0,0,0,0,0],[-0.47,-0.59,0,0,-0.07,0.18,0,0.21,0,0,0,0,0,0,0,0,0.09,0,0,0,0,0,0,0,0.16,0.42,0,0,0,0,0],[-0.5,-0.63,0,0,-0.08,0.18,0,0.22,0,0.03,0,0,0,0,0,0,0.08,0,0,0,0,0,0,0,0.14,0.31,0,0,0,0,0],[-0.51,-0.71,0,0,-0.08,0.18,0,0.18,0,0.09,0,0,0,0,0,0,0.07,0,0,0,0,0,0,0,0.13,0.26,0,0,0,0,0],[-0.5,-0.74,0,0,-0.08,0.18,0,0.12,0,0.12,0,0,0,0,0,0,0.06,0,0,0,0,0,0,0,0.09,0.21,0,0,0,0,0],[-0.47,-0.75,0,0,-0.1,0.18,0,0.11,0,0.12,0,0,0,0.04,0,0,0.05,0,0,0,0,0,0,0,0.09,0.16,0,0,0,0,0],[-0.45,-0.78,0,0,-0.1,0.18,0,0.11,0,0.15,0,0,0,0.02,0,0,0.05,0,0,0,0,0,0,0,0.05,0.12,0,0,0,0,0],[-0.43,-0.8,0,0,-0.11,0.19,0,0.13,0,0.16,0,0,0,0,0,0,0.05,0,0,0,0,0,0,0,0.03,0.08,0,0,0,0,0],[-0.1,-0.47,0,0,-0.02,0.27,0,0.05,0,0,0,0,0.6,0,0,0,0.01,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.1,-0.52,0,0,-0.05,0.28,0,0.04,0,0,0,0,0.73,0,0,0,0,0,0,0,0,0,0,0.08,0,0,0,0,0,0,0],[-0.16,-0.66,0,0,-0.07,0.28,0,0.01,0,0.05,0,0,0.67,0,0,0,0,0,0,0,0,0,0,0.08,0,0,0,0,0,0,0],[-0.26,-0.74,0,0,-0.08,0.28,0,0.01,0,0.11,0,0,0.51,0,0,0,0,0,0,0,0,0,0,0.04,0,0,0,0,0,0,0],[-0.34,-0.81,0,0,-0.09,0.26,0,0,0,0.17,0,0,0.35,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-0.34,-0.83,0,0,-0.09,0.26,0,0,0,0.18,0,0,0.33,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]] },
    sulk: { fps: 5, f: [[-0.57,-0.84,0,0,0.07,0,0,0.08,0,0.19,0,0,0,0.07,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.56,-0.78,0,0,0.07,0,0,0.1,0,0.15,0,0,0,0.04,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.49,-0.83,0,0,0.05,0,0,0.14,0,0.18,0,0,0,0.04,0,0,0,0.15,0.18,0.06,0,0,0,0,0,0.9,1,0,0,0,0],[-0.49,-0.83,0,0,0.02,0,0,0.15,0,0.18,0,0,0,0.09,0,0,0,0.15,0.18,0.07,0,0,0,0,0,0.9,1,0,0,0,0],[-0.61,-0.71,0,0,-0.02,0,0,0.15,0,0.16,0,0,0,0.09,0,0,0,0.15,0.19,0.1,0,0,0,0,0,0.9,1,0,0,0,0],[-0.67,-0.72,0,0,-0.03,0,0,0.15,0,0.15,0,0,0,0.11,0,0,0,0.15,0.19,0.1,0,0,0,0,0,0.9,1,0,0,0,0],[-0.69,-0.79,0,0,-0.03,0,0,0.16,0,0.15,0,0,0,0.12,0,0,0,0.15,0.19,0.09,0,0,0,0,0,0.9,1,0,0,0,0],[-0.74,-0.79,0,0,-0.04,0,0,0.16,0,0.15,0,0,0,0.09,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.78,-0.81,0,0,-0.04,0,0,0.08,0,0.17,0,0,0,0.07,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.82,-0.99,0,0,-0.09,0,0,0.08,0,0.31,0,0,0,0.11,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.84,-1,0,0,-0.09,0,0,0.11,0,0.32,0,0,0,0.15,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.84,-0.95,0,0,-0.09,0,0,0.11,0,0.28,0,0,0,0.17,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.85,-0.91,0,0,-0.08,0,0,0.11,0,0.25,0,0,0,0.15,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,1,0,0,0,0],[-0.93,-0.83,0,0,-0.09,0,0,0.12,0,0.19,0,0,0,0.16,0,0,0,0.15,0.2,0,0,0,0,0,0,0.9,0.99,0,0,0,0],[-0.93,-0.87,0,0,-0.08,0,0,0.16,0,0.22,0,0,0,0.14,0,0,0,0.15,0.2,0.02,0,0,0,0,0,0.9,0.96,0,0,0,0],[-0.85,-0.78,0,0,-0.07,0,0,0.14,0,0.14,0,0,0,0.13,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,0.94,0,0,0,0],[-0.83,-0.76,0,0,-0.06,0,0,0.13,0,0.13,0,0,0,0.1,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,0.86,0,0,0,0],[-0.79,-0.73,0,0,0.01,0,0,0.14,0,0.11,0,0,0,0.09,0,0,0,0.15,0.18,0,0,0,0,0,0,0.9,0.85,0,0,0,0],[-0.79,-0.68,0,0,0.01,0,0,0.13,0,0.07,0,0,0,0.09,0,0,0,0.15,0.17,0,0,0,0,0,0,0.9,0.86,0,0,0,0],[-0.93,-0.65,0,0,-0.04,0,0,0.1,0,0.06,0,0,0,0.11,0,0,0,0.15,0.19,0,0,0,0,0,0,0.9,0.81,0,0,0,0],[-0.98,-0.64,0,0,-0.07,0.01,0,0.13,0,0.06,0,0,0,0.15,0,0,0,0.15,0.19,0.02,0,0,0,0,0,0.9,0.79,0,0,0,0],[-0.99,-0.63,0,0,-0.07,0.01,0,0.19,0,0.04,0,0,0,0.14,0,0,0,0.15,0.19,0.02,0,0,0,0,0,0.9,0.79,0,0,0,0],[-0.98,-0.64,0,0,-0.08,0.02,0,0.2,0,0.03,0,0,0,0.11,0,0,0,0.15,0.2,0.01,0,0,0,0,0,0.9,0.83,0,0,0,0],[-0.96,-0.72,0,0,-0.1,0.03,0,0.2,0,0.09,0,0,0,0.08,0,0,0,0.15,0.2,0.06,0,0,0,0,0,0.9,0.88,0,0,0,0],[-0.97,-0.75,0,0,-0.1,0.03,0,0.22,0,0.12,0,0,0,0.09,0,0,0,0.15,0.2,0.06,0,0,0,0,0,0.9,0.89,0,0,0,0],[-0.95,-0.83,0,0,-0.09,0.03,0,0.27,0,0.19,0,0,0,0.17,0,0,0,0.15,0.19,0.06,0,0,0,0,0,0.9,0.85,0,0,0,0],[-0.97,-0.84,0,0,-0.06,0.01,0,0.35,0,0.19,0,0,0,0.21,0,0,0,0.15,0.18,0.05,0,0,0,0,0,0.9,0.83,0,0,0,0],[-0.96,-0.88,0,0,-0.07,0,0,0.37,0,0.23,0,0,0,0.19,0,0,0,0.15,0.17,0.05,0,0,0,0,0,0.9,0.76,0,0,0,0],[-0.94,-0.93,0,0,-0.09,0,0,0.34,0,0.26,0,0,0,0.19,0,0,0,0.15,0.17,0.03,0,0,0,0,0,0.9,0.76,0,0,0,0],[-0.94,-0.87,0,0,-0.1,0,0,0.34,0,0.22,0,0,0,0.16,0,0,0,0.15,0.18,0.03,0,0,0,0,0,0.9,0.75,0,0,0,0],[-0.92,-0.83,0,0,-0.11,0.01,0,0.3,0,0.18,0,0,0,0.2,0,0,0,0.15,0.19,0.03,0,0,0,0,0,0.9,0.74,0,0,0,0],[-0.9,-0.86,0,0,-0.11,0.01,0,0.3,0,0.21,0,0,0,0.18,0,0,0,0.15,0.18,0,0,0,0,0,0,0.9,0.75,0,0,0,0]] },
    wink: { fps: 10, once: true, f: [[0.05,-0.07,0.57,0,0.34,0,0,0,0,0,0,0,0,0,0,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[0.06,-0.09,0.58,0,0.32,0,0,0,0,0,0,0,0,0,0.02,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[0.07,-0.1,0.59,0,0.29,0,0,0.14,0,0,0,0,0,0,0.02,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[0.08,-0.1,0.48,0,0.3,0,0,0.12,0,0,0,0,0,0,0.02,0,0,0,0.04,0,0,0,0,0,0,0,0,0,0,0,0],[-0.09,0.63,0,0,0.27,0.48,0,0.24,0,0,0,0,0,0.46,0,0,0,0,0.25,0,0,0,0.9,0.42,0,0,0,0,0,0,0],[-0.2,1,0,0,0.32,0.72,0,0,0,0,0,0,0,1,0,0,0,0,0.37,0,0,0,1,0.6,0,0,0,0,0,0,0],[-0.32,1,0,0,0.33,0.71,0,0,0,0,0,0,0,1,0,0,0,0,0.37,0,0,0,1,0.6,0,0,0,0,0,0,0],[-0.69,0.74,0,0,0.34,0.44,0,0,0,0,0,0,0,1,0,0,0,0,0.33,0,0,0,0.98,0.36,0,0,0,0,0,0,0],[-0.39,0.2,0,0,0.38,0.06,0,0,0,0,0,0,0,0.47,0,0,0,0,0.19,0,0,0,0,0,0,0,0,0,0,0,0],[-0.27,0.13,0,0,0.36,0,0,0,0,0,0,0,0,0.25,0,0,0,0,0.14,0,0,0,0,0,0,0,0,0,0,0,0],[-0.12,-0.01,0.49,0,0.35,0,0,0,0,0,0,0,0,0.14,0,0,0,0,0.1,0,0,0,0,0,0,0,0,0,0,0,0],[-0,-0.15,0.66,0,0.38,0,0,0,0,0,0,0,0,0.04,0,0,0,0,0.07,0,0,0,0,0,0,0,0,0,0,0,0],[-0,-0.12,0.67,0,0.38,0,0,0,0,0,0,0,0,0,0,0,0,0,0.07,0,0,0,0,0,0,0,0,0,0,0,0]] },
    puff: { fps: 5, f: [[0.24,-0.21,0,0,-0.47,0,0,0.92,0,0,0.32,0,0,0,0.42,0,0,0,0,0.52,0,0,0,0,0.05,0,0,1,0,0,0],[-0.29,-0.4,0,0,-0.42,0,0,0.88,0,0,0,0,0,0.06,0,0,0,0,0,0.58,0,0,0,0,0,0,0,1,0,0,0],[-0.34,-0.39,0,0,-0.42,0,0,0.88,0,0,0,0,0,0.08,0,0,0,0,0.01,0.65,0,0,0,0,0,0,0,1,0,0,0],[-0.59,-0.39,0,0,-0.42,0,0,0.81,0,0,0,0,0,0.08,0,0,0,0,0.04,0.61,0,0,0,0,0,0,0,1,0,0,0],[-0.67,-0.43,0,0,-0.41,0,0,0.77,0,0,0,0,0,0.09,0,0,0,0,0.05,0.61,0,0,0,0,0,0,0,1,0,0,0],[-0.72,-0.42,0,0,-0.37,0,0,0.74,0,0,0,0,0,0.06,0,0,0,0,0.06,0.68,0,0,0,0,0,0,0,1,0,0,0],[-0.72,-0.42,0,0,-0.38,0,0,0.79,0,0,0,0,0,0.06,0,0,0.06,0,0.06,0.69,0,0,0,0,0,0,0,0.94,0,0,0],[-0.66,-0.41,0,0,-0.38,0,0,0.79,0,0,0,0,0,0.06,0,0,0.07,0,0.05,0.69,0,0,0,0,0,0,0,1,0,0,0],[-0.66,-0.41,0.06,0,-0.42,0,0,0.72,0,0,0,0,0,0.09,0,0,0.08,0,0.04,1,0,0,0,0,0,0,0,1,0,0,0],[-0.66,-0.3,0.17,0,-0.46,0,0,0.7,0,0,0,0,0,0.1,0,0,0.22,0,0.04,1,0,0,0,0,0,0,0,1,0,0,0],[-0.67,-0.28,0.19,0,-0.5,0,0,0.88,0,0,0,0,0,0.08,0,0,0.26,0,0.04,1,0,0,0,0,0,0,0,1,0,0,0],[-0.66,-0.21,0.19,0,-0.5,0,0,0.88,0,0,0,0,0,0.03,0,0,0.26,0,0.03,1,0,0,0,0,0,0,0,1,0,0,0],[-0.65,-0.25,0.18,0,-0.48,0,0,0.73,0,0,0,0,0,0.01,0,0,0.24,0,0.03,1,0,0,0,0,0,0,0,1,0,0,0],[-0.61,-0.27,0.14,0,-0.48,0,0,0.74,0,0,0,0,0,0,0,0,0.23,0,0.03,1,0,0,0,0,0,0,0,0.98,0,0,0],[-0.6,-0.31,0.1,0,-0.51,0,0,0.91,0,0,0,0,0,0,0,0,0.23,0,0.03,1,0,0,0,0,0,0,0,0.97,0,0,0],[-0.6,-0.32,0.1,0,-0.53,0,0,0.92,0,0,0,0,0,0,0,0,0.22,0,0.03,1,0,0,0,0,0,0,0,0.88,0,0,0]] },
    seethe: { fps: 5, f: [[-0.18,-0.58,0.07,0,0.25,0,0,1,0,0,0,0,0,0,0,0,0,0,0.2,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-0.68,0,0,0.26,0,0,0.89,0,0.06,0,0,0,0.04,0,0,0,0,0.33,0,0,0,0,0,0,0,0,0,0,0,0],[-1,-0.68,0,0,0.26,0,0,1,0,0.06,0,0,0,0.04,0,0,0,0,0.31,0,0,0,0,0,0,0,0,0,0,0,0],[-0.47,-0.71,0.2,0,0.07,0,0,1,0,0.09,0,0,0,0,0,0.29,0,0,0.23,0,0,0,0,0,0,0.48,0,0,0,0,0],[-0.47,-0.71,0.29,0,0.07,0,0,0.96,0,0.09,0,0,0,0,0,0.29,0,0,0.22,0,0,0,0,0,0,0.41,0,0,0,0,0],[-0.7,-0.79,0.31,0,-0.05,0,0,0.88,0,0.15,0,0,0,0,0,0.27,0,0,0.22,0,0,0,0,0,0,0.23,0,0,0,0,0],[-0.73,-0.78,0.31,0,-0.06,0,0,0.88,0,0.15,0,0,0,0,0,0.26,0,0,0.24,0,0,0,0,0,0,0.23,0,0,0,0,0],[-0.63,-0.62,0.3,0,-0.06,0,0,0.87,0,0.02,0,0,0,0,0,0.25,0,0,0.24,0,0,0,0,0,0,0.66,0,0,0,0,0],[-0.55,-0.55,0.3,0,-0.1,0,0,0.84,0,0,0,0,0,0,0,0.22,0,0,0.21,0,0,0,0,0,0,0.66,0,0,0,0,0],[-0.52,-0.55,0.31,0,-0.21,0,0,0.84,0,0,0,0,0,0,0,0.15,0,0,0.17,0,0,0,0,0,0,0.35,0,0,0,0,0],[-0.51,-0.62,0.32,0,-0.21,0,0,0.85,0,0.02,0,0,0,0,0,0.04,0,0,0.16,0,0,0,0,0,0,0.15,0,0,0,0,0],[-0.49,-0.54,0.32,0,-0.22,0,0,0.86,0,0,0,0,0,0,0,0.04,0,0,0.13,0,0,0,0,0,0,0.04,0,0,0,0,0],[-0.54,-0.66,0.31,0,-0.25,0,0,0.8,0,0.05,0,0,0,0,0,0.01,0,0,0.12,0,0,0,0,0,0,0,0,0,0,0,0],[-0.65,-0.76,0.26,0,-0.29,0,0,0.83,0,0.13,0,0,0,0,0,0.03,0,0,0.12,0,0,0,0,0,0,0,0,0,0,0,0],[-0.65,-0.97,0.26,0,-0.3,0,0,0.83,0,0.3,0,0,0,0,0,0.1,0,0,0.14,0,0,0,0,0,0,0,0,0,0,0,0],[-0.61,-1,0.25,0,-0.29,0,0,0.84,0,0.32,0,0,0,0,0,0.15,0,0,0.16,0,0,0,0,0,0,0,0,0,0,0,0],[-0.6,-0.87,0.24,0,-0.22,0,0,0.85,0,0.22,0,0,0,0,0,0.15,0,0,0.16,0,0,0,0,0,0,0.32,0,0,0,0,0],[-0.54,-0.83,0.24,0,-0.21,0,0,0.87,0,0.19,0,0,0,0,0,0.13,0,0,0.15,0,0,0,0,0,0,0.56,0,0,0,0,0],[-0.51,-0.88,0.22,0,-0.18,0,0,0.85,0,0.22,0,0,0,0,0,0.06,0,0,0.15,0,0,0,0,0,0,0.6,0,0,0,0,0],[-0.49,-0.92,0.21,0,-0.19,0,0,0.82,0,0.26,0,0,0,0,0,0.05,0,0,0.14,0,0,0,0,0,0,0.51,0,0,0,0,0],[-0.46,-0.86,0.21,0,-0.2,0,0,0.82,0,0.2,0,0,0,0,0,0.04,0,0,0.13,0,0,0,0,0,0,0.22,0,0,0,0,0]] },
    snarlR: { fps: 15, f: [[-0.36,-0.84,0,0.1,-0.19,0.17,0,0,0,0.5,0,0,0,0.43,0,1,0.35,0,0.34,0,0,0,0,0,0,0,0,0,1,0,1],[-0.54,-1,0,0.1,-0.15,0.21,0,0,0,0.5,0,0,0,0.41,0,1,0.35,0,0.47,0,0,0,0,0,0.06,0,0,0,1,0,1],[-0.52,-1,0,0.1,-0.15,0.23,0,0,0,0.5,0,0,0,0.44,0,1,0.35,0,0.54,0,0,0,0,0,0.14,0,0,0,1,0,0.93],[-0.5,-1,0,0.1,-0.15,0.24,0,0,0,0.5,0,0,0,0.44,0,1,0.35,0,0.55,0,0,0,0,0,0.19,0,0,0,1,0,0.83],[-0.46,-0.99,0,0.1,-0.15,0.26,0,0,0,0.5,0,0,0,0.4,0,1,0.35,0,0.56,0,0,0,0,0,0.17,0,0,0,1,0,0.76],[-0.42,-0.99,0,0.1,-0.15,0.28,0,0,0,0.5,0,0,0,0.37,0,1,0.35,0,0.57,0,0,0,0,0,0.18,0.04,0,0,1,0,0.59],[-0.4,-0.99,0,0.1,-0.15,0.29,0,0,0,0.5,0,0,0,0.38,0,1,0.35,0,0.59,0,0,0,0,0,0.21,0.17,0,0,1,0,0.59],[-0.46,-0.82,0,0.1,-0.15,0.3,0,0,0,0.5,0,0,0,0.36,0,1,0.35,0,0.59,0,0,0,0,0,0.21,0.3,0,0,1,0,0.55],[-0.48,-0.76,0,0.1,-0.15,0.31,0,0,0,0.5,0,0,0,0.35,0,1,0.35,0,0.59,0,0,0,0,0,0.25,0.42,0,0,1,0,0.55],[-0.52,-0.72,0,0.1,-0.15,0.31,0,0,0,0.8,0,0,0,0.28,0,1,0.35,0,0.59,0,0,0,0,0,0.22,0.42,0,0,1,0,0.55],[-0.52,-0.72,0,0.1,-0.15,0.31,0,0,0,0.8,0,0,0,0.28,0,1,0.35,0,0.59,0,0,0,0,0,0.22,0.42,0,0,1,0,0.55],[-0.52,-0.72,0,0.1,-0.15,0.31,0,0,0,0.8,0,0,0,0.28,0,1,0.35,0,0.56,0,0,0,0,0,0.22,0.41,0,0,1,0,0.39]] },
    snarlL: { fps: 15, f: [[-0.22,-0.44,0,0,-0.76,0.17,0,0,0,0.42,0,0,0.16,0,0,1,0.22,0,0.22,0,0,0,0,0.04,0,0,0,0,0.84,0.73,0],[-0.63,-0.84,0,0,-0.78,0.2,0,0,0,0.5,0,0,0.26,0,0,1,0.31,0,0.34,0,0,0,0,0.08,0,0,0,0,1,1,0],[-0.82,-0.99,0,0.1,-0.78,0.23,0,0,0,0.5,0,0,0.31,0,0,1,0.35,0,0.42,0,0,0,0,0.14,0,0,0,0,1,1,0],[-0.84,-1,0,0.1,-0.7,0.26,0,0,0,0.5,0,0,0.29,0,0,1,0.35,0,0.45,0,0,0,0,0.15,0,0,0,0,1,1,0],[-0.8,-1,0,0.1,-0.59,0.29,0,0,0,0.5,0,0,0.3,0,0,1,0.35,0,0.48,0,0,0,0,0.23,0,0,0,0,1,1,0],[-0.84,-1,0,0.1,-0.5,0.3,0,0,0,0.5,0,0,0.32,0,0,1,0.35,0,0.51,0,0,0,0,0.27,0,0,0,0,1,1,0],[-0.87,-1,0,0.1,-0.49,0.31,0,0,0,0.5,0,0,0.31,0,0,1,0.35,0,0.53,0,0,0,0,0.25,0,0.03,0,0,1,1,0],[-0.8,-1,0,0.1,-0.49,0.32,0,0,0,0.5,0,0,0.25,0,0,1,0.35,0,0.53,0,0,0,0,0.17,0,0.03,0,0,1,1,0],[-0.8,-1,0,0.1,-0.49,0.32,0,0,0,0.5,0,0,0.24,0,0,1,0.35,0,0.53,0,0,0,0,0.18,0,0.28,0,0,1,1,0],[-0.81,-0.98,0,0.1,-0.56,0.32,0,0,0,0.5,0,0,0.23,0,0,1,0.35,0,0.53,0,0,0,0,0.16,0,0.44,0,0,1,1,0],[-0.81,-0.98,0,0.1,-0.58,0.32,0,0,0,0.5,0,0,0.22,0,0,1,0.35,0,0.53,0,0,0,0,0.15,0,0.44,0,0,1,1,0],[-0.81,-0.98,0,0.1,-0.58,0.32,0,0,0,0.5,0,0,0.18,0,0,1,0.35,0,0.53,0,0,0,0,0.14,0,0.44,0,0,1,1,0],[-0.81,-0.98,0,0.1,-0.58,0.32,0,0,0,0.5,0,0,0.16,0,0,1,0.35,0,0.52,0,0,0,0,0.14,0,0.43,0,0,1,1,0]] }
};
const CAPK = ['brow', 'browIn', 'wide', 'jaw', 'smile', 'squint', 'grin', 'press', 'fear', 'scrunch',
  'browUpL', 'browUpR', 'browDnL', 'browDnR', 'outer', 'lipUp', 'part', 'lipsOut', 'cheekUp', 'chinUp', 'lipDown', 'eyeCloseL', 'eyeCloseR', 'squintL', 'squintR', 'flare',
  'pout', 'puff', 'sneer', 'snarlL', 'snarlR'];
function capSample(key, uid, now, t0) {
  const C = CAPF[key]; if (!C) return null; const n = C.f.length; if (n < 2) return null;
  let x;
  if (C.once) { x = Math.max(0, (now - (t0 || now)) * C.fps); if (x >= n - 1) return null; }          /* a wink plays once */
  else { const per = (n - 1) / C.fps, ph = (now + ((uid || 0) * 2.371) % 50) % (2 * per); x = (ph < per ? ph : 2 * per - ph) * C.fps; }
  const i = Math.min(n - 2, Math.floor(x)), u = x - i, a = C.f[i], b = C.f[i + 1], out = {};
  for (let j = 0; j < CAPK.length; j++) out[CAPK[j]] = a[j] + (b[j] - a[j]) * u;
  return out;
}
/* which captured face a moment calls for, and how strongly; null keeps the game's own face */
function capPick(e, o, f) {
  if (!BFACE.cap || !e || !f || f.dead || f.lid >= 1) return null;
  if (e._bfCap) return [e._bfCap, e._bfCapS || 1, e._bfCapT];            /* scenes and the character lab (_bfCapT: when a wink starts) */
  const L = e._life || {}, F = o && o.fight, fs = F && F.st;
  if (fs === 'hit' || fs === 'stagger' || fs === 'wounded' || fs === 'crawl' || fs === 'choked' || fs === 'grabbed' || e.hitT > 0 || e.crawl || fs === 'die' || fs === 'ko') return null;
  if (e.knT > 0 || (e.v && e.v.sleeping)) return null;
  if (e.flee || e.surr || L.u === 'flinch' || (e.lawPose && (e.lawPose.st === 'cower' || e.lawPose.st === 'handsup'))) return ['scared', 1];
  const uid = +(e.v && e.v.dna ? e.v.dna.uid : e.id) || 0, now = performance.now() / 1000;
  if (fs === 'punch' || fs === 'swing') return [uid % 2 ? 'snarlL' : 'snarlR', 1];   /* teeth bared as the blow goes in, each on their own side */
  if (fs || e.brawl || (e.outlaw && e.outlaw.st === 'fight') || (e.lawPose && (e.lawPose.st === 'sword' || e.lawPose.st === 'aim' || e.lawPose.st === 'halt'))) return ['furious', 1];
  if (L.u === 'laugh') return ['happy', 1];
  if (L.u === 'mourn' || L.u === 'facepalm' || L.g === 'grief') return ['sad', 1.35];
  if (L.u === 'scoff') return ['disgust', .8];                            /* contempt: the curled lip */
  if (L.u === 'winded') return ['puff', 1];                               /* blowing hard */
  if (L.u === 'sigh') return ['puff', .6];
  if (L.u === 'wave' || L.u === 'tip' || L.u === 'nod') {                 /* a friendly greeting; one person in three winks with it, once */
    if (!e._bfWk) e._bfWk = now;
    if (uid % 3 === 0 && f.life834 === 'friend' && now - e._bfWk < 2.4) return ['wink', 1, e._bfWk + .3];
    return ['friendly', .8];
  }
  e._bfWk = 0;
  const tag = f.life834;
  if (tag === 'anger') return f.listen834 ? ['seethe', 1] : ['mad', 1];    /* angry while you talk: lips pressed, nostrils flaring */
  if (tag === 'fear') return ['scared', .85];
  if (tag === 'hurt') return (e.v && (e.v.age ?? 30) < 15) ? ['sulk', 1] : ['sad', .8];   /* a hurt child sulks */
  if (tag === 'grief') return ['sad', 1.3];
  if (tag === 'friend') return ['friendly', .55];
  if (tag === 'ill') return ['disgust', .4];                               /* queasy */
  if ((f.browIn || 0) <= -.5 && !(f.smile > 0)) return [(+(e.v && e.v.dna ? e.v.dna.uid : e.id) || 0) % 2 ? 'skeptical' : 'suspicious', .7];   /* someone who dislikes you, close by: some doubt you, some distrust you */
  return null;
}
{ const old = faceOf;
  faceOf = function (e, o) {
    const f = old.apply(this, arguments);
    try {
      const pk = capPick(e, o, f); if (!pk) return f;
      const s = capSample(pk[0], +(e.v && e.v.dna ? e.v.dna.uid : e.id) || 0, performance.now() / 1000, pk[2]); if (!s) return f;
      const k = pk[1], speaking = f.talk || f.speak835;
      for (const key of CAPK) { if (key === 'jaw' && speaking) continue; const v = s[key] * k; f[key] = key === 'brow' || key === 'browIn' || key === 'smile' ? Math.max(-1, Math.min(1, v)) : Math.max(0, Math.min(1, v)); }
      /* the head's broad smile and open jaw tear the lips apart together: a grinning mouth opens less */
      if ((f.grin || 0) > .3) f.jaw = Math.min(f.jaw || 0, Math.max(.2, .62 - f.grin * .35));
      /* 010 already squints any smile past .45: count only the captured squint beyond that */
      f.squint = Math.max(0, (f.squint || 0) - Math.max(0, (f.smile || 0) - .45) * .9) * .8;
      if (pk[0] === 'disgust' && L_scoff(e)) f.sneer = .5;
      f.lid = Math.min(f.lid || 0, .15); f.cap119 = pk[0];
    } catch (err) { BFACE.err = 'cap ' + err; }
    return f;
  };
}
function L_scoff(e) { return !!(e._life && e._life.u === 'scoff'); }
