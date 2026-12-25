/* 极限：阶梯图 */
(function(){
const{$,$$,clamp,lerp}=G,COL=['#2a5fa8','#d9772b','#7a3f86'];
const num=v=>v>=1e8?(v/1e8).toLocaleString('zh-CN',{maximumFractionDigits:1})+' 亿':v>=1e4&&v>=1e5?(v/1e4).toLocaleString('zh-CN',{maximumFractionDigits:0})+' 万':v.toLocaleString('zh-CN',{maximumSignificantDigits:4});
$('#jump').innerHTML=JX.map(m=>`<a href="#${m.id}">${m.n}</a>`).join('');
$('#rows').innerHTML=JX.map(m=>{const all=m.L.flatMap(l=>l[1].map(p=>[...p,l[0]])),first=m.L[0][1];const best=all.reduce((a,b)=>(m.up?b[1]>=a[1]:b[1]<=a[1])?b:a);const main=m.id==='tc'?first[first.length-1].concat('常压'):best;
  return`<section class="rec" id="${m.id}"><div><h2>${m.n}</h2><div class="big">${num(main[1])}<small>${m.u}</small></div><p class="who">${main[0]} 年，${main[2]}</p><p class="t">${m.t}</p>${m.L.length>1?`<div class="key">${m.L.map((l,i)=>`<span><i style="background:${COL[i]}"></i>${l[0]}</span>`).join('')}</div>`:''}</div><canvas aria-label="${m.n}的历年纪录"></canvas></section>`}).join('');
const cs=$$('.rec canvas');
function draw(m,cv,hv){const{g,w,h}=G.canvas(cv);if(!w)return;g.clearRect(0,0,w,h);const all=m.L.flatMap(l=>l[1]);const l=w<560?44:60,r=w-14,t=26,b=h-26;
  let y0=Math.min(...all.map(p=>p[0])),y1=2026;const old=y0<1500;const span=y1-(old?1700:y0);const X=y=>{if(old){const q=all.map(p=>p[0]).filter(v=>v<1700),n=q.length+.5;if(y<1700){const k=q.indexOf(y);return l+(k<0?0:(k+.35)/n*.2)*(r-l)}return l+(.2+.8*(y-1770)/(y1-1770))*(r-l)}return l+(y-y0+span*.02)/(span*1.02)*(r-l)};
  const f=v=>m.log?Math.log10(v):v;let v0=Math.min(...all.map(p=>f(p[1]))),v1=Math.max(...all.map(p=>f(p[1])));if(!m.log)v0=Math.min(0,v0);const pad=(v1-v0)*.12;if(m.log||!m.up){v0-=pad*.6}v1+=pad;const Y=v=>{const u=(f(v)-v0)/(v1-v0);return m.up?b-u*(b-t):t+u*(b-t)};
  /* 刻度 */
  g.font='12px Hei,sans-serif';g.fillStyle='#7d8b96';g.textBaseline='middle';g.textAlign='right';g.strokeStyle='#dde3e7';g.lineWidth=1;let tk=[];if(m.log)for(let e=Math.ceil(v0);e<=v1;e++)tk.push(10**e);else{const st=[.5,1,5,10,20,50,100,200,250,500].find(s=>(v1-v0)/s<6.5);for(let v=0;v<=v1;v+=st)tk.push(v)}if(tk.length>7)tk=tk.filter((v,i)=>i%2===0);
  tk.forEach(v=>{const y=Y(v);if(y<t-16||y>b+2)return;g.beginPath();g.moveTo(l,y);g.lineTo(r,y);g.stroke();g.fillText(v>=1e4?num(v):v<.001?v:+v.toPrecision(3)+'',l-6,y)});
  g.textAlign='center';const ys=old?[1800,1850,1900,1950,2000]:span>90?[1800,1825,1850,1875,1900,1925,1950,1975,2000,2025]:[1900,1910,1920,1930,1940,1950,1960,1970,1980,1990,2000,2010,2020];let lx=-99;ys.forEach(y=>{if(y<y0)return;const x=X(y);if(x<lx+40||x>r)return;lx=x;g.fillText(y,x,b+15)});if(old)all.filter(p=>p[0]<1700).forEach(p=>g.fillText(p[0]<0?'前'+-p[0]:p[0],X(p[0]),b+15));
  const box=[],hit=(x,y,a,c)=>box.some(q=>x<q[2]&&x+a>q[0]&&y<q[3]&&y+c>q[1]);const pts=[];
  m.L.forEach((ln,i)=>{const c=COL[i],P=ln[1];const last=P[P.length-1];
    if(i===0&&m.L.length<3){g.beginPath();g.moveTo(X(P[0][0]),b);P.forEach((p,k)=>{if(k)g.lineTo(X(p[0]),Y(P[k-1][1]));g.lineTo(X(p[0]),Y(p[1]))});g.lineTo(r,Y(last[1]));g.lineTo(r,b);g.closePath();g.globalAlpha=.10;g.fillStyle=c;g.fill();g.globalAlpha=1}
    g.beginPath();P.forEach((p,k)=>{if(k)g.lineTo(X(p[0]),Y(P[k-1][1]));g[k?'lineTo':'moveTo'](X(p[0]),Y(p[1]))});if(last[0]<2026&&!(m.id==='led'&&i<2)&&!(m.id==='bri'&&i===0)&&!(m.id==='tow'&&i<2))g.lineTo(r,Y(last[1]));g.strokeStyle=c;g.lineWidth=2.6;g.lineJoin='miter';g.stroke();
    P.forEach(p=>{pts.push([X(p[0]),Y(p[1]),p,c,ln[0]]);box.push([X(p[0])-4,Y(p[1])-4,X(p[0])+4,Y(p[1])+4])})});
  cv._p=pts;
  const ord=pts.slice().sort((a,b)=>(b[2]===hv)-(a[2]===hv)||(b[2][0]-a[2][0]));
  for(const[x,y,p,c]of pts){g.beginPath();g.arc(x,y,p===hv?6:4,0,7);g.fillStyle=c;g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
  for(const[x,y,p,c]of ord){const s=p[2].length>12&&w<560?p[2].split('，')[0]:p[2];g.font=`${p===hv?700:400} ${w<560?11.5:13}px Hei,"PingFang SC","Microsoft YaHei",sans-serif`;const tw=g.measureText(s).width;for(const[ax,ay]of[[-tw-7,-9],[-tw/2,-15],[-tw-9,2],[8,9],[8,-9],[-tw/2,16]]){const X0=x+ax,Y0=y+ay;if(X0<l-40&&X0<2||X0+tw>w-2||Y0<8||Y0>b-4)continue;if(hit(X0-2,Y0-7,tw+4,14)&&p!==hv)continue;box.push([X0-2,Y0-7,X0+tw+2,Y0+7]);g.textAlign='left';g.lineWidth=3.5;g.strokeStyle='rgba(243,245,246,.92)';g.lineJoin='round';g.strokeText(s,X0,Y0);g.fillStyle='#18212a';g.fillText(s,X0,Y0);break}}}
JX.forEach((m,i)=>{const cv=cs[i];let hv=null;const go=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;(cv._p||[]).forEach(q=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<26&&(!b||d<b[0]))b=[d,q]});const n=b&&b[1][2];if(n!==hv){hv=n;draw(m,cv,hv)}if(b)G.tip(`<b>${b[1][2][2]}</b><br>${b[1][2][0]<0?'前 '+-b[1][2][0]:b[1][2][0]} 年，${num(b[1][2][1])} ${m.u}`,e.clientX,e.clientY);else G.tip()};
  cv.addEventListener('pointermove',go);cv.addEventListener('pointerdown',go);cv.addEventListener('pointerleave',()=>{hv=null;G.tip();draw(m,cv)});new ResizeObserver(()=>draw(m,cv,hv)).observe(cv)});
if(document.fonts)document.fonts.ready.then(()=>JX.forEach((m,i)=>draw(m,cs[i])));
})();
