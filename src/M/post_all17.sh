export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 merge17.py; python3 -W ignore seam17.py | tail -1; python3 -W ignore hous17.py | tail -1; python3 -W ignore bal17.py | tail -1; python3 -W ignore veg17.py; python3 -W ignore side17.py | cut -c1-200 | tail -14
python3 xgfix.py
python3 cut17.py
