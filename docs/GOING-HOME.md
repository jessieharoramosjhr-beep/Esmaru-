# Taking Aulinai home

The second half of The Last Line (`docs/scripts/lisuna/open/the-last-line`, F08 to F10): everything after Lisuna finds Aulinai dead on the beach. Jessie, 28 Dec 2026: "You pick what you think is best
for both, and begin, make a song to convey the emotion". The song is [LAST-LINE-SONG.md](LAST-LINE-SONG.md). The rest of her days is [LISUNA-DAYS.md](LISUNA-DAYS.md).

**The song waits for Jessie.** Jessie, 28 Dec 2026: "Send me the music for approval before it's pushed to main". Until they have heard it and said yes, nothing on this branch goes to `main`.

## Two Taps

**Task 59 music handoff · 2026-12-28 15:28 UTC** · Jessie asked to give the scene agent the new instrumental from task 57. [Listen to Two Taps](../game/audio/music/night/two-taps.m4a) · [cue metadata](../game/audio/music/night/manifest.json) · [reference implementation and tests in PR 16](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/16). The 52-second AAC is in this branch. Playback on this branch is still up to the scene agent. The earlier cello files and the release hold are unchanged.

- Keep the discovery, two taps on stone, harvest song and time sitting beside her unscored. On the cover and sit routes, arm the cue on the first Get up and play it once when Lisuna walks inland. The [tested example](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/37269190a2996d0bbdf9b0fabaccb523d31ee68c/source/main/055zzzzzzz1-open-air.js#L72-L99) uses the shore survey and the existing music pool. Take just the needed changes into the four-choice scene.
- Use `NIGHT16.sting('two-taps', { level: .64, rise: .06, fall: .5 })` when music is enabled. Keep both ordinary scores quiet through the walk. Fade the cue on returning to her, muting or changing scenes. Avoid restarting it on load.
- For a carry or burial route, choose one cue at a time. Keep clear of speech and the wall. The existing `G.song('carry')` uses a different directory and seeks past 68 seconds. Two Taps ends at 52 seconds, so keep it separate from those timed jumps and from `light.m4a`.
- Check the new playback with the pad on this branch, including music off and save/resume. PR 16 tested covering her on the earlier scene. Jessie’s approval is still needed before any music goes to main.

## What was chosen, and why
- **The song keeps its last line** ("The field’s empty. Go home. I’ll bring the light."). It is the line Aulinai never sang, and it is what Lisuna then does: she takes her home and brings the light.
- **Asha is not angry.** She had a promise that Lisuna would not sing the last line. She hears the voice and knows. "That’s who it’s for. She isn’t coming home." is the most anybody can say, and
  both are recorded that way.

## What you play
| Part | What happens | On the pad |
|---|---|---|
| The choice, on her knees | Take her home. / Cover her face. / Sit with her until the tide turns. / Bury her here. | Down, Up, A |
| The lift | Both arms under her. The first heave doesn’t make it off the sand | |
| The way | Lisuna carries her at the pace somebody can. The weight sinks in her arms; hold her up again, or Lisuna goes down on a knee and has to get up. Whoever she passes stops working | Stick, A |
| Her mother | If she came to the beach she walks at Aulinai’s head with a hand under it. If nobody came she is at the quern. “Mom.” The stone stops | |
| The wall of Himal | The neighbours stand in the gap. Lisuna’s arms start to shake. One of them moves | Hold A |
| The stones | Fifteen. You carry up to three at a time and set them; the others carry too, and the last one is always yours | Stick, A |
| Bury her here (only where there is black sand she can walk to: on a ledge of rock it is not offered) | Find level black sand above the tide; she sets off looking toward the nearest, dig with your hands while it runs back in, lay her down (“Here. Hold on.”), and every stone is yours | A |
| Asha | If she had her promise she comes at dusk with the water jar and a lit lamp, wherever Aulinai lies, and puts them down | |

**Who speaks at the wall** comes from the last two days: Dara if Lisuna told her about her brother and said she had seen it; Asha if she was walked round the fold safely; Oren if Lisuna kept what he
hides. If nobody has a reason, her mother walks past them all and kneels outside the wall: “Here, then. I’ll carry with you.”

**What stays.** Where she lies is kept (`story.grave16`) and drawn on every later day, and in Mateo’s days too: he can walk up to a mound of stones and nobody tells him. Outside the wall, on the third
day, somebody has put a stone on it. Too low on the beach, one tide takes the top stones; they can be put back (Y). The people at the wall remember what they did there. On the long way home, somebody who
already sang can say so: “I already did, Asha.”

## From the real world
[S] = found in a source. [G] = our own step from it. The first two groups were read as search summaries; the pages themselves were not opened.

- **The sleeve.** Gil's left sleeve, from the elbow down, is red wool with a strip gone out of it and the hole pulled shut with pale thread. It is the strip from Aulinai's shut hand. He wears it on the
  mornings he comes for water, whether Lisuna ever found her or not. If she has the strip, her hand goes to her belt when she sees him. Nobody says anything and no lens turns to it (`055zzzzzzz5-red-sleeve.js`).
  [S] Men's doublets had sleeves that came off by the end of the 1400s ([doublet](https://www.encyclopedia.com/fashion/encyclopedias-almanacs-transcripts-and-maps/doublet-0)); in Spain
  separate sleeves were laced on already in the 1470s, there of women's dress ([FIT, 1470 to 1479](https://fashionhistory.fitnyc.edu/1470-1479/)). Both read as search summaries, not as whole pages. [G] That a sailor of this ship had one, that it was red, and that he sewed it himself.
  Gap: no source was found for what Castilian crews of that time wore.
- **The lamp Asha carries.** [G] *Aulin* is the Keilan word for a lamp, a kept light, and it is inside Aulinai's name. Their saying is *Aulin aa kei, talo nuveruu*: where there is a lamp,
  a person comes home ([the dictionary](languages/keilan.md)). The song ends on "I'll bring the light". So Asha brings one, a clay cup of fat with a wick, and sets it down beside her. Nobody says anything about it.
  Gap: no source was found that says how a home on these islands was lit ([VILLAGE-REALISM.md](VILLAGE-REALISM.md)).
- **The jar Asha carries.** [S] The islanders made pots by hand, without a wheel, from coils of clay, and fired them in open fires with no kiln
  ([Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/ecoescuela/recursosdigitales/2024/01/10/la-ceramica-canario-amazigh/)). [S] On Lanzarote: clay mixed with sand, coiled, hollowed
  and drawn up ([El menaje doméstico en Lanzarote](https://bk.memoriadelanzarote.com/media/docs/items/13C_El_menaje_doméstico_en_Lanzarote_durante_el_seiscientos.pdf)). [S] Direct fire colours a pot
  unevenly (said of La Gomera’s pots; the search summary did not say in which paper, so check it before quoting). So the jar is a little uneven, rubbed smooth, with dark clouds where the
  smoke lay [G]. No source was found in this search for the rubbing (burnishing), or for the shape of a jar for carrying water.
- **The mill her mother is at.** [S] Two round stones; the grain goes in at the hole in the middle and the upper one turns on the lower
  ([El Museo Canario](https://www.elmuseocanario.com/images/documentospdf/recursos/emc_contenido_alumnado.pdf)). [S] Basalt full of bubbles, and tuff, were the stones chosen
  ([ULPGC](https://accedacris.ulpgc.es/bitstream/10553/24229/3/Las_canteras_de_molinos.pdf); [CRAFTING.md](CRAFTING.md) has the quarry). [S] It ground roasted cereal for gofio. [S] One in the museum is 30 cm across;
  no source gave a usual size, and ours is bigger, near 60 [G]. The wooden peg in the top and kneeling on both knees to it are [G].
- **The hole in the sand.** [S] Dry sand lies at about 34 to 35 degrees and no steeper; damp sand holds up to about 45, and sand full of water less than either
  ([angle of repose](https://en.wikipedia.org/wiki/Angle_of_repose), [wet granular materials](https://arxiv.org/pdf/cond-mat/0601660)). So the hollow has damp dark walls, a loose dry bank round it, and
  what is dug runs back in while she rests [G]. Nobody was found who measured a hole filling up again; that speed is ours [G].
- **The lift, the box of stones on edge, feet to the sea.** [BURIAL.md](BURIAL.md) has the sources. An islander’s grave on a beach was not found in a source; it is Lisuna’s own choice [G].
- **Not found:** how neighbours were told of a death, or who had the right to say no at a burial ground. The wall scene is Jessie’s script.

## How it is built
| File | What |
|---|---|
| `source/main/055zzzzzzz3-going-home.js` | `HH.goingHome16`: Aulinai in her arms (weight, sway, hands), the people who walk with her, the song, the words in the corner, the mound, the jar |
| `source/main/055zzzzzzz4-going-home-played.js` | The parts you play, one after the other, their lenses, saving and coming back |
| `055zzzzzzk-last-line-acted.js` | The four choices, the lift, that evening’s Asha when she was only covered |
| `055zzzc-lisuna-days.js`, `055zzze-lisuna-talk.js` | Her free day around it, the third answer on the long way, the third morning |
| `055zzzzz1-stone-skins.js` | Black sand for the hollow and the heap |

- **The way** is found by `dry16`: over dry ground, and no drop where there is any other way. The game’s own search walks along the sea floor when that is shorter, and she went into the sea with her in her arms.
- **A long way is cut**: after 30 m the picture goes dark and they are 46 m from the place; the day has gone on as long as that takes.
- **Lenses** choose a clear side by themselves: nothing between them and the face, not inside a trunk or the wide feet of a dead tree, not under the ground.
- **Saves**: `story.home16` while it goes on (at which part, whose side, which stones), `story.grave16` after. Both optional.
- **Cost**: some numbers, fifteen stones, a dozen people at most. Meshes of the hollow are built once for each place.

## Tests
`PART=home|alone|shore|asha|sleeve|save node tests/going-home.cjs` (virtual Xbox pad, pictures in `qa/going-home`), `node tests/lisuna-talk.cjs`, `node tests/lisuna-days.cjs`, `tests/last-line.cjs` for the beach before it.
