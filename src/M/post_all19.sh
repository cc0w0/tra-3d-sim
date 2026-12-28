export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 merge19.py; python3 -W ignore seam19.py | tail -1; python3 -W ignore hous19.py | tail -1; python3 -W ignore bal19.py | tail -1; python3 -W ignore veg19.py; python3 -W ignore side19.py | cut -c1-200 | tail -30
python3 xgfix.py
python3 cut19.py
