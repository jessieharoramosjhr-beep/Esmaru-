# The second knock

[S] Author direction, Game Bible, Reference Art Brief and Language Brief in docs/briefs. Lisuna is eighteen. Aulinai, nineteen, is her missing childhood friend. Ralena witnessed the killing of Lisuna’s father while pregnant. Her twins were taken at twelve. Keep the death, the fate of the twins and the explanation of the Pale outside Lisuna’s knowledge. The island had already spent decades rebuilding before Lisuna was born.

[G] A shared signal, the account of the lamps and the birthday exchange are fictional staging. The English captions represent Lisuna thinking in Keilan. The coast is the cut to Mateo. Gil and the others kill Aulinai later while Mateo scouts. Neither protagonist witnesses it. Keep the discovery optional.

[S] Nature is conscious and divine in Keilan belief. The gods express it. The dead may return to nature, stay near kin, journey or be reborn. The Pale are human, ancestral and part of nature. Circumstances and necessity matter in judgments of killing. Even cruel leaders may receive blessings. Conversion entails pressure to abandon practices condemned as demonic. Communities can regard this as betrayal. Coercion, resistance, secret practice and return are possible. No new gameplay rules are introduced by this film.

## Her voice (22 Dec 2026)

Lisuna speaks the film in Keilan, under the English captions: Jessie's 20 ElevenLabs takes in `tools/lisuna/voice/`
(credits there; cue sheet `docs/scripts/lisuna/day-01/the-second-knock/elevenlabs.md`).
- Each card lasts as long as its line, at least 5 s; the title card keeps 6 s. The film is about 94 s (it was 66).
- `score.py` measures the takes, sets the cards and writes them to `tools/lisuna/opening-cuts.json`. `render.cjs`
  hands that file to `film.js`.
- The score keeps its place on each card through a time map; held notes sustain over a longer card. The two-tap
  knock sits between "Aulinai and I were the last two children here" and "Two knocks meant I'm here", and twice
  after "Halfway through supper, I heard it".
- The music steps back about 5 dB while she speaks.
- Test: `node tests/lisuna-opening-voice.cjs`. It checks that every take is heard under its caption, the film's
  length, and that in the game it plays with sound, B skips it and the end hands over. Cards: `qa/lisuna/opening-voice-cards.jpg`.

Rebuild from the repository root with NumPy, SciPy, Playwright, Chromium and FFmpeg.

```sh
python3 tools/lisuna/score.py
node tools/lisuna/render.cjs | ffmpeg -y -f image2pipe -framerate 12 -vcodec mjpeg -i - -i /tmp/score.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags faststart game/lisuna-opening.mp4
```

## The weight of a name

[S] See THE-WEIGHT-OF-A-NAME.md. Mateo was alone at thirteen. Fernando Arnal recruited him. Reserve Fernando’s fate for discovery during gameplay. The hidalgo died accidentally in a later robbery. Only Gil knows the theft of the name aboard ship.

Every new Story begins with Lisuna. Skipping the opening film still leaves her awake on the island, including on a shore where the old coastal start found no landing (`055zzzzzz5`). Continue brings that night back.

[G] An outside narrator describes Mateo in third person. Lisuna alone tells her own story. The three purses, the charter sewn into the coat and the request about the horses are staging. The captain checking the seal at the quay is fictional staging. The inn and the travellers’ bags show how Fernando taught Mateo to steal. The only death shown is the wagon accident. The order on deck is his first taste here of having a man wait for him. B or Escape skips both chapters. Continue bypasses them.

```sh
sh tools/lisuna/alvaro-score.sh
node tools/lisuna/render.cjs --alvaro | ffmpeg -y -f image2pipe -framerate 12 -vcodec mjpeg -i - -i /tmp/alvaro.wav -t 114 -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags faststart game/alvaro-opening.mp4
```

The soundtrack uses the recorded game cues A Small Room Above the Street, The Unfinished Line and Across the Grey Water. The transitions coincide with the robbery and the docks.

## The Lamp Stays Lit

[G] Lisuna's 66-second original instrumental uses a four-note call, a plucked answer, breathy reed, bowed bass and a skin drum. The invented arrangement is dramatic scoring for this scene. It makes no claim to reconstruct historical Keilan music. The wood and shore sounds come from the game's wood-tap and surf-shingle recordings. The second knock falls 360 ms after the first. The pulse returns under the approaching sail. The 66-second film has captions, so there was no spoken performance to replace.

Install NumPy and SciPy for the score. To change audio alone, run the score script above, then remux the original video with FFmpeg using `-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 128k -movflags +faststart` and /tmp/score.wav as input 1. Use a separate output file.
