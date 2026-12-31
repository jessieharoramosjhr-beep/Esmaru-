/* ===================== [SCENE STAGE 16] BEGIN · owner claudeA · HH.sceneStage16 =====================
   A scene made with the scene builder, played in the game: HH.studio16.play('name') or play('name', { place: { x, z, yaw } }), docs/NEW-SCENE.md.

   What was missing until 30 Dec 2026: the people of a scene were fetched while it already ran (on a slow device it was over before the first picture), and its words were only to be seen in the studio.
     before   the last picture of the game stays on the glass until everybody of the scene is there in their own body and clothes; then the scene comes out of it. Never a black screen, never a stand-in
     while    the words and the dark, as in the video. Any key, button or touch shows "Skip" for three seconds; once more, and it is over (skip: false, and it cannot be skipped)
     after    the last picture goes over into the game, which stands as it stood
   In play it costs a look at the caption per picture; nothing is made new while it runs. Test: tests/new-scene.cjs */
HH.sceneStage16 = (() => {
  'use strict';
  const PH = HH.photo16, SC = HH.scene16, M = { err: null, on: false, waited: 0 }; if (!PH || !PH.open || !SC || !SC.play) return M;
  let el = null, glass = null, dark = null, p = null, hint = null, want = null, said, dim = -1, till = 0, left = 0, held = true, may = true;
  const make = (tag, css, into) => { const e = document.createElement(tag); e.style.cssText = css; into.append(e); return e; };
  function build() {
    el = make('div', 'position:fixed;inset:0;z-index:2147482000;touch-action:none;user-select:none;-webkit-user-select:none;outline:none', [...document.querySelectorAll('dialog[open]')].pop() || document.body); el.id = 'stage16';
    glass = make('canvas', 'position:absolute;inset:0;width:100%;height:100%;transition:opacity .4s linear;opacity:1', el); dark = make('div', 'position:absolute;inset:0;background:#000;opacity:0', el);
    p = make('p', 'position:absolute;left:13%;right:13%;bottom:calc(5.5% + env(safe-area-inset-bottom));margin:0;text-align:center;font:500 clamp(15px,4.2vh,30px)/1.3 Georgia,serif;text-shadow:0 0 3px #000,0 1px 5px #000c', el); p.setAttribute('role', 'status');
    hint = make('div', 'position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));padding:7px 14px;border-radius:16px;background:#0009;color:#f4efe4;font:500 14px/1.2 system-ui,sans-serif;opacity:0;transition:opacity .2s', el); hint.textContent = 'Skip';
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(); }); said = undefined; dim = -1; till = 0; held = true;
  }
  const key = e => { if (!M.on) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.repeat) press(); };
  function press() { if (!M.on || !may || !SC.playing) return; if (till) { till = 0; hint.style.opacity = 0; SC.stop(); return; } till = performance.now() + 3000; left = 6; /* and at least six pictures: a slow device shows it as well */ hint.style.opacity = 1; }
  /* the next picture that is drawn anyway, laid on the glass */
  const picture = () => new Promise(ok => { const t = setTimeout(() => { want = null; ok(false); }, 1500); want = () => { clearTimeout(t); try { const k = Math.min(1, 1280 / cv.width); glass.width = Math.round(cv.width * k); glass.height = Math.round(cv.height * k); glass.getContext('2d', { alpha: false }).drawImage(cv, 0, 0, glass.width, glass.height); ok(true); } catch (e) { M.err = 'picture ' + e; ok(false); } }; });
  const drawn = ms => new Promise(ok => { const t = setTimeout(() => { want = null; ok(false); }, ms); want = () => { clearTimeout(t); ok(true); }; });
  function show() {
    const l = SC.playing ? SC.caption : null; if (l !== said) { said = l; p.textContent = l && S.captions !== false ? l.text : ''; p.style.color = l && l.late ? '#d9a441' : '#f4efe4'; } const f = SC.playing ? SC.fade || 0 : dim; if (f !== dim) dark.style.opacity = dim = f;
    if (left) left--; if (till && !left && performance.now() > till) { till = 0; hint.style.opacity = 0; } let down = false; const G = navigator.getGamepads ? navigator.getGamepads() : null; if (G) for (let i = 0; i < G.length; i++) { const B = G[i] && G[i].buttons; if (B) for (let k = 0; k < B.length; k++) if (B[k].pressed) down = true; } if (down && !held) press(); held = down;   /* what is still held from before is no wish to skip */
  }
  HH.on('render:after', () => { if (!el || C117.depth || typeof L116 !== 'undefined' && L116.refl) return; if (want) { const w = want; want = null; w(); } if (M.on) show(); }, { id: 'render@scenestage16', owner: 'claudeA', order: 100006, stage: 'render#light116' });
  M.play = async (n, o) => {
    o = o || {}; if (M.on || PH.on) return false; const sc = typeof n === 'string' ? await fetch('studio/scenes/' + n + '.json').then(r => { if (!r.ok) throw Error('no scene ' + n); return r.json(); }) : JSON.parse(JSON.stringify(n)); if (o.place) sc.shot.place = o.place; may = o.skip !== false; build(); await picture();
    const t0 = Date.now(); let there = false, black = false; try { if (!PH.open(sc.shot)) return false; there = M.on = true; for (const k of ['keydown', 'keyup']) addEventListener(k, key, true); SC.scene = sc;
      await SC.begin(); PH.fast = true; PH.begin(320, Math.round(320 * cv.height / Math.max(1, cv.width))); try { await PH.settle(o.wait || 9000, o.wait || 9000); } finally { PH.fast = false; PH.end(); } /* and drawn as it will be drawn, unseen: the first pictures at full size build their shaders, and the scene's clock would run on over that */ for (let i = 0; i < 3; i++) { const a = performance.now(); if (!await drawn(o.wait || 9000)) break; if (i && performance.now() - a < 50) break; } M.waited = Date.now() - t0;
      const over = SC.play({ stay: true, begun: () => { glass.style.opacity = 0; } /* not before it runs: waking the sound can take a while */ }); over.catch(() => {}); await over; black = dim > .9; if (!black) { glass.style.transition = 'none'; await picture(); glass.style.opacity = 1; } return true;
    } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); throw e; } finally { M.on = false; for (const k of ['keydown', 'keyup']) removeEventListener(k, key, true); p.textContent = ''; hint.style.opacity = 0; if (there) { SC.shut(); PH.close(); await new Promise(r => setTimeout(r, 60)); } const e = el; el = null; want = null; for (const q of [glass, dark]) { q.style.transition = 'opacity .45s linear'; q.style.opacity = 0; } e.style.pointerEvents = 'none'; setTimeout(() => e.remove(), 520); }
  };
  SC.playNamed = M.play;
  return M;
})();
/* ===================== [SCENE STAGE 16] END ===================== */
