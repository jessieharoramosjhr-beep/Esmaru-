/* ===================== [SLEDGEHAMMER v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie: "Improve the sledgehammer in the build book, it should work even on the original Keilan houses, and the
   ruins around the island." The Build Book sledgehammer only took down blocks and loose furniture you placed. A house on a
   lot (every Keilan round house, and the vale houses) answered "Demolish it from Town View", and the Town View is closed
   for most of a story. Now:
   - a house on a lot, yours or a family's, comes down whole, through the same bulldozer path as the Town View, so the
     consequences already written for it still happen: the people who lived there are displaced, they remember who did it,
     and promises about homes are broken. You are asked first, and told who lives there;
   - an old vale house (the heritage houses of the valley) comes down the same way;
   - a ruin, a dry-stone wall or a terrace breaks one stone at a time where you swing, and the stones resting on it fall with
     it. You keep some of the stone;
   - the hearthstone still stays. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const first = e => String((e && e.v && e.v.name) || '').split(' ')[0];
  const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function lotHere(x, z) { try { const id = lotAt[x + z * SX]; return id > 0 ? lotOf(id) : null; } catch (_) { return null; } }
  function valeHere(x, y, z) {
    try { for (const h of (VALE63.structures || [])) { if (!h || h.removed) continue;
      if (x >= h.x - 1 && x < h.x + h.W + 1 && z >= h.z - 1 && z < h.z + h.D + 1 && y >= h.y - 1 && y <= h.y + 12) return h;
      if ((h.blocks || []).some(b => b[0] === x && b[1] === y && b[2] === z)) return h; } } catch (_) {}
    return null;
  }
  function stoneHere(x, y, z) { try { const i = IDX(x, y, z); for (const F of (STW111.feats || [])) if ((F.live || F.cells).includes(i) || F.cells.includes(i)) return F; } catch (_) {} return null; }
  const people = lot => { try { return residentsOf(lot).filter(e => !e.dead); } catch (_) { return []; } };
  const valePeople = h => { try { return structureResidents70(h).filter(e => !e.dead); } catch (_) { return []; } };
  function bulldoze(S) { const f = DZ.f; DZ.f = 'bld'; try { S.n = (S.lots || []).length + (S.props || []).length + (S.blocks || []).length + ((S.heritage63 || []).length ? 1 : 0); dozeRun(S); } finally { DZ.f = f; } }
  function lotSel(lot) { return { segs: [], legacy: [], lots: [lot], props: [], zones: [], blocks: [], r: { x0: lot.x, z0: lot.z, x1: lot.x, z1: lot.z, c: [] }, key: 'sledge|' + lot.id }; }
  function valeSel(h) { const f = DZ.f; DZ.f = 'bld'; let S; try { const c = []; for (let z = h.z; z < h.z + h.D; z++) for (let x = h.x; x < h.x + h.W; x++) c.push([x, z]);
      S = dozeSel({ x0: h.x, z0: h.z, x1: h.x + h.W - 1, z1: h.z + h.D - 1, c }, false); } finally { DZ.f = f; }
    S.lots = []; S.heritage63 = [h]; return S; }
  function campaignHomeOf(lot) { try { return (CAMP70.homes || []).find(q => q.lot17 === lot.id) || null; } catch (_) { return null; } }
  function after(name, who, mine) {
    try { sfx.brk && sfx.brk(BID.planks); } catch (_) {}
    try { town.anaVer = -1; worldVer++; } catch (_) {}
    const line = mine ? 'You knocked down ' + name + '.' : who.length ? 'You knocked down ' + name + '. ' + list(who.map(first)) + (who.length > 1 ? ' have' : ' has') + ' nowhere to sleep tonight.' : 'You knocked down ' + name + '.';
    try { toast('wb', line, 5200); } catch (_) {}
    try { if (!mine && typeof campaignOn70 === 'function' && campaignOn70()) campaignEvent70('sledge1125', line); } catch (_) {}
    try { saveGame(false); } catch (_) {}
  }
  function ask(title, body, yes, run) {
    cmxRender(title, () => body + '<div class="row">' + cx(yes, () => { closePanel(); try { run(); } catch (err) { try { console.warn('sledge', err); } catch (_) {} } }) + cx('Leave it standing', () => closePanel()) + '</div>', () => closePanel());
  }
  function askLot(lot) {
    if (!lot || !lots.includes(lot)) return;
    const name = lot.name || 'this house', who = people(lot), mine = !!lot.player && !who.some(e => e !== P && !(typeof isFamily66 === 'function' && isFamily66(e)));
    let body;
    if (mine) body = '<p>Knock down ' + esc(name) + '? It is yours. The walls, roof and everything inside come down.</p>';
    else if (who.length) body = '<p>' + esc(list(who.map(e => e.v.name))) + (who.length > 1 ? ' live' : ' lives') + ' in ' + esc(name) + '. No one has agreed to leave.</p><p>If you bring it down they lose their home tonight, and the valley will know whose hammer it was.</p>';
    else body = '<p>No one sleeps in ' + esc(name) + ' now, but it was built by Keilan hands, and the family it belongs to has not given it up.</p>';
    ask('Knock down ' + name + '?', body, mine ? 'Knock it down' : 'Bring it down', () => {
      const ch = campaignHomeOf(lot); bulldoze(lotSel(lot)); if (lots.includes(lot)) return;
      if (ch) ch.ruined = true; after(name, mine ? [] : who, mine);
    });
  }
  function askVale(h) {
    const name = h.name || 'the old house', who = valePeople(h);
    const body = who.length ? '<p>' + esc(list(who.map(e => e.v.name))) + (who.length > 1 ? ' live' : ' lives') + ' in ' + esc(name) + '. No one has agreed to leave.</p><p>If you bring it down they lose their home tonight, and the valley will know whose hammer it was.</p>'
      : '<p>' + esc(name) + ' stands empty, but it is one of the old houses of the valley, kept from before the sickness.</p>';
    ask('Knock down ' + name + '?', body, 'Bring it down', () => { bulldoze(valeSel(h)); if (!h.removed) return; after(name, who, false); });
  }
  /* a ruin, wall or terrace: the stone you hit and the stones resting on it */
  function breakStone(x, y, z, b) {
    let n = 0; for (let k = 0; k < 6; k++) { const Y = y + k; if (!inB(x, Y, z)) break; const o = get(x, Y, z); if (k > 0 && (!o || !stoneHere(x, Y, z))) break; if (!o) break; setBlock(x, Y, z, AIR); n++; }
    try { const it = itemOfBlock(b) || 'cobble'; if (!isCreative() && n) giveItem(it, Math.max(1, Math.round(n / 2)), true); } catch (_) {}
    try { sfx.brk && sfx.brk(b); } catch (_) {} try { worldVer++; } catch (_) {}
    try { burstCol(x + .5, y + .6, z + .5, [.5, .48, .44], 10, 3); } catch (_) {}
  }
  /* the old houses are drawn as round houses with a turf berm, wider than their blocks: test the line of the swing against
     the house as it looks, about 6 m across, not only the blocks it was made from */
  function rayVale(maxD) { try { const d = lookDir(), ox = P.x, oy = P.y + P.eye, oz = P.z; let best = null;
      for (const h of (VALE63.structures || [])) { if (!h || h.removed) continue; const cx = h.x + h.W / 2, cz = h.z + h.D / 2, r = Math.max(h.W, h.D) / 2 + 1.6;
        if (Math.hypot(cx - ox, cz - oz) > r + maxD) continue;
        for (let k = .3; k <= maxD; k += .2) { const x = ox + d[0] * k, y = oy + d[1] * k, z = oz + d[2] * k; if (y < h.y + .6 || y > h.y + 7.5) continue;
          if (Math.hypot(x - cx, z - cz) <= r) { if (!best || k < best.d) best = { h, d: k }; break; } } }
      return best; } catch (_) { return null; } }
  const old = wbUse;
  wbUse = function () {
    try {
      if (WB.tool === 'sledge' && !WB.busy1125) { const t = tgt;
        { const hv = rayVale(5.5); if (hv && !(t && t.prop) && !(t && !t.none && lotHere(t.x, t.z)) && (!t || t.none || t.t == null || hv.d <= t.t + .6)) { askVale(hv.h); return; } }
        if (t && !t.none) {
          if (t.prop) { const p = t.prop; if (p.tid === 'hall') return old.apply(this, arguments);
            if (p.lot) { askLot(lotOf(p.lot)); return; }
            const h = valeHere(Math.floor(p.cx), p.y, Math.floor(p.cz)); if (h) { askVale(h); return; }
            return old.apply(this, arguments); }
          const lot = lotHere(t.x, t.z); if (lot) { askLot(lot); return; }
          const h = valeHere(t.x, t.y, t.z); if (h && (h.blocks || []).some(q => q[0] === t.x && q[1] === t.y && q[2] === t.z)) { askVale(h); return; }
          if (stoneHere(t.x, t.y, t.z)) { breakStone(t.x, t.y, t.z, t.b); return; }
        }
      }
    } catch (err) { try { console.warn('sledge1125', err); } catch (_) {} }
    return old.apply(this, arguments);
  };
  HH.sledge1125 = { askLot, askVale, breakStone, lotHere, valeHere, stoneHere, rayVale };
})();
/* With a hand tool out (room, door, window, paint, sledgehammer), Y uses the tool. Before, Y went to whatever "Interact" prompt
   was near (a camp fire, a person) first, so with a controller the hammer never swung. Talking to someone you look at still works. */
