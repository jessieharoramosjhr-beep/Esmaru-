/* ===================== 1.13.1 VALLE DE LA CENIZA ===================== */
/* The founding vale is called by its Castilian name, Valle de la Ceniza (the Ash Vale), everywhere the player reads it;
   Esmaru stays the island's name and Olsamel the Keilan name. Saves made before this can hold the old English name in
   text they keep (where someone was taken from, a town's name, records); it is turned into the new one as the save is read,
   and once in the settings. Nothing else in a save changes. */
const VALLE113 = { from: /Ash Vale/g, to: 'Valle de la Ceniza', n: 0 };
function valle113Fix(o, depth) {
  if (!o || typeof o !== 'object' || depth > 12) return;
  const keys = Array.isArray(o) ? null : Object.keys(o), n = keys ? keys.length : o.length;
  for (let i = 0; i < n; i++) {
    const k = keys ? keys[i] : i, v = o[k];
    if (typeof v === 'string') { if (v.indexOf('Ash Vale') >= 0) { o[k] = v.replace(VALLE113.from, VALLE113.to); VALLE113.n++; } }
    else if (v && typeof v === 'object' && !ArrayBuffer.isView(v)) valle113Fix(v, depth + 1);
  }
}
{ const old = readSave; readSave = function () { const s = old.apply(this, arguments); try { valle113Fix(s, 0); } catch (_) {} return s; }; }
try { const n0 = VALLE113.n; valle113Fix(S, 0); if (VALLE113.n > n0) saveSettings(); } catch (_) {}
try { if (typeof town !== 'undefined' && town && typeof town.name === 'string') town.name = town.name.replace(VALLE113.from, VALLE113.to); } catch (_) {}
try { const raw = localStorage.getItem('hh_meta'); if (raw && raw.indexOf('Ash Vale') >= 0) localStorage.setItem('hh_meta', raw.replace(VALLE113.from, VALLE113.to)); } catch (_) {}
