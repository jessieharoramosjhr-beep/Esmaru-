#!/bin/bash
# hv.sh out : the hair of p2/tavi on her, offline
cd /tmp/claude-0/s/205418869059/scratchpad/team/tavi; export PYTHONDONTWRITEBYTECODE=1
V="${V:-0,2300,0,0.03;-0.7,2300,0,0.03;1.57,2300,0,0.03;3.1,2300,0,0.03;0,1500,0,-0.12;0.8,1500,0,-0.12;-1.57,1500,0,-0.12;3.14,1500,0,-0.12}" ../../bl/bin/python hp2.py $1.jpg ${2:-tavi}
