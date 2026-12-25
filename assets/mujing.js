/* 目镜：按各部分的份额，用着色器画显微组织。先画一张小的“先后次序图”，数出分位数，再按份额取阈值，所以面积是准的。 */
(function(){
const FIELD=`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 mr=vec2(0),mg=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(i+g)*.84+.08-f;float d=dot(r,r);if(d<a){a=d;mr=r;mg=g;}}for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+h2(i+g)*.84+.08-f;if(dot(mr-r,mr-r)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}return vec4(b,h1(i+mg+7.),mr);}
/* 次序图：x 枝晶先后，y 离晶界多远，z 块状先后 */
vec3 rank(vec2 p,float seed){vec2 q=p+3.*vec2(ns(p*.05+seed),ns(p*.05+9.+seed));vec4 v=vor(q*.0085+seed);float a=v.y*1.57;vec2 c=ro(a)*(-v.zw/.0085);
 float s=30.;float ph=h1(vec2(v.y*99.,1.));float u=c.x/s+ph;float k=floor(u);u=(u-k-.5)*s;float w=c.y+h1(vec2(k,v.y*50.))*40.;float r=9.5;float j=(fract(w/r+(u>0.?0.:.5))-.5)*r;float stem=abs(u)-1.1;float arm=abs(j)-(2.6-abs(u)*.13);float d=min(stem,arm*.95);d+=1.0*(ns(p*.16+seed)-.5);
 float g=v.x/.0085+1.6*(ns(p*.11+4.+seed)-.5);
 vec2 m=ro(1.1*floor(ns(p*.02+3.)*5.))*p;vec4 b=vor(p*.030+seed*2.);float bl=9.;{vec2 z=b.zw/.030;z=ro(b.y*6.)*z;bl=max(abs(z.x)*1.0,abs(z.y)*(.55+.9*h1(vec2(b.y,3.))))+ (b.y-.5)*9.;}
 return vec3(d,g,bl);}
`;
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const F0=`#version 300 es
precision highp float;out vec4 o;uniform float u_s;uniform float u_seed;${FIELD}
void main(){vec2 p=(gl_FragCoord.xy-u_s*.5)*(300./u_s);vec3 r=rank(p,u_seed);o=vec4(clamp((r.x+3.)/16.,0.,1.),clamp(r.y/70.,0.,1.),clamp((r.z+6.)/30.,0.,1.),1.);}`;
const F1=`#version 300 es
precision highp float;out vec4 o;uniform float u_s,u_seed,u_T;uniform vec4 u_a;/* 初生形状、初生阈值、晶界相阈值、剩下的是不是液体 */
uniform vec4 u_b;/* 共晶里 A 的份额、母相是否成了层片、层片里 A 的份额、马氏体 */
uniform vec2 u_m;uniform vec3 u_c[8];/* 初生、晶界相、共晶A、共晶B、层片A、层片B、液体、晶界 */
${FIELD}
float lam(vec2 p,float share,float per,float sc){vec4 v=vor(p*sc+31.);float a=v.y*6.283;vec2 q=ro(a)*p;float x=cos(6.283*q.x/per+1.5*ns(p*.06)*2.+.6*sin(q.y*.15));float c=cos(3.14159*clamp(share,.04,.96));float w=fwidth(q.x)*6.283/per;return smoothstep(c-w,c+w,x);}
float needles(vec2 p){float s=0.;vec4 v=vor(p*.011+u_seed);for(int i=0;i<4;i++){float a=float(i)*.785+v.y*3.;for(int k=0;k<2;k++){vec2 q=ro(a)*p+float(k)*vec2(17.,5.);vec2 cell=vec2(44.,6.5);vec2 id=floor(q/cell);vec2 f=(fract(q/cell)-.5)*cell;float r=h1(id+float(i)*13.+float(k)*7.);if(r<.25)continue;f.x+=(r-.6)*16.;float L=11.+9.*r,H=.7+1.5*h1(id+3.);float t=1.-(f.x*f.x)/(L*L);float d=abs(f.y)-H*max(t,0.);float in1=smoothstep(.45,-.25,d)*step(0.,t);s=max(s,in1*(.55+.45*h1(id+9.)));}}return s;}
void main(){vec2 p=(gl_FragCoord.xy-u_s*.5)*(300./u_s);float px=300./u_s;vec3 r=rank(p,u_seed);vec4 g=vor((p+3.*vec2(ns(p*.05+u_seed),ns(p*.05+9.+u_seed)))*.0085+u_seed);
 float key=u_a.x<.5?r.y*-1.:(u_a.x<1.5?r.x:r.z);
 float prim=u_a.x<.5?1.:smoothstep(px*.9,-px*.9,key-u_a.y);
 vec3 rest;if(u_a.w>.5){vec2 fp=ro(.6)*p;float n=ns(fp*.031+vec2(u_T*.002,0.)+1.3*ns(p*.02+5.))*.5+ns(ro(1.3)*p*.071+3.)*.3+ns(ro(2.2)*p*.16)*.2;rest=mix(u_c[6],vec3(1.,.93,.66),smoothstep(.45,.85,n)*.75);rest=mix(rest,vec3(.80,.22,.04),smoothstep(.48,.12,n)*.7);}
 else{float l=lam(p,u_b.x,7.5,.02);rest=mix(u_c[3],u_c[2],l);}
 float sh=.93+.12*g.y;vec3 c=u_c[0]*sh;
 if(u_b.y>.5){float l=lam(p,u_b.z,5.2,.028);c=mix(u_c[5],u_c[4],l);c*=.90+.16*vor(p*.028+31.).y;}
 if(u_b.w>.5){float n=needles(p);c=mix(vec3(.93,.90,.82),vec3(.30,.23,.19),n);c=mix(c,vec3(.55,.42,.32),.22);}
 float sub=u_a.z>-50.?smoothstep(px*.9,-px*.9,r.y-u_a.z):0.;c=mix(c,u_c[1],sub);
 if(u_m.x>.5){vec2 q=ro(g.y*1.57)*p;float per=u_m.x<1.5?15.:7.;vec2 id=floor(q/per);vec2 f=(fract(q/per)-.5)*per;f+=(h2(id+u_seed)-.5)*per*(u_m.x<1.5?.10:.45);float d;if(u_m.x<1.5){float hs=.5*per*sqrt(clamp(u_m.y,0.,.93));vec2 a=abs(f)-hs+hs*.28;d=length(max(a,0.))+min(max(a.x,a.y),0.)-hs*.28;}else{float R=per*sqrt(u_m.y/3.14159);d=length(f*vec2(.6,1.6))-R;}
  float in1=smoothstep(px*.8,-px*.8,d);c=mix(c,u_c[1],in1);}
 if(u_a.z>-50.)c=mix(c,u_c[7],smoothstep(px*1.3,px*.2,abs(r.y-u_a.z))*.45);
 float gb=smoothstep(px*1.5,px*.4,g.x/.0085-.15);c=mix(c,u_c[7],gb*(u_a.x<.5||u_b.y>.5?.75:.25));
 vec3 col=mix(rest,c,prim);if(u_a.x>.5)col=mix(col,u_c[7],smoothstep(px*1.2,px*.15,abs(key-u_a.y))*(u_a.w>.5?.15:.35));
 float hot=smoothstep(520.,1500.,u_T);col=mix(col,vec3(1.,.55+.3*hot,.15+.3*hot)*(.55+.6*dot(col,vec3(.33))),hot*.42);
 float R=length(p)/150.;col*=1.-.55*smoothstep(.62,1.05,R);o=vec4(col,1);}`;
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
window.Mujing=function(cv){
  const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
  const mk=f=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return{p,l:n=>gl.getUniformLocation(p,n)}};
  let A,B;try{A=mk(F0);B=mk(F1)}catch(e){console.error(e);return null}
  gl.bindVertexArray(gl.createVertexArray());
  const n=256,fb=gl.createFramebuffer(),tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);
  let px=null,sd=0;
  const field=seed=>{sd=seed;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,n,n);gl.useProgram(A.p);gl.uniform1f(A.l('u_s'),n);gl.uniform1f(A.l('u_seed'),seed);gl.drawArrays(gl.TRIANGLES,0,3);px=new Uint8Array(n*n*4);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
  /* 份额 f 对应的阈值（可以只在满足 cond 的像素里数） */
  const quant=(ch,f,cond)=>{const h=new Uint32Array(256);let N=0;for(let i=0;i<px.length;i+=4){const x=(i/4)%n-n/2,y=Math.floor(i/4/n)-n/2;if(x*x+y*y>n*n/4||(cond&&!cond(i)))continue;h[px[i+ch]]++;N++}let s=0;for(let k=0;k<256;k++){if(s+h[k]>=f*N){return k+(h[k]?(f*N-s)/h[k]:0)-.5}s+=h[k]}return 255};
  return function(st){if(!px||sd!==st.seed)field(st.seed);
    const ch=st.shape===2?2:0,un=ch?v=>v/255*30-6:v=>v/255*16-3;let t8=st.shape?quant(ch,st.prim):255,tp=st.shape?un(t8):0;if(st.shape&&st.prim>=.995)tp=99;if(st.shape&&st.prim<=.004)tp=-99;
    let ts=-99;const sm=st.sm||0;if(st.sub>.004&&!sm){ts=quant(1,Math.min(1,st.sub),st.shape?i=>px[i+ch]<=t8:null)/255*70;if(st.sub>.99)ts=999}
    gl.viewport(0,0,cv.width,cv.height);gl.useProgram(B.p);gl.uniform1f(B.l('u_s'),cv.width);gl.uniform1f(B.l('u_seed'),st.seed);gl.uniform1f(B.l('u_T'),st.T);gl.uniform2f(B.l('u_m'),st.sub>.004?sm:0,st.sub||0);
    gl.uniform4f(B.l('u_a'),st.shape,tp,ts,st.liq?1:0);gl.uniform4f(B.l('u_b'),st.eut||.5,st.pearl?1:0,st.pearl||.5,st.mart?1:0);
    gl.uniform3fv(B.l('u_c'),new Float32Array(st.col.map(rgb).flat()));gl.drawArrays(gl.TRIANGLES,0,3)}
};
})();
