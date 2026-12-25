#!/usr/bin/env python3
"""从 MP-20 里挑出有代表性的晶体，化成惯用晶胞，写 build/crystals.json。用法同 jiegou.py"""
import csv, json, os, sys, warnings
warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
csv.field_size_limit(10**9)
from pymatgen.core import Structure
from pymatgen.symmetry.analyzer import SpacegroupAnalyzer
# 键 | 化学式 | 空间群 | 名 | 一句话 | 对应的城
W = '''
cu|Cu|225|铜|面心立方：每个原子有十二个邻居，层与层容易滑，所以软|cuhit,cusmelt,nanotwin,sige
au|Au|225|金|和铜一样的排法，只是更重、更懒得反应|goldvarna,faraday,goldtooth,goldene
al|Al|225|铝|也是面心立方，轻得多|alhall,alchem,dural,bayer
ag|Ag|225|银|最会导电的元素|cupel,silvermir
fe|Fe|229|α 铁|体心立方：盒子中间坐着一个，比面心松一点|bloom,castiron,hallp,osmond,weiss
w|W|229|钨|体心立方，键最牢，熔点三千四百度|tungsten,fim
mg|Mg|194|镁|六方密堆：两层一重复，滑得少，不好成形|magn
ti|Ti|194|α 钛|室温是六方，八百八十二度以上变成体心|kroll,ti64,osseo
ni3al|AlNi3|221|镍三铝 γ′|镍占面心，铝占角上。高温合金里的小方块就是它|gammap,nimonic,sxblade
tial|TiAl|123|钛铝|钛一层，铝一层|tial
niti|TiNi|221|镍钛|热的时候是这个样子，冷了歪一下，再热又回来|nitinol
cuzn|ZnCu|221|β 黄铜|铜占角，锌占心|brass
fe3c|Fe3C|62|渗碳体|三个铁配一个碳，硬而脆|wootz,crucible,fecdiagram
wc|WC|187|碳化钨|一层钨一层碳|wcco
tic|TiC|225|碳化钛|和食盐同一种排法|hfcn
diamond|C|227|金刚石|每个碳伸出四只手，手手相连|synthdia,diamondc,cvddia,dac,ntdiamond
graphite|C|194|石墨|层内抓得紧，层间轻轻搭着|graphitestr,pencil,acheson,nucgraph,graphene,graphan
lons|C|194|六方金刚石|金刚石换一种叠法|lonsd,hexdia
cbn|BN|216|立方氮化硼|金刚石的骨架，硼和氮轮流坐|cbn
hbn|BN|194|六方氮化硼|白色的石墨|hbnsub
sic|SiC|216|碳化硅|硅和碳轮流坐在金刚石的位子上|carborundum,sicpower,sicfib
si|Si|227|硅|金刚石的骨架，换成硅。半个现代世界站在上面|sitrans,siemensp,planar,sisolar,yincohen,czoch
ge|Ge|227|锗|同一副骨架，再大一号|ge,transistor
gaas|GaAs|216|砷化镓|锗的左邻右舍搭成的|iiiv,hetero,mbe,led
gan|GaN|186|氮化镓|六方的，没有中心，所以自带电场|bluel,whiteled
zno|ZnO|186|氧化锌|和氮化镓是同一种排法|varistor
cdte|CdTe|216|碲化镉||cdte
nacl|NaCl|225|食盐|钠和氯，一个隔一个|nacl
cscl|CsCl|221|氯化铯|铯太大，八个氯才围得住|goldsch
caf2|CaF2|225|萤石||
al2o3|Al2O3|167|刚玉|掺一点铬是红宝石，掺铁和钛是蓝宝石|sinteral,ruby,lucalox
sio2|SiO2|154|石英|四面体拧成螺旋，左手和右手两种|piezo,quartzosc,sonar
tio2|TiO2|136|金红石|八面体排成柱|fujishima
zro2|ZrO2|14|单斜氧化锆|高温的四方相一变成它就胀大，裂纹被夹住|zrtough,tbc
mgo|MgO|225|氧化镁||tmr
batio3|BaTiO3|99|钛酸钡|钙钛矿：钛稍稍偏离中心，于是一头正一头负|batio3,mlcc,rochelle
catio3|CaTiO3|62|钙钛矿|八面体顶角相连，歪着头。许多明星材料都是它的亲戚|perov
pbtio3|TiPbO3|99|钛酸铅||pzt
bifeo3|BiFeO3|161|铁酸铋||bfo
hfo2|HfO2|29|铁电氧化铪||hfo2,highk
csPbI3|CsPbI3|221|铯铅碘||lead,perqd
ybco|Ba2YCu3O7|47|钇钡铜氧|铜和氧铺成的平面，电流就在上面走|ybco,rebcomag
cuprate|Ba2Tl2CuO6|139|单层铜氧化物|同族的一种：铜氧面夹在别的层中间|cuprate
hg|Ba2CaHgCu2O6|123|汞系铜氧化物|两层铜氧面的那一种，纪录保持者的近亲|hg1223,hgpq
mgb2|MgB2|191|二硼化镁|硼排成石墨那样的蜂窝，镁垫在中间|mgb2
nb3sn|Nb3Sn|223|铌三锡|铌排成三个方向的链子|nb3sn
lafeaso|LaFeAsO|129|镧氧铁砷||febased
h3s|SH3|229|三氢化硫|硫在体心，氢在它们中间|h3s
lah|LaH10|225|十氢化镧|氢编成笼子|lah10,lasch
lani|La2NiO4|139|镧镍氧|镍酸盐家族里单层的那一种|nickelate,la327
nbti|TiNb|65|铌钛||
lco|LiCoO2|166|钴酸锂|锂住在两层氧之间，进出都不拆房子|lco,liion,yoshino
lfp|LiFePO4|62|磷酸铁锂|锂沿着一条条隧道走|lfp,blade
lic6|LiC6|191|吃饱了锂的石墨|六个碳养一个锂|
tis2|TiS2|164|二硫化钛|层与层之间有缝，锂就从那里进去|tis2
lgps|Li10Ge(PS6)2|105|LGPS||lgps
bi2te3|Bi2Te3|166|碲化铋|五层一叠，叠和叠之间一掰就开|bi2te3,ti
snse|SnSe|62|硒化锡||snse
mos2|MoS2|194|二硫化钼|钼夹在两层硫中间|mos2,mos2nt
ti3sic2|Ti3SiC2|194|钛三硅碳二|碳化钛的硬层，隔着一层软的硅|maxphase,mxene
taas|TaAs|109|砷化钽||weyl
cri3|CrI3|148|三碘化铬||crimag
srtio3|SrTiO3|221|钛酸锶||
smco5|SmCo5|191|钐钴五||smco
fe3o4|Fe3O4|227|磁铁矿|尖晶石：铁有两种座位，磁性各朝一边|lodestone,ferrite
feni|FeNi|123|四方镍纹石|铁一层，镍一层，天然的磁铁|tetrat
mnte|MnTe|194|碲化锰||altermag
uo2|UO2|225|二氧化铀|和萤石一样的排法|uo2
si3n4|Si3N4|176|氮化硅||sialon,plasticsin
caco3|CaCO3|167|方解石|一砸就碎成小菱面体|hauy,limeplaster,nacre
in2o3|In2O3|206|氧化铟||ito
pt|Pt|225|铂||powder,dobereiner,threeway
ice|H2O|194|冰|每个氧拉着四个邻居，中间是空的，所以比水轻|iceforms,kepler
zn|Zn|194|锌||zincdist,galvan
sn|Sn|141|白锡||solder
pb|Pb|225|铅||leadacid
hg0|Hg|166|水银||onnes
hap||||
'''
want = [l.split('|') for l in W.strip().split('\n') if l.count('|') == 5 and l.split('|')[1]]
need = {(w[1], int(w[2])) for w in want}
from pymatgen.core.composition import Composition
rn = lambda f: Composition(f).reduced_formula
need2 = {}
for w in want: need2.setdefault((rn(w[1]), int(w[2])), []).append(w)
got = {}
import re
allf = {rn(w[1]) for w in want}; other = {}
for f in ('train', 'val', 'test'):
    for r in csv.DictReader(open(f'{sys.argv[1]}/{f}.csv')):
        rf = r['pretty_formula']
        if rf not in allf and rn(rf) not in allf: continue
        rf = rn(rf); s = int(r['spacegroup.number']); other.setdefault(rf, []).append((s, r['material_id'], float(r['e_above_hull'])))
        if (rf, s) in need2: got.setdefault((rf, s), []).append((float(r['e_above_hull']), r['material_id'], r['cif']))
