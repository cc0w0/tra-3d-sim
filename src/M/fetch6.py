import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import re
src=open((R3D+'/M/fetch4.py')).read();src=src.replace("range(15,29)","range(29,41)")
exec(src)
