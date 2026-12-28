/* 055zzzzzu · Only words (WORDS16, HH.words16). Jessie, 24 Dec 2026, about the dark bar and the boxed options under a scene: "Can you remove this part of the
   ui from all parts of the game, I feel like it takes away from the cinematic, realism feeling, I would prefer for the option to be shown on the bottom right
   corner"; then "I want for the mission failed to be in shown in the middle of the screen, and then the options to be on the bottom right corner"; then "But only
   text not a whole ui box".

   What it does. A scene is a picture with words on it, nothing else: no bar, no box, no border.
   - The options are a column of plain text in the bottom right corner. The one you are on is bright and carries the button that picks it; the rest are dim.
   - What is said or happens sits low on the left as a subtitle, or low in the middle when there is nothing to choose.
   - "Mission failed" stands in the middle of the screen, with what happened under it, after her face (055zzzzzt) has had its time.
   - It covers Lisuna's scenes (055zzz6), Mateo's scenes and talks (scene69 / lis78), the talk box indoors (#dlg), the choice on the way in (dp111), the birthday
     table (055zzzk) and the strips behind the spoken lines (055zzzg, 055zzzzq). Menus (pause, journal, bag, trade, replay) are menus and stay as they are.
   - "Questions…" and any other list opened inside a talk is a list of the talk, not a card on top of it. The card of actions on a person or a thing, and a
     short panel opened in the world (the canoe, the landing), are plain text in the corner too. Long pages, with fields, lists or pictures, are menus.
   - Mateo's talks picked an answer by the direction of the stick, round a ring. In a column, up and down walk through the answers; the buttons beside them
     (Y, X, RB, A) pick at once, as before.
   Words stay readable by their own shadow and a soft fall of light into the corner, like the edge of a lens; there is no edge to see.
   Only looks change: every element, class and text the other modules and the tests read is still there. */
