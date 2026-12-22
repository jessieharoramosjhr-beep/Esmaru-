/* HAIR16: Lisuna's hair strands on synthetic motion, no browser.
   Checks what real long hair does: holds its style standing still, trails and bounces when she runs, swings past and
   settles when she stops, falls toward the ground when she bends, lags when she turns her head, drifts with the wind,
   never passes into her head, back or shoulders, behaves the same at 30 and 60 fps, and snaps back on a cut. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'source/main/055zzz6z-hair-strands.js'), 'utf8');
const ctx = { Math, Float32Array, Float64Array, Uint8Array, console }; vm.createContext(ctx);
vm.runInContext(src + ';this.HAIR16=HAIR16;', ctx);
const H = ctx.HAIR16;
const model = JSON.parse(fs.readFileSync(path.join(root, 'game/characters/lisuna/model.json')));
const buf = fs.readFileSync(path.join(root, 'game/characters/lisuna/hair.bin'));
const P = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
const M = H.build(P, 8, model.parts.hair.vertices, model.origins);
const O = model.origins, fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
ok(M.ok, 'guides fitted');
ok(M.rad[2] > .05 && M.rad[3] > .05 && M.rad[4] > .05, 'back colliders fitted ' + Array.from(M.rad).map(r => r.toFixed(3)));
ok(M.yt[3] < 1.15 && M.yt[0] > 1.25, 'long at the back, short by the face ' + Array.from(M.yt).map(r => r.toFixed(2)));

/* a body: pelvis 0, chest 1, head 2; bend forward at the hip, turn and nod the head at the neck */
const B = new Float32Array(56 * 16);
function rot(ax, ay, az) {   /* R = Ry(ay) * Rx(ax) * Rz(az), as a 3x3 row-major array */
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
  const Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return mul(Ry, mul(Rx, Rz));
}
function mul(a, b) { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; }
function app(R, v) { return [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]]; }
function setBone(j, R, w) { const m = j * 16; B.fill(0, m, m + 16); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) B[m + c * 4 + r] = R[r * 3 + c]; B[m + 12] = w[0]; B[m + 13] = w[1]; B[m + 14] = w[2]; B[m + 15] = 1; }
function pose(o) {
  const off = [o.x || 0, o.y || 0, o.z || 0], hip = [0, .95, 0], neck = O[2];
  const Rb = rot(-(o.bend || 0), o.yaw || 0, 0), Rh = rot(-(o.nod || 0), o.turn || 0, 0), Rt = mul(Rb, Rh);
  const body = q => { const v = app(Rb, [q[0] - hip[0], q[1] - hip[1], q[2] - hip[2]]); return [v[0] + hip[0] + off[0], v[1] + hip[1] + off[1], v[2] + hip[2] + off[2]]; };
  setBone(0, Rb, body(O[0])); setBone(1, Rb, body(O[1]));
  setBone(2, Rt, body(neck));
}
function run(st, from, to, fps, f, wind, each) {
  for (let t = from; t < to - 1e-9; t += 1 / fps) { pose(f(t)); H.step(M, st, B, t, ...(wind || [0, 0, 0])); if (each) each(t, st); }
}
const still = () => ({});
let worstClear = 1, nan = false;
const watch = (t, st) => { if (st.clear < worstClear && process.env.DIAG) console.log("clear", t.toFixed(2), st.clear.toFixed(4)); worstClear = Math.min(worstClear, st.clear); for (const v of st.x) if (!(v === v)) nan = true; };

/* 1. standing still: the style holds */
let st = H.state(M);
run(st, 0, 4, 60, still, null, watch);
ok(st.maxDisp < .03, 'standing still the style holds (largest offset ' + st.maxDisp.toFixed(3) + ' m)');
const restTip = Array.from(st.tip);

/* 2. running toward her face (-z) at 4.5 m/s, bobbing 3 cm at 2.8 steps a second */
const runPose = t => ({ z: -4.5 * (t - 4), y: .03 * Math.sin(2 * Math.PI * 2.8 * (t - 4)), x: .012 * Math.sin(Math.PI * 2.8 * (t - 4)) });
let tipZ = [], tipY = [];
run(st, 4, 6.5, 60, runPose, null, (t, s) => { watch(t, s); if (t > 5) { tipZ.push(s.tip[2]); tipY.push(s.tip[1]); } });
const meanZ = tipZ.reduce((a, b) => a + b, 0) / tipZ.length, bounce = Math.max(...tipY) - Math.min(...tipY);
ok(meanZ > restTip[2] + .03, 'running, the hair trails behind her (tips ' + (meanZ - restTip[2]).toFixed(3) + ' m back)');
ok(bounce > .006, 'running, the hair bounces with her steps (' + bounce.toFixed(3) + ' m)');

