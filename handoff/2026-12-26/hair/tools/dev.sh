. $S/a/env.sh; cd $S/tmpjs/hairlen/mend; rm -f out/*
exec 9>$S/tmpjs/qB.lock; flock 9
LIFE=${LIFE:-3000} NODE_PATH=$(npm root -g) nice -n 5 node dev.cjs > dev.log 2>&1 9>&- & echo $! > dev.pid; wait
