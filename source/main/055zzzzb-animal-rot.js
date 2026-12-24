/* ROT16A: animals rot too (HH.animalRot16). Every animal carcass left on the land decays through the same stages as the
   human dead in ROT16 (055zzf): fresh, bloat, active, advanced, then bones and hide (or dried to leather in sun and dry
   air). It is the same clock: degree days from WEB16's temperature at the spot, cured by sun and dry wind, sped on by the
   scavengers (the guirres in Lisuna's island, 055zzzy; the scavengers of 054b).
   Why: Jessie, 21 Dec: "people who die on the island and aren't picked up... you should be able to see them rot", and
   the same for animals: a kill she leaves to rot is the seed of her losing herself (docs/plans/LISUNA-UNRAVELING.md).
   Research (docs/CANARY-YEAR.md "The dead"; docs/plans/LISUNA-UNRAVELING.md section 6):
     [S] decay runs on accumulated degree days; progression measured in ADD is about the same across bodies and
         environments; insects drive the rate far more than body size, and studies of carcass size and rate disagree
         (AAFS 2008 H41; Matuszewski et al., Int. J. Legal Med. 2014; Sutherland et al., Univ. Pretoria). So animals
         use ROT16's stage thresholds unchanged.
     [S] vultures find a carcass within about a day and strip it fast (ROT16's sources).
     [G] the colours of each stage on a coat; the swell; flies only while there is flesh, as for people.
   Shown in: look (the coat greys and greens, swells, darkens, then goes pale to bone; a stain on the ground; flies),
   sound (their buzz up close), her thoughts when she passes her own left kill (055zzzy), and the island's memory through
   the hunt's record (the eye and the unravelling read it).
   Frame rules: the decay pass runs once a real second over the carcasses only (from the main tick, or from render() in
   Lisuna's island, whose stage does not run the main tick); the look swaps two colour arrays for the
   draw and puts them back (054f's pattern); stain and flies are instanced boxes within 30 m (in Lisuna's island,
   cinema-layer meshes built once, within 20 m, the stain tilted to the slope), stateless from time;
   no allocation per frame (one scratch coat pair, reused; the look values are worked out once a second).
   Saves: a hunt kill keeps its decay on its own record (prep16.hunt16.kills[i].rot16 = [add, dry], optional), so a left
   goat is as far gone after a reload. Other carcasses keep it on the entity for as long as it lives. Owner claudeA. */