out = {}; miss = []
for (rf, s), ws in need2.items():
    L = got.get((rf, s))
    if not L: miss.append((ws[0][0], rf, s, other.get(rf))); continue
    for w in ws:
        cand = []
        for e, mid, cif in L:
            st = Structure.from_str(cif, fmt='cif'); cand.append((e, mid, st))
        if w[0] == 'graphite': cand = [c for c in cand if c[2].density < 2.6] or cand
        if w[0] == 'lons': cand = [c for c in cand if c[2].density > 3.2] or cand
        e, mid, st = min(cand, key=lambda c: (round(c[0], 3), len(c[2])))
        if w[0] == 'lons' and st.density < 3.2: miss.append(('lons', '密度', st.density))
        try: st = SpacegroupAnalyzer(st, .05).get_conventional_standard_structure()
        except Exception as x: print(w[0], x)
        l = st.lattice
        out[w[0]] = dict(n=w[3], f=w[1] if w[0] not in ('h3s',) else 'H3S', t=w[4], sg=s, id=mid, cell=[round(v, 3) for v in (l.a, l.b, l.c, l.alpha, l.beta, l.gamma)],
                         at=[[a.specie.symbol]+[round(float(v) % 1, 4) for v in a.frac_coords] for a in st], c=[c for c in w[5].split(',') if c])
