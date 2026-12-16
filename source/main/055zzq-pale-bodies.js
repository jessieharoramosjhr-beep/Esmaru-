/* PALE16: the Pale carry their minds in their bodies, and both run on food (Jessie, 16 Dec: "the dumb ones should be
   starving and the smart ones should be muscular and average like Alvaro"; "the really smart ones need to be max
   weight"; "the only reason there is dumb pale ones is lack of food"; "they get their memories, they can still become
   dumb again till they eat").
   What: a Pale's memories are already counted (mind72, 011: the people it has eaten plus its base; feral below 2,
   speaking from 2, whole from 5). Hunger now dims that mind: a day after its last meal (the record's fedAt, set by every
   kind of meal: a body, a living victim, a portion the player feeds it, rising) it starts to slip, and after about
   four days without food it is feral, whatever it remembers. The memories are kept: one meal and it is itself again.
   mind72 is wrapped, so speech, bonds, night visits and families all follow the dimmed mind.
   Its body follows the same mind, through the same body model as everyone (BODYCOMP16, Jessie's sculpts):
     - feral: starving (starve1 .9, almost no fat, wasted muscle), toward Jessie's starved man and woman;
     - speaking: fed and strong, the build Alvaro was sculpted with (fat .33, muscle .79);
     - whole: max weight (fat 1), toward Jessie's max-weight sculpts.
   The weight system: as with people, the body moves at night (the daily tick), a step toward what its mind now is; a
   night after it has eaten the step is larger. A Pale first seen, risen or spawned starts at its body. A Pale with no
   record in the medical ledger counts as feral.
   Gameplay [G]: weight is strength and slowness. A starved Pale is frail (health x.8); a fed one a little stronger
   (x1.1); a heavy one takes far more to bring down (x1.4) but moves slower (x.8 at max weight). The first time the
   player sees each kind close, a line says what the body tells; a Pale seen slipping or coming back gets a line too.
   Why: one body model for everyone; food drives the Pale's body and mind together (docs/PALE-FEEDING.md).
   Research: docs/BODY-SHAPE.md §7-8. [S] starvation dulls concentration and judgment (Keys 1950, Minnesota); the
   memories, the dimming rate and the instant return on a meal are the game's fiction [G].
   Save: dn.pale16 {t, m, ate, seen} on the Pale's DNA and q.dim16 on its record, both optional; old saves start the
   hunger clock when the Pale is first counted after the update, so no Pale wakes up feral on load.
   Cost: the nightly step loops over the foes once a day; sight is checked once a second, nothing per frame. */
