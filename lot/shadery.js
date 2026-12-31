import{VERT as MVERT,FRAG as MFRAG}from'./mimika.js';
import{GLSL as SLADY}from'./slady.js';
// Wspolny kod: teren, slonce policzone promieniami w Blenderze, tlo lasu i mgla
export const COMMON=`
uniform sampler2D tPano,tLight; uniform vec3 cam,sun,disc,kolSun; uniform float time,ln,jes,wiatr; uniform vec4 tor,ter,jez; uniform float lsz,mgla,pat,noc,zima; uniform vec4 gor,bruz; uniform vec2 brs;
float cxf(float y){return (tor.x*sin(y/tor.y)+tor.z*sin(y/tor.w))*clamp(y/25.,0.,1.);}
float ej(vec2 p){float x=p.x,y=-p.y;vec2 h=jez.zw,k=vec2(x-jez.x,y-jez.y)/h;float r=length(k)+1e-4;return (r-1.)*r/(length(k/h)+1e-5)+1.3*sin(x*.21+y*.13)+.5*sin(x*.55-y*.4);}
float gb(vec2 p){float x=p.x,y=-p.y;return .22*sin(x*.31+y*.17)+.12*sin(y*.43-x*.5)+.05*clamp(abs(x-cxf(y))-3.,0.,22.)+ter.x*sin(y/ter.y)+(gor.x>0.?gor.x*(1.-smoothstep(gor.y,gor.z,y))+gor.w*smoothstep(13.,38.,abs(x-cxf(y))):0.);}
float g0(vec2 p){float b=gb(p);return jez.w>0.?b*smoothstep(2.,12.,ej(p)):b;}
float gz(vec2 p){if(jez.w>0.){float e=ej(p),t=clamp((1.5-e)/6.5,0.,1.);return gb(p)*smoothstep(2.,12.,e)-1.3*t*t*(3.-2.*t);}float q=(-p.y-ter.z+.35*sin(p.x*.7))/1.75;q*=q;return g0(p)-ter.w*exp(-min(q*q,40.));}
vec3 light(vec2 p){vec2 u=vec2((p.x+lsz)/(2.*lsz),(-p.y+12.)/ln);vec3 l=textureLod(tLight,clamp(u,vec2(.004),vec2(.996)),0.).rgb;float e=smoothstep(.0,.06,u.x)*smoothstep(1.,.94,u.x)*smoothstep(1.,.96,u.y)*smoothstep(0.,.03,u.y);return mix(vec3(.24,.25,.19),l,e);}
// czy slonce dochodzi do punktu: idziemy wzdluz promienia az do ziemi i czytamy policzony tam cien
float sunVis(vec3 w){float h=max(w.y-g0(w.xz),0.);vec2 q=w.xz-sun.xz*(h/sun.y);h+=g0(w.xz)-g0(q);q=w.xz-sun.xz*(max(h,0.)/sun.y);float v=smoothstep(.185,.315,dot(light(q),vec3(.4,.45,.15)));
 float t=(disc.y-w.y)/sun.y;if(t>0.)v*=1.-.9*smoothstep(.135+t*.012,.09-min(t*.01,.05),length(w.xz+sun.xz*t-disc.xz));return v;}
vec3 pano(vec3 d,float lod){float lon=atan(d.x,abs(d.z)),lat=asin(clamp(d.y,-1.,1.));vec2 u=clamp(vec2(lon/3.490659+.5,(lat+.314159)/1.22173),vec2(.002),vec2(.998));vec3 c=textureLod(tPano,u,lod).rgb;float s=max(dot(d,sun),0.);if(zima>.5){float w=smoothstep(.02,.50,d.y);return c*mix(vec3(.94,.95,1.),vec3(.52,.74,1.06),w)+kolSun*(pow(s,8.)*.10+pow(s,50.)*.34);}if(noc>.5)return c*.62+vec3(.10,.15,.24)*pow(s,6.)*.5;return c*1.12+kolSun*(pow(s,8.)*.08+pow(s,50.)*.30);}
uniform vec4 ogn[6];uniform sampler2D tOgn;vec3 gN=vec3(0.);float gG=0.;
const vec3 OGK=vec3(1.75,.70,.17);
vec3 ogien(vec3 p){if(gG>.5){vec2 u=vec2((p.x+lsz)/(2.*lsz),(-p.z+12.)/ln);float q=textureLod(tOgn,clamp(u,vec2(.004),vec2(.996)),0.).g;return OGK*q*2.6*(.90+.10*sin(time*9.+p.x*.7+p.z*.5)*sin(time*13.7+p.z*.3));}
 float a=0.;for(int i=0;i<6;i++){vec3 d=ogn[i].xyz-p;float r2=dot(d,d);if(r2>210.)continue;float k=ogn[i].w/(1.+r2*.62)*(1.-r2/210.);if(dot(gN,gN)>.5)k*=.22+1.25*max(dot(gN,d)/sqrt(r2+.01),0.);a+=k;}return OGK*a;}
vec3 nocne(vec3 c,vec3 p){float l=dot(c,vec3(.3,.55,.15));vec3 z=min(c,vec3(1.6));return mix(vec3(l),c,.66)*vec3(.125,.185,.32)+z*ogien(p);}
vec3 fogged(vec3 c,vec3 wp){if(noc>.5)c=nocne(c,wp);vec3 v=wp-cam;float d=length(v);float f=1.-exp(-pow(d/mgla,1.75));return mix(c,pano(v/d,1.+2.*(1.-f)),f);}
float podmuch(vec2 p){return smoothstep(.35,1.,.5+.5*sin(p.x*.33+p.y*.21-time*1.5+1.6*sin(p.x*.17-p.y*.13+time*.4)));}
float zh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float zn(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(zh(i),zh(i+vec2(1.,0.)),u.x),mix(zh(i+vec2(0.,1.)),zh(i+1.),u.x),u.y);}
float zf(vec2 p){return zn(p)*.5+zn(p*2.03+7.)*.27+zn(p*4.1+3.)*.15+zn(p*8.3)*.08;}
// snieg: niebieskawy cien, cieplo slonca, przeswit pod swiatlo i iskierki
vec3 snieg(vec3 n,vec3 p,float sv,float ao){vec3 v=normalize(p-cam);float d=length(p-cam),nl=max(dot(n,sun),0.),pt=max(dot(v,sun),0.);vec3 a=vec3(.83,.88,.96);
 vec3 c=a*(mix(vec3(.20,.27,.45),vec3(.31,.40,.62),n.y*.5+.5)*ao+kolSun*sv*(nl*1.30+.10+.20*pt*pt*pt));
 vec2 q=p.xz*mix(260.,90.,smoothstep(2.,9.,d));vec2 g=floor(q);float z=zh(g),f=smoothstep(.5,.1,length(fract(q)-.5));vec3 m=normalize(vec3(zh(g+3.)-.5,.55,zh(g+9.)-.5));float bl=pow(max(dot(reflect(v,m),sun),0.),26.)*step(.80,z)*f*smoothstep(16.,3.,d);c+=(kolSun*2.6*bl+vec3(.25,.35,.6)*step(.985,z)*f*smoothstep(9.,2.,d)*.35)*(.12+.88*sv);return c;}
vec3 lisc(vec3 t,float r){float zi=smoothstep(.0,.06,t.g-t.r*.92);float l=dot(t,vec3(.3,.6,.1));vec3 a=r<.45?vec3(1.45,.88,.14):r<.75?vec3(1.40,.52,.10):r<.9?vec3(1.05,.26,.08):vec3(.85,.95,.16);return mix(t*mix(vec3(.90,.80,.62),vec3(1.20,.92,.55),r),l*a*1.15,zi*jes);}
`;
const BUMP=`vec3 bump(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n+n*1e-9-g);}
vec3 bump2(vec3 n,vec3 p,float h,float hx,float hy){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);return normalize(abs(det)*n+n*1e-9-sign(det)*((hx-h)*r1+(hy-h)*r2));}`;
const V=`varying vec3 wp,wn;varying vec2 vuv;varying float rnd;`,INS=`mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
`;
const vs=`void main(){${INS} vec4 w=M*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*7.31+M[3][2]*3.17);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const bark={vert:COMMON+V+vs,frag:COMMON+BUMP+V+`uniform sampler2D tBark;uniform vec3 tint;uniform float bezS;void main(){vec3 t=texture2D(tBark,vuv).rgb;vec3 kw=vec3(.4,.4,.2);vec2 ux=dFdx(vuv),uy=dFdy(vuv);float hh=dot(texture2D(tBark,vuv).rgb,kw),hx=dot(texture2D(tBark,vuv+ux).rgb,kw),hy=dot(texture2D(tBark,vuv+uy).rgb,kw);vec3 v=normalize(wp-cam);float d=length(wp-cam);float bs=.032*smoothstep(20.,3.,d);vec3 n=bump2(normalize(wn),wp,hh*bs,hx*bs,hy*bs);t*=tint*(.85+.4*rnd);
 float sz=0.;if(zima>.5&&bezS<.5){vec3 wm=normalize(wn);float q=zn(wp.xz*3.+wp.y*2.)*.5+zn(wp.xy*7.+wp.z*5.)*.3+hh*.5;sz=clamp(smoothstep(.30,.52,wm.y+q*.45-.12)+smoothstep(.62,.80,dot(wm,normalize(vec3(.55,.15,.80)))*.6+q*.62)*.9*step(wm.y,.5),0.,1.);t*=vec3(.82,.86,.95);}
 float h=wp.y-gz(wp.xz);float up=n.y*.5+.5;vec3 amb=pano(normalize(vec3(n.x,max(n.y,-.1)+.15,n.z<0.?n.z:-abs(n.z)*.4-.2)),6.)*.26+vec3(.07,.085,.03)*(1.-up)+vec3(.08,.095,.09)*up;amb*=.42+.58*smoothstep(-.05,1.2,h);if(noc>.5)amb=vec3(.40,.45,.43)*(.62+.38*up);
 float nl=max(dot(n,sun),0.),sv=sunVis(wp+normalize(wn)*vec3(.34,.0,.34));float gr=pow(max(1.-abs(dot(n,v)),0.),3.)*smoothstep(-.45,.4,dot(n,sun));
 gN=n;vec3 c=t*amb*1.15+t*kolSun*(nl*6.0+pow(max(dot(n,sun)*.5+.5,0.),3.)*.8)*sv+kolSun*gr*.42*sv+t*light(wp.xz)*kolSun*.7*exp(-max(h,0.)*1.6);
 if(sz>0.)c=mix(c,snieg(normalize(mix(normalize(wn),n,.35)),wp,sv,.55+.45*up),sz);
gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const rekw={vert:bark.vert,frag:bark.frag.replace('float bs=.032','float bs=.010').replace('amb*=.42+.58*smoothstep(-.05,1.2,h);','amb*=.66+.34*smoothstep(-.05,.9,h);amb+=vec3(.05,.055,.035);')};
// ocynk: krysztalki cynku, drobne rysy, ciemne odbicie ziemi od dolu, jasne niebo od gory, przy dysku odbija sie jego kolor
export const stal={vert:bark.vert,frag:COMMON+BUMP+V+`uniform sampler2D tBark;uniform float lanc;uniform vec2 kosz;uniform vec3 kolD;
float hq(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 krys(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,e=9.;vec3 b=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),q=i+g;vec3 r=g+vec3(hq(q),hq(q+7.1),hq(q+13.7))-f;float l=dot(r,r);if(l<d){e=d;d=l;b=q;}else e=min(e,l);}return vec3(hq(b+3.3),hq(b+9.1),sqrt(e)-sqrt(d));}
void main(){vec3 n=normalize(wn),v=normalize(wp-cam);if(dot(n,v)>0.)n=-n;vec3 n0=n;vec3 lp=vec3(wp.x-kosz.x,wp.y-gz(kosz),wp.z-kosz.y);float d=length(wp-cam),bl=smoothstep(2.2,.35,d);vec3 t;float cien=1.;
 vec3 kr=vec3(.5);if(bl>0.)kr=krys((lp+.0025*sin(lp.yzx*900.))*mix(170.,300.,lanc));
 if(lanc>.5){float r=length(lp.xz);t=vec3(.60,.61,.63)*mix(.38,1.,smoothstep(.05,.25,r))*(.78+.40*rnd);}else t=texture2D(tBark,vuv).rgb*1.02;
 t*=1.+(kr.x-.5)*.16*bl;t*=1.-.05*bl*smoothstep(.10,.0,kr.z);
 // rysy i odciski wzdluz preta
 float ry=hq(floor(vec3(lp.x*900.,lp.y*60.,lp.z*900.)))*.6+hq(floor(vec3(lp.x*140.,lp.y*1700.,lp.z*140.)))*.4;n=normalize(n+bl*(vec3(kr.x,kr.y,fract(kr.x*7.3))-.5)*.13+bl*(ry-.5)*.09*vec3(1.,.4,-1.));
 // spoiny: preciki dospawane do obreczy
 float an=atan(lp.z,lp.x)*4.774648,sp=0.;if(lanc<.5&&length(lp.xz)>.30){float q=abs(fract(an)-.5);float h=min(min(abs(lp.y-.768),abs(lp.y-.668)),abs(lp.y-.574));sp=smoothstep(.16,.03,.5-q)*smoothstep(.017,.006,h);t=mix(t,t*vec3(.52,.44,.37)*(.6+.8*kr.y),sp*.85);n=normalize(n+sp*bl*(vec3(kr.y,kr.x,.5)-.5)*.6);}
 vec3 R=reflect(v,n);float gora=smoothstep(-.30,.42,R.y+(ry-.5)*.10);vec3 nb=pano(normalize(vec3(R.x,abs(R.y)*.75+.10,-abs(R.z)-.05)),mix(3.,2.2,bl));nb=mix(nb,nb*nb*1.25,.55);
 vec3 zi=vec3(.085,.070,.032)*(.45+1.1*sunVis(wp));vec3 kd=disc-wp;float od=dot(kd,kd);zi=mix(zi,kolD*(.30+.55*sunVis(disc)),clamp(max(dot(R,normalize(kd)),0.)*.030/(od+.045)*.55,0.,.55));
 nb*=mix(1.,mix(.26,1.12,smoothstep(.25,.8,.5+.5*sin(R.x*8.5+R.y*5.5+sin(R.z*6.)*1.3))),bl*mix(.55,.95,lanc));vec3 e=mix(zi,nb*1.15,gora);float sv=.12+.88*sunVis(wp+vec3(0.,.03,0.)),c1=max(dot(-v,n),0.),f=.58+.42*pow(1.-c1,4.),s=max(dot(R,sun),0.);
 cien=mix(1.,.50+.50*smoothstep(-.9,.5,n0.y+.4*dot(normalize(vec3(lp.x,0.,lp.z)),n0)),1.-lanc);
 vec3 c=t*cien*(min(e,vec3(1.1))*f*1.12+vec3(.030,.034,.030)*(1.+n.y))+t*kolSun*sv*(max(dot(n,sun),0.)*.30+pow(s,14.)*.42*(.6+.8*kr.y)+pow(s,120.)*7.);
 if(noc>.5){for(int i=0;i<6;i++){vec3 g=ogn[i].xyz-wp;float r2=dot(g,g);c+=t*OGK*ogn[i].w*pow(max(dot(R,g/sqrt(r2)),0.),14.)*5./(1.+r2*.5);}}gN=n;gl_FragColor=vec4(fogged(c,wp),1.);}`};
// daleki pek lancuchow: stozek z pionowymi smugami zamiast setek migocacych ogniw
export const pek={vert:bark.vert,frag:COMMON+BUMP+V+`uniform float il;void main(){float a=vuv.x*6.28318*12.;float k=.30+.34*smoothstep(.2,.9,sin(a)*.5+.5);vec3 c=pano(vec3(0.,.5,-.86),4.)*.55+kolSun*sunVis(wp)*.22;gl_FragColor=vec4(fogged(c,wp),k*il);}`};
// plomien: plaska karta zwrocona do kamery, ksztalt z szumu; iskry i poswiata osobno
export const plomien={vert:COMMON+`attribute vec4 og;varying vec2 q;varying float f,sz;void main(){vec3 w0=(modelMatrix*vec4(og.xyz,1.)).xyz;vec3 r=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));q=position.xy;f=fract(og.x*3.71+og.z*1.93+og.y*5.1);sz=og.w;float s=og.w;float d=length(w0-cam);vec3 w=w0+r*position.x*s*.62+vec3(0.,1.,0.)*(position.y*.5+.38)*s*1.35;w.x+=sin(time*3.1+f*40.)*.05*s*(position.y+1.);w+=normalize(cam-w0)*min(.05,d*.2);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
frag:`varying vec2 q;varying float f,sz;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+1.),u.x),u.y);}
void main(){float y=q.y*.5+.5,t=time*1.0+f*37.;vec2 p=vec2(q.x*1.7,y*2.1-t*1.9);float z=n(p*1.6+f*9.)*.6+n(p*3.7+4.)*.28+n(p*8.)*.12;float x=q.x+(z-.5)*.95*y*(.5+y);float w=mix(.62,.05,pow(y,.85))*smoothstep(-.02,.16,y);float d=1.-abs(x)/max(w,.02);d+=(z-.55)*1.5*y;float a=smoothstep(0.,.55,d)*smoothstep(1.,.72,y+(1.-z)*.25);float g=clamp(d*1.25*(1.15-y*.75),0.,1.);
 vec3 c=mix(vec3(1.6,.22,.02),vec3(2.9,1.05,.12),smoothstep(.05,.45,g));c=mix(c,vec3(3.6,2.5,.95),smoothstep(.50,.95,g));c=mix(c,vec3(.25,.45,1.6),smoothstep(.13,.0,y)*.45*step(sz,.3));gl_FragColor=vec4(c*a,a*.55);}`};
export const poswiata={vert:COMMON+`attribute vec4 og;varying vec2 q;varying float f;void main(){vec3 w0=(modelMatrix*vec4(og.xyz,1.)).xyz;w0.y+=og.w*.45;vec4 v=viewMatrix*vec4(w0,1.);v.xy+=position.xy*(.9+og.w*2.3);v.z+=.3;q=position.xy;f=(.85+.15*sin(time*11.+og.x*9.)*sin(time*7.3+og.z*5.))*smoothstep(.4,2.5,-v.z)*(og.w<.55?.30:1.);gl_Position=projectionMatrix*v;}`,frag:`varying vec2 q;varying float f;void main(){float r=length(q);float a=pow(max(1.-r,0.),2.6);gl_FragColor=vec4(vec3(1.,.36,.07)*a*f*.34,1.);}`};
export const iskry={vert:COMMON+`attribute vec4 og;attribute vec3 los;varying float a;uniform float ph;void main(){float t=fract(time*(.28+.30*los.x)+los.y);vec3 p=(modelMatrix*vec4(og.xyz,1.)).xyz;float s=og.w;p.y+=s*(.3+t*(2.2+1.6*los.z));p.x+=(los.x-.5)*s*.5+sin(t*7.+los.y*30.)*.16*s*t*2.;p.z+=(los.z-.5)*s*.5+cos(t*6.+los.x*30.)*.16*s*t*2.;vec4 v=viewMatrix*vec4(p,1.);a=(1.-t)*smoothstep(0.,.08,t)*step(.25,s);gl_Position=projectionMatrix*v;gl_PointSize=clamp(ph*.013*(1.-.5*t)/-v.z,1.,ph*.012);}`,frag:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(3.2,1.15,.22)*a*smoothstep(.5,.1,r),1.);}`};
export const card={vert:COMMON+V+`void main(){${INS} vec4 w=M*vec4(position,1.);float h=max(position.y,0.);float g=podmuch(w.xz);float k=length(position.xz)*.017+h*.0016;vec3 s=vec3(sin(time*1.5+w.x*1.3+w.y*.9),.7*sin(time*2.1+w.z*1.7+w.x),cos(time*1.3+w.z*1.1))*k*(.45+.7*g);w.xyz+=s;w.xyz+=normal*sin(time*5.+w.x*9.+w.z*7.)*.004*g;
 wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*5.31+M[3][2]*2.17+floor(uv.x*2.)*.37+floor(uv.y*2.)*.21);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+`uniform sampler2D tLeaf;uniform float shade,siz;void main(){vec4 t=texture2D(tLeaf,vuv);vec2 dx=dFdx(vuv*siz),dy=dFdy(vuv*siz);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float a=t.a*(1.+lod*.2);vec3 v=normalize(wp-cam);vec3 gn=normalize(cross(dFdx(wp),dFdy(wp))+vec3(0.,1e-9,0.));a*=smoothstep(.04,.24,abs(dot(gn,v)));a*=smoothstep(.6,1.7,length(wp-cam));{vec3 dd=disc-cam;float tt=dot(wp-cam,dd)/dot(dd,dd);if(tt>0.&&tt<1.02)a*=smoothstep(.10,.34,length(wp-cam-dd*tt)+step(1.,wp.y-gz(wp.xz)-1.8));}
 a=(a-.42)/max(fwidth(a),.001)+.5;if(a<.05)discard;float s=max(dot(v,sun),0.),h=wp.y-gz(wp.xz);vec3 b=lisc(t.rgb,rnd);vec3 n=normalize(wn);float sv=sunVis(wp);float nl=dot(n,sun);
 vec3 c=b*shade*(.20+.26*clamp(h*.1,0.,1.)+.10*n.y);c+=b*kolSun*sv*(1.05*max(nl,0.)+.55+3.3*pow(s,3.));c*=.55+.45*smoothstep(0.,.5,h);
 gl_FragColor=vec4(fogged(c,wp),clamp(a,0.,1.));}`};
export const ground={vert:COMMON+V+`void main(){vec3 p=position;p.z=p.z*pat+floor(cam.z/2.)*2.;p.x+=floor(cam.x/2.)*2.;p.y=gz(p.xz);wp=p;vec2 e=vec2(.15,0.);wn=normalize(vec3(gz(p.xz-e.xy)-gz(p.xz+e.xy),.3,gz(p.xz-e.yx)-gz(p.xz+e.yx)));vuv=p.xz;rnd=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
frag:COMMON+BUMP+V+`uniform sampler2D tSoil,tMoss;uniform vec2 kosz;
float slady(vec2 p){float y=-p.y,x=p.x-cxf(y),s=0.;for(int k=0;k<2;k++){float yy=y/.78+float(k)*.5,id=floor(yy);vec2 q=vec2(x-(k==0?.15:-.13)-(zh(vec2(id,float(k)))-.5)*.10,(fract(yy)-.5)*.78);q.x+=q.y*.12;s=max(s,smoothstep(1.,.55,length(q*vec2(8.2,3.6)+vec2(.25*sin(q.y*9.),0.))));}return s*smoothstep(3.,6.,y)*smoothstep(9.,7.,y)+s*smoothstep(110.,114.,y);}
float rowek(vec2 p){vec2 d=bruz.zw-bruz.xy;float t=clamp(dot(p-bruz.xy,d)/max(dot(d,d),1e-4),0.,1.);float r=length(p-bruz.xy-d*t)+(zn(p*14.)-.5)*.05;float w=brs.x*(.75+.55*t);return brs.y*(smoothstep(w,w*.35,r)-.45*smoothstep(w*.55,0.,abs(r-w*1.25)));}
float hsn(vec2 p){return zf(p*.55)*.16+zf(p*vec2(1.6,2.9)+11.)*.045+zn(p*11.)*.007-.050*slady(p)-.10*rowek(p);}
void main(){vec2 p=wp.xz;if(zima>.5){float d=length(wp-cam),e=mix(.012,.12,smoothstep(1.,16.,d)),k=smoothstep(60.,12.,d);float h0=hsn(p),hx=hsn(p+vec2(e,0.)),hy=hsn(p+vec2(0.,e));vec3 n=normalize(normalize(wn)-vec3(hx-h0,0.,hy-h0)/e*k*.85);float sv=sunVis(wp),ro=max(rowek(p),slady(p)*.6);vec3 l=light(p);
  vec3 c=snieg(n,wp,sv,(.62+.75*dot(l,vec3(.33)))*(1.-.42*clamp(ro,0.,1.)));c=mix(c,c*vec3(.62,.80,1.10),clamp(ro,0.,1.)*.55);vec2 bk=p-kosz;float bd=dot(bk,bk);c*=1.-.45*exp(-bd/.02)-.22*exp(-bd/.2);vec2 q=p-disc.xz;float h=disc.y-wp.y;c*=1.-.34*exp(-dot(q,q)/(.02+.03*h*h))/(1.+max(h,0.));gG=1.;gl_FragColor=vec4(fogged(c,wp),1.);return;}float o=abs(p.x-cxf(-p.y));float nn=sin(p.x*1.7+sin(p.y*.9))*sin(p.y*1.3)*.5;float k=smoothstep(.75,2.1,o+nn*.55)*(1.-.55*jes);float d=length(wp-cam);
 vec3 a=texture2D(tSoil,p/3.1).rgb,b=texture2D(tMoss,p/3.3+.3).rgb;vec3 t=mix(a,b*vec3(1.75,1.35,1.25),k);t=mix(t,t*vec3(1.3,.88,.52),jes*.5);t*=.72+.7*texture2D(tMoss,p/23.).g*2.;
 float mokro=smoothstep(-.02,-.22,gz(p)-g0(p));t*=1.-.55*mokro;
 float hh=dot(mix(texture2D(tSoil,p/3.1,1.2).rgb,texture2D(tMoss,p/3.3+.3,1.2).rgb,k),vec3(.5,.4,.1));vec3 n=bump(normalize(wn),wp,hh*.085*smoothstep(14.,2.5,d));float sv=sunVis(wp);vec3 l=light(p);float nl=max(dot(n,sun),0.);
 vec3 c=t*(vec3(.18,.20,.16)+l*.40)+t*kolSun*sv*(nl*5.2+.35);vec2 bk=p-kosz;float bd=dot(bk,bk);c*=1.-.55*exp(-bd/.012)-.30*exp(-bd/.16);vec2 q=p-disc.xz;float h=disc.y-wp.y;c*=1.-.38*exp(-dot(q,q)/(.02+.03*h*h))/(1.+h);
 gG=1.;gl_FragColor=vec4(fogged(c,wp),1.);}`};
const PATCH=`vec2 c=vec2(cam.x,cam.z-patchS.y*.42*pat);vec2 p=c+mod(seed.xy*patchS-c+patchS*.5,patchS)-patchS*.5;float o=abs(p.x-cxf(-p.y));float n=sin(p.x*1.7+sin(p.y*.9))*sin(p.y*1.3)*.5;float path=smoothstep(.7,2.2,o+n*.6);float d=distance(p,cam.xz);float edge=smoothstep(patchS.y*.9,patchS.y*.6,d)*smoothstep(patchS.x*.5,patchS.x*.40,abs(p.x-c.x));float gy=gz(p),dol=g0(p)-gy;
 vec2 q=p-disc.xz;float za=q.y;float slad=exp(-max(za,0.)*.42)*smoothstep(-.25,.15,za)*exp(-q.x*q.x*1.5)*smoothstep(1.7,.25,disc.y-gy)*ped;`;
export const grass={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform vec3 blade;uniform float ped;varying vec3 col,wp;void main(){${PATCH}
 float clump=.62+.62*sin(p.x*.9+sin(p.y*.7)*1.5)*sin(p.y*.8+p.x*.3);float H=blade.y*mix(.22,1.,path)*(.5+.8*seed.z)*edge*clump*(path<.25&&seed.w<.6?0.:1.)*(1.-smoothstep(.05,.2,dol))*(1.-.45*jes);if(seed.z>.965)H*=1.5;H*=smoothstep(.35,1.25,d);H*=1.-.72*exp(-dot(q,q)*2.2)*smoothstep(.45,.08,disc.y-gy);
 float t=position.y,a=fract(seed.w*7.7)*6.283;vec2 dir=vec2(cos(a),sin(a)),side=vec2(-dir.y,dir.x);float bend=(.22+.62*seed.z)*H;float g=podmuch(p);float dr=sin(time*(4.+3.*seed.z)+seed.w*40.);
 vec2 wd=vec2(.8+.0*g,.35);vec2 off=dir*bend*t*t+side*position.x*blade.x*(1.-pow(t,2.2))*(1.+d*.05);off+=wd*(g*.30+.05*dr*(.4+g))*H*t*t;
 float r=exp(-dot(q,q)*3.)*smoothstep(1.1,.12,disc.y-gy);vec2 od=normalize(q+vec2(.001,.002));off+=od*r*.24*t+vec2(sign(q.x)*slad*.13+slad*.05*sin(time*19.+seed.z*9.),slad*.12)*t*t;
 float len2=dot(off,off);vec3 w=vec3(p.x,gy,p.y);w.xz+=off;w.y+=sqrt(max(H*H*t*t-len2*.75,.0004*t));wp=w;
 float sv=sunVis(vec3(p.x,gy+H*t,p.y));vec3 v=normalize(w-cam);float s=max(dot(v,sun),0.);float su=fract(seed.w*13.1);
 vec3 tip=mix(vec3(.17,.25,.030),vec3(.33,.36,.055),seed.z);tip=mix(tip,vec3(.50,.42,.16),step(.87-.45*jes,su)*.75);vec3 k=mix(vec3(.045,.060,.012),tip,pow(t,.7));float ao=.42+.58*t;
 vec3 sn=normalize(vec3(dir.x*.8,.9,dir.y*.8));col=k*(.30+.15*g*t)*ao+k*kolSun*sv*ao*(1.35*max(dot(sn,sun),0.)+.35)+mix(tip,vec3(.86,.80,.13),.60)*kolSun*sv*t*t*(.10+.85*pow(s,2.5));col+=vec3(.05,.055,.025)*g*t*t*(.25+sv);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,frag:COMMON+`varying vec3 col,wp;void main(){gG=1.;gl_FragColor=vec4(fogged(col,wp),1.);}`};
// pojedyncze liscie na sciezce: podrywa je ped dysku
export const litter={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform float ped;varying vec3 wp,kol;varying vec2 vuv;void main(){${PATCH}
 float on=step(seed.w*1.05,1.12-path*.85+jes*.4)*edge*(1.-smoothstep(.02,.12,dol));float S=(.055+.045*seed.z)*on;float a=seed.w*40.;vec3 l=vec3(position.x*.72,position.z,position.y-.5);l.y+=(abs(l.x)*.55+l.z*l.z*(.5*seed.z))*.9;float lot=slad*.22*step(.72,seed.z);float b=(seed.z-.5)*.9+lot*(5.+9.*seed.w)+sin(time*3.+a)*.10*podmuch(p);
 l.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*l.yz;l.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*l.xz;vec3 w=vec3(p.x,gy+.014+.018*seed.z,p.y)+l*S;w.y+=lot*(.55*seed.w+.16)*on;w.x+=lot*sign(q.x)*.45*seed.z+wiatr*.15*lot;w.z+=lot*.4*seed.w;
 wp=w;vuv=vec2(position.x+.5,position.y);float r=fract(seed.w*17.);kol=r<.4?vec3(.82,.46,.20):r<.7?vec3(1.05,.70,.30):r<.9?vec3(.55,.30,.14):vec3(.55,.62,.18);kol=mix(kol,kol*vec3(1.35,1.,.7),jes);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
frag:COMMON+`varying vec3 wp,kol;varying vec2 vuv;uniform sampler2D tOne;void main(){vec4 t=texture2D(tOne,vuv);if(t.a<.45)discard;vec3 n=normalize(cross(dFdx(wp),dFdy(wp))+vec3(0.,1e-9,0.));vec3 v=normalize(wp-cam);if(dot(n,v)>0.)n=-n;float l=dot(t.rgb,vec3(.33));vec3 b=kol*l*1.25;float sv=sunVis(wp);float nl=dot(n,sun);vec3 c=b*(.24+.12*n.y)+b*kolSun*sv*(max(nl,0.)*2.2+max(-nl,0.)*1.3+.12);gG=1.;gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const flower={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform float ped;varying vec3 wp,kol;void main(){${PATCH}
 float on=edge*step(.35,path)*step(.55,sin(p.x*.5+1.)*sin(p.y*.37)+seed.z*.35)*(1.-smoothstep(.05,.2,dol))*(1.-step(.5,jes)*.8);float H=.16+.14*seed.z;float a=seed.w*20.;vec3 l=position;l.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*l.xz;l.y=l.y>.5?H+(l.y-1.)*1.:l.y*H;vec3 w=vec3(p.x,gy,p.y)+l*on;float g=podmuch(p);float k=clamp(l.y/H,0.,1.3);w.xz+=(vec2(.8,.35)*g*.07+vec2(wiatr*.10,0.)+vec2(sign(q.x)*slad*.12,slad*.1))*k*k*on;wp=w;
 float r=length(position.xz);vec3 b=position.y<.5?vec3(.08,.2,.03):r<.012?vec3(1.,.72,.08):seed.w<.55?vec3(.95,.95,.98):seed.w<.8?vec3(.55,.45,.95):vec3(1.,.82,.18);float sv=sunVis(w);float s=max(dot(normalize(w-cam),sun),0.);kol=b*(.62+kolSun*sv*(.9+1.2*s*s));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,frag:COMMON+`varying vec3 wp,kol;void main(){gG=1.;gl_FragColor=vec4(fogged(kol,wp),1.);}`};
export const water={vert:COMMON+V+`void main(){vec3 p=position;p.y=g0(p.xz)-.20;wp=p;wn=vec3(0,1,0);vuv=p.xz;rnd=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
frag:COMMON+BUMP+V+`uniform vec3 rip;void main(){vec2 p=wp.xz;float gl=wp.y-gz(p);if(gl<-.01)discard;vec3 v=normalize(wp-cam);vec2 q=p*7.5;q.x-=time*2.2;vec2 g=vec2(cos(q.x*1.7+sin(q.y*2.1+time))+.6*cos(q.x*3.9-q.y*2.+time*2.),cos(q.y*2.3+q.x+time*1.4)+.6*sin(q.y*4.7-q.x*1.3-time*1.7))*.030;
 vec2 e=p-rip.xy;float r=length(e),w=r-rip.z*1.7;g+=e/(r+.01)*sin(w*22.)*exp(-w*w*9.)*exp(-rip.z*1.3)*.5;vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 R=reflect(v,n);R.y=abs(R.y);float f=.03+.97*pow(max(1.-max(dot(-v,n),0.),0.),5.);float sv=sunVis(wp);
 vec3 dn=mix(vec3(.085,.070,.028),vec3(.012,.026,.016),smoothstep(0.,.32,gl))*(.7+2.*sv);vec3 c=mix(dn,pano(R,.5)*.85,clamp(f*1.15+.03,0.,1.));c+=kolSun*sv*pow(max(dot(R,sun),0.),260.)*14.;c+=vec3(.55,.55,.45)*smoothstep(.07,.0,gl+.03*sin(q.x*2.+q.y*3.))*(.4+sv)*.6;if(noc>.5){vec3 o=vec3(0.);for(int i=0;i<6;i++){vec3 d=normalize(ogn[i].xyz-wp);o+=OGK*ogn[i].w*pow(max(dot(R,d),0.),90.)*1.6;}c=c*.6+o*1.1;}gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const discS={vert:COMMON+`varying vec3 lp,wp,wn;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+`varying vec3 lp,wp,wn;uniform float blurS,moc,rR,rN,wMenu,sn;uniform vec3 kol,kolR,kolS;uniform sampler2D tRant,tGraf;${SLADY}uniform vec3 kc[3];uniform float kcS;float r0(float r){return r<rR-.004?.0170:r<rR?.0128:.0040;}float odc(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}void main(){float spod=1.-smoothstep(-.0004,.0004,lp.y-(r0(length(lp.xz))));float r=length(lp.xz),a=atan(-lp.z,lp.x);float st=0.;if(r<.0665){for(int i=0;i<7;i++){float t=(float(i)-3.)*.16*blurS,c0=cos(t),s0=sin(t);st+=texture2D(tGraf,mat2(c0,s0,-s0,c0)*vec2(lp.x,-lp.z)/.133+.5).r;}st/=7.;}{/* smugi przy krawedzi plyty: zwezaja sie, wiec widac obrot */float rs=rN>.0790?.0690:.0610,s2=0.;if((wMenu<.5||wMenu>1.5)&&r>rs-.007&&r<rs+.0062){float ap=fwidth(r)*.8;for(int i=0;i<7;i++){float k=fract((a+(float(i)-3.)*.034*blurS*2.)*.4774648),g=.0050*k*smoothstep(1.,.985,k)*step(.14,k);s2+=smoothstep(g+ap,g-ap,abs(r-rs+.004*(1.-k)))*step(.0002,g);}st=max(st,s2/7.);}}
 {float v=(r-rN)/.0148,q=0.,al=a+1.5708;if(v>0.&&v<1.&&wn.y*step(0.,wn.y)>-1.&&lp.y>.0060){float px=fwidth(r)*30.;for(int i=0;i<7;i++)q+=textureLod(tRant,vec2(.5-(al+(float(i)-3.)*.021*blurS*2.)/6.28318,v),clamp(px,0.,3.)).r;st=max(st,q/7.);}}if(spod>.5)st*=.30;
 vec3 b=mix(mix(kol,kolR,smoothstep(rR-.0004,rR+.0004,r)),kolS,st);vec3 kr=vec3(0.);if(brud>.5){b=brudny(b,slady(lp.xz,blurS),lp.xz);if(rosa>.02&&wn.y>0.)kr=krople(lp.xz,rosa);b*=1.-.38*kr.z*smoothstep(.2,1.,length(kr.xy));}vec3 n=normalize(wn),v=normalize(wp-cam);float bli=smoothstep(1.6,.35,length(wp-cam));{/* drobne kola po formie i rysy na plastiku */float w=fract(sin(floor(r*5200.)*12.99)*43758.5)-.5;vec3 k=vec3(lp.x,0.,lp.z)/max(r,.001);n=normalize(n+k*w*.030*bli*(1.-st));}if(dot(n,v)>0.)n=-n;if(kr.z>0.)n=normalize(mix(n,n+vec3(kr.x,0.,kr.y)*.85,kr.z));float sv=wMenu>.5?1.:.25+.75*sunVis(wp+vec3(0.,.05,0.));float nl=max(dot(n,sun),0.),tr=max(dot(-n,sun),0.);vec3 R=reflect(v,n);float fr=.045+.7*pow(max(1.-max(dot(-v,n),0.),0.),4.);
 float ra=smoothstep(rR-.002,rR+.002,r),prz=mix(1.,.84,ra)*(1.-.34*exp(-pow((r-rR)/.00075,2.))*(1.-spod))*(1.+.16*exp(-pow((r-rR+.0021)/.0011,2.)));vec3 c=b*prz*(.29+.13*n.y)+b*prz*kolSun*sv*(.60*nl+mix(.60,.35,ra)*tr)+b*b*kolSun*sv*mix(.10,.22,ra)*pow(max(1.-max(dot(-v,n),0.),0.),2.);
 vec3 Rg=normalize(vec3(R.x,sqrt(R.y*R.y+.02)+.04,R.z)),od=pano(Rg,2.5);c+=od*(min(fr,.34)*mix(.36,.20,ra)+.030)+kolSun*sv*(pow(max(dot(R,sun),0.),160.)*2.2+pow(max(dot(R,sun),0.),18.)*.035);
 {/* stempel z folii: odbija otoczenie jak metal, przy ruchu lekko zmienia barwe */float fo=st*(1.-spod);if(fo>.01){float ph=dot(R,vec3(2.3,1.7,2.9))*3.+a;vec3 te=1.+.16*cos(ph+vec3(0.,2.1,4.2));vec3 me=kolS*te*(.40+.10*n.y+kolSun*sv*(.66*nl+.10)+pano(Rg,4.)*.40)+kolSun*sv*pow(max(dot(R,sun),0.),40.)*.9;c=mix(c,me,fo*.92);}}
 if(sn>.01){vec2 q=lp.xz;float k=zf(q*34.+3.)*.7+zn(q*120.)*.3,z=smoothstep(1.02-sn*.80,1.10-sn*.80,k+.18*smoothstep(.05,.1,r))*step(0.,wn.y);c=mix(c,snieg(normalize(n+vec3(zn(q*160.)-.5,0.,zn(q*160.+5.)-.5)*.5),wp,sv,.9),z);}if(kcS>.01){vec3 q=wp+sun*.012;float o=min(odc(wp,kc[0],kc[1]),odc(wp,kc[1],kc[2])),o2=min(odc(q,kc[0],kc[1]),odc(q,kc[1],kc[2]));c*=mix(vec3(1.),vec3(.30,.24,.22),kcS*max(smoothstep(.0225,.0095,o),.75*smoothstep(.026,.010,o2)));}if(kr.z>0.)c+=(pano(R,2.)*.30+kolSun*sv*(pow(max(dot(R,sun),0.),40.)*3.5+.10*max(-kr.y,0.)))*kr.z;c+=vec3(1.6,.75,.10)*moc*(.25+pow(max(1.-max(dot(-v,n),0.),0.),2.)*1.6);if(noc>.5){gN=n;c=nocne(c,wp)+pano(R,2.)*fr*.6;}gl_FragColor=vec4(c,1.);}`};
export const solid={vert:bark.vert,frag:COMMON+BUMP+V+`uniform vec3 color;uniform float metal,cloth;void main(){vec3 n=normalize(wn),v=normalize(wp-cam);vec3 R=reflect(v,n);float nl=dot(n,sun),sv=.2+.8*sunVis(wp+vec3(0.,.02,0.));vec3 c;
 if(metal>.5){c=pano(normalize(vec3(R.x,R.y*.8+.12,-abs(R.z))),3.)*vec3(.74,.76,.80)*(.5+.5*n.y)+kolSun*pow(max(dot(R,sun),0.),30.)*3.*sv+.04;}
 else{gN=n;float w=max(nl*.6+.4,0.);float ns=1.;if(cloth>.5){ns=.80+.2*sin(wp.x*760.)*sin(wp.y*700.+wp.z*640.);n=bump(n,wp,ns*.0012);}c=color*ns*(vec3(.50,.52,.46)*(.72+.35*n.y)+kolSun*sv*1.7*w*w)+color*kolSun*sv*pow(max(1.-abs(dot(n,v)),0.),3.)*step(0.,nl)*1.3;if(cloth<-.5)c+=pano(R,3.)*.10+kolSun*pow(max(dot(R,sun),0.),40.)*sv;}
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const wings={vert:COMMON+V+`uniform float fl;void main(){${INS} rnd=fract(M[3][3]*0.+instanceMatrix[0][0]*13.7+float(gl_InstanceID)*.37);vec3 p=position;p.y+=abs(p.x)*sin(time*fl+rnd*9.)*.9;vec4 w=M*vec4(p,1.);wp=w.xyz;wn=vec3(0,1,0);vuv=position.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:COMMON+BUMP+V+`uniform vec3 color;void main(){vec2 q=vuv;float kr=smoothstep(.024,.031,length(q*vec2(1.,1.15)))+smoothstep(.0035,.002,abs(q.x));vec3 c=(rnd<.34?color:rnd<.67?vec3(.92,.88,.70):vec3(.20,.42,.85))*(1.-.85*clamp(kr,0.,1.));c=c*(.5+kolSun*sunVis(wp)*1.2);gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const bitStary={vert:COMMON+V+`attribute vec3 kol;varying vec3 kk;void main(){${INS} vec4 w=M*vec4(position,1.);wp=w.xyz;kk=kol;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:COMMON+BUMP+V+`varying vec3 kk;void main(){gl_FragColor=vec4(fogged(kk*(.6+kolSun*sunVis(wp)*1.3),wp),1.);}`};
export const sky={vert:COMMON+`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,frag:COMMON+`varying vec3 d;void main(){vec3 n=normalize(d);float s=max(dot(n,sun),0.);if(noc>.5){vec3 c=pano(n,0.);float ja=smoothstep(.09,.17,c.b);vec3 a=n*165.;vec3 f=floor(a),r=fract(a)-.5;float h=fract(sin(dot(f,vec3(12.99,78.23,37.72)))*43758.5);c+=ja*smoothstep(.975,1.,h)*smoothstep(.30,.02,length(r))*vec3(.9,1.,1.2)*(1.1+.6*sin(time*2.5+h*900.));
 vec3 e1=normalize(cross(vec3(0.,1.,0.),sun)),e2=cross(sun,e1);vec2 q=vec2(dot(n,e1),dot(n,e2))/.047;float m=s>0.?length(q):9.;float pl=.5+.5*sin(q.x*3.1+sin(q.y*4.3))*sin(q.y*2.7+1.3*sin(q.x*2.1)+.8);vec3 k=vec3(1.55,1.62,1.70)*(.60+.40*smoothstep(.25,.75,pl))*(1.-.25*m*m);c=mix(c,k*.72,smoothstep(1.,.965,m)*step(.02,ja+.6));c+=vec3(.30,.42,.62)*(exp(-max(m-1.,0.)*1.3)*.22+exp(-m*.25)*.12);gl_FragColor=vec4(c,0.);return;}
 gl_FragColor=vec4(pano(n,0.)+kolSun*(pow(s,400.)*3.+smoothstep(.9993,.9998,s)*16.),0.);}`};
const Q=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const bright={vert:Q,frag:`bool zle(vec3 c){return !(c.x>=0.&&c.x<1e4&&c.y>=0.&&c.y<1e4&&c.z>=0.&&c.z<1e4);}varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=min(texture2D(t,u+(vec2(i,j)-.5)*px*2.).rgb,vec3(5.));c*=.25;if(zle(c))c=vec3(0.);gl_FragColor=vec4(c*smoothstep(.75,1.5,dot(c,vec3(.3,.5,.2))),1.);}`};
export const down={vert:Q,frag:`bool zle(vec3 c){return !(c.x>=0.&&c.x<1e4&&c.y>=0.&&c.y<1e4&&c.z>=0.&&c.z<1e4);}varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=min(texture2D(t,u+(vec2(i,j)-.5)*px*2.).rgb,vec3(4.));if(zle(c))c=vec3(0.);gl_FragColor=vec4(c*.25,1.);}`};
// promienie w powietrzu: marsz od oka w glab sceny, w kazdym punkcie pytanie, czy dochodzi slonce
export const promienie={vert:Q,frag:COMMON+`varying vec2 u;uniform sampler2D tD;uniform mat4 ipv;uniform float kroki,klatka;void main(){float z=texture2D(tD,u).r;vec4 h=ipv*vec4(u*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w;vec3 v=p-cam;float d=length(v);v/=d;float m=min(d,42.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+klatka*5.588,vec2(.06711056,.00583715))));float s=max(dot(v,sun),0.);float ph=.10+.55*pow(s,3.)+1.5*pow(s,14.);float a=0.;
 for(int i=0;i<20;i++){if(float(i)>=kroki)break;float t=(float(i)+j)/kroki;t*=t;float dt=2.*sqrt(max(t,.0001))/kroki*m;vec3 q=cam+v*t*m;float y=q.y-g0(q.xz);a+=sunVis(q)*dt*(.35+.65*exp(-max(y,0.)*.22))*exp(-t*m*.018);}
 gl_FragColor=vec4((noc>.5?vec3(.16,.26,.46)*.55:kolSun)*a*ph*(zima>.5?.0030:jez.w>0.?.0075:.014),1.);}`};
export const rays={vert:Q,frag:`bool zle(vec3 c){return !(c.x>=0.&&c.x<1e4&&c.y>=0.&&c.y<1e4&&c.z>=0.&&c.z<1e4);}varying vec2 u;uniform sampler2D t,tD;uniform vec2 sp;uniform float len;void main(){vec2 d=(sp-u)*len/12.;vec3 c=vec3(0);float w=1.,sw=0.;vec2 p=u;for(int i=0;i<12;i++){float sk=step(.99999,texture2D(tD,p).r);vec3 k=min(texture2D(t,p).rgb,vec3(3.));if(zle(k))k=vec3(0.);c+=k*sk*smoothstep(.45,1.2,dot(k,vec3(.4,.4,.2)))*w;sw+=w;w*=.92;p+=d;}gl_FragColor=vec4(c/sw,1.);}`};
export const blur={vert:Q,frag:`varying vec2 u;uniform sampler2D t;uniform vec2 dir;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+dir*1.38).rgb+texture2D(t,u-dir*1.38).rgb)*.316;c+=(texture2D(t,u+dir*3.23).rgb+texture2D(t,u-dir*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`};
export const final={vert:Q,frag:`bool zle(vec3 c){return !(c.x>=0.&&c.x<1e4&&c.y>=0.&&c.y<1e4&&c.z>=0.&&c.z<1e4);}varying vec2 u;uniform sampler2D t,tB,tR,tV,tS,tD;uniform vec2 ctr,nf;uniform float mb,time,asp,ray,foc,dof,jes,moc,spok;uniform vec2 px;uniform vec3 zas;uniform vec4 sm4[4];
float hh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn2(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hh2(i),hh2(i+vec2(1.,0.)),q.x),mix(hh2(i+vec2(0.,1.)),hh2(i+1.),q.x),q.y);}
vec3 agx(vec3 c){c=mat3(.842479062,.0423282423,.0423756549,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*c;c=clamp((log2(max(c,1e-6))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;return mat3(1.196879005,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297441,-.0989611768,1.15107367)*c;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=u-ctr;float r=length(d*vec2(asp,1.));float k=mb*smoothstep(.17,.85,r);vec3 c=vec3(0);float j=h(u*917.+fract(time));if(k<.0015){c=texture2D(t,u).rgb;vec3 o=texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb;c=max(c+clamp((c-o*.25)*.55,-.18,.18),0.);}else{for(int i=0;i<7;i++)c+=min(texture2D(t,u-d*k*(float(i)+j-.5)/7.).rgb,vec3(6.));c/=7.;}
 float z=texture2D(tD,u).r;float D=nf.x*nf.y/(nf.y-z*(nf.y-nf.x));float co=max(smoothstep(foc*4.5,foc*20.,D)*.80*spok,smoothstep(foc*.62,foc*.14,D)*.95)*dof;c=mix(c,texture2D(tS,u).rgb,co);
 c+=texture2D(tV,u).rgb+texture2D(tB,u).rgb*.16+texture2D(tR,u).rgb*vec3(1.,.78,.46)*ray;c+=vec3(1.,.55,.12)*moc*pow(r,3.)*.35;
 if(zle(c)){c=texture2D(tS,u).rgb;}
 c=agx(max(c,0.)*1.24);c=clamp(c,0.,1.);
 if(zas.x>.001){vec2 q0=u-.5,q=q0*vec2(asp,1.);float n1=vn2(q*7.+3.),n2=vn2(q*19.),n3=.5*vn2(mat2(.8,.6,-.6,.8)*q*47.)+.5*vn2(mat2(.6,-.8,.8,.6)*q*83.+9.),n=n1*.55+n2*.3+n3*.15;float cl=0.,gr=0.;for(int k=0;k<4;k++){float pr=clamp(zas.y-float(k),0.,1.);if(pr<=0.)continue;vec2 a=sm4[k].xy,b=sm4[k].zw,dq=b-a;vec2 A=vec2(asp,1.);float t=clamp(dot((u-a)*A,dq*A)/dot(dq*A,dq*A),0.,1.);vec2 m=a+dq*t+vec2(0.,.07*sin(t*3.1416));float r=length((u-m)*A)+(n-.5)*.09,w=.165*smoothstep(pr+.02,pr-.10,t);w*=step(.001,w);cl=max(cl,smoothstep(w,w*.70,r)*step(.01,w));gr=max(gr,smoothstep(.035,.0,abs(r-w*1.04))*step(.01,w));}
  float ks=smoothstep(3.2,4.,zas.y);cl=max(cl,ks*smoothstep(.98,.62,length(q0*vec2(1.55,1.))*1.45+(n-.5)*.35));float po=zas.x*(1.-cl);float ka=vn2(mat2(.6,.8,-.8,.6)*q*150.)-.5,sw=.20+.15*n1+.07*n2+.17*smoothstep(-.5,.6,q0.y)+.04*sin(zas.z*1.3)+.09*ka;sw+=.35*smoothstep(.90,.99,vn2(q*115.+31.));/* sylwetka przeswieca przez snieg */sw*=.80+.30*smoothstep(.15,.7,dot(texture2D(tS,u).rgb,vec3(.33)));sw+=.16*gr*(1.-cl);sw*=.90+.20*n3;
  float yb=dot(c,vec3(.3,.55,.15));float kol=1.-zas.x*(1.-smoothstep(.6,3.6,zas.y));c=mix(vec3(yb)*mix(.75,1.,kol),c,kol);vec3 sc=mix(vec3(sw),vec3(sw)*vec3(1.75,1.95,2.25),smoothstep(1.,4.,zas.y));sc=min(sc*mix(1.05,1.25,smoothstep(1.,4.,zas.y)),vec3(.95));c=mix(c,sc,smoothstep(.0,.55,po));}c=mix(c,c*c*(3.-2.*c),.66);float y=dot(c,vec3(.3,.55,.15));c=mix(vec3(y),c,1.30);c+=(1.-y)*vec3(.022,.020,.018);
 vec2 q=(u-.5)*vec2(min(asp,1.4),1.);c*=1.-.46*pow(dot(q,q)*1.7,1.25);c+=(j-.5)*.018;gl_FragColor=vec4(c,1.);}`};

// jezioro: odbicie lasu z drugiej kamery, glebia przy brzegu, drobna fala i iskry slonca
export const lake={vert:COMMON+V+`uniform mat4 tm;varying vec4 rc;void main(){vec3 p=position;wp=p;wn=vec3(0,1,0);vuv=p.xz;rnd=0.;rc=tm*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
frag:COMMON+V+`uniform sampler2D tO;uniform vec3 rip;varying vec4 rc;
vec2 fala(vec2 p,float d){vec2 g=vec2(0.);float t=time;
 float a1=1./(1.+d*.02),a2=1./(1.+d*.07),a3=1./(1.+d*.22);
 vec2 k=vec2(.8,1.1);g+=k*cos(dot(p,k)-t*1.1+sin(p.x*.5))*.0085*a1;k=vec2(-1.5,1.7);g+=k*cos(dot(p,k)-t*1.6+1.7*sin(p.y*.31))*.0050*a1;
 k=vec2(3.3,4.1);g+=k*cos(dot(p,k)-t*2.7+sin(p.x*1.9))*.0033*a2;k=vec2(-5.2,3.);g+=k*cos(dot(p,k)-t*3.1+1.3*sin(p.y*1.3))*.0024*a2;
 k=vec2(9.,12.);g+=k*cos(dot(p,k)-t*4.8+2.*sin(p.x*3.1))*.0013*a3;k=vec2(-14.,8.);g+=k*cos(dot(p,k)-t*5.6+2.*sin(p.y*4.3))*.0010*a3;
 return g*(.45+1.1*podmuch(p*.6));}
void main(){vec2 p=wp.xz;float gl=wp.y-gz(p);if(gl<-.01||ej(p)>2.)discard;vec3 vv=wp-cam;float d=length(vv);vec3 v=vv/d;vec2 g=fala(p,d);
 vec2 e=p-rip.xy;float r=length(e),w=r-rip.z*1.9;g+=e/(r+.01)*sin(w*17.)*exp(-w*w*5.)*exp(-rip.z*.9)*.42;
 vec3 n=normalize(vec3(-g.x,1.,-g.y));float f=.025+.975*pow(max(1.-max(dot(-v,n),0.),0.),5.);float sv=sunVis(wp);
 vec2 u=rc.xy/rc.w+vec2(-g.x*.55,-abs(g.y)*.9)*(.25+.75*smoothstep(1.,14.,d));vec3 o=texture2D(tO,clamp(u,vec2(.002),vec2(.998))).rgb;
 vec3 dno=mix(vec3(.13,.095,.04),vec3(.008,.030,.024),smoothstep(.02,.65,gl));vec3 c=dno*(.45+1.25*sv*kolSun);
 c=mix(c,o,clamp(f*1.2+.045,0.,1.));vec3 R=reflect(v,n);R.y=abs(R.y);
 vec2 ig=vec2(sin(p.x*23.+2.3*sin(p.y*9.+time*2.1)-time*3.1),sin(p.y*19.+2.1*sin(p.x*11.-time*1.7)+time*2.6))*(.030+.05*podmuch(p*.6))/(1.+d*.03);vec3 R2=reflect(v,normalize(vec3(-g.x*1.6-ig.x,1.,-g.y*1.6-ig.y)));R2.y=abs(R2.y);
 float s=max(dot(R2,sun),0.),s1=max(dot(R,sun),0.);c+=kolSun*sv*(pow(s,1500.)*17.+pow(s1,60.)*.16);
 c+=vec3(.75,.78,.70)*smoothstep(.055,.0,gl+.018*sin(p.x*5.+time)*sin(p.y*4.-time*.7))*(.25+.8*sv)*.55;
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
// trzciny i lilie: kolor w wierzcholkach, zginane wiatrem
export const zielsko={vert:COMMON+V+`attribute vec3 kol;varying vec3 kk;void main(){${INS} vec4 w=M*vec4(position,1.);float h=max(position.y,0.);float q=podmuch(w.xz);w.xz+=vec2(.8,.35)*h*h*(.035+.10*q+.02*sin(time*3.+w.x*5.+w.z*3.));wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*5.31+M[3][2]*2.17);kk=kol*(.8+.45*rnd);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+V+`varying vec3 kk;void main(){vec3 v=normalize(wp-cam);vec3 n=normalize(wn);float sv=sunVis(wp),s=max(dot(v,sun),0.);float h=clamp(wp.y+.2,0.,1.4);vec3 c=kk*(.26+.12*h)+kk*kolSun*sv*(.55+.9*max(dot(n,sun),0.)+2.4*pow(s,3.)*min(h*2.,1.));gl_FragColor=vec4(fogged(c,wp),1.);}`};

// postac ze szkieletem w swietle lasu
export const postac={vert:COMMON+V+`varying vec3 vk;
#include <skinning_pars_vertex>
void main(){vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*objectNormal);vuv=uv;rnd=0.;vk=vec3(1.);
#ifdef USE_COLOR
vk=color.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+`varying vec3 vk;uniform sampler2D tC;uniform vec3 color;uniform float maT;void main(){vec3 b=color*vk;if(maT>.5)b*=texture2D(tC,vuv).rgb;vec3 n=normalize(wn),v=normalize(wp-cam);if(!gl_FrontFacing)n=-n;gN=n;float nl=dot(n,sun),sv=.22+.78*sunVis(wp+n*.05);float w=max(nl*.65+.35,0.);
 vec3 amb=vec3(.50,.53,.44)*(.62+.38*n.y)+vec3(.16,.13,.05)*(.5-.5*n.y);vec3 c=b*(amb+kolSun*sv*(1.9*w*w+.10));c+=kolSun*sv*pow(max(1.-abs(dot(n,v)),0.),3.)*smoothstep(-.4,.5,nl)*(.10+.5*b);gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const cien={vert:COMMON+V+`void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=vec3(0,1,0);vuv=uv;rnd=0.;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:`varying vec2 vuv;uniform float sila;void main(){float r=length(vuv-.5)*2.;gl_FragColor=vec4(.02,.022,.012,sila*smoothstep(1.,.1,r));}`};

// sarna i ptaki: kolor w wierzcholkach, ruch w shaderze. uv.x/uv.y: sarna = noga 1-4 i jak nisko, ptak = odleglosc od tulowia
const ZWF=COMMON+BUMP+V+`varying vec3 kk,lo;float hz(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float w1=nz(lo*vec3(190.,190.,42.)),w2=nz(lo*vec3(60.,75.,16.)+4.);vec3 n=normalize(wn),v=normalize(wp-cam);if(dot(n,v)>0.)n=-n;n=normalize(n+(vec3(w1,w2,nz(lo*vec3(170.,150.,50.)+9.))-.5)*.45);gN=n;float nl=dot(n,sun),sv=sunVis(wp),w=max(nl*.65+.35,0.);vec3 kk1=kk*(.62+.50*w1+.34*w2);vec3 c=kk1*(vec3(.40,.43,.36)*(.70+.40*n.y)+kolSun*sv*1.75*w);c+=kk1*kolSun*sv*pow(max(1.-abs(dot(n,v)),0.),2.5)*max(dot(v,sun),0.)*2.2;gl_FragColor=vec4(fogged(c,wp),1.);}`;
export const sarna={vert:COMMON+V+`attribute vec4 kol;varying vec3 kk,lo;uniform float faza,bieg,glowa;
vec2 obr(vec2 p,vec2 o,float a){float c=cos(a),s=sin(a);p-=o;return o+vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){lo=position;vec3 p=position,n=normal;float q=uv.x;if(q>.5){bool prz=q<2.5;float fr=faza+(prz?0.:3.7)+(mod(q,2.)<.5?.35:0.),a=bieg*(sin(fr)*.95+(prz?-.15:.15)),g=smoothstep(.30,.62,uv.y)*bieg*(prz?-1.:1.)*max(0.,.55+.9*cos(fr));vec2 z=vec2(p.z,p.y);z=obr(z,vec2(prz?-.25:.36,.30),g);z=obr(z,vec2(prz?-.25:.34,.60),a*smoothstep(0.,.18,uv.y));p.z=z.x;p.y=z.y;}
 float k=smoothstep(-.28,-.44,p.z)*step(q,.5);if(k>0.){vec2 z=obr(vec2(p.z,p.y),vec2(-.30,.72),(glowa*1.42-bieg*.12)*k);p.z=z.x;p.y=z.y;vec2 m=obr(vec2(n.z,n.y),vec2(0.),glowa*1.42*k);n.z=m.x;n.y=m.y;}
 vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*n);vuv=uv;rnd=0.;kk=kol.rgb;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:ZWF};
export const ptak={vert:COMMON+V+`attribute vec4 kol;attribute vec3 ruch;varying vec3 kk,lo;void main(){${INS} lo=position*1.8;vec3 p=position,n=normal;float u=uv.x;if(u>0.){float s=sign(p.x),x=abs(p.x),r=ruch.y;p.z+=(1.-r)*u*.10;x=mix(.020+.016*u,x,r);float a=r*sin(ruch.x-u*.55)*(.85+.35*u)+.10*r-(1.-r)*.35;p.x=s*x*cos(a);p.y+=x*sin(a)*r-(1.-r)*u*.010;n=vec3(-s*sin(a),cos(a),0.);}
 vec4 w=M*vec4(p,1.);wp=w.xyz;wn=normalize(mat3(M)*n);vuv=uv;rnd=0.;kk=mix(kol.rgb,kol.rgb*vec3(1.9,1.75,1.5)+.10,ruch.z);gl_Position=projectionMatrix*viewMatrix*w;}`,frag:ZWF};

// dlon z bliska: kolor i rzezba skory z tekstur, swiatlo przenikajace przez skore, blyszczace paznokcie; otw = 0 chwyt, 1 rozluzniona
export const dlon={vert:COMMON+V+`attribute vec3 pos2,nrm2;attribute float ao;uniform float otw;varying float vo;void main(){vec4 w=modelMatrix*vec4(mix(position,pos2,otw),1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*mix(normal,nrm2,otw));vuv=uv;rnd=0.;vo=mix(ao,1.,otw*.6);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+`varying float vo;uniform sampler2D tC,tH;uniform vec3 ton;uniform float tnY;void main(){if(wp.y<tnY)discard;vec3 b=texture2D(tC,vuv).rgb*ton;b=mix(vec3(dot(b,vec3(.3,.6,.1))),b,.70)*vec3(1.10,1.08,1.02);vec2 ux=dFdx(vuv),uy=dFdy(vuv);vec3 q=texture2D(tH,vuv).rgb;float gl=q.g,d=length(wp-cam);vec3 n0=normalize(wn),v=normalize(wp-cam);float bs=.0030*smoothstep(1.6,.25,d);vec3 n=bump2(n0,wp,q.r*bs,texture2D(tH,vuv+ux).r*bs,texture2D(tH,vuv+uy).r*bs);
 n=normalize(mix(n,n0,.10));if(dot(n0,v)>0.){n=-n;n0=-n0;}gN=n;float a=vo*(.72+.28*smoothstep(.36,.60,q.r)),sv=.18+.82*sunVis(wp+n0*.05),nl=dot(n,sun),ng=dot(n0,sun);
 // czerwien schodzi w cien najdalej: przyblizenie rozpraszania pod skora
 vec3 dif=vec3(max(mix(nl,ng,.35)*.72+.28,0.),max(nl*.86+.14,0.),max(nl*.93+.07,0.));dif*=dif;vec3 amb=vec3(.44,.47,.40)*(.60+.40*n.y)+vec3(.15,.11,.045)*(.5-.5*n.y);
 vec3 c=b*(amb*mix(vec3(a),vec3(1.),vec3(.22,.06,.03))+kolSun*sv*dif*1.75*mix(vec3(a),vec3(1.),.45));vec3 R=reflect(v,n);float fr=pow(max(1.-max(dot(-v,n),0.),0.),5.),s=max(dot(R,sun),0.);
 c+=pano(R,mix(4.,2.,gl))*(mix(.035,.055,gl)+.45*fr)*a+kolSun*sv*(pow(s,mix(14.,90.,gl))*mix(.16,.95,gl)*mix(.6+q.r*.7,1.,gl))*step(0.,nl);
 c+=b*vec3(1.3,.42,.22)*kolSun*sv*pow(max(dot(v,sun),0.),3.)*pow(max(1.-abs(dot(n0,v)),0.),2.)*.8;gl_FragColor=vec4(fogged(c,wp),1.);}`};

// prawdziwe liscie: atlas 2x2 (buk, grab, dab, lipa), druga tekstura: R rzezba, G zylki
const LGL=`uniform sampler2D tL,tLH;varying float los;
vec4 lisciek(vec2 uv,vec3 n,vec3 v,vec3 b,float a,float bliz){vec2 ux=dFdx(uv),uy=dFdy(uv);vec3 q=texture2D(tLH,uv).rgb;float hs=.0016*bliz;vec3 n0=n;if(dot(n,v)>0.)n=-n;n=bump2(n,wp,q.r*hs,texture2D(tLH,uv+ux).r*hs,texture2D(tLH,uv+uy).r*hs);
 float sv=sunVis(wp),nl=dot(n,sun),s=max(dot(v,sun),0.);vec3 R=reflect(v,n);bool sp=dot(n0,v)>0.;b*=sp?vec3(1.06,1.03,1.25):vec3(1.);
 vec3 c=b*(vec3(.30,.34,.27)*(.65+.45*n.y)+kolSun*sv*max(nl,0.)*1.15);
 // swiatlo z drugiej strony: blaszka swieci na zolto-zielono, zylki zostaja ciemne
 float tr=max(-nl,0.)*.75+.25+1.7*pow(s,4.);c+=pow(b,vec3(.72))*vec3(1.05,1.10,.42)*kolSun*sv*tr*.78*(1.-.62*q.g)*step(nl,.25);
 c+=pano(R,3.)*(.035+.30*pow(max(1.-abs(dot(n,v)),0.),4.))*(sp?.4:1.)+kolSun*sv*pow(max(dot(R,sun),0.),26.)*(sp?.05:.24)*step(0.,nl);return vec4(c,a);}`;
export const list={vert:COMMON+V+`attribute float lo;varying float los;void main(){los=lo;vec4 w=modelMatrix*vec4(position,1.);float g=podmuch(w.xz),h=max(position.y,0.),k=length(position.xz)*.017+h*.0016;vec3 s=vec3(sin(time*1.5+w.x*1.3+w.y*.9),.7*sin(time*2.1+w.z*1.7+w.x),cos(time*1.3+w.z*1.1))*k*(.45+.7*g);w.xyz+=s;float u=fract(uv.y*2.);w.xyz+=normal*sin(time*(4.+3.*lo)+lo*40.)*.010*u*(.3+g);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);vuv=uv;rnd=lo;gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+LGL+`void main(){vec4 t=texture2D(tL,vuv);vec2 dx=dFdx(vuv*1024.),dy=dFdy(vuv*1024.);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))),d=length(wp-cam);float a=t.a*(1.+lod*.2)*smoothstep(.12,.40,d);{vec3 dd=disc-cam;float tt=dot(wp-cam,dd)/dot(dd,dd);if(tt>0.&&tt<1.02&&dot(dd,dd)>.09)a*=smoothstep(.10,.34,length(wp-cam-dd*tt)+step(1.,wp.y-gz(wp.xz)-1.8));}a=(a-.45)/max(fwidth(a),.001)+.5;if(a<.05)discard;
 vec3 v=normalize(wp-cam),b=t.rgb*(.80+.45*los)*mix(vec3(1.),vec3(1.25,1.02,.75),fract(los*7.3)*.6);b=jes>.5?lisc(b,los)*1.1:b;gl_FragColor=lisciek(vuv,normalize(wn),v,b,1.,smoothstep(5.,.6,d));gl_FragColor=vec4(fogged(gl_FragColor.rgb,wp),clamp(a,0.,1.));}`};
// to, co wzbija dysk: kol.w = 0 lisc, 1 wior kory, 2 kropla, 3 konfetti; los wybiera gatunek liscia
export const bit={vert:COMMON+V+`attribute vec4 kol;varying vec4 kk;varying float los;void main(){${INS} kk=kol;los=fract(float(gl_InstanceID)*.381966);vec3 p=position;if(kol.w>.5&&kol.w<1.5)p*=vec3(.26,.34,.9);if(kol.w>1.5&&kol.w<2.5)p*=.20;if(kol.w>2.5)p*=vec3(.34,.42,1.);vec4 w=M*vec4(p,1.);if(kol.w>1.5&&kol.w<2.5){vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w=vec4(M[3].xyz+(r*(uv.x-.5)+u*(uv.y-.5))*length(M[0].xyz)*.020*(.4+los),1.);}wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=los;gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+LGL+`varying vec4 kk;void main(){vec3 v=normalize(wp-cam),n=normalize(wn);float sv=sunVis(wp);if(kk.w<.5){float g=floor(los*4.);vec2 u=(vuv+vec2(mod(g,2.),floor(g*.5)))*.5;vec4 t=texture2D(tL,u);if(t.a<.45)discard;float l=dot(t.rgb,vec3(.3,.6,.1))/.37;vec3 b=kk.rgb*.80*mix(l,1.,.12);b=mix(b,b*vec3(1.25,1.2,.9),texture2D(tLH,u).g*.5);gl_FragColor=vec4(fogged(lisciek(u,n,v,b,1.,1.).rgb,wp),1.);return;}
 if(kk.w<1.5){float h=fract(sin(dot(floor(vuv*vec2(9.,3.)),vec2(12.9,78.2)))*43758.5);if(abs(vuv.x-.5)>.34+.16*h)discard;gl_FragColor=vec4(fogged(kk.rgb*(.55+.6*h)*(.4+kolSun*sv*(.4+abs(dot(n,sun)))),wp),1.);return;}
 if(kk.w<2.5){vec2 q=(vuv-.5)*2.;float r=dot(q,q);if(r>1.)discard;vec3 nn=vec3(q,sqrt(1.-r));vec3 c=pano(normalize(vec3(q.x,-q.y*.8+.1,-.8)),2.)*(.35+.9*r)+kolSun*sv*(smoothstep(.16,.02,length(q-vec2(-.35,.42)))*4.+.25*smoothstep(.2,.9,-q.y));gl_FragColor=vec4(fogged(c,wp),1.);return;}
 gl_FragColor=vec4(fogged(kk.rgb*(.35+kolSun*sv*(.5+2.2*pow(abs(dot(reflect(v,n),sun)),6.))),wp),1.);}`};

// realistyczny czlowiek. rodz: 0 skora, 1 tkanina, 2 wlosy i brwi, 3 oczy; ao = policzony cien w zaglebieniach
export const czlek={vert:postac.vert.replace('varying vec3 vk;','varying vec3 vk,vb;attribute vec4 ao;varying float vo;').replace('vk=vec3(1.);','vk=vec3(1.);vo=ao.r;vb=position;').replace('void main(){',MVERT+'void main(){').replace('vec3 transformed=position;','vec3 transformed=mim(position);'),
frag:COMMON+BUMP+V+MFRAG+`varying vec3 vk,vb;varying float vo;uniform sampler2D tC,tN;uniform float rodz,maN;uniform vec3 ton;uniform vec2 ter0;
vec3 zmapy(vec3 n,vec3 m,float s){vec3 a=dFdx(wp),b=dFdy(wp);vec2 u=dFdx(vuv),w=dFdy(vuv);vec3 p=cross(b,n),q=cross(n,a),t=p*u.x+q*w.x,k=p*u.y+q*w.y;float z=inversesqrt(max(max(dot(t,t),dot(k,k)),1e-12));return normalize(t*z*m.x*s-k*z*m.y*s+n*m.z);}
void main(){float wne=0.,rze=0.;vec3 zeb=vec3(0.);vec2 uf=vuv;if(rodz<.5&&mB.w>.5)uf=twarz(wne,rze,zeb);vec4 t=rodz<.5?textureGrad(tC,uf,dFdx(vuv),dFdy(vuv)):texture2D(tC,vuv);vec3 n0=normalize(wn),v=normalize(wp-cam);if(dot(n0,v)>0.)n0=-n0;vec3 n=n0,b=t.rgb;float d=length(wp-cam),bl=smoothstep(3.2,.4,d),a=1.;
 if(rodz>1.5){a=t.a;if(rodz>2.5){if(a<.5)discard;}else{a=(a-.42)/max(fwidth(a),.001)+.5;if(a<.05)discard;a=clamp(a,0.,1.);}}
 float sv=.10+.90*sunVis(wp+n0*.05),cv=mix(1.,vo,.94);
 float sko=rodz<.5?1.:0.;if(rodz>3.5||rodz<.5){float qr=(b.r-b.g)/max(b.r,.02);sko=smoothstep(.27,.42,qr)*smoothstep(.10,.22,b.r);b=mix(b,mix(vec3(dot(b,vec3(.3,.6,.1))),b,.84)*vec3(.90,.94,.98)*ton,sko);
  // zima: pod koszulka i spodenkami ciepla bielizna sportowa
  if(zima>.5&&rodz>3.5&&sko>0.&&vb.y<ter0.x&&!(abs(vb.x)>.17&&vb.y<ter0.y)){float mk=abs(vb.x)>.17&&vb.y<ter0.y+.035?1.6:1.,pr=.88+.12*sin((vb.y+vb.x*.2)*1500.)*bl;b=mix(b,vec3(.030,.034,.044)*mk*pr,sko);sko=0.;}}
 if(rodz<.5){vec2 ux=dFdx(vuv),uy=dFdy(vuv);vec3 kw=vec3(.25,.6,.15);float h=dot(t.rgb,kw),hx=dot(textureGrad(tC,uf+ux,ux,uy).rgb,kw),hy=dot(textureGrad(tC,uf+uy,ux,uy).rgb,kw);n=bump2(n0,wp,h*.0022*bl,hx*.0022*bl,hy*.0022*bl);n=normalize(mix(n0,n,.75));}
 if(maN>.5){vec3 m=texture2D(tN,vuv).xyz*2.-1.;if(rodz>3.5)m.xy*=mix(1.,.45,sko);n=zmapy(n0,m,1.15);}
 gN=n;float nl=dot(n,sun),ng=dot(n0,sun),s;vec3 R=reflect(v,n),c;float nv=max(dot(-v,n),0.),fr=pow(1.-nv,5.);s=max(dot(R,sun),0.);
 vec3 amb=vec3(.33,.37,.35)*(.58+.46*n.y)+vec3(.15,.13,.05)*(.5-.5*n.y);
 if(rodz>3.5||rodz<.5){// sportowe cialo: jedna tekstura, skora i material rozpoznane po barwie
  vec3 dif=vec3(max(mix(nl,ng,.4)*.74+.26,0.),max(nl*.88+.12,0.),max(nl*.95+.05,0.));dif*=dif;vec3 co=mix(vec3(cv),vec3(1.),vec3(.30,.07,.03)),cs=b*(amb*co+kolSun*sv*dif*1.50*mix(vec3(cv),vec3(1.),.45));
  cs+=pano(R,4.)*(.020+.11*fr)*cv+kolSun*sv*cv*cv*(pow(s,9.)*.05+pow(s,30.)*.045)*smoothstep(0.,.15,nl)*(.6+.9*dot(b,vec3(.3,.6,.1)));cs+=b*vec3(1.25,.40,.20)*kolSun*sv*pow(max(dot(v,sun),0.),3.)*pow(1.-nv,2.)*.9;
  float w=max(nl*.72+.28,0.);vec3 cm=b*(amb*1.05*cv+kolSun*sv*1.55*w*w*mix(cv,1.,.4));cm+=(b*.6+.02)*pow(1.-nv,3.)*(amb*.6+kolSun*sv*max(ng+.3,0.)*.5)*cv;c=mix(cm,cs,sko);if(rodz<.5){c*=1.-clamp(rze,0.,.9);c=mix(c,zeb*(amb*1.2+kolSun*sv*.55),wne);}}
 else if(rodz<.5){// skora: czerwien wchodzi w cien, a cien w zaglebieniach jest cieply
  vec3 dif=vec3(max(mix(nl,ng,.4)*.74+.26,0.),max(nl*.88+.12,0.),max(nl*.95+.05,0.));dif*=dif;vec3 co=mix(vec3(cv),vec3(1.),vec3(.30,.07,.03));c=b*(amb*co+kolSun*sv*dif*1.72*mix(vec3(cv),vec3(1.),.45));
  c+=pano(R,4.)*(.030+.36*fr)*cv+kolSun*sv*(pow(s,9.)*.055+pow(s,34.)*.10)*step(0.,nl)*(.6+.9*dot(b,vec3(.3,.6,.1)));c+=b*vec3(1.25,.40,.20)*kolSun*sv*pow(max(dot(v,sun),0.),3.)*pow(1.-nv,2.)*.9;}
 else if(rodz<1.5){float sp=1.;if(bl>0.)sp=1.-.07*bl*(.5+.5*sin(vuv.x*5200.)*sin(vuv.y*5200.));float w=max(nl*.72+.28,0.);c=b*sp*(amb*1.05*cv+kolSun*sv*1.55*w*w*mix(cv,1.,.4));c+=(b*.6+.03)*pow(1.-nv,3.)*(amb*.7+kolSun*sv*max(ng+.3,0.)*.6)*cv;}
 else if(rodz<2.5){vec3 q=normalize(cross(n0,vec3(0.,1.,.15))+vec3(1e-4)),tt=normalize(cross(q,n0)+n0*(dot(b,vec3(.33))-.25)*.8);float th=dot(tt,normalize(sun-v)),an=sqrt(max(1.-th*th,0.));c=b*(amb*cv+kolSun*sv*(max(nl*.6+.4,0.)*1.25));c+=kolSun*sv*(pow(an,60.)*.10+pow(an,18.)*b*.7)*cv;c+=b*kolSun*sv*pow(max(dot(v,sun),0.),3.)*pow(1.-nv,1.5)*1.6;}
 else{b*=.72;cv*=.8;c=b*(amb*1.0+kolSun*sv*max(ng*.6+.4,0.)*.9)*mix(cv,1.,.35);c+=pano(R,1.5)*(.05+.5*fr)+kolSun*pow(s,220.)*3.;}
 gl_FragColor=vec4(fogged(c,wp),a);}`};
// swierk: karty galezi z atlasu; snieg na galeziach swieci wlasnym, chlodnym cieniem
export const igla={vert:COMMON+V+`void main(){${INS} vec4 w=M*vec4(position,1.);float h=max(position.y,0.),k=length(position.xz);float g=podmuch(w.xz);w.xyz+=vec3(sin(time*1.1+w.x+w.y*.7),.5*sin(time*1.6+w.z),cos(time*.9+w.z))*(k*.010+h*.0012)*(.35+.8*g);wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*5.31+M[3][2]*2.17);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+V+`uniform sampler2D tLeaf;uniform float dal;void main(){vec4 t=texture2D(tLeaf,vuv);vec2 dx=dFdx(vuv*2048.),dy=dFdy(vuv*2048.);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float d=length(wp-cam),a=t.a*(1.+lod*.20);vec3 v=(wp-cam)/d;if(dal<.5){vec3 gn=normalize(cross(dFdx(wp),dFdy(wp))+vec3(0.,1e-9,0.));a*=smoothstep(.02,.16,abs(dot(gn,v)));a*=smoothstep(.5,1.5,d);vec3 dd=disc-cam;float tt=dot(wp-cam,dd)/dot(dd,dd);if(tt>0.&&tt<1.02)a*=smoothstep(.10,.34,length(wp-cam-dd*tt)+step(1.,wp.y-gz(wp.xz)-1.8));}
 a=(a-.42)/max(fwidth(a),.001)+.5;if(a<.05)discard;float jl=smoothstep(.16,.42,t.b),h=wp.y-gz(wp.xz),sv=sunVis(wp+vec3(0.,.0,.25)),nl=dot(normalize(wn),sun),pt=max(dot(v,sun),0.),wew=.55+.45*smoothstep(0.,1.,jl+.3);vec3 ig=t.rgb*(.85+.4*rnd);
 vec3 c=ig*(vec3(.30,.38,.52)+kolSun*sv*(1.5*max(nl,0.)+.45+1.8*pt*pt*pt));vec3 s=t.rgb*(vec3(.30,.38,.58)*(.62+.38*normalize(wn).y)+kolSun*sv*(max(nl*.8+.2,0.)*.95+.30*pt*pt*pt));c=mix(c,s,jl)*wew;c*=.62+.38*smoothstep(-.1,1.2,h);gl_FragColor=vec4(fogged(c,wp),clamp(a,0.,1.));}`};
// lod: odbicie z drugiej kamery, pekniecia, zmarzniete babelki, platy sniegu nawianego na tafle
export const lod={vert:lake.vert,frag:COMMON+V+`uniform sampler2D tO;varying vec4 rc;
float pek(vec2 p){vec2 w=p+vec2(zn(p*.9),zn(p*.9+5.))*1.1;float a=abs(zn(w*.33)-.5),b=abs(zn(w*.85+20.)-.5);return smoothstep(.013,.0,a)+.55*smoothstep(.016,.0,b)*smoothstep(.35,.6,zn(p*.22+4.));}
void main(){vec2 p=wp.xz;float gl=wp.y-gz(p);if(gl<-.01||ej(p)>2.)discard;vec3 vv=wp-cam;float d=length(vv);vec3 v=vv/d;float bz=smoothstep(-7.,.5,ej(p));float pl=smoothstep(.50,.62,zf(p*vec2(.13,.19)+3.)+bz*.42+.10*(zn(p*2.3)-.5));
 vec2 g=vec2(zn(p*2.1)-.5,zn(p*2.1+9.)-.5)*.035+vec2(zn(p*17.)-.5,zn(p*17.+4.)-.5)*.018/(1.+d*.1);vec3 n=normalize(vec3(-g.x,1.,-g.y));float sv=sunVis(wp),f=.05+.95*pow(max(1.-max(dot(-v,n),0.),0.),4.6);
 float ch=zf(p*.42+vec2(2.,8.)),k=pek(p),k2=pek(p-v.xz/max(-v.y,.12)*.10);float bab=smoothstep(.93,.97,zn(p*9.))*smoothstep(.45,.7,ch)*smoothstep(14.,2.,d);
 vec3 c=mix(vec3(.010,.055,.085),vec3(.10,.27,.36),smoothstep(.30,.75,ch))*(.55+1.0*sv*kolSun);c+=vec3(.30,.42,.50)*(k*.60+k2*.30+bab*.5)*(.35+.65*sv);
 vec2 u=rc.xy/rc.w+vec2(-g.x*.9,-abs(g.y)*1.3);float ro=.0022+.004*ch;vec3 o=vec3(0.);for(int i=0;i<5;i++){float q=float(i)-2.;o+=min(texture2D(tO,clamp(u+vec2(ro*q*.5,ro*abs(q)*1.6),vec2(.002),vec2(.998))).rgb,vec3(4.));}o*=.2;c=mix(c,o,clamp(f*.92+.03,0.,1.)*(1.-.35*k));
 vec3 R=reflect(v,normalize(n+vec3(g.x,0.,g.y)*1.5));R.y=abs(R.y);float s=max(dot(R,sun),0.);c+=kolSun*sv*(pow(s,420.)*5.+pow(s,40.)*.22);
 vec2 dd=bruz.zw-bruz.xy;float t=clamp(dot(p-bruz.xy,dd)/max(dot(dd,dd),1e-4),0.,1.),rr=length(p-bruz.xy-dd*t);c=mix(c,vec3(.62,.72,.82)*(.4+.6*sv),brs.y*smoothstep(brs.x*.55,brs.x*.15,rr+(zn(p*30.)-.5)*.05)*.55);
 vec2 e=vec2(.10,0.);float h0=zf(p*.9)*.10;vec3 ns=normalize(vec3(h0-zf((p+e.xy)*.9)*.10,.10,h0-zf((p+e.yx)*.9)*.10));c=mix(c,snieg(ns,wp,sv,.85),pl);
 vec2 q=p-disc.xz;float h=disc.y-wp.y;c*=1.-.40*exp(-dot(q,q)/(.02+.03*h*h))/(1.+max(h,0.));gl_FragColor=vec4(fogged(c,wp),1.);}`};
// chata, balwan, lodowe luki: kol.w = 0 material (snieg od gory), 1 swieci, 2 lod, 3 snieg
export const zimo={vert:COMMON+V+`attribute vec4 kol;varying vec4 kk;void main(){${INS} vec4 w=M*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=0.;kk=kol;gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+`varying vec4 kk;void main(){vec3 v=normalize(wp-cam),n0=normalize(wn);if(kk.w>1.5&&dot(n0,v)>.35)n0=-n0;vec3 n=n0;float sv=sunVis(wp+n0*vec3(.4,.1,.4)),up=n.y*.5+.5;vec3 c;
 if(kk.w>2.5){float h=zn(wp.xz*5.+wp.y*4.)*.02+zn(wp.xy*17.+wp.z*9.)*.004;n=bump(n,wp,h);c=snieg(n,wp,sv,.6+.4*up);}
 else if(kk.w>1.5){float h=zf(wp.xy*2.1+wp.z)*.09+zn(wp.xy*8.+wp.z*5.)*.012;n=bump(n,wp,h);vec3 R=reflect(v,n);R.y=R.y*.8+.12;float f=.06+.94*pow(max(1.-max(dot(-v,n),0.),0.),4.),pt=max(dot(v,sun),0.);float w=zf(wp.xy*1.3+wp.z*2.);vec3 T=normalize(v-n*.35);T.y=abs(T.y);c=pano(T,3.5)*mix(vec3(.30,.60,.80),vec3(.62,.86,.96),w)*.85+vec3(.10,.26,.36)*(.25+.5*up);c+=vec3(.35,.70,.85)*kolSun*sv*(.25+1.3*pt*pt)*(.4+.6*w);c=mix(c,pano(R,1.5),f*.8)+kolSun*sv*pow(max(dot(R,sun),0.),90.)*3.;c+=vec3(.5,.6,.65)*smoothstep(.02,.0,abs(zn(wp.xy*2.4+wp.z*1.7)-.5))*.35;float s=smoothstep(.42,.72,n0.y+.3*(zn(wp.xz*6.)-.5));c=mix(c,snieg(n0,wp,sv,.9),s);}
 else if(kk.w>.5)c=kk.rgb*(.92+.08*sin(time*7.+wp.x*3.)*sin(time*4.3));
 else{float nl=max(dot(n,sun),0.);vec3 k=kk.rgb*(.75+.5*zn(wp.xy*vec2(3.,22.)+wp.z*vec2(3.,0.)));c=k*(vec3(.30,.36,.50)*(.6+.5*up)+kolSun*sv*(nl*1.9+.15));float s=smoothstep(.50,.78,n0.y+.25*(zn(wp.xz*7.)-.5));c=mix(c,snieg(n0,wp,sv,.9),s);}
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
