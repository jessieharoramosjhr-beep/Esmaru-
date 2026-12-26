/* ===================== v119.3 · Claude A · NC3: the English and the French ======================================================
   Jessie (29 Nov): "add English and French settlers... research the cultures of those times, who and why they would love their homes,
   and British and French penal colonies like Australia and Louisiana, and implement stuff like that". Her photographs of English
   houses are restored modern survivors; the houses here follow what they were c. 1500 (see the notes on each mesh).

   Who comes, and why (all of it from the record):
   - ENGLISH MERCHANTS. From the 1500s London and Bristol houses kept factors in the Canaries, bringing broadcloth and taking sugar,
     then wine ("sack"). They were Protestants among Catholics: the Canary Inquisition questioned them under Elizabeth.
   - NORMAN PEASANTS. The Canaries were first settled for Castile by Normans: Jean de Béthencourt sailed from La Rochelle in 1402
     and colonised the conquered islands with Norman and Gascon peasants; their surnames survive (Béthencourt > Betancor,
     Prud'homme > Perdomo).
   - HIS MAJESTY'S SEVEN-YEAR PASSENGERS. English courts transported felons to the colonies (systematically from 1718; 7 years for
     petty felony, 14 for worse, some for life). In New South Wales (1788-1868) a convict was kept by the government or ASSIGNED
     to a master; good conduct earned a TICKET OF LEAVE (work for yourself in a district), then a certificate of freedom: an
     EMANCIPIST. Runaways were BOLTERS; one, William Buckley, lived 32 years with the Wathaurong and lost his English. Island-born
     children were "currency", the English-born "sterling". Women (theft, never prostitution) went to the FEMALE FACTORY, a
     prison, workshop and marriage market. It ended because the free outnumbered the bound: the Molesworth inquiry (1837-38)
     called it akin to slavery, the Anti-Transportation League petitioned, NSW stopped in 1840, Van Diemen's Land in 1853 (and
     renamed itself Tasmania to shed the stain), Western Australia in 1868. And it took land: grants pushed onto Aboriginal
     country, frontier war, martial law at Bathurst in 1824.
   - THE COMPANY'S DEPORTEES. France deported in perpetuity, not for a term. In 1719-20 the Mississippi Company shipped salt
     smugglers, deserters, vagrants and beggars to Louisiana, and women from the Salpêtrière put on a police list as
     "prostitutes" without trial (many arrested on false pretences: Joan DeJean). Prisoners were freed on condition they married
     such women: 184 couples on one day in Paris, chained together to the port. The women made marriages and property in
     Louisiana that France would never have allowed them. The colony complained; in May 1720 the King's Council stopped sending
     vagabonds. Under the Code Noir (1724) the freed had full civil rights; Louisiana Creole grew where French, Africans and
     their children met.
   How the game plays it is in the Bible ("The English and the French"). */
const NC3 = { hits: {}, q: [] };
function nc3Hit(k) { NC3.hits[k] = (NC3.hits[k] || 0) + 1; }
function nc3S() { return P118.nc3 || (P118.nc3 = { start: dayCount, ships: 0, fired: {}, freed: 0, bolted: 0, grants: 0, league: 0, ended: 0, frEnded: 0, line: null }); }

/* ---------------------------------------------------------------- drawn houses ---------------------------------------------------
   ENGLISH, c. 1500, not as restored today:
   - timbers were limewashed with the panels or left to weather silver-grey; black-and-white is a Victorian fashion (National Trust
     on Lavenham Guildhall; Herefordshire HER: no evidence of blackened timbers before the 19th century). Medieval pictures show
     plain walls in white, yellow ochre, red ochre and grey-blue.
   - a husbandman's house was an open hall: a hearth in the middle, smoke rising through the thatch (no chimney, no upper floor),
     chimneys and glass spreading only in the Great Rebuilding after c. 1570.
   - windows were unglazed: wooden mullions set diamond-wise, closed by shutters; glass (diamond quarries in lead) only on the
     best houses.
   - thatch was cereal straw, wheat or rye, laid long and shaggy with the ears showing, fixed with hazel liggers at eaves and ridge;
     the ridge was flush (block-cut patterned ridges are rare before the 1930s); underneath, smoke-blackened.
   - a clothier's or merchant's house in a wool town (Lavenham, 15th-16th c.) was jettied, close-studded, tiled, with a chimney
     and an oriel of leaded glass: wealth shown on the street.
   NORMAN: a long low house (longère / chaumière): a plinth of flint, close vertical studs (colombes) with cob (torchis) rendered in
   lime, a thatch of wheat or rye straw, and on the ridge a band of clay planted with iris to bind it; a barn and byre under the same
   roof ("une pièce, une grange, une étable"); apple trees round it for cider. */
const NC3_SILVER = [.5, .48, .44], NC3_LIME = [.86, .84, .78], NC3_OCHRE = [.83, .7, .46], NC3_ROSE = [.84, .66, .6], NC3_GREYBLUE = [.66, .7, .72], NC3_STRAW = [.6, .52, .34], NC3_FLINT = [.42, .42, .43];
function nc3Long(M, xa, xb, z0, z1, y0, yr, seed, opts) { /* long straw: thick, shaggy, ears showing, liggers at eaves and ridge, flush ridge */
  const o = opts || {}, zm = (z0 + z1) / 2, st = o.col || NC3_STRAW, under = [.13, .11, .09]; /* smoke-blackened underside */
  M.quad([xa, y0, z1], [xb, y0, z1], [xb, yr, zm], [xa, yr, zm], M.jit(st, seed, .08)); M.quad([xb, y0, z0], [xa, y0, z0], [xa, yr, zm], [xb, yr, zm], M.jit(st, seed + 1, .08));
  M.quad([xa, yr - .3, zm], [xb, yr - .3, zm], [xb, y0 - .3, z1], [xa, y0 - .3, z1], under); M.quad([xb, yr - .3, zm], [xa, yr - .3, zm], [xa, y0 - .3, z0], [xb, y0 - .3, z0], under);
  for (const [zE, s] of [[z1, 1], [z0, -1]]) { M.box(xa, y0 - .32, Math.min(zE, zE + s * .02), xb, y0 + .02, Math.max(zE, zE + s * .02), M.jit(st, seed + 3, .1).map(c => c * .8)); /* the cut eave edge */
    for (let x = xa, i = 0; x < xb; x += .19, i++) { const u = (i * 37 + seed) % 11 / 11; M.beam([x + u * .08, yr + .05, zm], [x + (u - .5) * .12, y0 + .02, zE + s * .03], .2 + u * .1, .1, M.jit(st, seed + i, .3)); }
    for (let k = 1; k <= 2; k++) { const t = k * .13, y = y0 + (yr - y0) * t, z = zE + (zm - zE) * t; M.beam([xa + .1, y + .1, z + s * .05], [xb - .1, y + .1, z + s * .05], .045, .045, [.4, .33, .22]);
      for (let x = xa + .3; x < xb - .3; x += .55) M.beam([x, y + .1, z + s * .05], [x + .5, y + .1 + (yr - y0) * .06, z + s * .05 + (zm - zE) * .06], .03, .03, [.4, .33, .22]); } } /* liggers and cross-spars */
  M.beam([xa - .05, yr + .1, zm], [xb + .05, yr + .1, zm], .5, .18, M.jit(st, seed + 5, .1).map(c => c * .9)); for (let x = xa + .2; x < xb; x += .45) { M.beam([x, yr + .2, zm - .3], [x + .4, yr + .2, zm + .3], .03, .03, [.38, .31, .2]); M.beam([x + .4, yr + .2, zm - .3], [x, yr + .2, zm + .3], .03, .03, [.38, .31, .2]); }
  if (o.iris) { M.beam([xa, yr + .3, zm], [xb, yr + .3, zm], .55, .22, [.42, .36, .28]); for (let x = xa + .1, i = 0; x < xb; x += .16, i++) { M.beam([x, yr + .38, zm + ((i % 3) - 1) * .12], [x + .02, yr + .7, zm + ((i % 3) - 1) * .16], .04, .03, [.28, .44, .2]); if (i % 4 === 1) M.box(x - .05, yr + .66, zm - .05, x + .05, yr + .76, zm + .05, [.42, .3, .62]); } } /* the iris ridge */
  if (o.louver) { const lx = (xa + xb) / 2 + o.louver; M.box(lx - .4, yr - .1, zm - .35, lx + .4, yr + .45, zm + .35, [.32, .26, .18]); M.quad([lx - .5, yr + .45, zm - .45], [lx + .5, yr + .45, zm - .45], [lx + .5, yr + .75, zm], [lx - .5, yr + .75, zm], M.jit(st, seed + 9, .1)); M.quad([lx + .5, yr + .45, zm + .45], [lx - .5, yr + .45, zm + .45], [lx - .5, yr + .75, zm], [lx + .5, yr + .75, zm], M.jit(st, seed + 10, .1)); M.box(lx - .3, yr + .05, zm - .36, lx + .3, yr + .4, zm - .34, [.08, .07, .06]); } /* the smoke louver of an open hall */
}
function nc3Frame(M, x0, x1, ya, yb, z, nz, cols, seed, close) { /* a timber-framed face (along x) with panels: close studding or square panels; timbers limewashed or silver */
  const W = x1 - x0, tim = M.jit(NC3_SILVER, seed, .08), panel = cols, off = nz * .012;
  M.box(x0, ya, Math.min(z, z + nz * .01), x1, yb, Math.max(z, z + nz * .01), M.jit(panel, seed + 1, .04));
  M.beam([x0, ya + .08, z + off], [x1, ya + .08, z + off], .2, .14, tim); M.beam([x0, yb - .08, z + off], [x1, yb - .08, z + off], .2, .14, tim);
  if (close) { for (let x = x0 + .05; x <= x1 + .01; x += .42) M.beam([x, ya + .1, z + off], [x, yb - .1, z + off], .13, .1, M.jit(tim, x * 7, .1)); M.beam([x0, (ya + yb) / 2, z + off * .7], [x1, (ya + yb) / 2, z + off * .7], .08, .06, tim); }
  else { const n = Math.max(2, Math.round(W / 1.2)); for (let i = 0; i <= n; i++) M.beam([x0 + i * W / n, ya + .1, z + off], [x0 + i * W / n, yb - .1, z + off], i === 0 || i === n ? .22 : .15, .12, M.jit(tim, i + seed, .1)); M.beam([x0, ya + (yb - ya) * .5, z + off], [x1, ya + (yb - ya) * .5, z + off], .13, .1, tim);
    M.beam([x0 + .1, ya + .15, z + off], [x0 + W / n - .1, ya + (yb - ya) * .48, z + off], .1, .08, tim); M.beam([x1 - .1, ya + .15, z + off], [x1 - W / n + .1, ya + (yb - ya) * .48, z + off], .1, .08, tim); } /* braces */
  for (let i = 0; i < 6; i++) { const u = ((i * 41 + seed) % 100) / 100, v = ((i * 23 + seed) % 100) / 100; M.box(x0 + .2 + u * (W - .6), ya + .3 + v * (yb - ya - .6), z + off * 1.5, x0 + .2 + u * (W - .6) + .25, ya + .3 + v * (yb - ya - .6) + .15, z + off * 1.6, M.jit(panel, i + 30, .12).map(c => c * .88)); } }
function nc3FrameZ(M, z0, z1, ya, yb, x, nx, cols, seed) { /* the same on a gable face (along z), square panels */
  const D = z1 - z0, tim = M.jit(NC3_SILVER, seed, .08), off = nx * .012; M.box(Math.min(x, x + nx * .01), ya, z0, Math.max(x, x + nx * .01), yb, z1, M.jit(cols, seed + 1, .04));
  for (const y of [ya + .08, (ya + yb) / 2, yb - .08]) M.beam([x + off, y, z0], [x + off, y, z1], .14, .14, tim); const n = Math.max(2, Math.round(D / 1.2)); for (let i = 0; i <= n; i++) M.beam([x + off, ya + .1, z0 + i * D / n], [x + off, yb - .1, z0 + i * D / n], .14, i === 0 || i === n ? .22 : .15, M.jit(tim, i, .1)); }
function nc3Mullion(M, cx, cy, z, nz, w, h, glass) { /* an unglazed window: diamond-set wooden mullions and a shutter; or leaded diamond quarries */
  M.box(cx - w / 2 - .06, cy - h / 2 - .06, z, cx + w / 2 + .06, cy + h / 2 + .06, z + nz * .03, NC3_SILVER); M.box(cx - w / 2, cy - h / 2, z + nz * .03, cx + w / 2, cy + h / 2, z + nz * .035, glass ? [.32, .38, .36] : [.06, .05, .04], glass ? .08 : 0);
  if (glass) { for (let k = -6; k <= 6; k++) { const a = cx + k * .1; M.beam([a - h / 2, cy - h / 2, z + nz * .05], [a + h / 2, cy + h / 2, z + nz * .05], .012, .01, [.2, .2, .22]); M.beam([a + h / 2, cy - h / 2, z + nz * .05], [a - h / 2, cy + h / 2, z + nz * .05], .012, .01, [.2, .2, .22]); } }
  else { const n = Math.max(2, Math.round(w / .14)); for (let i = 1; i < n; i++) M.beam([cx - w / 2 + i * w / n, cy - h / 2, z + nz * .06], [cx - w / 2 + i * w / n, cy + h / 2, z + nz * .06], .05, .05, NC3_SILVER); M.box(cx + w / 2 + .02, cy - h / 2, z + nz * .04, cx + w / 2 + .02 + w * .9, cy + h / 2, z + nz * .07, M.jit([.36, .3, .22], cx * 3, .1)); } }
function nc3Hurdle(M, x0, z0, x1, z1, y, seed) { /* a wattle hurdle fence: stakes woven with hazel */
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .35)); for (let i = 0; i <= n; i++) { const t = i / n; M.beam([x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t], [x0 + (x1 - x0) * t, y + .95, z0 + (z1 - z0) * t], .05, .05, [.36, .28, .18]); }
  for (let r = 0; r < 6; r++) M.beam([x0, y + .18 + r * .13, z0], [x1, y + .18 + r * .13, z1], .06, .05, M.jit([.44, .35, .22], seed + r, .12)); }
function nc3Garden(M, x0, z0, x1, z1, y, seed) { for (let i = 0; i < 18; i++) { const u = ((i * 37 + seed) % 100) / 100, v = ((i * 61 + seed) % 100) / 100, x = x0 + u * (x1 - x0), z = z0 + v * (z1 - z0); if (i % 3 === 0) { M.beam([x, y, z], [x, y + 1.3, z], .03, .03, [.4, .32, .2]); M.box(x - .12, y + .4, z - .12, x + .12, y + 1.2, z + .12, [.26, .42, .2]); } else M.box(x - .18, y, z - .18, x + .18, y + .32, z + .18, M.jit([.24, .4, .2], seed + i, .2)); } }
/* the husbandman's hall house: open hearth, smoke louver, unglazed windows, square-panelled frame limewashed (with the timbers), long straw */
function nc3EnCotMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 11 + h.z * 7) % 97 + 97) % 97, wall = [NC3_LIME, NC3_OCHRE, NC3_LIME, NC3_GREYBLUE, NC3_ROSE][s % 5], cx = (x0 + x1) / 2, wH = 2.3;
  M.box(x0 - .1, g - .02, z0 - .1, x1 + .1, g + .35, z1 + .1, NC3_FLINT); for (let i = 0; i < 40; i++) { const u = ((i * 29) % 100) / 100; M.box(x0 + u * (h.W - .3), g + .05 + (i % 2) * .14, z1 + .08, x0 + u * (h.W - .3) + .2, g + .17 + (i % 2) * .14, z1 + .13, M.jit(NC3_FLINT, i, .4)); } /* rubble plinth (sill wall) */
  nc3Frame(M, x0, x1, g + .35, g + wH, z1, 1, wall, s, false); nc3Frame(M, x0, x1, g + .35, g + wH, z0, -1, wall, s + 3, false); nc3FrameZ(M, z0, z1, g + .35, g + wH, x0, -1, wall, s + 5); nc3FrameZ(M, z0, z1, g + .35, g + wH, x1, 1, wall, s + 6);
  const yr = g + wH + 3.7; tw3Gable(M, x0, z0, z1, g + wH, yr, M.jit(wall, s + 7), -1); tw3Gable(M, x1, z0, z1, g + wH, yr, M.jit(wall, s + 8), 1);
  M.box(cx - .6, g + .35, z1 + .01, cx + .6, g + 2.1, z1 + .03, [.06, .05, .04]); tw3DoorMesh(M, cx, g + .35, z1 + .04, 1, 1.0, 1.7); /* the cross-passage door */
  nc3Mullion(M, x0 + 1.4, g + 1.55, z1 + .02, 1, .7, .5, false); nc3Mullion(M, x1 - 1.4, g + 1.55, z1 + .02, 1, .5, .45, false);
  nc3Long(M, x0 - .45, x1 + .45, z0 - .55, z1 + .55, g + wH - .25, yr, s, { louver: -.6 });
  { const zm = (z0 + z1) / 2; for (let i = 0; i < 9; i++) M.box(x1 + .3 + (i % 3) * .36, g, z0 - .2 + Math.floor(i / 3) * .01 - .55, x1 + .62 + (i % 3) * .36, g + .32 + Math.floor(i / 3) * .3, z0 + .5, M.jit([.5, .4, .28], i + s, .2)); /* the woodpile under the eaves: faggots of brushwood for an open hearth */
    M.beam([x0 + .6, g, z0 - .25], [x0 + .9, g + 3.0, z0 - .25], .06, .06, NC3_SILVER); M.beam([x0 + 1.2, g, z0 - .25], [x0 + 1.5, g + 3.0, z0 - .25], .06, .06, NC3_SILVER); for (let y = g + .3; y < g + 3; y += .35) M.beam([x0 + .62 + (y - g) * .1, y, z0 - .25], [x0 + 1.22 + (y - g) * .1, y, z0 - .25], .04, .04, NC3_SILVER); /* a ladder left against the thatch for the thatcher */ }
  const ox = x1 + .1; M.box(ox, g, z0 + .5, ox + 1.4, g + 1.6, z1 - 1.5, [.38, .3, .2]); for (let y = g + .2; y < g + 1.6; y += .22) M.box(ox + 1.4, y, z0 + .5, ox + 1.43, y + .2, z1 - 1.5, M.jit([.42, .33, .22], y * 9, .1)); M.quad([ox, g + 2.1, z0 + .4], [ox, g + 2.1, z1 - 1.4], [ox + 1.6, g + 1.5, z1 - 1.4], [ox + 1.6, g + 1.5, z0 + .4], M.jit(NC3_STRAW, s, .1)); /* weatherboarded outshot */
  nc3Hurdle(M, x0 - 1, z1 + 1.2, x0 - 1, z1 + 4.5, g - .02, s); nc3Hurdle(M, x0 - 1, z1 + 4.5, cx - 1, z1 + 4.5, g - .02, s + 4); nc3Garden(M, x0 - .6, z1 + 1.5, cx - 1.4, z1 + 4.2, g - .02, s);
  M.beam([x1 - 1, g, z1 + 1.3], [x1 - 1, g + .7, z1 + 1.3], .55, .55, [.46, .32, .2]); M.beam([x1 - 1, g + .7, z1 + 1.3], [x1 - 1, g + .78, z1 + 1.3], .45, .45, [.36, .26, .16]); /* the ale barrel */
  return M.V; }
/* the factor's house: a merchant's jettied, close-studded house of the wool towns, limewashed ochre over timber and panel, tiled, a chimney,
   one leaded oriel (glass shown on the street), a shop board at the door, casks of sack */
function nc3PlainTiles(M, xa, xb, z0, z1, y0, yr, seed) { const zm = (z0 + z1) / 2, base = [.5, .3, .22]; M.quad([xa, y0, z1], [xb, y0, z1], [xb, yr, zm], [xa, yr, zm], base); M.quad([xb, y0, z0], [xa, y0, z0], [xa, yr, zm], [xb, yr, zm], base);
  M.quad([xa, yr - .1, zm], [xb, yr - .1, zm], [xb, y0 - .1, z1], [xa, y0 - .1, z1], TW3_DARKWOOD); M.quad([xb, yr - .1, zm], [xa, yr - .1, zm], [xa, y0 - .1, z0], [xb, y0 - .1, z0], TW3_DARKWOOD);
  for (const [zE, s] of [[z1, 1], [z0, -1]]) for (let k = 0; k < 14; k++) { const t0 = k / 14, y = y0 + (yr - y0) * t0, z = zE + (zm - zE) * t0; for (let x = xa + (k % 2) * .11, i = 0; x < xb - .1; x += .22, i++) { const moss = ((i * 13 + k * 7 + seed) % 9) === 0; M.box(x, y + .01, Math.min(z, z + s * .02) - (s > 0 ? .0 : .1), x + .2, y + .06, Math.max(z, z + s * .02) + (s > 0 ? .1 : 0), moss ? [.34, .4, .22] : M.jit(TW3_TILE2, i + k * 5 + seed, .18)); } }
  M.beam([xa, yr + .06, zm], [xb, yr + .06, zm], .2, .14, TW3_TILE2); }
function nc3EnFactorMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 3 + h.z * 5) % 97 + 97) % 97, gH = 2.6, uH = 2.4, jet = .55, col = s % 2 ? NC3_OCHRE : NC3_ROSE, cx = (x0 + x1) / 2;
  M.box(x0 - .1, g - .02, z0 - .1, x1 + .1, g + .4, z1 + .1, [.62, .55, .44]);
  nc3Frame(M, x0, x1, g + .4, g + gH, z1, 1, col, s, true); nc3Frame(M, x0, x1, g + .4, g + gH, z0, -1, col, s + 1, true); nc3FrameZ(M, z0, z1, g + .4, g + gH, x0, -1, col, s + 2); nc3FrameZ(M, z0, z1, g + .4, g + gH, x1, 1, col, s + 3);
  M.box(cx + .6, g + .4, z1 + .01, cx + 1.8, g + 1.0, z1 + .55, TW3_WOOD); M.box(cx + .6, g + 1.0, z1 + .01, cx + 1.8, g + 1.06, z1 + .6, TW3_DARKWOOD); /* the shop board let down as a counter */
  M.box(cx - 1.2, g + .4, z1 + .01, cx - .2, g + 2.2, z1 + .03, [.06, .05, .04]); tw3DoorMesh(M, cx - .7, g + .4, z1 + .04, 1, .9, 1.78); tw3Arch(M, cx - .7, g + 2.05, z1 + .06, .48, 1, NC3_SILVER, 6);
  for (const x of [x0 + .2, x1 - .2]) { M.beam([x, g + .4, z1 + .04], [x, g + gH, z1 + .04], .26, .22, NC3_SILVER); M.box(x - .2, g + gH - .5, z1, x + .2, g + gH, z1 + jet, NC3_SILVER); } /* corner posts and brackets under the jetty */
  for (let x = x0 + .25; x < x1; x += .5) M.beam([x, g + gH - .05, z1 - .3], [x, g + gH - .05, z1 + jet + .1], .14, .16, NC3_SILVER); M.box(x0 - .05, g + gH, z0 - .05, x1 + .05, g + gH + .2, z1 + jet + .05, M.jit(NC3_SILVER, s, .06)); /* joists and the moulded bressumer */
  const ya = g + gH + .2, yb = ya + uH, fz = z1 + jet; nc3Frame(M, x0, x1, ya, yb, fz, 1, col, s + 5, true); nc3Frame(M, x0, x1, ya, yb, z0, -1, col, s + 6, true); nc3FrameZ(M, z0, fz, ya, yb, x0, -1, col, s + 7); nc3FrameZ(M, z0, fz, ya, yb, x1, 1, col, s + 8);
  /* the oriel: leaded diamond quarries, the one glazed window of the street */ M.box(cx - 1.1, ya + .5, fz, cx + 1.1, ya + 1.7, fz + .45, NC3_SILVER); nc3Mullion(M, cx, ya + 1.1, fz + .45, 1, 2.0, 1.0, true); M.box(cx - 1.15, ya + .38, fz - .02, cx + 1.15, ya + .5, fz + .5, NC3_SILVER); M.box(cx - 1.2, ya + 1.7, fz - .02, cx + 1.2, ya + 1.82, fz + .52, NC3_SILVER);
  nc3Mullion(M, x0 + 1, ya + 1.2, fz + .02, 1, .5, .5, false); nc3Mullion(M, x1 - 1, g + 1.6, z1 + .02, 1, .6, .5, false);
  const yr = yb + 3.6; tw3Gable(M, x0, z0, fz, yb, yr, M.jit(col, s + 9), -1); tw3Gable(M, x1, z0, fz, yb, yr, M.jit(col, s + 10), 1);
  nc3PlainTiles(M, x0 - .35, x1 + .35, z0 - .4, fz + .4, yb - .1, yr, s);
  const chx = x0 + 1.2, chz = (z0 + fz) / 2; for (let y = yr - 1.5, k = 0; y < yr + 1.4; y += .16, k++) M.box(chx - .45, y, chz - .4, chx + .45, y + .15, chz + .4, M.jit([.6, .3, .2], k + s, .12)); M.box(chx - .52, yr + 1.4, chz - .47, chx + .52, yr + 1.55, chz + .47, [.55, .28, .19]); /* an early brick stack: the merchant's mark */
  for (let i = 0; i < 3; i++) { const bx = x1 - .6 - i * .62; M.beam([bx, g, z1 + 1.2], [bx, g + .75, z1 + 1.2], .58, .58, M.jit([.44, .3, .18], i, .1)); for (const t of [.12, .62]) M.beam([bx, g + t, z1 + 1.2], [bx, g + t + .06, z1 + 1.2], .62, .62, TW3_IRON); } /* butts of sack for London */
  tw3Cobbles(M, cx, fz + 1.8, 2.2, g - .02, s, 50); return M.V; }
/* the Crown's barracks for transported men: a long slab hut, a bark-and-shingle roof, barred slits, a bolt on the OUTSIDE of the door, a bell to call the muster */
function nc3EnHutMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x + h.z) % 97 + 97) % 97, cx = (x0 + x1) / 2, wH = 2.2;
  M.box(x0, g - .02, z0, x1, g + .15, z1, [.4, .36, .3]); for (let x = x0, i = 0; x < x1; x += .3, i++) for (const [z, n] of [[z1, 1], [z0, -1]]) M.box(x, g + .15, Math.min(z, z + n * .06), x + .29, g + wH, Math.max(z, z + n * .06), M.jit([.42, .34, .25], i + (n > 0 ? 0 : 50) + s, .16));
  for (let z = z0, i = 0; z < z1; z += .3, i++) for (const [x, n] of [[x0, -1], [x1, 1]]) M.box(Math.min(x, x + n * .06), g + .15, z, Math.max(x, x + n * .06), g + wH, z + .29, M.jit([.42, .34, .25], i + (n > 0 ? 80 : 120), .16));
  M.box(cx - .5, g + .15, z1 + .06, cx + .5, g + 2.0, z1 + .1, [.3, .23, .16]); M.beam([cx - .65, g + 1.1, z1 + .14], [cx + .65, g + 1.1, z1 + .14], .07, .05, TW3_IRON); M.box(cx + .5, g + 1.02, z1 + .1, cx + .66, g + 1.18, z1 + .18, TW3_IRON); /* the outside bolt */
  for (const x of [x0 + 1.2, x1 - 1.2]) { M.box(x - .35, g + 1.55, z1 + .06, x + .35, g + 1.8, z1 + .09, [.05, .04, .04]); for (let i = 0; i < 5; i++) M.beam([x - .28 + i * .14, g + 1.55, z1 + .12], [x - .28 + i * .14, g + 1.8, z1 + .12], .025, .025, TW3_IRON); }
  const yr = g + wH + 1.0, zm = (z0 + z1) / 2; tw3Gable(M, x0, z0, z1, g + wH, yr, [.4, .32, .23], -1); tw3Gable(M, x1, z0, z1, g + wH, yr, [.4, .32, .23], 1);
  for (const [zE, sg] of [[z1 + .3, 1], [z0 - .3, -1]]) for (let x = x0 - .3, i = 0; x < x1 + .3; x += .36, i++) M.beam([x, yr, zm], [x, g + wH - .1, zE], .34, .05, M.jit(i % 3 ? [.34, .28, .22] : [.28, .22, .17], s + i, .2)); /* bark sheets and shingles */
  M.beam([x0 - .3, yr + .05, zm], [x1 + .3, yr + .05, zm], .18, .18, [.3, .24, .17]);
  const bx = x1 + 1.2, bz = z1 + 1; M.beam([bx, g, bz], [bx, g + 2.6, bz], .14, .14, TW3_WOOD); M.beam([bx - .4, g + 2.6, bz], [bx + .4, g + 2.6, bz], .1, .1, TW3_WOOD); M.beam([bx, g + 2.55, bz], [bx, g + 2.2, bz], .26, .26, [.5, .42, .22]); /* the muster bell */
  return M.V; }
/* the Norman longère: flint plinth, close colombes with lime-rendered torchis, long straw with an iris ridge, a barn door, apple trees, a calvaire */
function nc3FrLongMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 5 + h.z * 13) % 97 + 97) % 97, wall = [NC3_LIME, NC3_OCHRE, NC3_LIME][s % 3], wH = 2.2;
  M.box(x0 - .1, g - .02, z0 - .1, x1 + .1, g + .55, z1 + .1, NC3_FLINT); for (let i = 0; i < 70; i++) { const side = i % 2, u = ((i * 31) % 100) / 100, y = g + .05 + ((i * 7) % 4) * .12, c = M.jit(i % 5 ? [.16, .16, .18] : [.7, .68, .62], i, .25); if (side) M.box(x0 + u * (h.W - .2), y, z1 + .08, x0 + u * (h.W - .2) + .14, y + .1, z1 + .13, c); else M.box(x0 + u * (h.W - .2), y, z0 - .13, x0 + u * (h.W - .2) + .14, y + .1, z0 - .08, c); } /* knapped flint and chalk */
  nc3Frame(M, x0, x1, g + .55, g + wH, z1, 1, wall, s, true); nc3Frame(M, x0, x1, g + .55, g + wH, z0, -1, wall, s + 2, true); nc3FrameZ(M, z0, z1, g + .55, g + wH, x0, -1, wall, s + 3); nc3FrameZ(M, z0, z1, g + .55, g + wH, x1, 1, wall, s + 4);
  const dx = x0 + 1.6; M.box(dx - .45, g + .55, z1 + .01, dx + .45, g + 2.05, z1 + .03, [.06, .05, .04]); tw3DoorMesh(M, dx, g + .55, z1 + .04, 1, .85, 1.5); nc3Mullion(M, dx + 1.3, g + 1.5, z1 + .02, 1, .55, .5, false);
  const bx = x1 - 1.6; M.box(bx - .9, g + .3, z1 + .02, bx + .9, g + 2.1, z1 + .07, M.jit([.38, .3, .2], s, .1)); for (let x = bx - .85; x < bx + .9; x += .18) M.beam([x, g + .32, z1 + .09], [x, g + 2.08, z1 + .09], .04, .02, [.3, .23, .15]); M.beam([bx - .88, g + .4, z1 + .1], [bx + .88, g + 2.0, z1 + .1], .08, .04, [.32, .25, .16]); /* the barn door under the same roof */
  const yr = g + wH + 3.8; tw3Gable(M, x0, z0, z1, g + wH, yr, M.jit(wall, s + 5), -1); tw3Gable(M, x1, z0, z1, g + wH, yr, M.jit(wall, s + 6), 1);
  nc3Long(M, x0 - .5, x1 + .5, z0 - .6, z1 + .6, g + wH - .3, yr, s, { iris: true });
  { const chz = (z0 + z1) / 2; for (let y = g, k = 0; y < g + wH + .4; y += .3, k++) M.box(x0 - 1.0, y, chz - .85, x0 + .1, y + .29, chz + .85, M.jit(k % 3 ? NC3_FLINT : [.62, .6, .55], k + s, .2)); /* the breast of the great hearth, wide at the foot */
    M.quad([x0 - 1.0, g + wH + .4, chz - .85], [x0 - 1.0, g + wH + .4, chz + .85], [x0 - .7, g + wH + 1.0, chz + .55], [x0 - .7, g + wH + 1.0, chz - .55], [.56, .54, .5]); /* the weathered shoulder where it narrows */
    for (let y = g + wH + 1.0, k = 0; y < yr + .7; y += .3, k++) M.box(x0 - .7, y, chz - .55, x0 + .1, y + .29, chz + .55, M.jit(k % 3 ? NC3_FLINT : [.62, .6, .55], k + s + 9, .2)); M.box(x0 - .78, yr + .7, chz - .62, x0 + .18, yr + .84, chz + .62, [.6, .58, .52]); } /* the stack, a little above the ridge */
  /* the cider orchard is planted as real trees round the house (b9_trees) */
  const cx = x0 - 2.2, cz = z0 + 1; M.box(cx - .4, g, cz - .4, cx + .4, g + .5, cz + .4, NC3_FLINT); M.beam([cx, g + .5, cz], [cx, g + 3.0, cz], .16, .16, [.6, .58, .54]); M.beam([cx - .55, g + 2.4, cz], [cx + .55, g + 2.4, cz], .14, .14, [.6, .58, .54]); /* the calvaire */
  return M.V; }

/* a Breton long house (maison longue): granite rubble rendered in lime where it was afforded, one room of 30 to 50 m² with the people at
   the hearth end and the beasts at the other behind a wooden palis, one door between them, a gable chimney, long straw roped and
   weighted on the windward side, a few small windows with shutters (glass came late to the poor in the west and the south) */
function nc3FrBretonMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 7 + h.z * 3) % 97 + 97) % 97, gran = [.56, .55, .52], wH = 2.0, cx = (x0 + x1) / 2;
  M.box(x0, g - .02, z0, x1, g + wH, z1, M.jit(gran, s, .04));
  for (let i = 0; i < 150; i++) { const side = i % 4, u = ((i * 53) % 101) / 101, v = ((i * 29) % 97) / 97, y = g + .05 + v * (wH - .3), w = .3 + ((i * 7) % 9) / 20, hh = .18 + ((i * 11) % 8) / 40, c = M.jit(gran, i, .3);
    if (side === 0) M.box(x0 + u * (h.W - w), y, z1 - .01, x0 + u * (h.W - w) + w, y + hh, z1 + .07, c); else if (side === 1) M.box(x0 + u * (h.W - w), y, z0 - .07, x0 + u * (h.W - w) + w, y + hh, z0 + .01, c); else if (side === 2) M.box(x0 - .07, y, z0 + u * (h.D - w), x0 + .01, y + hh, z0 + u * (h.D - w) + w, c); else M.box(x1 - .01, y, z0 + u * (h.D - w), x1 + .07, y + hh, z0 + u * (h.D - w) + w, c); }
  if (s % 2) M.box(x0 + .3, g + .4, z1 + .075, cx - .2, g + wH - .2, z1 + .085, M.jit(NC3_LIME, s, .05)); /* lime over part of the front */
  for (const x of [x0 + .05, x1 - .45]) for (let y = g, k = 0; y < g + wH; y += .38, k++) M.box(x - .04, y, z1 - .04, x + .44 + (k % 2) * .1, y + .36, z1 + .09, M.jit([.66, .65, .6], k + x, .08)); /* dressed quoins */
  M.box(cx - .2 - .5, g, z1 + .06, cx - .2 + .5, g + 1.85, z1 + .1, [.06, .05, .04]); M.box(cx - .85, g + 1.85, z1 + .02, cx + .45, g + 2.05, z1 + .14, [.66, .65, .6]); tw3DoorMesh(M, cx - .2, g, z1 + .1, 1, .9, 1.82); /* the one door, a granite lintel */
  nc3Mullion(M, x0 + 1.3, g + 1.2, z1 + .08, 1, .5, .55, false); M.box(x1 - 1.5, g + 1.3, z1 + .08, x1 - 1.1, g + 1.55, z1 + .1, [.06, .05, .04]); /* a slit for the byre */
  const yr = g + wH + 3.7; tw3Gable(M, x0, z0, z1, g + wH, yr, M.jit(gran, s + 3), -1); tw3Gable(M, x1, z0, z1, g + wH, yr, M.jit(gran, s + 4), 1);
  nc3Long(M, x0 - .35, x1 + .35, z0 - .45, z1 + .45, g + wH - .25, yr, s, {});
  for (let x = x0 + .5; x < x1 - .3; x += 1.1) { M.beam([x, yr + .2, (z0 + z1) / 2], [x, g + wH - .25, z0 - .5], .03, .03, [.36, .3, .2]); M.box(x - .14, g + wH - .9, z0 - .66, x + .14, g + wH - .62, z0 - .42, M.jit(gran, x * 3, .3)); } /* ropes and stones on the windward side */
  { const chz = (z0 + z1) / 2; for (let y = g + wH - .4, k = 0; y < yr + 1.0; y += .32, k++) M.box(x1 - .55, y, chz - .45, x1 + .05, y + .31, chz + .45, M.jit(gran, k + s, .2)); M.box(x1 - .62, yr + 1.0, chz - .52, x1 + .12, yr + 1.14, chz + .52, [.62, .61, .57]); }
  for (let i = 0; i < 9; i++) M.beam([x1 + .4 + (i % 3) * .2, g, z1 - 2 + i * .3], [x1 + .4 + (i % 3) * .2, g + .9, z1 - 2 + i * .3], .07, .07, [.42, .34, .22]); M.box(x1 + .3, g, z1 - 2.2, x1 + 1.3, g + .55, z1 + .5, M.jit([.5, .44, .3], s, .2)); /* the dung heap and the hurdle */
  return M.V; }
/* the house in the bourg, after the Maison de Jeanne at Sévérac (timber dated by dendrochronology to the spring of 1478): a ground floor of
   rubble stone, upper floors of timber frame filled with cob (torchis) in ochre earth and straw, each storey jettied out on beams and
   corbels, small casements, and a roof of lauzes, schist laid like fish scales, as at Conques */
