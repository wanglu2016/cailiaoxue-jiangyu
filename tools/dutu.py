#!/usr/bin/env python3
"""读图页的数，全部从别的页的数据和 OpenAlex 普查里算出来。
用法：python3 tools/dutu.py <zhishi-jiangyu 仓库目录>（借用人类知识疆域图的普查结果）。先跑 parse.py、jiegou.py、pack.py"""
import csv, json, math, os, statistics as st, sys
from collections import Counter
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Z = sys.argv[1]
D = json.load(open(f'{ROOT}/build/cities.json')); C, N = D['C'], D['N']; ix = {c['id']: i for i, c in enumerate(C)}
js = lambda f: json.loads(open(f'{ROOT}/assets/{f}', encoding='utf8').read().split('=', 1)[1].rstrip(';\n'))
o = {}
# 一、来路
P = [(-1e9, 1500, '1500 年以前'), (1500, 1850, '到 1850'), (1850, 1935, '到 1935'), (1935, 1980, '到 1980'), (1980, 2010, '到 2010'), (2010, 2027, '2010 以后')]
o['way'] = []
for a, b, n in P:
    s = [c for c in C if a <= c['y'] < b and c['w']]; w = Counter(c['w'] for c in s)
    o['way'].append([n, len(s)] + [w[k] for k in '撞试算'] + [round(st.mean([c['r'] for c in s if c['w'] == k] or [0]), 1) for k in '撞试算'])
# 二、地基：沿承接线往回走，多少项到得了它；画 X 射线这一支每十年新长几项
def desc(i):
    kids = {}
    for j, c in enumerate(C):
        for u in c['up']: kids.setdefault(ix[u], []).append(j)
    S, f = set(), [i]
    while f: f = [b for a in f for b in kids.get(a, []) if b not in S and not S.add(b)]
    return S
o['root'] = [[c['n'], c['y'], c['r'], c['id']] for c in sorted(C, key=lambda c: -c['r'])[:12]]
dx = desc(ix['xray']); o['xnat'] = [[N[k]['n'], v, sum(c['c'] == k for c in C)] for k, v in Counter(C[i]['c'] for i in dx).most_common()]
# 三、四：元素对与空间群
J = json.load(open(f'{ROOT}/build/jiegou.json')); cnt = J['cnt']; n = len(J['els']); T = sum(cnt)
s = sorted(cnt, reverse=True); acc, half = 0, 0
for v in s:
    acc += v; half += 1
    if acc >= T/2: break
o['pair'] = dict(tot=len(cnt), zero=sum(v == 0 for v in cnt), one=sum(0 < v <= 3 for v in cnt), half=half, hist=[sum(lo <= v < hi for v in cnt) for lo, hi in ((0, 1), (1, 4), (4, 11), (11, 31), (31, 101), (101, 301), (301, 9999))])
gas = {'He', 'Ne', 'Ar', 'Kr', 'Xe'}; k = 0; z2 = 0
for i in range(n):
    for j in range(i+1, n):
        if cnt[k] == 0 and not ({J['els'][i], J['els'][j]} & gas): z2 += 1
        k += 1
