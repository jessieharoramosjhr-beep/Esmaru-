/* =====================================================================================================================
   055zzz7h CREATOR16: the screen on which an heir gets a face. The water that shows it, the photos you pick a feature from, and
   the ring you pull it with.

   Jessie, 25 Dec 2026, the words it serves:
   - "Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the
     features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"
   - "And then still be able to adjust the features and stretch them out to their liking like in the sims 4"
   - "I want you to be able to pick all of that ... And then I still want you to be able to like be able to adjust the features however you
     want, make the nose smaller, make it wider, stretch it out ... very dynamic, but also like easy to use."
   - her answers of the same night: ring AND sliders side by side; a human range and a switch for more; a likeness built part by part is
     allowed; heirs start with parts of their parents; after the first sleep only hair and beard.
   - about the look of every page: "Can you remove this part of the ui ... I feel like it takes away from the cinematic, realism
     feeling", "But only text not a whole ui box". So: a picture with words on it, the options low and at the side, no box anywhere.

   What it does
   - The opening: a clay basin, the water goes still, a face looks up that nobody else has. This is me. Stir the water. Change something.
   - The Face page: eleven parts, face shapes and head shapes among them, each with a row of photos of that feature (never a whole face,
     no names). Move onto a photo and the heir's own face changes at once. Whatever is picked by hand is never nudged.
   - A ring stands beside the part on a thin thread. Pull it and the flesh follows: pull, move, size and turn. What a pull means comes
     from where you look: from the front a nose goes wide and long, from the side the same pull goes forward and back.
   - Under the photos, at once and always, the same shapes as plain sliders: "narrower ... wider". Ring and sliders show the same numbers and
     move the same points. "No limits" opens the far range; put back, what was made stays, and the ends only let it come home.
   - Undo in words (60 steps), the face as it was while you hold a button, the faces you stirred away, six kept faces, a code, and a
     draft a second after every change, so a phone that closes the page loses nothing.
   - Pad, one finger, mouse and keys can each do all of it. Nothing is timed. Every hold is also a press.
   Skin, Hair, Body and You are pages of 055zzz7i, added with CREATOR16.page(). The face itself is made by MADE16 (055zzz7f) and drawn
   by MADEDRAW16 (055zzz7g); this file only asks them. When it opens is decided by HEIRFACE16 (055zzz7j).

   Research (docs/HEIR-CREATOR.md)
   [S] The Sims 4: pull the part itself, front and side mean different things, a photo row for each part; players hate losing their
       shaping when they pick another preset, so here it stays. [S] US 10,275,947 (EA) covers choosing by a cursor on the figure and by
       zoom and then dragging the figure: so there is no cursor here, a part is chosen by stepping, by its name or by its marker, zoom
       never chooses, small parts are a button, and you pull a ring that stands BESIDE the face.
   [S] A longer lens keeps a face true: at arm's length a nose looks up to 30 % wider (Ward et al. 2018). So the lens stands 1.4 m away
       and going nearer narrows it. [S] WCAG 2.2: targets of 24 px at least (44 here on touch), nothing told by colour alone.
   [G] every time, speed and light below.

   How it hangs in the game: CAS.on is set as before (the world is not drawn, its clocks stand still), renderCAS, casPad and casClose are
   wrapped and only answer here while this page is open. Nothing is allocated per frame; pictures and buffers go when it closes.
   Behind S.made16 !== false.
   ===================================================================================================================== */
