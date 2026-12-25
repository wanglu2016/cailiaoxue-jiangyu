/* 结构：元素配对矩阵、周期表、晶体、空间群 */
(function(){
const{$,$$,clamp,hash,esc}=G,D=window.JG,E=D.els,n=E.length,ZH='氢氦锂铍硼碳氮氧氟氖钠镁铝硅磷硫氯氩钾钙钪钛钒铬锰铁钴镍铜锌镓锗砷硒溴氪铷锶钇锆铌钼锝钌铑钯银镉铟锡锑碲碘氙铯钡镧铈镨钕钷钐铕钆铽镝钬铒铥镱镥铪钽钨铼锇铱铂金汞铊铅铋钋砹氡钫镭锕钍镤铀镎钚';
const SG=q=>esc(q).replace(/_(\d)/g,'<sub>$1</sub>');const zh=i=>[...ZH][D.Z[i]-1],ix=(i,j)=>{if(i>j)[i,j]=[j,i];return i*n-(i*(i+1))/2+j-i-1};
const RAMP=[[255,255,255],[241,220,154],[217,160,43],[166,90,42],[122,63,134],[42,95,168],[24,33,42]];
const ramp=t=>{t=clamp(t,0,1)*(RAMP.length-1);const i=Math.min(RAMP.length-2,Math.floor(t)),f=t-i;return RAMP[i].map((v,k)=>Math.round(v+(RAMP[i+1][k]-v)*f))};
const lg=v=>v?(.10+.90*Math.log(v)/Math.log(1856)):0;
const met=[[42,95,168],[217,224,230],[217,122,43]];const mc=r=>{const t=r*2,i=t<1?0:1;return met[i].map((v,k)=>Math.round(v+(met[i+1][k]-v)*(t-i)))};
let S={o:0,c:0,a:E.indexOf('Fe'),b:E.indexOf('C')},ord,pos;
function order(){ord=[...Array(n).keys()];if(!S.o)ord.sort((a,b)=>D.mend[a]-D.mend[b]);pos=[];ord.forEach((e,i)=>pos[e]=i)}
const cv=$('#mx');let hov=null,buf=null;
function cell(i,j){const k=ix(i,j),c=D.cnt[k];if(!c)return null;return S.c?mc(D.met[k]/c):ramp(lg(c))}
function base(){const s=document.createElement('canvas');s.width=s.height=n;const g=s.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;const c=x===y?[24,33,42]:cell(ord[x],ord[y])||[252,253,253];im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}g.putImageData(im,0,0);buf=s}
let M={};
function draw(){const{g,w,h}=G.canvas(cv);if(!w)return;const m=w<500?15:22,s=(w-m)/n;M={m,s};g.fillStyle='#fff';g.fillRect(0,0,w,h);g.imageSmoothingEnabled=false;g.drawImage(buf,m,m,s*n,s*n);
  g.font=`${clamp(s*.95,6,10.5)}px Hei,sans-serif`;g.fillStyle='#4d5b67';g.textAlign='center';g.textBaseline='middle';const st=s<7?(s<5?5:2):1;for(let i=0;i<n;i++){if(i%st)continue;const e=E[ord[i]];g.fillText(e,m+(i+.5)*s,m/2+(st===1&&i%2?4:-3)*(s<11?1:0));g.textAlign='right';g.fillText(e,m-3,m+(i+.5)*s);g.textAlign='center'}
  const box=(a,b,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;for(const[x,y]of[[pos[a],pos[b]],[pos[b],pos[a]]])g.strokeRect(m+x*s-1,m+y*s-1,s+2,s+2)};
  const cross=(a,c)=>{g.strokeStyle=c;g.lineWidth=1.2;g.strokeRect(m,m+pos[a]*s,s*n,s);g.strokeRect(m+pos[a]*s,m,s,s*n)};
  if(S.a!=null)cross(S.a,'rgba(255,122,28,.95)');if(S.b!=null){cross(S.b,'rgba(255,122,28,.5)');box(S.a,S.b,'#ff7a1c',3)}if(hov)box(hov[0],hov[1],'#18212a',2)}
function at(e){const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-M.m)/M.s),y=Math.floor((e.clientY-r.top-M.m)/M.s);return x>=0&&y>=0&&x<n&&y<n?[ord[x],ord[y]]:null}
cv.addEventListener('pointermove',e=>{const p=at(e);hov=p&&p[0]!==p[1]?p:null;draw();if(!p){G.tip();return}const[a,b]=p;if(a===b){G.tip(`<b>${zh(a)} ${E[a]}</b><br>出现在 ${D.ec[a].toLocaleString()} 种晶体里`,e.clientX,e.clientY);return}const c=D.cnt[ix(a,b)];G.tip(`<b>${zh(a)}和${zh(b)}</b><br>${c?`在 ${c} 种晶体里见过面`:'从没见过面'}`,e.clientX,e.clientY)});
cv.addEventListener('pointerleave',()=>{hov=null;G.tip();draw()});cv.addEventListener('click',e=>{const p=at(e);if(!p)return;S.a=p[0];S.b=p[0]===p[1]?null:p[1];all()});
/* 周期表 */
const cells=[];(()=>{const pt=$('#pt');let h='';for(let i=0;i<n;i++){const Z=D.Z[i];let r=D.row[i],c=D.col[i];if(Z>=57&&Z<=70){r=9;c=Z-57+3}else if(Z>=89&&Z<=102){r=10;c=Z-89+3}else if(Z===71)c=3;h+=`<button data-i="${i}" style="grid-row:${r>7?r-1:r};grid-column:${c}" title="${zh(i)}" aria-pressed="false">${E[i]}</button>`}pt.innerHTML=h;$$('button',pt).forEach(b=>{cells[+b.dataset.i]=b;b.onclick=()=>{const i=+b.dataset.i;if(S.b==null&&S.a!==i&&S.a!=null)S.b=i;else{S.a=i;S.b=null}all()}})})();
function table(){cells.forEach((b,i)=>{let t,c;if(i===S.a||i===S.b){b.style.background='#ff7a1c';b.style.color='#18212a'}else{c=S.a==null?0:D.cnt[ix(S.a,i)];const q=c?ramp(lg(c)):[250,251,251];b.style.background=`rgb(${q})`;b.style.color=(q[0]*.3+q[1]*.59+q[2]*.11)<125?'#fff':'#18212a'}b.setAttribute('aria-pressed',i===S.a||i===S.b)})}
function crys(s){const[f,g,p]=s.split('|');return`<li><b>${G.sub(f)}</b><span>${+g<.01?'金属':'能隙 '+g+' 电子伏'}，${SG(D.sg[p-1][2])}</span></li>`}
const REL=[['化学式',null]];
function info(){const a=S.a,b=S.b;let h='';if(b==null){const L=[...Array(n).keys()].filter(i=>i!==a).map(i=>[D.cnt[ix(a,i)],i]).sort((x,y)=>y[0]-x[0]),z=L.filter(l=>!l[0]);
    h=`<h2>${zh(a)}　${E[a]}</h2><p>${D.ec[a].toLocaleString()} 种晶体里有它，其中 ${Math.round(100*D.em[a]/D.ec[a])}% 是金属。最常见的伙伴：</p><div class="fr">${L.slice(0,10).map(l=>`<button data-b="${l[1]}">${zh(l[1])} ${l[0]}</button>`).join('')}</div>`+(z.length?`<p style="margin-top:14px">从没见过面的有 ${z.length} 种：</p><div class="fr">${z.slice(0,40).map(l=>`<button data-b="${l[1]}">${zh(l[1])}</button>`).join('')}${z.length>40?'<span>……</span>':''}</div>`:'<p style="margin-top:14px">其余 88 种元素，它全都见过。</p>')+'<p class="note" style="margin-top:14px">再点一种元素，看这两种在一起的晶体。</p>'}
  else{const k=ix(a,b),c=D.cnt[k];h=`<h2>${zh(a)}和${zh(b)}</h2>`;if(c)h+=`<p>在 ${c.toLocaleString()} 种晶体里见过面，其中 ${D.bin[k]} 种只有它们俩。${Math.round(100*D.met[k]/c)}% 是金属。最简单的几种：</p><ul>${D.ex[k].split(';').map(crys).join('')}</ul>`;
    else h+=`<p>在这份名单里从没见过面。要么互相嫌弃，要么一方太稀少、太不稳定，没有人试，或者试了没有长出晶体。</p>`}
  $('#info').innerHTML=h;$$('#info [data-b]').forEach(q=>q.onclick=()=>{S.b=+q.dataset.b;all()})}
