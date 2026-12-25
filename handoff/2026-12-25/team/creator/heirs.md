# READ THIS FIRST: Jessie's newest words on the creator (25 Dec 2026, about 00:40 UTC). They win over anything older, the prompt included.

"Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"

What that means for the design:
1. **No whole person, ever.** Nothing in the creator loads, offers or lands on one existing character's complete face or model. No "start from Toma", no presets named after people. That holds for the first face shown, for "random", for an heir made by the game, and for anyone the creator makes.
2. **The start is a random mix of features** taken from several of our models (eyes from one, nose from another, mouth, jaw...). A rule in code keeps too many features of one person from landing together (decide the number, test it over many seeds), and the mix must still read as one real, believable person: neighbours blended, one skin, sides matching.
3. **Pick by feature, with photos.** Each feature (at least eyes, nose, mouth, jaw; also brows, ears, cheeks, forehead/head shape, chin, hair) has a row of photo tiles: real close-up renders of that feature from our existing models, cropped to the feature so nobody's whole face shows. No names of the people on the tiles.
4. **Every picked feature can then be adjusted**: pushed, pulled, stretched, sized, moved, like The Sims 4.
5. If a player deliberately picks every feature from the same person: say how the design handles it (default: allowed one feature at a time, but the creator keeps the result from being that whole person, for example by nudging head shape and proportions; put it to Jessie only if it cannot be settled).
Still standing: hairstyles of everyone reusable, different skin tones, photoreal, level up tremendously, pad + touch + mouse.

---

# The heirs' time: what a character creator has to fit into

Read-only map made 25 Dec 2026 on branch `claude/quirky-shannon-679xsr`. Nothing was built, run or played for it.
Marks: **[S]** quoted from code or a brief. **[R]** worked out by reading the code, NOT seen in play: check it first. **[P]** my proposal. **[Q]** ask Jessie.
Code paths are `/home/user/Esmaru-/source/main/<file>`; `034:1814` means the file starting `034-`, line 1814. Brief quotes give the paragraph number in
`docs/briefs/Esmaru-v1.10-Game-Bible.docx` as "Bible [n]".

Jessie, 25 Dec 2026: "Create a create a character for the heirs time that allows for the player to reuse the hair styles, and facial features of all models in
the game, interchangeably. Also different skin tones and yea basically level what have up tremendously" and "And then still be able to adjust the features and
stretch them out to their liking like in the sims 4".

---------------------------------------------------------------------------------------------------------------------

## 0. The five things to know first

1. **The founder's own child never gets the full editor today.** Every "Play as <child>" road and both title "Heir's Time" roads end with no editor at all; the
   heir can only use the mirror at home (hair, outfit, walk). The full editor opens only for "a new person", "A Life on the Island", a plain new world, and
   Creative. This is the gap Jessie's request fills.
2. **[R] The heir is very probably drawn as Mateo.** `switchTo` never clears the founder's marks, and a watcher then stamps the heir's DNA as the founder within
   a second (section 5). If so, no face made in a creator would show on a child heir. Check and fix this before anything else.
3. **The heir's face today is a blend of both parents** (`LIN119`, 043:736-897), only over the DNA fields it knows. New creator fields must be added there, or the
   heir's own children will not look like the heir.
4. **Looks and story are separate, and must stay so.** Blood, law group, name, faith and tongue live in `idn118`, `line118`, `P118.heirOrigin`, the city record
   and names, never in the face. The one bridge is **skin colour**, which the heir's time reads on purpose (section 4.4).
5. **Sex is kept in four places** (`dna.frame`, `dna.sex`, `FAM.sex`, `e.v.sex`). The editor changes only `frame`. Lines, names, hands and pregnancy each read a
   different one (section 4.2).

---------------------------------------------------------------------------------------------------------------------

## 1. Every way to become an heir, and whether an editor opens

