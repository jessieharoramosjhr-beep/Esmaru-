#!/bin/bash
# push.sh <message file>: commit all of the shipping checkout, push both branches, bring the shared checkout up
set -e; S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/wS; B=claude/quirky-shannon-679xsr
git add -A; python3 tools/catalog-repo.py | tail -1; git add -A; git commit -q -F $1; git fetch -q origin main $B
git merge-base --is-ancestor origin/main HEAD || { echo "main moved on"; git log --oneline HEAD..origin/main | cat; exit 1; }
git push -q origin HEAD:refs/heads/$B; git push -q origin HEAD:refs/heads/main; git ls-remote origin refs/heads/main refs/heads/$B; C=$(git rev-parse HEAD); git log -1 --format='%h %s' | cat
cd /home/user/Esmaru-; python3 $S/team/sync_main.py $C | tail -2
