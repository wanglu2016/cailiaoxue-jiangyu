#!/usr/bin/env python3
"""按页面和数据里实际用到的字裁剪字体。用法：python3 tools/fonts.py <WDXL.ttf> <NotoSansSC 所在目录>"""
import glob, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); you, noto = sys.argv[1:3]
txt = ''.join(open(f, encoding='utf8').read() for f in glob.glob(f'{ROOT}/*.html')+glob.glob(f'{ROOT}/assets/*.js')+glob.glob(f'{ROOT}/assets/*.css'))
ch = {c for c in txt if ord(c) > 31} | set(map(chr, range(32, 127))) | set('，。、；：？！“”‘’（）《》〈〉—…·％℃＋－×÷≈≤≥→←↑↓₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹αβγδεζηθκλμνξπρστφχψωΔΣΩ')
os.makedirs(f'{ROOT}/build', exist_ok=True); open(f'{ROOT}/build/zi.txt', 'w', encoding='utf8').write(''.join(sorted(ch)))
print(len(ch), '字')
for src, dst in ((you, 'you'), (f'{noto}/NotoSansSC-Regular.otf', 'hei4'), (f'{noto}/NotoSansSC-Medium.otf', 'hei5'), (f'{noto}/NotoSansSC-Bold.otf', 'hei7')):
    o = f'{ROOT}/assets/fonts/{dst}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', src, f'--text-file={ROOT}/build/zi.txt', '--flavor=woff2', '--layout-features=*', f'--output-file={o}'], check=True)
    print(dst, os.path.getsize(o)//1024, 'KB')
face = lambda n, f, w: f"@font-face{{font-family:{n};src:url({f}.woff2) format('woff2');font-weight:{w};font-display:swap}}\n"
open(f'{ROOT}/assets/fonts/fonts.css', 'w').write(face('"Hua You"', 'you', 400)+face('Hei', 'hei4', 400)+face('Hei', 'hei5', 500)+face('Hei', 'hei7', 700))