| # | Road | Where | Who you become | Age | Editor today |
|---|---|---|---|---|---|
| A | First Light, the founder dies with a child living | `death63` wrap 041:1188-1195, `hr3Heir1` 041:1176-1187 | a living child, "Play as X · N years later, at 18" | 18 | **none** |
| B | Dark Path, the founder dies with a child living | `heirDeath1187` 036:459-470, `earlyHeir1187` 036:476-486 | same | 18 (`skip1187` 036:504) | **none** |
| C | Same panel, "A new person takes up the story" | row 036:463, `earlyNew1187` 036:487-493 | `randomDNA`, name `pick(NAMES)` | 24 | **full**, `openCAS(holderPlayer(),{intro:true})` 036:491 |
| D | The story's ending (vale is a city of 500), kin chosen | `openSuccession112` 029:307, `completeHandover112` 029:320-343 | a relative of 16 or more (`kin112` 029:284) or, on the Dark Path, any child | own age | **none** |
| E | Same, "A new person: ..." (four origins) | 029:312, `p118HeirOrigin` 034:1814-1826 | settler / Keilan / of the boats / Afro-Keilan | 24 | **full**, 029:335, 400 ms later |
| F | Title: The Heir's Time, after the Dark Path | button `newHeir1193` 041:1248-1251, questions 041:1237-1240, `hr3StagedStart` 041:1252-1277 | staged child, then road B | 18 | **none** |
| G | Title: The Heir's Time, after First Light | 055e:14-28 (questions), 055e:50-79 (start, then a save and reload), then road A | staged child | 18 | **none** |
| H | Title: A Life on the Island (heir's time, you are not the heir) | `cu3Creator` 042:983, `cu3Begin` 042:1009, `cu3Spawn` 042:1025-1052 | a person of any people; the heir of Lerma is played by the game | 18/22/30/40/55 | text panel, then **full** `openCAS(holderPlayer(),{})` 042:1052 |
| I | Family menu, "Play as" while the founder lives | `confirmSwitch` 005:445, `switchTo` 005:448-456 | a child of ANY age; the old self stays as a villager | child's own | **none** |
| J | A Pale founder: "Let <child> take up the story, and stalk them" | 044:302, uses `hr3Heir1` | child at 18 | 18 | **none** |

"The heir's time" itself is a generation counter: `idn118Gen()` 034:357, true when 2 or more: `heir119()` 036:1362, `hr3Heir()` 041:1086, `mix118On()` 034:805,
`f118On()` 034:1895, `fb118Heir()` 034:518. `c118Heir()` 034:2057 is generation 3 or more ("the third generation on: harsher still"). `hr3Advance` 041:1136-1141
moves it when `FAM.gen` is ahead and `FAM.age` is 18 or more; a younger child starts it on their 18th birthday (041:1143).

### The order of events after "Play as X" (roads A, B, F, G)
1. `hr3Years(k)` 041:1165 (or `skip1187`): everyone ages, those over 90 are buried, up to 4 ships, child set to 18. Year = 32 days (`YEAR`).
2. `switchTo(k)`: before it, `LIN119` makes sure the child is drawn from the parents (043:894-895). `FAM.dna` becomes the child's DNA (006:901).
3. The old self is spawned as a villager and **removed from `ents`** as a "ghost" (041:1178, 036:479). So the founder's DNA is gone from the world after this.
4. `hr3Advance` runs `city:succession`, which starts the Crown's book, the mixed peoples, the succession film (the film's 'Heir' is `playerDNA()`, 043:275-279).
5. Panel "N years later" with button `hr3YearsOk` "Go on" (041:1184). `HR3.hold` is true until it is closed; other panels wait in `HR3.queue`.
   **The Dark Path (B, F) is different:** a full-screen card `#years1187` fades by itself after 9 s (036:528-534, no button); `founderGone1187` moves the generation (036:474);
   `HH.run('darkPath:heir', …)` 036:483; about 3 s later the panel "What the years made", button `hr3madeOk` (041:1307-1309); only after that is closed does 043:255-262 send
   `city:succession` and the film play. That step waits while `inMenu` is true, so a creator opened there holds the film back by itself (`openCAS` sets `inMenu` and `paused`, 007:15).
6. **1500 ms after the switch the game writes a checkpoint and saves** (041:1185, 036:484). A creator that closes later must save again itself: `casClose` does not save.
7. Family house, mother at the door, childhood Keilan (`settleHeir` 055s:91-104, First Light only). Cover card "Eighteen years on" (055s:38) hides when `hr3YearsOk` appears.
8. 2.5 s later `phGrewUp` 044:736: everyone "has known you all your life", keyed by `playerDNA().uid`.

