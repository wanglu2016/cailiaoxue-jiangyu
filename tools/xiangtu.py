#!/usr/bin/env python3
"""用 CALPHAD 方法（pycalphad + 公开热力学数据库）算二元相图，逐温度记下每个相区的边界。
用法：python3 tools/xiangtu.py <pycalphad 源码目录>（只为取其中附带的 .tdb 数据库）
铜–锡没有可自由使用的数据库，按手册里的不变反应描出来，见 cusn()。写 build/xiangtu.json"""
import glob, json, os, sys, warnings
warnings.filterwarnings('ignore')
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = sys.argv[1]
AW = dict(FE=55.845, C=12.011, CU=63.546, ZN=65.38, NI=58.693, PB=207.2, SN=118.71, AL=26.982, SI=28.085, TI=47.867, CR=51.996)
S = [ # 键, tdb, A, B, 相, x(B) 上限(原子分数), T 下限, 上限 (K), 步长
 ('fec','cfe_broshe.tdb','FE','C',['LIQUID','FCC_A1','BCC_A2','CEMENTITE_D011'],.2499,773,1853,3),
 ('cuzn','COST507.tdb','CU','ZN',['LIQUID','FCC_A1','BCC_A2','BCC_B2','CUZN_GAMMA','HCP_ZN','HCP_A3','PHI'],.999,473,1373,3),
 ('cuni','COST507.tdb','CU','NI',['LIQUID','FCC_A1'],.999,673,1753,4),
 ('pbsn','pbsn.tdb','PB','SN',['LIQUID','FCC_A1','BCT_A5'],.999,298,623,1),
 ('alsi','COST507.tdb','AL','SI',['LIQUID','FCC_A1','DIAMOND_A4'],.999,473,1713,3),
 ('alcu','COST507.tdb','AL','CU',['LIQUID','FCC_A1','ALCU_THETA','ALCU_ETA'],.34,373,963,2),
 ('alni','alni_dupin_2001.tdb','NI','AL',['LIQUID','FCC_A1','FCC_L12','BCC_A2','BCC_B2','AL3NI5'],.55,873,1953,4),
 ('fecr','mc_fe_v2.059.pycalphad.tdb','FE','CR',['LIQUID','FCC_A1','BCC_A2','SIGMA'],.999,673,2173,5),
]
def wt(x, a, b): return 100*x*AW[b]/(x*AW[b]+(1-x)*AW[a])
def run():
    from pycalphad import Database, equilibrium, variables as v
    from pycalphad.core.utils import filter_phases
    out = {}
    for key, tdb, a, b, ph, xm, t0, t1, dt in S:
        db = Database(glob.glob(f'{SRC}/**/{tdb}', recursive=True)[0])
        comps = [a, b, 'VA']
        if ph is None:
            ph = [p for p in filter_phases(db, [__import__('pycalphad').variables.Species(c) for c in comps]) if p not in ('GAS', 'HALITE', 'BCC_B2', 'DIAMOND_A4', 'CBCC_A12', 'CUB_A13', 'HCP_ZN', 'BCT_A5', 'DHCP', 'OMEGA')]
        ph = [p for p in ph if p in db.phases]
        T = np.arange(t0, t1+.1, dt); xs = np.unique(np.concatenate([np.array([1e-5, 1e-4, 3e-4, 1e-3, 2e-3, 4e-3])*(xm if key=='fec' else 1), np.linspace(.0075*xm, xm-.0075*xm, 150), xm-np.array([4e-3, 2e-3, 1e-3])*xm]))
        rowsP, rowsX = [], []
        eq = equilibrium(db, comps, ph, {v.X(b): list(xs), v.T: list(T), v.P: 101325, v.N: 1}, calc_opts={'pdens': 400})
        P = eq.Phase.values.reshape(len(T), len(xs), -1); X = eq.X.sel(component=b).values.reshape(len(T), len(xs), -1); F = eq.NP.values.reshape(len(T), len(xs), -1)
        np.savez_compressed(f'{ROOT}/build/eq-{key}.npz', T=T, xs=xs, P=P.astype('U16'), X=X, F=F)
        rows, sig0, log = [], None, []
        for k, t in enumerate(T):
            ties, singles = {}, []
            for i, x in enumerate(xs):
                n = [(X[k, i, q], P[k, i, q]) for q in range(P.shape[2]) if P[k, i, q] and F[k, i, q] > 1e-6]
                n.sort()
                if len(n) >= 2 and n[-1][0]-n[0][0] > 1.5e-3:
                    ties[(n[0][1], n[-1][1], round((n[0][0]+n[-1][0])/2, 2))] = (n[0][0], n[-1][0], n[0][1], n[-1][1])
                elif n: singles.append((x, n[0][1]))
            tl = sorted(ties.values()); m = []
            for t4 in tl:
                if m and t4[0] < m[-1][1]-1e-4: continue
                m.append(t4)
            # 两相区窄到落在两个取样点之间时，从单相点的换相处补一条窄缝
            singles.sort(); extra = []
            for (x0, p0), (x1, p1) in zip(singles, singles[1:]):
                if p0 != p1 and not any(t4[0] < x1 and t4[1] > x0 for t4 in m):
                    c = (x0+x1)/2; h = min(8e-4, (x1-x0)*.3); extra.append((c-h, c+h, p0, p1))
            m = sorted(m+extra); lim = xm
            seg, cur, last = [], 0.0, (singles[0][1] if singles else '?')
            for xl, xr, pl, pr in m:
                xl, xr = max(0, xl), min(lim, xr)
                if xl-cur > 1e-4: seg.append([cur, xl, pl])
                seg.append([xl, xr, pl+'+'+pr]); cur = xr; last = pr
            if lim-cur > 1e-4: seg.append([cur, lim, last])
            sig = tuple(s[2] for s in seg)
            if sig != sig0: log.append((round(t-273), sig, [round(wt(s[1], a, b), 2) for s in seg])); sig0 = sig
            rows.append([[round(wt(s[0], a, b), 3), round(wt(s[1], a, b), 3), s[2]] for s in seg])
        names = sorted({p for r in rows for s in r for p in s[2].split('+')})
        ix = {p: i for i, p in enumerate(names)}
        out[key] = dict(a=a, b=b, T0=t0-273, dT=dt, xm=round(wt(xm, a, b), 2), ph=names,
                        rows=[[v2 for s in r for v2 in (s[1], '+'.join(str(ix[p]) for p in s[2].split('+')))] for r in rows])
        print('==', key, names, len(rows)); [print('  ', l) for l in log[:60]]
    return out
