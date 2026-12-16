/* PALE16: the Pale carry their minds in their bodies (Jessie, 16 Dec: "add the weight system to the pale ones, the dumb
   ones should be starving and the smart ones should be muscular and average like Alvaro"; "the really smart ones need
   to be max weight").
   What: a Pale's mind is already counted (mind72, 011: the people it has eaten plus its base; feral below 2, speaking from
   2, whole from 5). Its body now follows it, through the same body model as everyone (BODYCOMP16, Jessie's sculpts):
     - feral: starving (starve1 .9, almost no fat, wasted muscle), toward Jessie's starved man and woman;
     - speaking: fed and strong, the build Alvaro was sculpted with (fat .33, muscle .79);
     - whole: max weight (fat 1), toward Jessie's max-weight sculpts.
   The weight system: as with people, the body moves at night (the daily tick), a step toward what its mind now is; a
   night after it has eaten (eatCorpse71 / feedLiving71) the step is larger. A Pale first seen, risen or spawned starts
   at its body. A Pale with no record in the medical ledger (the camp's) counts as feral.
   Gameplay [G]: weight is strength and slowness. A starved Pale is frail (health x.8); a fed one a little stronger
   (x1.1); a heavy one takes far more to bring down (x1.4) but moves slower (x.8 at max weight). The first time the
   player sees each kind close, a line says what the body tells (the island remembers: it is kept on the Pale's DNA).
   Why: one body model for everyone; the Pale's hunger and cognition (docs/PALE-FEEDING.md) now show in the body.
   Research: docs/BODY-SHAPE.md §7 (the sculpts, the nightly change). The tie between eating and the Pale's mind is the
   game's fiction (mind72), so every claim here is [G].
   Save: dn.pale16 {t, ate, seen} on the Pale's DNA, optional; old saves take their body on first sight.
   Cost: the nightly step loops over the foes once a day; first sight is checked once a second, nothing per frame. */
const PALE16 = (() => {
  const api = { steps: 0, seen: 0, last: null };
  const TIER = { feral: { fat: .04, fit: .25, st: .9, hp: .8, spd: 1 }, speaking: { fat: .33, fit: .79, st: 0, hp: 1.1, spd: 1.02 }, whole: { fat: 1, fit: .6, st: 0, hp: 1.4, spd: .8 } };
  api.TIER = TIER;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isPale = e => !!(e && !e.dead && typeof FOE_TYPES69 !== 'undefined' && FOE_TYPES69.has(e.type) && e.cdna);
  function mindOf(e) {
    try { const q = med71()?.people[id71(e)]; if (!q || q.role !== 'pale') return 0; return mind72(id71(e)); } catch (_) { return 0; }
  }
  const tierOf = m => m >= MIND72.whole ? 'whole' : m >= MIND72.speak ? 'speaking' : 'feral';
  api.tierOf = e => tierOf(mindOf(e));
  const st16 = d => d.pale16 || (d.pale16 = { t: '', ate: -1, seen: {} });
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
        const fed = s.ate >= dayCount - 1, k = tierOf(mindOf(e)); if (setBody(e, fed ? .6 : .3, k)) n++; }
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
  let tSee = 0;
  function look(now) {
    if (now - tSee < 1000) return; tSee = now;
    try { if (!running || typeof P === 'undefined' || inMenu || paused) return; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!isPale(e)) continue; settle(e);
        const dx = e.x - P.x, dz = e.z - P.z, dd = Math.hypot(dx, dz); if (dd > 14 || dd < .5 || (dx * fx + dz * fz) / dd < .55) continue;
        const s = st16(e.cdna), k = s.t; if (!k || s.seen[k]) continue; s.seen[k] = dayCount;
        const R = CAMP70.pale16 || (CAMP70.pale16 = {}); if (R[k]) continue; R[k] = dayCount; api.seen++; /* once per kind per world */
        toast('pale16', SEE[k], 6200); try { if (typeof event71 === 'function') event71('pale16-seen', { kind: k, who: id71(e) }); } catch (_) {} return; }
    } catch (e) { console.warn('pale16 look', e); }
  }
  api.look = look;
  HH.on('tick:after', function () { look(performance.now()); }, { id: 'claude1/pale16:look', owner: 'claude1' });
  return api;
})();
