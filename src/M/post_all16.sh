export R3D="${R3D:-$(cd "$(dirname "$0")/.." && pwd)}"
set -e
cd $R3D/M
for i in $(seq 0 104); do n=$(printf %02d $i); cp $R3D/素材/r3d_backup_H23/site/t/$n.json $R3D/H/site/t/$n.json; done
cp $R3D/素材/r3d_backup_H23/ref/alt.json $R3D/H/ref/alt.json
python3 merge16.py; python3 -W ignore seam16.py | tail -1; python3 -W ignore hous16.py | tail -1; python3 -W ignore bal16.py | tail -1; python3 -W ignore veg16.py; python3 -W ignore side16.py | tail -1
cp $R3D/H/site/t/line.json line_base.json
python3 -W ignore fair.py 45 go
python3 $R3D/M/xgfix.py
