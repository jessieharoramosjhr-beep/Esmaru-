'use strict';
const assert = require('assert/strict');
const C = require('../source/coast-hazards.js');

/* fresh water stays fresh and restores the existing drink amount */
assert.equal(C.waterKind({ source: 'rain', y: 2, sea: 4 }), 'fresh');
assert.equal(C.waterKind({ source: 'well', y: 4, sea: 4 }), 'fresh');
assert.equal(C.waterKind({ source: 'block', river: true, tidal: false, y: 8, sea: 4 }), 'fresh');
assert.equal(C.waterKind({ source: 'river', y: 4, sea: 4 }), 'fresh');
assert.equal(C.waterKind({ source: 'block', river: false, y: 12, sea: 4 }), 'fresh');
const fresh = C.drink('fresh', C.blank());
assert.equal(fresh.kind, 'fresh');
assert.equal(fresh.thirst, 22);
assert.equal(fresh.hp, 0);
assert.equal(fresh.toast, null);
assert.equal(fresh.salt, 0);

/* seawater: almost no relief, then a salt timer. Repeated gulps hurt, and harder each time */
assert.equal(C.waterKind({ source: 'block', river: false, y: 4.2, sea: 4 }), 'sea');
assert.equal(C.waterKind({ source: 'block', river: true, tidal: true, y: 4.4, sea: 4 }), 'sea');
const sea1 = C.drink('sea', C.blank());
assert.equal(sea1.thirst, 1);
assert.equal(sea1.hp, 0);
assert.equal(sea1.salt, C.SALT_SEC);
assert.equal(sea1.gulps, 1);
assert.equal(sea1.toast, 'Salt water. It only makes you thirstier.');
assert.ok(sea1.hpRate > 0 && sea1.hpRate < 0.08);
const sea2 = C.drink('sea', { salt: sea1.salt, gulps: sea1.gulps, hpRate: sea1.hpRate });
assert.equal(sea2.gulps, 2);
assert.ok(sea2.hp > 0);
assert.ok(sea2.hpRate > sea1.hpRate);
const sea5 = C.drink('sea', { gulps: 4, salt: 10, hpRate: 0.2 });
assert.ok(sea5.hp > sea2.hp);
assert.ok(sea5.hpRate > sea2.hpRate);
assert.ok(sea5.hp <= 6);

/* salt multiplies thirst loss and slows stamina recovery; reduced motion has no sway */
const step = C.saltStep({ salt: 20, hpRate: 0.04 }, 2, 0.2, false);
assert.ok(Math.abs(step.extraThirst - 0.2 * (C.SALT_MUL - 1) * 2) < 1e-9);
assert.equal(step.stamMul, C.SALT_STAM);
assert.ok(step.sway > 0);
assert.equal(C.saltStep({ salt: 20, hpRate: 0.04 }, 2, 0.2, true).sway, 0);
assert.equal(C.saltStep({ salt: 0 }, 2, 0.2, false).salty, false);
assert.ok(C.saltStep({ salt: 10, hpRate: 0.4 }, 1, 0, false).hp > step.hp / 2);

/* cardón keeps the scratch and adds a latex burn; a fresh scratch is not doubled when flora already applied it */
const card = C.plantHit('cardon', 'bump', { sinceScratch: 40 });
assert.equal(card.hp, 1);
assert.equal(card.burn, 20);
const again = C.plantHit('cardon', 'chop', { sinceScratch: 4 });
assert.equal(again.hp, 0);
assert.equal(again.burn, 20);
const already = C.plantHit('cardon', 'bump', { already: true, sinceScratch: 99 });
assert.equal(already.hp, 0);
assert.equal(already.burn, 20);
const burn = C.burnStep(20, 0, 4);
assert.equal(burn.hp, 1);
assert.equal(burn.burn, 16);
assert.equal(C.burnStep(20, 0, 3.9).hp, 0);
assert.equal(C.burnStep(0, 0, 4).hp, 0);