function nc3FrJeanneMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x * 3 + h.z * 7) % 97 + 97) % 97, stone = [.66, .58, .44], cob = [.72, .6, .42], cx = (x0 + x1) / 2;
  M.box(x0, g - .02, z0, x1, g + 2.6, z1, M.jit(stone, s, .05)); for (let i = 0; i < 120; i++) { const side = i % 2, u = ((i * 47) % 101) / 101, v = ((i * 31) % 97) / 97, w = .3 + ((i * 7) % 8) / 18, y = g + v * 2.4, c = M.jit(stone, i, .25); if (side) M.box(x0 + u * (h.W - w), y, z1 - .01, x0 + u * (h.W - w) + w, y + .2, z1 + .06, c); else M.box(x1 - .01, y, z0 + u * (h.D - w), x1 + .06, y + .2, z0 + u * (h.D - w) + w, c); }
  M.box(cx - .55, g, z1 + .04, cx + .55, g + 2.0, z1 + .08, [.06, .05, .04]); tw3DoorMesh(M, cx, g, z1 + .08, 1, 1.0, 1.95); M.box(cx - .7, g + 2.0, z1, cx + .7, g + 2.18, z1 + .12, [.74, .66, .52]);
  const fl = (ya, jz, k) => { const fz = z1 + jz, yb = ya + 2.2; for (let x = x0 + .2; x < x1; x += .55) M.beam([x, ya - .05, fz - jz - .2], [x, ya - .05, fz + .1], .14, .16, M.jit(NC3_SILVER, x + k, .1)); /* joists out over the street */
    for (const x of [x0 + .3, x1 - .3]) M.beam([x, ya - .9, fz - jz + .02], [x, ya - .1, fz - .05], .12, .12, NC3_SILVER); /* corbels */
    M.box(x0, ya, z0, x1, yb, fz, M.jit(cob, s + k, .06)); for (let i = 0; i < 26; i++) { const u = ((i * 41 + k) % 100) / 100, v = ((i * 17 + k) % 100) / 100; M.box(x0 + .2 + u * (h.W - .8), ya + .2 + v * 1.8, fz + .005, x0 + .2 + u * (h.W - .8) + .3 + v * .3, ya + .3 + v * 1.8 + u * .2, fz + .02, M.jit([.62, .5, .34], i + k, .15)); } /* cob with straw showing */
    for (let x = x0; x <= x1 + .01; x += h.W / 4) M.beam([x, ya, fz + .015], [x + (k % 2 ? .04 : -.03), yb, fz + .015], .15, .1, M.jit(NC3_SILVER, x * 3 + k, .12)); M.beam([x0, ya + .05, fz + .02], [x1, ya + .05, fz + .02], .16, .12, NC3_SILVER); M.beam([x0, ya + 1.1, fz + .02], [x1, ya + 1.15, fz + .02], .1, .08, NC3_SILVER);
    M.beam([x0 + .1, ya + .1, fz + .02], [x0 + h.W / 4 - .1, ya + 1.05, fz + .02], .08, .06, NC3_SILVER); M.beam([x1 - .1, ya + 1.15, fz + .02], [x1 - h.W / 4 + .1, yb - .1, fz + .02], .08, .06, NC3_SILVER);
    for (const wx of [x0 + 1.3, x1 - 1.4]) { M.box(wx - .35, ya + .9, fz + .02, wx + .35, ya + 1.75, fz + .05, [.07, .06, .05]); M.box(wx - .4, ya + .85, fz + .03, wx + .4, ya + .9, fz + .1, NC3_SILVER); M.box(wx - .35, ya + .92, fz + .05, wx, ya + 1.73, fz + .08, M.jit([.48, .22, .24], s + k, .1)); } /* small casements, shutters dyed madder-red */
    return { yb, fz }; };
  const f1 = fl(g + 2.6, .55, 1), f2 = fl(f1.yb, 1.05, 2);
  const yr = f2.yb + 3.6, zm = (z0 + f2.fz) / 2; tw3Gable(M, x0, z0, f2.fz, f2.yb, yr, M.jit(cob, s + 9), -1); tw3Gable(M, x1, z0, f2.fz, f2.yb, yr, M.jit(cob, s + 9), 1);
  M.quad([x0 - .3, f2.yb - .1, f2.fz + .35], [x1 + .3, f2.yb - .1, f2.fz + .35], [x1 + .3, yr, zm], [x0 - .3, yr, zm], [.3, .3, .32]); M.quad([x1 + .3, f2.yb - .1, z0 - .35], [x0 - .3, f2.yb - .1, z0 - .35], [x0 - .3, yr, zm], [x1 + .3, yr, zm], [.3, .3, .32]);
  for (const [zE, sg] of [[f2.fz + .35, 1], [z0 - .35, -1]]) for (let k = 0; k < 12; k++) { const t = k / 12, y = f2.yb - .1 + (yr - f2.yb + .1) * t, z = zE + (zm - zE) * t; for (let x = x0 - .3 + (k % 2) * .16, i = 0; x < x1 + .3; x += .32, i++) { M.box(x, y + .02, Math.min(z, z + sg * .05) - (sg > 0 ? 0 : .14), x + .3, y + .08, Math.max(z, z + sg * .05) + (sg > 0 ? .14 : 0), M.jit([.32, .32, .34], i * 3 + k + s, .22)); M.box(x + .07, y - .01, z - .02 * sg, x + .23, y + .03, z + .08 * sg, [.26, .26, .28]); } } /* lauzes, scale over scale */
  M.beam([x0 - .3, yr + .05, zm], [x1 + .3, yr + .05, zm], .26, .18, [.3, .3, .3]); return M.V; }
/* the logis with its pigeonnier: a Gascon or Saintongeais farm-manor of limestone rubble under a render, a roof of curved canal tiles (the
   tile of the langue d'oc, south of the Loire), a round-arched gate with a buttress, and a square dovecote tower: in the 1400s and 1500s a
   dovecote was a lord's privilege, so the tower is the house's title written in stone */
function nc3FrLogisMesh(h) {
  const M = tw3Mesh(), g = h.y + 1, x0 = h.x, z0 = h.z, x1 = h.x + h.W, z1 = h.z + h.D, s = ((h.seed != null ? h.seed : h.x + h.z * 3) % 97 + 97) % 97, lime = [.86, .82, .7], rub = [.8, .74, .6], cx = (x0 + x1) / 2, wH = 4.4;
  M.box(x0, g - .02, z0, x1, g + wH, z1, M.jit(lime, s, .03)); for (let i = 0; i < 110; i++) { const side = i % 3, u = ((i * 53) % 101) / 101, v = ((i * 29) % 97) / 97, w = .25 + ((i * 7) % 9) / 22, y = g + .1 + v * (wH - .4), c = M.jit(rub, i, .2);
    if (side === 0) M.box(x0 + u * (h.W - w), y, z1 - .01, x0 + u * (h.W - w) + w, y + .18, z1 + .05, c); else if (side === 1) M.box(x0 - .05, y, z0 + u * (h.D - w), x0 + .01, y + .18, z0 + u * (h.D - w) + w, c); else M.box(x0 + u * (h.W - w), y, z0 - .05, x0 + u * (h.W - w) + w, y + .18, z0 + .01, c); } /* the render fallen away from the rubble */
  const ax = cx - .8; M.box(ax - 1.0, g, z1 - .01, ax + 1.0, g + 2.8, z1 + .5, M.jit(rub, s, .05)); M.box(ax - .7, g, z1 + .48, ax + .7, g + 2.0, z1 + .52, [.06, .05, .04]); tw3Arch(M, ax, g + 2.0, z1 + .53, .72, 1, [.86, .8, .66], 10); /* the round-arched gate */
  M.box(ax + 1.0, g, z1 + .4, ax + 1.6, g + 2.6, z1 + 1.1, M.jit(rub, s + 2, .06)); M.quad([ax + 1.0, g + 2.6, z1 + .4], [ax + 1.6, g + 2.6, z1 + .4], [ax + 1.6, g + 2.6, z1 + 1.1], [ax + 1.0, g + 2.6, z1 + 1.1], [.6, .5, .4]); /* the buttress */
  for (const [wx, wy] of [[x0 + 1.1, g + 1.4], [x1 - 1.0, g + 3.2], [cx - .8, g + 3.4]]) { M.box(wx - .26, wy - .4, z1 + .01, wx + .26, wy + .4, z1 + .04, [.07, .06, .05]); M.box(wx - .34, wy - .48, z1, wx + .34, wy + .48, z1 + .03, [.88, .84, .72]); M.beam([wx, wy - .4, z1 + .06], [wx, wy + .4, z1 + .06], .05, .05, [.88, .84, .72]); M.beam([wx - .26, wy + .05, z1 + .06], [wx + .26, wy + .05, z1 + .06], .05, .05, [.88, .84, .72]); } /* stone cross-windows */
  { const fx = x0 + 2.5, fz = z1 + .06; M.beam([fx, g, fz], [fx, g + .7, fz], .12, .1, [.6, .6, .56]); /* the fig trained on the south wall: a short leg, a fan of limbs tied flat to the masonry */
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4, L = 1.6 + (i % 2) * .5, ex = fx + Math.sin(a) * L * 1.2, ey = g + .7 + Math.cos(a) * L * 1.3; M.beam([fx, g + .7, fz], [ex, ey, fz], .06, .05, [.62, .62, .58]);
      for (let k = 1; k <= 4; k++) { const t = k / 4.5, lx = fx + (ex - fx) * t, ly = g + .7 + (ey - g - .7) * t, sd = k % 2 ? 1 : -1; M.quad([lx, ly, fz + .02], [lx + .22 * sd, ly + .05, fz + .02], [lx + .28 * sd, ly + .28, fz + .02], [lx + .04 * sd, ly + .26, fz + .02], M.jit([.3, .46, .18], i * 5 + k, .15)); if ((i + k) % 3 === 0) M.box(lx - .04, ly - .1, fz + .02, lx + .04, ly - .02, fz + .07, [.36, .2, .3]); }
      M.box(ex - .02, ey - .02, fz - .01, ex + .02, ey + .02, fz + .04, [.5, .48, .4]); } } /* figs at the nodes; the ties at the ends */
  const yr = g + wH + 1.25; tw3Gable(M, x0, z0, z1, g + wH, yr, M.jit(lime, s + 3), -1); tw3Gable(M, x1, z0, z1, g + wH, yr, M.jit(lime, s + 4), 1); tw3Teja(M, x0 - .3, x1 + .3, z0 - .4, z1 + .4, g + wH - .1, yr, s);
  const ta = x1 - 2.6, tb = x1 + .2, tc = z1 - 2.6, td = z1 + .2, tt = g + wH + 3.4; M.box(ta, g, tc, tb, tt, td, M.jit(lime, s + 5, .03)); /* the pigeonnier tower */
  for (let k = 0; k < 3; k++) { const y = g + 2 + k * 1.6; M.box(ta + .9, y, td, ta + 1.3, y + .55, td + .03, [.07, .06, .05]); }
  M.box(ta - .08, tt - 1.4, tc - .08, tb + .08, tt - 1.25, td + .08, [.88, .84, .72]); /* the string course that stops rats climbing to the birds */
  for (let i = 0; i < 6; i++) { const x = ta + .3 + i * .36; M.box(x, tt - .6, td, x + .16, tt - .44, td + .03, [.07, .06, .05]); M.box(x - .05, tt - .62, td, x + .21, tt - .58, td + .14, [.86, .82, .7]); } /* boulins and the flight ledge */
  const tcx = (ta + tb) / 2, tcz = (tc + td) / 2, tr = (tb - ta) / 2 + .3; for (const [a, b] of [[[-1, 1], [1, 1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[1, 1], [1, -1]]]) M.quad([tcx + a[0] * tr, tt, tcz + a[1] * tr], [tcx + b[0] * tr, tt, tcz + b[1] * tr], [tcx, tt + 1.6, tcz], [tcx, tt + 1.6, tcz], M.jit(TW3_TILE, a[0] + b[1] + s, .1));
  M.beam([tcx, tt + 1.6, tcz], [tcx, tt + 2.3, tcz], .06, .06, TW3_IRON); M.quad([tcx, tt + 2.25, tcz], [tcx, tt + 1.95, tcz], [tcx + .45, tt + 2.05, tcz], [tcx + .45, tt + 2.2, tcz], [.2, .2, .22]); /* the weather vane: on a dovecote, only a lord could fly one */
  return M.V; }
const NC3_STYLE = { en_cot: nc3EnCotMesh, en_factor: nc3EnFactorMesh, en_hut: nc3EnHutMesh, fr_long: nc3FrLongMesh, fr_breton: nc3FrBretonMesh, fr_jeanne: nc3FrJeanneMesh, fr_logis: nc3FrLogisMesh };

/* ------------------------------------------------------------------ people ---------------------------------------------------- */
const NC3_EN = { m: ['Thomas', 'John', 'William', 'Richard', 'Robert', 'Edward', 'Henry', 'Walter', 'Hugh', 'Ralph', 'Nicholas', 'Giles', 'Roger', 'Simon'], f: ['Agnes', 'Joan', 'Alice', 'Margery', 'Elizabeth', 'Anne', 'Cicely', 'Maud', 'Bridget', 'Margaret', 'Ellen', 'Dorothy'],
  s: ['Cole', 'Pike', 'Fletcher', 'Thatcher', 'Ward', 'Hobbes', 'Mercer', 'Turner', 'Tanner', 'Crowe', 'Wakefield', 'Pratt', 'Sawyer', 'Harrow', 'Lidgate', 'Mundy'] };
const NC3_FR = { m: ['Jean', 'Pierre', 'Guillaume', 'Nicolas', 'Jacques', 'Michel', 'Étienne', 'Gilles', 'Mathurin', 'Yves', 'Laurent', 'Denis'], f: ['Marie', 'Jeanne', 'Catherine', 'Marguerite', 'Perrine', 'Madeleine', 'Geneviève', 'Louise', 'Manon', 'Françoise', 'Anne', 'Barbe'],
  s: ['Le Breton', 'Lefebvre', 'Hébert', 'Lemoine', 'Boutin', 'Marchand', 'Fouquet', 'Langlois', 'Vasseur', 'Delamare', 'Le Goff', 'Tanguy', 'Riou', 'Morvan'] };
const NC3_CRIME_EN = { m: [['stealing a silk handkerchief', 7], ['stealing a sheep', 14], ['poaching the squire’s deer', 7], ['picking pockets at a fair', 7], ['stealing linen from a hedge', 7], ['receiving stolen goods', 14], ['breaking into a shop', 14], ['highway robbery, the rope commuted', 0]],
  f: [['stealing a gown from her mistress', 7], ['shoplifting lace', 7], ['stealing from a lodger', 7], ['receiving stolen goods', 14]] };
const NC3_CRIME_FR = { m: ['a faux-saunier: smuggling salt past the King’s gabelle', 'smuggling tobacco', 'deserting the army', 'vagrancy', 'begging without a licence', 'debt'],
  f: ['put on a police list at the Salpêtrière as “fit for the islands”, without trial', 'arrested by an inspector who took a bribe from her landlord', 'picked up in the street as a vagabond'] };
function nc3Name(N, sex, used) { for (let i = 0; i < 30; i++) { const n = live3Pick(N[sex], 'nc3n' + sex) + ' ' + live3Pick(N.s, 'nc3s'); if (!used.has(n)) { used.add(n); return n; } } return N[sex][0] + ' ' + N.s[Math.floor(Math.random() * N.s.length)]; }
function nc3Rec(e) { return e && e.v && e.v.nc3; }
function nc3Of(kind) { return villagers().filter(e => !e.dead && e.v && e.v.nc3 && (!kind || e.v.nc3.kind === kind)); }
function nc3Town(key) { return (P118.towns1193 || []).find(V => V.key === key); }
function nc3Spawn(V, x, z, r) { /* r: { name, sex, age, nat, kind, crime?, term?, master? } */
  const e = spawnMob('villager', x + (Math.random() - .5) * 3, (V ? V.y : surfaceY(Math.floor(x), Math.floor(z))) + 1, z + (Math.random() - .5) * 3); initVillager(e, { name: r.name, sex: r.sex, age: r.age, mood: r.kind === 'convict' ? 35 : 55 }); e.v.sex = r.sex;
  try { e.v.dna = randomDNA(r.sex); e.v.dna.skinRGB = [.86 + Math.random() * .06, .7 + Math.random() * .06, .6 + Math.random() * .06]; } catch (_) {}
  e.v.idn118 = { lean: 80, born: 'kastila', crown: 'foreigners', day: dayCount };
  e.v.nc3 = { nat: r.nat, kind: r.kind, crime: r.crime || null, term: r.term == null ? null : r.term, served: 0, conduct: 50, stage: r.kind === 'convict' ? 'assigned' : r.kind === 'deportee' ? 'deported' : 'free', master: r.master || null, landed: dayCount };
  try { const t = tongueOf72(e) || {}; t.first = r.nat === 'en' ? 'english' : 'french'; t.english = r.nat === 'en' ? 100 : 0; t.french = r.nat === 'fr' ? 100 : 0; t.keilan = 0; t.castilian = r.kind === 'factor' ? 55 : r.kind === 'wife' && r.nat === 'en' ? 20 : 0; storeTongue72(e, t); } catch (_) {}
  if (V) { e.v.tw3 = V.key; V.people.push(uid68(e)); } return e; }
function nc3House(V, i, n, R, style, name) { const a = i / n * 6.283 + .9, x = Math.round(V.x + Math.cos(a) * R), z = Math.round(V.z + Math.sin(a) * R), g = Math.max(SEA + 2, Math.round((p118Ground(x, z) + V.y) / 2)); const hh = tw3House(x, z, g, V.key, name + ' at ' + V.name); hh.style1193 = style; V.houses.push(hh); return hh; }
/* sites on a 256-block island: the English want a hard (a landing on the shore), the French want flat ploughland, a palenque wants the
   highest and furthest ground. Spaced 42 blocks from every other settlement rather than tw3Site's 70, which no longer fits. */
function nc3Site(kind, gap) { gap = gap || 42; const hall = town.hall ? [town.hall.cx, town.hall.cz] : [SX / 2, SZ / 2], F = P118.forest, avoid = []; let best = null;
  try { for (const h of CAMP70.homes || []) if (h.door) avoid.push([h.door.x, h.door.z, 26]); } catch (_) {}
  for (const V of [P118.forest, P118.quarters, P118.palenque1193, ...(P118.towns1193 || [])]) if (V) avoid.push([V.x, V.z, V === F ? gap + 8 : gap]);
  const sea = (x, z) => { let m = 99; for (let a = 0; a < 6.28; a += .5) for (let r = 4; r < 22; r += 3) { const g = groundY(Math.floor(x + Math.cos(a) * r), Math.floor(z + Math.sin(a) * r)); if (g <= SEA) { m = Math.min(m, r); break; } } return m; };
  for (let x = 24; x < SX - 24; x += 4) for (let z = 24; z < SZ - 24; z += 4) { const g = p118Ground(x, z); if (g <= SEA + 2) continue; if (avoid.some(([ax, az, r]) => Math.hypot(ax - x, az - z) < r)) continue; if (tcKeepOut112(x, z, 50)) continue;
    const flat = p118Flat(x, z, 14); if (flat > 2.2) continue; if (tw3Built(x, z, 18)) continue; const dh = Math.hypot(x - hall[0], z - hall[1]); if (dh < 40) continue;
    const ds = sea(x, z); let trees = 0; for (const t of treeCanopies) if (!t.felled && Math.hypot(t.x - x, t.z - z) < 14) trees++;
    const sc = kind === 'shore' ? -Math.abs(ds - 9) * 3 - flat * 8 - trees * .6 : kind === 'farm' ? (ds > 20 ? 10 : 0) - flat * 14 - trees * 1.2 - Math.abs(dh - 70) * .3 : kind === 'high' ? g * 3 + dh * .4 - flat * 4 + trees * .3 : -flat * 10 - Math.abs(dh - 55) * .5;
    if (!best || sc > best.sc) best = { x, z, g, sc }; }
  return best; }
function nc3Found(key) { const have = nc3Town(key); if (have) return have; const s = nc3Site(key === 'ingles' ? 'shore' : 'farm') || nc3Site(key === 'ingles' ? 'shore' : 'farm', 30); if (!s) { nc3Hit('nosite:' + key); return null; }
  const en = key === 'ingles', V = { key, x: s.x, z: s.z, y: s.g, name: en ? 'Botolph’s Hard' : 'Grainville', founded: dayCount, people: [], houses: [] }; (P118.towns1193 ||= []).push(V);
  if (en) { nc3House(V, 0, 5, 12, 'en_factor', 'The factor’s house'); nc3House(V, 1, 5, 12, 'en_cot', 'A cottage'); nc3House(V, 2, 5, 12, 'en_cot', 'A cottage'); }
  else { nc3House(V, 0, 4, 11, 'fr_logis', 'The logis'); nc3House(V, 1, 4, 11, 'fr_long', 'A longère'); nc3House(V, 2, 4, 11, 'fr_jeanne', 'The house in the bourg'); }
  try { V.fire = p118Fire(s.x, s.z, s.g); } catch (_) {} nc3Hit('found:' + key); return V; }
function nc3Barracks(V, women) { /* the Crown's barracks (and the women's house, the island's female factory) at the English town */ const k = women ? 'factory' : 'barracks'; if (V[k]) return V[k];
  const hh = nc3House(V, women ? 4 : 3, 5, 12, 'en_hut', women ? 'The women’s house' : 'The Crown’s barracks'); V[k] = hh; return hh; }
function nc3Bed(e, h) { try { const b = (h.beds || [])[0]; if (b) e.v.home = b; } catch (_) {} }

/* ------------------------------------------------------------------ ships --------------------------------------------------------- */
function nc3Panel(fn) { NC3.q.push(fn); }
HH.on('tick:after', function () { try { if (!NC3.q.length || inMenu || paused) return; if (typeof CINE84 !== 'undefined' && CINE84.on) return; if (typeof HR3 !== 'undefined' && HR3.hold) return; const f = NC3.q.shift(); f(); } catch (err) { live3Err('nc3Panel', err); } }, { id: 'live3/nc3panel', owner: 'claudeA', order: 30420 });
function nc3Land() { try { return landing72(); } catch (_) { return { x: P.x, y: P.y, z: P.z }; } }
function nc3Merchants() { const V = nc3Found('ingles'); if (!V) return; const H = V.houses; const list = [['Edmund Hale', 'm', 44, 'factor', 0], ['Margery Hale', 'f', 38, 'wife', 0], ['Walter Crowe', 'm', 31, 'factor', 1], ['Hugh Barlow', 'm', 15, 'apprentice', 2]];
  for (const [name, sex, age, kind, hi] of list) { if (villagers().some(o => o.v && o.v.name === name)) continue; const e = nc3Spawn(V, V.x, V.z, { name, sex, age, nat: 'en', kind }); nc3Bed(e, H[hi] || H[0]); }
  p118Log('Botolph’s Hard: two factors of a London house have taken a landing on the far shore, to buy sugar and the island’s wine and sell English broadcloth. The Crown’s terms for foreigners hold: they hear Mass at Santa María. The prayer book stays in the factor’s chest.'); crier('English merchants have come ashore to trade: cloth for wine.'); nc3Hit('merchants'); }
function nc3Colons() { const V = nc3Found('frances'); if (!V) return; const H = V.houses; const list = [['Guillaume Prud’homme', 'm', 40, 'colon', 1], ['Perrine Prud’homme', 'f', 36, 'colon', 1], ['Jean Béthencourt', 'm', 29, 'colon', 0], ['Marie Béthencourt', 'f', 25, 'colon', 0], ['Nicolas Duval', 'm', 52, 'colon', 2], ['Jeanne Duval', 'f', 16, 'colon', 2]];
  for (const [name, sex, age, kind, hi] of list) { if (villagers().some(o => o.v && o.v.name === name)) continue; const e = nc3Spawn(V, V.x, V.z, { name, sex, age, nat: 'fr', kind }); nc3Bed(e, H[hi] || H[0]); }
  try { const a = villagers().find(o => o.v.name === 'Guillaume Prud’homme'), b = villagers().find(o => o.v.name === 'Perrine Prud’homme'), c = villagers().find(o => o.v.name === 'Jean Béthencourt'), d = villagers().find(o => o.v.name === 'Marie Béthencourt'); for (const [x, y] of [[a, b], [c, d]]) if (x && y) { x.v.partner66 = uid68(y); y.v.partner66 = uid68(x); x.v.spouse = y.v.name; y.v.spouse = x.v.name; } } catch (_) {}
  p118Log('Grainville: Norman and Gascon peasants have come under a grant from the Crown, as Normans first settled these islands for Castile. A Gascon logis with a dovecote, a Norman longère with iris on its ridge, a house of cob and lauzes. They have planted apple pips.'); crier('French settlers have taken land at Grainville.'); nc3Hit('colons'); }
function nc3Transport(n) { /* a London transport: the law decides where they go */ const S = nc3S(), law = (P118.law || {}).penal; if (law === 'refuse' || S.ended) return;
  const V = nc3Found('ingles'); if (!V) return; const L = nc3Land(), used = new Set(villagers().map(o => o.v && o.v.name)), out = []; const bar = nc3Barracks(V, false), fac = nc3Barracks(V, true);
  for (let i = 0; i < n; i++) { const sex = i === n - 1 ? 'f' : 'm', [crime, yrs] = live3Pick(NC3_CRIME_EN[sex], 'nc3crime' + sex), age = 17 + Math.floor(Math.random() * 22), name = nc3Name(NC3_EN, sex, used);
    const master = law === 'crown' ? 'crown' : (i % 2 === 0 ? 'you' : 'lerma'); const e = nc3Spawn(null, L.x, L.z, { name, sex, age, nat: 'en', kind: 'convict', crime, term: yrs ? yrs * YEAR : Infinity, master });
    e.v.nc3.years = yrs || 'life'; nc3Bed(e, sex === 'f' ? fac : bar); if (sex === 'f') { e.v.nc3.factory = 1; e.v.tw3 = 'ingles'; V.people.push(uid68(e)); } else if (master === 'lerma') e.v.tw3 = 'kastila'; else if (master === 'crown') { e.v.tw3 = 'ingles'; V.people.push(uid68(e)); } out.push(e); }
  S.ships++; const d = out.map(e => e.v.name.split(' ')[0] + ' (' + (e.v.nc3.years === 'life' ? 'life' : e.v.nc3.years + ' years') + ', ' + e.v.nc3.crime + ')');
  p118Log('A transport from London landed ' + n + ' of His Majesty’s passengers: ' + d.join('; ') + '. ' + (law === 'crown' ? 'They go to the Crown’s barracks and gangs.' : 'Half are assigned to you, half to masters at Santa María.') + ' The woman goes to the women’s house.');
  crier('A convict transport is in. ' + n + ' landed, under sentence.'); nc3Hit('transport'); }
function nc3Deportees() { const S = nc3S(), law = P118.law || {}; if (law.deport === 'refuse' || S.frEnded) return; const V = nc3Found('frances'); if (!V) return; const L = nc3Land(), used = new Set(villagers().map(o => o.v && o.v.name)), men = [], women = [];
  if (!V.houses.some(h => h.style1193 === 'fr_breton')) nc3House(V, 3, 4, 11, 'fr_breton', 'A long house');
  for (let i = 0; i < 3; i++) { const e = nc3Spawn(V, L.x, L.z, { name: nc3Name(NC3_FR, 'm', used), sex: 'm', age: 19 + Math.floor(Math.random() * 20), nat: 'fr', kind: 'deportee', crime: live3Pick(NC3_CRIME_FR.m, 'frcm'), term: Infinity }); men.push(e); nc3Bed(e, V.houses[3] || V.houses[0]); }
  for (let i = 0; i < 3; i++) { const e = nc3Spawn(V, L.x, L.z, { name: nc3Name(NC3_FR, 'f', used), sex: 'f', age: 16 + Math.floor(Math.random() * 12), nat: 'fr', kind: 'fille', crime: live3Pick(NC3_CRIME_FR.f, 'frcf'), term: Infinity }); women.push(e); nc3Bed(e, V.houses[2] || V.houses[0]); }
  if (law.wed === 'forced') { for (let i = 0; i < 3; i++) nc3Marry(women[i], men[i], 'at the landing, by order, as the Company married them in Paris'); }
  S.frShips = (S.frShips || 0) + 1; p118Log('The Company’s ship from Le Havre landed three men deported for life (' + men.map(e => e.v.nc3.crime.split(':')[0]).join(', ') + ') and three women off a Paris police list. ' + (law.wed === 'forced' ? 'They were married at the landing, man to woman, by order.' : 'The women will choose their own husbands, or none.'));
  crier('The French ship is in: deportees, for life.'); nc3Hit('deportees'); }
function nc3Marry(a, b, how) { if (!a || !b) return; a.v.partner66 = uid68(b); b.v.partner66 = uid68(a); a.v.spouse = b.v.name; b.v.spouse = a.v.name; try { b.v.home = a.v.home || b.v.home; } catch (_) {} try { remember68(a, 'nc3wed', 'Married ' + b.v.name + ' ' + how + '.', 0); } catch (_) {} nc3Hit('wed'); }

/* ------------------------------------------------------------------ decisions ----------------------------------------------------- */
function nc3AskPenal() { nc3Panel(() => panel70('A transport from London',
  '<p>' + htmlText67('A ship of transported felons asks leave to land: His Majesty’s seven-year passengers, as the colonists call them. Most were sentenced for petty theft (a handkerchief, a sheep, linen off a hedge); a few for fourteen years; one for life, the rope commuted. The Crown will pay for their keep and lend them out as labour.') + '</p>' +
  '<p class="small">' + htmlText67('In New South Wales a convict was kept by the government or assigned to a master. Good conduct earned a ticket of leave, then a certificate of freedom; the freed were called emancipists, their island-born children currency. The women went to a female factory, part prison, part workshop, part marriage market.') + '</p>',
  [['nc3pAssign', 'Assign them to masters', () => { P118.law.penal = 'assign'; closePanel(); nc3Transport(5); }], ['nc3pCrown', 'Keep them in the Crown’s gangs', () => { P118.law.penal = 'crown'; closePanel(); nc3Transport(5); }], ['nc3pNo', 'Turn the ship away', () => { P118.law.penal = 'refuse'; closePanel(); p118Log('The convict transport was turned away. It sailed on for another colony.'); }]])); }
function nc3AskDeport() { nc3Panel(() => panel70('The Company’s ship from Le Havre',
  '<p>' + htmlText67('The Company of the West sends men deported for life (salt smugglers, deserters, vagrants) and women taken from the Salpêtrière on a police list marked “fit for the islands”. Most were never tried; some were arrested for a bribe. In Paris the Company married prisoners to such women at the church door and chained them together to the port.') + '</p>' +
  '<p class="small">' + htmlText67('France deported in perpetuity, not for a term like the English. The women of the Louisiana ships made marriages and property there that France would never have allowed them (Joan DeJean). In May 1720 the King’s Council stopped sending vagabonds after the colony complained.') + '</p>',
  [['nc3dFree', 'Land them; the women choose', () => { P118.law.deport = 'land'; P118.law.wed = 'free'; closePanel(); nc3Deportees(); }], ['nc3dForced', 'Land them and marry them, as the Company does', () => { P118.law.deport = 'land'; P118.law.wed = 'forced'; closePanel(); nc3Deportees(); }], ['nc3dNo', 'Turn the ship away', () => { P118.law.deport = 'refuse'; closePanel(); p118Log('The French ship was turned away.'); }]])); }
function nc3AskInquiry() { const S = nc3S(); S.inquiry = dayCount; nc3Panel(() => panel70('A commissioner’s letter',
  '<p>' + htmlText67('The Crown’s commissioner has read the muster rolls and written home: transportation as it is worked here is slavery in all but name. The assigned are lent and traded like beasts; the free are learning to live by bound labour; the women’s house is a market. He recommends it end.') + '</p><p class="small">' + htmlText67('So said the Molesworth committee of 1837-38. Transportation to New South Wales stopped in 1840.') + '</p>',
  [['nc3iOk', 'Go on', () => closePanel()]])); nc3Hit('inquiry'); }
function nc3AskLeague() { const S = nc3S(); nc3Panel(() => panel70('The League’s petition',
  '<p>' + htmlText67('Emancipists, the currency children of convicts and free settlers have formed a league against transportation. They want no more convict ships: the stain of the hulks on every name, wages driven down by men who cannot refuse work, a gaol for the Crown’s worst. The masters want their labour.') + '</p><p class="small">' + htmlText67('The Anti-Transportation League petitioned until the Colonial Office gave way: Van Diemen’s Land took its last convicts in 1853 and renamed itself Tasmania to shed the stain; Western Australia was last, in 1868.') + '</p>',
  [['nc3lSign', 'Sign: end transportation', () => { closePanel(); nc3End('the League’s petition, signed by the heir'); }], ['nc3lNo', 'Refuse: the ships keep coming', () => { closePanel(); S.league++; S.leagueDay = dayCount; p118Log('The heir refused the League’s petition. The free settlers will not let it rest.'); }]])); nc3Hit('league'); }
function nc3End(why) { const S = nc3S(); if (S.ended) return; S.ended = dayCount; P118.law.penal = 'refuse'; const V = nc3Town('ingles');
  if (V) { const old = V.name; V.name = 'Saint Botolph’s'; if (V.barracks) V.barracks.name = 'The free school at ' + V.name; p118Log('Transportation has ended (' + why + '). No more convict ships. ' + old + ' takes the name Saint Botolph’s, as a gaol colony renames itself to shed the stain; the barracks become a free school. Those still under sentence serve it out.'); }
  crier('No more convict ships. Transportation is ended.'); nc3Hit('ended'); }
function nc3AskLine() { const S = nc3S(); S.line = 'asked'; nc3Panel(() => panel70('Where the grants end',
  '<p>' + htmlText67('The surveyor has run the emancipists’ land grants up the ravine toward the wet woods. The Keilan of Olvunsa gather and hunt there. To the surveyor’s chain the land is empty.') + '</p><p class="small">' + htmlText67('In New South Wales grants to settlers and emancipists ran onto Aboriginal country; the Wiradjuri fought back, and in 1824 the governor put the Bathurst plains under martial law.') + '</p>',
  [['nc3gRavine', 'Draw the line at the ravine', () => { S.line = 'ravine'; closePanel(); p118Log('The heir drew the grant line at the ravine. The emancipists grumble; the wet woods stay Keilan.'); }], ['nc3gRun', 'Let the grants run', () => { S.line = 'run'; closePanel(); p118Log('The grants run into the wet woods. Fences go up across Keilan paths.'); try { if (P118.pact && !P118.pact.broken && typeof pc3Break === 'function') pc3Break('the grant line ran into the wet woods'); } catch (_) {} }]])); nc3Hit('line'); }

/* ------------------------------------------------------------------ a sentence, day by day ------------------------------------------
   Scaled to the game's own calendar (YEAR days to a year), as people age here: a ticket of leave after 4 years of a 7, 6 of a 14, 8 of a
   life sentence, with good conduct (the NSW rules of 1821); a certificate of freedom at the end of a term. The freed (emancipists) may ask
   for a grant of land. Conduct rises with work and rations and falls with the lash. */
function nc3TicketAt(r) { return r.years === 'life' ? 8 * YEAR : r.years >= 14 ? 6 * YEAR : 4 * YEAR; }

function nc3Run(e, why) { const r = nc3Rec(e), F = P118.forest, S = nc3S(); if (!r || !F || r.stage === 'bolted') return;
  const bad = nc3Deeds(e); if (bad) { r.conduct = Math.max(0, r.conduct - 15); p118Log(e.v.name + ' ran for the wet woods. The Keilan turned him back at the first ford: they knew him, ' + bad + '. He was flogged at the barracks.'); nc3Hit('turnedBack'); return; }
  r.stage = 'bolted'; r.bolted = dayCount; S.bolted++; F.people.push(uid68(e)); e.v.tw3 = null; try { e.x = F.x + (Math.random() - .5) * 8; e.z = F.z + (Math.random() - .5) * 8; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; } catch (_) {}
  const kept = P118.pact && !P118.pact.broken && P118.pact.runaway; r.hiddenByOlv = !!kept;
  p118Log(e.v.name + ' bolted (' + why + ') and went into the wet woods. ' + (kept ? 'The pact says runaways are handed back. Olvunsa says it has seen no Englishman.' : 'Olvunsa took him in.') + ' A bolter, as the colonists say.');
  try { remember68(e, 'nc3bolt', 'Ran from the ' + (r.master === 'lerma' ? 'Castilian’s fields' : 'gang') + ' into the wet woods. They fed me.', 0); } catch (_) {} nc3Hit('bolt'); }
