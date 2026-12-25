/* 金相：用 WebGL2 画一块正在凝固的材料。
   每座城是一颗晶粒，从晶核往外长，碰到邻居就停；每个国有自己的显微组织，全部是算出来的纹理，没有图片。
   放得够大，组织淡去，露出原子。 */
(function(){
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec2 a_p;layout(location=1) in vec3 a_e;
uniform sampler2D u_d;uniform vec4 u_v;uniform vec2 u_r;
out vec2 v_w;out float v_e;flat out float v_k;flat out vec4 d0;flat out vec4 d1;flat out vec4 d2;
void main(){int i=int(a_e.z+.5);d0=texelFetch(u_d,ivec2(i,0),0);d1=texelFetch(u_d,ivec2(i,1),0);d2=texelFetch(u_d,ivec2(i,2),0);
 v_w=a_p;v_e=a_e.x;v_k=a_e.y;vec2 s=(a_p-u_v.xy)*u_v.z/u_r*2.;gl_Position=vec4(s.x,-s.y,0,1);}`;
const COM=`#version 300 es
precision highp float;precision highp int;
uniform vec4 u_v;uniform vec2 u_r;uniform float u_t;uniform float u_heat;
#define PI 3.14159265
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
`;
const BG=COM+`out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x-.5*u_r.x,.5*u_r.y-gl_FragCoord.y)/u_v.z+u_v.xy;
 vec2 q=p*.0042;float a=fb(q*1.3+vec2(3.1,1.7)),b=fb(q*1.3+vec2(8.3,2.8)+a);float f=fb(q*2.1+2.4*vec2(a,b));
 float vein=smoothstep(.06,.0,abs(f-.5));float g=fb(q*9.+f*3.);
 float r=length((p-vec2(820.,500.))/vec2(1150.,820.));
 float T=clamp(u_heat*.66+.46*(f-.12)+.12*(g-.5)+.20*vein-.16*smoothstep(.75,1.8,r),0.,1.25);
 vec3 c=mix(vec3(.30,.075,.035),vec3(.62,.16,.035),smoothstep(.10,.38,T));c=mix(c,vec3(.93,.38,.06),smoothstep(.32,.62,T));
 c=mix(c,vec3(1.,.66,.20),smoothstep(.58,.92,T));c=mix(c,vec3(1.,.93,.72),smoothstep(.90,1.2,T));o=vec4(c,1);}`;
const FS=COM+`in vec2 v_w;in float v_e;flat in float v_k;flat in vec4 d0;flat in vec4 d1;flat in vec4 d2;out vec4 o;
uniform vec3 u_c[81];uniform float u_mode;
float aa(float d,float w){return smoothstep(w,-w,d);}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);vec2 mr=vec2(0),mg=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(i+g)*.86+.07-f;float d=dot(r,r);if(d<a){a=d;id=i+g;mr=r;mg=g;}}
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+h2(i+g)*.86+.07-f;if(dot(mr-r,mr-r)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
 return vec3(sqrt(a),b,h1(id*1.7+3.));}
vec2 hexc(vec2 p,out vec2 id){vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,.866))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);
 if(dot(h.xy,h.xy)<dot(h.zw,h.zw)){id=c.xy;return h.xy;}id=c.zw+.5;return h.zw;}
