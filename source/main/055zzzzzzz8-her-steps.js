/* ===================== [HER STEPS 16] BEGIN · owner claudeA · HH.steps16 =====================
   Jessie, 28 Dec 2026, about Lisuna's run: "it sounds like Minecraft".

   Why it did: every ground had about five short clips, always at the same pitch and at one of three volumes, and they are steps in shoes.
   Now each footfall of hers is put together when the foot comes down, from real recordings:
   - the ground she is on (and the second one, where two run into each other);
   - the weight of a bare foot under it (Joseph Sardin, bare feet on a stair, with the wood taken out);
   - in grass, at a run, whole strides of somebody really running through tall grass;
   - under trees now and then a twig; tired, the foot that drags before it lifts.
   How loud each part is follows her speed without steps, and the hill, her tiredness and her rhythm: downhill and tired she
   comes down hard, in her rhythm she is light. Left and right differ a little. No clip comes back within four steps.
   - The air: over about 4 m/s, or against a wind, it is heard past her ears (the wind recording the island already has, only its
     low end), by the square of what she meets. It goes silent, and the source is let go, when there is none.
   Nobody else's steps change. Research: docs/RUNNING.md, docs/AUDIO-RESEARCH.md. Test: tests/her-run.cjs. ?run=old brings the
   old steps back. A footstep is one voice (HearthIslandAudio.play with layers); the lists are kept and filled again. */