/* 3. a sudden stop (two steps, 0.35 s, as a runner stops): the hair swings past and settles */
const stopZ = -4.5 * 2.5 - 4.5 * .35 / 2;
const stopping = t => { const u = Math.min(1, (t - 6.5) / .35); return { z: -4.5 * 2.5 - 4.5 * .35 * (u - u * u / 2), y: .03 * (1 - u) * Math.sin(2 * Math.PI * 2.8 * (t - 4)) }; };
let minZ = 1, late = [];
run(st, 6.5, 10, 60, stopping, null, (t, s) => { watch(t, s); if (t < 7.7) minZ = Math.min(minZ, s.tip[2]); if (t > 9.5) late.push(s.maxDisp); });
ok(minZ < restTip[2] - .006, 'after a stop the hair swings forward past its rest (' + (minZ - restTip[2]).toFixed(3) + ' m)');
ok(Math.max(...late) < .035, 'and settles within three seconds (' + Math.max(...late).toFixed(3) + ' m)');

/* 4. bending forward 75 degrees: the long hair falls toward the ground instead of sticking out behind */
let bendY = 0;
run(st, 10, 13, 60, t => ({ z: stopZ, bend: Math.min(1, (t - 10) / .6) * 1.31 }), null, (t, s) => { watch(t, s); bendY = s.tip[1]; });
ok(bendY < -.05, 'bending over, the tips fall toward the ground (' + bendY.toFixed(3) + ' m below the styled shape)');

/* 5. a quick head turn, 70 degrees in 0.3 s: the tips lag, then follow */
run(st, 13, 15, 60, t => ({ z: stopZ }), null, watch);
let lag = 0;
run(st, 15, 16.5, 60, t => ({ z: stopZ, turn: Math.min(1, (t - 15) / .3) * 1.22 }), null, (t, s) => { watch(t, s); if (t < 15.5) lag = Math.max(lag, Math.hypot(s.tip[0], s.tip[2])); });
ok(lag > .03, 'turning her head, the long hair lags behind the turn (' + lag.toFixed(3) + ' m)');

/* 6. a side wind of 6 m/s from her left: the hair drifts with it */
let drift = 0;
run(st, 16.5, 20, 60, () => ({ z: stopZ }), [6, 0, 0], (t, s) => { watch(t, s); drift = s.tip[0]; });
ok(drift > .01, 'a side wind moves her hair (' + drift.toFixed(3) + ' m)');

ok(worstClear > -.004, 'never inside her head, back or shoulders (worst ' + worstClear.toFixed(4) + ' m)');
ok(!nan, 'no NaN');

/* 7. the same run at 30 fps and at uneven frame times ends close to the 60 fps run */
function tipAfterRun(fps, jitter) {
  const s = H.state(M); let t = 0, k = 0;
  while (t < 5) { pose(t < 2 ? {} : runPose(t + 2)); H.step(M, s, B, t, 0, 0, 0); t += (1 / fps) * (jitter ? (k++ % 3 === 0 ? 1.7 : .65) : 1); }
  return Array.from(s.tip);
}
const a60 = tipAfterRun(60), a30 = tipAfterRun(30), aj = tipAfterRun(45, true);
const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
ok(dd(a60, a30) < .03 && dd(a60, aj) < .03, 'frame rate does not change the motion (30 fps ' + dd(a60, a30).toFixed(3) + ', uneven ' + dd(a60, aj).toFixed(3) + ' m)');

/* 8. a cut (teleport) snaps the hair back to its style */
const before = st.resets; pose({ z: 40 }); H.step(M, st, B, 20.02, 0, 0, 0);
ok(st.resets === before + 1 && st.maxDisp === 0, 'a cut snaps the hair back');

/* 8b. a 90 degree facing set in one frame (a new shot) is a cut too, not a swing */
const st2 = H.state(M); pose({}); H.step(M, st2, B, 0, 0, 0, 0); for (let t = 1 / 60; t < 1; t += 1 / 60) { pose({}); H.step(M, st2, B, t, 0, 0, 0); }
const r2 = st2.resets; pose({ yaw: 1.57 }); H.step(M, st2, B, 1.0, 0, 0, 0);
ok(st2.resets === r2 + 1, 'a facing snapped in one frame is a cut');

/* 9. no allocation in the per-frame path */
const body = src.slice(src.indexOf('function substep'), src.indexOf('return { G, N'));
ok(!/\bnew\b|\[\s*\]|\{\s*\}/.test(body.replace(/\/\*[\s\S]*?\*\//g, '')), 'the frame step allocates nothing');

if (fails.length) { console.log('FAIL hair strands:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('PASS hair strands: style holds (' + st.maxDisp.toFixed(3) + '), trails ' + (meanZ - restTip[2]).toFixed(3) + ' m running, bounces ' + bounce.toFixed(3) +
  ', swings past ' + (minZ - restTip[2]).toFixed(3) + ', falls ' + bendY.toFixed(3) + ' bending, lags ' + lag.toFixed(3) + ' turning, wind ' + drift.toFixed(3) + ', clear ' + worstClear.toFixed(4) + ', frame-rate safe, cut, no allocation');