def cusn():
    """铜–锡富铜侧（0–40% 锡，质量分数）。节点取自通行手册的不变反应温度与成分，其间直线或二次插值；300 ℃ 以下按实际冷却中的情形处理（ε 几乎不析出）。"""
    f = lambda pts: (lambda T: float(np.interp(T, [p[0] for p in pts], [p[1] for p in pts])))
    liq1 = f([(798, 25.5), (850, 21.6), (900, 17.6), (950, 13.4), (1000, 8.6), (1050, 3.4), (1083, 0)])      # L/(α+L)
    sol1 = f([(798, 13.5), (850, 11.2), (900, 8.6), (950, 6.0), (1000, 3.5), (1050, 1.2), (1083, 0)])         # α/(α+L)
    aB = f([(586, 15.8), (650, 15.3), (700, 14.8), (750, 14.1), (798, 13.5)]); bA = f([(586, 24.6), (650, 23.6), (700, 22.9), (750, 22.4), (798, 22.0)])
    bL = f([(755, 26.0), (775, 24.2), (798, 22.0)]); lB = f([(755, 30.6), (775, 28.2), (798, 25.5)])
    aD = f([(300, 14.0), (350, 14.6), (450, 15.6), (520, 15.8), (586, 15.8)]); d0, d1 = 32.2, 33.2
    rows, T0, T1, dT = [], 300, 1100, 2; ph = ['FCC_A1', 'LIQUID', 'BETA', 'GAMMA', 'DELTA', 'EPS']; xm = 38.0; J = lambda *a: '+'.join(map(str, a))
    for T in range(T0, T1+1, dT):
        r = []
        if T >= 1083: r = [xm, '1']
        elif T >= 798: r = [sol1(T), '0', liq1(T), J(0, 1), xm, '1']
        elif T >= 755: r = [aB(T), '0', bA(T), J(0, 2), bL(T), '2', lB(T), J(2, 1), xm, '1']
        elif T >= 586:
            g0 = float(np.interp(T, [586, 640, 755], [25.0, 25.4, 26.0])); g1 = float(np.interp(T, [586, 640, 755], [25.6, 26.2, 30.0]))
            gx = float(np.interp(T, [586, 640, 755], [33.0, 34.0, 30.6])); hi = float(np.interp(T, [640, 676, 755], [38, 36, 30.7]))
            r = [aB(T), '0', bA(T), J(0, 2), g0, '2', g1, J(2, 3)]
            if T > 676: r += [min(hi, xm), '3', xm, J(3, 1)]
            elif T > 640: r += [float(np.interp(T, [640, 676], [33.6, 36.0])), '3', xm, J(3, 5)]
            else: r += [float(np.interp(T, [586, 640], [30.0, 33.6])), '3', xm, J(3, 5)]
        elif T >= 520:
            g0 = float(np.interp(T, [520, 586], [27.0, 25.4])); g1 = float(np.interp(T, [520, 586], [27.4, 30.0]))
            r = [aD(T), '0', g0, J(0, 3), g1, '3', d0, J(3, 4), d1, '4', xm, J(4, 5)]
        else: r = [aD(T), '0', d0, J(0, 4), d1, '4', xm, J(4, 5)]
        rows.append([round(v, 3) if isinstance(v, float) else v for v in r])
    return dict(a='CU', b='SN', T0=T0, dT=dT, xm=xm, ph=ph, rows=rows, hand=1)
def smooth(o):
    """个别温度上求解没有收敛，标签和上下两行都对不上：用上下两行的平均代替"""
    R = o['rows']; n = 0; lab = lambda r: [str(v) for v in r[1::2]]
    for span in (1, 2, 3):
        for k in range(1, len(R)-span):
            a, b = R[k-1], R[k+span]
            if lab(a) == lab(b) and any(lab(R[k+i]) != lab(a) for i in range(span)):
                for i in range(span):
                    t = (i+1)/(span+1); R[k+i] = [round(x+(y-x)*t, 3) if j % 2 == 0 else x for j, (x, y) in enumerate(zip(a, b))]; n += 1
    return n
if len(sys.argv) > 2 and sys.argv[2] == 'cusn': o = json.load(open(f'{ROOT}/build/xiangtu.json'))
else: o = run()
o['cusn'] = cusn()
for k in o: print(k, '修补', smooth(o[k]), '行')
json.dump(o, open(f'{ROOT}/build/xiangtu.json', 'w'), separators=(',', ':'))
