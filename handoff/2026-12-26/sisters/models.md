Fri Dec 25 23:03:47 UTC 2026
- copied cast files and styles into the tree
- (lead, 23:08) shape() with natural hips added at the end of cast/hesa.py and cast/tavi.py: run person.py again for both before painting for good; see HIPS-for-the-models.md
- `$S/sis/person.sh <slug> [shape hair skin body pack]` builds one of them into the tree (own work folder $S/sis/m). Both built and in the game (OWN lists, slug strips "two1125-").
- tests/sisters-look.cjs written: ROWS=1..8, sheets in qa/sisters-look. First look: faces good. To fix: arms 30-44 degrees off (armRoom16 not set for them), Tavi's hair ropey and angular, skin shine on Hesa, whites of the eyes too bright, upper lids sit too high (stare), Tavi's brow tail kinks.
- hips: takes shape() from HIPS-for-the-models.md into both cast files (same point count).
- (23:55) both rebuilt with the hips shape(); arms hang now: PEOPLE16 measures the room on their own skin (HANG in 055zzz7b: 10.2 deg Hesa, 7.9 Tavi, 1.2 cm left for sleeve and gown); eyes, brows, lips, neck skin and Tavi's waves reworked; her hair hangs 8 mm off her own skin (HAIR gown=.008), so it goes through the OLD gown until the new one is on.
- next: rows 5-8 of tests/sisters-look.cjs, then the scene in play (sisters-wood), people-look as regression, sheets at the end.
- (lead, 23:45, from your pictures) Good faces. Please mend: Hesa's blink leaves a bright slit (6-faces, "a blink"); a small red-orange dot sits in the left corner of both mouths in every picture (3-close "mouth and chin", 6-faces); both look stern at rest, a little softness round the mouth and eyes (Hesa thoughtful, not cold: docs/research/two-sisters.md); Tavi's strands in front end in flat, blocky tips (5-together, 3-close "nape").
- (lead, 23:50) Jessie wants the two to SWITCH FACES, skin and hair; bodies and clothes stay with each name. The JOINER does it, once, at the start of the join: see the top of BRIEF.md. Go on under the names as they are now; do not switch anything yourself.


## NEW ON MAIN, 26 Dec 00:10 (written by the lead; read this before you call your piece done)
`origin/main` is now `bf254c2` (another of Jessie's sessions). Do NOT move your tree to it: the lead does that when you end. What changed, so nothing you write goes against it:
- Shared files changed there: 055zzz7a, 7b, 7c, 7d, 055zzza-aulinai, 055zzzk-birthday, 055zzz7-lisuna-body, 031, 014, 023, INDEX.md, docs/HANDOFF-LIVE.md. Keep your own changes in them small and in one place, and list each one in your report (file, line, why), so they can be carried over.
- Light: TLIGHT16 (055zzzzzy) now sets shade, fire shadows and the eye for the whole game. Your pictures will come out a little different there.
- **Himal is the Keilan burial ground** (docs/BURIAL.md on main; HIMAL16, 055zzzzzz): on high ground above the sea, outside the village. The Keilan carry their own dead there. A churchyard is only for settlers, or if the Keilan convert. Never write "churchyard", "cemetery" or "headstone" in a Keilan line or cue about their own dead.
- **Jessie, 25 Dec:** "I don't think dead people can turn into pale ones, like you have to die with the infection"; "Saying their name also isn't like some magic "I'm me again" it kind of reminds them of their humanity but they are still pale". So nobody brings a Pale One back by a name, by hair or by a braid.
- Open rings of stone at Himal stand for family who still walk in the caves (story made there, no yes from Jessie yet). Keeping hair long for someone who turned Pale is the same thought; do not lean on the rings in a line.

## DONE, 26 Dec 01:25 (models helper). For the JOINER:
- Both are in the game, in their new gowns, all 8 rows of tests/sisters-look.cjs pass, sheets in qa/sisters-look. The tree is built.
- THE SWITCH: `cd $S/wSis; $B -B $S/sis/switch.py` does it once (tried on a copy, both files import): cast/hesa.py and tavi.py exchange everything but doc string and shape(); 055k KIN16 (colours of the far body) and the test's rows go along. Then `$S/sis/person.sh hesa`, then `$S/sis/person.sh tavi` (all five steps, about 100 s each), build.py. By hand: the two doc strings.
  HAIR gown=.013 goes with the waves, but the hair is really laid on the finished gown (groom.worn_off reads game/characters/wear/<slug>-day.bin): cut the gowns FIRST, then the hair, and again (`person.sh hesa hair pack`, 15 s) after any new cut.
  Look at Hesa's front locks with her head turned, over the apron and both shoulders ($S/sis/shots5.json with shot.cjs, subject 0, uid 91500).
  docs/research/HAIR-LOOK.md already says it the new way round (low bun Tavi, waves Hesa).
- Shared files I touched, to carry over to the new main: 055zzz7b-people.js (OWN; HANG, LIMB, hang(); e.room in get(); the drawHumanMesh:before hook people16arms after api.drop), 055zzz6zb-people-hair.js (OWN; slug() drops "two1125-"), 055k-peoples-looks.js (KIN16, castLook, keep), INDEX.md (three rows).
- Tools: person.py lids() with new lids.py (shut lids over the eyeball), skin.py `even`, groom.py `gown` and shoulders(), hair/people.py passes `gown`. All off for everybody else until they are made again (lids runs for everyone made from now on).
- One frame in the wood scene showed Tavi's gown nearly black, just after it loaded: the fabric pictures were not there yet. For the gown maker or joiner: WEAR16 should wait for them.
- tests/sisters-wood-play.cjs stops at the last step (NAMES after the defeat) in this tree's own HEAD build too: not from this work.
- Late fixes, 26 Dec 01:00: person.py throat() (the head's lower edge stays still when the jaw moves: a broken line opened across the throat in speech); pack.py mouth_dark() with tools/leads/export.py reading `x_tongue_lit` (a mouth is dark inside). Both work for everyone made from now on; people made before keep the crack and the pink mouth until `shape`+`pack` run for them.
- The gowns were cut again at 01:02 (hesa) and 01:09 (tavi). Tavi's hair is laid on the 01:09 cut. Any later cut: person.sh tavi hair pack.
- Seen on Hesa's 01:02 gown, for the gown maker: the apron is bunched along a crooked seam on her right side with blue showing through, a very thick bow at the neck, a small tear at the waist by the lacing.