HH.steps16 = (() => {
  'use strict';
  const { max, min, hypot, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, E = HH.effort16, API = { on: true, err: null, count: 0, last: null, air: 0 };
  const layer = () => ({ kind: '', sampleLevel: 0, rate: 1, skip: 0, delay: 0 }), FOOT = layer(), GRASS = layer(), SIDE = layer(), DRAG = layer(), TWIG = layer(), LAYERS = [FOOT, GRASS, SIDE, DRAG, TWIG];
  const OPT = { level: 0, rate: 1, pan: 0, cooldown: 0, sampleLevel: 1, layers: LAYERS }; TWIG.kind = 'twigSnap'; FOOT.kind = 'bareFoot'; GRASS.kind = 'runGrass'; GRASS.skip = .05;
  const HARD = { stepStone: 1, stepWood: 1, stepGravel: .7, stepLeaves: .75, stepGrass: .8, stepMud: .55, stepSand: .42 };   /* how much of the foot's own blow is left on each ground */
  const fail = e => { if (!API.err) { API.err = String(e && e.stack || e).slice(0, 300); console.warn('steps16', e); } };
  function second(kind) {   /* the other ground, where two meet */
    const g = g119At(P.x, P.z); if (!g || IN.on) return ''; const s = max(g.sand, g.black), l = max(g.pebble, g.picon), r = max(g.rock, g.lava * (1 - .5 * g.rope)); SIDE.sampleLevel = 0;
    let k = '', w = .18; if (kind !== 'stepSand' && s > w) { k = 'stepSand'; w = s; } if (kind !== 'stepGravel' && l > w) { k = 'stepGravel'; w = l; } if (kind !== 'stepStone' && r > w) { k = 'stepStone'; w = r; }
    SIDE.sampleLevel = k ? .7 * w : 0; return k;
  }
  function step() {
    const kind = materialSound112(P.x, P.y, P.z, false); if (!(kind in HARD)) return false;
    const v = hypot(P.vx, P.vz), u = clamp(v / 8.8, 0, 1), run = E.run, T = E.tiredness * run, side = HH.stride16?.player?.lastFall ? 1 : -1, down = clamp(-E.grade / .35, 0, 1), up = clamp(E.grade / .35, 0, 1), light = 1 - .28 * E.flow * (1 - T);
    const force = (.10 + .62 * Math.pow(u, .85)) * (1 + .35 * down * run - .10 * up) * (1 + .22 * T) * light, any = (.90 + .20 * Math.random());
    OPT.level = clamp(force * any, .06, 1.1); OPT.rate = (.95 + .10 * Math.random()) * (1 - .05 * T) * (side > 0 ? 1.012 : .988); OPT.pan = .11 * side;
    const grass = kind === 'stepGrass' ? clamp((v - 2.2) / 1.6, 0, 1) : 0; OPT.sampleLevel = 1 - .72 * grass; GRASS.sampleLevel = grass * (.9 + .3 * Math.random()); GRASS.rate = (.94 + .12 * Math.random()) * (1 - .04 * T);
    FOOT.sampleLevel = HARD[kind] * (.75 + .5 * run) * (1 + .3 * down + .25 * T); FOOT.rate = (.93 + .14 * Math.random()) * (1 - .05 * T) * (side > 0 ? 1.02 : .98);
    SIDE.kind = second(kind); SIDE.rate = .95 + .10 * Math.random();
    /* tired, or in loose ground, the foot drags as it leaves */ DRAG.kind = kind === 'stepSand' || E.loose > .4 ? 'stepSand' : kind === 'stepStone' || kind === 'stepWood' ? '' : 'stepGravel'; DRAG.sampleLevel = DRAG.kind ? clamp((T - .35) * .7 + .30 * E.loose * run, 0, .5) * (.6 + .6 * Math.random()) : 0; DRAG.rate = .74 + .08 * Math.random(); DRAG.delay = .11 + .05 * Math.random();
    TWIG.sampleLevel = kind === 'stepLeaves' && Math.random() < .14 ? .5 + .4 * Math.random() : 0; TWIG.rate = .9 + .25 * Math.random(); TWIG.delay = .02;
    API.count++; const l = API.last || (API.last = { kind: '', level: 0, rate: 0, foot: 0, grass: 0, drag: 0, side: '' }); l.kind = kind; l.level = OPT.level; l.rate = OPT.rate; l.foot = FOOT.sampleLevel; l.grass = GRASS.sampleLevel; l.drag = DRAG.sampleLevel; l.side = SIDE.kind;
    return effect112(kind, OPT);
  }
  { const old = sfx.step; sfx.step = function () { try { if (API.on && E.on() && !CB.crouch && !bmOn && !P.inWater && !SW119.wade && !(HH.wading16 && HH.wading16.depth() > .04) && step()) return; } catch (e) { fail(e); } return old.apply(this, arguments); }; }

  /* ---------- the air past her ears ---------- */
  let buf = null, asked = false, src = null, low = null, out = null, quiet = 0;
  /* six seconds of it in one channel, the end run into the beginning: the whole recording needn't stay in a phone's memory */
  function loopOf(b) { const r = b.sampleRate, n = Math.floor(min(6, b.duration * .7) * r), f = Math.floor(min(1.2, b.duration * .15) * r), a = b.getChannelData(0), o = AC.createBuffer(1, n, r), d = o.getChannelData(0), at = Math.floor(min(3, b.duration * .1) * r);
    for (let i = 0; i < n; i++) { const k = i < f ? i / f : 1; d[i] = a[at + i] * Math.sqrt(k) + (k < 1 ? a[at + n + i] * Math.sqrt(1 - k) : 0); } return o; }
  function load() { if (asked) return; asked = true; fetch('audio/amb/wind-trees.mp3').then(r => { if (!r.ok) throw Error(String(r.status)); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { buf = loopOf(b); }).catch(e => { API.air0 = String(e.message || e); setTimeout(() => { asked = false; }, 20000); }); }
  function air(dt) {
    if (typeof AC === 'undefined' || !AC || !master) return; let k = 0;
    if (API.on && E.on() && !IN.on && running && !paused && !document.hidden && S.volume > 0 && S.sfx !== false) { const r = max(0, E.v + E.head); k = clamp((r * r - 16) / 150, 0, 1) * clamp(E.v / 2, .25, 1); }
    API.air += (k - API.air) * (1 - exp(-dt * 2.5)); if (API.air < .004) { if (src && (quiet += dt) > 4) { try { src.stop(); } catch (_) {} src.disconnect(); src = null; } if (!src) return; } else quiet = 0;
    if (!buf) { load(); return; }
    if (!out) { low = AC.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = .4; out = AC.createGain(); out.gain.value = 0; low.connect(out); out.connect(master); }
    if (!src) { src = AC.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = .8; src.connect(low); src.start(0, Math.random() * buf.duration); quiet = 0; }
    { const t = AC.currentTime, g = out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.55 * API.air, t, .12); g.setTargetAtTime(0, t + .6, .2); }   /* a menu or a page that stops the game lets it die away by itself */ low.frequency.setTargetAtTime(260 + 700 * API.air, AC.currentTime, .15);
  }
  let airAt = 0; { const old = updatePlayer; updatePlayer = function (dt) { const r = old.apply(this, arguments); try { if ((airAt += dt) > .1) { air(airAt); airAt = 0; } } catch (e) { fail(e); } return r; }; }
  return API;
})();
/* ===================== [HER STEPS 16] END ===================== */