**[P] Where to open the creator for a child heir:** on "Go on": `hr3YearsOk` for roads A, G, J and `hr3madeOk` for B, F (a "made" panel with no lines never opens, 041:1309, so fall back on a timer), before the film and the morning panels; after `completeHandover112`'s
kin branch for D; after `switchTo` for I. Wait the way 042:1052 does: not while `inMenu`, `.chapter70` or `CINE84.on`. The film then shows the face the player made.
Do not hang it on the title button: `docs/plans/LATE-STORY-ROUTES.md` section 5 item 4 has "So you can no longer skip the heir time. Like before." open, so that button may go.

### Title questions, exact choices (what is already decided before a creator opens)
- Which story came before: First Light / The Dark Path (055e:26-28).
- Dark Path: Keilan `deal` / `stayed`; law `open` / `closed`; heir (041:1240):
  - `df` "His daughter, born to a settler wife" / `sf` "His son, ..." : "Teresa Lugo came on the second ship."
  - `dk` "His daughter, of two hearths" : "Her mother is Keilan, and married him by her own choice." / `sk` son likewise.
- First Light: terms `kept` / `worn`; tongue `both` / `castilian`; heir `df` `sf` `dk` `sk`: "The founder's daughter, of two hearths" : "Her other parent is Keilan, and chose the founder."
- So **sex and which hearths are answered here**. A creator should open on them, not ask again.
- Saved in `HR3.start`, `localStorage 'hr3start'`, `P118.hr3s` {past, terms, tongue, heir, settle, fever, fsex, mate, house, buried}.

---------------------------------------------------------------------------------------------------------------------

## 2. Who else opens the editor

`openCAS(holder,opts)` is 007:13; wrappers 010:1093 and 043:1162-1175. `opts.intro` = Name row and welcome toast; `opts.limited` = only hair, outfit, style tabs (010:947).

| Caller | Where | Options |
|---|---|---|
| A plain new world (free play), 1.5 s after start | 007:38-39 | `intro` |
| Mirror at home, "Mirror: change your look" | 007:40 (`homeActs`) | `limited` |
| Creative, any villager, "Edit in Create a Sim" | 007:41 (`SOC.cas`, `isCreative()` only) | full |
| New person after the ending | 029:335 | `intro` |
| New person after an early Dark Path death | 036:491 | `intro` |
| A Life on the Island | 042:1052 | full, no Name row (named in the text panel) |

- `holderPlayer()` 007:10 sets `FAM.dna`. `holderOf(e)` 007:11 sets `e.v.dna` and also `e.v.sex` from `frame`.
- Intro title per origin, 010:1002: "Create your Keilan heir", "Create your Afro-Keilan heir", "Create your person of the boats", "Create your settler".
- Creative body tab adds "Play as Álvaro, the founder" / "Your own body" (055ztb:39-42; tested in `tests/holding-house.cjs:96-102`).
- Creative possession: 046:566-576 (the only place that ever writes `FAM.sex`). Creative spawner builds DNA at 046:213-219. Creative "Clothes" panel is separate (`wrPanel` 047:916).
- Bible [1695]: the heir's time started from Creative "runs as the story does and turns into Creative at the handover", so the heir creator will also meet `isCreative()`.
- **What the present creator already has** (043:1099-1210): Quick tab, 5 peoples with 3 looks each (043:1104), 13 skins (1110), 8 bodies, face templates, random, photo scan
  (photos stay on the device), Fine-tune tabs head, brows, eyes, cheeks, nose, mouth, jaw, ears, skin, hair, body, templates, scan (1114). Pad: L3 fine-tune, LB/RB tabs,
  Back randomize, B twice cancels. Keys: arrows, `[ ]`, F, P, R, Ctrl+Z, Ctrl+Enter, Esc twice. Touch: tap rows, drag to turn.
- Its own rule, 043:1102-1103 [S]: "looks only, the creator never changes who your person is in the story (idn118, line118 and names stay as the heir origin set them)".

---------------------------------------------------------------------------------------------------------------------

## 3. Who an heir can be: parents, peoples, families

