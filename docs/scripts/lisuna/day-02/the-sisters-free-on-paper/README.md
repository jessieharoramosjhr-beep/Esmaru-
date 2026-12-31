# The Sisters: Free on Paper

[Word document with storyboard](Esmaru_The_Sisters_Free_on_Paper_Playable_Scene_and_Codex_Brief.docx) · [Dialogue sheet](dialogue.md) · [The original scene](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters)

**Task 98 · 1.14.94 · 31 December 2026.** Jessie requested this version. See [test status and handoff](../../../../THE-SISTERS.md). The answer when the first oar brings Mateo into view selects the route. Paying the notary selects this script. A held or missing answer keeps the original. The version stays with the encounter.

## Replace a recording

All 65 takes are in the game. Use the following steps only for a retake.

[Download the ElevenLabs recording sheet](Free-on-Paper.html) using GitHub’s Download raw file button. Open the HTML in a browser with JavaScript enabled. It contains no recordings. The local page does not upload to a server.

1. Use Eleven v4 with each character’s existing voice. Record Lisuna (15), Hesa (17), Tavi (16) and Gil (17) separately. The 65 cues include mutually exclusive paths. Use a Spain Spanish voice for Gil. Keep Lisuna’s own voice when she tries “¿Libres?”.
2. Tap the cream box, **Copy this line** or any list **Copy** button. Paste directly into Text to Speech. Every copy includes the acting tags and slash-delimited IPA. The English, cue and original spelling stay on the card. Listen for the word stress before accepting a take. See [ElevenLabs best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices) and [audio tags](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4).
3. Tap the filename, save the take as a mono MP3 with that stem, and use Add recording. Choose recordings or drag a batch to match by stem. Assign unrecognized files from the menu. Listen to check each take. Replacing a file updates that cue. Download recordings before leaving, then attach the ZIP to the chat. A partial batch works too.
4. For integration, read the JSON in the page’s data element. Match by speaker and cue, e.g. lisuna_paper_s04_19 → S04.19. Check extensions, sound, missing or duplicate IDs and duration before importing. Keep the held script separate. In 055zzzn-wood-performance.js play the take at its speaker, except S10.60 (inner voice). In 055zzzm-sisters-wood.js use take lengths, preserve the three seconds after S04.21 and fade on interruption. Test reached, skipped, missing audio and retry, then rebuild the offline manifest. All 65 takes arrived on 30 December 2026 and are in `game/audio/voice/` under lisuna, hesa, tavi and gil. All 65 play by cue on the freed route. Timing and browser checks are tracked in the handoff.

## Language and staging

Fifteen Keilan cues use [checked words and literal sentence readings](keilan-check.txt). Run `node tools/keilan/check.cjs --no-learn --file docs/scripts/lisuna/day-02/the-sisters-free-on-paper/keilan-check.txt`. The 25 sentences have 79 word occurrences. The checker tests grammar against close readings, not exact literary equivalence. For S07.42 the whispered childhood word is **Mana** (No). The 50 Spanish cues follow the project’s [Castilian sound guide](castilian-sounds.md). The accent is a performance choice, not a reconstruction of 1495 pronunciation.

[Studio rehearsal](offer.scene.json) contains the camera and timing of S06. Import in Scene Builder for blocking. The playable version adapts this to the party and terrain on the current island. Choose Hesa and Tavi by name to use their own models, even before they land. The six lines from S06.23 through S06.28 use the game’s MP3 files and English captions. Open the rehearsal in the game’s Studio so it can resolve the audio paths. To replace a recording, attach it to its matching line, check the speaker and play through once. Keep the cue number in the filename.

| Beat | What the player can do |
|---|---|
| S01–02 | Hear the voices near the dragon tree, walk past or approach. |
| S03–04 | Speak and listen. Hesa says they are free. Lisuna tells her to come home, and nobody can answer. |
| S05–06 | Hold out a hand once, or let the warning pass. Hesa walks two steps and stops for Tavi. |
| S07–09 | Hide, leave, or remain in sight. Hesa answers Gil back and it changes nothing: “Don Álvaro already knows.” |
| S10–11 | Follow them to a camp with no rope and no guard. |
| S12–13 | Confront the crew and fail, or distract them. |

## Decided by Jessie, 22 December

- The man Hesa is being forced to marry is **Gil**. Why her (Jessie, 25 December): she “is autistic and is taken advantage of and chosen for marriage because of how she looks.” The wedding itself: [What She Said](../../../mateo/ash-vale/what-she-said/README.md).
- **Mateo knows and says nothing**, because Gil “is also keeping some secrets for him.” The game already has the secret: Gil alone knows Don Álvaro is Mateo Arnal, and the name would hang him. The scene shows that he knew, not why.
- “When they bought those women, Mateo did want to help them, but Gil had other intentions.” **They both paid.** Gil bought Hesa, meaning to marry her. Mateo planned no marriage; he bought Tavi because they were sisters. Gil: “The letters, yes. You, I bought. He bought your sister.”
- **Only when the player frees them at the title.** Mateo’s good intentions do not apply to “Yes. They are mine.”
- **Mateo’s own story builds toward the choice** to help Hesa, at real cost to him, or leave the sisters alone, which is in his best interest. See `docs/MATEO.md`, section 2.
- **Helping them in any way damages Mateo with Gil,** who will be the one who helps him advance the most.
- **Freeing them later** from a “Yes” start stays possible, at a cost.

## Open, for Jessie

1. Both paid for from the stolen gold, Hesa out of Gil’s half, on one bill in Don Álvaro’s name. Suggested, so that Gil can pay and Hesa can not know.
2. Whether Gil gives up the name at once if Mateo helps, or holds it over him.
3. Whether helping always saves Hesa on Mateo’s freed route.
4. How this sits beside the built route where Mateo himself marries one of the sisters.
5. Whether Fray Tomás knows Hesa has not agreed. *Proposed on 25 December in What She Said: he knows, and he writes it down anyway.*
6. A native listening pass for the recorded Castilian. The file and timing checks cannot judge the accent.
