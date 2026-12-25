#!/usr/bin/env python3
"""读 data/cities/*.txt 等底本，检查引用和年份，算影响分，写 data/cities.csv 与 build/cities.json"""
import csv, glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f'{ROOT}/build', exist_ok=True)
# 国：文件名 → (代号, 名, 族, 一句话)
NATIONS = [
 ('01-youse','you','有色','金属','铜、金、铝、钛：除了铁以外的金属'),
 ('02-gangtie','gang','钢铁','金属','铁和碳，加一点别的'),
 ('03-naire','nai','耐热','金属','在火里还要站得住的'),
 ('04-chengxing','xing','成形','金属','怎样把材料变成东西'),
 ('05-taoci','tao','陶瓷','无机','烧出来的石头'),
 ('06-boli','bo','玻璃','无机','来不及排队就僵住的固体'),
 ('07-tushi','tu','土石','无机','人类用得最多的材料'),
 ('08-tan','tan','碳','无机','一种元素，最软和最硬都是它'),
 ('09-jingti','jing','晶体','道理','原子怎样排队'),
 ('10-quexian','que','缺陷','道理','材料的脾气，藏在不完美里'),
 ('11-xiangbian','bian','相变','道理','冷热之间，原子怎样换一种站法'),
 ('12-xianwei','yan','眼睛','道理','怎样看见看不见的'),
 ('13-jisuan','suan','计算','道理','先算后做'),
 ('14-caomu','cao','草木','有机','长出来的材料'),
 ('15-gaofenzi','su','塑料','有机','一条条很长的分子'),
 ('16-fuhe','fu','复合','有机','两样搭伙，胜过一样'),
 ('17-fangsheng','sheng','仿生','有机','放进身体的，和向身体学的'),
 ('18-ruan','rou','软物质','有机','轻轻一碰就变样的'),
 ('19-bandaoti','ban','半导体','功能','听话的电子'),
 ('20-ci','ci','磁','功能','记得方向的材料'),
 ('21-chaodao','chao','超导','功能','电流永远不停'),
 ('22-tiedian','dian','铁电','功能','压一下有电，通上电会动'),
 ('23-guang','guang','光','功能','发光、导光、留住光'),
 ('24-dianchi','chi','电池','功能','把电存进晶格'),
 ('25-huanneng','huan','换能','功能','光、热、化学，换来换去'),
 ('26-duokong','kong','多孔','功能','有用的是空的地方'),
 ('27-diwei','di','低维','功能','薄到一层，小到几个原子'),
]
KIND = {'材':'材料','理':'道理','艺':'工艺','器':'仪器与方法'}
WAY = {'撞':'碰巧撞上','试':'一样样试','算':'先想清楚再做',"":''}
PLACE = {'中':'中国','东':'近东与南亚','英':'英国','美':'美国','德':'德国','法':'法国','日':'日本','俄':'俄国与苏联','欧':'欧洲其他','他':'其他地方'}
def rows(path):
    for ln in open(path, encoding='utf8'):
        ln = ln.rstrip('\n')
        if ln.strip() and not ln.startswith('#'): yield ln.split('|')
def main():
    C, err = [], []
    for ni, (f, nid, nm, fam, desc) in enumerate(NATIONS):
        for r in rows(f'{ROOT}/data/cities/{f}.txt'):
            if len(r) != 10: err.append(f'{f}: 字段数 {len(r)}：{r[0]}'); continue
            i, name, y, who, kind, way, place, up, rep, txt = [x.strip() for x in r]
            if kind not in KIND or way not in WAY or place not in PLACE: err.append(f'{i}: 代号不对 {kind}{way}{place}')
            C.append(dict(id=i, n=name, y=int(y), who=who, k=kind, w=way, p=place, up=[x for x in up.split(',') if x], rep=[x for x in rep.split(',') if x], t=txt, c=ni))
    ix = {}
    for j, c in enumerate(C):
        if c['id'] in ix: err.append('重复 id ' + c['id'])
        ix[c['id']] = j
    for c in C:
        for u in c['up'] + c['rep']:
            if u not in ix: err.append(f"{c['id']} 引用不存在的 {u}")
            elif C[ix[u]]['y'] > c['y']: err.append(f"{c['id']}({c['y']}) 早于它依靠的 {u}({C[ix[u]]['y']})")
    if err: print('\n'.join(err)); sys.exit(1)
    # 影响分：建在它上面的记 1，隔一层 ½，再隔一层 ¼ ……，每项只按最短的一条路计一次
    kids = [[] for _ in C]
    for j, c in enumerate(C):
        for u in c['up']: kids[ix[u]].append(j)
    for j, c in enumerate(C):
        seen, front, s, w, reach = {j}, [j], 0.0, 1.0, 0
        while front:
            nx = []
            for a in front:
                for b in kids[a]:
                    if b not in seen: seen.add(b); nx.append(b); s += w; reach += 1
            front, w = nx, w / 2
        c['s'] = round(s, 2); c['d'] = len(kids[j]); c['r'] = reach
    emb = [dict(id=r[0], n=r[1], y=int(r[2]), e=int(r[3]), who=r[4], t=r[5]) for r in rows(f'{ROOT}/data/peitai.txt')]
    opn = [dict(id=r[0], n=r[1], y=int(r[2]), t=r[3]) for r in rows(f'{ROOT}/data/weijie.txt')]
    json.dump(dict(N=[dict(id=n[1], n=n[2], f=n[3], d=n[4]) for n in NATIONS], C=C, E=emb, O=opn, KIND=KIND, WAY=WAY, PLACE=PLACE),
              open(f'{ROOT}/build/cities.json', 'w'), ensure_ascii=False)
    with open(f'{ROOT}/data/cities.csv', 'w', newline='', encoding='utf-8-sig') as fh:
        w = csv.writer(fh); w.writerow('编号 名称 年份 谁 国 种类 来路 地方 建在 取代 直接后继 全部后继 影响分 说明'.split())
        for c in C:
            w.writerow([c['id'], c['n'], c['y'], c['who'], NATIONS[c['c']][2], KIND[c['k']], WAY[c['w']], PLACE[c['p']],
                        '；'.join(C[ix[u]]['n'] for u in c['up']), '；'.join(C[ix[u]]['n'] for u in c['rep']), c['d'], c['r'], c['s'], c['t']])
    L = [len(c['t']) for c in C]
    print(len(C), '项；承', sum(len(c['up']) for c in C), '；代', sum(len(c['rep']) for c in C), '；说明平均', sum(L)//len(L), '字')
    top = sorted(C, key=lambda c: -c['s'])[:14]; print([(c['n'], c['s'], c['r']) for c in top])
    from collections import Counter
    print(Counter(c['k'] for c in C), Counter(c['w'] for c in C if c['k'] in '材艺'), Counter(c['p'] for c in C))
    iso = [c['id'] for c in C if not c['up'] and not c['d']]; print('孤城', len(iso), iso)
if __name__ == '__main__': main()
