/* 各页共用：页眉、提示框、小工具 */
(function(){
  const PAGES=[['index.html','疆域'],['jiegou.html','结构'],['gongyi.html','工艺'],['xingzhi.html','性质'],['jixian.html','极限'],['dutu.html','读图']];
  const here=(location.pathname.split('/').pop()||'index.html');
  const h=document.querySelector('.top');
  if(h)h.innerHTML='<a class="brand" href="index.html">材料学疆域图</a><nav class="nav" aria-label="页面">'+PAGES.map(([f,n])=>`<a href="${f}"${f===here?' aria-current="page"':''}>${n}</a>`).join('')+'</nav><a class="src" href="https://github.com/wanglu2016/cailiaoxue-jiangyu">源码与数据</a>';
  const f=document.querySelector('.foot');
  if(f)f.innerHTML+='<span>文字与数据整理 CC BY 4.0，代码 MIT</span><a href="https://github.com/wanglu2016/cailiaoxue-jiangyu/issues">指出错误</a><a href="https://github.com/wanglu2016/zhishi-jiangyu">同一系列：人类知识疆域图</a>';
  const cur=document.querySelector('.nav a[aria-current]');if(cur&&cur.parentNode.scrollWidth>cur.parentNode.clientWidth)cur.parentNode.scrollLeft=cur.offsetLeft-60;
  let tip;
  const G=window.G={
    $:(s,r)=>(r||document).querySelector(s),
    $$:(s,r)=>[...(r||document).querySelectorAll(s)],
    esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
    clamp:(x,a,b)=>x<a?a:x>b?b:x,
    lerp:(a,b,t)=>a+(b-a)*t,
    year:y=>y<=-1e6?(-y/1e4).toLocaleString('zh-CN')+' 万年前':y<=-10000?(Math.round(-y/1000)/10).toString().replace(/\.0$/,'')+' 万年前':y<0?'前 '+(-y)+' 年':y+' 年',
    ys:y=>y<=-1e6?Math.round(-y/1e4)+'万年前':y<=-10000?(Math.round(-y/1000)/10)+'万年前':y<0?'前'+(-y):''+y,
    tip(html,x,y){
      if(!tip){tip=document.createElement('div');tip.className='tip';document.body.appendChild(tip)}
      if(!html){tip.classList.remove('on');return}
      tip.innerHTML=html;tip.classList.add('on');
      const w=tip.offsetWidth,hh=tip.offsetHeight;
      tip.style.left=Math.max(6,Math.min(innerWidth-w-6,x+14))+'px';
      tip.style.top=(y+18+hh>innerHeight?y-hh-12:y+18)+'px';
    },
    sub:f=>f.replace(/(\d+(\.\d+)?)/g,'<sub>$1</sub>'),
    canvas(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return{g,w:r.width,h:r.height,d}},
    hash:{get(){const o={};location.hash.slice(1).split('&').forEach(s=>{const i=s.indexOf('=');if(i>0)o[s.slice(0,i)]=decodeURIComponent(s.slice(i+1))});return o},
      set(o){const s=Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');history.replaceState(null,'',s?'#'+s:location.pathname+location.search)}},
  };
})();
