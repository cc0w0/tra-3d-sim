# 遠山與線資料（貢寮→樹林調車場這批）
set -e;export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}";cd $R3D/M
python3 -W ignore - <<'P'
import re
s=open('far16.py').read();i=s.index("e=lambda x,z:O2N");j=s.index("# nfix");exec(compile(s[:i]+s[j:],'far16.py','exec'))   # 楠梓舊檔 geo.json 已不在 repo，跳過
P
python3 -W ignore -c "
import sys;sys.argv=['x']
from mt2 import *
farN('t/far3.json',45000,156000,-203100,126000,300)"
