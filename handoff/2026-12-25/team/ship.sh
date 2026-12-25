#!/bin/bash
# ship finished pieces from a clean checkout: ship.sh <message file> <path>...   (paths are copied from the main checkout; a path may be a folder)
set -e; S=/tmp/claude-0/s/205418869059/scratchpad; M=/home/user/Esmaru-; W=$S/wS; msg=$1; shift; B=claude/quirky-shannon-679xsr
cd $W; [ -z "$(git status --porcelain)" ] || { echo "ship checkout is not clean"; git status --short | head; exit 1; }
git fetch -q origin main $B; git merge-base --is-ancestor origin/main HEAD || { echo "main moved on: merging"; git merge --no-edit origin/main || { echo CONFLICT; exit 1; }; }
for p in "$@"; do mkdir -p "$(dirname "$p")"; if [ -d "$M/$p" ]; then mkdir -p "$p"; (cd "$M/$p" && tar cf - --exclude=__pycache__ .) | tar xf - -C "$p"; else cp "$M/$p" "$p"; fi; done
ESBUILD=$S/esb/node_modules/.bin/esbuild python3 build.py | tail -1; node --check game/hollow-hearth.js
git add -A; python3 tools/catalog-repo.py | tail -1; git add -A; git status --short | head -40
git commit -q -F "$msg"; git log -1 --format='%h %s' | cat
[ -n "$DRY" ] && exit 0
git push -q origin HEAD:refs/heads/$B; git push -q origin HEAD:refs/heads/main; git ls-remote origin refs/heads/main refs/heads/$B; git rev-parse HEAD
cp game/hollow-hearth.js $M/game/hollow-hearth.js; cp -r docs/production/inventory/. $M/docs/production/inventory/; cd $M; git fetch -q $W HEAD 2>/dev/null || true; git reset -q $(git -C $W rev-parse HEAD); echo "main checkout: $(git status --short | wc -l) files still being worked on"
