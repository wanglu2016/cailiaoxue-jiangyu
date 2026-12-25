/* 晶体：在 2D 画布上画会转的原子模型。Crystal(canvas) → .show(键) */
(function(){
const R2={};
function sprite(col,r){r=Math.max(2,Math.round(r));const k=col+r;if(R2[k])return R2[k];
  const c=document.createElement('canvas');c.width=c.height=2*r+2;const g=c.getContext('2d'),m=r+1;
  const n=parseInt(col.slice(1),16),q=[n>>16,n>>8&255,n&255],mix=(t,w)=>`rgb(${q.map(v=>Math.round(v+(t-v)*w)).join()})`;
  const a=g.createRadialGradient(m-r*.35,m-r*.4,r*.05,m,m,r);a.addColorStop(0,mix(255,.82));a.addColorStop(.35,mix(255,.18));a.addColorStop(.78,mix(20,.22));a.addColorStop(1,mix(10,.55));
  g.fillStyle=a;g.beginPath();g.arc(m,m,r,0,7);g.fill();return R2[k]=c}
function build(X){
  if(X.cart)return{at:X.cart.map(a=>[a[0],[a[1],a[2],a[3]]]),box:null};
  const[a,b,c,al,be,ga]=X.cell,d=Math.PI/180,ca=Math.cos(al*d),cb=Math.cos(be*d),cg=Math.cos(ga*d),sg=Math.sin(ga*d);
  const M=[[a,0,0],[b*cg,b*sg,0],[c*cb,c*(ca-cb*cg)/sg,0]];M[2][2]=Math.sqrt(Math.max(0,c*c-M[2][0]**2-M[2][1]**2));
  const rep=l=>l>7.5?1:l>4.6?2:X.at.length>10?2:l>3.4?2:3,N=[rep(a),rep(b),rep(c)];if(X.at.length>34)N[0]=N[1]=N[2]=1;
  const at=[],seen=new Set;
  for(const[e,x,y,z]of X.at)for(let i=0;i<=N[0];i++)for(let j=0;j<=N[1];j++)for(let k=0;k<=N[2];k++){const f=[x+i,y+j,z+k];if(f[0]>N[0]+.001||f[1]>N[1]+.001||f[2]>N[2]+.001)continue;
    const p=[0,1,2].map(q=>f[0]*M[0][q]+f[1]*M[1][q]+f[2]*M[2][q]),key=p.map(v=>v.toFixed(1)).join();if(!seen.has(key)){seen.add(key);at.push([e,p])}}
  const cor=[];for(let i=0;i<8;i++){const f=[i&1?N[0]:0,i&2?N[1]:0,i&4?N[2]:0];cor.push([0,1,2].map(q=>f[0]*M[0][q]+f[1]*M[1][q]+f[2]*M[2][q]))}
  return{at,box:cor};
}
window.Crystal=function(cv,opt){
  opt=opt||{};let mol=null,ry=.6,rx=-.35,z=1,raf=0,drag=null,auto=!matchMedia('(prefers-reduced-motion:reduce)').matches,vis=true;
  const E=window.JT.E;
  function show(key){const X=window.JT.X[key];if(!X){mol=null;return}
    const m=build(X),c=[0,1,2].map(q=>{const v=(m.box||m.at.map(a=>a[1])).map(p=>p[q]);return(Math.min(...v)+Math.max(...v))/2});
    m.at.forEach(a=>a[1]=a[1].map((v,q)=>v-c[q]));if(m.box)m.box=m.box.map(p=>p.map((v,q)=>v-c[q]));
    m.R=Math.max(...m.at.map(a=>Math.hypot(...a[1])),...(m.box||[]).map(p=>Math.hypot(...p)))+1.1;
    const els=new Set(m.at.map(a=>a[0])),metal=e=>!['H','B','C','N','O','F','Si','P','S','Cl','Ge','As','Se','Te','I'].includes(e),allm=[...els].every(metal);
    m.bo=[];const n=m.at.length;let dm=1e9;if(allm)for(let i=0;i<Math.min(n,60);i++)for(let j=i+1;j<n;j++)dm=Math.min(dm,Math.hypot(...m.at[i][1].map((v,q)=>v-m.at[j][1][q])));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=m.at[i],b=m.at[j];const d=Math.hypot(a[1][0]-b[1][0],a[1][1]-b[1][1],a[1][2]-b[1][2]);
      if(allm?d<dm*1.06:(d<(E[a[0]][1]+E[b[0]][1])*1.20&&!(metal(a[0])&&metal(b[0]))&&!(a[0]===b[0]&&'OFSH'.includes(a[0]))||(key==='ice'&&d<2.95)))m.bo.push([i,j])}
    if(m.bo.length>1600)m.bo.length=1600;
    mol=m;mol.X=X;mol.solo=els.size===1;frame()}
  function frame(){
    if(!mol)return;const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2),W=r.width,H=r.height;
    if(cv.width!==Math.round(W*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    const s=Math.min(W,H)/2/mol.R*z*(mol.box?1.22:1.05),cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
    const P=p=>{const x=p[0]*cy+p[1]*sy,y=-p[0]*sy+p[1]*cy,zz=p[2];const y2=y*sx+zz*cx,z2=y*cx-zz*sx;const f=1/(1+z2/(mol.R*7));return[W/2+x*s*f,H/2-y2*s*f,z2,f]};
    const Q=mol.at.map(a=>P(a[1])),L=[];
    mol.bo.forEach(([i,j])=>L.push([(Q[i][2]+Q[j][2])/2+.01,1,i,j]));mol.at.forEach((a,i)=>L.push([Q[i][2],0,i]));
    if(mol.box){const B=mol.box.map(P);[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]].forEach(([i,j])=>L.push([(B[i][2]+B[j][2])/2,2,B[i],B[j]]))}
    L.sort((a,b)=>b[0]-a[0]);
    for(const l of L){const fog=G.clamp(.62-.45*l[0]/mol.R,.22,1);
      if(l[1]===2){g.strokeStyle=opt.dark?`rgba(255,255,255,${.35*fog})`:`rgba(24,33,42,${.34*fog})`;g.lineWidth=1;g.beginPath();g.moveTo(l[2][0],l[2][1]);g.lineTo(l[3][0],l[3][1]);g.stroke()}
      else if(l[1]===1){const a=Q[l[2]],b=Q[l[3]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;g.lineWidth=Math.max(1.4,s*.16);g.globalAlpha=fog;for(const[u,e]of[[a,l[2]],[b,l[3]]]){g.strokeStyle=shade(E[mol.at[e][0]][0]);g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(mx,my);g.stroke()}g.globalAlpha=1}
      else{const a=mol.at[l[2]],q=Q[l[2]],rr=(mol.X.cart?.42:.30*Math.pow(E[a[0]][1],.75)+.16)*s*q[3],sp=sprite(E[a[0]][0],rr);g.globalAlpha=Math.min(1,fog+.25);g.drawImage(sp,q[0]-sp.width/2,q[1]-sp.height/2);g.globalAlpha=1}}
  }
  const sh={};function shade(c){if(sh[c])return sh[c];const n=parseInt(c.slice(1),16);return sh[c]='rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*.72)).join()+')'}
  let last=0;function tick(t){raf=requestAnimationFrame(tick);if(!mol||drag||!auto||!vis||document.hidden)return;if(t-last<33)return;last=t;ry+=.0085;frame()}
  raf=requestAnimationFrame(tick);
  if(window.IntersectionObserver)new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
  cv.style.touchAction='pan-y';cv.style.cursor='grab';
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-drag[0])*.011;rx+=(e.clientY-drag[1])*.011;rx=G.clamp(rx,-1.6,1.6);drag=[e.clientX,e.clientY];auto=false;frame()});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
  cv.addEventListener('wheel',e=>{e.preventDefault();z=G.clamp(z*Math.exp(-e.deltaY*.0012),.6,4);frame()},{passive:false});
  return{show,frame,get key(){return mol&&mol.X}};
};
/* 图例：这种晶体里的元素和颜色 */
window.crystalLegend=key=>{const X=JT.X[key];if(!X)return'';const s=[...new Set((X.at||X.cart).map(a=>a[0]))];return s.map(e=>`<span class="el"><i style="background:${JT.E[e][0]}"></i>${e}</span>`).join('')};
})();
