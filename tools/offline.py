#!/usr/bin/env python3
"""打离线包 download/cailiaoxue-jiangyu-site.zip"""
import glob, os, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(f'{ROOT}/download', exist_ok=True)
T = '材料学疆域图 离线版\r\n\r\n解压整个文件夹，双击 index.html 就能看，不用联网。\r\n请用近几年的 Chrome、Edge、Safari 或 Firefox。\r\n\r\n在线版：https://wanglu2016.github.io/cailiaoxue-jiangyu/\r\n源码：https://github.com/wanglu2016/cailiaoxue-jiangyu\r\n'
o = f'{ROOT}/download/cailiaoxue-jiangyu-site.zip'
with zipfile.ZipFile(o, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted(glob.glob(f'{ROOT}/*.html') + [f'{ROOT}/README.md', f'{ROOT}/LICENSE'] + [p for p in glob.glob(f'{ROOT}/assets/**', recursive=True) if os.path.isfile(p)]):
        z.write(f, 'cailiaoxue-jiangyu/' + os.path.relpath(f, ROOT))
    z.writestr('cailiaoxue-jiangyu/使用说明.txt', '\ufeff' + T)
print(o, os.path.getsize(o)//1024, 'KB')