const PALE16 = (() => {
  const api = { steps: 0, seen: 0, last: null };
  const TIER = { feral: { fat: .04, fit: .25, st: .9, hp: .8, spd: 1 }, speaking: { fat: .33, fit: .79, st: 0, hp: 1.1, spd: 1.02 }, whole: { fat: 1, fit: .6, st: 0, hp: 1.4, spd: .8 } };
  api.TIER = TIER;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isPale = e => !!(e && !e.dead && typeof FOE_TYPES69 !== 'undefined' && FOE_TYPES69.has(e.type) && e.cdna);
  /* hunger dims the mind; the memories stay. Hours count from the last meal, or from when this update first counted the
     Pale (old saves), whichever is later. Free for a day, then down to nothing over three more. */
  const GRACE = 24, FADE = 72;
  const hungerH = q => { if (!q) return 0; if (q.dim16 === undefined) q.dim16 = now71(); return Math.max(0, now71() - Math.max(q.fedAt ?? -1e9, q.dim16)); };
  const dimOf = q => clamp(1 - (hungerH(q) - GRACE) / FADE, 0, 1);
  api.hungerH = e => { try { return hungerH(med71()?.people[id71(e)]); } catch (_) { return 0; } };
  const _mind = mind72; api.memOf = id => _mind(id);
  mind72 = function (id) { const m = _mind(id); if (m === 99) return m; try { const q = med71()?.people[Number(id)]; return Math.floor(m * dimOf(q)); } catch (_) { return m; } };
  function mindOf(e) {
    try { const q = med71()?.people[id71(e)]; if (!q || q.role !== 'pale') return 0; return mind72(id71(e)); } catch (_) { return 0; }
  }
  const tierOf = m => m >= MIND72.whole ? 'whole' : m >= MIND72.speak ? 'speaking' : 'feral';
  api.tierOf = e => tierOf(mindOf(e));
  const st16 = d => d.pale16 || (d.pale16 = { t: '', m: '', ate: -1, seen: {} });
  /* strength from the body itself, so a Pale half way between kinds is half way in strength too */
  function mults(d) {
    const heavy = clamp(((d.fat ?? .35) - .33) / .67, 0, 1), starve = clamp(d.starve1 || 0, 0, 1);
    return { hp: 1 + .4 * heavy + .1 * (1 - heavy) * (1 - starve) - .3 * starve, spd: 1 - .2 * heavy };
  }
  api.mults = mults;
  function setBody(e, f, k) {
    const d = e.cdna, T = TIER[k]; if (!T) return false; const m0 = mults(d);
    const fat = +((d.fat ?? .35) + (T.fat - (d.fat ?? .35)) * f).toFixed(4), fit = +((d.fit ?? .4) + (T.fit - (d.fit ?? .4)) * f).toFixed(4), st = +((d.starve1 || 0) + (T.st - (d.starve1 || 0)) * f).toFixed(3);
    const moved = Math.abs(fat - (d.fat ?? .35)) > .002 || Math.abs(fit - (d.fit ?? .4)) > .002 || Math.abs(st - (d.starve1 || 0)) > .002;
    d.fat = fat; d.baseFat = fat; d.fit = fit; if (st > .001) d.starve1 = st; else delete d.starve1;
    if (moved) { d._v = (d._v || 1) + 1; const m1 = mults(d); if (e.hp > 0 && m0.hp > 0) e.hp = Math.max(1, e.hp * m1.hp / m0.hp); }
    st16(d).t = k; return moved;
  }
  api.setBody = setBody;
  /* first sight: a new Pale takes its body at once */
  function settle(e) { const d = e.cdna, s = st16(d); if (s.t) return; setBody(e, 1, tierOf(mindOf(e))); }
  /* the night: a step toward what its mind now is; bigger after a meal */
  function night() {
    try { if (typeof ents === 'undefined') return; let n = 0;
      for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!isPale(e)) continue; const s = st16(e.cdna); if (!s.t) { settle(e); continue; }
        const q = med71()?.people[id71(e)], fed = q ? hungerH(q) < 24 : s.ate >= dayCount - 1, k = tierOf(mindOf(e)); if (setBody(e, fed ? .6 : .3, k)) n++; }
      api.steps += n; api.last = { day: dayCount, moved: n };
    } catch (e) { console.warn('pale16 night', e); }
  }
  api.night = night;
  const DAY = { last: -1 };
  HH.on('neighbourTick:before', function () { try { if (!running || DAY.last === dayCount) return; const first = DAY.last < 0; DAY.last = dayCount; if (!first) night(); } catch (e) { console.warn('pale16 daily', e); } }, { id: 'claude1/pale16:night', owner: 'claude1', order: -6100 });
  /* a meal: the eater is marked fed for the night */
  const fedMark = eater => { try { if (isPale(eater)) st16(eater.cdna).ate = dayCount; } catch (_) {} };
  if (typeof eatCorpse71 === 'function') { const _e = eatCorpse71; eatCorpse71 = function (eater) { const r = _e.apply(this, arguments); if (r) fedMark(eater); return r; }; }
  if (typeof feedLiving71 === 'function') { const _f = feedLiving71; feedLiving71 = function (eater) { const r = _f.apply(this, arguments); if (r) fedMark(eater); return r; }; }
  /* weight slows them */
  if (typeof steer === 'function') { const _st = steer; steer = function (e, tx, tz, speed, dt) { if (isPale(e) && e.cdna.pale16) { const m = mults(e.cdna).spd; if (m !== 1) return _st.call(this, e, tx, tz, speed * m, dt); } return _st.apply(this, arguments); }; }
  /* what the body tells, the first time each kind comes close and in view */
  const SEE = {
    feral: 'This one is starving. Skin over every rib, and it stalks as if the hunger walks it.',
    speaking: 'This one is fed and strong. It carries itself like a man who works, and it watches what you do.',
    whole: 'This one has eaten many. Heavy as a lord at table, slow, and its eyes follow you as if it is thinking.' };
  api.SEE = SEE;
  const TURN = {
    dim: 'It looked at you as if it knew you. Now it only looks at your hands. It has not eaten.',
    wake: 'It has eaten. Something comes back into its face, and it knows where it is again.' };
  api.TURN = TURN;
  const RANK = { feral: 0, speaking: 1, whole: 2 };
  let tSee = 0;
  function look(now) {
    if (now - tSee < 1000) return; tSee = now;
    try { if (!running || typeof P === 'undefined' || inMenu || paused) return; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!isPale(e)) continue; settle(e);
        const dx = e.x - P.x, dz = e.z - P.z, dd = Math.hypot(dx, dz); if (dd > 14 || dd < .5 || (dx * fx + dz * fz) / dd < .55) continue;
        const s = st16(e.cdna), mk = tierOf(mindOf(e));
        if (s.m && s.m !== mk) { const up = RANK[mk] > RANK[s.m]; s.m = mk; toast('pale16', up ? TURN.wake : TURN.dim, 5200); api.turns = (api.turns || 0) + 1;
          try { event71(up ? 'pale16-wake' : 'pale16-dim', { who: id71(e), mind: mk }); } catch (_) {} return; }
        s.m = mk; const k = s.t; if (!k || s.seen[k]) continue; s.seen[k] = dayCount;
        const R = CAMP70.pale16 || (CAMP70.pale16 = {}); if (R[k]) continue; R[k] = dayCount; api.seen++; /* once per kind per world */
        toast('pale16', SEE[k], 6200); try { if (typeof event71 === 'function') event71('pale16-seen', { kind: k, who: id71(e) }); } catch (_) {} return; }
    } catch (e) { console.warn('pale16 look', e); }
  }
  api.look = look;
  HH.on('tick:after', function () { look(performance.now()); }, { id: 'claude1/pale16:look', owner: 'claude1' });
  return api;
})();
