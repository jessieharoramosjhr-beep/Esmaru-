/* A true name calls home only one of the Keilan (NAMES16, 22 Dec).
   What: at a door at night (033, voices at the door), the one thing that quiets a dead voice is someone who loved them
   saying their true name. That works because of what a name is to the Keilan. Everyone has an esen, a true name given at
   their first hearth, kept inside the family, and "to say it aloud is to call that person home" (KEILAN72, 011). A dead
   Castilian, settler or other outsider was never given a name that way, so their name, said at the door, means nothing to
   what is out there. The tapping goes on. Held with the player at the bar, the night simply has to be outlasted; alone,
   the household's try at the name fails like any failed naming, and the bar comes up. Their dead still stop once they
   are buried (033: only the unburied come back as voices), and a hint says so the first time.
   Keilan voices, and the four Pale kin in the cast (Oswin, Elin, Wenna, Corran), are unchanged: 033's own naming.
   Why: Jessie, 22 Dec: "the reason that saying their names brings them back is because their names and their culture
   has so much significance. Once the Castilians or other people start to come into the mix, saying their name isn't
   going to mean shit because it might not have the same significance that it does in this culture."
   Research: [S] Jessie (above); [S] canon, KEILAN72 "names" and "esen" (011), and 033's rules for the voices.
   [G] The lines, the hint, and keeping 033's failure outcomes. Gap: no source on Guanche (Canarian aboriginal)
   naming beliefs was used: the esen is the game's own Keilan culture.
   Cost: one check when a naming is tried. Nothing per frame. Nothing saved beyond 033's own records. */
const NAMES16 = { on: true, outsiders: 0, hinted: false, err: null };
{
  const naming0 = typeof s118Naming === 'function' ? s118Naming : null;
  // A voice for one of the household's own dead (033 S118.dead) who was not of the island. Kin voices carry no sub.
  const outsider = V => { try { const d = V && V.sub && S118.dead[V.sub]; return !!(d && !d.isl); } catch (_) { return false; } };
  function useless(e, V, home, withPlayer, already) {
    const d = S118.dead[V.sub], name = d.name || V.who;
    NAMES16.outsiders++;
    const run = () => {
      s118Remember(e, 'named-' + V.id + '-' + dayCount, 'I said ' + name + '’s name at the door. It meant nothing to it.');
      if (!NAMES16.hinted) { NAMES16.hinted = true; try { toast('names16', 'A name calls home only one of the Keilan. The settlers’ dead stop when they are buried.', 7000); } catch (_) {} }
      if (withPlayer) return { line: s118Q(name + '.') + ' ' + s118L('You say it together, and again. The tapping goes on, patient, as if a name were only what people called them. In the end you lean on the bar until it moves off.', '') + ' ' + s118Q('It didn’t even stop to listen.') };
      s118Taken(e, home, false); return null;
    };
    if (already) return run();
    const r = run(); if (r) { try { storyResponse69(e, s118Tidy(r.line)); } catch (_) {} }
    return undefined;
  }
  if (naming0) {
    s118Naming = function (e, V, home, door, withPlayer, already) {
      try { if (NAMES16.on && outsider(V)) return useless(e, V, home, withPlayer, already); } catch (x) { NAMES16.err = String(x && x.message || x); }
      return naming0.apply(this, arguments);
    };
  } else NAMES16.err = 's118Naming not found';
}
