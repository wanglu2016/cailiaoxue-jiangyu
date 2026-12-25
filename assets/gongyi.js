/* 工艺：相图、杠杆定律、从熔体到室温的组织 */
(function(){
const{$,$$,clamp,lerp,hash}=G;
const L='#f08a24';
const SY={
 cusn:{n:'青铜',s:'铜–锡',a:'铜',b:'锡',ph:{FCC_A1:['α 铜','#efc27a'],LIQUID:['熔体',L],BETA:['β','#d99b62'],GAMMA:['γ','#c98d8d'],DELTA:['δ','#c9d3d8'],EPS:['ε','#aebfc9']},x:14.3,
  al:[['钟鼎之齐',14.3],['斧斤',16.7],['戈戟',20],['大刃',25],['削、箭镞',28.6],['铜镜',33.3]],
  t:'六齐，画在相图上',p:'《考工记》给六类器物各开了一个配方。标在相图上，就看得出工匠摸到的门道：锡过了一成多，冷下来就开始出现又白又硬又脆的 δ。钟和鼎刚好停在它出现的地方；斧和戈让它多一点，换硬度；镜子要的是白和亮，脆也不怕。古文里的“金”是指铜还是指合金，学者有不同读法，这里按“金”指铜来算。'},
 fec:{n:'钢铁',s:'铁–碳',a:'铁',b:'碳',ph:{BCC_A2:['α 铁素体','#efe9dc'],FCC_A1:['γ 奥氏体','#a9c8dd'],CEMENTITE_D011:['渗碳体','#f7f7f2'],LIQUID:['铁水',L]},x:.45,
  al:[['熟铁',.03],['车身',.12],['轴和螺栓',.45],['钢轨',.75],['锉刀',1.2],['铸铁锅',3.6],['共晶生铁',4.3]],
  t:'人类文明里最值钱的一张地图',p:'碳只差百分之一，铁就从能拉成丝，变成能锉铁，再变成一摔就碎。奥秘在 727 度那条横线：蓝色的奥氏体走到这里，必须分成一层软一层硬的珠光体。要是冷得太快，碳来不及走，就憋成马氏体，那就是淬火。先把圆点拖到蓝色区域里，再按“就地淬火”。'},
 cuzn:{n:'黄铜',s:'铜–锌',a:'铜',b:'锌',ph:{FCC_A1:['α 黄铜','#ecc870'],BCC_B2:['β 黄铜','#cf9a4a'],BCC_A2:['β 黄铜','#cf9a4a'],CUZN_GAMMA:['γ','#b9b7a8'],HCP_A3:['ε','#a5b7c2'],HCP_ZN:['锌','#c6d0d6'],LIQUID:['熔体',L]},x:30,
  al:[['镀金色饰品',10],['弹壳',30],['拉链',35],['水龙头',40]],
  t:'为什么子弹壳都是七三开',p:'锌不到三成五，黄铜只有一种柔软的 α，能一口气拉成深深的壳子。再多一点，出现硬的 β，冷着就拉不动，热着却很好锻，所以水龙头用四成的。过了五成，变脆，没有人用。'},
 pbsn:{n:'焊锡',s:'铅–锡',a:'铅',b:'锡',ph:{FCC_A1:['铅','#8d99a3'],BCT_A5:['锡','#e3e8ea'],LIQUID:['熔体',L]},x:61.9,
  al:[['水管工的焊料',35],['保险丝',50],['电子焊锡',61.9]],
  t:'两样混在一起，反而更容易化',p:'铅要 327 度，锡要 232 度，配到六成二的锡，183 度就一起化，一起凝，中间没有半稀不稠的时候。焊电路板就要这样。水管工偏要那段半稀不稠，好用布把焊口抹圆。铅有毒，如今电子厂多改用锡银铜。'},
 alsi:{n:'铸铝',s:'铝–硅',a:'铝',b:'硅',ph:{FCC_A1:['铝','#dfe6ea'],DIAMOND_A4:['硅','#56636e'],LIQUID:['熔体',L]},x:7,
  al:[['一体压铸车身',7],['发动机缸体',12.5],['耐磨活塞',18]],
  t:'深灰的硅片，是韧还是脆的分界',p:'铝几乎不收硅，多出来的硅就自己长成硬而脆的片。一成二是共晶，流动最好，薄壁也灌得满。加极少的钠或锶，粗片会变成细丝，忽然就韧了，这是 1921 年一次碰巧。'},
 alcu:{n:'硬铝',s:'铝–铜',a:'铝',b:'铜',ph:{FCC_A1:['铝','#e2e8eb'],ALCU_THETA:['θ 相','#c98a55'],ALCU_ETA:['η 相','#a96a45'],LIQUID:['熔体',L]},x:4.4,
  al:[['飞机蒙皮',4.4],['共晶',33]],
  t:'让它先溶进去，再慢慢后悔',p:'548 度时，铝能溶下五分多的铜；冷到室温，连千分之一都溶不下。淬火把铜困在里面，它不甘心，几天之内在每个角落聚成几个原子厚的小片，把位错全卡住。目镜里看不见这些小片，要用电子显微镜。1906 年那个周末，就是这样过去的。'},
 cuni:{n:'白铜',s:'铜–镍',a:'铜',b:'镍',ph:{FCC_A1:['铜镍固溶体','#d9cdbd'],LIQUID:['熔体',L]},x:25,
  al:[['硬币',25],['海水管',30],['康铜电阻丝',45],['蒙乃尔',67]],
  t:'最和气的一对',p:'大小差不多，脾气差不多，随便怎么配都溶成一种晶体。两条弯线夹着一片窄窄的叶子，叫“匀晶”。只要掺进两成多的镍，铜的红色就没有了。'},
 alni:{n:'高温合金',s:'镍–铝',a:'镍',b:'铝',ph:{FCC_L12:['γ 镍','#d8c7dd'],GP:['γ′ 镍三铝','#8c5a8f'],BCC_B2:['β 镍铝','#7f9db5'],AL3NI5:['Ni₅Al₃','#9aa7a0'],LIQUID:['熔体',L]},x:8,
  al:[['涡轮叶片的底子',8],['镍三铝',13.3],['抗氧化涂层',25]],
  t:'小方块从哪里来',p:'八分铝，在高温里只有一种晶体；冷下来，γ′ 就在里面一粒粒析出，和周围的原子对得上缝，所以赶不走，也滑不过去。真正的叶片还要加七八种元素，叶片里 γ′ 能占到六七成。'},
 fecr:{n:'不锈钢',s:'铁–铬',a:'铁',b:'铬',ph:{BCC_A2:['铁素体','#dfe3e6'],FCC_A1:['奥氏体','#a9c8dd'],SIGMA:['σ 相','#b06a5a'],LIQUID:['熔体',L]},x:17,
  al:[['刀剪',13],['洗衣机内胆',17],['炉管',27]],
  t:'一成二，是锈与不锈的界',p:'铬过了百分之十二上下，表面的膜就能自己补上。左边那片豆子一样的蓝色叫“奥氏体圈”，铬把它越挤越小。中间的 σ 是又硬又脆的祸害，好在它长得极慢，几百小时才冒头，所以平常做锅不必怕它。'},
};
const XT=window.XT;
for(const k in XT){const o=XT[k];o.k=k;o.nT=o.rows.length;o.T1=o.T0+(o.nT-1)*o.dT;
  /* 镍–铝：同一个名字的两种晶体，靠成分分开 */
  o.R=o.rows.map(r=>{const s=[];let x0=0;for(let i=0;i<r.length;i+=2){let p=String(r[i+1]).split('+').map(q=>o.ph[+q]);if(k==='alni'&&p.length===2&&p[0]==='FCC_L12'&&p[1]==='FCC_L12')p=['FCC_L12','GP'];s.push({x0,x1:r[i],p});x0=r[i]}
    if(k==='alni'){let ord=false;s.forEach((q,i)=>{if(q.p[1]==='GP'&&q.p[0]==='FCC_L12'){ord=true;return}if(ord||q.x0>10.4||(q.p.length===1&&q.p[0]==='FCC_L12'&&s.filter(z=>z.p.length===1&&z.p[0]==='FCC_L12').length===1&&q.x0>9))q.p=q.p.map(z=>z==='FCC_L12'?'GP':z)})}
    return s})}
let S={k:'cusn',x:14.3,T:1050,mart:null},O,Y,anim=0;
const row=T=>O.R[clamp(Math.round((T-O.T0)/O.dT),0,O.nT-1)];
function lever(T,x){const s=row(T).find(q=>x<=q.x1)||row(T).at(-1);if(s.p.length===1)return[[s.p[0],1,x]];const f=clamp((s.x1-x)/Math.max(1e-6,s.x1-s.x0),0,1);return[[s.p[0],f,s.x0],[s.p[1],1-f,s.x1]].filter(a=>a[1]>.0005)}
const has=(a,p)=>a.some(q=>q[0]===p),fr=(a,p)=>(a.find(q=>q[0]===p)||[0,0])[1];
/* 沿着降温的路走一遍，记住先长出来什么、剩下的变成什么 */
function path(x,T){let t=O.T1,a=lever(t,x);const s={liq:has(a,'LIQUID')?1:0,prim:null,fp:0,eut:null,sub:null,fs:0,pearl:null};if(!s.liq){s.prim=a[0][0];s.fp=1}
  while(t-O.dT>=T-.01){t-=O.dT;const b=lever(t,x),l0=fr(a,'LIQUID'),l1=fr(b,'LIQUID');const sol=b.filter(q=>q[0]!=='LIQUID'),so0=a.filter(q=>q[0]!=='LIQUID');
    if(l0>0){
      if(!l1){const nw=sol.filter(q=>!has(a,q[0]));const xl0=(a.find(q=>q[0]==='LIQUID')||[0,0,x])[2];if(l0>.02&&sol.length===2&&(xl0>sol[1][2]+.05||xl0<sol[0][2]-.05)){/* 包晶：剩下的熔体和先长的那一相合成新的一相 */const q=xl0>sol[1][2]?sol[1]:sol[0];s.eut={a:q[0],b:q[0],sh:.5,f:q[1],peri:q[0],T:t};s.fp=1-q[1];s.prim=sol.find(z=>z!==q)[0]}
        else if(l0>.025&&sol.length===2){const xl=xl0;const[u,v]=sol;const sh=clamp((v[2]-xl)/(v[2]-u[2]),.02,.98);s.eut={a:u[0],b:v[0],sh,f:l0,T:t};if(!s.prim){s.prim=u[0];s.fp=0}else s.fp=1-l0;if(so0.length&&!has(b,so0[0][0]))s.prim=sol[0][0]}
        else{if(!s.prim||(sol.length===1&&s.prim!==sol[0][0]))s.prim=sol[0][0];s.fp=1}s.liq=0}
      else{s.liq=l1;s.fp=1-l1;if(sol.length)s.prim=sol[0][0]}
    }else{
      const P=s.prim;
      if(s.eut&&s.eut.peri){const q=s.eut.peri;if(has(b,q)){s.eut.f=fr(b,q);s.fp=1-s.eut.f}else if(b.length===2&&has(a,q)){const xp=(a.find(z=>z[0]===q)||[0,0,x])[2],[u,v]=b;s.eut={a:u[0],b:v[0],sh:clamp((v[2]-xp)/(v[2]-u[2]),.02,.98),f:Math.max(.01,fr(a,q)),oid:1,T:t};s.fp=1-s.eut.f}else if(b.length===1){s.eut=null;s.fp=1;s.prim=b[0][0]}}
      else if(s.eut&&s.eut.oid&&b.length===2&&(!has(b,s.eut.a)||!has(b,s.eut.b))){s.eut.a=b[0][0];s.eut.b=b[1][0]}
      if(s.eut&&(s.eut.peri||s.eut.oid)){a=b;continue}
      if(s.pearl){if(b.length===2&&(!has(b,s.pearl.a)||!has(b,s.pearl.b))){s.pearl.a=b[0][0];s.pearl.b=b[1][0];if(!s.sub)s.pearl.sh=b[0][1]}}
      else if(b.length===1){if(b[0][0]!==P){s.prim=b[0][0];s.sub=null;s.fs=0}else{s.sub=null;s.fs=0}}
      else if(has(b,P)){const q=b.find(z=>z[0]!==P);const base=s.eut?(s.eut.s0==null?(s.eut.s0=q[1]):s.eut.s0):0;s.sub=q[0];s.fs=Math.max(0,q[1]-base)/Math.max(.01,s.fp)}
      else if(has(a,P)&&fr(a,P)>.02&&s.fp>.05){const xp=(a.find(q=>q[0]===P)||[0,0,x])[2];const[u,v]=b;s.pearl={from:P,a:u[0],b:v[0],sh:clamp((v[2]-xp)/(v[2]-u[2]),.02,.98),T:t};if(s.eut){if(s.eut.a===P)s.eut.aP=1;if(s.eut.b===P)s.eut.bP=1}if(!s.sub||!has(b,s.sub)){s.sub=null;s.fs=0}}
      else{s.prim=b[0][1]>b[1][1]?b[0][0]:b[1][0];s.sub=b.find(z=>z[0]!==s.prim)[0];s.fs=fr(b,s.sub)}
    }a=b}
  s.now=a;return s}
const nm=p=>Y.ph[p]?Y.ph[p][0]:p,co=p=>Y.ph[p]?Y.ph[p][1]:'#ccc';
const FACET=['DIAMOND_A4','CEMENTITE_D011','ALCU_THETA','GP','SIGMA','EPS','DELTA'];
let mj=null;
function parts(s){const o=[];const pr=s.fp;
  if(S.mart){return[['马氏体',1-S.mart.a,'#6d5a4c'],...(S.mart.a>.01?[[nm(S.mart.p),S.mart.a,co(S.mart.p)]]:[])]}
  if(s.prim&&pr>0){const fs=s.sub?s.fs*pr:0;const m=pr-fs;if(s.sub&&fs>.001)o.push([nm(s.sub),fs,co(s.sub)]);if(s.pearl)o.push([S.k==='fec'?'珠光体（铁素体和渗碳体一层隔一层）':`${nm(s.pearl.a)}和${nm(s.pearl.b)}的层片`,m,mid(co(s.pearl.a),'#5b4a3a',.45)]);else o.push([nm(s.prim)+(s.liq||s.eut?'，先长出来的':''),m,co(s.prim)])}
  if(s.eut)o.push([s.eut.peri?nm(s.eut.peri)+'，后长出来的':s.eut.oid?`${nm(s.eut.a)}和${nm(s.eut.b)}的共析体`:S.k==='fec'?'莱氏体（共晶）':`${nm(s.eut.a)}和${nm(s.eut.b)}一起凝的共晶`,s.eut.f,s.eut.oid?mid(mid(co(s.eut.a),co(s.eut.b),.6),'#5b4a3a',.3):mid(co(s.eut.a),co(s.eut.b),.5)]);if(s.liq)o.push([nm('LIQUID'),s.liq,L]);return o.filter(a=>a[1]>.002)}
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const mid=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(lerp(v,rgb(b)[i],t)).toString(16).padStart(2,'0')).join('');
function micro(){const s=S.st;const two=s.liq>0||!!s.eut;const shape=two?(FACET.includes(s.prim)?2:1):0;const p=s.pearl;
  const dk='#3a3129';const eA=s.eut?(s.eut.aP?mid(co(s.eut.a),'#5b4a3a',.5):co(s.eut.a)):'#cccccc',eB=s.eut?(s.eut.bP?mid(co(s.eut.b),'#5b4a3a',.5):co(s.eut.b)):'#888888';
  const lA=p?co(p.a):'#eeeeee',lB=p?(p.b==='CEMENTITE_D011'?'#54453a':co(p.b)):'#666666';
  const st={seed:3.7+Object.keys(SY).indexOf(S.k)*5.3,T:S.mart?25:S.T,shape,prim:two?s.fp:1,sub:s.sub?clamp(s.fs,0,1):0,liq:s.liq>0,sm:s.sub==='GP'?1:s.sub==='ALCU_THETA'||s.sub==='DIAMOND_A4'?2:0,eut:s.eut&&s.eut.sh,pearl:p&&p.sh,mart:!!S.mart,
    col:[co(s.prim||'LIQUID'),s.sub==='CEMENTITE_D011'?'#fbfbf6':co(s.sub||s.prim||'LIQUID'),eA,S.k==='fec'&&s.eut?'#f4f4ee':eB,lA,lB,L,dk]};
  if(S.mart){st.sm=0;st.pearl=0;st.shape=0;st.prim=1;st.sub=S.mart.a;st.col[1]=co(S.mart.p);st.liq=false}
  if(s.fp===0&&s.eut)st.shape=1;if(!s.prim){st.shape=1;st.prim=0;st.liq=true}
  if(mj)mj(st)}
/* 相图 */
const pd=$('#pd');let B={};
const lab={};
function regions(){if(lab[S.k])return lab[S.k];const nx=150,ny=110,g=[],id=[],names=[];for(let j=0;j<ny;j++){const T=lerp(O.T0,O.T1,(j+.5)/ny),r=row(T);for(let i=0;i<nx;i++){const x=(i+.5)/nx*O.xm,s=r.find(q=>x<=q.x1)||r.at(-1);g.push([...new Set(s.p.map(p=>Y.ph[p]?p==='BCC_A2'&&S.k==='cuzn'?'BCC_B2':p:p))].join('+'))}}
  const cp=new Int32Array(nx*ny).fill(-1),out=[];for(let a=0;a<g.length;a++)if(cp[a]<0){const q=[a],n=out.length;cp[a]=n;for(let h=0;h<q.length;h++){const c=q[h],x=c%nx,y=c/nx|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,YY=y+v,d=YY*nx+X;if(X>=0&&YY>=0&&X<nx&&YY<ny&&cp[d]<0&&g[d]===g[a]){cp[d]=n;q.push(d)}}}
    /* 找最宽敞的一点 */let best=null;for(const c of q){const x=c%nx,y=c/nx|0;let l=0,r=0,u=0,d=0;while(x-l-1>=0&&cp[y*nx+x-l-1]===n)l++;while(x+r+1<nx&&cp[y*nx+x+r+1]===n)r++;while(y-u-1>=0&&cp[(y-u-1)*nx+x]===n)u++;while(y+d+1<ny&&cp[(y+d+1)*nx+x]===n)d++;const w=Math.min(l,r)*1.0,h2=Math.min(u,d)*1.6,sc=Math.min(w,h2*2.2)+.12*Math.min(w,30);if(!best||sc>best[0])best=[sc,x,y,Math.min(l,r)*2/nx,Math.min(u,d)*2/ny]}out.push({p:g[a].split('+'),n:q.length/(nx*ny),x:(best[1]+.5)/nx*O.xm,T:lerp(O.T0,O.T1,(best[2]+.5)/ny),w:best[3],h:best[4]})}
  return lab[S.k]=out}
