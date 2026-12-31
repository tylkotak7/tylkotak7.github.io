// Mimika: miekkie przesuwanie skory twarzy (usmiech, brwi, usta) w wierzcholkach oraz powieki, spojrzenie i wnetrze ust w shaderze.
// Uklad twarzy: kratka 12 x 12 na mapie twarzy, 1 pole = 1,5 cm, y w dol.
const G={mezczyzna:{o:[-.0786,1.81395],e:[3.80,3.63,8.33,3.63],p:[.93,.36,.33,.10],u:[6.05,7.98,2.30,10.2],b:[3.4,2.62,8.6,2.60]},
 kobieta:{o:[-.09327,1.80012],e:[3.70,3.72,8.42,3.72],p:[1.18,.60,.46,.09],u:[6.25,8.22,1.95,10.8],b:[3.6,2.30,8.75,2.30]}};
export const pusta=()=>({usm:0,brwi:0,zmar:0,otw:0});
export function uniformy(T,kto){const g=G[kto];return{mA:{value:new T.Vector4()},mB:{value:new T.Vector4()},mO:{value:new T.Vector2(...g.o)},mE:{value:new T.Vector4(...g.e)},mP:{value:new T.Vector4(...g.p)},mU:{value:new T.Vector4(...g.u)},mBr:{value:new T.Vector4(...g.b)}}}
const los=n=>{const s=Math.sin(n*127.1+31.7)*43758.5;return s-Math.floor(s)},sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const s={usm:0,brwi:0,zmar:0,otw:0,gx:0,gy:0};
export function klatka(u,cel,dt,t){const k=1-Math.exp(-dt*7),q=1-Math.exp(-dt*26);for(const n of['usm','brwi','zmar','otw'])s[n]+=((cel[n]||0)-s[n])*k;
 // mrugniecie co 2-5 s, czasem podwojne; spojrzenie skacze co ok. sekunde, ale wraca do kamery
 const o=3.1,i=Math.floor(t/o),w=t-i*o-.4-los(i)*1.9,m=x=>x<0||x>.24?0:x<.07?sm(0,.07,x):1-sm(.10,.24,x),mr=Math.max(m(w),los(i+.5)>.72?m(w-.32):0);
 const j=Math.floor(t/.9),pa=los(j+.2)>.62;s.gx+=((pa?(los(j+.7)-.5)*.40:0)-s.gx)*q;s.gy+=((pa?(los(j+.9)-.5)*.14:0)-s.gy)*q;
 const zy=Math.sin(t*1.3)*.04+Math.sin(t*.47+1.)*.05;u.mA.value.set(s.usm,s.brwi+zy*.6,s.zmar,Math.max(0,s.otw));u.mB.value.set(Math.min(1,Math.max(mr,s.zmar*.12)),s.gx,s.gy,1)}