function nc3Deeds(e) { const r = nc3Rec(e) || {}; if (r.fenceWar) return 'he rode with the fence party'; if (r.grantWet) return 'his fence crossed their paths'; try { const m = (e.v.mem68 || e.v.mem || []); if (m.some && m.some(x => x && /keilan/i.test(String(x.t || x.text || '')) && /hit|beat|struck|took/i.test(String(x.t || x.text || '')))) return 'he had struck one of them'; } catch (_) {} return null; }
function nc3Daily() { const S = nc3S(), L = P118.law || (P118.law = {}); if (!hr3Heir()) return; if (!S.start) S.start = dayCount; const d = dayCount - S.start;
  const once = (k, f) => { if (S.fired[k]) return; S.fired[k] = dayCount; try { f(); } catch (err) { live3Err('nc3:' + k, err); } };
  if (d >= 0) once('merchants', nc3Merchants); if (d >= 1) once('colons', nc3Colons); if (d >= 3) once('askPenal', nc3AskPenal); if (d >= 5) once('askDeport', nc3AskDeport);
  if (d >= 9 && L.penal && L.penal !== 'refuse' && !S.ended && (d - 3) % 6 === 0) nc3Transport(4);
  if (d >= 11 && L.deport === 'land' && !S.frEnded) once('fr2', () => { nc3Deportees(); S.frEnded = dayCount; p118Log('Word from France: in May the King’s Council stopped the sending of vagabonds and deportees to the colonies, after the colonists complained of what the ships brought. There will be no more.'); });
  if (d >= 12) once('line', nc3AskLine); if (L.penal && L.penal !== 'refuse' && !S.ended && (S.ships >= 3 || d >= 20)) once('inquiry', nc3AskInquiry);
  if (S.inquiry && !S.ended && L.penal !== 'refuse' && dayCount - S.inquiry >= 6 && (!S.leagueDay || dayCount - S.leagueDay >= 6)) { if (S.league >= 2) nc3End('the Crown, after the colony would not stop petitioning'); else if (!S.leagueAsk || S.leagueAsk !== dayCount) { S.leagueAsk = dayCount; S.leagueDay = dayCount; nc3AskLeague(); } }
  for (const e of nc3Of()) { const r = e.v.nc3; if (r.stage === 'assigned' || r.stage === 'ticket') { r.served++;
      const cruel = r.master === 'lerma' && Math.random() < .12, hungry = (typeof stockCount === 'function' && stockCount('bread') + stockCount('fish') + stockCount('meat') < 2);
      r.conduct = Math.max(0, Math.min(100, r.conduct + (cruel ? -9 : 0) + (hungry ? -2 : 1)));
      if (cruel) { try { remember68(e, 'nc3lash', 'Twenty-five lashes at Santa María for answering back.', 0); e.v.mood = Math.max(0, (e.v.mood || 40) - 15); } catch (_) {} if (Math.random() < .5) p118Log(e.v.name + ' was flogged at Santa María on his master’s word.'); }
      if (r.stage === 'assigned' && r.conduct < 30 && Math.random() < .08) { nc3Run(e, 'after the lash'); continue; }
      if (r.stage === 'assigned' && r.served >= nc3TicketAt(r) && r.conduct >= 55) { r.stage = 'ticket'; r.ticket = dayCount; p118Log(e.v.name + ' has a ticket of leave: free to work for wages and live where he likes in the district, reporting to the muster.'); nc3Hit('ticket'); }
      if (r.term !== Infinity && r.served >= r.term) { r.stage = 'free'; r.freed = dayCount; S.freed++; r.master = null; p118Log(e.v.name + ' has served the sentence and holds a certificate of freedom: an emancipist.'); nc3Hit('freed'); } }
    if (r.factory && !e.v.partner66 && (e.v.age ?? 30) >= 16) { r.courted = (r.courted || 0) + 1; if (r.courted >= 3 && Math.random() < .35) { const pool = villagers().filter(o => !o.dead && o !== e && sexOf(o) === 'm' && !o.v.partner66 && (o.v.age ?? 30) >= 18 && (o.v.age ?? 30) < 60 && !o.v.native63 && (nc3Rec(o) ? nc3Rec(o).stage !== 'assigned' && nc3Rec(o).stage !== 'bolted' : o.v.tw3 === 'kastila'));
        const m = pool[(Math.random() * pool.length) | 0]; if (m) { nc3Marry(e, m, 'out of the women’s house'); r.factory = 0; if (r.stage === 'assigned') r.stage = 'ticket'; p118Log(m.v.name + ' came to the women’s house looking for a wife and chose ' + e.v.name + '. Marriage takes her out; her sentence goes on in his house.'); } } }
    if (r.kind === 'fille' && !e.v.partner66 && L.wed !== 'forced' && Math.random() < .12) { const pool = villagers().filter(o => !o.dead && o !== e && sexOf(o) === 'm' && !o.v.partner66 && (o.v.age ?? 30) >= 18 && !o.v.native63);
      pool.sort((a, b) => ((b.v.tw3 === 'kastila') + (nc3Rec(b) && nc3Rec(b).kind === 'colon')) - ((a.v.tw3 === 'kastila') + (nc3Rec(a) && nc3Rec(a).kind === 'colon'))); const m = pool[0]; if (m) { nc3Marry(e, m, 'by her own choice'); p118Log(e.v.name + ', off the Paris list, chose her own husband: ' + m.v.name + '.'); } }
    if ((r.kind === 'fille') && e.v.partner66 && !r.land && dayCount - (r.landed || dayCount) >= 10) { r.land = dayCount; p118Log(e.v.name + ' holds land and a house in her own name now, as the Louisiana wives did: things France would never have let a woman off the Salpêtrière list have.'); nc3Hit('filleLand'); }
    if (r.stage === 'free' && r.kind === 'convict' && !r.grant && dayCount - r.freed >= 2) { r.grant = dayCount; S.grants++; r.grantWet = S.line === 'run'; p118Log(e.v.name + ', emancipist, was granted thirty acres' + (S.line === 'run' ? ' up in the wet woods.' : S.line === 'ravine' ? ' below the ravine.' : '.') + ' Free men work their own land.'); nc3Hit('grant'); }
    if (r.stage === 'bolted' && P118.forest) { try { const t = tongueOf72(e); if (t) { t.keilan = Math.min(100, (t.keilan || 0) + 3); t.english = Math.max(20, (t.english || 100) - (dayCount - r.bolted > 3 * YEAR ? 2 : 0)); storeTongue72(e, t); if (t.keilan >= 60 && !r.buckley) { r.buckley = dayCount; p118Log(e.v.name + ', who bolted, now speaks Keilan better than English, and the Keilan have given him a name. William Buckley lived thirty-two years with the Wathaurong and had forgotten his English when he walked back.'); } } } catch (_) {} } }
  nc3FenceDaily(); }
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { nc3Daily(); } catch (err) { live3Err('nc3Daily', err); } return r; }; }

/* ------------------------------------------------------------------ the fence war (playable) -------------------------------------------
   When the grants run into the wet woods: fences across Keilan paths, a hut burned and sheep speared, and a choice. Ride with the
   settlers' party (the Keilan war party fights you), stand with Olvunsa (the settlers' party, led by the surveyor, fights you), go and
   parley, or proclaim martial law as the governor did at Bathurst in 1824. After martial law the Keilan come to make peace, as
   Windradyne walked to Parramatta in December 1824 with the word Peace on his hat. Fighters knock down rather than die; the dead of a
   frontier war are reported, and remembered. */
const NC3_KNAMES = ['Tenesor', 'Bentagay', 'Acaymo', 'Guayasen', 'Ayoze', 'Itahisa', 'Tamonante', 'Abenchara'];
function nc3FenceDaily() { const S = nc3S(), F = P118.forest; if (S.line !== 'run' || !F) return; const W = S.fw || (S.fw = { phase: 'fences', day: dayCount });
  if (W.phase === 'fences' && dayCount - W.day >= 2) { W.phase = 'raid'; W.day = dayCount; const V = nc3Town('ingles') || nc3Town('kastila'); W.x = F.x + ((V ? V.x : F.x + 30) - F.x) * .45; W.z = F.z + ((V ? V.z : F.z) - F.z) * .45;
    p118Log('At the head of the ravine a grant-holder’s hut was burned in the night and his sheep speared where the fence crossed the Keilan path. He walked into town with nothing.'); crier('Trouble at the grants: a hut burned, sheep speared.'); nc3Panel(nc3AskFence); nc3Hit('fenceRaid'); }
  if (W.phase === 'martial') { if (dayCount - W.day >= 4) { W.phase = 'peaceWalk'; W.day = dayCount; for (const u of (W.hid || [])) { const o = villagers().find(x => uid68(x) === u); if (o) o.hidden = false; } p118Log('Martial law is lifted. In Olvunsa there are fewer people than there were.'); nc3Panel(nc3AskPeace); }
    else { const L = ['A party of horse went up the ravine at dawn and came back after dark. Nobody in the town will say what they found.', 'Two Keilan women were brought in, roped, and sent back up the hill at night by the friar.', 'The surveyor’s men say the woods are quiet now. The Keilan say the woods are full of the dead.', 'A Keilan boy was shot at the spring. The grant-holders call it a skirmish.']; p118Log(L[(dayCount - W.day) % L.length]); } }
  if (W.fight) nc3FightCheck(); }
function nc3AskFence() { const S = nc3S(), W = S.fw; panel70('The fence war',
  '<p>' + htmlText67('The grant-holders want a party to go up and “teach them”. Olvunsa sends word that the fence is across the path to their dead, and the next fence will burn too.') + '</p><p class="small">' + htmlText67('On every Australian frontier the same thing happened: grants were surveyed onto country the Crown called empty; the owners speared stock and burned huts; settlers formed parties; governors sometimes declared martial law.') + '</p>',
  [['nc3fSettle', 'Ride with the settlers’ party', () => { closePanel(); nc3Fight('settlers'); }], ['nc3fKeilan', 'Stand with Olvunsa against the party', () => { closePanel(); nc3Fight('keilan'); }], ['nc3fParley', 'Go up and parley', () => { closePanel(); W.phase = 'parley'; W.parleyDay = dayCount; p118Log('The heir will go up to Olvunsa to parley. Go to the forest village.'); crier('The heir goes up to talk.'); }], ['nc3fMartial', 'Proclaim martial law', () => { closePanel(); nc3Martial(); }]]); }
function nc3Fight(side) { const S = nc3S(), W = S.fw, F = P118.forest, n = 4, out = []; W.phase = 'fight'; W.side = side; W.fight = { t: cbNow ? cbNow() : 0, day: dayCount, foes: [] };
  const used = new Set(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = W.x + Math.cos(a) * 4, z = W.z + Math.sin(a) * 4;
    let g; if (side === 'settlers') { const kn = (F.people.map(u => villagers().find(o => uid68(o) === u)).filter(o => o && sexOf(o) === 'm' && (o.v.age ?? 30) >= 16 && (o.v.age ?? 30) < 50).map(o => o.v.name.split(' ')[0])); const nm = (kn[i] || NC3_KNAMES[i]) + ' of Olvunsa'; g = spawnFighter(x, z, nm, 'fight', 40, 6); }
    else { const nm = i === 0 ? 'The surveyor' : nc3Name(NC3_EN, 'm', used) + ', grant-holder'; g = spawnFighter(x, z, nm, 'fight', 44, 2); }
    g.nc3fw = 1; W.fight.foes.push(g); out.push(g); }
  p118Log(side === 'settlers' ? 'The heir rode up the ravine with the grant-holders. At the burned fence the Keilan were waiting.' : 'The heir went up ahead of the settlers’ party and stood at the fence with the Keilan. The surveyor did not stop.');
  crier(side === 'settlers' ? 'The heir rides with the fence party.' : 'The heir stands with Olvunsa against the fence party.'); try { toast('nc3fw', 'The fence war: at the head of the ravine (' + dirTo(W.x, W.z) + ').', 6000); } catch (_) {} nc3Hit('fight:' + side); }
function nc3FightCheck() { const S = nc3S(), W = S.fw, f = W.fight; if (!f) return; const down = f.foes.filter(g => g.dead || (g.outlaw && g.outlaw.ko > 0) || !ents.includes(g)).length, all = f.foes.length, far = Math.hypot(P.x - W.x, P.z - W.z) > 70;
  if (down < all && !(dayCount - f.day >= 2)) return; const won = down === all && !far; W.fight = null; W.phase = 'after'; for (const g of f.foes) { try { g.dead = true; } catch (_) {} }
  if (W.side === 'settlers') { if (won) { S.line = 'run'; p118Log('The Keilan war party was beaten off at the fence. Two of them were carried home and did not wake. The fences stand.'); try { addStandings({ settlers: 4, originals: -10, crown: 2 }, 'rode with the fence party', { public: true }); if (P118.pact && !P118.pact.broken) pc3Break('rode against them at the fence'); } catch (_) {} for (const o of villagers()) if (o.v.native63) try { remember68(o, 'nc3fw', 'The heir rode with the men who fenced the path to our dead.', 0); } catch (_) {} }
    else p118Log('The fence party came back without the heir and without the fence. The Keilan pulled it down and left the posts in a ring.'); }
  else { if (won) { S.line = 'ravine'; p118Log('The settlers’ party broke at the fence: the heir stood there with the Keilan. The grants are pulled back below the ravine. The grant-holders have not forgiven it.'); try { addStandings({ settlers: -6, originals: 8, crown: -3 }, 'stood with the Keilan against the fence party', { public: true }); } catch (_) {} for (const o of villagers()) if (o.v.native63) try { remember68(o, 'nc3fw', 'The heir stood at the fence with us.', 0); addFriend(o, 6); } catch (_) {} for (const e of nc3Of()) if (e.v.nc3.grantWet) e.v.nc3.fenceWar = 1; }
    else p118Log('The fence party went through. The heir was knocked down at the fence; the posts went back up by evening.'); } nc3Hit('fightEnd'); }
function nc3Martial() { const S = nc3S(), W = S.fw, F = P118.forest; W.phase = 'martial'; W.day = dayCount; W.hid = [];
  for (const u of F.people) { const o = villagers().find(x => uid68(x) === u); if (o && Math.random() < .6) { o.hidden = true; W.hid.push(u); } }
  try { addStandings({ settlers: 5, originals: -15, crown: 3 }, 'proclaimed martial law over the wet woods', { public: true }); if (P118.pact && !P118.pact.broken) pc3Break('proclaimed martial law over them'); } catch (_) {}
  p118Log('Martial law over the wet woods: any Keilan may be shot on sight, and no court will ask. So Governor Brisbane proclaimed it over the Bathurst plains in August 1824.'); crier('Martial law in the wet woods.'); nc3Hit('martial');
  for (let i = 0; i < 3; i++) { const g = spawnFighter(F.x + 6 + i * 2, F.z + 6, i ? 'Mounted trooper' : 'The magistrate', 'fight', 46, 1); g.nc3fw = 1; g.outlaw.st = 'idle'; } }
function nc3AskPeace() { panel70('The walk down from the woods',
  '<p>' + htmlText67('An old Keilan man has walked down from the woods with a branch of laurel and asked to see the heir. He wants the shooting stopped. He wants the path to the dead left open.') + '</p><p class="small">' + htmlText67('In December 1824 the Wiradjuri leader Windradyne walked to Parramatta to the governor’s annual feast, the word Peace pinned to his hat. He was pardoned; the war on the Bathurst plains ended.') + '</p>',
  [['nc3pzYes', 'Make peace; open the path', () => { closePanel(); const S = nc3S(); S.fw.phase = 'peace'; S.line = 'ravine'; try { addStandings({ originals: 6, settlers: -2 }, 'made peace with the Keilan', { public: true }); } catch (_) {} p118Log('Peace with the Keilan, at a feast. The path to their dead is open again; the grants above the ravine are given up.'); }], ['nc3pzNo', 'Send him back', () => { closePanel(); const S = nc3S(); S.fw.phase = 'cold'; p118Log('The old man was sent back up the hill. The woods stay closed.'); }]]); }
/* parley: when the heir reaches Olvunsa during the parley phase */
HH.on('tick:after', function () { try { const S = P118 && P118.nc3; if (!S || !S.fw || S.fw.phase !== 'parley' || !P118.forest || inMenu) return; const F = P118.forest; if (Math.hypot(P.x - F.x, P.z - F.z) > 9 || NC3.parleyOpen) return; NC3.parleyOpen = 1;
  nc3Panel(() => panel70('Parley at Olvunsa', '<p>' + htmlText67('They sit you by the fire. The grant runs across the path to their dead, they say, and the Castilian paper means nothing up here. What will you give?') + '</p>',
    [['nc3plBack', 'Pull the grants back below the ravine', () => { closePanel(); NC3.parleyOpen = 0; S.fw.phase = 'peace'; S.line = 'ravine'; for (const e of nc3Of()) if (e.v.nc3.grantWet) { e.v.nc3.grantWet = false; } try { addStandings({ originals: 6, settlers: -4 }, 'pulled the grants back', { public: true }); } catch (_) {} p118Log('The heir pulled the grants back below the ravine. The emancipists curse; the path is open.'); }],
     ['nc3plBuy', 'Buy the land with cloth and tools', () => { closePanel(); NC3.parleyOpen = 0; S.fw.phase = 'voided'; try { town.coin = Math.max(0, (town.coin || 0) - 20); } catch (_) {} p118Log('The heir bought the wet woods from Olvunsa with cloth, knives and a blanket each, and wrote it down. Within the month the Crown voided it: the land was the Crown’s, the governor wrote, and nobody else’s to sell. So Governor Bourke voided John Batman’s treaty with the Wurundjeri in 1835.'); try { addStandings({ originals: 2, crown: -3 }, 'bought land from the Keilan', { public: true }); } catch (_) {} }],
     ['nc3plLeave', 'Leave without agreeing', () => { closePanel(); NC3.parleyOpen = 0; S.fw.phase = 'cold'; p118Log('The parley ended with nothing agreed.'); }]])); } catch (err) { live3Err('nc3parley', err); } }, { id: 'live3/nc3parley', owner: 'claudeA', order: 30421 });

/* the town houses had beds but nobody slept in them: assignHomes clears any home whose bed is not in a room it recognises (lots and
   households), so every townsperson at Santa María, Tavikeila and the new towns was homeless and said so ("No bed of their own"). Each
   town gives its beds back to its own people after every reassignment. */
{ const old = assignHomes; assignHomes = function () { const r = old.apply(this, arguments); try { for (const V of P118.towns1193 || []) tw3Home(V); } catch (err) { live3Err('tw3HomeKeep', err); } return r; }; }

/* ------------------------------------------------------------------ English and French houses in the Build Book -----------------------
   The same houses as at Botolph's Hard and Grainville, as plans the player can build once that people is on the island: laid in blocks
   and raised by a crew like any plan, then drawn with the town meshes, turned to the lot's facing (as the Castilian houses are). */
const NC3_LIN = { english1: 'en_cot', english2: 'en_factor', french1: 'fr_breton', french2: 'fr_long', french3: 'fr_jeanne', frenchfort1: 'fr_logis' };
try { if (typeof defLin === 'function' && !LINS.english) {
  defLin('english', { name: 'English houses', plot: [7, 6], zone: 1, cat: 'home' }, [
    { n: 'Hall house', lv: 0, tier: 1, wall: 'plaster', corner: 'planks', roof: 'thatch', beds: 2, rent: .9, lvb: -1, desc: 'A husbandman’s open hall: a square-panelled timber frame filled with limewashed wattle and daub (limewash over the timbers too, never black and white), a central hearth whose smoke finds its way out through a louver in the long-straw thatch, unglazed windows with wooden mullions and shutters, a cross-passage door, a weatherboarded outshot.' },
    { n: 'Clothier’s house', lv: 44, tier: 3, F: 2, wall: 'plaster', top: 'plaster', corner: 'planks', roof: 'shingle', beds: 4, rent: 1.8, lvb: 2, needs: ['water', 'market'], desc: 'A merchant’s house of the wool towns, as at Lavenham: close studding (oak to show off wealth), the upper floor jettied over the street, ochre or red-ochre limewash, one leaded oriel window of diamond quarries, plain clay tiles, an early brick chimney and a shop board let down as a counter.' }]);
  defLin('french', { name: 'French houses', plot: [7, 6], zone: 1, cat: 'home' }, [
    { n: 'Maison longue', lv: 0, tier: 1, wall: 'stone_brick', corner: 'stone_brick', roof: 'thatch', beds: 2, rent: .9, lvb: -1, desc: 'A Breton long house: granite rubble, one room of 30 to 50 square metres with the family at the hearth end and the beasts at the other behind a wooden partition, one door between them, a gable chimney, long straw roped and weighted with stones.' },
    { n: 'Longère', lv: 30, tier: 2, wall: 'plaster', corner: 'planks', roof: 'thatch', beds: 3, rent: 1.2, lvb: 0, needs: ['water'], desc: 'A Norman longère: a flint and chalk plinth, close colombage filled with torchis, long straw with irises planted along the ridge to bind it, a barn door, the great hearth against the gable, a calvaire at the gate. Plant cider apples round it.' },
    { n: 'Maison à pans de bois', lv: 44, tier: 3, F: 3, wall: 'stone_brick', top: 'plaster', corner: 'planks', roof: 'shingle', beds: 4, rent: 1.8, lvb: 2, needs: ['water', 'market'], desc: 'A house in the bourg, after the Maison de Jeanne at Sévérac (dated by its timbers to spring 1478): a rubble ground floor, two jettied storeys of timber frame and cob, small casements with madder-red shutters, and a roof of schist lauzes laid like fish scales.' }]);
  defLin('frenchfort', { name: 'French houses', plot: [9, 8], zone: 1, cat: 'home' }, [
    { n: 'Logis à pigeonnier', lv: 56, tier: 5, F: 2, wall: 'plaster', top: 'plaster', corner: 'stone_brick', roof: 'shingle', beds: 6, rent: 3, lvb: 6, needs: ['water', 'market', 'safety'], desc: 'A Gascon or Saintongeais farm-manor: limestone rubble under lime render, curved canal tiles, a round-arched gate, stone cross-windows, a fig trained on the south wall and a square dovecote tower with its rat-course and weather vane. A dovecote was a lord’s privilege: the tower is the house’s title.' }]);
  for (const k of Object.keys(NC3_LIN)) { const d = BP_DEF[k]; if (d) { d.theme = /^english/.test(k) ? 'English houses' : 'French houses'; d.nc3nat = /^english/.test(k) ? 'ingles' : 'frances'; } }
} } catch (e) { live3Err('nc3Lin', e); }
bbPlanLocked113 = (old => function (d) { if (d && d.nc3nat && !(P118.towns1193 || []).some(V => V.key === d.nc3nat)) return d.nc3nat === 'ingles' ? 'Comes with the English at Botolph’s Hard' : 'Comes with the French at Grainville'; return old.apply(this, arguments); })(bbPlanLocked113);
function nc3LotMesh(lot) { const st = NC3_LIN[lot.plan], h = { x: 0, z: 0, y: lot.y, W: lot.W, D: lot.D, seed: lot.id * 7 + 3 }; return tw3Xform(NC3_STYLE[st](h), lot); }
const NC3_LINRE = /^(english[12]|french[123]|frenchfort1)$/;
try { const old = p118Skins; p118Skins = function () { const r = old.apply(this, arguments); try { for (const lot of lots) { if (lot.state !== 'done' || !NC3_LINRE.test(lot.plan || '')) continue;
      const cells = hsCellsOf(lot).filter(i => world[i] && world[i] !== WATER);
      const sig = 'nc3lot:' + lot.id + ':' + lot.plan + ':' + lot.rot + ':' + cells.length; if (!ISLMESH81.has(sig)) { try { ISLMESH81.set(sig, Float32Array.from(nc3LotMesh(lot))); } catch (err) { live3Err('nc3Lot', err); continue; } }
      r.push({ sig, lot: { id: 129900 + lot.id, x: lot.x - 3, z: lot.z - 4, W: lot.W + 6, D: lot.D + 9, rot: 0, y: lot.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); } } catch (err) { live3Err('nc3LotSkins', err); } return r; }; } catch (e) { live3Err('nc3LotHook', e); }
try { houseSkinned = (old => function (lot) { if (lot && lot.state === 'done' && NC3_LINRE.test(lot.plan || '')) return false; return old.apply(this, arguments); })(houseSkinned); } catch (e) { live3Err('nc3Skinned', e); }
try { let acc = 0; HH.on('tick:after', function (dt) { acc += dt || 0; if (acc < 1) return; acc = 0; try { let n = 0; for (const l of lots) if (l.state === 'done' && NC3_LINRE.test(l.plan || '') && l.nc3k !== l.plan + l.rot) { l.nc3k = l.plan + l.rot; n++; }
    if (n) { worldVer++; HS.sig = ''; try { hsSync(true); } catch (_) {} } } catch (err) { live3Err('nc3LotNudge', err); } }, { id: 'live3/nc3LotNudge', owner: 'claudeA', order: 30413 }); } catch (e) { live3Err('nc3NudgeHook', e); }
try { bbSketch113 = (old => function (key, W, H) { const m = /^p:(english[12]|french[123]|frenchfort1)$/.exec(key || ''); if (!m) return old.apply(this, arguments); const ck = key + '|' + W; if (BB113.sk.has(ck)) return BB113.sk.get(ck);
  try { const fort = m[1] === 'frenchfort1', h = { x: 0, z: 0, y: -1, W: fort ? 9 : 7, D: fort ? 8 : 6, seed: 17 }; const url = rd3Sketch(NC3_STYLE[NC3_LIN[m[1]]](h), 10, W, H).toDataURL(); BB113.sk.set(ck, url); return url; } catch (err) { live3Err('nc3Sketch', err); return old.apply(this, arguments); } })(bbSketch113); } catch (e) { live3Err('nc3SketchHook', e); }

/* ============================================================================================================================
   [LIVE v119.3] b9_xscan · Claude A · on Sol's photo scan (customize layer, v119.3), tested with Jessie's own photos (29 Nov)
   Found with three real phone photos (a front against a bright window, and two daylight profiles, all phone screenshots):
   1. Profiles were read facing the wrong way: the landmark model's nose-versus-jaw guess fails on a profile with thick hair, so the
      profile line was traced down the back of the head and the ear was taken for the nose. The way a head faces is read from where its
      hair is: the hair sits at the back. (A one-line call in Sol's side reader, applied by my build after Sol's layers.)
   2. A backlit phone photo is hazed: the phone lifts every shadow, so black hair measured light blue-grey and the pupils mid-grey.
      The scan then read flaxen hair, grey eyes and no stubble. When the front is hazed (its pupils far from black), colours are read
      from the best-lit photo: a daylight profile gives skin, hair and stubble, and the eyes are judged after taking the haze away.
   ========================================================================================================================== */
const XS4 = { hits: {}, last: null };
function xs4Hit(k) { XS4.hits[k] = (XS4.hits[k] || 0) + 1; }
const xs4Lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
/* which way a head in a profile photo faces: its hair is behind it */
function as1193Dir(cv, B, fallback) { try { const g = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height;
    const x0 = Math.max(0, Math.round(B.x - .25 * B.width)), x1 = Math.min(W, Math.round(B.x + 1.25 * B.width)), y0 = Math.max(0, Math.round(B.y - .3 * B.height)), y1 = Math.min(H, Math.round(B.y + .75 * B.height));
    if (x1 - x0 < 8 || y1 - y0 < 8) return fallback; const D = g.getImageData(x0, y0, x1 - x0, y1 - y0).data, w = x1 - x0, L = [];
    for (let k = 0; k < D.length; k += 4) L.push((D[k] * .3 + D[k + 1] * .59 + D[k + 2] * .11) / 255); const srt = L.slice().sort((a, b) => a - b), t = Math.min(.3, srt[Math.floor(srt.length * .25)] + .04);
    let sx = 0, n = 0; for (let i = 0; i < L.length; i++) if (L[i] < t) { sx += (i % w); n++; } if (n < L.length * .05) return fallback;
    const hx = x0 + sx / n, cx = B.x + B.width / 2, off = (hx - cx) / B.width; XS4.dir = { off: +off.toFixed(2), fallback }; xs4Hit('dir');
    if (off > .06) return true; if (off < -.06) return false; return fallback; } catch (_) { return fallback; } }
/* a hazed front photo: the darkest part of the eyes is nowhere near black */
function xs4Haze(cv, P) { try { const g = cv.getContext('2d', { willReadFrequently: true }); let lows = [];
    for (const I of [[36, 37, 38, 39, 40, 41], [42, 43, 44, 45, 46, 47]]) { const cx = I.reduce((a, i) => a + P[i][0], 0) / 6, cy = I.reduce((a, i) => a + P[i][1], 0) / 6, r = Math.max(3, Math.round(Math.hypot(P[I[3]][0] - P[I[0]][0], P[I[3]][1] - P[I[0]][1]) * .3));
      const d = g.getImageData(Math.round(cx - r), Math.round(cy - r), 2 * r, 2 * r).data; const a = []; for (let k = 0; k < d.length; k += 4) a.push([d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); a.sort((p, q) => xs4Lum(p) - xs4Lum(q)); lows.push(a[Math.floor(a.length * .05)]); }
    const b = [0, 1, 2].map(c => (lows[0][c] + lows[1][c]) / 2); return { black: b, L: xs4Lum(b), hazed: xs4Lum(b) > .26 }; } catch (_) { return { black: [0, 0, 0], L: 0, hazed: false }; } }
/* read skin, hair and stubble from a profile, using its traced points */
function xs4SideLook(V) { try { if (!V || !V.img || !V.pts || !V.pts.tip || !V.pts.earFront) return null; const g = V.img.getContext('2d', { willReadFrequently: true }), p = V.pts;
    const at = (x, y, r) => { r = Math.max(2, Math.round(r)); const d = g.getImageData(Math.round(x - r), Math.round(y - r), 2 * r, 2 * r).data, a = []; for (let k = 0; k < d.length; k += 4) a.push([d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); a.sort((u, v) => xs4Lum(u) - xs4Lum(v)); return a; };
    const med = (a, lo, hi) => { const s = a.slice(Math.floor(a.length * lo), Math.max(Math.floor(a.length * lo) + 1, Math.floor(a.length * hi))); return [0, 1, 2].map(c => s.reduce((q, v) => q + v[c], 0) / s.length); };
    const fl = Math.hypot(p.menton[0] - p.nasion[0], p.menton[1] - p.nasion[1]), ex = p.earFront[0], tx = p.tip[0];
    const cheek = at(tx + (ex - tx) * .45, p.tip[1] - fl * .05, fl * .07), jaw = at(tx + (ex - tx) * .5, p.pogonion[1] - fl * .04, fl * .06), lip = at(tx + (ex - tx) * .14, (p.subnasale[1] + p.lipUpF[1]) / 2, fl * .035);
    const hairA = at(ex + (tx - ex) * .1, p.nasion[1] - fl * .55, fl * .14), hairB = at(ex - (tx - ex) * .25, p.nasion[1] - fl * .3, fl * .12);
    const sk = med(cheek, .25, .8), hr = med(hairA.concat(hairB), .05, .35), jw = med(jaw, .2, .7), lp = med(lip, .2, .7);
    const look = { skin: sk, hair: hr, chinRatio: xs4Lum(jw) / Math.max(.02, xs4Lum(sk)), lipRatio: xs4Lum(lp) / Math.max(.02, xs4Lum(sk)), blackL: xs4Lum(med(hairA.concat(hairB), 0, .05)), view: V === SCN.V.left ? 'left' : 'right' };
    look.ok = xs4Lum(sk) > .22 && xs4Lum(hr) < xs4Lum(sk) * .9; return look; } catch (_) { return null; } }
/* after Sol's looks: correct what a hazed front got wrong */
try { cu1193Looks = (old => function (d) { const notes = old.apply(this, arguments) || []; try {
    const V = SCN.V.front, P = CU1193.ph.raw, L = CU1193.ph.look; if (!V || !V.img || !P || !L) return notes;
    /* the photo itself on the face */
    try { xs4PhotoSet(d, xs4PhotoMap(V.img, P)); xs4Hit('photoMap'); } catch (err) { live3Err('xs4PhotoMap', err); }
    /* the hairstyle stays one of the game's own, as Sol's reader chose it; the brows are recreated */
    try { const br = xs4BrowRead(V.img, P); const Hz0 = xs4Haze(V.img, P); let bc = br.col; if (bc && Hz0.hazed) bc = bc.map((v, i) => Math.max(0, (v - Hz0.black[i]) / Math.max(.1, 1 - Hz0.black[i])));
      const male = d.frame >= .5; d.brow119 = { L: xs4BrowAnat(br.L, male), R: xs4BrowAnat(br.R, male), colRGB: bc ? bc.map(v => +Math.min(.6, v).toFixed(3)) : null }; d.browThick = .05; XS4.brow = br; xs4Hit('brow'); } catch (err) { live3Err('xs4BrowRead', err); }
    /* a septum ring: a thin metal arc under the nose. Against skin it shows as pixels brighter than their neighbours and paler in colour
       (lower saturation for their brightness). Tested on Jessie's photo: 17 such pixels under the nose, none on the cheek or chin. */
    try { const g = V.img.getContext('2d', { willReadFrequently: true }), ipd = Math.hypot(P[45][0] - P[36][0], P[45][1] - P[36][1]);
      const run = (cx, cy, wx, wy) => { const x0 = Math.round(cx - wx), y0 = Math.round(cy - wy), dd = g.getImageData(x0, y0, Math.max(1, Math.round(2 * wx)), Math.max(1, Math.round(2 * wy))).data, A = []; for (let k = 0; k < dd.length; k += 4) { const c = [dd[k] / 255, dd[k + 1] / 255, dd[k + 2] / 255], l = xs4Lum(c), sa = Math.max(...c) - Math.min(...c); A.push([l, sa / Math.max(.05, l)]); }
        const Ls = A.map(a => a[0]).sort((a, b) => a - b), Rs = A.map(a => a[1]).sort((a, b) => a - b), mL = Ls[A.length >> 1], mR = Rs[A.length >> 1]; return { hit: A.filter(a => a[0] > mL * 1.1 && a[1] < mR * .75).length, n: A.length }; };
      const ring = run(P[33][0], P[33][1] + ipd * .05, ipd * .12, ipd * .07), ctl = run(P[3][0] + ipd * .3, P[30][1], ipd * .12, ipd * .07); XS4.ring = { ring, ctl };
      if (ring.hit >= 8 && ring.hit < ring.n * .08 && ring.hit > ctl.hit * 3 + 4) { d.pierce = 'septum'; notes.push('A septum ring was seen and added; remove it under Style if you like.'); xs4Hit('ring'); } } catch (_) {}
    /* a man scanned onto a woman's draft (or the other way) gets the everyday clothes of his build, not her gown and veil */
    try { const fem = d.frame < .5, ev = d.out && d.out.everyday || {}, femWear = ['gown', 'kirtle', 'chemise', 'dress'].includes(ev.top) || ['veil', 'coronet'].includes(ev.head) || ev.bottom === 'skirt';
      if (!fem && femWear || fem && !femWear && ev.top === 'tunic' && ev.bottom === 'hose') { d.out = randomOutfits(fem); xs4Hit('dress'); } } catch (_) {}
    if (L.mono) return notes; const Hz = xs4Haze(V.img, P); XS4.last = { haze: Hz, sides: {} };
    if (!Hz.hazed) return notes; xs4Hit('hazed');
    const sides = ['left', 'right'].map(v => [v, xs4SideLook(SCN.V[v])]).filter(([, s]) => s && s.ok).sort((a, b) => a[1].blackL - b[1].blackL); for (const [v, s] of sides) XS4.last.sides[v] = s;
    const best = sides[0] && sides[0][1];
    /* the eyes: take the haze away (the darkest of the eye is black), then match */
    { const sc = L.light && L.light.sclera || [.85, .85, .85], b = Hz.black, ir = (CU1193.ph.irisRaw) || null;
      const g = V.img.getContext('2d', { willReadFrequently: true }); let px = []; for (const I of [[36, 37, 38, 39, 40, 41], [42, 43, 44, 45, 46, 47]]) { const cx = I.reduce((a, i) => a + P[i][0], 0) / 6, cy = I.reduce((a, i) => a + P[i][1], 0) / 6, r = Math.max(2, Math.round(Math.hypot(P[I[3]][0] - P[I[0]][0], P[I[3]][1] - P[I[0]][1]) * .18)); const dd = g.getImageData(Math.round(cx - r), Math.round(cy - r), 2 * r, 2 * r).data; for (let k = 0; k < dd.length; k += 4) px.push([dd[k] / 255, dd[k + 1] / 255, dd[k + 2] / 255]); }
      px.sort((u, v) => xs4Lum(u) - xs4Lum(v)); px = px.slice(Math.floor(px.length * .15), Math.floor(px.length * .6)); const m = [0, 1, 2].map(c => px.reduce((q, v) => q + v[c], 0) / px.length);
      const c = m.map((v, i) => Math.max(0, Math.min(1, (v - b[i]) / Math.max(.05, sc[i] - b[i])))); let bi = 0, bd = 9; EYE_COLS.forEach((e, i) => { if (i === 7) return; const dd = (xs4Lum(e) - xs4Lum(c)) ** 2 * 3 + ((e[0] - e[2]) - (c[0] - c[2])) ** 2 + ((e[1] - e[2]) - (c[1] - c[2])) ** 2; if (dd < bd) { bd = dd; bi = i; } }); if (xs4Lum(c) < .2 && (bi === 6 || bi === 3 || bi === 4)) bi = 0; d.eye = bi; d.eye2 = -1; XS4.last.eye = { raw: m, fixed: c, idx: bi }; }
    if (best) { /* skin and hair from the daylight profile */
      const s = best.skin.map(v => +Math.min(1, v).toFixed(3)); d.skinRGB = s; let si = 0, sd = 9; SKIN_RAMP.forEach((c, i) => { const e = (c[0] - s[0]) ** 2 + (c[1] - s[1]) ** 2 + (c[2] - s[2]) ** 2; if (e < sd) { sd = e; si = i; } }); d.skin = si / (SKIN_RAMP.length - 1);
      const h = best.hair, hsat = Math.max(...h) - Math.min(...h); let hi = 0, hd = 9; if (xs4Lum(h) < .4 && hsat < .08) hi = 0; else HAIR_COLS.forEach((c, i) => { if (i >= 9) return; const e = (c[0] - h[0]) ** 2 + (c[1] - h[1]) ** 2 + (c[2] - h[2]) ** 2; if (e < hd) { hd = e; hi = i; } }); d.hair = Object.assign({}, d.hair, { col: hi });
      if (!cu1193Kid() && (best.chinRatio < .9 || best.lipRatio < .84)) { d.beard = best.chinRatio < .62 ? 'short' : 'stubble'; d.beardOK = 1; }
      notes.push('The front photo was hazy against the window, so colours were read from your ' + (best.view === 'left' ? 'left-facing' : 'right-facing') + ' photo, which was in daylight.'); xs4Hit('sideColours'); }
    else notes.push('The front photo was hazy against the window; a side photo in daylight would give truer colours.');
  } catch (err) { live3Err('xs4Looks', err); }
  if (!XS4.studying && SCN.V.front && SCN.V.front.img) { XS4.studying = 1; setTimeout(async () => { const ph = CU1193.ph; ph.busy = true; try { const say = m => { ph.msg = m; try { cu1193ScanDecorate(); } catch (_) {} }; const r = await xs4Study(say); try { XS4.preFine = JSON.parse(JSON.stringify(CAS.draft)); } catch (_) {} say('Wrapping your photo onto the new face, feature by feature…'); await xs4PhotoWrap(); const e0 = r && r.E0, e1 = r && r.E; if (e0 != null && e1 != null) ph.msg = 'Done. Every feature was compared with your photo and matched: ' + Math.round(100 * (1 - e1 / Math.max(1e-9, e0))) + '% closer than the first fit.'; } catch (err) { live3Err('xs4Study', err); } finally { ph.busy = false; XS4.studying = 0; try { casDirty(); cu1193ScanDecorate(); } catch (_) {} } }, 400); }
  return notes; })(cu1193Looks); } catch (e) { live3Err('xs4LooksHook', e); }

/* ---------- the eyebrows, recreated from the photo ----------
   The game draws brows with a few sliders (thickness, height, angle, arch), which cannot give a particular person's brows. The scan now
   measures each brow: its curve through the five brow points, how far the dark hair reaches above and below each point (thickness from
   head to tail), and its colour. They are kept in the DNA (dna.brow119, inside the existing dna) and built on the face as short hair
   strokes that follow the brow, upright at the inner end and sweeping outward to the tail, as brow hair grows. */
function xs4BrowRead(cv, P) { const g = cv.getContext('2d', { willReadFrequently: true }), N = xs4Norm(P);
  const eL = [36, 37, 38, 39, 40, 41].reduce((a, i) => [a[0] + P[i][0] / 6, a[1] + P[i][1] / 6], [0, 0]), eR = [42, 43, 44, 45, 46, 47].reduce((a, i) => [a[0] + P[i][0] / 6, a[1] + P[i][1] / 6], [0, 0]), ipd = Math.hypot(eR[0] - eL[0], eR[1] - eL[1]);
  const fh = (() => { const x = (P[21][0] + P[22][0]) / 2, y = (P[21][1] + P[22][1]) / 2 - ipd * .3, r = Math.max(2, Math.round(ipd * .06)); const d = g.getImageData(Math.round(x - r), Math.round(y - r), 2 * r, 2 * r).data, a = []; for (let k = 0; k < d.length; k += 4) a.push(xs4Lum([d[k] / 255, d[k + 1] / 255, d[k + 2] / 255])); a.sort((p, q) => p - q); return a[a.length >> 1]; })();
  const side = I => I.map(i => { const x = Math.round(P[i][0]), y0 = Math.round(P[i][1] - ipd * .22), y1 = Math.round(P[i][1] + ipd * .16), h = Math.max(2, y1 - y0); const d = g.getImageData(x - 1, y0, 3, h).data, col = [];
      for (let j = 0; j < h; j++) { let l = 0, c = [0, 0, 0]; for (let q = 0; q < 3; q++) { const k = (j * 3 + q) * 4; c = [c[0] + d[k] / 765, c[1] + d[k + 1] / 765, c[2] + d[k + 2] / 765]; } col.push([xs4Lum(c), c]); }
      const darkest = Math.min(...col.map(c => c[0])), thr = fh - (fh - darkest) * .42, mid = Math.round(P[i][1] - y0); let a = mid, b = mid; /* grow from the landmark while the pixels stay dark */
      let best = mid, bl = 9; for (let j = Math.max(0, mid - Math.round(ipd * .08)); j < Math.min(h, mid + Math.round(ipd * .06)); j++) if (col[j][0] < bl) { bl = col[j][0]; best = j; } a = b = best;
      while (a > 0 && col[a - 1][0] < thr) a--; while (b < h - 1 && col[b + 1][0] < thr) b++; const cs = col.slice(a, b + 1).map(c => c[1]); const cm = cs.length ? [0, 1, 2].map(q => cs.reduce((s2, c) => s2 + c[q], 0) / cs.length) : null;
      return { u: N[i][0], vTop: (y0 + a - (eL[1] + eR[1]) / 2) / ipd, vBot: (y0 + b - (eL[1] + eR[1]) / 2) / ipd, col: cm }; });
  const L = side([17, 18, 19, 20, 21]), R = side([26, 25, 24, 23, 22]); /* both run from the tail to the head of the brow */
  const cols = [...L, ...R].map(p => p.col).filter(Boolean); const col = cols.length ? [0, 1, 2].map(q => cols.reduce((s2, c) => s2 + c[q], 0) / cols.length) : null;
  const fixT = A => A.map(p => ({ u: +p.u.toFixed(3), t: +Math.max(.08, Math.min(.95, -p.vTop, -p.vBot + .22)).toFixed(3), b: +Math.max(.02, Math.min(.9, Math.min(-p.vBot, -p.vTop - .03))).toFixed(3) }));
  return { L: fixT(L), R: fixT(R), col, fh, ipd }; }
/* ---------- study every feature: fit by trial and check ----------
   Sol's fit turns the photo's points into sliders in one pass. Here the game face is rendered from the same view, the same face finder
   reads the render, and each slider is moved while the render's features come closer to the photo's: face outline, brows, eyes, nose,
   mouth from the front; forehead, nose, lips and chin along the profile from the side photos. */
const XS4_FRONT_KEYS = ['headW', 'headL', 'headFat', 'cheek', 'cheekW', 'cheekY', 'jaw', 'jawY', 'jawBulk', 'chin', 'chinW', 'forehead', 'eyeSize', 'eyeGap', 'eyeY', 'eyeTilt', 'eyeShape', 'lidHeavy', 'browY', 'browTilt', 'browW', 'browShape', 'noseLen', 'noseW', 'nostW', 'noseTipW', 'noseBase', 'mouthW', 'mouthY', 'lipFull', 'lipUp', 'lipLo', 'mouthCorner'];
const XS4_SIDE_KEYS = ['noseOut', 'noseTip', 'noseTipY', 'noseBridge', 'noseCurve', 'chinFwd', 'jawD', 'mouthOut', 'foreheadF', 'browRidge', 'lipUp', 'lipLo', 'headD'];
function xs4Norm(P) { const c = i => P[i]; const eL = [36, 37, 38, 39, 40, 41].reduce((a, i) => [a[0] + c(i)[0] / 6, a[1] + c(i)[1] / 6], [0, 0]), eR = [42, 43, 44, 45, 46, 47].reduce((a, i) => [a[0] + c(i)[0] / 6, a[1] + c(i)[1] / 6], [0, 0]);
  const mx = (eL[0] + eR[0]) / 2, my = (eL[1] + eR[1]) / 2, dx = eR[0] - eL[0], dy = eR[1] - eL[1], s = Math.hypot(dx, dy) || 1, cs = dx / s, sn = dy / s;
  return P.map(p => { const x = p[0] - mx, y = p[1] - my; return [(x * cs + y * sn) / s, (-x * sn + y * cs) / s]; }); }
const XS4_W = (() => { const w = []; for (let i = 0; i < 68; i++) w.push(i < 17 ? .7 : i < 27 ? 1 : i < 36 ? 1.3 : i < 48 ? 1.4 : 1.2); w[8] = 1.2; return w; })();

async function xs4Grab(rot) { CAS.rot = rot; casDirty(); tick(1 / 30); render(); const gc = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = gc.width; c.height = gc.height; render(); c.getContext('2d').drawImage(gc, 0, 0); return c; }
async function xs4RenderLM(fresh) { const c = await xs4Grab(0), fa = await as1193Load(); let B = !fresh && XS4.box; if (!B) { const r = await fa.detectAllFaces(c, new fa.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: .2 })); if (!r.length) return null; const b0 = r.sort((a, b) => b.box.area - a.box.area)[0].box; B = XS4.box = { x: b0.x - b0.width * .08, y: b0.y - b0.height * .08, width: b0.width * 1.16, height: b0.height * 1.16 }; }
  const cc = document.createElement('canvas'); cc.width = Math.round(B.width); cc.height = Math.round(B.height); cc.getContext('2d').drawImage(c, B.x, B.y, B.width, B.height, 0, 0, cc.width, cc.height);
  return (await AS1193.lnet.detectLandmarks(cc)).positions.map(p => [p.x * B.width / cc.width + B.x, p.y * B.height / cc.height + B.y]); }
/* the profile of the render: the front edge of the head against the plain backdrop, row by row */
async function xs4RenderProfile(rot) { const c = await xs4Grab(rot), g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, D = g.getImageData(0, 0, W, H).data;
  const bg = (x, y) => { const k = (y * W + x) * 4; return [D[k], D[k + 1], D[k + 2]]; }; const ref = [bg(W - 4, 40), bg(W - 4, H >> 1), bg(Math.round(W * .5), 6)];
  const isBg = (x, y) => { const p = bg(x, y); return ref.some(r => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) + Math.abs(p[2] - r[2]) < 40); };
  const dir = rot > 0 ? -1 : 1, x0 = Math.round(W * .47), rows = []; /* the preview sits on the right half */
  for (let y = 0; y < H; y += 2) { let edge = null; if (dir > 0) { for (let x = W - 6; x > x0; x--) if (!isBg(x, y)) { edge = x; break; } } else { for (let x = x0; x < W - 6; x++) if (!isBg(x, y)) { edge = x; break; } } rows.push([y, edge]); }
  return { rows, dir }; }
/* compare a profile outline (photo or render) by its shape between the brow and the chin, sampled at even heights */
function xs4ProfSig(rows, dir, y0, y1) { const n = 24, out = []; const at = y => { let best = null, bd = 1e9; for (const [yy, x] of rows) if (x != null && Math.abs(yy - y) < bd) { bd = Math.abs(yy - y); best = x; } return best; };
  const L = y1 - y0; let ref = null; for (let i = 0; i <= n; i++) { const x = at(y0 + L * i / n); if (x == null) return null; const f = dir * x / L; if (ref == null) ref = f; out.push(f - ref); } return out; }
async function xs4Study(note) { const d = CAS.draft, P = CU1193.ph.raw; if (!d || !P) return null; XS4.box = null; d._v = (d._v || 0) + 1; casDirty(); for (let i = 0; i < 3; i++) { await xs4Grab(0); await new Promise(r => setTimeout(r, 60)); } let base = await xs4RenderLM(true); if (!base) return { ok: false, why: 'The finder could not see the game face.' };
  /* the face as an equation: the photo's landmarks are first corrected for the head's turn and tilt (fitted to a 3D face), then measured
     as proportions of the eye spacing; the character is measured the same way, and the sliders are solved to make the two sets of numbers
     agree, with a pull back toward an ordinary face so no slider runs to an extreme it cannot justify */
  const model = xs4Model(base), FP = xs4Frontal(P, model), TM = xs4Measure(FP.pts); XS4.pose = FP.pose; XS4.TM = TM; const d0 = {};
  /* start from an ordinary face, keeping only a hint of the first quick guess, so the solve earns every departure from average */
  for (const k of XS4_FRONT_KEYS.concat(XS4_SIDE_KEYS)) if (typeof d[k] === 'number') { d[k] = .5 + (d[k] - .5) * .3; d0[k] = .5; } d._v = (d._v || 0) + 1; base = (await xs4RenderLM(true)) || base;
  const prior = () => { let e = 0, n = 0; for (const k of XS4_FRONT_KEYS) if (k in d0) { e += ((d[k] - d0[k]) / .28) ** 2; n++; } return e / Math.max(1, n); }; const priorS = () => { let e = 0, n = 0; for (const k of XS4_SIDE_KEYS) if (k in d0) { e += ((d[k] - d0[k]) / .28) ** 2; n++; } return e / Math.max(1, n); };
  const errL = lm => xs4EqErr(xs4Measure(xs4Frontal(lm, model).pts), TM) + .35 * prior();
  let E = errL(base); const E0 = E; const log = []; XS4.CM0 = xs4Measure(xs4Frontal(base, model).pts);
  const tryV = async (k, v) => { const o = d[k]; d[k] = Math.max(.08, Math.min(.92, v)); d._v = (d._v || 0) + 1; const lm = await xs4RenderLM(); if (!lm) { d[k] = o; return null; } return errL(lm); };
  if (note) note('Measuring your face: head turned ' + Math.abs(FP.pose.yaw).toFixed(0) + '° ' + (FP.pose.yaw < 0 ? 'left' : 'right') + ', tilted ' + Math.abs(FP.pose.pitch).toFixed(0) + '° ' + (FP.pose.pitch < 0 ? 'down' : 'up') + ' — corrected.');
  for (const step of [.14, .06, .025]) { for (const k of XS4_FRONT_KEYS) { if (typeof d[k] !== 'number') continue; const o = d[k]; let best = E, bv = o;
      for (const v of [o + step, o - step]) { if (v < .08 || v > .92) continue; const e = await tryV(k, v); if (e != null && e < best - 1e-5) { best = e; bv = v; } }
      d[k] = bv; d._v = (d._v || 0) + 1; if (bv !== o) { E = best; log.push(k + ' ' + o.toFixed(2) + '→' + bv.toFixed(2)); } if (note) note('Solving your proportions: ' + k + ' · ' + Math.round(100 * (1 - E / Math.max(1e-6, E0))) + '% closer'); } }
  try { const lmF = await xs4RenderLM(); if (lmF) XS4.CM = xs4Measure(xs4Frontal(lmF, model).pts); } catch (_) {}
  /* the profiles */
  const side = []; for (const v of ['left', 'right']) { const V = SCN.V[v]; if (V && V.prof && V.pts && V.pts.nasion) side.push([v, V]); }
  let Es = null; if (side.length) { const [v, V] = side[0], rot = v === 'left' ? 1.571 : -1.571, p = V.pts, dirP = v === 'left' ? -1 : 1;
    const sigP = xs4ProfSig(V.prof, dirP, p.glabella[1], p.menton[1]), angP = xs4PhotoProf(V, v); XS4.angP = angP;
    const renderSig = async () => { const R = await xs4RenderProfile(rot); const ys = R.rows.filter(r => r[1] != null).map(r => r[0]); if (!ys.length) return null; const top = Math.min(...ys), bot = Math.max(...ys), Hh = bot - top; const sig = xs4ProfSig(R.rows, R.dir, top + Hh * .33, top + Hh * .74); if (sig) sig.ang = xs4ProfAngles(xs4ProfPts(R.rows.filter(r => r[0] > top + Hh * .25 && r[0] < top + Hh * .8), R.dir)); return sig; };
    XS4.sideWhy = sigP ? null : 'no photo profile'; const errS = s => { if (!s || !sigP) return null; const e1 = s.reduce((a, v, i) => a + (v - sigP[i]) ** 2, 0) / s.length, e2 = xs4AngErr(s.ang, angP); return (e2 == null ? e1 : e1 * .5 + e2 * .004) + .00008 * priorS(); }; Es = errS(await renderSig());
    if (Es != null) for (const step of [.15, .06]) for (const k of XS4_SIDE_KEYS) { if (typeof d[k] !== 'number') continue; const o = d[k]; let best = Es, bv = o; for (const v2 of [o + step, o - step]) { if (v2 < .08 || v2 > .92) continue; d[k] = v2; d._v = (d._v || 0) + 1; const e = errS(await renderSig()); if (e != null && e < best - 1e-6) { best = e; bv = v2; } } d[k] = bv; if (bv !== o) { Es = best; log.push('side ' + k + ' ' + o.toFixed(2) + '→' + bv.toFixed(2)); } if (note) note('Studying your profile: ' + k); } }
  CAS.rot = 0; casDirty(); xs4Hit('study'); XS4.study = { E0, E, Es, log, pose: XS4.pose }; return XS4.study; }


/* ---------- the AI's own fine controls ----------
   Jessie: the AI should set the face more finely than the sliders a player uses. Under the sliders the face now has a hidden layer of
   56 control points over its front (7 across, 8 down), each able to move the surface sideways, up or down, and in or out. The player's
   sliders are unchanged; the layer rides underneath them (dna.fit119, inside the existing dna; a face without it is untouched).
   The AI sets it after the slider fit, by looking: render the face, find its 68 points, move the surface at each point toward where the
   photo has it, smoothed so neighbouring points move together and capped so a face is never pulled out of true. A few rounds settle it. */
const XS4_GX = 7, XS4_GY = 8, XS4_GN = XS4_GX * XS4_GY;
/* everything on the face is placed in the photo's own frame: the eye centre is the origin, the eye spacing is one unit, u runs to the
   right and v runs down. The rendered face says where its eyes are (r.lm.eye), so a photo measurement lands where it belongs. */
function xs4GridPt(i) { const gx = i % XS4_GX, gy = Math.floor(i / XS4_GX); return [-1.35 + 2.7 * gx / (XS4_GX - 1), -1.0 + 3.2 * gy / (XS4_GY - 1)]; }
function xs4FieldAt(F, u, v) { let wx = 0, wy = 0, wz = 0, ws = 1e-6; for (let i = 0; i < XS4_GN; i++) { const g = xs4GridPt(i), dd = (u - g[0]) ** 2 + (v - g[1]) ** 2; if (dd > 1) continue; const w = Math.exp(-dd / (2 * .36 * .36)); wx += w * F[i * 3]; wy += w * F[i * 3 + 1]; wz += w * F[i * 3 + 2]; ws += w; }
  const n = Math.min(1, ws / 1.2); return [wx / ws * n, wy / ws * n, wz / ws * n]; }
const XS4_NOSKIN = new Set([1, 2, 5, 6, 7, 8, 9, 10, 11]);
/* the front surface of the face: for each small cell, the frontmost skin */
function xs4Surface(v, st, ipd, ex, ey) { const G = new Map(), cell = .06; for (let k = 0; k + st - 1 < v.length; k += st) { if (Math.floor(v[k + 9] + .02) !== 2 || XS4_NOSKIN.has(v[k + 12])) continue; const z = v[k + 2]; if (z > -.03) continue;
    const u = v[k] / ipd, w = (ey - v[k + 1]) / ipd, key = Math.round(u / cell) + ',' + Math.round(w / cell); const o = G.get(key); if (o == null || z < o) G.set(key, z); }
  return (u, w) => { let best = null, bd = 9; for (let du = -2; du <= 2; du++) for (let dw = -2; dw <= 2; dw++) { const z = G.get((Math.round(u / cell) + du) + ',' + (Math.round(w / cell) + dw)); if (z == null) continue; const dd = du * du + dw * dw; if (dd < bd) { bd = dd; best = z; } } return best; }; }
function xs4V16(out, p, n, c, mat) { out.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], 2, 2, 0, mat, 0, 0, 0); }
function xs4Q16(out, P, n, c, mat) { for (const i of [0, 1, 2, 0, 2, 3]) xs4V16(out, P[i], n, c, mat); }

