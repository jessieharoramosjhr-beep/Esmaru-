S=/tmp/claude-0/s/205418869059/scratchpad; T=$S/team/hairset; for k in $T/out/*.bin $T/out/*.json; do f=$(basename $k); [ -e $S/gH/characters/hair/$f ] || ln -s $k $S/gH/characters/hair/$f; done