### 3.1 The founder's side
- Mateo Arnal, "Don Álvaro de Lerma", 23 at the landing, Castile (`game/story/cast.json:59`, `pc.founder`). Skin [.66,.50,.36], short dark hair (col 0), blue eyes (index 3),
  clean shaven. In play he is a supplied mesh drawn only for `dna.castId==='pc.founder'` (055zt:12); his face is not in the DNA numbers.
  `castDNA112('pc.founder','m',null)` gives his DNA at any time.
- Dies of the coast fever; the heir is 18. Bible [860]: Gil tells the heir the real name, "Mateo Arnal, not Álvaro de Lerma".
- After First Light the founder may be a woman or man of the player's own (055e:43, 055s:58 `fsex`), so do not hard-code "father".

### 3.2 The other parent
| Case | Who | Where |
|---|---|---|
| Settler-born, title start | Teresa Lugo, 26 (Dark Path); Teresa Lugo 26 or Tomás Lugo 28, opposite to the founder's sex (First Light) | 041:1263, 055e:68 |
| Of two hearths, title start | an unmarried living Keilan aged 18 to 40, picked by the game, **not named in the menu** | 041:1262, 055e:67 |
| Played from the start | whoever the founder partnered: settler, Keilan, mainland, crew, a visitor (`pregnancy64`) | 011:1465, 043:886-893 |
| Dark Path captive | a woman held in the house (`e.v.forced116`) or one who chose to stay (`stay1187` 036:398-410) | 030:1109, 036 |
| Pale parent | the child gets the person they were before they turned (`human()` 043:783-788) | 043 |

- **Lisuna as mother is not built and not decided.** `docs/plans/LATE-STORY-ROUTES.md` section 4 [S Jessie]: "The heir can be hers with Mateo, or with someone else."; "The heir
  reads her state: steady and proud if she kept her culture; miserable if forced; seemingly content if she chose."; "A willing convert's child is prejudiced, even worse than a Castilian".
  Section 5 item 3, open: "Is Lisuna the Keilan mother the heir's-time menu already offers?" Same in `docs/MATEO.md:135,169-174,238`, `docs/plans/LISUNA-UNRAVELING.md` section 8.
  Build for any two parents; do not write her in as the mother until Jessie says so.

### 3.3 Peoples in the heir's time (Bible [565]-[574])
Keilan, Castilian, Keistila ("of two hearths", friar: mestizo), Vaana Nasi (Keilan and mainland), Ladino, Meiskeila (three hearths, friar: pardo), Bigbaka, and the mainland
Ndasaro, Tálowe, Hirombe; English and French arrive later. Bible [574]: "They take a generation to grow, so none of them exist in the founder's game"; "On the heir's first day the
island has changed ... the Keistila wear the mixed dress, and Meiskeila can be born."

New person origins, 034:1813 [S]: `settler: 'a settler of Castile'`, `keilan: 'Keilan, of the Originals'`, `main: 'of the boats, African descent, free'`, `nasi: 'Afro-Keilan, raised in Vaana Nasi'`.
`p118HeirOrigin` then sets skin, hair (from `PEOPLES118[k].hair`), `idn118`, name and `P118.heirOrigin` and returns the law group: settlers, originals, ladino, originals.
Bible [1440]: "The choice sets their skin, hair, a name by their culture's rule, their identity and their Crown group, and the character creator names the origin."

"A Life on the Island" roles (`CU3_ROLES` 042:966-976) and ancestries with skin ranges `CU3_ANCESTRY` 042:977. Its promise [S 042:997]: "Next you choose your look in the appearance editor. Your
skin is set from your ancestry; you can change everything there."

### 3.4 How a child's looks come from the parents (`LIN119`, 043:736-897)
- Runs once per child; seeded from the world, the child and the parents, so it is repeatable. Result stamped `dna.lin119={v,k,src,x,tb,nh,cy}`, `dna.parents=[a,b]`.
- Each region (head, brows, eyes, cheeks, nose, mouth, jaw, ears, body, height) comes from one parent or a blend; same-people children sometimes take after one side (30%);
  parents of different peoples give a true blend (35 to 65%). About 12% of traits come from a grandparent (`TB`).
