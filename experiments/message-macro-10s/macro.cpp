#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <thread>
#include <atomic>
using namespace std;
using V=float __attribute__((ext_vector_type(3)));
using P=float __attribute__((ext_vector_type(2)));
const float pi=3.14159265f;
float sat(float x){return min(1.f,max(0.f,x));}
float sm(float a,float b,float x){float u=sat((x-a)/(b-a));return u*u*(3-2*u);}
template<class T>T mix(T a,T b,float f){return a+(b-a)*f;}
float sq(float x){return x*x;}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
float len(V a){return sqrtf(dot(a,a));}
float len(P a){return sqrtf(a.x*a.x+a.y*a.y);}
V unit(V a){return a/len(a);}
V refl(V d,V n){return d-2*dot(n,d)*n;}
V cross(V a,V b){return a.yzx*b.zxy-a.zxy*b.yzx;}
float fract(float x){return x-floorf(x);}
float rep(float x,float period=1){return x-period*floorf(x/period+.5f);}
unsigned hash32(unsigned x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;return x^(x>>16);}
float randf(unsigned a){return (hash32(a)>>8)*5.96046448e-8f;}
float noise(float x,float y){
 int i=floorf(x),j=floorf(y); unsigned k=i+j*71931u;
 float u=sm(0,1,x-i),v=sm(0,1,y-j);
 return mix(mix(randf(k),randf(k+1),u),mix(randf(k+71931),randf(k+71932),u),v);
}
float rect(P p,float x,float y,float r){
 float a=fabsf(p.x)-x+r,b=fabsf(p.y)-y+r;
 return min(0.f,max(a,b))+sqrtf(sq(max(0.f,a))+sq(max(0.f,b)))-r;
}
V white={1,1,1},ice={.35,.76,1},gold={1,.39,.064},copper={.72,.32,.135},blue={.08,.38,1};
int alt;
V studio(V r,float k=1){
 float a=r.x+.42f*r.z,b=r.y-.25f*r.z;
 return ice*(.022f+.095f*sat(r.y)+2.7f*sm(.19f*k,.035f,fabsf(a+.47f))*sm(-.2,.65,r.y)+
 5*sm(.09f*k,.008,fabsf(b-.34f))*sm(.1,.8,r.x))+
 gold*(3.3f*sm(.23f*k,.04,fabsf(a-.68f))*sat(.45f+r.y)+.048f*sat(r.x))+
 white*(4*sm(.053f*k,.01,fabsf(a+.17f))*sat(r.y));
}
struct Cam{V eye,f,r,u;float focus,ap,scale;
 void setup(V pos,V target,float roll,float aperture,float s=1){
 eye=pos;focus=len(target-pos);f=unit(target-pos);V right=f.y<-.99999f?V{1,0,0}:unit(cross(V{0,1,0},f)),up=cross(f,right);
 r=right*cosf(roll)+up*sinf(roll);u=cross(f,r);ap=aperture;scale=s;
 }};
