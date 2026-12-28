/* Lisuna's body remembers (AFTER16, 22 Dec): what she has just lived through stays in her body for a while.
   What: one pose layer on the shared rig (poseBones:pose, after the cinema poses) for whoever wears Lisuna's body
   (castId 'orig.lisuna') while her act is live (HH.islandNight.active), in play and in the scenes alike.
   - Her hands shake after the fold and after the attack: a fine tremor of both hands and forearms that fades over about a
     minute. The days call AFTER16.fright(level, why): the fold .55 (Oren feeding Oswin), the attack 1, pulling Asha clear .85.
   - She breathes hard after running: her own speed while she is played builds an exertion level; her shoulders and chest
     rise with each breath, faster and deeper the harder she ran, and settle after she stops. When she stops after a hard
     run she catches her breath out loud (her recorded clip, combat_recover, 055zzzj), once a run.
   - The bitten arm: if Lisuna put her arm between them (story.asha === 'lisuna'), she holds that forearm to her chest
     with the other hand for the next two minutes; after that she favours it for the rest of her act: the arm stays close
     and hardly swings, as if under her sleeve (CINEMATIC-EMOTION.md §3.3: "she favours the arm").
   Why: Jessie, 22 Dec, the first three days, idea 3 ("Lisuna's body remembers what happened").
   Research: docs/LISUNA-BODY-MEMORY.md.
   [S] Physiological tremor sits at about 8-12 Hz; fear and adrenaline make it bigger and visible in the hands
   (Wikipedia, Physiologic tremor; AMBOSS, Tremor; Am Fam Physician 2003;68:1545, as used for Ralena in 055zzzl).
   [S] Heart rate falls fastest in the first one to two minutes after sprinting (a repeated-sprint study: about 49 beats
   a minute down after one minute, about 62 after two, PMC8424088). [S] Running breath locks to the stride, commonly
   one breath to two strides (Bramble & Carrier 1983, Science, as in 055zzzl). [S] Guarding, holding and rubbing an
   injured part are recognised protective pain behaviours.
   [G] The amplitudes, the 22 s tremor decay, the 35 s exertion decay, the two minutes of holding the arm, and which
   arm (the left forearm, which leaves her right hand for the lamp and the jar).
   Cost: a few sines per drawn Lisuna body; state updates at most once a frame; nothing allocated per frame. */