- Skin lands between the parents (42 to 58% for mixed). Eye and hair colour from one parent, dark slightly stronger. Curly hair and freckles run in families.
- Only these keys are read: `FACE_KEYS`, `BODY_KEYS`, `FACE_NEW`, `blush`, heritage `ethAf/ethAs/ethEu/skin/skinWarm` (`lookKeys` 043:769). `frame`, `fat`, `fit`, `beard` and hair style are not inherited.
- Earlier chain: `inheritDNA` 006:546 with wraps 010:682, 010:899, 010:1175, 055zzi:178, 055k:117 (marks `look1125='born'`).
- Mixed skin and coiled hair for babies: `l118Babies` 034:2072-2080. Bible [1281]: "Every mix also shows in the child, with skin blended from both parents and coiled hair passed on from a mainland parent more often than not."
- Bible [896]: children of the eighteen years are "of their parents' looks and in their parents' house". Siblings are already on the island, so an heir remade from nothing looks like a stranger among them.

---------------------------------------------------------------------------------------------------------------------

## 4. What the story fixes, and what the player may choose

### 4.1 Fixed, or already chosen before the creator
| Thing | Where it lives | Why the creator must not touch it |
|---|---|---|
| Person id | `dna.uid` | city record `pid112` = `'uid:'+uid` (029:45), family book, memories, `P118.knew1195`, voice. `casClose` puts it back (007:30); keep that |
| Blood | `dna.line118` {k,i,m}, `P118.heirOrigin` (034:2059-2066) | Crown category, rank, prices, courtship. If `line118` is lost and there is no origin, `l118Seed` makes the heir **fully Castilian** (034:2060) |
| Identity | `dna.idn118` {lean, born, people, tongue, own, meaning, ...} | Keistila / Keilan / mainland life, "Two Hearths" quest |
| Family | `dna.parents`, `dna.lin119`, `e.v.parents66` | family book reads to the grandparents (Bible [1432]) |
| Law group | city record group | set from origin, or by baptism, Mena or marriage in play (045:968-1000) |
| Faith | `fc3S().heir={pub:'catholic',own:'catholic'}` 042:1115 | hidden faith is its own play |
| Tongue | 046:12 `ks9HeirTongue`, childhood Keilan 055s:88-90 | |
| Name | staged heir: Castilian baptismal name + "de Lerma" (041:1267-1268) or the founder's surname (055e:71-72); new person by people's rule | "The heir's surname" is in Bible [894] and lines. First name may be renamed [P]; the Name row cuts at **16 characters** (043:1147), and "Constanza de Lerma" is 18 |
| Age | 18; custom 24; road D own age (16+); road I any age | |
| Under 25 | needs a curador (043:199-215, Bible [1013]) | |
| Dress | `dn.mix118` mixed dress 034:403, "dressed by the household that raises them" | clothes are the wardrobe's and the "Two Hearths" quest's (`fbq118Dress` 034:687) |

### 4.2 Sex: chosen in the menu, stored four ways
| Reader | Field | Default when missing |
|---|---|---|
| `cv5Me()` 043:81: Doña/Don, how every people judges the heir | `playerDNA().sex` | **'f'** |
| `cu5Female` 042:1347 (its comment: "every heir was greeted as doña") | `playerDNA().sex !== 'm'` | female |
| 031:1275 (film lines), 027:296, 026:846 | `playerDNA().sex` | not 'f' (026 falls back to `frame`) |
| who is mother and who is father 034:178, family book 034:525, 035:488, first-person hands 055v:171 | `FAM.sex`, some then `dna.sex` or `frame` | unknown or `frame` |
| pregnancy, street remarks 011:1457, 1473 | `dna.frame < .5` | |
| NPC names and family | `e.v.sex` (`sexOf` 006:358) | |

- `randomDNA` and `inheritDNA` never set `dna.sex` (006:540-552). It is set only for staged heirs (041:1271, 055e:73) and custom lives (042:1028).
- **[R]** So a son who becomes heir through an ordinary game (roads A, B, D, I) has no `dna.sex`, and `cv5Me()` calls him "f" (Doña). Not seen in play.
- **[R]** `o.sex !== sex` in the staged starts (041:1269, 055e:73) is always true for the same reason, so the inherited face is always thrown away for a random one there.
- **Rule for the creator:** when it saves, write all of them together: `dna.frame`, `dna.sex`, `FAM.sex`. If the body type is to be free apart from the story's "daughter/son", keep `dna.sex`
  as the story's answer and let `frame` move, and say so in one place. **[Q]** may the player change daughter/son inside the creator?