V screen(P p,float t){
 float push=sm(.81,.94,t)*sm(1.22,.95,t),hit=sm(.91,1.08,t);
 float r=len(p);
 V c={.004,.009,.021};
 if(r<.79f-.112f*push){
 c=mix(V{.008,.35,1.36},V{.022,.93,.79},hit)*(1-.27f*p.y);
 P q=p/(1-.18f*push); float x=.82f*q.x+.572f*q.y,y=.82f*q.y-.572f*q.x;
 if(x>-.34f&&fabsf(y)<(.52f-x)*.41f&&fabsf(y)>(.12f-x)*.24f)c=white*1.65f;
 c=mix(c,white*1.3f,sm(1.63,2.3,t));
 }
 if(t>.93f)c+=ice*(1.5f*sm(.06,0,fabsf(r-(t-.93f)*3))*sm(1.73,1,t));
 float bar=rect(p+P{4.28,0},3.20,.69,.68);
 if(bar<0){
 c=ice*.068f;
 if(fabsf(rep(p.x,.144))<.038&&fabsf(p.y)<.09f+.34f*randf(800+int(floorf(p.x/.144f+.5f))))c=ice*.95f;
 }
 if(p.y>1.12f){
 P q=p+P{2.48,-2.65};
 if(rect(q,3.24,.94,.59)<0){
 c=V{.014,.173,.48};
 if(len(q-P{-2.36,0})<.48)c=(q.x>-2.49f&&fabsf(q.y)<(-q.x-2.06f)*.61f)?white:blue;
 else if(fabsf(rep(q.x,.146))<.037&&fabsf(q.y)<.07f+.39f*randf(412+int(floorf(q.x/.146f+.5f))))c=ice;
 }
 if(rect(p+P{6,-5.2},3.1,1,.55)<0)c=ice*.15f;
 }
 if(rect(p+P{4.18,1.59},1.83,.056,.055)<0)c=ice*.79f;
 return c;
}
V phone(V o,V d,float t){
 V axis=unit(V{.63,1,.21}),tip=V{0,.122f+2.9f*sm(.937,.14,t)+3.2f*sm(.995,1.55,t),0};
 float limit=-o.y/d.y;
 V v=o-tip;float da=dot(axis,d),va=dot(axis,v);
 // Turned ceramic nib and brushed aluminium barrel
 float l=0;
 for(int j=0;j<44;j++){
 V h=v+d*l;float z=va+l*da,r=len(h-axis*z);
 float radius=.122f+.185f*sm(-.16,.89,z)+.025f*sm(.94,.97,z)-.014f*sm(.02,0,fabsf(z-1.11f));
 float dist=z<0?len(h)-.122f:r-radius;
 if(dist<.0004){
 V n=unit(z<0?h:h-axis*(z+.255f*sm(1,.36,z)*sm(-.2,.3,z)));
 V rr=refl(d,n);V c=studio(rr)*.39f;
 if(rr.y<0)c+=screen((o+d*l-rr*((o+d*l).y/rr.y)).xz,t)*.4f;
 return c+ice*(.075f+.23f*sat(-n.y))+(z<.91?ice*.38f:white*.025f);
 }
 l+=dist*.88f;if(l>limit||l>25)break;
 }
 V p=o+limit*d;
 auto outline=[](V a){return rect(a.xz+P{4.18,-9.32},10.68/2,11.4,1.39);};
 float b=outline(p);
 if(b<-.096){
 V c=b<-.34f?screen(p.xz,t):white*.002f;
 V rr=d;rr.y=-d.y;
 float spec=.021f+.38f*powf(1+d.y,4);
 c+=studio(rr,1.4f)*spec;
 float dist=len(p-tip);
 c*=1-.45f*sm(.51,.09,dist);
 V h=tip-p;
 float ca=dot(rr,axis),zref=(ca*dot(rr,h)-dot(h,axis))/max(.00001f,1-ca*ca);
 V pt=h+axis*max(zref,0.f);
 float miss=len(pt-rr*dot(rr,pt));
 if(miss<.122f+.185f*sm(-.16,.89,zref))c=c*.76f+ice*.075f;
 return c+blue*.01f;
 }
 l=limit;
 for(int i=0;i<24;i++){
 p=o+d*l; b=outline(p);
 float yy=fabsf(p.y+.51f)-.398f;
 float e=len(P{max(b+.11f,0.f),max(yy,0.f)})-.11f;
 if(e<.0008){
 V n=unit(V{(outline(p+V{.001,0,0})-b)*1000*max(b+.11f,0.f),copysignf(max(0.f,yy),p.y+.51f),(outline(p+V{0,0,.001})-b)*1000*max(b+.11f,0.f)});
 V m=studio(refl(d,n),1.55)*.63f+white*.033f;
 if(fabsf(p.y+.23f)<.016||fabsf(p.y+.84f)<.011)m*=.09f;
 if(fabsf(p.z+.97f)<.049)m*=.27f;
 if(p.x<-2&&p.x>-6&&p.z<-2&&fabsf(p.y+.56f)<.144){
 if(fabsf(p.x+4.18f)<.86f||len(P{rep(p.x,.34),p.y+.56f})<.097f)m*=.055f;
 }
 return m;
 }
 if(p.y<-1.025f)break;l+=e;
 }
 p=o-d*((o.y+1.032f)/d.y);float x=p.x+.42f*p.z,y=p.z-.42f*p.x;
 y+=.56f*noise(.15f*x,.27f*y)+.15f*noise(.3f*x,y);
 float grain=noise(.28f*x,8*y)*.46f+.27f*noise(x,y*43)+.27f*noise(5*x,145*y);
 float g=powf(grain+.11f,2.6f)*(.35f+.87f*noise(.04f*x,y*2.1f));
 return (V{.52,.186,.063}*(.17f+.77f*sm(0,9,p.z))+ice*(.63f/(1+sq(len(p.xz)*.44f))))*g*sm(-.3,.86,outline(p));
}