function bar(){if(S.c)$('#bar').innerHTML='不导电<canvas id="bc"></canvas>金属';else $('#bar').innerHTML='1 种<canvas id="bc"></canvas>1,856 种（锂和氧）';const c=$('#bc');c.width=220;c.height=12;const g=c.getContext('2d');for(let i=0;i<220;i++){g.fillStyle=`rgb(${S.c?mc(i/219):ramp(.10+.9*i/219)})`;g.fillRect(i,0,1,12)}}
function all(){order();base();draw();table();info();bar();hash.set({e:E[S.a]+(S.b!=null?'-'+E[S.b]:''),x:S.x})}
$$('#ord button').forEach((b,i)=>b.onclick=()=>{S.o=i;$$('#ord button').forEach((q,j)=>q.setAttribute('aria-pressed',i===j));all()});
$$('#col button').forEach((b,i)=>b.onclick=()=>{S.c=i;$$('#col button').forEach((q,j)=>q.setAttribute('aria-pressed',i===j));all()});
/* 晶体 */
const X=JT.X,keys=Object.keys(X),view=Crystal($('#xt'));
$('#names').innerHTML=keys.map(k=>`<button data-k="${k}" aria-pressed="false">${X[k].n}</button>`).join('');
function show(k){S.x=k;const x=X[k];view.show(k);$$('#names button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$('#xi').innerHTML=`<div><b>${x.n}</b>${G.sub(x.f)}</div><div>${x.t?x.t+'。':''}</div><div style="margin-top:4px">${crystalLegend(k)}<span style="color:var(--ink3);font-size:13px">${x.sg?`空间群 ${x.sg}，${SG(D.sg[x.sg-1][2])}。`:''}坐标：${/^mp/.test(x.id)?'Materials Project '+x.id:x.id}</span></div>`}
$$('#names button').forEach(b=>b.onclick=()=>{show(b.dataset.k);hash.set({e:E[S.a]+(S.b!=null?'-'+E[S.b]:''),x:S.x})});
/* 空间群 */
const SYS=[['三斜',1,2],['单斜',3,15],['正交',16,74],['四方',75,142],['三方',143,167],['六方',168,194],['立方',195,230]],mx=Math.max(...D.sg.map(s=>s[1]));
$('#sg').innerHTML=SYS.map(([t,a,b])=>`<div class="sgr"><span>${t}</span><div>${D.sg.slice(a-1,b).map(s=>{const c=s[1]?ramp(.08+.92*Math.log(s[1])/Math.log(mx)):[255,255,255];return`<button data-s="${s[0]}" aria-pressed="false" style="background:rgb(${c});color:${(c[0]*.3+c[1]*.59+c[2]*.11)<125?'#fff':'#4d5b67'}" title="${esc(s[2])}">${s[0]}</button>`}).join('')}</div></div>`).join('');
function sg(k){const s=D.sg[k-1];$$('#sg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===k));$('#sgi').innerHTML=`<b>第 ${k} 号，${SG(s[2])}</b>　${s[1]?`${s[1].toLocaleString()} 种晶体用它，占 ${(100*s[1]/D.N).toFixed(s[1]>450?0:2)}%。比如 ${s[3].split(';').slice(0,10).map(G.sub).join('、')}。`:'这份名单里没有一种晶体用它。'}`}
$$('#sg button').forEach(b=>b.onclick=()=>sg(+b.dataset.s));
function load(){const h=hash.get();if(h.e){const[a,b]=h.e.split('-');if(E.includes(a)){S.a=E.indexOf(a);S.b=E.includes(b)?E.indexOf(b):null}}S.x=X[h.x]?h.x:'ybco';all();show(S.x)}
load();sg(225);new ResizeObserver(()=>draw()).observe(cv);if(document.fonts)document.fonts.ready.then(draw);window.addEventListener('hashchange',load);
})();
