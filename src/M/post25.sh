# 頭城→南樹林圖磚重跑後的收尾，順序不能換。最後三支是全線的，單獨跑也可以，重跑不會重複改
export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"; cd "$R3D/M" || exit 1
python3 -W ignore merge25.py && python3 -W ignore lay25.py --curve && python3 -W ignore merge25.py && python3 plat249.py && python3 railfix.py && python3 ballastfix.py && python3 groundfix.py && python3 fencefix.py && python3 -W ignore -B north217.py