V mn(V a,V b){return a<b?a:b;}
V mx(V a,V b){return a>b?a:b;}
V ab(V a){return mx(a,-a);}
struct Box{V c,h,color;int mat;};
struct Node{V lo,hi;int start,end,left,right;};
vector<Box> boxes;vector<Node> tree;
int build(int a,int b){
 Node n={white*1000,-white*1000,a,b,0,0};int id=tree.size();tree.push_back(n);
 for(int i=a;i<b;i++){Box q=boxes[i];n.lo=mn(n.lo,q.c-q.h);n.hi=mx(n.hi,q.c+q.h);}
 if(b-a>5){
 V span=n.hi-n.lo;int k=span.x>span.z?0:2;if(span.y>span[k])k=1;
 int m=(a+b)/2;
 nth_element(boxes.begin()+a,boxes.begin()+m,boxes.begin()+b,[=](Box l,Box r){return l.c[k]<r.c[k];});
 n.left=build(a,m);n.right=build(m,b);
 }
 tree[id]=n;return id;
}
void city(){
 auto box=[](float x,float y,float z,float w,float h,float l,V col,int mat=0){boxes.push_back({V{x,y,z},V{w,h,l}*.5f,col,mat});};
 box(0,-.17,23,80,.34,90,V{.031,.068,.099},1);
 for(int i=-12;i<=12;i++){
 float x=i*.215f;
 V col=i==0?gold:(i%4?ice*.45f:copper);
 box(x,.055,22,.155,.11,80,col,i==0?2:0);
 for(int j=0;j<16;j++)if((i+j)%5==0&&abs(i)>2){
 box(x,.124,j*3+.9,.20,.04,.44,copper);
 box(x,.154,j*3+.9,.115,.024,.115,ice,3);
 }}
 int k=53;
 auto R=[&](){return randf(k++);};
 for(int side:{-1,1})for(int row=0;row<8;row++)for(int j=-5;j<21;j++){
 float z=j*3.2f+row%2*1.6f,x=side*(4.37f+row*3.4f);
 float h=.17f+R()*R()*(row?6:2.25f),w=2.14f+.89f*R(),l=2.3f+.7f*R();
 V metal=R()<.3?copper:ice*.6f;
 box(x,h/2,z,w,h,l,V{.055,.097,.134},1);
 for(int a=0;a<3;a++)box(x,h+.046+a*.088,z,w-.08f*a,.075,l-.08f*a,a==1?metal:ice*.19f);
 box(x,h+.27,z,w-.47f,.047,l-.47f,metal*.54f);
 int count=3+R()*10;
 for(int a=0;a<count;a++){
 float zz=z+(a+.5f-count/2.f)*(l-.62f)/count;
 box(x,h+.32,zz,w-.64f,.081,(l-.62f)*.66f/count,R()<.07?blue:ice*.23f,R()<.09?3:0);
 }
 for(int a=0;a<13;a++){
 float zz=z+(a-6)*(l-.25f)/13,xx=x-side*(w*.5f+.066f);
 box(xx,h*.52f,zz,.128,h*.99f,.095,metal);
 box(xx-side*.14f,.085,zz,.28,.15,.094,metal);
 if(a%4==0)box(xx-side*.07f,h*.81f,zz,.065,.07,.07,R()<.67?ice:gold,3);
 }
 if(row&&R()<.6)for(int a=1;a<h*3;a++)box(x,a*.31,z,w+.08,.038,l+.08,metal);
 }
 build(0,boxes.size());
}
float slab(V a,V b,V o,V inv,float closest){
 V u=(a-o)*inv,v=(b-o)*inv,l=mn(u,v),h=mx(u,v);
 float m=max(l.x,max(l.y,l.z));
 return m<closest&&m>0&&m<min(h.x,min(h.y,h.z))?m:-1;
}
int trace(V o,V d,float &t){
 V inv=1.f/d;int stack[64]={},top=1,id=-1;
 while(top){
 const Node &n=tree[stack[--top]];
 V u=(n.lo-o)*inv,v=(n.hi-o)*inv,l=mn(u,v),h=mx(u,v);
 float m=max(l.x,max(l.y,l.z));
 if(m>=t||max(0.f,m)>min(h.x,min(h.y,h.z)))continue;
 if(n.left){stack[top++]=n.right;stack[top++]=n.left;}
 else for(int j=n.start;j<n.end;j++){
 const Box &q=boxes[j];float z=slab(q.c-q.h,q.c+q.h,o,inv,t);
 if(z>0){t=z;id=j;}
 }}
 return id;
}
float pulse(float t){return min(38.f,(t-3.51f)*13.05f);}
V circuits(V o,V d,float t,bool bounce=false){
 float l=80;int id=trace(o,d,l);V p=o+l*d;float head=pulse(t);
 V col=studio(d)*.065f;
 // Bond-wire arches across the die, with a curved crown and polished gold finish.
 if(!bounce&&d.z>.09f&&o.z<25){
 for(int bank=0;bank<2;bank++){
 float z0=bank?23.1f:12.55f;
 for(int j=0;j<6;j++){
 float z=z0+j*.245f,s=(z-o.z)/d.z;
 if(s<=0||s>=l+.16f)continue;
 V a=o+d*s;
 float H=2.47f+.15f*sinf(j*.67f);
 float slope=-.237f*H*a.x;
 V axis=unit(V{1,slope,0});
 V v=d-axis*dot(d,axis);
 V off=V{0,a.y-H*(1-.1185f*a.x*a.x),0};off-=axis*dot(off,axis);
 float b=dot(v,off),disc=b*b-dot(v,v)*(dot(off,off)-.00142f);
 if(disc<0)continue;
 float k=(-b-sqrtf(disc))/dot(v,v);
 if(s+k<0||s+k>l)continue;
 V n=unit(off+v*k);
 V rr=refl(d,n);
 V m=copper*(studio(rr)*1.6f+ice*.15f+gold*(2/(.7f+sq(z-head))));
 return mix(m,V{.023,.063,.098},sm(1,26,s));
 }}}
 if(id>=0){
 const Box &q=boxes[id];V a=p-q.c;
 float rad=min(.038f,.42f*min(q.h.x,min(q.h.y,q.h.z)));
 V n=unit(mx(ab(a)-q.h+rad,white*0)*(a>0?white:-white));
 V rr=refl(d,n);
 V env=studio(rr);
 if(!bounce&&q.mat!=3&&l<22){
 V rc=circuits(p+n*.0003f,rr,t,true);
 env=env*.52f+rc*.54f;
 }
 float dz=p.z-head;
 float illum=1/(1+sq(p.x*1.3f)+sq(p.y)+sq(dz*.78f));
 float occ=.25f+.75f*sm(0,1.6,p.y);
 V base=q.color;
 col=base*(env*(q.mat==1?.37f:.91f)+ice*(.037f+.14f*sat(dot(n,V{-.73,.35,-.52}))))*(.52f+occ);
 col+=gold*(illum*2.6f*(.09f+sat(dot(n,unit(V{0,.48f,head}-p)))))*(base+.12f);
 if(q.mat==3)col+=base*2.5f;
 if(q.mat==2)col+=gold*(.077f+6*sm(1,.12,dz)*sm(-7,0,dz))+white*12*sm(.67,.05,fabsf(dz));
 if(fabsf(p.x)<2.64f){
 col*=1-.38f*(sm(1.36,.54,fabsf(p.z-13.16f))+sm(1.36,.54,fabsf(p.z-23.71f)));
 float r=len(p.xz-P{0,38});
 if(r<2.37f){
 float phi=atan2f(p.z-38,p.x);
 float groove=fabsf(rep(r,.205));
 float rib=sm(.025,.007,fabsf(rep(phi,.09817477)));
 float on=sm(6.18,6.62,t);
 col=copper*(env+.145f)*(.42f+groove*7);
 col+=gold*(.23f+on*3)*(sm(.027,.008,groove)+rib*sm(1.65,1.8,r));
 if(r<1.18)col=ice*.012f+gold*sm(.08,0,fabsf(r-1.1f))*4+gold*on*on*(.21f+6*sm(.86,0,r));
 }
 }
 }
 float s=clamp(dot(V{0,.32f,head}-o,d),0.f,l);V delta=o+s*d-V{0,.32f,head};
 float dist=dot(delta,delta);
 col+=sm(3.28,3.68,t)*(gold*( .53f/(.47f+5*dist)+6*expf(-25*dist))+white*17*expf(-83*dist));
 V fog=V{.021,.068,.124}*(.42f+.64f*sat(d.y+.4f));
 return mix(col,fog,1-expf(-l*(bounce?.066f:.036f)));
}