### 4.3 Free to choose
Face, every feature, sculpting, body build, hair style and colour, beard (13 and over only, `cu1193Kid` 043:1118), eyes, skin tone, freckles, moles, walk; first name.

### 4.4 Skin tone has consequences in the heir's time (on purpose)
- `ks9Tone` 045:826 reads **only `skinRGB`**; `ks9Band` 045:827: above .62 light, above .38 brown, else dark. With no `skinRGB` it answers .55, "brown".
- Used for: days asked by Fray Tomás 5 / 7 / 10 (045:967), risk of a forged line being found (045:991), Keistila remarks (045:1000), odds in charm (046:75-83).
- Bible [1197]: "The game reads each face's lightness from the skin it draws." Bible [1210]: "A dark heir who has learned any charm way gets a skill edge ... 'They look at your face first. Make them remember your voice.'"
- **Trap:** the present picker deletes `skinRGB` for its first ten tones (043:1120 `cu1193SetSkin`, and the skin row hook 043:1157-1159), so a very fair or a dark heir picked there counts as "brown".
  The new creator should always write `skinRGB` (and `skin` as the nearest ramp step, as `ramp()` does in 055k:74).
- Calidad, prices and law come from blood, culture and class (034:2055-2104), not from skin. The creator screen should not suggest that a lighter face is a better one [P].

