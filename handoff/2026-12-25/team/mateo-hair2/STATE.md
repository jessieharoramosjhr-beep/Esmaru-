# Mateo's hair (maker 2, 25 Dec ~04:10)
DONE: tools/hair/waves.py (paints waves.jpg: broad locks), tools/hair/styles/full-curls.py (the style, bare and -cap), HAIR line in cast/mateo.py, NOTES entry (cap plane, put.sh, hat for mateo-game).
b1s.jpg in this folder = offline preview of both sets on his new head (03:53), reads like the sheet.
Tools here: go.sh <out> = grow on work2/mateo.npz + offline preview (35 s); lab.sh <out> = the game's lab on ivo-reed's head (SL=, LIGHT=, CAPPED=1 shows the -cap set), game in $S/crew/mateo-hair/game; put.sh = into the game's files.
NEXT: judge in the lab (day, night, lamp, side, above), put.sh, wind and wet, done.txt "mateo hair".
04:15: found: STRAND16's shader bends the hairs of a card by .03 of the picture (right for curls.jpg, cards 1/16 broad); my broad locks need .06 -> waves.jpg json pic.bend=[.06,.5]; three small lines for 055zzz6za (patched by hand in $S/crew/mateo-hair/game/hollow-hearth.js, exact lines at the end of this file).
Machine very loaded (one grow = 5 min). lab1 waits in the browser queue (bench/mh-1.jpg).
Lines for 055zzz6za-strand-hair.js:
 1. `varying vec4 vB;varying vec2 vC;const vec4 DK=` -> `varying vec4 vB;varying vec2 vC;uniform vec2 uBend;const vec4 DK=`   (fragment part, under #ifdef CURL16)
 2. `vec2 uv=vec2(vUV.x-bx*.03,` -> `vec2 uv=vec2(vUV.x-bx*(vUV.x<uBend.y?uBend.x:.03),`
 3. in draw(): `if (curl) gl.uniform2f(u.uCard, e.J.pic.turn, e.J.pic.half); else {` -> `if (curl) { const b = e.J.pic.bend; gl.uniform2f(u.uCard, e.J.pic.turn, e.J.pic.half); gl.uniform2f(u.uBend, b ? b[0] : .03, b ? b[1] : 0); } else {`