const CREATOR16 = (() => {
  'use strict';
  const api = { on: false, err: null, now: null, ms: {} };
  let mm = null, dd = null, N = null, root = null, H = [], hi = 0, T = null;   // the maker, the drawer, the page's state, its element; history and place in it; what is being tried
  const M = () => mm || (typeof MADE16 !== 'undefined' ? MADE16 : null), D = () => dd || (typeof MADEDRAW16 !== 'undefined' ? MADEDRAW16 : null);
  api.use = (made, draw) => { mm = made; dd = draw; };   /* tests/creator/stand-in.js */
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); }, to = (v, t, dt, s) => v + (t - v) * (1 - Math.exp(-dt * s));
  const oops = (e, w) => { api.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { console.warn('creator16', w, e); } catch (_) {} };
  const calm = () => !!S.reduce || calm.q && calm.q.matches; try { calm.q = matchMedia('(prefers-reduced-motion:reduce)'); } catch (_) {}
  const DRAFT = 'hh_draft16', KEPT = 'hh_faces16', DIR = 'characters/parts/', TAU = Math.PI * 2;

  /* ---------- the words ---------- */
  const PART = {   /* its name, how to look at it (turn and tilt in radians, towards the side it is on), where it lies in eye distances from the middle of the eyes: out, up, back */
    head: ['Head shape', 1.02, 0, 0, 1.95, .5], face: ['Face shape', .10, 0, .92, .62, .1], forehead: ['Forehead', .22, .04, 0, 1.0, -.42], brows: ['Brows', .16, 0, .52, .34, -.42], eyes: ['Eyes', .12, 0, .5, 0, -.3],
    ears: ['Ears', 1.30, 0, 1.22, -.12, 1.35], cheeks: ['Cheeks', .55, 0, .74, -.55, -.16], nose: ['Nose', .55, 0, 0, -.62, -.72], mouth: ['Mouth', .14, 0, 0, -1.12, -.42],
    jaw: ['Jaw', .72, -.10, .84, -1.28, .35], chin: ['Chin', .40, -.04, 0, -1.72, -.32]
  };
  const ORDER = ['face', 'head', 'forehead', 'brows', 'eyes', 'ears', 'cheeks', 'nose', 'mouth', 'jaw', 'chin'];
  /* the D-pad walks the face the way it lies: up, down, left, right. A sign says which side of the picture; the same press always goes to the same place */
  const WAY = {
    'head': ['top', 'face+', 'face-', 'face+'], 'face-': ['head', 'brows-', 'ears-', 'forehead'], 'face+': ['head', 'brows+', 'forehead', 'ears+'], 'forehead': ['head', 'brows', 'face-', 'face+'], 'brows-': ['forehead', 'eyes-', 'ears-', 'brows+'], 'brows+': ['forehead', 'eyes+', 'brows-', 'ears+'],
    'eyes-': ['brows-', 'cheeks-', 'ears-', 'nose'], 'eyes+': ['brows+', 'cheeks+', 'nose', 'ears+'], 'nose': ['eyes+', 'mouth', 'cheeks-', 'cheeks+'],
    'cheeks-': ['eyes-', 'jaw-', 'ears-', 'nose'], 'cheeks+': ['eyes+', 'jaw+', 'nose', 'ears+'], 'ears-': ['brows-', 'jaw-', '', 'cheeks-'], 'ears+': ['brows+', 'jaw+', 'cheeks+', ''],
    'mouth': ['nose', 'chin', 'jaw-', 'jaw+'], 'jaw-': ['cheeks-', 'bar', 'ears-', 'chin'], 'jaw+': ['cheeks+', 'bar', 'chin', 'ears+'], 'chin': ['mouth', 'bar', 'jaw-', 'jaw+']
  };
  const VERB = { pull: 'Pull', move: 'Move', size: 'Size, turn' };
  const LIGHTS = [   /* where the light comes from, how strong the sun and the sky are, their colour, the picture's own tint, and the sound of the place. [G], matched to the game's own places */
    { id: 'door', word: 'Door', key: [.55, .45, -.70], sun: .62, amb: .72, sc: [1, .985, .96], bl: .05, tint: [1, 1, 1], night: 0 },
    { id: 'noon', word: 'Noon', key: [.32, .74, -.60], sun: .82, amb: .56, sc: [1, 1, 1], bl: .10, tint: [1, .99, .965], night: 0 },
    { id: 'hearth', word: 'Hearth', key: [.55, -.05, -.83], sun: .80, amb: .22, sc: [1, .80, .62], bl: .16, tint: [1, .80, .56], night: 0, flick: .06 },
    { id: 'moon', word: 'Moon', key: [-.45, .75, -.48], sun: .42, amb: .20, sc: [.72, .84, 1], bl: .02, tint: [.66, .82, 1], night: .5 }];
  const DEFLINE = ['The water holds still long enough to show a face.', ''];

  /* ---------- small tools of the page ---------- */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, fn, cls, aria) => { const b = el('button', cls, text); b.type = 'button'; b._f = fn; if (aria) b.setAttribute('aria-label', aria); return b; };
  const $r = q => root.querySelector(q), shown = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';   /* a hidden button cannot be focused: the pad stood still on the last page's light buttons */
  const G16 = n => { try { return typeof bn === 'function' ? bn(n) : String(n); } catch (_) { return String(n); } };
  const INK = '#f6efe1', GOLD = '#e9cd9c', SH = '0 1px 2px #000,0 0 7px #000c,0 0 20px #0009';
  const CSS = `
#cre16{position:fixed;inset:0;z-index:71;overflow:hidden;color:${INK};font:400 var(--t)/1.34 Georgia,"Iowan Old Style","Palatino Linotype",serif;text-shadow:${SH};--t:clamp(14px,2.4vh,27px);--g:max(16px,2.2vw);--cre16-bottom:max(12px,calc(env(safe-area-inset-bottom) + 6px));-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}
#cre16.hidden{display:none}#cre16.port{--t:15px;--g:14px}
#cre16 *{box-sizing:border-box}
#cre16 button{all:unset;box-sizing:border-box;cursor:pointer;position:relative;padding:.28em .5em;opacity:.7;transition:opacity .16s;white-space:nowrap;text-shadow:${SH}}
#cre16 button:hover,#cre16 button.on16{opacity:1}#cre16 button[aria-pressed=true]{opacity:1;color:${GOLD}}
#cre16 button[aria-pressed=true]::after{content:"";position:absolute;left:.5em;right:.5em;bottom:.1em;height:1px;background:${GOLD};box-shadow:0 0 4px #000}
#cre16.far button:focus{opacity:1;outline:0}#cre16.far button:focus:not(.tile):not(.ar)::before{content:"";position:absolute;left:-.12em;top:50%;width:.34em;height:.34em;margin-top:-.17em;border-radius:50%;background:${INK};box-shadow:0 0 6px #000}
#cre16 button:disabled{opacity:.28;cursor:default}
#cre16.touch button{min-height:44px;display:inline-flex;align-items:center}
#cre16 > .pic{position:absolute;inset:0;touch-action:none;outline:0;cursor:grab}
#cre16 .fall{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;background:linear-gradient(90deg,transparent calc(100% - var(--tray) - 9vw),rgba(7,5,4,.50) calc(100% - var(--tray) + 3vw),rgba(7,5,4,.62)),radial-gradient(ellipse 46vw 30vh at 0% 100%,rgba(0,0,0,.42),transparent 100%)}
#cre16.port .fall{background:linear-gradient(180deg,transparent calc(100% - var(--tray) - 70px),rgba(7,5,4,.56) calc(100% - var(--tray) + 26px),rgba(7,5,4,.74))}
#cre16.edit .fall,#cre16.last .fall{opacity:1}#cre16.edit.away .fall{opacity:0}
#cre16 .line{position:absolute;left:max(4.5vw,env(safe-area-inset-left));bottom:calc(var(--cre16-bottom) + 5vh);width:min(46vw,34em);margin:0;font-size:1.12em;opacity:0;transition:opacity .7s;pointer-events:none}
#cre16 .line.up{opacity:1}#cre16.edit .line,#cre16.last .line{bottom:calc(var(--cre16-bottom) + 3.1em);font-size:1em;transition-duration:.25s;width:min(40vw,28em)}
#cre16.port .line{width:auto;right:6vw;bottom:calc(var(--cre16-bottom) + 174px)}#cre16.port.edit .line,#cre16.port.last .line{width:auto;bottom:calc(var(--tray) + 14px)}
#cre16 .three{position:absolute;right:max(4.5vw,env(safe-area-inset-right));bottom:calc(var(--cre16-bottom) + 5vh);display:flex;flex-direction:column;align-items:flex-end;gap:.15em;font-size:1.14em;opacity:0;visibility:hidden;transition:opacity .6s}
#cre16.choose .three,#cre16.last .three{opacity:1;visibility:visible}#cre16.last .three{bottom:var(--cre16-bottom)}
#cre16 .three button{padding:.34em 0;text-align:right}#cre16.port .three{left:6vw;right:6vw;align-items:flex-start;bottom:calc(var(--cre16-bottom) + 12px)}#cre16.port .three button{text-align:left}
#cre16 .ed{opacity:0;visibility:hidden;transition:opacity .35s}#cre16.edit .ed{opacity:1;visibility:visible}#cre16.last .ed.inlast{opacity:1;visibility:visible}
#cre16 .top{position:absolute;left:max(var(--g),env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));display:flex;gap:1.6em;font-size:.88em}
#cre16.port .top{right:var(--g);justify-content:space-between;gap:.4em;font-size:.94em}#cre16 .top>div{display:flex}#cre16 .top button{padding:.3em .55em .3em 0;margin-right:.55em}#cre16 .top button[aria-pressed=true]::after{left:0}
#cre16 .bar{height:auto;margin:0;background:none;overflow:visible;border-radius:0;position:absolute;left:max(var(--g),env(safe-area-inset-left));bottom:var(--cre16-bottom);display:flex;gap:1.1em}#cre16 .bar button{padding-left:0;padding-right:0}
#cre16.port .bar{right:var(--g);justify-content:space-between;gap:.3em;font-size:.94em}
#cre16 .me{position:absolute;right:max(var(--g),env(safe-area-inset-right));bottom:var(--cre16-bottom);font-size:1.08em;opacity:.92!important}
#cre16 .tray{position:absolute;right:max(var(--g),env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));bottom:calc(var(--cre16-bottom) + 2.5em);width:calc(var(--tray) - var(--g));display:flex;flex-direction:column;gap:.34em;min-height:0;transition:opacity .3s,transform .3s}
#cre16.port .tray{left:var(--g);right:var(--g);top:calc(100% - var(--tray));bottom:calc(var(--cre16-bottom) + 44px);width:auto;gap:2px}
#cre16.away .tray{opacity:0!important;visibility:hidden!important;transform:translateX(24px)}
#cre16 .pages{display:flex;justify-content:flex-end;gap:.35em;font-size:.88em;flex:0 0 auto}#cre16.port .pages{justify-content:space-between}
#cre16 .strip{display:flex;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;flex:0 0 auto;font-size:.94em;margin:0 -.4em;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 92%,transparent);padding:0 .5em}
#cre16 .strip::-webkit-scrollbar,#cre16 .ph::-webkit-scrollbar{display:none}
#cre16.big .strip{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none;justify-content:flex-end}
#cre16 .head{display:flex;align-items:baseline;gap:.8em;flex:0 0 auto;min-width:0}
#cre16 .head h2{margin:0;font:400 1.5em/1.15 Georgia,serif;color:${INK}}#cre16 .head span{flex:1 1 auto;min-width:0;font-size:.86em;opacity:.8;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cre16 .head button{font-size:.86em;padding:.3em .2em}
#cre16.port .head h2{font-size:1.2em}
#cre16 .in{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:.4em}
#cre16 .ph{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;scroll-snap-type:x proximity;flex:0 0 auto;padding:3px 2px;-webkit-overflow-scrolling:touch}
#cre16.big .ph{display:grid;grid-template-rows:auto auto;grid-auto-flow:column;grid-auto-columns:max-content;justify-content:start}
#cre16 .tile{--w:92px;flex:0 0 auto;width:var(--w);height:var(--w);padding:0!important;display:flex!important;align-items:center;justify-content:center;text-align:center;white-space:normal!important;font-size:.82em;line-height:1.2;overflow:hidden;opacity:.80!important;background-color:rgba(20,15,11,.36);background-repeat:no-repeat;scroll-snap-align:center;border-radius:2px;transition:opacity .16s,transform .16s,filter .16s;filter:saturate(.92)}
#cre16.big .tile{--w:clamp(92px,13.2vh,150px)}#cre16.port .tile{--w:100px}#cre16.low .tile{--w:86px}
#cre16 .tile.wide{height:calc(var(--w)*1.25)}
#cre16 .tile.on16,#cre16 .tile:hover,#cre16.far .tile:focus{opacity:1!important;filter:none;outline:0}#cre16.far .tile:focus{transform:scale(1.045);z-index:1;box-shadow:0 0 0 1.5px ${INK},0 4px 18px #000a}
#cre16 .tile[aria-pressed=true]::after{left:12%;right:12%;bottom:4px;height:2px}
#cre16 .tile i{font-style:normal;padding:0 .35em}#cre16 .tile.pic i{position:absolute;left:0;right:0;bottom:.5em;opacity:.95}
#cre16 .tell{min-height:2.5em;margin:0;font-size:.92em;font-style:italic;opacity:.92;flex:0 0 auto}#cre16.port .tell{min-height:1.3em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cre16 .num{overflow-y:auto;touch-action:pan-y;scrollbar-width:none;flex:1 1 0;min-height:86px;padding:0 6px 10px;margin:0 -6px;-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 22px),transparent)}#cre16 .num::-webkit-scrollbar{display:none}
#cre16 .num h3{margin:.5em 0 .1em;font:italic 400 .86em/1.3 Georgia,serif;opacity:.72}
#cre16 .sl{position:relative;display:grid;grid-template-columns:1fr auto 1fr;gap:0 .8em;align-items:baseline;font-size:.88em;line-height:1.2;padding:.34em 0 1.18em;cursor:ew-resize;outline:0;opacity:.84;transition:opacity .16s}
#cre16 .sl span{opacity:.86}#cre16 .sl .b{text-align:right}#cre16 .sl.lo .a,#cre16 .sl.hi .b{opacity:1;color:${GOLD}}#cre16 .sl output{font-size:.92em;font-variant-numeric:tabular-nums;opacity:.8}
#cre16 .sl .tr{position:absolute;left:0;right:0;bottom:.62em;height:1.5px;background:rgba(246,239,225,.40);box-shadow:0 0 4px #000a}
#cre16 .sl .tr i{position:absolute;top:-3.5px;width:1.5px;height:8px;margin-left:-.7px;background:rgba(246,239,225,.6)}#cre16 .sl .tr u{position:absolute;top:0;height:1.5px;background:${GOLD}}
#cre16 .sl .tr b{position:absolute;top:-5.5px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:${INK};box-shadow:0 0 5px #000c;transition:transform .14s}
#cre16 .sl:hover,#cre16.far .sl:focus{opacity:1}#cre16.far .sl:focus .tr b{transform:scale(1.4)}#cre16.far .sl:focus::before{content:"";position:absolute;left:-6px;top:.62em;width:.36em;height:.36em;border-radius:50%;background:${INK};box-shadow:0 0 6px #000}
#cre16.touch .sl{min-height:48px;padding:.5em 0 1.5em;font-size:.94em}#cre16.touch .sl .tr{bottom:.86em}#cre16.touch .sl .tr b{width:16px;height:16px;top:-7.5px;margin-left:-8px}
#cre16 .verbs .gap{margin-left:auto}#cre16.port .verbs .gap,#cre16.low .verbs .gap{margin-left:0}
#cre16.noface .bar [data-k=stir],#cre16.noface .bar [data-k=faces]{display:none!important}
#cre16.port .head,#cre16.low .head,#cre16.port .tell,#cre16.low .tell{display:none}
#cre16.port .me{bottom:var(--cre16-bottom)}#cre16.port .bar{right:calc(var(--g) + 5.6em)}#cre16.port .me{font-size:.94em;padding-left:0;padding-right:0}
#cre16 .verbs,#cre16 .more{display:flex;gap:.25em 1.05em;flex-wrap:wrap;flex:0 0 auto;font-size:.92em}#cre16 .verbs button,#cre16 .more button{padding-left:0;padding-right:0}#cre16 .verbs button[aria-pressed=true]::after,#cre16 .more button[aria-pressed=true]::after{left:0;right:0}
#cre16 .more{font-size:.88em}#cre16.port .verbs,#cre16.port .more,#cre16.low .verbs,#cre16.low .more{gap:.1em 1.05em;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#cre16.port .verbs button,#cre16.port .more button,#cre16.low .verbs button{min-height:40px}
#cre16 svg.thr{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#cre16 .ring{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
#cre16 .ring .o{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;touch-action:none;cursor:grab;display:block}
#cre16 .ring .o::before{content:"";position:absolute;inset:9px;border-radius:50%;border:1.6px solid ${INK};box-shadow:0 0 5px #000b,inset 0 0 5px #0008;transition:inset .15s}
#cre16 .ring.held .o::before{inset:6px;border-color:#fff}
#cre16 .ring .ar{position:absolute;min-width:44px;min-height:44px;display:flex!important;align-items:center;justify-content:center;font-size:.80em;padding:0;opacity:.82!important;touch-action:none;transition:opacity .2s}
#cre16 .ring .ar b{font:400 1.15em/1 system-ui,sans-serif;margin:.1em .22em}
#cre16 .ring .l{right:26px;top:-22px;flex-direction:row}#cre16 .ring .r{left:26px;top:-22px;flex-direction:row}
#cre16 .ring .u{left:-60px;width:120px;bottom:24px;flex-direction:column;justify-content:flex-end}#cre16 .ring .d{left:-60px;width:120px;top:24px;flex-direction:column;justify-content:flex-start}
#cre16 .ring .nm{position:absolute;left:-80px;width:160px;top:26px;text-align:center;font-size:.86em;display:none;text-shadow:0 1px 3px #000,0 0 8px #000}#cre16.aim .ring .nm{display:block}#cre16.aim .ring .ar{opacity:0!important}
#cre16 .ring.held .ar{opacity:.25!important}#cre16 .ring .ar:empty{display:none!important}#cre16 .ring .off{opacity:0!important;pointer-events:none}
#cre16 > .dots{position:absolute;left:0;top:0;pointer-events:none;transition:opacity .4s}
#cre16 > .dots button{position:absolute;left:-22px;top:-22px;width:44px;height:44px;min-height:0!important;padding:0;pointer-events:none;opacity:1}
#cre16 > .dots button::before{content:""!important;position:absolute!important;left:19.5px!important;top:19.5px!important;width:5px!important;height:5px!important;margin:0!important;border-radius:50%;background:${INK}!important;box-shadow:0 0 4px #000a!important;opacity:.62}
#cre16 > .dots button.on16::before{opacity:0}#cre16 > .dots.quiet,#cre16.far > .dots,#cre16.choose > .dots{opacity:0}
#cre16 .hint{position:absolute;left:max(var(--g),env(safe-area-inset-left));bottom:calc(var(--cre16-bottom) + 2.1em);margin:0;font-size:.8em;opacity:.72;pointer-events:none;white-space:nowrap}
#cre16 .hint i{display:inline-grid;place-items:center;min-width:1.6em;height:1.6em;padding:0 .3em;border:1.3px solid ${INK};border-radius:1em;font:700 .78em/1 system-ui,sans-serif;margin:0 .35em 0 .9em}#cre16 .hint i:first-child{margin-left:0}
#cre16:not(.far) .hint,#cre16.water .hint{display:none}#cre16.edit .line{margin-bottom:1.4em}
#cre16 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#cre16 .times{position:absolute;left:8px;top:44px;font:600 11px/1.4 ui-monospace,monospace;white-space:pre;opacity:.9;pointer-events:none}
#cre16 input.code{all:unset;box-sizing:border-box;width:100%;border-bottom:1px solid ${INK};padding:.4em 0;font:400 16px/1.3 ui-monospace,monospace;user-select:text;-webkit-user-select:text}
body.reduce #cre16 *,body.reduce #cre16{transition-duration:.01s!important}
body.cre16on #screen{visibility:hidden!important}
body.cre16on #toast,body.cre16on #cas,body.cre16on #compass837,body.cre16on #padHints,body.cre16on #touch,body.cre16on #xs4tip{display:none!important}`;
  /* ---------- the pages, the photos, the places of light: what others hand in ---------- */
  const PAGES = new Map([['face', { id: 'face', word: 'Face', order: 10, own: true }]]);
  api.page = o => { if (!o || !o.id) return; PAGES.set(o.id, o); if (N && root) tabs(); };
  const pagesNow = () => [...PAGES.values()].filter(p => (!N.opts.pages || N.opts.pages.includes(p.id)) && !(typeof p.when === 'function' && p.when(N) === false)).sort((a, b) => (a.order || 50) - (b.order || 50));
  const FILES = { tiles: null, plates: null, wait: null };
  const get = f => fetch(DIR + f + (mark() ? '?v=' + mark() : '')).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r; });
  const mark = () => { try { return M().mark || ''; } catch (_) { return ''; } };
  /* the downloads, begun while the years panel is still being read */
  api.fetch = () => {
    if (FILES.wait) return FILES.wait; const m = M(), d = D(), jobs = [];
    if (m && !m.ready && m.load) jobs.push(Promise.resolve(m.load(f => fetch(DIR + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }))));
    if (d && typeof d.load === 'function') jobs.push(Promise.resolve(d.load()));
    const need = Promise.all(jobs).then(() => {
      get('tiles.json').then(r => r.json()).then(j => { FILES.tiles = j; if (N && N.phase === 'edit') redraw(); }).catch(() => { FILES.tiles = FILES.tiles || {}; });
      get('plates.json').then(r => r.json()).then(j => { FILES.plates = j; if (N) light(N.light); }).catch(() => { FILES.plates = FILES.plates || {}; });
    });
    FILES.wait = need.catch(e => { FILES.wait = null; throw e; }); return FILES.wait;
  };

  /* ---------- history: one gesture, one step, in words ---------- */
  const SKIP = { uid: 1, _v: 1, face16: 1 }; let lastD = '';
  const geneText = () => { const o = {}; for (const k in N.dna) if (!SKIP[k]) o[k] = N.dna[k]; const t = JSON.stringify(o); return lastD = t === lastD ? lastD : t; };
  const snap = () => ({ r: JSON.stringify(N.recipe), d: geneText() });
  function put(s) {   /* the state s, on the same dna object everybody holds */
    N.recipe = JSON.parse(s.r); N.dna.face16 = N.recipe;
    if (s.d !== geneText()) { const g = JSON.parse(s.d); for (const k of Object.keys(N.dna)) if (!SKIP[k] && !(k in g)) delete N.dna[k]; Object.assign(N.dna, g); }
  }
  function delta(a, b) {   /* what has to be made again between two states */
    const w = { points: false, skin: false, hair: false, body: false }, x = JSON.parse(a.r), y = JSON.parse(b.r); if (a.d !== b.d) { const p = JSON.parse(a.d), q = JSON.parse(b.d); for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) if (!UNSEEN[k] && JSON.stringify(p[k]) !== JSON.stringify(q[k])) { if (WORN[k]) w.dress = true; else w.body = true; } }
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (JSON.stringify(x[k]) === JSON.stringify(y[k])) continue;
      if (k === 'skin' || k === 'eye' || k === 'browCol') w.skin = true; else if (k === 'hair' || k === 'beard') w.hair = w.skin = true; else if (k === 'parts') w.points = w.skin = true; else if (k !== 'pin' && k !== 'from' && k !== 'seed' && k !== 'free') w.points = true; }
    return w;
  }
  const UNSEEN = { walk: 1, voice16: 1 }, WORN = { wear16: 1, wear120: 1, out: 1, islandBorn115: 1, mix118: 1, main118: 1 };   /* in the history, but no reason to build the figure again: how one walks and sounds; and what is worn only dresses it anew */
  const some = w => w.points || w.skin || w.hair || w.body || w.dress;
  const here = () => H[hi] && H[hi].s;
  const sorted = o => Array.isArray(o) ? o.map(sorted) : o && typeof o === 'object' ? Object.keys(o).sort().reduce((q, k) => { const v = sorted(o[k]); if (!(v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length)) q[k] = v; return q; }, {}) : o, unpinned = r => { const o = JSON.parse(r); delete o.pin; return JSON.stringify(sorted(o)); };
  function step(words, opt) {
    const s = snap(), c = here(); if (c && c.d === s.d && (c.r === s.r || unpinned(c.r) === unpinned(s.r))) { H[hi].s = s; return false; } opt = opt || {};   /* what stays when stirred is no change of the face */
    H.length = hi + 1; const now = performance.now(), top = H[hi];
    if (opt.merge && top && top.merge === opt.merge && now - top.t < 1600 && hi > 0) Object.assign(top, { s, words, t: now });
    else { H.push({ s, words, part: opt.part, page: N.page, merge: opt.merge || '', t: now }); if (H.length > 61) H.shift(); hi = H.length - 1; }
    N.changed = now; bars(); return true;
  }
  function show(what, ms) {   /* bring the picture up to date; only the newest call counts */
    const d = D(), n = ++N.shows; if (!some(what)) return Promise.resolve(true); if (what.body || what.dress) N.dna._v = (N.dna._v || 1) + 1; what.ms = ms || 0; N.dna.face16 = N.recipe; N.grip = null;
    let r; try { r = d.show(N.dna, N.age, what); } catch (e) { oops(e, 'show'); } return Promise.resolve(r).then(() => { if (N && n === N.shows) redots(); return !!N && n === N.shows; }, e => { oops(e, 'show'); return false; });
  }
  /* one finished change */
  api.change = (words, fn, what, opt) => {
    if (!N) return Promise.resolve(false); api.flush(); const a = snap(); let r; try { r = fn(N.recipe, N.dna); } catch (e) { oops(e, 'change'); put(a); return Promise.resolve(false); }
    if (r && r.v) N.recipe = r; N.dna.face16 = N.recipe; const b = snap(), w = Object.assign(delta(a, b), what && pickTrue(what)); if (!step(words, opt)) return Promise.resolve(false); if (!(opt && opt.calm)) tell(words); return show(w, opt && opt.ms != null ? opt.ms : 260);
  };
  const pickTrue = w => { const o = {}; for (const k in w) if (w[k]) o[k] = w[k]; return o; };
  /* a photo or a colour tried on: always from the state before the first try */
  api.try = (fn, what, ms) => {
    if (!N) return Promise.resolve(false); const from = snap(); if (!T) T = { s: here() }; put(T.s); let r; try { r = fn(N.recipe, N.dna); } catch (e) { oops(e, 'try'); } if (r && r.v) N.recipe = r;
    N.dna.face16 = N.recipe; return show(Object.assign(delta(from, snap()), what && pickTrue(what)), ms == null ? 260 : ms);
  };
  api.keep = (words, opt) => { if (!N || !T) return false; T = null; const did = step(words || 'A change', opt); if (did && words && !(opt && opt.calm)) tell(words); return did; };
  api.back = () => { if (!N || !T) return false; const from = snap(), t = T; T = null; put(t.s); show(delta(from, t.s), 200); return true; };
  api.flush = () => { if (!N) return; if (sliding) slideRest(); if (pull.on) endPull(); const p = PAGES.get(N.page); try { if (p && p.flush) p.flush(); } catch (e) { oops(e, 'flush'); } if (T && T.late) { const f = T.late; T.late = null; f(); } if (T && T.photo) { api.back(); if (N.row) N.row.drop(); } if (T) { const w = T.words; api.keep(w || 'A photo tried on', { part: N.part }); } };
  const keepTried = () => { if (!T) return; const it = N.row && N.row.tried; api.keep(T.words || 'A photo tried on', { part: N.part, calm: 1 }); if (it) { N.row.set(it.id); N.row.drop(); } };   /* a photo is being looked at and the ring is pulled: then it is this one that is wanted */
  const refresh = () => { const p = PAGES.get(N.page); try { if (p && p.refresh) p.refresh(); } catch (e) { oops(e, 'refresh'); } if (N.page === 'face') redraw(); };
  function go(n) {
    if (T && T.photo && n < 0) { api.back(); if (N.row) N.row.drop(); tell('Put back.'); return true; } api.flush(); const k = hi + n; if (k < 0 || k >= H.length) { tell(n < 0 ? 'Nothing left to undo.' : 'Nothing to put back.'); return false; }
    const a = snap(), words = n < 0 ? H[hi].words : H[k].words, st = n < 0 ? H[hi] : H[k]; hi = k; put(H[hi].s); N.changed = performance.now(); show(delta(a, snap()), 260); bars();
    if (st.page === 'face' && N.page === 'face' && st.part && st.part !== N.part && PART[st.part]) part(st.part, N.side, true); else refresh();
    tell(n < 0 ? (st.part && PART[st.part] ? PART[st.part][0] + ' as ' + (/s$/.test(st.part) ? 'they were' : 'it was') + '.' : words + ': taken back.') : words + ': put back.'); return true;
  }
  api.undo = () => go(-1); api.redo = () => go(1);
  function peek(on) {   /* the face as it came, while the button is held or until it is pressed again */
    if (!N || !!N.peek === !!on) return; if (on) { api.flush(); N.peek = snap(); put(N.base); show(delta(N.peek, N.base), 120); } else { const s = N.peek, a = snap(); N.peek = null; put(s); show(delta(a, s), 120); } bars();
    tell(on ? 'The face as it came.' : 'Your face.');
  }

  /* ---------- the draft: a second after a change it is safe ---------- */
  function draft() { if (!N || !N.ready || N.closing) return; try { const s = T ? here() : N.peek || snap(); localStorage.setItem(DRAFT, JSON.stringify({ uid: N.orig.uid, recipe: JSON.parse(s.r), dna: JSON.parse(s.d), base: N.base, page: N.page, part: N.part, name: N.name, phase: N.phase, t: Date.now() })); N.saved = performance.now(); } catch (e) { oops(e, 'draft'); } }
  api.draft = uid => { try { const d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); return d && d.recipe && String(d.uid) === String(uid) ? d : null; } catch (_) { return null; } };
  const undraft = () => { try { localStorage.removeItem(DRAFT); } catch (_) {} };
  const kept = () => { try { const k = JSON.parse(localStorage.getItem(KEPT) || '[]'); return Array.isArray(k) ? k.slice(0, 6) : []; } catch (_) { return []; } };
  const keptSet = k => { try { localStorage.setItem(KEPT, JSON.stringify(k.slice(0, 6))); return true; } catch (e) { oops(e, 'faces'); return false; } };

  /* ---------- sound: water, a wet thumb on clay, a dull tap where the flesh ends ---------- */
  const snd = { b: {}, clay: null };
  const heard = () => typeof AC !== 'undefined' && AC && AC.state !== 'closed' && S.volume > 0 && !!master;
  snd.load = () => { if (!heard()) return; for (const n of ['water-hand', 'clay-tap']) if (!snd.b[n]) { snd.b[n] = 1; fetch('audio/sfx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => { snd.b[n] = b; }).catch(() => { snd.b[n] = null; }); } };
  snd.play = (n, v, rate) => { try { if (!heard()) return; const b = snd.b[n]; if (!b || b === 1) { snd.load(); return; } const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = v; s.connect(g); g.connect(master); s.start(); } catch (_) {} };
  snd.clayOn = () => { try { if (!heard() || !noiseBuffer || snd.clay) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuffer; s.loop = true; s.playbackRate.value = .35; f.type = 'bandpass'; f.frequency.value = 240; f.Q.value = 1.1; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); snd.clay = { s, f, g, v: 0 }; } catch (_) {} };
  snd.rub = v => { const c = snd.clay; if (!c) return; v = cl(v, 0, 1); if (Math.abs(v - c.v) < .015) return; c.v = v; try { c.g.gain.setTargetAtTime(v * .16, AC.currentTime, .05); c.f.frequency.setTargetAtTime(210 + v * 190, AC.currentTime, .06); } catch (_) {} };
  snd.off = () => { try { if (snd.clay) { snd.clay.s.stop(); snd.clay.g.disconnect(); } } catch (_) {} snd.clay = null; snd.b = {}; };
  const bump = () => { try { if (DEV === 'pad' && S.haptics !== false && typeof rumble === 'function') rumble(0, .12, 40); else if (DEV === 'touch' && S.haptics !== false && navigator.vibrate) navigator.vibrate(8); } catch (_) {} snd.play('clay-tap', .16, .7); };

  /* ---------- the picture: the lens, the place, the water ---------- */
  const PM = new Float32Array(16), VM = new Float32Array(16), VP = new Float32Array(16), VIEW = { vp: VP, x: 0, y: 0, w: 1, h: 1 }, FACE = { smile: .02, lx: 0, ly: 0 }, OPT = { face: FACE };
  const FOG = [.1, .09, .08], LAB = { key: [.5, .4, -.7], rim: [0, 0, 0, 0] }, LL = { vp: VP, lab: LAB, sc: [1, 1, 1], lvl: 1.04, amb: .58, sunF: .6, bl: .05, fogNear: 200, fogFar: 400, fogCol: FOG, a: 1 }, TINT = [1, 1, 1];
  const POSE = { lx: 0, ly: 0, lid: 0, smile: 0, talk: 0, still: 0, brow: 0 };   /* what the face does while this is open (MADEDRAW16.pose) */
  const C = { turn: 0, turnT: 0, tilt: 0, tiltT: 0, ppm: 1000, ty: 1.55, cx: 0, cy: 0, zoom: 1, hand: -9, near: 'face', t: 0, first: true, fp: false, dist: 1.4 };
  const R = { x: 0, y: 0, ox: 0, oy: 0, ax: 0, ay: 0, tight: 0, half: 100, mx: 0, my: 0, ok: false }, p0 = new Float32Array(4), p1 = new Float32Array(4), LAY = { w: 1, h: 1, port: false, tray: 300, fx: 0, fw: 1, fh: 1, big: false };
  const GLX = { bg: null, wat: null, mul: null, tex: null, texW: 0, texH: 0, plate: {}, blank: null };
  const bgProg = () => GLX.bg || (GLX.bg = mkProg('attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,.9999,1.);}',
    `precision highp float;varying vec2 vU;uniform sampler2D uS;uniform vec4 uF;uniform vec3 uT;uniform float uV;
void main(){vec2 p=(vU-.5)*uF.xy+uF.zw;vec3 c=texture2D(uS,clamp(p,vec2(.004),vec2(.996))).rgb;vec2 q=(vU-.5)*vec2(1.25,1.1);c*=1.-.42*smoothstep(.35,.98,length(q));
float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.008;gl_FragColor=vec4(c*uV/uT,1.);}`));
  const mulProg = () => GLX.mul || (GLX.mul = mkProg('attribute vec2 aQ;void main(){gl_Position=vec4(aQ,0.,1.);}', 'precision mediump float;uniform vec3 uT;void main(){gl_FragColor=vec4(uT,1.);}'));
  /* the basin: what was drawn, seen in dark water, with the ring a hand leaves and the small waves that never quite stop */
  const watProg = () => GLX.wat || (GLX.wat = mkProg('attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}',
    `precision highp float;varying vec2 vU;uniform sampler2D uS;uniform vec4 uW,uC;uniform vec2 uB;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float wv(vec2 p){float t=uW.y;float h=sin(p.x*6.3+t*.9+sin(p.y*3.1+t*.4))*.30+sin(p.y*8.1-t*1.1+p.x*2.7)*.26+sin((p.x*.8+p.y)*14.7+t*1.7)*.09;h*=.55;
 float a=uW.z;if(a>=0.){vec2 q=p-vec2(.10,-.12);float r=length(q),d=r-a*.55;h+=uW.w*(2.7*sin(d*40.)*exp(-d*d*42.)*exp(-a*1.05)+1.5*sin(r*30.-a*13.)*exp(-r*2.2)*exp(-a*1.9));}return h;}
void main(){float s=min(1.,uC.z*.73);vec2 p=(vU-uC.xy)*vec2(uC.z,1.)/s;float e=.0045,h=wv(p);vec2 g=vec2(wv(p+vec2(e,0.))-h,wv(p+vec2(0.,e))-h)/e;vec2 o=g*.00235*uW.x*s;o.x/=uC.z;
 vec3 c=texture2D(uS,clamp(vU+o,vec2(.002),vec2(.998))).rgb;if(uW.x<.002){gl_FragColor=vec4(c,1.);return;}
 vec3 soft=(c*2.+texture2D(uS,clamp(vU+o*1.5+vec2(uB.x,uB.y)*1.6,vec2(.002),vec2(.998))).rgb+texture2D(uS,clamp(vU+o*.6-vec2(uB.x,uB.y)*1.6,vec2(.002),vec2(.998))).rgb)*.25;
 float r=length(p*vec2(.86,1.)-vec2(0.,-.02)),R=.56;vec3 sun=vec3(.420,.550,.722);
 vec3 deep=vec3(.030,.034,.032)+vec3(.022,.016,.010)*ns(p*5.);vec3 w=deep+soft*vec3(.60,.66,.64)*uC.w;
 vec3 n=normalize(vec3(-g*.075,1.));float sk=max(dot(n,sun),0.);w+=vec3(.80,.86,.88)*(pow(sk,90.)*.55+pow(sk,16.)*.045);
 vec2 q=p+g*.042;w+=vec3(.062,.074,.080)*(1.-.62*uC.w)*smoothstep(-.55,.62,q.y+.35*q.x);
 float win=(1.-smoothstep(.085,.150,abs(q.x+.30+q.y*.10)))*(1.-smoothstep(.150,.205,abs(q.y-.21)));win*=1.-.55*(1.-smoothstep(.004,.016,abs(q.x+.30+q.y*.10)));w+=vec3(.40,.43,.42)*win*mix(.42,.10,uC.w);
 w*=mix(.36,1.,1.-smoothstep(R-.26,R,r));
 vec2 e2=normalize(p*vec2(.86,1.)+vec2(1e-4,.02));float un=ns(e2*2.3+3.);R+=(un-.5)*.012;float wd=.060+.022*ns(e2*3.1+11.);
 float gr=ns(p*46.)*.5+ns(p*120.)*.32+ns(p*13.)*.4,st=ns(vec2(r*230.,e2.x*8.+e2.y*3.)),kk=clamp((r-R)/wd,0.,1.)*2.-1.;
 vec3 ln=normalize(vec3(e2*(kk*abs(kk)*1.7+(st-.5)*.16)+vec2(ns(p*31.)-.5,ns(p*31.+7.)-.5)*.42,1.));float li=max(dot(ln,sun),0.);
 vec3 clay=mix(vec3(.300,.150,.088),vec3(.105,.075,.058),smoothstep(.45,.85,ns(p*4.3+1.7)))*(.58+.34*gr+.16*st);vec3 rim=clay*(.13+1.0*li)+vec3(.50,.47,.43)*pow(max(dot(ln,normalize(sun+vec3(0.,0.,1.))),0.),22.)*(.05+.10*st);
 vec3 floor2=vec3(.052,.040,.030)*(.55+.75*gr)*(.25+.75*smoothstep(R+wd-.004,R+.24,r))*(1.-.5*smoothstep(R+.25,R+.8,r));
 rim=mix(rim,floor2,smoothstep(R+wd-.003,R+wd+.002,r));rim*=mix(.45,1.,smoothstep(R,R+.014,r));
 w=mix(w,rim,smoothstep(R-.002,R+.002,r));
 gl_FragColor=vec4(mix(c,w,uW.x),1.);}`));
  /* until the pictures of real places are there (plates.json): a dark room out of focus, painted once */
  function painted(L) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), a = { door: ['#17120e', '#2c231b', '#6d6250'], noon: ['#8d7a5f', '#b7a382', '#d9cfb6'], hearth: ['#0c0705', '#24110a', '#8a4318'], moon: ['#070a10', '#10161f', '#33404f'] }[L.id];
    const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, a[0]); g.addColorStop(.62, a[1]); g.addColorStop(1, a[0]); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    const blob = (X, Y, r, col, al) => { const q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = al; x.fillStyle = q; x.fillRect(0, 0, 256, 128); };
    for (let i = 0; i < 5; i++) blob(44 + i * 3, 30 + i * 14, 40, a[2], .22); blob(206, 88, 70, a[2], .16); blob(128, 132, 90, a[1], .4); x.globalAlpha = 1; return c;
  }
  function texture(img) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, null); return t; }
  function light(id) {
    const i = Math.max(0, LIGHTS.findIndex(l => l.id === id)), L = LIGHTS[i], J = FILES.plates && FILES.plates[L.id]; N.light = L.id; N.L = J ? Object.assign({}, L, { key: J.key || L.key, sun: J.sun ?? L.sun, amb: J.amb ?? L.amb, sc: J.sky || J.sc || L.sc, tint: J.tint || L.tint, bl: J.bounce ?? J.bl ?? L.bl, flick: J.flicker ?? L.flick }) : L;
    if (J && J.file && (!GLX.plate[L.id] || GLX.plate[L.id].own)) { const im = new Image(); im.onload = () => { if (!N) return; try { if (GLX.plate[L.id]) gl.deleteTexture(GLX.plate[L.id].t); GLX.plate[L.id] = { t: texture(im), a: im.width / im.height }; } catch (e) { oops(e, 'plate'); } }; im.src = DIR + J.file + (mark() ? '?v=' + mark() : ''); }
    if (!GLX.plate[L.id]) GLX.plate[L.id] = { t: texture(painted(L)), a: 2, own: 1 };
    if (root) root.querySelectorAll('.lights button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === L.id)));
  }
  /* where things stand on the screen, in CSS px. Worked out when the window or the page changes, never in between */
  function lay() {
    if (!root || !N) return; const w = innerWidth, h = innerHeight, port = h > w * 1.02, big = !port && h >= 600 && w >= 1000;
    LAY.w = w; LAY.h = h; LAY.port = port; LAY.big = big; LAY.tray = port ? Math.round(cl(h * .49, 330, 470)) : Math.round(cl(w * (h < 460 ? .38 : .30), 290, 580));
    const open = (N.phase === 'edit' || N.phase === 'last') && !N.away; LAY.fx = 0; LAY.fw = port || !open ? w : w - LAY.tray; LAY.fh = port && open ? h - LAY.tray : h;
    root.classList.toggle('noface', !faceOk()); root.classList.toggle('port', port); root.classList.toggle('big', big); root.classList.toggle('low', !port && !big); root.classList.toggle('touch', DEV === 'touch' || (DEV === '' && typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches)); root.style.setProperty('--tray', LAY.tray + 'px');
  }
  const NEAR = { face: 1, near: 1.62, head: .80, body: 0 };
  function aimLens(dt, snap) {   /* the lens glides to where it should be */
    const b = bodyDims(N.dna, N.age), whole = C.near === 'body', s = snap || calm() ? 1e3 : 5.2, up = N.shown && D().eyesUp ? D().eyesUp(N.dna) : 0; if (up > .5 && Math.abs(up - (N.eyesUp || 0)) > .012) { if (!N.eyesUp) C.first = true; N.eyesUp = up; }      /* where the eyes really are: a body of our own people is not as long as its genes would make it */
    const hy = N.eyesUp || b.legLen + .075 * b.H / 1.75 + b.torso + b.neck + b.headH * .5; 
    const tall = b.H * HSC;      /* as tall as the world draws them */
    const fw = LAY.fw, fh = LAY.fh, port = LAY.port, open = N.phase === 'edit' && N.page === 'face';
    const face = Math.min(fh * (port ? .64 : open ? .75 : .67) / .30, fw * (open ? (port ? .56 : .44) : .60) / .215), want = (whole ? fh * (port ? .90 : .86) / (tall * 1.05) : face * (NEAR[C.near] || 1)) * C.zoom;
    let ty = whole ? tall * .50 : hy + (C.near === 'head' ? -.035 : -.005); if (!whole && C.near === 'near') ty = hy + cl((PART[N.part] || PART.nose)[4] * .045, -.07, .07);
    if (!whole) ty -= (C.zoom - 1) * .012;
    const cx = LAY.fx + fw * (open && port ? .44 : open && !port ? .47 : .5), cy = fh * (N.phase === 'edit' || N.phase === 'last' ? (port ? .52 : .50) : .47), k = C.first ? 1e3 : s;
    C.ppm = to(C.ppm, want, dt, k); C.ty = to(C.ty, ty, dt, k); C.cx = to(C.cx, cx, dt, k); C.cy = to(C.cy, cy, dt, k); C.dist = to(C.dist, whole ? 4.4 : 1.4, dt, k); C.turn = to(C.turn, C.turnT, dt, k * .9); C.tilt = to(C.tilt, C.tiltT, dt, k * .9); C.first = false;
    const dist = C.dist, fov = 2 * Math.atan(LAY.h / 2 / C.ppm / dist), pitch = C.tilt, yaw = Math.PI;
    camEx = 0; camEz = -dist * Math.cos(pitch); camEy = C.ty - Math.sin(pitch) * dist;
    persp(PM, fov, LAY.w / LAY.h, .05, 60); PM[8] -= C.cx / LAY.w * 2 - 1; PM[9] -= 1 - C.cy / LAY.h * 2; viewM(VM, camEx, camEy, camEz, yaw, pitch); mmul(VP, PM, VM); VIEW.w = LAY.w; VIEW.h = LAY.h;
  }
  /* nobody wears a veil, hood or hat in here: the hair is what is being looked at. Their outfit itself is left as it is */
  const BARE = { of: null, out: null }; function bareHead(d) { const o = d.out && d.out.everyday; if (!o || !o.head || o.head === 'none') return null; if (BARE.of !== o) { BARE.of = o; BARE.out = Object.assign({}, o, { head: 'none' }); } return BARE.out; }
  const quad = pr => { gl.useProgram(pr.p); enableAttrs(pr.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0); };
  /* Keilan hides are cut to this very body in slices of a few ms a picture (GARB16, 055zzz7d), and until they are ready the rough old ones show, torn at the armpits. In the world others wait too;
     in here there is only this one person and little else to do, so a third of every picture's time goes to the sewing while there is any */
  /* the whole figure is small in the picture and its own shadow is most of what is seen of it: more sky on it than on a face near by, in every light. And while the body is being shaped the arms hang,
     a hand's width further out than they would (055zzzzzz3 folds them or lays the hands together now and then), so the hips and the waist can be seen and taken hold of */
  const FILL = .34, NEARFILL = .2;   /* a face is to be judged feature by feature, dark skin as well as light: a little more sky than the place itself would give */
  if (typeof HH !== 'undefined') HH.on('poseBones:pose', (A, D, dn, o) => { if (!N || dn !== N.dna || !(N.fill > .01)) return; const S16 = HH.stand16, k = N.fill * .15; if (S16 && S16.hold) S16.hold(A, D, dn, o, 'hang', 1, .9); A.lz -= k; A.rz += k; }, { id: 'poseBones:pose@creator16', owner: 'claudeB', order: 1700 });
  function sew(dt) { if (typeof GARB16 === 'undefined' || !GARB16.hurry) return; try { N.sewing = GARB16.hurry(cl(dt * 330, 6, 90), 1e9); } catch (e) { oops(e, 'sew'); } }
  /* the picture of the place behind them */
  function place(W, H_) {
    gl.viewport(0, 0, W, H_); gl.clearColor(.03, .026, .022, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    const pl = GLX.plate[N.light]; if (pl) { const pr = bgProg(), a = W / H_, k = a > pl.a ? 1 : a / pl.a, z = .94; quad(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pl.t); gl.uniform1i(pr.u.uS, 0); gl.uniform4f(pr.u.uF, k * z, (a > pl.a ? pl.a / a : 1) * z, .5 - C.turn * .006, .5 + C.tilt * .05); gl.uniform3f(pr.u.uT, TINT[0], TINT[1], TINT[2]); gl.uniform1f(pr.u.uV, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  }
  function draw() {
    const now = performance.now() / 1000, dt = Math.min(.1, Math.max(.001, now - (C.t || now))), W = cv.width, H_ = cv.height; C.t = now; if (LAY.w !== innerWidth || LAY.h !== innerHeight) { lay(); ringWords(); }
    clock(now, dt); act(dt); aimLens(dt, false); face(now, dt);
    const L = N.L, flick = L.flick ? 1 - L.flick * (.5 + .5 * Math.sin(now * 11.3) * Math.sin(now * 7.1 + 1.3)) : 1, kl = Math.hypot(L.key[0], L.key[1], L.key[2]);
    LAB.key[0] = L.key[0] / kl; LAB.key[1] = L.key[1] / kl; LAB.key[2] = L.key[2] / kl; const fw = C.near === 'body' ? 1 : 0; N.fill = N.fill == null ? fw : N.fill + (fw - N.fill) * Math.min(1, dt * 4);
    LL.amb = L.amb + (L.night ? .08 : NEARFILL) * (1 - N.fill) + N.fill * FILL; LL.sunF = L.sun * flick * 1.22; LL.bl = L.bl; for (let i = 0; i < 3; i++) { LL.sc[i] = L.sc[i]; TINT[i] = L.tint[i]; }
    const Q = typeof LOOK831 !== 'undefined' ? LOOK831 : null, q0 = Q ? Q.n : 0, q1 = Q ? Q.k : 0, q2 = Q ? Q.grim : 0, q3 = Q ? Q.dread : 0; if (Q) { Q.n = L.night; Q.k = 0; Q.grim = 0; Q.dread = 0; }
    /* the cloth counts pictures by the world's own loop, which rests in here. With the count standing still whoever stood here last never went away: unseen, they pushed the next one's skirt out behind (found 29 Dec 2026) */
    if (typeof ISW117 !== 'undefined') { ISW117.frame++; if (ISW117.shadowQ) ISW117.shadowQ.length = 0; }
    try {
      place(W, H_);
      if (N.shown) { const d0 = PEOPLE16.draws; if (CAS.walk) CAS.anim += dt * 4.2; drawHumanMesh(N.dna, N.age, 'everyday', bareHead(N.dna), 0, 0, 0, C.turn, CAS.anim || 0, CAS.walk ? 1 : 0, now, OPT, LL); sew(dt);
        /* never the old body, not for one frame: while their own is not whole yet (its clothes are still being sewn, 055zzz7u) the world outside draws that one in its place. Here nobody is seen then, and the water stays closed.
           Jessie, 28 Dec 2026: "make sure that it's not using the make human face models or body models at all" */
        if (PEOPLE16.draws > d0) N.own = now; else { N.own = 0; N.unseen = (N.unseen || 0) + 1; place(W, H_); } }
      if (TINT[0] + TINT[1] + TINT[2] < 2.995) { const pr = mulProg(); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); quad(pr); gl.uniform3f(pr.u.uT, TINT[0], TINT[1], TINT[2]); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
      if (N.crop && (N.own || !N.shown)) crop();
      if (N.wet > .002) water(now, W, H_);
    } catch (e) { oops(e, 'draw'); } finally { if (Q) { Q.n = q0; Q.k = q1; Q.grim = q2; Q.dread = q3; } }
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); restoreProgE(); gl.viewport(0, 0, W, H_);
    handle(dt); if (TIMES) times(dt);
  }
  function water(now, W, H_) {
    const pr = watProg(); gl.activeTexture(gl.TEXTURE0); if (!GLX.tex) { GLX.tex = gl.createTexture(); GLX.texW = 0; } gl.bindTexture(gl.TEXTURE_2D, GLX.tex);
    if (GLX.texW !== W || GLX.texH !== H_) { GLX.texW = W; GLX.texH = H_; gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H_, 0); for (const [k, v] of WRAP) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H_);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); quad(pr); gl.uniform1i(pr.u.uS, 0); gl.uniform4f(pr.u.uW, N.wet, now % 1000, N.ring0 ? now - N.ring0 : -1, calm() ? 0 : N.ringA); gl.uniform4f(pr.u.uC, C.cx / LAY.w, 1 - C.cy / LAY.h, W / H_, N.dim); gl.uniform2f(pr.u.uB, 1 / W, 1 / H_); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  const WRAP = [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
  /* a small picture cut out of what is on screen now: the heir's own feature for the first tile, a face for the strip of faces */
  function crop() { const q = N.crop; N.crop = null; try { const k = cv.width / LAY.w, c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const s = q.r / q.w * 2; c.getContext('2d').drawImage(cv, (q.x - q.r) * k, (q.y - q.r * q.h / q.w) * k, s * q.w * k, s * q.h * k, 0, 0, q.w, q.h); q.done(c); } catch (e) { oops(e, 'crop'); } }

  /* ---------- the face is alive: it breathes (the game's own idle), blinks, looks at you and sometimes away ---------- */
  const A = { blink: 3, lidT: -1, look: 5, gx: 0, gy: 0, tx: 0, ty: 0, act: null, at: 0 };
  function face(now, dt) {
    const quiet = pull.on || N.fuss > now; POSE.still = quiet ? 1 : 0; if (now > A.blink && A.lidT < 0 && !pull.on) { A.lidT = now; A.blink = now + 2.4 + Math.random() * 4.2; }
    let lid = 0; if (A.lidT > 0) { const k = (now - A.lidT) / .19; lid = k < .4 ? k / .4 : k < 1 ? 1 - (k - .4) / .6 : 0; if (k >= 1) A.lidT = -1; }
    if (now > A.look) { const away = !quiet && Math.random() < .42; A.tx = away ? (Math.random() * 1.5 - .75) : 0; A.ty = away ? (Math.random() * .8 - .5) : 0; A.look = now + (away ? .5 + Math.random() * .9 : 2.6 + Math.random() * 4); }
    if (quiet) A.tx = A.ty = 0; const meet = Math.abs(C.turn) < .52 ? -C.turn / .40 : 0;   /* the eyes stay on you as far as eyes can */
    const down = N.gaze; A.gx = to(A.gx, A.tx * (1 - down) + meet, dt, 26); A.gy = to(A.gy, A.ty * (1 - down) - down * 1.05 + cl(C.tilt / .28, -1, 1) * .6, dt, down > .02 ? 9 : 22);
    POSE.lx = FACE.lx = cl(A.gx, -1.15, 1.15); POSE.ly = FACE.ly = cl(A.gy, -1.15, 1.15); let smile = 0, talk = 0, brow = 0; const a = A.act, k = now - A.at;
    if (a) { const up = ease(k / .35) * ease((a.t - k) / .5); if (a.id === 'smile') smile = .85 * up; if (a.id === 'talk') talk = up; if (a.id === 'frown') brow = -.6 * up; if (a.id === 'sleep') lid = Math.max(lid, up); if (a.id === 'press') smile = -.18 * up; if (k > a.t) A.act = null; }
    POSE.lid = Math.max(lid, down * .42); POSE.smile = FACE.smile = smile + .02; POSE.talk = talk; FACE.talk = talk > .3; POSE.brow = brow;
  }
  function play(id) { const now = performance.now() / 1000; if (id === 'blink') { A.lidT = now; return; } A.act = { id, t: { smile: 2.6, talk: 3.4, frown: 2.4, sleep: 2.8, press: .8 }[id] || 2 }; A.at = now; }

  /* ---------- the minutes before: water, the face in it, the cut to the face ---------- */
  function clock(now, dt) {
    const t = now - N.t0, soft = calm();
    if (N.phase === 'water') {
      if (t > .4) line(N.lines[0]);
      if (N.ready && !N.own && now - N.t0 > 25) { N.ready = false; const n = N; setTimeout(() => { if (N === n) finish({ done: false, why: 'files' }); }, 0); }
      if (N.ready && N.own) { if (!N.t1) N.t1 = Math.max(now, N.t0 + (N.quick ? 0 : 1.2)); const k = now - N.t1; N.dim = ease(k / .9) * .95; if (k > (N.quick ? .15 : 1.7) || N.quick && soft) { N.phase = 'cut'; N.t2 = now; } }
    }
    if (N.phase === 'cut') { const k = (now - N.t2) / (soft ? .3 : .75); N.wet = 1 - ease(k); N.gaze = 1 - ease((now - N.t2 - .1) / .7); if (k > 1.15) line(N.lines[1] || N.lines[0]); if (k > (N.quick ? 1 : 2.6)) { N.wet = 0; N.gaze = 0; phase('choose'); } }
    if (N.stir) {   /* a hand in the water: up quickly, held till the new face is whole, then the rings close over it */
      const s = N.stir, k = now - s.t; if (!s.lift) { N.wet = Math.max(N.wet, ease(k / .22) * .92); N.dim = 1 - .45 * ease(k / .22); if (k > .24 && !s.made) { s.made = 1; s.make(); } if (s.done && k > .55 || k > 7) { s.lift = now; } } else { const j = (now - s.lift) / (soft ? .25 : 1.05); N.wet = .92 * (1 - ease(j)); N.dim = .55 + .45 * ease(j); if (j >= 1) { N.wet = 0; N.stir = null; N.ring0 = 0; if (s.after) s.after(); } }
    }
    if (N.pressAt && now > N.pressAt) { play(N.pressId); N.pressAt = 0; }
    if (N.changed && performance.now() - N.changed > 1000 && !pull.on) { N.changed = 0; draft(); }
    if (N.lineT && now > N.lineT) { N.lineT = 0; const p = $r('.line'); if (p) p.classList.remove('up'); }
  }
  const line = t => { const p = $r('.line'); if (!p || !t || p._t === t && p.classList.contains('up')) return; p._t = t; p.textContent = t; p.classList.add('up'); hear(t); N.lineT = 0; };
  const say = (t, ms) => { const p = $r('.line'); if (!p || !t) return; p._t = t; p.textContent = t; p.classList.add('up'); N.lineT = performance.now() / 1000 + (ms || 3200) / 1000; hear(t); };
  const tell = t => { say(t, 1900); };   /* what just happened, small and low */
  const hear = t => { const p = $r('.sr'); if (p && t) p.textContent = t; };   /* for a screen reader */
  api.say = t => { if (N) say(t, 3600); };
  /* ---------- the ring: pull it, and the flesh at the end of the thread follows ---------- */
  const J = new Float32Array(64), pull = { on: false, by: '', dx: 0, dy: 0, t: 0, rest: 0, met: 1, from: null, moved: 0, steps: 0, key: '', g: null, want: null, v0: 0, sx: 0, sy: 0, rx: 0, ry: 0, px: 0, py: 0 };
  const facing = () => Math.abs(C.turn) > .70 ? 'side' : 'front';
  /* another page may lend its own parts to the ring (the body, the hairline). The hairline can be taken hold of on the Face page too: N.over says which part of it the pointer is on.
     X held on the hair works on the head under it */
  const hairOf = () => { const r = (PAGES.get('hair') || {}).ring; return r && N.shown && pagesNow().some(p => p.id === 'hair') ? r : null; }, headUnder = () => N.vHeld === 'pull' && (N.page === 'hair' || N.page === 'face' && !!N.over) && faceOk();
  const handleOf = () => headUnder() ? null : N.page === 'face' ? N.over ? hairOf() : null : (PAGES.get(N.page) || {}).ring || null, aimPart = () => headUnder() ? 'head' : N.part, ringy = () => N.page === 'face' || headUnder() || !!handleOf();
  const handVerb = () => N.vHeld || (N.verb === 'pull' ? 'move' : N.verb);      /* what a hand on a lent part does: with no button held it drags */
  function grip() {   /* the hold on this part for this verb and this view: made once, not while pulling */
    const v = facing(), m = M(), d = D(), ap = aimPart(); if (N.grip && N.gripKey === ap + N.verb + v + N.one) return N.grip; let g = null;
    try { const h = d.head(N.dna); if (h && ap) g = m.grab(N.recipe, h, ap, N.verb, v, !!N.smallOn); } catch (e) { oops(e, 'grab'); }
    if (g) g.side = N.one ? (N.side < 0 ? 'right' : 'left') : 'both';   /* her left is on the right of the picture */ N.grip = g; N.gripKey = ap + N.verb + v + N.one; return g;
  }
  function holdKey(k) {   /* one single shape, for a slider */
    const m = M(), h = D().head(N.dna); let g = null; if (!h) return null; try { if (m.hold) g = m.hold(N.recipe, h, k); else { const id = '#' + k, l = { pull: [k], move: [k], size: [k] }; if (!m.PULLS[id]) m.PULLS[id] = { front: l, side: l }; g = m.grab(N.recipe, h, id, 'pull', facing(), false); } } catch (e) { oops(e, 'hold'); }
    if (g) g.side = N.one && twoSided(rootPart()) ? (N.side < 0 ? 'right' : 'left') : 'both'; if (g) { const v = (N.recipe.sh || {})[k]; g.off = Array.isArray(v) && g.side === 'both' ? (v[0] - v[1]) / 200 : 0; } return g;
  }
  function setKey(g, v) {   /* two sides that differ keep their difference */
    const m = M(); if (m.set) { if (g.off) { g.side = 'left'; m.set(g, 0, v + g.off); g.side = 'right'; m.set(g, 0, v - g.off); g.side = 'both'; } else m.set(g, 0, v); return; } for (let s = 0; s < 2; s++) if (g.side === 'both' || (g.side === 'left') === (s === 0)) { if (g.v) g.v[s] = v; if (g.w) g.w[s] = v; } g.u[0] = g.v ? (g.v[0] + g.v[1]) / 2 : v;
  }
  function heldAt(g) {   /* the point the thread ends at: the one of the two twins you can see (or, for one side only, the one that is pulled) */
    const P = D().head(N.dna).P, i = g.idx[g.at] * 3; if (g.at2 == null || g.idx[g.at2] == null || Math.abs(P[i]) < .004) return g.at;
    const left = N.one ? N.side >= 0 : Math.abs(C.turn) > .3 ? C.turn < 0 : N.side >= 0; return (P[i] < 0) === left ? g.at : g.at2;   /* her left is -x */
  }
  function fillJ(g) {   /* how far the spot goes on the screen for one unit of each shape: so one sum serves every angle, every distance and every device */
    const n = g.keys.length, d = D(), h = d.head(N.dna); if (N.verb === 'size') { for (let k = 0; k < 2 * n; k++) J[k] = 0; if (n > 1) { J[0] = 150; J[n + 1] = -150; } else J[1] = -150; return; }
    const P = h.P, j = heldAt(g), i = g.idx[j] * 3, o = j * 3, e = .25; d.toScreen(N.dna, P[i], P[i + 1], P[i + 2], VIEW, p0);
    for (let k = 0; k < n; k++) { const q = g.d[k]; d.toScreen(N.dna, P[i] + q[o] * e, P[i + 1] + q[o + 1] * e, P[i + 2] + q[o + 2] * e, VIEW, p1); J[k] = (p1[0] - p0[0]) / e; J[n + k] = (p1[1] - p0[1]) / e; }
  }
  const span = (g, row) => { const n = g.keys.length, m = M(); let r = 0; for (let k = 0; k < n; k++) { const s = m.SHAPES[g.keys[k]], w = s ? (s.max - s.min) / 100 : 1; r = Math.max(r, Math.abs(J[row * n + k]) * w); } return cl(r, 30, 900); };
  function beginPull(by, key) {
    key = key || ''; if (Q.late) aimed(); if (pull.on) { if (pull.by === by && pull.key === key) return true; endPull(); } if (T && T.photo) keepTried(); else if (T) api.flush(); if (N.peek) peek(false); const h = handleOf(); pull.steps = pull.moved = 0; pull.met = 1; pull.dx = pull.dy = 0; pull.rest = 0; pull.key = key; pull.g = null; pull.want = null;
    if (key) { if (!(pull.g = holdKey(key))) return false; pull.v0 = Math.round(valOf(key)); }
    else if (h) { try { if (h.grab(N.hpart, handVerb(), facing(), N.one, N.hs || 1) === false) return false; } catch (e) { oops(e, 'ring grab'); return false; } } else { if (!grip()) return false; }
    pull.from = snap(); pull.on = true; pull.by = by; snd.load(); snd.clayOn(); $r('.dots').classList.add('quiet'); root.classList.add('pulling'); if (!key) $r('.ring').classList.add('held'); if (DEV === '') DEV = 'touch'; N.fuss = performance.now() / 1000 + 1.4; return true;
  }
  function stepPull(dt) {   /* at most thirty times a second: only the points of this part */
    if (pull.on && pull.key) { if (pull.want == null) { snd.rub(0); return; } pull.t += dt; if (pull.t < .032 && dt) return; pull.t = 0; const t0 = performance.now(), v = pull.want; pull.want = null; setKey(pull.g, v / 100); M().pull(pull.g, D().head(N.dna)); D().live(N.dna, pull.g); pull.steps++; snd.rub(.3); api.ms.pull = performance.now() - t0; N.fuss = performance.now() / 1000 + 1.4; return; }
    if (!pull.on || !pull.dx && !pull.dy) { snd.rub(0); return; } pull.t += dt; if (pull.t < .032) return; pull.t = 0; const dx = pull.dx, dy = pull.dy, t0 = performance.now(); pull.dx = pull.dy = 0; pull.moved += Math.hypot(dx, dy); pull.steps++; const h = handleOf(); let met = 1;
    if (h) { try { const r = h.pull(N.hpart, dx, dy); if (typeof r === 'number') met = r; } catch (e) { oops(e, 'ring pull'); } }
    else { const g = grip(); if (!g) return; fillJ(g); let r = M().solve(g, J, dx, dy); if (typeof r === 'number' && r === r) met = r; M().pull(g, D().head(N.dna)); D().live(N.dna, g); if (N.sl) for (let k = 0; k < g.keys.length; k++) { const q = N.sl.get(g.keys[k]); if (q) q.show(Math.round(g.u[k] * 100)); } }
    const was = pull.met; pull.met = cl(met, 0, 1); if (pull.met < .35 && was >= .35) bump(); snd.rub(Math.hypot(dx, dy) / 14); api.ms.pull = performance.now() - t0; N.fuss = performance.now() / 1000 + 1.4;
  }
  function endPull() {
    if (!pull.on) return; if (pull.dx || pull.dy || pull.want != null) { pull.t = 1; stepPull(0); } pull.on = false; const key = pull.key; pull.key = ''; if (sliding && sliding.r.key === key) sliding = null; snd.rub(0); root.classList.remove('pulling'); $r('.ring').classList.remove('held'); R.bx = R.ox; R.by = R.oy; R.back = 1; const h = handleOf(), merge = pull.by === 'tap' ? 'tap' + N.page + N.part + N.verb : '';
    if (h && !key) { try { h.drop(N.hpart); } catch (e) { oops(e, 'ring drop'); } return; }
    const g = key ? pull.g : N.grip, m = M(); pull.g = null; if (!g || !pull.steps) { D().live(N.dna, null); return; } let r = null; try { r = m.drop(g, N.recipe); } catch (e) { oops(e, 'drop'); } D().live(N.dna, null); if (r) { N.recipe = r; N.dna.face16 = r; } const ap = key ? N.part : aimPart(); pin(ap);
    const words = shapeWords(pull.from, ap), b = snap(), w = delta(pull.from, b); if (step(words, { part: ap, merge })) { tell(words + '.'); show(w, 60); } sayPart(); syncSliders();
    if (/^(eyes|mouth|brows)/.test(rootPart())) { N.pressAt = performance.now() / 1000 + .7; N.pressId = rootPart() === 'mouth' ? 'press' : 'blink'; }
  }
  const rootPart = () => { const s = smallOf(N.part); return s ? s.of || N.part : N.part; };
  const word = id => PART[id] ? PART[id][0] : (smallOf(id) || {}).word || id;
  const partWord = h => ((h.parts || []).find(p => p.id === N.hpart) || {}).word || '';
  const num = v => Array.isArray(v) ? Math.round((v[0] + v[1]) / 2) : Math.round(v || 0);
  function shapeWords(from, ap) {   /* "Nose, wider: 12" */
    const a = JSON.parse(from.r).sh || {}, b = N.recipe.sh || {}, m = M(); let best = null, big = 0; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = Math.abs(num(b[k]) - num(a[k])); if (d > big) { big = d; best = k; } }
    const s = best && m.SHAPES[best]; if (!s) return word(ap); const v = num(b[best]); return word(ap) + ', ' + (v === 0 ? 'as the photo' : (v > 0 ? s.more : s.less) + ': ' + Math.abs(v));
  }
  const pin = p => { const id = rootPartOf(p), l = N.recipe.pin || []; if (!l.includes(id)) N.recipe.pin = l.concat(id); }, rootPartOf = p => { const s = smallOf(p); return s ? s.of || p : p; };
  /* small steps: an arrow pressed, once or held */
  const DIRS = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  function reach() { const h = handleOf(), g = h ? null : grip(); if (g) fillJ(g); const s = h && h.span && h.span(N.hpart, handVerb(), C.ppm); pull.rx = g ? span(g, 0) : s ? s[0] : 300; pull.ry = g ? span(g, 1) : s ? s[1] : 300; }   /* the whole range in px, sideways and up and down */
  function tapStep(dir, k) { const q = DIRS[dir]; if (!beginPull('tap')) return; reach(); pull.dx += q[0] * pull.rx * .022 * (k || 1); pull.dy += q[1] * pull.ry * .022 * (k || 1); }
  const SAID = new Map(); let warm = 0;   /* the four words of a part, a verb and a view never change: worked out once. The hold itself (a tenth of a second) is taken when the hand has come to rest, so walking over the face stays quick */
  function ringWords() {   /* what each way does right now, from the shapes themselves */
    const q = $r('.ring'); if (!q || !N) return; let set = { l: '', r: '', u: '', d: '' }; const h = handleOf(), ap = aimPart(), key = ap + '|' + N.verb + '|' + facing() + (facing() === 'side' && C.turn < 0 ? '-' : '') + '|' + N.side, have = N.grip && N.gripKey === ap + N.verb + facing() + N.one, said = SAID.get(key); clearTimeout(warm);
    if (!h && ringy() && N.shown && !have) warm = setTimeout(() => { if (N && N.shown && ringy() && !handleOf() && !pull.on && !N.stir && !N.peek) { grip(); if (!SAID.has(key)) ringWords(); } }, said ? 320 : 110);
    if (h && N.hpart) { try { const w = h.words(N.hpart, handVerb(), facing(), N.hs || 1) || []; set.l = w[0]; set.r = w[1]; set.u = w[2]; set.d = w[3]; } catch (e) { oops(e, 'ring words'); } }
    else if (said) set = said;
    else if (have) { const g = N.grip, m = M(); if (g) { fillJ(g); const n = g.keys.length; for (const row of [0, 1]) { let b = -1, big = 6; for (let k = 0; k < n; k++) { const v = Math.abs(J[row * n + k]), o = Math.abs(J[(1 - row) * n + k]); if (v > big && v >= o * .55) { big = v; b = k; } } if (b < 0) continue; const s = m.SHAPES[g.keys[b]] || {}, plus = J[row * n + b] > 0; if (row) { set.d = plus ? s.more : s.less; set.u = plus ? s.less : s.more; } else { set.r = plus ? s.more : s.less; set.l = plus ? s.less : s.more; } } SAID.set(key, set); } }
    const mark = { l: '‹', r: '›', u: '⌃', d: '⌄' }; for (const k in set) { const b = q.querySelector('.' + k); b.textContent = ''; if (!set[k]) continue; const w = el('span', '', set[k]), a = el('b', '', mark[k]); if (k === 'l' || k === 'u') b.append(k === 'u' ? w : w, a); else b.append(a, w); if (k === 'l') b.append(a); b.setAttribute('aria-label', (h ? partWord(h) : word(ap)) + ', ' + set[k]); } $r('.ring .nm').textContent = h ? partWord(h) : N.over ? 'Head shape' : word(N.part);
    N.ringView = facing(); redots();
  }
  /* where every part lies on the picture: from the two eyes, so it needs nothing from the parts themselves */
  const spotOf = (id, side, out) => {
    const h = D().head(N.dna), s = smallOf(id); if (!h) return false; const e = h.eyes, a = e[0] && e[0].length ? e[0] : e, b = e[1] && e[1].length ? e[1] : [e[4], e[5], e[6]], ip = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || .062, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2, q = PART[id] || (s && s.at) || PART.nose, k = PART[id] ? 3 : 0;
    const mk = M().MARKS && id !== 'head' && id !== 'face' && M().MARKS[id]; if (mk && (mk.length || mk.length == null)) { const i = (mk.length == null ? mk : mk.length > 1 && side < 0 ? mk[1] : mk[0]) * 3; if (i < h.P.length) { D().toScreen(N.dna, h.P[i], h.P[i + 1], h.P[i + 2], VIEW, out); return out[2] > 0; } }
    if (s && s.v != null) { const i = s.v * 3; D().toScreen(N.dna, h.P[i], h.P[i + 1], h.P[i + 2], VIEW, out); return out[2] > 0; }
    D().toScreen(N.dna, mx - side * q[k] * ip, my + q[k + 1] * ip, mz + q[k + 2] * ip, VIEW, out); return out[2] > 0;
  };
  function handle(dt) {   /* the ring's place, the thread, every frame: only transforms */
    if (N.phase !== 'edit' || !N.shown || N.peek) { if (R.ok) { R.ok = false; $r('.ring').style.visibility = 'hidden'; $r('.thr').style.visibility = 'hidden'; $r('.dots').style.visibility = 'hidden'; } return; }
    const h = handleOf(), face = N.page === 'face', on = (ringy() && (!h || N.hpart)) && !N.stir && (N.handleOn || N.zone === 'face'); if (!on) { if (R.ok) { R.ok = false; $r('.ring').style.visibility = $r('.thr').style.visibility = $r('.dots').style.visibility = 'hidden'; } return; }
    const d = D(); let ok = true;
    try {
      if (h && h.screen) { ok = h.screen(N.hpart, VIEW, p0) && Math.abs(C.turn) < 1.75; if (!ok && !Q.on) { R.ok = false; $r('.ring').style.visibility = $r('.thr').style.visibility = 'hidden'; return; } }
      else if (h) { h.at(N.hpart, p1, N.hs || 1); const X = p1[0], Y = p1[1], Z = p1[2], c = Math.cos(C.turn), s = Math.sin(C.turn), x = c * X + s * Z, z = -s * X + c * Z; project(x, Y, z, p0); ok = p0[2] > 0; }
      else { const g = N.grip, hd = d.head(N.dna); if (g && N.verb !== 'x') { const i = g.idx[heldAt(g)] * 3; d.toScreen(N.dna, hd.P[i], hd.P[i + 1], hd.P[i + 2], VIEW, p0); ok = p0[2] > 0; } else ok = spotOf(aimPart(), N.side || 1, p0); }
    } catch (e) { oops(e, 'ring place'); ok = false; }
    if (!ok || !(p0[0] === p0[0])) return; { const t = performance.now() / 1000, id = h ? N.hpart : aimPart() + N.side + !!N.grip; if (R.id !== id) { R.id = id; R.till = t + .45; } if (R.ok && !pull.on && t < R.till && !calm()) { R.ax = to(R.ax, p0[0], dt, 15); R.ay = to(R.ay, p0[1], dt, 15); } else { R.ax = p0[0]; R.ay = p0[1]; } }   /* from part to part the thread glides; while you pull it is exact */
    /* the ring stands beside the face, 72 px outside its outline, at the height of the part; never under the thumb that pulls it */
    R.half = C.ppm * (h && !h.screen ? .26 : .098) * (1 + .22 * Math.abs(Math.sin(C.turn)) * (h && !h.screen ? 0 : 1)); const pd = DEV === 'pad', side = S.lefty ? -1 : 1, room = LAY.port ? 62 : 92, bx = pd ? Q.on ? Q.x : R.ax : cl(C.cx + side * (R.half + (LAY.port ? 46 : 72)), LAY.fx + room, LAY.fx + LAY.fw - room), by = pd ? Q.on ? Q.y : R.ay : cl(R.ay, 84, LAY.fh - (LAY.port ? 60 : 92));
    if (pull.on && (pull.by === 'pad' || pull.by === 'keys')) { R.ox = to(R.ox, pull.sx * 34, dt, 14); R.oy = to(R.oy, pull.sy * 34, dt, 14); } else if (pull.on && pull.by !== 'tap') { R.ox = R.mx; R.oy = R.my; } else { const k = calm() ? 60 : 22; R.ox = to(R.ox, 0, dt, k); R.oy = to(R.oy, 0, dt, k); }
    R.x = bx + R.ox; R.y = by + R.oy; if (N.away) {}
    const q = $r('.ring'), t = R.tight = to(R.tight, pull.on ? 1 - pull.met : 0, dt, 12); if (!R.ok) { R.ok = true; q.style.visibility = $r('.thr').style.visibility = $r('.dots').style.visibility = 'visible'; }
    q.style.transform = 'translate3d(' + R.x.toFixed(1) + 'px,' + R.y.toFixed(1) + 'px,0)';
    const vx = R.x - R.ax, vy = R.y - R.ay, l = Math.hypot(vx, vy) || 1, r0 = 17, ex = R.x - vx / l * r0, ey = R.y - vy / l * r0, sag = (1 - (pull.on ? .75 + .25 * t : 0)) * Math.min(12, l * .05), path = 'M' + R.ax.toFixed(1) + ' ' + R.ay.toFixed(1) + 'Q' + ((R.ax + ex) / 2).toFixed(1) + ' ' + ((R.ay + ey) / 2 + sag).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1), T_ = N.thr;
    if (T_.d !== path) { T_.d = path; T_.a.setAttribute('d', path); T_.b.setAttribute('d', path); T_.b.setAttribute('stroke-width', (1.1 - .5 * t).toFixed(2)); T_.c.setAttribute('cx', R.ax.toFixed(1)); T_.c.setAttribute('cy', R.ay.toFixed(1)); }
    if (facing() !== N.ringView && !pull.on) { N.ringView = facing(); N.grip = null; ringWords(); if (face) turnedPhotos(); if (N.ringView === 'side' && !N.toldSide && N.verb === 'pull' && N.used) { N.toldSide = 1; say('From the side, the same pull goes forward and back.', 4200); } }
    if (++N.dotN % 3 === 0 && DEV !== 'keys') dots();
  }
  const project = (x, y, z, out) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; out[0] = ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * VIEW.w; out[1] = (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * VIEW.h; out[2] = w; };
  api.project = project; api.view = VIEW;
  /* the small markers to tap, for finger and mouse */
  function redots() {
    if (!root || !N) return; const q = $r('.dots'); if (!q) return; q.textContent = ''; N.marks = []; const lent = N.page === 'face' ? N.smallOn ? null : hairOf() : (PAGES.get(N.page) || {}).ring; if (lent) for (const p of lent.parts || []) for (const s of p.two ? [1, -1] : [p.side || 0]) { const b = btn('', () => over(p.id, p.two ? s : 0), p.id === N.hpart && (N.page !== 'face' || N.over) && (!p.two || s === (N.hs || 1)) ? 'on16' : '', p.word); b.tabIndex = -1; q.append(b); N.marks.push({ b, id: p.id, side: s, two: !!p.two, h: lent }); } if (N.page !== 'face') return dots();
    for (const p of partsNow()) { const a = PART[p.id] || p.at || [0, 0, 0, 0], two = a[PART[p.id] ? 3 : 0] > .05 || p.two; for (const s of two ? [1, -1] : [1]) { const b = btn('', () => part(p.id, s), p.id === N.part && !N.over && (!two || s === N.side) ? 'on16' : '', p.word); b.tabIndex = -1; q.append(b); N.marks.push({ b, id: p.id, side: s }); } }
    dots();
  }
  function dots() { for (const m of N.marks) { let ok = false; try { if (m.h && m.h.screen) ok = m.h.screen(m.id, VIEW, p0) && m.side * C.turn < .75 && Math.abs(C.turn) < 1.9; else if (m.h) { m.h.at(m.id, p1, m.side || 1); const c = Math.cos(C.turn), s = Math.sin(C.turn); project(c * p1[0] + s * p1[2], p1[1], -s * p1[0] + c * p1[2], p0); ok = !m.h.seen || m.h.seen(m.id, C.turn, m.side || 1); } else ok = spotOf(m.id, m.side, p0) && (m.side * C.turn < .75 || m.id === 'ears' && false) && !(m.id === 'ears' && m.side * C.turn > -.25); } catch (_) {} m.x = p0[0]; m.y = p0[1]; m.ok = ok; m.b.style.transform = ok ? 'translate3d(' + p0[0].toFixed(1) + 'px,' + p0[1].toFixed(1) + 'px,0)' : 'translate3d(-99px,-99px,0)'; } }
  /* ---------- the pointer ----------
     Jessie, 28 Dec 2026: the pointer picks the part and the buttons do the same everywhere. The left stick moves the ring over the face, or the figure; what it comes near is what you have hold of.
     Then a button held and the same stick: A drags it, Y its size, X its shape. The hairline is dragged like that too, "kinda like a wig" */
  const Q = { x: 0, y: 0, on: false, rest: 0, late: 0 };
  const over = (id, side) => { if (N.page === 'face') { N.over = id; } N.hpart = id; N.hs = side || 1; N.grip = null; ringWords(); if (N.page === 'face') redraw(); else { const h = handleOf(); if (h && h.pick) h.pick(id); } };
  function aim(m) {   /* the nearest thing: at once in the ring and its words, in the tray when the stick comes to rest */
    if (m.h ? N.hpart === m.id && (N.page !== 'face' || N.over) && (!m.two || (N.hs || 1) === m.side) : N.part === m.id && !N.over && (N.side === m.side || !(PART[m.id] ? PART[m.id][3] > .05 : true))) return; if (T) api.flush(); if (m.h) { N.hpart = m.id; N.hs = m.two ? m.side : 1; if (N.page === 'face') N.over = m.id; } else { N.over = null; N.hpart = null; N.part = m.id; N.side = m.side; }
    N.grip = null; Q.late = performance.now(); snd.tick && snd.tick(); ringWords(); hear(m.h ? partWord(m.h) : word(m.id));
  }
  const aimed = () => { if (!Q.late) return; Q.late = 0; if (N.page === 'face') redraw(); else { const h = handleOf(); if (h && h.pick) h.pick(N.hpart); } };
  function point(x, y, dt) {
    if (!ringy() || N.stir || !N.shown) return false; if (!x && !y) { if (Q.on && (Q.rest += dt) > .22) { Q.on = false; R.id = ''; } if (Q.late && Q.rest > .1) aimed(); return true; }
    if (!Q.on) { Q.on = true; Q.x = R.ok ? R.ax : C.cx; Q.y = R.ok ? R.ay : LAY.fh * .4; if (N.zone !== 'face') { api.flush(); zone('face'); } if (N.page === 'hair' && Math.abs(C.turnT) > .9) { C.turnT = 0; C.tiltT = 0; C.hand = performance.now() / 1000; } } Q.rest = 0; const v = (C.near === 'body' ? .62 : .5) * LAY.fh; Q.x = cl(Q.x + x * v * dt, LAY.fx + 12, LAY.fx + LAY.fw - 12); Q.y = cl(Q.y + y * v * dt, 12, LAY.fh - 12); N.fuss = performance.now() / 1000 + 1.4;
    let b = null, bd = Math.max(70, LAY.fh * .14); for (const m of N.marks) { if (!m.ok) continue; const d = Math.hypot(m.x - Q.x, m.y - Q.y); if (d < bd) { bd = d; b = m; } } if (b) aim(b); return true;
  }
  /* ---------- parts, broad and small ---------- */
  let SMALL = null;
  const smalls = () => { if (SMALL) return SMALL; const m = M(), l = m && m.PARTS || []; const out = []; for (const p of l) if (p && p.small && p.id) out.push(p); const h = N && N.shown && D().head(N.dna); if (m && m.ready && h && h.eyes) { const a = h.eyes[0], b = h.eyes[1], ip = Math.abs(a[0] - b[0]) || .062, my = (a[1] + b[1]) / 2; for (const p of out) { const k = m.MARKS && m.MARKS[p.id]; if (k && !p.at) { const i = (k.length != null ? k[0] : k) * 3; p.at = [k.length > 1 ? Math.abs(h.P[i]) / ip : 0, (h.P[i + 1] - my) / ip, 0, 0]; p.two = k.length > 1; } } SMALL = out; } return out; };
  const smallOf = id => smalls().find(p => p.id === id) || null;
  const partsNow = () => { const m = M(); if (N.smallOn) return smalls(); const have = m && m.PARTS && m.PARTS.length ? new Set(m.PARTS.map(p => p.id || p)) : null; return ORDER.filter(p => !have || have.has(p) || p === 'head' || p === 'face').map(p => ({ id: p, word: PART[p][0] })); };
  /* the small parts have no table of their own: the neighbour that way, measured once on the face seen from the front, so it is the same every time */
  function nextSmall(dir) {
    const l = smalls(), at = s => [(s.at ? s.at[0] : 0), s.at ? s.at[1] : 0], me = smallOf(N.part), a = at(me); a[0] *= N.side; let best = null, bv = 9; const v = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[dir];
    for (const s of l) for (const side of (s.at && s.at[0] > .05 ? [1, -1] : [1])) { const b = at(s); b[0] *= side; const x = b[0] - a[0], y = b[1] - a[1], along = x * v[0] + y * v[1], off = Math.abs(x * v[1]) + Math.abs(y * v[0]); if (along < .03 || s === me && side === N.side) continue; const c = along + off * 2.2; if (c < bv) { bv = c; best = [s.id, side]; } }
    return best;
  }
  function part(id, side, quiet) {
    if (!N) return; if (pull.on) endPull(); if (T) api.flush(); const was = N.part, two = PART[id] ? PART[id][3] > .05 : (smallOf(id) || {}).at && smallOf(id).at[0] > .05; N.part = id; N.over = null; if (N.page === 'face') N.hpart = null; N.side = two ? (side || N.side || 1) : 1; N.grip = null; if (was !== id) N.used = N.used || 0;
    const now = performance.now() / 1000, a = PART[id] || PART[(smallOf(id) || {}).of] || PART.nose, lead = S.lefty ? -1 : 1; if (N.best !== false && now - C.hand > 4) { C.turnT = two && id !== 'face' ? -N.side * a[1] : -a[1] * lead; C.tiltT = a[2];   /* she looks the way the photos do: to the left of the picture, the ring at her other side */ }
    redraw(); if (!quiet) { hear(word(id)); if (N.zone === 'face') $r('.pic').focus({ preventScroll: true }); }
  }
  function step1(dir) {   /* the D-pad on the bare face */
    if (N.smallOn && smallOf(N.part)) { const n = nextSmall(dir); if (n) part(n[0], n[1]); else if (dir === 'down') zone('bar'); else if (dir === 'up') zone('top'); return; }
    const k = N.part + (PART[N.part] && PART[N.part][3] > .05 ? (N.side < 0 ? '-' : '+') : ''), w = (WAY[k] || WAY.nose)[{ up: 0, down: 1, left: 2, right: 3 }[dir]]; if (!w) return; if (w === 'top' || w === 'bar') return zone(w); const s = w.slice(-1); part(s === '+' || s === '-' ? w.slice(0, -1) : w, s === '-' ? -1 : 1);
  }

  /* ---------- the photo row, shared with the other pages ----------
     items: [{id, word, say, sheet:{file, cols, rows, col, row} | src | canvas, tall}], on: {try(item), keep(item), back()}. Rest on a photo and it is tried; press and it stays; leave the row and what was there comes back.
     Along the row by D-pad or arrows, a swipe and a tap by finger. */
  api.row = (host, items, on, opt) => {
    opt = opt || {}; const q = el('div', 'ph'); q.setAttribute('role', 'listbox'); if (opt.word) q.setAttribute('aria-label', opt.word); const map = new Map(); let tried = null, timer = 0, cur = null; on = on || {};
    const paint = (b, it) => { b.classList.remove('pic'); b.style.backgroundImage = ''; b.textContent = ''; const s = it.sheet;
      if (it.canvas) { b.classList.add('pic'); b.style.backgroundImage = 'url(' + it.canvas.toDataURL('image/jpeg', .85) + ')'; b.style.backgroundSize = 'cover'; b.style.backgroundPosition = 'center'; if (it.word) b.append(el('i', '', it.word)); }
      else if (it.src) { b.classList.add('pic'); b.style.backgroundImage = 'url("' + it.src + '")'; b.style.backgroundSize = 'cover'; b.style.backgroundPosition = 'center'; if (it.word && it.show) b.append(el('i', '', it.word)); }
      else if (s) { b.classList.add('pic'); b.style.backgroundImage = 'url("' + s.file + '")'; b.style.backgroundSize = s.cols * 100 + '% ' + s.rows * 100 + '%'; b.style.backgroundPosition = (s.cols > 1 ? s.col / (s.cols - 1) * 100 : 0) + '% ' + (s.rows > 1 ? s.row / (s.rows - 1) * 100 : 0) + '%'; if (it.word && it.show) b.append(el('i', '', it.word)); }
      else b.append(el('i', '', it.word || '')); };
    const doTry = it => { if (tried === it) return; tried = it; clearTimeout(timer); if (on.tell) on.tell(it); if (on.try) on.try(it); };
    for (const it of items) {
      const b = btn('', () => { doTry(it); api_set(it.id); tried = null; if (on.keep) on.keep(it); }, 'tile' + (it.tall ? ' wide' : ''), it.say || it.word || ''); b.setAttribute('role', 'option'); b.dataset.id = it.id; paint(b, it); map.set(it.id, { b, it }); q.append(b);
      b.addEventListener('focus', () => { if (DEV === 'pad' || DEV === 'keys') { clearTimeout(timer); timer = setTimeout(() => { if (document.activeElement === b) doTry(it); }, 90); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } });
      b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); if (on.tell) on.tell(it); timer = setTimeout(() => doTry(it), 120); });
    }
    q.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); if (tried) { tried = null; if (on.back) on.back(); } if (on.tell) on.tell(null); });
    q.addEventListener('focusout', e => { if (!tried || DEV !== 'pad' && DEV !== 'keys' || q.contains(e.relatedTarget)) return; clearTimeout(timer); tried = null; if (on.back) on.back(); if (on.tell) on.tell(null); });   /* only a press keeps a photo: walking on puts back what was there */
    const api_set = id => { cur = id; for (const [k, v] of map) v.b.setAttribute('aria-pressed', String(k === id)); };
    if (host) host.append(q); if (opt.on != null) api_set(opt.on); q.addEventListener('scroll', () => { N.fuss = N.fuss || 0; }, { passive: true });
    return { el: q, set: api_set, get on() { return cur; }, get tried() { return tried; }, drop() { clearTimeout(timer); tried = null; }, picture(id, p) { const v = map.get(id); if (v) { Object.assign(v.it, p); paint(v.b, v.it); } }, focus(id) { const v = map.get(id ?? cur) || map.values().next().value; if (v) v.b.focus({ preventScroll: false }); }, item: id => (map.get(id) || {}).it };
  };

  /* ---------- the Face page ---------- */
  const sayPart = () => { const p = $r('.head span'); if (!p) return; let t = ''; try { t = N.page === 'face' && M().words ? M().words(N.recipe, rootPart()) || '' : ''; } catch (_) {} p.textContent = t; };
  const sheetOf = (p, id) => { const t = FILES.tiles && FILES.tiles[p]; if (!t || !t.order) return null; const c = t.order.indexOf(id); if (c < 0) return null; const side = t.views && facing() === 'side' ? t.views.indexOf('side') : -1; return { file: DIR + t.file + (mark() ? '?v=' + mark() : ''), cols: t.order.length, rows: (t.views || [1]).length, col: c, row: side > 0 ? side : 0 }; };
  function turnedPhotos() { if (!N.row || N.page !== 'face') return; const p = rootPart(); for (const b of N.row.el.children) { const it = N.row.item(b.dataset.id); if (it && it.sheet && it.as) { const s = sheetOf(p, it.as); if (s) { it.sheet = s; b.style.backgroundPosition = (s.cols > 1 ? s.col / (s.cols - 1) * 100 : 0) + '% ' + (s.rows > 1 ? s.row / (s.rows - 1) * 100 : 0) + '%'; } } } }
  /* which photo a face wears at a part (MADE16.picked says it). A head that is mixed from several has none; the outline of a face is its jaw, chin and cheeks */
  const RIM = ['jaw', 'chin', 'cheeks'], partIn = (r, p) => { const m = M(); let v; if (m.picked) try { v = m.picked(r, p); } catch (_) {} if (v !== undefined) return v || (p === 'face' || p === 'head' ? 'mixed' : (r.parts || {})[p]); const q = r.parts || {}; return p === 'face' ? r.face || r.head || (q.jaw === q.chin && q.chin === q.cheeks ? q.jaw : 'mixed') : p === 'head' ? (r.skull && r.skull.length === 1 ? r.skull[0][0] : 'mixed') : q[p]; };
  const OWN = { head: [0, 1, 2, 3], nose: [4], mouth: [5], eyes: [6, 7], brows: [8] };   /* the person's own nine lines (MADE16): which belong to which part */
  function asCame(r, b, p) {   /* a part as the heir came with it: its giver, how much of it, and the lines that were the heir's own */
    const m = M(), like = k => { if (b[k] != null) r[k] = b[k]; else delete r[k]; }; if (p === 'face') { like('face'); for (const q of RIM) r = asCame(r, b, q); return r; } if (p === 'head') { r.skull = JSON.parse(JSON.stringify(b.skull || [])); like('head'); } else r = m.pick(r, p, b.parts[p]) || r; if (p === 'brows') like('brow');
    if (r.own && b.own) for (const i of OWN[p] || []) if (b.own[i] != null) r.own[i] = b.own[i]; if (r.much) { if (b.much && b.much[p] != null) r.much[p] = b.much[p]; else delete r.much[p]; } if (b.from && b.from[p]) { r.from = r.from || {}; r.from[p] = b.from[p]; } return r;
  }
  const orderOf = p => { const t = FILES.tiles && FILES.tiles[p], m = M(); return (t && t.order || (m.GIVERS || []).map(g => g.id || g).concat(p === 'face' ? (J_().faces || []).map(o => o.id) : p === 'head' ? (J_().skulls || []).map(o => o.id) : p === 'brows' ? (m.BROWS || []).map(o => o.id || o) : [])).filter(id => m.BROWS || !/^b\d/.test(id)); };   /* b1..: brows that are nobody's, as soon as MADE16 knows them */
  const J_ = () => M().J || {}, outWord = id => { const o = (J_().faces || []).concat(J_().skulls || [], J_().brows || []).find(o => o.id === id); return o && o.word || ''; };
  function photos(host) {
    const p = rootPart(), m = M(), t = FILES.tiles && FILES.tiles[p], items = [], base = JSON.parse(N.base.r), mine = partIn(base, p), all = orderOf(p), order = all.filter(id => id !== mine), cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
    items.push({ id: 'own', word: 'as you came', canvas: N.crops[p] || null, sheet: N.crops[p] ? null : mine && sheetOf(p, mine), as: N.crops[p] ? null : mine, show: 1, say: 'As you came.' + (carried(p) ? ' ' + carried(p) : '') });
    for (const [k, w] of [['m', 'your mother’s'], ['f', 'your father’s']]) {   /* what a parent has here: a photo if one of our people gave it, else in words */
      const q = N.opts.parents && N.opts.parents[k]; if (!q) continue; const id = q.parts || q.skull ? partIn(q, p) : null, known = all.includes(id); if (!known && (p === 'face' || p === 'head' || !N.opts.give)) continue; items.push({ id: 'par-' + k, by: k, as: known ? id : k, sheet: known ? sheetOf(p, id) : null, word: w, show: 1, say: cap(w) + '. ' + (known && t && t.say && t.say[id] || '') }); }
    for (const id of order) items.push({ id, as: id, sheet: sheetOf(p, id), word: outWord(id) || String(1 + all.indexOf(id)), show: !!outWord(id), say: t && t.say && t.say[id] || (outWord(id) ? cap(outWord(id)) + '.' : word(p) + ', photo ' + (1 + all.indexOf(id))) }); items.push({ id: 'dice', word: 'any', say: 'Any one of them.' });
    const toldNow = () => { const c = partIn(N.recipe, p); return c === mine ? carried(p) : t && t.say && t.say[c] || ''; }, tellIt = it => { const q = $r('.tell'); if (q) q.textContent = it ? it.say || '' : toldNow(); };
    const doIt = it => r => { let q; if (it.id === 'own') q = asCame(r, base, p); else { const id = it.id === 'dice' ? order[Math.floor(Math.random() * order.length)] : it.as; if (it.by && N.opts.give && p !== 'face' && p !== 'head') q = N.opts.give(r, p, it.by) || r; else { q = m.pick(r, p, id) || r; if (q.from) for (const x of p === 'face' ? RIM : [p]) delete q.from[x]; if (it.by && p !== 'face' && p !== 'head') { q.from = q.from || {}; q.from[p] = it.by; } } } const l = q.pin || []; if (!l.includes(p)) q.pin = l.concat(p); return q; };
    N.row = api.row(host, items, {
      tell: tellIt, try: it => { if (!T) T = { s: here() }; T.photo = 1; T.words = word(p) + ', another photo'; api.try(doIt(it)); if (DEV !== 'mouse') hear(it.say || it.word); N.used = 1; }, keep: it => { api.keep(word(p) + (it.id === 'own' ? ' as you came' : it.id === 'dice' ? ', any one' : ', another photo'), { part: p }); tellIt(it); sayPart(); syncSliders(); }, back: () => { api.back(); }
    }, { word: 'Photos: ' + word(p).toLowerCase(), on: nowTile(p, mine, items) });
    host.append(el('p', 'tell', toldNow())); if (!N.crops[p] && N.shown) N.wantCrop = p;
  }
  const nowTile = (p, mine, items) => { const c = partIn(N.recipe, p), f = (N.recipe.from || {})[p], f0 = (JSON.parse(N.base.r).from || {})[p]; if ((c === mine || c == null) && f === f0) return 'own'; if (f && items.some(i => i.by === f)) return 'par-' + f; const it = items.find(i => i.as === c); return it ? it.id : c; };
  const carried = p => { const f = (N.recipe.from || {})[p]; return f === 'm' ? 'Your mother’s.' : f === 'f' ? 'Your father’s.' : ''; };

  /* ---------- the sliders: the same shapes as the ring, in plain words, always in sight under the photos ----------
     A row: what less of it is, the number, what more of it is; the line under them with a knob. Drag it sideways anywhere in the row; tap a word for one step; left and right on pad and keys. */
  const ends = k => { const m = M(); if (m.ends) try { const e = m.ends(k, !!N.recipe.free); if (e) return e; } catch (_) {} const s = m.SHAPES[k]; return s ? [s.min, s.max] : [-100, 100]; };
  const twoSided = p => (PART[p] || [])[3] > .05 && p !== 'face';
  const valOf = k => { const v = (N.recipe.sh || {})[k]; return Array.isArray(v) ? N.one ? v[N.side < 0 ? 1 : 0] : Math.round((v[0] + v[1]) / 2) : Math.round(v || 0); };
  function keysOf(p) {   /* first what the ring does, then the fine ones, each under its small part's name */
    const m = M(), out = [], seen = new Set(), all = m.SHAPES || {}, add = (id, k) => { if (k && all[k] && all[k].part === p && !seen.has(k)) { seen.add(k); out.push([id, k]); } }, of = id => { const q = m.PULLS && m.PULLS[id]; if (q) for (const v of ['front', 'side']) for (const w of ['pull', 'move', 'size']) for (const k of (q[v] || {})[w] || []) add(id === p ? '' : id, k); };
    of(p); for (const s of smalls()) if (s.of === p) of(s.id); for (const k in all) add('~', k); return out;
  }
  function sliders(host) {
    const q = el('div', 'num'), p = rootPart(), m = M(), rows = new Map(); q.setAttribute('role', 'group'); q.setAttribute('aria-label', 'Sliders: ' + word(p).toLowerCase()); let was = '';
    const add = (key, less, more, name, get, lim, act) => {
      const d = el('div', 'sl'), a = el('span', 'a', less), o = el('output', ''), b = el('span', 'b', more), t = el('div', 'tr'), z = el('i'), f = el('u'), h = el('b'); t.append(z, f, h); d.append(a, o, b, t); d.tabIndex = 0; d.dataset.k = 'n' + key; d.setAttribute('role', 'slider'); d.setAttribute('aria-label', name + ': ' + less + ' to ' + more); q.append(d);
      const r = { key, el: d, act, less, more, lim, get, show(v) { const e = lim(), lo = Math.min(e[0], 0), hi = e[1], x = cl((v - lo) / (hi - lo || 1), 0, 1), c = cl(-lo / (hi - lo || 1), 0, 1); r.v = v; o.textContent = v === 0 && lo < 0 ? '0' : String(Math.abs(v)); h.style.left = x * 100 + '%'; z.style.left = c * 100 + '%'; f.style.left = Math.min(x, c) * 100 + '%'; f.style.width = Math.abs(x - c) * 100 + '%'; d.classList.toggle('lo', v < 0); d.classList.toggle('hi', v > 0); d.setAttribute('aria-valuemin', lo); d.setAttribute('aria-valuemax', hi); d.setAttribute('aria-valuenow', v); d.setAttribute('aria-valuetext', v === 0 ? 'in between' : (v < 0 ? less : more) + ', ' + Math.abs(v)); }, sync() { r.show(get()); } };
      d._s = r; rows.set(key, r); r.sync(); return r;
    };
    for (const [id, k] of keysOf(p)) { const s = m.SHAPES[k]; if (id !== was) { was = id; const h = el('h3', '', id === '~' ? 'More' : word(id)); h.dataset.of = id; q.append(h); } add(k, s.less || 'less', s.more || 'more', word(p), () => valOf(k), () => ends(k), SHAPE); }
    if (p !== 'head' && p !== 'face') add('much', 'less of the photo', 'all of it', 'How much of the photo', () => (N.recipe.much || {})[p] ?? 100, () => [0, 100], MUCH);
    N.sl = rows; host.append(q); q.scrollTop = N.numPart === N.part ? N.numTop || 0 : 0; if (N.smallOn && N.numPart !== N.part) { const h = [...q.querySelectorAll('h3')].find(h => h.dataset.of === N.part); if (h) q.scrollTop = h.offsetTop - q.offsetTop; } N.numPart = N.part; q.addEventListener('scroll', () => { if (N) N.numTop = q.scrollTop; }, { passive: true });
  }
  const syncSliders = () => { if (N && N.sl) for (const r of N.sl.values()) r.sync(); };
  /* a shape: the live points, exactly as the ring moves them. begin once, set as often as you like, end is one undo step */
  const SHAPE = {
    begin(r, by) { if (pull.on && pull.key === r.key) return true; if (!beginPull(by, r.key)) return false; lookAtKey(pull.g); return true; }, set(r, v) { const e = ends(r.key), a = pull.v0; pull.want = cl(v, Math.min(e[0], a), Math.max(e[1], a)); r.show(Math.round(pull.want)); }, end() { endPull(); }
  };
  const MUCH = { begin(r) { if (pull.on) endPull(); if (T && T.much !== r.key) api.flush(); if (!T) T = { s: here() }; T.much = r.key; return true; }, set(r, v) { const p = rootPart(); v = Math.round(cl(v, 0, 100)); r.show(v); T.words = word(p) + ', ' + v + ' of the photo'; T.late = () => api.try(q => { q.much = q.much || {}; q.much[p] = v; }, null, 80); }, end() { if (!T || !T.much) return; const w = T.words; if (T.late) { const f = T.late; T.late = null; f(); } if (w) api.keep(w, { part: rootPart() }); else T = null; } };
  function lookAtKey(g) {   /* a shape that goes forward and back cannot be judged from the front: the head turns by itself, unless you have just turned it */
    if (!g || !g.d || performance.now() / 1000 - C.hand < 4) return; const d = g.d[0]; let x = 0, y = 0, z = 0; for (let i = 0; i < d.length; i += 9) { x = Math.max(x, Math.abs(d[i])); y = Math.max(y, Math.abs(d[i + 1])); z = Math.max(z, Math.abs(d[i + 2])); }
    const a = Math.abs(C.turnT); if (z > 1.5 * Math.max(x, y) && a < .75) C.turnT = (C.turnT > .05 || Math.abs(C.turnT) < .05 && S.lefty ? 1 : -1) * 1.05; else if (x > 1.3 * Math.max(y, z) && a > .75) C.turnT = Math.sign(C.turnT) * .12;
  }
  let sliding = null;   /* pad and keys: steps join into one until half a second passes without one */
  function slideStep(r, dir, held) { if (sliding && sliding.r !== r) slideRest(); const e = r.lim(), w = e[1] - e[0]; if (!sliding) { if (!r.act.begin(r, 'slide')) return; sliding = { r, t: 0, v: r.v }; } sliding.v = cl(sliding.v + dir * Math.max(1, Math.round(w * (held > 1.2 ? .035 : held ? .022 : .015))), Math.min(e[0], r.v), Math.max(e[1], r.v)); r.act.set(r, sliding.v); sliding.t = performance.now(); N.used = 1; }
  function slideRest() { const s = sliding; if (!s) return; sliding = null; s.r.act.end(s.r); }
  function slideZero(r) { slideRest(); const to0 = r.key === 'much' ? 100 : 0; if (r.v === to0 || !r.act.begin(r, 'slide')) return; r.act.set(r, to0); r.act.end(r); }
  function slideHands(q) {   /* finger and mouse on the rows. Nothing jumps: sideways moves it as far as you move, a tap on either half is one step; only a mouse may click on the line itself */
    let s = null; q.addEventListener('pointerdown', e => { const d = e.target.closest('.sl'); if (!d || !d._s || !N || e.button > 0 || s) return; slideRest(); const r = d._s, box = d.querySelector('.tr').getBoundingClientRect(), mouse = e.pointerType === 'mouse'; s = { r, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, box, v: r.v, on: false }; if (mouse && Math.abs(e.clientY - box.top) < 11) { if (r.act.begin(r, 'slide')) { s.on = true; const l = r.lim(), lo = Math.min(l[0], 0); s.v = lo + (e.clientX - box.left) / box.width * (l[1] - lo); r.act.set(r, s.v); } } });
    q.addEventListener('pointermove', e => { if (!s || e.pointerId !== s.id || !N) return; const dx = e.clientX - s.x; if (!s.on) { if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return; if (!s.r.act.begin(s.r, 'slide')) { s = null; return; } s.on = true; s.x = e.clientX; try { s.r.el.setPointerCapture(s.id); } catch (_) {} return; } const l = s.r.lim(); s.r.act.set(s.r, s.v + dx / s.box.width * (l[1] - Math.min(l[0], 0))); N.used = 1; });
    const up = e => { if (!s || e.pointerId !== s.id) return; const q_ = s; s = null; if (!N) return; if (q_.on) { q_.r.act.end(q_.r); return; } if (e.type === 'pointerup' && Math.hypot(e.clientX - q_.x0, e.clientY - q_.y) < 9) { const r = q_.r, l = r.lim(), v = r.v + (e.clientX < q_.box.left + q_.box.width / 2 ? -1 : 1) * Math.max(1, Math.round((l[1] - l[0]) * .05)); if (r.act.begin(r, 'slide')) { r.act.set(r, v); r.act.end(r); } } };
    q.addEventListener('pointerup', up); q.addEventListener('pointercancel', up);
  }
  function free() { api.flush(); const on = !N.recipe.free; api.change(on ? 'No limits' : 'Human limits', r => { if (on) r.free = 1; else delete r.free; }, null, { part: N.part, calm: 1 }); N.grip = null; redraw(); say(on ? 'No limits. A face can go where no face goes.' : 'Back within what faces do. What you made stays.', 3600); focusIn('free'); }
  function startAgain() { const p = rootPart(), b = JSON.parse(N.base.r); api.change(word(p) + ' as you came', r => { const m = M(); const q = asCame(r, b, p); for (const k in q.sh || {}) if ((m.SHAPES[k] || {}).part === p) delete q.sh[k]; if (b.sh) for (const k in b.sh) if ((m.SHAPES[k] || {}).part === p) { q.sh = q.sh || {}; q.sh[k] = b.sh[k]; } q.pin = (q.pin || []).filter(x => x !== p); if (!q.pin.length) delete q.pin; return q; }, null, { part: p }).then(() => { if (N) { N.numTop = 0; redraw(); } }); }
  function redraw() {   /* the tray of the Face page: part, photos, sliders, all in sight at once */
    if (!N || N.phase !== 'edit' || N.page !== 'face' || !N.shown) return; const host = $r('.in'), had = document.activeElement, was = had && host.contains(had) ? had.dataset.id || had.dataset.k : null; if (N.row) N.row.drop(); N.row = null; N.sl = null; host.textContent = '';
    const strip = el('div', 'strip'); strip.setAttribute('role', 'tablist'); for (const p of partsNow()) { const b = btn(p.word || word(p.id), () => { part(p.id, N.side); }, 'st', p.word); b.dataset.k = 's' + p.id; b.setAttribute('aria-pressed', String(p.id === N.part && !N.over)); strip.append(b); }
    const h = el('div', 'head'); h.append(el('h2', '', N.over ? 'Hairline' : word(N.part)), el('span', '')); host.append(strip, h);
    if (N.over) { const o = hairOf(), v = el('div', 'verbs'); if (o && o.tray) o.tray(host, el, btn); const b = btn('Hairstyles and colours', () => setPage('hair')); b.dataset.k = 'hair'; v.append(b); if (N.over !== 'line') { const c = btn(N.one ? 'One side' : 'Both sides', one, '', 'One side only'); c.dataset.k = 'one'; c.setAttribute('aria-pressed', String(!!N.one)); v.append(c); } host.append(v); ringWords(); if (was != null) focusIn(was); return; }
    photos(host);
    const v = el('div', 'verbs'); for (const k in VERB) { const b = btn(VERB[k], () => { verb(k); }, '', VERB[k] + ' with the ring'); b.dataset.k = 'v' + k; b.setAttribute('aria-pressed', String(N.verb === k)); v.append(b); }
    const add = (k, w, on, fn, aria) => { const b = btn(w, fn, k === 'free' ? 'gap' : '', aria || w); b.dataset.k = k; if (on != null) b.setAttribute('aria-pressed', String(!!on)); v.append(b); return b; };
    if (smalls().length) add('small', 'Small parts', N.smallOn, small); if (twoSided(rootPart())) add('one', N.one ? 'One side' : 'Both sides', N.one, one, 'One side only'); add('free', 'No limits', !!N.recipe.free, free, 'No limits: let shapes go further than faces do'); const pinned = (N.recipe.pin || []).includes(rootPart()); add('pin', 'Keep when stirred', pinned, () => { const p = rootPart(), l = N.recipe.pin || []; N.recipe.pin = l.includes(p) ? l.filter(x => x !== p) : l.concat(p); step(''); N.changed = performance.now(); redraw(); focusIn('pin'); }); add('again', 'Start again', null, startAgain, 'Start this part again');
    host.append(v); sliders(host); sayPart(); const st = strip.querySelector('[aria-pressed=true]'); if (st && !LAY.big) strip.scrollLeft = st.offsetLeft - strip.clientWidth / 2 + st.offsetWidth / 2; if (N.row) { const c = N.row.el.querySelector('[aria-pressed=true]'); if (c) N.row.el.scrollLeft = Math.max(0, c.offsetLeft - N.row.el.clientWidth / 2); }
    ringWords(); if (was != null) focusIn(was);
  }
  const focusIn = k => { const b = [...root.querySelectorAll('.in button,.in .sl')].find(b => b.dataset.k === k || b.dataset.id === k); if (b && N.zone !== 'face') b.focus({ preventScroll: true }); };
  function verb(k) { if (pull.on) endPull(); N.verb = k; N.grip = null; root.querySelectorAll('.verbs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === 'v' + k))); ringWords(); hear(VERB[k]); }
  function small() { api.flush(); N.smallOn = !N.smallOn; const l = smalls(); if (N.smallOn) { const f = l.find(p => p.of === N.part) || l[0]; if (!f) { N.smallOn = false; return; } part(f.id, N.side); } else part((smallOf(N.part) || {}).of || 'nose', N.side); tell(N.smallOn ? 'Small parts.' : 'Broad parts.'); focusIn('small'); }
  function one() { N.one = !N.one; N.grip = null; redraw(); tell(N.one ? 'One side only.' : 'Both sides.'); focusIn('one'); }
  /* ---------- pages ---------- */
  function phase(p) {
    N.phase = p; for (const k of ['water', 'cut', 'choose', 'edit', 'last']) root.classList.toggle(k, k === p); lay();
    if (p === 'choose' && !faceOk()) { N.gaze = 0; edit(); return; }
    if (p === 'choose') { three([['This is me', () => last()], ['Stir the water', stir], ['Change something', () => edit()]]); zone('three'); N.gaze = 0; N.changed = N.changed || performance.now(); }
    if (p === 'edit') { bars(); }
  }
  function three(list) { const q = $r('.three'); q.textContent = ''; for (const [t, f] of list) q.append(btn(t, f)); }
  const faceOk = () => !N.opts.pages || N.opts.pages.includes('face');
  function edit(id) { setPage(id && PAGES.has(id) ? id : (N.page === 'you' || N.page === 'face' && !faceOk() ? N.lastPage !== 'face' && N.lastPage || (pagesNow()[0] || {}).id : N.page) || 'face'); }
  function last() { if (!faceOk()) return api.close(true); setPage(PAGES.has('you') && pagesNow().some(p => p.id === 'you') ? 'you' : 'mine'); }
  function setPage(id) {
    if (N.stir || id === N.shownPage && N.phase !== 'choose' || id !== 'face' && id !== 'mine' && !PAGES.has(id)) return; api.flush(); if (N.peek) peek(false); const old = PAGES.get(N.shownPage); try { if (old && old.hide) old.hide(); } catch (e) { oops(e, 'hide'); }
    const end = id === 'you' || id === 'mine', P_ = PAGES.get(id); if (!end && id !== 'faces') N.lastPage = id; N.page = N.shownPage = id; N.grip = null; N.hpart = null; N.over = null; Q.on = false; Q.late = 0; PD.g = ''; N.vHeld = null; N.row = null; CAS.walk = false; C.zoom = 1; root.dataset.page = id; root.classList.remove('away'); N.away = false; $r('.in').textContent = ''; $r('.in').classList.toggle('own16', id === 'face');
    phase(end ? 'last' : 'edit'); tabs(); if (P_ && P_.ring && P_.ring.parts && P_.ring.parts.length) N.hpart = P_.ring.parts[0].id;
    if (id === 'face') { C.near = 'face'; C.hand = -9; if (!N.shown) return; part(N.part, N.side, true); zone('face'); if (!N.toldPull) { N.toldPull = 1; say('Pick a feature by its photo. Then pull the ring, or use the sliders.', 5200); } }
    else if (id === 'mine') { C.near = 'body'; C.turnT = .32; C.tiltT = 0; const q = $r('.in'); q.append(el('h2', 'name', N.name || '')); }
    else { try { P_.show($r('.in')); } catch (e) { oops(e, 'page ' + id); } if (N.hpart) ringWords(); redots(); zone(DEV === 'pad' || DEV === 'keys' ? 'tray' : 'face'); }
    if (end) { three([['This is me', () => api.close(true)], ['Not yet', () => setPage(N.lastPage || 'face')]]); say('People will know you by this face. Hair you can change at home.', 7000); zone('three'); }
    N.changed = N.changed || performance.now(); hear(P_ ? P_.word : 'Is this you?');
  }
  function tabs() { const q = $r('.pages'); if (!q || !N) return; q.textContent = ''; const l = pagesNow(); if (l.length < 2) return; for (const p of l) { const b = btn(p.word, () => setPage(p.id)); b.dataset.k = 'p' + p.id; b.setAttribute('aria-pressed', String(p.id === N.page)); q.append(b); } }
  const turnPage = d => { const l = pagesNow(), i = Math.max(0, l.findIndex(p => p.id === N.page)); if (l.length > 1) setPage(l[(i + d + l.length) % l.length].id); else if (d > 0) last(); };
  function bars() { const u = $r('.bar [data-k=undo]'), r = $r('.bar [data-k=redo]'), b = $r('.bar [data-k=before]'); if (u) { u.disabled = hi < 1 && !T; u.setAttribute('aria-label', hi > 0 ? 'Undo: ' + H[hi].words : 'Undo'); } if (r) r.disabled = hi >= H.length - 1; if (b) b.setAttribute('aria-pressed', String(!!N.peek)); }

  /* ---------- stir the water ---------- */
  const facePic = (w, h, done) => { N.crop = { x: C.cx, y: C.cy, r: C.ppm * .125, w, h, done }; };
  function next() {
    const m = M(), o = N.opts, seed = 1 + Math.floor(Math.random() * 9e6), pins = (N.recipe.pin || []).slice(), was = N.recipe, also = N.seen.slice(0, 3).map(f => JSON.parse(f.r)); let r = null;
    try { r = typeof o.stir === 'function' ? o.stir({ seed, keep: was, pin: pins, also }) : m.random({ sex: N.sex, people: o.people, seed, keep: was, pin: pins, parents: o.parents, also }); } catch (e) { oops(e, 'stir'); }
    if (!r) return false; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b); if (o.parents || !same(was.skin, N.dealt.skin)) { if (was.skin) r.skin = was.skin; } if (o.parents || !same(was.eye, N.dealt.eye)) { if (was.eye) r.eye = was.eye; } if (was.hair && (o.parents || !same(was.hair, N.dealt.hair))) { r.hair = was.hair; if (was.browCol != null) r.browCol = was.browCol; } if (was.beard) r.beard = was.beard;
    if (was.free) r.free = 1; N.recipe = r; N.dna.face16 = r; if (pins.length) r.pin = pins; else delete r.pin; N.dealt = JSON.parse(JSON.stringify({ skin: N.recipe.skin, eye: N.recipe.eye, hair: N.recipe.hair })); return true;
  }
  function stir() {
    if (!N || N.stir || !N.shown || !faceOk() || N.phase !== 'choose' && N.phase !== 'edit') return; api.flush(); if (N.peek) peek(false); const now = performance.now() / 1000, from = here(), pins = N.recipe.pin || []; snd.play('water-hand', .6, .94 + Math.random() * .1); if (DEV === 'pad') { try { if (S.haptics !== false) rumble(.06, .16, 120); } catch (_) {} }
    if (N.phase === 'edit') { C.turnT = 0; C.tiltT = 0; } facePic(96, 118, c => { if (N && !N.seen.some(f => f.r === from.r)) { N.seen.unshift({ r: from.r, pic: c }); N.seen.length = Math.min(8, N.seen.length); } });
    N.ring0 = now; N.ringA = 1; N.stir = { t: now, make() { const s = this; if (!next()) { s.done = 1; return; } step('Stirred', {}); const w = delta(from, here()); w.points = w.skin = true; if (hi === 1 && N.phase === 'choose' && !N.kept0) { N.base = here(); H = [{ s: N.base, words: '', t: 0 }]; hi = 0; } show(w, 0).then(() => { s.done = 1; }); },
      after() { N.crops = {}; if (N.phase === 'edit' && N.page === 'face') redraw(); else refresh(); if (pins.length) say((pins.length === 1 ? 'The ' + word(pins[0]).toLowerCase() + (/s$/.test(pins[0]) ? ' stay' : ' stays') : 'What you chose stays') + (pins.length === 1 ? '. You chose ' + (/s$/.test(pins[0]) ? 'them.' : 'it.') : '.'), 3200); } };
  }

  /* ---------- faces: the ones you stirred away, six you keep, a code ---------- */
  const wearable = r => { const o = N.opts.tone, c = JSON.parse(JSON.stringify(r)); if (o && c.skin && o.length === 2) c.skin.m = cl(c.skin.m, Math.min(o[0], o[1]), Math.max(o[0], o[1])); return c; };
  const wear = (r, words) => { if (r) { api.change(words, () => wearable(r), null, {}); N.crops = {}; } };
  PAGES.set('faces', { id: 'faces', word: 'Faces', order: 99, when: () => false, own: true, show(q) {
    C.near = 'face'; const h = el('div', 'head'); h.append(el('h2', '', 'Faces'), el('span', ''), btn('Back', () => setPage(N.lastPage || 'face'))); q.append(h); const now = N.seen.map((f, i) => ({ id: 's' + i, canvas: f.pic, word: '', say: 'A face you stirred away, ' + (i + 1), tall: 1, r: f.r })), K = kept();
    const act = { try: it => { if (!T) T = { s: here() }; T.photo = 1; T.words = 'Another face'; api.try(() => wearable(typeof it.r === 'string' ? JSON.parse(it.r) : it.r)); }, keep: () => { api.keep('Another face'); N.crops = {}; }, back: () => api.back() };
    q.append(el('p', 'tell', now.length ? 'The last ones you stirred away.' : 'Stir the water, and the faces you leave wait here.')); let r1 = null; if (now.length) r1 = api.row(q, now, act, { word: 'Faces you stirred away' });
    const items = []; for (const k of K) { let r = null; try { r = k.r ? JSON.parse(k.r) : M().read && M().read(k.code); } catch (_) {} if (r) items.push({ id: 'k' + k.t, src: k.pic, word: k.name || '', show: !!k.name, say: 'A face you kept' + (k.name ? ', ' + k.name : ''), tall: 1, r }); } if (items.length) { q.append(el('p', 'tell', 'Kept.')); api.row(q, items, act, { word: 'Kept faces' }); }
    const o = el('div', 'more'); o.append(btn('Keep this face', () => { facePic(96, 118, c => { const l = kept(); l.unshift({ r: JSON.stringify(N.recipe), pic: c.toDataURL('image/jpeg', .82), t: Date.now() }); if (keptSet(l)) { say('Kept. Six can wait here; later heirs may wear them.'); setPageAgain('faces'); } }); }));
    if (M().code) o.append(btn('Copy its code', () => { let c = ''; try { c = M().code(N.recipe); } catch (e) { oops(e, 'code'); } inp.value = c; try { navigator.clipboard.writeText(c).then(() => say('The code is copied.'), () => { inp.select(); }); } catch (_) { inp.select(); } })); if (M().read) o.append(btn('Wear a code', () => { let r = null; try { r = M().read(inp.value.trim()); } catch (_) {} if (r) wear(r, 'A face from a code'); else say('That is not the code of a face.'); }));
    q.append(o); const inp = el('input', 'code'); inp.setAttribute('aria-label', 'Code of a face'); inp.spellcheck = false; inp.autocapitalize = 'off'; inp.placeholder = 'EF1-'; if (M().code || M().read) q.append(inp); void r1; }
  });
  const setPageAgain = id => { N.shownPage = ''; const keep = N.lastPage; setPage(id); N.lastPage = keep; };

  /* ---------- the hands: one set of meanings for pad, finger, mouse and keys ---------- */
  let DEV = '';
  function device(d) { if (DEV === d) return; DEV = d; if (!root) return; root.classList.toggle('far', d === 'pad' || d === 'keys'); root.classList.toggle('touch', d === 'touch'); if (d !== 'pad') root.classList.remove('aim'); if (d !== 'pad' && typeof PAD !== 'undefined' && d !== 'keys') { try { document.body.classList.remove('pad'); } catch (_) {} } hints(); if (N && (d === 'pad' || d === 'keys') && !root.contains(document.activeElement)) zone(N.zone || 'three'); }
  function hints() {
    const q = $r('.hint'); if (!q || !N) return; q.textContent = ''; if (DEV !== 'pad' || N.phase !== 'edit') return; const add = (k, w) => { q.append(el('i', '', k), document.createTextNode(w)); }, st = i => i === 'L' ? (S.lefty ? 'R' : 'L') : (S.lefty ? 'L' : 'R');
    if (N.page !== 'face' && N.page !== 'faces') { if (ringy()) { add(st('L'), 'point'); add(G16(0), 'hold: drag'); add(G16(2), 'hold: shape. Tap: undo'); add(G16(3), 'hold: size'); } else add(G16(2), 'undo'); add(G16(4) + ' ' + G16(5), 'page'); add(st('R'), 'turn'); return; } if (N.zone === 'tray') { add(G16(0), 'keep'); add(G16(1), 'put back'); add(st('L'), 'point at the face'); add(G16(4) + ' ' + G16(5), 'part'); add(G16(2), 'undo'); }
    else { add(st('L'), 'point'); add(G16(0), N.over ? 'hold: drag it. Tap: hairstyles' : 'hold: move it. Tap: photos'); add(G16(2), 'hold: shape. Tap: undo'); add(G16(3), 'hold: size'); add(st('R'), 'turn'); }
  }
  const AREA = { tray: '.tray', bar: '.bar,.me', top: '.top', three: '.three' };
  function zone(z) {
    if (z === 'top' && !able('top').length) return; N.zone = z; N.handleOn = z === 'tray' && N.page === 'face' || !!handleOf(); hints(); if (z === 'face') { $r('.pic').focus({ preventScroll: true }); return; }
    if (z === 'tray' && N.row && N.page === 'face') { N.row.focus(); return; } const l = able(z); if (!l.length) { if (z !== 'face') { N.zone = 'face'; $r('.pic').focus({ preventScroll: true }); } return; }
    const f = z === 'top' ? l.find(b => b.getAttribute('aria-pressed') === 'true') || l[0] : z === 'tray' ? l.find(b => !b.closest('.pages')) || l[0] : l[0]; if (DEV === 'pad' || DEV === 'keys' || z === 'three') f.focus({ preventScroll: true });
  }
  const able = z => { const l = []; for (const q of root.querySelectorAll(AREA[z] || '.none16')) { if (q.tagName === 'BUTTON') { if (shown(q) && !q.disabled) l.push(q); } else for (const b of q.querySelectorAll('button,input,.sl')) if (shown(b) && !b.disabled && b.tabIndex >= 0) l.push(b); } return l; };
  function nav(dir) {   /* the nearest button that way */
    // The choices form one list, regardless of text width or the running focus transition.
    if (N.zone === 'three' && (dir === 'up' || dir === 'down')) {
      const choices = able('three'), at = choices.indexOf(document.activeElement);
      const next = choices[at + (dir === 'up' ? -1 : 1)];
      if (next) next.focus({ preventScroll: true });
      return !!next;
    }
    const f = document.activeElement, ns = f && f._s && !dir.match(/left|right/) ? [...f.parentNode.querySelectorAll('.sl')] : null; if (ns) { const n = ns[ns.indexOf(f) + (dir === 'down' ? 1 : -1)]; if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); return true; } }
    const list = root.querySelector('.num'), nb = list && list.getBoundingClientRect(), l = able(N.zone).filter(b => { if (!b._s || b === f) return true; if (ns) return false; const q = b.getBoundingClientRect(); return q.top >= nb.top - 4 && q.bottom <= nb.bottom + 4; }), a = f && l.includes(f) ? f.getBoundingClientRect() : null; if (!a) { const b = l[0]; if (b) b.focus(); return !!b; } const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]; let best = null, bv = 1e9;
    for (const b of l) { if (b === f) continue; const r = b.getBoundingClientRect(); let al, off; if (v[0]) { al = v[0] > 0 ? r.left - a.left : a.right - r.right; off = Math.max(0, Math.max(r.top, a.top) - Math.min(r.bottom, a.bottom)) + Math.abs((r.top + r.bottom - a.top - a.bottom) / 2) * .3; if (Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top) < Math.min(r.height, a.height) * .35) continue; } else { al = v[1] > 0 ? r.top - a.top : a.bottom - r.bottom; off = Math.abs((r.left + r.right - a.left - a.right) / 2) * .22; if (al < Math.min(r.height, a.height) * .5) continue; } if (al < 3) continue; const c = al + off * 1.6; if (c < bv) { bv = c; best = b; } }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; } return false;
  }
  function press1(b) { const f = document.activeElement; if (b && f && f.click && root.contains(f) && f.tagName === 'BUTTON') { f.click(); return true; } return false; }
  /* one press, from the pad or the keys. held: seconds since the first press, for the ones that repeat */
  function send(k, held) {
    if (!N) return; const dirs = k === 'up' || k === 'down' || k === 'left' || k === 'right';
    if (N.phase === 'water' || N.phase === 'cut') { if (!held) N.quick = 1; return; } if (N.stir) return;
    if (N.phase === 'choose' || N.zone === 'three') { if (dirs) { if (!nav(k) && N.phase === 'last' && (k === 'up' || k === 'left')) zone('tray'); } else if (k === 'a' && !held) press1(1); else if (k === 'b' && !held) { if (N.phase === 'last') setPage(N.lastPage || 'face'); else leave(); } return; }
    const p = PAGES.get(N.page); if (p && !p.own && p.pad && (N.zone === 'tray' || N.zone === 'face')) { let used = false; try { used = p.pad(k, held || 0); } catch (e) { oops(e, 'page pad'); } if (used) return; }
    if (N.zone === 'face') { if (dirs) { if (N.page === 'face') step1(k); else if (handleOf()) stepRing(k); else zone('tray'); } else if (k === 'a' && !held) zone('tray'); else if (k === 'b' && !held) leave(); else if (k === 'y' && !held && N.page === 'face') small(); return; }
    { const f = document.activeElement, r = N.zone === 'tray' && f && f._s; if (r) { if (k === 'left' || k === 'right') { slideStep(r, k === 'left' ? -1 : 1, held || 0); return; } if (k === 'a') { if (!held) slideZero(r); return; } slideRest(); } }
    if (dirs) { if (nav(k)) return; if (N.zone === 'tray') { if (k === 'left') { api.flush(); zone('face'); } else if (k === 'down') zone(N.phase === 'last' ? 'three' : 'bar'); else if (k === 'up') zone('top'); } else if (N.zone === 'bar') { if (k === 'up') zone('face'); if (k === 'right') zone('tray'); } else if (N.zone === 'top') { if (k === 'down') zone('face'); if (k === 'right') zone('tray'); } return; }
    if (k === 'a') { const f = document.activeElement, num_ = f && f.closest && f.closest('.ring'); if (!held || num_) press1(1); return; }
    if (k === 'b' && !held) { if (T) { api.back(); if (N.row) N.row.drop(); zone('face'); } else if (N.page === 'faces') setPage(N.lastPage || 'face'); else if (N.zone !== 'face' && N.page === 'face') zone('face'); else leave(); return; }
    if (k === 'y' && !held && N.page === 'face') small();
  }
  function stepRing(k) { const h = handleOf(); if (!h || !h.parts) return; const i = h.parts.findIndex(p => p.id === N.hpart), n = h.parts.length; if (k === 'right') return zone('tray'); const j = i + (k === 'down' ? 1 : k === 'up' ? -1 : 0); if (j < 0) return zone('top'); if (j >= n) return zone('bar'); N.hpart = h.parts[j].id; ringWords(); hear(h.parts[j].word); }
  function shoulder(d) { if (!N || N.stir) return; if (N.phase === 'last') return setPage(N.lastPage || 'face'); if (N.phase !== 'edit') return; if (N.page === 'face' && N.zone === 'tray') { const l = partsNow().map(p => p.id), i = l.indexOf(N.part); part(l[(i + d + l.length) % l.length], N.side); if (N.row) N.row.focus(); else zone('tray'); return; } turnPage(d); }
  function leave() { const now = performance.now(); if (now - N.leaveT < 2200) { api.close(false); return; } N.leaveT = now; say((DEV === 'pad' ? 'Press ' + G16(1) : DEV === 'touch' ? 'Tap' : 'Press Esc') + ' again to leave without keeping this face.', 2300); }
  function nearer() { const l = ['face', 'near', 'body'], i = l.indexOf(C.near); C.near = l[(i + 1) % 3]; C.zoom = 1; hear({ face: 'The face', near: 'Near', body: 'The whole figure' }[C.near]); }
  function turnBy(a, b) { C.turnT += a; C.tiltT = cl(C.tiltT + b, -.42, .38); C.hand = performance.now() / 1000; if (C.turnT > Math.PI) { C.turnT -= TAU; C.turn -= TAU; } else if (C.turnT < -Math.PI) { C.turnT += TAU; C.turn += TAU; } }
  function heldVerb(v) { if (N.vHeld === v) return; if (v && Q.late) aimed(); Q.on = false; if (pull.on && pull.by !== 'hand') endPull(); if (v) { if (!N.vHeld) N.vBase = N.verb; N.vHeld = v; verb(v); } else { N.vHeld = null; verb(N.vBase || 'pull'); } }
  /* a direction held, by stick or keys: a speed. The whole range takes 1.6 s at the edge, a light push is the fine control */
  function push(x, y, dt, by) {
    if (N.phase !== 'edit' || N.stir || !ringy() || handleOf() && !N.hpart) return; if (x || y) { if (!beginPull(by)) return; reach(); pull.sx = x; pull.sy = y; pull.dx += x * pull.rx / 1.6 * dt; pull.dy += y * pull.ry / 1.6 * dt; pull.rest = 0; }
    else if (pull.on && pull.by === by) { pull.sx = pull.sy = 0; pull.rest += dt; if (pull.rest > .4) endPull(); }
  }
  /* A let go without a pull: the photos of what the pointer is on, or the page it belongs to */
  const tapHold = () => { if (Q.late) aimed(); if (N.page === 'face' && N.over) { setPage('hair'); return true; } if (N.page !== 'face' && N.zone === 'face') { zone('tray'); return true; } return false; };
  const PD = { prev: [], t: {}, x: 0, view: 0, g: '', gt: 0, used: 0 }, KEY = new Set();
  function pad(dt) {
    const g = padGet(); if (!g) return false; const B = PD.now || (PD.now = []), P0 = PD.prev, A_ = g.axes; let any = false; for (let i = 0; i < 17; i++) { const b = g.buttons[i]; B[i] = !!(b && (b.pressed || b.value > .5)); if (B[i]) any = true; }
    const z = v => { v = v || 0; const d = typeof padDeadzone71 === 'function' ? padDeadzone71() : .16, a = Math.abs(v); return a < d ? 0 : Math.sign(v) * (a - d) / (1 - d); }, o = S.lefty ? 2 : 0, lx = z(A_[o]), ly = z(A_[o + 1]), rx = z(A_[2 - o]), ry = z(A_[3 - o]); if (lx || ly || rx || ry) any = true; if (any && DEV !== 'pad') { device('pad'); try { document.body.classList.add('pad'); } catch (_) {} }
    const pr = i => B[i] && !P0[i], up = i => !B[i] && P0[i]; if (!N.block && !PD.g && N.phase === 'edit' && !N.stir && ringy()) for (const [i, g] of [[0, 'move'], [2, 'pull'], [3, 'size']]) if (pr(i) && (i || N.zone === 'face')) { PD.g = g; PD.gt = 0; PD.used = 0; break; } if (N.block) { if (!any) N.block = 0; } else {
      for (const [i, k] of [[12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'], [0, 'a'], [1, 'b'], [3, 'y'], [6, 'lt'], [7, 'rt'], [10, 'l3'], [11, 'r3x'], [8, 'viewx']]) {
        const rep = i >= 12 || i === 0; if ((i === 0 || i === 3) && PD.g) { if (up(i) && PD.g === (i ? 'size' : 'move') && !PD.used) { const w = PD.gt; PD.g = ''; heldVerb(null); if (w < .45) { if (i || !tapHold()) send(k, 0); } if (!N) return true; } continue; } if (pr(i)) { PD.t[i] = 0; if (i === 11) nearer(); else if (i === 10) { if (N.phase === 'water') N.quick = 1; } else if (i === 8) { PD.view = 0; if (N.phase === 'water' || N.phase === 'cut') N.quick = 1; } else if (i === 6 || i === 7) { if (N.phase === 'water' || N.phase === 'cut') N.quick = 1; const p = PAGES.get(N.page); if (p && !p.own && p.pad) try { p.pad(k, 0); } catch (e) { oops(e, 'page pad'); } } else send(k, 0); if (!N) return true; }
        else if (B[i] && rep) { const was = PD.t[i]; PD.t[i] += dt; if (PD.t[i] > .28 && Math.floor((PD.t[i] - .28) / .09) !== Math.floor((was - .28) / .09)) send(k, PD.t[i]); if (!N) return true; }
      }
      if (N.phase === 'edit') { if (ringy()) { const g = PD.g ? B[PD.g === 'move' ? 0 : PD.g === 'size' ? 3 : 2] ? PD.g : '' : ''; if (!g && PD.g) { heldVerb(null); PD.g = ''; } heldVerb(PD.g || (B[6] ? 'move' : B[7] ? 'size' : null)); if (PD.g) { PD.gt += dt; if (pull.on) PD.used = 1; } root.classList.toggle('aim', !N.vHeld && !pull.on); } if (B[8]) { PD.view += dt; if (PD.view > .26 && !N.peek) { peek(true); PD.peek = 1; } } else if (P0[8]) { if (PD.peek) { PD.peek = 0; peek(false); } else if (N.page === 'face' || N.page === 'hair') one(); } if (B[2]) { const w = PD.x; PD.x += dt; if (!w && !PD.g) PD.used = 0; if (w < .5 && PD.x >= .5 && !PD.used && !(PD.g && N.zone === 'face')) { PD.used = 1; api.redo(); } } else if (P0[2]) { if (PD.x < .45 && !PD.used) api.undo(); PD.x = 0; } }
      if (pr(4)) shoulder(-1); if (pr(5)) shoulder(1); if (!N) return true; if (pr(9)) { if (N.phase === 'water' || N.phase === 'cut') N.quick = 1; else if (N.phase !== 'last' && !N.stir) last(); } if (!N) return true;
      const m = Math.hypot(lx, ly), sq = m > 0 ? Math.min(1, m) : 0; const p = PAGES.get(N.page); let mine = true; if (N.phase === 'edit' && ringy() && !N.vHeld) { if (pull.on && pull.by === 'pad') endPull(); mine = !point(lx * sq, ly * sq, dt); } else if (p && !p.own && p.stick && N.phase !== 'choose' && !ringy()) { if (m || PD.stick) { try { mine = !p.stick(lx * sq, ly * sq, dt); } catch (e) { oops(e, 'stick'); } PD.stick = m > 0; } else mine = false; } if (mine) push(lx * sq, ly * sq, dt, 'pad');
      if (N.phase !== 'water' && (rx || ry)) turnBy(rx * Math.abs(rx) * dt * 2.6, ry * Math.abs(ry) * dt * .9);
    }
    PD.now = P0; PD.prev = B; return true;
  }
  const typing = t => t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox');
  function keydown(e) {
    if (!N) return; const c = e.code; if (typing(e.target)) { if (c === 'Escape' || c === 'Enter' || c === 'NumpadEnter') { e.target.blur(); zone('tray'); e.preventDefault(); } e.stopImmediatePropagation(); return; }
    if (c === 'Tab') { device('keys'); setTimeout(() => { if (!N) return; const f = document.activeElement; if (!root.contains(f)) return zone(N.phase === 'edit' ? 'tray' : 'three'); for (const z in AREA) if (f.closest(AREA[z])) { N.zone = z; hints(); } }, 0); e.stopImmediatePropagation(); return; }
    if (e.altKey && /^F\d/.test(c) || /^F\d+$/.test(c)) return; e.stopImmediatePropagation(); const mod = e.ctrlKey || e.metaKey; if (mod && !/Enter|KeyZ|KeyY/.test(c)) return; e.preventDefault(); if (!/Shift|Alt|Control|Meta/.test(c)) device('keys'); if (N.phase === 'water' || N.phase === 'cut') { N.quick = 1; return; }
    const A1 = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'a', NumpadEnter: 'a', Space: 'a', Escape: 'b' }[c]; if (mod && /Enter/.test(c)) { if (N.phase === 'last') api.close(true); else last(); return; }
    if (A1) { if (e.repeat && (A1 === 'b' || A1 === 'a' && !(document.activeElement && document.activeElement.closest('.ring')))) return; send(A1, e.repeat ? .3 : 0); return; }
    if (/^Key[WASD]$/.test(c) && !mod) { KEY.add(c); return; } if (e.repeat) return;
    const p = PAGES.get(N.page); if (p && !p.own && p.keys) { try { if (p.keys(c, e)) return; } catch (x) { oops(x, 'page keys'); } }
    if (c === 'KeyQ' || c === 'BracketLeft') shoulder(-1); else if (c === 'KeyE' || c === 'BracketRight') shoulder(1); else if (c === 'KeyZ') e.shiftKey ? api.redo() : api.undo(); else if (c === 'KeyY' && mod) api.redo(); else if (c === 'Backspace') api.undo();
    else if (N.phase === 'edit' && c === 'KeyC') peek(true); else if (N.phase === 'edit' && c === 'KeyX' && N.page === 'face') small(); else if (N.phase === 'edit' && c === 'KeyM' && N.page === 'face') one(); else if (c === 'KeyR') stir(); else if (/^Digit[1-4]$/.test(c)) { light(LIGHTS[+c.slice(5) - 1].id); hear(N.L.word); } else if (c === 'KeyF') nearer(); else if (c === 'KeyH' && N.phase === 'edit') away();
  }
  function keyup(e) { if (!N) return; if (/^Key[WASD]$/.test(e.code)) KEY.delete(e.code); if (e.code === 'KeyC' && N.peek) peek(false); }
  function away() { N.away = !N.away; root.classList.toggle('away', N.away); lay(); if (N.away) zone('face'); }
  const PT = new Map(); let drag = null;
  function pointers() {
    const pic = $r('.pic'), ring = $r('.ring'), o = $r('.ring .o');
    pic.addEventListener('pointerdown', e => {
      if (!N || e.button > 0) return; device(e.pointerType === 'mouse' ? 'mouse' : 'touch'); e.preventDefault(); e.stopPropagation(); try { pic.setPointerCapture(e.pointerId); } catch (_) {} PT.set(e.pointerId, [e.clientX, e.clientY]); if (N.phase === 'water' || N.phase === 'cut') { N.quick = 1; return; }
      if (N.zone !== 'face' && N.phase === 'edit') { N.zone = 'face'; } if (T) api.flush(); if (PT.size === 1) drag = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; else { drag = null; const p = [...PT.values()]; N.pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); }
    });
    pic.addEventListener('pointermove', e => {
      if (!N) return; const q = PT.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY;
      if (PT.size > 1) { const p = [...PT.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (N.pinch > 8) zoom(d / N.pinch); N.pinch = d; return; } if (!drag) return; drag.far += Math.hypot(dx, dy); if (drag.far < 6) return; turnBy(dx * .0078, -dy * .0042);
    });
    const end = e => { if (!PT.delete(e.pointerId) || !N) return; const d = drag; drag = PT.size ? drag : null; if (d && !PT.size && d.far < 8 && performance.now() - d.t < 420 && e.type === 'pointerup') tapAt(e.clientX, e.clientY); };
    pic.addEventListener('pointerup', end); pic.addEventListener('pointercancel', end);
    root.addEventListener('wheel', e => { if (!N || e.target.closest('.tray')) return; device('mouse'); zoom(e.deltaY > 0 ? .925 : 1.08); }, { passive: true });
    /* the ring: finger or mouse */
    let id = null; o.addEventListener('pointerdown', e => { if (!N || e.button > 0 || id != null) return; device(e.pointerType === 'mouse' ? 'mouse' : 'touch'); e.preventDefault(); e.stopPropagation(); if (!beginPull('hand')) return; id = e.pointerId; try { o.setPointerCapture(id); } catch (_) {} pull.px = e.clientX; pull.py = e.clientY; R.mx = R.ox; R.my = R.oy; N.used = 1; });
    o.addEventListener('pointermove', e => { if (e.pointerId !== id || !pull.on) return; e.preventDefault(); const dx = e.clientX - pull.px, dy = e.clientY - pull.py; pull.px = e.clientX; pull.py = e.clientY; pull.dx += dx; pull.dy += dy; R.mx += dx; R.my += dy; });
    const up = e => { if (e.pointerId !== id) return; id = null; if (N) endPull(); }; o.addEventListener('pointerup', up); o.addEventListener('pointercancel', up);
    ring.addEventListener('pointerdown', e => { const b = e.target.closest('.ar'); if (!b || !N) return; device(e.pointerType === 'mouse' ? 'mouse' : 'touch'); e.preventDefault(); N.arrow = { dir: b.dataset.d, t: performance.now(), going: false, id: e.pointerId }; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
    const off = () => { if (N && N.arrow) { if (N.arrow.going) { endPull(); N.noClick = performance.now(); } N.arrow = null; } }; ring.addEventListener('pointerup', off); ring.addEventListener('pointercancel', off);
    root.addEventListener('pointerdown', e => { e.stopPropagation(); if (N && N.phase === 'water') N.quick = 1; device(e.pointerType === 'mouse' ? 'mouse' : 'touch'); }); root.addEventListener('contextmenu', e => { if (!typing(e.target)) e.preventDefault(); });
    root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !N) return; if (!b._f) return; e.stopPropagation(); e.preventDefault(); if (b.closest('.ring') && performance.now() - (N.noClick || -1e4) < 350) return; for (const z in AREA) if (b.closest(AREA[z]) && N.zone !== z) { N.zone = z; N.handleOn = N.page === 'face' || !!handleOf(); hints(); } try { b._f(e); } catch (x) { oops(x, 'press ' + b.textContent); } });
  }
  function zoom(k) { if (C.near === 'body' && k > 1 && C.zoom * k > 1.7) { C.near = 'face'; C.zoom = .7; } C.zoom = cl(C.zoom * k, C.near === 'body' ? .8 : .42, C.near === 'body' ? 1.8 : 2.4); if (C.near !== 'body' && C.zoom < .46) { C.near = 'body'; C.zoom = 1; } }
  function tapAt(x, y) { if (N.phase !== 'edit' || N.stir) return; dots(); let b = null, bd = 40; for (const m of N.marks) { if (!m.ok) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } if (b) { if (b.h) over(b.id); else part(b.id, b.side); } }
  function act(dt) {   /* what is held down */
    const a = N.arrow; if (a && performance.now() - a.t > 300) { a.going = true; if (beginPull('tap')) { reach(); const q = DIRS[a.dir]; pull.dx += q[0] * pull.rx / 3.4 * dt; pull.dy += q[1] * pull.ry / 3.4 * dt; } }
    if (DEV === 'keys' && N.phase === 'edit' && !typing(document.activeElement)) { const x = (KEY.has('KeyD') ? 1 : 0) - (KEY.has('KeyA') ? 1 : 0), y = (KEY.has('KeyS') ? 1 : 0) - (KEY.has('KeyW') ? 1 : 0); push(x * .62, y * .62, dt, 'keys'); }
    if (sliding && performance.now() - sliding.t > 520) slideRest(); if (T && T.late && !(performance.now() - T.lateT < 70)) { const f = T.late; T.late = null; T.lateT = performance.now(); f(); }
    stepPull(dt); if (N.phase === 'edit' && N.page === 'face' && N.wantCrop && C.near === 'face' && !pull.on && !N.stir && !T && N.shown && Math.abs(C.turnT - C.turn) < .02) { const p = N.wantCrop; N.wantCrop = null; if (rootPart() === p && !N.crops[p] && hi === 0) { if (spotOf(p, N.side || 1, p0)) { const r = C.ppm * ({ head: .16, face: .135, jaw: .055, forehead: .055, cheeks: .040, ears: .038 }[p] || .032); N.crop = { x: p0[0], y: p0[1], r, w: 160, h: 160, done: c => { if (!N) return; N.crops[p] = c; if (N.row && rootPart() === p) N.row.picture('own', { canvas: c }); } }; } } }
  }
  function keysHeld() { const e = window.event; return e; }

  /* ---------- open and close ---------- */
  function build() {
    if (root) return; const st = el('style'); st.id = 'cre16css'; st.textContent = CSS; document.head.append(st); root = el('div', 'hidden'); root.id = 'cre16'; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'A face for the one who comes after');
    const pic = el('div', 'pic'); pic.tabIndex = 0; pic.setAttribute('role', 'application'); pic.setAttribute('aria-label', 'The face. Arrows go from part to part, Enter opens the photos.'); const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('class', 'thr'); s.setAttribute('aria-hidden', 'true');
    const line_ = (c, w, o) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-width', w); p.setAttribute('stroke-opacity', o); p.setAttribute('stroke-linecap', 'round'); s.append(p); return p; }; const a = line_('#000', 3, .30), b = line_(INK, 1.1, .88), c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 2.4); c.setAttribute('fill', INK); c.setAttribute('stroke', '#000'); c.setAttribute('stroke-opacity', .5); s.append(c); build.thr = { a, b, c, d: '' };
    const ring = el('div', 'ring'), o = el('div', 'o'); ring.append(o, el('span', 'nm')); for (const d of ['l', 'r', 'u', 'd']) { const x = btn('', () => { tapStep(d); endPull(); }, 'ar ' + d); x.dataset.d = d; x.tabIndex = -1; ring.append(x); }
    const top = el('div', 'top ed'), li = el('div', 'lights'), al = el('div', 'alive'); li.setAttribute('role', 'group'); li.setAttribute('aria-label', 'Light'); for (const L of LIGHTS) { const x = btn(L.word, () => light(L.id)); x.dataset.id = L.id; li.append(x); } for (const [i, w] of [['smile', 'Smile'], ['talk', 'Speak'], ['blink', 'Blink']]) al.append(btn(w, () => play(i))); top.append(li, al);
    const bar = el('div', 'bar ed'); for (const [k, w, f] of [['stir', 'Stir the water', stir], ['undo', 'Undo', () => api.undo()], ['redo', 'Redo', () => api.redo()], ['before', 'Before', () => peek(!N.peek)], ['faces', 'Faces', () => setPage(N.page === 'faces' ? N.lastPage || 'face' : 'faces')]]) { const x = btn(w, f); x.dataset.k = k; bar.append(x); }
    const tray = el('section', 'tray ed inlast'); tray.append(el('div', 'pages'), el('div', 'in')); slideHands(tray.lastChild); tray.querySelector('.pages').setAttribute('role', 'tablist'); const sr = el('div', 'sr'); sr.setAttribute('aria-live', 'polite');
    root.append(el('div', 'fall'), pic, s, el('div', 'dots'), ring, el('p', 'line'), top, bar, tray, el('p', 'hint'), btn('This is me', () => last(), 'me ed'), el('div', 'three'), sr); document.body.append(root); pointers();
  }
  let proto = null;   /* while this page is open, keys belong to it, as they would to a text field: the older creator's keys (043) and the world's leave them alone */
  const claim = on => { try { if (on && !proto) { proto = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable'); Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() { return N && (this === document.body || root.contains(this)) ? true : proto.get.call(this); } }); } else if (!on && proto) { Object.defineProperty(HTMLElement.prototype, 'isContentEditable', proto); proto = null; } } catch (e) { oops(e, 'claim'); } };
  /* the game draws only while a game is running. Opened from the title (dev tools, tests) this page keeps its own time */
  let beating = 0; const beat = () => { if (beating) return; beating = 1; const f = () => { if (!N) { beating = 0; return; } requestAnimationFrame(f); if (typeof running !== 'undefined' && !running) { try { gl.bindFramebuffer(gl.FRAMEBUFFER, null); draw(); } catch (e) { oops(e, 'frame'); } } }; requestAnimationFrame(f); };
  api.open = o => {
    if (N) return N.promise; o = o || {}; const m = M(), d = D(), src = o.dna || (typeof playerDNA === 'function' ? playerDNA() : null); if (S.made16 === false || !m || !d || !src) return Promise.resolve({ done: false, why: !src ? 'nobody' : S.made16 === false ? 'off' : 'missing' });
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {} build(); const dna = JSON.parse(JSON.stringify(src)); dna.uid = -(1 + Date.now() % 1e9); dna._v = 1; const old = o.fresh ? null : api.draft(src.uid), sex = dna.sex || (dna.frame < .5 ? 'f' : 'm'); let res; const promise = new Promise(r => { res = r; });
    N = api.now = { opts: o, orig: src, dna, age: o.age || 18, sex, recipe: null, base: null, dealt: {}, page: 'face', shownPage: '', lastPage: 'face', part: 'nose', side: 1, view: 'photos', verb: 'pull', one: false, smallOn: false, zone: 'three', phase: '', light: 'door', L: LIGHTS[0], name: o.name || '', lines: (o.lines || DEFLINE).slice(0, 2), marks: [], seen: [], crops: {}, crop: null, shows: 0, shown: false, ready: false, wet: 1, dim: 0, gaze: 1, ring0: 0, ringA: 0, dotN: 0, fuss: 0, quick: o.water === false || !!old ? 1 : 0, block: 1, leaveT: -1e5, t0: performance.now() / 1000, promise, res, thr: build.thr, handleOn: false };
    H = []; hi = 0; T = null; lastD = ''; SMALL = null; api.on = true; api.err = null; api.changed = 0; Object.assign(C, { first: true, turn: 0, turnT: 0, tilt: 0, tiltT: 0, zoom: 1, near: 'face', hand: -9, t: 0 }); KEY.clear(); PT.clear(); pull.on = false; N.zone = 'three'; PD.t = {}; PD.x = 0; PD.g = ''; Q.on = false; Q.late = 0;
    Object.assign(CAS, { on: true, holder: { get: () => src, set() {}, age: () => o.age || 18, name: () => N && N.name || '', setName() {}, self: true }, opts: { limited: true, creator16: true }, draft: dna, orig: src, tab: 'made16', region: '', cat: 'everyday', rot: 0, focus: 'made16', undo: [], walk: false, anim: 0, t: 0, drag: null, name: o.name || '' });
    try { if (typeof PHX !== 'undefined') PHX.casFix = 1; } catch (_) {} inMenu = true; paused = true; try { setHud(false); } catch (_) {} document.body.classList.add('casOn', 'cre16on'); root.classList.remove('hidden'); claim(true); d.pose = POSE; try { snd.load(); snd.clayOn(); } catch (_) {}
    root.querySelectorAll('.line').forEach(p => { p.classList.remove('up'); p._t = ''; p.textContent = ''; }); $r('.in').textContent = ''; for (const c of ['.ring', '.thr', '.dots']) $r(c).style.visibility = 'hidden'; R.ok = false; light(o.light || 'door'); phase('water'); root.focus({ preventScroll: true }); snd.play('water-hand', .5, .9); N.ring0 = N.t0 + .05; N.ringA = .8;
    beat();
    /* the first face: what lay in the draft, what the story hands over, or a mix nobody has had before. Never one person of ours: MADE16.settle */
    const t0 = performance.now(), late = new Promise((_, no) => setTimeout(() => no(new Error('the files did not come')), o.wait || 30000));
    Promise.race([api.fetch().then(() => {
      if (!N) return; if (old) { for (const k of Object.keys(old.dna || {})) if (!SKIP[k]) N.dna[k] = old.dna[k]; N.name = old.name || N.name; } N.recipe = old ? old.recipe : o.recipe ? JSON.parse(JSON.stringify(o.recipe)) : m.random({ sex, people: o.people, seed: 1 + Math.floor(Math.random() * 9e6), parents: o.parents }); if (!N.recipe) throw new Error('no face');
      N.dna.face16 = N.recipe; N.dealt = JSON.parse(JSON.stringify({ skin: N.recipe.skin, eye: N.recipe.eye, hair: N.recipe.hair })); N.base = old && old.base || snap(); H = [{ s: N.base, words: '', t: 0 }]; if (old) { hi = 0; step('What you had made', {}); }
      api.ms.make = performance.now() - t0; return show({ points: true, skin: true, hair: true, body: true }, 0);
    }), late]).then(() => {
      if (!N || N.promise !== promise) return; const e = d.ready ? d.ready(N.dna) : true; if (e === false) throw new Error('not drawn'); N.shown = true; N.ready = true; api.ms.first = performance.now() - t0; N.gaze = 1;
      if (old) { N.part = PART[old.part] ? old.part : 'nose'; N.lines = ['', '']; const w = setInterval(() => { if (!N || N.promise !== promise) return clearInterval(w); if (N.phase === 'choose') { clearInterval(w); if (old.phase === 'edit' || old.phase === 'last') { edit(old.page); say('The face you were making.', 3200); } } }, 60); }
      facePic(96, 118, () => {});
    }).catch(e => { if (!N || N.promise !== promise) return; oops(e, 'open'); finish({ done: false, why: 'files' }); });
    return promise;
  };
  function finish(r) {
    const n = N, d = D(), p = PAGES.get(n.shownPage); if (!n || n.closing) return; n.closing = true; if (pull.on) { pull.on = false; } try { if (p && p.hide) p.hide(); } catch (e) { oops(e, 'hide'); } undraft(); claim(false); snd.off();
    try { d.live(n.dna, null); } catch (_) {} try { if (r.done && d.rename) d.rename(n.dna.uid, r.dna.uid); else if (d.free && d.name) d.free(d.name(n.dna)); } catch (e) { oops(e, 'free'); } try { d.pose = null; } catch (_) {}
    for (const k in GLX.plate) gl.deleteTexture(GLX.plate[k].t); GLX.plate = {}; if (GLX.tex) gl.deleteTexture(GLX.tex); GLX.tex = null; GLX.texW = 0; for (const k of ['bg', 'wat', 'mul']) { if (GLX[k]) gl.deleteProgram(GLX[k].p); GLX[k] = null; }
    try { for (const k of [...HU.cache.keys()]) if (String(k).startsWith(n.dna.uid + ':')) { disposeHumanMesh66(HU.cache.get(k)); HU.cache.delete(k); } } catch (_) {}
    N = api.now = null; api.on = false; H = []; T = null; PD.stick = false; CAS.on = false; CAS.draft = null; CAS.walk = false; CAS.opts = {}; root.classList.add('hidden'); root.className = 'hidden'; $r('.in').textContent = ''; $r('.dots').textContent = ''; $r('.three').textContent = ''; document.body.classList.remove('casOn', 'cre16on'); if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
    if (!(typeof IN !== 'undefined' && IN.on)) { inMenu = false; paused = false; try { setHud(true); } catch (_) {} } n.res(r);
  }
  api.close = done => {   /* what comes back is the person: the recipe in dna.face16, the real number again. Saving is HEIRFACE16's */
    if (!N || N.closing) return; if (!done || !N.recipe || !N.shown) return finish({ done: false, why: 'left' }); api.flush(); if (N.peek) peek(false); const out = JSON.parse(JSON.stringify(N.dna)); out.uid = N.orig.uid; out._v = (N.orig._v || 1) + 1; out.face16 = JSON.parse(JSON.stringify(N.recipe)); finish({ done: true, dna: out, name: N.name });
  };
  api.name = t => { if (!N) return ''; if (t != null) { N.name = String(t).slice(0, 32); CAS.name = N.name; N.changed = performance.now(); } return N.name; };
  api.look = o => { if (!N || !o) return; const k = Math.PI / 180; if (o.turn != null) { C.turnT = o.turn * k; C.hand = -9; } if (o.tilt != null) C.tiltT = o.tilt * k; if (o.near) { C.near = NEAR[o.near] != null ? o.near : 'face'; C.zoom = 1; } if (o.light) light(o.light); };
  api.zone = z => { if (N && (z === 'face' || AREA[z])) zone(z); };
  api.log = () => H.map(h => [h.words, h.s.r]);
  api.hold = id => { if (!N || !handleOf()) return; N.hpart = id; N.hs = 1; ringWords(); };   /* a page says which of its own parts the ring is on */
  api.stir = () => stir(); api.part = (p, s) => { if (N && (PART[p] || smallOf(p))) { if (N.page !== 'face') setPage('face'); part(p, s); } }; api.go = id => { if (N) setPage(id); }; api.done = () => last(); api.verb = k => { if (N && VERB[k]) verb(k); }; api.quick = () => { if (N) N.quick = 1; };
  api.where = () => N && { ring: [R.x, R.y], spot: [R.ax, R.ay], half: R.half, turn: C.turn, tilt: C.tilt, ppm: C.ppm, phase: N.phase, zone: N.zone, part: N.part, side: N.side, page: N.page, verb: N.verb, steps: hi, of: H.length, words: H[hi] && H[hi].words, small: N.smallOn, one: N.one, trying: !!T, peek: !!N.peek, stir: !!N.stir, shown: N.shown, wet: N.wet, dev: DEV, pull: pull.on, met: pull.met };

  /* ---------- the times, for a real phone: ?creatortimes ---------- */
  const TIMES = /[?&]creatortimes/.test(location.search), TM = { n: 0, t: 0, worst: 0, el: null };
  function times(dt) { TM.n++; TM.t += dt; TM.worst = Math.max(TM.worst, dt); if (TM.t < 1) return; if (!TM.el) { TM.el = el('div', 'times'); root.append(TM.el); } const d = D(), f = v => v == null ? '-' : v.toFixed(1); TM.el.textContent = 'pictures/s ' + (TM.n / TM.t).toFixed(0) + '  worst ' + (TM.worst * 1000).toFixed(0) + ' ms\npull ' + f(api.ms.pull) + ' ms  first face ' + f(api.ms.first) + ' ms\n' + (d && d.ms ? Object.entries(d.ms).map(([k, v]) => k + ' ' + f(+v)).join('  ') : ''); TM.n = 0; TM.t = 0; TM.worst = 0; }

  /* ---------- in the game: the page the old creator stood on ---------- */
  { const r0 = renderCAS; renderCAS = function () { if (N) { try { draw(); } catch (e) { oops(e, 'frame'); } return; } return r0.apply(this, arguments); }; }
  /* 27 Dec 2026: the walking controls (048) hide D-pad down and right, View and Menu from everything that runs inside them, so on a real pad nobody could get past "This is me".
     The creator takes the pad before them, whole; when it closes, nothing counts until every button has been let go */
  { const old = padTick; padTick = function (dt) { if (!N) return old.apply(this, arguments); try { if (typeof padReady61 === 'function' && !padReady61(padGet())) return; pad(Math.max(.001, Math.min(.1, +dt || 1 / 60))); } catch (e) { oops(e, 'pad'); } if (!N) { try { PAD61.neutral = true; } catch (_) {} } }; }
  { const p0_ = casPad; casPad = function (dt) { if (N) { try { return pad(dt); } catch (e) { oops(e, 'pad'); return true; } } return p0_.apply(this, arguments); }; }
  { const c0 = casClose; casClose = function (ok) { if (N) return api.close(!!ok); return c0.apply(this, arguments); }; }
  { const l0 = postLvl; postLvl = function () { return N ? 0 : l0.apply(this, arguments); }; }   /* the face is judged as it is: no grain, no bloom, no night over it */
  if (typeof PEOPLE16 !== 'undefined' && PEOPLE16.fineAt) { let v = PEOPLE16.fineAt; Object.defineProperty(PEOPLE16, 'fineAt', { configurable: true, enumerable: true, get: () => N ? 99 : v, set: x => { v = x; } }); }   /* and the whole skin, never the thinned one for people far off */
  if (typeof LEADSKIN16 !== 'undefined' && LEADSKIN16.reach) { const a0 = LEADSKIN16.reach; LEADSKIN16.reach = function () { return N ? 3 : a0.apply(this, arguments); }; }   /* lashes and fine brows stay on, on a phone too: the lens stands 1.4 m away */
  addEventListener('keydown', keydown, true); addEventListener('keyup', keyup, true); addEventListener('blur', () => KEY.clear());
  addEventListener('resize', () => { if (N) { lay(); redraw(); } }); addEventListener('pagehide', draft); document.addEventListener('visibilitychange', () => { if (document.hidden) draft(); });
  return api;
})();
try { window.CREATOR16 = CREATOR16; } catch (_) {}