if (typeof interact111 === 'function') { const old = interact111;
  interact111 = function (L, focusV) { try { if (WB.tool && !bmOn && !(focusV && L && L.v)) { wbUse(); return; } } catch (err) { try { console.warn('tool1125', err); } catch (_) {} } return old.apply(this, arguments); }; }
/* Build Book with a controller: A on an entry shows it on the right page; A again on the same entry uses it.
   Tools have nothing to choose, so they start at once. Plans and props move the focus to the button on the right page. */
{ const oldOpen = bbOpen113;
  bbOpen113 = function () {
    const r = oldOpen.apply(this, arguments);
    try {
      if (!BB113.open) return r;
      const prev = scr.onclick;
      scr.onclick = ev => {
        const b = ev.target && ev.target.closest && ev.target.closest('button');
        if (b && b.dataset.bbsel && b.dataset.bbsel === BB113.sel && b.classList.contains('on')) {
          const it = bbFind113(BB113.sel);
          if (it && it.tool) { try { sfx.ui && sfx.ui(); } catch (_) {} bbGo113(it); return; }
          const go = scr.querySelector('#bbRight113 .bbCrew.on, #bbRight113 .bbGo:not([disabled]), #bbRight113 button:not([disabled])');
          if (go) { try { go.focus({ preventScroll: false }); } catch (_) {} if (PAD.on) padFocus(go); return; }
        }
        return prev ? prev.call(scr, ev) : undefined;
      };
      const hint = scr.querySelector('#book1203-hint'); if (hint) hint.textContent = 'A selects, A again uses it · B closes · LB/RB categories · Right stick scrolls';
    } catch (err) { try { console.warn('book1125', err); } catch (_) {} }
    return r;
  };
}
/* ===================== [SLEDGEHAMMER v1.12.5] END ===================== */