// GLSL wspolny dla ciala i twarzy: to samo przesuniecie po obu stronach szwu, wiec nic nie peka
export const VERT=`uniform vec4 mA,mB,mE,mP,mU,mBr;uniform vec2 mO;varying vec2 ve;
float mg(vec2 c,vec2 o,vec2 s){vec2 q=(c-o)/s;return exp(-dot(q,q));}
float mLin(float x){float t=(x-mU.x)/mU.z;return mU.y-.24*t*t;}
float mOtw(vec2 c){float t=(c.x-mU.x)/mU.z,k=1.-smoothstep(.45,1.,abs(t)),l=mLin(c.x);k=mix(k,1.,smoothstep(l+.2,l+1.5,c.y));return mA.w*.85*k*exp(-t*t*.55)*smoothstep(mU.w+2.0,mU.w+.2,c.y);}
vec3 mim(vec3 p){vec2 c=vec2(p.x-mO.x,mO.y-p.y)/.015;ve=c;if(mB.w<.5||p.z<.012||c.y<-1.||c.y>14.)return p;float w=smoothstep(.012,.045,p.z),z=0.;vec2 d=vec2(0.),kL=vec2(mU.x-mU.z,mU.y-.2),kP=vec2(mU.x+mU.z,mU.y-.2),s1=vec2(1.05,.85);
 float a=mg(c,kL,s1),b=mg(c,kP,s1);d+=mA.x*(a*vec2(-.22,-.40)+b*vec2(.22,-.40));
 a=mg(c,kL+vec2(-.35,-2.1),vec2(1.2,1.0));b=mg(c,kP+vec2(.35,-2.1),vec2(1.2,1.0));d.y-=max(mA.x,0.)*.20*(a+b);z+=max(mA.x,0.)*.0030*(a+b);
 vec2 s2=vec2(1.7,.62);d.y-=mA.y*.36*(mg(c,mBr.xy,s2)+mg(c,mBr.zw,s2));
 vec2 s3=vec2(.95,.60);a=mg(c,mBr.xy+vec2(1.25,.15),s3);b=mg(c,mBr.zw+vec2(-1.25,.15),s3);d+=mA.z*(a*vec2(.20,.30)+b*vec2(-.20,.30));z+=mA.z*.0012*(a+b);
 float o=c.y>mLin(c.x)?mOtw(c):0.;ve.y+=o*w;d.y+=o;d*=w;return p+vec3(d.x*.015,-d.y*.015,z*w);}
`;
export const FRAG=`uniform vec4 mA,mB,mE,mP,mU;varying vec2 ve;
float mLin(float x){float t=(x-mU.x)/mU.z;return mU.y-.24*t*t;}
float mOtw(vec2 c){float t=(c.x-mU.x)/mU.z,k=1.-smoothstep(.45,1.,abs(t)),l=mLin(c.x);k=mix(k,1.,smoothstep(l+.2,l+1.5,c.y));return mA.w*.85*k*exp(-t*t*.55)*smoothstep(mU.w+2.0,mU.w+.2,c.y);}
// zwraca wspolrzedne tekstury; wn = wnetrze ust (0-1), rz = cien rzes, zb = kolor wnetrza
vec2 twarz(out float wne,out float rz,out vec3 zb){vec2 e=ve;wne=0.;rz=0.;zb=vec3(0.);float l=mLin(e.x),D=mOtw(vec2(e.x,l+.001));
 if(e.y>l&&D>.004){float q=(e.y-l)/D;if(q<1.){float px=fwidth(e.y)*1.2;wne=smoothstep(0.,px,e.y-l)*smoothstep(0.,px,l+D-e.y);float t=(e.x-mU.x)/mU.z,zy=smoothstep(.36,.31,e.y-l)*smoothstep(.86,.74,abs(t)),zl=.80+.20*smoothstep(.02,.07,abs(fract((e.x-mU.x)/.36)-.5));zb=mix(mix(vec3(.050,.010,.010),vec3(.34,.085,.075),smoothstep(.55,1.,q)*(1.-t*t)),vec3(.74,.70,.62)*zl*(1.-.55*t*t),zy)*(.45+.55*smoothstep(0.,.16,e.y-l));e.y=l+.02;}else{float r=e.y-D;for(int i=0;i<3;i++)r=e.y-mOtw(vec2(e.x,max(r,l)));e.y=max(r,l+.001);}}
 for(int i=0;i<2;i++){vec2 o=i==0?mE.xy:mE.zw;float dx=(e.x-o.x)/mP.x,h=1.-dx*dx;if(h<=0.)continue;h=pow(h,.75);float g=o.y-mP.y*h,d=o.y+mP.z*h,c=mB.x,li=mix(g,d,c),pa=mP.w+.28;
  if(e.y>li&&e.y<d){vec2 k=(e-vec2(o.x,o.y))/vec2(mP.x,(mP.y+mP.z)*.6);float f=max(0.,1.-dot(k,k));e-=vec2(mB.y,mB.z)*smoothstep(0.,.5,f);rz+=.55*c*smoothstep(.22,0.,e.y-li);}
  else if(e.y>g-pa&&e.y<=li&&c>.01){float r=li-e.y;rz+=.55*smoothstep(.3,.9,c)*smoothstep(.09,.02,r);float s=(li-g+pa)/pa,u=clamp(1.-r/(li-g+pa),0.,1.);e.y=g-pa+pa*pow(u,s);}}
 return e/12.;}
`;