struct Key{float t,x,y,z,tx,ty,tz,roll,ap;};
Key keys[]={
 {2.38,1.0365,24.9507,-19.1764,0,3.6,0,-.09266,.488},
 {2.59,-.08,14.83,-10.3,0,3.6,0,-.108,.32},
 {2.94,-.48,10,-6,0,3.6,0,-.16,.19},
 {3.52,.18,5.19,-3.28,0,1.63,.13,-.075,.097},
 {3.96,1.61,2.34,1.17,0,.32,5.88,.082,.088},
 {4.56,1.22,1.04,9.26,0,.34,13.71,.147,.095},
 {5.17,-1.39,.72,18.13,0,.31,21.67,-.127,.074},
 {5.87,-.87,1.76,25.42,0,.35,30.79,-.086,.11},
 {6.29,.67,3.19,31.11,0,.2,36.32,.109,.117},
 {6.63,.45,3.12,36.36,0,.1,38,.235,.088},
 {6.99,0,1.63,38,0,.1,38,.044,.035},
 {7.35,0,.22,38,0,-1.2,38,-.098,.016},
 {7.8,0,-2.67,38,0,-5.7,38,-.24,.022},
 {8.54,0,-11,38,0,-15,38,-.49,.039},
 {9.34,0,-23,38,0,-28,38,-.87,.033},
 {10.2,0,-31,38,0,-36,38,- 1.19,.024}};
