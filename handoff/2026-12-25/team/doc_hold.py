import sys
W=sys.argv[1]
f=W+'/docs/HANDOFF-LIVE.md'; s=open(f,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
rep("""## New models: Lisuna, Ralena, Asha, Oren, Dara and Ivo, 24 Dec: BUILT
""","""## The rest of her people, every hairstyle on Lisuna, and the new clothes, 24 Dec: BEING MADE
- Jessie, 24 Dec: "make the clothes for the people that are unfinished first ... Just work on all of the clothes for the her people in general", "save any
  hairstyle, like, even if I don't end up using it", "make a young version of her for the flashback" (done), "Don't stop, do all of this work at the same time."
- **Live on `main`:** the hairstyles as a saved set (`tools/hair/styles/`, `python3 tools/hair/people.py` lists them), Ralena's white braid, young Ralena, brown skin by
  moonlight, and a supper that opens on a finished place.
- **Being made, side by side, not in the game yet:** models for Aulinai, Oswin, Amara, Willa, Lina, Kellan, Soren, Bram, Toma, Nessa and Tobin (`tools/people/cast/`,
  `game/characters/people/`, `game/characters/hair/`); every style grown on Lisuna's head with a module to choose one (`055zzz7e-hair-set.js`); one cloth for everybody
  (`055zzz7c-cloth-look.js`: hide, rush, plait and how they hang) and clothes cut to each body (`055zzz7d-dress.js`). Each goes to `main` as soon as it is done.
- **To put a finished person in the game:** their files, their name in `OWN` in `055zzz6zb` and `055zzz7b`, in `WHO` in `tests/people-look.cjs`, a row in
  `docs/research/PEOPLE-LOOK.md`, a brief page; read their card in `game/story/cast.json` and "The fifteen" first, and look at them in the game.
- **Then, in this order:** the new clothes on Aulinai and Oswin, on the others without new models until today, on the five who had them, on the villagers; children covered from
  shoulder to knee (`docs/CLOTHING.md`); then Castilian clothes; then any outfit on Lisuna and on \u00c1lvaro.
- **Questions waiting for Jessie:** Asha's two braids (card) or loose waves (sheet)? Oren's "mended coat always on": put it on him? Tobin heavy (brief) or wiry (card)?

## New models: Lisuna, Ralena, Asha, Oren, Dara and Ivo, 24 Dec: BUILT
""")
rep("""- They load during the opening film. If they are late, the supper stays dark a moment longer (nine seconds at most), so nobody
  changes face in front of her.""","""- They load during the opening film. If they are late, the supper stays dark a moment longer (nine seconds at most), so nobody
  changes face in front of her. The dark also waits for the place: the first pictures used to show raw blocks in the house walls and a crate over
  Ralena's seat, because the ground near the camera was still being built (`hold` in `055zzz7b`; `PEOPLE16.first` says how many pictures it took).""")
open(f,'w',encoding='utf-8').write(s)
f=W+'/source/main/INDEX.md'; s=open(f,encoding='utf-8').read()
rep("""Everyone in Lisuna's first days is loaded while the opening film runs, and supper waits for them (`preload`, `ready`), so nobody changes face in front of her;""","""Everyone in Lisuna's first days is loaded while the opening film runs, and supper waits for them (`preload`, `ready`), so nobody changes face in front of her; it also waits, in the dark, until no ground within 44 m is still raw blocks (`hold`, `first`);""")
open(f,'w',encoding='utf-8').write(s); print('docs written')
