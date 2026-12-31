# Esmaru on an iPhone (Home Screen app)

Jessie plays on an iPhone 13 from the Home Screen icon. This file collects what the browser does there and what the game
does about it. **[S]** = sourced, **[G]** = our inference from sourced facts. Gaps are named.

## Updates and the offline copy (1.14.27, `game/sw.js`, `056`, `055zzzzzzy`)
Jessie, 28 Dec 2026: "The offline version of the game is also not up to date like at all." Test: `tests/offline-copy.cjs`.

**What was wrong**
- **Most of the game was never kept.** A file loaded while playing was copied only after the page had already read it,
  which fails without a word. Every newer face, head of hair, outfit and voice was missing without a signal.
- **Every update threw the whole copy away,** and every push to main counted as an update, notes included.
- **[G]** Before 1.14.12 an update could also fail partway when the old and the new copy did not both fit in the storage
  the phone gives, and the old game then stayed. Reproduced in `tests/title-iphone.cjs` with a 45 MB storage cap.

**How it works now**
- **`game/files.json`** (made by `build.py`) lists every file of a build with a fingerprint of its content.
- **One store, `esmaru-files`.** A file is kept under its path and fingerprint. An update downloads only what changed,
  and the fingerprint is checked before anything is kept, so a kept file can't be the wrong version.
- **The working copy is safe.** A newer build waits beside it until everything needed to start is here, and only then
  takes over. Half an update never costs the working copy.
- **What is kept:** the start of the game, every recorded sound (found by its folder, so a new one is never left out),
  whatever this player has met (faces, voices, films), and all of that again whenever it changes. With "Keep the whole
  game on this device" in Settings, every file.
- **When:** while a menu is up, from the title on. In play it is one file now and then.
- **When the phone has no room:** a file that doesn't fit isn't downloaded at all, and Settings says so. The start of the
  game comes first, so that always has the room there is.
- **Kept files open without asking the network,** so an installed game also starts faster.
- **Sound and film** are asked for in pieces on an iPhone. A kept file is cut to the piece asked for (answer 206).
- **The build tag changes only when the game does** (`build.py --release` keeps a fingerprint of the content beside it,
  `PRINT` in `sw.js`). A push that changes only documents leaves the tag as it was, and phones download nothing. The
  title screen still says when this game was made.
- Settings says in words whether the copy is complete: "Playing without a signal".