function xs4Ring16(out, surf, ipd, ey, lm) { /* under the nose tip: the most forward point on the middle line between the eyes and the mouth */
  let tip = null; for (let w = .3; w < (ey - lm.mouth[0]) / ipd; w += .02) { const z = surf(0, w); if (z != null && (!tip || z < tip.z)) tip = { w, z }; } if (!tip) return;
  const cy = ey - (tip.w + .14) * ipd, cz = tip.z + .006, R = .055 * ipd, r = .009 * ipd, col = [.8, .8, .82], S = 16, Q = 5;
  const p = (a, b) => { const rr = R + r * Math.cos(b); return [r * Math.sin(b), cy + R - rr * Math.cos(a), cz - rr * Math.sin(a) * .45]; }, nn = (a, b) => [Math.sin(b), -Math.cos(a) * Math.cos(b), -Math.sin(a) * Math.cos(b)];
  for (let i = 0; i < S; i++) { if (i > S * .36 && i < S * .64) continue; for (let j = 0; j < Q; j++) { const a0 = i / S * 6.283, a1 = (i + 1) / S * 6.283, b0 = j / Q * 6.283, b1 = (j + 1) / Q * 6.283; xs4Q16(out, [p(a0, b0), p(a1, b0), p(a1, b1), p(a0, b1)], nn(a0, b0), j === 1 ? [.95, .95, .97] : col, 4); } } }
/* applied last, on the finished mesh (the MakeHuman body is written in by a wrapper after every filter) */
try { buildHuman = (old => function (dn, age, ok) { const r = old.apply(this, arguments); try { if (dn && r && r.lm && r.lm.eye) { (XS4.lmc ||= {})[dn.uid] = r.lm.eye.slice(); if (r.lm.mouth) XS4.mouthV = (r.lm.eye[1] - r.lm.mouth[0]) / (2 * r.lm.eye[0]); } if (!dn || (age ?? 30) < 4 || !r || !r.v || !r.lm || !r.lm.eye) return r; const F = dn.fit119 && dn.fit119.g, br = dn.brow119, ring = dn.pierce === 'septum';
      const st0 = r.stride || 10; try { if (st0 === 16 && typeof CAS !== 'undefined' && CAS.on && CAS.draft && dn.uid === CAS.draft.uid) XS4.anchorsPending = { v: r.v, ipd: 2 * r.lm.eye[0], ey: r.lm.eye[1], lm: r.lm, uid: dn.uid }; } catch (_) {}
      if (!(F && F.length === XS4_GN * 3) && !ring && !(dn.sc119 && dn.sc119.length) && !(typeof CAS !== 'undefined' && CAS.on && CAS.draft && dn.uid === CAS.draft.uid)) return r; const st = r.stride || 10; if (st !== 16) return r; const ipd = 2 * r.lm.eye[0], ey = r.lm.eye[1];
      let v = r.v; if (ring) { const surf = xs4Surface(v, st, ipd, 0, ey), out = []; if (ring) xs4Ring16(out, surf, ipd, ey, r.lm);
        if (out.length) { const all = new Float32Array(v.length + out.length); all.set(v); all.set(out, v.length); v = r.v = all; r.n = all.length / 16; } }
      try { if (typeof CAS !== 'undefined' && CAS.on && CAS.draft && dn.uid === CAS.draft.uid) XS4.anchorsPending = { v, ipd, ey, lm: r.lm, uid: dn.uid }; } catch (_) {}
      if ((F && F.length === XS4_GN * 3) || (dn.sc119 && dn.sc119.length)) for (let k = 0; k + 15 < v.length; k += 16) { if (Math.floor(v[k + 9] + .02) !== 2 || v[k + 11] > .001) continue; if (!v[k + 13] && !v[k + 14] && !v[k + 15]) { v[k + 13] = v[k]; v[k + 14] = v[k + 1]; v[k + 15] = v[k + 2] || -1e-6; } }
      if (F && F.length === XS4_GN * 3) for (let k = 0; k + 15 < v.length; k += 16) { if (Math.floor(v[k + 9] + .02) !== 2) continue; if (v[k + 2] > -.02) continue; const fx = dn.fit119.fx || 1, u = fx * v[k] / ipd, w = (ey - v[k + 1]) / ipd; if (w < -1.5 || w > 2.8) continue;
        const fz = Math.min(1, (-.02 - v[k + 2]) / .05), d = xs4FieldAt(F, u, w); v[k] += fx * d[0] * ipd * fz; v[k + 1] -= d[1] * ipd * fz; v[k + 2] += d[2] * ipd * fz; }
      try { if (typeof CAS !== 'undefined' && CAS.on && CAS.draft && dn.uid === CAS.draft.uid) XS4.feat = xs4FeatLines(v, ipd, ey); } catch (_) {}
      if (dn.sc119 && dn.sc119.length) xs4ApplyStrokes(v, dn.sc119, ipd, ey);
      xs4Hit('face16'); } catch (err) { live3Err('xs4Face16', err); } return r; })(buildHuman); } catch (e) { live3Err('xs4FaceHook', e); }
/* the fine fit: a few rounds of look and move */
/* keep the fine layer anatomical: a face is close to symmetrical (a photo's asymmetry is mostly pose and light), and it bends smoothly.
   So each round the field is made mirror-symmetric, smoothed with its neighbours, and held within a small range. */

/* 119.8: xs4FineFit (the per-feature fine fit) removed: it made faces grotesque and was switched off in 119.4; the equation solver and photo wrap replace it. */

/* the brows painted on the skin from the photo's measurements (in place of the game's own brow shape): the photo frame is scaled about
   the eye so the brow keeps its place relative to the eye, from the head of the brow to its tail */
function xs4BrowW(br, x, y, z, eB) { try { const e0 = eB[0], e1 = eB[1], ipd = Math.abs(e0[0] - e1[0]); if (!ipd) return 0; const ey = (e0[1] + e1[1]) / 2, er = (e0[3] + e1[3]) / 2; if (z > Math.min(e0[2], e1[2]) + er * 1.2) return 0;
    const S = x < 0 ? br.L : br.R; if (!S || S.length < 5) return 0; const A = S.map(p => ({ u: Math.abs(p.u), t: p.t, b: p.b })).sort((a, b) => a.u - b.u), uh = A[0].u; /* A[0] is the head of the brow, nearest the nose */
    const k = Math.max(.4, Math.min(1.6, (1.15 * er / ipd) / Math.max(.05, .5 - uh))), ug = Math.abs(x) / ipd, up = .5 + (ug - .5) / k, hp = ((y - ey) / ipd) / k;
    if (up < A[0].u - .04 || up > A[A.length - 1].u + .04) return 0; let i = 0; while (i < A.length - 2 && up > A[i + 1].u) i++; const f = Math.max(0, Math.min(1, (up - A[i].u) / Math.max(1e-4, A[i + 1].u - A[i].u)));
    const top = A[i].t + (A[i + 1].t - A[i].t) * f, bot = A[i].b + (A[i + 1].b - A[i].b) * f; const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const band = ss(bot - .03, bot + .012, hp) * (1 - ss(top - .012, top + .03, hp)), ends = ss(A[0].u - .04, A[0].u + .03, up) * (1 - ss(A[A.length - 1].u - .05, A[A.length - 1].u + .04, up)); return band * ends * .97; } catch (_) { return 0; } }


/* ---------- the photo on the face, as WWE's face upload does ----------
   The front photo is laid onto the face itself, lined up by the matched points (the eye centre is the origin and the eye spacing the
   unit, the same frame the fit uses). It is first taken apart from its lighting: each skin pixel is stored as its ratio to the skin
   around it (a high-pass of the face), so the game's own skin tone and light stay and the photo adds what is particular to the person:
   brow hairs, stubble, the colour of the lips, freckles and marks. Hair and background are masked out (the game's hairstyle stays), the
   edges fade into the skin, and a hazy photo has its contrast given back. Built on the device from the photo in memory. */
const XS4_PU0 = -1.45, XS4_PU1 = 1.45, XS4_PV0 = -1.25, XS4_PV1 = 2.55, XS4_PW = 256, XS4_PH = 336;
function xs4PhotoMap(cv, P, Q) { const N = Q || xs4Norm(P); const eL = [36, 37, 38, 39, 40, 41].reduce((a, i) => [a[0] + P[i][0] / 6, a[1] + P[i][1] / 6], [0, 0]), eR = [42, 43, 44, 45, 46, 47].reduce((a, i) => [a[0] + P[i][0] / 6, a[1] + P[i][1] / 6], [0, 0]);
  const cx = (eL[0] + eR[0]) / 2, cy = (eL[1] + eR[1]) / 2, dx = eR[0] - eL[0], dy = eR[1] - eL[1], ipd = Math.hypot(dx, dy), cs = dx / ipd, sn = dy / ipd, W = XS4_PW, H = XS4_PH;
  /* draw the photo into the face frame: texel (i,j) is face point (u,v) */
  const T = document.createElement('canvas'); T.width = W; T.height = H; const g = T.getContext('2d', { willReadFrequently: true }); const su = (XS4_PU1 - XS4_PU0) / W, sv = (XS4_PV1 - XS4_PV0) / H;
  /* photo = c + ipd * R(u,v); u = U0 + su*i ; so photo = c + ipd*(cs*u - sn*v, sn*u + cs*v); invert for the canvas transform (texel <- photo) */
  const a = ipd * cs * su, b = ipd * sn * su, c2 = -ipd * sn * sv, d2 = ipd * cs * sv, e = cx + ipd * (cs * XS4_PU0 - sn * XS4_PV0), f = cy + ipd * (sn * XS4_PU0 + cs * XS4_PV0);
  const det = a * d2 - b * c2; g.setTransform(d2 / det, -b / det, -c2 / det, a / det, (c2 * f - d2 * e) / det, (b * e - a * f) / det); g.drawImage(cv, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  if (Q) xs4WarpDraw(g, cv, P, Q, { cx, cy, ipd, cs, sn, su, sv });
  const img = g.getImageData(0, 0, W, H), D = img.data; const Hz = xs4Haze(cv, P), boost = Hz.hazed ? Math.min(2.6, 1 / Math.max(.35, 1 - Hz.L)) : 1.15;
  /* skin likeness: the hue of the cheeks, not too dark (stubble and brows count as features on skin, hair and the wall do not) */
  const ck = []; for (const [u, v] of [[-.55, .75], [.55, .75], [0, .45], [0, -.6]]) { const i = Math.round((u - XS4_PU0) / su), j = Math.round((v - XS4_PV0) / sv), k = (j * W + i) * 4; ck.push([D[k] / 255, D[k + 1] / 255, D[k + 2] / 255]); }
  const sk = [0, 1, 2].map(q => ck.reduce((s2, c) => s2 + c[q], 0) / ck.length), skL = xs4Lum(sk), hue = c => { const l = Math.max(.02, xs4Lum(c)); return [c[0] / l - c[2] / l, c[1] / l - c[2] / l]; }, sh = hue(sk);
  /* the face region: inside the jaw line and up the forehead, with soft edges; not the eyes (they are their own meshes) */
  const jaw = N.slice(0, 17).map(p => [p[0] * .95, p[1] - (p[1] > .5 ? .02 : 0)]); const inPoly = (pt, poly) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi + 1e-9) + xi) o = !o; } return o; };
  const browTop = Math.min(...N.slice(17, 27).map(p => p[1])), region = [...jaw, [jaw[16][0], browTop - .55], [0, browTop - .8], [jaw[0][0], browTop - .55]];
  const M = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, c = [D[k] / 255, D[k + 1] / 255, D[k + 2] / 255], u = XS4_PU0 + su * (i + .5), v = XS4_PV0 + sv * (j + .5);
      if (!inPoly([u, v], region)) continue; const h = hue(c), dh = Math.hypot(h[0] - sh[0], h[1] - sh[1]), l = xs4Lum(c); M[j * W + i] = (dh < .35 ? 1 : dh < .6 ? (.6 - dh) / .25 : 0) * (l > skL * .16 ? 1 : 0) * (l < skL * 1.7 ? 1 : 0) * xs4MouthCut(u, v, N); }
  /* soften the mask edge, then the masked low-pass of the skin (the light), and the ratio (the detail) */
  const blur = (src, r) => { const out = new Float32Array(src.length), tmp = new Float32Array(src.length); for (let j = 0; j < H; j++) { let acc = 0; for (let i = -r; i < W + r; i++) { const a2 = src[j * W + Math.min(W - 1, Math.max(0, i + r))], b2 = src[j * W + Math.min(W - 1, Math.max(0, i - r - 1))]; acc += a2 - b2; if (i >= 0 && i < W) tmp[j * W + i] = acc / (2 * r + 1); } }
    for (let i = 0; i < W; i++) { let acc = 0; for (let j = -r; j < H + r; j++) { const a2 = tmp[Math.min(H - 1, Math.max(0, j + r)) * W + i], b2 = tmp[Math.min(H - 1, Math.max(0, j - r - 1)) * W + i]; acc += a2 - b2; if (j >= 0 && j < H) out[j * W + i] = acc / (2 * r + 1); } } return out; };
  const Ms = blur(blur(M, 2), 2), R = Math.round(.11 / su); const ch = [0, 1, 2].map(q => { const a2 = new Float32Array(W * H); for (let k = 0; k < W * H; k++) a2[k] = D[k * 4 + q] / 255 * M[k]; return blur(blur(a2, R), R); }), mb = blur(blur(M, R), R);
  for (let k = 0; k < W * H; k++) { const w = Math.min(1, Ms[k] * 1.4); if (w < .02 || mb[k] < .05) { D[k * 4 + 3] = 0; D[k * 4] = D[k * 4 + 1] = D[k * 4 + 2] = 128; continue; }
    const lo = [0, 1, 2].map(q => ch[q][k] / mb[k]), px = [0, 1, 2].map(q => D[k * 4 + q] / 255), Llo = Math.max(.03, xs4Lum(lo)), Lp = xs4Lum(px), rL = Math.max(.3, Math.min(1.6, 1 + (Lp / Llo - 1) * boost));
    for (let q = 0; q < 3; q++) { const cr = (px[q] / Math.max(.02, Lp)) / (lo[q] / Llo), rr = Math.max(.3, Math.min(1.6, rL * (1 + (cr - 1) * .45))); D[k * 4 + q] = Math.round(rr * 127.5); } D[k * 4 + 3] = Math.round(255 * w); }
  g.putImageData(img, 0, 0); return T; }
/* hand the map to the face shader: unit 0, which this shader has no other use for, given back when the person is drawn (15, where it was, is the light's table of far shade now, and this shader reads that too: 055zzzzzy; 11 was one of the island ground's maps, 038, and the ground drawn after a person read the face as its sand and grass: 1.13.3), the face frame from the rendered face's own eyes */
function xs4PhotoTex(dn) { const ent = XS4.ptex && XS4.ptex[dn.uid]; if (!ent) return null; if (!ent.tex) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ent.cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); ent.tex = t; } return ent.tex; }
function xs4PhotoSet(dn, cv) { XS4.ptex ||= {}; const old = XS4.ptex[dn.uid]; if (old && old.tex) try { gl.deleteTexture(old.tex); } catch (_) {} XS4.ptex[dn.uid] = { cv, tex: null }; dn.photo119 = 1; }
HH.on('drawHumanMesh:before', function (dn, age) { try { const pr = huProg(); const L = XS4.pu || (XS4.pu = { on: gl.getUniformLocation(pr.p, 'uPhOn'), s: gl.getUniformLocation(pr.p, 'uPh'), f: gl.getUniformLocation(pr.p, 'uPhF'), b: gl.getUniformLocation(pr.p, 'uPhB') }); if (!L.on) return;
    gl.useProgram(pr.p); const tex = dn && dn.photo119 ? xs4PhotoTex(dn) : null; if (!tex) { gl.uniform1f(L.on, 0); return; } const eye = (XS4.lmc && XS4.lmc[dn.uid]) || (faceLMd(dn, age) || {}).eye; if (!eye) { gl.uniform1f(L.on, 0); return; }
    gl.activeTexture(gl.TEXTURE0); if (!XS4.on0) { XS4.on0 = 1; XS4.was0 = gl.getParameter(gl.TEXTURE_BINDING_2D); } gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(L.s, 0); gl.uniform1f(L.on, dn.photoK ?? .8); gl.uniform4f(L.f, 0, eye[1], 2 * eye[0], 0); gl.uniform4f(L.b, XS4_PU0, 1 / (XS4_PU1 - XS4_PU0), XS4_PV0, 1 / (XS4_PV1 - XS4_PV0)); } catch (err) { live3Err('xs4PhotoDraw', err); } }, { id: 'live3/xs4photo', owner: 'claudeA', order: 30480 });
HH.on('drawHumanMesh:after', function () { if (!XS4.on0) return; XS4.on0 = 0; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, XS4.was0); XS4.was0 = null; }, { id: 'live3/xs4photo-back', owner: 'claudeA', order: 30480 });


/* ---------- sculpt by touch, as in The Sims ----------
   Jessie's video (The Sims 4): point at a feature, a dot shows, drag it. The game already had sculpt dots for the face (each region
   drives two sliders) but they only showed on the old face tabs and never with a pad; now they show whenever the face is in view, a dot
   lights its region when the pointer is over it, and from the side a sideways drag moves the feature out or in. */
const XS4_DEPTH = { brows: 'browRidge', eyes: 'socket', cheeks: 'cheekB', nose: 'noseOut', tip: 'noseTip', mouth: 'mouthOut', jaw: 'jawD', chin: 'chinFwd', ears: 'earOut', head: 'headD' };
/* which way is forward on screen: from the ear toward the nose tip */
function xs4Fwd() { try { const a = cbProject(regPoint('tip')), b = cbProject(regPoint('ears')); if (a && b) return a[0] > b[0] ? 1 : -1; } catch (_) {} return Math.sin(CAS.rot) > 0 ? -1 : 1; }
addEventListener('pointermove', ev => { try { if (!CAS.on || CBT.drag) return; const dot = ev.target && ev.target.closest && ev.target.closest('#casDots b'); const reg = dot ? dot.dataset.reg : null; if (reg !== XS4.hov) { XS4.hov = reg; cbHighlight(reg); } } catch (_) {} });
(() => { const st = document.createElement('style'); st.textContent = 'body.pad #casDots{display:block}#casDots b{cursor:grab;transition:transform .12s}#casDots b:hover{transform:scale(1.5)}#casDots b:active{cursor:grabbing}'; document.head.appendChild(st); })();

/* the sculpt dots sit on the face you see: anchors from the finished mesh (its eyes, brows and mouth, the frontmost point of the nose,
   the chin and the jaw line on its surface), worked out once per change */

/* the mesh's frame and the frame the dots are drawn in differ by a scale and an offset; both know the eyes and the mouth, so map
   through those (calibrated each time from the game's own landmarks) */



/* front view: the dots go exactly where the face finder sees each feature on the preview (it is read again a moment after each change,
   never during a drag); from the side the game's own dot positions are used */
const XS4_DOT = { brows: [19, 24], eyes: [[37, 38, 40, 41], [43, 44, 46, 47]], cheeks: [[2, 31], [14, 35]], nose: [27], tip: [30], mouth: [62], jaw: [[4, 6], [12, 10]], chin: [8], ears: null };
async function xs4DetDots() { try { if (!CAS.on || CBT.drag || Math.abs(Math.sin(CAS.rot)) > .35 || CAS.focus !== 'face') return; const key = (CAS.draft._v || 0) + ':' + CAS.rot.toFixed(2) + ':' + (CBT.zoomT || 0).toFixed(2); if (XS4.dk === key || XS4.dbusy) return; XS4.dbusy = 1;
    const gc = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = gc.width; c.height = gc.height; render(); c.getContext('2d').drawImage(gc, 0, 0); const fa = await as1193Load();
    const V = CBT.vp; const sub = document.createElement('canvas'); sub.width = Math.round(V.w); sub.height = Math.round(V.h); sub.getContext('2d').drawImage(c, V.x, V.y, V.w, V.h, 0, 0, sub.width, sub.height);
    const r = await fa.detectAllFaces(sub, new fa.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: .3 })); if (!r.length) { XS4.dbusy = 0; XS4.det = null; return; } const B = r.sort((a, b) => b.box.area - a.box.area)[0].box;
    const cc = document.createElement('canvas'); cc.width = Math.round(B.width); cc.height = Math.round(B.height); cc.getContext('2d').drawImage(sub, B.x, B.y, B.width, B.height, 0, 0, cc.width, cc.height);
    const L = (await AS1193.lnet.detectLandmarks(cc)).positions.map(p => [V.x + B.x + p.x * B.width / cc.width, V.y + B.y + p.y * B.height / cc.height]); const k = gc.clientWidth / gc.width;
    const avg = I => I.reduce((a, i) => [a[0] + L[i][0] / I.length, a[1] + L[i][1] / I.length], [0, 0]); const pts = [];
    for (const [reg, def] of Object.entries(XS4_DOT)) { if (!def) continue; const sides = Array.isArray(def[0]) ? def : def.length === 2 ? [[def[0]], [def[1]]] : [def]; sides.forEach((I, si) => { const q = avg(I); pts.push([reg, sides.length > 1 ? (si ? 1 : -1) : 1, q[0] * k, q[1] * k]); }); }
    XS4.det = pts; XS4.dk = key; XS4.dbusy = 0; xs4Hit('dotsSeen'); cbDots(); } catch (err) { XS4.dbusy = 0; live3Err('xs4DetDots', err); } }
