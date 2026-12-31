// Slady na dysku: rysy od drzew, trawa, ziemia i krople. Kazdy z trzech dyskow ma wlasne plotno i pamieta cala runde.
// R = rysy, G = zielone smugi, B = ziemia. Rosa to jedna liczba, krople liczy shader.
const N=512,PR=.108;
export function stworz({T,u}){
 const d=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,N,N);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;return{c,x,t,rosa:0}});
 let i=0,ile={drzewa:0,ziemia:0,woda:0},R=Math.random;const px=m=>m/(2*PR)*N;
 const kol=(k,a)=>`rgba(${k==='r'?255:0},${k==='g'?255:0},${k==='b'?255:0},${a})`;
 // rysuje w miejscu na rancie o kacie a (uklad dysku), o obrot os x w strone rantu
 function przy(a,f){const x=d[i].x;x.save();x.globalCompositeOperation='lighter';x.lineCap='round';x.translate(N/2,N/2);x.rotate(a);f(x);x.restore();d[i].t.needsUpdate=true}
 // to samo miejsce i drugie z przodu, czyli tam, gdzie gracz patrzy, gdy trzyma dysk
 const dwa=(a,f)=>{przy(a,f);przy(-Math.PI/2-.4+(R()-.5)*1.3,f)};
 // smuga wzdluz rantu: r0 w metrach od srodka, dl w radianach
 const luk=(x,r0,a0,dl,gr,k,al)=>{x.strokeStyle=kol(k,al);x.lineWidth=px(gr);x.beginPath();const w=(R()-.5)*.006;for(let q=0;q<=8;q++){const f=a0+dl*(q/8-.5),r=r0+w*(q/8-.5)+(R()-.5)*.0006;x.lineTo(px(r)*Math.cos(f),px(r)*Math.sin(f))}x.stroke()};
 const plama=(x,r,f,s,k,al)=>{const X=px(r)*Math.cos(f),Y=px(r)*Math.sin(f),S=px(s),g=x.createRadialGradient(X,Y,0,X,Y,S);g.addColorStop(0,kol(k,al));g.addColorStop(.6,kol(k,al*.8));g.addColorStop(1,kol(k,0));x.fillStyle=g;x.beginPath();x.arc(X,Y,S,0,7);x.fill()};
 return{get tex(){return d[i].t},get rosa(){return d[i].rosa},get ile(){return ile},
  wybierz(k){i=k;u.tSlad.value=d[k].t;u.rosa.value=d[k].rosa},
  czysc(){for(const q of d){q.x.globalCompositeOperation='source-over';q.x.fillStyle='#000';q.x.fillRect(0,0,N,N);q.t.needsUpdate=true;q.rosa=0}ile={drzewa:0,ziemia:0,woda:0};u.rosa.value=0},
  pien(a,s){ile.drzewa++;dwa(a,x=>{const n=5+s*9|0;for(let q=0;q<n;q++)luk(x,.070+R()*.030,(R()-.5)*.35,.10+R()*(.25+.35*s),.0007+R()*.0017,'r',.7+.3*R());for(let q=0;q<7+s*10;q++)plama(x,.080+R()*.018,(R()-.5)*.5,.0015+R()*.004,'b',.16+.25*R())})},
  galaz(a){dwa(a,x=>{for(let q=0;q<7;q++)luk(x,.052+R()*.044,(R()-.5)*.8,.10+R()*.40,.0008+R()*.0024,'g',.35+.45*R())})},
  ziemia(a,s){ile.ziemia++;/* stara ziemia po trochu sie wykrusza, wiec dysk nigdy nie jest caly brazowy */{const x=d[i].x;x.save();x.globalCompositeOperation='multiply';x.fillStyle='rgb(255,225,178)';x.fillRect(0,0,N,N);x.restore()}d[i].rosa=Math.min(1,d[i].rosa+.30);dwa(a,x=>{for(let q=0;q<3+4*s;q++)luk(x,.074+R()*.024,(R()-.5)*1.2,.20+R()*.7,.0015+R()*.0055,'b',.28+.40*R());for(let q=0;q<14+22*s;q++){const f=R()*R();plama(x,.096-.060*f,(R()-.5)*(1.1+f),.0010+R()*R()*.0095,'b',.5+.5*R())}for(let q=0;q<4+4*s;q++)luk(x,.066+R()*.030,(R()-.5)*1.1,.10+R()*.35,.0008+R()*.0022,'g',.25+.35*R())})},
  lancuchy(a){przy(a,x=>{for(let q=0;q<4;q++)luk(x,.060+R()*.036,(R()-.5)*.5,.03+R()*.09,.0005+R()*.0006,'r',.5+.4*R())})},
  // woda zmywa ziemie i trawe, rysy zostaja
  woda(){ile.woda++;const x=d[i].x;x.save();x.globalCompositeOperation='multiply';x.fillStyle='rgb(255,110,55)';x.fillRect(0,0,N,N);x.restore();d[i].t.needsUpdate=true;d[i].rosa=1},
  klatka(dt,nisko){const q=d[i];q.rosa=Math.max(0,Math.min(1,q.rosa+(nisko?.55*dt:-dt/70)));u.rosa.value=q.rosa},
  opis(){const o=[],l=(n,a,b,c)=>`${n} ${n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c}`;if(ile.drzewa)o.push(l(ile.drzewa,'uderzenie w drzewo','uderzenia w drzewa','uderzeń w drzewa'));if(ile.woda)o.push(l(ile.woda,'kąpiel','kąpiele','kąpieli'));return o.length?`Twoje dyski po rundzie: ${o.join(' i ')}.`:'Dyski bez jednej rysy od drzew!'}}}
// wstawka do shadera dysku: brud, smugi i rysy na kolorze b oraz krople na normalnej n
export const GLSL=`uniform sampler2D tSlad;uniform float rosa,brud;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 slady(vec2 p,float bl){vec3 s=vec3(0.);for(int i=0;i<5;i++){float t=(float(i)-2.)*.13*bl,c=cos(t),q=sin(t);s+=texture2D(tSlad,mat2(c,q,-q,c)*vec2(p.x,-p.y)/.216+.5).rgb;}return s/5.;}
vec3 brudny(vec3 b,vec3 s,vec2 p){float n=sz(p*420.)*.6+sz(p*1300.)*.4;float l=dot(b,vec3(.3,.6,.1));b=mix(b,b*vec3(.42,.66,.16)+vec3(.012,.040,.002),clamp(s.g*1.15,0.,.85)*(.55+.45*n));b=mix(b,l<.10?b+vec3(.16):b*.42,clamp(s.r,0.,1.)*.85);
 float m=smoothstep(.20,.62,s.b*(.55+.9*n));return mix(b,mix(vec3(.150,.098,.055),vec3(.050,.030,.016),smoothstep(.3,.9,s.b*(.6+.6*n))),m*.94);}
// krople: siatka komorek w dwoch skalach; zwraca przesuniecie normalnej (xy) i maske (z)
vec3 krople(vec2 p,float ile){vec3 o=vec3(0.);for(int k=0;k<2;k++){float sk=k==0?.0074:.0033;vec2 q=p/sk+float(k)*7.3,id=floor(q),f=fract(q);float h=hs(id+3.1),r=(.16+.28*hs(id+9.7))*smoothstep(h,h+.25,ile*(k==0?.85:1.15));vec2 c=vec2(.5)+(vec2(hs(id+1.7),hs(id+5.3))-.5)*.38,e=f-c;float d=length(e)/max(r,1e-3);if(r>.03&&d<1.){o=vec3(e/r,1.-smoothstep(.80,1.,d));}}return o;}
`;
