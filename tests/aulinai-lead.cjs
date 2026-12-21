// Night one: follow Aulinai from the supper. Rubber band (Jessie, 21 Dec): she keeps about 9 m ahead, outpaces a
// sprint when Lisuna closes in, and waits and looks back when Lisuna falls behind, so she is never caught on the way.
// Played on the virtual Xbox pad. Shots in qa/lisuna-cinema/lead-*.png.
// Run from the repository root: CHROME=/usr/bin/chromium ISLAND_SEED=905357006 node tests/aulinai-lead.cjs
process.env.PART = 'wave';
process.env.LEAD = '1';
require('./lisuna-cinema-play.cjs');
