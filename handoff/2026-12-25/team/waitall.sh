#!/bin/bash
# waitall.sh <pattern of the slot commands>: until none of them waits or runs any more
for i in $(seq 1 340); do ps -eo args | grep -E "$1" | grep -v "grep\|waitall" > /dev/null || break; sleep 5; done; date -u +%H:%M:%S
