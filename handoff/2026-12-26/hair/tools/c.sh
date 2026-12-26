# c.sh name < js : send a command, wait for the answer
D=$S/tmpjs/hairlen/mend; n=$1; rm -f $D/out/$n.js.txt; cat > $D/cmd.tmp; mv $D/cmd.tmp $D/cmd/$n.js
for i in $(seq 1 ${2:-1050}); do [ -f $D/out/$n.js.txt ] && { cat $D/out/$n.js.txt; exit; }; sleep .1; done; echo "(no answer yet)"; tail -3 $D/dev.log
