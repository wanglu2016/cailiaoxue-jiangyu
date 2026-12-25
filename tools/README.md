# 从底本到网页

需要 Python 3 和：`pip install pymatgen pycalphad numpy fonttools brotli`

改了 `data/` 里的文字以后，按顺序跑：

```
python3 tools/parse.py                 # 检查引用和年份，算影响分，写 data/cities.csv
python3 tools/layout.py                # 排版（约一分钟；没有增减条目就不用跑）
python3 tools/pack.py jiangyu xingzhi jixian
python3 tools/fonts.py WDXLLubrifontSC-Regular.ttf NotoSansSC所在目录
python3 tools/offline.py               # 重新打离线包
```

底本的格式写在 `data/cities/01-youse.txt` 第一行：`id|名|年|谁|种|来路|地|承|取代|说明`。

另外几个只在数据源更新时才要跑：

| 脚本 | 做什么 | 要先准备 |
|---|---|---|
| `jiegou.py`、`jingti.py` | 元素配对、空间群、七十八种晶体 | [cdvae](https://github.com/txie-93/cdvae) 仓库里的 `data/mp_20` |
| `xiangtu.py` | 算相图（约七分钟） | [pycalphad](https://github.com/pycalphad/pycalphad) 源码，用其中附带的 .tdb |
| `dutu.py` | 读图页的数 | [zhishi-jiangyu](https://github.com/wanglu2016/zhishi-jiangyu) 仓库 |

中间结果放在 `build/`，不进仓库。第一次从头来：parse → layout → jiegou → jingti → xiangtu → pack → dutu → fonts → offline。
