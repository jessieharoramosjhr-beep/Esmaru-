/* ===================== [BODY SHADOW 16] BEGIN · owner claudeA · HH.bodyShadow16 =====================
   The sun's shadow of everybody in an acted scene is the shadow of the body that is drawn.

   Why: Jessie wants a still from the game to be taken for a photograph, and her walk home happens with the sun eight degrees over the sea, when a shadow is seven times as long as the woman. Looking at the
   moment the film becomes the game (work sheet 73) showed what was there: in the film no shadow at all (the drawing for it was only made once a ship or a prop had been seen), and in every other scene a stiff
   doll 1.75 m tall with both legs straight down, whatever the person did, and not made smaller for people who are drawn at .85: her own head stood in the doll's chest, so her hair was black in full sun. On a
   walk the player's own body, which nobody sees there, threw a second one.
   What it does: the joints of each body are kept as it is drawn; the next sun map gets seventeen rounded limbs between them, each a little thinner than the flesh round it, so nobody shades their own skin
   except where they really turn away from the sun. Clothes and cloth throw their own (055zzz7k, 055zzz7c).
   Cost: one draw of 1,360 triangles and 34 numbers of four for each body, twelve bodies at most; nothing allocated after the first time; no work for a body that is not drawn.
   Not for: the people of the open world outside a scene (031 l116Person), who still have the four eggs. */