### 4.5 The Keilan rule
- Jessie (Reference Art brief [22], 24 Dec): "None of the living Keilan may look white, by moonlight either." Features count as well as skin, and there are many browns, not one
  (the last two points are also in this repository's memory notes).
- Keilan range in code: `LOOKS1125.keilan.skin` [[.58,.415,.29],[.30,.185,.118]] 055k:45; older saves are pulled back under r=.61 (055k:88-96).
- So: a **new person who is Keilan**, or a Keilan villager edited in Creative, should be offered the Keilan browns and Keilan features first. **[Q]** hard limit, or only the default and a gentle note?
- A two-hearths heir lands between the parents. Keistila starting tones already used: [.70,.53,.40], [.76,.59,.46], [.66,.49,.36] (043:1107).
- Aulinai is the one exception, pale because she is one of the Pale. Her pallor is a shader state (`uPale16`, 055zzz7b:27-46), not a skin tone: as a face ingredient take her bones, never her pallor.
  Her brown model from before exists for flashbacks. Pale eyes (`EYE_NAMES` 'Pale') are never offered to a living person (043 `PALE_EYE`, picker slices to 7 eyes).

### 4.6 Hair says something
- `docs/CLOTHING.md:86` [Jessie]: "keepers wear braids; walkers tie theirs back; hair cut short is mourning, punishment, or what Castilians do to islanders they baptize or enslave."
- The ten saved styles carry their meaning as text ready for a creator: `HAIRSET16.styles[k].says` 055zzz7e:21-32 (slick-braid, two-braids, pinned-braid, wound-knot, temple-plaits, tied-back,
  loose-long, close-curls, short-curls, cropped). Show that line under the style. Any style stays free for any heir (Jessie asked for every style on anyone).
- `HAIRSET16.dress(who, style)` works only for a head that has its own file `<name>-<style>` (055zzz7e:5-7, 47-55), saved as `d.hairset16`. The heir has no such head yet.
- The old procedural list is `HAIRS` 006:520 + 009:225 + 011:233 + 034:833; `dna.hair={style,col}`. The looks sweep and `LIN119` test `HAIRS.includes(style)`, so give photoreal styles their own field
  (or register them) instead of putting unknown words in `hair.style` [P].

---------------------------------------------------------------------------------------------------------------------

## 5. Problems found by reading (check in play before building on top)

1. **[R, strong] A child heir is stamped as the founder.** `switchTo` (005:448-456, the assignment is 005:452) sets `me, age, gen, partner, court, rom, kids, expect` only. `FAM.castId112='pc.founder'` and `FAM.trueName112`
   stay; the only story clears are the canonical handover (029:330, 029:333) and `earlyNew1187` (036:489). They are set at the start of every story (029:88) and saved with `FAM`. `ALVARO_KEEP.keep()` (055ztb:8-25, every second and on load) then finds "the founder" with an
   unmarked body and writes `dna.castId='pc.founder'` on the heir. `055zt:12` draws Mateo's mesh for that mark whatever the sex; his voices follow it too (055zzo:245, 055zzt:58).
   055zjv:34 says it outright: "FAM.castId112 is not cleared for an heir". Roads A, B, F, G, H, I, J use `switchTo` (H twice: first into the heir, then into the player's own person). `tests/alvaro-body.cjs:33-35` sets `trueName112=null` by hand first, so it cannot see this.
   Fix [P]: after `switchTo(e)`, unless `e` is the founder, set `FAM.castId112 = e.v.castId112||null`, `FAM.trueName112=null`, and delete a wrong `dna.castId` from saves already marked
   (generation 2+, `dna.lin119.src` present). Test with a daughter and a son on roads A, B, F, G, H.
2. **[R] The two-hearths heir may be painted Castilian.** The replaced DNA of a staged start has no `look1125` (041:1270, 055e:73). `055k` `groupOf` answers 'castilian' for any campaign villager without
   `native63` or a mainland record (055k:62-72), and gives that skin, hair, eyes and face. In road G the world is also saved and loaded before the child becomes the player, and `stampLegacy` (043:878) can
   then mark the child 'legacy' so the parents' blend never happens. Fix [P]: copy `look1125='born'` on, and call `LIN119.processEnt(k)` straight after the replacement.
3. **[R] `P118.heirOrigin` outlives its owner.** It is reset only in `chooseSuccessor112` (029:316). A child who takes over from a "new person: Keilan" by `switchTo` is read as fully Keilan by blood (034:2064), and the
   creator would open on "Keilan" (043:1116).
4. **[R] What the player made can be repainted later.** `055k:73` spares `casMade`, `scan1193`, `photo`; nothing in the code ever sets `casMade`. When the made person becomes a villager (road I, or the next
   generation) they can be given their people's standard look. The creator should set `dna.casMade=1` and `dna.look1125='own'` on Done. (Careful: `casMade` on the founder himself turns off 055zs-retopo's fit, line 20.)
5. **The founder's looks vanish at the handover.** The old self is cut out of `ents` (041:1178, 036:479); `LIN119.dnaByUid` finds them later only from this session's memory. For "more like your father/mother" keep a
   small copy of both parents' looks (or model names) when the child takes over, optional in the save.

---------------------------------------------------------------------------------------------------------------------

## 6. What a creator must respect so the story stays whole

1. **Open on the child you already are.** First frame: the inherited face, parents' skin, the right sex and hearth. Never random, never a people preset (the present Quick tab's "People" row replaces the face at once, 043:1134).
2. **Family likeness as a tool** [P]: a "Take after" control (father to mother, whole face or per part), "Your parents' face" to go back to, and the parents' own features first in each parts list. The player may still go anywhere from there.
3. **Mixing models:** any model's part on anyone, as Jessie asked. Credit parts by whose they are ("Willa Reed's brow"). Named people's marks that are story (Ivo's healed split lip, Mateo's beauty mark on the right cheek, lines of age) are offered apart from the shape, so an
   18-year-old does not take a seventy-year-old's skin with her nose [P].
4. (left out)
5. **Do not ask for blood, law or faith on the face screen**, and never let a look change them. Say in a line what is already settled ("Your mother is Keilan. The friar writes you mestizo.").
6. **Ages:** road I can hand over a small child, road D a sixteen-year-old. Under 18 stay dressed in the creator, with no bust or hip shaping and no undressed view; under 13 no beard [P for the first two; the beard rule is in code].
7. **Captive mothers:** the heir may be the child of a woman who was held. Parent cards use names and hearths only; no romance wording. (CLAUDE.md section 4: "written with care, without spectacle".)
8. **Same picture as everyone else:** the heir stands beside the photoreal cast. Today heirs use the old procedural body (`docs/ALVARO-APPEARANCE.md:7`: "NPCs and heirs retain the existing character renderer"); `PEOPLE16` draws only the names in `OWN` (055zzz7b:19).
   First-person hands follow the same sex and skin (055t, 055v:171).
