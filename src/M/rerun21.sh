export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
cd $R3D/M; rm -f /tmp/rr21.done; python3 -W ignore line.py > /tmp/line21.log 2>&1 && bash all21.sh > /tmp/all21.log 2>&1 && bash post_all21.sh > /tmp/post21all.log 2>&1 && python3 -W ignore curv21.py > /tmp/curv21.log 2>&1; echo done > /tmp/rr21.done