float lab(vec2 p,float seed){float s=0.;for(int i=0;i<9;i++){float a=float(i)*.698+h1(vec2(seed,float(i)))*.5;s+=cos(dot(p,vec2(cos(a),sin(a)))+h1(vec2(float(i),seed+7.))*6.283);}return s*.33;}
/* 返回 x：在暗、亮两色之间的位置；y：第三色的份量；z：浮雕 */
vec3 micro(int k,vec2 w,vec2 q,float ang,float sd,float px){
 vec2 p=ro(ang)*q,m=ro(ang)*w;float x=.6,y=0.,z=0.;float e;
 if(k==0){ /* 枝晶 */ float s=20.;float i=floor(p.x/s);float u=p.x-(i+.5)*s;float g=h1(vec2(i,sd));float v=p.y+g*30.;
  float stem=abs(u)-1.5;float r=5.4;float j=fract(v/r+(u>0.?.0:.5))-.5;float arm=abs(j)*r-(1.9-abs(u)*.13);float d=min(stem,arm);float t=abs(fract(u/2.6)-.5)*2.6-.5;d=min(d,max(t,abs(j)*r-2.5));
  x=mix(.95,.16,smoothstep(-.6,1.1,d));z=-d*.12;y=smoothstep(1.,2.4,d)*.5;}
 else if(k==1){ /* 珠光体 */ vec3 v=vor(w*.036+sd);float a=v.z*6.283;vec2 r=ro(a)*w;float b=ns(w*.05+9.)*3.;float l=sin(r.x*1.55+b*2.2+.7*sin(r.y*.22));float f=step(.80,v.z);
  x=mix(.5+.5*smoothstep(-.35,.55,l),.98,f);x=mix(x,.08,aa(v.y-.018,.016));y=(1.-f)*smoothstep(.2,-.7,l)*.7;}
 else if(k==2){ /* γ′ 小方块 */ vec2 c=floor(p/9.5+.5),f=p-c*9.5;f+= (h2(c+sd)-.5)*1.4;float g=3.5+.5*h1(c);vec2 a=abs(f)-g+1.1;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-1.1;
  x=mix(.92,.18,smoothstep(-.4,.5,d));z=(f.x+f.y)*.03*step(d,0.);y=smoothstep(0.,.9,d)*.6;}
 else if(k==3){ /* 熔池鱼鳞 */ float cx=27.,cy=9.5,R=17.;float r0=floor(m.y/cy);float hitv=0.;for(int j=3;j>=-3;j--){float rr=r0+float(j);float ox=mod(rr,2.)*.5;float ix=floor(m.x/cx+ox);vec2 c=vec2((ix+.5-ox)*cx,rr*cy);vec2 dd=m-c;dd.x*=.92;float d=length(dd)-R*(.94+.12*h1(vec2(ix,rr)));if(d<0.&&hitv<.5){hitv=1.;float t=h1(vec2(rr,ix)+sd*0.);x=.52+.36*t;x+=.10*sin(length(dd)*1.15);x-=.20*smoothstep(-6.,0.,d);x=mix(x,.03,aa(-d-.42,.55));z=d*.012;y=step(.8,t)*.25;}}}
 else if(k==4){ /* 等轴晶粒和气孔 */ vec3 v=vor(w*.085+sd);x=.5+.5*v.z;x=mix(x,.12,aa(v.y-.035,.03));vec3 u=vor(w*.05+31.);float po=aa(u.x-.09,.03)*step(.55,u.z);y=po*.9;x=mix(x,.0,po);z=v.z*.2;}
 else if(k==5){ /* 玻璃的贝壳状断口 */ float d=length(q+vec2(40.,30.)*(sd-.5));float r=sin(d*.42+2.*ns(q*.03)+.0009*d*d);float a=atan(q.y,q.x);x=.68+.17*r*smoothstep(70.,5.,d)+.13*ns(q*.03+3.);float h=abs(sin(a*17.+3.*ns(vec2(a*4.,2.))))*smoothstep(20.,60.,d);x-=.10*h;z=.4*r;}
 else if(k==6){ /* 骨料与浆体 */ vec3 v=vor(w*.048+sd);float r=v.y-.075-.05*ns(w*.12);float s=ns(w*.55);x=mix(.38+.18*s,.55+.45*v.z+.10*(ns(w*.3)-.5),smoothstep(-.012,.02,r));y=smoothstep(.02,-.01,r)*.35+step(.8,v.z)*smoothstep(0.,.03,r)*.45;z=r*1.6;}
 else if(k==7){ /* 蜂窝 */ vec2 id;vec2 h=hexc(p/8.2,id);h=abs(h);float d=.5-max(h.x,dot(h,vec2(.5,.866)));x=mix(.96,.34+.10*h1(id),smoothstep(.02,.085,d));y=smoothstep(.10,.5,d)*.55;}
 else if(k==8){ /* 准周期：五个方向的波叠在一起 */ float s=0.;for(int i=0;i<5;i++){float a=float(i)*PI/5.+ang;s+=cos(dot(w,vec2(cos(a),sin(a)))*.92);}s/=5.;x=.30+.62*smoothstep(-.42,.62,s);y=smoothstep(-.28,-.6,s)*.8+0.;x+=.22*smoothstep(.72,1.,s);}
 else if(k==9){ /* 滑移线与蚀坑 */ float a=abs(fract(p.x/7.+.25*ns(p*.05))-.5)*7.;float b=abs(fract((p.x*.5+p.y*.866)/11.)-.5)*11.;x=.80-.42*aa(a-.5,.5)-.26*aa(b-.45,.5)*step(.45,ns(p*.03+5.));vec2 id;vec2 h=hexc(p/19.,id);float on=step(.52,h1(id+sd));h*=19.;h.y+=.6;float t=max(abs(h.x)*.866+h.y*.5,-h.y)-1.7;float in1=aa(t,.4)*on;x=mix(x,.10,in1);y=in1*.7;z=in1*h.x*.2;}
 else if(k==10){ /* 旋节分解 */ float l=lab(w*.60,sd*40.);x=.5+.46*smoothstep(-.28,.28,l);y=smoothstep(.1,-.7,l)*.45;z=l*.25;}
 else if(k==11){ /* 菊池花样 */ x=.46+.22*exp(-dot(q,q)*.0009);for(int i=0;i<7;i++){float a=float(i)*.449+ang+h1(vec2(sd,float(i)))*.3;float w0=2.2+4.*h1(vec2(float(i),sd));float d=abs(dot(q,vec2(cos(a),sin(a)))-18.*(h1(vec2(float(i),sd+4.))-.5));x+=.17*aa(d-w0,.7)-.20*aa(abs(d-w0)-.35,.45);}y=smoothstep(.45,.15,x)*.5;}
 else if(k==12){ /* 有限元网格 */ float s=15.;vec2 t=mat2(1.,0.,-.57735,1.1547)*p/s;vec2 i=floor(t),f=fract(t);float up=step(1.,f.x+f.y);vec2 c=i+.33+up*.34;float hv=ns(c*.55+sd*9.);x=.35+.65*hv;y=smoothstep(.62,.95,hv)*.55;float d=min(min(min(f.x,f.y),min(1.-f.x,1.-f.y)),abs(f.x+f.y-1.)*.8);x=mix(.02,x,smoothstep(.012,.05,d));}
 else if(k==13){ /* 木材细胞 */ float cy=5.4;float r=floor(p.y/cy);float xx=p.x/9.5+h1(vec2(r,sd))*7.;vec2 f=vec2((fract(xx)-.5)*9.5,(fract(p.y/cy)-.5)*cy);float ring=.5+.5*sin(p.y*.085+sd*6.);vec2 a=abs(f)-vec2(3.6,1.5-.75*ring)+1.;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-1.;x=mix(.30,.92-.12*ring,smoothstep(-.35,.5,d));y=smoothstep(.0,-1.2,d)*.7;float ray=aa(abs(fract(p.x/46.)-.5)*46.-1.1,.5);x=mix(x,.78,ray);y*=1.-ray;}
 else if(k==14){ /* 球晶：偏光下的黑十字 */ vec2 g=w*.034+sd*3.;vec2 i=floor(g),f=fract(g);float b=9.;vec2 mr=vec2(0);vec2 id=i;for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 gg=vec2(xx,yy),r=gg+h2(i+gg)-f;float d=dot(r,r);if(d<b){b=d;mr=r;id=i+gg;}}float a=atan(mr.y,mr.x);float cr=sin(2.*a+.25*(ns(mr*8.+id*5.)-.5));cr*=cr;float rr=sqrt(b)*29.;float bd=.5+.5*sin(rr*1.35);x=.10+.85*cr*(.62+.38*bd);y=step(0.,sin(2.*a))*cr*.75;}
 else if(k==15){ /* 纤维截面 */ vec2 id;vec2 h=hexc(p/8.8,id);h+=(h2(id+sd)-.5)*.16;float d=length(h)-.385-.03*h1(id);x=mix(.95-.35*length(h),.12+.08*ns(p*.5),smoothstep(-.03,.05,d));z=-(h.x+h.y)*.5*step(d,0.);y=smoothstep(.0,.06,d)*.5;}
 else if(k==16){ /* 珍珠母的砖 */ float yy=p.y+1.6*sin(p.x*.07+sd*6.)+.9*sin(p.x*.19);float r=floor(yy/4.6);float xx=p.x/21.+h1(vec2(r,sd))*3.+ns(vec2(r*.7,p.y*.0))*.3;vec2 f=vec2((.5-abs(fract(xx)-.5))*21.,(.5-abs(fract(yy/4.6)-.5))*4.6);float d=min(f.x,f.y);float c=h1(vec2(floor(xx),r));x=mix(.10,.62+.38*c,smoothstep(.18,.75,d));y=step(.72,c)*.30;z=(fract(yy/4.6)-.5)*.35;}
 else if(k==17){ /* 向列相的刷子 */ vec2 g=w*.026+sd;float a=PI*1.9*(ns(g)+.5*ns(g*2.1+4.));float b=sin(2.*a+ang);x=.08+.88*b*b;y=smoothstep(.3,1.,sin(4.*a))*.6*b*b;}
 else if(k==18){ /* 版图 */ vec2 c=floor(p/22.);float t=h1(c+sd);vec2 f=fract(p/22.);x=.72;if(t<.42){float n=6.;float l=fract((t<.21?f.x:f.y)*n);x=mix(.35,.92,step(.45,l));}else if(t<.72){vec2 s=floor(f*5.);float u=h1(s+c*7.);x=.35+.6*u;y=step(.82,u);vec2 g=fract(f*5.);x=mix(x,.95,step(.84,max(g.x,g.y)));}else{vec2 s=floor(f*vec2(9.,4.));x=.45+.4*h1(s+c*3.);y=step(.9,h1(s+c))*1.;}vec2 g=min(f,1.-f)*22.;x=mix(.98,x,smoothstep(.7,1.2,min(g.x,g.y)));}
 else if(k==19){ /* 迷宫磁畴 */ float l=lab(w*.92+vec2(2.*ns(w*.04)),sd*17.+3.);x=smoothstep(-.10,.10,l)*.86+.08;y=(1.-smoothstep(-.2,0.,l))*.25;}
 else if(k==20){ /* 磁通格子 */ vec2 id;vec2 h=hexc((p+1.8*vec2(ns(p*.04),ns(p*.04+7.)))/10.5,id);float d=length(h);x=.18+.55*exp(-d*d*26.)+.13*(.5+.5*cos(d*20.));y=exp(-d*d*42.)*.95;}
 else if(k==21){ /* 人字形电畴 */ float s=17.;float b=floor(m.x/s);float u=fract(m.x/s);float dir=mod(b,2.)*2.-1.;float l=fract((m.y+dir*(u-.5)*s)/6.2);x=mix(.28,.94,smoothstep(.44,.5,l)*smoothstep(1.,.94,l));y=(1.-smoothstep(.4,.5,l))*.4;x=mix(x,.05,aa(min(u,1.-u)*s-.35,.5));}
 else if(k==22){ x=.5;}
 else if(k==23){ /* 电极颗粒 */ vec3 v=vor(w*.036+sd);vec2 g=w*.036+sd;float r=v.x;vec3 u=vor(w*.16+3.);float in1=smoothstep(.03,.055,v.y);x=mix(.10,.42+.5*u.z,in1);x=mix(x,.16,in1*aa(u.y-.05,.05));x=mix(x,.05,in1*aa(abs(v.y-.16)-.006,.01)*step(.4,v.z)*.7);y=(1.-in1)*.8;}
 else if(k==24){ /* 绒面硅的小金字塔 */ float b=-9.;vec2 br=vec2(0);vec2 g=p/15.;vec2 i=floor(g);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 c=i+vec2(xx,yy);vec2 r=g-c-h2(c+sd);float s=.65+.6*h1(c+2.);float ht=s-max(abs(r.x),abs(r.y));if(ht>b){b=ht;br=r;}}
  float f=abs(br.x)>abs(br.y)?(br.x>0.?.30:.92):(br.y>0.?.52:.72);x=f+.10*b;y=(f<.4?.35:0.);}
 else if(k==25){ /* 有序孔 */ vec2 id;vec2 h=hexc(p/11.5,id);float d=length(h)-.34;x=mix(.12,.95,smoothstep(-.03,.04,d));y=smoothstep(.02,-.25,d)*.75;x-=.12*smoothstep(.12,.0,d)*step(0.,d);z=(h.x+h.y)*.4*smoothstep(-.06,.06,d);vec2 id2;vec2 h3=hexc(p/11.5+vec2(.5,.2887),id2);float e2=length(h3)-.09;x=mix(x,.30,aa(e2,.03));}
 else { /* 摩尔条纹 */ float a=0.,b=0.;for(int i=0;i<3;i++){float t=float(i)*PI/3.;a+=cos(dot(p,vec2(cos(t),sin(t)))*1.30);float t2=t+.16;b+=cos(dot(p,vec2(cos(t2),sin(t2)))*1.30);}a=a/3.;b=b/3.;float s=a+b;x=.42+.40*smoothstep(-.4,1.2,s)+.1*a;y=smoothstep(.9,1.8,s)*.55+smoothstep(-.3,-.95,s)*.35;}
 return vec3(x,y,z);}
