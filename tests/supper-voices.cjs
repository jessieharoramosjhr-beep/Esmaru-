// The supper voices (055zzzzy): every line at Lisuna's eighteenth supper in its own recorded take, played on the
// virtual Xbox pad. Captions hold for the take, mouths follow it, talking over a line fades it, a hidden tab stops it,
// Ralena breathes after the memory before she refuses, and the lines after the table are heard. Shots in qa/lisuna-cinema/.
// Run from the repository root: CHROME=/usr/bin/chromium ISLAND_SEED=905357006 node tests/supper-voices.cjs
process.env.PART = 'voices';
require('./lisuna-cinema-play.cjs');
