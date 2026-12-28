export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
R="163 164 165 166 167 168 169 170 171 172 173 174"
python3 -W ignore tile.py $R > /tmp/tile15.log 2>&1
for i in $R; do cp t/$i.json raw/$i.json; done
NOFAR=1 python3 -W ignore mt2.py $R > /tmp/mt15.log 2>&1
python3 post16.py > /tmp/post16.log
python3 -W ignore far16.py > /tmp/far16.log 2>&1
python3 merge16.py > /tmp/merge16.log
python3 -W ignore seam16.py > /tmp/seam16.log; python3 -W ignore hous16.py > /tmp/hous16.log; python3 -W ignore bal16.py > /tmp/bal16.log
echo ALLDONE >> /tmp/merge16.log
