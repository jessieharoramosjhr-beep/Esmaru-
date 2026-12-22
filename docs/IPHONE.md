# Esmaru on an iPhone (Home Screen app)

Jessie plays on an iPhone 13 from the Home Screen icon. This file collects what the browser does there and what the game
does about it. **[S]** = sourced, **[G]** = our inference from sourced facts. Gaps are named.

## Updates and the offline copy (1.14.12, `game/sw.js`, `056`, `055zzzA`)
- **[G] How the old version got stuck.** An update failed partway when the old copy and the new one did not both fit in
  the storage the phone gives a Home Screen app. The old copy then kept serving the old game.
  - The repo's own earlier note (`sw.js`, 1.14.8): "a full cache … made cache.put throw" on an iPhone Home Screen app.
  - **Reproduced** in `tests/title-iphone.cjs` with a 45 MB storage cap.
  - **Gap:** Apple publishes no fixed quota for Home Screen apps. The cap in the test is a stand-in.
- **The fix:**
  - The worker deletes old copies before installing, and no single file can fail the install.
  - The page, scripts and data come from the network first.
  - Copies made during play stop at 60% of the granted storage, so saves keep room.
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
