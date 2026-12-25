#!/bin/bash
# share this machine: slot.sh browser|build <command...>   waits its turn for a free place (2 browsers, 2 builders on 4 cores), then runs the command.
# Place 1 serves PRIO=1 first, place 2 is strictly first come first served, so nobody waits for ever. LOW=1: only after everybody else.
# NOW=1 (the lead's alone, for the piece being pushed this minute): the next free place, whichever it is.
# The queue is read without starting any program: thirty waiting copies used to cost a whole core. A used ticket is moved to locks/ran, nothing is deleted.
S=/tmp/claude-0/s/205418869059/scratchpad/team; k=$1; shift; CMD=("$@")
W=$S/locks/wait; mkdir -p "$W" "$S/locks/ran"; shopt -s nullglob
c=1; [ -n "$LOW" ] && c=2; [ -n "$PRIO" ] && c=0
d=$(date +%s%N); [ -n "$NOW" ] && { c=0; d=0$d; }
me=$k-$c$d-$$; T=$W/$me; : > "$T"
aside(){ [ -e "$T" ] && mv "$T" "$S/locks/ran/"; }
trap aside EXIT
# whatever is about to go live gets the processor first, the rest shares what is left
N=6; [ "$c" = 0 ] && N=2; [ -n "$NOW" ] && N=-4; [ "$c" = 2 ] && N=12
alive(){ local a=; { IFS= read -r -d '' _ && IFS= read -r -d '' a; } 2>/dev/null < "/proc/${1##*-}/cmdline"; [[ "$a" == *slot* ]]; }
first(){ local f; R=; for f in "$W/$k"-*; do f=${f##*/}; alive "$f" && { R=$f; return; }; done; }
oldest(){ local f t m=; R=; for f in "$W/$k"-[01]*; do f=${f##*/}; alive "$f" || continue; t=${f#$k-?}; t=${t%-*}; if [ -z "$m" ] || [[ "$t" < "$m" ]]; then m=$t; R=$f; fi; done; }
go(){ exec 9>"$S/locks/$k$1"; if flock -n 9; then aside; nice -n $N "${CMD[@]}" 9>&-; exit $?; fi; exec 9>&-; }
while :; do
  first; if [ "$R" = "$me" ]; then go 1; [ "$c" = 2 ] && go 2; fi
  if [ "$c" != 2 ]; then oldest; [ "$R" = "$me" ] && go 2; fi
  sleep 1.2
done
