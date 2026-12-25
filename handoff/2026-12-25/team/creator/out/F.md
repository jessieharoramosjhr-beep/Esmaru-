# F: the pages Skin, Hair, Body, Clothes and You of the heirs' creator, and an heir's own voice

## Files
| File | What |
|---|---|
| `source/main/055zzz7i-creator-pages.js` | PAGES16: five pages, added through `CREATOR16.page()` |
| `source/main/055zzz7k-heir-voice.js` | HEIRVOICE16: how an heir sounds |
| `tests/creator-pages.cjs` | `kit` (the pages alone, three sizes), `play` (real creator, pad; `SIM=1` = in node), `tones`, `styles`, `bodies`, `clothes` (sheets to look at) |

Nothing old was edited. `isw117LookOf`, `socialVoice76` and `damagePlayer` are wrapped; each wrap only answers for a person with a made face or one of the new fields, and only while `S.made16 !== false`.

## How it works
- **One way for every control.** A control being moved is *tried* (`CREATOR16.try`, always from the state before the first try) and becomes one undo step when it rests .6 s, when the row is left, or when the page is. No page ever writes a field of another page.
- **Skin.** One field: light to deep across, olive to rosy down (`MADE16.tone`). Ranges by people: Keilan and nasi 600 to 1300 (the browns only), two hearths from the lighter parent, settlers and boats 100 to 1300. Eyes both or each its own. Freckles, sun, sun marks, moles, a scar, lines, tiredness, lips; a row is there only when the drawer can draw it (`MADEDRAW16.can`).
- **Hair.** Every style in `parts.json.styles`, on anyone, by its photo and by what it says on this island. All nine natural colours for everybody, sun on the ends, grey, brows as the hair or their own, beards from 16. "Tie it back while I work".
- **Body.** Thirteen parts, by the ring and by sliders with the same numbers: height, weight, strength, neck, shoulders, chest, arms, waist, belly, hips, seat, thighs, calves, legs. Writes the old genes and the regions `rf`, `rm` of BODYCOMP16, so life goes on changing it. Not shown under 18.
- **Clothes.** What they put on this first morning, out of what the house that raised them wears: island (above, below, over the shoulders, the hide, sash and edges, beads), mixed (cloth, trim, hide, net), settler (`wear120`: outer, dye, head, over), boats (their own weave, pieces worn or left at home). `dna.wear16` = {top, low, over, hide, edge, beads, cloth, trim, net}. Never changes which people somebody dresses as. Under 18 always shoulder to knee, whatever the save says. `PAGES16.wear(dna, age)` = a first outfit for heirs the game makes.
- **You.** Name (the family name stays), voice (deeper/higher, slower/quicker, hear it, another voice), how they carry themselves (nine walks). The two last choices are the creator's own.
- **Voice.** `dna.voice16` = {n, p, r}. Spoken lines: the device's speech, as before, at the heir's own height and pace. A blow lands: a wordless recording of the first generation's women or men, up to four semitones deeper or higher. Without the field the heir's number decides. Founder and Lisuna: untouched.
- **Pad.** Up from the first row goes to the lights, down from the last to the words below; coming back lands on the row that was left.

## Rows for `source/main/INDEX.md`
| `055zzz7i-creator-pages.js` | LINES_I | PAGES16: the pages Skin, Hair, Body, Clothes and You of the heirs' creator, added through CREATOR16.page. Tone field (Keilan heirs: the browns only), eyes, freckles, sun marks, moles, scar, lines; every saved hairstyle on anyone in any natural colour, brows, beard; thirteen parts of the body by ring and slider; the first outfit by what the house wears (`dna.wear16`, read by a wrap of isw117LookOf; covered under 18); name, voice, walk. One gesture, one undo step; no page resets another. tests/creator-pages.cjs. |
| `055zzz7k-heir-voice.js` | LINES_K | HEIRVOICE16: an heir's own voice, `dna.voice16` = {n,p,r}, optional: the device's speech at their own height and pace, and a wordless cry when a blow lands (the first generation's recordings, up to four semitones either way). Founder and Lisuna keep theirs. Behind S.made16. |

## Text for `docs/HEIR-CREATOR.md`
### Skin, hair, body, clothes, voice
- [S] Sun spots sit where the sun lands: face, backs of the hands, shoulders, upper chest, arms; more with age and years outdoors, flat, tan to black, about 3 to 20 mm (dermnetnz.org/topics/solar-lentigo; utahderm.med.utah.edu/diagnoses/solar-lentigos). Freckles are mostly inherited, sun spots mostly earned: 523 middle-aged French women, pubmed.ncbi.nlm.nih.gov/22924836. So they are two rows, and sun marks are not freckles turned up. (Read as search excerpts and abstracts, not in full.)
- [S] The same sources say sun spots are commoner on fair skin and harder to see on dark skin. [G] On the Keilan browns they are drawn fainter, never absent.
- [S] The people of the islands before the conquest stood closest to today's North-west Africans (Rodríguez-Varela et al., Current Biology 2017, eleven people from Gran Canaria and Tenerife). [G] Keilan heirs therefore stay in columns 6 to 13 of the tone table.
- **Gap:** no source could be opened that gives the measured hair or eye colours of those eleven people. Black to blond and copper for every heir is the author's choice ("any natural colour"), not a finding. [G]
- [S] The height of a voice is partly inherited, in women and men alike (Gisladottir et al., Science Advances 2023, 12,901 Icelanders, pmc.ncbi.nlm.nih.gov/articles/PMC10256171; twins resemble each other in it, Luchesi et al., Twin Research and Human Genetics 2024). **Gap:** how much was not found. [G] So an heir's cry is the first generation's own, a few semitones away. [G] all ranges.
- [G] Every number: the ranges of the body, the walks, the outfits, the .6 s rest, the nine colours, the words for the styles.

## Tests
RESULTS

## What is weak or not proven
WEAK

## Next
NEXT
