import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,numpy as np,re,sys
sys.path.insert(0,(R3D+'/M'))
l=json.load(open((R3D+'/H/site/t/line.json')))
def path(k):
    a=np.array(l[k],float).reshape(-1,2).cumsum(0)/50;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))]);return a,c
def curves(k,s0,s1,Rmax=2400):
    a,c=path(k);s=np.arange(s0,s1,5.);x=np.interp(s,c,a[:,0]);z=np.interp(s,c,a[:,1])
    # 以 ±60 m 弦的方位變化求曲率，再平滑
    n=12;K=np.zeros(len(s))
    for i in range(n,len(s)-n):
        u=np.array([x[i]-x[i-n],z[i]-z[i-n]]);v=np.array([x[i+n]-x[i],z[i+n]-z[i]]);K[i]=np.arctan2(u[0]*v[1]-u[1]*v[0],u@v)/60
    K=np.convolve(K,np.ones(9)/9,'same');o=[];i=0
    while i<len(s):
        if abs(K[i])>1/Rmax:
            j=i
            while j<len(s) and K[j]*K[i]>0 and abs(K[j])>1/Rmax:j+=1
            seg=np.abs(K[i:j]);
            if (j-i)*5>=60:
                m=np.sort(seg)[::-1][:max(3,int(len(seg)*.45))].mean();o.append((s[i],s[j-1],1/m,int(np.sign(K[i]))))
            i=j
        else:i+=1
    return o
if __name__=='__main__':
    C=curves('S',350000,394400)
    from t15 import V15
    import glob
    F=glob.glob((R3D+'/素材/up/dl15/*/*/第15批_文字紀錄.txt'))[0];V=[]
    for q in open(F,encoding='utf-8-sig'):
        m=re.match(r'^0:(\d\d):(\d\d)（[\d:]+，([\d.]+)）',q)
        if m:
            try:V.append((V15(f'{int(m[1])}:{m[2]}'),float(m[3])))
            except Exception:pass
    V.sort();vs=np.array(V)
    for q in C:
        w=[v for s,v in V if q[0]-30<s<q[1]+30];print(round(q[0]),round(q[1]-q[0]),round(q[2]),q[3],'影片',w, round(float(np.interp((q[0]+q[1])/2,vs[:,0],vs[:,1])),0))
