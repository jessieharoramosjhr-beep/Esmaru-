/* What reaches the dead is what matters in their own culture (NAMES16, 22 Dec).
   What: at a door at night (033, voices at the door), what quiets a dead voice is someone who loved them reaching them
   with the thing that carries the most weight where they come from.
   - The Keilan: the true name. Everyone has an esen, given at their first hearth and kept inside the family; "to say it
     aloud is to call that person home" (KEILAN72, 011). 033's own naming, unchanged.
   - Castilians, and the English and French (all Latin Christians in the 1490s): a name is not that. What carried weight
     for them was the soul: the prayers and masses said for it, which a soul in purgatory needs from the living. So the one
     who loved them kneels at the bar, prays for the soul and promises the masses owed it. Same odds and risks as 033's
     naming (most of the time with the player at the bar, half the time alone). Saying their name alone does nothing. The bar scene and the next morning's promise say prayer, not the name.
   The people a person belongs to is written into 033's record of the death (S118.dead[].folk, optional; older records
   without it read as Keilan when isl, Castilian otherwise). A hint explains the difference the first time.
   Why: Jessie, 22 Dec: "the reason that saying their names brings them back is because their names and their culture has
   so much significance. Once the Castilians or other people start to come into the mix, saying their name isn't going to
   mean shit"; then: "what's bringing them back is the significance ... It doesn't mean that they can't still be woken
   up. It's just gonna look different."
   Research (docs/LISUNA-DAYS.md §13): [S] Castilian wills of the 1400s paid for masses and prayers for the testator's
   soul (Vivanco, Death in Fifteenth-Century Castile, 2004; Portilla González 2016, the Sigüenza wills). [S] Spanish folk
   belief: the ánimas en pena come back needing prayers from the living, and rest once they get them (UGR; Folklore
   Thursday). [S] Purgatory and masses for the dead were the doctrine of all Latin Christendom then, so the English and
   French are the same. [S] canon: KEILAN72 "names" and "esen"; 033's rules. [G] the lines, the odds kept from 033, the hint.
   Gap: no source on Guanche (Canarian aboriginal) naming beliefs: the esen is the game's own Keilan culture.
   Cost: one check when a naming is tried and one when a household death is written down. Nothing per frame. */
const NAMES16 = { on: true, prayed: 0, hinted: false, err: null };
{
  const naming0 = typeof s118Naming === 'function' ? s118Naming : null, show0 = typeof s118Show === 'function' ? s118Show : null;
  const folkOf = e => { try { if (e.v.native63) return 'keilan'; const n = e.v.nc3 && e.v.nc3.nat; return n ? String(n) : 'castilian'; } catch (_) { return 'castilian'; } };
  // The people of the dead behind a voice. Kin voices (no sub) are the Pale kin of the cast: Keilan.
  const folk = V => { try { const d = V && V.sub && S118.dead[V.sub]; if (!d) return 'keilan'; return d.folk || (d.isl ? 'keilan' : 'castilian'); } catch (_) { return 'keilan'; } };
  HH.on('deathAftermath:after', function (e) {
    try { if (!e || !e.v || e === P) return; let sub; try { sub = know112Id(e); } catch (_) { sub = 'uid:' + uid68(e); }
      const d = sub && S118.dead[sub]; if (d && !d.folk) d.folk = folkOf(e); } catch (x) { NAMES16.err = String(x && x.message || x); }
  }, { id: 'claude2-names16-folk', owner: 'claude2', order: 115 });
  const her = e => e.v.sex === 'f' ? 'her' : e.v.sex === 'm' ? 'him' : 'them';
  // A Castilian's dead: prayer for the soul, with 033's odds and its risks.
  function pray(e, V, home, door, withPlayer, already) {
    const d = S118.dead[V.sub], name = d.first || d.name || V.who;
    NAMES16.prayed++;
    if (!NAMES16.hinted) { NAMES16.hinted = true; try { toast('names16', 'A true name calls home only one of the Keilan. The settlers’ dead are reached by prayer for the soul.', 7000); } catch (_) {} }
    const run = () => {
      const rec = S118.voice[V.id] || (S118.voice[V.id] = { nights: [], who: V.who, home });
      const ok = (hash72(V.id + dayCount + 'n') % 100) < (withPlayer ? 88 : 50);
      if (withPlayer && S118.prom['vigil:' + home] && S118.prom['vigil:' + home].state === 'open') s118Keep('vigil:' + home);
      if (ok) {
        rec.quiet = dayCount; rec.by = s118Cid(e) || e.v.name; rec.how = 'prayer';
        s118Remember(e, 'prayed-' + V.id, 'We prayed for ' + name + '’s soul at the door. It stopped.'); s118Regard(e, withPlayer ? 6 : 2);
        return { line: s118L(s118First(e) + ' kneels with a hand flat on the bar and starts the Paternóster for ' + name + '’s soul. On the amen the tapping stops.', '') + ' ' + s118Q(withPlayer ? 'I’ll have the masses said for you. All of them. Rest.' : '') };
      }
      if (withPlayer) { try { damagePlayer(14, 'pale at the door', door.x, door.z); } catch (_) {} return { line: s118L('The prayer is half said when the bar jumps. Something gets an arm through the gap and finds yours before you slam it.', '') + ' ' + s118Q('It didn’t want prayers. It wanted the door.') }; }
      s118Taken(e, home, false); return null;
    };
    if (already) return run();
    const r = run(); if (r) { try { storyResponse69(e, s118Tidy(r.line)); } catch (_) {} }
    return undefined;
  }
  if (naming0) {
    s118Naming = function (e, V, home, door, withPlayer, already) {
      try {
        if (NAMES16.on && folk(V) !== 'keilan') return pray(e, V, home, door, withPlayer, already);
      } catch (x) { NAMES16.err = String(x && x.message || x); }
      return naming0.apply(this, arguments);
    };
  } else NAMES16.err = 's118Naming not found';
  // The bar scene offers "Say X's name with her." For a Castilian's dead the choice is the prayer instead.
  if (show0) {
    s118Show = function (e, id, title, line, choices) {
      try {
        if (NAMES16.on && typeof id === 'string' && id.indexOf('s118-bar-dead:') === 0 && Array.isArray(choices)) {
          const V = { sub: id.slice('s118-bar-dead:'.length) }, d = S118.dead[V.sub];
          if (d && folk(V) !== 'keilan') for (const c of choices) if (c && c.id === 'name') c.text = s118Q('Pray for ' + (d.first || d.name) + '’s soul with ' + her(e) + '.');
        }
        // The morning after: the promise to stand at the door is a promise to pray, not to say the name.
        if (NAMES16.on && typeof id === 'string' && id.indexOf('s118-morning-dead:') === 0 && Array.isArray(choices)) {
          const V = { sub: id.slice('s118-morning-dead:'.length) }, d = S118.dead[V.sub];
          if (d && folk(V) !== 'keilan') for (const c of choices) if (c && c.id === 'vigil' && typeof c.fn === 'function') {
            const fn0 = c.fn; c.fn = function () { const r = fn0.apply(this, arguments); try { if (r && typeof r.line === 'string') r.line = r.line.replace('I will say the name.', 'I will pray for ' + (d.first || d.name) + '’s soul.'); } catch (_) {} return r; };
          }
        }
      } catch (x) { NAMES16.err = String(x && x.message || x); }
      return show0.apply(this, arguments);
    };
  }
}
