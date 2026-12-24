# The shepherd's pole, and a blade of bone

Research for POLE16 (`source/main/055zzzzzn-shepherds-pole.js`) and BONE16 (`source/main/055zzzzzo-bone-blade.js`).
Asked for by Jessie on 24 December 2026: Lisuna "should be able to fight, she's 18, was taught to fight by her people and
should have one of the stick things as a weapon as well as her carved bone knife", and "the Shepard pole helps her go
through the island faster, and she stabs enemies with the sharp part of it or hits them with [it]".

Claims are tagged **[S]** sourced or **[G]** a game inference from sourced facts. Where no source was found it says so.

## 1. What the thing is

- **[S]** The *salto del pastor canario* is a technique for getting about broken ground with a long pole: crossing
  barrancos, and above all descending cliffs and steep slopes. The pole is planted and the body comes down the shaft.
- **[S]** It is called different things on different islands: **garrote** on Gran Canaria, **lata** on Fuerteventura and
  Lanzarote, and **lanza**, **asta** or **astia** in the province of Santa Cruz de Tenerife. Esmaru uses *lanza*.
- **[S]** Length is roughly **2–4 m** (one source gives 1.5–4 m), thicker at the butt and tapering toward the top.
- **[S]** The wood is mainly **Canary pine** (*Pinus canariensis*), and also faya, barbusano, mocán, brezo, acebiño,
  almond, tarajal, acebuche and (modern) eucalyptus.
- **[S]** The point — the ***regatón*** — is **iron or steel**, **14–38 cm** long (CanariWiki; 20–35 cm on Radio Insular;
  ~25 cm average on Mundo Entrenamiento). Some poles also have a metal collar at the top end.

## 2. The gap, named

- **[S/gap]** **The practice is not documented for the 1490s.** The Guanche origin is the usual claim and the sources
  themselves admit it is unproven: the Spanish Wikipedia article states plainly that attempts to establish the origin
  have produced no clear result, and a Tenerife guide says the exact origin is poorly documented and that the earliest
  descriptions are from **19th-century travellers**. A claim that rock engravings show the jump is unsupported.
- **[S/gap]** **The iron point is post-conquest.** Iron is not available to islanders in 1495, so a 1495 pole cannot have
  a *regatón* as the modern sources describe it.
- **[G]** Esmaru therefore builds the pole **without iron**: fire-hardened pine, with a bone point lashed on with fibre.
  That is the honest version of the object for the year the game is set in. It is an inference, not a source.
- **[S/unreliable]** A 2026 piece on *que.es* claims a goat-horn *regatón* and gives standardised length tables. It is
  not corroborated and is **not used as a reference here**. If Jessie wants horn rather than bone it is a one-word
  change in the module and the item description; the sourcing is no better either way.
- **What the sources do support, and why it is in the game:** the functional account. Herders worked ground with no path
  and used a long pole to get down it. That is true of this island whether or not the move itself is 15th century, and
  it is the reason the mechanic exists.

### Sources

