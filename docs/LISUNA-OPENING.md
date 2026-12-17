# The second knock

[S] Author direction, Game Bible, Reference Art Brief and Language Brief in docs/briefs. Lisuna is eighteen. Aulinai, nineteen, is her missing childhood friend. Ralena witnessed the killing of Lisuna’s father while pregnant. Her twins were taken at twelve. Keep the death, the fate of the twins and the explanation of the Pale outside Lisuna’s knowledge. The island had already spent decades rebuilding before Lisuna was born.

[G] A shared signal, the account of the lamps and the birthday exchange are fictional staging. The English captions represent Lisuna thinking in Keilan. The coast is the cut to Mateo. Gil and the others kill Aulinai later while Mateo scouts. Neither protagonist witnesses it. Keep the discovery optional.

[S] Nature is conscious and divine in Keilan belief. The gods express it. The dead may return to nature, stay near kin, journey or be reborn. The Pale are human, ancestral and part of nature. Circumstances and necessity matter in judgments of killing. Even cruel leaders may receive blessings. Conversion entails pressure to abandon practices condemned as demonic. Communities can regard this as betrayal. Coercion, resistance, secret practice and return are possible. No new gameplay rules are introduced by this film.

Rebuild from the repository root with NumPy, Playwright, Chromium and FFmpeg.

```sh
python3 tools/lisuna/score.py
node tools/lisuna/render.cjs | ffmpeg -y -f image2pipe -framerate 12 -vcodec mjpeg -i - -i /tmp/score.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags faststart game/lisuna-opening.mp4
```

## The weight of a name

[S] See THE-WEIGHT-OF-A-NAME.md. Mateo was alone at thirteen. Fernando Arnal recruited him. Reserve Fernando’s fate for discovery during gameplay. The hidalgo died accidentally in a later robbery. Only Gil knows the theft of the name aboard ship.

[G] An outside narrator describes Mateo in third person. Lisuna alone tells her own story. The three purses, the charter sewn into the coat and the request about the horses are staging. The captain checking the seal at the quay is fictional staging. The inn and the travellers’ bags show how Fernando taught Mateo to steal. The only death shown is the wagon accident. The order on deck is his first taste here of having a man wait for him. B or Escape skips both chapters. Continue bypasses them.

```sh
sh tools/lisuna/alvaro-score.sh
node tools/lisuna/render.cjs --alvaro | ffmpeg -y -f image2pipe -framerate 12 -vcodec mjpeg -i - -i /tmp/alvaro.wav -t 114 -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags faststart game/alvaro-opening.mp4
```

The soundtrack uses the recorded game cues A Small Room Above the Street, The Unfinished Line and Across the Grey Water. The transitions coincide with the robbery and the docks.
