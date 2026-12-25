#!/usr/bin/env python3
"""排版：两层加权沃罗诺伊（国 → 城），边界轻轻揉弯，海岸鼓成一个个晶粒的弧。写 build/layout.json"""
import json, math, os, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(f'{ROOT}/build/cities.json')); N, C = D['N'], D['C']
W, H = 1640.0, 1000.0
random.seed(7)
SEED = dict(tu=(.17,.10), tao=(.34,.11), bo=(.53,.10), tan=(.70,.11),
            you=(.07,.33), gang=(.08,.60), nai=(.23,.32), xing=(.22,.53),
            que=(.38,.35), bian=(.36,.55), jing=(.52,.34), yan=(.50,.56), suan=(.63,.50),
            cao=(.16,.84), fu=(.30,.74), su=(.36,.91), sheng=(.51,.78), rou=(.60,.91),
            guang=(.67,.31), dian=(.81,.28), chao=(.90,.16), ci=(.93,.40), ban=(.78,.48),
            di=(.91,.62), huan=(.68,.70), chi=(.82,.78), kong=(.74,.91))
def outline(n=140, e=3.5):
    P = []
    for i in range(n):
        t = 2*math.pi*i/n; c, s = math.cos(t), math.sin(t)
        P.append((W/2 + W/2*math.copysign(abs(c)**(2/e), c), H/2 + H/2*math.copysign(abs(s)**(2/e), s)))
    return P
def area(P): return .5*sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)))
def cent(P):
    a = area(P); x = y = 0
    for i in range(len(P)):
        c = P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1]; x += (P[i-1][0]+P[i][0])*c; y += (P[i-1][1]+P[i][1])*c
    return x/(6*a), y/(6*a)
def clip(P, K, a, b, c, kind):
    """保留 a x + b y <= c；K[i] 是 P[i]→P[i+1] 那条边的来历"""
    d = [a*x+b*y-c for x, y in P]
    if max(d) <= 0: return P, K
    Q, L, n = [], [], len(P)
    for i in range(n):
        j = (i+1) % n
        if d[i] <= 0:
            Q.append(P[i])
            if d[j] <= 0: L.append(K[i])
            else:
                t = d[i]/(d[i]-d[j]); L.append(K[i]); Q.append((P[i][0]+t*(P[j][0]-P[i][0]), P[i][1]+t*(P[j][1]-P[i][1]))); L.append(kind)
        elif d[j] <= 0:
            t = d[i]/(d[i]-d[j]); Q.append((P[i][0]+t*(P[j][0]-P[i][0]), P[i][1]+t*(P[j][1]-P[i][1]))); L.append(K[i])
    return Q, L
def cells(S, w, box, bk):
    out = []
    for i, (x, y) in enumerate(S):
        P, K = box, bk
        o = sorted((j for j in range(len(S)) if j != i), key=lambda j: (S[j][0]-x)**2+(S[j][1]-y)**2 - w[j])
        for j in o:
            u, v = S[j]; P, K = clip(P, K, 2*(u-x), 2*(v-y), u*u+v*v-x*x-y*y+w[i]-w[j], j)
            if not P: break
        out.append((P, K))
    return out
def solve(S, T, box, bk, it, lloyd):
    A = abs(area(box)); s = A/sum(T); T = [t*s for t in T]; w = [0.0]*len(S); S = list(S)
    for k in range(it):
        c = cells(S, w, box, bk); err = 0
        for i, (P, K) in enumerate(c):
            a = abs(area(P)) if len(P) > 2 else 0; err = max(err, abs(a-T[i])/T[i])
            w[i] += (T[i]-a)*(.30 if k < it*.6 else .22)
            if len(P) > 2 and k < it*.55:
                g = cent(P); f = lloyd; S[i] = (S[i][0]+f*(g[0]-S[i][0]), S[i][1]+f*(g[1]-S[i][1]))
            elif len(P) <= 2: w[i] += T[i]*.5
        m = sum(w)/len(w); w = [v-m for v in w]
        if k > it*.55 and err < .01: break
    return S, cells(S, w, box, bk), err
