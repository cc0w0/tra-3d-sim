# EMU900 車側（192×48 點）、車頭顯示器的字模 → ref/dot9.json。用法：python3 H/dot9.py
# 英文、車廂號：Liberation Sans；中文：Noto Sans CJK TC、Noto Serif CJK TC（都是 SIL OFL 1.1）
# W 是照照片一點一點讀出來自己打的字（車側的 區間車、次、往、山線）；海 沒有照片，照同樣大小畫
import json,base64,os
from PIL import Image,ImageDraw,ImageFont
L='/usr/share/fonts/liberation/LiberationSans-%s.ttf';N='/usr/share/fonts/noto-cjk/Noto%sCJK-%s.ttc'
def tc(p,s):
    for i in range(12):
        try:f=ImageFont.truetype(p,s,index=i)
        except OSError:break
        if f.getname()[0].endswith('CJK TC'):return f
def pack(im):# [寬,高,位元]，每列補滿 8
    im=im.convert('1');return [*im.size,base64.b64encode(im.tobytes()).decode().rstrip('=')]
def en(f,s,cs):
    F=ImageFont.truetype(L%f,s);Z=ImageFont.truetype(L%f,s*64);a=F.getmetrics()[0];o={}
    for c in cs:
        w=max(1,round(F.getlength(c)));im=Image.new('1',(w+2,s+4));d=ImageDraw.Draw(im);d.fontmode='1';d.text((1,a),c,font=F,fill=1,anchor='ls')
        o[c]=[round(Z.getlength(c)/64,2),*pack(im)]# 前進寬（帶小數，排的時候累加再四捨五入）、點陣（左邊多留 1 點）；基線在第 a 列
    return {'a':a,'g':o}
def zh(f,cs,box,w=0):# 直接轉黑白點陣（字型微調會把筆畫對齊到點上），再置中
    o={}
    for c in cs:
        im=Image.new('1',(box*2,box*2));d=ImageDraw.Draw(im);d.fontmode='1';d.text((box//2,box//2),c,font=f,fill=1);q=im.crop(im.getbbox())
        r=Image.new('1',(w or box,box));r.paste(q,(((w or box)-q.size[0])//2,(box-q.size[1]+1)//2));o[c]=pack(r)
    return o
A=''.join(chr(c) for c in range(65,91))+''.join(chr(c) for c in range(97,123))+"'-. "
G={}
G['e17']=en('Regular',17,A);G['b17']=en('Bold',17,A);G['b14']=en('Bold',14,A);G['s10']=en('Regular',10,A)
D8=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/ref/dot8.json'))
cs=''.join(sorted((set(D8['z'])|set(D8['m']))-set('：')))+'台'
G['z24']=zh(tc(N%('Sans','Medium'),22),cs,24)
G['k17']=zh(tc(N%('Sans','Medium'),17),'區間快車',18,17)
G['f48']=zh(tc(N%('Sans','Bold'),46),'區間快車',48)
G['f32']=zh(tc(N%('Serif','SemiBold'),28),'次',32)
G['d16']=zh(tc(N%('Serif','SemiBold'),29),'0123456789',32,16)# 車頭車次數字：16×32 格、襯線
# 車廂號：字高 27，10 壓窄（照片 ds06）
S=ImageFont.truetype(L%'Regular',37*8);o={}
for n in range(1,11):
    t=str(n);k=8;b=S.getbbox(t);im=Image.new('L',(b[2]-b[0],b[3]-b[1]));ImageDraw.Draw(im).text((-b[0],-b[1]),t,font=S,fill=255)
    w=round(im.size[0]/k) if n<10 else 26;o[t]=pack(im.resize((w,27),Image.BOX).point(lambda v:255 if v>=128 else 0))
G['n27']=o
def rows(s):
    R=s.split();w=max(map(len,R));im=Image.new('1',(w,len(R)));[im.putpixel((x,y),1) for y,r in enumerate(R) for x,c in enumerate(r) if c=='#'];return pack(im)
b='#'*18;s7='.##....#..##...##.';u='.##.######.######.';v='.##.##..##.##..##.'
W={'區':[b]+['.##...............']*2+['.##...#########...','.##...##.....##...','.##...##.....##...','.##...#########...']+['.##...............']*2+[u,v,v,v,v,u,'.##...............','..################'],
'間':['#######..#######','##....#..##...##','#######..#######','##....#..##...##','##....#..##...##','#######..#######','##............##','##..########..##','##..########..##','##..##....##..##','##..########..##','##..##....##..##','##..##....##..##','##..########..##','##..########..##','##...........###','##...........###'],
'車':['........##........']*2+['.################.']*2+['........##........','..##############..']+['..##....##....##..']*2+['..##############..']+['..##....##....##..']*2+['..##############..']+['........##........']*2+[b]*2+['........##........']*2,
'往':['....#...##.....', '...#......##...', '..#............', '.#....#########', '.....#....#....', '....#.....#....', '...#......#....', '..##......#....', '.#.#...#######.', '#..#......#....', '...#......#....', '...#......#....', '...#......#....', '...#..#########'],
'次':['.........#......', '.........#......', '........##......', '#####..########.', '.......#......#.', '......#...#.#...', '......#...#.....', '..........#.....', '#####....#.#....', '.........#.#....', '........#...#...', '........#....#..', '.......#.....###', '......#.......#.'],
'山':['....#....', '....#....', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#########', '#.......#'],
'線':['.##....#...', '.#...#####.', '#..#.#...#.', '###..#####.', '.#...#...#.', '#..#.#####.', '####...#..#', '....##.#.#.', '#.##.#.##..', '#.###..#.#.', '#.##..##..#'],
'海':['#...#......', '.#..#######', '...#.......', '#..#######.', '.#.#..#..#.', '...#..#..#.', '..#########', '...#..#..#.', '.#.#..#..#.', '#..#######.', '#........#.']}
G['w']={k:rows(' '.join(r)) for k,r in W.items()}
p=os.path.dirname(os.path.abspath(__file__))+'/ref/dot9.json';json.dump(G,open(p,'w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(p))
