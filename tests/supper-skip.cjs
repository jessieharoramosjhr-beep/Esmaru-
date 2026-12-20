// Hold Y for ten seconds to skip Lisuna's eighteenth supper to Ralena's memory, then again to skip the memory
// (Jessie, 20 Dec). Played on the virtual Xbox pad. DEVICE=iphone for the phone layout. Shots in qa/lisuna-cinema/.
// Run from the repository root: CHROME=/usr/bin/chromium ISLAND_SEED=905357006 node tests/supper-skip.cjs
process.env.PART = 'skip';
require('./lisuna-cinema-play.cjs');
