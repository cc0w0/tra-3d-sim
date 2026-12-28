export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
R=$(seq 203 217)
python3 -W ignore tile.py $R > /tmp/tile20.log 2>&1
for i in $R; do cp t/$i.json raw/$i.json; done
NOFAR=1 python3 -W ignore mt2.py $R > /tmp/mt20.log 2>&1
python3 post20.py > /tmp/post20.log
python3 -W ignore far16.py > /tmp/far20.log 2>&1
python3 -W ignore -c "
import sys;sys.argv=['x']
from mt2 import *
farN('t/far3.json',45000,136000,-112040,126000,280)" >> /tmp/far20.log 2>&1
echo ALLDONE >> /tmp/far20.log
