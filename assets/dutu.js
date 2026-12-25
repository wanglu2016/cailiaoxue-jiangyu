/* 读图：八件事，八张图 */
(function(){
const{$,$$,lerp,clamp}=G,D=window.DT,INK='#18212a',INK2='#4d5b67',INK3='#7d8b96',GR='#dde3e7';
const FO=(s,w)=>`${w||400} ${s}px Hei,"PingFang SC","Microsoft YaHei",sans-serif`;
const tx=(g,s,x,y,o)=>{o=o||{};g.font=FO(o.s||13,o.w);g.textAlign=o.a||'left';g.textBaseline='middle';if(o.h){g.lineJoin='round';g.lineWidth=3.4;g.strokeStyle='rgba(243,245,246,.94)';g.strokeText(s,x,y)}g.fillStyle=o.c||INK2;g.fillText(s,x,y)};
const pc=(a,b)=>Math.round(100*a/b);const W=['#d9772b','#7d98ad','#6c4a94'],WN=['碰巧撞上','一样样试','先想清楚再做'];
const last=D.way[5],first=D.way[2];
const F=[
{t:'撞上的越来越少，算出来的越来越多',h:320,
 p:`1935 年以前，材料和工艺里有三四成是碰巧撞上的：忘了关电源，瓶子放在窗边，煤气漏了一点。2010 年以后只剩${pc(last[2],last[1])}%，${pc(last[4],last[1])}% 是先有道理或计算，再去做成。机器学习来以前，这个转身已经走了大半。`,
 w:'算法：地图里 476 种材料和工艺，每一项标了来路。这是人工智能一项一项判断的，也只收了成名的，碰巧的故事又特别容易流传，所以看方向可以，别太信那个百分数。',
 k:WN.map((n,i)=>[W[i],n]),
 d(g,w,h){const l=w<520?84:104,r=w-44,n=D.way.length,bh=(h-20)/n;D.way.forEach((a,i)=>{const y=8+i*bh;tx(g,a[0],l-10,y+bh/2-5,{a:'right',c:INK,s:14});let x=l;[2,3,4].forEach((k,j)=>{const ww=a[k]/a[1]*(r-l);g.fillStyle=W[j];g.fillRect(x,y,Math.max(0,ww-1.5),bh-14);if(ww>34)tx(g,pc(a[k],a[1])+'%',x+ww/2,y+(bh-14)/2,{a:'center',c:'#fff',w:700,s:13.5});x+=ww});tx(g,a[1]+' 项',r+6,y+(bh-14)/2,{c:INK3,s:12})})}},
{t:'每四项里，有一项靠着 X 射线',h:470,
 p:`沿着“建在它上面”的线往回走，六百一十项里有 ${D.root.find(r=>r[3]==='xray')[2]} 项（28%）能走回 1895 年那间暗室：X 射线照出斑点，斑点变成公式，公式让人看清每一种晶体。半导体、低维、光，大半都在这条线上。而陶瓷、钢铁、复合几乎不靠它，它们走的是另一条更老的路：火。`,
 w:'算法：从“X 射线”出发，沿承接线能到达的所有条目，按国统计占比。承接线是人工智能连的，只连了最要紧的，漏掉的比画出来的多。',
 d(g,w,h){const a=D.xnat.map(r=>[r[0],r[1]/r[2],r[1]]).sort((x,y)=>y[1]-x[1]).slice(0,18),l=62,r=w-50,bh=(h-6)/a.length;a.forEach((q,i)=>{const y=2+i*bh;tx(g,q[0],l-9,y+bh/2,{a:'right',c:INK,s:13.5});g.fillStyle='#e3e8eb';g.fillRect(l,y+4,r-l,bh-8);g.fillStyle='#2a5fa8';g.fillRect(l,y+4,(r-l)*q[1],bh-8);tx(g,Math.round(q[1]*100)+'%',r+8,y+bh/2,{s:12.5})})}},
{t:'元素们大多见过面，只是交情很不均匀',h:300,
 p:`八十九种元素两两配对，${D.pair.tot.toLocaleString()} 对里有 ${D.pair.zero} 对从没同时出现在一种晶体里。去掉谁也不理的五种惰性气体，只剩 ${D.pair.zero2} 对，多半有一方是放射性的锕、镤、钷、镎、钚。另一头，${D.pair.half} 对就占了全部见面次数的一半，氧一个元素出现在四分之一的晶体里。没人去过的地方，更多在三种、四种、五种元素的组合里。`,
 w:'算法：MP-20 的 45,229 种晶体，晶胞都不超过二十个原子。真正没见过面的比这更少。',
 d(g,w,h){const L=['从没见过','1–3 次','4–10 次','11–30 次','31–100 次','101–300 次','更多'],a=D.pair.hist,m=Math.max(...a),l=6,r=w-6,b=h-30,bw=(r-l)/7,C=['#ffffff','#f1dc9a','#d9a02b','#a65a2a','#7a3f86','#2a5fa8','#18212a'];a.forEach((v,i)=>{const x=l+i*bw,hh=v/m*(b-30);g.fillStyle=C[i];g.fillRect(x+4,b-hh,bw-8,hh);if(!i){g.strokeStyle=INK2;g.setLineDash([4,3]);g.strokeRect(x+4.5,b-hh+.5,bw-9,hh-.5);g.setLineDash([])}tx(g,v.toLocaleString()+' 对',x+bw/2,b-hh-11,{a:'center',c:INK,s:w<520?11.5:13.5});tx(g,w<520?L[i].replace(' 次',''):L[i],x+bw/2,b+15,{a:'center',s:w<520?10.5:13})})}},
{t:`二百三十种排法，${D.sg.half} 种占了一半`,h:300,
 p:`数学允许的对称方式有二百三十种，原子却很挑：最常用的十种就占了 ${D.sg.top10}%，${D.sg.zero} 种在这份名单里一次都没用过。排第一的是铜、铝、食盐和许多合金共用的那种立方。能让每个原子都站得舒服、又省地方的办法，本来就不多。`,
 w:'算法：同一份 45,229 种晶体，按空间群计数后从多到少排。大晶胞没有收进来，有些少见的空间群因此吃亏。',
 d(g,w,h){const a=D.sg.c,n=230,l=44,r=w-8,t=14,b=h-28,m=a[0][1],bw=(r-l)/n;[2000,4000,6000].forEach(v=>{const y=b-v/m*(b-t);g.fillStyle=GR;g.fillRect(l,y,r-l,1);tx(g,v.toLocaleString(),l-6,y,{a:'right',c:INK3,s:12})});a.forEach((q,i)=>{g.fillStyle=i<D.sg.half?'#a65a2a':'#b9a48e';g.fillRect(l+i*bw,b-q[1]/m*(b-t),Math.max(1,bw-.6),q[1]/m*(b-t))});
  const x0=l+a.length*bw;g.fillStyle='rgba(42,95,168,.12)';g.fillRect(x0,b-46,r-x0,46);tx(g,`${D.sg.zero} 种没用过`,(x0+r)/2,b-58,{a:'center',c:'#2a5fa8',s:w<520?11.5:13});
  const nm=[['铜、食盐那一种',0],['铜氧化物等',1]];tx(g,'第 225 号，铜、铝、食盐',l+bw+8,t+8,{c:INK,s:13});tx(g,`前 ${D.sg.half} 种，占一半`,l+D.sg.half*bw+8,b-a[D.sg.half][1]/m*(b-t)-16,{c:'#a65a2a',s:13});tx(g,'按用得多少，从左排到右',(l+r)/2,b+15,{a:'center',c:INK3,s:12.5})}},
{t:'导电的就导热，差不多一条直线',h:400,
 p:`把 ${D.wfL[3]} 种金属按导电和导热点在图上，从铜到钛合金，横跨一百倍，仍然挤在一条斜线旁边。因为搬热和搬电的是同一批电子。1853 年维德曼和弗兰兹就看见了。不守规矩的是金刚石和氮化铝：一点电都不导，导热却赶得上铝，金刚石还比铜强五倍，靠的是晶格自己的振动。芯片散热最想要的就是这种怪脾气。`,
 w:'算法：取“性质”页的导热和电阻率。斜线是理论值，没有拟合。这些数不是照着定律编的，它们自己落到线上，也算是给那张表做了一次体检。',
 k:[['#2a5fa8','金属'],['#d9772b','绝缘体（导电太小，画在左边）']],
 d(g,w,h){const l=52,r=w-12,t=10,b=h-44,x0=5.4,x1=8,y0=0,y1=3.45,X=s=>l+(Math.log10(s)-x0)/(x1-x0)*(r-l)*.86+(r-l)*.14,Y=v=>b-(Math.log10(v)-y0)/(y1-y0)*(b-t);[1,10,100,1000].forEach(v=>{g.fillStyle=GR;g.fillRect(l,Y(v),r-l,1);tx(g,v.toLocaleString(),l-7,Y(v),{a:'right',c:INK3,s:12})});[6,7].forEach(e=>{g.fillStyle=GR;g.fillRect(X(10**e),t,1,b-t);tx(g,e===6?'一百万':'一千万',X(10**e),b+14,{a:'center',c:INK3,s:12})});
  g.fillStyle='rgba(217,119,43,.10)';g.fillRect(l,t,(r-l)*.12,b-t);tx(g,'导电，西门子/米',(l+r)/2,b+33,{a:'center',c:INK,s:13});g.save();g.translate(11,(t+b)/2);g.rotate(-Math.PI/2);tx(g,'导热，瓦/米·开',0,0,{a:'center',c:INK,s:13});g.restore();
  const LZ=2.44e-8*293;g.strokeStyle='#7a3f86';g.lineWidth=2;g.setLineDash([6,4]);g.beginPath();g.moveTo(X(10**5.45),Y(LZ*10**5.45));g.lineTo(X(10**7.9),Y(LZ*10**7.9));g.stroke();g.setLineDash([]);
  const box=[],P=D.wf.filter(q=>q[1]==='金属').map(q=>[X(1/q[3]),Y(q[2]),q[0],'#2a5fa8']).filter(p=>p[0]>l+(r-l)*.13),Q=D.wfx.filter(q=>q[2]>=1).map(q=>[l+(r-l)*.06,Y(q[2]),q[0],'#d9772b']);const A=P.concat(Q);A.forEach(p=>{g.beginPath();g.arc(p[0],p[1],4.2,0,7);g.fillStyle=p[3];g.fill();g.strokeStyle='#fff';g.lineWidth=1.3;g.stroke();box.push([p[0]-3,p[1]-3,p[0]+3,p[1]+3])});
  const pri=['金刚石','氮化铝','铜','银','金','纯铝','钨','低碳钢','304 不锈钢','Ti-6Al-4V','铅','黄铜','铂','因康镍 718','青铜','锡','氧化铝','钠钙玻璃','镍','立方氮化硼'];A.sort((a,c)=>(pri.indexOf(a[2])+99)%99-(pri.indexOf(c[2])+99)%99);const S=w<520?11:12.5;A.forEach(p=>{if(pri.indexOf(p[2])<0&&w<700)return;g.font=FO(S);const tw=g.measureText(p[2]).width;for(const[a,c]of[[8,0],[-8-tw,0],[-tw/2,-12],[-tw/2,13]]){const x=p[0]+a,y=p[1]+c;if(x<l||x+tw>r||y<t+6||y>b-6)continue;if(box.some(q=>x<q[2]&&x+tw>q[0]&&y-7<q[3]&&y+7>q[1]))continue;box.push([x-1,y-7,x+tw+1,y+7]);tx(g,p[2],x,y,{c:INK,s:S,h:1});break}})}},
{t:'芯片两年翻一番，别的慢得多',h:420,
 p:`把“极限”那一页的第一项和最好一项连起来，算平均几年翻一番。晶体管正好两年，光纤四年多，磁铁十三年，电池三十七年，桥五十六年。我们习惯了芯片的速度，就容易对电池和钢索不耐烦。芯片才是那个例外：它靠把东西做小，而小是可以一直做下去的；绳子和电池靠的是原子本身，原子不会变。`,
 w:'算法：log₂（最好 ÷ 最早）除年数。起点选在哪一年，会影响结果；磁铁 2006 年以后没有再动过。光效从爱迪生的灯泡算起，桥从第一座铁链悬索桥算起。',
 d(g,w,h){const a=D.dbl,l=w<520?112:168,r=w-60,bh=(h-4)/a.length,m=Math.max(...a.map(q=>q[1]));a.forEach((q,i)=>{const y=2+i*bh,ww=q[1]/m*(r-l);tx(g,w<520?q[0].replace('一颗芯片上的','').replace('人造材料的','').replace('吊得起自己的','').replace('太阳能电池','太阳能').replace('超导临界','超导'):q[0],l-10,y+bh/2,{a:'right',c:INK,s:13.5});g.fillStyle=i?'#7d98ad':'#d9772b';g.fillRect(l,y+6,ww,bh-12);tx(g,q[1]<10?q[1]+' 年':Math.round(q[1])+' 年',l+ww+7,y+bh/2,{c:INK,s:13.5,w:i?400:700})})}},
{t:'一种材料的热闹，大约二十年',h:470,
 p:`石墨烯 2004 年从胶带上揭下来，2013 年论文最多，一年六千多篇，现在只剩一半。碳纳米管、介孔材料、金属玻璃都走过同样的坡。热闹过去不等于失败：人散了，剩下的才开始进工厂。眼下还在爬坡的是二维材料、共价有机框架、超级电容器，以及爬得最陡的一个：用机器学习找材料。`,
 w:`算法：每个主题每年发表的论文数，1990 到 2025 年，各自按自己的最高年画满格。来自作者另一个项目“人类知识疆域图”对 OpenAlex 全库的逐条普查。主题由 OpenAlex 自动归类，换一种归法，高峰会差几年。`,
 d(g,w,h){const a=D.tp,c=w<520?2:4,rw=Math.ceil(a.length/c),cw=w/c,ch=h/rw;a.forEach((q,i)=>{const x=(i%c)*cw+4,y=Math.floor(i/c)*ch+4,W0=cw-20,H0=ch-62,m=Math.max(...q[1]),k=q[1].indexOf(m),n=q[1].length,X=j=>x+j/(n-1)*W0,Y=v=>y+40+H0-v/m*H0;tx(g,q[0],x,y+8,{c:INK,s:14.5,w:700});const up=k>=n-2;tx(g,up?`2025 年 ${q[1][n-1].toLocaleString()} 篇，还在涨`:`${1990+k} 年最多，如今剩 ${Math.round(100*q[1][n-1]/m)}%`,x,y+26,{c:up?'#b4561a':INK3,s:12});g.beginPath();g.moveTo(x,y+40+H0);q[1].forEach((v,j)=>g.lineTo(X(j),Y(v)));g.lineTo(x+W0,y+40+H0);g.closePath();g.fillStyle=up?'rgba(217,119,43,.20)':'rgba(125,152,173,.25)';g.fill();g.beginPath();q[1].forEach((v,j)=>g[j?'lineTo':'moveTo'](X(j),Y(v)));g.strokeStyle=up?'#d9772b':'#56718a';g.lineWidth=2;g.stroke();g.beginPath();g.arc(X(k),Y(m),3.4,0,7);g.fillStyle=g.strokeStyle;g.fill();if(i>=a.length-c){tx(g,'1990',x,y+H0+51,{c:INK3,s:11.5});tx(g,'2025',x+W0,y+H0+51,{c:INK3,s:11.5,a:'right'})}})}},
{t:'材料学提到人工智能，还不到平均数',h:330,
 p:`新闻里人工智能天天在找新材料，论文里却没有那么热：2025 年，材料学每百篇摘要有 ${D.ai.mat[15].toFixed(1)} 篇提到它，全部学科平均是 ${D.ai.all[15].toFixed(1)} 篇，三十个大学科里排第 ${D.ai.rank}。不过材料学起步低，三年里翻了一倍多。最常提的是超材料、材料热性能这类本来就靠计算的，最少提的是铁氧体、生物浸出、晶体结构。算得出，还得烧得出来，炉子不会自己变快。`,
 w:'算法：摘要里出现人工智能相关字眼的论文，占有摘要的论文的比例。提到不等于用了，用了也不一定写。这里的“材料学”按 OpenAlex 的分法，半导体、电池、冶炼有一部分归在别的学科。',
 k:[['#d9772b','材料学'],['#7d8b96','全部学科']],
 d(g,w,h){const l=40,r=w-70,t=12,b=h-28,n=16,X=i=>l+i/(n-1)*(r-l),Y=v=>b-v/10*(b-t);[0,2,4,6,8,10].forEach(v=>{g.fillStyle=GR;g.fillRect(l,Y(v),r-l,1);tx(g,v+'%',l-7,Y(v),{a:'right',c:INK3,s:12})});[2010,2015,2020,2025].forEach(y=>tx(g,y,X(y-2010),b+15,{a:'center',c:INK3,s:12}));for(const[k,c]of[['all','#7d8b96'],['mat','#d9772b']]){g.beginPath();D.ai[k].forEach((v,i)=>g[i?'lineTo':'moveTo'](X(i),Y(v)));g.strokeStyle=c;g.lineWidth=k==='mat'?3.4:2.4;g.stroke();const v=D.ai[k][15];g.beginPath();g.arc(X(15),Y(v),4.5,0,7);g.fillStyle=c;g.fill();tx(g,v.toFixed(1)+'%',X(15)+10,Y(v),{c:INK,s:14,w:700})}}},
];
$('#fs').innerHTML=F.map((f,i)=>`<section class="f"><div><h2>${f.t}</h2><p>${f.p}</p><p class="how">${f.w}</p></div><div>${f.k?`<div class="k">${f.k.map(k=>`<span><i style="background:${k[0]}"></i>${k[1]}</span>`).join('')}</div>`:''}<canvas style="height:${f.h}px" role="img" aria-label="${f.t}"></canvas></div></section>`).join('');
const cs=$$('#fs canvas'),go=i=>{const{g,w,h}=G.canvas(cs[i]);if(!w)return;g.clearRect(0,0,w,h);F[i].d(g,w,h)};
cs.forEach((c,i)=>new ResizeObserver(()=>go(i)).observe(c));if(document.fonts)Promise.all([document.fonts.ready,document.fonts.load('400 14px Hei','铜'),document.fonts.load('700 14px Hei','铜')]).then(()=>cs.forEach((c,i)=>go(i)));
})();
