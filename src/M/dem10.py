import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
exec(open((R3D+'/M/dem9.py')).read().split("get(14")[0])
get(14,121.50,122.02,24.52,25.06,'dem14i.npz');get(12,121.0,122.4,24.45,25.35,'dem12h.npz')