HH.animalRot16 = (() => {
  const STATS = { carcasses: 0, stages: {}, drawn: 0, flies: 0, err: '' };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ghs = () => (S.dayLen || 10) * 60 / 24;
  // One adapter per carcass, so ROT16.decay (written for body props) reads the animal's place and keeps its sums.
  function rec(e) {
    let r = e.rot16a;
    if (!r) {
      r = e.rot16a = { cx: e.x, cz: e.z, y: e.y, add16: 0, dry16: 0, eaten72: false, burned16: false, dayDied: 0 };
      const k = e.k16; if (k && k.rot16) { r.add16 = +k.rot16[0] || 0; r.dry16 = +k.rot16[1] || 0; }
    }
    return r;
  }
  const isCarc = e => e && e.carcass72 && !e.dead && !e.hidden && !e.skin111;
  function stageOf(e) { return e && e.rot16a ? ROT16.stageOf(e.rot16a) : 'fresh'; }
  // ---------- the pass, once a real second ----------
  let acc = 0;
  function pass(dt) {
    acc += dt; if (acc < 1) return; const dh = acc / ghs(); acc = 0; let n = 0;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i]; if (!isCarc(e)) continue; n++;
      const r = rec(e); r.cx = e.x; r.cz = e.z; r.y = e.y; r.eaten72 = (e.eaten111 || 0) > .05;
      ROT16.decay(r, dh);
      if (e.k16) e.k16.rot16 = [+r.add16.toFixed(2), +r.dry16.toFixed(3)];
      r.L = ROT16.lookOf(r);   // once a second, not per frame
      const st = ROT16.stageOf(r); if (st !== r.stage) { r.stage = st; STATS.stages[st] = (STATS.stages[st] || 0) + 1; }
    }
    STATS.carcasses = n;
  }
  let lastTick = 0, lastDraw = 0;
  function safePass(dt) { try { pass(dt) } catch (err) { if (!STATS.err) { STATS.err = String(err && err.stack || err); console.warn('rot16a', err) } } }
  HH.on('tick:filter', function (r, dt) {
    if (!running || typeof bmOn !== 'undefined' && bmOn || S.rot16 === false || typeof ROT16 === 'undefined') return r;
    lastTick = performance.now(); safePass(dt || 0);
    return r;
  }, { id: 'claudeA/rot16a:pass', owner: 'claudeA', order: 99441 });
  // Lisuna's island (the open days) runs its own stage, not the main tick, but every frame is still drawn: when the
  // tick has not run for two seconds, the pass runs from the draw instead, on real time (capped per frame).
  { const r0 = render; render = function () {
    const out = r0.apply(this, arguments), now = performance.now();
    if (now - lastTick > 2000 && S.rot16 !== false && typeof ROT16 !== 'undefined') safePass(lastDraw ? Math.min(.25, (now - lastDraw) / 1000) : 0);
    lastDraw = now; return out;
  }; }
  // ---------- the look: the coat follows ROT16's look values ----------
  // L = [green mottle, dark, dry (0..1 leather, then bone), swell]. Rot greys and greens the coat, then darkens it; at
  // the end the hide dries or goes to bone and the body sinks.
  const ROTC = [.38, .42, .26], DARKC = [.16, .13, .1], BONEC = [.84, .8, .7], LEATHC = [.36, .25, .15];
  const C0 = [0, 0, 0], C1 = [0, 0, 0], PAIR = [C0, C1];
  function tint(out, c, L, dryLeather) {
    for (let j = 0; j < 3; j++) {
      let v = c[j];
      v += (ROTC[j] - v) * clamp(L[0], 0, 1) * .8;
      v += (DARKC[j] - v) * clamp(L[1], 0, 1) * .85;
      v += ((dryLeather ? LEATHC[j] : BONEC[j]) - v) * clamp(dryLeather ? L[2] : (L[2] - .9) / .5, 0, 1);
      if (dryLeather) v += (LEATHC[j] - v) * clamp(L[2], 0, 1) * .7;
      out[j] = v;
    }
    return out;
  }
  { const old = drawFauna72; drawFauna72 = function (e) {
    const r = e && e.rot16a;
    if (!r || !r.L || !isCarc(e) || (r.add16 || 0) < 4 || typeof FCOAT72 === 'undefined' || !FCOAT72[e.type]) return old.apply(this, arguments);
    const col = FCOAT72[e.type], L = r.L, leather = (r.dry16 || 0) > .55;
    // Herd and wild goats take their coat from GOATCOAT82 (012, 054f), everything else from FCOAT72: swap whichever is used.
    const gi = e.type === 'goat72' && typeof GOATCOAT82 !== 'undefined' && e.coat82 != null && GOATCOAT82[e.coat82] ? e.coat82 : -1, gcol = gi >= 0 ? GOATCOAT82[gi] : null;
    const src = gcol || col;
    tint(C0, src[0], L, leather); tint(C1, src[1], L, leather);
    FCOAT72[e.type] = PAIR; if (gcol) GOATCOAT82[gi] = PAIR;
    const sz = e.sz111, ea = e.eaten111;
    e.sz111 = (sz || 1) * (1 + .14 * Math.max(0, L[3]));           // the bloat
    if (L[2] > 1) e.eaten111 = Math.max(ea || 0, .45 + .35 * clamp(L[2] - 1, 0, 1)); // sunk to hide and bone
    STATS.drawn++;
    try { return old.apply(this, arguments); } finally { FCOAT72[e.type] = col; if (gcol) GOATCOAT82[gi] = gcol; e.sz111 = sz; e.eaten111 = ea; }
  }; }
  // ---------- a stain under it, and flies while there is flesh (stateless: positions from time) ----------
  HH.on('drawProps:filter', function (r) {
    try {
      // Lisuna's island draws its things through the cinema layer instead (c117Marks, called from 055zzzy's draw): the
      // instanced box there stood the stain up on end.
      if (HH.bodies16 && BODY16.on) return r;   // 055zzzzzb draws the ground and the flies now, on her island too
      if (!(IB.ext && PF.L) || S.rot16aMarks === false || document.body.classList.contains('lisuna16')) return r; const t = performance.now() / 1000; let any = false;
      for (let i = 0; i < ents.length; i++) {
        const e = ents[i]; if (!isCarc(e) || !e.rot16a || (e.x - camEx) ** 2 + (e.z - camEz) ** 2 > 900) continue;
        const a = e.rot16a.add16 || 0; if (a < 6) continue; any = true;
        const big = (e.sz111 || 1) * (e.type === 'lizard72' ? .35 : 1);
        const s = clamp((a - 20) / 60, 0, 1), y = e.y + .012;   // on the ground it lies on (her island's or the main world's)
        if (s > 0) ibAdd('box', e.x, y, e.z, e.yaw || 0, .9 * big, .02, .55 * big, .1 + .05 * (1 - s), .085, .06, 1, 0, .8, 0);
        const flies = a > 8 && a < 120 && (WX.r || 0) < .3 ? Math.max(1, Math.round((a < 70 ? 6 : 3) * Math.min(1, big + .2))) : 0;
        for (let f = 0; f < flies; f++) {
          const ph = f * 1.7 + i, rr = (.18 + .2 * Math.sin(t * .7 + ph)) * Math.max(.5, big);
          ibAdd('box', e.x + Math.cos(t * (2.1 + f * .37) + ph) * rr, e.y + .25 * big + .2 * Math.sin(t * 3.3 + ph * 2), e.z + Math.sin(t * (1.8 + f * .41) + ph) * rr, 0, .025, .018, .025, .04, .04, .035, 1, 0, .5, 0);
          STATS.flies++;
        }
      }
      if (any) ibFlush(PF.L);
    } catch (err) { if (!STATS.err) STATS.err = String(err && err.message || err); }
    return r;
  }, { id: 'claudeA/rot16a:stain', owner: 'claudeA', order: 99442 });
  // ---------- the same marks through the cinema layer, for Lisuna's island (055zzzy calls this inside its draw) ----------
  if (typeof C117_BUILD !== 'undefined') {
    C117_BUILD.stain16a = d => mbEll(d, [0, .004, 0], [.5, .005, .32], [.17, .13, .08], 10, 0, 31);
    C117_BUILD.fly16a = d => mbEll(d, [0, 0, 0], [.014, .01, .018], [.04, .04, .035], 4, 0, 32);
  }
  function c117Marks() {
    if (S.rot16aMarks === false || typeof c117Put !== 'function' || HH.bodies16 && BODY16.on) return;
    const t = performance.now() / 1000;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i]; if (!isCarc(e) || !e.rot16a || (e.x - P.x) ** 2 + (e.z - P.z) ** 2 > 400) continue;  // within 20 m
      const a = e.rot16a.add16 || 0; if (a < 6) continue;
      const big = (e.sz111 || 1) * (e.type === 'lizard72' ? .35 : 1), s = clamp((a - 20) / 60, 0, 1);
      if (s > 0) {
        // Lie on the hillside: tilt the flat stain to the ground's slope there (h = a·x + b·z → roll asin(a/len), pitch atan(-b)).
        const G = typeof c117Gy === 'function' ? c117Gy : null, gy = G ? G(e.x, e.z) : e.y;
        const ga = G ? (G(e.x + .5, e.z) - G(e.x - .5, e.z)) : 0, gb = G ? (G(e.x, e.z + .5) - G(e.x, e.z - .5)) : 0, len = Math.hypot(ga, 1, gb);
        c117Put('stain16a', c117TRS(e.x, gy + .015, e.z, 0, Math.atan(-gb), Math.asin(ga / len), big * (.6 + .6 * s)));
      }
      const flies = a > 8 && a < 120 && (WX.r || 0) < .3 ? Math.max(1, Math.round((a < 70 ? 6 : 3) * Math.min(1, big + .2))) : 0;
      for (let f = 0; f < flies; f++) {
        const ph = f * 1.7 + i, rr = (.18 + .2 * Math.sin(t * .7 + ph)) * Math.max(.5, big);
        c117Put('fly16a', c117TRS(e.x + Math.cos(t * (2.1 + f * .37) + ph) * rr, e.y + .25 * big + .2 * Math.sin(t * 3.3 + ph * 2), e.z + Math.sin(t * (1.8 + f * .41) + ph) * rr, t * 9 + f));
        STATS.flies++;
      }
    }
  }
  // ---------- the buzz up close ----------
  let buzzT = 0;
  HH.on('tick:filter', function (r, dt) {
    if (!running || typeof AC === 'undefined' || !AC || typeof noiseHit !== 'function') return r; buzzT -= dt; if (buzzT > 0) return r; buzzT = 1 + Math.random() * .8;
    try {
      for (let i = 0; i < ents.length; i++) {
        const e = ents[i]; if (!isCarc(e) || !e.rot16a) continue; const a = e.rot16a.add16 || 0; if (a < 8 || a > 120) continue;
        const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < 6) { noiseHit(.3 + Math.random() * .4, .015 * (1 - d / 6), 190 + Math.random() * 90, 'bandpass'); break; }
      }
    } catch (_) {}
    return r;
  }, { id: 'claudeA/rot16a:buzz', owner: 'claudeA', order: 99443 });
  return {
    STATS, stageOf, c117Marks, isCarc,
    trace: () => ({ ...STATS, list: ents.filter(e => isCarc(e) && e.rot16a).slice(0, 8).map(e => [e.type, e.kind16 || '', +e.rot16a.add16.toFixed(1), ROT16.stageOf(e.rot16a)]) })
  };
})();
