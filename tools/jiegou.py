#!/usr/bin/env python3
"""结构页：读 MP-20（Materials Project 中来自 ICSD、晶胞不超过 20 个原子的 45,229 种晶体），
统计每两种元素一起出现在几种化合物里、多少是金属、230 种空间群各用了多少次。
用法：python3 tools/jiegou.py <mp_20 目录>"""
import csv, json, os, sys, ast, re
from collections import defaultdict, Counter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
csv.field_size_limit(10**9)
from pymatgen.core import Element
from pymatgen.core.composition import Composition
SRC = sys.argv[1]
R = []
for f in ('train', 'val', 'test'):
    for r in csv.DictReader(open(f'{SRC}/{f}.csv')):
        R.append((r['material_id'], r['pretty_formula'], sorted(ast.literal_eval(r['elements'])), float(r['band_gap']), int(r['spacegroup.number']), float(r['formation_energy_per_atom'])))
print(len(R), '种晶体')
els = sorted({e for r in R for e in r[2]}, key=lambda e: Element(e).Z); ix = {e: i for i, e in enumerate(els)}; n = len(els)
print(n, '种元素', ''.join(els)[:80])
cnt = [[0]*n for _ in range(n)]; met = [[0]*n for _ in range(n)]; binr = [[0]*n for _ in range(n)]
ec = [0]*n; em = [0]*n; ex = defaultdict(list); sg = Counter(); sgex = defaultdict(list); nel = Counter()
SUB = str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')
for mid, f, E, g, s, fe in R:
    I = [ix[e] for e in E]; m = g < .01; nel[len(E)] += 1; sg[s] += 1; sgex[s].append((len(f), f))
    for i in I: ec[i] += 1; em[i] += m
    for a in range(len(I)):
        for b in range(a+1, len(I)):
            i, j = I[a], I[b]; i, j = min(i, j), max(i, j)
            cnt[i][j] += 1; met[i][j] += m
            if len(I) == 2: binr[i][j] += 1
            ex[(i, j)].append((len(I), len(f), f, round(g, 1), s))
pairs = {}
for (i, j), L in ex.items():
    seen, o = set(), []
    for k in sorted(L):
        if k[2] not in seen: seen.add(k[2]); o.append(f'{k[2]}|{k[3]:g}|{k[4]}')
        if len(o) == 7: break
    pairs[(i, j)] = o
flat = lambda M: [M[i][j] for i in range(n) for j in range(i+1, n)]
sym = {}
from pymatgen.symmetry.groups import SpaceGroup
for s in range(1, 231): sym[s] = SpaceGroup.from_int_number(s).symbol
out = dict(els=els, Z=[Element(e).Z for e in els], N=len(R), cnt=flat(cnt), met=flat(met), bin=flat(binr), ec=ec, em=em,
           mend=[Element(e).mendeleev_no for e in els], row=[Element(e).row for e in els], col=[Element(e).group for e in els],
           ex=[';'.join(pairs.get((i, j), [])) for i in range(n) for j in range(i+1, n)],
           sg=[[s, sg.get(s, 0), sym[s], ';'.join(dict.fromkeys(f for _, f in sorted(sgex[s])[:12]))] for s in range(1, 231)], nel=dict(nel))
json.dump(out, open(f'{ROOT}/build/jiegou.json', 'w'), ensure_ascii=False, separators=(',', ':'))
z = sum(1 for v in out['cnt'] if v == 0); print('元素对', len(out['cnt']), '没见过面', z, '最多', max(out['cnt']))
top = sorted(((cnt[i][j], els[i], els[j]) for i in range(n) for j in range(i+1, n)), reverse=True)[:12]; print(top)
print('元素最多', sorted(zip(ec, els), reverse=True)[:10], '最少', sorted(zip(ec, els))[:12])
print('空间群 前十', sg.most_common(10), '没有的', 230-len(sg), '金属比例', sum(em_ < .01 for em_ in [r[3] for r in R])/len(R), nel)
