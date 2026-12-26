#!/bin/bash
# Mateo from his numbers to the game's files, in one go. What is in game/characters for him is what this makes, nothing by hand.
#   PY=<python with numpy, scipy, Pillow, bpy>  MESHOPT=<.../node_modules/meshoptimizer>  bash tools/people/mateo.sh <work> <dumps> <hair> <lengths> <shorn> [from step]
#   work     lisuna.npz, template.npz, template-bare.npz and mateo/ with his head's pictures (skin.py: slow, only when the head changes)
#   dumps    dump.cjs' folder with mateo.json (his body is already in it: the first command at the top of mateo_body.py)
#   hair     what tools/hair/people.py wrote for him;  lengths: one such folder for each length of his hair;  shorn: skin.png and skin-n.png of the shorn head
# Steps: 1 body (2 min) 2 shoulders, the slow one (truth.py, half an hour; poses that are there already are kept) 3 paint (2 min) 4 pack, the seven heads of hair, body hair 5 clothes (6 min; they start from the hanging that was kept, tools/wear/README.md, and hang anew, 20 min, when he has another shape: look at drape.jpg then)
# Change the paint only: from 3. Change the shape: from 1, and empty <work>/shoulder first. After any new pack the hair (4) and the clothes (5) have to be packed again: both hang on his points.
set -e; T=$(cd "$(dirname "$0")/.." && pwd); W=$1 D=$2 H=$3 L=$4 SH=$5 FROM=${6:-1}; PY=${PY:-python3}; export OMP_NUM_THREADS=1 SHOULDER_WORK=$W/shoulder; cd "$T/.."; mkdir -p "$W/shoulder"
say() { echo "== $(date +%T) $*"; }
if [ $FROM -le 1 ]; then say body; $PY tools/people/mateo_body.py make $W/template-bare.npz $D/mateo.json $W/mateo.npz; cp $W/mateo.npz $W/shoulder/mateo.npz; fi
if [ $FROM -le 2 ]; then say shoulders; for s in truth make sides shape put; do say $s; $PY tools/people/shoulder/$s.py; done; cp $W/shoulder/pk/mateo.npz $W/mateo.npz; fi
if [ $FROM -le 3 ]; then say paint; $PY tools/people/body.py $W/mateo.npz mateo $W/mateo $W/form.npy; [ -e game/characters/people/skin-grain.jpg ] || $PY tools/people/paint_body.py grain game/characters/people/skin-grain.jpg; fi
if [ $FROM -le 4 ]; then say pack; $PY tools/people/pack.py $W/lisuna.npz $W/template.npz $W/ $D/ $H/ mateo; $PY tools/people/heads.py $W/lisuna.npz $W/template.npz $W $D $L $SH mateo; $PY tools/hair/body.py mateo; fi
if [ $FROM -le 5 ]; then export WEAR_WORK=${WEAR_WORK:-$W/wear} WEAR_BODIES=$W; mkdir -p $WEAR_WORK; for s in ${SETS:-mateo-linen mateo-day}; do say $s; [ -n "$PACK_ONLY" ] || { $PY tools/wear/cut.py $s; $PY tools/wear/bake.py $s; }; $PY tools/wear/pack.py $s; done; fi
say CHAIN-DONE
