/* 疆域：时间、镜头、标签、侧栏 */
(function(){
const{$,$$,esc,clamp,lerp,hash}=G,JY=window.JY;
/* 解包 */
const K=['id','n','y','who','k','w','p','c','up','rep','t','s','r','x','y0','K','P','cry'];
JY.C=JY.C.map(a=>{const o={};K.forEach((k,i)=>o[k]=a[i]);o.yy=o.y;o.y=o.y0;for(let i=2;i<o.P.length;i++)o.P[i]+=o.P[i-2];return o});
const C=JY.C,N=JY.N.map(a=>({id:a[0],n:a[1],f:a[2],d:a[3],x:a[4],y:a[5],r:a[6]})),by={};C.forEach((c,i)=>{by[c.id]=i;c.i=i;c.kids=[];c.sup=[]});
C.forEach((c,i)=>{c.up.forEach(u=>C[u].kids.push(i));c.rep.forEach(u=>C[u].sup.push(i))});
const EM=JY.E.map(a=>({t:'E',id:a[0],n:a[1],y0:a[2],y1:a[3],who:a[4],txt:a[5],x:a[6],y:a[7]})),OP=JY.O.map(a=>({t:'O',id:a[0],n:a[1],y0:a[2],txt:a[3],x:a[4],y:a[5]}));
/* 年份 ↔ 滑块：远古压缩，近代放宽 */
const YS=[-3300000,-100000,-30000,-10000,-3000,-1000,1,1000,1500,1700,1800,1850,1900,1950,1980,2000,2026],TS=[0,.03,.06,.095,.165,.215,.262,.322,.368,.425,.492,.548,.645,.785,.868,.925,1];
const y2t=y=>{if(y<=YS[0])return 0;for(let i=1;i<YS.length;i++)if(y<=YS[i])return lerp(TS[i-1],TS[i],(y-YS[i-1])/(YS[i]-YS[i-1]));return 1};
const t2y=t=>{for(let i=1;i<TS.length;i++)if(t<=TS[i])return lerp(YS[i-1],YS[i],(t-TS[i-1])/(TS[i]-TS[i-1]));return 2026};
const DONE=1.35;/* 2026 之后多留一点时间，让最后一批也长完 */
const st=C.map(c=>c.yy<=-3000000?-.012:y2t(c.yy)-.004);
const cvg=$('#gl'),ov=$('#ov');let J=window.Jinxiang(cvg,JY,st);
const S={y:2026,t:1,end:true,layer:0,sel:null,tab:0,walk:null,hov:null};
const view={x:JY.W/2,y:JY.H/2,z:.7,d:1};let W=0,H=0,zmin=.5;
const FAM={'金属':'#4c6d92','无机':'#b98f6b','道理':'#c2851f','有机':'#b84f7c','功能':'#2a8795'};
const KC={'材':['材料','#5b87b5'],'理':['道理','#e3b04b'],'艺':['工艺','#b4603c'],'器':['仪器与方法','#7a4f92']};
const WC={'撞':['碰巧撞上','#d9772b'],'试':['一样样试出来','#7d98ad'],'算':['先想清楚再做','#6c4a94'],'':['道理与仪器，不分','#d5dadd']};
const PC={'中':['中国','#c8402f'],'东':['近东与南亚','#d9a02b'],'英':['英国','#7a3f86'],'德':['德国','#4d5b67'],'法':['法国','#4f8fd0'],'欧':['欧洲其他','#8fb3a0'],'俄':['俄国与苏联','#8a5a3a'],'美':['美国','#2a5fa8'],'日':['日本','#e39aa8'],'他':['其他地方','#b9bfa8']};
const YC=[[-1e9,'前 1000 年以前','#f1dc9a'],[-1000,'到 1500','#d9a02b'],[1500,'到 1850','#a65a2a'],[1850,'到 1935','#7a3f86'],[1935,'到 1980','#4f4f9e'],[1980,'到 2010','#2a5fa8'],[2010,'2010 以后','#8fb6cf']];
const LAY=[['组织'],['种类',c=>KC[c.k][1],Object.values(KC)],['来路',c=>WC[c.w][1],Object.values(WC)],['年代',c=>YC[yb(c)][2],YC.map(a=>[a[1],a[2]])],['地方',c=>PC[c.p][1],Object.values(PC)]];
function yb(c){let i=0;while(i+1<YC.length&&c.yy>=YC[i+1][0])i++;return i}
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const natCol=i=>i===22?'#d08a9a':J?mixHex(J.pal[i][0],J.pal[i][1],.25):'#889';
function mixHex(a,b,t){const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(255*lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
/* 和选中的城有关的 */
function related(i){const up=new Map,dn=new Map;let f=[i];for(let k=1;k<4&&f.length;k++){const n=[];f.forEach(a=>C[a].up.forEach(b=>{if(b!==i&&!up.has(b)){up.set(b,k);n.push(b)}}));f=n}f=[i];for(let k=1;k<4&&f.length;k++){const n=[];f.forEach(a=>C[a].kids.forEach(b=>{if(b!==i&&!dn.has(b)&&!up.has(b)){dn.set(b,k);n.push(b)}}));f=n}return{up,dn}}
let rel=null;
function restyle(){
  const L=LAY[S.layer],sc=S.sel&&S.sel.t==='C'?S.sel.i:-1;rel=sc>=0?related(sc):null;const nat=S.sel&&S.sel.t==='N'?S.sel.i:-1;const wk=S.walk?new Set(JY.R[S.walk.r][2]):null;
  if(J)J.style(i=>{const c=C[i];let dim=0;if(wk)dim=wk.has(i)?0:.72;else if(rel)dim=i===sc||rel.up.has(i)||rel.dn.has(i)?0:.6;else if(nat>=0)dim=c.c===nat?0:.6;return{rgb:L[1]?rgb(L[1](c)):null,dim}});
  $('#legend').innerHTML=(L[2]||[]).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('');
}
/* 画 */
let need=false;const redraw=()=>{if(!need){need=true;requestAnimationFrame(()=>{need=false;paint()})}};
const SX=x=>(x-view.x)*view.z+W/2,SY=y=>(y-view.y)*view.z+H/2;
const grown=i=>{const g=(S.t-st[i])/(.05);return clamp(g,0,1.3)};
function size(){
  const r=ov.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;const first=!W;const ow=W,oh=H;W=r.width;H=r.height;view.d=d;
  for(const c of[cvg,ov]){c.width=Math.round(W*d);c.height=Math.round(H*d)}
  zmin=Math.min(W/(JY.W+(W<600?170:300)),H/(JY.H+(W<600?230:215)));if(first||view.z<zmin*1.02)fit(true);limit();redraw();tl()
}
function fit(now){zmin=Math.min(W/(JY.W+(W<600?170:300)),H/(JY.H+(W<600?230:215)));const o={x:JY.W/2,y:JY.H/2-(W<600?0:14),z:zmin};if(now)Object.assign(view,o);else fly(o)}
function limit(){view.z=clamp(view.z,zmin*.9,30);const mx=JY.W/2+60,my=JY.H/2+60;view.x=clamp(view.x,JY.W/2-mx,JY.W/2+mx);view.y=clamp(view.y,JY.H/2-my,JY.H/2+my)}
let anim=0;function fly(o,ms){cancelAnimationFrame(anim);if(matchMedia('(prefers-reduced-motion:reduce)').matches){Object.assign(view,o);redraw();return}const a={...view},t0=performance.now();ms=ms||900;
  const z0=Math.log(a.z),z1=Math.log(o.z);const f=n=>{const u=clamp((n-t0)/ms,0,1),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;view.z=Math.exp(lerp(z0,z1,e));const w=Math.abs(z1-z0)<.05?e:(Math.exp(-lerp(z0,z1,e))-Math.exp(-z0))/(Math.exp(-z1)-Math.exp(-z0));view.x=lerp(a.x,o.x,w);view.y=lerp(a.y,o.y,w);paint();if(u<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const tw={};function tws(g,f,s){const k=f+s;if(tw[k]==null){g.font=f;tw[k]=g.measureText(s).width}return tw[k]}
function halo(g,s,x,y,ink,ha,w){g.lineJoin='round';g.lineWidth=w;g.strokeStyle=ha;g.strokeText(s,x,y);g.fillStyle=ink;g.fillText(s,x,y)}
function paint(){
  if(J)J.draw(view,S.end?DONE:S.t,S.layer);
  const g=ov.getContext('2d');g.setTransform(view.d,0,0,view.d,0,0);g.clearRect(0,0,W,H);if(!J)flat(g);
  const z=view.z,T=S.end?DONE:S.t,box=[];const hit=(x,y,w,h)=>{for(const b of box)if(x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1])return true;return false},put=(x,y,w,h)=>box.push([x,y,x+w,y+h]);
  const sc=S.sel&&S.sel.t==='C'?S.sel.i:-1,wk=S.walk&&JY.R[S.walk.r][2];
  put(0,0,W<600?150:250,W<600?78:96);if(W>=600)put(W-400,8,400,44);
  /* 熔体里的晶胚和没有凝固的问题 */
  for(const e of EM.concat(OP)){const x=SX(e.x),y=SY(e.y);if(x<-90||y<-60||x>W+90||y>H+60||S.y<e.y0)continue;const on=S.sel&&S.sel.o===e||S.hov&&S.hov.o===e;const live=e.t==='O'||S.y<=e.y1+.99,s=clamp(9*Math.pow(z/zmin,.5),7,26);
    g.save();g.translate(x,y);
    if(e.t==='O'){g.strokeStyle=on?'#fff':'rgba(255,240,205,.92)';g.lineWidth=on?2.4:1.5;g.setLineDash([3,3]);g.beginPath();g.arc(0,0,s,0,7);g.stroke();g.setLineDash([])}
    else{const n=6;g.beginPath();for(let i=0;i<n;i++){const a=i*Math.PI/3+.3,r=s*(live?1:.8)*(i%2?.72:1);g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();if(live){g.fillStyle='#fff3d0';g.fill()}else{g.fillStyle='rgba(60,12,4,.55)';g.fill()}g.strokeStyle=on?'#fff':live?'#fff':'rgba(255,205,150,.75)';g.lineWidth=on?2.4:1.2;g.setLineDash(live?[]:[2,2.5]);g.stroke();g.setLineDash([])}
    g.restore();
    const f=`${on?700:400} ${W<600?11:12.5}px Hei,"PingFang SC","Microsoft YaHei",sans-serif`,w=tws(g,f,e.n);let ty=y+s+13,tx=x;if(e.y<JY.H*.5&&e.y<100)ty=y-s-6;tx=clamp(tx,w/2+4,W-w/2-4);
    if((z>zmin*1.4||W>700||on)&&(on||!hit(tx-w/2,ty-11,w,14))){put(tx-w/2-2,ty-11,w+4,14);g.font=f;g.textAlign='center';g.textBaseline='alphabetic';halo(g,e.n,tx,ty,e.t==='O'?'#fff':live?'#fff':'#ffcf9c','rgba(52,12,4,.8)',3)}
  }
  /* 连线 */
  if(rel&&!wk){const a=C[sc];const draw=(m,col)=>m.forEach((k,i)=>{if(k>1||grown(i)<=0&&!S.end)return;arc(g,a,C[i],col,k===1?2.2:1,1)});draw(rel.up,'#17468c');draw(rel.dn,'#c33a12');a.rep.concat(a.sup).forEach(i=>arc(g,a,C[i],'#111',1.8,1,[2,4]))}
  if(wk){for(let k=1;k<wk.length;k++)arc(g,C[wk[k-1]],C[wk[k]],k<=S.walk.k?'#c33a12':'rgba(24,33,42,.55)',k<=S.walk.k?3:1.8,1,k<=S.walk.k?null:[4,5])}
  /* 国名 */
  const big=z/zmin,na=clamp(2.7-big,0,1);const nf=clamp(W<600?17:27*Math.pow(z/.62,.55),15,56);
  if(na>.02)N.forEach((n,i)=>{let c=0;for(const q of C)if(q.c===i&&(S.end||S.t>st[q.i]+.012)){c=1;break}if(!c)return;const f=`400 ${nf.toFixed(1)}px "Hua You","Noto Sans SC",sans-serif`,w=tws(g,f,n.n),x=SX(n.x),y=SY(n.y);g.globalAlpha=(rel||wk)?na*.35:na;g.font=f;g.textAlign='center';g.textBaseline='middle';halo(g,n.n,x,y,'#101820','rgba(255,255,255,.88)',nf*.2);g.globalAlpha=1;if(!rel&&!wk)put(x-w/2-3,y-nf*.52,w+6,nf*1.04)});
  /* 城名 */
  const ord=paint.ord||(paint.ord=C.map((c,i)=>i).sort((a,b)=>C[b].s-C[a].s));const fs=clamp((W<600?10.5:11.6)*Math.pow(big,.22),10,17);const f=`500 ${fs.toFixed(1)}px Hei,"PingFang SC","Microsoft YaHei",sans-serif`,fb=f.replace('500','700');
  const first=[];if(sc>=0)first.push(sc);if(S.hov&&S.hov.t==='C')first.push(S.hov.i);if(wk)first.push(...wk);else if(rel){first.push(...[...rel.up].filter(a=>a[1]===1).map(a=>a[0]),...[...rel.dn].filter(a=>a[1]===1).map(a=>a[0]))}
  const done=new Set;const lab=(i,force)=>{if(done.has(i))return;const c=C[i];const gg=S.end?1:grown(i);if(gg<.55)return;const x=SX(c.x),y=SY(c.y);if(x<-60||y<-20||x>W+60||y>H+20)return;const ff=force?fb:f,w=tws(g,ff,c.n);
    if(!force){const cw=Math.sqrt((c.s*0+1)*1)*0+cellw(c)*z;if(w>cw*1.02)return;if(hit(x-w/2-1,y-fs*.6,w+2,fs*1.25))return}else if(i!==sc&&hit(x-w/2,y-fs*.6,w,fs*1.2))return;
    done.add(i);put(x-w/2-1,y-fs*.6,w+2,fs*1.25);g.font=ff;g.textAlign='center';g.textBaseline='middle';const dim=(rel&&i!==sc&&!rel.up.has(i)&&!rel.dn.has(i))||(wk&&!wk.includes(i));g.globalAlpha=dim?.5:clamp(gg*2-1,.2,1);halo(g,c.n,x,y,force?'#7a1d05':'#131b23','rgba(255,255,255,.90)',force?4.4:3.4);g.globalAlpha=1};
  if(sc>=0)ring(g,C[sc],'#fff',4),ring(g,C[sc],'#c33a12',2);if(S.hov&&S.hov.t==='C'&&S.hov.i!==sc)ring(g,C[S.hov.i],'rgba(255,255,255,.95)',2.4);
  first.forEach(i=>lab(i,true));ord.forEach(i=>lab(i,false));
  $('#scale').innerHTML=zoomName(z);
}
function zoomName(z){return z<1.5?'低倍，看见晶粒':z<4.8?'高倍，看见组织':z<7?'再放大，组织淡去':'原子排列（示意）'}
function cellw(c){if(c.cw)return c.cw;let m=0,M=0,a=1e9,b=-1e9;for(let i=0;i<c.P.length;i+=2){a=Math.min(a,c.P[i]);b=Math.max(b,c.P[i])}return c.cw=b-a}
function ring(g,c,col,w){g.beginPath();for(let i=0;i<c.P.length;i+=2)g[i?'lineTo':'moveTo'](SX(c.P[i]),SY(c.P[i+1]));g.closePath();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function arc(g,a,b,col,w,al,dash){const x0=SX(a.x),y0=SY(a.y),x1=SX(b.x),y1=SY(b.y),mx=(x0+x1)/2+(y1-y0)*.16,my=(y0+y1)/2-(x1-x0)*.16;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x1,y1);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=w+2.6;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();g.setLineDash([]);g.beginPath();g.arc(x1,y1,w+1.6,0,7);g.fillStyle=col;g.fill()}
function flat(g){g.fillStyle='#a63a14';g.fillRect(0,0,W,H);C.forEach((c,i)=>{if(!S.end&&S.t<st[i])return;g.beginPath();for(let k=0;k<c.P.length;k+=2)g[k?'lineTo':'moveTo'](SX(c.P[k]),SY(c.P[k+1]));g.closePath();g.fillStyle=LAY[S.layer][1]?LAY[S.layer][1](c):'hsl('+(c.c*47%360)+' 34% 74%)';g.fill();g.strokeStyle='#28323b';g.lineWidth=.7;g.stroke()})}
/* 点中了什么 */
function at(px,py){const x=(px-W/2)/view.z+view.x,y=(py-H/2)/view.z+view.y;for(const e of EM.concat(OP)){const s=clamp(9*Math.pow(view.z/zmin,.5),7,26);if(S.y>=e.y0&&Math.hypot(SX(e.x)-px,SY(e.y)-py)<s+7)return{t:e.t,o:e}}
  for(const c of C){if(!S.end&&S.t<st[c.i]+.006)continue;const P=c.P;if(Math.abs(c.x-x)>90||Math.abs(c.y-y)>90)continue;let q=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>y)!==(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])q=!q;if(q)return{t:'C',i:c.i}}return null}
/* 指针 */
const pt=new Map;let moved=0,pin=0;
ov.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);pt.set(e.pointerId,[e.offsetX,e.offsetY]);moved=0;ov.setPointerCapture(e.pointerId);if(pt.size===2){const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}});
ov.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p){const h=at(e.offsetX,e.offsetY);ov.classList.toggle('hit',!!h);const k=h&&(h.t==='C'?h.i:h.o.id),k0=S.hov&&(S.hov.t==='C'?S.hov.i:S.hov.o.id);if(k!==k0){S.hov=h;redraw()}
    if(h){const c=h.t==='C'?C[h.i]:h.o;G.tip(h.t==='C'?`<b>${esc(c.n)}</b>　${G.year(c.yy)}<br>${esc(c.who)}`:h.t==='E'?`<b>${esc(c.n)}</b>　${c.y0<1000?'古代':c.y0} – ${c.y1}<br>没有长到临界尺寸，又化回去了`:`<b>${esc(c.n)}</b><br>还没有凝固`,e.clientX,e.clientY)}else G.tip();return}
  const dx=e.offsetX-p[0],dy=e.offsetY-p[1];pt.set(e.pointerId,[e.offsetX,e.offsetY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(pt.size===1){view.x-=dx/view.z;view.y-=dy/view.z}else if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pin);pin=d}limit();G.tip();redraw()});
