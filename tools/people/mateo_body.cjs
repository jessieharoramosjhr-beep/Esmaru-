// The shared body every figure in the game is mixed from (public domain, MHB in game/mh-data.js), written out as plain json for mateo_body.py.
//   node tools/people/mateo_body.cjs <work/mhb.json>
const fs = require('fs'), vm = require('vm'), path = require('path');
const c = { window: {}, atob: s => Buffer.from(s, 'base64').toString('binary') }; c.globalThis = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../game/mh-data.js'), 'utf8') + ';globalThis.__M = typeof MHB !== "undefined" ? MHB : window.MHB', c);
fs.writeFileSync(process.argv[2], JSON.stringify(c.__M)); console.log('points', c.__M.n);
