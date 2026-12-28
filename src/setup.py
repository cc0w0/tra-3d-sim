#!/usr/bin/env python3
# 第一次先跑：python3 src/setup.py  →  從 ../t/*.js 還原 H/site/t/*.json、裝 three/esbuild
import os,glob,shutil,subprocess
R=os.path.dirname(os.path.abspath(__file__));T=R+'/H/site/t';os.makedirs(T,exist_ok=True);os.makedirs(R+'/M/t',exist_ok=True);os.makedirs(R+'/M/raw',exist_ok=True)
n=0
for f in sorted(glob.glob(R+'/../t/*.js')):
    b=os.path.basename(f)[:-3];s=open(f,encoding='utf8').read();shutil.copy(f,T)
    if s.startswith('W3T('):open(f'{T}/{b}.json','w',encoding='utf8').write(s[s.index(',')+1:s.rindex(')')]);n+=1
for f in glob.glob(T+'/*.js'):os.utime(f)   # .js 要比 .json 新，build 才不會整批重寫
subprocess.run('npm ci --no-audit --no-fund',shell=True,check=True,cwd=R+'/app')
print('還原圖磚',n,'塊')
