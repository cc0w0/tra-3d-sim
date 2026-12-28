export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 merge20.py; python3 -W ignore seam20.py | tail -1; python3 -W ignore hous20.py | tail -1; python3 -W ignore bal20.py | tail -1; python3 -W ignore veg20.py; python3 -W ignore side20.py | cut -c1-200 | tail -30
python3 xgfix.py
python3 cut20.py
python3 - <<P
# 舊圖磚（<203）xgfix 會重移一次 → 還原成上一版
import shutil
for i in range(203):shutil.copy(f'$R3D/素材/r3d_backup_H28/site/t/{i:02d}.json',f'$R3D/H/site/t/{i:02d}.json')
P