Cam camera(float t){
 Cam c;
 if(t<2.38){
 float z=sm(1.04,2.91,t),pitch=.61f+.15f*t-.16f*z,ang=-.53f+.2f*t;
 float dist=(10.3f-2.06f*t)*expf(-4.76f*z);
 V target=V{-1.28,.04,.51}*sm(1.56,-.28,t);
 V pos=target+V{-sinf(ang)*cosf(pitch),sinf(pitch),-cosf(ang)*cosf(pitch)}*dist;
 c.setup(pos,target,.043f-.057f*t,.017f*dist);
 }else{
 int i=0;while(keys[i+1].t<t)i++;
 Key a=keys[max(i-1,0)],b=keys[i],e=keys[i+1],f=keys[min(i+2,int(size(keys))-1)];
 float h=e.t-b.t,u=(t-b.t)/h;
 auto K=[&](float Key::*k){return mix(b.*k,e.*k,sm(0,1,u))+u*(1-u)*h*((1-u)*(i==0?(k==&Key::x?-7.51f:k==&Key::y?-73.46f:k==&Key::z?67.54f:0.f):(e.*k-a.*k)/(e.t-a.t))-u*(f.*k-b.*k)/(f.t-b.t));};
 V pos={K(&Key::x),K(&Key::y),K(&Key::z)},target={K(&Key::tx),K(&Key::ty),K(&Key::tz)};
 if(alt){pos.x*=.12;pos.y+=1.7f*sm(3.6,4.2,t)*sm(6.4,5.7,t);}
 V dir=unit(target-pos);
 c.setup(pos,target,K(&Key::roll),K(&Key::ap));
 if(t>6.32){
 float k=sm(6.67,7,t);
 V right=unit(V{1,0,0}-dir*dir.x),up=cross(dir,right);
 c.r=unit(mix(c.r,right*cosf(K(&Key::roll))+up*sinf(K(&Key::roll)),sm(6.32,6.61,t)));c.u=cross(c.f,c.r);
 }
 }
 return c;
}
V pixels(V o,V d,float t){
 float z=3.6f;
 V p=o+d*((z-o.y)/d.y);
 float split=sm(3.18,3.88,t),gap=split*4.86f;
 float edge=fabsf(p.x)-gap;
 if(o.y<z||d.y>=0||edge<0){
 if(o.y>z-.59f&&fabsf(o.x)<gap){
 float s=(copysignf(gap,d.x)-o.x)/d.x;
 V a=o+d*s;
 if(a.y<z&&a.y>z-.59f&&a.z<22){
 float b=z-a.y;
 V m=studio(V{-d.x,d.y,d.z})*.29f+ice*.026f;
 m+=gold*(sm(.038,0,fabsf(b-.12f))*3+sm(.029,0,fabsf(b-.49f)));
 m+=ice*.43f*sm(.06,0,fabsf(rep(a.z,.35)));
 return m;
 }}
 return circuits(o,d,t);
 }
 p.x-=copysignf(gap,p.x);
 float fade=sm(3.25,3.57,t)*sm(.72,0,edge);
 float x=rep(p.x,.50),y=rep(p.z,1.69);
 int j=int(floorf(p.x*2+.5)+30000)%3;
 V hue=j==0?V{.082,1,.26}:j==1?V{.025,.25,1}:V{1,.044,.012};
 float b=rect(P{x,y},.199,.713,.135);
 V n=unit(V{x*.74f+copysignf(sm(.15,.207,fabsf(x)),x),1,y*.19f+copysignf(sm(.65,.73,fabsf(y)),y)});
 V col=studio(refl(d,n))*.084f+ice*.009f;
 if(b<0)col+=hue*(.087f+1.02f*sm(0,-.069,b))*(.81f+.19f*sq(cosf(y*31)));
 col+=hue*(.007f/(.14f+max(0.f,b)*6));
 col+=gold*(fade*fade*2.6f);
 return col;
}
V fiber(V o,V d,float t){
 o=V{o.x,o.z-38,.11f-o.y};d=V{d.x,d.z,-d.y};
 float start=max(0.f,-o.z/d.z);
 V center=unit(V{0,0,mix(0.f,64.f,sm(6.85,7.45,t))}-o);
 float radius=len(d-center);
 V p=o+start*d;float r=len(p.xy);
 V out={.003,.008,.018};
 if(r>1.045f&&o.z<0){
 float phi=atan2f(p.y,p.x);
 float a=rep(r-.08f,.191f),b=rep(phi,.09817477);
 V n=unit(V{p.x*a*7/r,p.y*a*7/r,-1});
 V rr=refl(d,n);
 return studio(rr)*mix(ice,copper,sm(1.08,1.56,r))+gold*(.08f+sm(.021,.001,fabsf(a))*2+sm(.01,0,fabsf(b))*sm(1.5,1.95,r))+
 ice*sm(.033,0,fabsf(r-1.075f))*5;
 }
 // Successive cylindrical dielectric interfaces. Trace the transmitted direction.
 if(o.z<0){
 float rim=sm(.48,1.06,r);
 V n=unit(V{p.x*.53f,p.y*.53f,-1});
 V rr=refl(d,n);
 out+=rim*(studio(rr)*(.09f+.15f*rim)+ice*(.085f+.28f*sm(.016,0,fabsf(rep(r,.099f))))+blue*rim*rim*.43f);
 }
 V trans=white;
 float turn=sm(7.15,9.96,t),last=1;
 for(int i=0;i<9;i++){
 float R=1.05f+i*.163f;
 float A=dot(V{d.x,d.y,0},V{d.x,d.y,0}),B=dot(V{p.x,p.y,0},V{d.x,d.y,0}),C=dot(V{p.x,p.y,0},V{p.x,p.y,0})-R*R;
 float s=(sqrtf(max(0.f,B*B-A*C))-B)/max(A,.0000001f);
 p+=s*d;
 if(p.z>85)break;
 V n=-unit(V{p.x,p.y,0});
 float nd=-dot(d,n),ior=i%2?1.01f:1.46f,eta=last/ior;
 float ct=1-eta*eta*(1-nd*nd);
 V rr=refl(d,n);
 float theta=atan2f(p.y,p.x);
 float arc=theta+.35f*sinf(.213f*p.z+i*.52f)+(.055f+.011f*i)*p.z+turn*.74f;
 float count=5+i*2;
 float u=arc*(count/(2*pi)),k=floorf(u+.5f);
 float seed=randf(1981+i*345+int(k+100*count)%int(count));
 float x=fabsf(u-k);
 float w=.0017f+.012f*seed*seed;
 float line=w*w/(w*w+x*x);
 float z=p.z-o.z;
 float strand=rep((u-k)*32+.4f*sinf(p.z*.89f+i));
 line+=.39f*expf(-x*22)*sm(.103,0,fabsf(strand));
 float race=rep(p.z-t*(12+seed*11)+seed*67,24);
 float flash=sm(4,0,fabsf(race));
 float fresnel=.04f+.96f*powf(1-nd,5);
 float glass=sm(.19,.02,fabsf(rep(arc*(14/(2*pi)),1)));
 V tint=seed>.77f||i==0?gold:mix(blue,ice,seed);
 V rad=tint*((line*(.42f+flash*8+seed*1.6f)+.014f*flash)*sm(0,.91,seed))+
 white*line*flash*flash*1.4f+studio(rr)*(.016f+glass*.124f)*fresnel;
 float band=rep(p.z-15*t+i*.077f,9);
 rad+=ice*(.16f*sm(.86,0,fabsf(band))+.89f*sm(.028,0,fabsf(band)))*glass;
 out+=trans*rad*expf(-.062f*z)*sm(6.34f+i*.197f,7.25f+i*.195f,t);
 trans*=.864f;
 if(ct<0)break;
 d=d*eta+(eta*nd-sqrtf(ct))*n;last=ior;
 }
 float rad=radius;
 out+=mix(gold,ice,turn)*((.004f+.028f*sm(7.52,6.93,t)+.017f*sm(9.46,10.14,t))/(rad*rad+.00092f))*( .46f+sm(8.6,10,t)+6*sm(7.4,6.6,t));
 return out;
}