try { cbDots = (old => function () { old.apply(this, arguments); try { const box = $('#casDots'); if (!box || !XS4.det || CBT.tab === 'scan' || CAS.focus !== 'face' || Math.abs(Math.sin(CAS.rot)) > .35) return; const key = (CAS.draft._v || 0) + ':' + CAS.rot.toFixed(2) + ':' + (CBT.zoomT || 0).toFixed(2); if (XS4.dk !== key && !CBT.drag) return;
      const ears = [...box.querySelectorAll('b[data-reg="ears"]')].map(b => b.outerHTML).join(''); const h = XS4.det.map(([reg, side, x, y]) => `<b class="${(XS4.hov === reg) ? 'on' : ''}" data-reg="${reg}" data-side="${side}" style="left:${x | 0}px;top:${y | 0}px"></b>`).join('') + ears; if (box._h !== h) { box._h = h; box.innerHTML = h; } } catch (_) {} })(cbDots); } catch (e) { live3Err('xs4Dots', e); }
HH.on('tick:after', function () { try { if (!CAS.on) return; if ((XS4.dt = (XS4.dt || 0) + 1) % 8) return; if (XS4.lastV !== CAS.draft._v + ':' + CAS.rot.toFixed(2)) { XS4.lastV = CAS.draft._v + ':' + CAS.rot.toFixed(2); XS4.calm = performance.now(); return; } if (performance.now() - (XS4.calm || 0) > 250) xs4DetDots(); } catch (_) {} }, { id: 'live3/xs4dots', owner: 'claudeA', order: 30481 });


/* ---------- facial anatomy: what the fit measures and matches ----------
   From the anthropometric literature (Farkas's landmarks and the neoclassical canons; soft-tissue profile angles; brow aesthetics;
   facial sexual dimorphism; external ear proportions; the facial fat compartments):
   - the face in thirds, and the canons between widths: intercanthal width against the eye fissure (orbital canon) and against the nose
     (orbito-nasal canon), mouth against nose, jaw (gonion to gonion) against the face, lower third against the middle third;
   - the profile by its angles: nasofrontal (glabella–nasion–nose tip), nasolabial (nose tip–subnasale–upper lip), facial convexity
     (glabella–subnasale–pogonion) and mentolabial (lower lip–sulcus–pogonion), plus how far the nose stands out;
   - the brow by its head, peak and tail: the head over the inner canthus, the peak between the lateral limbus and the lateral canthus,
     the tail level with the head; men's brows lower and flatter;
   - build by the regions where the sexes differ most: brow, jaw, nose and cheek.
   The slider fit now matches these ratios and angles as well as the 68 points, so a face is matched as an anatomist would measure it. */
const xs4D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);



/* profile landmarks from an outline (rows of [y, x]; dir: +1 if the face points right), and the profile angles */
function xs4ProfPts(rows, dir) { const R = rows.filter(r => r[1] != null).map(r => [r[0], dir * r[1]]).sort((a, b) => a[0] - b[0]); if (R.length < 20) return null; const y0 = R[0][0], y1 = R[R.length - 1][0], L = y1 - y0;
  const seg = (a, b) => R.filter(r => r[0] >= a && r[0] <= b), arg = (S, mx) => S.reduce((best, r) => !best || (mx ? r[1] > best[1] : r[1] < best[1]) ? r : best, null);
  const tip = arg(seg(y0 + L * .3, y0 + L * .72), true); if (!tip) return null; const nas = arg(seg(tip[0] - L * .3, tip[0] - L * .05), false), gla = nas && arg(seg(nas[0] - L * .16, nas[0] - L * .02), true);
  const sn = arg(seg(tip[0] + L * .02, tip[0] + L * .12), false), ls = sn && arg(seg(sn[0] + L * .01, sn[0] + L * .1), true), sto = ls && arg(seg(ls[0] + L * .01, ls[0] + L * .07), false), li = sto && arg(seg(sto[0] + L * .005, sto[0] + L * .07), true);
  const sul = li && arg(seg(li[0] + L * .01, li[0] + L * .1), false), pg = sul && arg(seg(sul[0] + L * .01, sul[0] + L * .14), true); if (!gla || !pg) return null; return { gla, nas, tip, sn, ls, li, sul, pg, L }; }
function xs4Ang(a, b, c) { const v1 = [a[1] - b[1], a[0] - b[0]], v2 = [c[1] - b[1], c[0] - b[0]]; const d = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1); return Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI; }
function xs4ProfAngles(Q) { if (!Q) return null; return { nasofrontal: xs4Ang(Q.gla, Q.nas, Q.tip), nasolabial: xs4Ang(Q.tip, Q.sn, Q.ls), convexity: xs4Ang(Q.gla, Q.sn, Q.pg), mentolabial: xs4Ang(Q.li, Q.sul, Q.pg), noseOut: (Q.tip[1] - Q.sn[1]) / Q.L, chinOut: (Q.pg[1] - Q.sn[1]) / Q.L }; }
const XS4_ANG_OK = { nasofrontal: [110, 165], nasolabial: [75, 140], convexity: [145, 180], mentolabial: [95, 165] };
function xs4AngErr(A, B) { if (!A || !B) return null; let e = 0; for (const k of ['nasofrontal', 'nasolabial', 'convexity', 'mentolabial']) { const r = XS4_ANG_OK[k]; if (!(B[k] >= r[0] && B[k] <= r[1])) continue; e += ((A[k] - B[k]) / 12) ** 2; } e += ((A.noseOut - B.noseOut) / .02) ** 2 + ((A.chinOut - B.chinOut) / .025) ** 2; return e / 6; }
/* the photo's own profile, from Sol's traced points (the photo's outline, in the same terms) */
function xs4PhotoProf(V, view) { const p = V.pts, dir = view === 'left' ? -1 : 1, f = q => [q[1], dir * q[0]]; if (!p || !p.glabella || !p.pogonion) return null; const L = Math.abs(p.menton[1] - p.glabella[1]) / .62;
  const Q = { gla: f(p.glabella), nas: f(p.nasion), tip: f(p.tip), sn: f(p.subnasale), ls: f(p.lipUpF), li: f(p.lipLoF), pg: f(p.pogonion), L }; Q.sul = [(Q.li[0] + Q.pg[0]) / 2, Math.min(Q.li[1], Q.pg[1]) - L * .012]; return xs4ProfAngles(Q); }
/* the brow as anatomy describes it: head, peak, tail; a reading that breaks the pattern is smoothed toward it */
function xs4BrowAnat(S, male) { if (!S || S.length < 5) return S; const A = S.slice(); const hs = A.map(p => (p.t + p.b) / 2), peakI = hs.indexOf(Math.max(...hs));
  /* the peak belongs over the outer third (between the lateral limbus and canthus): points 1-2 of tail->head; a peak at the head is a misreading */
  if (peakI >= 3) { const t = A[1].t, b = A[1].b; A[3] = Object.assign({}, A[3], { t: Math.min(A[3].t, t), b: Math.min(A[3].b, b) }); A[4] = Object.assign({}, A[4], { t: Math.min(A[4].t, t - .01), b: Math.min(A[4].b, b - .01) }); }
  if (male) for (let i = 0; i < A.length; i++) { const h = (A[i].t + A[i].b) / 2, avg = hs.reduce((a, v) => a + v, 0) / hs.length, k = .25; A[i] = Object.assign({}, A[i], { t: A[i].t - (h - avg) * k, b: A[i].b - (h - avg) * k }); } return A; }


/* ---------- sculpt by grabbing the face itself ----------
   Jessie: not dots; grab the exact feature and it goes as you move it. Press on any point of the head and drag: that spot of the skin
   follows your finger, with a soft falloff around it, in whatever view you are in (from the front it moves up, down and sideways; from the
   side, out and in; from a three-quarter view, both). The other side of the face follows as a mirror (hold Shift for one side only). The
   golden circle shows how much will move; Shift and the wheel, or a two-finger pinch, change it. Every stroke is undoable and is saved
   with the character as a list of small moves, so it costs little and works on anyone. */
const XS4S = { r: .30 };
function xs4Proj(p) { const M = CBT.headM, m = (typeof mCAS !== 'undefined') ? mCAS : null, V = CBT.vp; if (!M || !m || !V) return null; const w = [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
  const cw = m[3] * w[0] + m[7] * w[1] + m[11] * w[2] + m[15]; if (cw <= .01) return null; const cx = (m[0] * w[0] + m[4] * w[1] + m[8] * w[2] + m[12]) / cw, cy = (m[1] * w[0] + m[5] * w[1] + m[9] * w[2] + m[13]) / cw; return [V.x + (cx * .5 + .5) * V.w, V.y + (.5 - cy * .5) * V.h, cw]; }
/* which point of the head is under the finger: the nearest vertex on screen, frontmost among the close ones */
function xs4Pick(x, y) { const A = XS4.anchorsPending; if (!A || !A.v || A.uid !== CAS.draft.uid) return null; const v = A.v; let best = null, bs = 1e9; const rad = 14;
  for (let k = 0; k + 15 < v.length; k += 16) { if (Math.floor(v[k + 9] + .02) !== 2) continue; const m = v[k + 12]; if (m === 2 || m === 13 || (m >= 7 && m <= 10)) continue; const q = xs4Proj([v[k], v[k + 1], v[k + 2]]); if (!q) continue; const dd = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (dd > rad * rad) continue;
    const sc = q[2] * 40 + Math.sqrt(dd) * .02; if (sc < bs) { bs = sc; best = [v[k], v[k + 1], v[k + 2]]; } }
  return best && { p: best, ipd: A.ipd, ey: A.ey }; }
/* turn a drag on screen into a move in the head's own space: the smallest 3D move whose picture is the drag (a 2x3 pseudo-inverse) */
function xs4Unproject(p, dx, dy) { const e = .004, q0 = xs4Proj(p); if (!q0) return [0, 0, 0]; const J = [0, 1, 2].map(a => { const pp = p.slice(); pp[a] += e; const q = xs4Proj(pp); return q ? [(q[0] - q0[0]) / e, (q[1] - q0[1]) / e] : [0, 0]; });
  const a = J[0][0] ** 2 + J[1][0] ** 2 + J[2][0] ** 2, b = J[0][0] * J[0][1] + J[1][0] * J[1][1] + J[2][0] * J[2][1], c = J[0][1] ** 2 + J[1][1] ** 2 + J[2][1] ** 2, det = a * c - b * b; if (Math.abs(det) < 1e-9) return [0, 0, 0];
  const l1 = (c * dx - b * dy) / det, l2 = (a * dy - b * dx) / det; return [0, 1, 2].map(i => J[i][0] * l1 + J[i][1] * l2); }
/* apply the strokes to a built head (stride 16): every vertex near a stroke's centre moves with it, smoothly */
/* where the features sit on this head, in eye-widths below the eye line: mouth, nose tip and chin, measured on the mesh */
const xs4IsSkin = m => m === 0 || m >= 32; /* MakeHuman skin carries its morph index in that slot; the game's own skin is 0 */
function xs4FeatLines(v, ipd, ey) { const B = new Map(); for (let k = 0; k + 15 < v.length; k += 16) { if (Math.floor(v[k + 9] + .02) !== 2 || !xs4IsSkin(v[k + 12])) continue; if (Math.abs(v[k] / ipd) > .1) continue; const w = Math.round((ey - v[k + 1]) / ipd * 20) / 20, z = v[k + 2] / ipd; if (!B.has(w) || z < B.get(w)) B.set(w, z); }
  let wN = .7, zN = 0; for (const [w, z] of B) if (w > .2 && w < 1.1 && z < zN) { zN = z; wN = w; } let wC = wN + .8; for (const [w, z] of B) if (w > wN + .4 && w < 2.2 && z < zN * .78 && w > wC) wC = w; if (wC === wN + .8) for (const [w, z] of B) if (w > wN + .4 && w < 2.2 && z < zN * .78) wC = Math.max(wC, w);
  const wM = wN + .36 * (wC - wN), H = new Map(); for (let k = 0; k + 15 < v.length; k += 16) { if (Math.floor(v[k + 9] + .02) !== 2 || !xs4IsSkin(v[k + 12]) || v[k + 2] / ipd > -.45) continue; const w = Math.round((ey - v[k + 1]) / ipd * 10) / 10, u = Math.abs(v[k] / ipd); if (!H.has(w) || u > H.get(w)) H.set(w, u); }
  const hw = w => { const a = H.get(Math.round(w * 10) / 10); return a == null ? null : a; };
  return { wN, wM, wC, jawU: Math.max(.45, Math.min(1.1, (hw(wM + .3) || .8) * .9)), cheekU: Math.max(.5, Math.min(1.0, (hw(wN - .1) || 1) * .72)) }; }
/* the features a hand can take hold of, as soft ellipses on the face (eye-widths; u across, w down from the eye line, z depth) */
function xs4Regions() { const F = XS4.feat || { wM: 1.05, wN: .75, wC: 1.7, jawU: .8, cheekU: .75 }, z0 = -1.1;
  return [
    { id: 'brow', n: 'Brow', c: [.55, -.3, z0], e: [.36, .13, .6], lat: 1 },
    { id: 'eye', n: 'Eye', c: [.5, 0, z0], e: [.3, .15, .6], lat: 1 },
    { id: 'bridge', n: 'Bridge of the nose', c: [0, F.wN * .42, z0 - .2], e: [.14, F.wN * .3, .7], lat: 0 },
    { id: 'tip', n: 'Nose tip', c: [0, F.wN, z0 - .4], e: [.22, .13, .7], lat: 0 },
    { id: 'cheek', n: 'Cheek', c: [F.cheekU, F.wN - .05, z0 + .15], e: [.26, .26, .7], lat: 1 },
    { id: 'mouth', n: 'Mouth', c: [0, F.wM, z0 - .1], e: [.42, .15, .7], lat: 0 },
    { id: 'chin', n: 'Chin', c: [0, F.wC - .13, z0], e: [.28, .15, .8], lat: 0 },
    { id: 'jaw', n: 'Jaw', c: [F.jawU, F.wM + .28, z0 + .45], e: [.22, .3, .8], lat: 1 },
    { id: 'forehead', n: 'Forehead', c: [0, -.8, z0 + .1], e: [.75, .32, .8], lat: 0 },
    { id: 'temple', n: 'Temple', c: [1.0, -.35, z0 + .7], e: [.2, .3, .6], lat: 1 },
    { id: 'ear', n: 'Ear', c: [1.18, .35, 0], e: [.2, .45, .6], lat: 1 } ]; }
function xs4RegionAt(u, w, z) { let best = null, bq = 1.25; for (const R of xs4Regions()) { for (const sg of R.lat ? [1, -1] : [1]) { const q = Math.hypot((u - sg * R.c[0]) / R.e[0], (w - R.c[1]) / R.e[1], (z - R.c[2]) / R.e[2]); if (q < bq) { bq = q; best = { R, sg }; } } } return best; }
/* apply the strokes to a built head (stride 16). A feature stroke moves its whole feature as one (full inside its ellipse, easing out
   around it); a free stroke is a soft ball. Mirrored strokes also move the matching spot on the other side. */
function xs4StrokeW(s, u, w, z) { const q = Math.hypot((u - s.c[0]) / s.e[0], (w - s.c[1]) / s.e[1], (z - s.c[2]) / s.e[2]); const k = s.k || 0, q1 = k ? 1.6 : 1.9; if (q <= k) return 1; if (q >= q1) return 0; const t = 1 - (q - k) / (q1 - k); return t * t * (3 - 2 * t); }
function xs4ApplyStrokes(v, S, ipd, ey) { if (!S || !S.length) return; for (const s of S) if (!s.e) s.e = [s.r || .3, s.r || .3, s.r || .3];
  const M = S.map(s => ({ c: [-s.c[0], s.c[1], s.c[2]], e: s.e, k: s.k }));
  const D = (x, y, z, out) => { const u = x / ipd, w = (ey - y) / ipd, zz = z / ipd; let X = 0, Y = 0, Z = 0; for (let i = 0; i < S.length; i++) { const s = S[i]; let g = xs4StrokeW(s, u, w, zz); if (g) { X += g * s.d[0]; Y += g * s.d[1]; Z += g * s.d[2]; } if (s.m) { g = xs4StrokeW(M[i], u, w, zz); if (g) { X -= g * s.d[0]; Y += g * s.d[1]; Z += g * s.d[2]; } } } out[0] = X * ipd; out[1] = -Y * ipd; out[2] = Z * ipd; return out; };
  const d0 = [0, 0, 0], d1 = [0, 0, 0], h = .02 * ipd, J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let k = 0; k + 15 < v.length; k += 16) { const bf = v[k + 9]; if (bf < 1.5 || bf > 2.6) continue; const x = v[k], y = v[k + 1], z = v[k + 2]; D(x, y, z, d0); if (!d0[0] && !d0[1] && !d0[2]) continue;
    /* the normal turns with the surface: n' = (I + J)^-T n, to first order n - J^T n, so shading follows the new shape */
    for (let a = 0; a < 3; a++) { D(a === 0 ? x + h : x, a === 1 ? y + h : y, a === 2 ? z + h : z, d1); J[0][a] = (d1[0] - d0[0]) / h; J[1][a] = (d1[1] - d0[1]) / h; J[2][a] = (d1[2] - d0[2]) / h; }
    const wt = Math.min(1, Math.max(0, (bf - 1.5) / .5)), nx = v[k + 3], ny = v[k + 4], nz = v[k + 5];
    let mx = nx - wt * (J[0][0] * nx + J[1][0] * ny + J[2][0] * nz), my = ny - wt * (J[0][1] * nx + J[1][1] * ny + J[2][1] * nz), mz = nz - wt * (J[0][2] * nx + J[1][2] * ny + J[2][2] * nz); const ln = Math.hypot(mx, my, mz) || 1;
    v[k + 3] = mx / ln; v[k + 4] = my / ln; v[k + 5] = mz / ln; v[k] += d0[0] * wt; v[k + 1] += d0[1] * wt; v[k + 2] += d0[2] * wt; } }


function xs4NewStroke(pk, ev) { const P = [pk.p[0] / pk.ipd, (pk.ey - pk.p[1]) / pk.ipd, pk.p[2] / pk.ipd], one = !!((ev && ev.shiftKey) || XS4S.one), hit = (XS4S.free || (ev && ev.altKey)) ? null : xs4RegionAt(P[0], P[1], P[2]);
  if (hit) { const R = hit.R; return { f: R.id, c: [hit.sg * R.c[0], R.c[1], P[2]].map(v => +v.toFixed(4)), e: R.e, k: .55, d: [0, 0, 0], m: R.lat && !one ? 1 : 0 }; }
  const r = XS4S.r; return { c: P.map(v => +v.toFixed(4)), e: [r, r, r], k: 0, d: [0, 0, 0], m: (!one && Math.abs(P[0]) > r * .6) ? 1 : 0 }; }
function xs4Label(on, x, y, t) { let el = document.getElementById('xs4lab'); if (!el) { el = document.createElement('div'); el.id = 'xs4lab'; el.style.cssText = 'position:fixed;pointer-events:none;z-index:41;font:600 13px system-ui,sans-serif;color:#ffe2a6;background:rgba(20,14,8,.72);padding:3px 8px;border-radius:9px;display:none;transform:translate(-50%,0)'; document.body.appendChild(el); }
  if (!on) { el.style.display = 'none'; return; } el.style.display = 'block'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.textContent = t; }
function xs4Shape(st, pk) { /* the ellipse of what will move, as seen on screen, for the highlight */ const ip = pk.ipd, ey = pk.ey, C = [st.c[0] * ip, ey - st.c[1] * ip, st.c[2] * ip], a = xs4Proj(C), b = xs4Proj([C[0] + st.e[0] * ip * .9, C[1], C[2]]), c = xs4Proj([C[0], C[1] - st.e[1] * ip * .9, C[2]]); if (!a || !b || !c) return null;
  const o = { x: a[0], y: a[1], rx: Math.max(10, Math.hypot(b[0] - a[0], b[1] - a[1])), ry: Math.max(10, Math.hypot(c[0] - a[0], c[1] - a[1])) }; if (st.m) { const m = xs4Proj([-C[0], C[1], C[2]]); if (m) o.mx = m[0], o.my = m[1]; } return o; }
function xs4Glow(sh, label) { for (const id of ['xs4ring', 'xs4ring2']) { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.style.cssText = 'position:fixed;pointer-events:none;border:2px solid rgba(255,214,120,.85);border-radius:50%;box-shadow:0 0 14px rgba(255,200,90,.45),inset 0 0 22px rgba(255,200,90,.22);background:radial-gradient(closest-side,rgba(255,220,140,.16),rgba(255,220,140,0));z-index:40;display:none'; document.body.appendChild(el); }
    const x = id === 'xs4ring' ? sh && sh.x : sh && sh.mx, y = id === 'xs4ring' ? sh && sh.y : sh && sh.my; if (!sh || x == null) { el.style.display = 'none'; continue; } el.style.display = 'block'; el.style.left = (x - sh.rx) + 'px'; el.style.top = (y - sh.ry) + 'px'; el.style.width = 2 * sh.rx + 'px'; el.style.height = 2 * sh.ry + 'px'; }
  xs4Label(!!(sh && label), sh ? sh.x : 0, sh ? sh.y + sh.ry + 6 : 0, label || ''); }
function xs4CanSculpt(ev) { return CAS.on && CAS.focus === 'face' && CBT.tab !== 'scan' && ev.target && ev.target.closest && !ev.target.closest('#casPanel,.casPanel,button,input,#casTabs,.casTop') && CBT.vp && ev.clientX >= CBT.vp.x && ev.clientX <= CBT.vp.x + CBT.vp.w; }
function xs4BeginGrab(x, y, mods, id) { const pk = xs4Pick(x, y); if (!pk) return false; const d = CAS.draft; try { casPush(); } catch (_) {} d.sc119 = (d.sc119 || []).slice(-79); const st = xs4NewStroke(pk, mods); d.sc119.push(st);
  XS4S.drag = { x, y, pk, st, t: 0, id, lab: (st.f && (xs4Regions().find(q => q.id === st.f) || {}).n) || 'Free shaping' }; xs4Hit('grab'); return true; }
function xs4Hover(x, y, mods) { const pk = xs4Pick(x, y); if (!pk) { xs4Glow(null); return; } const st = xs4NewStroke(pk, mods), R = st.f && xs4Regions().find(q => q.id === st.f); xs4Glow(xs4Shape(st, pk), R ? R.n : 'Free shaping'); }
function xs4MoveGrab(x, y) { const D2 = XS4S.drag; if (!D2) return; const m = xs4Unproject(D2.pk.p, x - D2.x, y - D2.y), ip = D2.pk.ipd, cap = 1.3 * Math.max(D2.st.e[0], D2.st.e[1]);
  const dd = [m[0] / ip, -m[1] / ip, m[2] / ip], n = Math.hypot(...dd), k = n > cap ? cap / n : 1; D2.st.d = dd.map(v => +(v * k).toFixed(4)); CAS.draft._v = (CAS.draft._v || 0) + 1;
  const sh = xs4Shape(D2.st, D2.pk); if (sh) { const ox = (x - D2.x) * k, oy = (y - D2.y) * k; sh.x += ox; sh.y += oy; if (sh.mx != null) { sh.mx -= ox; sh.my += oy; } } xs4Glow(sh, D2.lab); const now = performance.now(); if (now - D2.t > 45) { D2.t = now; casDirty(); } }
function xs4EndGrab() { const D2 = XS4S.drag; if (!D2) return; XS4S.drag = null; xs4Glow(null); try { if (!D2.st.d.some(v => v)) CAS.draft.sc119.pop(); casDirty(); cbRefreshAll(); } catch (_) {} }
addEventListener('pointerdown', ev => { try { if (ev.button > 0 || !xs4CanSculpt(ev)) return; if (!xs4BeginGrab(ev.clientX, ev.clientY, ev, ev.pointerId)) return; ev.stopPropagation(); ev.preventDefault(); } catch (err) { live3Err('xs4Grab', err); } }, true);
addEventListener('pointermove', ev => { try { if (!CAS.on) return; if (ev.isTrusted) XS4S.mouseT = performance.now(); const D2 = XS4S.drag;
    if (!D2) { if (!xs4CanSculpt(ev) || ev.buttons) { if (!XS4P.on) xs4Glow(null); return; } const now = performance.now(); if (now - (XS4S.ht || 0) < 40) return; XS4S.ht = now; xs4Hover(ev.clientX, ev.clientY, ev); return; }
    if (ev.pointerId !== D2.id) return; ev.stopPropagation(); xs4MoveGrab(ev.clientX, ev.clientY); } catch (err) { live3Err('xs4Sculpt', err); } }, true);
addEventListener('pointerup', ev => { if (!XS4S.drag || XS4S.drag.id === 'pad') return; xs4EndGrab(); ev.stopPropagation(); }, true);
/* with a controller: press L3 on the face to shape by hand. The left stick moves a cursor over the face (it lights what it is on);
   hold Cross/A and move the stick to drag that feature; right stick still turns and zooms; L3 or Circle/B to go back to the sliders. */
const XS4P = { on: false, x: 0, y: 0 };
function xs4PadCursor() { let el = document.getElementById('xs4cur'); if (!el) { el = document.createElement('div'); el.id = 'xs4cur'; el.style.cssText = 'position:fixed;z-index:42;pointer-events:none;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.45),0 0 10px rgba(255,220,140,.7);display:none'; document.body.appendChild(el); }
  el.style.display = XS4P.on && CAS.on ? 'block' : 'none'; el.style.left = XS4P.x + 'px'; el.style.top = XS4P.y + 'px'; }
try { casPad = (old => function (dt) { try { const g = XS4P.fake || padGet(); if (g && CAS.on && CAS.focus === 'face' && CBT.tab !== 'scan') { const B = g.buttons.map(b => b.pressed || b.value > .5), A = g.axes, P0 = XS4P.prev || []; XS4P.prev = B; const pr = i => B[i] && !P0[i];
      if (pr(10)) { XS4P.on = !XS4P.on; if (XS4P.on) { const V = CBT.vp; const S = XS4.anchorsPending && xs4Proj([0, XS4.anchorsPending.ey - .5 * XS4.anchorsPending.ipd, -.09]); XS4P.x = S ? S[0] : V.x + V.w / 2; XS4P.y = S ? S[1] : V.y + V.h / 2; } else { xs4EndGrab(); xs4Glow(null); } xs4PadCursor(); try { toast('xs4', XS4P.on ? 'Shaping by hand: move over a feature, hold ' + (typeof bn === 'function' ? bn(0) : 'Cross') + ' and move to shape it.' : 'Back to the sliders.', 2200); } catch (_) {} if (XS4P.on) return true; }
      if (XS4P.on) { if (pr(1)) { XS4P.on = false; xs4EndGrab(); xs4Glow(null); xs4PadCursor(); CBT.prev = B; return true; } const dz = v => Math.abs(v) < .18 ? 0 : v, lx = dz(A[0] || 0), ly = dz(A[1] || 0), sp = 420 * dt * (XS4S.drag ? .55 : 1);
        XS4P.x += lx * sp; XS4P.y += ly * sp; const V = CBT.vp; XS4P.x = Math.max(V.x + 4, Math.min(V.x + V.w - 4, XS4P.x)); XS4P.y = Math.max(V.y + 4, Math.min(V.y + V.h - 4, XS4P.y));
        if (B[0] && !XS4S.drag) xs4BeginGrab(XS4P.x, XS4P.y, { shiftKey: XS4S.one }, 'pad'); else if (!B[0] && XS4S.drag) xs4EndGrab(); if (XS4S.drag) xs4MoveGrab(XS4P.x, XS4P.y); else if (lx || ly || pr(10)) xs4Hover(XS4P.x, XS4P.y, {});
        if (pr(2)) { const s = CAS.draft.sc119; if (s && s.length) { s.pop(); CAS.draft._v = (CAS.draft._v || 0) + 1; casDirty(); } } if (pr(3)) { XS4S.free = !XS4S.free; XS4S.barK = ''; }
        const rx = dz(A[2] || 0), ry = dz(A[3] || 0); if (rx) { CBT.rotT = null; CAS.rot += rx * dt * 2.4; } if (ry) CBT.zoomT = Math.max(.35, Math.min(1.6, CBT.zoomT * (1 + ry * dt * 1.4))); xs4PadCursor(); CBT.prev = B; return true; } } } catch (err) { live3Err('xs4Pad', err); }
    return old.apply(this, arguments); })(casPad); } catch (e) { live3Err('xs4PadHook', e); }
XS4S.touch = new Map(); addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch') XS4S.touch.set(ev.pointerId, [ev.clientX, ev.clientY]); }, true);
addEventListener('pointermove', ev => { if (ev.pointerType !== 'touch' || !XS4S.touch.has(ev.pointerId)) return; const was = [...XS4S.touch.values()]; XS4S.touch.set(ev.pointerId, [ev.clientX, ev.clientY]); if (XS4S.touch.size !== 2 || !CAS.on) return; const now = [...XS4S.touch.values()], d0 = Math.hypot(was[0][0] - was[1][0], was[0][1] - was[1][1]), d1 = Math.hypot(now[0][0] - now[1][0], now[0][1] - now[1][1]); if (d0 > 10) XS4S.r = Math.max(.1, Math.min(.7, XS4S.r * d1 / d0)); if (XS4S.drag) { const D2 = XS4S.drag; XS4S.drag = null; if (!D2.st.d.some(v => v)) CAS.draft.sc119.pop(); xs4Glow(null); } }, true);
addEventListener('pointerup', ev => XS4S.touch.delete(ev.pointerId), true); addEventListener('pointercancel', ev => XS4S.touch.delete(ev.pointerId), true);
addEventListener('wheel', ev => { try { if (!CAS.on || !ev.shiftKey || CAS.focus !== 'face') return; XS4S.r = Math.max(.1, Math.min(.7, XS4S.r * (ev.deltaY > 0 ? .9 : 1.1))); ev.preventDefault(); ev.stopPropagation(); } catch (_) {} }, { capture: true, passive: false });
(() => { const st = document.createElement('style'); st.textContent = '#casDots{display:none!important}'; document.head.appendChild(st); })();
/* the sculpt chips beside Face / Body: feature or free hand, one side or both, and a reset; and a line saying how it works.
   Touch players have no Shift or Alt, so these are buttons too. The compass and road distance stay hidden while the creator is open. */
function xs4SculptBar() { try { const f = document.querySelector('.casfocus'); if (!f) return; let bar = f.querySelector('.xs4bar');
    const show = CAS.focus === 'face' && CBT.tab !== 'scan'; if (!bar) { bar = document.createElement('span'); bar.className = 'xs4bar'; f.appendChild(bar);
      bar.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); const k = b.dataset.xs;
        if (k === 'free') XS4S.free = !XS4S.free; else if (k === 'one') XS4S.one = !XS4S.one; else if (k === 'reset') { try { casPush(); } catch (_) {} CAS.draft.sc119 = []; CAS.draft._v = (CAS.draft._v || 0) + 1; casDirty(); try { cbRefreshAll(); } catch (_) {} }
        else if (k === 'undo') { const s = CAS.draft.sc119; if (s && s.length) { s.pop(); CAS.draft._v = (CAS.draft._v || 0) + 1; casDirty(); } } XS4S.barK = ''; xs4SculptBar(); }); }
    bar.style.display = show ? '' : 'none'; const n = (CAS.draft.sc119 || []).length, key = [XS4S.free, XS4S.one, n].join(); if (XS4S.barK === key) return; XS4S.barK = key;
    bar.innerHTML = `<button class="cchip${XS4S.free ? '' : ' on'}" data-xs="free" title="Take hold of a whole feature, or shape freely with a soft brush">${XS4S.free ? 'Free hand' : 'Features'}</button><button class="cchip${XS4S.one ? ' on' : ''}" data-xs="one" title="Shape one side only">${XS4S.one ? 'One side' : 'Both sides'}</button>` + (n ? `<button class="cchip" data-xs="undo" title="Take back the last shaping">↶</button><button class="cchip" data-xs="reset" title="Clear all hand shaping">Clear shaping</button>` : '');
    let tip = document.getElementById('xs4tip'); if (!tip) { tip = document.createElement('div'); tip.id = 'xs4tip'; tip.style.cssText = 'position:fixed;z-index:39;pointer-events:none;font:500 12.5px system-ui,sans-serif;color:#f3e3c3;background:rgba(18,12,7,.62);padding:5px 11px;border-radius:12px;transform:translateX(-50%)'; document.body.appendChild(tip); }
    const V = CBT.vp; tip.style.display = show && V ? '' : 'none'; if (V) { tip.style.left = (V.x + V.w / 2) + 'px'; tip.style.top = (V.y + V.h - 46) + 'px'; }
    tip.textContent = XS4P.on ? 'Left stick: move over a feature · hold ' + (typeof bn === 'function' ? bn(0) : 'Cross') + ' and move to shape it · ' + (typeof bn === 'function' ? bn(2) : 'Square') + ': take back · ' + (typeof bn === 'function' ? bn(3) : 'Triangle') + ': free hand · L3: sliders' : (document.body.classList.contains('pad') && performance.now() - (XS4S.mouseT || -1e9) > 4000) ? 'Press L3 to shape the face by hand.' : n ? 'Grab any part of the face and drag it. Turn the head to push features out or in.' : 'Grab any part of the face and drag: nose, lips, chin, jaw, cheeks, brows, eyes, ears. Turn the head to push them out or in.'; } catch (err) { live3Err('xs4Bar', err); } }
setInterval(function () { try { const c = document.getElementById('compass837'); if (c) c.style.visibility = (typeof CAS !== 'undefined' && CAS.on) ? 'hidden' : ''; if (typeof CAS === 'undefined' || !CAS.on) { const t = document.getElementById('xs4tip'); if (t) t.style.display = 'none'; return; } xs4SculptBar(); } catch (_) {} }, 150); /* a timer, not the game tick: the world tick is paused while the creator is open */
(() => { const st = document.createElement('style'); st.textContent = '.xs4bar{display:inline-flex;gap:6px;margin-left:10px}.xs4bar .cchip.on{background:#b5402f;color:#fff}'; document.head.appendChild(st); })();


/* ---------- the face as an equation ----------
   Jessie: the AI should treat the whole face like a math equation, measuring the proportions while accounting for light and angle.
   - Angle: the 68 landmarks are fitted to a 3D face (the game face's own frontal landmarks for width and height, with depths from adult
     soft-tissue anatomy: the nose tip about .6 eye-widths in front of the eyes, the jaw angles about .6 behind). A weak-perspective fit
     gives the head's turn, tilt and roll; each landmark is then turned back to face the camera before anything is measured.
   - Light: the landmark finder looks at a light-evened copy of the photo (each pixel divided by its neighbourhood's brightness), so a
     shadow down one side or a bright window does not pull the points; skin and hair colour come from the lit side; the photo detail
     laid on the face has its light divided out.
   - Proportions: sixteen measurements, each in eye-widths (the distance between the eye centres): eye width, opening and tilt, the
     space between the eyes, brow height, nose width and length, mouth width and corner tilt, both lips, lower face, face, jaw and chin
     widths, chin height. Each has a natural spread across adults; the error is how many spreads apart photo and character are. */
const XS4_Z = (() => { const z = new Array(68).fill(0); for (let i = 0; i <= 16; i++) { const t = Math.abs(i - 8) / 8; z[i] = -.15 + .8 * t * t; } [17, 21, 22, 26].forEach((i, j) => z[i] = j % 3 ? -.2 : .02); [18, 19, 20, 23, 24, 25].forEach(i => z[i] = -.16);
  z[27] = -.22; z[28] = -.36; z[29] = -.5; z[30] = -.62; z[31] = -.3; z[32] = -.38; z[33] = -.43; z[34] = -.38; z[35] = -.3; [36, 45].forEach(i => z[i] = .14); [39, 42].forEach(i => z[i] = -.04); [37, 38, 40, 41, 43, 44, 46, 47].forEach(i => z[i] = .02);
  for (let i = 48; i <= 67; i++) z[i] = -.36; [48, 54, 60, 64].forEach(i => z[i] = -.18); [51, 62, 66, 57].forEach(i => z[i] = -.44); return z; })();
