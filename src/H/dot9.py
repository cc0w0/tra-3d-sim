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
G['e17']=en('Regular',17,A);G['b17']=en('Bold',17,A);G['b14']=en('Bold',14,A);G['b13']=en('Bold',13,'FastLocalTrin ');G['s10']=en('Regular',10,A)
D8=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/ref/dot8.json'))
cs=''.join(sorted((set(D8['z'])|set(D8['m']))-set('：')))+'台'
G['z24']=zh(tc(N%('Sans','Medium'),22),cs,24)
G['f48']=zh(tc(N%('Sans','Bold'),46),'區間快車',48)
G['f32']=zh(tc(N%('Serif','Bold'),27),'次',32)
q=G['f32']['次'];im=Image.frombytes('1',(q[0],q[1]),base64.b64decode(q[2]+'=='));z=im.copy()# 照片的橫筆有 2 點粗，明體縮小後只剩 1 點，往下補 1 點
for y in range(1,32):
    for x in range(32):
        if im.getpixel((x,y-1)):z.putpixel((x,y),1)
G['f32']['次']=pack(z)
# 車頭車次數字：16×32 格裡放 12×22 點。照使用者照片 13、15、16、18、20 和 1251 次影片縮圖比過 60 多種字型，最像的是 BIZ UDMincho 粗體
# （SIL OFL 1.1），縮成點以後直接記在這裡：1 有旗和寬底座，2、3、5、6、9 有圓勾
D16=['f0 1f8 39c 70e 70e 70e e07 e07 e07 e07 e07 e07 e07 e07 e07 e07 606 70e 70e 39c 1f8 f0', '60 7e0 7e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 e0 7fc 7fc', '1f0 7fc 71e f0e f0e f0f f e e 1e 1c 38 70 e0 1c0 380 703 603 e03 fff fff fff', '1f0 7f8 71c f0e f0e 607 e e 1e fc f8 7c e f 7 7 607 f07 f0f e1e 7fc 1f8', '18 38 38 38 78 58 d8 98 198 118 318 318 618 618 fff fff fff 18 18 18 7e 7e', '7fe 7fe 7fe 600 600 600 600 6f0 7fc 7be e0e 7 7 7 7 7 607 f0f f0e f1e 7fc 1f0', '78 1fe 3ce 38e 70e 700 600 e00 e70 ffc fde f0e f07 e07 e07 e07 e07 707 70e 38e 3fc f8', 'fff fff fff e06 c0e c0c 1c 18 38 38 38 70 70 70 70 f0 e0 e0 e0 e0 e0 e0', 'f8 3fc 70e 70e 706 606 706 70e 39c 1f8 f0 3fc 71e 70e e07 e07 e07 e07 e07 70e 3fc 1f8', '1f0 3fc 71c 70e e0e e07 e07 e07 e07 e07 70f 79f 3ff e7 7 6 e 70e f1c 738 7f8 1e0']
o={}
for i,h in enumerate(D16):
    im=Image.new('1',(16,32));[im.putpixel((2+x,5+y),1) for y,v in enumerate(h.split()) for x in range(12) if int(v,16)>>(11-x)&1];o[str(i)]=pack(im)
G['d16']=o
# 車廂號：字高 27，10 壓窄（照片 ds06）
S=ImageFont.truetype(L%'Regular',37*8);o={}
for n in range(1,11):
    t=str(n);k=8;b=S.getbbox(t);im=Image.new('L',(b[2]-b[0],b[3]-b[1]));ImageDraw.Draw(im).text((-b[0],-b[1]),t,font=S,fill=255)
    w=round(im.size[0]/k) if n<10 else 26;o[t]=pack(im.resize((w,27),Image.BOX).point(lambda v:255 if v>=128 else 0))
G['n27']=o
def rows(s):
    R=s.split();w=max(map(len,R));im=Image.new('1',(w,len(R)));[im.putpixel((x,y),1) for y,r in enumerate(R) for x,c in enumerate(r) if c=='#'];return pack(im)
b='#'*18;s7='.##....#..##...##.';u='.##.######.######.';v='.##.##..##.##..##.'
W={'快':['....##.....##......', '....##.....##......', '....##.....##......', '....##.##########..', '.##.##.##########..', '.##.##.....##..##..', '.##.##.#...##..##..', '##..##.##..##..##..', '##..##..#..##..##..', '##..##.############', '....##.############', '....##.....###.....', '....##....##.##....', '....##....##.##....', '....##...##...##...', '....##.###.....###.', '....##.##........##'],# 區間快車 2036 次影片縮圖逐點讀
'區':[b]+['.##...............']*2+['.##...#########...','.##...##.....##...','.##...##.....##...','.##...#########...']+['.##...............']*2+[u,v,v,v,v,u,'.##...............','..################'],
'間':['#######..#######','##....#..##...##','#######..#######','##....#..##...##','##....#..##...##','#######..#######','##............##','##..########..##','##..########..##','##..##....##..##','##..########..##','##..##....##..##','##..##....##..##','##..########..##','##..########..##','##...........###','##...........###'],
'車':['........##........']*2+['.################.']*2+['........##........','..##############..']+['..##....##....##..']*2+['..##############..']+['..##....##....##..']*2+['..##############..']+['........##........']*2+[b]*2+['........##........']*2,
'往':['....#...##.....', '...#......##...', '..#............', '.#....#########', '.....#....#....', '....#.....#....', '...#......#....', '..##......#....', '.#.#...#######.', '#..#......#....', '...#......#....', '...#......#....', '...#......#....', '...#..#########'],
'次':['.........#......', '.........#......', '........##......', '#####..########.', '.......#......#.', '......#...#.#...', '......#...#.....', '..........#.....', '#####....#.#....', '.........#.#....', '........#...#...', '........#....#..', '.......#.....###', '......#.......#.'],
'山':['....#....', '....#....', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#########', '#.......#'],
'線':['.##....#...', '.#...#####.', '#..#.#...#.', '###..#####.', '.#...#...#.', '#..#.#####.', '####...#..#', '....##.#.#.', '#.##.#.##..', '#.###..#.#.', '#.##..##..#'],
'海':['#...#......', '.#..#######', '...#.......', '#..#######.', '.#.#..#..#.', '...#..#..#.', '..#########', '...#..#..#.', '.#.#..#..#.', '#..#######.', '#........#.']}
G['w']={k:rows(' '.join(r)) for k,r in W.items()}
p=os.path.dirname(os.path.abspath(__file__))+'/ref/dot9.json';json.dump(G,open(p,'w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(p))