def warp(x, y):
    f = lambda a, b, p: math.sin(a*x+b*y+p)
    dx = 9*f(.011, .017, .4)+5*f(-.027, .019, 1.9)+2.6*f(.051, .043, 3.)+1.4*f(.10, -.085, .7)
    dy = 9*f(.016, -.012, 2.2)+5*f(.022, .029, .3)+2.6*f(-.047, .055, 1.1)+1.4*f(.09, .11, 4.)
    return x+dx, y+dy
tw = [0]*len(N)
for c in C: c['a'] = 1+.55*math.sqrt(c['s']); tw[c['c']] += c['a']
box = outline(); bk = [-1]*len(box)
S0 = [(SEED[n['id']][0]*W, SEED[n['id']][1]*H) for n in N]
S, NC, e = solve(S0, [t+2 for t in tw], box, bk, 260, .06); print('国', round(e, 4))
out = dict(W=W, H=H, N=[], C=[None]*len(C)); worst = 0
def path(P, K, coast, country, step=16, bulge=True):
    pts, kd = [], []
    n = len(P)
    # 海岸：把连续的外缘边合起来看成一段弧
    L = [math.dist(P[i], P[(i+1) % n]) for i in range(n)]
    cs = [i for i in range(n) if K[i] == coast]
    tot = sum(L[i] for i in cs); run = {}
    if cs:
        st = next((i for i in cs if K[i-1] != coast), cs[0]); acc = 0; i = st
        while K[i] == coast and i not in run: run[i] = acc; acc += L[i]; i = (i+1) % n
    for i in range(n):
        a, b = P[i], P[(i+1) % n]; m = max(1, round(L[i]/step))
        for k in range(m):
            t = k/m; x, y = a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])
            if K[i] == coast and i in run and bulge and tot > 0:
                u = (run[i]+t*L[i])/tot; h = min(26, .2*tot)*4*u*(1-u)
                vx, vy = x-W/2, (y-H/2)*1.5; r = math.hypot(vx, vy) or 1; x += h*vx/r; y += h*vy/r
            pts.append(warp(x, y)); kd.append(0 if K[i] >= 0 else (1 if K[i] == country else 2))
    return pts, kd
for ni, (P, K) in enumerate(NC):
    idx = sorted((j for j, c in enumerate(C) if c['c'] == ni), key=lambda j: C[j]['y'])
    # 国的边：内部边界记 -2，海岸记 -3；城之间的边 >= 0
    KK = [-3 if k == -1 else -2 for k in K]
    gx, gy = cent(P); R = math.sqrt(abs(area(P))/math.pi)
    # 早的在中间，晚的在外圈：像从一颗晶核往外长
    s0 = []
    ph = random.random()*6.28
    for r, j in enumerate(idx):
        q = R*.86*math.sqrt((r+.4)/len(idx)); a = ph+r*2.39996
        s0.append((gx+q*math.cos(a), gy+q*math.sin(a)))
    # 把种子收进多边形里
    def inside(p): return all((P[i][0]-P[i-1][0])*(p[1]-P[i-1][1])-(P[i][1]-P[i-1][1])*(p[0]-P[i-1][0]) >= 0 for i in range(len(P)))
    for r in range(len(s0)):
        p = s0[r]
        while not inside(p): p = (gx+(p[0]-gx)*.93, gy+(p[1]-gy)*.93)
        s0[r] = p
    SS, CC, e = solve(s0, [C[j]['a'] for j in idx], P, KK, 240, .12); worst = max(worst, e)
    for r, j in enumerate(idx):
        Q, L = CC[r]; g = cent(Q); pts, kd = path(Q, L, -3, -2)
        nx, ny = warp(*g)
        out['C'][j] = dict(x=round(nx, 1), y=round(ny, 1), p=[round(v, 1) for q in pts for v in q], k=''.join(map(str, kd)))
    pts, kd = path(P, KK, -9, -2, bulge=False)
    g = warp(gx, gy)
    out['N'].append(dict(x=round(g[0], 1), y=round(g[1], 1), r=round(R, 1)))
print('城最大误差', round(worst, 4))
json.dump(out, open(f'{ROOT}/build/layout.json', 'w'))