function xs4Model(base) { const N = xs4Norm(base); return N.map((p, i) => [p[0], p[1], XS4_Z[i]]); }
function xs4Frontal(P, M) { try { const n = 68, cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n, m0 = [0, 1, 2].map(a => M.reduce((s, q) => s + q[a], 0) / n);
    const X = M.map(q => [q[0] - m0[0], q[1] - m0[1], q[2] - m0[2]]), x = P.map(p => [p[0] - cx, p[1] - cy]);
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [[0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) A[a][b] += X[i][a] * X[i][b]; B[0][a] += x[i][0] * X[i][a]; B[1][a] += x[i][1] * X[i][a]; }
    const Ai = xs4Inv3(A); if (!Ai) throw 0; const Mr = B.map(r => [0, 1, 2].map(j => r[0] * Ai[0][j] + r[1] * Ai[1][j] + r[2] * Ai[2][j]));
    const l1 = Math.hypot(...Mr[0]), l2 = Math.hypot(...Mr[1]), s = (l1 + l2) / 2; let r1 = Mr[0].map(v => v / l1), r2 = Mr[1].map(v => v / l2); const dt = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2]; r2 = r2.map((v, i) => v - dt * r1[i]); const l = Math.hypot(...r2); r2 = r2.map(v => v / l);
    const r3 = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]];
    const pts = P.map((p, i) => { const c = [x[i][0] / s, x[i][1] / s, r3[0] * X[i][0] + r3[1] * X[i][1] + r3[2] * X[i][2]]; return [r1[0] * c[0] + r2[0] * c[1] + r3[0] * c[2], r1[1] * c[0] + r2[1] * c[1] + r3[1] * c[2]]; });
    const deg = 180 / Math.PI, fit = { yaw: Math.asin(Math.max(-1, Math.min(1, r1[2]))) * deg, pitch: -Math.asin(Math.max(-1, Math.min(1, r2[2]))) * deg, roll: Math.atan2(r1[1], r1[0]) * deg };
    /* cross-check with the simplest reading of the head: roll from the eye line, turn from how far the nose tip sits off the eyes' middle
       (the tip stands about .6 eye-widths proud). If the full fit disagrees, trust the simple one: a turn the nose does not show is not real. */
    const N = xs4Norm(P), mid = (N[39][0] + N[42][0]) / 2, yawN = Math.asin(Math.max(-.6, Math.min(.6, (N[30][0] - mid) / .62))) * deg, eL = P[36], eR = P[45], rollE = Math.atan2(eR[1] - eL[1], eR[0] - eL[0]) * deg;
    if (Math.abs(fit.yaw - yawN) > 8 || Math.abs(fit.roll - rollE) > 6 || Math.abs(fit.pitch) > 15) { const out = xs4Turn(P, yawN, rollE); return { pts: out, pose: { yaw: yawN, pitch: 0, roll: rollE, simple: 1 } }; }
    return { pts, pose: fit }; } catch (_) { return { pts: P, pose: { yaw: 0, pitch: 0, roll: 0 } }; } }
/* turn the points back by a known turn and roll, using the anatomical depths */
function xs4Turn(P, yawD, rollD) { const N = xs4Norm(P), y = yawD * Math.PI / 180, cy = Math.cos(y), sy = Math.sin(y); void rollD; return N.map((p, i) => [(p[0] - XS4_Z[i] * sy) / Math.max(.5, cy), p[1]]); }
function xs4Inv3(m) { const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2], A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C; if (Math.abs(det) < 1e-12) return null;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]]; }
const XS4_MEAS = [
  ['eyeW', 'Eye width', .03, 1.2], ['eyeOpen', 'Eye opening', .05, 1.1], ['eyeTilt', 'Eye tilt', .04, .7], ['innerGap', 'Space between the eyes', .04, 1.2], ['browH', 'Brow height', .05, 1.1],
  ['noseW', 'Nose width', .05, 1.3], ['noseL', 'Nose length', .07, 1.2], ['mouthW', 'Mouth width', .07, 1.2], ['mouthTilt', 'Mouth corners', .03, 1], ['lipU', 'Upper lip', .025, .8], ['lipL', 'Lower lip', .03, .8],
  ['lowerF', 'Lower face', .1, 1.3], ['faceW', 'Face width', .1, 1.2], ['jawW', 'Jaw width', .1, 1.2], ['chinW', 'Chin width', .06, .7], ['chinH', 'Chin height', .06, .9] ];
function xs4Measure(P) { const D = xs4D, m = (I) => I.reduce((a, i) => [a[0] + P[i][0] / I.length, a[1] + P[i][1] / I.length], [0, 0]), eL = m([36, 37, 38, 39, 40, 41]), eR = m([42, 43, 44, 45, 46, 47]), ipd = D(eL, eR) || 1, ey = (eL[1] + eR[1]) / 2;
  const open = ((D(P[37], P[41]) + D(P[38], P[40])) / 2 / D(P[36], P[39]) + (D(P[43], P[47]) + D(P[44], P[46])) / 2 / D(P[42], P[45])) / 2;
  const browY = (m([18, 19, 20])[1] + m([23, 24, 25])[1]) / 2, mc = m([62, 66]);
  return { eyeW: (D(P[36], P[39]) + D(P[42], P[45])) / 2 / ipd, eyeOpen: open, eyeTilt: ((P[39][1] - P[36][1]) + (P[42][1] - P[45][1])) / 2 / ipd, innerGap: D(P[39], P[42]) / ipd, browH: (ey - browY) / ipd,
    noseW: D(P[31], P[35]) / ipd, noseL: (P[33][1] - P[27][1]) / ipd, mouthW: D(P[48], P[54]) / ipd, mouthTilt: (mc[1] - (P[48][1] + P[54][1]) / 2) / ipd, lipU: D(P[51], P[62]) / ipd, lipL: D(P[66], P[57]) / ipd,
    lowerF: (P[8][1] - P[33][1]) / ipd, faceW: D(P[1], P[15]) / ipd, jawW: D(P[4], P[12]) / ipd, chinW: D(P[7], P[9]) / ipd, chinH: (P[8][1] - P[57][1]) / ipd }; }
function xs4EqErr(A, B) { let e = 0, n = 0; for (const [k, , sd, w] of XS4_MEAS) { const a = A[k], b = B[k]; if (!isFinite(a) || !isFinite(b)) continue; e += w * ((a - b) / sd) ** 2; n += w; } return n ? e / n : 0; }
/* the light-evened copy the landmark finder sees */
function xs4Even(cv) { try { const W = cv.width, H = cv.height; if (W < 8 || H < 8) return cv; const g = cv.getContext('2d', { willReadFrequently: true }), D = g.getImageData(0, 0, W, H), p = D.data, L = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) L[i] = .299 * p[i * 4] + .587 * p[i * 4 + 1] + .114 * p[i * 4 + 2]; const r = Math.max(4, Math.round(Math.min(W, H) / 10)), T = new Float32Array(W * H), B2 = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x <= r; x++) s += L[y * W + Math.max(0, Math.min(W - 1, x))]; for (let x = 0; x < W; x++) { T[y * W + x] = s / (2 * r + 1); s += L[y * W + Math.min(W - 1, x + r + 1)] - L[y * W + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += T[Math.max(0, Math.min(H - 1, y)) * W + x]; for (let y = 0; y < H; y++) { B2[y * W + x] = s / (2 * r + 1); s += T[Math.min(H - 1, y + r + 1) * W + x] - T[Math.max(0, y - r) * W + x]; } }
    let mean = 0; for (let i = 0; i < W * H; i++) mean += B2[i]; mean /= W * H; const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d'), OD = og.createImageData(W, H), q = OD.data;
    for (let i = 0; i < W * H; i++) { const k = Math.max(.6, Math.min(2.2, mean / Math.max(8, B2[i]))), f = .65 * k + .35; for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.min(255, p[i * 4 + c] * f); q[i * 4 + 3] = 255; } og.putImageData(OD, 0, 0); return o; } catch (_) { return cv; } }
(function xs4EvenHook() { try { if (!window.AS1193 || !AS1193.lnet || AS1193.lnet._xs4) { setTimeout(xs4EvenHook, 800); return; } const L = AS1193.lnet, old = L.detectLandmarks.bind(L); L.detectLandmarks = function (cv) { return old(cv && cv.getContext ? xs4Even(cv) : cv); }; L._xs4 = 1; xs4Hit('even'); } catch (_) { setTimeout(xs4EvenHook, 1500); } })();
/* the numbers, shown to the player under the scan: what was measured, what the character now has, and how close each is */
function xs4SheetHTML() { const T = XS4.TM, C = XS4.CM; if (!T || !C) return ''; const P = XS4.pose || {};
  const rows = XS4_MEAS.map(([k, n, sd]) => { const z = Math.abs((C[k] - T[k]) / sd), ok = Math.max(0, Math.round(100 - 30 * z)); return `<tr><td>${n}</td><td>${T[k].toFixed(2)}</td><td>${C[k].toFixed(2)}</td><td style="color:${ok > 80 ? '#9fd88a' : ok > 55 ? '#e8c46a' : '#e88a6a'}">${ok}%</td></tr>`; }).join('');
  return `<div class="xs4sh"><b>Your face, measured</b><br><span>Head turned ${Math.abs(P.yaw || 0).toFixed(0)}°, tilted ${Math.abs(P.pitch || 0).toFixed(0)}°, rolled ${Math.abs(P.roll || 0).toFixed(0)}° — corrected before measuring. Every number is in eye-widths (the space between the eye centres); the character's sliders were solved to make the right column match the left.</span><table><tr><th></th><th>Photo</th><th>Character</th><th>Match</th></tr>${rows}</table></div>`; }
try { cu1193ScanDecorate = (old => function () { const r = old.apply(this, arguments); try { const el = $('#scan'), mid = el && el.querySelector('.scmid'); if (mid) { let s = mid.querySelector('#xs4sheet'); if (!s) { s = document.createElement('div'); s.id = 'xs4sheet'; mid.appendChild(s); } const h = CU1193.ph.busy ? '' : xs4SheetHTML(); if (s._h !== h) { s._h = h; s.innerHTML = h; } } } catch (_) {} return r; })(cu1193ScanDecorate); } catch (e) { live3Err('xs4Sheet', e); }
(() => { const st = document.createElement('style'); st.textContent = '#xs4sheet{position:absolute;left:10px;top:58px;width:min(400px,30vw);max-height:calc(100% - 200px);overflow:auto;z-index:5}#xs4sheet:empty{display:none}#xs4sheet .xs4sh{margin:0;padding:.55rem .7rem;font:12px system-ui,sans-serif;color:#eadcc2;background:rgba(20,14,9,.86);border:1px solid rgba(255,220,160,.18);border-radius:10px}#xs4sheet .xs4sh span{opacity:.7}#xs4sheet table{border-collapse:collapse;width:100%;margin-top:.3rem}#xs4sheet td,#xs4sheet th{padding:2px 6px;text-align:right;border-bottom:1px solid rgba(255,255,255,.07)}#xs4sheet td:first-child{text-align:left}'; document.head.appendChild(st); })();


/* ---------- the photo wraps the character's own features ----------
   Jessie: the photo should wrap around the character's features, and be sculpted with them so everything goes together seamlessly.
   - Wrap: after the proportions are solved, the finished face is rendered and its 68 points found; each point is turned into the face
     frame the shader uses. The photo is then cut into triangles between its own 68 points (plus points up the forehead and out to the
     edges) and each triangle is stretched onto the matching triangle of the character, so the photo's eyes sit on the character's eyes,
     its nose on the nose, its lips on the lips, its jaw on the jaw.
   - Sculpt: every head vertex keeps where it was before any reshaping (in a slot head vertices never use), and the shader lays the photo
     by that original place. Drag the nose, the chin or the jaw, by hand or by slider-free shaping, and the photo moves with the skin. */
function xs4Delaunay(pts) { const n = pts.length, big = 1e4, P = pts.concat([[-big, -big], [big, -big], [0, big]]); let T = [[n, n + 1, n + 2]];
  const cc = t => { const [a, b, c] = t.map(i => P[i]), d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-12) return [0, 0, Infinity]; const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d, uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [ux, uy, (a[0] - ux) ** 2 + (a[1] - uy) ** 2]; };
  for (let i = 0; i < n; i++) { const p = P[i], bad = [], keep = []; for (const t of T) { const c = cc(t); ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < c[2]) ? bad.push(t) : keep.push(t); }
    const E = new Map(); for (const t of bad) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const k = a < b ? a + ',' + b : b + ',' + a; E.set(k, E.has(k) ? null : [a, b]); }
    T = keep; for (const e of E.values()) if (e) T.push([e[0], e[1], i]); }
  return T.filter(t => t.every(i => i < n)); }
function xs4WarpDraw(g, cv, P, Q, F) { const { cx, cy, ipd, cs, sn, su, sv } = F;
  /* source points in photo pixels, destination points in map texels */
  const toTex = q => [(q[0] - XS4_PU0) / su, (q[1] - XS4_PV0) / sv], fromFrame = (u, v) => [cx + ipd * (cs * u - sn * v), cy + ipd * (sn * u + cs * v)];
  const Np = xs4Norm(P), src = P.map(p => p.slice()), dst = Q.map(toTex);
  for (let i = 17; i <= 26; i++) { for (const up of [.5, 1.05]) { src.push(fromFrame(Np[i][0] * (1 + up * .12), Np[i][1] - up)); dst.push(toTex([Q[i][0] * (1 + up * .12), Q[i][1] - up])); } }
  for (const [u, v] of [[XS4_PU0, XS4_PV0], [0, XS4_PV0], [XS4_PU1, XS4_PV0], [XS4_PU0, .6], [XS4_PU1, .6], [XS4_PU0, XS4_PV1], [0, XS4_PV1], [XS4_PU1, XS4_PV1]]) { src.push(fromFrame(u, v)); dst.push(toTex([u, v])); }
  const tris = xs4Delaunay(dst); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  for (const [i, j, k] of tris) { const s0 = src[i], s1 = src[j], s2 = src[k], d0 = dst[i], d1 = dst[j], d2 = dst[k];
    const den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1]); if (Math.abs(den) < 1e-9) continue;
    const a = (d0[0] * (s1[1] - s2[1]) + d1[0] * (s2[1] - s0[1]) + d2[0] * (s0[1] - s1[1])) / den, c = (d0[0] * (s2[0] - s1[0]) + d1[0] * (s0[0] - s2[0]) + d2[0] * (s1[0] - s0[0])) / den,
      e = (d0[0] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[0] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[0] * (s0[0] * s1[1] - s1[0] * s0[1])) / den,
      b = (d0[1] * (s1[1] - s2[1]) + d1[1] * (s2[1] - s0[1]) + d2[1] * (s0[1] - s1[1])) / den, d = (d0[1] * (s2[0] - s1[0]) + d1[1] * (s0[0] - s2[0]) + d2[1] * (s1[0] - s0[0])) / den,
      f = (d0[1] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[1] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[1] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    const mx = (d0[0] + d1[0] + d2[0]) / 3, my = (d0[1] + d1[1] + d2[1]) / 3, grow = q => [q[0] + (q[0] - mx) * .04 + Math.sign(q[0] - mx) * .4, q[1] + (q[1] - my) * .04 + Math.sign(q[1] - my) * .4];
    const [e0, e1, e2] = [d0, d1, d2].map(grow); g.save(); g.beginPath(); g.moveTo(e0[0], e0[1]); g.lineTo(e1[0], e1[1]); g.lineTo(e2[0], e2[1]); g.closePath(); g.clip(); g.setTransform(a, b, c, d, e, f); g.drawImage(cv, 0, 0); g.restore(); }
  XS4.warpN = tris.length; }
/* the character's 68 points in the shader's face frame, from a fresh front render */
async function xs4FacePtsFrame() { const lm = await xs4RenderLM(true); if (!lm) return null; const lc = XS4.lmc && XS4.lmc[CAS.draft.uid]; if (!lc) return null; const h = lc[0], ey = lc[1], ez = lc[2];
  const C = xs4Proj([0, ey, ez]), R = xs4Proj([h, ey, ez]), Dn = xs4Proj([0, ey - 2 * h, ez]); if (!C || !R || !Dn) return null; const k = 2 * (R[0] - C[0]); /* screen pixels per eye-width, signed so +u is the mesh's +x */
  const pr = CBT.vp && document.querySelector('canvas'), sc = pr ? pr.clientWidth / pr.width : 1; /* landmarks are in canvas pixels, the projection in page pixels */
  /* screen = C + u·2(R−C) + v·(Dn−C): invert that 2×2 so a turned or tilted head still lands in its own frame */
  const ax = 2 * (R[0] - C[0]), ay = 2 * (R[1] - C[1]), bx = Dn[0] - C[0], by = Dn[1] - C[1], det = ax * by - ay * bx; if (Math.abs(det) < 1e-6) return null; void k;
  const toF = (X, Y) => { const x = X - C[0], y = Y - C[1]; return [(x * by - y * bx) / det, (ax * y - ay * x) / det]; };
  const Q = lm.map(p => toF(p[0] * sc, p[1] * sc));
  try { const A = XS4.anchorsPending, v = A && A.uid === CAS.draft.uid && A.v; if (v) { const acc = { 1: [0, 0, 0, 0], '-1': [0, 0, 0, 0] }; for (let i = 0; i + 15 < v.length; i += 16) { if (v[i + 12] !== 13 || Math.floor(v[i + 9] + .02) !== 2) continue; const a = acc[v[i] > 0 ? 1 : -1]; a[0] += v[i]; a[1] += v[i + 1]; a[2] += v[i + 2]; a[3]++; }
      for (const sg of [1, -1]) { const a = acc[sg]; if (a[3] < 20) continue; const pp = xs4Proj([a[0] / a[3], a[1] / a[3], a[2] / a[3]]); if (!pp) continue; const T = toF(pp[0], pp[1]);
        for (const [eye, brow] of [[[36, 37, 38, 39, 40, 41], [17, 18, 19, 20, 21]], [[42, 43, 44, 45, 46, 47], [22, 23, 24, 25, 26]]]) { const c = eye.reduce((o, i) => [o[0] + Q[i][0] / 6, o[1] + Q[i][1] / 6], [0, 0]); if (Math.sign(c[0]) !== Math.sign(T[0])) continue;
          const dx = T[0] - c[0], dy = T[1] - c[1]; for (const i of eye) { Q[i][0] += dx; Q[i][1] += dy; } for (const i of brow) { Q[i][0] += dx * .8; Q[i][1] += dy * .8; } XS4.eyeFix = (XS4.eyeFix || []).concat([[+dx.toFixed(3), +dy.toFixed(3)]]).slice(-2); } } } } catch (_) {}
  return Q; }
async function xs4PhotoWrap() { try { const d = CAS.draft, V = SCN.V.front, P = CU1193.ph.raw; if (!d || !V || !V.img || !P) return false; CAS.rot = 0; CBT.rotT = null; d._v = (d._v || 0) + 1; casDirty(); for (let i = 0; i < 8; i++) { await xs4Grab(0); await new Promise(r => setTimeout(r, 90)); } /* let the head settle facing front */
    const Q1 = await xs4FacePtsFrame(), Q2 = await xs4FacePtsFrame(); const Q = Q1 && Q2 ? Q1.map((p, i) => [(p[0] + Q2[i][0]) / 2, (p[1] + Q2[i][1]) / 2]) : (Q1 || Q2);
    const Qs = Q && !(d.sc119 && d.sc119.length) ? xs4SymQ(Q) : Q; if (!Qs) return false; XS4.wrapQ = Qs; xs4PhotoSet(d, xs4PhotoMap(V.img, P, Qs)); d._v++; casDirty(); xs4Hit('photoWrap'); return true; } catch (err) { live3Err('xs4PhotoWrap', err); return false; } }

/* the game face is symmetrical until it is shaped by hand, so its found points are made symmetrical about the mesh's own middle line:
   that takes out the finder's wobble on a rendered face (a mouth read a little crooked would otherwise lay the photo's lips crooked) */
const XS4_MIR = (() => { const m = []; for (let i = 0; i < 68; i++) m[i] = i; const pr = (a, b) => { m[a] = b; m[b] = a; }; for (let i = 0; i < 8; i++) pr(i, 16 - i); for (let i = 0; i < 5; i++) pr(17 + i, 26 - i);
  pr(31, 35); pr(32, 34); pr(36, 45); pr(37, 44); pr(38, 43); pr(39, 42); pr(40, 47); pr(41, 46); pr(48, 54); pr(49, 53); pr(50, 52); pr(55, 59); pr(56, 58); pr(60, 64); pr(61, 63); pr(65, 67); return m; })();
function xs4SymQ(Q) { return Q.map((p, i) => { const q = Q[XS4_MIR[i]]; return i === XS4_MIR[i] ? [0, p[1]] : [(p[0] - q[0]) / 2, (p[1] + q[1]) / 2]; }); }

/* Jessie: line up the eyes and brows above all, keep the marks that make a face theirs (moles, lines), and leave the mouth out. The photo
   fades out in a soft oval a little larger than the lips, so the game's own mouth shows there; around the eyes and on the forehead the
   photo's fine detail is kept whole, which is where creases, crow's feet and most moles are. */
function xs4MouthCut(u, v, N) { if (!N || N.length < 60) return 1; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 48; i < 60; i++) { x0 = Math.min(x0, N[i][0]); x1 = Math.max(x1, N[i][0]); y0 = Math.min(y0, N[i][1]); y1 = Math.max(y1, N[i][1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + .1, ry = (y1 - y0) / 2 + .07, q = Math.hypot((u - cx) / rx, (v - cy) / ry); return q <= 1 ? 0 : q >= 1.35 ? 1 : (q - 1) / .35; }

/* ===== b9_ycust.js: a life on the island, with an AI ruler (29 Nov, Jessie: "if you play a custom character, you will not be in charge of
   the laws, make an AI that will play as the player ... the custom character should allow you to choose look, culture, race, and
   religion") =====
   A new start on the menu: "A Life on the Island". You make a person of any group in the heir's time (a Castilian settler; a Keilan of
   Olvunsa or Tavikeila; a woman or man from the mainland, held, freed or run away; an English factor or convict; a Norman colonist or a
   woman off the Paris list), choose their people, ancestry, faith (and a hidden one), tongues and family, then their look in the game's
   own appearance editor. The heir of Lerma rules, played by the game: a personality rolled for each game (pious, greedy, merciful, harsh)
   tilts every decision the heir would have made (the ships, the council, the friar's reports), with chance on top. You can petition the
   heir. Freedom from bondage comes only by the real roads: work and save and buy the carta, a ticket of leave, running, or a change in
   the law. */
const CU3 = { hits: {} };
function cu3Hit(k) { CU3.hits[k] = (CU3.hits[k] || 0) + 1; }
function cu3S() { return P118.cu3 || null; }
function cu3Custom() { return !!(P118 && P118.cu3 && P118.cu3.on); }
const CU3_ROLES = [
  ['castilian', 'Castilian settler', 'A farmer’s house at Santa María de Lerma. Castilian is your tongue and the Church your faith.'],
  ['keilan_olv', 'Keilan of Olvunsa', 'The forest village in the wet woods: Keilan first, the old ways, the pact.'],
  ['keilan_tav', 'Keilan of Tavikeila', 'The hamlet of two hearths: wages in barley, a baptismal name, Keilan at home.'],
  ['afr_held', 'From the mainland, held', 'Taken by the ships and held at the quarters. Freedom only by the real roads: savings and a carta, running, or the law.'],
  ['afr_freed', 'From the mainland, freed', 'You bought your carta. The free quarters, a trade, and the people who came on the same boat.'],
  ['afr_maroon', 'From the mainland, run away', 'You ran. The woods took you in; the palenque in the high ground is forming.'],
  ['en_factor', 'English factor', 'A London house’s agent at Botolph’s Hard: cloth for wine, and the prayer book in a chest.'],
  ['en_convict', 'English convict', 'Transported for seven years for stealing linen off a hedge, assigned to a master at Santa María.'],
  ['fr_colon', 'Norman colonist', 'A grant at Grainville: the apple pips you brought, a longère to raise.'],
  ['fr_fille', 'A woman off the Paris list', 'Put on a police list at the Salpêtrière as “fit for the islands”, never tried. Grainville, and your own choice of husband, or none.']];
const CU3_ANCESTRY = [['castilian', 'Castilian', [.55, .8]], ['keilan', 'Keilan (island-born, of the old islanders)', [.38, .62]], ['ndasaro', 'Ndasaro (the Saro river)', [.12, .26]], ['talowe', 'Tálowe (the forest towns)', [.1, .24]], ['hirombe', 'Hirombe (the coast)', [.14, .3]], ['english', 'English', [.7, .92]], ['french', 'French', [.62, .88]], ['mixed', 'Of two hearths', [.3, .6]]];
const CU3_FAITHS = [['catholic', 'The Church of Rome'], ['keilan', 'The Keilan way'], ['mainland', 'The gods of the mainland'], ['protestant', 'The Church of England']];
const CU3_TONGUES = [['castilian', 'Castilian'], ['keilan', 'Keilan'], ['english', 'English'], ['french', 'French'], ['saro', 'Saro'], ['talo', 'Tálo'], ['hiromb', 'Hiromb']];
const CU3_DEF = { castilian: ['castilian', 'catholic', ['castilian']], keilan_olv: ['keilan', 'keilan', ['keilan']], keilan_tav: ['keilan', 'catholic', ['keilan', 'castilian']], afr_held: ['ndasaro', 'mainland', ['saro']], afr_freed: ['talowe', 'mainland', ['talo', 'castilian']],
  afr_maroon: ['hirombe', 'mainland', ['hiromb', 'keilan']], en_factor: ['english', 'protestant', ['english', 'castilian']], en_convict: ['english', 'protestant', ['english']], fr_colon: ['french', 'catholic', ['french']], fr_fille: ['french', 'catholic', ['french']] };
/* ------------------------------------------------------------------ the creator --------------------------------------------------- */
function cu3Creator() { const C = { role: 'castilian', sex: 'f', age: 22, name: '', anc: 'castilian', faith: 'catholic', hidden: '', tongues: ['castilian'], family: 'single', spouse: 'same' };
  const box = document.createElement('div'); box.id = 'cu3start'; box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(16,12,9,.97);overflow:auto';
  const chip = (k, v, label, on) => '<button class="btn' + (on ? ' pri' : '') + '" data-k="' + k + '" data-v="' + v + '" style="display:inline-block;width:auto;min-height:0;margin:.15rem;padding:.35rem .7rem;font-size:.85rem">' + htmlText67(label) + '</button>';
  const setRole = r => { C.role = r; const d = CU3_DEF[r]; C.anc = d[0]; C.faith = d[1]; C.tongues = d[2].slice(); if (r === 'fr_fille') C.sex = 'f'; };
  const draw = () => { const R = CU3_ROLES.find(r => r[0] === C.role);
    box.innerHTML = '<div class="panel" style="max-width:720px;max-height:92vh;overflow:auto"><h2>A life on the island</h2><p class="small">' + htmlText67('The heir’s time, eighteen years after Don Álvaro de Lerma took the island. The heir rules and the game plays the heir. You are someone else.') + '</p>' +
      '<h3>Who you are</h3><div>' + CU3_ROLES.map(r => chip('role', r[0], r[1], C.role === r[0])).join('') + '</div><p class="small">' + htmlText67(R[2]) + '</p>' +
      '<h3>Your people and ancestry</h3><div>' + CU3_ANCESTRY.map(a => chip('anc', a[0], a[1], C.anc === a[0])).join('') + '</div>' +
      '<h3>Woman or man, and age</h3><div>' + chip('sex', 'f', 'Woman', C.sex === 'f') + (C.role === 'fr_fille' ? '' : chip('sex', 'm', 'Man', C.sex === 'm')) + [18, 22, 30, 40, 55].map(a => chip('age', a, String(a), C.age === a)).join('') + '</div>' +
      '<h3>Faith</h3><div>' + CU3_FAITHS.map(f => chip('faith', f[0], f[1], C.faith === f[0])).join('') + '</div><p class="small">' + htmlText67('A hidden faith (you profess the Church in public):') + '</p><div>' + chip('hidden', '', 'None', !C.hidden) + CU3_FAITHS.filter(f => f[0] !== 'catholic').map(f => chip('hidden', f[0], f[1], C.hidden === f[0])).join('') + '</div>' +
      '<h3>Tongues you speak</h3><div>' + CU3_TONGUES.map(t => chip('tongue', t[0], t[1], C.tongues.includes(t[0]))).join('') + '</div>' +
      '<h3>Family</h3><div>' + chip('family', 'single', 'Alone', C.family === 'single') + chip('family', 'married', 'Married', C.family === 'married') + chip('family', 'child', 'Married, with a child', C.family === 'child') + '</div>' +
      (C.family !== 'single' ? '<div>' + chip('spouse', 'same', 'Spouse of my people', C.spouse === 'same') + chip('spouse', 'other', 'Spouse of another people', C.spouse === 'other') + '</div>' : '') +
      '<h3>Name</h3><input id="cu3name" placeholder="Leave empty for a name of your people" value="' + htmlText67(C.name) + '" style="width:100%;padding:.4rem;font-size:1rem">' +
      '<p class="small">' + htmlText67('Next you choose your look in the appearance editor. Your skin is set from your ancestry; you can change everything there.') + '</p><div style="display:flex;gap:.5rem;margin-top:.5rem"><button class="btn pri" id="cu3go">Begin</button><button class="btn" id="cu3back">Back</button></div></div>';
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const k = b.dataset.k, v = b.dataset.v; C.name = (box.querySelector('#cu3name') || {}).value || C.name;
      if (k === 'role') setRole(v); else if (k === 'age') C.age = +v; else if (k === 'tongue') { C.tongues = C.tongues.includes(v) ? C.tongues.filter(t => t !== v) : C.tongues.concat(v); if (!C.tongues.length) C.tongues = [v]; } else if (k === 'hidden') C.hidden = v; else C[k] = v; draw(); });
    box.querySelector('#cu3go').onclick = ev => { ev.stopPropagation(); C.name = box.querySelector('#cu3name').value.trim(); box.remove(); cu3Begin(C); };
    box.querySelector('#cu3back').onclick = ev => { ev.stopPropagation(); box.remove(); }; };
  draw(); document.body.appendChild(box); }
setInterval(() => { try { if (running && !(typeof DEMO94 !== 'undefined' && DEMO94.on)) return; /* adopted from [PLAYFIX v119.4 DF-1] sol: the live menu world runs behind the title, so 'running' alone hid the button */ const hb = document.getElementById('newHeir1193'); if (!hb || document.getElementById('newLife1193')) return; const b = hb.cloneNode(true); b.id = 'newLife1193';
    const sp = b.querySelector('span'); const label = 'A Life on the Island<small>The heir’s time · any people, the heir rules</small>'; if (sp) sp.innerHTML = label; else b.innerHTML = label;
    b.dataset.desc94 = 'Make your own person of any people on the island: Castilian, Keilan, from the mainland, English or French. The heir of Lerma rules, played by the game.';
    b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); cu3Creator(); }, true); hb.after(b); cu3Hit('menu'); } catch (_) {} }, 1000);
/* the world the AI ruler inherits is rolled too: the forest deal or not, the quarters' law, the heir */
const CU3_PERS = [['pious', 'pious'], ['greedy', 'greedy'], ['merciful', 'merciful'], ['harsh', 'harsh']];
function cu3Begin(C) { const pers = CU3_PERS[(Math.random() * 4) | 0][0], ans = { keilan: Math.random() < .55 ? 'deal' : 'stayed', law: pers === 'merciful' ? 'open' : pers === 'harsh' ? 'closed' : Math.random() < .5 ? 'open' : 'closed', heir: ['df', 'sf', 'dk', 'sk'][(Math.random() * 4) | 0] };
  const payload = Object.assign({}, ans, { custom: C, pers }); HR3.start = payload; try { localStorage.setItem('hr3start', JSON.stringify(payload)); } catch (_) {} cu3Hit('begin'); startCampaign70('darkPath'); }
/* after the heir's staged start (the founder dies, the player becomes the heir), the player becomes the custom person instead */
{ const old = hr3StagedStart; hr3StagedStart = function () { const A = HR3.start; const r = old.apply(this, arguments); try { if (A && A.custom) { const C = A.custom; P118.cu3 = { on: 1, pers: A.pers, C, day: dayCount, lastLaw: dayCount }; let n = 0; const go = () => { try { const busy = !hr3Heir() || inMenu || !CU3.heirAt || performance.now() - CU3.heirAt < 14000 || (typeof IDN118 !== 'undefined' && IDN118.heirDay !== dayCount && performance.now() - CU3.heirAt < 30000) || document.querySelector('.chapter70') || (typeof CINE84 !== 'undefined' && CINE84.on); if (busy) { if (n++ < 160) { setTimeout(go, 700); return; } } cu3Spawn(C); } catch (err) { live3Err('cu3Go', err); } }; setTimeout(go, 2500); } } catch (err) { live3Err('cu3Staged', err); } return r; }; }
function cu3Name(C) { if (C.name) return C.name; const a = C.anc, sex = C.sex; const pick = L => L[(Math.random() * L.length) | 0];
  if (a === 'english') return pick(NC3_EN[sex]) + ' ' + pick(NC3_EN.s); if (a === 'french') return pick(NC3_FR[sex]) + ' ' + pick(NC3_FR.s);
  if (PEOPLES118[a]) { try { const N = NAMES118 && NAMES118[a]; if (N && N[sex]) return pick(Object.keys(N[sex])); } catch (_) {} return pick(PEOPLES118[a].imposed[sex]); }
  if (a === 'keilan') return pick(sex === 'f' ? ['Itahisa', 'Tamonante', 'Abenchara', 'Arminda', 'Guayarmina'] : ['Tenesor', 'Bentagay', 'Acaymo', 'Guayasen', 'Ayoze']);
  return pick(sex === 'f' ? HR3_CAS_F : HR3_CAS_M) + ' ' + pick(['Alcaraz', 'Ortiz', 'Pineda', 'Mena', 'Herrera', 'Lugo', 'Suárez', 'Abreu']); }
function cu3Where(C) { const T = k => (P118.towns1193 || []).find(V => V.key === k); let V = null;
  switch (C.role) { case 'castilian': V = T('kastila'); break; case 'keilan_olv': case 'afr_maroon': V = P118.forest; break; case 'keilan_tav': V = T('keistila'); break;
    case 'afr_held': case 'afr_freed': try { p118QuartersFound(); } catch (_) {} V = P118.quarters || T('kastila'); break;
    case 'en_factor': case 'en_convict': V = nc3Found('ingles'); break; case 'fr_colon': case 'fr_fille': V = nc3Found('frances'); break; }
  return V || T('kastila') || { x: P.x, z: P.z, y: P.y, people: [] }; }
/* the mainland peoples' colour is given as a skin colour (skinRGB), as the game does for people brought from the mainland; the others use the skin scale */
function cu3SkinRGB(d, anc) { const Pp = PEOPLES118[anc]; if (!Pp || !Pp.skin) { delete d.skinRGB; return; } const t = Pp.skin[0] + Math.random() * (Pp.skin[1] - Pp.skin[0]); d.skinRGB = [t * 1.25, t * .82, t * .58].map(v => Math.round(v * 1000) / 1000); d._v = (d._v || 0) + 1; }
function cu3Spawn(C) { const V = cu3Where(C), heir = villagers().find(e => e.v && / de Lerma$/.test(e.v.name)) || null, heirUid = (() => { try { return playerDNA().uid; } catch (_) { return null; } })();
  const x = V.x + 2 + Math.random() * 2, z = V.z + 2 + Math.random() * 2, e = spawnMob('villager', x, groundY(Math.floor(x), Math.floor(z)) + 1, z), name = cu3Name(C);
  initVillager(e, { name, sex: C.sex, age: C.age, mood: 55 }); e.v.sex = C.sex; e.v.cu3me = 1;
  try { const d = randomDNA(C.sex), A = CU3_ANCESTRY.find(a => a[0] === C.anc) || CU3_ANCESTRY[0]; d.skin = A[2][0] + Math.random() * (A[2][1] - A[2][0]); const P1 = PEOPLES118[C.anc]; cu3SkinRGB(d, C.anc); if (P1 && P1.hair) { let r = Math.random() * P1.hair.reduce((a, h) => a + h[1], 0), st = P1.hair[0][0]; for (const [h, w] of P1.hair) { r -= w; if (r <= 0) { st = h; break; } } if (C.sex === 'm' && st === 'plaits' && Math.random() < .6) st = Math.random() < .5 ? 'crop' : 'coils'; d.hair = { style: st, col: 0 }; } else if (C.anc === 'english' || C.anc === 'french') d.hair.col = [2, 3, 4, 5][(Math.random() * 4) | 0]; else d.hair.col = [0, 1, 1, 2][(Math.random() * 4) | 0]; if (C.sex === 'm' && d.hair.style === 'bob') d.hair.style = 'short'; d.sex = C.sex; e.v.dna = Object.assign(e.v.dna || {}, d, { uid: (e.v.dna || {}).uid || d.uid }); } catch (_) {}
  try { const t = tongueOf72(e) || {}; for (const k of ['castilian', 'keilan', 'english', 'french', 'saro', 'talo', 'hiromb']) t[k] = C.tongues.includes(k) ? (k === C.tongues[0] ? 100 : 70) : 0; t.first = C.tongues[0]; storeTongue72(e, t); } catch (_) {}
  e.v.fa3 = { pub: C.hidden ? 'catholic' : C.faith, own: C.hidden || C.faith, zeal: 50 };
  if (V.people) { const id = uid68(e); if (!V.people.includes(id)) V.people.push(id); } if (V.key) e.v.tw3 = V.key;
  if (C.anc === 'keilan' || C.role.startsWith('keilan')) e.v.native63 = 1;
  try { if (PEOPLES118[C.anc] && C.role.startsWith('afr')) p118Set(e, { people: C.anc, origin: C.anc, faith: C.faith === 'catholic' ? 'baptized' : 'own', freed118: C.role !== 'afr_held' }); } catch (_) {}
  if (C.role === 'afr_held') { try { const S = society72(); S.enslaved[e.v.dna.uid] = { imposed: name, origin: C.anc, language: (PEOPLES118[C.anc] || {}).lang || 'Saro', price: 30, bought: dayCount - 200, owner: 'the colony', status: 'held', ownName: false, people118: C.anc }; } catch (err) { live3Err('cu3Held', err); } }
  if (C.role === 'afr_maroon' && P118.forest) P118.forest.people.push(uid68(e));
  if (C.role === 'en_convict') e.v.nc3 = { nat: 'en', kind: 'convict', crime: 'stealing linen from a hedge', term: 7 * YEAR, years: 7, served: 30, conduct: 50, stage: 'assigned', master: 'lerma', landed: dayCount - 30 };
  if (C.role === 'en_factor') e.v.nc3 = { nat: 'en', kind: 'factor', stage: 'free', served: 0, conduct: 60, landed: dayCount - 40 };
  if (C.role === 'fr_colon') e.v.nc3 = { nat: 'fr', kind: 'colon', stage: 'free', served: 0, conduct: 60, landed: dayCount - 40 };
  if (C.role === 'fr_fille') e.v.nc3 = { nat: 'fr', kind: 'fille', crime: NC3_CRIME_FR.f[0], term: Infinity, stage: 'deported', served: 0, conduct: 50, landed: dayCount - 20 };
  /* the family */
  if (C.family !== 'single') { const sx = C.sex === 'f' ? 'm' : 'f', sAnc = C.spouse === 'same' ? C.anc : (C.anc === 'castilian' ? 'keilan' : 'castilian'); const sp = spawnMob('villager', x + 1, groundY(Math.floor(x + 1), Math.floor(z)) + 1, z); initVillager(sp, { name: cu3Name({ anc: sAnc, sex: sx }), sex: sx, age: C.age + 2, mood: 60 }); sp.v.sex = sx;
    try { const d = randomDNA(sx), A = CU3_ANCESTRY.find(a => a[0] === sAnc); d.skin = A[2][0] + Math.random() * (A[2][1] - A[2][0]); cu3SkinRGB(d, sAnc); d.sex = sx; sp.v.dna = Object.assign(sp.v.dna || {}, d, { uid: (sp.v.dna || {}).uid || d.uid }); } catch (_) {}
    if (sAnc === 'keilan') sp.v.native63 = 1; sp.v.partner66 = uid68(e); e.v.partner66 = uid68(sp); sp.v.spouse = e.v.name; e.v.spouse = sp.v.name; if (V.people) V.people.push(uid68(sp)); if (V.key) sp.v.tw3 = V.key;
    if (C.family === 'child') { const k = spawnMob('villager', x - 1, groundY(Math.floor(x - 1), Math.floor(z)) + 1, z); const ks = Math.random() < .5 ? 'f' : 'm'; initVillager(k, { name: cu3Name({ anc: C.anc, sex: ks }).split(' ')[0] + ' ' + (name.split(' ')[1] || ''), sex: ks, age: 6, mood: 70, parent: name }); k.v.sex = ks; if (V.people) V.people.push(uid68(k)); if (V.key) k.v.tw3 = V.key; } }
  try { if (V.key && typeof tw3Home === 'function' && V.houses) tw3Home(V); } catch (_) {}
  const S = P118.cu3; S.me = name; S.heir = heir ? heir.v.name : null; S.heirUid = heirUid;
  try { switchTo(e); } catch (err) { live3Err('cu3Switch', err); }
  try { if (Math.hypot(P.x - x, P.z - z) > 6) { P.x = x; P.z = z; P.y = groundY(Math.floor(x), Math.floor(z)) + 1.02; P.vx = P.vy = P.vz = 0; } } catch (_) {} /* you wake at your own hearth, not where the heir stood */
  try { const h = villagers().find(o => o.v && o.v.dna && o.v.dna.uid === heirUid) || villagers().find(o => o.v && / de Lerma$/.test(o.v.name || '')); if (h) { S.heir = h.v.name; S.heirE = uid68(h); h.v.cu3heir = 1; } } catch (_) {} /* the heir is a villager now, played by the game */
  p118Log('You are ' + name + '. ' + (S.heir ? S.heir + ' rules the island now, and is ' + S.pers + ', they say.' : '')); try { crier('The heir of Lerma is ' + S.pers + ', people say.'); } catch (_) {} cu3Hit('spawn:' + C.role);
  try { const R = CU3_ROLES.find(r => r[0] === C.role) || [0, '', '']; panel70('Your own life', '<p>' + htmlText67('That was the heir’s homecoming. Your life is another one.') + '</p><p>' + htmlText67('You are ' + name + '. ' + R[2]) + '</p><p>' + htmlText67((S.heir || 'The heir of Lerma') + ' rules the island and makes its laws, and is ' + S.pers + ', people say. You cannot change a law yourself; you can petition, and live with what comes.') + '</p>', [['cu3own', 'Go on', () => closePanel()]]); } catch (_) {}
  let tries = 0; const cas = () => { try { tries++; if ((inMenu || document.querySelector('.chapter70') || tries < 7) && tries < 120) { setTimeout(cas, 800); return; } openCAS(holderPlayer(), {}); cu3Hit('cas'); } catch (err) { live3Err('cu3CAS', err); } }; setTimeout(cas, 1200); } /* the editor waits until the opening papers are read */