function draw(){const{g,w,h}=G.canvas(pd);if(!w)return;const l=52,r=w-14,t=16,b=h-46;B={l,r,t,b};const X=x=>l+x/O.xm*(r-l),YT=T=>b-(T-O.T0)/(O.T1-O.T0)*(b-t);g.clearRect(0,0,w,h);
  const fill=p=>p.length===1?(p[0]==='LIQUID'?'#f6a44a':co(p[0])):null;
  for(let k=0;k<O.nT-1;k++){const T=O.T0+k*O.dT,y1=YT(T),y0=YT(T+O.dT);for(const s of O.R[k]){if(s.p.length===1)g.fillStyle=fill(s.p);else{const A=s.p[0],Bp=s.p[1];g.fillStyle=mid(mid(fill([A]),fill([Bp]),.5),'#ffffff',.42)}g.fillRect(X(s.x0),y0-.4,X(s.x1)-X(s.x0)+.4,y1-y0+.9)}}
  /* 边界 */
  g.strokeStyle='#18212a';g.lineWidth=1.5;g.lineCap='round';g.beginPath();const key=r=>r.map(s=>s.p.join('+')).join('|');
  for(let k=0;k<O.nT-1;k++){const a=O.R[k],c=O.R[k+1],T=O.T0+k*O.dT;if(key(a)===key(c)){for(let i=0;i<a.length-1;i++){g.moveTo(X(a[i].x1),YT(T));g.lineTo(X(c[i].x1),YT(T+O.dT))}}
    else{const xs=[...new Set([...a,...c].flatMap(s=>[s.x0,s.x1]))].sort((p,q)=>p-q);const at=(r,x)=>(r.find(s=>x<=s.x1)||r.at(-1)).p.join('+');let run=null;for(let i=0;i<xs.length-1;i++){const m=(xs[i]+xs[i+1])/2,d=at(a,m)!==at(c,m);if(d){if(!run)run=[xs[i],xs[i+1]];else run[1]=xs[i+1]}if((!d||i===xs.length-2)&&run){if(run[1]-run[0]>O.xm*.03){g.moveTo(X(run[0]),YT(T+O.dT/2));g.lineTo(X(run[1]),YT(T+O.dT/2))}run=null}}
      for(let i=0;i<a.length-1;i++){const q=c.findIndex((s,j)=>j<c.length-1&&Math.abs(s.x1-a[i].x1)<O.xm*.03);if(q>=0){g.moveTo(X(a[i].x1),YT(T));g.lineTo(X(c[q].x1),YT(T+O.dT))}}}}
  g.stroke();g.strokeRect(l,t,r-l,b-t);
  /* 字 */
  g.textAlign='center';g.textBaseline='middle';for(const q of regions()){if(q.n<.004)continue;const s=q.p.map(p=>nm(p).split(' ')[0]).filter((v,i,a)=>a.indexOf(v)===i),full=q.p.length===1?nm(q.p[0]):s.join(' + ');const W=q.w*(r-l),H=q.h*(b-t);let f=q.p.length===1?16:13;let txt=null;for(const c of[full,s.join('+')]){g.font=`${q.p.length===1?700:400} ${f}px Hei,sans-serif`;if(g.measureText(c).width<W+6){txt=c;break}}if(!txt||H<11)continue;g.lineWidth=3.5;g.strokeStyle='rgba(255,255,255,.75)';g.lineJoin='round';g.strokeText(txt,X(q.x),YT(q.T));g.fillStyle='#18212a';g.fillText(txt,X(q.x),YT(q.T))}
  /* 轴 */
  g.fillStyle='#4d5b67';g.font='12.5px Hei,sans-serif';g.textAlign='right';const dT=[25,50,100,200,250,500].find(d=>(O.T1-O.T0)/d<9);for(let T=Math.ceil(O.T0/dT)*dT;T<=O.T1;T+=dT){g.fillText(T,l-7,YT(T));g.fillRect(l-4,YT(T)-.5,4,1)}g.textAlign='center';const dx=[.5,1,2,5,10,20].find(d=>O.xm/d<8.5);for(let x=0;x<=O.xm+.01;x+=dx){g.fillText(+x.toFixed(1),X(x),b+13);g.fillRect(X(x)-.5,b,1,4)}
  g.textAlign='left';g.fillText('℃',l+6,t+11);g.textAlign='center';g.fillText(`${Y.b}的质量百分数，左端是纯${Y.a}`,(l+r)/2,b+33);
  /* 杠杆 */
  const s=row(S.T).find(q=>S.x<=q.x1)||row(S.T).at(-1),px=X(S.x),py=YT(S.T);g.strokeStyle='rgba(24,33,42,.55)';g.setLineDash([4,4]);g.lineWidth=1;g.beginPath();g.moveTo(px,t);g.lineTo(px,b);g.stroke();g.setLineDash([]);
  if(s.p.length===2&&!S.mart){g.strokeStyle='#18212a';g.lineWidth=4;g.beginPath();g.moveTo(X(s.x0),py);g.lineTo(X(s.x1),py);g.stroke();for(const[x,p]of[[s.x0,s.p[0]],[s.x1,s.p[1]]]){g.beginPath();g.arc(X(x),py,5.5,0,7);g.fillStyle=co(p);g.fill();g.lineWidth=2;g.stroke()}}
  g.beginPath();g.arc(px,py,10,0,7);g.fillStyle='#ff7a1c';g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.5;g.strokeStyle='#18212a';g.beginPath();g.arc(px,py,11.5,0,7);g.stroke()}
