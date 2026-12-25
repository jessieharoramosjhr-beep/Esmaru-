#!/bin/bash
# a set from pattern to game: make.sh <set> [quick]      (PY = python with numpy, scipy, Pillow)
set -e; cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1 OMP_WAIT_POLICY=passive; PY=${PY:-python3}; $PY cut.py $1 $2; $PY bake.py $1; $PY pack.py $1