/* the opening papers of the heir's time speak to the heir; in a custom life they speak about the heir */
try { const old = panel70; panel70 = function (title, body, buttons) { try { if (typeof cu3Custom === 'function' && cu3Custom() && typeof body === 'string') body = body.replace('Every other law you inherited stands until you change it.', 'Every other law stands until the heir of Lerma changes it. The heir rules; you live under it.'); } catch (_) {} return old.apply(this, arguments); }; } catch (e) { live3Err('cu3Panel', e); }
/* ------------------------------------------------------------------ the AI ruler ------------------------------------------------------ */
const CU3_TASTE = { pious: [['friar|church|baptis|las palmas|chapel|penance', 3], ['shield|misunderstanding', -3]], greedy: [['assign|masters|land them|coins|buy', 2], ['turn the ship away|refuse', -1]], merciful: [['free|choose|penance|shield|peace|parley|pull the grants back|sign', 3], ['martial|forced|marry them|send .* to las palmas', -3]], harsh: [['martial|forced|marry them|crown|send|ride with', 3], ['shield|peace|sign', -2]] };
function cu3Choose(btns) { const S = cu3S(), T = CU3_TASTE[S.pers] || []; let best = null, bs = -1e9; for (const b of btns) { const t = String(b[1] || '').toLowerCase(); let sc = Math.random() * 2.2; for (const [re, w] of T) if (new RegExp(re).test(t)) sc += w; if (/^leave|^withdraw|^rise|not now|leave it/.test(t)) sc -= 4; if (sc > bs) { bs = sc; best = b; } } return best; }
/* every decision the heir would face goes to the AI ruler: the panel is read, a button chosen, and the outcome reported */
nc3Panel = (old => function (fn) { if (!cu3Custom()) return old.apply(this, arguments); return old.call(this, () => { const real = panel70; let cap = null; panel70 = function (title, body, btns) { cap = { title, btns }; }; try { fn(); } finally { panel70 = real; }
  if (!cap || !cap.btns || !cap.btns.length) return; const b = cu3Choose(cap.btns); const S = cu3S(); try { b[2](); } catch (err) { live3Err('cu3Pick', err); } try { closePanel(); } catch (_) {}
  p118Log((S.heir || 'The heir') + ' decided (' + cap.title.toLowerCase() + '): ' + String(b[1]).replace(/\s*\(.*\)$/, '').toLowerCase() + '.'); try { crier((S.heir || 'The heir') + ': ' + String(b[1]).replace(/\s*\(.*\)$/, '') + '.'); } catch (_) {} cu3Hit('aiPick'); }); })(nc3Panel);
/* the AI ruler's own law changes, through the council, every week or so */
const CU3_WANT = { pious: { faith: 'forced', heritage: 'convert', mission: 'keistila' }, greedy: { pay: 'none', penal: 'assign', deport: 'land' }, merciful: { tongue: 'allowed', faith: 'free', pay: 'low', heritage: 'quiet', penal: 'refuse' }, harsh: { tongue: 'banned', faith: 'forced', pay: 'none', penal: 'crown' } };
function cu3RulerDaily() { const S = cu3S(); if (!S || !S.on || dayCount - (S.lastLaw || 0) < 7) return; S.lastLaw = dayCount; const want = Object.entries(CU3_WANT[S.pers] || {}).filter(([k, v]) => ((P118.law || {})[k] || '') !== v && !(fc3S().cool[k] > dayCount));
  const pick = Math.random() < .25 ? (() => { const ks = Object.keys(FC3_LAWS), k = ks[(Math.random() * ks.length) | 0], vs = Object.keys(FC3_LAWS[k][1]); return [k, vs[(Math.random() * vs.length) | 0]]; })() : want[(Math.random() * Math.max(1, want.length)) | 0];
  if (!pick || !FC3_LAWS[pick[0]] || ((P118.law || {})[pick[0]] || '') === pick[1]) return; const [law, val] = pick, votes = fc3Members().map(m => fc3Vote(m, law, val)), nos = votes.filter(v => !v.yes).length;
  const pushes = S.pers === 'harsh' || (S.pers === 'greedy' && law === 'penal'); if (nos && !pushes && Math.random() < .6) { p118Log((S.heir || 'The heir') + ' put ' + FC3_LAWS[law][0].toLowerCase() + ' to the council in the porch, and the council refused.'); cu3Hit('aiRefused'); return; }
  FC3.bypass = 1; try { fc3Pass(law, val, nos ? (S.heir || 'the heir') + ' overrode the council' : 'the council agreed'); } finally { FC3.bypass = 0; } cu3Hit('aiLaw:' + law); }
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { if (cu3Custom()) cu3RulerDaily(); } catch (err) { live3Err('cu3Ruler', err); } return r; }; }
/* petitioning the heir, from whatever group you belong to */
HH.on('actionsFor:filter', function (o) { try { const S = cu3S(); if (!Array.isArray(o) || !S || !S.on || !tgtEnt || !tgtEnt.v || tgtEnt.v.name !== S.heir) return o;
    o.push({ n: 'Petition the heir…', ic: '', fn: () => { const opts = []; for (const [k, [n, vals]] of Object.entries(FC3_LAWS)) for (const v of Object.keys(vals)) if (((P118.law || {})[k] || '') !== v) opts.push([k, v, n + ': ' + vals[v]]);
      panel70('A petition to ' + S.heir, '<p>' + htmlText67(S.heir + ' is ' + S.pers + '. A petition goes better from someone the heir knows, and if it suits the heir’s temper.') + '</p>', [...opts.slice(0, 10).map(([k, v, t]) => ['cu3pet' + k + v, t, () => { closePanel(); const fr = (typeof friendOf === 'function' ? friendOf(tgtEnt) : 0), suits = ((CU3_WANT[S.pers] || {})[k] === v) ? .35 : 0, p = .12 + fr / 200 + suits;
        if (Math.random() < p && !(fc3S().cool[k] > dayCount)) { FC3.bypass = 1; try { fc3Pass(k, v, 'on a petition from ' + S.me); } finally { FC3.bypass = 0; } } else { p118Log(S.heir + ' heard ' + S.me + '’s petition and did nothing.'); } cu3Hit('petition'); (S.goals ||= {}).pet = dayCount; }]), ['cu3petx', 'Leave it', () => closePanel()]]); } });
  } catch (err) { live3Err('cu3Pet', err); } return o; }, { id: 'live3/cu3pet', owner: 'claudeA', order: 30460 });
window.LIFE_1193 = { CU3, creator: cu3Creator, custom: cu3Custom };

/* the quest line of a custom life: your own hearth first, then the heir who rules you, then a petition; after that, your life is yours */
function cu3Heir() { const S = cu3S(); return S && villagers().find(e => !e.dead && e.v && (e.v.cu3heir || e.v.name === S.heir)); }
function cu3Goal() { const S = cu3S(); if (!S || !S.on || !S.C) return null; const G = S.goals ||= {}, V = cu3Where(S.C), h = cu3Heir(), nm = V.name || (V === P118.forest ? 'Olvunsa' : 'your village');
  if (!G.home) return { title: 'Go home to ' + nm, step: 'Your hearth and your people are ' + hr3Way(V.x, V.z) + '.', at: [V.x, V.y, V.z, nm] };
  if (h && !G.heir) return { title: 'See the heir of Lerma', step: h.v.name + ' rules the island now, and is ' + S.pers + ', people say. You will live under every law the heir makes. ' + h.v.name.split(' ')[0] + ' is ' + hr3Way(h.x, h.z) + '.', at: [h.x, h.y, h.z, h.v.name.split(' ')[0]], person: h };
  if (h && !G.pet) return { title: 'Petition the heir', step: 'Ask for a law that would make your life easier. It goes better if the heir knows you, and if it suits a ' + S.pers + ' heir.', at: [h.x, h.y, h.z, h.v.name.split(' ')[0]], person: h };
  return { title: 'A life on the island', step: 'Work, marry, keep your faith openly or in secret. ' + (h ? h.v.name.split(' ')[0] + ' rules, and the laws will change around you.' : 'The laws will change around you.'), at: [V.x, V.y, V.z, nm] }; }
try { const old = hr3HeirGoal; hr3HeirGoal = function () { if (cu3Custom()) { try { return cu3Goal(); } catch (err) { live3Err('cu3Goal', err); return null; } } return old.apply(this, arguments); }; } catch (e) { live3Err('cu3GoalHook', e); }
HH.on('tick:after', function () { try { const S = cu3S(); if (!S || !S.on || !S.C || (CU3.gt = (CU3.gt || 0) + 1) % 30) return; const G = S.goals ||= {};
    if (!G.home) { const V = cu3Where(S.C); if (Math.hypot(V.x - P.x, V.z - P.z) < 16) { G.home = dayCount; toast('cu3g', 'Home.', 3000); } }
    else if (!G.heir) { const h = cu3Heir(); if (h && Math.hypot(h.x - P.x, h.z - P.z) < 5) { G.heir = dayCount; toast('cu3g', 'You have seen the heir of Lerma close.', 4000); } } } catch (err) { live3Err('cu3GoalTick', err); } }, { id: 'live3/cu3goal', owner: 'claudeA', order: 30461 });
/* the heir's opening papers can be held and replayed by the staged start, past the panel wrapper: correct the line where it is shown */
HH.on('tick:after', function () { try { if (!cu3Custom() || (CU3.pt = (CU3.pt || 0) + 1) % 10) return; const el = document.querySelector('.chapter70'); if (!el) return;
    for (const p of el.querySelectorAll('p')) if (p.textContent === 'Every other law you inherited stands until you change it.') p.textContent = 'Every other law stands until the heir of Lerma changes it. The heir rules; you live under it.'; } catch (_) {} }, { id: 'live3/cu3papers', owner: 'claudeA', order: 30462 });

/* the custom person takes over only after the heir's own opening (the succession, the years, what they made) has played out */
HH.on('darkPath:heir', function () { CU3.heirAt = performance.now(); }, { id: 'live3/cu3heirat', owner: 'claudeA', order: 30463 });

/* ===== b9_ykin.js: faith, the settlers' deal, the council in the chapel porch, piety and prestige (29 Nov, Jessie's answers) =====
   A system in the spirit of Crusader Kings 3, built on this island's history:
   - Every person has a professed faith and the faith they hold. The Crown's terms for foreigners require Catholic conversion and Castilian
     ways, so the English and French profess at Mass; in their own towns the old faith is tolerated if it is quiet. The friar visits;
     informers talk; the Inquisition of the Canaries (seated at Las Palmas) did try English sailors and merchants, reconciled most, made them
     wear the sanbenito and sent some to the galleys. It is reported, never staged.
   - Faiths regard each other as righteous, astray, hostile or evil; that sets how neighbours of two faiths get on.
   - Conversion one person at a time (persuade, alms, demand: they may refuse, or convert falsely and keep the old faith inside) and a
     whole town over a generation (the friar's mission).
   - Settlers who live at Santa María or marry Castilians are re-baptised with a Castilian name and keep the old name inside.
   - The Lady of the Cave: a dark wooden image washes up and Keilan herders take it to a cave, as the Guanche venerated the Virgin of
     Candelaria as Chaxiraxi; a baptised Keilan names her the Christians' Mother. Devotion grows in mixed families; the heir can keep it in
     secret, embrace it openly, suppress it or found it as a faith.
   - The heir holds a public and a secret faith; being found out costs piety and the friar's support and can bring the Inquisition.
   - Laws need the powerful: the council meets in the chapel porch at Santa María (in Soria villages the concejo met in the galería
     porticada); members can be lobbied in town beforehand. Win them, press them, or override them; a cooldown follows.
   - The heir earns piety and prestige and spends them. Pace: a generation. */
const FC3 = { hits: {} };
function fc3Hit(k) { FC3.hits[k] = (FC3.hits[k] || 0) + 1; }
function fc3S() { const S = P118.fc3 || (P118.fc3 = { pp: { piety: 25, prestige: 40 }, noise: {}, cool: {}, op: {}, lobby: {}, blend: { stage: 0 }, heir: { pub: 'catholic', own: 'catholic' }, task: null, acc: {}, hyb: {} }); S.pp ||= { piety: 25, prestige: 40 }; return S; }
const FC3_FAITH = { catholic: 'the Church of Rome', protestant: 'the Church of England', keilan: 'the Keilan way', mainland: 'the gods of the mainland', lady: 'the Lady of the Cave' };
/* 0 righteous, 1 astray, 2 hostile, 3 evil: the view of the first faith on the second */
const FC3_HOST = { catholic: { protestant: 2, keilan: 3, mainland: 3, lady: 2 }, protestant: { catholic: 2, keilan: 3, mainland: 3, lady: 3 }, keilan: { catholic: 2, protestant: 2, mainland: 1, lady: 1 }, mainland: { catholic: 2, protestant: 2, keilan: 1, lady: 1 }, lady: { catholic: 1, keilan: 1, protestant: 2, mainland: 1 } };
const FC3_TIER = ['righteous', 'astray', 'hostile', 'evil'];
function fc3Host(a, b) { return a === b ? 0 : ((FC3_HOST[a] || {})[b] ?? 2); }
function fc3Faith(e) { if (!e || !e.v) return null; if (e.v.fa3) return e.v.fa3; let pub = 'catholic', own = 'catholic';
  try { const R = p118Of(e), r = e.v.nc3; if (e.v.native63) { const bapt = R && R.faith && R.faith.indexOf('baptized') === 0; pub = bapt ? 'catholic' : 'keilan'; own = bapt && R.faith === 'baptized' && (e.v.age ?? 30) < 30 ? 'catholic' : 'keilan'; }
    else if (R && R.people && R.people !== 'keilan' && R.people !== 'other') { const bapt = R.faith && R.faith.indexOf('baptized') === 0; pub = bapt ? 'catholic' : 'mainland'; own = bapt && R.faith === 'baptized' ? 'catholic' : 'mainland'; }
    else if (r && r.nat === 'en') { pub = 'catholic'; own = 'protestant'; } /* the Crown's terms: they profess at Mass */ } catch (_) {}
  return (e.v.fa3 = { pub, own, zeal: 30 + Math.floor(Math.random() * 50) }); }
function fc3Hidden(e) { const f = fc3Faith(e); return f && f.pub !== f.own; }
/* ------------------------------------------------------------------ piety and prestige ------------------------------------------------ */
function fc3Gain(k, n, why) { const S = fc3S(); S.pp[k] = Math.max(0, Math.round(((S.pp[k] || 0) + n) * 10) / 10); if (why && Math.abs(n) >= 5) try { toast('fc3pp', (n > 0 ? '+' : '') + n + ' ' + k + ': ' + why, 2600); } catch (_) {} }
function fc3Can(k, n) { return (fc3S().pp[k] || 0) >= n; }
/* ------------------------------------------------------------------ the council ------------------------------------------------------- */
const FC3_LAWS = { tongue: ['Their own tongues', { allowed: 'Allowed', banned: 'Banned: Castilian only' }], faith: ['Their gods', { free: 'Left alone', forced: 'Forced baptism' }], pay: ['Pay for the held', { none: 'None', low: 'One coin a day' }],
  penal: ['Convict transports', { assign: 'Assigned to masters', crown: 'Kept in the Crown’s gangs', refuse: 'Turned away' }], deport: ['French deportees', { land: 'Landed', refuse: 'Turned away' }],
  heritage: ['Foreigners’ faith', { convert: 'The Crown’s terms: convert', quiet: 'Tolerated if quiet (by the heir’s word)', charter: 'A charter: their own faith openly' }] };
/* +2 strongly for, +1 for, -1 against, -2 strongly against */
const FC3_STANCE = { friar: { tongue: { banned: 1, allowed: -1 }, faith: { forced: 2, free: -2 }, penal: { assign: 0 }, heritage: { convert: 2, quiet: -1, charter: -2 } },
  grant: { tongue: { banned: 1 }, faith: { forced: 1 }, pay: { none: 1, low: -1 }, penal: { assign: 2, crown: -1, refuse: -2 }, deport: { land: 1 }, heritage: { convert: 1, charter: -1 } },
  elder: { tongue: { allowed: 2, banned: -2 }, faith: { free: 2, forced: -2 }, pay: { low: 1, none: -1 }, penal: { refuse: 1, assign: -1 }, heritage: { charter: 1 } },
  factor: { tongue: { allowed: 1, banned: -1 }, faith: { free: 1, forced: -1 }, penal: { refuse: 1 }, heritage: { charter: 2, quiet: 1, convert: -1 } },
  emanc: { pay: { low: 1 }, penal: { refuse: 2, assign: -2 }, heritage: { charter: 1, quiet: 1 } },
  seigneur: { tongue: { allowed: 1 }, deport: { land: 1, refuse: -1 }, heritage: { charter: 1, quiet: 1 } } };
function fc3Members() { const out = [], V = villagers().filter(e => !e.dead && e.v && (e.v.age ?? 30) >= 16), F = P118.forest;
  const friar = V.find(e => /^Fray /.test(e.v.name)); if (friar) out.push({ k: 'friar', e: friar, role: 'the friar, for the Church' });
  const grant = V.find(e => { try { return tw3Grantee(e); } catch (_) { return false; } }) || V.find(e => e.v.tw3 === 'kastila' && sexOf(e) === 'm' && (e.v.age ?? 30) >= 30); if (grant) out.push({ k: 'grant', e: grant, role: 'for the grant holders' });
  const elder = F && F.people.map(u => V.find(o => uid68(o) === u)).filter(Boolean).sort((a, b) => (b.v.age ?? 30) - (a.v.age ?? 30))[0]; if (elder) out.push({ k: 'elder', e: elder, role: 'the elder of Olvunsa, for the Keilan' });
  const factor = V.find(e => e.v.nc3 && e.v.nc3.kind === 'factor'); if (factor) out.push({ k: 'factor', e: factor, role: 'the English factor' });
  const em = V.find(e => e.v.nc3 && e.v.nc3.stage === 'free' && e.v.nc3.kind === 'convict'); if (em) out.push({ k: 'emanc', e: em, role: 'for the emancipists' });
  const se = V.find(e => e.v.nc3 && e.v.nc3.kind === 'colon' && sexOf(e) === 'm' && (e.v.age ?? 30) >= 35); if (se) out.push({ k: 'seigneur', e: se, role: 'for the French at Grainville' });
  return out; }
function fc3Vote(m, law, val) { const S = fc3S(), st = ((FC3_STANCE[m.k] || {})[law] || {})[val] || 0, op = (typeof friendOf === 'function' ? friendOf(m.e) : 0) / 30 + (S.op[m.k] || 0) / 20 + ((S.lobby[m.k] || {})[law + ':' + val] || 0);
  const pull = m.k === 'friar' ? (S.pp.piety - 30) / 80 : (S.pp.prestige - 40) / 100; const sc = st * 1.6 + op + pull; return { sc, yes: sc >= .4, st }; }
function fc3Porch() { const V = (P118.towns1193 || []).find(q => q.key === 'kastila'); if (!V || !V.chapel) return null; const c = V.chapel; return { x: c.x + c.W / 2, z: c.z + c.D + 1.2, y: c.y + 1 }; }
function fc3Convene() { const p = fc3Porch(); if (!p) return; const M = fc3Members(); let i = 0; for (const m of M) { try { const a = i / Math.max(1, M.length) * Math.PI; m.e.x = p.x + Math.cos(a) * 2.4; m.e.z = p.z + Math.sin(a) * 1.4 + .6; m.e.y = groundY(Math.floor(m.e.x), Math.floor(m.e.z)) + 1; m.e.v.path = null; m.e.v.gk = null; m.e.v.act = 'At the council in the chapel porch'; } catch (_) {} i++; }
  fc3Hit('convene'); const S = fc3S(), rows = Object.entries(FC3_LAWS).map(([k, [n, vals]]) => { const cur = (P118.law || {})[k] || (k === 'heritage' ? 'convert' : ''); const cool = S.cool[k] && dayCount < S.cool[k] ? ' (it can be raised again on day ' + S.cool[k] + ')' : '';
    return [k, n, vals, cur, cool]; });
  const body = '<p>' + htmlText67('The council sits on the stone bench of the porch, as the concejo of a Soria village met in its galería porticada. ' + M.map(m => fc3Short(m.e) + ' (' + m.role + ')').join(', ') + '.') + '</p><p class="small">' + htmlText67('Piety ' + Math.round(S.pp.piety) + ' · prestige ' + Math.round(S.pp.prestige) + '. A law needs every member present to agree, or to be won over, pressed or overridden.') + '</p>' +
    rows.map(([k, n, vals, cur, cool]) => '<div class="dl108"><b>' + htmlText67(n) + '</b><span>' + htmlText67(vals[cur] || '—') + htmlText67(cool) + '</span></div>').join('');
  const btn = []; for (const [k, n, vals, cur, cool] of rows) { if (cool) continue; for (const v of Object.keys(vals)) if (v !== cur) btn.push(['fc3law-' + k + '-' + v, n + ': ' + vals[v], () => fc3Propose(k, v)]); }
  panel70('The council in the chapel porch', body, [...btn, ['fc3close', 'Rise', () => closePanel()]]); }
function fc3Short(e) { const n = (e.v.name || '').split(' '); return /^(Fray|Don|Doña|Sor)$/.test(n[0]) ? n.slice(0, 2).join(' ') : n[0]; }
function fc3Propose(law, val) { const S = fc3S(), M = fc3Members(), votes = M.map(m => Object.assign({ m }, fc3Vote(m, law, val))), no = votes.filter(v => !v.yes), [n, vals] = FC3_LAWS[law];
  const who = k => ({ friar: 'the Church', grant: 'the grant holders', elder: 'the Keilan', factor: 'the English', emanc: 'the freed men', seigneur: 'the French' })[k] || 'them';
  const line = v => (v.yes ? 'Yes' : 'No') + (v.st > 0 ? ': it serves ' + who(v.m.k) : v.st < 0 ? ': it harms ' + who(v.m.k) : v.yes ? ': as a friend of the house' : ': it asks too much of him');
  const body = '<p>' + htmlText67(n + ': ' + vals[val] + '.') + '</p>' + votes.map(v => '<div class="dl108"><b>' + htmlText67(v.m.e.v.name) + '</b><span style="color:' + (v.yes ? '#9fc58a' : '#e08a6a') + '">' + htmlText67(line(v)) + '</span></div>').join('');
  if (!no.length) { panel70('The council agrees', body, [['fc3ok', 'So be it', () => { closePanel(); fc3Pass(law, val, 'by the council’s consent'); }]]); return; }
  const gift = no.length * 12, press = no.length * 25, over = 70;
  panel70('The council is divided', body, [['fc3gift', 'Win them over: gifts and favours (' + gift + ' coins)', () => { if (!bbPay113(gift)) { toast('coin', 'You need ' + gift + ' coins.', 2000); return; } for (const v of no) { (S.lobby[v.m.k] ||= {})[law + ':' + val] = ((S.lobby[v.m.k] || {})[law + ':' + val] || 0) + 1.2; } closePanel(); fc3Propose(law, val); }],
    ['fc3press', 'Press them (' + press + ' prestige)', () => { if (!fc3Can('prestige', press)) { toast('fc3', 'Not enough prestige.', 2000); return; } fc3Gain('prestige', -press); for (const v of no) S.op[v.m.k] = (S.op[v.m.k] || 0) - 8; closePanel(); fc3Pass(law, val, 'pressed through the council'); }],
    ['fc3over', 'Override them (' + over + ' prestige; they will resent it)', () => { if (!fc3Can('prestige', over)) { toast('fc3', 'Not enough prestige.', 2000); return; } fc3Gain('prestige', -over); for (const v of no) S.op[v.m.k] = (S.op[v.m.k] || 0) - 25; if (no.some(v => v.m.k === 'friar')) { fc3Gain('piety', -20, 'the friar writes to Las Palmas'); } if (no.some(v => v.m.k === 'grant')) try { addStandings({ crown: -3 }, 'the grant holders petitioned the Crown against the heir', { public: true }); } catch (_) {} closePanel(); fc3Pass(law, val, 'over the council’s objection'); }],
    ['fc3drop', 'Withdraw it', () => closePanel()]]); }
function fc3Pass(law, val, how) { const S = fc3S(), [n, vals] = FC3_LAWS[law]; S.cool[law] = dayCount + 16;
  if (['tongue', 'faith', 'pay'].includes(law) && typeof p118SetLaw === 'function') { FC3.bypass = 1; try { p118SetLaw(law, val); } finally { FC3.bypass = 0; } } else { (P118.law ||= {})[law] = val; p118Log('Law: ' + n.toLowerCase() + ' → ' + vals[val].toLowerCase() + ' (' + how + ').'); }
  try { crier('The council in the porch: ' + n.toLowerCase() + ', ' + vals[val].toLowerCase() + '.'); } catch (_) {} fc3Gain('prestige', 3); fc3Hit('pass:' + law); }
/* the old laws panel no longer changes a law on a click: it sends you to the porch */
try { p118SetLaw = (old => function (k, v) { const ev = typeof window !== 'undefined' && window.event, byHand = !!(ev && /click|pointer|key|touch/.test(ev.type || '')); /* only a law changed by hand in the law book goes to the council; stories, saves and tests set laws directly */
  if (byHand && !FC3.bypass && typeof cu3Custom === 'function' && cu3Custom()) { toast('fc3', 'The heir of Lerma makes the laws, not you. You can petition the heir.', 4000); return { ok: false, unchanged: true }; }
  if (FC3.bypass || !byHand || !hr3Heir() || (typeof cu3Custom === 'function' && cu3Custom())) return old.apply(this, arguments); toast('fc3', 'Laws are changed in council: go to the chapel porch at Santa María and call the council (members can be lobbied in town first).', 4200); fc3Hit('redirect'); })(p118SetLaw); } catch (e) { live3Err('fc3SetLaw', e); }
/* ------------------------------------------------------------------ talking to people ------------------------------------------------- */
function fc3Lobby(m) { const S = fc3S(), opts = [], cur = P118.law || {}, pr = sexOf(m.e) === 'f' ? ['she', 'her'] : ['he', 'him'], first = fc3Short(m.e);
  for (const [law, [n, vals]] of Object.entries(FC3_LAWS)) for (const v of Object.keys(vals)) { if ((cur[law] || (law === 'heritage' ? 'convert' : '')) === v) continue; const st = ((FC3_STANCE[m.k] || {})[law] || {})[v] || 0; if (st < 0) opts.push([law, v, n + ': ' + vals[v]]); }
  const body = '<p>' + htmlText67(m.e.v.name + ' (' + m.role + ') would speak against: ' + (opts.map(o => o[2]).join('; ') || 'nothing you are likely to ask') + '.') + '</p><p class="small">' + htmlText67('Win ' + pr[1] + ' round before the council meets: one law at a time.') + '</p>';
  panel70('Lobby ' + first, body, [...opts.slice(0, 6).map(([law, v, t]) => ['fc3lob-' + law + v, t, () => { closePanel(); fc3LobbyHow(m, law, v, t); }]), ['fc3lobx', 'Leave it', () => closePanel()]]); }
function fc3LobbyHow(m, law, v, t) { const S = fc3S(), first = fc3Short(m.e), fr = typeof friendOf === 'function' ? friendOf(m.e) : 0, pr = sexOf(m.e) === 'f' ? ['she', 'her'] : ['he', 'him'];
  const win = (k, msg) => { (S.lobby[m.k] ||= {})[law + ':' + v] = ((S.lobby[m.k] || {})[law + ':' + v] || 0) + k; closePanel(); toast('fc3', msg, 2600); fc3Hit('lobby'); };
  panel70(first + ' and ' + t, '<p>' + htmlText67('How will you ask ' + pr[1] + '?') + '</p>', [
    ['fc3lg', 'A gift for the house (10 coins)', () => { if (!bbPay113(10)) { toast('coin', 'You need 10 coins.', 1800); return; } try { addFriend(m.e, 3); } catch (_) {} win(1, first + ' takes the gift, and will think on it.'); }],
    ['fc3lf', 'A favour owed (8 prestige)', () => { if (!fc3Can('prestige', 8)) { toast('fc3', 'Not enough prestige.', 1800); return; } fc3Gain('prestige', -8); win(.8, first + ' will remember that you owe ' + pr[1] + '.'); }],
    ['fc3la', 'Ask as a friend', () => { if (fr >= 20 || Math.random() < .15 + fr / 100) { win(.9, first + ' hears you out as a friend.'); } else { closePanel(); try { addFriend(m.e, -1); } catch (_) {} toast('fc3', first + ' does not know you well enough to be asked that.', 2600); } }],
    ['fc3lx', 'Not now', () => closePanel()]]); }
function fc3ConvertPanel(e) { const f = fc3Faith(e), S = fc3S(), first = e.v.name.split(' ')[0], know = (typeof friendOf === 'function' ? friendOf(e) : 0) >= 25;
  const body = '<p>' + htmlText67(first + ' professes ' + FC3_FAITH[f.pub] + '. ' + (f.pub !== f.own ? (know ? 'In private ' + (sexOf(e) === 'f' ? 'she' : 'he') + ' keeps ' + FC3_FAITH[f.own] + '.' : 'You sense something kept back.') : '')) + '</p><p class="small">' + htmlText67(f.pub !== f.own && !know ? 'What ' + (sexOf(e) === 'f' ? 'she' : 'he') + ' keeps back you cannot tell until you are closer to ' + (sexOf(e) === 'f' ? 'her' : 'him') + '.' : 'To you (' + FC3_FAITH[S.heir.pub] + ') ' + (f.own === S.heir.pub ? 'that is your own faith.' : 'that faith is ' + FC3_TIER[fc3Host(S.heir.pub, f.own)] + '.')) + '</p>';
  const target = S.heir.own === 'lady' && S.blend.stage >= 1 ? 'lady' : 'catholic', done = r => { closePanel(); fc3Try(e, target, r); };
  const btn = []; if (f.own !== target) { btn.push(['fc3per', 'Speak to ' + (sexOf(e) === 'f' ? 'her' : 'him') + ' of ' + FC3_FAITH[target] + ' (5 piety)', () => { if (!fc3Can('piety', 5)) { toast('fc3', 'Not enough piety.', 1800); return; } fc3Gain('piety', -5); done('persuade'); }]);
    btn.push(['fc3alm', 'Offer alms for the baptism (10 coins)', () => { if (!bbPay113(10)) { toast('coin', 'You need 10 coins.', 1800); return; } done('alms'); }]); btn.push(['fc3dem', 'Demand it (10 prestige)', () => { if (!fc3Can('prestige', 10)) { toast('fc3', 'Not enough prestige.', 1800); return; } fc3Gain('prestige', -10); done('demand'); }]); }
  btn.push(['fc3leave', 'Leave it', () => closePanel()]); panel70(first + '’s faith', body, btn); }
function fc3Try(e, target, how) { const f = fc3Faith(e), first = e.v.name.split(' ')[0], fr = typeof friendOf === 'function' ? friendOf(e) : 0, forced = (P118.law || {}).faith === 'forced';
  const p = .25 + fr / 200 - f.zeal / 220 + (how === 'alms' ? .12 : how === 'demand' ? -.05 : .05) + (forced ? .1 : 0) - fc3Host(target, f.own) * .04, r = Math.random();
  if (r < p) { f.own = target; f.pub = target === 'lady' ? f.pub : target; f.zeal = Math.max(10, f.zeal - 15); p118Log(first + ' took ' + FC3_FAITH[target] + (how === 'alms' ? ', and the alms.' : '.')); fc3Gain('piety', 4); fc3Hit('convert'); try { remember68(e, 'fc3conv', 'Came to ' + FC3_FAITH[target] + '.', playerDNA().uid); } catch (_) {} }
  else if (how === 'demand' || r < p + .25) { f.pub = target === 'lady' ? f.pub : target; p118Log(first + ' said the words. ' + (f.own !== target ? 'Inside, nothing has changed.' : '')); try { addFriend(e, -4); } catch (_) {} fc3Hit('false'); }
  else { p118Log(first + ' refused, politely, and will not be asked twice in a hurry.'); try { addFriend(e, -2); } catch (_) {} fc3Hit('refuse'); } }
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || !tgtEnt || tgtEnt.type !== 'villager' || !hr3Heir() || (tgtEnt.v.age ?? 30) < 12) return o; const e = tgtEnt;
    o.push({ n: 'Faith…', ic: '', fn: () => fc3ConvertPanel(e), live1193: 1 });
    const m = fc3Members().find(m => m.e === e); if (m && !(typeof cu3Custom === 'function' && cu3Custom())) o.push({ n: 'Lobby for the council…', ic: '', fn: () => fc3Lobby(m) });
  } catch (err) { live3Err('fc3Act', err); } return o; }, { id: 'live3/fc3act', owner: 'claudeA', order: 30450 });
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || tgtEnt || !hr3Heir() || (typeof cu3Custom === 'function' && cu3Custom())) return o; const p = fc3Porch(); if (!p || Math.hypot(P.x - p.x, P.z - p.z) > 6) return o;
    o.push({ n: 'Call the council to the porch', ic: '', fn: fc3Convene, live1193: 1 }); } catch (err) { live3Err('fc3Porch', err); } return o; }, { id: 'live3/fc3porch', owner: 'claudeA', order: 30451 });
/* ------------------------------------------------------------------ daily ------------------------------------------------------------ */
const FC3_ENTOWN = { John: 'Juan', Thomas: 'Tomás', William: 'Guillermo', Richard: 'Ricardo', Robert: 'Roberto', Edward: 'Eduardo', Henry: 'Enrique', Walter: 'Gualterio', Hugh: 'Hugo', Ralph: 'Rodolfo', Nicholas: 'Nicolás', Giles: 'Gil', Roger: 'Rogelio', Simon: 'Simón', Edmund: 'Edmundo',
  Agnes: 'Inés', Joan: 'Juana', Alice: 'Alicia', Margery: 'Margarita', Elizabeth: 'Isabel', Anne: 'Ana', Cicely: 'Cecilia', Maud: 'Matilde', Bridget: 'Brígida', Margaret: 'Margarita', Ellen: 'Elena', Dorothy: 'Dorotea',
  Jean: 'Juan', Pierre: 'Pedro', Guillaume: 'Guillermo', Nicolas: 'Nicolás', Jacques: 'Diego', Michel: 'Miguel', 'Étienne': 'Esteban', Gilles: 'Gil', Laurent: 'Lorenzo', Denis: 'Dionisio', Yves: 'Ivo', Mathurin: 'Maturino',
  Marie: 'María', Jeanne: 'Juana', Catherine: 'Catalina', Marguerite: 'Margarita', Perrine: 'Petronila', Madeleine: 'Magdalena', 'Geneviève': 'Genoveva', Louise: 'Luisa', Manon: 'María', 'Françoise': 'Francisca', Barbe: 'Bárbara' };