V shot(V o,V d,float t){
 if(t<2.38f){
 if(t<1.56f)return phone(o,d,t);
 return mix(phone(o,d,t),pixels(o*245+V{0,3.6,0},d,t)*mn(white,screen((o-d*(o.y/d.y)).xz,t)*1.12f),sm(1.56,2.24,t));
 }
 if(t<4.02f)return pixels(o,d,t);
 if(t<6.61)return circuits(o,d,t);
 if(t<6.99)return mix(circuits(o,d,t),fiber(o,d,t),sm(6.61,6.99,t));
 return fiber(o,d,t);
}
float curve(float x){return sat((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f));}
int main(int argc,char **argv){
 int W=atoi(argv[1]),H=W*9/16,spp=atoi(argv[2]);alt=atoi(argv[3]);city();
 for(int frame=atoi(argv[4]);frame<=atoi(argv[5]);frame+=atoi(argv[6])){
 vector<V> im(W*H),post(W*H);
 Cam cams[512];float times[512];
 for(int j=0;j<512;j++){times[j]=(frame+.5f+.33f*((j+.5f)/512-.5f))/30;cams[j]=camera(times[j]);}
 atomic<int> row{0};vector<thread> workers;
 for(int k=0;k<11;k++)workers.emplace_back([&](){
 for(;;){
 int y=row++;if(y>=H)break;
 for(int x=0;x<W;x++){
 int i=x+W*y;V sum={};unsigned seed=hash32(i+frame*987654u);
 float shift=randf(seed),shift2=randf(seed+1);
 for(int j=0;j<spp;j++){
 int tid=min(511,int((j+shift)*512/spp));float t=times[tid];
 const Cam &c=cams[tid];
 float u=(x+fract(shift2+j*.75487766f)-W*.5f)*1.54f/W;
 float v=(H*.5f-y-fract(shift+j*.5698403f))*1.54f/W;
 float angle=2*pi*fract(randf(seed+2)+j*.61803399f);
 V lens=c.ap*sqrtf(fract(j*.41421356f+randf(seed+3)))*(c.r*cosf(angle)+c.u*sinf(angle));
 V d=unit(c.f+(c.r*u+c.u*v)*(1+.042f*(u*u+v*v))-lens/c.focus);
 V col=shot(c.eye+lens,d,t);sum+=mn(mx(col,white*0),white*24);
 }
 im[i]=sum/float(spp);
 }
 }});
 for(auto &th:workers)th.join();
 // Filter residual sampling noise in out-of-focus highlights.
 if(W>=1280){
 vector<V> src=im;
 for(int y=2;y<H-2;y++)for(int x=2;x<W-2;x++){
 int i=x+y*W;
 V ref=src[i];float range=.0021f+.046f*dot(ref,ref);
 V accum=ref;float weight=1;
 for(int b=-2;b<=2;b++)for(int a=-2;a<=2;a++){
 if(!(a||b))continue;
 V val=src[i+a+b*W],delta=val-ref;
 float w=1.f/((1+.62f*(a*a+b*b))*sq(1+dot(delta,delta)/range));
 accum+=val*w;weight+=w;
 }
 im[i]=mix(ref,accum/weight,.82f);
 }}
 vector<V> layer=im;
 int w=W,h=H;
 for(int m=1;m<=7&&h>2;m++){
 int nw=w/2,nh=h/2;
 vector<V> tmp(nw*nh);
 for(int y=0;y<nh;y++)for(int x=0;x<nw;x++){
 int i=2*(x+w*y);
 tmp[x+nw*y]=(layer[i]+layer[i+1]+layer[i+w]+layer[i+w+1])*.25f;
 }
 w=nw;h=nh;layer.swap(tmp);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 float a=clamp((x+.5f)*w/W-.5f,0.f,w-1.001f),b=clamp((y+.5f)*h/H-.5f,0.f,h-1.001f);
 int i=int(a)+w*int(b);
 post[x+y*W]+=mix(mix(layer[i],layer[i+1],fract(a)),mix(layer[i+w],layer[i+w+1],fract(a)),fract(b))*(m<4?.025f:.034f);
 }
 }
 vector<unsigned char> rgb(W*H*3);
 for(int i=0;i<W*H;i++){
 float v=sq(float(i%W)/W-.5f)+sq((float(i/W)/H-.5f)*.66f);
 V c=(im[i]+post[i])*(.68f/(1+2.75f*v));
 float grain=(randf(i+frame*779u)-.5f)*3.8f;
 for(int j=0;j<3;j++)rgb[i*3+j]=clamp(255*sqrtf(curve(max(0.f,c[j]-.004f)))+grain,0.f,255.f);
 }
 fwrite(rgb.data(),1,rgb.size(),stdout);
 }
}
