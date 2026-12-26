S=$S; R=$S/wAlv; H=$S/team/mateo-head; B=$S/bl/bin/python
export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=2 MESHOPT=$S/esb/node_modules/meshoptimizer ESBUILD=$S/esb/node_modules/.bin/esbuild NODE_PATH=$(npm root -g) CHROME=/opt/pw-browsers/chromium CHROMIUM_PATH=/opt/pw-browsers/chromium
export WEAR_WORK=$S/a/wear WEAR_BODIES=$S/work2 OMP_WAIT_POLICY=passive; mkdir -p $WEAR_WORK; cd $R