/* 原子：放大以后才看得见 */
vec3 atoms(int k,vec2 q,float ang,vec3 A,vec3 B,vec3 bg,float px){
 vec2 p=ro(ang)*q/3.6;vec3 c=bg;float w=px/3.6;float d;vec2 id;int t=int(mod(float(k),9.));
 if(k==5||k==17){ /* 没有秩序 */ vec3 v=vor(p*.82);float r=v.x/.82;vec3 K=v.z>.62?B:A;float R=v.z>.62?.33:.46;float sh=1.-.55*r/R;c=mix(c,K*(.55+.75*sh),aa(r-R,w));return c;}
 if(k==14||k==13||k==16){ /* 长链 */ float row=floor(p.y/1.15);float yy=(fract(p.y/1.15)-.5)*1.15;float x=p.x+h1(vec2(row,2.))*9.;float i=floor(x/.62);for(int j=-1;j<=1;j++){float n=i+float(j);vec2 c0=vec2((n+.5)*.62,(mod(n,2.)-.5)*.34);float r=length(vec2(x,yy)-c0);vec3 K=mod(n,k==14?99.:5.)<1.?B:A;c=mix(c,K*(1.25-.95*r),aa(r-.37,w));}return c;}
 if(k==7||k==26||k==15){ /* 蜂窝：两个原子一格 */ vec2 h=hexc(p*.72,id);float b=9.;for(int j=0;j<6;j++){float a=float(j)*PI/3.+PI/6.;vec2 v=vec2(cos(a),sin(a))*.5773;float r=length(h-v);if(r<b)b=r;}vec2 hh=abs(h);float ed=abs(.5-max(hh.x,dot(hh,vec2(.5,.866))));c=mix(c,mix(A,vec3(1),.35)*.8,aa(ed-.045,w*.7));c=mix(c,A*(1.3-1.9*b),aa(b-.215,w*.7));return c;}
 if(k==4||k==21||k==20||k==23||k==24||k==6){ /* 两种原子一个隔一个 */ vec2 g=p*.72;vec2 i=floor(g+.5);vec2 f=g-i;float pr=mod(i.x+i.y,2.);float R=pr<.5?.47:.31;vec3 K=pr<.5?A:B;d=length(f);c=mix(c,K*(1.28-1.35*d),aa(d-R,w*.7));return c;}
 if(k==18||k==8||k==22){ /* 哑铃：金刚石骨架从侧面看 */ vec2 s=vec2(1.42,1.);vec2 g=p/s;float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 f=vec2((fract(g.x)-.5)*s.x,(fract(g.y)-.5)*s.y);float a=length(f-vec2(0.,.17)),b=length(f+vec2(0.,.17));c=mix(c,A*(1.25-1.4*a),aa(a-.27,w));c=mix(c,B*(1.25-1.4*b),aa(b-.27,w));return c;}
 /* 最密的一层 */ vec2 h=hexc(p*.98,id);d=length(h);float al=step(.86,h1(id*1.3));vec3 K=mix(A,B,al);c=mix(c,K*(1.26-1.25*d),aa(d-.485,w));return c;}