print(len(out), '种；缺', miss)
json.dump(out, open(f'{ROOT}/build/crystals.json', 'w'), ensure_ascii=False, separators=(',', ':'))
ids = {c['id'] for c in json.load(open(f'{ROOT}/build/cities.json'))['C']}
print('城名不对', [c for v in out.values() for c in v['c'] if c not in ids])
# —— MP-20 里没有、或结构太大的几种，按文献里的晶胞和坐标补上 ——
from pymatgen.core import Lattice
import math
def add(key, sgsym, lat, sp, xyz, n, f, t, src, c):
    st = Structure.from_spacegroup(sgsym, Lattice.from_parameters(*lat), sp, xyz, tol=.02); l = st.lattice
    out[key] = dict(n=n, f=f, t=t, sg=st.get_space_group_info(.05)[1], id=src, cell=list(lat), at=[[a.specie.symbol]+[round(float(v) % 1, 4) for v in a.frac_coords] for a in st], c=c.split(','))
add('diamond','Fd-3m',(3.567,3.567,3.567,90,90,90),['C'],[[.125,.125,.125]],'金刚石','C','每个碳伸出四只手，手手相连，没有一个方向是薄弱的','文献','synthdia,diamondc,cvddia,dac,ntdiamond')
add('lons','P6_3/mmc',(2.52,2.52,4.12,90,90,120),['C'],[[1/3,2/3,.0625]],'六方金刚石','C','金刚石换一种叠法','文献','lonsd,hexdia')
add('h3s','Im-3m',(3.09,3.09,3.09,90,90,90),['S','H'],[[0,0,0],[.5,0,0]],'三氢化硫','H3S','硫占着角和心，氢在它们正中间','文献','h3s')
add('lah','Fm-3m',(5.10,5.10,5.10,90,90,90),['La','H','H'],[[0,0,0],[.25,.25,.25],[.12,.12,.12]],'十氢化镧','LaH10','氢编成笼子，镧坐在里面','文献','lah10,lasch')
add('lani','I4/mmm',(3.86,3.86,12.65,90,90,90),['La','Ni','O','O'],[[0,0,.361],[0,0,0],[.5,0,0],[0,0,.17]],'镧镍氧','La2NiO4','镍酸盐家族里单层的那一种，平均结构','文献','nickelate,la327,nifilm')
add('lfp','Pnma',(10.33,6.01,4.69,90,90,90),['Li','Fe','P','O','O','O'],[[0,0,0],[.2822,.25,.9747],[.0948,.25,.4182],[.0967,.25,.7428],[.4571,.25,.206],[.1656,.0465,.2848]],'磷酸铁锂','LiFePO4','锂沿着一条条隧道走','文献','lfp,blade')
add('lafeaso','P4/nmm',(4.035,4.035,8.741,90,90,90),['La','Fe','As','O'],[[.25,.25,.1415],[.75,.25,.5],[.25,.25,.6512],[.75,.25,0]],'镧氧铁砷','LaFeAsO','铁和砷铺成一层，电流在里面走','文献','febased')
add('ice','P6_3/mmc',(4.51,4.51,7.35,90,90,120),['O'],[[1/3,2/3,.0622]],'冰','H2O','只画了氧。每个氧拉着四个邻居，中间是空的，所以冰比水轻','文献','iceforms,kepler')
add('ndfeb','P4_2/mnm',(8.80,8.80,12.20,90,90,90),['Nd','Nd','B','Fe','Fe','Fe','Fe','Fe','Fe'],[[.268,.268,0],[.140,.860,0],[.371,.371,0],[.223,.567,.127],[.037,.360,.176],[.098,.098,.204],[.317,.317,.246],[.5,.5,.114],[0,.5,0]],'钕铁硼','Nd2Fe14B','铁铺成一张张波浪形的网，钕和硼住在网之间的平面上','文献','ndfeb')
# C60、碳管、石墨烯：算出来的坐标，不带晶胞
def ico():
    p = (1+5**.5)/2; S = set()
    for a, b, c in [(0,1,3*p),(1,2+p,2*p),(p,2,2*p+1)]:
        for s in range(8):
            v = [a*(1 if s&1 else -1), b*(1 if s&2 else -1), c*(1 if s&4 else -1)]
            for r in range(3): S.add(tuple(round(x, 4)+0.0 for x in (v[r], v[(r+1)%3], v[(r+2)%3])))
    return [[x*.7167 for x in v] for v in S]
