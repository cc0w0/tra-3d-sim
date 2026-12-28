export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 merge23.py; python3 -W ignore seam23.py | tail -1; python3 -W ignore hous23.py | tail -1; python3 -W ignore bal23.py | tail -1; python3 -W ignore veg23.py; python3 -W ignore side23.py | cut -c1-200 | tail -30
python3 xgfix.py
python3 xg23.py
python3 cut23.py
python3 - <<P
# 舊圖磚（<241）xgfix 會重移一次 → 還原成上一版
import shutil
for i in range(241):shutil.copy(f'$R3D/素材/r3d_backup_H30/site/t/{i:02d}.json',f'$R3D/H/site/t/{i:02d}.json')
P