**Room on the phone**
- **[S]** From iOS 17 a site may use up to 60% of the disk, and Home Screen apps the same.
  [WebKit, Updates to Storage Policy](https://webkit.org/?p=14403) (read in search results only; the page could not be opened from here)
- **[S]** A worker that serves kept sound or film has to answer requests for a piece with 206.
  [web.dev](https://web.dev/articles/sw-range-requests) (search results only)
- Copies beyond the start of the game stop at 60% of what the browser grants, so saves keep room.
- **Gap:** what an iOS before 17 grants a Home Screen app, and whether it clears the copy after some days without playing.
  The reports disagree. The game asks for lasting storage; an iPhone may say no.

- **[G] The old First Light / Dark Path menu** showed while loading because the first title was drawn before later
  modules wrapped `titleScreen`. It is now drawn again once everything has loaded.

## Saving before the phone closes the game (`055zzzze` AUTOSAVE16)
- **[S] A hidden page can be ended without warning.** MDN, "Document: visibilitychange event": on mobile,
  `visibilitychange` (hidden) is the last event a page can reliably observe; `unload` may never fire.
  <https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event>
- **[S] Chrome freezes, then discards, background tabs.** Chrome's Page Lifecycle API: `freeze` is the last event
  before a frozen tab may be discarded (Chromebooks with little memory do this often).
  <https://developer.chrome.com/docs/web-platform/page-lifecycle-api>
- **What the game does:**
  - The world saves on hide and pagehide (007).
  - Lisuna's act now saves on hide, pagehide and freeze through her own checkpoint.
  - Her open days also save just after a kill, a sale or a delivery.
- **Gap:** Apple documents no fixed time a hidden Home Screen app is kept. A crash while the game is in front sends
  no event, so the timed saves cover that case.

## When the phone closes the game all the same (`055ra` BACKAGAIN16, 1.14.88)
Jessie, 30 Dec 2026, iPhone 13: "When it kicks me out, it usually just takes me to the main title screen again." Test: `tests/back-again.cjs` (the page is really killed and opened anew).

**What happens**
- **[S]** A page that holds more than its share is ended by the phone, and Safari opens it anew by itself. A WebKit engineer names a soft limit of about 1.5 GB on an iPhone, lower on one with less memory (an iPhone 13 has 4 GB), and says a page
  over it is only ended when something else needs the room. [WebKit bug 277848](https://bugs.webkit.org/show_bug.cgi?id=277848)
- **[S]** What a page has on the graphics chip counts as its own. [WebKit bug 256703](https://bugs.webkit.org/show_bug.cgi?id=256703)
- **[S]** Pages with much WebGL can be ended and opened again and again in a circle. [WebKit bug 300782](https://bugs.webkit.org/show_bug.cgi?id=300782)
- (All three read in search results only, 31 Dec; the pages could not be opened from here. Apple publishes no number.)
- **[G]** The page that opens is the title, so it looks as if the game had thrown one out to it. That fits what Jessie sees. It is not proven that this is what happens on their phone.

**What the game does now**
- **It opens where it last saved, and not on the title.** The heartbeat of the bug catcher (`055r`, every 4 s) tells the next page that the one before died while somebody played and looked at it; the world was saved less than half a minute before.
  One line says why: "Your phone closed the game. You are back where it last saved."
- **Not** when the game was left, hidden or closed by hand, after five minutes, without a save, or from the title.
- **The second time within ten minutes** the graphics go one step down on a phone. **After the third** the title stays, so that nobody is caught in a circle.
- **And it holds less,** so that it should come to this less often: [PERFORMANCE.md](PERFORMANCE.md), "What an iPhone holds after ten minutes".
- `?back=0` turns it off. `HH.backAgain16` says what it did and why (`went`, `why`, `times`).

## Sound needs a touch (`055zzzB` WAKE16)
- **[S] Audio only starts inside a gesture.** iOS Safari starts or resumes Web Audio (`AudioContext`) only inside a user
  gesture. `touchstart` is reported not to count; `touchend` and `click` do.
  - WebKit bug 149367: <https://bugs.webkit.org/show_bug.cgi?id=149367>
  - WebKit bug 248265 ("Fail to resume the AudioContext after user gesture 'touchend'"):
    <https://bugs.webkit.org/show_bug.cgi?id=248265>
  - Apple developer forums: <https://developer.apple.com/forums/thread/23499>,
    <https://developer.apple.com/forums/thread/48815>
- **[S] A controller press is not a gesture in Safari.** WebKit bug 217675, "Allow gamepad button press to count as a
  user gesture", is open: <https://bugs.webkit.org/show_bug.cgi?id=217675>. Chrome does count a press of more than 50%
  seen through `getGamepads()`.
- **[G] What the game did.** The old unlock (017) listened to `pointerdown` and `keydown`. On a finger, `pointerdown` comes
  from `touchstart`, so the sound woke only on some later menu tap, and it looked random.
- **What it does now:**
  - `touchend` and `click` wake it.
  - On a touch screen whose sound is still asleep, the loading screen ends with "Tap the screen to begin".
  - A "Tap for sound" chip shows if iOS keeps the sound suspended after you come back to the app.

## The controller (`055zzzB`)
- **[S] Controllers stay hidden until a button press.** Browsers hide a controller until a button is pressed while the
  page has focus, to stop fingerprinting. Safari reveals it only on a button press, not a stick move.
  - WebKit bug 205448: <https://bugs.webkit.org/show_bug.cgi?id=205448>
  - web.dev, "Gamepad API": <https://web.dev/articles/gamepad>
- **[S] Some buttons drop out in fullscreen on iOS 26.** In Fullscreen mode, the shoulder and trigger buttons (indices
  4–7) are reported missing from `getGamepads()` updates: <https://bugs.webkit.org/show_bug.cgi?id=311151>. We don't
  use the Fullscreen API on the Home Screen app.
- **[G] Why the controller seems dead until a touch.** A Home Screen app is often not focused at launch until it's
  touched, so presses before that are ignored. The first tap focuses the page.
  - **Gap:** no source covers Home Screen apps specifically. Only Jessie's phone can confirm it.

## The edge of the screen (`055zzzB` part 5, 1.14.64)
Jessie, 29 Dec 2026, iPhone 13: "every time I try to run … It keeps kicking me out." The cause is **not proven**; this is one way it can happen, closed.
- [S] In Safari a finger that starts at the left or right edge and moves inward turns the page back or forward. `touch-action: none`, which the game has, does not stop it
  ([WebKit bug 239416](https://lists.webkit.org/pipermail/webkit-unassigned/2022-April/1031543.html)).
- [S] From iOS 13.4 a `touchstart` that is held back (`preventDefault`, not passive) at the edge does stop it ([PQINA, "Blocking navigation gestures on iOS 13.4"](https://pqina.nl/blog/blocking-navigation-gestures-on-ios-13-4)).
- [G] The left thumb that walks her comes down near that edge, and most when it pushes to run. As an app on the Home Screen there is usually no page to go back to, so there it should not have happened.
- During play a finger within 32 px of either edge is held back. It still walks her; buttons and lists at the edge keep their click; the title and the menus are as before. `tests/screen-edge.cjs`.
- **Gaps:** not tried on an iPhone. The swipe up from the lower edge, which leaves for the Home Screen, belongs to the phone, and we found no way for a page to hold it back.

What else was looked at for the same report: on an iPhone profile twelve minutes of running, crouching and jumping leave the memory level (graphics buffers between 235 and 335 MB, the game's own memory about 90 MB), no page errors,
no lost graphics. A fall at a run cost three and a half times as much for a day, so missions ended in "Mission failed"; that was mended in 1.14.58.

## The page on the left side (`055zzzB`)
- **[S] iOS can keep a stale size.** Opened or turned to landscape, iOS can report the old portrait size in resize and
  orientation handlers, and Home Screen apps have had their own landscape layout bugs.
  - WebKit bug 170595: <https://bugs.webkit.org/show_bug.cgi?id=170595>
  - WebKit bug 218983: <https://bugs.webkit.org/show_bug.cgi?id=218983>
  - Processing forum, "Fullscreen web app iOS orientation bug":
    <https://discourse.processing.org/t/fullscreen-web-app-ios-orientation-bug/28734>
- **What the game does now:** it re-measures the screen for the first 20 s and after every resize, rotation or return to
  the app, scrolls to the top, and runs the game's `resize()`.
  - **Gap:** if iOS itself lays the page out at the wrong width, the page can't override that. The fallback is
    turning the phone once.

## The loading screen (`index.html`, `055zzzB`)
Jessie, 17 Dec: "it should make the player feel excited to play the game, not make them feel like the game is AI slop."

**[G] What was wrong.** Filmed on the iPhone 13 profile:
- **It let go too early.** It let go as soon as the menu element existed in the page, often before the game had loaded,
  so a slow phone showed black.
- **The title had no world behind it.** The title then sat over black while its little world loaded.
- **The game's own step showed as a dark panel.** "Preparing your world" was a dark panel of its own.
- **The painting came late or never.** It arrived only after it downloaded, and not at all while an island was being
  built.

**What it is now:**
- **A painted scene.** One of the four painted scenes fills the screen and drifts slowly. A ~1 KB copy of each painting
  is written into the page, so it draws at once even while the page is busy, and the full painting sharpens over it.
  It is the same painting for the whole session.
- **The title.** It uses the title screen's own serif and red emblem.
- **A gold hairline and the game's own words.** The hairline fills only on real stages: the files, the valley, the
  title world. The line under it reads "Crossing to the island", "Waking the valley", "Lighting the hearths", and the
  game's own messages.
- **It holds and crossfades.** It stays until the world has drawn (at most 20 s), then crossfades into it.
- **Every load in the game looks the same:** the Story's island reload, Continue, a new world. Before a reload, the same
  screen is laid over the game, so the phone shows it until the new page paints.
- **The touch prompt.** On a touch screen whose sound is still asleep, it ends with "Tap to begin", or "Tap to continue"
  after the island reload, because iOS needs a new touch for sound in a new page.
- **Gap, measured in `tests/first-touch.cjs`:** after the island reload, headless Chromium with a software GPU still shows
  about 2 s of dark frames, although the page reports the painted screen on top. Whether a phone does the same can only
  be checked on the phone.

## Lisuna’s opening • 1495 side branch

[G] The normal frame loop exits early while the opening polls input. 055zzc runs the resolution governor in that path too. 055zzzb applies the pacing decision to painting so a trigger or a tap still reaches the actor on an unpainted frame. The memory survey yields between shoreline rows and the camera discards offscreen actors before skinning. The seven files stay in their original format. Only the active voice and its successor need decoded buffers.

Run `node tests/first-light-budget.cjs` for the 844 × 390, DPR 3 and 1366 × 768, DPR 1 budgets. The test injects fast and slow frame intervals. It checks that the scaler drops before detail, cadence recovers, inputs keep polling and manual quality overrides survive. See ISLAND-1495.md for the actual browser scene tests. Neither check establishes on-device FPS.

For hardware QA start from the iPhone Home Screen in landscape. Turn at the table, touch a face and look down for food. Move the view through the shot changes at the shore. Lock and unlock during a voice. Check that speech and captions resume together. Follow Aulinai, cross the village and repeat the night escape. Compare with a Chromebook using its normal display scaling. Note the device, iOS or ChromeOS release, performance setting, whether the app was cold and any repeated frame stall.
