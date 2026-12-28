# sat24s.py out rows S0 len O0 O1 px [z]：連續幾列
from sat24 import *
o,r,s0,L,a,b,px=sys.argv[1],int(sys.argv[2]),*map(float,sys.argv[3:8]);z=int(sys.argv[8]) if len(sys.argv)>8 else 19
Image.fromarray(np.vstack([im(s0+i*L,s0+(i+1)*L,a,b,px,z) for i in range(r)])).save(o,quality=86)
