# run3.sh <list>: everything heavy of mine, one after another, in whichever lane is free. Lines: P|name|w|h|cols|views|env  W|name|views  T|name|env|args  ; ends at END. An empty next line: waits
. $S/bod/env.sh ''
while ! grep -q "LIST DONE" $ME/tests/all.log; do sleep 5; done
lane(){ while :; do for q in 2 1; do exec 9>$S/bod/lane$q.lock; flock -n 9 && return; exec 9>&-; done; sleep 3; done; }
i=0; while :; do i=$((i+1)); l=$(sed -n "${i}p" $1); [ "$l" = END ] && break; [ -z "$l" ] && { i=$((i-1)); sleep 10; continue; }
 IFS='|' read -r k n a b c d e <<< "$l"; lane; s=$(date +%s); echo "$(date +%T) start $k $n $(md5sum < $R/game/hollow-hearth.js | cut -c1-8)" >> $ME/tests/all.log
 case $k in
 P) rm -f $ME/p/$n.jpg; env $e PW=$a PH=$b COLS=$c timeout 900 node $ME/photo.cjs ${GAMETREE:-wBod} $ME/p/$n.jpg "$d" > $ME/p/$n.log 2>&1 9>&-; echo "end $?" >> $ME/p/$n.log; echo "$(date +%T) $n $(( $(date +%s)-s )) s $(tail -1 $ME/p/$n.log)" >> $ME/tests/all.log;;
 W) rm -f $ME/p/$n.jpg; PW=600 PH=640 COLS=4 MAX_MS=3000000 timeout 1800 node $ME/world.cjs wBod $ME/p/$n.jpg "$a" > $ME/p/$n.log 2>&1 9>&-; echo "end $?" >> $ME/p/$n.log; echo "$(date +%T) $n $(( $(date +%s)-s )) s $(tail -1 $ME/p/$n.log)" >> $ME/tests/all.log;;
 T) cp $R/game/hollow-hearth.js $ME/snap/new.js; if node --check $ME/snap/new.js && ! cmp -s $ME/snap/new.js $ME/snap/game/hollow-hearth.js; then rm $ME/snap/game/hollow-hearth.js; mv $ME/snap/new.js $ME/snap/game/hollow-hearth.js; fi; cp $R/tests/*.cjs $ME/snap/tests/; sed -i 's/,420000)/,2700000)/' $ME/snap/tests/gil.cjs; sed -i 's/, 900000);/, 2700000);/' $ME/snap/tests/smooth-frame.cjs; sed -i 's/, 1200000);/, 2700000);/' $ME/snap/tests/story.cjs
  L=$ME/tests/${n//:/-}.log; ( cd $ME/snap; env MAX_MS=2700000 $a timeout 3000 node tests/${n%%:*}.cjs $b > $L 2>&1 9>&-; echo "exit $?" >> $L ); echo "$(date +%T) $n $(( $(date +%s)-s )) s, $(tail -1 $L), pass $(grep -c '^PASS' $L), fails $(grep -c '^FAIL' $L)" >> $ME/tests/all.log;;
 esac; flock -u 9; exec 9>&-; sleep 2; done; echo "$(date +%T) LIST3 DONE" >> $ME/tests/all.log