const AFTER16 = { on: true, shake: 0, why: '', exert: 0, breath: 0, caught: false, bitAt: -1, applied: 0, err: null, log: [] };
{
  const A16 = AFTER16, TAU_SHAKE = 22, TAU_EXERT = 35, CLUTCH = 120;
  let last = 0, t = 0, lastPh = null;
  function live() { try { return !!HH.islandNight?.active; } catch (_) { return false; } }
  function story() { try { return HH.lisunaDays?.live?.()?.story || null; } catch (_) { return null; } }
  function update() {
    const now = performance.now();
    if (now - last < 4) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; t += dt;
    A16.shake *= Math.exp(-dt / TAU_SHAKE);
    if (A16.shake < .01) A16.shake = 0;
    let v = 0;
    try { if (typeof playerDNA === 'function' && playerDNA().castId === 'orig.lisuna') v = Math.hypot(P.vx, P.vz); } catch (_) {}
    // Her stamina leads (055zzzzzzz7): spent, she pants, and goes on panting a while after it has come back.
    // Without it: running (over 3.2 m/s) fills it in about 14 s; a jog slowly; walking and standing let it fall.
    const E16 = HH.effort16?.on() ? HH.effort16 : null;
    if (E16) { const to = E16.pant(); A16.exert += (to - A16.exert) * (1 - Math.exp(-dt / (to > A16.exert ? 2.2 : 11))); }
    else if (v > 3.2) A16.exert = Math.min(1, A16.exert + dt / 14);
    else if (v > 2.2) A16.exert = Math.min(1, A16.exert + dt / 40);
    else A16.exert *= Math.exp(-dt / TAU_EXERT);
    // One breath to two strides while running; at rest it slows toward 0.25 Hz as she recovers.
    // With her own stride at hand the breath is locked to the steps themselves; spent and standing she pants, about one a second.
    const rate = v > 3.2 ? .75 : .25 + (E16 ? .75 : .5) * A16.exert, ph16 = E16 && v > 2.4 && HH.stride16?.on() ? HH.stride16.player.ph : null;
    if (ph16 != null && lastPh != null && ph16 >= lastPh && ph16 - lastPh < 3) A16.breath += (ph16 - lastPh) * .5; else A16.breath += dt * rate * 6.2832;
    lastPh = ph16;
    if (A16.breath > 6.2832) A16.breath -= 6.2832;
    if (A16.exert > .6 && v < .6 && !A16.caught) {
      A16.caught = true;
      try { HH.lisunaVoice?.cue?.('combat_recover'); } catch (_) {}
    }
    if (A16.exert < .3) A16.caught = false;
    const s = story();
    // A save loaded after the bite: she is already past holding it and only favours it.
    if (s && s.asha === 'lisuna' && A16.bitAt < 0) A16.bitAt = t - CLUTCH;
    else if (s && s.asha !== 'lisuna') A16.bitAt = -1;
  }
  function fright(level, why) {
    if (!A16.on) return;
    if (level > A16.shake) { A16.shake = level; A16.why = why || ''; }
    A16.log.push(why || '');
    if (A16.log.length > 8) A16.log.shift();
  }
  function bitten() { A16.bitAt = t; }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!A16.on || !dn || dn.castId !== 'orig.lisuna' || !live()) return;
    try {
      update();
      const now = performance.now() / 1000;
      // The tremor: two slightly different frequencies near 9.5 Hz so the hands never move together.
      const s = A16.shake;
      if (s > .02) {
        const a = .04 * s;
        A.lf += a * Math.sin(now * 61.3); A.rf += a * Math.sin(now * 57.8 + 1.3);
        A.la += a * .5 * Math.sin(now * 66.1 + .4); A.ra += a * .5 * Math.sin(now * 59.4 + 2.1);
      }
      // The breath: shoulders and chest rise on the in-breath, a little lean forward while she is still blown.
      const e = A16.exert;
      if (e > .05) {
        const b = Math.sin(A16.breath), up = Math.max(0, b);
        A.T1[0] += -.05 * e + .03 * e * b;
        A.la += .05 * e * up; A.ra += .05 * e * up;
        A.H1[0] += .03 * e * b;
      }
      // The bitten left forearm: held to her chest, then favoured.
      if (A16.bitAt >= 0) {
        if (t - A16.bitAt < CLUTCH && o?.pose117 !== 'clutch16') {
          if (!(HH.stand16 && HH.stand16.hold(A, D, dn, o, 'cradleL', 1, .45))) {
            A.la = .78; A.lf = 2.0;
            if (!o?.pose117 || o.pose117 === 'watch' || o.pose117 === 'heed16') { A.ra = .62; A.rf = 1.75; }
          }
        } else if (t - A16.bitAt >= CLUTCH) {
          if (!(HH.stand16 && HH.stand16.standing(dn))) { A.la *= .35; A.lf = Math.max(A.lf, 1.05); }
        }
      }
      A16.applied++;
    } catch (err) { A16.err = err.message; }
  }, { id: 'claude2-after16-pose', owner: 'claude2', order: 9500 });
  function debug() { return { shake: +A16.shake.toFixed(3), why: A16.why, exert: +A16.exert.toFixed(3), caught: A16.caught, bitten: A16.bitAt >= 0, applied: A16.applied, log: A16.log.slice(), err: A16.err }; }
  // update: also stepped from the game's logic (055zzzzr), so her breath keeps time when few frames are drawn.
  Object.assign(A16, { fright, bitten, debug, update, reset() { A16.shake = 0; A16.exert = 0; A16.bitAt = -1; A16.caught = false; t = 0; } });
}
