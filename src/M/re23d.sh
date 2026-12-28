export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
cd $R3D/M; rm -f /tmp/rb23.done; NOFAR=1 python3 -W ignore mt2.py 249 250 > /tmp/mt23b.log 2>&1 && python3 post23.py > /tmp/post23.log && bash post_all23.sh > /tmp/post23all.log 2>&1; echo done > /tmp/rb23.done
