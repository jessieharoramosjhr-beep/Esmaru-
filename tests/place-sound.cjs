/* Every place has its own sound: houses and open ground (055zzzzzzz3 PLACE SOUND 16), played on the virtual Xbox pad in Lisuna's own house on her free day.
   Jessie, 28 Dec 2026: "start doing the sound thing, start with in the home and outside in the open".
     - in the open there is no room at all, and the reverb is not even running; in the house there is a short one
     - what is outside gets quieter and duller from the doorway to the back of the room, and again when the door is shut (heard from the game's own output)
     - she walks out through the door on the stick, and the island comes back
     - somebody behind the wall is outside, somebody in the room is not
     - a house a player builds has its own sound: planks shorter than stone; four walls without a roof are still the open
     - music goes past it
   node tests/place-sound.cjs   Picture of the walk: qa/place-sound/walk-out.png. With CLIP=file.wav the walk is also saved as sound. The boot is tests/closet.cjs. */
process.env.PART='place';process.env.OUT=process.env.OUT||'qa/place-sound';require('./closet.cjs');
