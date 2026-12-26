# Lisuna's hair length (HAIRLEN16): what to build

Read first: CLAUDE.md, docs/HAIR-AND-LOSS.md (the rule, with the author's own words marked [J]), docs/LISUNA.md, docs/LISUNA-DAYS.md, docs/plans/LISUNA-OPEN-DAYS.md,
docs/plans/ISLAND-PEOPLE.md, docs/HAIR... and docs/research/HAIR-LOOK.md. Findings of four earlier readers, with file and line of every hook: ../doc/lis0.txt (history),
lis1.txt (where deaths, missing people, hair, styles, saves live; a step plan), lis2.txt (who lost whom), lis3.txt (the asking, consequences, lines). They were read on 881a678: check a line before you rely on it.

## Decided by the author. Do not change
- Styles are free at any time, always at the length she has. Cutting is possible only for one of her people who died or went missing.
- A person in the village asks her whether she will cut it. Yes or no changes what happens.
- Not cutting is disrespect. Many cut, or keep it long for a Pale one who is still theirs. It can also mean "they weren't my family".
- Missing counts. She cut it from her feet to its present length when Aulinai went missing. Never for the twins (she never knew them). Never offer or hint at her father.
- If Lisuna goes missing, Ralena cuts her braid. Others' short hair shows what they lost.
- "You cut it." and the braid on Aulinai's arm are already in (055zzz6, 055zzzc, 055zzz7d).

## Length
- One number: cm at the day it was true. Present = cm + 0.4 a game day, worked out when asked, never ticked. Start 58 cm, counted from the landing (her first three days run on act time). Cap 165.
- Mateo's hair grows by the same idea in a module that is not on main yet (`$S/cx/w/source/main/055zzz7o-hair-grows.js`, HAIRGROW16). Read it, keep names and shape alike so that the two can share later.
- Drawing: take `shorten(V,at,n,e,f,least)`, `STRAND16.set(name,f)` and `drop(name,f)` from `$S/cx/w/source/main/055zzz6za-strand-hair.js`, and the pass-through of `f` in `$S/cx/w/source/main/055zzz7e-hair-set.js`. Only those parts, nothing about beards.
  Her own hair and every style is then drawn at `f = her cm / the cm that style's file was grown with`, never more than 1. Long braids (slick-braid, two-braids, pinned-braid) come out shorter: that is right. A style that cannot be worn at the
  length she has is not offered (a wound knot or pinned braid needs about 30 cm, a braid 25, tied back 20). After a cut she wears HER OWN hair at that length (heavy waves, `shorten` on her own file): the files short-curls and close-curls are tight ringlets, not her hair, and are not used
  for it; `cropped` may stand in below about 1.5 cm if it looks right. Look at 1.5, 8, 22 and 35 cm in pictures from the front, the side and the back before you settle the numbers: no bald patch, no lock floating, no ring that stands up. Shorter hair stands a little wider and lifts a little: only if it is cheap.
- Old saves: no field means 58 cm. A save wearing cropped, close-curls or short-curls loads with that style and its own length.

## A loss
- Counts: an islander (native63, orig., hidden.), a neighbour or kin, or Hesa or Tavi, or Aulinai, who died, went missing, was sold away or turned Pale, AND Lisuna knows it (she saw it, found the body, was shown it, or was told by someone who saw).
  Never a settler or a raider. Never a rumour. One person is one loss and allows one cut. If someone missing is later found dead, the question opens once more if she said no the first time.
- Take it from the systems that exist (see lis1): `deathAftermath:after` (order 116), a wrap of `absentDeath71`, event71 'turning', `CAMP70.lost72`, `CAMP70.medical71.missing`, `CAMP70.twoSteps16`, `story.strand`. No parallel system. If she killed the person herself: no question; whoever knows says so.
- Aulinai: only if the player found her at the first strand (`story.strand`). Ralena asks on the third morning, after "Then she isn't missing. I will move her name." (055zzzc). If she was not found, nothing at all happens and nothing hints.
- While Mateo is played, the question waits for Lisuna's next day (055zzzzo). Two or more losses at once: one question at a time, the closest first, the next another day.

## The question
- Who asks: the closest living relative of the lost one who is on the island and not a child; else Willa; else Kellan; else Soren; Tobin for Hesa and Tavi; Ralena for Aulinai. Not at once: the evening or the morning after she knew, when she is in the village, home, or walks up to them.
  They come with a blade wrapped in hide, in few words. It uses the talk pages the game has; everything works on the virtual Xbox pad.
- Three answers: yes; no; "Not yet." (asked once more before the burial or three days later; silence after that is read as no, kindly by some, badly by others).
- YES: she chooses how far (only lengths shorter than now, two or three named ones: to the shoulder, to the jaw, all of it), who holds the hair (the asker, or she does it alone), then the cut.
- THE CUT is a short scene with the cinematic camera: her hands, the hair pulled tight, the stone blade. Left stick slides the hand up or down (that is the length), hold RT to saw in strokes with a dry sound, B stops before the first stroke, holding Y skips. No blood, no shock. It ends on the hair in her lap
  and one line. Then where it goes: into the grave (buried in the churchyard), with the body, into the sea or left where the missing one was last seen. That stays there as an event the island remembers.
- NO: she says why, or says nothing. "They're still mine." or "They weren't my family." The first is respected by those who keep a place for a Pale one (Amara, Willa, Ralena, Oren) and worries those who guard the treeline: someone wonders whether she is feeding them. The second is an insult: the family goes cold.
  She can change her mind until the burial, by asking for the blade herself.
- What changes: use the warmth, trust and respect that exist (docs/plans/ISLAND-PEOPLE.md), the memory (`event71`, `remember68`), how people greet her for days, help at work, a place at the fire, a gift. No mission fails and no road closes. No reward for short hair: only what people do. Lines change with who, which answer, and how long ago.
- Cutting less than others expect, or all of it, is noticed too.
- Menu: her pause menu "A moment to myself" (055zzzp menu()) gets one row, "My hair": style, how long it is in plain words, and, only while there is an open loss, the blade. Without a loss there is no blade and one quiet line why.

## How they talk
Short plain lines, 1400s, no modern words, nothing explained that a neighbour would know. She thinks in first person in the script's own voice; read her pages in 055zzzc before writing any. Good ones to keep: "Not by the food." / "It's not sharp enough." "It never is." / "My neck's cold." /
"I reach back to tie it. There's nothing to tie." / Willa: "Shorter. Did you see it, or were you told?" / Mateo: "You cut your hair. It suits you." "Somebody died." No line may give away what the player has not found. Keilan phrases only if `tools/keilan/check.cjs` passes them; every new word would need the author, so prefer English.

## Everyone else (small, in this build)
- The Keilan crowd gets a `styles` list in 055k:45: long, braided, tied back; short only for someone with a recorded loss, or an old one.
- A relative who knows (know:learn, saw or traces, kin) gets short hair once, set while out of sight (`dna.hair.style`, `dna._v++`), one person a frame at most; growing back over weeks. Keep the old style in the module's save.
- Named people who lost someone already (Dara, Toma, Tobin) get one line each about whom they cut it for, said when she comes to them with short hair or after a loss. Amara, Willa and Oren one about why they did not. Ivo, Lina and Bram: write nothing, the author has not said whom they lost.
- Ralena may be asked about her long braid, and the only answer anyone has is what Lisuna has always been told: he left. No line, look or silence about it may suggest more.
- NOT in this build: Ralena cutting her braid when Lisuna is gone for days, new hair files, foot-length hair, the close-up on "You cut it.". Leave them listed as not built.

## Rules of the house
- One new module `source/main/055zzz7f-hair-length.js`, HAIRLEN16, owner `claudeB`, a header that says what, why and which research; row in INDEX.md; optional save field `hairlen16` ({v,cm,day,losses,cuts,others}, extSave order 99544). During her days the working copy lives in her story (`ctx.story.hair16`) so that a retried
  checkpoint rolls it back. Wrap or hook; touch old modules only where there is no hook, as little as possible.
- Nothing new per frame (no objects, arrays or strings in loops). Phone: no extra textures beyond the one hair file worn.
- Use "they" for the author everywhere. No AI model names anywhere. Never write that anything was "the author's own body or life".
- Docs: docs/HAIR-AND-LOSS.md (move what is built out of "Planned"), docs/HANDOFF-LIVE.md section, INDEX row; tag [S]/[G]/[J]. Brief pages will be added afterwards by the lead.
- Test: `tests/hair-length.cjs` on the virtual controller (tests/xbox-pad.cjs; copy how tests/lisuna-days.cjs and who-wakes reach her days): no loss, no blade; a settler's death opens nothing; a neighbour's does once she knows; yes, no, not yet; the cut on the sticks and triggers; length grows with days; styles keep the length;
  Aulinai unfound: no question and no hint in any text; found: Ralena asks; a retry of the checkpoint undoes the cut; old saves load; a crowd relative changes once; no page errors. Pictures in qa/hair-length, and LOOK at them with the Read tool.

## Practical
- Your copy: `$S/wL` (a detached worktree; work only there, never in /home/user/Esmaru- or another worktree; no git add, commit, stash, checkout or push). It already holds two changes that are not on main yet
  ("You cut it." with the braid, and Aulinai's new dress): leave those as they are. List every file you change in your report.
- `. $S/a/env.sh` sets the tools (it changes the folder: cd back). Build `python3 build.py`, then `node --check game/hollow-hearth.js`.
- The machine has 4 cores shared with other helpers. One browser at a time, never two; `nice -n 10`. A script that measures something should finish in about a minute; split long tests into parts that can be run by name (as tests/lisuna-cinema-play.cjs does with PART=).
- Stop only programs you started, by their id.
- In tests the game is first person; `S.camera63='third'` shows her. Her days: see tests/lisuna-days.cjs, tests/open-days.cjs, tests/who-wakes.cjs.

## Correction from Jessie, 25 Dec, late evening (wins over anything above)
"She cut her hair in the woods and alunai found it". The braid was NOT left at Aulinai's door (that was a guess). Lisuna cut her hair in the woods;
Aulinai found the braid there. [G] The day Aulinai went missing, alone, left where it fell. On the way to `main` in 055zzzc `braid()`, docs/HAIR-AND-LOSS.md,
docs/LISUNA.md, the voice script, the Language brief and the Game Bible. No line, note or test may say "door" about the braid. When this tree is carried onto
the newest main, main's wording of those places wins.


## NEW ON MAIN, 26 Dec 00:10 (written by the lead; read this before you call your piece done)
`origin/main` is now `bf254c2` (another of Jessie's sessions). Do NOT move your tree to it: the lead does that when you end. What changed, so nothing you write goes against it:
- Shared files changed there: 055zzz7a, 7b, 7c, 7d, 055zzza-aulinai, 055zzzk-birthday, 055zzz7-lisuna-body, 031, 014, 023, INDEX.md, docs/HANDOFF-LIVE.md. Keep your own changes in them small and in one place, and list each one in your report (file, line, why), so they can be carried over.
- Light: TLIGHT16 (055zzzzzy) now sets shade, fire shadows and the eye for the whole game. Your pictures will come out a little different there.
- **Himal is the Keilan burial ground** (docs/BURIAL.md on main; HIMAL16, 055zzzzzz): on high ground above the sea, outside the village. The Keilan carry their own dead there. A churchyard is only for settlers, or if the Keilan convert. Never write "churchyard", "cemetery" or "headstone" in a Keilan line or cue about their own dead.
- **Jessie, 25 Dec:** "I don't think dead people can turn into pale ones, like you have to die with the infection"; "Saying their name also isn't like some magic "I'm me again" it kind of reminds them of their humanity but they are still pale". So nobody brings a Pale One back by a name, by hair or by a braid.
- Open rings of stone at Himal stand for family who still walk in the caves (story made there, no yes from Jessie yet). Keeping hair long for someone who turned Pale is the same thought; do not lean on the rings in a line.

**From the lead, 26 Dec 01:50, for the readers and the mender:** `main` = 8fb2f6d holds Lisuna's new body and clothes she can take off (055zzzzzzf-her-clothes.js, docs/LISUNA-BODY.md), made in another session. Her hair length has to lie right on that body and those clothes (bare shoulders, both tops, the short skirt). If your tree does not hold it, `git fetch` and merge `origin/main` first, rebuild, and look again.
- main = 71f7c14 (26 Dec, 02:17): Mateo's growing hair (HAIRGROW16, HAIRCUT16) is live. HAIRCUT16 already asks whom somebody cut their hair for; keep one wording of the custom.

**LEAD, 06:10, 26 Dec: `main` moved to `f9081ef`** (first-person sleeve; it is live). What touches you: `tools/wear/pack.py` has `cuffs()` (a set may name `CUFF`), the dyes in `tools/wear/sets/mateo-day.py` and `game/characters/wear/mateo-day.json` are new (keep them when the set is packed again), `055zzz7k-wear.js` `some()` leaves out a group another covers when only the arms are drawn, `055t-hands.js` has the own-sleeve hooks and drops a fist's kept elbow, new module `055zzz7t-own-sleeve.js`, new test `tests/own-sleeve.cjs`, `tests/hands.cjs` PART=pad starts through `wild-arrivals.cjs`. Merge `origin/main` into your tree before the final hand-over; build again; take main's QA pictures on a conflict.