/* 冷却曲线：每降一度放一份热，凝固时多放潜热 */
function curve(){const c=$('#cc'),{g,w,h}=G.canvas(c);if(!w)return;g.clearRect(0,0,w,h);const P=[];let tm=0,a=lever(O.T1,S.x),prev=fr(a,'LIQUID'),pp=a.map(q=>q[0]).join();for(let T=O.T1;T>=O.T0;T-=O.dT){a=lever(T,S.x);const l=fr(a,'LIQUID'),k=a.map(q=>q[0]).join();tm+=O.dT*(.75+.25*(O.T1-O.T0)/Math.max(60,T-O.T0+60)*.6)+Math.max(0,prev-l)*(O.T1-O.T0)*.42+(k!==pp&&!l&&!prev&&a.length>1?(O.T1-O.T0)*.05:0);P.push([tm,T]);prev=l;pp=k}
  const l=46,r=w-8,t=8,b=h-20,X=x=>l+x/tm*(r-l),YT=T=>b-(T-O.T0)/(O.T1-O.T0)*(b-t);const gr=g.createLinearGradient(0,t,0,b);[['#ffb13b',0],['#e0601a',.3],['#7a2410',.62],['#4d5b67',1]].forEach(([c,p])=>gr.addColorStop(p,c));g.strokeStyle=gr;g.lineWidth=3;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),YT(p[1])));g.stroke();
  const q=P.reduce((a,c)=>Math.abs(c[1]-S.T)<Math.abs(a[1]-S.T)?c:a);g.beginPath();g.arc(X(q[0]),YT(q[1]),6,0,7);g.fillStyle='#ff7a1c';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fillStyle='#7d8b96';g.font='12px Hei,sans-serif';g.textAlign='left';g.fillText('时间',l,h-4);g.textAlign='right';g.fillText('温度',l-8,t+10);g.textAlign='right';g.fillText('冷却曲线：放潜热的地方，温度会停一停',r,t+10)}
