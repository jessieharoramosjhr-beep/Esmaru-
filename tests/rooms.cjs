/* The inside of the round Keilan houses (055zzzzzzh ROOM16), played on the virtual Xbox pad in Lisuna's own house on her free day.
   Jessie, 26 Dec 2026: "Omg level up the inside of that house to fit our photo/hyper realism".
     - the room is the new one, it is whole, nothing grows on its floor, and the old flat room and the old plastic door are not drawn under it
     - the light comes in at the door: shutting the door darkens the room; the hearth lights it at night and is black when it is out
     - she walks out through the door on the stick, and it lets her
     - from far off only the shell is drawn, and from farther nothing
   node tests/rooms.cjs   Pictures: qa/rooms. Look at them. The boot is tests/closet.cjs, the part is in tests/closet-parts.cjs. */
process.env.PART='rooms';process.env.OUT=process.env.OUT||'qa/rooms';require('./closet.cjs');
