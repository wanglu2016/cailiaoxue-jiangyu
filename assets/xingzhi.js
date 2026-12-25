/* 性质：阿什比图。大陆由同族的点连成；选任务时画等值线，线那一边的才合格 */
(function(){
const{$,$$,clamp,lerp,hash,esc}=G;
const P=[['rho','密度','克/立方厘米'],['E','刚度（弹性模量）','吉帕'],['s','强度','兆帕'],['K','韧性（断裂韧度）','兆帕·米½'],['T','最高使用温度','℃'],['l','导热','瓦/米·开'],['a','热膨胀','百万分之一/开'],['r','电阻率','欧·米'],['c','价钱','元/公斤'],['g','每公斤排碳','公斤']];
const M=XZ.map((r,i)=>({i,n:r[0],f:r[1],y:r[2],v:r.slice(3)})),pi=k=>P.findIndex(p=>p[0]===k);
const F={'金属':'#6f93b8','陶瓷':'#d9a02b','玻璃':'#5fb0a6','土石':'#a39d8a','草木':'#a8783e','纤维':'#b04a6f','复合':'#4d5f6b','塑料':'#8f6bb0','弹性体':'#d0805c','泡沫':'#8fae5a'};
/* 任务：x、y、指数。值 = y^p / x^q，越大越好 */
const T=[
 ['随便看看',null,'选一件要做的东西，图上会画出一条线：线上的材料一样好，线的那一边更好。把线往外推，看最后剩下谁。'],
 ['自行车架',['rho','E',.5,1],'又轻又硬的管和梁，看刚度的平方根除以密度。木头在这里不输给钢，这就是早期飞机用云杉的原因。'],
 ['桌面和滑雪板',['rho','E',1/3,1],'又轻又硬的板，看刚度的立方根除以密度。厚一点比硬一点更管用，所以轻的占大便宜。'],
 ['吊索',['rho','s',1,1],'只管拉的杆和绳，看强度除以密度。纤维独占一片天。'],
 ['弓和船桨',['rho','s',2/3,1],'又轻又不能断的弯件，看强度的三分之二次方除以密度。竹子和碳纤维站在一起。'],
 ['弹簧',['E','s',2,1],'能存住多少弹力，看强度的平方除以刚度。钢、橡胶和筋是老对手。'],
 ['摔不碎的壳',['s','K',1,1],'先弯给你看，再断：看韧性除以强度。金属的本行，陶瓷和玻璃全军覆没。'],
 ['精密仪器的架子',['a','l',1,1],'一边热了也不走样，看导热除以热膨胀。金刚石、碳化硅、钨在前面，铝靠导热补了回来。'],
 ['炉子的保温墙',['l','T',1,.6],'要扛热，又要不传热。图上只有一条窄窄的岸：气凝胶、砖、氧化锆。'],
 ['便宜又结实',['c','s',1,1],'一块钱买多少强度。答案常常很无聊，也常常是对的：钢。'],
 ['少排碳的房梁',['g','E',.5,1],'同样硬的梁，谁排的碳少。木头、竹子、混凝土赢了铝和碳纤维。'],
];
const S={x:'rho',y:'E',t:0,yr:1,sel:null,off:new Set,k:null,hov:null};
const cv=$('#cv'),YS=[-3300000,-20000,-3000,1,1500,1800,1900,1950,2026],YT=[0,.05,.15,.25,.38,.52,.7,.84,1];const yv=t=>{for(let i=1;i<YT.length;i++)if(t<=YT[i])return lerp(YS[i-1],YS[i],(t-YT[i-1])/(YT[i]-YT[i-1]));return 2026};
let B={},pts=[];
const val=(m,k)=>m.v[pi(k)];const ok=m=>val(m,S.x)!=null&&val(m,S.y)!=null&&val(m,S.x)>0&&val(m,S.y)>0;
const live=m=>ok(m)&&m.y<=yv(S.yr)+.5&&!S.off.has(m.f);
function dom(k){const v=M.filter(ok).map(m=>Math.log10(val(m,k)));const a=Math.min(...v),b=Math.max(...v),p=(b-a)*.06+.05;return[a-p,b+p]}
const score=(m,t)=>{const[x,y,p,q]=t;return Math.pow(val(m,y),p)/Math.pow(val(m,x),q)};
function draw(){const{g,w,h}=G.canvas(cv);if(!w)return;const l=58,r=w-10,t=10,b=h-44,dx=dom(S.x),dy=dom(S.y);const X=v=>l+(Math.log10(v)-dx[0])/(dx[1]-dx[0])*(r-l),Y=v=>b-(Math.log10(v)-dy[0])/(dy[1]-dy[0])*(b-t);B={l,r,t,b,X,Y,dx,dy};g.clearRect(0,0,w,h);
  /* 海 */const sg=g.createLinearGradient(0,t,0,b);sg.addColorStop(0,'#e3ebf0');sg.addColorStop(1,'#d2dfe7');g.fillStyle=sg;g.fillRect(l,t,r-l,b-t);g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;const nx=dx[1]-dx[0],ny=dy[1]-dy[0];for(let i=Math.ceil(dx[0]);i<dx[1];i++){g.beginPath();g.moveTo(X(10**i),t);g.lineTo(X(10**i),b);g.stroke()}for(let i=Math.ceil(dy[0]);i<dy[1];i++){g.beginPath();g.moveTo(l,Y(10**i));g.lineTo(r,Y(10**i));g.stroke()}
  pts=M.filter(live).map(m=>({m,x:X(val(m,S.x)),y:Y(val(m,S.y))}));
  /* 大陆：同族的点，近的连成一片 */
  const R=w<600?15:21,maxd=w<600?95:150;for(const f in F){const q=pts.filter(p=>p.m.f===f);if(!q.length)continue;const ed=[];const inT=new Set([0]);while(inT.size<q.length){let b0=null;for(const i of inT)for(let j=0;j<q.length;j++)if(!inT.has(j)){const d=Math.hypot(q[i].x-q[j].x,q[i].y-q[j].y);if(!b0||d<b0[0])b0=[d,i,j]}inT.add(b0[2]);if(b0[0]<maxd)ed.push(b0)}
    for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){const d=Math.hypot(q[i].x-q[j].x,q[i].y-q[j].y);if(d<maxd*.55)ed.push([d,i,j])}
    for(const[rad,c]of[[R+2.2,shade(F[f],-.28)],[R,mix(F[f],'#ffffff',.42)]]){g.fillStyle=g.strokeStyle=c;g.lineCap='round';for(const p of q){g.beginPath();g.arc(p.x,p.y,rad,0,7);g.fill()}for(const e of ed){g.lineWidth=2*rad*(1-.42*e[0]/maxd);g.beginPath();g.moveTo(q[e[1]].x,q[e[1]].y);g.lineTo(q[e[2]].x,q[e[2]].y);g.stroke()}}}
  /* 任务线 */
  const tk=T[S.t][1];let cut=null;if(tk){const v=pts.map(p=>score(p.m,tk)).sort((a,b)=>a-b);const a=Math.log10(v[0]),z=Math.log10(v[v.length-1]);if(S.k==null)S.k=clamp((Math.log10(v[Math.max(0,v.length-15)])-a)/(z-a)-.002,0,1);cut=10**lerp(a,z,S.k);const[,,p,q]=tk;/* y = (C x^q)^(1/p) */const yl=lx=>(Math.log10(cut)+q*lx)/p;const x0=dx[0],x1=dx[1];const P2=[[x0,yl(x0)],[x1,yl(x1)]].map(([x,y])=>[l+(x-dx[0])/nx*(r-l),b-(y-dy[0])/ny*(b-t)]);B.line=P2;
    g.fillStyle='rgba(24,33,42,.42)';g.beginPath();g.moveTo(P2[0][0],P2[0][1]);g.lineTo(P2[1][0],P2[1][1]);g.lineTo(r+2000,b+3000);g.lineTo(l-2000,b+3000);g.closePath();g.fill();g.strokeStyle='#ff7a1c';g.lineWidth=3;g.beginPath();g.moveTo(...P2[0]);g.lineTo(...P2[1]);g.stroke()}else B.line=null;S.cut=cut;
  /* 点和名字 */
  const box=[],hit=(x,y,w2,h2)=>box.some(q=>x<q[2]&&x+w2>q[0]&&y<q[3]&&y+h2>q[1]);const good=m=>!tk||score(m,tk)>=cut;
  for(const p of pts){const on=S.sel===p.m||S.hov===p.m;g.globalAlpha=good(p.m)||on?1:.45;g.beginPath();g.arc(p.x,p.y,on?6.5:4,0,7);g.fillStyle=on?'#ff7a1c':shade(F[p.m.f],-.35);g.fill();g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();g.globalAlpha=1}
  g.textBaseline='middle';const fs=w<600?11:12.5;const L=[...pts].sort((a,b)=>(S.sel===b.m)-(S.sel===a.m)||(S.hov===b.m)-(S.hov===a.m)||good(b.m)-good(a.m)||(tk?score(b.m,tk)-score(a.m,tk):imp(b.m)-imp(a.m)));
  for(const p of L){const on=S.sel===p.m||S.hov===p.m;if(!good(p.m)&&!on)continue;g.font=`${on?700:500} ${fs}px Hei,"PingFang SC","Microsoft YaHei",sans-serif`;const s=p.m.n,tw=g.measureText(s).width;for(const[ax,ay]of[[8,0],[-8-tw,0],[-tw/2,-12],[-tw/2,12]]){const x=p.x+ax,y=p.y+ay;if(x<l+2||x+tw>r-2||y<t+7||y>b-7)continue;if(hit(x-1,y-6.5,tw+2,13)&&!on)continue;if(!on&&pts.some(z=>z!==p&&z.x>x-3&&z.x<x+tw+3&&Math.abs(z.y-y)<7))continue;box.push([x-1,y-6.5,x+tw+1,y+6.5]);g.lineJoin='round';g.lineWidth=3.2;g.strokeStyle='rgba(255,255,255,.86)';g.strokeText(s,x,y);g.fillStyle='#18212a';g.fillText(s,x,y);break}}
  g.restore();
  /* 轴 */
  g.fillStyle='#4d5b67';g.font='12.5px Hei,sans-serif';g.textAlign='right';const lab=e=>{const v=10**e;return v>=1e4||v<1e-3?'10'+sup(e):v>=1?v.toLocaleString():String(+v.toPrecision(1))};const sy=ny>11?2:1,sx=nx>9?2:1;for(let i=Math.ceil(dy[0]);i<dy[1];i++)if(i%sy===0)g.fillText(lab(i),l-7,Y(10**i));
  g.textAlign='center';for(let i=Math.ceil(dx[0]);i<dx[1];i++)if(i%sx===0)g.fillText(lab(i),X(10**i),b+13);
  if(nx<3.2)for(let i=Math.floor(dx[0]);i<dx[1];i++)for(const m of[2,5]){const v=m*10**i;if(Math.log10(v)>dx[0]&&Math.log10(v)<dx[1])g.fillText(v>=1?v.toLocaleString():+v.toPrecision(1),X(v),b+13)}
  const px=P[pi(S.x)],py=P[pi(S.y)];g.fillStyle='#18212a';g.font='14px Hei,sans-serif';g.fillText(`${px[1]}，${px[2]}`,(l+r)/2,b+34);g.save();g.translate(13,(t+b)/2);g.rotate(-Math.PI/2);g.fillText(`${py[1]}，${py[2]}`,0,0);g.restore();g.textAlign='left'}
const IMP={'低碳钢':9,'铜':8,'混凝土':9,'钠钙玻璃':8,'金刚石':9,'橡木':8,'天然橡胶':9,'7075 铝':6,'Ti-6Al-4V':7,'碳纤维层合板':8,'冰':6,'金':7,'高密度聚乙烯':7,'软木':7,'铅':6,'二氧化硅气凝胶':8,'蜘蛛丝':7,'骨':7,'瓷':7,'氧化铝':6,'凯夫拉 49':7,'钨':7,'镍微点阵':8};const imp=m=>IMP[m.n]||0;
const sup=e=>String(e).split('').map(c=>({'-':'⁻'})[c]||'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const mix=(a,b,t)=>'#'+hx(a).map((v,i)=>Math.round(lerp(v,hx(b)[i],t)).toString(16).padStart(2,'0')).join('');const shade=(a,t)=>t<0?mix(a,'#18212a',-t):mix(a,'#ffffff',t);
const fmt=v=>v==null?'—':v>=1e5||v<1e-3?(()=>{const e=Math.floor(Math.log10(v)+1e-9);const m=v/10**e;return(Math.abs(m-1)<.05?'':m.toFixed(1)+' × ')+'10'+sup(e)})():v.toLocaleString('zh-CN',{maximumSignificantDigits:4});
function side(){const tk=T[S.t][1];let h=`<h2>${S.t?T[S.t][0]:'十种性质，任选两种'}</h2><p>${T[S.t][2]}</p>`;
  if(tk){const L=pts.map(p=>[score(p.m,tk),p.m]).sort((a,b)=>b[0]-a[0]),n=L.filter(a=>a[0]>=S.cut).length;h+=`<h3>线外还剩 ${n} 种，拖动橙色的线可以放宽或收紧</h3><ol>${L.slice(0,Math.min(12,Math.max(6,n))).map(([v,m])=>`<li><button data-m="${m.i}"><span>${esc(m.n)}</span><em>${(v/L[0][0]*100).toFixed(v/L[0][0]<.1?1:0)}</em><i style="width:${Math.max(1,v/L[0][0]*100)}%;background:${F[m.f]}"></i></button></li>`).join('')}</ol><p class="note">最好的算 100。</p>`}
  if(S.sel){const m=S.sel;h=(tk?h:'')+`<h3 style="font:400 24px/1.3 var(--you);margin-top:${tk?24:0}px">${esc(m.n)}</h3><p style="color:var(--ink2)">${m.f}，${m.y<=-3000000?'天然就有':G.year(m.y)}</p><table>${P.map((p,i)=>`<tr><td>${p[1]}</td><td>${fmt(m.v[i])}${m.v[i]==null?'':' '+p[2]}</td></tr>`).join('')}</table>`}
  $('#side').innerHTML=h;$$('#side [data-m]').forEach(b=>b.onclick=()=>{S.sel=M[+b.dataset.m];draw();side();save()})}
function ui(){$('#axx').innerHTML=$('#ay').innerHTML=P.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('');$('#axx').value=S.x;$('#ay').value=S.y;$$('#task button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.t))}
$('#task').innerHTML=T.map(t=>`<button aria-pressed="false">${t[0]}</button>`).join('');$$('#task button').forEach((b,i)=>b.onclick=()=>{S.t=i;S.k=null;if(T[i][1]){S.x=T[i][1][0];S.y=T[i][1][1]}ui();draw();side();save()});
$('#axx').onchange=e=>{S.x=e.target.value;S.t=0;ui();draw();side();save()};$('#ay').onchange=e=>{S.y=e.target.value;S.t=0;ui();draw();side();save()};
$('#fam').innerHTML=Object.entries(F).map(([f,c])=>`<button aria-pressed="true" data-f="${f}"><i style="background:${mix(c,'#ffffff',.2)}"></i>${f}</button>`).join('');$$('#fam button').forEach(b=>b.onclick=()=>{const f=b.dataset.f;S.off.has(f)?S.off.delete(f):S.off.add(f);b.setAttribute('aria-pressed',!S.off.has(f));draw();side()});
$('#yr').oninput=e=>{S.yr=e.target.value/1000;const y=Math.round(yv(S.yr));$('#yo').textContent=S.yr>=1?'2026 年':G.year(y<-10000?Math.round(y/1000)*1000:y);draw();side()};
const near=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const p of pts){const d=Math.hypot(p.x-x,p.y-y);if(d<18&&(!b||d<b[0]))b=[d,p.m]}return b&&b[1]};
let dr=false;const onl=e=>{if(!B.line)return false;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,[a,c]=B.line,t=(x-a[0])/(c[0]-a[0]);return Math.abs(a[1]+t*(c[1]-a[1])-y)*Math.abs(c[0]-a[0])/Math.hypot(c[0]-a[0],c[1]-a[1])<13};
const mvl=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,tk=T[S.t][1],lx=lerp(B.dx[0],B.dx[1],(x-B.l)/(B.r-B.l)),ly=lerp(B.dy[0],B.dy[1],(B.b-y)/(B.b-B.t)),c=tk[2]*ly-tk[3]*lx,v=pts.map(p=>Math.log10(score(p.m,tk))),a=Math.min(...v),z=Math.max(...v);S.k=clamp((c-a)/(z-a),0,.998);draw();side()};
cv.addEventListener('pointerdown',e=>{if(onl(e)&&!near(e)||T[S.t][1]&&e.pointerType!=='mouse'&&onl(e)){dr=true;cv.setPointerCapture(e.pointerId);e.preventDefault()}});
cv.addEventListener('pointermove',e=>{if(dr){mvl(e);return}const m=near(e);cv.style.cursor=m?'pointer':onl(e)?'ns-resize':'crosshair';if(m!==S.hov){S.hov=m;draw()}if(m)G.tip(`<b>${esc(m.n)}</b><br>${P[pi(S.y)][1]} ${fmt(val(m,S.y))} ${P[pi(S.y)][2]}<br>${P[pi(S.x)][1]} ${fmt(val(m,S.x))} ${P[pi(S.x)][2]}`,e.clientX,e.clientY);else G.tip()});
cv.addEventListener('pointerup',e=>{if(dr){dr=false;return}S.sel=near(e)||null;draw();side();save()});cv.addEventListener('pointerleave',()=>{S.hov=null;G.tip();draw()});
cv.addEventListener('touchmove',e=>{if(dr)e.preventDefault()},{passive:false});
const save=()=>hash.set({x:S.x,y:S.y,t:S.t||'',m:S.sel?S.sel.n:''});
(function(){const h=hash.get();if(pi(h.x)>=0)S.x=h.x;if(pi(h.y)>=0)S.y=h.y;if(T[+h.t]){S.t=+h.t;if(S.t){S.x=T[S.t][1][0];S.y=T[S.t][1][1]}}S.sel=M.find(m=>m.n===h.m)||null;ui();draw();side()})();
new ResizeObserver(draw).observe(cv);if(document.fonts)document.fonts.ready.then(draw);
window.__xz={S,draw,side};
})();