const WORDS16 = (() => {
  const B = { on: true, err: null, pages: 0, fails: 0, down: true };
  const FACE = 'Georgia,"Iowan Old Style","Palatino Linotype",serif', SH = '0 1px 2px #000,0 0 7px #000d,0 0 20px #000a', INK = '#f6efe1', GOLD = '#e9cd9c';
  const R = 'max(4.5vw,env(safe-area-inset-right))', L = 'max(4.5vw,env(safe-area-inset-left))', LOW = 'max(5vh,calc(env(safe-area-inset-bottom) + 14px))';
  const KEY = 'display:inline-grid;place-items:center;flex:0 0 auto;min-width:1.55em;height:1.55em;padding:0 .3em;box-sizing:border-box;border-radius:1em;border:1.5px solid ' + INK + ';font:700 .72em/1 system-ui,sans-serif;letter-spacing:0;text-transform:none;color:' + INK;
  /* one option: only its words. w: the element, on: it is the one you are on */
  const option = (w, on) => `
  ${w}{display:flex!important;flex-direction:row-reverse;align-items:center;justify-content:flex-start;gap:.6em;position:static!important;transform:none!important;width:auto!important;max-width:100%!important;min-height:0!important;margin:0!important;padding:.34em 0!important;background:none!important;border:0!important;border-radius:0!important;outline:0!important;box-shadow:none!important;text-align:right;font:400 clamp(16px,2.7vh,22px)/1.3 ${FACE}!important;font-variant:normal!important;color:${INK}!important;text-shadow:${SH}!important;opacity:.66!important;transition:opacity .18s;white-space:normal;pointer-events:auto;cursor:pointer}
  ${on}{opacity:1!important}`;
  const CSS = `
  /* ---- Lisuna's scenes ---- */
  #lisunaNight#lisunaNight{overflow:hidden;font-family:${FACE}}
  #lisunaNight#lisunaNight article{position:absolute;inset:0;max-height:none;min-height:0;height:auto;padding:0;overflow:visible;background:radial-gradient(ellipse 62vw 46vh at 100% 100%,rgba(0,0,0,.5),transparent 100%),radial-gradient(ellipse 62vw 40vh at 0% 100%,rgba(0,0,0,.42),transparent 100%);pointer-events:none}
  #lisunaNight#lisunaNight article>div{position:absolute;left:${L};right:${R};bottom:${LOW};max-width:none;margin:0;padding-right:46%;box-sizing:border-box;text-shadow:${SH}}
  #lisunaNight#lisunaNight h2{font:400 clamp(16px,2.6vh,21px)/1.3 ${FACE};color:${GOLD};margin:0 .8em 0 0}
  #lisunaNight#lisunaNight small{letter-spacing:.16em;color:${GOLD};opacity:.86}
  #lisunaNight#lisunaNight:not(.fail16):has(p:empty) small{visibility:hidden}   /* a name only stands there with words under it */
  #lisunaNight#lisunaNight p{font-size:clamp(16px,2.7vh,22px);line-height:1.36;color:${INK};margin:.25em 0 0;max-width:36em}
  #lisunaNight#lisunaNight nav:not([hidden]){position:absolute;right:0;bottom:0;width:42%;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:flex-end;gap:0;pointer-events:auto}
  #lisunaNight#lisunaNight nav button{flex:0 0 auto}
  ${option('#lisunaNight#lisunaNight button', '#lisunaNight#lisunaNight button[aria-current=true]')}
  #lisunaNight#lisunaNight nav button[aria-current=true]::before{content:var(--key16,"A");order:-2;${KEY}}
  #lisunaNight#lisunaNight.touch16 nav button{opacity:1!important;padding:.6em 0!important}#lisunaNight#lisunaNight.touch16 nav button::before{content:none!important}
  #lisunaNight#lisunaNight nav button.hold16{background:linear-gradient(${GOLD},${GOLD}) no-repeat 100% 100%/calc(var(--hold,0)*100%) 2px!important}
  #lisunaNight#lisunaNight nav button.hold16::after{content:"Hold";order:-1;color:${GOLD};text-shadow:${SH}}
  #lisunaNight#lisunaNight footer{position:absolute;right:0;bottom:0;transform:translateY(calc(100% + 3px));margin:0;font:600 11px/1.3 system-ui;letter-spacing:.05em;color:${INK};opacity:.8;text-align:right}
  #lisunaNight#lisunaNight.plain16 footer{display:none}
  #lisunaNight#lisunaNight .pace:empty{display:none}
  /* nothing to choose: the words go low in the middle, as under a film */
  #lisunaNight#lisunaNight.alone16 article{background:radial-gradient(ellipse 70vw 34vh at 50% 100%,rgba(0,0,0,.46),transparent 100%)}
  #lisunaNight#lisunaNight.alone16 article>div{padding:0 12%;text-align:center}#lisunaNight#lisunaNight.alone16 p{margin:.25em auto 0}
  #lisunaNight#lisunaNight.alone16 footer{right:auto;left:0;width:100%;text-align:center}
  /* ---- mission failed: in the middle of the screen ---- */
  #lisunaNight#lisunaNight.fail16 article{background:radial-gradient(ellipse 62vw 46vh at 100% 100%,rgba(0,0,0,.5),transparent 100%),rgba(4,5,8,.4)}
  #lisunaNight#lisunaNight.fail16 article>div{inset:0;padding:0 14% 2vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  #lisunaNight#lisunaNight.fail16 h2{display:block;font:400 clamp(34px,min(9.4vh,11vw),84px)/1.05 ${FACE};letter-spacing:.015em;color:#fff7e8;margin:0;text-shadow:0 2px 4px #000c,0 0 34px #000c,0 0 90px #000}
  #lisunaNight#lisunaNight.fail16 small{display:block;margin:.9em 0 0;font-size:12px;letter-spacing:.3em;text-indent:.3em;opacity:1}
  #lisunaNight#lisunaNight.fail16 p{margin:.75em 0 0;max-width:31em;font-size:clamp(15px,2.6vh,21px)}
  #lisunaNight#lisunaNight.fail16 nav:not([hidden]){right:${R};bottom:calc(${LOW} + var(--strip16,0px));width:46%}
  #lisunaNight#lisunaNight.fail16 footer{right:${R};bottom:calc(${LOW} + var(--strip16,0px))}
  #moment16.on.said .b{height:9.5%}
  #lisunaNight#lisunaNight.moment16{--strip16:6vh}
  /* ---- Mateo's scenes and talks ---- */
  #scene69#scene69.lis78 .sub78{left:${L};transform:none;bottom:calc(7vh + 2.6vh);translate:none!important;background:none;width:min(46vw,640px);align-items:flex-start;text-align:left;text-shadow:${SH}}
  #scene69#scene69.lis78 .said78,#scene69#scene69.lis78 .sceneLine69{text-align:left}
  #scene69#scene69.lis78 .sceneChoices69 .t78{font-size:inherit!important;line-height:1.28!important}#scene69#scene69.lis78 .sceneChoices69[data-long119="1"] button{font-size:clamp(15px,2.35vh,19px)!important}
  #scene69#scene69.lis78 .who78:before,#scene69#scene69.lis78 .who78:after{content:none}
  #scene69#scene69.lis78 .sceneChoices69{left:auto;right:${R};transform:none;bottom:calc(7vh + 2.2vh);width:min(43vw,620px);height:auto;display:flex!important;flex-direction:column;align-items:flex-end;gap:0;pointer-events:none}
  #scene69#scene69.lis78 .sceneChoices69:after,#scene69#scene69.lis78 .sceneChoices69:before,#scene69#scene69.lis78 .ring78{content:none!important;display:none!important}
  ${option('#scene69#scene69.lis78 .sceneChoices69 button', '#scene69#scene69.lis78 .sceneChoices69 button.hi78,#scene69#scene69.lis78 .sceneChoices69 button.padfocus,#scene69#scene69.lis78 .sceneChoices69 button:hover,#scene69#scene69.lis78 .sceneChoices69:not(:has(.hi78)) button')}
  #scene69#scene69.lis78 .sceneChoices69 button[hidden]{display:none!important}
  #scene69#scene69.lis78 .sceneChoices69 .g78{${KEY};background:none;text-shadow:none}
  #scene69#scene69.lis78 .sceneChoices69 button.hi78 .t78{color:#fff}
  #scene69#scene69.lis78 .sceneChoices69 button.hi78 .g78{background:${INK};color:#15110c}
  #scene69#scene69.lis78 #sceneExit69{background:none!important;border:0!important;text-shadow:${SH};opacity:.72}
  body.lis78 #screen#screen{background:radial-gradient(ellipse 62vw 52vh at 100% 96%,rgba(0,0,0,.52),transparent 100%),radial-gradient(ellipse 62vw 46vh at 0% 96%,rgba(0,0,0,.46),transparent 100%)!important}
  #scene69#scene69.lis78.fail16 .sub78{left:0;right:0;width:auto;top:0;bottom:0;max-height:none;padding:0 14% 2vh;box-sizing:border-box;justify-content:center;align-items:center;gap:0}
  #scene69#scene69.lis78.fail16 .who78{font:400 clamp(34px,min(9.4vh,11vw),84px)/1.05 ${FACE};letter-spacing:.015em;text-transform:none;color:#fff7e8;order:-1;text-shadow:0 2px 4px #000c,0 0 34px #000c,0 0 90px #000}
  body.lis78 #screen#screen:has(#scene69.fail16){background:radial-gradient(ellipse 62vw 52vh at 100% 96%,rgba(0,0,0,.5),transparent 100%),rgba(4,5,8,.42)!important}
  #scene69#scene69.lis78.fail16 .said78{font:600 12px/1.6 system-ui;letter-spacing:.3em;text-indent:.3em;text-transform:uppercase;color:${GOLD};margin-top:.9em}
  #scene69#scene69.lis78.fail16 .sceneLine69{text-align:center;margin-top:.7em!important;max-width:31em}
  /* ---- talk indoors ---- */
  #dlg#dlg{left:${L};transform:none;bottom:${LOW};width:min(46vw,640px);min-height:0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;color:${INK};font:400 clamp(16px,2.7vh,22px)/1.36 ${FACE};text-shadow:${SH}}
  #dlg#dlg #dlgName{position:static;display:block;background:none;padding:0;margin:0 0 .25em;border-radius:0;color:${GOLD};font:600 12px/1.4 system-ui;letter-spacing:.16em;text-transform:uppercase}
  #dlg#dlg #dlgMore{right:auto;left:0;bottom:-1.35em;font-size:.7em;color:${GOLD}}
  #dlg#dlg #dlgCh{position:fixed;right:${R};bottom:${LOW};width:min(43vw,620px);gap:0}
  ${option('#dlg#dlg .dch', '#dlg#dlg .dch.padfocus,#dlg#dlg .dch:hover,#dlg#dlg .dch:active,#dlg#dlg #dlgCh:not(:has(.padfocus)) .dch')}
  #dlg#dlg .dch.padfocus::before{content:var(--key16,"A");${KEY}}
  #inUI:has(#dlg:not(.hidden))::after{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 62vw 46vh at 100% 100%,rgba(0,0,0,.55),transparent 100%),radial-gradient(ellipse 62vw 40vh at 0% 100%,rgba(0,0,0,.5),transparent 100%)}
  body:has(#dlg:not(.hidden)) #pr70,body:has(#dlg:not(.hidden)) #inTop{visibility:hidden!important}
  /* the bar along the top of a room: its words, without the bar */
  body #inTop#inTop{background:none;border:0;box-shadow:none;text-shadow:${SH};font-family:${FACE}}body #inTop#inTop .hbtn{background:none!important;border:0!important;box-shadow:none!important;color:${INK};text-shadow:${SH}}
  /* ---- the choice on the way in ---- */
  #dp111choice#dp111choice{position:fixed;left:${L};right:${R};bottom:${LOW};width:auto;max-width:none;max-height:none;margin:0;padding:0;overflow:visible;background:none;border:0;box-shadow:none;color:${INK};text-shadow:${SH}}
  #dp111choice#dp111choice h2{position:absolute;left:0;bottom:0;width:46%;margin:0;font:400 clamp(16px,2.7vh,22px)/1.36 ${FACE};color:${INK};text-align:left}
  #dp111choice#dp111choice .dp111k{display:none}
  ${option('#dp111choice#dp111choice .btn', '#dp111choice#dp111choice .btn.padfocus,#dp111choice#dp111choice .btn:hover,#dp111choice#dp111choice:not(:has(.padfocus)) .btn')}
  #dp111choice#dp111choice .btn{margin-left:auto!important;max-width:46%!important}#dp111choice#dp111choice .btn.padfocus::before{content:var(--key16,"A");${KEY}}
  #screen#screen:has(#dp111choice){background:none!important}
  /* ---- the birthday table ---- */
  #table16#table16 #choose16,#table16#table16 #reply16{left:auto;right:${R};bottom:${LOW};width:min(46vw,620px);display:flex;flex-direction:column;align-items:flex-end}
  ${option('#table16#table16 #choose16 button,#table16#table16 #reply16 button', '#table16#table16 #choose16 button.on,#table16#table16 #choose16 button[aria-current=true],#table16#table16 #reply16 button')}
  #table16#table16>button{left:auto;right:${R};transform:none;bottom:${LOW};padding:0;background:none;border:0;font:400 clamp(16px,2.7vh,22px)/1.3 ${FACE};text-shadow:${SH}}
  #table16#table16.answering{background:radial-gradient(ellipse 60vw 56vh at 100% 100%,rgba(0,0,0,.62),transparent 100%)}
  #table16#table16.answering>button{visibility:hidden}   /* while she is asked, the replies have the corner */
  #table16#table16 b{background:none;border:0;padding:0 0 5px;border-radius:0;right:${R};text-shadow:${SH}}
  #table16#table16:has(#choose16:not([hidden])) output{bottom:calc(${LOW} + 6em);left:8%;width:84%}   /* her two hands are named in the corner: the line stands above them */
  :root.fingers16 #table16#table16 b{top:max(22px,calc(env(safe-area-inset-top) + 14px));right:calc(max(8px,env(safe-area-inset-right)) + 54px)}   /* clear of the pause button */
  :root:has(#pause16btn:not([hidden])) #table16#table16 b{top:max(22px,calc(env(safe-area-inset-top) + 14px));right:calc(max(8px,env(safe-area-inset-right)) + 54px)}   /* also with a controller on a phone: the button is up then too (28 Dec 2026) */
  /* ---- what you can do with the person or thing in front of you ---- */
  #pie#pie.card105.card105:not(.hidden),#pie#pie.list837:not(.hidden){background:radial-gradient(ellipse 62vw 52vh at 100% 100%,rgba(0,0,0,.55),transparent 100%);backdrop-filter:none;-webkit-backdrop-filter:none}
  #pie#pie.card105 .pk105{position:fixed;right:${R};bottom:${LOW};width:min(52vw,640px);max-height:86vh;padding:0;background:none;border:0;border-radius:0;box-shadow:none;overflow:visible}
  #pie#pie.card105 .pk105::before,#pie#pie.card105 .pk105::after,#pie#pie .pko105,#pie#pie .pkr105,#pie#pie .pki105{content:none;display:none}
  #pie#pie.card105 .pkh105{justify-content:flex-end;padding:0 0 .3em}#pie#pie.card105 .pkh105 b{font:600 12px/1.4 system-ui;letter-spacing:.16em;text-transform:uppercase;color:${GOLD};text-shadow:${SH}}
  #pie#pie.card105 .pkl105{display:flex!important;flex-direction:column;align-items:flex-end;gap:0;padding:0;overflow-y:auto}
  ${option('#pie#pie.card105.card105 .pb,#pie#pie.list837 .pb', '#pie#pie.card105.card105 .pb.padfocus,#pie#pie.list837 .pb.padfocus,#pie#pie .pb:hover,#pie#pie:not(:has(.padfocus)) .pb')}
  #pie#pie .pb .pkt105{flex:0 1 auto;color:inherit}
  #pie#pie .pb.padfocus::before{content:var(--key16,"A");${KEY}}
  /* ---- beside the canoe and aboard it: what it is, and what you can do ---- (top and a fitted height, because 055zo keeps writing its own bottom) */
  #canoe18hud#canoe18hud{padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:${INK}!important;text-shadow:${SH};font:400 clamp(13px,2vh,15px)/1.36 ${FACE}!important}
  #canoe18hud#canoe18hud .btn{display:block;width:auto!important;text-align:inherit!important;min-width:0!important;margin:0;padding:.2em 0!important;background:none!important;border:0!important;box-shadow:none!important;outline:0!important;color:${INK}!important;text-shadow:${SH};font:400 clamp(16px,2.7vh,22px)/1.3 ${FACE}!important;letter-spacing:0;text-transform:none}
  #canoe18hud#canoe18hud .btn::before,#canoe18hud#canoe18hud .btn::after{content:none!important}#canoe18hud#canoe18hud .btn::first-letter{color:${GOLD};font-weight:700}
  #canoe18hud#canoe18hud>div{gap:1.3em!important}
  #padHints:empty{display:none!important}   /* an empty dark pill at the bottom of the screen */
  :root:not(.fingers16) #canoe18hud#canoe18hud{left:auto!important;right:${R};top:calc(100% - ${LOW} - 3.4em)!important;height:fit-content!important;transform:translateY(-100%)!important;text-align:right!important}
  :root:not(.fingers16) #canoe18hud#canoe18hud>div{flex-direction:column;align-items:flex-end;gap:0!important}:root:not(.fingers16) #canoe18hud#canoe18hud .btn{min-height:0!important}
  /* ---- a short panel opened in the world: the canoe, the landing, a question put to you ---- */
  #screen#screen:has(>.ask16){background:radial-gradient(ellipse 66vw 62vh at 100% 100%,rgba(0,0,0,.62),transparent 100%);backdrop-filter:none;-webkit-backdrop-filter:none}
  body #screen#screen>.ask16{position:fixed;right:${R};bottom:${LOW};left:auto;top:auto;transform:none;width:min(52vw,640px)!important;max-width:none!important;max-height:88vh;margin:0;padding:0!important;overflow:visible;display:flex;flex-direction:column;align-items:flex-end;text-align:right;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;text-shadow:${SH}}
  body #screen#screen>.ask16::before,body #screen#screen>.ask16::after,#screen#screen>.ask16 h2::before,#screen#screen>.ask16 h2::after,#screen#screen>.ask16 .btn::after{content:none!important;display:none!important}
  body #screen#screen>.ask16 h2{display:block;margin:0 0 .35em;padding:0;border:0;background:none;font:600 12px/1.4 system-ui;letter-spacing:.16em;text-transform:uppercase;color:${GOLD}}
  body #screen#screen>.ask16 p{margin:0 0 .5em;padding:0;max-width:34em;background:none;border:0;font:400 clamp(15px,2.4vh,19px)/1.36 ${FACE};color:${INK};text-align:right}
  body #screen#screen>.ask16 p.small{font-size:clamp(13px,2vh,15px);opacity:.78}
  body #screen#screen>.ask16 #actions70,body #screen#screen>.ask16 div:has(>.btn){display:flex!important;flex-direction:column;align-items:flex-end;gap:0;width:auto!important;margin:0;padding:0;background:none;border:0}
  ${option('body #screen#screen>.ask16 .btn', 'body #screen#screen>.ask16 .btn.padfocus,body #screen#screen>.ask16 .btn:hover,body #screen#screen>.ask16:not(:has(.padfocus)) .btn')}
  body #screen#screen>.ask16 .btn:disabled{opacity:.34!important}
  body #screen#screen>.ask16 .btn.padfocus::before{content:var(--key16,"A");${KEY}}
  /* ---- the strips behind spoken lines ---- */
  #encounter16#encounter16 output,#steps16#steps16 output{background:none;text-shadow:${SH}}
  /* ---- a phone held upright: the words above, the options under them ---- */
  @media(max-aspect-ratio:1/1){
    #lisunaNight#lisunaNight:not(.fail16) article>div{padding-right:0}#lisunaNight#lisunaNight:not(.fail16) nav:not([hidden]){position:static;width:auto;margin-top:.8em}
    #lisunaNight#lisunaNight.fail16 nav:not([hidden]){width:80%}
    #scene69#scene69.lis78 .sceneChoices69{width:78vw}#scene69#scene69.lis78:not(.fail16) .sub78{width:auto;right:${R};bottom:calc(7vh + 13.5em)}
    body #screen#screen>.ask16{width:84vw!important}
    #dlg#dlg{width:auto;right:${R};bottom:calc(${LOW} + 10em)}#dlg#dlg #dlgCh{width:78vw}
    #dp111choice#dp111choice h2{position:static;width:auto;margin-bottom:.8em}#dp111choice#dp111choice .btn{max-width:84%!important}}
  /* what a scene has hidden stays hidden, whatever is said above about its layout (the supper's replies stood over “Talk to Ralena”) */
  #table16#table16#table16#table16 [hidden],#lisunaNight#lisunaNight#lisunaNight#lisunaNight [hidden],#scene69#scene69#scene69#scene69 [hidden],#pie#pie#pie#pie [hidden],#screen#screen#screen#screen [hidden],#dlg#dlg#dlg#dlg [hidden],#dp111choice#dp111choice#dp111choice#dp111choice [hidden]{display:none!important}
  @media(prefers-reduced-motion:reduce){#lisunaNight#lisunaNight button,#scene69#scene69.lis78 button{transition:none!important}}
  `;
  /* ---------- which button is written beside the option ---------- */
  let hand = '', stamp = -1, shown = '';   // the last thing used: pad, keys or touch. stamp: the pad's own clock when it was last looked at; it moves when the pad is used
  const padNow = () => { try { const g = typeof rawController71 === 'function' ? rawController71() : typeof padGet === 'function' ? padGet() : null; return g || null; } catch (_) { return null; } };
  const other = h => { const g = padNow(); stamp = g ? g.timestamp : -1; if (h !== hand) { hand = h; key(); } };
  function key() {
    const g = padNow(); if (g && g.timestamp !== stamp) { stamp = g.timestamp; hand = 'pad'; }
    const touch = hand === 'touch' || !hand && typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches, name = hand === 'pad' ? 'A' : 'Enter';   // A by name, not bn(0): with her fighting controls on, slot 0 is the kick on X, but a page reads the A that is under the thumb
    if (shown !== name + touch) { shown = name + touch; document.documentElement.style.setProperty('--key16', '"' + name + '"'); document.documentElement.classList.toggle('fingers16', touch); } if (wrap) wrap.classList.toggle('touch16', touch);
    return touch ? '' : name;
  }
  addEventListener('keydown', e => e.isTrusted && other('keys'), true);   // the pad's own A is passed on as a made-up key press and tap (007): those are not a hand on the keyboard
  addEventListener('pointerdown', e => e.isTrusted && other(e.pointerType === 'touch' ? 'touch' : 'keys'), true);
  setInterval(() => { const h = document.getElementById('canoe18hud'); if (h && h.style.display !== 'none') try { key(); } catch (_) {} }, 700);   // the words beside the canoe stand in the corner, but in the middle for fingers, clear of the buttons on the glass
  /* ---------- Lisuna's card: what kind of page is it ---------- */
  let wrap = null, eye = null;
  const PLAIN = /^\s*(↑ ↓\s*Choose\s+A \/ Enter\s+Act\s*(B \/ C\s+Crouch\s*)?|A \/ Enter\s+Continue when ready\s*)$/;   // the hint that only names the buttons; anything else in the footer is an instruction and stays
  function look() {
    if (!wrap || !wrap.isConnected) return;
    const h = wrap.querySelector('h2'), nav = wrap.querySelector('nav'), foot = wrap.querySelector('footer'), fail = /^Mission failed/.test(h ? h.textContent : '');
    const alone = !fail && (!nav || nav.hidden || !nav.children.length);
    if (fail && !wrap.classList.contains('fail16')) B.fails++; B.pages++;
    wrap.classList.toggle('fail16', fail); wrap.classList.toggle('alone16', alone); 
    const hint = foot ? foot.textContent.trim() : '', one = nav && !nav.hidden && nav.children.length === 1 ? nav.children[0].textContent.replace(/[.\s]+$/, '').trim() : null;
    wrap.classList.toggle('plain16', PLAIN.test(hint) || one !== null && hint.replace(/^A \/ Enter[\s·]*/, '').replace(/[.\s]+$/, '') === one);   // "A / Enter Get down" under "Get down." says the same thing twice
    key();
  }
  function take(root) {
    const w = root && root.querySelector ? root.querySelector('#lisunaNight') : null; if (!w || w === wrap && eye) return;
    if (eye) eye.disconnect(); wrap = w; eye = new MutationObserver(look);
    for (const q of ['h2', 'nav', 'footer']) { const e = w.querySelector(q); if (e) eye.observe(e, { childList: true, characterData: true, subtree: q !== 'nav', attributes: q === 'nav', attributeFilter: q === 'nav' ? ['hidden'] : undefined }); }
    look();
  }
  /* ---------- a short panel in the world is a few words and a few choices; anything longer, or with fields and pictures in it, is a menu and keeps its page ---------- */
  function ask() {
    const p = document.querySelector('#screen>.chapter70'); if (!p) return; const b = p.querySelectorAll('.btn').length;
    let n = -((p.querySelector('h2') || {}).textContent || '').length; n += p.textContent.length; for (const x of p.querySelectorAll('.btn')) n -= x.textContent.length;
    const on = !!(typeof running === 'undefined' || running) && b > 0 && b < 8 && n < 330 && !p.querySelector('input,select,textarea,img,canvas,svg,table,.note,ul,ol,h3') && !document.body.classList.contains('menu94');
    p.classList.toggle('ask16', on); if (on) key();
  }
  /* ---------- Mateo: up and down walk through the answers ---------- */
  const H = { pos: '', seen: 0, step: 0 };
  function walk(pos) {
    if (pos !== 'top' && pos !== 'bottom') return;
    const now = performance.now(), held = pos === H.pos && now - H.seen < 140; H.seen = now; H.pos = pos; if (held && now - H.step < 330) return; H.step = now;
    const list = [...document.querySelectorAll('#scene69 .sceneChoices69 [data-pos]')].filter(b => !b.hidden && b.offsetWidth); if (!list.length) return;
    const at = list.findIndex(b => b.dataset.pos === CONV78.hi), to = at < 0 ? (pos === 'bottom' ? 0 : list.length - 1) : (at + (pos === 'bottom' ? 1 : -1) + list.length) % list.length;
    CONV78.hi = list[to].dataset.pos; for (const b of list) b.classList.toggle('hi78', b === list[to]);
  }
  /* 048 keeps D-pad down for the Build Book everywhere, talks included, so it never reached the answers: here it is read from the pad itself */
  function down(old, args) {
    let raw = null; try { raw = rawController71(); } catch (_) {} const b = raw && raw.mapping === 'standard' && raw.buttons[13], d = !!(b && b.pressed);
    if (d && !B.down) { const g = padGet(); if (!(g && g.buttons[13] && g.buttons[13].pressed)) walk('bottom'); } B.down = d;
    return old.apply(null, args);
  }
  /* A list opened from inside a talk ("Questions…", 041) came up as the old boxed card on top of it, with the pad still on the talk underneath. It is a list of the
     talk now: the same corner, the same buttons, and the answer comes back as the next line. */
  function listed(o) {
    if (CONV78.collect || !CONV78.hosting || !CONV78.e || CINE69.scene !== CONV78.scene || !document.querySelector('#scene69') || !Array.isArray(o) || o.physical63) return false;
    const rest = o.filter(a => a && typeof a.fn === 'function').map((a, i) => ['list' + i, String(a.n || '').replace(/<[^>]*>/g, '').trim(), () => { CONV78.layer = 'root'; return a.fn(); }]).filter(a => a[1]); if (!rest.length) return false;
    CONV78.panel = { rest, page: 0 }; CONV78.layer = 'panel'; return true;
  }
  function failed(q) {   // his own failed page (052): the same words in the same place
    const r = document.querySelector('#scene69'), t = String(q && q.title || ''); if (!r || !/^Mission failed/.test(t)) return;
    r.classList.add('fail16'); const who = r.querySelector('.who78'), said = r.querySelector('.said78'), rest = t.replace(/^Mission failed\s*[·:.-]?\s*/, '');
    if (who) who.textContent = 'Mission failed'; if (said) said.textContent = rest;
  }
  try {
    const st = document.createElement('style'); st.id = "words16"; st.textContent = CSS; document.head.appendChild(st);
    if (HH.islandNight && HH.islandNight.begin) { const old = HH.islandNight.begin; HH.islandNight.begin = function (root) { const o = old.apply(this, arguments); try { take(root); } catch (e) { B.err = 'card ' + e.message; } return o; }; }
    if (typeof highlight78 === 'function') { const old = highlight78; highlight78 = function (pos) { return B.on ? walk(pos) : old.apply(this, arguments); }; }
    if (typeof openPie === 'function') { const old = openPie; openPie = function (o) { try { if (listed(o)) return; } catch (e) { B.err = 'list ' + e.message; } const r = old.apply(this, arguments); key(); return r; }; }
    if (typeof showScreen === 'function') { const old = showScreen; showScreen = function () { const r = old.apply(this, arguments); queueMicrotask(ask); return r; }; }
    if (typeof lisPad78 === 'function') { const old = lisPad78; lisPad78 = function () { return down(old, arguments); }; }
    if (typeof playStoryScene69 === 'function') { const old = playStoryScene69; playStoryScene69 = function (q) { const r = old.apply(this, arguments); try { if (r !== false) { failed(q); key(); } } catch (e) { B.err = 'scene ' + e.message; } return r; }; }
    if (typeof dpi111Choice === 'function') { const old = dpi111Choice; dpi111Choice = function () { const r = old.apply(this, arguments); key(); return r; }; }
    if (typeof dlgEnd === 'function') { const old = dlgEnd; dlgEnd = function () { const r = old.apply(this, arguments); key(); return r; }; }
  } catch (e) { B.err = e.message; }
  Object.assign(B, { key, look, state: () => ({ key: key(), cls: wrap ? wrap.className : null, pages: B.pages, fails: B.fails, err: B.err }) });
  HH.words16 = B; return B;
})();
