# Screen size and mission timing · 74 and 75

Work branch `gameplay/distance-74` from main cab60b1. [Tracker](unfinished-work.md) · [Frame rules](PERFORMANCE-MISTAKES.md)

### 2026-12-29 16:05 UTC · [starting revision cab60b1](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/cab60b1)

Claimed 74 and two runs for 75. Port the distance rules onto the current body builder, test the supper and Homeward on both profiles, then isolate stalls. No tests yet.

## Frame review before implementation [G]

[S] The original [prototype](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) supplies the tuning and controller comparison. Main already reads the optional policy in the strand, hand, skin and cloth renderers. Slot 055zzzzzzz8 is free at cab60b1. Use the current staged body creation unchanged.

1–4. Choose existing geometry per visible part, using its projected size. A cut can change every choice at once. No geometry creation or queued work. Stagger distant cloth updates by person and leave settled cloth asleep.
5–8. Read the draw's lens and buffer height, no layout reads or GPU queries for state. Keep translation offsets as numbers on the existing cloth state. Undo the previous offset before a solver step. A repeated draw must not accumulate translations. The current view determines detail, independently of shared body resolution. Keep the existing 55 ms catch-up and reject large jumps.
9–10. Run one browser at a time. Compare equal camera views with the policy off and on, inspect the captures and log long frames on both device profiles. Software timings only.

### 2026-12-29 16:08 UTC · [starting revision 23ee2c3](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/23ee2c3)

Ported 74 to cab60b1. Build and syntax pass. Homeward baseline starting in Chromium. Next run tests/by-size.cjs and the cloth tests, then profile both missions. No device results yet.