void main(){
 vec2 q=v_w-d0.xy;float px=1./u_v.z*u_v.w;float D=length(q);float th=atan(q.y,q.x);
 int k=int(d1.x+.5);float ang=d1.y,sd=d1.z;
 float g=(u_t-d0.z)/d1.w;if(g<=0.)discard;
 float fr=1.;
 if(g<1.25){float n=(k==14||k==5||k==17||k==16||k==13)?0.:(k==7||k==4||k==23||k==26?6.:4.);
  float R=d0.w*g*(1.+(n>0.?.20*cos(n*(th-ang)):0.));R+=d0.w*.16*(ns(v_w*.16+sd*9.)-.5)*(1.25-g)+(n>0.?1.8*sin(D*1.1)*sin(th*n*3.):0.);fr=R-D;if(fr<0.)discard;}
 vec3 c0=u_c[k*3],c1=u_c[k*3+1],c2=u_c[k*3+2];
 float zoom=u_v.z/u_v.w;float at=smoothstep(4.6,8.,zoom);
 vec3 c;
 if(at<.999){vec3 m=micro(k,v_w,q,ang,sd,px);float fade=smoothstep(.34,.62,zoom);m.x=mix(.62,m.x,.45+.55*fade);m.y*=.4+.6*fade;
  if(k==22){float f=dot(q,vec2(cos(ang),sin(ang)))*.011+.95*fb(v_w*.016+sd)+sd;vec3 r=.5+.5*cos(6.283*(f*vec3(1.,1.10,1.22)*1.15+vec3(.02,.24,.50)));c=mix(vec3(.97,.94,.90),r,.36);float ln2=abs(fract(f*3.45)-.5);c*=.90+.10*smoothstep(.02,.12,ln2);}
  else{c=mix(c0,c1,clamp(m.x,0.,1.));c=mix(c,c2,clamp(m.y,0.,1.));c*=1.+clamp(m.z,-.6,.6)*.30;}
  c*=.93+.14*d2.w;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.0);}
 if(at>.001){vec3 a=atoms(k,q,ang,k==22?vec3(.82,.35,.30):mix(c0,c1,.18)*1.12,k==22?vec3(.30,.55,.85):mix(c2,c0,.15),k==22?vec3(.96,.95,.92):mix(c1,vec3(1),.35),px);c=mix(c,a,at);}
 if(u_mode>.5){float l=dot(c,vec3(.3,.59,.11));vec3 f=d2.rgb*(.62+.62*l);c=mix(f,mix(d2.rgb,vec3(1),.15),.35);}
 /* 晶界：腐蚀出来的沟 */
 float gr=max(length(vec2(dFdx(v_e),dFdy(v_e))),1e-6);float ed=v_e/gr*1.;/* 离边多少像素 */
 float dp=u_v.w;float bw=(v_k>.5?2.3:.85)*dp*mix(.75,1.4,smoothstep(.5,3.,zoom));
 float lit=smoothstep(bw*3.2,bw,ed);c=mix(c,c*vec3(1.10,1.10,1.12)+.05,lit*.6);
 float ln=smoothstep(bw+.7*dp,bw-.5*dp,ed);vec3 gc=v_k>1.5?vec3(1.,.78,.36):vec3(.075,.10,.13);
 c=mix(c,gc,ln*(v_k>.5?1.:.72));
 if(v_k>1.5)c=mix(c,vec3(1.,.55,.14),.55*smoothstep(9.*dp,0.,ed));
 /* 正在凝固的前沿发亮 */
 if(g<1.25){float f=fr*u_v.z/dp;c=mix(c,vec3(1.,.95,.78),smoothstep(3.2,.4,f));c=mix(c,vec3(1.,.52,.12),.75*smoothstep(16.,1.,f));}
 float hot=smoothstep(3.2,1.,g)*.42;c=mix(c,vec3(1.,.47,.12),hot);
 c=mix(c,mix(vec3(dot(c,vec3(.3,.59,.11))),vec3(.80,.84,.87),.62),d2.w>1.5?0.:max(0.,-d2.w));
 o=vec4(c,1);}`;
const hex=s=>[1,3,5].map(i=>{const v=parseInt(s.slice(i,i+2),16)/255;return v});
/* 每国三色：暗、亮、第三相。取自回火色、着色腐蚀、偏光照片 */
const PAL=[
 ['#b06f24','#f3d793','#7a4517'],['#4c6d92','#d3e0eb','#1d3a5c'],['#875690','#ecd3e8','#532a60'],['#75868f','#e0e7ea','#3f4d57'],
 ['#b98f6b','#f8efe1','#7d5a3b'],['#5fa39b','#ddf3ef','#2b6f6b'],['#8a8779','#dedbcf','#55534a'],['#39434b','#aab6bd','#12171b'],
 ['#356fb2','#d6e8f7','#173f78'],['#ab6072','#f6dde1','#742f42'],['#c2851f','#f9e6b3','#86500f'],['#55793f','#dcead0','#2a4d1e'],
 ['#4566ab','#dbe3f7','#a2458f'],['#a17439','#f0deb9','#62401b'],['#b84f7c','#fbdbe8','#5b84c9'],['#43544b','#c3d1c8','#1c2923'],
 ['#cf8f77','#fdebe2','#9c5644'],['#6353a8','#e4dff8','#2b6ea1'],['#2a8795','#cdecec','#dba22c'],['#54447a','#e1dbf0','#251b43'],
 ['#1b4a88','#8fc0ec','#f4f9ff'],['#a24d28','#f8dac2','#5a260f'],['#888888','#eeeeee','#444444'],['#46824f','#d9eed8','#1a4a2b'],
 ['#2a59a0','#cddcf3','#0e2c5a'],['#839951','#eff4d8','#45591f'],['#2f8c7c','#dcf4ec','#7a3f86']];
window.Jinxiang=function(cv,JY,start){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});
  if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  let A,B;
  try{A=prog(VS,FS);B=prog(`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`,BG)}catch(e){console.error(e);return null}
  const C=JY.C,V=[];
  C.forEach((c,i)=>{const P=c.P.slice(),n=P.length/2,k=c.K;for(let j=0;j<n;j++)if(k[j]==='1'||k[(j+n-1)%n]==='1'){const x=P[2*j]-c.x,y=P[2*j+1]-c.y,l=Math.hypot(x,y)||1;P[2*j]+=x/l*1.1;P[2*j+1]+=y/l*1.1}for(let j=0;j<n;j++){const a=j*2,b=(j+1)%n*2,kk=+k[j];V.push(c.x,c.y,1,kk,i,P[a],P[a+1],0,kk,i,P[b],P[b+1],0,kk,i)}});
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8);
  const nv=V.length/5,ev=gl.createVertexArray();
  const n=C.length,tex=gl.createTexture(),T=new Float32Array(n*4*3);
  const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
  C.forEach((c,i)=>{let R=0;for(let j=0;j<c.P.length;j+=2)R=Math.max(R,Math.hypot(c.P[j]-c.x,c.P[j+1]-c.y));T.set([c.x,c.y,start[i],R],i*4);T.set([c.c,rnd(i)*6.283,rnd(i+999),.05+.0004*R],(n+i)*4);T.set([1,1,1,rnd(i+77)],(2*n+i)*4)});
  gl.bindTexture(gl.TEXTURE_2D,tex);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  let dirty=true;const col=new Float32Array(PAL.flat().map(hex).flat());
  return{
    pal:PAL,
    /* f(i) 返回 {rgb:[r,g,b]|null, dim:0..1} */
    style(f){for(let i=0;i<n;i++){const s=f(i)||{};const o=(2*n+i)*4;const c=s.rgb||[1,1,1];T[o]=c[0];T[o+1]=c[1];T[o+2]=c[2];T[o+3]=s.dim?-s.dim:rnd(i+77)}dirty=true},
    draw(view,t,mode){
      const w=cv.width,h=cv.height;gl.viewport(0,0,w,h);
      if(dirty){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,n,3,0,gl.RGBA,gl.FLOAT,T);dirty=false}
      const set=p=>{gl.useProgram(p.p);gl.uniform4f(p.u.u_v,view.x,view.y,view.z*view.d,view.d);gl.uniform2f(p.u.u_r,w,h);if(p.u.u_t)gl.uniform1f(p.u.u_t,t);if(p.u.u_heat)gl.uniform1f(p.u.u_heat,1-.60*Math.min(1,t))};
      set(B);gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3);
      set(A);gl.uniform1i(A.u.u_d,0);gl.uniform3fv(A.u.u_c,col);gl.uniform1f(A.u.u_mode,mode?1:0);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,nv);
    }};
};
})();
