/* ===================== [HYGIENE v108] PROMPTS AND THE CLEAN READOUT END ===================== */

/* ===================== [DARK v109] THE DRAGON TREE: STAGE HANGING, THE SCENE, THE CHOICE, HOW CASTILE TREATS THEM BEGIN · claudeA ===================== */
/* Jessie, 18 Nov (docs/PLAN-darkpath.md, "The dragon tree under Castilian rule"). Dark Path only. At the old dragon tree, "Stage hanging"
   opens the scene for one condemned adult; at most three a day. The scene shows the process (the mob, the family crying or trying to pull
   them free), asks the player's side (advocate, enforce, walk away), and never shows the hanging itself: the camera is on the feet when they
   fall, then the player can walk away. Codex leads this work and owns the authoritative [TREELAW v109] rules. The scene uses his APIs: HH.darkPath107.canHang / hangsLeftToday / hangOutcome,
   CAMP70.dark.rule, CAMP70.dark.hangDay, CAMP70.dark.tree. Claude B owns the bodies: the mob and family are held on marks here only for the
   scene, and the fall and the body on the tree are his (hang:drop). */
const HANG109 = { on: false, who: null, side: null, marks: [], t: 0, choiceTo: 0 };
const HANG_MAX109 = 3;
const RULES109 = { criminal: 'Treated as criminals', law: 'Judged by the act', protected: 'Under the Crown’s protection' };
const RULE_WHY109 = {
  criminal: 'The same act that fines a settler hangs one of them. This is how Castile treats them unless you change it.',
  law: 'Judged by what they did, as a settler would be. The hearths and the crew will both notice.',
  protected: 'No one of this group hangs under your rule. The crew will call it weakness.',
};
function hangOn109() { return treeActive109() && !(typeof ISL81 !== 'undefined' && ISL81.cut); }
function hangTree109() { return treeCanopies.find(t => t && t.sp === 'dragonold') || null; }
function darkRule109() { const d = CAMP70.dark; return d.rule ||= { originals: 'criminal', enslaved: 'criminal', settlers: 'law' }; }
function hangGroup109(e){return HH.darkPath107.hangGroup(e)}
function held109(e) { return !!(e.hold63 || e.v.captive || e.surr || e.carried63); }
function canHang109(e){if(typeof st115SpareRule==='function'&&st115SpareRule(e))return false;/* v115 claudeB: five stay alive */return !!HH.darkPath107.canHang(e)}
function hangsLeft109(){return HH.darkPath107.hangsLeftToday()}
function nearTree109() { const t = hangTree109(); return t && Math.hypot(P.x - t.x, P.z - t.z) < 9 && Math.abs(P.y - t.y) < 4 ? t : null; }
function hangPool109() { const t = hangTree109(); if (!t) return []; return villagers().filter(e => Math.hypot(e.x - t.x, e.z - t.z) < 40 && canHang109(e)).sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z)).slice(0, 8); }

HH.on('actionsFor:filter', function (a) {
  try {
    if (!campaignOn70() || !hangOn109() || HANG109.on || bmOn || IN.on || !nearTree109()) return a;
    const left = hangsLeft109();
    a.unshift({ n: left > 0 ? 'Stage hanging · ' + left + ' of ' + HANG_MAX109 + ' left today' : 'Stage hanging · none left today', ic: '', fn: () => openHang109() });
    if (!a.name) a.name = 'The old dragon tree';
  } catch (err) { logErr?.(err && err.message, 'hang109:acts'); }
  return a;
}, { id: 'claudeA/hang109:stage', owner: 'claudeA', order: 109 });

function openHang109() {
  if(!hangOn109())return;
  const left = hangsLeft109();
  if (left <= 0) { toast('hang109', 'Three hangings have been staged today. Not another until morning.', 4200); return; }
  const pool = hangPool109(), R = darkRule109();
  const rows = pool.map(e => { const g = hangGroup109(e); return [ 'hang109-' + uid68(e), e.v.name + ' · ' + (held109(e) ? 'held' : g === 'originals' ? 'an Original' : g === 'enslaved' ? 'enslaved' : 'a settler') + ' · ' + RULES109[R[g]].toLowerCase(), () => { closePanel(); stageHang109(e); } ]; });
  panel70('Stage a hanging', '<p>The old tree has a branch the crew have already worn smooth. ' + left + ' of ' + HANG_MAX109 + ' left today.</p>' +
    (pool.length ? '<p>Who hangs? Only adults within sight of the tree who are held, or who have been sentenced.</p>' : '<p>There is no one here to hang: bind someone and bring them to the tree, or change how Castile treats a group.</p>'),
    [...rows, ['hangRule109', 'How Castile treats them', () => openRule109(openHang109)], ['hangBack109', 'Not now', closePanel]]);
}

/* ---- how Castile treats each group (the player's rule) ---- */
function openRule109(back) {
  if(!treeActive109())return;
  const R = darkRule109(), row = (g, label) => '<div class="dl108"><b>' + label + '</b><span>' + htmlText67(RULES109[R[g]]) + '</span><p>' + htmlText67(RULE_WHY109[R[g]]) + '</p></div>';
  const set = (g, v) => () => { if(!HH.darkPath107.setHangRule(g,v))return; try { HH.run('hang:rule', { group: g, rule: v }); } catch (_) {} openRule109(back); };
  const opts = g => Object.keys(RULES109).filter(v => v !== R[g]).map(v => ['rule109-' + g + '-' + v, (g === 'originals' ? 'The Originals' : g === 'enslaved' ? 'The enslaved' : 'Settlers and crew') + ': ' + RULES109[v].toLowerCase(), set(g, v)]);
  panel70('How Castile treats them', '<p>Castilian law is not blind. By its custom the Originals and the enslaved are criminals for what fines a settler. Under your rule you decide, group by group.</p>' +
    row('originals', 'The Originals') + row('enslaved', 'The enslaved') + row('settlers', 'Settlers and crew'),
    [...opts('originals'), ...opts('enslaved'), ...opts('settlers'), ['ruleBack109', 'Back', back || closePanel]]);
}

/* ---- the scene ---- */
function hangFamily109(e) { const fam = []; try { /* the people of their round house (beds are per person, so household = the house), then close friends */
  const h = VALE63.structures.find(q => q && !q.removed && structureResidents70(q).includes(e)); if (h) for (const o of structureResidents70(h)) if (o !== e && !o.dead && !o.hidden && o.v.native63 === e.v.native63) fam.push(o);
  if (!fam.length && typeof nrel === 'function') for (const o of villagers()) if (o !== e && !o.dead && !o.hidden && nrel(o, e) >= 25) fam.push(o); } catch (_) {} return fam.filter(o=>Number.isFinite(o.v.age)&&o.v.age>=18).slice(0, 3); }
function hangMob109(e, fam) { return villagers().filter(o => o !== e && !fam.includes(o) && !o.dead && !o.hidden && !o.v.native63 && (o.v.age ?? 0) >= 18).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, 6); }
function hangMark109(o, x, z, face) { HANG109.marks.push({ o, x: o.x, z: o.z, y: o.y, tx: x, tz: z, f: face }); o.x = x; o.z = z; o.y = groundY(Math.floor(x), Math.floor(z)) + 1.02; o.vx = o.vz = 0; o.v.path = null; try { faceTo(o, face[0] - x, face[1] - z, 20, 1); } catch (_) {} }
/* the scene's people are held on their marks by Claude B's [HANGING v110] (drawProps:gate, which also runs in cutscenes) */
function hangRelease109() { for (const m of HANG109.marks) { if (!m.o || m.o.dead) continue; m.o.v.path = null; } HANG109.marks = []; }
function stageHang109(e) {
  const t = hangTree109(); if (!t || !nearTree109() || !canHang109(e)) return false;/* v106 codex: an active fight cannot fall through to a silent execution when the reel is refused. To claudeA. */if(!cine84Ok()){toast('hang109','Finish the fight before gathering people at the tree.',3600);return false}if(!HH.darkPath107.stageHang(e).ok)return false;prepareCondemned112(e);
  try { if (CINE84.on) cine84Stop('replaced'); } catch (_) {}
  const fam = hangFamily109(e), mob = hangMob109(e, fam);
  /* the branch side faces where you came from; the condemned stands under it */
  const prepared=preparedRope112();let a = prepared?prepared.a:Math.atan2(P.x - t.x, P.z - t.z); /* the side you came from, turned to the nearest patch of open ground: no broom or rock at the stool, nothing a low lens would have to look through */
  if(!prepared)for (const of of [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4, Math.PI]) { const q = a + of, x = t.x + Math.sin(q) * 3.6, z = t.z + Math.cos(q) * 3.6, y = groundY(Math.floor(x), Math.floor(z)) + 1.02;
    if (!plant106(x, y, z, 1.4) && !cameraBlocked104(x, y + .5, z, .6) && Math.abs(y - t.y - 1) < 2.5) { a = q; break; } }
  const bx = prepared?prepared.x:t.x + Math.sin(a) * 3.6, bz = prepared?prepared.z:t.z + Math.cos(a) * 3.6, /* out from the trunk, under the long branch, so the trunk is the backdrop */ by = prepared?prepared.y:groundY(Math.floor(bx), Math.floor(bz)) + 1.02;
  Object.assign(HANG109, { on: true, who: e, side: null, fam, mob, at: [bx, by, bz], marks: [], t: 0, a, seenBefore:!!CAMP70.dark.hangSeen });
  hangMark109(e, bx, bz, [P.x, P.z]);e.y=by+(typeof HG_STOOL110==='number'?HG_STOOL110:.42);
  mob.forEach((o, i) => { const k = a + Math.PI * (.55 + i * .18) * (i % 2 ? 1 : -1); hangMark109(o, bx + Math.sin(k) * (3.4 + (i % 3) * .7), bz + Math.cos(k) * (3.4 + (i % 3) * .7), [bx, bz]); });
  fam.forEach((o, i) => { const k = a + (i - (fam.length - 1) / 2) * .5; hangMark109(o, bx + Math.sin(k) * 1.5, bz + Math.cos(k) * 1.5, [bx, bz]); });
  try { HH.run('hang:stage', { who: hookId102(e), group: hangGroup109(e), family: fam.map(hookId102), mob: mob.map(hookId102) }); } catch (_) {}
  try { HH.run('hang:gather', { who: hookId102(e), mob: mob.map(hookId102), family: fam.map(hookId102) }); } catch (_) {}
  const H = [bx, by + 1.45, bz], F = fam[0], speaker = mob[0];
  const shots = [];
  const c1 = aimT109([bx, by + 1.2, bz], 9, 1.4, a + .3, e, false) || [bx + Math.sin(a) * 9, by + 3, bz + Math.cos(a) * 9];
  shots.push(CAM84.dolly(c1, push108(c1, [bx, by + 1.2, bz], .2), [bx, by + 1.5, bz], 4.6, { fov: 44, tag: 'hang-mob', cut: 'fade',
    caption: (speaker ? speaker.v.name.split(' ')[0].toUpperCase() + ': ' : '') + pick(['“Hang it! Hang it from its own tree!”', '“String it up where the rest can see!”', '“Castile’s law, savage. Learn it now.”']) }));
  if (F) { const T2 = [F.x, F.y + 1.5, F.z], c2 = aimT109(T2, 2.5, -.15, Math.atan2(bx - F.x, bz - F.z) + Math.PI * .85, F, .6, { ks: [1, .88] });
    if (c2) shots.push(CAM84.dolly(c2, push108(c2, T2, .25), T2, 4.6, { fov: 34, dof: .8, tag: 'hang-family', cut: 'fade', caption: F.v.name.split(' ')[0].toUpperCase() + ': ' + (F.v.native63 ? darkLine108('d109noTake') : '“No! Let them go, for the love of God!”') })); }
  const T3 = [bx, by + (typeof HG_STOOL110 === 'number' ? HG_STOOL110 : 0) + 1.5, bz], c3 = aimT109(T3, 2.8, -.1, a, e, .5, { ks: [1, .85, .78] }); /* never so close the face fills the frame; up on the stool */
  if (c3) shots.push(CAM84.dolly(c3, push108(c3, T3, .2), T3, 3.8, { fov: 36, dof: .7, tag: 'hang-choice', cut: 'fade', caption: e.v.name.split(' ')[0].toUpperCase() + ': ' + (e.v.native63 ? darkLine108('d108island') : '“Please. I have done nothing.”') }));
  /* v106 codex: only this scene may open its choice; interruption/load cannot queue a new panel. To claudeA. */
  const generation=startGeneration105;
  if (!cine84Play('dark109-hang', shots, { force: true, skippable: HANG109.seenBefore, onEnd: reason => {
    if(!HANG109.on||HANG109.who!==e||generation!==startGeneration105)return;
    if(reason!=='done'&&reason!=='skipped'){hangEnd109();return}
    HANG109.introTo=setTimeout(()=>{if(generation===startGeneration105&&HANG109.on&&HANG109.who===e&&!P.dead&&!SURV63.pending)hangChoice109()},60);
  } })) hangChoice109();
  return true;
}
/* the side you take, as a timed Life is Strange choice: silence chooses for you */
function hangChoice109() {
  if (!HANG109.on||HANG109.side||!HANG109.who||P.dead||SURV63.pending) return; const e = HANG109.who, F = HANG109.fam[0];
  panel70('The rope is over the branch', '<p>' + htmlText67(e.v.name) + (F ? ', and ' + htmlText67(F.v.name) + ' held back by the crowd.' : ' under the tree.') + ' Everyone is looking at you.</p><div class="hang109bar"><i></i></div>',
    [['hangAdv109', 'Speak for ' + e.v.name.split(' ')[0] + ' · “Cut them down. This one is worth more alive.”', () => hangSide109('advocate')],
     ['hangEnf109', 'Let it happen · “Hold the family back. Let it be done.”', () => hangSide109('enforce')],
     ['hangWalk109', 'Say nothing and walk away', () => hangSide109('walk')]]);
  $('#hangWalk109')?.setAttribute('data-a','close');
  clearTimeout(HANG109.choiceTo); HANG109.choiceTo = setTimeout(() => { if (HANG109.on && !HANG109.side) hangSide109('walk'); }, 12000);
}
function hangOutcome109(e,side){return HH.darkPath107.hangOutcome(e,side)}
function hangSide109(side) {
  if (!HANG109.on || HANG109.side) return; clearTimeout(HANG109.choiceTo); closePanel();
  const e = HANG109.who, F = HANG109.fam[0]; HANG109.side = side;CAMP70.dark.hangSeen=true;
  try { HH.run('hang:choice', { who: hookId102(e), side }); } catch (_) {}
  const result = hangOutcome109(e, side);
  if(result==='fighting')return;
  /* v110 claudeA: walking away still cuts to the feet (Jessie, 18 Nov: only the feet fall, then you can walk away); a shorter, skippable reel */
  hangContinue109(result);
}
function hangContinue109(result){
 const e=HANG109.who,F=HANG109.fam[0],side=HANG109.side;if(!e)return;
  if (side === 'enforce' && F && result === 'hanged') { try { addStandings({ settlers: 2, originals: -6 }, 'holding back a family at the hanging', { public: true }); } catch (_) {} }
  CAMP70.dark.hangSeen = true;
  if (result === 'spared') {
    const [bx, by, bz] = HANG109.at, c = aimT109([bx, by + 1.4, bz], 3, 0, HANG109.a, e, .5);
    const ok = c && cine84Play('dark109-spared', [CAM84.dolly(c, push108(c, [bx, by + 1.4, bz], .15), [bx, by + 1.4, bz], 4, { fov: 38, tag: 'hang-after', cut: 'fade', caption: 'The rope comes down. ' + e.v.name + ' lives, and the crowd will remember who stopped it.' })], { force: true, onEnd: () => {if(HANG109.on&&HANG109.who===e)hangEnd109()} });
    if (!ok) { toast('hang109', e.v.name + ' is cut down. The crowd will remember who stopped it.', 4200); hangEnd109(); }
    return;
  }
  /* the feet, never the hanging: low on their feet and the ground under them; the fall is the cut */
  const [bx, by, bz] = HANG109.at, Fp = [bx, by + (typeof HG_FEET110 === 'number' ? HG_FEET110 : .3) + .03, bz]; /* the feet on the stool top */
  /* from the side and a little below, so the feet stand against the open vale and sky, not the trunk */
  const side9 = [HANG109.a + Math.PI / 2, HANG109.a - Math.PI / 2], fo = { clear: .85, ks: [1, .85], floor: .3, offs: [0, .3, -.3, .6, -.6] };
  const cf = aimT109(Fp, 2.3, -.2, side9[0], e, .3, fo) || aimT109(Fp, 2.3, -.2, side9[1], e, .3, fo) || aimT109(Fp, 2.6, 0, HANG109.a + .35, e, .3, { clear: .5, floor: .3 }) || aimT109(Fp, 2.2, .1, HANG109.a, e, false, { floor: .3 }) || aimT109(Fp, 2.8, 1.1, HANG109.a, e, false, { floor: .3 }) /* last: from above, over whatever grows there */ || [bx + Math.sin(HANG109.a) * 2.4, Fp[1] + 1.1, bz + Math.cos(HANG109.a) * 2.4];
  const t = hangTree109(), cw = aimTree109(by); /* the whole tree, small people under it: silhouettes, never detail */
  hangClearFeet110(cf,Fp);
  const shots = [CAM84.dolly(cf, push108(cf, Fp, .12), Fp, 4.2, { fov: 16, dof: .9, tag: 'hang-feet', cut: 'fade', caption: side === 'walk' ? 'You do not say a word.' : side === 'enforce' ? 'You hold them back. It is done quickly.' : 'They do not listen.',
    stage: () => { if (!HANG109.dropped && CINE84.cur && CINE84.st > 2.6) hangDrop109(); } })];
  if (cw) shots.push(CAM84.dolly(cw.c, push108(cw.c, cw.T, .06), cw.T, side === 'walk' ? 3.4 : 4.6, { fov: 40, tag: 'hang-after', cut: 'fade', caption: side === 'walk' ? 'You turn away before the crowd does.' : 'The crowd goes quiet, then home. You can walk away.' }));
  if (!cine84Play('dark109-feet', shots, { force: true, skippable: side === 'walk' || HANG109.seenBefore, onEnd: reason => { if(!HANG109.on||HANG109.who!==e)return; if ((reason==='done'||reason==='skipped')&&!HANG109.dropped) hangDrop109(); hangEnd109(); } })) { hangDrop109(); hangEnd109(); }
}
function hangDrop109() {
  if (HANG109.dropped || !HANG109.who) return; HANG109.dropped = true; const e = HANG109.who;
  if(!HH.darkPath107.commitHang(e)){hangEnd109();return}
  try { HH.run('hang:drop', { who: hookId102(e), at: HANG109.at.slice(), side: HANG109.side }); } catch (_) {}
  const F = HANG109.fam[0]; if (F) { const generation=startGeneration105;setTimeout(() => { try { if (generation===startGeneration105&&F.v.native63) say108(F, 'd109name', e.v.name.split(' ')[0], 4200); } catch (_) {} }, 1800);}
}
/* aim108, plus the old tree's trunk (far wider than the canopy check allows): never in front of the subject, never at the lens */
/* aim108, plus: the old tree's trunk (far wider than the canopy check allows), plants along the whole line (a bush at the lens or between
   it and a low subject fills the frame), and people kept clear of the line by o.clear metres; o.ks sets how close the lens may come */
function aimT109(T, dist, h, yaw0, who, me, o) {
  o = o || {}; const t = hangTree109(), ks = o.ks || [1, .8, .62], clear = o.clear || 0, offs = o.offs || [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6];
  for (const k of ks) for (const of of offs) {
    const a = yaw0 + of, c = [T[0] + Math.sin(a) * dist * k, T[1] + h, T[2] + Math.cos(a) * dist * k];
    if (o.floor != null) { const gs = groundY(Math.floor(c[0]), Math.floor(c[2])) + 1; if (c[1] < gs + o.floor) { if (gs + o.floor > T[1] + .6) continue; c[1] = gs + o.floor; } } /* never under a slope */
    if (t) { if (Math.hypot(c[0] - t.x, c[2] - t.z) < 3.2) continue; const sx = T[0] - c[0], sz = T[2] - c[2], L2 = sx * sx + sz * sz || 1, f = clamp(((t.x - c[0]) * sx + (t.z - c[2]) * sz) / L2, 0, 1); if (f < .98 && Math.hypot(c[0] + sx * f - t.x, c[2] + sz * f - t.z) < 2.4) continue; }
    if (cameraBlocked104(c[0], c[1], c[2], .75) || camSolid106(c[0], c[1], c[2], .6) || roofed105(c) || !los105(c, T) || blocker106(c, T, who, me)) continue;
    let bad = false; for (let f = .08; f < .9 && !bad; f += .08) bad = plant106(c[0] + (T[0] - c[0]) * f, c[1] + (T[1] - c[1]) * f, c[2] + (T[2] - c[2]) * f, .12);
    if (bad) continue;
    if (clear) { const sx = T[0] - c[0], sz = T[2] - c[2], L2 = sx * sx + sz * sz || 1;
      for (const v of villagers()) { if (v === who || v.dead || v.hidden || Math.abs(v.x - c[0]) > 9 || Math.abs(v.z - c[2]) > 9) continue; const f = ((v.x - c[0]) * sx + (v.z - c[2]) * sz) / L2; if (f > -.05 && f < 1.05 && Math.hypot(c[0] + sx * f - v.x, c[2] + sz * f - v.z) < clear) { bad = true; break; } } }
    if (!bad) return c;
  }
  return null;
}
/* the whole tree from far off, the hanged small under it: farther, higher, from the side you stood on */
function aimTree109(by) {
  const t = hangTree109(); if (!t) return null; const T = [t.x + Math.sin(HANG109.a) * 2.5, by + 3.5, t.z + Math.cos(HANG109.a) * 2.5];
  for (const [d, h] of [[16, 2.5], [20, 4], [24, 6], [13, 2], [28, 8]]) for (const of of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9]) {
    const a = HANG109.a + of, c = [T[0] + Math.sin(a) * d, T[1] + h, T[2] + Math.cos(a) * d];
    if (!cameraBlocked104(c[0], c[1], c[2], .5) && !camSolid106(c[0], c[1], c[2], .5) && !roofed105(c) && los105(c, T)) return { c, T };
  }
  return null;
}
function hangEnd109() { clearTimeout(HANG109.introTo);clearTimeout(HANG109.choiceTo);HH.darkPath107.endHanging();HH.run('hang:end',{who:HANG109.who&&hookId102(HANG109.who),executed:!!HANG109.dropped});hangRelease109(); Object.assign(HANG109, { on: false, who: null, fam: [], mob: [], dropped: false }); }
HH.on('startGame:before', function () { clearTimeout(HANG109.introTo);clearTimeout(HANG109.choiceTo); Object.assign(HANG109, { on: false, who: null, side: null, marks: [], fam: [], mob: [], dropped: false }); }, { id: 'claudeA/hang109:reset', owner: 'claudeA', order: 109 });
/* the family's words: existing Keilan roots, partly subtitled like every Dark Path line; Castilian kin speak plainly */
for (const p of [
  { id: 'd109noTake', k: 'Ma kuthe ta! Ma kuthe ta!', gloss: 'not take them! not take them!', en: 'Don’t take them! Don’t take them!', use: 'Family at a hanging', words: [['Ma', 'ma'], ['kuthe', 'kuthe'], ['ta', 'ta'], ['Ma', 'ma'], ['kuthe', 'kuthe'], ['ta', 'ta']] },
  { id: 'd109name', k: '{name}, tamoki aiko. Tamoki aiko.', gloss: '{name}, house-toward come. house-toward come', en: '{name}, come home. Come home.', use: 'Family after a hanging', words: [['tamoki', 'tamo', 'ki'], ['aiko', 'aiko'], ['tamoki', 'tamo', 'ki'], ['aiko', 'aiko']] },
].map(p => ({ ...p, words: p.words.map(([f, lemma, ...sfx]) => ({ f, lemma, sfx })) }))) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push(p);
{ const st = document.createElement('style'); st.id = 'hang109css'; st.textContent = `
.chapter70 .hang109bar{height:4px;background:#ffffff1a;border-radius:2px;overflow:hidden;margin:8px 0 2px}.chapter70 .hang109bar i{display:block;height:100%;background:#c06048;animation:hangBar109 12s linear both}
@keyframes hangBar109{from{width:100%}to{width:0}}`; if (!document.getElementById('hang109css')) document.head.appendChild(st); }
try { if (QA102) window.HHHANG109 = { HANG109, open: openHang109, stage: stageHang109, side: hangSide109, rule: openRule109, pool: hangPool109, tree: hangTree109, left: hangsLeft109 }; } catch (_) {}
/* ===================== [DARK v109] THE DRAGON TREE: STAGE HANGING, THE SCENE, THE CHOICE, HOW CASTILE TREATS THEM END ===================== */

/* ===== [RELEASE v110] BEGIN · codex ===== */
function darkHouseKey110(){return CINE84.on&&CINE84.name==='dark108-house'}
function darkHouseLight110(sk){return darkHouseKey110()?{...sk,sc:[.64,.78,1],lvl:Math.max(.45,sk.lvl)}:sk}
/* v106 codex: reserve the low shot's corridor for feet, allowing for a cloak and the family's surge. To claudeA/claudeB. */
function hangClearFeet110(c,T){const dx=T[0]-c[0],dz=T[2]-c[2],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L;
 const marks=[...(HANG109.marks||[])];for(const e of [...(HANG109.fam||[]),...(HANG109.mob||[])])if(!marks.some(m=>m.o===e))marks.push({o:e,tx:e.x,tz:e.z});
 for(const m of marks){const e=m.o;if(!e||e===HANG109.who||e.dead||e.hidden||e.brawl)continue;
  const f=((m.tx-c[0])*dx+(m.tz-c[2])*dz)/(L*L);if(f<-.2||f>1.4)continue;
  const side=(m.tx-c[0])*nx+(m.tz-c[2])*nz;if(Math.abs(side)>=2.4)continue;
  const push=(side<0?-1:1)*2.4-side;m.tx+=nx*push;m.tz+=nz*push;e.x=m.tx;e.z=m.tz;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.02;e.v.path=null;
 }
}
/* ===== [RELEASE v110] END ===== */

/* ===== [TREELAW v109] BEGIN · codex =====
   A owns presentation, B owns the bodies; this bridge alone authorizes outcomes and records actual deaths. */
let TREE109=null,TREE_FIGHT109=null;
function treeActive109(){return!!(dpReady107()&&DP107.active()&&campaignOn70())}
function treeGroup109(e){const r=society72()?.enslaved?.[uid68(e)];return r&&!r.redeemed&&!['free','freed','redeemed'].includes(r.status)?'enslaved':e.v.native63||groupOf(e)==='originals'?'originals':'settlers'}
function treePerson109(e){return e&&e!==P&&e.v?{id:hookId102(e),age:e.v.age,alive:!e.dead&&(!e.hidden||e.carried63)&&!e.v.sleeping&&e._dyT===undefined&&(e.hp??1)>0,group:treeGroup109(e),held:!!(e.hold63||e.v.captive||e.surr||e.carried63||e.ko72||e.brawl?.ko>0||treeGroup109(e)==='enslaved')}:null}
function treeService109(){if(!treeActive109())return null;const d=CAMP70.dark||=( {} );if(!TREE109||TREE109.ref!==d)TREE109={ref:d,service:window.HollowTreeLaw109.create(d,{active:treeActive109,day:()=>dayCount,hour:gameHour,random:()=>Math.random(),legacyDead:name=>(town.deadNames||[]).includes(name)})};return TREE109.service}
function sentenceTree109(e,crime,by='law'){const s=treeService109(),p=treePerson109(e);if(!s||!p)return{ok:false};const r=s.sentence(p,crime,by);if(r.result==='fine')e.v.fine109={crime,amount:CRIME[crime]?.b||10,day:dayCount,paid:false};if(r.result==='condemned')HH.run('hang:sentence',{who:p.id,group:p.group,crime,by,x:e.x,z:e.z});return r}
function stageTree109(e){const s=treeService109();return s?s.stage(treePerson109(e)):{ok:false,reason:'kind-path'}}
function treePublish109(e,result,side){if(result==='spared'){crier(e.v.name+' was spared at the old dragon tree.');town.fear=Math.max(0,(town.fear||0)-2);if(side==='advocate')addStanding('originals',3,'speaking for the condemned',{public:true})}HH.run('hang:outcome',{who:hookId102(e),result,how:side});return result}
function treeOutcome109(e,side){const s=treeService109(),p=treePerson109(e);if(!s)return'spared';
 const family=(HANG109.fam||[]).filter(o=>o!==e&&!o.dead&&!o.hidden&&Number.isFinite(o.v?.age)&&o.v.age>=18&&!o.v.captive);
 const r=s.choose(p,side,{charisma:skill('charisma'),standing:standing('settlers'),crowd:town.fear||0,opposition:side==='enforce'&&family.length>0});
 if(!r.ok)return r.result||'spared';if(r.cost)addStandings(r.cost,'speaking for the condemned',{public:true});
 if(r.result==='fighting'){
  hangRelease109();TREE_FIGHT109={who:e,family,elapsed:0};for(const o of family){o.hidden=false;cbBrawl(o,'them')};CB.lock=family[0];CB.engaged=family[0];closePanel();toast('hang109','The family fights to stop you. Losing or leaving spares the condemned.',5000);return'fighting';
 }
 return treePublish109(e,r.result,side)
}
function commitTree109(e){const s=treeService109();if(!s)return null;const outfit=outfitKeyFor(e),eff=outfit==='work'?workOutfit(e.v.dna,e):null;/* v106 codex: keep the clothes actually worn at death, rather than changing into the default wardrobe. To claudeB. */const record=s.commit(treePerson109(e),{name:e.v.name,age:e.v.age,dna:JSON.parse(JSON.stringify(e.v.dna||{})),outfit,outfitEff:eff?JSON.parse(JSON.stringify(eff)):null,at:HANG109.at?.slice(),family:(HANG109.fam||[]).map(hookId102)});if(!record)return null;
 /* v106 codex: the execution ledger owns this body's rendering; suppress the legacy ground-corpse allocator. To claudeB. */e.hanged109=true;e._physical63=true;e.hp=0;e.dead=true;e.hidden=true;town.deadNames=(town.deadNames||[]).concat(e.v.name).slice(-200);
 DP107.rememberDeath({id:record.who,dna:record.dna,origin:record.group,dress:record.dna.out});
 if(e.v.native63)addStanding('originals',-8,'execution at the dragon tree',{public:true});town.fear=Math.min(100,(town.fear||0)+8);
 for(const kin of HANG109.fam||[]){if(!kin.v)continue;kin.v.grief=dayCount;kin.v.grudge109={who:record.who,by:hookId102(P),day:dayCount};addFriend(kin,-20)}
 campaignEvent70('hanged',record.name+' was executed at the old tree.',0,{side:record.side});crier(record.name+' was executed at the old dragon tree. Their family remembers.');return record;
}
Object.assign(HH.darkPath107,{
 hangsLeftToday:()=>treeService109()?.left()??0,canHang:e=>!!treeService109()?.can(treePerson109(e)),hangGroup:treeGroup109,
 sentence:sentenceTree109,stageHang:stageTree109,hangOutcome:treeOutcome109,commitHang:commitTree109,
 setHangRule:(group,rule)=>treeService109()?.setRule(group,rule)||false,
 endHanging:()=>{treeService109()?.end();const f=TREE_FIGHT109;TREE_FIGHT109=null;if(f){for(const e of f.family)if(e.brawl)cbEndBrawl(e,'');CB.lock=null;CB.engaged=null;releaseCombat107('tree-cancel')}},treeLedger:()=>treeService109()?.displayed().map(r=>({...r}))||[]
});
HH.on('combat:damage',function(n,p){if(treeActive109()&&p?.defender?.v&&(!Number.isFinite(p.defender.v.age)||p.defender.v.age<18)&&!(p.attacker===P&&p.weapon!=='fists'&&p.weapon))return 0;return n},{id:'tree109:child-damage',owner:'codex',order:30000});
HH.on('killEnt:gate',function(e){if(treeActive109()&&e?.v&&(!Number.isFinite(e.v.age)||e.v.age<18)&&!armedHarm112(e))return false},{id:'tree109:child-death',owner:'codex',order:-30000});
HH.on('hang:rule',function(ev){if(ev)HH.darkPath107.setHangRule(ev.group,ev.rule)},{id:'tree109:rule',owner:'codex'});
HH.on('combat:hit',function(ev){if(!treeActive109()||ev?.defender!==hookId102(P)||!(ev.damage>0))return;const e=who105(ev.attacker);if(e&&e!==P)sentenceTree109(e,'assault','law')},{id:'tree109:assault',owner:'codex'});
HH.on('hang:taken',function(ev){if(ev)treeService109()?.takeDown(ev.who)},{id:'tree109:taken',owner:'codex'});
for(const [event,crime]of [['law:minor','theft'],['law:assault','assault'],['law:death','murder']])HH.on(event,function(ev){const e=who105(ev?.offender);if(e&&e!==P)sentenceTree109(e,crime,'law')},{id:'tree109:'+event,owner:'codex'});
HH.on('tick:after',function(dt){const f=TREE_FIGHT109;if(!f||!running)return;if(P.dead||SURV63.pending){treeService109()?.finishFight(treePerson109(f.who),false);treePublish109(f.who,'spared','enforce');hangEnd109();return}if(paused||inMenu)return;f.elapsed+=Math.min(.25,dt||0);const lost=P.dead||P.hp<14||f.elapsed>120||!treeActive109()||Math.hypot(P.x-f.who.x,P.z-f.who.z)>25;
 const aborted=f.family.some(e=>!e.dead&&!e.ko72&&!(e.brawl?.ko>0)&&!e.brawl);const won=!lost&&!aborted&&f.family.every(e=>e.dead||e.ko72||e.brawl?.ko>0);if(!lost&&!won&&!aborted)return;
 const s=treeService109(),result=s?.finishFight(treePerson109(f.who),won)||'spared';TREE_FIGHT109=null;
 for(const e of f.family)if(e.brawl)cbEndBrawl(e,'');CB.lock=null;CB.engaged=null;releaseCombat107('tree-outcome');treePublish109(f.who,result,'enforce');
 if(P.dead||SURV63.pending){hangEnd109();return}hangContinue109(result);
},{id:'tree109:combat',owner:'codex',order:30010});
HH.on('extLoad:before',function(){clearTimeout(HANG109.introTo);clearTimeout(HANG109.choiceTo);if(HANG109.on&&typeof CINE84!=='undefined'&&CINE84.on&&/^dark109-/.test(CINE84.name))cine84Stop('interrupted');if(HANG109.on)hangEnd109();TREE109=null;TREE_FIGHT109=null},{id:'tree109:load-reset',owner:'codex',order:-30001});
HH.on('startGame:before',function(){TREE109=null;TREE_FIGHT109=null},{id:'tree109:reset',owner:'codex',order:-30001});
/* ===== [TREELAW v109] END ===== */
/* BEGIN [HANGING v110] the bodies at the dragon tree: the condemned, the family, the mob, the fall, the tree afterwards · claudeB
   Jessie, 18 Nov (docs/PLAN-darkpath.md, "The dragon tree under Castilian rule"). Dark Path only, adults only (Codex's canHang already
   refuses children). Claude A stages the scene ([DARK v109]) and Codex owns the rules ([TREELAW v109]); this block is how the people in it
   move and what hangs on the tree afterwards. The hanging itself is never shown: the condemned stands bound on a stool under the branch,
   the camera is on the feet when the stool goes, and the body afterwards is a dark shape against the tree, never lit for detail.
   Only people in treeLedger() hang there (six at most), and they come down three ways, all through hang:taken:
   by family (at night, after the first day, when no one is watching), by order (the player at the tree), or by time (the fifth day). */
const HG110 = { roles: new Map(), t0: 0, drop: new Map(), pass: new Map(), passT: 0, takeT: 0, stool: null, place: null, placeKey: '' };
const HG_STOOL110 = .42, HG_FEET110 = .3, HG_LIMB110 = 3.55; /* above the scene's foot height (by): the stool top, the hanging feet, the branch */
function hgNow110() { return cbNow(); }
function hgDusk110() { const h = gameHour(); return h >= 17.5 || h < 6.5; }
function hgSet110(e, role, i) { try { const dn = dnaOf(e); if (dn && dn.uid != null) HG110.roles.set(dn.uid, { role, i, e, push: 0, holder: null }); } catch (_) {} }
function hgRoleOf110(e) { try { return HG110.roles.get(dnaOf(e).uid) || null; } catch (_) { return null; } }
function hgLedger110() { try { return hangOn109() ? (HH.darkPath107.treeLedger() || []).filter(r=>r.executed===true&&Number.isFinite(r.age)&&r.age>=18) : []; } catch (_) { return []; } }
function hgEnt110(id) { if (!id) return null; for (const o of villagers()) { try { if (hookId102(o) === id) return o; } catch (_) {} } return null; }
function hgWrap110(a) { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; }

/* ---- the people in the scene: who is who (A's hang:stage carries ids; HANG109 holds the people) ---- */
HH.on('hang:stage', function () { try { HG110.roles.clear(); const H = HANG109; if (!H.who) return; HG110.t0 = hgNow110();
  hgSet110(H.who, 'condemned', 0); (H.fam || []).forEach((o, i) => hgSet110(o, 'family', i)); (H.mob || []).forEach((o, i) => hgSet110(o, 'mob', i));
  HG110.stool = { x: H.at[0], y: H.at[1], z: H.at[2], tip: 0, until: Infinity };
} catch (err) { logErr?.(err && err.message, 'hang110:stage'); } }, { id: 'claudeB/hang110:roles', owner: 'claudeB', order: 110 });
/* the fall: the stool goes over, the body drops a hand's width and turns, then hangs still for the feet shot */
HH.on('hang:drop', function (ev) { try { if (!ev || !ev.who) return; HG110.drop.set(ev.who, hgNow110()); HG110.placeKey = '';
  if (HG110.stool) { HG110.stool.tip = hgNow110(); HG110.stool.until = hgNow110() + 90; }
  for (const r of HG110.roles.values()) if (r.role === 'family') r.mournT = hgNow110() + .5 + r.i * .4;
} catch (err) { logErr?.(err && err.message, 'hang110:drop'); } }, { id: 'claudeB/hang110:drop', owner: 'claudeB', order: 110 });
/* v106 codex: transient stool, pose and reaction state must not survive an in-place load. To claudeB. */
function hgReset110(){HG110.roles.clear();HG110.drop.clear();HG110.pass.clear();Object.assign(HG110,{stool:null,place:null,placeKey:'',passT:0,takeT:0,t0:0})}
HH.on('startGame:before',hgReset110,{id:'claudeB/hang110:reset',owner:'claudeB',order:110});
HH.on('extLoad:before',hgReset110,{id:'codex/hang110:load',owner:'codex',order:-29999});
HH.on('extLoad:after',function(){const records=hgLedger110();for(const p of [...props])if(p.tid==='body'&&p.bodyDNA63?.uid!=null&&records.some(r=>r.dna?.uid===p.bodyDNA63.uid&&r.name===p.victim))removeProp(p,false)},{id:'codex/hang110:legacy-duplicates',owner:'codex',order:30020});
HH.on('hang:end',function(ev){if(!ev?.executed)HG110.stool=null;HG110.roles.clear();const e=hgEnt110(ev?.who);if(e&&!e.dead&&!e.hidden)e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.02},{id:'codex/hang110:end',owner:'codex',order:110});

/* ---- behaviour, after A's marks (order 109): the family surge at the condemned and are pulled back; a man of the mob holds each one ---- */
function hgScene110(H) {
  const [bx, by, bz] = H.at || [0, 0, 0], now = hgNow110() - HG110.t0, e = H.who;
  if (e && !e.dead && !e.hidden && !H.dropped) { e.x=bx;e.z=bz;e.y = by + HG_STOOL110; e.vx = e.vz = 0;e.v.path=null; } /* on the stool */
  const marks = H.marks || [], mobMarks = marks.filter(m => { const r = hgRoleOf110(m.o); return r && r.role === 'mob'; });
  const used = new Set();
  for(const m of mobMarks){const o=m.o;if(o.dead||o.hidden||o.brawl)continue;o.x=m.tx;o.z=m.tz;o.y=groundY(Math.floor(o.x),Math.floor(o.z))+1.02;o.vx=o.vz=0;o.v.path=null}
  for (const m of marks) {
    const o = m.o, r = hgRoleOf110(o); if (!o || o.dead || o.hidden || o.brawl || !r || r.role !== 'family') continue;
    const dx = bx - m.tx, dz = bz - m.tz, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    const reach = H.dropped ? 0 : H.side === 'enforce' ? .35 : H.side ? .9 : .7;
    const p = (now * (H.side && !H.dropped ? .62 : .42) + r.i * .31) % 1, surge = p < .45 ? Math.sin(p / .45 * Math.PI / 2) : Math.max(0, 1 - (p - .45) / .12);
    r.push = surge * reach * (S.reduce ? .7 : 1); /* acting, not camera motion: reduced motion only softens it */
    o.x = m.tx + ux * r.push; o.z = m.tz + uz * r.push; o.vx = o.vz = 0;
    if (H.dropped) continue;
    /* the nearest free man of the mob steps between them and the tree */
    if (!r.holder || r.holder.o.dead || r.holder.o.hidden) { let best = null, bd = 1e9; for (const q of mobMarks) { if (used.has(q)) continue; const d = Math.hypot(q.tx - m.tx, q.tz - m.tz); if (d < bd) { bd = d; best = q; } } r.holder = best; }
    if (r.holder) { used.add(r.holder); const h = r.holder.o, hr = hgRoleOf110(h); if (hr) hr.holding = r;
      const side = (r.i % 2 ? 1 : -1) * .18, hx = o.x + ux * .55 - uz * side, hz = o.z + uz * .55 + ux * side;
      h.x = hx; h.z = hz; h.y = groundY(Math.floor(hx), Math.floor(hz)) + 1.02; h.vx = h.vz = 0; try { faceTo(h, o.x - hx, o.z - hz, 20, 1); } catch (_) {} }
  }
  for (const q of mobMarks) if (!used.has(q)) { const hr = hgRoleOf110(q.o); if (hr) hr.holding = null; }
}
/* v106 codex: the director owns staged actors; ordinary night/home/flee AI must not hide them or walk them off the stool. To claudeB. */
HH.on('updateEnt:gate',function(e){if(!HANG109.on||!e||e.dead||e.brawl)return;if(e===HANG109.who||(HANG109.marks||[]).some(m=>m.o===e))return false},{id:'codex/hang110:actor-control',owner:'codex',order:-110});
/* v106 codex: a low cut shows only this person's feet; other actors/bodies can otherwise cross the foreground after camera selection. To claudeA/claudeB. */
function hgFootShot110(){return HANG109.on&&CINE84.on&&CINE84.shots[CINE84.i]?.tag==='hang-feet'}
HH.on('drawHumanMesh:gate',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts){if(!hgFootShot110())return;const e=HANG109.who;if(!e)return false;if(HANG109.dropped)return opts?.hang110?.who===hookId102(e)?undefined:false;return dn?.uid===dnaOf(e).uid&&!opts?.hang110?undefined:false},{id:'codex/hang110:feet-subject',owner:'codex',order:-110});
/* ---- the poses ---- */
ACTpose('bound110', (A, w, t, D, o, a) => { lW(A, 'la', -.25, w); lW(A, 'ra', -.25, w); lW(A, 'lf', -1.35, w); lW(A, 'rf', -1.35, w); lW(A, 'lz', -.3, w); lW(A, 'rz', .3, w);
  lwA(A.T1, 0, -.1, w); lwA(A.H1, 0, -.28 + Math.sin(t * .7) * .05, w); lwA(A.H1, 1, Math.sin(t * .37) * .2, w); lLegs(A, [.02, -.04, .02, -.04], w); if (!S.reduce) A.P0[3] += Math.sin(t * 9) * .01 * w; });
ACTpose('family110', (A, w, t, D, o, a) => { const r = a.hg || {}, k = Math.min(1, (r.push || 0) / .6);
  lArms(A, o, w, [-1.35 - .55 * k, -.55 + .4 * k, .1, .25]); /* hands out to them, open */
  lwA(A.T1, 0, -.12 - .28 * k, w); lwA(A.H1, 0, .22 + Math.sin(t * 2.3 + a.v) * .05, w); lLegs(A, [.45 * k, -.25 - .2 * k, -.2 * k, -.15], w);
  if (!S.reduce) A.P0[3] += Math.sin(t * 7 + a.v) * .02 * w; });
ACTpose('jeer110', (A, w, t, D, o, a) => { const s = S.reduce ? 0 : Math.sin(t * 7 + a.v * 2);
  lArms(A, o, w, [-2.45 + s * .22, -1.25, .12, 0], 'r'); lArms(A, o, w, [.05, -.2, .06, 0], 'l');
  lwA(A.T1, 0, -.1 + s * .03, w); lwA(A.H1, 0, .14, w); });
ACTpose('point110', (A, w, t, D, o, a) => { const s = S.reduce ? 0 : Math.sin(t * 3 + a.v);
  lArms(A, o, w, [-1.5 + s * .08, -.06, -.05, 0], 'r'); lArms(A, o, w, SH.belt, 'l'); lwA(A.T1, 0, Math.sin(t * 6 + a.v) * .04, w); lwA(A.H1, 0, .05, w); });
ACTpose('torch110', (A, w, t, D, o, a) => { const s = S.reduce || a.hg?.quiet ? 0 : Math.sin(t * 5 + a.v);
  lArms(A, o, w, [-2.25 + s * .1, -.35, .12, 0], 'r'); if (a.hg?.quiet) lArms(A, o, w, [.02, -.15, .05, 0], 'l'); else lArms(A, o, w, [-2.3 + s * .3, -1.3, .1, 0], 'l');
  lwA(A.H1, 0, a.hg?.quiet ? -.12 : .12, w); });
ACTpose('hold110', (A, w, t, D, o, a) => { const k = Math.min(1, ((a.hg?.holding?.push) || 0) / .6);
  lArms(A, o, w, [-1.3 - .15 * k, -.55 + .2 * k, .06, .2]); lwA(A.T1, 0, -.1 - .15 * k, w); lLegs(A, [.32, -.22, -.22 - .1 * k, -.12], w); });
ACTpose('away110', (A, w, t, D, o, a) => { lwA(A.H1, 1, a.hg?.away || 0, w); lwA(A.H1, 0, -.2, w); lArms(A, o, w * lbell(a.ut, a.ud, .5), SH.face, 'l'); });
ACTpose('mock110', (A, w, t, D, o, a) => { const k = w * lbell(a.ut, a.ud, .4); lwA(A.H1, 1, a.hg?.look || 0, w); lArms(A, o, k, [-1.45, -.06, -.05, 0], 'r');
  lwA(A.T1, 0, A.T1[0] + (S.reduce ? 0 : Math.sin(t * 9) * .05), k); lwA(A.H1, 0, .12, k); });
function hgPose110(r) { const H = HANG109;
  if (r.role === 'condemned') return 'bound110';
  if (r.role === 'family') return H.dropped && hgNow110() > (r.mournT || 0) ? 'mourn' : 'family110';
  if (r.role === 'mob') { r.quiet = !!H.dropped; if (r.holding && !H.dropped) return 'hold110'; if (hgDusk110() && r.i % 2 === 0) return 'torch110'; if (H.dropped) return r.i % 3 === 1 ? 'look' : 'cross'; return r.i % 3 === 1 ? 'point110' : 'jeer110'; }
  return null; }
HH.on('poseBones:prep', function (o, D, dn) { try {
  if (!o || !dn || dn.uid == null || o.hang110) return o;
  const r = HANG109.on && HG110.roles.get(dn.uid);
  if (r && r.e && (r.e.brawl || r.e.ko72)) return o; /* a family that fights for them (Codex's tree fight) fights in its own poses */
  if (r) { const u = hgPose110(r); if (u) { o.act = { ...(o.act || {}), u, uw: 1, ut: hgNow110() - HG110.t0, ud: 999, v: r.i, hg: r }; if (r.role === 'condemned') o.bound63 = true; } return o; }
  const p = HG110.pass.get(dn.uid); if (p && p.u && p.until > hgNow110()) o.act = { ...(o.act || {}), u: p.u, uw: 1, ut: hgNow110() - p.t0, ud: p.until - p.t0, v: p.i || 0, hg: p };
} catch (_) {} return o; }, { id: 'claudeB/hang110:prep', owner: 'claudeB', order: 110 });
/* the body on the tree: straight legs, hands bound in front, head fallen, turning slowly in the wind; it settles over days */
HH.on('poseBones:pose', function (A, D, dn, o) { const h = o && o.hang110; if (!h) return;
  A.la = A.ra = -.22; A.lf = A.rf = -1.3; A.lz = -.28; A.rz = .28; A.legs = [.04, -.05, -.02, -.07]; A.kl = A.kr = 0;
  A.T1[0] = .04; A.T1[1] = 0; A.T1[2] = h.roll * .4; A.H1[0] = -.5 - Math.min(.25, h.days * .08); A.H1[1] = .08; A.H1[2] = .32 + h.roll * .6; A.P0[3] = h.roll; }, { id: 'claudeB/hang110:pose', owner: 'claudeB', order: 900 });
/* grime by the day, no blood, no light on them: a silhouette against the tree */
HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts) { try { const h = opts && opts.hang110; if (!h) return; const pr = huProg(); gl.useProgram(pr.p);
  if (pr.u.uDirt) gl.uniform1f(pr.u.uDirt, Math.min(1, .55 + h.days * .12)); if (pr.u.uBlood) gl.uniform1f(pr.u.uBlood, 0); } catch (_) {} }, { id: 'claudeB/hang110:grime', owner: 'claudeB', order: 45 });

/* ---- where the bodies hang: along the long branch on the side each was staged, never two in one place ---- */
function hgPlace110(list, t) {
  const key = list.map(r => r.who).join('|'); if (HG110.placeKey === key && HG110.place) return HG110.place;
  const out = [];
  for (const r of list) {
    let at = Array.isArray(r.at) && r.at.length === 3 && r.at.every(Number.isFinite) ? r.at.slice() : null;
    if (!at) { const x = t.x + 3.6, z = t.z; at = [x, groundY(Math.floor(x), Math.floor(z)) + 1.02, z]; }
    let dx = at[0] - t.x, dz = at[2] - t.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    let n = 0; while (n < 8 && out.some(q => Math.hypot(q.x - at[0], q.z - at[2]) < .8)) { n++; const s = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .85; at[0] = t.x + dx * 3.6 - dz * s; at[2] = t.z + dz * 3.6 + dx * s; }
    out.push({ r, x: at[0], y: at[1], z: at[2], ux: dx, uz: dz, yaw: Math.atan2(-dx, -dz) + Math.PI, seed: (r.dna && r.dna.uid != null ? r.dna.uid : r.who.length) % 97 });
  }
  HG110.place = out; HG110.placeKey = key; return out;
}
function hgBox110(x, y, z, sx, sy, sz, c, emit, sf, bl) {
  if (IB.ext && PF.L) { ibAdd('box', x, y, z, 0, sx, sy, sz, c[0], c[1], c[2], 1, emit ? 1 : 0, sf, bl); return; }
  try { gl.useProgram(progE.p); setTRS(tA, x, y, z, 0, sx, sy, sz); gl.uniformMatrix4fv(progE.u.uModel, false, tA); gl.uniform4f(progE.u.uColor, c[0], c[1], c[2], 1);
    gl.uniform1f(progE.u.uSunF, sf); gl.uniform1f(progE.u.uBL, bl); gl.uniform1f(progE.u.uEmit, emit ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6); } catch (_) {}
}
function hgDraw110() {
  if (IN.on || !HU.frame || S.people === false) return; const t = hangTree109(); if (!t || !hangOn109()) return;
  const now = hgNow110(), list = hgLedger110(), H = HANG109, far = 95 * 95;
  const dxc = t.x - camEx, dzc = t.z - camEz; if (dxc * dxc + dzc * dzc > far) return;
  const bark = [.52, .49, .42], rope = [.36, .3, .21], sfT = Math.min(.35, sunFrac(Math.floor(t.x), Math.floor(t.y + 5), Math.floor(t.z)));
  const limbTo = (x, y, z, ux, uz) => { /* the worn branch: out of the trunk below the fork, down and out past the rope, in the tree's own pale bark */
    const x0 = t.x + ux * .4, z0 = t.z + uz * .4, y0 = y + HG_LIMB110 + 1.15, x1 = x + ux * .55, z1 = z + uz * .55, y1 = y + HG_LIMB110 - .05, n = Math.max(6, Math.ceil(Math.hypot(x1 - x0, z1 - z0, y1 - y0) / .16));
    const sf = sunFrac(Math.floor((x0 + x1) / 2), Math.floor(y1 + .5), Math.floor((z0 + z1) / 2));
    for (let i = 0; i <= n; i++) { const f = i / n, th = .44 - .28 * f; hgBox110(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * .18, z0 + (z1 - z0) * f, th, th, th, bark, 0, sf, 0); } };
  const ropeAt = (x, yTop, yBot, z) => { const h = yTop - yBot; if (h > .05) hgBox110(x, yBot + h / 2, z, .035, h, .035, rope, 0, sfT, 0); };
  /* v112 Codex: the prepared rope exists before a prisoner arrives. */
  const ready=preparedRope112();if(ready&&!H.on){const {x,y,z,a}=ready;limbTo(x,y,z,Math.sin(a),Math.cos(a));ropeAt(x,y+HG_LIMB110,y+2.05,z);const rx=Math.cos(a),rz=-Math.sin(a);for(let i=0;i<20;i++){const f=i*Math.PI/10;hgBox110(x+rx*Math.sin(f)*.14,y+1.85+Math.cos(f)*.20,z+rz*Math.sin(f)*.14,.045,.07,.045,rope,0,sfT,0)}}
  /* during the scene: the branch, the rope, the stool (upright, then on its side) */
  if (H.on && H.at) { const [bx, by, bz] = H.at, L = Math.hypot(bx - t.x, bz - t.z) || 1, ux = (bx - t.x) / L, uz = (bz - t.z) / L;
    if (!list.some(r => r.who && HG110.drop.has(r.who))) { limbTo(bx, by, bz, ux, uz); if (!H.dropped && H.who && !H.who.hidden) ropeAt(bx, by + HG_LIMB110, by + HG_STOOL110 + 1.42, bz); } }
  const st = HG110.stool; if (st && now < st.until) { const sf = sunFrac(Math.floor(st.x), Math.floor(st.y + .5), Math.floor(st.z)), wood = [.42, .3, .18];
    if (!st.tip) { hgBox110(st.x, st.y + HG_STOOL110 - .03, st.z, .4, .06, .4, wood, 0, sf, 0); for (const [a, b] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) hgBox110(st.x + a, st.y + (HG_STOOL110 - .06) / 2, st.z + b, .05, HG_STOOL110 - .06, .05, wood, 0, sf, 0); }
    else { const k = Math.min(1, (now - st.tip) / .25), ox = st.x + .55 * k, oz = st.z + .2 * k; hgBox110(ox, st.y + .2 * (1 - k) + .2 * k, oz, .4 * k + .06 * (1 - k), .4 * (1 - k) + .06 * k, .4, wood, 0, sf, 0); hgBox110(ox + .2 * k, st.y + .12, oz, .36 * k + .05, .05 + .3 * (1 - k), .3, wood, 0, sf, 0); } }
  else if (st && !H.on) HG110.stool = null;
  /* torches in the mob at dusk */
  if (H.on && hgDusk110()) for (const r of HG110.roles.values()) { if (r.role !== 'mob' || r.i % 2 || r.holding && !H.dropped) continue; const e = r.e; if (!e || e.dead || e.hidden) continue;
    const fx = -Math.sin(e.yaw), fz = -Math.cos(e.yaw), rx = -Math.cos(e.yaw), rz = Math.sin(e.yaw), hx = e.x + fx * .34 + rx * .2, hz = e.z + fz * .34 + rz * .2, hy = e.y + 1.42, f1 = S.reduce ? 1 : .8 + .35 * Math.abs(Math.sin(now * 13 + r.i)), f2 = S.reduce ? 1 : .8 + .35 * Math.abs(Math.sin(now * 17 + r.i * 2));
    hgBox110(hx, hy + .14, hz, .045, .5, .045, [.3, .2, .12], 0, .5, 0); hgBox110(hx, hy + .4, hz, .085, .06, .085, [.25, .17, .1], 0, .5, 0); /* the stick and its pitch-soaked rag */
    hgBox110(hx, hy + .47 + .02 * f2, hz, .1 * f1, .11 * f1, .1 * f1, [.95, .42, .1], 1, 1, 0); hgBox110(hx + .01 * f2, hy + .55 + .03 * f1, hz, .06 * f2, .1 * f2, .06 * f2, [1, .7, .25], 1, 1, 0); hgBox110(hx, hy + .63 + .02 * f1, hz - .01 * f1, .03, .06 * f1, .03, [1, .9, .55], 1, 1, 0); }
  if (!list.length) return;
  /* the bodies: queued with the people (drawn at the next flush), no sun on them */
  const day = dayCount;
  for (const p of hgPlace110(list, t)) { const r = p.r, dn = r.dna; if (!dn || !dn.genes && !dn.out && dn.uid == null) continue;
    if (!frusSphere(p.x, p.y + 1.5, p.z, 1.6)) { limbTo(p.x, p.y, p.z, p.ux, p.uz); continue; }
    const d0 = HG110.drop.get(r.who), since = d0 != null ? now - d0 : 99, days = Math.max(0, day - (r.day || day));
    const wind = S.reduce ? 0 : Math.sin(now * .55 + p.seed) * .5 + Math.sin(now * 1.7 + p.seed * 2) * .2;
    const jolt = since < 3 ? Math.exp(-since * 1.6) : 0, yOff = since < 1.5 ? .12 * Math.exp(-since * 5) * Math.cos(since * 15) : 0;
    const roll = .05 * wind + .14 * jolt * Math.sin(since * 2.4), twist = .22 * Math.sin(now * .23 + p.seed) * (S.reduce ? 0 : 1) + .35 * jolt * Math.sin(since * 1.6);
    const ox = p.ux * .04 * wind, oz = p.uz * .04 * wind, x = p.x + ox, z = p.z + oz, y = p.y + HG_FEET110 + yOff;
    limbTo(p.x, p.y, p.z, p.ux, p.uz); ropeAt(x, p.y + HG_LIMB110, y + 1.42, z);
    const age = r.age,ok=r.outfit||'everyday',eff=r.outfitEff||null,res = huPick(dn, age, ok, eff, huTier((x - camEx) ** 2 + (z - camEz) ** 2)); if (!res) continue;
    const e = { x, y, z, yaw: p.yaw + twist, anim: 0, v: { age } };
    HU.q.push({ dn, age, ok, eff, e, mvf: 0, fadeA: 1, sunF: Math.min(.12, sfT), bl: 0, res, o: { hang110: { roll, days, who: r.who }, bound63: true, face: { lid: .9, jaw: .12, brow: 0, wide: 0 } }, t: now });
  }
}
HH.on('drawProps:gate', function () { try { if (HANG109.on) hgScene110(HANG109); /* the scene's people move in cutscenes too, when the world tick is held */ hgDraw110(); } catch (err) { logErr?.(err && err.message, 'hang110:draw'); } }, { id: 'claudeB/hang110:draw', owner: 'claudeB', order: 110 });

/* ---- afterwards: people who pass the tree react by who they are ---- */
function hgPassers110() {
  const now = hgNow110(); if (now < HG110.passT) return; HG110.passT = now + .4;
  for (const [k, p] of HG110.pass) if (p.stop && p.until > now && p.e && !p.e.dead) { p.e.x = p.x; p.e.z = p.z; p.e.vx = p.e.vz = 0; } else if (p.cool < now) HG110.pass.delete(k);
  const list = hgLedger110(); if (!list.length || HANG109.on) return; const t = hangTree109(); if (!t) return;
  const kin = new Map(); for (const r of list) for (const id of r.family || []) kin.set(id, r);
  for (const o of villagers()) {
    if (o.dead || o.hidden || o.v.sleeping || (o.v.age ?? 30) < 13 || o.hold63 || o.carried63) continue; const d = Math.hypot(o.x - t.x, o.z - t.z); if (d > 10 || Math.abs(o.y - t.y) > 4) continue;
    let dn; try { dn = dnaOf(o); } catch (_) { continue; } if (!dn || dn.uid == null || HG110.pass.has(dn.uid)) continue;
    const rel = hgWrap110(Math.atan2(-(t.x - o.x), -(t.z - o.z)) - o.yaw), id = hookId102(o), mine = kin.get(id), g = hangGroup109(o);
    let p = { e: o, t0: now, i: dn.uid % 3, cool: now + 45 };
    if (mine) { Object.assign(p, { u: 'mourn', until: now + 7, stop: true, x: o.x, z: o.z }); try { faceTo(o, t.x - o.x, t.z - o.z, 20, 1); if (o.v.native63) say108(o, 'd109name', String(mine.name || '').split(' ')[0], 4200); } catch (_) {} }
    else if (g === 'originals' || g === 'enslaved') Object.assign(p, { u: 'away110', until: now + 5, away: Math.max(-1.1, Math.min(1.1, hgWrap110(rel + Math.PI))) });
    else if (Math.random() < .6) Object.assign(p, { u: 'mock110', until: now + 3.2, look: Math.max(-1.1, Math.min(1.1, rel)) });
    HG110.pass.set(dn.uid, p);
  }
}

/* ---- taking them down: hang:taken, which Codex's tree109:taken turns into takeDown ---- */
function hgTake110(r, by) { try { HH.run('hang:taken', { who: r.who, by, day: dayCount, name: r.name }); } catch (_) {} HG110.drop.delete(r.who); HG110.placeKey = ''; const n = r.name || 'Someone';
  const line = by === 'family' ? 'In the night ' + n + '’s family cut them down from the old dragon tree.' : by === 'order' ? n + ' was cut down from the old dragon tree on your order.' : 'What was left of ' + n + ' was cut down from the old dragon tree.';
  try { crier(line); } catch (_) {} return line; }
function hgTakeDown110() {
  const now = hgNow110(); if (now < HG110.takeT) return; HG110.takeT = now + 2; if (HANG109.on) return; const list = hgLedger110(); if (!list.length) return; const t = hangTree109(); if (!t) return;
  const h = gameHour(), night = h >= 22 || h < 4, watched = Math.hypot(P.x - t.x, P.z - t.z) < 14;
  for (const r of list) { const days = dayCount - (r.day ?? dayCount);
    if (days >= 5) { hgTake110(r, 'time'); return; }
    if (days >= 1 && night && !watched) { const f = (r.family || []).map(hgEnt110).find(o => o && !o.dead && (!o.hidden||o.v.sleeping||o.v.inside) && !o.hold63 && !o.carried63 && !o.ko72 && !o.drug72 && o._dyT===undefined && (o.hp??1)>0 && !o.v.captive && !o.surr && Number.isFinite(o.v.age) && o.v.age >= 18); if (f) { /* v106 codex: natural night sleepers can leave home; held/KO/drugged relatives cannot. To claudeB. */if(f.v.sleeping||f.v.inside)wake(f);hgTake110(r, 'family'); return; } }
  }
}
HH.on('tick:after', function () { try { if (HANG109.on) hgScene110(HANG109); else if (HG110.roles.size) HG110.roles.clear(); hgPassers110(); hgTakeDown110(); } catch (err) { logErr?.(err && err.message, 'hang110:tick'); } }, { id: 'claudeB/hang110:tick', owner: 'claudeB', order: 111 });
HH.on('actionsFor:filter', function (a) { try { if (!campaignOn70() || HANG109.on || bmOn || IN.on || !nearTree109()) return a; const list = hgLedger110(); if (!list.length) return a;
  a.push({ n: 'Have them cut down · ' + list.length + ' on the tree', ic: '', fn: () => { const l = hgLedger110(); for (const r of l) hgTake110(r, 'order'); toast('hang110', l.length === 1 ? (l[0].name || 'The body') + ' is cut down.' : 'The crew cut them down, one by one.', 3600); } });
} catch (err) { logErr?.(err && err.message, 'hang110:acts'); } return a; }, { id: 'claudeB/hang110:acts', owner: 'claudeB', order: 110 });
try { if (QA102) window.HHHANG110 = { HG110, ledger: hgLedger110, place: hgPlace110, take: hgTake110, takeDown: hgTakeDown110, passers: hgPassers110, pose: hgPose110 }; } catch (_) {}
/* END [HANGING v110] · claudeB */


/* ===== [ACTIVITIES v110] BEGIN · side quests, toss, archery, discoveries, home · sol ===== */
const ACT110={gen:-1,place:null,quests:{},toss:{best:0,rival:0,last:0,on:0,mode:'',throws:0,score:0,charge:0,hold:0,rivalScore:0,msg:''},arch:{rival:0,last:0,watch:0,holding:0,flew:0,started:0,baseBest:0,match:0},disc:{},home:{display:[]},journal:[],sites:{},goat:null,hintT:0};
const TALK_LABELS110={
  'quest.lostAnimal.talk':'Ask about the missing animal'/*BEA*/,
  'quest.lostAnimal.offer':'{name} has lost a yard goat. It was last seen toward the woods.'/*BEA*/,
  'quest.lostAnimal.accept':'I will look for it.'/*BEA*/,
  'quest.lostAnimal.refuse':'I cannot help just now.'/*BEA*/,
  'quest.lostAnimal.lastSeen':'The trail starts by {name}’s yard and leads into the trees.'/*BEA*/,
  'quest.lostAnimal.trail':'Follow the scuff marks and snapped twigs.'/*BEA*/,
  'quest.lostAnimal.found':'The goat is caught in the brush, frightened but unharmed.'/*BEA*/,
  'quest.lostAnimal.calm':'Easy now. It lets you near.'/*BEA*/,
  'quest.lostAnimal.needFood':'A little food would calm it faster, but you can wait it down without any.'/*BEA*/,
  'quest.lostAnimal.lead':'It will follow if you walk it home to {name}.'/*BEA*/,
  'quest.lostAnimal.home':'The goat is back in the yard. {name} will not forget this.'/*BEA*/,
  'quest.lostAnimal.reward':'{name} presses a share of bread into your hands.'/*BEA*/,
  'quest.lostAnimal.failed':'The goat cannot be brought back. {name} should hear it from you.'/*BEA*/,
  'quest.lostAnimal.impossible':'{name} is gone. There is no one left to bring the animal home to.'/*BEA*/,
  'journal.lostAnimal.offer':'{name} asked you to find a missing yard goat.'/*BEA*/,
  'journal.lostAnimal.trail':'You found a trail from {name}’s yard into the woods.'/*BEA*/,
  'journal.lostAnimal.found':'You found the goat, caught and frightened in the brush.'/*BEA*/,
  'journal.lostAnimal.returned':'You brought {name}’s goat home.'/*BEA*/,
  'journal.lostAnimal.failed':'The goat could not be saved.'/*BEA*/,
  'journal.lostAnimal.impossible':'There was no one left to return the goat to.'/*BEA*/,
  'quest.boundary.talk':'Ask about the boundary'/*BEA*/,
  'quest.boundary.offer':'{nameA} and {nameB} disagree about the fence between their yards.'/*BEA*/,
  'quest.boundary.goHear':'Hear {nameA} first, then {nameB}, then look at the marker.'/*BEA*/,
  'quest.boundary.hearA':'{nameA}: the marker has stood on this line as long as they have kept this house.'/*BEA*/,
  'quest.boundary.hearB':'{nameB}: the line has crept. The posts sit further over than they did.'/*BEA*/,
  'quest.boundary.inspect':'The posts are worn. One lean could be weather, or a hand.'/*BEA*/,
  'quest.boundary.choice.understand':'Hear both, and look for a line you can share.'/*BEA*/,
  'quest.boundary.choice.practical':'Offer to mend the marker yourself.'/*BEA*/,
  'quest.boundary.choice.pressure':'Put your weight behind one of them.'/*BEA*/,
  'quest.boundary.reply.understand':'They agree a shared mark is better than a fight.'/*BEA*/,
  'quest.boundary.reply.practical':'They accept your labour. The marker will stand straight again.'/*BEA*/,
  'quest.boundary.reply.pressure':'You will have to choose a side.'/*BEA*/,
  'quest.boundary.pickA':'Stand with {nameA}.'/*BEA*/,
  'quest.boundary.pickB':'Stand with {nameB}.'/*BEA*/,
  'quest.boundary.reply.compromise':'A shared mark stands between the yards. Neither house loses its ground.'/*BEA*/,
  'quest.boundary.reply.labour':'You set the posts true. Both will remember the work.'/*BEA*/,
  'quest.boundary.reply.sideA':'{nameA} is satisfied. {nameB} is not. The marker favours {nameA}’s reading.'/*BEA*/,
  'quest.boundary.reply.sideB':'{nameB} is satisfied. {nameA} is not. The marker favours {nameB}’s reading.'/*BEA*/,
  'quest.boundary.reply.impossible':'One of the households is gone. The dispute cannot be settled as it was.'/*BEA*/,
  'journal.boundary.offer':'{nameA} and {nameB} asked you to look at the fence between them.'/*BEA*/,
  'journal.boundary.inspect':'You inspected the disputed marker.'/*BEA*/,
  'journal.boundary.compromise':'You helped them agree a shared line.'/*BEA*/,
  'journal.boundary.labour':'You mended the marker yourself.'/*BEA*/,
  'journal.boundary.sideA':'You took {nameA}’s side in the boundary.'/*BEA*/,
  'journal.boundary.sideB':'You took {nameB}’s side in the boundary.'/*BEA*/,
  'journal.boundary.impossible':'The boundary dispute could not be finished.'/*BEA*/,
  'quest.pack.find':'An abandoned pack sits under the trees, still dry inside.'/*BEA*/,
  'quest.pack.inspect':'The things inside belong to someone who walks these paths.'/*BEA*/,
  'quest.pack.clue':'A mark in the lining names {name}.'/*BEA*/,
  'quest.pack.choice.return':'Find the owner and return it.'/*BEA*/,
  'quest.pack.choice.keep':'Keep what you found.'/*BEA*/,
  'quest.pack.choice.investigate':'Look for one more sign of who left it.'/*BEA*/,
  'quest.pack.reply.return':'You take the pack back to {name}. They press a useful share into your hands.'/*BEA*/,
  'quest.pack.reply.keep':'You keep the pack. No one saw you take it.'/*BEA*/,
  'quest.pack.reply.keepWitness':'You keep the pack, but you were seen.'/*BEA*/,
  'quest.pack.reply.investigate':'There is a further sign further along the path.'/*BEA*/,
  'quest.pack.reply.impossible':'{name} is gone. The pack cannot be returned as you intended.'/*BEA*/,
  'journal.pack.find':'You found an abandoned pack in the woods.'/*BEA*/,
  'journal.pack.clue':'A clue in the pack points to {name}.'/*BEA*/,
  'journal.pack.returned':'You returned the pack to {name}.'/*BEA*/,
  'journal.pack.kept':'You kept the abandoned pack.'/*BEA*/,
  'journal.pack.keptWitnessed':'You kept the pack, and someone saw you.'/*BEA*/,
  'journal.pack.impossible':'The pack’s owner could not be found again.'/*BEA*/,
  'act.stoneToss.use':'Skip stones'/*BEA*/,
  'act.stoneToss.practice':'Practice a few throws'/*BEA*/,
  'act.stoneToss.challenge':'Challenge {name} to a match'/*BEA*/,
  'act.stoneToss.throw':'{keys} to send a stone out.'/*BEA*/,
  'act.stoneToss.land':'The stone skips {n} times · {score} points.'/*BEA*/,
  'act.stoneToss.win':'You beat {name} · {score} to their {n}.'/*BEA*/,
  'act.stoneToss.lose':'{name} takes it · {n} to your {score}.'/*BEA*/,
  'act.stoneToss.tie':'Even with {name} · {score} apiece.'/*BEA*/,
  'act.stoneToss.best':'A new personal best: {best}.'/*BEA*/,
  'act.stoneToss.rivalAsk':'{name} will skip against you, if you like.'/*BEA*/,
  'act.stoneToss.rivalReply':'Go on then. Best of a few throws.'/*BEA*/,
  'journal.stoneToss.best':'Your best stone toss is {best}.'/*BEA*/,
  'act.archery.use':'Hearth Fair · Archery'/*BEA*/,
  'act.archery.practice':'Shoot a practice round'/*BEA*/,
  'act.archery.challenge':'Challenge {name} at the Fair'/*BEA*/,
  'act.archery.hit':'{ring} · {n} points.'/*BEA*/,
  'act.archery.miss':'Wide of the mark.'/*BEA*/,
  'act.archery.win':'You beat {name} · {score} to their {n}.'/*BEA*/,
  'act.archery.lose':'{name} out-shot you · {n} to your {score}.'/*BEA*/,
  'act.archery.tie':'Even with {name} · {score} apiece.'/*BEA*/,
  'act.archery.best':'A new personal best at the Fair: {best}.'/*BEA*/,
  'act.archery.rivalAsk':'{name} will shoot against you at the Fair.'/*BEA*/,
  'act.archery.rivalReply':'Twelve arrows. We count the gold.'/*BEA*/,
  'disc.shortcut.find':'A narrow cut runs through the trees, well used and easy underfoot.'/*BEA*/,
  'disc.shortcut.inspect':'If you take this cut, the woods edge is a shorter walk.'/*BEA*/,
  'disc.shortcut.payoff':'You fix the path in your mind. The cut will be quicker next time.'/*BEA*/,
  'journal.disc.shortcut':'You found a shorter cut at the woods edge.'/*BEA*/,
  'disc.camp.find':'An old camp, cold, with a cache tucked under a fallen cloak.'/*BEA*/,
  'disc.camp.inspect':'Someone left a little food and fibre, then did not come back.'/*BEA*/,
  'disc.camp.payoff':'You take a modest share from the cache.'/*BEA*/,
  'journal.disc.camp':'You found a cache at an abandoned camp.'/*BEA*/,
  'disc.story.find':'A ring of fed stones, worn smooth, still holds the old mark.'/*BEA*/,
  'disc.story.inspect':'The keeping of stones is older than the landing. One small stone comes free in your hand.'/*BEA*/,
  'disc.story.payoff':'You keep a carved stone. It would sit well on a shelf at home.'/*BEA*/,
  'journal.disc.story':'You found a ring of fed stones and brought one home.'/*BEA*/,
  'home.store.use':'Store things in this house'/*BEA*/,
  'home.display.use':'The shelf of finds'/*BEA*/,
  'home.display.place':'Set the carved stone on the shelf.'/*BEA*/,
  'home.display.look':'Finds on the shelf: {item}.'/*BEA*/,
  'home.display.empty':'The shelf is bare. Things you find in the woods can sit here.'/*BEA*/,
  'journal.home.display':'You set {item} on the shelf at home.'/*BEA*/,
  'act110.notes':'Activity notes'/*BEA*/
};
function talk110(id,ctx){ctx=ctx||{};if(ctx.keys==null&&typeof actKeys110==='function')ctx.keys=actKeys110(ctx.keyName||'use');if(typeof talkLabel105==='function')return talkLabel105(id,ctx);const s=TALK_LABELS110[id];return s==null?id:String(s).replace(/\{(\w+)\}/g,(m,k)=>ctx[k]!=null?String(ctx[k]):m)}
function actKeys110(name){let i='mouse';try{if(typeof input106==='function')i=input106()}catch(_){}
  if(i==='pad'){const use='Press '+bn(3);return({interact:use,use,toss:'Hold '+bn(7)+', then release',draw:'Hold '+bn(7),release:'Release '+bn(7),store:use,display:use})[name]||use}
  const v=i==='touch'?'Tap':'Click';return({interact:v+' USE',use:v+' USE',toss:'Hold USE, then release',draw:'Hold to draw',release:'Release to loose',store:v+' USE',display:v+' USE'}[name]||(v+' USE'))}
HH.on('talk:label',function(label,id,ctx){const v=TALK_LABELS110[id];if(v==null)return label;if(label===id||label==null||label==='')return v;return label},{id:'sol-talk-label110',owner:'sol',order:50});

function act110CardStyle110(){
  if(document.getElementById('act110css'))return;
  const st=document.createElement('style');st.id='act110css';
  st.textContent='body.act110card #toast,body.act110card #bubbles,body.act110card #subs{visibility:hidden!important}body.act110card #screen{z-index:40}#cut110{position:fixed;transform:translate(-50%,-100%);pointer-events:none;z-index:6;text-align:center;filter:drop-shadow(0 1px 2px #000)}#cut110 b{display:block;width:12px;height:12px;margin:0 auto 3px;border-radius:50%;background:#e8d48a;box-shadow:0 0 0 2px #3a2a14,0 0 10px #e8d48a}#cut110 span{display:block;font:600 12px/1.2 system-ui,sans-serif;color:#f3e6c8;background:rgba(24,17,12,.86);padding:3px 7px;border-radius:4px;white-space:nowrap;letter-spacing:.02em}';
  document.head.appendChild(st);
}
function act110CardOn110(){act110CardStyle110();try{document.body.classList.add('act110card')}catch(_){}}
function act110CardOff110(){try{document.body.classList.remove('act110card')}catch(_){}}
function act110Say(name,lines,choices){
  try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}
  try{inMenu=true;paused=true;if(typeof setHud==='function')setHud(false)}catch(_){}
  act110CardOn110();
  const ls=Array.isArray(lines)?lines:[lines];
  const ch=choices&&choices.length?choices:[{t:'Close',fn:null}];
  const back=ch.some(c=>typeof c.fn==='function')?'<button class="btn" data-a="close" data-act110-close="1">Close</button>':'';
  const body=ls.map(t=>'<p>'+htmlText67(t)+'</p>').join('');
  const btns=ch.map((c,i)=>'<button class="btn'+(i===0?' pri':'')+'" data-act110="'+i+'"'+(!c.fn?' data-a="close"':'')+'>'+htmlText67(c.t)+'</button>').join('');
  showScreen('<div class="panel">'+(name?'<h2>'+htmlText67(name)+'</h2>':'')+body+'<div>'+btns+back+'</div></div>');
  scr.onclick=ev=>{const leave=ev.target.closest('[data-act110-close]'),b=ev.target.closest('[data-act110]');if(!b&&!leave)return;const c=leave?null:ch[+b.dataset.act110];
    try{act110CardOff110();if(typeof closePanel==='function')closePanel();else hideScreen();inMenu=false;paused=false;if(typeof setHud==='function')setHud(true)}catch(_){}
    if(c&&c.fn)try{c.fn()}catch(err){try{logErr&&logErr(err&&err.message,'act110:say')}catch(_){}}};
}

function act110Fire(name,payload){try{HH.run(name,payload)}catch(_){}}
function act110Start(id,kind){act110Fire('activity:start',{id,kind})}
function act110Step(id,step){act110Fire('activity:step',{id,step});if(String(id).indexOf('quest.')===0)act110Fire('quest:step',{id,step})}
function act110End(id,outcome){act110Fire('activity:end',{id,outcome});if(String(id).indexOf('quest.')===0)act110Fire('quest:end',{id,outcome})}
function act110Note(id,ctx){const day=(typeof dayCount==='number')?dayCount:0;ACT110.journal.push({id,day,ctx:ctx||{}});if(ACT110.journal.length>40)ACT110.journal.splice(0,ACT110.journal.length-40);try{toast('act110',talk110(id,ctx),3200)}catch(_){}}
function act110Uid(e){try{if(typeof hookId102==='function'){const h=hookId102(e);if(h&&h.indexOf('uid:')===0)return Number(h.slice(4))}if(typeof uid68==='function')return Number(uid68(e))}catch(_){}return 0}
function act110ByUid(id){if(!id)return null;try{if(typeof actor69==='function'){const e=actor69(id);if(e)return e}return(typeof villagers==='function'?villagers():[]).find(o=>act110Uid(o)===Number(id))||null}catch(_){return null}}
function act110Name(e,fb){return(e&&e.v&&e.v.name)||fb||'a neighbour'}
function act110Age(e){return(e&&e.v&&e.v.age!=null)?e.v.age:30}
function act110Eligible(e,used){if(!e||!e.v||e.dead)return false;if(e.hidden||e.v.captive||e.carried63||e.hold63)return false;if(e.v.name==='Sela Reed')return false;if(act110Age(e)<18)return false;try{if(typeof safePerson68==='function'&&!safePerson68(e))return false}catch(_){}
  try{if(typeof absent69==='function'&&absent69(act110Uid(e)))return false}catch(_){}
  const id=act110Uid(e);if(!id)return false;if(used&&used.has(id))return false;return true}
function act110UsedUids(){const u=new Set(),Q=ACT110.quests;for(const k of ['lostAnimal','boundary','pack']){const q=Q[k];if(!q)continue;for(const f of ['owner','a','b'])if(q[f])u.add(Number(q[f]))}return u} /* competition rivals (toss / archery) are not quest roles, so Toma Fen can be both the stone-toss rival and a boundary party */
function act110Pick(prefer,used){used=used||act110UsedUids();const V=(typeof villagers==='function'?villagers():[]);
  const find=names=>{for(const n of names||[]){const e=V.find(o=>o&&o.v&&o.v.name===n&&act110Eligible(o,used));if(e)return e}return null};
  let e=find(prefer);if(e)return e;
  e=V.find(o=>act110Eligible(o,used)&&o.v.native63);if(e)return e;
  const crew=['Fray Tomás','Gil','Battista','Inés','Arkaitz','Samuel','Diego'];
  e=find(crew);if(e)return e;
  return V.find(o=>act110Eligible(o,used))||null}
/* Starting houses match seedValeResidents63: N[i] lives in VALE63.structures[i%4]. structures[0] The Hearth House, [1] The Potter's House, [2] The Reed House, [3] The Weaver's House. */
const VALE_SEED110=['Willa Reed','Toma Fen','Nessa Clay','Ivo Reed','Amara Vale','Soren Moss','Lina Fen','Dara Wren','Oren Clay','Mira Vale','Tobin Moss','Sela Reed','Kellan Fen','Asha Wren','Bram Vale'];
function act110HouseKey110(e){if(!e||!e.v)return null;const i=VALE_SEED110.indexOf(e.v.name);if(i>=0)return 's:'+(i%4);
  try{if(e.v.home)return 'h:'+e.v.home}catch(_){}
  try{const h=act110HomeOf(e);if(h&&h.lot)return 'l:'+h.lot;if(h&&h.x!=null)return 'p:'+Math.round(h.x)+','+Math.round(h.z)}catch(_){}
  return null}
function act110IsHerder110(e){if(!e||!e.v)return false;if(e.v.name==='Oren Clay')return true;
  try{const dn=typeof dnaOf==='function'?dnaOf(e):null;if(dn&&typeof originalWearRole==='function'&&originalWearRole(dn)==='herder')return true}catch(_){}
  try{const k=e.v.job&&e.v.job.k;if(k&&/herd/.test(k))return true}catch(_){}
  try{const uid=act110Uid(e);if(typeof ents!=='undefined'&&ents.some(g=>g&&!g.dead&&g.type==='goat72'&&(g.herd81===uid||(g.penHome82&&Math.hypot((g.x||0)-e.x,(g.z||0)-e.z)<16))))return true}catch(_){}
  return false}
function lostOwnerPick110(){const q=ACT110.quests.lostAnimal;if(q&&q.owner)return act110ByUid(q.owner);const used=act110UsedUids();
  let e=act110Pick(['Oren Clay'],used);if(e)return e;
  e=(typeof villagers==='function'?villagers():[]).find(o=>act110Eligible(o,used)&&act110IsHerder110(o));if(e)return e;
  return act110Pick([],used)}
function act110Vale(){try{const f=typeof props!=='undefined'&&props.find(p=>p.tid==='hall'||p.tid==='hearth'||p.id===CAMP70?.fire);if(f)return{x:f.cx??f.x,z:f.cz??f.z}}catch(_){}
  try{const w=(typeof campaignPerson70==='function'&&campaignPerson70('Willa Reed'))||(typeof villagers==='function'?villagers():[]).find(o=>o.v&&o.v.name==='Willa Reed');if(w)return{x:w.x,z:w.z}}catch(_){}
  try{if(typeof P!=='undefined')return{x:P.x,z:P.z}}catch(_){}
  return{x:128,z:128}}
function act110Walkable(x,z){const y=terrainSupport111(x,z,P.hw);return y!==null&&y>SEA+.2&&!bodyBlocked111(x,y+.001,z,P.hw,P.h,true)}
function act110Search(ox,oz,wantWoods){const c=act110Vale();const bx=c.x+ox,bz=c.z+oz;let best=null,bd=1e9;
  for(let r=2;r<=48;r+=2){for(let a=0;a<16;a++){const ang=a*Math.PI/8+r*.15,x=bx+Math.cos(ang)*r,z=bz+Math.sin(ang)*r;if(!act110Walkable(x,z))continue;const X=Math.floor(x),Z=Math.floor(z);let woods=false;try{woods=!(typeof lotAt!=='undefined'&&lotAt[X+Z*SX])}catch(_){woods=true}if(wantWoods&&!woods)continue;if(!wantWoods&&woods&&r<8)continue;const d=Math.hypot(x-bx,z-bz);if(d<bd){bd=d;best={x,z,y:(typeof groundY==='function'?groundY(X,Z):17)+1}}}}
  if(best)return best;return{x:bx,z:bz,y:(typeof groundY==='function'?groundY(Math.floor(bx),Math.floor(bz)):17)+1}}
function act110EnsureSites(){const S=ACT110.sites;if(S.ready)return S;const v=act110Vale();
  S['site.lostAnimal.trail']=act110Search(-8,-14,true);
  S['site.lostAnimal']=act110Search(-22,-28,true);
  S['site.pack']=act110Search(18,-26,true);
  S['site.pack.clue']=act110Search(28,-36,true);
  S['disc.shortcut']=act110Search(-16,10,true);
  S['disc.camp']=act110Search(24,18,true);
  S['disc.story']=act110Search(-30,22,true);
  S.vale=v;S.ready=1;return S}
function act110HomeOf(e){if(!e)return null;try{const b=typeof propById==='function'&&e.v&&e.v.home?propById(e.v.home):null;if(b)return{x:b.cx??b.x,z:b.cz??b.z,y:(b.y||0)+1,lot:b.lot}}catch(_){}
  return e?{x:e.x,z:e.z,y:e.y}:null}
function act110SetPlace(zone,id){const prev=ACT110.place,key=zone+'|'+id;if(ACT110.placeKey===key)return;ACT110.placeKey=key;ACT110.place={zone,id};act110Fire('place:enter',{zone,id,prev:prev||null})}
function act110Near(p,r){if(!p||typeof P==='undefined')return false;return Math.hypot((p.x||0)-P.x,(p.z||0)-P.z)<(r||5)}
function act110Reset(){if(ACT110.goat&&typeof ents!=='undefined'){try{const i=ents.indexOf(ACT110.goat);if(i>=0)ents.splice(i,1)}catch(_){}}
  ACT110.gen=(typeof startGeneration105==='number')?startGeneration105:-1;ACT110.place=null;ACT110.placeKey='';ACT110.quests={};ACT110.toss={best:0,rival:0,last:0,on:0,mode:'',throws:0,score:0,charge:0,hold:0,rivalScore:0,msg:''};ACT110.arch={rival:0,last:0,watch:0,holding:0,flew:0,started:0,baseBest:0,match:0};ACT110.disc={};ACT110.home={display:[]};ACT110.journal=[];ACT110.sites={};ACT110.goat=null;act110CloseToss()}
function act110CheckGen(){const g=(typeof startGeneration105==='number')?startGeneration105:-1;if(ACT110.gen!==g)act110Reset()}
function act110Save(d){const q=ACT110.quests.lostAnimal,g=ACT110.goat;if(q&&g&&!g.dead)q.animalPos={x:g.x,y:g.y,z:g.z};d.act110={quests:ACT110.quests,toss:{best:ACT110.toss.best,rival:ACT110.toss.rival,last:ACT110.toss.last},archery:{rival:ACT110.arch.rival,last:ACT110.arch.last},disc:ACT110.disc,home:{display:(ACT110.home.display||[]).slice()},journal:(ACT110.journal||[]).slice(-40)};return d}
function act110Load(d){act110Reset();const s=d&&d.act110;if(!s)return;ACT110.quests=s.quests||{};const t=s.toss||{};ACT110.toss.best=Math.max(0,Number(t.best)||0);ACT110.toss.rival=Number(t.rival)||0;ACT110.toss.last=Number(t.last)||0;const a=s.archery||{};ACT110.arch.rival=Number(a.rival)||0;ACT110.arch.last=Number(a.last)||0;ACT110.disc=s.disc||{};ACT110.home={display:(s.home&&s.home.display||[]).slice()};ACT110.journal=(s.journal||[]).slice()}
HH.on('extSave:filter',function(d){try{return act110Save(d)}catch(_){return d}},{id:'sol-act110-save',owner:'sol',order:110});
HH.on('extLoad:filter',function(r,d){try{act110Load(d)}catch(_){}return r},{id:'sol-act110-load',owner:'sol',order:110});
HH.on('startGame:before',function(){try{act110CheckGen()}catch(_){}},{id:'sol-act110-start',owner:'sol',order:110});

function q110(k){return ACT110.quests[k]||(ACT110.quests[k]={})}
function q110Alive(uid){const e=act110ByUid(uid);return !!(e&&act110Eligible(e,new Set()))}
function q110FailIfGone(k,uids,labelCtx){for(const u of uids){if(u&&(!act110ByUid(u)||act110ByUid(u).dead||act110ByUid(u)._dyT!==undefined)){const q=q110(k);if(q.outcome)return true;q.step='impossible';q.outcome='impossible';act110Step('quest.'+k,'impossible');act110End('quest.'+k,'impossible');act110Note('journal.'+k+'.impossible',labelCtx||{});return true}}return false}

/* ---- missing animal ---- */
function lostOffer110(e){const q=q110('lostAnimal');if(q.outcome)return;const owner=act110ByUid(q.owner)||lostOwnerPick110()||(e&&act110Eligible(e,act110UsedUids())?e:null);if(!owner){toast('act110',talk110('quest.lostAnimal.impossible',{name:'The owner'}),3000);return}
  q.owner=act110Uid(owner);const name=act110Name(owner);const ctx={name,keys:actKeys110('use')};
  act110Say(name,[talk110('quest.lostAnimal.offer',ctx)],[{t:talk110('quest.lostAnimal.accept',ctx),fn:()=>lostAccept110()},{t:talk110('quest.lostAnimal.refuse',ctx),fn:()=>{}}])}
function lostAccept110(){const q=q110('lostAnimal');if(!q.owner||q.outcome)return;q.step='accept';q.rewarded=0;act110EnsureSites();const h=act110HomeOf(act110ByUid(q.owner));if(h){q.home={x:h.x,z:h.z,y:h.y};ACT110.sites['site.lostAnimal.home']={...q.home,zone:'house'};}
  act110Start('quest.lostAnimal','quest');act110Step('quest.lostAnimal','accept');act110Note('journal.lostAnimal.offer',{name:act110Name(act110ByUid(q.owner))});
  q.step='lastSeen';act110Step('quest.lostAnimal','lastSeen');toast('act110',talk110('quest.lostAnimal.lastSeen',{name:act110Name(act110ByUid(q.owner))}),3600)}
function lostSpawn110(){const q=q110('lostAnimal');act110EnsureSites();const site=q.animalPos||ACT110.sites['site.lostAnimal'];if(!site||ACT110.goat&&!ACT110.goat.dead)return ACT110.goat;
 const def=MOBS.goat72;if(!def)return null;let spot=null;
 for(let r=0;r<=2&&!spot;r+=.5)for(let k=0;k<(r?8:1)&&!spot;k++){
  const x=site.x+Math.cos(k*Math.PI/4)*r,z=site.z+Math.sin(k*Math.PI/4)*r,y=terrainSupport111(x,z,def.w);
  if(y!==null&&!waterAt(x,y+.3,z)&&!bodyBlocked111(x,y+.001,z,def.w,def.h,true))spot={x,y:y+.001,z};
 }
 if(!spot)return null;
 const e=spawnMob('goat72',spot.x,spot.y,spot.z);e.act110goat=1;e.state=q.step==='lead'?'follow110':'wander';e.def={...e.def,flee:0};ACT110.goat=e;q.animal=1;return e;
}
/* codex: B's ordinary physics/avoidance owns this quest animal too, never x/z assignment. */
HH.on('updateEnt:gate',function(e,dt){
 if(!e?.act110goat||e!==ACT110.goat||e.dead||e.carcass72||e.ko72||e.hold72||e.drag72||e._dyT!==undefined)return;
 const q=ACT110.quests.lostAnimal;if(!q||q.outcome)return;
 e.dirx=e.dirz=e.wantSp=0;
 if(q.step==='lead'&&!IN.on){const d=Math.hypot(P.x-e.x,P.z-e.z);if(d>1.8){wildNav110(e).mode='lead';steer(e,P.x,P.z,Math.min(2.4,(e.def.speed||2.4)),dt);}}
 physics72(e,dt);return false;
},{id:'codex-act110-goat-travel',owner:'codex',order:-130});
function lostCalm110(){const q=q110('lostAnimal');if(q.step!=='found'&&q.step!=='calm')return;const food=(typeof inv!=='undefined')&&((inv.berries||0)>0||(inv.bread||0)>0||(inv.raw_meat||0)>0||(inv.cooked_meat||0)>0);
  if(food){if(inv.berries>0)takeItem('berries',1);else if(inv.bread>0)takeItem('bread',1);else if(inv.cooked_meat>0)takeItem('cooked_meat',1);else if(inv.raw_meat>0)takeItem('raw_meat',1)}
  q.step='lead';q.calmed=1;if(ACT110.goat)ACT110.goat.state='follow110';act110Step('quest.lostAnimal','lead');toast('act110',talk110('quest.lostAnimal.lead',{name:act110Name(act110ByUid(q.owner))})+(food?'':' '+talk110('quest.lostAnimal.needFood',{})),3800)}
function lostReturn110(){const q=q110('lostAnimal');if(q.outcome||q.rewarded)return;
 const keeper=act110ByUid(q.owner),animal=ACT110.goat;
 if(q.step!=='lead'||!animal||animal.dead||!keeper||!act110Near(keeper,4)||Math.hypot(animal.x-keeper.x,animal.z-keeper.z)>4){toast('act110','Bring the animal close to its owner before handing it over.',3000);return false;}if(!q110Alive(q.owner)){q110FailIfGone('lostAnimal',[q.owner],{name:'The owner'});return}
  q.step='return';q.outcome='returned';q.rewarded=1;if(ACT110.goat){try{ACT110.goat.dead=true;ACT110.goat.hidden=true}catch(_){}ACT110.goat=null}
  const owner=act110ByUid(q.owner),name=act110Name(owner);act110Step('quest.lostAnimal','return');act110End('quest.lostAnimal','returned');
  try{if(typeof giveItem==='function')giveItem('bread',2,true)}catch(_){}
  try{if(typeof addFriend==='function'&&owner)addFriend(owner,6)}catch(_){}
  try{if(typeof addStandings==='function')addStandings({originals:1},'returning a neighbour’s animal',{public:false})}catch(_){}
  act110Note('journal.lostAnimal.returned',{name});act110Say(name,[talk110('quest.lostAnimal.home',{name}),talk110('quest.lostAnimal.reward',{name})])}
function lostTick110(){const q=ACT110.quests.lostAnimal;if(!q||q.outcome||!q.owner)return;
  if(q110FailIfGone('lostAnimal',[q.owner],{name:act110Name(act110ByUid(q.owner))||'The owner'}))return;
  act110EnsureSites();
  if(q.step==='lastSeen'||q.step==='trail'){const tr=ACT110.sites['site.lostAnimal.trail'];if(act110Near(tr,6)){if(q.step!=='trail'){q.step='trail';act110Step('quest.lostAnimal','trail');act110Note('journal.lostAnimal.trail',{name:act110Name(act110ByUid(q.owner))})}act110SetPlace('wild','site.lostAnimal.trail')}
    const found=ACT110.sites['site.lostAnimal'];if(act110Near(found,8)){if(q.step!=='found'&&q.step!=='calm'&&q.step!=='lead'){q.step='found';lostSpawn110();act110Step('quest.lostAnimal','found');act110Note('journal.lostAnimal.found',{name:act110Name(act110ByUid(q.owner))});toast('act110',talk110('quest.lostAnimal.found',{}),3400)}act110SetPlace('wild','site.lostAnimal')}}
  if((q.step==='found'||q.step==='lead'||q.step==='calm')&&ACT110.goat&&ACT110.goat.dead){q.outcome='failed';q.step='failed';act110Step('quest.lostAnimal','failed');act110End('quest.lostAnimal','failed');act110Note('journal.lostAnimal.failed',{name:act110Name(act110ByUid(q.owner))});return}
  if(!ACT110.goat&&['found','calm','lead'].includes(q.step))lostSpawn110();
  if(q.home)ACT110.sites['site.lostAnimal.home']={...q.home,zone:'house'};

}

/* ---- boundary ---- */
function boundPair110(){const q=q110('boundary');if(q.a&&q.b)return[act110ByUid(q.a),act110ByUid(q.b)];
  const used=act110UsedUids(),ok=e=>e&&e.v&&e.v.name!=='Willa Reed'&&act110HouseKey110(e);
  const prefer=[['Tobin Moss','Toma Fen'],['Toma Fen','Tobin Moss']];
  for(const [na,nb] of prefer){const a=act110Pick([na],used);if(!ok(a))continue;const u2=new Set(used);u2.add(act110Uid(a));const b=act110Pick([nb],u2);if(ok(b)&&act110HouseKey110(a)!==act110HouseKey110(b))return[a,b]}
  const V=(typeof villagers==='function'?villagers():[]).filter(o=>act110Eligible(o,used)&&ok(o));
  for(let i=0;i<V.length;i++){const a=V[i],ha=act110HouseKey110(a);if(!ha)continue;for(let j=i+1;j<V.length;j++){const b=V[j],hb=act110HouseKey110(b);if(hb&&hb!==ha)return[a,b]}}
  return[null,null]}
function boundOffer110(from){const q=q110('boundary');if(q.outcome)return;let a=act110ByUid(q.a),b=act110ByUid(q.b);if(!a||!b){[a,b]=boundPair110();if(!a||!b){toast('act110',talk110('quest.boundary.reply.impossible',{nameA:'One neighbour',nameB:'the other'}),3000);return}q.a=act110Uid(a);q.b=act110Uid(b)}
  const ctx={nameA:act110Name(a),nameB:act110Name(b),name:act110Name(from||a),keys:actKeys110('use')};
  act110Say(ctx.name,[talk110('quest.boundary.offer',ctx)],[{t:talk110('quest.lostAnimal.accept',{name:ctx.name}),fn:()=>boundAccept110()},{t:talk110('quest.lostAnimal.refuse',{name:ctx.name}),fn:()=>{}}])}
function boundAccept110(){const q=q110('boundary');const a=act110ByUid(q.a),b=act110ByUid(q.b);if(!a||!b)return;q.step='hearA';q.heardA=0;q.heardB=0;q.inspected=0;q.promptA=0;q.promptB=0;q.promptI=0;
  const ha=act110HomeOf(a),hb=act110HomeOf(b);if(ha)ACT110.sites['site.boundary.homeA']={...ha,zone:'house'};if(hb)ACT110.sites['site.boundary.homeB']={...hb,zone:'house'};
  if(ha&&hb)ACT110.sites['site.boundary']={x:(ha.x+hb.x)/2,z:(ha.z+hb.z)/2,y:((ha.y||17)+(hb.y||17))/2,zone:'town'};
  const ctx={nameA:act110Name(a),nameB:act110Name(b)};act110Start('quest.boundary','quest');act110Step('quest.boundary','offer');act110Note('journal.boundary.offer',ctx);act110Step('quest.boundary','hearA');
  toast('act110',talk110('quest.boundary.goHear',ctx),4200)}
function boundHearA110(){const q=q110('boundary'),a=act110ByUid(q.a),b=act110ByUid(q.b);const ctx={nameA:act110Name(a),nameB:act110Name(b)};act110Say(act110Name(a),[talk110('quest.boundary.hearA',ctx)],[{t:talk110('quest.boundary.talk',ctx),fn:()=>{q.heardA=1;q.step='hearB';act110Step('quest.boundary','hearB')}}])}
function boundHearB110(){const q=q110('boundary'),a=act110ByUid(q.a),b=act110ByUid(q.b);const ctx={nameA:act110Name(a),nameB:act110Name(b)};act110Say(act110Name(b),[talk110('quest.boundary.hearB',ctx)],[{t:talk110('quest.boundary.inspect',ctx),fn:()=>{q.heardB=1;q.step='inspect';act110Step('quest.boundary','inspect')}}])}
function boundInspect110(){const q=q110('boundary'),a=act110ByUid(q.a),b=act110ByUid(q.b);const ctx={nameA:act110Name(a),nameB:act110Name(b),keys:actKeys110('use')};q.inspected=1;q.step='choose';act110Step('quest.boundary','choose');act110Note('journal.boundary.inspect',ctx);
  act110Say('',[talk110('quest.boundary.inspect',ctx)],[
    {t:talk110('quest.boundary.choice.understand',ctx),fn:()=>boundResolve110('compromise')},
    {t:talk110('quest.boundary.choice.practical',ctx),fn:()=>boundResolve110('labour')},
    {t:talk110('quest.boundary.choice.pressure',ctx),fn:()=>boundPressure110()}])}
function boundPressure110(){const q=q110('boundary'),a=act110ByUid(q.a),b=act110ByUid(q.b);const ctx={nameA:act110Name(a),nameB:act110Name(b)};
  act110Say('',[talk110('quest.boundary.reply.pressure',ctx)],[
    {t:talk110('quest.boundary.pickA',ctx),fn:()=>boundResolve110('sideA')},
    {t:talk110('quest.boundary.pickB',ctx),fn:()=>boundResolve110('sideB')}])}
function boundResolve110(outcome){const q=q110('boundary');if(q.outcome||q.rewarded)return;const a=act110ByUid(q.a),b=act110ByUid(q.b);if(!a||!b){q110FailIfGone('boundary',[q.a,q.b],{nameA:'One neighbour',nameB:'the other'});return}
  const ctx={nameA:act110Name(a),nameB:act110Name(b)};q.choice=outcome==='compromise'?'understand':outcome==='labour'?'practical':'pressure';q.side=outcome==='sideA'?'a':outcome==='sideB'?'b':'';q.outcome=outcome;q.rewarded=1;q.step='resolve';
  act110Step('quest.boundary',outcome);act110End('quest.boundary',outcome);
  try{if(outcome==='labour'&&typeof inv!=='undefined'&&(inv.log||0)>0)takeItem('log',1)}catch(_){}
  try{if(typeof addFriend==='function'){if(outcome==='compromise'||outcome==='labour'){addFriend(a,4);addFriend(b,4)}else if(outcome==='sideA'){addFriend(a,6);addFriend(b,-4)}else{addFriend(b,6);addFriend(a,-4)}}}catch(_){}
  act110Note('journal.boundary.'+outcome,ctx);act110Say('',[talk110('quest.boundary.reply.'+outcome,ctx)])}
function boundTick110(){const q=ACT110.quests.boundary;if(!q||q.outcome||!q.a)return;
  if(q110FailIfGone('boundary',[q.a,q.b],{nameA:act110Name(act110ByUid(q.a)),nameB:act110Name(act110ByUid(q.b))}))return;
  const site=ACT110.sites['site.boundary'];if(site&&act110Near(site,6))act110SetPlace('town','site.boundary');
  if(q.step==='hearA'&&!q.heardA&&!q.promptA&&act110Near(act110ByUid(q.a),5)){q.promptA=1;boundHearA110()}
  if(q.step==='hearB'&&q.heardA&&!q.promptB&&act110Near(act110ByUid(q.b),5)){q.promptB=1;boundHearB110()}
  if(q.step==='inspect'&&!q.promptI&&site&&act110Near(site,4)){q.promptI=1;boundInspect110()}}

/* ---- pack ---- */
function packOwner110(){const q=q110('pack');if(q.owner)return act110ByUid(q.owner);const e=act110Pick(['Soren Moss','Ivo Reed','Bram Vale']);if(e){q.owner=act110Uid(e);return e}return null}
function packFind110(){const q=q110('pack');if(q.outcome)return;act110EnsureSites();if(!q.step){q.step='find';packOwner110();act110Start('quest.pack','quest');act110Step('quest.pack','find');act110Note('journal.pack.find',{name:act110Name(act110ByUid(q.owner),'someone')})}
  act110SetPlace('wild','site.pack');const owner=packOwner110(),name=act110Name(owner,'someone'),ctx={name,keys:actKeys110('use')};
  q.step='inspect';act110Step('quest.pack','inspect');
  const ch=[{t:talk110('quest.pack.choice.return',ctx),fn:()=>packReturn110()},{t:talk110('quest.pack.choice.keep',ctx),fn:()=>packKeep110()}];
  if(!q.investigated)ch.push({t:talk110('quest.pack.choice.investigate',ctx),fn:()=>packInvest110()});
  act110Say('',[talk110('quest.pack.find',ctx),talk110('quest.pack.inspect',ctx)],ch)}
function packInvest110(){const q=q110('pack');if(q.investigated||q.outcome)return;q.investigated=1;q.step='clue';const owner=packOwner110(),ctx={name:act110Name(owner,'someone')};act110Step('quest.pack','investigate');act110Note('journal.pack.clue',ctx);
  act110Say('',[talk110('quest.pack.reply.investigate',ctx),talk110('quest.pack.clue',ctx)])}
function packClue110(){const q=q110('pack');if(q.outcome)return;const owner=packOwner110(),ctx={name:act110Name(owner,'someone'),keys:actKeys110('use')};act110SetPlace('wild','site.pack.clue');
  act110Say('',[talk110('quest.pack.clue',ctx)],[{t:talk110('quest.pack.choice.return',ctx),fn:()=>packReturn110()},{t:talk110('quest.pack.choice.keep',ctx),fn:()=>packKeep110()}])}
function packReturn110(){const q=q110('pack');if(q.outcome||q.rewarded)return;const owner=packOwner110();if(!owner||!q110Alive(q.owner)){q.step='impossible';q.outcome='impossible';act110Step('quest.pack','impossible');act110End('quest.pack','impossible');act110Note('journal.pack.impossible',{name:act110Name(owner,'the owner')});act110Say('', [talk110('quest.pack.reply.impossible',{name:'The owner'})]);return}
  if(!act110Near(owner,4)){q.choice='return';q.step='returnToOwner';toast('act110','Return the pack to '+act110Name(owner)+'.',3400);return false;}
  q.choice='return';q.outcome='returned';q.rewarded=1;q.step='resolve';const name=act110Name(owner);act110Step('quest.pack','return');act110End('quest.pack','returned');
  try{if(typeof giveItem==='function'){giveItem('fiber',2,true);giveItem('bread',1,true)}}catch(_){}
  try{if(typeof addFriend==='function')addFriend(owner,6)}catch(_){}
  act110Note('journal.pack.returned',{name});act110Say(name,[talk110('quest.pack.reply.return',{name})])}
function packKeep110(){const q=q110('pack');if(q.outcome||q.rewarded)return;let witnessed=false,wids=[];try{const site=ACT110.sites['site.pack']||P;wids=(typeof hookWitnessIds102==='function'?hookWitnessIds102(site.x||P.x,site.z||P.z,[P]):[]);witnessed=wids&&wids.length>0}catch(_){try{const W=typeof witnessesAt==='function'?witnessesAt(P.x,P.z):[];witnessed=!!(W&&W.length)}catch(__){}}
  q.choice='keep';q.witnessed=witnessed?1:0;q.rewarded=1;q.step='resolve';q.outcome=witnessed?'keptWitnessed':'kept';
  try{if(typeof giveItem==='function'){giveItem('fiber',2,true);giveItem('pelt',1,true)}if(witnessed&&typeof markStolen==='function'){markStolen('fiber',2,'pack','someone');markStolen('pelt',1,'pack','someone')}}catch(_){}
  try{if(witnessed&&typeof addStandings==='function')addStandings({originals:-2,settlers:-1},'keeping a pack that was not yours',{witnessed:true,witnesses:wids})}catch(_){}
  act110Step('quest.pack','keep');act110End('quest.pack',q.outcome);act110Note(witnessed?'journal.pack.keptWitnessed':'journal.pack.kept',{name:act110Name(act110ByUid(q.owner),'someone')});
  act110Say('',[talk110(witnessed?'quest.pack.reply.keepWitness':'quest.pack.reply.keep',{name:act110Name(act110ByUid(q.owner),'someone')})])}
function packTick110(){const q=ACT110.quests.pack;act110EnsureSites();const site=ACT110.sites['site.pack'];if(site&&act110Near(site,7)&&(!q||!q.outcome)&&(!q||!q.step||q.step==='find'||q.step==='inspect')){if(!q||!q.step){/* offer on approach is via actions */}act110SetPlace('wild','site.pack')}
  if(q&&q.investigated&&!q.outcome){const clue=ACT110.sites['site.pack.clue'];if(clue&&act110Near(clue,5))act110SetPlace('wild','site.pack.clue')}}

/* ---- discoveries ---- */
function discIds110(){return['shortcut','camp','story']}
function discFound110(id){return !!(ACT110.disc&&ACT110.disc[id])}
function discInspect110(id){const full='disc.'+id;if(discFound110(id)){act110Say('', [talk110(full+'.payoff',{})]);return}
  act110Say('',[talk110(full+'.find',{}),talk110(full+'.inspect',{})],[{t:talk110(full+'.payoff',{}),fn:()=>discClaim110(id)}])}
function discClaim110(id){if(discFound110(id))return;ACT110.disc[id]=1;const full='disc.'+id;act110Start(full,'discovery');act110Fire('discover:found',{id:full});act110End(full,'found');
  if(id==='camp'){try{giveItem('berries',3,true);giveItem('fiber',1,true)}catch(_){}}
  if(id==='story'){if(!ACT110.home.display.includes('fedstone'))ACT110.home.display.push('fedstone')}
  if(id==='shortcut')ACT110.disc.shortcutRoute=1;
  act110Note('journal.'+full,{});act110Say('',[talk110(full+'.payoff',{})])}
function discTick110(){act110EnsureSites();for(const id of discIds110()){const p=ACT110.sites['disc.'+id];if(p&&act110Near(p,6))act110SetPlace('wild','disc.'+id)}}
function discBoost110(dt){
 if(!ACT110.disc.shortcutRoute||P.dead||P.flying||P.inWater||!P.onGround||IN.on||inMenu||paused||body106Recovering(P))return;
 const p=ACT110.sites['disc.shortcut'];if(!p||Math.hypot(P.x-p.x,P.z-p.z)>=14)return;
 const speed=Math.hypot(P.vx||0,P.vz||0),step=Math.min(.05,Math.max(0,dt||.016));
 if(speed>.5)moveBody(P,P.vx*.4*step,0,P.vz*.4*step,P.hw,P.h);
}
function discMarkPaint110(){act110CardStyle110();let el=document.getElementById('cut110');if(!ACT110.disc.shortcutRoute){if(el)el.remove();return}const p=ACT110.sites['disc.shortcut'];if(!p||typeof toScreen!=='function')return;const y=(p.y!=null?p.y:(typeof groundY==='function'?groundY(Math.floor(p.x),Math.floor(p.z)):17))+1.8;let s=null;try{if(typeof render==='function'&&typeof mVP!=='undefined'&&mVP)s=toScreen(p.x,y,p.z)}catch(_){}
  if(!el){el=document.createElement('div');el.id='cut110';el.innerHTML='<b></b><span>the cut</span>';document.body.appendChild(el)}
  if(!s){el.style.display='none';return}el.style.display='block';el.style.left=s[0]+'px';el.style.top=s[1]+'px'}

/* ---- stone toss ---- */
function tossRival110(){if(ACT110.toss.rival)return act110ByUid(ACT110.toss.rival);const e=act110Pick(['Toma Fen','Tobin Moss','Oren Clay'],new Set());if(e)ACT110.toss.rival=act110Uid(e);return e}
function tossSeed110(n){let h=((typeof SEED==='number'?SEED:1)^dayCount*17^n*131)^0x9e3779b9;h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}
function act110CloseToss(){const n=document.getElementById('toss110');if(n)n.remove();document.body.classList.remove('toss110');ACT110.toss.on=0;ACT110.toss.hold=0}
function tossStart110(mode){if(ACT110.toss.on||body106Recovering(P)||CB.grap||CB.choke)return;releaseHeldInput();CB.swing=null;const rival=mode==='match'?tossRival110():null;ACT110.toss.on=1;ACT110.toss.mode=mode||'practice';ACT110.toss.throws=0;ACT110.toss.score=0;ACT110.toss.charge=0;ACT110.toss.hold=0;ACT110.toss.rivalScore=rival?Math.round(90+tossSeed110(7)*70):0;ACT110.toss.msg=talk110('act.stoneToss.throw',{keys:actKeys110('toss')});
  act110Start('act.stoneToss','toss');act110Step('act.stoneToss',mode==='match'?'match':'practice');
  const box=document.createElement('div');box.id='toss110';box.innerHTML='<div class="toss110p"><h3>'+talk110('act.stoneToss.use',{})+'</h3><p id="toss110m"></p><i id="toss110b"></i><small id="toss110s"></small></div>';
  const st=document.getElementById('toss110css')||document.createElement('style');st.id='toss110css';st.textContent='body.toss110 #toss110{position:fixed;inset:auto 0 12% 0;display:flex;justify-content:center;pointer-events:none;z-index:40}#toss110 .toss110p{pointer-events:auto;min-width:220px;max-width:80vw;background:rgba(24,17,12,.88);color:#f3e6c8;padding:12px 16px;border-radius:10px;text-align:center}#toss110b{display:block;height:8px;background:#3a2a18;border-radius:4px;margin:8px 0;overflow:hidden}#toss110b::after{content:"";display:block;height:100%;width:0;background:#d8c690}';
  if(!st.parentNode)document.head.appendChild(st);document.body.classList.add('toss110');document.body.appendChild(box);tossPaint110();
  box.addEventListener('pointerdown',e=>{e.preventDefault();ACT110.toss.hold=1;ACT110.toss.charge=0});
  addEventListener('pointerup',tossMaybeRelease110);addEventListener('pointercancel',tossMaybeRelease110)}
function tossMaybeRelease110(){if(ACT110.toss.on&&ACT110.toss.hold)tossRelease110()}
/* codex: the mini-game owns its input; RT must not also wind up a world attack. */
HH.on('padTick:gate',function(){if(!ACT110.toss.on)return;
 const g=padGet(),T=ACT110.toss;if(!g)return false;const B=g.buttons.map(b=>b.pressed||b.value>.5),prev=T.padPrev||[];T.padPrev=B;PAD.prev=B.slice();inp.mx=inp.mz=0;
 if((B[1]&&!prev[1])||(B[9]&&!prev[9])){const pause=B[9];act110CloseToss();releaseHeldInput();PAD61.neutral=true;if(pause)openPause();}
 return false;
},{id:'codex-act110-toss-input',owner:'codex',order:-130});
function tossPaint110(){const m=document.getElementById('toss110m'),b=document.getElementById('toss110b'),s=document.getElementById('toss110s');if(!m)return;m.textContent=ACT110.toss.msg||'';if(b){b.style.background='#3a2a18';b.innerHTML='<u style="display:block;height:100%;width:'+(Math.min(1,ACT110.toss.charge)*100)+'%;background:#d8c690"></u>'}
  if(s)s.textContent=(ACT110.toss.score||0)+' · throw '+(Math.min(5,ACT110.toss.throws+1))+'/5'+(ACT110.toss.best?' · best '+ACT110.toss.best:'')}
function tossRelease110(){const T=ACT110.toss;if(!T.on||!T.hold||T.throws>=5){T.hold=0;return}T.hold=0;const power=Math.min(1,T.charge);T.charge=0;act110Fire('toss:throw',{power});
  const dist=Math.round((3+power*11+tossSeed110(T.throws+1)*2)*10)/10;const skips=Math.max(0,Math.round(dist/1.6-0.4));const score=Math.max(0,Math.round(skips*12+power*8));T.score+=score;T.throws++;T.msg=talk110('act.stoneToss.land',{n:skips,score});act110Fire('toss:land',{dist,score});tossPaint110();
  if(T.throws>=5)tossFinish110()}
function tossFinish110(){const T=ACT110.toss,score=T.score,prev=T.best,isBest=score>prev;if(isBest){T.best=score;act110Note('journal.stoneToss.best',{best:score})}
  T.last=score;let result=isBest?'best':null;const rival=T.mode==='match'?act110ByUid(T.rival):null,rname=act110Name(rival,''),rs=T.rivalScore;
  let line=isBest?talk110('act.stoneToss.best',{best:T.best,score}):'';
  if(rival){if(score>rs)result=isBest?'best':'win';else if(score<rs)result=isBest?'best':'lose';else result=isBest?'best':'tie';
    line=(result==='lose'?talk110('act.stoneToss.lose',{name:rname,n:rs,score}):result==='tie'?talk110('act.stoneToss.tie',{name:rname,score}):talk110('act.stoneToss.win',{name:rname,n:rs,score}))+(isBest?' '+talk110('act.stoneToss.best',{best:T.best,score}):'')}
  if(result)act110Fire('match:end',{kind:'toss',result,rival:rival?hookId102(rival):null});
  act110End('act.stoneToss',result||'finished');T.msg=line||('Score '+score);tossPaint110();
  setTimeout(()=>act110CloseToss(),1800)}
function tossTick110(dt){const T=ACT110.toss;if(!T.on)return;if(T.hold)T.charge=Math.min(1.15,T.charge+(dt||.016)*0.7);tossPaint110();
  try{if(PAD&&PAD.on&&typeof padGet==='function'){const g=padGet();const held=g&&((g.buttons[2]&&g.buttons[2].pressed)||(g.buttons[0]&&g.buttons[0].pressed)||(g.buttons[7]&&g.buttons[7].pressed));if(held&&!T.hold&&T.throws<5){T.hold=1;T.charge=0}if(!held&&T.hold)tossRelease110()}}catch(_){}}

/* ---- archery watch ---- */
function archRival110(){if(ACT110.arch.rival)return act110ByUid(ACT110.arch.rival);const prefer=['Arkaitz','Dara Wren'];if(!(typeof isCreative==='function'?isCreative():false))prefer.push('Diego');const e=act110Pick(prefer,new Set());if(e)ACT110.arch.rival=act110Uid(e);return e}
function archTick110(){let A;try{A=ARCH62}catch(_){return}if(!A)return;
  const W=ACT110.arch;if(A.on&&!W.watch){W.watch=1;W.holding=0;W.flew=0;W.started=1;W.baseBest=A.best||0;act110Start('act.archery','archery');act110Step('act.archery',W.match?'match':'practice')}
  if(!A.on){if(W.watch&&W.started&&A.done){/* finish handled below */}W.watch=0;W.holding=0;W.flew=0;W.started=0;return}
  if(A.holding&&!W.holding){W.holding=1;act110Fire('arch:draw',{});act110Step('act.archery','draw')}
  if(!A.holding&&W.holding&&!A.flight){/* cancelled */}
  if(!A.holding)W.holding=0;
  if(A.flight&&!W.flew){W.flew=1;const p=Math.min(1,A.charge||A.flight.base/100||.5);act110Fire('arch:release',{power:p});act110Step('act.archery','release')}
  if(!A.flight&&W.flew){W.flew=0;const last=A.hits&&A.hits[A.hits.length-1];const msg=A.message||'';let ring='miss',pts=0;
    if(/Bullseye/i.test(msg)){ring='gold';pts=100}else if(/Great/i.test(msg)){ring='red';pts=70}else if(/On target/i.test(msg)){ring='blue';pts=40}else if(/wide|miss/i.test(msg)){ring='miss';pts=0}
    else if(A.combo>=1){ring='red';pts=70}
    act110Fire('arch:hit',{ring,pts});}
  if(A.done&&W.started){W.started=0;const score=A.score||0,isBest=A.best>W.baseBest;const rival=W.match?archRival110():null;const rs=rival?Math.round(200+tossSeed110(99)*400):0;W.last=score;W.match=0;
    let result=isBest?'best':null,line='';
    if(rival){const name=act110Name(rival);if(score>rs)result=isBest?'best':'win';else if(score<rs)result=isBest?'best':'lose';else result=isBest?'best':'tie';
      line=talk110(result==='lose'?'act.archery.lose':result==='tie'?'act.archery.tie':'act.archery.win',{name,n:rs,score,best:A.best})}
    else if(isBest)line=talk110('act.archery.best',{best:A.best,score});
    if(result)act110Fire('match:end',{kind:'archery',result,rival:rival?hookId102(rival):null});
    act110End('act.archery',result||'finished');if(line){try{const end=A.node&&A.node.querySelector('.aend p');if(end)end.textContent=end.textContent+' · '+line;else toast('act110',line,3400)}catch(_){toast('act110',line,3400)}}}
}

/* ---- home display ---- */
function homeShelfLook110(){const items=ACT110.home.display||[];if(!items.length){act110Say('', [talk110('home.display.empty',{})]);return}
  const labels=items.map(id=>id==='fedstone'?'a carved fed stone':(ITEMS&&ITEMS[id]&&ITEMS[id].label)||id).join(', ');
  const canPlace=items.includes('fedstone')||items.length;act110Say('', [talk110('home.display.look',{item:labels})])}
function homeShelfPlace110(){if(typeof hasHome==='function'&&!hasHome()){act110Say('', [talk110('home.display.empty',{})]);return}if(!(ACT110.home.display||[]).includes('fedstone')&&ACT110.disc.story){ACT110.home.display.push('fedstone')}
  if(!(ACT110.home.display||[]).length){act110Say('', [talk110('home.display.empty',{})]);return}
  const item=ACT110.home.display[ACT110.home.display.length-1];const label=item==='fedstone'?'a carved fed stone':item;
  act110Fire('home:display',{item});act110Note('journal.home.display',{item:label});
  try{const lot=IN.sc&&IN.sc.lot;if(lot&&typeof homeStore68==='function'){const q=homeStore68(lot);q.keepsakes=q.keepsakes||[];if(!q.keepsakes.some(m=>m.text&&m.text.indexOf(label)>=0))q.keepsakes.push({day:dayCount,text:'Displayed '+label+' at '+lot.name+'.'})}}catch(_){}
  act110Say('', [talk110('home.display.place',{item:label}),talk110('home.display.look',{item:label})])}


/* ---- journal panel ---- */
function act110OpenNotes(){inMenu=true;try{paused=true;setHud(false)}catch(_){}
  act110CardOn110();
  const rows=(ACT110.journal||[]).slice().reverse().map(j=>'<p class="note">Day '+j.day+' · '+htmlText67(talk110(j.id,j.ctx||{}))+'</p>').join('')||'<p class="note">Nothing recorded yet.</p>';
  showScreen('<div class="panel" style="max-height:min(calc(100dvh - 112px),34rem);display:flex;flex-direction:column;overflow:hidden"><h2>'+htmlText67(talk110('act110.notes',{}))+'</h2><div style="overflow:auto;min-height:0;flex:1">'+rows+'</div><button class="btn pri" style="flex-shrink:0" data-a="close">Close</button></div>');
  scr.onclick=e=>{if(e.target.closest('[data-a="close"],button')){act110CardOff110();hideScreen();inMenu=false;try{paused=false;if(typeof setHud==='function')setHud(true)}catch(_){}}}}

/* ---- actions and scenes ---- */
HH.on('actionsFor:filter',function(a){try{
  if(!a||typeof P==='undefined'||P.dead||(typeof bmOn!=='undefined'&&bmOn))return a;
  const push=(id,fn,ic)=>{a.push({n:talk110(id,typeof fn==='object'?fn:{}),ic:ic||'',fn:typeof fn==='function'?fn:fn.fn,id105:id})};
  const e=typeof tgtEnt!=='undefined'?tgtEnt:null;
  if(e&&e.v&&act110Eligible(e,new Set())){
    const qL=ACT110.quests.lostAnimal,qB=ACT110.quests.boundary,qP=ACT110.quests.pack;
    if((!qL||!qL.outcome)&&(!qL||!qL.step)){const own=lostOwnerPick110();if(own&&act110Uid(e)===act110Uid(own))push('quest.lostAnimal.talk',()=>lostOffer110(e))}
    if(qL&&qL.step==='lead'&&!qL.outcome&&act110Uid(e)===qL.owner)push('quest.lostAnimal.home',()=>lostReturn110());
    if(qL&&(qL.step==='failed')&&!qL.rewarded&&act110Uid(e)===qL.owner){push('quest.lostAnimal.failed',()=>{qL.rewarded=1;act110Say(act110Name(e),[talk110('quest.lostAnimal.failed',{name:act110Name(e)})])})}
    if((!qB||!qB.outcome)&&e.v.name!=='Willa Reed'){const pair=boundPair110();if(!qB||!qB.a||act110Uid(e)===qB.a||act110Uid(e)===qB.b||(pair[0]&&(act110Uid(e)===act110Uid(pair[0])||act110Uid(e)===act110Uid(pair[1]))))push('quest.boundary.talk',()=>boundOffer110(e))}
    if(qP&&qP.step&&!qP.outcome&&qP.choice!=='keep'&&act110Uid(e)===qP.owner)push('quest.pack.choice.return',()=>packReturn110());
    if(!ACT110.toss.rival||act110Uid(e)===ACT110.toss.rival){const r=tossRival110();if(r&&act110Uid(e)===act110Uid(r))push('act.stoneToss.challenge',()=>{act110Say(act110Name(r),[talk110('act.stoneToss.rivalAsk',{name:act110Name(r)})],[{t:talk110('act.stoneToss.rivalReply',{name:act110Name(r)}),fn:()=>tossStart110('match')}])})}
    const ar=archRival110();if(ar&&act110Uid(e)===act110Uid(ar)&&typeof openArchery62==='function')push('act.archery.challenge',()=>{ACT110.arch.match=1;act110Say(act110Name(ar),[talk110('act.archery.rivalAsk',{name:act110Name(ar)})],[{t:talk110('act.archery.rivalReply',{name:act110Name(ar)}),fn:()=>openArchery62()}])})}
  if(ACT110.goat&&!ACT110.goat.dead&&act110Near(ACT110.goat,3)){const q=ACT110.quests.lostAnimal;if(q&&(q.step==='found'||q.step==='calm'))push('quest.lostAnimal.calm',()=>lostCalm110())}
  act110EnsureSites();
  const packSite=ACT110.sites['site.pack'],qP=ACT110.quests.pack;
  if(packSite&&act110Near(packSite,5)&&(!qP||!qP.outcome)&&(!qP||qP.step!=='clue'||qP.investigated)){if(!qP||!qP.step||qP.step==='find'||qP.step==='inspect')push('quest.pack.find',()=>packFind110())}
  const clue=ACT110.sites['site.pack.clue'];if(qP&&qP.investigated&&!qP.outcome&&clue&&act110Near(clue,5))push('quest.pack.clue',()=>packClue110());
  const fence=ACT110.sites['site.boundary'],qB=ACT110.quests.boundary;if(qB&&qB.step==='inspect'&&fence&&act110Near(fence,4))push('quest.boundary.inspect',()=>boundInspect110());
  for(const id of discIds110()){const p=ACT110.sites['disc.'+id];if(p&&act110Near(p,5)){push('disc.'+id+'.find',()=>discInspect110(id));if(!a.name&&typeof mmPlaceName111==='function')a.name=mmPlaceName111('disc.'+id)}}
  /* replace the 4-second skip-stones act with the scored toss */
  for(let i=a.length-1;i>=0;i--){if(a[i]&&(a[i].n==='Skip stones'||a[i].id105==='act.stoneToss.use')){a[i]={n:talk110('act.stoneToss.use',{keys:actKeys110('toss')}),ic:a[i].ic||'',id105:'act.stoneToss.use',fn:()=>{const r=tossRival110();act110Say('', [talk110('act.stoneToss.use',{})],[{t:talk110('act.stoneToss.practice',{}),fn:()=>tossStart110('practice')}].concat(r?[{t:talk110('act.stoneToss.challenge',{name:act110Name(r)}),fn:()=>tossStart110('match')}]:[]))}}}}
  if((ACT110.journal||[]).length)push('act110.notes',()=>act110OpenNotes());
}catch(err){try{logErr&&logErr(err&&err.message,'act110:acts')}catch(_){}}return a},{id:'sol-act110-acts',owner:'sol',order:110});

HH.on('sceneOf:filter',function(sc){try{if(sc&&sc.kind==='home'&&sc.lot&&sc.lot.player){sc.acts=sc.acts||[];if(!sc.acts.some(a=>a.act110)){sc.acts.push({x:4.6,z:2.4,label:talk110('home.display.use',{}),fn:()=>homeShelfLook110(),act110:1});sc.acts.push({x:4.9,z:2.6,label:talk110('home.display.place',{}),fn:()=>homeShelfPlace110(),act110:1})}}}catch(_){}return sc},{id:'sol-act110-scene',owner:'sol',order:110});

HH.on('openPause:filter',function(__hhResult){try{if(!running||!inMenu)return __hhResult;const panel=scr.querySelector('.panel');if(!panel||panel.querySelector('#act110notes'))return __hhResult;const b=document.createElement('button');b.id='act110notes';b.className='btn';b.textContent=talk110('act110.notes',{});b.onclick=e=>{e.stopPropagation();act110OpenNotes()};panel.appendChild(b)}catch(_){}return __hhResult},{id:'sol-act110-pause',owner:'sol',order:110});

HH.on('tick:after',function(dt){try{if(!running)return;act110CheckGen();if(document.body.classList.contains('act110card')){const s=document.getElementById('screen');if(!s||s.classList.contains('hidden'))act110CardOff110()}discMarkPaint110();const fairOn=typeof ARCH62!=='undefined'&&ARCH62&&ARCH62.on;if(inMenu&&!ACT110.toss.on&&!fairOn)return;if(!(inMenu&&!ACT110.toss.on)){lostTick110();boundTick110();packTick110();discTick110();discBoost110(dt||.016);tossTick110(dt||.016)}archTick110()}catch(err){try{logErr&&logErr(err&&err.message,'act110:tick')}catch(_){}}},{id:'sol-act110-tick',owner:'sol',order:110});
/* v110 sol: Fair sets paused and inMenu, so tick() (and tick:after) never run while the range is open; padTick still runs every frame. */
HH.on('padTick:after',function(){try{if(typeof ARCH62!=='undefined'&&ARCH62&&ARCH62.on)archTick110()}catch(err){try{logErr&&logErr(err&&err.message,'act110:archTick')}catch(_){}}},{id:'sol-act110-arch-pad',owner:'sol',order:110});

try{if(typeof QA102!=='undefined'&&QA102)window.ACT110={ACT110,talk110,talk:talk110,lostOffer110,lostAccept110,lostCalm110,lostReturn110,lostSpawn110,boundOffer110,boundAccept110,boundHearA110,boundHearB110,boundInspect110,boundPressure110,boundResolve110,packFind110,packKeep110,packReturn110,packInvest110,tossStart110,tossRelease110,act110CloseToss,discInspect110,discClaim110,discBoost110,discMarkPaint110,homeShelfLook110,homeShelfPlace110,act110OpenNotes,act110Reset,act110EnsureSites,act110Pick,act110Uid,act110ByUid,act110Name,act110HomeOf,act110HouseKey110,act110IsHerder110,lostOwnerPick110,boundPair110,act110Say,archRival110,tossRival110}}catch(_){}
/* ===== [ACTIVITIES v110] END · sol ===== */
/* ===== [MINIMAP v111] BEGIN · corner chart minimap and the place-name table · sol ===== */
/* A hand-inked island chart in the bottom-left corner. The terrain is drawn ONCE per world to an offscreen canvas
   (rebuilt only after the world changes); each frame only the rotated copy, the arrow, N and nearby icons are drawn.
   Place names come from PLACES111: the Originals' Keilan name: an attested KEILAN72/WORDS108 word, or Sol's final
   compound of attested words (24 Nov 2026, Jessie gave Sol final say; see map/KEILAN-PLACE-NAMES.md), else the game's English name. The player's names live in the optional save field placeNames111 {placeId: name}.
   Hooks only (HH.on); no wrappers. Hidden in menus, cinematics, interiors, build mode and on touch (placement PROPOSED for A). */
const PLACES111=[
 /* id, keilan, english, kind, renameable, position source */
 ['island','Esmaru','Valle de la Ceniza','region',false,null],
 ['sea','Vena','the sea','sea',false,null],
 ['woods','Olvun','the woods','region',true,null],
 ['vale','Olsamel','Valle de la Ceniza','region',true,'vale'],/* Olsamel (ol.SA.mel), KEILAN72 'pale smoke; the smoke from a hearth no one keeps'. Sol, final, per Jessie 24 Nov (alternative considered: Suunthaal, 'wildfire land'). Renameable. */
 ['house.hearth','Keilatamo','The Hearth House','house',true,'vs:0'],
 ['house.potter','Kumotamo','The Potter\u2019s House','house',true,'vs:1'],
 ['house.reed','Mirehuntamo','The Reed House','house',true,'vs:2'],
 ['house.weaver','Veeltamo','The Weaver\u2019s House','house',true,'vs:3'],
 ['house.shuttered','Tulmetamo','The Shuttered House','house',true,'vs:4'],
 ['house.empty','Tamensu','The Empty House','house',true,'vs:5'],
 ['hearthstone','Keilatesen','Hearthstone','civic',true,'hall'],
 ['well','Elasa','Village Well','civic',true,'prop:well'],
 ['graves','Himal','The burial ground','graves',false,'prop:graveyard'],
 ['oldtree','Tamakosu','The Old Tree','sacred',false,'sacred'],
 ['kesmun.hearth','Kesmun','Hearth House grove','kesmun',false,'k:house0'],
 ['kesmun.potter','Kesmun','Potter\u2019s House grove','kesmun',false,'k:house1'],
 ['kesmun.reed','Kesmun','Reed House grove','kesmun',false,'k:house2'],
 ['kesmun.weaver','Kesmun','Weaver\u2019s House grove','kesmun',false,'k:house3'],
 ['landing','Kastilasa','The landing','landing',true,'dock'],
 ['ferrylanding','Venave','The old ferry landing','landing',true,'lore:rope'],
 ['waystone','Tolmitesen','Waystone','road',true,'prop:waystone'],
 ['isolation','Koslatamo','Isolation-house account','pale',false,'saga:isolation'],
 ['provision','Lakesa','The old provision stop','site',true,'lore:quarantine'],
 ['song','Ulmelaume','The missing song','lore',true,'lore:song'],
 ['site.lostAnimal','Keremisa','Lost animal','quest',true,'act:site.lostAnimal'],
 ['site.pack','Toletansa','Abandoned pack','quest',true,'act:site.pack'],
 ['disc.shortcut','Tolmi','The shortcut','discovery',true,'act:disc.shortcut'],
 ['disc.camp','Tamasuun','The old camp','discovery',true,'act:disc.camp'],
 ['disc.story','Vastatesen','The kept stones','discovery',false,'act:disc.story']
].map(([id,k,en,kind,rename,src])=>({id,k,en,kind,rename,src}));
const PLACE_BY111=Object.fromEntries(PLACES111.map(p=>[p.id,p]));
const MM111={names:{},el:null,cv:null,cx:null,terr:null,terrKey:'',terrVer:-1,terrT:0,pos:{},posT:-1e9,last:0,shown:false,yield:false,yieldT:0,hold:new Set(),here:'',hereT:0,size:[0,0]};
function mmPlaceName111(id){const p=PLACE_BY111[id];if(!p)return '';const n=MM111.names[id];return n||p.k||p.en}
function mmPos111(src){try{
  if(!src)return null;const [a,b]=src.split(':');
  if(a==='vs'){const s=VALE63.structures[+b];return s&&!s.removed?{x:s.x+4.5,z:s.z+4.5}:null}
  if(a==='vale'){const v=typeof LAND80!=='undefined'&&LAND80&&LAND80.vale;if(v)return{x:v.x,z:v.z,r:v.r};const s=ACT110.sites&&ACT110.sites.vale;return s?{x:s.x,z:s.z,r:44}:null}
  if(a==='hall')return town.hall?{x:town.hall.cx,z:town.hall.cz}:null;
  if(a==='prop'){const p=props.find(q=>q.tid===b);return p?{x:p.cx,z:p.cz}:null}
  if(a==='sacred')return ISL81.sacred?{x:ISL81.sacred.x,z:ISL81.sacred.z}:null;
  if(a==='k'){const L=typeof LAND80!=='undefined'&&LAND80&&LAND80.kesmun&&LAND80.kesmun[b];if(!L||!L.length)return null;let x=0,z=0;for(const key of L){const q=String(key).split(',');x+=+q[0];z+=+q[1]}return{x:x/L.length+.5,z:z/L.length+.5}}
  if(a==='dock'){const d=typeof dock72==='function'?dock72():null;return d?{x:d.x+.5,z:d.z+.5}:null}
  if(a==='lore'){const s=(typeof LORE63!=='undefined'&&LORE63.sites||[]).find(q=>q.id===b);return s?{x:s.x+.5,z:s.z+.5}:null}
  if(a==='saga'){const s=(typeof SAGA69!=='undefined'&&SAGA69.sites||[]).find(q=>q.id===b);return s?{x:s.x+.5,z:s.z+.5}:null}
  if(a==='act'){const s=ACT110.sites&&ACT110.sites[src.slice(4)];return s&&isFinite(s.x)?{x:s.x,z:s.z}:null}
 }catch(_){}return null}
function mmRefreshPos111(){MM111.pos={};for(const p of PLACES111){const q=mmPos111(p.src);if(q)MM111.pos[p.id]=q}MM111.posT=performance.now()}
/* ---- the terrain chart: drawn once per world ---- */
/* 119.8 claudeA: the corner chart reads the shared painted atlas (map8Terrain in the CLAUDEA PASS block): true colours, tracks and streets. The old one-tint chart was removed. */
function mmBuildTerrain111(){const cv=map8Terrain();const out=MM111.terr||document.createElement('canvas');out.width=SX*2;out.height=SZ*2;out.getContext('2d').drawImage(cv,0,0,SX*2,SZ*2);MM111.terr=out;MM111.terrKey=SEED+':'+SX;MM111.terrVer=typeof worldVer!=='undefined'?worldVer:0;MM111.terrT=performance.now()}
function mmEls111(){if(MM111.el)return MM111.el;
  const el=document.createElement('div');el.id='mm111';el.className='hidden';el.setAttribute('aria-hidden','true');
  el.innerHTML='<canvas></canvas><div class="mm111here"></div>';document.body.appendChild(el);
  MM111.el=el;MM111.cv=el.querySelector('canvas');MM111.cx=MM111.cv.getContext('2d');return el}
function mmShow111(){
  if(!running||inMenu||paused||bmOn||P.dead||S.minimap111===false||MM111.hold.size)return false;
  if(typeof IN!=='undefined'&&IN.on)return false;
  if(typeof CINE84!=='undefined'&&CINE84.on)return false;if(typeof CINE69!=='undefined'&&CINE69.scene)return false;
  if(typeof CAS!=='undefined'&&CAS.on)return false;if(typeof DEMO94!=='undefined'&&DEMO94.on)return false;
  if(typeof OPEN105!=='undefined'&&OPEN105.cover)return false;if(typeof SURV63!=='undefined'&&SURV63.pending)return false;
  try{if(input106()==='touch')return false}catch(_){}
  return true}
const MM_YIELD111=['speech76','padCheck','dlg','wbBar','capture64','bodycarry63','street64','lawAct','storyNav69','cap110','toast','infection63','tvOpts','terrainPanel','bHorse','joy','qg837','obj837'];
function mmYieldCheck111(){const el=MM111.el;if(!el)return false;const a=el.getBoundingClientRect();if(!a.width)return false;
  const hit=n=>{if(!n||n===el)return false;const r=n.getBoundingClientRect();if(r.width<2||r.height<2)return false;const cs=getComputedStyle(n);if(cs.visibility==='hidden'||+cs.opacity<.05)return false;return !(r.right<=a.left||r.left>=a.right||r.bottom<=a.top||r.top>=a.bottom)};
  for(const id of MM_YIELD111)if(hit(document.getElementById(id)))return true;
  for(const n of document.querySelectorAll('.sub78,.sceneChoices69'))if(hit(n))return true;return false}
function mmHereName111(){const pos=MM111.pos;let best=null,bd=1e9;
  for(const p of PLACES111){const q=pos[p.id];if(!q||p.kind==='region')continue;const r=p.kind==='house'?7:p.kind==='kesmun'?9:p.kind==='landing'?9:6,d=Math.hypot(q.x-P.x,q.z-P.z);if(d<r&&d<bd){bd=d;best=p.id}}
  if(best)return mmPlaceName111(best);
  const v=pos.vale;if(v&&Math.hypot(v.x-P.x,v.z-P.z)<(v.r||44))return mmPlaceName111('vale');
  const h=terrainHeights[Math.max(0,Math.min(SX-1,Math.floor(P.x)))+Math.max(0,Math.min(SZ-1,Math.floor(P.z)))*SX];
  return mmPlaceName111(h<SEA?'sea':'woods')}
function mmIcon111(g,kind,x,y,s){g.save();g.translate(x,y);g.lineWidth=1.2*s;g.strokeStyle='#3a2a14';
  const dot=(f,r)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,r*s,0,6.283);g.fill();g.stroke()};
  if(kind==='kesmun'){dot('#5f7f45',4.2);g.fillStyle='#efe2bf';g.beginPath();g.moveTo(0,-2.6*s);g.lineTo(2.2*s,1.8*s);g.lineTo(-2.2*s,1.8*s);g.fill()}
  else if(kind==='quest'){dot('#c8662e',4)}
  else if(kind==='discovery'){dot('#3f8f98',3.6)}
  else if(kind==='landing'){dot('#2f6f9a',3.8)}
  else if(kind==='graves'){g.beginPath();g.moveTo(0,-4*s);g.lineTo(0,4*s);g.moveTo(-2.4*s,-1.4*s);g.lineTo(2.4*s,-1.4*s);g.lineWidth=1.8*s;g.stroke()}
  else if(kind==='sacred'){dot('#c9a24a',3.8)}
  else if(kind==='civic'){g.fillStyle='#b8572e';g.beginPath();g.moveTo(0,-4*s);g.lineTo(3.4*s,3*s);g.lineTo(-3.4*s,3*s);g.closePath();g.fill();g.stroke()}
  else if(kind==='pale'){dot('#e8e6df',3.4)}
  else if(kind==='lore'||kind==='site'||kind==='road'){dot('#9a7a50',2.8)}
  g.restore()}
function mmDraw111(){
  const el=mmEls111(),show=mmShow111();
  if(show!==MM111.shown){MM111.shown=show;el.classList.toggle('hidden',!show)}
  if(!show)return;const now=performance.now();
  if(now-MM111.yieldT>400){MM111.yieldT=now;const y=mmYieldCheck111();if(y!==MM111.yield){MM111.yield=y;el.classList.toggle('yield',y)}}
  if(now-MM111.last<33)return;MM111.last=now;
  if(!MM111.terr||MM111.terrKey!==SEED+':'+SX||(typeof worldVer!=='undefined'&&worldVer!==MM111.terrVer&&now-MM111.terrT>15000))mmBuildTerrain111();
  if(now-MM111.posT>3000)mmRefreshPos111();
  const cv=MM111.cv,g=MM111.cx,dpr=Math.min(2,window.devicePixelRatio||1),W=el.clientWidth,Hh=el.clientHeight-16;if(W<20||Hh<20)return;
  if(MM111.size[0]!==W||MM111.size[1]!==Hh){MM111.size=[W,Hh];cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);cv.style.width=W+'px';cv.style.height=Hh+'px'}
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,Hh);
  const k=W/90,cx=W/2,cy=Hh*.56,head=-P.yaw,ca=Math.cos(-head),sa=Math.sin(-head);
  /* sea wash outside the 256 m world, then the chart rotated about the player so facing is up */
  g.fillStyle='#a9d6c9';g.fillRect(0,0,W,Hh);
  g.save();g.translate(cx,cy);g.rotate(-head);g.scale(k,k);g.translate(-P.x,-P.z);g.imageSmoothingEnabled=true;g.drawImage(MM111.terr,0,0,SX,SZ);g.restore();
  const toS=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[cx+(dx*ca-dz*sa)*k,cy+(dx*sa+dz*ca)*k]};
  const inV=(p,m)=>p[0]>-m&&p[0]<W+m&&p[1]>-m&&p[1]<Hh+m;
  /* places */
  for(const p of PLACES111){const q=MM111.pos[p.id];if(!q||p.kind==='house'||p.kind==='region')continue;const s=toS(q.x,q.z);if(inV(s,6))mmIcon111(g,p.kind,s[0],s[1],1)}
  /* people nearby: Originals rust, everyone else ink; only those within the view, so 500 residents cost one distance test each */
  const R2=(Math.hypot(W,Hh)/k/2+2)**2;
  for(const e of ents){if(!e||e.dead||e.type!=='villager')continue;const dx=e.x-P.x,dz=e.z-P.z;if(dx*dx+dz*dz>R2)continue;const s=toS(e.x,e.z);
    g.fillStyle=e.v&&e.v.native63?'#9b3d24':'#2f4a5e';g.beginPath();g.arc(s[0],s[1],2.1,0,6.283);g.fill()}
  /* the quest guide's lead (the same target as the compass), pinned to the edge when out of view */
  try{const t=typeof guideTarget837==='function'?guideTarget837():null;if(t){let s=toS(t.x,t.z);const m=9;s=[Math.max(m,Math.min(W-m,s[0])),Math.max(m,Math.min(Hh-m,s[1]))];
    g.save();g.translate(s[0],s[1]);g.rotate(Math.PI/4);g.fillStyle='#e0b44a';g.strokeStyle='#3a2a14';g.lineWidth=1.4;g.fillRect(-4,-4,8,8);g.strokeRect(-4,-4,8,8);g.restore()}}catch(_){}
  /* player arrow */
  g.save();g.translate(cx,cy);g.fillStyle='#f4e3b0';g.strokeStyle='#3a2a14';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-8);g.lineTo(5.5,6);g.lineTo(0,3);g.lineTo(-5.5,6);g.closePath();g.fill();g.stroke();g.restore();
  /* N on the rim: north is -z */
  {const dx=sa,dy=-ca,ex0=11,ey0=11;/* world north (0,-1) after the rotation; ray from the arrow to the rim */
   const tx=dx>1e-6?(W-ex0-cx)/dx:dx<-1e-6?(ex0-cx)/dx:1e9,ty=dy>1e-6?(Hh-ey0-cy)/dy:dy<-1e-6?(ey0-cy)/dy:1e9,t=Math.min(tx,ty);
   const px=cx+dx*t,py=cy+dy*t;g.fillStyle='#3a2a14';g.beginPath();g.arc(px,py,8,0,6.283);g.fill();g.fillStyle='#f4e3b0';g.font='700 11px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('N',px,py+.5)}
  if(now-MM111.hereT>500){MM111.hereT=now;const n=mmHereName111();if(n!==MM111.here){MM111.here=n;el.querySelector('.mm111here').textContent=n}}
}
/* ---- public API: names and renames (rename gate = PROPOSED, see the Sol handoff) ---- */
HH.minimap111={
  places:()=>PLACES111.map(p=>({id:p.id,keilan:p.k,english:p.en,kind:p.kind,renameable:p.rename,name:mmPlaceName111(p.id),pos:MM111.pos[p.id]||mmPos111(p.src)})),
  name:id=>mmPlaceName111(id),
  canRename:id=>!!(PLACE_BY111[id]&&PLACE_BY111[id].rename),
  rename(id,name){const p=PLACE_BY111[id];if(!p||!p.rename)return{ok:false,reason:p?'kept':'unknown'};const n=String(name==null?'':name).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,32);
    const prev=mmPlaceName111(id);if(!n||n===p.k||n===p.en)delete MM111.names[id];else MM111.names[id]=n;MM111.here='';try{HH.run('place:rename',{id,name:mmPlaceName111(id),prev,keilan:p.k})}catch(_){}return{ok:true,name:mmPlaceName111(id)}},
  reset(id){if(id)delete MM111.names[id];else MM111.names={};MM111.here='';return true},
  hold(reason,on){if(on)MM111.hold.add(String(reason));else MM111.hold.delete(String(reason));return MM111.hold.size},
  refresh(){MM111.terr=null;MM111.posT=-1e9;return true}
};
/* menus and pause can stop the render loop, so a light timer also takes the map down (never draws) */
setInterval(function(){try{if(MM111.el&&MM111.shown&&!mmShow111()){MM111.shown=false;MM111.el.classList.add('hidden')}}catch(_){}},200);
HH.on('render:after',function(){try{mmDraw111()}catch(err){try{logErr&&logErr(err&&err.message,'mm111')}catch(_){}}},{id:'sol-minimap111-draw',owner:'sol'});
HH.on('startGame:before',function(){MM111.names={};MM111.terr=null;MM111.terrKey='';MM111.pos={};MM111.posT=-1e9;MM111.here='';MM111.hold.clear();if(MM111.el){MM111.el.classList.add('hidden');MM111.shown=false}},{id:'sol-minimap111-reset',owner:'sol'});
HH.on('extSave:filter',function(d){try{if(d&&Object.keys(MM111.names).length)d.placeNames111=Object.assign({},MM111.names)}catch(_){}return d},{id:'sol-minimap111-save',owner:'sol'});
HH.on('extLoad:filter',function(r,d){try{MM111.names={};const s=d&&d.placeNames111;if(s&&typeof s==='object')for(const k in s)if(PLACE_BY111[k]&&PLACE_BY111[k].rename&&typeof s[k]==='string'&&s[k].trim())MM111.names[k]=s[k].trim().slice(0,32);MM111.terr=null;MM111.posT=-1e9}catch(_){}return r},{id:'sol-minimap111-load',owner:'sol'});
HH.on('settingsScreen:after',function(){try{if(typeof scr==='undefined'||!scr||scr.querySelector('[data-t=minimap111]'))return;if(S.minimap111===undefined)S.minimap111=true;
  const rows=[...scr.querySelectorAll('.row')],at=rows.find(x=>/Live menu world|Cinematic moments/.test(x.textContent))||rows[rows.length-1];
  if(at)at.insertAdjacentHTML('afterend',`<div class="row"><label>Corner map<small>An inked chart of the island around you, with the places' Keilan names.</small></label><button class="tog${S.minimap111!==false?' on':''}" data-t="minimap111" aria-label="toggle"></button></div>`)}catch(_){}},{id:'sol-minimap111-setting',owner:'sol'});
{const st=document.createElement('style');st.textContent=`
#mm111{position:fixed;z-index:4;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));width:200px;height:166px;box-sizing:border-box;border:2px solid #4a3420;border-radius:16px;overflow:hidden;pointer-events:none;
 background:#efe2bf;box-shadow:0 0 0 2px #efe2bfcc,0 0 0 3.5px #4a342099,0 4px 14px #0006;transition:opacity .25s}
#mm111 canvas{display:block;border-bottom:1.5px solid #4a3420}
#mm111 .mm111here{height:16px;line-height:15px;text-align:center;font:italic 600 11.5px/15px Georgia,"Iowan Old Style",Palatino,serif;color:#3a2a14;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px;
 background:linear-gradient(#f3e8c9,#e6d6ad)}
#mm111.hidden{display:none}#mm111.yield{opacity:0}
@media (max-height:500px){#mm111{left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));width:150px;height:124px;border-radius:13px}#mm111 .mm111here{font-size:10.5px}}
`;document.head.appendChild(st)}
/* ===== [MINIMAP v111] END · sol ===== */

/* ===== [ANIM v111] BEGIN · animation/state IDs, lifecycle, blending, contact events · sol =====
   M0 contract (docs/SOL-v111-ANIMATION.md). One registry of named acting/locomotion/combat states. Acting states are layered
   upper-body poses applied on poseBones:pose, so legs, gait, feet and ground support stay with the existing rig, traversal and
   terrain samplers (no Y offsets, no sliding feet). Locomotion and combat ids name the EXISTING implementations; they are listed
   so A and B can bind to one id table. Events (PROPOSED names, plain HH.run): anim:start, anim:end, anim:cancel, anim:contact.
   No wrapper chains; HH.on only. Cost is measured into ANIM111.cost. */
const ANIM111={act:new Map(),gen:-1,seq:0,cost:{frames:0,ms:0,poses:0}};
/* pose targets: la/ra upper-arm forward raise, lf/rf forearm bend, lz/rz arm across the body (non-fight convention of bodyLife834);
   head H1[0] (negative = down), H1[1] yaw, H1[2] roll; torso T1[0] (negative = lean forward). k = blend weight 0..1, u = state time (s). */
const ANIM111_DEFS={
  /* ---- conversation ---- */
  'act.listen':{cat:'conversation',in:.35,out:.45,loop:true,equip:'any; weapon stays where it is',life:null,pose:(A,k,u,s)=>{A.H1[2]+=.08*k;A.H1[0]+=(-.04-Math.max(0,Math.sin(u*2.4+s))*.07)*k;A.T1[0]-=.03*k}},
  'act.refuse':{cat:'conversation',in:.25,out:.5,dur:2.2,equip:'holstered',life:'anger',pose:(A,k,u)=>{const q=Math.min(1,u/.4);bl(A,k*q,{ra:.55,rf:.35,rz:.25});A.H1[1]+=Math.sin(u*9)*.18*k*Math.max(0,1-u/1.4);A.T1[0]+=.05*k}},
  'act.argue':{cat:'conversation',in:.25,out:.5,loop:true,equip:'holstered',life:'anger',pose:(A,k,u,s)=>{const b=Math.pow(Math.max(0,Math.sin(u*3.4+s)),2);bl(A,k,{ra:.5+b*.55,rf:.7-b*.4,rz:-.1,la:.3,lf:.9,lz:.15});A.T1[0]-=.06*k;A.H1[0]+=.05*k}},
  'act.shrug':{cat:'conversation',in:.2,out:.4,dur:1.8,equip:'any',life:null,pose:(A,k,u)=>{const p=Math.sin(Math.min(1,u/1.2)*Math.PI);bl(A,k,{la:.25,lf:1.35,lz:-.35,ra:.25,rf:1.35,rz:.35});A.H1[2]+=.12*p*k;A.T1[0]+=.03*k}},
  /* ---- searching ---- */
  'act.wait.lookout':{cat:'searching',in:.6,out:.6,loop:true,equip:'any',life:null,pose:(A,k,u,s)=>{bl(A,k,{la:.12,lf:.85,lz:.5,ra:.12,rf:.85,rz:-.5});A.H1[1]+=Math.sin(u*.45+s)*.45*k;A.H1[0]+=.06*k}},
  'act.search.look':{cat:'searching',in:.4,out:.5,loop:true,equip:'holstered',life:'fear',walk:true,pose:(A,k,u,s)=>{const sh=.5+.5*Math.sin(u*.7+s);bl(A,k*sh,{ra:2.1,rf:1.9,rz:-.35});A.H1[1]+=Math.sin(u*1.1+s)*.6*k;A.H1[0]+=.1*k}},
  'act.search.checkPlace':{cat:'searching',in:.4,out:.5,dur:4.2,equip:'holstered',life:'fear',contact:{at:.9,kind:'knock'},pose:(A,k,u)=>{const kn=u>.6&&u<1.6?Math.max(0,Math.sin((u-.6)*9.5)):0;bl(A,k,{ra:1.25+kn*.25,rf:1.3-kn*.6,rz:-.15,la:.2,lf:.5});A.T1[0]-=.16*k;A.H1[1]+=Math.sin(u*1.3)*.5*k*Math.min(1,Math.max(0,u-1.6))}},
  'act.search.ask':{cat:'searching',in:.3,out:.5,dur:3.6,equip:'holstered',life:'fear',pose:(A,k,u)=>{const b=Math.max(0,Math.sin(u*3));bl(A,k,{la:.55+b*.15,lf:.55,lz:-.2,ra:.55+b*.15,rf:.55,rz:.2});A.H1[2]+=.1*k;A.T1[0]-=.08*k}},
  /* ---- worry, suspicion, accusation, grief, reunion ---- */
  'act.worry':{cat:'emotion',in:.6,out:.7,loop:true,equip:'any',life:'fear',pose:(A,k,u,s)=>{bl(A,k,{la:.62,lf:1.85,lz:.5,ra:.62,rf:1.85,rz:-.5});A.H1[0]-=.14*k;A.H1[1]+=Math.sin(u*.8+s)*.2*k;A.T1[0]-=.05*k}},
  'act.suspect':{cat:'emotion',in:.5,out:.6,loop:true,equip:'any',life:'anger',pose:(A,k,u)=>{bl(A,k,{la:.35,lf:1.95,lz:.72,ra:.35,rf:1.95,rz:-.72});A.H1[0]+=.04*k;A.T1[0]+=.04*k}},
  'act.accuse':{cat:'emotion',in:.25,out:.6,dur:3.4,equip:'holstered',life:'anger',contact:{at:.35,kind:'point'},pose:(A,k,u)=>{const q=Math.min(1,u/.35);bl(A,k*q,{ra:1.5,rf:.06,rz:-.05,la:.1,lf:.9,lz:.2});A.T1[0]-=.08*k;A.H1[0]+=.05*k}},
  'act.grief':{cat:'emotion',in:.9,out:1.2,loop:true,equip:'holstered',life:'grief',pose:(A,k,u,s)=>{const sob=Math.pow(Math.max(0,Math.sin(u*2.2+s)),3);bl(A,k,{la:1.05,lf:2.3,lz:.38,ra:1.05,rf:2.3,rz:-.38});A.T1[0]-=(.32+sob*.05)*k;A.H1[0]-=(.42+sob*.06)*k;A.P0[0]-=.03*k}},
  'act.unresolved':{cat:'emotion',in:.8,out:.8,loop:true,equip:'any',life:'hurt',pose:(A,k,u,s)=>{bl(A,k,{la:.35,lf:1.9,lz:.7,ra:.35,rf:1.9,rz:-.7});A.H1[0]-=.18*k;A.H1[1]+=Math.sin(u*.25+s)*.35*k}},
  'act.reunion':{cat:'emotion',in:.35,out:.8,dur:4.5,equip:'holstered',life:'friend',contact:{at:.6,kind:'embrace'},pose:(A,k,u)=>{const q=Math.min(1,u/.6);bl(A,k*q,{la:1.25,lf:.75,lz:-.3,ra:1.25,rf:.75,rz:.3});A.T1[0]-=.1*k*q;A.H1[0]-=.08*k}},
  /* ---- household, marriage, arrival (either gender of partner; the pose never assumes one) ---- */
  'act.household.arrive':{cat:'household',in:.5,out:.6,loop:true,equip:'holstered; bundle is a visual prop for A/B',life:'friend',walk:true,pose:(A,k)=>{bl(A,k,{la:.7,lf:1.5,lz:.55,ra:.7,rf:1.5,rz:-.55});A.T1[0]+=.04*k}},
  'act.marriage.vow':{cat:'household',in:.6,out:.8,loop:true,equip:'holstered',life:'friend',pose:(A,k,u,s)=>{bl(A,k,{ra:.55,rf:.9,rz:-.25,la:.12,lf:.6,lz:.3});A.H1[0]-=.06*k;A.H1[2]+=Math.sin(u*.6+s)*.05*k}},
  'act.status.reaction':{cat:'household',in:.4,out:.6,dur:3,equip:'any',life:'hurt',pose:(A,k,u)=>{const p=Math.sin(Math.min(1,u/1.5)*Math.PI*.5);A.T1[0]+=.06*p*k;A.H1[0]+=.12*p*k;bl(A,k*p,{la:.1,lf:.35,ra:.1,rf:.35})}},
  /* ---- sickness (condition), handover ---- */
  'act.sick.weak':{cat:'condition',in:1,out:1,loop:true,equip:'holstered',life:'ill',walk:true,pose:(A,k,u,s)=>{bl(A,k,{ra:.5,rf:1.6,rz:-.6});A.T1[0]-=.14*k;A.H1[0]-=.2*k+Math.sin(u*.9+s)*.03*k}},
  'act.sick.cough':{cat:'condition',in:.15,out:.4,dur:1.6,equip:'any',life:'ill',pose:(A,k,u)=>{const c=Math.max(0,Math.sin(u*11))*Math.max(0,1-u/1.4);bl(A,k,{ra:1.3,rf:2.1,rz:-.45});A.T1[0]-=(.18+c*.12)*k;A.H1[0]-=(.25+c*.1)*k}},
  /* B update 3: the scripted night-raid bite beat. Acting only; whether he is bitten, blocks or flees is the risk logic of A/B, never decided here. */
  'act.bite.recoil':{cat:'condition',in:.08,out:.6,dur:1.8,equip:'any',life:'fear',contact:{at:.12,kind:'bite'},pose:(A,k,u)=>{const j=Math.max(0,1-u/0.5);bl(A,k,{la:1.1,lf:1.9,lz:.25,ra:.5,rf:.4,rz:-.6});A.T1[0]+=(.22*j-.12)*k;A.H1[0]+=(.2*j-.1)*k}},
  'act.bite.avoid':{cat:'condition',in:.06,out:.45,dur:1.2,equip:'any',life:'fear',contact:{at:.2,kind:'block'},pose:(A,k,u)=>{const q=Math.min(1,u/.2);bl(A,k*q,{la:1.5,lf:1.5,lz:.2,ra:1.5,rf:1.6,rz:-.2});A.T1[0]+=.12*k*q;A.H1[0]-=.15*k*q}},
  'act.handover.kneel':{cat:'handover',in:.8,out:.9,loop:true,equip:'holstered',life:'grief',pose:(A,k)=>{bl(A,k,{la:.4,lf:.9,lz:.3,ra:.4,rf:.9,rz:-.3});A.T1[0]-=.2*k;A.H1[0]-=.3*k}}
};
/* existing implementations named into the same table (not re-implemented here; A owns the hit/contact moment) */
const ANIM111_EXISTING={
  'loco.idle':'humanDraw/bodyLife834 rest poses','loco.walk':'gait99 + traversal support (TRAVERSAL-API)','loco.turn':'faceTo/steer yaw rate','loco.stop':'villagerPace103 / P.vx damping',
  'combat.equip.sword':'D-pad up ready/holster (cbHolster)','combat.equip.dagger':'D-pad up ready/holster','combat.strike':"cbPoseOf st='swing'",'combat.kick':"st='kick'",'combat.block':"st='block'/'guard'",
  'combat.strong':"RB+X / RB+A strong kinds via combat:swingKind",'combat.recoil':"st='hit'/'stagger' + react springs",'combat.defeat':"st='kofall'/'die'",'combat.getup':"st='getup'",
  'combat.contact':'combat:hit (resolved hit; the one authoritative contact moment until Claude A says otherwise)'
};
function bl(A,k,T){for(const key in T)A[key]=A[key]+(T[key]-A[key])*k}
function anim111Uid(e){try{if(e===P)return 'player:'+playerDNA().uid;return dnaOf(e).uid}catch(_){return null}}
function anim111Emit(name,a,extra){try{HH.run(name,Object.assign({id:a.id,token:a.token,actor:hookId102(a.e),gen:ANIM111.gen},extra||{}))}catch(_){}}
function anim111Start(e,id,o){const d=ANIM111_DEFS[id];if(!e||!d||e.dead)return null;const uid=anim111Uid(e);if(uid==null)return null;
  const prev=ANIM111.act.get(uid);if(prev&&prev.id===id&&!prev.ending)return prev.token;if(prev)anim111Stop(prev,'cancel','replaced:'+id,true);
  const now=performance.now()/1000,a={id,d,e,uid,token:++ANIM111.seq,t0:now,w:0,w0:prev?Math.min(.8,prev.w*.6):0,ending:false,endT:0,o:o||{},contactDone:false,seed:((+uid||7)%97)/13};
  ANIM111.act.set(uid,a);anim111Emit('anim:start',a,{cat:d.cat});return a.token}
function anim111Stop(a,kind,reason,instant){if(!a||a.ending)return;a.ending=true;a.endT=performance.now()/1000;a.kind=kind;anim111Emit(kind==='cancel'?'anim:cancel':'anim:end',a,{reason:reason||kind});if(instant||kind==='cancel'&&reason==='reset')ANIM111.act.delete(a.uid)}
function anim111End(e,reason){const a=ANIM111.act.get(anim111Uid(e));if(a)anim111Stop(a,'end',reason)}
function anim111Cancel(e,reason){const a=ANIM111.act.get(anim111Uid(e));if(a)anim111Stop(a,'cancel',reason||'cancel')}
function anim111Of(e){const a=ANIM111.act.get(anim111Uid(e));return a&&!a.ending?a.id:null}
function anim111ResetAll(reason){for(const a of [...ANIM111.act.values()])anim111Stop(a,'cancel',reason||'reset',true);ANIM111.act.clear()}
HH.on('poseBones:pose',function(A,D,dn,o){if(!ANIM111.act.size||!dn)return;const t0=performance.now();try{
  const uid=o&&o.player63?'player:'+dn.uid:dn.uid,a=ANIM111.act.get(uid);if(!a)return;
  if(o&&(o.fight||o.carry63||o.hang110||(o.face&&o.face.dead))){anim111Stop(a,'cancel','combat-or-carry',true);return}
  const now=t0/1000,u=now-a.t0,d=a.d;let k;
  if(a.ending){k=Math.max(0,1-(now-a.endT)/(d.out||.5))*(a.wEnd??(a.wEnd=a.w));if(k<=0){ANIM111.act.delete(uid);return}}
  else{k=Math.min(1,a.w0+u/(d.in||.4));a.w=k;
    if(d.dur&&u>=d.dur){anim111Stop(a,'end','done');}
    if(d.contact&&!a.contactDone&&u>=d.contact.at){a.contactDone=true;anim111Emit('anim:contact',a,{kind:d.contact.kind})}}
  const m=Math.max(0,1-(A.m||0)*(d.walk?.4:1.6));/* moving bodies keep their arm swing unless the state is meant for walking */
  const kk=ease834(k)*m*(S.reduce?.7:1);if(kk>.001){d.pose(A,kk,u,a.seed);ANIM111.cost.poses++}
}catch(err){try{logErr&&logErr(err&&err.message,'anim111')}catch(_){}}finally{ANIM111.cost.ms+=performance.now()-t0}},{id:'sol-anim111-pose',owner:'sol',order:111});
/* face/brow tag from the acting state (LIFE834 cache, claudeB's face layer): a searcher who does not know of a death shows worry, not grief */
HH.on('tick:after',function(){if(!ANIM111.act.size)return;ANIM111.cost.frames++;const now=performance.now();for(const a of ANIM111.act.values()){if(a.ending||!a.d.life||a.e===P)continue;if(a.e.dead){anim111Stop(a,'cancel','actor-dead',true);continue}try{LIFE834.feel.set(a.e,{t:now,tag:a.d.life})}catch(_){}}},{id:'sol-anim111-face',owner:'sol',order:111});
HH.on('startGame:before',function(){anim111ResetAll('new-world');ANIM111.gen=startGeneration105+1},{id:'sol-anim111-reset',owner:'sol',order:111});
HH.on('extLoad:before',function(){anim111ResetAll('load')},{id:'sol-anim111-load',owner:'sol',order:111});
HH.solAnim111={defs:ANIM111_DEFS,existing:ANIM111_EXISTING,start:anim111Start,end:anim111End,cancel:anim111Cancel,of:anim111Of,reset:anim111ResetAll,cost:()=>Object.assign({},ANIM111.cost,{active:ANIM111.act.size})};
/* ===== [ANIM v111] END · sol ===== */
/* ===== [CAST v111] BEGIN · stable cast IDs, cast presentation in plates, elder posture · sol =====
   Rebased on Claude A v112: cast IDs are B's 31 stable IDs (A carries them as e.v.castId112 / FAM.castId112). A applies B's
   story/cast.json DNA to the live cast; Sol READS records through HH.city112.castData(id) for painted plates and acting only.
   Earlier relayed IDs are aliases (CAST111_ALIAS). Sol's earlier setSpec/apply adapter is removed (A's applyCastData covers it). */
const CAST111={rows:[/* B's 31 stable IDs, from story/cast.json (Claude B M0 drop, 23 Nov 2026). B's file wins over earlier relays. */
  ['pc.founder',null,true], ['crew.gil','Gil',true], ['crew.fray-tomas','Fray Tomás',true], ['crew.battista','Battista',true],
  ['crew.ines','Inés',true], ['crew.arkaitz','Arkaitz',true], ['crew.samuel','Samuel',true], ['crew.diego','Diego',true],
  ['orig.willa-reed','Willa Reed',true], ['orig.ivo-reed','Ivo Reed',true], ['orig.toma-fen','Toma Fen',true], ['orig.nessa-clay','Nessa Clay',true],
  ['orig.lina-fen','Lina Fen',true], ['orig.amara-vale','Amara Vale',true], ['orig.soren-moss','Soren Moss',true], ['orig.dara-wren','Dara Wren',true],
  ['orig.oren-clay','Oren Clay',true], ['orig.mira-vale','Mira Vale',true], ['orig.tobin-moss','Tobin Moss',true], ['orig.asha-wren','Asha Wren',true],
  ['orig.kellan-fen','Kellan Fen',true], ['orig.bram-vale','Bram Vale',true], ['dead.sela-reed','Sela Reed',true], ['pale.oswin-reed','Oswin Reed',true],
  ['pale.elin-vale','Elin Vale',true], ['pale.toma-father','Corran Fen',true], ['pale.wenna-moss','Wenna Moss',true], ['hidden.linnet','Linnet',true],
  ['castilian.vale-father','Mira’s father',true], ['castilian.vale-father-b','Bram’s father',true], ['castilian.hidden-man','The man in hiding',true]],
  /* canon notes, B update 3 (confirmed by Jessie 23 Nov 2026). DATA ONLY for acting; A v112 fixed the hybrid pick in castCampaign70. */
  canon:{hybrids:{'orig.amara-vale':'needsFlesh','orig.toma-fen':'noFlesh','hidden.linnet':'noFlesh'},pronouns:{'orig.soren-moss':'they'},
    couples:[{a:'orig.asha-wren',b:'orig.dara-wren',startApart:true,beat:'act.household.arrive'}],parents:{'orig.amara-vale':'pale.elin-vale','crew.diego':'castilian.hidden-man','orig.toma-fen':'pale.toma-father'},
    approvedBetrayal:{target:'crew.samuel',kind:'denounced to the Church as a secret Jew'}},
  file:{state:'idle',src:null,n:0},hybrid:Object.create(null),sig:Object.create(null),gesture:Object.create(null),ifKiller:Object.create(null),age:Object.create(null),look:Object.create(null),fileDna:Object.create(null),
  /* confirmed by Jessie via Claude B (23 Nov 2026): description, not DNA values. Used for painted plates; never written to a save. */
  /* skin = B's skinRGB, hair = HAIR_COLS[1] (B: hair.col 1, dark brown), eye 3 blue: copied from story/cast.json pc.founder so plates work before the file loads */
  pc:{id:'pc.founder',realName:'Mateo Arnal',alias:'Don Álvaro de Lerma',townName:'Álvaro',title:'Steward',age:23,look:{beard:'none',skin:[.62,.45,.32],hairCol:1,hair:[.12,.09,.07],eyes:'blue'}},
  /* canon elder ages (B): posture/gait acting scales with these */
  elders:{'Soren Moss':86,'Lina Fen':81,'Kellan Fen':78,'Willa Reed':74},
  stoop:new Map(),stoopT:0};
const CAST111_BY_NAME=new Map(CAST111.rows.filter(r=>r[1]).map(r=>[r[1],r[0]])),CAST111_BY_ID=new Map(CAST111.rows.map(r=>[r[0],r[1]]));
/* earlier relay IDs kept as aliases of B's IDs */
const CAST111_ALIAS={'hybrid.thirteenth':'hidden.linnet','pale.oswin':'pale.oswin-reed','abandoned.diego-father':'castilian.hidden-man','pale.elin':'pale.elin-vale'};const cast111Canon=id=>CAST111_ALIAS[id]||id;
/* story/cast.json: Claude A v112 loads B's file at boot and applies the DNA to the live cast (applyCastData112). Sol only READS the
   raw records through HH.city112.castData(id) for painted plates and acting (look text, ifKiller, gesture). No second fetch, no apply. */
function cast111Ingest(j){const list=Array.isArray(j)?j:Array.isArray(j&&j.people)?j.people:[];let n=0;
  for(const r of list){if(!r||typeof r.id!=='string')continue;
    {const lk=Array.isArray(r.look)?r.look[r.look.length-1]:r.look;if(typeof lk==='string')CAST111.look[r.id]=lk}if(r.hybrid)CAST111.hybrid[r.id]=r.hybrid;if(r.signatureItem)CAST111.sig[r.id]=r.signatureItem;if(r.gestureStyle)CAST111.gesture[r.id]=r.gestureStyle;if(r.ifKiller)CAST111.ifKiller[r.id]=r.ifKiller;if(r.age!=null)CAST111.age[r.id]=r.age;const dna=r.dna||r.DNA;if(dna&&typeof dna==='object')CAST111.fileDna[r.id]=JSON.parse(JSON.stringify(dna));n++}
  return n}
function cast111Sync(){if(CAST111.file.state==='loaded')return CAST111.file.n;const cd=HH.city112&&HH.city112.castData;if(typeof cd!=='function'){CAST111.file.state='no-city112';return 0}
  const recs=CAST111.rows.map(r=>cd(r[0])).filter(Boolean);if(!recs.length){CAST111.file.state='waiting';return 0}CAST111.file.n=cast111Ingest(recs);CAST111.file.state='loaded';CAST111.file.src='HH.city112.castData';return CAST111.file.n}
/* A's cast ID on a person: e.v.castId112 (set at new-story start) or dna.castId (survives save/load; e.v.castId112 does not, see handoff) */
function cast111Cid(e){const v=e&&e.v;if(!v)return null;return v.castId112||(v.dna&&v.dna.castId)||null}
function cast111IdOf(e){if(!e)return null;if(e===P)return typeof campaignOn70==='function'&&campaignOn70()?(FAM.castId112||null):null;{const c=cast111Cid(e);if(c)return c==='orig.sela-reed'?null:c}const n=e.v&&e.v.name;if(!n)return null;if(n==='Sela Reed'&&!e.dead)return null;return CAST111_BY_NAME.get(n)||null}
function cast111EntOf(id){if(!id)return null;id=cast111Canon(id);if(id==='pc.founder')return P;if(id==='dead.sela-reed')return null;{const e=villagers().find(o=>!o.dead&&cast111Cid(o)===id);if(e)return e}const n=CAST111_BY_ID.get(id);if(!n)return null;if(n==='Sela Reed')return null;return villagers().find(e=>e.v&&e.v.name===n&&!e.dead)||null}
function cast111Name(id){id=cast111Canon(id);if(id==='pc.founder')return CAST111.pc.townName;/* never 'Mateo' on screen */const n=CAST111_BY_ID.get(id);return n||null}
/* elder posture: a stoop that deepens with canon age and when walking. Additive on the rig, never a Y offset. */
function cast111Stoops(){CAST111.stoop.clear();for(const [name,age] of Object.entries(CAST111.elders)){const e=villagers().find(o=>o.v&&o.v.name===name&&!o.dead);if(e){try{CAST111.stoop.set(dnaOf(e).uid,Math.max(0,(age-68)/18))}catch(_){}}}}
HH.on('tick:after',function(dt){CAST111.stoopT-=dt||.016;if(CAST111.stoopT>0)return;CAST111.stoopT=5;if(running&&typeof campaignOn70==='function'&&campaignOn70())cast111Stoops();else CAST111.stoop.clear()},{id:'sol-cast111-stoops',owner:'sol',order:111});
HH.on('poseBones:pose',function(A,D,dn,o){if(!CAST111.stoop.size||!dn||(o&&(o.fight||o.player63)))return;const s=CAST111.stoop.get(dn.uid);if(!s)return;const m=A.m||0,q=.07+.09*s+.04*m*s;
  A.T1[0]-=q;A.H1[0]+=q*.55;A.la+=q*.4;A.ra+=q*.4;A.lf+=q*.9;A.rf+=q*.9},{id:'sol-cast111-elder',owner:'sol',order:112});
const CAST111API={file:()=>(cast111Sync(),Object.assign({},CAST111.file)),look:id=>(cast111Sync(),CAST111.look[id]||null),fileDna:id=>(cast111Sync(),CAST111.fileDna[id])?JSON.parse(JSON.stringify(CAST111.fileDna[id])):null,ingest:cast111Ingest,canon:CAST111.canon,rows:()=>CAST111.rows.map(r=>({id:r[0],name:r[1],confirmed:r[2]})),idOf:cast111IdOf,entOf:cast111EntOf,name:cast111Name,pc:CAST111.pc,elders:CAST111.elders,sync:cast111Sync};
CAST111.idOf=cast111IdOf;CAST111.entOf=cast111EntOf;HH.solCast111=CAST111API;
/* ===== [CAST v111] END · sol ===== */
/* ===== [MISSING v111] BEGIN · missing-person acting slice driven by per-NPC knowledge states · sol =====
   TEAM-PLAN §3: expected contact is missed; loved ones notice; they look at homes/workplaces and ask people; clues create suspicion;
   evidence may establish death; reactions become confrontation, mourning or unresolved searching. NPCs know only what they witnessed
   or learned. Every reaction here reads ONE per-NPC knowledge record (KNOW111[knowerId][subjectId].state):
     B's stages (docs/story/KNOWLEDGE-AND-SEARCH.md §3): expected -> missed -> searching -> suspecting -> knowing -> confronting | mourning,
     or unresolved; plus 'found' when the subject turns up alive. Nobody below 'knowing' grieves. A 'told' death makes settlers (crew.*,
     castilian.*) knowing; islanders (orig.*) wait for 'saw' or traces and stay suspecting (B §3).
   Who holds a record is B's knowledge spec; A owns the runtime fix for the existing instant-loss paths (lost72/event72loss,
   deathAftermath grief). This block does not edit them. PROPOSED adapter defaults (replace with B/A events when they exist):
     - a murder via deathAftermath seeds 'expected' (not death) for the victim's household adults only;
     - a searcher who personally reaches the body within 6 m with line of sight records evidence 'sawBody' -> knowing -> mourning (or confronting).
   PROPOSED inbound events (HH.run): npc:missing {subject, knowers[]}, npc:clue {knower, subject, responsible?},
   npc:evidence {knower, subject, kind, responsible?}, npc:deathKnown {knower, subject, cause}, npc:found {knower, subject}.
   Outbound: miss:stage {knower, subject, stage, from, gen}. Placeholder lines are marked CLAUDE-B. */
/* SOL v112 shipped: expectDelay/worryT/checkT/askT/edgeR/barkR are Sol's final timings for this build (tunable at runtime via HH.solMissing111 cfg) */
const MISS111={list:[],gen:-1,cfg:{expectDelay:40,worryT:9,checkT:5,askT:4,edgeR:12,barkR:18},t:0};
const KNOW111=Object.create(null);
/* SOL v112 shipped: Sol's barks for stages B's data does not cover (expect, checkWork, ask, askNo, askClue, suspect, found, confront, unresolved) and for non-Original searchers; B's originals-m1.json lines are used for worried/searching/known and win wherever they exist */
const MISS111_LINES={/* Sol's shipped lines; B can override per person through HH.filter('miss:line',text,{id,knower,subject}) */
  expect:'{subject} should be back by now.',worry:'Where is {subject}?',checkHome:'{subject}? Are you in there?',checkWork:'Not here either.',
  ask:'Have you seen {subject}?',askNo:'Not since this morning.',askClue:'I saw {subject} by the trees… with someone.',suspect:'Somebody knows where {subject} went.',
  edge:'{subject}!',unresolved:'I will look again at first light.',grief:'No… no. {subject}.',found:'{subject}! You came back.',confront:'You. You know what happened to {subject}.'};
function miss111Id(e){try{return CAST111.idOf(e)||hookId102(e)}catch(_){return null}}
function miss111Know(kn,sub,state,cause){const k=KNOW111[kn]||(KNOW111[kn]=Object.create(null)),prev=k[sub];k[sub]={state,cause:cause||null,day:dayCount,prev:prev?prev.state:null};return k[sub]}
function miss111KnowOf(kn,sub){return KNOW111[kn]&&KNOW111[kn][sub]||null}
/* B's own per-Original missing lines (story/dialogue/originals-m1.json reactions[id].missing.worried/searching/known, token {name}) replace Sol's
   placeholders for those stages when the file is loaded. Other stages keep Sol's placeholder lines. */
/* B's per-Original missing-person lines (story/dialogue/originals-m1.json reactions.*.missing), embedded at build time by splice.py: no runtime fetch (offline rule) */
/* v112 mantecas: re-embedded with every searcher stage (B's worried/searching/known + Mantecas's remaining stages in B's voice) and '@settler' for searchers outside the fixed cast */
const MISS111_B={state:'embedded',src:'story/dialogue/originals-m1.json',lines:Object.assign(Object.create(null),{"orig.willa-reed":{"worried":"{name} did not come in at dusk. {name} always comes in at dusk.","searching":"I have been to every door but one. Do not ask me which.","known":"Say it plainly. Did you see it, or were you told? I will not grieve for a rumour.","expect":"{name} is late. I will count to a hundred. Then I will count again.","checkWork":"Not at the work either. Two places. Two nothings.","ask":"You. When did you see {name}? Say the hour.","askNo":"Nobody. That is three people who saw nothing.","askClue":"By the trees, and not alone. Who was with {name}? Say it.","suspect":"Someone here knows. I am old. I can wait at a door longer than they can.","found":"{name}. Inside. Now. You can tell me where later.","confront":"You. You were the last one near {name}. Tell me what you brought back.","unresolved":"I set the bowl anyway. Fifteen. I will keep saying fifteen."},"orig.ivo-reed":{"worried":"{name}’s tracks go out. I have not found them coming back.","searching":"I walked every route twice. Ask your soldiers where they walked.","known":"I found where it happened. I am telling you what I saw, nothing else.","expect":"{name} should be on the path by now. I will wait at the edge.","checkWork":"Not here. The tools are where they were left. Cold.","ask":"Did you see {name} walk out? Which way. Show me.","askNo":"Nothing. Again. I will ask again.","askClue":"With someone, by the trees. Two sets of feet, then. I will find them.","suspect":"Tracks do not lie. People do. Someone here walked that route.","found":"{name}. You came back on your own feet. Good. Next time, tell me where you go.","confront":"Your feet. I know your feet. They were on {name}’s route.","unresolved":"I will walk it again at first light. And the night after."},"orig.toma-fen":{"worried":"{name} didn’t come for their bowl. They always come for their bowl.","searching":"I left food out. Ours, not the other kind. It wasn’t touched.","known":"Who saw it? Don’t tell me what people are saying. Who saw it?","expect":"{name}’s late. I’ll throw one more pot. Then I’ll worry.","checkWork":"Not at the work. The clay’s gone dry where they left it.","ask":"You seen {name}? Today, I mean. Not the usual way.","askNo":"No. Nobody. My hands won’t keep still.","askClue":"By the trees. With someone. Which someone?","suspect":"Somebody’s lying to me. I can hear it, like a crack in a firing.","found":"{name}! Sit. Eat. Don’t tell me yet, just eat.","confront":"You. Look at me, not at my hands. What happened to {name}?","unresolved":"I leave a bowl at the treeline. Ours. If it’s gone in the morning, I’ll know something."},"orig.nessa-clay":{"worried":"{name} went out after dusk. I know why. I will not tell you.","searching":"I asked the people who leave things. Nobody has seen {name}. Nobody who would say.","known":"I know who did it. Whether I tell you depends on what you have done with what I told you before.","expect":"{name} is late. Is that worth saying out loud yet?","checkWork":"Not at the work. Did you expect them to be?","ask":"When did you last see {name}? Who else was there?","askNo":"No one saw. Or no one will say. Which is it, do you think?","askClue":"With someone, near the trees. Did you see the face, or only the shape?","suspect":"I know who walked out that way. Do you want me to tell you, or do you already know?","found":"You came back. Where were you? No. Tell me at home.","confront":"Why were you near {name} that night? I am asking once.","unresolved":"I leave a light where the path turns. Does that seem foolish to you?"},"orig.lina-fen":{"worried":"{name} missed the smoke tonight. People who miss the smoke are either well or very sick.","searching":"I looked in the sick house first. That is where everyone looks last.","known":"Was it the sickness, or a person? It matters to how I mourn.","expect":"{name} is late. Late is a symptom. Of what, I do not know yet.","checkWork":"Not at the work. No cough on the air either.","ask":"Have you seen {name}? Coughing, limping, cheerful. Any of those.","askNo":"No. At my age you stop being surprised and start being tired.","askClue":"With someone, near the trees. That is not a fever. That is a person.","suspect":"This is not the sickness. The sickness does not hide what it did.","found":"{name}. Sit by the smoke. Let me see your eyes. Then I will shout at you.","confront":"You were near {name}. I have heard sick people lie for sixty years. Try again.","unresolved":"I keep a bed made in the sick house. Somebody always comes for it. Maybe {name}."},"orig.amara-vale":{"worried":"{name} didn’t come to supper. {name} always comes to supper.","searching":"I kept a place for {name} tonight. I know what that means here. I did it anyway.","known":"Tell me who saw it. Then tell me where. I need to know where to leave the bowl.","expect":"{name} is late for supper. Nobody is late for my supper.","checkWork":"Not at the work. I brought bread for nothing.","ask":"Have you seen {name}? Sit, eat, then tell me. No. Tell me first.","askNo":"Nobody. I will set the place anyway.","askClue":"With someone, by the trees. I want a name. I will feed whoever gives it to me.","suspect":"Somebody at my table knows. I can tell by who stopped eating.","found":"{name}. Sit. There is food. There is always food. Then tell me everything.","confront":"You ate at my table. You were near {name}. Bring me the truth instead of bread.","unresolved":"The place stays set. My mother’s, and now {name}’s. I am running out of table."},"orig.soren-moss":{"worried":"{name} has not been to the door in two days.","searching":"I walked the inland paths. I walked the ones I do not show anyone.","known":"The council will hear what was seen, and who saw it. Not before.","expect":"One of ours is late to the door. The house notices.","checkWork":"Not at their work. The house and the work have both been asked.","ask":"Child. Have you seen the one who keeps that house? Speak slowly.","askNo":"No one. The island is large and the council is patient.","askClue":"With another, by the trees. The council will want to know which other.","suspect":"Someone carries this and has not set it down. The house waits for them to stop at the door.","found":"You came back to the door. Stop there. Let the house see you. Now come in.","confront":"Stop at the door. You were near the one we lost. The council will hear it from you, now.","unresolved":"The door stays unbarred one more night. Then another. That is how we wait."},"orig.dara-wren":{"worried":"{name} is not where {name} said. I saw {name} go. I did not see {name} come back.","searching":"I am asking everyone the same question. What did you see. Nobody saw.","known":"Say “I saw it” or say nothing.","expect":"{name} said dusk. I heard it. It is past dusk.","checkWork":"Not at the work. I checked myself. I am not repeating anyone.","ask":"Did you see {name} today? Saw. Not heard.","askNo":"Nobody saw. Then nobody can say. Remember that.","askClue":"You saw {name} by the trees, with someone? You saw it? Then say it to the council.","suspect":"I have a shape and a place. Not a face. That is not enough to say. It is enough to watch.","found":"{name}. I see you. I am saying it out loud so it counts.","confront":"I saw you near {name}. I am saying I saw. You know what that means here.","unresolved":"Missing. Not dead. Nobody saw. I will not let anyone say more than that."},"orig.oren-clay":{"worried":"{name} didn’t come for milk.","searching":"I looked where I’d look for a lost goat. That’s everywhere.","known":"I carried them home. Don’t ask me what I carried.","expect":"Mm. {name}’s late.","checkWork":"Not here.","ask":"{name}. Seen them?","askNo":"No. Mm.","askClue":"Trees. With someone. I’ll go.","suspect":"Someone knows. I carry things. I know what heavy looks like.","found":"{name}. Here. Milk. Drink it.","confront":"You. You were there. Don’t make me carry this too.","unresolved":"I leave the milk by the door. Every morning. In case."},"orig.mira-vale":{"worried":"{name} is not in the house. I checked the register as if that would help.","searching":"I asked in Castilian and in Keilan. Different people answered.","known":"I will write it down when I know who saw it. Not before. I know what paper does.","expect":"{name} is late. I have written the hour. I will write the next one too.","checkWork":"Not at the work. Nobody has signed for them since morning.","ask":"Have you seen {name}? ¿Has visto a {name}? Answer in either.","askNo":"Nothing in Keilan, nothing in Castilian. Nada.","askClue":"With someone, by the trees. Who? Dime quién. Say the name.","suspect":"Somebody’s story has changed twice. I keep the first one. Paper remembers.","found":"{name}. You are back. I am crossing it out. Look, I am crossing it out.","confront":"Usted. You were near {name}. I wrote down where you said you were. It does not match.","unresolved":"I will not write dead. I write not yet found. I write it every morning."},"orig.tobin-moss":{"worried":"{name} isn’t home. The house is too quiet. Quieter than it should be.","searching":"I checked every roof. Every one I can get onto.","known":"Who saw it? From where? I’ll go and stand there.","expect":"{name}’s late. Probably on a roof. Not mine. I’d know.","checkWork":"Not at the work. Not on the ridge either. I looked up first. I always look up.","ask":"Seen {name}? Up, down, anywhere. I’ll take anywhere.","askNo":"Nobody. Right. Fine. I’ll go higher and look.","askClue":"By the trees, with someone? That’s not a joke. I’m not joking.","suspect":"Somebody’s keeping a secret. I know what that looks like from the inside. Never mind.","found":"{name}! You. Never mind. You’re back. Come down from wherever you were.","confront":"You. Don’t change the subject. That’s my trick. Where’s {name}?","unresolved":"I go up at dusk and look for a lamp that isn’t there. Then I come down. Then I go up."},"orig.asha-wren":{"worried":"{name} didn’t come to the quern. I sang louder. Nothing answered.","searching":"If the woods sing back tonight, I will know. I don’t want to know that way.","known":"Sing it to me. No. Tell it. Tell it plainly.","expect":"{name} is late. I’ll sing the long verse. They’ll come by the end of it.","checkWork":"Not at the work. The quern’s quiet. I hate a quiet quern.","ask":"Have you seen {name}? Don’t sing it. Just say.","askNo":"Nobody. Then I sing louder.","askClue":"With someone, by the trees. Say the rest plain. I can’t sing this one.","suspect":"Somebody here has a verse they won’t finish. I know the sound.","found":"{name}, {name}, home again. Don’t laugh, I’m singing. I get to.","confront":"You. No song for this. Where is {name}?","unresolved":"I sing the first verse at the treeline every night. I stop before the last line. You know why."},"orig.kellan-fen":{"worried":"{name} is not in the count tonight. I counted three times.","searching":"Missing is not dead. Missing is a number with no answer. I hate those.","known":"I will carve the stone when someone has seen it. Not when someone has said it.","expect":"{name} is late. Two lamps lit since. I am counting the third.","checkWork":"Not at the work. Two places checked. The count does not change.","ask":"Have you seen {name}? When. A number, please. Morning is not a number.","askNo":"Nobody. That is four people who saw nothing. Four is not an answer.","askClue":"With someone, by the trees. One and one. I want the second one.","suspect":"The numbers do not add up, and numbers are honest. People are the remainder.","found":"{name}. Back. The count is right again. Do not do that to my count.","confront":"You were near {name}. I counted you on that path. I count everyone.","unresolved":"Missing is not dead. I keep {name} on the count. One more bowl. Do not write it down."},"orig.bram-vale":{"worried":"{name} took a horse and the horse came back alone.","searching":"I rode every road. Then the ones that aren’t roads.","known":"Who saw it? I want to ride there and see it too.","expect":"{name} is late. The horses are back. That is the part I do not like.","checkWork":"Not at the work. Nadie. Nobody has seen them since the road.","ask":"You. Have you seen {name}? On the road, off the road, anywhere.","askNo":"Nobody. Of course. Claro que no.","askClue":"With someone, by the trees. Dime quién. Quietly.","suspect":"Alguien miente. Someone is lying. I have ridden with liars. They sit a horse differently.","found":"{name}. Gracias a Dios. Now get on the horse. I’ll shout at you on the way.","confront":"Usted sabe. You know what happened to {name}. Say it in either language.","unresolved":"I ride the long road every morning. In case. The horse knows the way now."},"@settler":{"expect":"{name} said before dark. It is dark.","worried":"Where is {name}? This isn’t like them.","searching":"{name}? Are you in there? Open up.","checkWork":"Not at the work either. Nobody’s seen them all day.","ask":"Have you seen {name}? Today, I mean.","askNo":"Nobody. Nobody ever sees anything here.","askClue":"By the trees, with someone? Who? Who was it?","suspect":"Somebody here knows where {name} went. I’ll find out who.","edge":"{name}! {name}, answer me!","unresolved":"I’ll look again at first light. And every light after.","known":"No. Not {name}. Not here, not like this.","found":"{name}! God be thanked. Where were you?","confront":"You. You know what happened to {name}. Say it."}})};
const MISS111_BKEY={worry:'worried',checkHome:'searching',edge:'searching',grief:'known',expect:'expect',checkWork:'checkWork',ask:'ask',askNo:'askNo',askClue:'askClue',suspect:'suspect',found:'found',confront:'confront',unresolved:'unresolved'};/* v112 mantecas: every stage reads B's data */
function miss111LoadB(){/* kept as a no-op for callers: B's lines are embedded above */return MISS111_B.state}
try{miss111LoadB()}catch(_){}
function miss111Line(key,r){const set=MISS111_B.lines[r.knower]||(/^orig\./.test(r.knower||'')?null:MISS111_B.lines['@settler']),bk=MISS111_BKEY[key],bl=set&&(set[key]??(bk&&set[bk]));/* v112 mantecas: settler set for non-cast searchers */const v=(typeof bl==='string'&&bl)||MISS111_LINES[key]||'';let t=v.replace(/\{subject\}|\{name\}/g,r.subjectName||'them');try{t=HH.filter('miss:line',t,{id:key,knower:r.knower,subject:r.subject})}catch(_){}return t}
function miss111Say(r,key,ms){const e=r.e;if(!e||e.dead||Math.hypot(e.x-P.x,e.z-P.z)>MISS111.cfg.barkR)return;const t=miss111Line(key,r);if(!t)return;try{say112Priority(e,ms||3000,()=>{npcSay(e,t,ms||3000);speakNow835(e,t)})}catch(_){}}/* v112 mantecas: speech priority over ambient talk (G-7) */
function miss111Ent(id){if(!id)return null;try{const c=CAST111.entOf(id);if(c)return c}catch(_){}try{return beaEnt105(id)}catch(_){return null}}
function miss111Stage(r,stage,why){const from=r.stage;if(from===stage)return;r.stage=stage;r.t=0;r.goal=null;r.anim=null;r.said=false;
  const k={expect:'expected',worry:'missed',checkHome:'searching',checkWork:'searching',ask:'searching',edge:'searching',suspect:'suspecting',grief:'mourning',confront:'confronting',found:'found',unresolved:'unresolved'}[stage];
  if(k)miss111Know(r.knower,r.subject,k,why);try{HH.run('miss:stage',{knower:r.knower,subject:r.subject,stage,from,why:why||null,gen:MISS111.gen})}catch(_){}}
/* the acting per stage (ANIM v111 ids) */
const MISS111_ANIM={expect:'act.wait.lookout',worry:'act.worry',checkHome:'act.search.look',checkWork:'act.search.look',ask:'act.search.look',edge:'act.search.look',suspect:'act.suspect',grief:'act.grief',confront:'act.accuse',found:'act.reunion',unresolved:'act.unresolved'};
function miss111Begin(subject,knowers,o){o=o||{};const sub=typeof subject==='string'?subject:miss111Id(subject);if(!sub)return 0;let n=0;
  for(const k of knowers||[]){const e=typeof k==='string'?miss111Ent(k):k;if(!e||e===P||e.dead||!e.v||(typeof isChild==='function'&&isChild(e)))continue;const kn=miss111Id(e);if(!kn||MISS111.list.some(r=>r.knower===kn&&r.subject===sub))continue;
    const ks=miss111KnowOf(kn,sub);if(ks&&['knowing','mourning','confronting'].includes(ks.state))continue;
    const r={knower:kn,subject:sub,subjectName:o.name||sub,e,stage:null,t:0,delay:o.delay??MISS111.cfg.expectDelay,last:o.last||null,body:o.body||null,subjectHome:o.home||null,witnessIds:o.witnessIds||[],clue:null,asked:[],gen:MISS111.gen};
    MISS111.list.push(r);miss111Stage(r,'expect',o.cause||'missedContact');n++}
  return n}
function miss111Rec(kn,sub){return MISS111.list.find(r=>r.knower===kn&&(!sub||r.subject===sub))}
function miss111DeathKnown(kn,sub,cause){const r=miss111Rec(kn,sub);if(cause==='told'&&/^orig\./.test(kn)){if(r&&!['suspect','grief','confront'].includes(r.stage))miss111Stage(r,'suspect','told');else miss111Know(kn,sub,'suspecting','told');return false}/* B §3: islanders will not grieve a rumour */
  miss111Know(kn,sub,'knowing',cause);if(r){miss111Stage(r,r.responsibleSeen?'confront':'grief',cause);return true}return false}
function miss111Evidence(kn,sub,kind,resp){const r=miss111Rec(kn,sub);if(!r)return false;let ok=true;try{ok=HH.filter('miss:evidence',true,{knower:kn,subject:sub,kind,responsible:resp||null})}catch(_){}if(!ok)return false;
  if(resp)r.responsible=resp;r.responsibleSeen=!!resp&&resp===hookId102(P)&&Math.hypot(r.e.x-P.x,r.e.z-P.z)<10;return miss111DeathKnown(kn,sub,kind)}
function miss111Found(kn,sub){const r=miss111Rec(kn,sub);if(!r)return false;miss111Stage(r,'found','found');return true}
function miss111Clue(kn,sub,resp){const r=miss111Rec(kn,sub);if(!r)return false;r.clue={responsible:resp||null};miss111Stage(r,'suspect','clue');return true}
function miss111Reset(){for(const r of MISS111.list)if(r.e)anim111Cancel(r.e,'reset');MISS111.list.length=0;for(const k of Object.keys(KNOW111))delete KNOW111[k];MISS111.gen=startGeneration105}
/* SOL v112 shipped: inbound npc:missing/clue/evidence/deathKnown/found hooks are live and used by the adapter below; a future per-NPC knowledge system (A112-006) can emit the same events */
HH.on('npc:missing',ev=>{try{miss111Begin(ev.subject,ev.knowers||[],ev)}catch(_){}},{id:'sol-miss111-in-missing',owner:'sol',order:111});
HH.on('npc:clue',ev=>{try{miss111Clue(ev.knower,ev.subject,ev.responsible)}catch(_){}},{id:'sol-miss111-in-clue',owner:'sol',order:111});
HH.on('npc:evidence',ev=>{try{miss111Evidence(ev.knower,ev.subject,ev.kind||'evidence',ev.responsible)}catch(_){}},{id:'sol-miss111-in-evidence',owner:'sol',order:111});
HH.on('npc:deathKnown',ev=>{try{miss111DeathKnown(ev.knower,ev.subject,ev.cause||'told')}catch(_){}},{id:'sol-miss111-in-death',owner:'sol',order:111});
HH.on('npc:found',ev=>{try{miss111Found(ev.knower,ev.subject)}catch(_){}},{id:'sol-miss111-in-found',owner:'sol',order:111});
/* v112 mantecas: Sol's deathAftermath adapter (hook 'sol-miss111-adapter') is removed. [KNOW v112] emits npc:missing / npc:evidence / npc:deathKnown per person as the news reaches them (G-1). */

function miss111HomeSpot(e){try{const b=propById(e.v.home);if(b){const x=b.cx??b.x,z=b.cz??b.z;return{x,z,y:b.y||groundY(Math.floor(x),Math.floor(z))+1}}}catch(_){}return null}
function miss111WorkSpot(r){try{const j=r.subjectJob;if(j)return j}catch(_){}const h=town.hall;return h?{x:h.cx,z:h.cz,y:h.y}:null}
function miss111Neighbour(r){const e=r.e;let best=null,bd=40;for(const o of villagers()){if(o===e||o.dead||o.hidden||o.v.sleeping||!o.v||r.asked.includes(o)||(typeof isChild==='function'&&isChild(o)))continue;if(o.v.home&&o.v.home===e.v.home)continue;if(o.v.name==='Sela Reed')continue;/* canon C-6: never act with a living Sela */const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;best=o}}return best}
HH.on('civicWant:filter',function(b,e){try{if(!MISS111.list.length||!e||!e.v)return b;const r=MISS111.list.find(q=>q.e===e);if(!r||!r.stage)return b;if(b==='sleep'||b==='fight')return b;return 'miss111'}catch(_){return b}},{id:'sol-miss111-want',owner:'sol',order:111});
HH.on('civicCase:filter',function(res,e,dt){try{if(!e||!e.v||e.v.cur!=='miss111')return res;const r=MISS111.list.find(q=>q.e===e);if(!r)return res;
  const goal=r.goal;if(goal){const far=Math.hypot(e.x-goal.x,e.z-goal.z);if(far>(goal.r||1.6)){const st=goTo(e,'miss111:'+r.stage+':'+Math.round(goal.x)+','+Math.round(goal.z),()=>({goal:nearGoal(goal.x,goal.z,goal.y,Math.max(1,Math.floor(goal.r||1.5))),gx:goal.x,gy:goal.y,gz:goal.z}),dt);if(st==='fail'){r.goalFail=(r.goalFail||0)+1;if(r.goalFail>2){r.goal=null;r.t=999}}r.walking=true;return true}}
  r.walking=false;e.dirx=e.dirz=e.wantSp=0;if(r.face){faceTo(e,r.face.x-e.x,r.face.z-e.z,4,dt)}return true}catch(_){return res}},{id:'sol-miss111-case',owner:'sol',order:111});
function miss111Tick(dt){const C=MISS111.cfg;for(let i=MISS111.list.length-1;i>=0;i--){const r=MISS111.list[i],e=r.e;
  if(!e||e.dead||!ents.includes(e)){if(e)anim111Cancel(e,'actor-gone');MISS111.list.splice(i,1);continue}
  r.t+=dt;e.v.act=({expect:'Waiting for ',worry:'Worried about ',checkHome:'Looking for ',checkWork:'Looking for ',ask:'Asking after ',edge:'Searching for ',suspect:'Suspicious about ',grief:'Mourning ',confront:'Confronting you about ',found:'With ',unresolved:'Still looking for '}[r.stage]||'')+r.subjectName;
  /* acting: search look while walking, check/ask acting on arrival */
  let want=MISS111_ANIM[r.stage];if(r.stage==='checkHome'||r.stage==='checkWork'){if(!r.walking&&r.goal&&r.arrived)want='act.search.checkPlace'}if(r.stage==='ask'&&r.arrived)want='act.search.ask';
  if(want!==r.anim){r.anim=want;anim111Start(e,want,{knower:r.knower,subject:r.subject})}
  const arrive=()=>{if(r.goal&&!r.walking&&!r.arrived&&Math.hypot(e.x-r.goal.x,e.z-r.goal.z)<=(r.goal.r||1.6)+.6){r.arrived=true;r.at=r.t}return r.arrived};
  /* personal evidence: reaching the body with line of sight */
  if(r.body&&['checkHome','checkWork','ask','edge','unresolved','suspect'].includes(r.stage)){const p=props.find(q=>q.tid==='body'&&q.victim===r.body.name);if(p&&Math.hypot(e.x-p.cx,e.z-p.cz)<6&&los105([e.x,e.y+1.5,e.z],[p.cx,(p.y||e.y)+.3,p.cz])){miss111Evidence(r.knower,r.subject,'sawBody',null);continue}}
  switch(r.stage){
   case'expect':{const h=miss111HomeSpot(e);if(h&&!r.goal){r.goal={x:h.x,z:h.z+1.5,y:h.y,r:2.2}}if(r.last)r.face=r.last;if(r.t>r.delay){miss111Stage(r,'worry','missedContact');miss111Say(r,'worry')}else if(r.t>2&&!r.said){r.said=true;miss111Say(r,'expect')}break}
   case'worry':if(r.t>C.worryT){miss111Stage(r,'checkHome','search')}break;
   case'checkHome':{if(!r.goal){const s=miss111SubjectHome(r);r.goal=s?{x:s.x,z:s.z+1.6,y:s.y,r:1.8}:null;r.arrived=false;if(!r.goal){miss111Stage(r,'checkWork','search');break}}
    if(arrive()){if(!r.said){r.said=true;miss111Say(r,'checkHome')}if(r.t-r.at>C.checkT)miss111Stage(r,'checkWork','search')}else if(r.t>60)miss111Stage(r,'checkWork','timeout');break}
   case'checkWork':{if(!r.goal){const s=miss111WorkSpot(r);r.goal=s?{x:s.x+1.5,z:s.z+1.5,y:s.y,r:2.2}:null;r.arrived=false;if(!r.goal){miss111Stage(r,'ask','search');break}}
    if(arrive()){if(!r.said){r.said=true;miss111Say(r,'checkWork')}if(r.t-r.at>C.checkT)miss111Stage(r,'ask','search')}else if(r.t>60)miss111Stage(r,'ask','timeout');break}
   case'ask':{const n=r.who||(r.who=miss111Neighbour(r));if(!n){miss111Stage(r,'edge','noOne');break}
    if(r.t%1.5<dt)r.goal={x:n.x,z:n.z,y:n.y,r:1.6};r.face=n;
    if(arrive()){if(!r.said){r.said=true;r.asked.push(n);miss111Say(r,'ask');anim111Start(n,'act.listen');}
     if(r.t-r.at>C.askT&&!r.answered){r.answered=true;const nid=hookId102(n),saw=(r.witnessIds||[]).includes(nid);if(saw){miss111Say(r,'askClue');miss111Clue(r.knower,r.subject,null);anim111Start(n,'act.worry')}else{anim111Start(n,'act.shrug');miss111Say(r,'askNo')}}
     if(r.answered&&r.stage==='ask'&&r.t-r.at>C.askT+2.2){anim111End(n,'asked');miss111Stage(r,'edge','asked')}}else if(r.t>50)miss111Stage(r,'edge','timeout');break}
   case'suspect':if(r.t>6){miss111Stage(r,'edge','clue')}else if(!r.said){r.said=true;miss111Say(r,'suspect')}break;
   case'edge':{if(!r.goal){const L=r.last||miss111WorkSpot(r);r.goal=L?{x:L.x,z:L.z,y:groundY(Math.floor(L.x),Math.floor(L.z))+1,r:2}:null;r.arrived=false;if(!r.goal){miss111Stage(r,'unresolved','noTrail');break}}
    if(arrive()){if(!r.said){r.said=true;miss111Say(r,'edge')}if(r.t-r.at>8)miss111Stage(r,'unresolved','notFound')}else if(r.t>70)miss111Stage(r,'unresolved','timeout');break}
   case'unresolved':{if(!r.goal){const h=miss111HomeSpot(e);r.goal=h?{x:h.x,z:h.z+1.5,y:h.y,r:2.2}:null}if(r.last)r.face=r.last;if(!r.said&&r.t>3){r.said=true;miss111Say(r,'unresolved')}break}
   case'grief':if(!r.said){r.said=true;miss111Say(r,'grief',3600)}r.goal=null;break;
   case'confront':if(!r.said){r.said=true;miss111Say(r,'confront',3600)}r.face=P;r.goal=null;if(r.t>4)miss111Stage(r,'grief','after-confront');break;
   case'found':if(!r.said){r.said=true;miss111Say(r,'found')}if(r.t>6){anim111End(e,'reunited');MISS111.list.splice(i,1);e.v.act=''}break}
 }}
function miss111SubjectHome(r){const s=miss111Ent(r.subject);if(s&&!s.dead){const h=miss111HomeSpot(s);if(h)return h}if(r.subjectHome)return r.subjectHome;return miss111HomeSpot(r.e)}
HH.on('tick:after',function(dt){if(!MISS111.list.length||!running||inMenu||paused)return;const t0=performance.now();try{if(MISS111.gen!==startGeneration105){miss111Reset();return}miss111Tick(Math.min(.1,dt||.016))}catch(err){try{logErr&&logErr(err&&err.message,'miss111')}catch(_){}}ANIM111.cost.ms+=performance.now()-t0},{id:'sol-miss111-tick',owner:'sol',order:111});
HH.on('startGame:before',function(){miss111Reset();MISS111.gen=startGeneration105+1},{id:'sol-miss111-reset',owner:'sol',order:111});
/* save: optional, versioned; absent on old saves = nobody searching */
HH.on('extSave:filter',function(d){try{if(MISS111.list.length||Object.keys(KNOW111).length){d.sol111miss={v:1,know:KNOW111,list:MISS111.list.map(r=>({knower:r.knower,subject:r.subject,name:r.subjectName,stage:r.stage,last:r.last,body:r.body,clue:r.clue,witnessIds:r.witnessIds||[]}))}}}catch(_){}return d},{id:'sol-miss111-save',owner:'sol',order:111});
HH.on('extLoad:filter',function(res,d){try{miss111Reset();MISS111.gen=startGeneration105;const s=d&&d.sol111miss;if(!s||s.v!==1)return res;for(const kn of Object.keys(s.know||{}))KNOW111[kn]=Object.assign(Object.create(null),s.know[kn]);
  for(const q of s.list||[]){const e=miss111Ent(q.knower);if(!e||e.dead)continue;const r={knower:q.knower,subject:q.subject,subjectName:q.name,e,stage:null,t:0,delay:0,last:q.last,body:q.body,clue:q.clue,witnessIds:q.witnessIds,asked:[],gen:MISS111.gen};MISS111.list.push(r);
   const st=['grief','confront','found','unresolved','suspect','expect','worry'].includes(q.stage)?(q.stage==='confront'?'grief':q.stage):'checkHome';r.stage=st;r.t=0}}catch(_){}return res},{id:'sol-miss111-load',owner:'sol',order:111});
HH.solMissing111={bLines:()=>({state:MISS111_B.state,n:Object.keys(MISS111_B.lines).length}),begin:miss111Begin,clue:miss111Clue,evidence:miss111Evidence,deathKnown:miss111DeathKnown,found:miss111Found,know:(kn,sub)=>miss111KnowOf(kn,sub),list:()=>MISS111.list.map(r=>({knower:r.knower,subject:r.subject,stage:r.stage,act:r.e&&r.e.v&&r.e.v.act,anim:r.anim,x:r.e&&r.e.x,z:r.e&&r.e.z})),cfg:MISS111.cfg,reset:miss111Reset};
/* ===== [MISSING v111] END · sol ===== */
/* ===== [KNOW v112] BEGIN · per-person knowledge of deaths and disappearances: witnesses, the body, kin, word of mouth · mantecas =====
   Jessie (24 Nov 2026, relayed by Sol): close G-1/G-2. Claude A's knowledge system (A112-006) was never built, so this block IS the
   runtime knowledge path, built to Claude B's contract (docs/story/KNOWLEDGE-AND-SEARCH.md §1-§3):
     one record per person per subject: KNOW112.facts[knowerId][subjectId] = {f:'dead'|'missing', how:'saw'|'traces'|'told'|'carried',
     from, day, hour, conf 0..100, resp}. `resp` is who that person believes is responsible ('@player' or a person id), never the
     engine truth. Knower/subject ids are Sol's ids (B's cast ID for the fixed cast, otherwise 'uid:<dna uid>').
   How news reaches a person (each is a separate record, nobody is told by a global flag):
     - saw:     a credible witness at the moment of the death (Claude A's credible112: awake, 10+, near, line of sight);
                kin in the same house when someone dies at home;
     - traces:  reaching the body (6 m, line of sight), a searcher finding it, or the deathcare house showing it to the family;
     - told:    word of mouth. Two awake people within 4.5 m may pass it on (kin of the dead are told first), confidence drops each
                hop and dies out below 20; each evening households share what they know. Responsibility passes only on firm
                accounts (confidence 50+). Islanders treat 'told' as a rumour (B §3): they do not mourn on it; settlers do.
   Consequences are per person and fire only when THAT person reaches 'knowing':
     - Sol's acting ([MISSING v111]) through npc:missing / npc:evidence / npc:deathKnown (this replaces Sol's deathAftermath adapter);
     - the base game's grief flags (v.grief, lossFamily66, lossName63) set at the death are held back for anyone who does not know
       yet and applied when they learn (ambient grief lines read them);
     - Claude A's lost72 (event72loss / loseIsland72, edited in place, marked "v112 mantecas"): the Original's mood/memory loss, the
       crier line and the standing deed now go only to Originals who know, then to each one as the news reaches them.
   Save: optional d.know112 {v:1,...}; absent on older saves (= nobody knows anything new). Cleared on startGame:before. */
const KNOW112={cases:Object.create(null),facts:Object.create(null),pend:Object.create(null),day:-1,gen:-1,t:0,bodyT:0,talkT:0,kinT:0,snap:null,stat:{told:0,saw:0,traces:0,applied:0},
  cfg:{bodyR:6,talkR:4.5,talkEvery:2,talkP:.22,kinBoost:3,tellsPerDay:6,minConf:20,hop:.75,firmConf:50,deathcareNotice:45,closeDays:30,closeShare:.9}};
const KNOW112_RANK={carried:1,told:2,traces:3,saw:4};
function know112Id(e){if(!e)return null;if(e===P)return '@player';try{return miss111Id(e)}catch(_){return hookId102(e)}}
function know112Ent(id){if(!id||id==='@player')return null;const e=miss111Ent(id);if(e)return e;if(/^uid:/.test(id)){try{return byPid112(id)}catch(_){}}return null}
function know112Islander(e,id){return !!((e&&e.v&&e.v.native63)||/^orig\.|^hidden\./.test(id||''))}
function know112Knowing(id,r,e){if(!r)return false;if(r.f!=='dead')return false;if(r.how==='saw'||r.how==='traces')return true;return r.how==='told'&&!know112Islander(e||know112Ent(id),id)}
function know112Of(kn,sub){const k=KNOW112.facts[kn];return k&&k[sub]||null}
function know112Alive(e){return !!(e&&e.v&&!e.dead&&ents.includes(e))}
/* the one write path: every record is created or upgraded here, then its consequences run for THIS person only */
/* v112 codex: death knowledge is monotonic; culprit provenance is separate from the fact of death. */
function know112RespKnown(r){return !!(r&&r.resp&&KNOW112_RANK[r.respHow||r.how]>=KNOW112_RANK.traces)}
function know112Learn(e,sub,f,how,o){o=o||{};const kn=typeof e==='string'?e:know112Id(e);if(!kn||kn==='@player'||!sub||kn===sub)return null;const ent=typeof e==='string'?know112Ent(e):e;if(ent&&ent.dead)return null;
  const C=KNOW112.cases[sub];if(C&&C.closed)return null;const k=KNOW112.facts[kn]||(KNOW112.facts[kn]=Object.create(null)),old=k[sub];
  if(old&&old.f==='dead'&&f!=='dead')return old;
  const conf=Math.round(o.conf??(how==='saw'?100:how==='traces'?85:how==='told'?60:30));
  const factChanged=!old||(f==='dead'&&old.f!=='dead')||(KNOW112_RANK[how]>KNOW112_RANK[old.how])||(how===old.how&&conf>old.conf+10);
  const oldRespHow=old&&(old.respHow||(old.resp?old.how:null)),respChanged=!!(o.resp&&(!old?.resp||KNOW112_RANK[how]>KNOW112_RANK[oldRespHow]));
  if(old&&!factChanged&&!respChanged)return old;
  const useHow=factChanged?how:old.how,resp=respChanged?o.resp:old?.resp||null,respHow=respChanged?how:oldRespHow||null;
  const r={f,how:useHow,from:factChanged?(o.from||null):old.from,day:dayCount,hour:Math.round(gameHour()*10)/10,conf:factChanged?Math.max(old&&old.f===f?old.conf:0,conf):old.conf,resp,n:old?old.n:0,nd:old?old.nd:-1,respHow};k[sub]=r;KNOW112.stat[how]=(KNOW112.stat[how]||0)+1;
  try{HH.run('know:learn',{knower:kn,subject:sub,f,how:useHow,from:r.from,resp:r.resp,respHow:r.respHow,conf:r.conf,first:!old,gen:KNOW112.gen})}catch(_){}
  try{know112Effects(ent,kn,sub,r,old,Object.assign({},o,{noAct:!!o.noAct||(!factChanged&&!know112RespKnown(r))}))}catch(err){try{logErr&&logErr(err&&err.message,'know112:effects')}catch(_){}}
  return r}
function know112Effects(e,kn,sub,r,old,o){const C=KNOW112.cases[sub];if(!C)return;const knowing=know112Knowing(kn,r,e),was=know112Knowing(kn,old,e);if(!C.k)C.k=0;if(!old)C.k++;
  const kin=(C.kin||[]).includes(kn);
  /* Sol's acting: only for the people this loss belongs to (kin), never for a bystander */
  if(kin&&e&&!(o.noAct)){const inList=MISS111.list.some(q=>q.knower===kn&&q.subject===sub);
    if(r.f==='missing'&&!inList&&!old)HH.run('npc:missing',{subject:sub,knowers:[e],name:C.name,last:C.last||null,home:C.home||null,body:C.body?{name:C.name,x:C.x,z:C.z}:null,cause:'know112:'+r.how,delay:o.delay});
    else if(r.f==='dead'){if(!inList)HH.run('npc:missing',{subject:sub,knowers:[e],name:C.name,last:C.last||null,home:C.home||null,body:C.body?{name:C.name,x:C.x,z:C.z}:null,cause:'know112:'+r.how,delay:o.delay??4});
      if(r.how==='saw'||r.how==='traces')HH.run('npc:evidence',{knower:kn,subject:sub,kind:r.how==='saw'?'saw':'sawBody',responsible:know112RespKnown(r)?(r.resp==='@player'?hookId102(P):r.resp):null});
      else if(r.how==='told')HH.run('npc:deathKnown',{knower:kn,subject:sub,cause:'told'})}}
  if(knowing&&!was){know112ApplyGrief(e,kn,sub);know112Loss72Apply(e,kn,sub,C,r);if(C.f!=='dead')C.f='dead'}
  else if(r.f==='missing'&&C.l72&&e&&e.v&&e.v.native63&&KNOW112_RANK[r.how]>=2)know112Loss72Apply(e,kn,sub,C,r);
  if(know112RespKnown(r)&&C.l72)know112Deed72(e,kn,C,r)}
/* base-game grief flags that the death set on everyone at once are held back per person, then applied on learning */
HH.on('deathAftermath:before',function(e,o){try{if(!running||!e||!e.v)return;const m=new Map();for(const k of villagers())if(k!==e)m.set(k,[k.v.grief,k.v.lossFamily66,k.v.lossName63,k.v.lossDay63,k.v.memorialDay63,k.v.mood]);KNOW112.snap=m}catch(_){KNOW112.snap=null}},{id:'mantecas/know112:snap',owner:'mantecas',order:112});
function know112HoldGrief(e,sub,C){const m=KNOW112.snap;KNOW112.snap=null;if(!m)return 0;let n=0;for(const [k,was] of m){if(!know112Alive(k))continue;const v=k.v,now=[v.grief,v.lossFamily66,v.lossName63,v.lossDay63,v.memorialDay63];if(now.every((x,i)=>x===was[i]))continue;const kn=know112Id(k);if(!kn)continue;if(know112Knowing(kn,know112Of(kn,sub),k))continue;/* v112 codex: witnesses retain mood as well as grief. */const dm=(v.mood??60)-(was[5]??60);if(dm<0){now[5]=dm;v.mood=was[5]}/* an uninformed household's mood drop waits too */
  (KNOW112.pend[kn]||(KNOW112.pend[kn]=Object.create(null)))[sub]=now;v.grief=was[0];v.lossFamily66=was[1];v.lossName63=was[2];v.lossDay63=was[3];v.memorialDay63=was[4];
  for(const key of ['grief','lossFamily66','lossName63','lossDay63','memorialDay63'])if(v[key]===undefined)delete v[key];if(!(C.kin||[]).includes(kn))C.kin.push(kn);n++}return n}
function know112ApplyGrief(e,kn,sub){const P1=KNOW112.pend[kn];const q=P1&&P1[sub];if(!q||!e||!e.v)return;delete P1[sub];if(!Object.keys(P1).length)delete KNOW112.pend[kn];
  const v=e.v;if(q[0]!=null)v.grief=dayCount;if(q[1]!=null)v.lossFamily66=dayCount;if(q[2]!=null){v.lossName63=q[2];v.lossDay63=dayCount}if(q[4]!=null)v.memorialDay63=q[4];if(q[5]<0)v.mood=Math.max(0,(v.mood??60)+q[5]);KNOW112.stat.applied++}
/* kin: household at the death, family links (partner, parents, children), and B's cast bonds (story/cast.json kin) */
function know112Kin(e,H){const out=new Set();for(const k of H||[])if(k&&k!==e)out.add(k);try{for(const k of householdOf(e))if(k!==e)out.add(k)}catch(_){}
  try{const fid=familyId66(e);for(const o of villagers()){if(o===e||o.dead||!o.v)continue;if(o.v.partner66===fid||e.v.partner66===familyId66(o)||familyRelated66(o,e))out.add(o)}}catch(_){}
  try{const cid=cast111Cid(e),cd=HH.city112&&HH.city112.castData;if(cid&&cd){const rec=cd(cid);for(const b of (rec&&rec.kin)||[]){const k=cast111EntOf(Array.isArray(b)?b[0]:b&&b.id);if(k)out.add(k)}
    for(const o of villagers()){const oc=cast111Cid(o);if(!oc||o===e)continue;const r2=cd(oc);if(((r2&&r2.kin)||[]).some(b=>(Array.isArray(b)?b[0]:b&&b.id)===cid))out.add(o)}}}catch(_){}
  out.delete(P);return [...out].filter(o=>o&&o.v&&!o.dead)}
function know112Case(sub,e,o){let C=KNOW112.cases[sub];if(!C){C=KNOW112.cases[sub]={s:sub,name:(e&&e.v&&e.v.name)||o.name||sub,f:o.f||'dead',cause:o.cause||'death',x:o.x??(e&&e.x)??0,z:o.z??(e&&e.z)??0,day:dayCount,kin:[],body:!!o.body,home:null,last:null,k:0,l72:o.l72||null};
  try{if(e)C.home=miss111HomeSpot(e)}catch(_){}}else{if(o.f==='dead')C.f='dead';if(o.body)C.body=true;if(o.l72)C.l72=o.l72;if(o.x!=null){C.x=o.x;C.z=o.z}}return C}
/* a death: deathAftermath:after for every villager death (murder or not); runs after Claude A's kill record (order 112) */
HH.on('deathAftermath:after',function(e,o){try{if(!running||!e||!e.v||!o||demo94IsSandbox())return;know112Death(e,o)}catch(err){try{logErr&&logErr(err&&err.message,'know112:death')}catch(_){}}},{id:'mantecas/know112:death',owner:'mantecas',order:113});
function know112Death(e,o){const sub=know112Id(e);if(!sub)return;const x=o.x??e.x,z=o.z??e.z,y=o.y??e.y??P.y;const body=props.some(p=>p.tid==='body'&&p.victim===e.v.name);
  const C=know112Case(sub,e,{f:'dead',cause:o.murdered?'murder':(e.v.deathCause69||'death'),x,z,body});
  const ang=hash3(Math.floor(x),0,Math.floor(z),111)*6.283,off=MISS111.cfg.edgeR*(.35+hash3(Math.floor(z),1,Math.floor(x),111)*.65);C.last={x:x+Math.sin(ang)*off,z:z+Math.cos(ang)*off};/* searchers only hear roughly where */
  const kin=know112Kin(e,o.H);for(const k of kin){const id=know112Id(k);if(id&&!C.kin.includes(id))C.kin.push(id)}
  /* witnesses: Claude A's credible-witness rule when present (same rule that commits the route), else the base witness radius */
  let W=[];try{W=villagers().filter(w=>w!==e&&(typeof credible112==='function'?credible112(w,x,y,z,e):Math.hypot(w.x-x,w.z-z)<12&&!w.v.sleeping&&!w.hidden))}catch(_){}
  for(const k of kin)if(!W.includes(k)&&k.hidden&&e.v.home&&k.v.home===e.v.home&&Math.hypot(k.x-x,k.z-z)<5&&!k.v.sleeping)W.push(k);/* at home together */
  const seesP=w=>{try{return Math.hypot(w.x-P.x,w.z-P.z)<14&&lawLOS(w.x,w.y+1.6,w.z,P.x,P.y+1.2,P.z)}catch(_){return false}};
  for(const w of W)know112Learn(w,sub,'dead','saw',{resp:o.murdered&&seesP(w)?'@player':null,delay:2});
  know112HoldGrief(e,sub,C);
  /* kin who did not see it: their missed-contact search begins (Sol's acting); the news itself still has to reach them */
  for(const k of kin){const id=know112Id(k);if(!id||know112Of(id,sub))continue;if((k.v.age??30)<14)continue;HH.run('npc:missing',{subject:sub,knowers:[k],name:C.name,last:C.last,home:C.home,body:body?{name:C.name,x,z}:null,cause:'know112:missedContact'})}
  if(!o.murdered&&!body)C.dc=KNOW112.t+KNOW112.cfg.deathcareNotice;/* the deathcare house takes the body and shows the family */
  KNOW112.bodyT=0}
/* a disappearance (Claude A's markMissing71 / sellTo72 through lost72): kin search, nobody knows the truth */
function know112Missing(e,o){o=o||{};const sub=o.sub||know112Id(e);if(!sub)return null;const C=know112Case(sub,e,{f:'missing',cause:o.cause||'missing',x:o.x,z:o.z,l72:o.l72,name:o.name});
  if(e&&e.v){for(const k of know112Kin(e)){const id=know112Id(k);if(id&&!C.kin.includes(id))C.kin.push(id)}}
  for(const w of o.witnesses||[]){const we=typeof w==='string'?(campaignPerson70&&campaignPerson70(w))||know112Ent(w):w;if(we&&!we.dead)know112Learn(we,sub,'missing','saw',{resp:o.byPlayer?'@player':null})}
  for(const id of C.kin){const k=know112Ent(id);if(!k||know112Of(id,sub)||(k.v.age??30)<14)continue;HH.run('npc:missing',{subject:sub,knowers:[k],name:C.name,last:C.last,home:C.home,body:null,cause:'know112:missedContact'})}
  return C}
/* a missing person brought back alive (base rescueMissing71, marked call there): the searchers' acting ends in reunion */
function know112Found(e){const sub=know112Id(e),C=sub&&KNOW112.cases[sub];if(!C||C.closed)return false;C.found=dayCount;
  for(const id of C.kin){if(MISS111.list.some(q=>q.knower===id&&q.subject===sub))HH.run('npc:found',{knower:id,subject:sub});const r=know112Of(id,sub);if(r&&r.f==='missing')r.f='found'}
  C.closed=dayCount;for(const kn of Object.keys(KNOW112.facts)){if(C.kin.includes(kn))continue;delete KNOW112.facts[kn][sub];if(!Object.keys(KNOW112.facts[kn]).length)delete KNOW112.facts[kn]}return true}
/* Claude A's lost72, routed here (called from event72loss / loseIsland72, edited in place) */
function know112Loss72(name,q){const e=campaignPerson70(name),sub=(typeof CAST111_BY_NAME!=='undefined'&&CAST111_BY_NAME.get(name))||(e?know112Id(e):'n:'+name);q.know112=sub;
  const f=q.how==='killed'?'dead':'missing';let C=KNOW112.cases[sub];
  if(f==='dead'){C=know112Case(sub,e,{f:'dead',cause:'murder',l72:name});for(const w of q.witnesses||[]){const we=campaignPerson70(w);if(we&&!we.dead)know112Learn(we,sub,'dead','saw',{resp:q.byPlayer?'@player':null})}}
  else C=know112Missing(e,{sub,cause:q.how,l72:name,witnesses:q.witnesses||[],byPlayer:q.byPlayer,name});
  for(const kn of Object.keys(KNOW112.facts)){const r=know112Of(kn,sub);if(!r)continue;const ke=know112Ent(kn);if(ke&&ke.v&&ke.v.native63&&(know112Knowing(kn,r,ke)||r.f==='missing'&&KNOW112_RANK[r.how]>=2))know112Loss72Apply(ke,kn,sub,C,r)}return C}
function know112Loss72Apply(e,kn,sub,C,r){if(!C||!C.l72||!e||!e.v||!e.v.native63)return;const D=C.l72d||(C.l72d={});if(D[kn])return;D[kn]=1;
  e.v.mood=Math.max(0,(e.v.mood||60)-10);remember68(e,'lost72',C.l72+' is gone. There were fourteen of us.',0);
  if(!C.cr){C.cr=1;try{crier('The island households mourn '+C.l72+'. '+originalsAlive72().length+' of the fourteen are here.')}catch(_){}}}
function know112Natives72(name,q,why){const sub=q.know112||(typeof CAST111_BY_NAME!=='undefined'&&CAST111_BY_NAME.get(name));const C=sub&&KNOW112.cases[sub];
  if(C&&why==='found out'){for(const k of Object.keys(q.evidence75||{})){const m=/^carry:(\d+):/.exec(k);if(m){const ce=byPid112('uid:'+m[1]);if(ce)know112Learn(ce,sub,C.f,'traces',{resp:'@player'})}}}
  const out=[],D=C?(C.deed||(C.deed={})):{};for(const o of villagers()){if(!o.v.native63||o.dead)continue;const kn=know112Id(o),r=kn&&know112Of(kn,sub);if(r&&know112RespKnown(r)&&r.resp==='@player'&&!D[kn]){out.push(o);D[kn]=1}}return out}
function know112Deed72(e,kn,C,r){if(!know112RespKnown(r)||r.resp!=='@player'||!e||!e.v||!e.v.native63)return;const q=lost72()[C.l72];if(!q||!q.known)return;const D=C.deed||(C.deed={});if(D[kn])return;D[kn]=1;
  try{deed72('lost72',C.l72==='Willa Reed'?-60:-35,'The newcomer '+(q.how==='sold'?'sold ':'killed ')+C.l72+'.',{x:-1e5,z:-1e5,y:0},[e])}catch(_){}}
/* Sol's acting reports back what a searcher found with their own eyes */
HH.on('miss:stage',function(ev){try{if(!ev||!ev.knower||!ev.subject)return;const C=KNOW112.cases[ev.subject];if(!C)return;const e=know112Ent(ev.knower);if(!e)return;
  if((ev.stage==='grief'||ev.stage==='confront')&&/sawBody|saw|traces|evidence/.test(ev.why||''))know112Learn(e,ev.subject,'dead','traces',{noAct:true});
  else if(ev.stage==='worry'&&!know112Of(ev.knower,ev.subject))know112Learn(e,ev.subject,'missing','traces',{noAct:true,conf:70})}catch(_){}},{id:'mantecas/know112:miss-stage',owner:'mantecas',order:112});
/* the world: bodies seen, deathcare notices, word of mouth, evening household talk */
function know112Tick(dt){const K=KNOW112,c=K.cfg;K.t+=dt;const open=Object.values(K.cases).filter(C=>!C.closed);if(!open.length)return;
  if((K.bodyT-=dt)<=0){K.bodyT=1;const B=props.filter(p=>p.tid==='body');for(const C of open){if(!C.body)continue;const p=B.find(q=>q.victim===C.name);if(!p){C.body=false;continue}
      for(const w of villagers()){if(w.hidden||w.v.sleeping||Math.abs(w.x-p.cx)>c.bodyR||Math.abs(w.z-p.cz)>c.bodyR)continue;if(Math.hypot(w.x-p.cx,w.z-p.cz)>c.bodyR)continue;const kn=know112Id(w),r=kn&&know112Of(kn,C.s);if(r&&r.f==='dead'&&KNOW112_RANK[r.how]>=3)continue;
        let ok=true;try{ok=lawLOS(w.x,w.y+1.5,w.z,p.cx,(p.y||w.y)+.4,p.cz)}catch(_){}if(ok)know112Learn(w,C.s,'dead','traces',{conf:85})}}
    for(const C of open)if(C.dc&&K.t>=C.dc){C.dc=0;for(const id of C.kin){const k=know112Ent(id);if(k&&!know112Knowing(id,know112Of(id,C.s),k))know112Learn(k,C.s,'dead','traces',{from:'deathcare',conf:90})}}}
  if((K.talkT-=dt)<=0){K.talkT=c.talkEvery;know112Talk(open)}
  if(K.day!==dayCount){if(K.day>=0)know112Evening(open);K.day=dayCount;know112Close(open)}}
function know112Talk(open){const c=KNOW112.cfg,V=villagers().filter(w=>!w.hidden&&!w.v.sleeping&&(w.v.age??30)>=8),G=new Map(),cell=8,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
  for(const w of V){const k=key(w.x,w.z);(G.get(k)||G.set(k,[]).get(k)).push(w)}
  for(const a of V){const ka=know112Id(a),F=ka&&KNOW112.facts[ka];if(!F)continue;
    for(const C of open){const ra=F[C.s];if(!ra||ra.conf<c.minConf)continue;if(ra.nd!==dayCount){ra.nd=dayCount;ra.n=0}if(ra.n>=c.tellsPerDay)continue;
      const cx=Math.floor(a.x/cell),cz=Math.floor(a.z/cell);let best=null,bw=0;
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of G.get((cx+i)+','+(cz+j))||[]){if(b===a||Math.hypot(b.x-a.x,b.z-a.z)>c.talkR)continue;const kb=know112Id(b);if(!kb||kb===C.s)continue;const rb=know112Of(kb,C.s);if(rb&&(rb.f==='dead'||ra.f!=='dead'))continue;
        const w=(C.kin.includes(kb)?c.kinBoost:1)*(b.v.home&&b.v.home===a.v.home?2:1);if(w>bw){bw=w;best=b}}
      if(!best)continue;if(Math.random()>Math.min(.95,c.talkP*bw))continue;
      ra.n++;know112Learn(best,C.s,ra.f,'told',{from:ka,conf:ra.conf*c.hop,resp:ra.conf>=c.firmConf?ra.resp:null});try{if(typeof anim111Start==='function'&&Math.hypot(a.x-P.x,a.z-P.z)<24){anim111Start(best,'act.listen',{reason:'know112'})}}catch(_){}break}}}
/* evening: what one person in a house knows, the house knows by morning (told; children too, B: family status only) */
function know112Evening(open){const c=KNOW112.cfg,H=new Map();for(const a of villagers()){if(!a.v.home)continue;(H.get(a.v.home)||H.set(a.v.home,[]).get(a.v.home)).push(a)}
  for(const C of open)for(const M of H.values()){if(M.length<2)continue;let best=null;for(const a of M){const ra=know112Of(know112Id(a),C.s);if(ra&&ra.conf>=c.minConf&&(!best||ra.f==='dead'&&best.r.f!=='dead'||ra.conf>best.r.conf))best={a,r:ra}}
    if(!best)continue;const ka=know112Id(best.a),ra=best.r;for(const b of M){if(b===best.a)continue;const kb=know112Id(b),rb=kb&&know112Of(kb,C.s);if(rb&&(rb.f==='dead'||ra.f!=='dead'))continue;know112Learn(b,C.s,ra.f,'told',{from:ka,conf:ra.conf*c.hop,resp:ra.conf>=c.firmConf?ra.resp:null})}}}
/* a case closes when nearly everyone living has heard (or after 30 days): bystander records are dropped, kin records are kept */
function know112Close(open){const c=KNOW112.cfg,n=villagers().length||1;for(const C of open){const heard=Object.keys(KNOW112.facts).filter(k=>KNOW112.facts[k][C.s]).length;
  if(dayCount-C.day>=c.closeDays||heard/n>=c.closeShare){C.closed=dayCount;for(const kn of Object.keys(KNOW112.facts)){if(C.kin.includes(kn))continue;delete KNOW112.facts[kn][C.s];if(!Object.keys(KNOW112.facts[kn]).length)delete KNOW112.facts[kn]}}}}
HH.on('tick:after',function(dt){if(!running||inMenu||paused)return;try{if(KNOW112.gen!==startGeneration105){know112Reset();return}if(dt>0)know112Tick(Math.min(.25,dt))}catch(err){try{logErr&&logErr(err&&err.message,'know112')}catch(_){}}},{id:'mantecas/know112:tick',owner:'mantecas',order:112});
function know112Reset(){KNOW112.cases=Object.create(null);KNOW112.facts=Object.create(null);KNOW112.pend=Object.create(null);KNOW112.day=-1;KNOW112.t=0;KNOW112.bodyT=0;KNOW112.talkT=0;KNOW112.kinT=0;KNOW112.snap=null;KNOW112.gen=startGeneration105}
HH.on('startGame:before',function(){know112Reset();KNOW112.gen=startGeneration105+1},{id:'mantecas/know112:reset',owner:'mantecas',order:112});
/* save: optional and versioned. facts as [f,how,from,day,hour,conf,resp]; absent on older saves */
HH.on('extSave:filter',function(d){try{const F={};let n=0;for(const kn of Object.keys(KNOW112.facts)){const o={};for(const s of Object.keys(KNOW112.facts[kn])){const r=KNOW112.facts[kn][s];o[s]=[r.f,r.how,r.from,r.day,r.hour,r.conf,r.resp,r.n||0,r.nd??-1,r.respHow||(r.resp?r.how:null)];n++}F[kn]=o}
  if(n||Object.keys(KNOW112.cases).length)d.know112={v:1,clock:KNOW112.t,day:KNOW112.day,cases:KNOW112.cases,facts:F,pend:KNOW112.pend}}catch(_){}return d},{id:'mantecas/know112:save',owner:'mantecas',order:112});
HH.on('extLoad:filter',function(res,d){try{know112Reset();const s=d&&d.know112;if(!s||s.v!==1)return res;KNOW112.day=s.day??-1;const hasClock=Number.isFinite(s.clock)&&s.clock>=0;KNOW112.t=hasClock?s.clock:0;for(const [sub,C] of Object.entries(s.cases||{})){KNOW112.cases[sub]=C;if(!hasClock&&C.dc>0)C.dc=KNOW112.cfg.deathcareNotice;}/* v112 codex: restore pending deadlines, with a bounded delay for older saves. */
  for(const [kn,o] of Object.entries(s.facts||{})){const k=KNOW112.facts[kn]=Object.create(null);for(const [sub,a] of Object.entries(o))k[sub]={f:a[0],how:a[1],from:a[2],day:a[3],hour:a[4],conf:a[5],resp:a[6],n:a[7]||0,nd:a[8]??-1,respHow:a[9]||(a[6]?a[1]:null)}}
  for(const [kn,o] of Object.entries(s.pend||{}))KNOW112.pend[kn]=Object.assign(Object.create(null),o)}catch(_){}return res},{id:'mantecas/know112:load',owner:'mantecas',order:112});
HH.know112={facts:kn=>JSON.parse(JSON.stringify(KNOW112.facts[kn]||{})),of:(kn,sub)=>{const r=know112Of(kn,sub);return r?Object.assign({},r):null},knowing:(kn,sub)=>know112Knowing(kn,know112Of(kn,sub)),
  cases:()=>JSON.parse(JSON.stringify(KNOW112.cases)),heard:sub=>Object.keys(KNOW112.facts).filter(k=>KNOW112.facts[k][sub]),stat:()=>Object.assign({},KNOW112.stat),pending:()=>JSON.parse(JSON.stringify(KNOW112.pend)),
  learn:(e,sub,f,how,o)=>know112Learn(typeof e==='string'?know112Ent(e)||e:e,sub,f,how,o),cfg:KNOW112.cfg,id:know112Id,ent:know112Ent};
/* speech priority (G-7, S-1): a missing-person or grief line holds the shared speech toast and mouth for its length, so an ambient
   greeting cannot talk over it. Base npcSay/speakNow835 ask say112Hold first (marked edits there); dialogue menus are never held. */
const SAY112={until:0,who:null,pri:0};
function say112Hold(e,text){if(SAY112.pri||!e||e===SAY112.who)return false;try{if(inMenu||CINE84.on||(typeof DLG!=='undefined'&&DLG&&DLG.open))return false}catch(_){}if(performance.now()>=SAY112.until)return false;const w=SAY112.who;if(!w||w.dead||!ents.includes(w)){SAY112.until=0;return false}return true}
function say112Priority(e,ms,fn){SAY112.pri++;try{fn()}finally{SAY112.pri--}SAY112.until=performance.now()+(ms||3000);SAY112.who=e}
/* ===== [KNOW v112] END · mantecas ===== */
/* ===== [SAVE v112] BEGIN · large saves fit browser storage: one lossless DNA table (G-4, A112-008) · mantecas =====
   Measured on this build (headless Chrome, STAGED 500 residents): one save is ~4.75 M characters and the origin's localStorage holds
   ~5.2 M, so the slot save plus its safe checkpoint (two copies) cannot both fit: "save failed: the death / the new steward".
   ~85% of it is appearance DNA, stored twice per person (villager v.dna and medical71 identity.dna), ~4 KB each.
   Fix (backward-compatible): saves under SAVE112.threshold characters are written EXACTLY as before (old code reads them). Larger saves
   get ONE optional top-level field, dna112 {v:1, keys, t}: every DNA object in the tree becomes {"@d112":n}, a row of a table that stores
   each distinct DNA once, with its key list shared and its numbers as raw float64 (base64), so it is bit-exact. unpackWorld66 (every
   save reader goes through it) restores fresh copies before anything reads the save. Packing is verified by a full round trip before
   use; if the round trip is not byte-identical the classic save is written. Older builds cannot read a packed (large) save; they could
   not store one at all before. */
const SAVE112={threshold:1500000,last:null};
function save112IsDna(o){return !!o&&typeof o==='object'&&!Array.isArray(o)&&typeof o.uid==='number'&&'frame' in o&&'skin' in o&&'headW' in o}
function save112B64(nums){const b=new Uint8Array(new Float64Array(nums).buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)}
function save112Nums(b64){const s=atob(b64),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return Array.from(new Float64Array(b.buffer))}
function save112Pack(d){if(!d||typeof d!=='object'||d.dna112)return d;let raw;try{raw=JSON.stringify(d)}catch(_){return d}if(raw.length<SAVE112.threshold)return d;
  try{const keys=[],kix=new Map(),t=[],seen=new Map();
    const row=o=>{const j=JSON.stringify(o);let i=seen.get(j);if(i!=null)return i;const ks=Object.keys(o),nums=[],rest=[];let sig='';
      for(const k of ks){const v=o[k];if(v===undefined)continue;if(typeof v==='number'&&Number.isFinite(v)){nums.push(v);sig+=k+'\u0001'}else{rest.push(v);sig+=k+'\u0002'}}
      let si=kix.get(sig);if(si==null){si=keys.length;keys.push(sig);kix.set(sig,si)}i=t.length;t.push([si,save112B64(nums),rest]);seen.set(j,i);return i};
    const walk=x=>{if(Array.isArray(x))return x.map(walk);if(x&&typeof x==='object'){if(save112IsDna(x))return {'@d112':row(x)};const o={};for(const k of Object.keys(x)){const v=x[k];if(v!==undefined)o[k]=walk(v)}return o}return x};
    const out=walk(JSON.parse(raw));out.dna112={v:1,keys,t};
    const back=JSON.stringify(save112Unpack(JSON.parse(JSON.stringify(out))));if(back!==raw){SAVE112.last={ok:false,why:'roundtrip',raw:raw.length};return d}
    const n=JSON.stringify(out).length;SAVE112.last={ok:true,raw:raw.length,packed:n,rows:t.length,refs:null};return n<raw.length?out:d}catch(err){SAVE112.last={ok:false,why:String(err&&err.message||err)};return d}}
function save112Unpack(d){const T=d&&d.dna112;if(!T)return d;if(T.v!==1||!Array.isArray(T.keys)||!Array.isArray(T.t))throw Error('Unknown DNA table in save');
  const cache=[];const make=i=>{let base=cache[i];if(!base){const r=T.t[i];if(!r)throw Error('Damaged DNA table');const sig=T.keys[r[0]],nums=save112Nums(r[1]),rest=r[2];base={};let a=0,b=0;
      for(const part of sig.split(/(?<=[\u0001\u0002])/)){if(!part)continue;const k=part.slice(0,-1);base[k]=part.endsWith('\u0001')?nums[a++]:rest[b++]}cache[i]=base=JSON.stringify(base)}return JSON.parse(base)};
  const walk=x=>{if(Array.isArray(x)){for(let i=0;i<x.length;i++)x[i]=walk(x[i]);return x}if(x&&typeof x==='object'){const ks=Object.keys(x);if(ks.length===1&&ks[0]==='@d112')return make(x['@d112']);for(const k of ks)x[k]=walk(x[k]);return x}return x};
  const r=Object.assign({},d);delete r.dna112;return walk(r)}
/* ===== [SAVE v112] END · mantecas ===== */
/* ===== [ENDING-INPUTS v112] BEGIN · who knocks and who nursed him, passed to ending:play (G-3) · mantecas =====
   Sol's ending captions are final (Jessie) and already have the slots {knocker} and {nursed}; A's ev never filled them. These two
   readers fill them from the world at the moment of the death, from B's text (CAMPAIGN-500 §7):
     knocker (Pale endings): "taken quietly at night by someone he knew (Sela's knocker, Oswin, Elin, or Wenna, whoever he is tied to)";
       "the knocker is someone he fed or loved". Tie = the Original whose dead or Pale kin that is (story/cast.json kin): Sela's
       knocker <- Willa, Mira; Oswin <- Dara, Oren; Elin <- Amara; Wenna <- Tobin. Strongest tie wins: spouse first, then his personal
       regard with that Original. No tie at all -> Sela's knocker, the voice at Willa's door every night of the campaign.
     nursedBy (sickness): "nursed or alone depending on who still trusts him": his spouse if not estranged, then Lina Fen and
       Samuel (the healers) and grown kin who still trust him (regard 10+, REGARD72 'welcome'); at most two; none = alone
       (Sol's caption then reads "He dies in his bed.").
   Both are overridable by B without code changes: HH.filter('ending:knocker', id, ctx), HH.filter('ending:nursedBy', ids, ctx).
   These are PROPOSED readings of B's sketch (B + Jessie own ending criteria); they choose names only, never the ending. */
const END112_TIES=[['dead.sela-reed',['Willa Reed','Mira Vale']],['pale.oswin-reed',['Dara Wren','Oren Clay']],['pale.elin-vale',['Amara Vale']],['pale.wenna-moss',['Tobin Moss']]];
function end112Spouse(){try{const C=city112(),sp=C&&C.person(pid112(P))&&C.person(pid112(P)).spouse,e=sp&&byPid112(sp);if(e&&e.v)return e.v.name}catch(_){}return FAM.partner||''}
function end112Rel(name){try{return (law.rel&&law.rel[name])||0}catch(_){return 0}}
function end112Knocker(pick){if(!pick||pick.ending!=='pale')return null;const sp=end112Spouse();let best=null,bs=-Infinity;
  for(const [id,names] of END112_TIES){let s=-Infinity;for(const n of names)s=Math.max(s,(n===sp?1000:0)+end112Rel(n));if(s>bs){bs=s;best=id}}
  let id=bs>0?best:'dead.sela-reed';try{id=HH.filter('ending:knocker',id,{ending:pick.ending,variant:pick.variant||null,spouse:sp})||id}catch(_){}return id}
function end112Nursed(pick){if(!pick||pick.ending!=='sickness')return [];const out=[],seen=new Set(),add=e=>{if(!e||!e.v||e.dead||e===P||seen.has(e)||(e.v.age??30)<14||groupOf(e)==='pale')return;seen.add(e);out.push(e)};
  const sp=end112Spouse(),spE=sp&&villagers().find(o=>o.v.name===sp&&!o.dead);if(spE&&end112Rel(sp)>=0)add(spE);
  for(const n of ['Lina Fen','Samuel']){const e=villagers().find(o=>o.v.name===n&&!o.dead);if(e&&end112Rel(n)>=10)add(e)}
  try{for(const e of kin112().sort((a,b)=>end112Rel(b.v.name)-end112Rel(a.v.name)))if(end112Rel(e.v.name)>=10)add(e)}catch(_){}
  let ids=out.slice(0,2).map(pid112);try{ids=HH.filter('ending:nursedBy',ids,{ending:pick.ending,spouse:sp})||ids}catch(_){}return ids}
/* ===== [ENDING-INPUTS v112] END · mantecas ===== */
/* ===== [DARKINTRO v111] BEGIN · the NEW Dark Path ship intro, clean handover · sol =====
   TEAM-PLAN §3/§10: aboard the ship the protagonist sees the island as easy land of his own accord; the crew have individual
   expectations; signs of existing inhabitants are visible; it ends at the landing with control returned.
   Beats are B's (story/scenes/dark-path-intro.json, 7 beats, ~112 s, confirmed by Jessie), embedded at build time so it plays offline,
   and re-read from the file when it loads. Lines and durations are B's, verbatim.
   Rebased on Claude A v112 (docs/CITY-LAW-API.md "Dark Path intro handover"): A starts the route (title → Valle de la Ceniza · Dark Path),
   A's openCampaign70 gate runs HH.run('route:intro', ev). Sol consumes it: ev.handled = true, plays, calls ev.choose(crewKnows) at
   beat 5 (or 'nothing' on skip/interrupt, B's rule) and ev.done() exactly once at the landing. A then returns control with nothing
   equipped and no held input, saves route.crewKnows and intro:darkPath:seen, and opens the Dark Path notebook ("Take a house").
   Camera: Sol takes it only through CINE84 (cine84Play) and releases it in cine84Stop / onEnd; input is held by CINE84 and the
   choice panel, released here (releaseHeldInput + PAD61.neutral) before ev.done(). Skip: any button/key/tap after the 0.6 s grace,
   or "Skip scene" on the choice. */
const SOL111={route:null,gen:-1,intro:null,lastEnd:null,playing:false,ev:null,crewKnows:null,crew:[],choosing:false};
const PC111=()=>CAST111.pc;
/* {keys} prompts: a sentence holding {keys} is dropped when the current input has no name for that control */
function keysFill111(t,k){return String(t||'').split(/(?<=\.)\s+/).map(x=>/\{keys\}/.test(x)?(k?x.replace(/\{keys\}/g,k):''):x).filter(Boolean).join(' ')}
function keys111(name){let i='mouse';try{i=input106()}catch(_){}const dec=s=>String(s||'').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n));
  if(i==='pad')return({choose:'Choose with '+dec(bn(0)),move:'Left stick',eagle:'Tap '+dec(bn(15))+' for Eagle Eye',skip:'Press any button',back:'Press '+dec(bn(1))})[name]||'';
  if(i==='touch')return({choose:'Tap to choose',move:'Use the move pad',eagle:'',skip:'Tap the screen',back:'Tap Back'})[name]||'';
  return({choose:'Click to choose',move:'W A S D',eagle:'',skip:'Press any key',back:'Escape'})[name]||''}
/* ---- painted cast: colours come from the live person (consistent with the 3D body), the founder from B's confirmed description ---- */
/* painted faces: B's exact DNA and look text from story/cast.json first (skinRGB, hair.col -> HAIR_COLS, beard, hair.style, sex), then the live
   person's DNA, then a neutral ghost. Clothing is left to Sol by B: colours come from words in B's look text, else the live outfit, else a group default. */
const LOOKCOL111=[[/ochre/,[.62,.42,.18]],[/indigo|blue/,[.24,.3,.46]],[/green|moss/,[.3,.4,.26]],[/red|madder|rust/,[.55,.22,.16]],[/black|soot/,[.14,.12,.11]],[/white|bleached|undyed|linen/,[.78,.74,.64]],[/grey|gray/,[.46,.46,.44]],[/robe|brown|leather|hide/,[.4,.28,.18]]];
const CLOTH111=/(shawl|robe|tunic|cloak|coat|dress|wrap|kilt|jerkin|shirt|doublet|smock|apron|habit|vest|hood)/;
function lookTop111(id,fallback){cast111Sync();const t=(CAST111.look[id]||'').toLowerCase();const rx=new RegExp('((?:[a-z-]+\\s+){1,2})'+CLOTH111.source+'(?!\\s+pin)','g');let m;while((m=rx.exec(t))){for(const [re,c] of LOOKCOL111)if(re.test(m[1]))return c}if(/^crew\.fray/.test(id))return[.36,.26,.18];return fallback}
function look111(id){cast111Sync();id=cast111Canon(id);const pcid=id==='@player'?(FAM.castId112||(FAM.dna&&FAM.dna.castId)||null):null,kid=pcid&&pcid!=='pc.founder'&&CAST111.age[pcid]!=null?pcid:id;/* v112 mantecas (G-8): a cast heir who is now the player keeps their own cast look */const pc=PC111(),f=CAST111.fileDna[kid],e=id==='pc.founder'?null:id==='@player'?P:cast111EntOf(id);let d=f||null;if(!d&&e){try{d=e===P?playerDNA():dnaOf(e)}catch(_){}}
  let top=[.4,.32,.24],bot=[.25,.22,.2];try{const o=(id==='pc.founder'||e===P?playerDNA():dnaOf(e)).out.everyday;top=DYES[o.topC]||top;bot=DYES[o.botC]||bot}catch(_){}top=lookTop111(kid,top);
  if(id==='pc.founder'&&!f)return{skin:pc.look.skin,hair:HAIR_COLS[pc.look.hairCol]||pc.look.hair,top,bot,beard:false,hairStyle:'short'};
  if(!d)return{skin:[.55,.4,.3],hair:[.15,.1,.08],top:[.35,.3,.25],bot:[.22,.2,.18],beard:false,hairStyle:'short',ghost:true};
  let skin=Array.isArray(d.skinRGB)?d.skinRGB.slice():null;if(!skin){try{skin=skinCol(d)}catch(_){skin=[.55,.4,.3]}}if(CAST111.hybrid[kid])skin=[skin[0]*.92,skin[1]*.97,skin[2]*1.06];/* hybrid tell: cool undertone, never flushed */
  const hs=d.hair&&d.hair.style||'short';return{skin,hair:HAIR_COLS[d.hair&&d.hair.col]||[.2,.15,.1],top,bot,beard:!!(d.beard&&d.beard!=='none'),hairStyle:hs,fem:!!(d.sex==='f'||(e===P?(d.frame??.5)<.5:e?.v?.sex==='f')),age:CAST111.age[kid]||(e===P?FAM.age:e?.v?.age)||30,hat:hs==='tonsure'||/^crew\.fray/.test(kid)?'tonsure':''}}
const rgb111=(c,k,a)=>'rgba('+Math.round(Math.min(1,c[0]*(k??1))*255)+','+Math.round(Math.min(1,c[1]*(k??1))*255)+','+Math.round(Math.min(1,c[2]*(k??1))*255)+','+(a??1)+')';
/* a figure in the plates' ink style: x,y = feet in 0..1 screen space, s = height as a fraction of screen height */
function fig111(c,x,y,s,L,o){o=o||{};const W=K86.w,H=K86.h,px=x*W,py=y*H,h=s*H,lit=o.lit??1,a=o.alpha??1,j=K86.j;c.save();c.globalAlpha=a;c.lineJoin='round';c.lineCap='round';
  const bow=(o.bow||0)*h,turn=o.back?1:0,ink='rgba(20,14,10,.9)';c.lineWidth=Math.max(1.2,h*.012);c.strokeStyle=ink;
  /* legs: thick strokes with an ink edge, so they read at any size */const lg=h*.46,sp=h*.07*(o.stride??0);for(const sx of[-1,1]){const x0=px+sx*h*.045,x1=px+sx*(h*.055+sp);c.beginPath();c.moveTo(x0,py-lg);c.lineTo(x1,py-h*.02);c.lineWidth=h*.075;c.strokeStyle=ink;c.stroke();c.lineWidth=h*.055;c.strokeStyle=rgb111(L.bot,lit);c.stroke()}c.lineWidth=Math.max(1.2,h*.012);c.strokeStyle=ink;
  if(L.fem&&!o.trousers){c.beginPath();c.moveTo(px-h*.11,py-h*.5);c.lineTo(px-h*.15,py-h*.05);c.lineTo(px+h*.15,py-h*.05);c.lineTo(px+h*.11,py-h*.5);c.closePath();c.fill();c.stroke()}
  /* torso */c.fillStyle=rgb111(L.top,lit);c.beginPath();c.moveTo(px-h*.12,py-h*.47);c.lineTo(px-h*.13+bow*.3,py-h*.78+bow*.2);c.quadraticCurveTo(px+bow*.4,py-h*.84+bow*.25,px+h*.13+bow*.3,py-h*.78+bow*.2);c.lineTo(px+h*.12,py-h*.47);c.closePath();c.fill();c.stroke();
  /* arms */const arm=(sx,ang,len)=>{const ax=px+sx*h*.125+bow*.3,ay=py-h*.76+bow*.2;c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+Math.sin(ang)*len*sx,ay+Math.cos(ang)*len);c.lineWidth=h*.055;c.strokeStyle=rgb111(L.top,lit*.9);c.stroke();c.lineWidth=Math.max(1.2,h*.012);c.strokeStyle=ink;
    c.beginPath();c.arc(ax+Math.sin(ang)*len*sx,ay+Math.cos(ang)*len,h*.028,0,6.283);c.fillStyle=rgb111(L.skin,lit);c.fill()};
  arm(-1,o.armL??.12,h*.3);arm(1,o.armR??.12,h*.3);
  /* head */const hx=px+bow*.55,hy=py-h*.9+bow*.45;c.beginPath();c.ellipse(hx,hy,h*.07,h*.085,0,0,6.283);c.fillStyle=rgb111(L.skin,lit);c.fill();c.stroke();
  c.fillStyle=rgb111(L.hair,lit);c.beginPath();if(L.hat==='tonsure'){c.ellipse(hx,hy-h*.03,h*.072,h*.05,0,Math.PI,6.283);c.fill()}else if(L.hairStyle==='bald'){}else{c.ellipse(hx,hy-h*.03,h*.075,h*.06,0,Math.PI*(turn?0:1),6.283);c.fill();if(L.fem||/long|braid|pony/.test(L.hairStyle)){c.fillRect(hx-h*.075,hy-h*.03,h*.03,h*.13);c.fillRect(hx+h*.045,hy-h*.03,h*.03,h*.13)}}
  if(turn){c.beginPath();c.ellipse(hx,hy,h*.07,h*.085,0,0,6.283);c.fill()}
  if(L.beard&&!turn){c.beginPath();c.ellipse(hx,hy+h*.05,h*.05,h*.035,0,0,Math.PI);c.fill()}
  if(o.glow){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(hx,hy,0,hx,hy,h*.5);g.addColorStop(0,'rgba(255,190,110,'+(.25*o.glow)+')');g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(hx-h*.5,hy-h*.5,h,h)}
  c.restore()}
function label111(c,x,y,t,size){c.save();c.font='600 '+Math.round(K86.h*(size||.028))+'px Georgia,serif';c.textAlign='center';c.fillStyle='rgba(244,232,206,.95)';c.shadowColor='#000';c.shadowBlur=6;c.fillText(t,x*K86.w,y*K86.h);c.restore()}
function sea111(c,y0,t,col){const W=K86.w,H=K86.h,g=c.createLinearGradient(0,y0*H,0,H);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,y0*H,W,H);c.strokeStyle='rgba(230,238,240,.22)';c.lineWidth=1.2;
  for(let i=0;i<26;i++){const yy=y0+(i/26)**1.6*(1-y0),ph=t*.6+i*1.7;c.beginPath();for(let k=0;k<=10;k++){const xx=((k/10+Math.sin(ph+i)*.03+i*.13)%1.2-.1)*W;const v=yy*H+Math.sin(k*1.3+ph)*2;k?c.lineTo(xx,v):c.moveTo(xx,v)}c.stroke()}}
function island111(c,y,x0,x1,col,ink,seed){const pts=[[x0,y]];const r=rng86(seed||5);for(let i=1;i<14;i++){const f=i/14;pts.push([x0+(x1-x0)*f,y-(.05+.07*Math.sin(f*Math.PI)+r()*.025)*(1-Math.abs(f-.5)*.6)])}pts.push([x1,y]);K86.shape(pts,col,ink,1.5,seed)}
function smoke111(c,x,y,t,n,a){for(let i=0;i<(n||7);i++){const f=((t*.12+i/(n||7))%1),yy=y-f*.22,xx=x+Math.sin(t*.7+i*1.9)*.008+f*.03;K86.ell(xx,yy,.008+f*.03,.006+f*.02,'rgba(200,200,205,'+((a??.35)*(1-f))+')')}}
PL86.plates['dp111-sea']=(c,w,h,t,u)=>{cam86(c,u,-.02,0,1,1.06);K86.sky([[0,'#2b3550'],[.38,'#c98a62'],[.52,'#f2c28c']]);K86.glow(.72,.44,.35,'rgba(255,210,150,A)',.55);
  island111(c,.52,.42,1.05,'#3f6b45','rgba(20,30,20,.8)',11);island111(c,.52,.62,.92,'#4f7d4f',null,12);{const g=c.createLinearGradient(0,.4*h,0,.53*h);g.addColorStop(0,'rgba(240,210,170,0)');g.addColorStop(1,'rgba(240,210,170,.22)');c.fillStyle=g;c.fillRect(0,.4*h,w,.13*h)}
  sea111(c,.52,t,['#5a7183','#1d2a36']);
  /* the bow and rail */K86.shape([[-.05,1.05],[-.05,.74],[.38,.8],[.66,.74],[.6,1.05]],'#2a1c12',INK,2.5,21);K86.line([[-.05,.72],[.66,.7]],5,'#4a3424',22);K86.line([[.58,.72],[.95,.6]],4,'#3a281a',23);
  for(let i=0;i<5;i++)K86.line([[.08+i*.12,.72],[.1+i*.12,.8]],2,'#3a281a',30+i);K86.line([[.05,.72],[.05,-.1]],7,'#2a1c12',40);K86.line([[.05,.02],[.6,.7]],1.2,'rgba(30,20,12,.7)',41);K86.line([[.05,.1],[-.2,.7]],1.2,'rgba(30,20,12,.7)',42);
  fig111(c,.33,.8,.28,look111('pc.founder'),{back:true,lit:.75,armL:.4,armR:.4})};
PL86.plates['dp111-chart']=(c,w,h,t,u)=>{cam86(c,u,0,.01,1.04,1.1);K86.sky([[0,'#1a120b'],[1,'#3a2614']]);K86.glow(.25,.2,.8,'rgba(255,180,90,A)',.45);
  c.save();c.translate(w*.5,h*.55);c.rotate(-.06);c.fillStyle='#d9c49a';c.fillRect(-w*.33,-h*.3,w*.66,h*.6);c.strokeStyle='rgba(90,60,30,.6)';c.lineWidth=2;c.strokeRect(-w*.33,-h*.3,w*.66,h*.6);c.restore();
  const coast=[[.25,.36],[.32,.42],[.36,.55],[.44,.62],[.52,.6],[.58,.5],[.66,.45],[.74,.5],[.78,.62]];K86.line(coast,3,'rgba(60,40,20,.85)',51);
  for(let i=0;i<6;i++)K86.line([[.3+i*.07,.66],[.33+i*.07,.7]],1,'rgba(60,90,120,.5)',60+i);
  const ring=[];const n=Math.max(2,Math.floor(2+u*22));for(let i=0;i<n;i++){const a=i/24*6.283;ring.push([.5+Math.cos(a)*.11,.5+Math.sin(a)*.08])}K86.line(ring,3.2,'rgba(120,20,15,.9)',70);
  const tip=ring[ring.length-1];const L=look111('pc.founder');K86.ell(tip[0]+.03,tip[1]+.06,.05,.03,rgb111(L.skin,.9),INK,2,-.4);K86.line([[tip[0],tip[1]],[tip[0]+.07,tip[1]-.1]],2.5,'#efe6d0',71)};
PL86.plates['dp111-crew']=(c,w,h,t,u)=>{cam86(c,u,0,0,1.02,1.05);K86.sky([[0,'#5b7896'],[.6,'#d7b48a']]);sea111(c,.6,t,['#6c8496','#2c3c4a']);island111(c,.6,.55,1.1,'#456f48',null,13);
  K86.shape([[-.1,1.1],[-.1,.66],[1.1,.66],[1.1,1.1]],'#3a2818',INK,2,80);K86.line([[-.1,.64],[1.1,.64]],6,'#5a4030',81);
  const s=shot86(),hi=(s&&s.cast111)||[],crew=DPI111_CREW;for(let i=0;i<crew.length;i++){const id=crew[i],on=hi.includes(id),x=.12+i*.127,L=look111(id);
    fig111(c,x,.93,on?.42:.36,L,{lit:on?1:.45,alpha:on?1:.6,glow:on?1:0,armL:.15,armR:on?.5:.15});if(on)label111(c,x,.93-(on?.42:.36)*1.04,cast111Name(id)||id,.03)}};
const DPI111_CREW=['crew.fray-tomas','crew.gil','crew.battista','crew.ines','crew.arkaitz','crew.samuel','crew.diego'];
/* new plates for the confirmed beats (B update 4, confirmed by Jessie 23 Nov 2026) */
PL86.plates['dp111-pair']=(c,w,h,t,u)=>{cam86(c,u,.01,0,1.02,1.05);K86.sky([[0,'#56688a'],[.55,'#e0b48a']]);K86.glow(.7,.5,.3,'rgba(255,210,150,A)',.4);sea111(c,.58,t,['#62798c','#25333f']);island111(c,.58,.5,1.05,'#467048',null,15);
  K86.shape([[-.1,1.1],[-.1,.7],[1.1,.66],[1.1,1.1]],'#3a2818',INK,2,82);K86.line([[-.1,.68],[1.1,.64]],6,'#5a4030',83);const s=shot86()||{},who=s.who111;
  if(s.stern111){for(let i=0;i<4;i++)fig111(c,.08+i*.06,.74,.12,look111(SOL111.crew[(i+1)%SOL111.crew.length]||'crew.gil'),{lit:.5,alpha:.7})}fig111(c,.34,.97,.5,look111('pc.founder'),{lit:who==='pc.founder'?1:.75,armL:.2,armR:.25});fig111(c,.64,.97,.48,look111('crew.gil'),{lit:who==='crew.gil'?1:.75,glow:who==='crew.gil'?.6:0,armL:.2,armR:who==='crew.gil'?.9+Math.sin(t*2)*.1:.2,bow:who==='crew.gil'&&s.sheep111?.12:0})};
PL86.plates['dp111-lower']=(c,w,h,t,u)=>{cam86(c,u,0,0,1.06,1.12);K86.sky([[0,'#6f86a2'],[.6,'#e6c08e']]);island111(c,.62,.55,1.05,'#4a7a4b',null,16);for(const x of[.66,.72,.78,.86])smoke111(c,x,.52,t+x*9,6,.3);
  sea111(c,.62,t,['#6a8aa0','#25394a']);K86.line([[-.1,.74],[1.1,.72]],6,'#5a4030',84);const k=Math.min(1,u*2.2);fig111(c,.36,1.02,.62,look111('pc.founder'),{lit:.95,armR:2.6-k*1.9,armL:.25});
  const ax=.36+.08,ay=1.02-.62*.76;K86.line([[ax+.02,ay+(.62*.3)*(k)],[ax+.1-k*.05,ay-.06+k*.2]],5,'#7a5a2a',85)};
PL86.plates['dp111-single']=(c,w,h,t,u)=>{cam86(c,u,.02*(u-.5),0,1.04,1.04);K86.sky([[0,'#506680'],[.6,'#cfa47e']]);K86.line([[.08,0],[.08,.9]],9,'#2a1c12',86);K86.line([[.08,.08],[1.1,.5]],1.4,'rgba(30,20,12,.7)',87);
  K86.shape([[-.1,1.1],[-.1,.74],[1.1,.74],[1.1,1.1]],'#3d2a1a',INK,2,88);for(let i=0;i<4;i++)K86.shape([[.15+i*.22,.86],[.3+i*.22,.86],[.3+i*.22,.9],[.15+i*.22,.9]],'#2a1c12',null,0,89+i);/* coiled lines, hatch covers */
  const s=shot86()||{},id=(s.cast111||[])[0],res=s.mood111==='resist',L=look111(id);const diego=id==='crew.diego';fig111(c,.62,1,.58,L,{lit:1,back:diego,armL:res?.9:.25,armR:res?.9:1.4+Math.sin(t*2.4)*.15,bow:res?-.04:.06});
  /* B's acting: what each one wants shows before they say it */const hx=.62+.06,hy=1-.58*.5;if(id==='crew.ines')K86.ell(hx+.01,hy,.025,.03,'#b89a62',INK,1.5);else if(id==='crew.arkaitz'){K86.line([[hx-.05,hy-.02],[hx+.06,hy+.01]],4,'#5a3a1e',170);K86.line([[hx+.04,hy-.04],[hx+.04,hy+.05]],3,'#3a2a1a',171)}
  else if(id==='crew.battista'){for(let i=0;i<3;i++)K86.line([[hx-.01+i*.008,hy-.01],[hx-.01+i*.008,hy-.04-(i===Math.floor(t*1.5)%3?.01:0)]],3,rgb111(L.skin),172+i)}else if(id==='crew.fray-tomas')K86.shape([[hx-.05,hy+.01],[hx+.03,hy+.01],[hx+.04,hy+.05],[hx-.06,hy+.05]],'#e8dcc0',INK,1.5,175);
  else if(id==='crew.samuel'){K86.ell(hx-.015,hy-.02,.012,.008,'rgba(220,230,240,.6)',INK,1);K86.ell(hx+.012,hy-.02,.012,.008,'rgba(220,230,240,.6)',INK,1)}
  fig111(c,.2+u*.08,1.02,.5,look111('pc.founder'),{lit:.6,back:true,stride:Math.sin(t*4)*.5});if(id)label111(c,.62,1-.58*1.04,cast111Name(id)||id,.03)};
PL86.plates['dp111-caravel']=(c,w,h,t,u)=>{cam86(c,u,0,0,1,1.05);K86.sky([[0,'#7f9cb4'],[.55,'#ead2a6']]);sea111(c,.5,t,['#6a8aa0','#2a3d4c']);const x=.62+u*.12,turn=Math.min(1,u*1.5);
  K86.shape([[x-.12+turn*.04,.5],[x+.12-turn*.04,.5],[x+.09-turn*.03,.55],[x-.09+turn*.03,.55]],'#3a2414',INK,2,140);K86.line([[x,.5],[x,.3]],3,'#2a1c12',141);K86.shape([[x,.31],[x+.07-turn*.05,.36],[x,.44]],'#e8dcc0',INK,1.5,142);K86.shape([[x-.06,.33],[x,.33],[x,.44],[x-.07,.45]],'#d8ccb0',INK,1.5,143);
  K86.shape([[0,.74],[1,.7],[1,1],[0,1]],'#d8c79a',null,0,144);for(let i=0;i<3;i++)fig111(c,.2+i*.09,.96,.3,look111([ 'pc.founder','crew.gil',SOL111.crew[2]||'crew.gil'][i]),{back:true,lit:.7})};
PL86.plates['dp111-glass']=(c,w,h,t,u)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const sw=Math.sin(t*.9)*.006,cx=.5+sw,cy=.5,R=.42;c.save();c.beginPath();c.ellipse(cx*w,cy*h,R*h*1.05,R*h,0,0,6.283);c.clip();
  K86.sky([[0,'#9fb8c8'],[.6,'#d8d2b8']]);K86.shape([[0,.62],[.2,.38],[.45,.3],[.7,.34],[1,.42],[1,1],[0,1]],'#4c7a4a',INK,2,90);
  for(let i=0;i<5;i++)K86.line([[.16,.47+i*.035],[.44,.44+i*.035]],2.4,'rgba(90,70,40,.75)',91+i);/* terraces, cut and kept */
  const houses=[[.55,.45],[.61,.47],[.67,.44],[.73,.46]];for(const [hx,hy] of houses){K86.ell(hx,hy,.026,.018,'#6b5a3a',INK,1.5);K86.ell(hx,hy-.013,.028,.012,'#5f7a3c',null)}/* turf-roofed round houses */
  houses.forEach(([hx,hy],i)=>smoke111(c,hx+.004,hy-.03,t+i*2.3,7,.45));/* exactly four smokes */
  for(let i=0;i<5;i++)K86.ell(.26+i*.035,.41-i*.006,.011,.007,'#e8e0d0',INK,1);/* goats on the upper terrace */
  K86.shape([[0,.7],[1,.66],[1,1],[0,1]],'#d8c79a',null,0,95);sea111(c,.78,t,['#6f93a6','#3a5566']);
  c.restore();c.strokeStyle='#1b140d';c.lineWidth=h*.03;c.beginPath();c.ellipse(cx*w,cy*h,R*h*1.05,R*h,0,0,6.283);c.stroke()};
PL86.plates['dp111-boat']=(c,w,h,t,u)=>{const s=shot86()||{},sub=s.sub111||'';cam86(c,u,0,-.02,1,1.08);K86.sky([[0,'#7f9cb4'],[.5,'#e9cfa4']]);island111(c,.48,-.05,1.05,'#4a7a4b',INK,14);
  treeline111(c,.47,'#2f4a30');for(const x of[.5,.56,.62,.7])smoke111(c,x,.4,t+x*7,6,.3);K86.shape([[0,.52],[1,.5],[1,.56],[0,.58]],'#e0cf9e',null,0,120);sea111(c,.56,t,['#6a8aa0','#25394a']);
  if(sub==='watch'){const k=Math.min(1,u*2);fig111(c,.74,.47,.07,{skin:[.5,.36,.26],hair:[.1,.08,.06],top:[.45,.36,.26],bot:[.35,.28,.2]},{alpha:.85*k,lit:.55})}/* the watcher at the treeline, unnamed */
  K86.shape([[.2,1.05],[.24,.8],[.76,.8],[.8,1.05]],'#4a3020',INK,2.5,121);const row=Math.sin(t*2.2),crew=SOL111.crew.filter(id=>id!=='crew.fray-tomas').slice(0,4);
  crew.forEach((id,i)=>{const x=.32+i*.12,L=look111(id),mask=id==='crew.samuel'&&(sub==='mask'&&u>.35||sub==='watch'),point=sub==='watch'&&id===(s.who111||'');fig111(c,x,.86,.2,L,{back:true,lit:.7,armL:.8+row*.3,armR:point?2.6:.8+row*.3});
    if(mask)K86.shape([[x-.012,.86-.2*.9],[x+.012,.86-.2*.9],[x+.014,.86-.2*.84],[x-.014,.86-.2*.84]],'#d8d0bc',INK,1,150+i);if(sub!=='buckle'||i){K86.line([[x-.06,.8],[x-.16,.9+row*.04]],3,'#2a1c12',130+i);K86.line([[x+.06,.8],[x+.16,.9-row*.04]],3,'#2a1c12',140+i)}});
  if(sub==='buckle'){const L=look111('pc.founder'),k=Math.min(1,u*1.6);fig111(c,.5,1.08,.5,L,{lit:.95,armL:.25+k*.35,armR:.3+Math.sin(t*3)*.05,bow:.12});const by=1.08-.5*.5;K86.line([[.43,by],[.57,by]],5,'#2a1a10',160);
    K86.line([[.56,by],[.66,by+.22]],4,'#b8b8c0',161);if(u>.55)K86.line([[.45,by],[.42,by+.09]],4,'#a8a8b0',162)/* sword, then dagger */}};
/* ---- beat data: Claude B's story/scenes/dark-path-intro.json (B M0 drop; B's lines and beat timing used exactly). The same file is embedded
   at build time as the default so the intro also plays offline before the file is cached. Sol adds STAGING only (DPI111_STAGE). ---- */
const DPI111_DEFAULT={"version":1,"author":"Claude B","for":"Sol (staging, animation, cinematic), Claude A (route start, objective, input handover)","status":"Beats and lines PROPOSED for Jessie review. Decisions marked CONFIRMED were made by Jessie on 23 Nov 2026.","confirmed":["Ship only: the robbery and the stolen name come through lines, not a flashback.","What decides Mateo: the work already done, and too few people to keep it.","Gil is in from the start; the rest vary."],"rules":["Skippable on first play (plan section 10). Skip lands at the handover state with the dp.intro.05 choice defaulted to “nothing” unless already chosen.","Back/Menu/Skip work throughout; interruption cleans up poses, the boat, timers and held input.","No new music or art requirements beyond local assets."],"estimatedDurationSec":112,"beats":[{"beatId":"dp.intro.01-dawn","place":"the caravel’s deck at first light, the island low on the horizon","camera":"Wide from the bow, slow push toward Mateo at the rail. Grey sea, the island a dark green shoulder.","acting":"Mateo alone, still, the charter folded in his fist. He does not look at it.","lines":[],"durationSec":6,"music":"dark-raise (existing tag) at low level"},{"beatId":"dp.intro.02-gil","place":"the rail","camera":"Two-shot, Gil enters frame from behind. Hold on Mateo’s face when Gil uses the real name.","acting":"Gil leans on the rail too close. Mateo does not turn.","lines":[{"speaker":"crew.gil","text":"Valle de la Ceniza. Says so on your paper, anyway."},{"speaker":"crew.gil","text":"Two wagons, Mateo. Two wagons and a chest, and you still owe me half of it.","gesture":"swagger"},{"speaker":"crew.gil","text":"Don Álvaro. Sorry. I’ll practise."},{"speaker":"pc.founder","text":"Practise quietly."}],"durationSec":14},{"beatId":"dp.intro.03-shore","place":"Mateo’s view through Battista’s spyglass","camera":"Spyglass iris. Three slow holds: terraced barley on a hill; goats on the upper slope; four threads of smoke from round houses. Then a figure in a doorway (Willa, unrecognisable at this distance).","acting":"Battista hands over the glass, names what he sees like a buyer.","lines":[{"speaker":"crew.battista","text":"Terraces. Somebody has been working that hill for a hundred years."},{"speaker":"pc.founder","text":"Four fires."},{"speaker":"crew.battista","text":"Four houses. Twenty people, maybe. Fewer."},{"speaker":"pc.founder","text":"Someone has done the hard work.","gesture":"resolve"},{"speaker":"pc.founder","text":"And there are too few of them to keep it."}],"durationSec":20,"note":"CONFIRMED (Jessie 23 Nov 2026): the work already done is what decides him. This is Mateo’s own idea; no Crown official, captain or employer gives the order."},{"beatId":"dp.intro.04-crew","place":"the ship’s waist, the crew at their bundles","camera":"Mateo walks the length of the waist; each crew member gets a short single, then he moves on. Lantern still swinging from the night.","acting":"Each one shows what they want before they say it: Inés holds a seed bag, Arkaitz checks a crossbow, Battista counts on his fingers, Fray Tomás has his book open, Samuel cleans spectacles, Diego watches the island and not Mateo.","lines":[{"speaker":"crew.ines","text":"Land in a name I can keep. You promised me that on the dock."},{"speaker":"crew.arkaitz","text":"If there are people, there is fighting. Fighting costs extra."},{"speaker":"crew.battista","text":"A worked island sells better than a wild one."},{"speaker":"crew.fray-tomas","text":"If there are souls on that hill, Don Álvaro, they are ours to save. Not ours to take."},{"speaker":"crew.samuel","text":"Fires mean people. People mean sickness, or none. Let me go up first and look."},{"speaker":"crew.diego","text":"Fifty years ago they left six men on that beach. Nobody came back for them. I would like to know why before we climb that hill."}],"durationSec":38,"crewStance":{"crew.gil":"in (CONFIRMED)","crew.battista":"can be bought","crew.arkaitz":"can be bought","crew.ines":"wants land, will take it if it is hers","crew.fray-tomas":"resists: wants souls, not land","crew.samuel":"resists: caution, the sickness","crew.diego":"resists: his father was one of the six"}},{"beatId":"dp.intro.05-choice","place":"the stern, Gil and Mateo apart from the others","camera":"Over-shoulder on Gil; choice triangle over Mateo’s close-up. Controller choice, B is not available here (it is a cinematic choice; Skip/Menu still work).","acting":"Gil lowers his voice. The crew are visible small behind them.","lines":[{"speaker":"crew.gil","text":"So. What do we tell them?"}],"choices":[{"choiceId":"dp.intro.tell.truth","slot":"top","intent":"say it openly","text":"The truth. We’re taking it.","response":[{"speaker":"crew.gil","text":"Ha. Arkaitz will want it in writing. The friar will want it in Latin."}],"effects":{"crewKnows":"plan","standing":{"settlers":2},"regard":{"crew.fray-tomas":-5,"crew.diego":-5,"crew.arkaitz":3,"crew.battista":3}}},{"choiceId":"dp.intro.tell.lie","slot":"left","intent":"hide behind the charter","text":"We tell them it’s empty, like the paper says.","response":[{"speaker":"crew.gil","text":"They have eyes, Mateo. Diego has very good eyes."}],"effects":{"crewKnows":"lie","fact":"f.dp.toldCrewEmpty","note":"Diego and Samuel each get a later scene where they confront the lie."}},{"choiceId":"dp.intro.tell.nothing","slot":"right","intent":"keep it to himself","text":"Nothing. We land, and we see.","response":[{"speaker":"crew.gil","text":"That is a plan the way a coin is a supper."}],"effects":{"crewKnows":"nothing","regard":{"crew.gil":-3}}}],"durationSec":12},{"beatId":"dp.intro.06-boat","place":"the ship’s boat, rowing in","camera":"Low on the water. Mateo buckles the sword and slides the dagger into his belt (the route-start grant made visible; inventory already holds them).","acting":"Oars, spray. Arkaitz watches the treeline. Fray Tomás crosses himself. Samuel ties a cloth over his mouth before anyone else does.","lines":[{"speaker":"crew.diego","text":"Someone is watching from the trees."},{"speaker":"pc.founder","text":"Let them watch."}],"durationSec":12,"contact":"No gameplay contact events. Weapons are props until control returns."},{"beatId":"dp.intro.07-landing","place":"the shingle beach below the vale","camera":"Ship’s boat grinds onto shingle. The caravel already turning away behind them (it will not wait). Rise to show the vale, the four round houses, figures at doors. Settle behind Mateo at gameplay height.","acting":"The crew spread out behind him. Nobody from the houses comes down.","lines":[{"speaker":"crew.gil","text":"Fourteen of them, by Battista’s count. How do you want them?"},{"speaker":"pc.founder","text":"Alive, if they come quietly. Dead, if they do not."}],"durationSec":10,"handover":{"objective":"Kill or take the Originals","note":"Matches the existing Dark Path list (taking a house). Control returns on the beach with sword and dagger in inventory, nothing equipped, camera behind Mateo, no input held."}}]};
let DPI111_SCENE=DPI111_DEFAULT;SOL111.crew=DPI111_CREW.slice();SOL111.crewKnows=null;SOL111.house=null;SOL111.scene={state:'embedded',src:'story/scenes/dark-path-intro.json'};
function dpi111SceneOk(j){return !!(j&&Array.isArray(j.beats)&&j.beats.length&&j.beats.every(b=>b&&typeof b.beatId==='string'))}
function dpi111SceneLoad(){/* B's intro JSON is embedded at build time by splice.py: no runtime fetch (offline rule) */if(!dpi111SceneOk(DPI111_SCENE))SOL111.scene.state='invalid';return SOL111.scene.state}
try{dpi111SceneLoad()}catch(_){}
function dpi111Beats(){let b=DPI111_SCENE?DPI111_SCENE.beats:[];try{b=HH.filter('darkIntro:beats',b)||b}catch(_){}return b}
/* Sol's staging per B beat (plates, shot split as a share of B's durationSec, which B lines each shot carries). Unknown beat ids get a generic split. */
const DPI111_STAGE={
  'dp.intro.01-dawn':[{plate:'dp111-sea',w:1,lines:[]}],
  'dp.intro.02-gil':[{plate:'dp111-pair',w:.5,lines:[0,1]},{plate:'dp111-pair',w:.5,lines:[2,3],face:'pc.founder'}],
  'dp.intro.03-shore':[{plate:'dp111-glass',w:.3,lines:[0,1]},{plate:'dp111-glass',w:.3,lines:[2]},{plate:'dp111-lower',w:.4,lines:[3,4]}],
  'dp.intro.04-crew':'perLine',
  'dp.intro.05-choice':[{plate:'dp111-pair',w:.5,lines:[0],stern:true}],
  'dp.intro.06-boat':[{plate:'dp111-boat',sub:'buckle',w:.35,lines:[]},{plate:'dp111-boat',sub:'mask',w:.25,lines:[],requires:'crew.samuel'},{plate:'dp111-boat',sub:'watch',w:.4,lines:[0,1],pair:true}],
  'dp.intro.07-landing':[{plate:'dp111-caravel',w:.4,lines:[]},{world:'landing',w:.6,lines:[0,1]}]};
const DPI111_PLATE_GUESS=[[/dawn|rail/,'dp111-sea'],[/gil|choice|stern/,'dp111-pair'],[/shore|glass/,'dp111-glass'],[/crew|waist/,'dp111-single'],[/boat|row/,'dp111-boat'],[/land/,'dp111-caravel']];
/* who is aboard: A's route:intro ev.cast lists the crew with a living person; otherwise the living crew. Gil is always in (B, CONFIRMED). */
function dpi111Crew(o){let ids=o&&o.cast&&typeof o.cast==='object'?Object.keys(o.cast).filter(id=>DPI111_CREW.includes(id)):DPI111_CREW.filter(id=>id==='crew.gil'||cast111EntOf(id));if(!ids.includes('crew.gil'))ids.unshift('crew.gil');return ids}
function dpi111Name(id){return cast111Name(id)||id}/* the founder shows as "Álvaro"; B's own lines may say "Mateo" (Gil's slips are B's script) */
function dpi111Line(l){if(!l)return undefined;const t=String(l.text||'');return l.speaker?dpi111Name(l.speaker)+': “'+t+'”':t}
function dpi111HouseCentres(){return (VALE63.structures||[]).filter(s=>s&&!s.removed).map(s=>({x:s.x+(s.W||4)/2,z:s.z+(s.D||4)/2,y:s.y,name:s.name,s}))}
function dpi111World(dur,tag,c1,c2){const H=dpi111HouseCentres();let cx=P.x+8,cz=P.z;if(H.length){cx=H.reduce((a,h)=>a+h.x,0)/H.length;cz=H.reduce((a,h)=>a+h.z,0)/H.length}
  const fx=cx-P.x,fz=cz-P.z,fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl,hy=P.y+1.5;
  const a=[P.x-ux*5.5-uz*2.4,Math.max(P.y+2.6,(surfY(P.x-ux*5.5,P.z-uz*5.5)??P.y)+1.6),P.z-uz*5.5+ux*2.4],b=[P.x-ux*3,P.y+2.1,P.z-uz*3];
  return {keys:[{p:a,l:[P.x+ux*6,hy,P.z+uz*6]},{p:b,l:[P.x+ux*10,hy,P.z+uz*10]}],dur,cut:'fade',tag,caption:c1||'',caption2:c2,toGame:true,fov:[46,60],face:[Math.atan2(-fx,-fz),-.06]}}
function dpi111Stance(b,id){const s=b&&b.crewStance&&b.crewStance[id];return /resist/i.test(String(s||''))?'resist':'want'}
/* shots for beats [from,to): absent crew drop their lines (and a 'pair' shot drops its reply too), shots that 'require' an absent person drop */
function dpi111Shots(from,to){const out=[],crew=SOL111.crew,on=id=>!id||id==='pc.founder'||!/^crew\./.test(id)||crew.includes(id);const beats=dpi111Beats();
  for(let bi=from;bi<Math.min(to,beats.length);bi++){const b=beats[bi],L=Array.isArray(b.lines)?b.lines:[],D=+b.durationSec||8;let st=DPI111_STAGE[b.beatId];
    if(st==='perLine')st=L.map((l,i)=>({plate:'dp111-single',w:1/Math.max(1,L.length),lines:[i],single:l.speaker}));
    if(!st){const plate=(DPI111_PLATE_GUESS.find(([re])=>re.test(b.beatId))||[])[1]||'dp111-sea',n=Math.max(1,Math.ceil(L.length/2));st=[];for(let i=0;i<n;i++)st.push({plate,w:1/n,lines:[i*2,i*2+1].filter(k=>k<L.length)})}
    st.forEach((sh,si)=>{if(sh.requires&&!on(sh.requires))return;if(sh.single&&!on(sh.single))return;let ls=sh.lines.map(k=>L[k]).filter(Boolean);
      if(sh.pair&&ls.length&&!on(ls[0].speaker))ls=[];ls=ls.filter(l=>on(l.speaker));const dur=D*sh.w,tag=b.beatId+'.'+si;
      if(sh.world){out.push(dpi111World(dur,tag,dpi111Line(ls[0]),dpi111Line(ls[1])));return}
      out.push(plateShot86(sh.plate,dur,{tag,caption:dpi111Line(ls[0])||'',caption2:dpi111Line(ls[1]),cast111:sh.single?[sh.single]:[],who111:sh.face||(ls[0]&&ls[0].speaker)||null,mood111:sh.single?dpi111Stance(b,sh.single):null,sub111:sh.sub,stern111:!!sh.stern}))})}
  return out}
function dpi111ChoiceIdx(){return dpi111Beats().findIndex(b=>b&&Array.isArray(b.choices)&&b.choices.length)}
/* play: part one up to Gil's question, the crewKnows choice, part two (Gil's response, the boat, the landing).
   Skip (B's rule): skipping lands at the handover with crewKnows defaulted to "nothing" unless already chosen. Interruption cleans up the same way. */
function dpi111Play(o){o=o||{};if(!running||!campaignOn70())return false;SOL111.route='dark';SOL111.intro={route:'dark',seen:0,handed:0};SOL111.crew=dpi111Crew(o);SOL111.crewKnows=null;
  try{if(typeof OPEN105!=='undefined')OPEN105.hold=false}catch(_){}if(S.cine84===false&&!o.force){dpi111Choice(()=>dpi111Handover('setting-off'));return true}
  const ci=dpi111ChoiceIdx(),cut=ci<0?dpi111Beats().length:ci+1,gen=startGeneration105;SOL111.part=1;
  const ok=cine84Play('cin-dp111-ship',dpi111Shots(0,cut),{title:'The Dark Path',subtitle:'Easy land',titleAt:1,titleDur:4,skippable:true,onEnd:r=>{SOL111.lastEnd=r;if(gen!==startGeneration105||!running||r==='replaced'){SOL111.playing=false;return}
    if(r!=='done'){SOL111.playing=false;dpi111Handover(r);return}if(ci<0){dpi111Part2(cut,gen,null);return}dpi111Choice(ch=>dpi111Part2(cut,gen,ch))}});
  SOL111.playing=!!ok;if(!ok)dpi111Handover('unplayable');return ok}
function dpi111Part2(from,gen,ch){try{releaseHeldInput();PAD61.neutral=true}catch(_){}if(gen!==startGeneration105||!running){SOL111.playing=false;return}SOL111.part=2;
  const b=dpi111Beats()[from-1],shots=[];if(ch&&Array.isArray(ch.response)&&ch.response.length){const R=ch.response;shots.push(plateShot86('dp111-pair',(+b.durationSec||12)*.5,{tag:b.beatId+'.response',caption:dpi111Line(R[0]),caption2:dpi111Line(R[1]),who111:R[0].speaker,stern111:true}))}
  const ok=cine84Play('cin-dp111-landing',shots.concat(dpi111Shots(from,99)),{skippable:true,onEnd:r=>{SOL111.playing=false;SOL111.lastEnd=r;if(gen!==startGeneration105||!running||r==='replaced')return;dpi111Handover(r)}});if(!ok){SOL111.playing=false;dpi111Handover('unplayable')}}
/* the crewKnows choice: a normal #screen panel, so pad focus, mouse and touch work as in every other choice. Prompts come from {keys}.
   No Back option (B: a cinematic choice), but Skip still works and defaults to "nothing". */
/* crewKnows: A's ev.choose(v) saves route.crewKnows once and emits city:route {kind:'crewKnows'}. Sol keeps a copy for its own acting only. */
function dpi111SetKnows(v,choiceId,defaulted){SOL111.crewKnows=['plan','lie','nothing'].includes(v)?v:null;SOL111.knowsHow={choiceId:choiceId||null,defaulted:!!defaulted};const ev=SOL111.ev;
  if(ev&&typeof ev.choose==='function'&&SOL111.crewKnows){try{ev.choose(SOL111.crewKnows)}catch(err){try{logErr&&logErr(err&&err.message,'dpi111choose')}catch(_){}}}}
function dpi111Choice(done){const b=dpi111Beats()[dpi111ChoiceIdx()],chs=b&&b.choices;if(!chs){done(null);return}try{releaseHeldInput()}catch(_){}
  inMenu=true;paused=true;try{setHud(false)}catch(_){}const k=keysFill111('{keys}.',keys111('choose')),q=(b.lines||[]).slice(-1)[0];SOL111.choosing=true;SOL111.mapHidden=true;dpi111MapHide(true);
  showScreen('<div class="panel" id="dp111choice"><h2>'+htmlText67(q?dpi111Line(q):'')+'</h2>'+(k?'<p class="dp111k">'+htmlText67(k)+'</p>':'')+chs.map((c,i)=>'<button class="btn" data-dp111="'+i+'">'+htmlText67(String(c.text||''))+'</button>').join('')+'<button class="btn dp111skip" data-dp111skip="1">Skip scene</button></div>');
  try{const f=scr.querySelector('[data-dp111]');if(f&&input106()==='pad')padFocus(f)}catch(_){}
  for(const btn of scr.querySelectorAll('[data-dp111]'))btn.onclick=e=>{e.stopPropagation();if(!SOL111.choosing)return;SOL111.choosing=false;const c=chs[+btn.dataset.dp111]||{};
    hideScreen();inMenu=false;paused=false;try{setHud(true)}catch(_){}document.body.classList.remove('sol111choose');dpi111SetKnows(c.effects&&c.effects.crewKnows,c.choiceId,false);done(c)};
  const sk=scr.querySelector('[data-dp111skip]');if(sk)sk.onclick=e=>{e.stopPropagation();if(!SOL111.choosing)return;dpi111Handover('skipped')}}
/* the handover: no lingering pose, cover, held input or timer; then A's ev.done() (once) returns control with nothing equipped
   and opens the Dark Path notebook. Without an A event (preview/QA) Sol holsters and selects an empty slot itself. */
function dpi111Handover(reason){SOL111.playing=false;if(SOL111.choosing){SOL111.choosing=false;try{hideScreen();inMenu=false;paused=false;setHud(true)}catch(_){}}
  if(!SOL111.crewKnows)dpi111SetKnows('nothing',null,true);/* B: skip/interrupt defaults the choice to "nothing" unless already chosen */
  try{releaseHeldInput()}catch(_){}try{PAD61.neutral=true;PAD.prev=[]}catch(_){}try{if(typeof uncover105==='function')uncover105();const f=document.getElementById('fade105');if(f){f.style.transition='none';f.style.opacity='0'}}catch(_){}
  try{if(typeof OPEN105!=='undefined')OPEN105.hold=false}catch(_){}document.body.classList.remove('cine84','cine84out','sol111choose','sol111cine');SOL111.mapHidden=false;dpi111MapHide(false);
  SOL111.intro=Object.assign(SOL111.intro||{route:'dark'},{seen:1,handed:dayCount,how:reason});
  const ev=SOL111.ev;SOL111.ev=null;
  if(ev&&typeof ev.done==='function'){try{ev.done({crewKnows:SOL111.crewKnows})}catch(err){try{logErr&&logErr(err&&err.message,'dpi111done')}catch(_){}}}
  else{try{CB.holster=true;const e=hotbar.findIndex(id=>!id);if(e>=0){sel=e;refreshHotbar()}}catch(_){}}
  try{HH.run('sol:introHandover',{route:'darkPath',reason,crewKnows:SOL111.crewKnows,crew:SOL111.crew.slice(),gen:startGeneration105})}catch(_){}}
{const st=document.createElement('style');st.id='sol111css';st.textContent=`#dp111choice .dp111k{opacity:.75;font-size:.9em;margin:.2em 0 .6em}#dp111choice .btn{display:block;width:100%;margin:.35em 0;text-align:left}
body.sol111cine #obj837,body.sol111cine #qg837,body.sol111cine #compass837{display:none!important}
body.sol111choose::before{content:'';position:fixed;inset:0;z-index:9;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,rgba(26,18,14,.86),rgba(6,4,3,.97))}/* the choice sits on a dark stage, not over the live world *//* the First Light card and quest guide step aside during Sol's cinematics and the crewKnows choice */
/* the corner minimap ([MINIMAP v111] block) is hidden during Sol's cinematics and the crewKnows choice */
body.cine84 #mm111,body.sol111cine #mm111,body.cine84 [id*=minimap],body.cine84 [class*=minimap],body.sol111cine [id*=minimap],body.sol111cine [class*=minimap]{visibility:hidden!important}`;document.head.appendChild(st)}
function dpi111MapHide(on){document.body.classList.toggle('sol111cine',on);document.body.classList.toggle('sol111choose',on&&!!SOL111.choosing&&!CINE84.on);try{const M=HH.minimap111;if(M&&typeof M.hold==='function')M.hold('sol-cine',!!on)}catch(_){}/* [MINIMAP v111] hold during Sol's intro, choice, ending and succession scenes */}
HH.on('tick:after',function(){const on=!!(CINE84.on||SOL111.choosing),ch=on&&!!SOL111.choosing&&!CINE84.on;if(on!==!!SOL111.mapHidden||ch!==document.body.classList.contains('sol111choose')){SOL111.mapHidden=on;dpi111MapHide(on)}},{id:'sol-dpi111-maphide',owner:'sol',order:111});
/* the consumer of A's route:intro (Claude A v112). A replays it on load until intro:darkPath:seen is set. */
HH.on('route:intro',function(ev){try{if(!ev||ev.handled||ev.route!=='darkPath'||!running)return;if(SOL111.playing||SOL111.choosing)return;ev.handled=true;SOL111.ev=ev;
  if(!dpi111Play(ev)&&SOL111.ev)dpi111Handover('unplayable')}catch(err){try{logErr&&logErr(err&&err.message,'dpi111intro')}catch(_){}if(SOL111.ev&&!SOL111.playing)dpi111Handover('error')}},{id:'sol/dpi111:route-intro',owner:'sol',order:111});
HH.on('startGame:before',function(){SOL111.route=null;SOL111.intro=null;SOL111.crewKnows=null;SOL111.ev=null;SOL111.choosing=false;SOL111.playing=false;SOL111.part=0},{id:'sol-dpi111-start',owner:'sol',order:111});
HH.on('extLoad:filter',function(r){SOL111.route=null;SOL111.intro=null;SOL111.crewKnows=null;SOL111.ev=null;SOL111.choosing=false;SOL111.playing=false;return r},{id:'sol-dpi111-load',owner:'sol',order:111});/* nothing of Sol's intro is saved: A saves crewKnows and intro:darkPath:seen; an older Sol-preview save's d.sol111 is ignored */
HH.solIntro111={play:dpi111Play,beats:()=>JSON.parse(JSON.stringify(dpi111Beats())),setBeats(b){if(!Array.isArray(b)||!b.length)return false;DPI111_BEATS=JSON.parse(JSON.stringify(b));return true},state:()=>({route:SOL111.route,intro:SOL111.intro,playing:SOL111.playing,choosing:!!SOL111.choosing,lastEnd:SOL111.lastEnd,crewKnows:SOL111.crewKnows,knowsHow:SOL111.knowsHow||null,crew:SOL111.crew.slice(),cityCrewKnows:HH.city112&&HH.city112.crewKnows?HH.city112.crewKnows():null}),crew:DPI111_CREW};
/* ===== [DARKINTRO v111] END · sol ===== */
/* ===== [ENDINGS v111] BEGIN · the three endings, their variants and the succession reactions · sol =====
   ENDING SELECTION IS NOT HERE. Rebased on Claude A v112: HH.city112.canonicalDeath records the ending (CAMPAIGN-500 §7 rule in
   HollowCity112.selectEnding), saves, then runs HH.run('ending:play', ev) with ev = {ending, variant, sick, killer, helpers, refused,
   returnsAsPale, handled, done}. Sol consumes it: ev.handled = true, plays, and calls ev.done() exactly once (A then opens succession).
   Variants exactly as B's 'For Sol': Pale normal and gentle; each Original's method (story/cast.json ifKiller.how, 14 staged plates);
   sickness; sick variants of Pale and Originals; the founder's return as a Pale knocking at the heir's door (returnsAsPale).
   Succession reactions follow A's stages died → choosing → handover → complete (city:succession phase complete): the heir's
   short scene, and the household's acting. Previews (?preview111 / QA only) write no state. */
const END111={last:null};
/* A passes person IDs ('uid:<dna uid>'); Sol's plates use B's cast IDs. A carries the cast ID on the person (e.v.castId112). */
function end111Cast(id){if(!id)return null;id=String(id);if(!/^uid:/.test(id))return cast111Canon(id);try{const e=typeof byPid112==='function'?byPid112(id):null;if(e===P)return FAM.castId112||'pc.founder';const c=cast111Cid(e);if(c)return c}catch(_){}return id}
function end111Name(id){if(id&&/^uid:/.test(id)){try{const e=byPid112(id);if(e&&e.v&&e.v.name)return e.v.name}catch(_){}}return (id&&cast111Name(id))||(id?'{'+id+'}':'{killer}')}
function end111Look(id){return id?look111(id):{skin:[.5,.38,.28],hair:[.1,.08,.06],top:[.5,.4,.3],bot:[.35,.28,.2],ghost:true}}
function night111(c,t){K86.sky([[0,'#05070d'],[.7,'#141a24'],[1,'#1c1a18']]);K86.glow(.8,.15,.25,'rgba(200,210,255,A)',.15);for(let i=0;i<40;i++){const r=rng86(i+500);K86.ell(r(),r()*.5,.0016,.0016,'rgba(230,235,255,'+(.4+.4*Math.sin(t*2+i))+')')}}
function treeline111(c,y,col){const pts=[[-.05,1.05],[-.05,y]];for(let i=0;i<=24;i++){const r=rng86(i+700);pts.push([i/24,y-.04-r()*.08])}pts.push([1.05,y],[1.05,1.05]);K86.shape(pts,col,null,0,7)}
function pale111(c,x,y,s,a,t){const L={skin:[.86,.86,.84],hair:[.8,.8,.78],top:[.78,.78,.76],bot:[.7,.7,.68]};fig111(c,x+Math.sin(t*3+x*30)*.002,y,s,L,{alpha:a,lit:.55,bow:.15,armL:.5,armR:.5})}
const END111_P=PL86.plates;
END111_P['end111-pale-door']=(c,w,h,t,u)=>{K86.sky([[0,'#1a120c'],[1,'#3a2414']]);K86.glow(.3,.4,.6,'rgba(255,170,90,A)',.4);K86.shape([[.62,.15],[.86,.15],[.86,.95],[.62,.95]],'#2a1c12',INK,3,10);
  K86.ell(.4,.78,.09,.03,'#4a3424',INK,2);/* the empty place at the table */fig111(c,.22,.92,.38,end111Look(END111.cur&&END111.cur.successor&&END111.cur.successor.id),{lit:.8,armL:.2,armR:.6})};
END111_P['end111-pale-search']=(c,w,h,t,u)=>{K86.sky([[0,'#56627a'],[.6,'#c8a882']]);treeline111(c,.6,'#203222');K86.shape([[0,.8],[1,.78],[1,1],[0,1]],'#3a3a2a',null,0,11);
  for(let i=0;i<4;i++){const x=.2+i*.18;fig111(c,x,.9,.28,end111Look(['orig.willa-reed','crew.gil','crew.samuel','orig.toma-fen'][i]),{lit:.7,armR:2.4});K86.flame(x+.05,.62,.02,t,i)}};
END111_P['end111-orig-approach']=(c,w,h,t,u)=>{cam86(c,u,0,0,1,1.06);K86.sky([[0,'#2c2a36'],[.7,'#8a6a52']]);K86.shape([[0,.78],[1,.76],[1,1],[0,1]],'#3a3022',null,0,12);const I=END111.cur||{};
  fig111(c,.25,.94,.36,look111('pc.founder'),{lit:.7,armL:.2,armR:.2});fig111(c,.62,.94,.4,end111Look(I.killer),{lit:.95,glow:.6,armR:.9});label111(c,.62,.98,end111Name(I.killer),.028);
  (I.helpers||[]).slice(0,3).forEach((id,i)=>fig111(c,.74+i*.08,.9,.32,end111Look(id),{lit:.7,alpha:.9,armR:.7}));};
END111_P['end111-orig-refuse']=(c,w,h,t,u)=>{K86.sky([[0,'#2c2a36'],[.7,'#8a6a52']]);K86.shape([[0,.78],[1,.76],[1,1],[0,1]],'#3a3022',null,0,13);const I=END111.cur||{},R=I.refusers||[];
  if(!R.length){label111(c,.5,.5,'(no refusers in this input)',.03);return}R.slice(0,4).forEach((id,i)=>{fig111(c,.2+i*.18,.92,.36,end111Look(id),{back:u>.4,lit:.75});label111(c,.2+i*.18,.97,end111Name(id),.024)})};
END111_P['end111-orig-fall']=(c,w,h,t,u)=>{K86.sky([[0,'#151826'],[.5,'#6b4a3a'],[1,'#c08a5a']]);const k=Math.min(1,u*1.3);fig111(c,.5,.95,.34*(1-k*.4),look111('pc.founder'),{lit:.6,bow:k*.9,alpha:1-k*.5});c.fillStyle='rgba(0,0,0,'+(k*.6)+')';c.fillRect(0,0,w,h)};
END111_P['end111-orig-after']=(c,w,h,t,u)=>{K86.sky([[0,'#3b4a62'],[.6,'#d0a878']]);treeline111(c,.62,'#2a3a2a');const I=END111.cur||{};fig111(c,.5,.92,.42,end111Look(I.killer),{lit:.85,back:true});label111(c,.5,.97,end111Name(I.killer),.028)};
END111_P['end111-sick-fever']=(c,w,h,t,u)=>{K86.sky([[0,'#1c140e'],[1,'#3c2a1a']]);K86.glow(.75,.35,.4,'rgba(255,170,90,A)',.35);K86.shape([[.1,.7],[.85,.7],[.85,.8],[.1,.8]],'#5a4030',INK,2,14);
  const L=look111('pc.founder'),c2=Math.max(0,Math.sin(t*6))*.004;K86.ell(.22,.66-c2,.05,.06,rgb111(L.skin,.8),INK,2);K86.shape([[.27,.62],[.8,.64],[.8,.72],[.27,.72]],'#d8ccb0',INK,2,15);fig111(c,.9,.95,.42,end111Look('crew.fray-tomas'),{lit:.7,armL:1.2,armR:1.2})};
END111_P['end111-sick-out']=(c,w,h,t,u)=>{K86.sky([[0,'#0a0806'],[1,'#1a120b']]);K86.glow(.5,.5,.3,'rgba(255,170,90,A)',.4*Math.max(0,1-u*1.3));label111(c,.5,.86,'',.03)};
END111_P['end111-sick-knock']=(c,w,h,t,u)=>{night111(c,t);K86.shape([[0,.82],[1,.8],[1,1],[0,1]],'#14120e',null,0,16);K86.shape([[.38,.25],[.7,.25],[.7,.85],[.38,.85]],'#22170e',INK,3,17);K86.glow(.55,.5,.12,'rgba(255,160,80,A)',.25);/* the heir's door, a light behind it */
  const L={skin:[.86,.86,.84],hair:look111('pc.founder').hair,top:[.7,.7,.68],bot:[.62,.62,.6]};const kn=u>.45&&u<.75?Math.max(0,Math.sin((u-.45)*60)):0;fig111(c,.3,.86,.42,L,{lit:.6,armR:1.4+kn*.3,bow:.08});};
END111_P['end111-hand-kin']=(c,w,h,t,u)=>{K86.sky([[0,'#7b8ea6'],[.6,'#e2c69a']]);K86.shape([[0,.8],[1,.78],[1,1],[0,1]],'#4a5a3a',null,0,18);const I=END111.cur||{},s=I.successor||{};
  fig111(c,.5,.93,.44,end111Look(s.id),{lit:1,glow:.5,armL:.9,armR:.9});label111(c,.5,.98,s.id?end111Name(s.id):'{heir from the succession input}',.026);for(let i=0;i<4;i++)fig111(c,.15+i*.1+(i>1?.4:0),.9,.32,end111Look(['crew.samuel','orig.willa-reed','orig.mira-vale','crew.ines'][i]),{lit:.7,bow:.1})};
END111_P['end111-hand-custom']=(c,w,h,t,u)=>{K86.sky([[0,'#7f9cb4'],[.5,'#e9cfa4']]);sea111(c,.62,t,['#6a8aa0','#25394a']);K86.shape([[0,.7],[1,.66],[1,1],[0,1]],'#d6c494',null,0,19);
  fig111(c,.35+u*.12,.9,.36,{skin:[.62,.48,.36],hair:[.3,.2,.12],top:[.45,.5,.4],bot:[.3,.28,.24]},{lit:.9,stride:Math.sin(t*5)});for(let i=0;i<3;i++)fig111(c,.72+i*.08,.86,.3,end111Look(['crew.gil','orig.toma-fen','crew.diego'][i]),{lit:.6})};
END111_P['end111-sick-prelude']=(c,w,h,t,u)=>{cam86(c,u,0,0,1,1.05);K86.sky([[0,'#6a6a62'],[.6,'#b8a68a']]);K86.shape([[.55,.2],[.85,.2],[.85,.92],[.55,.92]],'#3a2a1c',INK,3,30);K86.shape([[0,.9],[1,.88],[1,1],[0,1]],'#4a4234',null,0,31);
  const L=look111('pc.founder'),cg=Math.max(0,Math.sin(t*7))*Math.max(0,Math.sin(t*1.3));fig111(c,.5,.95,.44,{...L,skin:L.skin.map(v=>v*.85+.1)},{lit:.75,bow:.25+cg*.25,armR:2.4,armL:.3})};
/* ---- B's ending sketches (CAMPAIGN-500 §7, HANDOFF-CLAUDE-B 'For Sol'): Pale normal and gentle, each Original's own method (ifKiller.how),
   sickness, sick variants of Pale and Originals, and the founder's return as a Pale at the heir's door whenever he dies infected. ---- */
function door111(c,x,open,col){K86.shape([[x,.2],[x+.22,.2],[x+.22,.92],[x,.92]],'#1a120a',INK,3,200);if(open>0)K86.shape([[x,.2],[x+.22*(1-open*.8),.24],[x+.22*(1-open*.8),.88],[x,.92]],col||'#3a2814',INK,2,201);else K86.shape([[x+.01,.21],[x+.21,.21],[x+.21,.91],[x+.01,.91]],col||'#3a2814',INK,2,202)}
END111_P['end111-pale-knock']=(c,w,h,t,u)=>{K86.sky([[0,'#120c08'],[1,'#2a1a0e']]);K86.glow(.25,.6,.45,'rgba(255,160,80,A)',.35);door111(c,.62,0);const kn=u>.25&&u<.8?Math.max(0,Math.sin(u*70)):0;
  K86.line([[.6,.55+kn*.004],[.64,.55]],2,'rgba(255,230,200,'+(kn*.6)+')',203);fig111(c,.3,.95,.48,look111('pc.founder'),{lit:.75,armR:.3+(u>.5?.6:0),bow:-.04})};/* the knock, in a voice he knows */
END111_P['end111-pale-morning']=(c,w,h,t,u)=>{K86.sky([[0,'#9aa6b4'],[.6,'#e6d2b0']]);K86.shape([[0,.9],[1,.88],[1,1],[0,1]],'#5a5040',null,0,204);door111(c,.4,1,'#4a3420');
  for(let i=0;i<3;i++)fig111(c,.12+i*.09,.97,.36,end111Look(['orig.willa-reed','crew.gil','orig.mira-vale'][i]),{lit:.85,armR:i===1?2.2:.3})};/* witnesses see only the open door */
END111_P['end111-gentle-knock']=(c,w,h,t,u)=>{K86.sky([[0,'#120c08'],[1,'#2a1a0e']]);K86.glow(.25,.6,.45,'rgba(255,170,90,A)',.4);door111(c,.58,Math.min(1,Math.max(0,(u-.35)*2)));const I=END111.cur||{};
  if(u>.4)pale111(c,.69,.9,.42,Math.min(.9,(u-.4)*3),t*.3);fig111(c,.36,.95,.48,look111('pc.founder'),{lit:.8,armR:u>.3?1.3:.3,armL:.2});if(I.knocker&&u>.55)label111(c,.69,.9-.42*1.05,end111Name(I.knocker),.026)};/* he opens the door himself */
END111_P['end111-gentle-go']=(c,w,h,t,u)=>{night111(c,t);K86.shape([[0,.82],[1,.8],[1,1],[0,1]],'#1a1812',null,0,205);K86.glow(.3,.84,.12,'rgba(255,170,80,A)',.55);K86.line([[.29,.85],[.31,.8]],3,'#3a2a1a',206);
  const k=Math.min(1,u*1.2);fig111(c,.5+k*.15,.88,.28,look111('pc.founder'),{lit:.6,back:true,alpha:1-k*.6});pale111(c,.6+k*.15,.86,.28,.75*(1-k*.4),t*.2)};
/* each Original's method, staged from B's ifKiller.how (the caption is B's own text from story/cast.json, quoted) */
const HOW111={
  'orig.willa-reed':(c,t,u,K)=>{K86.sky([[0,'#c9a07a'],[1,'#f0d8b0']]);door111(c,.55,1);fig111(c,.62,.93,.44,K,{lit:1,armR:1.6+u*.6});for(let i=0;i<3;i++)fig111(c,.08+i*.08,.9,.3,end111Look(['orig.ivo-reed','orig.nessa-clay','orig.toma-fen'][i]),{lit:.7})},
  'orig.ivo-reed':(c,t,u,K)=>{night111(c,t);treeline111(c,.64,'#0c140e');fig111(c,.6,.92,.44,K,{lit:.8,armR:2.2});K86.line([[.66,.6],[.7,.95]],4,'#6a4a2a',207)},
  'orig.toma-fen':(c,t,u,K)=>{night111(c,t);K86.shape([[.1,.6],[.4,.6],[.4,.92],[.1,.92]],'#3a2416',INK,2,208);K86.glow(.25,.75,.12,'rgba(255,120,60,A)',.5);fig111(c,.2,.92,.34,K,{lit:.6,back:true});for(let i=0;i<3;i++)pale111(c,.55+i*.1,.9,.3,.8,t)},
  'orig.nessa-clay':(c,t,u,K)=>{K86.sky([[0,'#2a1c12'],[1,'#4a3020']]);K86.shape([[.2,.7],[.8,.7],[.8,.76],[.2,.76]],'#5a3a22',INK,2,209);K86.ell(.5,.68,.06,.025,'#e8e0d0',INK,1.5);fig111(c,.82,.95,.42,K,{lit:.8,armL:1.2})},
  'orig.lina-fen':(c,t,u,K)=>{K86.sky([[0,'#2a1c12'],[1,'#4a3020']]);fig111(c,.62,.95,.44,K,{lit:.85,armL:1.5});K86.ell(.52,.6,.02,.025,'#8a6a3a',INK,1.5);fig111(c,.3,.95,.42,look111('pc.founder'),{lit:.7,bow:Math.min(.6,u*.8)})},
  'orig.amara-vale':(c,t,u,K)=>{K86.sky([[0,'#2a160e'],[1,'#4a2416']]);K86.shape([[.15,.7],[.85,.7],[.85,.76],[.15,.76]],'#4a2a18',INK,2,210);for(let i=0;i<5;i++)K86.ell(.22+i*.14,.69,.035,.014,i===2?'#7a2a1a':'#6a5a40',INK,1.5);fig111(c,.5,.62,.3,K,{lit:.9})},
  'orig.soren-moss':(c,t,u,K)=>{K86.sky([[0,'#5a6a7a'],[1,'#c8b898']]);treeline111(c,.6,'#24382a');const k=Math.min(1,u*1.4);fig111(c,.4-k*.1,.9,.3,look111('pc.founder'),{back:true,lit:.6,alpha:1-k*.8});fig111(c,.55+k*.1,.92,.36,K,{lit:.8,back:k<.5})},
  'orig.dara-wren':(c,t,u,K)=>{K86.sky([[0,'#56688a'],[1,'#c8b090']]);sea111(c,.62,t,['#5a7a8e','#1e2e3a']);K86.shape([[0,.62],[.4,.6],[.45,.66],[0,.7]],'#6a5a40',null,0,211);fig111(c,.42,.82,.4,K,{lit:.85,armL:1.8,armR:1.8,bow:.3})},
  'orig.oren-clay':(c,t,u,K)=>{K86.sky([[0,'#56688a'],[1,'#c8b090']]);fig111(c,.3,.94,.4,look111('pc.founder'),{lit:.7});fig111(c,.55,.94,.42,K,{lit:.85,armR:2.4});fig111(c,.8,.92,.38,end111Look('orig.dara-wren'),{lit:.7})},
  'orig.mira-vale':(c,t,u,K)=>{K86.sky([[0,'#2a1c12'],[1,'#4a3020']]);K86.shape([[.3,.5],[.7,.48],[.72,.78],[.32,.8]],'#e0d4b4',INK,2,212);for(let i=0;i<6;i++)K86.line([[.35,.55+i*.04],[.66,.54+i*.04]],1.4,'rgba(60,40,20,.7)',213+i);K86.ell(.6,.74,.03,.03,'#8a1a1a',INK,1);fig111(c,.85,.95,.4,K,{lit:.8,armL:1.4})},
  'orig.tobin-moss':(c,t,u,K)=>{K86.sky([[0,'#8aa0b4'],[1,'#e0c8a0']]);const k=Math.min(1,Math.max(0,(u-.4)*3));K86.line([[.2,.3+k*.4],[.8,.3]],10,'#5a3a1e',220);K86.line([[.2,.3],[.2,.9]],8,'#4a3018',221);K86.line([[.8,.3],[.8,.9]],8,'#4a3018',222);fig111(c,.88,.95,.36,K,{lit:.8})},
  'orig.asha-wren':(c,t,u,K)=>{night111(c,t);K86.shape([[.55,.3],[.75,.3],[.75,.5],[.55,.5]],'#3a2a18',INK,2,223);K86.glow(.65,.4,.08,'rgba(255,170,80,A)',.4);fig111(c,.35,.92,.38,K,{lit:.7,armL:.6,bow:-.06});if(u>.6)pale111(c,.85,.9,.3,(u-.6)*2,t)},
  'orig.kellan-fen':(c,t,u,K)=>{night111(c,t);K86.ell(.5,.82,.12,.07,'#7a7468',INK,2);K86.line([[.46,.8],[.46,.86]],2,'#2a2418',224);fig111(c,.72,.95,.4,K,{lit:.7,bow:.3,armR:1.6})},
  'orig.bram-vale':(c,t,u,K)=>{K86.sky([[0,'#7f9cb4'],[1,'#e9cfa4']]);sea111(c,.7,t,['#6a8aa0','#25394a']);K86.shape([[0,.5],[.6,.56],[.6,1],[0,1]],'#5a5040',INK,2,225);K86.ell(.45,.5,.06,.03,'#5a3a22',INK,1.5);fig111(c,.2,.62,.3,K,{lit:.8,back:true})}};
END111_P['end111-orig-how']=(c,w,h,t,u)=>{const I=END111.cur||{},f=HOW111[I.killer];if(f)f(c,t,u,end111Look(I.killer));else{K86.sky([[0,'#2c2a36'],[.7,'#8a6a52']]);fig111(c,.5,.94,.42,end111Look(I.killer),{lit:.9})}if(I.sick)c.fillStyle='rgba(180,190,200,.08)',c.fillRect(0,0,w,h)};
/* SOL v112 shipped: ending captions are Sol's final text for this build (B wrote sketches, not lines; B may replace them later through END111_SEQ). B's own text used verbatim: ifKiller.how */
const END111_SEQ={
  pale:[['end111-pale-knock',8,'The last night, the knocking comes to his door in a voice he knows.'],['end111-pale-morning',7,'In the morning the witnesses see only the open door.'],['end111-pale-search',8,'His household searches. Nobody can say he is dead until something is found.'],['end111-pale-door',6,'At home his place stays set.']],
  'pale:gentle':[['end111-gentle-knock',9,'The knock comes in a voice he fed, or loved.','He opens the door himself.'],['end111-gentle-go',8,'He sets the lantern down and goes with {knocker}.'],['end111-pale-morning',6,'In the morning there is only the open door.'],['end111-pale-door',6,'At home his place stays set.']],
  originals:[['end111-orig-approach',7,'{killer} came for the Steward.'],['end111-orig-how',9,'{how}'],['end111-orig-refuse',6,'Some would not stand with {killer}.'],['end111-orig-after',7,'The town learns only what the witnesses saw.']],
  sickness:[['end111-sick-fever',8,'He dies in his bed{nursed}.'],['end111-sick-out',5,'Before dawn the lamp goes out.']],
  sickPrelude:[['end111-sick-prelude',6,'He is visibly ill now.','{finder} find a man already dying.']],
  paleReturn:[['end111-sick-knock',9,'Nights later the heir hears a knock, and his voice, wrong in small ways.']],
  kin:[['end111-hand-kin',8,'{heir} takes up what the Steward left.','The city looks to them now.']],
  custom:[['end111-hand-custom',8,'A newcomer steps off the boat into a city of five hundred.','Nobody treats them as the Steward.']]};
/* succession reactions are a separate short scene at A's 'complete' stage (see end111Succession), never part of the ending sequence */
function end111Text(s,I){cast111Sync();const how=I.killer&&CAST111.ifKiller[I.killer]&&CAST111.ifKiller[I.killer].how;return String(s||'').replace(/\{killer\}/g,end111Name(I.killer)).replace(/\{how\}/g,how?'“'+how+'”':end111Name(I.killer)+'’s way (story/cast.json ifKiller.how not loaded)')
  .replace(/\{knocker\}/g,I.knocker?end111Name(I.knocker):'them').replace(/\{nursed\}/g,I.nursedBy&&I.nursedBy.length?', nursed by '+I.nursedBy.map(end111Name).join(' and '):'').replace(/\{finder\}/g,I.ending==='originals'?end111Name(I.killer):'The Pale')
  .replace(/\{heir\}/g,I.heir?I.heir:'The heir')}
/* input: A's ending:play ev {ending, variant:'gentle'|null, sick, killer:'uid:…', helpers[], refused[], returnsAsPale}. Also accepted for
   previews: endingId/choice, by/killerId, refusers, cast IDs, knocker (gentle: pale.* or dead.*), nursedBy. variant:'sick' is read as sick:true. */
function end111Norm(I){if(!I||typeof I!=='object')return I;const o=JSON.parse(JSON.stringify(I));o.ending=o.ending||o.endingId||o.choice;o.killer=end111Cast(o.killer||o.killerId||o.by||'')||null;o.refusers=(o.refusers||o.refused||[]).map(end111Cast);o.helpers=(o.helpers||[]).map(end111Cast);if(o.nursedBy)o.nursedBy=o.nursedBy.map(end111Cast);
  if(o.variant==='sick'){o.sick=true;o.variant='normal'}o.variant=o.variant||(o.gentle?'gentle':'normal');o.sick=!!o.sick;o.returnsAsPale=o.returnsAsPale!=null?!!o.returnsAsPale:(o.sick||o.ending==='sickness');if(o.knocker)o.knocker=cast111Canon(o.knocker);return o}
function end111Shots(I){const out=[],add=k=>{for(const [plate,dur,c1,c2] of END111_SEQ[k]||[]){if(plate==='end111-orig-refuse'&&!(I.refusers||[]).length)continue;out.push(plateShot86(plate,dur,{tag:plate,caption:end111Text(c1,I),caption2:c2?end111Text(c2,I):undefined,cue:'clear'}))}};
  if(I.sick&&I.ending!=='sickness')add('sickPrelude');add(I.ending==='pale'&&I.variant==='gentle'?'pale:gentle':I.ending);
  if(I.returnsAsPale)add('paleReturn');/* CONFIRMED: dies infected in any ending -> returns Pale and knocks at the heir's door (A: ev.returnsAsPale) */
  return out}
function end111Valid(I){if(!I||!['pale','originals','sickness'].includes(I.ending))return 'no-ending-id';if(I.variant!=='normal'&&!(I.ending==='pale'&&I.variant==='gentle'))return 'variant-not-for-this-ending';
  if(I.ending==='originals'&&(!I.killer||!/^orig\./.test(I.killer)))return 'killer-not-an-original';return null}
function end111Play(I,o){o=o||{};I=end111Norm(I);const bad=end111Valid(I);if(bad)return{ok:false,reason:bad};END111.cur=JSON.parse(JSON.stringify(I));if(!running)return{ok:false,reason:'not-running'};
  const shots=end111Shots(END111.cur);END111.shotTags=shots.map(x=>x.tag);const ok=cine84Play('cin-end111-'+I.ending,shots,{title:o.preview?'Storyboard preview':'',subtitle:o.preview?'ending · '+I.ending+(I.variant!=='normal'?' · '+I.variant:'')+(I.sick?' · sick':''):'',titleAt:.8,titleDur:3,skippable:true,onEnd:r=>{END111.last={ending:I.ending,variant:I.variant,sick:I.sick,returnsAsPale:I.returnsAsPale,killer:I.killer,reason:r,preview:!!o.preview,shots:END111.shotTags};try{releaseHeldInput();PAD61.neutral=true}catch(_){}try{o.onDone&&o.onDone(r)}catch(err){try{logErr&&logErr(err&&err.message,'end111done')}catch(_){}}try{HH.run('ending:sequenceEnd',{ending:I.ending,variant:I.variant,sick:I.sick,reason:r,preview:!!o.preview,gen:startGeneration105})}catch(_){}}});
  if(ok)try{HH.run('ending:sequenceStart',{ending:I.ending,variant:I.variant,sick:I.sick,killer:I.killer||null,helpers:I.helpers||[],refusers:I.refusers||[],preview:!!o.preview,gen:startGeneration105})}catch(_){}
  return{ok:!!ok,reason:ok?null:'cinematic-blocked'}}
/* the consumer of A's ending:play (Claude A v112). If the scene cannot play (bad input, cinematics blocked) ev.done() still runs, so
   succession always opens. done() is called once. */
HH.on('ending:play',function(ev){try{if(!ev||ev.handled||!running)return;ev.handled=true;let called=false;const fin=()=>{if(called)return;called=true;try{ev.done()}catch(err){try{logErr&&logErr(err&&err.message,'end111done')}catch(_){}}};
  END111.live={ending:ev.ending,variant:ev.variant,sick:!!ev.sick,killer:ev.killer,returnsAsPale:!!ev.returnsAsPale};
  const r=end111Play(ev,{onDone:()=>setTimeout(fin,30)});END111.live.result=r;if(!r.ok)setTimeout(fin,30)}catch(err){try{logErr&&logErr(err&&err.message,'end111play')}catch(_){}try{ev.done()}catch(_){}}},{id:'sol/end111:ending-play',owner:'sol',order:111});
/* succession reactions on A's stages: 'complete' (city:succession) plays the heir's short scene; the heir's household turns toward them.
   A custom successor waits for Create a Sim to close first. */
function end111Succession(ev){if(!ev||ev.phase!=='complete')return;const kind=ev.kind==='kin'?'kin':'custom',gen=startGeneration105;END111.succ={kind,to:ev.to,from:ev.from,t:0,played:false,gen};
  const go=()=>{const S=END111.succ;if(!S||S.played||S.gen!==startGeneration105||!running)return;if(inMenu||CINE84.on){S.t++;if(S.t<600)setTimeout(go,500);return}S.played=true;
    const I={ending:'succession',variant:'normal',heir:FAM.me,successor:{kind,id:'@player'}};END111.cur=I;const shots=END111_SEQ[kind].map(([plate,dur,c1,c2])=>plateShot86(plate,dur,{tag:plate,caption:end111Text(c1,I),caption2:c2?end111Text(c2,I):undefined,cue:'clear'}));
    cine84Play('cin-end111-succ-'+kind,shots,{skippable:true,onEnd:r=>{S.reason=r;try{releaseHeldInput();PAD61.neutral=true}catch(_){}if(r==='interrupted'||r==='replaced'||END111.succ!==S||S.gen!==startGeneration105)return;end111Household()}})};
  setTimeout(go,kind==='kin'?900:1500)}
/* the new steward's household (spouse, children) look up and come near: acting only, through Sol's animation states */
function end111Household(){try{const fam=villagers().filter(e=>e&&!e.dead&&e.v&&(e.v.name===FAM.partner||(FAM.kids||[]).includes(e.v.name))&&Math.hypot(e.x-P.x,e.z-P.z)<30);
  for(const e of fam.slice(0,6))anim111Start(e,'act.household.arrive',{face:P,reason:'succession'});END111.succ.household=fam.length}catch(_){}}
HH.on('city:succession',function(ev){try{end111Succession(ev)}catch(err){try{logErr&&logErr(err&&err.message,'end111succ')}catch(_){}}},{id:'sol/end111:succession',owner:'sol',order:111});
/* preview list: only on ?preview111 (or QA pages). Example inputs are placeholders chosen for staging, NOT a selection rule. */
const END111_PREVIEW=(()=>{try{return /[?&]preview111\b/.test(location.search)||QA102}catch(_){return false}})();
const END111_DEMO={pale:{ending:'pale'},'pale · gentle':{ending:'pale',variant:'gentle',knocker:'pale.elin-vale'},'pale · sick':{ending:'pale',sick:true,returnsAsPale:true},
  originals:{ending:'originals',by:'orig.willa-reed',helpers:['orig.ivo-reed'],refusers:['orig.lina-fen']},'originals · sick':{ending:'originals',sick:true,returnsAsPale:true,by:'orig.amara-vale'},sickness:{ending:'sickness',nursedBy:['crew.samuel'],returnsAsPale:true}};
for(const r of CAST111.rows)if(/^orig\./.test(r[0]))END111_DEMO['originals · '+r[1]]={ending:'originals',by:r[0]};/* one preview per Original's method */
/* SOL v112 shipped: preview-only inputs for the pause-menu storyboard previews; real endings take A's canonicalDeath ev. Optional ev.knocker/ev.nursedBy are read when present; without them the captions read 'them' / no nurse line (no invented facts). */
HH.on('openPause:filter',function(res){try{if(!END111_PREVIEW||!running||!inMenu)return res;const panel=scr.querySelector('.panel');if(!panel||panel.querySelector('#end111prev'))return res;const box=document.createElement('div');box.id='end111prev';box.style.cssText='margin-top:8px;border-top:1px solid #6b5a44;padding-top:6px';
  box.innerHTML='<small style="display:block;opacity:.8">Sol v111 previews (storyboards; no game state changes)</small>';const add=(t,fn)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=e=>{e.stopPropagation();closePanel();setTimeout(fn,60)};box.appendChild(b)};
  add('Dark Path ship intro (replay, no handover writes)',()=>{const keep={intro:SOL111.intro,route:SOL111.route,crew:SOL111.crew};cine84Play('cin-dp111-preview',(SOL111.crew=dpi111Crew({}),dpi111Shots(0,99)),{title:'The Dark Path',subtitle:'Easy land',titleAt:1,titleDur:4,skippable:true,onEnd:()=>{Object.assign(SOL111,keep);try{releaseHeldInput();PAD61.neutral=true}catch(_){}}})});
  for(const k of Object.keys(END111_DEMO))add('Ending storyboard · '+k,()=>end111Play(END111_DEMO[k],{preview:true}));
  for(const k of ['kin','custom'])add('Succession storyboard · '+k,()=>{END111.cur={ending:'succession',successor:{kind:k,id:'@player'}};cine84Play('cin-end111-prev-'+k,END111_SEQ[k].map(([pl,d,c1,c2])=>plateShot86(pl,d,{tag:pl,caption:end111Text(c1,{heir:FAM.me}),caption2:c2?end111Text(c2,{heir:FAM.me}):undefined})),{skippable:true})});panel.appendChild(box)}catch(_){}return res},{id:'sol-end111-pause',owner:'sol',order:111});
HH.on('startGame:before',function(){END111.cur=null;END111.succ=null;END111.live=null},{id:'sol-end111-reset',owner:'sol',order:111});
HH.solEnding111={play:end111Play,succession:()=>END111.succ?Object.assign({},END111.succ):null,live:()=>END111.live||null,sequences:()=>JSON.parse(JSON.stringify(END111_SEQ)),demo:END111_DEMO,last:()=>END111.last,validate:end111Valid};
try{if(QA102)window.SOL111={SOL111,ANIM111,MISS111,KNOW111,CAST111,END111,dpi111Play,dpi111Handover,end111Play,anim111Start}}catch(_){}
/* ===== [ENDINGS v111] END · sol ===== */

