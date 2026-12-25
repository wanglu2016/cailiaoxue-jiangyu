#!/usr/bin/env python3
"""把 build/ 里的中间结果打成网页用的 assets/d-*.js"""
import json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(f'{ROOT}/build/{p}.json'))
def rows(p): return [l.rstrip('\n').split('|') for l in open(f'{ROOT}/data/{p}.txt', encoding='utf8') if l.strip() and l[0] != '#']
def w(name, var, obj):
    s = f'window.{var}=' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(f'{ROOT}/assets/{name}', 'w', encoding='utf8').write(s); print(name, len(s)//1024, 'KB')
def jiangyu():
    D, L, X = J('cities'), J('layout'), J('crystals'); ix = {c['id']: i for i, c in enumerate(D['C'])}
    cry = {c: k for k, v in X.items() for c in v['c']}
    C = []
    for c, l in zip(D['C'], L['C']):
        p = [round(v) for v in l['p']]
        o = [c['id'], c['n'], c['y'], c['who'], c['k'], c['w'], c['p'], c['c'], [ix[u] for u in c['up']], [ix[u] for u in c['rep']], c['t'], c['s'], c['r'], round(l['x']), round(l['y']), l['k']]
        # 坐标存成差分，省一半
        dq = [p[0], p[1]] + [p[i]-p[i-2] for i in range(2, len(p))]
        C.append(o + [dq, cry.get(c['id'], '')])
    # 晶胚与未解问题沿海岸排开
    near = dict(gold0='you', polywater='rou', coldfus='chi', schon='di', magc60='tan', supersolid='di', majorana='di', terphenyl='chao', csh='chao', luhn='chao', lk99='chao',
                rtsc='chao', glassq='bo', htcq='ci', metalh='tan', elevator='tan', fusionwall='you', dendrite='chi', rareless='ci', zerocem='tu', plastend='su', invdes='su', nucwaste='bo', fatigueq='gang', watersplit='kong')
    nid = [n['id'] for n in D['N']]; coast = {}
    for c, l in zip(D['C'], L['C']):
        P = l['p']
        for i, k in enumerate(l['k']):
            if k == '2': coast.setdefault(nid[c['c']], []).append((P[2*i], P[2*i+1]))
    cx, cy = L['W']/2, L['H']/2; pos = {}
    for n, pts in coast.items():
        a = [math.atan2(y-cy, x-cx) for x, y in pts]
        m = math.atan2(sum(map(math.sin, a)), sum(map(math.cos, a))); pts = [p for _, p in sorted(zip([(v-m+math.pi) % (2*math.pi) for v in a], pts))]
        it = [k for k, v in near.items() if v == n]
        for r, k in enumerate(it):
            x, y = pts[min(len(pts)-1, int(len(pts)*(r+.5)/len(it)))]
            dx, dy = x-cx, (y-cy)*2.2; q = math.hypot(dx, dy); off = 34 if (r % 2 == 0 or len(it) < 3) else 84
            pos[k] = (round(x+dx/q*off), round(y+dy/q*off))
    E = [[e['id'], e['n'], e['y'], e['e'], e['who'], e['t'], *pos[e['id']]] for e in D['E']]
    O = [[o['id'], o['n'], o['y'], o['t'], *pos[o['id']]] for o in D['O']]
    Rt = [[r[0], r[1], [ix[c] for c in r[2].split(',')]] for r in rows('luxian')]
    w('d-jiangyu.js', 'JY', dict(W=L['W'], H=L['H'], N=[[n['id'], n['n'], n['f'], n['d'], round(l['x']), round(l['y']), round(l['r'])] for n, l in zip(D['N'], L['N'])], C=C, E=E, O=O,
        S=[[int(r[0]), r[1], r[2]] for r in rows('shidai')], R=Rt))
def jingti():
    X = J('crystals'); els = {a[0] for v in X.values() for a in v.get('at', v.get('cart'))}
    import yaml, pymatgen.vis, pymatgen.core
    f = os.path.join(list(pymatgen.vis.__path__)[0], 'ElementColorSchemes.yaml'); cs = yaml.safe_load(open(f))['Jmol']
    from pymatgen.core import Element
    rad = {e: float(Element(e).atomic_radius or 1.5) for e in els}; rad['H'] = .31
    w('d-jingti.js', 'JT', dict(E={e: ['#%02x%02x%02x' % tuple(int(v) for v in cs[e][:3]), round(rad[e], 2)] for e in sorted(els)}, X={k: {a: b for a, b in v.items() if a != 'c'} for k, v in X.items()}))
def jiegou(): w('d-jiegou.js', 'JG', J('jiegou'))
def xiangtu(): w('d-xiangtu.js', 'XT', J('xiangtu'))
def xingzhi():
    R = rows('xingzhi'); num = lambda v: float(v) if v else None
    w('d-xingzhi.js', 'XZ', [[r[0], r[1], int(r[2])] + [num(v) for v in r[3:13]] for r in R])
    import csv
    with open(f'{ROOT}/data/xingzhi.csv', 'w', newline='', encoding='utf-8-sig') as fh:
        c = csv.writer(fh); c.writerow('材料 族 年份 密度_g/cm3 弹性模量_GPa 强度_MPa 断裂韧度_MPa·m^0.5 最高使用温度_℃ 导热_W/mK 热膨胀_1e-6/K 电阻率_Ω·m 价钱_元/kg 排碳_kg/kg'.split()); c.writerows(R)
def jixian():
    M = []
    for l in open(f'{ROOT}/data/jilu.txt', encoding='utf8'):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        f = l.split('|')
        if l[0] == '@': M.append(dict(id=f[0][1:], n=f[1], u=f[2], up=int(f[3]), log=int(f[4]), t=f[5], L=[]))
        else:
            assert len(f) == 4, l
            L = M[-1]['L']
            if not L or L[-1][0] != f[0]: L.append([f[0], []])
            P = L[-1][1]; v = float(f[2]); y = int(f[1])
            if P: assert y > P[-1][0] and (v > P[-1][1]) == bool(M[-1]['up']), l
            P.append([y, v, f[3]])
    w('d-jixian.js', 'JX', M)
if __name__ == '__main__':
    import sys
    for k in (sys.argv[1:] or ['jiangyu', 'jingti', 'jiegou', 'xiangtu', 'xingzhi', 'jixian']): globals()[k]()
