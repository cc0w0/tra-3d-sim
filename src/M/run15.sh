export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 -W ignore line.py > /tmp/line15.log 2>&1
python3 -W ignore tile.py "$@" > /tmp/tile15.log 2>&1
for i in "$@"; do cp t/$i.json raw/$i.json; done
NOFAR=1 python3 -W ignore mt2.py "$@" > /tmp/mt15.log 2>&1
echo done >> /tmp/mt15.log