/* rush only on wet ground or the shore; tajinaste itches and dips stamina; tabaiba sap does not cost health */
const dry = C.plantHit('rush', 'walk', { wet: false, shore: false });
assert.equal(dry, null);
const rush = C.plantHit('rush', 'run', { wet: true });
assert.equal(rush.hp, 0.4);
assert.ok(rush.slow > 0 && rush.prick > 0);
const taj = C.plantHit('tajinaste', 'brush', {});
assert.equal(taj.hp, 0);
assert.equal(taj.stam, 7);
assert.ok(taj.itch > 0);
assert.equal(C.tabaibaSnaps(0.1), true);
assert.equal(C.tabaibaSnaps(0.9), false);
const sap = C.plantHit('tabaiba', 'snap', {});
assert.equal(sap.hp, 0);
assert.ok(sap.toast && /sap/i.test(sap.toast));
assert.equal(C.plantHit('tabaiba', 'walk', {}), null);

/* young palms prick; a mature crown does not */
assert.equal(C.youngPalm({ kind: 'palm', stage: 'seedling' }), true);
assert.equal(C.youngPalm({ kind: 'palm', stage: 'young' }), true);
assert.equal(C.youngPalm({ kind: 'palm', stage: 'mature', scale: 1 }), false);
assert.equal(C.youngPalm({ kind: 'palm', s: 0.4 }), true);
assert.equal(C.youngPalm({ kind: 'palm', s: 1 }), false);
assert.equal(C.youngPalm({ k: 'laurel', stage: 'seedling' }), false);
assert.ok(C.plantHit('palm', 'gather', { young: true }).hp > 0);
assert.equal(C.plantHit('palm', 'push', { young: false }), null);
assert.equal(C.plantHit('palm', 'walk', { young: true }), null);

/* darnel only when eaten or milled. Walking through it does nothing */
assert.equal(C.plantHit('darnel', 'walk', {}), null);
assert.equal(C.plantHit('darnel', 'brush', {}), null);
const eaten = C.plantHit('darnel', 'eat', {});
const milled = C.plantHit('darnel', 'mill', {});
assert.equal(eaten.hp, 0);
assert.equal(milled.hp, 0);
assert.ok(eaten.dizzy > 0 && eaten.stam > 0);
assert.ok(milled.dizzy > 0 && milled.stam > 0);
assert.equal(C.moveMul({ slow: 2, limp: 0 }), 0.84);
assert.ok(C.moveMul({ slow: 2, limp: 4 }) < 0.84);

/* mar de fondo: the last wave of a group of 5 or 6 is the heavy set, and only exposed ledges take it */
const period = 8.2;
const heavy = C.swell(4 * period + 0.25 * period, 5, period);
assert.equal(heavy.big, true);
assert.equal(heavy.hits, true);
const ordinary = C.swell(2 * period + 0.25 * period, 5, period);
assert.equal(ordinary.big, false);
assert.equal(ordinary.hits, false);
const building = C.swell(3 * period + 0.8 * period, 5, period);
assert.equal(building.building, true);
assert.equal(C.swellGroup(1), 5);
assert.equal(C.swellGroup(2), 6);
const sixth = C.swell(5 * period + 0.25 * period, 6, period);
assert.equal(sixth.hits, true);
assert.equal(C.swell(4 * period + 0.25 * period, 6, period).hits, false);
assert.equal(C.exposed({ inWater: true, pierEnd: true }), false);
assert.equal(C.exposed({ onGround: true, sand: 0.8, rock: 0.1, seaDist: 1 }), false);
assert.equal(C.exposed({ onGround: true, rock: 0.7, sand: 0.1, seaDist: 1.2 }), true);
assert.equal(C.exposed({ onGround: true, pierEnd: true, sand: 0.9, rock: 0 }), true);
assert.equal(C.exposed({ onGround: true, rock: 0.8, seaDist: 8 }), false);
const knock = C.ledgeHit(true, true);
assert.ok(knock.hp >= 6 && knock.stam >= 20);
assert.equal(C.ledgeHit(false, true), null);
assert.equal(C.ledgeHit(true, false), null);

/* rip: fighting the pull spends stamina; swimming across it does not */
assert.equal(C.ripFight(-1, 0, 1, 0), 'against');
assert.equal(C.ripFight(0, 1, 1, 0), 'across');
assert.equal(C.ripFight(1, 0, 1, 0), 'with');
assert.equal(C.ripFight(0, 0, 1, 0), 'drift');
assert.ok(C.ripLoad('against').stam >= 18);
assert.equal(C.ripLoad('across').stam, 0);
assert.ok(C.ripLoad('across').pull < C.ripLoad('against').pull);