o['pair']['zero2'] = z2; o['pair']['ox'] = round(100*J['ec'][J['els'].index('O')]/J['N'])
sg = sorted(J['sg'], key=lambda r: -r[1]); o['sg'] = dict(c=[[r[0], r[1], r[2]] for r in sg if r[1]], zero=sum(r[1] == 0 for r in sg), N=J['N'], top10=round(100*sum(r[1] for r in sg[:10])/J['N']), half=next(i+1 for i in range(230) if sum(r[1] for r in sg[:i+1]) >= J['N']/2))
# 五、导热与导电
X = js('d-xingzhi.js'); m = [[r[0], r[1], r[8], r[10]] for r in X if r[8] and r[10] and r[10] < 1e-3]
o['wf'] = m; L = [r[2]*r[3]/293 for r in m if r[1] == '金属']; o['wfL'] = [min(L), st.median(L), max(L), len(L)]
o['wfx'] = [[r[0], r[1], r[8], r[10]] for r in X if r[0] in ('金刚石', '氮化铝', '立方氮化硼', '氧化铝', '钠钙玻璃')]
# 六、翻一番要几年（只用同一条主线，从第一项到最后一项）
R = js('d-jixian.js'); pick = dict(tr=0, fib=None, bh=0, led=None, tc=0, pv=None, zt=0, rope=0, bat=0, hv=0, bri=1); o['dbl'] = []
for r in R:
    if r['id'] not in pick: continue
    P2 = sorted(p for l in r['L'] for p in l[1]) if pick[r['id']] is None else r['L'][pick[r['id']]][1]
    if r['id'] == 'led': P2 = [p for l in r['L'] for p in l[1] if p[1] >= 2]; P2.sort()
    best = max if r['up'] else min; a = P2[0]; b = [p for p in P2 if p[1] == best(q[1] for q in P2)][0]
    d = abs(math.log2(b[1]/a[1])); o['dbl'].append([r['n'], round((b[0]-a[0])/d, 1), a[0], b[0], a[1], b[1], r['u']])
o['dbl'].sort(key=lambda r: r[1])
# 七、八：论文
Tp = list(csv.DictReader(open(f'{Z}/data/topics.csv', encoding='utf8'))); z = np.load(f'{Z}/data/census/census.npz'); vol, men, ab = z['vol'], z['men'], z['absn']
I = [i for i, t in enumerate(Tp) if t['nation'] == 'mat']; y = lambda v: v-1980
want = ['石墨烯', '二维材料', '碳纳米管复合材料', '介孔材料', 'MXene', '共价有机框架', '金属玻璃', '形状记忆合金', '铁电与压电', '液晶', '超级电容器', '材料机器学习']
nm = {Tp[i]['zh']: i for i in I}
o['tp'] = [[w, [int(v) for v in vol[nm[w], y(1990):y(2026)]]] for w in want if w in nm]; print([w for w in want if w not in nm])
o['mat'] = dict(n=len(I), v80=int(vol[I, 0].sum()), v25=int(vol[I, y(2025)].sum()), share=[round(100*vol[I, t].sum()/vol[:, t].sum(), 2) for t in range(46)])
sh = lambda idx, t: round(100*men[idx, t].sum()/max(1, ab[idx, t].sum()), 2)
o['ai'] = dict(mat=[sh(I, t) for t in range(y(2010), 46)], all=[sh(list(range(len(Tp))), t) for t in range(y(2010), 46)])
nat = {}
for i, t in enumerate(Tp): nat.setdefault(t['nation'], []).append(i)
rk = sorted(((sh(v, y(2025)), k) for k, v in nat.items()), reverse=True); o['ai']['rank'] = [k for _, k in rk].index('mat')+1; o['ai']['nn'] = len(rk); print(rk)
rows = [[Tp[i]['zh'], int(vol[i, y(2025)]), sh([i], y(2025))] for i in I if vol[i, y(2025)] > 800]; rows.sort(key=lambda r: -r[2]); o['ai']['top'] = [r for r in rows if r[2] < 90][:8]; o['ai']['low'] = rows[-6:]
s = json.dumps(o, ensure_ascii=False, separators=(',', ':')); open(f'{ROOT}/assets/d-dutu.js', 'w').write('window.DT='+s+';\n'); print(len(s)//1024, 'KB')
for k in ('way', 'root', 'xnat', 'pair', 'wfL', 'dbl'): print(k, o[k])
print(o['sg']['zero'], o['sg']['top10'], o['sg']['half'], o['mat']['v80'], o['mat']['v25'], o['ai']['mat'], o['ai']['all'], o['ai']['rank'], o['ai']['nn'], o['ai']['top'], o['ai']['low'])
for t in o['tp']: print(t[0], t[1][::5], max(t[1]), 1990+t[1].index(max(t[1])), t[1][-1])