function fc3Daily() { const S = fc3S(); if (!hr3Heir()) return;
  fc3Gain('prestige', .4); fc3Gain('piety', .2); /* the standing of a house */
  try { const p = fc3Porch(); if (p && dayCount % 7 === 0 && Math.hypot(P.x - p.x, P.z - p.z) < 30) { fc3Gain('piety', 4, 'Mass on Sunday'); } } catch (_) {}
  /* hidden faith in the foreigners' towns: tolerated if quiet */
  for (const V of (P118.towns1193 || []).filter(V => V.key === 'ingles' || V.key === 'frances')) { const hid = villagers().filter(e => !e.dead && e.v.tw3 === V.key && fc3Hidden(e)); let nz = (S.noise[V.key] || 0) * .8 + hid.length * .4 + (dayCount % 7 === 0 ? hid.length * .6 : 0);
    if ((P118.law || {}).heritage === 'charter') nz = 0; S.noise[V.key] = nz;
    if (hid.length && dayCount % 5 === (V.key === 'ingles' ? 0 : 2) && (P118.law || {}).heritage !== 'charter') { const odds = Math.min(.8, nz / 12 * ((P118.law || {}).heritage === 'quiet' ? .4 : 1)); if (Math.random() < odds) fc3Found(V, hid[(Math.random() * hid.length) | 0]); else p118Log('The friar walked through ' + V.name + ' and heard nothing he should not.'); } }
  /* assimilation: a foreigner at Santa María, or married to a Castilian, is re-baptised and keeps the old name inside */
  for (const e of villagers()) { const r = e.v && e.v.nc3; if (!r || e.dead || e.v.esen1193 || r.stage === 'bolted') continue; let part = null; try { part = e.v.partner66 && villagers().find(o => uid68(o) === e.v.partner66); } catch (_) {}
    const cas = e.v.tw3 === 'kastila' || (part && !part.v.nc3 && !part.v.native63); if (!cas || Math.random() > .05) continue; const [fn, ...rest] = e.v.name.split(' '), nn = FC3_ENTOWN[fn]; if (!nn) continue;
    const old = e.v.name; e.v.esen1193 = old; e.v.name = nn + ' ' + rest.join(' '); const f = fc3Faith(e); f.pub = 'catholic'; try { const t = tongueOf72(e); if (t) { t.castilian = Math.max(t.castilian || 0, 35); storeTongue72(e, t); } } catch (_) {}
    p118Log(old + ' was written ' + e.v.name + ' in the friar’s book at Santa María. At home the old name is still used.'); fc3Hit('assim'); }
  try { for (const e of villagers()) { if (!e.v || !e.v.esen1193 || !e.v.nc3) continue; const t = tongueOf72(e); if (!t) continue; const k = e.v.nc3.nat === 'en' ? 'english' : 'french'; t[k] = Math.max(30, (t[k] || 100) - .6); t.castilian = Math.min(100, (t.castilian || 0) + 1); storeTongue72(e, t); } } catch (_) {}
  /* the friar's mission to a town: a generation's work */
  if (S.task) { const V = (P118.towns1193 || []).find(q => q.key === S.task.town) || (S.task.town === 'olvunsa' ? Object.assign({ key: 'olvunsa' }, P118.forest) : null); const ppl = V ? (V.people || []).map(u => villagers().find(o => uid68(o) === u)).filter(Boolean) : [];
    for (const e of ppl) { const f = fc3Faith(e); if (f.own === 'catholic') continue; if (Math.random() < .006 * (1 + ((P118.law || {}).faith === 'forced' ? 1 : 0))) { f.own = 'catholic'; f.pub = 'catholic'; fc3Hit('mission'); } }
    S.task.prog = Math.round(ppl.filter(e => fc3Faith(e).own === 'catholic').length / Math.max(1, ppl.length) * 100); }
  fc3BlendDaily(); fc3HeirRisk(); }
function fc3Found(V, e) { const first = e.v.name.split(' ')[0], f = fc3Faith(e); fc3Hit('found');
  nc3Panel(() => panel70('The friar’s report from ' + V.name, '<p>' + htmlText67('A familiar of the Holy Office says that ' + e.v.name + ' keeps ' + FC3_FAITH[f.own] + ' behind the shutters: a book under the floor, psalms in ' + (e.v.nc3 && e.v.nc3.nat === 'fr' ? 'French' : 'English') + ' on Sundays. The friar wants the case sent to the tribunal at Las Palmas.') + '</p><p class="small">' + htmlText67('The Inquisition of the Canaries tried English sailors and merchants as Lutherans; most were reconciled, wore the sanbenito and did penance; some were sent to the galleys with lashes.') + '</p>',
    [['fc3inq', 'Send ' + first + ' to Las Palmas', () => { closePanel(); e.v.fc3away = dayCount + 12; e.hidden = true; f.pub = 'catholic'; S_ = fc3S(); S_.noise[V.key] = 0; fc3Gain('piety', 8); try { addStandings({ settlers: 1 }, 'handed a heretic to the Holy Office', { public: true }); } catch (_) {} for (const o of villagers()) if (o.v.tw3 === V.key) try { addFriend(o, -6); } catch (_) {} p118Log(e.v.name + ' was taken to the tribunal at Las Palmas. ' + V.name + ' has gone very quiet.'); }],
     ['fc3pen', 'A public penance here instead', () => { closePanel(); f.pub = 'catholic'; f.zeal = Math.max(5, f.zeal - 10); fc3S().noise[V.key] = 0; fc3Gain('piety', 3); p118Log(e.v.name + ' walked to Mass at Santa María in the yellow sanbenito, a candle in hand, and was reconciled. The garment hangs in the chapel with the name on it.'); try { addFriend(e, -8); } catch (_) {} }],
     ['fc3shield', 'Shield them: tell the friar it was a misunderstanding (15 piety)', () => { closePanel(); fc3Gain('piety', -15, 'shielding a heretic'); fc3S().op.friar = (fc3S().op.friar || 0) - 10; p118Log('The heir told the friar the book was a ledger. He did not believe it, and wrote it down.'); try { addFriend(e, 10); } catch (_) {} }]])); }
let S_ = null;
/* the returned penitent */
HH.on('tick:after', function () { try { if (inMenu) return; for (const e of villagers()) if (e.v && e.v.fc3away && dayCount >= e.v.fc3away) { e.v.fc3away = 0; e.hidden = false; const gal = Math.random() < .3; p118Log(e.v.name + ' came back from Las Palmas ' + (gal ? 'after the galleys, thin, with the marks of a hundred lashes.' : 'reconciled, in the sanbenito, to wear it at Mass for a year.')); try { remember68(e, 'fc3inq', gal ? 'The tribunal at Las Palmas. The galleys.' : 'The tribunal at Las Palmas. The sanbenito.', 0); } catch (_) {} } } catch (_) {} }, { id: 'live3/fc3return', owner: 'claudeA', order: 30452 });
/* ------------------------------------------------------------------ the Lady of the Cave ------------------------------------------- */
function fc3BlendDaily() { const S = fc3S(), B = S.blend; const bapt = villagers().filter(e => !e.dead && e.v.native63 && fc3Faith(e).pub === 'catholic');
  if (B.stage === 0 && (bapt.length >= 1 || villagers().some(e => e.v.tw3 === 'keistila')) && dayCount - (P118.nc3 ? P118.nc3.start || dayCount : dayCount) >= 4) { B.stage = 1; B.day = dayCount; const ant = bapt[0] || villagers().find(e => e.v.tw3 === 'keistila'); B.anton = ant ? ant.v.name : null; fc3Hit('lady');
    nc3Panel(() => panel70('The image on the shore', '<p>' + htmlText67('Two Keilan goatherds found a dark wooden image on the beach after a storm: a woman with a child on one arm and a green candle in the other hand, salt-stained, from some wreck. They carried her up to a cave above the spring. ' + (B.anton ? B.anton + ', who was baptised, saw her and said she is the Mother of the Christians’ god.' : '') + ' The Keilan call her the Lady of the Cave, and leave milk before her at dawn.') + '</p><p class="small">' + htmlText67('So the Guanche of Güímar found an image of the Virgin on the beach at Chimisay, carried it to the cave of Chinguaro and venerated it as Chaxiraxi; Antón, a Guanche who had been enslaved and baptised, recognised it as the Virgin Mary. It is the Virgin of Candelaria.') + '</p>',
      [['fc3ladyleave', 'Let her stay in the cave', () => { closePanel(); B.where = 'cave'; p118Log('The Lady stays in the cave above the spring. The friar has heard.'); }], ['fc3ladychap', 'Have the friar take her to the chapel', () => { closePanel(); B.where = 'chapel'; fc3Gain('piety', 6); for (const o of villagers()) if (o.v.native63) try { addFriend(o, -3); } catch (_) {} p118Log('The friar carried the Lady down to the chapel of Santa María. The Keilan come to see her there, and sing at the door in their own tongue.'); }]])); }
  if (B.stage >= 1) { const pool = villagers().filter(e => !e.dead && (e.v.native63 || e.v.tw3 === 'keistila' || (e.v.dna && e.v.dna.islandBorn115)) && fc3Faith(e).own !== 'lady'); for (const e of pool) if (Math.random() < .015 * (B.where === 'chapel' ? .6 : 1) * (B.founded ? 1.6 : 1)) { fc3Faith(e).own = 'lady'; fc3Hit('ladyFollower'); }
    const n = villagers().filter(e => !e.dead && fc3Faith(e).own === 'lady').length; if (B.stage === 1 && n >= 5) { B.stage = 2; p118Log('The Lady of the Cave has her own feast now: on her day the Keilan dance at the cave mouth with drums and the baptised carry candles. The friar calls it idolatry with a Christian face.'); } B.n = n; } }
function fc3HeirRisk() { const S = fc3S(); if (S.heir.own === S.heir.pub) return; S.heir.risk = (S.heir.risk || 0) + (S.heir.own === 'lady' ? .5 : 1);
  if (S.heir.risk > 12 && Math.random() < .15) { S.heir.risk = 0; fc3Hit('heirCaught');
    nc3Panel(() => panel70('The friar asks to speak with you alone', '<p>' + htmlText67('He has been told you go up to ' + (S.heir.own === 'lady' ? 'the cave before dawn' : 'the woods on the old feast days') + '. He would rather not write to Las Palmas about the heir of Lerma.') + '</p>',
      [['fc3hconf', 'Confess and do penance (25 piety, 15 prestige)', () => { closePanel(); fc3Gain('piety', -25); fc3Gain('prestige', -15); S.heir.own = 'catholic'; p118Log('The heir confessed to the friar and did penance. It will not be spoken of.'); }],
       ['fc3hdeny', 'Deny it', () => { closePanel(); const ok = (S.pp.prestige > 60 && Math.random() < .6); if (ok) p118Log('The heir denied it, and the friar let it lie. For now.'); else { fc3Gain('piety', -30, 'the friar wrote to Las Palmas'); S.op.friar = (S.op.friar || 0) - 20; p118Log('The friar wrote to Las Palmas about the heir of Lerma.'); } }]])); } }
function fc3HeirFaith(own) { const S = fc3S(); S.heir.own = own; p118Log(own === 'catholic' ? 'The heir keeps only the Church.' : 'The heir keeps ' + FC3_FAITH[own] + ' in secret, and goes to Mass as before.'); fc3Hit('heirFaith:' + own); }
/* at the cave, or with the Keilan elder: the heir's own faith */
HH.on('actionsFor:filter', function (o) { try { if (!Array.isArray(o) || !tgtEnt || tgtEnt.type !== 'villager' || !hr3Heir()) return o; const S = fc3S(); const e = tgtEnt; const elder = fc3Members().find(m => m.k === 'elder');
    if (S.blend.stage >= 1 && (e.v.native63 || (elder && elder.e === e))) { if (S.heir.own !== 'lady') o.push({ n: 'Ask to be taken to the Lady of the Cave', ic: '', fn: () => fc3HeirFaith('lady') }); else o.push({ n: 'Give up the Lady', ic: '', fn: () => fc3HeirFaith('catholic') }); }
    if (S.blend.stage >= 2 && S.heir.own === 'lady' && !S.blend.founded && elder && elder.e === e) o.push({ n: 'Found the Lady’s faith (150 piety)', ic: '', fn: fc3FoundFaith });
  } catch (err) { live3Err('fc3HeirAct', err); } return o; }, { id: 'live3/fc3heir', owner: 'claudeA', order: 30453 });
const FC3_TENETS = [['dead', 'The Lady and the old dead', 'The mummies in the caves are honoured, not broken.'], ['water', 'Water at dawn', 'Springs are holy; milk and water poured at the cave mouth.'], ['women', 'The Lady’s women', 'Holy women keep the cave, as the harimaguadas served before the conquest.'], ['tongues', 'Both tongues at the altar', 'Prayers in Keilan and Castilian.'], ['nowater', 'No forced water', 'No one is baptised by force.']];
function fc3FoundFaith() { const S = fc3S(); if (!fc3Can('piety', 150)) { toast('fc3', 'You need 150 piety.', 2200); return; } const pick = [];
  const draw = () => panel70('The Lady’s faith: choose three tenets', '<p>' + htmlText67('Chosen: ' + (pick.map(k => FC3_TENETS.find(t => t[0] === k)[1]).join(', ') || 'none yet') + '.') + '</p>' + FC3_TENETS.map(t => '<div class="dl108"><b>' + htmlText67(t[1]) + '</b><span>' + htmlText67(t[2]) + '</span></div>').join(''),
    [...FC3_TENETS.filter(t => !pick.includes(t[0])).map(t => ['fc3t-' + t[0], t[1], () => { pick.push(t[0]); if (pick.length < 3) draw(); else { closePanel(); fc3Gain('piety', -150); S.blend.founded = dayCount; S.blend.tenets = pick.slice(); S.op.friar = (S.op.friar || 0) - 30; S.heir.pub = 'lady'; S.heir.own = 'lady';
      p118Log('The heir of Lerma founded the faith of the Lady of the Cave, openly: ' + pick.map(k => FC3_TENETS.find(t => t[0] === k)[1].toLowerCase()).join('; ') + '. The friar has written to Las Palmas and to the bishop.'); try { addStandings({ originals: 8, crown: -5 }, 'founded the Lady’s faith', { public: true }); } catch (_) {} fc3Hit('founded'); } }]), ['fc3tx', 'Not now', () => closePanel()]]); draw(); }
{ const old = ts3Daily; ts3Daily = function () { const r = old.apply(this, arguments); try { fc3Daily(); } catch (err) { live3Err('fc3Daily', err); } return r; }; }
/* the friar's mission: chosen at the porch */
FC3_LAWS.mission = ['The friar’s mission', { none: 'None', keistila: 'To Tavikeila', ingles: 'To Botolph’s Hard', olvunsa: 'To Olvunsa' }];
FC3_STANCE.friar.mission = { keistila: 2, ingles: 2, olvunsa: 2, none: -1 }; FC3_STANCE.elder.mission = { olvunsa: -2, keistila: -1 }; FC3_STANCE.factor.mission = { ingles: -2 };
fc3Pass = (old => function (law, val, how) { const r = old.apply(this, arguments); if (law === 'mission') fc3S().task = val === 'none' ? null : { town: val, day: dayCount, prog: 0 }; return r; })(fc3Pass);
/* ------------------------------------------------------------------ names of the newcomers' children ----------------------------- */
try { townBirths64 = (old => function () { const before = new Set(villagers()); const r = old.apply(this, arguments); try { for (const e of villagers()) { if (before.has(e) || !e.v || (e.v.age ?? 1) > .5) continue; const par = villagers().find(o => o.v && o.v.name === e.v.parent); const rr = par && par.v.nc3; if (!rr) continue;
      const N = rr.nat === 'en' ? NC3_EN : NC3_FR, sex = sexOf(e) === 'f' ? 'f' : 'm', own = N[sex][(Math.random() * N[sex].length) | 0] + ' ' + par.v.name.split(' ').slice(1).join(' ');
      if ((P118.law || {}).heritage === 'charter' || (par.v.tw3 !== 'kastila' && (P118.law || {}).faith !== 'forced')) { e.v.esen1193 = null; e.v.name = own; } else { e.v.esen1193 = own; }
      e.v.nc3 = { nat: rr.nat, kind: 'currency', stage: 'free', served: 0, conduct: 60, landed: dayCount }; e.v.fa3 = { pub: 'catholic', own: fc3Faith(par).own, zeal: 40 }; fc3Hit('currencyBirth');
      p118Log('A child born to ' + par.v.name + ': ' + (e.v.esen1193 ? 'written ' + e.v.name + ' by the friar, called ' + own + ' at home.' : own + '. Island-born: currency, the colonists say, and say it with pride now.')); } } catch (err) { live3Err('fc3Birth', err); } return r; })(townBirths64); } catch (e) { live3Err('fc3BirthHook', e); }
window.FAITH_1193 = { FC3, faith: fc3Faith, convene: fc3Convene, members: fc3Members };

/* ---------- 119.4 the heir's island: words, sayings and the calendar (CU5) ----------
   Jessie: write words and customs in all the languages as you find gaps; research the period and make it as accurate as possible.
   Research used here (sources in the 119.4 handoff):
   - After the conquest of Tenerife (1494-96) the peoples who made peace (the bandos de paces) were promised freedom and those taken in
     war were enslaved, though many of the peace people were enslaved anyway and petitioned the Crown. Freed people held a carta de
     horro (alhorría). The Cabildo met under the church porch and set the island's ordinances.
   - Guanche words that lived on in Canarian Spanish (gofio, baifo, tamarco, gánigo) show how a conquered tongue survives in the
     conqueror's mouth; here Keilan does the same.
   - The Virgin of Candelaria, kept by Guanches before the conquest, and the pilgrimage of 14-15 August that took the place of the
     Guanche harvest festival (Beñesmer) for the mother goddess Chaxiraxi.
   - The Castilian year: Holy Week, Corpus Christi with its dancers, St John's Eve bonfires, the Assumption, San Miguel (dues), All
     Saints with candles and bread for the dead, Christmas to the Kings, San Antón blessing the animals. The island year: rains from
     October, barley sown in the wet and cut in spring, threshing floors in summer, orchil lichen cut from sea cliffs for the dyers,
     the vintage in September, the sugar cane cut and milled in winter.
   The Keilan language is the game's own (KEILAN72): new words keep its sounds (open syllables, no clusters, penultimate stress) and
   its rule that every statement says how the speaker knows it. */
const CU5 = { hits: {}, said: {} }; function cu5Hit(k) { CU5.hits[k] = (CU5.hits[k] || 0) + 1; }
function cu5Heir() { try { return (typeof hr3Heir === 'function' && hr3Heir()) || (typeof cu3Custom === 'function' && cu3Custom()); } catch (_) { return false; } }

/* ---- 1. Keilan words for what eighteen years brought ---- */
const CU5_WORDS = [
  { w: 'Keistila', gloss: 'of both hearths: the people born of Keilan and Castilians (the friar writes mestizo)', short: 'of both hearths', pos: 'noun', tier: 1, say: 'keis.TI.la' },
  { w: 'tolkivo', gloss: 'a child of both hearths; literally half child, said fondly inside the house and not outside it', short: 'child of both hearths', pos: 'noun', tier: 2, say: 'tol.KI.vo' },
  { w: 'haumal', gloss: 'horse; the tall beast the Castilians ride', short: 'horse', pos: 'noun', tier: 1, say: 'HAU.mal' },
  { w: 'huleka', gloss: 'bell; literally the caller', short: 'bell', pos: 'noun', tier: 1, say: 'hu.LE.ka' },
  { w: 'laumetamo', gloss: 'chapel, church; literally song house', short: 'chapel', pos: 'noun', tier: 2, say: 'lau.me.TA.mo' },
  { w: 'kitheketan', gloss: 'the friar; literally one who reads marks aloud', short: 'friar', pos: 'noun', tier: 2, say: 'ki.the.KE.tan' },
  { w: 'elakuthe', gloss: 'to be baptised; literally to take the water', short: 'to be baptised', pos: 'verb', tier: 2, say: 'e.la.KU.the' },
  { w: 'vastakitha', gloss: 'a Crown paper, any written law; literally keeping-marks: marks that make people do things', short: 'Crown paper', pos: 'noun', tier: 2, say: 'vas.ta.KI.tha' },
  { w: 'thaalkitha', gloss: 'a land grant on paper (the Castilian data); literally land-marks', short: 'land grant', pos: 'noun', tier: 3, say: 'thaal.KI.tha' },
  { w: 'kaalan', gloss: 'free, unheld; from kaala, to open', short: 'free', pos: 'adjective', tier: 2, say: 'KAA.lan' },
  { w: 'hokatan', gloss: 'one who is held, a slave; literally one carried off', short: 'held one', pos: 'noun', tier: 2, say: 'ho.KA.tan' },
  { w: 'taaresen', gloss: 'coin; literally sun-stone, for the gold the Castilians count', short: 'coin', pos: 'noun', tier: 2, say: 'taa.RE.sen' },
  { w: 'mavilun', gloss: 'wheat; literally bread field', short: 'wheat', pos: 'noun', tier: 2, say: 'ma.VI.lun' },
  { w: 'keivami', gloss: 'toasted barley meal, eaten stirred into milk or water (the settlers call it gofio, as on the Canaries)', short: 'toasted barley meal', pos: 'noun', tier: 1, say: 'kei.VA.mi' },
  { w: 'kaimoni', gloss: 'a wedding; literally partner-making', short: 'wedding', pos: 'noun', tier: 2, say: 'kai.MO.ni' },
  { w: 'thaalkivo', gloss: 'heir; literally land child', short: 'heir', pos: 'noun', tier: 2, say: 'thaal.KI.vo' },
  { w: 'ulunoma', gloss: 'the field\'s giving: the harvest thanks, a meal for the dead and the living when the barley is in', short: 'harvest thanks', pos: 'noun', tier: 2, say: 'u.lu.NO.ma' },
  { w: 'humeitole', gloss: 'to run to the woods by night (the Castilians say alzado, risen)', short: 'to run by night', pos: 'verb', tier: 3, say: 'hu.mei.TO.le' },
  { w: 'lakemavi', gloss: 'a ration; literally counted bread', short: 'ration', pos: 'noun', tier: 2, say: 'la.ke.MA.vi' },
  { w: 'Inu Keila', gloss: 'Mother Hearth; the Keilan mother the friar calls Our Lady', short: 'Mother Hearth', pos: 'noun', tier: 3, say: 'I.nu KEI.la' },
];
const CU5_LINES = [
  { id: 'cu5greet', k: 'Keila aulin aaruu.', gloss: 'hearth lamp be-by.custom', en: 'Your hearth is lit, as it always is. (The Keilan greeting at a door.)', use: 'Greeting the heir', words: [['Keila', 'keila'], ['aulin', 'aulin'], ['aaruu', 'aa', 'ruu']] },
  { id: 'cu5greetNasi', k: 'Nasi keila aulin aaruu.', gloss: 'our(incl.) hearth lamp be-by.custom', en: 'Our hearth is lit, yours and mine. (Said to someone the speaker counts as kin.)', use: 'Greeting a friend', words: [['Nasi', 'nasi'], ['keila', 'keila'], ['aulin', 'aulin'], ['aaruu', 'aa', 'ruu']] },
  { id: 'cu5both', k: 'Si Keistila. Tavi keila si kehelsa aaruu.', gloss: 'you both.hearths. two hearth you skin-at be-by.custom', en: 'You are of both hearths. Two hearths live in your skin.', use: 'A Keilan elder to a Keistila heir', words: [['Si', 'si'], ['Keistila', 'keistila'], ['Tavi', 'tavi'], ['keila', 'keila'], ['si', 'si'], ['kehelsa', 'kehel', 'sa'], ['aaruu', 'aa', 'ruu']] },
  { id: 'cu5water', k: 'Ela kuthiltha. Esen ma kuthiltha.', gloss: 'water take-PAST-I.saw. true.name not take-PAST-I.saw', en: 'They took the water. They did not take the true name. I was there.', use: 'About forced baptism', words: [['Ela', 'ela'], ['kuthiltha', 'kuthe', 'il', 'tha'], ['Esen', 'esen'], ['ma', 'ma'], ['kuthiltha', 'kuthe', 'il', 'tha']] },
  { id: 'cu5names', k: 'Kastila esa nomaruu; esen keilasa vastaruu.', gloss: 'Castilians house.name give-by.custom; true.name hearth-at keep-by.custom', en: 'The Castilians give a name for the house; the true name stays at the hearth.', use: 'Explaining the two names', words: [['Kastila', 'Kastila'], ['esa', 'esa'], ['nomaruu', 'noma', 'ruu'], ['esen', 'esen'], ['keilasa', 'keila', 'sa'], ['vastaruu', 'vasta', 'ruu']] },
  { id: 'cu5bell', k: 'Huleka hulasen. Laumetamoki tole.', gloss: 'bell call-I.was.told. song.house-to go!', en: 'The bell is calling, they say. Go to the song house.', use: 'At the chapel, when the bell rings', words: [['Huleka', 'huleka'], ['hulasen', 'hula', 'sen'], ['Laumetamoki', 'laumetamo', 'ki'], ['tole', 'tole']] },
  { id: 'cu5paper', k: 'Vastakitha. Ne ma kitheketha.', gloss: 'Crown.paper. I not read-I.know', en: 'A Crown paper. I cannot read it; that much I know.', use: 'About the law', words: [['Vastakitha', 'vastakitha'], ['Ne', 'ne'], ['ma', 'ma'], ['kitheketha', 'kitheke', 'tha']] },
  { id: 'cu5free', k: 'Ta kaalan teku. Taaresen nomiltha.', gloss: 'she/he free now. coins give-PAST-I.saw', en: 'They are free now. They paid the coins; I saw it.', use: 'About someone who bought their carta', words: [['Ta', 'ta'], ['kaalan', 'kaalan'], ['teku', 'teku'], ['Taaresen', 'taaresen'], ['nomiltha', 'noma', 'il', 'tha']] },
  { id: 'cu5ration', k: 'Lakemavi ensu aatha.', gloss: 'ration empty be-I.saw', en: 'The ration is empty. I see it.', use: 'Hungry, near the stores', words: [['Lakemavi', 'lakemavi'], ['ensu', 'ensu'], ['aatha', 'aa', 'tha']] },
  { id: 'cu5harvest', k: 'Ulunoma aaruu. Keila lauve aatha.', gloss: 'harvest.thanks be-by.custom. hearth full be-I.saw', en: 'It is the field\'s giving, as it always was. The hearth is full; I see it.', use: 'On the harvest feast', words: [['Ulunoma', 'ulunoma'], ['aaruu', 'aa', 'ruu'], ['Keila', 'keila'], ['lauve', 'lauve'], ['aatha', 'aa', 'tha']] },
  { id: 'cu5wedding', k: 'Kaimoni aaruu: anai noma, veel noma.', gloss: 'wedding be-by.custom: meal give, cloth give', en: 'A wedding, by custom: you give a meal, you give cloth.', use: 'About a wedding', words: [['Kaimoni', 'kaimoni'], ['aaruu', 'aa', 'ruu'], ['anai', 'anai'], ['noma', 'noma'], ['veel', 'veel'], ['noma', 'noma']] },
  { id: 'cu5runaway', k: 'Humei olvunki toleka.', gloss: 'night uphill go-I.can.tell', en: 'Someone went uphill into the woods by night. I can tell from the tracks.', use: 'About a runaway', words: [['Humei', 'humei'], ['olvunki', 'olvunki'], ['toleka', 'tole', 'ka']] },
  { id: 'cu5mother', k: 'Inu Keila le Kastila inu: aan inu aaruu.', gloss: 'Mother Hearth and Castilian mother: one mother be-by.custom', en: 'Mother Hearth and the Castilians\' mother: one mother, as it always was.', use: 'At the feast of Our Lady', words: [['Inu', 'inu'], ['Keila', 'keila'], ['le', 'le'], ['Kastila', 'Kastila'], ['inu', 'inu'], ['aan', 'aan'], ['inu', 'inu'], ['aaruu', 'aa', 'ruu']] },
];
(function cu5Load() { try { for (const w of CU5_WORDS) { const k = w.w.toLowerCase(); if (!LEX72.has(k)) { KEILAN72.lexicon.push(w); LEX72.set(k, w); } }
    for (const p of CU5_LINES) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push({ id: p.id, k: p.k, gloss: p.gloss, en: p.en, use: p.use, words: p.words.map(([f, lemma, ...sfx]) => ({ f, lemma, sfx })) });
    /* words Keilan leaves in the settlers' mouths, as gofio and baifo stayed in Canarian Spanish */
    try { if (typeof TS3_KEPT !== 'undefined' && TS3_KEPT.keilan && !TS3_KEPT.keilan.some(r => r[0] === 'keivami')) TS3_KEPT.keilan.push(['keivami', 'toasted barley meal; in the villa they say it in the same breath as gofio'], ['haumal', 'a horse, in the children\'s games']); } catch (_) {}
    cu5Hit('words'); } catch (err) { live3Err('cu5Load', err); } })();

/* ---- 2. who says what to the heir, in which tongue ---- */
function cu5Group(e) { try { const C = city112(), r = C && C.person(pid112(e)); if (r && r.group) return r.group; } catch (_) {} return e.v.native63 ? 'keilan' : 'kastila'; }
const CU5_KAS = {
  /* Castilian courtesy of the 1500s, given in English: vuestra merced (your grace) to the steward's house, don and doña for the
     well-born, God keep you as greeting and goodbye; a settler who owes the house a rent uses the forms, a free tenant drops them */
  greet: ['God keep you, Doña {n}.', 'Vuestra merced is up early.', 'God and Our Lady be with you, señora.', 'Your father would be glad to see the square full, Doña {n}.', 'A good day to you. The tithe barley is in the pósito, if vuestra merced asks.'],
  greetM: ['God keep you, Don {n}.', 'Vuestra merced is up early.', 'God and Our Lady be with you, señor.', 'Your father would be glad to see the square full, Don {n}.', 'A good day to you. The tithe barley is in the pósito, if vuestra merced asks.'],
  rain: ['If the rains come late the barley will not take. Pray they come by San Miguel.', 'The friar says a rogation if the rain holds off. Everyone walks out to the fields behind the cross.'],
  feast: ['Feast day. No work in the fields; the friar will fine anyone he sees with a sickle.', 'After the Mass there is dancing under the porch, and the Keilan come down with their goats\' cheese.'],
};
function cu5Fill(s, e) { const n = (FAM.me || '').split(' ')[0]; return s.replace(/\{n\}/g, n); }
function cu5Female() { try { return (playerDNA() || {}).sex !== 'm'; } catch (_) { return true; } } /* the player is not a villager: sexOf(P) threw, and every heir was greeted as doña */
function cu5Tick() {
  if (!running || inMenu || !cu5Heir() || CINE84.on) return; const now = performance.now(); if (now - (CU5.t || 0) < 4500) return; CU5.t = now;
  const near = villagers().filter(e => e && e.v && !e.dead && !e.hidden && (e.v.age ?? 30) >= 8 && Math.hypot(e.x - P.x, e.z - P.z) < 6 && Math.abs(e.y - P.y) < 2.5);
  if (!near.length) return; const e = near[Math.floor(Math.random() * near.length)], key = e.v.name + ':' + dayCount; if (CU5.said[key]) return;
  const g = cu5Group(e), f = typeof feastToday === 'function' && feastToday(), kn = (typeof friendOf === 'function' ? friendOf(e) : 0) >= 30;
  if (g === 'keilan' || g === 'keistila') {
    let id = kn ? 'cu5greetNasi' : 'cu5greet';
    const me = (() => { try { const C = city112(), r = C && C.person(pid112(P)); return r && r.group; } catch (_) { return null; } })();
    if (me === 'keistila' && (e.v.age ?? 30) >= 40 && !CU5.said['both:' + e.v.name]) { id = 'cu5both'; CU5.said['both:' + e.v.name] = 1; }
    else if (f && /Assumption|Our Lady/.test(f.n)) id = Math.random() < .5 ? 'cu5harvest' : 'cu5mother';
    else if (cu5NearChapel() && Math.random() < .4) id = 'cu5bell';
    else if (P.hunger < 30 && Math.random() < .5) id = 'cu5ration';
    else if (Math.random() < .18) id = ['cu5names', 'cu5water', 'cu5paper'][Math.floor(Math.random() * 3)];
    if (islanderSay72(e, id, '')) { CU5.said[key] = 1; cu5Hit('k:' + id); }
  } else {
    const L = f ? CU5_KAS.feast : (typeof dayOfYear === 'function' && dayOfYear() >= 18 && dayOfYear() <= 21 && Math.random() < .4) ? CU5_KAS.rain : (cu5Female() ? CU5_KAS.greet : CU5_KAS.greetM);
    const line = cu5Fill(L[Math.floor(Math.random() * L.length)], e); try { npcSay(e, line, 3600); CU5.said[key] = 1; cu5Hit('c:say'); } catch (_) {}
  }
}
function cu5NearChapel() { try { const V = (P118.towns1193 || []).find(q => q.key === 'kastila'); return !!(V && Math.hypot(V.x - P.x, V.z - P.z) < 22); } catch (_) { return false; } }
setInterval(() => { try { cu5Tick(); } catch (err) { live3Err('cu5Tick', err); } }, 1200);

/* ---- 3. the year: Castilian feasts and an island farming year in place of the English one ----
   The base calendar was an English village's (Lady Day, Lammas, Michaelmas geese, soul cakes, wassail, Plough Monday). On the island
   the settlers keep Castile's feasts and the land keeps an Atlantic island's seasons. The day numbers and rest days do not move. */
const CU5_LAB = [[0, 2, 'March', 'Lady Day, the Annunciation. The barley is heading in the last rains; shear the sheep before the heat.'],
  [3, 5, 'April', 'The barley is cut on the warm coast first. Sickles out, gleaners behind; the Keilan say the field is giving.'],
  [6, 7, 'May', 'The upland wheat comes in. The threshing floors are swept and the mules go round on the sheaves.'],
  [8, 10, 'June', 'Threshing and winnowing in the afternoon wind. The goats go up to the high pastures.'],
  [11, 13, 'July', 'Grain into the pósito; figs ripen. Men rope down the sea cliffs for orchil, the lichen the dyers buy.'],
  [14, 17, 'August', 'The great feast of Our Lady. The last grain is in; the Keilan keep their harvest thanks in the same week.'],
  [18, 20, 'September', 'The vintage: the first island wine is trodden. San Miguel, and the Crown\'s dues fall due.'],
  [21, 23, 'October', 'The first rains. Plough and sow the barley and wheat in the wet earth. All Saints at the month\'s end.'],
  [24, 26, 'November', 'Sowing done. San Martín: kill and salt the pig. The goats kid in the new grass.'],
  [27, 29, 'December', 'Christmas, the twelve days to the Kings. No work.'],
  [30, 31, 'January', 'The sugar cane is cut and the mill runs day and night. Mend nets and tools.']];
const CU5_FEASTS = { 4: { n: 'Holy Week', d: 'Processions behind the cross, no meat, the bells silent until Easter morning.' }, 7: { n: 'Corpus Christi', d: 'The Host carried through the streets under a canopy; dancers go before it and the street is strewn with herbs.' },
  10: { n: 'St John\'s Eve', d: 'Bonfires on every height; girls set out water to read their fortunes; the dew is good for the skin.' }, 14: { n: 'Our Lady, the Assumption', d: 'The island\'s great feast. A procession by candlelight; the Keilan come down from the woods with cheese and keivami for their harvest thanks.' },
  19: { n: 'San Miguel', d: 'Rents and the Crown\'s dues are paid; the council names its officers under the chapel porch.' }, 23: { n: 'All Saints', d: 'Candles and bread on the graves; at night the bell rings for the souls.' },
  27: { n: 'Christmas', d: 'Midnight Mass, then the twelve days begin. No work.' }, 28: { n: 'Holy Innocents', d: 'Tricks and jests; the children play at being friar and steward.' }, 29: { n: 'The Kings', d: 'Epiphany. Gifts for the children and the last feast of the season.' },
  30: { n: 'San Antón', d: 'The animals are blessed at the chapel door: the mules, the goats and the dogs each get a piece of blessed bread.' } };
(function cu5Cal() { let saved = null; const apply = on => { try { if (on && !saved) { saved = { L: LABOURS.map(r => r.slice()), F: Object.assign({}, FEASTS) }; LABOURS.splice(0, LABOURS.length, ...CU5_LAB.map(r => r.slice())); for (const k of Object.keys(FEASTS)) delete FEASTS[k]; Object.assign(FEASTS, CU5_FEASTS); cu5Hit('cal'); }
      else if (!on && saved) { LABOURS.splice(0, LABOURS.length, ...saved.L); for (const k of Object.keys(FEASTS)) delete FEASTS[k]; Object.assign(FEASTS, saved.F); saved = null; } } catch (err) { live3Err('cu5Cal', err); } };
  setInterval(() => { try { apply(!!(running && typeof campaignOn70 === 'function' && campaignOn70())); } catch (_) {} }, 1000); })();

window.LIVE_1193 = { state: () => ({ v: LIVE3.v, err: LIVE3.err, talk: TK3.stats }) };
/* 1.14.11: the A Life on the Island character sheet is its own overlay, outside #screen, so the controller kept moving
   through the title menu behind it and could never reach the choices or Begin. Give the controller the sheet while it is open. */
{ const old = padRoot; padRoot = function () { const c = document.getElementById('cu3start'); if (c && c.isConnected) return c; return old.apply(this, arguments); }; }
