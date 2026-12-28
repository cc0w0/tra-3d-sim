export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
R="174 175 176 177 178 179 180 181 182 183 184 185 186 187 188"
python3 -W ignore tile.py $R > /tmp/tile17.log 2>&1
for i in $R; do cp t/$i.json raw/$i.json; done
NOFAR=1 python3 -W ignore mt2.py $R > /tmp/mt17.log 2>&1
python3 post17.py > /tmp/post17.log
python3 -W ignore far16.py > /tmp/far17.log 2>&1
echo ALLDONE >> /tmp/far17.log
