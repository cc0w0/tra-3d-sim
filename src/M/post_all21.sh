export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
python3 merge21.py; python3 -W ignore seam21.py | tail -1; python3 -W ignore hous21.py | tail -1; python3 -W ignore bal21.py | tail -1; python3 -W ignore veg21.py; python3 -W ignore side21.py | cut -c1-200 | tail -30
python3 xgfix.py
python3 cut21.py
python3 - <<P
# 舊圖磚（<217）xgfix 會重移一次 → 還原成上一版
import shutil
for i in range(217):shutil.copy(f'$R3D/素材/r3d_backup_H29/site/t/{i:02d}.json',f'$R3D/H/site/t/{i:02d}.json')
P
