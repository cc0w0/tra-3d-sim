# 一次抓齊 el.py 要用的高程檔（約 850 MB，存在 M/，不進 repo）。已經有的會跳過。
import os,re,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(D)
for i in (2,4,5,6,7,8,9,10,11):
    f=f'dem{i}.py';need=re.findall(r"'(dem1[24]\w*\.npz)'\)",open(f,encoding='utf8').read())
    if all(os.path.exists(n) for n in need):print('已有',*need);continue
    print('抓',*need,flush=True);subprocess.run([sys.executable,'-W','ignore',f],check=True)
