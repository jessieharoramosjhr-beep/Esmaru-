/* Esmaru coast, seawater and the plants already on the island.
   Pure rules. The game (source/main/055zg) applies them. No rendering, no I/O.
   Old saves omit coast113 and load as a player with none of these effects. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoastHazards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FRESH_THIRST = 22;
  const SEA_THIRST = 1;
  const SALT_SEC = 46;
  const SALT_MUL = 2.55;
  const SALT_STAM = 0.45;
  const SALT_SWAY = 0.012;
  const SALT_HP0 = 0.04;
  const SEA_TOAST = 'Salt water. It only makes you thirstier.';

  const KEYS = ['salt', 'gulps', 'hpRate', 'dizzy', 'burn', 'burnAcc', 'prick', 'itch', 'slow', 'limp', 'sting', 'scratch', 'sore', 'soreRate', 'scrape', 'scrapes', 'wave', 'rip', 'ripAng', 'spine', 'surge', 'tide', 'tainted'];

  function blank() {
    return {
      salt: 0, gulps: 0, hpRate: 0, dizzy: 0, burn: 0, burnAcc: 0, prick: 0, itch: 0, slow: 0, limp: 0,
      sting: 0, scratch: 0, sore: 0, soreRate: 0, scrape: 0, scrapes: 0, wave: 0, rip: 0, ripAng: 0,
      spine: 0, surge: 0, tide: -1, tideClosed: false, tainted: 0, stingKind: ''
    };
  }

  function pack(s) {
    const o = { v: 1 };
    if (!s) return o;
    for (const k of KEYS) {
      const n = s[k];
      if (typeof n !== 'number' || !isFinite(n)) continue;
      if (k === 'tide') { if (n >= 0) o.tide = Math.round(n * 100) / 100; continue; }
      if (n !== 0) o[k] = Math.round(n * 100) / 100;
    }
    if (s.tideClosed) o.tideClosed = 1;
    if (s.stingKind === 'mow' || s.stingKind === 'sap') o.stingKind = s.stingKind;
    return o;
  }

  function unpack(raw) {
    const s = blank();
    if (!raw || raw.v !== 1 || typeof raw !== 'object') return s;
    for (const k of KEYS) if (typeof raw[k] === 'number' && isFinite(raw[k])) s[k] = raw[k];
    if (raw.tideClosed) s.tideClosed = true;
    if (raw.stingKind === 'mow' || raw.stingKind === 'sap') s.stingKind = raw.stingKind;
    return s;
  }

  /* River, well and rain collector are fresh. The sea, and a river mouth the tide has reached, is salt. */
  function waterKind(q) {
    q = q || {};
    if (q.source === 'rain' || q.source === 'well') return 'fresh';
    const sea = q.sea == null ? 0 : q.sea;
    const y = q.y == null ? sea + 2 : q.y;
    const tidalMouth = !!(q.river && q.tidal && y <= sea + 1.15);
    if (q.river && !tidalMouth) return 'fresh';
    if (q.source === 'river') return 'fresh';
    if (y <= sea + 1.15) return 'sea';
    return 'fresh';
  }

  function drink(kind, s) {
    s = s || blank();
    if (kind !== 'sea') return { kind: 'fresh', thirst: FRESH_THIRST, hp: 0, salt: s.salt || 0, gulps: s.gulps || 0, dizzy: 0, hpRate: s.hpRate || 0, toast: null };
    const gulps = (s.gulps || 0) + 1;
    const hp = gulps <= 1 ? 0 : Math.min(6, 0.55 * (gulps - 1));
    const hpRate = gulps <= 1 ? SALT_HP0 : Math.min(0.85, SALT_HP0 + 0.12 * (gulps - 1));
    return { kind: 'sea', thirst: SEA_THIRST, hp: hp, salt: SALT_SEC, gulps: gulps, dizzy: SALT_SEC, hpRate: hpRate, toast: SEA_TOAST };
  }

  /* baseRate is thirst points per second already being lost. Salt multiplies that loss. */
  function saltStep(s, dt, baseRate, reduce) {
    if (!s || !(s.salt > 0) || !(dt > 0)) return { extraThirst: 0, hp: 0, stamMul: 1, sway: 0, salty: false };
    return {
      extraThirst: Math.max(0, baseRate || 0) * (SALT_MUL - 1) * dt,
      hp: (s.hpRate > 0 ? s.hpRate : SALT_HP0) * dt,
      stamMul: SALT_STAM,
      sway: reduce ? 0 : SALT_SWAY,
      salty: true
    };
  }

  function burnStep(burn, acc, dt) {
    if (!(burn > 0) || !(dt > 0)) return { hp: 0, burn: Math.max(0, burn || 0), acc: acc || 0 };
    const next = Math.max(0, burn - dt);
    const a = (acc || 0) + dt;
    const ticks = Math.floor(a / 4);
    return { hp: ticks * 1, burn: next, acc: a - ticks * 4 };
  }

  function youngPalm(p) {
    if (!p) return false;
    const k = p.kind || p.k || '';
    if (k !== 'palm' && k !== 'tpalm' && p.sp !== 'palm119') return false;
    if (typeof p.stage === 'string') return p.stage !== 'mature' && p.stage !== 'gone';
    if (typeof p.stage === 'number' && p.stage <= 1) return true;
    if (p.scale != null && p.scale < 0.72) return true;
    if (p.s != null && p.s < 0.62) return true;
    if (p.trunk != null && p.trunk < 2.2) return true;
    if (p.h != null && p.h < 3.2 && p.stage == null && p.s == null && p.scale == null) return true;
    return false;
  }

  function plantHit(kind, how, ctx) {
    ctx = ctx || {};
    if (kind === 'cardon' && (how === 'bump' || how === 'harvest' || how === 'chop')) {
      const scratch = (!ctx.already && (ctx.sinceScratch == null || ctx.sinceScratch >= 30)) ? 1 : 0;
      return { hp: scratch, scratch: scratch ? 5 : 0, burn: 20, toast: null };
    }
    if (kind === 'rush' && (how === 'walk' || how === 'run') && (ctx.wet || ctx.shore)) {
      return { hp: 0.4, prick: 3.2, slow: 2.4, toast: 'The spiny rush pricks your legs.' };
    }
    if (kind === 'palm' && (how === 'push' || how === 'gather') && ctx.young) {
      return { hp: 0.55, prick: 3.2, toast: 'The young palm’s spines prick you.' };
    }
    if ((kind === 'tajinaste' || kind === 'taj') && (how === 'brush' || how === 'walk')) {
      return { hp: 0, itch: 6, stam: 7, toast: 'The red tajinaste itches on your skin.' };
    }
    if (kind === 'tabaiba' && how === 'snap') {
      return { hp: 0, sting: 2.6, stingKind: 'sap', toast: 'A branch snaps. The sap stings, and nothing worse.' };
    }
    if (kind === 'darnel' && (how === 'eat' || how === 'mill')) {
      return {
        hp: 0, dizzy: 14, stam: 12,
        toast: how === 'mill' ? 'Darnel in the grain. Milling it into bread makes you dizzy.' : 'Darnel. The world tilts, and your strength dips.'
      };
    }
    return null;
  }

  function tabaibaSnaps(chance) { return chance < 0.34; }

  /* Open-coast set. group 5 or 6: the last wave of the group is the heavy one. period is seconds. */
  function swell(t, group, period) {
    period = period > 0 ? period : 8.2;
    group = group === 5 ? 5 : 6;
    const n = Math.floor(t / period);
    const phase = t / period - n;
    const big = (n % group) === group - 1;
    const prev = (n % group) === group - 2;
    return {
      n: n, phase: phase, big: big, group: group, period: period,
      building: (prev && phase > 0.62) || (big && phase < 0.2),
      hits: big && phase >= 0.2 && phase < 0.36
    };
  }

  function swellGroup(seed) { return ((seed | 0) & 1) ? 5 : 6; }

  function exposed(ctx) {
    ctx = ctx || {};
    if (ctx.inWater || ctx.onGround === false) return false;
    if (ctx.pierEnd) return true;
    if (ctx.seaDist == null || ctx.seaDist > 3.2) return false;
    const beach = ((ctx.sand || 0) > 0.55 || (ctx.black || 0) > 0.55) && (ctx.rock || 0) < 0.35;
    if (beach) return false;
    if ((ctx.rock || 0) >= 0.4) return true;
    if ((ctx.pebble || 0) >= 0.45 && (ctx.heightAboveSea == null || ctx.heightAboveSea < 2.4)) return true;
    return false;
  }

  function ledgeHit(isExposed, hits) {
    if (!isExposed || !hits) return null;
    return { hp: 7, stam: 26, down: true, toast: 'The set takes your feet. Mar de fondo.' };
  }

  function ripFight(mx, mz, px, pz) {
    const ml = Math.hypot(mx || 0, mz || 0);
    if (ml < 0.08) return 'drift';
    const dot = (mx / ml) * px + (mz / ml) * pz;
    if (dot < -0.45) return 'against';
    if (dot > 0.45) return 'with';
    return 'across';
  }

  function ripLoad(mode) {
    if (mode === 'against') return { stam: 20, pull: 1.15 };
    if (mode === 'across') return { stam: 0, pull: 0.28 };
    if (mode === 'with') return { stam: 0, pull: 1.15 };
    return { stam: 0, pull: 0.7 };
  }

  function urchinStep(ctx) {
    ctx = ctx || {};
    if (ctx.boots || ctx.swim || !ctx.wading) return null;
    if ((ctx.rock || 0) < 0.42) return null;
    if (ctx.depth != null && ctx.depth > 1.15) return null;
    return { hp: 3, spine: 16, limp: 16, toast: 'A long-spined urchin. The spines stay in, and you limp.' };
  }

  function climbedOut(wasWet, wet, onGround) { return !!(wasWet && !wet && onGround !== false); }

  function scrapeStep(ctx) {
    ctx = ctx || {};
    if (!ctx.climbedOut) return null;
    const barnacle = !!ctx.barnacle || ((ctx.rock || 0) >= 0.35 && (ctx.seaDist == null || ctx.seaDist < 2.6) && (ctx.heightAboveSea == null || ctx.heightAboveSea < 1.3));
    const rough = (ctx.rock || 0) >= 0.38 || (ctx.pebble || 0) >= 0.4 || barnacle;
    if (!rough) return null;
    return { hp: 1, scrape: 5, toast: 'The wet rock scrapes you on the way out.' };
  }

  function soreFrom(count) {
    if (count >= 3) return { sore: 18, rate: 0.12 };
    return null;
  }

  function windSpell(wind, held) { return wind >= 0.85 && held >= 6; }

  function jellyTouch(dist) { return dist < 0.75; }

  function manOWarHit() {
    return { hp: 4, stam: 14, sting: 8, stingKind: 'mow', dotHp: 0.35, dotStam: 1.2, toast: 'A Portuguese man o’ war. The sting burns.' };
  }

  function tideLevel(surf, low, high) {
    const d = high - low;
    if (!(d > 0) || surf == null) return 0;
    return Math.max(0, Math.min(1, (surf - low) / d));
  }

  function exitClosed(level, lowExit) { return !!(lowExit && level >= 0.72); }

  function surgeCue(secondsToHit, big) { return !!(big && secondsToHit >= 0 && secondsToHit <= 2.4); }

  function boreStrike(hit, inGully) {
    if (!hit || !inGully) return null;
    return { stam: 16, push: 2.1, toast: 'The bore runs up the gully and knocks you back.' };
  }

  function moveMul(s) {
    let m = 1;
    if (s && s.slow > 0) m *= 0.84;
    if (s && s.limp > 0) m *= 0.72;
    return m;
  }

  const RANK = { wave: 0, surge: 1, rip: 2, salt: 3, burn: 4, sting: 5, spine: 6, scrape: 7, limp: 8, dizzy: 9, scratch: 10, prick: 11, itch: 12, tide: 13 };

  function hudIcons(s) {
    if (!s) return [];
    const out = [];
    const add = (id, sec, extra) => out.push(Object.assign({ id: id, sec: Math.max(0, sec || 0), rank: RANK[id] }, extra));
    if (s.salt > 0) add('salt', s.salt);
    if (s.scratch > 0) add('scratch', s.scratch);
    if (s.burn > 0) add('burn', s.burn);
    if (s.prick > 0) add('prick', s.prick);
    if (s.itch > 0) add('itch', s.itch);
    if (s.dizzy > 0) add('dizzy', s.dizzy);
    if (s.sting > 0) add('sting', s.sting);
    if (s.limp > 0) add('limp', s.limp);
    if (s.wave > 0) add('wave', s.wave);
    if (s.rip > 0) add('rip', s.rip, { ang: s.ripAng || 0 });
    if (s.spine > 0) add('spine', s.spine);
    if (s.scrape > 0 || s.sore > 0) add('scrape', Math.max(s.scrape || 0, s.sore || 0));
    if (s.surge > 0) add('surge', s.surge);
    if (s.tide >= 0) add('tide', 0, { level: s.tide, closed: !!s.tideClosed, rank: s.tideClosed ? 2 : 6 });
    out.sort((a, b) => a.rank - b.rank);
    return out.slice(0, 6);
  }

  return {
    FRESH_THIRST: FRESH_THIRST, SEA_THIRST: SEA_THIRST, SALT_SEC: SALT_SEC, SALT_MUL: SALT_MUL, SALT_STAM: SALT_STAM,
    SALT_SWAY: SALT_SWAY, SALT_HP0: SALT_HP0, SEA_TOAST: SEA_TOAST,
    blank: blank, pack: pack, unpack: unpack, waterKind: waterKind, drink: drink, saltStep: saltStep, burnStep: burnStep,
    youngPalm: youngPalm, plantHit: plantHit, tabaibaSnaps: tabaibaSnaps, swell: swell, swellGroup: swellGroup,
    exposed: exposed, ledgeHit: ledgeHit, ripFight: ripFight, ripLoad: ripLoad, urchinStep: urchinStep,
    climbedOut: climbedOut, scrapeStep: scrapeStep, soreFrom: soreFrom, windSpell: windSpell, jellyTouch: jellyTouch,
    manOWarHit: manOWarHit, tideLevel: tideLevel, exitClosed: exitClosed, surgeCue: surgeCue, boreStrike: boreStrike,
    moveMul: moveMul, hudIcons: hudIcons
  };
});