const up=e=>{const was=pt.has(e.pointerId);pt.delete(e.pointerId);if(e.type==='pointerup'&&was&&moved<6&&!pt.size){const h=at(e.offsetX,e.offsetY);if(h){S.walk&&(!(h.t==='C')||!JY.R[S.walk.r][2].includes(h.i))&&(S.walk=null);pick(h,false)}else if(S.sel){S.walk=null;pick(null)}}};
ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);ov.addEventListener('pointerleave',()=>{S.hov=null;G.tip();redraw()});
function zoomAt(px,py,f){const x=(px-W/2)/view.z+view.x,y=(py-H/2)/view.z+view.y;view.z=clamp(view.z*f,zmin*.9,30);view.x=x-(px-W/2)/view.z;view.y=y-(py-H/2)/view.z}
ov.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);zoomAt(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)));limit();redraw()},{passive:false});
ov.addEventListener('dblclick',e=>{const o={x:(e.offsetX-W/2)/view.z+view.x,y:(e.offsetY-H/2)/view.z+view.y,z:Math.min(30,view.z*2.6)};fly(o,600)});
$('#zi').onclick=()=>fly({x:view.x,y:view.y,z:Math.min(30,view.z*1.8)},350);$('#zo').onclick=()=>fly({x:view.x,y:view.y,z:Math.max(zmin,view.z/1.8)},350);$('#zf').onclick=()=>fit();
/* 图层 */
$('#layer').innerHTML=LAY.map((l,i)=>`<button aria-pressed="${!i}">${l[0]}</button>`).join('');
$$('#layer button').forEach((b,i)=>b.onclick=()=>{S.layer=i;$$('#layer button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));restyle();redraw();save()});
/* 时间 */
function setT(t,end){S.t=clamp(t,0,1);S.end=!!end;S.y=S.t>=1?2026:t2y(S.t);const y=S.y;const yr=y<=-1e6?Math.round(-y/1e4):y<=-10000?(Math.round(-y/1000)/10):y<0?Math.max(1,Math.round(-y)):Math.max(1,Math.round(y));
  $('#yn').textContent=y<=-10000?yr:(y<0?'前 '+yr:yr);$('#yu').textContent=y<=-10000?'万年前':'年';
  let n=0;const nat=new Set;C.forEach(c=>{if(c.yy<=S.y){n++;nat.add(c.c)}});const op=OP.filter(o=>o.y0<=S.y).length;$('#ct').textContent=`${n} 颗晶核，${nat.size} 国`+(op?`，${op} 处还没有凝固`:'');
  if(S.tab===0&&!playing)pane();tl();redraw()}
const tlc=$('#tl');
function tl(){const{g,w,h}=G.canvas(tlc);if(!w)return;g.clearRect(0,0,w,h);const base=h-25,L=6,R=w-8,X=t=>L+t*(R-L),B=tl.b||(tl.b=(()=>{const n=120,b=[...Array(n)].map(()=>[0,0,0,0,0]);const f=Object.keys(FAM);C.forEach(c=>b[Math.min(n-1,Math.max(0,Math.floor(y2t(c.yy)*n)))][f.indexOf(N[c.c].f)]++);return b})()),mx=Math.max(...B.map(b=>b.reduce((a,c)=>a+c)));
  const bw=(R-L)/B.length,fc=Object.values(FAM);B.forEach((b,i)=>{let y=base;b.forEach((v,k)=>{if(!v)return;const hh=v/mx*(base-12);g.globalAlpha=(i+.5)/B.length<=S.t+.004?1:.25;g.fillStyle=fc[k];g.fillRect(L+i*bw+.5,y-hh,Math.max(1,bw-1),hh);y-=hh})});g.globalAlpha=1;
  const gr=g.createLinearGradient(L,0,R,0);[['#fff3c4',0],['#ffb13b',.16],['#f0661b',.36],['#b52d14',.56],['#6b1a16',.76],['#3b4b58',1]].forEach(([c,p])=>gr.addColorStop(p,c));g.fillStyle='#dfe4e8';g.fillRect(L,base+1,R-L,4);g.fillStyle=gr;g.fillRect(L,base+1,(R-L)*S.t,4);
  g.fillStyle='#7d8b96';g.font='12px Hei,"PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';const tk=w<620?[-3300000,-3000,1000,1800,1900,1950,2000]:[-3300000,-30000,-10000,-3000,-1000,1,1000,1500,1700,1800,1850,1900,1925,1950,1980,2000,2026];
  let lastx=-99;tk.forEach(y=>{const s=y===1?'公元':G.ys(y),x=X(y2t(y)),tw2=g.measureText(s).width;const xx=clamp(x,tw2/2,w-tw2/2);if(xx-tw2/2<lastx+7)return;lastx=xx+tw2/2;g.fillText(s,xx,h-6)});
  const x=X(S.t);g.fillStyle='#ff7a1c';g.fillRect(x-1,6,2,base-1);g.beginPath();g.moveTo(x-7,2);g.lineTo(x+7,2);g.lineTo(x,12);g.closePath();g.fill();
  tlc.setAttribute('aria-valuetext',G.year(Math.round(S.y)))}
let td=false;const tm=e=>{const r=tlc.getBoundingClientRect();stop();const t=(e.clientX-r.left-6)/(r.width-14);setT(t,t>=.999)};
tlc.addEventListener('pointerdown',e=>{td=true;tlc.setPointerCapture(e.pointerId);tm(e)});tlc.addEventListener('pointermove',e=>td&&tm(e));tlc.addEventListener('pointerup',()=>{td=false;pane();save()});
tlc.addEventListener('keydown',e=>{const d={ArrowLeft:-.01,ArrowRight:.01,Home:-9,End:9}[e.key];if(d){e.preventDefault();stop();setT(S.t+d,S.t+d>=1);save()}});
let playing=0;const pic=$('#play path');function stop(){if(playing){cancelAnimationFrame(playing);playing=0;pic.setAttribute('d','M7 4l13 8-13 8z');$('#play').setAttribute('aria-label','播放');pane()}}
$('#play').onclick=()=>{if(playing){stop();return}if(S.t>=1||S.end){setT(0)}let t0=performance.now();pic.setAttribute('d','M6 4h4v16H6zM14 4h4v16h-4z');$('#play').setAttribute('aria-label','暂停');let ex=0,lastEra=-1;
  const f=n=>{const dt=Math.min(60,n-t0);t0=n;if(S.t<1){setT(S.t+dt/30000)}else{ex+=dt/30000;S.t=1+ex;S.end=false;paint();if(ex>.09){S.t=1;stop();setT(1,true);return}}const e=era();if(e!==lastEra){lastEra=e;if(S.tab===0)pane()}playing=requestAnimationFrame(f)};playing=requestAnimationFrame(f)};
function era(){let i=0;while(i+1<JY.S.length&&S.y>=JY.S[i+1][0])i++;return i}
/* 侧栏 */
const TAB=['此时','诸国','详情','路线','说明'];
$('.tabs').innerHTML=TAB.map((t,i)=>`<button role="tab" aria-selected="${!i}">${t}</button>`).join('');
$$('.tabs button').forEach((b,i)=>b.onclick=()=>tab(i));
function tab(i){S.tab=i;$$('.tabs button').forEach((x,j)=>x.setAttribute('aria-selected',i===j));pane();$('#pane').scrollTop=0}
const item=(c,r)=>`<li><button data-c="${c.i}"><i style="background:${natCol(c.c)}"></i><span>${esc(c.n)}</span><em>${r==null?G.ys(c.yy):r}</em></button></li>`;
let xt=null;
function pane(){const p=$('#pane');let h='';
  if(S.tab===0){const e=era(),s=JY.S[e],a=s[0],b=JY.S[e+1]?JY.S[e+1][0]:2027;const now=C.filter(c=>c.yy>=a&&c.yy<b&&(playing||c.yy<=S.y));const al=C.filter(c=>c.yy<=S.y);
    h=`<p class="meta">${G.year(a)}${b===2027?' 到今天':' 到 '+G.year(b)}</p><h2>${s[1]}</h2><p class="txt">${s[2]}</p>`;
    const w={};now.forEach(c=>{if(c.w)w[c.w]=(w[c.w]||0)+1});const tot=Object.values(w).reduce((x,y)=>x+y,0);
    if(tot>3)h+=`<h3>这一段的材料和工艺，怎么来的</h3><div class="bars">${['撞','试','算'].map(k=>`<span>${WC[k][0]}</span><i style="background:${WC[k][1]};width:${100*(w[k]||0)/tot}%"></i><b>${Math.round(100*(w[k]||0)/tot)}%</b>`).join('')}</div>`;
    h+=`<h3>这一段长出来的，${now.length} 项</h3><ul class="list">${now.slice().sort((x,y)=>y.s-x.s||x.yy-y.yy).slice(0,14).map(c=>item(c)).join('')}</ul>`;
    h+=`<h3>到此时，建在上面最多的</h3><ul class="list">${al.map(c=>[c,c.kids.filter(k=>C[k].yy<=S.y).length]).sort((x,y)=>y[1]-x[1]).slice(0,8).filter(x=>x[1]).map(([c,k])=>item(c,k+' 项')).join('')}</ul>`}
  else if(S.tab===1){const f={};N.forEach((n,i)=>(f[n.f]=f[n.f]||[]).push(i));const cnt=N.map((n,i)=>C.filter(c=>c.c===i&&c.yy<=S.y).length);
    h=`<p class="txt">西边承重，东边管电；北边硬，南边软；中间是道理。</p>`;for(const k in f)h+=`<h3>${k}</h3><ul class="list">${f[k].map(i=>`<li><button data-n="${i}"><i style="background:${natCol(i)}"></i><span><b style="font:400 19px/1.3 var(--you)">${N[i].n}</b>　<span style="color:var(--ink2);font-size:14px">${N[i].d}</span></span><em>${cnt[i]}</em></button></li>`).join('')}</ul>`}
  else if(S.tab===2){const s=S.sel;if(!s)h='<p class="txt">点一颗晶粒，这里写它是怎么来的，靠着谁，后来谁又靠着它。</p><p class="meta">一直放大，组织会淡去，露出原子。外圈发亮的熔体里，还有没凝固的问题和化回去的晶胚，也可以点。</p>';
    else if(s.t==='C'){const c=C[s.i];h=walkbar()+`<h2>${esc(c.n)}</h2><p class="meta">${G.year(c.yy)}，${esc(c.who)}，${PC[c.p][0]}</p><p class="txt">${esc(c.t)}</p><div class="badges"><span>${N[c.c].n}</span><span>${KC[c.k][0]}</span>${c.w?`<span>${WC[c.w][0]}</span>`:''}${c.r?`<span>后面有 ${c.r} 项建在它上面</span>`:''}</div>`;
      if(c.cry)h+=`<div class="xtal"><canvas id="xt"></canvas><div><b>${JT.X[c.cry].n}</b>　${G.sub(JT.X[c.cry].f)}<br>${JT.X[c.cry].t?JT.X[c.cry].t+'<br>':''}${crystalLegend(c.cry)}</div></div>`;
      const sec=(t,a)=>a.length?`<h3>${t}</h3><ul class="list">${a.map(i=>item(C[i])).join('')}</ul>`:'';
      h+=sec('它靠着',c.up)+sec('靠着它的',c.kids.slice().sort((a,b)=>C[a].yy-C[b].yy))+sec('它替下了',c.rep)+sec('后来替下它的',c.sup)}
    else if(s.t==='N'){const n=N[s.i],a=C.filter(c=>c.c===s.i);h=`<h2>${n.n}</h2><p class="meta">${n.f}　${a.length} 项，从 ${G.year(a[0]?Math.min(...a.map(c=>c.yy)):0)} 开始</p><p class="txt">${n.d}。</p><h3>按年份</h3><ul class="list">${a.sort((x,y)=>x.yy-y.yy).map(c=>item(c)).join('')}</ul>`}
    else{const o=s.o;h=`<h2>${esc(o.n)}</h2>`+(s.t==='E'?`<p class="meta">${o.y0<1000?'古代':o.y0+' 年'} 到 ${o.y1} 年，${esc(o.who)}</p><p class="txt">${esc(o.txt)}</p><p class="meta">形核理论说，太小的晶核会重新化掉。这一颗就是。</p>`:`<p class="meta">问题提出于 ${o.y0} 年前后</p><p class="txt">${esc(o.txt)}</p><p class="meta">还在熔体里，没有凝固。</p>`)}}
  else if(S.tab===3)h=`<p class="txt">十二条走法，一站一站带着看。</p>`+JY.R.map((r,i)=>`<button class="route" data-r="${i}"><b>${r[0]}</b><span>${r[1]} ${r[2].length} 站</span></button>`).join('');
  else h=`<h2>怎么看这张图</h2><p class="txt">一颗晶粒是一种材料、一条道理、一门工艺或一件仪器，在出现的那一年形核，然后长大，碰到邻居就停。晶粒的大小看后来有多少东西建在它上面。</p>
    <h3>底纹</h3><p>每一国的底纹，是那类材料在显微镜下常见的样子：钢铁是珠光体，耐热是高温合金里的小方块，塑料是偏光下的球晶，磁是磁畴，半导体是版图。全部由程序画出，是示意，不是照片。放到最大看见的原子排列也是示意；真实的晶体在“详情”里，坐标来自数据库和文献。</p>
    <h3>发亮的外圈</h3><p>还没有凝固的熔体。虚线圆圈是没有解决的问题；碎角的小片是晶胚，曾经宣布、后来不成立的发现。</p>
    <h3>来路</h3><p>“碰巧撞上”：在找别的，或者出了岔子。“一样样试”：知道要什么，靠试找到。“先想清楚再做”：先有道理或计算，再去做成。边界有时难分，按主要的一面归。</p>
    <h3>请当心</h3><p>六百一十项由人工智能（Claude）选定、写说明、连线，只抽查了一部分，没有请专家逐条核对，会有错，也一定有偏心。古代的年份是约数。“谁做的”常常只写了最有名的一两位。“建在”包括用到、启发和承接，没有再分。</p>
    <h3>连线</h3><p>点一颗晶粒：蓝线连着它靠着的，红线连着靠着它的，黑虚线是谁替下了谁。</p>`;
  p.innerHTML=h;
  $$('[data-c]',p).forEach(b=>b.onclick=()=>pick({t:'C',i:+b.dataset.c},true));$$('[data-n]',p).forEach(b=>b.onclick=()=>pick({t:'N',i:+b.dataset.n},true));$$('[data-r]',p).forEach(b=>b.onclick=()=>walk(+b.dataset.r,0));
  $$('.walk button',p).forEach(b=>b.onclick=()=>{const d=b.dataset.w;if(d==='x'){S.walk=null;restyle();tab(3);redraw();save()}else walk(S.walk.r,S.walk.k+(+d))});
  const x=$('#xt');if(x)Crystal(x).show(C[S.sel.i].cry)}
function walkbar(){if(!S.walk)return'';const r=JY.R[S.walk.r],k=S.walk.k;return`<div class="walk"><b>${r[0]}，${k+1} / ${r[2].length}</b><button data-w="-1"${k?'':' disabled'}>上一站</button><button data-w="1"${k<r[2].length-1?'':' disabled'}>下一站</button><button data-w="x" aria-label="结束">结束</button></div>`}
function walk(r,k){S.walk={r,k};if(!S.end)setT(1,true);pick({t:'C',i:JY.R[r][2][k]},true)}
function pick(s,go){S.sel=s;if(s&&s.t==='C'&&S.walk){const k=JY.R[S.walk.r][2].indexOf(s.i);if(k<0)S.walk=null;else S.walk.k=k}
  if(s&&s.t==='C'&&C[s.i].yy>S.y)setT(1,true);restyle();if(s)tab(2);else if(S.tab===2)pane();
  if(go&&s){if(s.t==='C'){const c=C[s.i];const z=S.walk?Math.max(zmin*2,Math.min(view.z,zmin*3)):Math.max(view.z,zmin*2.2);fly({x:c.x,y:c.y,z:clamp(z,zmin,8)})}else if(s.t==='N'){const n=N[s.i];fly({x:n.x,y:n.y,z:Math.min(W,H)/(n.r*2.7)})}}else redraw();save()}
/* 搜索 */
const q=$('#q'),hits=$('#hits');let hi=-1,HL=[];
q.oninput=()=>{const v=q.value.trim().toLowerCase();if(!v){hits.hidden=true;return}const sc=(c)=>c.n.toLowerCase()===v?0:c.n.toLowerCase().startsWith(v)?1:c.n.toLowerCase().includes(v)?2:(c.who||'').toLowerCase().includes(v)?3:(c.t||c.txt||'').toLowerCase().includes(v)?4:9;
  HL=[...N.map((n,i)=>[n.n===v?-1:n.n.includes(v)?1.5:9,{t:'N',i},n.n,'国']),...C.map(c=>[sc(c),{t:'C',i:c.i},c.n,G.ys(c.yy)+'　'+N[c.c].n]),...EM.concat(OP).map(o=>[sc(o),{t:o.t,o},o.n,o.t==='E'?'晶胚':'未解'])].filter(a=>a[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,30);hi=-1;
  hits.innerHTML=HL.length?HL.map((a,i)=>`<button data-i="${i}">${esc(a[2])}<span>${a[3]}</span></button>`).join(''):'<button disabled>没有找到。换个短一点的词试试</button>';hits.hidden=false;$$('button[data-i]',hits).forEach(b=>b.onclick=()=>go(+b.dataset.i))};
function go(i){hits.hidden=true;q.blur();S.walk=null;const s=HL[i][1];pick(s,true);if(s.o)fly({x:s.o.x,y:s.o.y,z:zmin*2})}
q.onkeydown=e=>{if(e.key==='Enter'&&HL.length&&!hits.hidden)go(Math.max(0,hi));if(e.key==='Escape')hits.hidden=true;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=clamp(hi+(e.key==='ArrowDown'?1:-1),0,HL.length-1);$$('button',hits).forEach((b,j)=>b.classList.toggle('on',j===hi));$$('button',hits)[hi].scrollIntoView({block:'nearest'})}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find'))hits.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.sel&&e.target.tagName!=='INPUT'){S.walk=null;pick(null)}});
/* 网址 */
function save(){const o={};if(S.walk)o.r=S.walk.r+'.'+S.walk.k;else if(S.sel)o[S.sel.t==='N'?'g':'c']=S.sel.t==='C'?C[S.sel.i].id:S.sel.t==='N'?N[S.sel.i].id:S.sel.o.id;if(!S.end&&!playing)o.y=Math.round(S.y);if(S.layer)o.l=S.layer;hash.set(o)}
function load(){const o=hash.get();if(o.l&&LAY[+o.l]){S.layer=+o.l;$$('#layer button').forEach((x,j)=>x.setAttribute('aria-pressed',S.layer===j))}restyle();if(o.y)setT(y2t(+o.y));else setT(1,true);
  if(o.r){const[r,k]=o.r.split('.').map(Number);if(JY.R[r])walk(r,clamp(k||0,0,JY.R[r][2].length-1))}else if(o.c){const e=EM.concat(OP).find(e=>e.id===o.c);if(by[o.c]!=null)pick({t:'C',i:by[o.c]},true);else if(e)pick({t:e.t,o:e})}else if(o.g){const i=N.findIndex(n=>n.id===o.g);if(i>=0)pick({t:'N',i},true)}else pane()}
new ResizeObserver(size).observe($('.field'));size();load();
if(document.fonts){document.fonts.ready.then(()=>{for(const k in tw)delete tw[k];redraw();tl()});Promise.all([document.fonts.load('400 30px "Hua You"','疆'),document.fonts.load('500 12px Hei','铜')]).then(()=>{for(const k in tw)delete tw[k];redraw();tl()}).catch(()=>{})}
window.addEventListener('hashchange',load);
window.__map={S,view,setT,redraw,C,fly,paint,pick,restyle};
})();
