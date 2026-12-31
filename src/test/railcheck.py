import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""全線軌道檢查：接頭左右錯位、真斷口、折角、缺道碴、地形蓋過側線、圍牆橫過側線。只讀不改。用法：railcheck.py"""
import subprocess,sys
from pathlib import Path
M=Path(R3D)/'M'
P=[subprocess.Popen([sys.executable,'-W','ignore',str(M/f),'只看'],stdout=subprocess.PIPE,text=True) for f in('railfix.py','ballastfix.py','groundfix.py','fencefix.py')]
failed=[]
for f,p in zip(('側線接頭、折返、折角','道碴','地形','圍牆'),P):
    o=p.communicate()[0].strip().split('\n');print('==',f);print('\n'.join(o[:30]))
    if p.returncode:
        failed.append(f)
if failed:
    sys.exit('未能完成檢查：'+'、'.join(failed))