function hv(){/* 只由碳含量粗估的维氏硬度 */if(S.k!=='fec'||S.x>2)return'';const c=S.x;if(S.mart)return`硬度约 ${Math.round(Math.min(900,(127+949*Math.min(c,.8))*(1-S.mart.a)+S.mart.a*90)/10)*10} HV，像${c<.15?'厚钢板':c<.35?'齿轮':'锉刀'}`;if(S.T<700)return`硬度约 ${Math.round((90+190*Math.min(c,.8)+60*Math.max(0,c-.8))/10)*10} HV`;return''}
function read(){const s=S.st,ps=parts(s),a=s.now;const T=S.mart?25:Math.round(S.T);let h;
  if(S.mart)h='马氏体';else if(s.liq>=.999)h='全是'+nm('LIQUID');else if(s.liq>0)h='正在凝固';else h=ps.length===1?ps[0][0]:'';
  $('#read').innerHTML=`<h2>${T} ℃，${Y.b} ${S.x<1?S.x.toFixed(2):S.x.toFixed(1)}%</h2><p>${h||'已经全部凝固'}${hv()?'。'+hv():''}</p><div class="stack">${ps.map(p=>`<i style="width:${p[1]*100}%;background:${p[2]}"></i>`).join('')}</div><div class="keys">${ps.map(p=>`<span><i style="background:${p[2]}"></i>${p[0]} ${(p[1]*100).toFixed(p[1]<.1?1:0)}%</span>`).join('')}</div>`;
  const g=S.k==='fec'&&fr(a,'FCC_A1')>.05&&!s.liq&&!S.mart;$('#quench').hidden=S.k!=='fec';$('#quench').disabled=!g;$('#quench').style.opacity=g?1:.45;$('#quench').title=g?'':'先把圆点拖到有奥氏体的地方'}
