# The Second Knock · ElevenLabs lines

The opening film (`game/lisuna-opening.mp4`, built from `tools/lisuna/film.js`). Lisuna tells her own story. Each line
has a 5-second window (`i = floor(t / 5)`); keep each take under about 4.8 s.

**Language.** Lisuna speaks Keilan. The Keilan is the voice-over set in `tests/keilan-check.cjs` ("Lisuna voice-over
lines"): every word passes `tools/keilan/check.cjs` (no unknown words, no sound errors). One word, *ilmilmatavi*
(fifty), is built by the base-five rule and waits for Jessie's approval. The checker cannot judge word order or
meaning, so Jessie reads it before recording. The ElevenLabs input spells the Keilan out the way the earlier takes did
(a = ah, e = eh, i = ee, o = oh, u = oo; doubled vowels held; ai = eye, ei = ay, au = ow; th as in *thin*), so the
voice says the words instead of reading them as English.

**Settings.** Eleven v3, the same Lisuna voice as her 30 takes (`game/audio/voice/lisuna/CREDITS.md`). One line per
generation. The tag in square brackets is the direction, not spoken. Save as 44.1 kHz mono MP3.

**Voice.** Eighteen, quiet and guarded, warm underneath. Telling it to herself, not to an audience. The grief is held,
not shown.

Split into short takes, each with the film caption it belongs to. The audio title is the file name (`.mp3`).

**Recorded 22 Dec 2026, and in the film.** Jessie supplied all 20 takes (line 01 as one take). They are kept as supplied
in `tools/lisuna/voice/`. `tools/lisuna/score.py` places them under their captions, and each card now lasts as long
as its line (at least 5 s), so the film runs about 94 s instead of 66. To change a take, replace its file and rebuild
the film (docs/LISUNA-OPENING.md).

| Audio title | English (film caption) | ElevenLabs input | Keilan |
|---|---|---|---|
| lisuna_opening_01 | Mother says that when the wind was right, you could hear the schools from here. | [softly, remembering] Ee-noo-rah: soo-thoo-meen keh-hee aah kay, mye-seh-lee teh-sah-veh see-loh-sehn. | Inura: suthumin kehi aa kei, maiseli tesave silosen. |
| lisuna_opening_02a | Then came the raids. | [quietly, flat] Ee-loo hee-lee-rehl eye-keel-sehn. | Ilu hilirel aikilsen. |
| lisuna_opening_02b | Then the sickness. | [quietly, flat] Ee-loo kohs-lah eye-keel-sehn. | Ilu kosla aikilsen. |
| lisuna_opening_02c | The people who came back hungry, we called the Pale. | [quiet, careful] Thoo-sahn noo-veel tah-loh-lee noo-veh-tahn neh-rah hoo-lah-rooh. | Thusan nuvil taloli nuvetan nera hularuu. |
| lisuna_opening_03a | My elders spent fifty years putting this island back together. | [tired, a little proud] nehn tah-mah-roo-lee, Ehs-mah-roo kow-thehs noh-keel-sehn hoo-soo-hah eel-meel-mah-tah-vee. | Nen tamaruli, Esmaru kauthes nokilsen husuha ilmilmatavi. |
| lisuna_opening_03b | They were still at it when I was born. | [tired, a little proud] Neh vee-keel-sehn; tah-leh neh-reh-thoo noh-keel-sehn. | Ne vikilsen; tale nerethu nokilsen. |
| lisuna_opening_04a | The last ship took my brother and sister. | [steady, holding it in] Veh-nah-tah-moh nehn seh-lehn-lee koo-theel-sehn. | Venatamo nen selenli kuthilsen. |
| lisuna_opening_04b | Twins. Twelve years old. | [steady, holding it in] Hee-moo-tees-lee hoo-soo-hah tah-veel-mah tah-vee. | Himutisli husuha tavilma tavi. |
| lisuna_opening_05a | Mother was carrying me. | [quieter] Ee-noo neh hoh-keel-sehn. | Inu ne hokilsen. |
| lisuna_opening_05b | I still wonder if my father made it onto that ship. | [unsure, almost to herself] Nehn ah-thoh koh veh-nah-tah-moh-kee toh-leel-neh? Teh-koo neh mah tehn-see-thah. | Nen atho ko venatamoki tolilne? Teku ne ma tensitha. |
| lisuna_opening_06a | Aulinai and I were the last two children here. | [a small smile in her voice] Ow-lee-nye leh neh, teh-sah kee-voh tah-vee hoo-theen aah-thah. | Aulinai le ne, tesa kivo tavi huthin aatha. |
| lisuna_opening_06b | Two knocks meant “I’m here.” | [a small smile in her voice] Tah-vee. Teh: neh teh-sah aah-thah. | Tavi. Te: Ne tesa aatha. |
| lisuna_opening_07a | She went missing months ago. | [softer, aching] Ohl-meh-lee ohl-soo eh-thohn-looh tah thoo-tah-seel-kah. | Olmeli olsu ethonluu ta thutasilka. |
| lisuna_opening_07b | I still knock when I pass her house. | [softer, aching] Tahn tah-moh eh-vahl kay, tah-vee noh-koo-thah. | Tan tamo eval kei, tavi nokutha. |
| lisuna_opening_08a | Today I turned eighteen. | [warm] Teh-kaah-vee nehn hoo-soo-hah may-seel-mah mays aah-thah. | Tekaavi nen husuha meisilma meis aatha. |
| lisuna_opening_08b | Mother saved me the crisp edge of the bread. | [warm, almost laughing] Ee-noo neh, mah-vee vohl-seh, vahs-teel-thah. | Inu ne, mavi volse, vastiltha. |
| lisuna_opening_09 | Halfway through supper, I heard it. | [hushed, suddenly alert] Ah-nye moh-loh, neh see-loh-thah. | Anai molo, ne silotha. |
| lisuna_opening_10 | Aulinai? | [whispers, hopeful and afraid] Ow-lee-nye? | Aulinai? |
| lisuna_opening_11 | She kept looking back to see if I was following. | [breathless, walking fast] Tah loh-toon-kee neh-reh-thoo theh-keel-thah: see eh-vahl-neh? | Ta lotunki nerethu thekiltha: Si evalne? |
| lisuna_opening_12 | Then I saw what she had come to show me. | [barely above a whisper, dread] Ee-loo hehn tah eye-keel, neh theh-keel-thah. | Ilu hen ta aikil, ne thekiltha. |

The English is the film's caption; change the caption, the Keilan and the input together.
