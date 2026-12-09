# Two Voices · Hesa and Tavi

Seven original instrumental pieces for *Esmaru: Those Who Come Home*, revision 1.12.10.

The little tune belongs to the children Hesa and Tavi remember being. The score around it belongs to the adults who have survived fourteen years away. Its five notes—D, E, F, G and A—stay within a fifth. Breath carries Hesa's call; a soft struck wooden voice carries Tavi's answer. A low bowed line holds longer thoughts without enlarging the childhood tune into a heroic anthem.

In captivity, four exact lute attacks cross the tune's three beats. A C-sharp cadence closes the space where their own answer should have been. This is an imposed learned part, not an equal cultural exchange. At home its echo remains; on the road, the sisters put the lute into their own three-beat step. The instrument itself is not a villain. The difference is who can choose the accompaniment and the ending.

## The seven pieces

1. **Hesa · A Name in the Book** — patient call, measured intrusion, an empty answer, a longer reaching phrase, and a plain final D. A name spoken without being corrected.
2. **Tavi · The Note She Kept** — light wood, little repetitions, an enlarged middle phrase and an unfinished last E. The complete answer belongs to the shared scenes.
3. **Behind the Kitchen Door** — the sparsest performance. No answering sister voice or comforting bowed layer. The learned cadence occupies each fourth bar; it is left unresolved by their own tune at the end.
4. **The Other Half** — alternating voices become distant, then reach across longer phrases. Their joined return is fuller; the ending is small and shared.
5. **Two Bowls, Two Voices** — open fifths and low bowed support widen the arrival. The childhood melody returns after the middle's silence; both voices finally settle on D.
6. **A Table of Their Own** — a closer, quieter room; fewer plucked supports and whole bars left for listening. A brief C-sharp memory at bar 16 is allowed to pass.
7. **The Tune We Choose** — a lighter walking tempo. After looking back, the lute moves on three chosen beats; the last phrase slows into a quiet shared ending.

Each piece has six eight-bar chapters: opening, development, a reduced middle, a longer reaching variation, return and coda. Small phrase-end breathing and a final slowing are performed into the audio editions. The procedural game fallback uses the same notes and articulations on a steady bar clock.

## Historical scope

Esmaru begins in 1449. Keilan is the game's invented culture, informed by its Canary setting. No surviving indigenous Canary nursery melody is claimed here. The meter, modal palette and five-note cell continue the game's existing fictional Keilan music.

- Jonathan Santa Maria Bouquet, [“The Lute,” The Metropolitan Museum of Art](https://www.metmuseum.org/essays/the-lute). Medieval four- and five-course lute evidence supports the general plucked color. It does not authenticate this synthesized instrument, accompaniment or the sisters' fictional music education.
- Rebecca Arkenberg, [“Music in the Renaissance,” The Metropolitan Museum of Art](https://www.metmuseum.org/essays/music-in-the-renaissance). Useful for the broad fifteenth-century context of interweaving melodic lines. Much of the essay concerns later periods: its sixteenth-century consorts, viol development, printing and madrigals are not evidence for the sisters' household in 1449.
- [Captivity and survival research](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/research/captivity-and-survival.md) in the repository gives the story's evidence and chronology. Later Cape Coast Castle accounts and modern trauma research are comparative sources; they do not establish a fifteenth-century itinerary or a universal emotional response.

The four-against-three conflict and raised leading tone are modern narrative choices. They are not documented methods of Castilian musical coercion. The bowed color is a modeled chamber voice, not an authenticated period vielle recording. “Cinematic” describes the modern dramatic shaping, room and mix; no claim of a historically reconstructed soundtrack is made.

## Production and credits

Original composition, arrangement, synthesis and production developed for Esmaru with Codex, following Jessie's direction: a childish Keilan melody with forced Castilian influences, emotional and cinematic.

All sounds are modeled locally: breath harmonics and filtered air, struck wood, the game's plucked-string model, and a soft harmonic bowed voice. No external music, child recordings, survivor interviews, sacred performances or sample-library recordings are used. There are no new third-party recording licences.

Performances are rendered from the readable score at 44.1 kHz stereo, with delayed vibrato, soft attacks, individual phrase envelopes and a short modeled chamber. Two-pass loudness mastering preserves the internal dynamics: approximately −20 LUFS for the main pieces and −22 LUFS for captivity and the hearth. The shipping editions are AAC-LC, 128 kb/s, 32 kHz stereo, with fast-start headers. Each ends with a decay into silence; repeating a dialogue cue restarts the piece after that breathing space, not at a sample-continuous loop splice.

The game downloads and caches only the chosen audio file. On phones the existing player decodes one current track to 24 kHz mono. Music settings, dialogue ducking, hiding, danger priority and procedural fallback remain in the game mix.

Readable sources: `source/soundtrack/hearth-sisters.js`, `hearth-sisters-voices.js`. Rebuild with `node tools/music/render-sisters.cjs`, then `python build.py` with esbuild available. The generated `manifest.json` records exact durations, file hashes, render peaks and measured final loudness. Lossless intermediate WAVs are review files outside the shipped game.