function upd(){S.st=path(S.x,S.T);draw();micro();read();curve();$$('#chips button').forEach((b,i)=>b.setAttribute('aria-pressed',Math.abs(Y.al[i][1]-S.x)<.005*O.xm))}
function set(k,x,T){if(S.k!==k||!O){S.k=k;O=XT[k];Y=SY[k];$('#chips').innerHTML=Y.al.map(a=>`<button aria-pressed="false">${a[0]} ${a[1]}%</button>`).join('');$$('#chips button').forEach((b,i)=>b.onclick=()=>{stop();S.mart=null;S.x=Y.al[i][1];upd();save()});$('#story').innerHTML=`<h2>${Y.t}</h2><p>${Y.p}</p>`;$$('#pick button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k))}
  S.x=clamp(x==null?Y.x:x,0,O.xm);S.T=clamp(T==null?O.T0+(O.T1-O.T0)*.02:T,O.T0,O.T1);S.mart=null;upd()}
const save=()=>hash.set({s:S.k,x:+S.x.toFixed(2),t:Math.round(S.T)});
$('#pick').innerHTML=Object.entries(SY).map(([k,y])=>`<button role="tab" data-k="${k}"><b>${y.n}</b><span>${y.s}</span></button>`).join('');$$('#pick button').forEach(b=>b.onclick=()=>{stop();set(b.dataset.k);save()});
function stop(){cancelAnimationFrame(anim);anim=0;$('#cool').textContent='从熔体冷下来'}
$('#cool').onclick=()=>{if(anim){stop();return}S.mart=null;let Tl=O.T1;while(Tl>O.T0&&fr(lever(Tl,S.x),'LIQUID')>=.999)Tl-=O.dT;S.T=Math.min(O.T1,Tl+(O.T1-O.T0)*.05);$('#cool').textContent='停';let t0=performance.now();const sp=(S.T-O.T0)/9000;const f=n=>{const d=Math.min(50,n-t0);t0=n;const l=fr(lever(S.T,S.x),'LIQUID');S.T-=d*sp*(l>0&&l<.999?.55:1);if(S.T<=O.T0+1){S.T=O.T0+1;upd();stop();save();return}upd();anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)};
$('#quench').onclick=()=>{stop();const a=S.st.now;const g=fr(a,'FCC_A1');if(g<.05)return;const o=a.find(q=>q[0]!=='FCC_A1');S.mart={a:1-g,p:o?o[0]:'BCC_A2'};micro();read()};
let dn=false;const mv=e=>{const r=pd.getBoundingClientRect(),x=(e.clientX-r.left-B.l)/(B.r-B.l)*O.xm,T=O.T0+(B.b-(e.clientY-r.top))/(B.b-B.t)*(O.T1-O.T0);stop();S.mart=null;S.x=clamp(x,0,O.xm);S.T=clamp(T,O.T0,O.T1);upd()};
pd.addEventListener('pointerdown',e=>{dn=true;pd.setPointerCapture(e.pointerId);mv(e)});pd.addEventListener('pointermove',e=>dn&&mv(e));pd.addEventListener('pointerup',()=>{dn=false;save()});pd.addEventListener('pointercancel',()=>dn=false);
pd.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();stop();S.mart=null;S.x=clamp(S.x+d[0]*O.xm/200,0,O.xm);S.T=clamp(S.T+d[1]*(O.T1-O.T0)/150,O.T0,O.T1);upd();save()});
mj=Mujing($('#mg'));if(!mj)$('.lens').innerHTML='<p style="color:#fff;padding:36% 12% 0;text-align:center">这个浏览器不支持 WebGL2，看不到目镜里的画面。相图照常可用。</p>';
const h=hash.get();set(SY[h.s]?h.s:'cusn',h.x&&+h.x,h.t&&+h.t);
new ResizeObserver(()=>{draw();curve()}).observe(pd);if(document.fonts)document.fonts.ready.then(()=>{draw();curve()});
window.addEventListener('hashchange',()=>{const h=hash.get();if(SY[h.s])set(h.s,h.x&&+h.x,h.t&&+h.t)});
window.__gy={S,set,path,lever,get O(){return O},XT};
})();