- [Salto del pastor — Wikipedia (es)](https://es.wikipedia.org/wiki/Salto_del_pastor)
- [Salto del pastor — CanariWiki, Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Salto_del_pastor)
- [Tenerife with Love — Salto del pastor canario](https://tenerifewithlove.com/es/salto-del-pastor-canario/)
- [Radio Insular — El salto del pastor](https://radioinsular.es/el-salto-del-pastor-o-como-los-aborigenes-recorrian-montanas-y-barrancos-al-ritmo-de-las-cabras/)
- [Mundo Entrenamiento — Salto del pastor canario](https://mundoentrenamiento.com/salto-del-pastor-canario/)
- [EFDeportes — Actividades físicas en la naturaleza: el salto del pastor](https://www.efdeportes.com/efd149/actividades-fisicas-en-la-naturaleza-el-salto-del-pastor.htm)
- [eldiario.es — Thirty years of the Federación de Salto del Pastor Canario](https://www.eldiario.es/canariasahora/patrimonio-canarias/salto-pastor-cumple-30-anos-mayor-hazana-conservar-promover-legado_1_11644653.html)

## 3. What was built from it

`source/main/055zzzzzn-shepherds-pole.js` (POLE16). Item `pole16`, "Shepherd's Pole", made of 4 sticks and 3 fibre — no
iron in the recipe. It carries on the back beside the axe and the palo (`BW16`).

| | Value | Why |
|---|---|---|
| Shaft | 3.1 m | **[S]** within the 2–4 m range |
| Longest crossing | 4.3 m | **[G]** tuned in play; a gap wider than that is refused |
| Deepest descent | 6.2 m | **[G]** about twice the shaft, which is what riding it down buys you |
| Reach in a fight | 3.4 m | **[G]** the longest in the game; the fighting staff (`staff118`) is 2.9 |
| Breath | 9 + 1.6/m descending, 12 + 2.2/m crossing | **[G]** the pole is not free travel |
| Breaking | 7–10% past 72% of the limit | **[G]** Jessie: the pole can break. It splits, she lands on it, and she loses it |

**The two moves are PK119 moves**, registered in `PK119_MOVES` beside the vault and the mantle, not a parallel system:

- `polecross` — a gap with ground on the far side within 4.3 m and not more than a little below. She goes over it.
- `poledrop` — a lip with no far side and a floor 1.6–6.2 m down. She rides the shaft down. **[S]** This is the real
  *salto*, so it is the move that matters, not the long jump.

The jump button finds them: `pk119OnJump` is wrapped, and if she is carrying the pole and there is a gap or a drop in
front, her pole answers first, because ordinary parkour has nothing to vault onto at the edge of a barranco.

**It kills.** 034's club and palo have `cls:'fists'` and never kill a person by design. The pole does not: it has its
own `WC.pole` entry with neither flag, so a thrust with the point is a lethal attack. Jessie asked for exactly that.
That is the only advantage an eighteen-year-old has against armed men who are bigger than her, and her fear of them
stands anyway — her father could fight, and they killed him from behind.

## 4. The bone knife

`source/main/055zzzzzo-bone-blade.js` (BONE16). Item `ivuus16`, "Carved Bone Knife" — *ivuus* is Keilan for knife.

- **[S]** The islanders' cutting edge is stone or bone. Espinosa records *tabonas*, obsidian flakes, used to bleed and
  to cut. Iron blades on this island in 1495 are Castilian.
- **[G]** Bone takes a worse edge than stone and a far worse one than steel, so it is tier 1 and damage 2 against the
  Castilian hunting knife's tier 2 and damage 3. It is hers because it is hers, not because it is good.
- **It is not crafted.** There is no recipe. `BONE16.give()` puts it in her hands when her act starts, once.
- **It counts as a blade everywhere a blade is already asked for.** Its tool type is `dagger`, so COOK16's `cutPale`
  (055zzm, which wants `dagger`, `axe` or `sword`) takes it, and so do skinning and butchery and the law on a drawn
  weapon. Before this, the only blade an islander owned could not cut flesh off a Pale One, which was a bug in the
  fiction as much as in the code.

## 5. Tests

`node tests/pole-and-flesh.cjs` — 17 checks, passing on 24 December 2026: a 2.8 m barranco reads as a crossing and a
wider one is refused; a 4.5 m cliff reads as a descent and a 9 m one is refused; both moves are PK119 paths that end
where the ground is; a descent spends breath; a hard plant near the limit splits the pole and hurts her; the bone knife
is a dagger-type blade, hers, and only one is ever given.

**Played on the pad** in Lisuna's own act: `tests/her-safe-house.cjs` (PART=chase, PART=day), shots in `qa/safe-house/`.


## Where she keeps it [S Jessie, 24 Dec 2026]

> "She should have the bone and the pole from the beginning, or she has to pick it up from her house as she goes for
> Aulinai, she takes it everywhere for protection" · "And she puts it back in the same spot when she's not using, she
> also sleeps in that house" · "Make it her safe house basically lol"

The pole is not handed to Lisuna. It leans on one spot in her house, she takes it on her way out, and she puts it back
on the same spot when she is done. Her house is her safe house: she sleeps there, and that is the wall the pole stands
against. The first time, in the middle of Aulinai's wave and the chase that follows (`055zzzb`), the camera turns her
head to it and the game's own Interact prompt reads **Pick up the pole**, on Y.

**Why a spot and not a gift.** [G] Handing her the kit means something has to answer "is the player Lisuna right now?",
and in this codebase every answer to that is wrong. The first version (KIT16, now deleted) keyed off
`HH.lisunaDays.live()`, which is set only once a scripted leg of her days has run and is never set back to null, so she
would start empty-handed and Mateo would later be handed her bone knife. The deeper fault was the inventory itself: **in
the ordinary game the player is never Lisuna.** She is played inside the island act (`055zzzb`), where `inv` and
`held()` belong to the founder and the hotbar is not on the screen. A pole put in that inventory is in Mateo's pocket,
not in her hands. So the pole lives on a spot in her own house, which is only there in her act, and POLE16 draws it in
her hands and gives it her own blows (`HH.pole16.act`). The realism argument came second; the bug argument came first.

**The knife is not the pole.** [G] It is a belt knife, so she keeps it on her once she has it; three metres of Canary
pine goes back against the wall. That is the honest reading of "she puts it back".

Built in `055zzzzzr-her-safe-house.js` (SAFE16). Checks: `tests/pole-and-flesh.cjs` (27) and `tests/her-safe-house.cjs`
(on the controller, screenshots in `qa/safe-house/`).

**What the controller run proves** (24 Dec, `tests/her-safe-house.cjs`, played in her real act, shots in
`qa/safe-house/`). The first two versions of this test stood in the founder's shoes in the ordinary game and passed
while the feature did nothing where she is actually played; that is why the test now boots The Story, plays the supper
and waits for Aulinai's wave. Seen in the running game and in the pictures: her house gives the pole a spot with its
foot clear of the eave and of the tall doorway stones, and a villager standing on it is moved along the wall; on the
wave the camera turns her head to it (`facing()` 1.00 from behind her shoulder) and warm door light finds the wood; the
button inside her act's own layer reads **Y / E · Pick up the pole**; Y walks her up to it at 4.2 m/s, her hand closes
on the shaft, and `took` goes to 1 with the record saying the pole is in her hands; Aulinai waits through all of it and
is not lost; she runs on into the night with the pole drawn two-handed in her hands, frame after frame. On an open day
the button at the spot reads **Leave the pole**, Y leans it back on the same spot (to the millimetre, not where she
stood), where it is drawn leaning; RT stabs with it; a pole she broke is back on its spot once she has slept.

**Still only checked in the draw queue, not with eyes:** nothing now. The leaning pole was photographed clear of the
doorway stones on the third live run (`LEAN .172`, `OUT .75` came out of those pictures).

Not proven, and worth knowing: the harness starts The Story, so the run stands in her act with `whoWakes16.awake` and
plays at the landing rather than in her house - it tests the mechanic, not the scene. The Y press in that run went to
the canoe's own Interact, not to this one, so the pickup was driven by calling `take()`; **whether Y reaches this
prompt where another Interact competes for it is untested.** Nothing competes in her house, but that is reasoning, not
evidence. And selecting the hotbar slot did not arm the pole in that moment (`cbWeapon()` gave an axe at 2.45), so
"used like any other weapon" rests on the item and weapon-table checks, not on a swing taken in the game.

**The pole you look at.** `C117_BUILD.pole16rest` is a mesh registered once, the way `055zzzzz8-the-common.js`
registers its lamp: 3.1 m of pine tapering from a 21 mm shaft, a thicker butt, the two bindings and the bone point,
leaning 0.19 rad off vertical against the wall. It is placed with `c117TRS` at the spot, facing the way she woke, only
when the pole is actually on its spot and she is within 60 m. Nothing is placed while she carries it.

**What fires the head turn.** `055zzzb`'s `chase()` puts `pursuit16` on the body at the same moment it hands control
back (`classList.add('pursuit16')`, then `controls(true)`). SAFE16 watches for that class rather than being wired into
the scene, so **Aulinai's wave is unchanged** - no edit to `055zzzb` at all, which is the rule in CLAUDE.md section 7.
It fires once; `taught` is in the save.