out['c60'] = dict(n='碳六十', f='C60', t='十二个五边形，二十个六边形，和足球一样缝', sg=0, id='按几何算出', cart=[['C']+[round(x, 3) for x in v] for v in ico()], c=['c60'])
def tube(n=8, L=7):
    cc = 1.42; R = cc*3**.5*n/(2*math.pi); P = []
    for k in range(L):
        for i in range(n):
            for z, o in ((0, 0), (cc/2, .5), (1.5*cc, .5), (2*cc, 0)):
                th = 2*math.pi*(i+o)/n; P.append(['C', round(R*math.cos(th), 3), round(R*math.sin(th), 3), round(z+k*3*cc-L*1.5*cc, 3)])
    return P
out['cnt'] = dict(n='碳纳米管', f='C', t='一张石墨烯卷起来，接口对得上', sg=0, id='按几何算出', cart=tube(), c=['cnt','cntyarn'])
def sheet():
    a = 2.46; P = []
    for i in range(-5, 6):
        for j in range(-5, 6):
            for o in (0, 1):
                x, y = a*(i+j/2)+(a/2 if o else 0), a*3**.5/2*j+(a/(2*3**.5) if o else 0)
                if math.hypot(x, y) < 9: P.append(['C', round(x, 3), round(y, 3), 0])
    return P
out['graphene'] = dict(n='石墨烯', f='C', t='只有一层，所有的原子都是表面', sg=0, id='按几何算出', cart=sheet(), c=['graphene','cvdgraphene','magic'])
out['graphite']['c'] = [c for c in out['graphite']['c'] if c != 'graphene']
json.dump(out, open(f'{ROOT}/build/crystals.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('合计', len(out), {k: len(v.get('at', v.get('cart'))) for k, v in out.items() if len(v.get('at', v.get('cart'))) > 30})
