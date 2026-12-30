/* A new key for the studio (HH.studio16, source/main/055zzzzzzzx-studio-door.js), when Jessie has lost the old one or it has got out:
     node tools/photo/new-key.cjs        prints the key once, and writes only its one-way sum into the door
   Give the key to Jessie in the chat and nowhere else: not in the repository, not in a commit, not in the work sheet. Then build and ship; every device needs the new key once. */
'use strict';
const c = require('node:crypto'), fs = require('node:fs'), path = require('node:path'), F = path.join(__dirname, '../../source/main/055zzzzzzzx-studio-door.js');
const CO = 'bdfgklmnprstvz', VO = 'aeiou', pair = () => CO[c.randomInt(CO.length)] + VO[c.randomInt(VO.length)], word = () => pair() + pair() + pair(), key = [word(), word(), word(), word()].join('-');   /* 12 pairs of 70: 73 bits */
const h = c.pbkdf2Sync(key.replace(/[^a-z0-9]/g, ''), 'esmaru studio', 310000, 32, 'sha256').toString('hex'), lock = c.createHash('sha256').update(h).digest('hex'), s = fs.readFileSync(F, 'utf8'), n = s.replace(/const LOCK = '[^']*'/, "const LOCK = '" + lock + "'");
if (n === s) throw Error('no LOCK in the door'); fs.writeFileSync(F, n); console.log(key);
