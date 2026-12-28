export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
cd $R3D/M; rm -f /tmp/rr20.done; python3 -W ignore line.py > /tmp/line20.log 2>&1 && bash all20.sh > /tmp/all20.log 2>&1 && bash post_all20.sh > /tmp/post20all.log 2>&1 && python3 -W ignore curv20.py > /tmp/curv20.log 2>&1; echo done > /tmp/rr20.done