HH.bodyShadow16 = (() => {
  const N = 17, MAX = 12, M = { on: true, err: null, n: 0, tris: 0 }, L = [], { hypot } = Math; for (let i = 0; i < MAX; i++) L.push({ uid: -1, f: -9, A: new Float32Array(N * 4), B: new Float32Array(N * 4) });
  let frame = 0, pr = null, vb = null, ib = null, ni = 0;
  /* where a joint is, and a way from it along the joint's own axes: x to the body's right... as the bones are built: column 0 across, 1 up, 2 back */
  function at(o, i, B, j, r, x, y, z) { const m = j * 16, k = i * 4; o[k] = B[m + 12] + B[m] * (x || 0) + B[m + 4] * (y || 0) + B[m + 8] * (z || 0); o[k + 1] = B[m + 13] + B[m + 1] * (x || 0) + B[m + 5] * (y || 0) + B[m + 9] * (z || 0); o[k + 2] = B[m + 14] + B[m + 2] * (x || 0) + B[m + 6] * (y || 0) + B[m + 10] * (z || 0); o[k + 3] = r; }
  const d = (B, a, b) => hypot(B[a * 16 + 12] - B[b * 16 + 12], B[a * 16 + 13] - B[b * 16 + 13], B[a * 16 + 14] - B[b * 16 + 14]);
  function keep(uid, B) {
    let e = null, old = L[0]; for (const q of L) { if (q.uid === uid) { e = q; break; } if (q.f < old.f) old = q; } if (!e) { if (old.f >= frame - 1) return; e = old; e.uid = uid; } e.f = frame; const a = e.A, b = e.B, s = (d(B, 7, 8) + d(B, 8, 23)) / .72, w = s * .85;   /* w: how thick, against somebody drawn at .85 */
    at(a, 0, B, 2, .078 * w, 0, .06, -.01); at(b, 0, B, 2, .072 * w, 0, .13, .01);                                          /* head */
    at(a, 1, B, 14, .042 * w); at(b, 1, B, 2, .040 * w);                                                                    /* neck */
    at(a, 2, B, 3, .040 * w); at(b, 2, B, 5, .040 * w);                                                                     /* across the shoulders */
    for (let i = 0; i < 2; i++) { const x = i ? .052 : -.052; at(a, 3 + i, B, 13, .080 * w, x, -.03, 0); at(b, 3 + i, B, 0, .074 * w, x, .05, 0);   /* the trunk is broader than it is deep: two side by side */
      const S = i ? 5 : 3, E = i ? 6 : 4, H = i ? 21 : 19, T = i ? 9 : 7, K = i ? 10 : 8, F = i ? 25 : 23; at(a, 5 + i, B, S, .036 * w); at(b, 5 + i, B, E, .029 * w); at(a, 7 + i, B, E, .030 * w); at(b, 7 + i, B, H, .021 * w); at(a, 9 + i, B, H, .026 * w, 0, -.03, 0); at(b, 9 + i, B, H, .018 * w, 0, -.13, 0);
      at(a, 11 + i, B, T, .066 * w); at(b, 11 + i, B, K, .043 * w); at(a, 13 + i, B, K, .043 * w); at(b, 13 + i, B, F, .027 * w); at(a, 15 + i, B, F, .026 * w, 0, -.02, .04); at(b, 15 + i, B, F, .020 * w, 0, -.045, -.12); }
    if (M.n < 1) M.n = 1;
  }
  HH.on('drawHumanMesh:after', (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o) => { if (M.on && o && o.pose117 !== undefined && !o.viewmodel63 && dn && typeof HU !== 'undefined' && HU.bones) try { keep(+dn.uid, HU.bones); } catch (e) { M.err = String(e && e.message || e); } }, { id: 'drawHumanMesh@bodyshadow16', owner: 'claudeA', order: 900100 });
  HH.on('render:before', () => { frame++; }, { id: 'render@bodyshadow16', owner: 'claudeA', order: 6, stage: 'render#light116' });
  /* one ball of 80 faces for each limb. Every point of it goes to the end of the limb it looks toward: a ball pulled apart is a rounded limb, and needs no other shape */
  function build() {
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = hypot(...v); return v.map(c => c / l); });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; const seen = {}, mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (seen[k] === undefined) { const v = V[a].map((c, i) => c + V[b][i]), l = hypot(...v); seen[k] = V.push(v.map(c => c / l)) - 1; } return seen[k]; };
    F = F.flatMap(([a, b, c]) => { const x = mid(a, b), y = mid(b, c), z = mid(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); const v = [], I = []; for (let k = 0; k < N; k++) { for (const p of V) v.push(p[0], p[1], p[2], k); for (const f of F) for (const i of f) I.push(i + k * V.length); }
    vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); ni = I.length;
    pr = L116.mk0(`attribute vec4 aV;uniform mat4 uL;uniform vec4 uA[${N}],uB[${N}];void main(){vec4 a=uA[int(aV.w+.5)],b=uB[int(aV.w+.5)],c=dot(aV.xyz,b.xyz-a.xyz)>0.?b:a;gl_Position=uL*vec4(c.xyz+aV.xyz*c.w,1.);}`, L116.PK);
  }
  /* 031 asks this first for the people of a scene. Whoever was drawn in the last picture has their own shadow; who was not (behind the lens, or this is their first picture) gets the doll, as small as they are */
  M.draw = (Mx, doll) => {
    if (!M.on || typeof L116 === 'undefined' || !L116.PK) return false; if (!pr) { try { build(); } catch (e) { M.err = 'build ' + (e && e.message); M.on = false; return false; } } let n = 0, bound = false; const u = pr.u, a = pr.a;
    for (const c of C117.cast) { const id = c.dna ? +c.dna.uid : -1; let e = null; for (const q of L) if (q.uid === id && q.f >= frame - 2) { e = q; break; } if (!e) continue; c.sh16 = frame; if (!bound) { bound = true; gl.useProgram(pr.p); enableAttrs(a.aV); gl.uniformMatrix4fv(u.uL, false, Mx); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(a.aV, 4, gl.FLOAT, false, 16, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); }
      gl.uniform4fv(u['uA[0]'], e.A); gl.uniform4fv(u['uB[0]'], e.B); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0); n++; }
    M.n = n; M.tris = n * ni / 3; for (const c of C117.cast) if (c.sh16 !== frame) { doll(c); } return true;
  };
  /* the player's own body stands in for somebody of the scene (her, on her walks): it throws no shadow of its own beside theirs */
  M.own = () => { if (!M.on || !C117.stage) return false; for (const c of C117.cast) if (Math.abs(c.x - P.x) < .4 && Math.abs(c.z - P.z) < .4) return true; return false; };
  return M;
})();
/* ===================== [BODY SHADOW 16] END ===================== */
