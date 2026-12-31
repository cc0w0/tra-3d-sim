#!/usr/bin/env bash
# 編正式版並放到 repo 根目錄（GitHub Pages 用）：bash src/release.sh。不會自己 commit。
set -e
cd "$(dirname "$0")";S=$PWD
env -u DBG python3 -W ignore H/build.py
if grep -oE '__ev|__fn|__cam|__step|__AU|__rl|__sg|__wx|__cov|__gf|__e8|__tcx' H/site/index.html | sort | uniq -c | grep .;then echo '有測試用的鉤子，不能放上去';exit 1;fi
python3 - "$S" <<'P'
import sys
S=sys.argv[1];a='<meta name="theme-color" content="#0b1220">';e='content="龍來X六月份">'
o=open(S+'/../index.html',encoding='utf8').read();i=o.index(a)+len(a);j=o.index(e,i)+len(e);t=o[i:j]
n=open(S+'/H/site/index.html',encoding='utf8').read();assert n.count(a)==1 and 'manifest' in t
n=n.replace(a,a+t,1);k='@@R3VER@@';assert n.count(k)==1
import hashlib,json
v=hashlib.sha256(n.encode()).hexdigest()[:12]   # 主選單的「有新版」用
open(S+'/../index.html','w',encoding='utf8').write(n.replace(k,v));open(S+'/../version.json','w').write(json.dumps({'v':v})+'\n')
P
cp H/site/t/*.js ../t/;cd ..;git status --short | head -40
