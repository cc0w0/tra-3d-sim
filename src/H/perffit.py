#!/usr/bin/env python3
"""由「從停止加速到指定速度的秒數」反推各車的加速曲線，寫回 ref/perf.json 的 fit。
電聯車、推拉式、柴聯：acc＝平地淨加速度 [km/h, m/s²]（表上就是這個編組）。
機車單機牽引：tf＝牽引力 [km/h, kN]（表上噸數跟遊戲掛的不同，換算成力才能套到別的重量）。
積分方式、段位上升的時間常數、走行阻力都跟遊戲主程式一樣；跑法：python3 src/H/perffit.py"""
import json,os,numpy as np
from scipy.optimize import least_squares
P=os.path.dirname(os.path.abspath(__file__))+'/ref/perf.json';J=json.load(open(P,encoding='utf8'));V=[60,80,100,109,130]
rs=lambda v:(1.4+.016*v+.00022*v*v)*.0098
def sim(K,A,q,marks,h=.05):
    """q：tau 段位時間常數、de 柴電轉速（怠速比照）、conv 液體變速"""
    v=t=tr=0.;rpm=q.get('idle',650);o=[];i=0
    while i<len(marks) and t<400:
        vk=v*3.6;tr+=(1-tr)*min(1,h/q['tau']);a=np.interp(vk,K,A)+rs(vk);L=tr
        if q.get('de'):
            rt=q['idle']+(q['rmax']-q['idle'])*tr;rpm+=(rt-rpm)*min(1,h/1.6);L=min(tr,max(0,min(1,(rpm-q['idle'])/(q['rmax']-q['idle'])))+.08)
        if q.get('conv') and vk<72:rpm+=(650+1450*min(1,tr*1.05)-rpm)*min(1,h/.9);L=max(0,min(1,(rpm-650)/1450))
        F=a*L;R=rs(vk)+.004;v0=v;v=max(0,v+(F-R)*h) if v>.005 or F>R else 0;t+=h
        while i<len(marks) and v*3.6>=marks[i]:o.append(t-h*(v*3.6-marks[i])/max(1e-9,(v-v0)*3.6));i+=1  # 內插，不然最佳化看不到微小變化
    return np.array(o+[400]*(len(marks)-len(o)))
for k,c in J['車種'].items():
    m=[(v,s) for v,s in zip(V,c['秒']) if s];mk=[a for a,_ in m];T=np.array([b for _,b in m],float);q=dict(tau=c.get('tau',.35),**c.get('q',{}))
    top=mk[-1];K=np.array([0]+[x for x in range(20,top,10)]+[top],float)
    f=lambda x:np.r_[(sim(K,np.exp(x),q,mk,.1)-T)*np.r_[[3]*len(T)],np.diff(x,2)*.35,np.maximum(0,np.diff(x))*6]
    # 起點：每段平均加速度
    vv=np.r_[0,mk];tt=np.r_[0,T];seg=np.diff(vv)/3.6/np.diff(tt);x0=np.log(np.interp(K,(vv[1:]+vv[:-1])/2,seg))
    r=least_squares(f,x0,bounds=(np.log(.012),np.log(1.4)),max_nfev=60,diff_step=2e-3);A=np.exp(r.x);S=sim(K,A,q,mk,.05)
    if c.get('噸'):A=[round(float((a+rs(v))*c['噸']*1.06),1) for a,v in zip(A,K)];c['tf']=[[int(v),a] for v,a in zip(K,A)]
    else:c['acc']=[[int(v),round(float(a),4)] for v,a in zip(K,A)]
    print(k,'表',T.astype(int).tolist(),'算',S.round(1).tolist(),c.get('tf') or c.get('acc'))
json.dump(J,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