/* urchins, scrapes, man o' war */
assert.equal(C.urchinStep({ wading: true, swim: false, boots: true, rock: 0.8, depth: 0.4 }), null);
assert.equal(C.urchinStep({ wading: true, swim: true, boots: false, rock: 0.8, depth: 0.4 }), null);
assert.equal(C.urchinStep({ wading: true, swim: false, boots: false, rock: 0.2, depth: 0.3 }), null);
const urchin = C.urchinStep({ wading: true, swim: false, boots: false, rock: 0.6, depth: 0.4 });
assert.equal(urchin.hp, 3);
assert.ok(urchin.limp >= 12 && urchin.spine >= 12);
assert.equal(C.climbedOut(true, false, true), true);
assert.equal(C.climbedOut(true, true, true), false);
assert.equal(C.scrapeStep({ climbedOut: true, sand: 0.9, rock: 0.05, pebble: 0, seaDist: 6, heightAboveSea: 4 }), null);
const scrape = C.scrapeStep({ climbedOut: true, rock: 0.5, seaDist: 1, heightAboveSea: 0.4 });
assert.equal(scrape.hp, 1);
assert.equal(C.soreFrom(2), null);
const sore = C.soreFrom(3);
assert.ok(sore.sore > 0 && sore.rate > 0 && sore.rate < 0.3);
assert.equal(C.windSpell(0.9, 6), true);
assert.equal(C.windSpell(0.9, 3), false);
assert.equal(C.windSpell(0.4, 20), false);
assert.equal(C.jellyTouch(0.5), true);
assert.equal(C.jellyTouch(1.2), false);
const mow = C.manOWarHit();
assert.ok(mow.hp > 0 && mow.stam > 0 && mow.sting >= 6);
assert.equal(mow.stingKind, 'mow');

/* cave surge warns before the bore; a high tide closes a low exit */
assert.equal(C.surgeCue(2, true), true);
assert.equal(C.surgeCue(2, false), false);
assert.equal(C.surgeCue(5, true), false);
const bore = C.boreStrike(true, true);
assert.ok(bore.stam > 0 && bore.push > 0);
assert.equal(C.boreStrike(true, false), null);
const level = C.tideLevel(5, 0, 10);
assert.equal(level, 0.5);
assert.equal(C.exitClosed(0.8, true), true);
assert.equal(C.exitClosed(0.4, true), false);
assert.equal(C.exitClosed(0.9, false), false);

/* HUD stays a short row: salt, a burn, and a wave warning all fit, and the cap holds */
const icons = C.hudIcons({ salt: 12, burn: 8, scratch: 4, wave: 3, rip: 2, dizzy: 9, sting: 1, limp: 5, sore: 4 });
assert.ok(icons.length <= 6);
assert.ok(icons.some(i => i.id === 'salt' && i.sec === 12));
assert.ok(icons.some(i => i.id === 'burn'));
assert.ok(icons.some(i => i.id === 'wave'));
const tide = C.hudIcons({ tide: 0.7, tideClosed: true, surge: 2 }).find(i => i.id === 'tide');
assert.ok(tide && tide.closed && tide.level === 0.7);

/* old saves have no field and load with nothing pending */
const empty = C.unpack(undefined);
assert.equal(empty.salt, 0);
assert.equal(empty.gulps, 0);
assert.equal(empty.burn, 0);
assert.equal(empty.tide, -1);
assert.equal(C.unpack(null).dizzy, 0);
assert.equal(C.unpack({ v: 2, salt: 9 }).salt, 0);
const packed = C.pack({ salt: 12.345, gulps: 2, burn: 0, tide: 0.5, tideClosed: true, stingKind: 'mow', hpRate: 0.2 });
assert.equal(packed.v, 1);
assert.equal(packed.salt, 12.35);
assert.equal(packed.burn, undefined);
assert.equal(packed.tide, 0.5);
assert.equal(packed.tideClosed, 1);
const back = C.unpack(packed);
assert.equal(back.salt, 12.35);
assert.equal(back.gulps, 2);
assert.equal(back.tideClosed, true);
assert.equal(back.stingKind, 'mow');
assert.equal(back.burn, 0);
assert.equal(C.hudIcons(empty).length, 0);

console.log('PASS seawater vs fresh water, plant hazards, coastal rules, HUD cap, old saves');
