export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
cd $R3D/M; rm -f /tmp/rr23.done; python3 -W ignore line.py > /tmp/line23.log 2>&1 && bash all23.sh > /tmp/all23.log 2>&1 && bash post_all23.sh > /tmp/post23all.log 2>&1 && python3 -W ignore curv23.py > /tmp/curv23.log 2>&1; echo done > /tmp/rr23.done
