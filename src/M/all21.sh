export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
R=$(seq 217 241)
python3 -W ignore tile.py $R > /tmp/tile21.log 2>&1
for i in $R; do cp t/$i.json raw/$i.json; done
NOFAR=1 python3 -W ignore mt2.py $R > /tmp/mt21.log 2>&1
python3 post21.py > /tmp/post21.log
python3 -W ignore far16.py > /tmp/far21.log 2>&1
python3 -W ignore -c "
import sys;sys.argv=['x']
from mt2 import *
farN('t/far3.json',45000,150000,-150120,126000,300)" >> /tmp/far21.log 2>&1
echo ALLDONE >> /tmp/far21.log
