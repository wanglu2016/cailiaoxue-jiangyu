# 材料学疆域图

把材料学画成一块正在凝固的金属。学科是晶粒，材料是晶核：六百一十项，从三百三十万年前的石器到 2026 年，一颗颗从发亮的熔体里长出来，碰到邻居就停，留下一道晶界。

**在线看：<https://wanglu2016.github.io/cailiaoxue-jiangyu/>**　　[从数据里算出来的八件事](https://wanglu2016.github.io/cailiaoxue-jiangyu/dutu.html)

![疆域：二十七国，六百一十颗晶核](assets/preview.jpg)

## 六个页面

地图之后的四页，对应材料学的四要素：结构、工艺、性质、效能。最后一页读图。

| 页面 | 看什么 |
|---|---|
| [疆域](https://wanglu2016.github.io/cailiaoxue-jiangyu/) | 二十七国、610 项、722 条承接。按播放，看熔体冷却、晶核长大。每一国的底纹是那类材料在显微镜下的样子：钢铁是珠光体，耐热是高温合金的小方块，塑料是偏光下的球晶，磁是磁畴，半导体是版图。一直放大，组织淡去，露出原子。外圈还没凝固的是 14 个未解的问题；碎角的小片是 11 颗晶胚，像 LK-99 那样宣布过、又化回去的发现。十二条路线可以一站站走。 |
| [结构](https://wanglu2016.github.io/cailiaoxue-jiangyu/jiegou.html) | 45,229 种真实晶体。八十九种元素两两配对，谁和谁常见面，谁从没见过；七十八种晶体可以转着看；二百三十种空间群各用了多少次。 |
| [工艺](https://wanglu2016.github.io/cailiaoxue-jiangyu/gongyi.html) | 九张相图。拖动成分和温度，目镜里按杠杆定律现算出组织。《考工记》的六齐标在铜锡相图上；钢可以就地淬火。 |
| [性质](https://wanglu2016.github.io/cailiaoxue-jiangyu/xingzhi.html) | 一百四十一种材料，十种性质任选两种当经纬，材料自己聚成大陆。选一件要做的东西（自行车架、弹簧、保温墙），看最后剩下谁。 |
| [极限](https://wanglu2016.github.io/cailiaoxue-jiangyu/jixian.html) | 十五项纪录，从超导温度到桥的跨度，一级级台阶怎样推高。 |
| [读图](https://wanglu2016.github.io/cailiaoxue-jiangyu/dutu.html) | 从上面的数据里算出来的八件事，每件都写明算法和靠不住的地方。 |

![放大看：每一国有自己的显微组织](assets/preview-zoom.jpg)

![1931 年：大半还是熔体](assets/preview-1931.jpg)

![工艺：0.45% 碳的钢，慢慢冷到 600 度](assets/preview-gongyi.jpg)

![结构：谁和谁见过面](assets/preview-jiegou.jpg)

![性质：做自行车架该用什么](assets/preview-xingzhi.jpg)

![极限](assets/preview-jixian.jpg)

## 图上读出的几件事

- 1935 年以前，材料和工艺里有三四成是碰巧撞上的；2010 年以后只剩 11%，64% 是先有道理或计算，再去做成。
- 3,916 对元素里，去掉惰性气体，只有 146 对在这四万多种晶体里从没同时出现过，多半有一方是放射性的。
- 数学允许 230 种对称，12 种就占了一半晶体，53 种一次都没用过。
- 晶体管两年翻一番，磁铁要十三年，电池三十七年，桥五十六年。
- 2025 年材料学每百篇摘要有 5.9 篇提到人工智能，低于全部学科的 8.9 篇。

## 下载

[离线版](https://github.com/wanglu2016/cailiaoxue-jiangyu/raw/main/download/cailiaoxue-jiangyu-site.zip)，解压后双击 `index.html`，不用联网。

地图和目镜需要支持 WebGL2 的浏览器（近几年的都行）。不支持时地图会退成平涂的颜色，其余照常。

## 请当心

- **610 项由人工智能（Claude）选定、写说明、连线、标来路**，只抽查了一部分，没有请专家逐条核对，会有错，也一定有偏心。古代的年份是约数；“谁做的”常常只写了最有名的一两位。发现错了请[告诉我](https://github.com/wanglu2016/cailiaoxue-jiangyu/issues)。
- **性质页的数**是常见牌号的典型值，同样由 Claude 凭通行手册的知识整理。十四种纯金属与 pymatgen 收录的元素数据核对过，四十八种金属的导热和导电也大体符合维德曼–弗兰兹定律；其余没有逐条查证。选材料做正经东西，请查供应商的数据。
- **相图**除铜–锡外都是算出来的，与手册对得上（铁–碳共析 727 ℃、0.76%，铅–锡共晶 183 ℃）。铜–锡按手册上的不变反应描出。目镜里各部分的份额是算的，形状是示意。
- **结构页**只收晶胞不超过二十个原子的无机晶体，沸石、大晶胞的磁铁和一切有机物不在里面。
- 地图上的显微底纹和放大后的原子排列都是程序画的示意，不是照片。

## 数据来源与许可

| 内容 | 来源 | 许可 |
|---|---|---|
| 45,229 种晶体 | MP-20，[Xie 等整理](https://github.com/txie-93/cdvae)，出自 [Materials Project](https://materialsproject.org) | CC BY 4.0 / MIT |
| 相图计算 | [pycalphad](https://pycalphad.org)（MIT）；数据库随它附带：COST 507、Broshe 等的铁–碳、NIMS 的铅–锡、Dupin 等 2001 的铝–镍 | 见各文件开头 |
| 铁–铬相图 | 含有 [MatCalc 开放钢铁数据库 mc_fe](https://www.matcalc.at) 的信息 | ODbL 1.0 |
| 论文数与人工智能提及 | [人类知识疆域图](https://github.com/wanglu2016/zhishi-jiangyu)对 [OpenAlex](https://openalex.org) 全库的普查，2026 年 10 月 14 日版 | CC0 |
| 元素颜色与半径、金属核对 | [pymatgen](https://pymatgen.org) | MIT |
| 2024 年以后的纪录 | 新闻稿与论文，出处写在“极限”页底 |  |
| 标题字 | [滑油字 WDXL](https://github.com/NightFurySL2001/WD-XL-font)，按用字裁剪 | SIL OFL 1.1 |
| 正文字 | [思源黑体](https://github.com/notofonts/noto-cjk)，按用字裁剪 | SIL OFL 1.1 |

本项目的文字与数据整理 CC BY 4.0，代码 MIT。

## 目录

```
index.html jiegou.html gongyi.html xingzhi.html jixian.html dutu.html
assets/            脚本、数据、字体、截图
  jinxiang.js      地图的着色器：二十七种显微组织、熔体、凝固前沿
  mujing.js        工艺页的目镜
data/cities/       610 项的底本，一国一个文件，纯文本，改起来方便
data/*.txt         晶胚、未解问题、时代、路线、性质、纪录的底本
data/*.csv         同样的内容，表格软件能打开
tools/             从底本到网页的全部脚本，见 tools/README.md
download/          离线版
```

本地运行：双击 `index.html`，或 `python3 -m http.server` 后打开 <http://localhost:8000>。

## 同一系列

[人类知识](https://github.com/wanglu2016/zhishi-jiangyu)、[数学](https://github.com/wanglu2016/shuxue-jiangyu)、[医学](https://github.com/wanglu2016/yixue-jiangyu)、[经济学](https://github.com/wanglu2016/jingjixue-jiangyu)、[心理学](https://github.com/wanglu2016/xinlixue-jiangyu)、[社会学](https://github.com/wanglu2016/shehuixue-jiangyu)、[哲学](https://github.com/wanglu2016/zhexue-jiangyu)、[历史学](https://github.com/wanglu2016/lishixue-jiangyu)、[文学](https://github.com/wanglu2016/wenxue-jiangyu)、[佛教](https://github.com/wanglu2016/fojiao-jiangyu)