9. **Saves:** `famSave` copies all of `FAM` (005:464), so new DNA fields are saved by themselves; make them optional, plain numbers and strings (the editor copies DNA with JSON, 007:12). Old saves keep their face. Save again on Done.
10. **Children after you:** add new part names, blend weights, sculpt offsets and hair to `LIN119.mix` (with JSON-safe values), so the third generation and brothers and sisters carry them.
11. **The mirror later:** hair, beard and clothes at home (`limited`). A full re-make of the face after people "have known you all your life" would break the story; keep it to the start, Creative, or a menu setting [Q].
12. **Draft id:** the preview's `uid` must be a negative number; a string turns the face to NaN (043:1163-1169; the hook that repairs it is 1169).
13. **Controls:** pad first and touch too. Keep what players know: LB/RB tabs, L3 fine-tune, B twice to leave; `HH.on('padRoot:filter')` for new panels, as 055e:101.
14. **Tests:** there is no heir or creator test today (`tests/` has none by name; only `holding-house.cjs:96-102` opens the editor). New test should walk roads A or B, F, G, C, E and H on the virtual pad and check face, sex words, blood, group, uid, castId, save and reload.

---------------------------------------------------------------------------------------------------------------------

## 7. What the briefs say (quotes to keep)

- Bible [558]: "later play on as your heir. The look is realism, hyper-realism and photorealism, blood and bloodstains included".
- Bible [565]: "When the founder dies, you choose an heir from the family, or a new person of any origin, and play on. By the heir's time the Crown rules the island."
- Bible [853]: "Jessie's rule: skipping to the heir means the Dark Path happened." (Written before 055e added First Light, 1.12.3; the title now asks which story came first.)
- Bible [856]: "A daughter or a son; settler-born (mother Teresa Lugo, from the ships) or of two hearths (a Keilan mother, so the heir is Keistila)."
- Bible [894]: "The heir now has a Castilian baptismal name and the father's surname (Leonor de Lerma ...), and a body of the right sex with the parents' skin."
- Bible [990]: "Mainland people get their skin colour the way the game gives it to people from the mainland, and their own hair (plaits, coils, twists, afro, crop)".
- Bible [1005], bugs once fixed there, do not bring back: the custom person "kept the heir's braid and pale skin"; "the editor opened under the opening papers".
- Bible [1009]: "The heir's traits are read off the game: sex from the body; calidad from the Crown's book; money from the purse; rank from the house; cleanliness from the hygiene system".
- Bible [1103]: "The appearance editor opened on Castilian for a Keilan of Olvunsa: it now opens on the people you chose."
- Bible [1104]: "Everyone the heir grew up among now starts as at least an acquaintance, and their card reads 'Known all your life'."
- Bible [1135]: a brown-skinned heir in a brown dress once read as a bare body; garment tones now move away from the skin (044:774). Re-check with every new tone.
- Bible [1197], [1210]: faces in the Book, colour in charm (section 4.4).
- Bible [1422]: "Your family carries the game past your own death: the heir comes from it."
- Mainland Peoples brief, page 26: "Hair is drawn from the people's own styles and weights ... Everything can be changed in the appearance editor."
- Reference Art brief [272]-[274], the bar for faces and hair: pores, fine lines, wet deep eyes, lip colour to the edge; "If it reads as a wig, it isn't done". [288] never: "Smooth plastic skin, a face painted flat".
- Reference Art brief [159], [163]: "The Keilan are brown, and no two alike"; "Families sit near each other: Hesa and Tavi look like sisters."
- Briefs hold no page for the new creator yet. CLAUDE.md section 7 asks for a dated leading page (`tools/briefs/lead_page.py`) in the Game Bible, Gameplay and Reference Art briefs when it lands.

## 8. Questions for Jessie, one at a time
1. May the player change daughter/son in the creator, or is that settled by the opening question?
2. Keilan heirs and new Keilan people: hold the creator to the Keilan browns, or only start there?
3. Is your own face, now Lina's, to be offered to players as parts, or kept for Lina alone?
4. Can an heir re-make their whole face later, or only at the start?
5. Is Lisuna the named Keilan mother (already open in LATE-STORY-ROUTES section 5)?
