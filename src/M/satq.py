import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,json,numpy as np
sys.argv0=sys.argv[:];import importlib.util
sys.path.insert(0,(R3D+'/M'));import sat15
l=json.load(open((R3D+'/H/site/t/line.json')));a=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(a,axis=0).T).cumsum()];D=np.array(l['dc']['S']);c=c+np.interp(np.arange(len(a))/250,np.arange(len(D)),D)
sat15.S=a;sat15.c=c
if __name__=='__main__':
    w,px=float(sys.argv[2]),float(sys.argv[3]);sat15.sheet([tuple(float(v) for v in q.split(',')) for q in sys.argv[4:]],sys.argv[1],w,px)
